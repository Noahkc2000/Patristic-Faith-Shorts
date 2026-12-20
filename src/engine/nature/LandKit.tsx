/* DRAWING THE LAND (Ultra T20, 2026-12-19). One piece for the far skyline, the middle hills and the ground at your feet.

   <LandLayers2D> cuts the region's height map (Land.ts) into slices of equal distance, far to near, and draws each
   slice as the outline the camera would see at that distance. Nearer slices cover farther ones, so valleys hide what is
   behind their near wall, ridges overlap, and the far skyline is whatever really sticks up: no hand-drawn ridge line.

   Every slice is coloured along its length by three things worked out at that spot:
     1. the ground's own colour (soil, plants by month, bare rock where it is steep),
     2. the SUN: a slope that faces the sun is light, one that faces away is in shade (brightness only),
     3. the AIR: mixed toward the horizon colour by the real law (Air.ts), so far land is a pale flat shape.
   Things that stand on the land (trees, walls, houses, people) are handed in with their distance and are drawn between
   the slices, so a tree behind a ridge is hidden by it.

   Pure function of the frame. Opt-in; nothing existing uses it. */
import React from 'react';
import {mixHex, hazeMix, airK, type Air} from './Air';
import type {SkyBody} from './SunMoon';
import {isWater, greenness, fbm2, type Land} from './Land';
import type {SkyView} from './SkyKit';
import {ground2D, type Ground2D} from '../world/Ground2D';

const RAD = Math.PI / 180;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

/** The camera of a landscape: the sky view plus the camera's height above the ground it stands on (m). */
export type LandView = SkyView & {camH?: number};
/** Something standing on the land, drawn at its true distance between the slices. */
export type LandThing = {Z: number; el: React.ReactNode; /** it floats on the water: it is drawn straight after the water, whatever its distance */ afloat?: boolean};
export type LandLight = {/** direct sunlight */ light: string; /** what fills the shadows */ shade: string; /** 0 night … 1 day */ day: number};

/** The same camera as a Ground2D, with the land's height under every spot: hand it to anything that stands on the land
    (`toScreen(g, X, Z)` gives its feet). */
export function landGround(view: LandView, land: Land): Ground2D {
  const h0 = land.H(0, 0);
  return ground2D({horizon: view.horizon, f: view.f, cx: view.cx ?? (view.W ?? 1080) / 2, camH: view.camH ?? 1.6, camX: 0, height: (X, Z) => Math.max(land.water ?? -1e9, land.H(X, Z)) - h0});
}

/** The distances of the slices: each a fixed share farther than the last, so near ground gets as many as far ranges. */
export function sliceDepths(zNear: number, zFar: number, n: number) { return Array.from({length: n}, (_, k) => zNear * Math.pow(zFar / zNear, k / (n - 1))); }

/** Direction to the sun in the land's own axes (X right, Y up, Z away from the camera). */
export const sunVector = (sun: SkyBody, heading: number): [number, number, number] => { const rel = (sun.az - heading) * RAD, h = Math.max(1, sun.height) * RAD; return [Math.cos(h) * Math.sin(rel), Math.sin(h), Math.cos(h) * Math.cos(rel)]; };

export type SliceSample = {x: number; y: number; X: number; h: number; water: boolean; lit: number; slope: number; colour: string};
export type Slice = {Z: number; pts: SliceSample[]};

