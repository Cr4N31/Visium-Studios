import { useState } from "react";
import team from "../../data/team";

const teamImageSet = (src) => {
  const base = src
    .replace("/assets/team/", "/assets/team_optimized/")
    .replace(/\.png$/i, "");
  return `${encodeURI(`${base}.w320.jpg`)} 320w, ${encodeURI(`${base}.w640.jpg`)} 640w`;
};

function TeamGrid() {
  // Index of the member being hovered or focused, shared by the grid and the roster
  const [active, setActive] = useState(null);
  const dim = (i) => active !== null && active !== i;

  return (
    <section aria-labelledby="team-heading">
      <h2 id="team-heading" className="sr-only">
        The team
      </h2>

      {/* Edge to edge portraits, details appear on hover or focus */}
      <ul
        className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:grid md:snap-none md:grid-cols-3 md:overflow-visible lg:grid-cols-4"
        onMouseLeave={() => setActive(null)}
      >
        {team.map((member, i) => (
          <li
            key={member.name}
            tabIndex={0}
            onMouseEnter={() => setActive(i)}
            onFocus={() => setActive(i)}
            onBlur={() => setActive(null)}
            className={`relative aspect-[3/4] w-[72vw] shrink-0 snap-start overflow-hidden bg-neutral-200 outline-none transition-opacity duration-300 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white sm:w-[46vw] md:w-auto md:shrink ${
              dim(i) ? "md:opacity-35" : ""
            }`}
          >
            <img
              src={member.image}
              srcSet={teamImageSet(member.image)}
              sizes="(max-width: 640px) 72vw, (max-width: 768px) 46vw, (max-width: 1024px) 33vw, 25vw"
              alt={member.name}
              loading="lazy"
              decoding="async"
              className={`h-full w-full object-cover grayscale transition-transform duration-700 ${
                active === i ? "md:scale-105" : ""
              }`}
            />
            <div
              className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-4 transition-transform duration-300 max-md:translate-y-0 ${
                active === i ? "translate-y-0" : "translate-y-full"
              }`}
            >
              <p className="text-sm font-medium leading-tight">{member.name}</p>
              <p className="mt-1 text-[11px] text-white/70">{member.role}</p>
            </div>
          </li>
        ))}
      </ul>

      {/* Roster, hovering a name lights the matching portrait */}
      <div className="site-container py-24 md:py-40">
        <ul
          className="mx-auto grid max-w-2xl grid-cols-2 gap-x-6 gap-y-7 text-center md:grid-cols-3"
          onMouseLeave={() => setActive(null)}
        >
          {team.map((member, i) => (
            <li
              key={member.name}
              onMouseEnter={() => setActive(i)}
              className={`transition-opacity duration-300 ${
                dim(i) ? "opacity-30" : "opacity-100"
              }`}
            >
              <p className="text-xs font-medium">{member.name}</p>
              <p className="mt-0.5 text-[11px] text-white/50">{member.role}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default TeamGrid;
