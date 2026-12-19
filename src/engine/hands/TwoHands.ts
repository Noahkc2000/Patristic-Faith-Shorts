/* TWO-HAND CONTACT, SOLVED (Ultra T10, 2026-12-19).

   The old way: type a target for each hand until the picture looks about right. Two hands that should touch each other, or
   the same object, then drift apart, cross, or grip thin air.

   The new way: describe the CONTACT once (the staff, the jar, the other wrist, the meeting point of a handshake) and take
   both hands from it. Every plan also lists the contacts it promises, so a check can measure them on the solved rig.

   Frame: the figure's own rig units (400 = 1 m), origin between the feet, x to screen right, y DOWN (the shoulders are at
   y = -405). `l` is the arm on screen left, `r` the arm on screen right (as in <Person hands=…>).
   Angles: degrees, 0 = level, 90 = upright (a line, so 90 and 270 are the same shaft).

   Spread a plan into the rig:  <LampRig {...rigProps(plan)} hold={…} />                                                   */
import type {AnyHandKind, HandOpts} from '../../characters/HandModel';
import {gripFor} from './Grips';

export type Pt = [number, number];
export type TH = HandOpts & {kind?: AnyHandKind; size?: number};
export const RIG = {shX: 94, shY: -405, L1: 98, L2: 92, wrist: 16, rest: [104, -218] as Pt, elbowSide: [104, -307.5] as Pt};

export type Contact = {name: string; /** 'hand' anchor of this side must land on the point */ side: 'l' | 'r'; at: Pt; tol: number};
export type HandPlan = {
  hands: {l: Pt; r: Pt};
  trueHand: {l: TH; r: TH};
  elbows?: {l?: Pt; r?: Pt};
  palmOut?: {l?: boolean; r?: boolean};
  /** numbers the prop drawing needs (centre, angle, size…) */
  obj: Record<string, number | Pt>;
  contacts: Contact[];
  /** anything the solver had to change (a target pulled back into reach) */
  notes: string[];
};
export type Placed = {x: number; y: number; scale: number; flip?: boolean};

const rad = (d: number) => (d * Math.PI) / 180;
const add = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]];
const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]];
const mul = (a: Pt, k: number): Pt => [a[0] * k, a[1] * k];
const len = (a: Pt) => Math.hypot(a[0], a[1]);
const unit = (a: Pt): Pt => { const l = len(a) || 1; return [a[0] / l, a[1] / l]; };
const r1 = (v: number) => Math.round(v * 10) / 10;
const rp = (p: Pt): Pt => [r1(p[0]), r1(p[1])];
const S = (side: number): Pt => [side * RIG.shX, RIG.shY];
const sd = (k: 'l' | 'r') => (k === 'l' ? -1 : 1);

const dist = (a: Pt, b: Pt) => len(sub(a, b));
const mixP = (a: Pt, b: Pt, k: number): Pt => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const c01 = (v: number) => Math.min(1, Math.max(0, v));
const sm = (v: number) => v * v * (3 - 2 * v);
/** the plain two-bone elbow, pointing down (the rig's pole) */
const plainElbow = (T: Pt, side: number): Pt => {
  const s0 = S(side), v = sub(T, s0), d = Math.max(8, Math.min(len(v), RIG.L1 + RIG.L2 - 0.5));
  const a = (RIG.L1 * RIG.L1 - RIG.L2 * RIG.L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, RIG.L1 * RIG.L1 - a * a));
  const n = unit(v), p: Pt = [-n[1], n[0]];
  const c1 = add(add(s0, mul(n, a)), mul(p, h)), c2 = add(add(s0, mul(n, a)), mul(p, -h));
  return c1[1] > c2[1] ? c1 : c2;
};
/** WHERE THE RIG REALLY PUTS AN ARM (a copy of Person.tsx `naturalArm`, the LampRig rule, for a standing figure of build 1):
 *  the elbow hangs at the side of the body; if the forearm cannot reach the hand from there the elbow comes FORWARD (rises
 *  along the body line), then a little INWARD; what is still missing, THE HAND GIVES UP. So a hand reaches about as far as
 *  the centre line of its own body and no further: the rig's arms are short for its broad torso. Plans must ask for places
 *  inside this reach, or the hand will not be where the object is. */
