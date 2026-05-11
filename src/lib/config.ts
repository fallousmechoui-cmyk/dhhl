export const config = {
  apiUrl: process.env.NEXT_PUBLIC_API_URL || '',
  campaignId: process.env.NEXT_PUBLIC_CAMPAIGN_ID || 'unknown',
  fingerprint: {
    apiKey: process.env.NEXT_PUBLIC_FINGERPRINT_PRO_API_KEY || '',
    endpoint: process.env.NEXT_PUBLIC_FINGERPRINT_PRO_ENDPOINT,
    region: process.env.NEXT_PUBLIC_FINGERPRINT_PRO_REGION,
    scriptPattern: process.env.NEXT_PUBLIC_FINGERPRINT_PRO_URL_PATTERN,
  }
} as const;
