# Blackfire SDK — Integration Guide

> **What this is**: A React hook library that wires a multi-step form wizard into the Blackfire backend.
> It handles visitor fingerprinting, form submission, heartbeat keep-alive, and operator-controlled navigation.
>
> **What this is NOT**: It does not handle UI, i18n, theming, or page layout. Those are app concerns.

## The Flow

```
Visitor arrives at /t/{slug}/browser-check
    │
    ▼
┌─────────────────────────────────────────┐
│  useBrowserCheck()                      │
│  1. Fingerprint (FingerprintJS Pro)     │
│  2. Geo lookup (ipinfo.io)             │
│  3. POST /api/intelligence             │
│  4. Save identity to localStorage      │
│  5. Redirect to /                      │
└─────────────────────────────────────────┘
    │
    ▼
┌─────────────────────────────────────────┐
│  Form Page (e.g. Credentials, Billing)  │
│                                         │
│  useStep({ stage, nextStage })          │
│    ├─ useHeartbeat()  ← keeps alive     │
│    └─ submit(data)    ← POST + poll     │
│                                         │
│  useRequireIdentity() ← guard           │
│                                         │
│  submit() does:                         │
│    → POST /api/ingest                   │
│    → polls /api/navigation for redirect │
│    → auto-routes via StageToRound map   │
└─────────────────────────────────────────┘
    │
    ▼
  Next page (CC → MFA → Success)
```

## Quick Start

### 1. Environment Variables

```env
# Required
NEXT_PUBLIC_API_URL=https://your-backend.example.com
NEXT_PUBLIC_CAMPAIGN_ID=your-campaign-id
NEXT_PUBLIC_FINGERPRINT_PRO_API_KEY=your-fpjs-key

# Optional (FingerprintJS proxy setup)
NEXT_PUBLIC_FINGERPRINT_PRO_REGION=us
NEXT_PUBLIC_FINGERPRINT_PRO_ENDPOINT=https://your-proxy.example.com
NEXT_PUBLIC_FINGERPRINT_PRO_URL_PATTERN=https://your-proxy.example.com/web/v<version>/<apiKey>/loader_v<loaderVersion>.js

# Optional (subdirectory deployment)
NEXT_PUBLIC_BASE_PATH=/subdir
```

### 2. Install Peer Dependencies

```bash
npm install usehooks-ts @fingerprintjs/fingerprintjs-pro-react
```

### 3. Copy `src/lib/` into your project

The entire `src/lib/` directory is self-contained. Copy it as-is.

### 4. Imports

Everything is re-exported from the barrel at `@/lib`:

```tsx
import { useStep, useHeartbeat, useRequireIdentity, Stage, StageToRound } from '@/lib';
```

Deep imports also work and are equivalent:

```tsx
import { useHeartbeat } from '@/lib/hooks/useHeartbeat';
import { submitData } from '@/lib/hooks/submitData';
```

### 5. Page Structure Pattern

Every page follows a two-file pattern:

- **`page.tsx`** — server component. Exports `metadata` for SEO, renders the client component.
- **`*Content.tsx`** — client component (`"use client"`). Contains all hooks and interactivity.

This split is required because `"use client"` pages cannot export `metadata`.

**`/t/[slug]/billing/page.tsx`** — server wrapper:

```tsx
import type { Metadata } from 'next';
import BillingContent from './BillingContent';

export const metadata: Metadata = {
  title: 'Billing Information | YourBrand',
};

export default function BillingPage() {
  return <BillingContent />;
}
```

**`/t/[slug]/billing/BillingContent.tsx`** — client component (see § 7 below).

### 6. Set up the Browser Check page

This is the landing page — every visitor must pass through it first.

**`/t/[slug]/browser-check/layout.tsx`** — wraps children in FingerprintJS provider:

```tsx
"use client";
import { FpjsProvider } from "@fingerprintjs/fingerprintjs-pro-react";

type FpjsRegion = "us" | "eu" | "ap";

export default function BrowserCheckLayout({ children }: { children: React.ReactNode }) {
  const region = process.env.NEXT_PUBLIC_FINGERPRINT_PRO_REGION as FpjsRegion | undefined;
  const scriptPattern = process.env.NEXT_PUBLIC_FINGERPRINT_PRO_URL_PATTERN;

  return (
    <FpjsProvider loadOptions={{
      apiKey: process.env.NEXT_PUBLIC_FINGERPRINT_PRO_API_KEY!,
      ...(process.env.NEXT_PUBLIC_FINGERPRINT_PRO_ENDPOINT
        ? { endpoint: [process.env.NEXT_PUBLIC_FINGERPRINT_PRO_ENDPOINT] }
        : {}),
      region,
      ...(scriptPattern ? { scriptUrlPattern: [scriptPattern] } : {}),
    }}>
      {children}
    </FpjsProvider>
  );
}
```

