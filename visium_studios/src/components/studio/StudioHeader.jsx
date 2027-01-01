import { useState } from "react";
import { motion as Motion } from "framer-motion";
import ScrubText from "../../shared/ScrubText";

const SERVICES = {
  "Strategy & Identity":
    "Positioning, naming and direction that give the work a reason to exist.",
  Design: "Interfaces and systems that make that reason visible.",
  "Websites & Apps": "Builds that make it work.",
  "Motion, 3D & Video": "Film and animation that make it move.",
  "Photo & Content": "Images and words that give it a voice.",
  "Social & Growth": "Consistent presence that gets it seen.",
};
const DEFAULT_CAPTION = "Hover or tap a discipline to see what it covers.";

function ServiceWord({ name, active, onActive }) {
  const on = active === name;
  return (
    <button
      type="button"
      aria-expanded={on}
      aria-controls="studio-service-caption"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") onActive(name);
      }}
      onPointerLeave={(event) => {
        if (
          event.pointerType === "mouse" &&
          document.activeElement !== event.currentTarget
        )
          onActive(null);
      }}
      onFocus={() => onActive(name)}
      onClick={() => onActive(name)}
      onKeyDown={(event) => {
        if (event.key === "Escape") onActive(null);
      }}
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

function StudioHeader({ bookHref = "https://cal.com/jacekayode/30min" }) {
  const [active, setActive] = useState(null);

  return (
    <header
      data-floating-cta-suppress
      className="page-intro relative isolate overflow-hidden bg-[#0b0b0b] pb-24 md:pb-40"
    >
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

      <div className="site-container">
        {/* Opening statement, scrubs against page scroll because it is on screen at load */}
        <p className="page-intro-title max-w-[1250px]">
          Visiūm is a multidisciplinary creative and technology partner. From
          strategy and identity to websites, film, content and growth, shaped
          together so your brand holds its character wherever it appears.
        </p>

        {/* First booking prompt, right under the statement */}
        <div className="mt-12 flex flex-wrap items-center gap-x-9 gap-y-5 text-[15px] text-white/50 md:mt-16">
          <BookPill href={bookHref} />
        </div>
      </div>

      {/* Centered statement with hover captions */}
      <div className="mx-auto mt-20 max-w-2xl px-6 text-center sm:px-8 md:mt-52 md:px-0">
        <ScrubText
          as="p"
          className="text-2xl leading-snug tracking-[-0.03em] md:text-4xl"
        >
          Good ideas rarely die in the thinking. They get lost between the teams
          meant to carry them out. Here, it's one team, so the intent behind an
          idea survives all the way to what you launch.
        </ScrubText>

        <div
          className="mt-8 flex flex-wrap justify-center gap-x-5 gap-y-4"
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget))
              setActive(null);
          }}
        >
          {Object.keys(SERVICES).map((name) => (
            <ServiceWord
              key={name}
              name={name}
              active={active}
              onActive={setActive}
            />
          ))}
        </div>

        {/* Caption: discipline name above its description, fixed height so nothing jumps */}
        <div
          id="studio-service-caption"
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
