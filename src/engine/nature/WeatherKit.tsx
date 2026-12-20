/* WEATHER OF THE LAND (Ultra T20, 2026-12-19; research: 20_NATURE_RESEARCH.md §15).

   Small pieces that sit on a landscape and take the shot's wind, air and light:
     <RainFall>    falling rain, slanted by the real wind (a 2 mm drop falls at 6.5 m/s), in three depths
     <RainShafts>  grey curtains of rain under far cloud, leaning with the wind
     <RainRings>   rings on water or wet ground, flattened by the view
     <DustBand>    blown dust low over the ground on a desert-wind day
     <DustDevil>   a small whirl of dust crossing dry ground
     <Mirage>      the shimmering "water" strip under the horizon on a hot day
     <LakeMist>    the low white layer on a lake at dawn, gone an hour or two after sunrise
     wetGround()   how rain changes a ground colour (darker, a little richer)
   Rain is never drawn with the sun high in a clear sky; mist is never drawn in wind (`mistAllowed`).
   Pure functions of the frame. Opt-in. */
import React from 'react';
import {mixHex, airK, type Air} from './Air';
import {dropFall, rainSlant} from './WindUse';
import type {LandView} from './LandKit';
import type {SkyColours} from './SkyKit';

const RAD = Math.PI / 180;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const h1 = (s: number, n: number) => { const v = Math.sin(s * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); };

/** Rain darkens dry ground by about a fifth to a third and makes it a little richer; stone more than soil. */
export const wetGround = (c: string, wet = 1, kind: 'soil' | 'stone' | 'sand' = 'soil') => mixHex(c, kind === 'stone' ? '#2A2A2E' : kind === 'sand' ? '#4A3A22' : '#2E2418', clamp(wet) * (kind === 'stone' ? 0.34 : 0.27));
/** Mist on a lake needs still air and a cool dawn: under about 2 m/s and within about two hours of sunrise. */
export const mistAllowed = (U: number, hoursAfterSunrise: number) => U < 2 && hoursAfterSunrise > -1.5 && hoursAfterSunrise < 2;
/** How long a rain streak is drawn, px: the drop's fall during the open shutter (1/48 s), at that depth. */
export const streakLen = (pxPerM: number, dropMm = 2, shutter = 1 / 48) => dropFall(dropMm) * shutter * pxPerM;

/** Falling rain. `rate` 0..1 = light shower to downpour. The streaks lean by the wind (`windX` +1 = blowing to the right). */
export const RainFall: React.FC<{view: LandView; t: number; U: number; windX?: number; rate?: number; colours: SkyColours; dropMm?: number; seed?: number}> = ({view: v, t, U, windX = 1, rate = 0.5, colours: C, dropMm = 2, seed = 1}) => {
  const W = v.W ?? 1080, H = v.H ?? 1920, slant = rainSlant(U, dropMm) * windX, vf = dropFall(dropMm), col = mixHex('#DDE6EE', C.zenith, 0.3), out: React.ReactNode[] = [];
  [[3, 0.5, 1], [9, 0.34, 2], [26, 0.2, 3]].forEach(([dist, op, li]) => { const k = v.f / dist, len = Math.max(6, streakLen(k, dropMm) * 1.4), n = Math.round((60 + 420 * rate) * (li === 1 ? 0.35 : li === 2 ? 0.8 : 1.3)), speed = vf * k, tn = Math.tan(slant * RAD);
    const d: string[] = [];
    for (let i = 0; i < n; i++) { const span = H + len + 80, y = ((h1(seed + li * 31, i) * span + speed * t) % span) - len - 40, x0 = h1(seed + li * 47, i) * (W + 600) - 300, x = x0 + tn * y;
      d.push(`M ${x.toFixed(1)} ${y.toFixed(1)} l ${(tn * len).toFixed(1)} ${len.toFixed(1)}`); }
    out.push(<path key={li} d={d.join(' ')} stroke={col} strokeWidth={li === 1 ? 2.2 : li === 2 ? 1.5 : 1} strokeLinecap="round" fill="none" opacity={op * (0.5 + 0.5 * rate)} />); });
  return <g>{out}</g>;
};

