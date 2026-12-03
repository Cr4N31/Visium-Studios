import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

const LiquidGlassPills = lazy(() => import("./LiquidGlassPills"));

// Exactly this many pills drop, once per page load. After that the spawner
// stays off, so the drop only plays again after a refresh.
const MAX_PILLS = 15;
const GRAVITY = 1500;

// Pill size follows the wordmark width, so it grows on large screens and
// shrinks on small ones. Tune these three numbers to taste.
const PILL_WIDTH_RATIO = 0.13; // pill width as a share of the wordmark width
const PILL_MIN_W = 52; // never smaller than this (px)
const PILL_MAX_W = 96; // never larger than this (px)
const PILL_ASPECT = 22 / 58; // height / width, keeps the capsule shape

function getPillSize(wordmarkWidth) {
  const w = Math.round(
    Math.min(
      PILL_MAX_W,
      Math.max(PILL_MIN_W, wordmarkWidth * PILL_WIDTH_RATIO),
    ),
  );
  return { w, h: Math.round(w * PILL_ASPECT) };
}

function resolveCollision(pill, box, size, restitution = 0.22) {
  const halfW = size.w / 2;
  const halfH = size.h / 2;
  const left = box.x - halfW;
  const right = box.x + box.width + halfW;
  const top = box.y - halfH;
  const bottom = box.y + box.height + halfH;
  if (pill.x < left || pill.x > right || pill.y < top || pill.y > bottom)
    return;

  const dx = pill.x - (box.x + box.width / 2);
  const dy = pill.y - (box.y + box.height / 2);
  const overlapX = box.width / 2 + halfW - Math.abs(dx);
  const overlapY = box.height / 2 + halfH - Math.abs(dy);
  if (overlapX <= 0 || overlapY <= 0) return;

  if (overlapY < overlapX) {
    const normal = dy < 0 ? -1 : 1;
    pill.y += normal * overlapY;
    if (pill.vy * normal < 0) {
      pill.vy = Math.abs(pill.vy) < 55 ? 0 : -pill.vy * restitution;
    }
  } else {
    const normal = dx < 0 ? -1 : 1;
    pill.x += normal * overlapX;
    if (pill.vx * normal < 0) pill.vx = -pill.vx * restitution;
  }
}

