/* David vs Goliath v3 — the Valley of Elah as a real 3D set (camera_plan_v3.md §3; src/lore/03 landscapes; scene-detail).
   1 Sam 17:1–3: the Philistines camped on one hill, Israel on the hill opposite, "with a valley between them"; 17:40 the brook.
   Coordinates are LIVING (X across: Israel −X = screen-left, Philistines +X = screen-right; Z away from the main camera; Y up);
   `to3` turns them into three.js. Everything here is pure + seeded (no Math.random).
   Look: low ROUNDED limestone hills of the Shephelah (never pyramids), a flat valley floor of dry late-spring grass, a narrow
   wadi with a trickle of water over smooth pale stones, terebinths (Elah = terebinth), scrub, limestone outcrops, two camps of
   tents with standards, one hard late-morning sun. */
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {PaintedMat, InkHull, ContactAO, PAINTED_PRESETS, type PaintedPreset} from '../../engine/PaintedLight';
import {CanopyTree, FarRange} from '../../engine/NatureKit';
import {InkCylinder, Ink, type V3} from '../../engine/Stylized3DEnvironment';
import {to3} from '../../engine/world/World3D';

/* ---------------- deterministic noise ---------------- */
const hash2 = (x: number, y: number, s = 0) => { const h = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return h - Math.floor(h); };
const vnoise = (x: number, y: number, s = 0) => {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi, s), b = hash2(xi + 1, yi, s), c = hash2(xi, yi + 1, s), d = hash2(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
export const fbm2 = (x: number, y: number, s = 0, oct = 4) => { let a = 0, w = 0.5, f = 1, n = 0; for (let i = 0; i < oct; i++) { a += w * vnoise(x * f, y * f, s + i * 13); n += w; w *= 0.5; f *= 2.03; } return a / n; };
export const h01 = (i: number, s = 0) => hash2(i * 0.731 + 0.13, s * 1.37 + 0.71, 3);
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const sstep = (a: number, b: number, x: number) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };

/* ---------------- the ground ---------------- */
/** the brook's centre line (X) along the valley */
export const brookX = (Z: number) => -6.5 + 2.0 * Math.sin(Z * 0.085 + 0.6) + 1.0 * Math.sin(Z * 0.21 + 1.3);
export const BROOK_W = 1.3;
/** valley floor half-width, the camp shelves (|X| 24–36, ~4 m up) and the hills above them */
export const CAMP_Y = 4.2;
export function elahH(X: number, Z: number): number {
  const d = Math.abs(X), side = X < 0 ? 0.92 : 1.08;
  // the hills fall away in a long natural shoulder toward the valley mouth (Z < 0) instead of ending in a cut (owner 2026-12-18)
  const shoulder = 0.28 + 0.72 * sstep(-75, 4, Z);
  let h = CAMP_Y * sstep(13, 23.5, d) + 30 * side * shoulder * Math.pow(sstep(37, 115, d), 1.15);
  // broad undulation on the hills, a whisper on the floor and the shelves
  h += (fbm2(X * 0.025, Z * 0.025, 5) - 0.5) * 9 * shoulder * sstep(36, 80, d);
  h += (fbm2(X * 0.09, Z * 0.09, 7) - 0.5) * (0.25 + 0.9 * sstep(14, 40, d));
  // the wadi: a narrow channel with soft banks
  const bd = (X - brookX(Z)) / BROOK_W;
  h -= 0.5 * Math.exp(-bd * bd) * (1 - sstep(10, 18, d));
  return h;
}
/** the water surface height in the brook */
export const BROOK_Y = -0.3;

