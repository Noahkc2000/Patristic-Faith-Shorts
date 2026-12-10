/* NATURE KIT v2 — opt-in upgrades for stylized 3D nature (assessment 2026-12-09). Nothing here changes an existing piece:
   old videos keep TrinityNature's Tree / Wildflowers / Boulder; new scenes may use these instead.

   Why (moment_v2 frame review):
   • Trees read as "broccoli / mushrooms": every foliage lump had its own sphere normals AND its own ink hull, so each lump
     shaded and outlined separately. Studio fix (Ghibli-style 3D foliage, Genshin, Sable): SPHERICAL NORMAL TRANSFER — every
     foliage vertex takes most of its normal from the whole canopy's envelope, so the canopy shades as ONE soft mass with a
     sunlit side and a shadow side; small leaf cards on the surface break the silhouette; one soft coloured outline (dark leaf
     colour, not black) only on the outside.
   • Flowers read as mushrooms: a flattened ball on a stem. Real anemones/chamomile are open CUPS of petals facing up with a
     dark (anemone) or yellow (chamomile) centre, on thin stems with a leaf rosette at the base.
   • Rock-cut tombs read as cardboard: a flat box wall. A Jerusalem limestone cliff has horizontal BEDS (0.4–0.9 m) with
     overhanging ledges and undercuts, vertical JOINTS, rounded weathered top edges, grey streaks below ledges, ochre stains,
     and a hewn (smooth, set-back) facade around a cut door.

   Everything is seeded and deterministic (no Math.random). Materials stay matte (STYLIZED TOON 3D: roughness ≈ 0.9). */
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries, mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {V3} from './Stylized3DEnvironment';
import {C, HFn, clamp01, fbm, hash, mix, ridged, sstep} from '../trinity/TrinityNature';

/* ---------------- helpers ---------------- */
const ORGANIC = {vertexColors: true, roughness: 0.92, metalness: 0} as const;
const setColors = (g: THREE.BufferGeometry, f: (i: number, x: number, y: number, z: number) => THREE.Color) => {
  const p = g.attributes.position, arr = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const c = f(i, p.getX(i), p.getY(i), p.getZ(i)); arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  return g;
};
/** keep only position/normal/color (non-indexed) so pieces merge */
const clean = (g: THREE.BufferGeometry) => {
  const n = g.index ? g.toNonIndexed() : g;
  for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'color'].includes(k)) n.deleteAttribute(k);
  if (!n.attributes.normal) n.computeVertexNormals();
  return n;
};
const merge = (gs: THREE.BufferGeometry[]) => (gs.length ? mergeGeometries(gs.map(clean), false) : null) ?? new THREE.BufferGeometry();
const hullOf = (g: THREE.BufferGeometry, w: number) => {
  const h = g.clone(), p = h.attributes.position, n = h.attributes.normal;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * w, p.getY(i) + n.getY(i) * w, p.getZ(i) + n.getZ(i) * w);
  return h;
};
/** a single-sided sheet made visible from both sides with the SAME (sky-facing / envelope) normals: append a reversed copy.
    Use with FrontSide materials — DoubleSide would flip the back's normal and render it dark. */
const twoSided = (g: THREE.BufferGeometry) => {
  const a = clean(g), p = a.attributes.position, n = a.attributes.normal, c = a.attributes.color;
  const P: number[] = [], N: number[] = [], Cc: number[] = [];
  for (let i = 0; i < p.count; i += 3) for (const k of [0, 2, 1]) {
    P.push(p.getX(i + k), p.getY(i + k), p.getZ(i + k)); N.push(n.getX(i + k), n.getY(i + k), n.getZ(i + k));
    if (c) Cc.push(c.getX(i + k), c.getY(i + k), c.getZ(i + k));
  }
  const b = new THREE.BufferGeometry();
  b.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); b.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  if (c) b.setAttribute('color', new THREE.Float32BufferAttribute(Cc, 3));
  return merge([a, b]);
};
const hullMats: Record<string, THREE.MeshBasicMaterial> = {};
const hullMat = (color: string) => hullMats[color] ?? (hullMats[color] = new THREE.MeshBasicMaterial({color, side: THREE.BackSide}));