function createGlassSignal(initialValue) {
  let value = initialValue;
  const listeners = new Set();
  return {
    get: () => value,
    set: (nextValue) => {
      value = nextValue;
      listeners.forEach((listener) => listener(value));
    },
    on: (_event, listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

function WordmarkPills({ wordmarkRef, lettersSolid }) {
  const labelLayerRef = useRef(null);
  const cursorRef = useRef(null);
  const pillsRef = useRef([]);
  const spawnedRef = useRef(0);
  const activeRef = useRef(false);
  const [visible, setVisible] = useState(false);
  const [lenses, setLenses] = useState([]);
  const paintLogo = useCallback(
    (context) => {
      const image = wordmarkRef.current?.querySelector("img");
      if (!image?.complete || !image.naturalWidth) return;
      const imageHeight =
        (context.canvas.width * image.naturalHeight) / image.naturalWidth;
      context.clearRect(0, 0, context.canvas.width, context.canvas.height);
      context.drawImage(image, 0, 0, context.canvas.width, imageHeight);
    },
    [wordmarkRef],
  );

  useEffect(() => {
    const layer = labelLayerRef.current;
    const wordmark = wordmarkRef.current;
    if (
      !layer ||
      !wordmark ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;

    const context = layer.getContext("2d");
    const cursor = cursorRef.current;
    let width = 0;
    let height = 0;
    let size = getPillSize(0);
    let shelves = [];
    let lastTime = 0;
    let spawnElapsed = 0;
    let frame = 0;
    let pointer = null;

    // Lens sizes always match the current pill size, including after a resize.
    const syncLenses = () => {
      setLenses(
        pillsRef.current.map((item) => ({
          x: item.glassX,
          y: item.glassY,
          w: size.w,
          h: size.h,
          radius: size.h / 2,
        })),
      );
    };

    const measure = () => {
      const bounds = wordmark.getBoundingClientRect();
      const ratio = window.devicePixelRatio || 1;
      width = bounds.width;
      height = bounds.height;
      const previous = size;
      size = getPillSize(width);
      layer.width = Math.round(width * ratio);
      layer.height = Math.round((height + 40) * ratio);
      layer.style.width = `${width}px`;
      layer.style.height = `${height + 40}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const img = wordmark.querySelector("img");
      const sourceWidth = img?.naturalWidth || 1;
      const sourceHeight = img?.naturalHeight || 1;
      const scaleX = width / sourceWidth;
      const scaleY = height / sourceHeight;
      // These source-image boxes cover the two visible letter groups. Scaling
      // them from the loaded asset keeps the shelves aligned at every size.
      // The supplied mark places VIS in the upper half and IUM on the lower
      // baseline. Ledges are scaled from the real image dimensions.
      const sourcePlatforms = lettersSolid
        ? [{ x: 0, y: height + 30, width, height: 3, absolute: true }]
        : [
            // Keep only the lower IUM platform so pills can pass through VIS.
            {
              x: sourceWidth * 0.25,
              y: sourceHeight * 0.52,
              width: sourceWidth * 0.59,
              height: sourceHeight * 0.47,
            },
            // A separate floor sits just below the image baseline.
            { x: 0, y: height + 30, width, height: 3, absolute: true },
          ];
      shelves = sourcePlatforms.map((box) => ({
        x: box.absolute ? box.x : box.x * scaleX,
        y: box.absolute ? box.y : box.y * scaleY,
        width: box.absolute ? box.width : box.width * scaleX,
        height: Math.max(box.height * scaleY, 2),
        restitution: box.absolute ? 0.04 : 0.2,
      }));
      if (
        pillsRef.current.length &&
        (previous.w !== size.w || previous.h !== size.h)
      )
        syncLenses();
    };

    const addPill = () => {
      const left = width * 0.04;
      const span = Math.max(width * 0.92 - size.w, 1);
      const id = (pillsRef.current.at(-1)?.id ?? 0) + 1;
      const pill = {
        id,
        x: left + Math.random() * span + size.w / 2,
        y: -size.h,
        vx: (Math.random() - 0.5) * 65,
        vy: 20 + Math.random() * 35,
        label: ["STUDIO", "VISIUM", "DESIGN", "DIGITAL", "BRAND"][
          Math.floor(Math.random() * 5)
        ],
      };
      pill.glassX = createGlassSignal(pill.x / Math.max(width, 1));
      pill.glassY = createGlassSignal(pill.y / Math.max(height + 40, 1));
      pillsRef.current.push(pill);
      syncLenses();
    };

    // Labels are always drawn level. The pills slide and stack but never tilt,
    // so the text stays horizontal and lines up with the glass underneath.
    const drawLabel = (pill) => {
      context.save();
      context.translate(pill.x, pill.y);
      context.font = `500 ${Math.round(size.h * 0.37)}px 'DM Mono', monospace`;
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.lineJoin = "round";
      context.fillStyle = "#0B0B0B";
      context.shadowColor = "rgba(244,244,241,.88)";
      context.shadowBlur = 1.5;
      context.fillText(pill.label, 0, size.h * 0.025);
      context.shadowColor = "transparent";
      context.shadowBlur = 0;
      context.restore();
    };

    const tick = (now) => {
      if (!lastTime) lastTime = now;
      const dt = Math.min((now - lastTime) / 1000, 1 / 30);
      lastTime = now;

      if (activeRef.current && spawnedRef.current < MAX_PILLS) {
        spawnElapsed += dt;
        if (spawnElapsed >= 0.34) {
          spawnElapsed = 0;
          spawnedRef.current += 1;
          addPill();
        }
      }

      const activeShelves = shelves;

      context.clearRect(0, 0, width, height + 40);
      for (const pill of pillsRef.current) {
        if (pointer?.active) {
          const dx = pill.x - pointer.x;
          const dy = pill.y - pointer.y;
          const distance = Math.hypot(dx, dy) || 0.001;
          const radius = 104 * (size.w / 58);
          if (distance < radius) {
            const strength = (1 - distance / radius) * 1750;
            pill.vx += ((dx / distance) * strength + pointer.vx * 0.28) * dt;
            pill.vy += ((dy / distance) * strength + pointer.vy * 0.18) * dt;
          }
        }
        pill.vx *= 0.995;
        pill.vy += GRAVITY * dt;
        pill.x += pill.vx * dt;
        pill.y += pill.vy * dt;
        for (const shelf of activeShelves) {
          resolveCollision(pill, shelf, size, shelf.restitution);
        }

        if (pill.x < size.w / 2) {
          pill.x = size.w / 2;
          pill.vx = Math.abs(pill.vx) * 0.2;
        }
        if (pill.x > width - size.w / 2) {
          pill.x = width - size.w / 2;
          pill.vx = -Math.abs(pill.vx) * 0.2;
        }
      }
      // Capsule collision. Pills are much wider than they are tall, so a plain
      // circle test lets neighbours overlap side by side and their labels
      // pile up. Each pill is a horizontal capsule: a line (the spine) with
      // rounded ends. Three passes per frame keep stacks from sinking together.
      const spine = Math.max(size.w - size.h, 0);
      const touch = size.h * 0.98;
      for (let pass = 0; pass < 3; pass += 1) {
        for (let i = 0; i < pillsRef.current.length; i += 1) {
          const a = pillsRef.current[i];
          for (let j = i + 1; j < pillsRef.current.length; j += 1) {
            const b = pillsRef.current[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const gapX = Math.max(Math.abs(dx) - spine, 0);
            const distance = Math.hypot(gapX, dy);
            if (distance >= touch) continue;

            let nx;
            let ny;
            let overlap;
            if (gapX > 0) {
              // Rounded ends touching: push apart along the line between them.
              nx = (Math.sign(dx) * gapX) / distance;
              ny = dy / distance;
              overlap = touch - distance;
            } else {
              // Flat parts overlap: separate along whichever axis is cheaper,
              // sideways for pills lying side by side, up for a pill on top.
              const pushV = touch - Math.abs(dy);
              const pushH = spine + touch - Math.abs(dx);
              if (pushH < pushV * 1.2) {
                nx = dx >= 0 ? 1 : -1;
                ny = 0;
                overlap = pushH;
              } else {
                nx = 0;
                ny = dy >= 0 ? 1 : -1;
                overlap = pushV;
              }
            }
            a.x -= nx * overlap * 0.5;
            a.y -= ny * overlap * 0.5;
            b.x += nx * overlap * 0.5;
            b.y += ny * overlap * 0.5;
            const relativeNormal = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
            if (relativeNormal < 0) {
              const impulse = -relativeNormal * 0.34;
              a.vx -= impulse * nx;
              a.vy -= impulse * ny;
              b.vx += impulse * nx;
              b.vy += impulse * ny;
            }
          }
        }
      }
      const surfaceHeight = height + 40;
      for (const pill of pillsRef.current) drawLabel(pill);
      for (const pill of pillsRef.current) {
        pill.glassX.set(Math.max(0, Math.min(1, pill.x / Math.max(width, 1))));
        pill.glassY.set(Math.max(0, Math.min(1, pill.y / surfaceHeight)));
      }
      if (pointer) {
        pointer.vx *= 0.88;
        pointer.vy *= 0.88;
      }
      const beforeCull = pillsRef.current.length;
      pillsRef.current = pillsRef.current.filter(
        (pill) => pill.y < height + 40 + size.h * 2,
      );
      if (pillsRef.current.length !== beforeCull) syncLenses();
      frame = requestAnimationFrame(tick);
    };

    const start = () => {
      if (!frame) {
        lastTime = 0;
        frame = requestAnimationFrame(tick);
      }
    };
    const onEnter = () => {
      wordmark.classList.add("wordmark-pills-active");
      document.body.classList.add("wordmark-pills-hovering");
      cursor?.classList.add("wordmark-pills-cursor--visible");
    };
    const onLeave = () => {
      if (pointer) pointer.active = false;
      wordmark.classList.remove("wordmark-pills-active");
      document.body.classList.remove("wordmark-pills-hovering");
      cursor?.classList.remove("wordmark-pills-cursor--visible");
    };
    const onPointerUp = (event) => {
      if (event.pointerType === "touch") onLeave();
    };
    const onGlobalPointerMove = (event) => {
      const bounds = wordmark.getBoundingClientRect();
      const x = event.clientX - bounds.left;
      const y = event.clientY - bounds.top;
      if (x < -28 || x > width + 28 || y < -28 || y > height + 28) {
        if (pointer) pointer.active = false;
        cursor?.classList.remove("wordmark-pills-cursor--visible");
        return;
      }
      if (cursor) {
        cursor.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
        cursor.classList.add("wordmark-pills-cursor--visible");
      }
      if (!pointer) pointer = { x, y, vx: 0, vy: 0, active: true };
      else {
        pointer.vx = (x - pointer.x) * 12;
        pointer.vy = (y - pointer.y) * 12;
        pointer.x = x;
        pointer.y = y;
        pointer.active = true;
      }
      if (activeRef.current) start();
    };

    measure();
    const image = wordmark.querySelector("img");
    image?.addEventListener("load", measure);
    const observer = new ResizeObserver(measure);
    observer.observe(wordmark);
    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          setVisible(false);
          if (frame) {
            cancelAnimationFrame(frame);
            frame = 0;
          }
          lastTime = 0;
          return;
        }
        activeRef.current = true;
        setVisible(true);
        start();
      },
      { threshold: 0.1 },
    );
    visibilityObserver.observe(wordmark);
    window.addEventListener("resize", measure);
    wordmark.addEventListener("pointerenter", onEnter);
    wordmark.addEventListener("pointerleave", onLeave);
    wordmark.addEventListener("pointerdown", onEnter);
    window.addEventListener("pointermove", onGlobalPointerMove, {
      passive: true,
    });
    window.addEventListener("pointerup", onPointerUp);

    return () => {
      observer.disconnect();
      visibilityObserver.disconnect();
      wordmark.classList.remove("wordmark-pills-active");
      document.body.classList.remove("wordmark-pills-hovering");
      cursor?.classList.remove("wordmark-pills-cursor--visible");
      image?.removeEventListener("load", measure);
      window.removeEventListener("resize", measure);
      wordmark.removeEventListener("pointerenter", onEnter);
      wordmark.removeEventListener("pointerleave", onLeave);
      wordmark.removeEventListener("pointerdown", onEnter);
      window.removeEventListener("pointermove", onGlobalPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [lettersSolid, wordmarkRef]);

  return (
    <>
      {visible && (
        <Suspense fallback={null}>
          <LiquidGlassPills
            lenses={lenses}
            paintLogo={paintLogo}
            logoRef={wordmarkRef}
          />
        </Suspense>
      )}
      <canvas
        ref={labelLayerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-20"
      />
      <div
        ref={cursorRef}
        aria-hidden="true"
        className="wordmark-pills-cursor"
      />
    </>
  );
}

export default WordmarkPills;
