/* PRO VFX — ELEMENTS: smoke and fire (2026-12-16). Opt-in, inside a scene <svg>. Research: skill references §2 (Gilland,
   "Elemental Magic": effects are about the ENERGY driving them, not pretty shapes; Wolfwalkers/Arcane: hand-drawn FX read as
   crafted when they are shaped with volume and stepped on 12 fps).
   • <SmokeColumn>  a rising column (incense, a burning city, a sacrifice, a lamp being blown out): puffs are BORN small and
                    hot at the source, RISE FAST then slow as they cool (buoyancy decays), GROW, drift with the wind, curl in
                    turbulence, and fade. Each puff is shaded: lit side toward the light, shadow core — smoke with volume, not
                    grey blobs. Wispy edges from a turbulence displacement.
   • <Flame>        a stylised 2D fire (lamp, torch, campfire, the burning bush — "burning yet not consumed", Ex 3:2): tongues
                    that lick upward with travelling waves, outer red → orange → yellow-white core, tips that break off, drawn on
                    twos (12 fps) like hand-drawn effects animation, plus its light (a warm glow you can reuse on faces).
   Pair every fire with lampFlicker() on its light pool, and embers (<EmberField>) for anything bigger than a lamp. */
import React from 'react';
import {clamp01, easeOutCubic, fbm, fxId, mix, rnd, smoothstep, stepped, vnoise, vnoise2} from './core';
import {lampFlicker} from './Light';

/* ────────────────────────────────────────── SMOKE ────────────────────────────────────────── */
export type SmokeColumnProps = {
  t: number;
  x: number; y: number;
  /** how high the column climbs (px) */
  height?: number;
  /** width at the top (px) — smoke spreads as it rises */
  spread?: number;
  /** puffs alive at once (14–40) */
  density?: number;
  /** sideways drift at the top (px over the whole rise; + = right) */
  wind?: number;
  /** colours: the lit side, the shadow side */
  lit?: string; shade?: string;
  /** direction the light comes FROM (degrees, 0 right · 90 above · 180 left) */
  lightFrom?: number;
  o?: number;
  /** size of a puff at birth (px) */
  r0?: number;
  /** step the puff shapes on 12 fps (hand-drawn feel); false = smooth */
  onTwos?: boolean;
  seed?: string;
};
export const SmokeColumn: React.FC<SmokeColumnProps> = ({t, x, y, height = 900, spread = 360, density = 26, wind = 160, lit = '#D9D2C6', shade = '#5E5850',
  lightFrom = 135, o = 0.7, r0 = 26, onTwos = false, seed = 'smoke'}) => {
  const id = fxId('smoke', seed);
  const tt = onTwos ? stepped(t, 12) : t;
  const la = (lightFrom * Math.PI) / 180, lx = Math.cos(la), ly = -Math.sin(la);
  const puffs: {k: number; node: React.ReactNode}[] = [];
  for (let i = 0; i < density; i++) {
    const r = (q: string) => rnd(`${seed}${i}${q}`);
    const life = 4.5 + r('l') * 2.5;
    const age = ((tt + r('p') * life * 3) % life);
    const u = age / life;
    // buoyant rise: fast at first, slowing (1 − e^(−u·k)), so the column is dense and quick at the base, lazy at the top
    const rise = height * (1 - Math.exp(-u * 2.6)) / (1 - Math.exp(-2.6));
    const curl = vnoise2(u * 2.2 + r('c') * 30, i * 0.21, `${seed}c`) * spread * 0.45 * u;
    const lean = wind * Math.pow(u, 1.5);
    const px = x + (r('x') - 0.5) * r0 * 0.6 + curl + lean;
    const py = y - rise;
    const rad = r0 * (0.8 + r('s') * 0.5) + (spread * 0.42) * easeOutCubic(u);
    const alpha = o * smoothstep(0, 0.07, u) * (1 - smoothstep(0.45, 1, u)) * (0.75 + 0.25 * r('a'));
    if (alpha < 0.01) continue;
    // hot smoke near the source is lighter/warmer; cooling smoke goes to the shade colour
    const body = mix(lit, shade, 0.35 + 0.35 * u);
    puffs.push({k: py, node: (
      <g key={i} opacity={alpha}>
        <circle cx={px} cy={py} r={rad} fill={body} />
        {/* the lit cap: a smaller disc pushed toward the light — gives the puff a rounded, lit volume */}
        <circle cx={px + lx * rad * 0.28} cy={py + ly * rad * 0.28} r={rad * 0.72} fill={lit} opacity={0.55 * (1 - u * 0.6)} />
      </g>
    )});
  }
  // draw the highest (oldest) puffs first, the young ones over them
  puffs.sort((a, b) => a.k - b.k);
  return (
    <g style={{pointerEvents: 'none'}}>
      <defs>
        <filter id={`${id}f`} x="-40%" y="-40%" width="180%" height="180%">
          <feTurbulence type="fractalNoise" baseFrequency="0.009 0.016" numOctaves={3} seed={Math.floor(rnd(seed) * 999)} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={72} xChannelSelector="R" yChannelSelector="G" result="d" />
          <feGaussianBlur in="d" stdDeviation={7} />
        </filter>
      </defs>
      <g filter={`url(#${id}f)`}>{puffs.map((p) => p.node)}</g>
    </g>
  );
};