/** The whole land as numbers (the self-test reads this; the component draws it). */
export function landSlices(o: {view: LandView; land: Land; sun: SkyBody; air: Air; light: LandLight; horizonColour: string; month?: number; zNear?: number; zFar?: number; slices?: number; samples?: number;
  /** water colours: near (looking down into it) and far (a mirror of the sky) */ water?: {near: string; far: string}}): Slice[] {
  const v = o.view, W = v.W ?? 1080, Hh = v.H ?? 1920, cx = v.cx ?? W / 2, camH = v.camH ?? 1.6, land = o.land, month = o.month ?? 4, green = greenness(month);
  const zNear = o.zNear ?? 4, zFar = o.zFar ?? land.far, n = o.slices ?? 160, N = o.samples ?? 108, cam = land.H(0, 0) + camH, S = sunVector(o.sun, v.heading), margin = 30;
  const out: Slice[] = [], tanS = Math.tan(Math.max(1, o.sun.height) * RAD), sh = Math.hypot(S[0], S[2]) || 1, sx = S[0] / sh, sz = S[2] / sh, lowSun = o.sun.height < 42 && o.light.day > 0.3;
  // the distances: a fixed share farther each time, PLUS extra ones near the camera so the ground at your feet is cut
  // into bands about 14 px tall (or it shows as big flat steps)
  const all = sliceDepths(zNear, zFar, n);
  for (let dy = Hh - v.horizon; dy > 36; dy -= 14) { const Z = (v.f * camH) / dy; if (Z > zNear && Z < zFar) all.push(Z); }
  all.sort((a, b) => a - b);
  let depths = all.filter((Z, i) => i === 0 || Z / all[i - 1] > 1.012 || i === all.length - 1).filter((Z, i, A) => i === 0 || Z !== A[i - 1]);
  // where a shore or a river bank passes between two slices, cut three more slices there, or the waterline shows as stairs
  if (land.water != null) {
    const sig = (Z: number) => { let b = ''; for (let i = 0; i <= 36; i++) { const X = ((-margin + (i / 36) * (W + 2 * margin) - cx) * Z) / v.f; b += isWater(land, X, Z) ? '1' : '0'; } return b; };
    const sg = depths.map(sig), extra: number[] = [];
    for (let i = 1; i < depths.length; i++) if (sg[i] !== sg[i - 1] && depths[i] < 6000) for (const u of [0.25, 0.5, 0.75]) extra.push(depths[i - 1] + (depths[i] - depths[i - 1]) * u);
    depths = [...depths, ...extra].sort((a, b) => a - b);
  }
  const wTint = o.water ?? land.waterTint ?? {near: '#3E6A72', far: o.horizonColour}, flat = Math.max(S[1], 0.36);
  depths.forEach((Z, di) => {
    const st = Math.max(1.5, Z * 0.04), foot = Math.max(((W + 2 * margin) / N) * (Z / v.f), di > 0 ? Z - depths[di - 1] : 0.3), ms = Math.pow(2, Math.ceil(Math.log2(Math.max(0.5, foot * 5))));
    const raw: {x: number; y: number; X: number; h: number; water: boolean; lit: number; slope: number; own: string; k: number; dist: number}[] = [];
    for (let i = 0; i <= N; i++) {
      const x = -margin + (i / N) * (W + 2 * margin), X = ((x - cx) * Z) / v.f, hRaw = land.H(X, Z), water = isWater(land, X, Z, hRaw), dist = Math.hypot(X, Z);
      if (water) { raw.push({x, y: v.horizon - (v.f * (land.water! - cam)) / Z, X, h: land.water!, water, lit: 1, slope: 0, own: '', k: 1, dist}); continue; }
      const hxa = land.H(X + st, Z), hxb = land.H(X - st, Z), hza = land.H(X, Z + st), hzb = land.H(X, Z - st), gx = (hxa - hxb) / (2 * st), gz = (hza - hzb) / (2 * st), inv = 1 / Math.hypot(gx, 1, gz);
      // far land is sampled coarsely: take the height as the average over the ground one sample covers, or fine ridges flicker into blocks
      const far = clamp((Z - 250) / 900) * 0.6, h = hRaw * (1 - far) + ((hxa + hxb + hza + hzb) / 4) * far, y = v.horizon - (v.f * (h - cam)) / Z;
      const slope = Math.atan(Math.hypot(gx, gz)) / RAD, lit = clamp((-gx * S[0] + S[1] - gz * S[2]) * inv);
      // the shadow a hill throws on the land behind it (low sun only): walk toward the sun and see if the land rises into the ray
      let open = 1;
      if (lowSun) for (const dd of [30, 80, 180, 400, 900, 1800]) { const over = land.H(X + sx * dd, Z + sz * dd) - (hRaw + dd * tanS); if (over > 0) open = Math.min(open, 1 - clamp(over / (dd * 0.12 + 2))); }
      const own0 = land.cover({X, Z, foot, h, slope, month, green, seed: land.seed});
      // soil is never one flat colour: soft blotches a few samples wide, fixed to the ground
      const mot = fbm2(X / ms, Z / ms, 2, land.seed + 900) - 0.5 + 0.6 * (fbm2(X / (ms * 7), Z / (ms * 7), 2, land.seed + 901) - 0.5), own = mixHex(own0, mot > 0 ? '#FFF3D6' : '#2A2216', Math.abs(mot) * 0.26);
      // how lit, compared with level ground under the same sun (the eye adjusts to a low sun: level ground still reads as lit)
      const r = lit / flat, k = clamp((r - 0.22) / 0.8) * (0.2 + 0.8 * open);
      raw.push({x, y, X, h, water, lit, slope, own, k, dist});
    }
    // even out the light along the slice a little, so a tall cliff face is not striped by its samples
    const ks = raw.map((q, i) => (raw[Math.max(0, i - 2)].k + 2 * raw[Math.max(0, i - 1)].k + 3 * q.k + 2 * raw[Math.min(N, i + 1)].k + raw[Math.min(N, i + 2)].k) / 9);
    const pts: SliceSample[] = raw.map((q, i) => {
      let colour: string;
      if (q.water) { const far = 1 - Math.exp(-q.dist / (camH * 13)); colour = hazeMix(mixHex(wTint.near, wTint.far, far), q.dist, o.air, {horizon: o.horizonColour, darkFirst: false}); }   // near water you look down into; far water mirrors the sky
      else { const k = ks[i], kk = k * k * (3 - 2 * k);
        // brightness only: the lit side takes a little of the light's colour, the shaded side is darker and takes the sky's
        const shaded = mixHex(mixHex(q.own, '#000000', 0.42), o.light.shade, 0.26), sunlit = mixHex(mixHex(q.own, '#FFFFFF', 0.07 * o.light.day), o.light.light, 0.2 * o.light.day);
        colour = hazeMix(mixHex(mixHex(shaded, sunlit, kk), '#0A0E18', 0.72 * (1 - o.light.day)), q.dist, o.air, {horizon: o.horizonColour}); }
      return {x: q.x, y: q.y, X: q.X, h: q.h, water: q.water, lit: q.lit, slope: q.slope, colour};
    });
    out.push({Z, pts});
  });
  return out;
}

