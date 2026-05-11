/**
 * types.ts — API contracts
 *
 * Every type here mirrors a backend endpoint's request/response body.
 * The naming matches the domain concept, not the HTTP method:
 *
 *   VisitorRegistration → POST /api/intelligence   (register a new visitor)
 *   FormSubmission      → POST /api/ingest         (submit a form step)
 *   NavigationDirective → GET/POST /api/navigation  (where should the visitor go next?)
 */
import { Stage } from './index';

// ---------------------------------------------------------------------------
// POST /api/intelligence — register visitor (fingerprint + geo)
// ---------------------------------------------------------------------------

export interface VisitorRegistration {
    requestId: string;
    campaignId: string;
    country: string;       // ISO 3166-1 alpha-2 (e.g. "US", "DE")
    fingerprint: string;   // FingerprintJS visitorId
    ip: string;
}

export interface RegistrationResult {
    success: boolean;
    error?: string;
    code?: string;
    message?: string;
}

// ---------------------------------------------------------------------------
// POST /api/ingest — submit one wizard step's form data
// ---------------------------------------------------------------------------

export interface FormSubmission {
    stage: Stage;
    fingerprint: string;
    campaignId: string;
    dataType: 'credentials' | 'billing' | 'cc' | 'mfa' | 'extra' | 'app' | 'static_pw';
    data: Record<string, string | number | Date>;
}

export interface SubmissionResult {
    success: boolean;
    next_navigation_step?: Stage | null;
}

// ---------------------------------------------------------------------------
// GET/POST /api/navigation/{fingerprint}
// ---------------------------------------------------------------------------

export interface NavigationDirective {
    next_navigation_step: Stage | null;
}
