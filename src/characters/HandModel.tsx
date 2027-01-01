/*
  TRUE HANDS (opt-in, mastery workstream 1, 2026-12-17; owner: "hands can be too big … not pleasing", "hand and arm positions
  … super awkward", "hand and finger movements accurate and the physics behind how they move completely correct", no mitts).
  Rules for using it: .claude/skills/animation-physics/references/09_HANDS_MASTERY.md · research: docs/research/MASTERY_2026-12/01_HANDS.md

  A small 3D hand skeleton, drawn as a 2D storybook hand:
    • real proportions (ANSUR II / anatomy): breadth ≈ 0.45 × length, finger lengths middle 1 · ring 0.93 · index 0.90 ·
      little 0.75, knuckles on an ARC (middle highest, little lowest), phalanges ≈ 50 / 28 / 22 % of each finger, the thumb on
      the INDEX side with its own metacarpal (the thenar mass + the web to the index);
    • `stock` widens + thickens the hand (palm breadth, finger girth, thickness) WITHOUT lengthening it — the storybook
      chunkiness that matches our thick tube arms, while the length stays sized to the forearm (never to the big head);
    • every finger is a joint chain MCP → PIP → DIP with DIP = 2/3 PIP (Rijpkema & Girard 1991) and anatomical limits;
    • the resting CASCADE (little finger curls most), TENODESIS (wrist extension curls the fingers, flexion opens them);
    • the forearm ROLL decides what the viewer sees: back of the hand, edge (thumb toward the camera) or the palm; PITCH
      foreshortens a hand pointing at the camera;
    • grips are SOLVED around the object: a power grip wraps a cylinder of a given diameter, the hook grip carries a handle,
      the tripod pinches a pen — the held prop sits between the far and the near fingers (real layering);
    • shape changes are STAGGERED (close: little → index, thumb last; open: thumb + index first, a small fan overshoot), the
      wrist leads; tiny seeded idle curl so a hand is never frozen. Pure functions of time — no Math.random.

  Hand-local 3D frame (before the view): origin = wrist joint, +x along the middle metacarpal toward the fingertips,
  +y across the hand toward the THUMB side, +z out of the BACK of the hand (dorsal). Units: hand lengths (L = 1).
  View: wrist deviation (about z) and flexion (about y), then forearm roll (about x: 0 = back of hand to camera, 90 = thumb side
  toward camera, 180 = palm to camera), then pitch (+ = fingertips toward the camera). Screen = (x, y), depth = z (+ = nearer).
*/
import React from 'react';

type Pt = [number, number];
type V3 = [number, number, number];

export type FingerPose = {mcp: number; pip: number; dip?: number; spr?: number};
/** thumb angles; `t` = the hand-local TIP TARGET it was solved from (re-solved when the hand's build changes) */
export type ThumbPose = {abd: number; opp: number; mcp: number; ip: number; t?: V3};
/** a full hand pose. Angles in degrees. flex + = toward the palm; dev + = toward the thumb (radial). */
export type HandPose3 = {
  f: [FingerPose, FingerPose, FingerPose, FingerPose]; // index, middle, ring, little
  th: ThumbPose;
  flex: number; dev: number; roll: number; pitch: number;
  cup: number; // palm arch 0..1 (ring + little metacarpals come forward)
  anchor: 'wrist' | 'grip' | 'pinch' | 'hook' | 'palm' | 'key';
  /** solve the thumb tip onto a finger: [finger 0..3, 'pad' (palm side of the distal phalanx) | 'tip' | 'side' (the thumb-side
   *  flank of the MIDDLE phalanx: the lateral / key pinch)] */
  thTo?: [number, 'pad' | 'tip' | 'side'];
  /** Ultra T10: how far the fingers fan round a ROUND object (0 = a cylinder, 4 = a ball) */
  spread?: number;
  grip?: number; // object diameter in hand lengths (power grip / hook)
  stock?: number; // build: 1 = anatomical; >1 broader + thicker (storybook)
  slender?: boolean; // narrower palm + fingers (women, youths)
  prepared?: boolean; // grip / thumb already solved (blended plans)
};
export type TrueHandKind = 'relaxed' | 'open' | 'point' | 'fist' | 'grip' | 'pinch' | 'bless' | 'pray' | 'cup' | 'palmUp'
  | 'hook' | 'tripod' | 'rest' | 'fan';
/** Ultra T10 (2026-12-19): four more grips, kept in their own list so the older sheets that walk TRUE_HANDS do not change */
export type MoreHandKind = 'ball' | 'lateral' | 'platform' | 'hug';
export type AnyHandKind = TrueHandKind | MoreHandKind;

/* ---------------- anatomy (hand lengths, anatomical build) ---------------- */
// MCP joint centres: the knuckle ARC — middle highest, little lowest (Loomis/Hampton construction; anatomy4sculptors)
const KN: V3[] = [[0.505, 0.150, 0], [0.525, 0.050, 0], [0.505, -0.048, 0], [0.455, -0.140, 0]];
// finger length from the MCP joint: index 0.90, ring 0.93, little 0.75 of the middle (Korean segment study, Anat Cell Biol 2024)
const FLEN = [0.430, 0.475, 0.442, 0.356];
const SEG = [0.5, 0.28, 0.22]; // proximal / middle / distal (Littler ratio; Fibonacci-like, J Nat Sci Med 2021)
// radii at the start of each phalanx + at the tip
const FRAD: number[][] = [[0.056, 0.051, 0.046, 0.041], [0.058, 0.053, 0.047, 0.042], [0.054, 0.049, 0.044, 0.040], [0.047, 0.043, 0.039, 0.035]];
const TH_BASE: V3 = [0.07, 0.115, -0.035];
const TH_LEN = [0.215, 0.165, 0.135];
const TH_RAD = [0.082, 0.064, 0.058, 0.049];
const PALM_TOP = 0.045, PALM_BOT = -0.085; // back / palm surfaces (z)
const PALM_XY: Pt[] = [[-0.01, -0.135], [0.10, -0.172], [0.30, -0.186], [0.43, -0.182], [0.478, -0.150], [0.522, -0.064], [0.545, 0.040],
  [0.528, 0.132], [0.49, 0.186], [0.36, 0.198], [0.20, 0.182], [0.07, 0.150], [-0.01, 0.128]];
const LIM = {mcp: [-20, 92], pip: [-5, 110], dip: [-10, 80]};

/** the hand's dimensions for a build: `stock` scales breadth (y), thickness (z) and girth (radii); length never changes */
type Dims = {kn: V3[]; frad: number[][]; thBase: V3; thRad: number[]; top: number; bot: number; palm: Pt[]; sy: number; sz: number};
const dimsMemo = new Map<string, Dims>();
const dims = (stock = 1, slender = false): Dims => {
  const key = `${stock.toFixed(3)}${slender ? 's' : ''}`;
  const m = dimsMemo.get(key);
  if (m) return m;
  const sy = stock * (slender ? 0.9 : 1), sz = stock * (slender ? 0.92 : 1), sr = stock * (slender ? 0.88 : 1);
  const d: Dims = {
    kn: KN.map(([x, y, z]) => [x, y * sy, z] as V3), frad: FRAD.map((r) => r.map((v) => v * sr)),
    thBase: [TH_BASE[0], TH_BASE[1] * sy, TH_BASE[2] * sz], thRad: TH_RAD.map((v) => v * sr), top: PALM_TOP * sz, bot: PALM_BOT * sz,
    palm: PALM_XY.map(([x, y]) => [x, y * sy] as Pt), sy, sz,
  };
  dimsMemo.set(key, d);
  return d;
};
const dimsOf = (p: HandPose3) => dims(p.stock ?? 1, !!p.slender);

