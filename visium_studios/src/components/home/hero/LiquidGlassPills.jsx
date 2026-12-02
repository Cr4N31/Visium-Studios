import { useEffect, useRef, useState } from "react";
import { Glass } from "@samasante/liquid-glass";

const surfaceStyle = {
  position: "absolute",
  inset: "0 0 auto",
  width: "100%",
  height: "calc(100% + 40px)",
};

function canUseWebGL2() {
  if (typeof document === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2");
    const supported = Boolean(gl);
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return supported;
  } catch {
    return false;
  }
}

function LiquidCanvasFallback({ lenses, logoRef }) {
  const canvasRef = useRef(null);
  const lensesRef = useRef(lenses);

  useEffect(() => {
    lensesRef.current = lenses;
  }, [lenses]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const context = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let frame = 0;

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const ratio = window.devicePixelRatio || 1;
      width = bounds.width;
      height = bounds.height;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const draw = () => {
      context.clearRect(0, 0, width, height);
      const image = logoRef.current?.querySelector("img");
      if (image?.complete && image.naturalWidth) {
        const imageHeight = width * image.naturalHeight / image.naturalWidth;
        const scaleX = width / image.naturalWidth;
        const scaleY = imageHeight / image.naturalHeight;
        for (const lens of lensesRef.current) {
          const x = lens.x.get() * width;
          const y = lens.y.get() * height;
          const w = lens.w;
          const h = lens.h;
          context.save();
          context.translate(x, y);
          context.beginPath();
          context.roundRect(-w / 2, -h / 2, w, h, lens.radius || h / 2);
          context.clip();
          const sourceW = w / (scaleX * 1.3);
          const sourceH = h / (scaleY * 1.2);
          const slices = 9;
          for (let i = 0; i < slices; i += 1) {
            const progress = (i + 0.5) / slices;
            const sy = y / scaleY - sourceH / 2 + Math.sin(progress * Math.PI * 2) * 4 / scaleY;
            const sx = x / scaleX - sourceW / 2 + i * sourceW / slices;
            context.drawImage(
              image,
              sx + Math.sin(progress * Math.PI) * 3 / scaleX,
              sy,
              sourceW / slices,
              sourceH,
              -w / 2 + i * w / slices,
              -h / 2,
              w / slices + 0.5,
              h,
            );
          }
          context.fillStyle = "rgba(220,232,240,.14)";
          context.fillRect(-w / 2, -h / 2, w, h);
          const shade = context.createRadialGradient(-w * 0.15, -h * 0.2, 1, 0, 0, w * 0.62);
          shade.addColorStop(0, "rgba(255,255,255,.16)");
          shade.addColorStop(1, "rgba(8,20,30,.18)");
          context.fillStyle = shade;
          context.fillRect(-w / 2, -h / 2, w, h);
          context.restore();
        }
      }
      frame = requestAnimationFrame(draw);
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    frame = requestAnimationFrame(draw);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [logoRef]);

  return <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />;
}

function LiquidGlassPills({ lenses, paintLogo, logoRef }) {
  const hostRef = useRef(null);
  const [webglAvailable, setWebglAvailable] = useState(canUseWebGL2);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !webglAvailable) return undefined;
    const observer = new MutationObserver(() => {
      if (host.textContent.includes("WebGL unavailable")) setWebglAvailable(false);
    });
    observer.observe(host, { childList: true, subtree: true, characterData: true });
    if (host.textContent.includes("WebGL unavailable")) setWebglAvailable(false);
    return () => observer.disconnect();
  }, [webglAvailable]);

  return (
    <div ref={hostRef} className="wordmark-liquid-glass" style={surfaceStyle}>
      {webglAvailable ? (
        <Glass
          draw={paintLogo}
          lenses={lenses}
          optics={{
            strength: 0.16,
            depth: 0.9,
            curvature: 0.78,
            bend: 0.86,
            bendWidth: 0.16,
            splay: 0.1,
            dispersion: 0.025,
            frost: 0.7,
            brightness: 0.015,
            specular: 0.14,
            sheen: 0.12,
            sheenWidth: 1,
            glow: 0.035,
          }}
          maxDpr={1.5}
          className="pointer-events-none absolute inset-0"
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
        />
      ) : (
        <LiquidCanvasFallback lenses={lenses} logoRef={logoRef} />
      )}
    </div>
  );
}

export default LiquidGlassPills;