export const rigArm = (T: Pt, side: number): {E: Pt; H: Pt} => {
  const s0 = S(side), L1 = RIG.L1, L2 = RIG.L2, edge = 100;
  const A = plainElbow(T, side), ex = side * A[0];
  const inW = c01((edge - ex + 8) / 30);
  const flareW = c01((side * s0[0] - side * T[0]) / 24) * c01((ex - 108) / 28);
  const below = c01((A[1] - s0[1] + 20) / 40);
  const nu = c01((115 - dist(T, s0)) / 24);
  const w = Math.max(Math.max(inW, flareW) * sm(below), sm(nu));
  const reachT = (): Pt => { const v = sub(T, s0), d = len(v), max = L1 + L2 - 0.5; return d > max ? add(s0, mul(v, max / d)) : T; };
  if (w <= 0) return {E: rp(A), H: rp(reachT())};
  const px = edge + 4, dx = Math.min(L1 - 1, Math.abs(px - side * s0[0]));
  const yHang = s0[1] + Math.sqrt(L1 * L1 - dx * dx), yFwd = s0[1] + Math.sqrt(Math.max(1, 0.3025 * L1 * L1 - dx * dx));
  const onLine = (k: number): Pt => [side * px, yHang + (yFwd - yHang) * k];
  let P = onLine(0);
  if (dist(T, P) > L2) {
    const kc = c01((yHang - T[1]) / (yHang - yFwd));
    let lo = 0, hi = kc;
    if (dist(T, onLine(kc)) <= L2) { for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; if (dist(T, onLine(m)) > L2) lo = m; else hi = m; } }
    P = onLine(hi);
  }
  const need = dist(T, P);
  if (need > L2) {
    const full: Pt = [T[0] + (P[0] - T[0]) * (L2 / need), T[1] + (P[1] - T[1]) * (L2 / need)];
    const ok = (k: number) => { const Q = mixP(P, full, k), d = dist(Q, s0), sh = c01((L1 - d) / (0.25 * L1)); return edge - side * Q[0] <= 12 + 22 * sm(sh) && d >= 0.5 * L1 && d <= L1 + 0.5; };
    let lo = 0, hi = 1;
    if (!ok(1)) { for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; if (ok(m)) lo = m; else hi = m; } } else lo = 1;
    P = mixP(P, full, lo);
  }
  const wk = sm(w), E = mixP(A, P, wk), fl = dist(T, E);
  const Hn: Pt = fl > L2 ? [E[0] + ((T[0] - E[0]) / fl) * L2, E[1] + ((T[1] - E[1]) / fl) * L2] : T;
  return {E: rp(E), H: rp(mixP(reachT(), Hn, wk))};
};
/** a point the arm can really reach (see `rigArm`): pulled in when it is too far, pushed out when it is inside the shoulder */
export const inReach = (T: Pt, side: number, notes?: string[], name = 'hand'): Pt => {
  const s0 = S(side), v = sub(T, s0), d = len(v), min = 46;
  if (d < min) { notes?.push(`${name}: target too close to the shoulder; pushed out`); return rp(add(s0, mul(unit(d ? v : [side, 1]), min))); }
  const H = rigArm(T, side).H, gap = dist(H, T);
  if (gap > 2) notes?.push(`${name}: [${rp(T)}] is ${Math.round(gap)} units past what this arm reaches (elbow at the side, forearm ${RIG.L2}); the hand stops at [${H}]`);
  return H;
};
/** where the elbow sits for a hand target, and the forearm direction, by the rig's own rule */
export const armFor = (T: Pt, side: number): {E: Pt; u: Pt; wrist: Pt} => {
  const {E, H} = rigArm(T, side);
  const u = unit(sub(H, E));
  return {E, u, wrist: rp(sub(H, mul(u, RIG.wrist)))};
};
const rest = (side: number): Pt => [side * RIG.rest[0], RIG.rest[1]];
/** the direction of the forearm on screen (degrees) for a hand target */
export const forearmAngle = (T: Pt, side: number): number => { const u = armFor(T, side).u; return (Math.atan2(u[1], u[0]) * 180) / Math.PI; };
/** how far a shaft is from lying SQUARE across the forearm (0 = square, the easy grip; 90 = along the forearm) */
export const offSquare = (T: Pt, side: number, shaftAngle: number): number => { const d = (((forearmAngle(T, side) - shaftAngle) % 180) + 180) % 180; return Math.abs(90 - d); };
const dirOf = (angle: number): Pt => [Math.cos(rad(angle)), Math.sin(rad(angle))];

