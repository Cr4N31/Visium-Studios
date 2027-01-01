import { useEffect, useRef, useState } from "react";
import {
  motion as Motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import ScrubText from "../../shared/ScrubText";

// Screen rectangle inside room.webp, as percentages of the image
const SCREEN = { left: 34.04, top: 34.2, width: 31.8, height: 31.83 };
const ORIGIN_X = SCREEN.left + SCREEN.width / 2;
const ORIGIN_Y = SCREEN.top + SCREEN.height / 2;

// Scroll progress window (0 to 1) in which the zoom happens.
// Before ZOOM_START the video holds full screen, after ZOOM_END the room holds.
const ZOOM_START = 0.1;
const ZOOM_END = 0.75;

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

function StudioVideo({ reduceMotion }) {
  const ref = useRef(null);
  const video = useRef(null);
  const [near, setNear] = useState(false);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setNear(entry.isIntersecting);
    }, { rootMargin: "250px" });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const element = video.current;
    if (!element) return;
    if (near && !reduceMotion) element.play().catch(() => {});
    else element.pause();
  }, [near, reduceMotion]);
  return (
    <div ref={ref} className="relative h-full w-full overflow-hidden bg-[#0B0B0B]">
      <img src="/assets/video/studio-poster.webp" alt="" decoding="async"
        className="absolute inset-0 h-full w-full object-cover" />
      {near && !reduceMotion && (
        <video ref={video} muted loop playsInline preload="auto"
          aria-label="Visiūm motion work playing on the studio screen"
          onPlaying={() => setPlaying(true)}
          className={`absolute inset-0 h-full w-full object-cover ${playing ? "opacity-100" : "opacity-0"}`}>
          <source media="(max-width: 639px)" src="/assets/video/studio-mobile.mp4" type="video/mp4" />
          <source src="/assets/video/studio-desktop.mp4" type="video/mp4" />
        </video>
      )}
    </div>
  );
}

