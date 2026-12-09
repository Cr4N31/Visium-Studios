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
  return (
    <button
      type="button"
      onMouseEnter={() => onActive(name)}
      onFocus={() => onActive(name)}
      className={`transition-colors duration-300 ${
        active === name ? "text-white" : "text-white/45 hover:text-white"
      }`}
    >
      {name}
    </button>
  );
}

function StudioHeader() {
  const [active, setActive] = useState(null);
  const svc = (name) => (
    <ServiceWord name={name} active={active} onActive={setActive} />
  );

  return (
    <header className="relative isolate overflow-hidden px-[var(--content-gutter)] pb-24 pt-28 md:pb-40 md:pt-44">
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
          as="h1"
          page
          className="max-w-[1250px] text-[clamp(2rem,8vw,5rem)] font-normal leading-[1.05] sm:text-[clamp(2.5rem,7vw,5rem)] md:text-[clamp(3rem,5vw,5rem)] md:leading-[1.08]"
        >
          Visiūm is a multidisciplinary studio. We work across strategy,
          identity, digital and motion so every expression of a brand feels like
          it belongs to the same ambition.
        </ScrubText>
      </div>

      {/* Centered services line with hover captions */}
      <div className="mx-auto mt-32 max-w-2xl text-center md:mt-52">
        <ScrubText
          as="p"
          className="text-2xl leading-snug tracking-[-0.03em] md:text-4xl"
        >
          We bring clarity to ambition through {svc("strategy")}, give it form
          through {svc("identity")} and {svc("digital")}, and make it move
          through {svc("motion")}.
        </ScrubText>
        <p
          aria-live="polite"
          className="mt-6 min-h-[3rem] text-sm text-white/50 md:text-base"
        >
          {SERVICES[active] ?? DEFAULT_CAPTION}
        </p>
      </div>

      {/* How we work */}
      <div className="mx-auto mt-32 max-w-[1600px] md:mt-52">
        <ScrubText
          as="p"
          className="max-w-md text-xl leading-snug tracking-[-0.03em] md:text-2xl"
        >
          We work closely, think across disciplines and stay involved from the
          first question to the final detail. The result is more than a set of
          assets: it is a visual system built to move a business forward.
        </ScrubText>
      </div>
    </header>
  );
}

export default StudioHeader;
