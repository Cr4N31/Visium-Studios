import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  motion,
  useInView,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import HeaderTagline from "../../shared/HeaderTagline";
import { serviceList } from "../../data/serviceList";
import { capabilities } from "../../data/capabilitiesPage";
import TextScramble from "../../shared/TextScramble";
import { useMagnetic, useMorphPointer } from "../../shared/useCtaPointer";
import { bookingCallPath } from "../../shared/bookingCallPath";
import { DUR, EASE } from "../../lib/motion";
import useTouch from "../motion/useTouch";
import ServiceImageStack from "./service/ServiceImageStack";

const MotionLink = motion(Link);
const MotionDiv = motion.div;

// Pixel offset where cards pin. Keep in sync with the card-top custom property.
const STICKY_TOP = 96;

// ---- Conversion copy: edit here ------------------------------------------
const CALL_PATH = "https://cal.com/jacekayode/30min";
const CTA_PRIMARY = "Book a free call";
const RAIL_LABEL = "Not sure what you need? Talk to us.";
const TRUST_LINE = "Reply within 1 business day"; // add real proof, e.g. "40+ brands served"
const TESTIMONIAL = null; // e.g. { quote: "…", name: "Name, Company" }

// Home-page card content, keyed by serviceList slug (in serviceList order).
// title       = card heading (also used for the "I'm interested in" chips)
// description = card body copy
// chips       = optional pills under the description; omit for none
const HOME_SERVICES = {
  "visual-systems": {
    title: "Strategy & Identity",
    description:
      "Positioning, identity and voice that make a business easy to understand and hard to confuse.",
    chips: ["Brand strategy", "Brand identity", "Art direction", "Packaging"],
  },
  "brand-identity": {
    title: "Design",
    description:
      "Websites, apps and products designed as one system, so every screen feels like the same company.",
    chips: ["Websites", "UX/UI", "Product design", "Design systems"],
  },
  "web-design": {
    title: "Websites & Apps",
    description:
      "Fast, dependable websites and apps built straight from the design, so what launches is what we designed.",
    chips: ["Websites", "Apps", "CMS", "Integrations"],
  },
  "web-development": {
    title: "Motion, 3D & Video",
    description:
      "Launch films, product visuals and brand motion made inside the same system.",
  },
  "motion-3d": {
    title: "Photo & Content",
    description:
      "Photography and content made in the brand’s voice, so everything you publish looks like one company.",
  },
  "product-design": {
    title: "Social & Growth",
    description:
      "Social and marketing run from the same brief, so what you post and what you promise never drift apart.",
  },
};

// Which capability images each service card uses, and which animation it gets.
// capability = an id from data/capabilitiesPage.js
// variant    = shuffle | deck | marquee | float | orbit | fan
// reverse    = flip the image order (lets two cards share one capability)
const SERVICE_STACK = {
  "visual-systems": {
    capability: "strategy-identity",
    variant: "marquee",
    reverse: true,
  },
  "brand-identity": { capability: "design", variant: "fan" },
  "web-design": {
    capability: "websites-apps",
    variant: "marquee",
    reverse: true,
  },
  "web-development": { capability: "motion-3d-video", variant: "orbit" },
  // Photo & Content and Social & Growth have no images of their own yet.
  // These borrow existing work so the cards still animate. Swap to
  // "photo-content" / "social-growth" once you add images to slctdWrk.
  "motion-3d": { capability: "strategy-identity", variant: "deck" },
  "product-design": { capability: "design", variant: "deck", reverse: true },
};

function stackFor(slug) {
  const cfg = SERVICE_STACK[slug];
  const cap = capabilities.find((c) => c.id === cfg?.capability);
  if (!cap && import.meta.env.DEV) {
    console.warn(
      `Services: no capability "${cfg?.capability}" for "${slug}". Check SERVICE_STACK against data/capabilitiesPage.js.`,
    );
  }
  if (!cfg || !cap || cap.slctdWrk.length === 0) return null;
  const images = cfg.reverse ? [...cap.slctdWrk].reverse() : cap.slctdWrk;
  return { variant: cfg.variant, images };
}
// ---------------------------------------------------------------------------

const Note = ({ children, className = "" }) => (
  <span
    className={`shrink-0 font-mono text-[11px] uppercase tracking-wide md:text-[13px] ${className}`}
  >
    {children}
  </span>
);

