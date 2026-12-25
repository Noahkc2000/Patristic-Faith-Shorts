/* THE PLACE of "baptism": the lower Jordan, a covered winter morning (docs/baptism/cards.md, src/lore/03 and 04 section 13).
   Real place: a NARROW river (25 to 30 m), fast, opaque and brown-green after the rains, cut into steep banks of pale clay
   marl; dry winter reeds, grey-green tamarisk and nearly bare willow along it; bare, pale, folded hills beyond. No village,
   no palm, no cactus. Our choice: a trodden gap in the reeds with a mud ramp, because people need a way in.

   ONE WORLD FOR EVERY SHOT, in metres: y = 0 is the SURFACE of the water. The people's bank is at z < -1.25 (the ramp climbs
   away from us), the river lies from there to z = 25, the far bank beyond. The current runs toward +x (left to right when we
   look at the people's bank); a shot from the bank looking across passes flow={-1} so it still runs left to right.

   HOW IT IS DRAWN: the land, the reeds, the trees, the water and the sky are ONE 3D set, seen by the shot's own camera, so they
   agree at every angle. The water and the sky are painted by two small shaders (current streaks, rings from every body in the
   river, the bank mirrored in it; a cloud deck in rows that can TEAR open). Bodies in the river are cut at the water line by
   <Wade>: the river is opaque, so only a faint fading shape is left below it. */
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {PAINTED_PRESETS, PaintedMat, PaintedPreset} from '../engine/PaintedLight';
import {C, clamp01, fbm, hash, mix, ridged, sstep, type CFn, type HFn} from '../trinity/TrinityNature';
import type {Cam3} from '../engine/camera/Lens';
import {projectPoint} from '../engine/camera/Lens';
import type {V3} from '../engine/Stylized3DEnvironment';
import type {LightKind} from '../engine/light/LightPlan';

/* ------------------------------------------------------------------------------------------------ the four lights */
export type RiverHour = 'grey' | 'river' | 'opening' | 'warm';
/** act 1: a covered sky. No sun, no hard shadow: the light side and the shadow side are close, the shadow only a little cooler */
const GREY: PaintedPreset = {...PAINTED_PRESETS.noon, keyDir: [-0.3, 0.86, 0.42], keyColor: '#F2F4F2', keyI: 2.3, hemiSky: '#C2CDD4', hemiGround: '#80827C',
  litTint: [0.74, 0.95, 1.25], shadowTint: [0.74, 0.94, 1.26], shadowVal: 0.74, skyAmb: [0.88, 0.97, 1.14], groundBounce: [0.92, 1.0, 1.08], termTint: [1.0, 1, 1], termAmt: 0.08, rim: 0,
  fog: ['#93A9B9', '#9CB3C4', '#ACC3D3'], fogNear: 14, fogFar: 330, fogAmt: 0.8, clouds: 0, gobo: 0, sky: 'day', bg: '#ACC3D3'};
/** act 2: the same grey morning seen from down in the river: a shade darker, greener light coming up off the water */
const RIVER: PaintedPreset = {...GREY, keyI: 2.0, litTint: [0.74, 0.98, 0.98], shadowTint: [0.74, 0.98, 1.04], shadowVal: 0.68, hemiGround: '#5F6E56', groundBounce: [0.9, 1.04, 0.92], fog: ['#93A199', '#9CABA4', '#AABAB5']};
/** act 3: He comes up into the same cold grey morning; then the cloud tears and pale gold comes down through ONE opening (OPENED) */
const OPENING: PaintedPreset = {...GREY, keyDir: [0.12, 0.92, -0.28], keyColor: '#FFE9B4', keyI: 2.4, litTint: [0.78, 0.96, 1.2], shadowTint: [0.78, 0.95, 1.2], shadowVal: 0.7, termTint: [1.25, 0.98, 0.7], termAmt: 0.3, rim: 0.35,
  fog: ['#93A9B9', '#9CB3C4', '#ACC3D3']};
/** ... and what that light does to the whole place once it has arrived: the clay, the reeds and the air all lift (`lift` 0..1) */
const OPENED: Partial<PaintedPreset> = {keyI: 3.8, keyColor: '#FFF4BC', litTint: [1.6, 1.7, 1.24], shadowTint: [1.07, 1.19, 1.18], shadowVal: 0.95, termTint: [1.14, 1.08, 0.74], fog: ['#D6D8B4', '#DEE1C6', '#EAECD8']};
/** act 4: the broken cloud lets a low sun lie across the whole bank from the left */
const WARM: PaintedPreset = {...GREY, keyDir: [-0.78, 0.36, 0.5], keyColor: '#FFC27C', keyI: 3.1, hemiSky: '#B8BEC8', hemiGround: '#8A6A44',
  litTint: [1.16, 1.0, 0.76], shadowTint: [0.78, 0.82, 1.1], shadowVal: 0.6, termTint: [1.35, 0.86, 0.58], termAmt: 0.45, rim: 0.4, fog: ['#D9B98C', '#DEC49C', '#E8D2AC']};
export const HOURS: Record<RiverHour, {preset: PaintedPreset; light: LightKind}> = {
  grey: {preset: GREY, light: 'overcast'}, river: {preset: RIVER, light: 'overcast'}, opening: {preset: OPENING, light: 'sun'}, warm: {preset: WARM, light: 'lowSun'}};

const hexMix = (a: string, b: string, k: number) => { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16), c = (s: number) => Math.round((A >> s & 255) * (1 - k) + (B >> s & 255) * k); return `#${(c(16) << 16 | c(8) << 8 | c(0)).toString(16).padStart(6, '0')}`; };
/** two sets of colours and numbers, mixed key by key */
export const mixSet = <X extends object>(a: X, b: Partial<X>, k: number): X => k <= 0 ? a : Object.fromEntries(Object.entries(a).map(([n, v]) => { const w = (b as Record<string, unknown>)[n];
  return [n, w === undefined ? v : typeof v === 'number' ? v + ((w as number) - v) * k : typeof v === 'string' ? (v[0] === '#' ? hexMix(v, w as string, k) : v) : Array.isArray(v) ? v.map((q, i) => typeof q === 'number' ? q + ((w as number[])[i] - q) * k : hexMix(q, (w as string[])[i], k)) : v]; })) as X;
/** the light of an hour; `lift` 0..1 = how far the opened sky has reached the river (act 3 only) */
export const presetAt = (hour: RiverHour, lift = 1): PaintedPreset => hour === 'opening' ? mixSet(OPENING, OPENED, lift) : HOURS[hour].preset;

