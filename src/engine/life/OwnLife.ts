/* =====================================================================================================================
   OwnLife — nobody is a statue when the author forgets (stage 2, 2026-12-25). OPT-IN: `<LampstandStyle life="own">`. Pure.

   PLAIN WORDS: a scene that gives a person an `alive` bundle (ShotLife.ts) gets the full life. This file is the floor under
   everybody else. With the style word on, a LampRig WITHOUT `alive` builds a small, calm life from what it knows about the person
   (seed, age, holy): their own breath, their own blinks, eyes that rest and shift a little, a head that is never quite still, and
   the weight that goes to the other leg now and then.

   WHAT IT NEVER DOES: no hand, no gesture, no nod, no look at a place, no face. Nothing that could fight what the scene typed.
   The head drift and the eye shifts are ADDED to the typed turn, pitch, tilt and aim. It takes the place of `darts={false}` and
   `weight={false}`: those two are a habit of the newest scenes, not a wish for a statue.
   WHO GETS LESS (LampRig sees to it): `breathe={false}` or `alive={false}` = the dead, a statue: nothing. `alive="breath"`, a walk, a
   typed pose, a held thing = breath and blinks. Closed eyes quiet the head and the weight. Typed hands = no weight shift.
   A person turned to lie or sit by a rotated <g> must be told: `alive="breath"`. A BodyActor has no own life.
   Give every person a `seed`: two people without one move exactly alike.
   ===================================================================================================================== */
import {makeFaceLife} from '../face/FaceLife';
import {BLINK_PROFILE} from '../face/BlinkModel';
import {BREATH_PROFILE} from '../face/Breath';
import {clamp, noise1, rand01, randLogNormal, smoothstep} from '../face/faceMath';
import type {StanceKey} from '../motion/Spine';
import {cardFor, type LifeCard} from './LifeCard';

export type OwnWho = {seed: number; age?: number; sex?: 'm' | 'f'; holy?: boolean};
export type OwnLife = {
  card: LifeCard;
  /** the weight on one leg, changed at this person's own rate; `dur` = seconds one change takes */
  stance: StanceKey[]; dur: number;
  /** breath and blink for the rig's `life` */
  body: (t: number) => {breathValue: number; blink: number};
  /** small shifts of the eyes (look units) round wherever the scene aimed them */
  eyes: (t: number) => [number, number];
  /** a slow drift of the head: rig units, tilt in degrees */
  head: (t: number) => {turn: number; pitch: number; tilt: number};
};

