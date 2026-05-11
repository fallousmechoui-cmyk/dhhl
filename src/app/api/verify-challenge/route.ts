import { NextResponse } from 'next/server';
import { signIp } from '@/lib/shield';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { webdriver, headlessFlags, suspiciousEnv } = body;

        // Get IP from Vercel edge headers
        const ip = (request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || '127.0.0.1').split(',')[0].trim();

        // Validate the passive JS environment checks
        if (webdriver === true || headlessFlags === true || suspiciousEnv === true) {
            return NextResponse.json({ error: 'Automated request detected' }, { status: 403 });
        }

        // Give them the cryptographically signed cookie
        const signedIp = await signIp(ip);
        const response = NextResponse.json({ success: true });
        response.cookies.set('_shield', signedIp, {
            maxAge: 86400, // 24 hours
            path: '/',
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
        });

        return response;
    } catch (err) {
        return NextResponse.json({ error: 'Server Error' }, { status: 500 });
    }
}
