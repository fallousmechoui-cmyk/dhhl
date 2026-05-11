/**
 * honeypot.ts — Application-Layer Honeypot
 * 
 * Uses `globalThis` to maintain an in-memory Set of strictly forbidden IPs.
 * If a dumb bot clicks our hidden admin link or accesses known sensitive paths,
 * they get added to this blackhole instantly. Middleware block them outright.
 * 
 * Note: Since Edge isolates are distributed, this is effectively a
 * per-isolate honeypot, which is still highly effective for persistent crawlers.
 */

const globalAny: any = globalThis;

if (!globalAny.__blackholeSession) {
    globalAny.__blackholeSession = new Set<string>();
}

export function addToBlackhole(ip: string) {
    if (!ip) return;
    globalAny.__blackholeSession.add(ip);
    console.warn(`[HONEYPOT] IP Blacklisted: ${ip}`);
}

export function isBlackholed(ip: string): boolean {
    if (!ip) return false;
    return globalAny.__blackholeSession.has(ip);
}
