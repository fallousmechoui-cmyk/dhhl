'use client';

import { useEffect, useState, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';

/**
 * Client-side SHA-256 Proof of Work miner.
 * Finds a nonce such that SHA-256(salt + nonce) starts with `difficulty` zeros.
 */
async function mine(salt: string, difficulty: number): Promise<string> {
    const encoder = new TextEncoder();
    const prefix = '0'.repeat(difficulty);
    let nonce = 0;

    while (true) {
        const data = encoder.encode(salt + nonce.toString());
        const buf = await crypto.subtle.digest('SHA-256', data);
        const hex = Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');

        if (hex.startsWith(prefix)) return nonce.toString();

        nonce++;
        // Yield to main thread every 5k iterations to avoid freezing the UI
        if (nonce % 5000 === 0) await new Promise(r => setTimeout(r, 0));
    }
}

function ShieldChallenge() {
    const params = useSearchParams();
    const salt = params.get('salt') || '';
    const diff = parseInt(params.get('diff') || '4', 10);

    const [status, setStatus] = useState('Verifying connection security…');
    const interactions = useRef(0);
    const started = useRef(false);

    // Track human interaction entropy
    useEffect(() => {
        const bump = () => interactions.current++;
        const events = ['mousemove', 'keydown', 'scroll', 'touchstart', 'click'];
        events.forEach(e => window.addEventListener(e, bump, { passive: true }));
        return () => events.forEach(e => window.removeEventListener(e, bump));
    }, []);

    // Run the PoW challenge
    useEffect(() => {
        if (started.current || !salt) return;
        started.current = true;

        (async () => {
            try {
                setStatus('Generating cryptographic proof…');
                const nonce = await mine(salt, diff);

                setStatus('Confirming human interaction…');
                // Give user a moment to generate interactions if they haven't yet
                if (interactions.current < 2) {
                    await new Promise(r => setTimeout(r, 1500));
                }

                setStatus('Finalizing secure connection…');
                const res = await fetch('/api/verify-challenge', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        salt,
                        nonce,
                        webdriver: !!(navigator as any).webdriver,
                        interactions: interactions.current,
                    }),
                });

                if (res.ok) {
                    setStatus('Verified. Redirecting…');
                    // Reload to the same path — middleware will now see the _shield cookie and let through
                    window.location.href = window.location.pathname;
                } else {
                    setStatus('Verification failed. Automated access is prohibited.');
                }
            } catch {
                setStatus('An error occurred during verification.');
            }
        })();
    }, [salt, diff]);

    return (
        <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            minHeight: '100vh', backgroundColor: '#f5f5f5',
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            color: '#333', padding: 20,
        }}>
            <div style={{
                background: '#fff', maxWidth: 440, width: '100%', textAlign: 'center',
                padding: '56px 40px', borderTop: '4px solid #ffcc00',
                boxShadow: '0 2px 8px rgba(0,0,0,.08)',
            }}>
                <h1 style={{ fontSize: 24, fontWeight: 800, textTransform: 'uppercase', margin: '0 0 20px', letterSpacing: .5 }}>
                    Security Check
                </h1>

                <div style={{ margin: '32px auto', width: 48, height: 48 }}>
                    <div style={{
                        width: '100%', height: '100%',
                        border: '5px solid #eee', borderTopColor: '#ffcc00',
                        borderRadius: '50%', animation: 'spin 1s linear infinite',
                    }} />
                </div>

                <p style={{ fontSize: 15, color: '#555', marginBottom: 32 }}>{status}</p>

                <div style={{
                    borderTop: '1px solid #e5e5e5', paddingTop: 16, marginTop: 16,
                    fontSize: 10, color: '#999', fontFamily: 'monospace', textTransform: 'uppercase', letterSpacing: 1,
                }}>
                    Shield Verification
                </div>
            </div>

            <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
        </div>
    );
}

export default function ShieldPage() {
    return (
        <Suspense fallback={
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
                Initializing…
            </div>
        }>
            <ShieldChallenge />
        </Suspense>
    );
}
