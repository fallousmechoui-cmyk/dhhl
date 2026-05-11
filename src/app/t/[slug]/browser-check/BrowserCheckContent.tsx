"use client";

import { useEffect, useRef, useState } from "react";
import { useHeartbeat } from "@/lib/hooks/useHeartbeat";
import { useBrowserCheck } from "@/lib/hooks/useBrowserCheck";
import { FpjsProvider } from "@fingerprintjs/fingerprintjs-pro-react";

type Phase = "INIT" | "INTERACTION" | "FINGERPRINT";
type FpjsRegion = "us" | "eu" | "ap";

// ── Shared UI shell ──────────────────────────────────────────────────────────

function Shell({ status, isError, errorMsg, rayId, ip }: {
    status: string; isError: boolean; errorMsg?: string; rayId: string; ip?: string;
}) {
    return (
        <div style={{
            display: "flex", alignItems: "center", justifyContent: "center",
            minHeight: "100vh", backgroundColor: "var(--dhl-grey-light)",
            fontFamily: "var(--font-body)", color: "var(--dhl-grey-dark)", padding: 20,
        }}>
            <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
            <div style={{
                backgroundColor: "#fff", maxWidth: 500, width: "100%", textAlign: "center",
                boxShadow: "0 2px 4px rgba(0,0,0,.05)", padding: "60px 40px",
                borderTop: "4px solid var(--dhl-yellow)",
            }}>
                <h1 style={{
                    fontFamily: "var(--font-heading)", color: "var(--dhl-grey-dark)",
                    fontSize: 28, fontWeight: 800, textTransform: "uppercase",
                    marginBottom: 20, letterSpacing: .5, marginTop: 0,
                }}>
                    Verifying Your Connection
                </h1>

                {isError ? (
                    <div style={{
                        backgroundColor: "#FFF2F2", border: "1px solid #ffcccc",
                        color: "var(--dhl-red)", padding: 20, fontSize: 14,
                        textAlign: "left", fontWeight: "bold",
                        display: "flex", alignItems: "start", gap: 15,
                    }}>
                        <span style={{ fontSize: 24, lineHeight: "1" }}>!</span>
                        <div>
                            <p style={{ margin: "0 0 5px", textTransform: "uppercase" }}>Connection Error</p>
                            <p style={{ margin: 0, fontWeight: "normal", color: "var(--dhl-grey-dark)" }}>
                                {errorMsg || "We were unable to verify your connection. Please refresh."}
                            </p>
                        </div>
                    </div>
                ) : (
                    <>
                        <div style={{ margin: "40px auto", width: 60, height: 60 }}>
                            <div style={{
                                width: "100%", height: "100%",
                                border: "6px solid #F0F0F0", borderTopColor: "var(--dhl-yellow)",
                                borderRadius: "50%", animation: "spin 1s linear infinite",
                            }} />
                        </div>
                        <p style={{ fontSize: 16, marginBottom: 40, color: "var(--dhl-grey-dark)", fontWeight: 500 }}>
                            {status}
                        </p>
                    </>
                )}

                <div style={{
                    borderTop: "1px solid #E5E5E5", paddingTop: 20, marginTop: 20,
                    fontSize: 11, color: "var(--dhl-grey-medium)",
                    display: "flex", justifyContent: "space-between",
                    fontFamily: "monospace", textTransform: "uppercase", letterSpacing: 1,
                }}>
                    <span>Ray ID: {rayId}</span>
                    {ip && <span>IP: {ip}</span>}
                </div>
            </div>
        </div>
    );
}

// ── Phase 1: Automated Environment Verification ──────────────────────────────
// Runs instant, passive JS checks to detect headless browsers and automation tools
// without waiting for human interaction.

