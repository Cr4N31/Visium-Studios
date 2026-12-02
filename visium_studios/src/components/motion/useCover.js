import { useReducedMotion, useScroll, useTransform } from "framer-motion";

// Map the next section entering the viewport to the cover values for the section above it.
function useCover(nextRef) {
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: nextRef,
    offset: ["start end", "start start"],
  });

  return {
    scale: useTransform(scrollYProgress, [0, 1], [1, 0.94]),
    overlayOpacity: useTransform(scrollYProgress, [0, 1], [0, 0.55]),
    radius: useTransform(scrollYProgress, [0, 1], [0, 28]),
    reduceMotion,
  };
}

export default useCover;
