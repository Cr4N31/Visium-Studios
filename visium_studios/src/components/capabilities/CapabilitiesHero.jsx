import { useRef } from "react";
import { motion as Motion, useScroll, useTransform } from "framer-motion";
import TextScramble from "../../shared/TextScramble";
import MagneticBlobLink from "../../shared/MagneticBlobLink";

const ease = [0.22, 1, 0.36, 1];

const CALL_PATH = "/call-page";
const TRUST_LINE = "Reply within 1 business day";
const capabilities = [
  { label: "Brand", href: "#brand" },
  { label: "Digital", href: "#digital" },
  { label: "Product", href: "#product" },
  { label: "Motion", href: "#motion" },
  { label: "Development", href: "#development" },
];

function Line({ children, delay = 0, className = "" }) {
  return (
    <span className="block overflow-hidden pb-[0.08em]">
      <Motion.span
        className={`block ${className}`}
        initial={{ y: "110%" }}
        animate={{ y: 0 }}
        transition={{ duration: 1.1, ease, delay }}
      >
        {children}
      </Motion.span>
    </span>
  );
}

// Fades a block up once, after the headline lines have landed.
const Rise = ({ delay, className = "", children }) => (
  <Motion.div
    className={className}
    initial={{ opacity: 0, y: 18 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.9, ease, delay }}
  >
    {children}
  </Motion.div>
);

function CapabilitiesHero() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const headY = useTransform(scrollYProgress, [0, 1], [0, -80]);
  const headOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  return (
    <section
      ref={ref}
      className="relative flex flex-col gap-6 px-[var(--content-gutter)] pb-12 pt-28 md:gap-8 md:pb-16 md:pt-32"
    >
      <Motion.h1 style={{ y: headY, opacity: headOpacity }}>
        <span className="text-[clamp(2rem,8vw,5rem)] tracking-tight font-normal leading-[1] sm:text-[clamp(2.5rem,7vw,5rem)] sm:leading-[1.02] md:text-[clamp(3rem,5vw,5rem)] md:leading-[1]">
          <Line delay={0.1}>
            <TextScramble>One Visual Language,</TextScramble>
          </Line>
          <Line delay={0.25}>
            <TextScramble>Across Every Touchpoint</TextScramble>
          </Line>
        </span>
      </Motion.h1>

      <Rise delay={0.4}>
        <p className="max-w-[44ch] text-sm leading-relaxed text-white/60 md:text-base">
          Visiūm brings brand, digital, product, motion and development together
          under one visual direction.
        </p>
      </Rise>

      <Rise delay={0.5} className="flex flex-wrap items-center gap-x-7 gap-y-4">
        <MagneticBlobLink
          to={CALL_PATH}
          className="inline-flex items-center gap-4 rounded-full border-2 border-white bg-white px-5 py-2 text-black transition-colors hover:border-white"
        >
          Book a free 20-min call →
        </MagneticBlobLink>
        <span className="font-mono text-[11px] uppercase tracking-wide text-white/60">
          {TRUST_LINE}
        </span>
      </Rise>

      <Rise delay={0.6} className="mt-4 flex flex-wrap gap-2.5 md:mt-8">
        {capabilities.map((c, i) => (
          <MagneticBlobLink
            key={c.href}
            href={c.href}
            className="inline-flex min-h-11 items-center gap-2.5 rounded-full border border-white/25 px-4 py-2 text-sm transition-colors hover:bg-white hover:text-black"
          >
            <span className="font-mono text-[11px] opacity-60">
              {String(i + 1).padStart(2, "0")}
            </span>
            {c.label}
          </MagneticBlobLink>
        ))}
      </Rise>
    </section>
  );
}

export default CapabilitiesHero;
