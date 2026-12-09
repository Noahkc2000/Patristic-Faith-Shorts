/* Trinity video — nature pieces for the stylized 3D sets (owner 2026-12-09: "make the desert sand and landscape texture and
   background a lot better … smoothness and accuracy", "make the tops of the plants attached to the body of the plants",
   "try harder on the tree texture, the plants, mountains, desert, dirt, grass").
   Everything is seeded and deterministic (no Math.random). Surfaces are smooth matte (CLAUDE.md STYLIZED TOON 3D: roughness
   ≈ 0.9, no photo textures); variety comes from soft VERTEX COLOUR (patches, strata, wet bands, light ridges, dark gullies)
   on finely gridded terrain, plus a very soft grain map so sand and grass have a surface without reading as noise.
   Accuracy (src/lore/03): Jordan at the baptism site = a narrow muddy-green river, a green thicket strip (the Zor: tamarisk,
   Euphrates poplar, reeds, cattails) on grey-white layered Lisan-marl banks and badlands, the pale desert plain, the long
   flat-topped Moab escarpment in the haze. Galilee = spring grass with anemones and mustard, limestone and basalt, the lake far
   below, the flat Golan plateau beyond. */
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries, mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {V3} from '../engine/Stylized3DEnvironment';

/* ---------------- seeded noise ---------------- */
export const hash = (x: number, y: number, s: number) => { const h = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return h - Math.floor(h); };
const vnoise = (x: number, y: number, s: number) => {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
/** fractal noise 0..1 */
export const fbm = (x: number, y: number, s: number, oct = 4) => {
  let a = 0.5, f = 1, sum = 0, n = 0;
  for (let i = 0; i < oct; i++) { sum += a * vnoise(x * f, y * f, s + i * 17); n += a; a *= 0.5; f *= 2.03; }
  return sum / n;
};
/** ridged noise 0..1 (sharp crests, soft valleys) */
export const ridged = (x: number, y: number, s: number, oct = 4) => {
  let a = 0.5, f = 1, sum = 0, n = 0;
  for (let i = 0; i < oct; i++) { const r = 1 - Math.abs(2 * vnoise(x * f, y * f, s + i * 31) - 1); sum += a * r * r; n += a; a *= 0.5; f *= 2.1; }
  return sum / n;
};
export const sstep = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/* ---------------- colour helpers (linear working space) ---------------- */
export const C = (hex: string) => new THREE.Color(hex);
export const mix = (a: THREE.Color, b: THREE.Color, k: number) => a.clone().lerp(b, clamp01(k));
const colorize = (g: THREE.BufferGeometry, col: THREE.Color | ((y: number, i: number) => THREE.Color)) => {
  const p = g.attributes.position;
  const arr = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const c = typeof col === 'function' ? col(p.getY(i), i) : col;
    arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  return g;
};
/** strip everything but position/normal/color so geometries can be merged */
const clean = (g: THREE.BufferGeometry) => {
  const n = g.index ? g.toNonIndexed() : g;
  for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'color'].includes(k)) n.deleteAttribute(k);
  if (!n.attributes.normal) n.computeVertexNormals();
  return n;
};
const merge = (gs: THREE.BufferGeometry[]) => mergeGeometries(gs.map(clean), false) ?? new THREE.BufferGeometry();

/* soft grain map (multiplier ≈ 0.88–1.0): gives sand and grass a surface without reading as noise */
const grainTex = (() => {
  let t: THREE.CanvasTexture | null = null;
  return () => {
    if (t) return t;
    const N = 256, cv = document.createElement('canvas');
    cv.width = cv.height = N;
    const ctx = cv.getContext('2d')!;
    const img = ctx.createImageData(N, N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      // tileable: sample noise on a torus
      const ax = (x / N) * Math.PI * 2, ay = (y / N) * Math.PI * 2;
      const n = fbm(Math.cos(ax) * 3 + 10, Math.sin(ax) * 3 + Math.cos(ay) * 3, 7, 4) * 0.7 + vnoise(x * 0.35, y * 0.35, 3) * 0.3;
      const v = Math.round(255 * (0.88 + 0.12 * n));
      const o = (y * N + x) * 4;
      img.data[o] = img.data[o + 1] = img.data[o + 2] = v; img.data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.NoColorSpace;
    return t;
  };
})();

const ORGANIC = {vertexColors: true, roughness: 0.92, metalness: 0} as const;
const hullMat = (() => { let m: THREE.MeshBasicMaterial | null = null; return () => m ?? (m = new THREE.MeshBasicMaterial({color: '#181512', side: THREE.BackSide})); })();
/** inverted-hull outline: push every vertex out along its normal by `w` metres (CLAUDE.md: silhouettes of curved pieces) */
const hullOf = (g: THREE.BufferGeometry, w: number) => {
  const h = g.clone();
  const p = h.attributes.position, n = h.attributes.normal;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * w, p.getY(i) + n.getY(i) * w, p.getZ(i) + n.getZ(i) * w);
  return h;
};

