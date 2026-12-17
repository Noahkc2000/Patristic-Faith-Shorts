/* PRO VFX — LIGHT (2026-12-16). Opt-in. Research + usage table: .claude/skills/pro-vfx/references/RESEARCH.md §1.
   • <GodRays>      broad crepuscular rays from a window / cloud gap / sky opening (SVG, inside a scene <svg>)
   • <DivineBloom>  a soft TALL glow BEHIND A WHOLE holy figure (never a ring or disc at the head — reverence rule)
   • <LightWrapG>   the compositor's "light wrap": the bright background bleeds onto the lit edge of a character (SVG <g>)
   • <Halation>     screen-space finishing: film halation (warm red-orange edge glow round the hottest highlights) + a faint
                    neutral bloom, as ONE SVG filter on an HTML wrapper (no double render)
   • lampFlicker()  organic intensity for every flame-lit glow (lamps, candles, torches, fire light on faces)
   Reverence: divine light = broad rays from ABOVE/BEHIND or a soft bloom behind the whole body. GodRays refuses (moves) a
   source that sits on a holy head when you pass `holyHead`. */
import React from 'react';
import {clamp01, easeInOutSine, fbm, fxId, rgba, rnd, vnoise} from './core';

/** organic lamp / candle / torch intensity, ~0.8–1.08 (slow breathing + quick gutter). Multiply glow opacity by it. */
export const lampFlicker = (t: number, seed: string | number = 'lamp', amount = 1) =>
  1 + amount * (0.06 * fbm(t * 1.3, `${seed}s`, 2) + 0.05 * vnoise(t * 9, `${seed}q`) + 0.03 * vnoise(t * 23, `${seed}g`));

/* ────────────────────────────────────────── GOD RAYS ────────────────────────────────────────── */
export type GodRaysProps = {
  t: number;
  /** where the light comes from (px). Usually ABOVE the frame (y < 0) or at a window / cloud gap. */
  source: [number, number];
  /** direction the rays travel, degrees (90 = straight down, 60 = down-right, 120 = down-left) */
  angle?: number;
  /** total fan width in degrees (15–45 for a window shaft, 50–80 for sky light through clouds) */
  spread?: number;
  /** how far the rays reach (px) before fading out */
  length?: number;
  /** number of rays (6–14) */
  count?: number;
  color?: string;
  /** peak opacity (0.15–0.4: rays must stay a background element) */
  opacity?: number;
  /** softness (blur px, 6–18) */
  blur?: number;
  seed?: string;
  /** a holy figure's head position: the source is pushed ≥ 380 px above it so the rays never radiate from the head (halo rule) */
  holyHead?: [number, number];
  /** 0 → 1 reveal (rays grow out of the source along their length) — drive it with an eased envelope on the key word */
  reveal?: number;
};
export const GodRays: React.FC<GodRaysProps> = ({t, source, angle = 90, spread = 34, length = 1900, count = 9, color = '#FFE7B0',
  opacity = 0.28, blur = 12, seed = 'rays', holyHead, reveal = 1}) => {
  let [sx, sy] = source;
  if (holyHead) {
    const [hx, hy] = holyHead;
    if (Math.hypot(sx - hx, sy - hy) < 380) { sy = Math.min(sy, hy - 380); if (Math.abs(sx - hx) < 120) sx = hx + (sx >= hx ? 160 : -160); }
  }
  const id = fxId('rays', seed);
  const L = length * (0.25 + 0.75 * easeInOutSine(reveal));
  const rays: React.ReactNode[] = [];
  for (let i = 0; i < count; i++) {
    const r = (k: string) => rnd(`${seed}${i}${k}`);
    // rays sit at uneven angles (never a perfect fan — that reads as a logo), drift and breathe slowly and independently
    const base = angle - spread / 2 + spread * ((i + 0.5 + (r('j') - 0.5) * 0.8) / count);
    const a = base + 1.6 * vnoise(t * 0.18 + i * 3.1, `${seed}d`);
    const w = (spread / count) * (0.25 + r('w') * 0.6);            // angular width
    const o = opacity * (0.45 + 0.55 * r('o')) * (0.65 + 0.35 * (0.5 + 0.5 * vnoise(t * 0.35 + i * 7.7, `${seed}b`)));
    const len = L * (0.7 + 0.3 * r('l'));
    const a0 = ((a - w / 2) * Math.PI) / 180, a1 = ((a + w / 2) * Math.PI) / 180;
    const near = 6 + r('n') * 10;                                     // rays start slightly apart (a source has size)
    const d = `M ${sx + Math.cos(a0) * near} ${sy + Math.sin(a0) * near} L ${sx + Math.cos(a0) * len} ${sy + Math.sin(a0) * len} ` +
      `L ${sx + Math.cos(a1) * len} ${sy + Math.sin(a1) * len} L ${sx + Math.cos(a1) * near} ${sy + Math.sin(a1) * near} Z`;
    rays.push(<path key={i} d={d} fill={`url(#${id}g)`} opacity={o / opacity} />);
  }
  return (
    <g style={{mixBlendMode: 'screen', pointerEvents: 'none'}}>
      <defs>
        <radialGradient id={`${id}g`} cx={sx} cy={sy} r={L} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={color} stopOpacity={opacity} />
          <stop offset="0.35" stopColor={color} stopOpacity={opacity * 0.62} />
          <stop offset="0.75" stopColor={color} stopOpacity={opacity * 0.18} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </radialGradient>
        <filter id={`${id}f`} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation={blur} /></filter>
      </defs>
      <g filter={`url(#${id}f)`}>{rays}</g>
    </g>
  );
};

