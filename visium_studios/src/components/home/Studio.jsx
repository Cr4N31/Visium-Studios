import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { cubicBezier, motion, useReducedMotion } from "framer-motion";
import { studioIntro, director } from "../../data/studio";
import team from "../../data/team"; // adjust to your path
import TextScramble from "../../shared/TextScramble";
import { useMagnetic, useMorphPointer } from "../../shared/useCtaPointer";
import HeaderTagline from "../../shared/HeaderTagline";

/*
  Studio section: a normal full-width light section. No pinning, no zoom.

  When it scrolls into view the headline and portraits play in once and stay.

  Click a discipline to filter: only the people tagged with it are shown, and
  that includes team members who are not in the default row. Click it again to
  go back. Everyone is tagged in data/team with
  `disciplines: ["strategy", "brand"]` (keys from DISCIPLINES). The director is
  always shown. The dark "+N more" tile counts whoever is not on screen.

  The font is inherited, so Suisse comes from the site's own font setup.
*/

// ---- Copy: edit here ------------------------------------------------------
const TAGLINE = "Our Studio";
const HEADCOUNT = "12+"; // PLACEHOLDER: pending confirmation from the business
const BODY = `Visiūm is a studio of ${HEADCOUNT} people covering strategy, brand, design, development, motion and video. You brief one team, and we bring in the right people at each stage.`;
const TEAM_PATH = "/studio";
const STRIP_COUNT = 5; // team members shown by default, after the director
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
const EASE = cubicBezier(0.22, 1, 0.36, 1);

// Full class strings so Tailwind can see them. Index = columns the "+N more"
// tile spans on mobile (it fills whatever is left of the last row).
const SPAN = ["", "col-span-1", "col-span-2", "col-span-3", "col-span-4"];
const ASPECT = [
  "",
  "aspect-[4/5]",
  "aspect-[5/3]",
  "aspect-[5/2]",
  "aspect-[7/2]",
];
// Mobile grid is 4 columns with the director in a 2x2 block, so 4 slots sit
// beside him and then rows of 4.
const moreSpan = (n) =>
  n >= 4 ? 4 - ((n - 4) % 4) : n === 1 ? 1 : Math.max(1, 4 - n);

function HeadlineLine({ text, revealed, index, reduce }) {
  return (
    <span className="-mx-[.2em] -mb-[.14em] -mt-[.06em] block overflow-hidden px-[.2em] pb-[.14em] pt-[.06em]">
      <motion.span
        className="block"
        initial={false}
        animate={{ y: reduce || revealed ? "0%" : "110%" }}
        transition={{
          duration: reduce ? 0 : 0.8,
          ease: EASE,
          delay: revealed ? index * 0.08 : 0,
        }}
      >
        {text}
      </motion.span>
    </span>
  );
}

