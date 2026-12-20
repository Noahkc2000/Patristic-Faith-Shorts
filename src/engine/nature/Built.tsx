/* WHAT PEOPLE BUILT ON THE LAND (Ultra T20, 2026-12-19; research: 20_NATURE_RESEARCH.md §10, src/lore/02).

   Small drawn pieces that stand on a land of this folder at their true distance, lit by the shot's sun and faded by the
   shot's air: flat-roofed village houses, a village on its hill, terrace walls that follow the real contours of the
   slope, and a threshing floor. Each returns things for <LandscapeShot extra> so ridges in front hide them.

   First-century Judea and Galilee: houses of field stone, mud-plastered, flat roofs with a low parapet, small high
   windows, low doors, an outside stair to the roof; no domes, no towers, no pitched tile roofs in a village; basalt
   (dark) round the lake, limestone (pale) in the hills. Terraces are dry-stone walls 1-2 m high, level along the slope.
   Opt-in. Pure functions. */
import React from 'react';
import {mixHex, hazeMix, inkAt} from './Air';
import {slopeAt, canSee, isWater} from './Land';
import type {LandThing} from './LandKit';
import type {LandscapeCtx} from './Landscape';
import type {Spot} from './PlantKit';

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const h1 = (s: number, n: number) => { const v = Math.sin(s * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

/** The three tones of a built thing in this light and air: the sunlit face, the shaded face, the dark of an opening. */
export function builtTones(c: LandscapeCtx, base: string, dist: number) {
  const day = c.sky.day, lit = mixHex(mixHex(base, c.sky.light, 0.16 * day), '#0C1018', 0.72 * (1 - day)), shade = mixHex(mixHex(mixHex(base, '#3A3C48', 0.36), c.sky.shade, 0.18 * day), '#080A12', 0.74 * (1 - day)), hole = mixHex('#1E1812', '#05060A', 1 - day);
  const hz = (col: string) => hazeMix(col, dist, c.air, {horizon: c.sky.horizonMid});
  return {lit: hz(lit), shade: hz(shade), hole: hz(hole), top: hz(mixHex(lit, '#FFFFFF', 0.08 * day)), ink: inkAt(dist, c.air, 3)};
}

/** One flat-roofed house. `at` = the middle of its front foot. `w`, `d`, `h` in metres. `side` = which side face shows
    (−1 left, +1 right); the face toward the sun is the lit one. */
export const HouseBit: React.FC<{at: Spot; c: LandscapeCtx; w?: number; d?: number; h?: number; side?: 1 | -1; seed?: number; stone?: string; stair?: boolean; upper?: boolean}> = ({at, c, w = 6, d = 5, h = 3.2, side = 1, seed = 1, stone = '#D6C8A8', stair, upper}) => {
  const k = at.k, T = builtTones(c, stone, at.dist), W = w * k, Hh = h * k, sd = d * k * 0.42, rise = d * k * Math.min(0.3, at.fore * 0.9), x0 = at.x - W / 2, y0 = at.y;
  const sunSide = c.plants.lightX >= 0 ? 1 : -1, front = c.plants.lightZ > -0.2 ? T.lit : T.shade, sideC = sunSide === side ? T.lit : T.shade, frontC = sunSide === side && c.plants.lightZ < 0.3 ? T.shade : front;
  const sx = side === 1 ? x0 + W : x0, ex = sx + side * sd, sw = T.ink.w * clamp(k / 14, 0.25, 1), st = {stroke: '#1B1611', strokeWidth: sw, strokeOpacity: T.ink.o * 0.8, strokeLinejoin: 'round' as const};
  const small = Hh < 16, par = Math.max(1, 0.35 * k), doorW = 0.9 * k, doorH = 1.75 * k, dx = x0 + W * (0.25 + 0.4 * h1(seed, 1));
  return <g>
    <path d={`M ${sx} ${y0} L ${ex} ${y0 - rise} L ${ex} ${y0 - rise - Hh} L ${sx} ${y0 - Hh} Z`} fill={sideC} {...st} />
    <rect x={x0} y={y0 - Hh} width={W} height={Hh} fill={frontC} {...st} />
    {/* the roof seen a little from above, with its parapet */}
    <path d={`M ${x0} ${y0 - Hh} L ${x0 + W} ${y0 - Hh} L ${x0 + W + side * sd} ${y0 - Hh - rise} L ${x0 + side * sd} ${y0 - Hh - rise} Z`} fill={T.top} {...st} />
    <rect x={x0} y={y0 - Hh - par * 0.5} width={W} height={par} fill={mixHex(frontC, '#000000', 0.08)} />
    {upper && <g><rect x={x0 + W * 0.45} y={y0 - Hh * 1.72} width={W * 0.5} height={Hh * 0.72} fill={frontC} {...st} /><rect x={x0 + W * 0.62} y={y0 - Hh * 1.5} width={Math.max(1, 0.5 * k)} height={Math.max(1, 0.7 * k)} fill={T.hole} /></g>}
    {!small && <g>
      <path d={`M ${dx} ${y0} L ${dx} ${y0 - doorH + doorW / 2} Q ${dx + doorW / 2} ${y0 - doorH - doorW * 0.1} ${dx + doorW} ${y0 - doorH + doorW / 2} L ${dx + doorW} ${y0} Z`} fill={T.hole} />
      {[0, 1].map((q) => <rect key={q} x={x0 + W * (0.12 + 0.62 * ((h1(seed, 3 + q) + q) / 2))} y={y0 - Hh * 0.8} width={Math.max(1.5, 0.4 * k)} height={Math.max(2, 0.55 * k)} fill={T.hole} />)}
      {/* beam ends under the roof line */}
      {k > 9 && Array.from({length: Math.floor(w / 0.9)}).map((_, q) => <rect key={q} x={x0 + (q + 0.5) * 0.9 * k - 0.07 * k} y={y0 - Hh + par * 0.7} width={0.14 * k} height={0.14 * k} fill={T.hole} opacity={0.6} />)}
      {stair && <path d={`M ${x0 - side * 0} ${y0} ${Array.from({length: 6}).map((_, q) => `l ${(-side * W * 0.07).toFixed(1)} 0 l 0 ${(-Hh / 6).toFixed(1)}`).join(' ')} L ${x0} ${y0 - Hh} Z`} fill={T.shade} {...st} transform={side === 1 ? undefined : `translate(${W} 0)`} />}
    </g>}
    <ellipse cx={at.x + (-c.plants.lightX) * W * 0.3} cy={y0 + 1} rx={W * 0.62} ry={Math.max(1, W * 0.08 * clamp(at.fore * 6, 0.3, 1.4))} fill="#14100C" opacity={0.2 * c.sky.day * T.ink.o} />
  </g>;
};

/** A village on the land: houses packed on a slope, the nearer ones in front, a few with an upper room or a roof stair.
    `X`, `Z` = its middle on the ground (m). Stone: 'limestone' (hills) or 'basalt' (round the lake). */
export function villageThings(c: LandscapeCtx, o: {X: number; Z: number; n?: number; spreadX?: number; spreadZ?: number; seed?: number; stone?: 'limestone' | 'basalt'}): LandThing[] {
  const n = o.n ?? 24, seed = o.seed ?? 1, sx = o.spreadX ?? 90, sz = o.spreadZ ?? 70, base = o.stone === 'basalt' ? '#5C5650' : '#D6C8A8', out: LandThing[] = [];
  for (let i = 0; i < n; i++) { const X = o.X + (h1(seed, i) + h1(seed + 1, i) - 1) * sx, Z = o.Z + (h1(seed + 2, i) + h1(seed + 3, i) - 1) * sz, at = c.spot(X, Z); if (at.x < -200 || at.x > (c.view.W ?? 1080) + 200) continue;
    const col = mixHex(base, h1(seed + 4, i) > 0.5 ? '#C4B08A' : '#E4DAC2', 0.35 * h1(seed + 5, i));
    out.push({Z, el: <HouseBit at={at} c={c} w={lerp(5, 9, h1(seed + 6, i))} d={lerp(4, 7, h1(seed + 7, i))} h={lerp(2.8, 3.6, h1(seed + 8, i))} side={at.x < (c.view.cx ?? 540) ? 1 : -1} seed={seed + i} stone={o.stone === 'basalt' ? mixHex(base, '#6E6862', h1(seed + 5, i)) : col} stair={h1(seed + 9, i) > 0.7} upper={h1(seed + 10, i) > 0.78} />}); }
  return out;
}

/** Terrace walls: dry-stone walls that run LEVEL along a slope, one every few metres of height. They are found on the
    land itself (where the slope crosses each level), so they bend with every fold of the hill. */
export function terraceThings(c: LandscapeCtx, o: {zMin?: number; zMax?: number; /** metres of height between walls */ every?: number; /** only on slopes this steep, degrees */ slope?: [number, number]; cols?: number; seed?: number; stone?: string; wall?: number} = {}): LandThing[] {
  const v = c.view, W = v.W ?? 1080, cx = v.cx ?? W / 2, zMin = o.zMin ?? 40, zMax = o.zMax ?? 900, every = o.every ?? 6, [s0, s1] = o.slope ?? [6, 30], cols = o.cols ?? 72, wall = o.wall ?? 1.3, out: LandThing[] = [], stone = o.stone ?? '#CFC6AE';
  const steps = 70, ratio = Math.pow(zMax / zMin, 1 / steps), runs = new Map<number, {x: number; y: number; Z: number; k: number}[][]>();
  for (let i = 0; i <= cols; i++) { const x = -20 + (i / cols) * (W + 40); let prevH = c.land.H(((x - cx) * zMin) / v.f, zMin), Zp = zMin; const seen = new Set<number>();
    for (let q = 1, Z = zMin * ratio; q <= steps; q++, Z *= ratio) { const X = ((x - cx) * Z) / v.f, h = c.land.H(X, Z), a = Math.floor(prevH / every), b = Math.floor(h / every);
      if (a !== b && h > prevH) { const lvl = Math.max(a, b), u = (lvl * every - prevH) / (h - prevH), Zc = Zp + (Z - Zp) * u, Xc = ((x - cx) * Zc) / v.f, sl = slopeAt(c.land, Xc, Zc, 5).slope;
        if (sl >= s0 && sl <= s1 && !seen.has(lvl)) { seen.add(lvl); const s = c.spot(Xc, Zc), list = runs.get(lvl) ?? []; const last = list[list.length - 1], lp = last?.[last.length - 1];
          if (lp && Math.abs(lp.Z - Zc) < Zc * 0.05 && Math.abs(lp.y - s.y) < 16 && x - lp.x < (W / cols) * 1.6) last.push({x: s.x, y: s.y, Z: Zc, k: s.k}); else list.push([{x: s.x, y: s.y, Z: Zc, k: s.k}]); runs.set(lvl, list); } }
      prevH = h; Zp = Z; } }
  runs.forEach((list, lvl) => list.forEach((run, ri) => { if (run.length < 3) return; const Zm = run.reduce((a, p) => a + p.Z, 0) / run.length, km = v.f / Zm, T = builtTones(c, mixHex(stone, '#B5AA8E', h1((o.seed ?? 1) + lvl, ri)), Zm), th = Math.max(1, wall * km);
    const d = 'M ' + run.map((p) => `${p.x.toFixed(1)} ${(p.y - th / 2).toFixed(1)}`).join(' L ');
    out.push({Z: Zm, el: <g><path d={d} stroke={T.shade} strokeWidth={th} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.9} /><path d={d} stroke={T.lit} strokeWidth={Math.max(0.6, th * 0.4)} fill="none" strokeLinecap="round" strokeLinejoin="round" transform={`translate(0 ${(-th * 0.3).toFixed(1)})`} /></g>}); }));
  return out;
}

/** A threshing floor: a round of hard-trodden earth on open, windy ground near a village, with its heap of grain. */
export function threshingFloor(c: LandscapeCtx, X: number, Z: number, r = 7): LandThing {
  const at = c.spot(X, Z), T = builtTones(c, '#D9C79A', at.dist), rx = r * at.k, ry = Math.max(2, rx * clamp(at.fore, 0.03, 1)), G = builtTones(c, '#D8B55A', at.dist);
  return {Z, el: <g><ellipse cx={at.x} cy={at.y} rx={rx} ry={ry} fill={T.lit} /><ellipse cx={at.x} cy={at.y} rx={rx} ry={ry} fill="none" stroke={T.shade} strokeWidth={Math.max(1, 0.3 * at.k)} opacity={0.7} />
    <path d={`M ${at.x - rx * 0.34} ${at.y} Q ${at.x - rx * 0.1} ${at.y - 1.4 * at.k} ${at.x + rx * 0.02} ${at.y - 1.5 * at.k} Q ${at.x + rx * 0.2} ${at.y - 1.3 * at.k} ${at.x + rx * 0.36} ${at.y} Z`} fill={G.lit} stroke="#1B1611" strokeWidth={T.ink.w * 0.5} strokeOpacity={T.ink.o} />
    <path d={`M ${at.x + rx * 0.02} ${at.y - 1.5 * at.k} Q ${at.x + rx * 0.2} ${at.y - 1.3 * at.k} ${at.x + rx * 0.36} ${at.y} L ${at.x + rx * 0.1} ${at.y} Z`} fill={G.shade} opacity={c.plants.lightX < 0 ? 0.8 : 0.15} /></g>};
}

/** The nearest rise ahead of the camera (the hill across the valley): where it stands and how high, to put a village on. */
export function riseAhead(c: LandscapeCtx, o: {x?: number; zMin?: number; zMax?: number} = {}) {
  const X0 = o.x ?? 0, cam = c.land.H(0, 0) + (c.view.camH ?? 1.6); let best = {X: X0, Z: 300, h: 0, ang: -1e9};
  for (let Z = o.zMin ?? 120; Z < (o.zMax ?? 1500); Z *= 1.04) { const X = (X0 * Z) / 400, h = c.land.H(X, Z), ang = (h - cam) / Z; if (ang > best.ang) best = {X, Z, h, ang}; }
  return best;
}

/** The first open, nearly level, visible piece of ground ahead (for a threshing floor, a dust devil, a camp). */
export function openSpot(c: LandscapeCtx, o: {zMin?: number; zMax?: number; maxSlope?: number; xs?: number[]} = {}): [number, number] | null {
  for (let Z = o.zMin ?? 80; Z < (o.zMax ?? 2500); Z *= 1.12) for (const u of o.xs ?? [0.05, -0.12, 0.2, -0.25]) { const X = u * Z;
    if (!isWater(c.land, X, Z) && slopeAt(c.land, X, Z, 6).slope < (o.maxSlope ?? 4) && canSee(c.land, c.view.camH ?? 1.6, X, Z)) return [X, Z]; }
  return null;
}
