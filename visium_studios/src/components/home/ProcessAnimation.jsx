import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useMagnetic, useMorphPointer } from "../../shared/useCtaPointer";
import TextScramble from "../../shared/TextScramble";
import { gridStyle, useGridSync } from "../../shared/gridBackground";

const F = "#F4F4F1";
const K = "#0B0B0B";
// Viewbox height. The last 240 units hold the final curve down to the CTA.
const VB_H = 2640;
const MotionLink = motion(Link);

// Desktop breakpoint. Below it, the vertical rail layout is used instead.
const DESKTOP_QUERY = "(min-width: 768px)";
// Height in px of one stage row on mobile.
const ROW_H = 160;

// One continuous path: zigzag right / left with a loop-de-loop in every gap.
// Split at each stage point so every stage's length can be measured directly
// (no sampling). Joined, it is the exact same path as before.
const SEGMENTS = [
  "M 200 0 C 200 150, 780 120, 780 320",
  "C 780 480, 720 600, 600 600 C 572 600 550 578 550 550 C 550 522 572 500 600 500 C 628 500 650 522 650 550 C 650 578 588 614 560 614 C 400 614, 220 700, 220 840",
  "C 220 1000, 280 1120, 400 1120 C 428 1120 450 1098 450 1070 C 450 1042 428 1020 400 1020 C 372 1020 350 1042 350 1070 C 350 1098 412 1134 440 1134 C 560 1134, 780 1200, 780 1360",
  "C 780 1520, 720 1640, 600 1640 C 572 1640 550 1618 550 1590 C 550 1562 572 1540 600 1540 C 628 1540 650 1562 650 1590 C 650 1618 588 1654 560 1654 C 400 1654, 220 1740, 220 1880",
  "C 220 2040, 280 2160, 400 2160 C 428 2160 450 2138 450 2110 C 450 2082 428 2060 400 2060 C 372 2060 350 2082 350 2110 C 350 2138 412 2174 440 2174 C 560 2174, 780 2240, 780 2400",
];
// After the last stage the line sweeps to the horizontal centre (x = 500,
// where the CTA sits) and arrives at the bottom edge of the svg. The button
// is centred on that exact point. It is kept out of SEGMENTS so it isn't
// counted as a stage.
const FINAL_SEGMENT = "C 780 2520, 500 2520, 500 2640";
const PATH = [...SEGMENTS, FINAL_SEGMENT].join(" ");

// Cumulative path length at the end of each segment (= each stage point).
// Computed once per page load and cached, so remounts and StrictMode's
// double-run cost nothing. A temporary path is attached to the real <svg>
// so measurement works in every browser.
let STAGE_LENGTHS = null;
function getStageLengths(svg) {
  if (STAGE_LENGTHS) return STAGE_LENGTHS;
  const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
  p.setAttribute("fill", "none");
  p.style.visibility = "hidden";
  svg.appendChild(p);
  STAGE_LENGTHS = SEGMENTS.map((_, i) => {
    p.setAttribute("d", SEGMENTS.slice(0, i + 1).join(" "));
    return p.getTotalLength();
  });
  svg.removeChild(p);
  return STAGE_LENGTHS;
}