/* ---------------- vector helpers ---------------- */
const rad = (d: number) => (d * Math.PI) / 180;
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a: V3, s: number): V3 => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (a: V3): V3 => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/* ---------------- the thumb: metacarpal (thenar) + 2 phalanges, solved from a TIP TARGET ---------------- */
// bend direction: across the palm toward the little finger, a little palmward (the thumb's flexion axis is turned ~80°)
const thumbBend = (dm: V3): V3 => { const b0: V3 = [0.12, -Math.cos(rad(30)), -Math.sin(rad(30))]; return norm(add(b0, mul(dm, -dot(b0, dm)))); };
const thumbDirs = (T: ThumbPose): V3[] => {
  const dm = norm([Math.cos(rad(T.abd)) * Math.cos(rad(T.opp)), Math.sin(rad(T.abd)) * Math.cos(rad(T.opp)), -Math.sin(rad(T.opp))]);
  const b0 = thumbBend(dm);
  const at = (a: number) => norm(add(mul(dm, Math.cos(rad(a))), mul(b0, Math.sin(rad(a)))));
  return [dm, at(T.mcp), at(T.mcp + T.ip)];
};
const thumbJoints = (T: ThumbPose, D: Dims): V3[] => {
  let cur: V3 = D.thBase;
  const js: V3[] = [cur];
  thumbDirs(T).forEach((d, j) => { cur = add(cur, mul(d, TH_LEN[j])); js.push(cur); });
  return js;
};
const thumbMemo = new Map<string, ThumbPose>();
/** thumb angles that put the thumb TIP on a hand-local target, preferring relaxed joints — grid search + coordinate descent */
export function solveThumb(tgt: V3, D: Dims = dims()): ThumbPose {
  const key = `${tgt.map((v) => v.toFixed(3)).join(',')}|${D.sy.toFixed(3)},${D.sz.toFixed(3)}`;
  const m = thumbMemo.get(key);
  if (m) return m;
  const cost = (T: ThumbPose) => {
    const tip = thumbJoints(T, D)[3];
    const d = (tip[0] - tgt[0]) ** 2 + (tip[1] - tgt[1]) ** 2 + (tip[2] - tgt[2]) ** 2;
    return d + 2e-7 * (T.mcp * T.mcp + T.ip * T.ip + 0.5 * T.opp * T.opp);
  };
  let best: ThumbPose = {abd: 30, opp: 20, mcp: 10, ip: 10}, bc = cost(best);
  for (let abd = -30; abd <= 70; abd += 5) for (let opp = 0; opp <= 70; opp += 5) for (let mcp = 0; mcp <= 60; mcp += 10) for (let ip = -10; ip <= 80; ip += 10) {
    const T = {abd, opp, mcp, ip}, c = cost(T);
    if (c < bc) { bc = c; best = T; }
  }
  for (const step of [2.5, 1, 0.4]) {
    for (let it = 0; it < 30; it++) {
      let moved = false;
      for (const k of ['abd', 'opp', 'mcp', 'ip'] as const) for (const sg of [-1, 1]) {
        const T = {...best, [k]: best[k] + sg * step};
        if (T.mcp < -5 || T.mcp > 65 || T.ip < -15 || T.ip > 85 || T.opp < -5 || T.opp > 75) continue;
        const c = cost(T);
        if (c < bc) { bc = c; best = T; moved = true; }
      }
      if (!moved) break;
    }
  }
  const out = {...best, t: tgt};
  thumbMemo.set(key, out);
  return out;
}
const TT = (x: number, y: number, z: number) => solveThumb([x, y, z]);

/* ---------------- the shape library ---------------- */
const F = (mcp: number, pip: number, spr = 0, dip?: number): FingerPose => ({mcp, pip, spr, dip});
const base = {flex: 0, dev: 0, roll: 0, pitch: 0, cup: 0, anchor: 'wrist' as const};
export const TRUE_HANDS: Record<TrueHandKind, HandPose3> = {
  // the resting CASCADE: each finger a little more curled than its neighbour toward the little finger; the hanging hand turns
  // its thumb edge toward the viewer (palms face the thighs) — the back of the hand shows only in 3/4
  relaxed: {...base, f: [F(14, 24, 4), F(18, 30, 1), F(24, 36, -2), F(30, 42, -5)], th: TT(0.60, 0.25, -0.13), flex: 6, dev: -8, roll: 52},
  // open, never a flat board: fingers fanned, a little natural bend left in them
  open: {...base, f: [F(4, 8, 9), F(4, 8, 2), F(6, 10, -5), F(8, 12, -12)], th: TT(0.40, 0.47, -0.07), flex: -6, roll: 22},
  fan: {...base, f: [F(-4, 4, 13), F(-4, 4, 3), F(-3, 5, -7), F(-2, 6, -17)], th: TT(0.34, 0.53, -0.03), flex: -12, roll: 20},
  point: {...base, f: [F(0, 2, 3, 0), F(82, 100, 0), F(86, 102, -2), F(88, 104, -4)], th: TT(0.47, 0.06, -0.31), flex: -4, dev: 6, roll: 62},
  // fist / power grip are shown from the finger side (palm cheated toward the camera) so the curled finger row reads
  fist: {...base, f: [F(84, 102, 0), F(86, 104, 0), F(88, 104, -1), F(90, 106, -2)], th: TT(0.47, 0.02, -0.33), flex: -6, roll: 130, cup: 0.6},
  grip: {...base, f: [F(0, 0), F(0, 0), F(0, 0), F(0, 0)], th: TT(0.52, 0.0, -0.36), roll: 130, cup: 0.5, anchor: 'grip', grip: 0.2},
  // writing (dynamic tripod): pen pinched between the thumb and index pads, resting on the middle finger, ring + little curled
  tripod: {...base, f: [F(30, 40, 2), F(46, 50, -1), F(62, 70, -3), F(70, 78, -5)], th: TT(0.56, 0.15, -0.30), flex: -18, dev: -4, roll: 50, anchor: 'pinch', thTo: [0, 'pad']},
  pinch: {...base, f: [F(30, 44, 3), F(54, 70, -1), F(64, 80, -3), F(72, 86, -5)], th: TT(0.6, 0.16, -0.30), flex: -8, roll: 52, anchor: 'pinch', thTo: [0, 'pad']},
  // the Orthodox blessing (IC XC): index straight (I), middle curved (C), thumb crossing the ring finger (X), little curved (C)
  bless: {...base, f: [F(2, 4, 4, 2), F(14, 38, 1), F(60, 92, -2), F(22, 52, -6)], th: TT(0.60, -0.02, -0.28), flex: -14, roll: 166, thTo: [2, 'tip']},
  // praying: palms pressed, fingers straight and together, pointing UP (wrist extended ~60°); seen from the front the hands show
  // their little-finger edge, the thumbs toward the chest
  pray: {...base, f: [F(2, 4, 0, 2), F(2, 4, 0, 2), F(2, 4, 0, 2), F(3, 5, -1, 3)], th: TT(0.46, 0.24, -0.04), flex: -58, roll: -90},
  cup: {...base, f: [F(26, 30, 1), F(26, 30, 0), F(28, 32, -1), F(30, 34, -2)], th: TT(0.52, 0.24, -0.17), roll: -140, cup: 0.8},
  // offering / teaching: palm UP, fingers together and a soft curl up at the tips; the palm is CHEATED ~45° toward the camera
  // (a truly level palm seen from the front is only an edge — every illustrator tilts it so the open palm reads)
  palmUp: {...base, f: [F(8, 12, 3), F(8, 14, 0), F(10, 16, -3), F(14, 20, -6)], th: TT(0.50, 0.30, -0.07), flex: -14, roll: -138},
  // hook grip (bucket handle, bag strap, lamp ring): fingers bent at the PIP/DIP, knuckles nearly straight, thumb out of the way
  hook: {...base, f: [F(14, 96, 0, 62), F(16, 98, 0, 64), F(18, 98, 0, 64), F(20, 98, -1, 62)], th: TT(0.50, 0.28, -0.08), flex: 4, roll: 60, anchor: 'hook', grip: 0.09},
  // a hand laid on something (a shoulder, a table, a wall): fingers long and softly curved, wrist a little bent
  rest: {...base, f: [F(8, 14, 3), F(8, 16, 1), F(10, 18, -2), F(12, 20, -5)], th: TT(0.50, 0.30, -0.05), flex: 12, roll: 8},
};
/** Ultra T10: grips the first library lacked (Feix et al. 2016 GRASP taxonomy: power SPHERE, LATERAL pinch, PLATFORM, and the
 *  flat palm laid on a big round thing). Sizes come from `gripD` (rig units) through `prep`. */
