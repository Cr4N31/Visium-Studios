import { useRef } from "react";
import { Link } from "react-router-dom";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { studioIntro, director } from "../../data/studio";
import team from "../../data/team"; // adjust to your path
import TextScramble from "../../shared/TextScramble";
import ToolsRing from "../../shared/ToolsRing"; // adjust to your path
import { useMagnetic, useMorphPointer } from "../../shared/useCtaPointer";

/*
  Studio section: plain flow layout, always black.

  - No pinning and no 100vh stage. The section is as tall as its content, with
    even spacing between blocks.
  - No light/dark inversion. The section is black from the moment it scrolls
    into view, so nothing waits on scroll progress.
  - The statement scrub is driven by the statement's own position in the
    viewport. The CTAs are always visible.

  Order: header, statement + CTAs beside the director portrait, the rest of
  the team in one row, then the tools ring.
*/

// ---- Copy: edit here ------------------------------------------------------
const TAGLINE = "Our Studio";
const HEADLINE = "Visual systems for founders who move fast.";
const SUPPORT =
  "A small, senior team working closely with early-stage tech founders, from first idea to launch.";
const TEAM_PATH = "/studio"; // where "Meet the full studio" goes
const STRIP_COUNT = 5; // members in the team row (after the director)
// ---------------------------------------------------------------------------

const DIM = [102, 102, 102];
const LIT = [244, 244, 240];

const WORDS = studioIntro.statement.split(" ");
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
  const morph = useMorphPointer();
  const magnetic = useMagnetic();
  const sectionRef = useRef(null);
  const textRef = useRef(null);
  const reduce = useReducedMotion();

  // Words light up as the statement travels up the screen.
  const { scrollYProgress: scrub } = useScroll({
    target: textRef,
    offset: ["start 0.85", "end 0.45"],
  });

  // Ring turns while the section passes through the viewport.
  const { scrollYProgress: sectionProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const ringProgress = useSpring(sectionProgress, {
    stiffness: 260,
    damping: 40,
    restDelta: 0.0005,
  });
  const darkTheme = useMotionValue(0); // the section never inverts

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
      ref={sectionRef}
      aria-label="Studio"
      data-header-theme="dark"
      data-floating-cta-suppress
      className="relative bg-[#0B0B0B] pb-20 pt-28 text-[#F4F4F1] md:pb-28 md:pt-36"
    >
      <div className="site-container flex flex-col gap-10 md:gap-15">
        {/* Header: tagline, big headline, supporting text on the right */}
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between md:gap-[6vw]">
          <div>
            <p className="mb-4 pl-1 text-xs font-light uppercase tracking-[-0.04em] text-white/50 md:text-[13px]">
              <TextScramble>{TAGLINE}</TextScramble>
            </p>
            <h2 className="max-w-[17ch] text-[clamp(2.2rem,8vw,3.9rem)] font-normal leading-[0.95] tracking-[-0.05em] md:text-[clamp(2.4rem,4vw,4.4rem)]">
              {HEADLINE}
            </h2>
          </div>
          <p className="max-w-[34ch] text-base leading-normal text-white/70 md:text-right md:text-xl">
            {SUPPORT}
          </p>
        </div>

        {/* Statement + CTAs, beside the featured director portrait */}
        <div className="grid items-center gap-14 md:grid-cols-[1.1fr_0.9fr] md:gap-[6vw]">
          <div className="min-w-0">
            <p
              ref={textRef}
              className="max-w-[34ch] text-[clamp(1.4rem,5.6vw,1.9rem)] font-medium leading-[1.14] tracking-[-0.02em] md:text-[clamp(1.6rem,2.4vw,2.6rem)]"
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
                className="flex min-h-11 items-center gap-2 text-base"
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
              className="hero-cta group relative isolate flex aspect-[1/1.1] w-[58%] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-[14px] bg-[#F4F4F1] p-4 text-[#0B0B0B] sm:w-[34%] md:w-full"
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

        {/* Tools */}
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.08em] text-white/60">
            (Tools) What we build with
          </p>
          <ToolsRing
            className="mt-4"
            height="clamp(6rem, 17vh, 10.5rem)"
            progress={reduce ? undefined : ringProgress}
            themeProgress={darkTheme}
          />
        </div>
      </div>
    </section>
  );
}

export default Studio;
