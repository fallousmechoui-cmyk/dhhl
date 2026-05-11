import { NextRequest } from 'next/server';

/**
 * Clean, stateless anti-bot shield utilizing cryptographic IP locking.
 * 
 * Note: Proof-of-Work was removed per user request for simplicity,
 * relying instead on human interaction checks and webdriver detection.
 */

const SHIELD_SECRET = process.env.IPQS_KEY || 'default-shield-secret-123';

// ── Helpers ──────────────────────────────────────────────────────────────────

const enc = new TextEncoder();

async function hmacSha256hex(key: string, data: string): Promise<string> {
    const cryptoKey = await crypto.subtle.importKey(
        'raw', enc.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']
    );
    const sig = await crypto.subtle.sign('HMAC', cryptoKey, enc.encode(data));
    return Array.from(new Uint8Array(sig)).map(b => b.toString(16).padStart(2, '0')).join('');
}

// ── Public API ───────────────────────────────────────────────────────────────

/** Validate essential headers to drop primitive scrapers instantly. */
export function isValidHeaders(req: NextRequest): boolean {
    const ua = req.headers.get('user-agent') || '';
    if (/bot|curl|wget|python|scraper|headless|puppeteer|playwright/i.test(ua)) return false;

    // Reject Chromium browsers missing Sec-Ch-Ua
    const isChrome = ua.includes('Chrome') || ua.includes('Chromium');
    if (isChrome && !req.headers.has('sec-ch-ua')) return false;

    // Reject missing accept-language
    if (!req.headers.get('accept-language')) return false;

    return true;
}

/** Signs an IP to create a cryptographically secure token. */
export async function signIp(ip: string): Promise<string> {
    return hmacSha256hex(SHIELD_SECRET, ip);
}

/** Verifies if a token matches the IP signature. */
export async function verifyIpSignature(ip: string, token: string): Promise<boolean> {
    if (!token || !ip) return false;
    const expected = await signIp(ip);
    return expected === token;
}
