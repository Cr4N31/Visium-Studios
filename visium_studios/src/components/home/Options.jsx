import { useCallback, useEffect, useRef, useState } from "react";
import MagneticBlobLink from "../../shared/MagneticBlobLink";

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
    price: PRICE_TBC,
    timeline: TIMELINE_TBC,
    items: [
      "Brand identity and naming",
      "Website or product, built",
      "Launch assets and handover",
    ],
  },
  {
    intent: "rebrand",
    tag: "Scale up",
    note: "Fixed scope",
    // Card 2 wording is pending confirmation. Replace title and lead when approved.
    title: "[Card 2 title pending]",
    lead: "[Card 2 description pending]",
    price: PRICE_TBC,
    timeline: TIMELINE_TBC,
    items: [
      "Brand audit and repositioning",
      "New visual system and website",
      "Rollout across key touchpoints",
    ],
  },
  {
    intent: "retainer",
    tag: "Retainer",
    note: "Monthly",
    title: "I need a creative team every month.",
    lead: "One team on call for design, motion, video and content.",
    price: "From $X/month",
    timeline: TIMELINE_TBC,
    items: [
      "Design, motion, video, content",
      "One queue, weekly priorities",
      "Change or pause monthly",
    ],
    inverted: true,
  },
];

const clamp = (n) => Math.max(0, Math.min(1, n));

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

function OptionCard({ o, i, shown, bookHref, onBook }) {
  const inv = o.inverted;
  const muted = inv ? "text-[#55555c]" : "text-[#9a9aa2]";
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
        "group relative z-[1] flex scroll-mt-24 flex-col overflow-hidden rounded-3xl border p-7",
        "transition-[opacity,transform,filter,border-color] duration-[350ms] motion-reduce:transition-none",
        shown
          ? "translate-y-0 opacity-100"
          : "translate-y-[18px] opacity-0 motion-reduce:translate-y-0 motion-reduce:opacity-100",
        inv
          ? "border-[#f4f4f0] bg-[#f4f4f0] text-[#0a0a0a]"
          : "border-white/10 bg-[#111113] text-[#f4f4f0] hover:border-white/30",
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
        className={`mb-8 flex items-center justify-between font-mono text-xs ${muted}`}
      >
        <span className="flex items-center gap-2.5">
          <i className="block h-[7px] w-[7px] rounded-full bg-current" />
          {o.tag}
        </span>
        <span>{o.note}</span>
      </div>

      {/* fixed minimum heights keep title, lead and list aligned across all three cards */}
      <h3 className="m-0 mb-3 text-[clamp(22px,2vw,26px)] font-normal leading-[1.1] tracking-[-0.03em] min-[961px]:min-h-[2.2em]">
        {o.title}
      </h3>
      <p
        className={`m-0 mb-5 text-base font-light leading-[1.45] min-[961px]:min-h-[4.4em] ${muted}`}
      >
        {o.lead}
      </p>

      {/* commercial summary: starting price and typical timeline */}
      <dl className={`m-0 mb-5 grid grid-cols-2 gap-4 border-t pt-4 ${rule}`}>
        <div>
          <dt className={`mb-1 font-mono text-xs ${muted}`}>Starting price</dt>
          <dd className="m-0 text-lg font-normal leading-[1.2] tracking-[-0.02em]">
            {o.price}
          </dd>
        </div>
        <div>
          <dt className={`mb-1 font-mono text-xs ${muted}`}>
            Typical timeline
          </dt>
          <dd className="m-0 text-lg font-normal leading-[1.2] tracking-[-0.02em]">
            {o.timeline}
          </dd>
        </div>
      </dl>

      <ul
        className={`m-0 mb-6 grid list-none gap-2 border-t p-0 pt-4 text-sm font-light leading-[1.35] ${rule}`}
      >
        {o.items.map((t) => (
          <li key={t} className="relative pl-[18px]">
            <span
              aria-hidden="true"
              className="absolute left-0 top-[0.6em] h-px w-[7px] bg-current"
            />
            {t}
          </li>
        ))}
      </ul>

      <MagneticBlobLink
        href={bookHref}
        data-intent={o.intent}
        onClick={(e) => {
          if (onBook) {
            e.preventDefault();
            onBook(o.intent);
          }
        }}
        className={[
          "group/cta mt-auto inline-flex self-start rounded-full py-1.5 pl-6 pr-1.5 text-[15px] font-normal no-underline",
          "focus-visible:outline-2 focus-visible:outline-offset-[3px]",
          inv
            ? "bg-[#0a0a0a] text-[#f4f4f0] focus-visible:outline-[#0a0a0a]"
            : "bg-[#f4f4f0] text-[#0a0a0a] focus-visible:outline-[#f4f4f0]",
        ].join(" ")}
        childrenClassName="inline-flex items-center gap-3.5 transition-[gap] duration-300 group-hover/cta:gap-[18px]"
      >
        Book a free call
        <span
          className={`relative z-[1] grid h-10 w-10 place-items-center rounded-full transition-transform duration-300 group-hover/cta:translate-x-[3px] ${
            inv ? "bg-[#f4f4f0] text-[#0a0a0a]" : "bg-[#0a0a0a] text-[#f4f4f0]"
          }`}
        >
          <Arrow />
        </span>
      </MagneticBlobLink>
    </article>
  );
}

