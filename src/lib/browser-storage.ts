/**
 * browser-storage.ts — SSR-safe localStorage helpers
 *
 * Stores two things:
 *   "identity" — the VisitorRegistration object (fingerprint, IP, country, etc.)
 *   "geo"      — cached IP geolocation result
 *
 * These are written during browser-check and read by form submission hooks.
 * All functions are safe to call during SSR (they return null/undefined).
 */
"use client";

import type { VisitorRegistration } from "./types";

// ---------------------------------------------------------------------------
// SSR-safe read/write
// ---------------------------------------------------------------------------

function read<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  try { return JSON.parse(window.localStorage.getItem(key) || "null"); }
  catch { return null; }
}

function write(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try { window.localStorage.setItem(key, JSON.stringify(value)); }
  catch { /* quota exceeded */ }
}

// ---------------------------------------------------------------------------
// Identity
// ---------------------------------------------------------------------------

/** Read the saved visitor identity, or null if browser-check hasn't run yet. */
export function getIdentity(): VisitorRegistration | null {
  const v = read<VisitorRegistration>("identity");
  return v?.fingerprint ? v : null;
}

// ---------------------------------------------------------------------------
// Geo cache
// ---------------------------------------------------------------------------

export type GeoCache = { ip: string; countryCode: string; countryName: string };

export function setGeo(v: GeoCache): void {
  write("geo", { ...v, cachedAt: Date.now() });
}

export function getGeo(): GeoCache | null {
  const v = read<GeoCache & { cachedAt?: number }>("geo");
  return v?.ip ? v : null;
}

/** Get the visitor's country code from geo cache or identity, or undefined. */
export function getCountryCode(): string | undefined {
  return getGeo()?.countryCode || getIdentity()?.country || undefined;
}
