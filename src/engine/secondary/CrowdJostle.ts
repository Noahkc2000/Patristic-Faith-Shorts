/* CROWD JOSTLE — people in a press who bump, give way and push back (T3 secondary physics, 2026-12-18; opt-in).

   MotionLibrary has `rippleAt` (a reaction travelling through a crowd by distance) and `crowdVariation` (nobody in unison).
   A PRESS (Mark 5:24–31 "the crowd pressing around Him", the paralytic lowered through the roof because of the crowd,
   Zacchaeus unable to see, the Triumphal Entry) also needs BODIES that touch: when one person is pushed, the next one is
   pushed a moment later, each leans with the shove and takes a recovery step, and everyone drifts back toward their spot.

   Model (deterministic, cached per key): agents on the ground plane (x = across the screen, z = depth row), each a soft disc
   (personal radius ≈ shoulder half-width + a little); overlapping discs push apart (only within the same depth band, so a
   back row never shoves the front row through the screen); a weak spring pulls each to its home spot; `shoves` inject an
   impulse at a point that falls off with distance. Output per agent: dx/dz (world px), lean (deg, from the acceleration —
   leanFromAccel), and `step` = true when the displacement is big enough that the FEET must step (feed x into FootLock). */
import {clamp, hash1} from './SimCore';

export type Agent = {x: number; z?: number; r?: number; mass?: number};
export type Shove = {at: number; x: number; z?: number; strength: number; dir?: 1 | -1; radius?: number};
export type JostleOut = {dx: number; dz: number; lean: number; step: boolean}[];

type Sim = {frame: number; x: Float64Array; z: Float64Array; vx: Float64Array; vz: Float64Array; frames: {x: Float64Array; z: Float64Array; ax: Float64Array}[]};
const CACHE = new Map<string, Sim>();

export function crowdJostle(o: {key: string; t: number; t0?: number; fps?: number; agents: Agent[]; shoves?: Shove[];
  homeStiffness?: number; damping?: number; idleNudge?: number; seed?: number; scale?: number}): JostleOut {
  const fps = o.fps ?? 30, t0 = o.t0 ?? 0, sub = 4, dt = 1 / (fps * sub), N = o.agents.length, sc = o.scale ?? 1;
  const kHome = o.homeStiffness ?? 8, c = o.damping ?? 5.5, seed = o.seed ?? 1;
  let s = CACHE.get(o.key);
  if (!s) {
    const x = new Float64Array(N), z = new Float64Array(N);
    o.agents.forEach((a, i) => { x[i] = a.x; z[i] = a.z ?? 0; });
    s = {frame: 0, x, z, vx: new Float64Array(N), vz: new Float64Array(N), frames: [{x: Float64Array.from(x), z: Float64Array.from(z), ax: new Float64Array(N)}]};
    CACHE.set(o.key, s);
    if (CACHE.size > 64) { const k = CACHE.keys().next().value; if (k !== undefined && k !== o.key) CACHE.delete(k); }
  }
  const target = Math.max(0, Math.round((o.t - t0) * fps));
  while (s.frame < target) {
    const f = s.frame + 1, ax = new Float64Array(N);
    for (let k = 1; k <= sub; k++) {
      const tt = t0 + (f - 1 + k / sub) / fps;
      const fx = new Float64Array(N), fz = new Float64Array(N);
      for (let i = 0; i < N; i++) {
        const A = o.agents[i], m = A.mass ?? 1;
        fx[i] += (-kHome * (s.x[i] - A.x) - c * s.vx[i]) * m;
        fz[i] += (-kHome * (s.z[i] - (A.z ?? 0)) - c * s.vz[i]) * m;
        // idle press: small seeded nudges every ~1.5 s (a crowd is never still)
        const slot = Math.floor(tt / 1.5 + hash1(seed + i));
        const u = tt / 1.5 + hash1(seed + i) - slot;
        if (u < 0.15) fx[i] += (hash1(seed * 7 + i * 3.1 + slot) - 0.5) * 2 * (o.idleNudge ?? 120) * sc;
        for (const sh of o.shoves ?? []) {
          const du = tt - sh.at; if (du < 0 || du > 0.15) continue;   // a shove lasts ~0.15 s
          const d = Math.hypot(s.x[i] - sh.x, (s.z[i] - (sh.z ?? 0)) * 2);
          const R = (sh.radius ?? 90) * sc;
          if (d > R) continue;
          const dir = sh.dir ?? (Math.sign(s.x[i] - sh.x) || 1);
          fx[i] += dir * sh.strength * sc * (1 - d / R) * 2400;
        }
      }
      // body contact: overlapping discs in the same depth band push apart (soft, so it reads as bodies, not billiard balls)
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
        const ri = (o.agents[i].r ?? 46) * sc, rj = (o.agents[j].r ?? 46) * sc;
        if (Math.abs(s.z[i] - s.z[j]) > Math.min(ri, rj) * 0.6) continue;
        const dx = s.x[j] - s.x[i], pen = ri + rj - Math.abs(dx);
        if (pen <= 0) continue;
        const F = pen * 900 * Math.sign(dx || 1);
        fx[i] -= F; fx[j] += F;
      }
      for (let i = 0; i < N; i++) {
        const m = o.agents[i].mass ?? 1;
        const aX = fx[i] / m, aZ = fz[i] / m;
        s.vx[i] += aX * dt; s.vz[i] += aZ * dt; s.x[i] += s.vx[i] * dt; s.z[i] += s.vz[i] * dt;
        ax[i] += aX / sub;
      }
    }
    s.frame = f; s.frames[f] = {x: Float64Array.from(s.x), z: Float64Array.from(s.z), ax};
  }
  const F = s.frames[target] ?? {x: s.x, z: s.z, ax: new Float64Array(N)};
  return o.agents.map((a, i) => {
    const dx = F.x[i] - a.x;
    return {dx, dz: F.z[i] - (a.z ?? 0), lean: clamp(F.ax[i] * 0.004 / sc, -9, 9), step: Math.abs(dx) > 22 * sc};
  });
}
