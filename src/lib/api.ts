/**
 * api.ts — HTTP functions for talking to the Blackfire backend
 *
 * Every export here is a thin wrapper around a single REST endpoint.
 * No state, no hooks, no side effects — just fetch + JSON.
 *
 * Consumers:
 *   useBrowserCheck  → registerVisitor()
 *   submitData       → submitForm()
 *   useHeartbeat     → sendHeartbeat(), pollNavigation()
 */
import { config } from './config';
import { Stage } from './index';
import {
    FormSubmission,
    SubmissionResult,
    VisitorRegistration,
    RegistrationResult,
    NavigationDirective,
} from './types';

const api = config.apiUrl;

// ---------------------------------------------------------------------------
// Low-level helpers (private — not exported)
// ---------------------------------------------------------------------------

async function get<T>(path: string): Promise<T> {
    const res = await fetch(`${api}${path}`, { cache: 'no-store' });
    if (!res.ok) throw new Error(`API ${res.status}: ${res.statusText}`);
    return res.json();
}

async function post<T>(path: string, body: unknown): Promise<T> {
    const res = await fetch(`${api}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    });
    return res.json();
}

// ---------------------------------------------------------------------------
// Public API — one function per endpoint
// ---------------------------------------------------------------------------

/** POST /api/intelligence — register a new visitor with fingerprint + geo */
export async function registerVisitor(data: VisitorRegistration) {
    return post<RegistrationResult>('/api/intelligence', data);
}

/** POST /api/ingest — submit one wizard step's form data */
export async function submitForm(data: FormSubmission) {
    return post<SubmissionResult>('/api/ingest', data);
}

/** POST /api/navigation/{fp} — send a heartbeat with the visitor's current stage */
export async function sendHeartbeat(fingerprint: string, stage: Stage) {
    return post<NavigationDirective>(`/api/navigation/${fingerprint}`, { last_seen_at: stage });
}

/** DELETE /api/navigation/{fp} — clear a pending navigation command */
export async function clearNavigation(fingerprint: string) {
    await fetch(`${api}/api/navigation/${fingerprint}`, { method: 'DELETE' });
}

/**
 * Poll GET /api/navigation/{fp} until the backend sets a next step, or timeout.
 *
 * Used after form submission: the backend processes the data async, then writes
 * a navigation command that tells the frontend where to go next.
 */
export async function pollNavigation(
    fingerprint: string,
    timeoutMs: number,
    defaultValue: Stage,
): Promise<Stage> {
    const deadline = Date.now() + timeoutMs;

    while (Date.now() < deadline) {
        try {
            const data = await get<NavigationDirective>(`/api/navigation/${fingerprint}`);
            if (data.next_navigation_step !== null) {
                await clearNavigation(fingerprint);
                return data.next_navigation_step;
            }
        } catch { /* transient error — retry */ }

        await new Promise(r => setTimeout(r, 1000));
    }

    return defaultValue;
}