/* ------------------------------------------------------------------------------------------------ the land */
export const SHORE = -1.25, FAR_SHORE = 25;
const edge = (x: number) => SHORE + (fbm(x * 0.35, 3.1, 21, 3) - 0.5) * 0.5;
const farEdge = (x: number) => FAR_SHORE + (fbm(x * 0.16, 9.4, 22, 3) - 0.5) * 1.6;
/** the middle of the trodden ramp, `d` metres in from the water: it bears a little to the right as it climbs */
export const rampX = (d: number) => 0.85 + d * 0.1;
/** how much of a spot is ramp (1) or untrodden bank (0) */
const rampK = (x: number, d: number) => 1 - sstep(1.4 + d * 0.09, 2.05 + d * 0.09, Math.abs(x - rampX(d)));
/** the ground's height above the water */
export const groundH: HFn = (x, z) => {
  const e = edge(x);
  if (z > e) {
    const f = farEdge(x);
    if (z < f) return -0.06 - 0.9 * sstep(0, 2.4, Math.min(z - e, f - z));                                  // the river bed (never seen)
    const d = z - f, cut = ridged(x * 0.42, 1.7, 61, 3) * 0.8;
    return 0.02 + 2.3 * sstep(0.1 + cut * 0.5, 1.2 + cut, d) + 0.5 * sstep(1.5, 9, d) + (fbm(x * 0.3, z * 0.3, 62) - 0.5) * 0.35 * sstep(0.8, 2, d);
  }
  const d = e - z;
  // the clay bank: a short muddy foot, then a steep face cut by rain gullies, then the flat terrace
  const gully = ridged(x * 0.8, z * 0.18, 41, 3), back = 0.28 + gully * 0.95;
  const bank = 0.12 * sstep(0, 0.25, d) + 1.72 * sstep(back, back + 0.62, d) + 0.35 * sstep(1.6, 7, d) + (fbm(x * 0.5, z * 0.5, 42) - 0.5) * 0.22 * sstep(0.5, 1.5, d);
  const ramp = Math.min(1.6, 0.02 + d * 0.15) + (fbm(x * 1.3, z * 1.1, 43, 3) - 0.5) * 0.09 * sstep(0.2, 1, d);
  return mix1(bank, ramp, rampK(x, d));
};
const mix1 = (a: number, b: number, k: number) => a + (b - a) * k;
const K = {mud: C('#6E5F44'), wet: C('#77684D'), trod: C('#9A8C70'), trodL: C('#B3A688'), clay: C('#CBC1A6'), clayL: C('#E0D9C4'), clayD: C('#A2967C'), dry: C('#B5A06C'), scrub: C('#8E8A62')};
const landCol: CFn = (x, z, y, slope) => {
  const far = z > 5, d = far ? z - farEdge(x) : edge(x) - z, rk = far ? 0 : rampK(x, d);
  const n = fbm(x * 0.9, z * 0.9, 51, 3), f = fbm(x * 3.1, z * 3.1, 52, 2);
  // the beds of the marl: pale and grey-tan bands that run level through the cut face
  const bed = 0.5 + 0.5 * Math.sin(y * 13 + fbm(x * 0.35, z * 0.35, 53) * 2.6);
  let c = mix(mix(K.clayD, K.clay, 0.35 + bed * 0.65), K.clayL, sstep(0.7, 1, bed) * 0.6);
  // the flat top: dry winter ground, tufts of old grass
  c = mix(c, mix(K.clay, mix(K.dry, K.scrub, f), sstep(0.42, 0.6, n) * 0.75), (1 - sstep(0.12, 0.4, slope)) * sstep(1.2, 1.8, y) * (1 - rk));
  // gullies are darker, damp clay
  c = mix(c, K.clayD, (1 - rk) * sstep(0.55, 0.9, slope) * (1 - bed) * 0.4);
  // the ramp: trodden, foot-marked mud, wetter and darker toward the river
  c = mix(c, mix(K.trod, K.trodL, sstep(0.35, 0.7, f)), rk * 0.92);
  c = mix(c, K.wet, rk * (1 - sstep(0.6, 2.8, d)) * 0.75);
  // the wet foot of the bank
  return mix(K.mud, c, sstep(0.02, 0.24, y + (f - 0.5) * 0.1));
};
/** the bare, pale, folded hills of the wilderness (thin-soiled chalk: rounded shoulders, sharp rain folds, no trees) */
const hillH: HFn = (x, z) => {
  const s = z < 0 ? -z : z - 30, rise = sstep(34, 125, s);
  const big = 0.55 + 0.75 * fbm(x * 0.0085 + 3, s * 0.006, 71, 3), fold = ridged(x * 0.03 + fbm(x * 0.01, s * 0.01, 72) * 1.6, s * 0.012, 73, 4);
  return 1.9 - 3 * (1 - sstep(38, 47, s)) + rise * 19 * big * (0.6 + 0.5 * fold) + (fbm(x * 0.09, s * 0.09, 74, 3) - 0.5) * 1.4 * rise;
};
const H = {lo: C('#A8987A'), mid: C('#C2B390'), hi: C('#E6DBBE'), fold: C('#6F634C'), scrub: C('#6C6E4C')};
const hillCol: CFn = (x, z, y, slope) => {
  const s = z < 0 ? -z : z - 30, fold = ridged(x * 0.03 + fbm(x * 0.01, s * 0.01, 72) * 1.6, s * 0.012, 73, 4), k = clamp01((y - 2) / 18);
  let c = mix(mix(mix(H.lo, H.mid, k * 1.5), H.hi, sstep(0.45, 0.8, fold) * 0.8), H.fold, (1 - sstep(0.16, 0.42, fold)) * 0.85 * (0.6 + slope * 0.6));
  // marl, not sand: beds of harder rock run level round every hill, rain gullies cut down through them, low dark scrub in the hollows
  const bed = 0.5 + 0.5 * Math.sin(y * 2.7 + fbm(x * 0.03, s * 0.03, 75) * 5), cut = ridged(x * 0.075 + fbm(x * 0.03, s * 0.03, 76) * 1.2, s * 0.02, 77, 3), sc = fbm(x * 0.5, s * 0.5, 78, 2);
  c = mix(c, H.lo, sstep(0.62, 0.9, bed) * 0.6 * sstep(3, 5, y)); c = mix(c, H.fold, (1 - sstep(0.1, 0.34, cut)) * 0.6 * sstep(2.6, 5, y));
  return mix(c, H.scrub, sstep(0.61, 0.68, sc) * (0.75 - 0.45 * k));
};
/** a smooth height field with vertex colours in the painted material */
const Land: React.FC<{id: string; x: [number, number]; z: [number, number]; res: number; resZ?: number; h: HFn; col: CFn; tex?: 'mud' | 'rock'; metres?: number; amt?: number}> = ({id, x, z, res, resZ = res, h, col, tex = 'mud', metres = 2.6, amt = 0.7}) => {
  const geo = useMemo(() => {
    const nx = Math.round((x[1] - x[0]) / res), nz = Math.round((z[1] - z[0]) / resZ), g = new THREE.PlaneGeometry(x[1] - x[0], z[1] - z[0], nx, nz);
    g.rotateX(-Math.PI / 2); g.translate((x[0] + x[1]) / 2, 0, (z[0] + z[1]) / 2);
    const p = g.attributes.position, cols = new Float32Array(p.count * 3), e = Math.min(res, resZ) * 0.7;
    for (let i = 0; i < p.count; i++) {
      const px = p.getX(i), pz = p.getZ(i), y = h(px, pz); p.setY(i, y);
      const c = col(px, pz, y, clamp01(Math.hypot((h(px + e, pz) - h(px - e, pz)) / (2 * e), (h(px, pz + e) - h(px, pz - e)) / (2 * e)) / 1.6));
      cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(cols, 3)); g.computeVertexNormals(); return g;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  return <mesh geometry={geo} receiveShadow><PaintedMat color="#FFFFFF" premuted vertexColors tex={tex} texMetres={metres} texAmt={amt} groundAO={0} /></mesh>;
};

/* ------------------------------------------------------------------------------------------------ one wind */
/** the shot's ONE wind: a light air from the left that comes in slow gusts travelling with x (degrees of lean at a reed's tip) */
export const windAt = (t: number, x: number) => 3.2 + 2.6 * Math.sin(t * 0.85 - x * 0.35) + 1.1 * Math.sin(t * 2.1 - x * 0.8 + 1.3);

/* ------------------------------------------------------------------------------------------------ reeds, tamarisk, willow */
const paint = (g: THREE.BufferGeometry, f: (y: number, i: number) => THREE.Color) => {
  const p = g.attributes.position, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const k = f(p.getY(i), i); c[i * 3] = k.r; c[i * 3 + 1] = k.g; c[i * 3 + 2] = k.b; }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g;
};
/** a ribbon along a curve, widest at `peak`, coming to a point (a leaf, a plume, a feathery tamarisk spray) */
const ribbon = (a: THREE.Vector3, c: THREE.Vector3, b: THREE.Vector3, w: number, peak = 0.25, seg = 6) => {
  const cv = new THREE.QuadraticBezierCurve3(a, c, b), pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= seg; i++) {
    const u = i / seg, P = cv.getPoint(u), T0 = cv.getTangent(u), s = new THREE.Vector3(-T0.y, T0.x, 0); if (s.lengthSq() < 1e-6) s.set(1, 0, 0);
    const k = u < peak ? 0.35 + 0.65 * (u / peak) : Math.max(0.03, 1 - (u - peak) / (1 - peak)); s.normalize().multiplyScalar(w * k * 0.5);
    pos.push(P.x - s.x, P.y - s.y, P.z - s.z, P.x + s.x, P.y + s.y, P.z + s.z); if (i < seg) { const q = i * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
};
const tube = (pts: THREE.Vector3[], r0: number, r1: number, seg = 6) => {
  const cv = new THREE.CatmullRomCurve3(pts), g = new THREE.TubeGeometry(cv, seg, 1, 5, false), p = g.attributes.position;
  for (let i = 0; i <= seg; i++) { const P = cv.getPointAt(i / seg), r = r0 + (r1 - r0) * (i / seg); for (let j = 0; j <= 5; j++) { const q = i * 6 + j; p.setXYZ(q, P.x + (p.getX(q) - P.x) * r, P.y + (p.getY(q) - P.y) * r, P.z + (p.getZ(q) - P.z) * r); } }
  return g;
};
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const REED = {stem: C('#A8935C'), stemL: C('#CBB67E'), leaf: C('#BCA76E'), leafD: C('#8C7A4A'), plume: C('#B9A78A'), plumeL: C('#DACBAE')};
/** a clump of DRY winter reeds (Phragmites): straw canes 1.9 to 2.8 m, blown leaves all to one side, a feathery one-sided plume */
const reedGeo = (seed: number, n: number, h: number) => {
  const r = (i: number, k: number) => hash(seed * 3.7 + i * 1.31, k * 2.9, seed), parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < n; i++) {
    const hh = h * (0.68 + r(i, 1) * 0.45), bx = (r(i, 2) - 0.5) * 0.75, bz = (r(i, 3) - 0.5) * 0.5, lx = (r(i, 4) - 0.38) * 0.42, tip = V(bx + lx * hh * 0.5, hh, bz), mid = V(bx + lx * hh * 0.12, hh * 0.55, bz);
    parts.push(paint(tube([V(bx, -0.15, bz), mid, tip], 0.013 + r(i, 6) * 0.005, 0.006, 7), (y) => mix(REED.stem, REED.stemL, clamp01(y / hh) + (r(i, 7) - 0.5) * 0.5)));
    for (let k = 0; k < 4; k++) { const u = 0.28 + k * 0.17 + r(i, 8 + k) * 0.06, P = V(0, 0, 0).lerpVectors(k < 2 ? V(bx, 0, bz) : mid, k < 2 ? mid : tip, k < 2 ? u / 0.55 : (u - 0.55) / 0.45), L = 0.34 + r(i, 12 + k) * 0.26, sd = r(i, 16 + k) < 0.72 ? 1 : -1;
      parts.push(paint(ribbon(P, V(P.x + sd * L * 0.45, P.y + L * 0.42, P.z), V(P.x + sd * L, P.y + L * (0.02 - r(i, 20 + k) * 0.35), P.z + 0.03), 0.032, 0.3), () => mix(REED.leafD, REED.leaf, r(i, 24 + k)))); }
    if (r(i, 28) < 0.8) for (let k = 0; k < 6; k++) { const y0 = hh - 0.02 - k * 0.045, L = 0.2 - k * 0.012; parts.push(paint(ribbon(V(tip.x, y0, bz), V(tip.x + 0.06, y0 + 0.09, bz), V(tip.x + 0.1 + r(i, 30 + k) * 0.07, y0 - L * 0.55, bz + (r(i, 36 + k) - 0.5) * 0.08), 0.055, 0.45, 5), () => mix(REED.plume, REED.plumeL, r(i, 40 + k)))); }
  }
  return mergeGeometries(parts)!;
};
const LeafMat: React.FC = () => <PaintedMat color="#FFFFFF" premuted vertexColors side={THREE.DoubleSide} groundAO={0.35} aoHeight={0.6} rim={0} />;
export const Reeds: React.FC<{pos: V3; seed: number; t: number; n?: number; h?: number}> = ({pos, seed, t, n = 12, h = 2.3}) => {
  const g = useMemo(() => reedGeo(seed, n, h), [seed, n, h]), a = (-windAt(t, pos[0]) * Math.PI) / 180 * 0.8;
  return <group position={pos} rotation={[0, 0, a]}><mesh geometry={g} castShadow><LeafMat /></mesh></group>;
};
type Shrub = 'tamarisk' | 'willow';
const LEAF: Record<Shrub, [string, string, string]> = {tamarisk: ['#5F6A52', '#7E896A', '#A3A886'], willow: ['#7C7A48', '#A39C5C', '#C2B878']}, BARK: Record<Shrub, string> = {tamarisk: '#5E4B3C', willow: '#6E6250'};
/** a tamarisk: several leaning stems, arching boughs, hanging feathery grey-green sprays. A winter willow: the same frame with
    long, nearly bare, yellow hanging twigs. No balls of leaves: every spray hangs from its bough. */
const shrubGeo = (kind: Shrub, seed: number) => {
  const r = (k: number) => hash(seed * 7.3, k * 1.71, seed + 3), wood: THREE.BufferGeometry[] = [], sprays: THREE.BufferGeometry[] = [], [d, m, l] = LEAF[kind].map(C), bark = C(BARK[kind]), W = kind === 'willow';
  const stems = W ? 3 : 7; let q = 0;
  for (let i = 0; i < stems; i++) {
    const a = (i / stems) * Math.PI * 2 + r(q++) * 1.1, out = (W ? 0.5 : 0.95) * (0.6 + r(q++) * 0.7), top = (W ? 3.3 : 2.0) * (0.8 + r(q++) * 0.35), F = V(Math.cos(a) * out, top, Math.sin(a) * out * 0.6), M = V(F.x * 0.35, top * 0.55, F.z * 0.35);
    wood.push(paint(tube([V(F.x * 0.08, -0.15, F.z * 0.08), M, F], W ? 0.09 : 0.055, 0.02, 8), () => bark));
    const boughs = W ? 7 : 8;
    for (let b = 0; b < boughs; b++) {
      const u = (W ? 0.38 : 0.14) + (b / boughs) * (W ? 0.62 : 0.86), P = u < 0.5 ? V(0, 0, 0).lerpVectors(V(F.x * 0.08, 0, F.z * 0.08), M, u * 2) : V(0, 0, 0).lerpVectors(M, F, (u - 0.5) * 2), ba = a + (r(q++) - 0.5) * 3.4, L = (W ? 0.8 : 0.75) * (0.6 + r(q++) * 0.6), E = V(P.x + Math.cos(ba) * L, P.y + L * (0.35 + r(q++) * 0.35), P.z + Math.sin(ba) * L * 0.6), Mi = V((P.x + E.x) / 2, (P.y + E.y) / 2 + 0.12, (P.z + E.z) / 2);
      wood.push(paint(tube([P, Mi, E], 0.018, 0.006, 5), () => bark));
      const ns = W ? 7 : 11;
      for (let s = 0; s < ns; s++) {
        const v = 0.2 + (s / ns) * 0.8, S = v < 0.5 ? V(0, 0, 0).lerpVectors(P, Mi, v * 2) : V(0, 0, 0).lerpVectors(Mi, E, (v - 0.5) * 2), sa = ba + (r(q++) - 0.5) * 2.6, sl = (W ? 1.15 : 0.5) * (0.6 + r(q++) * 0.7), k = r(q++);
        const T1 = W ? V(S.x + Math.cos(sa) * sl * 0.18, S.y - sl, S.z + Math.sin(sa) * sl * 0.12) : V(S.x + Math.cos(sa) * sl * 0.75, S.y + sl * (0.25 - r(q++) * 0.6), S.z + Math.sin(sa) * sl * 0.5), Mx = W ? V(S.x + Math.cos(sa) * sl * 0.26, S.y - sl * 0.15, S.z) : V(S.x + Math.cos(sa) * sl * 0.4, S.y + sl * 0.34, S.z);
        const tone = (y: number) => mix(mix(d, m, k * 1.4), l, clamp01((y / top - 0.45) * 1.2) * (0.3 + 0.7 * k));
        if (W) sprays.push(paint(ribbon(S, Mx, T1, 0.028, 0.5, 5), tone));
        // tamarisk: no leaves to see, only fine feathery plumes: five thin threads that part toward the tip
        else for (let f = 0; f < 6; f++) { const o = (f - 2.5) * 0.045, u2 = 0.55 + 0.45 * hash(q, f, seed); sprays.push(paint(ribbon(S, V(Mx.x + o * 0.6, Mx.y + Math.abs(o) * 0.4, Mx.z + o), V(S.x + (T1.x - S.x) * u2 + o * 1.7, S.y + (T1.y - S.y) * u2 - o * 1.2, T1.z + o), 0.026, 0.55, 4), tone)); }
      }
    }
  }
  return {wood: mergeGeometries(wood)!, sprays: mergeGeometries(sprays)!};
};
export const RiverShrub: React.FC<{kind: Shrub; pos: V3; s?: number; seed: number; t: number}> = ({kind, pos, s = 1, seed, t}) => {
  const g = useMemo(() => shrubGeo(kind, seed), [kind, seed]), a = (-windAt(t, pos[0]) * Math.PI) / 180 * 0.22;
  return <group position={pos} scale={s}><group rotation={[0, 0, a]}><mesh geometry={g.wood} castShadow><LeafMat /></mesh><mesh geometry={g.sprays} castShadow><LeafMat /></mesh></group></group>;
};
/** old dry grass and a few stones, thinned on the ramp (merged into two meshes) */
const tuftGeo = (n: number, seed: number) => {
  const parts: THREE.BufferGeometry[] = [], A = C('#A6935E'), B = C('#D0BE8A'), S = C('#8E8A5E');
  for (let i = 0; i < n; i++) {
    const x = -9 + 20 * hash(i, 1, seed), d = 0.9 + 9 * Math.pow(hash(i, 2, seed), 1.4), z = SHORE - d; if (rampK(x, d) > 0.25) continue;
    const y = groundH(x, z) - 0.02, k = 0.16 + 0.2 * hash(i, 3, seed), nb = 6;
    for (let b = 0; b < nb; b++) { const a = (b / (nb - 1) - 0.45) * 1.7, L = k * (0.7 + 0.6 * hash(i, 5 + b, seed)); parts.push(paint(ribbon(V(x, y, z), V(x + Math.sin(a) * L * 0.35, y + L * 0.75, z), V(x + Math.sin(a) * L, y + L * Math.cos(a) * 0.95, z + 0.02), 0.02, 0.3, 3), () => mix(mix(S, A, hash(i, 20 + b, seed)), B, hash(i, 30 + b, seed) * 0.8))); }
  }
  return mergeGeometries(parts)!;
};
/** what the crowd left on the ramp: foot marks in the mud, small stones, broken reed straw */
const troddenGeo = () => {
  const parts: THREE.BufferGeometry[] = [], M = C('#6F6148'), M2 = C('#867859'), S = [C('#C9BFA8'), C('#A89C84'), C('#8F8570')], R = [C('#C6B27A'), C('#A8945E')], lay = (g: THREE.BufferGeometry, x: number, z: number, up: number) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + groundH(x + p.getX(i), z + p.getZ(i)) + up); g.translate(x, 0, z); return g; };
  for (let i = 0; i < 150; i++) { const d = 0.15 + 7 * Math.pow(hash(i, 1, 3), 1.2), x = rampX(d) + (hash(i, 2, 3) - 0.5) * 2.5, z = edge(x) - d, a = (hash(i, 3, 3) - 0.5) * 0.9, g = new THREE.CircleGeometry(1, 14); g.scale(0.048, 0.125, 1); g.rotateX(-Math.PI / 2); g.rotateY(a); parts.push(paint(lay(g, x, z, 0.008), () => mix(M, M2, clamp01(d / 5 + hash(i, 4, 3) * 0.3)))); }
  for (let i = 0; i < 170; i++) { const d = 0.05 + 8 * hash(i, 5, 3), x = rampX(d) + (hash(i, 6, 3) - 0.5) * 4.6, z = edge(x) - d, r = 0.018 + 0.05 * Math.pow(hash(i, 7, 3), 3), g = new THREE.IcosahedronGeometry(r, 1); g.scale(1.3, 0.7, 1); parts.push(paint(lay(g, x, z, r * 0.25), () => S[i % 3])); }
  for (let i = 0; i < 120; i++) { const d = 0.1 + 5 * hash(i, 8, 3), x = rampX(d) + (hash(i, 9, 3) - 0.5) * 3.8, z = edge(x) - d, L = 0.08 + 0.16 * hash(i, 10, 3), g = new THREE.PlaneGeometry(L, 0.011); g.rotateX(-Math.PI / 2); g.rotateY(hash(i, 11, 3) * 3.1); parts.push(paint(lay(g, x, z, 0.012), () => R[i % 2])); }
  return mergeGeometries(parts.map((g) => { g.computeVertexNormals(); return g; }))!;
};
const Trodden: React.FC = () => { const g = useMemo(troddenGeo, []); return <mesh geometry={g} receiveShadow><PaintedMat color="#FFFFFF" premuted vertexColors groundAO={0} rim={0} /></mesh>; };
const Tufts: React.FC = () => { const g = useMemo(() => tuftGeo(260, 9), []); return <mesh geometry={g}><LeafMat /></mesh>; };

