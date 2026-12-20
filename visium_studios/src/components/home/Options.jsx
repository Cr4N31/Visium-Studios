import { useEffect, useRef, useState } from "react";
import MagneticBlobLink from "../../shared/MagneticBlobLink";
import HeaderTagline from "../../shared/HeaderTagline";

// PLACEHOLDERS: pricing and timelines are not confirmed by the business.
// Replace these values once confirmed. Do not publish with placeholders.
const PRICE_TBC = "From $X";
const TIMELINE_TBC = "X weeks";

const OPTIONS = [
  {
    intent: "new",
    tag: "Start up",
    note: "Fixed scope",
    title: "I’m starting something new",
    lead: "Brand, website and first product, built together from zero and ready to launch.",
    items: [
      "Brand identity and naming",
      "Website or product, built",
      "Launch assets and handover",
    ],
    foot: `${PRICE_TBC}. Typically ${TIMELINE_TBC}.`,
  },
  {
    intent: "rebrand",
    tag: "Scale up",
    note: "Fixed scope",
    // Card 2 wording is pending confirmation. Replace title and lead when approved.
    title: "We’ve outgrown our brand",
    lead: "A sharper identity and a website to match, rolled out across everything you ship.",
    items: [
      "Brand audit and repositioning",
      "New visual system and website",
      "Rollout across key touchpoints",
    ],
    foot: `${PRICE_TBC}. Typically ${TIMELINE_TBC}.`,
  },
  {
    intent: "retainer",
    tag: "Retainer",
    note: "Monthly",
    title: "I need a creative team every month",
    lead: "One team on call for design, motion, video and content.",
    items: [
      "Design, motion, video, content",
      "One queue, weekly priorities",
      "Change or pause monthly",
    ],
    foot: "From $X/month. Agreed priorities, flexible renewal.",
    inverted: true,
  },
];

function Arrow() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M3 8h10M9 4l4 4-4 4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ---------- mouse-reactive ribbon background ---------- */

const RIBBON_COLORS = [
  "#f4f4f0",
  "#8a8a94",
  "#ff6aa0",
  "#f4f4f0",
  "#5ee6d0",
  "#8a8a94",
  "#f4f4f0",
];

// Performance budget
const MAX_PIXELS = 320_000; // canvas backing store cap (was 1.2M)
const FRAME_ACTIVE = 33; // ms between draws while the pointer is over the section
const FRAME_IDLE = 50; // ms between draws otherwise
const STEP = 40; // horizontal distance between curve points
const SCROLL_IDLE = 120; // ms without scroll before animation resumes
// quality ladder: [desktop ribbons, mobile ribbons], glow pass on/off
const LEVELS = [
  { n: [12, 7], glow: true },
  { n: [9, 5], glow: false },
  { n: [6, 4], glow: false },
];

