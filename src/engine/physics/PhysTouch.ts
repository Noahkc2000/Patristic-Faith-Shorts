/* PEOPLE + BAKED PHYSICS (Ultra T16) - the hands of the touch system (src/engine/contact) placed on things whose motion
   comes from a physics bake. The thing moves by physics; the hand is solved onto it; the body follows the hand.

     flipTable        a man heaves a table over (John 2:15): both hands under the near edge until it is past its balance
                      point, then they come off and the table goes by itself
     rollStoneBaked   the stone-rolling man of the touch system on the baked stone (it rocks, rolls, runs into its seat) */
import {Touch, StoneMotion, Side, makeRollStone, marksFor, mkBody, handOn, fromArm, seg, mj, reachU, Pt, walker} from '../contact/Touch';
import {planRoute} from '../motion/Locomotion';
import {Bake, bakeAt} from './Bake';
import {FLIP, ROLL, STONE, TABLE} from './scenes';
import tableJson from './baked/tableFlip.json';
import stoneJson from './baked/stoneRoll.json';

export const TABLE_BAKE = tableJson as unknown as Bake;
export const STONE_BAKE = stoneJson as unknown as Bake;

/* ---------------- the table ---------------- */
const rot = (p: Pt, deg: number): Pt => { const a = (deg * Math.PI) / 180; return [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)]; };
/** a point of the table (its own frame: origin on the floor under its middle) in the stage at time t */
export const tablePoint = (t: number, q: Pt): Pt => { const s = bakeAt(TABLE_BAKE, 'table', t), r = rot(q, s.a); return [s.x + r[0], s.y + r[1]]; };
/** where the near hand holds: under the near edge of the top */
export const TABLE_GRIP: Pt = [-TABLE.w / 2 + 5, -TABLE.h + TABLE.top - 1];
export const FLIP_T = {reach0: 0.04, on: FLIP.t0 - 0.1, off: FLIP.t0 + FLIP.heave, end: FLIP.t0 + FLIP.heave + 0.85};
export const FLIP_FEET = -318, FLIP_STEP = 70;
// he steps INTO the heave (one long step), or the edge would leave his reach before the table is past its balance point
const flipRoute = planRoute({t0: FLIP.t0 + 0.02, x0: FLIP_FEET, legs: [{to: FLIP_FEET + FLIP_STEP, style: 'brisk', maxStep: 90}], seed: 161});
export const FLIP_ROUTE_END = flipRoute.tEnd;

export const flipTable: Touch = {
  id: 'flipTable', title: 'turning a table over', note: 'he bends to the edge, the hands are ON it before it moves, they stay on until it is past its balance point, then it goes by itself',
  verse: 'John 2:15', dur: 4.0, view: [-640, 820], cast: ['flipper'], armsOver: ['flipper'],
  at: (t) => {
    const bend = reachU(seg(t, FLIP_T.reach0, FLIP_T.on));
    const up0 = Math.pow(seg(t, FLIP.t0, FLIP_T.off), 2);                      // the same curve as the table (slow, then fast)
    // follow-through: the heave is fastest at the moment the edge leaves the hands, and a body does not stop dead: it
    // carries on a little past upright (at the same speed at first) and comes back within a quarter of a second
    const since = t - FLIP_T.off, up = up0 + (since > 0 ? (2 / FLIP.heave) * since * Math.exp(-since / 0.06) : 0);
    const rec = mj(seg(t, FLIP_T.off + 0.1, FLIP_T.end + 0.5));
    // wind-up: he sinks a little more just before the heave; the legs and back straighten AS the edge rises
    const dipK = Math.sin(Math.PI * seg(t, FLIP.t0 - 0.22, FLIP.t0 + 0.12));
    const w = walker(flipRoute, t);
    const lean = (5 * bend + 11 * up) * (1 - rec);
    const P = mkBody(t, 161, w.x, 1, {
      hinge: (30 + 5 * dipK) * bend * (1 - 0.92 * up),
      drop: (40 + 10 * dipK) * bend * (1 - up),
      pitch: 0.16 * bend * (1 - up) - 0.05 * up * (1 - rec), lookY: 0.25 * bend * (1 - up), lookX: 0.5 * rec,
    }, {feet: {...w.feet, lean}});
    const grip = tablePoint(t, TABLE_GRIP);
    const hr = handOn(P, 'r', grip, t, [FLIP_T.reach0, FLIP_T.on, FLIP_T.off, FLIP_T.end], {bow: 0.16});
    const far = bend > 0.03 && rec < 0.97 ? fromArm(P, [10, -340 + 30 * (1 - up) * bend]) : undefined;
    return {
      actors: {flipper: {body: P, hand: {l: far, r: hr.p}, shape: {l: 'open', r: hr.held ? 'grip' : 'open'}, behind: {l: !!far},
        expr: t > FLIP_T.on - 0.05 && t < FLIP_T.off + 0.5 ? 'determined' : t >= FLIP_T.off + 0.5 ? 'stern' : undefined}},
      things: {grip, up, held: hr.held},
      marks: hr.p ? [{who: 'flipper', side: 'r', name: 'the table edge', at: hr.p, held: hr.held}] : [],
      phase: t < FLIP_T.reach0 ? 'before' : t < FLIP_T.on ? 'approach' : t < FLIP.t0 ? 'contact' : t < FLIP_T.off ? 'load' : t < FLIP_T.end ? 'release' : 'after', load: up,
    };
  },
};