/* ------------------------------------------------------------------------------------------------------------------ */
/* 1. one or two hands on a SHAFT (staff, spear, oar, axe, broom, rope, net line)                                      */
/* ------------------------------------------------------------------------------------------------------------------ */
export type ShaftOpts = {
  /** a point the shaft passes through, and its direction (0 level, 90 upright; the direction that `at` is measured along) */
  through: Pt; angle: number; d: number;
  /** where each hand holds it, in units along the shaft from `through`. Leave one out and that arm hangs at rest. */
  at: {l?: number; r?: number};
  shape?: 'shaft' | 'rope';
  /** force the view of the gripping hands (normally the rig picks it: thumb toward the upper end of the shaft) */
  roll?: number;
  /** the direction the thumbs point along the shaft (degrees); default = toward its upper end */
  thumbTo?: number;
};
export function shaftHold(o: ShaftOpts): HandPlan {
  const notes: string[] = [], u = dirOf(o.angle), g = gripFor({shape: o.shape ?? 'shaft', d: o.d});
  const hand = (k: 'l' | 'r'): {H: Pt; th: TH; c?: Contact} => {
    const s = o.at[k];
    if (s === undefined) return {H: rest(sd(k)), th: {kind: 'relaxed'}};
    const want = add(o.through, mul(u, s)), H = inReach(want, sd(k), notes, `${k} hand on the shaft`);
    const off = offSquare(H, sd(k), o.angle);
    if (off > 50) notes.push(`${k} hand: the shaft lies ${Math.round(off)} degrees off square to the forearm; a wrist turns about 45. Hold an upright shaft with a level forearm and a level shaft with a hanging forearm.`);
    return {H, th: {kind: g.kind, ...g.opts, aim: o.angle, ...(o.thumbTo !== undefined ? {thumbTo: o.thumbTo} : {}), ...(o.roll !== undefined ? {roll: o.roll} : {})}, c: {name: `${k} hand on the shaft`, side: k, at: rp(want), tol: 6}};
  };
  const L = hand('l'), R = hand('r');
  if (o.at.l !== undefined && o.at.r !== undefined && Math.abs(o.at.l - o.at.r) < 34) notes.push('the two hands are less than a hand apart on the shaft: they will overlap');
  return {hands: {l: L.H, r: R.H}, trueHand: {l: L.th, r: R.th}, obj: {through: o.through, angle: o.angle, d: o.d}, contacts: [L.c, R.c].filter(Boolean) as Contact[], notes};
}

/* ------------------------------------------------------------------------------------------------------------------ */
/* 2. the two hands on EACH OTHER                                                                                      */
/* ------------------------------------------------------------------------------------------------------------------ */
/** palms together, fingers up (prayer). `at` = where the hands meet: keep it at the upper chest so the forearms RISE to it
 *  (with level forearms the two hands cross like an X). */