/** where the tamarisk stands whose low branch will take the blue cloak (B05) */
export const CLOAK_TREE: V3 = [3.55, 0, -2.75];
const NEAR_REEDS: [number, number, number, number][] = [   // x, metres in from the water, height, canes
  [-1.35, 0.05, 1.5, 11], [-1.8, 0.3, 1.9, 14], [-2.3, 0.0, 1.7, 13], [-2.75, 0.45, 2.3, 16], [-3.3, 0.1, 2.0, 14], [-3.9, 0.5, 2.5, 16], [-4.3, 0.0, 2.0, 13], [-4.8, 0.1, 2.2, 13], [-5.7, 0.45, 2.6, 14], [-6.8, 0.1, 2.3, 13], [-8, 0.4, 2.5, 13], [-9.4, 0.2, 2.4, 13], [-11, 0.3, 2.6, 13], [-13, 0.2, 2.5, 13],
  [-2.05, 0.55, 2.2, 14], [-3.0, 0.75, 2.2, 13],
  [3.05, 0.0, 1.5, 11], [3.4, 0.35, 1.9, 13], [4.3, 0.1, 2.0, 14], [4.8, 0.5, 2.4, 15], [5.4, 0.1, 2.2, 14], [5.9, 0.5, 2.6, 15], [6.2, 0.05, 2.2, 13], [7.2, 0.45, 2.5, 14], [8.4, 0.1, 2.3, 13], [9.8, 0.4, 2.6, 13], [11.4, 0.2, 2.4, 13], [13.2, 0.3, 2.5, 13]];
