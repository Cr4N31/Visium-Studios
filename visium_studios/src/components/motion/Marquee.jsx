import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";
import { useLayoutEffect, useRef, useState } from "react";
import useTouch from "./useTouch";

const MotionDiv = motion.div;

// Loop a text strip at a pace that follows scroll speed and direction.
function Marquee({ items, className = "" }) {
  const cycleRef = useRef(null);
  const x = useMotionValue(0);
  const [cycleWidth, setCycleWidth] = useState(0);
  const reduceMotion = useReducedMotion();
  const isTouch = useTouch();
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const velocityFactor = useTransform(
    scrollVelocity,
    [-1200, 1200],
    [-1, 1],
    { clamp: false },
  );
  const smoothVelocity = useSpring(velocityFactor, {
    stiffness: 110,
    damping: 30,
    restDelta: 0.001,
  });

  useLayoutEffect(() => {
    const element = cycleRef.current;
    if (!element) return undefined;

    const measure = () => setCycleWidth(element.getBoundingClientRect().width);
    const frameId = window.requestAnimationFrame(measure);
    const observer = new ResizeObserver(measure);
    observer.observe(element);

    return () => {
      window.cancelAnimationFrame(frameId);
      observer.disconnect();
    };
  }, [items]);

  useAnimationFrame((_, delta) => {
    if (reduceMotion || !cycleWidth) return;

    const velocity = smoothVelocity.get();
    const direction = !isTouch && velocity < -0.04 ? 1 : -1;
    const speed = isTouch ? 24 : 34 * (1 + Math.min(Math.abs(velocity), 2));
    let next = x.get() + (direction * speed * Math.min(delta, 32)) / 1000;

    if (next <= -cycleWidth) next += cycleWidth;
    else if (next > 0) next -= cycleWidth;
    x.set(next);
  });

  const renderItems = (copy) => (
    <div
      key={copy}
      ref={copy === 0 ? cycleRef : undefined}
      className="flex shrink-0 items-center gap-5 pr-5 sm:gap-8 sm:pr-8"
    >
      {items.map((item, index) => (
        <span
          key={`${copy}-${item}-${index}`}
          className="flex shrink-0 items-center gap-5 font-mono text-[10px] uppercase tracking-[0.18em] sm:gap-8 sm:text-xs"
        >
          {item}
          <span aria-hidden="true" className="text-white/45">✳</span>
        </span>
      ))}
    </div>
  );

  return (
    <div
      className={`overflow-hidden border-y border-white/15 py-4 text-white/65 ${className}`}
      aria-label={items.join(", ")}
    >
      <span className="sr-only">{items.join(", ")}</span>
      <MotionDiv
        aria-hidden="true"
        className="flex w-max"
        style={{ x: reduceMotion ? 0 : x }}
      >
        {renderItems(0)}
        {renderItems(1)}
      </MotionDiv>
    </div>
  );
}

export default Marquee;
