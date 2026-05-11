/**
 * geo.ts — IP geolocation lookup
 *
 * Called once during browser-check to get the visitor's IP and country.
 * Uses ipinfo.io's free tier (no API key needed, ~50k req/month).
 */

export async function getCountryAndIp(): Promise<{
    ip: string;
    countryCode: string;
    countryName: string;
}> {
    const res = await fetch('https://ipinfo.io/json', {
        headers: { Accept: 'application/json' },
    });
    if (!res.ok) throw new Error(`ipinfo.io: HTTP ${res.status}`);

    const data = await res.json();
    if (!data?.ip || !data?.country) throw new Error('ipinfo.io: unexpected response');

    return { ip: data.ip, countryCode: data.country, countryName: data.country };
}
