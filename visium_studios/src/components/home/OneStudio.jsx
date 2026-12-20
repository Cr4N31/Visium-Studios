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
  ["Five briefs, five timelines", "One brief, one plan"],
  [
    "Brand, site and content that drift apart",
    "Everything built from one system",
  ],
  ["You manage the handoffs", "We manage the handoffs"],
  ["Nobody owns the whole result", "One team accountable for all of it"],
];

/* Five wedges of one circle (r = 100, origin at the circle's centre).
   from: [x, y, rotation, scale] while scattered, in the 640x520 viewBox.
   label: where the name sits while scattered / once assembled. */
const PIECES = [
  {
    name: "Brand",
    d: "M0 0L0 -100A100 100 0 0 1 95.1 -30.9Z",
    from: [380, 130, 30, 1.5],
    color: [176, 141, 87],
    labelFrom: [500, 58],
    labelTo: [379, 172],
  },
  {
    name: "Site",
    d: "M0 0L95.1 -30.9A100 100 0 0 1 58.8 80.9Z",
    from: [470, 330, -60, 1.5],
    color: [107, 127, 163],
    labelFrom: [530, 366],
    labelTo: [417, 285],
  },
  {
    name: "Content",
    d: "M0 0L58.8 80.9A100 100 0 0 1 -58.8 80.9Z",
    from: [300, 440, 180, 1.5],
    color: [165, 112, 122],
    labelFrom: [300, 486],
    labelTo: [320, 362],
  },
  {
    name: "Motion",
    d: "M0 0L-58.8 80.9A100 100 0 0 1 -95.1 -30.9Z",
    from: [70, 270, -120, 1.5],
    color: [126, 156, 132],
    labelFrom: [50, 250],
    labelTo: [223, 285],
  },
  {
    name: "Ads",
    d: "M0 0L-95.1 -30.9A100 100 0 0 1 0 -100Z",
    from: [150, 60, 182, 1.5],
    color: [142, 142, 138],
    labelFrom: [150, 38],
    labelTo: [261, 172],
  },
];

const END = [320, 250, 0, 1.7];
// Progress ring: sits just outside the assembled circle (r = 170).
const RING = 184;
const WHITE = [244, 244, 241];
const INK = [11, 11, 11];

