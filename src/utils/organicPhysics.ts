/* ORGANIC PHYSICS — fluid 2D motion helpers (owner, 2026-12-08: "Fluid Physics & Organic Movement Upgrade").
 *
 * An ADDITIVE module: it sits beside the existing systems and never replaces them —
 *   • src/characters/Person.tsx   — the character rig (its arm IK `ikLimited`, idle breathing, blinks stay as they are)
 *   • src/engine/FacialActingController.tsx — word-keyed face/body acting springs
 *   • src/engine/PhysicsEngine.ts — gravity, bounce, waves, wind, gaits, impact squash, shake, rigid bodies
 * Use these helpers for every NEW movement in a scene: pose changes, body moves, props, legs, hand paths, camera nudges.
 *
 * Every function is PURE and FRAME-ACCURATE: pass the time in seconds (frame / fps) and the same frame always gives the
 * same result (Remotion renders frames out of order, in parallel). No Math.random(), no state between frames — springs are
 * solved in closed form, so a spring released at t0 is exact at any later frame.
 *
 * REVERENCE (Christian channel, CLAUDE.md §5/§11 — these WIN over the module's defaults):
 *   • NO squash/stretch on holy figures (Christ, the Theotokos, saints, angels): pass `holy: true` → deformation is 0.
 *   • Holy movement is slow and dignified: use SPRINGS.holy (critically damped, no wobble) for their poses.
 */
import {random} from 'remotion';

export type Vec2 = [number, number];
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const DEG = Math.PI / 180;

/* ====================================== 1. SPRINGS (no linear motion) ====================================== */
export type SpringCfg = {mass?: number; stiffness?: number; damping?: number};
/** Tuned presets. ζ (damping ratio) = damping / (2·√(stiffness·mass)): < 1 overshoots, 1 = no overshoot. */
export const SPRINGS = {
  snap: {mass: 0.6, stiffness: 180, damping: 14},      // ζ≈0.68 — quick out of a pose, small overshoot, soft settle
  settle: {mass: 1, stiffness: 120, damping: 14},      // ζ≈0.64 — body / torso weight landing on a pose
  pendulum: {mass: 1, stiffness: 90, damping: 7},      // ζ≈0.37 — hands, hair, sleeves, hems swinging to rest
  face: {mass: 0.5, stiffness: 220, damping: 16},      // = FacialActingController FACE_SPRING
  holy: {mass: 1, stiffness: 70, damping: 17},         // ζ≈1.02 — slow, dignified, no wobble (holy figures)
  heavy: {mass: 3, stiffness: 120, damping: 38},       // ζ≈1.0 — tablets, crosses, temple blocks
} as const satisfies Record<string, SpringCfg>;

const zetaOf = (c: SpringCfg) => (c.damping ?? 12) / (2 * Math.sqrt((c.stiffness ?? 100) * (c.mass ?? 1)));
/** Fraction of the way from the old value to the new one, `tau` seconds after release (0 → 1, may overshoot above 1). */
export function springProgress(tau: number, cfg: SpringCfg = SPRINGS.snap): number {
  if (tau <= 0) return 0;
  const m = cfg.mass ?? 1, k = cfg.stiffness ?? 100;
  const w = Math.sqrt(k / m), z = zetaOf(cfg);
  if (z >= 1) {   // critically / over-damped: no overshoot
    if (z === 1) return 1 - Math.exp(-w * tau) * (1 + w * tau);
    const r = Math.sqrt(z * z - 1), a = -w * (z - r), b = -w * (z + r);
    return 1 - (b * Math.exp(a * tau) - a * Math.exp(b * tau)) / (b - a);
  }
  const wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * tau) * (Math.cos(wd * tau) + ((z * w) / wd) * Math.sin(wd * tau));
}
/** Spring displacement after an initial VELOCITY v0 (px/s) with no target change (impulse response): momentum carried into a
 *  stop — starts at 0 with slope v0, swings out and settles back to 0. */
export function springImpulse(tau: number, v0: number, cfg: SpringCfg = SPRINGS.settle): number {
  if (tau <= 0) return 0;
  const w = Math.sqrt((cfg.stiffness ?? 100) / (cfg.mass ?? 1)), z = zetaOf(cfg);
  if (z >= 1) return v0 * tau * Math.exp(-w * tau);
  const wd = w * Math.sqrt(1 - z * z);
  return (v0 * Math.exp(-z * w * tau) * Math.sin(wd * tau)) / wd;
}
/** One spring move: `from` → `to`, released at t0. */
export const springTo = (t: number, t0: number, from: number, to: number, cfg: SpringCfg = SPRINGS.snap) =>
  from + (to - from) * springProgress(t - t0, cfg);

