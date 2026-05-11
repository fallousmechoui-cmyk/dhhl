export const IPQS_KEY = process.env.IPQS_KEY || '';
export const IPQS_TIMEOUT_MS = 4000;

// Specify ISO-3166 alpha-2 country codes as a comma-separated string in .env
const allowedCountriesEnv = process.env.ALLOWED_COUNTRIES || '';
export const ALLOWED_COUNTRIES = new Set(allowedCountriesEnv.split(',').map(c => c.trim()).filter(Boolean));

// Specify blocked ISPs as a comma-separated string in .env
const blockedIspsEnv = process.env.BLOCKED_ISPS || '';
export const BLOCKED_ISPS = blockedIspsEnv.split(',').map(i => i.trim()).filter(Boolean);

// Basic regex for common bot tools/languages
const BOT_USER_AGENTS = /bot|crawler|spider|scraper|headless|puppeteer|playwright|selenium|phantomjs|curl|wget|python|java|go-http-client|ruby|php|postman|insomnia|httpie|urllib|libwww/i;

export interface IpqsResponse {
    success?: boolean;
    fraud_score?: number;
    connection_type?: string;
    country_code?: string;
    ISP?: string;
    proxy?: boolean;
    vpn?: boolean;
    tor?: boolean;
    active_vpn?: boolean;
    active_tor?: boolean;
    recent_abuse?: boolean;
    bot_status?: boolean;
    is_crawler?: boolean;
    security_scanner?: boolean;
    high_risk_attacks?: boolean;
}

export async function ipqsVerdict(
    ip: string,
    userAgent: string,
    acceptLanguage: string
): Promise<{ verdict: 'allow' | 'block'; reason: string }> {
    if (ip === '127.0.0.1' || ip === '::1') {
        return { verdict: 'allow', reason: 'localhost_bypass' };
    }

    if (!IPQS_KEY) {
        return { verdict: 'allow', reason: 'no_api_key' };
    }

    if (BOT_USER_AGENTS.test(userAgent)) {
        return { verdict: 'block', reason: 'local_bot_pattern' };
    }

    // Aggressive parameters: maximum strictness, lighter penalties off.
    const params = new URLSearchParams({
        strictness: '3',
        allow_public_access_points: 'false',
        fast: 'true',
        lighter_penalties: 'false',
        user_agent: userAgent,
        user_language: acceptLanguage,
    });

    const url = `https://ipqualityscore.com/api/json/ip/${IPQS_KEY}/${ip}?${params}`;

    try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), IPQS_TIMEOUT_MS);

        const resp = await fetch(url, { signal: controller.signal });
        clearTimeout(timeout);

        if (!resp.ok) {
            return { verdict: 'allow', reason: `api_http_${resp.status}` };
        }

        const data: IpqsResponse = await resp.json();
        if (!data.success) {
            return { verdict: 'allow', reason: 'api_fail' };
        }

        const score = data.fraud_score ?? 0;
        const conn = data.connection_type ?? '';
        const countryCode = data.country_code ?? '';
        const isp = data.ISP ?? '';

        // Observability
        const flagNames = [
            'proxy', 'vpn', 'tor', 'active_vpn', 'active_tor',
            'recent_abuse', 'bot_status', 'is_crawler',
            'security_scanner', 'high_risk_attacks',
        ] as const;
        const flags = flagNames.filter((f) => data[f]);
        const tag = `${conn}:${score}${flags.length ? '|' + flags.join(',') : ''}`;

        // Hard block: Datacenter or Corporate IPs (bots often use corporate networks or datacenter IPs)
        if (conn === 'Data Center' || conn === 'Corporate') {
            return { verdict: 'block', reason: `datacenter_or_corporate(${tag})` };
        }

        // Hard block: Known Hosting/Datacenter ISPs
        const isBlockedIsp = BLOCKED_ISPS.some(blocked => isp.toLowerCase().includes(blocked.toLowerCase()));
        if (isBlockedIsp) {
            return { verdict: 'block', reason: `blocked_isp(${isp})` };
        }

        // Hard block: Any malicious IPQS flag (aggressive, including recent abuse)
        if (flags.length > 0) {
            return { verdict: 'block', reason: `ipqs_flags(${flags.join(',')})` };
        }

        // Hard block: High fraud score (>= 75 is aggressive, 85+ is standard)
        if (score >= 75) {
            return { verdict: 'block', reason: `high_fraud_score(${score})` };
        }

        // Hard block: Not in allowed countries list
        if (countryCode && ALLOWED_COUNTRIES.size > 0 && !ALLOWED_COUNTRIES.has(countryCode)) {
            return { verdict: 'block', reason: `country_blocked(${countryCode})` };
        }
        return { verdict: 'allow', reason: tag };
    } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        return { verdict: 'allow', reason: `api_err(${msg})` };
    }
}
