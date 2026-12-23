import { useState, useEffect, useCallback, useRef, memo } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useLocation } from "react-router-dom";
import { useCurtainNavigate } from "../context/CurtainNavigationContext";
import { capabilities } from "../data/capabilitiesPage";
const header_logo = "/assets/logo/fullWhite.png";
const header_logo_black = "/assets/logo/Full Logo, Black - VISIŪM™.png";
const header_logo_white = "/assets/logo/visiumSingleLogoBlack.png";
const falling_logo = header_logo_white;

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Work", href: "/work" },
  { name: "Services", href: "/capabilities" },
  { name: "Studio", href: "/studio" },
  { name: "Insights", href: "/insights" },
  { name: "Contact", href: "/contact" },
];

const HASH_LINKS = navLinks.filter((l) => l.href.startsWith("#"));

const ROUTE_LINKS = navLinks
  .filter((l) => l.href.startsWith("/"))
  .sort((a, b) => b.href.length - a.href.length);

const EXIT_MS = 250;

const PANEL_EASE = [0.22, 1, 0.36, 1];

const BLOB_BASE = 48;
const BLOB_IDLE = 10;
const BLOB_HOVER = 48;
const BLOB_HOVER_TOUCH = 76;

const LOGO_COUNT = 10;
const LOGO_START_DELAY = 500;
const LOGO_SPAWN_GAP = 130;
const GRAVITY = 2400;
const COLLIDER = 0.36;
const RESTITUTION = 0.28;
const MINI_LOGO_SIZE = 28; // falling logo size inside the mini mobile panel

// Scroll distance (px) before the desktop bar shrinks into the glass pill.
const SCROLL_COMPACT_THRESHOLD = 40;

