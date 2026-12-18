/* FOOT LOCK — feet that STAY where they land, for any body path (T3 secondary physics, 2026-12-18; opt-in).

   What exists: PhysicsEngine.plantedStride + walkTravel give a perfect, skate-free walk ONLY when the figure travels at a
   CONSTANT speed equal to the stride's speed. The moment a scene eases the travel (lerp(smooth(u)) — the Wise Men S5 bug in
   animation-physics 08 §4), stops, shuffles a little, is pushed by a crowd, steps back in fear or is led by the hand, the
   feet skate ("moonwalk"), because the stride clock and the body path disagree.

   What games do: detect when a foot should be planted, PIN it in world space while it carries weight, and only move it in a
   short swing when the body has travelled too far from it (Unreal "speed planting" in the IK Retargeter, 3ds Max footstep
   intervals, mocap-cleanup "planted keys"). This file is that STEP PLANNER, frame-pure:

     • each foot is pinned in WORLD space while planted — its world speed is exactly 0 (no sliding, ever);
     • when the hips get more than `trigger` past the planted foot (and the other foot is down), it lifts and swings on an
       arc to where the hips WILL be, plus a lead (0.8·v·swingTime — a steady walk then reproduces duty ≈ 0.62);
     • mid-swing it re-aims at the latest prediction (speed changes land correctly);
     • when the body has been still for 0.25 s and the feet are apart, ONE settle step brings them under the hips (how
       people stop: "the other foot comes beside it", animation-physics 03 Part A);
     • optional `ground(x)` for hills and steps: the planted foot sits ON the ground at its own x.
   Output per foot: world x/y, lift, planted flag, toe pitch, plus `fwd` relative to the hips in the facing direction (the
   same shape Person.tsx's walk uses: stride.footL/footR {fwd, lift, pitch, planted}) and a hip bob.
   See the proposed `life.feet` patch for Person.tsx in docs/research/2026-12-18_UPGRADE/03_SECONDARY_PHYSICS.md. */
import {clamp, smoother} from './SimCore';

export type FootState = {x: number; y: number; lift: number; planted: boolean; pitch: number; fwd: number};
export type FootLockOut = {l: FootState; r: FootState; hipBob: number; dir: 1 | -1; speed: number; stepping: boolean};

export type FootLockSpec = {
  key: string; t: number; t0?: number; fps?: number;
  /** world x of the hips over time (screen px) — ANY easing, stops, starts, back-steps */
  rootX: (t: number) => number;
  /** world y of the floor under the hips (constant for flat ground) */
  groundY: number;
  /** optional uneven ground: world y of the floor at x (hill path, steps) — overrides groundY for the feet */
  ground?: (x: number) => number;
  scale?: number;            // the figure's screen scale (rig units → px); default 1
  swingTime?: number;        // seconds per swing (default 0.36; elder 0.45; holy 0.42; run 0.25)
  liftH?: number;            // swing apex in rig units (default 12; elder 6; stairs 30)
  minTrigger?: number;       // smallest hip–foot gap that triggers a step, rig units (default 16: tiny shifts don't step)
  maxLead?: number;          // longest landing lead ahead of the hips, rig units (default 70)
  facing?: (t: number) => 1 | -1;   // optional explicit facing; default = direction of travel (with hysteresis)
  stanceHalf?: number;       // side view: 0 (feet on one line); a 3/4 view can spread them in depth via the caller
};

type FS = {x: number; planted: boolean; s0: number; from: number; to: number; dur: number};
type Snap = {l: FS; r: FS; dir: 1 | -1; still: number; last: number};
type Sim = {frame: number; st: Snap; frames: Snap[]};
const CACHE = new Map<string, Sim>();
const clone = (s: Snap): Snap => ({l: {...s.l}, r: {...s.r}, dir: s.dir, still: s.still, last: s.last});

function advance(st: Snap, o: FootLockSpec, tt: number, dt: number) {
  const sc = o.scale ?? 1;
  const hip = o.rootX(tt), v = (o.rootX(tt + dt * 0.5) - o.rootX(tt - dt * 0.5)) / dt;
  const sp = Math.abs(v);
  if (o.facing) st.dir = o.facing(tt);
  else if (sp > 20 * sc) st.dir = v > 0 ? 1 : -1;                     // hysteresis: keep facing while nearly still
  st.still = sp < 6 * sc ? st.still + dt : 0;
  const swingT = o.swingTime ?? 0.36;
  const lead = (dur: number) => Math.sign(v) * Math.min((o.maxLead ?? 70) * sc, 0.8 * sp * dur);
  // 1. swinging feet: re-aim, advance, land
  for (const f of [st.l, st.r]) {
    if (f.planted) continue;
    const u = (tt - f.s0) / f.dur;
    const remaining = Math.max(0, f.dur - (tt - f.s0));
    const aim = hip + v * remaining + lead(f.dur);
    f.to = f.to + (aim - f.to) * 0.25;                                // re-aim smoothly mid-swing
    if (u >= 1) { f.planted = true; f.x = f.to; st.last = tt; }
    else f.x = f.from + (f.to - f.from) * smoother(u);
  }
  // 2. both planted → maybe start a step (only one foot in the air at a time: a walk, never a hop)
  if (st.l.planted && st.r.planted && tt - st.last > 0.06) {
    const trig = Math.max((o.minTrigger ?? 16) * sc, 0.8 * sp * swingT);
    const gapL = hip - st.l.x, gapR = hip - st.r.x;
    // the foot farther BEHIND the direction of travel goes first; when still, the farther one from the hips
    const pick = (Math.abs(gapL) * (Math.sign(gapL) === Math.sign(v) || sp < 1 ? 1 : 0.4)) >= (Math.abs(gapR) * (Math.sign(gapR) === Math.sign(v) || sp < 1 ? 1 : 0.4)) ? st.l : st.r;
    const gap = Math.abs(hip - pick.x);
    const settle = st.still > 0.25 && Math.abs(st.l.x - st.r.x) > 8 * sc;   // feet apart after stopping → bring them together
    if (gap > trig || settle) {
      const dur = settle ? swingT * 1.1 : swingT;
      pick.planted = false; pick.s0 = tt; pick.from = pick.x; pick.dur = dur;
      pick.to = settle ? hip : hip + v * dur + lead(dur);
    }
  }
}

