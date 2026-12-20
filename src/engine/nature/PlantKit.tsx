/* PLANTS OF THE LAND, IN ONE WIND (Ultra T20, 2026-12-19; research: 20_NATURE_RESEARCH.md §11, §12).

   Fourteen trees and shrubs of first-century Judea and Galilee, at their real sizes and in their real shapes, plus
   reeds, a grain field, grass, thorn cushions, stones and spring flowers. Every one of them:
     · is built as a real tree is: a leaning trunk that forks into limbs, limbs into branches, a clump of leaves at each
       branch END, sky showing between the clumps (never a ball on a stick, never mirrored);
     · is lit from the shot's sun side in three tones (light, body, shade), brightness only;
     · fades into the shot's air with distance and loses detail as it gets small (three steps);
     · moves in the SHOT'S wind (`ctx.wind`): trunks hardly at all, clumps a few degrees, gusts cross from one tree to the
       next, olives flash silver;
     · follows the month: figs, almonds, terebinths and poplars are bare in winter, almonds blossom in February.

       const ctx = plantCtx({view, sun, light: skyModel, air, horizonColour, month: 4, t, wind});
       <Tree2D species="olive" at={landSpot(view, land, X, Z)} ctx={ctx} seed={3} />

   Pure functions of the frame. Opt-in. */
import React from 'react';
import {mixHex, hazeMix, airK, type Air} from './Air';
import type {SkyBody} from './SunMoon';
import type {Wind} from '../secondary/WindField';
import {greenness, isWater, slopeAt, type Land, type LandName} from './Land';
import type {LandLight, LandThing, LandView} from './LandKit';