/** A tapered tube along a curve; radius(u) gives the radius at u ∈ 0..1 and `knot` adds bark lumps (gnarled olive trunks). */
const taperTube = (curve: THREE.Curve<THREE.Vector3>, radius: (u: number, ang: number) => number, seg = 16, sides = 8) => {
  const pos: number[] = [], idx: number[] = [];
  const frames = curve.computeFrenetFrames(seg, false);
  for (let i = 0; i <= seg; i++) {
    const u = i / seg, P = curve.getPointAt(u), N = frames.normals[i], B = frames.binormals[i];
    for (let s = 0; s <= sides; s++) {
      const a = (s / sides) * Math.PI * 2, r = radius(u, a);
      pos.push(P.x + (N.x * Math.cos(a) + B.x * Math.sin(a)) * r, P.y + (N.y * Math.cos(a) + B.y * Math.sin(a)) * r, P.z + (N.z * Math.cos(a) + B.z * Math.sin(a)) * r);
    }
  }
  for (let i = 0; i < seg; i++) for (let s = 0; s < sides; s++) {
    const a = i * (sides + 1) + s, b = a + sides + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};

/* ================= CANOPY TREES ================= */
export type CanopyKind = 'olive' | 'fig' | 'terebinth' | 'cypress' | 'almond';
type Spec = {
  trunkH: number; trunkR: number; stems: number; twist: number;
  env: [number, number, number]; envY: number;            // canopy envelope radii (x, y, z) and its centre height
  clusters: number; clusterR: number; cards: number; cardS: number;
  bark: [string, string]; leaf: [string, string, string]; ink: string;
};
const SPECS: Record<CanopyKind, Spec> = {
  // Olea europaea: short, thick, twisted, often split trunk; open, rounded, silvery grey-green crown with sky holes
  olive: {trunkH: 1.25, trunkR: 0.2, stems: 3, twist: 0.55, env: [1.75, 1.05, 1.55], envY: 2.15, clusters: 30, clusterR: 0.36, cards: 16, cardS: 0.1,
    bark: ['#62574A', '#928671'], leaf: ['#46523F', '#6E7C64', '#9AA78C'], ink: '#2E3529'},
  // Ficus carica: low, wide, smooth grey branches, big dense bright-green leaves
  fig: {trunkH: 0.9, trunkR: 0.14, stems: 4, twist: 0.25, env: [1.9, 1.15, 1.7], envY: 1.85, clusters: 24, clusterR: 0.45, cards: 14, cardS: 0.16,
    bark: ['#6E6A60', '#9C978A'], leaf: ['#3D5E2C', '#5E8A3E', '#8CB862'], ink: '#24361A'},
  // Pistacia (terebinth/oak of Mamre): single stout trunk, broad dome, darker green
  terebinth: {trunkH: 1.6, trunkR: 0.24, stems: 1, twist: 0.2, env: [2.2, 1.45, 2.0], envY: 3.0, clusters: 32, clusterR: 0.46, cards: 16, cardS: 0.12,
    bark: ['#4B3E30', '#7B6A52'], leaf: ['#3A4A2C', '#5A6E40', '#86985E'], ink: '#222C18'},
  // Cupressus sempervirens (Mediterranean cypress): a tall dark-green flame, almost no visible trunk
  cypress: {trunkH: 0.35, trunkR: 0.1, stems: 1, twist: 0, env: [0.5, 2.9, 0.5], envY: 3.1, clusters: 16, clusterR: 0.36, cards: 30, cardS: 0.1,
    bark: ['#4A3C2E', '#6B5A44'], leaf: ['#22331F', '#36502E', '#5E7A4A'], ink: '#152012'},
  // Prunus dulcis in late-winter bloom: dark branches, a soft pale-pink/white cloud
  almond: {trunkH: 1.1, trunkR: 0.13, stems: 2, twist: 0.35, env: [1.6, 1.0, 1.4], envY: 2.0, clusters: 14, clusterR: 0.46, cards: 30, cardS: 0.1,
    bark: ['#3E3128', '#5E4C3E'], leaf: ['#C9A9AE', '#E9D4D2', '#FBF1EC'], ink: '#6E4E50'},
};

const canopyGeo = (kind: CanopyKind, seed: number) => {
  const S = SPECS[kind];
  const R = (k: number) => hash(seed * 7.13 + k * 1.91, k * 3.07, seed);
  const wood: THREE.BufferGeometry[] = [], leaves: THREE.BufferGeometry[] = [], cards: THREE.BufferGeometry[] = [];
  const [ex, ey, ez] = S.env;
  const centre = new THREE.Vector3(0, S.envY, 0);
  const bD = C(S.bark[0]), bL = C(S.bark[1]);
  const barkCol = (g: THREE.BufferGeometry) => setColors(g, (i, x, y, z) =>
    mix(bD, bL, 0.25 + 0.55 * fbm(x * 9 + seed, y * 2.5 + z * 9, seed + 3, 3) + (y / (S.trunkH + 2)) * 0.2));

  // 1. trunk(s): curved, tapered, twisted; olive stems lean apart from a swollen, knotted base
  const tops: THREE.Vector3[] = [];
  for (let s = 0; s < S.stems; s++) {
    const a = (s / S.stems) * Math.PI * 2 + R(10 + s) * 1.2;
    const lean = S.stems > 1 ? 0.28 + R(20 + s) * 0.22 : 0.06;
    const h = S.trunkH * (0.85 + R(30 + s) * 0.3);
    const top = new THREE.Vector3(Math.cos(a) * lean * h, h, Math.sin(a) * lean * h * 0.8);
    const mid = top.clone().multiplyScalar(0.5).add(new THREE.Vector3((R(40 + s) - 0.5) * S.twist * 0.6, 0, (R(50 + s) - 0.5) * S.twist * 0.5));
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(Math.cos(a) * 0.04, -0.05, Math.sin(a) * 0.04), mid, top]);
    const r0 = S.trunkR / Math.sqrt(S.stems) * 1.25;
    wood.push(barkCol(taperTube(curve, (u, ang) => {
      const base = r0 * (1 - 0.45 * u) * (1 + 0.6 * Math.pow(1 - u, 6));      // flare at the root
      const knots = 1 + S.twist * 0.35 * (fbm(ang * 1.3 + s * 5, u * 5, seed + s, 2) - 0.5) * 2;  // gnarled bark ridges
      return base * knots;
    }, 14, 9)));
    tops.push(top);
  }

  // 2. clusters on the envelope (upper part fuller), each joined to the nearest trunk top by a branch → nothing floats
  const cl: {c: THREE.Vector3; r: number}[] = [];
  for (let i = 0; i < S.clusters; i++) {
    const u = (i + 0.5) / S.clusters;
    const phi = Math.acos(1 - 2 * (0.08 + 0.78 * u * u));        // biased to the top
    const th = i * 2.39996 + R(60 + i) * 0.6;                       // golden-angle spread
    const dir = new THREE.Vector3(Math.sin(phi) * Math.cos(th), Math.cos(phi), Math.sin(phi) * Math.sin(th));
    const shell = 0.62 + R(70 + i) * 0.22;
    const c = new THREE.Vector3(dir.x * ex * shell, dir.y * ey * shell, dir.z * ez * shell).add(centre);
    cl.push({c, r: S.clusterR * (0.8 + R(80 + i) * 0.45)});
    if (kind !== 'cypress') {
      let best = tops[0];
      for (const tp of tops) if (tp.distanceTo(c) < best.distanceTo(c)) best = tp;
      const end = c.clone().lerp(centre, 0.25);
      const ctl = best.clone().lerp(end, 0.5).add(new THREE.Vector3(0, 0.15, 0));
      wood.push(barkCol(taperTube(new THREE.QuadraticBezierCurve3(best, ctl, end), (uu) => S.trunkR * 0.32 * (1 - 0.7 * uu) + 0.012, 8, 6)));
    }
  }
  if (kind === 'cypress') {
    const spine = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, S.envY + ey * 0.8, 0)]);
    wood.push(barkCol(taperTube(spine, (u) => S.trunkR * (1 - 0.8 * u), 8, 6)));
  }

  // 3. foliage: displaced lumps + leaf cards; SPHERICAL NORMALS from the envelope (one soft mass), colour by depth (AO)
  const [lD, lM, lL] = S.leaf.map(C);
  const envNormal = (x: number, y: number, z: number) => new THREE.Vector3((x - centre.x) / (ex * ex), (y - centre.y) / (ey * ey), (z - centre.z) / (ez * ez)).normalize();
  const envDepth = (x: number, y: number, z: number) => Math.sqrt(((x - centre.x) / ex) ** 2 + ((y - centre.y) / ey) ** 2 + ((z - centre.z) / ez) ** 2);
  const leafColour = (x: number, y: number, z: number, tint: number) => {
    const d = envDepth(x, y, z);                                    // ~0 inside … ~1 on the surface
    const ao = sstep(0.35, 0.95, d);                                // inner leaves darker (ambient occlusion)
    const up = clamp01((y - centre.y) / ey * 0.5 + 0.5);            // tops a touch lighter (sky light)
    const n = fbm(x * 3.3 + seed, y * 3.3 + z * 2.1, seed + 11, 2);
    const base = mix(lD, lM, ao * 0.85 + up * 0.25);
    return mix(base, lL, clamp01((ao - 0.55) * 1.1 * up + (n - 0.5) * 0.35 + tint));
  };
  const SPH = 0.9;                                                  // share of the normal taken from the envelope
  const finishLeaves = (g: THREE.BufferGeometry, tint: number, own: boolean) => {
    const p = g.attributes.position, nrm = g.attributes.normal;
    for (let i = 0; i < p.count; i++) {
      const e = envNormal(p.getX(i), p.getY(i), p.getZ(i));
      const o = own ? new THREE.Vector3(nrm.getX(i), nrm.getY(i), nrm.getZ(i)) : e;
      const n = o.multiplyScalar(1 - SPH).add(e.multiplyScalar(SPH)).normalize();
      nrm.setXYZ(i, n.x, n.y, n.z);
    }
    return setColors(g, (i, x, y, z) => leafColour(x, y, z, tint));
  };
  cl.forEach(({c, r}, k) => {
    const g0 = new THREE.IcosahedronGeometry(r, 3);
    g0.deleteAttribute('normal'); g0.deleteAttribute('uv');
    const g = mergeVertices(g0), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const v = new THREE.Vector3(p.getX(i), p.getY(i), p.getZ(i));
      v.multiplyScalar(1 + (fbm(v.x * 4 + k, v.y * 4 + v.z * 3, seed + k, 3) - 0.5) * 0.32);
      if (v.y < 0) v.y *= 0.7;
      p.setXYZ(i, v.x + c.x, v.y + c.y, v.z + c.z);
    }
    g.computeVertexNormals();
    leaves.push(finishLeaves(g, (R(90 + k) - 0.5) * 0.12, true));
    // leaf cards: small pointed leaves standing out of the lump surface → a broken, leafy silhouette
    const nCards = Math.round(S.cards * (r / S.clusterR));
    for (let j = 0; j < nCards; j++) {
      const a1 = R(200 + k * 50 + j) * Math.PI * 2, a2 = Math.acos(1 - 2 * R(300 + k * 50 + j) * 0.85);
      const d = new THREE.Vector3(Math.sin(a2) * Math.cos(a1), Math.cos(a2), Math.sin(a2) * Math.sin(a1));
      const at = c.clone().add(d.clone().multiplyScalar(r * (0.95 + R(400 + j) * 0.2)));
      const s = S.cardS * (0.7 + R(500 + k + j) * 0.6);
      const lg = new THREE.BufferGeometry();
      const tang = new THREE.Vector3().crossVectors(d, new THREE.Vector3(0, 1, 0.3)).normalize();
      const tip = at.clone().add(d.clone().multiplyScalar(s * 1.6)).add(tang.clone().multiplyScalar(s * 0.3));
      const l = at.clone().add(tang.clone().multiplyScalar(s * 0.45)).add(d.clone().multiplyScalar(s * 0.7));
      const rr = at.clone().add(tang.clone().multiplyScalar(-s * 0.45)).add(d.clone().multiplyScalar(s * 0.7));
      const base = at.clone().add(d.clone().multiplyScalar(-s * 0.2));
      lg.setAttribute('position', new THREE.Float32BufferAttribute([base, l, tip, base, tip, rr].flatMap((v) => [v.x, v.y, v.z]), 3));
      lg.computeVertexNormals();
      cards.push(twoSided(finishLeaves(lg, (R(600 + j) - 0.5) * 0.15 + 0.12, false)));
    }
  });
  // 4. ONE outline skin: an icosphere whose every vertex is pushed out to the farthest cluster surface along its direction
  //    (the union of the clusters seen from the centre). Its inverted hull outlines only the OUTSIDE of the canopy — no
  //    "bubble" lines between lumps.
  const sk0 = new THREE.IcosahedronGeometry(1, 4);
  sk0.deleteAttribute('normal'); sk0.deleteAttribute('uv');
  const skin = mergeVertices(sk0), sp = skin.attributes.position;
  for (let i = 0; i < sp.count; i++) {
    const d = new THREE.Vector3(sp.getX(i), sp.getY(i), sp.getZ(i)).normalize();
    let far = 0.05;
    for (const {c, r} of cl) {
      const o = c.clone().sub(centre), b = o.dot(d), q = b * b - (o.lengthSq() - r * r * 0.86);
      if (q > 0) far = Math.max(far, b + Math.sqrt(q));
    }
    sp.setXYZ(i, centre.x + d.x * far, centre.y + d.y * far, centre.z + d.z * far);
  }
  skin.computeVertexNormals();
  const woodG = merge(wood), leafG = merge([...leaves, ...cards]);
  return {wood: woodG, leaf: leafG, woodHull: hullOf(woodG, 0.02), leafHull: hullOf(skin, 0.03), ink: S.ink};
};

