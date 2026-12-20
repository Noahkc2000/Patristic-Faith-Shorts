/* THE LAND BY REGION (Ultra T20, 2026-12-19; research: 20_NATURE_RESEARCH.md §10, §11.4).

   Every video wrote its own hills, and the one shared mountain was an "alpine massif". But the Judean hills are rounded
   and all one height, the plateaus round the lake are flat-topped, Tabor is a dome, the Jordan runs in a trench between
   grey striped badlands and Sinai is jagged granite. Here each region is a HEIGHT FUNCTION in real metres:

       const land = landFor('judeanHills', {seed: 4});
       land.H(X, Z)          height in metres at X metres to the right and Z metres away from the camera
       land.cover(ctx)       the ground's own colour there (soil, plants by month, bare rock on steep ground)

   The same function gives the far skyline, the middle hills and the ground at your feet (LandKit.tsx draws them through
   one camera), so nothing is a cone on a plate: tops are rounded, valleys branch, slopes meet the floor in a curve, and
   left never mirrors right. Pure functions of a seed. */
import {mixHex} from './Air';

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const sst = (a: number, b: number, v: number) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const mixN = (a: number, b: number, k: number) => a + (b - a) * k;

// ───────────────────────────── noise (pure, seeded) ─────────────────────────────
const hash2 = (x: number, y: number, s: number) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453123; return v - Math.floor(v); };
/** Smooth value noise 0..1. */
export function noise2(x: number, y: number, seed = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * xf * (xf * (xf * 6 - 15) + 10), v = yf * yf * yf * (yf * (yf * 6 - 15) + 10);
  const a = hash2(xi, yi, seed), b = hash2(xi + 1, yi, seed), c = hash2(xi, yi + 1, seed), d = hash2(xi + 1, yi + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
/** Layers of noise, each half as tall and twice as fine as the last, each turned a little to hide the grid. 0..1. */
export function fbm2(x: number, y: number, oct = 5, seed = 0, gain = 0.5) {
  let t = 0, a = 0.5, norm = 0, px = x, py = y;
  for (let i = 0; i < oct; i++) { t += a * noise2(px, py, seed + i * 17); norm += a; a *= gain; const nx = px * 1.6 - py * 1.2, ny = px * 1.2 + py * 1.6; px = nx + 5.2; py = ny + 1.3; }
  return t / norm;
}
/** Sharp crests: 1 on the ridge lines, falling away. 0..1. */
export function ridged2(x: number, y: number, oct = 5, seed = 0) {
  let t = 0, a = 0.5, norm = 0, w = 1, px = x, py = y;
  for (let i = 0; i < oct; i++) { let s = 1 - Math.abs(2 * noise2(px, py, seed + i * 31) - 1); s *= s; t += a * s * w; norm += a; w = clamp(s * 2); a *= 0.5; const nx = px * 1.6 - py * 1.2, ny = px * 1.2 + py * 1.6; px = nx + 3.1; py = ny + 7.7; }
  return t / norm;
}
/** Bend the ground plan so ridges curve and valleys fork. */
const warp = (x: number, y: number, k: number, seed: number): [number, number] => [x + k * (fbm2(x, y, 3, seed + 101) - 0.5) * 2, y + k * (fbm2(x + 5.2, y + 1.3, 3, seed + 103) - 0.5) * 2];
/** Ledges: step the height into n levels, with rounded risers, blended with the smooth value. */
const ledges = (e: number, n: number, blend: number) => { const v = e * n, f = v - Math.floor(v), st = (Math.floor(v) + sst(0.25, 0.75, f)) / n; return mixN(e, st, blend); };

// ───────────────────────────── the year (research §11.4) ─────────────────────────────
/** How green the open land is, 0 straw-dry … 1 lush, by month 1-12. Green after the winter rains, flowers February to
    April, turning in May, dry and gold from June to the first rain in late October or November. */
export const GREEN_BY_MONTH = [0.6, 0.85, 1, 0.85, 0.45, 0.15, 0.06, 0.05, 0.05, 0.1, 0.3, 0.45];
export const greenness = (month: number) => { const m = ((month - 1) % 12 + 12) % 12, i = Math.floor(m), f = m - i; return mixN(GREEN_BY_MONTH[i], GREEN_BY_MONTH[(i + 1) % 12], f); };

// ───────────────────────────── types ─────────────────────────────
export type CoverCtx = {X: number; Z: number; /** how many metres one sample of the picture covers here (far land is sampled coarsely: detail finer than this is left out, or it would flicker into bars) */ foot?: number; /** height m */ h: number; /** slope, degrees */ slope: number; /** month 1-12 */ month: number; /** how green the season is 0..1 */ green: number; seed: number};
export type Land = {
  id: LandName; name: string; seed: number;
  /** height in metres at X (right) and Z (away) */ H: (X: number, Z: number) => number;
  /** the ground's own colour there, before light and air */ cover: (c: CoverCtx) => string;
  /** water surface height (m) if the region has a lake or river; land below it is under water */ water?: number;
  /** the water's own colour: near (looking down into it) and far (where it mostly mirrors the sky) */ waterTint?: {near: string; far: string};
  /** is this spot river or lake (for regions where water is a ribbon and not everything below a level) */ wet?: (X: number, Z: number) => boolean;
  /** typical relief, m, and how far to draw, m */ relief: number; far: number;
  /** what the eye should find (used in captions and by the builder) */ look: string;
};
export type LandName = 'judeanHills' | 'judeanDesert' | 'galileeBasin' | 'tabor' | 'jordanValley' | 'sinai' | 'coastal';
export type LandOpts = {seed?: number; /** where on the land the camera stands (m): moves the whole region under it */ at?: [number, number];
  /** which way the camera looks across the land, degrees to the right of the region's own forward (so a valley can be seen along, across or at a slant) */ turn?: number;
  /** keep the ground near the camera gentle within this many metres, so people can stand (0 = raw land) */ apron?: number};

// colours of rock and soil (estimates; research §10.2)
const ROCK = {limestone: '#BDB6A2', limestoneShade: '#9A927E', chalk: '#D6CFB8', flint: '#5E574C', marl: '#CFC9B6', marlDark: '#A9A28C', basalt: '#4A4540', basaltSoil: '#6A5A48', granite: '#B4725C', graniteDark: '#7A4E44', sand: '#D9C08A', kurkar: '#C9A866', terraRossa: '#8E5A3E', rendzina: '#A9997A', loess: '#C2A878'};
const plant = (green: number, lush = 1) => mixHex('#B8A66E', mixHex('#8A9A58', '#6E8E46', lush), green);   // straw → spring green
const speck = (c: CoverCtx, s: number, k = 1) => { const f = (c.foot ?? 0) * 2.5, se = Math.max(s, f); return (fbm2(c.X / se, c.Z / se, 3, c.seed + 400) - 0.5) * k * clamp((s * 1.6) / se, 0.25, 1); };
/** a detail of size `s` metres can be shown here: 1 near, 0 where one sample covers more than it */
const fine = (c: CoverCtx, s: number) => clamp(1.5 - (c.foot ?? 0) / s);

/** Colour by slope: soil and plants under 25°, mixed scree to 35°, bare rock beyond (loose ground cannot lie steeper). */
const bySlope = (c: CoverCtx, soil: string, scree: string, rock: string, rockShare = 0) => {
  const patch = clamp(rockShare + speck(c, 60, 0.9)), base = mixHex(soil, scree, sst(22, 34, c.slope));
  return mixHex(mixHex(base, rock, patch * 0.7), rock, sst(33, 42, c.slope));
};

// ───────────────────────────── the regions ─────────────────────────────
function build(id: LandName, seed: number): Omit<Land, 'id' | 'seed'> {
  switch (id) {
    case 'judeanHills': {
      // broad rounded tops nearly all at ONE level, valleys cut between them, natural ledges where hard and soft beds alternate
      const H = (X: number, Z: number) => { const [x, y] = warp(X / 2600, Z / 2600, 0.3, seed); let e = fbm2(x, y, 5, seed); e = Math.pow(clamp(e * 1.25), 1.3);
        const crest = 0.5, top = crest * Math.tanh((e / crest) * 1.25) / Math.tanh(1.25);        // tops flatten toward one shared height
        return 520 * ledges(clamp(top / crest), 15, 0.5) + 14 * (fbm2(X / 260, Z / 260, 3, seed + 9) - 0.5); };
      return {name: 'the Judean hill country', H, relief: 480, far: 45000, look: 'broad rounded tops all at one level, step-like ledges, narrow valleys, pale limestone breaking through red-brown soil',
        cover: (c) => bySlope(c, mixHex(mixHex(ROCK.terraRossa, ROCK.rendzina, 0.45 + speck(c, 300, 0.5)), plant(c.green, 0.7), 0.35 + 0.5 * c.green), ROCK.limestoneShade, ROCK.limestone, 0.38)};
    }
    case 'judeanDesert': {
      // a stepped plateau falling east to the rift: flat benches, round chalk domes, sharp canyons, the last cliff above
      // the Dead Sea, the sea, and the wall of Moab beyond it (about 40 km off, higher than where you stand)
      const H = (X: number, Z: number) => { const [x, y] = warp(X / 3000, Z / 3000, 0.5, seed); let e = fbm2(x, y, 5, seed);
        const canyon = Math.abs(2 * fbm2(x * 1.7 + 9, y * 1.7, 4, seed + 7) - 1), cut = 1 - sst(0.0, 0.16, canyon);    // a winding canyon where the noise crosses zero
        e = ledges(clamp(e * 1.15), 6, 0.8) - 0.42 * cut * (0.4 + 0.6 * e);
        const shore = 21000 + 1500 * (fbm2(X / 6000, 0.7, 2, seed + 21) - 0.5), land = 1 - sst(shore - 1400, shore - 200, Z);   // the last scarp
        const moab = 1500 * Math.pow(sst(36000, 47000, Z + 2500 * (fbm2(X / 7000, 2.2, 3, seed + 23) - 0.5)), 1.3) * (0.92 + 0.16 * fbm2(X / 5000, Z / 5000, 3, seed + 25));
        return (520 * e - 0.021 * Math.min(Z, shore) + 10 * (fbm2(X / 180, Z / 180, 3, seed + 9) - 0.5)) * land + (1 - land) * -470 + moab; };
      return {name: 'the Judean desert', H, water: -440, waterTint: {near: '#4E8C92', far: '#A8CBD8'}, relief: 560, far: 60000, look: 'flat benches and soft round chalk domes cut by sharp canyons, bare and pale; far below, the Dead Sea, and the wall of Moab beyond it',
        cover: (c) => { if (c.Z > 30000) return mixHex('#B79A80', '#9C8470', clamp(0.5 + speck(c, 4000, 1.4)));
          const band = (Math.abs(((c.h / 9) % 1 + 1) % 1 - 0.5) < 0.06 && c.slope > 24 ? 1 : 0) * fine(c, 9); return mixHex(bySlope(c, mixHex(mixHex(ROCK.chalk, '#C9B994', 0.35 + speck(c, 500, 0.9)), plant(c.green * 0.5, 0), 0.14 * c.green), mixHex(ROCK.chalk, ROCK.marlDark, 0.45), mixHex(ROCK.chalk, '#B8AC8E', 0.3), 0.6), ROCK.flint, band * 0.55); }};
    }
    case 'galileeBasin': {
      // the camera on the west shore; the lake; beyond it flat-topped plateaus ending in a rim, with a long concave fall to the water
      const w0 = 1 + 0.1 * (fbm2(0, 0, 3, seed + 3) - 0.5);
      const lake = (X: number, Z: number) => { const a = 10500, b = 6500, zc = b * w0 + 6, w = 1 + 0.1 * (fbm2(X / 4000, Z / 4000, 3, seed + 3) - 0.5); return Math.hypot(X / a, (Z - zc) / b) / w; };   // < 1 = water; the waterline passes about 6 m in front of the origin
      const H = (X: number, Z: number) => { const r = lake(X, Z);
        if (r < 1) return -0.05 - 4 * (1 - r) * 60 * 0 - 30 * sst(1, 0.6, r) - 12 * (1 - r);                                                                    // lake bed
        const d = (r - 1) * 6500, side = Z > 5000 ? 1 : sst(-2000, 5000, Z);                                             // metres from the shore; the far side carries the plateau
        const topH = mixN(60, 430, side) * (0.86 + 0.28 * fbm2(X / 5200, Z / 5200, 3, seed)), u = clamp(d / mixN(900, 2400, side));
        const notch = 1 - 0.42 * Math.pow(1 - Math.abs(2 * noise2(X / 1700, 3.3, seed + 5) - 1), 3) * sst(0.15, 0.9, u);     // dry valleys notch the rim
        const beach = 0.07 * Math.min(d, 30) + 0.012 * Math.max(0, d - 30);
        return Math.max(beach, topH * Math.pow(u, 1.8) * notch) + (u >= 1 ? 26 * (fbm2(X / 900, Z / 900, 4, seed + 2) - 0.5) : 0) + 2.5 * (fbm2(X / 40, Z / 40, 3, seed + 9) - 0.5) * clamp(d / 30); };
      return {name: 'the Sea of Galilee', H, water: 0, waterTint: {near: '#3F6F78', far: '#9DBFD6'}, relief: 430, far: 26000, look: 'the lake, and beyond it flat-topped dark plateaus that end in a rim and fall in a long curve to the water',
        cover: (c) => c.h < 1.2 && c.slope < 9 ? mixHex(ROCK.basalt, '#8C8474', 0.55 + speck(c, 6, 0.5)) : bySlope(c, mixHex(ROCK.basaltSoil, plant(c.green, 0.8), 0.3 + 0.55 * c.green), mixHex(ROCK.basalt, ROCK.basaltSoil, 0.5), ROCK.basalt, 0.2)};
    }
    case 'tabor': {
      // a lone near-half-sphere on a plain: no peak, no side ridges, wooded
      const H = (X: number, Z: number) => { const dx = (X - 250) / 1500, dz = (Z - 6200) / 1300, r2 = dx * dx + dz * dz, dome = r2 < 1 ? Math.sqrt(1 - r2) : 0;
        return 430 * Math.pow(dome, 0.82) * (1 + 0.05 * (fbm2(X / 500, Z / 500, 3, seed) - 0.5)) + 22 * fbm2(X / 2400, Z / 2400, 4, seed + 2) + 90 * sst(9000, 22000, Z) * fbm2(X / 5000, Z / 5000, 4, seed + 6); };
      return {name: 'Mount Tabor and the plain', H, relief: 440, far: 36000, look: 'one round dome standing alone on a plain, wooded, with no peak',
        cover: (c) => c.h > 60 && c.slope > 6 ? mixHex('#55683E', '#6E7E4A', 0.5 + speck(c, 120, 0.8)) : mixHex(mixHex('#9A7A52', plant(c.green, 1), 0.3 + 0.6 * c.green), '#C9B06A', (fbm2(c.X / 380, c.Z / 240, 2, c.seed + 8) > 0.56 ? 0.5 : 0) * (1 - c.green * 0.5))};
    }
    case 'jordanValley': {
      // three flat levels: the valley floor, a band of bare grey badlands, the green flood trench with the winding brown river; far scarps
      const mid = (Z: number) => 190 * Math.sin(Z / 310 + seed) + 120 * Math.sin(Z / 137 + seed * 2.3) + 60 * Math.sin(Z / 61 + 1.7);     // the river's bends
      const H = (X: number, Z: number) => { const d = Math.abs(X - mid(Z)), zor = 520 + 160 * (fbm2(Z / 900, 1.7, 2, seed) - 0.5), bad = sst(zor, zor + 360, Math.abs(X));
        const floor = 46 * bad, rills = 30 * ridged2(X / 95, Z / 95, 4, seed + 4) * sst(zor - 60, zor + 120, Math.abs(X)) * (1 - sst(zor + 240, zor + 520, Math.abs(X)));
        const bank = d < 15 ? -2.2 : d < 26 ? -2.2 + ((d - 15) / 11) * 3.4 : 1.2 + 1.6 * fbm2(X / 60, Z / 60, 3, seed + 8);
        const scarp = 1300 * Math.pow(sst(4200, 9500, Math.abs(X) + 400 * (fbm2(Z / 3000, 0.3, 3, seed + 12) - 0.5)), 1.4) * (0.9 + 0.2 * fbm2(X / 4000, Z / 4000, 3, seed + 14));
        return (Math.abs(X) < zor + 40 ? bank : 0) * (1 - bad) + floor + rills + scarp; };
      return {name: 'the lower Jordan', H, water: -0.6, waterTint: {near: '#9A8456', far: '#B7A27C'}, wet: (X, Z) => Math.abs(X - mid(Z)) < 15, relief: 1300, far: 40000, look: 'a winding brown river in a green thicket, bare grey striped badlands either side, a flat valley floor and far flat-topped scarps',
        cover: (c) => { const zorish = c.h < 9, stripe = (0.5 + 0.5 * Math.sin(((c.h + 3 * fbm2(c.X / 200, c.Z / 200, 2, c.seed)) / 2.4) * 6.283)) * fine(c, 2.4) + 0.5 * (1 - fine(c, 2.4));
          if (zorish) return mixHex('#6E8A4A', '#4E6E3A', clamp(0.4 + speck(c, 30, 0.9)));
          if (c.h < 110 && c.slope > 7) return mixHex(ROCK.marl, ROCK.marlDark, 0.25 + 0.5 * stripe);
          return c.h < 110 ? mixHex(ROCK.loess, plant(c.green * 0.6, 0), 0.15 + 0.2 * c.green) : bySlope(c, mixHex('#A8926E', plant(c.green * 0.4, 0), 0.15), '#9A8468', '#B49C7C', 0.6); }};
    }
    case 'sinai': {
      // jagged saw-tooth granite above boulder-filled dry valleys; no soil
      const H = (X: number, Z: number) => { const [x, y] = warp(X / 2300, Z / 2300, 0.5, seed), r = ridged2(x, y, 6, seed), floor = sst(0.2, 0.42, r);
        return 900 * Math.pow(r, 1.25) * (0.75 + 0.5 * fbm2(x * 0.5, y * 0.5, 2, seed + 3)) * floor + 20 * fbm2(X / 300, Z / 300, 3, seed + 5); };
      return {name: 'south Sinai', H, relief: 900, far: 40000, look: 'jagged saw-tooth red granite peaks above sandy dry valleys, no soil, no trees',
        cover: (c) => c.slope < 14 && c.h < 120 ? mixHex(ROCK.sand, '#C8A070', 0.3 + speck(c, 90, 0.6)) : mixHex(mixHex(ROCK.granite, ROCK.graniteDark, clamp(0.35 + speck(c, 260, 1.2))), '#C89474', sst(20, 36, 40 - c.slope) * 0.5)};
    }
    default: {
      // the coastal plain: low straight sandstone ridges parallel to the shore, red sandy troughs
      const H = (X: number, Z: number) => 26 * Math.pow(0.5 + 0.5 * Math.sin(Z / 420 + 1.3 * (fbm2(X / 1500, Z / 1500, 2, seed) - 0.5) * 3), 2.2) + 12 * fbm2(X / 800, Z / 800, 4, seed + 2);
      return {name: 'the coastal plain', H, relief: 40, far: 30000, look: 'low straight gold sandstone ridges with red sandy troughs between', cover: (c) => bySlope(c, mixHex('#A86A44', plant(c.green, 0.9), 0.3 + 0.5 * c.green), ROCK.kurkar, ROCK.kurkar, 0.15)};
    }
  }
}

/** A region as a height function under the camera. `at` chooses where on the land the camera stands; `apron` keeps the
    first metres round the camera gentle so people can stand there. */
export function landFor(id: LandName, o: LandOpts = {}): Land {
  const seed = o.seed ?? 1, b = build(id, seed), [ax, az] = o.at ?? [0, 0], apron = o.apron ?? (id === 'galileeBasin' || id === 'jordanValley' ? 0 : 40);
  const a = ((o.turn ?? 0) * Math.PI) / 180, ca = Math.cos(a), sa = Math.sin(a), wx = (X: number, Z: number) => ax + X * ca + Z * sa, wz = (X: number, Z: number) => az - X * sa + Z * ca;
  const raw = (X: number, Z: number) => b.H(wx(X, Z), wz(X, Z)), h0 = raw(0, 0);
  const H = apron > 0 ? (X: number, Z: number) => { const d = Math.hypot(X, Z), k = sst(apron * 0.4, apron * 3, d); return mixN(h0 + 0.25 * (raw(X, Z) - h0), raw(X, Z), k); } : raw;
  return {...b, id, seed, H, wet: b.wet ? (X, Z) => b.wet!(wx(X, Z), wz(X, Z)) : undefined, cover: (c) => b.cover({...c, X: wx(c.X, c.Z), Z: wz(c.X, c.Z)})};
}
export const LAND_NAMES: LandName[] = ['judeanHills', 'judeanDesert', 'galileeBasin', 'tabor', 'jordanValley', 'sinai', 'coastal'];

/** Slope (degrees) and the two tilts of the ground at a spot, measured over `step` metres. */
export function slopeAt(land: Land, X: number, Z: number, step = 6) {
  const gx = (land.H(X + step, Z) - land.H(X - step, Z)) / (2 * step), gz = (land.H(X, Z + step) - land.H(X, Z - step)) / (2 * step);
  return {gx, gz, slope: Math.atan(Math.hypot(gx, gz)) * 180 / Math.PI};
}
/** Is this spot under water? */
export const isWater = (land: Land, X: number, Z: number, h?: number) => land.water != null && (land.wet ? land.wet(X, Z) : (h ?? land.H(X, Z)) < land.water);

/** A cut through the land: heights along a straight line (the self-test and the builder read ridge lines with this). */
export function profile(land: Land, from: [number, number], to: [number, number], n = 200) {
  return Array.from({length: n}, (_, i) => { const u = i / (n - 1), X = mixN(from[0], to[0], u), Z = mixN(from[1], to[1], u); return {u, X, Z, h: land.H(X, Z)}; });
}
/** Find a place to stand, looking along +Z. Pure search on a grid.
    'across' = on a slope with a valley in front and a hillside facing you (hill country);
    'ledge'  = on a height with the land falling away in front (a wide view);
    'floor'  = on a flat valley floor with high ground some kilometres ahead (a desert wadi);
    'top'    = the highest point about. */
export function standSpot(id: LandName, seed: number, o: {near?: [number, number]; r?: number; step?: number; want?: 'ledge' | 'across' | 'floor' | 'top'} = {}): [number, number] {
  const land = landFor(id, {seed, apron: 0}), [nx, nz] = o.near ?? [0, 0], r = o.r ?? 3000, st = o.step ?? 250; let best: [number, number] = [nx, nz], bs = -1e9;
  for (let x = nx - r; x <= nx + r; x += st) for (let z = nz - r; z <= nz + r; z += st) {
    const h = land.H(x, z), s = slopeAt(land, x, z, 20).slope, a = [150, 400, 800, 1400, 2200, 3500, 5500].map((d) => land.H(x, z + d) - h);
    const side = Math.max(land.H(x - 350, z + 500) - h, land.H(x + 350, z + 500) - h);
    let score = 0;
    if (o.want === 'top') score = -Math.max(...a) - s * 4;
    else if (o.want === 'floor') score = Math.min(Math.max(a[4], a[5], a[6]), 600) / 4 - Math.abs(a[0]) * 2 - Math.abs(a[1]) * 1.2 - Math.abs(a[2]) * 0.5 - Math.max(0, side - 60) * 0.6 - s * 6;
    else if (o.want === 'across') score = Math.min(-Math.min(a[0], a[1]), 70) * 1.2 + Math.min(Math.max(a[3], a[4], a[5]), 160) * 0.8 - Math.max(0, a[0]) * 6 - Math.max(0, a[1]) * 3 - s * 3;
    else score = Math.min(-(a[1] + a[2]) / 2, 200) + 0.3 * Math.min(Math.max(a[5], a[6]), 300) - Math.max(0, a[0]) * 6 - s * 6;
    if (score > bs) { bs = score; best = [x, z]; }
  }
  return best;
}
/** Can you see a spot from the camera? (the line of sight clears the land between) */
export function canSee(land: Land, camH: number, X: number, Z: number, n = 40) {
  const y0 = land.H(0, 0) + camH, y1 = Math.max(land.water ?? -1e9, land.H(X, Z)) + 0.2;
  for (let i = 1; i < n; i++) { const u = i / n; if (land.H(X * u, Z * u) > y0 + (y1 - y0) * u) return false; }
  return true;
}
