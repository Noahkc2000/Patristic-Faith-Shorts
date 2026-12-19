/* WHAT ANIMALS DO BESIDES WALK, AND HOW THEY JOIN UP WITH PEOPLE (Ultra T17, 2026-12-19; opt-in).

   idleAt      a standing animal's small life: grazing bites, chewing cud at the species' real rate, ears that flick one
               at a time, blinks, a hind leg rested on its toe, a bray.
   camelCouch  the camel's kneel and rise in the right order, with the rider's counter-lean.
   leadQuad    an animal's journey planned FROM the journey of the person leading it: one speed, a rope's length behind.
   yokePair    two oxen from ONE plan (same speed, steps a little apart).
   ropePath    a rope or rein between two points with honest sag.
   Numbers: docs/research/ULTRA_2026-12/17_ANIMALS_RESEARCH.md sections 4 and 7. All pure functions of time. */
import {LEGS, LegId, QuadLeg, QuadRoute, QuadSpec, V2, pickGait, planQuad, quadAt, quadPose} from './Quad';
import type {QuadLife} from './QuadRig';
import type {Route} from '../motion/Locomotion';
import {hash1, vnoise} from '../secondary/SimCore';

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (u: number) => { const x = clamp(u); return x * x * (3 - 2 * x); };
const pulse = (t: number, t0: number, dur: number) => { const u = (t - t0) / dur; return u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0; };

/** chews a minute when chewing cud (measured: research table 4.1) */
export const CUD_RATE: Partial<Record<QuadSpec['species'], number>> = {ox: 65, camel: 68, sheep: 100, goat: 79};

/** how far the neck must come down for the muzzle to reach the ground (degrees), found on the animal's own joints */
export function grazeNeck(spec: QuadSpec): number {
  const fr = quadAt(planQuad({spec, x0: 0, legs: [{to: spec.gaits.walk!.stride * 1200}]}), -1);
  let lo = 0, hi = 140;
  for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2, P = quadPose(fr, {neckDown: m}); if (P.muzzle[1] < -0.045 * fr.U) lo = m; else hi = m; }
  return lo;
}

export type IdleOpts = {seed?: number; /** head down eating */ graze?: boolean; /** ruminants: chew the cud when not eating */ cud?: boolean;
  /** horse and donkey: rest a hind leg, swapping now and then */ rest?: boolean; /** times a donkey brays (seconds) */ bray?: number[]; mood?: 'calm' | 'alert'};
/** Idle life for a standing animal at time t. Give the result to <QuadAnimal life>. */
export function idleAt(spec: QuadSpec, t: number, o: IdleOpts = {}): QuadLife {
  const seed = o.seed ?? 1, life: QuadLife = {};
  // blinks: one every 3-6 s
  const bs = 4.2, bj = Math.floor((t + hash1(seed) * bs) / bs), bt = bj * bs - hash1(seed) * bs + hash1(seed * 3.1 + bj) * 2.6;
  life.blink = pulse(t, bt, 0.2);
  // ears: each ear flicks on its own every 3-7 s (never both together) and swivels slowly
  const ear = (k: number) => { const slot = 5, off = hash1(seed + k * 7.3) * slot, j = Math.floor((t + off) / slot), st = j * slot - off + hash1(seed * 3 + j * 1.7 + k) * 3.4 + k * 0.9; return pulse(t, st, 0.34) * (k ? 20 : -20) + vnoise(t * 0.35, seed * 7 + k * 3) * (o.mood === 'alert' ? 4 : 9); };
  life.ears = [ear(0), ear(1)];
  if (o.graze) {
    // eating: head down, a small jerk for each bite (about 45 a minute), and every so often the head comes up to look and chew
    const down = grazeNeck(spec), cyc = 11 + hash1(seed * 2.3) * 5, u = ((t + hash1(seed * 5.1) * cyc) % cyc) / cyc;
    const up = smooth((u - 0.72) / 0.07) * (1 - smooth((u - 0.92) / 0.07));
    const bite = up < 0.1 ? Math.max(0, Math.sin(2 * Math.PI * 0.75 * t + seed)) ** 6 : 0;
    life.neckDown = down * (1 - up * 0.82) - bite * 5;
    life.chew = up > 0.5 ? Math.sin(2 * Math.PI * 1.6 * t) : bite * 0.5;
  } else if (o.cud && CUD_RATE[spec.species]) {
    // cud: the jaw swings sideways at the species' rate for about 50 s, then a pause to swallow and bring up the next
    const rate = CUD_RATE[spec.species]! / 60, bout = 56, u = (t + hash1(seed * 4.7) * bout) % bout;
    life.chew = u < 47 ? Math.sin(2 * Math.PI * rate * t) : 0;
    life.neckDown = 6 + (u >= 47 ? pulse(u, 47, 3) * 5 : 0);
    life.blink = Math.max(life.blink ?? 0, 0.45);          // eyes half closed: an animal chewing cud is at rest
  }
  if (o.rest && (spec.species === 'horse' || spec.species === 'donkey')) {
    const j = Math.floor((t + hash1(seed * 9.1) * 30) / 30);
    life.restHind = (hash1(seed + j * 2.7) < 0.5 ? 'LH' : 'RH') as LegId;
  }
  for (const b of o.bray ?? []) {
    // a bray: neck stretched forward and up, mouth open and pumping, ears laid back; the "hee" is drawn in, the "haw" pushed out
    const k = smooth((t - b) / 0.5) * (1 - smooth((t - b - 3.2) / 0.5));
    if (k > 0) { life.neckDown = (life.neckDown ?? 0) * (1 - k) - 14 * k; life.jaw = k * (0.55 + 0.45 * Math.abs(Math.sin(2 * Math.PI * 0.95 * (t - b)))); life.ears = [life.ears[0] * (1 - k) - 50 * k, life.ears[1] * (1 - k) - 46 * k]; }
  }
  return life;
}

