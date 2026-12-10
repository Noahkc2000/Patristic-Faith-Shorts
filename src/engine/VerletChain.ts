/* VERLET CHAIN — real secondary motion for anything that HANGS or TRAILS (motion-lab skill, 2026-12-10; both channels).

   Sine-wave wobble (clothWave, swayBend) is fine for wind. But a thing hanging from something that MOVES has to be
   simulated, or it looks pasted on: a censer swung on its chains, a church lamp jolted by an earthquake, a belt tassel
   on a walking man, a rope dropping off a wrist, a lamp chain, a banner pole, a bell pull, a fishing net corner, a sling,
   a horse's reins, a Stickman's scarf or backpack strap. This is the cheap, exact way top studios get that "it has weight"
   look: points joined by fixed-length sticks, moved by gravity + inertia, pinned to an anchor that follows the hand.

   Deterministic: re-simulated from t0 at a fixed step (never Math.random), cached per `key`, so any frame renders the
   same in every Remotion tab, in any order.

     const pts = chainAt({key: 'censer', t, t0: 0, n: 8, segLen: 14, anchor: (s) => handPos(s), tipMass: 6, pxPerM: 400});
     <VerletRope points={pts} width={3} color="#B08A3A" />   // + draw the bowl at pts[n] rotated by tipAngle(pts)
*/
import {PX_PER_M} from './PhysicsEngine';

type P2 = [number, number];
export type ChainOpts = {
  key: string;                 // cache key — unique per chain per scene (include anything that changes the motion)
  t: number;                   // seconds (scene time)
  t0?: number;                 // simulation start (the chain hangs at rest before it)
  n: number;                   // number of segments (points = n + 1); 6–14 is plenty
  segLen: number;              // segment length in drawing units
  anchor: (t: number) => P2;   // where the top point is at time t (the hand, the hook, the hip)
  end?: (t: number) => P2;     // optional second pin (a rope between two hands, a garland)
  fps?: number;                // composition fps (default 30)
  substeps?: number;           // physics steps per frame (default 6)
  pxPerM?: number;             // drawing units per metre (rig = 400, PhysicsEngine default 300)
  gravity?: number;            // m/s² (default 9.8; 0 = floating)
  damping?: number;            // air drag per second (default 1.2; heavy metal 0.6, cloth 3)
  stiffness?: number;          // 0..1 bending stiffness (0 = rope/chain, 0.3 = tassel cord, 0.8 = stiff strap)
  iterations?: number;         // constraint passes per step (default 6)
  tipMass?: number;            // mass of the last point vs 1 for the others (censer bowl 6, lamp 8, tassel knot 2)
  wind?: (t: number, p: P2) => P2;   // extra acceleration in m/s² (e.g. from PhysicsEngine.wind)
  floorY?: number;             // optional floor: points never go below it (rope landing)
  warmup?: number;             // seconds of settling at anchor(t0) before t0 (default 1.5)
};

type Sim = {frame: number; pos: Float64Array; prev: Float64Array; frames: Float64Array[]};
const CACHE = new Map<string, Sim>();

function init(o: ChainOpts): Sim {
  const N = o.n + 1; const pos = new Float64Array(N * 2); const prev = new Float64Array(N * 2);
  const [ax, ay] = o.anchor(o.t0 ?? 0);
  for (let i = 0; i < N; i++) { pos[2 * i] = prev[2 * i] = ax; pos[2 * i + 1] = prev[2 * i + 1] = ay + i * o.segLen; }
  return {frame: -1, pos, prev, frames: []};
}

