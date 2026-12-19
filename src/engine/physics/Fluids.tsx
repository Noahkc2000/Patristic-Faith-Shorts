/* LIQUIDS (Ultra T16) - water poured from a lip into a basin, as closed-form maths (no particle fluid): every frame is
   computed from the time alone, so it is the same on every render tab.

   THE STREAM is drawn from WHEN each bit of water left the lip: the bit that is `age` seconds old left the lip where
   the lip WAS then, at the speed the pour had then, and has simply fallen since. So when the jar moves or the pour
   weakens the stream bends and thins by itself, a pour that stops leaves its tail falling, and nothing is ever a rigid
   arc glued to the jar. It gets NARROWER as it falls (the same water going faster), by 1 / sqrt(speed).
   A thumb-thick stream stays in one piece; only a thin trickle breaks into drops (research 16, section 3c).

   THE BASIN is seen from a little above: an elliptical mouth, the water surface as a smaller ellipse that rises and
   widens; rings run out from where the stream lands (never slower than 23 cm/s), a few drops jump, bubbles sit where it
   lands, and when the pour stops the surface rocks two or three times and lies still. */
import React from 'react';
import {V2, h01} from './Bake';

const G = 9.8 * 400;
/** a pour weaker than this (3 % of a full pour: a thread 2-3 mm across) breaks into drops after 10-15 cm of fall */
const THIN = 0.03;
export type PourSrc = (t: number) => {lip: V2; flow: number};       // flow 0..1 of a full pour
export type PourOpts = {
  dir?: 1 | -1;              // which way it leaves the lip
  v0?: number;               // exit speed of a full pour, units/s (default 200 = 0.5 m/s)
  w0?: number;               // stream width at the lip for a full pour, units (default 10 = 2.5 cm, about 0.25 l/s)
  surfaceY: (t: number) => number;   // where it lands (the water surface, or the basin floor)
  maxAge?: number; step?: number;
};
export type StreamPt = {x: number; y: number; w: number; age: number; thin: boolean};
export type Stream = {runs: StreamPt[][]; drops: {x: number; y: number; r: number}[]; hit?: {x: number; y: number; v: number; flow: number}; lipFlow: number};

const parcel = (src: PourSrc, o: PourOpts, t: number, age: number) => {
  const s = src(t - age), f = Math.max(0, Math.min(1, s.flow));
  if (f < 0.015) return null;
  const v0 = (o.v0 ?? 200) * (0.3 + 0.7 * Math.sqrt(f)), vx = (o.dir ?? 1) * v0 * 0.96, vy = v0 * 0.28;
  const x = s.lip[0] + vx * age, y = s.lip[1] + vy * age + 0.5 * G * age * age, sp = Math.hypot(vx, vy + G * age);
  const w = (o.w0 ?? 10) * Math.sqrt(f) * Math.sqrt(Math.hypot(vx, vy) / sp);
  return {x, y, w, f, sp, w0: (o.w0 ?? 10) * Math.sqrt(f)};
};

/** where the stream is landing at time t (the water that arrives now left the lip a quarter of a second ago) */
export function pourHit(src: PourSrc, t: number, o: PourOpts): Stream['hit'] {
  const sy = o.surfaceY(t); let age = 0.25;
  for (let i = 0; i < 3; i++) {
    const s = src(t - age), f = Math.max(0, Math.min(1, s.flow)); if (f < 0.015) return undefined;
    const vy = (o.v0 ?? 200) * (0.3 + 0.7 * Math.sqrt(f)) * 0.28, dy = sy - s.lip[1]; if (dy <= 0) return undefined;
    age = (-vy + Math.sqrt(vy * vy + 2 * G * dy)) / G;
  }
  const p = parcel(src, o, t, age);
  return p ? {x: p.x, y: sy, v: p.sp, flow: p.f} : undefined;
}

