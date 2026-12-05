import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useScroll,
  useTransform,
} from "framer-motion";
import { useLenis } from "../components/motion/lenisContext";
import { DUR, EASE } from "../lib/motion";

const SRC = "/assets/video/final_motion.mp4";
const CURSOR_WIDTH = 160;
const CURSOR_HEIGHT = 48;
const MotionDiv = motion.div;
const MotionButton = motion.button;
const MotionSpan = motion.span;

const labelFor = (playing) => (playing ? "Pause" : "Play");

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

function VideoMotion({ src = SRC }) {
  const wrapRef = useRef(null);
  const coverRef = useRef(null);
  const bigRef = useRef(null);
  const resume = useRef({ time: 0, playing: true });

  const [muted, setMuted] = useState(true);
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [overUI, setOverUI] = useState(false);
  const [hovering, setHovering] = useState(false);
  const reduceMotion = useReducedMotion();
  const [isTouch, setIsTouch] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(hover: none)").matches,
  );
  const lenis = useLenis();

  const { scrollYProgress } = useScroll({
    target: wrapRef,
    offset: ["start end", "start center"],
  });
  const frameScale = useTransform(scrollYProgress, [0, 1], [0.88, 1]);
  const frameRadius = useTransform(scrollYProgress, [0, 1], [48, 8]);
  const frameClipPath = useTransform(
    frameRadius,
    (value) => `inset(0 round ${value}px)`,
  );
  const coverScale = useTransform(scrollYProgress, [0, 1], [1.35, 1]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(hover: none)");
    const updateTouch = (event) => setIsTouch(event.matches);
    mediaQuery.addEventListener("change", updateTouch);
    return () => mediaQuery.removeEventListener("change", updateTouch);
  }, []);

  const mx = useMotionValue(-200);
  const my = useMotionValue(-200);
  const sx = useSpring(mx, { stiffness: 600, damping: 40, mass: 0.4 });
  const sy = useSpring(my, { stiffness: 600, damping: 40, mass: 0.4 });

  const moveCursor = (e) => {
    mx.set(e.clientX - CURSOR_WIDTH / 2);
    my.set(e.clientY - CURSOR_HEIGHT / 2);
  };

  // Hovering over the cover only drives the cursor; clicking opens the video.
  const handleEnter = (e) => {
    if (e.pointerType !== "mouse") return;
    const x = e.clientX - CURSOR_WIDTH / 2;
    const y = e.clientY - CURSOR_HEIGHT / 2;
    mx.jump(x);
    my.jump(y);
    sx.jump(x);
    sy.jump(y);
    setHovering(true);
  };

  const handleMove = (e) => {
    if (e.pointerType !== "mouse") return;
    moveCursor(e);
    if (!hovering && !open) setHovering(true);
  };

  const handleLeave = () => {
    setHovering(false);
    setOverUI(false);
  };

  // Click is what expands the video.
  const openOverlay = () => {
    if (open) return;
    resume.current.playing = true;
    setPlaying(true);
    setOverUI(false);
    setOpen(true);
  };

  const closeOverlay = () => {
    const big = bigRef.current;
    if (big) resume.current = { time: big.currentTime, playing: !big.paused };
    setOverUI(false);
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

  // Escape to close, lock page scroll, hide the site's custom cursor while open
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
    if (open) v.pause();
    else v.play().catch(() => {});
  }, [open]);

  const uiHover = {
    onPointerEnter: () => setOverUI(true),
    onPointerLeave: () => setOverUI(false),
  };

  const showCursor = hovering || open;

  return (
    <>
      <div
        ref={wrapRef}
        role="button"
        tabIndex={0}
        aria-label="Play show reel"
        onPointerEnter={handleEnter}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        onClick={openOverlay}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openOverlay();
          }
        }}
        className="relative flex aspect-[4/3] md:aspect-[3.17/1] rounded-3xl w-full cursor-none items-center justify-center [@media(hover:none)]:cursor-pointer"
        style={{
          scale: reduceMotion || isTouch ? 1 : frameScale,
          clipPath:
            reduceMotion || isTouch ? "inset(0 round 8px)" : frameClipPath,
        }}
      >
        <video
          ref={coverRef}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster="/assets/portfolio_images_optimized/Rallow/VIDEO 01.poster.jpg"
          aria-hidden="true"
          tabIndex={-1}
          disablePictureInPicture
          className="pointer-events-none absolute inset-0 rounded-3xl h-full w-full object-cover"
          style={{ scale: reduceMotion || isTouch ? 1 : coverScale }}
        >
          <source src={src} type="video/mp4" />
        </video>

        {/* Dark tint: video stays visible underneath, lightens on hover */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute rounded-3xl inset-0 z-10 bg-[#0B0B0B] transition-opacity duration-300 ${
            hovering ? "opacity-35" : "opacity-55"
          }`}
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-3 bottom-3 z-20 flex items-end justify-between gap-2 sm:inset-x-5 sm:bottom-5"
        >
          <span className="max-w-[65%] text-[8px] font-medium uppercase leading-tight tracking-[0.12em] text-white sm:text-[10px] sm:tracking-[0.16em]">
            [ REEL - BRAND WORK IN MOTION ]
          </span>
          <span className="flex h-8 shrink-0 items-center justify-center border border-[#F4F4F1]/70 bg-[#F4F4F1] px-3 text-[9px] font-medium uppercase tracking-[0.1em] text-[#0B0B0B] backdrop-blur-sm sm:h-10 sm:px-4 sm:text-xs">
            [Expand]
          </span>
        </div>
      </div>

      {createPortal(
        <AnimatePresence>
          {open && (
            <MotionDiv
              key="overlay"
              data-video-overlay
              className="fixed inset-0 z-[150] flex cursor-none items-center justify-center p-3 sm:p-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: DUR.s, ease: EASE }}
              onPointerMove={moveCursor}
            >
              <MotionButton
                type="button"
                aria-label="Close video"
                onClick={closeOverlay}
                className="absolute inset-0 cursor-none bg-[#0B0B0B]/55 backdrop-blur-md"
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
                  preload="auto"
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
                  <SoundToggle
                    muted={muted}
                    onToggle={toggleSound}
                    className="cursor-none"
                    {...uiHover}
                  />
                </MotionDiv>

                <MotionButton
                  type="button"
                  aria-label="Close video"
                  onClick={(e) => {
                    e.stopPropagation();
                    closeOverlay();
                  }}
                  {...uiHover}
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
                  className="absolute right-3 top-3 z-20 flex h-10 w-10 cursor-none items-center justify-center rounded-full border border-white/40 bg-[#0B0B0B]/80 text-white"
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

          {/* One white circle cursor: "Show reel" over the small video,
              Play/Pause inside the expanded overlay. */}
          {showCursor && (
            <MotionDiv
              key="cursor"
              aria-hidden
              className="pointer-events-none fixed left-0 top-0 z-[210] flex items-center justify-center whitespace-nowrap rounded-full bg-white px-4 text-[10px] font-medium uppercase tracking-[0.1em] text-black [@media(hover:none)]:hidden"
              style={{
                x: sx,
                y: sy,
                width: CURSOR_WIDTH,
                height: CURSOR_HEIGHT,
              }}
              initial={{ scale: 0 }}
              animate={{ scale: overUI ? 0.14 : 1 }}
              exit={{ scale: 0 }}
              transition={{ duration: DUR.s, ease: EASE }}
            >
              <MotionSpan animate={{ opacity: overUI ? 0 : 1 }}>
                {open ? labelFor(playing) : "Click to expand"}
              </MotionSpan>
            </MotionDiv>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  );
}

export default VideoMotion;
