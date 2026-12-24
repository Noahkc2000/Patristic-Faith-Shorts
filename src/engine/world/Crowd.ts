/* CROWD — background people who each have their own business (Ultra T22, 2026-12-19, opt-in).

   Plain words: until now a background person was "a walker" or "a member of a standing group", made per video. Here a whole
   place is filled from ONE plan:

     const plan = planCrowd({place: 'market', hour: 'morning', shot: 'WS', seed: 7, floor, cam, dur: 10});
     characters = [...heroes, ...crowdChars3(plan, t, cam)]            // Crowd3D.tsx draws them on the 3D floor

   1. HOW MANY comes from the density planner (Density.ts planDensity). If it says QUIET, the plan is empty and says why.
   2. WHO comes from the casting helper (Casting.ts castPerson): period dress by role, nobody with the same face.
   3. WHAT EACH ONE DOES is their BUSINESS: walking through (alone, two abreast, an adult with a child, with a load),
      talking in a small group, buying and selling, waiting, praying, working. Each has their own seed, pace and rhythm.
   4. WHERE comes from the FLOOR you describe once per set: lanes people walk along, spots where they stop, the place the
      story's own people keep clear. Nobody stands in the subject's space, behind the subject's head or walks in front.
   5. WHERE THEY LOOK is worked out from what they attend to and from the camera: a person whose business faces the lens is
      turned a little aside or looks down, so nobody stares at the viewer.
   6. SMALL STORIES (a boat crossing, a child after a goat, a woman drawing water, a led donkey, doves) are planned with it
      and count against the same motion budget.

   Everything is a pure function of (plan, time, camera): the same seed gives the same crowd on every render. */
import {planDensity, type DensityPlan, type ExtraRole, type Hour, type Mood, type PlaceKind, type ShotPurpose, type ShotSize} from './Density';
import {castPerson, castDistance, isCastPeriod, CAST_PERIODS, type CastPerson, type CastRole, type CastClass, type CastEra} from '../../characters/Casting';
import {planRoute, routeAt, followRoute, type Route, type Load, type LocoFrame, type MoodName, type RouteLeg} from '../motion/Locomotion';
import type {GaitName} from '../motion/Gait';
import {figureFit} from '../../characters/Proportions';
import {camBasis3, toCam3, type V3} from '../light/LightPlan3';
import {h01} from './Ground2D';

/* ------------------------------------------------ 1. the floor ------------------------------------------------ */
/** a floor point: world x and z in metres, the SET's own axes (the same numbers as a Char3 `pos`) */
export type P2 = [number, number];
export type CrowdCam = {pos: V3; target: V3; fov: number};
/** a line people walk along, both ways. Its two ends must be out of the picture (or hidden), because people come and go there. */
export type Lane = {id: string; a: P2; b: P2; /** corners between a and b (a way that bends) */ via?: P2[]; /** metres, the walkable width */ width: number; /** share of the walkers */ weight?: number; /** 1 = only a to b, -1 = only b to a */ oneWay?: 1 | -1;
  /** the b end is IN the picture (a pier end, a barrier): people walk there from a, stand a while, turn round and come back */ turnAtB?: boolean;
  /** BOTH ends are in the picture (from one stall across to another): each person walks there, stands a while, walks back and stays. Nobody appears or vanishes. */ stay?: boolean};
export type SpotKind = 'talk' | 'trade' | 'wait' | 'pray' | 'work';
export type WorkKind = 'mendNet' | 'sweep' | 'guard' | 'sort';
export type Spot = {
  id: string; at: P2; kind: SpotKind;
  /** what the people here attend to: the buyers' side of the goods, the sanctuary, the lake, the net (default: the nearest lane) */ face?: P2;
  work?: WorkKind; /** how many people (talk 2-4, trade 2-3) */ people?: number; role?: ExtraRole;
  /** prop kit ids laid out here (trade: the goods) */ goods?: string[];
};
export type CrowdFloor = {
  /** ground height at a floor point (steps, a beach that slopes) */ y: (x: number, z: number) => number;
  lanes: Lane[]; spots: Spot[];
  /** the story's own people: nobody stands or walks within r metres */ keep: {at: P2; r: number}[];
  /** things everybody walks round (a pillar, a stall, the fire) */ blocks?: {at: P2; r: number}[];
  /** open ground where people may stand (a ring of corner points). The planner finds free places in it itself: spread over the
   *  PICTURE, clear of the lanes, nobody behind anybody. Hand-placed `spots` are then only needed for a stall, a job or a place of prayer. */
  areas?: {id: string; poly: P2[]}[];
  /** things that lie about (prop kit ids): a heap of net between two menders, a jar by a door */ props?: {id: string; at: P2}[];
};

/* ------------------------------------------------ 2. people and what they do ------------------------------------------------ */
export type Carry = 'none' | 'headJar' | 'basket' | 'sack' | 'staff' | 'jug' | 'fishBasket';
export type LoreKind = 'pharisee' | 'scribe' | 'priest' | 'levite';
export type CrowdBody = {
  sex: 'm' | 'f'; age: number; child: boolean; /** metres */ heightM: number;
  /** from the casting helper (everyone who is not a named type) */ cast?: CastPerson;
  /** a researched type from src/lore/loreCast.tsx; at most one of each in a crowd, because they share a face */ lore?: LoreKind;
};
export type Says = [number, number][];
export type Business =
  | {kind: 'walk'; lane: string; /** the way they walk, already moved to their own side of the lane */ path: P2[]; /** metres to the side of the lane's middle */ off: number; /** a lane with both ends in the picture: one trip there and back, never vanishing */ stay?: boolean; route: Route; /** seconds for the whole way, and how far into it they are at t = 0 */ T: number; shift: number;
     carry: Carry; style: GaitName | MoodName; /** metres a second */ speed: number; /** people who walk together share a unit */ unit: string; /** the companion they talk to (undefined = alone) */ partner?: string}
  | {kind: 'talk'; spot: string; says: Says; partners: string[]}
  | {kind: 'trade'; spot: string; part: 'vendor' | 'buyer'; says: Says; partners: string[]; goods: P2}
  | {kind: 'wait'; spot: string; watches: P2[]; carry: Carry}
  | {kind: 'pray'; spot: string; toward: P2}
  | {kind: 'work'; spot: string; work: WorkKind; toward: P2};
export type CrowdPerson = {id: string; seed: number; role: ExtraRole; body: CrowdBody; /** where they stand (walkers: where their way starts) */ at: P2; business: Business};

export type StorySpec =
  | {kind: 'boatCrossing'; /** water points [x, z] */ from: P2; to: P2; /** m/s (a small boat under sail in a light wind: 1.5-3) */ speed?: number; t0?: number; oars?: boolean}
  | {kind: 'childChasesGoat'; /** the goat's stops, 3 or more floor points */ path: P2[]; t0?: number}
  | {kind: 'drawsWater'; /** the well mouth */ at: P2; /** which side of the well she stands on in the picture: -1 left (default), 1 right */ side?: 1 | -1}
  | {kind: 'ledAnimal'; animal: 'donkey' | 'sheep' | 'goat'; /** from a point out of the picture to where they stop and stand; must run ACROSS the picture */ from: P2; to: P2; t0?: number}
  | {kind: 'doves'; at: P2; n?: number; /** metres */ spread?: number};
export type Story = {id: string; seed: number; spec: StorySpec; /** moving things it adds to the motion budget */ movers: number; bodies: CrowdBody[]};

export type CrowdSpec = {
  place: PlaceKind; hour: Hour; mood?: Mood; shot: ShotSize; purpose?: ShotPurpose; solitary?: boolean; sabbath?: boolean; festival?: boolean;
  weather?: 'clear' | 'wind' | 'rain' | 'storm' | 'heat';
  floor: CrowdFloor; cam: CrowdCam; seed: number;
  /** seconds the shot lasts (default 12) */ dur?: number;
  /** the people's period: one of the fifteen older eras, or (top-tier worlds, 2026-12-24) one of the six later period cards ('byzantium', 'medieval_west', 'reformation', 'c18_c19', 'c20', 'today').
      A later period dresses everyone from its card and leaves out the Judean lore figures; read `plan.notes` */
  era?: CastEra; /** a later period only: the year, which picks the card's phase (none = the period's best-known phase) */ year?: number;
  /** leave children out (their smaller bodies are an Ultra T08 look that waits for the owner's yes) */ children?: boolean;
  stories?: StorySpec[];
  /** the story's own cast: nobody in the crowd may look like them */ avoid?: CastPerson[];
  /** say how many people instead of asking the planner (the planner still decides QUIET) */ count?: number;
};
export type CrowdPlan = {
  spec: CrowdSpec; density: DensityPlan; quiet: boolean; why: string[]; notes: string[];
  people: CrowdPerson[]; stories: Story[]; dur: number; seed: number;
};