function StudioEnvironment() {
  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const [mobile, setMobile] = useState(() => window.matchMedia("(max-width: 639px)").matches);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 639px)");
    const update = () => setMobile(query.matches);
    query.addEventListener("change", update);
    update();
    return () => query.removeEventListener("change", update);
  }, []);
  const maxScale = useMotionValue(4);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });
  const progress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 28,
    mass: 0.4,
  });

  // Work out how far the room must scale so the screen rect covers the viewport
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const measure = () => {
      if (reduceMotion) {
        maxScale.set(1);
        return;
      }
      const needX =
        window.innerWidth / (stage.offsetWidth * (SCREEN.width / 100));
      const needY =
        window.innerHeight / (stage.offsetHeight * (SCREEN.height / 100));
      maxScale.set(Math.max(needX, needY) * 1.02);
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [maxScale, reduceMotion, mobile]);

  // Interpolate in log space so the zoom feels even from start to finish
  const scale = useTransform([progress, maxScale], ([p, m]) => {
    const t = clamp((p - ZOOM_START) / (ZOOM_END - ZOOM_START), 0, 1);
    const eased = t * t * (3 - 2 * t);
    return Math.exp(Math.log(m) * (1 - eased));
  });

  // Captions and labels only appear once the room is mostly revealed
  const uiOpacity = useTransform(progress, [0.6, 0.8], [0, 1]);

  if (mobile) {
    return (
      <section ref={trackRef} className="px-[var(--content-gutter)] py-12">
        <figure className="mx-auto max-w-lg">
          <div className="relative aspect-[3840/2143] overflow-hidden rounded-lg">
            <img src="/assets/video/room-mobile.webp" alt="A calm, considered creative workspace"
              loading="lazy" decoding="async" className="block h-full w-full object-fill" />
            <div className="absolute overflow-hidden" style={{
              left: `${SCREEN.left}%`, top: `${SCREEN.top}%`,
              width: `${SCREEN.width}%`, height: `${SCREEN.height}%`,
            }}>
              <StudioVideo reduceMotion={reduceMotion} />
            </div>
          </div>
          <figcaption className="mt-4 text-sm text-white/65">
              Good work comes from looking at the same problem from different angles.
          </figcaption>
        </figure>
        <div className="mx-auto max-w-lg py-16 text-center">
          <p className="text-2xl">Shaped around the work, not the org chart.</p>
          <p className="mt-6 text-sm leading-relaxed text-white/60">
            Every brief gets the people it calls for. They stay close from the first decision to the finished product, so nothing has to be explained twice.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section>
      {/* Tall track gives the scroll distance; the sticky child stays pinned */}
      <div ref={trackRef} className="relative h-[320vh]">
        {/* dvh on mobile so the pin tracks the browser toolbar */}
        <div className="sticky top-0 flex h-screen items-center justify-center overflow-hidden max-sm:h-dvh">
          <Motion.div
            style={{ opacity: uiOpacity }}
            className="absolute inset-x-0 top-0 z-20 flex items-end justify-between gap-6 px-[var(--content-gutter)] pt-6 max-sm:gap-3"
          >
            <p className="text-xs uppercase tracking-[0.2em] text-white/40 max-sm:text-[9px] max-sm:tracking-[0.12em]">
              A point of view, built together
            </p>
            <span className="text-[10px] uppercase tracking-[0.18em] text-white/30 max-sm:text-[9px] max-sm:tracking-[0.12em]">
              Visiūm / The studio
            </span>
          </Motion.div>

          {/* On mobile the room is twice the viewport wide and cropped at the
              sides, so the monitor ends up large enough to read */}
          <Motion.figure
            ref={stageRef}
            style={{
              scale,
              transformOrigin: `${ORIGIN_X}% ${ORIGIN_Y}%`,
            }}
            className="relative aspect-[3840/2143] w-[min(calc(100vw_-_4rem),1600px,calc((100vh_-_7rem)*1.7919))] shrink-0 overflow-hidden bg-white/5 max-sm:w-[200vw]"
          >
            <img
              src="/assets/img/room.webp"
              alt="A calm, considered creative workspace"
              loading="eager"
              decoding="async"
              fetchPriority="high"
              className="block h-full w-full object-fill"
            />

            <div
              className="absolute overflow-hidden bg-[#0B0B0B]"
              style={{
                left: `${SCREEN.left}%`,
                top: `${SCREEN.top}%`,
                width: `${SCREEN.width}%`,
                height: `${SCREEN.height}%`,
              }}
            >
              <StudioVideo reduceMotion={reduceMotion} />
              <Motion.span
                style={{ opacity: uiOpacity }}
                className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-1 pb-[2%] pt-[8%] text-[clamp(4px,0.8vw,11px)] uppercase tracking-[0.14em] text-white/80 max-sm:text-[7px]"
              >
                Space to think / room to make
              </Motion.span>
            </div>

            {/* inset 25% on mobile = the part of the 200vw room that is on screen */}
            <Motion.figcaption
              style={{ opacity: uiOpacity }}
              className="absolute inset-x-0 bottom-0 flex flex-col gap-3 bg-gradient-to-t from-black/80 via-black/30 to-transparent px-[var(--content-gutter)] pb-5 pt-20 max-sm:inset-x-[25%] max-sm:pt-10 sm:flex-row sm:items-end sm:justify-between sm:pb-8"
            >
              <span className="max-w-2xl text-xl leading-tight tracking-[-0.03em] text-white sm:text-2xl md:text-4xl">
                Good work comes from looking at the same problem from different
                angles.
              </span>
            </Motion.figcaption>
          </Motion.figure>
        </div>
      </div>

      {/* Restructured: centered, scroll-scrubbed statement */}
      <div className="px-[var(--content-gutter)] pb-24 pt-32 md:pb-40 md:pt-52">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-8 text-center md:gap-10">
          <ScrubText
            as="p"
            className="text-3xl font-normal leading-[1.15] md:text-5xl"
          >
            Shaped around the work, not the org chart.
          </ScrubText>
          <ScrubText
            as="p"
            offset={["start 0.9", "start 0.5"]}
            className="max-w-xl text-sm leading-relaxed text-white/60 md:text-base"
          >
            Every brief gets the people it calls for. They stay close from the
            first decision to the finished product, so nothing has to be
            explained twice.
          </ScrubText>
        </div>
      </div>
    </section>
  );
}

export default StudioEnvironment;