/* ---------------- the stone ---------------- */
const FR = STONE_BAKE.fps;
const stoneTrack = (() => {
  const n = STONE_BAKE.frames + 1, rolled: number[] = [], xs: number[] = [];
  let mx = 0, tStop = STONE_BAKE.frames / FR;
  // where the two rocks have left it when the real push starts: that little is still "rock" (the body takes it), and it is
  // handed over to "rolled" (the feet take it) smoothly over the first second and a half - never in one frame
  const xGo = bakeAt(STONE_BAKE, 'stone', ROLL.go).x - STONE.x0;
  for (let f = 0; f < n; f++) {
    const t = f / FR, x = bakeAt(STONE_BAKE, 'stone', t).x - STONE.x0;
    xs.push(x);
    if (t >= ROLL.go) mx = Math.max(mx, x - xGo * (1 - mj(seg(t, ROLL.go, ROLL.go + 1.5))));
    rolled.push(mx);
    if (x > STONE.travel - 12 && tStop > t) tStop = t;
  }
  return {rolled, xs, tStop, total: mx};
})();
const samp = (a: number[], t: number) => { const f = Math.max(0, Math.min(a.length - 1.001, t * FR)), i = Math.floor(f), k = f - i; return a[i] + (a[i + 1] - a[i]) * k; };
export const STONE_T = {stop: stoneTrack.tStop, off: stoneTrack.tStop + 0.7, end: stoneTrack.tStop + 1.3, total: stoneTrack.total};
export const stoneMotion: StoneMotion = {
  rolled: (t) => samp(stoneTrack.rolled, t),
  // after the hands are off, the stone's roll-back into its seat is the stone's own business (the body must not lean with it)
  rock: (t) => (samp(stoneTrack.xs, t) - samp(stoneTrack.rolled, t)) * (1 - mj(seg(t, STONE_T.off, STONE_T.off + 0.05))),
  turn: (t) => bakeAt(STONE_BAKE, 'stone', t).a,
  cy: (t) => bakeAt(STONE_BAKE, 'stone', t).y,
  total: stoneTrack.total, tStop: STONE_T.stop, tOff: STONE_T.off, tEnd: STONE_T.end, dur: STONE_BAKE.frames / FR,
};
export const rollStoneBaked: Touch = makeRollStone(stoneMotion, 'rollStoneBaked');

/* ---------------- hauling a net over the side of a boat ----------------
   He stands on the stern deck, facing the rail. The net comes up over the rail at knee height and runs up to his hands;
   one hand grips far out and pulls it up and back to the body while the other, open, goes forward along it. The net
   moves ONLY while a closed hand moves. Behind him the slack falls onto the deck in a heap. (stage frame: the deck is
   y = 0 under his feet, the boat's own frame; the boat itself leans - see Net.ts) */
