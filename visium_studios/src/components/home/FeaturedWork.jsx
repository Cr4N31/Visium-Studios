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
const MotionDiv = motion.div;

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
    <MotionDiv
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
    </MotionDiv>
  );
}

function FeaturedWork() {
  const reduce = useReducedMotion();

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
      <div className="site-container grid min-h-[17rem] grid-cols-1 items-center gap-8 py-10 md:min-h-[24rem] md:grid-cols-2 md:gap-12 md:py-12">
        <MotionDiv
          initial={reduce ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: reduce ? 0 : 0.7, ease: "easeOut" }}
        >
          <h2 className="text-xs text-[#F4F4F1]/50 font-light uppercase leading-none tracking-[-0.085em] md:text-sm">
            <TextScramble>Our Work</TextScramble>
          </h2>
          <h3 className="mt-3 text-[clamp(2.4rem,5.5vw,5.5rem)] leading-[0.9] tracking-[-0.06em]">
            <TextScramble>
              Work shaped <br /> by clear direction.
            </TextScramble>
          </h3>
        </MotionDiv>
        <MotionDiv
          initial={reduce ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{
            duration: reduce ? 0 : 0.7,
            delay: reduce ? 0 : 0.08,
            ease: "easeOut",
          }}
          className="max-w-[35rem] md:justify-self-end"
        >
          <p className="text-sm leading-relaxed text-white/75 md:text-base">
            Explore selected brand and digital projects, shaped by strategy,
            creative expertise and coordinated execution.
          </p>
        </MotionDiv>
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

      <MotionDiv
        ref={ctaRef}
        className="mt-24 flex justify-center md:mt-32"
        style={reduce ? undefined : { y: ctaY, opacity: ctaOpacity }}
      >
        <Link
          to="/work"
          className="inline-flex items-center rounded-full border border-white/20 px-5 py-2 text-base tracking-wide text-white transition-colors hover:border-white/40 hover:bg-white/[0.06] md:text-lg"
        >
          View all work →
        </Link>
      </MotionDiv>
    </section>
  );
}

export default FeaturedWork;
