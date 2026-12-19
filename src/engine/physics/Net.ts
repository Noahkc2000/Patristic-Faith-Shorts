/* A NET OVER A BOAT'S SIDE (Ultra T16) - a small solver of its own, run once and remembered.

   What is simulated: the part of the net that hangs OUTSIDE the boat, from the rail down into the water, as a chain of
   points (heavy in the air, almost weightless and thick with drag under water), and the BOAT'S LEAN: a boat is a slow
   spring (it rolls about every 1.8 s), so the weight at the rail leans it a few degrees and every pull adds a nod.
   What is NOT simulated: the part inside the boat (it follows the hands exactly: a held net does not stretch).

   The net is hauled by a plan (how much has come over the rail at each time); while a hand pulls, the hanging part goes
   tight, and it sags again when the hands change. Everything is a pure function of time: the run is computed from t = 0
   in fixed steps the first time it is asked for, so every render tab gets the same numbers. */
import {V2} from './Bake';

export type NetPlan = {
  key: string; dur: number;
  hauledAt: (t: number) => number;        // units of net that have come over the rail
  loadAt?: (t: number) => number;         // 0..1: how much the man is leaning on the job (his weight at the rail)
  rail: V2;                               // the rail's top in the BOAT's own frame
  pivot: V2;                              // what the boat rolls about (middle of the beam, at the waterline)
  water: number;                          // y of the water surface (y is down)
  anchor: V2;                             // where the net disappears into the depth (world)
  n?: number; rollPeriod?: number; rollDamp?: number;
  heel?: {still: number; load: number; pull: number};   // degrees: standing there, leaning on the job, per full pull
};
export type NetNow = {pts: V2[]; heel: number; heave: number; rail: V2; pull: number; tight: number};
type Run = {plan: NetPlan; fps: number; n: number; frames: Float32Array[]; meta: Float32Array[]};

const HZ = 120, FPS = 60, G = 9.8 * 400;
const runs = new Map<string, Run>();
const rotAbout = (p: V2, c: V2, deg: number): V2 => { const a = (deg * Math.PI) / 180, x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)]; };
/** where a point of the boat is in the world when it leans by `heel` degrees and rides `heave` units low */
export const boatPoint = (plan: {pivot: V2}, p: V2, heel: number, heave: number): V2 => { const q = rotAbout(p, plan.pivot, heel); return [q[0], q[1] + heave]; };

