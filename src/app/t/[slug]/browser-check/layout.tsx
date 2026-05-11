"use client";

import { Suspense } from "react";

/**
 * Clean layout for browser-check.
 * FingerprintJS is now lazily loaded by the content component itself
 * only when it reaches the fingerprinting phase, completely avoiding
 * the React 19 layout injection crashes.
 */
export default function BrowserCheckLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <Suspense fallback={null}>
      {children}
    </Suspense>
  );
}