/* ------------------------------------------------ 3. small maths ------------------------------------------------ */
const U = 400;                                                      // rig units in a metre
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const dist2 = (a: P2, b: P2) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const W = 1080, H = 1920;
/** floor directions of the camera: to its right, and away from it (both level, unit length) */
export function camFloor(cam: CrowdCam): {right: P2; away: P2} {
  const b = camBasis3(cam), fl = Math.hypot(b.f[0], b.f[2]) || 1, rl = Math.hypot(b.r[0], b.r[2]) || 1;
  return {right: [b.r[0] / rl, b.r[2] / rl], away: [b.f[0] / fl, b.f[2] / fl]};
}
/** where a world point lands in the 1080 x 1920 picture, how far it is, and the pixels in a metre there */
export function crowdProject(cam: CrowdCam, p: V3) {
  const c = toCam3(cam, p), f = H / 2 / Math.tan((cam.fov * Math.PI) / 360), z = Math.max(0.05, c[2]);
  return {x: W / 2 + (c[0] / z) * f, y: H / 2 - (c[1] / z) * f, depth: c[2], ppm: f / z};
}
/** the floor height, smoothed over a short step so a body does not pop up a stair riser in one frame */
export const floorY = (fl: CrowdFloor, x: number, z: number, along?: P2) => {
  if (!along) return fl.y(x, z);
  let s = 0; const n = 5;
  for (let i = 0; i < n; i++) { const k = (i / (n - 1) - 0.5) * 0.7; s += fl.y(x + along[0] * k, z + along[1] * k); }
  return s / n;
};
/** where the woman at the well stands: beside it, so she is seen whole and turned toward it */
export function wellStand(spec: Extract<StorySpec, {kind: 'drawsWater'}>, cam: CrowdCam): {at: P2; side: 1 | -1} {
  const {right, away} = camFloor(cam), side = spec.side ?? -1;
  return {at: [spec.at[0] + right[0] * side * 0.98 + away[0] * 0.12, spec.at[1] + right[1] * side * 0.98 + away[1] * 0.12], side};
}
/** when each walker's left foot lands (seconds), measured from the plan the way the picture will show it */
export function walkSteps(plan: CrowdPlan, cam: CrowdCam, fps = 30): Map<string, number[]> {
  const steps = new Map<string, number[]>(), last = new Map<string, boolean>();
  for (let fI = 0; fI <= Math.round(plan.dur * fps); fI++) {
    const t = fI / fps;
    for (const n of crowdAt(plan, t, cam)) {
      if (!n.active || !n.loco || !n.moving) { last.delete(n.id); continue; }
      const pl = n.loco.l.planted, was = last.get(n.id);
      if (was === false && pl) { if (!steps.has(n.id)) steps.set(n.id, []); steps.get(n.id)!.push(t); }
      last.set(n.id, pl);
    }
  }
  return steps;
}
/** pairs of walkers whose left feet land together time after time */
export function inStepPairs(steps: Map<string, number[]>, fps = 30): [string, string][] {
  const ids = [...steps.keys()], out: [string, string][] = [];
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
    const a = steps.get(ids[i])!, b = steps.get(ids[j])!; if (a.length < 3 || b.length < 3) continue;
    const near = a.filter((x) => b.some((y) => Math.abs(x - y) <= 1.01 / fps)).length;
    if (near >= Math.min(a.length, b.length) * 0.7) out.push([ids[i], ids[j]]);
  }
  return out;
}
/** The floor point that appears at a place in the picture (px, 1080 x 1920): use it to lay a floor out from a still. */
export function crowdUnproject(cam: CrowdCam, sx: number, sy: number, y: (x: number, z: number) => number = () => 0): P2 | null {
  const f = [cam.target[0] - cam.pos[0], cam.target[1] - cam.pos[1], cam.target[2] - cam.pos[2]], fl = Math.hypot(f[0], f[1], f[2]) || 1, F = [f[0] / fl, f[1] / fl, f[2] / fl];
  const rl = Math.hypot(F[2], F[0]) || 1, Rr = [-F[2] / rl, 0, F[0] / rl], Up = [Rr[1] * F[2] - Rr[2] * F[1], Rr[2] * F[0] - Rr[0] * F[2], Rr[0] * F[1] - Rr[1] * F[0]];
  const foc = 960 / Math.tan((cam.fov * Math.PI) / 360), u = (sx - 540) / foc, v = (960 - sy) / foc;
  const d = [F[0] + Rr[0] * u + Up[0] * v, F[1] + Rr[1] * u + Up[1] * v, F[2] + Rr[2] * u + Up[2] * v];
  // walk out along the line of sight until it meets the floor (the floor may have steps or a pier), then close in on the meeting point
  const hAt = (k: number) => cam.pos[1] + d[1] * k - y(cam.pos[0] + d[0] * k, cam.pos[2] + d[2] * k);
  let k0 = 0.3, k1 = -1;
  for (let k = 0.5; k < 400; k += k < 30 ? 0.12 : k < 120 ? 0.5 : 2) { if (hAt(k) <= 0) { k1 = k; break; } k0 = k; }
  if (k1 < 0) return null;
  for (let i = 0; i < 26; i++) { const m = (k0 + k1) / 2; if (hAt(m) <= 0) k1 = m; else k0 = m; }
  return [cam.pos[0] + d[0] * k1, cam.pos[2] + d[2] * k1];
}
/** a lane's line moved `off` metres to one side, in the direction it is walked */
export function laneLine(lane: Lane, dir: 1 | -1, off: number): P2[] {
  const pts = [lane.a, ...(lane.via ?? []), lane.b], n = pts.length;
  const out = pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
    return [p[0] - (dz / l) * off, p[1] + (dx / l) * off] as P2;
  });
  return dir > 0 ? out : out.reverse();
}
export const pathLen = (path: P2[]) => path.slice(1).reduce((s, p, i) => s + dist2(path[i], p), 0);
/** the point `d` metres along a way and the direction walked there (turned gradually over about a metre at a corner) */
export function pathAt(path: P2[], d: number): {p: P2; along: P2} {
  let acc = 0;
  const dirs = path.slice(1).map((q, i) => { const l = dist2(path[i], q) || 1; return [(q[0] - path[i][0]) / l, (q[1] - path[i][1]) / l] as P2; });
  for (let i = 0; i < path.length - 1; i++) {
    const l = dist2(path[i], path[i + 1]);
    if (d <= acc + l || i === path.length - 2) {
      const k = clamp((d - acc) / (l || 1), -0.05, 1.05), p: P2 = [lerp(path[i][0], path[i + 1][0], k), lerp(path[i][1], path[i + 1][1], k)];
      let al = dirs[i];
      const toEnd = acc + l - d, fromStart = d - acc, R = 0.7;
      if (i < dirs.length - 1 && toEnd < R) { const u = 0.5 * (1 - toEnd / R), n = dirs[i + 1]; al = [lerp(al[0], n[0], u), lerp(al[1], n[1], u)]; }
      else if (i > 0 && fromStart < R) { const u = 0.5 * (1 - fromStart / R), n = dirs[i - 1]; al = [lerp(al[0], n[0], u), lerp(al[1], n[1], u)]; }
      const ll = Math.hypot(al[0], al[1]) || 1;
      return {p, along: [al[0] / ll, al[1] / ll]};
    }
    acc += l;
  }
  return {p: path[path.length - 1], along: dirs[dirs.length - 1] ?? [1, 0]};
}
const polyDist = (p: P2, path: P2[]) => { let d = 1e9; for (let i = 0; i < path.length - 1; i++) d = Math.min(d, segDist(p, path[i], path[i + 1])); return d; };
const segDist = (p: P2, a: P2, b: P2) => { const dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz || 1, u = clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / L2); return Math.hypot(p[0] - a[0] - dx * u, p[1] - a[1] - dz * u); };

/* ------------------------------------------------ 4. casting by role ------------------------------------------------ */
type RoleCast = {sex?: 'm' | 'f'; fShare?: number; age: [number, number]; role?: CastRole; cls?: CastClass; lore?: LoreKind};
const ROLE_CAST: Record<ExtraRole, RoleCast> = {
  man: {sex: 'm', age: [20, 55]}, woman: {sex: 'f', age: [18, 50]}, elder: {fShare: 0.3, age: [62, 78]}, child: {fShare: 0.5, age: [6, 11]},
  fisherman: {sex: 'm', age: [18, 55], role: 'fisherman'}, vendor: {fShare: 0.3, age: [25, 60], role: 'merchant'}, buyer: {fShare: 0.6, age: [18, 55]},
  porter: {sex: 'm', age: [18, 40], role: 'servant', cls: 'poor'}, waterCarrier: {sex: 'f', age: [16, 40]}, shepherd: {sex: 'm', age: [16, 50], role: 'shepherd'},
  pharisee: {sex: 'm', age: [35, 60], lore: 'pharisee'}, scribe: {sex: 'm', age: [30, 60], lore: 'scribe'}, priest: {sex: 'm', age: [30, 50], lore: 'priest'}, levite: {sex: 'm', age: [25, 50], lore: 'levite'},
  soldier: {sex: 'm', age: [20, 40]}, traveller: {fShare: 0.25, age: [20, 55], role: 'traveller'}, beggar: {fShare: 0.2, age: [30, 70], role: 'beggar', cls: 'poor'},
  pilgrim: {fShare: 0.4, age: [18, 60], role: 'traveller'}, mourner: {fShare: 0.6, age: [20, 65]}, watchman: {sex: 'm', age: [20, 50]}, farmer: {sex: 'm', age: [18, 55], role: 'farmer'},
};
const LORE_H = 1.66;
function bodyFor(role: ExtraRole, seed: number, era: CastEra, have: CastPerson[], lores: Set<LoreKind>, year?: number): CrowdBody {
  const R = ROLE_CAST[role], u = (i: number) => h01(seed, 60 + i);
  const sex: 'm' | 'f' = R.sex ?? (u(1) < (R.fShare ?? 0.4) ? 'f' : 'm'), age = Math.round(lerp(R.age[0], R.age[1], u(2)));
  // the lore figures (Pharisee, scribe, priest, Levite) are people of Roman Judea: in a later period that role is an ordinary person of the period
  const late = isCastPeriod(era);
  if (R.lore && !late && !lores.has(R.lore)) { lores.add(R.lore); return {sex: 'm', age, child: false, heightM: LORE_H, lore: R.lore}; }
  // best of several tries: the one least like anyone already cast
  let best: CastPerson | null = null, bestD = -1;
  for (let k = 0; k < 10; k++) {
    const c = castPerson({era, ...(late && year != null ? {year} : {}), sex, age, role: R.lore ? 'traveller' : late && role === 'soldier' ? 'soldier' : R.role, cls: R.cls, seed: seed * 13 + k * 101});
    let d = 99; for (const o of have) d = Math.min(d, castDistance(c, o));
    if (d > bestD) { best = c; bestD = d; }
    if (d >= 6) break;
  }
  have.push(best as CastPerson);
  return {sex, age, child: age < 14, heightM: (best as CastPerson).heightM, cast: best as CastPerson};
}