const NEAR_SHRUBS: [Shrub, number, number, number, number][] = [   // kind, x, metres in, size, seed
  ['tamarisk', 3.55, 1.5, 0.92, 4], ['willow', -3.6, 2.6, 1.0, 7], ['tamarisk', -5.8, 2.2, 1.15, 9], ['tamarisk', 5.9, 2.9, 1.2, 12], ['willow', 7.8, 2.4, 1.1, 15], ['tamarisk', -8.4, 2.8, 1.25, 17],
  ['tamarisk', -2.95, 1.7, 0.8, 19],
  ['tamarisk', -4.6, 9.5, 1.3, 21], ['tamarisk', -7.5, 12, 1.5, 23], ['willow', -11, 9, 1.35, 25], ['tamarisk', 6.4, 10.5, 1.35, 27], ['tamarisk', 9.6, 12.5, 1.55, 29], ['willow', 11.5, 7, 1.2, 31], ['tamarisk', -13.5, 6, 1.3, 33], ['tamarisk', 14.5, 9.5, 1.4, 35],
  ['tamarisk', -2.2, 17, 1.25, 37], ['tamarisk', 5.2, 18, 1.2, 39], ['tamarisk', -13, 18, 1.6, 41], ['tamarisk', 15, 19, 1.6, 43]];