function step(s: Sim, o: ChainOpts, time: number, dt: number) {
  const N = o.n + 1; const {pos, prev} = s;
  const ppm = o.pxPerM ?? PX_PER_M; const g = (o.gravity ?? 9.8) * ppm;
  const damp = Math.exp(-(o.damping ?? 1.2) * dt);
  const tip = o.tipMass ?? 1;
  for (let i = 1; i < N; i++) {
    const x = pos[2 * i], y = pos[2 * i + 1];
    let axx = 0, ayy = g;
    if (o.wind) { const w = o.wind(time, [x, y]); axx += w[0] * ppm; ayy += w[1] * ppm; }
    const vx = (x - prev[2 * i]) * damp, vy = (y - prev[2 * i + 1]) * damp;
    prev[2 * i] = x; prev[2 * i + 1] = y;
    pos[2 * i] = x + vx + axx * dt * dt; pos[2 * i + 1] = y + vy + ayy * dt * dt;
  }
  const A = o.anchor(time); const E = o.end ? o.end(time) : null;
  const im = (i: number) => (i === 0 || (E && i === N - 1) ? 0 : i === N - 1 ? 1 / tip : 1);
  const iters = o.iterations ?? 6; const k = o.stiffness ?? 0;
  for (let it = 0; it < iters; it++) {
    pos[0] = A[0]; pos[1] = A[1];
    if (E) { pos[2 * (N - 1)] = E[0]; pos[2 * (N - 1) + 1] = E[1]; }
    for (let i = 0; i < N - 1; i++) solve(pos, i, i + 1, o.segLen, im(i), im(i + 1), 1);
    if (k > 0) for (let i = 0; i < N - 2; i++) solve(pos, i, i + 2, o.segLen * 2, im(i), im(i + 2), k * 0.5);
    if (o.floorY !== undefined) for (let i = 1; i < N; i++) if (pos[2 * i + 1] > o.floorY) {
      pos[2 * i + 1] = o.floorY; prev[2 * i] = pos[2 * i] - (pos[2 * i] - prev[2 * i]) * 0.5; // friction on the floor
    }
  }
}

function solve(p: Float64Array, a: number, b: number, len: number, wa: number, wb: number, k: number) {
  const dx = p[2 * b] - p[2 * a], dy = p[2 * b + 1] - p[2 * a + 1];
  const d = Math.hypot(dx, dy) || 1e-6; const w = wa + wb; if (w === 0) return;
  const diff = ((d - len) / d) * k;
  p[2 * a] += dx * diff * (wa / w); p[2 * a + 1] += dy * diff * (wa / w);
  p[2 * b] -= dx * diff * (wb / w); p[2 * b + 1] -= dy * diff * (wb / w);
}

/** The chain's points at time t (index 0 = the anchor). */
export function chainAt(o: ChainOpts): P2[] {
  const fps = o.fps ?? 30; const sub = o.substeps ?? 6; const t0 = o.t0 ?? 0;
  let s = CACHE.get(o.key);
  if (!s) {
    s = init(o);
    const warm = Math.round((o.warmup ?? 1.5) * fps * sub); const A0 = o.anchor(t0);
    const still = {...o, anchor: () => A0, end: o.end ? (() => o.end!(t0)) : undefined};
    for (let i = 0; i < warm; i++) step(s, still, t0, 1 / (fps * sub));
    CACHE.set(o.key, s);
  }
  const target = Math.max(0, Math.round((o.t - t0) * fps));
  while (s.frame < target) {
    const f = s.frame + 1;
    for (let k = 1; k <= sub; k++) step(s, o, t0 + (f - 1 + k / sub) / fps, 1 / (fps * sub));
    s.frame = f; s.frames[f] = Float64Array.from(s.pos);
  }
  const P = s.frames[target] ?? s.pos;
  const out: P2[] = [];
  for (let i = 0; i <= o.n; i++) out.push([P[2 * i], P[2 * i + 1]]);
  return out;
}

/** Angle (degrees, 0 = hanging straight down) of the last segment — rotate the hanging object (bowl, lamp, knot) by it. */
export const tipAngle = (pts: P2[]) => {
  const a = pts[pts.length - 2], b = pts[pts.length - 1];
  return (Math.atan2(-(b[0] - a[0]), b[1] - a[1]) * 180) / Math.PI;
};

/** Smooth SVG path through the points (quadratic through midpoints). */
export const chainPath = (pts: P2[]) => {
  if (pts.length < 3) return `M ${pts[0][0]} ${pts[0][1]} L ${pts[pts.length - 1][0]} ${pts[pts.length - 1][1]}`;
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const m: P2 = [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2];
    d += ` Q ${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`;
  }
  const l = pts[pts.length - 1];
  return d + ` L ${l[0].toFixed(1)} ${l[1].toFixed(1)}`;
};

/** A pendulum hand swing for censers / lamps / slings: the anchor (the hand) moves on a short arc — feed it to `anchor`. */
export const swingHand = (base: P2, o: {from: number; to?: number; amp?: number; hz?: number; lift?: number}) => (t: number): P2 => {
  if (t < o.from || (o.to !== undefined && t > o.to)) return base;
  const k = Math.min(1, (t - o.from) / 0.4) * (o.to !== undefined ? Math.min(1, (o.to - t) / 0.4) : 1);
  const ph = Math.sin(2 * Math.PI * (o.hz ?? 0.9) * (t - o.from));
  return [base[0] + (o.amp ?? 24) * ph * k, base[1] - (o.lift ?? 6) * Math.abs(ph) * k];
};
