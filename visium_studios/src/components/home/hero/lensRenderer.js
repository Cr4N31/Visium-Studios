// Pure CPU refraction for capsule shaped lenses. No WebGL, no DOM.
// Works on device pixels, so the caller decides the resolution.

export const OPTICS = {
  // Cross-section lens profile. 1 = no bending, below 1 = magnify.
  magnify: 0.7, // scale at the centre line (0.7 is roughly 1.4x zoom)
  edgeFlip: -0.3, // scale at the rim; negative = the image folds back like a raindrop
  power: 2.6, // how late the bending kicks in towards the rim (higher = flatter centre)
  xZoom: 0.12, // mild horizontal zoom along the length of the pill
  dispersion: 0.07, // red/blue split, strongest at the rim
  // Lighting. Light comes from the upper left.
  light: [-0.5, -0.86],
  rimShadow: 0.32, // darkening on the side facing away from the light
  rimRing: 0.12, // thin definition ring all the way round
  rimLight: 0.85, // bright rim on the lit side
  specular: 0.6, // small glint, upper left
  tint: 0.985, // overall body tint so the pill reads on pure white
};

export const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const smooth = (a, b, v) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

// Bilinear sample of one channel, composited over a flat backdrop colour.
export function sampleOver(data, sw, sh, ch, sx, sy, bg) {
  const fx = sx - 0.5;
  const fy = sy - 0.5;
  let x0 = Math.floor(fx);
  let y0 = Math.floor(fy);
  const tx = fx - x0;
  const ty = fy - y0;
  let x1 = x0 + 1;
  let y1 = y0 + 1;
  x0 = x0 < 0 ? 0 : x0 >= sw ? sw - 1 : x0;
  x1 = x1 < 0 ? 0 : x1 >= sw ? sw - 1 : x1;
  y0 = y0 < 0 ? 0 : y0 >= sh ? sh - 1 : y0;
  y1 = y1 < 0 ? 0 : y1 >= sh ? sh - 1 : y1;
  const i00 = (y0 * sw + x0) * 4;
  const i10 = (y0 * sw + x1) * 4;
  const i01 = (y1 * sw + x0) * 4;
  const i11 = (y1 * sw + x1) * 4;
  const w00 = (1 - tx) * (1 - ty);
  const w10 = tx * (1 - ty);
  const w01 = (1 - tx) * ty;
  const w11 = tx * ty;
  const a00 = data[i00 + 3] * w00;
  const a10 = data[i10 + 3] * w10;
  const a01 = data[i01 + 3] * w01;
  const a11 = data[i11 + 3] * w11;
  const alpha = (a00 + a10 + a01 + a11) / 255;
  const premul =
    (data[i00 + ch] * a00 +
      data[i10 + ch] * a10 +
      data[i01 + ch] * a01 +
      data[i11 + ch] * a11) /
    255;
  return bg * (1 - alpha) + premul;
}

/**
 * Renders one lens into `out` (RGBA, bw x bh).
 * p: { src: ImageData-like {data,width,height}, x0, y0 (top-left of the bitmap in
 *      source pixels), cx, cy (lens centre), R (cap radius), a (half spine length),
 *      bg: [r,g,b], optics }
 */
export function renderLens(out, bw, bh, p) {
  const { src, x0, y0, cx, cy, R, a, bg } = p;
  const o = p.optics || OPTICS;
  const { data, width: sw, height: sh } = src;
  const [LX, LY] = o.light;

  for (let py = 0; py < bh; py += 1) {
    for (let px = 0; px < bw; px += 1) {
      const idx = (py * bw + px) * 4;
      const gx = x0 + px + 0.5;
      const gy = y0 + py + 0.5;
      const lx = gx - cx;
      const ly = gy - cy;
      // Closest point on the spine of the capsule.
      const qx = lx < -a ? -a : lx > a ? a : lx;
      const vx = lx - qx;
      const vy = ly;
      const dist = Math.hypot(vx, vy);
      const cov = clamp01(R - dist + 0.5);
      if (cov <= 0) {
        out[idx] = out[idx + 1] = out[idx + 2] = out[idx + 3] = 0;
        continue;
      }

      const rho = Math.min(dist / R, 1);
      const inv = dist > 1e-4 ? 1 / dist : 0;
      const nx = vx * inv;
      const ny = vy * inv;

      // Refraction: scale the distance from the spine by k(rho).
      const k = o.magnify - (o.magnify - o.edgeFlip) * Math.pow(rho, o.power);
      const offx = vx * (k - 1) - lx * o.xZoom * (1 - rho * rho);
      const offy = vy * (k - 1);
      const disp = o.dispersion * (0.4 + 0.6 * rho);
      const sR = 1 - disp;
      const sB = 1 + disp;

      let r = sampleOver(
        data,
        sw,
        sh,
        0,
        gx + offx * sR,
        gy + offy * sR,
        bg[0],
      );
      let g = sampleOver(data, sw, sh, 1, gx + offx, gy + offy, bg[1]);
      let b = sampleOver(
        data,
        sw,
        sh,
        2,
        gx + offx * sB,
        gy + offy * sB,
        bg[2],
      );

      // Lighting.
      const rim = smooth(0.55, 1, rho);
      const nd = nx * LX + ny * LY;
      const hl = rim * Math.pow(Math.max(0, nd), 2.2) * o.rimLight;
      const sd = rim * Math.pow(Math.max(0, -nd), 1.3) * o.rimShadow;
      const ring = smooth(0.86, 1, rho) * o.rimRing;
      const dark = sd + ring;
      const body = o.tint - 0.03 * (ly / R + 1) * 0.5;

      r *= body * (1 - dark * 0.95);
      g *= body * (1 - dark * 0.8);
      b *= body * (1 - dark * 0.55);

      const dxs = (lx + a * 0.45) / (R * 0.9);
      const dys = (ly + R * 0.42) / (R * 0.22);
      const spec = Math.exp(-(dxs * dxs + dys * dys)) * o.specular;
      const lift = Math.min(1, hl + spec);
      r += (255 - r) * lift;
      g += (255 - g) * lift;
      b += (255 - b) * lift;

      out[idx] = r;
      out[idx + 1] = g;
      out[idx + 2] = b;
      out[idx + 3] = cov * 255;
    }
  }
}
