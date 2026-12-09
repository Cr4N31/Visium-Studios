import { useRef } from "react";
import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import { toolLogos } from "../data/toolLogos";

const IDLE_SPEED = 1 / 70; // standalone: one full loop of the row every 70s
const LINKED_IDLE_SPEED = 1 / 400; // linked to a progress value: only a faint drift
const PROGRESS_TRAVEL = 0.6; // fraction of one loop the row travels over the whole pinned scroll
const PER_SET = 16; // tiles in one loop, filled by cycling through the logos
const COPIES = 4; // loops laid end to end so the row never runs out on wide screens
const MotionDiv = motion.div;

// Fade the left and right edges out
const EDGE_MASK =
  "linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)";

const SET = Array.from(
  { length: PER_SET },
  (_, i) => toolLogos[i % toolLogos.length],
);

const wrap = (n) => ((n % 1) + 1) % 1;

function LogoMark({ logo }) {
  // Placeholder: no SVG yet, show the initials instead
  if (!logo.paths.length) {
    const initials = logo.name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .slice(0, 2);
    return (
      <span className="font-mono text-[calc(var(--tile)*0.26)] uppercase tracking-wide">
        {initials}
      </span>
    );
  }

  return (
    <svg
      viewBox={logo.viewBox}
      fill="currentColor"
      aria-hidden="true"
      className="block h-full w-full"
    >
      {logo.paths.map((p, i) => (
        <path key={i} d={p.d} fillRule={p.evenodd ? "evenodd" : undefined} />
      ))}
    </svg>
  );
}

// className: spacing around the row
// scrollFactor: standalone mode only, loops travelled per pixel scrolled
// progress: optional framer-motion value (0..1) from a parent. When given, the
//   row's position is a fixed ratio of that value, so it meshes with whatever
//   else reads the same value. Idle drift drops to a whisper.
function ToolsRing({
  className = "mt-12 md:mt-24",
  scrollFactor = 0,
  progress,
  themeProgress,
}) {
  const rootRef = useRef(null);
  const trackRef = useRef(null);
  const idle = useRef(0); // loops travelled by idle drift

  const inView = useInView(rootRef, { margin: "100px" });
  const reduce = useReducedMotion();
  const defaultThemeProgress = useMotionValue(0);
  const activeThemeProgress = themeProgress || defaultThemeProgress;
  const tileBackground = useTransform(
    activeThemeProgress,
    [0, 1],
    ["#141414", "#e9e9e6"],
  );
  const tileForeground = useTransform(
    activeThemeProgress,
    [0, 1],
    ["rgba(255,255,255,0.45)", "rgba(11,11,11,0.55)"],
  );
  const tileShadow = useTransform(
    activeThemeProgress,
    [0, 1],
    ["0 0 0 1px rgba(255,255,255,0.1)", "0 0 0 1px rgba(11,11,11,0.12)"],
  );

  // Written straight to the DOM, so moving never triggers a React render
  useAnimationFrame((_, delta) => {
    if (!inView || reduce || !trackRef.current) return;

    const speed = progress ? LINKED_IDLE_SPEED : IDLE_SPEED;
    idle.current = wrap(idle.current + speed * (delta / 1000));

    const driven = progress
      ? progress.get() * PROGRESS_TRAVEL
      : window.scrollY * scrollFactor;

    // One loop is 1/COPIES of the track, so the jump back is invisible
    const x = wrap(idle.current + driven) * (100 / COPIES);
    trackRef.current.style.transform = `translate3d(${-x}%,0,0)`;
  });

  return (
    <div
      ref={rootRef}
      role="img"
      aria-label={`Tools we use: ${toolLogos.map((l) => l.name).join(", ")}`}
      className={`relative ${className} select-none overflow-hidden py-4`}
      style={{
        maskImage: EDGE_MASK,
        WebkitMaskImage: EDGE_MASK,
        "--tile": "clamp(3.5rem, 5.8vw, 5.25rem)",
        "--gap": "clamp(0.75rem, 1.2vw, 1.1rem)",
      }}
    >
      <div
        ref={trackRef}
        className="flex w-max will-change-transform"
        style={{ transform: "translate3d(0,0,0)" }}
      >
        {Array.from({ length: COPIES }, (_, copy) =>
          SET.map((logo, i) => (
            <MotionDiv
              key={`${copy}-${i}`}
              aria-hidden="true"
              className="flex shrink-0 items-center justify-center rounded-[26%]"
              style={{
                width: "var(--tile)",
                height: "var(--tile)",
                marginRight: "var(--gap)",
                backgroundColor: tileBackground,
                color: tileForeground,
                boxShadow: tileShadow,
              }}
            >
              <div
                style={{
                  width: `${48 * logo.scale}%`,
                  height: `${48 * logo.scale}%`,
                }}
                className="flex items-center justify-center"
              >
                <LogoMark logo={logo} />
              </div>
            </MotionDiv>
          )),
        )}
      </div>
    </div>
  );
}

export default ToolsRing;
