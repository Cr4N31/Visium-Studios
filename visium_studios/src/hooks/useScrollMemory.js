import { useEffect, useLayoutEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

// Remembers how far down a page the visitor was and puts them back there when
// they return with the back button or the article's Back link.
// Call it once at the top of any page that links to articles (Home, Insights).
export default function useScrollMemory() {
  const { key, pathname } = useLocation();
  const navigationType = useNavigationType();
  // "default" is the key of every freshly loaded page, so add the path too.
  const storageKey = `scroll:${pathname}:${key}`;

  // Save the position while scrolling (one write per frame at most).
  useEffect(() => {
    let frame = 0;
    const save = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        try {
          sessionStorage.setItem(storageKey, String(window.scrollY));
        } catch {
          /* storage unavailable, nothing to remember */
        }
      });
    };
    window.addEventListener("scroll", save, { passive: true });
    return () => {
      window.removeEventListener("scroll", save);
      cancelAnimationFrame(frame);
    };
  }, [storageKey]);

  // Restore only when arriving through history (back / forward), never on a
  // normal link click, which should start at the top.
  useLayoutEffect(() => {
    if (navigationType !== "POP") return undefined;
    let target = 0;
    try {
      target = Number(sessionStorage.getItem(storageKey)) || 0;
    } catch {
      return undefined;
    }
    if (!target) return undefined;

    // Lazy images, fonts and scroll-reveal sections can make the page shorter
    // than it will be, so keep nudging for about a second until it lands.
    let tries = 0;
    let timer = 0;
    const apply = () => {
      window.scrollTo(0, target);
      if (Math.abs(window.scrollY - target) > 2 && tries < 20) {
        tries += 1;
        timer = setTimeout(apply, 50);
      }
    };
    apply();
    return () => clearTimeout(timer);
  }, [storageKey, navigationType]);
}
