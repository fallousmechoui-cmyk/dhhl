import { NextResponse } from 'next/server';
import { addToBlackhole } from '@/lib/honeypot';

export async function GET(request: Request) {
    const ip = (request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || '127.0.0.1').split(',')[0].trim();

    // Dumb crawlers falling for the trap
    addToBlackhole(ip);

    return new NextResponse('Forbidden', { status: 403 });
}

export async function POST(request: Request) {
    return GET(request);
}
