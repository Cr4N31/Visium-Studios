import { useState, useEffect, useCallback, useRef, memo } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useLocation } from "react-router-dom";
import { useCurtainNavigate } from "../context/CurtainNavigationContext";
import { useMagnetic, useMorphPointer } from "./useCtaPointer";
const header_logo = "/assets/logo/Logo Icon - White.png";
const header_logo_black = "/assets/logo/visiumSingleLogoBlack.png";
const falling_logo = header_logo_black;

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Work", href: "/work" },
  { name: "Services", href: "/capabilities" },
  { name: "Studio", href: "/studio" },
  { name: "Blog", href: "/insights" },
  { name: "Contact", href: "/contact" },
];

const HASH_LINKS = navLinks.filter((l) => l.href.startsWith("#"));

const ROUTE_LINKS = navLinks
  .filter((l) => l.href.startsWith("/"))
  .sort((a, b) => b.href.length - a.href.length);

const EXIT_MS = 250;

const WIPE_EASE = [0.76, 0, 0.24, 1];
const WIPE_IN = 0.7;
const WIPE_OUT = 0.6;

const BLOB_BASE = 48;
const BLOB_IDLE = 10;
const BLOB_HOVER = 48;
const BLOB_HOVER_TOUCH = 76;

const LOGO_COUNT = 16;
const LOGO_START_DELAY = 1000;
const LOGO_SPAWN_GAP = 130;
const GRAVITY = 2400;
const COLLIDER = 0.36;
const RESTITUTION = 0.28;
const DESKTOP_LOGO_SIZE = 40; // falling logo size inside the mini desktop panel

// Scroll distance (px) before the desktop bar compacts.
const SCROLL_COMPACT_THRESHOLD = 40;

function waitForElementAndScroll(href, { retries = 30, interval = 50 } = {}) {
  let attempts = 0;

  const tryScroll = () => {
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    attempts += 1;
    if (attempts < retries) {
      window.setTimeout(tryScroll, interval);
    } else if (process.env.NODE_ENV !== "production") {
      console.warn(
        `No element found for ${href} after ${retries * interval}ms. Add id="${href.slice(1)}" to that section.`,
      );
    }
  };

  tryScroll();
}

function matchRoute(pathname) {
  return ROUTE_LINKS.find(
    (link) => pathname === link.href || pathname.startsWith(`${link.href}/`),
  );
}

const overlayVariants = {
  hidden: { clipPath: "inset(0% 0% 100% 0%)" },
  visible: {
    clipPath: "inset(0% 0% 0% 0%)",
    transition: {
      duration: WIPE_IN,
      ease: WIPE_EASE,
      delayChildren: 0.4,
      staggerChildren: 0.08,
    },
  },
  exit: {
    clipPath: "inset(0% 0% 100% 0%)",
    transition: { duration: WIPE_OUT, ease: WIPE_EASE },
  },
};

const linkVariants = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  },
  exit: { opacity: 0, y: 12, transition: { duration: 0.2 } },
};

