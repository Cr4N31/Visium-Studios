import { useEffect } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { motion as Motion, useReducedMotion } from "framer-motion";
import { capabilities } from "../data/capabilitiesPage";
import MagneticBlobLink from "../shared/MagneticBlobLink";

const ease = [0.22, 1, 0.36, 1];

const CAL_URL = "https://cal.com/jacekayode/30min";

const CTA_CLASS =
  "inline-flex items-center rounded-full border border-[#0B0B0B] bg-[#0B0B0B] px-6 py-3 text-sm font-semibold text-[#F4F4F1] transition-colors hover:bg-transparent hover:text-[#0B0B0B]";

// Old slugs keep working and land on the new pages.
const LEGACY_SLUGS = {
  brand: "strategy-identity",
  digital: "design",
  product: "design",
  development: "websites-apps",
  motion: "motion-3d-video",
};

// Long-form copy, keyed by section id (or block id for Design's two blocks).
// Sections without an entry (Photo & Content, Social & Growth) simply skip
// this part of the page. The short paragraph shown in the hero comes from
// `what` in the data file.
const capabilityStories = {
  "strategy-identity": {
    lead: "What does a brand have to do once the business around it starts to change?",
    challenge:
      "As a business grows, its identity can stop reflecting its ambition. When imagery, type and tone change from one touchpoint to the next, the brand gets harder to recognize, and the team is left making disconnected decisions without a clear standard.",
    approach:
      "We start by finding what the business does differently, who it needs to reach and the position it wants to own. From there we define how marks, type, colour, imagery and art direction work together, as a guide for real decisions rather than a presentation.",
    outcome:
      "The result is a brand people can recognize and a team can use with confidence. A clear system brings consistency without making every expression look the same.",
    workIntro: "Look beyond the logo. The work covers four areas:",
    notes: {
      "Brand identity": "Logo, type, colour and imagery.",
      "Brand strategy": "Positioning and audience.",
      "Art direction": "Visual rules for every channel.",
    },
  },
  "web-digital": {
    lead: "What does a visitor need to understand in the first few seconds on your site?",
    challenge:
      "A visitor arrives with a question, often before they know much about the business. If the message is buried, the route through the site is confusing, or the design could belong to anyone, that first moment creates friction instead of understanding. A polished page alone cannot fix a confused experience.",
    approach:
      "We begin with what visitors need to understand and what the business needs the site to make possible. We shape the structure, content hierarchy and key journeys around those needs, then bring the brand's visual direction into the interface. Responsive behavior and interaction are part of the design, so the experience holds together beyond the first screen.",
    outcome:
      "The result is a website that explains the offer with less effort, gives the brand a distinctive and consistent home, and makes the next step easier to find.",
    workIntro:
      "The visual language carries from the first impression into structure, content and the small interactions that guide people through. The work covers:",
    notes: {},
  },
  "apps-products": {
    lead: "What keeps a product easy to use as it grows?",
    challenge:
      "As new features accumulate, familiar tasks can become buried beneath more choices and inconsistent patterns. People have to stop and work out where to go or what a control will do. Adding capability without improving the experience can make a product feel more powerful to its makers and less usable to the people who rely on it.",
    approach:
      "We follow the decisions users need to make, from the first step in a flow to the moments where they need feedback or a way to recover. We simplify paths that create unnecessary effort, make interface patterns behave consistently and build a design system that can support new features without reinventing the basics.",
    outcome:
      "The result is a product that is easier to learn and more predictable in everyday use, without losing the depth that makes it useful. Shared patterns give the team a stronger foundation as the product evolves.",
    workIntro:
      "The interface and its underlying patterns work as one: familiar enough for repeated use, clear enough to make complex tasks manageable. The work covers:",
    notes: {},
  },
  "motion-3d-video": {
    lead: "What should a brand's movement say about it?",
    challenge:
      "When motion is added as an effect after the design is finished, it can feel disconnected from the identity or distract from the message. A fast reveal, a slow transition and a looping graphic each set a different tone, and without a shared point of view those moments make the brand feel inconsistent.",
    approach:
      "We first decide what movement should communicate about the brand, then give it a rhythm through pacing, transitions and visual gestures. Those principles shape the whole range, from a subtle interface response to a campaign sequence, so each moment has a reason to move and belongs to the same visual world.",
    outcome:
      "The result is a brand with a distinct rhythm and a more memorable presence in motion. Movement draws attention to what matters and carries the story forward, without relying on spectacle.",
    workIntro:
      "The timing, transitions and gestures give movement a recognizable voice rather than treating it as decoration. The work covers:",
    notes: {},
  },
  "websites-apps": {
    lead: "What happens to a design on the way to a working product?",
    challenge:
      "A visual detail can be easy to approve in a static layout and difficult to preserve across screen sizes, browsers and real interactions. When development begins after design is considered finished, small compromises accumulate: the intended rhythm disappears, behavior feels bolted on and what ships no longer feels like the original idea.",
    approach:
      "We keep design and development connected from the start, considering how the experience responds, loads and behaves as it is shaped. We translate the visual direction into working interfaces, accounting for responsive layouts and interaction in the build itself.",
    outcome:
      "The result is a responsive, working experience that preserves the character of the design in real use. The details are not lost at handoff; they become part of the finished product.",
    workIntro:
      "The visual direction is carried into the browser, where responsive layouts and interaction become part of the design. The work covers:",
    notes: {},
  },
};

