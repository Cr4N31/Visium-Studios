import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

const PLAY_TARGET = '[data-cursor="play"]';
const HOVER_TARGETS = "a, button, [role='button'], [data-blob]";
const DEFAULT_SIZE = 12;
const HOVER_SIZE = 18;
const PLAY_SIZE = 110;

function CustomCursor() {
  const cursorRef = useRef(null);
  const iconRef = useRef(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    const icon = iconRef.current;
    const mediaQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    const root = document.documentElement;
    const position = { x: -100, y: -100, targetX: -100, targetY: -100 };
    let size = DEFAULT_SIZE;
    let frameId = 0;
    let lastFrameTime = 0;
    let hasMoved = false;
    let enabled = false;

    const applyPosition = (x, y) => {
      const transform = `translate3d(${x}px, ${y}px, 0)`;
      cursor.style.transform = transform;
      icon.style.transform = transform;
    };

    const animatePosition = (time) => {
      frameId = 0;
      const elapsed = lastFrameTime
        ? Math.min(time - lastFrameTime, 50)
        : 16.67;
      lastFrameTime = time;
      const factor = 1 - Math.pow(0.65, elapsed / 16.67);

      position.x += (position.targetX - position.x) * factor;
      position.y += (position.targetY - position.y) * factor;
      applyPosition(position.x, position.y);

      if (
        Math.abs(position.targetX - position.x) > 0.1 ||
        Math.abs(position.targetY - position.y) > 0.1
      ) {
        frameId = window.requestAnimationFrame(animatePosition);
      } else {
        position.x = position.targetX;
        position.y = position.targetY;
        applyPosition(position.x, position.y);
        lastFrameTime = 0;
      }
    };

    const handlePointerMove = (event) => {
      position.targetX = event.clientX;
      position.targetY = event.clientY;

      if (!hasMoved) {
        hasMoved = true;
        position.x = event.clientX;
        position.y = event.clientY;
        cursor.style.visibility = "visible";
        cursor.style.scale = "1";
        cursor.style.setProperty("--cursor-size", `${size}px`);
        applyPosition(position.x, position.y);
        return;
      }

      if (!frameId) {
        frameId = window.requestAnimationFrame(animatePosition);
      }
    };

    const handlePointerOver = (event) => {
      const target = event.target instanceof Element ? event.target : null;
      const isPlayTarget = Boolean(target?.closest(PLAY_TARGET));
      const isHoverTarget = Boolean(target?.closest(HOVER_TARGETS));
      size = isPlayTarget
        ? PLAY_SIZE
        : isHoverTarget
          ? HOVER_SIZE
          : DEFAULT_SIZE;

      if (hasMoved) {
        cursor.style.setProperty("--cursor-size", `${size}px`);
        icon.style.visibility = isPlayTarget ? "visible" : "hidden";
      }
    };

    const hideCursor = () => {
      hasMoved = false;
      lastFrameTime = 0;
      cursor.style.visibility = "hidden";
      cursor.style.scale = "0";
      cursor.style.setProperty("--cursor-size", `${DEFAULT_SIZE}px`);
      icon.style.visibility = "hidden";
      if (frameId) {
        window.cancelAnimationFrame(frameId);
        frameId = 0;
      }
    };

    const enable = () => {
      if (enabled) return;
      enabled = true;
      cursor.style.display = "block";
      icon.style.display = "block";
      root.classList.add("global-custom-cursor-enabled");
      window.addEventListener("pointermove", handlePointerMove, {
        passive: true,
      });
      window.addEventListener("pointerover", handlePointerOver, {
        passive: true,
      });
      window.addEventListener("pointerleave", hideCursor);
      window.addEventListener("blur", hideCursor);
    };

    const disable = () => {
      if (!enabled) return;
      enabled = false;
      root.classList.remove("global-custom-cursor-enabled");
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerover", handlePointerOver);
      window.removeEventListener("pointerleave", hideCursor);
      window.removeEventListener("blur", hideCursor);
      hideCursor();
      cursor.style.display = "none";
      icon.style.display = "none";
    };

    const handlePointerCapabilityChange = () => {
      if (mediaQuery.matches) enable();
      else disable();
    };

    cursor.style.setProperty("--cursor-size", `${DEFAULT_SIZE}px`);
    cursor.style.scale = "0";
    cursor.style.transform = "translate3d(-100px, -100px, 0)";
    icon.style.transform = "translate3d(-100px, -100px, 0)";
    mediaQuery.addEventListener("change", handlePointerCapabilityChange);
    handlePointerCapabilityChange();

    return () => {
      mediaQuery.removeEventListener("change", handlePointerCapabilityChange);
      disable();
    };
  }, []);

  return createPortal(
    <>
      <div
        ref={cursorRef}
        aria-hidden="true"
        className="global-custom-cursor"
        style={{
          display: "none",
          transform: "translate3d(-100px, -100px, 0)",
          scale: 0,
          visibility: "hidden",
        }}
      />
      <div
        ref={iconRef}
        aria-hidden="true"
        className="global-custom-cursor__icon"
        style={{
          display: "none",
          transform: "translate3d(-100px, -100px, 0)",
          visibility: "hidden",
        }}
      >
        <svg width="32" height="32" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M8 5v14l11-7z" fill="currentColor" />
        </svg>
      </div>
    </>,
    document.body,
  );
}

export default CustomCursor;
