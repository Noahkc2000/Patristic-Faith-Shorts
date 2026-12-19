/* GARMENTS (Ultra T12, 2026-12-19) — cloth, hair and beards that arrive late and settle, wired for the Person rig.
   Opt-in: nothing runs unless a scene gives <LampRig cloth …> (or <Person cloth={…}>). Old videos are untouched.

   WHY A SECOND SOLVER (SimCore.ts already exists)
   SimCore simulates in SCREEN space and damps every particle against the still air, so a robe carried at a steady walk
   trails 15–20° (damping 2.2 /s × 1.3 m/s = 2.9 m/s² of fake drag against 9.8 of gravity). A real robe carried at a steady
   speed hangs almost straight: only speeding up, slowing down, turning and the air move it. So the garments here are
   simulated in the BODY'S OWN FRAME (rig units, 400 = 1 m):
     • the body's acceleration becomes a force the other way (start walking: the hem stays behind; stop: it swings on),
     • a turn of the body is a sideways travel of its front surface (R·sin yaw) and is handled the same way,
     • kneeling or sitting down is a vertical acceleration (cloth and hair go light for a moment, then land),
     • the air is separate: the shot's ONE wind, plus the air the walker pushes through (a walk at 1.3 m/s = a breeze),
     • damping is the cloth's own (folds rubbing, the body inside), so it does not depend on walking speed.
   Every piece also has a SHAPE pull toward how it is drawn at rest (the body inside a robe, a groomed beard): the cloth
   moves, but the drawing never loses its design. Deflections are capped, tighter for holy figures.

   DETERMINISM: pure functions of (key, track, wind, t). The history is sampled once per frame from `track`, the sim runs
   from `t0` and every frame is cached, so frames can be rendered in any order and in parallel tabs. A jump cut in the
   track (a teleport) is detected and does not whip the cloth. No Math.random.

   Research and numbers: docs/research/ULTRA_2026-12/10_CLOTH_HAIR.md. */
import type {V2} from './SimCore';
import type {Wind} from './WindField';

/** What the figure is doing at one moment. x, y, s = where the rig stands on screen (px) and its scale. Everything else is
 *  optional: a channel that is missing simply does not drive the cloth. */
export type ClothPose = {
  x: number; y: number; s?: number;
  /** hips lowered, rig units (kneel 104, sit 130) */
  drop?: number;
  /** body turned about its upright axis, degrees (`yaw` / `bodyYaw`, or turn × 45) */
  yaw?: number;
  /** whole figure leaning, degrees (+ = clockwise on screen) */
  lean?: number;
  /** the head relative to the body: rot = tilt in degrees (the rig's head group rotation), dx/dy rig units */
  head?: {rot?: number; dx?: number; dy?: number};
  /** hand targets in the rig's own units (figure frame), for sleeves */
  hands?: {l?: V2; r?: V2};
  /** foot points in rig units, [sideways, −lift], for the hem */
  feet?: {l: V2; r: V2};
};
export type ClothTrack = (t: number) => ClothPose;

export type GarmentFabric = 'linen' | 'wool' | 'heavyWool' | 'sackcloth' | 'veil';
/** damping per second · how much air catches it · how strongly it keeps its hang (× the piece's own number) */
export const GARMENT_FABRICS: Record<GarmentFabric, {damp: number; drag: number; stiff: number; label: string}> = {
  linen: {damp: 2.8, drag: 1.0, stiff: 0.9, label: 'fine linen: light, every gust moves it'},
  wool: {damp: 3.8, drag: 0.62, stiff: 1.0, label: 'everyday wool: swings once or twice and settles'},
  heavyWool: {damp: 5.0, drag: 0.36, stiff: 1.12, label: 'heavy wool mantle: hangs straight, short slow swing'},
  sackcloth: {damp: 6.0, drag: 0.4, stiff: 1.4, label: 'sackcloth / goat hair: stiff, barely moves'},
  veil: {damp: 1.9, drag: 1.45, stiff: 0.6, label: 'a light veil: long fast flutter'},
};

