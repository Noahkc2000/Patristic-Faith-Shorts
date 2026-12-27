/* THE GARDEN of "sin" (docs/sin/cards.md, ERA before_abraham: the look is OUR CHOICE). A stylized toon 3D set with 2D people.
   No fence, gate, tool, building, cloth, paving, lawn or New World plant. The fruit is ONE dark round unnamed fruit, never an apple.

   ONE WORLD FOR EVERY SHOT, in metres, y = 0 the ground. Most cameras stand at +z and look toward -z.
     TREE   [0, 0, 0]        THE ONE TREE, apart in a clearing 6 m round. Its low branch reaches to BRANCH_TIP; the fruit of the
                             opening hangs at FRUIT. Eve stands at EVE_AT_TREE to reach it.
     RAYS   [8.5, 0, -3]     where the broad gold rays stand when the day begins (God is near: never a figure, never a ring)
     FORK   [3.5, 0, 9]      the wide trodden path splits: the left way to the one tree, the right way into the rays
     MEADOW [6, 0, 6]        open tall grass, a clear view of the rays
     HIDE   [-7, 0, -1]      two trunks and the fig bush between them (Genesis 3:8)
     CUT    [-4.5, 0, 5]     the green trunk with the pale cut, and the cut branch on the ground beside it

   HOW A SHOT IS BUILT (copy this):
     const look = gardenLook('morning');                                  // or mixLook(a, b, k) while the light changes
     const cam = frameExact(0, [x, 1.4, z], H, faceY, yaw, elev, fov, screenX) as Cam3;
     const people: SinP3[] = [{id: 'eve', pos: EVE_AT_TREE, draw: (p) => <Eve {...p} t={t} seed={12} />}];
     return <SinStage t={t} cam={cam} look={look} seed="s4" people={people}
              ground={<><Rays .../><GroundShadow .../></>}                // 2D art ON the ground, UNDER the people
              over={<LeafCover top={collarY(place(cam, EVE_AT_TREE), EVE_BODY.heightK)} .../>} />;   // 2D art OVER the people
   2D people are painted OVER the 3D set: a 3D bush in front of a person does NOT hide him. What hides a body is a 2D cover
   (LeafCover, GrassCover, FigBushCover) in `over`, its solid edge placed from the rig's own collarbone (SinCast collarY).
   The stage makes ONE light plan and wraps every person in <Lit>: never give a figure `light` / `rim` by hand. */
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import * as THREE from 'three';
import {mergeGeometries, mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {Over, Wrap} from '../joseph/JosephScenes';
import {Char3, Stylized3DEnvironment, V3} from '../engine/Stylized3DEnvironment';
import {PAINTED_PRESETS, PaintedMat, PaintedPreset, PaintedWorld, paintedRig} from '../engine/PaintedLight';
import {LampstandStyle} from '../engine/Lampstand';
import {type LightKind} from '../engine/light/LightPlan';
import {at3, charKey3, lightPlan3} from '../engine/light/LightPlan3';
import {Lit} from '../engine/light/LightKit';
import type {Cam3} from '../engine/camera/Lens';
import {projectPoint} from '../engine/camera/Lens';
import {C, clamp01, fbm, hash, mix, sstep} from '../trinity/TrinityNature';
import {FigLeaf} from '../figtree/FigProps';

export const INK = '#1B1611';
export const c01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** smooth 0..1 (never linear motion for a living thing) */
export const ease = (x: number) => { const k = c01(x); return k * k * k * (k * (k * 6 - 15) + 10); };
export const mixCam = (a: Cam3, b: Cam3, k: number): Cam3 => ({pos: [0, 1, 2].map((i) => lerp(a.pos[i], b.pos[i], k)) as V3, target: [0, 1, 2].map((i) => lerp(a.target[i], b.target[i], k)) as V3, fov: lerp(a.fov, b.fov, k)});
/** where a world point is in the picture (px), how many px a metre is there, and the `scale` a rig takes there */
export const place = (cam: Cam3, p: V3) => { const a = projectPoint(cam, p), b = projectPoint(cam, [p[0], p[1] + 1, p[2]]), ppm = Math.abs(a.y - b.y); return {x: a.x, y: a.y, ppm, scale: ppm / 400, depth: a.depth}; };
const hexMix = (a: string, b: string, k: number) => { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16), c = (s: number) => Math.round((A >> s & 255) * (1 - k) + (B >> s & 255) * k); return `#${(c(16) << 16 | c(8) << 8 | c(0)).toString(16).padStart(6, '0')}`; };
const h1 = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/* ------------------------------------------------------------------------------------------------ the map */
export const TREE: V3 = [0, 0, 0], RAYS_HOME: V3 = [8.5, 0, -3], FORK: V3 = [3.5, 0, 9], MEADOW: V3 = [6, 0, 6], HIDE: V3 = [-7, 0, -1], CUT: V3 = [-4.5, 0, 5];
/** the end of the one tree's low branch, and the fruit that hangs from it (the fruit of frame 0 and of shot 15) */
export const BRANCH_TIP: V3 = [0.64, 1.885, 1.22], FRUIT: V3 = [0.61, 1.735, 1.22];
/** two points further back on the same branch (the 2D spray of leaves lies along them) */
export const BRANCH_MID: V3 = [0.45, 1.935, 0.9], BRANCH_BACK: V3 = [0.2, 1.8, 0.46];
/** where Eve stands to reach it, face to the camera at +z */
export const EVE_AT_TREE: V3 = [1.15, 0, 1.3];
/** the fruit: about 6 cm in the cards, drawn to the rig's big HAND (it fills a cupped palm): 0.15 m = 60 rig units */
export const FRUIT_D = 0.15;

/* ------------------------------------------------------------------------------------------------ the light states */
export type SinLight = 'dawn' | 'morning' | 'grey' | 'evening';
export type GardenLook = {
  preset: PaintedPreset; kind: LightKind;
  /** 3D: grass, trodden path, crowns of the garden trees, the ONE tree's crown (always the darkest), bark, the outline of crowns */
  grass: string; path: string; leaf: string; oneLeaf: string; bark: string; ink: string;
  /** the painted sky: top, middle, horizon; the broad wash where the light stands, and its strength */
  sky: [string, string, string]; glow: string; glowK: number;
  /** 2D covers: leaves (dark, middle, light) and their lit rim; grass blades (dark, middle, light) */
  cover: [string, string, string]; rim: string; blade: [string, string, string];
  /** the rays */
  ray: string;
};
const G = PAINTED_PRESETS.golden;
const LOOKS: Record<SinLight, GardenLook> = {
  /** frame 0 and the last second: gold dawn, the light low and warm from the right and in front */
  dawn: {kind: 'lowSun', preset: {...G, keyDir: [0.6, 0.5, 0.62], keyColor: '#FFD592', keyI: 3.0, hemiSky: '#D8D4A8', hemiGround: '#5E6434', litTint: [1.2, 1.08, 0.74], shadowTint: [0.7, 0.9, 0.84], shadowVal: 0.5,
      termTint: [1.35, 1.0, 0.6], termAmt: 0.45, rim: 0.4, fog: ['#C4AE5E', '#DEC678', '#F0DA96'], fogNear: 7, fogFar: 58, fogAmt: 0.88, clouds: 0, gobo: 0, sky: 'golden', bg: '#EBD088'},
    grass: '#94A63E', path: '#C2B466', leaf: '#789A38', oneLeaf: '#27452A', bark: '#6E5A44', ink: '#22331C', sky: ['#CFA548', '#E4C470', '#F4DE9C'], glow: '#FFF2C0', glowK: 0.85,
    cover: ['#17301C', '#24462A', '#3C6430'], rim: '#E6CC62', blade: ['#3E5A26', '#5E7E32', '#9AA848'], ray: '#FFF1C0'},
  /** beats 4 to 10: full gold morning, the light higher */
  morning: {kind: 'sun', preset: {...G, keyDir: [0.42, 0.78, 0.46], keyColor: '#FFE9B8', keyI: 3.2, hemiSky: '#D4DCC0', hemiGround: '#687038', litTint: [1.14, 1.08, 0.82], shadowTint: [0.72, 0.9, 0.9], shadowVal: 0.56,
      termTint: [1.28, 1.0, 0.66], termAmt: 0.38, rim: 0.3, fog: ['#CFD096', '#E0DFAC', '#F0ECC2'], fogNear: 10, fogFar: 72, fogAmt: 0.84, clouds: 0, gobo: 0, sky: 'day', bg: '#EFEAC0'},
    grass: '#86A042', path: '#BDB670', leaf: '#5E843A', oneLeaf: '#28482C', bark: '#72604A', ink: '#243620', sky: ['#D5E0C4', '#ECE6B8', '#FAF0CA'], glow: '#FFF8D8', glowK: 0.8,
    cover: ['#1B3620', '#2A4E2C', '#467036'], rim: '#DCCB70', blade: ['#46642A', '#688A36', '#A6B450'], ray: '#FFEAAA'},
  /** after the eating: a grey garden on pale ground; the light LOW and BEHIND the two (they have turned from it) */
  grey: {kind: 'lowSun', preset: {...G, keyDir: [0.08, 0.27, -0.96], keyColor: '#E6E4DA', keyI: 2.7, hemiSky: '#B4B8B4', hemiGround: '#6E706A', litTint: [0.98, 0.99, 0.97], shadowTint: [0.78, 0.82, 0.9], shadowVal: 0.58,
      termTint: [1.02, 1.0, 0.96], termAmt: 0.1, rim: 0.2, fog: ['#A4A8A2', '#B6B8B0', '#C8C8C0'], fogNear: 9, fogFar: 64, fogAmt: 0.86, clouds: 0, gobo: 0, sky: 'overcast', bg: '#C4C4BC'},
    grass: '#A2A698', path: '#B8B8AA', leaf: '#6C786A', oneLeaf: '#38443C', bark: '#6A6660', ink: '#2A302C', sky: ['#A6ACAA', '#BCBEB8', '#D2D0C4'], glow: '#ECE8D4', glowK: 0.45,
    cover: ['#232C28', '#333E38', '#4E5A52'], rim: '#9CA094', blade: ['#4E5850', '#6E7868', '#969C88'], ray: '#F3E8C2'},
  /** the cool of the day (Genesis 3:8): a blue evening. What the warm rays reach warms: gardenLook('evening', {warm}) */
  evening: {kind: 'dusk', preset: {...G, keyDir: [0.3, 0.4, -0.82], keyColor: '#9DB6E0', keyI: 2.1, hemiSky: '#5A78A8', hemiGround: '#2A3A4A', litTint: [0.7, 0.86, 1.12], shadowTint: [0.6, 0.74, 1.05], shadowVal: 0.6,
      termTint: [0.9, 0.96, 1.1], termAmt: 0.15, rim: 0.25, fog: ['#3A5670', '#4C6A88', '#6A88A2'], fogNear: 8, fogFar: 60, fogAmt: 0.88, clouds: 0, gobo: 0, sky: 'blueHour', bg: '#5A7896'},
    grass: '#58788A', path: '#7A94A0', leaf: '#3E5C6C', oneLeaf: '#22364A', bark: '#4A5460', ink: '#16222E', sky: ['#2C4466', '#48688C', '#7E9AB0'], glow: '#C6D2D8', glowK: 0.3,
    cover: ['#12202E', '#1C3044', '#2C465A'], rim: '#7E9AB2', blade: ['#24405A', '#3A5C74', '#5E8296'], ray: '#FFD99A'},
};
/** what the warm rays do to the evening where they reach (the last act) */
const EVENING_WARM: Partial<GardenLook> = {grass: '#8E8A56', path: '#A89E70', leaf: '#62703E', bark: '#6A5A46', cover: ['#22301E', '#34482A', '#566636'], rim: '#E0C070', blade: ['#4A5A2C', '#6E7A38', '#A8A454'], glow: '#FFE2A8', glowK: 0.7};
const mixAny = (a: unknown, b: unknown, k: number): unknown => typeof a === 'number' && typeof b === 'number' ? lerp(a, b, k) : typeof a === 'string' && typeof b === 'string' && a[0] === '#' && b[0] === '#' ? hexMix(a, b, k)
  : Array.isArray(a) && Array.isArray(b) ? a.map((v, i) => mixAny(v, b[i], k)) : a && b && typeof a === 'object' && typeof b === 'object' ? Object.fromEntries(Object.keys(a as object).map((n) => [n, (b as Record<string, unknown>)[n] === undefined ? (a as Record<string, unknown>)[n] : mixAny((a as Record<string, unknown>)[n], (b as Record<string, unknown>)[n], k)])) : k < 0.5 ? a : b;
