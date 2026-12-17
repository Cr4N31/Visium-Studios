import { Link } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import CursorWarpField from "../../context/CursorWarpField";
import ProjectZoomLink from "../../context/ProjectZoomlink";
import MagneticBlobLink from "../../shared/MagneticBlobLink";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" } },
};

// Optional project fields used by the "result" variant (all safe to omit):
//   metric:      { value: "+38%", label: "online sales after relaunch", direction: "up" | "down" }
//                (the headline number: shown in the collapsed panel, result card and mobile card)
//   descriptor:  "Fintech onboarding, US"   (falls back to category)
//   cardTagline: short line for desktop cards (falls back to tagline, keep under ~60 chars)
//   overview:    mobile body copy, a string or an array of paragraphs (falls back to summary, then tagline)
//   quote:       { text, author, role }
//   result:      "Raised $2.4M and reached 85% engagement"
//
// Desktop (md+): full-bleed panel with hairline meta bar, outcome figure and
// the hover result card. Mobile: image on top, then title, copy, tags and a
// case study button on a solid card.
function ResultCard({ project, active, onActivate, linkState }) {
  const imageSrc = project.coverImage ?? project.thumbnail;
  const scope = (project.scope?.length ? project.scope : project.tags) ?? [];
  const descriptor = project.descriptor ?? project.category;
  const cardTagline = project.cardTagline ?? project.tagline;
  const metric = project.metric;
  const quote = project.quote;
  const trend = metric?.direction === "down" ? "↓" : "↑";
  const initials = quote?.author
    ?.split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const overview = []
    .concat(project.overview ?? project.summary ?? project.tagline ?? [])
    .filter(Boolean);

  const cardState = active
    ? "md:translate-y-0 md:opacity-100"
    : "md:translate-y-4 md:opacity-0";

  return (
    <Motion.div
      className="group h-full max-md:rounded-xl max-md:bg-[#F4F4F1] max-md:p-3"
      onMouseEnter={onActivate}
      onFocus={onActivate}
    >
      <ProjectZoomLink
        //to={`/work/${project.slug}`}
        to={"/work"}
        state={linkState}
        image={imageSrc}
        alt={project.title}
        className="relative block aspect-[16/10] overflow-hidden rounded-lg bg-white/5 md:aspect-auto md:h-full"
      >
        <div className="absolute inset-0 overflow-hidden rounded-lg">
          <CursorWarpField intensity={26} className="block h-full w-full">
            <img
              src={imageSrc}
              alt=""
              className={`h-full w-full object-cover transition-transform duration-[1200ms] ease-out ${
                active ? "md:scale-105" : ""
              }`}
            />
          </CursorWarpField>
        </div>

        {/* Desktop-only overlays. `contents` keeps the absolute children
            positioned against the link while hiding them all on mobile. */}
        <div className="hidden md:contents">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-2/5 bg-gradient-to-b from-black/60 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-black/90 via-black/55 to-transparent"
          />

          <div className="pointer-events-none absolute inset-x-5 top-5 border-t border-white/55 pt-2.5 text-white">
            <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-[0.12em]">
              <span className="truncate pr-3">{project.title}</span>
              <span>{project.year}</span>
            </div>
            {descriptor && (
              <p className="mt-2 text-xs leading-snug text-white/90">
                {descriptor}
              </p>
            )}
          </div>

          <div
            className={`pointer-events-none absolute inset-x-5 bottom-6 text-white transition-opacity duration-300 ${
              active ? "opacity-0" : "opacity-100"
            }`}
          >
            {metric?.value ? (
              <>
                <p className="flex items-baseline gap-2 text-[clamp(2rem,3.6vw,3.5rem)] leading-none tracking-[-0.045em]">
                  <span
                    aria-hidden="true"
                    className="text-[0.5em] text-white/70"
                  >
                    {trend}
                  </span>
                  {metric.value}
                </p>
                {metric.label && (
                  <p className="mt-2 text-[10px] uppercase leading-snug tracking-[0.12em] text-white/85">
                    {metric.label}
                  </p>
                )}
              </>
            ) : (
              <p className="line-clamp-4 max-w-[24ch] text-balance text-[clamp(1.125rem,1.7vw,1.5rem)] leading-[1.08] tracking-[-0.035em] drop-shadow-md">
                {cardTagline ?? project.title}
              </p>
            )}
          </div>

          <div
            className={`pointer-events-none absolute bottom-5 left-5 w-[min(21.5rem,calc(100%-2.5rem))] rounded-xl bg-white p-5 text-[#0B0B0B] shadow-[0_24px_48px_rgba(0,0,0,0.35)] transition-[opacity,transform] duration-500 ease-out md:delay-150 ${cardState}`}
          >
            <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#555]">
              Result view
            </p>
            <p className="mt-3 text-2xl font-medium leading-tight tracking-[-0.03em]">
              {project.title}
            </p>
            {cardTagline && (
              <p className="mt-1 line-clamp-2 text-sm leading-snug text-[#444]">
                {cardTagline}
              </p>
            )}

            {scope.length > 0 && (
              <div className="mt-3.5 flex flex-wrap gap-1.5">
                {scope.slice(0, 4).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-black/25 px-3 py-1 text-xs leading-none text-[#222]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {metric?.value ? (
              <>
                <div className="mt-3.5 flex items-center gap-3 rounded-md bg-[#E7EDF2] px-3 py-2.5">
                  <p className="flex items-baseline gap-1.5 text-[1.75rem] leading-none tracking-[-0.045em]">
                    <span aria-hidden="true" className="text-sm text-[#555]">
                      {trend}
                    </span>
                    {metric.value}
                  </p>
                  {metric.label && (
                    <p className="text-xs leading-snug text-[#333]">
                      {metric.label}
                    </p>
                  )}
                </div>
                {project.result && (
                  <p className="mt-2 line-clamp-2 text-[13px] leading-snug text-[#444]">
                    {project.result}
                  </p>
                )}
              </>
            ) : (
              <p className="mt-3.5 inline-flex items-center gap-2 rounded-md bg-[#E7EDF2] px-3 py-1.5 text-[13px] font-medium leading-snug">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#0B0B0B]"
                />
                {project.result || "Project result pending"}
              </p>
            )}

            {quote?.text && (
              <div className="mt-4">
                <p className="text-[15px] leading-snug tracking-[-0.01em] text-[#1a1a1a]">
                  “{quote.text}”
                </p>
                <div className="mt-3 flex items-center gap-2.5 text-xs text-[#444]">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0B0B0B] text-[10px] font-semibold text-[#F4F4F1]">
                    {initials}
                  </span>
                  <span>
                    {quote.author}
                    {quote.role ? `, ${quote.role}` : ""}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </ProjectZoomLink>

      {/* Mobile body: title, copy, tags, button */}
      <div className="px-2 pb-2 pt-5 text-[#0B0B0B] md:hidden">
        <h3 className="text-xl font-semibold leading-tight tracking-[-0.02em]">
          {project.title}
        </h3>

        {metric?.value && (
          <div className="mt-4 flex items-center gap-4 border-y border-[#0B0B0B]/15 py-3.5">
            <p className="flex shrink-0 items-baseline gap-1.5 text-[2.25rem] leading-none tracking-[-0.05em]">
              <span aria-hidden="true" className="text-lg text-[#0B0B0B]/50">
                {trend}
              </span>
              {metric.value}
            </p>
            {metric.label && (
              <p className="text-[11px] uppercase leading-snug tracking-[0.1em] text-[#0B0B0B]/70">
                {metric.label}
              </p>
            )}
          </div>
        )}

        <div className="mt-4 space-y-3.5 text-sm leading-relaxed text-[#0B0B0B]/75">
          {overview.map((para, i) => (
            <p key={i}>{para}</p>
          ))}
          {project.result && <p>{project.result}</p>}
        </div>

        {scope.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-2">
            {scope.map((tag) => (
              <li
                key={tag}
                className="rounded border border-[#0B0B0B]/25 px-2.5 py-1.5 text-[10px] font-medium uppercase leading-none tracking-[0.08em] text-[#0B0B0B]"
              >
                {tag}
              </li>
            ))}
          </ul>
        )}

        <MagneticBlobLink
          //to={`/work/${project.slug}`}
          to={"/work"}
          state={linkState}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#0B0B0B] py-3.5 text-sm font-semibold text-[#F4F4F1] transition-colors hover:bg-black active:bg-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B0B0B]"
        >
          See case study <span aria-hidden="true">→</span>
        </MagneticBlobLink>
      </div>
    </Motion.div>
  );
}

function EditorialProjectCard({
  project,
  linkState,
  animateEntrance = true,
  desktopAspect = "md:aspect-[5/2]",
  variant = "editorial",
  active = false,
  onActivate,
}) {
  if (variant === "result") {
    return (
      <ResultCard
        project={project}
        linkState={linkState}
        active={active}
        onActivate={onActivate}
      />
    );
  }

  const imageSrc = project.coverImage ?? project.thumbnail;
  const cardTagline = project.cardTagline ?? project.tagline;

  return (
    <Motion.div
      initial={animateEntrance ? "hidden" : false}
      whileInView={animateEntrance ? "show" : undefined}
      viewport={{ once: true, amount: 0.3 }}
      variants={fadeUp}
      className="group"
    >
      <div className="relative overflow-hidden rounded-lg">
        <ProjectZoomLink
          to={`/work/${project.slug}`}
          state={linkState}
          image={imageSrc}
          alt={project.title}
          className={`relative block aspect-[16/12] ${desktopAspect} overflow-hidden rounded-lg bg-white/5`}
        >
          <div className="absolute inset-0 overflow-hidden rounded-lg">
            <CursorWarpField intensity={26} className="block h-full w-full">
              <img
                src={imageSrc}
                alt=""
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
            </CursorWarpField>
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/65 via-black/15 to-black/55 opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100 max-md:opacity-100"
          />
          {/* Bottom-weighted scrim: text sits on a calm dark base */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-black/90 via-black/55 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100 max-md:opacity-100"
          />
          <div className="pointer-events-none absolute inset-x-4 top-4 flex items-center justify-between border-t border-white/45 pt-2 text-[9px] uppercase tracking-[0.12em] text-white opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100 max-md:opacity-100 sm:inset-x-6 sm:top-5">
            <span>{project.title}</span>
            <span>{project.year}</span>
          </div>
          <div className="pointer-events-none absolute inset-x-5 bottom-5 text-white opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100 max-md:opacity-100 sm:inset-x-8 sm:bottom-8 md:inset-x-10 md:bottom-10">
            <p className="line-clamp-3 max-w-[26ch] text-balance text-left text-[clamp(1.375rem,6vw,1.75rem)] leading-[1.04] tracking-[-0.035em] drop-shadow-md sm:text-[clamp(1.5rem,3vw,2.5rem)] md:line-clamp-none">
              {cardTagline || project.title}
            </p>
            {project.tags?.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5 md:mt-4 md:gap-2">
                {(project.scope?.length ? project.scope : project.tags)
                  .slice(0, 5)
                  .map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-white/75 bg-black/25 px-2.5 py-1 text-[9px] leading-none text-white backdrop-blur-sm max-sm:[&:nth-child(n+4)]:hidden sm:text-[10px]"
                    >
                      {tag}
                    </span>
                  ))}
              </div>
            )}
            <p className="mt-2.5 line-clamp-2 max-w-[40ch] text-xs leading-snug text-white/90">
              {project.result || "Project result pending"}
            </p>
          </div>
        </ProjectZoomLink>
      </div>
    </Motion.div>
  );
}

export default EditorialProjectCard;
