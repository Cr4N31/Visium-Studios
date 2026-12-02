import { createRef, useMemo } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import projects from "../../data/projects";
import EditorialProjectCard from "../work/EditorialProjectCard";
import TextScramble from "../../shared/TextScramble";
import useCover from "../motion/useCover";
import useTouch from "../motion/useTouch";

const MotionDiv = motion.div;

const gridProjects = projects.filter((p) => p.featured).slice(0, 3);

function FeaturedProject({ project, linkState, index, sectionRef, nextRef }) {
  const { scale, overlayOpacity, reduceMotion } = useCover(nextRef);
  const isTouch = useTouch();

  return (
    <div
      ref={sectionRef}
      className="sticky top-24 z-10 grid min-h-[calc(100svh-6rem)] items-center"
    >
      <MotionDiv
        className="relative"
        style={{
          scale: reduceMotion || isTouch ? 1 : scale,
          transformOrigin: "center bottom",
        }}
      >
        <EditorialProjectCard project={project} linkState={linkState} animateEntrance={false} />
        <MotionDiv
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 rounded-lg bg-[#0B0B0B]"
          style={{
            opacity: reduceMotion ? 0 : overlayOpacity,
          }}
        />
      </MotionDiv>
      <span className="sr-only">Project {index + 1} of {gridProjects.length}</span>
    </div>
  );
}

function FeaturedWork() {
  const sectionRefs = useMemo(
    () => Array.from({ length: gridProjects.length + 1 }, () => createRef()),
    [],
  );

  return (
    <section
      id="featured"
      className="bg-[#0B0B0B] text-white py-6 md:py-12"
    >
      <div className="site-container grid min-h-[20rem] grid-cols-1 items-center gap-8 py-12 md:min-h-[28rem] md:grid-cols-2 md:gap-12 md:py-16">
        <h2 className="flex flex-col text-[clamp(3rem,12vw,11rem)] font-normal uppercase leading-[0.72] tracking-[-0.085em]">
          <span>
            <TextScramble>Our</TextScramble>
          </span>
          <span className="ml-[0.2em] mt-[0.08em]">
            <TextScramble>Work</TextScramble>
          </span>
        </h2>
        <div className="max-w-[35rem] md:justify-self-end">
          <h3 className="text-[clamp(2rem,4vw,3.5rem)] leading-[0.98] tracking-[-0.055em]">
            Making brands better.
          </h3>
          <p className="mt-4 text-sm leading-relaxed text-white/75 md:text-base">
            Dive into our projects and the decisions that shaped them.
          </p>
        </div>
      </div>

      {gridProjects.length > 0 && (
        <div className="site-container relative mt-4 md:mt-6">
          {gridProjects.map((project, index) => (
            <FeaturedProject
              key={project.id}
              project={project}
              index={index}
              sectionRef={sectionRefs[index]}
              nextRef={sectionRefs[index + 1]}
              linkState={{ from: "/", hash: "#featured" }}
            />
          ))}
          <div ref={sectionRefs[gridProjects.length]} className="h-[100svh]" />
        </div>
      )}

      <div className="mt-24 flex justify-center md:mt-32">
        <Link
          to="/work"
          className="text-white text-lg md:text-xl tracking-wide border-b border-white/30 pb-1 hover:border-white transition-colors"
        >
          View all work →
        </Link>
      </div>
    </section>
  );
}

export default FeaturedWork;