// Icons are matched to STAGES by index.
const Icons = [
  // Discover
  () => (
    <>
      <circle cx="0" cy="-8" r="22" fill={F} />
      <rect x="-9" y="14" width="18" height="8" rx="2" fill={F} />
      <path
        d="M-5 8c-8-14 5-14 5-24 0 10 13 10 5 24z"
        fill="none"
        stroke={K}
        strokeWidth="2"
      />
      <path
        d="M-36-8h-10M36-8h10M-26-34l-8-8M26-34l8-8M0-40v-10"
        stroke={F}
        strokeWidth="3"
        strokeLinecap="round"
      />
    </>
  ),
  // Brand
  () => (
    <>
      <circle cx="-34" cy="0" r="11" fill={F} />
      <path d="M-22 0h12" stroke={F} strokeWidth="3" />
      <rect x="-8" y="-13" width="28" height="26" rx="6" fill={F} />
      <path d="M-2-4h16M-2 3h10" stroke={K} strokeWidth="2.5" />
      <circle cx="22" cy="34" r="12" fill={F} />
      <path d="M16 34l4 4 8-9" fill="none" stroke={K} strokeWidth="2.5" />
      <path d="M14 14c6 4 8 8 8 10" fill="none" stroke={F} strokeWidth="2.5" />
    </>
  ),
  // Design
  () => (
    <>
      <g transform="rotate(-8)">
        <rect x="-42" y="-24" width="84" height="48" fill={F} />
        <text y="9" textAnchor="middle" fontSize="26" fontWeight="600" fill={K}>
          UI
        </text>
        <g fill={K} stroke={F} strokeWidth="2">
          <rect x="-47" y="-29" width="10" height="10" />
          <rect x="37" y="-29" width="10" height="10" />
          <rect x="-47" y="19" width="10" height="10" />
          <rect x="37" y="19" width="10" height="10" />
        </g>
      </g>
      <path
        d="M30 34l0 16 5-4 5 9 4-2-5-9 7-1z"
        fill={F}
        stroke={K}
        strokeWidth="1.5"
      />
    </>
  ),
  // Build
  () => (
    <>
      <path d="M0-70v34" stroke={F} strokeWidth="3" />
      <path
        d="M0-36v12a8 8 0 1 1-8 8"
        fill="none"
        stroke={F}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path d="M-1-8L-34 14M1-8L34 14" stroke={F} strokeWidth="2" />
      <rect
        x="-42"
        y="14"
        width="84"
        height="44"
        rx="6"
        fill={K}
        stroke={F}
        strokeWidth="2.5"
      />
      <text
        y="43"
        textAnchor="middle"
        fontSize="22"
        fontWeight="600"
        fill={F}
        fontFamily="ui-monospace, Menlo, monospace"
      >
        {"</>"}
      </text>
    </>
  ),
  // Launch & Care
  () => (
    <g transform="rotate(40)">
      <path d="M0-44c16 12 18 34 14 56h-28c-4-22-2-44 14-56z" fill={F} />
      <circle cx="0" cy="-12" r="7" fill={K} />
      <path
        d="M-14 4l-12 16 14-2zM14 4l12 16-14-2z"
        fill={K}
        stroke={F}
        strokeWidth="2.5"
      />
      <path
        d="M-6 14q6 26 0 36M6 14q-6 26 0 36"
        stroke={F}
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
    </g>
  ),
];

const STAGES = [
  {
    x: 780,
    y: 320,
    label: "Discover",
    sub: "We learn the business, the audience and what has to change, then agree one plan.",
  },
  {
    x: 220,
    y: 840,
    label: "Brand",
    sub: "We define the identity, voice and system everything else is built from.",
  },
  {
    x: 780,
    y: 1360,
    label: "Design",
    sub: "We turn the identity into the layouts, interfaces and assets people actually use.",
  },
  {
    x: 220,
    y: 1880,
    label: "Build",
    sub: "We develop and produce it: sites, apps, films and content.",
  },
  {
    x: 780,
    y: 2400,
    label: "Launch & Care",
    sub: "We launch, then stay on to maintain, improve and keep producing every month.",
  },
];