/* ---------------- terrain ---------------- */
export type HFn = (x: number, z: number) => number;
export type CFn = (x: number, z: number, y: number, slope: number) => THREE.Color;
/** A smooth height-field with vertex colours. `res` = metres between vertices. */
export const Terrain: React.FC<{id: string; x0: number; x1: number; z0: number; z1: number; res: number; h: HFn; col: CFn; grain?: number}> = ({id, x0, x1, z0, z1, res, h, col, grain = 3.5}) => {
  const geo = useMemo(() => {
    const nx = Math.round((x1 - x0) / res), nz = Math.round((z1 - z0) / res);
    const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz);
    g.rotateX(-Math.PI / 2);
    g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
    const p = g.attributes.position;
    const uv = g.attributes.uv;
    const cols = new Float32Array(p.count * 3);
    const e = res * 0.7;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i);
      const y = h(x, z);
      p.setY(i, y);
      const sx = (h(x + e, z) - h(x - e, z)) / (2 * e), sz = (h(x, z + e) - h(x, z - e)) / (2 * e);
      const slope = clamp01(Math.hypot(sx, sz) / 1.6);      // 0 flat … 1 ≈ 58° and steeper
      const c = col(x, z, y, slope);
      cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b;
      uv.setXY(i, x / grain, z / grain);
    }
    g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    g.computeVertexNormals();
    return g;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  return (
    <mesh geometry={geo} receiveShadow castShadow>
      <meshStandardMaterial {...ORGANIC} map={grainTex()} />
    </mesh>
  );
};

/* ---------------- trees ---------------- */
export type TreeKind = 'tamarisk' | 'poplar' | 'olive' | 'garden';
const TREE_COL: Record<TreeKind, {bark: string; leaf: [string, string, string]}> = {
  tamarisk: {bark: '#5B4A3A', leaf: ['#5E6B52', '#7F8C6D', '#A2AC8C']},  // feathery grey-green
  poplar: {bark: '#6E6352', leaf: ['#4F6436', '#6F8746', '#93A866']},    // Euphrates poplar: fresher green
  olive: {bark: '#5E5546', leaf: ['#55604A', '#76806A', '#9CA48E']},     // silvery grey-green
  garden: {bark: '#5A4632', leaf: ['#3E6A34', '#5E8E40', '#8DB860']},    // lush fruit-tree green (opt-in, 2026-12-09)
};
/** One tree as merged geometry: a tapered trunk that forks into branches, and foliage clusters grown ON the branch tips (never
    floating). Foliage lumps are noise-displaced spheres, dark underneath and sunlit on top; an ink hull gives the silhouette. */