export default function Options({ bookHref = "/call-page", onBook }) {
  const sectionRef = useRef(null);
  const weaveRef = useRef(null);
  const footRef = useRef(null);
  const linkRef = useRef(null);
  const mainRef = useRef(null);
  const glowRef = useRef(null);
  const dotRef = useRef(null);
  const haloRef = useRef(null);
  const geoRef = useRef(null);
  const lenRef = useRef(0);
  const [shown, setShown] = useState(false);
  const [d, setD] = useState("");

  const reduce = () =>
    typeof matchMedia !== "undefined" &&
    matchMedia("(prefers-reduced-motion: reduce)").matches;

  // one-time reveal
  useEffect(() => {
    if (reduce() || !("IntersectionObserver" in window)) {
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

  // line progress: draws on scroll, dot leads, pulses on arrival at the CTA
  const update = useCallback(() => {
    const len = lenRef.current;
    const g = geoRef.current;
    const main = mainRef.current;
    if (!len || !g || !main) return;
    const top = weaveRef.current.getBoundingClientRect().top;
    const p = reduce()
      ? 1
      : clamp((0.8 * innerHeight - (top + g.S.y)) / (g.end.y - g.S.y + 60));
    const vis = p > 0.004 ? 1 : 0;
    [main, glowRef.current].forEach((el) => {
      el.style.strokeDashoffset = len * (1 - p);
      el.style.opacity = vis;
    });
    const pt = main.getPointAtLength(len * p);
    [dotRef.current, haloRef.current].forEach((el) => {
      el.setAttribute("cx", pt.x);
      el.setAttribute("cy", pt.y);
      el.style.opacity = vis;
    });
    const done = p > 0.985;
    haloRef.current.classList.toggle("opt-pulse", done);
    linkRef.current.classList.toggle("!border-[#f4f4f0]", done);
  }, []);

  // build the path from real card and footer positions
  const build = useCallback(() => {
    const wv = weaveRef.current;
    if (!wv || innerWidth <= 960) {
      lenRef.current = 0;
      setD("");
      return;
    }
    const [c1, c2, c3] = wv.querySelectorAll("[data-card]");
    const foot = footRef.current;
    const link = linkRef.current;
    const g12 = (c1.offsetLeft + c1.offsetWidth + c2.offsetLeft) / 2;
    const g23 = (c2.offsetLeft + c2.offsetWidth + c3.offsetLeft) / 2;
    const H = c3.offsetTop + c3.offsetHeight;
    const k = 0.7; // loop size
    const r = 60 * k,
      a = 30.9 * k,
      h = 18.5 * k,
      ex = 43 * k,
      ey = 26 * k;
    const X1 = { x: g12 - 10, y: -50 };
    const X2 = { x: g23 - 20, y: H + 60 };
    const S = { x: X1.x - 190, y: -150 };
    const end = {
      x: foot.offsetLeft + link.offsetLeft - 28,
      y: foot.offsetTop + link.offsetTop + link.offsetHeight / 2,
    };
    const E1 = { x: X1.x - ex, y: X1.y + ey },
      O1 = { x: X1.x + ex, y: X1.y + ey };
    const E2 = { x: X2.x - ex, y: X2.y - ey },
      O2 = { x: X2.x + ex, y: X2.y - ey };
    geoRef.current = { S, end };
    setD(
      `M${S.x} ${S.y} C${S.x + 30} ${S.y + 110} ${E1.x - 60} ${E1.y + 36} ${E1.x} ${E1.y}` +
        ` L${X1.x} ${X1.y} L${X1.x + a} ${X1.y - h} A${r} ${r} 0 1 0 ${X1.x - a} ${X1.y - h} L${X1.x} ${X1.y} L${O1.x} ${O1.y}` +
        ` C${O1.x + 60} ${O1.y + 36} ${E2.x - 60} ${E2.y - 36} ${E2.x} ${E2.y}` +
        ` L${X2.x} ${X2.y} L${X2.x + a} ${X2.y + h} A${r} ${r} 0 1 1 ${X2.x - a} ${X2.y + h} L${X2.x} ${X2.y} L${O2.x} ${O2.y}` +
        ` C${O2.x + 60} ${O2.y - 36} ${end.x - 140} ${end.y} ${end.x} ${end.y}`,
    );
  }, []);

  useEffect(() => {
    build();
    const ro = new ResizeObserver(build);
    ro.observe(weaveRef.current);
    document.fonts?.ready?.then(build);
    addEventListener("resize", build);
    return () => {
      ro.disconnect();
      removeEventListener("resize", build);
    };
  }, [build]);

  // measure the new path, then keep progress in sync with scroll
  useEffect(() => {
    if (!d || !mainRef.current) return;
    const len = mainRef.current.getTotalLength();
    lenRef.current = len;
    [mainRef.current, glowRef.current].forEach(
      (el) => (el.style.strokeDasharray = len),
    );
    update();
  }, [d, update]);

  useEffect(() => {
    addEventListener("scroll", update, { passive: true });
    return () => removeEventListener("scroll", update);
  }, [update]);

  return (
    <section
      ref={sectionRef}
      id="options"
      aria-labelledby="options-heading"
      className="relative -mt-12 bg-[#0a0a0a] text-[#f4f4f0]"
      style={{
        backgroundImage:
          "linear-gradient(rgba(255,255,255,.07) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.07) 1px, transparent 1px)",
        backgroundSize: "80px 80px",
        backgroundPosition: "-1px -1px",
      }}
    >
      <style>{`
        @keyframes opt-pulse{0%{transform:scale(.7);opacity:1}100%{transform:scale(1.7);opacity:0}}
        .opt-pulse{animation:opt-pulse 2s ease-out infinite;transform-box:fill-box;transform-origin:center}
        @media (prefers-reduced-motion:reduce){.opt-pulse{animation:none}}
      `}</style>

      <div className="mx-auto max-w-[1320px] px-5 py-24 min-[961px]:px-8 min-[961px]:py-40">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-8 min-[961px]:mb-[72px]">
          <div>
            <p className="m-0 mb-5 text-[13px] uppercase font-light text-[#9a9aa2]">
              Ways to work with us
            </p>
            <p
              id="options-heading"
              className="m-0 max-w-[11em] text-[clamp(36px,5.2vw,68px)] font-normal leading-[1.02] tracking-[-0.035em]"
            >
              Pick the one that sounds like you.
            </p>
          </div>
          <p className="m-0 max-w-[300px] text-[17px] font-light leading-[1.45] text-[#9a9aa2] min-[961px]:text-right">
            Three ways in, from first idea to ongoing support. Each one starts
            with a free call.
          </p>
        </div>

        <div ref={weaveRef} className="relative mt-0 min-[961px]:mt-[150px]">
          {/* the twirling line sits behind the cards, so it threads through them */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 z-0 hidden h-full w-full overflow-visible min-[961px]:block"
          >
            {d && (
              <g fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path d={d} stroke="rgba(255,255,255,.07)" strokeWidth="12" />
                <path
                  ref={glowRef}
                  d={d}
                  stroke="rgba(255,255,255,.16)"
                  strokeWidth="20"
                />
                <path ref={mainRef} d={d} stroke="#f4f4f0" strokeWidth="9" />
                <circle ref={haloRef} r="20" fill="rgba(255,255,255,.16)" />
                <circle ref={dotRef} r="9" fill="#f4f4f0" />
              </g>
            )}
          </svg>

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

          <div
            ref={footRef}
            className="relative z-[1] mt-8 flex flex-wrap items-center justify-between gap-5 px-2 pt-5 text-base font-light text-[#9a9aa2]"
          >
            <span>
              Not sure which fits? Tell us where you are and we’ll point you to
              the right one.
            </span>
            <a
              ref={linkRef}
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
