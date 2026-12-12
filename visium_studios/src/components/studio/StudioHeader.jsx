import { useState } from "react";
import { motion as Motion } from "framer-motion";
import ScrubText from "../../shared/ScrubText";

const SERVICES = {
  strategy:
    "Positioning, naming and direction that give the work a reason to exist.",
  identity: "Logos, type and systems that hold together on every surface.",
  digital: "Sites and products built to the same standard as the brand.",
  motion:
    "Motion and post production that carry the idea past the first frame.",
};
const DEFAULT_CAPTION = "Hover a word to see what it covers.";

function ServiceWord({ name, active, onActive }) {
  const on = active === name;
  return (
    <button
      type="button"
      onMouseEnter={() => onActive(name)}
      onFocus={() => onActive(name)}
      className={`underline decoration-dashed decoration-1 underline-offset-[6px] transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white ${
        on
          ? "text-white decoration-white"
          : "text-white/45 decoration-white/30 hover:text-white hover:decoration-white"
      }`}
    >
      {name}
    </button>
  );
}

function BookPill({ href }) {
  return (
    <a
      href={href}
      className="group inline-flex items-center gap-3.5 rounded-full bg-[#f4f4f0] py-1.5 pl-6 pr-1.5 text-[15px] font-normal text-[#0a0a0a] no-underline transition-[gap] duration-300 hover:gap-[18px] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#f4f4f0]"
    >
      Book a free call
      <span className="grid h-10 w-10 place-items-center rounded-full bg-[#0a0a0a] text-[#f4f4f0] transition-transform duration-300 group-hover:translate-x-[3px]">
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M3 8h10M9 4l4 4-4 4"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    </a>
  );
}

function StudioHeader({ bookHref = "/contact" }) {
  const [active, setActive] = useState(null);
  const svc = (name) => (
    <ServiceWord name={name} active={active} onActive={setActive} />
  );

  return (
    <header className="relative isolate overflow-hidden bg-[#0b0b0b] px-[var(--content-gutter)] pb-24 pt-28 md:pb-40 md:pt-44">
      <div
        className="pointer-events-none absolute inset-0 -z-10"
        aria-hidden="true"
      >
        <Motion.img
          src="/assets/logo/visiumSingleLogoBlack.png"
          alt=""
          className="absolute -right-28 top-28 w-[min(55vw,34rem)] opacity-[0.06] md:-right-20 md:top-16 md:w-[min(38vw,38rem)]"
          animate={{ y: [0, -14, 0], rotate: [10, 14, 10] }}
          transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      <div className="mx-auto max-w-[1600px]">
        {/* Opening statement, scrubs against page scroll because it is on screen at load */}
        <ScrubText
          as="p"
          page
          className="max-w-[1250px] text-[clamp(2rem,8vw,5rem)] font-normal leading-[1.05] sm:text-[clamp(2.5rem,7vw,5rem)] md:text-[clamp(3rem,5vw,5rem)] md:leading-[1.08]"
        >
          Visiūm is a multidisciplinary studio. We work across strategy,
          identity, digital and motion so every expression of a brand feels like
          it belongs to the same ambition.
        </ScrubText>

        {/* First booking prompt, right under the statement */}
        <div className="mt-12 flex flex-wrap items-center gap-x-9 gap-y-5 text-[15px] text-white/50 md:mt-16">
          <BookPill href={bookHref} />
          <span>
            <b className="font-normal text-white">Reply within a working day</b>
          </span>
        </div>
      </div>

      {/* Centered services line with hover captions */}
      <div className="mx-auto mt-32 max-w-2xl text-center md:mt-52">
        <ScrubText
          as="p"
          className="text-2xl leading-snug tracking-[-0.03em] md:text-4xl"
        >
          We bring clarity to ambition through {svc("strategy")}, give it form
          through {svc("identity")} and {svc("digital")}, and make it move
          through {svc("motion")}. We also work closely, think across
          disciplines and stay involved from the first question to the final
          detail. The result is more than a set of assets: it is a visual system
          built to move a business forward.
        </ScrubText>

        {/* Caption: discipline name above its description, fixed height so nothing jumps */}
        <div
          aria-live="polite"
          className="mx-auto mt-8 min-h-[4.5rem] max-w-md text-sm text-white/50 md:text-base"
        >
          {active ? (
            <>
              <span className="mb-1.5 block font-mono text-xs uppercase tracking-[0.12em] text-white">
                {active}
              </span>
              {SERVICES[active]}
            </>
          ) : (
            DEFAULT_CAPTION
          )}
        </div>
      </div>
    </header>
  );
}

export default StudioHeader;
