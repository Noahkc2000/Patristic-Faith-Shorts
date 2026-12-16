/* PRO VFX — DEPTH + COMPOSITING (2026-12-16). Opt-in, inside a scene <svg>. Research: skill references §3 (Disney multiplane:
   layers moving at different speeds + painted atmospheric perspective; Nimona's "depth of detail"; compositing practice:
   blur and haze by depth, a dark out-of-focus foreground that passes the lens).
   • <DepthHaze>        a band of air between two depth layers: a soft gradient of the sky/haze colour + slow drifting wisps.
                        Put one between EACH pair of layers (far ridge · haze · mid ridge · haze · set) — the cheapest way to
                        make a flat stack of layers read as miles of space.
   • <HeatHaze>         the air shimmering above fire / desert noon: the picture behind wobbles upward (a rising turbulence
                        displacement, feathered at its edges). Wrap the background part only.
   • <ForegroundFrame>  near-lens dark shapes (olive branch, pillar edge, drape, grass, doorway) — blurred, parallaxing, swaying —
                        drawn OVER everything at a frame edge. One per shot at most, never over a face or caption. */
import React from 'react';
import {fxId, rnd, vnoise} from './core';

const W = 1080, H = 1920;

/* ────────────────────────────────────────── DEPTH HAZE ────────────────────────────────────────── */
export const DepthHaze: React.FC<{t: number; y: number; h?: number; color?: string; o?: number; wisps?: number; drift?: number; seed?: string; w?: number}> =
  ({t, y, h = 260, color = '#D9C6A6', o = 0.55, wisps = 5, drift = 14, seed = 'haze', w = W}) => {
  const id = fxId('haze', seed);
  return (
    <g style={{pointerEvents: 'none'}}>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1={y - h / 2} x2="0" y2={y + h / 2} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={color} stopOpacity={0} />
          <stop offset="0.55" stopColor={color} stopOpacity={o} />
          <stop offset="1" stopColor={color} stopOpacity={o * 0.35} />
        </linearGradient>
        <filter id={`${id}b`} x="-30%" y="-100%" width="160%" height="300%"><feGaussianBlur stdDeviation={h * 0.12} /></filter>
      </defs>
      <rect x={-60} y={y - h / 2} width={w + 120} height={h} fill={`url(#${id}g)`} />
      <g filter={`url(#${id}b)`}>
        {Array.from({length: wisps}, (_, i) => {
          const r = (q: string) => rnd(`${seed}${i}${q}`);
          const len = 380 + r('l') * 520;
          const x = ((r('x') * (w + len) + t * drift * (0.6 + r('v') * 0.8)) % (w + len)) - len / 2;
          const yy = y - h * 0.15 + (r('y') - 0.5) * h * 0.5 + 10 * vnoise(t * 0.2 + i, `${seed}w`);
          return <ellipse key={i} cx={x} cy={yy} rx={len / 2} ry={h * (0.08 + r('h') * 0.08)} fill={color} opacity={o * (0.35 + r('o') * 0.35)} />;
        })}
      </g>
    </g>
  );
};

/* ────────────────────────────────────────── HEAT HAZE ────────────────────────────────────────── */
/** Wrap the BACKGROUND group of a fire shot. Inside region (x, y, w, h) the picture shimmers upward; the region's edges are
 *  feathered so there is no seam. `amount` 4–10 px. */
export const HeatHaze: React.FC<{t: number; x: number; y: number; w: number; h: number; amount?: number; speed?: number; seed?: string; children: React.ReactNode}> =
  ({t, x, y, w, h, amount = 7, speed = 120, seed = 'heat', children}) => {
  const id = fxId('heat', seed);
  const off = -((t * speed) % 400);              // the turbulence pattern rises continuously
  return (
    <g>
      <defs>
        <filter id={`${id}f`} filterUnits="userSpaceOnUse" x={x} y={y} width={w} height={h}>
          <feTurbulence type="turbulence" baseFrequency="0.012 0.045" numOctaves={2} seed={7} result="n0" x={x} y={y - 400} width={w} height={h + 800} />
          <feOffset in="n0" dy={off} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={amount} xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <linearGradient id={`${id}m`} x1="0" y1={y} x2="0" y2={y + h} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff" stopOpacity={0} /><stop offset="0.35" stopColor="#fff" stopOpacity={1} /><stop offset="0.85" stopColor="#fff" stopOpacity={1} /><stop offset="1" stopColor="#fff" stopOpacity={0} />
        </linearGradient>
        <linearGradient id={`${id}mx`} x1={x} y1="0" x2={x + w} y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#000" /><stop offset="0.15" stopColor="#fff" /><stop offset="0.85" stopColor="#fff" /><stop offset="1" stopColor="#000" />
        </linearGradient>
        <mask id={`${id}k`} maskUnits="userSpaceOnUse" x={x} y={y} width={w} height={h}>
          <rect x={x} y={y} width={w} height={h} fill={`url(#${id}mx)`} />
          <rect x={x} y={y} width={w} height={h} fill={`url(#${id}m)`} style={{mixBlendMode: 'multiply'}} />
        </mask>
      </defs>
      {children}
      <g mask={`url(#${id}k)`}><g filter={`url(#${id}f)`}>{children}</g></g>
    </g>
  );
};

