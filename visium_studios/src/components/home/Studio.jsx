import { useRef } from "react";
import { Link } from "react-router-dom";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { studioIntro, director } from "../../data/studio";
import team from "../../data/team"; // adjust to your path
import TextScramble from "../../shared/TextScramble";
import { useMagnetic, useMorphPointer } from "../../shared/useCtaPointer";
import HeaderTagline from "../../shared/HeaderTagline";

/*
  Studio section: plain flow layout, always black.

  - No pinning and no 100vh stage. The section is as tall as its content, with
    even spacing between blocks.
  - No light/dark inversion. The section is black from the moment it scrolls
    into view, so nothing waits on scroll progress.
  - The body scrub is driven by the body text's own position in the viewport.
    The CTAs are always visible.

  Order: header, body + CTAs beside the director portrait, then the rest of
  the team in one row.
*/

// ---- Copy: edit here ------------------------------------------------------
const TAGLINE = "Our Studio";
const HEADLINE = "One studio. Every discipline.";
const SUPPORT =
  "Strategists, designers, developers and filmmakers working as one team.";

// PLACEHOLDER: headcount is pending confirmation from the business.
// Update this one value and the body copy below follows.
const HEADCOUNT = "12+";

const BODY = `Visium is a studio of ${HEADCOUNT} people covering strategy, brand, design, development, motion and video. You brief one team, and we bring in the right people at each stage.`;

const TEAM_PATH = "/studio"; // where "Meet the full studio" goes
const STRIP_COUNT = 5; // members in the team row (after the director)
// ---------------------------------------------------------------------------

const DIM = [102, 102, 102];
const LIT = [244, 244, 240];

const WORDS = BODY.split(" ");
const MotionLink = motion(Link);

const mix = (progress) =>
  DIM.map((channel, i) => Math.round(channel + (LIT[i] - channel) * progress));

function Word({ text, scrub, reduce }) {
  const color = useTransform(scrub, (p) => `rgb(${mix(p).join(", ")})`);
  if (reduce) return <span>{text} </span>;
  return <motion.span style={{ color }}>{text} </motion.span>;
}

function Portrait({ member, className = "" }) {
  return (
    <div className={className}>
      <div className="relative aspect-[1/1.1] w-full overflow-hidden rounded-[14px] bg-[#1a1a1a]">
        <img
          src={encodeURI(member.image)}
          alt={member.name}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>
      <p className="mt-3 text-[15px] font-medium leading-tight">
        {member.name}
      </p>
      <p className="mt-1 text-[13px] leading-snug text-white/60">
        {member.role}
      </p>
    </div>
  );
}