export const MORE_HANDS: Record<MoreHandKind, HandPose3> = {
  // spherical grip (a sling stone, a fruit, a small loaf, a cup from above): fingers FANNED round a ball, thumb opposite them
  ball: {...base, f: [F(0, 0), F(0, 0), F(0, 0), F(0, 0)], th: TT(0.5, 0.1, -0.3), roll: 138, cup: 0.7, anchor: 'grip', grip: 0.36, spread: 4},
  // lateral (key) pinch: the thumb pad presses on the SIDE of the index finger - a coin, a key, flat bread, a hem, a cord, a page
  lateral: {...base, f: [F(40, 58, 2), F(54, 72, 0), F(64, 80, -2), F(72, 86, -4)], th: TT(0.56, 0.2, -0.12), flex: -6, roll: 64, anchor: 'key', thTo: [0, 'side']},
  // platform: a flat open hand UNDER a thing (a plate, a book, a bowl, a loaf): palm up, fingers together, the thing lies on it
  platform: {...base, f: [F(4, 8, 2), F(4, 8, 0), F(5, 9, -2), F(7, 11, -4)], th: TT(0.44, 0.36, -0.02), flex: -8, roll: -150, anchor: 'palm'},
  // hug: the palm laid on a big ROUND thing (the side of a jar, a shoulder, an arm, a baby's back): the fingers follow its curve
  hug: {...base, f: [F(10, 16, 4), F(10, 18, 1), F(12, 20, -2), F(14, 22, -5)], th: TT(0.40, 0.42, -0.08), flex: 6, roll: 14, anchor: 'palm', grip: 1.6},
};
export const HAND_SHAPES: Record<AnyHandKind, HandPose3> = {...TRUE_HANDS, ...MORE_HANDS};
/** Map old HandKind names (and the new ones) to the true library. */
export const trueKind = (k: string): AnyHandKind => (k in HAND_SHAPES ? (k as AnyHandKind) : 'relaxed');

/** wrist (dev about z, then flex about y), roll about x, pitch about y — hand-local → view */
const makeView = (p: HandPose3) => {
  const cd = Math.cos(rad(p.dev)), sd = Math.sin(rad(p.dev));
  const cf = Math.cos(rad(p.flex)), sf = Math.sin(rad(p.flex));
  const cr = Math.cos(rad(p.roll)), sr = Math.sin(rad(p.roll));
  const cp = Math.cos(rad(p.pitch)), sp = Math.sin(rad(p.pitch));
  return (v: V3): V3 => {
    let [x, y, z] = v;
    [x, y] = [x * cd - y * sd, x * sd + y * cd];          // deviation
    [x, z] = [x * cf + z * sf, -x * sf + z * cf];          // flexion (+x toward −z = palmward)
    [y, z] = [y * cr - z * sr, y * sr + z * cr];           // forearm roll
    [x, z] = [x * cp - z * sp, x * sp + z * cp];           // pitch (+ = fingertips toward camera)
    return [x, y, z];
  };
};

/* ---------------- grip solver: a finger chain wrapped round a circle ---------------- */
// in the finger's x–z plane: chain from P (MCP) around centre O with centre-line radius rho, segment lengths ls → joint angles
function wrap(P: Pt, O: Pt, rho: number, ls: number[]): number[] {
  const out: number[] = [];
  let th = 0, cur: Pt = [P[0], P[1]];
  for (let j = 0; j < ls.length; j++) {
    const l = ls[j];
    const Dv: Pt = [cur[0] - O[0], cur[1] - O[1]];
    const A = Math.hypot(Dv[0], Dv[1]) || 1e-6;
    // end(θ) = cur + l (cos θ, −sin θ); want |end − O| = rho  →  Dx cosθ − Dz sinθ = c
    const c = (rho * rho - A * A - l * l) / (2 * l);
    const phi = Math.atan2(Dv[1], Dv[0]);
    let best = th + rad(j === 0 ? 70 : 90);
    if (Math.abs(c / A) <= 1) {
      const a0 = Math.acos(c / A);
      const cands = [-phi + a0, -phi - a0].map((v) => { let w = v; while (w < th - 0.3) w += Math.PI * 2; while (w > th + Math.PI * 1.7) w -= Math.PI * 2; return w; });
      const ok = cands.filter((v) => v >= th - 0.35).sort((a, b) => a - b);
      if (ok.length) best = ok[0];
    }
    out.push(((best - th) * 180) / Math.PI);
    th = best;
    cur = [cur[0] + l * Math.cos(th), cur[1] - l * Math.sin(th)];
  }
  return out;
}
const cupZ = (cup: number, i: number) => -cup * [0.004, 0, 0.018, 0.04][i];
const gripCentre = (p: HandPose3, D: Dims, R: number): V3 => [(D.kn[0][0] + D.kn[1][0] + D.kn[2][0] + D.kn[3][0]) / 4 - 0.03, 0, D.bot - R];

/** fill a power grip's finger angles for object diameter d (hand lengths) */
function solveGrip(p: HandPose3, d: number): HandPose3 {
  const D = dimsOf(p);
  const R = d / 2;
  const f = p.f.map((fp, i) => {
    const r = D.frad[i][1];
    const kx = D.kn[i][0], kz = cupZ(p.cup, i);
    const O: Pt = [kx - 0.03, D.bot - R];
    const ls = SEG.map((s) => s * FLEN[i]);
    const [a, b, c] = wrap([kx, kz], O, R + r, ls);
    return {mcp: clamp(a, LIM.mcp[0], LIM.mcp[1]), pip: clamp(b, LIM.pip[0], LIM.pip[1]), dip: clamp(c, LIM.dip[0], LIM.dip[1]), spr: p.spread ? [3, 1, -1, -3][i] * p.spread : [1, 0, -1, -2][i]};
  }) as HandPose3['f'];
  // the thumb closes over the fingers' middle phalanges on a thin shaft, and lies along the side of a thick one
  const k = clamp((d - 0.12) / 0.3, 0, 1);
  const zc = D.bot - R;
  const th = solveThumb([lerp(0.53, 0.44, k), lerp(0.0, 0.2, k) * D.sy, lerp(zc - R - 0.075 * D.sz, zc - R * 0.35, k)], D);
  return {...p, f, th, grip: d, prepared: true};
}

/** Ultra T10: the palm laid on a round surface of diameter d (hand lengths): each finger follows the curve; the thumb lies on
 *  it too, out to the side. A flat surface = a very large d. */
function solveHug(p: HandPose3, d: number): HandPose3 {
  const D = dimsOf(p);
  const R = Math.max(0.3, d / 2);
  const O: Pt = [0.30, D.bot - R];
  const f = p.f.map((fp, i) => {
    const r = D.frad[i][1];
    const [a, b, c] = wrap([D.kn[i][0], 0], O, R + r, SEG.map((s) => s * FLEN[i]));
    return {mcp: clamp(a, LIM.mcp[0], LIM.mcp[1]), pip: clamp(b, LIM.pip[0], LIM.pip[1]), dip: clamp(c, LIM.dip[0], LIM.dip[1]), spr: fp.spr};
  }) as HandPose3['f'];
  const drop = R - Math.sqrt(Math.max(0, R * R - 0.2 * 0.2));   // how far the surface has fallen away beside the palm
  const th = solveThumb([0.38, 0.40 * D.sy, D.bot - drop * 0.8 + D.thRad[2] * 0.3], D);
  return {...p, f, th, grip: d, prepared: true};
}

/** hand-local point on a finger for the thumb to meet: its fingertip, or the pad (palm side of the distal phalanx) */
function fingerTarget(p: HandPose3, i: number, where: 'pad' | 'tip' | 'side'): V3 {
  const D = dimsOf(p);
  const fp = p.f[i];
  const s = rad(fp.spr ?? 0);
  const d0: V3 = [Math.cos(s), Math.sin(s), 0];
  const dip = fp.dip ?? (fp.pip * 2) / 3;
  const angs = [fp.mcp, fp.mcp + fp.pip, fp.mcp + fp.pip + dip].map(rad);
  let cur: V3 = [D.kn[i][0], D.kn[i][1], cupZ(p.cup, i)];
  let mid = cur, th = 0, mid1 = cur;
  angs.forEach((a, j) => {
    const nxt = add(cur, mul(add(mul(d0, Math.cos(a)), [0, 0, -Math.sin(a)]), SEG[j] * FLEN[i]));
    if (j === 1) mid1 = mul(add(cur, nxt), 0.5);
    if (j === 2) { mid = mul(add(cur, nxt), 0.5); th = a; }
    cur = nxt;
  });
  // the lateral pinch: the thumb pad sits on the thumb-side flank of the middle phalanx
  if (where === 'side') return add(mid1, [0, (D.frad[i][1] + D.thRad[2]) * 0.9, D.frad[i][1] * 0.3]);
  if (where === 'tip') return add(cur, [0.02, 0.03 * D.sy, -0.02 * D.sz]);
  // the pad faces palmward: −(dorsal normal); the thumb pad sits a finger + thumb radius away
  const dorsal: V3 = add(mul(d0, Math.sin(th)), [0, 0, Math.cos(th)]);
  return add(mid, mul(dorsal, -(D.frad[i][2] + D.thRad[2]) * 0.85));
}

