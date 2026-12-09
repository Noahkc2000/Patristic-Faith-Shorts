/* PAINTED TEXTURES: seeded, hand-painted-looking VALUE maps for the stylized 3D sets (painted-light skill §1.6, 2026-12-09).
   They are grey "brushwork" maps, not photos. PaintedMat multiplies them into the surface colour: strong in the LIGHT, quiet in
   shadow, fading with distance ("texture lives in the light"). Every texture tiles (all strokes wrap around the edges), so
   triplanar mapping shows no seams. Deterministic: our own seeded PRNG, never Math.random().

   Kinds (side texture / top texture used by PaintedMat's triplanar mapping):
     stone    ashlar courses with worn light top edges and dark mortar  /  flagstones (cells with gaps)
     plaster  soft blotchy lime plaster                                 /  same
     mud      mud-brick plaster with straw strokes                      /  same
     wood     planks with long grain strokes                            /  same
     sand     wind ripples + speckle                                    /  same
     grass    short directional blade strokes in clumps                 /  same
     rock     broken angular dabs + cracks                              /  same
     roof     barrel roof tiles in staggered rows                       /  same
     brick    fired brick courses                                       /  same
   Values sit around 0.5 (0.5 = no change). */
import * as THREE from 'three';

export type BrushKind = 'stone' | 'plaster' | 'mud' | 'wood' | 'sand' | 'grass' | 'rock' | 'roof' | 'brick';
/** metres covered by one repeat of each kind (keeps courses, planks and tiles at a believable real size) */
export const TEX_METRES: Record<BrushKind, number> = {
  stone: 4.2, plaster: 3.2, mud: 3.0, wood: 1.6, sand: 4.5, grass: 2.6, rock: 3.4, roof: 2.4, brick: 2.0,
};

const N = 512;
type Buf = Float32Array;

/* ---------------- tiny seeded toolkit ---------------- */
const mulberry = (seed: number) => () => {
  seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const wrap = (i: number) => ((i % N) + N) % N;
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/** tileable value noise (period N / cell) */
const valueNoise = (rng: () => number, cell: number) => {
  const g = Math.max(1, Math.round(N / cell));
  const grid = new Float32Array(g * g).map(() => rng());
  const at = (i: number, j: number) => grid[((j % g) + g) % g * g + ((i % g) + g) % g];
  return (x: number, y: number) => {
    const fx = (x / N) * g, fy = (y / N) * g;
    const i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j;
    const su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v);
    const a = at(i, j), b = at(i + 1, j), c = at(i, j + 1), d = at(i + 1, j + 1);
    return a + (b - a) * su + (c - a) * sv + (a - b - c + d) * su * sv;
  };
};
const fbm = (rng: () => number, cells: number[], gains: number[]) => {
  const ns = cells.map((c) => valueNoise(rng, c));
  const tot = gains.reduce((s, g) => s + g, 0);
  return (x: number, y: number) => ns.reduce((s, n, k) => s + n(x, y) * gains[k], 0) / tot;
};