/* ────────────────────────────────────────── DIVINE BLOOM ────────────────────────────────────────── */
/** Soft TALL warm-white glow BEHIND a whole figure (feet → above the head), brightest at the CHEST, with a faint column of light
 *  falling from above. Draw it BEFORE (under) the figure. The shape is an upright ellipse ~1.4× the figure's width — it can never
 *  read as a ring or disc at the head. `k` 0 → 1 = how present the light is (ease it in on the revelation word). */
export const DivineBloom: React.FC<{t: number; x: number; feetY: number; height: number; width?: number; k?: number; color?: string;
  column?: boolean; seed?: string}> = ({t, x, feetY, height, width, k = 1, color = '#FFF1CF', column = true, seed = 'bloom'}) => {
  const id = fxId('dbloom', seed);
  const w = width ?? height * 0.42;
  const cy = feetY - height * 0.48;                       // chest height, not the head
  const breathe = 0.92 + 0.08 * Math.sin(t * 0.9);
  const q = clamp01(k) * breathe;
  return (
    <g style={{mixBlendMode: 'screen', pointerEvents: 'none'}}>
      <defs>
        <radialGradient id={`${id}r`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor={color} stopOpacity={0.55 * q} />
          <stop offset="0.45" stopColor={color} stopOpacity={0.26 * q} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`${id}c`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity={0} />
          <stop offset="0.55" stopColor={color} stopOpacity={0.22 * q} />
          <stop offset="1" stopColor={color} stopOpacity={0.05 * q} />
        </linearGradient>
        <filter id={`${id}f`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={w * 0.12} /></filter>
      </defs>
      <g filter={`url(#${id}f)`}>
        {column && <path d={`M ${x - w * 0.3} ${cy - height * 1.6} L ${x + w * 0.3} ${cy - height * 1.6} L ${x + w * 0.62} ${feetY} L ${x - w * 0.62} ${feetY} Z`} fill={`url(#${id}c)`} />}
        <ellipse cx={x} cy={cy} rx={w * 1.4} ry={height * 0.62} fill={`url(#${id}r)`} />
      </g>
    </g>
  );
};

/* ────────────────────────────────────────── LIGHT WRAP ────────────────────────────────────────── */
/** LIGHT WRAP (Nuke/Silhouette "LightWrap"): bright background light spills over the edge of a foreground figure on the side
 *  facing the light, so a 2D character sits IN a bright set instead of looking cut out. Wrap a character's SVG <g> in it.
 *  `from` = direction the light comes FROM in degrees (0 right, 90 above, 180 left — same convention as SceneWrapper's light).
 *  Use when a character stands against a bright sky / window / fire. Width 6–14 px at 1080 wide, strength 0.35–0.7. */
export const LightWrapG: React.FC<{children: React.ReactNode; color?: string; width?: number; strength?: number; from?: number; seed?: string; on?: boolean;
  /** holy figure: the wrap only ever comes from the SIDE (never a rim of light round the top of the head — reads as a halo) */
  holy?: boolean}> =
  ({children, color = '#FFE2A8', width = 9, strength = 0.45, from = 135, seed = 'wrap', on = true, holy = false}) => {
  if (!on || strength <= 0) return <g>{children}</g>;
  const id = fxId('wrap', seed);
  // holy guard: snap the light direction to horizontal (from the left = 180°, from the right = 0°)
  const fromUse = holy ? (Math.cos((from * Math.PI) / 180) < 0 ? 180 : 0) : from;
  const a = (fromUse * Math.PI) / 180;
  // shift the blurred matte AWAY from the light by ~2 blur radii, so only the edge FACING the light keeps a wrap
  // the negative k4 removes the faint all-round line every silhouette edge gets (half-blurred alpha); for holy figures it is
  // strong enough that nothing at all shows on the top of the head
  // (blur ≈ half the width, shift ≈ the width: a THIN soft band on the lit edge — a wide band reads as a see-through ghost)
  // holy: the matte is also nudged UP, which covers the crown, so the upper curve of the head gets no light at all
  const dx = -Math.cos(a) * width * 0.9, dy = Math.sin(a) * width * 0.9 - (holy ? width * 0.8 : 0);
  return (
    <g>
      <defs>
        <filter id={id} x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceAlpha" stdDeviation={width * 0.5} result="b" />
          <feOffset in="b" dx={dx} dy={dy} result="bo" />
          <feComposite in="SourceAlpha" in2="bo" operator="arithmetic" k1={0} k2={1.7} k3={-1.7} k4={holy ? -0.75 : -0.35} result="edge" />
          <feFlood floodColor={color} floodOpacity={strength} result="c" />
          <feComposite in="c" in2="edge" operator="in" result="wrap" />
          <feBlend in="wrap" in2="SourceGraphic" mode="screen" />
        </filter>
      </defs>
      <g filter={`url(#${id})`}>{children}</g>
    </g>
  );
};

/* ────────────────────────────────────────── HALATION + BLOOM (screen space) ────────────────────────────────────────── */
export type HalationProps = {
  children: React.ReactNode;
  /** brightness above which pixels glow (0.72–0.85; higher = only the hottest highlights) */
  threshold?: number;
  /** halation: tight warm glow round highlights (film red-orange). strength 0.25–0.6, radius 5–10 px */
  halation?: number; halationRadius?: number;
  /** bloom: wide neutral glow. strength 0.1–0.3, radius 24–40 px */
  bloom?: number; bloomRadius?: number;
  /** halation tint (film = red-orange; candle interiors can go amber) */
  tint?: [number, number, number];
  seed?: string;
  style?: React.CSSProperties;
};
/** Wrap a WHOLE PICTURE (HTML) — e.g. the children of SceneWrapper, or a whole shot — to add halation + bloom in one filter.
 *  Captions stay OUTSIDE (text must stay crisp). Costs one full-frame blur per pass: use it on the shots that have real light
 *  (sunsets, fire, lamps, the Resurrection), not on every shot. */
export const Halation: React.FC<HalationProps> = ({children, threshold = 0.78, halation = 0.4, halationRadius = 7, bloom = 0.16, bloomRadius = 30,
  tint = [1, 0.42, 0.16], seed = 'hal', style}) => {
  const id = fxId('halation', seed);
  const th = Math.min(0.97, Math.max(0.3, threshold));
  const s = 1 / (1 - th), ic = -th / (1 - th);
  const lum = (k: number, c: number) => `${0.3 * k * c} ${0.59 * k * c} ${0.11 * k * c} 0 0`;
  return (
    <div style={{position: 'absolute', inset: 0, ...style}}>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feComponentTransfer in="SourceGraphic" result="hi">
            <feFuncR type="linear" slope={s} intercept={ic} /><feFuncG type="linear" slope={s} intercept={ic} /><feFuncB type="linear" slope={s} intercept={ic} />
          </feComponentTransfer>
          <feGaussianBlur in="hi" stdDeviation={halationRadius} result="hb" />
          <feColorMatrix in="hb" type="matrix" result="ht"
            values={`${lum(halation, tint[0])} ${lum(halation, tint[1])} ${lum(halation, tint[2])} 0 0 0 1 0`} />
          <feGaussianBlur in="hi" stdDeviation={bloomRadius} result="bb" />
          <feColorMatrix in="bb" type="matrix" result="bt"
            values={`${bloom} 0 0 0 0 0 ${bloom} 0 0 0 0 0 ${bloom} 0 0 0 0 0 1 0`} />
          <feBlend in="ht" in2="SourceGraphic" mode="screen" result="a1" />
          <feBlend in="bt" in2="a1" mode="screen" />
        </filter>
      </svg>
      <div style={{position: 'absolute', inset: 0, filter: `url(#${id})`}}>{children}</div>
    </div>
  );
};

/** helper: a warm light pool on the floor/wall that breathes with a lamp (draw it with mix-blend screen under characters) */
export const LightPool: React.FC<{t: number; x: number; y: number; rx: number; ry: number; color?: string; o?: number; seed?: string}> =
  ({t, x, y, rx, ry, color = '#FFB65C', o = 0.35, seed = 'pool'}) => {
  const id = fxId('pool', seed);
  const f = lampFlicker(t, seed);
  return (
    <g style={{mixBlendMode: 'screen'}}>
      <defs><radialGradient id={id}><stop offset="0" stopColor={color} stopOpacity={o * f} /><stop offset="0.5" stopColor={color} stopOpacity={o * 0.4 * f} /><stop offset="1" stopColor={color} stopOpacity={0} /></radialGradient></defs>
      <ellipse cx={x} cy={y} rx={rx * (0.98 + 0.03 * f)} ry={ry * (0.98 + 0.03 * f)} fill={`url(#${id})`} />
    </g>
  );
};


