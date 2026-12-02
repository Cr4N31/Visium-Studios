import { useLayoutEffect, useRef, useState } from "react";
import {
  motion,
  useTransform,
} from "framer-motion";
import useCover from "../components/motion/useCover";
const MotionDiv = motion.div;

// Wrap a section in this to get the "zoom out and get covered" stack effect.
// `extraScrollVh` controls how much extra scroll distance the zoom-out plays
// over before the next section fully covers it — bigger number = slower,
// more gradual shrink.
function StackedHero({ children, extraScrollVh = 60, nextRef }) {
  const containerRef = useRef(null);
  const measureRef = useRef(null);
  const [contentHeight, setContentHeight] = useState(null);
  const [isTouch, setIsTouch] = useState(() =>
    window.matchMedia("(hover: none)").matches,
  );
  const { scale, overlayOpacity, radius, reduceMotion } = useCover(nextRef);
  const clipPath = useTransform(radius, (value) => `inset(0 round ${value}px)`);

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
      window.addEventListener("resize", update);
      return () => {
        observer.disconnect();
        window.removeEventListener("resize", update);
      };
    }

    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  useLayoutEffect(() => {
    const mediaQuery = window.matchMedia("(hover: none)");
    const update = (event) => setIsTouch(event.matches);
    mediaQuery.addEventListener("change", update);
    return () => mediaQuery.removeEventListener("change", update);
  }, []);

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
        className="sticky z-10 isolate overflow-hidden"
        style={{
          top: `${Math.min(0, window.innerHeight - (contentHeight ?? window.innerHeight))}px`,
          height: pinnedHeight,
          minHeight: "100svh",
        }}
      >
        <MotionDiv
          style={
            reduceMotion
              ? { clipPath: "inset(0 round 0px)" }
              : isTouch
                ? { scale: 1, clipPath: "inset(0 round 0px)" }
              : {
                  scale,
                  clipPath,
                  transformOrigin: "center bottom",
                }
          }
          className="relative h-full w-full origin-top overflow-hidden will-change-transform"
        >
          <div ref={measureRef}>{children}</div>
          <MotionDiv
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 bg-[#0B0B0B]"
            style={{ opacity: reduceMotion ? 0 : overlayOpacity }}
          />
        </MotionDiv>
      </div>
    </div>
  );
}

export default StackedHero;
