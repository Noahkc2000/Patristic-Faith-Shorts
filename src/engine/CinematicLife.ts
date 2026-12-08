/* CINEMATIC LIFE — the pure maths behind <SceneWrapper> and <CharacterRig> (owner 2026-12-08, "Cinematic Animation & Polish
   Standards", skill `.claude/skills/apostolic-shorts/SKILL.md` → "## Cinematic Animation & Polish Standards").
   Every function is a pure, seeded function of time: the same frame always renders the same (no Math.random, no state).

   Plain words:
   • handheld()      — a real camera operator's tiny drift: ±12 px / ±0.23° in 2D (= ±0.03 units / ±0.004 rad in 3D).
   • blinkAt()       — blinks every 2.5–5 s (different per character); slow 8-frame blinks in sorrow / exhaustion; a rapid 3-frame
                       DOUBLE blink right after a shock or realisation.
   • dartAt()        — the eyes never sit still for more than 1.5 s: a tiny 2–3 frame flick to a new spot.
   • weightAt()      — every 4–6 s the weight moves to the other foot (a small hip shift + lean, on a soft spring).
   • lagOf()         — follow-through: robes, beards, veils trail the body by 3–5 frames on a spring (stiffness 120, damping 14).
   • focusAt()/blurForPlane() — rack focus: the focal plane slides between foreground / characters / background over 12–18 frames.
   • silenceAt()     — the Silence Rule: music + ambience drop out for 0.4–0.7 s right BEFORE a pivotal line.
   • footPlantTimes()— the exact moments a walking rig's heels touch down (for footstep sounds). */