function RibbonField({ hostRef }) {
  const cvRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    const cv = cvRef.current;
    if (!host || !cv) return;
    const ctx = cv.getContext("2d");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const m = { x: 0, y: 0, sx: 0, sy: 0, on: false };
    let W = 0,
      H = 0,
      N = 12,
      glow = true,
      lvl = 0,
      grads = [],
      raf = 0,
      resizeRaf = 0,
      last = 0,
      prev = 0,
      frames = 0,
      slow = 0,
      live = false,
      scrolling = false,
      scrollTimer = 0;

    const size = () => {
      W = host.clientWidth;
      H = host.clientHeight;
      if (!W || !H) return;
      const L = LEVELS[lvl];
      N = W < 700 ? L.n[1] : L.n[0];
      glow = L.glow;
      const scale = Math.min(1, Math.sqrt(MAX_PIXELS / (W * H)));
      cv.width = Math.round(W * scale);
      cv.height = Math.round(H * scale);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      grads = Array.from({ length: N }, (_, i) => {
        const g = ctx.createLinearGradient(0, 0, W, 0);
        const off = (i / N) * 0.9;
        RIBBON_COLORS.map((c, k) => [
          (k / (RIBBON_COLORS.length - 1) + off) % 1,
          c,
        ])
          .sort((a, b) => a[0] - b[0])
          .forEach(([p, c]) => g.addColorStop(p, c));
        return g;
      });
    };

    const draw = (t) => {
      ctx.clearRect(0, 0, W, H);
      if (m.on) {
        m.sx += (m.x - m.sx) * 0.15;
        m.sy += (m.y - m.sy) * 0.15;
      }
      const sig2 = 2 * 260 * 260;
      for (let i = 0; i < grads.length; i++) {
        const u = i / (N - 1);
        const base = H * (0.05 + 0.9 * u);
        let px = 0,
          py = 0,
          first = true;
        ctx.beginPath();
        for (let x = -STEP; x <= W + STEP; x += STEP) {
          const nx = x / W;
          const tw = Math.sin(nx * Math.PI * 1.4 + t * 0.25 + u * 2.2);
          let y =
            base +
            Math.sin(nx * 3.1 + t * 0.35 + u * 5.5) * (60 + 120 * u) +
            Math.sin(nx * 6.4 - t * 0.5 + u * 9) * (18 + 30 * tw * tw) +
            tw * (H * 0.09) * (1 - Math.abs(u - 0.5) * 1.2);
          if (m.on) {
            const dx = x - m.sx;
            if (dx > -650 && dx < 650) {
              const w = Math.exp(-(dx * dx) / sig2);
              const dy = m.sy - y;
              y +=
                dy * 0.42 * w * Math.exp(-(dy * dy) / (2 * 340 * 340)) +
                Math.sin(t * 2 + u * 8 + x * 0.01) * 6 * w;
            }
          }
          // midpoint quadratics keep the wider step looking smooth
          if (first) {
            ctx.moveTo(x, y);
            first = false;
          } else {
            ctx.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2);
          }
          px = x;
          py = y;
        }
        ctx.lineTo(px, py);
        ctx.strokeStyle = grads[i];
        if (glow) {
          ctx.globalAlpha = 0.08;
          ctx.lineWidth = 7;
          ctx.stroke();
        }
        ctx.globalAlpha = 0.5;
        ctx.lineWidth = 1.3;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };

    const frame = (ms) => {
      if (!live) {
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(frame);
      const gap = ms - prev;
      prev = ms;
      if (scrolling) return; // no drawing while the page is scrolling

      // adaptive quality: if frames keep arriving late, step down a level
      if (gap < 100) {
        frames++;
        if (gap > 28) slow++;
        if (frames >= 60) {
          if (slow > 18 && lvl < LEVELS.length - 1) {
            lvl++;
            size();
          }
          frames = slow = 0;
        }
      }

      if (ms - last >= (m.on ? FRAME_ACTIVE : FRAME_IDLE)) {
        last = ms;
        draw(ms / 1000);
      }
    };

    size();
    draw(0);

    const ro = new ResizeObserver(() => {
      if (resizeRaf) return;
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = 0;
        size();
        draw(last / 1000);
      });
    });
    ro.observe(host);

    // run the loop only while the section is on screen
    const io = new IntersectionObserver((entries) => {
      live = entries[entries.length - 1].isIntersecting;
      if (live && !still && !raf) {
        prev = performance.now();
        raf = requestAnimationFrame(frame);
      }
    });
    io.observe(host);

    const onScroll = () => {
      scrolling = true;
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => (scrolling = false), SCROLL_IDLE);
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    const onMove = (e) => {
      if (e.pointerType === "touch") return;
      const r = host.getBoundingClientRect();
      m.x = e.clientX - r.left;
      m.y = e.clientY - r.top;
      if (!m.on) {
        m.sx = m.x;
        m.sy = m.y;
      }
      m.on = true;
    };
    const onLeave = () => (m.on = false);
    if (!still) {
      host.addEventListener("pointermove", onMove, { passive: true });
      host.addEventListener("pointerleave", onLeave);
    }

    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(resizeRaf);
      clearTimeout(scrollTimer);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, [hostRef]);

  return (
    <>
      <canvas
        ref={cvRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(120%_80%_at_50%_0%,rgba(11,11,11,0),rgba(11,11,11,.6)_75%)]"
      />
    </>
  );
}

/* ---------- shared magnetic CTA ---------- */

function BookButton({ href, intent, onBook, inverted, children }) {
  return (
    <MagneticBlobLink
      href={href}
      data-intent={intent}
      onClick={(e) => {
        if (onBook) {
          e.preventDefault();
          onBook(intent);
        }
      }}
      className={[
        "group/cta inline-flex self-start rounded-full py-1.5 pl-6 pr-1.5 text-[15px] font-normal no-underline",
        "focus-visible:outline-2 focus-visible:outline-offset-[3px]",
        inverted
          ? "bg-[#0a0a0a] text-[#f4f4f0] focus-visible:outline-[#0a0a0a]"
          : "bg-[#f4f4f0] text-[#0a0a0a] focus-visible:outline-[#f4f4f0]",
      ].join(" ")}
      childrenClassName="inline-flex items-center gap-3.5"
    >
      {children}
      <span
        className={`relative z-[1] grid h-10 w-10 place-items-center rounded-full transition-transform duration-200 group-hover/cta:translate-x-[3px] ${
          inverted
            ? "bg-[#f4f4f0] text-[#0a0a0a]"
            : "bg-[#0a0a0a] text-[#f4f4f0]"
        }`}
      >
        <Arrow />
      </span>
    </MagneticBlobLink>
  );
}