export function prayerHands(at: Pt = [0, -372]): HandPlan {
  const notes: string[] = [];
  if (at[1] > -350) notes.push('praying hands lower than the upper chest: the forearms go level and the hands cross; raise them to about y -372');
  const l: Pt = rp([at[0] - 8, at[1]]), r: Pt = rp([at[0] + 8, at[1]]);
  return {hands: {l, r}, trueHand: {l: {kind: 'pray', point: -90}, r: {kind: 'pray', point: -90}}, obj: {at},
    contacts: [{name: 'palms meet', side: 'l', at: l, tol: 4}, {name: 'palms meet', side: 'r', at: r, tol: 4}], notes};
}
/** one hand laid over the other at `at`: `lower` is the shape of the hand underneath ('fist' = hands CLASPED in earnest prayer
 *  or pleading, at the chest; 'rest' = hands FOLDED at the belt, standing at ease). `over` = the hand on top. */
function handOverHand(at: Pt, over: 'l' | 'r', lower: 'fist' | 'rest', d: number): HandPlan {
  const under = over === 'l' ? 'r' : 'l';
  // the lower hand: its knuckles (not its wrist) come to the meeting point, so stop its wrist short along its own forearm
  const notes: string[] = [];
  const uU = armFor(at, sd(under)).u;
  const Hu = rigArm(sub(at, mul(uU, lower === 'fist' ? 20 : 30)), sd(under)).H;
  // the upper hand: the middle of its palm lies on the lower hand. Low at the belt neither forearm reaches the centre line:
  // each hand goes as far in as its arm allows and the two hands cross there, as they do on a real person
  const Ho = rigArm([at[0], at[1] - 3], sd(over)).H;
  if (dist(Ho, Hu) > 78) notes.push(`the two hands end ${Math.round(dist(Ho, Hu))} units apart: they cannot overlap here; raise the meeting point`);
  const hands = {[under]: Hu, [over]: Ho} as {l: Pt; r: Pt};
  const trueHand = {[under]: {kind: lower, palm: [90, -72]}, [over]: {kind: 'hug', gripD: d, palm: [90, -78]}} as unknown as {l: TH; r: TH};
  return {hands, trueHand, obj: {at}, contacts: [{name: 'the upper hand is where the plan put it', side: over, at: Ho, tol: 5}, {name: 'the lower hand is where the plan put it', side: under, at: Hu, tol: 5}], notes};
}
/** hands CLASPED (earnest prayer, pleading, waiting): one hand is a fist, the other is wrapped over it. Low on the chest. */
export const claspedHands = (at: Pt = [0, -338], over: 'l' | 'r' = 'r'): HandPlan => handOverHand(at, over, 'fist', 40);
/** hands FOLDED in front at the belt, standing at ease: one hand lies over the back of the other. */
export const foldedHands = (at: Pt = [0, -226], over: 'l' | 'r' = 'r'): HandPlan => handOverHand(at, over, 'rest', 52);
/** a hand laid on one's own chest (sincerity, repentance, "me?"; Luke 18:13). `k` = which arm; the hand lies on that
 *  arm's own side of the chest, fingers toward the centre.
 *  (Holding one's own WRIST in front is not offered: with the elbows at the sides each hand reaches only about as far as the
 *  centre line, so one hand cannot get to the other forearm. Use `claspedHands` or `foldedHands`.) */
export function handOnChest(k: 'l' | 'r' = 'r', at?: Pt): HandPlan {
  const notes: string[] = [], o = k === 'l' ? 'r' : 'l';
  const H = inReach(at ?? [sd(k) * 30, -360], sd(k), notes, 'hand on the chest');
  return {hands: {[k]: H, [o]: rest(sd(o))} as {l: Pt; r: Pt}, trueHand: {[k]: {kind: 'rest', palm: [90, -74]}, [o]: {kind: 'relaxed'}} as unknown as {l: TH; r: TH}, obj: {at: H},
    contacts: [{name: 'the palm is on the chest', side: k, at: H, tol: 5}], notes};
}
/** water, grain or alms in both hands: two cupped hands side by side, little fingers together, palms up. */
export function cuppedHands(at: Pt = [0, -300]): HandPlan {
  const l: Pt = rp([at[0] - 30, at[1]]), r: Pt = rp([at[0] + 30, at[1]]);
  return {hands: {l, r}, trueHand: {l: {kind: 'cup', palm: [-90, 40]}, r: {kind: 'cup', palm: [-90, 40]}}, obj: {at}, contacts: [{name: 'the cups touch', side: 'l', at: l, tol: 4}, {name: 'the cups touch', side: 'r', at: r, tol: 4}], notes: []};
}