/* ────────────────────────────────────────── FLAME ────────────────────────────────────────── */
export type FlameProps = {
  t: number;
  /** base centre of the fire */
  x: number; y: number;
  /** size: width of the base and height of the tallest tongue (px) */
  w?: number; h?: number;
  /** tongues (1 = lamp/candle, 3–5 = torch/campfire, 6–9 = bonfire / bush) */
  tongues?: number;
  /** draw the warm light around it (glow) — set false if you place your own LightPool */
  glow?: boolean;
  /** 12 fps stepping like hand-drawn FX (default true); false for a calm lamp */
  onTwos?: boolean;
  /** colour set: classic fire, or the burning bush's brighter gold-white */
  palette?: 'fire' | 'holy';
  o?: number;
  seed?: string;
};
const PAL = {
  fire: {outer: '#C8361C', mid: '#F07A24', inner: '#FFC24A', core: '#FFF1C4', glow: '#FF9A3C'},
  holy: {outer: '#E0782A', mid: '#FFB43C', inner: '#FFE08A', core: '#FFFBEA', glow: '#FFD27A'},
};
/** one tongue outline: a teardrop whose edges carry a travelling wave (the flicker climbs the flame) and whose tip sways */
const tonguePath = (cx: number, by: number, w: number, h: number, t: number, seed: string, k: number) => {
  const N = 14, left: [number, number][] = [], right: [number, number][] = [];
  const sway = (0.35 * vnoise(t * 2.1, `${seed}sw`) + 0.15 * vnoise(t * 5.3, `${seed}sq`)) * w;
  for (let j = 0; j <= N; j++) {
    const v = j / N;                                   // 0 base → 1 tip
    const prof = Math.sin(Math.PI * Math.min(1, v * 1.08 + 0.02)) * (1 - v * 0.55);   // fat low, thin tip
    const halfW = (w / 2) * k * Math.max(0, prof) * (v < 0.12 ? 0.6 + v * 3.3 : 1);
    const wave = (0.16 * vnoise(v * 3 - t * 3.4, `${seed}wv`) + 0.08 * vnoise(v * 7 - t * 7.1, `${seed}wq`)) * w * v;
    const cx2 = cx + sway * v * v + wave;
    const yy = by - v * h * k;
    left.push([cx2 - halfW, yy]); right.push([cx2 + halfW, yy]);
  }
  const pts = [...left, ...right.reverse()];
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i - 1], q = pts[i];
    d += ` Q ${p[0].toFixed(1)} ${p[1].toFixed(1)} ${((p[0] + q[0]) / 2).toFixed(1)} ${((p[1] + q[1]) / 2).toFixed(1)}`;
  }
  return d + ' Z';
};
export const Flame: React.FC<FlameProps & {/** opt-in (2026-12-21): no white-hot ellipse at the base (for flames that stand in a row, where the bases read as eggs) and a chosen softness in px */ noBase?: boolean; soft?: number}> = ({t, x, y, w = 90, h = 220, tongues = 4, glow = true, onTwos = true, palette = 'fire', o = 1, seed = 'flame', noBase = false, soft}) => {
  const id = fxId('flame', seed);
  const P = PAL[palette];
  const tt = onTwos ? stepped(t, 12) : t;
  const f = lampFlicker(t, seed, 1.4);
  const layers: React.ReactNode[] = [];
  const tg = Array.from({length: tongues}, (_, i) => {
    const r = (q: string) => rnd(`${seed}${i}${q}`);
    const off = tongues === 1 ? 0 : ((i / (tongues - 1)) - 0.5) * w * 0.62 + (r('o') - 0.5) * w * 0.12;
    const centre = 1 - Math.abs(off) / (w * 0.5);                      // middle tongues are tallest
    const hh = h * (0.5 + 0.5 * centre) * (0.82 + 0.18 * (0.5 + 0.5 * fbm(tt * 2.3 + i * 4, `${seed}h${i}`, 2)));
    const ww = w * (tongues === 1 ? 1 : 0.5 + 0.2 * centre);
    return {off, hh, ww, s: `${seed}${i}`};
  });
  // breaking-off tips: small licks that detach above the tallest tongues and vanish within ~0.25 s
  const licks: React.ReactNode[] = [];
  if (tongues > 1) for (let i = 0; i < Math.ceil(tongues / 2); i++) {
    const per = 0.42 + rnd(`${seed}lp${i}`) * 0.3, a = ((tt + rnd(`${seed}lo${i}`) * per) % per) / per;
    if (a > 0.6) continue;
    const lx = x + (rnd(`${seed}lx${i}${Math.floor((tt + rnd(`${seed}lo${i}`) * per) / per)}`) - 0.5) * w * 0.5;
    const ly = y - h * (0.78 + a * 0.4);
    const s = (1 - a / 0.6) * w * 0.065;
    // a thin pointed flame-tip (tall, narrow), never a round blob
    licks.push(<path key={`l${i}`} d={`M ${lx - s} ${ly} Q ${lx - s * 0.3} ${ly - s * 2.4} ${lx + s * 0.15} ${ly - s * 4.6} Q ${lx + s * 0.6} ${ly - s * 2} ${lx + s} ${ly} Q ${lx} ${ly + s * 0.8} ${lx - s} ${ly} Z`} fill={P.mid} opacity={0.8 * (1 - a / 0.6)} />);
  }
  for (const [layer, col, k] of [['o', P.outer, 1], ['m', P.mid, 0.78], ['i', P.inner, 0.55], ['c', P.core, 0.3]] as const) {
    layers.push(<g key={layer}>{tg.map((g, i) => <path key={i} d={tonguePath(x + g.off * (k as number), y, g.ww, g.hh, tt + (k as number) * 0.07, g.s, k as number)} fill={col as string} />)}</g>);
  }
  return (
    <g style={{pointerEvents: 'none'}} opacity={o}>
      {glow && (
        <g style={{mixBlendMode: 'screen'}}>
          <defs><radialGradient id={`${id}g`}><stop offset="0" stopColor={P.glow} stopOpacity={0.55 * f} /><stop offset="0.4" stopColor={P.glow} stopOpacity={0.2 * f} /><stop offset="1" stopColor={P.glow} stopOpacity={0} /></radialGradient></defs>
          <ellipse cx={x} cy={y - h * 0.35} rx={w * 2.6 * f} ry={h * 1.25 * f} fill={`url(#${id}g)`} />
        </g>
      )}
      <defs><filter id={`${id}s`} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation={soft ?? Math.max(0.6, w * 0.012)} /></filter></defs>
      <g filter={`url(#${id}s)`}>{layers}{licks}</g>
      {/* hot base: where fuel meets flame the colour is whitest */}
      {!noBase && <ellipse cx={x} cy={y - h * 0.04} rx={w * 0.32} ry={h * 0.05} fill={P.core} opacity={0.6 * clamp01(f)} />}
    </g>
  );
};
