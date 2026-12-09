import { useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
} from "framer-motion";

function Word({ children, progress, range, dimmed }) {
  const opacity = useTransform(progress, range, [dimmed, 1]);
  return (
    <motion.span
      style={{ opacity }}
      className="inline-block will-change-[opacity]"
    >
      {children}
    </motion.span>
  );
}

export default function ScrubText({
  as = "p",
  children,
  className = "",
  dimmed = 0.2,
  // [when reveal starts, when it finishes], as "element edge viewport edge"
  offset = ["start 0.85", "end 0.45"],
}) {
  const ref = useRef(null);
  const reduceMotion = useReducedMotion();
  const Tag = motion[as] ?? motion.p;

  const text = typeof children === "string" ? children : String(children);
  const words = text.replace(/\s+/g, " ").trim().split(" ");

  const { scrollYProgress } = useScroll({ target: ref, offset });

  if (reduceMotion) {
    return <Tag className={className}>{text}</Tag>;
  }

  return (
    <Tag ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, i) => {
          const start = i / words.length;
          const end = (i + 1) / words.length;
          return (
            <span key={i}>
              <Word
                progress={scrollYProgress}
                range={[start, end]}
                dimmed={dimmed}
              >
                {word}
              </Word>
              {i < words.length - 1 ? " " : null}
            </span>
          );
        })}
      </span>
    </Tag>
  );
}