/** A tree that shades as one soft canopy (spherical normals), with a gnarled trunk, branches into every cluster and a leafy
    edge. `s` scales it (olive ≈ 4–6 m tall at s 1.4–1.8). `ink`: 'soft' (default: dark leaf colour outline), 'black', 'none'. */
export const CanopyTree: React.FC<{pos: V3; s?: number; seed: number; kind?: CanopyKind; t: number; rotY?: number; ink?: 'soft' | 'black' | 'none'}> = ({pos, s = 1, seed, kind = 'olive', t, rotY = 0, ink = 'soft'}) => {
  const g = useMemo(() => canopyGeo(kind, seed), [kind, seed]);
  // wind: the crown sways more than the trunk (base→tip hierarchy), two rhythms, never in sync between trees
  const sway = Math.sin(t * 0.85 + seed * 1.3) * 0.012 + Math.sin(t * 2.3 + seed * 2.1) * 0.004;
  const inkCol = ink === 'black' ? '#181512' : g.ink;
  return (
    <group position={pos} scale={s} rotation={[0, rotY, 0]}>
      <group rotation={[sway * 0.3, 0, sway * 0.4]}>
        <mesh geometry={g.wood} castShadow receiveShadow><meshStandardMaterial {...ORGANIC} /></mesh>
        {ink !== 'none' && <mesh geometry={g.woodHull} material={hullMat(ink === 'black' ? '#181512' : '#2A221A')} />}
        <group rotation={[sway * 0.5, 0, sway]}>
          <mesh geometry={g.leaf} castShadow><meshStandardMaterial {...ORGANIC} /></mesh>
          {ink !== 'none' && <mesh geometry={g.leafHull} material={hullMat(inkCol)} />}
        </group>
      </group>
    </group>
  );
};