/* ------------------------------------------------ 5. the plan ------------------------------------------------ */
const NO_TALK: ExtraRole[] = ['child', 'porter', 'waterCarrier', 'beggar'];
const carryFor = (role: ExtraRole, b: CrowdBody, u: number): Carry =>
  role === 'waterCarrier' ? 'headJar' : role === 'porter' ? 'sack' : role === 'fisherman' ? (u < 0.6 ? 'fishBasket' : 'none')
  : role === 'elder' ? (u < 0.6 ? 'staff' : 'none') : role === 'vendor' ? 'basket' : role === 'buyer' ? (u < 0.55 ? 'basket' : u < 0.7 ? 'jug' : 'none')
  : role === 'woman' ? (u < 0.3 ? 'basket' : u < 0.42 ? 'jug' : 'none') : role === 'traveller' || role === 'pilgrim' || role === 'shepherd' ? (u < 0.5 ? 'staff' : 'none') : b.child ? 'none' : 'none';
/** What a person of a LATER period carries. The planner's business is that of the ancient world, so the thing is made safe: nobody carries a jar on the head
    (a jug in the hand; from 1700 on a basket), and in the last hundred years nobody carries a clay jug or a traveller's staff (an old person keeps a stick). */
const carryIn = (c: Carry, era: CastEra, role: ExtraRole): Carry => {
  if (!isCastPeriod(era)) return c;
  const modern = era === 'c20' || era === 'today';
  return c === 'headJar' ? (modern || era === 'c18_c19' ? 'basket' : 'jug') : modern && c === 'jug' ? 'basket' : modern && c === 'staff' && role !== 'elder' ? 'none' : c;
};
const loadFor = (c: Carry): Load | undefined =>
  c === 'headJar' ? {kind: 'head', mass: 0.22} : c === 'sack' ? {kind: 'shoulder', mass: 0.3, side: 'r'} : c === 'basket' || c === 'fishBasket' || c === 'jug' ? {kind: 'oneHand', mass: 0.08, side: 'r'}
  : c === 'staff' ? {kind: 'staff', side: 'r'} : undefined;
const styleFor = (b: CrowdBody, c: Carry, mood: Mood, u: number): GaitName | MoodName =>
  b.child ? 'child8' : b.age >= 70 ? (c === 'staff' ? 'withCane' : 'aged') : b.age >= 62 ? 'elder' : c === 'sack' ? 'burdened'
  : mood === 'tense' || mood === 'danger' ? (u < 0.5 ? 'hurried' : 'brisk') : mood === 'grief' ? 'grief' : mood === 'sacred' || mood === 'awe' ? (u < 0.5 ? 'stroll' : 'humble')
  : u < 0.5 ? 'normal' : u < 0.78 ? 'stroll' : u < 0.9 ? 'brisk' : 'weary';
const NATURAL: Record<string, number> = {normal: 1.25, stroll: 0.95, brisk: 1.6, weary: 0.8, elder: 0.85, aged: 0.8, withCane: 0.65, burdened: 0.8, child8: 1.1, hurried: 1.8, grief: 0.7, humble: 0.9};

/** talk turns: who speaks when, never two at once, a short gap between */
function turns(n: number, seed: number, from: number, to: number): Says[] {
  const out: Says[] = Array.from({length: n}, () => []);
  let t = from + h01(seed, 1) * 1.2, last = -1, i = 0;
  while (t < to) {
    let who = Math.floor(h01(seed, 10 + i) * n); if (who === last) who = (who + 1) % n;
    const len = 1.4 + h01(seed, 40 + i) * 2.2;
    out[who].push([t, t + len]); t += len + 0.25 + h01(seed, 70 + i) * 0.6; last = who; i++;
  }
  return out;
}
/** places round a centre for a small group, opened TO the camera: nobody stands on the far side facing the lens */
function ring(c: P2, n: number, cam: CrowdCam, seed: number, R?: number): P2[] {
  const {right, away} = camFloor(cam), r = R ?? 0.5 + 0.1 * n;
  const base = n === 2 ? [95, 262] : n === 3 ? [62, 178, 296] : [52, 128, 232, 308];
  return base.slice(0, n).map((deg, i) => {
    const a = ((deg + (h01(seed, 20 + i) - 0.5) * 34) * Math.PI) / 180, rr = r * (0.9 + 0.22 * h01(seed, 30 + i));
    return [c[0] + (Math.sin(a) * right[0] + Math.cos(a) * away[0]) * rr, c[1] + (Math.sin(a) * right[1] + Math.cos(a) * away[1]) * rr] as P2;
  });
}

