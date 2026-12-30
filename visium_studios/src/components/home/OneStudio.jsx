import { useEffect, useRef, useState } from "react";
import {
  motion as Motion,
  useReducedMotion,
  useScroll,
  useMotionValueEvent,
} from "framer-motion";
import MagneticBlobLink from "../../shared/MagneticBlobLink";
import HeaderTagline from "../../shared/HeaderTagline";

const comparisons = [
  ["Five briefs, five timelines", "One brief, one timeline"],
  [
    "A brand, site and content that don’t match",
    "A brand, site and content that match",
  ],
  ["You chase every handoff", "We handle every handoff"],
  ["No one owns the result", "One team owns the result"],
];

/* Five wedges of one circle (r = 100, origin at the circle's centre).
   push: how far the wedge sits out along its own bisector while scattered.
   turn: its slight rotation while scattered.
   label: fixed position outside the ring, so it never covers a wedge. */
const PIECES = [
  {
    name: "Strategy",
    d: "M0 0L0 -100A100 100 0 0 1 95.1 -30.9Z",
    push: [18, -24],
    turn: 6,
    grey: [74, 74, 72],
    label: [450, 70],
  },
  {
    name: "Design",
    d: "M0 0L95.1 -30.9A100 100 0 0 1 58.8 80.9Z",
    push: [29, 9],
    turn: -5,
    grey: [104, 104, 101],
    label: [532, 320],
  },
  {
    name: "Development",
    d: "M0 0L58.8 80.9A100 100 0 0 1 -58.8 80.9Z",
    push: [0, 30],
    turn: 5,
    grey: [86, 86, 83],
    label: [320, 468],
  },
  {
    name: "Motion",
    d: "M0 0L-58.8 80.9A100 100 0 0 1 -95.1 -30.9Z",
    push: [-29, 9],
    turn: -6,
    grey: [118, 118, 115],
    label: [108, 320],
  },
  {
    name: "Content",
    d: "M0 0L-95.1 -30.9A100 100 0 0 1 0 -100Z",
    push: [-18, -24],
    turn: 4,
    grey: [94, 94, 91],
    label: [190, 70],
  },
];

const CX = 320;
const CY = 250;
const SCALE = 1.5; // assembled radius = 150
const RING = 192; // clears the scattered wedges
const WHITE = [244, 244, 241];
const LABEL_GREY = [181, 181, 177];

const clamp = (v) => Math.min(1, Math.max(0, v));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) =>
  `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join(",")})`;

const scattered = (piece) =>
  `translate(${CX + piece.push[0]} ${CY + piece.push[1]}) rotate(${piece.turn}) scale(${SCALE})`;

// Fades the first element out fully before the second fades in.
const swap = (from, to, t) => {
  if (from) from.style.opacity = 1 - clamp(t * 2);
  if (to) to.style.opacity = clamp(t * 2 - 1);
};

const PointerIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className="shrink-0"
  >
    <path
      d="M4 12h15M13 6l6 6-6 6"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

