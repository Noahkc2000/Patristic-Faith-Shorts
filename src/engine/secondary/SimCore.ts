/* SIM CORE — the shared, deterministic particle solver behind every file in src/engine/secondary/ (T3 secondary + object
   physics, 2026-12-18). OPT-IN: nothing old imports this; old videos render pixel-identical.

   WHY A SHARED CORE
   VerletChain.ts (2026-12-10) already proved the pattern: re-simulate from t0 at a fixed step, cache per key, read the
   frame you need. This core generalises it to SHEETS (robe hems, veils, banners), STRANDS (hair clumps, beard locks,
   tails), and adds what the chain lacks:
     • XPBD constraints (Macklin, Müller & Chentanez 2016) — stiffness is a COMPLIANCE in real units, so a fabric looks
       the same whatever substeps/iterations you choose (plain PBD gets stiffer when you add iterations).
     • per-constraint stretch vs bend compliance (Alan Wake's jacket: stretch and bend in two groups, solved with
       different parameters — gamedeveloper.com "The Secrets Of Cloth Simulation In Alan Wake").
     • capsule + circle COLLIDERS that move with the body (legs, torso, a table edge) so a hem never passes through a leg.
     • a floor with Coulomb-style friction, per-particle drag against a WIND FIELD (WindField.ts), and pins that follow
       any time function (a waist line, a head transform, a hand).
     • a bounded LRU cache so a long render never runs out of memory.

   DETERMINISM (Remotion renders frames out of order, in parallel tabs): every call with the same key + same options
   returns the same numbers. The sim starts at t0 (after `warmup` seconds of settling at the t0 pose) and advances one
   frame at a time; every frame's snapshot is stored, so asking for an EARLIER frame is a lookup, not a re-sim. No
   Math.random anywhere; noise is a pure integer hash.

   UNITS: positions in the caller's drawing units (screen px or rig units), time in seconds. `pxPerM` converts gravity
   (9.8 m/s²) and wind (m/s²) into those units: rig = 400 per metre × the figure's screen scale. */

export type V2 = [number, number];

/** A body part that cloth/hair must not pass through. Capsule = segment a→b with radius r (a leg, the torso, an arm);
 *  a circle is a capsule with a = b (the head). Coordinates in the sim's units AT TIME t (the function form moves). */
export type Collider = {a: V2; b: V2; r: number};

export type ParticleSpec = {
  pos: V2;                 // rest position at t0
  invMass?: number;        // 0 = pinned/kinematic (default 1)
  drag?: number;           // 0..1 how much this particle catches the wind (cloth edge 1, under a belt 0.2)
  collide?: boolean;       // false = this particle ignores the colliders (default true)
};
export type DistC = {i: number; j: number; len?: number; compliance?: number};   // len default = rest distance
export type PinSpec = {i: number; at: (t: number) => V2; strength?: number};      // strength 1 = hard pin, 0.2 = soft tether

export type SimSpec = {
  key: string;                         // UNIQUE per object per scene (include anything that changes the motion)
  particles: ParticleSpec[];
  constraints: DistC[];
  pins: PinSpec[];
  t: number;                           // seconds — the frame you want
  t0?: number;                         // sim start (default 0); before t0 it hangs at rest in the t0 pose
  fps?: number;                        // default 30
  substeps?: number;                   // default 8 (XPBD likes many substeps + 1 iteration; we use substeps × iterations)
  iterations?: number;                 // default 2
  pxPerM?: number;                     // drawing units per metre (default 400 = rig at scale 1)
  gravity?: number;                    // m/s², default 9.8
  damping?: number;                    // air damping per second (default 1.5; wool 2.5, silk veil 1.0, metal chain 0.5)
  wind?: (t: number, p: V2) => V2;     // wind ACCELERATION in m/s² at a point (WindField.windAccel)
  colliders?: (t: number) => Collider[];
  floorY?: number;                     // optional floor line (y grows downward)
  friction?: number;                   // 0..1 floor + collider friction (default 0.5)
  warmup?: number;                     // seconds of settling before t0 (default 1.2)
  maxStep?: number;                    // safety: max units a pinned particle may jump per substep before it is "teleported" (default 1e9)
};