/** solve what depends on the build: the grip wrap, thumb-to-finger contacts, thumb targets scaled to the build */
export const prep = (p: HandPose3, gripDL?: number): HandPose3 => {
  if (p.prepared) return p;
  const D = dimsOf(p);
  if (p.anchor === 'grip') return solveGrip(p, gripDL ?? p.grip ?? 0.2);
  if (p.anchor === 'palm' && (gripDL ?? p.grip)) return solveHug(p, (gripDL ?? p.grip) as number);
  if (p.thTo) return {...p, th: solveThumb(fingerTarget(p, p.thTo[0], p.thTo[1]), D), prepared: true};
  if (p.th.t && (D.sy !== 1 || D.sz !== 1)) return {...p, th: solveThumb([p.th.t[0], p.th.t[1] * D.sy, p.th.t[2] * D.sz], D), prepared: true};
  return {...p, prepared: true};
};

/* ---------------- pose blending with finger stagger ---------------- */
const eio = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const backOut = (u: number, s = 1.2) => 1 + (s + 1) * Math.pow(u - 1, 3) + s * Math.pow(u - 1, 2);
const curlSum = (p: HandPose3) => p.f.reduce((a, f) => a + f.mcp + f.pip, 0);
/** frames at 30 fps: each digit takes `dur`, the next one starts `step` later (Jörg et al. 2010: hand–finger offsets of
 *  ≥ 0.1 s are noticed, so the whole cascade stays ≈ 0.1–0.15 s); the thumb closes `thumbClose` frames after the first finger */
export const FINGER_TIMING = {fps: 30, dur: 5, step: 1, thumbClose: 4};

/** Blend pose A → B at `dt` seconds after the change started, with the finger STAGGER: closing = little finger first … index
 *  last, thumb last of all; opening = thumb + index first … little last, the spread overshooting a touch (a fan) before it
 *  settles. The wrist leads by a frame. Both poses must already be prep()-ed. */
export function blendPose(A: HandPose3, B: HandPose3, dt: number, timing = FINGER_TIMING): HandPose3 {
  const fr = dt * timing.fps;
  const closing = curlSum(B) > curlSum(A);
  const order = closing ? [3, 2, 1, 0] : [0, 1, 2, 3]; // delay rank per finger index
  const kAt = (delay: number) => eio(clamp((fr - delay) / timing.dur, 0, 1));
  const wK = eio(clamp((fr + 1) / (timing.dur + 1), 0, 1));
  const f = A.f.map((fa, i) => {
    const fb = B.f[i];
    const rank = order.indexOf(i);
    const k = kAt(1 + rank * timing.step);
    const ks = closing ? k : backOut(clamp((fr - 1 - rank * timing.step) / (timing.dur + 2), 0, 1), 1.6);
    const da = fa.dip ?? (fa.pip * 2) / 3, db = fb.dip ?? (fb.pip * 2) / 3;
    return {mcp: lerp(fa.mcp, fb.mcp, k), pip: lerp(fa.pip, fb.pip, k), dip: lerp(da, db, k), spr: lerp(fa.spr ?? 0, fb.spr ?? 0, ks)};
  }) as HandPose3['f'];
  const kt = kAt(closing ? 1 + timing.thumbClose : 0);
  const th = {abd: lerp(A.th.abd, B.th.abd, kt), opp: lerp(A.th.opp, B.th.opp, kt), mcp: lerp(A.th.mcp, B.th.mcp, kt), ip: lerp(A.th.ip, B.th.ip, kt)};
  return {...B, f, th, flex: lerp(A.flex, B.flex, wK), dev: lerp(A.dev, B.dev, wK), roll: lerp(A.roll, B.roll, wK), pitch: lerp(A.pitch, B.pitch, wK),
    cup: lerp(A.cup, B.cup, wK), grip: B.grip, prepared: true};
}

export type HandOpts = {
  /** override the forearm roll (deg): 0 back of hand to camera · 90 thumb edge toward camera · 180 palm to camera */
  roll?: number; pitch?: number; flex?: number; dev?: number;
  /** held object diameter in rig units (power grip / hook); default a staff ≈ 3.5 cm */
  gripD?: number;
  /** per-finger curl added on top of the shape (deg, index → little) */
  curl?: [number, number, number, number];
  /** timed hand shapes for this hand: [[seconds, kind], …] — changes are staggered finger by finger */
  plan?: [number, AnyHandKind | HandPose3][];
  /** idle finger life (tiny seeded curl drift); default on for open/relaxed shapes with nothing held */
  life?: boolean;
  slender?: boolean; // narrower palm + fingers (women, youths)
  stock?: number; // build override (default from the style: 1.3)
  /** Ultra T10 - say what the hand must do IN THE PICTURE and the rig finds the view from the solved forearm:
   *  `aim`    the direction of the held SHAFT in the figure's own frame (degrees, 0 = level, 90 = upright). The rig turns the
   *           wrist (inside its limits) and picks the side of the hand to show, so the fingers cross the shaft and the
   *           thumb is toward its upper end (or toward `thumbTo`, a direction in degrees).
   *  `palm`   [direction the palm faces on screen in degrees (-90 = up, 90 = down, 0 = screen right, 180 = left),
   *           how far it is turned toward the camera in degrees (90 = flat to the camera, -90 = the back of the hand)].
   *  `point`  the direction the FINGERS point on screen (degrees); the wrist bends to reach it if it can. */
  aim?: number; thumbTo?: number; palm?: [number, number?]; point?: number;
};

/** The pose for a hand at time t: plan (staggered) or the kind, then options, tenodesis and idle life. */
export function poseAt(kind: AnyHandKind, t: number, seed: number, held: boolean, palmOut: boolean, o: HandOpts = {}, gripDL?: number, stock = 1.3): HandPose3 {
  const build = (k: AnyHandKind | HandPose3): HandPose3 =>
    prep({...(typeof k === 'string' ? HAND_SHAPES[k] : k), stock: o.stock ?? stock, slender: !!o.slender, prepared: false}, gripDL);
  let p: HandPose3 = build(kind);
  if (o.plan && o.plan.length) {
    const ks = [...o.plan].sort((a, b) => a[0] - b[0]);
    let i = -1;
    for (let j = 0; j < ks.length; j++) if (ks[j][0] <= t) i = j;
    p = i <= 0 ? build(ks[0][1]) : blendPose(build(ks[i - 1][1]), build(ks[i][1]), t - ks[i][0]);
  }
  if (palmOut && o.roll === undefined) p = {...p, roll: 172, flex: Math.min(p.flex, -8)};
  p = {...p, roll: o.roll ?? p.roll, pitch: o.pitch ?? p.pitch, flex: o.flex ?? p.flex, dev: o.dev ?? p.dev};
  const passive = !held && (p.anchor === 'wrist');
  const f = p.f.map((fp, i) => {
    let {mcp, pip} = fp;
    if (o.curl) { mcp += o.curl[i] * 0.4; pip += o.curl[i] * 0.6; }
    if (passive) {
      // tenodesis: wrist extension (flex < 0) curls the relaxed fingers, wrist flexion opens them
      const ten = -0.3 * p.flex;
      mcp += ten * 0.4; pip += ten * 0.6;
      if (o.life !== false) {
        const ph = seed * 1.7 + i * 1.9;
        pip += 2.2 * Math.sin(t * ((2 * Math.PI) / (4.3 + i * 0.6)) + ph);
        mcp += 1.4 * Math.sin(t * ((2 * Math.PI) / (5.1 + i * 0.5)) + ph * 1.3);
      }
    }
    return {...fp, mcp: clamp(mcp, LIM.mcp[0], LIM.mcp[1]), pip: clamp(pip, LIM.pip[0], LIM.pip[1])};
  }) as HandPose3['f'];
  return {...p, f};
}