/** two looks mixed (the gold draining to grey in shots 18 and 25; the evening warming). Skin is never touched by this. */
export const mixLook = (a: GardenLook, b: GardenLook, k: number): GardenLook => (k <= 0 ? a : k >= 1 ? b : mixAny(a, b, k) as GardenLook);
/** the look of a light state. `warm` 0..1: the evening where the rays have reached. `key`: another direction TO the light (a shot
    from behind the two, who face the rays, passes a key with z < 0). */
export const gardenLook = (light: SinLight, o: {warm?: number; key?: V3} = {}): GardenLook => {
  let l = LOOKS[light];
  if (light === 'evening' && o.warm) l = mixLook(l, {...l, ...EVENING_WARM} as GardenLook, c01(o.warm));
  return o.key ? {...l, preset: {...l.preset, keyDir: o.key}} : l;
};

/* ------------------------------------------------------------------------------------------------ the land */
const seg = (px: number, pz: number, ax: number, az: number, bx: number, bz: number) => { const dx = bx - ax, dz = bz - az, u = c01(((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz)); return Math.hypot(px - ax - dx * u, pz - az - dz * u); };
const bez = (a: [number, number], c: [number, number], b: [number, number], n = 8) => Array.from({length: n + 1}, (_, i) => { const u = i / n, v = 1 - u; return [v * v * a[0] + 2 * u * v * c[0] + u * u * b[0], v * v * a[1] + 2 * u * v * c[1] + u * u * b[1]] as [number, number]; });
/** the trodden path: one wide way up to the fork, then two, both open (no stone, no paving: pressed grass) */
const PATHS: [number, number][][] = [bez([2.6, 26], [4.2, 16], [FORK[0], FORK[2]]), bez([FORK[0], FORK[2]], [2.4, 5.2], [0.9, 2.3]), bez([FORK[0], FORK[2]], [5.4, 4.4], [8.2, -1.6])];
/** metres from the middle of the nearest path */
export const pathDist = (x: number, z: number) => { let d = 99; for (const p of PATHS) for (let i = 0; i < p.length - 1; i++) d = Math.min(d, seg(x, z, p[i][0], p[i][1], p[i + 1][0], p[i + 1][1])); return d; };
const flatK = (x: number, z: number) => sstep(0, 7, Math.max(Math.abs(x) - 13, z - 20, -7 - z, 0));
/** the ground's height: level where people act, rolling beyond, rising to low hills at the rim */
export const groundH = (x: number, z: number) => { const k = flatK(x, z), r = Math.hypot(x, z); return k * ((fbm(x * 0.07, z * 0.07, 5, 3) - 0.5) * 1.5 + 4.5 * sstep(24, 46, r)); };
const landGeo = (x: [number, number], z: [number, number], res: number) => {
  const nx = Math.round((x[1] - x[0]) / res), nz = Math.round((z[1] - z[0]) / res), g = new THREE.PlaneGeometry(x[1] - x[0], z[1] - z[0], nx, nz);
  g.rotateX(-Math.PI / 2); g.translate((x[0] + x[1]) / 2, 0, (z[0] + z[1]) / 2);
  const p = g.attributes.position, cols = new Float32Array(p.count * 3), pa = C('#FFF6D2'), dk = C('#6E7A5A'), base = C('#FFFFFF');
  for (let i = 0; i < p.count; i++) {
    const px = p.getX(i), pz = p.getZ(i); p.setY(i, groundH(px, pz));
    const n = fbm(px * 0.35, pz * 0.35, 11, 3), f = fbm(px * 1.9, pz * 1.9, 12, 2), pk = 1 - sstep(0.55, 1.25, pathDist(px, pz) + (f - 0.5) * 0.5);
    // variety in the grass, the pressed path paler and warmer, the ground under the one tree a little darker (its own shade)
    let c = base.clone().multiplyScalar(0.8 + 0.32 * n + 0.1 * (f - 0.5));
    c = mix(c, pa, pk * 0.8); c = mix(c, dk, (1 - sstep(1.2, 3.0, Math.hypot(px, pz))) * 0.5);
    cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(cols, 3)); g.computeVertexNormals(); return g;
};
const Land: React.FC<{color: string}> = ({color}) => {
  const near = useMemo(() => landGeo([-22, 22], [-16, 28], 0.2), []), far = useMemo(() => landGeo([-70, 70], [-70, 40], 1.0), []);
  return <group><mesh geometry={far} position={[0, -0.03, 0]} receiveShadow><PaintedMat color={color} premuted vertexColors tex="grass" texMetres={7} texAmt={0.6} groundAO={0} /></mesh>
    <mesh geometry={near} receiveShadow><PaintedMat color={color} premuted vertexColors tex="grass" texMetres={2.4} texAmt={0.9} groundAO={0} /></mesh></group>;
};

/* ------------------------------------------------------------------------------------------------ trees */
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const setCol = (g: THREE.BufferGeometry, f: (x: number, y: number, z: number) => number) => {
  const p = g.attributes.position, a = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const v = f(p.getX(i), p.getY(i), p.getZ(i)); a[i * 3] = v; a[i * 3 + 1] = v; a[i * 3 + 2] = v; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
};
const clean = (g: THREE.BufferGeometry) => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'color'].includes(k)) n.deleteAttribute(k); if (!n.attributes.normal) n.computeVertexNormals(); return n; };
const merge = (gs: THREE.BufferGeometry[]) => mergeGeometries(gs.map(clean), false) ?? new THREE.BufferGeometry();
const limb = (pts: THREE.Vector3[], r0: number, r1: number, segs = 10, sides = 7, seed = 1) => {
  const cv = new THREE.CatmullRomCurve3(pts), g = new THREE.TubeGeometry(cv, segs, 1, sides, false), p = g.attributes.position;
  for (let i = 0; i <= segs; i++) { const P = cv.getPointAt(i / segs), u = i / segs, r = (r0 + (r1 - r0) * u) * (1 + 0.5 * Math.pow(1 - u, 6)); for (let j = 0; j <= sides; j++) { const q = i * (sides + 1) + j, k = 1 + 0.16 * (fbm(j * 1.7 + seed, u * 4, seed, 2) - 0.5); p.setXYZ(q, P.x + (p.getX(q) - P.x) * r * k, P.y + (p.getY(q) - P.y) * r * k, P.z + (p.getZ(q) - P.z) * r * k); } }
  g.computeVertexNormals(); return setCol(g, (x, y, z) => 0.78 + 0.34 * fbm(x * 7 + seed, y * 2 + z * 7, seed + 3, 2));
};
type TreeSpec = {trunkH: number; trunkR: number; lean: number; env: [number, number, number]; envY: number; clusters: number; clusterR: number};
/** three round-crowned kinds of no named species, and the one tree (a single trunk, a full round dark crown) */
const SPEC: Record<'round' | 'broad' | 'tall' | 'one', TreeSpec> = {
  round: {trunkH: 1.7, trunkR: 0.17, lean: 0.12, env: [1.9, 1.5, 1.8], envY: 3.1, clusters: 15, clusterR: 0.78},
  broad: {trunkH: 1.5, trunkR: 0.22, lean: 0.2, env: [2.7, 1.5, 2.4], envY: 2.9, clusters: 18, clusterR: 0.86},
  tall: {trunkH: 2.6, trunkR: 0.2, lean: 0.08, env: [1.8, 2.3, 1.8], envY: 4.6, clusters: 17, clusterR: 0.84},
  one: {trunkH: 2.2, trunkR: 0.26, lean: 0.05, env: [2.5, 1.9, 2.4], envY: 4.05, clusters: 22, clusterR: 0.95},
};
const treeGeo = (kind: keyof typeof SPEC, seed: number) => {
  const S = SPEC[kind], R = (k: number) => hash(seed * 7.13 + k * 1.91, k * 3.07, seed), wood: THREE.BufferGeometry[] = [], leaves: THREE.BufferGeometry[] = [];
  const [ex, ey, ez] = S.env, ctr = V(0, S.envY, 0), a0 = R(1) * 6.28, top = V(Math.cos(a0) * S.lean * S.trunkH, S.trunkH, Math.sin(a0) * S.lean * S.trunkH);
  wood.push(limb([V(0, -0.1, 0), top.clone().multiplyScalar(0.5).add(V((R(2) - 0.5) * 0.14, 0, (R(3) - 0.5) * 0.14)), top, top.clone().lerp(ctr, 0.6)], S.trunkR, S.trunkR * 0.45, 12, 8, seed));
  const cl: {c: THREE.Vector3; r: number}[] = [];
  for (let i = 0; i < S.clusters; i++) {
    const u = (i + 0.5) / S.clusters, phi = Math.acos(1 - 2 * (0.04 + 0.86 * u)), th = i * 2.39996 + R(60 + i) * 0.6, shell = 0.5 + R(70 + i) * 0.2;
    const c = V(Math.sin(phi) * Math.cos(th) * ex * shell, Math.cos(phi) * ey * shell, Math.sin(phi) * Math.sin(th) * ez * shell).add(ctr);
    cl.push({c, r: S.clusterR * (0.8 + R(80 + i) * 0.4)});
    if (c.y < S.envY) wood.push(limb([top, top.clone().lerp(c, 0.5).add(V(0, 0.12, 0)), c], S.trunkR * 0.3, 0.02, 5, 5, seed + i));
  }
  const envN = (x: number, y: number, z: number) => V(x / (ex * ex), (y - ctr.y) / (ey * ey), z / (ez * ez)).normalize(), envD = (x: number, y: number, z: number) => Math.sqrt((x / ex) ** 2 + ((y - ctr.y) / ey) ** 2 + (z / ez) ** 2);
  cl.forEach(({c, r}, k) => {
    const g0 = new THREE.IcosahedronGeometry(r, 3); g0.deleteAttribute('normal'); g0.deleteAttribute('uv');
    const g = mergeVertices(g0), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)); v.multiplyScalar(1 + (fbm(v.x * 3.4 + k, v.y * 3.4 + v.z * 2.6, seed + k, 3) - 0.5) * 0.36); if (v.y < 0) v.y *= 0.72; p.setXYZ(i, v.x + c.x, v.y + c.y, v.z + c.z); }
    g.computeVertexNormals();
    const n = g.attributes.normal;
    // the crown shades as ONE soft mass: most of every normal comes from the whole crown's envelope
    for (let i = 0; i < p.count; i++) { const e = envN(p.getX(i), p.getY(i), p.getZ(i)), o = V(n.getX(i), n.getY(i), n.getZ(i)).multiplyScalar(0.14).add(e.multiplyScalar(0.86)).normalize(); n.setXYZ(i, o.x, o.y, o.z); }
    const tint = (R(90 + k) - 0.5) * 0.14;
    leaves.push(setCol(g, (x, y, z) => { const d = envD(x, y, z), up = clamp01((y - ctr.y) / ey * 0.5 + 0.5); return 0.6 + 0.3 * sstep(0.4, 1.0, d) + 0.2 * up + (fbm(x * 2.8 + seed, y * 2.8 + z * 2, seed + 11, 2) - 0.5) * 0.2 + tint; }));
  });
  const sk0 = new THREE.IcosahedronGeometry(1, 4); sk0.deleteAttribute('normal'); sk0.deleteAttribute('uv');
  const skin = mergeVertices(sk0), sp = skin.attributes.position;
  for (let i = 0; i < sp.count; i++) { const d = V(sp.getX(i), sp.getY(i), sp.getZ(i)).normalize(); let far = 0.05; for (const {c, r} of cl) { const o = c.clone().sub(ctr), b = o.dot(d), q = b * b - (o.lengthSq() - r * r * 0.9); if (q > 0) far = Math.max(far, b + Math.sqrt(q)); } far += 0.045; sp.setXYZ(i, ctr.x + d.x * far, ctr.y + d.y * far, ctr.z + d.z * far); }
  skin.computeVertexNormals();
  return {wood: merge(wood), leaf: merge(leaves), hull: skin, top};
};
const hullMats: Record<string, THREE.MeshBasicMaterial> = {};
const hullMat = (c: string) => hullMats[c] ?? (hullMats[c] = new THREE.MeshBasicMaterial({color: c, side: THREE.BackSide}));
/** A GARDEN TREE: one trunk, a round crown that shades as one soft mass, one soft dark outline. `kind` 'round' | 'broad' | 'tall'.
    `leaf` overrides the look's crown colour (the green trunk of the cut branch stays green in the grey garden). */