/* ================= FLOWERS ================= */
export type FlowerKind = 'anemone' | 'chamomile' | 'mustard' | 'poppy' | 'cyclamen';
const FLOWER: Record<FlowerKind, {petals: number; d: number; stem: [number, number]; cols: string[]; centre: string; cup: number}> = {
  // Anemone coronaria (the "lilies of the field" candidate): 6 broad petals, black-blue centre, red/purple/white, 5–7 cm
  anemone: {petals: 6, d: 0.1, stem: [0.14, 0.26], cols: ['#C62F2A', '#C62F2A', '#B02A3A', '#6E3F8E', '#F1ECE2'], centre: '#1E1A2A', cup: 0.55},
  // chamomile / crown daisy: many thin white rays, a yellow dome centre, 2–3 cm
  chamomile: {petals: 14, d: 0.055, stem: [0.12, 0.22], cols: ['#F6F2E6'], centre: '#E2B530', cup: 0.15},
  // corn poppy: 4 rounded petals, soft red, dark centre
  poppy: {petals: 4, d: 0.1, stem: [0.25, 0.4], cols: ['#D8402C'], centre: '#2A1E1A', cup: 0.6},
  // cyclamen: swept-back pink petals from rocky crevices
  cyclamen: {petals: 5, d: 0.035, stem: [0.08, 0.14], cols: ['#D98AB0', '#E9B6CC'], centre: '#8E2E5A', cup: -0.6},
  // black mustard (Matt 13:31): tall branched stems with small yellow clusters
  mustard: {petals: 4, d: 0.012, stem: [0.45, 0.8], cols: ['#E8C53A'], centre: '#C9A42A', cup: 0.3},
};
/** one blossom at the origin facing +Y: petals as rounded fans tilted up by `cup` (negative = swept back) + a centre dome */
const blossom = (k: FlowerKind, col: THREE.Color, sd: number) => {
  const F = FLOWER[k], parts: THREE.BufferGeometry[] = [];
  const pr = F.d / 2;
  for (let i = 0; i < F.petals; i++) {
    const a = (i / F.petals) * Math.PI * 2 + hash(sd, i, 3) * 0.25;
    const w = k === 'chamomile' ? pr * 0.18 : pr * (k === 'poppy' ? 0.85 : 0.55);
    const pts: number[] = [];
    const N = 6;
    // petal outline in its own plane: base at the centre, rounded tip
    const ring: THREE.Vector3[] = [new THREE.Vector3(0, 0, 0)];
    for (let j = 0; j <= N; j++) {
      const u = j / N, ang = -Math.PI / 2 + u * Math.PI;
      ring.push(new THREE.Vector3(pr * (0.55 + 0.45 * Math.cos(ang)), 0, w * Math.sin(ang)));
    }
    const lift = (v: THREE.Vector3) => {
      const rr = v.x / pr;                                  // 0 at the centre … 1 at the tip
      const y = F.cup * pr * rr * rr * 0.9;                 // cupped (or swept back) toward the tip
      return new THREE.Vector3(v.x * Math.cos(a) - v.z * Math.sin(a), y, v.x * Math.sin(a) + v.z * Math.cos(a));
    };
    const L = ring.map(lift);
    for (let j = 1; j < L.length - 1; j++) pts.push(L[0].x, L[0].y, L[0].z, L[j + 1].x, L[j + 1].y, L[j + 1].z, L[j].x, L[j].y, L[j].z);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    g.computeVertexNormals();
    const nrm = g.attributes.normal;
    for (let q = 0; q < nrm.count; q++) nrm.setXYZ(q, 0, 1, 0);         // petals face the sky → evenly lit, no black backs
    const base = col.clone().multiplyScalar(0.8);
    parts.push(twoSided(setColors(g, (_, x, y, z) => mix(base, col, sstep(0, pr * 0.8, Math.hypot(x, z))))));
  }
  const cen = new THREE.SphereGeometry(pr * (k === 'chamomile' ? 0.42 : 0.3), 8, 5, 0, Math.PI * 2, 0, Math.PI / 2);
  cen.translate(0, F.cup > 0 ? pr * 0.05 : 0, 0);
  parts.push(setColors(cen, () => C(F.centre)));
  return merge(parts);
};

