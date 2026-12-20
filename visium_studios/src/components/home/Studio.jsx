import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  cubicBezier,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { studioIntro, director } from "../../data/studio";
import team from "../../data/team"; // adjust to your path
import { useMagnetic, useMorphPointer } from "../../shared/useCtaPointer";

/*
  Studio section: light card on the black page.

  Desktop: the section is 170vh tall and pins. The card starts small, scales to
  full screen, the headline lines slide up, then all the portraits pop in on a
  strict grid. The reveal plays once and stays; it only hides again if you
  scroll back to the top.
  Mobile: no pinning (nothing can be clipped on short phones). The same
  reveal runs as the section scrolls into view.

  Hover or focus a discipline to lift the people who work in it. To power that,
  add `disciplines: ["strategy", "brand"]` (keys from DISCIPLINES) to each
  entry in data/team. The director matches every discipline. The "+N more"
  tile lights up when the chosen discipline has people who are not shown.

  The font is inherited, so Suisse comes from the site's own font setup.
*/

// ---- Copy: edit here ------------------------------------------------------
const HEADCOUNT = "12+"; // PLACEHOLDER: pending confirmation from the business
const BODY = `Visium is a studio of ${HEADCOUNT} people covering strategy, brand, design, development, motion and video. You brief one team, and we bring in the right people at each stage.`;
const TEAM_PATH = "/studio";
const STRIP_COUNT = 5; // team members shown after the director
const DISCIPLINES = [
  { key: "strategy", label: "Strategy" },
  { key: "brand", label: "Brand" },
  { key: "design", label: "Design" },
  { key: "development", label: "Development" },
  { key: "motion", label: "Motion" },
  { key: "video", label: "Video" },
];
// ---------------------------------------------------------------------------

const MotionLink = motion(Link);
// useTransform's `ease` needs a function, so build one with cubicBezier.
const EASE = cubicBezier(0.22, 1, 0.36, 1);

function useIsMobile() {
  // Read the breakpoint on first render so the scroll offsets never switch
  // after mount.
  const [mobile, setMobile] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(max-width: 767px)").matches,
  );
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return mobile;
}

function HeadlineLine({ text, revealed, index, reduce }) {
  return (
    <span className="-mx-[.2em] -mb-[.14em] -mt-[.06em] block overflow-hidden px-[.2em] pb-[.14em] pt-[.06em]">
      <motion.span
        className="block"
        initial={false}
        animate={{ y: reduce || revealed ? "0%" : "110%" }}
        transition={{
          duration: revealed ? 0.8 : 0.3,
          ease: EASE,
          delay: revealed ? index * 0.08 : 0,
        }}
      >
        {text}
      </motion.span>
    </span>
  );
}

// One-shot reveal: scroll only flips `revealed`, the animation itself is timed.
function Tile({ revealed, index, reduce, className = "", children }) {
  const shown = reduce || revealed;
  return (
    <motion.div
      initial={false}
      animate={{
        opacity: shown ? 1 : 0,
        y: shown ? 0 : 30,
        scale: shown ? 1 : 0.85,
      }}
      transition={{
        duration: shown ? 0.6 : 0.25,
        ease: EASE,
        delay: shown ? 0.25 + index * 0.07 : 0,
      }}
      className={`group relative min-w-0 ${className}`}
    >
      {children}
    </motion.div>
  );
}

function Chip({ name, role, show }) {
  return (
    <span
      className={`absolute bottom-1.5 left-1.5 hidden max-w-[calc(100%-12px)] rounded-md bg-[#0B0B0B] px-2 py-1 text-[11px] leading-tight text-[#F4F2ED] transition duration-300 md:block ${
        show
          ? "translate-y-0 opacity-100"
          : "translate-y-1 opacity-0 group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100"
      }`}
    >
      {name}
      <small className="block text-[9.5px] opacity-65">{role}</small>
    </span>
  );
}

