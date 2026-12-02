import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { serviceList } from "../../data/serviceList";
import TextScramble from "../../shared/TextScramble";
import { useMagnetic, useMorphPointer } from "../../shared/useCtaPointer";
import { DUR, EASE } from "../../lib/motion";
import Marquee from "../motion/Marquee";
import useTouch from "../motion/useTouch";

const MotionLink = motion(Link);
const MotionDiv = motion.div;
const serviceNames = serviceList.map((service) => service.title);

// Pixel offset where cards pin. Keep in sync with the card-top custom property.
const STICKY_TOP = 96;

const Note = ({ children, className = "" }) => (
  <span
    className={`shrink-0 font-mono text-[11px] uppercase tracking-wide md:text-[13px] ${className}`}
  >
    {children}
  </span>
);

function Row({ s, index, reduce, isDesktop }) {
  const trackRef = useRef(null);
  const morph = useMorphPointer();
  const magnetic = useMagnetic();
  const isTouch = useTouch();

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
        className="pointer-events-none absolute inset-x-0 hidden md:block"
        style={{
          top: `calc((var(--card-h) + var(--gap)) * ${index + 1})`,
          height: "var(--card-h)",
        }}
      />

      <motion.article
        className="relative h-auto will-change-transform md:sticky md:top-[var(--card-top)] md:h-[var(--card-h)]"
        style={{
          zIndex: isDesktop ? index + 1 : "auto",
          marginTop: index === 0 ? 0 : isDesktop ? "var(--gap)" : "2rem",
          transformOrigin: "center center",
          scale: reduce || !isDesktop || isTouch ? 1 : scale,
          opacity: reduce || !isDesktop || isTouch ? 1 : opacity,
        }}
      >
        <MotionDiv
          className="relative grid h-auto w-full overflow-hidden rounded-[1.5rem] bg-[#141414] md:h-full md:grid-cols-[1.05fr_0.95fr] md:rounded-[2.25rem]"
          whileHover={reduce || isTouch ? undefined : { scale: 1.01, opacity: 0.96 }}
          transition={{ duration: DUR.s, ease: EASE }}
        >
          <div className="order-2 flex flex-col justify-center p-5 sm:p-7 md:order-1 md:px-10 md:py-7 lg:px-12 lg:py-8">
            <Note className="text-white/60">
              {String(index + 1).padStart(2, "0")} / {s.note}
            </Note>
            <h3 className="mt-5 max-w-[11ch] text-[clamp(2.6rem,6.2vw,6rem)] leading-[0.88] tracking-[-0.065em]">
              {s.title}
            </h3>
            <p className="mt-5 max-w-[52ch] text-base leading-relaxed text-white/75 md:text-lg">
              {s.description}
            </p>
            <MotionLink
              to={`/services/${s.slug}`}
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
              className="hero-cta group relative isolate mt-6 flex w-fit items-center justify-center gap-5 overflow-hidden rounded-sm bg-white px-4 py-3 text-sm font-semibold uppercase tracking-tight text-black transition-colors"
            >
              <motion.span
                aria-hidden="true"
                className="cta-morph"
                style={{ left: morph.left, top: morph.top, scale: morph.scale }}
              />
              <span className="relative z-[1] font-semibold tracking-tight">
                Find out more
              </span>
              <span className="relative z-[1] leading-none font-semibold transition-transform duration-300 group-hover:translate-x-2">
                →
              </span>
            </MotionLink>
          </div>

          <div className="relative order-1 aspect-[4/3] min-h-[14rem] overflow-hidden bg-black/30 md:order-2 md:aspect-auto md:min-h-full">
            <img
              src={s.image}
              alt=""
              className="absolute inset-0 h-full w-full object-cover opacity-90"
              loading="lazy"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
            <span
              className="absolute bottom-5 right-5 flex size-11 items-center justify-center rounded-full border border-white/55 bg-black/15 text-xl"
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

export default function Services() {
  const reduce = useReducedMotion();
  const [isDesktop, setIsDesktop] = useState(() =>
    window.matchMedia("(min-width: 768px)").matches,
  );
  const headingRef = useRef(null);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 768px)");
    const updateLayout = () => setIsDesktop(mediaQuery.matches);
    updateLayout();
    mediaQuery.addEventListener("change", updateLayout);
    return () => mediaQuery.removeEventListener("change", updateLayout);
  }, []);
  const { scrollYProgress: headingProgress } = useScroll({
    target: headingRef,
    offset: ["start start", "end start"],
  });
  const arrowRotation = useTransform(headingProgress, [0, 1], [45, -45]);

  return (
    <section
      id="services"
      className="relative bg-[#0B0B0B] py-8 text-white md:py-12"
    >
      <Marquee items={serviceNames} className="mb-12 md:mb-16" />
      <motion.div
        ref={headingRef}
        className="relative mx-auto mb-12 grid w-[min(calc(100%-(var(--content-gutter)*2)),var(--content-max))] grid-cols-[1fr_auto] items-end gap-2 md:mb-16 md:gap-4"
      >
        <h2 className="flex flex-col text-[clamp(1.9rem,12vw,12rem)] font-normal uppercase leading-[0.72] tracking-[-0.085em] md:text-[clamp(4.5rem,14vw,12rem)]">
          <span>
            <TextScramble>Our</TextScramble>
          </span>
          <span className="ml-[0.2em] mt-[0.08em]">
            <TextScramble>Services</TextScramble>
          </span>
        </h2>
        <motion.svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          fill="none"
          style={{ rotate: reduce ? 45 : arrowRotation }}
          className="mb-[0.05em] h-[clamp(1.75rem,8vw,8rem)] w-[clamp(1.75rem,8vw,8rem)] stroke-current stroke-[7.25] md:h-[clamp(3.5rem,10vw,8rem)] md:w-[clamp(3.5rem,10vw,8rem)]"
        >
          <path d="M12 88 88 12M12 88 18 28M12 88 72 82" />
        </motion.svg>
      </motion.div>

      {/* Do NOT add overflow-hidden here or on any ancestor: it breaks sticky.
          --card-h = card height, --gap = breathing room between cards */}
      <div className="site-container relative [--card-top:6rem] [--card-h:76vh] [--gap:18vh] md:[--card-h:82vh] md:[--gap:20vh]">
        {serviceList.map((s, index) => (
          <Row key={s.slug} s={s} index={index} reduce={reduce} isDesktop={isDesktop} />
        ))}

        {/* Tail spacer: must equal card height + gap so the last card stays
            pinned while it fades out and the next section rises */}
        <div
          aria-hidden="true"
          className="hidden md:block"
          style={{ height: "calc(var(--card-h) + var(--gap))" }}
        />
      </div>
    </section>
  );
}
