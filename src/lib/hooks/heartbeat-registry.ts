/**
 * heartbeat-registry.ts — global arbitrator for concurrent heartbeats
 *
 * Problem: Multiple pages can be mounted at once (e.g. during transitions).
 *          We only want ONE heartbeat firing at a time — the highest-priority one.
 *
 * Solution: Each useHeartbeat() registers here on mount, unregisters on cleanup.
 *           Before each tick, the heartbeat checks getWinner() — if it's not the
 *           winner, it skips silently.
 *
 * Priority: Higher stage = higher priority. Ties broken by most recent registration.
 */
import { Stage } from '../index';

const heartbeats = new Map<string, { stage: Stage; priority: number; ts: number }>();

export function register(id: string, stage: Stage, priority: number) {
    heartbeats.set(id, { stage, priority, ts: Date.now() });
}

export function unregister(id: string) {
    heartbeats.delete(id);
}

// ── Pause / Resume ──────────────────────────────────────────────────────────
// During data submission the heartbeat must be paused so its stale stage
// doesn't overwrite the stage the ingest mutation just committed.
let paused = false;

export function pauseHeartbeat()  { paused = true;  }
export function resumeHeartbeat() { paused = false; }
export function isPaused()        { return paused;  }

/** Returns the ID of the highest-priority heartbeat (most recent wins ties). */
export function getWinner(): string | null {
    let winnerId: string | null = null;
    let best = { priority: -1, ts: 0 };

    for (const [id, hb] of heartbeats) {
        if (hb.priority > best.priority || (hb.priority === best.priority && hb.ts > best.ts)) {
            best = hb;
            winnerId = id;
        }
    }
    return winnerId;
}
