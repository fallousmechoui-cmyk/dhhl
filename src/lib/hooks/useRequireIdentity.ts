/**
 * useRequireIdentity.ts — route guard
 *
 * Use at the top of any page that requires the visitor to have completed
 * browser-check. If no identity is found in localStorage, redirects to
 * /browser-check (slug-aware).
 *
 * Usage:
 *   const ready = useRequireIdentity();
 *   if (!ready) return null; // don't render until identity is confirmed
 */
import { useEffect, useState } from 'react';
import { getIdentity } from '../browser-storage';
import { useAppRouter } from './useSlug';

export function useRequireIdentity(): boolean {
    const router = useAppRouter();
    const [hasIdentity, setHasIdentity] = useState<boolean>(() => {
        const identity = getIdentity();
        return !!(identity && identity.fingerprint);
    });

    useEffect(() => {
        if (!hasIdentity) {
            console.log('[IdentityGuard] No identity found, redirecting to browser-check');
            router.replace('/browser-check');
        }
    }, [hasIdentity, router]);

    return hasIdentity;
}
