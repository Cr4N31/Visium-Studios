import { motion as Motion } from "framer-motion";
import CursorWarpField from "../../context/CursorWarpField";
import ProjectZoomLink from "../../context/ProjectZoomlink";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" } },
};

function EditorialProjectCard({
  project,
  linkState,
  animateEntrance = true,
  desktopAspect = "md:aspect-[5/2]",
}) {
  const imageSrc = project.coverImage ?? project.thumbnail;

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
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/65 via-black/15 to-black/55 opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100" />
          <div className="pointer-events-none absolute inset-x-4 top-4 flex items-center justify-between border-t border-white/45 pt-2 text-[9px] uppercase tracking-[0.12em] text-white opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100 sm:inset-x-6 sm:top-5">
              <span>{project.title}</span>
              <span>{project.year}</span>
          </div>
          <div className="pointer-events-none absolute inset-x-5 bottom-5 text-white opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100 sm:inset-x-8 sm:bottom-8 md:inset-x-10 md:bottom-10">
            <p className="max-w-[25ch] text-left text-[clamp(1.25rem,3vw,2.75rem)] leading-[0.98] tracking-[-0.045em] drop-shadow-md">
              {project.tagline || project.title}
            </p>
            {project.tags?.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {(project.scope?.length ? project.scope : project.tags).slice(0, 5).map((tag) => (
                  <span key={tag} className="rounded-full border border-white/75 bg-black/15 px-2.5 py-1 text-[9px] leading-none text-white backdrop-blur-sm sm:text-[10px]">
                    {tag}
                  </span>
                ))}
              </div>
            )}
            <p className="mt-3 max-w-[45ch] text-xs leading-snug text-white/90">
              {project.result || "Project result pending"}
            </p>
          </div>
        </ProjectZoomLink>
      </div>
    </Motion.div>
  );
}

export default EditorialProjectCard;