// Shared by every desktop nav item (links and the Services button) so they
// all get identical box metrics and sit on the same vertical center.
const DESKTOP_NAV_ITEM =
  "desktop-nav-link inline-flex items-center uppercase text-[13px] font-light leading-none tracking-[0.1em] transition-opacity duration-200 hover:opacity-60";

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
    } else if (import.meta.env.DEV) {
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

// The mobile glass must not share a wrapper with anything that uses a blend
// mode, or backdrop-filter stops seeing the page behind it. So: a plain
// container -> [glass layer] + [content layer]. The container itself animates
// nothing; it only passes variant names down.
const containerVariants = { hidden: {}, visible: {}, exit: {} };

const contentVariants = {
  hidden: { y: -10, scale: 0.96 },
  visible: {
    y: 0,
    scale: 1,
    transition: {
      duration: 0.35,
      ease: PANEL_EASE,
      delayChildren: 0.08,
      staggerChildren: 0.05,
    },
  },
  exit: { y: -8, scale: 0.97, transition: { duration: 0.2, ease: PANEL_EASE } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: PANEL_EASE },
  },
  exit: { opacity: 0, transition: { duration: 0.15 } },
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
   The layer sits BEHIND the links and above the glass. It uses a colour
   filter rather than a blend mode, because a blend mode here would stop the
   panel's backdrop blur from working.
   The layer is `absolute` so physics bounds are the mini panel's size.
   Bounds are read from clientWidth/clientHeight (not getBoundingClientRect)
   so the panel's entrance scale animation doesn't skew them, and a
   ResizeObserver re-wakes the physics when Services expands or collapses. */
const FallingLogos = memo(function FallingLogos({ inverted }) {
  const layerRef = useRef(null);
  const itemRefs = useRef([]);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer || reduceMotion) return;

    let W = layer.clientWidth;
    let H = layer.clientHeight;

    const bodies = Array.from({ length: LOGO_COUNT }, (_, i) => {
      const size = MINI_LOGO_SIZE * (0.85 + Math.random() * 0.3);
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
      W = layer.clientWidth;
      H = layer.clientHeight;
      // Resting logos keep their old position; clear rest flags so gravity
      // pulls them down to the new floor when the panel grows.
      for (const b of bodies) b.rest = false;
      wake();
    };

    raf = requestAnimationFrame(frame);
    const ro = new ResizeObserver(onResize);
    ro.observe(layer);

    return () => {
      ro.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, [reduceMotion]);

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-3xl"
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
          style={{
            // Black on the light panel, white on the dark one.
            filter: inverted ? "brightness(0)" : "brightness(0) invert(1)",
            mixBlendMode: "normal",
          }}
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
      className="pointer-events-none fixed left-0 top-0 z-[102] rounded-full bg-white mix-blend-difference md:hidden"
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

/* Mobile menu: a compact glass panel that hangs under the header bar.
   The root is pointer-events-none so the header's burger stays tappable;
   only the click-catcher (below the header) and the panel take pointer
   events. Tap outside, Escape, or the burger closes it. */
function MenuOverlay({
  open,
  onClose,
  activeHref,
  originRef,
  inverted = false,
}) {
  const navigateWithCurtain = useCurtainNavigate();
  const location = useLocation();
  const [servicesOpen, setServicesOpen] = useState(false);

  useEffect(() => {
    if (!open) {
      setServicesOpen(false);
    }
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

  if (typeof document === "undefined") return null;

  // Same tint as the desktop dropdown.
  const glassTint = inverted
    ? "border-black/10 bg-[#F4F4F1]/60"
    : "border-white/15 bg-[#0B0B0B]/55";
  const glassText = inverted ? "text-[#0B0B0B]" : "text-white";
  const glassEdge = inverted
    ? "inset 0 1px 0 rgba(255,255,255,0.6), 0 10px 30px rgba(0,0,0,0.18)"
    : "inset 0 1px 0 rgba(255,255,255,0.18), 0 10px 30px rgba(0,0,0,0.18)";
  const rowActive = inverted
    ? "bg-[#0B0B0B] text-[#F4F4F1]"
    : "bg-[#F4F4F1] text-[#0B0B0B]";
  const rowPressed = inverted ? "active:bg-black/10" : "active:bg-white/10";
  const subtle = inverted
    ? "text-black/70 hover:text-black"
    : "text-white/70 hover:text-white";

  return createPortal(
    <>
      <AnimatePresence>
        {open && (
          <div
            key="menu-root"
            className="pointer-events-none fixed inset-0 z-[101] md:hidden"
          >
            {/* Invisible click-catcher below the header: tap outside to close. */}
            <div
              className="pointer-events-auto absolute inset-x-0 bottom-0 top-[76px]"
              onClick={onClose}
              aria-hidden="true"
            />

            <motion.div
              key="menu-panel"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              style={{ transformOrigin: "top right" }}
              className={`pointer-events-auto absolute right-3 top-[76px] w-[min(calc(100vw-1.5rem),300px)] rounded-2xl ${glassText}`}
            >
              {/* Static glass layer: keep backdrop-filter off animated elements. */}
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 rounded-2xl border ${glassTint}`}
                style={{
                  backdropFilter: "blur(24px) saturate(150%)",
                  WebkitBackdropFilter: "blur(24px) saturate(150%)",
                  boxShadow: glassEdge,
                  transform: "translateZ(0)",
                }}
              />

              {/* Content layer: falling logos behind, links in front. */}
              <motion.div
                variants={contentVariants}
                style={{ transformOrigin: "top right" }}
                className="relative rounded-2xl"
              >
                <div className="relative z-10 max-h-[calc(100dvh-96px)] overflow-y-auto overscroll-contain rounded-2xl p-2">
                  <nav aria-label="Mobile" className="flex flex-col gap-0.5">
                    {navLinks.map((link) => {
                      const isHighlighted = link.href === activeHref;
                      const rowClass = `flex w-full items-center justify-between rounded-[12px] px-4 py-3 text-left text-[15px] font-medium leading-[1.3] transition-colors ${
                        isHighlighted ? rowActive : rowPressed
                      }`;

                      if (link.name === "Services") {
                        return (
                          <motion.div key={link.href} variants={itemVariants}>
                            <a
                              href={link.href}
                              role="button"
                              data-blob
                              aria-expanded={servicesOpen}
                              onClick={(e) => {
                                e.preventDefault();
                                setServicesOpen((v) => !v);
                              }}
                              className={rowClass}
                            >
                              {link.name}
                              <svg
                                width="14"
                                height="14"
                                viewBox="0 0 24 24"
                                fill="none"
                                aria-hidden="true"
                                className={`shrink-0 transition-transform duration-200 ${
                                  servicesOpen ? "rotate-180" : ""
                                }`}
                              >
                                <path
                                  d="M5 9l7 7 7-7"
                                  stroke="currentColor"
                                  strokeWidth="1.8"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            </a>
                            <AnimatePresence initial={false}>
                              {servicesOpen && (
                                <motion.div
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: "auto" }}
                                  exit={{ opacity: 0, height: 0 }}
                                  className="flex flex-col overflow-hidden pb-1"
                                >
                                  {capabilities.map((capability) => (
                                    <a
                                      key={capability.id}
                                      href={`/capabilities/${capability.id}`}
                                      data-blob
                                      onClick={(e) =>
                                        handleNavClick(
                                          e,
                                          `/capabilities/${capability.id}`,
                                        )
                                      }
                                      className={`rounded-[12px] py-2.5 pl-8 pr-4 text-[14px] leading-[1.3] transition-colors ${subtle}`}
                                    >
                                      {capability.title}
                                    </a>
                                  ))}
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </motion.div>
                        );
                      }

                      return (
                        <motion.a
                          key={link.href}
                          href={link.href}
                          data-blob
                          variants={itemVariants}
                          onClick={(e) => handleNavClick(e, link.href)}
                          className={rowClass}
                        >
                          {link.name}
                        </motion.a>
                      );
                    })}
                  </nav>

                  <motion.a
                    href="/contact"
                    data-blob
                    variants={itemVariants}
                    onClick={(e) => handleNavClick(e, "/contact")}
                    className={`mt-2 flex items-center justify-between rounded-[12px] border px-4 py-3 text-sm transition-colors ${
                      inverted
                        ? "border-white/30 bg-[#0B0B0B] hover:bg-white text-white"
                        : "border-black/25 bg-[#F4F4F1] hover:bg-black text-black"
                    }`}
                  >
                    Book a free call
                    <ArrowIcon />
                  </motion.a>
                </div>

                <FallingLogos inverted={inverted} />
              </motion.div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Outside the menu wrapper so its blend mode can't break the blur. */}
      {open && <BlobCursor originRef={originRef} />}
    </>,
    document.body,
  );
}

function Header({ inverted = false }) {
  const [isOpen, setOpen] = useState(false);
  const [desktopServicesOpen, setDesktopServicesOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigateWithCurtain = useCurtainNavigate();
  const location = useLocation();
  const [activeSection, setActiveSection] = useState("/");
  const observerRef = useRef(null);
  const menuOriginRef = useRef(null);
  const desktopServicesCloseRef = useRef(null);

  const cancelDesktopServicesClose = useCallback(() => {
    if (desktopServicesCloseRef.current) {
      window.clearTimeout(desktopServicesCloseRef.current);
      desktopServicesCloseRef.current = null;
    }
  }, []);

  const scheduleDesktopServicesClose = useCallback(() => {
    cancelDesktopServicesClose();
    desktopServicesCloseRef.current = window.setTimeout(() => {
      setDesktopServicesOpen(false);
      desktopServicesCloseRef.current = null;
    }, 180);
  }, [cancelDesktopServicesClose]);

  useEffect(
    () => () => cancelDesktopServicesClose(),
    [cancelDesktopServicesClose],
  );

  // Past the threshold the desktop bar shrinks into a frosted glass pill.
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > SCROLL_COMPACT_THRESHOLD);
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

  useEffect(() => {
    cancelDesktopServicesClose();
    setDesktopServicesOpen(false);
  }, [location.pathname, cancelDesktopServicesClose]);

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
  const handleDesktopNavClick = useCallback(
    (e, href) => {
      e.preventDefault();
      if (href.startsWith("/")) {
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
    },
    [location.pathname, navigateWithCurtain],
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

  // Glass tint follows the page: light on inverted (off-white) pages.
  const glass = inverted
    ? "md:border-black/10 md:bg-[#F4F4F1]/60"
    : "md:border-white/15 md:bg-[#0B0B0B]/55";

  // Shared by the scrolled pill and the Services dropdown.
  const glassSurface = `shadow-[0_10px_30px_rgba(0,0,0,0.18)] backdrop-blur-xl backdrop-saturate-150 ${glass}`;

  const dropdownHover = inverted
    ? "hover:bg-[#0B0B0B] hover:text-[#F4F4F1]"
    : "hover:bg-[#F4F4F1] hover:text-[#0B0B0B]";

  return (
    <header
      className={`fixed left-0 right-0 top-0 z-[100] w-full max-w-full px-2 py-1 md:pointer-events-none motion-safe:transition-[padding] motion-safe:duration-500 ${
        scrolled ? "md:px-4 md:pt-3" : ""
      } ${inverted ? "text-black" : "text-white"}`}
    >
      {/* Desktop bar: full width at the top, shrinks into glass on scroll. */}
      <div
        className={`pointer-events-auto relative isolate mx-auto hidden w-full items-center justify-between rounded-2xl border border-transparent ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:transition-[max-width,height,padding] motion-safe:duration-500 md:flex ${
          scrolled
            ? "h-[56px] max-w-[760px] pl-4 pr-6"
            : "h-[72px] max-w-[1600px] px-6"
        }`}
      >
        {/* Glass lives on its own layer so the dropdown can blur the page too. */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute -inset-px -z-10 rounded-2xl border motion-safe:transition-[background-color,border-color,box-shadow,backdrop-filter] motion-safe:duration-500 ${
            scrolled ? glassSurface : "border-transparent"
          }`}
        />
        <div className="flex items-center">
          <a
            href="/"
            aria-label="Visiūm Studios home"
            onClick={handleLogoClick}
            className={`relative block shrink-0 motion-safe:transition-[width,height] motion-safe:duration-500 ${
              scrolled ? "size-28" : "size-36"
            }`}
          >
            <img
              src={inverted ? header_logo_black : header_logo}
              alt="Visiūm Studios"
              className="h-full w-full object-contain"
            />
          </a>
        </div>
        <nav
          aria-label="Primary"
          className={`relative flex items-center motion-safe:transition-[gap] motion-safe:duration-500 ${
            scrolled ? "gap-6 lg:gap-8" : "gap-6 lg:gap-10"
          }`}
        >
          {navLinks
            .filter((link) => link.href !== "/")
            .map((link) =>
              link.name === "Services" ? (
                <div
                  key={link.href}
                  className="relative flex items-center"
                  onMouseEnter={cancelDesktopServicesClose}
                  onMouseLeave={scheduleDesktopServicesClose}
                >
                  <button
                    type="button"
                    data-blob
                    aria-haspopup="menu"
                    aria-expanded={desktopServicesOpen}
                    onMouseEnter={() => {
                      cancelDesktopServicesClose();
                      setDesktopServicesOpen(true);
                    }}
                    onClick={() => setDesktopServicesOpen((value) => !value)}
                    aria-current={link.href === activeHref ? "page" : undefined}
                    className={`${DESKTOP_NAV_ITEM} gap-1 ${
                      link.href === activeHref ? "opacity-100" : "opacity-75"
                    }`}
                  >
                    {link.name}
                    <svg
                      width="10"
                      height="10"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                      className={`shrink-0 transition-transform duration-200 ${
                        desktopServicesOpen ? "rotate-180" : ""
                      }`}
                    >
                      <path
                        d="M5 9l7 7 7-7"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                  <AnimatePresence>
                    {desktopServicesOpen && (
                      <motion.div
                        role="menu"
                        aria-label="Capabilities"
                        initial={{ opacity: 0, y: 8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.98 }}
                        transition={{
                          duration: 0.18,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        onMouseEnter={cancelDesktopServicesClose}
                        onMouseLeave={scheduleDesktopServicesClose}
                        className={`absolute right-0 top-[calc(100%+30px)] w-[280px] rounded-2xl border p-2 ${glassSurface}`}
                      >
                        <span
                          aria-hidden="true"
                          className="absolute -top-[30px] left-0 h-[30px] w-full"
                        />
                        <p className="px-4 pb-2 pt-3 font-mono text-[10px] uppercase tracking-[0.18em] opacity-50">
                          Capabilities
                        </p>
                        {capabilities.map((capability) => (
                          <a
                            key={capability.id}
                            role="menuitem"
                            href={`/capabilities/${capability.id}`}
                            data-blob
                            onClick={(e) => {
                              e.preventDefault();
                              setDesktopServicesOpen(false);
                              navigateWithCurtain(
                                `/capabilities/${capability.id}`,
                              );
                            }}
                            className={`flex items-center justify-between rounded-[12px] px-4 py-3 text-[15px] font-medium transition-colors ${dropdownHover}`}
                          >
                            <span>{capability.title}</span>
                            <ArrowIcon />
                          </a>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleDesktopNavClick(e, link.href)}
                  aria-current={link.href === activeHref ? "page" : undefined}
                  className={`${DESKTOP_NAV_ITEM} ${
                    link.href === activeHref ? "opacity-100" : "opacity-75"
                  }`}
                >
                  {link.name}
                </a>
              ),
            )}
        </nav>
      </div>

      {/* Mobile bar: frosted glass pill. The glass sits on its own layer. */}
      <div className="relative isolate mx-auto mt-2 flex h-[56px] w-full items-center justify-between rounded-2xl pl-4 pr-3 md:hidden">
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 -z-10 rounded-2xl border backdrop-blur-xl backdrop-saturate-150 ${
            inverted
              ? "border-white/50 bg-[#F4F4F1]/60"
              : "border-white/20 bg-white/15"
          }`}
        />
        <span className="relative size-28 shrink-0">
          <img
            src={inverted ? header_logo_black : header_logo}
            className="h-full w-full object-contain"
            alt="Visiūm Studios"
          />
        </span>

        <button
          type="button"
          className="relative size-11 shrink-0 self-center"
          onClick={handleMenuToggle}
          aria-label={isOpen ? "Close menu" : "Open menu"}
          aria-expanded={isOpen}
        >
          {[
            isOpen ? "rotate-45" : "-translate-y-[7px]",
            isOpen ? "opacity-0" : "",
            isOpen ? "-rotate-45" : "translate-y-[7px]",
          ].map((state, i) => (
            <span
              key={i}
              aria-hidden="true"
              className={`absolute left-[11px] top-[21px] h-[2px] w-[22px] rounded-full bg-current transition duration-300 ${state}`}
            />
          ))}
        </button>
      </div>

      <MenuOverlay
        open={isOpen}
        onClose={closeMenu}
        activeHref={activeHref}
        originRef={menuOriginRef}
        inverted={inverted}
      />
    </header>
  );
}

export default Header;
