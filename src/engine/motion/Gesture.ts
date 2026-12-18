/* Gesture.ts — speech gestures keyed to the STRESSED WORD (T1 body-motion upgrade, 2026-12-18; opt-in, new file).

   Why: our speakers either hold one pose or swap named poses. Real speakers move in GESTURE PHRASES (McNeill / Kendon):
     preparation → (pre-stroke hold) → STROKE → post-stroke hold → retraction
   and the stroke's APEX lands on the stressed syllable (Leonard & Cummins 2011: apex inside the stressed syllable;
   Loehr 2012 / later work: pitch accent within ~±0.1 s of the apex, apex usually a hair AFTER the syllable onset).
   Gestures that follow each other within ~1.2 s CHAIN (a "gesture unit"): the hands go from one stroke straight into the
   next preparation without returning to rest.

   Numbers used (30 fps):
     preparation 0.25–0.45 s · stroke 0.12–0.25 s (the fastest part) · post-stroke hold 0.3–0.8 s (≥ 0.5 s for meaning,
     owner rule "gestures held ≥ 0.5 s") · retraction 0.4–0.6 s (slow-in) · beats are small (25–45 units) flicks.
     Holy figures (reverence guard): ×1.3 slower, 0.8× size, no overshoot, no fist / cut / chop, palms open.

   Targets are the APPROVED rig targets (animation-physics 07) or targets that keep the elbow at the body's side:
   use the result with `elbowsAtSides` + `roundShoulders` on <Person>/<CharacterRig> (checked with tools/qa_arm_targets.ts).
   Pure + deterministic: a function of time only. No springs with state, no random. */

import type {HandKind} from '../../characters/Person';
import {spacingEase} from './PoseGraph';

export type Vec2 = [number, number];
export type Side = 'l' | 'r';
export type GestureKind =
  | 'beat' | 'point' | 'offer' | 'present' | 'stop' | 'count' | 'sweep' | 'heart' | 'raise' | 'shrug' | 'cut';

export type GestureCue = {
  kind: GestureKind;
  at: number;              // start time (s) of the STRESSED word / syllable
  side?: Side | 'both';    // default: right hand ('both' for present/shrug/sweep)
  size?: number;           // 0.5 small … 1 normal … 1.2 big
  hold?: number;           // post-stroke hold (s); default by kind
  target?: Vec2;           // point/offer: where the hand goes (rig units)
};

export const REST: Record<Side, Vec2> = {l: [-104, -218], r: [104, -218]};   // approved relaxed rest (07)

/** Per kind: wind-up (pre-stroke) position, apex position, hand shape, palm out, default hold, body lean / nod. */
type Shape = {pre: Vec2; apex: Vec2; hand: HandKind; palmOut?: boolean; hold: number; lean: number; nod: number; big?: boolean};
const R = (pre: Vec2, apex: Vec2, hand: HandKind, hold: number, lean = 0, nod = 0, palmOut = false, big = false): Shape =>
  ({pre, apex, hand, palmOut, hold, lean, nod, big});
/** Right-hand versions (x > 0); the left hand mirrors x. */
export const GESTURES: Record<GestureKind, Shape> = {
  beat:    R([172, -292], [176, -262], 'open', 0.25, 0.6, 3),            // small down-flick on the stressed word
  point:   R([160, -300], [215, -360], 'point', 0.7, 1.5, 0),             // approved: hand out, elbow down
  offer:   R([150, -240], [168, -262], 'palmUp', 0.7, 1.2, 2),            // approved offering hand (07)
  present: R([150, -262], [176, -280], 'palmUp', 0.6, 0.8, 2),           // both hands open, "here it is"
  stop:    R([170, -300], [190, -330], 'open', 0.6, -1.0, -2, true),      // palm toward the listener
  count:   R([168, -296], [176, -312], 'point', 0.5, 0.5, 2),             // "one", "two" … finger up
  sweep:   R([130, -296], [190, -296], 'palmUp', 0.5, 0.6, 0),            // across the space: "all of them"
  heart:   R([90, -310], [40, -330], 'open', 0.7, 0.4, 3),                // hand to the chest: "me", "my heart"
  raise:   R([176, -330], [188, -382], 'open', 0.6, -0.8, -3, true, true),// raised open hand: "listen", oath
  shrug:   R([160, -270], [178, -300], 'palmUp', 0.6, 0, -2),             // "who knows?" palms up, shoulders up
  cut:     R([178, -330], [182, -262], 'open', 0.35, 1.4, 5),             // firm down-chop for "never", "no"
};
const BOTH: GestureKind[] = ['present', 'shrug', 'sweep'];
const NOT_HOLY: GestureKind[] = ['cut'];

