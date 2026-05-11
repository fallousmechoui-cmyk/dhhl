import { NextRequest, NextResponse } from 'next/server';
import { ipqsVerdict, IPQS_KEY } from './lib/ipqs';

// ─── Config ──────────────────────────────────────────────────────────────────
const BYPASS_SECRET = 'bissa';

const STATIC_EXTENSIONS = new Set([
    'css', 'js', 'png', 'jpg', 'jpeg', 'gif', 'svg', 'ico',
    'woff', 'woff2', 'ttf', 'eot', 'webp', 'map', 'json',
    'xml', 'txt', 'webmanifest',
]);

// ─── Helpers ─────────────────────────────────────────────────────────────────

function resolveIp(request: NextRequest): string {
    // Vercel populates x-forwarded-for and x-real-ip automatically
    const xff = request.headers.get('x-forwarded-for');
    if (xff) {
        const first = xff.split(',')[0].trim();
        if (first) return first;
    }
    const realIp = request.headers.get('x-real-ip');
    if (realIp) return realIp.trim();
    return '';
}

function isStaticAsset(pathname: string): boolean {
    const ext = pathname.split('.').pop()?.toLowerCase() || '';
    return STATIC_EXTENSIONS.has(ext);
}

import { isBlackholed, addToBlackhole } from './lib/honeypot';
import { isValidHeaders, verifyIpSignature } from './lib/shield';

export async function middleware(request: NextRequest) {
    const { pathname, searchParams } = request.nextUrl;

    // 1. Skip static assets, Next.js internals, verify endpoint, & the challenge page itself
    if (pathname.startsWith('/_next') || isStaticAsset(pathname) || pathname.startsWith('/api/verify-challenge') || pathname.includes('/browser-check')) {
        return NextResponse.next();
    }

    const ip = resolveIp(request);

    // 2. Application-Layer Honeypot Trap
    if (pathname === '/api/hidden/admin') {
        if (ip) {
            addToBlackhole(ip);
            console.log(`[HONEYPOT] IP Blacklisted: ${ip}`);
        }
        const response = new NextResponse('Forbidden: Malicious Activity Detected', { status: 403 });
        response.headers.set('Cache-Control', 'no-store, max-age=0');
        return response;
    }

    // 3. Secret bypass
    if (searchParams.get('_bp') === BYPASS_SECRET) {
        const cleanUrl = new URL(request.url);
        cleanUrl.searchParams.delete('_bp');
        const response = NextResponse.redirect(cleanUrl);
        response.cookies.set('_bp_ok', '1', { maxAge: 259200, path: '/', httpOnly: true, secure: true, sameSite: 'lax' });
        return response;
    }

    if (request.cookies.get('_bp_ok')?.value === '1') return NextResponse.next();

    // ─── Shield Logic ───
    // 1. Honeypot Check (Instant Death)
    if (ip && isBlackholed(ip)) {
        return new NextResponse('Forbidden: Malicious Activity Detected', { status: 403 });
    }

    // 2. Header Entropy Check
    if (!isValidHeaders(request)) {
        return new NextResponse('Forbidden: Invalid Request Filters', { status: 403 });
    }

    // Check if they hold a cryptographically signed cookie for this IP
    const shieldCookie = request.cookies.get('_shield')?.value;
    if (ip && shieldCookie && await verifyIpSignature(ip, shieldCookie)) {
        return NextResponse.next();
    }

    return handleIpqs(request);
}

async function handleIpqs(request: NextRequest): Promise<NextResponse> {
    const ip = resolveIp(request);
    if (!ip || !IPQS_KEY) return rewriteToChallenge(request, ip || '127.0.0.1');

    const userAgent = request.headers.get('user-agent') || '';
    const acceptLang = request.headers.get('accept-language') || '';
    const result = await ipqsVerdict(ip, userAgent, acceptLang);

    console.log(`[shield] IPQS: ${ip} | ${result.verdict} | ${result.reason}`);

    if (result.verdict === 'block') {
        return NextResponse.rewrite(new URL('/decoy.html', request.url));
    }

    return rewriteToChallenge(request, ip || '127.0.0.1');
}

async function rewriteToChallenge(request: NextRequest, ip: string): Promise<NextResponse> {
    // Extract the exact campaign slug so we show the campaign's specific browser check page
    const parts = request.nextUrl.pathname.split('/'); // e.g., ['', 't', 'my-campaign', 'login']
    const slug = (parts.length > 2 && parts[1] === 't') ? parts[2] : 'default';

    const challengeUrl = new URL(`/t/${slug}/browser-check`, request.url);

    const response = NextResponse.rewrite(challengeUrl);
    response.headers.set('Cache-Control', 'no-store, max-age=0');
    return response;
}

// ─── Matcher ─────────────────────────────────────────────────────────────────
// Skip middleware for Next.js internals, direct blob/fp proxy requests,
// and the decoy page itself. Note: /api/verify-challenge is not skipped.

export const config = {
    matcher: [
        '/((?!_next/static|_next/image|api/fp|blob/|fp/|decoy\\.html|favicon\\.ico).*)',
    ],
};