/** the land on both sides, with everything that grows on it. `skip` leaves out clumps that would stand behind a face. */
export const Banks: React.FC<{t: number; far?: boolean; skip?: (x: number, d: number) => boolean}> = ({t, far, skip}) => (
  <group>
    <Land id="b-near" x={[-9, 11]} z={[-12, -0.4]} res={0.075} h={groundH} col={landCol} metres={1.5} amt={1} />
    <Trodden />
    <Land id="b-terrace" x={[-60, 60]} z={[-46, -11.9]} res={0.9} h={(x, z) => mix1(groundH(x, z), 1.9 + (fbm(x * 0.12, z * 0.12, 44) - 0.5) * 0.9, sstep(-12, -15, z))} col={landCol} metres={5} amt={0.5} />
    <Land id="b-wide-l" x={[-60, -8.9]} z={[-12, -0.4]} res={0.5} h={groundH} col={landCol} /><Land id="b-wide-r" x={[10.9, 60]} z={[-12, -0.4]} res={0.5} h={groundH} col={landCol} />
    <Land id="b-hills" x={[-190, 190]} z={[-185, -38]} res={1.5} h={hillH} col={hillCol} tex="rock" metres={26} amt={0.55} />
    {NEAR_REEDS.filter(([x, d]) => !skip?.(x, d)).map(([x, d, h, n], i) => <Reeds key={i} pos={[x, Math.max(-0.08, groundH(x, edge(x) - d)) - 0.03, edge(x) - d]} seed={40 + i} n={n} h={h} t={t} />)}
    {NEAR_SHRUBS.filter(([, x, d]) => !skip?.(x, d)).map(([k, x, d, s, sd]) => <RiverShrub key={sd} kind={k} pos={[x, groundH(x, edge(x) - d) - 0.04, edge(x) - d]} s={s} seed={sd} t={t} />)}
    <Tufts />
    {far && <group>
      <Land id="b-far" x={[-30, 30]} z={[23.5, 40]} res={0.28} h={groundH} col={landCol} />
      <Land id="b-far2" x={[-90, 90]} z={[39.8, 72]} res={1.6} h={(x, z) => 2.8 + (fbm(x * 0.1, z * 0.1, 45) - 0.5) * 0.9} col={(x, z, y, s) => landCol(x, z, Math.max(2, y), s)} metres={5} amt={0.5} />
      <Land id="b-hills2" x={[-190, 190]} z={[65, 205]} res={1.6} h={hillH} col={hillCol} tex="rock" metres={26} amt={0.55} />
      {Array.from({length: 26}).map((_, i) => { const x = -23 + i * 1.8 + hash(i, 1, 8) * 1.1, z = farEdge(x) + 0.1 + hash(i, 2, 8) * 0.7; return <Reeds key={i} pos={[x, Math.max(-0.06, groundH(x, z)) - 0.03, z]} seed={90 + (i % 9)} n={13} h={2.1 + hash(i, 3, 8) * 0.7} t={t} />; })}
      {Array.from({length: 15}).map((_, i) => { const x = -24 + i * 3.4 + hash(i, 4, 8) * 1.6, z = farEdge(x) + 2.4 + hash(i, 5, 8) * 5; return <RiverShrub key={i} kind={i % 4 === 1 ? 'willow' : 'tamarisk'} pos={[x, groundH(x, z) - 0.05, z]} s={1.2 + hash(i, 6, 8) * 0.5} seed={60 + (i % 6)} t={t} />; })}
    </group>}
  </group>
);

