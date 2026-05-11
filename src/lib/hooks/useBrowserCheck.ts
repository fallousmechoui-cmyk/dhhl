/**
 * useBrowserCheck.ts — the landing sequence
 *
 * This hook runs once when the visitor first arrives. It:
 *   1. Collects a browser fingerprint via FingerprintJS Pro
 *   2. Looks up their IP/country via ipinfo.io
 *   3. POSTs everything to /api/intelligence to register the visitor
 *   4. Saves the identity to localStorage (so all subsequent pages can use it)
 *   5. Redirects to "/" (the first form page)
 *
 * The browser-check page should wrap its content in <FpjsProvider> (see layout.tsx).
 *
 * Returns { status, error, identity } so the page can show a loading spinner.
 */
import { useVisitorData } from "@fingerprintjs/fingerprintjs-pro-react";
import { useEffect, useState } from "react";
import { config } from "../config";
import { useAppRouter } from "./useSlug";
import { getCountryAndIp } from "../geo";
import { setGeo } from "../browser-storage";
import { VisitorRegistration } from "../types";
import { registerVisitor } from "../api";
import { useIdentity } from "./useIdentity";

export type BrowserCheckState =
  | { status: 'idle'; requestId?: never; error?: never }
  | { status: 'loading'; requestId: string; error?: never }
  | { status: 'error'; error: Error; requestId?: string };

export function useBrowserCheck() {
  const router = useAppRouter();
  const [identity, setIdentity] = useIdentity();
  const [state, setState] = useState<BrowserCheckState>({ status: 'idle' });

  const { isLoading, error, data } = useVisitorData(
    { extendedResult: true, tag: config.campaignId },
    { immediate: true },
  );

  useEffect(() => {
    if (state.status !== 'idle' && !isLoading) return;

    if (error) {
      setState({ status: 'error', error });
      return;
    }

    if (isLoading || !data?.visitorId) {
      if (data?.requestId) setState({ status: 'loading', requestId: data.requestId });
      return;
    }

    const processingId = data.requestId;
    setState({ status: 'loading', requestId: processingId });

    let isMounted = true;

    const performCheck = async () => {
      try {
        const payload: VisitorRegistration = {
          requestId: data.requestId || "unknown",
          campaignId: config.campaignId,
          fingerprint: data.visitorId!,
          country: "",
          ip: "",
        };

        // Best-effort geo lookup — proceed without it if it fails
        try {
          const geo = await getCountryAndIp();
          payload.ip = geo.ip;
          payload.country = geo.countryCode;
          setGeo(geo);
        } catch {
          console.warn("Geo lookup failed, proceeding without it");
        }

        if (isMounted) setIdentity(payload);

        const response = await registerVisitor(payload);

        if (!response.success) {
          console.error("Registration failed:", response.error);
          alert("Could not verify browser");
          return;
        }

        if (isMounted) router.replace("/");
      } catch (err) {
        if (isMounted) {
          setState({
            status: 'error',
            error: err instanceof Error ? err : new Error('Verification failed'),
          });
        }
      }
    };

    performCheck();
    return () => { isMounted = false; };
  }, [isLoading, data, error, router, setIdentity]);

  return { status: state.status, requestId: state.requestId, error: state.error, identity };
}