export const GardenTree: React.FC<{pos: V3; kind?: 'round' | 'broad' | 'tall' | 'one'; seed: number; s?: number; rotY?: number; t: number; look: GardenLook; leaf?: string; bark?: string}> = ({pos, kind = 'round', seed, s = 1, rotY = 0, t, look, leaf, bark}) => {
  const g = useMemo(() => treeGeo(kind, seed), [kind, seed]), sway = Math.sin(t * 0.8 + seed * 1.3) * 0.011 + Math.sin(t * 2.1 + seed * 2.1) * 0.004;
  return (
    <group position={pos} scale={s} rotation={[0, rotY, 0]}>
      <mesh geometry={g.wood} castShadow receiveShadow><PaintedMat color={bark ?? look.bark} premuted vertexColors tex="wood" texMetres={1.2} texAmt={0.7} groundAO={0.4} aoHeight={0.5} /></mesh>
      <group rotation={[sway * 0.5, 0, sway]}>
        <mesh geometry={g.leaf} castShadow><PaintedMat color={leaf ?? (kind === 'one' ? look.oneLeaf : look.leaf)} premuted vertexColors groundAO={0} rim={0.25} /></mesh>
        <mesh geometry={g.hull} material={hullMat(look.ink)} />
      </group>
    </group>
  );
};
/** THE ONE TREE at TREE: darker than every other, its fruit dark and round among the leaves, ONE low branch reaching to
    BRANCH_TIP (the leaves and the fruit at its end are 2D art: <FruitBranch>). Nothing guards it. */
export const OneTree: React.FC<{t: number; look: GardenLook; fruit?: boolean}> = ({t, look, fruit = true}) => {
  const g = useMemo(() => {
    const b = limb([V(0.05, 1.45, 0.08), V(0.11, 1.66, 0.25), V(...BRANCH_BACK)], 0.066, 0.042, 8, 7, 31);
    // every fruit HANGS from the crown on its own stem (fresh eyes, 2026-12-27: without stems they read as balls floating in the air)
    const fr: THREE.BufferGeometry[] = [], st: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 16; i++) {
      const a = i * 2.39996, r = 1.1 + 0.95 * hash(i, 1, 7), y = 2.72 + 0.5 * hash(i, 2, 7) + 0.9 * (1 - r / 2.05), x = Math.cos(a) * r, z = Math.sin(a) * r * 0.95, len = 0.62;
      const s = new THREE.IcosahedronGeometry(FRUIT_D * 0.5, 2); s.translate(x, y, z); fr.push(s);
      const stem = new THREE.CylinderGeometry(0.011, 0.014, len, 5); stem.translate(x, y + FRUIT_D * 0.45 + len / 2, z); st.push(stem);
    }
    return {branch: b, fruit: merge(fr), stems: merge(st)};
  }, []);
  return (
    <group position={TREE}>
      <GardenTree pos={[0, 0, 0]} kind="one" seed={5} t={t} look={look} />
      <mesh geometry={g.branch} castShadow><PaintedMat color={look.bark} premuted vertexColors tex="wood" texMetres={0.9} texAmt={0.7} groundAO={0} /></mesh>
      {fruit && <mesh geometry={g.fruit}><PaintedMat color="#2A1830" premuted groundAO={0} rim={0.5} /></mesh>}
      {fruit && <mesh geometry={g.stems}><PaintedMat color="#3A2A1A" premuted groundAO={0} /></mesh>}
    </group>
  );
};
/** where the garden's other trees stand: a wide ring, with the clearing of the one tree, the paths and the meadow left open */
const RING: {pos: V3; kind: 'round' | 'broad' | 'tall'; seed: number; s: number; rot: number}[] = (() => {
  const out: {pos: V3; kind: 'round' | 'broad' | 'tall'; seed: number; s: number; rot: number}[] = [];
  for (let i = 0; i < 150 && out.length < 46; i++) {
    const a = hash(i, 1, 21) * 6.283, r = 8 + 34 * Math.pow(hash(i, 2, 21), 0.8), x = Math.cos(a) * r * 1.05, z = Math.sin(a) * r * 0.95 - 4;
    if (Math.hypot(x, z) < 7.5 || pathDist(x, z) < 3.2 || (Math.abs(x - 4.5) < 5 && z > 1.5 && z < 22) || Math.hypot(x - HIDE[0], z - HIDE[2]) < 3.4 || Math.hypot(x - CUT[0], z - CUT[2]) < 3.5 || z > 15) continue;
    if (out.some((q) => Math.hypot(q.pos[0] - x, q.pos[2] - z) < 4.2)) continue;
    out.push({pos: [x, groundH(x, z) - 0.05, z], kind: (['round', 'broad', 'tall'] as const)[Math.floor(hash(i, 3, 21) * 3)], seed: 40 + (i % 6), s: 0.9 + 0.55 * hash(i, 4, 21), rot: hash(i, 5, 21) * 6.283});
  }
  return out;
})();
/** the two trunks the two hide between, and where the fig bush is (the 3D bush is the far view; the body is hidden by <FigBushCover>) */
export const HIDE_TRUNKS: V3[] = [[HIDE[0] - 1.15, 0, HIDE[2] - 0.7], [HIDE[0] + 1.2, 0, HIDE[2] - 0.9]];