/* ------------------------------------------------------------------------------------------------------------------ */
/* 3. two hands on ONE object                                                                                          */
/* ------------------------------------------------------------------------------------------------------------------ */
/** a big jar (or basket, or block) carried in both hands in front of the body. `centre` = its middle, `d` its widest diameter. */
export function jarHold(centre: Pt = [0, -300], d = 96): HandPlan {
  const notes: string[] = [], g = gripFor({shape: 'jar', d});
  // a hand on each SIDE of the belly, a little below the middle (the weight sits in the palms); fingertips never meet in front
  const l = inReach([centre[0] - d * 0.47, centre[1] + d * 0.12], -1, notes, 'l hand on the jar'), r = inReach([centre[0] + d * 0.47, centre[1] + d * 0.12], 1, notes, 'r hand on the jar');
  if (centre[1] > -240) notes.push('a heavy jar is carried at the chest or on the hip, close to the body: this one is low');
  return {hands: {l, r}, trueHand: {l: {kind: g.kind, ...g.opts, palm: [0, -38], point: 62}, r: {kind: g.kind, ...g.opts, palm: [180, -38], point: 118}}, obj: {centre, d},
    contacts: [{name: 'l palm on the jar', side: 'l', at: l, tol: 5}, {name: 'r palm on the jar', side: 'r', at: r, tol: 5}], notes};
}
/** an OPEN scroll read with both hands: one hand on each roller. `w` = distance between the rollers. */
export function scrollOpen(centre: Pt = [0, -300], w = 104, rollerD = 11): HandPlan {
  const notes: string[] = [], g = gripFor({shape: 'roller', d: rollerD});
  const l = inReach([centre[0] - w / 2, centre[1] + 6], -1, notes, 'l hand on the roller'), r = inReach([centre[0] + w / 2, centre[1] + 6], 1, notes, 'r hand on the roller');
  if (w < 70) notes.push('rollers closer than 70 units: the two fists will nearly touch (an open scroll is a scroll-width apart)');
  return {hands: {l, r}, trueHand: {l: {kind: g.kind, ...g.opts, aim: 90}, r: {kind: g.kind, ...g.opts, aim: 90}}, obj: {centre, w, rollerD},
    contacts: [{name: 'l hand on its roller', side: 'l', at: l, tol: 5}, {name: 'r hand on its roller', side: 'r', at: r, tol: 5}], notes};
}
/** breaking bread: each hand holds a half. `gap` opens as the bread is broken (0 = whole). */
export function breadHands(at: Pt = [0, -300], gap = 0, d = 30): HandPlan {
  const g = gripFor({shape: 'ball', d});
  const l: Pt = rp([at[0] - d * 0.55 - gap / 2, at[1]]), r: Pt = rp([at[0] + d * 0.55 + gap / 2, at[1]]);
  // fingers under each half, thumbs on top: the palms face up, turned a little to the viewer
  return {hands: {l, r}, trueHand: {l: {kind: g.kind, ...g.opts, palm: [-90, 38]}, r: {kind: g.kind, ...g.opts, palm: [-90, 38]}}, obj: {at, gap, d},
    contacts: [{name: 'l hand on its half', side: 'l', at: l, tol: 5}, {name: 'r hand on its half', side: 'r', at: r, tol: 5}], notes: []};
}
/** a swaddled baby in the cradle hold. `head` = the side the head lies on (in the crook of that elbow). */
export function cradle(head: 'l' | 'r' = 'l'): HandPlan {
  const k = sd(head), other = head === 'l' ? 'r' : 'l';
  // the cradling arm: elbow out a little, forearm across under the body, hand cupping the legs on the far side
  // (the baby is drawn as this hand's `hold`, in figure coordinates: over the forearm, under the wrapping fingers)
  const Ec: Pt = [k * 116, -300], Hc: Pt = [-k * 2, -272];
  // the other hand cups the far end (legs and feet) from outside; its elbow stays low and wide so the forearm is short
  const Ho: Pt = [-k * 70, -314], Eo: Pt = [-k * 122, -292];
  const hands = {[head]: Hc, [other]: Ho} as {l: Pt; r: Pt};
  const trueHand = {[head]: {kind: 'hug', gripD: 64, palm: [-90, -30]}, [other]: {kind: 'hug', gripD: 60, palm: [k > 0 ? 0 : 180, -62]}} as unknown as {l: TH; r: TH};
  return {hands, trueHand, elbows: {[head]: Ec, [other]: Eo} as {l?: Pt; r?: Pt}, obj: {head: [k * 50, -352] as Pt, feet: [-k * 56, -308] as Pt, k},
    contacts: [{name: 'the hand under the legs', side: head, at: Hc, tol: 5}, {name: 'the hand over the chest', side: other, at: Ho, tol: 5}], notes: []};
}