function OneStudio() {
  const reduceMotion = useReducedMotion();
  const [started, setStarted] = useState(false);
  const sectionRef = useRef(null);
  const pieceRefs = useRef([]);
  const nameRefs = useRef([]);
  const briefRefs = useRef([]);
  const ghostRef = useRef(null);
  const oldHeadRef = useRef(null);
  const newHeadRef = useRef(null);
  const usualStatusRef = useRef(null);
  const visiumStatusRef = useRef(null);
  const oldRefs = useRef([]);
  const newRefs = useRef([]);
  const numRefs = useRef([]);
  const pointerRefs = useRef([]);
  const ctaRef = useRef(null);
  const cueRef = useRef(null);
  const arcRef = useRef(null);
  const headRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  // Writes every scroll-driven value straight to the DOM (no React re-renders).
  const update = (p) => {
    PIECES.forEach((piece, i) => {
      const t = ease(clamp((p - 0.04 - 0.04 * i) / 0.52));
      const lock = clamp((t - 0.6) / 0.4); // turns white as it locks in

      const el = pieceRefs.current[i];
      if (el) {
        const x = CX + piece.push[0] * (1 - t);
        const y = CY + piece.push[1] * (1 - t);
        el.setAttribute(
          "transform",
          `translate(${x} ${y}) rotate(${piece.turn * (1 - t)}) scale(${SCALE})`,
        );
        el.setAttribute("fill", mix(piece.grey, WHITE, lock));
      }

      nameRefs.current[i]?.setAttribute("fill", mix(LABEL_GREY, WHITE, lock));
      briefRefs.current[i]?.setAttribute("opacity", 1 - clamp(t * 2));
    });

    // Headline and side labels change as the circle closes.
    const turn = clamp((p - 0.58) / 0.16);
    swap(oldHeadRef.current, newHeadRef.current, turn);
    swap(usualStatusRef.current, visiumStatusRef.current, turn);

    // The pointer sits on the step that is currently playing.
    let current = 0;
    comparisons.forEach((_, k) => {
      if (p >= 0.5 + 0.08 * k) current = k;
    });

    comparisons.forEach((_, k) => {
      const t = clamp((p - 0.5 - 0.08 * k) / 0.1);
      const newEl = newRefs.current[k];
      const num = numRefs.current[k];
      const pointer = pointerRefs.current[k];
      swap(oldRefs.current[k], newEl, t);
      if (newEl) newEl.style.transform = `translateY(${8 * (1 - t)}px)`;
      if (num) num.style.opacity = k <= current ? 1 : 0.4;
      if (pointer) {
        pointer.style.opacity = k === current ? 1 : 0;
        pointer.style.transform = `translateX(${k === current ? 0 : -6}px)`;
      }
    });

    const cta = clamp((p - 0.86) / 0.07);
    if (ctaRef.current) {
      ctaRef.current.style.opacity = cta;
      ctaRef.current.style.visibility = cta > 0 ? "visible" : "hidden";
    }
    if (cueRef.current) cueRef.current.style.opacity = 1 - clamp(p / 0.14);

    // The ring is the scroll indicator. It starts slightly drawn so the dot
    // reads as "there is further to go".
    const drawn = Math.max(p, 0.04);
    arcRef.current?.setAttribute("stroke-dashoffset", 1 - drawn);
    if (headRef.current) {
      const a = drawn * Math.PI * 2;
      headRef.current.setAttribute("cx", CX + RING * Math.sin(a));
      headRef.current.setAttribute("cy", CY - RING * Math.cos(a));
    }
    ghostRef.current?.setAttribute("opacity", 1 - clamp((p - 0.8) / 0.2));
  };

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (reduceMotion) return;
    update(v);
    setStarted(v > 0.01);
  });

  useEffect(() => {
    update(reduceMotion ? 1 : scrollYProgress.get());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduceMotion]);

  return (
    <section
      ref={sectionRef}
      aria-label="Why one team"
      className={`relative bg-[#0B0B0B] text-[#F4F4F1] ${
        reduceMotion ? "py-24" : "h-[300svh] md:h-[420svh]"
      }`}
    >
      <div
        className={`${
          reduceMotion ? "" : "sticky top-0 h-[100svh]"
        } mx-auto grid max-w-[90rem] grid-cols-1 content-center gap-3 px-[var(--content-gutter)] pt-20 md:grid-cols-2 md:gap-x-12 md:gap-y-10 md:pt-28`}
      >
        {/* 1. Headline */}
        <div className="md:col-start-1 md:row-start-1 md:self-end">
          <p className="mb-2 pl-1 text-xs font-light uppercase leading-none text-[#F4F4F1]/75 md:mb-5 md:text-sm">
            <HeaderTagline theme="dark">Why one team</HeaderTagline>
          </p>
          <h2 className="grid max-w-[16ch] text-[clamp(1.75rem,7.5vw,2.5rem)] font-medium leading-[0.98] tracking-[-0.02em] md:text-[clamp(2.5rem,4.6vw,4.75rem)]">
            <span ref={oldHeadRef} className="col-start-1 row-start-1">
              You shouldn’t have to hold it all together.
            </span>
            <span
              ref={newHeadRef}
              className="col-start-1 row-start-1 opacity-0"
            >
              Bring us the whole thing.
            </span>
          </h2>
        </div>

        {/* 2. Diagram */}
        <div className="flex min-w-0 flex-col gap-2 md:col-start-2 md:row-span-2 md:row-start-1 md:self-center">
          <div className="grid text-xs md:text-[0.9375rem]">
            <div
              ref={usualStatusRef}
              className="col-start-1 row-start-1 flex justify-between gap-4 text-[#F4F4F1]/65"
            >
              <span>The usual way</span>
              <span>Nothing connects</span>
            </div>
            <div
              ref={visiumStatusRef}
              className="col-start-1 row-start-1 flex justify-between gap-4 opacity-0"
            >
              <span>With Visiūm</span>
              <span>Everything connects</span>
            </div>
          </div>

          <svg
            viewBox="60 30 520 476"
            role="img"
            aria-label="Strategy, design, development, motion and content: five parts of one circle that close up as you scroll"
            className="block h-auto max-h-[32svh] w-full md:max-h-[68svh]"
          >
            <circle
              ref={ghostRef}
              cx={CX}
              cy={CY}
              r={RING}
              fill="none"
              stroke="#5E5E5B"
              strokeWidth="1.5"
              strokeDasharray="3 7"
            />
            <circle
              ref={arcRef}
              cx={CX}
              cy={CY}
              r={RING}
              fill="none"
              stroke="#F4F4F1"
              strokeWidth="2.5"
              strokeLinecap="round"
              pathLength="1"
              strokeDasharray="1 1"
              strokeDashoffset="0.96"
              transform={`rotate(-90 ${CX} ${CY})`}
            />
            <circle ref={headRef} cx="368" cy="64" r="7" fill="#F4F4F1" />

            {PIECES.map((piece, i) => (
              // Until the first scroll, each wedge leans toward the centre
              // and falls back, hinting at what scrolling will do.
              <Motion.g
                key={piece.name}
                animate={
                  started || reduceMotion
                    ? { x: 0, y: 0 }
                    : {
                        x: [0, -piece.push[0] * 0.35, 0],
                        y: [0, -piece.push[1] * 0.35, 0],
                      }
                }
                transition={
                  started
                    ? { duration: 0.3 }
                    : { duration: 2.4, repeat: Infinity, ease: "easeInOut" }
                }
              >
                <path
                  ref={(el) => {
                    pieceRefs.current[i] = el;
                  }}
                  d={piece.d}
                  fill={mix(piece.grey, WHITE, 0)}
                  stroke="#0B0B0B"
                  strokeWidth="1.5"
                  transform={scattered(piece)}
                />
              </Motion.g>
            ))}

            <g textAnchor="middle" fontFamily="inherit">
              {PIECES.map((piece, i) => (
                <g key={piece.name}>
                  <text
                    ref={(el) => {
                      nameRefs.current[i] = el;
                    }}
                    x={piece.label[0]}
                    y={piece.label[1]}
                    fontSize="20"
                    fill={mix(LABEL_GREY, WHITE, 0)}
                  >
                    {piece.name}
                  </text>
                  <text
                    ref={(el) => {
                      briefRefs.current[i] = el;
                    }}
                    x={piece.label[0]}
                    y={piece.label[1] + 19}
                    fontSize="15"
                    fill="#8E8E8A"
                  >
                    {`Brief ${i + 1}`}
                  </text>
                </g>
              ))}
            </g>
          </svg>
        </div>

        {/* 3. List, then the scroll cue and CTA sharing one slot */}
        <div className="md:col-start-1 md:row-start-2 md:self-start">
          <ol>
            {comparisons.map(([usual, visium], k) => (
              <li
                key={usual}
                className="grid min-h-[2.5rem] grid-cols-[3.25rem_1fr] items-center gap-x-3 py-1 md:min-h-[4rem] md:py-3"
              >
                <span className="flex items-center gap-2 text-xs tabular-nums">
                  <span
                    ref={(el) => {
                      pointerRefs.current[k] = el;
                    }}
                    className="opacity-0 transition-[opacity,transform] duration-300"
                  >
                    <PointerIcon />
                  </span>
                  <span
                    ref={(el) => {
                      numRefs.current[k] = el;
                    }}
                    className="font-medium opacity-40 transition-opacity duration-300"
                  >
                    {String(k + 1).padStart(2, "0")}
                  </span>
                </span>
                <span className="grid">
                  <span
                    ref={(el) => {
                      oldRefs.current[k] = el;
                    }}
                    className="col-start-1 row-start-1 text-sm leading-snug text-[#F4F4F1]/65 md:text-lg"
                  >
                    {usual}
                  </span>
                  <span
                    ref={(el) => {
                      newRefs.current[k] = el;
                    }}
                    className="col-start-1 row-start-1 text-base font-medium leading-[1.15] tracking-[-0.02em] opacity-0 md:text-[1.625rem]"
                  >
                    {visium}
                  </span>
                </span>
              </li>
            ))}
          </ol>

          <div className="mt-2 grid items-center md:mt-6">
            {!reduceMotion && (
              <p
                ref={cueRef}
                className="col-start-1 row-start-1 text-xs text-[#F4F4F1]/75 md:text-base"
              >
                Scroll to see the difference
              </p>
            )}
            <div
              ref={ctaRef}
              className="invisible col-start-1 row-start-1 opacity-0"
            >
              <MagneticBlobLink
                to="https://cal.com/jacekayode/30min"
                className="inline-flex items-center rounded-full bg-[#F4F4F1] px-6 py-3 text-sm font-semibold text-[#0B0B0B]"
              >
                Book a free call
                <span aria-hidden="true" className="ml-4">
                  →
                </span>
              </MagneticBlobLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default OneStudio;