// encodeURI handles spaces in file names like "A - P1.png"
const Media = ({ src, alt = "", className = "" }) => (
  <img
    src={encodeURI(src)}
    alt={alt}
    loading="lazy"
    decoding="async"
    draggable={false}
    className={`h-full w-full object-cover ${className}`}
  />
);

// Small detail image: fades in after the lead, then drifts slowly.
// The outer div takes the hover shift; the inner Motion div takes the drift.
function Detail({
  src,
  className,
  hoverClass,
  duration,
  direction,
  delay,
  reduce,
}) {
  return (
    <div
      aria-hidden="true"
      className={`absolute transition-[translate] duration-[900ms] ease-out ${hoverClass} ${className}`}
    >
      <Motion.div
        className="h-full w-full overflow-hidden rounded-xl border-[5px] border-[#E8E8E3] shadow-[0_12px_30px_rgba(0,0,0,0.2)]"
        initial={reduce ? false : { opacity: 0 }}
        animate={reduce ? undefined : { opacity: 1, y: [0, 10 * direction, 0] }}
        transition={{
          opacity: { duration: 0.9, delay, ease },
          y: { duration, ease: "easeInOut", repeat: Infinity },
        }}
      >
        <Media src={src} />
      </Motion.div>
    </div>
  );
}

function HeroVisual({ item, reduce }) {
  const [lead, detailA, detailB] = item.slctdWrk;

  return (
    <Motion.div
      className="group rounded-[1.5rem] bg-[#E8E8E3] p-4 md:rounded-[2rem] md:p-8"
      initial={reduce ? false : { opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.9, ease }}
    >
      <div className="relative mb-[6%] aspect-[16/11]">
        <div className="absolute inset-0 overflow-hidden rounded-xl rounded-tr-[3.5rem] md:rounded-tr-[5rem]">
          <Media
            src={lead}
            alt={`${item.title} selected work`}
            className="transition-transform duration-[900ms] ease-out group-hover:scale-[1.04]"
          />
        </div>
        {detailA && (
          <Detail
            src={detailA}
            className="-bottom-[8%] -left-[4%] aspect-[4/5] w-[30%]"
            hoverClass="group-hover:-translate-x-1.5 group-hover:translate-y-1.5"
            duration={9}
            direction={-1}
            delay={0.5}
            reduce={reduce}
          />
        )}
        {detailB && (
          <Detail
            src={detailB}
            className="-right-[3%] bottom-[14%] aspect-square w-[22%]"
            hoverClass="group-hover:translate-x-1.5 group-hover:-translate-y-1"
            duration={11}
            direction={1}
            delay={0.7}
            reduce={reduce}
          />
        )}
      </div>
    </Motion.div>
  );
}

