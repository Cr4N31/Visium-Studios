import wordmark from "/assets/logo/vs wordmark display.svg";
import TextScramble from "../../../shared/TextScramble";
import WordmarkReveal from "./WordmarkReveal";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { DUR, EASE } from "../../../lib/motion";

const variants = [];
const MotionDiv = motion.div;

// One source of truth for every label so mobile styling stays consistent
const labelClass =
  "font-mono text-[15px] font-[800] tracking-widest md:text-[20px] md:font-[600] lg:text-[22px] 2xl:text-[24px]";

function VisiumText() {
  const heroLabelScrambleDuration = 3200;
  const [introReady, setIntroReady] = useState(() => {
    try {
      return window.sessionStorage.getItem("visium-intro-played") === "true";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const handleIntroReady = () => setIntroReady(true);
    window.addEventListener("visium-intro-ready", handleIntroReady);
    return () =>
      window.removeEventListener("visium-intro-ready", handleIntroReady);
  }, []);

  return (
    <MotionDiv
      className="mx-auto px-0 md:px-12 flex w-full max-w-[1600px] flex-col gap-3 md:gap-5"
      initial={false}
      animate={{
        clipPath: introReady ? "inset(0% 0% 0% 0%)" : "inset(0% 100% 0% 0%)",
      }}
      transition={{ duration: DUR.m, ease: EASE }}
    >
      <span
        className={`${labelClass} inline-flex items-center gap-2 whitespace-nowrap`}
      >
        <TextScramble duration={heroLabelScrambleDuration}>
          Hiya, We are Visiūm!
        </TextScramble>
        <span
          aria-hidden="true"
          className="hero-wave inline-block origin-[70%_70%]"
        >
          👋
        </span>
      </span>

      <p className="md:text-[clamp(1.6rem,3.8vw,3.75rem)] text-[clamp(2.4rem,4vw,3.9rem)] font-semibold leading-[0.98] tracking-[-0.055em]">
        <TextScramble duration={heroLabelScrambleDuration}>
          A full-service creative and digital agency{" "}
        </TextScramble>
        <span className="font-normal not-italic tracking-[-0.03em]">
          <TextScramble duration={heroLabelScrambleDuration}>
            building brands and digital experiences.
          </TextScramble>
        </span>
      </p>

      <p className="max-w-[28ch] text-[15px] leading-tight md:max-w-[40ch] md:text-[16px] lg:text-[18px]">
        From the brand to the website, the product and everything in between.
      </p>

      <div className="relative hidden w-full items-center justify-center">
        <WordmarkReveal
          src={wordmark}
          variants={variants}
          blobColor="#0B0B0B"
          className="w-full"
        />
      </div>
    </MotionDiv>
  );
}

export default VisiumText;