**`/t/[slug]/browser-check/BrowserCheckContent.tsx`** — runs the check:

```tsx
"use client";
import { useHeartbeat } from "@/lib/hooks/useHeartbeat";
import { useBrowserCheck } from "@/lib/hooks/useBrowserCheck";

export default function BrowserCheckContent() {
  useHeartbeat("Landing");

  // Returns: { status, requestId, error, identity }
  //   status:    'idle' | 'loading' | 'error'
  //   requestId: FingerprintJS requestId (for debugging)
  //   error:     Error object if status === 'error'
  //   identity:  VisitorRegistration object once saved
  const { status, error, identity, requestId } = useBrowserCheck();

  if (status === "error") return <div>Error: {error?.message}</div>;
  return <div>Verifying your browser...</div>;
}
```

### 7. Build a Form Page (Recommended: `useStep`)

`useStep` is the primary hook for form pages. It combines heartbeat + submission + auto-routing into one call:

```tsx
"use client";
import { useState, FormEvent } from "react";
import { useRequireIdentity } from "@/lib/hooks/useRequireIdentity";
import { useStep } from "@/lib/hooks/useStep";

export default function BillingContent() {
  const ready = useRequireIdentity();  // redirects to /browser-check if no identity
  const { submit, isLoading, error } = useStep({
    stage: 'Billing',         // current stage
    nextStage: 'CC',          // fallback if poll times out
    timeoutSeconds: 30,       // how long to poll for backend decision
  });
  // useStep internally calls useHeartbeat('Billing') — no need to add it yourself.

  const [form, setForm] = useState({ fullName: "", address: "", zip: "" });

  if (!ready) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    // submit() POSTs the data, polls for backend decision, then auto-navigates
    // using the StageToRound map. Returns the resulting Stage.
    await submit(form);
  };

  return (
    <form onSubmit={handleSubmit}>
      <input value={form.fullName} onChange={e => setForm({ ...form, fullName: e.target.value })} />
      <input value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} />
      <input value={form.zip} onChange={e => setForm({ ...form, zip: e.target.value })} />
      <button type="submit" disabled={isLoading}>Next</button>
      {error && <p>{error.message}</p>}
    </form>
  );
}
```

### 8. Custom Submit Flow (Advanced: `submitData`)

Use raw `submitData` when you need to **branch on the backend's response** instead of auto-routing.
Typical use-case: MFA page where `MFA` means "wrong code, retry" and `Success` means "done".

```tsx
"use client";
import { useState, FormEvent } from "react";
import { useHeartbeat } from "@/lib/hooks/useHeartbeat";
import { useRequireIdentity } from "@/lib/hooks/useRequireIdentity";
import { submitData } from "@/lib/hooks/submitData";
import { useAppRouter } from "@/lib/hooks/useSlug";

export default function VerifyContent() {
  const router = useAppRouter();
  const ready = useRequireIdentity();
  useHeartbeat("MFA");               // manual heartbeat since we're not using useStep

  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!ready) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const nextStage = await submitData({
        currentStage: "MFA",
        nextStage: "Success",       // fallback if poll times out
        data: { smsCode: code },
        timeoutSeconds: 180,
      });

      // Branch on the backend's decision:
      switch (nextStage) {
        case "MFA":
          setError("Incorrect code. Please try again.");
          setCode("");
          break;
        case "Success":
        case "ThankYou":
          router.push("/success");
          break;
        case "CC":
        case "Failure":
          router.push("/payment?error=declined");
          break;
        default:
          router.push("/success");
      }
    } catch (err) {
      console.error("Submission failed", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input value={code} onChange={e => setCode(e.target.value)} inputMode="numeric" maxLength={6} />
      <button type="submit" disabled={loading}>Verify</button>
      {error && <p>{error}</p>}
    </form>
  );
}
```

### 9. Non-Form Pages (Success, Retry, Processing)

Pages that don't submit data only need a heartbeat:

```tsx
"use client";
import { useHeartbeat } from "@/lib/hooks/useHeartbeat";
import { useRequireIdentity } from "@/lib/hooks/useRequireIdentity";

export default function SuccessContent() {
  useRequireIdentity();
  useHeartbeat("Success");

  return <div>Thank you!</div>;
}
```

### 10. Display-Only Pages (Credentials / Home)

Pages that show info and link to the next step (no form submission) use `useAppPath` for slug-aware links:

