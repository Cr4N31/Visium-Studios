import { useLayoutEffect, useRef, useState } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

// Wrap a section in this to get the "zoom out and get covered" stack effect.
// `extraScrollVh` controls how much extra scroll distance the zoom-out plays
// over before the next section fully covers it — bigger number = slower,
// more gradual shrink.
function StackedHero({ children, extraScrollVh = 60 }) {
  const containerRef = useRef(null);
  const measureRef = useRef(null);
  const [contentHeight, setContentHeight] = useState(null);
  const reduceMotion = useReducedMotion();

  // Measure the content's natural height (unclipped) and keep it in sync
  // if fonts load late, images resize, or the viewport changes.
  useLayoutEffect(() => {
    const el = measureRef.current;
    if (!el) return;

    const update = () =>
      setContentHeight(
        Math.ceil(Math.max(el.getBoundingClientRect().height, window.innerHeight)),
      );
    update();

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(update);
      observer.observe(el);
      return () => observer.disconnect();
    }

    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const progress = useSpring(scrollYProgress, {
    stiffness: reduceMotion ? 1000 : 120,
    damping: reduceMotion ? 100 : 30,
    restDelta: 0.001,
  });

  const scale = useTransform(progress, [0, 0.72, 1], [1, 0.94, 0.82]);
  const y = useTransform(progress, [0, 1], [0, 18]);
  const opacity = useTransform(progress, [0, 0.72, 1], [1, 0.88, 0.68]);
  const borderRadius = useTransform(progress, [0, 1], [0, 28]);
  const shadowOpacity = useTransform(progress, [0, 1], [0, 0.32]);
  const boxShadow = useTransform(
    shadowOpacity,
    (value) =>
      `0 ${18 * value}px ${60 * value}px rgba(0, 0, 0, ${value})`,
  );

  // Before the first measurement lands, fall back to a full viewport so
  // there's no layout jump on mount.
  const pinnedHeight = contentHeight ? `${contentHeight}px` : "100svh";
  const containerHeight = contentHeight
    ? `calc(${contentHeight}px + ${extraScrollVh}svh)`
    : `calc(100svh + ${extraScrollVh}svh)`;

  return (
    <div
      ref={containerRef}
      className="relative"
      style={{ height: containerHeight }}
    >
      <div
        className="sticky top-0 z-10 isolate overflow-hidden"
        style={{ height: pinnedHeight, minHeight: "100svh" }}
      >
        <motion.div
          style={
            reduceMotion
              ? { borderRadius: 0 }
              : {
                  scale,
                  y,
                  opacity,
                  borderRadius,
                  boxShadow,
                }
          }
          className="relative h-full w-full origin-top overflow-hidden will-change-transform"
        >
          <div ref={measureRef}>{children}</div>
        </motion.div>
      </div>
    </div>
  );
}

export default StackedHero;
