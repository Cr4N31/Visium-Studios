import { useLayoutEffect, useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";

/**
 * Stacks a section over the previous one.
 *
 * `under` stays pinned once its bottom edge reaches the bottom of the screen
 * (it can be taller than the viewport, so it pins by its bottom, not its top),
 * and the children scroll up over it. While it is being covered, the pinned
 * section settles back a little: slightly smaller and dimmer.
 *
 *   <StackUnder under={<Process />}>
 *     <Services />
 *   </StackUnder>
 */
export default function StackUnder({ under, children }) {
  const reduce = useReducedMotion();
  const stickyRef = useRef(null);
  const overRef = useRef(null);

  // Sticky `top` = viewport height - section height (negative when taller),
  // so the section pins when its bottom meets the bottom of the screen.
  useLayoutEffect(() => {
    const el = stickyRef.current;
    if (!el) return;
    const place = () => {
      el.style.top = `${Math.min(0, window.innerHeight - el.offsetHeight)}px`;
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(el);
    window.addEventListener("resize", place);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", place);
    };
  }, []);

  // 0 = the covering section's top edge is at the bottom of the screen,
  // 1 = it has reached the top.
  const { scrollYProgress } = useScroll({
    target: overRef,
    offset: ["start end", "start start"],
  });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.94]);
  const opacity = useTransform(scrollYProgress, [0, 1], [1, 0.35]);

  return (
    <div className="relative">
      <div ref={stickyRef} className="sticky z-0">
        <motion.div
          style={reduce ? undefined : { scale, opacity }}
          className="origin-bottom will-change-transform"
        >
          {under}
        </motion.div>
      </div>
      <div ref={overRef} className="relative z-10">
        {children}
      </div>
    </div>
  );
}
