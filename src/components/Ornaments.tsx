"use client";

import { motion, type Variants } from "framer-motion";
import { useId } from "react";

type SvgProps = { className?: string };

const r2 = (n: number) => Math.round(n * 100) / 100;
const safeId = (id: string) => id.replace(/[^a-zA-Z0-9_-]/g, "");

/** Eight-pointed star (two overlapping squares), as an SVG path. Used by the "star" seal. */
function starPath(cx: number, cy: number, R: number) {
  const ri = R * 0.7654;
  const pts = Array.from({ length: 16 }, (_, k) => {
    const a = (k * Math.PI) / 8 - Math.PI / 2;
    const r = k % 2 === 0 ? R : ri;
    return `${r2(cx + r * Math.cos(a))},${r2(cy + r * Math.sin(a))}`;
  });
  return `M${pts.join(" L")}Z`;
}

type PetalOpts = { inner?: number; w?: number; rot?: number; round?: number };

/**
 * `n` petals around (cx, cy), as one SVG path. Each petal runs from radius `inner`
 * to its tip at `R`; `w` is its width and `round` how full its tip is (low = a leaf).
 */
function petals(cx: number, cy: number, R: number, n: number, { inner = 0, w = 0.42, rot = -90, round = 0.75 }: PetalOpts = {}) {
  let d = "";
  for (let k = 0; k < n; k++) {
    const a = ((rot + (k * 360) / n) * Math.PI) / 180;
    const ux = Math.cos(a);
    const uy = Math.sin(a);
    const P = (along: number, side: number) => `${r2(cx + ux * along - uy * side)},${r2(cy + uy * along + ux * side)}`;
    const W = R * w;
    const mid = inner + (R - inner) * 0.3;
    d += `M${P(inner, 0)}C${P(mid, W)} ${P(R, W * round)} ${P(R, 0)}C${P(R, -W * round)} ${P(mid, -W)} ${P(inner, 0)}Z`;
  }
  return d;
}

/** A single pointed leaf from (x, y), `len` long, pointing at `deg` degrees. */
const leaf = (x: number, y: number, len: number, deg: number, w = 0.3) => petals(x, y, len, 1, { rot: deg, w, round: 0.12 });

/* ------------------------------------------------------------------ */
/* Small flower & divider                                              */
/* ------------------------------------------------------------------ */
export function Flower({ className = "" }: SvgProps) {
  return (
    <svg viewBox="-10 -10 20 20" className={`inline-block size-2.5 fill-accent ${className}`} aria-hidden>
      <path d={petals(0, 0, 10, 6, { inner: 2.6, w: 0.52, round: 0.85 })} />
      <circle r="1.9" />
    </svg>
  );
}

/** Floral divider: a gold blossom between leaves, buds and tapering lines. */
export function Divider({ className = "" }: SvgProps) {
  const half = (
    <>
      <path d="M90 11.6 L8 12 L90 12.4Z" />
      <path d={leaf(107, 12, 13, 205, 0.32)} />
      <path d={leaf(107, 12, 13, 155, 0.32)} />
      <path d={petals(86, 12, 4.2, 5, { inner: 1, w: 0.5, round: 0.8 })} />
      <circle cx="73" cy="12" r="1" />
      <circle cx="64" cy="12" r="0.7" />
    </>
  );
  return (
    <div aria-hidden className={`flex justify-center ${className}`}>
      <svg viewBox="0 0 240 24" className="h-6 w-60 fill-accent text-accent">
        {half}
        <g transform="translate(240 0) scale(-1 1)">{half}</g>
        <path d={petals(120, 12, 10, 8, { inner: 3.2, w: 0.4, round: 0.8 })} />
        <circle cx="120" cy="12" r="2.1" />
      </svg>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Islamic floral pattern (Iznik-style rosettes, buds and vines)       */
/* ------------------------------------------------------------------ */
const circle = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const TILE_CORNERS = [[0, 0], [80, 0], [0, 80], [80, 80]];
const TILE_BUDS = [[40, 0], [40, 80], [0, 40], [80, 40]];
/** Everything in the tile except the vines, as one path. */
const TILE_FLOWERS = [
  // central rosette
  petals(40, 40, 15, 8, { inner: 3.6, w: 0.4, round: 0.8 }),
  circle(40, 40, 2.4),
  // blossoms that meet on the corners when tiled
  ...TILE_CORNERS.map(([x, y]) => petals(x, y, 9, 6, { inner: 2.2, w: 0.5, round: 0.85, rot: -60 }) + circle(x, y, 1.6)),
  // small buds on the edges
  ...TILE_BUDS.map(([x, y]) => petals(x, y, 4.6, 4, { inner: 0.8, w: 0.5, rot: -45 })),
].join("");
/** A curling vine with leaves, from the centre towards one corner. */
const TILE_VINE = `M51.5 51.5C60 49 61 66 70.5 70.5${leaf(58.5, 56, 8, -35)}${leaf(62, 63, 8, 115)}`;
const TILE_TURNS = [0, 90, 180, 270];

function FloralTile() {
  return (
    <>
      <path d={TILE_FLOWERS} />
      {TILE_TURNS.map((deg) => (
        <path key={deg} d={TILE_VINE} transform={`rotate(${deg} 40 40)`} />
      ))}
    </>
  );
}

/** The same tile as a CSS image, to use as a mask. */
const TILE_MASK = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80"><g fill="none" stroke="#000" stroke-width=".75" stroke-linejoin="round" stroke-linecap="round"><path d="${TILE_FLOWERS}"/>${TILE_TURNS.map(
    (deg) => `<path d="${TILE_VINE}" transform="rotate(${deg} 40 40)"/>`,
  ).join("")}</g></svg>`,
).replace(/[()']/g, (c) => `%${c.charCodeAt(0).toString(16)}`)}")`;