/** A soft elongated brush dab: blends the buffer toward `val` with a smooth falloff; wraps around the edges. */
const dab = (b: Buf, cx: number, cy: number, len: number, wid: number, ang: number, val: number, alpha: number) => {
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const R = Math.ceil(Math.max(len, wid)) + 1;
  for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
    const u = (dx * ca + dy * sa) / len, v = (-dx * sa + dy * ca) / wid;
    const r2 = u * u + v * v;
    if (r2 >= 1) continue;
    const f = (1 - r2) * (1 - r2) * alpha;
    const k = wrap(Math.round(cy + dy)) * N + wrap(Math.round(cx + dx));
    b[k] += (val - b[k]) * f;
  }
};
/** an axis-aligned rect with soft edges (block faces, planks, tiles) blended toward `val` */
const rect = (b: Buf, x0: number, y0: number, w: number, h: number, val: number, alpha: number, soft = 2) => {
  for (let y = Math.floor(y0); y < y0 + h; y++) for (let x = Math.floor(x0); x < x0 + w; x++) {
    const e = Math.min(x - x0, x0 + w - x, y - y0, y0 + h - y);
    const f = clamp01(e / soft) * alpha;
    const k = wrap(y) * N + wrap(x);
    b[k] += (val - b[k]) * f;
  }
};
/** a horizontal line band (mortar, seams) */
const hline = (b: Buf, x0: number, w: number, y: number, thick: number, val: number, alpha: number) => {
  for (let x = Math.floor(x0); x < x0 + w; x++) for (let d = -thick; d <= thick; d++) {
    const f = (1 - Math.abs(d) / (thick + 1)) * alpha;
    const k = wrap(Math.round(y + d)) * N + wrap(x);
    b[k] += (val - b[k]) * f;
  }
};
const vline = (b: Buf, x: number, y0: number, h: number, thick: number, val: number, alpha: number) => {
  for (let y = Math.floor(y0); y < y0 + h; y++) for (let d = -thick; d <= thick; d++) {
    const f = (1 - Math.abs(d) / (thick + 1)) * alpha;
    const k = wrap(y) * N + wrap(Math.round(x + d));
    b[k] += (val - b[k]) * f;
  }
};
/** a crack: a dark wandering stroke */
const crack = (b: Buf, rng: () => number, x: number, y: number, steps: number, val = 0.2) => {
  let a = rng() * Math.PI * 2;
  for (let s = 0; s < steps; s++) {
    a += (rng() - 0.5) * 0.9;
    x += Math.cos(a) * 3; y += Math.sin(a) * 3;
    dab(b, x, y, 2.4, 1.2, a, val, 0.55);
  }
};
const layerNoise = (b: Buf, f: (x: number, y: number) => number, amp: number) => {
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) b[y * N + x] += (f(x, y) - 0.5) * amp;
};
const scatterDabs = (b: Buf, rng: () => number, n: number, lenR: [number, number], widR: [number, number], spread: number, angle?: number, angleJitter = Math.PI) => {
  for (let i = 0; i < n; i++) {
    const len = lenR[0] + rng() * (lenR[1] - lenR[0]);
    const wid = widR[0] + rng() * (widR[1] - widR[0]);
    const ang = angle === undefined ? rng() * Math.PI : angle + (rng() - 0.5) * angleJitter;
    dab(b, rng() * N, rng() * N, len, wid, ang, 0.5 + (rng() - 0.5) * spread, 0.35 + rng() * 0.4);
  }
};