/** the stream at time t: unbroken runs (to draw as ribbons), loose drops, and where it is landing now */
export function pourStream(src: PourSrc, t: number, o: PourOpts): Stream {
  const step = o.step ?? 1 / 90, maxAge = o.maxAge ?? 0.7, sy = o.surfaceY(t);
  const runs: StreamPt[][] = [], drops: Stream['drops'] = [];
  let run: StreamPt[] = [];
  const hit = pourHit(src, t, o);
  for (let age = 0; age <= maxAge; age += step) {
    const p = parcel(src, o, t, age);
    if (!p || p.y >= sy) {
      if (run.length > 1) runs.push(run); run = []; continue;
    }
    // a thin trickle (under about 3 mm across at the lip) breaks into drops after 10 to 15 cm of fall
    const thin = p.f < THIN && age > 0.13 + 0.05 * h01(Math.floor((t - age) * 22));
    if (thin) { if (run.length > 1) runs.push(run); run = []; continue; }
    run.push({x: p.x, y: p.y, w: p.w, age, thin: p.f < THIN});
  }
  if (run.length > 1) runs.push(run);
  // drops: one leaves about every 45 ms while the pour is only a trickle (and the last few after it stops)
  const dt = 0.045;
  for (let k = Math.floor((t - maxAge) / dt); k * dt <= t; k++) {
    const te = k * dt, age = t - te; if (age < 0.13) continue;
    const p = parcel(src, o, t, age);
    if (!p || p.f >= THIN || p.y >= sy) continue;
    drops.push({x: p.x + (h01(k * 3.7) - 0.5) * 2, y: p.y, r: 1.3 + 1.2 * h01(k * 9.1)});
  }
  const lip = src(t);
  return {runs, drops, hit, lipFlow: lip.flow};
}

const ribbon = (run: StreamPt[], k = 1) => {
  const L: string[] = [], R: string[] = [];
  run.forEach((p, i) => {
    const a = run[Math.max(0, i - 1)], b = run[Math.min(run.length - 1, i + 1)], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, h = (p.w * k) / 2;
    L.push(`${(p.x + nx * h).toFixed(1)} ${(p.y + ny * h).toFixed(1)}`); R.unshift(`${(p.x - nx * h).toFixed(1)} ${(p.y - ny * h).toFixed(1)}`);
  });
  return `M${L.join('L')}L${R.join('L')}Z`;
};

export const WATER = {body: '#6FA6BC', light: '#DDF0F4', deep: '#3F748A', line: '#2D5568', foam: '#F2FAFB'};
/** the falling stream */
export const PourStreamArt: React.FC<{stream: Stream; t: number}> = ({stream, t}) => (
  <g>
    {stream.runs.map((run, i) => (
      <g key={i}>
        <path d={ribbon(run, 1.25)} fill={WATER.line} opacity={0.55} />
        <path d={ribbon(run)} fill={WATER.body} />
        {/* the bright core slides down with the water: short glints that travel at the stream's own speed */}
        <path d={`M${run.map((p) => `${(p.x - p.w * 0.18).toFixed(1)} ${p.y.toFixed(1)}`).join('L')}`} fill="none" stroke={WATER.light} strokeWidth={Math.max(1, run[0].w * 0.28)} strokeLinecap="round"
          strokeDasharray="16 22" strokeDashoffset={-t * 520} opacity={0.9} />
      </g>
    ))}
    {stream.drops.map((d, i) => <ellipse key={i} cx={d.x} cy={d.y} rx={d.r} ry={d.r * 1.5} fill={WATER.body} stroke={WATER.line} strokeWidth={0.7} />)}
  </g>
);

/* ---------------- the basin ---------------- */
export type Basin = {cx: number; rimY: number; rx: number; ry: number; depth: number; litres?: number};
/** how full (0..1) at each frame: what has LANDED so far (the stream takes a quarter of a second to arrive) */
const fillCache = new Map<string, number[]>();
export function basinFill(key: string, src: PourSrc, t: number, o: {fps?: number; litresPerSec?: number; litres?: number; fall?: number; start?: number} = {}) {
  const fps = o.fps ?? 30, q = o.litresPerSec ?? 0.3, cap = o.litres ?? 1.6, fall = o.fall ?? 0.25;
  let arr = fillCache.get(key);
  if (!arr) { arr = [o.start ?? 0]; fillCache.set(key, arr); }
  const n = Math.max(0, Math.floor(t * fps));
  for (let f = arr.length; f <= n + 1; f++) arr.push(Math.min(1, arr[f - 1] + (Math.max(0, src(f / fps - fall).flow) * q) / cap / fps));
  const u = t * fps - n;
  return arr[n] + (arr[Math.min(arr.length - 1, n + 1)] - arr[n]) * u;
}
/** the water's surface inside a bowl: its height and half-widths for a fill 0..1 */
export const basinSurface = (b: Basin, fill: number) => {
  // we look into the bowl from a little above: the surface is always seen INSIDE the mouth - small and low when
  // there is little water (a bowl is narrow at the bottom), nearly the whole mouth when it is full
  const f = Math.max(0, Math.min(1, fill)), k = 0.4 + 0.54 * Math.pow(f, 0.6);
  return {y: b.rimY + b.ry * 0.46 * Math.pow(1 - f, 1.5) + 1, rx: b.rx * k * 0.96, ry: b.ry * k * 0.96};
};

