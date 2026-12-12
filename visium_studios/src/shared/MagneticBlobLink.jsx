import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useMagnetic, useMorphPointer } from "./useCtaPointer";

const MotionLink = motion(Link);
const MotionAnchor = motion.a;

function MagneticBlobLink({
  to,
  href,
  children,
  className = "",
  childrenClassName = "",
  ...rest
}) {
  const morph = useMorphPointer();
  const magnetic = useMagnetic();
  const Component = to ? MotionLink : MotionAnchor;

  return (
    <Component
      {...(to ? { to } : { href })}
      {...rest}
      data-blob
      style={{ x: magnetic.x, y: magnetic.y }}
      onPointerEnter={morph.onPointerEnter}
      onPointerMove={(event) => {
        morph.onPointerMove(event);
        magnetic.onPointerMove(event);
      }}
      onPointerLeave={(event) => {
        morph.onPointerLeave(event);
        magnetic.onPointerLeave(event);
      }}
      className={`hero-cta group relative isolate overflow-hidden ${className}`}
    >
      <motion.span
        aria-hidden="true"
        className="cta-morph"
        style={{ left: morph.left, top: morph.top, scale: morph.scale }}
      />
      <span className={`relative z-[1] ${childrenClassName}`}>{children}</span>
    </Component>
  );
}

export default MagneticBlobLink;