function CapabilityDetail() {
  const reduce = useReducedMotion();
  const { slug } = useParams();
  const item = capabilities.find((capability) => capability.id === slug);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (LEGACY_SLUGS[slug]) {
    return <Navigate to={`/capabilities/${LEGACY_SLUGS[slug]}`} replace />;
  }
  if (!item) return <Navigate to="/capabilities" replace />;

  const index = capabilities.indexOf(item);
  const others = capabilities.filter((capability) => capability.id !== item.id);
  const hasWork = item.slctdWrk.length > 0;

  // Design has two sub-blocks; every other section is a single block.
  const blocks = item.blocks
    ? item.blocks
    : [{ id: item.id, title: null, does: item.does }];
  const storyBlocks = blocks.filter((block) => capabilityStories[block.id]);

  const bodyText = "text-[17px] leading-[1.65] text-[#0B0B0B]/70";
  const metaLabel =
    "font-mono text-[11px] uppercase tracking-[0.14em] text-[#0B0B0B]/50";

  return (
    <main
      data-header-theme="light"
      data-cursor-theme="light"
      className="bg-[#F4F4F1] text-[#0B0B0B]"
    >
      {/* Hero: text left, visual right (text only when there is no work yet) */}
      <header
        className={`grid items-center gap-12 px-[var(--content-gutter)] pb-20 pt-32 md:gap-16 md:pb-28 md:pt-40 ${
          hasWork ? "md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]" : ""
        }`}
      >
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#0B0B0B]/55">
            0{index + 1} / Capability
          </p>
          <p className="mt-4 font-mono text-[clamp(2.6rem,6.4vw,5.6rem)] font-normal leading-[0.95]">
            {item.title}
          </p>
          <p className="mt-6 max-w-[30ch] text-[clamp(1.3rem,2.4vw,2rem)] leading-[1.15] tracking-[-0.03em] text-[#0B0B0B]/80">
            {item.statement}
          </p>
          <p className="mt-5 max-w-[46ch] text-base text-[#0B0B0B]/60">
            {item.what}
          </p>
          <ul className="mt-6 flex flex-wrap gap-2">
            {item.does.map((tag) => (
              <li
                key={tag}
                className="rounded-full border border-[#0B0B0B]/20 px-3.5 py-1.5 text-xs text-[#0B0B0B]/80"
              >
                {tag}
              </li>
            ))}
          </ul>
          {item.definition && (
            <p className="mt-6 max-w-[46ch] text-sm leading-[1.6] text-[#0B0B0B]/60">
              <b className="font-medium text-[#0B0B0B]">
                {item.definition.term}
              </b>{" "}
              {item.definition.text}
            </p>
          )}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <MagneticBlobLink
              href={CAL_URL}
              target="_blank"
              rel="noreferrer"
              data-blob
              className={CTA_CLASS}
            >
              Book a free call →
            </MagneticBlobLink>
            {hasWork && (
              <a
                href="#work"
                className="inline-flex items-center rounded-full border border-[#0B0B0B]/25 px-6 py-3 text-sm text-[#0B0B0B]/75 transition-colors hover:border-[#0B0B0B] hover:text-[#0B0B0B]"
              >
                See the work
              </a>
            )}
          </div>
        </div>

        {hasWork && <HeroVisual item={item} reduce={reduce} />}
      </header>

      {/* Reading column: one block per story (two for Design) */}
      {storyBlocks.length > 0 && (
        <section className="border-t border-[#0B0B0B]/12 px-[var(--content-gutter)] py-20 md:py-28">
          <div className="max-w-[640px] md:ml-[clamp(0px,16vw,240px)]">
            {storyBlocks.map((block, blockIndex) => {
              const story = capabilityStories[block.id];
              return (
                <div key={block.id} className={blockIndex > 0 ? "mt-20" : ""}>
                  {block.title && (
                    <p className={`mb-8 ${metaLabel}`}>{block.title}</p>
                  )}
                  <p className="mb-[1.35em] text-[17px] leading-[1.65] text-[#0B0B0B]">
                    {story.lead}
                  </p>
                  <p className={`mb-[1.35em] ${bodyText}`}>{story.challenge}</p>
                  <p className={`mb-[1.35em] ${bodyText}`}>{story.approach}</p>
                  <p className={`mb-[1.35em] ${bodyText}`}>{story.outcome}</p>
                  <p className={`mb-[1.35em] ${bodyText}`}>{story.workIntro}</p>
                  <ul className="mt-6">
                    {block.does.map((service) => (
                      <li key={service} className={`py-[7px] ${bodyText}`}>
                        <b className="font-medium text-[#0B0B0B]">{service}.</b>
                        {story.notes?.[service]
                          ? ` ${story.notes[service]}`
                          : null}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Selected work */}
      {hasWork && (
        <section
          id="work"
          className="scroll-mt-24 border-t border-[#0B0B0B]/12 px-[var(--content-gutter)] py-20 md:py-28"
        >
          <p className={`mb-8 ${metaLabel}`}>Selected work / {item.label}</p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:gap-5">
            {item.slctdWrk.map((src, imageIndex) => (
              <div
                key={`${src}-${imageIndex}`}
                className="group aspect-[4/3] overflow-hidden rounded-xl"
              >
                <Media
                  src={src}
                  alt={`${item.title} selected work ${imageIndex + 1}`}
                  className="transition-transform duration-[900ms] ease-out group-hover:scale-[1.03]"
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Other capabilities */}
      <section className="border-t border-[#0B0B0B]/12 px-[var(--content-gutter)] py-16 md:py-20">
        <p className={`mb-6 ${metaLabel}`}>Other capabilities</p>
        <ul className="flex flex-wrap gap-2.5">
          {others.map((capability) => (
            <li key={capability.id}>
              <Link
                to={`/capabilities/${capability.id}`}
                className="inline-flex rounded-full border border-[#0B0B0B]/25 px-5 py-2.5 text-sm text-[#0B0B0B]/75 transition-colors hover:border-[#0B0B0B] hover:text-[#0B0B0B]"
              >
                0{capabilities.indexOf(capability) + 1} {capability.title}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Closing CTA */}
      <section className="flex flex-col items-start gap-8 border-t border-[#0B0B0B]/12 px-[var(--content-gutter)] py-20 md:flex-row md:items-center md:justify-between md:py-28">
        <p className="max-w-[20ch] text-[clamp(1.6rem,3.4vw,2.8rem)] leading-[1.08] tracking-[-0.04em]">
          Have a project that needs {item.needs}?
        </p>
        <div className="flex flex-col items-start gap-3">
          <MagneticBlobLink
            href={CAL_URL}
            target="_blank"
            rel="noreferrer"
            data-blob
            className={CTA_CLASS}
          >
            Book a free call →
          </MagneticBlobLink>
          <p className="text-sm text-[#0B0B0B]/55">
            We reply within one business day.
          </p>
        </div>
      </section>
    </main>
  );
}

export default CapabilityDetail;