/** A chain of targets `[[time, value], …]` driven by ONE spring (exact superposition: each new target is released while the
 *  previous move may still be overshooting, so poses blend naturally instead of restarting). Use for any keyed number:
 *  angles, x/y, scale, lean, a prop's lid. `delay` (s) shifts the whole chain later (the follow-through cascade). */
export function keyedSpring(t: number, keys: [number, number][], cfg: SpringCfg = SPRINGS.snap, delay = 0): number {
  if (!keys.length) return 0;
  let v = keys[0][1];
  for (let i = 1; i < keys.length; i++) v += (keys[i][1] - keys[i - 1][1]) * springProgress(t - keys[i][0] - delay, cfg);
  return v;
}
/** Same for 2D points. */
export const keyedSpring2 = (t: number, keys: [number, Vec2][], cfg: SpringCfg = SPRINGS.snap, delay = 0): Vec2 => [
  keyedSpring(t, keys.map(([k, p]) => [k, p[0]]), cfg, delay),
  keyedSpring(t, keys.map(([k, p]) => [k, p[1]]), cfg, delay),
];

/* ====================================== 2. ASYMMETRIC POSE CHANGE (anticipation → snap → settle) ====================================== */
/** A pose change that lands ON `tHit` (the spoken word): a small counter-move the opposite way over `anticipFrames`
 *  (default 4) ending exactly at tHit, then an explosive spring out (SPRINGS.snap: fast acceleration) with an overshoot and
 *  a soft, lingering settle. `anticip` = size of the counter-move as a fraction of the change (0.1–0.2 reads well). */
export function anticipate(t: number, tHit: number, from: number, to: number, o: {anticip?: number; anticipFrames?: number; fps?: number; cfg?: SpringCfg} = {}): number {
  const fps = o.fps ?? 30, n = o.anticipFrames ?? 4, a = o.anticip ?? 0.14;
  const t0 = tHit - n / fps;
  if (t <= t0) return from;
  const back = from - (to - from) * a;
  if (t < tHit) { const u = (t - t0) / (tHit - t0); return lerp(from, back, Math.sin((u * Math.PI) / 2)); }   // ease-out into the wind-up
  return springTo(t, tHit, back, to, o.cfg ?? SPRINGS.snap);
}
/** Keyed version: `[[tHit, value], …]` — every change gets its own anticipation, released at its word. */
export function anticipateKeys(t: number, keys: [number, number][], o: Parameters<typeof anticipate>[4] = {}): number {
  if (!keys.length) return 0;
  let v = keys[0][1];
  for (let i = 1; i < keys.length; i++) v += anticipate(t, keys[i][0], 0, keys[i][1] - keys[i - 1][1], o);
  return v;
}

/* ====================================== 3. FOLLOW-THROUGH CASCADE (never all parts on one frame) ====================================== */
/** Frame delays down the body hierarchy: pelvis leads, torso +2, head +3, arms +4, hair/cloth/accessories +5. */
export const CASCADE = {pelvis: 0, torso: 2, head: 3, arms: 4, hands: 4, hair: 5, cloth: 5, prop: 5} as const;
export type BodyPart = keyof typeof CASCADE;
/** Springs per part: the farther down the chain, the looser (more overshoot) — so a stop ripples outward and settles. */
export const CASCADE_SPRING: Record<BodyPart, SpringCfg> = {
  pelvis: SPRINGS.settle, torso: {mass: 1, stiffness: 130, damping: 13}, head: {mass: 0.8, stiffness: 140, damping: 11},
  arms: {mass: 1, stiffness: 110, damping: 10}, hands: {mass: 0.7, stiffness: 120, damping: 9}, hair: SPRINGS.pendulum,
  cloth: SPRINGS.pendulum, prop: {mass: 1, stiffness: 100, damping: 9},
};
/** One keyed channel (e.g. a lean angle) evaluated for a body part: same keys, delayed + spring-loosened by the part. */
export function cascade(t: number, keys: [number, number][], part: BodyPart, o: {fps?: number; holy?: boolean; scale?: number} = {}): number {
  const fps = o.fps ?? 30, cfg = o.holy ? SPRINGS.holy : CASCADE_SPRING[part];
  return keyedSpring(t, keys.map(([k, v]) => [k, v * (o.scale ?? 1)] as [number, number]), cfg, CASCADE[part] / fps);
}
/** Convenience: the whole body's response to one keyed motion (e.g. a lean or a turn), each part lagging its parent.
 *  Typical use: rotate the torso group by `.torso`, the head group by `.head - .torso` (relative), sleeves by `.arms`… */
