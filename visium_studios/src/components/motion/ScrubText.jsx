import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { createElement, useRef } from "react";
import useTouch from "./useTouch";

const MotionSpan = motion.span;

// Drive one word through its own viewport opacity range.
function ScrubWord({ word, isTouch, reduceMotion }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.85", "start 0.35"],
  });
  const opacity = useTransform(scrollYProgress, [0, 1], [0.15, 1]);

  return (
    <MotionSpan
      ref={ref}
      style={{ opacity: reduceMotion || isTouch ? 1 : opacity }}
    >
      {word}
    </MotionSpan>
  );
}

// Scrub each word from muted to full opacity as it moves through the viewport.
function ScrubText({ children, text, as: Tag = "span", className = "" }) {
  const content = String(text ?? children ?? "");
  const words = content.trim().split(/\s+/).filter(Boolean);
  const reduceMotion = useReducedMotion();
  const isTouch = useTouch();

  return createElement(
    Tag,
    { className },
    words.map((word, index) => (
      <span key={`${index}-${word}`}>
        <ScrubWord
          word={word}
          isTouch={isTouch}
          reduceMotion={reduceMotion}
        />
        {index < words.length - 1 ? " " : ""}
      </span>
    )),
  );
}

export default ScrubText;