const RAD = Math.PI / 180;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const h1 = (s: number, n: number) => { const v = Math.sin(s * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// ───────────────────────────── the shot's light, air, season and wind for every plant ─────────────────────────────
export type PlantCtx = {t: number; wind: Wind | null; /** −1 the sun is on the left of the picture … +1 on the right */ lightX: number; /** +1 the sun is behind the camera (front light) … −1 ahead (back light) */ lightZ: number;
  sunHeight: number; light: LandLight; air: Air; horizonColour: string; month: number; green: number};
export function plantCtx(o: {view: {heading: number}; sun: SkyBody; light: LandLight; air: Air; horizonColour: string; month?: number; t?: number; wind?: Wind | null}): PlantCtx {
  const rel = (o.sun.az - o.view.heading) * RAD, month = o.month ?? 4;
  return {t: o.t ?? 0, wind: o.wind ?? null, lightX: Math.sin(rel), lightZ: -Math.cos(rel), sunHeight: o.sun.height, light: o.light, air: o.air, horizonColour: o.horizonColour, month, green: greenness(month)};
}
/** Where a plant stands in the picture. */
export type Spot = {/** foot of the plant, px */ x: number; y: number; /** px per metre here */ k: number; /** metres from the camera */ dist: number; /** how flat the ground looks here: px of picture height per px of depth (camera height ÷ distance) */ fore: number; X?: number; Z?: number};
/** A spot on a land (LandKit) from its ground coordinates. */
export function landSpot(view: LandView, land: Land, X: number, Z: number): Spot {
  const camH = view.camH ?? 1.6, cam = land.H(0, 0) + camH, h = Math.max(land.water ?? -1e9, land.H(X, Z)), k = view.f / Z;
  return {x: (view.cx ?? (view.W ?? 1080) / 2) + X * k, y: view.horizon - (h - cam) * k, k, dist: Math.hypot(X, Z), fore: clamp((cam - h) / Z, 0.02, 1), X, Z};
}

const tones = (c: string, ctx: PlantCtx, dist: number) => {
  const d = ctx.light.day, night = (x: string) => mixHex(x, '#0A0E18', 0.72 * (1 - d)), hz = (x: string) => hazeMix(night(x), dist, ctx.air, {horizon: ctx.horizonColour});
  return {body: hz(c), light: hz(mixHex(mixHex(c, '#FFFFFF', 0.16 * d), ctx.light.light, 0.22 * d)), shade: hz(mixHex(mixHex(c, '#000000', 0.4), ctx.light.shade, 0.22))};
};
const ink = (dist: number, ctx: PlantCtx) => clamp(airK(dist, ctx.air.V) * (1 - dist / 260));

/** A lumpy closed outline: a heap of small rounded bumps, flatter underneath. Never a circle. */
export function lumpy(cx: number, cy: number, rx: number, ry: number, seed: number, lobes = 9, n = 40): string {
  const pts: string[] = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, bump = Math.pow(Math.abs(Math.sin((a * lobes) / 2 + h1(seed, 1) * 6)), 0.7), slow = 1 + 0.16 * Math.sin(a * 2 + h1(seed, 2) * 6) + 0.1 * Math.sin(a * 3 + h1(seed, 3) * 6);
    const r = (0.8 + 0.2 * bump) * slow, under = Math.sin(a) > 0 ? 0.72 : 1;
    pts.push(`${(cx + Math.cos(a) * rx * r).toFixed(1)} ${(cy + Math.sin(a) * ry * r * under).toFixed(1)}`); }
  return `M ${pts.join(' L ')} Z`;
}

// ───────────────────────────── the species (sizes: research §11.1; colours are estimates) ─────────────────────────────
export type Habit = 'round' | 'column' | 'cone' | 'parasol' | 'palm' | 'shrub' | 'feather' | 'fountain';
export type Species = {name: string; habit: Habit; /** height m [low, high] */ h: [number, number]; /** crown width ÷ height */ wide: number; /** bare trunk as a share of the height */ trunk: number; /** trunk thickness ÷ height */ thick: number;
  leaf: string; /** underside or second tone */ under?: string; bark: string; /** main limbs */ limbs: [number, number]; /** how see-through the crown is 0 dense … 1 open */ open: number;
  /** months (1-12) with no leaves */ bare?: number[]; /** months in blossom, and its colour */ blossom?: {months: number[]; colour: string}; /** where it grows (for the builder and the self-test) */ where: string; stiff: number};
export const TREE_SPECIES = {
  olive: {name: 'olive', habit: 'round', h: [5, 8], wide: 1.25, trunk: 0.26, thick: 0.085, leaf: '#7C8B6A', under: '#C9CFC0', bark: '#7A7466', limbs: [3, 4], open: 0.45, where: 'hills everywhere, terraces', stiff: 1.2},
  fig: {name: 'fig', habit: 'round', h: [3, 6], wide: 1.45, trunk: 0.2, thick: 0.05, leaf: '#5E8C3A', bark: '#A9A294', limbs: [3, 5], open: 0.3, bare: [12, 1, 2, 3], where: 'courtyards, vineyards', stiff: 1.1},
  datePalm: {name: 'date palm', habit: 'palm', h: [10, 18], wide: 0.5, trunk: 0.8, thick: 0.024, leaf: '#6F8F5A', bark: '#8A7558', limbs: [1, 1], open: 0.5, where: 'Jericho, the Jordan valley, the lake shore, oases; not the cold high ridges', stiff: 1.6},
  sycamore: {name: 'sycamore fig', habit: 'round', h: [10, 16], wide: 1.35, trunk: 0.18, thick: 0.075, leaf: '#3F6B35', bark: '#9A8B72', limbs: [4, 5], open: 0.15, where: 'warm lowlands only: Jericho, the coast', stiff: 1.8},
  almond: {name: 'almond', habit: 'round', h: [3, 4.5], wide: 1.05, trunk: 0.28, thick: 0.05, leaf: '#7FA05A', bark: '#4A4038', limbs: [3, 4], open: 0.45, bare: [11, 12, 1, 2], blossom: {months: [2], colour: '#F6E4EA'}, where: 'hills, terraces', stiff: 0.9},
  terebinth: {name: 'terebinth', habit: 'round', h: [6, 9], wide: 1.4, trunk: 0.24, thick: 0.08, leaf: '#4E6B3A', bark: '#6A5A48', limbs: [3, 5], open: 0.2, bare: [12, 1, 2], where: 'hills, valleys; a good lone tree', stiff: 1.6},
  taborOak: {name: 'Tabor oak', habit: 'round', h: [9, 14], wide: 1.2, trunk: 0.25, thick: 0.07, leaf: '#3D5E33', bark: '#5E5246', limbs: [4, 5], open: 0.25, where: 'lower Galilee, Tabor, Sharon: open park woodland', stiff: 1.8},
  kermesOak: {name: 'kermes oak scrub', habit: 'shrub', h: [1.2, 4], wide: 1.3, trunk: 0.05, thick: 0.05, leaf: '#2F4A2C', bark: '#4A4038', limbs: [2, 3], open: 0.05, where: 'the main shrub of hill scrub', stiff: 2.2},
  carob: {name: 'carob', habit: 'round', h: [7, 11], wide: 1.3, trunk: 0.14, thick: 0.08, leaf: '#35552E', bark: '#5E5246', limbs: [4, 5], open: 0.08, where: 'hills, coast', stiff: 2},
  cypress: {name: 'cypress (garden column)', habit: 'column', h: [10, 18], wide: 0.15, trunk: 0.05, thick: 0.02, leaf: '#2C4A33', bark: '#5E5246', limbs: [1, 1], open: 0, where: 'by buildings; use few', stiff: 2.4},
  cypressWild: {name: 'cypress (wild form)', habit: 'cone', h: [10, 16], wide: 0.42, trunk: 0.1, thick: 0.03, leaf: '#2C4A33', bark: '#5E5246', limbs: [1, 1], open: 0.2, where: 'hillsides; use few', stiff: 2.2},
  tamarisk: {name: 'tamarisk', habit: 'feather', h: [2, 6], wide: 0.95, trunk: 0.1, thick: 0.04, leaf: '#8C9C82', bark: '#6A5A48', limbs: [3, 5], open: 0.5, blossom: {months: [3, 4, 5, 6, 7, 8, 9], colour: '#E9CFD6'}, where: 'Jordan banks, salty ground, desert', stiff: 0.7},
  poplar: {name: 'Euphrates poplar', habit: 'round', h: [8, 14], wide: 0.6, trunk: 0.3, thick: 0.045, leaf: '#7F9A6A', under: '#B9C6A4', bark: '#8E8676', limbs: [3, 4], open: 0.3, bare: [12, 1, 2], where: 'river banks, in thickets', stiff: 0.9},
  acacia: {name: 'umbrella acacia', habit: 'parasol', h: [3, 6], wide: 2.2, trunk: 0.5, thick: 0.05, leaf: '#6E7F4A', bark: '#5A4A3C', limbs: [4, 5], open: 0.35, where: 'desert dry-valley beds, far apart', stiff: 1.6},
  broom: {name: 'white broom', habit: 'fountain', h: [1.5, 3], wide: 1.3, trunk: 0.05, thick: 0.02, leaf: '#A9B39A', bark: '#8E8676', limbs: [5, 7], open: 0.7, blossom: {months: [1, 2, 3, 4], colour: '#F4F1E8'}, where: 'desert', stiff: 0.6},
} satisfies Record<string, Species>;
export type SpeciesName = keyof typeof TREE_SPECIES;
/** Plants that must never appear in a first-century scene (research §11.5). */
export const NEVER_PLANT = ['prickly pear', 'agave', 'cactus', 'maize', 'tomato', 'sunflower', 'eucalyptus', 'pine forest', 'orange', 'lemon', 'bougainvillea', 'fan palm', 'lawn', 'birch', 'fir'];

// ───────────────────────────── the skeleton of a broadleaf tree ─────────────────────────────
type Seg = {x0: number; y0: number; x1: number; y1: number; w0: number; w1: number; order: number};
type Clump = {x: number; y: number; r: number; back: boolean; /** branch end it turns about */ px: number; py: number; u: number; seed: number};
export type TreePlan = {H: number; W: number; segs: Seg[]; clumps: Clump[]; bare: boolean; blossom: boolean; sp: Species};

/** The tree as numbers, in metres, origin at its foot, y up. A leaning trunk with one bend, forking at 30-40 % of the
    height into 2-5 limbs (each child 0.6-0.8 as long, thickness by Leonardo's rule), each limb forking again, a clump at
    every branch end in three sizes. */
export function planTree(species: SpeciesName, seed = 1, month = 4, age = 0.6): TreePlan {
  const sp: Species = TREE_SPECIES[species], H = lerp(sp.h[0], sp.h[1], clamp(age * 0.7 + h1(seed, 1) * 0.3)), W = H * sp.wide * (0.9 + 0.2 * h1(seed, 2));
  const bare = !!sp.bare?.includes(month), blossom = !!sp.blossom?.months.includes(month), segs: Seg[] = [], clumps: Clump[] = [];
  const lean = (h1(seed, 3) - 0.5) * 0.22 * H * sp.trunk * 2, forkY = H * sp.trunk, tw = H * sp.thick, shift = (h1(seed, 4) - 0.5) * 0.24 * W;
  if (sp.habit === 'round' || sp.habit === 'parasol') {
    segs.push({x0: 0, y0: 0, x1: lean, y1: forkY, w0: tw * 1.25, w1: tw * 0.85, order: 0});
    const nL = Math.round(lerp(sp.limbs[0], sp.limbs[1], h1(seed, 5))), para = sp.habit === 'parasol', topY = para ? H * 0.9 : H;
    for (let i = 0; i < nL; i++) {
      const u = nL === 1 ? 0.5 : i / (nL - 1), side = (u - 0.5) * 2 + (h1(seed, 10 + i) - 0.5) * 0.5, big = 0.75 + 0.5 * h1(seed, 20 + i);
      // lower limbs run more level, upper ones more upright
      const ex = lean + shift + side * W * (para ? 0.3 : 0.25) * big, ey = para ? topY - Math.abs(side) * H * 0.05 - h1(seed, 30 + i) * H * 0.04 : forkY + (topY - forkY) * (0.4 + 0.3 * (1 - Math.abs(side)) + 0.1 * h1(seed, 30 + i)), lw = tw * 0.71 * (0.8 + 0.3 * big);
      segs.push({x0: lean, y0: forkY, x1: ex, y1: ey, w0: lw, w1: lw * 0.6, order: 1});
      const nB = bare || para ? 3 : 2 + (h1(seed, 40 + i) > 0.55 ? 1 : 0), fill = 1 - sp.open * 0.45;
      if (!bare || sp.blossom) clumps.push({x: ex, y: ey + (para ? 0 : W * 0.04), r: W * 0.2 * fill * (para ? 1.2 : 1), back: i % 2 === 0, px: lean, py: forkY, u: clamp(ey / H), seed: seed * 53 + i});
      for (let j = 0; j < nB; j++) {
        const v = nB === 1 ? 0 : j / (nB - 1) - 0.5, len = (para ? W * 0.2 : Math.max(W * 0.16, Math.hypot(ex - lean, ey - forkY) * 0.5)) * (0.7 + 0.5 * h1(seed, 50 + i * 7 + j));
        const ang = para ? (v + side * 0.4) * 1.5 : Math.atan2(ex - lean, ey - forkY) + v * 1.5 + (h1(seed, 60 + i * 7 + j) - 0.5) * 0.4;
        const bx = ex + Math.sin(ang) * len, by = para ? ey + (0.02 + 0.06 * h1(seed, 61 + i * 7 + j)) * H : Math.min(H * 0.99, ey + Math.cos(ang) * len * 0.8);
        segs.push({x0: ex, y0: ey, x1: bx, y1: by, w0: lw * 0.6, w1: lw * 0.3, order: 2});
        if (bare) for (let q = 0; q < 3; q++) { const a2 = ang + (q - 1) * 0.6 + (h1(seed, 70 + i * 9 + j * 3 + q) - 0.5) * 0.4, l2 = len * 0.6; segs.push({x0: bx, y0: by, x1: bx + Math.sin(a2) * l2, y1: by + Math.cos(a2) * l2 * 0.9, w0: lw * 0.28, w1: lw * 0.08, order: 3}); }
        // three sizes of clump; the biggest off the middle
        const cls = h1(seed, 80 + i * 7 + j), r = W * (cls > 0.72 ? 0.25 : cls > 0.3 ? 0.19 : 0.13) * fill * (para ? 1.15 : 1);
        clumps.push({x: bx, y: Math.min(by + (para ? 0 : r * 0.2), H - r * 0.7), r, back: h1(seed, 90 + i * 7 + j) < 0.3, px: ex, py: ey, u: clamp(by / H), seed: seed * 31 + i * 7 + j});
      }
    }
    if (!para && sp.open < 0.5 && (!bare || sp.blossom)) clumps.push({x: lean + shift * 1.2, y: forkY + (H - forkY) * 0.55, r: W * 0.26, back: true, px: lean, py: forkY, u: 0.6, seed: seed * 77});   // the dark heart of the crown beside the trunk
  }
  return {H, W, segs, clumps, bare, blossom, sp};
}

/** One tree or shrub. `at` = where its foot stands. Detail falls with its size in the picture. */
export const Tree2D: React.FC<{species: SpeciesName; at: Spot; ctx: PlantCtx; seed?: number; age?: number; shadow?: boolean; flip?: boolean}> = ({species, at, ctx, seed = 1, age = 0.6, shadow = true, flip}) => {
  const plan = React.useMemo(() => planTree(species, seed, ctx.month, age), [species, seed, ctx.month, age]);
  const {sp, H, W} = plan, k = at.k, hp = H * k, T = tones(plan.blossom && plan.bare ? sp.blossom!.colour : sp.leaf, ctx, at.dist), B = tones(sp.bark, ctx, at.dist), ik = ink(at.dist, ctx);
  const wind = ctx.wind, gust = wind ? wind.gust(ctx.t, at.x) : 0, bend = (u: number, stiff = 1) => (wind ? wind.bend(ctx.t, at.x, u, sp.stiff * stiff) : 0);
  const lx = ctx.lightX * (flip ? -1 : 1), day = ctx.light.day, fx = flip ? -1 : 1;
  const P = (x: number, y: number): [number, number] => [x * k * fx, -y * k];
  // the shadow on the ground: pushed away from the sun by height ÷ tan(sun height), darkest at the trunk
  const L = Math.min(H * 3, (H * 0.7) / Math.tan(Math.max(8, ctx.sunHeight) * RAD)), sdx = -ctx.lightX * L * k, sdy = -ctx.lightZ * L * k * at.fore;
  const shadowEl = shadow && day > 0.25 && hp > 16 ? (
    <g opacity={0.3 * day * clamp(airK(at.dist, ctx.air.V) * 1.2)}>
      <ellipse cx={sdx} cy={sdy} rx={Math.max(3, (W * k) / 2)} ry={Math.max(1.5, ((W * k) / 2) * Math.max(at.fore, 0.12))} fill="#141a22" />
      {hp > 60 && <path d={`M 0 0 L ${sdx} ${sdy}`} stroke="#141a22" strokeWidth={Math.max(1.5, H * sp.thick * k * 0.7)} strokeLinecap="round" />}
    </g>) : null;
  // far away: one flat shape and a tick of trunk
  if (hp < 30) {
    const cw = (W * k) / 2, top = sp.habit === 'palm' ? hp * 0.3 : sp.habit === 'column' || sp.habit === 'cone' ? hp * 0.95 : hp * (1 - sp.trunk * 0.7);
    return <g transform={`translate(${at.x} ${at.y})`}>{shadowEl}
      {(sp.trunk > 0.15) && <rect x={-Math.max(0.6, H * sp.thick * k * 0.5)} y={-hp * sp.trunk - 1} width={Math.max(1.2, H * sp.thick * k)} height={hp * sp.trunk + 1} fill={B.shade} />}
      {!(plan.bare && !plan.blossom) && <path d={lumpy(0, -hp + top / 2, Math.max(1.5, cw), top / 2, seed, 6, 14)} fill={mixHex(T.shade, T.body, 0.5 + 0.3 * lx)} />}
      {hp > 14 && !(plan.bare && !plan.blossom) && <path d={lumpy(lx * cw * 0.2, -hp + top * 0.4, Math.max(1, cw * 0.6), top * 0.3, seed + 1, 5, 12)} fill={T.light} opacity={0.8} />}
    </g>;
  }
  const full = hp > 110, seg = (s: Seg, i: number) => { const [a, b] = P(s.x0, s.y0), [c, d] = P(s.x1, s.y1), mx = (a + c) / 2 + (h1(seed, 200 + i) - 0.5) * Math.abs(d - b) * 0.18, my = (b + d) / 2;
    return <g key={i}><path d={`M ${a} ${b} Q ${mx} ${my} ${c} ${d}`} stroke={B.shade} strokeWidth={Math.max(1, ((s.w0 + s.w1) / 2) * k)} fill="none" strokeLinecap="round" />
      {full && s.order < 2 && <path d={`M ${a + lx * s.w0 * k * 0.22} ${b} Q ${mx + lx * s.w0 * k * 0.22} ${my} ${c + lx * s.w1 * k * 0.2} ${d}`} stroke={B.light} strokeWidth={Math.max(0.8, ((s.w0 + s.w1) / 2) * k * 0.36)} fill="none" strokeLinecap="round" opacity={0.85} />}</g>; };
  let body: React.ReactNode;
  if (sp.habit === 'round' || sp.habit === 'parasol') {
    const flat = sp.habit === 'parasol' ? 0.34 : 0.78, silver = sp.under ? clamp(gust * 0.9 - 0.25) * 0.4 : 0;
    const clump = (c: Clump, i: number) => { const [x, y] = P(c.x, c.y), [px, py] = P(c.px, c.py), r = c.r * k, a = bend(c.u, 0.5), tt = c.back ? {body: mixHex(T.body, T.shade, 0.6), light: T.body, shade: mixHex(T.shade, '#101418', 0.18)} : T;
      const top = silver ? mixHex(tt.light, tones(sp.under!, ctx, at.dist).light, silver) : tt.light, n = full ? 34 : 20, dots = plan.blossom && plan.bare;
      if (dots) return <g key={i} transform={`rotate(${a.toFixed(2)} ${px.toFixed(1)} ${py.toFixed(1)})`}>{Array.from({length: 7}).map((_, q) => <ellipse key={q} cx={x + (h1(c.seed, 500 + q) - 0.5) * r * 1.9} cy={y + (h1(c.seed, 520 + q) - 0.5) * r * 1.5} rx={Math.max(1.5, r * 0.26)} ry={Math.max(1.2, r * 0.2)} fill={q % 3 ? T.light : T.body} opacity={0.92} />)}</g>;
      return <g key={i} transform={`rotate(${a.toFixed(2)} ${px.toFixed(1)} ${py.toFixed(1)})`} opacity={dots ? 0.92 : 1}>
        <path d={lumpy(x, y, r, r * flat, c.seed, 9, n)} fill={tt.shade} stroke={full && !c.back ? '#1B1611' : 'none'} strokeWidth={1.6 * ik} strokeOpacity={0.55 * ik} strokeDasharray={full ? `${r * 1.4} ${r * 0.5}` : undefined} />
        <path d={lumpy(x + lx * r * 0.08, y - r * flat * 0.14, r * 0.88, r * flat * 0.84, c.seed + 5, 8, n)} fill={tt.body} />
        <path d={lumpy(x + lx * r * 0.26, y - r * flat * 0.32, r * 0.56, r * flat * 0.52, c.seed + 9, 7, n)} fill={top} />
        {full && !c.back && [0, 1, 2, 3, 4].map((q) => { const an = h1(c.seed, 300 + q) * 6.283, rr = r * (0.98 + 0.2 * h1(c.seed, 310 + q)); return <ellipse key={q} cx={x + Math.cos(an) * rr} cy={y + Math.sin(an) * rr * flat} rx={Math.max(1.2, r * 0.07)} ry={Math.max(0.8, r * 0.04)} fill={q % 2 ? tt.body : tt.shade} transform={`rotate(${(an / RAD + 40).toFixed(0)} ${x + Math.cos(an) * rr} ${y + Math.sin(an) * rr * flat})`} />; })}
      </g>; };
    const showLeaves = !plan.bare || plan.blossom;
    body = <>{showLeaves && plan.clumps.filter((c) => c.back).map(clump)}{plan.segs.map(seg)}{showLeaves && plan.clumps.filter((c) => !c.back).map(clump)}</>;
  } else if (sp.habit === 'palm') {
    // a trunk the same width top to bottom, ringed with old leaf scars; a crown of feather fronds, the lowest hanging
    const th = H * 0.82 * k, tw = Math.max(2, H * sp.thick * k * 1.6), curve = (h1(seed, 3) - 0.5) * th * 0.16, topX = curve, topY = -th, n = full ? 19 : 11, fl = H * 0.3 * k, fruit = [8, 9, 10].includes(ctx.month);
    const frond = (i: number) => { const u = i / (n - 1), ang = (-108 + u * 216 + (h1(seed, 20 + i) - 0.5) * 14) * RAD + bend(0.9, 1) * RAD * 0.7, droop = Math.abs(u - 0.5) * 2, len = fl * (0.75 + 0.3 * h1(seed, 40 + i)) * (1 - droop * 0.12);
      const ex = topX + Math.sin(ang) * len, ey = topY - Math.cos(ang) * len * 0.85 + droop * droop * len * 0.55, mx = topX + Math.sin(ang) * len * 0.55, my = topY - Math.cos(ang) * len * 0.75 - len * 0.12, wv = Math.max(1.5, len * 0.085);
      const nx = -(ey - topY), ny = ex - topX, nl = Math.hypot(nx, ny) || 1, ox = (nx / nl) * wv, oy = (ny / nl) * wv, back = i % 3 === 1;
      return <path key={i} d={`M ${topX} ${topY} Q ${mx + ox} ${my + oy} ${ex} ${ey} Q ${mx - ox} ${my - oy} ${topX} ${topY} Z`} fill={back ? T.shade : (Math.sin(ang) * lx > 0.15 || Math.abs(u - 0.5) < 0.2) ? T.light : T.body} stroke={full ? '#1B1611' : 'none'} strokeWidth={1.2 * ik} strokeOpacity={0.4 * ik} />; };
    body = <>
      <path d={`M ${-tw / 2} 0 Q ${curve * 0.5 - tw / 2} ${-th * 0.5} ${topX - tw * 0.42} ${topY} L ${topX + tw * 0.42} ${topY} Q ${curve * 0.5 + tw / 2} ${-th * 0.5} ${tw / 2} 0 Z`} fill={B.body} />
      <path d={`M ${lx > 0 ? tw * 0.1 : -tw / 2} 0 Q ${curve * 0.5 + (lx > 0 ? tw * 0.1 : -tw / 2)} ${-th * 0.5} ${topX + (lx > 0 ? tw * 0.08 : -tw * 0.42)} ${topY} L ${topX + (lx > 0 ? tw * 0.42 : -tw * 0.08)} ${topY} Q ${curve * 0.5 + (lx > 0 ? tw / 2 : -tw * 0.1)} ${-th * 0.5} ${lx > 0 ? tw / 2 : -tw * 0.1} 0 Z`} fill={B.light} opacity={0.7} />
      {full && Array.from({length: 16}).map((_, i) => { const u = (i + 0.5) / 16, x = curve * u * u, y = -th * u; return <path key={i} d={`M ${x - tw * 0.48} ${y} Q ${x} ${y + tw * 0.2} ${x + tw * 0.48} ${y}`} stroke={B.shade} strokeWidth={Math.max(0.8, tw * 0.07)} fill="none" opacity={0.7} />; })}
      {Array.from({length: n}).map((_, i) => i).filter((i) => i % 3 === 1).map(frond)}
      {fruit && full && [-1, 1].map((s) => <ellipse key={s} cx={topX + s * tw * 0.7} cy={topY + tw * 0.9} rx={tw * 0.42} ry={tw * 0.8} fill={hazeMix('#B5722E', at.dist, ctx.air, {horizon: ctx.horizonColour})} />)}
      {Array.from({length: n}).map((_, i) => i).filter((i) => i % 3 !== 1).map(frond)}
      <ellipse cx={topX} cy={topY} rx={tw * 0.7} ry={tw * 0.5} fill={T.shade} />
    </>;
  } else if (sp.habit === 'column' || sp.habit === 'cone') {
    // column: a narrow dark spindle; wild form: a cone of level branch tiers with gaps
    const w = (W * k) / 2, a = bend(1, 1.4) * 0.5, cone = sp.habit === 'cone', n = cone ? 7 : 1;
    const spindle = (rw: number, off: number, col: string, key: string) => { const pts: string[] = []; const N = 26;
      for (let i = 0; i <= N; i++) { const u = i / N, prof = cone ? (1 - u) * 0.95 + 0.05 : Math.pow(Math.sin(Math.PI * Math.pow(u, 0.62)), 0.7), wob = 1 + 0.14 * Math.sin(u * 31 + h1(seed, 5) * 6) + 0.08 * Math.sin(u * 13 + 2); pts.push(`${(off + rw * prof * wob).toFixed(1)} ${(-hp * (0.04 + 0.96 * u)).toFixed(1)}`); }
      for (let i = N; i >= 0; i--) { const u = i / N, prof = cone ? (1 - u) * 0.95 + 0.05 : Math.pow(Math.sin(Math.PI * Math.pow(u, 0.62)), 0.7), wob = 1 + 0.14 * Math.sin(u * 27 + h1(seed, 6) * 6) + 0.08 * Math.sin(u * 11 + 1); pts.push(`${(off - rw * prof * wob).toFixed(1)} ${(-hp * (0.04 + 0.96 * u)).toFixed(1)}`); }
      return <path key={key} d={`M ${pts.join(' L ')} Z`} fill={col} />; };
    body = <g transform={`rotate(${a.toFixed(2)})`}>
      <rect x={-Math.max(1, H * sp.thick * k * 0.5)} y={-hp * 0.08} width={Math.max(2, H * sp.thick * k)} height={hp * 0.08} fill={B.shade} />
      {spindle(w, 0, T.shade, 's')}{spindle(w * 0.7, lx * w * 0.2, T.body, 'b')}{spindle(w * 0.3, lx * w * 0.46, T.light, 'l')}
      {cone && Array.from({length: n}).map((_, i) => { const u = (i + 0.6) / (n + 0.4), y = -hp * (0.1 + 0.86 * u), rw = w * (1 - u) * 1.02; return <path key={i} d={`M ${-rw} ${y} Q 0 ${y + hp * 0.035} ${rw} ${y}`} stroke={mixHex(T.shade, '#101418', 0.3)} strokeWidth={Math.max(1, hp * 0.012)} fill="none" opacity={0.8} />; })}
    </g>;
  } else {
    // shrubs: a dense dark bush, a feathery thicket, or a fountain of thin drooping stems
    const w = (W * k) / 2, a = bend(1, 0.8), n = sp.habit === 'shrub' ? 0 : full ? 26 : 12;
    const stems = Array.from({length: n}).map((_, i) => { const u = (i + 0.5) / n - 0.5, x1 = u * w * 2.1, top = -hp * (0.8 + 0.2 * h1(seed, 30 + i)) * (1 - u * u * 1.2), droop = sp.habit === 'fountain' ? hp * 0.3 : 0;
      return <path key={i} d={`M ${u * w * 0.4} 0 Q ${x1 * 0.5} ${top * 1.05} ${x1 + a * 0.6} ${top + droop}`} stroke={i % 3 === 0 ? T.shade : i % 3 === 1 ? T.body : T.light} strokeWidth={Math.max(1, hp * (sp.habit === 'fountain' ? 0.016 : 0.018))} fill="none" strokeLinecap="round" opacity={sp.habit === 'feather' ? 0.9 : 1} />; });
    const dome = sp.habit === 'shrub' || sp.habit === 'feather';
    body = <g transform={`rotate(${(a * 0.4).toFixed(2)})`}>
      {dome && <path d={lumpy(0, -hp * 0.46, w, hp * 0.52, seed, 9, 30)} fill={T.shade} opacity={sp.habit === 'feather' ? 0.75 : 1} />}
      {dome && <path d={lumpy(lx * w * 0.1, -hp * 0.52, w * 0.84, hp * 0.44, seed + 3, 8, 28)} fill={T.body} opacity={sp.habit === 'feather' ? 0.75 : 1} />}
      {dome && <path d={lumpy(lx * w * 0.28, -hp * 0.62, w * 0.5, hp * 0.28, seed + 6, 7, 24)} fill={T.light} opacity={sp.habit === 'feather' ? 0.75 : 1} />}
      {stems}
      {plan.blossom && Array.from({length: full ? 16 : 7}).map((_, i) => <ellipse key={i} cx={(h1(seed, 400 + i) - 0.5) * w * 1.7} cy={-hp * (0.3 + 0.6 * h1(seed, 420 + i))} rx={Math.max(1.2, hp * 0.02)} ry={Math.max(1.5, hp * 0.04)} fill={hazeMix(sp.blossom!.colour, at.dist, ctx.air, {horizon: ctx.horizonColour})} />)}
    </g>;
  }
  const sway = bend(0.5, 6);
  return <g transform={`translate(${at.x.toFixed(1)} ${at.y.toFixed(1)})`}>{shadowEl}<g transform={`rotate(${sway.toFixed(2)})`}>{body}</g></g>;
};

// ───────────────────────────── small things on the ground ─────────────────────────────
export type GroundKind = 'stone' | 'boulder' | 'burnet' | 'tuft' | 'anemone' | 'poppy' | 'mustard' | 'thistle' | 'lupin' | 'pebbles';
/** Real sizes, m (research §11.3). */
export const GROUND_SIZE: Record<GroundKind, [number, number]> = {stone: [0.15, 0.45], boulder: [0.7, 1.8], burnet: [0.3, 0.6], tuft: [0.25, 0.7], anemone: [0.2, 0.4], poppy: [0.3, 0.6], mustard: [1.2, 2.3], thistle: [0.5, 1.6], lupin: [0.3, 0.7], pebbles: [0.04, 0.12]};
/** When each flower is out (months 1-12). */
export const BLOOM: Partial<Record<GroundKind, number[]>> = {anemone: [2, 3, 4], poppy: [3, 4, 5], lupin: [2, 3, 4, 5], mustard: [4, 5], thistle: [4, 5, 6]};

export const GroundBit: React.FC<{kind: GroundKind; at: Spot; ctx: PlantCtx; seed?: number; rock?: string}> = ({kind, at, ctx, seed = 1, rock = '#BDB6A2'}) => {
  const [lo, hi] = GROUND_SIZE[kind], s = lerp(lo, hi, h1(seed, 1)) * at.k, lx = ctx.lightX, day = ctx.light.day, a = ctx.wind ? ctx.wind.bend(ctx.t, at.x, 1, 0.5) : 0;
  if (s < 1.6) return null;
  const sh = <ellipse cx={-lx * s * 0.25} cy={s * 0.04} rx={s * 0.62} ry={Math.max(0.8, s * 0.5 * Math.max(at.fore, 0.1))} fill="#141a22" opacity={0.26 * day * airK(at.dist, ctx.air.V)} />;
  let el: React.ReactNode;
  if (kind === 'stone' || kind === 'boulder' || kind === 'pebbles') {
    const T = tones(mixHex(rock, '#8E8676', h1(seed, 2) * 0.4), ctx, at.dist), w = s * (0.9 + 0.5 * h1(seed, 3)), hh = s * (0.5 + 0.25 * h1(seed, 4)), n = 7, pts = Array.from({length: n}, (_, i) => { const an = Math.PI + (i / (n - 1)) * Math.PI, r = 0.8 + 0.3 * h1(seed, 10 + i); return [Math.cos(an) * w * 0.5 * r, Math.sin(an) * hh * r] as [number, number]; });
    const d = `M ${-w * 0.5} 0 L ${pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L ')} L ${w * 0.5} 0 Z`, cut = lx >= 0 ? pts.slice(0, 4) : pts.slice(3);
    el = <>{sh}<path d={d} fill={T.body} stroke="#1B1611" strokeWidth={1.4 * ink(at.dist, ctx)} strokeOpacity={0.5 * ink(at.dist, ctx)} strokeLinejoin="round" />
      {s > 6 && <path d={`M ${cut.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L ')} L ${(lx >= 0 ? -w * 0.5 : w * 0.5).toFixed(1)} 0 L ${(cut[lx >= 0 ? 3 : 0][0] * 0.6).toFixed(1)} 0 Z`} fill={T.shade} opacity={0.8} />}
      {s > 10 && <path d={`M ${pts[lx >= 0 ? 4 : 2][0] * 0.7} ${pts[lx >= 0 ? 4 : 2][1] * 0.8} L ${pts[lx >= 0 ? 5 : 1][0] * 0.8} ${pts[lx >= 0 ? 5 : 1][1] * 0.7}`} stroke={T.light} strokeWidth={Math.max(1, s * 0.08)} strokeLinecap="round" />}</>;
  } else if (kind === 'burnet') {
    const T = tones(mixHex('#8A7B62', '#6E8450', ctx.green), ctx, at.dist);
    el = <>{sh}<path d={lumpy(0, -s * 0.3, s * 0.62, s * 0.42, seed, 11, 22)} fill={T.shade} /><path d={lumpy(lx * s * 0.08, -s * 0.36, s * 0.5, s * 0.32, seed + 2, 9, 20)} fill={T.body} /><path d={lumpy(lx * s * 0.2, -s * 0.44, s * 0.28, s * 0.18, seed + 4, 7, 16)} fill={T.light} /></>;
  } else {
    const flower = kind !== 'tuft', out = !flower || BLOOM[kind]?.includes(ctx.month), G = tones(mixHex('#B8A66E', '#6E8E46', ctx.green), ctx, at.dist), n = kind === 'tuft' ? 7 : kind === 'mustard' ? 5 : 2;
    const col = kind === 'anemone' ? '#C8102E' : kind === 'poppy' ? '#D2321E' : kind === 'mustard' ? '#F2D21B' : kind === 'lupin' ? '#4E5EB8' : '#8E5AA8', F = hazeMix(mixHex(col, '#0A0E18', 0.7 * (1 - day)), at.dist, ctx.air, {horizon: ctx.horizonColour});
    if (flower && !out) return null;
    el = <g transform={`rotate(${a.toFixed(2)})`}>
      {Array.from({length: n}).map((_, i) => { const u = i / (n - 1) - 0.5, tx = u * s * (flower ? 0.5 : 0.9) + a * 0.15, ty = -s * (0.7 + 0.3 * h1(seed, 20 + i));
        return <g key={i}><path d={`M ${u * s * 0.15} 0 Q ${tx * 0.4} ${ty * 0.6} ${tx} ${ty}`} stroke={i % 2 ? G.body : G.shade} strokeWidth={Math.max(0.8, s * (flower ? 0.035 : 0.06))} fill="none" strokeLinecap="round" />
          {flower && (kind === 'lupin' || kind === 'mustard'
            ? <ellipse cx={tx} cy={ty} rx={Math.max(1, s * (kind === 'mustard' ? 0.07 : 0.06))} ry={Math.max(1.5, s * 0.16)} fill={F} />
            : <><ellipse cx={tx} cy={ty} rx={Math.max(1.2, s * 0.14)} ry={Math.max(1, s * 0.11)} fill={F} />{s > 14 && kind !== 'thistle' && <ellipse cx={tx} cy={ty} rx={s * 0.04} ry={s * 0.035} fill="#1B1611" />}</>)}</g>; })}
    </g>;
  }
  return <g transform={`translate(${at.x.toFixed(1)} ${at.y.toFixed(1)})`}>{el}</g>;
};

// ───────────────────────────── scattering things over a land ─────────────────────────────
export type ScatterRule = {kind: SpeciesName | GroundKind; /** how many per hectare (10,000 m²) */ perHa: number; /** in clumps of about this many (1 = evenly at random) */ group?: number;
  /** where it may grow: slope range in degrees, height range in m, and how near water it must be (m) */ slope?: [number, number]; height?: [number, number]; nearWater?: number; zMax?: number; zMin?: number; age?: [number, number]};
const isTree = (k: string): k is SpeciesName => k in TREE_SPECIES;
export type Placed = {Z: number; kind: SpeciesName | GroundKind; tree: boolean; at: Spot; seed: number; age: number; flip: boolean};
/** Lay plants and stones over the land the way they really grow: in groups, on the ground that suits them, more of them
    than you can count far away and each one placed near the camera. This part does not change with time: work it out
    once (`useMemo`) and hand it to `scatterThings` every frame. `keep` = boxes of ground (m) left clear for people. */
export function scatterSpots(o: {view: LandView; land: Land; rules: ScatterRule[]; seed?: number; zNear?: number; zFar?: number; max?: number; /** how much thicker small ground plants are laid near the camera (default 7, 0 = off) */ nearBoost?: number; keep?: {x: [number, number]; z: [number, number]}[]}): Placed[] {
  const v = o.view, W = v.W ?? 1080, seed = o.seed ?? 1, out: Placed[] = [], zNear = o.zNear ?? 3, cam = o.land.H(0, 0) + (v.camH ?? 1.6);
  o.rules.forEach((r, ri) => {
    const tree = isTree(r.kind), size = tree ? TREE_SPECIES[r.kind as SpeciesName].h[1] : GROUND_SIZE[r.kind as GroundKind][1], zFar = Math.min(o.zFar ?? 9000, r.zMax ?? 1e9, (v.f * size) / (tree ? 3 : 2.2)), z0 = Math.max(zNear, r.zMin ?? 0);
    if (zFar <= z0) return;
    // cells of ground that grow with distance, so there are about as many candidates per ring of the picture
    const cell0 = Math.sqrt(10000 / r.perHa) * Math.sqrt(r.group ?? 1); let count = 0;
    for (let Z = z0; Z < zFar && count < (o.max ?? (tree ? 260 : 340)); ) {
      // small ground plants and stones are laid thicker at your feet (up to 8 x under 6 m, back to the true number by 40 m):
      // a level camera looks at 3-30 m of ground in the lower half of the frame, and bare flat colour there reads as a slab
      const boost = tree || r.kind === 'boulder' || o.nearBoost === 0 ? 1 : 1 + (o.nearBoost ?? 7) * clamp(1 - (Z - 6) / 34), cell = Math.max(cell0 / Math.sqrt(boost), Z * 0.035), half = (W / 2 + 60) * (Z / v.f), n = Math.ceil((2 * half) / cell);
      for (let i = 0; i < n; i++) {
        const s = seed * 131 + ri * 977 + Math.round(Z * 7.3) * 13 + i * 31, want = (cell * cell) / (cell0 * cell0);                    // groups this cell should hold
        const groups = want * boost >= 1 ? Math.max(1, Math.round(want)) : h1(s, 1) < want * boost ? 1 : 0;
        for (let g = 0; g < Math.min(groups, 3); g++) {
          const gx = -half + (i + h1(s, 2 + g)) * cell, gz = Z + h1(s, 5 + g) * cell, m = Math.min(r.group ?? 1, 7);
          for (let q = 0; q < m; q++) {
            const spread = m > 1 ? Math.sqrt(10000 / r.perHa) * Math.sqrt(m) * 0.55 : 0, X = gx + (h1(s, 20 + g * 7 + q) - 0.5) * spread * 2, Zq = gz + (h1(s, 40 + g * 7 + q) - 0.5) * spread * 2;
            if (Zq < z0 || o.keep?.some((b) => X > b.x[0] && X < b.x[1] && Zq > b.z[0] && Zq < b.z[1])) continue;
            const h = o.land.H(X, Zq); if (isWater(o.land, X, Zq, h)) continue;
            if (r.height && (h < r.height[0] || h > r.height[1])) continue;
            if (r.slope) { const sl = slopeAt(o.land, X, Zq, 4).slope; if (sl < r.slope[0] || sl > r.slope[1]) continue; }
            if (r.nearWater != null) { let near = false; for (const [ax, az] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7]]) if (isWater(o.land, X + ax * r.nearWater, Zq + az * r.nearWater)) { near = true; break; } if (!near) continue; }
            const at = landSpot(v, o.land, X, Zq); if (at.x < -200 || at.x > W + 200 || h > cam + Zq * 2) continue;
            const ps = s * 3 + g * 17 + q, age = r.age ? lerp(r.age[0], r.age[1], h1(ps, 9)) : 0.35 + 0.6 * h1(ps, 9);
            out.push({Z: Zq, kind: r.kind, tree, at, seed: ps % 9973, age, flip: h1(ps, 8) > 0.5});
            count++;
          }
        }
      }
      Z += cell;
    }
  });
  return out;
}
/** The placed plants as things for <LandLayers2D things> (so a tree behind a ridge is hidden by the ridge). */
export const scatterThings = (spots: Placed[], ctx: PlantCtx, land: Land): LandThing[] => { const rock = land.id === 'galileeBasin' ? '#4A4540' : land.id === 'sinai' ? '#B4725C' : land.id === 'judeanDesert' ? '#CFC6AC' : '#BDB6A2';
  return spots.map((p) => ({Z: p.Z, el: p.tree ? <Tree2D species={p.kind as SpeciesName} at={p.at} ctx={ctx} seed={p.seed} age={p.age} flip={p.flip} /> : <GroundBit kind={p.kind as GroundKind} at={p.at} ctx={ctx} seed={p.seed} rock={rock} />})); };