/** The skyline: for each column of the picture, the highest land (smallest y) over all slices. */
export function skyline(slices: Slice[]): {x: number; y: number; Z: number}[] {
  const n = slices[0].pts.length;
  return Array.from({length: n}, (_, i) => { let y = 1e9, Z = 0; for (const s of slices) if (s.pts[i].y < y) { y = s.pts[i].y; Z = s.Z; } return {x: slices[0].pts[i].x, y, Z}; });
}

/** The land of a region, drawn through the shot's camera with the shot's sun and air.
    `things` = whatever stands on the land, each with its distance Z; they are drawn at that depth. */
export const LandLayers2D: React.FC<{view: LandView; land: Land; sun: SkyBody; air: Air; light: LandLight; horizonColour: string; month?: number; zNear?: number; zFar?: number; slices?: number; samples?: number;
  water?: {near: string; far: string}; things?: LandThing[]; id?: string; model?: Slice[];
  /** a thin dark line on near ridges where far land shows behind (ink thins with distance and stops at 2 km) */ ink?: boolean}> = (p) => {
  const v = p.view, H = v.H ?? 1920, W = v.W ?? 1080, id = p.id ?? 'ld';
  // the land does not change while the camera, sun and air stay put: work it out once
  const sl = React.useMemo(() => p.model ?? landSlices(p), [p.model, p.land, p.sun.height, p.sun.az, p.air.V, p.air.tint, p.horizonColour, p.month, p.zNear, p.zFar, p.slices, p.samples, v.f, v.horizon, v.heading, v.camH, p.light.light, p.light.shade, p.light.day]);
  const things = [...(p.things ?? [])].sort((a, b) => b.Z - a.Z);
  // behind everything: the far air, so the land never leaves a hole under the horizon
  const out: React.ReactNode[] = [<rect key="back" x={-20} y={v.horizon - 1} width={W + 40} height={H - v.horizon + 20} fill={p.horizonColour} />]; let ti = 0;
  for (let k = sl.length - 1; k >= 0; k--) {
    const s = sl[k];
    while (ti < things.length && things[ti].Z >= s.Z) { out.push(<g key={`t${ti}`}>{things[ti].el}</g>); ti++; }
    const x0 = s.pts[0].x, x1 = s.pts[s.pts.length - 1].x, d = `M ${s.pts.map((q) => `${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join(' L ')} L ${x1} ${H + 20} L ${x0} ${H + 20} Z`;
    if (Math.min(...s.pts.map((q) => q.y)) > H + 10) continue;
    out.push(<linearGradient key={`g${k}`} id={`${id}${k}`} x1={x0} y1="0" x2={x1} y2="0" gradientUnits="userSpaceOnUse">{s.pts.map((q, i) => <stop key={i} offset={i / (s.pts.length - 1)} stopColor={q.colour} />)}</linearGradient>);
    out.push(<path key={`s${k}`} d={d} fill={`url(#${id}${k})`} />);
    if (p.ink && s.Z < 2000 && k < sl.length - 1) {
      // a ridge line only where this slice really stands in front of something farther and lower on screen
      const back = sl[k + 1], kk = airK(s.Z, p.air.V) * (1 - s.Z / 2000), segs: string[] = []; let run: string[] = [];
      s.pts.forEach((q, i) => { const edge = back.pts[i].y - q.y > Math.max(5, (v.f * 1.2) / s.Z) && !q.water; if (edge) run.push(`${q.x.toFixed(1)} ${q.y.toFixed(1)}`); else { if (run.length > 2) segs.push('M ' + run.join(' L ')); run = []; } });
      if (run.length > 2) segs.push('M ' + run.join(' L '));
      if (segs.length) out.push(<path key={`i${k}`} d={segs.join(' ')} stroke="#1B1611" strokeWidth={Math.max(0.6, 2.6 * kk)} opacity={0.5 * kk} fill="none" strokeLinecap="round" strokeLinejoin="round" />);
    }
  }
  while (ti < things.length) { out.push(<g key={`t${ti}`}>{things[ti].el}</g>); ti++; }
  return <g>{out}</g>;
};