type Sim = {frame: number; x: Float64Array; p: Float64Array; frames: Float64Array[]};
const CACHE = new Map<string, Sim>();
const CACHE_MAX = 96;                  // sims kept per Remotion tab (oldest evicted first)

function touch(key: string, s: Sim) {
  CACHE.delete(key); CACHE.set(key, s);
  if (CACHE.size > CACHE_MAX) { const first = CACHE.keys().next().value; if (first !== undefined) CACHE.delete(first); }
}

/** Clear cached sims (QA comps that sweep options call this; scenes never need to). */
export const clearSimCache = (prefix?: string) => {
  if (!prefix) { CACHE.clear(); return; }
  for (const k of Array.from(CACHE.keys())) if (k.startsWith(prefix)) CACHE.delete(k);
};

/** Closest point on segment a→b to p, as parameter u (0..1). */
function segU(ax: number, ay: number, bx: number, by: number, px: number, py: number) {
  const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy;
  if (L2 < 1e-9) return 0;
  const u = ((px - ax) * dx + (py - ay) * dy) / L2;
  return u < 0 ? 0 : u > 1 ? 1 : u;
}

function stepSim(s: Sim, o: SimSpec, rest: Float64Array, lambdas: Float64Array, time: number, dt: number) {
  const N = o.particles.length, {x, p} = s;
  const ppm = o.pxPerM ?? 400, g = (o.gravity ?? 9.8) * ppm;
  const damp = Math.exp(-(o.damping ?? 1.5) * dt);
  // 1. predict (Verlet: velocity = x − p)
  for (let i = 0; i < N; i++) {
    const w = o.particles[i].invMass ?? 1;
    if (w === 0) continue;
    const xi = x[2 * i], yi = x[2 * i + 1];
    let ax = 0, ay = g;
    if (o.wind) {
      const wa = o.wind(time, [xi, yi]); const k = o.particles[i].drag ?? 1;
      // drag: the particle is pushed toward moving WITH the air — acceleration ∝ (wind − own velocity) feels better than a
      // constant force, but costs a velocity estimate; the simple form below is the Spine/Live2D "wind force" (constant).
      ax += wa[0] * ppm * k; ay += wa[1] * ppm * k;
    }
    const vx = (xi - p[2 * i]) * damp, vy = (yi - p[2 * i + 1]) * damp;
    p[2 * i] = xi; p[2 * i + 1] = yi;
    x[2 * i] = xi + vx + ax * dt * dt; x[2 * i + 1] = yi + vy + ay * dt * dt;
  }
  // 2. pins (kinematic) at this time
  for (const pin of o.pins) {
    const P = pin.at(time), k = pin.strength ?? 1, i = pin.i;
    if (k >= 1) { x[2 * i] = P[0]; x[2 * i + 1] = P[1]; }
    else { x[2 * i] += (P[0] - x[2 * i]) * k; x[2 * i + 1] += (P[1] - x[2 * i + 1]) * k; }
  }
  // 3. XPBD distance constraints: Δλ = (−C − α̃λ) / (w_i + w_j + α̃), α̃ = α / Δt²
  lambdas.fill(0);
  const iters = o.iterations ?? 2;
  const cols = o.colliders ? o.colliders(time) : [];
  const fr = o.friction ?? 0.5;
  for (let it = 0; it < iters; it++) {
    for (let c = 0; c < o.constraints.length; c++) {
      const C = o.constraints[c], i = C.i, j = C.j;
      const wi = o.particles[i].invMass ?? 1, wj = o.particles[j].invMass ?? 1;
      const W = wi + wj; if (W === 0) continue;
      const dx = x[2 * j] - x[2 * i], dy = x[2 * j + 1] - x[2 * i + 1];
      const d = Math.sqrt(dx * dx + dy * dy) || 1e-9;
      const Cv = d - rest[c];
      const at = (C.compliance ?? 0) / (dt * dt);
      const dl = (-Cv - at * lambdas[c]) / (W + at);
      lambdas[c] += dl;
      const nx = dx / d, ny = dy / d;
      x[2 * i] -= nx * dl * wi; x[2 * i + 1] -= ny * dl * wi;
      x[2 * j] += nx * dl * wj; x[2 * j + 1] += ny * dl * wj;
    }
    // re-assert hard pins after each pass (a pin never drifts)
    for (const pin of o.pins) if ((pin.strength ?? 1) >= 1) { const P = pin.at(time); x[2 * pin.i] = P[0]; x[2 * pin.i + 1] = P[1]; }
    // 4. collisions: push out of every capsule along its normal, with friction on the tangential motion
    if (cols.length) for (let i = 0; i < N; i++) {
      if ((o.particles[i].invMass ?? 1) === 0 || o.particles[i].collide === false) continue;
      for (const cl of cols) {
        const px = x[2 * i], py = x[2 * i + 1];
        const u = segU(cl.a[0], cl.a[1], cl.b[0], cl.b[1], px, py);
        const cx = cl.a[0] + (cl.b[0] - cl.a[0]) * u, cy = cl.a[1] + (cl.b[1] - cl.a[1]) * u;
        const ex = px - cx, ey = py - cy, d = Math.sqrt(ex * ex + ey * ey);
        if (d >= cl.r) continue;
        const nx = d > 1e-6 ? ex / d : 0, ny = d > 1e-6 ? ey / d : -1;
        x[2 * i] = cx + nx * cl.r; x[2 * i + 1] = cy + ny * cl.r;
        // friction: remove part of the tangential velocity (cloth drags on the leg instead of skating round it)
        const vx = x[2 * i] - p[2 * i], vy = x[2 * i + 1] - p[2 * i + 1];
        const vn = vx * nx + vy * ny, tx = vx - vn * nx, ty = vy - vn * ny;
        p[2 * i] += tx * fr * 0.5; p[2 * i + 1] += ty * fr * 0.5;
      }
    }
    if (o.floorY !== undefined) for (let i = 0; i < N; i++) {
      if (x[2 * i + 1] > o.floorY) {
        x[2 * i + 1] = o.floorY;
        p[2 * i] = x[2 * i] - (x[2 * i] - p[2 * i]) * (1 - fr);       // floor friction
        p[2 * i + 1] = x[2 * i + 1];
      }
    }
  }
}