function Studio() {
  const morph = useMorphPointer();
  const magnetic = useMagnetic();
  const moreMorph = useMorphPointer();
  const moreMagnetic = useMagnetic();

  const sectionRef = useRef(null);
  const reduce = useReducedMotion();
  const mobile = useIsMobile();
  const [active, setActive] = useState(null);

  // Desktop: pinned, progress over the 300vh section.
  // Mobile: progress as the section top travels from bottom to top of screen.
  const { scrollYProgress: p } = useScroll({
    target: sectionRef,
    offset: mobile ? ["start end", "start start"] : ["start start", "end end"],
  });

  const grow = mobile ? 0.45 : 0.55;
  const s0 = mobile ? 0.9 : 0.62;
  const scale = useTransform(p, [0, grow], [s0, 1], { ease: EASE });
  const radius = useTransform(p, [0, grow], [28 / s0, 0], { ease: EASE });

  // Every step finishes by p = 0.95, so the reveal is complete exactly when the
  // pin releases and the section then scrolls away like any other.
  // The reveal is latched: it plays once when the card is nearly full size and
  // stays put while you keep scrolling or scroll away. It only resets when you
  // scroll back to the top of the section.
  const [revealed, setRevealed] = useState(false);
  const on = mobile ? 0.3 : 0.4;
  const off = mobile ? 0.05 : 0.1;
  const latch = (v) => {
    if (v >= on) setRevealed(true);
    else if (v <= off) setRevealed(false);
  };
  useMotionValueEvent(p, "change", latch);
  useEffect(() => latch(p.get()), [mobile]); // eslint-disable-line react-hooks/exhaustive-deps

  const { primaryCta, secondaryCta } = studioIntro;

  const lead = director ?? team[0];
  const strip = team.slice(1, 1 + STRIP_COUNT);
  const hidden = team.slice(1 + STRIP_COUNT);
  const moreCount = hidden.length;

  const hasTag = (m, key) => m.disciplines?.includes(key);
  const hit = (m) => !!active && hasTag(m, active);
  const leadHit = !!active;
  const stripHasActive = strip.some((m) => hasTag(m, active));
  const moreHit =
    !!active && (hidden.some((m) => hasTag(m, active)) || !stripHasActive);

  const dim = (isHit) =>
    active && !isHit ? "opacity-30 grayscale" : "opacity-100";

  const tileLink =
    "relative block aspect-[4/5] overflow-hidden rounded-[2cqw] bg-[#F4F2ED] transition duration-300 group-hover:-translate-y-1.5 group-focus-within:-translate-y-1.5 md:rounded-[.9cqw]";

  const tileFor = (m, i, isHit) => (
    <Tile key={m.name} revealed={revealed} index={i + 1} reduce={reduce}>
      <Link
        to={TEAM_PATH}
        className={`${tileLink} ${dim(isHit)} ${isHit ? "-translate-y-1.5" : ""}`}
      >
        <img
          src={encodeURI(m.image)}
          alt={m.name}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover object-top"
        />
        <Chip name={m.name} role={m.role} show={isHit} />
      </Link>
    </Tile>
  );

  return (
    <section
      ref={sectionRef}
      aria-label="Studio"
      data-header-theme="light"
      data-floating-cta-suppress
      className="relative bg-[#0B0B0B] pb-[12vh] md:h-[170vh] md:pb-0"
    >
      <div className="md:sticky md:top-0 md:grid md:h-svh md:place-items-center md:overflow-hidden">
        <motion.div
          style={{
            scale: reduce ? 1 : scale,
            borderRadius: reduce ? 0 : radius,
            transformOrigin: mobile ? "center top" : "center",
          }}
          className="@container min-h-svh w-full overflow-hidden bg-[#E7E5DF] text-[#0B0B0B] will-change-transform md:h-svh md:w-screen"
        >
          <div className="grid min-h-svh grid-cols-1 gap-y-[7cqw] p-[7cqw] md:h-full md:grid-cols-[4fr_8fr] md:gap-x-[3cqw] md:p-[5cqw]">
            {/* Left: intro, disciplines, CTAs */}
            <div className="flex min-w-0 flex-col justify-between gap-[4cqw]">
              <p className="max-w-[30ch] text-[15px] leading-[1.38] tracking-[-0.01em] md:text-[clamp(15px,1.45cqw,22px)]">
                {BODY}
              </p>

              <ul
                aria-label="Disciplines"
                className="flex flex-wrap gap-x-4 md:block"
              >
                {DISCIPLINES.map(({ key, label }) => (
                  <li key={key}>
                    <button
                      type="button"
                      onMouseEnter={() => setActive(key)}
                      onMouseLeave={() => setActive(null)}
                      onFocus={() => setActive(key)}
                      onBlur={() => setActive(null)}
                      onClick={() => setActive((a) => (a === key ? null : key))}
                      className={`block py-[.3em] text-[13px] transition duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B0B0B] md:text-[clamp(14px,1.25cqw,19px)] ${
                        active === key
                          ? "text-[#0B0B0B] md:translate-x-2"
                          : "text-[#6E6C66] hover:text-[#0B0B0B] md:hover:translate-x-2"
                      }`}
                    >
                      {label}
                    </button>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap gap-2.5">
                <MotionLink
                  to={primaryCta.to}
                  data-blob
                  style={{ x: magnetic.x, y: magnetic.y }}
                  onPointerEnter={morph.onPointerEnter}
                  onPointerMove={(e) => {
                    morph.onPointerMove(e);
                    magnetic.onPointerMove(e);
                  }}
                  onPointerLeave={(e) => {
                    morph.onPointerLeave(e);
                    magnetic.onPointerLeave(e);
                  }}
                  className="hero-cta group relative isolate flex h-10 items-center gap-2.5 overflow-hidden rounded-full bg-[#0B0B0B] pl-[18px] pr-2 text-[13px] text-[#F4F2ED]"
                >
                  <motion.span
                    aria-hidden="true"
                    className="cta-morph"
                    style={{
                      left: morph.left,
                      top: morph.top,
                      scale: morph.scale,
                    }}
                  />
                  <span className="relative z-[1]">{primaryCta.label}</span>
                  <span
                    aria-hidden="true"
                    className="relative z-[1] flex size-[26px] items-center justify-center rounded-full bg-[#F4F2ED] text-[#0B0B0B]"
                  >
                    →
                  </span>
                </MotionLink>
                <Link
                  to={secondaryCta.to}
                  className="hidden h-10 items-center rounded-full px-[18px] text-[13px] ring-1 ring-[#0B0B0B]/25 transition hover:bg-[#0B0B0B]/5 md:flex"
                >
                  {secondaryCta.label}
                </Link>
              </div>
            </div>

            {/* Right: headline + structured portrait grid */}
            <div className="grid min-w-0 grid-cols-4 content-end gap-[2cqw] md:grid-cols-6 md:gap-[1.2cqw]">
              <h2
                aria-label="One studio."
                className="col-span-full mb-[2cqw] self-end whitespace-nowrap text-[23cqw] font-light leading-[.92] tracking-[-0.045em] md:col-span-4 md:mb-[.8cqw] md:text-[11cqw]"
              >
                <HeadlineLine
                  text="One"
                  revealed={revealed}
                  index={0}
                  reduce={reduce}
                />
                <HeadlineLine
                  text="studio."
                  revealed={revealed}
                  index={1}
                  reduce={reduce}
                />
              </h2>

              {/* Director: 2x2 on mobile, fills the headline row on desktop */}
              <Tile
                revealed={revealed}
                index={0}
                reduce={reduce}
                className="col-span-2 row-span-2 h-full md:col-start-5 md:row-span-1 md:row-start-1"
              >
                <Link
                  to={TEAM_PATH}
                  className={`${tileLink} ${dim(leadHit)} h-full !aspect-auto ${leadHit ? "-translate-y-1.5" : ""}`}
                >
                  <img
                    src={encodeURI(lead.image)}
                    alt={lead.alt ?? lead.name}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover object-top"
                  />
                  <Chip name={lead.name} role={lead.role} show={leadHit} />
                </Link>
              </Tile>

              {strip.map((m, i) => tileFor(m, i, hit(m)))}

              {/* "+N more": one tile on desktop, fills the last row on mobile */}
              <Tile
                revealed={revealed}
                index={STRIP_COUNT + 1}
                reduce={reduce}
                className="col-span-3 md:col-span-1"
              >
                <MotionLink
                  to={TEAM_PATH}
                  data-blob
                  style={{ x: moreMagnetic.x, y: moreMagnetic.y }}
                  onPointerEnter={moreMorph.onPointerEnter}
                  onPointerMove={(e) => {
                    moreMorph.onPointerMove(e);
                    moreMagnetic.onPointerMove(e);
                  }}
                  onPointerLeave={(e) => {
                    moreMorph.onPointerLeave(e);
                    moreMagnetic.onPointerLeave(e);
                  }}
                  className={`hero-cta isolate relative flex h-full flex-row items-end justify-between overflow-hidden rounded-[2cqw] bg-[#0B0B0B] p-[4cqw] text-[#F4F2ED] transition duration-300 group-hover:-translate-y-1.5 md:aspect-[4/5] md:flex-col md:items-stretch md:justify-between md:rounded-[.9cqw] md:p-[1cqw] ${
                    active && !moreHit ? "opacity-30" : ""
                  } ${moreHit ? "-translate-y-1.5" : ""}`}
                >
                  <motion.span
                    aria-hidden="true"
                    className="cta-morph"
                    style={{
                      left: moreMorph.left,
                      top: moreMorph.top,
                      scale: moreMorph.scale,
                    }}
                  />
                  <span className="relative z-[1] text-[9cqw] font-light leading-[.9] tracking-[-0.03em] md:text-[3.4cqw]">
                    +{moreCount}
                    <br className="hidden md:inline" /> more
                  </span>
                  <span className="relative z-[1] max-w-[8ch] text-right text-[11px] opacity-70 md:max-w-none md:text-left md:text-[clamp(10px,.85cqw,13px)]">
                    Meet the full studio
                  </span>
                </MotionLink>
              </Tile>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export default Studio;
