import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion as Motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { testimonials } from "../../data/testimonials";

// Size of the card when it first appears, before it grows.
const START = 72;
// Card height at full size is at least this (mobile / sm and up).
const MIN_H_MOBILE = 480;
const MIN_H_DESKTOP = 420;
const SCRUB_TRAIL = 3;
const STATEMENT_WORDS =
  "Launching is just the beginning. We stay with you after launch, keep your product fast, safe and up to date, and help you grow it with a strategy built for your business.".split(
    /\s+/,
  );
const SCRUB_DIM = "rgba(244, 244, 241, 0.35)";
const SCRUB_LIGHT = "#F4F4F1";

const clamp01 = (n) => Math.min(1, Math.max(0, n));
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

function ScrubStatement() {
  const sectionRef = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const progress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.0004,
  });

  return (
    <div
      ref={sectionRef}
      className={reduce ? "py-16 md:py-24" : "relative h-[200vh]"}
    >
      <div
        className={
          reduce ? "" : "sticky top-0 grid h-svh place-items-center"
        }
      >
        <p className="mx-auto max-w-[900px] px-6 text-balance text-center text-[clamp(26px,4.4vw,48px)] font-medium leading-[1.16] tracking-[-0.025em]">
          {STATEMENT_WORDS.map((word, index) => (
            <ScrubWord
              key={`${word}-${index}`}
              word={word}
              index={index}
              progress={progress}
              reduce={reduce}
            />
          ))}
        </p>
      </div>
    </div>
  );
}

function ScrubWord({ word, index, progress, reduce }) {
  const total = STATEMENT_WORDS.length + SCRUB_TRAIL;
  const color = useTransform(
    progress,
    [index / total, (index + SCRUB_TRAIL) / total],
    [SCRUB_DIM, SCRUB_LIGHT],
  );

  return (
    <Motion.span style={{ color: reduce ? SCRUB_LIGHT : color }}>
      {word}{" "}
    </Motion.span>
  );
}

