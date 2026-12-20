/* WATER THAT FOLLOWS THE WIND (Ultra T20, 2026-12-19; research: 20_NATURE_RESEARCH.md §13).

   The lake in a picture used to be calm with a "wind" dial from 0 to 1. Here the water is sized by the shot's real wind:
   `lakeSea({U, fetchKm})` (WindUse.ts) gives the wave height, the seconds and metres between crests and how much of the
   surface is white, and this file DRAWS that sea in true perspective:

     · crests one real wavelength apart, so near the camera there are few, large ones and toward the horizon they close
       up until they are left out (no row under 2 px: closer rows only flicker);
     · the surface itself is one function, `seaHeight(sea, X, Z, t)`: a boat, a rock or a net can ride the same water;
     · the mirror rule: far water (seen at a flat angle) shows the sky, near water (looked down into) shows its own
       colour;
     · white horses only from about 3.7 m/s of wind, as many as the measured share, each living a second or two;
     · the sun's (or moon's) glitter: a tall thin column when it is low, a broad patch when it is high, wider in wind,
       almost a clean image in a calm;
     · the shoreline found from the land itself, with a wet edge and a small wash that comes and goes.

   Pure functions of the frame. Opt-in. */
import React from 'react';
import {mixHex, hazeMix, airK, type Air} from './Air';
import type {SkyBody} from './SunMoon';
import {skyToScreen} from './SunMoon';
import {lakeSea, glitterHalfWidth, type LakeSea} from './WindUse';
import {isWater, type Land} from './Land';
import type {LandView} from './LandKit';
import type {SkyColours} from './SkyKit';

const RAD = Math.PI / 180;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const h1 = (s: number, n: number) => { const v = Math.sin(s * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); };

// ───────────────────────────── the surface ─────────────────────────────
/** Which way the waves travel over the ground, degrees: 0 = left to right across the picture, 90 = away from the camera,
    −90 = toward the camera. */
export type WaveDir = number;
const PARTS: [number, number, number][] = [[1, 1, 0], [0.62, 0.72, 17], [1.55, 0.55, -13], [0.34, 0.4, 31], [2.3, 0.3, 8]];   // wavelength x, height x, direction offset °
/** Height of the water, metres above its still level, at a spot and a time. A sum of five wave trains round the main
    one (shorter and longer, a little off its direction), scaled so the average of the highest third is `sea.Hs`. */
export function seaHeight(sea: LakeSea, X: number, Z: number, t: number, dir: WaveDir = 0, seed = 1): number {
  if (sea.Hs <= 0 || sea.L <= 0) return 0;
  let s = 0, norm = 0;
  for (let i = 0; i < PARTS.length; i++) { const [lk, hk, off] = PARTS[i], L = sea.L * lk, k = (2 * Math.PI) / L, w = Math.sqrt(9.81 * k), a = (dir + off) * RAD;
    s += hk * Math.sin(k * (X * Math.cos(a) + Z * Math.sin(a)) - w * t + h1(seed, i) * 6.283); norm += (hk * hk) / 2; }
  return ((sea.Hs / 4) * s) / Math.sqrt(norm);             // Hs = 4 x the standard deviation of the surface
}
/** How the water tips a floating thing: its lift (m) and its lean along and across (degrees) from the surface under it. */
export function seaRide(sea: LakeSea, X: number, Z: number, t: number, o: {dir?: WaveDir; len?: number; beam?: number; seed?: number} = {}) {
  const len = o.len ?? 8, beam = o.beam ?? 2.3, d = o.dir ?? 0, s = o.seed ?? 1, hgt = seaHeight(sea, X, Z, t, d, s);
  const roll = Math.atan2(seaHeight(sea, X + beam / 2, Z, t, d, s) - seaHeight(sea, X - beam / 2, Z, t, d, s), beam) / RAD, pitch = Math.atan2(seaHeight(sea, X, Z + len / 2, t, d, s) - seaHeight(sea, X, Z - len / 2, t, d, s), len) / RAD;
  return {lift: hgt, roll, pitch};
}