/* ------------------------------------------------------------------------------------------------ grass, flowers, the fig bush (3D, far view) */
const ribbon = (a: THREE.Vector3, c: THREE.Vector3, b: THREE.Vector3, w: number, segs = 3) => {
  const cv = new THREE.QuadraticBezierCurve3(a, c, b), pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= segs; i++) { const u = i / segs, P = cv.getPoint(u), k = w * 0.5 * Math.max(0.05, 1 - u * 0.95); pos.push(P.x - k, P.y, P.z, P.x + k, P.y, P.z); if (i < segs) { const q = i * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
};
const grassGeo = (n: number, seed: number, x: [number, number], z: [number, number], hMin: number, hMax: number) => {
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < n; i++) {
    const px = lerp(x[0], x[1], hash(i, 1, seed)), pz = lerp(z[0], z[1], hash(i, 2, seed)); if (pathDist(px, pz) < 0.95 || Math.hypot(px, pz) < 0.6) continue;
    const y = groundH(px, pz) - 0.02, hh = lerp(hMin, hMax, Math.pow(hash(i, 3, seed), 1.4)), tone = 0.62 + 0.5 * hash(i, 4, seed);
    for (let b = 0; b < 5; b++) { const a = (b / 4 - 0.5) * 1.5 + (hash(i, 5 + b, seed) - 0.5) * 0.4, L = hh * (0.6 + 0.5 * hash(i, 10 + b, seed)); const g = ribbon(V(px, y, pz), V(px + Math.sin(a) * L * 0.25, y + L * 0.7, pz), V(px + Math.sin(a) * L * 0.75, y + L * Math.cos(a * 0.6), pz + 0.02), 0.05); parts.push(setCol(g, (_x, yy) => tone * (0.7 + 0.45 * clamp01((yy - y) / L)))); }
  }
  return merge(parts);
};
const flowerGeo = (n: number, seed: number) => {
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < n; i++) {
    const px = lerp(-15, 16, hash(i, 1, seed)), pz = lerp(-8, 20, hash(i, 2, seed)); if (pathDist(px, pz) < 1.1) continue;
    const y = groundH(px, pz), h = 0.16 + 0.2 * hash(i, 3, seed), g = new THREE.IcosahedronGeometry(0.035 + 0.025 * hash(i, 4, seed), 1); g.scale(1, 0.55, 1); g.translate(px, y + h, pz); parts.push(setCol(g, () => 1));
  }
  return merge(parts);
};
/** the fig (Genesis 3:7): a low wide bush of big bright leaves, chest high. 3D, for the far and wide views. */
const figGeo = (seed: number) => {
  const parts: THREE.BufferGeometry[] = [], wood: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 12; i++) { const a = i * 2.39996, r = 0.25 + 0.75 * hash(i, 1, seed), c = V(Math.cos(a) * r * 1.25, 0.55 + 0.6 * hash(i, 2, seed), Math.sin(a) * r * 0.7);
    const g0 = new THREE.IcosahedronGeometry(0.42 + 0.18 * hash(i, 3, seed), 2); g0.deleteAttribute('normal'); g0.deleteAttribute('uv'); const g = mergeVertices(g0), p = g.attributes.position;
    for (let j = 0; j < p.count; j++) { const v = V(p.getX(j), p.getY(j), p.getZ(j)); v.multiplyScalar(1 + (fbm(v.x * 5 + i, v.y * 5 + v.z * 4, seed + i, 2) - 0.5) * 0.5); p.setXYZ(j, v.x + c.x, v.y + c.y, v.z + c.z); }
    g.computeVertexNormals(); parts.push(setCol(g, (_x, y) => 0.7 + 0.35 * clamp01(y / 1.3) + (hash(i, 4, seed) - 0.5) * 0.16)); wood.push(limb([V(0, -0.05, 0), c.clone().multiplyScalar(0.5).add(V(0, 0.1, 0)), c], 0.05, 0.015, 5, 5, seed + i)); }
  return {leaf: merge(parts), wood: merge(wood)};
};
export const FigBush3D: React.FC<{pos: V3; seed?: number; s?: number; look: GardenLook}> = ({pos, seed = 3, s = 1, look}) => {
  const g = useMemo(() => figGeo(seed), [seed]);
  return <group position={pos} scale={s}><mesh geometry={g.wood}><PaintedMat color={look.bark} premuted vertexColors groundAO={0} /></mesh><mesh geometry={g.leaf} castShadow><PaintedMat color={hexMix(look.leaf, '#7CA83C', 0.35)} premuted vertexColors groundAO={0.3} aoHeight={0.5} rim={0.3} /></mesh></group>;
};

/** THE WHOLE GARDEN (put it in the stage's `set`; SinStage does when no set is given). `clear`: leave out ring trees nearer than
    this many metres to a point [x, z, r] (a tree that would stand behind a face). */
export const Garden: React.FC<{t: number; look: GardenLook; oneTree?: boolean; fruit?: boolean; clear?: [number, number, number][]}> = ({t, look, oneTree = true, fruit = true, clear = []}) => {
  const grass = useMemo(() => grassGeo(2600, 3, [-16, 17], [-10, 22], 0.35, 0.95), []), far = useMemo(() => grassGeo(1500, 4, [-40, 40], [-36, -9], 0.5, 1.2), []), fl = useMemo(() => flowerGeo(420, 6), []), fl2 = useMemo(() => flowerGeo(260, 9), []);
  const lean = Math.sin(t * 0.9) * 0.02 + Math.sin(t * 2.2 + 1) * 0.008;
  return (
    <group>
      <Land color={look.grass} />
      <group rotation={[0, 0, lean]}>
        <mesh geometry={grass}><PaintedMat color={hexMix(look.grass, look.blade[1], 0.5)} premuted vertexColors side={THREE.DoubleSide} groundAO={0.4} aoHeight={0.35} rim={0} /></mesh>
        <mesh geometry={far}><PaintedMat color={hexMix(look.grass, look.blade[1], 0.5)} premuted vertexColors side={THREE.DoubleSide} groundAO={0.4} aoHeight={0.35} rim={0} /></mesh>
      </group>
      {/* low flowers: two quiet colours, small (no tulip, no sunflower) */}
      <mesh geometry={fl}><PaintedMat color={hexMix('#F2EFD8', look.grass, 0.25)} premuted vertexColors groundAO={0} rim={0} /></mesh>
      <mesh geometry={fl2}><PaintedMat color={hexMix('#E2C25A', look.grass, 0.3)} premuted vertexColors groundAO={0} rim={0} /></mesh>
      {oneTree && <OneTree t={t} look={look} fruit={fruit} />}
      {RING.filter((q) => !clear.some(([x, z, r]) => Math.hypot(q.pos[0] - x, q.pos[2] - z) < r)).map((q, i) => <GardenTree key={i} pos={q.pos} kind={q.kind} seed={q.seed} s={q.s} rotY={q.rot} t={t} look={look} />)}
      {/* the hiding place: two trunks, the fig between them */}
      <GardenTree pos={HIDE_TRUNKS[0]} kind="tall" seed={61} s={1.1} t={t} look={look} /><GardenTree pos={HIDE_TRUNKS[1]} kind="round" seed={62} s={1.25} rotY={2} t={t} look={look} />
      <FigBush3D pos={[HIDE[0], 0, HIDE[2] - 0.25]} look={look} s={1.05} />
      {/* the trunk the branch was cut from: it stays green and lit (the branch on the ground is 2D art: <CutBranch>) */}
      <GardenTree pos={CUT} kind="broad" seed={63} s={1.05} rotY={1.1} t={t} look={look} leaf={hexMix(look.leaf, '#5E8A3A', 0.6)} />
    </group>
  );
};

/* ------------------------------------------------------------------------------------------------ the stage */
export type PP = {x: number; y: number; scale: number};
export type SinP3 = {id: string; pos: V3; height?: number; /** this person stands in leaf shade */ shade?: boolean; /** how much of the light plan's dimming is drawn on this person, 0..1 (default 0.4) */ dim?: number;
  /** drawn as it is, with no light plan and no people style: a THING held in the world as flat art (a branch, a fruit) */ raw?: boolean; draw: (p: PP) => React.ReactNode};