export type ClothDrive = {
  /** unique per figure per scene (the sim's cache key). Two figures must never share one. */
  key: string;
  track?: ClothTrack;
  /** the shot's ONE wind (`makeWind`) */
  wind?: Wind;
  fabric?: GarmentFabric;
  /** 0..1 soaked: heavier, clings to the body, the wind barely lifts it */
  wet?: number;
  /** seconds: when the sim starts (default 0). Before it everything hangs at rest. */
  t0?: number;
  fps?: number;
  holy?: boolean;
  /** the rig is drawn mirrored (Person flip): screen-right is the figure's −x */
  flip?: boolean;
  /** 'far' = one lean for the whole skirt instead of the banded warp (small figures, crowds) */
  detail?: 'full' | 'far';
  /** how many bands the skirt is cut into (default 4; 3 for short tunics) */
  bands?: number;
  /** scales every deflection (default 1; 0 = cloth frozen) */
  gain?: number;
};

/* ------------------------------------------------ the frame-sampled history ------------------------------------------------ */
const G = 9.8 * 400;                       // gravity, rig units / s²
const MAX_A = 14 * 400;                    // cap on the body's own acceleration felt by cloth (1.4 g)
const CUT_V = 9 * 400;                     // faster than 9 m/s between two frames = a cut, not a move
const YAW_R = 86;                          // the front surface of the body sits this far from its upright axis
const AIR_K = 0.9;                         // walking through still air: m/s of own speed → m/s² of push on the cloth

type Hist = {pose: Map<number, ClothPose>; local: Map<number, V2>};
const D2R = Math.PI / 180;

/** the body's reference point in its OWN units at a frame: screen travel ÷ scale, a turn as sideways travel, a drop as
 *  downward travel. Second differences of this are what the cloth feels. */
function makeHist(d: ClothDrive, fps: number, t0: number) {
  const H: Hist = {pose: new Map(), local: new Map()};
  const still: ClothPose = {x: 0, y: 0, s: 1};
  const poseF = (f: number): ClothPose => {
    let p = H.pose.get(f);
    if (!p) { p = d.track ? d.track(t0 + f / fps) : still; H.pose.set(f, p); }
    return p;
  };
  const sgn = d.flip ? -1 : 1;
  const localF = (f: number): V2 => {
    let q = H.local.get(f);
    if (!q) {
      const p = poseF(f), s = p.s || 1;
      q = [(p.x / s) * sgn + YAW_R * Math.sin((p.yaw ?? 0) * D2R), p.y / s + (p.drop ?? 0)];
      H.local.set(f, q);
    }
    return q;
  };
  /** velocity (units/s) and acceleration (units/s²) of the body at frame f; zero across a cut */
  const motionF = (f: number): {v: V2; a: V2} => {
    const a = localF(f - 1), b = localF(f), c = localF(f + 1);
    const v1: V2 = [(b[0] - a[0]) * fps, (b[1] - a[1]) * fps], v2: V2 = [(c[0] - b[0]) * fps, (c[1] - b[1]) * fps];
    if (Math.hypot(v1[0], v1[1]) > CUT_V || Math.hypot(v2[0], v2[1]) > CUT_V) return {v: [0, 0], a: [0, 0]};
    let ax = (v2[0] - v1[0]) * fps, ay = (v2[1] - v1[1]) * fps;
    const m = Math.hypot(ax, ay);
    if (m > MAX_A) { ax *= MAX_A / m; ay *= MAX_A / m; }
    return {v: [(v1[0] + v2[0]) / 2, (v1[1] + v2[1]) / 2], a: [ax, ay]};
  };
  return {poseF, motionF};
}

/* ------------------------------------------------ the solver ------------------------------------------------ */
type GNode = {pin?: boolean; drag?: number; om?: number; heavy?: number};
/** a link is HARD (the cloth cannot stretch: solved by position) unless it has `ks`: then it is a soft spring of that
 *  strength (1/s²). Soft links are forces, so their feel does not change with the number of substeps. */
