/* BIRDS, FISH AND SNAKES (Ultra T17, 2026-12-19; opt-in). Pure functions of time: no drawing here (see CreatureArt.tsx).

   Birds   a dove flies from perch to perch (crouch, jump, climb, level, glide in a V, brake, touch, fold); a dove WALKS
           with its head held still in space and then thrust forward, once a step; big birds SOAR in circles without flapping.
   Fish    a body wave that grows from nose to tail at the measured tail-beat rate; a school that turns as a wave from
           front to back; a heap of landed fish in which only a few move at once and all of them tire.
   Snakes  the S-crawl: every part of the body follows the path the head took, so it cannot slide sideways; sidewinding:
           the stretches of body that touch the sand stay still and leave separate slanted tracks; a threat POSTURE only.
   Numbers and sources: docs/research/ULTRA_2026-12/17_ANIMALS_RESEARCH.md sections 2.3-2.5, 5 and 6.
   Reverence rule: a snake is never shown striking a person; landed fish are never shown cut or bleeding. */
import {hash1, vnoise} from '../secondary/SimCore';
import {doveHeadBob, fishFlop, safeWingHz} from '../secondary/AnimalSecondary';

export type V2 = [number, number];
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (u: number) => { const x = clamp(u); return x * x * (3 - 2 * x); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const D = Math.PI / 180;

/* =========================================================== BIRDS =========================================================== */
export type BirdKind = 'dove' | 'whiteDove' | 'turtleDove' | 'raven' | 'eagle' | 'griffon';
export type BirdSpec = {
  kind: BirdKind; label: string; /** bill tip to tail tip, rig units (400 = 1 m) */ len: number; span: number;
  /** real wing beats a second in level flight and at take-off */ hz: number; takeoffHz: number;
  /** flight speed for a short hop, rig units a second */ hopSpeed: number; /** steps a second on the ground */ stepHz: number;
  tail: 'fan' | 'wedge' | 'short'; /** separate "finger" feathers at the wing tip (big soaring birds) */ fingers: number;
  /** body depth and head size as shares of the length */ depth: number; head: number; bill: number; hooked?: boolean;
  colours: {body: string; wing: string; tip: string; head: string; belly: string; bill: string; leg: string; eye: string; bar?: string; neck?: string; tailBand?: string};
};
export const BIRDS: Record<BirdKind, BirdSpec> = {
  dove: {kind: 'dove', label: 'rock dove', len: 128, span: 260, hz: 8, takeoffHz: 10, hopSpeed: 1500, stepHz: 2.6, tail: 'fan', fingers: 0, depth: 0.34, head: 0.115, bill: 0.07,
    colours: {body: '#8E99A8', wing: '#B9C1CC', tip: '#4A4F5A', head: '#6C7686', belly: '#9AA4B2', bill: '#3A3A40', leg: '#C4605E', eye: '#B4502C', bar: '#22242A', neck: '#5E7A70', tailBand: '#2A2C34'}},
  whiteDove: {kind: 'whiteDove', label: 'white dove', len: 128, span: 260, hz: 8, takeoffHz: 10, hopSpeed: 1500, stepHz: 2.6, tail: 'fan', fingers: 0, depth: 0.34, head: 0.115, bill: 0.07,
    colours: {body: '#F4F1EA', wing: '#FFFFFF', tip: '#DAD6CC', head: '#F7F5EF', belly: '#E9E5DC', bill: '#B88A7A', leg: '#C4605E', eye: '#2A2420'}},
  turtleDove: {kind: 'turtleDove', label: 'turtle dove', len: 108, span: 200, hz: 10, takeoffHz: 11, hopSpeed: 1500, stepHz: 3, tail: 'wedge', fingers: 0, depth: 0.31, head: 0.11, bill: 0.065,
    colours: {body: '#B9A08E', wing: '#B5764A', tip: '#4A3A30', head: '#A6A6AE', belly: '#D4B4AC', bill: '#3A3030', leg: '#B8564E', eye: '#C24A2C', bar: '#2A2420', neck: '#1E1C1C', tailBand: '#F2EEE6'}},
  raven: {kind: 'raven', label: 'brown-necked raven', len: 216, span: 480, hz: 3.3, takeoffHz: 4.2, hopSpeed: 1700, stepHz: 2.2, tail: 'wedge', fingers: 5, depth: 0.3, head: 0.12, bill: 0.13,
    colours: {body: '#1C1B1F', wing: '#25242A', tip: '#121116', head: '#3A2C24', belly: '#1A191D', bill: '#141316', leg: '#1A191C', eye: '#3A2A20'}},
  eagle: {kind: 'eagle', label: 'golden eagle', len: 340, span: 840, hz: 2.5, takeoffHz: 3, hopSpeed: 2000, stepHz: 1.6, tail: 'fan', fingers: 6, depth: 0.3, head: 0.1, bill: 0.085, hooked: true,
    colours: {body: '#4A3424', wing: '#55402E', tip: '#2A1E16', head: '#B08A4A', belly: '#44301F', bill: '#3A3A3A', leg: '#D8B040', eye: '#7A5A20'}},
  griffon: {kind: 'griffon', label: 'griffon vulture', len: 420, span: 1020, hz: 2.2, takeoffHz: 2.6, hopSpeed: 1800, stepHz: 1.4, tail: 'short', fingers: 7, depth: 0.3, head: 0.085, bill: 0.08, hooked: true,
    colours: {body: '#B49468', wing: '#A8875C', tip: '#2E261E', head: '#F0EADC', belly: '#C4A678', bill: '#6A6458', leg: '#8A8678', eye: '#3A2E20'}},
};

export type BirdPose = {
  x: number; y: number; facing: 1 | -1; /** body tilt, degrees nose-up (a perched dove sits at about 35) */ pitch: number;
  /** wing angle, degrees: + up over the back, - down past the chest; unused when folded */ wing: number;
  /** 0 = wings open .. 1 = folded on the back */ folded: number; /** 0 = full span .. 1 = wrist bent, tip trailing (the upstroke) */ tuck: number;
  /** wings swept forward to brake (0..1) */ fwd: number; tailFan: number; /** 0 = legs tucked away .. 1 = legs out */ legs: number; crouch: number;
  /** head shift along the body (rig units): the walking head-bob */ headDx: number; /** head turned toward (+) or away from (-) the camera, -1..1 */ headTurn: number;
  airborne: boolean; step?: string; feet?: {l: {x: number; lift: number}; r: {x: number; lift: number}};
};
/** One wing beat. The downstroke is the power stroke; on the upstroke the wrist bends and the wing is shorter. The rate is
 *  capped to what 30 frames a second can show (a real dove's 8 beats a second would flicker). */
export function flapAt(spec: BirdSpec, t: number, o: {hz?: number; seed?: number; amp?: number; down?: number} = {}) {
  const hz = safeWingHz(o.hz ?? spec.hz), A = o.amp ?? 50, df = o.down ?? 0.5, ph = ((((t + (o.seed ?? 0) * 0.137) * hz) % 1) + 1) % 1;
  if (ph < df) { const u = ph / df; return {wing: A * Math.cos(Math.PI * u), tuck: 0, bodyDy: -Math.sin(Math.PI * u), power: true, phase: ph}; }
  const u = (ph - df) / (1 - df);
  return {wing: -A * Math.cos(Math.PI * u), tuck: Math.sin(Math.PI * u) * 0.5, bodyDy: 0.5 * Math.sin(Math.PI * u), power: false, phase: ph};
}
const quickLook = (t: number, seed: number) => {
  // a bird turns its head in quick steps and holds: never a slow sweep
  const slot = 1.7, j = Math.floor(t / slot + hash1(seed * 3.3)), t0 = (j - hash1(seed * 3.3)) * slot, a = hash1(seed + j * 1.9) * 2 - 1, b = hash1(seed + (j - 1) * 1.9) * 2 - 1;
  return lerp(b, a, smooth((t - t0) / 0.1));
};
/** A bird sitting on a perch or standing: head looks about in quick steps, a tail flick now and then, a slow puff of the chest. */
export function perchAt(spec: BirdSpec, t: number, o: {at: V2; facing?: 1 | -1; seed?: number}): BirdPose {
  const seed = o.seed ?? 1, slot = 4.6, j = Math.floor(t / slot + hash1(seed * 7)), tf = (j - hash1(seed * 7)) * slot + hash1(seed + j) * 2.5, u = (t - tf) / 0.3;
  const flick = u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0;
  return {x: o.at[0], y: o.at[1], facing: o.facing ?? 1, pitch: (spec.fingers ? 52 : 34) + Math.sin(t * 1.7 + seed) * 1.2, wing: 0, folded: 1, tuck: 0, fwd: 0, tailFan: flick * 0.5, legs: 1, crouch: 0,
    headDx: 0, headTurn: quickLook(t, seed), airborne: false, step: 'perched'};
}
export type BirdHop = {t0: number; from: V2; to: V2; /** how high the path arcs above the straight line */ arc?: number; seed?: number; facing?: 1 | -1};
/** how long a hop takes: crouch and jump, the flight itself, the touch and fold */
export function hopTimes(spec: BirdSpec, h: BirdHop) {
  const dist = Math.hypot(h.to[0] - h.from[0], h.to[1] - h.from[1]), fly = clamp(dist / spec.hopSpeed, spec.fingers ? 1.4 : 0.75, 6);
  const crouch = spec.fingers ? 0.3 : 0.12, jump = spec.fingers ? 0.16 : 0.08, fold = spec.fingers ? 0.6 : 0.36;
  return {dist, crouch, jump, fly, fold, tEnd: h.t0 + crouch + jump + fly + fold};
}
/** A flight from one perch to another, whole: before `t0` the bird sits at `from`, afterwards at `to`. */
export function birdHop(spec: BirdSpec, t: number, h: BirdHop): BirdPose {
  const T = hopTimes(spec, h), seed = h.seed ?? 1, facing: 1 | -1 = h.facing ?? (h.to[0] >= h.from[0] ? 1 : -1), s = t - h.t0, perchPitch = spec.fingers ? 52 : 34;
  if (s <= 0) return perchAt(spec, t, {at: h.from, facing, seed});
  if (s < T.crouch) { const u = smooth(s / T.crouch); return {...perchAt(spec, t, {at: h.from, facing, seed}), crouch: u, pitch: perchPitch - 8 * u, folded: 1 - 0.35 * u, wing: 30 * u, headTurn: 0, step: 'crouch'}; }
  const tf = s - T.crouch - T.jump, p = clamp(tf / T.fly);
  if (tf >= T.fly) {
    // touch and fold: the knees give, one balancing flick, the wings fold
    const u = (tf - T.fly) / T.fold, give = Math.sin(Math.PI * clamp(u / 0.5)) * 0.8, bal = u < 0.6 ? Math.sin(Math.PI * clamp(u / 0.6)) : 0;
    if (u >= 1) return perchAt(spec, t, {at: h.to, facing, seed});
    return {x: h.to[0], y: h.to[1], facing, pitch: lerp(58, perchPitch, smooth(u)), wing: 46 * bal + 10, folded: smooth((u - 0.25) / 0.75), tuck: 0.3, fwd: 0, tailFan: 1 - smooth(u), legs: 1, crouch: give, headDx: 0, headTurn: 0, airborne: false, step: 'touch and fold'};
  }
  // the path: an arc from perch to perch; quick off the perch (the legs threw it), slowing into the landing
  const jumpK = clamp((s - T.crouch) / T.jump), sp = lerp(p, smooth(p), 0.5) * (1 - 0.03) + 0.03 * jumpK * (tf < 0 ? 1 : 1), k = clamp(tf < 0 ? 0.03 * jumpK : sp);
  const arc = h.arc ?? T.dist * 0.16 + 50, bx = lerp(h.from[0], h.to[0], k), by = lerp(h.from[1], h.to[1], k) - arc * 4 * k * (1 - k);
  const slope = Math.atan2(-((h.to[1] - h.from[1]) - arc * 4 * (1 - 2 * k)), Math.abs(h.to[0] - h.from[0]) + 1e-6) / D;       // path angle, + = climbing
  const climb = 1 - smooth(p / 0.3), glide = smooth((p - 0.6) / 0.07) * (1 - smooth((p - 0.76) / 0.06)), brake = smooth((p - 0.78) / 0.1);
  const hz = lerp(spec.hz, spec.takeoffHz, Math.max(climb, brake)), f = flapAt(spec, t, {hz, seed, amp: 50 + 16 * Math.max(climb, brake)});
  const wing = lerp(f.wing, 26, glide), tuck = f.tuck * (1 - glide);
  const pitch = tf < 0 ? lerp(perchPitch, 55, jumpK) : lerp(lerp(8 + slope * 0.6, 55, climb), 68, brake);
  return {x: bx, y: by + f.bodyDy * spec.len * 0.035 * (1 - glide), facing, pitch, wing, folded: 0, tuck, fwd: brake * 0.8, tailFan: Math.max(climb, brake, glide * 0.3), legs: Math.max(1 - smooth(p / 0.18), smooth((p - 0.8) / 0.12)), crouch: 0,
    headDx: 0, headTurn: 0, airborne: true, step: tf < 0 ? 'jump' : p < 0.3 ? 'climb' : glide > 0.5 ? 'glide in a V' : brake > 0.3 ? 'brake' : 'level flight'};
}
/** A bird flying across the frame without landing (a raven's steady rowing beats; an eagle's 6-8 beats and then a glide). */
export function birdCross(spec: BirdSpec, t: number, o: {t0: number; from: V2; to: V2; speed?: number; seed?: number}): BirdPose {
  const dist = Math.hypot(o.to[0] - o.from[0], o.to[1] - o.from[1]), v = o.speed ?? spec.hopSpeed, p = (t - o.t0) * v / dist, seed = o.seed ?? 1;
  const beat = 1 / safeWingHz(spec.hz), cyc = spec.fingers >= 6 ? beat * 7 + 2.4 : 1e9, u = ((t + seed) % cyc) / cyc, glide = spec.fingers >= 6 ? smooth((u - (beat * 7) / cyc) / 0.05) * (1 - smooth((u - 0.95) / 0.05)) : 0;
  const f = flapAt(spec, t, {seed, amp: spec.fingers ? 48 : 60}), drift = vnoise(t * 0.5, seed * 3.1) * dist * 0.012;
  return {x: lerp(o.from[0], o.to[0], p), y: lerp(o.from[1], o.to[1], p) + drift + f.bodyDy * spec.len * 0.03 * (1 - glide), facing: o.to[0] >= o.from[0] ? 1 : -1, pitch: 6, wing: lerp(f.wing, 12, glide), folded: 0, tuck: f.tuck * (1 - glide),
    fwd: 0, tailFan: 0.15, legs: 0, crouch: 0, headDx: 0, headTurn: 0, airborne: true, step: glide > 0.5 ? 'glide' : 'flap'};
}
/** A dove walking on the ground (doves WALK, they never hop): the feet are planted one after the other and the head holds
 *  still in space while the body moves on, then shoots forward, once a step. A peck now and then when `peck` is set. */
export function birdWalk(spec: BirdSpec, t: number, o: {t0: number; x0: number; x1: number; y: number; seed?: number; peck?: boolean}): BirdPose & {done: boolean} {
  const S = spec.len * 0.3, dir: 1 | -1 = o.x1 >= o.x0 ? 1 : -1, dist = Math.abs(o.x1 - o.x0), v = S * spec.stepHz, dur = dist / v + 0.5, seed = o.seed ?? 1;
  // distance walked: ease in and out over a quarter of a second
  const dAt = (q: number) => { const s = clamp(q - o.t0, 0, dur), a = 0.25; return s < a ? (v * s * s) / (2 * a) : s > dur - a ? dist - (v * (dur - s) * (dur - s)) / (2 * a) : v * (s - a / 2); };
  const d = dAt(t), foot = (off: number) => { const c = (d + off * S) / (2 * S), n = Math.floor(c), fr = c - n; const from = (2 * n + 0.5 - off) * S;
    if (fr < 0.5) return {x: o.x0 + dir * clamp(from, 0, dist), lift: 0}; const u = smooth((fr - 0.5) / 0.5); return {x: o.x0 + dir * clamp(from + 2 * S * u, 0, dist), lift: Math.sin(Math.PI * u) * spec.len * 0.07}; };
  const moving = t > o.t0 && t < o.t0 + dur, bob = moving ? doveHeadBob(t, (q) => dAt(q), {stepHz: spec.stepHz, reach: spec.len * 0.05}) : 0;
  const slot = 3.4, j = Math.floor(t / slot + hash1(seed * 5)), tp = (j - hash1(seed * 5)) * slot + 1, up = (t - tp) / 0.5, peck = o.peck && !moving && up > 0 && up < 1 ? Math.sin(Math.PI * up) : 0;
  return {x: o.x0 + dir * d, y: o.y, facing: dir, pitch: 18 - peck * 34, wing: 0, folded: 1, tuck: 0, fwd: 0, tailFan: 0, legs: 1, crouch: peck * 0.4, headDx: bob, headTurn: moving ? 0 : quickLook(t, seed) * 0.6, airborne: false,
    step: moving ? 'walking' : peck > 0.1 ? 'pecking' : 'standing', feet: {l: foot(0), r: foot(1)}, done: t >= o.t0 + dur};
}
/** Soaring in rising warm air: a slow circle with the wings held still. Seen from the ground, so the circle is an ellipse
 *  and the bird is smaller on its far side. `heading` turns the drawing; `bank` tips the wings (about 19 degrees). */
export function soarAt(spec: BirdSpec, t: number, o: {centre: V2; radius: number; period?: number; rise?: number; seed?: number; dir?: 1 | -1}) {
  const T = o.period ?? 20, dir = o.dir ?? 1, a = dir * ((2 * Math.PI * t) / T) + (o.seed ?? 0) * 2.1, sq = 0.4;
  const x = o.centre[0] + Math.cos(a) * o.radius, y = o.centre[1] + Math.sin(a) * o.radius * sq - (o.rise ?? 0) * t;
  const heading = Math.atan2(Math.cos(a) * sq * dir, -Math.sin(a) * dir) / D;
  return {x, y, heading, /** the way it flies on the level, degrees (turn the drawing by this, then tilt the view) */ course: (a / D) + 90 * dir, bank: 19 * dir, scale: 1 + 0.22 * Math.sin(a), tipFlex: vnoise(t * 0.7, (o.seed ?? 0) * 5 + 2) * 0.5 + 0.5, headLook: quickLook(t * 0.5, (o.seed ?? 0) + 4)};
}

/* =========================================================== FISH =========================================================== */
export type FishKind = 'tilapia' | 'bleak' | 'barbel';
export type FishSpec = {kind: FishKind; label: string; /** length in rig units */ L: number; /** body depth as a share of the length */ depth: number; tail: 'round' | 'fork';
  barbels?: boolean; colours: {back: string; side: string; belly: string; fin: string}};
export const FISH: Record<FishKind, FishSpec> = {
  tilapia: {kind: 'tilapia', label: "mango tilapia (St Peter's fish)", L: 100, depth: 0.43, tail: 'round', colours: {back: '#7C8A86', side: '#B9C2BC', belly: '#E4E6DE', fin: '#6E7A76'}},
  bleak: {kind: 'bleak', label: 'Kinneret bleak (the lake sardine)', L: 56, depth: 0.22, tail: 'fork', colours: {back: '#6E8088', side: '#C4CED2', belly: '#EEF0EC', fin: '#8A989C'}},
  barbel: {kind: 'barbel', label: 'Jordan barbel', L: 260, depth: 0.2, tail: 'fork', barbels: true, colours: {back: '#77704E', side: '#B5AB7C', belly: '#E6DFC2', fin: '#8A7C4E'}},
};
/** tail beats a second for a speed in body lengths a second (Bainbridge 1958), capped to what 30 fps can show */
export const tailHz = (speedBL: number) => Math.min(7.5, 1.33 * (speedBL + 1));
/** The body's midline, nose (0) to tail (L), bent sideways by the swimming wave. The wave grows from almost nothing at the
 *  nose to a tenth of the length at the tail, and travels BACK along the body. A hovering tilapia barely moves its tail. */
export function fishSpine(spec: FishSpec, t: number, o: {speedBL?: number; seed?: number; turn?: number; n?: number} = {}): {pts: V2[]; tailDeg: number; hz: number; hover: number} {
  const U = o.speedBL ?? 1, n = o.n ?? 12, f = tailHz(U), L = spec.L, hover = spec.kind === 'tilapia' ? 1 - smooth((U - 0.3) / 0.6) : 0, ampK = 1 - 0.7 * hover;
  const env = (x: number) => (0.02 - 0.08 * x + 0.16 * x * x) * ampK, ph0 = (o.seed ?? 0) * 0.37, pts: V2[] = [];
  for (let i = 0; i <= n; i++) { const x = i / n; pts.push([x * L, env(x) * L * Math.sin(2 * Math.PI * (x - f * t) + ph0) + (o.turn ?? 0) * x * x * L * 0.3]); }
  const a = pts[n - 1], b = pts[n];
  return {pts, tailDeg: Math.atan2(b[1] - a[1], b[0] - a[0]) / D, hz: f, hover};
}
export type SchoolFish = {x: number; y: number; heading: number; seed: number; size: number; depth: number; turn: number};
/** A school: every fish points the same way at the same speed, about 1.2 body lengths apart. A turn runs through the school
 *  as a wave from the front fish to the last (each fish turns 0.05 s later per body length behind the leader). */
export function schoolAt(t: number, o: {n: number; L: number; seed?: number; centre: (t: number) => V2; heading: (t: number) => number; spacing?: number}): SchoolFish[] {
  const seed = o.seed ?? 1, sp = (o.spacing ?? 1.2) * o.L, cols = Math.ceil(Math.sqrt(o.n * 2.2)), out: SchoolFish[] = [];
  for (let i = 0; i < o.n; i++) {
    const c = i % cols, r = Math.floor(i / cols), back = c * sp + (hash1(seed + i * 1.7) - 0.5) * sp * 0.6 + (r % 2) * sp * 0.5, side = (r - (Math.ceil(o.n / cols) - 1) / 2) * sp * 0.62 + (hash1(seed * 3 + i) - 0.5) * sp * 0.35;
    const tt = t - 0.05 * (back / o.L), h = o.heading(tt), cen = o.centre(tt), ca = Math.cos(h * D), sa = Math.sin(h * D);
    out.push({x: cen[0] - back * ca - side * sa, y: cen[1] - back * sa + side * ca, heading: h, seed: seed * 10 + i, size: 0.85 + 0.3 * hash1(seed * 7 + i), depth: hash1(seed * 11 + i), turn: clamp((o.heading(tt + 0.12) - o.heading(tt - 0.12)) / 30, -1, 1)});
  }
  return out;
}
export type HeapFish = {x: number; y: number; /** tilt, degrees */ rot: number; /** lying the other way round */ flip: boolean; size: number; curv: number; hop: number; seed: number; kind: FishKind; gill: number};
/** A heap of landed fish (the net emptied into the boat). Each lies on its side; only about one in four is flapping at any
 *  moment, in bursts with longer and longer rests; after a minute only the gills move. */
export function heapAt(t: number, o: {n: number; seed?: number; width: number; t0?: number}): HeapFish[] {
  const seed = o.seed ?? 1, age = Math.max(0, t - (o.t0 ?? 0)), out: HeapFish[] = [];
  for (let i = 0; i < o.n; i++) {
    const r = hash1(seed + i * 2.3), kind: FishKind = r < 0.62 ? 'bleak' : r < 0.94 ? 'tilapia' : 'barbel', layer = hash1(seed * 5 + i);
    const x = (hash1(seed * 3 + i * 1.3) - 0.5) * o.width * (1 - 0.35 * layer), y = -layer * o.width * 0.1 * (1 - Math.abs(x) / (o.width * 0.55));
    // this fish's turn to move: a window of about 1.5 s that comes round less and less often as it tires
    const period = 4 + 6 * hash1(seed * 9 + i) + age * 0.25, u = ((t + hash1(seed * 13 + i) * period) % period), active = u < 1.5 && layer > 0.3 ? Math.sin(Math.PI * (u / 1.5)) : 0;
    const fl = fishFlop(t, {seed: seed * 17 + i, tired: Math.min(3, age / 15), L: FISH[kind].L}), still = Math.max(0, 1 - age / 60);
    out.push({x, y, rot: (hash1(seed * 19 + i) - 0.5) * 50, flip: hash1(seed * 23 + i) < 0.5, size: kind === 'barbel' ? 0.62 : 0.9 + 0.25 * hash1(seed * 37 + i), curv: fl.curvature * active * still + (hash1(seed * 29 + i) - 0.5) * 0.25, hop: fl.hop * active * still, seed: seed * 31 + i, kind,
      gill: 0.5 + 0.5 * Math.sin(2 * Math.PI * 2 * t + i)});
  }
  return out.sort((a, b) => a.y - b.y).reverse();
}

/* =========================================================== SNAKES =========================================================== */
export type SnakeKind = 'palestineViper' | 'hornedViper';
export type SnakeSpec = {kind: SnakeKind; label: string; L: number; /** widest part as a share of the length */ girth: number; headW: number; horns?: boolean;
  colours: {body: string; mark: string; belly: string; head: string}};
export const SNAKES: Record<SnakeKind, SnakeSpec> = {
  palestineViper: {kind: 'palestineViper', label: 'Palestine viper', L: 320, girth: 0.07, headW: 0.078, colours: {body: '#B8A078', mark: '#5A4630', belly: '#D8C8A0', head: '#A68E66'}},
  hornedViper: {kind: 'hornedViper', label: 'desert horned viper', L: 180, girth: 0.085, headW: 0.1, horns: true, colours: {body: '#D4BC8E', mark: '#A6845A', belly: '#E8D8B4', head: '#C8AE80'}},
};
/** a quick in-and-out tongue: bursts of half a second every 2-5 s; returns 0 (in) .. 1 (out) */
export function tongueAt(t: number, seed = 1) {
  const slot = 3.4, j = Math.floor(t / slot + hash1(seed * 2.9)), t0 = (j - hash1(seed * 2.9)) * slot + hash1(seed + j * 3.1) * 1.6, u = t - t0;
  return u > 0 && u < 0.5 ? Math.abs(Math.sin(2 * Math.PI * 4 * u)) * Math.sin(Math.PI * (u / 0.5)) : 0;
}
export type SnakeFrame = {/** where one drawing part ends and the next begins (a coil under a raised neck) */ split?: number; /** the body's midline on the GROUND, head first, tail last (rig units; y = depth on the ground) */ pts: V2[]; /** height off the ground at each point */ lift: number[];
  tongue: number; /** marks left on the ground (sidewinding) */ tracks: V2[][]; step: string; headDist: number};
export type SnakeCrawl = {t0: number; from: V2; /** travel direction on the ground, degrees */ heading: number; dist: number; speed?: number; seed?: number;
  /** 'crawl' = the ordinary S (80-200 units a second); 'creep' = the slow straight creep of a heavy viper (4-24 units a second) */ mode?: 'crawl' | 'creep'};
/** Build the fixed path once: a wavy line on the ground with its arc length tabled, so that body points can be placed BY
 *  DISTANCE along it. Every part of the snake then follows exactly where the head went. */
export function planCrawl(spec: SnakeSpec, c: SnakeCrawl) {
  const creep = c.mode === 'creep', A = spec.L * (creep ? 0.018 : 0.09), lam = spec.L * (creep ? 0.5 : 0.36), speed = c.speed ?? (creep ? 16 : 130), du = 2;
  const ca = Math.cos(c.heading * D), sa = Math.sin(c.heading * D), ph = (c.seed ?? 0) * 1.3, u0 = -spec.L * 1.3, u1 = c.dist + 20;
  const lat = (u: number) => A * Math.sin((2 * Math.PI * u) / lam + ph) + (creep ? 0 : A * 0.35 * Math.sin((2 * Math.PI * u) / (lam * 2.7) + ph * 2));
  const at = (u: number): V2 => { const l = lat(u); return [c.from[0] + ca * u - sa * l, c.from[1] + sa * u + ca * l]; };
  const us: number[] = [], S: number[] = []; let acc = 0, prev = at(u0);
  for (let u = u0; u <= u1; u += du) { const p = at(u); acc += Math.hypot(p[0] - prev[0], p[1] - prev[1]); prev = p; us.push(u); S.push(acc); }
  const uAtS = (s: number) => { let lo = 0, hi = S.length - 1; if (s <= S[0]) return us[0]; if (s >= S[hi]) return us[hi]; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (S[m] < s) lo = m; else hi = m; } return us[lo] + ((s - S[lo]) / Math.max(1e-6, S[hi] - S[lo])) * du; };
  const s0 = S[Math.round((0 - u0) / du)], sEnd = S[S.length - 1], run = sEnd - s0, ta = 0.6, dur = run / speed + ta;
  return {spec, c, at, uAtS, s0, run, speed, dur, tEnd: c.t0 + dur, creep};
}
export function crawlAt(plan: ReturnType<typeof planCrawl>, t: number, o: {n?: number} = {}): SnakeFrame {
  const {spec, c, speed, run, dur} = plan, n = o.n ?? 44, s = clamp(t - c.t0, 0, dur), ta = 0.6;
  const d = s < ta ? (speed * s * s) / (2 * ta) : s > dur - ta ? run - (speed * (dur - s) * (dur - s)) / (2 * ta) : speed * (s - ta / 2), sh = plan.s0 + clamp(d, 0, run);
  const pts: V2[] = [], lift: number[] = [];
  for (let i = 0; i <= n; i++) { pts.push(plan.at(plan.uAtS(sh - (i / n) * spec.L))); lift.push(i < 3 ? spec.L * 0.012 * (3 - i) / 3 : 0); }
  return {pts, lift, tongue: tongueAt(t, (c.seed ?? 0) + 2), tracks: [], step: plan.creep ? 'straight creep' : 'S-crawl', headDist: d};
}
/** Sidewinding (the horned viper on sand). The body is a coil rolling over the sand: the stretches that touch the ground
 *  do not move at all, the rest is lifted and thrown forward, and the snake travels SIDEWAYS to the way its body lies. It
 *  leaves separate slanted tracks, each about as long as the snake, never one continuous furrow. */