/** the painted sky of a look: three bands and ONE broad soft wash where the light stands (never a disc, never a ring) */
export const GardenSky: React.FC<{look: GardenLook; id?: string; glowX?: number; glowY?: number}> = ({look, id = 'gs', glowX = 900, glowY = 180}) => (
  <g>
    <defs>
      <linearGradient id={`${id}a`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={look.sky[0]} /><stop offset="0.45" stopColor={look.sky[1]} /><stop offset="1" stopColor={look.sky[2]} /></linearGradient>
      <linearGradient id={`${id}b`} gradientUnits="userSpaceOnUse" x1={glowX + 260} y1={glowY - 420} x2={glowX - 620} y2={glowY + 900}><stop offset="0" stopColor={look.glow} stopOpacity={look.glowK} /><stop offset="1" stopColor={look.glow} stopOpacity={0} /></linearGradient>
      <filter id={`${id}f`} x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation={70} /></filter>
    </defs>
    <rect width={1080} height={1920} fill={`url(#${id}a)`} />
    <path d={`M ${glowX - 380} -200 L ${glowX + 520} -200 L ${glowX + 60} 1500 L ${glowX - 980} 1500 Z`} fill={`url(#${id}b)`} filter={`url(#${id}f)`} />
  </g>
);
/** THE STAGE of every garden shot: the sky, the 3D garden in one look, ONE light plan, the people of 2027, and the 2D layers.
    `ground`: svg art over the 3D set and UNDER the people (rays, the shadow). `over`: svg art OVER the people (the covers).
    `top`: svg art over everything, after the grade. `set`: another 3D set (default the whole <Garden>). */
export const SinStage: React.FC<{t: number; cam: Cam3; look: GardenLook; seed: string; people: SinP3[]; set?: React.ReactNode; front?: React.ReactNode; ground?: React.ReactNode; over?: React.ReactNode; top?: React.ReactNode;
  close?: boolean; sky?: React.ReactNode; clear?: [number, number, number][]; fruit?: boolean; children?: React.ReactNode}> = ({t, cam, look, seed, people, set, front, ground, over, top, close, sky, clear, fruit, children}) => {
  const PL = paintedRig(look.preset), plan = lightPlan3({cam, key: look.preset.keyDir, kind: look.kind, t});
  const chars: Char3[] = people.map((q) => {
    if (q.raw) return {id: q.id, pos: q.pos, height: q.height, noShadow: true, render: q.draw};
    const at = at3(cam, q.pos, q.height ?? 1.8);
    return {id: q.id, pos: q.pos, height: 1.75, noShadow: true, keyDir: charKey3(plan, q.pos, cam, look.preset.keyDir),
      render: (p) => <LampstandStyle people="2027" close={close}><Lit plan={plan} at={at} shadow={false} shade={q.shade} dim={q.dim ?? 0.4} edge={2}>{q.draw(p)}</Lit></LampstandStyle>};
  });
  // the ground layer is a flat thing far behind everyone, so it is painted first
  const f = [cam.target[0] - cam.pos[0], cam.target[1] - cam.pos[1], cam.target[2] - cam.pos[2]], fl = Math.hypot(f[0], f[1], f[2]) || 1, farPos: V3 = [cam.pos[0] + (f[0] / fl) * 400, cam.pos[1] + (f[1] / fl) * 400, cam.pos[2] + (f[2] / fl) * 400];
  if (ground) chars.unshift({id: '_ground', pos: farPos, noShadow: true, render: () => ground});
  return (
    <AbsoluteFill style={{background: look.sky[1]}}>
      <LampstandStyle people="2027" close={close}>
        <Wrap t={t} seed={seed} grade="neutral" particles={null}>
          <AbsoluteFill>
            <Over>{sky ?? <GardenSky look={look} id={`sky${seed}`} />}</Over>
            <Stylized3DEnvironment t={t} camera={{...cam, far: 300} as never} transparent light={PL.light}
              set={<PaintedWorld preset={look.preset} t={t}>{set ?? <Garden t={t} look={look} clear={clear} fruit={fruit} />}</PaintedWorld>} foreground={front ? <PaintedWorld preset={look.preset} t={t}>{front}</PaintedWorld> : undefined}
              characters={chars} />
            {over && <Over>{over}</Over>}
          </AbsoluteFill>
          {children}
        </Wrap>
        {top && <Over>{top}</Over>}
      </LampstandStyle>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------------------------------------ 2D: the fruit and its branch */
const OVAL = (L: number, w = 0.44) => `M 0 0 C ${w * L} ${-0.22 * L}, ${w * L} ${-0.78 * L}, 0 ${-L} C ${-w * L} ${-0.78 * L}, ${-w * L} ${-0.22 * L}, 0 0 Z`;
/** ONE PLAIN OVAL LEAF of the one tree (and of the leaf cover): stem end at the origin, tip up. `L` px long. */
export const OvalLeaf: React.FC<{x: number; y: number; L: number; rot?: number; fill: string; vein?: string; ink?: number; w?: number; edge?: string}> = ({x, y, L, rot = 0, fill, vein, ink = 4, w = 0.44, edge = INK}) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)})`}>
    <path d={OVAL(L, w)} fill={fill} stroke={edge} strokeWidth={ink} strokeLinejoin="round" />
    {vein && <path d={`M 0 ${-0.06 * L} L 0 ${-0.9 * L}`} stroke={vein} strokeWidth={Math.max(2, L * 0.03)} strokeLinecap="round" opacity={0.7} />}
  </g>
);
/** THE FRUIT, the same in every shot: round, matt, a deep violet-black, a soft gold rim where the light touches it, a short stem.
    Never an apple (no red, no green, no dimple). (x, y) = its middle, `r` its radius in px. `bitten`: a clean round bite with
    pale cream flesh, on the side `biteAt` (degrees, 0 = right, -90 = top). `lit` 0..1: how much gold rim (the light on it). */
export const Fruit: React.FC<{x: number; y: number; r: number; rot?: number; bitten?: boolean; biteAt?: number; lit?: number; litFrom?: number; stem?: boolean; id?: string}> = ({x, y, r, rot = 0, bitten, biteAt = -35, lit = 1, litFrom = -40, stem = true, id = 'fr'}) => {
  const a = (biteAt * Math.PI) / 180, bx = Math.cos(a) * r * 0.86, by = Math.sin(a) * r * 0.86, br = r * 0.5, la = (litFrom * Math.PI) / 180;
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)})`}>
      <defs>
        <radialGradient id={`${id}g`} cx={0.5 + 0.28 * Math.cos(la)} cy={0.5 + 0.28 * Math.sin(la)} r={0.75}><stop offset="0" stopColor="#4A2E52" /><stop offset="0.55" stopColor="#2C1A34" /><stop offset="1" stopColor="#1A0F20" /></radialGradient>
        <clipPath id={`${id}c`}><circle r={r} /></clipPath>
        {bitten && <mask id={`${id}m`}><rect x={-r * 1.5} y={-r * 1.5} width={r * 3} height={r * 3} fill="#fff" /><circle cx={bx} cy={by} r={br} fill="#000" /></mask>}
      </defs>
      {stem && <path d={`M 0 ${-r * 0.94} q ${r * 0.05} ${-r * 0.3} ${-r * 0.04} ${-r * 0.5}`} fill="none" stroke="#3A2A1C" strokeWidth={Math.max(4, r * 0.13)} strokeLinecap="round" />}
      <g mask={bitten ? `url(#${id}m)` : undefined}>
        <circle r={r} fill={`url(#${id}g)`} stroke={INK} strokeWidth={Math.max(4, r * 0.09)} />
        {/* the soft gold rim, on the side of the light (a crescent inside the outline, never a ring round it) */}
        <g clipPath={`url(#${id}c)`} opacity={0.85 * lit}><circle cx={Math.cos(la) * r * 0.2} cy={Math.sin(la) * r * 0.2} r={r * 0.97} fill="none" stroke="#E8C46A" strokeWidth={r * 0.13} strokeDasharray={`${r * 1.5} ${r * 6}`} strokeDashoffset={-((litFrom + 360 - 42) % 360) / 360 * 2 * Math.PI * r * 0.97} strokeLinecap="round" opacity={0.8} /></g>
        <ellipse cx={Math.cos(la) * r * 0.42} cy={Math.sin(la) * r * 0.42} rx={r * 0.2} ry={r * 0.12} transform={`rotate(${litFrom + 90} ${Math.cos(la) * r * 0.42} ${Math.sin(la) * r * 0.42})`} fill="#8E6E96" opacity={0.5 * lit} />
      </g>
      {bitten && <g clipPath={`url(#${id}c)`}>
        <circle cx={bx} cy={by} r={br} fill="#F1E6C6" stroke={INK} strokeWidth={Math.max(3.5, r * 0.07)} />
        <path d={`M ${bx - br * 0.5} ${by + br * 0.1} q ${br * 0.3} ${br * 0.3} ${br * 0.7} ${br * 0.15}`} fill="none" stroke="#D9C79A" strokeWidth={Math.max(2.5, r * 0.05)} strokeLinecap="round" />
        <circle cx={bx} cy={by} r={br} fill="none" stroke="#6A3E6E" strokeWidth={Math.max(2.5, r * 0.05)} opacity={0.55} />
      </g>}
    </g>
  );
};
/** WHERE THE LOW BRANCH IS IN THE PICTURE, for this camera. The 3D limb ends at BRANCH_BACK; from there to BRANCH_TIP the branch,
    its leaves and the ONE fruit are flat art (<FruitBranch>), so they can sway. `sway` degrees: the spray swings about
    BRANCH_BACK (positive = the tip dips); `swing` degrees: the fruit swings on its stem. `fruit` = the fruit's middle in px,
    `r` its radius in px, `s` px per metre there. Aim a hand at `fruit`. */
export type BranchPose = {pts: [number, number][]; tip: [number, number]; stem: [number, number]; fruit: [number, number]; r: number; s: number; swing: number};
export const branchPose = (cam: Cam3, sway = 0, swing = 0): BranchPose => {
  const P = [BRANCH_BACK, BRANCH_MID, BRANCH_TIP].map((q) => projectPoint(cam, q)), s = place(cam, BRANCH_TIP).ppm, a = (sway * Math.PI) / 180, o = P[0];
  const pts = P.map((q, i) => { const k = i / 2, dx = q.x - o.x, dy = q.y - o.y, b = a * k; return [o.x + dx * Math.cos(b) - dy * Math.sin(b), o.y + dx * Math.sin(b) + dy * Math.cos(b)] as [number, number]; });
  const tip = pts[2], stem: [number, number] = [tip[0] - 0.03 * s, tip[1] + 0.015 * s], b = ((sway * 0.3 + swing) * Math.PI) / 180, L = (0.06 + FRUIT_D * 0.5) * s;
  return {pts, tip, stem, fruit: [stem[0] - Math.sin(b) * L, stem[1] + Math.cos(b) * L], r: FRUIT_D * 0.5 * s, s, swing: sway * 0.3 + swing};
};
/** THE END OF THE LOW BRANCH with its leaves and the ONE fruit, as flat art held in the world. Put it in `people` as a raw thing
    just behind the person who reaches:  {id: 'branch', pos: [BRANCH_TIP[0], BRANCH_TIP[1], BRANCH_TIP[2] - 0.06], raw: true,
    draw: () => <FruitBranch pose={branchPose(cam, sway, swing)} look={look} t={t} />}.  `fruit={false}`: the stem is bare
    (after shot 15). `lit` 0..1: the gold edge of the light. `turnLeaf` 0..1: the leaf beside the fruit turns over (pale
    underside). `leaves={false}`: only the stem and the fruit. `root`: a picture point on the trunk (from `place(cam, ...)`);
    the branch is then drawn all the way back to it and fades into `rootColor` (the trunk's colour ON THE PICTURE, default the
    dawn trunk). Use it in a close shot, where the 3D limb's end would show as a square cut. */