export const NET = {rail: [264, -238] as Pt, pivot: [-206, 130] as Pt, water: 130, anchor: [600, 1180] as Pt, pile: [-190, 0] as Pt, feet: 0};
const netLineY = (x: number) => -300 + (x - 86) * 0.5;          // the line the hands work along: it rises away from the rail
// `end` falls where one hand has just finished a pull and the other has gone forward again, so no pull is cut short
const NET_T = {per: 1.3, go: 0.9, end: 0.9 + 1.3 * 4.48};
const NET_PULL = {r: 88, l: 68};
const netCyc = (tt: number, side: Side) => {
  const sh = side === 'l' ? 0.5 : 0, q = (Math.min(tt, NET_T.end) - NET_T.go) / NET_T.per - sh;
  if (q < 0) return {n: 0, pull: 0, back: 1, held: false, u: 0};
  const n = Math.floor(q), u = q - n;
  return {n, pull: u < 0.46 ? mj(u / 0.46) : 1, back: u >= 0.5 ? mj((u - 0.5) / 0.44) : 0, held: u < 0.5 && tt < NET_T.end, u};
};
/** how much net has come over the rail by time t */
export const netHauled = (t: number) => (['r', 'l'] as Side[]).reduce((s, side) => { const c = netCyc(t, side); return s + (c.n + c.pull) * NET_PULL[side]; }, 0);
export const netWork = (t: number) => mj(seg(t, 0.4, NET_T.go)) * (1 - mj(seg(t, NET_T.end, NET_T.end + 0.6)));
export const haulOverSide: Touch = {
  id: 'haulOverSide', title: 'hauling a net over the side', note: 'the net moves only while a closed hand moves; the boat leans to the load and nods with every pull', verse: 'Luke 5:6', dur: 8, view: [-760, 590], cast: ['fisher'], armsOver: ['fisher'],
  at: (t) => {
    const cr = netCyc(t, 'r'), cl = netCyc(t, 'l'), work = netWork(t);
    const rock = (cr.held ? Math.sin((Math.PI * cr.u) / 0.5) : 0) + (cl.held ? 0.8 * Math.sin((Math.PI * cl.u) / 0.5) : 0);
    const P = mkBody(t, 171, NET.feet, 1, {lean: -4 * work - 4 * rock * work, hinge: 13 * work - 6 * rock * work, drop: 9 * work, lookY: 0.3});
    const pos = (side: Side, c: ReturnType<typeof netCyc>): Pt => {
      const front = side === 'r' ? 172 : -4, len = NET_PULL[side];
      const x = c.u < 0.5 ? front - len * c.pull : front - len * (1 - c.back);
      const liftOff = c.u >= 0.5 && c.back < 1 ? -10 * Math.sin(Math.PI * c.back) : 0;
      return fromArm(P, [x, netLineY(x) + liftOff]);
    };
    const pr = pos('r', cr), pl = pos('l', cl);
    const k: [number, number, number, number] = [0.3, NET_T.go, NET_T.end + 0.3, NET_T.end + 0.9];
    const hr0 = handOn(P, 'r', pr, t, k), hl0 = handOn(P, 'l', pl, t, [k[0] + 0.1, k[1], k[2], k[3]]);
    const hr = {...hr0, held: hr0.held && cr.held}, hl = {...hl0, held: hl0.held && cl.held};
    return {
      actors: {fisher: {body: P, hand: {l: hl.p, r: hr.p}, shape: {l: cl.held ? 'grip' : 'open', r: cr.held ? 'grip' : 'open'}, expr: 'determined'}},
      things: {hauled: netHauled(t), ropeR: hr.p ?? pr, ropeL: hl.p ?? pl, heldR: cr.held, heldL: cl.held, work},
      marks: marksFor('fisher', 'the net', {l: hl, r: hr}), phase: t < 0.3 ? 'before' : t < NET_T.go ? 'approach' : t < NET_T.end ? 'work' : 'release', load: work,
    };
  },
};