export function sidewindAt(spec: SnakeSpec, t: number, o: {t0: number; from: V2; /** direction of TRAVEL on the ground, degrees */ heading: number; speed?: number; n?: number; seed?: number}): SnakeFrame {
  const n = o.n ?? 44, ax = spec.L * 0.66, lam = ax / 1.45, k = (2 * Math.PI) / lam, R = 1.43 / k, speed = o.speed ?? 110;
  const s = Math.max(0, t - o.t0), d = speed * (s - 0.5 * (1 - Math.exp(-s / 0.5))), th = (o.heading - 90) * D, ca = Math.cos(th), sa = Math.sin(th);
  // local frame: the body's axis lies along x, travel is along +y
  const W = (x: number, y: number): V2 => [o.from[0] + x * ca - y * sa, o.from[1] + x * sa + y * ca];
  const pts: V2[] = [], lift: number[] = [];
  for (let i = 0; i <= n; i++) { const u = ax * (1 - i / n), ang = k * u + d / R, head = i < 4 ? (4 - i) / 4 : 0; pts.push(W(u - ax / 2, d - R * Math.sin(ang) + head * R * 0.5)); lift.push(R * 0.3 * (1 - Math.cos(ang)) + head * spec.L * 0.03); }
  // the tracks: one line per place where the coil touched down, drawn only as far as the snake has got
  const tracks: V2[][] = [], nMin = Math.floor(-(k * ax) / (2 * Math.PI)) - 1, nMax = Math.ceil((d / R + k * ax) / (2 * Math.PI)) + 1;
  for (let m = nMin; m <= nMax; m++) {
    const dA = R * (2 * Math.PI * m - k * ax), dB = Math.min(d, R * 2 * Math.PI * m);
    if (dB <= Math.max(0, dA)) continue;
    const seg: V2[] = []; for (let j = 0; j <= 8; j++) { const dd = lerp(Math.max(0, dA), dB, j / 8), u = (2 * Math.PI * m - dd / R) / k; seg.push(W(u - ax / 2, dd)); }
    tracks.push(seg);
  }
  return {pts, lift, tongue: tongueAt(t, (o.seed ?? 0) + 3), tracks, step: 'sidewinding', headDist: d};
}
/** The threat posture (never a strike): the body coiled as an anchor, the front third lifted into a tight S, the head level
 *  and aimed, a slow sway and tongue flicks. `raise` 0..1 brings it up from lying coiled. */