/* ------------------------------------------------------------------------------------------------------------------ */
/* 4. a hand on ANOTHER PERSON                                                                                         */
/* ------------------------------------------------------------------------------------------------------------------ */
/** screen point → a figure's own rig units */
export const toLocal = (p: Pt, f: Placed): Pt => rp([((p[0] - f.x) / f.scale) * (f.flip ? -1 : 1), (p[1] - f.y) / f.scale]);
/** a figure's rig point → the screen */
export const toScreen = (p: Pt, f: Placed): Pt => [f.x + p[0] * f.scale * (f.flip ? -1 : 1), f.y + p[1] * f.scale];
/** the arm of a placed figure that is nearest a screen x */
const nearArm = (f: Placed, sx: number): 'l' | 'r' => ((sx > f.x) !== !!f.flip ? 'r' : 'l');
const onePlan = (k: 'l' | 'r', H: Pt, th: TH, contact: Contact, notes: string[], extra: Partial<HandPlan> = {}): HandPlan => {
  const o = k === 'l' ? 'r' : 'l';
  return {hands: {[k]: H, [o]: rest(sd(o))} as {l: Pt; r: Pt}, trueHand: {[k]: th, [o]: {kind: 'relaxed'}} as {l: TH; r: TH}, obj: {}, contacts: [contact], notes, ...extra};
};
/** a handshake between two placed figures: both near hands meet at one point between them, at about elbow height. */
export function handshake(A: Placed, B: Placed): {a: HandPlan; b: HandPlan; meet: Pt} {
  const meet: Pt = [(A.x + B.x) / 2, (A.y + B.y) / 2 - 262 * ((A.scale + B.scale) / 2)];
  const g = gripFor({shape: 'hand'});
  const one = (f: Placed, sgn: number): HandPlan => {
    const notes: string[] = [], k = nearArm(f, meet[0]);
    // each hand stops a little short of the meeting point on its own side: the palms overlap, web to web
    const H = inReach(toLocal([meet[0] + sgn * 7 * f.scale, meet[1]], f), sd(k), notes, 'handshake');
    return onePlan(k, H, {kind: g.kind, gripD: g.opts.gripD, aim: 90}, {name: 'hands meet', side: k, at: H, tol: 8}, notes);
  };
  const a = one(A, A.x < B.x ? -1 : 1), b = one(B, B.x < A.x ? -1 : 1);
  if (Math.abs(A.x - B.x) / ((A.scale + B.scale) / 2) > 330) { a.notes.push('the two are too far apart to shake hands without leaning'); }
  return {a, b, meet};
}
/** A takes B BY THE WRIST (the Anastasis: Adam and Eve are raised by the wrist, never by the fingers). `lift` = how high B's
 *  hand is held, in B's rig units (default at B's chest). */
