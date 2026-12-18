/* HAIR + BEARD — clumped strand groups that FOLLOW the head and keep their groomed shape (T3, 2026-12-18; opt-in).

   Today RealHair.tsx draws hair as static clumps that only move with the head transform, and the beard rotates as one
   piece by `beardSway` (a sine + an optional spring lag). Real long hair and beards lag the head, swing out on a turn,
   bounce twice per stride on a walk (animation-physics 03: "cloth and hair bounce twice per stride, lagging 2–4 f"),
   and drift in a gust — while still keeping their STYLE (a centre part stays a centre part).

   How games do it, simplified to 2D:
   • a few CLUMPS, each a short strand of 3–5 particles (never per-hair) — clumps are what read on screen (RealHair.tsx
     already draws hair as clumps; this gives each clump a moving spine);
   • inextensible segments (XPBD distance, zero compliance) — Müller, Kim & Chentanez "Fast Simulation of Inextensible
     Hair and Fur" (FTL, VRIPHYS 2012) shows length is what matters most for believable hair;
   • LOCAL SHAPE: every particle is softly pulled toward its groomed position in the head frame, strong at the root,
     weak at the tip (the "local/global shape constraints" idea used by real-time hair systems such as AMD TressFX) — so
     hair moves but never loses the hairstyle;
   • damping grows with length; wind from WindField; the head (a circle) and shoulders (a capsule) as colliders.

   Holy figures: Christ's icon hair (hairVariant 'icon') should move only a little: pass `holy` → stronger shape pull,
   more damping, smaller wind — dignified, never flying about. */
import {Collider, DistC, ParticleSpec, PinSpec, V2, Xform, applyX, simulate, smoothPath} from './SimCore';
import {ribbonPath} from './ClothStrip';

export type Clump = {
  root: V2;              // head-local root (rig units, head centre (0, −545), radius 125)
  dir: number;           // groomed direction in degrees (0 = straight down, + toward +x)
  len: number;           // clump length in rig units
  n?: number;            // segments (3–5)
  curl?: number;         // groomed bend along the clump, degrees per segment (waves / a lock curving over the shoulder)
  width?: number;        // drawing width at the root (rig units)
  shape?: number;        // 0..1 how strongly it holds the groomed shape (default 0.5; beards 0.7, loose long hair 0.35)
};

export type HairSpec = {
  key: string; t: number; t0?: number; fps?: number;
  /** WORLD transform of the head group over time (figure x/y/scale + head tilt/nod/turn) */
  head: (t: number) => Xform;
  clumps: Clump[];
  wind?: (t: number, p: V2) => V2;
  /** world-space colliders besides the head itself (shoulders, a raised arm) */
  colliders?: (t: number) => Collider[];
  holy?: boolean;
  damping?: number;
  /** false for beards (their roots sit INSIDE the head circle); default true for hair */
  headCollider?: boolean;
};

const restPts = (c: Clump): V2[] => {
  const n = c.n ?? 4, seg = c.len / n, out: V2[] = [[c.root[0], c.root[1]]];
  let a = c.dir;
  for (let i = 1; i <= n; i++) {
    const p = out[i - 1], r = (a * Math.PI) / 180;
    out.push([p[0] + Math.sin(r) * seg, p[1] + Math.cos(r) * seg]);
    a += c.curl ?? 0;
  }
  return out;
};