const SPAN = [240, 1800];                              // seconds planned: the long one only for a longer video
const make = (w: OwnWho, until: number): OwnLife => {
  const c = cardFor(w), holy = !!w.holy, id = `own${w.seed}`, R = (...k: (string | number)[]) => rand01(id, ...k);
  // the same numbers as in ShotLife: 12 to 18 breaths a minute (a holy person 10 to 13), the card's own blinks
  const mode = holy ? 'peace' as const : 'calm' as const, bpm = BREATH_PROFILE[mode].bpm, own = bpm * c.tempo * (0.94 + 0.12 * R('br'));
  const rate = (holy ? clamp(own * 1.45, 10, 13) : clamp(own, 9.5, 21)) / bpm, bm = holy ? 'peace' as const : 'rest' as const;
  const fl = makeFaceLife({holy, chest: true, breath: {seed: id, until, modes: [[-1, mode]], rateScale: rate, depth: clamp(0.35 + 0.65 * c.size * Math.min(1, c.tempo + 0.1), 0.6, 1.15)},
    blink: {...(holy ? {whole: true} : {crisp: true}), seed: id, until, modes: [[-1, bm]], rateScale: c.blink / BLINK_PROFILE[bm].perMin, calm: 0.9, maxGap: 9}});
  // the eyes rest on one spot for one to four seconds, then shift a little: mostly aside, a holy person less and slower
  const fix: {t: number; at: [number, number]}[] = [{t: -9, at: [0, 0]}];
  // (under 0.10 nobody sees it on a phone: the first version had 0.08, and qa_life.py called it a dead eye)
  const k = holy ? 0.11 : 0.17 + 0.06 * (1 - c.gaze);
  for (let t = 0.4 + 2 * R('e0'), i = 0; t < until; i++) {
    const back = i % 2 === 1;                          // out, and back to where the scene aimed them
    fix.push({t, at: back ? [0, 0] : [(R('ex', i) < 0.5 ? -1 : 1) * k * (0.85 + 0.4 * R('ea', i)), k * 0.6 * (2 * R('ey', i) - 1)]});
    t += clamp(randLogNormal((back ? 1.9 : 1.2) * (holy ? 2.2 : 1) / Math.sqrt(c.tempo), 0.4, id, 'ed', i), 0.5, holy ? 6.5 : 3.2);
  }
  // the head SETTLES anew now and then: a few degrees aside, eased, the eyes a little ahead of it (a drift alone cannot be seen)
  const rest: {t: number; at: [number, number, number]}[] = [{t: -9, at: [0, 0, 0]}], deg = holy ? 2.6 : clamp(4.2 * c.size, 3, 5.2);
  for (let i = 1, last = -9; i < fix.length; i++) {
    const f = fix[i], b = rest[rest.length - 1], away = Math.abs(b.at[0]) > 0.5;
    if (f.t - last < (holy ? 5 : 2.2) + (holy ? 3 : 2.2) * R('hg', i)) continue;
    const s = away ? 0 : Math.sign(f.at[0]) || (R('hs', i) < 0.5 ? -1 : 1), a = deg * (0.8 + 0.4 * R('ha', i));
    rest.push({t: f.t + 0.1, at: s ? [s * a, a * 0.3 * (2 * R('hq', i) - 1), s * a * 0.3 * (2 * R('hr', i) - 1)] : [0, 0, 0]}); last = f.t;
  }
  const headDur = holy ? 1.3 : clamp(0.85 / c.tempo, 0.68, 1.2), last = <T extends {t: number}>(a: T[], t: number) => { let lo = 0, hi = a.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (a[m].t <= t) lo = m; else hi = m - 1; } return lo; };
  // the weight: about 1.5 x the card's restlessness a minute (2 to 5; a holy person 1), never within 5 s
  const k0 = clamp((0.3 + 0.26 * c.size) * (c.posture > 0.6 ? 0.6 : 1), 0.22, 0.7) * (holy ? 0.55 : 0.85), perMin = holy ? 1 : clamp(1.5 * c.restless, 2, 5);
  let side: 'l' | 'r' = R('leg') < 0.5 ? 'l' : 'r';
  const stance: StanceKey[] = [{at: -20, side, k: k0}];
  for (let t = 1 + (60 / perMin) * 0.7 * R('w0'), i = 0; t < until; i++) {
    side = side === 'l' ? 'r' : 'l'; stance.push({at: t, side, k: k0 * (0.8 + 0.4 * R('wk', i))});
    t += Math.max(5, randLogNormal(60 / perMin, 0.4, id, 'wd', i));
  }
  const amp = holy ? 0.45 : clamp(0.9 * c.size, 0.55, 1.1), hz = (holy ? 0.16 : 0.24) * c.tempo;
  return {card: c, stance, dur: holy ? 1.6 : clamp(0.85 / c.tempo, 0.6, 1.3),
    body: (t) => { const l = fl.at(t).life; return {breathValue: l.breathValue ?? 0, blink: l.blink ?? 0}; },
    eyes: (t) => {
      const lo = last(fix, t);
      const a = fix[Math.max(0, lo - 1)].at, b = fix[lo].at, u = smoothstep((t - fix[lo].t) / (holy ? 0.2 : 0.08));
      return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
    },
    head: (t) => {
      const n = last(rest, t), a = rest[Math.max(0, n - 1)].at, b = rest[n].at, x = clamp((t - rest[n].t) / headDur, 0, 1), u = x * x * x * (x * (6 * x - 15) + 10);
      const q = (j: 0 | 1 | 2) => a[j] + (b[j] - a[j]) * u;
      return {turn: (q(0) + noise1(t * hz, id, 'hy') * amp * 1.6) / 40, pitch: (q(1) + noise1(t * hz * 1.2, id, 'hp') * amp * 1.1) / 25, tilt: q(2) + noise1(t * hz * 0.8, id, 'ht') * amp * 1.3};
    }};
};

const CACHE = new Map<string, OwnLife>();
/** this person's own quiet life (built once per person) */
export const ownLife = (w: OwnWho, t = 0): OwnLife => {
  const until = t < SPAN[0] - 10 ? SPAN[0] : SPAN[1], key = `${w.seed}|${w.age ?? ''}|${w.sex ?? ''}|${w.holy ? 1 : 0}|${until}`;
  let v = CACHE.get(key);
  if (!v) { v = make(w, until); CACHE.set(key, v); }
  return v;
};
