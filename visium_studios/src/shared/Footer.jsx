import { useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { useReducedMotion } from "framer-motion";

import footer_img from "/assets/logo/fullWhite.png";
import { CONSENT_ACTIVE } from "../lib/consent";

// Shown in production only once an ads or analytics ID is set; always in dev
const SHOW_COOKIE_SETTINGS = CONSENT_ACTIVE || import.meta.env.DEV;

// Flip these to true when you are ready to bring the columns back
const SHOW_BRANDING = false;
const SHOW_DIGITAL = false;

/* ------------------------------------------------------------------ */
/* Eclipse: halftone sphere lit by the cursor, with logo dust on top   */
/* ------------------------------------------------------------------ */

const DUST_SRC = "/assets/logo/Logo Icon - White.png";
const DUST_COUNT = 26;
const DUST_GRAVITY = 2100;
const DUST_START_DELAY = 1000;
const DUST_SPAWN_GAP = 120;
const DUST_COLLIDER = 0.4; // collider radius as a share of the drawn size
const DUST_RESTITUTION = 0.22;
const DUST_STEP = 1 / 120;

// Footer progress: 0 = top edge at the bottom of the viewport, 1 = fully in view
const SPHERE_RISE_START = 0.08;
const SPHERE_RISE_SPAN = 0.62;
const DUST_TRIGGER = 0.3;

const IDLE_AFTER = 2500; // ms without a pointer before the light drifts on its own

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function getGeometry(width, height, rise) {
  const small = width < 768;
  const radius = small
    ? Math.min(width * 0.58, height * 0.3)
    : Math.min(width * 0.34, height * 0.5);
  const eased = 1 - Math.pow(1 - rise, 3);
  return {
    small,
    R: radius,
    cx: width / 2,
    cy: height + radius * (small ? 0.2 : 0.1) + (1 - eased) * radius * 1.15,
  };
}

function makeDust(g, width) {
  const base = g.small ? 24 : 34;
  return Array.from({ length: DUST_COUNT }, (_, index) => {
    const size = base * (0.8 + Math.random() * 0.5);
    const r = size * DUST_COLLIDER;
    const onDome = Math.random() < 0.72;
    return {
      size,
      r,
      x: onDome
        ? g.cx + (Math.random() - 0.5) * g.R * 1.5
        : r + Math.random() * Math.max(width - 2 * r, 1),
      y: -size,
      vx: (Math.random() - 0.5) * 90,
      vy: 60 + Math.random() * 120,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 3,
      spawnAt: DUST_START_DELAY + index * DUST_SPAWN_GAP + Math.random() * 80,
      active: false,
    };
  });
}

function stepDust(bodies, g, width, height, dt, pointer) {
  for (const b of bodies) {
    if (!b.active) continue;

    if (pointer.active) {
      const dx = b.x - pointer.x;
      const dy = b.y - pointer.y;
      const distance = Math.hypot(dx, dy) || 0.0001;
      const influence = b.r + pointer.radius;
      if (distance < influence) {
        const nx = dx / distance;
        const ny = dy / distance;
        const strength = (1 - distance / influence) * 1200;
        b.vx += (nx * strength + pointer.vx * 0.6) * dt;
        b.vy += (ny * strength + pointer.vy * 0.25 - pointer.pulse) * dt;
        b.spin += (pointer.vx * nx - pointer.vy * ny) * 0.004;
      }
    }

    b.vy += DUST_GRAVITY * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.angle += b.spin * dt;
    b.spin *= 0.995;
  }

  for (let iteration = 0; iteration < 3; iteration++) {
    for (let i = 0; i < bodies.length; i++) {
      const a = bodies[i];
      if (!a.active) continue;

      // The dome is a static circle. Dust rests on shallow slopes and slides off steep ones.
      {
        const dx = a.x - g.cx;
        const dy = a.y - g.cy;
        const distance = Math.hypot(dx, dy) || 0.0001;
        const minimum = g.R * 0.99 + a.r;
        if (distance < minimum) {
          const nx = dx / distance;
          const ny = dy / distance;
          a.x = g.cx + nx * minimum;
          a.y = g.cy + ny * minimum;

          const normalVelocity = a.vx * nx + a.vy * ny;
          if (normalVelocity < 0) {
            const k = normalVelocity < -120 ? 1 + DUST_RESTITUTION : 1;
            a.vx -= k * normalVelocity * nx;
            a.vy -= k * normalVelocity * ny;
          }

          const tx = -ny;
          const ty = nx;
          const tangent = a.vx * tx + a.vy * ty;
          if (Math.abs(tangent) < 45 && ny < -0.62) {
            a.vx -= tangent * tx;
            a.vy -= tangent * ty;
            a.spin *= 0.8;
          } else {
            a.vx -= tangent * tx * 0.06;
            a.vy -= tangent * ty * 0.06;
          }
        }
      }

      for (let j = i + 1; j < bodies.length; j++) {
        const b = bodies[j];
        if (!b.active) continue;

        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const minimum = a.r + b.r;
        const distanceSquared = dx * dx + dy * dy;
        if (distanceSquared >= minimum * minimum) continue;

        const distance = Math.sqrt(distanceSquared) || 0.0001;
        const nx = dx / distance;
        const ny = dy / distance;
        const overlap = minimum - distance;
        const aMass = a.r * a.r;
        const bMass = b.r * b.r;
        const totalMass = aMass + bMass;

        a.x -= nx * overlap * (bMass / totalMass);
        a.y -= ny * overlap * (bMass / totalMass);
        b.x += nx * overlap * (aMass / totalMass);
        b.y += ny * overlap * (aMass / totalMass);

        const normalVelocity = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
        if (normalVelocity < 0) {
          const inverseMass = 1 / aMass + 1 / bMass;
          const impulse =
            (-(1 + DUST_RESTITUTION) * normalVelocity) / inverseMass;
          a.vx -= (impulse * nx) / aMass;
          a.vy -= (impulse * ny) / aMass;
          b.vx += (impulse * nx) / bMass;
          b.vy += (impulse * ny) / bMass;
        }
      }

      if (a.x < a.r) {
        a.x = a.r;
        if (a.vx < 0) a.vx *= -0.3;
      } else if (a.x > width - a.r) {
        a.x = width - a.r;
        if (a.vx > 0) a.vx *= -0.3;
      }

      if (a.y > height - a.r) {
        a.y = height - a.r;
        a.vy = a.vy > 150 ? -a.vy * DUST_RESTITUTION : 0;
        a.vx *= 0.94;
      }
    }
  }
}

function drawSphere(ctx, g, lightX, lightY, width, height) {
  const gap = g.small ? 7 : 9;
  const rowHeight = gap * 0.866;
  const { R, cx, cy } = g;
  ctx.clearRect(0, 0, width, height);

  const lx0 = (lightX - cx) / R;
  const ly0 = (lightY - cy) / R;
  const lz0 = 0.85;

  ctx.fillStyle = "#fff";
  ctx.beginPath();

  const top = Math.max(0, cy - R);
  const rows = Math.ceil((height - top) / rowHeight);
  for (let row = 0; row <= rows; row++) {
    const y = top + row * rowHeight;
    const dy = (y - cy) / R;
    if (Math.abs(dy) > 1) continue;

    const start = (row % 2 ? gap / 2 : 0) + ((((cx - R) % gap) + gap) % gap);
    for (let x = start; x < cx + R; x += gap) {
      const dx = (x - cx) / R;
      const d2 = dx * dx + dy * dy;
      if (d2 >= 1) continue;

      const dz = Math.sqrt(1 - d2);
      const lx = lx0 - dx;
      const ly = ly0 - dy;
      const lz = lz0 - dz;
      const ln = Math.hypot(lx, ly, lz);
      let lum = Math.max(0, (dx * lx + dy * ly + dz * lz) / ln);
      lum = Math.pow(lum, 1.15) * 0.95 + Math.pow(1 - dz, 3) * 0.22 + 0.04;

      const dot = gap * 0.5 * Math.min(lum, 1.05);
      if (dot < 0.35) continue;
      ctx.moveTo(x + dot, y);
      ctx.arc(x, y, dot, 0, Math.PI * 2);
    }
  }
  ctx.fill();
}

function drawDust(ctx, bodies, width, height, logo) {
  ctx.clearRect(0, 0, width, height);
  const ready = logo.complete && logo.naturalWidth > 0;
  ctx.strokeStyle = "#fff";
  ctx.fillStyle = "#fff";
  ctx.lineWidth = 1.3;

  for (const b of bodies) {
    if (!b.active) continue;
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.angle);
    if (ready) {
      ctx.drawImage(logo, -b.size / 2, -b.size / 2, b.size, b.size);
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, b.r * 0.85, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function FooterEclipse({ footerRef }) {
  const sphereRef = useRef(null);
  const dustRef = useRef(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const footer = footerRef.current;
    const sphereCanvas = sphereRef.current;
    const dustCanvas = dustRef.current;
    if (!footer || !sphereCanvas || !dustCanvas) return;

    const sphereCtx = sphereCanvas.getContext("2d");
    const dustCtx = dustCanvas.getContext("2d");
    let width = 0;
    let height = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = footer.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      for (const [canvas, ctx] of [
        [sphereCanvas, sphereCtx],
        [dustCanvas, dustCtx],
      ]) {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };

    // Reduced motion: one static, lit sphere. No rise, no dust, no loop.
    if (reduceMotion) {
      const drawStatic = () => {
        resize();
        drawSphere(
          sphereCtx,
          getGeometry(width, height, 1),
          width * 0.62,
          height * 0.5,
          width,
          height,
        );
      };
      const staticObserver = new ResizeObserver(drawStatic);
      staticObserver.observe(footer);
      return () => staticObserver.disconnect();
    }

    const logo = new Image();
    logo.src = DUST_SRC;

    const pointer = {
      tx: window.innerWidth * 0.62,
      ty: window.innerHeight * 0.45,
      sx: window.innerWidth * 0.62,
      sy: window.innerHeight * 0.45,
      vx: 0,
      vy: 0,
      pulse: 0,
      radius: 38,
      lastMove: -1e4,
      lastTime: 0,
    };
    const local = {
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      pulse: 0,
      radius: 38,
    };

    let raf = 0;
    let lastFrame = 0;
    let accumulator = 0;
    let started = false;
    let startedAt = 0;
    let bodies = [];

    const reset = () => {
      raf = 0;
      lastFrame = 0;
      accumulator = 0;
      started = false;
      bodies = [];
      sphereCtx.clearRect(0, 0, width, height);
      dustCtx.clearRect(0, 0, width, height);
    };

    const frame = (now) => {
      const rect = footer.getBoundingClientRect();
      const progress = clamp(
        (window.innerHeight - rect.top) / rect.height,
        0,
        1,
      );

      // Footer is fully below the fold: stop and replay on the next arrival
      if (progress <= 0) {
        reset();
        return;
      }

      const rise = clamp(
        (progress - SPHERE_RISE_START) / SPHERE_RISE_SPAN,
        0,
        1,
      );
      const g = getGeometry(width, height, rise);

      if (!started && progress > DUST_TRIGGER) {
        started = true;
        startedAt = now;
        bodies = makeDust(getGeometry(width, height, 1), width);
      }

      if (now - pointer.lastMove > IDLE_AFTER) {
        pointer.tx = rect.left + width * (0.5 + 0.3 * Math.cos(now * 0.0004));
        pointer.ty = rect.top + height * (0.55 + 0.28 * Math.sin(now * 0.0006));
      }
      pointer.sx += (pointer.tx - pointer.sx) * 0.12;
      pointer.sy += (pointer.ty - pointer.sy) * 0.12;

      local.active = now - pointer.lastMove < IDLE_AFTER;
      local.x = pointer.sx - rect.left;
      local.y = pointer.sy - rect.top;
      local.vx = pointer.vx;
      local.vy = pointer.vy;
      local.pulse = pointer.pulse;
      local.radius = pointer.radius;

      const dt = lastFrame ? Math.min((now - lastFrame) / 1000, 1 / 30) : 0;
      lastFrame = now;

      for (const b of bodies) {
        if (!b.active && now - startedAt >= b.spawnAt) b.active = true;
      }

      accumulator += dt;
      while (accumulator >= DUST_STEP) {
        stepDust(bodies, g, width, height, DUST_STEP, local);
        accumulator -= DUST_STEP;
      }
      pointer.pulse *= 0.9;
      pointer.vx *= 0.9;
      pointer.vy *= 0.9;

      drawSphere(sphereCtx, g, local.x, local.y, width, height);
      drawDust(dustCtx, bodies, width, height, logo);
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (raf) return;
      lastFrame = 0;
      raf = requestAnimationFrame(frame);
    };

    const onPointerMove = (event) => {
      const now = performance.now();
      const dt = Math.max((now - pointer.lastTime) / 1000, 1 / 120);
      const fresh = now - pointer.lastMove < 500;
      pointer.vx = fresh
        ? clamp((event.clientX - pointer.tx) / dt, -3000, 3000)
        : 0;
      pointer.vy = fresh
        ? clamp((event.clientY - pointer.ty) / dt, -3000, 3000)
        : 0;
      pointer.tx = event.clientX;
      pointer.ty = event.clientY;
      pointer.lastTime = now;
      pointer.lastMove = now;
      pointer.radius = event.pointerType === "touch" ? 54 : 38;
    };

    const onPointerDown = (event) => {
      pointer.tx = event.clientX;
      pointer.ty = event.clientY;
      pointer.lastMove = performance.now();
      pointer.radius = event.pointerType === "touch" ? 54 : 38;
      pointer.pulse = event.pointerType === "touch" ? 760 : 520;
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(footer);
    resize();

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) start();
      },
      { threshold: 0 },
    );
    visibilityObserver.observe(footer);

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });

    return () => {
      if (raf) cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [footerRef, reduceMotion]);

  return (
    <>
      <canvas
        ref={sphereRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full"
      />
      <canvas
        ref={dustRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 h-full w-full mix-blend-difference"
      />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Footer                                                              */
/* ------------------------------------------------------------------ */

function Footer() {
  const { pathname } = useLocation();
  const footerRef = useRef(null);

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
    { name: "X", href: "https://x.com/visiumstudios?s=20" },
    //{ name: "YouTube", href: "#" },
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

  const focusClass =
    "focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-white";
  const labelClass = "mb-4 text-xs tracking-[0.04em] text-white/40";
  const linkClass = `block text-xl leading-[1.08] tracking-[-0.02em] text-white transition-opacity duration-200 hover:opacity-50 md:text-2xl ${focusClass}`;
  const smallLinkClass = `block text-sm text-white/60 transition-opacity hover:opacity-60 ${focusClass}`;

  return (
    <footer
      ref={footerRef}
      className="relative isolate min-h-[100dvh] w-full max-w-full overflow-hidden border-t border-white/10 bg-black px-[var(--content-gutter)] pt-24 text-white md:pt-32"
    >
      <FooterEclipse footerRef={footerRef} />

      {/* ================= ALL COLUMNS, ONE GRID ================= */}
      <div className="relative z-10 mx-auto grid w-full max-w-[1600px] grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-4 md:gap-y-12">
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
          <p className="text-xl leading-[1.08] tracking-[-0.02em] text-white md:text-2xl">
            Visiūm Studios
          </p>
          <p className="mt-2 text-sm text-white/40">
            © {new Date().getFullYear()} Visiūm Studios™
          </p>
          <Link to="/privacy" className={`mt-3 ${smallLinkClass}`}>
            Privacy Policy
          </Link>
          {SHOW_COOKIE_SETTINGS && (
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event("open-consent"))}
              className={`mt-1 text-left ${smallLinkClass}`}
            >
              Cookie settings
            </button>
          )}
        </div>

        {/* Contact */}
        <div>
          <p className={labelClass}>Contact</p>
          <a
            href="mailto:hello@visiumstudios.co"
            className={`block break-words text-base leading-[1.08] tracking-[-0.02em] text-white transition-opacity hover:opacity-50 md:text-xl xl:text-2xl ${focusClass}`}
          >
            hello@visiumstudios.co
          </a>
          {/*
          <a
            href="tel:+0000000000"
            className="mt-1 block text-xl leading-none tracking-tight text-white transition-opacity hover:opacity-50 xl:text-2xl"
          >
            +00 000 000 000
          </a>
           */}
        </div>
      </div>

      {/* Wordmark: cropped by the footer, inverts where it crosses the sphere */}
      <img
        src={footer_img}
        alt="Visiūm Studios"
        draggable={false}
        className="pointer-events-none absolute bottom-0 left-1/2 z-[5] w-[min(96vw,1500px)] -translate-x-1/2 translate-y-[14%] select-none mix-blend-difference"
      />
    </footer>
  );
}

export default Footer;