type GLink = {i: number; j: number; len: number; ks?: number};
type GSpec = {
  key: string; t: number; t0: number; fps: number;
  nodes: GNode[]; links: GLink[];
  /** where every node sits when the piece is at rest in its parent, in the figure frame, for a given pose */
  pose: (p: ClothPose) => V2[];
  damp: number;
  /** share of the body's sideways / vertical acceleration this piece feels (a skirt does not feel the kneel drop) */
  feel?: V2;
  drive: ClothDrive;
  floorY?: number;
  circles?: (p: ClothPose, time: number) => {c: V2; r: number}[];
  hit?: number[];
};
type Sim = {frame: number; x: Float64Array; p: Float64Array; frames: Float32Array[]; hist: ReturnType<typeof makeHist>};
const CACHE = new Map<string, Sim>();
const CACHE_MAX = 240;
export const clearGarmentCache = () => CACHE.clear();
const SUB = 6;

const lerpPts = (a: V2[], b: V2[], u: number): V2[] => a.map((p, i) => [p[0] + (b[i][0] - p[0]) * u, p[1] + (b[i][1] - p[1]) * u]);

function solve(o: GSpec): V2[] {
  const {fps, t0} = o, N = o.nodes.length, d = o.drive;
  const target = Math.max(0, Math.round((o.t - t0) * fps));
  let s = CACHE.get(o.key);
  if (!s) {
    const hist = makeHist(d, fps, t0);
    const P0 = o.pose(hist.poseF(0));
    const x = new Float64Array(2 * N);
    P0.forEach((p, i) => { x[2 * i] = p[0]; x[2 * i + 1] = p[1]; });
    s = {frame: -1, x, p: Float64Array.from(x), frames: [], hist};
    // settle for a second in the first pose with the first moment's wind, then stop it dead: frame 0 is at rest
    for (let k = 0; k < fps * SUB; k++) step(s, o, 0, 0, true);
    s.p.set(s.x);
  }
  while (s.frame < target) {
    const f = s.frame + 1;
    if (f > 0) for (let k = 1; k <= SUB; k++) step(s, o, f - 1, k / SUB, false);
    s.frame = f; s.frames[f] = Float32Array.from(s.x);
  }
  CACHE.delete(o.key); CACHE.set(o.key, s);
  if (CACHE.size > CACHE_MAX) { const first = CACHE.keys().next().value; if (first !== undefined) CACHE.delete(first); }
  const F = s.frames[target];
  const out: V2[] = [];
  for (let i = 0; i < N; i++) out.push([F[2 * i], F[2 * i + 1]]);
  return out;
}

