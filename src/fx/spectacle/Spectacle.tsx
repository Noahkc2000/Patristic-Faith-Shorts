/* THE ONE SPECTACLE BEAT: the drawings (Ultra T26, 2026-12-20, Christian channel; opt-in).

   <LightReveal>      light arrives through an opening and shows what was hidden
   <Transformation>   the same frame becomes different, with a FRONT that travels across it (never a crossfade)
   scaleRevealCam     (SpectaclePlan.ts) the even pull-back of a scale reveal, for the 3D camera
   morph, zoom-through: src/creative MorphShape / ZoomThrough, timed with spectacleTimes

   Every piece is driven by spectacleAt(times, t): a quiet beat, the turn, the peak on the word, a held result.
   Reverence is built in: with `holy` there is no shake, the flash is capped, the turn is slower, and light never
   forms a ring or a disc behind a head (rays and a broad bloom from the OPENING only). Light changes brightness and
   warmth of the whole picture; it is drawn over the scene with `screen`, so skin does not change hue. */
import React from 'react';
import {GodRays, GraceMotes} from '../pro';
import {SpectacleTimes, spectacleAt} from './SpectaclePlan';

const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const W = 1080, H = 1920;

/* ------------------------------------------------------------------ 1. light reveal ------------------------------------------------------------------ */
export type LightRevealProps = {
  t: number; times: SpectacleTimes;
  /** the OPENING the light comes through, px (a doorway, a gap in cloud, a window): never a head */
  source: [number, number];
  /** the size of the opening, px (the bloom is about three times as wide) */
  size?: [number, number];
  /** the way the rays travel, degrees (90 = straight down; toward the camera from a door: 70 to 110) and their fan */
  angle?: number; spread?: number;
  /** warm white by default */
  color?: string;
  /** brightest lift of the whole picture, 0..1 (default 0.3; capped at 0.35 when the times are holy) */
  flash?: number;
  /** how dark the quiet beat goes, 0..1 (default 0.2) */
  hush?: number;
  /** a holy figure's head, px: the rays are kept from radiating from it */
  holyHead?: [number, number];
  /** rays stay on at this strength while the result is held (default 0.75) */
  stay?: number;
  seed?: string;
  /** the scene. A function gets `k` (0 dark .. 1 lit) so that the scene itself can answer the light (open a door, lift its own lamps) */
  children: React.ReactNode | ((k: number) => React.ReactNode);
};
export const LightReveal: React.FC<LightRevealProps> = ({t, times, source, size = [150, 220], angle = 90, spread = 64, color = '#FFE9BF', flash = 0.3, hush = 0.2, holyHead, stay = 0.75, seed = 'reveal', children}) => {
  const s = spectacleAt(times, t), [sx, sy] = source, cap = Math.min(flash, times.holy ? 0.35 : 0.5);
  const on = s.k, after = t > times.peak ? stay + (1 - stay) * s.glow : 1, id = `lr-${seed}`;
  const bw = size[0] * (1.6 + 1.6 * on), bh = size[1] * (1.4 + 1.2 * on);
  return (
    <div style={{position: 'absolute', inset: 0}}>
      {typeof children === 'function' ? children(on) : children}
      {/* the quiet beat: the whole picture goes a little darker (hue-neutral), so the light has somewhere to come from */}
      <div style={{position: 'absolute', inset: 0, background: '#000', opacity: hush * s.hush}} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
        <defs>
          <radialGradient id={`${id}b`}><stop offset="0" stopColor={color} stopOpacity={0.95} /><stop offset="0.35" stopColor={color} stopOpacity={0.5} /><stop offset="1" stopColor={color} stopOpacity={0} /></radialGradient>
          {/* the lift falls away from the opening in every direction: a flat lift of the whole frame turns a night sky to grey fog */}
          <radialGradient id={`${id}w`} gradientUnits="userSpaceOnUse" cx={sx} cy={sy} r={1250} gradientTransform={`translate(${Math.cos((angle * Math.PI) / 180) * 220} ${Math.sin((angle * Math.PI) / 180) * 220})`}>
            <stop offset="0" stopColor={color} stopOpacity={1} /><stop offset="0.3" stopColor={color} stopOpacity={0.55} /><stop offset="0.65" stopColor={color} stopOpacity={0.14} /><stop offset="1" stopColor={color} stopOpacity={0} /></radialGradient>
          <radialGradient id={`${id}c`}><stop offset="0" stopColor="#FFFFFF" stopOpacity={0.9} /><stop offset="0.3" stopColor={color} stopOpacity={0.75} /><stop offset="0.7" stopColor={color} stopOpacity={0.3} /><stop offset="1" stopColor={color} stopOpacity={0} /></radialGradient>
        </defs>
        {on > 0.01 && <g opacity={on * after}><GodRays t={t} source={source} angle={angle} spread={spread} length={1500} count={10} color={color} opacity={0.34} blur={14} seed={seed} holyHead={holyHead} reveal={on} /></g>}
        {/* a broad soft bloom AT THE OPENING (an ellipse the shape of the opening, far wider than any head) */}
        <ellipse cx={sx} cy={sy} rx={bw} ry={bh} fill={`url(#${id}b)`} opacity={0.7 * on * after} style={{mixBlendMode: 'screen'}} />
        {/* the core INSIDE the opening stays for the whole hold: brightest in the middle, gone at its edge, so a lit doorway never reads as a flat card */}
        <ellipse cx={sx} cy={sy} rx={size[0] * 1.45} ry={size[1] * 1.45} fill={`url(#${id}c)`} opacity={0.8 * on} style={{mixBlendMode: 'screen'}} />
        {on > 0.2 && <GraceMotes t={t} cx={sx + Math.cos((angle * Math.PI) / 180) * 260} cy={sy + Math.sin((angle * Math.PI) / 180) * 260} rx={260} ry={330} n={16} color={color} o={0.5 * on * after} k={on} seed={seed} />}
        {/* the lift of the whole picture: strongest near the opening, a short pulse round the peak, never a white-out */}
        <rect width={W} height={H} fill={`url(#${id}w)`} opacity={cap * s.glow} style={{mixBlendMode: 'screen'}} />
      </svg>
    </div>
  );
};

