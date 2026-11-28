import wordmark from "/assets/logo/vs wordmark display.svg";
import TextScramble from "../../../shared/TextScramble";
import WordmarkReveal from "./WordmarkReveal";
import { motion as Motion, useInView, useReducedMotion } from "framer-motion";
import { useRef } from "react";

const variants = [];

// One source of truth for every label so mobile styling stays consistent
const labelClass =
  "font-mono text-[10px] font-[800] uppercase tracking-widest md:text-[20px] md:font-[600] lg:text-[22px] 2xl:text-[24px]";

const SCRIBBLE_PATH =
  "M 22 42 C 18 14, 90 4, 130 6 C 176 8, 197 26, 192 44 C 187 64, 130 77, 85 75 C 38 73, 6 58, 11 36 C 14 22, 42 11, 74 9";

function Scribble({ children, delay = 0 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { amount: 0.6 });
  const reduceMotion = useReducedMotion();

  return (
    <span ref={ref} className="relative inline-block whitespace-nowrap">
      <span className="relative z-10">{children}</span>
      <svg
        aria-hidden="true"
        viewBox="0 0 200 80"
        preserveAspectRatio="none"
        className="pointer-events-none absolute -inset-x-[6%] -inset-y-[14%] z-0 h-[128%] w-[112%] overflow-visible"
      >
        <Motion.path
          d={SCRIBBLE_PATH}
          fill="none"
          stroke="#0B0B0B"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={
            reduceMotion
              ? { pathLength: 1, opacity: 1 }
              : inView
                ? { pathLength: [0, 1, 1, 0], opacity: 1 }
                : { pathLength: 0, opacity: 0 }
          }
          transition={
            reduceMotion
              ? { duration: 0 }
              : {
                  duration: 3.6,
                  delay,
                  times: [0, 0.4, 0.75, 1],
                  ease: "easeInOut",
                  repeat: Infinity,
                }
          }
        />
      </svg>
    </span>
  );
}

function VisiumText() {
  const heroLabelScrambleDuration = 3200;

  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-3 md:gap-5">
      <span className={`${labelClass} whitespace-nowrap`}>
        <TextScramble duration={heroLabelScrambleDuration}>
          Brand &amp; Digital Studio
        </TextScramble>
      </span>
      <p className="text-[clamp(1.6rem,3.8vw,3.75rem)] font-normal leading-[0.98] tracking-[-0.055em]">
        <Scribble>
          <span className="font-medium">Ambition</span>
        </Scribble>{" "}
        should have a <Scribble delay={0.8}>visual language</Scribble>
      </p>
      <div className="relative flex w-full items-center justify-center">
        <WordmarkReveal
          src={wordmark}
          variants={variants}
          blobColor="#0B0B0B"
          className="w-full"
        />
      </div>
    </div>
  );
}

export default VisiumText;