// ───────────────────────────── where the water is in the picture ─────────────────────────────
export type WaterRegion = {has: boolean; /** nearest and farthest water in each column, px and m */ cols: {x: number; yNear: number; yFar: number; zNear: number; zFar: number}[]; /** the nearest water, m */ zMin: number; /** camera height above the water, m */ camAbove: number; clip: string};
/** Find the water of a land in the picture: for every column, the nearest and the farthest water. Work it out once. */
export function waterRegion(view: LandView, land: Land, o: {cols?: number; zNear?: number; zFar?: number} = {}): WaterRegion {
  const W = view.W ?? 1080, H = view.H ?? 1920, cx = view.cx ?? W / 2, n = o.cols ?? 54, cam = land.H(0, 0) + (view.camH ?? 1.6), wl = land.water ?? 0, camAbove = cam - wl, cols: WaterRegion['cols'] = [];
  if (land.water == null || camAbove <= 0) return {has: false, cols: [], zMin: 0, camAbove, clip: ''};
  const zN = o.zNear ?? 1.5, zF = o.zFar ?? land.far, yOf = (Z: number) => view.horizon + (view.f * camAbove) / Z; let zMin = 1e9;
  for (let i = 0; i <= n; i++) {
    const x = -20 + (i / n) * (W + 40); let z0 = -1, z1 = -1;
    for (let Z = zN; Z < zF; Z *= 1.03) { const X = ((x - cx) * Z) / view.f, wet = isWater(land, X, Z);
      if (wet && z0 < 0) { let a = Z / 1.03, b = Z; for (let q = 0; q < 6; q++) { const m = (a + b) / 2; if (isWater(land, ((x - cx) * m) / view.f, m)) b = m; else a = m; } z0 = b; }
      if (wet) z1 = Z; else if (z0 > 0 && Z > z0 * 1.5) break; }
    if (z0 > 0) { cols.push({x, yNear: Math.min(H + 40, yOf(z0)), yFar: yOf(Math.max(z1, z0 * 1.01)), zNear: z0, zFar: z1}); zMin = Math.min(zMin, z0); }
    else cols.push({x, yNear: view.horizon, yFar: view.horizon, zNear: 0, zFar: 0});
  }
  const has = cols.some((c) => c.zNear > 0), top = cols.map((c) => `${c.x.toFixed(1)} ${c.yFar.toFixed(1)}`).join(' L '), bot = [...cols].reverse().map((c) => `${c.x.toFixed(1)} ${c.yNear.toFixed(1)}`).join(' L ');
  return {has, cols, zMin: has ? zMin : 0, camAbove, clip: `M ${top} L ${bot} Z`};
}
/** A plain sheet of water from the horizon down (no land): a region for open-water shots. */
export function openWater(view: LandView, camAbove: number, yBottom?: number): WaterRegion {
  const W = view.W ?? 1080, H = view.H ?? 1920, yb = yBottom ?? H + 40, zN = (view.f * camAbove) / (yb - view.horizon);
  return {has: true, cols: [-20, W + 20].map((x) => ({x, yNear: yb, yFar: view.horizon, zNear: zN, zFar: 1e6})), zMin: zN, camAbove, clip: `M -20 ${view.horizon} L ${W + 20} ${view.horizon} L ${W + 20} ${yb} L -20 ${yb} Z`};
}

/** The colour of water at a depression angle (degrees below the horizon): flat angles mirror the sky there, steep
    angles show the water's own colour (the mirror rule). */
export function mirrorMix(depress: number, rough = 0) { const c = Math.sin(clamp(depress, 0, 90) * RAD), R = 0.02 + 0.98 * Math.pow(1 - c, 5); return clamp(R * (1 - 0.35 * rough) + 0.06 * rough); }