export function planCrowd(spec: CrowdSpec): CrowdPlan {
  const density = planDensity({place: spec.place, hour: spec.hour, mood: spec.mood, shot: spec.shot, purpose: spec.purpose, solitary: spec.solitary, sabbath: spec.sabbath, festival: spec.festival, weather: spec.weather});
  const dur = spec.dur ?? 12, seed = spec.seed, fl = spec.floor, cam = spec.cam, era = spec.era ?? 'herodianJudea', mood = spec.mood ?? 'ordinary';
  const base: CrowdPlan = {spec, density, quiet: density.quiet, why: [...density.why], notes: [...density.notes], people: [], stories: [], dur, seed};
  if (density.quiet) { base.notes.push('QUIET: no extras and no stories were planned. Keep only slow ambient motion (light, leaves, water).'); return base; }
  const notes = base.notes, have: CastPerson[] = [...(spec.avoid ?? [])], lores = new Set<LoreKind>();
  if (isCastPeriod(era)) notes.push(`PERIOD: everyone is dressed from the period card "${CAST_PERIODS[era].card}" (year ${spec.year ?? CAST_PERIODS[era].year}). The planner's places, business and small stories are those of the ancient world: `
    + `the Judean lore figures are left out, a jar on the head became a ${era === 'c20' || era === 'today' || era === 'c18_c19' ? 'basket' : 'jug in the hand'}, and each role and each story must be checked against the card before the shot is built.`);
  const u = (i: number) => h01(seed, i);
  const N = Math.max(0, Math.round(spec.count ?? density.extras.near + density.extras.mid + density.extras.far));

  // ---- stories first: they use up part of the people and of the motion budget ----
  const stories: Story[] = [];
  let storyMovers = 0, storyPeople = 0;
  (spec.stories ?? []).forEach((s, i) => {
    const movers = s.kind === 'childChasesGoat' || s.kind === 'ledAnimal' ? 2 : 1;
    if (storyMovers + movers > density.maxMoving - 1) { notes.push(`Story "${s.kind}" left out: the motion budget (${density.maxMoving} moving things at once) is used up.`); return; }
    if (s.kind === 'childChasesGoat' && spec.children === false) { notes.push('Story "childChasesGoat" left out: children are switched off.'); return; }
    // four-legged animals have no front view: their way must lie across the picture
    const line: [P2, P2] | null = s.kind === 'childChasesGoat' ? [s.path[0], s.path[s.path.length - 1]] : s.kind === 'ledAnimal' ? [s.from, s.to] : null;
    if (line && Math.abs(gazeFor(cam, line[0], line[1], 1).across) < 0.55) { notes.push(`Story "${s.kind}" left out: its way runs toward or away from the camera, and the animals have no front view.`); return; }
    const sd = seed * 7 + i * 31 + 5, bodies: CrowdBody[] = [];
    if (s.kind === 'childChasesGoat') bodies.push(bodyFor('child', sd, era, have, lores, spec.year));
    if (s.kind === 'drawsWater') bodies.push(bodyFor('waterCarrier', sd, era, have, lores, spec.year));
    if (s.kind === 'ledAnimal') bodies.push(bodyFor(s.animal === 'donkey' ? 'porter' : 'pilgrim', sd, era, have, lores, spec.year));
    stories.push({id: `story${i}_${s.kind}`, seed: sd, spec: s, movers, bodies});
    storyMovers += movers; storyPeople += bodies.length;
  });

  // ---- the roles of the N people, in the planner's proportions ----
  const roles = density.roles.filter(([r]) => spec.children !== false || r !== 'child'), wSum = roles.reduce((s, [, w]) => s + w, 0) || 1;
  const want = Math.max(0, N - storyPeople), pool: ExtraRole[] = [];
  const exact = roles.map(([r, w]) => ({r, x: (w / wSum) * want}));
  exact.forEach((e) => { for (let k = 0; k < Math.floor(e.x); k++) pool.push(e.r); });
  exact.sort((a, b) => (b.x % 1) - (a.x % 1));
  for (let k = 0; pool.length < want && k < exact.length * 3; k++) pool.push(exact[k % exact.length].r);
  // shuffle (seeded) so the order below is not always the same people
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(h01(seed, 200 + i) * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  const take = (pref: ExtraRole[], strict = false): ExtraRole | null => {
    for (const p of pref) { const i = pool.indexOf(p); if (i >= 0) return pool.splice(i, 1)[0]; }
    if (strict) return null;
    const i = pool.findIndex((r) => !NO_TALK.includes(r));
    return i >= 0 ? pool.splice(i, 1)[0] : null;
  };

  // ---- which spots are usable: not in the subject's space, not behind the subject's head ----
  const subj = fl.keep.map((k) => { const y = fl.y(k.at[0], k.at[1]), s = crowdProject(cam, [k.at[0], y, k.at[1]]); return {...k, sx: s.x, depth: s.depth, wPx: 0.55 * s.ppm, hPx: 1.75 * s.ppm}; });
  const blocked = (p: P2, pad = 0.45) => fl.keep.some((k) => dist2(p, k.at) < k.r) || (fl.blocks ?? []).some((b) => dist2(p, b.at) < b.r + pad * 0.5);
  const behindHead = (p: P2) => { const s = crowdProject(cam, [p[0], fl.y(p[0], p[1]), p[1]]); return subj.some((k) => s.depth > k.depth && Math.abs(s.x - k.sx) < k.wPx * 0.75 + 0.3 * s.ppm && 1.7 * s.ppm > 0.4 * k.hPx); };
  const inFront = (p: P2) => { const s = crowdProject(cam, [p[0], fl.y(p[0], p[1]), p[1]]); return subj.some((k) => s.depth < k.depth - 0.2 && Math.abs(s.x - k.sx) < k.wPx * 0.6 + 0.3 * s.ppm); };
  // a standing person is never cut by the side of the frame: whole in the picture, or not there
  const cutByFrame = (p: P2) => { const q = crowdProject(cam, [p[0], fl.y(p[0], p[1]), p[1]]), w = 0.42 * q.ppm; return q.depth > 0.5 && q.x + w > -0.5 * w && q.x - w < W + 0.5 * w && (q.x - w < 22 || q.x + w > W - 22); };
  const okSpot = (p: P2) => !blocked(p) && !behindHead(p) && !inFront(p) && !cutByFrame(p);
  const bandOf = (p: P2) => { const s = crowdProject(cam, [p[0], fl.y(p[0], p[1]), p[1]]); const h = 1.7 * s.ppm; return h >= 330 ? 'near' : h >= 130 ? 'mid' : 'far'; };
  // free places the planner finds itself inside the floor's open areas: a grid over the PICTURE, so they are spread the way the viewer sees them
  const inPoly = (p: P2, poly: P2[]) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  const auto: Spot[] = [];
  if (fl.areas?.length) {
    const lines = fl.lanes.map((l) => ({line: laneLine(l, 1, 0), clear: l.width / 2 + 0.6}));
    let n = 0;
    for (let sy = H - 20; sy > 0; sy -= 26) for (let sx = 40; sx < W - 30; sx += 58) {
      const jx = (h01(seed, 900 + n) - 0.5) * 44, jy = (h01(seed, 1900 + n) - 0.5) * 18; n++;
      const q = crowdUnproject(cam, sx + jx, sy + jy, fl.y); if (!q) continue;
      const ar = fl.areas.find((a) => inPoly(q, a.poly)); if (!ar) continue;
      if (lines.some((l) => polyDist(q, l.line) < l.clear) || !okSpot(q)) continue;
      const pr = crowdProject(cam, [q[0], fl.y(q[0], q[1]), q[1]]); if (pr.depth < 0.5 || 1.7 * pr.ppm < 46) continue;
      auto.push({id: `${ar.id}#${auto.length}`, at: q, kind: 'wait'});
    }
  }
  const spotOrder = (k: SpotKind) => [...fl.spots.filter((s) => s.kind === k), ...(k === 'talk' || k === 'wait' ? auto.map((a) => ({...a, kind: k})) : [])].filter((s) => okSpot(s.at))
    .map((s, i) => { const hand = !s.id.includes('#'), q = crowdProject(cam, [s.at[0], fl.y(s.at[0], s.at[1]), s.at[1]]), ideal = 0.5 * (subj.length ? Math.max(...subj.map((u) => u.hPx)) : 520);
      return {s, o: hand ? (bandOf(s.at) === 'mid' ? 0 : bandOf(s.at) === 'far' ? 1 : 2) + h01(seed, 300 + i * 7 + k.length) * 0.9 - 3 : Math.abs(Math.log((1.75 * q.ppm) / ideal)) + h01(seed, 300 + i * 7 + k.length) * 0.7}; }).sort((a, b) => a.o - b.o).map((x) => x.s);
  const dropped = fl.spots.filter((s) => !okSpot(s.at)).map((s) => s.id);
  if (dropped.length) notes.push(`Spots not used because they are in the subject's space, behind the subject's head or in front of the subject: ${dropped.join(', ')}.`);

  const people: CrowdPerson[] = [], placed: P2[] = [];
  // nobody stands behind anybody: a person's place in the PICTURE may not overlap a standing person of another group
  type Box = {x: number; y: number; w: number; h: number; g: string};
  const boxes: Box[] = [];
  let curG = '';
  const boxOf = (p: P2, g: string): Box => { const q = crowdProject(cam, [p[0], fl.y(p[0], p[1]), p[1]]); return {x: q.x, y: q.y, w: 0.33 * q.ppm, h: 1.75 * q.ppm, g}; };
  const stacked = (p: P2) => { const a = boxOf(p, curG); return boxes.some((b) => b.g !== a.g && Math.abs(a.x - b.x) < 0.85 * (a.w + b.w) && Math.min(a.y, b.y) - Math.max(a.y - a.h, b.y - b.h) > 0.2 * Math.min(a.h, b.h)); };
  for (const st of stories) {
    // the people and animals of a small story take up room in the picture too
    if (st.spec.kind === 'drawsWater') { const w = wellStand(st.spec, cam).at, kb = boxOf(st.spec.at, st.id); placed.push(st.spec.at, w); boxes.push(boxOf(w, st.id), {...kb, h: kb.h * 0.35, w: kb.w * 2}); }
    if (st.spec.kind === 'ledAnimal') {
      const {from, to} = st.spec, L = dist2(from, to) || 1, back: P2 = [to[0] + ((from[0] - to[0]) / L) * 1.3, to[1] + ((from[1] - to[1]) / L) * 1.3], ab = boxOf(back, st.id);
      placed.push(to, back); boxes.push(boxOf(to, st.id), {...ab, h: ab.h * 0.5, w: ab.w * 2.4});
    }
  }
  let pid = 0;
  const add = (role: ExtraRole, at: P2, business: (id: string, sd: number, b: CrowdBody) => Business): CrowdPerson => {
    const sd = seed * 97 + pid * 13 + 3, id = `c${pid++}`, body = bodyFor(role, sd, era, have, lores, spec.year);
    const p: CrowdPerson = {id, seed: sd, role, body, at, business: business(id, sd, body)};
    people.push(p); placed.push(at); boxes.push(boxOf(at, curG)); return p;
  };
  const usedSpots = new Set<string>();
  const freeNear = (p: P2, gap = 0.62) => placed.every((q) => dist2(p, q) >= gap) && !stacked(p);
  const laneNear = (p: P2): P2 => { let best: P2 = [p[0] + 1, p[1]], bd = 1e9; for (const l of fl.lanes) { const pts = laneLine(l, 1, 0); for (let i = 0; i < pts.length - 1; i++) { const A = pts[i], B = pts[i + 1], d = segDist(p, A, B); if (d < bd) { bd = d; const dx = B[0] - A[0], dz = B[1] - A[1], L2 = dx * dx + dz * dz || 1, k = clamp(((p[0] - A[0]) * dx + (p[1] - A[1]) * dz) / L2); best = [A[0] + dx * k, A[1] + dz * k]; } } } return best; };

  // how many may stand: leave at least a third of the people walking when there is somewhere to walk
  const minWalk = fl.lanes.length ? Math.min(Math.ceil(want * 0.3), Math.max(0, density.maxMoving - storyMovers)) : 0;
  let standBudget = Math.max(0, want - minWalk);

  // ---- buying and selling ----
  const vendorsWanted = pool.filter((r) => r === 'vendor').length;
  for (const s of spotOrder('trade')) {
    curG = s.id;
    if (standBudget < 2 || people.filter((p) => p.business.kind === 'trade' && p.business.part === 'vendor').length >= Math.max(1, vendorsWanted)) break;
    const face = s.face ?? laneNear(s.at), fx = face[0] - s.at[0], fz = face[1] - s.at[1], fl2 = Math.hypot(fx, fz) || 1, dir: P2 = [fx / fl2, fz / fl2], side: P2 = [-dir[1], dir[0]];
    const vAt: P2 = [s.at[0] - dir[0] * 0.75, s.at[1] - dir[1] * 0.75];
    const nb = Math.min(standBudget - 1, s.people ? s.people - 1 : 1 + (h01(seed, 320 + pid) < 0.45 ? 1 : 0));
    const bAts = Array.from({length: nb}, (_, i) => { const o = nb === 1 ? (h01(seed, 330 + pid) - 0.5) * 0.5 : (i - 0.5) * 1.0; return [s.at[0] + dir[0] * 0.85 + side[0] * o, s.at[1] + dir[1] * 0.85 + side[1] * o] as P2; });
    if (blocked(vAt, 0) || bAts.some((b) => !okSpot(b) || !freeNear(b)) || !freeNear(vAt)) { notes.push(`Stall '${s.id}' left empty: its people would stand behind or in front of somebody else in the picture.`); continue; }
    const says = turns(1 + nb, seed * 3 + pid, -3, dur + 3), ids: string[] = [];
    const v = add(take(['vendor']) ?? 'vendor', vAt, (id) => { ids.push(id); return {kind: 'trade', spot: s.id, part: 'vendor', says: says[0], partners: [], goods: s.at}; });
    bAts.forEach((b, i) => add(take(['buyer', 'woman', 'man', 'pilgrim', 'traveller'], false) ?? 'buyer', b, (id) => { ids.push(id); return {kind: 'trade', spot: s.id, part: 'buyer', says: says[i + 1], partners: [], goods: s.at}; }));
    people.filter((p) => ids.includes(p.id)).forEach((p) => { (p.business as {partners: string[]}).partners = ids.filter((x) => x !== p.id); });
    void v; standBudget -= 1 + nb;
  }
  // ---- people at work ----
  for (const s of spotOrder('work')) {
    curG = s.id;
    if (standBudget < 1) break;
    if (!freeNear(s.at)) continue;
    const work = s.work ?? 'sweep', pref: ExtraRole[] = s.role ? [s.role] : work === 'mendNet' || work === 'sort' ? ['fisherman'] : work === 'guard' ? ['levite', 'watchman', 'soldier'] : ['woman', 'man'];
    const r = take(pref, true); if (!r) continue;
    add(r, s.at, () => ({kind: 'work', spot: s.id, work, toward: s.face ?? laneNear(s.at)})); standBudget--;
  }
  // ---- small groups talking ----
  let groups = 0;
  for (const s of spotOrder('talk')) {
    if (usedSpots.has(s.id)) continue;
    curG = s.id;
    if (groups >= density.standingGroups || standBudget < 2) break;
    const n = Math.min(standBudget, s.people ?? (h01(seed, 340 + groups) < 0.45 ? 2 : h01(seed, 341 + groups) < 0.8 ? 3 : 4));
    const ats = ring(s.at, n, cam, seed * 5 + groups * 17);
    if (ats.some((a) => !okSpot(a) || !freeNear(a))) continue;
    // every member of the group stands clear of the ways people walk (a walker and a companion beside him need the whole lane)
    if (ats.some((a) => fl.lanes.some((l) => polyDist(a, laneLine(l, 1, 0)) < l.width / 2 + 0.55))) continue;
    const says = turns(n, seed * 11 + groups * 7, -3, dur + 3), ids: string[] = [], got: ExtraRole[] = [];
    for (let i = 0; i < n; i++) { const r = take(['elder', 'man', 'pharisee', 'scribe', 'priest', 'pilgrim', 'woman', 'fisherman', 'traveller', 'farmer', 'shepherd', 'buyer', 'vendor', 'levite', 'mourner', 'watchman', 'soldier'], true); if (r) got.push(r); }
    if (got.length < 2) { pool.push(...got); break; }
    got.forEach((r, i) => add(r, ats[i], (id) => { ids.push(id); return {kind: 'talk', spot: s.id, says: says[i], partners: []}; }));
    people.filter((p) => ids.includes(p.id)).forEach((p) => { (p.business as {partners: string[]}).partners = ids.filter((x) => x !== p.id); });
    standBudget -= got.length; groups++; usedSpots.add(s.id);
  }
  // ---- praying, waiting ----
  for (const s of spotOrder('pray')) {
    curG = s.id;
    if (standBudget < 1) break;
    if (!freeNear(s.at)) continue;
    const r = take(s.role ? [s.role] : ['pilgrim', 'man', 'woman', 'pharisee', 'elder', 'traveller'], true); if (!r) continue;
    add(r, s.at, () => ({kind: 'pray', spot: s.id, toward: s.face ?? laneNear(s.at)})); standBudget--;
  }
  // the walkers that the motion budget cannot carry will have to stand too
  const walkCap = Math.max(0, density.maxMoving - storyMovers);
  const waitSpots = spotOrder('wait');
  const mustStand = Math.max(0, pool.length - walkCap);
  let waited = 0;
  for (const s of waitSpots) {
    if (usedSpots.has(s.id)) continue;
    curG = s.id;
    const need = waited < mustStand || (standBudget > 0 && pool.some((r) => r === 'beggar' || r === 'elder'));
    if (!need || !pool.length) break;
    if (!freeNear(s.at)) continue;
    const r = take(s.role ? [s.role] : ['beggar', 'elder', 'man', 'woman', 'pilgrim', 'traveller', 'buyer', 'vendor', 'fisherman', 'farmer'], true) ?? (waited < mustStand ? take([], false) : null);
    if (!r) break;
    const lane = laneNear(s.at), other: P2 = [s.at[0] * 2 - lane[0] + (h01(seed, 360 + pid) - 0.5) * 6, lane[1] + (h01(seed, 361 + pid) - 0.5) * 8];
    add(r, s.at, (_id, sd, b) => ({kind: 'wait', spot: s.id, watches: [s.face ?? lane, other], carry: carryIn(carryFor(r, b, h01(sd, 5)) === 'headJar' ? 'jug' : carryFor(r, b, h01(sd, 5)), era, r)}));
    standBudget--; waited++; usedSpots.add(s.id);
  }

  // ---- walkers ----
  if (pool.length > walkCap) { notes.push(`${pool.length - walkCap} planned people left out: only ${density.maxMoving} things may move at once and there was no free place for them to stand.`); pool.length = walkCap; }
  if (!fl.lanes.length && pool.length) { notes.push(`${pool.length} planned people left out: this floor has no lane to walk along.`); pool.length = 0; }
  // units: a child never walks alone; about `groupShare` of the walkers go two (or three) together
  type Unit = {roles: ExtraRole[]};
  const units: Unit[] = [], kids = pool.filter((r) => r === 'child'), adults = pool.filter((r) => r !== 'child');
  while (kids.length && adults.length) { const a = adults.findIndex((r) => r === 'woman' || r === 'buyer' || r === 'man' || r === 'pilgrim'); units.push({roles: [adults.splice(a >= 0 ? a : 0, 1)[0], kids.pop() as ExtraRole]}); }
  if (kids.length) notes.push(`${kids.length} child(ren) left out: no adult was free to walk with them.`);
  const solo = (r: ExtraRole) => r === 'porter' || r === 'waterCarrier' || r === 'beggar';
  // who may walk together: a priest, Levite, Pharisee or scribe walks with his own kind or with a man, never paired off with a woman or a trader
  const clergy = (r: ExtraRole) => r === 'priest' || r === 'levite' || r === 'pharisee' || r === 'scribe';
  const mayPair = (a: ExtraRole, b: ExtraRole) => (!clergy(a) && !clergy(b)) || ((clergy(a) || a === 'man' || a === 'elder') && (clergy(b) || b === 'man' || b === 'elder'));
  let inGroups = units.length * 2; const total = adults.length + inGroups;
  while (adults.length) {
    const r = adults.shift() as ExtraRole;
    const j = !solo(r) && inGroups / Math.max(1, total) < density.groupShare ? adults.findIndex((x) => !solo(x) && mayPair(r, x)) : -1;
    if (j >= 0) { units.push({roles: [r, adults.splice(j, 1)[0]]}); inGroups += 2; } else units.push({roles: [r]});
  }
  const lanes = fl.lanes, lw = lanes.reduce((s, l) => s + (l.weight ?? 1), 0) || 1;
  const perLane: Unit[][] = lanes.map(() => []);
  units.forEach((un, i) => { let x = ((i + 0.5) / units.length) * lw, k = 0; while (k < lanes.length - 1 && x > (lanes[k].weight ?? 1)) { x -= lanes[k].weight ?? 1; k++; } perLane[k].push(un); });
  lanes.forEach((lane, li) => {
    const L = pathLen(laneLine(lane, 1, 0));
    const us = perLane[li], half = lane.width / 2;
    // candidate side offsets, 0.34 m apart; one that passes through the subject's space or in front of the subject is never used
    const offs: number[] = []; for (let o = -half + 0.3; o <= half - 0.3 + 1e-6; o += 0.34) offs.push(o);
    const why: Record<string, number> = {};
    const pathOk = (o: number) => {
      const line = laneLine(lane, 1, o), no = (r: string) => { why[r] = (why[r] ?? 0) + 1; return false; };
      if (fl.keep.some((k) => polyDist(k.at, line) < Math.max(k.r, density.minBehindM * 0.6))) return no("the subject's space");
      if ((fl.blocks ?? []).some((k) => polyDist(k.at, line) < k.r + 0.3)) return no('something in the way');
      // a walker who brushes past a standing person swaps places with them in the drawing order in one frame: keep a body's width away
      if (people.some((q) => q.business.kind !== 'walk' && polyDist(q.at, line) < 0.78)) return no('it passes too close to somebody who stands there');
      const LL = pathLen(line);
      for (let q = 0; q <= 60; q++) {
        const p = pathAt(line, (LL * q) / 60).p; if (inFront(p)) return no('it passes in front of the subject');
        // nobody who WALKS may be drawn bigger than the subject: a big moving figure at the edge takes the eye
        const sc = crowdProject(cam, [p[0], fl.y(p[0], p[1]), p[1]]);
        if (subj.length && sc.depth > 0.5 && sc.x > -0.2 * sc.ppm && sc.x < W + 0.2 * sc.ppm && 1.7 * sc.ppm > 1.15 * Math.max(...subj.map((k) => k.hPx))) return no('walkers would be bigger than the subject');
      }
      const st = people.find((p) => p.business.kind !== 'walk' && polyDist(p.at, line) < 0.6);
      return st ? no(`someone standing at "${(st.business as {spot: string}).spot}"`) : true;
    };
    const good = offs.filter(pathOk);
    if (!good.length && us.length) { notes.push(`Lane "${lane.id}": nobody walks it, no clear way (${Object.entries(why).sort((a, b) => b[1] - a[1]).map(([r, n]) => `${r} x${n}`).join('; ')}).`); return; }
    const used: {o: number; dir: 1 | -1; speed: number; n: number}[] = [];
    us.forEach((un, k) => {
      const sd = seed * 53 + li * 211 + k * 17, back = !!(lane.turnAtB || lane.stay), dir: 1 | -1 = back ? 1 : lane.oneWay ?? (k % 2 === 0 ? 1 : -1) * (h01(seed, 410 + li) < 0.5 ? 1 : -1) as 1 | -1;
      // keep to one side by direction where the lane is wide enough; take the free offset furthest from the ones in use
      const mine = good.filter((o) => good.length < 4 || (dir > 0 ? o >= -0.05 : o <= 0.05)), cands0 = mine.length ? mine : good;
      // a companion walks 0.62 m to one side: that line too must stay a body's width from everybody who stands
      const mateClear = (o: number) => { const side = 0.62 * (o + 0.62 > half - 0.2 ? -1 : 1), line = laneLine(lane, 1, o + side); return !people.some((q) => q.business.kind !== 'walk' && polyDist(q.at, line) < 0.78); };
      const paired = un.roles.length > 1 ? cands0.filter(mateClear) : cands0, cands = paired.length ? paired : un.roles.length > 1 ? good.filter(mateClear).length ? good.filter(mateClear) : cands0 : cands0;
      let o = cands[0], bestGap = -1;
      for (const c of cands) { const g = used.length ? Math.min(...used.map((x) => Math.abs(x.o - c))) : 9 - Math.abs(c) * 0.1 + h01(sd, 2); if (g > bestGap) { bestGap = g; o = c; } }
      const first = un.roles[0], uId = `u${li}_${k}`, ids: string[] = [];
      const mk = (role: ExtraRole, idx: number): CrowdPerson => add(role, laneLine(lane, dir, dir * o)[0], (id, psd, body) => {
        ids.push(id);
        const carry = idx === 0 || !body.child ? carryIn(carryFor(role, body, h01(psd, 5)), era, role) : 'none', style = styleFor(body, carry, mood, h01(psd, 6));
        const fit = figureFit({age: body.age, heightK: body.cast?.heightK ?? 1}), legU = 236 * fit, maxStep = 150 * fit;
        // people who share an offset share a speed, so nobody walks through the person ahead
        const same = used.find((x) => Math.abs(x.o - o) < 0.3 && x.dir === dir);
        const want1 = same ? same.speed : clamp((NATURAL[style] ?? 1.2) * (0.9 + 0.2 * h01(psd, 7)) * density.speedK, 0.5, 1.9);
        const side = idx === 0 ? 0 : (idx === 1 ? 0.62 : -0.62) * (o + 0.62 > half - 0.2 ? -1 : 1);
        const leg: RouteLeg = {to: L * U, style, load: loadFor(carry), maxStep};
        const probe = planRoute({t0: 0, x0: 0, legs: [leg], legU, seed: psd % 997, firstFoot: (psd % 2) as 0 | 1});
        const sk = clamp((probe.tEnd / (L / want1)), 0.45, 1.6);
        const legs: RouteLeg[] = back ? [{...leg, speedK: sk, pause: 2.5 + 5 * h01(psd, 21)}, {...leg, to: 0, speedK: sk}] : [{...leg, speedK: sk}];
        const lead = {t0: 0, x0: 0, legs, legU};
        const route = idx === 0 ? planRoute({...lead, seed: psd % 997, firstFoot: (psd % 2) as 0 | 1})
          : followRoute({t0: 0, x0: 0, legs: [{to: L * U, style: 'normal', speedK: 1, maxStep: 150}], legU: 236}, {gap: 20 + h01(psd, 8) * 70, lag: 0.12 + h01(psd, 9) * 0.3, style, legU, seed: psd % 997});
        if (idx === 0) used.push({o, dir, speed: want1, n: 1});
        return {kind: 'walk', lane: lane.id, path: laneLine(lane, dir, dir * (o + side)), off: o + side,
          stay: !!lane.stay, route, T: route.tEnd, shift: 0, carry, style, speed: want1, unit: uId};
      });
      const leader = mk(first, 0), lb = leader.business as Extract<Business, {kind: 'walk'}>;
      // companions walk at the LEADER'S speed (one speed, their own rhythm): re-plan them from the leader's real route
      un.roles.slice(1).forEach((r, j) => {
        const c = mk(r, j + 1), cb = c.business as Extract<Business, {kind: 'walk'}>;
        const fit = figureFit({age: c.body.age, heightK: c.body.cast?.heightK ?? 1});
        const lfit = figureFit({age: leader.body.age, heightK: leader.body.cast?.heightK ?? 1}), one: RouteLeg = {to: L * U, style: lb.style, load: loadFor(lb.carry), maxStep: 150 * lfit};
        const probe = planRoute({t0: 0, x0: 0, legs: [one], legU: 236 * lfit, seed: 3}), sk = clamp(probe.tEnd / (L / lb.speed), 0.45, 1.6), pause = lb.route.runs.length > 1 ? Math.max(0.5, lb.route.runs[1].t0 - lb.route.runs[0].tEnd - 1.7) : 0;
        const leadSpec = {t0: 0, x0: 0, legs: (back ? [{...one, speedK: sk, pause}, {...one, to: 0, speedK: sk}] : [{...one, speedK: sk}]) as RouteLeg[], legU: 236 * lfit};
        cb.route = followRoute(leadSpec, {gap: 15 + h01(c.seed, 8) * 60, lag: 0.1 + h01(c.seed, 9) * 0.3, style: cb.style, legU: 236 * fit, seed: c.seed % 997});
        cb.speed = lb.speed; cb.partner = leader.id; lb.partner = lb.partner ?? c.id; lb.T = Math.max(lb.T, cb.route.tEnd);
      });
      // where on the lane the unit is when the shot starts: spread along it, never bunched
      const shift = (((k + 0.15 + 0.7 * h01(sd, 3)) / us.length + h01(seed, 400 + li)) % 1) * lb.T * (lane.stay ? 0.45 : 1);
      people.filter((p) => ids.includes(p.id)).forEach((p) => { const w = p.business as Extract<Business, {kind: 'walk'}>; w.shift = shift; w.T = lb.T; });
    });
  });
  // ---- settle: where two ways cross, nobody may walk through anybody. The later unit waits a little longer before it sets out. ----
  const draft: CrowdPlan = {...base, people, stories};
  for (let pass = 0; pass < 60; pass++) {
    let hit: [CrowdPerson, CrowdPerson] | null = null;
    for (let t = 0; t <= dur + 0.001 && !hit; t += 0.1) {
      const now = crowdAt(draft, t, cam).filter((n) => n.active);
      for (let i = 0; i < now.length && !hit; i++) for (let j = i + 1; j < now.length; j++) {
        if (Math.hypot(now[i].pos[0] - now[j].pos[0], now[i].pos[2] - now[j].pos[2]) >= 0.55) continue;
        const A = people.find((p) => p.id === now[i].id)!, B = people.find((p) => p.id === now[j].id)!;
        if (A.business.kind !== 'walk' && B.business.kind !== 'walk') continue;
        if (A.business.kind === 'walk' && B.business.kind === 'walk' && A.business.unit === B.business.unit) continue;
        hit = [A, B]; break;
      }
    }
    if (!hit) break;
    const mover = hit[1].business.kind === 'walk' ? hit[1] : hit[0], un = (mover.business as Extract<Business, {kind: 'walk'}>).unit;
    people.forEach((p) => { if (p.business.kind === 'walk' && p.business.unit === un) p.business.shift = (p.business.shift + 1.1 + 0.4 * h01(p.seed, pass)) % (p.business.T + 0.6); });
    if (pass === 59) notes.push('Two ways still cross with people on them at the same moment: thin the lanes or move a spot.');
  }
  // ---- nobody in step: when two walkers' left feet land together, one of them drops half a step behind ----
  for (let pass = 0; pass < 12; pass++) {
    const pairs = inStepPairs(walkSteps(draft, cam));
    if (!pairs.length) break;
    for (const [, id] of pairs) { const p = people.find((q) => q.id === id)!; if (p.business.kind === 'walk') p.business.shift = Math.max(0, p.business.shift - 0.21 - 0.09 * h01(p.seed, 70 + pass)); }
    if (pass === 11) notes.push('Two walkers are still in step: give one of them another style or speed.');
  }
  const made = people.length + storyPeople;
  if (made < N) notes.push(`${N} people were planned and ${made} have a place: add spots or lanes to the floor if the place should be fuller.`);
  return {...base, people, stories};
}

/* ------------------------------------------------ 6. the crowd at a moment ------------------------------------------------ */
export type PersonNow = {
  id: string; active: boolean; pos: V3; moving: boolean; view: 'front' | 'back';
  /** head turn for the rig (-1..1, + = to screen right), head down (0..1), eyes */ turn: number; pitch: number; lookX: number; lookY: number;
  talking: boolean; gesture: 'none' | 'explain' | 'point' | 'offer' | 'pray' | 'work' | 'guard';
  /** walkers: the planned walk frame, and how much of the walking direction lies ACROSS the picture (signed, + = to the right) */ loco?: LocoFrame; across: number;
  /** what they attend to right now */ target: P2;
  sx: number; sy: number; depth: number; /** px in a metre at their place */ ppm: number;
};
const saying = (s: Says, t: number) => s.some(([a, b]) => t >= a && t < b);
/** how a person must be drawn to attend to `to` from `from`, for this camera. A business that faces the lens is turned aside. */
export function gazeFor(cam: CrowdCam, from: P2, to: P2, seed: number): {view: 'front' | 'back'; turn: number; pitch: number; across: number; away: number} {
  const {right, away} = camFloor(cam), dx = to[0] - from[0], dz = to[1] - from[1], l = Math.hypot(dx, dz) || 1;
  const ac = (dx * right[0] + dz * right[1]) / l, aw = (dx * away[0] + dz * away[1]) / l;
  if (aw > 0.62) return {view: 'back', turn: clamp(ac * 0.9, -0.6, 0.6), pitch: 0, across: ac, away: aw};
  let turn = clamp(ac * 1.15, -0.9, 0.9), pitch = 0;
  if (Math.abs(turn) < 0.3) { turn = (Math.abs(ac) > 0.05 ? Math.sign(ac) : h01(seed, 90) < 0.5 ? -1 : 1) * (0.32 + 0.12 * h01(seed, 91)); pitch = 0.1; }
  return {view: 'front', turn, pitch, across: ac, away: aw};
}
/** the head eases to a new target over half a second: weights of the last EASE_N frames (a look never jumps) */
const EASE_N = 16, EASE_W = Array.from({length: EASE_N}, (_, k) => 0.5 - 0.5 * Math.cos(((k + 0.5) / EASE_N) * 2 * Math.PI));
export function crowdAt(plan: CrowdPlan, t: number, cam: CrowdCam = plan.spec.cam): PersonNow[] {
  const fl = plan.spec.floor, byId = new Map(plan.people.map((p) => [p.id, p]));
  type W = {at: P2; f?: LocoFrame; active: boolean; along?: P2};
  const where = (p: CrowdPerson, tt: number): W => {
    const b = p.business;
    if (b.kind !== 'walk') return {at: p.at, active: true};
    const cyc = b.T + 0.6, tl = b.stay ? clamp(tt + b.shift, 0.05, b.T - 0.1) : (((tt + b.shift) % cyc) + cyc) % cyc, f = routeAt(b.route, tl), L = pathLen(b.path), k = f.x / (L * U), q = pathAt(b.path, f.x / U);
    const turnBack = b.route.runs.length > 1, fc = f.facing;
    return {at: q.p, f, active: !!b.stay || (tl < b.T - 0.05 && k > 0.004 && (turnBack || k < 0.996)), along: [fc * q.along[0], fc * q.along[1]]};
  };
  const memo = new Map<number, Map<string, W>>();
  const placesAt = (tt: number) => { const k = Math.round(tt * 600); let m = memo.get(k); if (!m) { m = new Map(plan.people.map((p) => [p.id, where(p, tt)])); memo.set(k, m); } return m; };
  /** what a person attends to at one moment */
  const attend = (p: CrowdPerson, tt: number) => {
    const places = placesAt(tt), w = places.get(p.id)!, b = p.business, at = w.at;
    let target: P2 = at, talking = false, gesture: PersonNow['gesture'] = 'none', pitch = 0, lookY = 0, moving = false;
    if (b.kind === 'walk') {
      moving = !!w.f && w.f.k > 0.05 && w.f.phase !== 'stand';
      const ahead: P2 = [at[0] + w.along![0] * 6, at[1] + w.along![1] * 6];
      // a companion is glanced at now and then (a slow, seeded rhythm), otherwise the way ahead
      const mate = b.partner ? places.get(b.partner) : undefined, glance = mate && Math.sin(tt * (0.55 + 0.25 * h01(p.seed, 12)) + p.seed) > 0.55;
      target = glance && mate ? [lerp(ahead[0], mate.at[0], 0.75), lerp(ahead[1], mate.at[1], 0.75)] : ahead;
      talking = !!glance;
    } else if (b.kind === 'talk' || b.kind === 'trade') {
      talking = saying(b.says, tt);
      const speaker = b.partners.map((id) => byId.get(id)!).find((q) => saying((q.business as {says: Says}).says, tt));
      // the one who speaks looks round the listeners; listeners look at the speaker; in a pause people look at the goods or the middle
      const li = b.partners.length ? Math.floor(tt / (1.6 + h01(p.seed, 14))) % b.partners.length : 0;
      target = talking && b.partners.length ? byId.get(b.partners[Math.max(0, li)])!.at : speaker ? speaker.at : homeOf(p);
      gesture = talking ? (b.kind === 'trade' ? (b.part === 'vendor' ? 'offer' : 'point') : 'explain') : 'none';
      if (b.kind === 'trade' && !talking && !speaker) { pitch = 0.16; lookY = 0.4; }
    } else if (b.kind === 'wait') {
      const n = b.watches.length, i = Math.floor((tt + 40 + h01(p.seed, 15) * 9) / (3.4 + 2.6 * h01(p.seed, 16))) % n;
      target = b.watches[i];
    } else if (b.kind === 'pray') { target = b.toward; pitch = 0.24; lookY = 0.5; gesture = 'pray'; }
    else { target = b.toward; pitch = b.work === 'guard' ? 0 : 0.2; lookY = b.work === 'guard' ? 0 : 0.45; gesture = b.work === 'guard' ? 'guard' : 'work'; }
    return {w, target, talking, gesture, pitch, lookY, moving};
  };
  /** what a standing person's BODY faces for the whole shot (the head turns from there; the body never flips round) */
  const homeOf = (p: CrowdPerson): P2 => {
    const b = p.business, at = p.at;
    if (b.kind === 'trade') return b.goods;
    if (b.kind === 'talk') return b.partners.reduce((m, id) => { const q = byId.get(id)!; return [m[0] + q.at[0] / (b.partners.length + 1), m[1] + q.at[1] / (b.partners.length + 1)] as P2; }, [at[0] / (b.partners.length + 1), at[1] / (b.partners.length + 1)] as P2);
    if (b.kind === 'wait') return b.watches[0];
    if (b.kind === 'pray' || b.kind === 'work') return b.toward;
    return at;
  };
  return plan.people.map((p) => {
    const now = attend(p, t), w = now.w, b = p.business, at = w.at, y = floorY(fl, at[0], at[1], w.along), pos: V3 = [at[0], y, at[1]], s = crowdProject(cam, pos);
    const walkDir = b.kind === 'walk' ? gazeFor(cam, at, [at[0] + w.along![0] * 6, at[1] + w.along![1] * 6], p.seed) : null;
    const base = walkDir ?? gazeFor(cam, at, homeOf(p), p.seed);
    let turn = 0, pitch = 0, lookY = 0, ws = 0;
    for (let k = 0; k < EASE_N; k++) {
      const a = k === 0 ? now : attend(p, t - k / 30), g = gazeFor(cam, a.w.at, a.target, p.seed), same = g.view === base.view;
      // a target on the other side of the body: a walker keeps looking ahead, a standing person turns the head as far as it goes
      const tk = same ? g.turn : walkDir ? base.turn : (Math.sign(g.across) || Math.sign(base.turn) || 1) * 0.6;
      turn += EASE_W[k] * tk; pitch += EASE_W[k] * Math.max(a.pitch, same ? g.pitch : 0); lookY += EASE_W[k] * a.lookY; ws += EASE_W[k];
    }
    turn /= ws; pitch /= ws; lookY /= ws;
    if (walkDir) turn = clamp(turn, -0.62, 0.62);
    return {id: p.id, active: w.active && s.depth > 0.6, pos, moving: now.moving, view: base.view, turn,
      pitch, lookX: clamp(turn * 0.6, -0.5, 0.5), lookY, talking: now.talking, gesture: now.gesture, loco: w.f, across: walkDir ? walkDir.across : 0, target: now.target, sx: s.x, sy: s.y, depth: s.depth, ppm: s.ppm};
  });
}

/* ------------------------------------------------ 7. checks ------------------------------------------------ */
export type CrowdIssue = {level: 'FAIL' | 'WARN'; what: string};
/** the planned crowd, checked as numbers (a self-test and a gate before any render) */
export function checkCrowd(plan: CrowdPlan, o: {fps?: number} = {}): {issues: CrowdIssue[]; stats: Record<string, number>} {
  const issues: CrowdIssue[] = [], fps = o.fps ?? 30, cam = plan.spec.cam, fl = plan.spec.floor, D = plan.density;
  const fail = (what: string) => issues.push({level: 'FAIL', what}), warn = (what: string) => issues.push({level: 'WARN', what});
  if (plan.quiet) { if (plan.people.length || plan.stories.length) fail('the planner said QUIET but the plan has people or stories'); return {issues, stats: {people: 0}}; }
  // seeds differ (blinks, breath, weight shifts and mannerisms all come from the seed)
  const seeds = new Set(plan.people.map((p) => p.seed % 9973)); if (seeds.size !== plan.people.length) fail('two people share a seed: they would blink and shift their weight together');
  // nobody looks like anybody else
  const casts = plan.people.map((p) => p.body.cast).filter(Boolean) as CastPerson[]; let minD = 99;
  for (let i = 0; i < casts.length; i++) for (let j = i + 1; j < casts.length; j++) minD = Math.min(minD, castDistance(casts[i], casts[j]));
  if (casts.length > 1 && minD < 2) fail(`two people look alike (difference ${minD})`); else if (casts.length > 1 && minD < 4) warn(`two people are close in looks (difference ${minD})`);
  const lore = plan.people.filter((p) => p.body.lore).map((p) => p.body.lore); if (new Set(lore).size !== lore.length) fail('two people use the same researched type (they share a face)');
  // through time: the lens, the subject, bumping, the motion budget
  const subj = fl.keep.map((k) => { const s = crowdProject(cam, [k.at[0], fl.y(k.at[0], k.at[1]), k.at[1]]); return {...k, sx: s.x, depth: s.depth, wPx: 0.55 * s.ppm}; });
  const lensRun = new Map<string, number>();   // a head that sweeps past the lens on its way to the other side is not a stare: only 0.4 s or more counts
  let lens = 0, inKeep = 0, front = 0, bump = 0, maxMove = 0, seen = 0, frames = 0, bands = {near: 0, mid: 0, far: 0};
  const steps: Map<string, number[]> = new Map(), lastPlanted: Map<string, boolean> = new Map();
  for (let fI = 0; fI <= plan.dur * fps; fI++) {
    const t = fI / fps, now = crowdAt(plan, t, cam), act = now.filter((n) => n.active && n.sx > -80 && n.sx < W + 80);
    frames++; seen += act.length;
    let mv = plan.stories.reduce((s, x) => s + x.movers, 0);
    act.forEach((n) => {
      if (n.moving) mv++;
      if (n.view === 'front' && Math.abs(n.turn) < 0.28) { const r = (lensRun.get(n.id) ?? 0) + 1; lensRun.set(n.id, r); if (r === 13) lens += 13; else if (r > 13) lens++; } else lensRun.set(n.id, 0);
      if (fl.keep.some((k) => dist2([n.pos[0], n.pos[2]], k.at) < k.r - 0.05)) inKeep++;
      if (subj.some((k) => n.depth < k.depth - 0.2 && Math.abs(n.sx - k.sx) < k.wPx * 0.5 + 0.25 * n.ppm)) front++;
      const h = 1.7 * n.ppm; if (fI === Math.round((plan.dur * fps) / 2)) bands[h >= 330 ? 'near' : h >= 130 ? 'mid' : 'far']++;
      if (n.loco && n.moving) { const pl = n.loco.l.planted, was = lastPlanted.get(n.id); if (was === false && pl) { if (!steps.has(n.id)) steps.set(n.id, []); steps.get(n.id)!.push(t); } lastPlanted.set(n.id, pl); }
    });
    for (let i = 0; i < act.length; i++) for (let j = i + 1; j < act.length; j++) if (Math.hypot(act[i].pos[0] - act[j].pos[0], act[i].pos[2] - act[j].pos[2]) < 0.4) bump++;
    maxMove = Math.max(maxMove, mv);
  }
  if (lens) fail(`someone faces the lens on ${lens} person-frames`);
  if (inKeep) fail(`someone is inside the subject's space on ${inKeep} person-frames`);
  if (front) fail(`someone passes in front of the subject on ${front} person-frames`);
  if (bump) fail(`two people are closer than 0.4 m on ${bump} pair-frames (walking through each other)`);
  if (maxMove > D.maxMoving) fail(`${maxMove} things move at once; the budget is ${D.maxMoving}`);
  // nobody in step: two walkers whose left feet land together, time after time
  const stepPairs = inStepPairs(walkSteps(plan, cam, fps), fps), inStep = stepPairs.length;
  if (inStep) fail(`${inStep} pair(s) of walkers are in step with each other (${stepPairs.map((p) => p.join(' + ')).join(', ')})`);
  // no piles: two standing people of different groups one behind the other in the picture
  let piles = 0;
  {
    const st = plan.people.filter((p) => p.business.kind !== 'walk').map((p) => { const q = crowdProject(cam, [p.at[0], fl.y(p.at[0], p.at[1]), p.at[1]]); return {id: p.id, g: (p.business as {spot: string}).spot, x: q.x, y: q.y, w: 0.33 * q.ppm, h: 1.75 * q.ppm}; });
    for (let i = 0; i < st.length; i++) for (let j = i + 1; j < st.length; j++) { const a = st[i], b = st[j]; if (a.g !== b.g && Math.abs(a.x - b.x) < 0.7 * (a.w + b.w) && Math.min(a.y, b.y) - Math.max(a.y - a.h, b.y - b.h) > 0.3 * Math.min(a.h, b.h)) piles++; }
    if (piles) fail(`${piles} pair(s) of standing people stand one behind the other in the picture (a pile of heads)`);
  }
  // no rows: three standing people in a line across the picture at one depth with even gaps
  const st = plan.people.filter((p) => p.business.kind !== 'walk').map((p) => { const s = crowdProject(cam, [p.at[0], fl.y(p.at[0], p.at[1]), p.at[1]]); return {x: s.x, d: s.depth}; }).sort((a, b) => a.x - b.x);
  let rows = 0;
  for (let i = 0; i + 2 < st.length; i++) { const a = st[i], b = st[i + 1], c = st[i + 2], g1 = b.x - a.x, g2 = c.x - b.x; if (Math.abs(a.d - b.d) < 0.25 && Math.abs(b.d - c.d) < 0.25 && Math.abs(g1 - g2) < 0.12 * Math.max(g1, g2) && g1 < 400) rows++; }
  if (rows) fail(`${rows} row(s) of three standing people at one depth with even gaps`);
  // lane ends must be out of sight
  for (const l of fl.lanes) for (const e of l.stay ? [] : l.turnAtB ? [l.a] : [l.a, l.b]) { const s = crowdProject(cam, [e[0], fl.y(e[0], e[1]), e[1]]); if (s.depth > 0.6 && s.depth < 45 && s.x > 40 && s.x < W - 40 && s.y > 0 && s.y < H) warn(`lane "${l.id}" ends inside the picture at (${Math.round(s.x)}, ${Math.round(s.y)}): people will appear or vanish there unless something hides it`); }
  const avg = seen / Math.max(1, frames), wantN = D.extras.near + D.extras.mid + D.extras.far;
  if (plan.spec.count === undefined && plan.people.length + plan.stories.reduce((s, x) => s + x.bodies.length, 0) < wantN * 0.6) warn(`the planner asked for about ${wantN} people and the floor holds ${plan.people.length}`);
  return {issues, stats: {piles, people: plan.people.length, inViewAvg: Math.round(avg * 10) / 10, maxMoving: maxMove, budget: D.maxMoving, near: bands.near, mid: bands.mid, far: bands.far, minLooksGap: minD === 99 ? -1 : minD, walkers: plan.people.filter((p) => p.business.kind === 'walk').length}};
}

/** the plan in plain words */
export function describeCrowd(plan: CrowdPlan): string[] {
  if (plan.quiet) return ['QUIET: nobody in the background.', ...plan.why];
  const out: string[] = [`${plan.people.length} people (the planner: ${plan.density.level}, ${plan.density.extras.near + plan.density.extras.mid + plan.density.extras.far} wanted, ${plan.density.maxMoving} may move at once).`];
  const who = (p: CrowdPerson) => `${p.body.lore ?? (p.body.child ? (p.body.sex === 'f' ? 'a girl' : 'a boy') : p.body.sex === 'f' ? 'a woman' : 'a man')} of ${p.body.age} (${p.role})`;
  for (const p of plan.people) {
    const b = p.business;
    out.push(`- ${who(p)}: ` + (b.kind === 'walk' ? `walks along "${b.lane}" at ${b.speed.toFixed(2)} m/s, ${b.style}${b.carry !== 'none' ? ', carrying ' + b.carry : ''}${b.partner ? ', with a companion' : ''}`
      : b.kind === 'talk' ? `talks in a group of ${b.partners.length + 1} at "${b.spot}"` : b.kind === 'trade' ? `${b.part === 'vendor' ? 'sells' : 'buys'} at "${b.spot}"`
      : b.kind === 'wait' ? `waits at "${b.spot}"${b.carry !== 'none' ? ' with a ' + b.carry : ''}` : b.kind === 'pray' ? `prays at "${b.spot}"` : `works (${b.work}) at "${b.spot}"`));
  }
  for (const s of plan.stories) out.push(`- story: ${s.spec.kind}`);
  return [...out, ...plan.notes.map((n) => 'note: ' + n)];
}