/* ────────────────────────────────────────── FOREGROUND FRAME ────────────────────────────────────────── */
export type FgKind = 'olive' | 'pillar' | 'drape' | 'grass' | 'doorway';
/** a dark, out-of-focus shape near the lens. `side` picks the frame edge; `parallax` = how far it slides (px) for the shot's
 *  camera move (pass your camera's progress × 60–160); `blur` 4–14. Colour = the scene's darkest value (never pure black in
 *  daylight: use a deep shade of the set colour). */
export const ForegroundFrame: React.FC<{t: number; kind: FgKind; side?: 'left' | 'right' | 'top' | 'bottom'; color?: string; blur?: number; parallax?: number; o?: number; seed?: string}> =
  ({t, kind, side = 'left', color = '#15110C', blur = 8, parallax = 0, o = 1, seed = 'fg'}) => {
  const id = fxId('fg', `${seed}${kind}${side}`);
  const sway = vnoise(t * 0.35, `${seed}s`) * 1.6 + Math.sin(t * 0.9) * 0.6;   // degrees
  const flipX = side === 'right' ? -1 : 1;
  let body: React.ReactNode = null;
  if (kind === 'olive') {
    // a branch entering from the top corner, slim lance-shaped olive leaves with a pale underside on some
    const leaves = Array.from({length: 22}, (_, i) => {
      const r = (q: string) => rnd(`${seed}l${i}${q}`);
      const u = i / 21, bx = -30 + u * 430, by = 60 + u * 230 + Math.sin(u * 6) * 22;
      const a = (i % 2 ? 1 : -1) * (30 + r('a') * 30) + sway * 3;
      const len = 54 + r('s') * 26;
      return <g key={i} transform={`rotate(${a} ${bx} ${by})`}>
        <path d={`M ${bx} ${by} Q ${bx + len * 0.5} ${by - 11} ${bx + len} ${by} Q ${bx + len * 0.5} ${by + 11} ${bx} ${by} Z`} fill={color} />
      </g>;
    });
    // drawn at ~1.9× so it reads as a branch passing close to the lens (not a fern far away)
    body = <g transform={`scale(1.9) rotate(${sway} -40 40)`}><path d="M -80 30 Q 150 120 430 310" stroke={color} strokeWidth={13} fill="none" strokeLinecap="round" />{leaves}</g>;
  } else if (kind === 'pillar') {
    body = <g><rect x={-40} y={-40} width={190} height={H + 80} fill={color} /><rect x={110} y={-40} width={22} height={H + 80} fill={color} opacity={0.7} /></g>;
  } else if (kind === 'drape') {
    const folds = Array.from({length: 6}, (_, i) => {
      const x0 = i * 34 + 6 * Math.sin(t * 0.7 + i);
      return <path key={i} d={`M ${x0} -40 Q ${x0 + 30 + 8 * Math.sin(t + i)} ${H * 0.4} ${x0 + 10} ${H + 40}`} stroke="#000" strokeOpacity={0.35} strokeWidth={10} fill="none" />;
    });
    body = <g><path d={`M -40 -40 L 200 -40 Q 160 ${H * 0.45} 230 ${H + 40} L -40 ${H + 40} Z`} fill={color} />{folds}</g>;
  } else if (kind === 'grass') {
    body = <g>{Array.from({length: 26}, (_, i) => {
      const r = (q: string) => rnd(`${seed}g${i}${q}`);
      // blades bunch toward the two corners so the middle (feet, action) stays readable
      const xr = r('x'), x0 = (xr < 0.5 ? xr * 0.7 : 0.65 + (xr - 0.5) * 0.7) * W;
      const hh = 220 + r('h') * 380, bend = (r('b') - 0.5) * 90 + sway * 14, bw = 12 + r('w') * 10;
      return <path key={i} d={`M ${x0 - bw} ${H + 20} Q ${x0 + bend * 0.4} ${H - hh * 0.6} ${x0 + bend} ${H - hh} Q ${x0 + bend * 0.4 + 6} ${H - hh * 0.6} ${x0 + bw} ${H + 20} Z`} fill={color} />;
    })}</g>;
  } else {
    // a doorway seen from inside a dark room: everything dark except an arched opening
    body = <path fillRule="evenodd" fill={color} d={`M -40 -40 L ${W + 40} -40 L ${W + 40} ${H + 40} L -40 ${H + 40} Z M 150 ${H + 40} L 150 520 Q 540 180 930 520 L 930 ${H + 40} Z`} />;
  }
  const tx = side === 'right' ? W : 0;
  const ty = side === 'bottom' && kind !== 'grass' ? H : 0;
  const pdx = side === 'top' || side === 'bottom' ? 0 : parallax * flipX;
  const pdy = side === 'top' || side === 'bottom' ? parallax : 0;
  return (
    <g style={{pointerEvents: 'none'}} opacity={o}>
      <defs><filter id={id} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation={blur} /></filter></defs>
      <g filter={`url(#${id})`} transform={`translate(${tx + pdx} ${ty + pdy}) scale(${flipX} 1)`}>{body}</g>
    </g>
  );
};
