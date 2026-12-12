import {
  Children,
  Fragment,
  isValidElement,
  useEffect,
  useRef,
  useState,
} from "react";
import { useInView, useReducedMotion } from "framer-motion";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const DEFAULT_DURATION = 1000;
const FRAME_INTERVAL = 45;

// Flattens children into a string. <br /> becomes "\n".
function childrenToText(children) {
  return Children.toArray(children)
    .map((child) => {
      if (typeof child === "string" || typeof child === "number")
        return String(child);
      if (isValidElement(child) && child.type === "br") return "\n";
      return "";
    })
    .join("");
}

function scramble(text, progress) {
  const characters = Array.from(text);
  const revealCount = Math.floor(characters.length * progress);

  return characters
    .map((character, index) => {
      if (!/[a-z\d]/i.test(character) || index < revealCount) return character;
      return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
    })
    .join("");
}

// Turns "line one\nline two" back into line one<br />line two
function renderLines(text) {
  return text.split("\n").map((line, i, lines) => (
    <Fragment key={i}>
      {line}
      {i < lines.length - 1 && <br />}
    </Fragment>
  ));
}

function TextScramble({
  children,
  className = "",
  active = true,
  duration = DEFAULT_DURATION,
}) {
  const text = childrenToText(children);
  const prefersReducedMotion = useReducedMotion();
  const ref = useRef(null);

  // Fires once, when ~40% of the element is visible
  const isInView = useInView(ref, { once: true, amount: 0.4 });

  const [displayText, setDisplayText] = useState(text);
  const [started, setStarted] = useState(false);

  const shouldAnimate = active && !prefersReducedMotion;

  useEffect(() => {
    if (!shouldAnimate || !isInView) return undefined;

    const startedAt = performance.now();
    let timeoutId;
    let animationFrameId;
    let initialized = false;

    const update = (now) => {
      const progress = Math.min((now - startedAt) / duration, 1);
      if (!initialized) {
        initialized = true;
        setStarted(true);
      }
      setDisplayText(progress === 1 ? text : scramble(text, progress));
      if (progress < 1) {
        timeoutId = window.setTimeout(() => {
          animationFrameId = window.requestAnimationFrame(update);
        }, FRAME_INTERVAL);
      }
    };

    animationFrameId = window.requestAnimationFrame(update);

    return () => {
      window.clearTimeout(timeoutId);
      window.cancelAnimationFrame(animationFrameId);
    };
  }, [shouldAnimate, isInView, text, duration]);

  const hidden = shouldAnimate && !started;
  const revealStyle = shouldAnimate
    ? {
        opacity: hidden ? 0 : 1,
        transform: hidden ? "translateY(12px)" : "translateY(0)",
        transition:
          "opacity 700ms ease-out, transform 700ms cubic-bezier(0.22, 1, 0.36, 1)",
      }
    : undefined;

  return (
    <>
      <span className="sr-only">{text.replace(/\n/g, " ")}</span>
      <span
        ref={ref}
        aria-hidden="true"
        className={className}
        style={revealStyle}
      >
        {renderLines(shouldAnimate ? displayText : text)}
      </span>
    </>
  );
}

export default TextScramble;