/** A meadow of real-looking flowers (petals, centres, thin stems, leaf rosettes) scattered on terrain `h`. One merged mesh.
    `mix` = the share of each kind, e.g. {anemone: 0.6, chamomile: 0.3, mustard: 0.1}. Flowers come in small clumps, as in
    nature, not evenly sprinkled. */
export const FlowerMeadow: React.FC<{id: string; x0: number; x1: number; z0: number; z1: number; n: number; h: HFn;
  mix?: Partial<Record<FlowerKind, number>>; scale?: number; avoid?: (x: number, z: number) => boolean; t?: number}> = ({id, x0, x1, z0, z1, n, h, mix: share = {anemone: 0.65, chamomile: 0.35}, scale = 1, avoid, t = 0}) => {
  const g = useMemo(() => {
    const parts: THREE.BufferGeometry[] = [];
    const kinds = Object.entries(share) as [FlowerKind, number][];
    const tot = kinds.reduce((a, [, v]) => a + v, 0);
    const pick = (u: number): FlowerKind => { let acc = 0; for (const [k, v] of kinds) { acc += v / tot; if (u <= acc) return k; } return kinds[kinds.length - 1][0]; };
    const sid = id.split('').reduce((a, ch) => a + ch.charCodeAt(0), 0);
    const stemCol = C('#4E6A34'), leafCol = C('#56743A');
    const nClumps = Math.max(1, Math.round(n / 7));
    for (let c = 0; c < nClumps; c++) {
      const cx = x0 + hash(c, 1, sid) * (x1 - x0), cz = z0 + hash(c, 2, sid) * (z1 - z0);
      const kind = pick(hash(c, 3, sid));
      const F = FLOWER[kind];
      const per = 4 + Math.floor(hash(c, 4, sid) * 7);
      for (let i = 0; i < per; i++) {
        const a = hash(c * 31 + i, 5, sid) * Math.PI * 2, rr = Math.sqrt(hash(c * 31 + i, 6, sid)) * 0.35;
        const x = cx + Math.cos(a) * rr, z = cz + Math.sin(a) * rr;
        if (x < x0 || x > x1 || z < z0 || z > z1 || (avoid && avoid(x, z))) continue;
        const y = h(x, z), sd = c * 97 + i;
        const sh = (F.stem[0] + hash(sd, 7, sid) * (F.stem[1] - F.stem[0])) * scale;
        const lean = new THREE.Vector3((hash(sd, 8, sid) - 0.5) * 0.25, 1, (hash(sd, 9, sid) - 0.5) * 0.25).normalize();
        const top = new THREE.Vector3(x, y, z).add(lean.clone().multiplyScalar(sh));
        const stem = new THREE.CylinderGeometry(0.0035 * scale, 0.005 * scale, sh, 4);
        stem.translate(0, sh / 2, 0);
        stem.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), lean));
        stem.translate(x, y, z);
        parts.push(setColors(stem, () => stemCol));
        // leaf rosette at the base: 3 small pointed leaves lying out on the ground
        for (let l = 0; l < 3; l++) {
          const la = a + l * 2.1, L = 0.06 * scale;
          const lg = new THREE.BufferGeometry();
          const b = new THREE.Vector3(x, y + 0.005, z), tip = new THREE.Vector3(x + Math.cos(la) * L, y + 0.02, z + Math.sin(la) * L);
          const side = new THREE.Vector3(-Math.sin(la), 0, Math.cos(la)).multiplyScalar(L * 0.22);
          const m = b.clone().lerp(tip, 0.45);
          lg.setAttribute('position', new THREE.Float32BufferAttribute([b, m.clone().add(side), tip, b, tip, m.clone().sub(side)].flatMap((v) => [v.x, v.y, v.z]), 3));
          lg.computeVertexNormals();
          const nn = lg.attributes.normal; for (let q = 0; q < nn.count; q++) nn.setXYZ(q, 0, 1, 0);
          parts.push(twoSided(setColors(lg, () => leafCol)));
        }
        const col = C(F.cols[Math.floor(hash(sd, 10, sid) * F.cols.length)]);
        if (kind === 'mustard') {
          // branched spike: small yellow clusters along the upper third
          for (let b = 0; b < 5; b++) {
            const u = 0.62 + b * 0.08;
            const at = new THREE.Vector3(x, y, z).add(lean.clone().multiplyScalar(sh * u));
            const bl = blossom('mustard', col, sd + b);
            bl.scale(scale * 2.2, scale * 2.2, scale * 2.2);
            bl.translate(at.x + (hash(sd, 20 + b, 1) - 0.5) * 0.05, at.y, at.z + (hash(sd, 30 + b, 1) - 0.5) * 0.05);
            parts.push(bl);
          }
        } else {
          const bl = blossom(kind, col, sd);
          bl.scale(scale, scale, scale);
          // blossoms face up and a little toward the light/viewer (+z), as flowers turn to the sun
          bl.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.75 + (hash(sd, 11, sid) - 0.5) * 0.3, 0, (hash(sd, 12, sid) - 0.5) * 0.3)));
          bl.translate(top.x, top.y, top.z);
          parts.push(bl);
        }
      }
    }
    return merge(parts);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  const sway = Math.sin(t * 1.7) * 0.01;
  return <mesh geometry={g} rotation={[sway, 0, sway * 0.6]}><meshStandardMaterial {...ORGANIC} /></mesh>;
};

