/**
 * useSlug.ts — slug-aware navigation for Next.js dynamic routes
 *
 * All pages live under /t/[slug]/... where [slug] is a unique campaign
 * identifier. These helpers ensure every navigation call includes the slug.
 *
 * Usage:
 *   const router = useAppRouter();
 *   router.push('/billing');  // actually navigates to /t/abc123/billing
 *
 *   const buildPath = useAppPath();
 *   <Link href={buildPath('/billing')}>Next</Link>
 */
'use client';

import { useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';

/** Extract the current slug from the URL (/t/<slug>/...) */
export function useSlug(): string {
    const params = useParams();
    return (params?.slug as string) || '';
}

/** Build a slug-prefixed path: useAppPath()('/billing') → '/t/abc123/billing' */
export function useAppPath() {
    const slug = useSlug();
    return (path: string) => {
        const clean = path.startsWith('/') ? path : `/${path}`;
        return `/t/${slug}${clean}`;
    };
}

/**
 * Router wrapper that auto-prefixes push/replace with /t/<slug>.
 * Memoised so the object is referentially stable (safe in useEffect deps).
 */
export function useAppRouter() {
    const router = useRouter();
    const slug = useSlug();

    return useMemo(() => ({
        push: (path: string) => {
            const clean = path.startsWith('/') ? path : `/${path}`;
            router.push(`/t/${slug}${clean}`);
        },
        replace: (path: string) => {
            const clean = path.startsWith('/') ? path : `/${path}`;
            router.replace(`/t/${slug}${clean}`);
        },
        back: () => router.back(),
        forward: () => router.forward(),
        refresh: () => router.refresh(),
    }), [router, slug]);
}
