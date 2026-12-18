import { memo, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import useTouch from "../components/motion/useTouch";

import footer_img from "/assets/logo/fullWhite.png";
import { CONSENT_ACTIVE } from "../lib/consent";

// Shown in production only once an ads or analytics ID is set; always in dev
const SHOW_COOKIE_SETTINGS = CONSENT_ACTIVE || import.meta.env.DEV;

// Flip these to true when you are ready to bring the columns back
const SHOW_BRANDING = false;
const SHOW_DIGITAL = false;

const FALLING_LOGO_COUNT = 18;
const FALLING_LOGO_START_DELAY = 350;
const FALLING_LOGO_SPAWN_GAP = 110;
const FALLING_LOGO_GRAVITY = 2100;
const FALLING_LOGO_COLLIDER = 0.34;
const FALLING_LOGO_RESTITUTION = 0.24;
const MotionFooter = motion.footer;

function stepFooterLogoPhysics(bodies, width, height, dt, pointer) {
  for (const body of bodies) {
    if (!body.active) continue;
    body.previousX = body.x;
    body.previousY = body.y;

    if (pointer.active) {
      const dx = body.x - pointer.x;
      const dy = body.y - pointer.y;
      const distance = Math.sqrt(dx * dx + dy * dy) || 0.0001;
      const influence = body.radius + pointer.radius;

      if (distance < influence) {
        const nx = dx / distance;
        const ny = dy / distance;
        const strength = (1 - distance / influence) * 1200;
        body.vx += (nx * strength + pointer.vx * 0.75) * dt;
        body.vy += (ny * strength + pointer.vy * 0.3 - pointer.pulse) * dt;
        body.angularVelocity += (pointer.vx * nx - pointer.vy * ny) * 0.006;
      }
    }

    body.vy += FALLING_LOGO_GRAVITY * dt;
    body.x += body.vx * dt;
    body.y += body.vy * dt;
    body.angle += body.angularVelocity * dt;
    body.angularVelocity *= 0.995;
  }

  for (let iteration = 0; iteration < 4; iteration++) {
    for (let i = 0; i < bodies.length; i++) {
      const a = bodies[i];
      if (!a.active) continue;

      for (let j = i + 1; j < bodies.length; j++) {
        const b = bodies[j];
        if (!b.active) continue;

        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const minimumDistance = a.radius + b.radius;
        const distanceSquared = dx * dx + dy * dy;
        if (distanceSquared >= minimumDistance * minimumDistance) continue;

        const distance = Math.sqrt(distanceSquared) || 0.0001;
        const nx = dx / distance;
        const ny = dy / distance;
        const overlap = minimumDistance - distance;
        const aMass = a.radius * a.radius;
        const bMass = b.radius * b.radius;
        const totalMass = aMass + bMass;

        a.x -= nx * overlap * (bMass / totalMass);
        a.y -= ny * overlap * (bMass / totalMass);
        b.x += nx * overlap * (aMass / totalMass);
        b.y += ny * overlap * (aMass / totalMass);

        const relativeVelocityX = b.vx - a.vx;
        const relativeVelocityY = b.vy - a.vy;
        const normalVelocity = relativeVelocityX * nx + relativeVelocityY * ny;

        if (normalVelocity < 0) {
          const inverseMass = 1 / aMass + 1 / bMass;
          const impulse =
            (-(1 + FALLING_LOGO_RESTITUTION) * normalVelocity) / inverseMass;
          a.vx -= (impulse * nx) / aMass;
          a.vy -= (impulse * ny) / aMass;
          b.vx += (impulse * nx) / bMass;
          b.vy += (impulse * ny) / bMass;
        }
      }

      if (a.x < a.radius) {
        a.x = a.radius;
        if (a.vx < 0) a.vx *= -0.3;
      } else if (a.x > width - a.radius) {
        a.x = width - a.radius;
        if (a.vx > 0) a.vx *= -0.3;
      }

      if (a.y > height - a.radius) {
        a.y = height - a.radius;
        if (a.vy > 0) {
          a.vy = a.vy > 150 ? -a.vy * FALLING_LOGO_RESTITUTION : 0;
        }
        a.grounded = true;
      }
    }
  }

  for (const body of bodies) {
    if (!body.active) continue;
    if (body.grounded) body.vx *= 0.97;
    const moved = Math.hypot(body.x - body.previousX, body.y - body.previousY);
    body.rest =
      moved < 0.05 &&
      Math.abs(body.vx) < 1 &&
      Math.abs(body.vy) < 1 &&
      Math.abs(body.angularVelocity) < 0.05;
  }
}

const FallingFooterLogos = memo(function FallingFooterLogos({
  fixed,
  revealProgress,
}) {
  const layerRef = useRef(null);
  const itemRefs = useRef([]);
  const reduceMotion = useReducedMotion();
  const pointerRef = useRef({
    active: false,
    x: 0,
    y: 0,
    previousX: 0,
    previousY: 0,
    previousTime: 0,
    vx: 0,
    vy: 0,
    pulse: 0,
    radius: 38,
  });

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer || reduceMotion) return;

    let { width, height } = layer.getBoundingClientRect();
    const isDesktop = window.matchMedia("(min-width: 768px)").matches;
    const baseSize = isDesktop ? 58 : Math.min(46, Math.max(36, width * 0.1));

    const bodies = Array.from({ length: FALLING_LOGO_COUNT }, (_, index) => {
      const size = baseSize * (0.82 + Math.random() * 0.36);
      const element = itemRefs.current[index];
      if (element) {
        element.style.width = `${size}px`;
        element.style.height = `${size}px`;
      }

      return {
        element,
        size,
        radius: size * FALLING_LOGO_COLLIDER,
        x: size / 2 + Math.random() * Math.max(width - size, 1),
        y: -size,
        previousX: 0,
        previousY: 0,
        vx: (Math.random() - 0.5) * 150,
        vy: 140 + Math.random() * 220,
        angle: Math.random() * Math.PI * 2,
        angularVelocity: (Math.random() - 0.5) * 4,
        spawnAt:
          FALLING_LOGO_START_DELAY +
          index * FALLING_LOGO_SPAWN_GAP +
          Math.random() * 80,
        active: false,
        grounded: false,
        rest: false,
      };
    });

    let animationFrame = 0;
    let lastTime = 0;
    let elapsed = 0;
    let accumulator = 0;
    let settledFrames = 0;
    let observer;
    let hasStarted = false;

    const draw = () => {
      for (const body of bodies) {
        if (!body.active || !body.element) continue;
        body.element.style.transform =
          `translate3d(${body.x - body.size / 2}px, ${body.y - body.size / 2}px, 0) ` +
          `rotate(${body.angle}rad)`;
      }
    };

    const frame = (now) => {
      if (!lastTime) lastTime = now;
      const dt = Math.min((now - lastTime) / 1000, 1 / 30);
      lastTime = now;
      elapsed += dt * 1000;

      for (const body of bodies) {
        if (!body.active && elapsed >= body.spawnAt) {
          body.active = true;
          if (body.element) {
            body.element.style.opacity = "1";
          }
        }
      }

      accumulator += dt;
      while (accumulator >= 1 / 120) {
        stepFooterLogoPhysics(
          bodies,
          width,
          height,
          1 / 120,
          pointerRef.current,
        );
        accumulator -= 1 / 120;
      }
      pointerRef.current.pulse *= 0.9;
      draw();

      settledFrames = bodies.every((body) => body.rest) ? settledFrames + 1 : 0;
      if (settledFrames > 40) {
        animationFrame = 0;
        return;
      }
      animationFrame = requestAnimationFrame(frame);
    };

    const start = () => {
      if (!animationFrame) {
        lastTime = 0;
        animationFrame = requestAnimationFrame(frame);
      }
    };

    const onResize = () => {
      const rect = layer.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      start();
    };

    const updatePointer = (event) => {
      const rect = layer.getBoundingClientRect();
      const inside =
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom;

      if (!inside) {
        pointerRef.current.active = false;
        return;
      }

      const pointer = pointerRef.current;
      const now = performance.now();
      const elapsed = pointer.previousTime
        ? Math.max((now - pointer.previousTime) / 1000, 1 / 120)
        : 1 / 120;

      pointer.active = true;
      pointer.previousX = pointer.x || event.clientX - rect.left;
      pointer.previousY = pointer.y || event.clientY - rect.top;
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.vx = (pointer.x - pointer.previousX) / elapsed;
      pointer.vy = (pointer.y - pointer.previousY) / elapsed;
      pointer.previousTime = now;
      pointer.radius = event.pointerType === "touch" ? 54 : 38;
    };

    const onPointerDown = (event) => {
      if (!hasStarted) return;
      updatePointer(event);
      pointerRef.current.pulse = event.pointerType === "touch" ? 760 : 520;
      pointerRef.current.active = true;
      start();
    };

    const onPointerUp = (event) => {
      updatePointer(event);
      pointerRef.current.pulse = event.pointerType === "touch" ? 500 : 260;
    };

    const onPointerMove = (event) => {
      updatePointer(event);
      if (hasStarted) start();
    };

    let unsubscribeReveal;
    if (fixed && revealProgress) {
      unsubscribeReveal = revealProgress.on("change", (progress) => {
        if (progress <= 0 || hasStarted) return;
        hasStarted = true;
        start();
      });
    } else {
      observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting && !hasStarted) {
            hasStarted = true;
            start();
          }
        },
        { threshold: 0.08 },
      );
      observer.observe(layer);
    }
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("resize", onResize);

    return () => {
      observer?.disconnect();
      unsubscribeReveal?.();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("resize", onResize);
      if (animationFrame) cancelAnimationFrame(animationFrame);
    };
  }, [fixed, reduceMotion, revealProgress]);

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
    >
      {Array.from({ length: FALLING_LOGO_COUNT }, (_, index) => (
        <img
          key={index}
          ref={(element) => {
            itemRefs.current[index] = element;
          }}
          src="/assets/logo/Logo Icon - White.png"
          alt=""
          draggable={false}
          className="absolute left-0 top-0 select-none object-contain opacity-0 will-change-transform"
        />
      ))}
    </div>
  );
});