/**
 * Tiling floral pattern. Colour comes from `currentColor`.
 * `emboss` draws it as if pressed into paper (for the envelope).
 */
export function GeoPattern({ className, emboss = false, size = 80 }: SvgProps & { emboss?: boolean; size?: number }) {
  const id = safeId(useId());
  return (
    <svg className={className} aria-hidden>
      <defs>
        <pattern id={`geo-${id}`} width={size} height={size} patternUnits="userSpaceOnUse">
          <g fill="none" strokeWidth={emboss ? 1.2 : 0.75} transform={`scale(${size / 80})`} strokeLinejoin="round" strokeLinecap="round">
            {emboss ? (
              <>
                <g stroke="#fff" strokeOpacity="0.85" transform="translate(0.7 0.7)">
                  <FloralTile />
                </g>
                <g stroke="#8c7a55" strokeOpacity="0.16" transform="translate(-0.5 -0.5)">
                  <FloralTile />
                </g>
              </>
            ) : (
              <g stroke="currentColor">
                <FloralTile />
              </g>
            )}
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#geo-${id})`} />
    </svg>
  );
}

/** A border of a flowering vine between two lines. Colour comes from `currentColor`. */
export function GeoBand({ className }: SvgProps) {
  const id = safeId(useId());
  return (
    <svg className={className} height="22" aria-hidden>
      <defs>
        <pattern id={`band-${id}`} width="32" height="18" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="0.75" strokeLinecap="round">
            <path d="M0 9C8 3.5 8 3.5 16 9S24 14.5 32 9" />
            <path d={leaf(8, 4.9, 4.6, -150, 0.34)} />
            <path d={leaf(24, 13.1, 4.6, 30, 0.34)} />
          </g>
          <path d={petals(16, 9, 4.4, 5, { inner: 1.1, w: 0.52, round: 0.85 })} fill="currentColor" fillOpacity="0.85" />
        </pattern>
      </defs>
      <rect y="0.5" width="100%" height="0.8" fill="currentColor" />
      <rect y="20.7" width="100%" height="0.8" fill="currentColor" />
      <rect y="2" width="100%" height="18" fill={`url(#band-${id})`} />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Hanging flowers                                                     */
/* ------------------------------------------------------------------ */
const TONES = {
  ivory: { light: "#ffffff", deep: "#f1e4c6", back: "#e9d6a8" },
  blush: { light: "#fffaf8", deep: "#f1d3c9", back: "#e5bdb0" },
};

/**
 * A strand of blossoms hanging on a fine gold stem, glowing softly.
 * The stem starts at the top edge so it continues the chain above it.
 */
export function HangingBlooms({ className, tone = "ivory" }: SvgProps & { tone?: keyof typeof TONES }) {
  const id = safeId(useId());
  const c = TONES[tone];
  const gold = `url(#bg-${id})`;
  const petal = `url(#bp-${id})`;
  const bloom = (x: number, y: number, R: number, n: number, layered = false) => (
    <g>
      {layered && <path d={petals(x, y, R * 0.92, n, { inner: 0, w: 0.42, rot: -90 + 180 / n })} fill={c.back} stroke="#b8944f" strokeWidth="0.4" />}
      <path d={petals(x, y, R, n, { inner: 0, w: 0.44, round: 0.85 })} fill={petal} stroke="#b8944f" strokeWidth="0.5" />
      {Array.from({ length: n }, (_, k) => {
        const a = ((-90 + (k * 360) / n) * Math.PI) / 180;
        return <circle key={k} cx={r2(x + Math.cos(a) * R * 0.34)} cy={r2(y + Math.sin(a) * R * 0.34)} r={r2(R * 0.045 + 0.35)} fill="#c9a253" />;
      })}
      <circle cx={x} cy={y} r={r2(R * 0.2)} fill={gold} />
    </g>
  );
  return (
    <div className={`relative ${className ?? ""}`} aria-hidden>
    <div
      className="flicker absolute left-[-6.7%] top-[18.75%] h-[65%] w-[113.4%]"
      style={{ background: "radial-gradient(closest-side, rgb(255 255 255 / 0.75), rgb(255 255 255 / 0))" }}
    />
    <svg viewBox="0 0 60 160" className="relative block w-full overflow-visible">
      <defs>
        <linearGradient id={`bg-${id}`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#ecd597" />
          <stop offset="0.45" stopColor="#bf9447" />
          <stop offset="1" stopColor="#80591f" />
        </linearGradient>
        <radialGradient id={`bp-${id}`} cx="0.5" cy="0.5" r="0.55">
          <stop offset="0.15" stopColor={c.light} />
          <stop offset="1" stopColor={c.deep} />
        </radialGradient>
        <linearGradient id={`bl-${id}`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#b7c4a4" />
          <stop offset="1" stopColor="#71866a" />
        </linearGradient>
      </defs>
      <path d="M30 0C27 14 33 22 30 34C27 52 33 64 30 80C27 97 33 109 30 122C28.5 131 31.5 136 30 142" fill="none" stroke={gold} strokeWidth="0.9" />
      <g fill={`url(#bl-${id})`} stroke="#6b7f62" strokeWidth="0.35" strokeOpacity="0.6">
        <path d={leaf(30, 15, 10, 150)} />
        <path d={leaf(30, 54, 12, 148)} />
        <path d={leaf(30, 58, 12, 32)} />
        <path d={leaf(30, 101, 10, 152)} />
        <path d={leaf(30, 104, 10, 28)} />
      </g>
      {bloom(30, 34, 10, 5)}
      {bloom(30, 80, 17, 8, true)}
      {bloom(30, 122, 7.5, 5)}
      {/* bud */}
      <path d="M30 141C27 145 26.5 150 30 156C33.5 150 33 145 30 141Z" fill={petal} stroke="#b8944f" strokeWidth="0.5" />
      <path d={leaf(30, 143, 6, 120, 0.35)} fill={`url(#bl-${id})`} />
      <path d={leaf(30, 143, 6, 60, 0.35)} fill={`url(#bl-${id})`} />
    </svg>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Mosque skyline                                                      */
/* ------------------------------------------------------------------ */
function Crescent({ x, y, r }: { x: number; y: number; r: number }) {
  const t = x + r * 0.4;
  return <path d={`M${t} ${y - r} A${r} ${r} 0 1 0 ${t} ${y + r} A${r * 0.8} ${r * 0.8} 0 1 1 ${t} ${y - r}Z`} />;
}

function Minaret({ x }: { x: number }) {
  return (
    <g>
      <rect x={x - 6} y="52" width="12" height="108" />
      <rect x={x - 10} y="80" width="20" height="4" />
      <rect x={x - 10} y="110" width="20" height="4" />
      <rect x={x - 4} y="38" width="8" height="14" />
      <path d={`M${x - 5} 38L${x} 20L${x + 5} 38Z`} />
      <path d={`M${x - 2.5} 100 v-6 q2.5 -4 5 0 v6`} />
      <g className="fill-accent stroke-none">
        <Crescent x={x} y={14} r={3.4} />
      </g>
    </g>
  );
}

function BlossomRow({ y }: { y: number }) {
  return (
    <g fill="none" stroke="currentColor" strokeWidth="0.7">
      {Array.from({ length: 16 }, (_, i) => (
        <path key={i} d={petals(12.5 + i * 25, y + 6, 5, 6, { inner: 1.2, w: 0.5, round: 0.85 })} />
      ))}
      <path d={`M0 ${y + 13}H400`} />
    </g>
  );
}

export function MosqueSkyline({ className }: SvgProps) {
  const id = safeId(useId());
  const sparkles = [
    [30, 30],
    [110, 18],
    [150, 52],
    [262, 24],
    [300, 62],
    [376, 34],
    [92, 72],
  ];
  return (
    <div className={`relative ${className ?? ""}`} aria-hidden>
    <svg viewBox="0 0 400 178" className="block w-full">
      <defs>
        <radialGradient id={`mglow-${id}`}>
          <stop offset="0" stopColor="#e9c97f" stopOpacity="0.35" />
          <stop offset="1" stopColor="#e9c97f" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="200" cy="96" rx="170" ry="84" fill={`url(#mglow-${id})`} />
      <g className="fill-bg stroke-accent" strokeWidth="1.1" strokeLinejoin="round">
        <Minaret x={56} />
        <Minaret x={344} />
        <rect x="84" y="118" width="42" height="42" />
        <rect x="274" y="118" width="42" height="42" />
        <path d="M89 118C89 104 99 100 105 92C111 100 121 104 121 118Z" />
        <path d="M279 118C279 104 289 100 295 92C301 100 311 104 311 118Z" />
        <path d="M105 92v-6M295 92v-6" />
        <path d="M96 160v-18q9 -10 18 0v18M286 160v-18q9 -10 18 0v18" />
        <rect x="126" y="100" width="148" height="60" />
        <rect x="160" y="88" width="80" height="12" />
        <path d="M160 88C156 54 186 46 200 26C214 46 244 54 240 88Z" />
        <path d="M200 26V13" />
        <path d="M185 160V132Q185 120 200 113Q215 120 215 132V160Z" />
        <path d="M144 150V137Q144 129 154 125Q164 129 164 137V150Z M236 150V137Q236 129 246 125Q256 129 256 137V150Z" />
      </g>
      <g className="fill-accent">
        <Crescent x={200} y={8} r={4.4} />
      </g>
      <path d="M0 160.5H400" className="stroke-accent" strokeWidth="1.1" />
      <g className="text-accent">
        <BlossomRow y={163} />
      </g>
    </svg>
    {sparkles.map(([x, y], i) => (
      <span
        key={`${x}-${y}`}
        className="twinkle absolute aspect-square w-[2%]"
        style={{ left: `${r2(x / 4 - 1)}%`, top: `${r2(((y - 4) / 178) * 100)}%`, animationDelay: `${r2(-i * 0.7)}s` }}
      >
        <svg viewBox="-4 -4 8 8" className="block h-full w-full fill-accent">
          <path d={petals(0, 0, 3.6, 5, { inner: 0.6, w: 0.5, round: 0.85 })} />
        </svg>
      </span>
    ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Flowers on the corners of framed boxes                              */
/* ------------------------------------------------------------------ */
export function CornerFlowers() {
  return (
    <>
      {["-top-1.5 -end-1.5", "-bottom-1.5 -start-1.5"].map((p) => (
        <span key={p} aria-hidden className={`absolute ${p} grid size-3 place-items-center`}>
          <Flower className="!size-3" />
        </span>
      ))}
      <CornerBlossoms corner="top-start" />
      <CornerBlossoms corner="bottom-end" />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Wax seal                                                            */
/* ------------------------------------------------------------------ */
const SEAL_EDGE = (() => {
  const out: string[] = [];
  for (let i = 0; i < 90; i++) {
    const a = (i / 90) * Math.PI * 2;
    const r = 52 + 2.6 * Math.sin(a * 5 + 0.6) + 1.8 * Math.sin(a * 9 + 2) + 1.2 * Math.sin(a * 14 + 4);
    out.push(`${r2(60 + r * Math.cos(a))},${r2(60 + r * Math.sin(a))}`);
  }
  return `M${out.join(" L")}Z`;
})();

export function WaxSeal({ symbol, className }: { symbol: string; className?: string }) {
  const id = safeId(useId());
  const edge = { stroke: "color-mix(in srgb, var(--c-wax) 70%, #6a5a3a)" };
  const emb = `url(#emb-${id})`;
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden>
      <defs>
        <radialGradient id={`wax-${id}`} cx="0.4" cy="0.35" r="0.75">
          <stop offset="0" style={{ stopColor: "color-mix(in srgb, var(--c-wax) 70%, white)" }} />
          <stop offset="0.6" style={{ stopColor: "var(--c-wax)" }} />
          <stop offset="1" style={{ stopColor: "color-mix(in srgb, var(--c-wax) 80%, #8a7650)" }} />
        </radialGradient>
        <linearGradient id={`emb-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: "color-mix(in srgb, var(--c-wax) 50%, white)" }} />
          <stop offset="1" style={{ stopColor: "color-mix(in srgb, var(--c-wax) 82%, #7a6845)" }} />
        </linearGradient>
      </defs>
      <path d={SEAL_EDGE} fill={`url(#wax-${id})`} />
      <circle cx="60" cy="60" r="37" fill="none" stroke={emb} strokeWidth="5" />
      <circle cx="60" cy="60" r="34.5" style={{ fill: "color-mix(in srgb, var(--c-wax) 92%, white)" }} />
      <circle cx="60" cy="60" r="34.5" fill="none" style={edge} strokeOpacity="0.5" strokeWidth="1" />
      {symbol === "flower" ? (
        <g style={edge}>
          <path d={petals(60, 60, 26, 8, { inner: 5.5, w: 0.42, round: 0.8 })} fill={emb} strokeOpacity="0.5" strokeWidth="0.9" />
          <path d={petals(60, 60, 13, 8, { inner: 5, w: 0.4, rot: -67.5 })} fill="none" strokeOpacity="0.4" strokeWidth="0.7" />
          <circle cx="60" cy="60" r="4.2" fill={emb} strokeOpacity="0.4" strokeWidth="0.6" />
        </g>
      ) : symbol === "star" ? (
        <g>
          <path d={starPath(60, 60, 25)} fill={emb} style={edge} strokeOpacity="0.5" strokeWidth="0.9" />
          <path d={starPath(60, 60, 14)} fill="none" style={edge} strokeOpacity="0.45" strokeWidth="0.8" />
          <circle cx="60" cy="60" r="4" fill={emb} style={edge} strokeOpacity="0.4" strokeWidth="0.6" />
        </g>
      ) : symbol === "heart" ? (
        <path
          transform="translate(60 62)"
          d="M0 12 C -16 1, -17 -9, -10 -13 C -5 -16, -1 -12, 0 -8 C 1 -12, 5 -16, 10 -13 C 17 -9, 16 1, 0 12Z"
          fill={emb}
          style={edge}
          strokeOpacity="0.45"
          strokeWidth="0.8"
        />
      ) : (
        <text
          x="60"
          y="61"
          textAnchor="middle"
          dominantBaseline="middle"
          style={{ ...edge, fontFamily: "var(--font-cinzel), var(--font-ruqaa), serif" }}
          fontSize={symbol.length > 2 ? 20 : 28}
          fill={emb}
          strokeOpacity="0.45"
          strokeWidth="0.6"
        >
          {symbol}
        </text>
      )}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Animated pieces                                                     */
/* ------------------------------------------------------------------ */
const rnd = (i: number, salt: number) => {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/**
 * Two fine branches of leaves and blossoms curving around the names, open at the
 * top and bottom so no text is crossed. The stems draw themselves, then the leaves
 * and flowers appear one by one. Colour comes from `currentColor`.
 */
const WREATH_R = 92;
const onArc = (deg: number, r = WREATH_R): [number, number] => [r2(Math.cos((deg * Math.PI) / 180) * r), r2(Math.sin((deg * Math.PI) / 180) * r)];
const WREATH_LEAVES = Array.from({ length: 10 }, (_, i) => {
  const a = 134 + i * 10.2;
  const out = i % 2 === 0;
  const [x, y] = onArc(a);
  return { x, y, len: r2(15 - i * 0.75), deg: a + 90 + (out ? -42 : 42) };
});

function WreathBranch({ play, delay }: { play: boolean; delay: number }) {
  const [x0, y0] = onArc(126);
  const [x1, y1] = onArc(234);
  const [bx, by] = onArc(168, WREATH_R + 9);
  const [cx, cy] = onArc(206, WREATH_R - 9);
  const [tx, ty] = onArc(236.5);
  const show = (d: number) => ({
    initial: { opacity: 0 },
    animate: play ? { opacity: 1 } : {},
    transition: { duration: 0.9, delay: d },
  });
  const blossom = (x: number, y: number, R: number, rot: number) => (
    <>
      <path d={petals(x, y, R, 5, { inner: R * 0.18, w: 0.55, round: 0.9, rot })} fill="#fffdf8" fillOpacity="0.9" />
      <circle cx={x} cy={y} r={r2(R * 0.22)} fill="currentColor" stroke="none" />
    </>
  );
  return (
    <g>
      <motion.path
        d={`M${x0} ${y0}A${WREATH_R} ${WREATH_R} 0 0 1 ${x1} ${y1}`}
        initial={{ pathLength: 0, opacity: 0 }}
        animate={play ? { pathLength: 1, opacity: 1 } : {}}
        transition={{ duration: 2.4, delay, ease: "easeInOut" }}
      />
      {WREATH_LEAVES.map((l, i) => (
        <motion.path key={i} d={leaf(l.x, l.y, l.len, l.deg, 0.34)} fill="currentColor" fillOpacity="0.1" {...show(delay + 0.5 + i * 0.16)} />
      ))}
      <motion.g {...show(delay + 0.3)}>{blossom(x0, y0, 7, -20)}</motion.g>
      <motion.g {...show(delay + 1.2)}>
        <path d={`M${onArc(165).join(" ")}L${bx} ${by}`} />
        {blossom(bx, by, 4.6, 10)}
      </motion.g>
      <motion.g {...show(delay + 1.7)}>
        <path d={`M${onArc(203).join(" ")}L${cx} ${cy}`} />
        {blossom(cx, cy, 3.8, 30)}
      </motion.g>
      <motion.circle cx={tx} cy={ty} r="1.9" fill="currentColor" stroke="none" {...show(delay + 2.2)} />
    </g>
  );
}

export function NameWreath({ className, play }: SvgProps & { play: boolean }) {
  return (
    <div className={className} aria-hidden>
      <svg viewBox="-110 -110 220 220" className="h-full w-full overflow-visible" fill="none" stroke="currentColor" strokeWidth="0.55" strokeLinecap="round" strokeLinejoin="round">
        <WreathBranch play={play} delay={0.6} />
        <g transform="scale(-1 1)">
          <WreathBranch play={play} delay={0.8} />
        </g>
      </svg>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Blossoms tucked on the corners of the boxes                          */
/* ------------------------------------------------------------------ */
type Corner = "top-start" | "top-end" | "bottom-start" | "bottom-end";
const CORNER_POS: Record<Corner, string> = {
  // the art is drawn for the top-left corner; these mirror it onto the others
  "top-start": "-top-[38px] -start-[38px] rtl:-scale-x-100",
  "top-end": "-top-[38px] -end-[38px] -scale-x-100 rtl:scale-x-100",
  "bottom-start": "-bottom-[38px] -start-[38px] -scale-y-100 rtl:-scale-x-100",
  "bottom-end": "-bottom-[38px] -end-[38px] -scale-x-100 -scale-y-100 rtl:scale-x-100",
};

const soft = [0.16, 1, 0.3, 1] as const;
/** Each flower opens from a small closed bud, turning a little as it unfolds. */
const bloomIn = {
  hidden: { transform: "rotate(-40deg) scale(0.15)", opacity: 0 },
  show: (i: number) => ({
    transform: "rotate(0deg) scale(1)",
    opacity: 1,
    transition: { duration: 1.5, delay: 0.55 + i * 0.35, ease: soft, opacity: { duration: 0.5, delay: 0.55 + i * 0.35 } },
  }),
};
/** Leaves unfurl from their stem first. */
const leafIn = {
  hidden: { transform: "scale(0)", opacity: 0 },
  show: (i: number) => ({ transform: "scale(1)", opacity: 1, transition: { duration: 1.1, delay: i * 0.15, ease: soft } }),
};

const shadowIn = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 1.2, delay: 1 } },
};
/** Each corner starts at a different moment, so the sprays never move in step. */
const CORNER_DELAY: Record<Corner, number> = { "top-start": 0, "top-end": -1.7, "bottom-start": -3.1, "bottom-end": -5.2 };

/**
 * One piece of a corner spray on its own sheet, growing from the point (x, y).
 * Separate sheets let the graphics chip open each flower without redrawing it.
 */
function Sheet({ x, y, i, variants, children }: { x: number; y: number; i: number; variants: Variants; children: React.ReactNode }) {
  return (
    <motion.span
      className="absolute inset-0"
      style={{ transformOrigin: `${r2(((x + 30) / 60) * 100)}% ${r2(((y + 30) / 60) * 100)}%` }}
      custom={i}
      variants={variants}
    >
      <svg viewBox="-30 -30 60 60" className="block h-full w-full overflow-visible">
        {children}
      </svg>
    </motion.span>
  );
}

/**
 * A five-petalled blossom drawn a little irregular, like a real flower: petals of
 * slightly different length and angle, a blush heart and fine stamens.
 */
function Blossom({ x, y, R, seed, id, blush = false }: { x: number; y: number; R: number; seed: number; id: string; blush?: boolean }) {
  return (
    <g>
      <defs>
        <radialGradient id={`bl-${id}-${seed}`} gradientUnits="userSpaceOnUse" cx={x} cy={y} r={R}>
          {(blush ? ["#efc6b8", "#f9e4dc", "#fff6f2"] : ["#f3e3bf", "#fffcf4", "#ffffff"]).map((c, i) => (
            <stop key={c} offset={[0.1, 0.5, 1][i]} stopColor={c} />
          ))}
        </radialGradient>
      </defs>
      {Array.from({ length: 5 }, (_, k) => {
        const len = R * (0.86 + rnd(k, seed) * 0.16);
        const rot = -90 + k * 72 + (rnd(k, seed + 7) - 0.5) * 12 + seed * 9;
        return (
          <path
            key={k}
            d={petals(x, y, len, 1, { w: 0.62 + rnd(k, seed + 3) * 0.1, round: 1, rot })}
            fill={`url(#bl-${id}-${seed})`}
            stroke={blush ? "#d4a99b" : "#d2c4a0"}
            strokeWidth="0.4"
          />
        );
      })}
      <circle cx={x} cy={y} r={r2(R * 0.34)} fill={blush ? "#e9b9aa" : "#f3e1b7"} opacity="0.8" />
      {Array.from({ length: 8 }, (_, k) => {
        const a = ((k * 45 + seed * 20) * Math.PI) / 180;
        const r = R * (0.36 + rnd(k, seed + 11) * 0.1);
        const ex = r2(x + Math.cos(a) * r);
        const ey = r2(y + Math.sin(a) * r);
        return (
          <g key={k}>
            <path d={`M${x} ${y}L${ex} ${ey}`} stroke="#c9a85e" strokeWidth="0.3" />
            <circle cx={ex} cy={ey} r={r2(R * 0.045 + 0.2)} fill="#b8913f" />
          </g>
        );
      })}
      <circle cx={x} cy={y} r={r2(R * 0.13)} fill={`url(#cbg-${id})`} />
    </g>
  );
}

/**
 * Three small blossoms with their leaves, sitting on a box's corner point. They
 * stay on the corner and outside the box, so they never cover its content.
 * When scrolled into view the leaves unfurl, then the flowers open one by one,
 * and afterwards the whole spray moves very slightly as if in a breeze.
 * Place inside a `relative` box.
 */
export function CornerBlossoms({ corner }: { corner: Corner }) {
  const id = safeId(useId());
  const leafFill = `url(#cbl-${id})`;
  const leaves: [number, number, number, number][] = [
    // x, y (the leaf's base), length, angle
    [0, 0, 22, 198],
    [0, 0, 21, 250],
    [-14, -12, 11, 225],
  ];
  return (
    <span aria-hidden className={`pointer-events-none absolute z-10 size-[76px] ${CORNER_POS[corner]}`}>
      <span className="breathe block h-full w-full" style={{ animationDelay: `${CORNER_DELAY[corner]}s` }}>
        <motion.span className="relative block h-full w-full" initial="hidden" whileInView="show" viewport={{ once: true, margin: "-30px" }}>
          <svg className="absolute size-0">
            <defs>
              <linearGradient id={`cbg-${id}`} x1="0" x2="1" y1="0" y2="1">
                <stop offset="0" stopColor="#ecd597" />
                <stop offset="1" stopColor="#a87b34" />
              </linearGradient>
              <linearGradient id={`cbl-${id}`} x1="0" x2="1" y1="0" y2="1">
                <stop offset="0" stopColor="#b9c9a6" />
                <stop offset="1" stopColor="#5f775a" />
              </linearGradient>
              <radialGradient id={`cbs-${id}`}>
                <stop offset="0.55" stopColor="#463719" stopOpacity="0.16" />
                <stop offset="1" stopColor="#463719" stopOpacity="0" />
              </radialGradient>
            </defs>
          </svg>
          {/* soft shadow under the flowers, painted once instead of a live filter */}
          <Sheet x={0} y={0} i={0} variants={shadowIn}>
            <circle cx="0.6" cy="1.8" r="12.5" fill={`url(#cbs-${id})`} />
            <circle cx="-13.6" cy="-10.6" r="8.8" fill={`url(#cbs-${id})`} />
            <circle cx="6.4" cy="-16.8" r="6.2" fill={`url(#cbs-${id})`} />
          </Sheet>
          {leaves.map(([x, y, len, deg], i) => {
            const a = (deg * Math.PI) / 180;
            return (
              <Sheet key={i} x={x} y={y} i={i} variants={leafIn}>
                <path d={leaf(x, y, len, deg, 0.34)} fill={leafFill} stroke="#56704f" strokeWidth="0.3" />
                <path d={`M${x} ${y}Q${r2(x + Math.cos(a + 0.06) * len * 0.5)} ${r2(y + Math.sin(a + 0.06) * len * 0.5)} ${r2(x + Math.cos(a) * len * 0.88)} ${r2(y + Math.sin(a) * len * 0.88)}`} fill="none" stroke="#e6eddb" strokeOpacity="0.6" strokeWidth="0.35" />
              </Sheet>
            );
          })}
          <Sheet x={-14} y={-12} i={1} variants={bloomIn}>
            <Blossom x={-14} y={-12} R={7.4} seed={2} id={id} blush />
          </Sheet>
          <Sheet x={6} y={-18} i={2} variants={bloomIn}>
            <Blossom x={6} y={-18} R={5} seed={3} id={id} />
          </Sheet>
          <Sheet x={0} y={0} i={0} variants={bloomIn}>
            <Blossom x={0} y={0} R={11} seed={1} id={id} />
          </Sheet>
        </motion.span>
      </span>
    </span>
  );
}

/** Specks of gold light drifting upwards. Phones show at most eight. */
export function GoldDust({ count = 14, className = "" }: { count?: number; className?: string }) {
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden>
      {Array.from({ length: count }, (_, i) => {
        const size = 2 + rnd(i, 1) * 3.5;
        return (
          <span
            key={i}
            className={`float-up absolute rounded-full ${i >= 8 ? "max-sm:hidden" : ""}`}
            style={
              {
                left: `${r2(rnd(i, 2) * 100)}%`,
                bottom: `${r2(rnd(i, 3) * 60 - 10)}%`,
                width: size,
                height: size,
                background: "#f4d993",
                boxShadow: `0 0 ${r2(size * 2.5)}px ${r2(size * 0.8)}px rgb(244 217 147 / 0.55)`,
                animationDuration: `${r2(7 + rnd(i, 4) * 8)}s`,
                animationDelay: `${r2(-rnd(i, 5) * 14)}s`,
                "--dx": `${r2((rnd(i, 6) - 0.5) * 70)}px`,
              } as React.CSSProperties
            }
          />
        );
      })}
    </div>
  );
}

/**
 * The floral pattern with a band of light travelling across it.
 * Place inside a `relative` element; colour comes from `currentColor`.
 */
export function LivePattern({ className = "", base = 0.1, glow = 0.6, size = 80 }: SvgProps & { base?: number; glow?: number; size?: number }) {
  return (
    <div className={`pointer-events-none absolute inset-0 ${className}`} aria-hidden>
      <div className="absolute inset-0" style={{ opacity: base }}>
        <GeoPattern size={size} className="h-full w-full" />
      </div>
      <div
        className="pattern-sweep absolute inset-0 text-[#f2d68f]"
        style={{ opacity: glow, maskImage: TILE_MASK, WebkitMaskImage: TILE_MASK, maskSize: `${size}px ${size}px`, WebkitMaskSize: `${size}px ${size}px` }}
      />
    </div>
  );
}