/* ================= LIMESTONE CLIFF (rock-cut tombs, quarries, hillsides) ================= */
export type CliffCut = {x: number; w: number; h: number; y?: number; depth?: number; facade?: number};
/** A Judean limestone rock face facing +z: horizontal beds with overhanging ledges, vertical joints, a rounded, uneven top,
    grey run-off streaks below ledges, ochre stains, and optional CUT doorways — each set in a hewn, flat, set-back facade
    (`facade` = margin in metres) with a dark recess, as the first-century tombs around Jerusalem were cut.
    x0..x1 along the face, y0 = foot, height h, at depth z. */
export const LimestoneCliff: React.FC<{x0: number; x1: number; y0?: number; h: number; z: number; seed?: number; cuts?: CliffCut[];
  color?: string; bed?: number; res?: number; ink?: boolean}> = ({x0, x1, y0 = 0, h, z, seed = 1, cuts = [], color = '#CFC3A4', bed = 0.62, res = 0.07, ink = true}) => {
  const geo = useMemo(() => {
    const W = x1 - x0, top = h + 0.6;
    const nx = Math.round(W / res), ny = Math.round(top / res);
    const g = new THREE.PlaneGeometry(W, top, nx, ny);
    g.translate((x0 + x1) / 2, y0 + top / 2, z);
    const p = g.attributes.position;
    const base = C(color), dark = mix(base, C('#5E564A'), 0.55), grey = mix(base, C('#8E8A84'), 0.5), ochre = mix(base, C('#C79A5A'), 0.45), lite = mix(base, C('#F4EEDF'), 0.4);
    const cols = new Float32Array(p.count * 3);
    const topAt = (x: number) => h * (0.9 + 0.16 * fbm(x * 0.35, 1.7, seed + 2, 3));
    const inCut = (x: number, y: number) => {
      for (const c of cuts) {
        const cy = c.y ?? 0, fm = c.facade ?? 0.45;
        const dx = Math.abs(x - c.x), yy = y - y0 - cy;
        if (dx < c.w / 2 && yy > 0 && yy < c.h) return {kind: 'door' as const, c};
        if (dx < c.w / 2 + fm && yy > -0.05 && yy < c.h + fm) return {kind: 'facade' as const, c};
      }
      return null;
    };
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), ly = y - y0;
      const T = topAt(x);
      // beds: each bed bulges at its top (ledge) and is undercut at its foot; bed thickness varies
      // warped bedding (beds dip, pinch and swell along the face instead of reading as stairs)
      const wy = ly + (fbm(x * 0.12, ly * 0.25, seed, 3) - 0.5) * 0.9 + x * 0.025;
      const bi = Math.floor(wy / bed), bu = wy / bed - bi;
      const lk = 0.45 + hash(bi, 7, seed) * 0.9;                            // some ledges bold, some barely there
      const ledge = (0.1 * sstep(0.55, 0.95, bu) - 0.08 * (1 - sstep(0.0, 0.25, bu))) * lk * (0.6 + 0.8 * fbm(x * 0.5, bi, seed + 3, 2));
      const big = (fbm(x * 0.45 + bi * 3.1, ly * 0.45, seed + 5, 4) - 0.5) * 0.45 + (fbm(x * 0.18, 0.5, seed + 17, 3) - 0.5) * 0.8;
      const fine = (fbm(x * 3.2, ly * 3.2, seed + 9, 3) - 0.5) * 0.06;
      // vertical joints: a few per bed at hashed positions, offset bed to bed (as real jointing)
      let joint = 0;
      for (let j = 0; j < 3; j++) {
        const jx = x0 + hash(bi, j, seed) * W;
        joint = Math.max(joint, 1 - sstep(0.0, 0.06, Math.abs(x - jx)));
      }
      // top: the cliff rounds back over its crest
      const overTop = ly - T;
      let dz = big + fine + ledge - joint * 0.07;
      let yy = y;
      if (overTop > 0) { dz -= overTop * 1.6; yy = y0 + T + overTop * 0.35; }
      const cut = inCut(x, y);
      let c: THREE.Color;
      if (cut?.kind === 'door') {
        dz = -(cut.c.depth ?? 1.1);
        c = mix(C('#0E0B08'), C('#2A221A'), sstep(0, cut.c.h, ly - (cut.c.y ?? 0)) * 0.4);
      } else if (cut?.kind === 'facade') {
        dz = -0.16 + fine * 0.15;                                       // hewn flat and set back into the rock
        c = mix(lite, base, 0.35 + fbm(x * 6, ly * 6, seed + 13, 2) * 0.3);
      } else {
        const streak = sstep(0.55, 0.85, fbm(x * 7.5, ly * 0.55, seed + 21, 3)) * (1 - bu) * 0.8;   // grey run-off below ledges
        const stain = sstep(0.62, 0.8, fbm(x * 0.8 + 40, ly * 0.8, seed + 31, 3));
        c = mix(base, lite, clamp01(ledge * 5 + (fbm(x * 1.4, ly * 1.4, seed + 41, 2) - 0.5) * 0.6));
        c = mix(c, ochre, stain * 0.6);
        c = mix(c, grey, streak);
        c = mix(c, dark, clamp01(joint * 0.8 + (ledge < -0.04 ? 0.35 : 0) + Math.max(0, -big) * 0.6));
        if (overTop > 0) c = mix(c, mix(base, C('#9A9468'), 0.5), sstep(0, 0.3, overTop));   // crest: soil + dry scrub tone
      }
      p.setXYZ(i, x, yy, z + dz);
      cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b;
    }
    g.deleteAttribute('uv');
    g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    g.computeVertexNormals();
    return g;
  }, [x0, x1, y0, h, z, seed, cuts, color, bed, res]);
  return (
    <mesh geometry={geo} castShadow receiveShadow>
      <meshStandardMaterial {...ORGANIC} side={THREE.DoubleSide} />
    </mesh>
  );
};

/* ================= FAR RANGES (never pyramids) ================= */
/** A distant mountain range as a ridged-noise silhouette strip, coloured toward the haze with distance (Firewatch-style
    colour-by-distance). Use 2–3 at different depths with lighter, cooler colours farther away. */
