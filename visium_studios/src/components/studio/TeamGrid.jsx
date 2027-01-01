import { useEffect, useRef, useState } from "react";
import team from "../../data/team";
import ScrubText from "../../shared/ScrubText";

// Hover styles are limited to devices that can really hover, so a tap on a
// phone never leaves a bio stuck open. Full class strings are written out
// so Tailwind can detect them.
const BIO_REVEAL =
  "[@media(hover:hover)]:group-hover:translate-y-0 group-focus-visible:translate-y-0";
const IMG_REVEAL =
  "[@media(hover:hover)]:group-hover:scale-[1.04] group-focus-visible:scale-[1.04]";
const NAME_REVEAL =
  "[@media(hover:hover)]:group-hover:after:scale-x-100 group-focus-visible:after:scale-x-100";

function TeamGrid() {
  const listRef = useRef(null);
  const [openIndex, setOpenIndex] = useState(null);

  // Reveal each portrait as it enters the viewport or the mobile swipe row.
  useEffect(() => {
    const el = listRef.current;
    if (!el || !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("team-card-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    el.classList.add("team-grid-animate");
    Array.from(el.children).forEach((card) => io.observe(card));
    return () => {
      io.disconnect();
      el.classList.remove("team-grid-animate");
      Array.from(el.children).forEach((card) => card.classList.remove("team-card-visible"));
    };
  }, []);

  const toggle = (i) => setOpenIndex((cur) => (cur === i ? null : i));

  return (
    <section
      aria-labelledby="team-heading"
      className="bg-[#0b0b0b] pb-24 pt-24 md:pb-40 md:pt-40"
    >
      <h2 id="team-heading" className="sr-only">
        The team
      </h2>

      {/* Visible heading and intro, the sr-only h2 above is the accessible name */}
      <div
        aria-hidden="true"
        className="mb-10 flex flex-wrap items-end justify-between gap-6 px-[var(--content-gutter)] md:mb-14"
      >
        <ScrubText
          as="p"
          className="max-w-[12em] font-mono text-[clamp(1.5rem,3.2vw,2.75rem)] leading-[1.1] tracking-[-0.04em]"
        >
          The people behind the work.
        </ScrubText>
        <p className="max-w-[300px] text-base text-white/50 md:text-right">
          Sixteen specialists working with startups, scale-ups and established
          businesses, from first idea to launch and beyond.
        </p>
      </div>

      {/* Portrait with the name and role underneath. Grid on desktop, swipe row on mobile */}
      <ul
        ref={listRef}
        className="flex px-0 md:px-4 snap-x snap-mandatory gap-3 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden max-md:scroll-px-[var(--content-gutter)] max-md:px-[var(--content-gutter)] md:grid md:snap-none md:grid-cols-3 md:gap-x-4 md:gap-y-10 md:overflow-visible lg:grid-cols-4"
      >
        {team.map((member, i) => {
          const open = openIndex === i;
          return (
            <li
              key={member.name}
              tabIndex={0}
              onClick={() => toggle(i)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  toggle(i);
                } else if (e.key === "Escape") {
                  setOpenIndex(null);
                }
              }}
              className="team-card group w-[72vw] shrink-0 cursor-pointer snap-start outline-none sm:w-[46vw] md:w-auto md:shrink"
            >
              {/* Portrait tile: the bio slides up from the bottom edge */}
              <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-neutral-200 group-focus-visible:ring-2 group-focus-visible:ring-white group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-[#0b0b0b]">
                <img
                  src={member.image}
                  alt={member.name}
                  loading="lazy"
                  decoding="async"
                  className={`h-full w-full object-cover transition-transform duration-700 ease-out motion-reduce:transition-none ${IMG_REVEAL} ${
                    open ? "scale-[1.04]" : ""
                  }`}
                />

                {/* Always in the DOM so screen readers get it */}
                <p
                  className={`pointer-events-none absolute inset-x-2 bottom-2 rounded-xl bg-[#0b0b0b]/85 p-3.5 text-[13px] leading-snug text-white/85 backdrop-blur transition-transform duration-500 ease-out motion-reduce:transition-none ${BIO_REVEAL} ${
                    open ? "translate-y-0" : "translate-y-[calc(100%+0.75rem)]"
                  }`}
                >
                  {member.bio}
                </p>
              </div>

              <p className="mt-3.5 text-base font-medium leading-tight tracking-[-0.01em] text-white">
                <span
                  className={`relative inline-block after:absolute after:-bottom-0.5 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-white after:transition-transform after:duration-500 motion-reduce:after:transition-none ${NAME_REVEAL} ${
                    open ? "after:scale-x-100" : ""
                  }`}
                >
                  {member.name}
                </span>
              </p>
              <p className="mt-1 text-sm leading-tight text-white/50">
                {member.role}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default TeamGrid;
