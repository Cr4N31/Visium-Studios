import { useRef, useState } from "react";
import { motion, useReducedMotion, useScroll } from "framer-motion";
import { Link } from "react-router-dom";

import { useMagnetic, useMorphPointer } from "../../shared/useCtaPointer";
import TextScramble from "../../shared/TextScramble";
import HeaderTagline from "../../shared/HeaderTagline";
import { gridStyle, useGridSync } from "../../shared/gridBackground";

const F = "#F4F4F1";
const K = "#0B0B0B";
const StageIcons = [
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
  // Evolution
  () => (
    <>
      <path
        d="M-39 5a40 40 0 0 1 68-32l9 10M39-5a40 40 0 0 1-68 32l-9-10"
        fill="none"
        stroke={F}
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M25-17h13v-13M-25 17h-13v13"
        fill="none"
        stroke={F}
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M-19 16v-9h8v9zm15 0V-4h8v20zm15 0v-31h8v31z" fill={F} />
    </>
  ),
];

const STAGES = [
  {
    label: "Discovery",
    sub: "We examine the business, the audience and the problem worth solving.",
    tags: ["Business", "Audience"],
    outcome: "Problem definition",
  },
  {
    label: "Direction",
    sub: "Scope, priorities and timeline are settled before production begins.",
    tags: ["Scope", "Priorities"],
    outcome: "Project timeline",
  },
  {
    label: "Production",
    sub: "Design and engineering advance together, with your review at key points.",
    tags: ["Design", "Engineering"],
    outcome: "Reviewed work",
  },
  {
    label: "Release",
    sub: "We test, refine and ship.",
    tags: ["Testing", "Refinement"],
    outcome: "Launch",
  },
  {
    label: "Evolution",
    sub: "After launch, we support and develop the work as your business grows.",
    tags: ["Support", "Development"],
    outcome: "Ongoing growth",
  },
];

// The desktop path passes through the centre of each alternating row.
const PATH =
  "M 46 0 C 46 50 46 70 46 100 C 46 160 54 240 54 300 C 54 360 46 440 46 500 C 46 560 54 640 54 700 C 54 760 46 840 46 900 C 46 940 50 960 50 1000";
const MotionLink = motion(Link);