export const cascadeAll = (t: number, keys: [number, number][], o: {fps?: number; holy?: boolean} = {}) =>
  Object.fromEntries((Object.keys(CASCADE) as BodyPart[]).map((p) => [p, cascade(t, keys, p, o)])) as Record<BodyPart, number>;
/** Drag on a trailing element (hair tip, sleeve, hem, a held lamp): it swings OPPOSITE to its parent's angular velocity,
 *  then springs back — pass the parent's angle function. Returns degrees to add to the element. */
export function dragLag(t: number, parentAngle: (t: number) => number, o: {lagFrames?: number; gain?: number; fps?: number; max?: number} = {}): number {
  const fps = o.fps ?? 30, lag = (o.lagFrames ?? 4) / fps, dt = 1 / fps;
  const vel = (parentAngle(t - lag) - parentAngle(t - lag - dt)) / dt;   // deg/s, a few frames ago
  return clamp(-vel * (o.gain ?? 0.06), -(o.max ?? 14), o.max ?? 14);
}

/* ====================================== 4. SQUASH & STRETCH (volume kept, feet anchored) ====================================== */
export type Squash = {sx: number; sy: number; origin: string; transform: string};
const sq = (sx: number, sy: number): Squash => ({sx, sy, origin: 'bottom center', transform: `scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`});
/** Stretch along the direction of travel from velocity (px/s): rising fast → tall/thin (up to sy 1.08 / sx 0.93).
 *  Volume preserved (sx = 1/sy). `holy` → no deformation. Apply with transformOrigin "bottom center" (feet stay planted). */
export function velocityStretch(vy: number, o: {k?: number; maxStretch?: number; holy?: boolean} = {}): Squash {
  if (o.holy) return sq(1, 1);
  const s = 1 + clamp(Math.abs(vy) * (o.k ?? 0.00008), 0, (o.maxStretch ?? 1.08) - 1);
  return sq(1 / s, s);
}
/** Landing / sudden stop: squash to sy 0.90 / sx 1.11 over 3–4 frames, then a damped spring back to (1, 1). */
export function landingSquash(tSince: number, o: {amount?: number; frames?: number; fps?: number; holy?: boolean} = {}): Squash {
  if (o.holy || tSince < 0) return sq(1, 1);
  const fps = o.fps ?? 30, n = o.frames ?? 3, f = tSince * fps, amt = o.amount ?? 0.1;
  const env = f < n ? Math.sin(((f / n) * Math.PI) / 2) : 1 - springProgress((f - n) / fps, SPRINGS.pendulum);
  const sy = 1 - amt * env;
  return sq(1 / sy, sy);
}
/** Velocity of any position function by finite difference (px/s) — feed it to velocityStretch / leanFromAccel. */
export const velocityOf = (fn: (t: number) => number, t: number, fps = 30) => (fn(t + 0.5 / fps) - fn(t - 0.5 / fps)) * fps;
export const accelOf = (fn: (t: number) => number, t: number, fps = 30) => (velocityOf(fn, t + 0.5 / fps, fps) - velocityOf(fn, t - 0.5 / fps, fps)) * fps;
/** Combine squashes (e.g. stretch while rising × squash on landing). */
export const combineSquash = (...s: Squash[]) => s.reduce((a, b) => sq(a.sx * b.sx, a.sy * b.sy), sq(1, 1));
/** SVG transform that scales about the ground contact point (x, groundY) — use on an SVG <g> (no CSS origin there). */
export const squashAbout = (s: Squash, x: number, groundY: number) => `translate(${x} ${groundY}) scale(${s.sx.toFixed(4)} ${s.sy.toFixed(4)}) translate(${-x} ${-groundY})`;

