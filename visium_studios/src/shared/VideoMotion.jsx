import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useInView,
  useScroll,
  useTransform,
} from "framer-motion";
import { useLenis } from "../components/motion/lenisContext";
import { DUR, EASE } from "../lib/motion";

const SRC = "/assets/video/final_motion.mp4";
const MotionDiv = motion.div;
const MotionButton = motion.button;

// --- Scroll choreography (fractions of viewport height) ---
// The frame reserves its full-bleed size in the layout, so nothing can spill
// into the next section. Only the clip-path changes: it starts inset from the
// left and right edges and opens to full width as the frame rises.
const SIDE_INSET = 5; // % of width clipped on each side at rest
const PANEL_RADIUS = 8; // px, corner radius at rest
const START_LINE = 0.95; // growth starts when the frame top reaches 95% of the viewport
const END_LINE = 0.3; // growth is finished when the frame top reaches 30%
const MIN_SPAN = 0.3; // growth always spreads over at least this much scroll

const clamp01 = (n) => Math.min(1, Math.max(0, n));
const smooth = (t) => {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
};

function SoundToggle({ muted, onToggle, className = "", ...rest }) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      aria-pressed={!muted}
      aria-label={muted ? "Turn sound on" : "Turn sound off"}
      className={`video-sound-toggle flex items-center gap-2 rounded-full bg-[#0B0B0B]/70 px-4 py-2 text-xs font-medium uppercase tracking-[0.08em] text-white backdrop-blur-sm transition-colors hover:bg-[#0B0B0B]/85 ${className}`}
      {...rest}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          muted ? "bg-white/50" : "bg-red-500"
        }`}
      />
      {muted ? "Sound off" : "Sound on"}
    </button>
  );
}

function VideoMotion({ src = SRC, poster = "/assets/portfolio_images_optimized/Rallow/VIDEO 01.poster.jpg" }) {
  const wrapRef = useRef(null);
  const coverRef = useRef(null);
  const bigRef = useRef(null);
  const resume = useRef({ time: 0, playing: true });
  // Scroll positions (px) where growth starts and ends
  const range = useRef({ from: 0, to: 1 });

  const [muted, setMuted] = useState(true);
  const [open, setOpen] = useState(false);
  const [, setPlaying] = useState(true);
  const [hovering, setHovering] = useState(false);
  const [coverPlaying, setCoverPlaying] = useState(false);
  const reduceMotion = useReducedMotion();
  const videoInView = useInView(wrapRef, { amount: 0.35 });
  const lenis = useLenis();

  const { scrollY } = useScroll();

  // The wrapper is never transformed vertically, so its document position is
  // stable. Growth never starts before the first scroll, which keeps the
  // inset panel exactly at rest on page load.
  useLayoutEffect(() => {
    const measure = () => {
      const el = wrapRef.current;
      if (!el) return;
      const vh = window.innerHeight;
      const top = el.getBoundingClientRect().top + window.scrollY;
      const from = Math.max(0, top - START_LINE * vh);
      const to = Math.max(from + MIN_SPAN * vh, top - END_LINE * vh);
      range.current = { from, to };
      scrollY.set(window.scrollY); // refresh derived values
    };
    measure();
    const ro =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(measure);
    ro?.observe(document.body);
    window.addEventListener("resize", measure);
    window.addEventListener("load", measure);
    const late = setTimeout(measure, 600); // after images and fonts settle
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("load", measure);
      clearTimeout(late);
    };
  }, [scrollY]);

  // 0 = inset panel, 1 = full bleed. Stays at 1 afterwards and scrolls away
  // with the page, with no pin, hold or shrink.
  const progress = useTransform(scrollY, (y) => {
    const { from, to } = range.current;
    return smooth((y - from) / (to - from));
  });

  const frameClipPath = useTransform(progress, (p) => {
    const side = SIDE_INSET * (1 - p);
    const radius = PANEL_RADIUS * (1 - p);
    return `inset(0 ${side}% 0 ${side}% round ${radius}px)`;
  });
  // The dark tint fades as the video opens up
  const tintFade = useTransform(progress, [0, 1], [1, 0.35]);

  const openOverlay = () => {
    if (open) return;
    resume.current.playing = true;
    setPlaying(true);
    setOpen(true);
  };

  const closeOverlay = () => {
    const big = bigRef.current;
    if (big) resume.current = { time: big.currentTime, playing: !big.paused };
    setHovering(false);
    setOpen(false);
  };

  const togglePlay = () => {
    const v = bigRef.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };

  const toggleSound = () => {
    const next = !muted;
    if (bigRef.current) bigRef.current.muted = next;
    setMuted(next);
  };

  const handleCoverEnter = (event) => {
    if (event.pointerType === "mouse") setHovering(true);
  };
  const handleCoverLeave = () => setHovering(false);

  // Escape to close and lock page scroll while the overlay is open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") closeOverlay();
    };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.body.classList.add("video-expanded");
    lenis?.stop();
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      document.body.classList.remove("video-expanded");
      lenis?.start();
    };
  }, [lenis, open]);

  // Keep the cover video playing, but pause it while the full overlay is open
  useEffect(() => {
    const v = coverRef.current;
    if (!v) return;
    if (open || !videoInView || reduceMotion) v.pause();
    else v.play().catch(() => {});
  }, [open, videoInView, reduceMotion]);

  return (
    <>
      {/* Full-bleed layout box. It breaks out of the hero container to the
          viewport edges and holds its final size, so the next section always
          starts below it. */}
      <div
        ref={wrapRef}
        className="relative left-1/2 aspect-[400/351] w-[min(100vw,1800px)] -translate-x-1/2 overflow-hidden md:aspect-auto md:h-[min(100svh,56.25vw)]"
      >
        <MotionDiv
          data-cursor="play"
          role="button"
          tabIndex={0}
          aria-label="Play show reel"
          onPointerEnter={handleCoverEnter}
          onPointerLeave={handleCoverLeave}
          onClick={openOverlay}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              openOverlay();
            }
          }}
          className="absolute inset-0 flex items-center justify-center [@media(hover:none)]:cursor-pointer"
          style={{
            clipPath: reduceMotion
              ? `inset(0 ${SIDE_INSET}% 0 ${SIDE_INSET}% round ${PANEL_RADIUS}px)`
              : frameClipPath,
            willChange: reduceMotion ? "auto" : "clip-path",
          }}
        >
          <picture className="pointer-events-none absolute inset-0">
            <source media="(max-width: 767px)" srcSet="/assets/video/home-poster-mobile.webp" />
            <img
              src={poster}
              alt=""
              fetchPriority="high"
              decoding="async"
              className="h-full w-full object-cover"
            />
          </picture>
          <video
            ref={coverRef}
            muted
            loop
            playsInline
            preload="none"
            poster={poster}
            aria-hidden="true"
            tabIndex={-1}
            disablePictureInPicture
            onPlaying={() => setCoverPlaying(true)}
            className={`pointer-events-none absolute inset-0 h-full w-full object-cover ${coverPlaying ? "opacity-100" : "opacity-0"}`}
          >
            <source media="(max-width: 767px)" src="/assets/video/home-mobile.mp4" type="video/mp4" />
            <source src={src} type="video/mp4" />
          </video>

          {/* Dark tint: video stays visible underneath, lightens on hover */}
          <MotionDiv
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10"
            style={{ opacity: reduceMotion ? 1 : tintFade }}
          >
            <div
              className={`h-full w-full bg-[#0B0B0B] transition-opacity duration-300 ${
                hovering ? "opacity-35" : "opacity-55"
              }`}
            />
          </MotionDiv>

          <MotionDiv
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 hidden items-center justify-center [@media(hover:none)]:flex"
            animate={{
              opacity: videoInView && !open ? 1 : 0,
              scale: videoInView && !open ? 1 : 0.85,
            }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            <span className="flex size-[clamp(4rem,28vw,8.5rem)] items-center justify-center rounded-full bg-[#F4F4F1] text-[#0B0B0B]">
              <svg
                aria-hidden="true"
                className="ml-[4%] size-[28%]"
                viewBox="0 0 16 18"
                fill="currentColor"
              >
                <path d="M15.2 8.15a1 1 0 0 1 0 1.7L2.3 17.3A1 1 0 0 1 .8 16.45V1.55A1 1 0 0 1 2.3.7l12.9 7.45Z" />
              </svg>
            </span>
          </MotionDiv>
        </MotionDiv>
      </div>

      {createPortal(
        <AnimatePresence>
          {open && (
            <MotionDiv
              key="overlay"
              data-video-overlay
              data-cursor-theme="dark"
              className="fixed inset-0 z-[150] flex items-center justify-center p-3 sm:p-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: DUR.s, ease: EASE }}
            >
              <MotionButton
                type="button"
                aria-label="Close video"
                onClick={closeOverlay}
                className="absolute inset-0 bg-[#0B0B0B]/55 backdrop-blur-md"
              />
              <MotionDiv
                className="relative z-10 flex max-h-[84dvh] max-w-[94vw] items-center justify-center overflow-hidden bg-[#F4F4F1]"
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: DUR.s, ease: EASE }}
              >
                <video
                  ref={bigRef}
                  autoPlay
                  muted={muted}
                  loop
                  playsInline
                  preload="metadata"
                  className="block h-auto w-auto max-h-[84dvh] max-w-[94vw] bg-[#F4F4F1] object-contain"
                  onClick={togglePlay}
                  onPlay={() => setPlaying(true)}
                  onPause={() => setPlaying(false)}
                  onLoadedMetadata={(e) => {
                    const v = e.currentTarget;
                    v.muted = muted;
                    v.play()
                      .then(() => setPlaying(true))
                      .catch(() => setPlaying(false));
                  }}
                >
                  <source media="(max-width: 767px)" src="/assets/video/home-mobile.mp4" type="video/mp4" />
                  <source src={src} type="video/mp4" />
                </video>

                <MotionDiv
                  className="absolute left-1/2 top-3 z-20 -translate-x-1/2"
                  initial={{ opacity: 0 }}
                  animate={{
                    opacity: 1,
                    transition: { delay: 0.2, duration: DUR.s, ease: EASE },
                  }}
                  exit={{
                    opacity: 0,
                    transition: { duration: DUR.s, ease: EASE },
                  }}
                >
                  <SoundToggle muted={muted} onToggle={toggleSound} />
                </MotionDiv>

                <MotionButton
                  type="button"
                  aria-label="Close video"
                  onClick={(e) => {
                    e.stopPropagation();
                    closeOverlay();
                  }}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                    transition: { delay: 0.2, duration: DUR.s, ease: EASE },
                  }}
                  exit={{
                    opacity: 0,
                    transition: { duration: DUR.s, ease: EASE },
                  }}
                  className="absolute right-3 top-3 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/40 bg-[#0B0B0B]/80 text-white"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  >
                    <path d="M2 2l12 12M14 2L2 14" />
                  </svg>
                </MotionButton>
              </MotionDiv>
            </MotionDiv>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  );
}

export default VideoMotion;
