import team from "../../data/team";
import ScrubText from "../../shared/ScrubText";

function TeamGrid() {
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
          A small, senior team working with scale-ups and established businesses,
          from first idea to launch.
        </p>
      </div>

      {/* Portraits with gaps between cards. Edge to edge on desktop, swipe row on mobile. Name tab is always visible, hover dims the other cards */}
      <ul className="flex snap-x snap-mandatory gap-3 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden max-md:scroll-px-[var(--content-gutter)] max-md:px-[var(--content-gutter)] md:grid md:snap-none md:grid-cols-3 md:gap-4 md:overflow-visible lg:grid-cols-4">
        {team.map((member, i) => (
          <li
            key={member.name}
            tabIndex={0}
            className="relative aspect-[3/4] w-[72vw] shrink-0 snap-start overflow-hidden rounded-2xl bg-neutral-200 outline-none transition-opacity duration-300 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white sm:w-[46vw] md:w-auto md:shrink "
          >
            <img
              src={member.image}
              alt={member.name}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-700 "
            />
            {/* Black tab, flush bottom left, with a curved top right corner */}
            <div className="absolute bottom-0 left-0 max-w-[80%] rounded-tr-[28px] bg-[#0b0b0b] pb-5 pl-5 pr-8 pt-4">
              <p className="text-sm font-medium leading-tight">{member.name}</p>
              <p className="mt-1 text-xs text-white/60">{member.role}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default TeamGrid;
