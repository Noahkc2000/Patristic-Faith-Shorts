/* BAKED PHYSICS (Ultra T16, 2026-12-19) - simulate ONCE before the render, save the result, play it back as a pure
   function of the frame.

   WHY: Remotion draws frames in any order on several browser tabs. A real rigid-body simulation (many bodies touching,
   stacking, breaking) cannot be re-run inside every tab for every frame, and must give the same answer everywhere. So the
   simulation runs once in Node (`npx tsx tools/bake_physics.ts`, engine: planck = Box2D), the transforms of every body at
   every frame are written to a small JSON file that is committed, and scenes only READ that file.

   THIS FILE has no engine in it: the types a scene is described with, and the playback (`bakeAt`, `bakeEvents`).
   Guide: docs/research/ULTRA_2026-12/16b_PHYSICS_BUILD.md.

   UNITS in a scene description and in playback: rig units (400 = 1 m), y grows DOWNWARD (the screen), the ground of a
   scene is usually y = 0, angles in degrees, clockwise on screen positive. Masses in kg, speeds in units per second. */

export const UNITS_PER_M = 400;
export type V2 = [number, number];

/* ---------- materials (friction and bounce are for the PAIR's weaker side; planck mixes them) ---------- */
export type Mat = 'wood' | 'clay' | 'stone' | 'metal' | 'bread' | 'cloth' | 'ground' | 'hand';
/** density in kg per cubic metre; `depth` = how thick the 2D shape is taken to be (m) when a mass is not given */
export const MATS: Record<Mat, {density: number; friction: number; restitution: number; depth: number}> = {
  wood:   {density: 600,  friction: 0.45, restitution: 0.12, depth: 0.5},
  clay:   {density: 1900, friction: 0.5,  restitution: 0.08, depth: 0.02},
  stone:  {density: 2400, friction: 0.65, restitution: 0.05, depth: 0.35},
  metal:  {density: 8000, friction: 0.35, restitution: 0.22, depth: 0.01},
  bread:  {density: 300,  friction: 0.7,  restitution: 0.02, depth: 0.12},
  cloth:  {density: 400,  friction: 0.8,  restitution: 0.0,  depth: 0.1},
  ground: {density: 0,    friction: 0.7,  restitution: 0.05, depth: 1},
  hand:   {density: 0,    friction: 0.9,  restitution: 0.0,  depth: 1},
};

/* ---------- what a scene is made of ---------- */
export type Shape =
  | {kind: 'box'; w: number; h: number; at?: V2; rot?: number}
  | {kind: 'circle'; r: number; at?: V2}
  | {kind: 'poly'; pts: V2[]};                       // convex, any number of corners (the baker splits it if needed)

export type BodySpec = {
  id: string;
  shapes: Shape[];                                    // body-local, units, y down
  mat: Mat;
  /** kg. Without it: area x the material's depth x density */
  mass?: number;
  x: number; y: number; a?: number;                   // start pose (the body's own origin)
  v?: V2; w?: number;                                 // start speed (units/s) and spin (deg/s)
  fixed?: boolean;                                    // never moves (ground, walls, a boat's side)
  /** moved by hand until `release` (seconds), then it is a free body with the speed it had */
  drive?: (t: number) => {x: number; y: number; a?: number};
  release?: number;
  /** after `release` the body is REMOVED instead of freed (a hand that lets go and leaves) */
  vanish?: boolean;
  /** appears at this time (seconds) */
  from?: number;
  bullet?: boolean;                                   // small fast things: no tunnelling
  linDamp?: number; angDamp?: number;
  /** rolling resistance coefficient (a rough stone on rock ~0.03): a torque against the spin while it touches something */
  crr?: number;
  /** breaks when hit harder than `minSpeed` (m/s): the body is swapped for `pieces` on the contact frame */
  breakable?: {minSpeed: number; pieces: (hit: {x: number; y: number; speed: number; nx: number; ny: number}) => BodySpec[]; burst?: number; after?: number};
  /** collision group: bodies with the same NEGATIVE group never touch each other */
  group?: number;
  /** DEPTH LANE (0, 1, 2 ...): small things in different lanes pass in front of / behind each other instead of stacking
   *  into a tower (a 2D side view has no depth). A lane body touches its own lane, every lane-less body (a table, a
   *  jar) but NOT the main ground: give each lane its own floor (`fixed` + `lane`), a few units lower per lane. */
  lane?: number;
  /** the floor everything lane-less stands on (lane bodies fall past it to their own lane floor) */
  mainGround?: boolean;
  tag?: string;
  fill?: string;                                      // for the debug drawing only
  /** ONE outline of the whole body in its own frame, for DRAWING (a body made of many convex shapes must not be
   *  outlined shape by shape: every seam would show) */
  outline?: V2[];
};