// Plays in when `revealed` flips. During a filter switch the outgoing tiles
// fade in place (`out`), then the new set mounts and plays in. Nothing is
// repositioned, so nothing can fly across the grid.
function Tile({
  revealed,
  out = false,
  index,
  reduce,
  className = "",
  children,
}) {
  const shown = (reduce || revealed) && !out;
  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.85 }}
      animate={
        shown
          ? { opacity: 1, y: 0, scale: 1 }
          : out
            ? { opacity: 0, y: 0, scale: 0.96 }
            : { opacity: 0, y: 30, scale: 0.85 }
      }
      transition={
        out
          ? { duration: reduce ? 0 : 0.2, ease: EASE }
          : {
              duration: reduce ? 0 : 0.6,
              ease: EASE,
              delay: reduce ? 0 : 0.1 + index * 0.06,
            }
      }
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

  const stageRef = useRef(null); // the headline + portrait block
  const reduce = useReducedMotion();
  const [active, setActive] = useState(null); // the discipline clicked
  const [view, setView] = useState(null); // the discipline on screen
  const [out, setOut] = useState(false); // outgoing tiles fading
  const swap = useRef(null);

  const choose = (key) => {
    const next = active === key ? null : key;
    setActive(next);
    setOut(true);
    clearTimeout(swap.current);
    swap.current = setTimeout(
      () => {
        setView(next);
        setOut(false);
      },
      reduce ? 0 : 220,
    );
  };
  useEffect(() => () => clearTimeout(swap.current), []);

  // Warm the cache so tiles that join a filter never pop in half loaded.
  useEffect(() => {
    team.forEach((m) => {
      const img = new Image();
      img.src = encodeURI(m.image);
    });
  }, []);

  // Plays when the headline + portrait block is half on screen. It re-arms only
  // when the block leaves through the bottom (you scrolled back up above the
  // section), so it plays every time you scroll down to it. Leaving through
  // the top keeps it revealed, so coming back up from below never replays it.
  const [revealed, setRevealed] = useState(false);
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const arrive = new IntersectionObserver(
      ([e]) => {
        if (e.intersectionRatio >= 0.5) setRevealed(true);
      },
      { threshold: [0.5] },
    );
    const leave = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting && e.boundingClientRect.top > 0) {
          setRevealed(false);
        }
      },
      { threshold: [0] },
    );
    arrive.observe(el);
    leave.observe(el);
    return () => {
      arrive.disconnect();
      leave.disconnect();
    };
  }, []);

  const { primaryCta, secondaryCta } = studioIntro;

  const lead = director ?? team[0];
  const rest = team.slice(1);
  // Filtered: everyone with the tag, including people outside the default row.
  const shown = view
    ? rest.filter((m) => m.disciplines?.includes(view))
    : rest.slice(0, STRIP_COUNT);
  const moreCount = rest.length - shown.length;
  const span = moreSpan(shown.length);
  const narrow = span === 1;

  const tileLink =
    "relative block aspect-[4/5] overflow-hidden rounded-[2cqw] bg-[#F4F2ED] transition duration-300 group-hover:-translate-y-1.5 group-focus-within:-translate-y-1.5 md:rounded-[.9cqw]";

  return (
    <section
      aria-label="Studio"
      data-header-theme="light"
      data-floating-cta-suppress
      className="@container relative bg-[#E7E5DF] text-[#0B0B0B]"
    >
      <div className="grid min-h-svh grid-cols-1 gap-y-[7cqw] p-[7cqw] md:grid-cols-[4fr_8fr] md:gap-x-[3cqw] md:p-[5cqw]">
        {/* Left: intro, disciplines, CTAs */}
        <div className="flex min-w-0 flex-col justify-between gap-[4cqw]">
          <div>
            <h1 className="mb-4 pl-1 text-xs font-light uppercase leading-none text-[#0B0B0B]/75 md:text-sm">
              <HeaderTagline theme="light">
                {/* Mounted on reveal so the scramble plays as the section scrolls in */}
                {revealed || reduce ? (
                  <TextScramble>{TAGLINE}</TextScramble>
                ) : (
                  <span className="opacity-0">{TAGLINE}</span>
                )}
              </HeaderTagline>
            </h1>
            <p className="max-w-[30ch] text-[15px] leading-[1.38] tracking-[-0.01em] md:text-[clamp(15px,1.45cqw,22px)]">
              {BODY}
            </p>
          </div>

          <ul
            aria-label="Filter the team by discipline"
            className="flex flex-wrap gap-x-4 md:block"
          >
            {DISCIPLINES.map(({ key, label }) => (
              <li key={key}>
                <button
                  type="button"
                  aria-pressed={active === key}
                  onClick={() => choose(key)}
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
        {/* The rows are fixed to one tile height so the block never collapses
            or jumps while tiles swap (25cqw mobile, 10.83cqw desktop). */}
        <div
          ref={stageRef}
          className="relative grid min-w-0 self-end grid-cols-4 grid-rows-[auto_25cqw_25cqw_25cqw] content-end gap-[2cqw] md:grid-cols-6 md:grid-rows-[auto_10.83cqw] md:gap-[1.2cqw]"
        >
          <h2
            aria-label="One Studio."
            className="col-span-full mb-[2cqw] self-end whitespace-nowrap text-[23cqw] font-light leading-[.92] tracking-[-0.045em] md:col-span-4 md:mb-[.8cqw] md:text-[11cqw]"
          >
            <HeadlineLine
              text="One"
              revealed={revealed}
              index={0}
              reduce={reduce}
            />
            <HeadlineLine
              text="Studio."
              revealed={revealed}
              index={1}
              reduce={reduce}
            />
          </h2>

          {/* Director: always shown. 2x2 on mobile, fills the headline row on desktop */}
          <Tile
            revealed={revealed}
            index={0}
            reduce={reduce}
            className="col-span-2 row-span-2 h-full md:col-start-5 md:row-span-1 md:row-start-1"
          >
            <Link to={TEAM_PATH} className={`${tileLink} h-full !aspect-auto`}>
              <img
                src={encodeURI(lead.image)}
                alt={lead.alt ?? lead.name}
                loading="eager"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover object-top"
              />
              <Chip name={lead.name} role={lead.role} show={!!view} />
            </Link>
          </Tile>

          <>
            {shown.map((m, i) => (
              <Tile
                key={`${view}-${m.name}`}
                out={out}
                revealed={revealed}
                index={i + 1}
                reduce={reduce}
              >
                <Link to={TEAM_PATH} className={tileLink}>
                  <img
                    src={encodeURI(m.image)}
                    alt={m.name}
                    loading="eager"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover object-top"
                  />
                  <Chip name={m.name} role={m.role} show={!!view} />
                </Link>
              </Tile>
            ))}

            {moreCount > 0 && (
              <Tile
                key={`more-${view}`}
                out={out}
                revealed={revealed}
                index={shown.length + 1}
                reduce={reduce}
                className={`${SPAN[span]} md:col-span-1`}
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
                  className={`hero-cta isolate relative flex w-full overflow-hidden rounded-[2cqw] bg-[#0B0B0B] text-[#F4F2ED] transition duration-300 group-hover:-translate-y-1.5 ${ASPECT[span]} md:aspect-[4/5] md:flex-col md:items-stretch md:justify-between md:rounded-[.9cqw] md:p-[1cqw] ${
                    narrow
                      ? "flex-col justify-between p-[2.5cqw]"
                      : "flex-row items-end justify-between p-[4cqw]"
                  }`}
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
                  <span
                    className={`relative z-[1] font-light leading-[.9] tracking-[-0.03em] md:text-[3.4cqw] ${
                      narrow ? "text-[6cqw]" : "text-[9cqw]"
                    }`}
                  >
                    +{moreCount}
                    <br className="hidden md:inline" /> more
                  </span>
                  <span
                    className={`relative z-[1] max-w-[8ch] text-right text-[11px] opacity-70 md:block md:max-w-none md:text-left md:text-[clamp(10px,.85cqw,13px)] ${
                      narrow ? "hidden" : ""
                    }`}
                  >
                    Meet the full studio
                  </span>
                </MotionLink>
              </Tile>
            )}
          </>
        </div>
      </div>
    </section>
  );
}

export default Studio;