import {filmBezier} from '../components/Cam';
import {noise1, rnd} from '../fx/noise';

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { const k = clamp01(x); return k * k * (3 - 2 * k); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/* ------------------------------------------------ 1. camera ------------------------------------------------ */
/** Handheld micro-drift (layered low-frequency noise). 2D: px + degrees for a 1080×1920 frame. amp 0 = locked-off shot. */
export function handheld(t: number, seed: string | number = 'cam', amp = 1) {
  const n = (k: string, f: number) => noise1(t * f, `${seed}${k}`);
  const dx = (n('x1', 0.31) * 0.65 + n('x2', 0.83) * 0.35) * 12 * amp;
  const dy = (n('y1', 0.27) * 0.65 + n('y2', 0.71) * 0.35) * 12 * amp;
  const rot = (n('r1', 0.22) * 0.7 + n('r2', 0.6) * 0.3) * 0.229 * amp;   // 0.004 rad = 0.229°
  return {dx, dy, rot};
}
/** The same drift for a Three.js camera: position offset in scene units (±0.03) and rotation offset in radians (±0.004). */
export function handheld3(t: number, seed: string | number = 'cam3', amp = 1) {
  const n = (k: string, f: number) => noise1(t * f, `${seed}${k}`) * 0.65 + noise1(t * f * 2.7, `${seed}${k}b`) * 0.35;
  return {
    pos: [n('x', 0.31) * 0.03 * amp, n('y', 0.27) * 0.03 * amp, n('z', 0.19) * 0.015 * amp] as [number, number, number],
    rot: [n('p', 0.24) * 0.004 * amp, n('w', 0.21) * 0.004 * amp, n('r', 0.17) * 0.004 * amp] as [number, number, number],
  };
}
/** How much bigger to draw the frame so the drift never shows an edge. */
export const driftCover = (amp = 1) => 1 + (24 * amp) / 1080 + Math.sin((0.229 * amp * Math.PI) / 180) * (1920 / 1080) * 1.1;

/** Rack focus: keys [time s, plane] with plane 0 = foreground, 1 = characters (default), 2 = background.
 *  Each change slides over `frames` (12–18; default 15) with the film curve. */
export function focusAt(t: number, keys: [number, number][] | undefined, fps = 30, frames = 15): number {
  if (!keys || !keys.length) return 1;
  const ks = [...keys].sort((a, b) => a[0] - b[0]);
  let v = ks[0][1];
  for (let i = 1; i < ks.length; i++) {
    const u = (t - ks[i][0]) / (frames / fps);
    if (u <= 0) break;
    v = lerp(ks[i - 1][1], ks[i][1], filmBezier(clamp01(u)));
  }
  return v;
}
/** CSS-px blur for something on `plane` when the focus is on `focus`: 4.5 px per plane of distance, capped at 6 px
 *  (foreground framing pieces sit at 3–6 px while the characters are sharp). */
export const blurForPlane = (plane: number, focus: number) => {
  const d = Math.abs(plane - focus);
  return d < 0.04 ? 0 : Math.min(6, d * 4.5);
};

/* ------------------------------------------------ 2. eyes ------------------------------------------------ */
export type BlinkOpts = {
  fps?: number; min?: number; max?: number;
  /** returns true when the character is sad / exhausted at that time → slow 8-frame blink */
  slowAt?: (t: number) => boolean;
  /** times (s) of shocks / sudden realisations → a rapid 3-frame double blink right after */
  shocks?: number[];
};
/** Eyelid closure 0 (open) … 1 (shut). Normal blink = 5 frames (2 close, 3 open). */
export function blinkAt(t: number, seed: string | number = 0, o: BlinkOpts = {}): number {
  const fps = o.fps ?? 30;
  const shape = (dt: number, close: number, hold: number, open: number) => {
    const c = close / fps, h = hold / fps, op = open / fps;
    if (dt < 0 || dt > c + h + op) return 0;
    if (dt < c) return smooth(dt / c);
    if (dt < c + h) return 1;
    return 1 - smooth((dt - c - h) / op);
  };
  let v = 0;
  for (const s of o.shocks ?? []) {                       // 3-frame double blink: frames +1..+3 and +5..+7 after the shock word
    const s0 = Math.round(s * fps + 1) / fps;
    v = Math.max(v, shape(t - s0, 1, 1, 1), shape(t - s0 - 4 / fps, 1, 1, 1));
  }
  const snap = (x: number) => Math.round(x * fps) / fps;
  let tb = snap(rnd(`${seed}-blk0`) * 2.2), i = 0;
  while (tb <= t + 0.5 && i < 4000) {
    const slow = o.slowAt?.(tb) ?? false;
    v = Math.max(v, slow ? shape(t - tb, 4, 0, 4) : shape(t - tb, 2, 0, 3));
    tb = snap(tb + lerp(o.min ?? 2.5, o.max ?? 5, rnd(`${seed}-blk${++i}`)));
  }
  return v;
}

/** Eye micro-darts: a new gaze spot every 0.6–1.5 s (never frozen > 1.5 s), reached in 2–3 frames. Returns [dx, dy] in rig
 *  lookX/lookY units (small — they ride on top of where the character is meant to look). */
export function dartAt(t: number, seed: string | number = 0, o: {fps?: number; amp?: [number, number]} = {}): [number, number] {
  const fps = o.fps ?? 30, [ax, ay] = o.amp ?? [0.22, 0.12];
  let tPrev = -10, tCur = rnd(`${seed}-dt0`) * 0.9, i = 0;
  while (true) {
    const next = tCur + lerp(0.6, 1.5, rnd(`${seed}-dt${i + 1}`));
    if (next > t || i > 4000) break;
    tPrev = tCur; tCur = next; i++;
  }
  void tPrev;
  const spot = (k: number): [number, number] => k < 0 ? [0, 0] : [(rnd(`${seed}-dx${k}`) - 0.5) * 2 * ax, (rnd(`${seed}-dy${k}`) - 0.5) * 2 * ay];
  if (t < tCur) return spot(-1);
  const frames = 2 + (rnd(`${seed}-df${i}`) > 0.5 ? 1 : 0);   // 2 or 3 frames
  const k = smooth((t - tCur) / (frames / fps));
  const a = spot(i - 1), b = spot(i);
  return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
}

/* ------------------------------------------------ 3. body ------------------------------------------------ */
/** Spring step response (mass 1): fraction travelled tau seconds after a change (may overshoot slightly). */
function springStep(tau: number, k: number, c: number): number {
  if (tau <= 0) return 0;
  const w = Math.sqrt(k), z = c / (2 * w);
  if (z >= 1) return 1 - Math.exp(-w * tau) * (1 + w * tau);
  const wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * tau) * (Math.cos(wd * tau) + (z / Math.sqrt(1 - z * z)) * Math.sin(wd * tau));
}
/** Weight shift every 4–6 s: the hips move to the other foot. Returns {x (rig units, ±5), rot (degrees about the feet, ±0.7)}. */
export function weightAt(t: number, seed: string | number = 0, amp = 1) {
  let side = rnd(`${seed}-ws0`) > 0.5 ? 1 : -1, prev = side, tb = rnd(`${seed}-wsT`) * 3, i = 0;
  let since = 99;
  while (tb <= t && i < 2000) {
    prev = side; side = -side; since = t - tb;
    tb += lerp(4, 6, rnd(`${seed}-ws${++i}`));
  }
  const k = since === 99 ? 1 : springStep(since, 40, 9);   // soft, ~0.6 s settle with a little give
  const s = lerp(prev, side, k);
  return {x: s * 5 * amp, rot: s * 0.7 * amp};
}