export const scatterOnLand = (o: Parameters<typeof scatterSpots>[0] & {ctx: PlantCtx}): LandThing[] => scatterThings(scatterSpots(o), o.ctx, o.land);

/** What grows where (research §10.2, §11): a starting planting for each region. Numbers are plants per hectare and are
    estimates; bare rock, open ground and the gaps between groups matter as much as the plants. */
export const REGION_PLANTS: Record<LandName, ScatterRule[]> = {
  judeanHills: [
    {kind: 'olive', perHa: 5, group: 6, slope: [2, 17], zMin: 25}, {kind: 'kermesOak', perHa: 14, group: 3, slope: [9, 36], zMin: 14}, {kind: 'terebinth', perHa: 0.25, slope: [0, 14], zMin: 60}, {kind: 'almond', perHa: 0.6, slope: [2, 16], zMin: 30}, {kind: 'cypressWild', perHa: 0.12, zMin: 120},
    {kind: 'boulder', perHa: 9, group: 2, zMin: 8}, {kind: 'stone', perHa: 180, group: 4}, {kind: 'burnet', perHa: 260, group: 5}, {kind: 'tuft', perHa: 320, group: 4}, {kind: 'anemone', perHa: 220, group: 7}, {kind: 'thistle', perHa: 30, group: 3},
  ],
  judeanDesert: [
    {kind: 'broom', perHa: 0.8, slope: [0, 12], zMin: 20}, {kind: 'acacia', perHa: 0.06, slope: [0, 6], zMin: 80}, {kind: 'boulder', perHa: 7, group: 2, zMin: 8}, {kind: 'stone', perHa: 320, group: 5}, {kind: 'pebbles', perHa: 900, group: 6}, {kind: 'burnet', perHa: 26, group: 2}, {kind: 'tuft', perHa: 34, group: 3},
  ],
  galileeBasin: [
    {kind: 'taborOak', perHa: 0.5, group: 2, height: [14, 500], zMin: 60}, {kind: 'kermesOak', perHa: 3, group: 2, height: [10, 500], zMin: 40}, {kind: 'datePalm', perHa: 0.5, group: 3, height: [0.6, 8], zMin: 40}, {kind: 'tamarisk', perHa: 3, group: 2, height: [0.5, 4], zMin: 18},
    {kind: 'boulder', perHa: 16, group: 2, zMin: 6}, {kind: 'stone', perHa: 900, group: 6}, {kind: 'pebbles', perHa: 2600, group: 8}, {kind: 'tuft', perHa: 160, group: 4, height: [0.5, 500]}, {kind: 'mustard', perHa: 60, group: 5, height: [1, 500]}, {kind: 'anemone', perHa: 90, group: 6, height: [1, 500]},
  ],
  tabor: [
    {kind: 'taborOak', perHa: 22, group: 3, height: [55, 600], slope: [5, 40], zMin: 200}, {kind: 'kermesOak', perHa: 16, group: 2, height: [55, 600], zMin: 200}, {kind: 'terebinth', perHa: 0.2, height: [0, 50], zMin: 60}, {kind: 'taborOak', perHa: 0.5, group: 2, height: [0, 55], zMin: 80},
    {kind: 'stone', perHa: 60, group: 3}, {kind: 'tuft', perHa: 600, group: 5}, {kind: 'poppy', perHa: 300, group: 8}, {kind: 'anemone', perHa: 200, group: 7}, {kind: 'thistle', perHa: 20, group: 2},
  ],
  jordanValley: [
    {kind: 'tamarisk', perHa: 60, group: 4, height: [0, 8], zMin: 30}, {kind: 'poplar', perHa: 14, group: 3, height: [0, 6], nearWater: 90, zMin: 40}, {kind: 'datePalm', perHa: 0.3, group: 3, height: [36, 60], slope: [0, 3], zMin: 200}, {kind: 'acacia', perHa: 0.1, height: [36, 70], slope: [0, 4], zMin: 100},
    {kind: 'broom', perHa: 0.8, slope: [0, 20], height: [8, 200], zMin: 12}, {kind: 'stone', perHa: 80, group: 3}, {kind: 'pebbles', perHa: 400, group: 5}, {kind: 'burnet', perHa: 14, group: 2}, {kind: 'tuft', perHa: 30, group: 3},
  ],
  sinai: [
    {kind: 'acacia', perHa: 0.1, slope: [0, 5], zMin: 60}, {kind: 'broom', perHa: 0.7, slope: [0, 9], zMin: 16}, {kind: 'boulder', perHa: 12, group: 3, zMin: 8}, {kind: 'stone', perHa: 300, group: 5}, {kind: 'pebbles', perHa: 900, group: 6}, {kind: 'tuft', perHa: 10, group: 2},
  ],
  coastal: [
    {kind: 'sycamore', perHa: 0.1, zMin: 80}, {kind: 'carob', perHa: 0.3, zMin: 60}, {kind: 'kermesOak', perHa: 4, group: 3, zMin: 20}, {kind: 'taborOak', perHa: 0.5, group: 2, zMin: 90},
    {kind: 'stone', perHa: 40, group: 3}, {kind: 'tuft', perHa: 700, group: 5}, {kind: 'burnet', perHa: 90, group: 3}, {kind: 'thistle', perHa: 60, group: 4}, {kind: 'poppy', perHa: 120, group: 7},
  ],
};