/** the colour of the 2D branch: bark, clearly darker and greyer than any skin in the video */
const BRANCH_BARK = (look: GardenLook) => hexMix(look.bark, '#2E2620', 0.55);
export const FruitBranch: React.FC<{pose: BranchPose; look: GardenLook; t: number; fruit?: boolean; lit?: number; id?: string; turnLeaf?: number; leaves?: boolean; root?: [number, number]; rootColor?: string}> = ({pose, look, t, fruit = true, lit = 1, id = 'fb', turnLeaf = 0, leaves = true, root, rootColor = '#6C5434'}) => {
  const {pts, tip, stem, s} = pose, [p0, p1, p2] = pts, c: [number, number] = [2 * p1[0] - (p0[0] + p2[0]) / 2, 2 * p1[1] - (p0[1] + p2[1]) / 2];
  const at = (u: number) => { const v = 1 - u, x = v * v * p0[0] + 2 * u * v * c[0] + u * u * p2[0], y = v * v * p0[1] + 2 * u * v * c[1] + u * u * p2[1], dx = 2 * v * (c[0] - p0[0]) + 2 * u * (p2[0] - c[0]), dy = 2 * v * (c[1] - p0[1]) + 2 * u * (p2[1] - c[1]), d = Math.hypot(dx, dy) || 1; return {x, y, nx: -dy / d, ny: dx / d, ang: (Math.atan2(dy, dx) * 180) / Math.PI}; };
  const N = 14, up: string[] = [], dn: string[] = [];
  for (let i = 0; i <= N; i++) { const u = i / N, q = at(u), w = lerp(0.031, 0.009, u) * s; up.push(`${(q.x + q.nx * w).toFixed(1)} ${(q.y + q.ny * w).toFixed(1)}`); dn.unshift(`${(q.x - q.nx * w).toFixed(1)} ${(q.y - q.ny * w).toFixed(1)}`); }
  const L = 0.19 * s, ink = Math.max(3.5, s * 0.0055), w = (i: number) => Math.sin(t * 1.3 + i * 1.7) * 1.6;
  // [share of the way along, side, degrees off the branch, size, tone]
  const lv: [number, number, number, number, number][] = [[0.1, -1, 58, 1.0, 0], [0.2, 1, 50, 1.05, 1], [0.34, -1, 52, 1.1, 1], [0.46, 1, 60, 0.95, 0], [0.6, -1, 46, 1.05, 2], [0.72, 1, 54, 1.0, 1], [0.86, -1, 40, 0.95, 1], [0.95, 1, 44, 0.9, 2], [1.0, -1, 12, 0.95, 1]];
  const hang = pose.swing, sx = stem[0], sy = stem[1], tk = c01(turnLeaf), flip = Math.cos(Math.PI * tk);
  return (
    <g>
      {leaves && lv.filter((_, i) => i % 2 === 0).map(([u, side, a, k, tone], i) => { const q = at(u); return <OvalLeaf key={`b${i}`} x={q.x} y={q.y} L={L * k} rot={q.ang + 90 + side * a + w(i)} fill={look.cover[tone]} vein={look.cover[Math.min(2, tone + 1)]} ink={ink} />; })}
      {root && (() => { const d = `M ${root[0].toFixed(1)} ${root[1].toFixed(1)} L ${p0[0].toFixed(1)} ${p0[1].toFixed(1)}`, g = {gradientUnits: 'userSpaceOnUse' as const, x1: root[0], y1: root[1], x2: p0[0], y2: p0[1]}; return (
        <g strokeLinecap="butt">
          <defs>
            <linearGradient id={`${id}-ri`} {...g}><stop offset="0" stopColor={INK} stopOpacity={0} /><stop offset="0.45" stopColor={INK} stopOpacity={1} /></linearGradient>
            <linearGradient id={`${id}-rf`} {...g}><stop offset="0" stopColor={rootColor} /><stop offset="0.25" stopColor={rootColor} /><stop offset="0.9" stopColor={BRANCH_BARK(look)} /></linearGradient>
          </defs>
          <path d={d} stroke={`url(#${id}-ri)`} strokeWidth={0.066 * s + 2 * ink} /><path d={d} stroke={`url(#${id}-rf)`} strokeWidth={0.066 * s} />
        </g>); })()}
      <path d={`M ${up.join(' L ')} L ${dn.join(' L ')} Z`} fill={BRANCH_BARK(look)} stroke={INK} strokeWidth={ink} strokeLinejoin="round" />
      {leaves && lv.filter((_, i) => i % 2 === 1).map(([u, side, a, k, tone], i) => { const q = at(u), rot = q.ang + 90 + side * a + w(i + 5); return <g key={`f${i}`}><OvalLeaf x={q.x} y={q.y} L={L * k} rot={rot} fill={look.cover[tone]} vein={look.cover[Math.min(2, tone + 1)]} ink={ink} />
        <g transform={`translate(${q.x.toFixed(1)} ${q.y.toFixed(1)}) rotate(${rot.toFixed(1)})`} opacity={0.8 * lit}><path d={`M ${0.37 * L * k} ${-0.3 * L * k} C ${0.42 * L * k} ${-0.6 * L * k}, ${0.3 * L * k} ${-0.86 * L * k}, ${0.06 * L * k} ${-0.97 * L * k}`} fill="none" stroke={look.rim} strokeWidth={Math.max(4, s * 0.007)} strokeLinecap="round" /></g></g>; })}
      {/* the short stem, its two plain leaves (one can turn over), and the fruit hanging from it */}
      <path d={`M ${tip[0]} ${tip[1]} L ${sx} ${sy} L ${sx + (pose.fruit[0] - sx) * 0.5} ${sy + (pose.fruit[1] - sy) * 0.5}`} fill="none" stroke="#3A2A1C" strokeWidth={Math.max(5, 0.016 * s)} strokeLinecap="round" strokeLinejoin="round" />
      <OvalLeaf x={sx} y={sy} L={0.13 * s} rot={-112 + hang * 0.5} fill={look.cover[1]} vein={look.cover[2]} ink={ink} />
      <OvalLeaf x={sx} y={sy} L={0.125 * s} rot={118 + hang * 0.5 + 16 * Math.sin(Math.PI * tk)} fill={flip >= 0 ? look.cover[2] : hexMix(look.cover[2], '#C9D29A', 0.6)} vein={flip >= 0 ? look.rim : look.cover[1]} ink={ink} w={0.44 * Math.max(0.08, Math.abs(flip))} />
      {fruit && <Fruit x={pose.fruit[0]} y={pose.fruit[1]} r={pose.r} rot={hang} lit={lit} litFrom={-38} stem={false} id={id} />}
    </g>
  );
};

/* ------------------------------------------------------------------------------------------------ 2D: the covers (drawn AFTER the people) */
type Top = number | ((x: number) => number);
const topAt = (top: Top, x: number) => (typeof top === 'number' ? top : top(x));
/** LEAVES IN FRONT OF A BODY. Everything from `top` (px; a number, or a function of x for two people of different height) down
    to `bottom` is SOLID: nothing shows through. Leaf tips rise at most `rise` px above the line (default 0.28 of a leaf; the
    chin is only about 38 rig units above the collarbone, so keep rise under 38 x scale). Take `top` from the rig:
    collarY(p, heightK) (SinCast). `leaf` = leaf length in px (about 0.2 m at the body's distance). `calm` = [y0, y1]: a band
    where the leaves are drawn darker and flatter, for words that lie on them. `rimFrom` 1 = the light is at the right.
    `lift` 0..1: a LIT bush (the gold morning): the front top row is the lightest, the rows behind it a clear step darker, the
    deep rows darker again, and more top leaves carry the gold edge. `sprigs` = x positions (px) of a stem that rises over
    the edge with two small leaves and a pale blossom; keep them away from a neck. */
export const LeafCover: React.FC<{id: string; top: Top; x0?: number; x1?: number; bottom?: number; leaf?: number; rise?: number; look: GardenLook; t: number; seed?: number; calm?: [number, number]; rimFrom?: 1 | -1; lit?: number; lift?: number; sprigs?: number[]}> =
({id, top, x0 = -60, x1 = 1140, bottom = 1980, leaf = 170, rise, look, t, seed = 1, calm, rimFrom = 1, lit = 1, lift = 0, sprigs}) => {
  const LIT = '#A6C456', lf = (c: string, k: number) => (lift > 0 ? hexMix(c, LIT, lift * k) : c);
  const up = rise ?? leaf * 0.28, n = 40, edge = Array.from({length: n + 1}, (_, i) => { const x = lerp(x0, x1, i / n); return [x, topAt(top, x) + leaf * 0.035 * Math.sin(i * 2.3 + seed)] as [number, number]; });
  const yMin = Math.min(...edge.map((e) => e[1])), rows = Math.ceil((bottom - yMin) / (leaf * 0.5)) + 1, sp = leaf * 0.4, cols = Math.ceil((x1 - x0) / sp) + 1, out: React.ReactNode[] = [];
  for (let r = rows; r >= -1; r--) for (let c = 0; c <= cols; c++) {
    const back = r === -1, rr = Math.max(0, r), k = seed * 31 + (r + 2) * 17 + c * 7, x = x0 + c * sp + ((r + 2) % 2) * sp * 0.5 + (h1(k) - 0.5) * sp * 0.5, ty = topAt(top, x);
    const L = leaf * (0.84 + 0.34 * h1(k + 3)), y = ty - (back ? up * 0.75 : up) + leaf * 1.18 + rr * leaf * 0.5 + h1(k + 1) * leaf * (rr === 0 ? 0.1 : 0.22);
    if (y - leaf > bottom) continue;
    const inCalm = !!calm && r > 0 && y - L * 0.5 > calm[0] - leaf * 0.1 && y - L * 0.5 < calm[1] + leaf * 0.35, deep = c01((y - leaf - ty) / (leaf * 2.4));
    const tone = back || inCalm ? 0 : r === 0 ? (h1(k + 2) > 0.45 ? 2 : 1) : deep > 0.85 ? (h1(k + 2) > 0.7 ? 1 : 0) : h1(k + 2) > 0.8 ? 2 : h1(k + 2) > 0.42 ? 1 : 0;
    const rot = (h1(k + 4) - 0.5) * (rr === 0 ? 52 : 96) + Math.sin(t * 1.1 + k * 0.7) * (rr === 0 ? 1.8 : 0.9) * (lift > 0 ? 1.8 : 1);
    // three value steps down the lit bush: the front top row, the two rows behind it, then the body of the bush, which darkens slowly to the bottom
    const lk = back ? 0.1 : inCalm ? 0.38 : r === 0 ? 1 : r <= 2 ? 0.74 : lerp(0.56, 0.3, c01((y - leaf - ty) / (leaf * 5.5)));
    out.push(<OvalLeaf key={`${r}-${c}`} x={x} y={y} L={L} rot={rot} fill={lf(inCalm ? hexMix(look.cover[0], look.cover[1], 0.22) : look.cover[tone], lk)} vein={inCalm || back ? undefined : lf(look.cover[Math.min(2, tone + 1)], lk)} ink={inCalm ? 3 : 4.5} edge={inCalm ? hexMix(INK, look.cover[0], 0.55) : INK} />);
    if ((r === 0 ? h1(k + 8) > (lift > 0 ? 0.15 : 0.4) : lift > 0 && r === 1 && h1(k + 8) > 0.6) && lit > 0 && !inCalm) out.push(<g key={`rim${c}`} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)})`} opacity={0.8 * lit}><path d={`M ${rimFrom * 0.37 * L} ${-0.3 * L} C ${rimFrom * 0.42 * L} ${-0.6 * L}, ${rimFrom * 0.3 * L} ${-0.86 * L}, ${rimFrom * 0.06 * L} ${-0.97 * L}`} fill="none" stroke={look.rim} strokeWidth={lift > 0 ? 6.5 : 5} strokeLinecap="round" /></g>);
  }
  // the stems that rise over the edge: two small leaves and one pale five-petal blossom each, and a second blossom among the leaves
  const blossom = (bx: number, by: number, rr: number, key: string) => (
    <g key={key} transform={`translate(${bx.toFixed(1)} ${by.toFixed(1)}) rotate(${(h1(bx) * 72).toFixed(0)})`}>
      {[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={0} cy={-rr * 0.62} rx={rr * 0.42} ry={rr * 0.62} transform={`rotate(${i * 72})`} fill="#F7EDD6" stroke={INK} strokeWidth={2.6} />)}
      <circle r={rr * 0.3} fill="#E8B93A" stroke={INK} strokeWidth={2} />
    </g>
  );
  (sprigs ?? []).forEach((sx, i) => {
    const ty = topAt(top, sx), hgt = leaf * (0.62 + 0.3 * h1(i * 3.7 + seed)), lean = (h1(i * 5.3 + seed) - 0.5) * leaf * 0.5 + Math.sin(t * 0.9 + i * 2.1) * leaf * 0.025, tx = sx + lean, tyy = ty - hgt, mx = sx + lean * 0.3, my = ty - hgt * 0.55;
    out.push(<path key={`sg${i}`} d={`M ${sx.toFixed(1)} ${(ty + leaf * 0.3).toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${tx.toFixed(1)} ${tyy.toFixed(1)}`} fill="none" stroke={lf(look.cover[0], 0.2)} strokeWidth={6} strokeLinecap="round" />);
    out.push(<OvalLeaf key={`sl${i}a`} x={mx} y={my} L={leaf * 0.42} rot={-58 + Math.sin(t * 1.0 + i) * 3} fill={lf(look.cover[2], 0.9)} vein={lf(look.cover[2], 1)} ink={3.6} />);
    out.push(<OvalLeaf key={`sl${i}b`} x={mx + lean * 0.2} y={my - hgt * 0.16} L={leaf * 0.36} rot={52 + Math.sin(t * 1.0 + i + 2) * 3} fill={lf(look.cover[1], 0.9)} vein={lf(look.cover[2], 1)} ink={3.6} />);
    out.push(blossom(tx, tyy, leaf * 0.15, `sb${i}`));
    out.push(blossom(sx + leaf * (0.5 - h1(i + 9)) * 1.2, ty + leaf * (0.42 + 0.3 * h1(i + 4)), leaf * 0.12, `sc${i}`));
  });
  return (
    <g>
      <defs><linearGradient id={`${id}g`} gradientUnits="userSpaceOnUse" x1={0} y1={yMin} x2={0} y2={yMin + leaf * 3}><stop offset="0" stopColor={lf(hexMix(look.cover[0], '#000000', 0.25), 0.2)} /><stop offset="1" stopColor={lf(look.cover[0], 0.25)} /></linearGradient></defs>
      {/* the solid mass: from the line down, nothing shows through */}
      <path d={`M ${x0} ${bottom} L ${edge.map((e) => `${e[0].toFixed(1)} ${e[1].toFixed(1)}`).join(' L ')} L ${x1} ${bottom} Z`} fill={`url(#${id}g)`} />
      {out}
    </g>
  );
};
/** TALL GRASS IN FRONT OF A BODY (shoulder deep; from behind, to the shoulder blades). Solid from `top` + 0.2 of a blade down;
    the blade tips rise about one `blade` (px) above the line and thin out upward. `wind` degrees of lean. */