const clamp = (v) => Math.min(1, Math.max(0, v));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) =>
  `rgb(${Math.round(lerp(a[0], b[0], t))},${Math.round(lerp(a[1], b[1], t))},${Math.round(lerp(a[2], b[2], t))})`;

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
      const t = ease(clamp((p - 0.1 - 0.04 * i) / 0.47));
      const x = lerp(piece.from[0], END[0], t);
      const y = lerp(piece.from[1], END[1], t);
      const r = lerp(piece.from[2], END[2], t);
      const s = lerp(piece.from[3], END[3], t);

      const el = pieceRefs.current[i];
      if (el) {
        el.setAttribute(
          "transform",
          `translate(${x} ${y}) rotate(${r}) scale(${s})`,
        );
        el.setAttribute("fill", mix(piece.color, WHITE, t));
      }

      const lx = lerp(piece.labelFrom[0], piece.labelTo[0], t);
      const ly = lerp(piece.labelFrom[1], piece.labelTo[1], t);
      const name = nameRefs.current[i];
      const brief = briefRefs.current[i];
      if (name) {
        name.setAttribute("x", lx);
        name.setAttribute("y", ly);
        name.setAttribute("fill", mix(WHITE, INK, t));
      }
      if (brief) {
        brief.setAttribute("x", lx);
        brief.setAttribute("y", ly + 16);
        brief.setAttribute("opacity", 1 - clamp(t * 3));
      }
    });

    if (usualStatusRef.current)
      usualStatusRef.current.style.opacity = 1 - clamp((p - 0.6) / 0.12);
    if (visiumStatusRef.current)
      visiumStatusRef.current.style.opacity = clamp((p - 0.62) / 0.12);

    // The pointer sits on the step that is currently playing.
    let current = 0;
    comparisons.forEach((_, k) => {
      if (p >= 0.5 + 0.08 * k) current = k;
    });

    comparisons.forEach((_, k) => {
      const t = clamp((p - 0.5 - 0.08 * k) / 0.1);
      const oldEl = oldRefs.current[k];
      const newEl = newRefs.current[k];
      const num = numRefs.current[k];
      const pointer = pointerRefs.current[k];
      if (oldEl) oldEl.style.opacity = 1 - t;
      if (newEl) {
        newEl.style.opacity = t;
        newEl.style.transform = `translateY(${10 * (1 - t)}px)`;
      }
      if (num) num.style.opacity = k <= current ? 1 : 0.4;
      if (pointer) {
        pointer.style.opacity = k === current ? 1 : 0;
        pointer.style.transform = `translateX(${k === current ? 0 : -6}px)`;
      }
    });

    const cta = clamp((p - 0.9) / 0.07);
    if (ctaRef.current) {
      ctaRef.current.style.opacity = cta;
      ctaRef.current.style.pointerEvents = cta > 0.5 ? "auto" : "none";
    }

    // The cue in the middle clears out before the pieces reach it.
    if (cueRef.current) cueRef.current.style.opacity = 1 - clamp(p / 0.14);

    // The ring is the scroll indicator. It starts slightly drawn so the dot
    // reads as "there is further to go".
    const drawn = Math.max(p, 0.04);
    if (arcRef.current)
      arcRef.current.setAttribute("stroke-dashoffset", 1 - drawn);
    if (headRef.current) {
      const a = drawn * Math.PI * 2;
      headRef.current.setAttribute("cx", 320 + RING * Math.sin(a));
      headRef.current.setAttribute("cy", 250 - RING * Math.cos(a));
    }
    if (ghostRef.current)
      ghostRef.current.setAttribute("opacity", 1 - clamp((p - 0.8) / 0.2));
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
      aria-label="Why one studio"
      className={`relative bg-[#0B0B0B] text-[#F4F4F1] ${
        reduceMotion ? "py-24" : "h-[420vh]"
      }`}
    >
      <div
        className={`${
          reduceMotion ? "" : "sticky top-0 h-[100svh]"
        } mx-auto grid max-w-[90rem] grid-cols-1 content-center gap-4 px-[var(--content-gutter)] pt-24 md:grid-cols-2 md:items-center md:gap-12 md:pt-28`}
      >
        <div>
          <h1 className="mb-3 pl-1 text-xs text-[#F4F4F1]/75 font-light uppercase leading-none md:text-sm md:mb-5">
            <HeaderTagline theme="dark">Why one studio</HeaderTagline>
          </h1>
          <p className="max-w-[14ch] text-[clamp(1.9rem,8vw,2.75rem)] font-medium leading-[0.92] tracking-[-0.02em] md:text-[clamp(2.5rem,5.5vw,5.5rem)]">
            One studio. Five vendors.
          </p>

          <ol className="mt-4 md:mt-10">
            {comparisons.map(([usual, visium], k) => (
              <li
                key={usual}
                className="grid min-h-[3.25rem] grid-cols-[3.5rem_1fr] items-center gap-x-3 py-2 md:min-h-[4rem] md:py-3"
              >
                <span className="flex items-center gap-2 text-xs tabular-nums">
                  <span
                    ref={(el) => {
                      pointerRefs.current[k] = el;
                    }}
                    className="text-[#F4F4F1] opacity-0 transition-[opacity,transform] duration-300"
                  >
                    <PointerIcon />
                  </span>
                  <span
                    ref={(el) => {
                      numRefs.current[k] = el;
                    }}
                    className="font-medium text-[#F4F4F1] opacity-40 transition-opacity duration-300"
                  >
                    {String(k + 1).padStart(2, "0")}
                  </span>
                </span>
                <span className="grid">
                  <span
                    ref={(el) => {
                      oldRefs.current[k] = el;
                    }}
                    className="col-start-1 row-start-1 text-[0.9375rem] leading-snug text-[#F4F4F1]/65 md:text-lg"
                  >
                    {usual}
                  </span>
                  <span
                    ref={(el) => {
                      newRefs.current[k] = el;
                    }}
                    className="col-start-1 row-start-1 text-[1.1875rem] font-medium leading-[1.1] tracking-[-0.02em] opacity-0 md:text-[1.75rem]"
                  >
                    {visium}
                  </span>
                </span>
              </li>
            ))}
          </ol>

          <div ref={ctaRef} className="mt-4 opacity-0 md:mt-8">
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

        <div className="order-first flex flex-col gap-3 md:order-none">
          <div className="grid text-[0.9375rem]">
            <div
              ref={usualStatusRef}
              className="col-start-1 row-start-1 flex justify-between gap-4 text-[#F4F4F1]/65"
            >
              <span>The usual way</span>
              <span>Five pieces, none fit</span>
            </div>
            <div
              ref={visiumStatusRef}
              className="col-start-1 row-start-1 flex justify-between gap-4 opacity-0"
            >
              <span>With Visiūm</span>
              <span>One whole</span>
            </div>
          </div>

          <div className="relative">
            <svg
              viewBox="0 0 640 520"
              role="img"
              aria-label="Five loose pieces of a circle drift together as you scroll until they form one complete circle"
              className="block h-auto max-h-[36svh] w-full md:max-h-[70svh]"
            >
              <circle
                ref={ghostRef}
                cx="320"
                cy="250"
                r={RING}
                fill="none"
                stroke="#5E5E5B"
                strokeWidth="1.5"
                strokeDasharray="3 7"
              />
              <circle
                ref={arcRef}
                cx="320"
                cy="250"
                r={RING}
                fill="none"
                stroke="#F4F4F1"
                strokeWidth="2.5"
                strokeLinecap="round"
                pathLength="1"
                strokeDasharray="1 1"
                strokeDashoffset="0.96"
                transform="rotate(-90 320 250)"
              />
              <circle ref={headRef} cx="366" cy="72" r="7" fill="#F4F4F1" />

              {PIECES.map((piece, i) => (
                // Until the first scroll, each piece leans toward the centre
                // and falls back, hinting at what scrolling will do.
                <Motion.g
                  key={piece.name}
                  animate={
                    started || reduceMotion
                      ? { x: 0, y: 0 }
                      : {
                          x: [0, (END[0] - piece.from[0]) * 0.07, 0],
                          y: [0, (END[1] - piece.from[1]) * 0.07, 0],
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
                    fill={mix(piece.color, piece.color, 0)}
                    stroke="#0B0B0B"
                    strokeWidth="1.5"
                    transform={`translate(${piece.from[0]} ${piece.from[1]}) rotate(${piece.from[2]}) scale(${piece.from[3]})`}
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
                      x={piece.labelFrom[0]}
                      y={piece.labelFrom[1]}
                      fontSize="14"
                      fill="#F4F4F1"
                    >
                      {piece.name}
                    </text>
                    <text
                      ref={(el) => {
                        briefRefs.current[i] = el;
                      }}
                      x={piece.labelFrom[0]}
                      y={piece.labelFrom[1] + 16}
                      fontSize="11"
                      fill="#B5B5B1"
                    >
                      {`Brief ${i + 1}`}
                    </text>
                  </g>
                ))}
              </g>
            </svg>

            {/* The directive sits in the empty middle the pieces are heading for */}
            {!reduceMotion && (
              <div
                ref={cueRef}
                className="pointer-events-none absolute left-1/2 top-[48%] flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 text-center"
              >
                <p className="w-max max-w-[13ch] text-xs font-medium leading-tight md:text-lg">
                  Scroll to see the difference
                </p>
                <Motion.svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                  animate={{ y: [0, 5, 0] }}
                  transition={{
                    duration: 1.6,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                >
                  <path
                    d="M12 5v14M6 13l6 6 6-6"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </Motion.svg>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default OneStudio;