export function threatAt(spec: SnakeSpec, t: number, o: {at: V2; /** the way the head points on the ground, degrees */ aim?: number; raise?: number; seed?: number; n?: number}): SnakeFrame {
  const n = o.n ?? 44, L = spec.L, raise = smooth(o.raise ?? 1), aim = (o.aim ?? 0) * D, sway = Math.sin(t * 1.3 + (o.seed ?? 0)) * 0.05 * raise;
  const pts: V2[] = [], lift: number[] = [], rIn = L * 0.05, gap = spec.girth * L * 1.12, nR = Math.round(n * 0.34), ca = Math.cos(aim), sa = Math.sin(aim);
  // the coil on the ground: a flat spiral that winds outward from the middle to the tail, one body-width per turn
  const coil: V2[] = []; let a = Math.PI, ds = (L * 0.66) / (n - nR);
  for (let i = 0; i <= n - nR; i++) { const r = rIn + (gap * (a - Math.PI)) / (2 * Math.PI); coil.push([o.at[0] + (Math.cos(a) * ca - Math.sin(a) * sa) * r, o.at[1] + (Math.cos(a) * sa + Math.sin(a) * ca) * r]); a += ds / Math.max(rIn, r); }
  // the raised S comes up out of the middle of the coil: out toward the aim, swinging once to each side, rising to the head
  for (let i = 0; i < nR; i++) {
    const u = 1 - i / nR, fwd = L * 0.19 * u, side = L * 0.075 * Math.sin(u * Math.PI * 2.1 + sway * 6) * raise * (0.4 + 0.6 * (1 - u));
    pts.push([coil[0][0] + ca * fwd - sa * side, coil[0][1] + sa * fwd + ca * side]);
    lift.push(L * 0.17 * raise * smooth(u * 1.3) + L * 0.012);
  }
  for (let i = 0; i < coil.length; i++) { pts.push(coil[i]); lift.push(L * 0.012 * Math.max(0, 1 - i / 6)); }
  return {pts, lift, tongue: tongueAt(t * 0.8, (o.seed ?? 0) + 5), tracks: [], step: 'threat posture', headDist: 0, split: nR};
}
/** the largest sideways slip of any body point off the path between two frames (0 for the S-crawl, by construction) */
export function measureSnakeSlip(plan: ReturnType<typeof planCrawl>, fps = 30) {
  let worst = 0;
  for (let t = plan.c.t0; t < plan.tEnd; t += 1 / fps) {
    const fr = crawlAt(plan, t + 1 / fps), head = crawlAt(plan, t + 1 / fps).headDist - crawlAt(plan, t).headDist;
    // every point must lie on the path: compare with the path sampled finely around it
    for (let i = 4; i < fr.pts.length; i += 6) { let best = 1e9; const s = plan.s0 + fr.headDist - (i / (fr.pts.length - 1)) * plan.spec.L; for (let ds = -3; ds <= 3; ds += 0.5) { const p = plan.at(plan.uAtS(s + ds)); best = Math.min(best, Math.hypot(p[0] - fr.pts[i][0], p[1] - fr.pts[i][1])); } worst = Math.max(worst, best); }
    void head;
  }
  return worst;
}
/** the largest movement of a sidewinder's grounded stretch between two frames (rig units); small = the contact holds still */
export function measureSidewindSlip(spec: SnakeSpec, o: Parameters<typeof sidewindAt>[2], fps = 30) {
  let worst = 0;
  for (let t = o.t0 + 1.5; t < o.t0 + 5; t += 1 / fps) {
    const a = sidewindAt(spec, t, o), b = sidewindAt(spec, t + 1 / fps, o);
    for (let i = 5; i < a.pts.length; i++) if (a.lift[i] < spec.L * 0.0012 && b.lift[i] < spec.L * 0.0012) worst = Math.max(worst, Math.hypot(a.pts[i][0] - b.pts[i][0], a.pts[i][1] - b.pts[i][1]));
  }
  return worst;
}