/* ====================================== 5. MICRO-IDLE + BLINKS (zero frozen frames) ====================================== */
/** Seeded multi-sine (never a plain metronome): breath 0.25–0.35 Hz, a slower sway, a small head drift. */
export function microIdle(t: number, seed: string | number = 0, o: {amp?: number} = {}) {
  const r = (k: string) => random(`${seed}-${k}`);
  const a = o.amp ?? 1;
  const hz = 0.25 + 0.1 * r('hz');                                   // 0.25–0.35 Hz breathing
  const ph = r('ph') * Math.PI * 2;
  const breath = Math.sin(2 * Math.PI * hz * t + ph);               // −1..1 (inhale > 0)
  const sway = Math.sin(2 * Math.PI * 0.11 * t + ph * 1.7) * 0.7 + Math.sin(2 * Math.PI * 0.047 * t + ph * 0.3) * 0.3;
  const drift = Math.sin(2 * Math.PI * 0.17 * t + ph * 2.3) * 0.6 + Math.sin(2 * Math.PI * 0.071 * t + ph) * 0.4;
  return {
    breath,
    chestScale: 1 + 0.012 * a * (breath * 0.5 + 0.5),               // torso 1.0 → 1.012 (rig §5: ~1.015)
    shoulderY: -2.2 * a * (breath * 0.5 + 0.5),                     // px up on the inhale
    swayDeg: 1.2 * a * sway,                                        // 1–2° whole-body weight sway (from the feet)
    headTiltDeg: 1.6 * a * drift,                                   // 1–2° head tilt
    weightX: 3 * a * sway,                                          // px pelvis shift between the feet
    wristDeg: 2.5 * a * Math.sin(2 * Math.PI * 0.23 * t + ph * 3.1), // asynchronous hand micro-sway
  };
}
/** Eyelid closure 0 (open) … 1 (shut): a fast 3-frame close + 4-frame open, every 2.5–4.5 s (seeded, never in sync between
 *  characters), occasional double blinks, plus an involuntary blink at each time in `turns` (rapid head turns, a shock). */
export function blink(t: number, seed: string | number = 0, o: {fps?: number; min?: number; max?: number; turns?: number[]} = {}): number {
  const fps = o.fps ?? 30, close = 3 / fps, open = 4 / fps, dur = close + open;
  const shape = (dt: number) => (dt < 0 || dt > dur ? 0 : dt < close ? dt / close : 1 - (dt - close) / open);
  let v = 0;
  for (const tt of o.turns ?? []) v = Math.max(v, shape(t - (Math.round(tt * fps) - 1) / fps));
  // walk the seeded blink schedule up to t (cheap: a 60 s video has ~20 blinks)
  const snap = (x: number) => Math.round(x * fps) / fps;   // blinks start on a frame, so the lid is fully shut on frame 3
  let tb = snap(random(`${seed}-b0`) * 2), i = 0;
  while (tb <= t + dur && i < 2000) {
    v = Math.max(v, shape(t - tb));
    if (random(`${seed}-d${i}`) < 0.15) v = Math.max(v, shape(t - tb - dur - 2 / fps));   // double blink
    tb = snap(tb + lerp(o.min ?? 2.5, o.max ?? 4.5, random(`${seed}-b${++i}`)));
  }
  return v;
}

/* ====================================== 6. 2-BONE IK (arms, legs, tails, props) ====================================== */
export type IKResult = {root: Vec2; mid: Vec2; end: Vec2; a1: number; a2: number; bendDeg: number; reached: boolean};
/** Two-bone IK from `root` (shoulder / hip) to `target` (hand / foot) with bone lengths l1, l2.
 *  • pole: the direction the middle joint should point (elbow DOWN-and-back: [side*0.25, 1]; knee FORWARD: [facing, 0.1]).
 *  • soft reach: near full extension the reach eases in (no snap/pop when the target goes out of range).
 *  • bend limits: the middle joint never folds past `maxBendDeg` (default 145°) and never bends backwards.
 *  The existing rig's arms keep using Person.tsx `ikLimited` (with its 60° shoulder limit); use this for legs, new rigs,
 *  props, animals, and any hand/foot that must reach a moving target. Angles in degrees (a1 = upper bone, a2 = lower bone). */