/* ---------- cards ---------- */

function OptionCard({ o, i, shown, settled, bookHref, onBook }) {
  const inv = o.inverted;
  const muted = inv ? "text-[#55555c]" : "text-[#9a9aa2]";
  const body = inv ? "text-[#2a2a2e]" : "text-[#d6d6d2]";
  const rule = inv ? "border-black/15" : "border-white/10";
  const spotRef = useRef(null);
  const pending = useRef(0);

  // one write per frame; the circle is pre-painted, so only a transform moves
  const onMove = (e) => {
    const { clientX, clientY, currentTarget } = e;
    if (pending.current) return;
    pending.current = requestAnimationFrame(() => {
      pending.current = 0;
      if (!spotRef.current) return;
      const r = currentTarget.getBoundingClientRect();
      spotRef.current.style.transform = `translate3d(${clientX - r.left}px, ${clientY - r.top}px, 0)`;
    });
  };

  useEffect(() => () => cancelAnimationFrame(pending.current), []);

  return (
    <article
      id={o.intent === "retainer" ? "monthly-plans" : undefined}
      data-card
      onPointerMove={onMove}
      style={{
        // the stagger only applies to the reveal, not to later hover changes
        transitionDelay:
          shown && !settled ? `${i * 80}ms, ${i * 80}ms, 0ms` : "0ms",
      }}
      className={[
        "group relative z-[1] flex scroll-mt-24 flex-col overflow-hidden rounded-3xl border p-7 min-[961px]:p-8",
        "transition-[opacity,translate,border-color] duration-300 motion-reduce:transition-none",
        shown
          ? "translate-y-0"
          : "translate-y-[18px] !opacity-0 motion-reduce:translate-y-0 motion-reduce:!opacity-100",
        inv
          ? "border-[#f4f4f0] bg-[#f4f4f0] text-[#0a0a0a]"
          : "border-white/10 bg-[#111113]/90 text-[#f4f4f0] hover:border-white/30",
      ].join(" ")}
    >
      {/* cursor spotlight */}
      <span
        ref={spotRef}
        aria-hidden="true"
        className="pointer-events-none absolute -left-[216px] -top-[216px] h-[432px] w-[432px] opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-hover:will-change-transform max-[960px]:hidden"
        style={{
          background: `radial-gradient(closest-side, ${
            inv ? "rgba(0,0,0,.07)" : "rgba(255,255,255,.08)"
          }, transparent)`,
        }}
      />

      {/* tag row: stage on the left, engagement type on the right */}
      <div
        className={`relative mb-6 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.06em] ${muted}`}
      >
        <span className="flex items-center gap-2.5">
          <i className="block h-[7px] w-[7px] rounded-full bg-current" />
          {o.tag}
        </span>
        <span>{o.note}</span>
      </div>

      {/* fixed minimum heights keep title, lead and list aligned across all three cards */}
      <p className="relative m-0 mb-3 text-[clamp(24px,2.1vw,30px)] font-normal leading-[1.12] min-[961px]:min-h-[2.24em]">
        {o.title}
      </p>
      <p
        className={`relative m-0 mb-7 text-base font-light leading-[1.5] min-[961px]:min-h-[4.5em] ${muted}`}
      >
        {o.lead}
      </p>

      <div className={`relative border-t pt-6 ${rule}`}>
        <p
          className={`m-0 font-mono text-[11px] uppercase tracking-[0.06em] ${muted}`}
        >
          Included
        </p>
        <ul
          className={`m-0 mb-7 mt-4 grid list-none gap-3 p-0 text-[15px] font-light leading-[1.35] ${body}`}
        >
          {o.items.map((t) => (
            <li key={t} className="relative pl-7">
              <span
                aria-hidden="true"
                className={`absolute left-[3px] top-[0.28em] h-[10px] w-[5px] rotate-[40deg] border-b-[1.5px] border-r-[1.5px] border-current ${muted}`}
              />
              {t}
            </li>
          ))}
        </ul>
      </div>

      {/* <p className={`m-0 mb-6 mt-auto text-sm font-light ${body}`}>{o.foot}</p> */}

      <BookButton
        href={bookHref}
        intent={o.intent}
        onBook={onBook}
        inverted={inv}
      >
        Book a free call
      </BookButton>
    </article>
  );
}