/* ---------------- the painters ---------------- */
const paintPlaster = (b: Buf, rng: () => number) => {
  layerNoise(b, fbm(rng, [128, 48, 16], [0.6, 0.3, 0.1]), 0.22);
  scatterDabs(b, rng, 700, [8, 30], [6, 22], 0.16);
  for (let i = 0; i < 6; i++) dab(b, rng() * N, rng() * N, 40 + rng() * 60, 20 + rng() * 30, rng() * 3, 0.38, 0.35); // damp stains
};
const paintMud = (b: Buf, rng: () => number) => {
  paintPlaster(b, rng);
  for (let i = 0; i < 260; i++) dab(b, rng() * N, rng() * N, 6 + rng() * 9, 0.9, rng() * Math.PI, rng() < 0.5 ? 0.62 : 0.4, 0.6); // straw
};
const paintAshlar = (b: Buf, rng: () => number) => {
  const rows = 8, rh = N / rows;
  for (let r = 0; r < rows; r++) {
    let x = rng() * N;
    const y0 = r * rh;
    const end = x + N;
    while (x < end - 10) {
      const w = Math.min(rh * (1.4 + rng() * 1.6), end - x);
      const v = 0.5 + (rng() - 0.5) * 0.18;
      rect(b, x + 3, y0 + 3, w - 6, rh - 6, v, 0.9, 3);
      // drafted margin (Herodian): a slightly lighter band inside the edge, and a worn light top edge catching the light
      hline(b, x + 4, w - 8, y0 + 6, 1, v + 0.1, 0.7);
      for (let i = 0; i < Math.round(w / 9); i++) dab(b, x + 6 + rng() * (w - 12), y0 + 8 + rng() * (rh - 16), 6 + rng() * 14, 2 + rng() * 4, (rng() - 0.5) * 0.4, v + (rng() - 0.5) * 0.12, 0.5);
      if (rng() < 0.25) dab(b, x + rng() * w, y0 + rh - 6, 5 + rng() * 6, 3, rng() * 3, v - 0.16, 0.6); // chip
      vline(b, x, y0, rh, 2, 0.24, 0.85);
      x += w;
    }
    hline(b, 0, N, y0, 2, 0.22, 0.9);
  }
};
const paintFlagstone = (b: Buf, rng: () => number) => {
  const g = 5, cs = N / g;
  const pts: [number, number, number][] = [];
  for (let j = 0; j < g; j++) for (let i = 0; i < g; i++) pts.push([(i + 0.2 + rng() * 0.6) * cs, (j + 0.2 + rng() * 0.6) * cs, 0.5 + (rng() - 0.5) * 0.2]);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let d1 = 1e9, d2 = 1e9, v = 0.5;
    for (const [px, py, pv] of pts) {
      let dx = Math.abs(x - px), dy = Math.abs(y - py);
      dx = Math.min(dx, N - dx); dy = Math.min(dy, N - dy);
      const d = dx * dx + dy * dy;
      if (d < d1) { d2 = d1; d1 = d; v = pv; } else if (d < d2) d2 = d;
    }
    const edge = Math.sqrt(d2) - Math.sqrt(d1);
    b[y * N + x] = edge < 3 ? 0.24 : edge < 6 ? v + 0.08 : v;   // dark joint, worn light rim, stone face
  }
  scatterDabs(b, rng, 500, [6, 18], [3, 9], 0.12);
};
const paintWood = (b: Buf, rng: () => number) => {
  const rows = 6, rh = N / rows;
  for (let r = 0; r < rows; r++) {
    const v = 0.5 + (rng() - 0.5) * 0.16;
    rect(b, 0, r * rh, N, rh, v, 0.9, 2);
    for (let i = 0; i < 70; i++) dab(b, rng() * N, r * rh + 4 + rng() * (rh - 8), 40 + rng() * 120, 1 + rng() * 1.6, (rng() - 0.5) * 0.04, v + (rng() < 0.5 ? -0.14 : 0.1), 0.55);
    if (rng() < 0.6) { const kx = rng() * N, ky = r * rh + rh / 2; dab(b, kx, ky, 7, 4, 0, v - 0.2, 0.8); dab(b, kx, ky, 18, 7, 0, v - 0.06, 0.4); } // knot
    hline(b, 0, N, r * rh, 1, 0.22, 0.9);
    for (let s = 0; s < 2; s++) vline(b, rng() * N, r * rh, rh, 1, 0.26, 0.8); // plank butt joints
  }
};
const paintSand = (b: Buf, rng: () => number) => {
  const warp = fbm(rng, [128, 64], [0.7, 0.3]);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const w = warp(x, y);
    b[y * N + x] += Math.sin((y / N) * Math.PI * 2 * 14 + w * 9) * 0.07;
  }
  layerNoise(b, fbm(rng, [96, 24], [0.7, 0.3]), 0.16);
  for (let i = 0; i < 2600; i++) dab(b, rng() * N, rng() * N, 1.4, 1.4, 0, rng() < 0.5 ? 0.66 : 0.36, 0.5); // grains
};
const paintGrass = (b: Buf, rng: () => number) => {
  layerNoise(b, fbm(rng, [128, 40], [0.7, 0.3]), 0.3);
  for (let c = 0; c < 140; c++) {
    const cx = rng() * N, cy = rng() * N, base = 0.5 + (rng() - 0.5) * 0.25, ang = rng() * Math.PI;
    for (let i = 0; i < 18; i++) dab(b, cx + (rng() - 0.5) * 30, cy + (rng() - 0.5) * 30, 5 + rng() * 9, 1.1, ang + (rng() - 0.5) * 0.6, base + (rng() - 0.5) * 0.2, 0.7);
  }
};
const paintRock = (b: Buf, rng: () => number) => {
  layerNoise(b, fbm(rng, [160, 60, 20], [0.55, 0.3, 0.15]), 0.3);
  for (let i = 0; i < 380; i++) {
    const len = 10 + rng() * 34, ang = rng() * Math.PI, cx = rng() * N, cy = rng() * N, v = 0.5 + (rng() - 0.5) * 0.24;
    dab(b, cx, cy, len, len * 0.45, ang, v, 0.6);
    dab(b, cx + Math.sin(ang) * len * 0.35, cy - Math.cos(ang) * len * 0.35, len * 0.8, 1.6, ang, v + 0.12, 0.6); // lit facet edge
  }
  for (let i = 0; i < 14; i++) crack(b, rng, rng() * N, rng() * N, 12 + Math.floor(rng() * 24));
};
const paintRoof = (b: Buf, rng: () => number) => {
  const rows = 10, rh = N / rows, cols = 12, cw = N / cols;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * cw / 2;
    for (let c = 0; c < cols; c++) {
      const x0 = c * cw + off, v = 0.5 + (rng() - 0.5) * 0.14;
      for (let y = 0; y < rh; y++) for (let x = 0; x < cw; x++) {
        const across = (x / cw) * 2 - 1;
        const down = y / rh;
        const k = wrap(r * rh + y) * N + wrap(Math.round(x0 + x));
        b[k] = v + 0.16 * Math.cos(across * Math.PI / 2) - 0.1 * Math.abs(across) ** 3 - 0.14 * Math.max(0, down - 0.8) * 5;
      }
    }
  }
  scatterDabs(b, rng, 400, [3, 10], [2, 5], 0.14);
};
const paintBrick = (b: Buf, rng: () => number) => {
  const rows = 16, rh = N / rows, bw = rh * 2.6;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * bw / 2;
    for (let x = -bw; x < N + bw; x += bw) {
      const v = 0.5 + (rng() - 0.5) * 0.2;
      rect(b, x + off + 2, r * rh + 2, bw - 4, rh - 4, v, 0.95, 2);
      for (let i = 0; i < 4; i++) dab(b, x + off + rng() * bw, r * rh + rng() * rh, 5 + rng() * 8, 2, 0, v + (rng() - 0.5) * 0.12, 0.5);
    }
    hline(b, 0, N, r * rh, 1, 0.3, 0.9);
  }
};