function step(s: Sim, o: GSpec, f: number, u: number, warm: boolean) {
  const {fps, t0} = o, d = o.drive, N = o.nodes.length, dt = 1 / (fps * SUB), {x, p} = s;
  const pa = s.hist.poseF(f), pb = warm ? pa : s.hist.poseF(f + 1);
  const rest = warm ? o.pose(pa) : lerpPts(o.pose(pa), o.pose(pb), u);
  const ma = warm ? {v: [0, 0] as V2, a: [0, 0] as V2} : s.hist.motionF(f), mb = warm ? ma : s.hist.motionF(f + 1);
  const feel = o.feel ?? [1, 1];
  // the body's acceleration, felt the other way round
  const ax = -(ma.a[0] + (mb.a[0] - ma.a[0]) * u) * feel[0], ay = -(ma.a[1] + (mb.a[1] - ma.a[1]) * u) * feel[1];
  // gravity as the leaning body sees it
  const lean = ((pa.lean ?? 0) + ((pb.lean ?? 0) - (pa.lean ?? 0)) * u) * D2R;
  const gx = G * Math.sin(lean), gy = G * Math.cos(lean);
  // the air: the shot's wind where the figure stands + the air it walks through
  const time = t0 + (f + u) / fps, sgn = d.flip ? -1 : 1;
  let wx = 0, wy = 0;
  if (d.wind) { const w = d.wind.accel(time, [pa.x, pa.y]); wx = w[0] * sgn * 400; wy = w[1] * 400; }
  wx -= (ma.v[0] + (mb.v[0] - ma.v[0]) * u) * AIR_K;
  const wet = d.wet ?? 0, dragK = 1 - 0.72 * wet;
  const damp = Math.exp(-o.damp * (1 + 0.8 * wet) * dt);
  for (let i = 0; i < N; i++) {
    const n = o.nodes[i];
    if (n.pin) { x[2 * i] = p[2 * i] = rest[i][0]; x[2 * i + 1] = p[2 * i + 1] = rest[i][1]; continue; }
    const xi = x[2 * i], yi = x[2 * i + 1];
    const k = (n.drag ?? 1) * dragK, om2 = (n.om ?? 0) ** 2, hv = n.heavy ?? 1;
    const fx = gx + ax + wx * k / hv + om2 * (rest[i][0] - xi), fy = gy + ay + wy * k / hv + om2 * (rest[i][1] - yi);
    const vx = (xi - p[2 * i]) * damp, vy = (yi - p[2 * i + 1]) * damp;
    p[2 * i] = xi; p[2 * i + 1] = yi;
    x[2 * i] = xi + vx + fx * dt * dt; x[2 * i + 1] = yi + vy + fy * dt * dt;
  }
  // soft links: springs (shear, bend, width)
  for (const L of o.links) {
    if (L.ks === undefined) continue;
    const dx = p[2 * L.j] - p[2 * L.i], dy = p[2 * L.j + 1] - p[2 * L.i + 1], dist = Math.hypot(dx, dy) || 1e-9;
    const c = ((dist - L.len) / dist) * L.ks * dt * dt * 0.5;
    if (!o.nodes[L.i].pin) { x[2 * L.i] += dx * c; x[2 * L.i + 1] += dy * c; }
    if (!o.nodes[L.j].pin) { x[2 * L.j] -= dx * c; x[2 * L.j + 1] -= dy * c; }
  }
  const cs = o.circles ? o.circles(pa, time) : [];
  for (let it = 0; it < 3; it++) {
    for (const L of o.links) {
      if (L.ks !== undefined) continue;
      const wi = o.nodes[L.i].pin ? 0 : 1, wj = o.nodes[L.j].pin ? 0 : 1, W = wi + wj;
      if (!W) continue;
      const dx = x[2 * L.j] - x[2 * L.i], dy = x[2 * L.j + 1] - x[2 * L.i + 1], dist = Math.hypot(dx, dy) || 1e-9;
      const c = ((dist - L.len) / dist) / W;
      x[2 * L.i] += dx * c * wi; x[2 * L.i + 1] += dy * c * wi;
      x[2 * L.j] -= dx * c * wj; x[2 * L.j + 1] -= dy * c * wj;
    }
    if (cs.length && o.hit) for (const i of o.hit) for (const cl of cs) {
      const ex = x[2 * i] - cl.c[0], ey = x[2 * i + 1] - cl.c[1], dist = Math.hypot(ex, ey);
      if (dist >= cl.r || dist < 1e-6) continue;
      // pushed out sideways only: a foot opens the hem, it never lifts the cloth off the ground like a ball
      x[2 * i] = cl.c[0] + (ex >= 0 ? 1 : -1) * Math.sqrt(Math.max(0, cl.r * cl.r - ey * ey));
    }
    if (o.floorY !== undefined) for (let i = 0; i < N; i++) if (!o.nodes[i].pin && x[2 * i + 1] > o.floorY) {
      x[2 * i + 1] = o.floorY; p[2 * i + 1] = o.floorY;
      p[2 * i] = x[2 * i] - (x[2 * i] - p[2 * i]) * 0.4;             // the hem drags on the ground
    }
  }
}

const fabOf = (d: ClothDrive, fallback: GarmentFabric = 'wool') => GARMENT_FABRICS[d.fabric ?? fallback];
const clampN = (v: number, m: number) => (v < -m ? -m : v > m ? m : v);

/* ------------------------------------------------ 1. the robe skirt ------------------------------------------------ */
/** Rig numbers (Person.tsx): the robe's sides run from (±122, −300) at the hips to the hem corners (±138, −8); a short
 *  tunic ends at (±132, −122). */