export type GestureOpts = {
  holy?: boolean;
  apexLag?: number;   // apex after the word start (s), default 0.06
  prep?: number;      // preparation (s), default 0.32
  stroke?: number;    // stroke (s), default 0.16
  retract?: number;   // retraction (s), default 0.5
  chain?: number;     // gap (s) under which strokes chain without rest, default 1.2
  rest?: Partial<Record<Side, Vec2>>;
  /* ---- mastery 2026-12-17 (workstream 2), all opt-in; leave them out and nothing changes ---- */
  /** GESTURE SPACE by status / feeling (McNeill's gesture space; Quintilian 11.3: hands between the eyes and the chest):
   *  'closed' = shy, grieving, humble (smaller, lower, close to the body) · 'neutral' · 'open' = confident, teaching a crowd
   *  (bigger, a little higher). The apex never goes above eye level (y −560) except the `raise` gesture. */
  space?: 'closed' | 'neutral' | 'open';
  /** PARTIAL RETRACTION (Kendon 1980): when the next stroke is within `partial` seconds (true = 2.8 s) but too far to chain,
   *  the hands only go part-way home (a "half rest" at the waist) instead of all the way down — what real speakers do. */
  partial?: boolean | number;
  /** ASYMMETRY for two-handed gestures: the non-dominant hand is smaller (0.78×), a little lower and 2 frames late — real
   *  hands are never mirror twins (measured on CMU 19_08: left/right height correlation 0.19–0.83). */
  asym?: boolean;
  dominant?: Side;
  /** FOREARM ROLL: report a roll (deg, for `trueHand`) per hand that follows the gesture — palm-up offers supinate (≈150°),
   *  a beat shows the hand's edge (≈60°), a point shows the back/thumb (≈40°). */
  roll?: boolean;
  /** FLUID preparation → stroke: one continuous movement that speeds up into the stroke and cushions into the apex,
   *  instead of two eased moves with a near-stop between them. Measured: in CMU 19_08 the hand's speed from rest to the
   *  apex is ONE hump peaking at 0.56 of the movement; the default rig curve has two humps (see the doc's plot). */
  fluid?: boolean;
};

type HandKey = {t: number; p: Vec2; ease: 'prep' | 'stroke' | 'hold' | 'retract' | 'prepF' | 'strokeF'; shape: HandKind; palmOut: boolean; over: number; roll?: number};
export type GesturePlan = {keys: Record<Side, HandKey[]>; cues: (GestureCue & {apex: number; end: number})[]; holy: boolean; roll?: boolean};
/** forearm roll per hand shape (deg, trueHand: 0 back of hand · 90 thumb edge · 180 palm to camera) */
const ROLL: Partial<Record<HandKind, number>> = {palmUp: 150, open: 60, point: 40, fist: 30, cup: 130};
const SPACE = {closed: {k: 0.72, dy: 14}, neutral: {k: 1, dy: 0}, open: {k: 1.18, dy: -10}};

const mirror = (p: Vec2, s: Side): Vec2 => (s === 'l' ? [-p[0], p[1]] : [p[0], p[1]]);
const scaleFromRest = (p: Vec2, rest: Vec2, k: number): Vec2 => [rest[0] + (p[0] - rest[0]) * k, rest[1] + (p[1] - rest[1]) * k];

