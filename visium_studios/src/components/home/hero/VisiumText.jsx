import wordmark from "/assets/logo/vs wordmark display.svg";
import WordmarkReveal from "./WordmarkReveal";
import { Fragment } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import { DUR, EASE } from "../../../lib/motion";
import MagneticBlobLink from "../../../shared/MagneticBlobLink";

const variants = [];

const MotionDiv = motion.div;
const MotionSpan = motion.span;

const DISCIPLINES = [
  "strategy",
  "design",
  "development",
  "content",
  "marketing",
];

function Disciplines() {
  const reduceMotion = useReducedMotion();

  return DISCIPLINES.map((word, i) => (
    <Fragment key={word}>
      <MotionSpan
        className="font-medium italic text-[#0B0B0B]"
        initial={reduceMotion ? false : { opacity: 0.25 }}
        animate={{ opacity: 1 }}
        transition={{ duration: DUR.m, ease: EASE, delay: 0.5 + i * 0.18 }}
      >
        {word}
      </MotionSpan>
      {i < DISCIPLINES.length - 2 && ", "}
      {i === DISCIPLINES.length - 2 && " and "}
    </Fragment>
  ));
}

function VisiumText() {
  return (
    <MotionDiv
      className="mx-auto px-0 md:px-12 flex w-full max-w-[1600px] flex-col gap-3 md:gap-5"
      initial={false}
      animate={{
        clipPath: "inset(0% 0% 0% 0%)",
      }}
      transition={{ duration: DUR.m, ease: EASE }}
    >
      <p className="max-w-[24ch] text-[clamp(2.25rem,4.8vw,5.75rem)]  leading-[0.98] tracking-[-0.055em]">
        <span className="font-normal">
          An end-to-end creative, digital and technology partner for scale-ups
          and established businesses
        </span>
      </p>

      <p className="max-w-[40ch] text-[18px] leading-snug tracking-[-0.01em] text-[#6B6B68] md:text-[21px] lg:text-[24px]">
        From idea to launch, we bring <Disciplines /> together under one team
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-3 md:mt-4 md:gap-x-7">
        <MagneticBlobLink
          to="https://cal.com/jacekayode/30min"
          className="inline-flex items-center rounded-full bg-[#0B0B0B] py-1.5 pl-6 pr-1.5 text-[15px] font-medium text-[#F4F4F1]"
          childrenClassName="inline-flex items-center gap-3.5"
        >
          Book a free call
          <span
            aria-hidden="true"
            className="grid h-10 w-10 place-items-center rounded-full bg-[#F4F4F1] text-[#0B0B0B]"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              className="transition-transform duration-300 group-hover:translate-x-1"
            >
              <path
                d="M3 8h9M8.5 3.5 13 8l-4.5 4.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </MagneticBlobLink>

        <Link
          to="/work"
          className="hero-cta group inline-flex border border-[#0B0B0B] py-3 px-6 rounded-full items-center gap-2.5 text-[15px] font-medium text-[#0B0B0B]"
        >
          See our work
          <svg
            aria-hidden="true"
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            className="transition-transform duration-300 group-hover:translate-x-1"
          >
            <path
              d="M3 8h9M8.5 3.5 13 8l-4.5 4.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </Link>
      </div>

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
