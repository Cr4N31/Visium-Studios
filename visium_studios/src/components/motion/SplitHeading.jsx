import { motion, useInView, useReducedMotion } from "framer-motion";
import { createElement, Fragment, useRef } from "react";
import { DUR, EASE } from "../../lib/motion";

const MotionSpan = motion.span;

// Track the stationary mask so its clipped word cannot prevent the reveal trigger.
function MaskedWord({ word, delay, reduceMotion }) {
  const maskRef = useRef(null);
  const isInView = useInView(maskRef, { once: true, amount: 0.8 });

  return (
    <span
      ref={maskRef}
      aria-hidden="true"
      className="mb-[-0.12em] inline-block overflow-hidden pb-[0.12em] align-top"
    >
      <MotionSpan
        className="inline-block"
        initial={reduceMotion ? false : { y: "110%", rotate: 5 }}
        animate={reduceMotion || isInView ? { y: 0, rotate: 0 } : undefined}
        transition={{ duration: DUR.m, ease: EASE, delay }}
      >
        {word}
      </MotionSpan>
    </span>
  );
}

// Reveal a heading word by word inside small overflow masks.
function SplitHeading({ children, text, as: Tag = "h2", className = "" }) {
  const reduceMotion = useReducedMotion();
  const content = String(text ?? children ?? "");
  const lines = content.split("\n");
  const wordsByLine = lines.map((line) => line.trim().split(/\s+/).filter(Boolean));
  const label = content.replace(/\s+/g, " ").trim();

  const renderWords = (words, lineIndex, previousWords) =>
    words.map((word, index) => {
      const delay = (previousWords + index) * 0.04;
      return (
        <Fragment key={`${lineIndex}-${index}`}>
          <MaskedWord word={word} delay={delay} reduceMotion={reduceMotion} />
          {index < words.length - 1 ? " " : ""}
        </Fragment>
      );
    });

  const visibleLines = wordsByLine.map((words, index) =>
    lines.length > 1 ? (
      <span key={index} aria-hidden="true" className="block">
        {renderWords(words, index, wordsByLine.slice(0, index).flat().length)}
      </span>
    ) : (
      renderWords(words, index, 0)
    ),
  );

  return createElement(
    Tag,
    { "aria-label": label, className },
    <span className="sr-only">{label}</span>,
    visibleLines,
  );
}

export default SplitHeading;