export const SKIRT = {topY: -300, topHW: 122, hemHW: 138, hemY: -8, shortHW: 132, shortY: -122} as const;
/** skirt tuning (2026-12-19, on a 0.73 m wool skirt): om0/om1 = how strongly the hem / the hips keep the drawn cone (rad/s),
 *  width / shear / bend = soft springs (1/s²), air = how much more a skirt catches the air than a single thread,
 *  carry = how much of the body's own speeding up and slowing down the skirt feels (the legs inside carry the rest) */
export const SK = {om0: 5.6, om1: 12, width: 70, shear: 14, bend: 40, air: 1.6, carry: 0.55};
export type SkirtRow = {l: V2; r: V2};
export type SkirtOut = {
  /** rest and simulated edge points per row (row 0 = the hip line, which never moves), body drawing units */
  rest: SkirtRow[]; rows: SkirtRow[];
  /** the single lean, degrees about y −430, that matches the hem's sideways travel (the 'far' level of detail) */
  skew: number;
};
export const skirtRest = (short: boolean, bands: number): SkirtRow[] => {
  const hw1 = short ? SKIRT.shortHW : SKIRT.hemHW, y1 = short ? SKIRT.shortY : SKIRT.hemY;
  return Array.from({length: bands + 1}, (_, r) => {
    const v = r / bands, hw = SKIRT.topHW + (hw1 - SKIRT.topHW) * v, y = SKIRT.topY + (y1 - SKIRT.topY) * v;
    return {l: [-hw, y] as V2, r: [hw, y] as V2};
  });
};
/** The skirt of a robe or tunic at time t. When the track gives `feet`, a striding foot opens the hem. */
function skirtRaw(d: ClothDrive, t: number, short: boolean): V2[] {
  const R = d.bands ?? (short ? 3 : 4), fps = d.fps ?? 30, t0 = d.t0 ?? 0;
  const rest = skirtRest(short, R), F = fabOf(d);
  const flat: V2[] = rest.flatMap((q) => [q.l, q.r]);
  const nodes: GNode[] = [], links: GLink[] = [];
  const wet = d.wet ?? 0;
  for (let r = 0; r <= R; r++) {
    const v = r / R;
    // the body inside holds the top of the skirt; the hem is nearly free. Stiff cloth keeps its cone better.
    const om = (SK.om0 + SK.om1 * (1 - v) ** 2) * F.stiff * (1 + 0.25 * wet);
    for (let c = 0; c < 2; c++) nodes.push({pin: r === 0, drag: F.drag * SK.air * (0.3 + 0.7 * v) * (d.holy ? 0.6 : 1), om, heavy: r === R ? 1.25 : 1});
  }
  const dist = (a: V2, b: V2) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  for (let r = 0; r <= R; r++) {
    const L = 2 * r, Rr = 2 * r + 1;
    if (r > 0) links.push({i: L, j: Rr, len: dist(flat[L], flat[Rr]) * (1 - 0.06 * wet * (r / R)), ks: SK.width});
    if (r < R) {
      links.push({i: L, j: L + 2, len: dist(flat[L], flat[L + 2])}, {i: Rr, j: Rr + 2, len: dist(flat[Rr], flat[Rr + 2])});
      links.push({i: L, j: Rr + 2, len: dist(flat[L], flat[Rr + 2]), ks: SK.shear * F.stiff}, {i: Rr, j: L + 2, len: dist(flat[Rr], flat[L + 2]), ks: SK.shear * F.stiff});
    }
    if (r < R - 1) links.push({i: L, j: L + 4, len: dist(flat[L], flat[L + 4]), ks: SK.bend * F.stiff}, {i: Rr, j: Rr + 4, len: dist(flat[Rr], flat[Rr + 4]), ks: SK.bend * F.stiff});
  }
  return solve({
    key: `skirt:${d.key}:${short ? 's' : 'l'}${R}`, t, t0, fps, nodes, links, pose: () => flat, damp: F.damp * (d.holy ? 1.25 : 1), feel: [SK.carry * (d.holy ? 0.75 : 1), 0], drive: d,
    floorY: short ? undefined : 8,
    circles: short ? undefined : (p) => (p.feet ? [p.feet.l, p.feet.r].map((q) => ({c: [q[0], q[1] - 16] as V2, r: 30})) : []),
    hit: short ? undefined : [2 * R, 2 * R + 1, 2 * R - 2, 2 * R - 1],
  });
}
export function skirtSim(d: ClothDrive, t: number, o: {short?: boolean} = {}): SkirtOut {
  const short = !!o.short, R = d.bands ?? (short ? 3 : 4), wet = d.wet ?? 0;
  const rest = skirtRest(short, R), gain = d.gain ?? 1;
  if (gain === 0) return {rest, rows: rest, skew: 0};
  const pts = skirtRaw(d, t, short);
  // what the same skirt does on a figure that stands still in still air (its own weight pulls the cone in a little):
  // the picture shows only the DIFFERENCE from that, so a still figure is exactly the drawn figure
  const isEq = !d.track && !d.wind && !wet && !d.holy;
  const eq = isEq ? pts : skirtRaw({key: '__eq', fabric: d.fabric, bands: d.bands, fps: d.fps, gain: 1}, 0, short);
  // cap the travel (a hem never flies past 40 % of its drop; holy figures less) and apply the gain
  const cap = (short ? 0.42 : 0.34) * (d.holy ? 0.7 : 1);
  const rows: SkirtRow[] = rest.map((q, r) => {
    if (r === 0) return q;
    const drop = q.l[1] - SKIRT.topY, m = drop * cap;
    // the LEGS are inside: the side the cloth is pushed AGAINST presses onto the leg and stops (softly), the free side billows
    const lim = Math.abs(q.r[0]) * 0.4;
    const fix = (sim: V2, e: V2, rs: V2, side: number): V2 => {
      let dx = clampN((sim[0] - e[0]) * gain, m);
      if (dx * side < 0) dx = -side * lim * Math.tanh(Math.abs(dx) / lim);
      return [rs[0] + dx, Math.min(short ? 1e9 : 8, rs[1] + clampN((sim[1] - e[1]) * gain, m * 0.5))];
    };
    return {l: fix(pts[2 * r], eq[2 * r], q.l, -1), r: fix(pts[2 * r + 1], eq[2 * r + 1], q.r, 1)};
  });
  const hem = rows[R], hr = rest[R];
  const shift = ((hem.l[0] - hr.l[0]) + (hem.r[0] - hr.r[0])) / 2;
  return {rest, rows, skew: Math.atan2(shift, 430) / D2R};
}

