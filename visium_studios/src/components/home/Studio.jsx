import { useRef } from "react";
import { Link } from "react-router-dom";
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";
import { studioIntro, director } from "../../data/studio";
import TextScramble from "../../shared/TextScramble";
import ToolsRing from "../../shared/ToolsRing"; // adjust to your path
import { useMagnetic, useMorphPointer } from "../../shared/useCtaPointer";

/*
  One pinned stage, one clock.

  Everything below is driven by `scrollYProgress` of the pinned section, so the
  parts move in fixed ratios to each other, like meshed gears:

    text scrub   0.04 -> 0.76   (the lead gear, the thing you read)
    CTA          0.76 -> 0.90   (arrives only once the last word is lit)
    ring         0.00 -> 1.00   (turns a fixed amount, slower than the text moves)
    card drift   0.00 -> 1.00   (small counter-move, a few pixels)
    lanyard      scroll speed   (a light trailing swing, never a lead)

  Hierarchy: heading and statement carry the section. The card sits beside
  them and the ring sits under them, both quieter.
*/

const SCRUB_START = 0.04;
const SCRUB_END = 0.76;
const CTA_END = 0.9;
const DIM_DARK = [102, 102, 102];
const DIM_LIGHT = [112, 112, 108];
const LIT_DARK = [244, 244, 240];
const LIT_LIGHT = [11, 11, 11];

const WORDS = studioIntro.statement.split(" ");
const STEPS = WORDS.length + 3; // the +3 lets the last words finish lighting
const MotionLink = motion(Link);

const mixColor = (from, to, progress) =>
  from.map((channel, index) =>
    Math.round(channel + (to[index] - channel) * progress),
  );

function Word({ text, scrub, inversion, reduce }) {
  const color = useTransform(
    [scrub, inversion],
    ([wordProgress, theme]) =>
      `rgb(${mixColor(
        mixColor(DIM_DARK, DIM_LIGHT, theme),
        mixColor(LIT_DARK, LIT_LIGHT, theme),
        wordProgress,
      ).join(", ")})`,
  );
  if (reduce) return <span>{text} </span>;
  return <motion.span style={{ color }}>{text} </motion.span>;
}