export type PhysScene = {
  name: string;
  dur: number;                                        // seconds
  fps?: number;                                       // default 30
  hz?: number;                                        // simulation steps a second (default 240)
  gravity?: number;                                   // m/s2 (default 9.8)
  bodies: BodySpec[];
  /** pushes: force in newtons on a body's point (units, body-local) between two times */
  forces?: {id: string; from: number; to: number; f: (t: number, s: {x: number; y: number; a: number; vx: number; vy: number; w: number}) => V2; at?: V2}[];
  notes?: string[];
};

/* ---------- the baked file ---------- */
export type BakeEvent = {f: number; a: string; b: string; x: number; y: number; j: number; v: number; kind?: 'hit' | 'break'};
export type BakeTrack = {from: number; x: number[]; y: number[]; a: number[]};       // tenths of a unit / tenths of a degree
/** `home` = for a piece of something that broke: what it was part of and where it sat in that thing's own frame (so the
 *  piece can carry its part of the whole thing's picture) */
export type BakedBody = {id: string; shapes: Shape[]; mat: Mat; mass: number; tag?: string; fill?: string; to?: number; lane?: number; outline?: V2[]; home?: {of: string; x: number; y: number; a: number}};
export type Bake = {
  v: 1; name: string; hash: string; fps: number; frames: number; hz: number;
  bodies: BakedBody[];
  tracks: Record<string, BakeTrack>;
  events: BakeEvent[];
  notes?: string[];
};

export type BodyAt = {x: number; y: number; a: number; vx: number; vy: number; w: number; live: boolean; rest: boolean};

const at = (arr: number[], i: number) => arr[Math.max(0, Math.min(arr.length - 1, i))] / 10;
const sample = (tr: BakeTrack, f: number) => {
  const g = f - tr.from, i = Math.floor(g), k = g - i;
  return {x: at(tr.x, i) + (at(tr.x, i + 1) - at(tr.x, i)) * k, y: at(tr.y, i) + (at(tr.y, i + 1) - at(tr.y, i)) * k, a: at(tr.a, i) + (at(tr.a, i + 1) - at(tr.a, i)) * k};
};

/** Where body `id` is at `t` seconds after the scene's start. `live` is false before it appears and after it broke.
 *  A body that came to rest keeps its last pose for ever (`rest`). */
export function bakeAt(b: Bake, id: string, t: number): BodyAt {
  const tr = b.tracks[id], body = b.bodies.find((q) => q.id === id);
  if (!tr || !body) return {x: 0, y: 0, a: 0, vx: 0, vy: 0, w: 0, live: false, rest: false};
  const f = Math.max(0, t * b.fps);
  const live = f >= tr.from - 1e-6 && (body.to === undefined || f < body.to);
  const fc = Math.max(tr.from, f), p = sample(tr, fc), q = sample(tr, fc + 1);
  const rest = fc - tr.from >= tr.x.length - 1;
  return {...p, vx: (q.x - p.x) * b.fps, vy: (q.y - p.y) * b.fps, w: (q.a - p.a) * b.fps, live, rest};
}

/** SVG transform for a baked body (put the body's art at its own origin inside this group) */
export const bakeT = (s: BodyAt) => `translate(${s.x.toFixed(2)} ${s.y.toFixed(2)}) rotate(${s.a.toFixed(2)})`;