/* ------------------------------------------------ 2. a strand: beard, lock of hair, mantle end, veil tail, sleeve ------------------------------------------------ */
export type StrandOpts = {
  /** unique within the figure: 'beard', 'lockR', 'endL', 'tailR', 'sleeveL' … */
  id: string;
  /** what it hangs from: the head (follows head tilt and nod), the body, or a hand */
  parent?: 'head' | 'body' | 'handL' | 'handR';
  /** where it is fixed, in the parent's own rest coordinates (rig units) */
  root: V2;
  /** its length and groomed direction (degrees from straight down, + toward +x) */
  len: number; dir?: number;
  n?: number;
  /** how strongly it keeps its groomed shape, rad/s (beard 16, lock 11, mantle end 7, veil tail 2.5) */
  om?: number;
  damp?: number; drag?: number;
  /** degrees: the piece never swings further than this from its groomed direction */
  cap?: number;
  fabric?: GarmentFabric;
};
export type StrandOut = {
  /** points in the figure frame, 0 = root */
  pts: V2[];
  /** degrees the whole piece has swung from its groomed direction in its parent's CURRENT frame (+ = toward +x) */
  swing: number;
  /** degrees the lower half has swung MORE than the upper half (the tip arrives later) */
  bend: number;
};
const headXf = (p: ClothPose, q: V2): V2 => {
  const h = p.head; if (!h) return q;
  const a = (h.rot ?? 0) * D2R, c = Math.cos(a), s = Math.sin(a), dx = q[0], dy = q[1] + 430;
  return [dx * c - dy * s + (h.dx ?? 0), -430 + dx * s + dy * c + (h.dy ?? 0)];
};
const parentXf = (parent: StrandOpts['parent'], p: ClothPose, q: V2, home: V2): V2 => {
  if (parent === 'head') return headXf(p, q);
  if (parent === 'handL' || parent === 'handR') {
    const h = parent === 'handL' ? p.hands?.l : p.hands?.r;
    return h ? [q[0] + h[0] - home[0], q[1] + h[1] - home[1]] : q;
  }
  return q;
};
const ang = (a: V2, b: V2) => Math.atan2(b[0] - a[0], b[1] - a[1]) / D2R;
const wrap = (a: number) => ((a + 540) % 360) - 180;