/* ------------------------------------------------------------------ 2. transformation ------------------------------------------------------------------ */
export type TransformationProps = {
  t: number; times: SpectacleTimes;
  /** the picture before and the picture after: the IDENTICAL framing */
  a: React.ReactNode; b: React.ReactNode;
  /** the way the front travels: across the frame, or outward from a point (a raised hand, the sun, a touch) */
  dir?: 'up' | 'down' | 'left' | 'right' | 'radial';
  /** for 'radial': where it starts, px */
  origin?: [number, number];
  /** how soft the front is, px (120 to 260; a hard line reads as a wipe) */
  soft?: number;
  /** a thin light on the front (false = none) */
  edge?: string | false;
  seed?: string;
};
/** The same frame becomes different. `b` is laid over `a` through a mask whose soft edge travels across the picture, with
    a thin light riding on the edge. It is NOT a crossfade: at any moment each point of the picture is either before or
    after (apart from the soft band), so the eye sees the change MOVE. Keep the camera identical in a and b. */
export const Transformation: React.FC<TransformationProps> = ({t, times, a, b, dir = 'up', origin = [W / 2, H / 2], soft = 190, edge = '#FFF0CC', seed = 'tf'}) => {
  const s = spectacleAt(times, t), k = s.k;
  if (k <= 0.0005) return <div style={{position: 'absolute', inset: 0}}>{a}<div style={{position: 'absolute', inset: 0, background: '#000', opacity: 0.12 * s.hush}} /></div>;
  if (k >= 0.9995) return <div style={{position: 'absolute', inset: 0}}>{b}</div>;
  let mask: string, band: React.CSSProperties;
  if (dir === 'radial') {
    const far = Math.max(Math.hypot(origin[0], origin[1]), Math.hypot(W - origin[0], origin[1]), Math.hypot(origin[0], H - origin[1]), Math.hypot(W - origin[0], H - origin[1]));
    const r = -soft + (far + soft * 2) * k, r0 = Math.max(0, r - soft), r1 = Math.max(1, r);
    mask = `radial-gradient(circle at ${origin[0]}px ${origin[1]}px, #000 ${r0.toFixed(1)}px, transparent ${r1.toFixed(1)}px)`;
    band = {background: `radial-gradient(circle at ${origin[0]}px ${origin[1]}px, transparent ${Math.max(0, r - soft * 1.1).toFixed(1)}px, ${edge || 'transparent'} ${Math.max(0, r - soft * 0.25).toFixed(1)}px, transparent ${(r + soft * 0.3).toFixed(1)}px)`};
  } else {
    const vert = dir === 'up' || dir === 'down', span = vert ? H : W, to = dir === 'up' ? 'to top' : dir === 'down' ? 'to bottom' : dir === 'left' ? 'to left' : 'to right';
    const p = -soft + (span + soft * 2) * k, p0 = p - soft, p1 = p;
    mask = `linear-gradient(${to}, #000 ${p0.toFixed(1)}px, transparent ${p1.toFixed(1)}px)`;
    band = {background: `linear-gradient(${to}, transparent ${(p - soft * 1.1).toFixed(1)}px, ${edge || 'transparent'} ${(p - soft * 0.25).toFixed(1)}px, transparent ${(p + soft * 0.3).toFixed(1)}px)`};
  }
  return (
    <div style={{position: 'absolute', inset: 0}} data-spectacle={seed}>
      {a}
      <div style={{position: 'absolute', inset: 0, WebkitMaskImage: mask, maskImage: mask}}>{b}</div>
      {edge && <div style={{position: 'absolute', inset: 0, mixBlendMode: 'screen', opacity: 0.42 * Math.sin(Math.PI * clamp01(k)), pointerEvents: 'none', ...band}} />}
    </div>
  );
};