/* ------------------------------------------------------------------------------------------------ the water and the sky (two painters' shaders) */
const NOISE = /* glsl */`
float h21(vec2 p){ vec3 q = fract(vec3(floor(p.xyx+.5))*.1031); q += dot(q, q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x), f.y); }
float fb(vec2 p){ float s=0., a=.5; for(int i=0;i<5;i++){ s+=a*vn(p); p=mat2(1.6,1.2,-1.2,1.6)*p+7.3; a*=.5; } return s; }
`;
const rgb = (h: string) => { const n = parseInt(h.slice(1), 16); return new THREE.Vector3((n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); };
type WaterCol = {deep: string; mud: string; silt: string; skyLo: string; skyHi: string; bank: string; glint: string; glintAmt: number};
const WATER: Record<RiverHour, WaterCol> = {
  grey: {deep: '#3A5766', mud: '#53717F', silt: '#73888C', skyLo: '#93B0C4', skyHi: '#6C8EA8', bank: '#718794', glint: '#CFE0EA', glintAmt: 0.5},
  river: {deep: '#43523B', mud: '#5F6F4F', silt: '#808562', skyLo: '#8DA398', skyHi: '#6B8479', bank: '#66785F', glint: '#C0D0C2', glintAmt: 0.42},
  opening: {deep: '#3A5766', mud: '#53717F', silt: '#73888C', skyLo: '#93B0C4', skyHi: '#6C8EA8', bank: '#718794', glint: '#CFE0EA', glintAmt: 0.5},
  warm: {deep: '#5F5231', mud: '#867042', silt: '#9A7E4A', skyLo: '#E0BC86', skyHi: '#9EA09A', bank: '#A98658', glint: '#FFDDA0', glintAmt: 0.8}};
/** the stage tells the bodies in the water how far the light has reached (RiverStage) */
export const Lift = React.createContext(1);
const WATER_OPENED: Partial<WaterCol> = {deep: '#8CBECA', mud: '#B4D6D2', silt: '#D6DAA6', skyLo: '#F4F7DA', skyHi: '#AEDAEC', bank: '#DEE0AC', glint: '#FFF4C8', glintAmt: 0.95};
/** a body in the river: where it stands, how much it stirs the water (0..1) */
export type Stir = {x: number; z: number; k?: number};
const River: React.FC<{t: number; hour: RiverHour; lift?: number; stirs?: Stir[]; flow?: 1 | -1; /** gold pool of the opening: [x, z, radius, strength] */ pool?: [number, number, number, number]}> = ({t, hour, lift = 1, stirs = [], flow = 1, pool = [0, 0, 1, 0]}) => {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    uniforms: {uT: {value: 0}, uFlow: {value: 1}, uDeep: {value: rgb('#000000')}, uMud: {value: rgb('#000000')}, uSilt: {value: rgb('#000000')}, uLo: {value: rgb('#000000')}, uHi: {value: rgb('#000000')}, uBank: {value: rgb('#000000')}, uGl: {value: rgb('#000000')}, uGa: {value: 0.5},
      uS: {value: Array.from({length: 6}, () => new THREE.Vector3(0, 0, 0))}, uPool: {value: new THREE.Vector4(0, 0, 1, 0)}},
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
    fragmentShader: /* glsl */`precision highp float; varying vec3 vW; uniform float uT,uFlow,uGa; uniform vec3 uDeep,uMud,uSilt,uLo,uHi,uBank,uGl; uniform vec3 uS[6]; uniform vec4 uPool; ${NOISE}
    float ring(vec2 p){ float s=0.; for(int i=0;i<6;i++){ if(uS[i].z<.01) continue; vec2 q=p-uS[i].xy; q.x -= uFlow*.12*length(q); float r=length(q); s += uS[i].z*sin(r*19.-uT*6.2)*exp(-r*1.55)*smoothstep(.12,.3,r); } return s; }
    float hgt(vec2 p, float lod){ float x=p.x-uFlow*uT*.95;
      float a=vn(vec2(x*.55+vn(p*.7)*1.2, p.y*2.1)), b=vn(vec2((p.x-uFlow*uT*1.25)*1.7+9., p.y*5.2+vn(vec2(x,p.y))*1.5));
      float c=vn(vec2((p.x-uFlow*uT*1.45)*3.1,p.y*13.+vn(p*1.7)*3.)); return (a-.5)*.62 + (b-.5)*.46*lod + (c-.5)*.3*lod*lod + ring(p)*.34; }
    void main(){ vec2 p=vW.xz; float d=distance(cameraPosition,vW), lod=clamp(1.-d/30.,0.,1.), e=.035+d*.006;
      float h=hgt(p,lod), hx=(hgt(p+vec2(e,0.),lod)-h)/e, hz=(hgt(p+vec2(0.,e),lod)-h)/e;
      vec3 n=normalize(vec3(-hx*.055,1.,-hz*.055)), v=normalize(cameraPosition-vW), R=reflect(-v,n); R.y=abs(R.y);
      float fr=pow(1.-clamp(dot(n,v),0.,1.),3.);
      // what the surface mirrors: the pale bank (with the dark strokes of its reeds), then the sky above it
      float side = R.z<0. ? (p.y+1.4)/max(.02,-R.z) : (25.6-p.y)/max(.02,R.z), hb=R.y*side, bx=p.x+R.x*side;
      float top = 1.9+.5*vn(vec2(bx*1.4,3.)), isBank = 1.-smoothstep(top-.35,top+.35,hb);
      vec3 bankC = uBank*(.72+.5*vn(vec2(bx*2.6,hb*1.4)));
      vec3 refl = mix(mix(uLo,uHi,smoothstep(.0,.5,R.y)), bankC, isBank*.9);
      // the water's own body: opaque, brown-green, with slow clouds of silt drifting in it
      float cl=fb(vec2((p.x-uFlow*uT*.7)*.32, p.y*.7)); vec3 body=mix(uDeep,uMud,smoothstep(.3,.62,cl));
      float st=0.; for(int i=0;i<6;i++){ if(uS[i].z<.01) continue; vec2 q=p-uS[i].xy; q.x*= (q.x*uFlow>0.)?.45:1.3; st=max(st,uS[i].z*exp(-dot(q,q)*.75)); }
      float shore=exp(-max(0.,p.y+1.25)*1.7); body=mix(body,uSilt,clamp((st*.75+shore*.6)*(.55+.7*cl),0.,.85));
      vec3 c=mix(body,refl,clamp(.14+.62*fr,0.,.66));
      // brushed light and dark strokes along the current
      float br=smoothstep(.34,.62,vn(vec2((p.x-uFlow*uT*1.1)*1.3,p.y*9.+vn(p*2.)*2.))), brk=mix(1.,br,lod); float s1=smoothstep(.12,mix(.25,.33,lod),h)*brk, s2=smoothstep(-.10,-.34,h); c=mix(c,uGl,s1*uGa*(.22+.5*fr)); c*=1.-.2*s2;
      // the dark line where the bank meets the river
      c*=mix(.66,1.,smoothstep(0.,.55,p.y+1.33+.12*vn(vec2(p.x*3.,1.))));
      float pl=uPool.w*exp(-pow(length((p-uPool.xy)*vec2(1.,.8))/uPool.z,2.)); c=mix(c,uGl,pl*(.3+.55*smoothstep(-.05,.2,h)));
      gl_FragColor=vec4(c,1.); }`}), []);
  const U = mat.uniforms, W = hour === 'opening' ? mixSet(WATER.opening, WATER_OPENED, lift) : WATER[hour];
  U.uT.value = t; U.uFlow.value = flow; U.uGa.value = W.glintAmt; U.uPool.value.set(...pool);
  ([['uDeep', W.deep], ['uMud', W.mud], ['uSilt', W.silt], ['uLo', W.skyLo], ['uHi', W.skyHi], ['uBank', W.bank], ['uGl', W.glint]] as const).forEach(([k, c]) => U[k].value.copy(rgb(c)));
  for (let i = 0; i < 6; i++) (U.uS.value as THREE.Vector3[])[i].set(stirs[i]?.x ?? 0, stirs[i]?.z ?? 0, stirs[i] ? stirs[i].k ?? 1 : 0);
  return <mesh position={[0, 0, 11.7]} rotation={[-Math.PI / 2, 0, 0]} material={mat}><planeGeometry args={[150, 27.6]} /></mesh>;
};

/** the tear in the cloud, in the deck's own plane (see the shader): where it is, how it lies, how long and wide it gets */
export type Tear = {open: number; /** direction of its middle: compass angle from -z toward +x, and height above the horizon (degrees) */ az: number; el: number; /** half length and half width on the deck */ len?: number; wid?: number; rot?: number};
type SkyCol = {dark: string; mid: string; light: string; bright: string; haze: string; warm: number};
const SKY: Record<RiverHour, SkyCol> = {
  grey: {dark: '#587A97', mid: '#7698B2', light: '#9DB8CB', bright: '#C6D7E1', haze: '#A9C2D2', warm: 0}, river: {dark: '#557876', mid: '#749892', light: '#9AB6AC', bright: '#BCCEC4', haze: '#A2BCB0', warm: 0},
  opening: {dark: '#587A97', mid: '#7698B2', light: '#9DB8CB', bright: '#C6D7E1', haze: '#A9C2D2', warm: 0.5}, warm: {dark: '#7E8088', mid: '#A99E94', light: '#D9BE98', bright: '#F6DDAE', haze: '#EFD6A8', warm: 1}};
