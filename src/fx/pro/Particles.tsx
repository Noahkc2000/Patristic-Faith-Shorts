/* PRO VFX — PARTICLES (2026-12-16). Opt-in, inside a scene <svg viewBox="0 0 1080 1920">. Research: skill references §2.
   The pro rule for every particle system (compositing practice, bokeh-dust backgrounds, Disney multiplane): THREE DEPTH LAYERS —
     far  = many, tiny, SHARP, slow, twinkle most
     mid  = some, small, slightly soft, the "real" layer
     near = FEW, big, BLURRED (out of focus), fast, faint — they pass the lens and sell the depth
   plus motion that has a cause (heat rises and slows, snow tumbles and sways, dust wanders in air currents) and a life
   (born → peak → fade). Never a uniform grid of identical dots moving at one speed.
   • <EmberField>  sparks/embers from a fire: buoyant rise that slows, turbulence, cooling colour (white-gold → orange → red),
                   motion-blurred streaks at speed, flicker; a few near bokeh embers
   • <SnowFall>    3-layer snow with sway, tumble and wind gusts
   • <GraceMotes>  a few slow golden motes drifting UP inside a light shaft or around a holy scene — "holy light" that is NOT a
                   halo (never a ring around a head; keep the motes spread through the whole beam / scene)
   • <BokehField>  out-of-focus light discs in the near foreground (lamps, candles, city windows, fire) */
import React from 'react';
import {clamp01, fxId, heatColor, rnd, smoothstep, vnoise, vnoise2} from './core';

const W = 1080, H = 1920;

/* ────────────────────────────────────────── EMBERS ────────────────────────────────────────── */
export type EmberFieldProps = {
  t: number;
  /** the fire line the embers come from: x from–to at height y */
  x0?: number; x1?: number; y?: number;
  /** how high they climb before dying (px) */
  height?: number;
  /** embers per layer (mid layer); far = ×1.6, near = ×0.15 */
  count?: number;
  /** sideways drift (px/s, + = right) */
  wind?: number;
  /** overall opacity */
  o?: number;
  /** draw the near, blurred bokeh embers (they pass in front of everything — put this group LAST) */
  near?: boolean;
  seed?: string;
};
export const EmberField: React.FC<EmberFieldProps> = ({t, x0 = 120, x1 = 960, y = 1880, height = 1500, count = 26, wind = 18, o = 1, near = true, seed = 'emb'}) => {
  const id = fxId('emb', seed);
  const layers: {k: string; n: number; size: number; speed: number; alpha: number; blur?: boolean}[] = [
    {k: 'far', n: Math.round(count * 1.6), size: 0.6, speed: 0.6, alpha: 0.55},
    {k: 'mid', n: count, size: 1, speed: 1, alpha: 0.9},
    ...(near ? [{k: 'near', n: Math.max(2, Math.round(count * 0.15)), size: 3.2, speed: 1.7, alpha: 0.45, blur: true}] : []),
  ];
  // position of ember i at age a (s): buoyant rise that slows as it cools, curling in turbulence, carried by the wind
  const pos = (L: typeof layers[number], i: number, a: number): [number, number] => {
    const r = (q: string) => rnd(`${seed}${L.k}${i}${q}`);
    const v0 = (260 + r('v') * 260) * L.speed, tau = 1.1 + r('t') * 0.9;
    const rise = v0 * tau * (1 - Math.exp(-a / tau));
    const bx = x0 + r('x') * (x1 - x0);
    const curl = 70 * L.speed * vnoise2(a * 0.9 + r('c') * 40, i * 0.37, `${seed}${L.k}c`) * Math.min(1, a);
    return [bx + wind * a * L.speed + curl, y - rise * (height / 900)];
  };
  const out: React.ReactNode[] = [];
  for (const L of layers) {
    for (let i = 0; i < L.n; i++) {
      const r = (q: string) => rnd(`${seed}${L.k}${i}${q}`);
      const life = 1.6 + r('l') * 2.2;
      const a = ((t + r('p') * 50) % life + life) % life;
      const u = a / life;                                         // 0 born → 1 dead
      const [px, py] = pos(L, i, a);
      const [qx, qy] = pos(L, i, Math.max(0, a - 1 / 30));         // where it was one frame ago → motion streak
      const heat = clamp01(1 - u * 1.15 + 0.15 * r('h'));
      const flick = 0.65 + 0.35 * (0.5 + 0.5 * vnoise(t * 14 + i * 5.3, `${seed}f`));
      const alpha = L.alpha * o * flick * smoothstep(0, 0.08, u) * (1 - smoothstep(0.55, 1, u));
      if (alpha < 0.02) continue;
      const col = heatColor(heat);
      const rad = (1.2 + r('r') * 1.6) * L.size * (0.7 + 0.5 * heat);
      if (L.blur) {
        if (heat < 0.35) continue;                                 // a cooled near ember is a grey smudge: let it go out
        out.push(<circle key={`${L.k}${i}`} cx={px} cy={py} r={rad * 3.2} fill={col} opacity={alpha * 0.55} filter={`url(#${id}n)`} />);
      } else {
        // a streak as long as one frame of travel × shutter (motion blur), round caps; the head brighter
        const sx = qx + (px - qx) * 0.1, sy = qy + (py - qy) * 0.1;
        out.push(<line key={`${L.k}${i}`} x1={sx} y1={sy} x2={px} y2={py} stroke={col} strokeWidth={rad * 1.6} strokeLinecap="round" opacity={alpha} />);
        if (heat > 0.55) out.push(<circle key={`${L.k}${i}h`} cx={px} cy={py} r={rad * 2.6} fill={col} opacity={alpha * 0.25} />);
      }
    }
  }
  return (
    <g style={{mixBlendMode: 'screen', pointerEvents: 'none'}}>
      <defs><filter id={`${id}n`} x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation={5} /></filter></defs>
      {out}
    </g>
  );
};

