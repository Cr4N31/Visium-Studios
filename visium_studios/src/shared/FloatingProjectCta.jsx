import { useLayoutEffect, useState } from "react";
import { motion } from "framer-motion";
import { Link, useLocation } from "react-router-dom";
import { useMagnetic, useMorphPointer } from "./useCtaPointer";

const MotionLink = motion(Link);

function FloatingProjectCta({ hideOnMobile = false }) {
  const { pathname } = useLocation();
  const isHomePage = pathname === "/";
  const isCapabilityDetailPage = /^\/capabilities\/[^/]+\/?$/.test(pathname);
  const [homeHeroVisible, setHomeHeroVisible] = useState(isHomePage);
  const [ctaSectionVisible, setCtaSectionVisible] = useState(false);
  const morph = useMorphPointer();
  const magnetic = useMagnetic();

  useLayoutEffect(() => {
    if (!isHomePage) return undefined;

    const hero = document.getElementById("home");
    if (!hero) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => setHomeHeroVisible(entry.isIntersecting),
      { threshold: 0 },
    );

    observer.observe(hero);
    return () => observer.disconnect();
  }, [isHomePage]);

  useLayoutEffect(() => {
    setCtaSectionVisible(false);

    const ctaElements = [
      ...document.querySelectorAll(
        "[data-floating-cta-suppress], a.hero-cta, button.hero-cta",
      ),
    ].filter((element) => !element.closest("[data-floating-project-cta]"));
    if (!ctaElements.length) return undefined;

    const visibleElements = new Set();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) visibleElements.add(entry.target);
          else visibleElements.delete(entry.target);
        });
        setCtaSectionVisible(visibleElements.size > 0);
      },
      { threshold: 0 },
    );

    ctaElements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [pathname]);

  const hidden =
    (isHomePage && homeHeroVisible) || ctaSectionVisible || hideOnMobile;

  return (
    <MotionLink
      to="/https://cal.com/jacekayode/30min"
      aria-label="Start a project"
      aria-hidden={hidden}
      tabIndex={hidden ? -1 : undefined}
      data-blob
      data-floating-project-cta
      className={`hero-cta group fixed bottom-4 right-4 z-[60] inline-flex h-14 isolate items-center gap-2.5 overflow-hidden rounded-full px-4 tracking-tight transition-[opacity,visibility] duration-300 ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 sm:bottom-6 sm:right-6 motion-reduce:transition-none ${
        isCapabilityDetailPage
          ? "bg-[#0B0B0B] text-white focus-visible:outline-[#0B0B0B]"
          : "bg-white text-black focus-visible:outline-white"
      } ${
        hidden
          ? "pointer-events-none invisible opacity-0"
          : "visible opacity-100"
      } ${hideOnMobile ? "max-md:hidden" : ""}`}
      style={{
        x: magnetic.x,
        y: magnetic.y,
        pointerEvents: hidden ? "none" : undefined,
      }}
      onPointerEnter={morph.onPointerEnter}
      onPointerLeave={(event) => {
        morph.onPointerLeave(event);
        magnetic.onPointerLeave(event);
      }}
      onPointerMove={(event) => {
        morph.onPointerMove(event);
        magnetic.onPointerMove(event);
      }}
    >
      <motion.span
        aria-hidden="true"
        className="cta-morph"
        style={{
          left: morph.left,
          top: morph.top,
          scale: morph.scale,
        }}
      />
      <img
        src="/assets/logo/visiumSingleLogoBlack.png"
        alt=""
        aria-hidden="true"
        className={`relative z-[1] h-7 w-7 shrink-0 object-contain ${
          isCapabilityDetailPage ? "invert" : ""
        }`}
      />
      <span className="relative z-[1] whitespace-nowrap text-sm font-semibold tracking-tight">
        Book a free call →
      </span>
    </MotionLink>
  );
}

export default FloatingProjectCta;