function StageRow({ stage, index, active, setActive, reduce }) {
  const flip = index % 2 === 1;
  const StageIcon = StageIcons[index];
  return (
    <li className="relative border-b border-[#F4F4F1]/15">
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 32 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: reduce ? 0 : 0.7, ease: [0.22, 1, 0.36, 1] }}
        onMouseEnter={() => setActive(index)}
        onMouseLeave={() => setActive(null)}
        className={`group relative grid min-h-[190px] grid-cols-1 items-center gap-5 py-8 transition-opacity duration-300 md:min-h-[240px] md:grid-cols-[1fr_22%_1fr] md:gap-0 md:py-10 ${active !== null && active !== index ? "md:opacity-40" : ""}`}
      >
        <div
          className={`transition-transform duration-300 ${flip ? "md:col-start-3 md:row-start-1 md:text-right md:group-hover:-translate-x-3" : "md:col-start-1 md:row-start-1 md:group-hover:translate-x-3"}`}
        >
          <span className="mb-3 block font-mono text-xs text-[#F4F4F1]/55">
            {String(index + 1).padStart(2, "0")}
          </span>
          <svg
            aria-hidden="true"
            viewBox="-75 -75 150 150"
            className="mb-3 size-12 md:hidden"
          >
            <StageIcon />
          </svg>
          <p className="text-[clamp(2.1rem,4.6vw,3.75rem)] font-medium leading-none tracking-[-0.035em]">
            {stage.label}
          </p>
        </div>
        <div
          className={`flex flex-col gap-3 md:row-start-1 ${flip ? "md:col-start-1 md:items-end md:text-right" : "md:col-start-3"}`}
        >
          <p className="max-w-[34ch] text-base leading-normal text-[#F4F4F1]/65">
            {stage.sub}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {stage.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-[#F4F4F1]/15 px-3 py-1 text-xs"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute top-1/2 hidden size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#F4F4F1]/20 bg-[#0B0B0B] md:flex ${flip ? "left-[54%]" : "left-[46%]"}`}
        >
          <svg viewBox="-75 -75 150 150" className="size-12">
            <StageIcon />
          </svg>
        </span>
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute top-1/2 -mt-[59px] hidden h-[118px] w-[170px] translate-y-6 rounded-2xl bg-[#F4F4F1] p-3 text-[11px] text-[#0B0B0B] opacity-0 transition duration-500 ease-[cubic-bezier(.2,.9,.3,1.2)] group-hover:translate-y-0 group-hover:opacity-100 lg:block ${flip ? "right-[35%] group-hover:rotate-[5deg]" : "left-[35%] group-hover:-rotate-[5deg]"}`}
        >
          <span className="absolute -right-2 -top-2 grid size-12 scale-0 place-items-center rounded-full border-[3px] border-[#F4F4F1] bg-[#0B0B0B] font-semibold text-[#F4F4F1] transition delay-100 duration-300 group-hover:scale-100">
            View
          </span>
          {stage.tags.map((tag) => (
            <span
              key={tag}
              className="mr-1 mt-1 inline-block rounded-md border border-[#0B0B0B]/30 px-2 py-1"
            >
              {tag}
            </span>
          ))}
          <span className="absolute bottom-3 left-3 opacity-60">
            {stage.outcome}
          </span>
        </div>
      </motion.div>
    </li>
  );
}

function ProcessAnimation() {
  const sectionRef = useRef(null);
  const listRef = useRef(null);
  const [active, setActive] = useState(null);
  const reduce = useReducedMotion();
  useGridSync(sectionRef);
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ["start 60%", "end 60%"],
  });
  const morph = useMorphPointer();
  const magnetic = useMagnetic();

  return (
    <section
      ref={sectionRef}
      id="process"
      data-floating-cta-suppress
      className="relative w-full overflow-x-clip py-[12vh] text-[#F4F4F1] md:py-[16vh]"
      style={gridStyle}
    >
      <div className="site-container">
        <div className="mb-12 grid items-end gap-6 md:mb-16 md:grid-cols-2 md:gap-12">
          <div>
            <h2 className="text-xs font-light uppercase leading-none text-[#F4F4F1]/75 md:text-sm">
              <HeaderTagline theme="dark">
                <TextScramble>How We Work</TextScramble>
              </HeaderTagline>
            </h2>
            <p className="mt-3 max-w-[18ch] text-[clamp(2.4rem,5.5vw,5.5rem)] font-normal leading-[0.9]">
              <TextScramble>A clear path from intent to launch.</TextScramble>
            </p>
          </div>
          <p className="max-w-[40ch] text-sm leading-relaxed text-[#F4F4F1]/70 md:justify-self-end md:text-base">
            Every stage has a purpose, a decision and a defined outcome.
          </p>
        </div>
        <div ref={listRef} className="relative border-t border-[#F4F4F1]/15">
          <svg
            aria-hidden="true"
            viewBox="0 0 100 1000"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 hidden h-full w-full md:block"
          >
            <path
              d={PATH}
              fill="none"
              stroke="#F4F4F1"
              strokeOpacity=".12"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
            />
            <motion.path
              d={PATH}
              fill="none"
              stroke="#F4F4F1"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
              style={{ pathLength: reduce ? 1 : scrollYProgress }}
            />
          </svg>
          <ol className="relative">
            {STAGES.map((stage, index) => (
              <StageRow
                key={stage.label}
                stage={stage}
                index={index}
                active={active}
                setActive={setActive}
                reduce={reduce}
              />
            ))}
          </ol>
        </div>
        <div className="mt-10 flex justify-center">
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
      </div>
    </section>
  );
}

export default ProcessAnimation;