const col = (h: string) => new THREE.Color(h);
const C = {
  floorDry: col('#BFAE72'), floorGreen: col('#97A05E'), straw: col('#D2BE82'), gravel: col('#CFC6AC'), mud: col('#8E7E5E'),
  slope: col('#A99A66'), lime: col('#D7CDB2'), scrubShade: col('#7E8352'), camp: col('#C2AC84'),
};
/** non-uniform axis: dense near the action, sparse far away */
const axis = (a: number, b: number, denseA: number, denseB: number, fine: number, coarse: number) => {
  const out: number[] = [];
  let x = a;
  while (x < b) {
    out.push(x);
    const inside = x >= denseA && x <= denseB;
    const dd = inside ? 0 : Math.min(Math.abs(x - denseA), Math.abs(x - denseB));
    x += inside ? fine : Math.min(coarse, fine + dd * 0.08);
  }
  out.push(b);
  return out;
};
const groundColor = (X: number, Z: number, h: number): THREE.Color => {
  const d = Math.abs(X);
  const n1 = fbm2(X * 0.11, Z * 0.11, 21), n2 = fbm2(X * 0.5, Z * 0.5, 22), n3 = fbm2(X * 0.04, Z * 0.04, 23);
  const c = C.floorDry.clone().lerp(C.floorGreen, sstep(0.45, 0.7, n1) * 0.8).lerp(C.straw, sstep(0.55, 0.8, n2) * 0.35);
  // the slopes: more stone, scrub shade in patches
  const sl = sstep(14, 26, d);
  c.lerp(C.slope.clone().lerp(C.scrubShade, sstep(0.55, 0.75, n1) * 0.45).lerp(C.lime, sstep(0.6, 0.82, n3) * 0.55), sl * 0.85);
  // camp shelves: trampled earth
  const shelf = sstep(22, 25, d) * (1 - sstep(34, 38, d));
  c.lerp(C.camp, shelf * 0.55 * (0.6 + 0.4 * n2));
  // the wadi: gravel bed + a darker damp margin
  const bd = Math.abs(X - brookX(Z)) / BROOK_W;
  c.lerp(C.mud, Math.exp(-((bd - 1.2) ** 2) * 3) * 0.35 * (1 - sl)).lerp(C.gravel, Math.exp(-bd * bd * 1.6) * (1 - sl));
  // a touch of value variation everywhere (painted, not noisy)
  c.multiplyScalar(0.94 + 0.1 * n2 + 0.02 * h / 30);
  return c;
};

const Terrain: React.FC = () => {
  const geo = useMemo(() => {
    const xs = axis(-170, 170, -40, 40, 0.42, 4.5), zs = axis(-150, 300, -12, 70, 0.42, 5);   // starts well behind Z=0 so no hill ends in a cut-off edge (owner 2026-12-18: the 0:12 hill)
    const nx = xs.length, nz = zs.length;
    const pos = new Float32Array(nx * nz * 3), cols = new Float32Array(nx * nz * 3);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const X = xs[i], Z = zs[j], h = elahH(X, Z), k = (j * nx + i) * 3;
      const p = to3(X, Z, h);
      pos[k] = p[0]; pos[k + 1] = p[1]; pos[k + 2] = p[2];
      const c = groundColor(X, Z, h); cols[k] = c.r; cols[k + 1] = c.g; cols[k + 2] = c.b;
    }
    const idx: number[] = [];
    for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <mesh geometry={geo} receiveShadow>
      <PaintedMat color="#FFFFFF" premuted vertexColors tex="grass" texMetres={3.2} texAmt={0.8} side={THREE.DoubleSide} groundAO={0} />
    </mesh>
  );
};