/** the water in the basin: surface, the rings from where the stream lands, the drops that jump, bubbles, the last rocking.
 *  `hits` = the landing point at any time (pourStream(...).hit), `stopAt` = when the pour ended (for the settle). */
export const BasinWater: React.FC<{b: Basin; fill: number; t: number; hitAt: (t: number) => Stream['hit']; uid?: string; stopAt?: number}> = ({b, fill, t, hitAt, uid = 'bw', stopAt}) => {
  if (fill < 0.004) {
    const h = hitAt(t);
    // the first water on dry clay: it spatters outward, low and fast
    return <g>{h && Array.from({length: 7}, (_, i) => { const ph = ((t * 9 + i / 7) % 1), a = (i / 7) * 6.283 + Math.floor(t * 9 + i / 7); return <circle key={i} cx={h.x + Math.cos(a) * 26 * ph} cy={h.y - 14 * Math.sin(Math.PI * ph) + Math.sin(a) * 6 * ph} r={1.8} fill={WATER.body} />; })}</g>;
  }
  const S = basinSurface(b, fill);
  // the last rocking: the surface tips to and fro about every 0.8 s, dying in two or three swings
  const rockAge = stopAt !== undefined ? t - stopAt : -1, rock = rockAge > 0 ? 2.4 * Math.exp(-rockAge * 1.5) * Math.sin((rockAge * 6.283) / 0.8) : 0;
  const rings: React.ReactNode[] = [], drops: React.ReactNode[] = [], bubbles: React.ReactNode[] = [];
  const C = 104;                                             // ring speed, units/s (26 cm/s: ripples are never slower than 23)
  for (let k = Math.floor((t - 1.5) / 0.16); k * 0.16 <= t; k++) {
    const te = k * 0.16, h = hitAt(te); if (!h) continue;
    const age = t - te, r = 5 + C * age, a = Math.min(1, h.flow * 1.3) * Math.exp(-age * 2.3);
    if (a < 0.03) continue;
    const flat = S.ry / S.rx;
    rings.push(<ellipse key={`r${k}`} cx={h.x} cy={S.y + 1} rx={r} ry={r * flat} fill="none" stroke={k % 2 ? WATER.light : WATER.deep} strokeWidth={2.4 - 1.2 * Math.min(1, age)} opacity={a * 0.8} />);
  }
  for (let k = Math.floor((t - 0.5) / 0.05); k * 0.05 <= t; k++) {
    const te = k * 0.05, h = hitAt(te); if (!h || h.flow < 0.12) continue;
    const age = t - te, up = (70 + 150 * h01(k * 3.3)) * Math.sqrt(h.flow) * (0.6 + 0.4 * (1 - fill)), side = (h01(k * 7.1) - 0.5) * 150;
    const y = S.y - up * age + 0.5 * G * age * age; if (y > S.y + 1) continue;
    drops.push(<ellipse key={`d${k}`} cx={h.x + side * age} cy={y} rx={1.6 + 1.2 * h01(k)} ry={2 + 1.6 * h01(k)} fill={WATER.body} stroke={WATER.line} strokeWidth={0.6} />);
  }
  for (let k = Math.floor((t - 0.9) / 0.07); k * 0.07 <= t; k++) {
    const te = k * 0.07, h = hitAt(te); if (!h || h.flow < 0.2) continue;
    const age = t - te, life = 0.35 + 0.5 * h01(k * 5.9); if (age > life) continue;
    const a = h01(k * 2.3) * 6.283, d = (6 + 26 * h01(k * 8.7)) * Math.min(1, age * 5);
    bubbles.push(<circle key={`b${k}`} cx={h.x + Math.cos(a) * d} cy={S.y + Math.sin(a) * d * (S.ry / S.rx)} r={1.3 + 2 * h01(k * 4.1)} fill={WATER.foam} opacity={0.9 * (1 - age / life)} />);
  }
  return (
    <g>
      <clipPath id={`${uid}m`}><ellipse cx={b.cx} cy={b.rimY} rx={b.rx - 3} ry={b.ry - 1.5} /></clipPath>
      <g clipPath={`url(#${uid}m)`}>
        <g transform={`rotate(${rock} ${b.cx} ${S.y})`}>
          <ellipse cx={b.cx} cy={S.y} rx={S.rx} ry={S.ry} fill={WATER.body} stroke={WATER.line} strokeWidth={1.6} />
          <ellipse cx={b.cx + S.rx * 0.1} cy={S.y + S.ry * 0.12} rx={S.rx * 0.7} ry={S.ry * 0.62} fill={WATER.deep} opacity={0.35} />
          <path d={`M${b.cx - S.rx * 0.8} ${S.y - S.ry * 0.25} Q${b.cx - S.rx * 0.3} ${S.y - S.ry * 0.95} ${b.cx + S.rx * 0.35} ${S.y - S.ry * 0.7}`} stroke={WATER.light} strokeWidth={2} fill="none" opacity={0.7} />
          <clipPath id={`${uid}s`}><ellipse cx={b.cx} cy={S.y} rx={S.rx - 1} ry={S.ry - 0.6} /></clipPath>
          <g clipPath={`url(#${uid}s)`}>{rings}{bubbles}</g>
        </g>
      </g>
      {drops}
    </g>
  );
};

