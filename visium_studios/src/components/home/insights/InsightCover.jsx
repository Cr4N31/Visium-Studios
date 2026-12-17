import { useId } from "react";

const D = "#0B0B0B";
const B = "#F4F4F1";

export const TONES = {
  graphite: { a: "#3B3B37", b: "#141413", ink: B },
  bone: { a: B, b: "#CFCFC6", ink: D },
  stone: { a: "#BDBDB3", b: "#7E7E76", ink: D },
};
export const TONE_KEYS = Object.keys(TONES);

// A faint guide line plus a bright copy that draws itself on hover
const Ln = ({ d, w }) => (
  <>
    <path className="ins-faint" d={d} />
    <path className="ins-draw" pathLength="1" d={d} strokeWidth={w} />
  </>
);

function Vendors({ ink }) {
  const ys = [60, 115, 170, 225, 280];
  return (
    <>
      <g fill="none" stroke={ink} strokeWidth="1.6" strokeLinecap="round">
        {ys.map((y) => (
          <Ln
            key={y}
            d={y === 170 ? "M60 170H300" : `M60 ${y}C170 ${y} 190 170 300 170`}
          />
        ))}
      </g>
      <g fill={ink}>
        {ys.map((y) => (
          <circle key={y} cx="60" cy={y} r="6" />
        ))}
      </g>
      <circle cx="300" cy="170" r="22" fill={D} />
      <circle cx="300" cy="170" r="7" fill={B} />
    </>
  );
}

function Brief({ ink }) {
  return (
    <>
      <g fill="none" stroke={ink} strokeWidth="1.6" strokeLinecap="round">
        <Ln d="M130 170C200 170 220 80 280 80" />
        <Ln d="M130 170H280" />
        <Ln d="M130 170C200 170 220 260 280 260" />
      </g>
      <rect x="40" y="135" width="90" height="70" rx="10" fill={D} />
      <rect x="54" y="152" width="40" height="4" rx="2" fill={B} />
      <rect x="54" y="164" width="28" height="4" rx="2" fill={B} opacity=".5" />
      {[58, 148, 238].map((y) => (
        <g key={y}>
          <rect x="280" y={y} width="80" height="44" rx="10" fill={D} />
          <circle cx="298" cy={y + 22} r="5" fill={B} />
        </g>
      ))}
    </>
  );
}

function Consolidate({ ink }) {
  return (
    <>
      <g fill="none" stroke={ink} strokeWidth="1.6">
        <rect x="110" y="90" width="180" height="150" rx="12" opacity=".35" />
        <g className="ins-slide" style={{ transformOrigin: "200px 170px" }}>
          <rect x="70" y="60" width="180" height="150" rx="12" opacity=".6" />
        </g>
        <rect
          className="ins-draw"
          pathLength="1"
          x="110"
          y="90"
          width="180"
          height="150"
          rx="12"
          strokeWidth="2.2"
        />
      </g>
      <rect x="150" y="130" width="100" height="70" rx="8" fill={D} />
      <circle cx="200" cy="165" r="8" fill={B} />
    </>
  );
}

function Scale({ ink }) {
  const rects = [
    [40, 30, 320, 280, 28],
    [90, 70, 220, 200, 20],
    [140, 110, 120, 120, 14],
  ];
  return (
    <>
      <g fill="none" stroke={ink} strokeWidth="1.6">
        {rects.map(([x, y, w, h, r]) => (
          <g key={x}>
            <rect
              className="ins-faint"
              x={x}
              y={y}
              width={w}
              height={h}
              rx={r}
            />
            <rect
              className="ins-draw"
              pathLength="1"
              x={x}
              y={y}
              width={w}
              height={h}
              rx={r}
            />
          </g>
        ))}
      </g>
      <circle cx="200" cy="170" r="9" fill={D} />
    </>
  );
}

function Frame({ ink }) {
  return (
    <>
      <g fill="none" stroke={ink} strokeWidth="1.6" strokeLinecap="round">
        <rect
          className="ins-faint"
          x="60"
          y="55"
          width="280"
          height="230"
          rx="16"
        />
        <rect
          className="ins-draw"
          pathLength="1"
          x="60"
          y="55"
          width="280"
          height="230"
          rx="16"
        />
        <Ln d="M60 100H340" />
        <Ln d="M90 150H250" />
        <Ln d="M90 180H210" />
      </g>
      <g fill={ink}>
        {[84, 100, 116].map((x) => (
          <circle key={x} cx={x} cy="78" r="4" />
        ))}
      </g>
      <rect x="90" y="215" width="110" height="38" rx="10" fill={D} />
      <circle cx="108" cy="234" r="5" fill={B} />
    </>
  );
}

export const COVERS = {
  vendors: Vendors,
  brief: Brief,
  consolidate: Consolidate,
  scale: Scale,
  frame: Frame,
};
export const COVER_KEYS = Object.keys(COVERS);

export default function InsightCover({ variant, tone = "graphite" }) {
  const gid = "cov" + useId().replace(/:/g, "");
  const Shape = COVERS[variant] ?? Vendors;
  const t = TONES[tone] ?? TONES.graphite;
  return (
    <svg
      className="ins-cover"
      viewBox="0 0 400 340"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={t.a} />
          <stop offset="1" stopColor={t.b} />
        </linearGradient>
      </defs>
      <rect width="400" height="340" fill={`url(#${gid})`} />
      <Shape ink={t.ink} />
    </svg>
  );
}