function stepPhysics(bodies, W, H, dt) {
  for (const b of bodies) {
    if (!b.active) continue;
    b.px = b.x;
    b.py = b.y;
    b.vy += GRAVITY * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.angle += b.av * dt;
    b.av *= 0.995;
    b.grounded = false;
  }

  for (let iter = 0; iter < 4; iter++) {
    for (let i = 0; i < bodies.length; i++) {
      const a = bodies[i];
      if (!a.active) continue;
      for (let j = i + 1; j < bodies.length; j++) {
        const c = bodies[j];
        if (!c.active) continue;

        const dx = c.x - a.x;
        const dy = c.y - a.y;
        const min = a.r + c.r;
        const d2 = dx * dx + dy * dy;
        if (d2 >= min * min) continue;

        const dist = Math.sqrt(d2) || 0.0001;
        const nx = dx / dist;
        const ny = dy / dist;
        const ma = a.r * a.r;
        const mc = c.r * c.r;
        const mt = ma + mc;
        const overlap = min - dist;

        a.x -= nx * overlap * (mc / mt);
        a.y -= ny * overlap * (mc / mt);
        c.x += nx * overlap * (ma / mt);
        c.y += ny * overlap * (ma / mt);

        const rvx = c.vx - a.vx;
        const rvy = c.vy - a.vy;
        const vn = rvx * nx + rvy * ny;
        if (vn < 0) {
          const e = -vn > 120 ? RESTITUTION : 0;
          const inv = 1 / ma + 1 / mc;
          const imp = (-(1 + e) * vn) / inv;
          a.vx -= (imp * nx) / ma;
          a.vy -= (imp * ny) / ma;
          c.vx += (imp * nx) / mc;
          c.vy += (imp * ny) / mc;

          const tx = -ny;
          const ty = nx;
          const vt = rvx * tx + rvy * ty;
          const jt = (-vt * 0.12) / inv;
          a.vx -= (jt * tx) / ma;
          a.vy -= (jt * ty) / ma;
          c.vx += (jt * tx) / mc;
          c.vy += (jt * ty) / mc;

          if (-vn > 120) {
            a.av += (vt / a.r) * 0.05;
            c.av += (vt / c.r) * 0.05;
          }
        }
      }
    }

    for (const b of bodies) {
      if (!b.active) continue;
      if (b.x < b.r) {
        b.x = b.r;
        if (b.vx < 0) b.vx *= -0.3;
      } else if (b.x > W - b.r) {
        b.x = W - b.r;
        if (b.vx > 0) b.vx *= -0.3;
      }
      if (b.y > H - b.r) {
        b.y = H - b.r;
        if (b.vy > 0) b.vy = b.vy > 160 ? -b.vy * RESTITUTION : 0;
        b.grounded = true;
      }
    }
  }

  for (const b of bodies) {
    if (!b.active) continue;
    if (b.grounded) b.vx *= 0.97;

    const moved = Math.hypot(b.x - b.px, b.y - b.py);
    if (moved >= 0.3) {
      if (b.grounded) b.av += (b.vx / b.r - b.av) * 0.15;
    } else {
      b.av *= 0.85;
      if (moved < 0.05) {
        b.vx *= 0.5;
        b.vy *= 0.5;
      }
    }
    b.rest = moved < 0.05 && Math.abs(b.av) < 0.05;
  }
}

function isSettled(bodies) {
  for (const b of bodies) {
    if (!b.active || !b.rest) return false;
  }
  return true;
}

/* Falling logos.
   The layer sits ABOVE the menu content and uses mix-blend-difference.
   White logo + difference: over the dark panel it stays white, over white
   text it turns black, so the text inverts exactly where a logo passes.
   The blend is applied to the layer (not each img) so it blends against the
   panel content underneath instead of being isolated inside its own group.
   The layer is `absolute` (not fixed) so physics bounds are the panel size. */
