import { useRef, useState } from "react";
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
import HeaderTagline from "../../shared/HeaderTagline";

const gridProjects = projects.filter((p) => p.featured).slice(0, 3);
const MotionDiv = motion.div;

// Scroll-linked, in both directions: panels converge as the section comes
// into view and drift apart again as it leaves. Progress runs 0 -> 1 from
// "element's top meets the viewport bottom" to "element's bottom meets the
// viewport top". Gathered between IN and OUT, apart outside of them.
const IN = 0.3;
const OUT = 0.7;

// A light spring smooths wheel/trackpad jitter without making it feel laggy.
const SMOOTH = { stiffness: 140, damping: 28, mass: 0.4 };

// Width ratio of the open panel against the collapsed ones.
const OPEN_GROW = 2.6;

// Only opacity + transform are animated (no blur/filter), so it stays cheap
// over the large project images.
function useProgress(ref) {
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  return useSpring(scrollYProgress, SMOOTH);
}

// One panel of the accordion. Progress comes from the whole row so the three
// panels share a single scroll measurement, and each trails the one before it.
function FeaturedProject({
  project,
  linkState,
  index,
  progress,
  reduce,
  active,
  onActivate,
}) {
  const lag = index * 0.04;
  const inAt = IN + lag;
  const outAt = OUT - lag;

  const y = useTransform(progress, [0, inAt, outAt, 1], [90, 0, 0, -60]);
  const opacity = useTransform(progress, [0, inAt, outAt, 1], [0, 1, 1, 0]);

  return (
    <MotionDiv
      className="relative w-full will-change-transform transition-[flex-grow] duration-700 ease-[cubic-bezier(0.2,0.7,0.1,1)] md:h-full md:min-w-0 md:basis-0"
      style={
        reduce
          ? { flexGrow: active ? OPEN_GROW : 1 }
          : { y, opacity, flexGrow: active ? OPEN_GROW : 1 }
      }
    >
      <EditorialProjectCard
        project={project}
        linkState={linkState}
        variant="result"
        active={active}
        onActivate={onActivate}
      />
      <span className="sr-only">
        Project {index + 1} of {gridProjects.length}
      </span>
    </MotionDiv>
  );
}

function FeaturedWork() {
  const reduce = useReducedMotion();

  // The first panel is open by default; hovering or focusing another opens
  // that one, and leaving the row returns to the first.
  const [activeIndex, setActiveIndex] = useState(0);

  const rowRef = useRef(null);
  const rowP = useProgress(rowRef);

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
          <h2 className="text-xs text-[#F4F4F1]/75 font-light uppercase leading-none tracking-[0.16em] md:text-sm">
            <HeaderTagline theme="dark">
              <TextScramble>Selected Work</TextScramble>
            </HeaderTagline>
          </h2>
          <p className="mt-3 text-[clamp(2.4rem,5.5vw,5.5rem)] leading-[0.9]">
            <span className="font-normal">
              <TextScramble>Work built end to end.</TextScramble>
            </span>
          </p>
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
          <p className="text-sm leading-relaxed text-white/85 md:text-base">
            Every project lists what we handled, from strategy to launch.
          </p>
        </MotionDiv>
      </div>

      {gridProjects.length > 0 && (
        <div
          ref={rowRef}
          className="site-container relative flex flex-col gap-5 pb-8 md:h-[min(78vh,36rem)] md:flex-row md:gap-3 md:pb-12 md:box-content"
          onMouseLeave={() => setActiveIndex(0)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) setActiveIndex(0);
          }}
        >
          {gridProjects.map((project, index) => (
            <FeaturedProject
              key={project.id}
              project={project}
              index={index}
              progress={rowP}
              reduce={reduce}
              active={activeIndex === index}
              onActivate={() => setActiveIndex(index)}
              linkState={{ from: "/", hash: "#featured" }}
            />
          ))}
        </div>
      )}

      <MotionDiv
        ref={ctaRef}
        className="flex justify-center"
        style={reduce ? undefined : { y: ctaY, opacity: ctaOpacity }}
      >
        <Link
          to="/work"
          className="inline-flex items-center rounded-full border border-white/45 px-5 py-2 text-base tracking-wide text-white transition-colors hover:border-white hover:bg-white/[0.08] md:text-lg"
        >
          See our work →
        </Link>
      </MotionDiv>
    </section>
  );
}

export default FeaturedWork;
