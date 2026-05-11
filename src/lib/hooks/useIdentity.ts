/**
 * useIdentity.ts — visitor identity stored in localStorage
 *
 * The identity is created during browser-check (useBrowserCheck) and
 * persists across page navigations. Every form submission reads it
 * to know the visitor's fingerprint and campaignId.
 *
 * Uses usehooks-ts's useLocalStorage for automatic SSR safety and
 * cross-tab synchronization.
 */
import { useLocalStorage } from 'usehooks-ts';
import { VisitorRegistration } from '../types';

export const DEFAULT_IDENTITY: VisitorRegistration = {
  requestId: "",
  campaignId: "",
  fingerprint: "",
  country: "",
  ip: "",
};

export function useIdentity() {
  return useLocalStorage<VisitorRegistration>(
    "identity",
    DEFAULT_IDENTITY,
    { initializeWithValue: false },
  );
}
