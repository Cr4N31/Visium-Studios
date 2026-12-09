import { useEffect, useRef } from "react";
import { useReducedMotion, useScroll, useSpring } from "framer-motion";
import { testimonials } from "../../data/testimonials";

/* ------------------------------------------------------------------ */
/* Tunables                                                            */
/* ------------------------------------------------------------------ */
const SMALL = { w: 230, h: 130 }; // collapsed box (px)
const OPEN = { maxW: 1100, hDesktop: 420, hMobile: 540, margin: 32 }; // expanded card
const SIZE_END = 0.22; // box finishes growing at this scroll progress
const CONTENT_START = 0.42; // content starts fading in (in terms of growth progress)
const STAGGER = 0.08; // delay between content items
const HOLD = 0.25; // share of each swipe step where the card rests
const TEXT_W = 640; // width of the quote column, used to place the quote marks

// Scrub statement
const SCRUB_TRAIL = 3; // words in the grey to solid gradient
const SCRUB_BASE = "#3b3b3b";
const SCRUB_INK = "#eeeeee";
const SCRUB_ACCENT = "#5fd49a";
const STATEMENT = [
  { text: "Launching is just the beginning. We stay with you " },
  { text: "after launch,", accent: true },
  {
    text: " keep your product fast, safe and up to date, and help you grow it with a strategy built for your business.",
  },
];

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */
const clamp = (v) => Math.max(0, Math.min(1, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

/**
 * Smoothed 0 to 1 progress through a tall section, reported to a callback.
 * Native scroll drives it, a spring gives the floaty feel, and reduced
 * motion users get the raw value with no smoothing.
 */
function useScrubbedProgress(ref, onProgress) {
  const reduce = useReducedMotion();
  const latest = useRef(onProgress);
  latest.current = onProgress;

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  const spring = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.0004,
  });

  useEffect(() => {
    const source = reduce ? scrollYProgress : spring;
    const run = () => latest.current(source.get());
    run();
    const off = source.on("change", run);
    window.addEventListener("resize", run);
    return () => {
      off();
      window.removeEventListener("resize", run);
    };
  }, [reduce, scrollYProgress, spring]);
}

/* ------------------------------------------------------------------ */
/* Word by word scrub paragraph                                        */
/* ------------------------------------------------------------------ */
const words = STATEMENT.flatMap((seg) =>
  seg.text
    .split(/\s+/)
    .filter(Boolean)
    .map((t) => ({ t, accent: !!seg.accent })),
);