// Pill button with the magnetic + morph pointer effects. Reused for every CTA.
function CtaButton({ to, children, className = "" }) {
  const morph = useMorphPointer();
  const magnetic = useMagnetic();

  return (
    <MotionLink
      to={to}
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
      className={`hero-cta group relative isolate flex w-fit items-center justify-center gap-5 overflow-hidden rounded-full bg-white px-4 py-3 text-sm font-semibold uppercase tracking-tight text-black transition-colors ${className}`}
    >
      <motion.span
        aria-hidden="true"
        className="cta-morph"
        style={{ left: morph.left, top: morph.top, scale: morph.scale }}
      />
      <span className="relative z-[1] font-semibold tracking-tight">
        {children}
      </span>
      <span className="relative z-[1] leading-none font-semibold transition-transform duration-300 group-hover:translate-x-2">
        →
      </span>
    </MotionLink>
  );
}

function Row({ s, index, reduce }) {
  const trackRef = useRef(null);
  const isTouch = useTouch();
  const stack = stackFor(s.slug);

  // Card content: new home copy first, serviceList data as fallback.
  const content = HOME_SERVICES[s.slug];
  const title = content?.title ?? s.title;
  const chips = content?.chips ?? [s.timeline, s.price].filter(Boolean);

  // Progress of the NEXT card travelling from the bottom of the viewport
  // to its pinned position:
  // 0 = next card starts entering, 1 = next card has reached the pin point.
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start end", `start ${STICKY_TOP}px`],
  });

  const scale = useTransform(scrollYProgress, [0.1, 1], [1, 0.9]);
  const opacity = useTransform(scrollYProgress, [0.3, 1], [1, 0]);

  return (
    <>
      {/* Invisible, non-sticky tracker positioned where the next card starts */}
      <div
        ref={trackRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0"
        style={{
          top: `calc((var(--card-h) + var(--gap)) * ${index + 1})`,
          height: "var(--card-h)",
        }}
      />

      <motion.article
        className="sticky top-[var(--card-top)] h-[var(--card-h)] will-change-transform"
        style={{
          zIndex: index + 1,
          marginTop: index === 0 ? 0 : "var(--gap)",
          transformOrigin: "center center",
          scale: reduce ? 1 : scale,
          opacity: reduce ? 1 : opacity,
        }}
      >
        <MotionDiv
          className="relative grid h-full w-full grid-rows-[minmax(0,1fr)_auto] overflow-hidden rounded-[1.5rem] bg-[#141414] md:grid-rows-1 md:grid-cols-[1.5fr_0.8fr] md:rounded-[2.25rem]"
          whileHover={
            reduce || isTouch ? undefined : { scale: 1.01, opacity: 0.96 }
          }
          transition={{ duration: DUR.s, ease: EASE }}
        >
          <div className="order-2 flex flex-col justify-center p-5 sm:p-7 md:order-1 md:px-10 md:py-7 lg:px-12 lg:py-8">
            <Note className="text-white/60">
              {String(index + 1).padStart(2, "0")} / {s.note}
            </Note>
            <p className="mt-3 max-w-[11ch] text-[clamp(2rem,5vw,5rem)] leading-[0.88] md:mt-4">
              {title}
            </p>
            <p className="mt-3 max-w-[46ch] text-sm leading-relaxed text-white/85 md:mt-4 md:text-lg">
              {content?.description ?? s.description}
            </p>

            {/* Result the visitor wants: add `outcome` to each serviceList item */}
            {s.outcome && (
              <p className="mt-4 max-w-[46ch] border-l-2 border-white/70 pl-3 text-sm leading-snug text-white/90 md:text-base">
                Outcome: {s.outcome}
              </p>
            )}

            {/* Chips: from HOME_SERVICES, else `timeline` / `price` if present */}
            {chips.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-2 font-mono text-[11px] uppercase tracking-wide md:text-xs">
                {chips.map((item) => (
                  <li
                    key={item}
                    className="rounded-full border border-white/25 px-3 py-1"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            )}

            {/* One primary CTA per card (pre-tagged with the service),
                one quiet secondary link */}
            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3 md:mt-6">
              <CtaButton to={`/services/${s.slug}`}>See our work</CtaButton>
            </div>
          </div>

          {/* Image panel: solid black stage, one large rounded top-right
              corner. The animated stack fills it; if a service has no
              capability images, or motion is reduced, the original single
              image is shown instead. */}
          <div className="relative order-1 m-3 min-h-0 overflow-hidden rounded-tl-none rounded-bl-none rounded-br-none rounded-tr-[2.5rem] bg-black md:order-2 md:m-0 md:my-5 md:mr-5 md:rounded-tr-[7rem]">
            <ServiceImageStack
              images={stack?.images}
              variant={stack?.variant}
              fallback={s.image}
              reduce={reduce}
            />
            <span
              className="absolute bottom-4 right-4 z-20 flex size-11 items-center justify-center rounded-full border border-white/55 bg-black/15 text-xl md:bottom-5 md:right-5"
              aria-hidden="true"
            >
              ↗
            </span>
          </div>
        </MotionDiv>
      </motion.article>
    </>
  );
}

// Closing card: the stack ends on the conversion step. It sits in the slot
// right after the last service, so the last service card's tracker fades it
// out as this one arrives. It never fades itself.
function FinalCard({ index, innerRef }) {
  return (
    <article
      ref={innerRef}
      id="book"
      className="sticky top-[var(--card-top)] h-[calc(100svh-var(--card-top)-1rem)] lg:h-[var(--card-h)]"
      style={{ zIndex: index + 1, marginTop: "var(--gap)" }}
    >
      <div className="grid h-full w-full grid-rows-[auto_1fr] overflow-hidden rounded-[1.5rem] border border-white/40 bg-[#141414] md:grid-rows-1 md:grid-cols-[1.1fr_0.9fr] md:rounded-[2.25rem]">
        <div className="flex flex-col justify-center p-5 sm:p-7 md:px-10 md:py-7 lg:px-12 lg:py-8">
          <Note className="text-white/60">Last step</Note>
          <p className="mt-4 max-w-[12ch] text-[clamp(2.4rem,5vw,5rem)] leading-[0.88]">
            Tell us what you need
          </p>
          <p className="mt-4 max-w-[46ch] text-base leading-relaxed text-white/75 md:text-lg">
            A short conversation about what you’re building, what you need and
            what happens next.
          </p>
          <div className="mt-6">
            <CtaButton to={CALL_PATH}>Book a free call</CtaButton>
          </div>
          {TESTIMONIAL && (
            <figure className="mt-6 max-w-[46ch] text-sm text-white/70">
              <blockquote>“{TESTIMONIAL.quote}”</blockquote>
              <figcaption className="mt-1 text-white/50">
                {TESTIMONIAL.name}
              </figcaption>
            </figure>
          )}
        </div>

        {/* Intent carry-over: each chip opens the booking form pre-filled */}
        <div className="flex flex-col justify-center gap-4 bg-[#1c1c1c] p-5 sm:p-7 md:px-10 lg:px-12">
          <Note className="text-white/60">I’m interested in</Note>
          <ul className="flex flex-wrap gap-2">
            {serviceList.map((s) => {
              const title = HOME_SERVICES[s.slug]?.title ?? s.title;
              return (
                <li key={s.slug}>
                  <Link
                    to={bookingCallPath(title)}
                    className="inline-block rounded-full border border-white/25 px-4 py-2 text-sm transition-colors hover:bg-white hover:text-black"
                  >
                    {title}
                  </Link>
                </li>
              );
            })}
            <li>
              <Link
                to={CALL_PATH}
                className="inline-block rounded-full border border-white/25 px-4 py-2 text-sm transition-colors hover:bg-white hover:text-black"
              >
                Not sure yet
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </article>
  );
}

export default function Services({ onFloatingCtaVisibilityChange }) {
  const reduce = useReducedMotion();
  const containerRef = useRef(null);
  const finalRef = useRef(null);

  // Floating "book a call" bar: on once the stack starts, off while the
  // closing card is on screen and after the stack ends.
  const { scrollYProgress: stackProgress } = useScroll({
    target: containerRef,
    offset: ["start 30%", "end end"],
  });
  const [stackActive, setStackActive] = useState(false);
  useMotionValueEvent(stackProgress, "change", (v) =>
    setStackActive(v > 0 && v < 1),
  );
  const finalInView = useInView(finalRef, { amount: 0.4 });
  const showBar = stackActive && !finalInView;

  useEffect(() => {
    onFloatingCtaVisibilityChange?.(showBar);
  }, [onFloatingCtaVisibilityChange, showBar]);

  useEffect(
    () => () => onFloatingCtaVisibilityChange?.(false),
    [onFloatingCtaVisibilityChange],
  );

  return (
    // The rounded, lit top edge and upward shadow make this section read as
    // a sheet sliding over the one before it (see StackUnder in Home).
    <section
      id="services"
      data-floating-cta-suppress
      className="relative mt-24 rounded-t-[2rem] border-t border-white/10 bg-[#0B0B0B] py-12 text-white shadow-[0_-40px_80px_rgba(0,0,0,0.7)] md:rounded-t-[3rem] md:py-12"
    >
      {/* Header: same pattern as the other sections.
          Big left title, supporting text on the right. */}
      <MotionDiv
        initial={reduce ? false : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: reduce ? 0 : 0.7, ease: "easeOut" }}
        className="relative mx-auto mb-12 grid w-[min(calc(100%-(var(--content-gutter)*2)),var(--content-max))] grid-cols-1 items-start gap-6 md:mb-16 md:grid-cols-[auto_minmax(0,1fr)] md:items-center md:gap-x-10 lg:gap-x-16"
      >
        <div className="flex flex-col items-start gap-2">
          <h2 className="flex text-xs text-[#F4F4F1]/75 font-light uppercase leading-none md:text-sm flex-col pl-1 mb-2">
            <HeaderTagline theme="dark">
              <TextScramble>Our Services</TextScramble>
            </HeaderTagline>
          </h2>
          <p className="max-w-[18ch] text-[clamp(2.4rem,5.5vw,5.5rem)] leading-[0.9]">
            <span className="font-normal">
              <TextScramble>
                Six disciplines.
                <br /> One team.
              </TextScramble>
            </span>
          </p>
        </div>

        <div className="min-w-0">
          <p className="mt-4 max-w-[40ch] text-sm leading-relaxed text-white/70 md:text-base">
            Strategy, brand, design, development, motion and content work
            together, from the first brief through launch and the months after
          </p>
        </div>
      </MotionDiv>

      {/* Do NOT add overflow-hidden here or on any ancestor: it breaks sticky.
          --card-h = card height, --gap = scroll distance between cards.
          Below lg, card-h leaves 5.5rem free for the floating CTA bar. */}
      <div
        ref={containerRef}
        className="site-container relative [--card-top:6rem] [--card-h:calc(100svh-var(--card-top)-5.5rem)] [--gap:50svh] md:[--gap:40svh] lg:[--card-h:82vh] lg:[--gap:20vh] lg:grid lg:grid-cols-[16rem_1fr] lg:gap-10"
      >
        {/* Sticky rail (desktop only): keeps the CTA in view for the whole stack */}
        <aside className="hidden lg:block">
          <div className="sticky top-[var(--card-top)] flex flex-col gap-4 rounded-[1.5rem] border border-white/15 bg-[#141414] p-5">
            <p className="text-sm leading-snug text-white/70">{RAIL_LABEL}</p>
            <CtaButton to={CALL_PATH}>{CTA_PRIMARY}</CtaButton>
          </div>
        </aside>

        <div className="relative">
          {serviceList.map((s, index) => (
            <Row key={s.slug} s={s} index={index} reduce={reduce} />
          ))}

          <FinalCard index={serviceList.length} innerRef={finalRef} />

          {/* Short tail so the closing card stays pinned a moment before the
              next section arrives */}
          <div
            aria-hidden="true"
            className="pointer-events-none"
            style={{ height: "8vh" }}
          />
        </div>
      </div>

      {/* Floating CTA bar (all screen sizes, essential on mobile where the
          rail is hidden) */}
      <motion.div
        className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4 lg:hidden"
        initial={false}
        animate={{ y: showBar ? 0 : 140, opacity: showBar ? 1 : 0 }}
        transition={{ duration: reduce ? 0 : DUR.s, ease: EASE }}
        aria-hidden={!showBar}
      >
        <Link
          to={CALL_PATH}
          tabIndex={showBar ? 0 : -1}
          className="pointer-events-auto flex w-full max-w-[420px] items-center gap-2 rounded-full bg-[#0B0B0B] p-1.5 text-sm text-[#0B0B0B] shadow-[0_8px_24px_rgba(0,0,0,0.35)]"
        >
          <span className="flex min-h-11 flex-1 items-center justify-center rounded-full bg-[#F4F4F1] px-4 font-medium">
            Book a free call
          </span>
          <span
            aria-hidden="true"
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#F4F4F1] text-lg"
          >
            →
          </span>
        </Link>
      </motion.div>
    </section>
  );
}
