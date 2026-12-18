import { Children, isValidElement, useMemo, useRef } from "react";
import {
  motion as Motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

const DIM = 0.18;
// Number of words that are mid-fade at the same time
const SPREAD = 3;

// Tight spring: smooths wheel and trackpad steps without trailing the scroll
const SPRING = { stiffness: 400, damping: 50, mass: 0.3, restDelta: 0.001 };

function Word({ progress, from, to, children }) {
  const opacity = useTransform(progress, [from, to], [DIM, 1]);
  return (
    <Motion.span style={{ opacity, willChange: "opacity" }}>
      {children}
    </Motion.span>
  );
}

// Splits strings into words and treats any React element (a button, a link)
// as one unit, so inline interactive words can live inside scrubbed text.
function tokenise(children) {
  const tokens = [];
  let wordCount = 0;
  Children.forEach(children, (child) => {
    if (typeof child === "string" || typeof child === "number") {
      String(child)
        .split(/(\s+)/)
        .forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            tokens.push({ space: part });
          } else {
            tokens.push({ word: part, index: wordCount++ });
          }
        });
    } else if (isValidElement(child)) {
      tokens.push({ node: child, index: wordCount++ });
    }
  });
  return { tokens, wordCount };
}

/**
 * Words brighten one after another as the element scrolls through the viewport.
 *
 * as      tag to render (h1, h2, p ...)
 * offset  framer-motion scroll offset: [start, end]. A narrower window
 *         means a faster reveal
 * page    true = scrub against page scroll instead of element position,
 *         for blocks that are already on screen at load (the hero)
 * pageDistance  pixels of page scroll needed to fully light the text
 *         when `page` is true
 * target  optional ref to a different element to track. Use this when the
 *         text is sticky/pinned inside a taller wrapper, since a pinned
 *         element's own position never changes
 * start   progress (0 to 1) at which the first word begins to light. Use it
 *         to run several ScrubText blocks one after another
 * finish  progress (0 to 1) at which every word is fully lit. Progress holds
 *         at full brightness after this point
 * smooth  true = run progress through a light spring
 */
function ScrubText({
  as = "p",
  children,
  className,
  offset = ["start 0.9", "start 0.55"],
  page = false,
  pageDistance = 240,
  target,
  start = 0,
  finish = 0.9,
  smooth = true,
}) {
  const ref = useRef(null);
  const reduceMotion = useReducedMotion();
  const Tag = Motion[as];

  // One scroll listener per instance. With no options, useScroll tracks the
  // page, which is what page mode needs.
  const { scrollY, scrollYProgress } = useScroll(
    page ? undefined : { target: target ?? ref, offset },
  );

  const pageProgress = useTransform(scrollY, [0, pageDistance], [0, 1]);
  const raw = page ? pageProgress : scrollYProgress;

  // Remap so words begin lighting at `start` and are fully lit at `finish`;
  // useTransform clamps, so it holds at 0 before and 1 after
  const remapped = useTransform(raw, [start, finish], [0, 1]);
  const springed = useSpring(remapped, SPRING);
  const progress = smooth ? springed : remapped;

  const { tokens, wordCount } = useMemo(() => tokenise(children), [children]);

  if (reduceMotion) {
    const Plain = as;
    return <Plain className={className}>{children}</Plain>;
  }

  const total = wordCount + SPREAD;

  return (
    <Tag ref={ref} className={className}>
      {tokens.map((t, k) => {
        if (t.space) return t.space;
        return (
          <Word
            key={k}
            progress={progress}
            from={t.index / total}
            to={(t.index + SPREAD) / total}
          >
            {t.word ?? t.node}
          </Word>
        );
      })}
    </Tag>
  );
}

export default ScrubText;