// ───────────────────────────── reeds, and grain in the wind ─────────────────────────────
/** A belt of reeds along a line of ground, each cane leaning in the shot's wind, plumes in their season. */
export const ReedBed: React.FC<{spots: Spot[]; ctx: PlantCtx; kind?: 'giant' | 'common' | 'papyrus'; seed?: number; perSpot?: number}> = ({spots, ctx, kind = 'common', seed = 1, perSpot = 5}) => {
  const hM = kind === 'giant' ? [3.5, 5.5] : kind === 'papyrus' ? [3.5, 4.5] : [1.8, 3.2], plume = kind === 'papyrus' || (kind === 'giant' ? [10, 11, 12].includes(ctx.month) : [8, 9, 10, 11, 12, 1].includes(ctx.month));
  const winter = kind !== 'papyrus' && [12, 1, 2].includes(ctx.month), leaf = winter ? '#C6B67C' : kind === 'papyrus' ? '#5E9A4A' : '#7E9A52';
  return <g>{spots.map((at, si) => { const T = tones(leaf, ctx, at.dist), PT = tones(kind === 'papyrus' ? '#B8C46A' : '#CDBFA6', ctx, at.dist), n = at.k < 6 ? 2 : perSpot;
    return <g key={si} transform={`translate(${at.x.toFixed(1)} ${at.y.toFixed(1)})`}>{Array.from({length: n}).map((_, i) => { const s = seed * 17 + si * 53 + i, hgt = lerp(hM[0], hM[1], h1(s, 1)) * at.k, x0 = (h1(s, 2) - 0.5) * at.k * 1.2, a = (ctx.wind ? ctx.wind.bend(ctx.t, at.x + x0, 1, 0.45) : 0) + (h1(s, 3) - 0.5) * 8, tipX = x0 + Math.sin(a * RAD) * hgt * 0.9, tipY = -Math.cos(a * RAD) * hgt;
      const sw = Math.max(0.8, at.k * 0.022);
      return <g key={i}><path d={`M ${x0} 0 Q ${x0 + (tipX - x0) * 0.2} ${tipY * 0.6} ${tipX} ${tipY}`} stroke={i % 2 ? T.body : T.shade} strokeWidth={sw} fill="none" strokeLinecap="round" />
        {kind !== 'papyrus' && at.k > 9 && [0.35, 0.5, 0.65, 0.8].map((u, q) => { const bx = x0 + (tipX - x0) * u * u, by = tipY * u, dir = q % 2 ? 1 : -1, ll = at.k * 0.42; return <path key={q} d={`M ${bx} ${by} Q ${bx + dir * ll * 0.6 + a * 0.3} ${by - ll * 0.35} ${bx + dir * ll + a * 0.6} ${by + ll * 0.1}`} stroke={q % 2 ? T.light : T.body} strokeWidth={Math.max(0.8, sw * 0.9)} fill="none" strokeLinecap="round" />; })}
        {plume && (kind === 'papyrus'
          ? <g>{Array.from({length: 9}).map((_, q) => { const an = (-80 + q * 20) * RAD; return <path key={q} d={`M ${tipX} ${tipY} Q ${tipX + Math.sin(an) * at.k * 0.3} ${tipY - Math.cos(an) * at.k * 0.4} ${tipX + Math.sin(an) * at.k * 0.55} ${tipY - Math.cos(an) * at.k * 0.3 + Math.abs(Math.sin(an)) * at.k * 0.2}`} stroke={PT.body} strokeWidth={Math.max(0.7, sw * 0.6)} fill="none" />; })}</g>
          : <ellipse cx={tipX + Math.sin(a * RAD) * at.k * 0.18} cy={tipY - at.k * 0.16} rx={Math.max(1, at.k * 0.07)} ry={Math.max(2, at.k * 0.24)} fill={PT.light} transform={`rotate(${a.toFixed(1)} ${tipX} ${tipY})`} />)}
      </g>; })}</g>; })}</g>;
};