/** The rows of crests to draw, far to near: one real wavelength apart, left out where they would be under 2 px apart. */
export function crestRows(o: {f: number; camAbove: number; L: number; zNear: number; zFar?: number; phase?: number; minGap?: number}) {
  const rows: {Z: number; y: number; gap: number; k: number; id: number}[] = [], L = Math.max(0.3, o.L), zStop = Math.min(o.zFar ?? 1e9, Math.sqrt((L * o.f * o.camAbove) / (o.minGap ?? 2)));
  const raw = o.phase ?? 0, fl = Math.floor(raw), ph = raw - fl;
  for (let j = 0, Z = o.zNear - ph * L; Z < zStop; j++, Z += L) { if (Z < o.zNear * 0.6) continue; const y = (o.f * o.camAbove) / Z, gap = (L * o.f * o.camAbove) / (Z * Z); rows.push({Z, y, gap, k: o.f / Z, id: j + fl}); }
  return rows.reverse();
}

/** A lake or sea under the shot's wind.
    `region` from `waterRegion(view, land)` (or `openWater`). `U` in m/s (use `windMs(wind)`), `fetchKm` = open water upwind. */
export const RoughWater2D: React.FC<{view: LandView; region: WaterRegion; t: number; U: number; fetchKm?: number; dir?: WaveDir; sun: SkyBody; moon?: SkyBody & {lit?: number} | null; colours: SkyColours & {horizonMid?: string};
  air: Air; horizonColour: string; tint?: {near: string; far?: string}; seed?: number; id?: string; sea?: LakeSea; /** a dark far shore mirrored in calm water: how tall it stands above the waterline (px) and its colour */ farShore?: {h: number; colour: string};
  /** draw the wet edge and the wash on the near shore */ shore?: boolean}> = ({view: v, region, t, U, fetchKm = 10, dir = 0, sun, moon = null, colours: C, air, horizonColour, tint, seed = 1, id = 'rw', sea: seaIn, farShore, shore = true}) => {
  if (!region.has) return null;
  const W = v.W ?? 1080, H = v.H ?? 1920, cx = v.cx ?? W / 2, hz = v.horizon, cam = region.camAbove, sea = seaIn ?? lakeSea({U, fetchKm}), day = C.day, rough = clamp(U / 14);
  const deep0 = tint?.near ?? '#3F6F78', storm = clamp((U - 12) / 10), deep = mixHex(mixHex(deep0, '#27343A', storm * 0.6), '#070B14', 0.8 * (1 - day)), skyFar = mixHex(tint?.far ?? horizonColour, horizonColour, 0.6), skyHigh = mixHex(C.mid, C.zenith, 0.5);
  // the base: the mirror rule down the picture
  const yB = Math.max(...region.cols.map((c) => c.yNear)), stops = [0, 0.02, 0.05, 0.1, 0.18, 0.3, 0.5, 0.75, 1].map((u) => { const y = hz + u * (yB - hz), dep = Math.atan2(y - hz, v.f) / RAD, m = mirrorMix(dep, rough), sky = mixHex(skyFar, skyHigh, clamp(dep / 30)), Z = (v.f * cam) / Math.max(1, y - hz);
    return {u, c: hazeMix(mixHex(deep, sky, m), Z, air, {horizon: horizonColour, darkFirst: false})}; });
  // crests
  const a = dir * RAD, toward = Math.sin(a), across = Math.cos(a), rows = crestRows({f: v.f, camAbove: cam, L: sea.L, zNear: Math.max(region.zMin, 1.2), phase: (toward * sea.c * t) / Math.max(0.3, sea.L)});
  const small = crestRows({f: v.f, camAbove: cam, L: Math.max(0.35, sea.L * 0.27), zNear: Math.max(region.zMin, 1.2), phase: (toward * sea.c * 0.52 * t) / Math.max(0.35, sea.L * 0.27) + 0.37, minGap: 3});
  const lit = mixHex(mixHex(skyHigh, '#FFFFFF', 0.35 * day), C.light, 0.25 * day), trough = mixHex(deep, '#06090E', 0.35), foamC = mixHex('#F4F6F4', '#7A8FA8', 0.75 * (1 - day));
  const calmSea = sea.Hs < 0.012;
  const rowEl = (r: {Z: number; y: number; gap: number; k: number; id: number}, _i: number, big: boolean) => { const i = r.id;
    const y0 = hz + r.y, K = airK(r.Z, air.V), vis = clamp((r.gap - (big ? 2 : 3)) / (big ? 6 : 8)) * K; if (calmSea || vis <= 0.02 || y0 > H + 260) return null;
    const N = Math.max(12, Math.min(72, Math.round(W / Math.max(14, r.gap * 0.9)))), top: string[] = [], pts: [number, number, number][] = [], Hk = big ? 1 : 0.3;
    // the dark face under a crest: as tall as the wave looks from here, never more than the space to the next row
    const face = Math.max(1.5, Math.min(r.gap * 0.8, sea.Hs * Hk * r.k * 1.5 + 2, 240)), lineW = Math.max(0.8, Math.min(5, face * 0.22));
    for (let j = 0; j <= N; j++) { const x = -30 + (j / N) * (W + 60), X = ((x - cx) * r.Z) / v.f, e = seaHeight(sea, X, r.Z, t, dir, seed) * Hk, yy = y0 - e * r.k; top.push(`${x.toFixed(1)} ${yy.toFixed(1)}`); pts.push([x, yy, e]); }
    const low = pts.map(([x, yy, e]) => `${x.toFixed(1)} ${(yy + face * (0.55 + 0.45 * clamp(0.5 + e / Math.max(0.01, sea.Hs * Hk)))).toFixed(1)}`).reverse();
    // white horses: only on the highest crests, as many as the measured share, each living about a second and a half.
    // Each is a ragged band of foam lying ALONG its crest, with a thinner trail sliding down the face
    const foam: React.ReactNode[] = [];
    if (big && sea.whiteDraw > 0) for (let j = 2; j < N - 1; j++) { const [x, yy, e] = pts[j]; if (!(e > sea.Hs * 0.3 && e >= pts[j - 1][2] && e > pts[j + 1][2])) continue;
      const X = ((x - cx) * r.Z) / v.f, cell = Math.floor(X / (sea.L * 0.8) - (across * sea.c * t) / (sea.L * 0.8)), born = t / 1.6 + h1(seed + i * 7, cell), life = born % 1;
      if (h1(seed + i * 13 + Math.floor(born), cell) >= Math.min(0.9, sea.whiteDraw * 9)) continue;
      const span = Math.max(1, Math.min(4, Math.round(((0.5 + 1.4 * h1(seed + i, cell + 5)) * r.k) / ((W + 60) / N)))), a = Math.max(0, j - span), b = Math.min(N, j + span), fa = Math.sin(life * Math.PI) * K, seg = pts.slice(a, b + 1);
      const d = (dy: number, wob: number) => 'M ' + seg.map(([sx, sy], q) => `${sx.toFixed(1)} ${(sy + dy + wob * (h1(seed + cell, q + j) - 0.5)).toFixed(1)}`).join(' L ');
      foam.push(<g key={j} opacity={fa}><path d={d(lineW * 0.6, lineW)} stroke={foamC} strokeWidth={Math.min(12, lineW * 2.2)} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={0.95} />
        <path d={d(lineW * 1.6 + face * 0.18 * life, lineW * 2.5)} stroke={foamC} strokeWidth={Math.min(6, lineW * 1.1)} strokeLinecap="round" strokeDasharray={`${3 + lineW * 2} ${2 + lineW * 2.5}`} fill="none" opacity={0.6} /></g>); }
    return <g key={(big ? 'b' : 's') + i} opacity={vis}>
      <path d={`M ${top.join(' L ')} L ${low.join(' L ')} Z`} fill={`url(#${id}f)`} opacity={big ? 0.85 : 0.5} />
      <path d={`M ${top.join(' L ')}`} stroke={lit} strokeWidth={lineW} fill="none" opacity={(big ? 0.5 : 0.3) * (0.5 + 0.5 * day)} strokeLinecap="round" strokeDasharray={`${Math.min(300, (40 + 90 * h1(seed, i)) * Math.max(0.3, r.k / 60)).toFixed(1)} ${Math.min(120, (14 + 40 * h1(seed, i + 9)) * Math.max(0.3, r.k / 60)).toFixed(1)}`} strokeDashoffset={-across * sea.c * t * r.k * 0.6} />
      {foam}
    </g>; };
  // the near water: small ripples lying along the crests (foam streaks along the wind were tried and read as scratches).
  // They are fixed to the water, so they slide with the waves and close up with distance like everything else
  const marks: React.ReactNode[] = [];
  if (!calmSea) { const zA = Math.max(region.zMin, 1.2), zB = Math.max(zA * 2, Math.min(70, Math.sqrt((v.f * cam * 0.6) / 1.2) * 3)), ca = Math.cos(a), sa = Math.sin(a), nM = 150;
    for (let i = 0; i < nM; i++) { const life = 1.4 + 1.6 * h1(seed + 904, i), born = t / life + h1(seed + 905, i), u = born - Math.floor(born), gen = Math.floor(born);
      // each ripple is born, rides with the waves for a second or two and fades: nothing ever jumps back
      const Z = zA * Math.pow(zB / zA, h1(seed + 900 + gen * 3, i)), half = (W / 2 + 80) * (Z / v.f), X0 = (h1(seed + 901 + gen * 5, i) - 0.5) * 2 * half, d = sea.c * 0.5 * life * (u - 0.5), Xm = X0 + ca * d, Zm = Math.max(0.8, Z + sa * d);
      const len = 0.25 + 0.9 * h1(seed + 903, i), dx = -sa, dz = ca;
      const z1 = Math.max(0.6, Zm - (dz * len) / 2), z2 = Math.max(0.6, Zm + (dz * len) / 2), e = seaHeight(sea, Xm, Zm, t, dir, seed);
      const x1 = cx + ((Xm - (dx * len) / 2) * v.f) / z1, y1 = hz + (v.f * (cam - e)) / z1, x2 = cx + ((Xm + (dx * len) / 2) * v.f) / z2, y2 = hz + (v.f * (cam - e)) / z2, kk = v.f / Zm;
      if ((y1 > H + 20 && y2 > H + 20) || Math.hypot(x2 - x1, y2 - y1) > 150 || Math.abs(y2 - y1) > Math.abs(x2 - x1) * 0.5) continue;      // ripples lie across the view; a mark that runs away from the camera reads as a scratch
      marks.push(<line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={i % 2 ? lit : trough} strokeWidth={Math.max(0.8, Math.min(3.2, kk * 0.012))} strokeLinecap="round" opacity={(i % 2 ? 0.3 * (0.4 + 0.6 * day) : 0.32) * airK(Zm, air.V) * Math.sin(u * Math.PI)} />); } }
  // the glitter of the sun or the moon
  const discR = (C as {disc?: {r: number}}).disc?.r;
  const glit = (b: SkyBody, col: string, power: number, key: string) => {
    if (b.height <= 0.5 || power <= 0) return null;
    const p = skyToScreen(b, {camHeading: v.heading, f: v.f, cx, horizon: hz, W, H}); if (!p.front || p.x < -400 || p.x > W + 400) return null;
    const half = glitterHalfWidth(U, b.height), sx = Math.max(5, v.f * Math.tan(half * RAD) * 0.5), yS = hz + v.f * Math.tan(b.height * RAD), spread = v.f * Math.tan(Math.min(60, 4 * sea.tilt + 1) * RAD), n = Math.round(60 + 150 * clamp(U / 6)), out: React.ReactNode[] = [];
    const y0 = hz + 3, y1 = Math.min(yB, yS + spread), calm = U < 0.6;
    if (calm) { const r0 = Math.max(8, discR ?? 14); return <g key={key}><ellipse cx={p.x} cy={Math.min(yB, yS)} rx={r0 * 2.6} ry={r0 * 5} fill={col} opacity={0.12 * power} /><ellipse cx={p.x} cy={Math.min(yB, yS)} rx={r0} ry={r0 * (1.05 + U * 1.5)} fill={col} opacity={0.8 * power} /></g>; }
    for (let i = 0; i < n; i++) { const fr = Math.floor(t * 12 + h1(seed + 400, i) * 12), u = Math.pow(h1(seed + i * 3, fr), 0.7), y = y0 + u * (y1 - y0), g = (h1(seed + i * 5, fr + 1) + h1(seed + i * 7, fr + 2) + h1(seed + i * 11, fr + 3)) / 1.5 - 1;
      const wHere = sx * (0.35 + 0.65 * clamp((y - hz) / Math.max(40, yS - hz))), x = p.x + g * wHere * 1.6, sz = Math.max(1.2, ((y - hz) / v.f) * 46 * (0.5 + h1(seed + i, fr)));
      out.push(<ellipse key={i} cx={x} cy={y} rx={sz * 2.2} ry={Math.max(0.7, sz * 0.36)} fill={col} opacity={(0.35 + 0.6 * h1(seed + i * 17, fr)) * power} />); }
    return <g key={key}>{out}</g>; };
  // the shore: a darker wet band and a thin wash that runs up and falls back every wave period
  const near = region.cols.filter((c) => c.zNear > 0 && c.yNear < H + 30), per = Math.max(2.6, sea.T * 1.7), runUp = Math.min(1.1, 0.12 + sea.Hs * 1.3);
  const wash = (c: {x: number; yNear: number; zNear: number}, lag: number) => { const X = ((c.x - cx) * c.zNear) / v.f, ph = t / per + 0.13 * Math.sin(X * 0.21 + seed) + 0.09 * Math.sin(X * 0.057 + 1.7 * seed) - lag, up = 0.5 - 0.5 * Math.cos(ph * 2 * Math.PI);
    return c.yNear + up * runUp * ((v.f * cam) / (c.zNear * c.zNear)) * (0.7 + 0.3 * Math.sin(X * 0.4 + seed * 3)); };
  const shoreEl = shore && near.length > 3 ? <g>
    <path d={`M ${near.map((c) => `${c.x.toFixed(1)} ${(c.yNear - 2).toFixed(1)}`).join(' L ')} L ${[...near].reverse().map((c) => `${c.x.toFixed(1)} ${wash(c, 0).toFixed(1)}`).join(' L ')} Z`} fill={mixHex(deep, lit, 0.45)} opacity={0.5} />
    <path d={`M ${near.map((c) => `${c.x.toFixed(1)} ${wash(c, 0).toFixed(1)}`).join(' L ')}`} stroke={foamC} strokeWidth={2.6} fill="none" opacity={0.85} strokeLinecap="round" strokeLinejoin="round" />
    <path d={`M ${near.map((c) => `${c.x.toFixed(1)} ${(wash(c, 0.22) - 3).toFixed(1)}`).join(' L ')}`} stroke={foamC} strokeWidth={1.4} fill="none" opacity={0.4} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="26 14" />
  </g> : null;
  // the wash runs up the beach, so the water's clip is opened a little way past the still waterline
  const clipD = shore && near.length > 3 ? region.clip + ` M ${near.map((c) => `${c.x.toFixed(1)} ${(c.yNear - 4).toFixed(1)}`).join(' L ')} L ${[...near].reverse().map((c) => `${c.x.toFixed(1)} ${(c.yNear + runUp * ((v.f * cam) / (c.zNear * c.zNear)) + 4).toFixed(1)}`).join(' L ')} Z` : region.clip;
  return (
    <g>
      <defs>
        <clipPath id={`${id}c`}><path d={clipD} /></clipPath>
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={trough} stopOpacity={0.8} /><stop offset="0.35" stopColor={trough} stopOpacity={0.45} /><stop offset="1" stopColor={trough} stopOpacity={0} /></linearGradient>
        <linearGradient id={`${id}g`} x1="0" y1={hz} x2="0" y2={yB} gradientUnits="userSpaceOnUse">{stops.map((s) => <stop key={s.u} offset={s.u} stopColor={s.c} />)}</linearGradient>
        <linearGradient id={`${id}r`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={farShore?.colour ?? '#000'} stopOpacity={0.55} /><stop offset="1" stopColor={farShore?.colour ?? '#000'} stopOpacity={0} /></linearGradient>
        <filter id={`${id}b`} x="-10%" y="-40%" width="120%" height="180%"><feGaussianBlur stdDeviation="1.2 0.5" /></filter>
      </defs>
      <g clipPath={`url(#${id}c)`}>
        <rect x={-20} y={hz - 2} width={W + 40} height={yB - hz + 4} fill={`url(#${id}g)`} />
        {/* a still lake carries the far shore upside down; wind breaks it up */}
        {farShore && U < 4 && <rect x={-20} y={hz} width={W + 40} height={farShore.h * (1 + U * 0.5)} fill={`url(#${id}r)`} opacity={1 - U / 4} />}
        {/* cat's-paws: darker patches where a gust touches the water, drifting with the wind */}
        {U > 0.8 && U < 9 && [0, 1, 2, 3, 4, 5].map((i) => { const Z = 60 * Math.pow(2.1, i * 0.8 + h1(seed, 60 + i)), y = hz + (v.f * cam) / Z, wv = (120 + 500 * h1(seed, 70 + i)) * (v.f / Z) * 0.4 + 60, x = ((h1(seed, 80 + i) * (W + 600) + across * U * 0.5 * t * (v.f / Z)) % (W + 600)) - 300; return <ellipse key={i} cx={x} cy={y} rx={wv} ry={Math.max(1.5, wv * 0.05 * Math.min(1, (cam * 14) / Z + 0.1))} fill={trough} opacity={0.16 * airK(Z, air.V)} />; })}
        <g filter={`url(#${id}b)`}>{small.map((r, i) => rowEl(r, i, false))}</g>
        {rows.map((r, i) => rowEl(r, i, true))}
        {marks}
        {glit(sun, mixHex('#FFFDF2', C.light, 0.35), day > 0.2 ? 1 : 0, 'gs')}
        {moon && glit(moon, '#DCE6F4', (1 - day) * (0.35 + 0.65 * (moon.lit ?? 1)), 'gm')}
        {shoreEl}
      </g>
    </g>
  );
};

/** Where the river lies in the picture: for many distances, each stretch of water across the view (its middle, its
    width, and which way the stream runs on from there). Work it out once per shot. */
export function riverCells(view: LandView, land: Land, o: {zNear?: number; zFar?: number} = {}) {
  const W = view.W ?? 1080, zNear = o.zNear ?? 6, zFar = o.zFar ?? 1500, cells: {X: number; Z: number; w: number; dx: number; dz: number}[] = [], rows: {X: number; Z: number; w: number}[][] = [];
  if (!land.wet) return cells;
  for (let Z = zNear; Z < zFar; Z *= 1.05) { const half = (W / 2 + 60) * (Z / view.f), st = Math.max(0.5, Z * 0.004), row: {X: number; Z: number; w: number}[] = []; let a = NaN;
    for (let X = -half; X <= half + st; X += st) { const wet = X <= half && land.wet(X, Z); if (wet && Number.isNaN(a)) a = X; if (!wet && !Number.isNaN(a)) { row.push({X: (a + X - st) / 2, Z, w: X - st - a + st}); a = NaN; } }
    rows.push(row); }
  // each stretch runs on toward the nearest stretch of the next distance
  rows.forEach((row, j) => row.forEach((c) => { const nx = rows[j + 1]?.slice().sort((p, q) => Math.abs(p.X - c.X) - Math.abs(q.X - c.X))[0]; const dz = (rows[j + 1]?.[0]?.Z ?? c.Z * 1.05) - c.Z;
    cells.push({...c, dx: nx && Math.abs(nx.X - c.X) < Math.max(c.w * 2, dz * 6) ? nx.X - c.X : 0, dz}); }));
  return cells;
}

/** Running water: streaks that travel down a river at the speed of its current, laid only where the land says there
    is water (so they follow every bend), brighter in mid-stream. `flow` +1 = the river runs away from the camera. */
export const RiverWater: React.FC<{view: LandView; land: Land; t: number; /** m/s */ current?: number; flow?: 1 | -1; air: Air; colours: SkyColours; horizonColour: string; seed?: number; zNear?: number; zFar?: number; n?: number}> = ({view: v, land, t, current = 1, flow = -1, air, colours: C, seed = 1, zNear = 6, zFar = 1500, n = 260}) => {
  const cells = React.useMemo(() => riverCells(v, land, {zNear, zFar}), [land, v.f, v.horizon, v.camH, zNear, zFar]);
  if (!land.wet || land.water == null || !cells.length) return null;
  const W = v.W ?? 1080, cx = v.cx ?? W / 2, cam = land.H(0, 0) + (v.camH ?? 1.6), above = cam - land.water, out: React.ReactNode[] = [], lit = hazeMix(mixHex(land.waterTint?.far ?? '#B7A27C', mixHex(C.mid, '#FFFFFF', 0.4), 0.5), 0, air), dark = mixHex(land.waterTint?.near ?? '#9A8456', '#1E1A14', 0.3);
  for (let i = 0; i < n; i++) {
    const c = cells[Math.floor(h1(seed, i) * cells.length) % cells.length], len = Math.hypot(c.dx, c.dz) || 1, lat = (h1(seed + 7, i) - 0.5) * 0.8, mid = 1 - Math.abs(lat) * 2 * 0.6;
    const ph = (((h1(seed + 3, i) + (flow * current * mid * t) / len) % 1) + 1) % 1, X = c.X + lat * c.w + c.dx * ph, Z = c.Z + c.dz * ph;
    if (Z < 1 || !land.wet(X, Z)) continue;
    let ok = true; for (let q = 1; q <= 8; q++) { if (land.H((X * q) / 9, (Z * q) / 9) > cam - (above * q) / 9) { ok = false; break; } }        // behind a bank?
    if (!ok) continue;
    const k = v.f / Z, sl = (0.5 + 1.6 * h1(seed + 11, i)) / len, X2 = X + c.dx * sl, Z2 = Math.max(1, Z + c.dz * sl), x1 = cx + X * k, y1 = v.horizon + above * k, x2 = cx + (X2 * v.f) / Z2, y2 = v.horizon + (above * v.f) / Z2, K = airK(Z, air.V);
    if (Math.hypot(x2 - x1, y2 - y1) < 1.5) continue;
    out.push(<line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={i % 3 ? lit : dark} strokeWidth={Math.max(0.8, Math.min(3.5, k * 0.05))} strokeLinecap="round" opacity={(i % 3 ? 0.6 : 0.4) * K * Math.sin(ph * Math.PI) * (0.5 + 0.5 * C.day)} />);
  }
  return <g>{out}</g>;
};