/** Follow-through lag: how far a loose part (robe hem, beard, veil, hair) trails `driver` (a pure function of time, e.g. the
 *  body's lean in degrees) using a spring of stiffness 120 / damping 14 (mass 1) — simulated over the last 1.5 s so it is
 *  still a pure function of t. Returns (lagged − current): add it to the part's angle. */
export function lagOf(t: number, driver: (t: number) => number, o: {fps?: number; stiffness?: number; damping?: number; window?: number; gain?: number} = {}): number {
  const fps = o.fps ?? 30, k = o.stiffness ?? 120, c = o.damping ?? 14, win = o.window ?? 1.5;
  const n = Math.round(win * fps), sub = 4, dt = 1 / fps / sub;
  let x = driver(t - win), v = 0;
  let dPrev = x;
  for (let f = 1; f <= n; f++) {
    const dNext = driver(t - win + f / fps);
    for (let s = 1; s <= sub; s++) {
      const d = lerp(dPrev, dNext, s / sub);
      const a = k * (d - x) - c * v;
      v += a * dt; x += v * dt;
    }
    dPrev = dNext;
  }
  return (x - driver(t)) * (o.gain ?? 1);
}

/** Contact shadow under the feet: shrinks, fades and softens as the feet leave the ground (lift in px). */
export function contactShadowFor(lift: number, o: {base?: number} = {}) {
  const h = Math.max(0, lift);
  const k = 1 / (1 + h / 90);
  return {scale: 0.55 + 0.45 * k, opacity: (o.base ?? 0.45) * (0.35 + 0.65 * k), blur: 3 + (1 - k) * 10};
}

/** Heel-strike times of a rig walking with <Person walking walkSpeed seed> (same maths as PhysicsEngine.plantedStride). */
export function footPlantTimes(t0: number, t1: number, o: {speed?: number; stepsPerSec?: number; seed?: number} = {}): number[] {
  const sps = o.stepsPerSec ?? 1.7, s0 = (o.seed ?? 0) * 0.137, out: number[] = [];
  // a heel lands whenever 2·ph is a whole number, ph = t·sps/2 + s0
  const kFirst = Math.ceil(2 * (t0 * sps / 2 + s0) - 1e-9);
  for (let k = kFirst; ; k++) {
    const t = (k / 2 - s0) * 2 / sps;
    if (t > t1) break;
    if (t >= t0) out.push(t);
  }
  return out;
}

/* ------------------------------------------------ 4. sound timing ------------------------------------------------ */
/** The Silence Rule: 0 inside the `len` seconds before each pivotal-line time (2-frame edges), else 1. */
export function silenceAt(t: number, pivots: number[] | undefined, len = 0.55, fps = 30): number {
  if (!pivots?.length) return 1;
  const e = 2 / fps;
  let g = 1;
  for (const p of pivots) {
    const a = p - len, b = p;
    if (t <= a - e || t >= b + e) continue;
    const k = t < a ? (a - t) / e : t > b ? (t - b) / e : 0;
    g = Math.min(g, clamp01(k));
  }
  return g;
}