// "Step 01" … "Step 05"
const stepLabel = (i) => `Step ${String(i + 1).padStart(2, "0")}`;

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(
    () =>
      typeof window !== "undefined" && window.matchMedia(DESKTOP_QUERY).matches,
  );
  useEffect(() => {
    const mq = window.matchMedia(DESKTOP_QUERY);
    const onChange = () => setIsDesktop(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return isDesktop;
}

function ProcessAnimation() {
  const isDesktop = useIsDesktop();

  // Section ref, used to keep the background grid aligned with the page
  const sectionRef = useRef(null);
  useGridSync(sectionRef);

  // Desktop refs
  const mapRef = useRef(null);
  const lineRef = useRef(null);
  const glowRef = useRef(null);
  const headRef = useRef(null);
  const headGlowRef = useRef(null);
  const stageRefs = useRef([]);

  // Mobile refs
  const trackRef = useRef(null);
  const fillRef = useRef(null);
  const mGlowRef = useRef(null);
  const mHeadRef = useRef(null);
  const rowRefs = useRef([]);

  // Shared
  const ctaRef = useRef(null);
  const morph = useMorphPointer();
  const magnetic = useMagnetic();

  // Desktop: zigzag path drawn along the scroll position.
  useEffect(() => {
    if (!isDesktop) return;

    const line = lineRef.current;
    const glow = glowRef.current;
    const head = headRef.current;
    const headGlow = headGlowRef.current;
    const map = mapRef.current;
    const cta = ctaRef.current;

    const L = line.getTotalLength();
    line.style.strokeDasharray = L;
    line.style.strokeDashoffset = L;
    glow.style.strokeDasharray = L;
    glow.style.strokeDashoffset = L;

    // [0, stage 1..5, L]. The last interval is the final curve to the CTA.
    const lk = [0, ...getStageLengths(map), L];
    const yk = [0, ...STAGES.map((s) => s.y), VB_H];

    // The button appears once the line is 80% through the final curve,
    // so it is already there when the line lands on it.
    const ctaAt = lk[5] + (L - lk[5]) * 0.8;

    // Scroll position (y) -> path length, interpolated stage to stage so the
    // loops never make the head jump.
    const lenAtY = (y) => {
      if (y <= 0) return 0;
      for (let i = 0; i < yk.length - 1; i++)
        if (y <= yk[i + 1])
          return (
            lk[i] + ((lk[i + 1] - lk[i]) * (y - yk[i])) / (yk[i + 1] - yk[i])
          );
      return L;
    };

    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    // Query the DOM once, not on every scroll.
    const groups = stageRefs.current.slice();
    const icons = groups.map((g) => g?.querySelector("[data-ic]"));
    let lastOn = -1;
    let lastDone = null;

    const tick = () => {
      const r = map.getBoundingClientRect();
      const k = r.height / VB_H;
      const y = reduce ? VB_H : (window.innerHeight * 0.6 - r.top) / k;
      const d = Math.min(L, Math.max(0, lenAtY(y)));

      line.style.strokeDashoffset = L - d;
      glow.style.strokeDashoffset = L - d;

      // One getPointAtLength per frame is cheap.
      const pt = line.getPointAtLength(d);
      head.setAttribute("cx", pt.x);
      head.setAttribute("cy", pt.y);
      headGlow.setAttribute("cx", pt.x);
      headGlow.setAttribute("cy", pt.y);

      // Only touch stage styles when the number of visible stages changes.
      let on = 0;
      for (let i = 0; i < groups.length; i++)
        if (d >= lk[i + 1] - 4) on = i + 1;
      if (on !== lastOn) {
        lastOn = on;
        groups.forEach((g, i) => {
          if (!g || !icons[i]) return;
          const show = i < on;
          g.style.opacity = show ? 1 : 0;
          icons[i].style.transform = show ? "scale(1)" : "scale(.4)";
        });
      }

      const done = d >= ctaAt;
      if (done !== lastDone) {
        lastDone = done;
        cta.style.opacity = done ? 1 : 0;
        cta.style.transform = done ? "none" : "translateY(12px)";
      }
    };

    // Run at most once per frame, however many scroll events fire.
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        tick();
      });
    };

    tick();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [isDesktop]);

  // Mobile: straight vertical rail that fills with scroll.
  useEffect(() => {
    if (isDesktop) return;

    const track = trackRef.current;
    const fill = fillRef.current;
    const glow = mGlowRef.current;
    const head = mHeadRef.current;
    const cta = ctaRef.current;
    const rows = rowRefs.current.slice();
    const icons = rows.map((r) => r?.querySelector("[data-ic]"));
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let lastOn = -1;
    let lastDone = null;

    const tick = () => {
      const t = track.getBoundingClientRect();
      const raw = reduce ? t.height : window.innerHeight * 0.6 - t.top;
      const y = Math.min(t.height, Math.max(0, raw));
      const p = t.height ? y / t.height : 0;

      fill.style.transform = `scaleY(${p})`;
      glow.style.transform = `scaleY(${p})`;
      head.style.transform = `translateY(${y}px)`;

      // Row i's icon centre sits at ROW_H * i + ROW_H / 2 from the track top.
      let on = 0;
      for (let i = 0; i < rows.length; i++)
        if (y >= ROW_H * i + ROW_H / 2 - 4) on = i + 1;
      if (on !== lastOn) {
        lastOn = on;
        rows.forEach((row, i) => {
          if (!row || !icons[i]) return;
          const show = i < on;
          row.style.opacity = show ? 1 : 0;
          icons[i].style.transform = show ? "scale(1)" : "scale(.4)";
        });
      }

      const done = t.height > 0 && y >= t.height - 4;
      if (done !== lastDone) {
        lastDone = done;
        cta.style.opacity = done ? 1 : 0;
        cta.style.transform = done ? "none" : "translateY(12px)";
      }
    };

    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        tick();
      });
    };

    tick();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [isDesktop]);

  // The button is built once and placed differently on desktop and mobile.
  // On desktop it hangs on the svg's bottom edge, centred on the line's end.
  // On mobile it sits under the list, pulled up so the rail ends inside it.
  const ctaButton = (
    <div
      ref={ctaRef}
      className="relative z-[2] whitespace-nowrap max-md:-mt-6"
      style={{
        opacity: 0,
        transform: "translateY(12px)",
        transition: "opacity .6s, transform .6s",
      }}
    >
      <MotionLink
        to="https://cal.com/jacekayode/30min"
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
        className="hero-cta group relative isolate inline-flex items-center gap-5 overflow-hidden rounded-full bg-[#F4F4F1] px-6 py-3.5 text-[15px] font-semibold text-[#0B0B0B]"
      >
        <motion.span
          aria-hidden="true"
          className="cta-morph"
          style={{ left: morph.left, top: morph.top, scale: morph.scale }}
        />
        <span className="relative z-[1]">Book a free call</span>
      </MotionLink>
    </div>
  );

  return (
    <section
      ref={sectionRef}
      id="process"
      data-floating-cta-suppress
      className="relative w-full max-w-full overflow-x-hidden py-[12vh] text-[#F4F4F1] md:py-[16vh]"
      style={gridStyle}
    >
      <div className="site-container">
        <p className="mb-4 max-w-[18ch] text-[clamp(2.1rem,4.6vw,3.6rem)] font-medium leading-none">
          <span className="font-normal">
            <TextScramble>
              One process, from first brief to every launch after.
            </TextScramble>
          </span>
        </p>
        <p className="max-w-[40ch] text-base leading-normal text-[#F4F4F1]/60">
          Strategy, brand, design and build run as one workflow, not five
          projects handed between teams.
        </p>
      </div>

      {isDesktop ? (
        <div className="relative mx-auto mb-10 mt-[2vh] w-full max-w-[1600px]">
          <svg
            ref={mapRef}
            viewBox={`0 0 1000 ${VB_H}`}
            className="block h-auto w-full overflow-visible"
            aria-hidden="true"
          >
            {/* Faint track */}
            <path
              d={PATH}
              fill="none"
              stroke="rgba(244,244,241,.07)"
              strokeWidth="9"
              strokeLinecap="round"
            />
            {/* Glow: a wide faint stroke instead of a CSS drop-shadow filter,
                which repainted the whole path on every scroll frame. */}
            <path
              ref={glowRef}
              d={PATH}
              fill="none"
              stroke={F}
              strokeOpacity=".14"
              strokeWidth="22"
              strokeLinecap="round"
            />
            <path
              ref={lineRef}
              d={PATH}
              fill="none"
              stroke={F}
              strokeWidth="9"
              strokeLinecap="round"
            />
            <circle
              ref={headGlowRef}
              cx="200"
              cy="0"
              r="18"
              fill={F}
              fillOpacity=".18"
            />
            <circle ref={headRef} cx="200" cy="0" r="8" fill={F} />

            {STAGES.map((s, i) => {
              const Icon = Icons[i];
              const right = s.x > 500;
              const tx = right ? s.x - 80 : s.x + 80;
              const anchor = right ? "end" : "start";
              return (
                <g
                  key={s.label}
                  ref={(el) => (stageRefs.current[i] = el)}
                  style={{ opacity: 0, transition: "opacity .5s" }}
                >
                  <g transform={`translate(${s.x},${s.y})`}>
                    <g
                      data-ic
                      style={{
                        transformBox: "fill-box",
                        transformOrigin: "center",
                        transform: "scale(.4)",
                        transition: "transform .6s cubic-bezier(.2,.9,.3,1.3)",
                      }}
                    >
                      <Icon />
                    </g>
                  </g>
                  <text
                    x={tx}
                    y={s.y - 24}
                    fontSize="15"
                    textAnchor={anchor}
                    fill={F}
                    fillOpacity=".6"
                    fontFamily="ui-monospace, Menlo, monospace"
                  >
                    {stepLabel(i)}
                  </text>
                  <text
                    x={tx}
                    y={s.y + 6}
                    fontSize="34"
                    fontWeight="500"
                    textAnchor={anchor}
                    fill={F}
                  >
                    {s.label}
                  </text>
                  <text
                    x={tx}
                    y={s.y + 34}
                    fontSize="17"
                    textAnchor={anchor}
                    fill={F}
                    fillOpacity=".6"
                  >
                    {s.sub}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Button centre sits exactly where the line ends (svg bottom, x = 500).
              A separate wrapper holds the centring transform, because ctaRef
              writes its own transform for the fade. */}
          <div className="absolute left-1/2 top-full z-[2] -translate-x-1/2 -translate-y-1/2">
            {ctaButton}
          </div>
        </div>
      ) : (
        <div className="site-container mt-10">
          <ol className="relative">
            {/* Rail: faint track, glow, progress line, head.
                It runs past the list so it ends inside the CTA. */}
            <div
              ref={trackRef}
              aria-hidden="true"
              className="absolute -bottom-6 left-7 top-0 w-4"
            >
              <div className="absolute inset-y-0 left-[5px] w-[6px] rounded-full bg-[#F4F4F1]/[.07]" />
              <div
                ref={mGlowRef}
                className="absolute inset-0 origin-top rounded-full bg-[#F4F4F1]/[.14]"
                style={{ transform: "scaleY(0)" }}
              />
              <div
                ref={fillRef}
                className="absolute inset-y-0 left-[5px] w-[6px] origin-top rounded-full bg-[#F4F4F1]"
                style={{ transform: "scaleY(0)" }}
              />
              <div
                ref={mHeadRef}
                className="absolute left-0 top-0 -mt-2 h-4 w-4 rounded-full bg-[#F4F4F1] shadow-[0_0_0_8px_rgba(244,244,241,.18)]"
              />
            </div>

            {STAGES.map((s, i) => {
              const Icon = Icons[i];
              return (
                <li
                  key={s.label}
                  ref={(el) => (rowRefs.current[i] = el)}
                  className="relative z-[1] flex items-center gap-4"
                  style={{
                    height: ROW_H,
                    opacity: 0,
                    transition: "opacity .5s",
                  }}
                >
                  <span className="flex w-[72px] shrink-0 justify-center">
                    <svg
                      data-ic
                      viewBox="-75 -75 150 150"
                      aria-hidden="true"
                      className="h-[72px] w-[72px] overflow-visible"
                      style={{
                        transform: "scale(.4)",
                        transformOrigin: "center",
                        transition: "transform .6s cubic-bezier(.2,.9,.3,1.3)",
                      }}
                    >
                      <Icon />
                    </svg>
                  </span>
                  <div>
                    <p className="font-mono text-xs text-[#F4F4F1]/60">
                      {stepLabel(i)}
                    </p>
                    <h4 className="mt-1 text-[28px] font-medium leading-none tracking-[-0.02em]">
                      {s.label}
                    </h4>
                    <p className="mt-2 max-w-[34ch] text-[15px] leading-snug text-[#F4F4F1]/60">
                      {s.sub}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>

          {ctaButton}
        </div>
      )}
    </section>
  );
}

export default ProcessAnimation;