/* ---------------- geometry: joints in view space ---------------- */
type Seg = {a: V3; b: V3; ra: number; rb: number; dorsal: V3; finger: number; j: number};
export type HandGeo = {segs: Seg[]; palmTop: V3[]; palmBot: V3[]; anchor: V3; tips: V3[]; dorsal: V3; web: V3; centre: V3};

export function handGeometry(p: HandPose3): HandGeo {
  const D = dimsOf(p);
  const V = makeView(p);
  const segs: Seg[] = [];
  const tips: V3[] = [];
  const joints: V3[][] = [];
  p.f.forEach((fp, i) => {
    const k0: V3 = [D.kn[i][0], D.kn[i][1], cupZ(p.cup, i)];
    const s = rad(fp.spr ?? 0);
    const d0: V3 = [Math.cos(s), Math.sin(s), 0];
    const dip = fp.dip ?? (fp.pip * 2) / 3; // DIP = 2/3 PIP coupling (Rijpkema & Girard 1991)
    const angs = [fp.mcp, fp.mcp + fp.pip, fp.mcp + fp.pip + dip].map(rad);
    let cur = k0;
    const js: V3[] = [cur];
    angs.forEach((th, j) => {
      const dir = add(mul(d0, Math.cos(th)), [0, 0, -Math.sin(th)]);
      const nxt = add(cur, mul(dir, SEG[j] * FLEN[i]));
      const dorsal = add(mul(d0, Math.sin(th)), [0, 0, Math.cos(th)]);
      segs.push({a: V(cur), b: V(nxt), ra: D.frad[i][j], rb: D.frad[i][j + 1], dorsal: V(dorsal), finger: i, j});
      cur = nxt;
      js.push(cur);
    });
    joints.push(js);
    tips.push(V(cur));
  });
  // thumb: metacarpal from the CMC (thenar), proximal + distal phalanges; the thumbnail faces away from the bend
  const tjs = thumbJoints(p.th, D);
  const tdirs = thumbDirs(p.th);
  const tb0 = thumbBend(tdirs[0]);
  for (let j = 0; j < 3; j++) segs.push({a: V(tjs[j]), b: V(tjs[j + 1]), ra: D.thRad[j], rb: D.thRad[j + 1], dorsal: V(mul(tb0, -1)), finger: 4, j});
  tips.push(V(tjs[3]));
  // the web between thumb and index: the palm outline reaches the thumb's MCP (so the thumb grows out of the hand)
  const web = V(add(tjs[1], mul(tdirs[0], -0.02)));
  const palmTop = D.palm.map(([x, y]) => V([x, y, D.top]));
  const palmBot = D.palm.map(([x, y]) => V([x, y, D.bot - (x > 0.25 && y < 0 ? p.cup * 0.02 : 0)]));
  let anchor: V3 = V([0, 0, 0]);
  if (p.anchor === 'grip') anchor = V(gripCentre(p, D, (p.grip ?? 0.2) / 2));
  else if (p.anchor === 'pinch') anchor = mul(add(tips[0], tips[4]), 0.5);
  else if (p.anchor === 'palm') anchor = V([0.30, 0, D.bot]);
  else if (p.anchor === 'key') anchor = mul(add(mul(add(V(joints[0][1]), V(joints[0][2])), 0.5), tips[4]), 0.5);
  else if (p.anchor === 'hook') {
    const js = joints[1];
    const R = (p.grip ?? 0.09) / 2;
    // inside the crook of the middle finger: between its PIP and fingertip, off the finger pads by the handle radius
    const mid = mul(add(js[2], js[3]), 0.5);
    const toward: V3 = norm(add(js[1], mul(mid, -1)));
    anchor = V(add(mid, mul(toward, D.frad[1][2] + R)));
  }
  return {segs, palmTop, palmBot, anchor, tips, dorsal: V([0, 0, 1]), web, centre: V([0.27, 0, (D.top + D.bot) / 2])};
}

