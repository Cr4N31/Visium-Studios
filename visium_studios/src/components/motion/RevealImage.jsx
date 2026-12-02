import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { DUR, EASE } from "../../lib/motion";
import useTouch from "./useTouch";

const MotionDiv = motion.div;
const MotionImg = motion.img;

// Reveal an image through a clip and add a restrained desktop scroll drift.
function RevealImage({
  src,
  alt = "",
  className = "",
  imageWrapperClassName = "",
  imageClassName = "absolute inset-0 h-full w-full object-cover",
  delay = 0,
  ...imageProps
}) {
  const ref = useRef(null);
  const reduceMotion = useReducedMotion();
  const isTouch = useTouch();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["-10%", "10%"]);

  return (
    <MotionDiv
      ref={ref}
      className={`relative overflow-hidden ${className}`}
      initial={reduceMotion ? false : { clipPath: "inset(12% round 24px)" }}
      whileInView={reduceMotion ? undefined : { clipPath: "inset(0% round 8px)" }}
      viewport={{ once: true, amount: 0.2 }}
      style={reduceMotion ? { clipPath: "inset(0% round 8px)" } : undefined}
      transition={{ duration: DUR.m, ease: EASE, delay }}
    >
      <div className={`absolute inset-0 ${imageWrapperClassName}`}>
        <MotionImg
          src={src}
          alt={alt}
          className={imageClassName}
          style={{
            y: reduceMotion || isTouch ? 0 : y,
            scale: reduceMotion || isTouch ? 1 : 1.2,
            transformOrigin: "center center",
          }}
          {...imageProps}
        />
      </div>
    </MotionDiv>
  );
}

export default RevealImage;