/* ------------------------------------------------ the camel kneels and rises ------------------------------------------------ */
export type CouchFrame = {fold: {fore: number; hind: number}; /** degrees the rider leans BACK (+) or forward (-) to stay upright */ riderLean: number; step: string; done: boolean};
export const COUCH_TIME = {down: 4.1, up: 4.3};
/** Down: onto the front knees (the body tips forward), a pause, the hind legs fold (level again), settle on the chest.
 *  Up: a heave onto the front knees, a pause of nearly a second, the HIND legs straighten (the body tips steeply forward
 *  and the rider leans back), then the front legs unfold. A loaded camel is slower. */
export function camelCouch(t: number, o: {t0: number; dir: 'down' | 'up'; loaded?: boolean}): CouchFrame {
  const k = o.loaded ? 1.25 : 1, s = (t - o.t0) / k, seg = (a: number, b: number) => smooth((s - a) / (b - a));
  if (o.dir === 'down') {
    const fore = 0.5 * seg(0, 1.2) + 0.5 * seg(3.1, 4.1), hind = seg(1.6, 3.1);
    return {fold: {fore, hind}, riderLean: 16 * (seg(0, 1.0) - seg(1.7, 3.0)), step: s < 0 ? 'standing' : s < 1.2 ? 'onto the front knees' : s < 1.6 ? 'pause' : s < 3.1 ? 'hind legs fold' : s < 4.1 ? 'settles on the chest' : 'couched', done: s >= 4.1};
  }
  const fore = 1 - 0.5 * seg(0, 0.8) - 0.5 * seg(2.8, 4.3), hind = 1 - seg(1.6, 2.8);
  return {fold: {fore, hind}, riderLean: 18 * (seg(1.6, 2.6) - seg(2.9, 4.2)), step: s < 0 ? 'couched' : s < 0.8 ? 'heaves onto the front knees' : s < 1.6 ? 'pause' : s < 2.8 ? 'hind legs straighten' : s < 4.3 ? 'front legs unfold' : 'standing', done: s >= 4.3};
}

/* ------------------------------------------------ led and yoked ------------------------------------------------ */
/** Plan an animal's journey from the journey of the person leading it. The halter stays about a rope's length behind the
 *  hand, both travel at ONE speed, and the animal starts a moment after the person and stops a moment after. */
export function leadQuad(human: Route, spec: QuadSpec, o: {/** rig units from the person back to the middle of the animal */ gap?: number; lag?: number; mirror?: boolean} = {}): QuadRoute {
  const U = spec.H * 400, gap = o.gap ?? (spec.foreX + spec.neckLen * 0.6 + spec.headLen * 0.5) * U + 170, lag = o.lag ?? 0.35;
  const legs: QuadLeg[] = []; let t = human.t0 + lag, x = human.x0 - human.facing0 * gap; const x0 = x;
  for (const r of human.runs) {
    const to = r.x0 + r.dir * r.D - r.dir * gap, want = r.tEnd - r.t0, D = Math.abs(to - x);
    if (D < 2) continue;
    // the speed at which this animal's own start-to-stop takes as long as the person's
    // a small animal beside a walking man is too fast for its own walk: it jogs (a sheep trots, a camel never does)
    const gait = pickGait(spec, (D / 400) / Math.max(0.5, want - 0.6));
    let lo = 0.2, hi = 4;
    for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2, q = planQuad({spec, x0: x, legs: [{to, speed: m, gait}]}); if (q.tEnd > want) lo = m; else hi = m; }
    const wait = Math.max(0, r.t0 + lag - t);
    if (wait > 0 && legs.length) legs[legs.length - 1].pause = (legs[legs.length - 1].pause ?? 0) + wait;
    else if (wait > 0) t += wait;
    legs.push({to, speed: (lo + hi) / 2, gait});
    t = Math.max(t, r.t0 + lag) + want; x = to;
  }
  return planQuad({spec, t0: human.runs[0] ? human.runs[0].t0 + lag : human.t0, x0, legs, mirror: o.mirror});
}
/** Two oxen from ONE plan: the same journey side by side at the same speed, the far ox half a stride out of step (real
 *  yoke-mates do not march in time), so the beam can always lie on both necks. */
export function yokePair(o: {spec: QuadSpec; t0?: number; x0: number; legs: QuadLeg[]}): {near: QuadRoute; far: QuadRoute} {
  return {near: planQuad(o), far: planQuad({...o, mirror: true})};
}
/** A rope or rein from a to b. `length` longer than the gap hangs in a curve; a tight rope is straight. Returns an SVG path. */
export function ropePath(a: V2, b: V2, length: number, sway = 0): string {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]), slack = Math.max(0, length - d), sag = Math.sqrt(Math.max(0, slack * (slack + 2 * d))) * 0.42;
  const mx = (a[0] + b[0]) / 2 + sway, my = (a[1] + b[1]) / 2 + sag;
  return `M${a[0].toFixed(1)} ${a[1].toFixed(1)}Q${mx.toFixed(1)} ${(my + sag * 0.5).toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
}
/** is any foot of this frame in the air (used by the sheets) */
export const feetDown = (f: {feet: Record<LegId, {planted: boolean}>}) => LEGS.filter((l) => f.feet[l].planted).length;