export function solveIK2(root: Vec2, target: Vec2, l1: number, l2: number, o: {pole?: Vec2; maxBendDeg?: number; soft?: number} = {}): IKResult {
  const dx = target[0] - root[0], dy = target[1] - root[1];
  const d = Math.hypot(dx, dy) || 1e-6;
  const ux = dx / d, uy = dy / d;
  const maxD = l1 + l2, soft = (o.soft ?? 0.06) * maxD;
  const minBend = Math.cos(clamp((o.maxBendDeg ?? 145) * DEG, 0, Math.PI));
  const minD = Math.sqrt(Math.max(1e-6, l1 * l1 + l2 * l2 + 2 * l1 * l2 * minBend));   // fold limit
  // soft-IK: past (maxD − soft) the reach approaches maxD exponentially instead of hitting a wall
  let dc = d;
  if (d > maxD - soft) dc = maxD - soft + soft * (1 - Math.exp(-(d - (maxD - soft)) / soft));
  dc = clamp(dc, Math.max(minD, Math.abs(l1 - l2) + 1e-3), maxD - 1e-4);
  const cosA = clamp((l1 * l1 + dc * dc - l2 * l2) / (2 * l1 * dc), -1, 1);
  const a = Math.acos(cosA);
  const cand = (s: number): Vec2 => {
    const c = Math.cos(s * a), sn = Math.sin(s * a);
    return [root[0] + l1 * (ux * c - uy * sn), root[1] + l1 * (ux * sn + uy * c)];
  };
  const pole = o.pole ?? [0, 1];
  const e1 = cand(1), e2 = cand(-1);
  const sc = (e: Vec2) => (e[0] - root[0]) * pole[0] + (e[1] - root[1]) * pole[1];
  const mid = sc(e1) >= sc(e2) ? e1 : e2;
  const end: Vec2 = [root[0] + ux * dc, root[1] + uy * dc];
  const a1 = Math.atan2(mid[1] - root[1], mid[0] - root[0]) / DEG;
  const a2 = Math.atan2(end[1] - mid[1], end[0] - mid[0]) / DEG;
  let bend = Math.abs(a2 - a1) % 360; if (bend > 180) bend = 360 - bend;
  return {root, mid, end, a1, a2, bendDeg: bend, reached: d <= maxD - soft * 0.5};
}

/* ====================================== 7. ARCS, NOT STRAIGHT LINES ====================================== */
/** A point on a curved path from p0 to p1 (quadratic Bézier bulging sideways by `bulge` × distance; + = to the left of
 *  travel, − = right; hands/heads ≈ 0.15–0.3, jumps use `jumpArc`). u is the eased progress 0..1. */
export function arcPoint(p0: Vec2, p1: Vec2, u: number, bulge = 0.2): Vec2 {
  const mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2;
  const dx = p1[0] - p0[0], dy = p1[1] - p0[1];
  const c: Vec2 = [mx - dy * bulge, my + dx * bulge];
  const v = 1 - u;
  return [v * v * p0[0] + 2 * v * u * c[0] + u * u * p1[0], v * v * p0[1] + 2 * v * u * c[1] + u * u * p1[1]];
}
/** Move along that arc between t0 and t1, driven by a spring (fast start, soft settle, slight overshoot past the end). */
export const arcMove = (t: number, t0: number, p0: Vec2, p1: Vec2, o: {bulge?: number; cfg?: SpringCfg} = {}): Vec2 =>
  arcPoint(p0, p1, springProgress(t - t0, o.cfg ?? SPRINGS.snap), o.bulge ?? 0.2);
/** A ballistic hop/jump: parabola of height h from p0 to p1 over `dur` seconds (real gravity shape), u clamped. */
export function jumpArc(t: number, t0: number, dur: number, p0: Vec2, p1: Vec2, h: number): {p: Vec2; vy: number; airborne: boolean} {
  const u = clamp((t - t0) / dur);
  const y = lerp(p0[1], p1[1], u) - 4 * h * u * (1 - u);
  const vy = ((p1[1] - p0[1]) - 4 * h * (1 - 2 * u)) / dur;
  return {p: [lerp(p0[0], p1[0], u), y], vy, airborne: u > 0 && u < 1};
}

