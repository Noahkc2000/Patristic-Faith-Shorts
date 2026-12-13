// JOBS CHANNEL — drawn work props that pair with ./commands.ts. Sized to the rig's HANDS (tool-handling skill): a grip
// diameter ≈ 0.18 × hand length, a sledge head ≈ 1 hand long. All SVG, all opt-in. Lines: INK, non-scaling, ~4.5 px.
import React from 'react';
import {INK, shadowOf} from '../rig/style';
import {hash01, FPS} from './presets';
import type {V3} from '../rig/Human';

const SW = {stroke: INK, strokeWidth: 3.2, vectorEffect: 'non-scaling-stroke' as const, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
type P = [number, number];

/** A hafted tool from butt to head (points from commands.haftFromHand). `hand` = hand length (rig units) for sizing. */
export const HaftTool: React.FC<{butt: P; head: P; kind: 'sledge' | 'axe' | 'pickaxe' | 'hammer'; hand: number; wood?: string; steel?: string}> = ({butt, head, kind, hand, wood = '#A8743F', steel = '#646D77'}) => {
  const dx = head[0] - butt[0], dy = head[1] - butt[1], L = Math.hypot(dx, dy) || 1;
  const ang = Math.atan2(dy, dx) * 180 / Math.PI;
  const w = hand * 0.19;
  const haft = `M0 ${-w * 0.5}L${L} ${-w * 0.42}L${L} ${w * 0.42}L0 ${w * 0.5}Z`;
  let headD = '';
  if (kind === 'sledge') headD = `M${L - hand * 0.3} ${-hand * 0.55}h${hand * 0.6}v${hand * 1.1}h${-hand * 0.6}Z`;
  if (kind === 'hammer') headD = `M${L - hand * 0.18} ${-hand * 0.42}h${hand * 0.36}v${hand * 0.84}h${-hand * 0.36}Z`;
  if (kind === 'axe') headD = `M${L - hand * 0.28} ${-hand * 0.22}L${L + hand * 0.12} ${-hand * 0.22}L${L + hand * 0.2} ${-hand * 0.05}Q${L + hand * 0.9} ${-hand * 0.1} ${L + hand * 0.95} ${hand * 0.75}Q${L + hand * 0.35} ${hand * 0.6} ${L + hand * 0.05} ${hand * 0.3}L${L - hand * 0.28} ${hand * 0.22}Z`;
  if (kind === 'pickaxe') headD = `M${L - hand * 0.16} ${-hand * 0.2}Q${L - hand * 0.4} ${-hand * 1.1} ${L - hand * 1.0} ${-hand * 1.45}Q${L - hand * 0.15} ${-hand * 1.25} ${L + hand * 0.16} ${-hand * 0.2}L${L + hand * 0.16} ${hand * 0.2}Q${L - hand * 0.15} ${hand * 1.25} ${L - hand * 1.0} ${hand * 1.45}Q${L - hand * 0.4} ${hand * 1.1} ${L - hand * 0.16} ${hand * 0.2}Z`;
  return (
    <g transform={`translate(${butt[0]} ${butt[1]}) rotate(${ang})`}>
      <path d={haft} fill={wood} {...SW} />
      <path d={`M${L * 0.08} ${w * 0.16}L${L * 0.92} ${w * 0.12}`} stroke={shadowOf(wood, 0.6)} strokeWidth={2} fill="none" vectorEffect="non-scaling-stroke" />
      <path d={headD} fill={steel} {...SW} />
      {kind === 'sledge' && <path d={`M${L - hand * 0.22} ${-hand * 0.45}v${hand * 0.9}`} stroke="#8D97A1" strokeWidth={3} vectorEffect="non-scaling-stroke" />}
    </g>
  );
};

/** Wooden or iron ladder seen face-on: rails at ±half, rungs every `gap` from the ground up. Scene coords. */
export const Ladder: React.FC<{x: number; groundY: number; half: number; gap: number; rungs: number; scale?: number; color?: string}> = ({x, groundY, half, gap, rungs, scale = 1, color = '#9C6B3E'}) => {
  const top = groundY - (rungs + 1) * gap * scale;
  return (
    <g>
      {Array.from({length: rungs}, (_, i) => <rect key={i} x={x - half * scale} y={groundY - (i + 1) * gap * scale - 6 * scale} width={half * 2 * scale} height={12 * scale} rx={4 * scale} fill={shadowOf(color, 0.4)} {...SW} />)}
      {[-1, 1].map((s) => <rect key={s} x={x + s * half * scale - 11 * scale} y={top} width={22 * scale} height={groundY - top + 4} rx={6 * scale} fill={color} {...SW} />)}
    </g>
  );
};

/** Valve wheel (local Human space, from commands.valveGeom) seen at body turn θ: an ellipse squashed by cos θ, 6 spokes. */
export const ValveWheel: React.FC<{cy: number; cz: number; r: number; theta: number; angle: number; color?: string}> = ({cy, cz, r, theta, angle, color = '#B0392F'}) => {
  const th = theta * Math.PI / 180, cx = cz * Math.sin(th), sx = Math.max(0.2, Math.cos(th));
  const stemX = Math.sin(th) * r * 1.1;   // the stem runs AWAY from the worker into the valve body (drawn by the scene)
  return (
    <g>
    <rect x={Math.min(cx, cx + stemX)} y={cy - r * 0.09} width={Math.abs(stemX)} height={r * 0.18} fill="#8D97A1" {...SW} />
    <g transform={`translate(${cx} ${cy}) scale(${sx} 1)`}>
      <circle r={r * 0.2} fill="#55606B" {...SW} />
      <g transform={`rotate(${-angle})`}>{[0, 60, 120].map((a) => <rect key={a} x={-r} y={-r * 0.05} width={r * 2} height={r * 0.1} transform={`rotate(${a})`} fill={color} {...SW} />)}</g>
      <circle r={r} fill="none" stroke={INK} strokeWidth={10} vectorEffect="non-scaling-stroke" />
      <circle r={r} fill="none" stroke={color} strokeWidth={7} vectorEffect="non-scaling-stroke" />
      <circle r={r * 0.12} fill="#8D97A1" {...SW} />
    </g>
    </g>
  );
};

/** A slatted wooden crate (face-on): three horizontal boards with dark gaps, two vertical corner battens, nail heads.
 *  (No diagonal "X" — at phone size it reads as an envelope.) */
export const Crate: React.FC<{x: number; y: number; w: number; h: number; color?: string}> = ({x, y, w, h, color = '#B98A52'}) => {
  const L = x - w / 2, T = y - h / 2, bat = w * 0.13, dark = shadowOf(color, 0.9);
  return (
    <g>
      <rect x={L} y={T} width={w} height={h} rx={3} fill={dark} {...SW} />
      {[0, 1, 2].map((i) => <rect key={i} x={L + 2} y={T + 2 + i * (h - 4) / 3} width={w - 4} height={(h - 4) / 3 - h * 0.035} rx={2} fill={i === 1 ? shadowOf(color, 0.15) : color} />)}
      {[L, L + w - bat].map((bx, i) => <rect key={i} x={bx} y={T} width={bat} height={h} rx={3} fill={shadowOf(color, 0.3)} {...SW} />)}
      {[L + bat / 2, L + w - bat / 2].flatMap((nx) => [0.17, 0.5, 0.83].map((k) => <circle key={`${nx}${k}`} cx={nx} cy={T + h * k} r={w * 0.012} fill={INK} opacity={0.7} />))}
      <rect x={L} y={T} width={w} height={h} rx={3} fill="none" {...SW} />
    </g>
  );
};

/** Chips/sparks thrown from an impact point: seeded, ballistic (½gt²), fading, gone within `life` s. */
export const ImpactBurst: React.FC<{t: number; at: number; x: number; y: number; n?: number; color?: string; spark?: boolean; seed?: string; scale?: number}> = ({t, at, x, y, n = 9, color = '#8C8274', spark = false, seed = 'chips', scale = 1}) => {
  const tau = t - at, life = spark ? 0.45 : 0.7;
  if (tau < 0 || tau > life) return null;
  const g = 2600 * scale;
  return (
    <g>{Array.from({length: n}, (_, i) => {
      const a = (-160 + 140 * hash01(seed, i)) * Math.PI / 180, v = (420 + 520 * hash01(seed, i + 50)) * scale;
      const px = x + Math.cos(a) * v * tau, py = y + Math.sin(a) * v * tau + 0.5 * g * tau * tau;
      const fade = 1 - tau / life, r = (spark ? 4 : 6 + 5 * hash01(seed, i + 9)) * scale;
      return spark
        ? <line key={i} x1={px} y1={py} x2={px - Math.cos(a) * v * 0.02} y2={py - (Math.sin(a) * v + g * tau) * 0.02} stroke="#FFD27A" strokeWidth={3 * scale} strokeLinecap="round" opacity={fade} />
        : <rect key={i} x={px - r / 2} y={py - r / 2} width={r} height={r * 0.8} transform={`rotate(${i * 37 + tau * 400} ${px} ${py})`} fill={color} stroke={INK} strokeWidth={2} opacity={fade} vectorEffect="non-scaling-stroke" />;
    })}</g>
  );
};

/** A steam LEAK (real physics, owner 2026-12-13): a fast dense jet leaves the crack with a short clear gap at the nozzle
 *  (the vapour is still invisible until it cools), spreads in a ~25° cone, then slows sharply (drag), billows bigger and
 *  softer, drifts UP (it is hot and light) and thins out. Continuous while it leaks; seeded, so frames are repeatable. */
export const SteamJet: React.FC<{t: number; from: number; x: number; y: number; dir?: P; n?: number; scale?: number; color?: string; until?: number; id?: string}> = ({t, from, x, y, dir = [1, -0.3], scale = 1, color = '#F2EEE6', until = Infinity, id = 'steam'}) => {
  if (t < from) return null;
  const dl = Math.hypot(dir[0], dir[1]) || 1, ux = dir[0] / dl, uy = dir[1] / dl, nx = -uy, ny = ux;
  const dt = 0.018, life = 1.25, k1 = Math.floor((Math.min(t, until) - from) / dt), k0 = Math.max(0, Math.floor((t - from - life) / dt));
  const ramp = Math.min(1, (t - from) / 0.08) * (t > until ? Math.max(0, 1 - (t - until) / 0.4) : 1);
  const gap = 10 * scale, core = 95 * scale, cw = 16 * scale;
  const fid = id.replace(/[^a-zA-Z0-9_-]/g, '');
  const puffs: React.ReactNode[] = [];
  for (let k = k1; k >= k0; k--) {
    const tau = t - (from + k * dt);
    if (tau < 0 || tau > life) continue;
    const j = hash01(id, k), j2 = hash01(id, k + 977);
    const d = gap + 330 * scale * (1 - Math.exp(-3.4 * tau)) * (0.8 + 0.4 * j);
    const side = (j2 - 0.5) * 2 * (d - gap) * 0.24 + 18 * scale * Math.sin(k * 1.3 + tau * 5) * tau;
    const rise = 120 * scale * tau * tau;
    const px = x + ux * d + nx * side, py = y + uy * d + ny * side - rise;
    const r = (11 + 58 * Math.pow(tau, 0.8)) * scale * (0.7 + 0.6 * j);
    const op = 0.8 * Math.pow(1 - tau / life, 1.4) * Math.min(1, tau / 0.04) * ramp;
    puffs.push(<circle key={k} cx={px} cy={py} r={r} fill={k % 3 === 0 ? '#DAD6CE' : color} opacity={op} />);
  }
  const tip: P = [x + ux * (gap + core), y + uy * (gap + core)];
  return (
    <g>
      <defs>
        <filter id={`${fid}-b`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={5 * scale} /></filter>
        <linearGradient id={`${fid}-g`} gradientUnits="userSpaceOnUse" x1={x + ux * gap} y1={y + uy * gap} x2={tip[0]} y2={tip[1]}>
          <stop offset="0" stopColor={color} stopOpacity={0.95 * ramp} /><stop offset="1" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <g filter={`url(#${fid}-b)`}>{puffs}</g>
      <path d={`M${x + ux * gap + nx * 3 * scale} ${y + uy * gap + ny * 3 * scale}L${tip[0] + nx * cw} ${tip[1] + ny * cw}L${tip[0] - nx * cw} ${tip[1] - ny * cw}L${x + ux * gap - nx * 3 * scale} ${y + uy * gap - ny * 3 * scale}Z`} fill={`url(#${fid}-g)`} />
    </g>
  );
};

export const frameOf = (t: number) => Math.round(t * FPS);
export type {V3};
