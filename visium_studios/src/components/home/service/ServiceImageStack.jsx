import { useEffect, useRef, useState } from "react";
import { motion as Motion, useAnimationFrame, useInView } from "framer-motion";
import { serviceImageProps, serviceVideo } from "./serviceMedia";

// Seconds each move takes. The tick interval below should stay longer than this.
const MOVE = 0.5;

// Each variant ticks on its own rhythm. 0 means it runs continuously (marquee).
const INTERVAL = { shuffle: 800, deck: 1100 };

// Variants that run continuously, with no ticking.
const CONTINUOUS = ["marquee", "float", "orbit", "fan", "shuffle"];

const TILE =
  "absolute inset-0 m-auto h-auto max-h-[80%] w-[62%] rounded-md object-contain shadow-[0_8px_24px_rgba(0,0,0,0.5)]";

function useTick(ms, run) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!run || !ms) return undefined;
    const id = setInterval(() => setTick((t) => t + 1), ms);
    return () => clearInterval(id);
  }, [ms, run]);
  return tick;
}

// ---- Slot based variants: shuffle, deck ------------------------------------
// Every image owns a slot (position, tilt, size, depth). Each tick the images
// move to the next slot. `dir` decides which way they travel, and `leave`
// gives the card that wraps from the front to the back its own flight path.
const KINDS = {
  shuffle: {
    dir: 1,
    table: [
      { x: "0%", y: "0%", rotate: 3, scale: 1.08, z: 4 },
      { x: "-24%", y: "-20%", rotate: -10, scale: 0.9, z: 1 },
      { x: "24%", y: "-14%", rotate: 8, scale: 0.94, z: 2 },
      { x: "-4%", y: "26%", rotate: -5, scale: 0.88, z: 3 },
    ],
  },
  deck: {
    dir: -1,
    table: [
      { x: "-6%", y: "-7%", rotate: 0, scale: 1, z: 4 },
      { x: "-2%", y: "-2%", rotate: 3, scale: 0.96, z: 3 },
      { x: "2%", y: "3%", rotate: 6, scale: 0.92, z: 2 },
      { x: "6%", y: "8%", rotate: 9, scale: 0.88, z: 1 },
    ],
    // Top card slides off to the side, then drops to the back of the pile.
    leave: (p, c) => ({
      x: [p.x, "75%", c.x],
      rotate: [p.rotate, 18, c.rotate],
    }),
  },
};

function Slots({ images, tick, kind }) {
  const cfg = KINDS[kind];
  const n = images.length;
  const table = cfg.table.slice(0, n);
  const slotOf = (i, t) => (((i + cfg.dir * t) % n) + n) % n;

  return images.map((src, i) => {
    const cur = table[slotOf(i, tick)];
    const prev = table[slotOf(i, tick - 1)];
    const leaving = tick > 0 && cfg.leave && slotOf(i, tick - 1) === 0;
    const fly = leaving ? cfg.leave(prev, cur) : null;

    const animate = {
      x: cur.x,
      y: cur.y,
      rotate: cur.rotate,
      scale: cur.scale,
      opacity: cur.opacity ?? 1,
      zIndex: cur.z,
      ...fly,
    };

    const transition = {
      duration: MOVE,
      ease: "easeInOut",
      // Depth swaps part way through so a card never pops in front too early.
      zIndex: { duration: 0, delay: MOVE * 0.4 },
    };
    if (fly) {
      Object.keys(fly).forEach((key) => {
        transition[key] = {
          duration: MOVE,
          ease: "easeInOut",
          times: [0, 0.5, 1],
        };
      });
    }

    return (
      <Motion.img
        key={src}
        {...serviceImageProps(src)}
        alt=""
        draggable={false}
        decoding="async"
        className={TILE}
        initial={false}
        animate={animate}
        transition={transition}
      />
    );
  });
}

// ---- Float: a loose collage where every image drifts on its own loop ------
const FLOAT = [
  { x: "-30%", y: "-26%", r: -6, dx: 8, dy: -12, dur: 7 },
  { x: "30%", y: "-16%", r: 5, dx: -10, dy: 10, dur: 8.5 },
  { x: "-24%", y: "28%", r: 4, dx: 10, dy: 12, dur: 9 },
  { x: "28%", y: "32%", r: -5, dx: -8, dy: -10, dur: 7.5 },
];

function Float({ images, run }) {
  return images.map((src, i) => {
    const f = FLOAT[i];
    const px = parseFloat(f.x);
    const py = parseFloat(f.y);
    return (
      <Motion.img
        key={src}
        {...serviceImageProps(src)}
        alt=""
        draggable={false}
        decoding="async"
        className={TILE}
        style={{ width: "52%", zIndex: i + 1 }}
        initial={{ x: f.x, y: f.y, rotate: f.r }}
        animate={
          run
            ? {
                x: [f.x, `${px + f.dx}%`, f.x],
                y: [f.y, `${py + f.dy}%`, f.y],
                rotate: [f.r, f.r * -0.6, f.r],
                scale: [1, 1.06, 1],
              }
            : undefined
        }
        transition={{ duration: f.dur, ease: "easeInOut", repeat: Infinity }}
      />
    );
  });
}