/** Run (or read from cache) the sim and return every particle at time t. */
export function simulate(o: SimSpec): V2[] {
  const fps = o.fps ?? 30, sub = o.substeps ?? 8, t0 = o.t0 ?? 0;
  const N = o.particles.length;
  const rest = new Float64Array(o.constraints.length);
  for (let c = 0; c < o.constraints.length; c++) {
    const C = o.constraints[c];
    if (C.len !== undefined) { rest[c] = C.len; continue; }
    const a = o.particles[C.i].pos, b = o.particles[C.j].pos;
    rest[c] = Math.hypot(b[0] - a[0], b[1] - a[1]);
  }
  const lambdas = new Float64Array(o.constraints.length);
  let s = CACHE.get(o.key);
  if (!s) {
    const x = new Float64Array(2 * N), p = new Float64Array(2 * N);
    for (let i = 0; i < N; i++) { x[2 * i] = p[2 * i] = o.particles[i].pos[0]; x[2 * i + 1] = p[2 * i + 1] = o.particles[i].pos[1]; }
    s = {frame: -1, x, p, frames: []};
    // warm-up: everything pinned where it is at t0, no wind gusts moving (wind sampled at t0), so frame 0 starts at rest
    const warm = Math.round((o.warmup ?? 1.2) * fps * sub);
    const still: SimSpec = {...o, pins: o.pins.map((pn) => { const P0 = pn.at(t0); return {...pn, at: () => P0}; }),
      wind: o.wind ? ((_tt: number, pt: V2) => o.wind!(t0, pt)) : undefined,
      colliders: o.colliders ? (() => o.colliders!(t0)) : undefined};
    for (let k = 0; k < warm; k++) stepSim(s, still, rest, lambdas, t0, 1 / (fps * sub));
    // kill the warm-up's residual velocity so frame 0 is truly at rest
    s.p.set(s.x);
  }
  const target = Math.max(0, Math.round((o.t - t0) * fps));
  while (s.frame < target) {
    const f = s.frame + 1;
    if (f > 0) for (let k = 1; k <= sub; k++) stepSim(s, o, rest, lambdas, t0 + (f - 1 + k / sub) / fps, 1 / (fps * sub));
    s.frame = f; s.frames[f] = Float64Array.from(s.x);
  }
  touch(o.key, s);
  const P = s.frames[target] ?? s.x;
  const out: V2[] = [];
  for (let i = 0; i < N; i++) out.push([P[2 * i], P[2 * i + 1]]);
  return out;
}