export const FarRange: React.FC<{z: number; x0?: number; x1?: number; base?: number; amp?: number; seed?: number; color: string; haze: string; hazeK?: number; flatTop?: boolean}> = ({z, x0 = -80, x1 = 80, base = 0, amp = 6, seed = 1, color, haze, hazeK = 0.4, flatTop = false}) => {
  const geo = useMemo(() => {
    const n = 220, pos: number[] = [], idx: number[] = [], cols: number[] = [];
    const c0 = mix(C(color), C(haze), hazeK), cTop = mix(c0, C(haze), 0.15), cFoot = mix(c0, C(haze), 0.45);
    for (let i = 0; i <= n; i++) {
      const x = x0 + (i / n) * (x1 - x0);
      let hgt = amp * (0.35 + 0.65 * ridged(x * 0.045, 2.3, seed, 5));
      if (flatTop) hgt = Math.min(hgt, amp * 0.72) + (fbm(x * 0.2, 1, seed + 4, 2) - 0.5) * amp * 0.06;   // e.g. the Moab plateau
      pos.push(x, base - 2, z, x, base + hgt, z);
      cols.push(cFoot.r, cFoot.g, cFoot.b, cTop.r, cTop.g, cTop.b);
      if (i < n) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    g.setIndex(idx);
    return g;
  }, [z, x0, x1, base, amp, seed, color, haze, hazeK, flatTop]);
  return <mesh geometry={geo}><meshBasicMaterial vertexColors fog={false} /></mesh>;
};

/* ================= MOUNTAIN RANGE (a real 3D massif, never a pyramid) ================= */
/** A distant mountain massif as a gridded, displaced 3D mesh: several peaks of different heights from domain-warped ridged
    noise (sharp ridgelines, valleys between them, spurs running down to the foot), shaded by the real light and coloured by
    height and slope (green/olive foot → rock faces → pale tops). Fog colours it by distance, so 2–3 ranges at different
    depths give aerial perspective. Rules it follows (skill scene-detail §3): uneven peak heights, one dominant peak off-centre,
    no straight slopes, no symmetric cones, a wide foot that melts into the plain. */
export const MountainRange: React.FC<{z: number; x0?: number; x1?: number; depth?: number; base?: number; amp?: number; seed?: number;
  low?: string; mid?: string; high?: string; peakX?: number; res?: number}> = ({z, x0 = -70, x1 = 70, depth = 30, base = -0.5, amp = 14, seed = 1,
  low = '#6F8A55', mid = '#8C8670', high = '#C9C2B0', peakX, res = 1.0}) => {
  const geo = useMemo(() => {
    const W = x1 - x0, nx = Math.max(8, Math.round(W / res)), nz = Math.max(4, Math.round(depth / res));
    const g = new THREE.PlaneGeometry(W, depth, nx, nz);
    g.rotateX(-Math.PI / 2);
    g.translate((x0 + x1) / 2, 0, z);
    const p = g.attributes.position;
    const px = peakX ?? x0 + W * (0.3 + 0.4 * hash(seed, 3, 11));
    const hAt = (x: number, zz: number) => {
      const u = (zz - (z - depth / 2)) / depth;                                 // 0 at the back edge, 1 at the front edge
      const wx = x + (fbm(x * 0.03, zz * 0.03, seed + 1, 3) - 0.5) * 18;
      const wz = zz + (fbm(x * 0.03 + 9, zz * 0.03, seed + 2, 3) - 0.5) * 10;
      const r = ridged(wx * 0.035, wz * 0.05, seed, 5);                           // sharp ridges + valleys
      const big = 0.55 + 0.45 * fbm(x * 0.012, 3.3, seed + 4, 2);                // the massif rises and falls along its length
      const dom = Math.exp(-((x - px) ** 2) / (W * W * 0.012));                   // one dominant peak, off-centre
      const prof = Math.sin(Math.PI * clamp01(u * 1.15)) ** 0.8;                  // a ridge line through the middle, wide foot
      const edge = sstep(0, 0.12, (x - x0) / W) * sstep(0, 0.12, (x1 - x) / W);
      return base + amp * prof * edge * (0.25 + 0.75 * r * r) * (0.55 * big + 0.6 * dom + 0.15);
    };
    for (let i = 0; i < p.count; i++) p.setY(i, hAt(p.getX(i), p.getZ(i)));
    g.computeVertexNormals();
    const n = g.attributes.normal, cL = C(low), cM = C(mid), cH = C(high);
    setColors(g, (i, x, y, zz) => {
      const slope = 1 - n.getY(i), hk = clamp01((y - base) / amp);
      let c = mix(cL, cM, sstep(0.18, 0.5, hk + (fbm(x * 0.2, zz * 0.2, seed + 7, 3) - 0.5) * 0.25));
      c = mix(c, cM, sstep(0.25, 0.55, slope) * 0.8);                             // steep faces = bare rock
      c = mix(c, cH, sstep(0.6, 0.9, hk) * (1 - sstep(0.5, 0.8, slope) * 0.5));
      return mix(c, mix(c, C('#000000'), 0.25), sstep(0.62, 0.72, fbm(x * 0.5, zz * 0.5, seed + 9, 2)) * 0.4);
    });
    g.deleteAttribute('uv');
    return g;
  }, [z, x0, x1, depth, base, amp, seed, low, mid, high, peakX, res]);
  return <mesh geometry={geo} receiveShadow><meshStandardMaterial {...ORGANIC} /></mesh>;
};

/* ================= DATE PALM (Phoenix dactylifera) ================= */
/** A date palm: a slender, slightly curved trunk covered in the diamond pattern of old leaf bases, a crown of 16–20 long
    arching pinnate fronds (each a rachis with leaflets in a V), a few dead hanging fronds and date clusters under the crown.
    Fronds sway base-to-tip. Grows by springs, streams and in Jericho/Jordan — the classic "garden" tree of the Holy Land. */
export const DatePalm: React.FC<{pos: V3; s?: number; seed: number; t: number; h?: number; lean?: number}> = ({pos, s = 1, seed, t, h = 5.2, lean = 0.25}) => {
  const parts = useMemo(() => {
    const dir = hash(seed, 1, 5) * Math.PI * 2;
    const top = new THREE.Vector3(Math.cos(dir) * lean * h * 0.25, h, Math.sin(dir) * lean * h * 0.25);
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(top.x * 0.2, h * 0.35, top.z * 0.2),
      new THREE.Vector3(top.x * 0.65, h * 0.72, top.z * 0.65), top]);
    const trunk = taperTube(curve, (u, a) => (0.2 - 0.06 * u) * (1 + 0.09 * Math.abs(Math.sin(u * 60 + Math.sin(a * 2) * 0.6))) + (u < 0.05 ? (0.05 - u) * 2.2 : 0), 40, 10);
    const bk = C('#7A6046'), bl = C('#A88A64');
    setColors(trunk, (_, x, y, zz) => mix(bk, bl, 0.35 + 0.5 * Math.abs(Math.sin(y * 9.5 + Math.atan2(zz, x) * 2))));
    // fronds: rachis ribbon + leaflets (V-shaped) along it; built pointing +x, then rotated around the crown
    const fronds: THREE.BufferGeometry[] = [];
    const g0 = C('#3E5A2C'), g1 = C('#6E8A48'), g2 = C('#9AAE6A'), dead = C('#9C8058');
    const N = 18;
    for (let k = 0; k < N + 3; k++) {
      const isDead = k >= N;
      const az = (k / N) * Math.PI * 2 + hash(seed, k, 9) * 0.4;
      const up = isDead ? -1.25 : (k % 3 === 0 ? 0.65 : k % 3 === 1 ? 0.15 : -0.3) + hash(seed, k, 4) * 0.25;   // tiers: up, out, drooping
      const L = (isDead ? 1.6 : 2.6) + hash(seed, k, 6) * 0.5;
      const pos2: number[] = [], col: number[] = [];
      const tri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, cc: THREE.Color) => { pos2.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z); for (let q = 0; q < 3; q++) col.push(cc.r, cc.g, cc.b); };
      const seg = 14;
      const pt = (u: number) => {                                                // the rachis arcs up then droops
        const x = u * L, y = Math.sin(up) * u * L * 0.9 - 1.1 * u * u * L * 0.45;
        return new THREE.Vector3(x * Math.cos(up * 0.6), y, 0);
      };
      for (let i = 0; i < seg; i++) {
        const u0 = i / seg, u1 = (i + 1) / seg, A = pt(u0), B = pt(u1);
        const w = 0.035 * (1 - u0 * 0.8);
        tri(new THREE.Vector3(A.x, A.y + w, 0), new THREE.Vector3(B.x, B.y + w * 0.8, 0), new THREE.Vector3(A.x, A.y - w, 0), isDead ? dead : g0);
        tri(new THREE.Vector3(A.x, A.y - w, 0), new THREE.Vector3(B.x, B.y + w * 0.8, 0), new THREE.Vector3(B.x, B.y - w * 0.8, 0), isDead ? dead : g0);
        if (u0 < 0.12) continue;                                                  // bare petiole at the base
        const ll = (0.5 + 0.4 * Math.sin(Math.PI * u0)) * (isDead ? 0.6 : 1);    // leaflets longest mid-frond
        for (const sd of [-1, 1]) {
          const tipP = new THREE.Vector3(A.x + ll * 0.45, A.y + ll * (isDead ? -0.5 : 0.18) * 1, sd * ll * 0.85);
          const cc = isDead ? dead : mix(g1, g2, hash(seed * 7 + k, i, sd + 3) * 0.6 + u0 * 0.3);
          tri(A, new THREE.Vector3(A.x + 0.09, A.y, sd * 0.03), tipP, cc);
        }
      }
      const fg = new THREE.BufferGeometry();
      fg.setAttribute('position', new THREE.Float32BufferAttribute(pos2, 3));
      fg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      fg.computeVertexNormals();
      // sky-facing normals so leaflets shade softly (no black back faces)
      const nn = fg.attributes.normal;
      for (let i = 0; i < nn.count; i++) nn.setXYZ(i, 0.15, 0.95, 0.15);
      fg.rotateY(az);
      fg.translate(top.x, top.y - 0.05, top.z);
      fronds.push(twoSided(fg));
    }
    // date clusters (orange-brown) hanging under the crown
    const dates: THREE.BufferGeometry[] = [];
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2 + 0.6;
      const b = new THREE.IcosahedronGeometry(0.2, 1);
      b.scale(0.8, 1.2, 0.8);
      b.translate(top.x + Math.cos(a) * 0.32, top.y - 0.4, top.z + Math.sin(a) * 0.32);
      setColors(b, (i) => (i % 3 ? C('#B8642A') : C('#8A4A22')));
      dates.push(b);
    }
    return {trunk, crown: merge(fronds), dates: merge(dates), top};
  }, [seed, h, lean]);
  const sway = Math.sin(t * 0.9 + seed) * 0.035 + Math.sin(t * 2.1 + seed * 2) * 0.012;
  return (
    <group position={pos} scale={s}>
      <mesh geometry={parts.trunk} castShadow receiveShadow><meshStandardMaterial {...ORGANIC} /></mesh>
      <mesh geometry={parts.trunk} material={hullMat('#3A2C20')} scale={[1.04, 1.0, 1.04]} />
      <group position={[parts.top.x, parts.top.y, parts.top.z]} rotation={[sway, 0, sway * 0.7]}>
        <group position={[-parts.top.x, -parts.top.y, -parts.top.z]}>
          <mesh geometry={parts.crown} castShadow><meshStandardMaterial {...ORGANIC} side={THREE.FrontSide} /></mesh>
          <mesh geometry={parts.dates} castShadow><meshStandardMaterial {...ORGANIC} /></mesh>
        </group>
      </group>
    </group>
  );
};