/** Contact events that have happened by time `t`, each with its `age` in seconds (newest last). Use them for dust, chips,
 *  camera shake and the sound cue list: an event's time is exact, so the sound is never early. */
export function bakeEvents(b: Bake, t: number, o: {maxAge?: number; minV?: number; id?: string; kind?: 'hit' | 'break'} = {}) {
  const f = t * b.fps, out: (BakeEvent & {age: number; t: number})[] = [];
  for (const e of b.events) {
    if (e.f > f) break;
    const age = (f - e.f) / b.fps;
    if (o.maxAge !== undefined && age > o.maxAge) continue;
    if (o.minV !== undefined && e.v < o.minV) continue;
    if (o.id && e.a !== o.id && e.b !== o.id) continue;
    if (o.kind && (e.kind ?? 'hit') !== o.kind) continue;
    out.push({...e, age, t: e.f / b.fps});
  }
  return out;
}

/** every body id with a tag (pieces of a broken jar: tag 'sherd') */
export const bakeIds = (b: Bake, tag?: string) => b.bodies.filter((q) => tag === undefined || q.tag === tag).map((q) => q.id);

/** camera shake from the baked hits: 3-6 px decaying over 5 frames, sized by how hard the hit was (m/s) */
export function bakeShake(b: Bake, t: number, o: {minV?: number; px?: number} = {}): V2 {
  let sx = 0, sy = 0;
  for (const e of bakeEvents(b, t, {maxAge: 5 / b.fps, minV: o.minV ?? 1.2})) {
    const k = (1 - e.age / (5 / b.fps)) * Math.min(6, (o.px ?? 2.2) * e.v), ph = e.f * 12.9898;
    sx += Math.sin(ph + e.age * 190) * k * 0.6; sy += Math.cos(ph * 1.7 + e.age * 230) * k;
  }
  return [sx, sy];
}

/* ---------- small geometry helpers shared by the baker, the scenes and the checks ---------- */
export const polyArea = (p: V2[]) => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], c = p[(i + 1) % p.length]; s += a[0] * c[1] - c[0] * a[1]; } return s / 2; };
export const polyCentroid = (p: V2[]): V2 => {
  let cx = 0, cy = 0, s = 0;
  for (let i = 0; i < p.length; i++) { const a = p[i], c = p[(i + 1) % p.length], k = a[0] * c[1] - c[0] * a[1]; cx += (a[0] + c[0]) * k; cy += (a[1] + c[1]) * k; s += k; }
  return s === 0 ? p[0] : [cx / (3 * s), cy / (3 * s)];
};
export const shapePts = (s: Shape, n = 16): V2[] => {
  if (s.kind === 'poly') return s.pts;
  const [ax, ay] = s.at ?? [0, 0];
  if (s.kind === 'circle') return Array.from({length: n}, (_, i) => [ax + s.r * Math.cos((i / n) * 2 * Math.PI), ay + s.r * Math.sin((i / n) * 2 * Math.PI)] as V2);
  const r = ((s.rot ?? 0) * Math.PI) / 180, c = Math.cos(r), sn = Math.sin(r);
  return ([[-s.w / 2, -s.h / 2], [s.w / 2, -s.h / 2], [s.w / 2, s.h / 2], [-s.w / 2, s.h / 2]] as V2[]).map(([x, y]) => [ax + x * c - y * sn, ay + x * sn + y * c] as V2);
};
export const shapeArea = (s: Shape) => (s.kind === 'circle' ? Math.PI * s.r * s.r : s.kind === 'box' ? s.w * s.h : Math.abs(polyArea(s.pts)));
/** a body's outline points in the WORLD at a baked pose */
export const worldPts = (shapes: Shape[], s: {x: number; y: number; a: number}): V2[][] => {
  const r = (s.a * Math.PI) / 180, c = Math.cos(r), sn = Math.sin(r);
  return shapes.map((sh) => shapePts(sh).map(([x, y]) => [s.x + x * c - y * sn, s.y + x * sn + y * c] as V2));
};
/** seeded 0..1 (pure) */
export const h01 = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