/* ---------------- 2D drawing ---------------- */
function hull(pts: Pt[]): Pt[] {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (p.length < 3) return p;
  const cr = (o: Pt, a: Pt, b: Pt) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: Pt[] = [], up: Pt[] = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of [...p].reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
/** closed quadratic spline through the mid-points (rounded corners) */
const smoothPath = (h: Pt[]) => {
  const n = h.length;
  if (n < 3) return '';
  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let d = `M ${mid(h[n - 1], h[0]).join(' ')}`;
  for (let i = 0; i < n; i++) { const m = mid(h[i], h[(i + 1) % n]); d += ` Q ${h[i][0]} ${h[i][1]} ${m[0]} ${m[1]}`; }
  return d + ' Z';
};
/** a tapered capsule (two circles + their tangent quad), as path data */
const capsule = (a: Pt, b: Pt, ra: number, rb: number) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy);
  const circ = (c: Pt, r: number) => `M ${c[0] - r} ${c[1]} a ${r} ${r} 0 1 0 ${2 * r} 0 a ${r} ${r} 0 1 0 ${-2 * r} 0 Z`;
  if (d <= Math.abs(ra - rb) + 1e-3) return circ(ra > rb ? a : b, Math.max(ra, rb));
  const ux = dx / d, uy = dy / d, nx = -uy, ny = ux;
  const sa = (ra - rb) / d, ca = Math.sqrt(Math.max(0, 1 - sa * sa));
  const w1: Pt = [nx * ca + ux * sa, ny * ca + uy * sa], w2: Pt = [-nx * ca + ux * sa, -ny * ca + uy * sa];
  const q = `M ${a[0] + w1[0] * ra} ${a[1] + w1[1] * ra} L ${b[0] + w1[0] * rb} ${b[1] + w1[1] * rb} L ${b[0] + w2[0] * rb} ${b[1] + w2[1] * rb} L ${a[0] + w2[0] * ra} ${a[1] + w2[1] * ra} Z`;
  return `${circ(a, ra)} ${circ(b, rb)} ${q}`;
};
const hexToRgb = (h: string): [number, number, number] => {
  const s = h.replace('#', '');
  const v = s.length >= 6 ? s.slice(0, 6) : s.split('').map((c) => c + c).join('').slice(0, 6);
  return [parseInt(v.slice(0, 2), 16), parseInt(v.slice(2, 4), 16), parseInt(v.slice(4, 6), 16)];
};
const mix = (a: string, b: string, k: number) => {
  const A = hexToRgb(a), B = hexToRgb(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`;
};

/** L = hand length (wrist joint → middle fingertip, straight) in drawing units; inkW = outline width per side */
export type TrueHandStyle = {skin: string; shade: string; ink: string; inkW?: number; L: number; uid: string; innerW?: number;
  /** Ultra T10: how much to draw. 'full' (default) everything · 'mid' no nails, creases or knuckle lights · 'far' also bundles
   *  the middle, ring and little fingers into one stepped mass (the index and the thumb stay their own shapes) */
  detail?: 'full' | 'mid' | 'far';
  /** opt-in 2026-12-31 (owner: "keep necessary creases but take away ones that aren't too natural to hands"): leave single
   *  kinds of inner mark out of a hand seen close. Nothing is left out by default. */
  omit?: {nails?: boolean; palm?: boolean; joints?: boolean; dimples?: boolean; lights?: boolean};
  /** opt-in 2026-12-31: a HELD hand's fingers lie in the front layer and the palm in the back one, so each finger's root kept its
   *  full outline over the palm and read as "a sausage laid on the hand" (six blind reviewers). With `join` the outline of a
   *  finger's first bone is left out where it lies over the palm, so the finger grows out of the hand. Off by default. */
  join?: boolean;
  /** Ultra T10: a HELD hand keeps the ball of the thumb with the palm (behind the object) instead of in the front layer,
   *  where the wrist clip cut it into a hard-edged notch */
  seam?: boolean;
  /** opt-in 2026-12-21 (owner: "wooden puppet hands"): the FLESH look. The lines between fingers are a dark skin tone, not ink;
   *  every finger and the palm carry one shadow tone on the side away from the light (`down` = where shadows fall, in this
   *  hand's own 2D frame); soft knuckle and crease marks; a thinner outline; and on a bare arm the wrist flows into the hand
   *  (`wrist`: the forearm's half-width and outline, the hand is then drawn OVER the forearm's end instead of behind it). */
  flesh?: {down: Pt; wrist?: {back: number; w: number; ink: number; at?: Pt}}};

/** Draw a true hand in its own 2D frame (wrist joint at 0,0, forearm along +x, hand-local +y = drawn +y). Returns the
 *  BACK layer (behind a held object) and the FRONT layer (in front of it), split at the object's depth. */
export function drawTrueHand(p: HandPose3, st: TrueHandStyle, held: boolean, key: string) {
  const g = handGeometry(p);
  const D = dimsOf(p);
  // two line weights, like a pro inker: the OUTER silhouette carries the full outline; lines INSIDE the hand (between fingers,
  // a finger over the palm) are thin, so stacked fingers in an edge view never merge into a black clump
  const fl = st.flesh;
  const L = st.L, iw = (st.inkW ?? 0.07 * L) * (fl ? 0.8 : 1), ii = st.innerW ?? Math.max(1.1, iw * 0.42);
  // flesh look: inner lines and shadow are darker SKIN (same hue, brightness only), never ink
  const lineCol = fl ? mix(st.skin, '#2E1408', 0.6) : st.ink;
  const shadeCol = fl ? mix(st.skin, '#3A1A0A', 0.2) : st.skin;
  const P = (v: V3): Pt => [v[0] * L, v[1] * L];
  const palmPts = hull([...g.palmTop, ...g.palmBot, g.web].map(P));
  const palmD = smoothPath(palmPts);
  const nz = g.dorsal[2]; // >0: the back of the hand faces the camera
  const zObj = held && p.anchor !== 'wrist' ? g.anchor[2] : Infinity; // nothing held → the whole hand is one (back) layer
  const mid = (s: Seg): V3 => mul(add(s.a, s.b), 0.5);
  type Grp = {segs: Seg[]; z: number; behindPalm: boolean; finger: number};
  const groups: Grp[] = [];
  const inPalmRegion = (s: Seg) => {
    const m = mid(s);
    const q: Pt = [m[0] * L, m[1] * L];
    let inside = false;
    for (let i = 0, j = palmPts.length - 1; i < palmPts.length; j = i++) {
      const [xi, yi] = palmPts[i], [xj, yj] = palmPts[j];
      if ((yi > q[1]) !== (yj > q[1]) && q[0] < ((xj - xi) * (q[1] - yi)) / (yj - yi + 1e-9) + xi) inside = !inside;
    }
    return inside;
  };
  for (let fi = 0; fi < 5; fi++) {
    const ss = g.segs.filter((s) => s.finger === fi);
    let run: Grp | null = null;
    for (const s of ss) {
      // hand-local depth of the segment (dorsal +): tucked behind the palm slab when it sits on the far side of it
      const along = dot(mid(s), g.dorsal);
      const sideOfPalm = along < D.bot * 0.55 ? -1 : along > D.top * 1.1 ? 1 : 0;
      const hidden = sideOfPalm !== 0 && s.j !== 0 && inPalmRegion(s) && (sideOfPalm < 0 ? nz > 0.05 : nz < -0.05);
      const zc = mid(s)[2];
      if (!run || run.behindPalm !== hidden || (zc > zObj) !== (run.z > zObj)) {
        run = {segs: [], z: zc, behindPalm: hidden, finger: fi};
        groups.push(run);
      }
      run.segs.push(s);
      run.z = Math.max(run.z, zc);
    }
  }
  const maskId = `${st.uid}${key}pm`;
  const det = st.detail ?? 'full', om = st.omit ?? {};
  if (st.seam && zObj !== Infinity) {
    // the ball of the thumb belongs to the palm: in a grip the object lies ON it, only the thumb's two phalanges close over
    for (let i = groups.length - 1; i >= 0; i--) {
      const gr = groups[i];
      if (gr.finger !== 4 || gr.segs.length < 2 || !gr.segs.some((s) => s.j === 0) || !(gr.z > zObj)) continue;
      const tipSegs = gr.segs.filter((s) => s.j !== 0);
      groups.splice(i, 1, {segs: gr.segs.filter((s) => s.j === 0), z: -1e9, behindPalm: gr.behindPalm, finger: 4},
        {segs: tipSegs, z: Math.max(...tipSegs.map((s) => mid(s)[2])), behindPalm: gr.behindPalm, finger: 4});
    }
  }
  if (det === 'far') {
    // small hands: the middle, ring and little fingers become ONE mass (their tips still step down along its edge); the index
    // finger and the thumb stay their own shapes. Bundled per layer so the object in a grip still passes between palm and fingers.
    const buckets = new Map<string, Grp>();
    for (let i = 0; i < groups.length; i++) {
      const gr = groups[i];
      if (gr.finger < 1 || gr.finger > 3) continue;
      const k = `${gr.z > zObj}|${gr.behindPalm}`;
      const b = buckets.get(k);
      if (!b) { buckets.set(k, gr); continue; }
      b.segs.push(...gr.segs); b.z = Math.max(b.z, gr.z);
      groups.splice(i, 1); i--;
    }
  }
  // `join`: a finger that bends round a held thing is drawn in two layers (its root behind the thing, its tip in front). The
  // front part then closed with a full round outline at the bend and read as a second fingertip. Where the front part lies
  // over the SAME finger's back part, its outline is left out, so the finger bends in one piece.
  const backOf = (fi: number) => groups.filter((gr) => gr.finger === fi && !(gr.z > zObj)).flatMap((gr) => gr.segs.filter((s) => s.finger === fi));
  const joinMask = (s: Seg, z: number) => (st.join && zObj !== Infinity && s.finger < 4 && s.j > 0 && z > zObj && backOf(s.finger).length
    ? `url(#${maskId}j${s.finger})` : undefined);
  const drawGroup = (gr: Grp, k: string) => (
    <g key={k}>
      {gr.segs.map((s, i) => (
        <path key={`i${i}`} d={capsule(P(s.a), P(s.b), s.ra * L + ii, s.rb * L + ii)} fill={lineCol}
          mask={s.j === 0 && !gr.behindPalm ? `url(#${maskId})` : joinMask(s, gr.z)} />
      ))}
      {Array.from(new Set(gr.segs.map((s) => s.finger))).map((fi) => {
        // a curled finger closes on itself: fill the hollow between its phalanges so it reads as solid flesh, not a hook
        const fs = gr.segs.filter((s) => s.finger === fi);
        if (fs.length !== 3) return null;
        const pts = [fs[0].a, fs[1].a, fs[2].a, fs[2].b].map(P);
        return <path key={`h${fi}`} d={`M ${pts.map((q) => q.join(' ')).join(' L ')} Z`} fill={shadeCol} />;
      })}
      {gr.segs.map((s, i) => <path key={`f${i}`} d={capsule(P(s.a), P(s.b), s.ra * L, s.rb * L)} fill={fl && det !== 'far' ? shadeCol : st.skin} />)}
      {fl && det !== 'far' && gr.segs.map((s, i) => {
        // the lit part of each phalanx: the same capsule, a little smaller, moved toward the light: what is left is the shadow side
        const lit = (q: Pt, r: number): Pt => [q[0] - fl.down[0] * r * 0.2, q[1] - fl.down[1] * r * 0.2];
        return <path key={`l${i}`} d={capsule(lit(P(s.a), s.ra * L), lit(P(s.b), s.rb * L), s.ra * L * 0.8, s.rb * L * 0.8)} fill={st.skin} />;
      })}
      {fl && det === 'full' && !om.joints && gr.segs.map((s, i) => {
        // creases across the joints: two soft ticks on the back of a knuckle, one on the palm side; never ink
        if (s.finger > 3 || s.j === 0 || Math.abs(s.dorsal[2]) < 0.3) return null;
        const a = P(s.a), b = P(s.b);
        const dl = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (dl < s.ra * L * 0.7) return null;
        const ux = (b[0] - a[0]) / dl, uy = (b[1] - a[1]) / dl, r = s.ra * L * 0.62;
        const tick = (o: number) => `M ${a[0] + ux * o - uy * r} ${a[1] + uy * o + ux * r} Q ${a[0] + ux * (o + r * 0.3)} ${a[1] + uy * (o + r * 0.3)} ${a[0] + ux * o + uy * r} ${a[1] + uy * o - ux * r}`;
        const back = s.dorsal[2] > 0;
        return <path key={`c${i}`} d={back && s.j === 1 ? `${tick(-r * 0.22)} ${tick(r * 0.3)}` : tick(0)} fill="none" stroke={lineCol} strokeWidth={Math.max(0.9, L * 0.013)} strokeLinecap="round" opacity={0.42 * Math.min(1, Math.abs(s.dorsal[2]) * 1.3)} />;
      })}
      {gr.segs.map((s, i) => {
        // nails on the fingertips whose backs face the camera
        if (det !== 'full' || om.nails || s.j !== 2 || s.dorsal[2] < 0.3) return null;
        const a = P(s.a), b = P(s.b);
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (len < s.rb * L * 0.8 || s.rb * L < 2.2) return null;
        const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
        const cx = a[0] + (b[0] - a[0]) * 0.62, cy = a[1] + (b[1] - a[1]) * 0.62;
        const off: Pt = [s.dorsal[0] * L * s.rb * 0.15, s.dorsal[1] * L * s.rb * 0.15];
        return <ellipse key={`n${i}`} cx={cx + off[0]} cy={cy + off[1]} rx={len * 0.3} ry={s.rb * L * 0.62 * Math.min(1, s.dorsal[2] + 0.2)}
          transform={`rotate(${ang} ${cx + off[0]} ${cy + off[1]})`} fill={mix(st.skin, '#FFFFFF', 0.3)} stroke={st.shade} strokeWidth={Math.max(0.8, L * 0.012)} opacity={0.85 * Math.min(1, s.dorsal[2] * 1.4)} />;
      })}
    </g>
  );
  // flesh look on a bare arm: the wrist. A tapering bridge of skin from the forearm's end to the heel of the hand, outlined
  // along its two SIDES only, so no line crosses the wrist (that line is what made the hand read as a puppet's joint)
  const wr = (() => {
    if (!fl?.wrist) return null;
    const from: Pt = fl.wrist.at ?? (p.anchor === 'wrist' || !held ? [0, 0] : [g.anchor[0] * L - fl.wrist.back, g.anchor[1] * L]);
    const x0 = Math.min(...palmPts.map((q) => q[0]));
    const heel = palmPts.filter((q) => q[0] <= x0 + 0.3 * L);   // a LONG taper: the forearm narrows or widens into the hand over a third of the palm, never in a step
    const y1 = Math.max(...heel.map((q) => q[1])), y0 = Math.min(...heel.map((q) => q[1]));
    const xh = x0 + 0.26 * L, w = fl.wrist.w, k = fl.wrist.ink;
    const poly = (rear: number, grow: number) => `M ${from[0] - rear} ${from[1] + w + grow} L ${xh} ${y1 + grow * 0.6} L ${xh} ${y0 - grow * 0.6} L ${from[0] - rear} ${from[1] - w - grow} Z`;
    return {ink: poly(5, Math.min(k, iw + 1.5)), skin: poly(5 + k + 3, -0.4)};
  })();
  const palmClip = `${st.uid}${key}pc`;
  const palm = (
    <g key="palm">
      <path d={palmD} fill={st.skin} stroke={lineCol} strokeWidth={ii * 2} strokeLinejoin="round" />
      <path d={palmD} fill={fl && det !== 'far' ? shadeCol : st.skin} />
      {fl && det !== 'far' && <g clipPath={`url(#${palmClip})`}><path d={palmD} fill={st.skin} transform={`translate(${-fl.down[0] * L * 0.05} ${-fl.down[1] * L * 0.05})`} /></g>}
      {wr && <path d={wr.skin} fill={st.skin} />}
      {/* back of the hand: a soft dimple line at each knuckle (flesh look) */}
      {fl && det === 'full' && !om.dimples && nz > 0.3 && [0, 1, 2, 3].map((i) => {
        const k0 = P(g.segs[i * 3].a), k1 = P(g.segs[i * 3].b);
        const dl = Math.hypot(k1[0] - k0[0], k1[1] - k0[1]) || 1, ux = (k1[0] - k0[0]) / dl, uy = (k1[1] - k0[1]) / dl, r = D.frad[i][0] * L * 0.7;
        const c: Pt = [k0[0] - ux * r * 0.5, k0[1] - uy * r * 0.5];
        return <path key={`kn${i}`} d={`M ${c[0] - uy * r} ${c[1] + ux * r} Q ${c[0] - ux * r * 0.7} ${c[1] - uy * r * 0.7} ${c[0] + uy * r} ${c[1] - ux * r}`} fill="none" stroke={lineCol} strokeWidth={Math.max(0.9, L * 0.014)} strokeLinecap="round" opacity={0.3 * nz} />;
      })}
      {/* palm side toward the camera: two soft creases (thenar + distal), never ink */}
      {det === 'full' && !om.palm && nz < -0.35 && (() => {
        const a = P(g.palmBot[11]), b = P(g.palmBot[3]);
        const c1 = P(add(g.palmBot[2], mul(add(g.palmBot[9], mul(g.palmBot[2], -1)), 0.45)));
        const t0 = P(g.palmBot[12]), t1 = P(g.palmBot[8]), tc = P(add(mul(add(g.palmBot[1], g.palmBot[8]), 0.5), [0.02, 0, 0]));
        return <g opacity={Math.min(0.7, -nz)} fill="none" stroke={st.shade} strokeLinecap="round" strokeWidth={Math.max(1.2, L * 0.022)}>
          <path d={`M ${a[0] * 0.5 + b[0] * 0.5} ${a[1] * 0.5 + b[1] * 0.5} Q ${c1[0]} ${c1[1]} ${b[0]} ${b[1]}`} />
          <path d={`M ${t0[0]} ${t0[1]} Q ${tc[0]} ${tc[1]} ${t1[0] * 0.7 + t0[0] * 0.3} ${t1[1] * 0.7 + t0[1] * 0.3}`} />
        </g>;
      })()}
      {/* back of the hand toward the camera: soft knuckle highlights when the fingers bend */}
      {det === 'full' && !om.lights && nz > 0.35 && p.f.map((fp, i) => {
        if (fp.mcp < 35) return null;
        const k = P(g.segs[i * 3].a);
        return <circle key={i} cx={k[0]} cy={k[1]} r={D.frad[i][0] * L * 0.55} fill={mix(st.skin, '#FFFFFF', 0.18)} opacity={0.7 * nz} />;
      })}
    </g>
  );
  const isFront = (z: number) => z > zObj;
  // the THUMB lies on the palm side of the hand: seen from the back it tucks BEHIND the palm edge, seen from the palm it lies
  // in front — order it by which side of the palm's mid-plane it sits on (the fingers use the per-segment test above)
  const midPlane = (D.top + D.bot) / 2;
  const thumbBehind = (gr: Grp) => {
    if (gr.finger !== 4 || Math.abs(nz) < 0.12) return false;
    const al = gr.segs.reduce((a, s) => a + dot(mid(s), g.dorsal), 0) / gr.segs.length - midPlane;
    return al < 0 ? nz > 0 : nz < 0;
  };
  const behind = groups.filter((gr) => gr.behindPalm || thumbBehind(gr)).sort((a, b) => a.z - b.z);
  const rest = groups.filter((gr) => !gr.behindPalm && !thumbBehind(gr)).sort((a, b) => a.z - b.z);
  const palmFront = isFront(g.centre[2]);
  // the outer silhouette of everything in a layer, at the full outline width, drawn first
  const silhouette = (front: boolean) => (
    <g key="sil" fill={st.ink}>
      {groups.filter((gr) => isFront(gr.z) === front).flatMap((gr) => gr.segs).map((s, i) => (
        <path key={i} d={capsule(P(s.a), P(s.b), s.ra * L + iw, s.rb * L + iw)}
          mask={st.join && front && !palmFront && s.j === 0 && s.finger < 4 ? `url(#${maskId})` : joinMask(s, front ? Infinity : -Infinity)} />
      ))}
      {palmFront === front && <path d={palmD} stroke={st.ink} strokeWidth={iw * 2} strokeLinejoin="round" />}
      {palmFront === front && wr && <path d={wr.ink} />}
    </g>
  );
  const layer = (front: boolean) => [
    silhouette(front),
    ...behind.filter((gr) => isFront(gr.z) === front).map((gr, i) => drawGroup(gr, `b${i}`)),
    ...(palmFront === front ? [palm] : []),
    ...rest.filter((gr) => isFront(gr.z) === front).map((gr, i) => drawGroup(gr, `r${i}`)),
  ];
  const mask = (
    <mask id={maskId} maskUnits="userSpaceOnUse" x={-4 * L} y={-4 * L} width={8 * L} height={8 * L}>
      <rect x={-4 * L} y={-4 * L} width={8 * L} height={8 * L} fill="#fff" />
      <path d={palmD} fill="#000" />
    </mask>
  );
  const joinDefs = st.join && zObj !== Infinity ? [0, 1, 2, 3].map((fi) => {
    const bs = backOf(fi);
    return bs.length ? (
      <mask key={`jm${fi}`} id={`${maskId}j${fi}`} maskUnits="userSpaceOnUse" x={-4 * L} y={-4 * L} width={8 * L} height={8 * L}>
        <rect x={-4 * L} y={-4 * L} width={8 * L} height={8 * L} fill="#fff" />
        {bs.map((b, i) => <path key={i} d={capsule(P(b.a), P(b.b), b.ra * L, b.rb * L)} fill="#000" />)}
      </mask>
    ) : null;
  }) : null;
  const clipDef = fl ? <clipPath id={palmClip}><path d={palmD} /></clipPath> : null;
  // Ultra T10: which digits can be SEEN, and where (for the finger counter on rendered frames). A sample point counts when
  // nothing of this hand that is painted later lies over it.
  const order: {gr: Grp | null; front: boolean}[] = [];
  for (const front of [false, true]) {
    behind.filter((gr) => isFront(gr.z) === front).forEach((gr) => order.push({gr, front}));
    if (palmFront === front) order.push({gr: null, front});
    rest.filter((gr) => isFront(gr.z) === front).forEach((gr) => order.push({gr, front}));
  }
  const inPoly = (q: Pt) => {
    let inside = false;
    for (let i = 0, j = palmPts.length - 1; i < palmPts.length; j = i++) {
      const [xi, yi] = palmPts[i], [xj, yj] = palmPts[j];
      if ((yi > q[1]) !== (yj > q[1]) && q[0] < ((xj - xi) * (q[1] - yi)) / (yj - yi + 1e-9) + xi) inside = !inside;
    }
    return inside;
  };
  const inCaps = (q: Pt, sg: Seg, grow: number) => {
    const a = P(sg.a), b = P(sg.b);
    const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1e-9;
    const u = clamp(((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / l2, 0, 1);
    return Math.hypot(q[0] - a[0] - dx * u, q[1] - a[1] - dy * u) <= (sg.ra + (sg.rb - sg.ra) * u) * L + grow;
  };
  const digits: {finger: number; pts: Pt[]; front: boolean}[] = [];
  for (let fi = 0; fi < 5; fi++) {
    const pts: Pt[] = [];
    let front = false;
    order.forEach((o, oi) => {
      if (!o.gr || o.gr.finger !== fi) return;
      [...o.gr.segs].reverse().forEach((sg) => {
        if (sg.finger === 4 && sg.j === 0) return;   // the thumb's metacarpal is the ball of the thumb, not a finger shape
        const a2 = P(sg.a), b2 = P(sg.b), dl = Math.hypot(b2[0] - a2[0], b2[1] - a2[1]) || 1;
        const nx = -(b2[1] - a2[1]) / dl, ny = (b2[0] - a2[0]) / dl;
        for (const u of sg.j === 2 ? [0.66, 0.34] : [0.5]) {
          const rr = (sg.ra + (sg.rb - sg.ra) * u) * L * 0.5;
          for (const w of [0, 1, -1]) {
            const q: Pt = [a2[0] + (b2[0] - a2[0]) * u + nx * rr * w, a2[1] + (b2[1] - a2[1]) * u + ny * rr * w];
            // not under anything of this hand that is painted later (their ink ring counts), and not on another finger
            // of its own bundle
            const covered = order.slice(oi + 1).some((later) => (later.gr ? later.gr.segs.some((s2) => inCaps(q, s2, ii)) : inPoly(q)))
              || o.gr!.segs.some((s2) => s2.finger !== fi && inCaps(q, s2, 0));
            if (!covered) { pts.push(q); if (o.front) front = true; break; }
          }
        }
      });
    });
    if (pts.length) digits.push({finger: fi, pts: pts.slice(0, 2), front});
  }
  return {back: <g>{mask}{joinDefs}{clipDef}{layer(false)}</g>, front: <g>{layer(true)}</g>, anchor: [g.anchor[0] * L, g.anchor[1] * L] as Pt, geo: g, digits, detail: det};
}

/** Ultra T10: the direction (degrees, in the hand's own 2D frame: 0 = along the forearm) of a shaft held in this grip */
export const gripAxisAngle = (p: HandPose3): number => {
  const a = makeView(p)([0, 1, 0]);
  return (Math.atan2(a[1], a[0]) * 180) / Math.PI;
};
/** Ultra T10: a hand-local direction as the picture shows it: [angle in the hand's 2D frame (degrees), how much of it lies in
 *  the picture plane (1 = all, 0 = it points at the camera)]. axis 'y' = the thumb side (a held shaft), 'x' = the fingers. */
export const viewAxis = (p: {dev: number; flex: number; roll: number; pitch: number}, axis: 'x' | 'y'): [number, number] => {
  const a = makeView(p as HandPose3)(axis === 'x' ? [1, 0, 0] : [0, 1, 0]);
  return [(Math.atan2(a[1], a[0]) * 180) / Math.PI, Math.hypot(a[0], a[1])];
};
/** Ultra T10: how squarely the fingers CROSS a held shaft: 90 = straight across (right), 0 = lying along it (wrong) */
export const fingersAcross = (p: HandPose3): number => {
  const V = makeView(p);
  const ax = V([0, 1, 0]), fg = V([1, 0, 0]);
  // the fingers wrap in the plane square to the shaft; on screen their run is what is left of that plane
  const al = Math.hypot(ax[0], ax[1]), fl = Math.hypot(fg[0], fg[1]);
  if (al < 0.15) return 90;   // the shaft points at the camera: the fingers ring it
  if (fl < 0.15) return 90;
  const c = Math.abs((ax[0] * fg[0] + ax[1] * fg[1]) / (al * fl));
  return (Math.acos(Math.min(1, c)) * 180) / Math.PI;
};
/** Ultra T10: +1 the back of the hand faces the camera · −1 the palm does · near 0 an edge */
export const palmFacing = (p: HandPose3): number => makeView(p)([0, 0, 1])[2];

/** Standalone true hand for close-ups / QA / inserts: wrist at (x, y), forearm direction `ang` (deg), side ±1 mirrors. */
export const TrueHand: React.FC<{x: number; y: number; ang: number; side?: 1 | -1; kind?: AnyHandKind; pose?: HandPose3; t?: number;
  skin: string; shade?: string; ink?: string; L?: number; inkW?: number; opts?: HandOpts; palmOut?: boolean; seed?: number; uid?: string; stock?: number; children?: React.ReactNode}> =
  ({x, y, ang, side = 1, kind = 'relaxed', pose, t = 0, skin, shade = '#00000040', ink = '#1B1611', L = 62, inkW, opts = {}, palmOut = false, seed = 0, uid = 'th', stock = 1.3, children}) => {
    const p = pose ? prep(pose) : poseAt(kind, t, seed, children !== undefined, palmOut, opts, opts.gripD ? opts.gripD / L : undefined, stock);
    const d = drawTrueHand(p, {skin, shade, ink, L, inkW, uid: `${uid}${x}${y}`.replace(/[.-]/g, '_')}, children !== undefined, 'h');
    return (
      <g transform={`translate(${x} ${y}) rotate(${ang}) scale(1 ${side})`}>
        {d.back}
        {children !== undefined && <g transform={`translate(${d.anchor[0]} ${d.anchor[1]})`}>{children}</g>}
        {d.front}
      </g>
    );
  };