// ---- Orbit: images travel round an ellipse, bigger and brighter up front ---
function Orbit({ images, run }) {
  const refs = useRef([]);
  const n = images.length;

  useAnimationFrame((t) => {
    if (!run) return;
    const base = (t / 1000) * 0.6; // radians per second
    images.forEach((_, i) => {
      const el = refs.current[i];
      if (!el) return;
      const a = base + (i * Math.PI * 2) / n;
      const depth = (Math.sin(a) + 1) / 2; // 0 at the back, 1 at the front
      el.style.transform = `translate(${Math.cos(a) * 42}%, ${
        (depth - 0.5) * 36
      }%) rotate(${Math.cos(a) * 9}deg) scale(${0.72 + depth * 0.36})`;
      el.style.opacity = String(0.5 + depth * 0.5);
      el.style.zIndex = String(Math.round(depth * 10));
    });
  });

  return images.map((src, i) => (
    <div
      key={src}
      ref={(el) => {
        refs.current[i] = el;
      }}
      className={TILE}
    >
      <OrbitMedia src={src} run={run} />
    </div>
  ));
}

// GIFs are served as small looping videos with a still poster.
function OrbitMedia({ src, run }) {
  const videoRef = useRef(null);
  const video = serviceVideo(src);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    if (run) {
      el.load();
      el.play().catch(() => {});
    } else {
      el.pause();
    }
  }, [run]);

  if (video) {
    return (
      <video
        ref={videoRef}
        className="block h-auto w-full rounded-md"
        poster={video.poster}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
      >
        {run && <>
          <source src={video.webm} type="video/webm" />
          <source src={video.mp4} type="video/mp4" />
        </>}
      </video>
    );
  }
  return <img {...serviceImageProps(src)} alt="" draggable={false} decoding="async" className="block h-auto w-full rounded-md" />;
}

// ---- Fan: a hand of cards that opens and closes in a slow loop -------------
function Fan({ images, run }) {
  const n = images.length;
  return images.map((src, i) => {
    const spread = (i - (n - 1) / 2) * 16;
    return (
      <Motion.img
        key={src}
        {...serviceImageProps(src)}
        alt=""
        draggable={false}
        decoding="async"
        className={TILE}
        style={{ transformOrigin: "50% 120%", zIndex: i + 1 }}
        initial={{ rotate: spread * 0.15, y: "-8%" }}
        animate={
          run
            ? {
                rotate: [spread * 0.15, spread, spread * 0.15],
                y: ["-8%", "-13%", "-8%"],
              }
            : undefined
        }
        transition={{
          duration: 3.6,
          ease: "easeInOut",
          repeat: Infinity,
          delay: i * 0.12,
        }}
      />
    );
  });
}

// ---- Marquee: two tilted columns drifting in opposite directions -----------
function Marquee({ images, run }) {
  // Four copies so the loop never shows a gap, even with short images.
  const loop = [...images, ...images, ...images, ...images];
  const cols = [
    { list: loop, from: "0%", to: "-25%", dur: 9 },
    { list: [...loop].reverse(), from: "-25%", to: "0%", dur: 12 },
  ];

  return (
    <div
      className="absolute inset-0 flex justify-center gap-3 px-3 md:gap-4 md:px-6"
      style={{ transform: "rotate(-8deg) scale(1.2)" }}
    >
      {cols.map((c, ci) => (
        <div key={ci} className="w-[48%]">
          <Motion.div
            initial={{ y: c.from }}
            animate={run ? { y: [c.from, c.to] } : undefined}
            transition={{ duration: c.dur, ease: "linear", repeat: Infinity }}
          >
            {c.list.map((src, i) => (
              <img
                key={`${src}-${i}`}
                {...serviceImageProps(src)}
                alt=""
                draggable={false}
                decoding="async"
                className="mb-3 block w-full rounded-md shadow-[0_8px_24px_rgba(0,0,0,0.5)] md:mb-4"
              />
            ))}
          </Motion.div>
        </div>
      ))}
    </div>
  );
}

// variant: "shuffle" | "deck" | "marquee" | "float" | "orbit" | "fan"
// Falls back to the single static image when motion is reduced or there are
// fewer than three images to animate.
export default function ServiceImageStack({
  images,
  variant,
  fallback,
  reduce,
}) {
  const ref = useRef(null);
  // Mount assets shortly before the card arrives, including on slow connections.
  const nearView = useInView(ref, { once: true, margin: "600px" });
  const inView = useInView(ref, { amount: 0.3 });
  const list = (images ?? []).slice(0, 4);
  const known = Boolean(KINDS[variant]) || CONTINUOUS.includes(variant);
  const staticMode = reduce || list.length < 3 || !known;
  const run = nearView && inView && !staticMode;
  const tick = useTick(INTERVAL[variant], run);

  return (
    <div ref={ref} className="absolute inset-0" aria-hidden="true">
      {nearView && (staticMode ? (
        <img
          {...serviceImageProps(fallback)}
          alt=""
          decoding="async"
          className="absolute inset-0 h-full w-full object-contain p-3 md:p-10"
        />
      ) : <>
        {KINDS[variant] && <Slots images={list} tick={tick} kind={variant} />}
        {variant === "float" && <Float images={list} run={run} />}
        {variant === "orbit" && <Orbit images={list} run={run} />}
        {variant === "fan" && <Fan images={list} run={run} />}
        {variant === "marquee" && <Marquee images={list} run={run} />}
      </>)}
    </div>
  );
}
