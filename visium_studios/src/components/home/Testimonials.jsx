import { useEffect, useMemo, useRef, useState } from "react";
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
import { useNavigate } from "react-router-dom";
import MagneticBlobLink from "../../shared/MagneticBlobLink";

/*
  Testimonial shape (src/data/testimonials):

  {
    id?:      string,  // optional stable key, falls back to name
    name:     string,  // REQUIRED. Client's full name
    title:    string,  // REQUIRED. Professional title or position
    company?: string,
    quote:    string,  // REQUIRED. Testimonial text
    photo?:   string,  // client photo, preferred when present
    logo?:    string,  // company logo, used when there is no photo
    href?:    string,  // link to the related project
  }

  Entries missing a name, title or quote are treated as unfinished and are
  never rendered. In development they are listed in the console.
  A missing or broken photo/logo falls back to the client's initials.
*/

// Size of the card when it first appears, before it grows.
const START = 72;
// Card height at full size is at least this (mobile / sm and up).
const MIN_H_MOBILE = 480;
const MIN_H_DESKTOP = 420;
const SCRUB_TRAIL = 3;
const STATEMENT_WORDS =
  "We stay on after launch to maintain what we built, improve it, and keep producing new design, motion and content every month.".split(
    /\s+/,
  );
const SCRUB_DIM = "rgba(244, 244, 241, 0.35)";
const SCRUB_LIGHT = "#F4F4F1";

const clamp01 = (n) => Math.min(1, Math.max(0, n));
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/* ------------------------------------------------------------------ */
/* Data helpers                                                        */
/* ------------------------------------------------------------------ */
const text = (value) => (typeof value === "string" ? value.trim() : "");

// Names that mean "nobody in particular". These are never shown as finished.
const PLACEHOLDER_NAME =
  /^(anonymous|anon|client|customer|name|tbc|tbd|n\/a)\b/i;

function isPublishable(item) {
  if (!item) return false;
  const name = text(item.name);
  return Boolean(
    name &&
    !PLACEHOLDER_NAME.test(name) &&
    text(item.title) &&
    text(item.quote),
  );
}