/* ---------------- the brook: a shallow trickle with a glinting surface ---------------- */
const Brook: React.FC<{t: number}> = ({t}) => {
  const geo = useMemo(() => {
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    const Zs: number[] = []; for (let Z = -12; Z <= 110; Z += 0.5) Zs.push(Z);
    Zs.forEach((Z, j) => {
      const w = 0.62 + 0.18 * Math.sin(Z * 0.37) + 0.1 * Math.sin(Z * 1.1);
      const x = brookX(Z);
      const a = to3(x - w, Z, BROOK_Y), b = to3(x + w, Z, BROOK_Y);
      pos.push(...a, ...b); uv.push(0, Z, 1, Z);
      if (j) { const k = j * 2; idx.push(k - 2, k, k - 1, k - 1, k, k + 1); }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals();
    return g;
  }, []);
  // flowing glints: a small seeded set of bright flecks travelling downstream (toward the camera, −Z)
  const flecks = Array.from({length: 70}).map((_, i) => {
    const Z = 60 - (((t * 0.55 + h01(i, 1) * 72) % 72));
    const x = brookX(Z) + (h01(i, 2) - 0.5) * 0.9;
    const tw = 0.5 + 0.5 * Math.sin(t * (3 + h01(i, 3) * 4) + i);
    return {p: to3(x, Z, BROOK_Y + 0.01), s: 0.05 + 0.1 * h01(i, 4), o: 0.25 + 0.6 * tw};
  });
  return (
    <group>
      <mesh geometry={geo} renderOrder={1}>
        <meshStandardMaterial color="#6F9C9E" roughness={0.12} metalness={0.15} transparent opacity={0.78} depthWrite={false} />
      </mesh>
      {flecks.map((f, i) => (
        <mesh key={i} position={f.p} rotation={[-Math.PI / 2, 0, h01(i, 5) * 3]} renderOrder={2}>
          <planeGeometry args={[f.s * 2.2, f.s * 0.5]} />
          <meshBasicMaterial color="#F4FAF6" transparent opacity={f.o} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
};

/* ---------------- stones: smooth brook pebbles (instanced) + limestone rocks with an ink silhouette ---------------- */
const pebbleGeo = (seed: number, detail = 2, squash = 0.62) => {
  const g = new THREE.IcosahedronGeometry(1, detail);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const n = 1 + 0.12 * (fbm2(x * 1.7 + seed, z * 1.7 + y, seed, 2) - 0.5);
    p.setXYZ(i, x * n * 1.15, y * n * squash, z * n);
  }
  g.computeVertexNormals();
  return g;
};
const rockGeo = (seed: number) => {
  const g = new THREE.IcosahedronGeometry(1, 3);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const n = 0.78 + 0.45 * fbm2(x * 1.3 + seed * 3.1, z * 1.3 + y * 1.1, seed, 3);
    // limestone: flattened top, a step (bedding) and a heavier base
    const yy = y > 0.35 ? 0.35 + (y - 0.35) * 0.45 : y;
    p.setXYZ(i, x * n * 1.25, Math.max(-0.35, yy * n * 0.75), z * n);
  }
  g.computeVertexNormals();
  return g;
};
type Placed = {X: number; Z: number; s: number; r: number; tone: number};
/** brook pebbles: smooth, pale, many sizes (the five come from here) — on the gravel bed and just under the water */
export const PEBBLES: Placed[] = (() => {
  const out: Placed[] = [];
  for (let i = 0; i < 520; i++) {
    const Z = -6 + h01(i, 11) * 60;
    const off = (h01(i, 12) - 0.5) * BROOK_W * 2.6;
    out.push({X: brookX(Z) + off, Z, s: 0.035 + 0.09 * h01(i, 13) ** 1.6, r: h01(i, 14) * 6.28, tone: h01(i, 15)});
  }
  return out;
})();
const Pebbles: React.FC<{list: Placed[]}> = ({list}) => {
  const {geo, mesh} = useMemo(() => {
    const geo = pebbleGeo(3);
    return {geo, mesh: null};
  }, []);
  void mesh;
  const ref = React.useRef<THREE.InstancedMesh>(null);
  React.useLayoutEffect(() => {
    const m = ref.current; if (!m) return;
    const o = new THREE.Object3D(), c = new THREE.Color();
    list.forEach((p, i) => {
      const y = Math.max(elahH(p.X, p.Z), BROOK_Y - 0.06);
      o.position.set(...to3(p.X, p.Z, y + p.s * 0.25));
      o.rotation.set(0, p.r, (p.tone - 0.5) * 0.3);
      o.scale.setScalar(p.s);
      o.updateMatrix(); m.setMatrixAt(i, o.matrix);
      c.set(p.tone > 0.66 ? '#E2DCCB' : p.tone > 0.33 ? '#CBC2AC' : '#B2A88F');
      m.setColorAt(i, c);
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[geo, undefined, list.length]} castShadow receiveShadow>
      <meshStandardMaterial color="#FFFFFF" roughness={0.55} metalness={0} />
    </instancedMesh>
  );
};
export const ROCKS: Placed[] = (() => {
  const out: Placed[] = [];
  let i = 0, tries = 0;
  while (out.length < 70 && tries < 900) {
    tries++;
    const side = h01(tries, 31) < 0.5 ? -1 : 1;
    const X = side * (11 + h01(tries, 32) * 48), Z = 2 + h01(tries, 33) * 85;
    // keep the duel ground, the brook and the camp walkways clear
    if (Math.abs(X) < 15 && Z < 40) continue;
    if (Math.abs(X - brookX(Z)) < 2.5) continue;
    out.push({X, Z, s: 0.35 + 1.1 * h01(tries, 34) ** 2, r: h01(tries, 35) * 6.28, tone: h01(tries, 36)});
    i++;
  }
  return out;
})();
const Rock: React.FC<{p: Placed; seed: number}> = ({p, seed}) => {
  const geo = useMemo(() => rockGeo(seed % 7), [seed]);
  const y = elahH(p.X, p.Z);
  return (
    <group position={to3(p.X, p.Z, y - 0.12 * p.s)} rotation={[0, p.r, 0]} scale={p.s}>
      <mesh geometry={geo} castShadow receiveShadow><PaintedMat color={p.tone > 0.5 ? '#D6CCB2' : '#C4B898'} tex="rock" texMetres={1.4} /></mesh>
      <InkHull geometry={geo} w={0.022 / p.s} />
    </group>
  );
};

/* ---------------- scrub (instanced dark clumps: thorny burnet, sage) ---------------- */
const SCRUB: Placed[] = (() => {
  const out: Placed[] = [];
  for (let i = 0; out.length < 420 && i < 3000; i++) {
    const side = h01(i, 41) < 0.5 ? -1 : 1;
    const X = side * (8 + h01(i, 42) * 75), Z = -4 + h01(i, 43) * 120;
    if (Math.abs(X) < 14 && Z < 36) continue;
    if (Math.abs(X) > 22 && Math.abs(X) < 36 && Z < 70 && h01(i, 46) < 0.8) continue;   // the camps are trampled
    if (fbm2(X * 0.08, Z * 0.08, 44) < 0.45) continue;                                   // clumps, not an even sprinkle
    out.push({X, Z, s: 0.22 + 0.4 * h01(i, 45), r: h01(i, 47) * 6.28, tone: h01(i, 48)});
  }
  return out;
})();
const Scrub: React.FC = () => {
  const geo = useMemo(() => pebbleGeo(9, 1, 0.7), []);
  const ref = React.useRef<THREE.InstancedMesh>(null);
  React.useLayoutEffect(() => {
    const m = ref.current; if (!m) return;
    const o = new THREE.Object3D(), c = new THREE.Color();
    SCRUB.forEach((p, i) => {
      o.position.set(...to3(p.X, p.Z, elahH(p.X, p.Z) + p.s * 0.35));
      o.rotation.set(0, p.r, 0); o.scale.set(p.s * 1.2, p.s, p.s * 1.1);
      o.updateMatrix(); m.setMatrixAt(i, o.matrix);
      c.set(p.tone > 0.6 ? '#6E7448' : p.tone > 0.3 ? '#5E6A40' : '#8A8650'); m.setColorAt(i, c);
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[geo, undefined, SCRUB.length]} castShadow receiveShadow>
      <meshToonMaterial color="#FFFFFF" />
    </instancedMesh>
  );
};

/* ---------------- camps: tents + standards ---------------- */
type Tent = {X: number; Z: number; w: number; d: number; h: number; rot: number; kind: 'goat' | 'linen'; seed: number};
const tentsFor = (side: -1 | 1): Tent[] => {
  const out: Tent[] = [];
  for (let i = 0; i < 26; i++) {
    const X = side * (26 + h01(i, side > 0 ? 51 : 61) * 11), Z = 10 + i * 3.4 + (h01(i, side > 0 ? 52 : 62) - 0.5) * 2.4;
    out.push({X, Z, w: 2.6 + h01(i, 53) * 1.6, d: 2.2 + h01(i, 54) * 1.2, h: 1.6 + h01(i, 55) * 0.5, rot: (h01(i, 56) - 0.5) * 0.6 + (side > 0 ? 0.2 : -0.2),
      kind: side < 0 ? 'goat' : 'linen', seed: i});
  }
  return out;
};
export const TENTS_ISRAEL = tentsFor(-1), TENTS_PHILISTIA = tentsFor(1);
const TentMesh: React.FC<{tent: Tent}> = ({tent}) => {
  const geo = useMemo(() => {
    // a ridge tent: two sloping roof panels that reach almost to the ground + closed gable ends (one corner open)
    const {w, d, h} = tent, e = 0.25;
    const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(-w / 2 + e, 0.35); s.lineTo(0, h); s.lineTo(w / 2 - e, 0.35); s.lineTo(w / 2, 0); s.lineTo(-w / 2, 0);
    const g = new THREE.ExtrudeGeometry(s, {depth: d, bevelEnabled: false});
    g.translate(0, 0, -d / 2);
    return g;
  }, [tent]);
  const y = elahH(tent.X, tent.Z);
  const base = tent.kind === 'goat' ? '#4E4036' : '#D9CCAE', stripe = tent.kind === 'goat' ? '#3A2E26' : '#9A4A34';
  return (
    <group position={to3(tent.X, tent.Z, y - 0.05)} rotation={[0, tent.rot, 0]}>
      <mesh geometry={geo} castShadow receiveShadow><PaintedMat color={base} tex="plaster" texMetres={1.2} /><Ink w={3.2} /></mesh>
      {/* a woven stripe along the ridge */}
      <mesh position={[0, tent.h - 0.16, 0]}><boxGeometry args={[0.18, 0.1, tent.d + 0.02]} /><PaintedMat color={stripe} /></mesh>
      {/* the dark open doorway at the front gable */}
      <mesh position={[0, 0.42, tent.d / 2 + 0.01]}><planeGeometry args={[0.55, 0.8]} /><meshBasicMaterial color="#1E1712" /></mesh>
      {/* guy ropes + pegs */}
      {[-1, 1].map((sx) => (
        <mesh key={sx} position={[sx * (tent.w / 2 + 0.35), 0.18, 0]} rotation={[0, 0, sx * 0.9]}><cylinderGeometry args={[0.012, 0.012, 0.75, 4]} /><meshBasicMaterial color="#3A2E22" /></mesh>
      ))}
    </group>
  );
};
/** a camp standard: a pole with a cloth pennant that lifts in the wind (seeded, eased — not a sine wobble on a hanging thing:
 *  the pennant is fixed to the pole along its whole edge and only its free end flutters) */
const Standard: React.FC<{X: number; Z: number; color: string; t: number; seed: number; h?: number}> = ({X, Z, color, t, seed, h = 5.2}) => {
  const y = elahH(X, Z);
  const geo = useMemo(() => new THREE.PlaneGeometry(1.4, 0.7, 10, 2), []);
  const p = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const u = (p.getX(i) + 0.7) / 1.4;
    const yy = (i % 11 === 0 ? 0 : 0) + p.getY(i);
    const z = u * u * 0.22 * Math.sin(t * 5.2 + u * 5 + seed) + u * 0.12 * Math.sin(t * 2.1 + seed);
    p.setXYZ(i, p.getX(i), yy - u * 0.12, z);
  }
  p.needsUpdate = true;
  geo.computeVertexNormals();
  return (
    <group position={to3(X, Z, y)}>
      <InkCylinder pos={[0, h / 2, 0]} r={0.045} h={h} color="#5A4230" kind="painted" tex="wood" />
      <mesh geometry={geo} position={[0.72, h - 0.5, 0]}><meshToonMaterial color={color} side={THREE.DoubleSide} /></mesh>
    </group>
  );
};

/* ---------------- trees: terebinths (Pistacia) on the floor edges and the slopes, a few on the far hills ---------------- */
export const TREES: {X: number; Z: number; s: number; seed: number}[] = [
  {X: -17, Z: 21, s: 1.15, seed: 3}, {X: 19.5, Z: 26, s: 1.25, seed: 7}, {X: -21, Z: 44, s: 1.3, seed: 11}, {X: 15.5, Z: 52, s: 1.1, seed: 13},
  {X: -12.5, Z: 60, s: 1.2, seed: 17}, {X: 10, Z: 78, s: 1.3, seed: 19}, {X: -40, Z: 18, s: 1.2, seed: 23}, {X: 41, Z: 30, s: 1.15, seed: 29},
  {X: -46, Z: 62, s: 1.4, seed: 31}, {X: 52, Z: 70, s: 1.35, seed: 37}, {X: -9, Z: 95, s: 1.2, seed: 41}, {X: 22, Z: 96, s: 1.3, seed: 43},
  {X: -30, Z: 88, s: 1.3, seed: 47}, {X: 62, Z: 40, s: 1.4, seed: 53}, {X: -60, Z: 34, s: 1.3, seed: 59},
];

/* ---------------- the whole set ---------------- */
export type ElahOpts = {t: number; /** hide pieces a close shot never sees (speed) */ near?: boolean; trees?: boolean; camps?: boolean;
  /** the camp standards (default on; a close shot turns them off when a pole would stand behind a head) */ standards?: boolean};
export const ElahSet3D: React.FC<ElahOpts> = ({t, trees = true, camps = true, standards = true}) => (
  <group>
    <Terrain />
    <Brook t={t} />
    <Pebbles list={PEBBLES} />
    <Scrub />
    {ROCKS.map((r, i) => <Rock key={i} p={r} seed={i} />)}
    {trees && TREES.map((tr) => <CanopyTree key={tr.seed} pos={to3(tr.X, tr.Z, elahH(tr.X, tr.Z) - 0.05)} s={tr.s} seed={tr.seed} kind="terebinth" t={t} />)}
    {camps && TENTS_ISRAEL.map((tn) => <TentMesh key={`i${tn.seed}`} tent={tn} />)}
    {camps && TENTS_PHILISTIA.map((tn) => <TentMesh key={`p${tn.seed}`} tent={tn} />)}
    {camps && standards && [0, 1, 2].map((i) => <Standard key={`ps${i}`} X={24.5 + i * 3} Z={14 + i * 17} color="#9A2E22" t={t} seed={i} />)}
    {camps && standards && [0, 1].map((i) => <Standard key={`is${i}`} X={-25 - i * 4} Z={16 + i * 20} color="#2E4A6A" t={t} seed={i + 7} h={4.6} />)}
    {/* the rounded hills down the valley, paling into the haze (aerial perspective) */}
    <FarRange z={-230} x0={-260} x1={260} amp={14} base={2} seed={4} color="#9C9472" haze="#E4EEF2" hazeK={0.45} />
    <FarRange z={-300} x0={-320} x1={320} amp={18} base={4} seed={9} color="#B2AE98" haze="#E4EEF2" hazeK={0.62} />
  </group>
);

/** ContactAO for a prop on the valley floor */
export const GroundAO: React.FC<{X: number; Z: number; size: [number, number]; opacity?: number}> = ({X, Z, size, opacity}) => (
  <ContactAO pos={to3(X, Z, elahH(X, Z))} size={size} opacity={opacity} />
);

/** the painted preset for the valley: a hard late-morning sun from the upper LEFT (Israel's side), deep blue sky, long haze */
export const ELAH_P: PaintedPreset = {...PAINTED_PRESETS.noon, keyDir: [-0.55, 0.72, 0.42] as V3, keyI: 3.2, fogNear: 28, fogFar: 230, fogAmt: 0.82, clouds: 0.22};

/* ---------------- tents as volumes: who is hidden by one, who stands inside one (re-cut 2026-12-21) ---------------- */
const TENT_VOL = [...TENTS_ISRAEL, ...TENTS_PHILISTIA].map((tn) => ({...tn, y: elahH(tn.X, tn.Z) - 0.05, c: Math.cos(tn.rot), s: Math.sin(tn.rot), R: Math.hypot(tn.w, tn.d) / 2 + 0.4}));
/** the height of a tent's canvas above three-point (x, z) (−1 = not under this tent); `m` grows the footprint */
const tentTop = (tn: typeof TENT_VOL[number], x: number, z: number, m: number) => {
  const dx = x - tn.X, dz = z + tn.Z;
  const lx = dx * tn.c - dz * tn.s, lz = dx * tn.s + dz * tn.c;
  const hw = tn.w / 2 + m, hd = tn.d / 2 + m;
  if (Math.abs(lx) >= hw || Math.abs(lz) >= hd) return -1;
  return tn.y + tn.h * (1 - Math.abs(lx) / hw) + m;
};
/** a point of the ground inside a tent's footprint (grown by `m` metres)? */
export const inTent = (X: number, Z: number, m = 0.3) => TENT_VOL.some((tn) => tentTop(tn, X, -Z, m) >= 0);
/** is the three-point `p` hidden from the lens at `from` by a tent's canvas? */
export const tentBlocks = (from: V3, p: V3) => {
  const ax = p[0] - from[0], ay = p[1] - from[1], az = p[2] - from[2], L2 = ax * ax + az * az;
  if (L2 < 0.01) return false;
  const L = Math.sqrt(L2);
  for (const tn of TENT_VOL) {
    const u0 = ((tn.X - from[0]) * ax + (-tn.Z - from[2]) * az) / L2;
    if (u0 < -0.05 || u0 > 1.05) continue;
    const cx = from[0] + ax * u0 - tn.X, cz = from[2] + az * u0 + tn.Z;
    if (cx * cx + cz * cz > tn.R * tn.R) continue;
    const du = tn.R / L;
    for (let i = 0; i <= 10; i++) {
      const u = u0 - du + (2 * du * i) / 10;
      if (u <= 0.01 || u >= 0.985) continue;
      const top = tentTop(tn, from[0] + ax * u, from[2] + az * u, 0.05);
      if (top >= 0 && from[1] + ay * u < top) return true;
    }
  }
  return false;
};

/* ---------------- the camp floor up close: dry grass tufts + small stones on the trodden earth (re-cut 2026-12-21) ----------------
   The camp shelf was one flat tone in a close shot (owner: "make sure grass texture and all else is good there"). Grass grows in
   CLUMPS with bare earth between, thinner where men walk (`path`), never inside a tent. Tiny things get no ink hull. */
export const CampGround: React.FC<{x0: number; x1: number; z0: number; z1: number; seed?: number; per?: number; path?: {Z: number; half: number}}> =
  ({x0, x1, z0, z1, seed = 3, per = 3.2, path}) => {
  const {blades, stones} = useMemo(() => {
    const blades: {X: number; Z: number; h: number; lean: number; dir: number; tone: number}[] = [];
    const stones: {X: number; Z: number; s: number; r: number; tone: number}[] = [];
    const n = Math.round((x1 - x0) * (z1 - z0) * per);
    for (let i = 0; i < n; i++) {
      const X = x0 + h01(i, seed * 7 + 1) * (x1 - x0), Z = z0 + h01(i, seed * 7 + 2) * (z1 - z0);
      if (inTent(X, Z, 0.15)) continue;
      // patchy: more grass where the big noise says so, almost none on the walked line
      const patch = fbm2(X * 0.45, Z * 0.45, 31 + seed);
      if (h01(i, seed * 7 + 3) > 0.25 + 1.3 * Math.max(0, patch - 0.38)) continue;
      if (path && Math.abs(Z - path.Z) < path.half && h01(i, seed * 7 + 4) > 0.18) continue;
      const big = h01(i, seed * 7 + 5) > 0.88 ? 1.7 : 1;
      const m = 5 + Math.floor(h01(i, seed * 7 + 6) * 4);
      for (let j = 0; j < m; j++) {
        const a = h01(i * 13 + j, seed + 9) * 6.28, r = 0.012 + h01(i * 13 + j, seed + 10) * 0.07 * big;
        blades.push({X: X + Math.cos(a) * r, Z: Z + Math.sin(a) * r, h: (0.09 + 0.16 * h01(i * 13 + j, seed + 11)) * big, lean: 0.1 + 0.4 * h01(i * 13 + j, seed + 12), dir: a, tone: h01(i * 13 + j, seed + 13)});
      }
    }
    const ns = Math.round((x1 - x0) * (z1 - z0) * 0.9);
    for (let i = 0; i < ns; i++) {
      const X = x0 + h01(i, seed * 5 + 21) * (x1 - x0), Z = z0 + h01(i, seed * 5 + 22) * (z1 - z0);
      if (inTent(X, Z, 0.1)) continue;
      stones.push({X, Z, s: 0.018 + 0.05 * h01(i, seed * 5 + 23) ** 2, r: h01(i, seed * 5 + 24) * 6.28, tone: h01(i, seed * 5 + 25)});
    }
    return {blades, stones};
  }, [x0, x1, z0, z1, seed, per, path?.Z, path?.half]);
  const bladeGeo = useMemo(() => { const g = new THREE.ConeGeometry(0.011, 1, 4, 1); g.translate(0, 0.5, 0); return g; }, []);
  const stoneGeo = useMemo(() => new THREE.IcosahedronGeometry(1, 1), []);
  const bRef = React.useRef<THREE.InstancedMesh>(null), sRef = React.useRef<THREE.InstancedMesh>(null);
  React.useLayoutEffect(() => {
    const o = new THREE.Object3D(), c = new THREE.Color();
    const b = bRef.current;
    if (b) {
      blades.forEach((p, i) => {
        o.position.set(...to3(p.X, p.Z, elahH(p.X, p.Z) - 0.01));
        o.rotation.set(0, 0, 0); o.rotateY(p.dir); o.rotateZ(p.lean);
        o.scale.set(1, p.h, 1); o.updateMatrix(); b.setMatrixAt(i, o.matrix);
        c.set(p.tone > 0.66 ? '#B9A968' : p.tone > 0.33 ? '#8E8A4E' : '#747C46'); b.setColorAt(i, c);
      });
      b.instanceMatrix.needsUpdate = true; if (b.instanceColor) b.instanceColor.needsUpdate = true;
    }
    const st = sRef.current;
    if (st) {
      stones.forEach((p, i) => {
        o.position.set(...to3(p.X, p.Z, elahH(p.X, p.Z) + p.s * 0.2));
        o.rotation.set(0, p.r, 0); o.scale.set(p.s * 1.25, p.s * 0.6, p.s); o.updateMatrix(); st.setMatrixAt(i, o.matrix);
        c.set(p.tone > 0.6 ? '#D6CDB4' : p.tone > 0.3 ? '#BDB296' : '#A89C82'); st.setColorAt(i, c);
      });
      st.instanceMatrix.needsUpdate = true; if (st.instanceColor) st.instanceColor.needsUpdate = true;
    }
  });
  return (
    <group>
      {blades.length > 0 && <instancedMesh ref={bRef} args={[bladeGeo, undefined, blades.length]}><meshToonMaterial color="#FFFFFF" /></instancedMesh>}
      {stones.length > 0 && <instancedMesh ref={sRef} args={[stoneGeo, undefined, stones.length]} receiveShadow><meshToonMaterial color="#FFFFFF" /></instancedMesh>}
    </group>
  );
};
