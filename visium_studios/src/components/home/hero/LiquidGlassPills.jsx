import { useEffect, useRef } from "react";
import { OPTICS, renderLens } from "./lensRenderer.js";

// Raindrop style refraction for the wordmark pills, drawn on a plain 2D canvas.
// No WebGL and no external package. Each pill is refracted on the CPU from a
// cached snapshot of the wordmark, so the cost is tiny (58x22px lenses).

const MAX_DPR = 1.5;
const BACKDROP = [255, 255, 255]; // the page colour the pills sit on
const MOVE_EPSILON = 0.12; // device px; resting pills reuse their last bitmap

const surfaceStyle = {
  position: "absolute",
  inset: "0 0 auto",
  width: "100%",
  height: "calc(100% + 40px)",
};

function LiquidGlassPills({ lenses, paintLogo, logoRef, backdrop = BACKDROP }) {
  const canvasRef = useRef(null);
  const lensesRef = useRef(lenses);
  const paintRef = useRef(paintLogo);
  const backdropRef = useRef(backdrop);

  useEffect(() => {
    lensesRef.current = lenses;
  }, [lenses]);
  useEffect(() => {
    paintRef.current = paintLogo;
  }, [paintLogo]);
  useEffect(() => {
    backdropRef.current = backdrop;
  }, [backdrop]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    const source = document.createElement("canvas");
    const sourceCtx = source.getContext("2d", { willReadFrequently: true });
    let sourceData = null; // null when the canvas is tainted; fallback path is used
    let cache = new WeakMap();
    let dirty = true;
    let frame = 0;

    // Snapshot the wordmark once (and again on resize / image load).
    const rebuildSource = () => {
      const image = logoRef.current?.querySelector("img");
      if (!image?.complete || !image.naturalWidth || !canvas.width)
        return false;
      if (source.width !== canvas.width || source.height !== canvas.height) {
        source.width = canvas.width;
        source.height = canvas.height;
      }
      paintRef.current?.(sourceCtx);
      try {
        sourceData = sourceCtx.getImageData(0, 0, source.width, source.height);
      } catch {
        sourceData = null;
      }
      cache = new WeakMap();
      return true;
    };

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      canvas.width = Math.max(1, Math.round(bounds.width * ratio));
      canvas.height = Math.max(1, Math.round(bounds.height * ratio));
      dirty = true;
    };

    // Used only if the logo canvas can't be read back (cross-origin image).
    const bakeFallback = (entry, cx, cy, bw, bh, R) => {
      const e = entry.ctx;
      const zoom = 1.4;
      e.clearRect(0, 0, bw, bh);
      e.save();
      e.beginPath();
      e.roundRect(2, 2, bw - 4, bh - 4, R);
      e.clip();
      e.fillStyle = `rgb(${backdropRef.current.join(",")})`;
      e.fillRect(0, 0, bw, bh);
      e.drawImage(
        source,
        cx - bw / 2 / zoom,
        cy - bh / 2 / zoom,
        bw / zoom,
        bh / zoom,
        0,
        0,
        bw,
        bh,
      );
      const shade = e.createLinearGradient(0, 0, 0, bh);
      shade.addColorStop(0, "rgba(255,255,255,.35)");
      shade.addColorStop(0.5, "rgba(255, 255, 255, 0.9)");
      shade.addColorStop(1, "rgba(20,40,60,.22)");
      e.fillStyle = shade;
      e.fillRect(0, 0, bw, bh);
      e.restore();
      e.strokeStyle = "rgba(20,40,60,.18)";
      e.lineWidth = 1;
      e.beginPath();
      e.roundRect(2.5, 2.5, bw - 5, bh - 5, R);
      e.stroke();
    };

    const bake = (lens, cx, cy, rx, previous) => {
      const W = lens.w * rx;
      const H = lens.h * rx;
      const R = H / 2;
      const a = Math.max(0, W / 2 - R);
      const pad = 2;
      const bw = Math.ceil(W) + pad * 2;
      const bh = Math.ceil(H) + pad * 2;
      const x0 = Math.floor(cx - bw / 2);
      const y0 = Math.floor(cy - bh / 2);

      let entry = previous;
      if (!entry || entry.bw !== bw || entry.bh !== bh) {
        const bitmap = document.createElement("canvas");
        bitmap.width = bw;
        bitmap.height = bh;
        entry = {
          bw,
          bh,
          canvas: bitmap,
          ctx: bitmap.getContext("2d"),
          image: new ImageData(bw, bh),
        };
      }
      entry.x0 = x0;
      entry.y0 = y0;
      entry.cx = cx;
      entry.cy = cy;

      if (sourceData) {
        renderLens(entry.image.data, bw, bh, {
          src: sourceData,
          x0,
          y0,
          cx,
          cy,
          R,
          a,
          bg: backdropRef.current,
          optics: OPTICS,
        });
        entry.ctx.putImageData(entry.image, 0, 0);
      } else {
        bakeFallback(entry, cx, cy, bw, bh, R);
      }
      return entry;
    };

    const tick = () => {
      frame = requestAnimationFrame(tick);
      if (dirty && rebuildSource()) dirty = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const list = lensesRef.current;
      if (dirty || !list?.length) return;

      const bounds = canvas.getBoundingClientRect();
      const rx = canvas.width / Math.max(bounds.width, 1);
      for (const lens of list) {
        const cx = lens.x.get() * canvas.width;
        const cy = lens.y.get() * canvas.height;
        let entry = cache.get(lens.x);
        if (
          !entry ||
          Math.abs(entry.cx - cx) > MOVE_EPSILON ||
          Math.abs(entry.cy - cy) > MOVE_EPSILON
        ) {
          entry = bake(lens, cx, cy, rx, entry);
          cache.set(lens.x, entry);
        }
        ctx.save();
        ctx.shadowColor = "rgba(10,30,50,.24)";
        ctx.shadowBlur = 7 * rx;
        ctx.shadowOffsetY = 2.5 * rx;
        ctx.drawImage(entry.canvas, entry.x0, entry.y0);
        ctx.restore();
      }
    };

    const markDirty = () => {
      dirty = true;
    };
    const image = logoRef.current?.querySelector("img");
    image?.addEventListener("load", markDirty);
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      image?.removeEventListener("load", markDirty);
    };
  }, [logoRef]);

  return (
    <div className="wordmark-liquid-glass" style={surfaceStyle}>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
    </div>
  );
}

export default LiquidGlassPills;
