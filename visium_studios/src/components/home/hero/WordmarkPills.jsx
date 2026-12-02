import { useEffect, useRef } from "react";

const MAX_PILLS = 20;
const PILL_W = 58;
const PILL_H = 22;
const GRAVITY = 1500;

function resolveCollision(pill, box, restitution = 0.22) {
  const halfW = PILL_W / 2;
  const halfH = PILL_H / 2;
  const left = box.x - halfW;
  const right = box.x + box.width + halfW;
  const top = box.y - halfH;
  const bottom = box.y + box.height + halfH;
  if (pill.x < left || pill.x > right || pill.y < top || pill.y > bottom) return;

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
      pill.spin = Math.max(-2.2, Math.min(2.2, pill.spin));
    }
  } else {
    const normal = dx < 0 ? -1 : 1;
    pill.x += normal * overlapX;
    if (pill.vx * normal < 0) pill.vx = -pill.vx * restitution;
  }
}

function WordmarkPills({ wordmarkRef, lettersSolid }) {
  const layerRef = useRef(null);
  const cursorRef = useRef(null);
  const pillsRef = useRef([]);
  const activeRef = useRef(false);

  useEffect(() => {
    const layer = layerRef.current;
    const wordmark = wordmarkRef.current;
    if (!layer || !wordmark || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const context = layer.getContext("2d");
    const cursor = cursorRef.current;
    let width = 0;
    let height = 0;
    let logoImage = null;
    let shelves = [];
    let lastTime = 0;
    let spawnElapsed = 0;
    let frame = 0;
    let pointer = null;

    const measure = () => {
      const bounds = wordmark.getBoundingClientRect();
      const ratio = window.devicePixelRatio || 1;
      width = bounds.width;
      height = bounds.height;
      layer.width = Math.round(width * ratio);
      layer.height = Math.round((height + 40) * ratio);
      layer.style.width = `${width}px`;
      layer.style.height = `${height + 40}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const img = wordmark.querySelector("img");
      logoImage = img;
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
            { x: sourceWidth * 0.25, y: sourceHeight * 0.52, width: sourceWidth * 0.59, height: sourceHeight * 0.47 },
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
    };

    const addPill = () => {
      if (pillsRef.current.length >= MAX_PILLS) pillsRef.current.shift();
      const left = width * 0.04;
      const span = Math.max(width * 0.92 - PILL_W, 1);
      const id = (pillsRef.current.at(-1)?.id ?? 0) + 1;
      pillsRef.current.push({
        id,
        x: left + Math.random() * span + PILL_W / 2,
        y: -PILL_H,
        vx: (Math.random() - 0.5) * 65,
        vy: 20 + Math.random() * 35,
        angle: (Math.random() - 0.5) * 0.18,
        spin: (Math.random() - 0.5) * 0.8,
        label: ["STUDIO", "VISIUM", "DESIGN", "DIGITAL", "BRAND"][Math.floor(Math.random() * 5)],
      });
    };

    const drawPill = (pill) => {
      context.save();
      context.translate(pill.x, pill.y);
      context.rotate(pill.angle);
      const radius = PILL_H / 2;
      context.beginPath();
      context.roundRect(-PILL_W / 2, -PILL_H / 2, PILL_W, PILL_H, radius);
      context.shadowColor = "rgba(11,11,11,.1)";
      context.shadowBlur = 7;
      context.shadowOffsetY = 2;
      context.fillStyle = "rgba(244,244,241,.1)";
      context.fill();
      context.shadowColor = "transparent";
      context.shadowBlur = 0;
      context.shadowOffsetY = 0;
      context.save();
      context.clip();
      if (logoImage?.complete && logoImage.naturalWidth) {
        const scaleX = width / logoImage.naturalWidth;
        const scaleY = height / logoImage.naturalHeight;
        const sourceCenterX = pill.x / scaleX;
        const sourceCenterY = pill.y / scaleY;
        const sourceW = PILL_W / (scaleX * 1.08);
        const sourceH = PILL_H / (scaleY * 1.08);
        const slices = 7;
        const sliceW = PILL_W / slices;
        for (let i = 0; i < slices; i += 1) {
          const progress = (i + 0.5) / slices;
          const wave = Math.sin(progress * Math.PI * 2 + pill.angle * 1.8) * (2.2 / scaleY);
          const sx = sourceCenterX - sourceW / 2 + i * sourceW / slices;
          const sy = sourceCenterY - sourceH / 2 + wave;
          context.drawImage(
            logoImage,
            sx,
            sy,
            sourceW / slices,
            sourceH,
            -PILL_W / 2 + i * sliceW,
            -PILL_H / 2,
            sliceW + 0.5,
            PILL_H,
          );
        }
      }
      context.fillStyle = "rgba(244,244,241,.12)";
      context.fillRect(-PILL_W / 2, -PILL_H / 2, PILL_W, PILL_H);
      const gloss = context.createLinearGradient(0, -PILL_H / 2, 0, PILL_H / 2);
      gloss.addColorStop(0, "rgba(255,255,255,.48)");
      gloss.addColorStop(0.32, "rgba(255,255,255,.08)");
      gloss.addColorStop(1, "rgba(210,220,230,.1)");
      context.fillStyle = gloss;
      context.fillRect(-PILL_W / 2, -PILL_H / 2, PILL_W, PILL_H);
      context.restore();
      context.strokeStyle = "rgba(11,11,11,.86)";
      context.lineWidth = 1.45;
      context.stroke();
      context.beginPath();
      context.roundRect(-PILL_W / 2 + 1.2, -PILL_H / 2 + 1.2, PILL_W - 2.4, PILL_H - 2.4, radius);
      context.strokeStyle = "rgba(255,255,255,.52)";
      context.lineWidth = 0.65;
      context.stroke();
      context.beginPath();
      context.moveTo(-PILL_W * 0.3, -PILL_H * 0.26);
      context.quadraticCurveTo(0, -PILL_H * 0.42, PILL_W * 0.3, -PILL_H * 0.26);
      context.strokeStyle = "rgba(255,255,255,.96)";
      context.lineWidth = 1.15;
      context.stroke();
      context.font = "500 8px 'DM Mono', monospace";
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.lineJoin = "round";
      context.fillStyle = "#0B0B0B";
      context.shadowColor = "rgba(244,244,241,.88)";
      context.shadowBlur = 1.5;
      context.fillText(pill.label, 0, 0.5);
      context.shadowColor = "transparent";
      context.shadowBlur = 0;
      context.restore();
    };

    const tick = (now) => {
      if (!lastTime) lastTime = now;
      const dt = Math.min((now - lastTime) / 1000, 1 / 30);
      lastTime = now;

      if (activeRef.current) {
        spawnElapsed += dt;
        if (spawnElapsed >= 0.34) {
          spawnElapsed = 0;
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
          const radius = 104;
          if (distance < radius) {
            const strength = (1 - distance / radius) * 1750;
            pill.vx += (dx / distance * strength + pointer.vx * 0.28) * dt;
            pill.vy += (dy / distance * strength + pointer.vy * 0.18) * dt;
            pill.spin += (pointer.vx * dy - pointer.vy * dx) * 0.000035;
          }
        }
        pill.vx *= 0.995;
        pill.vy += GRAVITY * dt;
        pill.x += pill.vx * dt;
        pill.y += pill.vy * dt;
        pill.spin *= Math.exp(-5 * dt);
        pill.angle += pill.spin * dt;
        for (const shelf of activeShelves) {
          resolveCollision(pill, shelf, shelf.restitution);
        }

        if (pill.x < PILL_W / 2) { pill.x = PILL_W / 2; pill.vx = Math.abs(pill.vx) * 0.2; }
        if (pill.x > width - PILL_W / 2) { pill.x = width - PILL_W / 2; pill.vx = -Math.abs(pill.vx) * 0.2; }
        drawPill(pill);
      }
      // Rounded collision keeps the pills tumbling and stacking like small
      // objects instead of passing through one another on the letter ledges.
      for (let i = 0; i < pillsRef.current.length; i += 1) {
        const a = pillsRef.current[i];
        for (let j = i + 1; j < pillsRef.current.length; j += 1) {
          const b = pillsRef.current[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const distance = Math.hypot(dx, dy) || 0.001;
          const minimum = PILL_H * 0.88;
          if (distance >= minimum) continue;
          const nx = dx / distance;
          const ny = dy / distance;
          const overlap = minimum - distance;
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
          a.spin = Math.max(-2.2, Math.min(2.2, a.spin - relativeNormal * 0.002));
          b.spin = Math.max(-2.2, Math.min(2.2, b.spin + relativeNormal * 0.002));
        }
      }
      if (pointer) {
        pointer.vx *= 0.88;
        pointer.vy *= 0.88;
      }
      pillsRef.current = pillsRef.current.filter((pill) => pill.y < height + 40 + PILL_H * 2);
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
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || activeRef.current) return;
      activeRef.current = true;
      start();
    }, { threshold: 0.1 });
    visibilityObserver.observe(wordmark);
    window.addEventListener("resize", measure);
    wordmark.addEventListener("pointerenter", onEnter);
    wordmark.addEventListener("pointerleave", onLeave);
    wordmark.addEventListener("pointerdown", onEnter);
    window.addEventListener("pointermove", onGlobalPointerMove, { passive: true });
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
      <canvas ref={layerRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-10" />
      <div ref={cursorRef} aria-hidden="true" className="wordmark-pills-cursor" />
    </>
  );
}

export default WordmarkPills;
