import { useEffect, useRef, useState } from "react";
import MagneticBlobLink from "../../shared/MagneticBlobLink";
import { gridStyle, useGridSync } from "../../shared/gridBackground";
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
      N = 34,
      grads = [],
      raf = 0,
      live = true;

    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = host.clientWidth;
      H = host.clientHeight;
      N = W < 700 ? 20 : 34;
      cv.width = W * dpr;
      cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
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
        m.sx += (m.x - m.sx) * 0.08;
        m.sy += (m.y - m.sy) * 0.08;
      }
      const sig2 = 2 * 260 * 260;
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i < N; i++) {
          const u = i / (N - 1);
          const base = H * (0.05 + 0.9 * u);
          ctx.beginPath();
          for (let x = -20; x <= W + 20; x += 12) {
            const nx = x / W;
            const tw = Math.sin(nx * Math.PI * 1.4 + t * 0.25 + u * 2.2);
            let y =
              base +
              Math.sin(nx * 3.1 + t * 0.35 + u * 5.5) * (60 + 120 * u) +
              Math.sin(nx * 6.4 - t * 0.5 + u * 9) * (18 + 30 * tw * tw) +
              tw * (H * 0.09) * (1 - Math.abs(u - 0.5) * 1.2);
            if (m.on) {
              const dx = x - m.sx;
              const w = Math.exp(-(dx * dx) / sig2);
              const dy = m.sy - y;
              y +=
                dy * 0.42 * w * Math.exp(-(dy * dy) / (2 * 340 * 340)) +
                Math.sin(t * 2 + u * 8 + x * 0.01) * 6 * w;
            }
            if (x === -20) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = grads[i];
          ctx.globalAlpha = pass === 0 ? 0.05 : 0.3;
          ctx.lineWidth = pass === 0 ? 7 : 1.1;
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    };

    const frame = (ms) => {
      draw(ms / 1000);
      raf = live && !still ? requestAnimationFrame(frame) : 0;
    };
    const start = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    size();
    draw(0);
    if (!still) start();

    const ro = new ResizeObserver(() => {
      size();
      if (still) draw(0);
    });
    ro.observe(host);

    // pause the loop while the section is off screen
    const io = new IntersectionObserver(([e]) => {
      live = e.isIntersecting;
      if (live && !still) start();
    });
    io.observe(host);

    const onMove = (e) => {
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
      host.addEventListener("pointermove", onMove);
      host.addEventListener("pointerleave", onLeave);
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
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
      childrenClassName="inline-flex items-center gap-3.5 transition-[gap] duration-300 group-hover/cta:gap-[18px]"
    >
      {children}
      <span
        className={`relative z-[1] grid h-10 w-10 place-items-center rounded-full transition-transform duration-300 group-hover/cta:translate-x-[3px] ${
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

function OptionCard({ o, i, shown, bookHref, onBook }) {
  const inv = o.inverted;
  const muted = inv ? "text-[#55555c]" : "text-[#9a9aa2]";
  const body = inv ? "text-[#2a2a2e]" : "text-[#d6d6d2]";
  const rule = inv ? "border-black/15" : "border-white/10";
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  return (
    <article
      id={o.intent === "retainer" ? "monthly-plans" : undefined}
      data-card
      onPointerMove={onMove}
      style={{
        transitionDelay: shown ? `${i * 120}ms, ${i * 120}ms, 0ms, 0ms` : "0ms",
      }}
      className={[
        "group relative z-[1] flex scroll-mt-24 flex-col overflow-hidden rounded-3xl border p-7 min-[961px]:p-8",
        "transition-[opacity,transform,filter,border-color] duration-[350ms] motion-reduce:transition-none",
        shown
          ? "translate-y-0 opacity-100"
          : "translate-y-[18px] opacity-0 motion-reduce:translate-y-0 motion-reduce:opacity-100",
        inv
          ? "border-[#f4f4f0] bg-[#f4f4f0] text-[#0a0a0a]"
          : "border-white/10 bg-[#111113]/60 text-[#f4f4f0] backdrop-blur-[12px] hover:border-white/30",
      ].join(" ")}
    >
      {/* cursor spotlight */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 max-[960px]:hidden"
        style={{
          background: `radial-gradient(360px circle at var(--mx, 50%) var(--my, 0%), ${
            inv ? "rgba(0,0,0,.07)" : "rgba(255,255,255,.08)"
          }, transparent 60%)`,
        }}
      />

      {/* tag row: stage on the left, engagement type on the right */}
      <div
        className={`mb-6 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.06em] ${muted}`}
      >
        <span className="flex items-center gap-2.5">
          <i className="block h-[7px] w-[7px] rounded-full bg-current" />
          {o.tag}
        </span>
        <span>{o.note}</span>
      </div>

      {/* fixed minimum heights keep title, lead and list aligned across all three cards */}
      <p className="m-0 mb-3 text-[clamp(24px,2.1vw,30px)] font-normal leading-[1.12] min-[961px]:min-h-[2.24em]">
        {o.title}
      </p>
      <p
        className={`m-0 mb-7 text-base font-light leading-[1.5] min-[961px]:min-h-[4.5em] ${muted}`}
      >
        {o.lead}
      </p>

      <div className={`border-t pt-6 ${rule}`}>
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

function AuditBand({ shown, bookHref, onBook }) {
  return (
    <div
      data-audit
      style={{ transitionDelay: shown ? "360ms, 360ms" : "0ms" }}
      className={[
        "relative z-[1] mt-4 grid items-center gap-7 rounded-3xl border border-white/10 bg-white/[0.06] p-7 backdrop-blur-[12px]",
        "transition-[opacity,transform] duration-[350ms] motion-reduce:transition-none",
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

export default function Options({ bookHref = "/startaproject", onBook }) {
  const sectionRef = useRef(null);
  useGridSync(sectionRef);
  const [shown, setShown] = useState(false);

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

  return (
    <section
      ref={sectionRef}
      id="options"
      aria-labelledby="options-heading"
      className="relative -mt-12 text-[#f4f4f0]"
      style={gridStyle}
    >
      <RibbonField hostRef={sectionRef} />

      <div className="relative z-[1] mx-auto max-w-[1320px] px-5 py-24 min-[961px]:px-8 min-[961px]:py-40">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-8 min-[961px]:mb-[72px]">
          <div>
            <h1 className="m-0 mb-5 text-[13px] uppercase font-light text-[#9a9aa2]">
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
          <div className="grid grid-cols-1 gap-4 min-[961px]:grid-cols-3 [&:has([data-card]:hover)_[data-card]:not(:hover)]:min-[961px]:brightness-[.6]">
            {OPTIONS.map((o, i) => (
              <OptionCard
                key={o.intent}
                o={o}
                i={i}
                shown={shown}
                bookHref={bookHref}
                onBook={onBook}
              />
            ))}
          </div>

          <AuditBand shown={shown} bookHref={bookHref} onBook={onBook} />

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