const SKY_OPENED: Partial<SkyCol> = {dark: '#8ABEE0', mid: '#B4D8EA', light: '#E8F0E0', bright: '#FCF7CE', haze: '#F2F3D4'};
const deckUV = (az: number, el: number): [number, number] => { const a = (az * Math.PI) / 180, e = (el * Math.PI) / 180, y = Math.sin(e), k = Math.cos(e) / (y + 0.16); return [Math.sin(a) * k, -Math.cos(a) * k]; };
const WinterSky: React.FC<{t: number; hour: RiverHour; lift?: number; tear?: Tear; gaps?: number}> = ({t, hour, lift = 1, tear, gaps = 0}) => {
  const mat = useMemo(() => new THREE.ShaderMaterial({side: THREE.BackSide, depthWrite: false, depthTest: false,
    uniforms: {uT: {value: 0}, uD: {value: rgb('#000000')}, uM: {value: rgb('#000000')}, uL: {value: rgb('#000000')}, uB: {value: rgb('#000000')}, uH: {value: rgb('#000000')}, uW: {value: 0}, uC: {value: new THREE.Vector4(0, 0, 0, 0)}, uS: {value: new THREE.Vector2(1, 0.3)}, uG: {value: 0}},
    vertexShader: 'varying vec3 vD; void main(){ vD = (modelMatrix*vec4(position,1.)).xyz - cameraPosition; gl_Position = projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.); }',
    fragmentShader: /* glsl */`precision highp float; varying vec3 vD; uniform float uT,uW,uG; uniform vec3 uD,uM,uL,uB,uH; uniform vec4 uC; uniform vec2 uS; ${NOISE}
    float dens(vec2 u){ vec2 w=vec2(fb(u*1.05+3.1), fb(u*1.05+9.7)); return fb(vec2(u.x*1.05,u.y*1.55)+w*1.15); }
    void main(){ vec3 d=normalize(vD); float y=max(d.y,0.); vec2 u=d.xz/(y+.16)*.95 + vec2(uT*.012,0.), k=u*2.1;
      float f=dens(k), g=dens(k+vec2(-.07,.13)), lit=clamp((f-g)*4.4+.5,0.,1.);
      // rolls of cloud: flat dark undersides, paler shoulders, in rows that close up toward the horizon
      float v=clamp(.62*lit+.62*(f-.18),0.,1.);
      vec3 c=mix(uD,uM,smoothstep(.18,.32,v)); c=mix(c,uL,smoothstep(.40,.50,v)); c=mix(c,uB,smoothstep(.62,.74,v)*.9);
      float hz=1.-smoothstep(.0,.24,d.y); c=mix(c,uH,hz*.88);
      // act 4: the deck has broken: pale gaps low over the hills
      float gp=uG*smoothstep(.52,.66,f)*(1.-smoothstep(.25,.6,d.y)); c=mix(c,vec3(1.,.93,.74),gp*.8);
      // the tear: a ragged rent, longer than it is wide, with lit edges
      if(uC.z>.001){ vec2 q=u-vec2(uT*.012,0.)-uC.xy; float cs=cos(uC.w), sn=sin(uC.w); q=vec2(q.x*cs+q.y*sn,-q.x*sn+q.y*cs);
        float jag=(fb(q*3.4+2.)-.5)*.34+(vn(q*13.)-.5)*.06, prof=1.-pow(abs(q.x)/uS.x,1.7), sd=abs(q.y+.1*sin(q.x*3.)) - uS.y*uC.z*max(prof,-.6) - jag*.55*smoothstep(0.,.25,uC.z);
        float inn=1.-smoothstep(-.05,.012,sd), rimv=exp(-max(sd,0.)*7.)*uC.z, deep=smoothstep(-.02,-.3,sd);
        c=mix(c,vec3(1.,.95,.66),rimv*.78*(.55+.6*lit)); vec3 inside=mix(vec3(1.,.955,.80),vec3(.98,.965,.90),deep); c=mix(c,inside,inn); }
      gl_FragColor=vec4(c,1.); }`}), []);
  const U = mat.uniforms, S = hour === 'opening' ? mixSet(SKY.opening, SKY_OPENED, lift) : SKY[hour]; U.uT.value = t; U.uW.value = S.warm; U.uG.value = gaps;
  ([['uD', S.dark], ['uM', S.mid], ['uL', S.light], ['uB', S.bright], ['uH', S.haze]] as const).forEach(([k, c]) => U[k].value.copy(rgb(c)));
  const [a, b] = tear ? deckUV(tear.az, tear.el) : [0, 0]; U.uC.value.set(a * 0.95, b * 0.95, tear?.open ?? 0, ((tear?.rot ?? 0) * Math.PI) / 180); U.uS.value.set(tear?.len ?? 1.0, tear?.wid ?? 0.3);
  return <mesh material={mat} renderOrder={-10} frustumCulled={false}><sphereGeometry args={[150, 48, 32]} /></mesh>;
};
/** the direction (world) in which the tear lies, and a far point in it: for a shaft of light or a camera */
export const tearPoint = (tr: Tear, dist = 120): V3 => { const a = (tr.az * Math.PI) / 180, e = (tr.el * Math.PI) / 180; return [Math.sin(a) * Math.cos(e) * dist, Math.sin(e) * dist, -Math.cos(a) * Math.cos(e) * dist]; };

/** THE WHOLE PLACE. Put it in the stage's `set`. */
export const JordanRiver: React.FC<{t: number; hour: RiverHour; lift?: number; stirs?: Stir[]; flow?: 1 | -1; far?: boolean; tear?: Tear; pool?: [number, number, number, number]; skip?: (x: number, d: number) => boolean}> = ({t, hour, lift, stirs, flow, far, tear, pool, skip}) => (
  <group><WinterSky t={t} hour={hour} lift={lift} tear={tear} gaps={hour === 'warm' ? 1 : 0} /><River t={t} hour={hour} lift={lift} stirs={stirs} flow={flow} pool={pool} /><Banks t={t} far={far} skip={skip} /></group>
);

/* ------------------------------------------------------------------------------------------------ flat art held in the world */
/** ONE BROAD SOFT SHAFT of light from the tear down onto the river (svg, over the people, `screen`): it falls away downward and has
    no hard edge. Never narrower than the body it falls past and never centred on a head. */
export const LightShaft: React.FC<{cam: Cam3; tear: Tear; to: V3; halfW?: number; k: number; id?: string}> = ({cam, tear, to, halfW = 1.6, k, id = 'shaft'}) => {
  if (k <= 0.004) return null;
  const a = projectPoint(cam, tearPoint(tear)), b = projectPoint(cam, to), l = projectPoint(cam, [to[0] - halfW, to[1], to[2]]), r = projectPoint(cam, [to[0] + halfW, to[1], to[2]]), w = Math.abs(r.x - l.x) / 2, y0 = Math.min(a.y, 40);
  const P = (f: number) => `M ${a.x - 120 * f} ${y0} L ${a.x + 120 * f} ${y0} L ${b.x + w * f} ${b.y} L ${b.x - w * f} ${b.y} Z`;
  return (
    <g style={{mixBlendMode: 'screen'}} opacity={k}>
      <defs><linearGradient id={`${id}g`} gradientUnits="userSpaceOnUse" x1={a.x} y1={y0} x2={b.x} y2={b.y}><stop offset="0" stopColor="#FFF0C0" stopOpacity={0.9} /><stop offset="0.55" stopColor="#FFE7AA" stopOpacity={0.55} /><stop offset="1" stopColor="#FFE09A" stopOpacity={0.26} /></linearGradient>
        <filter id={`${id}b`} x="-60%" y="-20%" width="220%" height="140%"><feGaussianBlur stdDeviation={34} /></filter></defs>
      <path d={P(1.25)} fill={`url(#${id}g)`} filter={`url(#${id}b)`} opacity={0.75} /><path d={P(0.7)} fill={`url(#${id}g)`} filter={`url(#${id}b)`} opacity={0.6} />
    </g>
  );
};

/** A BODY STANDING IN THE RIVER. Draws the figure down to the water line `wl` (px); below it only a faint, fading, green-brown hint
    (the Jordan is opaque). The water's own edge closes round the body: a dark wet line, two broken rings in front, a little light.
    `w` = half the body's width at the water (px), `s` = px per rig unit. */