/* ────────────────────────────────────────── SNOW ────────────────────────────────────────── */
export const SnowFall: React.FC<{t: number; amount?: number; wind?: number; gust?: number; o?: number; color?: string; near?: boolean; seed?: string; w?: number; h?: number}> =
  ({t, amount = 1, wind = 30, gust = 50, o = 1, color = '#F4F7FB', near = true, seed = 'snow', w = W, h = H}) => {
  const id = fxId('snow', seed);
  const layers = [
    {k: 'far', n: Math.round(110 * amount), r: [1.2, 2.2], v: 55, sway: 10, a: 0.65},
    {k: 'mid', n: Math.round(55 * amount), r: [2.6, 4.4], v: 105, sway: 22, a: 0.85},
    ...(near ? [{k: 'near', n: Math.max(3, Math.round(9 * amount)), r: [9, 15], v: 240, sway: 40, a: 0.5, blur: true}] : []),
  ] as {k: string; n: number; r: number[]; v: number; sway: number; a: number; blur?: boolean}[];
  // gusts: the whole field leans now and then (a travelling wind, not a constant slide)
  const g = gust * (0.5 + 0.5 * vnoise(t * 0.25, `${seed}g`));
  const out: React.ReactNode[] = [];
  for (const L of layers) {
    for (let i = 0; i < L.n; i++) {
      const r = (q: string) => rnd(`${seed}${L.k}${i}${q}`);
      const speed = L.v * (0.75 + r('v') * 0.5);
      const span = h + 80;
      const yy = ((r('y') * span + t * speed) % span) - 40;
      const drift = (wind + g) * t * (speed / L.v);
      const sway = L.sway * vnoise(t * 0.6 + r('s') * 30, `${seed}${L.k}s`);
      const xx = (((r('x') * (w + 200) + drift + sway) % (w + 200)) + (w + 200)) % (w + 200) - 100;
      const rad = L.r[0] + r('r') * (L.r[1] - L.r[0]);
      // flakes tumble: the mid layer flattens as it turns edge-on (reads as a flake, not a dot)
      const tumble = L.k === 'mid' ? 0.55 + 0.45 * Math.abs(Math.cos(t * (1 + r('t') * 2) + r('p') * 6)) : 1;
      const tw = L.k === 'far' ? 0.7 + 0.3 * Math.sin(t * 2 + i) : 1;
      out.push(<ellipse key={`${L.k}${i}`} cx={xx} cy={yy} rx={rad} ry={rad * tumble} fill={color} opacity={L.a * o * tw}
        filter={L.blur ? `url(#${id}n)` : undefined} />);
    }
  }
  return (
    <g style={{pointerEvents: 'none'}}>
      <defs><filter id={`${id}n`} x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation={4.5} /></filter></defs>
      {out}
    </g>
  );
};

/* ────────────────────────────────────────── GRACE MOTES ────────────────────────────────────────── */
/** Slow golden motes rising and turning in the light — for holy moments (Annunciation, Transfiguration-type light, the empty
 *  tomb's morning, prayer). Spread through a REGION (an ellipse or the beam of <GodRays>), never ringed round a head. */