/* ------------------------------------------------------------------ */
/* Testimonials                                                        */
/* ------------------------------------------------------------------ */
function Testimonials({ items = testimonials, statement = true }) {
  const runwayRef = useRef(null);
  const frameRef = useRef(null);
  const contentRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const reduce = useReducedMotion();
  const active = items[activeIndex];

  // Full-size dimensions, measured so the card can animate real width and
  // height (not scale) and the text never reflows while it grows.
  const finalW = useMotionValue(1100);
  const finalH = useMotionValue(MIN_H_DESKTOP);

  useEffect(() => {
    const frame = frameRef.current;
    const content = contentRef.current;
    if (!frame || !content) return;

    let tallest = 0;
    let lastW = 0;
    const measure = () => {
      const w = Math.min(1100, frame.clientWidth);
      if (w !== lastW) {
        lastW = w;
        tallest = 0; // width changed, so text wraps differently
        finalW.set(w);
      }
      const minH = window.matchMedia("(min-width: 640px)").matches
        ? MIN_H_DESKTOP
        : MIN_H_MOBILE;
      // Hold the tallest height seen so swapping quotes never resizes the card.
      tallest = Math.max(tallest, content.offsetHeight);
      finalH.set(Math.max(minH, tallest));
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(frame);
    ro.observe(content);
    return () => ro.disconnect();
  }, [finalW, finalH]);

  // 0 when the small card is about to enter, 1 at the end of the pinned hold.
  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ["start 20%", "end end"],
  });
  const smooth = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 32,
    restDelta: 0.001,
  });
  const done = useMotionValue(1);
  const progress = reduce ? done : smooth;

  // Width leads, height follows slightly later, so the tile stretches
  // sideways first and then fills out. Growth ends at 55% of the runway,
  // the rest is the pinned hold.
  const width = useTransform([progress, finalW], ([p, w]) => {
    return START + (w - START) * easeOutCubic(clamp01(p / 0.5));
  });
  const height = useTransform([progress, finalH], ([p, h]) => {
    return START + (h - START) * easeInOutCubic(clamp01((p - 0.05) / 0.5));
  });
  const contentOpacity = useTransform(progress, [0.42, 0.55], [0, 1]);
  const contentPointerEvents = useTransform(progress, (value) =>
    value > 0.52 ? "auto" : "none",
  );

  const move = (direction) => {
    setActiveIndex(
      (index) => (index + direction + items.length) % items.length,
    );
  };

  const handleDragEnd = (_, info) => {
    if (info.offset.x < -60) move(1);
    if (info.offset.x > 60) move(-1);
  };

  const fadeStyle = {
    opacity: reduce ? 1 : contentOpacity,
    pointerEvents: reduce ? "auto" : contentPointerEvents,
  };

  return (
    <section aria-label="Testimonials" className="bg-black px-4 text-white">
      {/* Scroll runway: the tall box that gives the card something to pin
          against while it grows. */}
      <div ref={runwayRef} className={reduce ? "py-16" : "h-[260vh]"}>
        <div
          className={
            reduce
              ? ""
              : "sticky top-0 flex h-svh flex-col items-center justify-center"
          }
        >
          <div
            ref={frameRef}
            className="flex w-full max-w-[1100px] justify-center"
          >
            <Motion.div className="relative" style={{ width, height }}>
              <Motion.div
                style={{ touchAction: "pan-y" }}
                drag={items.length > 1 ? "x" : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.12}
                onDragEnd={handleDragEnd}
                data-cursor-theme="light"
                className="absolute inset-0 cursor-grab overflow-hidden rounded-[18px] bg-[#F4F4F1] text-[#0B0B0B] shadow-[0_18px_40px_-18px_rgba(0,0,0,0.8)] outline outline-1 -outline-offset-1 outline-[rgba(11,11,11,0.08)] active:cursor-grabbing"
                aria-label={`Testimonial ${activeIndex + 1} of ${items.length}; drag to change`}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-80"
                  style={{
                    backgroundImage:
                      "linear-gradient(rgba(11,11,11,.07) 1px, transparent 1px), linear-gradient(90deg, rgba(11,11,11,.07) 1px, transparent 1px)",
                    backgroundSize: "36px 36px",
                  }}
                />
                {items.length > 1 && (
                  <>
                    <button
                      type="button"
                      onPointerDown={(event) => event.stopPropagation()}
                      onClick={() => move(-1)}
                      aria-label="Previous testimonial"
                      style={fadeStyle}
                      className="absolute left-3 top-1/2 z-[2] flex size-9 -translate-y-1/2 items-center justify-center rounded-full border border-black/15 bg-[#F4F4F1]/85 text-lg text-[#0B0B0B] backdrop-blur-sm transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B0B0B] md:left-5"
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      onPointerDown={(event) => event.stopPropagation()}
                      onClick={() => move(1)}
                      aria-label="Next testimonial"
                      style={fadeStyle}
                      className="absolute right-3 top-1/2 z-[2] flex size-9 -translate-y-1/2 items-center justify-center rounded-full border border-black/15 bg-[#F4F4F1]/85 text-lg text-[#0B0B0B] backdrop-blur-sm transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B0B0B] md:right-5"
                    >
                      →
                    </button>
                  </>
                )}

                {/* Opening quote mark is visible from the very first frame,
                    so the small tile already reads as a quote. */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-6 top-4 text-5xl font-bold leading-none"
                  style={{ fontFamily: "Georgia, serif" }}
                >
                  &ldquo;
                </span>

                {/* Content is laid out at full width and centred, then
                    clipped by the card, so nothing reflows during growth. */}
                <Motion.div
                  ref={contentRef}
                  className="absolute flex flex-col items-center justify-center px-12 py-14 sm:px-16 md:px-20"
                  style={{
                    left: "50%",
                    top: "50%",
                    x: "-50%",
                    y: "-50%",
                    width: finalW,
                    opacity: reduce ? 1 : contentOpacity,
                  }}
                >
                  <div className="relative z-[1] w-full">
                    <AnimatePresence mode="wait" initial={false}>
                      <Motion.div
                        key={active.name}
                        initial={reduce ? false : { opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reduce ? undefined : { opacity: 0, y: -8 }}
                        transition={{ duration: reduce ? 0 : 0.35 }}
                        className="flex w-full flex-col items-center gap-6 text-center"
                        aria-live="polite"
                      >
                        <div className="flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.08em]">
                          <span className="h-[9px] w-[9px] rounded-full bg-[#0B0B0B] shadow-[0_0_0_3px_rgba(11,11,11,0.12)]" />
                          Testimonials
                        </div>
                        <blockquote className="m-0 max-w-[640px] text-[clamp(18px,2.4vw,26px)] font-normal leading-[1.28] tracking-[-0.015em]">
                          {active.quote}
                        </blockquote>
                        <p className="m-0 font-mono text-[10px] uppercase tracking-[0.14em] text-[rgba(11,11,11,0.55)]">
                          {active.name} · {active.company}
                        </p>
                        {active.href && (
                          <a
                            href={active.href}
                            className="rounded text-xs font-medium text-[#0B0B0B] no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B0B0B]"
                            onPointerDown={(event) => event.stopPropagation()}
                          >
                            View project &rarr;
                          </a>
                        )}
                      </Motion.div>
                    </AnimatePresence>
                  </div>
                </Motion.div>

                <Motion.span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-3 right-6 text-5xl font-bold leading-none"
                  style={{
                    fontFamily: "Georgia, serif",
                    opacity: reduce ? 1 : contentOpacity,
                  }}
                >
                  &rdquo;
                </Motion.span>
              </Motion.div>

              {/* Controls sit just under the card and follow its bottom edge. */}
              <Motion.div
                className="absolute left-0 right-0 top-full mt-6 flex items-center justify-between gap-4 text-sm"
                style={fadeStyle}
              >
                <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-white/55">
                  Drag or use arrows
                </span>
                <div className="flex items-center gap-3">
                  {items.map((item, index) => (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => setActiveIndex(index)}
                      aria-label={`Show testimonial ${index + 1}`}
                      aria-current={activeIndex === index ? "true" : undefined}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        activeIndex === index
                          ? "w-6 bg-[#F4F4F1]"
                          : "w-1.5 bg-white/35"
                      }`}
                    />
                  ))}
                </div>
              </Motion.div>
            </Motion.div>
          </div>
        </div>
      </div>

      {statement && <ScrubStatement />}
    </section>
  );
}

export default Testimonials;
