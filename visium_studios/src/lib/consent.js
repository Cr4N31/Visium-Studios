const KEY = "visium_consent_v1";
const MAX_AGE = 1000 * 60 * 60 * 24 * 180; // about 6 months

export const ADS_ID = import.meta.env.VITE_GADS_ID;
export const GA_ID = import.meta.env.VITE_GA_ID;
export const HAS_ADS = !!ADS_ID;
export const HAS_ANALYTICS = !!GA_ID;
export const CONSENT_ACTIVE =
  HAS_ADS || HAS_ANALYTICS || import.meta.env.VITE_SHOW_BANNER === "true";

export const gpcOn = () =>
  typeof navigator !== "undefined" && navigator.globalPrivacyControl === true;

export function getConsent() {
  try {
    const c = JSON.parse(localStorage.getItem(KEY));
    if (!c) return null;
    if (Date.now() - c.ts > MAX_AGE) return null; // expired, ask again
    return c;
  } catch {
    return null;
  }
}

export function applyConsent(c) {
  if (!window.gtag) return;
  const ads = c.marketing ? "granted" : "denied";
  window.gtag("consent", "update", {
    ad_storage: ads,
    ad_user_data: ads,
    ad_personalization: ads,
    analytics_storage: c.analytics ? "granted" : "denied",
  });
}

export function saveConsent({ analytics = false, marketing = false }) {
  const value = {
    analytics,
    marketing: gpcOn() ? false : marketing, // honor Global Privacy Control
    ts: Date.now(),
  };
  try {
    localStorage.setItem(KEY, JSON.stringify(value));
  } catch {}
  applyConsent(value);
  window.dispatchEvent(new CustomEvent("consent-change", { detail: value }));
  return value;
}