const treeGeo = (kind: TreeKind, seed: number) => {
  const r = (k: string) => hash(seed * 13.1, k.length * 7.7 + k.charCodeAt(0), seed);
  const cols = TREE_COL[kind];
  const bark = C(cols.bark), barkD = mix(bark, C('#2A2018'), 0.4);
  const wood: THREE.BufferGeometry[] = [];
  const leaves: THREE.BufferGeometry[] = [];
  const limb = (a: THREE.Vector3, b: THREE.Vector3, r0: number, r1: number) => {
    const d = b.clone().sub(a), len = d.length();
    const g = new THREE.CylinderGeometry(r1, r0, len, 7, 1);
    g.translate(0, len / 2, 0);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
    g.translate(a.x, a.y, a.z);
    wood.push(colorize(g, (y) => mix(barkD, bark, sstep(a.y, b.y + 0.5, y))));
  };
  const lump = (c: THREE.Vector3, rad: number, sd: number) => {
    const g0 = new THREE.IcosahedronGeometry(rad, 3);
    g0.deleteAttribute('normal'); g0.deleteAttribute('uv');
    const g = mergeVertices(g0);                                 // shared vertices → smooth shading (no facets)
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const v = new THREE.Vector3(p.getX(i), p.getY(i), p.getZ(i));
      const n = fbm(v.x * 3.1 + sd, v.y * 3.1 + v.z * 2.3, sd, 3);
      v.multiplyScalar(1 + (n - 0.5) * (kind === 'tamarisk' ? 0.42 : 0.3));
      if (v.y < 0) v.y *= kind === 'tamarisk' ? 0.62 : 0.75;     // flatter underside
      p.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    g.translate(c.x, c.y, c.z);
    const [d0, m0, l0] = cols.leaf.map(C);
    const tint = (hash(sd, 1, 2) - 0.5) * 0.12;
    leaves.push(colorize(g, (y, i) => {
      const k = clamp01((y - (c.y - rad * 0.7)) / (rad * 1.6));
      const n = fbm(p.getX(i) * 4, p.getZ(i) * 4 + y * 3, sd + 9, 2);
      const base = k < 0.5 ? mix(d0, m0, k * 2) : mix(m0, l0, (k - 0.5) * 2);
      return mix(base, k > 0.6 ? l0 : d0, 0.25 * n + tint);
    }));
  };
  const H = kind === 'poplar' ? 2.1 : kind === 'olive' ? 1.1 : 1.45;
  const base = new THREE.Vector3(0, 0, 0);
  const fork = new THREE.Vector3((r('fx') - 0.5) * 0.4, H, (r('fz') - 0.5) * 0.3);
  limb(base, fork, kind === 'olive' ? 0.22 : 0.17, 0.12);
  const nB = kind === 'tamarisk' ? 6 : 5;
  const lumpR = kind === 'poplar' ? 0.62 : kind === 'olive' ? 0.52 : 0.46;
  for (let i = 0; i < nB; i++) {
    const a = (i / nB) * Math.PI * 2 + r(`a${i}`) * 0.8;
    const out = (kind === 'poplar' ? 0.95 : kind === 'olive' ? 1.15 : 1.35) * (0.75 + r(`o${i}`) * 0.45);
    const rise = kind === 'poplar' ? 1.1 + r(`h${i}`) * 1.3 : kind === 'olive' ? 0.5 + r(`h${i}`) * 0.5 : 0.55 + r(`h${i}`) * 0.6;
    const tip = new THREE.Vector3(fork.x + Math.cos(a) * out, fork.y + rise, fork.z + Math.sin(a) * out * 0.75);
    limb(fork, tip, 0.1, 0.045);
    // foliage clusters grow ALONG the branch and on its tip; tamarisk sprays droop a little below the branch line
    const droop = kind === 'tamarisk' ? -0.18 : 0.12;
    for (let k = 0; k < 3; k++) {
      const u = 0.45 + k * 0.28;
      const c = fork.clone().lerp(tip, u).add(new THREE.Vector3(0, lumpR * (0.25 + droop * (k + 1)), 0));
      lump(c, lumpR * (0.72 + k * 0.16) * (0.85 + r(`r${i}${k}`) * 0.3), seed * 10 + i * 3 + k);
    }
  }
  // crown top
  lump(fork.clone().add(new THREE.Vector3(0, kind === 'poplar' ? 2.1 : kind === 'olive' ? 0.85 : 0.95, 0)), lumpR * 1.25, seed * 10 + 99);
  if (kind === 'poplar') lump(fork.clone().add(new THREE.Vector3(0.1, 2.9, 0)), lumpR * 1.05, seed * 10 + 98);
  const woodG = merge(wood), leafG = merge(leaves);
  return {wood: woodG, leaf: leafG, woodHull: hullOf(woodG, 0.025), leafHull: hullOf(leafG, 0.04)};
};
export const Tree: React.FC<{pos: V3; s?: number; seed: number; kind?: TreeKind; t: number; rotY?: number}> = ({pos, s = 1, seed, kind = 'tamarisk', t, rotY = 0}) => {
  const g = useMemo(() => treeGeo(kind, seed), [kind, seed]);
  const sway = Math.sin(t * 0.9 + seed) * 0.012 + Math.sin(t * 2.1 + seed * 2) * 0.004;
  return (
    <group position={pos} scale={s} rotation={[0, rotY, 0]}>
      <group rotation={[sway * 0.5, 0, sway]}>
        <mesh geometry={g.wood} castShadow><meshStandardMaterial {...ORGANIC} /></mesh>
        <mesh geometry={g.woodHull} material={hullMat()} />
        <mesh geometry={g.leaf} castShadow receiveShadow><meshStandardMaterial {...ORGANIC} /></mesh>
        <mesh geometry={g.leafHull} material={hullMat()} />
      </group>
    </group>
  );
};

/* ---------------- reeds, cattails, grass ---------------- */
/** a flat leaf/blade ribbon along a quadratic curve, tapering to a point */
const ribbon = (a: THREE.Vector3, c: THREE.Vector3, b: THREE.Vector3, w: number, seg = 6) => {
  const curve = new THREE.QuadraticBezierCurve3(a, c, b);
  const pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= seg; i++) {
    const u = i / seg, P = curve.getPoint(u), T = curve.getTangent(u);
    const side = new THREE.Vector3(-T.z, 0, T.x).normalize().multiplyScalar(w * (1 - u * 0.92) * 0.5);
    if (side.lengthSq() < 1e-9) side.set(w * 0.5 * (1 - u), 0, 0);
    pos.push(P.x - side.x, P.y - side.y, P.z - side.z, P.x + side.x, P.y + side.y, P.z + side.z);
    if (i < seg) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};
const REED = {stalk: '#5F6B3C', stalkL: '#7E8650', leaf: '#66733F', leafDry: '#9C9866', cattail: '#5E4430', cattailL: '#7A5A3E', plume: '#B4A585'};
/** A clump of reeds as ONE merged geometry: curved stalks; cattail heads sit ON the stalk (the stalk runs through them and
    carries on as the thin spike above, as on a real Typha), reed plumes hang FROM the stalk tip, leaves arch out from the
    stalk. The whole clump sways about its base, so nothing ever detaches. */