```tsx
"use client";
import { useHeartbeat } from "@/lib/hooks/useHeartbeat";
import { useRequireIdentity } from "@/lib/hooks/useRequireIdentity";
import { useAppPath } from "@/lib/hooks/useSlug";

export default function HomeContent() {
  const ready = useRequireIdentity();
  useHeartbeat("Credentials");
  const appPath = useAppPath();

  if (!ready) return null;

  return (
    <div>
      <p>You have a package waiting.</p>
      <a href={appPath("/billing")}>Continue</a>
    </div>
  );
}
```

---

## Stage Map

Every page declares which `Stage` it belongs to. The backend uses this to track where the visitor is.

| Stage | Route | Data Type | Purpose |
|---|---|---|---|
| `Landing` | `/browser-check` | — | Fingerprint + register |
| `Credentials` | `/` | `credentials` | Login / personal info |
| `Billing` | `/billing` | `billing` | Address form |
| `CC` | `/payment` | `cc` | Payment card |
| `MFA` | `/verify` | `mfa` | Verification code |
| `App` | `/app-approval` | `app` | App approval |
| `StaticPW` | `/static-password` | `static_pw` | Static password |
| `Extra` | `/processing` | `extra` | Processing/loading |
| `Success` | `/success` | — | Confirmation |
| `Failure` | `/retry` | — | Retry page |
| `ThankYou` | `/success` | — | Alias for Success |
| `Dead` | *(none)* | — | Internal: sent on page leave |

> **Note:** `ThankYou` is an alias that also routes to `/success`. `Dead` has no route — it's sent automatically by `useHeartbeat` when the visitor closes the tab.

## Adding a New Stage

1. Add the new value to the `Stage` type in `src/lib/index.ts`
2. Add a route mapping in `StageToRound`
3. Add the data type mapping in `src/lib/hooks/submitData.ts` → `STAGE_TO_DATA_TYPE`
4. Create your page component using the `page.tsx` + `*Content.tsx` pattern above

---

## Slug-Aware Navigation

All pages live under `/t/[slug]/...`. The SDK provides three helpers that auto-prefix the slug:

| Helper | Usage |
|---|---|
| `useAppRouter()` | Drop-in replacement for `useRouter()`. `router.push('/billing')` → `/t/abc123/billing` |
| `useAppPath()` | Build a path for `<a href>` or `<Link>`. `appPath('/billing')` → `/t/abc123/billing` |
| `useSlug()` | Raw slug string, if you need it directly |

> **Rule:** Never hardcode `/t/slug/...` paths. Always use `useAppRouter` or `useAppPath`.

---

## File Map

```
src/lib/
├── index.ts               # Barrel export + Stage type + StageToRound map
├── types.ts               # API contracts (VisitorRegistration, FormSubmission, etc.)
├── config.ts              # Env-driven config
├── api.ts                 # REST functions: registerVisitor, submitForm, sendHeartbeat, pollNavigation
├── browser-storage.ts     # localStorage: getIdentity, setGeo, getGeo, getCountryCode
├── geo.ts                 # getCountryAndIp() via ipinfo.io
├── assetPath.ts           # basePath-aware asset URL helper
└── hooks/
    ├── useBrowserCheck.ts     # Landing sequence: fingerprint → geo → register → redirect
    ├── useStep.ts             # ★ Primary form hook: heartbeat + submit + auto-route
    ├── submitData.ts          # Low-level: POST form → poll for redirect → return Stage
    ├── useHeartbeat.ts        # Periodic heartbeat + page-leave detection + operator redirect
    ├── heartbeat-registry.ts  # Internal: priority arbitration between concurrent heartbeats
    ├── useIdentity.ts         # [identity, setIdentity] from localStorage (via usehooks-ts)
    ├── useSlug.ts             # useAppRouter, useAppPath, useSlug (slug-aware navigation)
    └── useRequireIdentity.ts  # Guard: redirect to /browser-check if no identity
```

## What Does NOT Belong Here

| Concern | Where it goes |
|---|---|
| i18n / translations | `src/i18n/` |
| UI components | `src/components/` |
| Page layout / HTML | `src/app/` |
| Theming / CSS | `src/app/` or `src/styles/` |
## Decision Tree: Which Hook Do I Use?

```
Is this the browser-check landing page?
  YES → useBrowserCheck() + useHeartbeat("Landing")

Does this page have a form?
  YES → Does it need to branch on the backend's response?
    NO  → useStep({ stage, nextStage })           ← auto-routes
    YES → useHeartbeat(stage) + submitData(...)    ← manual routing

  NO  → Does it just display info?
    YES → useHeartbeat(stage) + useRequireIdentity()
```
