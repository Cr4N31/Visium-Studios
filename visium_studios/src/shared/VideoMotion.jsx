import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { useLenis } from "../components/motion/lenisContext";
import { DUR, EASE } from "../lib/motion";

const SRC = "/assets/video/final_motion.mp4";
const MotionDiv = motion.div;
const MotionButton = motion.button;

// --- Scroll choreography (all distances are fractions of viewport height) ---
const GROW = 0.9; // max scroll distance the growth is spread over
const INSET = 0.9; // panel starts at 90% of the viewport width (5% padding each side)
const MIN_GROW_END = 0.35; // growth never finishes sooner than this
const HOLD = 0.7; // scroll distance the frame stays pinned, full screen
const RELEASE = 1.0; // scroll distance it takes to shrink and leave
const PANEL_RADIUS = 8; // px, matches the reference panel corners
const COVER_BLEED = 1.08; // overscale so no edge gaps show while pinned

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

function VideoMotion({ src = SRC }) {
  // wrapRef is the untransformed layout box. It keeps the original size and
  // position, so the page structure never changes. Only the inner frame moves.
  const wrapRef = useRef(null);
  const coverRef = useRef(null);
  const bigRef = useRef(null);
  const resume = useRef({ time: 0, playing: true });
  const geo = useRef({ ready: false, start: 0, base: 1, scale: 1, vh: 800 });

  const [muted, setMuted] = useState(true);
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [hovering, setHovering] = useState(false);
  const reduceMotion = useReducedMotion();
  const lenis = useLenis();

  const { scrollY } = useScroll();

  // Measure where the panel sits in the document and how far it must scale
  // to cover the screen.
  const measure = useCallback(() => {
    const el = wrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const centreInPage = rect.top + window.scrollY + rect.height / 2;
    geo.current = {
      ready: true,
      // scrollY at which the panel's centre sits at the viewport centre
      start: centreInPage - vh / 2,
      // resting size: inset from the screen edges like the reference
      base: Math.min(1, (vw * INSET) / rect.width),
      // size that covers the whole screen
      scale: Math.max(vw / rect.width, vh / rect.height) * COVER_BLEED,
      vh,
    };
    scrollY.set(window.scrollY); // refresh derived values
  }, [scrollY]);

  useLayoutEffect(() => {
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
  }, [measure]);

  // Key scroll positions. Growth starts at the very first scroll (never
  // before), so the page loads with the inset panel exactly at rest.
  const windows = () => {
    const { start, vh } = geo.current;
    const growEnd = Math.max(start, MIN_GROW_END * vh);
    const growStart = Math.max(0, growEnd - GROW * vh);
    const pinEnd = growEnd + HOLD * vh;
    const releaseEnd = pinEnd + RELEASE * vh;
    return { start, growStart, growEnd, pinEnd, releaseEnd };
  };

  // 0 = resting inset panel, 1 = covering the screen
  const expansion = useTransform(scrollY, (y) => {
    if (!geo.current.ready) return 0;
    const w = windows();
    if (y <= w.growStart) return 0;
    if (y < w.growEnd) return (y - w.growStart) / (w.growEnd - w.growStart);
    if (y <= w.pinEnd) return 1;
    if (y < w.releaseEnd) {
      return 1 - smooth((y - w.pinEnd) / (w.releaseEnd - w.pinEnd));
    }
    return 0;
  });

  // Once the panel is centred, offset it by the scroll distance so it stays
  // put on screen. On release the offset eases back to zero.
  const frameY = useTransform(scrollY, (y) => {
    if (!geo.current.ready) return 0;
    const w = windows();
    if (y <= w.start) return 0;
    if (y <= w.pinEnd) return y - w.start;
    if (y < w.releaseEnd) {
      return (
        (w.pinEnd - w.start) *
        (1 - smooth((y - w.pinEnd) / (w.releaseEnd - w.pinEnd)))
      );
    }
    return 0;
  });

  const frameScale = useTransform(expansion, (e) => {
    const { base, scale } = geo.current;
    return base + (scale - base) * e;
  });
  const frameRadius = useTransform(expansion, (e) => PANEL_RADIUS * (1 - e));
  const frameClipPath = useTransform(
    frameRadius,
    (r) => `inset(0 round ${r}px)`,
  );
  // The dark tint fades as the video fills the screen
  const tintFade = useTransform(expansion, [0, 1], [1, 0.35]);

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
    if (open) v.pause();
    else v.play().catch(() => {});
  }, [open]);

  return (
    <>
      {/* Layout box: identical size and position to the original panel */}
      <div
        ref={wrapRef}
        className="relative aspect-[4/3] w-full md:aspect-[3.17/1]"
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
          className="absolute inset-0 flex items-center justify-center rounded-lg [@media(hover:none)]:cursor-pointer"
          style={
            reduceMotion
              ? { clipPath: `inset(0 round ${PANEL_RADIUS}px)` }
              : {
                  scale: frameScale,
                  y: frameY,
                  clipPath: frameClipPath,
                  willChange: "transform, clip-path",
                }
          }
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
            className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          >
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