function Studio() {
  const morph = useMorphPointer();
  const magnetic = useMagnetic();
  const sectionRef = useRef(null);
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const { scrollYProgress: sectionPresence } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const inversion = useTransform(
    sectionPresence,
    [0, 0.12, 0.64, 0.78, 1],
    [0, 1, 1, 0, 0],
  );
  const headerTheme = useRef("dark");
  useMotionValueEvent(inversion, "change", (value) => {
    const nextTheme = value >= 0.5 ? "light" : "dark";
    if (headerTheme.current === nextTheme) return;
    headerTheme.current = nextTheme;
    if (sectionRef.current) {
      sectionRef.current.dataset.headerTheme = nextTheme;
    }
  });
  const backgroundColor = useTransform(
    inversion,
    [0, 1],
    ["#0B0B0B", "#F4F4F1"],
  );
  const textColor = useTransform(inversion, [0, 1], ["#F4F4F1", "#0B0B0B"]);
  const mutedColor = useTransform(
    inversion,
    [0, 1],
    ["rgba(244,244,241,0.6)", "rgba(11,11,11,0.6)"],
  );
  const borderColor = useTransform(
    inversion,
    [0, 1],
    ["rgba(244,244,241,0.15)", "rgba(11,11,11,0.15)"],
  );
  const cardSurface = useTransform(inversion, [0, 1], ["#1a1a1a", "#e9e9e6"]);
  const cardFooter = useTransform(inversion, [0, 1], ["#0a0a0a", "#e9e9e6"]);
  const ctaBackground = useTransform(inversion, [0, 1], ["#F4F4F1", "#0B0B0B"]);
  const ctaForeground = useTransform(inversion, [0, 1], ["#0B0B0B", "#F4F4F1"]);

  // Lead gear: words light up one by one
  const scrub = useTransform(scrollYProgress, [SCRUB_START, SCRUB_END], [0, 1]);

  // The CTA arrives once the last word is lit and stays. It only retracts
  // while the reader is scrolling back up (the reverse of the reveal).
  const ctaProgress = useMotionValue(0);
  const lastProgress = useRef(0);

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const goingUp = v < lastProgress.current;
    lastProgress.current = v;

    const next = Math.min(
      1,
      Math.max(0, (v - SCRUB_END) / (CTA_END - SCRUB_END)),
    );

    // Moving down: it can only grow. Moving up: it follows the scroll back.
    if (next > ctaProgress.get() || goingUp) ctaProgress.set(next);
  });

  const ctaOpacity = ctaProgress;
  const ctaY = useTransform(ctaProgress, [0, 1], [16, 0]);
  const ctaEvents = useTransform(ctaProgress, (v) =>
    v > 0.5 ? "auto" : "none",
  );

  // Ring follows the same progress. A stiff spring only removes wheel-step
  // jitter on the big 3D object; it does not add visible lag.
  const ringProgress = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 40,
    restDelta: 0.0005,
  });

  // Card drifts against the scroll, lanyard trails the scroll speed
  const cardY = useTransform(scrollYProgress, [0, 1], [18, -18]);
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const swing = useSpring(useTransform(velocity, [-1500, 1500], [-9, 9]), {
    stiffness: 120,
    damping: 14,
  });

  const { disciplines, primaryCta, secondaryCta } = studioIntro;

  return (
    <motion.section
      ref={sectionRef}
      aria-label="Studio"
      data-header-theme="dark"
      style={{ backgroundColor, color: textColor }}
      className={`relative ${reduce ? "py-16" : "h-[380vh]"}`}
    >
      <div
        className={
          reduce
            ? "flex flex-col gap-8"
            : "sticky top-0 flex h-svh flex-col gap-8 overflow-hidden pb-8 pt-24"
        }
      >
        <div className="site-container relative flex min-h-0 flex-1 items-center md:gap-[6vw]">
          <div className="flex max-w-[52rem] flex-1 flex-col">
            <h2 className="mb-[clamp(0.6rem,2.4vh,1.4rem)] flex flex-col text-[clamp(2.6rem,min(15vw,15vh),11rem)] font-normal uppercase leading-[0.72] tracking-[-0.085em] md:text-[clamp(3rem,min(12vw,15vh),11rem)]">
              <span>
                <TextScramble>Our</TextScramble>
              </span>
              <span className="ml-[0.2em] mt-[0.08em]">
                <TextScramble>Studio</TextScramble>
              </span>
            </h2>

            <p className="text-[clamp(1.2rem,5.6vw,1.9rem)] font-medium leading-[1.12] tracking-[-0.02em] md:text-[clamp(1.3rem,min(3vw,5vh),3rem)]">
              {WORDS.map((word, i) => (
                <Word
                  key={i}
                  text={word}
                  scrub={scrub}
                  inversion={inversion}
                  reduce={reduce}
                />
              ))}
            </p>

            <motion.div
              className="mt-[clamp(0.9rem,3vh,1.75rem)] flex flex-wrap items-center gap-6"
              style={
                reduce
                  ? undefined
                  : { opacity: ctaOpacity, y: ctaY, pointerEvents: ctaEvents }
              }
            >
              <MotionLink
                to={primaryCta.to}
                data-blob
                style={{
                  x: magnetic.x,
                  y: magnetic.y,
                  backgroundColor: ctaBackground,
                  color: ctaForeground,
                }}
                onPointerEnter={morph.onPointerEnter}
                onPointerMove={(event) => {
                  morph.onPointerMove(event);
                  magnetic.onPointerMove(event);
                }}
                onPointerLeave={(event) => {
                  morph.onPointerLeave(event);
                  magnetic.onPointerLeave(event);
                }}
                className="hero-cta group relative isolate flex h-14 items-center gap-3.5 overflow-hidden rounded-full pl-7 pr-2 text-base font-medium"
              >
                <motion.span
                  aria-hidden="true"
                  className="cta-morph"
                  style={{
                    left: morph.left,
                    top: morph.top,
                    scale: morph.scale,
                  }}
                />
                <span className="relative z-[1]">{primaryCta.label}</span>
                <motion.span
                  aria-hidden="true"
                  style={{
                    backgroundColor: ctaForeground,
                    color: ctaBackground,
                  }}
                  className="relative z-[1] flex size-10 items-center justify-center rounded-full"
                >
                  →
                </motion.span>
              </MotionLink>
              <Link
                to={secondaryCta.to}
                style={{ color: textColor }}
                className="flex min-h-11 items-center gap-2 text-base"
              >
                {secondaryCta.label} <span aria-hidden="true">→</span>
              </Link>
            </motion.div>

            <ul
              style={{ borderColor, color: mutedColor }}
              className="mt-6 hidden justify-between gap-3 border-t pt-4 font-mono text-xs uppercase tracking-[0.08em] md:[@media(min-height:940px)]:flex"
            >
              {disciplines.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </div>

          <motion.div
            className="absolute right-0 top-0 w-[clamp(6.9rem,28vw,11.25rem)] opacity-90 md:static md:ml-auto md:w-[clamp(11rem,min(22vw,36vh),22rem)] md:flex-none md:opacity-100"
            style={reduce ? undefined : { y: cardY }}
          >
            <motion.div
              className="relative"
              style={
                reduce
                  ? undefined
                  : { rotate: swing, transformOrigin: "50% -60px" }
              }
            >
              <div
                aria-hidden="true"
                style={{ borderColor, backgroundColor: cardSurface }}
                className="absolute -top-[60px] left-1/2 h-[60px] w-[26px] -translate-x-1/2 border"
              />
              <div
                style={{ backgroundColor: cardSurface }}
                className="relative aspect-[4/4.7] overflow-hidden rounded-[20px]"
              >
                <img
                  src={director.image}
                  alt={director.alt}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div
                  style={{
                    backgroundColor: cardFooter,
                    borderColor,
                    color: textColor,
                  }}
                  className="absolute inset-x-0 bottom-0 hidden border-t px-5 py-4 md:block"
                >
                  <p className="text-lg font-medium">{director.name}</p>
                  <p className="text-sm" style={{ color: mutedColor }}>
                    {director.role}
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>

        <div className="shrink-0 pt-4">
          <p
            style={{ color: mutedColor }}
            className="site-container font-mono text-xs uppercase tracking-[0.08em]"
          >
            (Tools) What we build with
          </p>
          <ToolsRing
            className="mt-2"
            height="clamp(6rem, 17vh, 10.5rem)"
            progress={reduce ? undefined : ringProgress}
            themeProgress={inversion}
          />
        </div>
      </div>
    </motion.section>
  );
}

export default Studio;
