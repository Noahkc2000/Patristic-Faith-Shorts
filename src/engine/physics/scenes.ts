/* PHYSICS SCENES (Ultra T16) - the rigid-body scenes that are baked by `npx tsx tools/bake_physics.ts --all`.
   A scene is plain data: bodies, what they are made of, where they start, who pushes them. NO engine code here, so the
   Remotion side can import the same shapes to draw the art over the baked poses.

   Units: rig units (400 = 1 m), y DOWN, ground top at y = 0. Add a scene to SCENES, bake, commit the JSON. */
import {BodySpec, PhysScene, Shape, V2, h01} from './Bake';
import {fracture, impactSites, sherdBodies} from './Fracture';

const ease2 = (u: number) => { const x = Math.max(0, Math.min(1, u)); return x * x; };
const smooth = (u: number) => { const x = Math.max(0, Math.min(1, u)); return x * x * (3 - 2 * x); };

/* the floor + depth lanes: lane-less things stand on the main ground (top y = 0); small things in lane k come to rest
   on their own floor a little lower on the screen (nearer the viewer), so a spill SPREADS instead of stacking */
export const LANE_STEP = 5;
export const laneY = (k: number) => k * LANE_STEP;
const floors = (lanes: number, x0 = -2400, x1 = 2400): BodySpec[] => [
  {id: 'ground', shapes: [{kind: 'box', w: x1 - x0, h: 80, at: [(x0 + x1) / 2, 40]}], mat: 'ground', x: 0, y: 0, fixed: true, mainGround: true},
  ...Array.from({length: lanes}, (_, k): BodySpec => ({id: `floor${k}`, shapes: [{kind: 'box', w: x1 - x0, h: 80, at: [(x0 + x1) / 2, 40 + laneY(k)]}], mat: 'ground', x: 0, y: 0, fixed: true, lane: k})),
];

/* ================= 1. A CLAY JAR FALLS AND SHATTERS =================
   A household water jar (about 35 cm tall, 24 cm wide, wall 8 mm, about 2.4 kg empty). Its outline is a stack of slices
   so that every slice is convex. Origin = the middle of the jar. */
const JAR_KEYS: [number, number][] = [[-70, 23], [-65, 20], [-58, 18], [-50, 19], [-38, 35], [-16, 47], [8, 47], [34, 38], [56, 25], [70, 19]];   // [y, half-width]
const jarHalf = (y: number) => {                    // a smooth curve through the keys (Catmull-Rom), so the slices are small facets
  let i = 0; while (i < JAR_KEYS.length - 2 && y > JAR_KEYS[i + 1][0]) i++;
  const p0 = JAR_KEYS[Math.max(0, i - 1)], p1 = JAR_KEYS[i], p2 = JAR_KEYS[i + 1], p3 = JAR_KEYS[Math.min(JAR_KEYS.length - 1, i + 2)];
  const u = (y - p1[0]) / (p2[0] - p1[0]), m1 = ((p2[1] - p0[1]) / (p2[0] - p0[0])) * (p2[0] - p1[0]), m2 = ((p3[1] - p1[1]) / (p3[0] - p1[0])) * (p2[0] - p1[0]);
  return (2 * u ** 3 - 3 * u * u + 1) * p1[1] + (u ** 3 - 2 * u * u + u) * m1 + (-2 * u ** 3 + 3 * u * u) * p2[1] + (u ** 3 - u * u) * m2;
};
export const JAR_PROFILE: [number, number][] = Array.from({length: 17}, (_, i) => { const y = -70 + (140 * i) / 16; return [y, +jarHalf(y).toFixed(2)] as [number, number]; });
export const JAR_H = 140;
export const jarParts = (): V2[][] => JAR_PROFILE.slice(0, -1).map(([y, w], i) => { const [y2, w2] = JAR_PROFILE[i + 1]; return [[-w, y], [w, y], [w2, y2], [-w2, y2]] as V2[]; });
export const jarOutline = (): V2[] => [...JAR_PROFILE.map(([y, w]) => [w, y] as V2), ...[...JAR_PROFILE].reverse().map(([y, w]) => [-w, y] as V2)];
/** the loop handle (neck to shoulder, the jar's right side): three short bars */
export const JAR_HANDLE: Shape[] = [
  {kind: 'box', w: 22, h: 7, at: [30, -56], rot: -8}, {kind: 'box', w: 7, h: 24, at: [42, -44], rot: 10}, {kind: 'box', w: 16, h: 7, at: [44, -30], rot: 50},
];
export const JAR_MASS = 2.4;
const jarShapes = (): Shape[] => [...jarParts().map((pts) => ({kind: 'poly' as const, pts})), ...JAR_HANDLE];

