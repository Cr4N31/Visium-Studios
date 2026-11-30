import { useRef } from "react";
import { Link } from "react-router-dom";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { serviceList } from "../../data/serviceList";
import TextScramble from "../../shared/TextScramble";

// Pixel offset where cards pin. Keep in sync with `top-[88px]` on the article.
const STICKY_TOP = 128;

const Note = ({ children, className = "" }) => (
  <span
    className={`shrink-0 font-mono text-[11px] uppercase tracking-wide md:text-[13px] ${className}`}
  >
    {children}
  </span>
);

function Row({ s, index, reduce }) {
  const trackRef = useRef(null);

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
        className="sticky top-[88px] h-[var(--card-h)] will-change-transform"
        style={{
          zIndex: index + 1,
          marginTop: index === 0 ? 0 : "var(--gap)",
          transformOrigin: "center center",
          scale: reduce ? 1 : scale,
          opacity: reduce ? 1 : opacity,
        }}
      >
        <div className="relative grid h-full w-full overflow-hidden rounded-[1.5rem] border border-white/20 bg-[#141414] md:grid-cols-[1.05fr_0.95fr] md:rounded-[2.25rem]">
          <div className="flex flex-col justify-center p-5 sm:p-7 md:px-10 md:py-7 lg:px-12 lg:py-8">
            <Note className="text-white/60">
              {String(index + 1).padStart(2, "0")} / {s.note}
            </Note>
            <h3 className="mt-5 max-w-[11ch] text-[clamp(2.6rem,6.2vw,6rem)] leading-[0.88] tracking-[-0.065em]">
              {s.title}
            </h3>
            <p className="mt-5 max-w-[52ch] text-base leading-relaxed text-white/75 md:text-lg">
              {s.description}
            </p>
            <Link
              to={`/services/${s.slug}`}
              className="mt-6 inline-flex w-fit items-center gap-4 rounded-full border border-white/70 px-5 py-3 text-xs uppercase tracking-wide transition-colors hover:bg-white hover:text-black"
            >
              Find out more <span aria-hidden="true">→</span>
            </Link>
          </div>

          <div className="relative min-h-[14rem] overflow-hidden bg-black/30 md:min-h-full">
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
        </div>
      </motion.article>
    </>
  );
}

export default function Services() {
  const reduce = useReducedMotion();
  const headingRef = useRef(null);
  const { scrollYProgress: headingProgress } = useScroll({
    target: headingRef,
    offset: ["start end", "center center"],
  });
  const arrowRotation = useTransform(headingProgress, [0, 1], [45, -45]);

  return (
    <section
      id="services"
      className="relative bg-[#0B0B0B] py-8 text-white md:py-12"
    >
      <div
        ref={headingRef}
        className="site-container mb-12 grid grid-cols-[1fr_auto] items-end gap-4 md:mb-16"
      >
        <h2 className="flex flex-col text-[clamp(4.5rem,14vw,12rem)] font-normal uppercase leading-[0.72] tracking-[-0.085em]">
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
          className="mb-[0.05em] h-[clamp(3.5rem,10vw,8rem)] w-[clamp(3.5rem,10vw,8rem)] stroke-current stroke-[1.15]"
        >
          <path d="M12 88 88 12M12 88 18 28M12 88 72 82" />
        </motion.svg>
      </div>

      {/* Do NOT add overflow-hidden here or on any ancestor: it breaks sticky.
          --card-h = card height, --gap = breathing room between cards */}
      <div className="site-container relative [--card-h:36rem] [--gap:14rem] md:[--card-h:68vh] md:[--gap:30vh]">
        {serviceList.map((s, index) => (
          <Row key={s.slug} s={s} index={index} reduce={reduce} />
        ))}

        {/* Tail spacer: must equal card height + gap so the last card stays
            pinned while it fades out and the next section rises */}
        <div
          aria-hidden="true"
          style={{ height: "calc(var(--card-h) + var(--gap))" }}
        />
      </div>
    </section>
  );
}