export const GrassCover: React.FC<{id: string; top: Top; x0?: number; x1?: number; bottom?: number; blade?: number; look: GardenLook; t: number; seed?: number; wind?: number; dense?: number}> =
({id, top, x0 = -40, x1 = 1120, bottom = 1980, blade = 150, look, t, seed = 1, wind = 4, dense = 1}) => {
  const n = 24, edge = Array.from({length: n + 1}, (_, i) => { const x = lerp(x0, x1, i / n); return [x, topAt(top, x) + blade * 0.2] as [number, number]; }), yMin = Math.min(...edge.map((e) => e[1]));
  const rows = Math.min(7, Math.ceil((bottom - yMin) / (blade * 0.9)) + 1), out: React.ReactNode[] = [];
  for (let r = rows - 1; r >= 0; r--) { const per = Math.round(((x1 - x0) / (blade * 0.085)) * dense * (r === 0 ? 1.7 : 1)); for (let i = 0; i < per; i++) {
    const k = seed * 53 + r * 131 + i * 3, x = lerp(x0, x1, (i + h1(k)) / per), ty = topAt(top, x), y0 = ty + r * blade * 0.9 + blade * (0.3 + h1(k + 1) * 0.3); if (y0 - blade * 1.6 > bottom) continue;
    const L = blade * (0.6 + 0.8 * h1(k + 2)) * (1 + r * 0.12), w = blade * (0.05 + 0.035 * h1(k + 3)) * (1 + r * 0.14), a = ((wind + Math.sin(t * 1.2 + x * 0.008 + r) * 2.4 + (h1(k + 4) - 0.5) * 26) * Math.PI) / 180;
    const tx = x + Math.sin(a) * L, ty2 = y0 - Math.cos(a) * L, mx = x + Math.sin(a * 0.4) * L * 0.5, my = y0 - L * 0.55, tone = r === 0 ? (h1(k + 5) > 0.5 ? 2 : 1) : h1(k + 5) > 0.55 ? 1 : 0;
    out.push(<path key={`${r}-${i}`} d={`M ${(x - w).toFixed(1)} ${y0.toFixed(1)} Q ${(mx - w * 0.6).toFixed(1)} ${my.toFixed(1)} ${tx.toFixed(1)} ${ty2.toFixed(1)} Q ${(mx + w * 0.6).toFixed(1)} ${my.toFixed(1)} ${(x + w).toFixed(1)} ${y0.toFixed(1)} Z`} fill={look.blade[tone]} stroke={hexMix(INK, look.blade[0], 0.45)} strokeWidth={2.5} strokeLinejoin="round" />);
  } }
  return (
    <g>
      <defs><linearGradient id={`${id}g`} gradientUnits="userSpaceOnUse" x1={0} y1={yMin} x2={0} y2={yMin + blade * 4}><stop offset="0" stopColor={look.blade[0]} /><stop offset="1" stopColor={hexMix(look.blade[0], '#000000', 0.2)} /></linearGradient></defs>
      <path d={`M ${x0} ${bottom} L ${edge.map((e) => `${e[0].toFixed(1)} ${e[1].toFixed(1)}`).join(' L ')} L ${x1} ${bottom} Z`} fill={`url(#${id}g)`} />
      {out}
    </g>
  );
};
/** THE FIG BUSH IN FRONT OF A BODY (Genesis 3:8; the fig-leaf state stands behind it from the chest down). Lobed fig leaves,
    solid from `top` down to `bottom`, between x0 and x1; its two ends round off. `leaf` px: a fig leaf is as big as an open hand. */
export const FigBushCover: React.FC<{id: string; top: Top; x0: number; x1: number; bottom: number; leaf?: number; look: GardenLook; t: number; seed?: number}> = ({id, top, x0, x1, bottom, leaf = 120, look, t, seed = 1}) => {
  const n = 18, round = (x: number) => { const u = (x - x0) / (x1 - x0); return Math.pow(Math.abs(2 * u - 1), 3) * leaf * 1.3; }, edge = Array.from({length: n + 1}, (_, i) => { const x = lerp(x0, x1, i / n); return [x, topAt(top, x) + round(x)] as [number, number]; });
  const yMin = Math.min(...edge.map((e) => e[1])), rows = Math.ceil((bottom - yMin) / (leaf * 0.55)) + 1, cols = Math.ceil((x1 - x0) / (leaf * 0.6)) + 1, rowTop: React.ReactNode[] = [], rowMid: React.ReactNode[] = [], rowDeep: React.ReactNode[] = [], s = leaf / 105, grey = look === LOOKS.grey ? ' saturate(0.45)' : '';
  for (let r = rows; r >= 0; r--) for (let c = 0; c <= cols; c++) {
    const k = seed * 29 + r * 13 + c * 5, x = x0 + c * leaf * 0.6 + (r % 2) * leaf * 0.3 + (h1(k) - 0.5) * leaf * 0.3, y = topAt(top, x) + round(x) + r * leaf * 0.55 + leaf * 0.5 + (h1(k + 1) - 0.5) * leaf * 0.25; if (y - leaf > bottom || x < x0 - leaf * 0.3 || x > x1 + leaf * 0.3) continue;
    (r === 0 ? rowTop : r <= 2 ? rowMid : rowDeep).push(<FigLeaf key={`${r}-${c}`} x={x} y={y} s={s * (0.85 + 0.35 * h1(k + 2))} rot={(h1(k + 3) - 0.5) * 70 + Math.sin(t * 1.0 + k) * 1.2} tone={r === 0 ? 2 + (h1(k + 4) > 0.6 ? 1 : 0) : h1(k + 4) > 0.5 ? 1 : 0} outline={3.6} flipX={h1(k + 5) > 0.5} />);
  }
  return (
    <g>
      <path d={`M ${x0 + leaf * 0.2} ${bottom} L ${edge.map((e) => `${e[0].toFixed(1)} ${e[1].toFixed(1)}`).join(' L ')} L ${x1 - leaf * 0.2} ${bottom} Z`} fill="#23401E" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {/* three value steps, as in the other leaf covers: the deep rows darkest, the front top row the lightest */}
      <g style={{filter: `brightness(0.46)${grey}`}}>{rowDeep}</g>
      <g style={{filter: `brightness(0.62)${grey}`}}>{rowMid}</g>
      <g style={{filter: `brightness(0.82)${grey}`}}>{rowTop}</g>
      <rect x={x0 - leaf} y={yMin - leaf} width={x1 - x0 + leaf * 2} height={bottom - yMin + leaf} fill={look.cover[0]} opacity={0} id={id} />
    </g>
  );
};

/* ------------------------------------------------------------------------------------------------ 2D: the rays */
/** THE BROAD GOLD RAYS FROM ABOVE: God is near (never a figure, a ring, a disc or a glow round a head). `n` broad soft shafts
    that land round (x, y) px; `ang` degrees from upright (positive = they come from the upper RIGHT); `w` = the width of the
    whole bundle in px; `k` 0..1 strength; `len` px: how far up they reach. They breathe slowly and never flicker. Move them
    by moving x. Put them in `ground` (behind the people): light on a FACE comes from the stage's light plan, never from this
    layer (skin keeps its hue). `clip` = [x0, y0, x1, y1] keeps them inside a box (to lay them over a leaf cover only). */