/** How far a stalk tip leans, degrees, at a wind speed in m/s (research §12.5: about 5-10° at 3 m/s, 15-25° at 6, 30-45° at 10). */
export const grainLean = (U: number) => clamp(U <= 3 ? U * 2.5 : U <= 6 ? 7.5 + (U - 3) * 4.2 : 20 + (U - 6) * 4.4, 0, 45);

/** A standing crop (barley, wheat, flax, tall grass) as rows in true perspective, with the bright bands that run over a
    field in wind: each band lies ACROSS the wind and travels downwind at about 1.8 times the wind at the crop's top.
    `rows` = spots along the near edge of each row of the picture (far to near), each with the row's width in px. */
export const GrainField: React.FC<{view: LandView; land: Land; ctx: PlantCtx; /** the field's ground, metres */ x: [number, number]; z: [number, number]; crop?: 'barley' | 'wheat' | 'flax' | 'grass'; seed?: number; id?: string;
  /** wind speed m/s and the way it blows across the picture (+1 left to right) */ U?: number; windX?: number}> = ({view: v, land, ctx, x, z, crop = 'wheat', seed = 1, id = 'gf', U = 3.6, windX = 1}) => {
  const hgt = crop === 'barley' ? 0.95 : crop === 'wheat' ? 1.2 : crop === 'flax' ? 1.0 : 0.5, ripe = crop === 'barley' ? clamp((ctx.month - 2.6) / 1.2) : crop === 'wheat' ? clamp((ctx.month - 3.8) / 1.4) : crop === 'grass' ? 1 - ctx.green : 0.2;
  const base = crop === 'flax' ? '#6E9A5A' : mixHex('#6F9A4A', crop === 'barley' ? '#DCC98A' : crop === 'wheat' ? '#D8B55A' : '#B8A66E', ripe), top = (U * 0.67) * 0.55, speed = 1.8 * top, gap = clamp(3 + top * 0.9, 3, 8), lean = grainLean(U * 0.67) * windX;
  const rows: React.ReactNode[] = []; let Z = z[1], ri = 0;
  while (Z > z[0] && ri < 90) {
    const a = landSpot(v, land, x[0], Z), b = landSpot(v, land, x[1], Z), k = a.k, hp = hgt * k, N = Math.max(6, Math.min(40, Math.round((b.x - a.x) / 26))), stops: React.ReactNode[] = [], pts: string[] = [], gnd: string[] = [];
    for (let i = 0; i <= N; i++) { const u = i / N, X = lerp(x[0], x[1], u), sx = lerp(a.x, b.x, u), sy = landSpot(v, land, X, Z).y; gnd.push(`${sx.toFixed(1)} ${(sy + 2).toFixed(1)}`);
      // a band of bent stalks: brighter where they lie over and show their sides to the sky
      const ph = ((X * windX - speed * ctx.t) / gap + 0.35 * Math.sin(Z / 9 + seed)) * Math.PI * 2, wave = 0.5 + 0.5 * Math.sin(ph), gust = ctx.wind ? ctx.wind.gust(ctx.t, sx) : 0.5, amt = wave * (0.35 + 0.65 * gust) * clamp(U / 4);
      const T = tones(mixHex(base, mixHex(base, '#3A3420', 0.22), h1(seed + ri * 3, i) * 0.5), ctx, a.dist);
      stops.push(<stop key={i} offset={u} stopColor={mixHex(T.body, T.light, amt * 0.9)} />);
      pts.push(`${(sx + Math.sin(lean * RAD) * hp * (0.3 + 0.7 * amt)).toFixed(1)} ${(sy - hp * (1 - 0.1 * amt) + (hp > 10 ? (h1(seed + ri, i * 7) - 0.5) * hp * 0.14 : 0)).toFixed(1)}`); }
    rows.push(<g key={ri}><linearGradient id={`${id}${ri}`} x1={a.x} y1="0" x2={b.x} y2="0" gradientUnits="userSpaceOnUse">{stops}</linearGradient><path d={`M ${pts.join(' L ')} L ${gnd.reverse().join(' L ')} Z`} fill={`url(#${id}${ri})`} /></g>);
    // the next row nearer: far enough on the ground that rows overlap by about half their height in the picture
    Z -= Math.max(0.25, (hp * 0.5 * Z) / (v.f * Math.max(0.05, a.fore))); ri++;
  }
  return <g>{rows}</g>;
};