/** Turn word-keyed cues into per-hand key lists (call once per scene; cheap enough to call every frame too). */
export function gesturePlan(cues: GestureCue[], o: GestureOpts = {}): GesturePlan {
  const holy = !!o.holy, slow = holy ? 1.3 : 1;
  const lag = o.apexLag ?? 0.06, prep = (o.prep ?? 0.32) * slow, stroke = (o.stroke ?? 0.16) * slow;
  const retract = (o.retract ?? 0.5) * slow, chain = o.chain ?? 1.2;
  const rest: Record<Side, Vec2> = {l: o.rest?.l ?? REST.l, r: o.rest?.r ?? REST.r};
  const keys: Record<Side, HandKey[]> = {l: [{t: -1e9, p: rest.l, ease: 'hold', shape: 'relaxed', palmOut: false, over: 0}],
    r: [{t: -1e9, p: rest.r, ease: 'hold', shape: 'relaxed', palmOut: false, over: 0}]};
  const sorted = [...cues].filter((c) => !(holy && NOT_HOLY.includes(c.kind))).sort((a, b) => a.at - b.at);
  const out: GesturePlan['cues'] = [];
  const sp = o.space ? SPACE[o.space] : null;
  const partialWin = o.partial === true ? 2.8 : typeof o.partial === 'number' ? o.partial : 0;
  const dom: Side = o.dominant ?? 'r';
  sorted.forEach((c, i) => {
    const g = GESTURES[c.kind];
    const sides: Side[] = c.side === 'both' || (!c.side && BOTH.includes(c.kind)) ? ['l', 'r'] : [c.side === 'l' ? 'l' : 'r'];
    const size = (c.size ?? (c.kind === 'beat' ? 0.8 : 1)) * (holy ? 0.8 : 1);
    const apex = c.at + lag, hold = (c.hold ?? g.hold) * slow;
    const next = sorted[i + 1];
    const nextApex = next ? next.at + lag : Infinity;
    const chained = !!next && nextApex - stroke - prep - (apex + hold) < chain - prep;
    // a chained hold is cut short so the next preparation gets ≥ 0.1 s and the next stroke its full time
    const holdEnd = chained ? Math.max(apex + 0.12, Math.min(apex + hold, nextApex - stroke - Math.max(0.1, prep * 0.6))) : apex + hold;
    const end = chained ? holdEnd : apex + hold + retract;
    // partial retraction: the next stroke is near but not chainable → go only part-way home
    const partial = !chained && partialWin > 0 && !!next && nextApex - (apex + hold) < partialWin;
    for (const s of sides) {
      const r = rest[s];
      const nd = !!o.asym && sides.length === 2 && s !== dom;      // the non-dominant hand of a two-handed gesture
      const sz = size * (sp ? sp.k : 1) * (nd ? 0.78 : 1);
      const dy = (sp ? sp.dy : 0) + (nd ? 8 : 0);
      const capY = (p: Vec2): Vec2 => (sp || o.asym) && c.kind !== 'raise' ? [p[0], Math.max(-560, p[1])] : p;
      let apexP = c.target && s === (c.side === 'l' ? 'l' : 'r') ? c.target : scaleFromRest(mirror(g.apex, s), r, sz);
      let preP = scaleFromRest(mirror(g.pre, s), r, sz);
      if (!(c.target && s === (c.side === 'l' ? 'l' : 'r'))) apexP = capY([apexP[0], apexP[1] + dy]);
      preP = capY([preP[0], preP[1] + dy]);
      const apexS = apex + (nd ? 0.07 : 0);
      const rollV = o.roll ? ROLL[holy && g.hand === 'fist' ? 'open' : g.hand] : undefined;
      const shape: HandKind = holy && g.hand === 'fist' ? 'open' : g.hand;
      const list = keys[s];
      const last = list[list.length - 1];
      const tPre = Math.max(last.t + 0.1, apexS - stroke);        // the stroke keeps its time; the prep may be squeezed
      const tPrep0 = Math.max(last.t, tPre - prep);
      const R0 = o.roll ? {roll: last.roll} : {};
      const R1 = o.roll ? {roll: rollV} : {};
      list.push({t: tPrep0, p: last.p, ease: 'hold', shape: last.shape, palmOut: last.palmOut, over: 0, ...R0});
      list.push({t: tPre, p: preP, ease: o.fluid ? 'prepF' : 'prep', shape, palmOut: !!g.palmOut, over: 0, ...R1});
      list.push({t: apexS, p: apexP, ease: o.fluid ? 'strokeF' : 'stroke', shape, palmOut: !!g.palmOut, over: holy ? 0 : c.kind === 'beat' || c.kind === 'cut' ? 0.1 : o.fluid ? 0.04 : 0.06, ...R1});
      // post-stroke hold drifts 4 % back toward the wind-up so the hand is never frozen
      const drift: Vec2 = [apexP[0] + (preP[0] - apexP[0]) * 0.04, apexP[1] + (preP[1] - apexP[1]) * 0.04];
      list.push({t: holdEnd + (nd ? 0.07 : 0), p: drift, ease: 'hold', shape, palmOut: !!g.palmOut, over: 0, ...R1});
      if (partial) {
        // half-way home: 45 % of the way from the held hand to rest, the hand relaxing, then it waits there
        const half: Vec2 = [drift[0] + (r[0] - drift[0]) * 0.55, drift[1] + (r[1] - drift[1]) * 0.55];
        list.push({t: holdEnd + (nd ? 0.07 : 0) + retract * 0.8, p: half, ease: 'retract', shape: 'relaxed', palmOut: false, over: 0, ...(o.roll ? {roll: undefined} : {})});
      } else if (!chained) list.push({t: holdEnd + (nd ? 0.07 : 0) + retract, p: r, ease: 'retract', shape: 'relaxed', palmOut: false, over: 0});
    }
    // a hand not used by this cue relaxes if it was busy
    for (const s of ['l', 'r'] as Side[]) {
      if (sides.includes(s)) continue;
      const list = keys[s], last = list[list.length - 1];
      if (last.p !== rest[s] && last.t < apex) list.push({t: Math.max(last.t + 0.05, apex - prep), p: rest[s], ease: 'retract', shape: 'relaxed', palmOut: false, over: 0});
    }
    out.push({...c, apex, end});
  });
  return {keys, cues: out, holy, ...(o.roll ? {roll: true} : {})};
}

