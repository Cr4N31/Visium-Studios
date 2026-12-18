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
 * `under` pins once its bottom edge reaches the bottom of the screen, then
 * stays completely still while the user scrolls through `gap`. Only after
 * that does `children` start rising over it.
 *
 *   <StackUnder under={<Process />} gap="100vh">
 *     <Services />
 *   </StackUnder>
 */
export default function StackUnder({ under, children, gap = "100vh" }) {
  const reduce = useReducedMotion();
  const stickyRef = useRef(null);
  const overRef = useRef(null);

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

      {/* Dead scroll zone: the pinned section holds still while this passes */}
      <div
        aria-hidden="true"
        className="pointer-events-none"
        style={{ height: gap }}
      />

      <div ref={overRef} className="relative z-10">
        {children}
      </div>
    </div>
  );
}
