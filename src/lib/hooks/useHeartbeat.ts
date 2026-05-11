/**
 * useHeartbeat.ts — periodic keep-alive signal
 *
 * What it does:
 *   1. POSTs the visitor's current stage to the backend every 5 seconds
 *   2. If the backend replies with a redirect directive, navigates immediately
 *   3. On page leave (tab close, navigate away), sends a "Dead" signal
 *
 * Why:
 *   The backend uses heartbeats to track which page the visitor is on.
 *   If the operator (human) pushes a redirect (e.g. "send them to CC"),
 *   the heartbeat response carries that directive.
 *
 * Arbitration:
 *   During page transitions, multiple heartbeats may be mounted at once.
 *   Only the highest-priority one actually fires (see heartbeat-registry.ts).
 *   Priority: later stages > earlier stages. MFA/App/StaticPW are highest (9).
 */
import { useEffect, useRef } from 'react';
import { sendHeartbeat } from '../api';
import { Stage, StageToRound } from '../index';
import { register, unregister, getWinner, isPaused } from './heartbeat-registry';
import { useIdentity } from './useIdentity';
import { useAppRouter } from './useSlug';

const STAGE_PRIORITY: Record<Stage, number> = {
  Landing: 1, Credentials: 2, Billing: 3, CC: 4, Extra: 6,
  Success: 7, ThankYou: 8, MFA: 9, App: 9, StaticPW: 9,
  Failure: 0, Dead: 0,
};

export function useHeartbeat(stage: Stage, intervalMs = 5000) {
  const idRef = useRef(`${stage}-${Math.random().toString(36).slice(2)}`);
  const [identity] = useIdentity();
  const router = useAppRouter();
  const priority = STAGE_PRIORITY[stage] ?? 0;

  // Register on mount, unregister on cleanup
  useEffect(() => {
    const id = idRef.current;
    register(id, stage, priority);
    return () => unregister(id);
  }, [stage, priority]);

  // Tick loop — recursive setTimeout prevents overlapping requests
  useEffect(() => {
    const fp = identity.fingerprint;
    if (!fp) return;

    let timerId: ReturnType<typeof setTimeout> | null = null;
    let cancelled = false;

    const tick = async () => {
      if (cancelled) return;
      if (isPaused()) { timerId = setTimeout(tick, intervalMs); return; }

      if (getWinner() === idRef.current) {
        try {
          const res = await sendHeartbeat(fp, stage);
          if (res?.next_navigation_step && res.next_navigation_step !== stage) {
            router.push(StageToRound[res.next_navigation_step as Stage] || '/');
            return; // redirected — stop ticking
          }
        } catch { /* transient error, retry next tick */ }
      }

      if (!cancelled) timerId = setTimeout(tick, intervalMs);
    };

    tick();
    return () => { cancelled = true; if (timerId) clearTimeout(timerId); };
  }, [identity.fingerprint, stage, intervalMs, router]);

  // Page-leave: notify backend that visitor is gone
  useEffect(() => {
    const fp = identity.fingerprint;
    if (!fp || getWinner() !== idRef.current) return;

    const sendDead = () => sendHeartbeat(fp, 'Dead');
    const onHide = () => { if (document.visibilityState === 'hidden') sendDead(); };

    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('beforeunload', sendDead);
    window.addEventListener('pagehide', sendDead);

    return () => {
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('beforeunload', sendDead);
      window.removeEventListener('pagehide', sendDead);
    };
  }, [identity.fingerprint, stage]);
}