/* ====================================== 8. WEIGHT, MOMENTUM, LOCOMOTION ====================================== */
/** Lean into acceleration, back on deceleration (degrees; + = forward in the facing direction). */
export const leanFromAccel = (accel: number, o: {k?: number; max?: number} = {}) => clamp(accel * (o.k ?? 0.012), -(o.max ?? 10), o.max ?? 10);
/** Walking weight transfer: the pelvis moves over the STANCE foot BEFORE the other foot lifts (phase lead `lead` of a step),
 *  dips at contact, rises at mid-stance. Returns px offsets + which foot is planted and each foot's lift 0..1. Pair the
 *  feet with solveIK2 (hip → planted foot target) so they stay glued to the ground. */
export function weightShift(t: number, o: {stepsPerSec?: number; sideShift?: number; bob?: number; lead?: number; seed?: number} = {}) {
  const sps = o.stepsPerSec ?? 1.8, lead = o.lead ?? 0.12;
  const ph = t * sps + (o.seed ?? 0);
  const pelvisX = (o.sideShift ?? 6) * Math.sin(Math.PI * (ph + lead));        // over the stance foot, a little early
  const pelvisY = -(o.bob ?? 5) * Math.abs(Math.sin(Math.PI * ph));            // 2 bobs per stride (rise at mid-stance)
  const step = Math.floor(ph), u = ph - step;
  const swing = (k: number) => (step % 2 === k ? Math.sin(Math.PI * clamp((u - 0.1) / 0.8)) : 0);
  return {pelvisX, pelvisY, plantedFoot: step % 2 === 0 ? 'r' : 'l', liftL: swing(0), liftR: swing(1)};
}
/** Start/stop momentum for travel: a position that accelerates from rest at t0, cruises at `speed` px/s and, at tStop,
 *  carries its momentum a little past the mark and springs back to rest there (no dead stop). */
export function travel(t: number, t0: number, x0: number, speed: number, o: {accelTime?: number; tStop?: number; cfg?: SpringCfg} = {}) {
  const ta = o.accelTime ?? 0.35;
  const dist = (tt: number) => (tt <= 0 ? 0 : tt < ta ? (speed * tt * tt) / (2 * ta) : speed * (tt - ta / 2));
  if (o.tStop === undefined || t <= o.tStop) return x0 + dist(t - t0);
  const xs = x0 + dist(o.tStop - t0);
  // momentum: the body arrives still moving at `speed`, carries past the mark and the spring rocks it back to rest
  return xs + springImpulse(t - o.tStop, speed, o.cfg ?? SPRINGS.settle);
}

/* ====================================== 9. PROP COUPLING (momentum transfer) ====================================== */
/** Nearby things react to an impact (a hand slammed on a table, a block landing): a damped micro-shake that falls off with
 *  distance from the impact point. Returns px offsets for the prop at `pos`. */
export function couplingShake(t: number, impacts: {at: number; pos: Vec2; amp?: number}[], pos: Vec2, o: {freq?: number; zeta?: number; radius?: number; seed?: string | number} = {}): Vec2 {
  let x = 0, y = 0;
  const R = o.radius ?? 260;
  for (const [i, im] of impacts.entries()) {
    const tau = t - im.at;
    if (tau < 0 || tau > 1.2) continue;
    const fall = Math.exp(-Math.hypot(pos[0] - im.pos[0], pos[1] - im.pos[1]) / R);
    const w = 2 * Math.PI * (o.freq ?? 9), z = o.zeta ?? 0.25;
    const env = Math.exp(-z * w * tau) * Math.sin(w * Math.sqrt(1 - z * z) * tau);
    const amp = (im.amp ?? 4) * fall;
    const dir = random(`${o.seed ?? 'cpl'}-${i}`) * Math.PI * 2;
    x += amp * env * Math.cos(dir) * 0.4;
    y += amp * env;           // mostly vertical: things hop on the surface
  }
  return [x, y];
}
/** Compression when weight lands on something soft (sitting on a cushion, kneeling on a mat, a foot on a sack): 0 → `amount`
 *  (fraction of height), with a spring overshoot, then holds while the weight stays (until tRelease, then springs back). */
export function compress(t: number, tLand: number, o: {amount?: number; tRelease?: number; cfg?: SpringCfg} = {}): number {
  const a = o.amount ?? 0.12, cfg = o.cfg ?? SPRINGS.settle;
  let v = a * springProgress(t - tLand, cfg);
  if (o.tRelease !== undefined) v -= a * springProgress(t - o.tRelease, cfg);
  return v;
}