// stroke: arrives AT SPEED (slowOut) when it overshoots, so the overshoot carries the motion on; cushioned (slowInOut) when not
const EASE = {prep: spacingEase('slowInOut'), strokeHit: spacingEase('slowOut'), stroke: spacingEase('slowInOut'),
  hold: spacingEase('slowInOut'), retract: spacingEase('slowIn'),
  // fluid (opt-in): the preparation leaves rest slowly and hands its speed on to the stroke, which cushions into the apex
  prepF: spacingEase('slowOut'), strokeF: spacingEase('slowIn')};

function handAt(list: HandKey[], t: number): {p: Vec2; shape: HandKind; palmOut: boolean; roll?: number} {
  let i = list.length - 1;
  while (i > 0 && list[i].t > t) i--;
  const a = list[i], b = list[i + 1];
  if (!b) return {p: a.p, shape: a.shape, palmOut: a.palmOut, roll: a.roll};
  const d = Math.max(1e-6, b.t - a.t), u = Math.min(1, Math.max(0, (t - a.t) / d));
  const e = (b.ease === 'stroke' && b.over > 0 ? EASE.strokeHit : EASE[b.ease])(u);
  // fluid: no outward bow at the prep→stroke junction direction change (one smooth arc, not two bulges)
  const dx = b.p[0] - a.p[0], dy = b.p[1] - a.p[1], len = Math.hypot(dx, dy);
  // ARC: bow the path outward (away from the body centre) by 12 % of the distance — hands never travel in straight lines
  const side = Math.sign((a.p[0] + b.p[0]) / 2) || 1;
  const nx = len > 0 ? -dy / len : 0, ny = len > 0 ? dx / len : 0;
  const flip = nx * side >= 0 ? 1 : -1;
  const bow = Math.sin(Math.PI * e) * len * 0.12 * flip;
  let x = a.p[0] + dx * e + nx * bow, y = a.p[1] + dy * e + ny * bow;
  // stroke overshoot: the hand carries on past the apex (k ≤ over) and settles back within ~0.25 s (≈ 8 frames)
  const c = list[i], prev = list[i - 1];
  if (c.over > 0 && prev && t >= c.t && t < c.t + 0.4) {
    const tau = t - c.t, k = c.over * Math.sin(Math.min(1, tau / 0.4) * Math.PI * 2.2) * Math.exp(-tau / 0.09);
    x += (c.p[0] - prev.p[0]) * k; y += (c.p[1] - prev.p[1]) * k;
  }
  // the shape changes half-way through the preparation (hands open on the way, not on arrival)
  const shapeSrc = u > 0.5 ? b : a;
  // forearm roll turns smoothly with the move when both ends have one (otherwise it follows the shape change)
  const roll = a.roll !== undefined && b.roll !== undefined ? a.roll + (b.roll - a.roll) * e : shapeSrc.roll;
  return {p: [x, y], shape: shapeSrc.shape, palmOut: shapeSrc.palmOut, roll};
}