const FallingLogos = memo(function FallingLogos() {
  const layerRef = useRef(null);
  const itemRefs = useRef([]);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer || reduceMotion) return;

    let { width: W, height: H } = layer.getBoundingClientRect();
    const isDesktop = window.matchMedia("(min-width: 768px)").matches;
    const baseSize = isDesktop
      ? DESKTOP_LOGO_SIZE
      : Math.min(70, Math.max(60, Math.min(W * 0.08, H * 0.07)));

    const bodies = Array.from({ length: LOGO_COUNT }, (_, i) => {
      const size = baseSize * (0.85 + Math.random() * 0.3);
      const r = size * COLLIDER;
      const el = itemRefs.current[i];
      if (el) {
        el.style.width = `${size}px`;
        el.style.height = `${size}px`;
      }
      return {
        el,
        size,
        r,
        x: r + Math.random() * Math.max(W - r * 2, 1),
        y: -size,
        vx: (Math.random() - 0.5) * 160,
        vy: 150 + Math.random() * 250,
        angle: Math.random() * Math.PI * 2,
        av: (Math.random() - 0.5) * 5,
        spawnAt: LOGO_START_DELAY + i * LOGO_SPAWN_GAP + Math.random() * 60,
        active: false,
        grounded: false,
        rest: false,
        px: 0,
        py: 0,
      };
    });

    const STEP = 1 / 120;
    let raf = 0;
    let last = 0;
    let elapsed = 0;
    let acc = 0;
    let calm = 0;

    const draw = () => {
      for (const b of bodies) {
        if (!b.active || !b.el) continue;
        b.el.style.transform = `translate3d(${b.x - b.size / 2}px, ${b.y - b.size / 2}px, 0) rotate(${b.angle}rad)`;
      }
    };

    const frame = (now) => {
      if (!last) last = now;
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      elapsed += dt * 1000;

      for (const b of bodies) {
        if (!b.active && elapsed >= b.spawnAt) {
          b.active = true;
          if (b.el) {
            b.el.style.transform = `translate3d(${b.x - b.size / 2}px, ${b.y - b.size / 2}px, 0)`;
            b.el.style.opacity = "1";
          }
        }
      }

      acc += dt;
      while (acc >= STEP) {
        stepPhysics(bodies, W, H, STEP);
        acc -= STEP;
      }
      draw();

      calm = isSettled(bodies) ? calm + 1 : 0;
      if (calm > 40) {
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(frame);
    };

    const wake = () => {
      calm = 0;
      last = 0;
      if (!raf) raf = requestAnimationFrame(frame);
    };

    const onResize = () => {
      const rect = layer.getBoundingClientRect();
      W = rect.width;
      H = rect.height;
      wake();
    };

    raf = requestAnimationFrame(frame);
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("resize", onResize);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [reduceMotion]);

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 overflow-hidden mix-blend-difference md:mix-blend-normal"
    >
      {Array.from({ length: LOGO_COUNT }, (_, i) => (
        <img
          key={i}
          ref={(el) => {
            itemRefs.current[i] = el;
          }}
          src={falling_logo || undefined}
          alt=""
          draggable={false}
          className="menu-falling-logo absolute left-0 top-0 select-none opacity-0 will-change-transform"
        />
      ))}
    </div>
  );
});

const BlobCursor = memo(function BlobCursor({ originRef }) {
  const blobRef = useRef(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const el = blobRef.current;
    if (!el) return;

    const s = {
      x: 0,
      y: 0,
      tx: 0,
      ty: 0,
      scale: 0,
      tScale: 0,
      stretch: 0,
      angle: 0,
      touch: false,
      down: false,
      seen: false,
    };
    let raf = 0;

    const render = () => {
      const follow = reduceMotion ? 1 : 0.2;
      const px = s.x;
      const py = s.y;

      s.x += (s.tx - s.x) * follow;
      s.y += (s.ty - s.y) * follow;
      s.scale += (s.tScale - s.scale) * (reduceMotion ? 1 : 0.18);

      const vx = s.x - px;
      const vy = s.y - py;
      const speed = Math.hypot(vx, vy);
      if (speed > 0.5) s.angle = Math.atan2(vy, vx);

      const targetStretch = reduceMotion ? 0 : Math.min(speed / 40, 0.45);
      s.stretch += (targetStretch - s.stretch) * 0.2;

      el.style.transform = `translate3d(${s.x}px, ${s.y}px, 0) rotate(${s.angle}rad) scale(${s.scale * (1 + s.stretch)}, ${s.scale * (1 - s.stretch * 0.45)})`;

      const settled =
        Math.abs(s.tx - s.x) < 0.1 &&
        Math.abs(s.ty - s.y) < 0.1 &&
        Math.abs(s.tScale - s.scale) < 0.002 &&
        s.stretch < 0.002;

      raf = settled ? 0 : requestAnimationFrame(render);
    };

    const wake = () => {
      if (!raf) raf = requestAnimationFrame(render);
    };

    const hoverScale = () =>
      (s.touch ? BLOB_HOVER_TOUCH : BLOB_HOVER) / BLOB_BASE;
    const idleScale = () => (s.touch ? 0 : BLOB_IDLE / BLOB_BASE);
    const isTarget = (t) => t instanceof Element && !!t.closest("[data-blob]");

    const place = (e, snap) => {
      s.tx = e.clientX;
      s.ty = e.clientY;
      if (snap || !s.seen) {
        s.x = s.tx;
        s.y = s.ty;
        s.seen = true;
      }
    };

    const onMove = (e) => {
      s.touch = e.pointerType === "touch";
      place(e, false);
      if (s.touch && !s.down) return;
      s.tScale = isTarget(e.target) ? hoverScale() : idleScale();
      wake();
    };

    const onDown = (e) => {
      s.touch = e.pointerType === "touch";
      if (!s.touch) return;
      s.down = true;
      place(e, true);
      s.scale = 0;
      s.tScale = isTarget(e.target) ? hoverScale() : 0;
      wake();
    };

    const onUp = () => {
      if (!s.touch) return;
      s.down = false;
      s.tScale = 0;
      wake();
    };

    const onLeaveWindow = () => {
      if (s.touch) return;
      s.tScale = 0;
      wake();
    };

    const origin = originRef?.current;
    if (origin) {
      s.tx = s.x = origin.x;
      s.ty = s.y = origin.y;
      s.seen = true;
      s.tScale = BLOB_IDLE / BLOB_BASE;
      wake();
    }

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeaveWindow);

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      document.documentElement.removeEventListener("mouseleave", onLeaveWindow);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [originRef, reduceMotion]);

  return (
    <div
      ref={blobRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-30 rounded-full bg-white mix-blend-difference"
      style={{
        width: BLOB_BASE,
        height: BLOB_BASE,
        marginLeft: -BLOB_BASE / 2,
        marginTop: -BLOB_BASE / 2,
        transform: "translate3d(-100px, -100px, 0) scale(0)",
      }}
    />
  );
});

const ArrowIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className="shrink-0"
  >
    <path
      d="M4 12h15M13 6l6 6-6 6"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

function MenuOverlay({ open, onClose, activeHref, originRef }) {
  const navigateWithCurtain = useCurtainNavigate();
  const location = useLocation();
  const [hoveredHref, setHoveredHref] = useState(null);

  useEffect(() => {
    if (!open) setHoveredHref(null);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const handleNavClick = useCallback(
    (e, href) => {
      e.preventDefault();
      onClose();

      const isRoute = href.startsWith("/");

      window.setTimeout(() => {
        if (isRoute) {
          navigateWithCurtain(href);
          return;
        }

        if (location.pathname !== "/") {
          navigateWithCurtain("/", {
            onNavigated: () => waitForElementAndScroll(href),
          });
        } else {
          waitForElementAndScroll(href);
        }
      }, EXIT_MS);
    },
    [onClose, navigateWithCurtain, location.pathname],
  );

  const handleClose = useCallback(
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      onClose();
    },
    [onClose],
  );

  if (typeof document === "undefined") return null;

  const underlinedHref = hoveredHref ?? activeHref;

  return createPortal(
    <AnimatePresence>
      {/* Desktop only: click outside the mini panel to close */}
      {open && (
        <motion.div
          key="menu-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={onClose}
          aria-hidden="true"
          className="fixed inset-0 z-[99] hidden bg-black/25 md:block"
        />
      )}

      {open && (
        <motion.div
          key="menu-overlay"
          variants={overlayVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="fixed inset-0 z-[100] overflow-hidden bg-[#0B0B0B] text-white md:inset-auto md:right-3 md:top-3 md:h-[min(32rem,calc(100dvh-1.5rem))] md:w-[min(24rem,90vw)] md:rounded-[1.75rem] md:border md:border-black/10 md:bg-[#F4F4F1] md:text-[#0B0B0B] md:shadow-2xl"
        >
          {/* Scrolling content (z-10). Falling logos (z-20) sit above it. */}
          <div className="relative z-10 h-full overflow-y-auto overscroll-auto">
            <div className="flex min-h-full flex-col">
              <motion.div
                variants={linkVariants}
                className="sticky top-0 z-10 flex shrink-0 items-center justify-between bg-transparent px-8 pb-4 pt-6"
              >
                <span className="flex items-center gap-1.5 text-sm font-semibold text-white md:text-[#0B0B0B]">
                  <img
                    src={falling_logo}
                    className="menu-falling-logo w-10"
                    alt=""
                  />
                </span>
                <button
                  type="button"
                  data-blob
                  onClick={handleClose}
                  aria-label="Close menu"
                  className="relative z-20 -mr-2 flex items-center gap-1 px-2 py-2 text-xs tracking-[0.2em] text-white/60 transition-colors hover:text-white md:mr-0 md:size-11 md:justify-center md:rounded-full md:border md:border-black/30 md:p-0 md:text-black/70 md:hover:text-black"
                >
                  <span className="md:sr-only">CLOSE</span>
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M6 6L18 18M18 6L6 18"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    />
                  </svg>
                </button>
              </motion.div>

              <nav className="-mt-36 flex flex-1 flex-col items-center justify-center gap-1 px-6 py-12 sm:py-16 md:mt-0 md:items-start md:justify-start md:px-8 md:py-4">
                <div className="mb-8 flex flex-col gap-2 md:mb-7 md:gap-1">
                  {navLinks.map((link) => {
                    const isUnderlined = link.href === underlinedHref;
                    return (
                      <motion.a
                        key={link.href}
                        href={link.href}
                        data-blob
                        variants={linkVariants}
                        onClick={(e) => handleNavClick(e, link.href)}
                        onPointerEnter={() => setHoveredHref(link.href)}
                        onPointerLeave={() => setHoveredHref(null)}
                        className={`text-center text-[clamp(3.25rem,7vw,5.5rem)] font-medium leading-[1.15] text-white md:text-left md:text-[2.25rem] md:text-[#0B0B0B] ${
                          link.href === "/" ? "md:hidden" : ""
                        } ${
                          isUnderlined
                            ? "underline decoration-2 underline-offset-[10px] md:underline-offset-[6px]"
                            : ""
                        }`}
                      >
                        {link.name}
                      </motion.a>
                    );
                  })}
                </div>

                <motion.a
                  href="/contact"
                  data-blob
                  variants={linkVariants}
                  onClick={(e) => handleNavClick(e, "/contact")}
                  className="hidden items-center gap-3 rounded-full border border-white/40 px-5 py-2.5 text-sm text-white transition-colors hover:bg-white hover:text-black md:inline-flex md:border-black/40 md:text-black md:hover:bg-black md:hover:text-white"
                >
                  Start your project
                  <ArrowIcon />
                </motion.a>
              </nav>
            </div>
          </div>

          <FallingLogos />
          <BlobCursor originRef={originRef} />
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

function Header({ inverted = false }) {
  const [isOpen, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [atTop, setAtTop] = useState(true);
  const navigateWithCurtain = useCurtainNavigate();
  const location = useLocation();
  const [activeSection, setActiveSection] = useState("/");
  const observerRef = useRef(null);
  const menuOriginRef = useRef(null);
  const hireMorph = useMorphPointer();
  const hireMagnetic = useMagnetic();

  // Tracks scroll position so the desktop bar can compact slightly.
  // Height only, never an abrupt jump.
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > SCROLL_COMPACT_THRESHOLD);
      setAtTop(window.scrollY <= 2);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (location.pathname !== "/") return;

    const sectionEls = HASH_LINKS.map((l) =>
      document.querySelector(l.href),
    ).filter(Boolean);

    if (sectionEls.length === 0) return;

    observerRef.current = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        if (visible.length > 0) {
          setActiveSection(`#${visible[0].target.id}`);
        }
      },
      { rootMargin: "-40% 0px -50% 0px", threshold: 0 },
    );

    sectionEls.forEach((el) => observerRef.current.observe(el));

    return () => observerRef.current?.disconnect();
  }, [location.pathname]);

  const matchedRoute = matchRoute(location.pathname);
  const activeHref = matchedRoute ? matchedRoute.href : activeSection;

  const closeMenu = useCallback(() => setOpen(false), []);

  const handleLogoClick = useCallback(
    (e) => {
      e.preventDefault();
      navigateWithCurtain("/");
    },
    [navigateWithCurtain],
  );

  const handleContactClick = useCallback(
    (e) => {
      e.preventDefault();
      navigateWithCurtain("/contact");
    },
    [navigateWithCurtain],
  );

  const handleMenuToggle = useCallback(
    (e) => {
      const usedMouse =
        e.detail > 0 && !window.matchMedia("(pointer: coarse)").matches;
      menuOriginRef.current =
        !isOpen && usedMouse ? { x: e.clientX, y: e.clientY } : null;
      setOpen((open) => !open);
    },
    [isOpen],
  );

  return (
    <header
      className={`fixed left-0 right-0 top-0 z-50 bg-transparent px-2 py-1 transition-colors duration-300 ease-out ${
        inverted ? "text-black" : "text-white"
      }`}
    >
      {/* Desktop bar: logo + tagline left, Hire us pill + hamburger right */}
      <div
        className={`hidden items-center justify-between px-6 transition-[height] duration-500 ease-out md:flex ${
          scrolled ? "h-[56px]" : "h-[72px]"
        }`}
      >
        <div className="flex items-center gap-5">
          <a
            href="/"
            aria-label="Visiūm Studios home"
            onClick={handleLogoClick}
            className="relative block size-12 shrink-0"
          >
            <img
              src={inverted ? header_logo_black : header_logo}
              alt="Visiūm Studios"
              className="h-full w-full object-contain"
            />
          </a>

          <motion.p
            animate={{
              opacity: location.pathname === "/" && atTop ? 1 : 0,
              y: location.pathname === "/" && atTop ? 0 : -4,
            }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            aria-hidden={location.pathname !== "/" || !atTop}
            className={`text-[10px] font-medium uppercase leading-none tracking-[0.04em] ${location.pathname === "/" && atTop ? "pointer-events-auto" : "pointer-events-none"}`}
          >
            Built by humans.{" "}
            <a
              href="/contact"
              tabIndex={location.pathname === "/" && atTop ? 0 : -1}
              onClick={handleContactClick}
              className="underline decoration-1 underline-offset-[3px] transition-opacity duration-200 hover:opacity-60"
            >
              Talk to one
              <span aria-hidden="true" className="ml-1 inline-block">
                →
              </span>
            </a>
          </motion.p>
        </div>

        <div className="flex items-center gap-3">
          <motion.a
            href="/contact"
            onClick={handleContactClick}
            data-blob
            style={{ x: hireMagnetic.x, y: hireMagnetic.y }}
            onPointerEnter={hireMorph.onPointerEnter}
            onPointerMove={(e) => {
              hireMorph.onPointerMove(e);
              hireMagnetic.onPointerMove(e);
            }}
            onPointerLeave={(e) => {
              hireMorph.onPointerLeave(e);
              hireMagnetic.onPointerLeave(e);
            }}
            className={`group relative isolate inline-flex items-center gap-2 overflow-hidden rounded-full px-5 py-2.5 text-[13px] font-medium transition-colors duration-300 ease-out ${
              inverted
                ? "bg-black text-white hover:bg-black/80"
                : "bg-white text-black hover:bg-white/85"
            }`}
          >
            <motion.span
              aria-hidden="true"
              className="cta-morph"
              style={{
                left: hireMorph.left,
                top: hireMorph.top,
                scale: hireMorph.scale,
              }}
            />
            <span className="relative z-[1] font-[600]">Hire us</span>
            <span className="relative z-[1] transition-transform duration-300 group-hover:translate-x-1">
              <ArrowIcon />
            </span>
          </motion.a>

          <button
            type="button"
            onClick={handleMenuToggle}
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
            className="group flex h-10 w-10 flex-col items-center justify-center gap-[7px] rounded-full border border-current/50"
          >
            <span className="block h-[2.5px] w-6 bg-current" />
            <span className="block h-[2.5px] w-6 origin-right bg-current transition-transform duration-300 ease-out group-hover:scale-x-[0.65]" />
          </button>
        </div>
      </div>

      {/* Mobile bar: items-center centers both children on the same axis.
          The conflicting items-stretch was removed; the button also gets
          self-center so it stays centered even if the parent changes. */}
      <div className="flex h-[72px] items-center justify-between px-6 md:hidden">
        <span className="relative size-10 shrink-0">
          <img
            src={inverted ? header_logo_black : header_logo}
            className="h-full w-full object-contain"
            alt="Visiūm Studios"
          />
        </span>

        <button
          type="button"
          className={`custom-menu-trigger self-center${isOpen ? " custom-menu-trigger--open" : ""}`}
          onClick={handleMenuToggle}
          aria-label={isOpen ? "Close menu" : "Open menu"}
          aria-expanded={isOpen}
        >
          <span />
          <span />
        </button>
      </div>

      <MenuOverlay
        open={isOpen}
        onClose={closeMenu}
        activeHref={activeHref}
        originRef={menuOriginRef}
      />
    </header>
  );
}

export default Header;