const PAINTERS: Record<string, (b: Buf, rng: () => number) => void> = {
  plaster: paintPlaster, mud: paintMud, stoneSide: paintAshlar, stoneTop: paintFlagstone, wood: paintWood, sand: paintSand,
  grass: paintGrass, rock: paintRock, roof: paintRoof, brick: paintBrick,
};
const SIDE: Record<BrushKind, string> = {stone: 'stoneSide', plaster: 'plaster', mud: 'mud', wood: 'wood', sand: 'sand', grass: 'grass', rock: 'rock', roof: 'roof', brick: 'brick'};
const TOP: Record<BrushKind, string> = {stone: 'stoneTop', plaster: 'plaster', mud: 'mud', wood: 'wood', sand: 'sand', grass: 'grass', rock: 'rock', roof: 'roof', brick: 'brick'};

const toTexture = (b: Buf) => {
  // normalise around 0.5 so every kind has a similar overall level (the material decides the strength)
  let mean = 0;
  for (let i = 0; i < b.length; i++) mean += b[i];
  mean /= b.length;
  const data = new Uint8Array(N * N * 4);
  for (let i = 0; i < b.length; i++) {
    const v = Math.round(clamp01(b[i] - mean + 0.5) * 255);
    data[i * 4] = data[i * 4 + 1] = data[i * 4 + 2] = v;
    data[i * 4 + 3] = 255;
  }
  const tex = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
};

const cache = new Map<string, THREE.DataTexture>();
/** A painted value map by internal name (cached per seed). */
const painted = (name: string, seed: number) => {
  const key = `${name}:${seed}`;
  let t = cache.get(key);
  if (!t) {
    const b = new Float32Array(N * N).fill(0.5);
    PAINTERS[name](b, mulberry(seed * 7919 + name.length * 131));
    t = toTexture(b);
    cache.set(key, t);
  }
  return t;
};
/** The [side, top] painted textures for a kind (side = walls and other vertical faces, top = floors and roof tops). */
export const brushTextures = (kind: BrushKind, seed = 1): [THREE.DataTexture, THREE.DataTexture] => [painted(SIDE[kind], seed), painted(TOP[kind], seed + 1)];

/** Raw grey values of a painted texture (for QA sheets / 2D use). */
export const brushPixels = (kind: BrushKind, top = false, seed = 1) => {
  const tex = painted(top ? TOP[kind] : SIDE[kind], top ? seed + 1 : seed);
  return {data: tex.image.data as Uint8Array, size: N};
};

/* ---------------- noise for cloud shadows + dappled leaf light ---------------- */
let noiseTex: THREE.DataTexture | null = null;
/** R = soft cloud masses (low frequency), G = leafy dapple (blobby, higher frequency). Tileable, deterministic. */
export const lightNoise = () => {
  if (noiseTex) return noiseTex;
  const rng = mulberry(4242);
  const cloud = fbm(rng, [170, 85, 40], [0.6, 0.28, 0.12]);
  const leaf = fbm(rng, [36, 18, 9], [0.55, 0.3, 0.15]);
  const data = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const k = (y * N + x) * 4;
    data[k] = Math.round(clamp01(cloud(x, y)) * 255);
    data[k + 1] = Math.round(clamp01(leaf(x, y)) * 255);
    data[k + 2] = 128; data[k + 3] = 255;
  }
  noiseTex = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
  noiseTex.wrapS = noiseTex.wrapT = THREE.RepeatWrapping;
  noiseTex.magFilter = THREE.LinearFilter;
  noiseTex.minFilter = THREE.LinearMipmapLinearFilter;
  noiseTex.generateMipmaps = true;
  noiseTex.needsUpdate = true;
  return noiseTex;
};