const reedGeo = (seed: number, n: number, h: number) => {
  const r = (i: number, k: number) => hash(seed * 3.7 + i * 1.31, k * 2.9, seed);
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < n; i++) {
    const hh = h * (0.7 + r(i, 1) * 0.5);
    const bx = (r(i, 2) - 0.5) * 0.6, bz = (r(i, 3) - 0.5) * 0.45;
    const lx = (r(i, 4) - 0.5) * 0.5, lz = (r(i, 5) - 0.5) * 0.3;
    const A = new THREE.Vector3(bx, -0.05, bz), B = new THREE.Vector3(bx + lx * hh * 0.5, hh, bz + lz * hh * 0.5), Cc = new THREE.Vector3(bx + lx * hh * 0.12, hh * 0.55, bz + lz * hh * 0.1);
    const curve = new THREE.QuadraticBezierCurve3(A, Cc, B);
    const stalk = new THREE.TubeGeometry(curve, 10, 0.011 + r(i, 6) * 0.005, 5, false);
    parts.push(colorize(stalk, (y) => mix(C(REED.stalk), C(REED.stalkL), y / hh)));
    const isCattail = r(i, 7) < 0.55;
    if (isCattail) {
      const P = curve.getPoint(0.84), T = curve.getTangent(0.84);
      const head = new THREE.CapsuleGeometry(0.034, 0.2, 4, 8);
      head.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), T));
      head.translate(P.x, P.y, P.z);
      parts.push(colorize(head, (y) => mix(C(REED.cattail), C(REED.cattailL), clamp01((y - P.y + 0.12) / 0.24))));
    } else {
      // reed plume: a few soft drooping tufts hanging from the tip
      const T = curve.getTangent(1);
      for (let k = 0; k < 5; k++) {
        const ang = (k / 5) * Math.PI * 2;
        const dir = new THREE.Vector3(Math.cos(ang) * 0.5 + T.x * 0.6 + lx * 0.6, -0.55 + T.y * 0.3, Math.sin(ang) * 0.5 + T.z * 0.6).normalize();
        const cone = new THREE.ConeGeometry(0.03, 0.2, 5);
        cone.translate(0, -0.1, 0);
        cone.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir));
        cone.translate(B.x, B.y + 0.01, B.z);
        parts.push(colorize(cone, C(REED.plume)));
      }
    }
    // two leaves arching out from the stalk
    for (let k = 0; k < 2; k++) {
      const u = 0.18 + k * 0.22 + r(i, 8 + k) * 0.1;
      const P = curve.getPoint(u);
      const ang = r(i, 10 + k) * Math.PI * 2;
      const L = hh * (0.35 + r(i, 12 + k) * 0.2);
      const end = new THREE.Vector3(P.x + Math.cos(ang) * L * 0.75, P.y + L * 0.2, P.z + Math.sin(ang) * L * 0.6);
      const ctl = new THREE.Vector3(P.x + Math.cos(ang) * L * 0.25, P.y + L * 0.6, P.z + Math.sin(ang) * L * 0.2);
      const leaf = ribbon(P, ctl, end, 0.04);
      parts.push(colorize(leaf, (y) => mix(C(REED.leaf), C(REED.leafDry), clamp01((y - P.y) / (L * 0.6)) * 0.7)));
    }
  }
  return merge(parts);
};
export const ReedClump: React.FC<{pos: V3; n?: number; h?: number; seed: number; t: number}> = ({pos, n = 9, h = 1.7, seed, t}) => {
  const g = useMemo(() => reedGeo(seed, n, h), [seed, n, h]);
  const sway = Math.sin(t * 1.3 + seed) * 0.03 + Math.sin(t * 2.9 + seed * 1.7) * 0.01;
  return (
    <group position={pos} rotation={[sway * 0.4, 0, sway]}>
      <mesh geometry={g} castShadow><meshStandardMaterial {...ORGANIC} side={THREE.DoubleSide} /></mesh>
    </group>
  );
};

