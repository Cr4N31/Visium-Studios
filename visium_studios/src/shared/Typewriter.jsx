import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/**
 * Inline typewriter with a soft highlight that follows the text.
 *
 * Controlled by `direction` so a parent can sequence several of these:
 *   "type"   -> types forward to the full text
 *   "delete" -> backspaces to empty
 *   null     -> idle (keeps whatever is currently shown)
 * `onDone(direction)` fires when a pass finishes.
 *
 * The untyped remainder is rendered invisibly so line wrapping never
 * reflows while characters appear or disappear.
 */
function Typewriter({
  text,
  direction = null,
  delay = 0, // lead-in before typing starts (ms)
  speed = 45, // avg ms per character when typing
  deleteSpeed = 22, // avg ms per character when deleting
  jitter = 0.4, // 0 = metronome, 1 = very uneven
  holdCaret = false, // keep the caret blinking while idle
  highlight = "rgba(11, 11, 11, 0.06)", // #0B0B0B, almost transparent
  onDone,
  className = "",
}) {
  const [reduced] = useState(prefersReducedMotion);
  const [count, setCount] = useState(0);
  const countRef = useRef(0);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    if (!direction || reduced) return;

    const typing = direction === "type";
    const target = typing ? text.length : 0;
    const step = typing ? 1 : -1;
    const base = typing ? speed : deleteSpeed;
    let cancelled = false;
    let timer;

    const tick = () => {
      if (cancelled) return;
      if (countRef.current === target) {
        onDoneRef.current?.(direction);
        return;
      }
      countRef.current += step;
      setCount(countRef.current);
      if (countRef.current === target) {
        onDoneRef.current?.(direction);
        return;
      }
      timer = setTimeout(tick, base * (1 + (Math.random() * 2 - 1) * jitter));
    };

    timer = setTimeout(tick, typing ? delay : 0);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [direction, text, delay, speed, deleteSpeed, jitter, reduced]);

  const shown = reduced ? text.length : count;
  const visible = text.slice(0, shown);
  const rest = text.slice(shown);
  const caretOn = !reduced && (direction !== null || holdCaret);

  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {visible && (
          <span
            style={{
              backgroundColor: highlight,
              boxDecorationBreak: "clone",
              WebkitBoxDecorationBreak: "clone",
              padding: "0.04em 0.12em",
              margin: "0 -0.12em",
              borderRadius: "0.12em",
            }}
          >
            {visible}
          </span>
        )}
        {caretOn && (
          <motion.span
            className="inline-block bg-current align-baseline"
            style={{
              width: "0.06em",
              height: "0.82em",
              marginRight: "-0.06em",
              transform: "translateY(0.08em)",
            }}
            animate={{ opacity: [1, 1, 0, 0] }}
            transition={{
              duration: 1,
              repeat: Infinity,
              times: [0, 0.5, 0.5, 1],
            }}
          />
        )}
        <span className="invisible">{rest}</span>
      </span>
    </span>
  );
}

export default Typewriter;