/* ------------------------------------------------ small shared helpers ------------------------------------------------ */
export const clamp = (x: number, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const smoother = (u: number) => { const x = clamp(u); return x * x * x * (x * (x * 6 - 15) + 10); };
export const DEG = Math.PI / 180;

/** Pure integer-hash value noise in [−1, 1] (no string hashing — fast enough to call per particle per substep). */
export function hash1(n: number) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
export function vnoise(x: number, seed = 0) {
  const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
  const a = hash1(i + seed * 57.3) * 2 - 1, b = hash1(i + 1 + seed * 57.3) * 2 - 1;
  return a + (b - a) * u;
}
export const fbmN = (x: number, seed = 0, oct = 3) => {
  let s = 0, amp = 1, fr = 1, n = 0;
  for (let k = 0; k < oct; k++) { s += amp * vnoise(x * fr, seed + k * 13.1); n += amp; amp *= 0.5; fr *= 2.03; }
  return s / n;
};

/** Smooth SVG path through points (quadratic through midpoints) — same look as VerletChain.chainPath. */
export function smoothPath(pts: V2[], close = false): string {
  if (pts.length < 2) return '';
  const f = (n: number) => n.toFixed(1);
  if (pts.length < 3) return `M ${f(pts[0][0])} ${f(pts[0][1])} L ${f(pts[1][0])} ${f(pts[1][1])}`;
  let d = `M ${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const m: V2 = [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2];
    d += ` Q ${f(pts[i][0])} ${f(pts[i][1])} ${f(m[0])} ${f(m[1])}`;
  }
  const l = pts[pts.length - 1];
  return d + ` L ${f(l[0])} ${f(l[1])}` + (close ? ' Z' : '');
}

/** A rigid 2D transform (translate, rotate in DEGREES, uniform scale) — how pins follow a head, hips or a hand. */
export type Xform = {x: number; y: number; rot?: number; s?: number};
export const applyX = (X: Xform, p: V2): V2 => {
  const r = (X.rot ?? 0) * DEG, s = X.s ?? 1, c = Math.cos(r), sn = Math.sin(r);
  return [X.x + (p[0] * c - p[1] * sn) * s, X.y + (p[0] * sn + p[1] * c) * s];
};

/** Velocity of a time function by central difference (units/s). */
export const vel2 = (fn: (t: number) => V2, t: number, h = 1 / 60): V2 => {
  const a = fn(t - h), b = fn(t + h); return [(b[0] - a[0]) / (2 * h), (b[1] - a[1]) / (2 * h)];
};