export const Wade: React.FC<{id: string; x: number; wl: number; w: number; s: number; t: number; hour?: RiverHour; stir?: number; children: React.ReactNode}> = ({id, x, wl, w, s, t, hour = 'grey', stir = 1, children}) => {
  const lift = React.useContext(Lift), W = hour === 'opening' ? mixSet(WATER.opening, WATER_OPENED, lift) : WATER[hour], n = 14, bob = (i: number) => Math.sin(t * 2.6 + i * 1.9) * 1.6 * s + Math.sin(t * 4.1 + i * 3.1) * 0.9 * s;
  const pts = Array.from({length: n + 1}).map((_, i) => { const u = (i / n) * 2 - 1; return [x + u * w * 1.9, wl + 9 * s * (1 - u * u) + bob(i)] as const; });
  const line = pts.map((p, i) => `${i ? 'L' : 'M'} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
  const arc = (k: number, a: number, b: number) => { const rx = w * k, ry = w * k * 0.17; const q = (d: number) => `${(x + Math.cos(d) * rx).toFixed(1)} ${(wl + 6 * s + Math.sin(d) * ry).toFixed(1)}`; return `M ${q(a)} A ${rx} ${ry} 0 0 1 ${q(b)}`; };
  return (
    <g>
      <defs>
        <clipPath id={`${id}up`}><path d={`M -3000 -4000 H 4000 V ${wl} L ${pts[n][0]} ${wl} ${[...pts].reverse().map((p) => `L ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ')} L -3000 ${wl} Z`} /></clipPath>
        <linearGradient id={`${id}g`} gradientUnits="userSpaceOnUse" x1={0} y1={wl} x2={0} y2={wl + 62 * s}><stop offset="0" stopColor="#fff" stopOpacity={0.2} /><stop offset="1" stopColor="#fff" stopOpacity={0} /></linearGradient>
        <mask id={`${id}m`} maskUnits="userSpaceOnUse" x={-3000} y={-4000} width={7000} height={9000}><rect x={-3000} y={wl} width={7000} height={5000} fill={`url(#${id}g)`} /></mask>
        <filter id={`${id}f`}><feColorMatrix type="matrix" values="0.18 0.16 0.08 0 0.24  0.16 0.2 0.08 0 0.23  0.08 0.12 0.1 0 0.13  0 0 0 1 0" /></filter>
      </defs>
      <g mask={`url(#${id}m)`} filter={`url(#${id}f)`} transform={`translate(${(Math.sin(t * 1.7) * 2 * s).toFixed(1)} 0)`}>{children}</g>
      <g clipPath={`url(#${id}up)`}>{children}</g>
      <path d={line} fill="none" stroke={W.deep} strokeWidth={7 * s} strokeLinecap="round" strokeLinejoin="round" opacity={0.75} clipPath={undefined} />
      {[0, 1, 2].map((i) => { const k = (t * 0.42 + i / 3) % 1, o = (1 - k) * Math.min(1, k * 5) * 0.62 * stir; return <g key={i} opacity={o}><path d={arc(1.15 + k * 1.5, 0.25 + i * 0.12, 1.35)} fill="none" stroke={W.glint} strokeWidth={(5.5 - 2.5 * k) * s} strokeLinecap="round" /><path d={arc(1.15 + k * 1.5, 1.7, 2.85 - i * 0.1)} fill="none" stroke={W.glint} strokeWidth={(5 - 2.5 * k) * s} strokeLinecap="round" /></g>; })}
    </g>
  );
};

/* ------------------------------------------------------------------------------------------------ under the surface */
/** UNDER THE WATER: dim green-brown, silt drifting with the current, the grey daylight wavering on the underside of the surface at
    the top, reed stems and the soft bed below. `children` = the still shape in the middle of it. `gold` 0..1: light from the opening. */
export const UnderRiver: React.FC<{t: number; gold?: number; children?: React.ReactNode}> = ({t, gold = 0, children}) => {
  const wave = (y0: number, a: number, sp: number, ph: number) => Array.from({length: 28}).map((_, i) => { const x = -20 + i * 41.5; return `${i ? 'L' : 'M'} ${x} ${(y0 + Math.sin(x * 0.0105 + t * sp + ph) * a + Math.sin(x * 0.027 - t * sp * 1.4 + ph * 2) * a * 0.45).toFixed(1)}`; }).join(' ');
  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="urBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={gold > 0.5 ? '#B8A860' : '#8C9F7C'} /><stop offset="0.13" stopColor="#647F59" /><stop offset="0.42" stopColor="#435C3E" /><stop offset="0.75" stopColor="#2C402C" /><stop offset="1" stopColor="#1C2D26" /></linearGradient>
        <linearGradient id="urRay" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#D8DDB6" stopOpacity={0.5} /><stop offset="1" stopColor="#D8DDB6" stopOpacity={0} /></linearGradient>
        <radialGradient id="urV" cx="0.5" cy="0.4" r="0.78"><stop offset="0.5" stopColor="#12140C" stopOpacity={0} /><stop offset="1" stopColor="#12140C" stopOpacity={0.5} /></radialGradient>
        <filter id="urB" x="-40%" y="-10%" width="180%" height="120%"><feGaussianBlur stdDeviation={22} /></filter><filter id="urB2" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation={46} /></filter>
      </defs>
      <rect width={1080} height={1920} fill="url(#urBg)" />
      {/* slow clouds of silt */}
      {Array.from({length: 7}).map((_, i) => { const x = ((hash(i, 1, 5) * 1700 + t * (26 + 14 * hash(i, 2, 5))) % 1700) - 300, y = 420 + 1300 * hash(i, 3, 5); return <ellipse key={i} cx={x} cy={y} rx={240 + 160 * hash(i, 4, 5)} ry={90 + 60 * hash(i, 5, 5)} fill={i % 2 ? '#6E7E58' : '#4A6A50'} opacity={0.26} filter="url(#urB2)" />; })}
      {/* daylight coming down through the moving surface: soft, uneven, slowly swaying */}
      {[[120, 90, 0.7], [330, 130, 1], [560, 80, 0.55], [770, 150, 0.9], [980, 90, 0.6]].map(([x, w, k], i) => { const s = Math.sin(t * 0.7 + i * 1.7) * 36; return <path key={i} d={`M ${x + s * 0.3 - w / 2} 60 L ${x + s * 0.3 + w / 2} 60 L ${x + s + w * 1.15 + 60} 1250 L ${x + s - w * 0.7 + 60} 1250 Z`} fill="url(#urRay)" opacity={k * (0.42 + 0.14 * Math.sin(t * 1.3 + i * 2.2)) * (1 + gold)} filter="url(#urB)" />; })}
      {/* the bed: soft mud, a few stones, bent reed stems at the edges */}
      <path d="M -10 1700 C 180 1650, 340 1690, 540 1672 C 760 1652, 920 1700, 1090 1664 L 1090 1930 L -10 1930 Z" fill="#30402F" /><path d="M -10 1768 C 220 1724, 420 1776, 640 1750 C 840 1728, 980 1772, 1090 1746 L 1090 1930 L -10 1930 Z" fill="#233026" />
      {[[150, 1716, 46], [236, 1738, 26], [858, 1712, 38], [930, 1730, 60]].map(([x, y, r], i) => <g key={i}><path d={`M ${x - r} ${y + r * 0.4} C ${x - r} ${y - r * 0.5}, ${x + r * 0.7} ${y - r * 0.7}, ${x + r} ${y + r * 0.4} Z`} fill="#4A5B46" /><path d={`M ${x - r * 0.6} ${y - r * 0.1} C ${x - r * 0.2} ${y - r * 0.45}, ${x + r * 0.3} ${y - r * 0.45}, ${x + r * 0.6} ${y - r * 0.15}`} fill="none" stroke="#6C8262" strokeWidth={6} strokeLinecap="round" /></g>)}
      {[[40, 1760, -1, 1150], [92, 1790, 1, 900], [1010, 1780, 1, 1060], [1056, 1750, -1, 1300]].map(([x, y, d, h], i) => { const s = 30 + Math.sin(t * 1.1 + i * 1.3) * 22; return <path key={i} d={`M ${x} ${y} C ${x + s * 0.4} ${y - h * 0.4}, ${x + s * d * 0.6} ${y - h * 0.7}, ${x + s * 1.6} ${y - h}`} fill="none" stroke={i % 2 ? '#3F5B40' : '#4F7050'} strokeWidth={17 - i * 2} strokeLinecap="round" />; })}
      {children}
      {/* the underside of the surface */}
      <path d={`${wave(74, 16, 1.5, 0)} L 1100 -20 L -20 -20 Z`} fill={gold > 0.5 ? '#F2E2A2' : '#C4C8AA'} /><path d={wave(76, 16, 1.5, 0)} fill="none" stroke="#EEF0D4" strokeWidth={9} opacity={0.85} strokeLinecap="round" /><path d={wave(118, 13, 1.9, 1.6)} fill="none" stroke="#D9DDB8" strokeWidth={7} opacity={0.42} strokeLinecap="round" strokeDasharray="190 90" /><path d={wave(158, 11, 1.7, 3.1)} fill="none" stroke="#C6CBA2" strokeWidth={5} opacity={0.28} strokeLinecap="round" strokeDasharray="130 150" />
      {/* silt in front */}
      {Array.from({length: 70}).map((_, i) => { const z = 0.4 + 0.9 * hash(i, 11, 5), x = ((hash(i, 12, 5) * 1200 + t * (34 + 40 * z)) % 1200) - 60, y = 190 + ((hash(i, 13, 5) * 1600 + t * 9 * z + Math.sin(t * 1.2 + i) * 9) % 1600); return <circle key={i} cx={x} cy={y} r={2.2 + 3.2 * z * hash(i, 14, 5)} fill={i % 3 ? '#B9B482' : '#D6D3A6'} opacity={0.22 + 0.4 * hash(i, 15, 5)} />; })}
      <rect width={1080} height={1920} fill="url(#urV)" />
    </svg>
  );
};