function Studio() {
  // Each button gets its own pointer state, so hovering one never moves
  // or morphs the other.
  const morph = useMorphPointer();
  const magnetic = useMagnetic();
  const teamMorph = useMorphPointer();
  const teamMagnetic = useMagnetic();

  const textRef = useRef(null);
  const reduce = useReducedMotion();

  // Words light up as the body text travels up the screen.
  const { scrollYProgress: scrub } = useScroll({
    target: textRef,
    offset: ["start 0.85", "end 0.45"],
  });

  const { primaryCta, secondaryCta } = studioIntro;

  // The director is the featured portrait. Fall back to the first team entry
  // if `director` has no image.
  const lead = team[0];
  const leadImage = director?.image ?? lead.image;
  const leadName = director?.name ?? lead.name;
  const leadRole = director?.role ?? lead.role;
  const leadAlt = director?.alt ?? lead.name;

  const strip = team.slice(1, 1 + STRIP_COUNT);
  const moreCount = Math.max(0, team.length - 1 - STRIP_COUNT);

  return (
    <section
      aria-label="Studio"
      data-header-theme="dark"
      data-floating-cta-suppress
      className="relative bg-[#0B0B0B] pb-20 pt-28 text-[#F4F4F1] md:pb-28 md:pt-36"
    >
      <div className="site-container flex flex-col gap-10 md:gap-15">
        {/* Header: tagline, big headline, supporting text on the right */}
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between md:gap-[6vw]">
          <div>
            <h1 className="mb-4 pl-1 text-xs text-[#F4F4F1]/75 font-light uppercase leading-none md:text-sm">
              <HeaderTagline theme="dark">
                <TextScramble>{TAGLINE}</TextScramble>
              </HeaderTagline>
            </h1>
            <p className="max-w-[17ch] text-[clamp(2.2rem,8vw,3.9rem)] leading-[0.95] md:text-[clamp(2.4rem,4vw,4.4rem)]">
              <span className="font-normal">{HEADLINE}</span>
            </p>
          </div>
          <p className="max-w-[36ch] text-base leading-normal text-white/70 md:text-right md:text-xl">
            {SUPPORT}
          </p>
        </div>

        {/* Body + CTAs, beside the featured director portrait */}
        <div className="grid items-center gap-14 md:grid-cols-[1.1fr_0.9fr] md:gap-[6vw]">
          <div className="min-w-0">
            <p
              ref={textRef}
              className="max-w-[40ch] text-[clamp(1.4rem,5.6vw,1.9rem)] -mt-8 font-medium leading-[1.14] tracking-[-0.02em] md:text-[clamp(1.6rem,2.4vw,2.6rem)]"
            >
              {WORDS.map((word, i) => (
                <Word key={i} text={word} scrub={scrub} reduce={reduce} />
              ))}
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-6">
              <MotionLink
                to={primaryCta.to}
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
                className="hero-cta group relative isolate flex h-14 items-center gap-3.5 overflow-hidden rounded-full bg-[#F4F4F1] pl-7 pr-2 text-base font-medium text-[#0B0B0B]"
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
                  className="relative z-[1] flex size-10 items-center justify-center rounded-full bg-[#0B0B0B] text-[#F4F4F1]"
                >
                  →
                </span>
              </MotionLink>
              <Link
                to={secondaryCta.to}
                className="flex rounded-full border border-white/20 px-8 py-3.5 hover:bg-white/10 min-h-11 items-center gap-2 text-base"
              >
                {secondaryCta.label} <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>

          {/* Featured director portrait */}
          <figure className="w-full max-w-[15rem] md:ml-auto">
            <div className="relative aspect-[3/4] overflow-hidden rounded-[20px] bg-[#1a1a1a]">
              <img
                src={encodeURI(leadImage)}
                alt={leadAlt}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover"
              />
            </div>
            <figcaption className="mt-4">
              <p className="text-xl font-medium">{leadName}</p>
              <p className="mt-1 text-sm text-white/60">{leadRole}</p>
            </figcaption>
          </figure>
        </div>

        {/* The rest of the team, one even row. Scroller on mobile. */}
        <div>
          <div className="-mr-[var(--content-gutter,1rem)] flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 md:mr-0 md:grid md:grid-cols-6 md:gap-5 md:overflow-visible md:pb-0">
            {strip.map((member) => (
              <Portrait
                key={member.name}
                member={member}
                className="w-[58%] shrink-0 snap-start sm:w-[34%] md:w-auto"
              />
            ))}
            <MotionLink
              to={TEAM_PATH}
              data-blob
              style={{ x: teamMagnetic.x, y: teamMagnetic.y }}
              onPointerEnter={teamMorph.onPointerEnter}
              onPointerMove={(event) => {
                teamMorph.onPointerMove(event);
                teamMagnetic.onPointerMove(event);
              }}
              onPointerLeave={(event) => {
                teamMorph.onPointerLeave(event);
                teamMagnetic.onPointerLeave(event);
              }}
              className="hero-cta group relative isolate flex aspect-[1/1.1] w-[58%] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-[14px] bg-[#F4F4F1] p-4 text-[#0B0B0B] sm:w-[34%] md:w-full"
            >
              <motion.span
                aria-hidden="true"
                className="cta-morph"
                style={{
                  left: teamMorph.left,
                  top: teamMorph.top,
                  scale: teamMorph.scale,
                }}
              />
              <span className="relative z-[1] text-[clamp(2rem,3.4vw,3.2rem)] leading-[0.9] tracking-[-0.05em]">
                +{moreCount}
                <br />
                more
              </span>
              <span className="relative z-[1] text-[15px] font-medium">
                Meet the full studio →
              </span>
            </MotionLink>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Studio;
