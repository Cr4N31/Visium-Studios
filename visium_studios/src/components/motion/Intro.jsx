import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { DUR, EASE } from "../../lib/motion";
import { useLenis } from "./lenisContext";

const INTRO_KEY = "visium-intro-played";
const MotionDiv = motion.div;

const hasPlayedIntro = () => {
  try {
    return window.sessionStorage.getItem(INTRO_KEY) === "true";
  } catch {
    return false;
  }
};

const markIntroPlayed = () => {
  try {
    window.sessionStorage.setItem(INTRO_KEY, "true");
  } catch {
    // Continue without session storage when browser privacy settings block it.
  }
};

// Show a session-only logo curtain before revealing the home page.
function Intro() {
  const reduceMotion = useReducedMotion();
  const lenis = useLenis();
  const [visible, setVisible] = useState(() => !hasPlayedIntro());
  const [lifting, setLifting] = useState(false);

  useEffect(() => {
    if (!visible) return undefined;

    const revealHero = () =>
      window.dispatchEvent(new CustomEvent("visium-intro-ready"));

    if (reduceMotion) {
      markIntroPlayed();
      revealHero();
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    lenis?.stop();

    const timer = window.setTimeout(() => {
      setLifting(true);
      revealHero();
    }, 900);

    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = previousOverflow;
      lenis?.start();
    };
  }, [lenis, reduceMotion, visible]);

  if (!visible || reduceMotion) return null;

  return (
    <MotionDiv
      aria-label="Visium Studios"
      aria-live="polite"
      className="fixed inset-0 z-[300] flex items-center justify-center bg-[#0B0B0B]"
      initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
      animate={{ clipPath: lifting ? "inset(0% 0% 100% 0%)" : "inset(0% 0% 0% 0%)" }}
      transition={{ duration: DUR.m, ease: EASE }}
      onAnimationComplete={() => {
        if (!lifting) return;
        markIntroPlayed();
        setVisible(false);
      }}
    >
      <img
        src="/assets/logo/visium hero logo.png"
        alt="Visium"
        className="w-[min(38vw,13rem)] object-contain"
        style={{ filter: "invert(1)" }}
      />
    </MotionDiv>
  );
}

export default Intro;
