import { useCallback, useEffect, useRef, useState } from "react";
import {
  animate,
  motion as Motion,
  useInView,
  useMotionValue,
  useReducedMotion,
} from "framer-motion";
import TextScramble from "../../shared/TextScramble";
import { useMagnetic, useMorphPointer } from "../../shared/useCtaPointer";

const discover =
  "https://images.unsplash.com/photo-1698705486918-9b463adaaae4?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D";
const define =
  "https://images.unsplash.com/photo-1635322966219-b75ed372eb01?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D";
const design =
  "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D";
const build =
  "https://images.unsplash.com/photo-1762146828422-50a8bd416d3c?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D";
const launch =
  "https://images.unsplash.com/photo-1699541948287-9c8ce85624ce?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D";
const improve =
  "https://images.unsplash.com/photo-1759378060310-05aa140ad202?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D";

const steps = [
  {
    id: 1,
    name: "Discover",
    image: discover,
    duration: "3-5 days",
    desc: "We align on goals, audience, and constraints. We review analytics and current assets, run stakeholder interviews, and map risks and assumptions. The outcome is shared clarity on what success looks like.",
  },
  {
    id: 2,
    name: "Define",
    image: define,
    duration: "3-5 days",
    desc: "We translate goals into scope, timeline, and KPIs. We draft the roadmap, responsibilities, and the measurement plan so every step is testable. Trade-offs are explicit and documented.",
  },
  {
    id: 3,
    name: "Design",
    image: design,
    duration: "1-3 weeks",
    desc: "We explore concepts, then systematize into a modular UI and brand toolkit. Content structure, accessibility, and motion are specified so the build phase is predictable. Iterations are time-boxed with weekly reviews.",
  },
  {
    id: 4,
    name: "Build",
    image: build,
    duration: "1-4 weeks",
    desc: "We implement production-ready components, CMS schemas, and integrations. Performance budgets guide choices; QA runs continuously across devices. Analytics and events are instrumented from day one.",
  },
  {
    id: 5,
    name: "Launch",
    image: launch,
    duration: "3-5 days",
    desc: "We ship behind a checklist: QA, Core Web Vitals, redirects, tracking, and security. We monitor the first 72 hours and fix issues fast. Your team gets a short handover and edit training.",
  },
  {
    id: 6,
    name: "Improve",
    image: improve,
    duration: "Ongoing",
    desc: "We run experiments against KPIs and maintain in focused sprints. Insights feed the backlog; releases are small and frequent to keep momentum.",
  },
];

const N = steps.length;
const MAX_SLIVERS = 4; // how many swiped cards show as edges on the left
const AXIS_LOCK = 6; // px of movement before we decide swipe vs scroll
const COMMIT_RATIO = 0.22; // share of card width that commits a swipe
const COMMIT_VELOCITY = 0.5; // px per ms that commits a flick
const pad = (n) => String(n).padStart(2, "0");

const SPRING = { type: "spring", stiffness: 240, damping: 28, mass: 0.9 };

/* Resting pose for a card, given which card is on top.
   - top card: flat, centered
   - cards still to come: tucked underneath, nudged down
   - swiped cards: parked as thin edges on the left, newest closest */
function restPose(i, cur, sliver) {
  if (i === cur) return { x: 0, y: 0, scale: 1, rotate: 0, opacity: 1 };
  if (i > cur) {
    const k = Math.min(i - cur, 3);
    return {
      x: 0,
      y: 12 * k,
      scale: 1 - 0.035 * k,
      rotate: 0,
      opacity: i - cur <= 3 ? 1 : 0,
    };
  }
  const n = cur - i;
  return {
    x: -sliver * Math.min(n, MAX_SLIVERS),
    y: 0,
    scale: 1 - 0.018 * Math.min(n, MAX_SLIVERS),
    rotate: 0,
    opacity: n <= MAX_SLIVERS ? 1 : 0,
  };
}

