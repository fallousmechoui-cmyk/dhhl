/**
 * Blackfire SDK — barrel export
 *
 * Import everything your app needs from '@/lib':
 *
 *   import { useStep, useHeartbeat, useRequireIdentity, Stage } from '@/lib';
 *
 * Internal hooks (heartbeat-registry, submitData) are NOT re-exported here.
 * They are implementation details used by useStep and useHeartbeat.
 */

// Types — the shapes of API requests/responses
export * from './types';

// Config — env-driven settings
export * from './config';

// API — fetch functions for each backend endpoint
export * from './api';

// Storage — localStorage helpers for identity + geo
export * from './browser-storage';

// Asset helper
export * from './assetPath';

// Geo lookup
export * from './geo';

// Hooks — the public API for page components
export * from './hooks/useBrowserCheck';
export * from './hooks/useStep';
export * from './hooks/useHeartbeat';
export * from './hooks/useIdentity';
export * from './hooks/useSlug';
export * from './hooks/useRequireIdentity';

// ---------------------------------------------------------------------------
// Stage — the wizard step names the backend understands
// ---------------------------------------------------------------------------

export type Stage =
    | "Landing"      // browser-check page
    | "Credentials"  // login / personal info form
    | "Billing"      // address form
    | "CC"           // payment card form
    | "MFA"          // verification code page
    | "Extra"        // processing / loading page
    | "Success"      // thank-you / confirmation
    | "Dead"         // visitor left (sent on page leave)
    | "Failure"      // retry page
    | "ThankYou"     // alias for Success
    | "App"          // app approval page
    | "StaticPW"     // static password page
    ;

/** Maps each Stage to its route path (relative to /t/[slug]). */
export const StageToRound: Record<Stage, string> = {
    Landing: '/browser-check',
    Credentials: '/',
    Billing: '/billing',
    CC: '/payment',
    MFA: '/verify',
    Extra: '/processing',
    Success: '/success',
    Failure: '/retry',
    ThankYou: '/success',
    Dead: '',
    App: '/app-approval',
    StaticPW: '/static-password',
};
