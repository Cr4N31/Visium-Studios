import wordmark from "/assets/logo/vs wordmark display.svg";
import TextScramble from "../../../shared/TextScramble";
import Typewriter from "../../../shared/Typewriter";
import WordmarkReveal from "./WordmarkReveal";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { DUR, EASE } from "../../../lib/motion";

const variants = [];

const FIXED_INTRO = "An integrated creative and digital";
const SECOND = [
  "partner for scale-ups and established businesses.",
  "agency building brands and digital experiences.",
];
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
  // 0 type ending -> 1 hold -> 2 delete ending -> 3 pause and swap copy
  const [step, setStep] = useState(-1);
  const [variant, setVariant] = useState(0); // 0 = new copy, 1 = original
  const HOLD_MS = 2600;
  const PAUSE_MS = 500;

  useEffect(() => {
    if (!introReady) return;
    if (step === -1) {
      const t = setTimeout(() => setStep(0), 400);
      return () => clearTimeout(t);
    }
    if (step === 1 || step === 3) {
      const t = setTimeout(
        () => {
          if (step === 1) return setStep(2);
          setVariant((v) => 1 - v);
          setStep(0);
        },
        step === 1 ? HOLD_MS : PAUSE_MS,
      );
      return () => clearTimeout(t);
    }
  }, [introReady, step]);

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
      <p className="md:text-[clamp(1.6rem,3.8vw,3.75rem)] text-[clamp(2.4rem,4vw,3.9rem)] font-semibold leading-[0.98] tracking-[-0.055em]">
        {FIXED_INTRO}{" "}
        <span className="font-normal not-italic tracking-[-0.03em]">
          <Typewriter
            text={SECOND[variant]}
            direction={step === 0 ? "type" : step === 2 ? "delete" : null}
            holdCaret={step === 1}
            delay={150}
            onDone={() => setStep(step === 0 ? 1 : 3)}
          />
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