/* ---------- one card ---------- */
function StepCard({ step, index, total, isTop, z, init, register }) {
  const x = useMotionValue(init.x);
  const y = useMotionValue(init.y);
  const scale = useMotionValue(init.scale);
  const rotate = useMotionValue(init.rotate);
  const opacity = useMotionValue(init.opacity);

  useEffect(() => {
    register(index, { x, y, scale, rotate, opacity });
    return () => register(index, null);
  }, [index, register, x, y, scale, rotate, opacity]);

  return (
    <Motion.article
      aria-hidden={!isTop}
      aria-label={`Step ${index + 1} of ${total}: ${step.name}`}
      style={{
        x,
        y,
        scale,
        rotate,
        opacity,
        zIndex: z,
        transformOrigin: "50% 100%",
      }}
      className="absolute inset-0 flex select-none flex-col overflow-hidden rounded-2xl bg-[#0B0B0B] text-white ring-1 ring-white/20 will-change-transform md:flex-row"
    >
      <div className="relative order-1 h-[44%] shrink-0 overflow-hidden md:order-2 md:h-auto md:w-[46%]">
        <img
          src={step.image}
          alt=""
          loading="lazy"
          decoding="async"
          draggable="false"
          className={`h-full w-full object-cover transition-[filter,transform] duration-700 ease-out ${
            isTop ? "scale-100 grayscale-0" : "scale-105 grayscale"
          }`}
        />
      </div>

      <div className="order-2 flex min-h-0 flex-1 flex-col justify-between gap-4 p-5 md:order-1 md:p-10">
        <span className="font-mono text-xs tracking-widest text-white/50">
          {pad(step.id)} / {pad(total)}
        </span>

        <div className="flex flex-col gap-3 md:gap-5">
          <h3 className="text-[clamp(2.5rem,7vw,6rem)] font-normal leading-[0.9] tracking-[-0.05em]">
            <TextScramble key={isTop ? "on" : "off"}>{step.name}</TextScramble>
          </h3>
          <p className="max-w-md text-sm leading-relaxed text-white/75 md:text-base">
            {step.desc}
          </p>
        </div>

        <span className="font-mono text-xs tracking-widest text-white/60">
          {step.duration}
        </span>
      </div>
    </Motion.article>
  );
}