function getInitials(name) {
  const parts = text(name).split(/\s+/).filter(Boolean);
  if (!parts.length) return "";
  const first = parts[0][0];
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

/* ------------------------------------------------------------------ */
/* Scrub statement                                                     */
/* ------------------------------------------------------------------ */
function ScrubStatement() {
  const sectionRef = useRef(null);
  const navigate = useNavigate();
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

  const showMonthlyPlans = (event) => {
    event.preventDefault();
    navigate({ pathname: "/", hash: "#monthly-plans" });

    let attempts = 0;
    const scrollToCard = () => {
      const card = document.getElementById("monthly-plans");
      if (card) {
        card.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      attempts += 1;
      if (attempts < 30) window.setTimeout(scrollToCard, 50);
    };
    scrollToCard();
  };

  return (
    <div
      ref={sectionRef}
      className={reduce ? "py-16 md:py-24" : "relative h-[200vh]"}
    >
      <div
        className={reduce ? "" : "sticky top-0 grid h-svh place-items-center"}
      >
        <div className="mx-auto max-w-[900px] px-6 text-center">
          <p className="text-balance text-[clamp(30px,5vw,56px)] font-medium leading-[1.02]">
            Launch is day one, not the finish line.
          </p>
          <p className="mx-auto mt-6 max-w-[720px] text-balance text-[clamp(18px,2.4vw,28px)] leading-[1.35] tracking-[-0.02em] text-[#F4F4F1]/80">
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
          <MagneticBlobLink
            href="/#monthly-plans"
            onClick={showMonthlyPlans}
            className="mt-8 inline-flex items-center rounded-full bg-[#F4F4F1] py-1.5 pl-6 pr-1.5 text-sm font-semibold text-[#0B0B0B]"
            childrenClassName="inline-flex items-center gap-3.5"
          >
            See monthly plans
            <span
              aria-hidden="true"
              className="grid h-10 w-10 place-items-center rounded-full bg-[#0B0B0B] text-[#F4F4F1]"
            >
              →
            </span>
          </MagneticBlobLink>
        </div>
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
/* Client avatar: photo, else logo, else initials                      */
/* ------------------------------------------------------------------ */
function Avatar({ item }) {
  const isPhoto = Boolean(text(item.photo));
  const src = text(item.photo) || text(item.logo);
  const alt = isPhoto ? item.name : `${text(item.company) || item.name} logo`;

  // "loading" shows a pulsing placeholder, "error" shows initials.
  const [status, setStatus] = useState(src ? "loading" : "error");
  const imgRef = useRef(null);

  useEffect(() => {
    setStatus(src ? "loading" : "error");
  }, [src]);

  // A cached image can finish loading before React attaches onLoad.
  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) setStatus("loaded");
  }, [src]);

  return (
    <div className="relative size-11 shrink-0 overflow-hidden rounded-full border border-black/10 bg-white">
      {status === "loading" && (
        <span
          aria-hidden="true"
          className="absolute inset-0 animate-pulse bg-black/10 motion-reduce:animate-none"
        />
      )}
      {status === "error" && (
        <span
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center bg-[#0B0B0B] font-mono text-xs font-medium tracking-[0.04em] text-[#F4F4F1]"
        >
          {getInitials(item.name)}
        </span>
      )}
      {src && status !== "error" && (
        <img
          ref={imgRef}
          src={encodeURI(src)}
          alt={alt}
          decoding="async"
          draggable={false}
          onLoad={() => setStatus("loaded")}
          onError={() => setStatus("error")}
          className={`absolute inset-0 h-full w-full transition-opacity duration-300 ${
            isPhoto ? "object-cover" : "object-contain p-1.5"
          } ${status === "loaded" ? "opacity-100" : "opacity-0"}`}
        />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Loading state                                                       */
/* ------------------------------------------------------------------ */
function TestimonialsSkeleton() {
  const bar =
    "rounded-full bg-black/10 animate-pulse motion-reduce:animate-none";
  return (
    <section
      aria-label="Testimonials"
      aria-busy="true"
      className="bg-black px-4 py-24 text-white"
    >
      <div
        role="status"
        className="mx-auto flex min-h-[420px] w-full max-w-[1100px] flex-col items-center justify-center gap-6 rounded-[18px] bg-[#F4F4F1] px-12 py-14 text-[#0B0B0B] sm:px-16"
      >
        <span className="sr-only">Loading testimonials</span>
        <div className={`h-3 w-28 ${bar}`} />
        <div className="flex w-full max-w-[640px] flex-col items-center gap-3">
          <div className={`h-5 w-full ${bar}`} />
          <div className={`h-5 w-[92%] ${bar}`} />
          <div className={`h-5 w-[60%] ${bar}`} />
        </div>
        <div className="flex items-center gap-3">
          <div className={`size-11 ${bar}`} />
          <div className="flex flex-col gap-2">
            <div className={`h-3 w-32 ${bar}`} />
            <div className={`h-2.5 w-24 ${bar}`} />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Carousel (only mounted when at least one testimonial is finished)    */
/* ------------------------------------------------------------------ */
function TestimonialsCarousel({ items, statement }) {
  const runwayRef = useRef(null);
  const frameRef = useRef(null);
  const contentRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const reduce = useReducedMotion();
  const safeIndex = Math.min(activeIndex, items.length - 1);
  const active = items[safeIndex];
  const keyOf = (item) => item.id ?? item.name;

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
  // Navigation fades in only after the content is fully visible.
  const navOpacity = useTransform(progress, [0.56, 0.66], [0, 1]);
  const navPointerEvents = useTransform(progress, (value) =>
    value > 0.62 ? "auto" : "none",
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

  // Applied to the arrows and the controls row under the card.
  const fadeStyle = {
    opacity: reduce ? 1 : navOpacity,
    pointerEvents: reduce ? "auto" : navPointerEvents,
  };

  const byline = [text(active.title), text(active.company)]
    .filter(Boolean)
    .join(", ");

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
                aria-label={`Testimonial ${safeIndex + 1} of ${items.length}; drag to change`}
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
                    <Motion.button
                      type="button"
                      onPointerDown={(event) => event.stopPropagation()}
                      onClick={() => move(-1)}
                      aria-label="Previous testimonial"
                      style={fadeStyle}
                      className="absolute left-3 top-1/2 z-[2] flex size-9 -translate-y-1/2 items-center justify-center rounded-full border border-black/15 bg-[#F4F4F1]/85 text-lg text-[#0B0B0B] backdrop-blur-sm transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B0B0B] md:left-5"
                    >
                      ←
                    </Motion.button>
                    <Motion.button
                      type="button"
                      onPointerDown={(event) => event.stopPropagation()}
                      onClick={() => move(1)}
                      aria-label="Next testimonial"
                      style={fadeStyle}
                      className="absolute right-3 top-1/2 z-[2] flex size-9 -translate-y-1/2 items-center justify-center rounded-full border border-black/15 bg-[#F4F4F1]/85 text-lg text-[#0B0B0B] backdrop-blur-sm transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B0B0B] md:right-5"
                    >
                      →
                    </Motion.button>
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
                        key={keyOf(active)}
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

                        {/* Attribution: photo or logo, full name, title */}
                        <div className="flex items-center gap-3 text-left">
                          <Avatar item={active} />
                          <div>
                            <p className="m-0 text-sm font-medium leading-tight">
                              {active.name}
                            </p>
                            <p className="m-0 mt-1 font-mono text-[10px] uppercase leading-tight tracking-[0.14em] text-[rgba(11,11,11,0.55)]">
                              {byline}
                            </p>
                          </div>
                        </div>

                        {active.href && (
                          <MagneticBlobLink
                            href={active.href}
                            className="mt-1 inline-flex h-12 items-center rounded-full bg-[#0B0B0B] pl-6 pr-2 text-sm font-semibold text-[#F4F4F1] no-underline shadow-[0_10px_24px_rgba(11,11,11,0.16)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B0B0B]"
                            childrenClassName="inline-flex items-center gap-4"
                            onPointerDown={(event) => event.stopPropagation()}
                          >
                            <span>View project</span>
                            <span
                              aria-hidden="true"
                              className="grid size-8 place-items-center rounded-full bg-[#F4F4F1] text-base text-[#0B0B0B]"
                            >
                              &rarr;
                            </span>
                          </MagneticBlobLink>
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
                  {items.length > 1 ? "Drag or use arrows" : ""}
                </span>
                <div className="flex items-center gap-3">
                  {items.length > 1 &&
                    items.map((item, index) => (
                      <button
                        key={keyOf(item)}
                        type="button"
                        onClick={() => setActiveIndex(index)}
                        aria-label={`Show testimonial ${index + 1}`}
                        aria-current={safeIndex === index ? "true" : undefined}
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          safeIndex === index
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

/* ------------------------------------------------------------------ */
/* Testimonials                                                        */
/* ------------------------------------------------------------------ */
function Testimonials({
  items = testimonials,
  statement = true,
  loading = false,
}) {
  // Only finished testimonials are shown. Anonymous or incomplete entries are
  // dropped here, so they can never appear as published content.
  const ready = useMemo(() => {
    const list = Array.isArray(items) ? items : [];
    const keep = list.filter(isPublishable);
    if (import.meta.env?.DEV && keep.length !== list.length) {
      const skipped = list.filter((item) => !isPublishable(item));
      console.warn(
        `Testimonials: skipped ${skipped.length} unfinished entr${
          skipped.length === 1 ? "y" : "ies"
        } (name, title and quote are required).`,
        skipped,
      );
    }
    return keep;
  }, [items]);

  if (loading) return <TestimonialsSkeleton />;

  // Nothing finished to show: keep the closing statement, drop the carousel.
  if (!ready.length) {
    return statement ? (
      <section aria-label="Testimonials" className="bg-black px-4 text-white">
        <ScrubStatement />
      </section>
    ) : null;
  }

  return <TestimonialsCarousel items={ready} statement={statement} />;
}

export default Testimonials;