function simulate(plan: NetPlan): Run {
  const n = plan.n ?? 44, steps = Math.ceil(plan.dur * HZ) + 2, dt = 1 / HZ;
  const H = plan.heel ?? {still: 1.0, load: 2.3, pull: 1.7}, w0 = (2 * Math.PI) / (plan.rollPeriod ?? 1.8), zeta = plan.rollDamp ?? 0.3;
  let heel = H.still, heelV = 0, tight = 0;
  const rail0 = boatPoint(plan, plan.rail, heel, 0), D0 = Math.hypot(plan.anchor[0] - rail0[0], plan.anchor[1] - rail0[1]);
  const px = new Float64Array(n), py = new Float64Array(n), qx = new Float64Array(n), qy = new Float64Array(n);
  for (let i = 0; i < n; i++) { const u = i / (n - 1); px[i] = qx[i] = rail0[0] + (plan.anchor[0] - rail0[0]) * u + 30 * Math.sin(Math.PI * u); py[i] = qy[i] = rail0[1] + (plan.anchor[1] - rail0[1]) * u; }
  const frames: Float32Array[] = [], meta: Float32Array[] = [];
  let pullS = 0;
  for (let s = 0; s < steps; s++) {
    const t = s * dt;
    const rate = Math.max(0, (plan.hauledAt(t + dt) - plan.hauledAt(t - dt)) / (2 * dt));          // units a second
    const pull = Math.min(1, rate / 320);
    pullS += (pull - pullS) * Math.min(1, dt / 0.06);
    // the boat: a slow spring toward the lean the load asks for
    const want = H.still + H.load * (plan.loadAt?.(t) ?? 1) + H.pull * pullS;
    heelV += (w0 * w0 * (want - heel) - 2 * zeta * w0 * heelV) * dt; heel += heelV * dt;
    const heave = 2.5 * Math.sin((2 * Math.PI * t) / 2.9) + 2.5 * pullS;
    const rail = boatPoint(plan, plan.rail, heel, heave);
    // a pull takes up the slack faster than the net in the water can follow; it comes back in about half a second
    tight += (rate * 0.55 - tight / 0.42) * dt; tight = Math.min(tight, D0 * 0.052);
    const L = D0 * 1.06 - tight, seg = L / (n - 1);
    for (let i = 1; i < n - 1; i++) {
      const under = py[i] > plan.water, damp = under ? 0.93 : 0.997, g = under ? G * 0.1 : G;
      const vx = (px[i] - qx[i]) * damp, vy = (py[i] - qy[i]) * damp;
      qx[i] = px[i]; qy[i] = py[i];
      px[i] += vx; py[i] += vy + g * dt * dt;
    }
    px[0] = rail[0]; py[0] = rail[1]; px[n - 1] = plan.anchor[0]; py[n - 1] = plan.anchor[1];
    for (let it = 0; it < 16; it++) {
      for (let i = 0; i < n - 1; i++) {
        const dx = px[i + 1] - px[i], dy = py[i + 1] - py[i], d = Math.hypot(dx, dy) || 1e-6, k = (d - seg) / d;
        const a = i === 0 ? 0 : i + 1 === n - 1 ? 1 : 0.5, b = i + 1 === n - 1 ? 0 : i === 0 ? 1 : 0.5;
        px[i] += dx * k * a; py[i] += dy * k * a; px[i + 1] -= dx * k * b; py[i + 1] -= dy * k * b;
      }
      // the hull's side: the hanging net lies against the planking, it never passes through it
      for (let i = 1; i < n - 1; i++) if (py[i] > rail[1] && py[i] < plan.water + 120) { const u = Math.min(1, (py[i] - rail[1]) / 260), minX = rail[0] + 10 + 16 * Math.sin(Math.PI * u * 0.6); if (px[i] < minX) px[i] = minX; }
    }
    if (s % (HZ / FPS) === 0) {
      const f = new Float32Array(n * 2); for (let i = 0; i < n; i++) { f[i * 2] = px[i]; f[i * 2 + 1] = py[i]; }
      frames.push(f); meta.push(new Float32Array([heel, heave, rail[0], rail[1], pullS, tight]));
    }
  }
  return {plan, fps: FPS, n, frames, meta};
}

/** the net and the boat at time t (the whole run is computed the first time and remembered under plan.key) */
export function netAt(plan: NetPlan, t: number): NetNow {
  let run = runs.get(plan.key);
  if (!run) { run = simulate(plan); runs.set(plan.key, run); }
  const x = Math.max(0, Math.min(run.frames.length - 1.001, t * run.fps)), i = Math.floor(x), u = x - i, A = run.frames[i], B = run.frames[i + 1], ma = run.meta[i], mb = run.meta[i + 1];
  const pts: V2[] = []; for (let k = 0; k < run.n; k++) pts.push([A[k * 2] + (B[k * 2] - A[k * 2]) * u, A[k * 2 + 1] + (B[k * 2 + 1] - A[k * 2 + 1]) * u]);
  const m = (k: number) => ma[k] + (mb[k] - ma[k]) * u;
  return {pts, heel: m(0), heave: m(1), rail: [m(2), m(3)], pull: m(4), tight: m(5)};
}

/* ---------------- a path with a "material" ruler along it (so knots and floats ride the net, not the screen) ---------------- */
export type Ruler = {pts: V2[]; arc: number[]; total: number};
export const ruler = (pts: V2[]): Ruler => { const arc = [0]; for (let i = 1; i < pts.length; i++) arc.push(arc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return {pts, arc, total: arc[arc.length - 1]}; };
/** the point `d` units along the path and the direction of the path there */
export const along = (r: Ruler, d: number): {p: V2; dir: V2} => {
  const x = Math.max(0, Math.min(r.total, d)); let i = 1; while (i < r.arc.length - 1 && r.arc[i] < x) i++;
  const a = r.pts[i - 1], b = r.pts[i], l = r.arc[i] - r.arc[i - 1] || 1, u = (x - r.arc[i - 1]) / l;
  return {p: [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], dir: [(b[0] - a[0]) / l, (b[1] - a[1]) / l]};
};
/** a curve that sags between two points when there is slack (a hanging rope's rough shape), as points */
export const sagBetween = (a: V2, b: V2, sag: number, n = 10): V2[] => Array.from({length: n + 1}, (_, i) => { const u = i / n; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + sag * 4 * u * (1 - u)] as V2; });