/* ---------- component ---------- */
function HowWeWork() {
  const contactMorph = useMorphPointer();
  const contactMagnetic = useMagnetic(0.2);
  const reduce = useReducedMotion();
  const deckRef = useRef(null);
  const cardsRef = useRef([]); // motion values per card
  const widthRef = useRef(900);
  const sliverRef = useRef(14);
  const introDone = useRef(false);
  const touched = useRef(false);
  const gesture = useRef(null);

  const [current, setCurrent] = useState(0);
  const [lift, setLift] = useState(null); // card being pulled back over the top
  const [grabbing, setGrabbing] = useState(false);
  const [hinted, setHinted] = useState(false);

  const inView = useInView(deckRef, { once: true, amount: 0.35 });
  const currentRef = useRef(0);
  currentRef.current = current;

  const register = useCallback((i, mv) => {
    cardsRef.current[i] = mv;
  }, []);

  // spring every card to its resting pose for the given top card
  const settle = useCallback(
    (cur, intro = false) => {
      cardsRef.current.forEach((c, i) => {
        if (!c) return;
        const pose = restPose(i, cur, sliverRef.current);
        const t = reduce
          ? { duration: 0 }
          : intro
            ? {
                ...SPRING,
                stiffness: 140,
                damping: 20,
                delay: (N - 1 - i) * 0.08,
              }
            : SPRING;
        animate(c.x, pose.x, t);
        animate(c.y, pose.y, t);
        animate(c.scale, pose.scale, t);
        animate(c.rotate, pose.rotate, t);
        animate(
          c.opacity,
          pose.opacity,
          reduce
            ? { duration: 0 }
            : { ...t, type: "tween", duration: 0.4, ease: "easeOut" },
        );
      });
    },
    [reduce],
  );

  // intro: the deck lands once when it scrolls into view, then nudges to hint at the swipe
  useEffect(() => {
    if (!inView) return;
    const intro = !introDone.current;
    introDone.current = true;
    settle(current, intro);
    if (!intro || reduce) return;
    const t = setTimeout(
      () => {
        if (touched.current) return;
        const top = cardsRef.current[currentRef.current];
        if (top)
          animate(top.x, [0, -42, 0], { duration: 1, ease: "easeInOut" });
      },
      N * 80 + 900,
    );
    return () => clearTimeout(t);
  }, [inView, current, settle, reduce]);

  // measure the deck so drag distances and slivers scale with screen size
  useEffect(() => {
    const el = deckRef.current;
    if (!el) return;
    const measure = () => {
      widthRef.current = el.getBoundingClientRect().width;
      sliverRef.current = window.innerWidth < 640 ? 8 : 14;
      if (introDone.current) settle(currentRef.current);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [settle]);

  const goTo = useCallback((i) => {
    touched.current = true;
    setHinted(true);
    setCurrent(Math.max(0, Math.min(N - 1, i)));
  }, []);

  /* ---------- drag: hold and drag left to swipe, hold and drag right to bring one back ---------- */
  const onPointerDown = (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    touched.current = true;
    gesture.current = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      mode: null,
      dx: 0,
      v: 0,
      lastX: e.clientX,
      lastT: performance.now(),
    };
  };

  const onPointerMove = (e) => {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    const cur = currentRef.current;
    const W = widthRef.current;
    const sl = sliverRef.current;
    const dx = e.clientX - g.startX;
    const dy = e.clientY - g.startY;

    if (!g.mode) {
      if (Math.abs(dx) < AXIS_LOCK && Math.abs(dy) < AXIS_LOCK) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        gesture.current = null; // vertical intent, let the page scroll
        return;
      }
      const forward = dx < 0;
      g.mode = forward
        ? cur < N - 1
          ? "next"
          : "edge"
        : cur > 0
          ? "prev"
          : "edge";
      e.currentTarget.setPointerCapture(e.pointerId);
      setGrabbing(true);
      setHinted(true);
      if (g.mode === "prev") setLift(cur - 1);
      cardsRef.current.forEach(
        (c) => c && [c.x, c.y, c.scale, c.rotate].forEach((m) => m.stop()),
      );
    }

    const now = performance.now();
    g.v = (e.clientX - g.lastX) / Math.max(1, now - g.lastT);
    g.lastX = e.clientX;
    g.lastT = now;
    g.dx = dx;

    const top = cardsRef.current[cur];
    if (!top) return;

    if (g.mode === "next") {
      const d = Math.min(0, dx);
      const p = Math.min(1, Math.abs(d) / (W * 0.6));
      top.x.set(d);
      top.rotate.set(reduce ? 0 : (d / W) * 10);
      const nxt = cardsRef.current[cur + 1];
      if (nxt) {
        const r = restPose(cur + 1, cur, sl);
        nxt.scale.set(r.scale + (1 - r.scale) * p);
        nxt.y.set(r.y * (1 - p));
      }
    } else if (g.mode === "prev") {
      const d = Math.max(0, dx);
      const p = Math.min(1, d / (W * 0.6));
      const back = cardsRef.current[cur - 1];
      if (back) {
        const r = restPose(cur - 1, cur, sl);
        back.x.set(r.x + d);
        back.scale.set(r.scale + (1 - r.scale) * p);
      }
      top.scale.set(1 - 0.035 * p);
      top.y.set(12 * p);
    } else {
      top.x.set(dx * 0.12); // nothing further this way, rubber band
    }
  };

  const endGesture = (e, cancelled = false) => {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    gesture.current = null;
    setGrabbing(false);
    const cur = currentRef.current;
    const W = widthRef.current;
    const far = Math.abs(g.dx) > W * COMMIT_RATIO;
    const flick = Math.abs(g.v) > COMMIT_VELOCITY;

    if (!cancelled && g.mode === "next" && (far || flick) && g.v <= 0.2) {
      setCurrent(cur + 1);
    } else if (
      !cancelled &&
      g.mode === "prev" &&
      (far || flick) &&
      g.v >= -0.2
    ) {
      setCurrent(cur - 1);
    } else {
      settle(cur);
    }
    setLift(null);
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goTo(currentRef.current - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      goTo(currentRef.current + 1);
    }
  };

  const done = current === N - 1;

  return (
    <section
      data-header-theme="light"
      className="rounded-xl bg-[#F4F4F1] px-4 py-10 text-[#0B0B0B] md:px-6"
    >
      <div className="mb-16 flex items-start gap-2 md:mb-24">
        <sup className="mt-[0.5em] font-mono text-xs md:text-sm">(05)</sup>
        <h2 className="text-[clamp(2.5rem,6vw,5rem)] font-normal leading-[0.9] tracking-[-0.05em]">
          <TextScramble>How We Work</TextScramble>
        </h2>
      </div>

      <div className="mx-auto flex max-w-5xl flex-col gap-8">
        {/* the deck: left padding leaves room for the swiped cards to peek out */}
        <div
          role="group"
          aria-roledescription="carousel"
          aria-label="Our process, six steps"
          tabIndex={0}
          onKeyDown={onKeyDown}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endGesture}
          onPointerCancel={(e) => endGesture(e, true)}
          style={{ touchAction: "pan-y" }}
          className={`pl-8 outline-none focus-visible:ring-2 focus-visible:ring-[#0B0B0B]/40 md:pl-14 ${
            grabbing ? "cursor-grabbing" : "cursor-grab"
          }`}
        >
          <div
            ref={deckRef}
            className="relative aspect-[4/5] w-full sm:aspect-[16/11] md:aspect-[16/9]"
          >
            {steps.map((step, i) => {
              const z =
                lift === i
                  ? 60
                  : i === current
                    ? 40
                    : i > current
                      ? 30 - (i - current)
                      : 10 + i;
              const init = reduce
                ? restPose(i, 0, 14)
                : {
                    x: 0,
                    y: 180,
                    scale: 0.92,
                    rotate: (i % 2 ? 1 : -1) * (2 + i),
                    opacity: 0,
                  };
              return (
                <StepCard
                  key={step.id}
                  step={step}
                  index={i}
                  total={N}
                  isTop={i === current}
                  z={z}
                  init={init}
                  register={register}
                />
              );
            })}
          </div>
        </div>

        {/* controls */}
        <div className="flex items-center justify-between gap-6 pl-8 md:pl-14">
          <ol className="flex flex-1 items-center gap-2">
            {steps.map((s, i) => (
              <li key={s.id} className="flex-1">
                <button
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Go to ${s.name}`}
                  aria-current={i === current ? "step" : undefined}
                  className="group flex w-full flex-col gap-2 text-left"
                >
                  <span
                    className={`h-px w-full transition-colors duration-500 ${
                      i <= current ? "bg-[#0B0B0B]" : "bg-[#0B0B0B]/20"
                    }`}
                  />
                  <span
                    className={`hidden text-xs transition-opacity duration-300 md:block ${
                      i === current
                        ? "opacity-100"
                        : "opacity-40 group-hover:opacity-80"
                    }`}
                  >
                    {s.name}
                  </span>
                </button>
              </li>
            ))}
          </ol>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => goTo(current - 1)}
              disabled={current === 0}
              aria-label="Previous step"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#0B0B0B]/30 text-sm transition-colors hover:bg-[#0B0B0B] hover:text-white disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-inherit"
            >
              &larr;
            </button>
            <button
              type="button"
              onClick={() => goTo(current + 1)}
              disabled={done}
              aria-label="Next step"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#0B0B0B]/30 text-sm transition-colors hover:bg-[#0B0B0B] hover:text-white disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-inherit"
            >
              &rarr;
            </button>
          </div>
        </div>

        <p
          className={`pl-8 text-xs text-[#0B0B0B]/60 transition-opacity duration-500 md:pl-14 ${
            hinted ? "opacity-0" : "opacity-100"
          }`}
        >
          Hold and drag left to move on. Drag right to bring a step back.
        </p>

        {/* inverts once the last step is on top */}
        <Motion.a
          href="/contact"
          data-blob
          style={{ x: contactMagnetic.x, y: contactMagnetic.y }}
          onPointerEnter={contactMorph.onPointerEnter}
          onPointerMove={(e) => { contactMorph.onPointerMove(e); contactMagnetic.onPointerMove(e); }}
          onPointerLeave={(e) => { contactMorph.onPointerLeave(e); contactMagnetic.onPointerLeave(e); }}
          className={`group relative isolate flex h-12 items-center justify-center overflow-hidden rounded-md font-mono text-[10px] font-bold uppercase tracking-widest transition-colors duration-500 md:h-16 md:text-sm ${
            done
              ? "bg-[#0B0B0B] text-white"
              : "bg-[#F4F4F1] text-[#0B0B0B] ring-1 ring-[#0B0B0B]/20"
          }`}
        >
          <Motion.span aria-hidden="true" className="cta-morph" style={{ left: contactMorph.left, top: contactMorph.top, scale: contactMorph.scale }} />
          <span className="relative z-[1] transition-transform duration-300 group-hover:scale-[1.04]">Contact Director</span>
        </Motion.a>
      </div>
    </section>
  );
}

export default HowWeWork;