/** Simulate all clumps; returns each clump's points in WORLD space (index 0 = root). */
export function hairClumps(o: HairSpec): V2[][] {
  const particles: ParticleSpec[] = [], cons: DistC[] = [], pins: PinSpec[] = [];
  const ranges: [number, number][] = [];
  o.clumps.forEach((c) => {
    const R = restPts(c), base = particles.length, X0 = o.head(o.t0 ?? 0);
    R.forEach((p, i) => particles.push({pos: applyX(X0, p), invMass: i === 0 ? 0 : 1, drag: (o.holy ? 0.4 : 1) * (0.3 + 0.7 * i / (R.length - 1))}));
    for (let i = 0; i + 1 < R.length; i++) cons.push({i: base + i, j: base + i + 1, compliance: 0});
    pins.push({i: base, at: (tt) => applyX(o.head(tt), R[0])});
    // local shape: soft pins toward the groomed pose, root → tip falloff (applied every substep → a spring in the head frame)
    const sh = (c.shape ?? 0.5) * (o.holy ? 1.6 : 1);
    for (let i = 1; i < R.length; i++) {
      const k = Math.min(0.9, sh * 0.22 * Math.pow(1 - (i - 1) / R.length, 1.6));
      if (k > 0.002) pins.push({i: base + i, at: (tt) => applyX(o.head(tt), R[i]), strength: k});
    }
    ranges.push([base, particles.length]);
  });
  const s0 = o.head(o.t0 ?? 0).s ?? 1;
  const headCol = (tt: number): Collider[] => {
    const X = o.head(tt), c = applyX(X, [0, -545]);
    return [...(o.headCollider === false ? [] : [{a: c, b: c, r: 118 * (X.s ?? 1)}]), ...(o.colliders ? o.colliders(tt) : [])];
  };
  const pts = simulate({key: `hair:${o.key}`, particles, constraints: cons, pins, t: o.t, t0: o.t0, fps: o.fps,
    pxPerM: 400 * s0, damping: o.damping ?? (o.holy ? 4 : 2.6), wind: o.wind ? ((tt, p) => { const w = o.wind!(tt, p); const k = o.holy ? 0.35 : 1; return [w[0] * k, w[1] * k]; }) : undefined,
    colliders: headCol, substeps: 6, iterations: 2});
  return ranges.map(([a, b]) => pts.slice(a, b));
}

/** Draw clumps as tapered locks (root width → a point), fill + ink like RealHair. */
export function clumpPaths(clumps: V2[][], specs: Clump[], s = 1): string[] {
  return clumps.map((pts, i) => ribbonPath(pts, (specs[i].width ?? 26) * s, 2 * s));
}

/* ------------------------------------------------ ready-made clump sets (head-local rig units) ------------------------------------------------ */
/** Long centre-parted hair falling behind the shoulders (Christ 'nazarene'/'icon', Nazirites, women's hair under a veil edge).
 *  Locks sit just outside the head circle at the jaw line and fall down the back/shoulders. Mirror for the other side. */
export const LONG_HAIR_CLUMPS = (side: 1 | -1 = 1): Clump[] => [
  {root: [side * 112, -560], dir: side * 8, len: 150, n: 4, curl: side * -2, width: 30, shape: 0.55},
  {root: [side * 120, -520], dir: side * 12, len: 140, n: 4, curl: side * -3, width: 28, shape: 0.5},
  {root: [side * 104, -480], dir: side * 16, len: 120, n: 4, curl: side * -4, width: 24, shape: 0.45},
];
/** The icon "one lock forward over the left shoulder" (Christ, viewer's right) — CLAUDE.md 2026-12-06 hair v2. */
export const ICON_FORWARD_LOCK: Clump = {root: [96, -470], dir: 6, len: 120, n: 4, curl: -3, width: 26, shape: 0.65};
/** Beard tip locks (the lower half of a long beard): the beard body stays on the face; these 3 tips swing. */
export const BEARD_TIP_CLUMPS = (long = true): Clump[] => [
  {root: [-28, -470], dir: -6, len: long ? 70 : 40, n: 3, width: 22, shape: 0.7},
  {root: [0, -462], dir: 0, len: long ? 82 : 46, n: 3, width: 26, shape: 0.7},
  {root: [28, -470], dir: 6, len: long ? 70 : 40, n: 3, width: 22, shape: 0.7},
];
/** A veil / headcloth tail hanging behind the shoulder (Theotokos' maphorion edge, a woman's mantle end). */
export const VEIL_TAIL_CLUMP = (side: 1 | -1 = 1): Clump => ({root: [side * 128, -470], dir: side * 10, len: 200, n: 5, width: 60, shape: 0.4});

/** Smooth spine of a clump (for strand lines inside a lock). */
export const clumpSpine = (pts: V2[]) => smoothPath(pts);