/** a clay basin on a low stand, seen from a little above. `part`: 'back' = stand, bowl and the dark inside (draw first);
 *  'front' = the near half of the rim (draw after the water and the stream). */
export const BasinArt: React.FC<{b: Basin; part: 'back' | 'front'; floorY?: number}> = ({b, part, floorY = 0}) => {
  const INK = '#1B1611', by = b.rimY + b.depth;
  if (part === 'front') return (
    <g>
      <path d={`M${b.cx - b.rx} ${b.rimY} A${b.rx} ${b.ry} 0 0 0 ${b.cx + b.rx} ${b.rimY}`} fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <path d={`M${b.cx - b.rx} ${b.rimY} A${b.rx} ${b.ry} 0 0 0 ${b.cx + b.rx} ${b.rimY}`} fill="none" stroke="#C98A5E" strokeWidth={4.5} strokeLinecap="round" />
    </g>);
  return (
    <g>
      <ellipse cx={b.cx} cy={floorY + 3} rx={b.rx * 0.7} ry={9} fill="#000" opacity={0.22} style={{filter: 'blur(4px)'}} />
      <path d={`M${b.cx - 30} ${floorY} L${b.cx - 16} ${by - 4} H${b.cx + 16} L${b.cx + 30} ${floorY} Z`} fill="#8A6238" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d={`M${b.cx - b.rx} ${b.rimY} Q${b.cx - b.rx * 0.9} ${by + 6} ${b.cx} ${by + 6} Q${b.cx + b.rx * 0.9} ${by + 6} ${b.cx + b.rx} ${b.rimY} Z`} fill="#B9764A" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d={`M${b.cx + b.rx * 0.5} ${b.rimY + 16} Q${b.cx + b.rx * 0.62} ${by - 8} ${b.cx + b.rx * 0.2} ${by}`} fill="none" stroke="#8E5432" strokeWidth={8} strokeLinecap="round" opacity={0.6} />
      <path d={`M${b.cx - b.rx + 10} ${b.rimY + 22} Q${b.cx} ${b.rimY + 36} ${b.cx + b.rx - 10} ${b.rimY + 22}`} fill="none" stroke="#7C2F22" strokeWidth={3} opacity={0.7} />
      <ellipse cx={b.cx} cy={b.rimY} rx={b.rx} ry={b.ry} fill="#5E3A24" stroke={INK} strokeWidth={5} />
      <ellipse cx={b.cx} cy={b.rimY + b.ry * 0.42} rx={b.rx * 0.5} ry={b.ry * 0.46} fill="#3F2717" />
    </g>);
};