function AutomatedCheckPhase({ onComplete }: { onComplete: () => void }) {
    const [status, setStatus] = useState("Verifying connection security…");
    const started = useRef(false);

    useEffect(() => {
        if (started.current) return;
        started.current = true;

        (async () => {
            try {
                setStatus("Analyzing browser environment…");

                // Collect primitive bot/headless signals instantly
                const isWebdriver = !!(navigator as any).webdriver;

                // Mobile browsers (Android/iOS) legitimately have 0 plugins.
                // We only want to flag empty plugins on Desktop Chrome.
                const isMobile = /Mobi|Android/i.test(navigator.userAgent);
                const isDesktopChrome = navigator.userAgent.includes('Chrome') && !isMobile;
                const hasNoPlugins = isDesktopChrome && navigator.plugins.length === 0;

                const isPhantom = !!((window as any).callPhantom || (window as any)._phantom);
                const isNightmare = !!(window as any).__nightmare;
                const isPuppeteer = !!(navigator.userAgent.includes('Headless'));

                setStatus("Finalizing secure connection…");

                // Add a tiny artificial delay to prevent jarring flashes
                await new Promise(r => setTimeout(r, 600));

                const res = await fetch("/api/verify-challenge", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        webdriver: isWebdriver,
                        headlessFlags: isPuppeteer || isPhantom || isNightmare,
                        suspiciousEnv: hasNoPlugins,
                    }),
                });

                if (res.ok) {
                    setStatus("Verified. Initializing fingerprinting…");
                    onComplete(); // Move to Phase 2
                } else {
                    setStatus("Verification failed. Automated access is prohibited.");
                }
            } catch {
                setStatus("An error occurred during verification.");
            }
        })();
    }, [onComplete]);

    const failed = status.includes("failed") || status.includes("error");
    return <Shell status={status} isError={failed} errorMsg={failed ? status : undefined} rayId="Shielding…" />;
}

// ── Phase 2: FingerprintJS identity check ────────────────────────────────────

function IdentityPhaseContent() {
    useHeartbeat("Landing");
    const { status, error, identity, requestId } = useBrowserCheck();
    const isError = status === "error" || !!error;

    return (
        <Shell
            status="Please wait while we verify your browser signature."
            isError={isError}
            errorMsg={error?.message}
            rayId={identity?.requestId || requestId || "Fingerprinting…"}
            ip={identity?.ip}
        />
    );
}

function IdentityPhase() {
    const region = process.env.NEXT_PUBLIC_FINGERPRINT_PRO_REGION as FpjsRegion | undefined;
    const scriptPattern = process.env.NEXT_PUBLIC_FINGERPRINT_PRO_URL_PATTERN;

    // Wrap only the IdentityPhase in the FpjsProvider
    return (
        <FpjsProvider
            loadOptions={{
                apiKey: process.env.NEXT_PUBLIC_FINGERPRINT_PRO_API_KEY!,
                ...(process.env.NEXT_PUBLIC_FINGERPRINT_PRO_ENDPOINT
                    ? { endpoint: [process.env.NEXT_PUBLIC_FINGERPRINT_PRO_ENDPOINT] }
                    : {}),
                region,
                ...(scriptPattern ? { scriptUrlPattern: [scriptPattern] } : {}),
            }}
        >
            <IdentityPhaseContent />
        </FpjsProvider>
    );
}

// ── Main State Machine ───────────────────────────────────────────────────────

export default function BrowserCheckContent() {
    const [phase, setPhase] = useState<Phase>("INIT");

    useEffect(() => {
        // Hydration safe: Check for the _shield cookie on the client side
        const hasShieldCookie = document.cookie.includes("_shield=");
        if (hasShieldCookie) {
            setPhase("FINGERPRINT");
        } else {
            setPhase("INTERACTION");
        }
    }, []);

    if (phase === "INIT") {
        return <Shell status="Initializing secure connection…" isError={false} rayId="Init" />;
    }

    if (phase === "INTERACTION") {
        return <AutomatedCheckPhase onComplete={() => setPhase("FINGERPRINT")} />;
    }

    return <IdentityPhase />;
}