function AuditBand({ shown, settled, bookHref, onBook }) {
  return (
    <div
      data-audit
      style={{ transitionDelay: shown && !settled ? "240ms" : "0ms" }}
      className={[
        "relative z-[1] mt-4 grid items-center gap-7 rounded-3xl border border-white/10 bg-[#19191b]/90 p-7",
        "transition-[opacity,translate] duration-300 motion-reduce:transition-none",
        "min-[961px]:grid-cols-[1fr_auto] min-[961px]:p-10",
        shown
          ? "translate-y-0 opacity-100"
          : "translate-y-[18px] opacity-0 motion-reduce:translate-y-0 motion-reduce:opacity-100",
      ].join(" ")}
    >
      <div>
        <h2 className="m-0 mb-3.5 font-mono text-[11px] uppercase tracking-[0.06em] text-[#9a9aa2]">
          Not ready to commit?
        </h2>
        <p className="m-0 mb-3.5 text-[clamp(26px,3vw,38px)] font-normal leading-[1.1]">
          Let’s find what’s holding your brand back.
        </p>
        <p className="m-0 max-w-[34em] text-base font-light leading-[1.5] text-[#9a9aa2]">
          Get a free expert review of your brand and website. We’ll flag what
          works, what doesn’t and the practical next steps to make it stronger.
        </p>
      </div>
      <div className="flex flex-col gap-3.5 min-[961px]:items-end min-[961px]:text-right">
        <BookButton href={bookHref} intent="audit" onBook={onBook}>
          Get a free audit
        </BookButton>
        <small className="text-sm font-light text-[#9a9aa2]">
          No commitment. Just useful, actionable feedback.
        </small>
      </div>
    </div>
  );
}

export default function Options({
  bookHref = "https://cal.com/jacekayode/30min",
  onBook,
}) {
  const sectionRef = useRef(null);
  const [shown, setShown] = useState(false);
  const [settled, setSettled] = useState(false);

  // one-time reveal
  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(sectionRef.current);
    return () => io.disconnect();
  }, []);

  // once the staggered reveal has finished, drop the per-card delays
  useEffect(() => {
    if (!shown) return;
    const id = setTimeout(() => setSettled(true), 900);
    return () => clearTimeout(id);
  }, [shown]);

  return (
    <section
      ref={sectionRef}
      id="options"
      aria-labelledby="options-heading"
      className="relative -mt-12 bg-[#0b0b0b] text-[#f4f4f0]"
    >
      <RibbonField hostRef={sectionRef} />

      <div className="relative z-[1] mx-auto max-w-[1320px] px-5 py-24 min-[961px]:px-8 min-[961px]:py-40">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-8 min-[961px]:mb-[72px]">
          <div>
            <h1 className="m-0 mb-5 text-xs text-[#F4F4F1]/75 font-light uppercase leading-none md:text-sm">
              <HeaderTagline theme="dark">Ways to work with us</HeaderTagline>
            </h1>
            <p
              id="options-heading"
              className="m-0 max-w-[11em] text-[clamp(36px,5.2vw,68px)] font-normal leading-[1.02]"
            >
              <span className="font-normal">
                Pick the one that sounds like you.
              </span>
            </p>
          </div>
          <p className="m-0 max-w-[300px] text-[17px] font-light leading-[1.45] text-[#9a9aa2] min-[961px]:text-right">
            Three ways in, from first idea to ongoing support. Each one starts
            with a free call.
          </p>
        </div>

        <div className="relative">
          {/* dim siblings with plain hover selectors (no :has()), opacity only */}
          <div className="grid grid-cols-1 gap-4 min-[961px]:grid-cols-3 min-[961px]:[&:hover>[data-card]]:opacity-60 min-[961px]:[&>[data-card]:hover]:!opacity-100">
            {OPTIONS.map((o, i) => (
              <OptionCard
                key={o.intent}
                o={o}
                i={i}
                shown={shown}
                settled={settled}
                bookHref={bookHref}
                onBook={onBook}
              />
            ))}
          </div>

          <AuditBand
            shown={shown}
            settled={settled}
            bookHref={bookHref}
            onBook={onBook}
          />

          <div className="relative z-[1] mt-8 flex flex-wrap items-center justify-between gap-5 px-2 pt-5 text-base font-light text-[#9a9aa2]">
            <span>
              Not sure which fits? Tell us where you are and we’ll point you to
              the right one.
            </span>
            <a
              href={bookHref}
              data-intent="unsure"
              onClick={(e) => {
                if (onBook) {
                  e.preventDefault();
                  onBook("unsure");
                }
              }}
              className="inline-flex rounded-full border border-white/15 px-4 py-2 text-[#f4f4f0] no-underline transition-colors hover:border-white/35 hover:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f4f4f0]"
            >
              Book a free call
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