/** the pieces a jar breaks into when it is hit at `hit` (jar frame). Same function in the bake and in any check. */
export function jarPieces(hit: {x: number; y: number}, seed = 7): BodySpec[] {
  const sites = impactSites([hit.x, hit.y], 58, {seed, counts: [4, 6, 7, 7, 6, 4]});
  const {sherds} = fracture(jarParts(), sites, {minArea: 55});
  const perArea = (JAR_MASS * 0.93) / sherds.reduce((s, q) => s + q.area, 0);
  const out = sherdBodies('sherd', sherds, 'clay', {lanes: 3, massPerArea: perArea});
  // handles, rims and bases are the parts that survive whole: the handle comes away in one piece
  out.push({id: 'sherd_handle', shapes: JAR_HANDLE.map((s) => ({...s, at: [(s as any).at[0] - 38, (s as any).at[1] + 44] as V2})), mat: 'clay', x: 38, y: -44, lane: 1, tag: 'sherd', mass: JAR_MASS * 0.07, angDamp: 0.5});
  return out;
}

export const JAR_DROP = {x0: -60, y0: -470, a0: 16, vx: 85, spin: 70};
const jarDrop: PhysScene = {
  name: 'jarDrop', dur: 3.2, hz: 480,
  notes: ['a 2.4 kg clay jar slips from about 1 m (its base 400 units up), tilted 16 deg, drifting right', 'it breaks on the contact frame: radial + ring cracks from the hit point; the handle survives whole'],
  bodies: [
    ...floors(3),
    {id: 'jar', shapes: jarShapes(), mat: 'clay', mass: JAR_MASS, x: JAR_DROP.x0, y: JAR_DROP.y0, a: JAR_DROP.a0, v: [JAR_DROP.vx, 0], w: JAR_DROP.spin, bullet: true,
      breakable: {minSpeed: 2.2, burst: 0.3, pieces: (hit) => jarPieces(hit)}},
  ],
};

/* ================= 2. A TABLE IS FLIPPED WITH THINGS ON IT =================
   A money-changer's table seen from its END (John 2:15): the top is 50 cm deep and 4 cm thick, 70 cm high, about 14 kg.
   A table is turned over its long edge, so the side view shows its DEPTH: narrow and tall, it balances at about 26 deg
   (the near edge lifted only 20 cm). Frame: origin on the floor under its middle. Hands under the near (left) edge heave
   for 0.37 s and let go; its own turning carries it over. */