export const GraceMotes: React.FC<{t: number; cx: number; cy: number; rx: number; ry: number; n?: number; color?: string; o?: number; k?: number; seed?: string}> =
  ({t, cx, cy, rx, ry, n = 22, color = '#FFE6A6', o = 0.9, k = 1, seed = 'grace'}) => {
  const id = fxId('grace', seed);
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const r = (q: string) => rnd(`${seed}${i}${q}`);
    const life = 5 + r('l') * 4;
    const a = ((t + r('p') * 40) % life) / life;
    // start low in the region, rise ~60 % of its height while wandering
    const ang = r('a') * Math.PI * 2, rad = Math.sqrt(r('d'));
    const x = cx + Math.cos(ang) * rad * rx + 40 * vnoise(t * 0.25 + i * 9, `${seed}x`);
    const y = cy + Math.sin(ang) * rad * ry * 0.6 + ry * 0.4 - a * ry * 1.2;
    const tw = 0.5 + 0.5 * Math.abs(Math.sin(t * (0.8 + r('w') * 1.4) + r('q') * 9));
    const alpha = o * k * tw * Math.sin(Math.PI * a);
    if (alpha < 0.02) continue;
    const s = 1.4 + r('s') * 2.4;
    out.push(<g key={i} opacity={alpha}>
      <circle cx={x} cy={y} r={s * 3.2} fill={color} opacity={0.22} filter={`url(#${id}b)`} />
      <circle cx={x} cy={y} r={s} fill="#FFFBEF" />
    </g>);
  }
  return (
    <g style={{mixBlendMode: 'screen', pointerEvents: 'none'}}>
      <defs><filter id={`${id}b`} x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation={3} /></filter></defs>
      {out}
    </g>
  );
};

/* ────────────────────────────────────────── BOKEH ────────────────────────────────────────── */
/** Out-of-focus near lights (a lens sees a point light it is not focused on as a soft disc with a slightly brighter rim).
 *  Put it in the FOREGROUND layer, sparsely (5–12 discs), mostly at the frame edges, never over a face. */
export const BokehField: React.FC<{t: number; n?: number; colors?: string[]; size?: [number, number]; o?: number; region?: [number, number, number, number]; drift?: number; seed?: string}> =
  ({t, n = 9, colors = ['#FFC46B', '#FFE0A0', '#FF9E4A'], size = [28, 70], o = 0.32, region = [0, 0, W, H], drift = 12, seed = 'bokeh'}) => {
  const id = fxId('bokeh', seed);
  const [rx0, ry0, rx1, ry1] = region;
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const r = (q: string) => rnd(`${seed}${i}${q}`);
    // bias toward the left/right edges so the middle (faces, action) stays clean
    const side = r('side') < 0.5 ? r('x') * 0.28 : 0.72 + r('x') * 0.28;
    const x = rx0 + side * (rx1 - rx0) + drift * vnoise(t * 0.2 + i * 4, `${seed}x`);
    const y = ry0 + r('y') * (ry1 - ry0) + drift * vnoise(t * 0.17 + i * 7, `${seed}y`);
    const s = size[0] + r('s') * (size[1] - size[0]);
    const col = colors[Math.floor(r('c') * colors.length)];
    const breathe = 0.8 + 0.2 * Math.sin(t * (0.6 + r('b')) + i);
    const ci = Math.max(0, colors.indexOf(col));
    out.push(<g key={i} opacity={o * breathe}>
      <circle cx={x} cy={y} r={s} fill={`url(#${id}g${ci})`} />
      <circle cx={x} cy={y} r={s * 0.94} fill="none" stroke={col} strokeOpacity={0.35} strokeWidth={s * 0.08} filter={`url(#${id}b)`} />
    </g>);
  }
  return (
    <g style={{mixBlendMode: 'screen', pointerEvents: 'none'}}>
      <defs>
        {colors.map((c, k) => (
          <radialGradient key={k} id={`${id}g${k}`}><stop offset="0" stopColor={c} stopOpacity={0.55} /><stop offset="0.8" stopColor={c} stopOpacity={0.45} /><stop offset="1" stopColor={c} stopOpacity={0.15} /></radialGradient>
        ))}
        <filter id={`${id}b`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={2} /></filter>
      </defs>
      {out}
    </g>
  );
};
