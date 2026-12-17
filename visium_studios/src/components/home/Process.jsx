import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import TextScramble from "../../shared/TextScramble";
import HeaderTagline from "../../shared/HeaderTagline";

const SERVICES = [
  {
    t: "Idea & Strategy",
    s: "Product discovery",
    d: "We clarify the business context and define a considered path to execution.",
    c: ["Research", "Roadmap", "Scope"],
    pv: "Clear plan",
  },
  {
    t: "UX",
    s: "User experience",
    d: "We shape clear user journeys around the needs and decisions of the people using your product.",
    c: ["User flows", "Wireframes", "Prototype"],
    pv: "User flow",
  },
  {
    t: "UI & Brand",
    s: "Interface and identity",
    d: "We align brand expression and interface design in one coherent system.",
    c: ["UI design", "Brand identity", "Design system"],
    pv: "Design system",
  },
  {
    t: "Development",
    s: "Frontend, backend and API",
    d: "We engineer dependable digital products and systems with performance and maintainability in mind.",
    c: ["Frontend", "Backend", "API", "CMS"],
    pv: "Build",
  },
  {
    t: "Launch & Care",
    s: "Hosting and maintenance",
    d: "We coordinate delivery, prepare for launch, and provide ongoing support as needs evolve.",
    c: ["Hosting", "Support", "Updates"],
    pv: "Live",
  },
];

const Arrow = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <path d="M4 12L12 4M5.5 4H12v6.5" />
  </svg>
);

// List rows fade up as they enter view. Only opacity + transform.
const FADE_UP = [0.22, 1, 0.36, 1]; // soft ease-out

// The fade-up lives on a wrapper, not on the row itself, so it never fights
// the row's own hover classes (opacity dim, title nudge, preview card).
function ServiceRow({ x, i, active, setActive, reduce }) {
  const flip = i % 2 === 1;

  return (
    <li className="border-b border-[#F4F4F1]/15">
      {/* Fade up as each row scrolls into view (plays once per row). */}
      <motion.div
        initial={{ opacity: 0, y: reduce ? 0 : 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: reduce ? 0.3 : 0.8, ease: FADE_UP }}
      >
        <div
          onMouseEnter={() => setActive(i)}
          className={`group relative grid cursor-pointer items-center gap-6 py-12 transition-opacity duration-300 md:min-h-[270px] md:grid-cols-2 md:gap-12 md:py-16 ${
            active !== null && active !== i ? "opacity-30" : "opacity-100"
          }`}
        >
          {/* title */}
          <div
            className={`transition-transform duration-[400ms] ease-out ${
              flip
                ? "md:order-2 md:text-right md:group-hover:-translate-x-5"
                : "md:group-hover:translate-x-5"
            }`}
          >
            <span className="mb-4 block font-mono text-xs text-[#F4F4F1]/55">
              {String(i + 1).padStart(2, "0")}
            </span>
            <b className="block text-[clamp(2.1rem,4.6vw,3.75rem)] font-medium leading-none tracking-[-0.035em]">
              {x.t}
            </b>
            <small className="mt-3 block text-sm text-[#F4F4F1]/55">
              {x.s}
            </small>
          </div>

          {/* description */}
          <div
            className={`flex flex-col gap-4 ${
              flip ? "md:order-1 md:items-end md:text-right" : ""
            }`}
          >
            <p className="max-w-[34ch] text-base leading-normal text-[#F4F4F1]/55">
              {x.d}
            </p>
            <div
              className={`flex flex-wrap gap-1.5 ${flip ? "md:justify-end" : ""}`}
            >
              {x.c.map((c) => (
                <span
                  key={c}
                  className="rounded-full border border-[#F4F4F1]/15 px-3 py-1 text-xs"
                >
                  {c}
                </span>
              ))}
            </div>
            <span className="mt-1.5 grid size-[52px] place-items-center rounded-full border border-[#F4F4F1]/15 transition-colors duration-300 group-hover:border-[#F4F4F1] group-hover:bg-[#F4F4F1] group-hover:text-[#0B0B0B]">
              <Arrow />
            </span>
          </div>

          {/* hover preview */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute top-1/2 -mt-[59px] hidden h-[118px] w-[170px] translate-y-6 rounded-2xl bg-[#F4F4F1] p-3 text-[11px] text-[#0B0B0B] opacity-0 transition duration-500 ease-[cubic-bezier(.2,.9,.3,1.2)] group-hover:translate-y-0 group-hover:opacity-100 md:block ${
              flip
                ? "right-[36%] group-hover:rotate-[5deg]"
                : "left-[36%] group-hover:-rotate-[5deg]"
            }`}
          >
            <span className="absolute -right-2 -top-2 grid size-12 scale-0 place-items-center rounded-full border-[3px] border-[#F4F4F1] bg-[#0B0B0B] text-[11px] font-semibold text-[#F4F4F1] transition delay-100 duration-300 group-hover:scale-100">
              View
            </span>
            {x.c.slice(0, 2).map((c) => (
              <span
                key={c}
                className="mr-1 mt-1 inline-block rounded-md border border-[#0B0B0B]/30 px-2 py-1"
              >
                {c}
              </span>
            ))}
            <em className="absolute bottom-3 left-3 not-italic opacity-60">
              {x.pv}
            </em>
          </div>
        </div>
      </motion.div>
    </li>
  );
}

function Process() {
  const [active, setActive] = useState(null);
  const reduce = useReducedMotion();

  return (
    // overflow-x-clip hides the sideways offset without creating a scroll
    // container (overflow-hidden would break sticky elements elsewhere).
    <section className="overflow-x-clip bg-[#0B0B0B] py-10 text-[#F4F4F1] md:py-16">
      <div className="site-container">
        <div className="mb-12 grid grid-cols-1 items-start gap-8 md:mb-16 md:grid-cols-2 md:items-center md:gap-12">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: reduce ? 0 : 0.7, ease: "easeOut" }}
          >
            <h2 className="text-xs pl-1 font-light uppercase leading-none tracking-[0.16em] text-[#F4F4F1]/50 md:text-sm">
              <HeaderTagline theme="dark">
                <TextScramble>How We Help</TextScramble>
              </HeaderTagline>
            </h2>
            <p className="mt-3 max-w-[18ch] text-[clamp(2.4rem,5.5vw,5.5rem)] leading-[0.9]">
              <span className="font-normal">
                <TextScramble>From strategy to launch.</TextScramble>
              </span>
            </p>
          </motion.div>
          <motion.p
            initial={reduce ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{
              duration: reduce ? 0 : 0.7,
              delay: reduce ? 0 : 0.08,
              ease: "easeOut",
            }}
            className="max-w-[40ch] text-sm leading-relaxed text-[#F4F4F1]/70 md:justify-self-end md:text-base"
          >
            Strategy, experience, brand and engineering work together—from the
            first product decisions through launch and ongoing support.
          </motion.p>
        </div>
        <ul
          className="border-t border-[#F4F4F1]/15"
          onMouseLeave={() => setActive(null)}
        >
          {SERVICES.map((x, i) => (
            <ServiceRow
              key={x.t}
              x={x}
              i={i}
              active={active}
              setActive={setActive}
              reduce={reduce}
            />
          ))}
        </ul>
      </div>
    </section>
  );
}

export default Process;
