import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import projects from "../../data/projects";
import EditorialProjectCard from "../work/EditorialProjectCard";
import TextScramble from "../../shared/TextScramble";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" } },
};

const gridProjects = projects.filter((p) => p.featured).slice(0, 4);

function FeaturedWork() {
  return (
    <section
      id="featured"
      className="bg-[#0B0B0B] text-white py-6 md:py-12"
      data-aos="fade-up"
    >
      <div className="site-container grid min-h-[20rem] grid-cols-1 items-center gap-8 py-12 md:min-h-[28rem] md:grid-cols-2 md:gap-12 md:py-16">
        <h2 className="flex flex-col text-[clamp(4.5rem,12vw,11rem)] font-normal uppercase leading-[0.72] tracking-[-0.085em]">
          <span><TextScramble>Our</TextScramble></span>
          <span className="ml-[0.2em] mt-[0.08em]"><TextScramble>Work</TextScramble></span>
        </h2>
        <div className="max-w-[35rem] md:justify-self-end">
          <h3 className="text-[clamp(2rem,4vw,3.5rem)] leading-[0.98] tracking-[-0.055em]">Making brands a damn site better.</h3>
          <p className="mt-4 text-sm leading-relaxed text-white/75 md:text-base">Dive into our projects and the decisions that shaped them.</p>
        </div>
      </div>

      {gridProjects.length > 0 && (
        <div className="site-container mt-4 flex flex-col gap-2 md:mt-6 md:gap-4">
          {gridProjects.map((project) => (
            <EditorialProjectCard
              key={project.id}
              project={project}
              linkState={{ from: "/", hash: "#featured" }}
            />
          ))}
        </div>
      )}

      <motion.div
        className="flex justify-center mt-24 md:mt-32"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.6 }}
        variants={fadeUp}
      >
        <Link
          to="/work"
          className="text-white text-lg md:text-xl tracking-wide border-b border-white/30 pb-1 hover:border-white transition-colors"
        >
          View all work →
        </Link>
      </motion.div>
    </section>
  );
}

export default FeaturedWork;