export function strandSim(d: ClothDrive, t: number, o: StrandOpts, now?: ClothPose): StrandOut {
  const n = o.n ?? 2, seg = o.len / n, th = (o.dir ?? 0) * D2R, fps = d.fps ?? 30, t0 = d.t0 ?? 0;
  const F = fabOf(d, o.fabric ?? 'wool'), gain = d.gain ?? 1;
  const local: V2[] = Array.from({length: n + 1}, (_, i) => [o.root[0] + Math.sin(th) * seg * i, o.root[1] + Math.cos(th) * seg * i]);
  const pose = (p: ClothPose) => local.map((q) => parentXf(o.parent, p, q, o.root));
  const om = (o.om ?? 9) * (d.holy ? 1.3 : 1);
  const nodes: GNode[] = local.map((_, i) => ({pin: i === 0, drag: (o.drag ?? F.drag) * (0.4 + 0.6 * i / n) * (d.holy ? 0.5 : 1), om: om * (1.5 - 0.5 * i / n)}));
  const links: GLink[] = [];
  for (let i = 0; i < n; i++) links.push({i, j: i + 1, len: seg});
  const pts = solve({key: `strand:${d.key}:${o.id}`, t, t0, fps, nodes, links, pose, damp: (o.damp ?? F.damp) * (d.holy ? 1.4 : 1), drive: d});
  // where the parent has the piece NOW (the rig draws the piece inside the parent's group, so only the difference shows)
  const P = now ?? (d.track ? d.track(t) : {x: 0, y: 0});
  const home = pose(P);
  const cap = (o.cap ?? 14) * (d.holy ? 0.6 : 1);
  const mid = Math.max(1, Math.round(n / 2));
  const sw = (i: number) => wrap(ang(pts[0], pts[i]) - ang(home[0], home[i]));
  const swing = clampN(sw(n) * gain, cap);
  const upper = clampN(sw(mid) * gain, cap);
  return {pts, swing, bend: n >= 2 ? clampN((wrap(ang(pts[mid], pts[n]) - ang(home[mid], home[n])) * gain) - upper, cap) : 0};
}

/* ------------------------------------------------ 3. numbers a check can read ------------------------------------------------ */
/** Sample a scalar response over time: when it peaks after `at`, how far, and when it stays inside `band` for good. */
export function settleReport(fn: (t: number) => number, at: number, until: number, fps = 30, band = 0.5) {
  let peak = 0, peakT = at, last = at;
  const rest = fn(until);
  for (let f = Math.round(at * fps); f <= Math.round(until * fps); f++) {
    const tt = f / fps, v = fn(tt) - rest;
    if (Math.abs(v) > Math.abs(peak)) { peak = v; peakT = tt; }
    if (Math.abs(v) > band) last = tt;
  }
  return {peak, peakAfter: peakT - at, settledAfter: last - at, rest};
}

/** Darker, heavier-looking cloth colours for a soaked figure (skin and hair untouched). k 0..1. */
export const wetColour = (hex: string, k: number) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex); if (!m || k <= 0) return hex;
  const n = parseInt(m[1], 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const mx = Math.max(r, g, b), f = 1 - 0.3 * k, sat = 1 + 0.18 * k;
  const ch = (c: number) => Math.round(Math.max(0, Math.min(255, (mx - (mx - c) * sat) * f)));
  return '#' + [ch(r), ch(g), ch(b)].map((c) => c.toString(16).padStart(2, '0')).join('');
};
