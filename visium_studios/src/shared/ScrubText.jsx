import { Children, isValidElement, useRef } from "react";
import {
  motion as Motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";

const DIM = 0.14;
// Number of words that are mid-fade at the same time
const SPREAD = 4;

function Word({ progress, from, to, children }) {
  const opacity = useTransform(progress, [from, to], [DIM, 1]);
  return <Motion.span style={{ opacity }}>{children}</Motion.span>;
}

// Splits strings into words and treats any React element (a button, a link)
// as one unit, so inline interactive words can live inside scrubbed text.
function tokenise(children) {
  const tokens = [];
  Children.forEach(children, (child) => {
    if (typeof child === "string" || typeof child === "number") {
      String(child)
        .split(/(\s+)/)
        .forEach((part) => {
          if (!part) return;
          tokens.push(
            /^\s+$/.test(part)
              ? { space: part }
              : { word: part, key: tokens.length },
          );
        });
    } else if (isValidElement(child)) {
      tokens.push({ node: child, key: tokens.length });
    }
  });
  return tokens;
}

/**
 * Words brighten one after another as the element scrolls through the viewport.
 *
 * as      tag to render (h1, h2, p ...)
 * offset  framer-motion scroll offset: [start, end]
 * page    true = scrub against page scroll instead of element position,
 *         for blocks that are already on screen at load (the hero)
 */
function ScrubText({
  as = "p",
  children,
  className,
  offset = ["start 0.88", "start 0.4"],
  page = false,
}) {
  const ref = useRef(null);
  const reduceMotion = useReducedMotion();
  const Tag = Motion[as];

  const element = useScroll({ target: ref, offset });
  const pageScroll = useScroll();
  const pageProgress = useTransform(pageScroll.scrollY, [0, 360], [0, 1]);
  const progress = page ? pageProgress : element.scrollYProgress;

  if (reduceMotion) {
    const Plain = as;
    return <Plain className={className}>{children}</Plain>;
  }

  const tokens = tokenise(children);
  const total = tokens.filter((t) => !t.space).length + SPREAD;
  let i = -1;

  return (
    <Tag ref={ref} className={className}>
      {tokens.map((t, k) => {
        if (t.space) return t.space;
        i += 1;
        return (
          <Word
            key={k}
            progress={progress}
            from={i / total}
            to={(i + SPREAD) / total}
          >
            {t.word ?? t.node}
          </Word>
        );
      })}
    </Tag>
  );
}

export default ScrubText;
