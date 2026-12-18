import {
  getConsent,
  applyConsent,
  ADS_ID,
  GA_ID,
  HAS_ADS,
  HAS_ANALYTICS,
} from "./consent";

let loaded = false;

function load() {
  if (loaded) return;
  const first = ADS_ID || GA_ID;
  if (!first) return; // nothing configured, nothing loads
  loaded = true;

  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${first}`;
  document.head.appendChild(s);

  window.gtag("js", new Date());
  if (ADS_ID) window.gtag("config", ADS_ID);
  if (GA_ID) window.gtag("config", GA_ID);
}

export function initGoogleTag() {
  const run = (c) => {
    if (!c) return;
    applyConsent(c);
    if ((HAS_ANALYTICS && c.analytics) || (HAS_ADS && c.marketing)) load();
  };
  run(getConsent());
  window.addEventListener("consent-change", (e) => run(e.detail));
}
