import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import Lenis from "lenis";
import { LenisContext } from "./lenisContext";

// Provide one Lenis instance and animation frame loop to the app tree.
function SmoothScroll({ children }) {
  const reduceMotion = useReducedMotion();
  const [lenis, setLenis] = useState(null);

  useEffect(() => {
    if (reduceMotion) return undefined;

    const instance = new Lenis({
      duration: 0.75,
      easing: (t) => 1 - Math.pow(1 - t, 4),
      autoRaf: false,
    });
    let frameId = 0;
    let active = true;

    const animate = (time) => {
      instance.raf(time);
      frameId = window.requestAnimationFrame(animate);
    };

    queueMicrotask(() => {
      if (active) setLenis(instance);
    });
    frameId = window.requestAnimationFrame(animate);

    return () => {
      active = false;
      window.cancelAnimationFrame(frameId);
      instance.destroy();
    };
  }, [reduceMotion]);

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
}

export default SmoothScroll;
