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

  The director is featured alongside portraits of the full team.

  The font is inherited, so Suisse comes from the site's own font setup.
*/

// ---- Copy: edit here ------------------------------------------------------
const TAGLINE = "Our Studio";
// PLACEHOLDER: pending confirmation from the business
const BODY =
  "Strategists, designers, developers and motion and video artists, working from the same brief. You keep one conversation; we assemble the right people around it.";
const TEAM_PATH = "/studio";
// ---------------------------------------------------------------------------

const MotionLink = motion(Link);
const EASE = cubicBezier(0.22, 1, 0.36, 1);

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
  const stripRef = useRef(null);
  const [portraitCount, setPortraitCount] = useState(3);
  const reduce = useReducedMotion();
  useEffect(() => {
    const strip = stripRef.current;
    if (!strip) return;
    const measure = () => {
      const width = strip.clientWidth;
      const gap = parseFloat(getComputedStyle(strip).columnGap) || 0;
      const mobile = window.matchMedia("(max-width: 767px)").matches;
      const targetWidth = mobile ? 100 : Math.max(90, Math.min(160, width / 10));
      setPortraitCount(Math.max(1, Math.floor((width + gap) / (targetWidth + gap))));
    };
    const observer = new ResizeObserver(measure);
    observer.observe(strip);
    measure();
    return () => observer.disconnect();
  }, []);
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
        if (e.isIntersecting) setRevealed(true);
      },
      { threshold: [0] },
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
  const remainingTeam = team.filter((member) => member.name !== lead.name);
  const moreSpan = portraitCount >= 5 ? 2 : 1;
  const hasMore = remainingTeam.length > Math.max(1, portraitCount - moreSpan);
  const shown = remainingTeam.slice(0, hasMore ? Math.max(1, portraitCount - moreSpan) : portraitCount);
  const moreCount = remainingTeam.length - shown.length;

  const tileLink =
    "relative block aspect-[4/5] overflow-hidden rounded-xl bg-[#F4F2ED] transition duration-300 group-hover:-translate-y-1.5 group-focus-within:-translate-y-1.5 md:aspect-[3/4] md:rounded-[.9cqw]";

  return (
    <section
      aria-label="Studio"
      data-header-theme="light"
      data-floating-cta-suppress
      className="@container relative bg-[#E7E5DF] text-[#0B0B0B]"
    >
      <div className="grid grid-cols-1 gap-y-7 p-[5cqw] sm:p-[6cqw] md:grid-cols-[4fr_8fr] md:gap-x-[3cqw] md:gap-y-[2cqw] md:p-[4cqw]">
        {/* Left: intro, disciplines, CTAs */}
        <div className="flex min-w-0 flex-col items-start justify-start gap-6">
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
            <p className="max-w-[40ch] text-base leading-[1.45] tracking-[-0.01em] md:max-w-[30ch] md:text-[clamp(15px,1.45cqw,22px)]">
              <strong className="font-semibold">
                Sixteen people. One shared standard.
              </strong>{" "}
              {BODY}
            </p>
          </div>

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
              className="flex h-10 items-center rounded-full px-[18px] text-[13px] ring-1 ring-[#0B0B0B]/25 transition hover:bg-[#0B0B0B]/5"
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
          className="relative grid min-w-0 self-end grid-cols-4 items-end gap-3 md:grid-cols-6 md:gap-[1.2cqw]"
        >
          <h2
            aria-label="One Team."
            className="col-span-2 self-end whitespace-nowrap text-[15cqw] font-light leading-[.92] tracking-[-0.045em] md:col-span-4 md:text-[11cqw]"
          >
            <HeadlineLine
              text="One"
              revealed={revealed}
              index={0}
              reduce={reduce}
            />
            <HeadlineLine
              text="Team."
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
            className="col-span-2 aspect-[4/5] md:col-start-5 md:row-start-1 md:aspect-auto md:h-full"
          >
            <Link to={TEAM_PATH} className={`${tileLink} h-full !aspect-auto`}>
              <img
                src={encodeURI(lead.image)}
                alt={lead.alt ?? lead.name}
                loading="eager"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover object-top"
              />
              <Chip name={lead.name} role={lead.role} show={false} />
            </Link>
          </Tile>

        </div>

        <div
          ref={stripRef}
          className="grid gap-2.5 md:col-span-2 md:gap-[1.2cqw]"
          style={{ gridTemplateColumns: `repeat(${Math.max(1, shown.length + (moreCount ? moreSpan : 0))}, minmax(0, 1fr))` }}
        >
            {shown.map((m, i) => (
              <Tile
                key={m.name}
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
                  <Chip name={m.name} role={m.role} show={false} />
                </Link>
              </Tile>
            ))}

            {moreCount > 0 && (
              <Tile
                revealed={revealed}
                index={shown.length + 1}
                reduce={reduce}
                className={moreSpan === 2 ? "col-span-2" : "col-span-1"}
              >
                <MotionLink
                  to={TEAM_PATH}
                  data-blob
                  style={{ x: moreMagnetic.x, y: moreMagnetic.y }}
                  onPointerEnter={moreMorph.onPointerEnter}
                  onPointerMove={(event) => {
                    moreMorph.onPointerMove(event);
                    moreMagnetic.onPointerMove(event);
                  }}
                  onPointerLeave={(event) => {
                    moreMorph.onPointerLeave(event);
                    moreMagnetic.onPointerLeave(event);
                  }}
                  className="hero-cta relative isolate flex h-full min-h-full flex-col justify-between overflow-hidden rounded-xl bg-[#0B0B0B] p-3 text-[#F4F2ED] md:rounded-[.9cqw] md:p-[clamp(12px,1.5cqw,24px)]"
                >
                  <motion.span
                    aria-hidden="true"
                    className="cta-morph"
                    style={{ left: moreMorph.left, top: moreMorph.top, scale: moreMorph.scale }}
                  />
                  <span className="relative z-[1] text-[clamp(20px,5cqw,32px)] font-light leading-none tracking-[-0.04em] md:text-[clamp(28px,4cqw,64px)]">+{moreCount} more</span>
                  <span className="relative z-[1] text-[10px] leading-tight opacity-70 md:text-xs">Meet the full studio →</span>
                </MotionLink>
              </Tile>
            )}

        </div>
      </div>
    </section>
  );
}

export default Studio;

