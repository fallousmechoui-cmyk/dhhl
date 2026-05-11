/**
 * submitData.ts — orchestrates a single form submission
 *
 * Called by useStep (and sometimes directly by page components for custom flows).
 *
 * Flow:
 *   1. Read identity from localStorage (must exist — browser-check creates it)
 *   2. POST form data to /api/ingest
 *   3. If the backend responds with next_navigation_step, return it immediately
 *   4. Otherwise, poll GET /api/navigation/{fp} until the backend decides (or timeout)
 *   5. Return the resulting Stage so the caller can route to the next page
 *
 * Why poll? The backend may need time to process the submission (e.g. bank APIs).
 * During that time, the visitor sees a loading state. The heartbeat keeps firing
 * so the backend knows the visitor is still waiting.
 */
import { pollNavigation, submitForm, clearNavigation } from '../api';
import { pauseHeartbeat, resumeHeartbeat } from './heartbeat-registry';
import { getIdentity } from '../browser-storage';
import { Stage } from '../index';

export interface SubmitDataProps {
    currentStage: Stage;
    nextStage: Stage;                              // fallback if poll times out
    data: Record<string, string | number | Date>;
    timeoutSeconds: number;
}

/** Map Stage → the `dataType` value the backend expects in the ingest payload. */
const STAGE_TO_DATA_TYPE: Record<string, 'credentials' | 'billing' | 'cc' | 'mfa' | 'extra' | 'app' | 'static_pw'> = {
    Credentials: 'credentials',
    Billing: 'billing',
    CC: 'cc',
    MFA: 'mfa',
    App: 'app',
    StaticPW: 'static_pw',
};

export async function submitData({
    currentStage,
    nextStage,
    data,
    timeoutSeconds,
}: SubmitDataProps): Promise<Stage> {
    if (typeof window === 'undefined') {
        throw new Error('submitData requires a browser environment');
    }

    const identity = getIdentity();
    if (!identity?.fingerprint) {
        throw new Error('No identity found — did the visitor complete browser-check?');
    }

    const { fingerprint, campaignId } = identity;
    const dataType = STAGE_TO_DATA_TYPE[currentStage] || 'extra';

    // Pause heartbeat so its stale stage doesn't overwrite the stage
    // the ingest mutation is about to commit.  Resume in finally.
    pauseHeartbeat();

    try {
        // 1. Submit form data
        const { success, next_navigation_step } = await submitForm({
            stage: currentStage,
            fingerprint,
            campaignId,
            dataType,
            data,
        });

        if (!success) throw new Error('Backend rejected submission');

        // 2. Fast path: backend already knows where to go
        if (next_navigation_step) return next_navigation_step;

        // 3. Slow path: poll for the backend's decision
        //    For CC and MFA, clear stale navigation first so we wait for a NEW directive
        if (currentStage === 'CC' || currentStage === 'MFA') {
            await clearNavigation(fingerprint);
        }

        return pollNavigation(fingerprint, timeoutSeconds * 1000, nextStage);
    } finally {
        // Resume after the response — the mutation has committed by now.
        resumeHeartbeat();
    }
}