function Footer({ fixed = false, revealRef = null }) {
  const { pathname } = useLocation();
  const reduceMotion = useReducedMotion();
  const isTouch = useTouch();
  const { scrollYProgress } = useScroll({
    target: revealRef,
    offset: ["end end", "end start"],
  });
  const revealClip = useTransform(
    scrollYProgress,
    [0, 1],
    ["inset(100% 0 0 0)", "inset(0 0 0 0)"],
  );
  const themeClasses = {
    shell: "border-white/10 bg-[#0B0B0B] text-white",
    muted: "text-white/40",
    soft: "text-white/60",
    primary: "text-white",
  };

  const siteMap = [
    { name: "Home", href: "/" },
    { name: "Work", href: "/work" },
    { name: "Services", href: "/capabilities" },
    { name: "Studio", href: "/studio" },
    { name: "Insights", href: "/insights" },
    { name: "Contact", href: "/contact" },
  ];

  const branding = [
    { name: "Branding", href: "/branding" },
    { name: "Logo creation", href: "/branding/logo-creation" },
    { name: "Visual identity", href: "/branding/visual-identity" },
    { name: "Brand systems", href: "/branding/brand-systems" },
    { name: "Rebranding", href: "/branding/rebranding" },
    { name: "Art direction", href: "/branding/art-direction" },
    { name: "Positioning", href: "/branding/positioning" },
  ];

  const digital = [
    { name: "Websites", href: "#" },
    { name: "Digital products", href: "#" },
    { name: "UI/UX design", href: "#" },
    { name: "Digital experiences", href: "#" },
  ];

  const connect = [
    {
      name: "Instagram",
      href: "https://www.instagram.com/visiumstudios.co?utm_source=ig_web_button_share_sheet&stkn=ZDNlZDc0MzIxNw==",
    },
    { name: "X", href: "#" },
    { name: "YouTube", href: "#" },
    { name: "LinkedIn", href: "#" },
  ];

  const handleSiteMapClick = (event, name, href) => {
    if (pathname !== href) return;

    const targetId =
      name === "Home" ? "home" : name === "Contact" ? "contact" : null;
    if (!targetId) return;

    const target = document.getElementById(targetId);
    if (!target) return;

    event.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const labelClass = `mb-5 text-[10px] uppercase tracking-[0.25em] ${themeClasses.muted}`;
  const linkClass = `block text-2xl leading-[1] tracking-tight transition-opacity duration-200 hover:opacity-50 ${themeClasses.primary}`;

  return (
    <MotionFooter
      style={
        fixed && !reduceMotion && !isTouch
          ? { clipPath: revealClip }
          : fixed
            ? { clipPath: "inset(0)" }
            : undefined
      }
      className={`${fixed ? "fixed inset-x-0 bottom-0 z-0 h-[100dvh] w-full max-w-full overflow-x-hidden overflow-y-auto pt-24 md:pt-32" : "relative isolate mt-24 min-h-[32rem] w-full max-w-full overflow-x-hidden py-8"} border-t px-[var(--content-gutter)] ${themeClasses.shell}`}
    >
      {/* ================= ALL COLUMNS, ONE GRID ================= */}
      <div className="relative z-10 mx-auto grid w-full max-w-[1600px] grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
        {/* Site Map */}
        <div>
          <p className={labelClass}>Site map</p>
          <div>
            {siteMap.map((link) => (
              <Link
                key={link.name}
                to={link.href}
                onClick={(event) =>
                  handleSiteMapClick(event, link.name, link.href)
                }
                className={linkClass}
              >
                {link.name}
              </Link>
            ))}
          </div>
        </div>

        {/* Branding (hidden for now) */}
        {SHOW_BRANDING && (
          <div>
            <p className={labelClass}>Branding</p>
            <div>
              {branding.map((link) => (
                <Link key={link.name} to={link.href} className={linkClass}>
                  {link.name}
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Digital (hidden for now) */}
        {SHOW_DIGITAL && (
          <div>
            <p className={labelClass}>Digital</p>
            <div>
              {digital.map((link) => (
                <a key={link.name} href={link.href} className={linkClass}>
                  {link.name}
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Connect */}
        <div>
          <p className={labelClass}>Connect</p>
          <div>
            {connect.map((link) => (
              <a
                key={link.name}
                href={link.href}
                target={link.href.startsWith("http") ? "_blank" : undefined}
                rel="noreferrer"
                className={linkClass}
              >
                {link.name}
              </a>
            ))}
          </div>
        </div>

        {/* Studio */}
        <div>
          <p className={labelClass}>Studio</p>
          <p
            className={`text-2xl leading-none tracking-tight ${themeClasses.primary}`}
          >
            Visiūm Studios
          </p>
          <p className={`mt-2 text-sm ${themeClasses.muted}`}>
            © {new Date().getFullYear()} Visiūm Studios™
          </p>
          <Link
            to="/privacy"
            className={`mt-3 block text-sm transition-opacity hover:opacity-60 ${themeClasses.soft}`}
          >
            Privacy Policy
          </Link>
          {SHOW_COOKIE_SETTINGS && (
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event("open-consent"))}
              className={`mt-1 block text-sm transition-opacity hover:opacity-60 ${themeClasses.soft}`}
            >
              Cookie settings
            </button>
          )}
        </div>

        {/* Contact */}
        <div>
          <p className={labelClass}>Contact</p>
          <a
            href="mailto:hello@visiumstudios.com"
            className={`block break-words text-xl leading-none tracking-tight transition-opacity hover:opacity-50 xl:text-2xl ${themeClasses.primary}`}
          >
            hello@visiumstudios.com
          </a>
          {/*
          <a
            href="tel:+0000000000"
            className={`mt-1 block text-xl leading-none tracking-tight transition-opacity hover:opacity-50 xl:text-2xl ${themeClasses.primary}`}
          >
            +00 000 000 000
          </a>
           */}
        </div>
      </div>

      <div className="relative z-10 flex items-center justify-center">
        <img
          src={footer_img}
          className="mt-16 w-full max-w-[500px]"
          alt="Visiūm Studios"
        />
      </div>
      <FallingFooterLogos fixed={fixed} revealProgress={scrollYProgress} />
    </MotionFooter>
  );
}

export default Footer;