/** Curtains of rain under far cloud. Each one hangs from the cloud base and leans downwind; the land behind it fades. */
export const RainShafts: React.FC<{view: LandView; t: number; U: number; windX?: number; colours: SkyColours; horizonColour: string; base?: number; n?: number; seed?: number; id?: string}> = ({view: v, t, U, windX = 1, colours: C, horizonColour, base = 900, n = 3, seed = 1, id = 'rs'}) => {
  const W = v.W ?? 1080, col = mixHex(mixHex(C.cloudBase, horizonColour, 0.4), '#5A6470', 0.3);
  return <g>
    <defs><linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={col} stopOpacity={0} /><stop offset="0.28" stopColor={col} stopOpacity={0.55} /><stop offset="0.75" stopColor={col} stopOpacity={0.45} /><stop offset="1" stopColor={col} stopOpacity={0.12} /></linearGradient>
      <filter id={`${id}b`} x="-30%" y="-10%" width="160%" height="120%"><feGaussianBlur stdDeviation="16 9" /></filter></defs>
    {Array.from({length: n}).map((_, i) => { const Z = 6000 + 16000 * h1(seed, i), k = v.f / Z, top = v.horizon - base * k, wv = (700 + 1500 * h1(seed, 10 + i)) * k, x = ((h1(seed, 20 + i) * (W + 400) + U * windX * 0.8 * t * k) % (W + 400)) - 200, lean = Math.tan(rainSlant(U * 0.6) * RAD) * (v.horizon - top) * windX;
      return <path key={i} d={`M ${x - wv / 2} ${top} L ${x + wv / 2} ${top} L ${x + wv / 2 + lean} ${v.horizon + 4} L ${x - wv / 2 + lean} ${v.horizon + 4} Z`} fill={`url(#${id}g)`} filter={`url(#${id}b)`} />; })}
  </g>;
};

/** Rings where drops land on water or wet ground. `yTop`..`yBottom` = the band of the picture that is wet. */
export const RainRings: React.FC<{view: LandView; t: number; rate?: number; yTop: number; yBottom: number; camAbove?: number; colours: SkyColours; seed?: number; clip?: string; id?: string}> = ({view: v, t, rate = 0.5, yTop, yBottom, camAbove = 1.6, colours: C, seed = 1, clip, id = 'rr'}) => {
  const W = v.W ?? 1080, n = Math.round(30 + 110 * rate), col = mixHex('#E8EEF2', C.zenith, 0.25), out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) { const life = 0.5 + 0.4 * h1(seed, i), ph = (t / life + h1(seed + 3, i)) % 1, cyc = Math.floor(t / life + h1(seed + 3, i)), y = yTop + Math.pow(h1(seed + 5 + cyc, i), 0.6) * (yBottom - yTop), dy = Math.max(2, y - v.horizon), Z = (v.f * camAbove) / dy, k = v.f / Z, fore = clamp(camAbove / Z, 0.03, 1);
    const r = Math.min(30, (0.04 + 0.22 * ph) * k); if (r < 1.2) continue;
    out.push(<ellipse key={i} cx={h1(seed + 7 + cyc, i) * W} cy={y} rx={r} ry={Math.max(0.6, r * fore)} fill="none" stroke={col} strokeWidth={Math.max(0.7, Math.min(2, k * 0.012))} opacity={0.6 * (1 - ph)} />); }
  return <g clipPath={clip ? `url(#${id}c)` : undefined}>{clip && <defs><clipPath id={`${id}c`}><path d={clip} /></clipPath></defs>}{out}</g>;
};

/** Blown dust low over the ground: a pale band that thickens toward the horizon, with streamers running downwind. */
export const DustBand: React.FC<{view: LandView; t: number; U: number; windX?: number; air: Air; amount?: number; seed?: number; id?: string}> = ({view: v, t, U, windX = 1, air, amount = 0.6, seed = 1, id = 'db'}) => {
  const W = v.W ?? 1080, H = v.H ?? 1920, col = air.tint, k = clamp(amount) * clamp(U / 6);
  if (k <= 0.02) return null;
  return <g>
    <defs><linearGradient id={`${id}g`} x1="0" y1={v.horizon - 90} x2="0" y2={v.horizon + 260} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor={col} stopOpacity={0} /><stop offset="0.3" stopColor={col} stopOpacity={0.6 * k} /><stop offset="1" stopColor={col} stopOpacity={0} /></linearGradient>
      <filter id={`${id}b`} x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="22 5" /></filter></defs>
    <rect x={0} y={v.horizon - 90} width={W} height={350} fill={`url(#${id}g)`} />
    <g filter={`url(#${id}b)`}>{Array.from({length: 9}).map((_, i) => { const y = v.horizon + 20 + Math.pow(h1(seed, i), 1.5) * (H - v.horizon) * 0.7, sp = U * 14 * (0.4 + (y - v.horizon) / 500), wv = 260 + 500 * h1(seed, 10 + i), x = ((h1(seed, 20 + i) * (W + 900) + sp * windX * t) % (W + 900) + (W + 900)) % (W + 900) - 450;
      return <ellipse key={i} cx={x} cy={y} rx={wv} ry={6 + 16 * h1(seed, 30 + i)} fill={col} opacity={0.34 * k} />; })}</g>
  </g>;
};