export const TABLE = {w: 200, top: 16, h: 280, legX: 82, legW: 18, mass: 14};
const tableShapes: Shape[] = [
  {kind: 'box', w: TABLE.w, h: TABLE.top, at: [0, -TABLE.h + TABLE.top / 2]},
  {kind: 'box', w: TABLE.legW, h: TABLE.h - TABLE.top, at: [-TABLE.legX, -(TABLE.h - TABLE.top) / 2]},
  {kind: 'box', w: TABLE.legW, h: TABLE.h - TABLE.top, at: [TABLE.legX, -(TABLE.h - TABLE.top) / 2]},
  {kind: 'box', w: TABLE.legX * 2, h: 10, at: [0, -92]},
];
export const FLIP = {t0: 0.5, heave: 0.37, deg: 25, hx: -54, r: 12};
const PIVOT: V2 = [TABLE.legX + TABLE.legW / 2, 0];
/** where the lifting hands are (the table turns about its far feet): screen-clockwise by `deg`, slow then fast */
export const flipHand = (t: number): {x: number; y: number; a: number} => {
  const u = (t - FLIP.t0) / FLIP.heave;
  const deg = u < 0 ? 0 : FLIP.deg * ease2(u);
  const th = (deg * Math.PI) / 180, lx = FLIP.hx - PIVOT[0], ly = -TABLE.h + TABLE.top + FLIP.r + 3 - PIVOT[1];
  return {x: PIVOT[0] + lx * Math.cos(th) - ly * Math.sin(th), y: PIVOT[1] + lx * Math.sin(th) + ly * Math.cos(th), a: deg};
};
export const COIN = {w: 10, h: 3.4};               // a silver shekel on edge: 25 mm across, 14 g; a little thicker in the sim than in life
const topY = -TABLE.h;
const coin = (id: string, x: number, y: number, lane: number): BodySpec => ({id, shapes: [{kind: 'box', w: COIN.w, h: COIN.h}], mat: 'metal', mass: 0.0143, x, y, lane, tag: 'coin', bullet: true, angDamp: 0.25});
const coins = (): BodySpec[] => {
  const out: BodySpec[] = [];
  [[-72, 6], [-52, 4]].forEach(([x, n], si) => { for (let i = 0; i < n; i++) out.push(coin(`coin_s${si}_${i}`, x + (h01(si * 9 + i) - 0.5) * 1.6, topY - COIN.h / 2 - i * COIN.h, (si + i) % 4)); });
  [-88, -34, -22, -8, 4, 18, 70, 84, 92].forEach((x, i) => out.push(coin(`coin_l${i}`, x + (h01(i * 3.7) - 0.5) * 4, topY - COIN.h / 2, i % 4)));
  return out;
};
export const BOX = {w: 50, h: 34};
export const CUP = {w: 24, h: 28};
const tableFlip: PhysScene = {
  name: 'tableFlip', dur: 3.6,
  notes: ['seen from its end: 50 cm deep, 70 cm high, 14 kg; it balances at about 26 deg', 'hands under the near edge heave for 0.37 s to 25 deg and let go at about 135 deg/s; its own turning carries it over', 'coins are in 4 depth lanes so they spread on the floor instead of stacking'],
  bodies: [
    ...floors(4),
    {id: 'table', shapes: tableShapes, mat: 'wood', mass: TABLE.mass, x: 0, y: 0, angDamp: 0.2},
    {id: 'hands', shapes: [{kind: 'circle', r: FLIP.r}], mat: 'hand', x: 0, y: 0, drive: flipHand, release: FLIP.t0 + FLIP.heave, vanish: true},
    {id: 'moneybox', shapes: [{kind: 'box', w: BOX.w, h: BOX.h}], mat: 'wood', mass: 1.2, x: 44, y: topY - BOX.h / 2, tag: 'box', angDamp: 0.3},
    {id: 'cup', shapes: [{kind: 'poly', pts: [[-CUP.w / 2, -CUP.h / 2], [CUP.w / 2, -CUP.h / 2], [CUP.w * 0.34, CUP.h / 2], [-CUP.w * 0.34, CUP.h / 2]]}], mat: 'clay', mass: 0.2, x: -6, y: topY - CUP.h / 2 - 0.5, lane: 2, tag: 'cup', angDamp: 0.4},
    ...coins(),
  ],
};

/* ================= 3. THE STONE IS ROLLED FROM THE DOORWAY =================
   A disc stone in a cut track (rare, and only at rich tombs: see the guide). 1.25 m across, 0.3 m thick, about 880 kg; rolling resistance 5 % (rough stone on rough rock: it does NOT coast).
   The frame is the one the stone-rolling person uses (src/engine/contact/Touch.ts makeRollStone): the feet line is
   y = 0 and the stone starts with its centre over x = 40. The track rises half a degree away from the door, so the stone wants
   to roll shut; it rests in a shallow seat and is pushed into a second seat at the open end. Two pushes that only rock
   it, then the push that takes it out. The push is what TWO OR THREE people can give (about 900 N at the peak). */
export const STONE = {r: 250, mass: 880, slope: 0.5, seat: 4, x0: 40, travel: 420, crr: 0.05};
/** the stone's DRAWN outline: not a perfect circle (hand-dressed). The physics uses a true circle: a many-sided shape
 *  cannot roll (it has to tip over every corner). */