export function leadByWrist(A: Placed, B: Placed, lift = -376, out = 112): {a: HandPlan; b: HandPlan} {
  const notesA: string[] = [], notesB: string[] = [];
  const mid = (A.x + B.x) / 2, kb = nearArm(B, mid), ka = nearArm(A, mid);
  // B's hand, reached toward A
  // B's hand is lifted toward A with the forearm RISING: if B's forearm pointed straight at A, A's own forearm would cover
  // the very hand it is taking
  const Hb = inReach([sd(kb) * out, lift], sd(kb), notesB, 'the hand that is taken');
  const Ab = armFor(Hb, sd(kb));
  const Gb: Pt = rp(sub(Hb, mul(Ab.u, RIG.wrist + 10)));         // on B's forearm just above the wrist (B's units)
  const Ga = inReach(toLocal(toScreen(Gb, B), A), sd(ka), notesA, 'the hand that takes the wrist');
  // B's forearm direction as A sees it (a flip mirrors it)
  const us: Pt = [Ab.u[0] * (B.flip ? -1 : 1) * (A.flip ? -1 : 1), Ab.u[1]];
  const g = gripFor({shape: 'limb', d: 22 * (B.scale / A.scale)});
  return {
    a: onePlan(ka, Ga, {kind: g.kind, ...g.opts, aim: (Math.atan2(us[1], us[0]) * 180) / Math.PI, thumbTo: (Math.atan2(us[1], us[0]) * 180) / Math.PI}, {name: 'the hand is on the wrist', side: ka, at: Ga, tol: 7}, notesA),
    b: onePlan(kb, Hb, {kind: 'relaxed', flex: 10}, {name: 'the taken hand', side: kb, at: Hb, tol: 5}, notesB, {elbows: {[kb]: Ab.E} as {l?: Pt; r?: Pt}}),
  };
}
/** A lays a hand on B's shoulder (comfort, sending, blessing). */
export function handOnShoulder(A: Placed, B: Placed): {a: HandPlan} {
  const notes: string[] = [], k = nearArm(A, B.x), kb = nearArm(B, A.x);
  const sh = toScreen([sd(kb) * (RIG.shX - 14), RIG.shY + 20], B);   // below the beard line, on the near shoulder
  const H = inReach(toLocal(sh, A), sd(k), notes, 'hand on the shoulder');
  const g = gripFor({shape: 'surface', d: 70});
  return {a: onePlan(k, H, {kind: g.kind, ...g.opts, palm: [90, -62]}, {name: 'the palm is on the shoulder', side: k, at: H, tol: 7}, notes)};
}

/* ------------------------------------------------------------------------------------------------------------------ */
/* 5. one hand with one object, from the grip library                                                                  */
/* ------------------------------------------------------------------------------------------------------------------ */
/** one hand holds a thing at `at`; the other arm hangs (or takes `other`). */
export function oneHand(k: 'l' | 'r', at: Pt, th: TH, other?: {at: Pt; th: TH}): HandPlan {
  const notes: string[] = [], o = k === 'l' ? 'r' : 'l';
  const H = inReach(at, sd(k), notes, `${k} hand`);
  const Ho = other ? inReach(other.at, sd(o), notes, `${o} hand`) : rest(sd(o));
  return {hands: {[k]: H, [o]: Ho} as {l: Pt; r: Pt}, trueHand: {[k]: th, [o]: other?.th ?? {kind: 'relaxed'}} as {l: TH; r: TH}, obj: {at: H},
    contacts: [{name: `${k} hand on its object`, side: k, at: H, tol: 7}], notes};
}

/** the part of a plan a <Person> / <LampRig> takes */
export const rigProps = (p: HandPlan) => ({hands: p.hands, trueHand: p.trueHand, ...(p.elbows ? {elbows: p.elbows} : {}), ...(p.palmOut ? {palmOut: p.palmOut} : {})});