function ScrubStatement() {
  const sectionRef = useRef(null);
  const wordEls = useRef([]);

  useEffect(() => {
    wordEls.current = [...sectionRef.current.querySelectorAll("[data-w]")];
  }, []);

  useScrubbedProgress(sectionRef, (cur) => {
    const q = clamp(cur / 0.85) * (words.length + SCRUB_TRAIL);
    wordEls.current.forEach((el, i) => {
      const l = clamp((q - i) / SCRUB_TRAIL);
      const tone = words[i].accent ? SCRUB_ACCENT : SCRUB_INK;
      el.style.color = `color-mix(in srgb, ${tone} ${(l * 100).toFixed(1)}%, ${SCRUB_BASE})`;
    });
  });

  return (
    // The negative margin pulls this section up into the empty tail of the
    // card stage above, which tightens the gap between the two.
    <div ref={sectionRef} className="relative -mt-[40vh] h-[260vh]">
      <div className="sticky top-0 grid h-svh place-items-center px-6">
        <p className="m-0 max-w-[900px] text-balance text-center text-[clamp(26px,4.4vw,48px)] font-medium leading-[1.16] tracking-[-0.025em]">
          {words.map((w, i) => (
            <span key={i}>
              {i > 0 && " "}
              <span data-w style={{ color: SCRUB_BASE }}>
                {w.t}
              </span>
            </span>
          ))}
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Testimonials                                                        */
/* ------------------------------------------------------------------ */
function Testimonials({ items = testimonials, statement = true }) {
  const trackRef = useRef(null);
  const cardRef = useRef(null);
  const draw = useRef(null);

  // Cache the animated elements once and build the per-frame draw function.
  // All the per-frame work writes straight to the DOM, so scrolling never
  // triggers a React re-render.
  useEffect(() => {
    const card = cardRef.current;
    const markL = card.querySelector("[data-mark-l]");
    const markR = card.querySelector("[data-mark-r]");
    const dotsWrap = card.querySelector("[data-dots]");
    const dots = [...card.querySelectorAll("[data-dot]")];
    const slides = [...card.querySelectorAll("[data-slide]")];
    const parts = [...card.querySelectorAll("[data-s]")];
    const n = slides.length;

    draw.current = (cur) => {
      const vw = window.innerWidth;
      const ow = Math.min(OPEN.maxW, vw - OPEN.margin);
      const oh = vw < 640 ? OPEN.hMobile : OPEN.hDesktop;

      // Phase 1: the box grows into the card
      const t = ease(clamp(cur / SIZE_END));
      card.style.width = `${lerp(SMALL.w, ow, t)}px`;
      card.style.height = `${lerp(SMALL.h, oh, t)}px`;

      // Quote marks glide from the small box corner to the text corners
      const markX = Math.max(18, (ow - TEXT_W) / 2 - 8);
      markL.style.left = `${lerp(18, markX, t)}px`;
      markL.style.top = `${lerp(6, oh / 2 - 90, t)}px`;
      markL.style.opacity = lerp(1, 0.35, t);
      markR.style.right = `${markX}px`;
      markR.style.bottom = `${oh / 2 - 40}px`;
      markR.style.opacity = clamp((t - 0.7) / 0.3) * 0.35;

      // Phase 2: swipe through the slides, resting on each one
      const c = clamp((cur - SIZE_END) / (1 - SIZE_END));
      let pos = 0;
      if (n > 1) {
        const sv = c * (n - 1);
        const si = Math.min(Math.floor(sv), n - 2);
        const f = clamp((sv - si - HOLD) / (1 - 2 * HOLD));
        pos = si + ease(f);
      }
      slides.forEach((el, i) => {
        el.style.width = `${ow}px`;
        el.style.height = `${oh}px`;
        el.style.transform = `translate(calc(-50% + ${(i - pos) * ow}px), -50%)`;
      });

      dotsWrap.style.opacity = clamp((t - 0.8) / 0.2);
      const current = Math.round(pos);
      dots.forEach((d, i) => {
        d.style.opacity = i === current ? 1 : 0.2;
        d.style.width = i === current ? "18px" : "6px";
      });

      // Content fades in late and staggered, and out first on reverse
      parts.forEach((el) => {
        const s = Number(el.dataset.s);
        const p = ease(clamp((t - CONTENT_START - s * STAGGER) / 0.3));
        el.style.opacity = p;
        el.style.transform = `translateY(${8 * (1 - p)}px)`;
      });
    };
  }, [items]);

  useScrubbedProgress(trackRef, (cur) => draw.current?.(cur));

  return (
    <section aria-label="Testimonials" className="bg-black text-white">
      <div ref={trackRef} className="relative h-[560vh]">
        <div className="sticky top-0 grid h-svh place-items-center overflow-hidden">
          <div
            ref={cardRef}
            className="relative h-[130px] w-[230px] overflow-hidden rounded-[18px] bg-[#F4F4F1] shadow-[0_18px_40px_-18px_rgba(0,0,0,0.8)] outline outline-1 -outline-offset-1 outline-[rgba(11,11,11,0.08)] will-change-[width,height]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(11,11,11,.07) 1px, transparent 1px), linear-gradient(90deg, rgba(11,11,11,.07) 1px, transparent 1px)",
              backgroundSize: "36px 36px",
            }}
          >
            <span
              data-mark-l
              aria-hidden="true"
              className="pointer-events-none absolute left-[18px] top-[6px] text-[40px] font-bold leading-none text-[#0B0B0B]"
              style={{ fontFamily: "Georgia, serif" }}
            >
              &ldquo;
            </span>
            <span
              data-mark-r
              aria-hidden="true"
              className="pointer-events-none absolute bottom-[6px] right-[18px] text-[40px] font-bold leading-none text-[#0B0B0B] opacity-0"
              style={{ fontFamily: "Georgia, serif" }}
            >
              &rdquo;
            </span>

            <div
              data-dots
              aria-hidden="true"
              className="absolute bottom-4 left-1/2 z-[2] flex -translate-x-1/2 gap-1.5 opacity-0"
            >
              {items.map((it, i) => (
                <span
                  key={it.name}
                  data-dot
                  className="h-1.5 w-1.5 rounded-[3px] bg-[#0B0B0B] opacity-20 transition-[opacity,width] duration-300"
                />
              ))}
            </div>

            {items.map((it) => (
              <div
                key={it.name}
                data-slide
                className="absolute left-1/2 top-1/2 flex flex-col items-center justify-center gap-5 px-[9%] text-center text-[#0B0B0B] max-sm:px-[7%]"
              >
                <div
                  data-s="0"
                  className="flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.08em] opacity-0"
                >
                  <span className="h-[9px] w-[9px] rounded-full bg-[#0B0B0B] shadow-[0_0_0_3px_rgba(11,11,11,0.12)]" />
                  Testimonials
                </div>

                <blockquote
                  data-s="0"
                  className="m-0 max-w-[640px] text-[clamp(18px,2.4vw,26px)] font-normal leading-[1.28] tracking-[-0.015em] opacity-0"
                >
                  {it.quote}
                </blockquote>

                <div
                  data-s="1"
                  className="font-mono text-[10px] uppercase tracking-[0.14em] text-[rgba(11,11,11,0.55)] opacity-0"
                >
                  {it.name} · {it.company}
                </div>

                <div data-s="2" className="flex items-center gap-2 opacity-0">
                  <span className="flex items-center gap-2 rounded-full bg-white py-1 pl-1 pr-3 text-xs font-medium text-[#0B0B0B] before:h-5 before:w-5 before:rounded-full before:border-[3px] before:border-[#333] before:bg-[#F4F4F1] before:content-['']">
                    {it.name}
                  </span>
                  <div className="flex">
                    <span
                      className="h-[26px] w-[26px] rounded-full"
                      style={{
                        backgroundImage:
                          "linear-gradient(135deg, #c9b8a6, #7a6a5c)",
                      }}
                    />
                    <span
                      className="-ml-3.5 h-[26px] w-[26px] rounded-full outline outline-2 outline-[#F4F4F1]"
                      style={{
                        backgroundImage:
                          "linear-gradient(135deg, #9db0c4, #4d5d70)",
                      }}
                    />
                  </div>
                </div>

                <a
                  data-s="3"
                  href={it.href}
                  className="rounded text-xs font-medium text-[#0B0B0B] no-underline opacity-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B0B0B]"
                >
                  View project &rarr;
                </a>
              </div>
            ))}
          </div>
        </div>
      </div>

      {statement && <ScrubStatement />}
    </section>
  );
}

export default Testimonials;