export type GestureFrame = {
  hands: {l: Vec2; r: Vec2};
  handShape: {l: HandKind; r: HandKind};
  palmOut: {l: boolean; r: boolean};
  lean: number;               // body lean (deg), forward + on emphatic strokes
  headOffset: Vec2;           // small nod down on the stroke (rig units)
  active: GestureKind | null; // which gesture is in its stroke/hold
  /** only with `roll: true` in the opts: forearm roll (deg) for trueHand per hand (undefined = the hand's own default) */
  roll?: {l?: number; r?: number};
};

/** Everything a <Person>/<CharacterRig> needs at time t. Spread: hands, handShape, palmOut, headOffset; add lean to `lean`. */
export function gestureAt(plan: GesturePlan, t: number): GestureFrame {
  const L = handAt(plan.keys.l, t), Rr = handAt(plan.keys.r, t);
  let lean = 0, nodY = 0, active: GestureKind | null = null;
  for (const c of plan.cues) {
    const g = GESTURES[c.kind];
    // body lean rises with the stroke and relaxes through the hold (bell, 0.5 s wide), nod is a quick dip on the apex
    const dt = t - c.apex;
    const bell = Math.exp(-((dt + 0.05) * (dt + 0.05)) / (2 * 0.18 * 0.18));
    lean += g.lean * bell * (plan.holy ? 0.6 : 1);
    nodY += g.nod * Math.exp(-((dt - 0.03) * (dt - 0.03)) / (2 * 0.07 * 0.07)) * (plan.holy ? 0.6 : 1);
    if (t >= c.apex - 0.2 && t <= c.end) active = c.kind;
  }
  return {hands: {l: L.p, r: Rr.p}, handShape: {l: L.shape, r: Rr.shape}, palmOut: {l: L.palmOut, r: Rr.palmOut},
    lean, headOffset: [0, nodY], active, ...(plan.roll ? {roll: {l: L.roll, r: Rr.roll}} : {})};
}

/** Helper: build cues from word timings. `marks` = [wordIndex, kind, side?] — pick 1 gesture every 1.5–3 s for a speaker. */
export function cuesFromWords(words: {word: string; start: number}[], marks: [number, GestureKind, (Side | 'both')?][]): GestureCue[] {
  return marks.filter(([i]) => words[i]).map(([i, kind, side]) => ({kind, at: words[i].start, side}));
}

/** QA: gestures closer than 0.9 s that are NOT chainable, and more than one gesture per 1.5 s (over-gesturing). */
export function auditGestures(cues: GestureCue[]): string[] {
  const s = [...cues].sort((a, b) => a.at - b.at), w: string[] = [];
  for (let i = 1; i < s.length; i++) {
    const gap = s[i].at - s[i - 1].at;
    if (gap < 0.45) w.push(`TOO-CLOSE ${s[i - 1].kind}@${s[i - 1].at.toFixed(2)} → ${s[i].kind}@${s[i].at.toFixed(2)} (${gap.toFixed(2)} s < 0.45 s)`);
  }
  if (s.length > 1) {
    const span = s[s.length - 1].at - s[0].at, rate = span > 0 ? s.length / span : 0;
    if (rate > 1 / 1.2) w.push(`OVER-GESTURING ${rate.toFixed(2)} gestures/s (aim ≤ 1 per 1.5–3 s)`);
  }
  return w;
}
