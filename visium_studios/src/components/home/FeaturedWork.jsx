import { useRef } from "react";
import { Link } from "react-router-dom";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import projects from "../../data/projects";
import EditorialProjectCard from "../work/EditorialProjectCard";
import TextScramble from "../../shared/TextScramble";

const gridProjects = projects.filter((p) => p.featured).slice(0, 3);

// Scroll-linked, in both directions: elements converge as the section comes
// into view and drift apart again as it leaves. Progress runs 0 -> 1 from
// "element's top meets the viewport bottom" to "element's bottom meets the
// viewport top". Gathered between IN and OUT, apart outside of them.
const IN = 0.32;
const OUT = 0.68;

// A light spring smooths wheel/trackpad jitter without making it feel laggy.
const SMOOTH = { stiffness: 140, damping: 28, mass: 0.4 };

// Only opacity + transform are animated (no blur/filter), so it stays cheap
// over the large project images.
function useProgress(ref) {
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  return useSpring(scrollYProgress, SMOOTH);
}

function FeaturedProject({ project, linkState, index, reduce }) {
  const ref = useRef(null);
  const p = useProgress(ref);

  // Right-hand cards trail slightly so the pair doesn't move as one block.
  const lag = (index % 2) * 0.05;
  const inAt = IN + lag;
  const outAt = OUT - lag;

  const y = useTransform(p, [0, inAt, outAt, 1], [90, 0, 0, -60]);
  const opacity = useTransform(p, [0, inAt, outAt, 1], [0, 1, 1, 0]);

  return (
    <motion.div
      ref={ref}
      className="relative mb-8 will-change-transform md:mb-12"
      style={reduce ? undefined : { y, opacity }}
    >
      <EditorialProjectCard
        project={project}
        linkState={linkState}
        animateEntrance={false}
        desktopAspect="md:aspect-[16/10]"
      />
      <span className="sr-only">
        Project {index + 1} of {gridProjects.length}
      </span>
    </motion.div>
  );
}

function FeaturedWork() {
  const reduce = useReducedMotion();

  const headerRef = useRef(null);
  const headerP = useProgress(headerRef);

  // vw units so the travel scales with the screen (phone and desktop alike).
  const leftX = useTransform(
    headerP,
    [0, IN, OUT, 1],
    ["-14vw", "0vw", "0vw", "-14vw"],
  );
  const rightX = useTransform(
    headerP,
    [0, IN, OUT, 1],
    ["14vw", "0vw", "0vw", "14vw"],
  );
  const headerOpacity = useTransform(headerP, [0, IN, OUT, 1], [0, 1, 1, 0]);

  const ctaRef = useRef(null);
  const ctaP = useProgress(ctaRef);
  const ctaY = useTransform(ctaP, [0, 0.4, 0.6, 1], [30, 0, 0, -20]);
  const ctaOpacity = useTransform(ctaP, [0, 0.4, 0.6, 1], [0, 1, 1, 0]);

  return (
    // overflow-x-clip hides the sideways offset without creating a scroll
    // container (overflow-hidden would break sticky elements).
    <section
      id="featured"
      className="overflow-x-clip bg-[#0B0B0B] py-6 text-white md:py-12"
    >
      <div
        ref={headerRef}
        className="site-container grid min-h-[20rem] grid-cols-1 items-center gap-8 py-12 md:min-h-[28rem] md:grid-cols-2 md:gap-12 md:py-16"
      >
        <motion.h2
          style={reduce ? undefined : { x: leftX, opacity: headerOpacity }}
          className="flex flex-col text-[clamp(3rem,12vw,11rem)] font-normal uppercase leading-[0.72] tracking-[-0.085em] will-change-transform"
        >
          <span>
            <TextScramble>Our</TextScramble>
          </span>
          <span className="ml-[0.2em] mt-[0.08em]">
            <TextScramble>Work</TextScramble>
          </span>
        </motion.h2>
        <motion.div
          style={reduce ? undefined : { x: rightX, opacity: headerOpacity }}
          className="max-w-[35rem] will-change-transform md:justify-self-end"
        >
          <h3 className="text-[clamp(2rem,4vw,3.5rem)] leading-[0.98] tracking-[-0.055em]">
            Work shaped by clear direction.
          </h3>
          <p className="mt-4 text-sm leading-relaxed text-white/75 md:text-base">
            Explore selected brand and digital projects, shaped by strategy,
            creative expertise and coordinated execution.
          </p>
        </motion.div>
      </div>

      {gridProjects.length > 0 && (
        <div className="site-container relative mt-4 grid grid-cols-1 gap-2 md:mt-6 md:grid-cols-2 md:gap-4">
          {gridProjects.map((project, index) => (
            <FeaturedProject
              key={project.id}
              project={project}
              index={index}
              reduce={reduce}
              linkState={{ from: "/", hash: "#featured" }}
            />
          ))}
        </div>
      )}

      <motion.div
        ref={ctaRef}
        className="mt-24 flex justify-center md:mt-32"
        style={reduce ? undefined : { y: ctaY, opacity: ctaOpacity }}
      >
        <Link
          to="/work"
          className="border-b border-white/30 pb-1 text-lg tracking-wide text-white transition-colors hover:border-white md:text-xl"
        >
          View all work →
        </Link>
      </motion.div>
    </section>
  );
}

export default FeaturedWork;
