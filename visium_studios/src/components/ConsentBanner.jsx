import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  getConsent,
  saveConsent,
  gpcOn,
  CONSENT_ACTIVE,
  HAS_ADS,
  HAS_ANALYTICS,
} from "../lib/consent";

const ENABLED = CONSENT_ACTIVE || import.meta.env.DEV;

function Toggle({ label, desc, checked, onChange, locked }) {
  return (
    <label className="flex items-start justify-between gap-4 border-t border-white/10 py-3">
      <span>
        <span className="block text-sm text-white">{label}</span>
        <span className="block text-xs text-white/50">{desc}</span>
      </span>
      <input
        type="checkbox"
        checked={checked}
        disabled={locked}
        onChange={(e) => onChange?.(e.target.checked)}
        className="mt-1 h-4 w-4 accent-white"
      />
    </label>
  );
}

function bannerCopy() {
  const parts = [];
  if (HAS_ANALYTICS) parts.push("understand how the site is used");
  if (HAS_ADS) parts.push("measure our advertising");
  if (!parts.length) parts.push("improve the site");
  return `We use cookies to ${parts.join(" and ")}. Nothing loads until you choose.`;
}

export default function ConsentBanner() {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState("main");
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const gpc = gpcOn();

  useEffect(() => {
    if (!ENABLED) return;
    if (!getConsent()) {
      const t = setTimeout(() => setOpen(true), 1200);
      return () => clearTimeout(t);
    }
  }, []);

  useEffect(() => {
    if (!ENABLED) return;
    const show = () => {
      const c = getConsent();
      setAnalytics(!!c?.analytics);
      setMarketing(!!c?.marketing);
      setView("custom");
      setOpen(true);
    };
    window.addEventListener("open-consent", show);
    return () => window.removeEventListener("open-consent", show);
  }, []);

  // lets other UI (like the floating CTA) react while the banner is open
  useEffect(() => {
    document.documentElement.dataset.consent = open ? "open" : "";
  }, [open]);

  const choose = (a, m) => {
    const prev = getConsent();
    saveConsent({ analytics: a, marketing: m });
    setOpen(false);
    // withdrawing consent: reload so already-loaded scripts stop
    if ((prev?.analytics && !a) || (prev?.marketing && !m)) {
      window.location.reload();
    }
  };

  if (!ENABLED) return null;

  const btn = "py-2.5 text-sm border transition-colors";

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-label="Cookie preferences"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-4 left-4 right-4 z-[90] max-w-[400px] border border-white/15 bg-[#0B0B0B] p-5 text-white sm:right-auto"
        >
          <p className="text-[11px] uppercase tracking-[0.18em] text-white/50">
            Cookies
          </p>

          {view === "main" ? (
            <>
              <p className="mt-3 text-sm leading-relaxed text-white/80">
                {bannerCopy()}{" "}
                <Link to="/privacy" className="underline underline-offset-4">
                  Privacy policy
                </Link>
              </p>
              <div className="mt-5 grid grid-cols-2 gap-2">
                <button
                  onClick={() => choose(false, false)}
                  className={`${btn} border-white/25 hover:bg-white/10`}
                >
                  Decline all
                </button>
                <button
                  onClick={() => choose(HAS_ANALYTICS, HAS_ADS)}
                  className={`${btn} border-white bg-white text-[#0B0B0B] hover:bg-white/90`}
                >
                  Accept all
                </button>
              </div>
              <button
                onClick={() => setView("custom")}
                className="mt-3 text-xs text-white/60 underline underline-offset-4"
              >
                Customize
              </button>
            </>
          ) : (
            <>
              <div className="mt-3">
                <Toggle
                  label="Necessary"
                  desc="Required for the site to work."
                  checked
                  locked
                />
                {HAS_ANALYTICS && (
                  <Toggle
                    label="Analytics"
                    desc="Helps us see how the site is used."
                    checked={analytics}
                    onChange={setAnalytics}
                  />
                )}
                {HAS_ADS && (
                  <Toggle
                    label="Advertising"
                    desc={
                      gpc
                        ? "Off: your browser's privacy signal is on."
                        : "Measures the performance of our ads."
                    }
                    checked={gpc ? false : marketing}
                    onChange={setMarketing}
                    locked={gpc}
                  />
                )}
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <button
                  onClick={() => choose(false, false)}
                  className={`${btn} border-white/25 hover:bg-white/10`}
                >
                  Decline all
                </button>
                <button
                  onClick={() => choose(analytics, marketing)}
                  className={`${btn} border-white bg-white text-[#0B0B0B] hover:bg-white/90`}
                >
                  Save choices
                </button>
              </div>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