export const stoneOutline = (n = 28): V2[] => Array.from({length: n}, (_, i) => { const a = (i / n) * 6.283, r = STONE.r * (1 + (h01(i * 5.3 + 2) - 0.5) * 0.02); return [Math.cos(a) * r, Math.sin(a) * r] as V2; });
const SL = (STONE.slope * Math.PI) / 180;
const trackY = (x: number) => -Math.tan(SL) * Math.max(0, x - (STONE.x0 - 120));       // flat where the man starts, then rising to the right
export const stoneTrackY = trackY;
const X = (d: number) => STONE.x0 + d;
const lip = (id: string, a: number, peak: number, b: number, h: number): BodySpec =>
  ({id, shapes: [{kind: 'poly', pts: [[X(a), trackY(X(a)) + 1], [X(peak), trackY(X(peak)) - h], [X(b), trackY(X(b)) + 1]]}], mat: 'stone', x: 0, y: 0, fixed: true});
const track: BodySpec[] = [
  {id: 'ground', shapes: [{kind: 'box', w: 1700, h: 120, at: [-770, 60]}, {kind: 'poly', pts: [[X(-120), 0], [1900, trackY(1900)], [1900, 120], [X(-120), 120]]}], mat: 'stone', x: 0, y: 0, fixed: true, mainGround: true},
  // A BIG WHEEL MEETS A LOW BUMP FAR FROM ITS FOOT: a bump of height h is touched sqrt(2 R h) ahead of the centre, and
  // getting over it takes W x that distance / R. So a 6 mm bump already needs 1,200 N here: the seat is a GENTLE ramp.
  // A BIG WHEEL MEETS A LOW BUMP FAR FROM ITS FOOT: a bump of height h is touched sqrt(2 R h) ahead of the centre, and
  // getting over it takes W x that distance / R. So a 6 mm bump already needs 1,200 N here: every seat is a GENTLE ramp.
  lip('lipA', -82, -56, -30, STONE.seat + 2),            // the door-side stop: the stone leans on it (the track runs down to it)
  lip('lipB', 14, 74, 112, 1.6),                         // the seat's far side: a 1.5 deg ramp a weak push cannot climb
  lip('lipC', STONE.travel - 120, STONE.travel - 50, STONE.travel - 20, 2.2),            // the open seat: over a low rise...
  lip('lipD', STONE.travel + 14, STONE.travel + 84, STONE.travel + 130, 3.2),            // ...and against a higher one
  lip('chock', STONE.travel + 190, STONE.travel + 240, STONE.travel + 284, 42),          // a chock stone, in case
];
export const ROLL = {on: 0.9, rock1: [1.05, 1.6] as V2, rock2: [1.72, 2.3] as V2, go: 2.42, speed: 0.25};
/** the push in newtons (along the track, to the right) at time t for a stone at x moving at vx units/s */
export const stonePush = (t: number, x: number, vx: number) => {
  const bell = (r: V2, f: number) => (t > r[0] && t < r[1] ? f * Math.sin(Math.PI * smooth((t - r[0]) / (r[1] - r[0]))) : 0);
  if (t < ROLL.go) return bell(ROLL.rock1, 820) + bell(ROLL.rock2, 900);
  if (x > X(STONE.travel - 12)) return 0;                                  // it is over the rise: the hands stop driving
  const want = ROLL.speed * 400, ramp = smooth((t - ROLL.go) / 0.5);
  return Math.max(0, Math.min(960, ramp * (520 + (want - vx) * 9)));
};
const stoneRoll: PhysScene = {
  name: 'stoneRoll', dur: 9.6,
  notes: ['an 880 kg disc stone, 1.25 m across, on a track that rises 0.5 deg; rolling resistance 0.05 (it does not coast)', 'two pushes that only rock it in its seat, then the push that takes it out at about 0.25 m/s; pushed over a low rise into the open seat, where it rocks to rest'],
  bodies: [
    ...track,
    {id: 'stone', shapes: [{kind: 'circle', r: STONE.r}], mat: 'stone', mass: STONE.mass, x: STONE.x0, y: trackY(STONE.x0) - STONE.r - 1, crr: STONE.crr, angDamp: 0.02, linDamp: 0.0},
  ],
  forces: [{id: 'stone', from: 0, to: 9.6, f: (t, s) => { const F = stonePush(t, s.x, s.vx); return [F * Math.cos(SL), -F * Math.sin(SL)]; }}],
};

export const SCENES: PhysScene[] = [jarDrop, tableFlip, stoneRoll];
export const sceneByName = (n: string) => SCENES.find((s) => s.name === n)!;