/** Grass tufts scattered over an area, merged into one mesh, each standing on the terrain height `h`. */
const GRASS = {base: '#5E6A3A', tip: '#9A9A62', dry: '#B5A878'};
export const GrassTufts: React.FC<{id: string; x0: number; x1: number; z0: number; z1: number; n: number; h: HFn; size?: number; dry?: number; avoid?: (x: number, z: number) => boolean}> = ({id, x0, x1, z0, z1, n, h, size = 0.32, dry = 0.3, avoid}) => {
  const g = useMemo(() => {
    const parts: THREE.BufferGeometry[] = [];
    for (let i = 0; i < n; i++) {
      const x = x0 + hash(i, 1, id.length) * (x1 - x0), z = z0 + hash(i, 2, id.length) * (z1 - z0);
      if (avoid && avoid(x, z)) continue;
      const y = h(x, z);
      const blades = 6 + Math.floor(hash(i, 3, 5) * 5);
      const isDry = hash(i, 4, 6) < dry;
      for (let b = 0; b < blades; b++) {
        const ang = hash(i, b + 10, 7) * Math.PI * 2;
        const L = size * (0.55 + hash(i, b + 30, 8) * 0.7);
        const lean = 0.25 + hash(i, b + 50, 9) * 0.5;
        const A = new THREE.Vector3(x + Math.cos(ang) * 0.03, y - 0.02, z + Math.sin(ang) * 0.03);
        const end = new THREE.Vector3(x + Math.cos(ang) * L * lean, y + L, z + Math.sin(ang) * L * lean);
        const ctl = new THREE.Vector3(x + Math.cos(ang) * L * lean * 0.2, y + L * 0.7, z + Math.sin(ang) * L * lean * 0.2);
        const blade = ribbon(A, ctl, end, 0.022, 4);
        parts.push(colorize(blade, (yy) => mix(C(GRASS.base), C(isDry ? GRASS.dry : GRASS.tip), clamp01((yy - y) / L))));
      }
    }
    return merge(parts);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  return <mesh geometry={g} receiveShadow><meshStandardMaterial {...ORGANIC} side={THREE.DoubleSide} /></mesh>;
};

/** Small wildflowers (Galilee in spring: red anemones, yellow mustard, white chamomile) as tiny merged blobs on short stems. */
export const Wildflowers: React.FC<{id: string; x0: number; x1: number; z0: number; z1: number; n: number; h: HFn; avoid?: (x: number, z: number) => boolean}> = ({id, x0, x1, z0, z1, n, h, avoid}) => {
  const g = useMemo(() => {
    const parts: THREE.BufferGeometry[] = [];
    const cols = ['#B5463C', '#D9B84A', '#ECE6D4', '#B5463C'];
    for (let i = 0; i < n; i++) {
      const x = x0 + hash(i, 11, id.length) * (x1 - x0), z = z0 + hash(i, 12, id.length) * (z1 - z0);
      if (avoid && avoid(x, z)) continue;
      const y = h(x, z), sh = 0.05 + hash(i, 13, 2) * 0.07;
      const stem = new THREE.CylinderGeometry(0.006, 0.008, sh, 4);
      stem.translate(x, y + sh / 2, z);
      parts.push(colorize(stem, C('#5E6A3A')));
      const bloom = new THREE.IcosahedronGeometry(0.022 + hash(i, 14, 3) * 0.01, 1);
      bloom.scale(1, 0.55, 1);
      bloom.translate(x, y + sh, z);
      parts.push(colorize(bloom, C(cols[i % cols.length])));
    }
    return merge(parts);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  return <mesh geometry={g}><meshStandardMaterial {...ORGANIC} /></mesh>;
};

/** A boulder: noise-displaced smooth stone with a soft colour shift and an ink silhouette. */
export const Boulder: React.FC<{pos: V3; r?: number; color?: string; seed: number; squash?: number}> = ({pos, r = 0.5, color = '#8E8676', seed, squash = 0.65}) => {
  const g = useMemo(() => {
    const geo0 = new THREE.IcosahedronGeometry(1, 3);
    geo0.deleteAttribute('normal'); geo0.deleteAttribute('uv');
    const geo = mergeVertices(geo0);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const v = new THREE.Vector3(p.getX(i), p.getY(i), p.getZ(i));
      const n = fbm(v.x * 1.7 + seed, v.y * 1.7 + v.z * 1.3, seed, 4);
      v.multiplyScalar(0.78 + n * 0.5);
      v.y *= squash;
      if (v.y < -0.25) v.y = -0.25 - (v.y + 0.25) * 0.2;       // flat bottom sits in the ground
      p.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
    const c0 = C(color), cD = mix(c0, C('#2E2A24'), 0.35), cL = mix(c0, C('#E8E0CC'), 0.25);
    colorize(geo, (y, i) => mix(mix(cD, c0, sstep(-0.3, 0.1, y)), cL, sstep(0.15, 0.6, y) * 0.6 + (fbm(p.getX(i) * 3, p.getZ(i) * 3, seed + 4, 2) - 0.5) * 0.3));
    return {geo, hull: hullOf(geo, 0.035)};
  }, [color, seed, squash]);
  return (
    <group position={pos} scale={r} rotation={[0, seed * 1.7, 0]}>
      <mesh geometry={g.geo} castShadow receiveShadow><meshStandardMaterial {...ORGANIC} /></mesh>
      <mesh geometry={g.hull} material={hullMat()} />
    </group>
  );
};

/* ================= the Jordan valley at the baptism site ================= */
/** riverbank edge wobble along x (the far bank is not a ruler line) */
const farEdge = (x: number) => -4.35 + (fbm(x * 0.18, 3.1, 21, 3) - 0.5) * 0.5;
const nearEdge = (x: number) => 3.3 + (fbm(x * 0.2, 7.3, 22, 3) - 0.5) * 0.4;
/** the crowd stands on the far terrace at y 1.3 (x −5…7, z −6…−7.6): keep it flat there */
const flatZone = (x: number, z: number) => sstep(-7.5, -6, x) * (1 - sstep(8, 9.5, x)) * sstep(-8.6, -7.6, z) * (1 - sstep(-5.9, -5.4, z));
export const jordanH: HFn = (x, z) => {
  const fe = farEdge(x), ne = nearEdge(x);
  if (z > fe && z < ne) return -0.7;                                   // riverbed (under the opaque water)
  if (z >= ne) {                                                       // near bank
    const s = sstep(ne, ne + 1.2, z);
    return -0.7 + s * 1.55 + fbm(x * 0.3, z * 0.3, 4) * 0.25 * s;
  }
  // far side: bank slope → terrace → marl badlands
  const bank = sstep(fe, fe - 1.6, z);
  let y = -0.7 + bank * 2.0;
  const undul = (fbm(x * 0.25, z * 0.25, 5) - 0.5) * 0.35 * (1 - flatZone(x, z));
  y += undul * bank;
  // badlands: pale marl hills with steep layered faces and gullies (beyond z −12)
  const bl = sstep(-11.5, -17, z);
  const gully = ridged(x * 0.12, z * 0.09, 8);
  const mesa = Math.pow(sstep(0.25, 0.75, fbm(x * 0.07, z * 0.07, 9, 3)), 0.6);
  y += bl * (2.0 + mesa * 5.5) * (0.55 + gully * 0.65);
  return y;
};
const J = {
  mud: C('#6A6248'), wet: C('#7F775C'), sand: C('#C7B898'), sandL: C('#D6C9AB'), soil: C('#B3A381'),
  scrub: C('#6E7A4A'), scrubD: C('#56633A'), dry: C('#A49E73'), marl: C('#D3CBB6'), marlL: C('#E2DBC9'), marlD: C('#B5AA92'), gullyC: C('#A39678'),
};
const jordanCol: CFn = (x, z, y, slope) => {
  // wet mud band at the water
  if (y < 0.18) return mix(J.mud, J.wet, sstep(-0.3, 0.18, y));
  const fe = farEdge(x);
  const veg = fbm(x * 0.32, z * 0.32, 11, 4);                       // vegetation patches
  const fine = fbm(x * 1.6, z * 1.6, 12, 2);
  // marl: steep faces show the layered Lisan beds (light/dark strata), flat tops pale, gully floors darker
  const strata = 0.5 + 0.5 * Math.sin(y * 7.5 + fbm(x * 0.2, z * 0.2, 13) * 3);
  const marl = mix(mix(J.marlD, J.marl, strata), J.marlL, sstep(0.75, 1, strata) * 0.5);
  const isBadland = sstep(-11, -14, z);
  // the green strip of the Zor along the water (on both banks), thinning away from it
  const nearWater = z < fe ? sstep(fe - 9, fe - 1.2, z) : sstep(nearEdge(x) + 5, nearEdge(x) + 0.5, z);
  let c = mix(J.sand, J.soil, fine * 0.6);
  const greenK = sstep(0.42, 0.62, veg * (0.6 + nearWater * 0.6)) * (1 - slope * 0.7);
  c = mix(c, mix(J.scrubD, J.scrub, fine), greenK * 0.85);
  c = mix(c, J.dry, sstep(0.55, 0.75, fine) * (1 - greenK) * 0.5);
  // banks (owner 2026-12-09: no bare pale wall behind Christ): the Zor thicket covers the bank slopes down to the mud band —
  // dark green scrub with dry-grass patches; marl shows only in the badlands and in small eroded patches
  const bankSlope = (1 - isBadland) * sstep(0.25, 0.6, slope);
  const patch = sstep(0.62, 0.72, fbm(x * 0.5, y * 1.5, 14, 3));
  c = mix(c, mix(mix(J.scrubD, J.scrub, fine), J.dry, sstep(0.5, 0.8, veg) * 0.6), bankSlope * (1 - patch));
  c = mix(c, marl, Math.max(bankSlope * patch * 0.8, isBadland * Math.max(0.85, sstep(0.35, 0.7, slope))));
  c = mix(c, J.gullyC, isBadland * sstep(0.55, 0.9, slope) * 0.4);
  return c;
};

/** The far range: the long flat-topped Moab escarpment (seen east across the Jordan), carved by wadis, tan with lit ridges and
    dark gullies; fog fades it toward the sky haze. */
const moabH: HFn = (x, z) => {
  const d = sstep(-40, -58, z);
  const plateau = 15 + (fbm(x * 0.02, 1, 31, 2) - 0.5) * 4;
  const rise = d * plateau;
  const wadis = ridged(x * 0.05, z * 0.05, 32, 5);
  const top = Math.min(rise, plateau * (0.85 + fbm(x * 0.04, 2, 33, 2) * 0.15));
  return 1.5 + top * (0.62 + wadis * 0.42) + (fbm(x * 0.15, z * 0.15, 34, 3) - 0.5) * 1.2;
};
const M = {lo: C('#A8977A'), mid: C('#BCA987'), hi: C('#D3C3A2'), gully: C('#8C7C63')};
const moabCol: CFn = (x, z, y, slope) => {
  const k = clamp01(y / 16);
  const c = mix(mix(M.lo, M.mid, k * 1.4), M.hi, sstep(0.6, 1, k));
  return mix(c, M.gully, sstep(0.45, 0.85, slope) * 0.55);
};
/** the pale desert plain between the badlands and the escarpment */
const plainH: HFn = (x, z) => 2.6 + (fbm(x * 0.06, z * 0.06, 41, 3) - 0.5) * 1.4;
const plainCol: CFn = (x, z) => mix(C('#CDBF9F'), C('#BBAA88'), fbm(x * 0.08, z * 0.08, 42, 3));

/** All of the Jordan valley's land: banks, terrace, badlands, plain, the Moab escarpment; trees, reeds, grass, stones. */
export const JordanNature: React.FC<{t: number}> = ({t}) => (
  <group>
    <Terrain id="jordan-near" x0={-26} x1={26} z0={-20} z1={12} res={0.22} h={jordanH} col={jordanCol} />
    <Terrain id="jordan-plain" x0={-70} x1={70} z0={-44} z1={-19.5} res={1.2} h={plainH} col={plainCol} grain={8} />
    <Terrain id="jordan-moab" x0={-110} x1={110} z0={-62} z1={-38} res={1.0} h={moabH} col={moabCol} grain={10} />
    {/* the Zor thicket: Euphrates poplars + tamarisks on the far terrace (behind the crowd) and along the bank */}
    {[
      [-12.5, -8.4, 1.15, 1, 'poplar'], [-8.6, -9.6, 1.0, 2, 'tamarisk'], [-5.6, -8.9, 0.9, 3, 'tamarisk'], [-1.2, -10.4, 1.1, 4, 'poplar'],
      [1.8, -9.1, 0.95, 5, 'tamarisk'], [7.0, -10.4, 1.05, 6, 'poplar'], [8.3, -8.7, 1.0, 7, 'tamarisk'], [11.5, -9.4, 1.2, 8, 'poplar'],
      [15.5, -8.6, 1.0, 9, 'tamarisk'], [-16.5, -9.3, 1.1, 10, 'tamarisk'], [-20, -8.2, 1.2, 11, 'poplar'], [19.5, -9.8, 1.1, 12, 'tamarisk'],
      [-3.4, -12.6, 0.9, 13, 'tamarisk'], [9.8, -12.4, 0.9, 14, 'tamarisk'],
    ].filter(([x]) => (x as number) < -3.6 || (x as number) > 4.6).map(([x, z, s, sd, k]) => (
      <Tree key={sd as number} pos={[x as number, jordanH(x as number, z as number) - 0.05, z as number]} s={s as number} seed={sd as number} kind={k as TreeKind} t={t} rotY={(sd as number) * 0.7} />
    ))}
    {/* reeds + cattails crowding the water's edge on the far bank (rooted at the waterline) and on its slope */}
    {Array.from({length: 22}).map((_, i) => {
      const x = -19 + i * 1.75 + hash(i, 5, 1) * 0.7;
      if (x > -0.6 && x < 2.2) return null;                     // keep the gap behind Christ clear
      const z = farEdge(x) - 0.12 - hash(i, 6, 1) * 0.25;
      return <ReedClump key={`w${i}`} pos={[x, -0.02, z]} n={10} h={1.45} seed={40 + i} t={t} />;
    })}
    {Array.from({length: 18}).map((_, i) => {
      const x = -16 + i * 1.9 + hash(i, 7, 2) * 0.9, z = -5.85 - hash(i, 8, 2) * 0.5;
      if (x > -5 && x < 7.5) return null;                       // leave the crowd's spot open
      return <ReedClump key={`t${i}`} pos={[x, jordanH(x, z) - 0.03, z]} n={9} h={1.7} seed={i} t={t} />;
    })}
    {/* near-bank reeds that frame wide shots from the edges */}
    {[-7.2, -5.6, -4.3, 5.2, 6.6, 8.1].map((x, i) => <ReedClump key={`n${i}`} pos={[x, -0.02, nearEdge(x) + 0.1]} n={11} h={1.6} seed={70 + i} t={t} />)}
    {/* grass on the terrace (around the crowd) and the near bank */}
    <GrassTufts id="jordan-terrace" x0={-14} x1={16} z0={-8.8} z1={-5.6} n={420} h={jordanH} size={0.34} dry={0.45} />
    <GrassTufts id="jordan-nearbank" x0={-12} x1={12} z0={3.4} z1={6} n={260} h={jordanH} size={0.3} dry={0.35} />
    {/* stones at the water's edge */}
    {[[-6.8, 0.22, 1], [-3.1, 0.18, 2], [3.6, 0.2, 3], [7.4, 0.25, 4], [10.2, 0.2, 5], [-10.4, 0.24, 6]].map(([x, r, sd]) =>
      <Boulder key={sd} pos={[x, -0.02, farEdge(x) - 0.25]} r={r} color="#8A8070" seed={sd} />)}
  </group>
);

/* ================= the mountain in Galilee (Matthew 28:16) ================= */
export const galileeH: HFn = (x, z) => {
  const summit = 0.32 * Math.exp(-((x - 0.6) ** 2 / 2.5 + (z + 2.4) ** 2 / 1.5));
  const roll = (fbm(x * 0.18, z * 0.18, 51, 3) - 0.5) * 0.5 * sstep(1, 4, Math.hypot(x - 0.4, z + 1));
  const drop = -sstep(-7, -14, z) * 6.4;                                  // the hillside falls away toward the lake
  const side = (Math.abs(x) > 9 ? (Math.abs(x) - 9) * 0.18 : 0);
  return summit + roll * (1 + sstep(-5, -10, z)) + drop + side;
};
const G = {grass: C('#7F8C52'), grassL: C('#9CA466'), grassD: C('#66733F'), dry: C('#B4AA78'), lime: C('#CFC6AE'), dirt: C('#9C8A6A')};
const galileeCol: CFn = (x, z, y, slope) => {
  const n = fbm(x * 0.4, z * 0.4, 52, 4), f = fbm(x * 2.2, z * 2.2, 53, 2);
  let c = mix(mix(G.grassD, G.grass, n * 1.2), G.grassL, sstep(0.55, 0.8, f) * 0.5);
  c = mix(c, G.dry, sstep(0.58, 0.78, n) * 0.55);
  c = mix(c, G.lime, sstep(0.4, 0.8, slope) * 0.8);                       // limestone shows on steep ground
  // a worn footpath winding up to the summit
  const path = Math.abs(x - (0.6 + Math.sin(z * 0.45) * 1.4) * 1) < 0.35 && z > -2 && z < 9 ? 1 : 0;
  return mix(c, G.dirt, path * 0.55);
};
const golanH: HFn = (x, z) => {
  const d = sstep(-52, -62, z);
  return -6 + d * (13 + (fbm(x * 0.03, 3, 61, 2) - 0.5) * 2) * (0.75 + ridged(x * 0.06, z * 0.06, 62, 4) * 0.3);
};
const golanCol: CFn = (x, z, y, slope) => mix(mix(C('#7E8A66'), C('#9AA07A'), clamp01((y + 6) / 14)), C('#6B6A55'), sstep(0.5, 0.9, slope) * 0.5);
const nearPeople = (x: number, z: number) =>
  [[0.6, -2.2], [2.2, -1.2], [-1.6, -1.4], [-0.9, 0.6], [1.5, 0.9]].some(([px, pz]) => Math.hypot(x - px, z - pz) < 0.55);

export const GalileeNature: React.FC<{t: number}> = ({t}) => (
  <group>
    <Terrain id="galilee-hill" x0={-22} x1={22} z0={-16} z1={10} res={0.22} h={galileeH} col={galileeCol} />
    {/* the lake far below and its far shore: the long flat Golan plateau */}
    <mesh position={[0, -6.05, -40]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[220, 60]} />
      <meshStandardMaterial color="#5E8399" roughness={0.6} metalness={0} />
    </mesh>
    <Terrain id="galilee-golan" x0={-120} x1={120} z0={-70} z1={-50} res={1.2} h={golanH} col={golanCol} grain={10} />
    {/* basalt boulders and pale limestone outcrops */}
    {[[-3.2, -2.6, 0.55, 1, '#4E4A46'], [3.9, -3.4, 0.7, 2, '#57524C'], [-1.7, -5.6, 0.45, 3, '#4E4A46'], [5.6, -1.4, 0.5, 4, '#C8BFA8'],
      [-5.2, -0.8, 0.6, 5, '#57524C'], [2.1, -6.4, 0.4, 6, '#C8BFA8'], [-6.8, -4.2, 0.8, 7, '#C8BFA8'], [7.2, -4.8, 0.65, 8, '#4E4A46']].map(([x, z, r, sd, c]) =>
      <Boulder key={sd as number} pos={[x as number, galileeH(x as number, z as number) - 0.05, z as number]} r={r as number} color={c as string} seed={(sd as number) + 20} />)}
    {/* a few olive trees on the slopes */}
    {[[-7.5, -6.5, 1.0, 31], [8.4, -7.2, 1.1, 32], [-10.5, -3.0, 1.2, 33], [11, -2.0, 1.0, 34]].map(([x, z, s, sd]) =>
      <Tree key={sd} pos={[x, galileeH(x, z) - 0.05, z]} s={s} seed={sd} kind="olive" t={t} rotY={sd} />)}
    <GrassTufts id="galilee-grass" x0={-8} x1={9} z0={-7} z1={4} n={650} h={galileeH} size={0.26} dry={0.25} avoid={nearPeople} />
    <Wildflowers id="galilee-flowers" x0={-7} x1={8} z0={-6.5} z1={3.5} n={520} h={galileeH} avoid={nearPeople} />
  </group>
);
