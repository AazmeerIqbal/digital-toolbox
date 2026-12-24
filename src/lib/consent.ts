import { safeStorage } from "@/lib/browser";

export const CONSENT_KEY = "toolzaply-cookie-consent";

export type ConsentState = "accepted" | "declined" | null;

type ConsentValue = "granted" | "denied";
type ConsentPayload = Record<string, ConsentValue>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function readConsent(): ConsentState {
  const value = safeStorage.get(CONSENT_KEY);
  return value === "accepted" || value === "declined" ? value : null;
}

/**
 * Push a Consent Mode v2 update to Google.
 *
 * Previously the banner wrote "declined" to localStorage and nothing ever
 * read it — the button was decorative, while the AdSense script had already
 * loaded from index.html before the banner even appeared. Consent Mode is
 * the mechanism that actually carries the choice to Google: with it denied,
 * AdSense serves non-personalised ads and sets no advertising cookies, so
 * declining is honoured without removing ads entirely.
 */
function updateGoogleConsent(granted: boolean): void {
  if (typeof window === "undefined") return;
  const value: ConsentValue = granted ? "granted" : "denied";
  const payload: ConsentPayload = {
    ad_storage: value,
    ad_user_data: value,
    ad_personalization: value,
    analytics_storage: value,
  };

  window.dataLayer = window.dataLayer || [];
  // gtag must push the arguments object itself, not an array.
  const gtag =
    window.gtag ??
    function gtagShim(...args: unknown[]) {
      window.dataLayer!.push(args);
    };
  window.gtag = gtag;
  gtag("consent", "update", payload);
}

export function setConsent(state: Exclude<ConsentState, null>): void {
  safeStorage.set(CONSENT_KEY, state);
  updateGoogleConsent(state === "accepted");
}

/** True only when the user has explicitly accepted. */
export const hasAdConsent = (): boolean => readConsent() === "accepted";

/**
 * Re-apply a previously stored choice on load.
 *
 * index.html defaults every consent signal to denied before the AdSense
 * script runs, so this only ever needs to grant.
 */
export function applyStoredConsent(): void {
  if (readConsent() === "accepted") updateGoogleConsent(true);
}