/** The feet at time t. Deterministic: simulated frame by frame from t0 and cached per key (any render order). */
export function footLock(o: FootLockSpec): FootLockOut {
  const fps = o.fps ?? 30, t0 = o.t0 ?? 0, sub = 4, sc = o.scale ?? 1;
  let s = CACHE.get(o.key);
  if (!s) {
    const h0 = o.rootX(t0);
    const st: Snap = {l: {x: h0, planted: true, s0: t0, from: h0, to: h0, dur: 1}, r: {x: h0, planted: true, s0: t0, from: h0, to: h0, dur: 1},
      dir: o.facing ? o.facing(t0) : 1, still: 1, last: t0 - 1};
    s = {frame: 0, st, frames: [clone(st)]};
    CACHE.set(o.key, s);
    if (CACHE.size > 128) { const k = CACHE.keys().next().value; if (k !== undefined && k !== o.key) CACHE.delete(k); }
  }
  const target = Math.max(0, Math.round((o.t - t0) * fps));
  while (s.frame < target) {
    const f = s.frame + 1;
    for (let k = 1; k <= sub; k++) advance(s.st, o, t0 + (f - 1 + k / sub) / fps, 1 / (fps * sub));
    s.frame = f; s.frames[f] = clone(s.st);
  }
  const S = s.frames[target] ?? s.st;
  const tt = t0 + target / fps;
  const hip = o.rootX(tt);
  const liftH = (o.liftH ?? 12) * sc;
  const out = (f: FS): FootState => {
    const u = f.planted ? 1 : clamp((tt - f.s0) / f.dur);
    const lift = f.planted ? 0 : Math.sin(Math.PI * u) * liftH * Math.min(1, Math.abs(f.to - f.from) / (20 * sc) + 0.3);
    const gy = o.ground ? o.ground(f.x) : o.groundY;
    // toe pitch: toe-off tilt early in the swing, heel-first late (animation-physics 03: heel → flat → toe)
    const pitch = f.planted ? 0 : u < 0.3 ? 18 * (1 - u / 0.3) : u > 0.8 ? -12 * ((u - 0.8) / 0.2) : 0;
    return {x: f.x, y: gy - lift, lift: lift / sc, planted: f.planted, pitch, fwd: ((f.x - hip) * S.dir) / sc};
  };
  const swinging = !S.l.planted ? S.l : !S.r.planted ? S.r : null;
  const uS = swinging ? clamp((tt - swinging.s0) / swinging.dur) : 0;
  const hipBob = swinging ? -7 * Math.sin(Math.PI * uS) * Math.min(1, Math.abs(swinging.to - swinging.from) / (30 * sc)) : 0;
  const v = (o.rootX(tt + 0.5 / fps) - o.rootX(tt - 0.5 / fps)) * fps;
  return {l: out(S.l), r: out(S.r), hipBob, dir: S.dir, speed: v / sc, stepping: !!swinging};
}

/** QA: how much does an EXISTING walk skate? Give the hips' world x, the stride function you use (e.g. plantedStride with the
 *  same speed) and the scale; returns the worst planted-foot slide in px per frame over [t0, t1] and when it happens.
 *  ≤ 0.5 px/frame is invisible; > 2 px/frame reads as skating (the Wise Men S5 case: an eased travel over a constant stride). */
export function measureSkate(o: {t0: number; t1: number; fps?: number; rootX: (t: number) => number; scale: number; dir: 1 | -1;
  stride: (t: number) => {footL: {fwd: number; planted: boolean}; footR: {fwd: number; planted: boolean}}}) {
  const fps = o.fps ?? 30;
  let worst = 0, at = o.t0;
  const wx = (t: number, k: 'footL' | 'footR') => o.rootX(t) + o.dir * o.stride(t)[k].fwd * o.scale;
  for (let t = o.t0; t < o.t1; t += 1 / fps) {
    for (const k of ['footL', 'footR'] as const) {
      const a = o.stride(t)[k], b = o.stride(t + 1 / fps)[k];
      if (!a.planted || !b.planted) continue;
      const slide = Math.abs(wx(t + 1 / fps, k) - wx(t, k));
      if (slide > worst) { worst = slide; at = t; }
    }
  }
  return {worstPxPerFrame: worst, at, verdict: worst <= 0.5 ? 'OK' : worst <= 2 ? 'WARN (visible on a big figure)' : 'FAIL (skating)'};
}