/** A small whirl of dust at a spot on the ground (px, with px per metre there): 10-40 m tall, leaning, crossing slowly. */
export const DustDevil: React.FC<{x: number; y: number; k: number; t: number; height?: number; air: Air; dist?: number; seed?: number; id?: string}> = ({x, y, k, t, height = 22, air, dist = 400, seed = 1, id = 'dd'}) => {
  const hp = height * k, K = Math.max(0.45, airK(dist, air.V)), col = mixHex('#9A7B52', air.tint, 0.25), n = 14;
  return <g opacity={0.9 * K}><defs><filter id={`${id}b`} x="-80%" y="-10%" width="260%" height="120%"><feGaussianBlur stdDeviation={Math.max(1, hp * 0.02)} /></filter></defs>
    <g filter={`url(#${id}b)`}>{Array.from({length: n}).map((_, i) => { const u = i / (n - 1), wob = Math.sin(t * 2.4 + u * 5 + seed) * hp * 0.05 * u + Math.sin(t * 0.5 + seed) * hp * 0.12 * u, rw = hp * (0.035 + 0.11 * Math.pow(u, 1.6)) * (1 + 0.2 * Math.sin(t * 6 + i));
      return <ellipse key={i} cx={x + wob} cy={y - hp * u} rx={rw} ry={Math.max(1, hp / n * 0.7)} fill={col} opacity={0.7 - 0.4 * u} />; })}
      <ellipse cx={x} cy={y} rx={hp * 0.16} ry={Math.max(1.5, hp * 0.025)} fill={col} opacity={0.6} /></g></g>;
};

/** The shimmering strip under the horizon on a hot afternoon: the sky's colour lying on the far ground, its edge
    trembling. Only when the ground is hot (sun over about 35°) and the view is long and flat. */
export const Mirage: React.FC<{view: LandView; t: number; colours: SkyColours & {horizonMid?: string}; sunHeight: number; strength?: number; x?: [number, number]; id?: string}> = ({view: v, t, colours: C, sunHeight, strength = 1, x, id = 'mi'}) => {
  const W = v.W ?? 1080, k = clamp((sunHeight - 30) / 20) * strength; if (k <= 0.02) return null;
  const [x0, x1] = x ?? [0, W], y0 = v.horizon + 2, n = 40, top: string[] = [], bot: string[] = [];
  for (let i = 0; i <= n; i++) { const xx = x0 + (i / n) * (x1 - x0), edge = Math.sin((i / n) * Math.PI); top.push(`${xx.toFixed(1)} ${(y0 + Math.sin(i * 1.7 + t * 5) * 0.8).toFixed(1)}`); bot.push(`${xx.toFixed(1)} ${(y0 + (5 + 6 * edge) * (1 + 0.25 * Math.sin(i * 0.9 - t * 3.1)) ).toFixed(1)}`); }
  return <g><defs><filter id={`${id}b`}><feGaussianBlur stdDeviation="3 0.6" /></filter></defs><path d={`M ${top.join(' L ')} L ${bot.reverse().join(' L ')} Z`} fill={mixHex(C.horizonMid ?? C.hzFar, '#FFFFFF', 0.25)} opacity={0.7 * k} filter={`url(#${id}b)`} /></g>;
};

/** Mist lying on a lake at dawn: soft level bands just above the water, thicker far off, drifting very slowly. */
export const LakeMist: React.FC<{view: LandView; t: number; camAbove?: number; colours: SkyColours; amount?: number; seed?: number; id?: string}> = ({view: v, t, camAbove = 1.7, colours: C, amount = 0.7, seed = 1, id = 'lm'}) => {
  const W = v.W ?? 1080, col = mixHex('#F1F3F2', C.hzSun, 0.3);
  return <g><defs><filter id={`${id}b`} x="-20%" y="-300%" width="140%" height="700%"><feGaussianBlur stdDeviation="30 7" /></filter></defs>
    <g filter={`url(#${id}b)`}>{Array.from({length: 10}).map((_, i) => { const Z = 40 * Math.pow(1.9, i * 0.9 + h1(seed, i)), y = v.horizon + (v.f * (camAbove - 1.2)) / Z - (v.f * 1.5) / Z * 0.5, wv = 300 + 600 * h1(seed, 10 + i), x = ((h1(seed, 20 + i) * (W + 800) + t * 6 * (v.f / Z) * 0.3) % (W + 800)) - 400;
      return <ellipse key={i} cx={x} cy={y} rx={wv} ry={Math.max(4, Math.min(40, (v.f * 1.6) / Z))} fill={col} opacity={clamp(amount) * (0.32 + 0.3 * clamp(Z / 2000))} />; })}
      <rect x={0} y={v.horizon - 14} width={W} height={30} fill={col} opacity={0.55 * clamp(amount)} /></g></g>;
};