export const Rays: React.FC<{id: string; x: number; y: number; ang?: number; w?: number; n?: number; k?: number; len?: number; t: number; look?: GardenLook; color?: string; clip?: [number, number, number, number]; blur?: number}> =
({id, x, y, ang = 24, w = 520, n = 4, k = 1, len = 2300, t, look, color, clip, blur = 26}) => {
  if (k <= 0.004) return null;
  const a = (ang * Math.PI) / 180, ux = Math.sin(a), uy = -Math.cos(a), col = color ?? look?.ray ?? '#FFE7A2';
  const shafts = Array.from({length: n}, (_, i) => { const u = n === 1 ? 0.5 : i / (n - 1), cx = x + (u - 0.5) * w * 0.8 + (h1(i * 3.3 + 1) - 0.5) * w * 0.12, hw = (w / n) * (0.32 + 0.3 * h1(i * 5.1 + 2)), o = (0.5 + 0.5 * h1(i * 7.7 + 3)) * (0.86 + 0.14 * Math.sin(t * 0.5 + i * 1.9)); return {cx, hw, o}; });
  return (
    <g style={{mixBlendMode: 'screen'}} opacity={k} mask={clip ? `url(#${id}c)` : undefined}>
      <defs>
        <linearGradient id={`${id}g`} gradientUnits="userSpaceOnUse" x1={x + ux * len} y1={y + uy * len} x2={x} y2={y}><stop offset="0" stopColor={col} stopOpacity={0} /><stop offset="0.1" stopColor={col} stopOpacity={0.85} /><stop offset="0.82" stopColor={col} stopOpacity={0.72} /><stop offset="1" stopColor={col} stopOpacity={0} /></linearGradient>
        <filter id={`${id}b`} x="-50%" y="-20%" width="200%" height="140%"><feGaussianBlur stdDeviation={blur} /></filter>
        {clip && <linearGradient id={`${id}cg`} gradientUnits="userSpaceOnUse" x1={0} y1={clip[1]} x2={0} y2={clip[1] + 130}><stop offset="0" stopColor="#000" /><stop offset="1" stopColor="#fff" /></linearGradient>}
        {clip && <mask id={`${id}c`} maskUnits="userSpaceOnUse" x={clip[0]} y={clip[1]} width={clip[2] - clip[0]} height={clip[3] - clip[1]}><rect x={clip[0]} y={clip[1]} width={clip[2] - clip[0]} height={clip[3] - clip[1]} fill={`url(#${id}cg)`} /></mask>}
      </defs>
      {shafts.map((s, i) => <path key={i} d={`M ${s.cx + ux * len - s.hw * 1.25} ${y + uy * len} L ${s.cx + ux * len + s.hw * 1.25} ${y + uy * len} L ${s.cx + s.hw} ${y} L ${s.cx - s.hw} ${y} Z`} fill={`url(#${id}g)`} filter={`url(#${id}b)`} opacity={s.o} />)}
    </g>
  );
};
/** the same rays for a WORLD place: they land on the ground at `at` (metres). `wM` = the bundle's width in metres. */
export const RaysAt: React.FC<{id: string; cam: Cam3; at: V3; wM?: number; ang?: number; n?: number; k?: number; t: number; look?: GardenLook}> = ({id, cam, at, wM = 3.2, ang = 22, n = 4, k = 1, t, look}) => {
  const q = place(cam, at); if (q.depth < 0.2) return null;
  return <Rays id={id} x={q.x} y={q.y} w={wM * q.ppm} ang={ang} n={n} k={k} t={t} look={look} blur={Math.max(8, q.ppm * 0.03)} />;
};

/* ------------------------------------------------------------------------------------------------ 2D: the shadow (Chekhov's prop) */
/** half width (m) of a standing person at the share u of their height (0 feet .. 1 crown): legs, hips, shoulders, neck, a round head */
const bodyW = (u: number) => (u > 0.8 ? 0.02 + 0.125 * Math.sqrt(Math.max(0, 1 - ((u - 0.9) / 0.1) ** 2)) : u > 0.76 ? lerp(0.25, 0.075, (u - 0.76) / 0.04) : u > 0.6 ? lerp(0.19, 0.25, sstep(0.6, 0.74, u)) : u > 0.42 ? lerp(0.2, 0.19, (u - 0.42) / 0.18) : lerp(0.15, 0.2, u / 0.42));
/** ONE FLAT SHAPE ON THE GROUND: the shadow of the person who stands at `at` (metres). It is the ground's own hue, only darker;
    it has no face and never moves by itself: it moves when `dir`, `len` or the body does.
      BEFORE (shot 4): the light is high and in front of them: len about 0.7 x their height, `dark` 0.2, `soft` 14.
      AFTER (shots 22, 30, 39): the light is low (14 to 16 degrees) and behind them: len 3.5 to 4 x their height, `dark` 0.57,
      `soft` 0: long, hard, ending in the plain outline of a head and shoulders, toward the lens.
    `dir` = which way it falls on the ground [x, z] (away from the light); `len` in metres; `h` the person's height (m);
    `from` 0..1 = the share of the body it starts at (0.3 when a bush hides the feet). Put it in the stage's `ground`. */
export const GroundShadow: React.FC<{id: string; cam: Cam3; at: V3; dir: [number, number]; len: number; h?: number; dark?: number; soft?: number; wide?: number; from?: number}> = ({id, cam, at, dir, len, h = 1.8, dark = 0.57, soft = 0, wide = 1, from = 0}) => {
  const dl = Math.hypot(dir[0], dir[1]) || 1, dx = dir[0] / dl, dz = dir[1] / dl, px = -dz, pz = dx, N = 44, L: string[] = [], R: string[] = [];
  for (let i = 0; i <= N; i++) {
    const u = lerp(from, 1, i / N), w = bodyW(u) * wide * (h / 1.8), d = u * len, cx = at[0] + dx * d, cz = at[2] + dz * d;
    const a = projectPoint(cam, [cx + px * w, at[1] + 0.02, cz + pz * w]), b = projectPoint(cam, [cx - px * w, at[1] + 0.02, cz - pz * w]);
    if (a.depth < 0.15 || b.depth < 0.15) break;
    L.push(`${a.x.toFixed(1)} ${a.y.toFixed(1)}`); R.unshift(`${b.x.toFixed(1)} ${b.y.toFixed(1)}`);
  }
  if (L.length < 4) return null;
  return <g opacity={dark}>{soft > 0 && <defs><filter id={`${id}f`} x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation={soft} /></filter></defs>}<path d={`M ${L.join(' L ')} L ${R.join(' L ')} Z`} fill="#0E120C" filter={soft > 0 ? `url(#${id}f)` : undefined} strokeLinejoin="round" /></g>;
};

/* ------------------------------------------------------------------------------------------------ 2D: the cut branch (beat 27) */
/** A LEAFY BRANCH, CUT CLEAN ACROSS, lying on the ground beside the trunk it came from (CUT). (x, y) = the cut end in px,
    `s` = px per metre (take place(cam, p).ppm); it is 0.7 m long and lies toward +x. `wither` 0..1: the leaves curl from the TIP
    inward and go from green to dull brown; the cut end stays pale. No blade and nobody cutting is ever in the picture. */
export const CutBranch: React.FC<{x: number; y: number; s: number; wither?: number; rot?: number; look: GardenLook; green?: string}> = ({x, y, s, wither = 0, rot = -8, look, green}) => {
  const g0 = green ?? hexMix(look.leaf, '#5E8A3A', 0.6), brown = '#7A6444', L = 0.16 * s, pts: [number, number, number][] = [[0.14, -1, -50], [0.2, 1, 48], [0.28, -1, -44], [0.34, 1, 52], [0.42, -1, -40], [0.48, 1, 44], [0.56, -1, -36], [0.6, 1, 38], [0.67, -1, -22], [0.7, 1, 12]];
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot})`}>
      <ellipse cx={0.36 * s} cy={0.045 * s} rx={0.42 * s} ry={0.05 * s} fill="#0E120C" opacity={0.22} />
      <path d={`M 0 0 C ${0.2 * s} ${-0.03 * s}, ${0.45 * s} ${0.02 * s}, ${0.7 * s} ${-0.02 * s}`} fill="none" stroke={INK} strokeWidth={0.05 * s} strokeLinecap="round" />
      <path d={`M 0 0 C ${0.2 * s} ${-0.03 * s}, ${0.45 * s} ${0.02 * s}, ${0.7 * s} ${-0.02 * s}`} fill="none" stroke={look.bark} strokeWidth={0.034 * s} strokeLinecap="round" />
      {pts.map(([u, side, a], i) => { const k = c01((wither - (1 - u) * 0.75) / 0.35), col = hexMix(g0, brown, k); return <g key={i} transform={`translate(${(u * s).toFixed(1)} ${(-0.01 * s).toFixed(1)}) rotate(${90 + a + side * 34 * k}) scale(${1 - 0.42 * k} ${1 - 0.16 * k})`}><path d={OVAL(L)} fill={col} stroke={INK} strokeWidth={4} strokeLinejoin="round" /><path d={`M 0 ${-0.08 * L} L 0 ${-0.88 * L}`} stroke={hexMix(col, '#FFFFFF', 0.25)} strokeWidth={2.5} strokeLinecap="round" opacity={0.7} /></g>; })}
      {/* the clean pale cut */}
      <ellipse cx={-0.004 * s} cy={0} rx={0.014 * s} ry={0.027 * s} fill="#E9DDBE" stroke={INK} strokeWidth={3.5} />
    </g>
  );
};
/** the matching pale cut on the trunk at CUT (a round scar, 1 m up, on the side toward +z). (x, y) px, `s` px per metre. */
export const CutScar: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => <g><ellipse cx={x} cy={y} rx={0.05 * s} ry={0.06 * s} fill="#E9DDBE" stroke={INK} strokeWidth={Math.max(3, 0.008 * s)} /><ellipse cx={x} cy={y} rx={0.022 * s} ry={0.028 * s} fill="none" stroke="#C9B68E" strokeWidth={Math.max(2, 0.005 * s)} /></g>;
/** where that scar is in the world (project it with place(cam, CUT_SCAR)) */
export const CUT_SCAR: V3 = [CUT[0] + 0.06, 1.0, CUT[2] + 0.25], CUT_BRANCH_AT: V3 = [CUT[0] + 0.5, 0.03, CUT[2] + 0.75];
