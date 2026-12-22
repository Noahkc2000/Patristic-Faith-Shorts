/* SHARED PIECES of "The fire burned one thing" (furnace): the stage every 3D shot stands on, the FIRE (2D art held in
   the 3D world), the ROPES, the figure of light. Shots live in FurnaceOpen.tsx / FurnaceShotsA.tsx / FurnaceShotsB.tsx.

   HOW A 3D SHOT IS BUILT (copy this):
     const cam = ...;                                            // frameExact / springMove / drift, a pure function of t
     const people: P3[] = [{id, pos: [x, 0, z], draw: (p) => <LampRig {...p} look={...} t={t} seed={n} shadow={false} autoPose={false} ... />}];
     return <FStage t={t} cam={cam} seed="f5" people={people} fire={{heat: 0.4}} set={<Dura t={t} />}> <Label .../> </FStage>;
   The stage makes ONE light plan (the sun, plus the furnace's own fire light when `fire` is given) and wraps every person
   in <Lit>: never give a figure `light` / `rim` / `formLight` by hand.

   THE FIRE is never part of the 3D set. `fire` on the stage draws it INSIDE the furnace mouth, in the world, sorted in
   depth with the people: a person who stands in front of the mouth is in front of the fire; a person who has gone in
   (z < -0.15) is behind the front flames. `fire.burst` (0..1) throws the flames out of the mouth for a moment. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Over, Wrap} from '../joseph/JosephScenes';
import {Char3, Stylized3DEnvironment, V3} from '../engine/Stylized3DEnvironment';
import {PAINTED_PRESETS, PaintedPreset, PaintedSky, PaintedWorld, paintedRig} from '../engine/PaintedLight';
import {LampstandStyle} from '../engine/Lampstand';
import {pickPlan, type LightPlan} from '../engine/light/LightPlan';
import {at3, charKey3, lampPlans3, lightPlan3} from '../engine/light/LightPlan3';
import {Lit} from '../engine/light/LightKit';
import type {Cam3} from '../engine/camera/Lens';
import {projectPoint} from '../engine/camera/Lens';
import {Flame} from '../fx/pro/Elements';
import {Label} from '../engine/words/WordsKit';
import {T, wordsF} from './furnaceTimes';
import {MOUTH} from './FurnaceWorld';

export const INK = '#1B1611';
export const c01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const ease = (x: number) => { const k = c01(x); return k * k * k * (k * (k * 6 - 15) + 10); };
export const outExpo = (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * c01(x)));
export const bump = (t: number, a: number, b: number) => c01((t - a) / 0.08) * (1 - c01((t - b) / 0.08));
export const mixCam = (a: Cam3, b: Cam3, k: number): Cam3 => ({
  pos: [0, 1, 2].map((i) => a.pos[i] + (b.pos[i] - a.pos[i]) * k) as V3,
  target: [0, 1, 2].map((i) => a.target[i] + (b.target[i] - a.target[i]) * k) as V3, fov: a.fov + (b.fov - a.fov) * k});
/** a slow drift on top of a camera (never a fully still frame): `k` 0..1 over the shot */
export const drift = (c: Cam3, k: number, d: V3 = [0.06, 0.02, -0.1]): Cam3 => ({...c, pos: [c.pos[0] + d[0] * k, c.pos[1] + d[1] * k, c.pos[2] + d[2] * k]});
/** where a world point is in the picture (px) and how many px a metre is there */
export const scr = (cam: Cam3, p: V3) => { const a = projectPoint(cam, p), b = projectPoint(cam, [p[0], p[1] + 1, p[2]]); return {x: a.x, y: a.y, ppm: Math.abs(a.y - b.y), depth: a.depth}; };

/* ------------------------------------------------------------------------------------------------ the day on the plain */
/** late morning on the plain of Dura: a high sun from the front left, a clear pale-blue sky, warm dust haze far off */
export const DURA_DAY: PaintedPreset = {...PAINTED_PRESETS.noon, keyDir: [-0.5, 0.74, 0.45], clouds: 0, fog: ['#E6D2B0', '#DCD0BC', '#CFDDEA'], fogNear: 30, fogFar: 240};
/** the same place once the furnace is seven times hotter: the smoke has gone up over the sun (weather, not a filter) */
export const DURA_SMOKE: PaintedPreset = {...PAINTED_PRESETS.storm, keyDir: [-0.4, 0.7, 0.5], keyColor: '#E2B48A', keyI: 2.1, clouds: 0, fog: ['#8A6A58', '#7A625A', '#6E6468'], fogNear: 18, fogFar: 150, sky: 'storm', bg: '#6E6468'};
/** afterwards: the fire is dying, the sky clears to a cool late-afternoon blue */
export const DURA_AFTER: PaintedPreset = {...PAINTED_PRESETS.noon, keyDir: [0.55, 0.5, 0.5], keyColor: '#FFE9C8', keyI: 2.6, clouds: 0, fog: ['#B8CCD8', '#A8C2D6', '#9CBAD4'], fogNear: 26, fogFar: 200};

/* ------------------------------------------------------------------------------------------------ the fire */
/** the outline of the furnace mouth in the picture (a closed svg path), on the wall plane z */
export const mouthPath = (cam: Cam3, z = 0, grow = 0): string => {
  const M = MOUTH, h = M.half + grow, pts: V3[] = [[M.x - h, -0.05, z], [M.x - h, M.spring, z]];
  for (let i = 1; i < 12; i++) { const a = Math.PI - (i / 12) * Math.PI; pts.push([M.x + Math.cos(a) * h, M.spring + Math.sin(a) * h, z]); }
  pts.push([M.x + h, M.spring, z], [M.x + h, -0.05, z]);
  return pts.map((p, i) => { const q = projectPoint(cam, p); return `${i ? 'L' : 'M'} ${q.x.toFixed(1)} ${q.y.toFixed(1)}`; }).join(' ') + ' Z';
};
/** the mouth's box in the picture */
export const mouthBox = (cam: Cam3) => {
  const M = MOUTH, ps = [[M.x - M.half, 0, 0], [M.x + M.half, 0, 0], [M.x - M.half, M.h, 0], [M.x + M.half, M.h, 0], [M.x, M.h, 0]].map((p) => projectPoint(cam, p as V3));
  const xs = ps.map((p) => p.x), ys = ps.map((p) => p.y);
  return {x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys)};
};
export type FireOpts = {/** 0 an ordinary firing .. 1 seven times hotter (whiter, taller) */ heat?: number; /** 0..1: the flames are thrown OUT of the mouth for a moment */ burst?: number; /** 0..1: white-hot (the fire made seven times hotter): paler and more gold than an ordinary firing */ white?: number;
  /** 0..1 how much of the fire is drawn (1) */ o?: number; /** draw nothing in front of the wall (no flames licking out) */ noLick?: boolean; id?: string;
  /** how tall the flames just inside the mouth stand (1); lower it when people INSIDE must be seen */ frontK?: number; /** how strong the glow on the air in front is (1) */ glowK?: number};
/** The furnace's fire as three depth-sorted layers held in the world: deep inside the kiln, just inside the mouth, and the
    flames that lick out and up the wall. Add them to the stage with `fire={...}` (the stage calls this). */
export const mouthFire = (cam: Cam3, t: number, o: FireOpts = {}): Char3[] => {
  const {heat = 0.35, burst = 0, o: op = 1, noLick, id = 'mf', frontK = 1, glowK = 1, white = 0} = o;
  // WHITE-HOT (pass 2): the fire that was made seven times hotter is white-gold, not the orange of an ordinary firing: the place itself looks different
  const wf = white > 0.01 ? {filter: `hue-rotate(${(16 * white).toFixed(1)}deg) saturate(${(1 - 0.34 * white).toFixed(2)}) brightness(${(1 + 0.07 * white).toFixed(3)})`} : undefined;
  const B = mouthBox(cam), w = B.x1 - B.x0, h = B.y1 - B.y0, cx = (B.x0 + B.x1) / 2, pal = heat > 0.6 ? 'holy' : 'fire';
  const clip = <defs><clipPath id={`${id}c`}><path d={mouthPath(cam)} /></clipPath>
    <linearGradient id={`${id}g`} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor={heat > 0.6 ? '#FFFBEA' : '#FFF0B8'} /><stop offset="0.32" stopColor={heat > 0.6 ? '#FFE27A' : '#FFC044'} /><stop offset="0.7" stopColor={heat > 0.6 ? '#FFB43C' : '#F07A24'} /><stop offset="1" stopColor={heat > 0.6 ? '#F08A2A' : '#C8361C'} /></linearGradient></defs>;
  const back: Char3 = {id: `${id}Back`, pos: [MOUTH.x, 0, -2.4], noShadow: true, render: () => (
    <g opacity={op} style={wf}>{clip}
      <g clipPath={`url(#${id}c)`}>
        <rect x={B.x0 - 30} y={B.y0 - 30} width={w + 60} height={h + 60} fill={`url(#${id}g)`} />
        <Flame t={t} x={cx - w * 0.2} y={B.y1 + h * 0.06} w={w * 0.9} h={h * (0.92 + 0.3 * heat)} tongues={5} glow={false} palette={pal} seed={`${id}b1`} />
        <Flame t={t + 3.1} x={cx + w * 0.22} y={B.y1 + h * 0.08} w={w * 0.8} h={h * (0.8 + 0.3 * heat)} tongues={4} glow={false} palette={pal} seed={`${id}b2`} />
      </g>
    </g>)};
  const front: Char3 = {id: `${id}Front`, pos: [MOUTH.x, 0, -0.14], noShadow: true, render: () => (
    <g opacity={op} style={wf}>
      <g clipPath={`url(#${id}c)`}>
        <Flame t={t + 1.3} x={cx} y={B.y1 + h * 0.05} w={w * 1.25} h={h * (0.5 + 0.22 * heat + 0.5 * burst) * frontK} tongues={6} glow={false} palette={pal} o={0.94} seed={`${id}f1`} />
      </g>
    </g>)};
  if (noLick) return [back, front];
  const lick: Char3 = {id: `${id}Lick`, pos: [MOUTH.x, 0, 0.04], noShadow: true, render: () => (
    <g opacity={op} style={wf}>
      {/* the glow the fire throws on the air in front of the mouth */}
      <defs><radialGradient id={`${id}r`}><stop offset="0" stopColor="#FFB040" stopOpacity={(0.42 + 0.3 * burst) * glowK} /><stop offset="1" stopColor="#FF7A20" stopOpacity={0} /></radialGradient></defs>
      <ellipse cx={cx} cy={(B.y0 + B.y1) / 2} rx={w * (0.95 + 0.6 * burst)} ry={h * (0.72 + 0.3 * burst)} fill={`url(#${id}r)`} style={{mixBlendMode: 'screen'}} />
      {/* tongues that lick out over the sill and up the jambs (several small ones: a huge flame is drawn soft) */}
      {[-0.42, -0.14, 0.14, 0.42].map((u, i) => <Flame key={i} t={t + i * 2.3} x={cx + u * w} y={B.y1 + h * 0.03} w={w * 0.36} h={h * (0.3 + 0.16 * heat + 0.5 * burst) * (1 - Math.abs(u) * 0.5)} tongues={3} glow={false} noBase soft={2} palette={i % 2 ? pal : 'fire'} o={0.96} seed={`${id}l${i}`} />)}
    </g>)};
  return [back, front, lick];
};

/* ------------------------------------------------------------------------------------------------ the stage */
export type P3 = {id: string; pos: V3; height?: number; shade?: boolean; noShadow?: boolean; /** drawn as it is: no light plan (a thing that is not a person) */ raw?: boolean;
  draw: (p: {x: number; y: number; scale: number}) => React.ReactNode};
type Grade = React.ComponentProps<typeof Wrap>['grade'];
export const FStage: React.FC<{t: number; cam: Cam3; preset?: PaintedPreset; seed: string; grade?: Grade; horizon?: number; fire?: FireOpts | null; /** 0..1: how strongly the furnace lights the people near it */ fireLight?: number;
  plans?: LightPlan[]; dim?: number; close?: boolean; particles?: 'dust' | 'embers' | null; set: React.ReactNode; front?: React.ReactNode; people: P3[]; extras?: Char3[];
  /** svg art over the people, inside the scene's grade */ over?: React.ReactNode; /** svg art over everything, after the grade and the vignette (bright fire, light) */ top?: React.ReactNode; children?: React.ReactNode}> =
({t, cam, preset = DURA_DAY, seed, grade = 'neutral', horizon = 900, fire, fireLight = 0, plans, dim = 0.45, close, particles = 'dust', set, front, people, extras = [], over, top, children}) => {
  const PL = paintedRig(preset);
  const all = plans ?? [lightPlan3({cam, key: preset.keyDir, kind: 'sun', t}), ...(fireLight > 0 ? lampPlans3({cam, lamps: [{kind: 'fire', at: [MOUTH.x, 1.5, -0.4], flames: Math.max(1, Math.round(40 * fireLight))} as never], t}) : [])];
  const chars: Char3[] = people.map((q) => {
    if (q.raw) return {id: q.id, pos: q.pos, height: q.height, noShadow: true, render: q.draw};
    const at = at3(cam, q.pos, q.height ?? 1.75), plan = pickPlan(all, at);
    return {id: q.id, pos: q.pos, height: q.height, noShadow: q.noShadow, keyDir: charKey3(plan, q.pos, cam, preset.keyDir),
      render: (p) => <LampstandStyle close={close}><Lit plan={plan} at={at} shadow={false} shade={q.shade} dim={dim} edge={2}>{q.draw(p)}</Lit></LampstandStyle>};
  });
  return (
    <AbsoluteFill>
      <Wrap t={t} seed={seed} grade={grade} particles={particles}>
        <AbsoluteFill>
          {/* (pass 2) late morning: the sun is HIGH, out of the top of the picture. The sky's default put a sun disc on
              the horizon (behind Shadrach's ear in one shot, beside the king in another): the wrong hour, and never a
              bright disc beside a holy head. */}
          <Over><PaintedSky preset={preset} t={t} horizon={horizon} sunY={-520} /></Over>
          <Stylized3DEnvironment t={t} camera={cam as never} transparent light={PL.light}
            set={<PaintedWorld preset={preset} t={t}>{set}</PaintedWorld>} foreground={front ? <PaintedWorld preset={preset} t={t}>{front}</PaintedWorld> : undefined}
            characters={[...chars, ...(fire ? mouthFire(cam, t, fire) : []), ...extras]} />
          {over && <Over>{over}</Over>}
        </AbsoluteFill>
        {children}
      </Wrap>
      {top && <Over>{top}</Over>}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------------------------------------ the ropes */
export const ROPE = '#C9A86A', ROPE_D = '#8E6E3A';
/** how the three stand when tied: arms straight down, pinned to the sides */
export const TIED_HANDS = {hands: {l: [-98, -214] as [number, number], r: [98, -214] as [number, number]}, handShape: {l: 'fist', r: 'fist'} as never};
/** Rope wound round the chest and both arms, drawn in the RIG's own units with (0, 0) at the feet: put it in the same
    group as the figure: <g><LampRig {...p} /><g transform={`translate(${p.x} ${p.y}) scale(${p.scale})`}><Ropes /></g></g>.
    `burn` 0 = whole; 0..0.45 it glows and chars; 0.45..0.8 the coils part one by one; by 1 it has fallen away. */
export const ROPE_Y = [-408, -381, -354, -327];
export const Ropes: React.FC<{burn?: number; seed?: number; wide?: number; /** how many coils are on (from the top): 4 */ n?: number; knot?: boolean}> = ({burn = 0, seed = 1, wide = 1, n = 4, knot = true}) => {
  if (burn >= 1) return null;
  const coils = ROPE_Y.slice(0, n), half = 124 * wide;
  const glow = c01(burn / 0.4), char = c01((burn - 0.15) / 0.3);
  const col = (c: string, d: string) => (char > 0 ? mixHex(c, d, char) : c);
  return (
    <g strokeLinecap="round" fill="none">
      {coils.map((y, i) => {
        const part = c01((burn - 0.45 - i * 0.07) / 0.12);            // this coil parts
        if (part >= 1) return null;
        const sag = 13 + (i % 2) * 5, tilt = (i % 2 ? 5 : -4) + ((seed * 7 + i * 3) % 5) - 2;
        const d = `M ${-half} ${y + tilt} Q 0 ${y + sag} ${half} ${y - tilt}`;
        const drop = part * part * 70, gap = part * 60;
        return (
          <g key={i} transform={`translate(0 ${drop})`} opacity={1 - part * 0.6}>
            <path d={d} stroke={INK} strokeWidth={21} strokeDasharray={part > 0 ? `${half - gap} ${gap * 2} ${half * 2}` : undefined} />
            <path d={d} stroke={col(ROPE, '#3A2618')} strokeWidth={14} strokeDasharray={part > 0 ? `${half - gap} ${gap * 2} ${half * 2}` : undefined} />
            {/* the twist of the strands */}
            {part === 0 && Array.from({length: 9}, (_, k) => { const u = (k + 0.5) / 9, x = -half + u * 2 * half, yy = y + tilt * (1 - 2 * u) + sag * 2 * u * (1 - u) * 1.0;
              return <path key={k} d={`M ${x - 5} ${yy + 6} l 9 -11`} stroke={col(ROPE_D, '#1E120A')} strokeWidth={3} />; })}
            {glow > 0 && <path d={d} stroke="#FFB43C" strokeWidth={8} opacity={0.75 * glow * (1 - part)} style={{mixBlendMode: 'screen'}} />}
          </g>
        );
      })}
      {/* the knot, in front, with two short ends */}
      {knot && burn < 0.5 && (
        <g transform="translate(14 -366)" opacity={1 - c01((burn - 0.38) / 0.12)}>
          <path d="M -4 6 q -16 26 -10 52 M 8 6 q 18 22 16 46" stroke={INK} strokeWidth={15} /><path d="M -4 6 q -16 26 -10 52 M 8 6 q 18 22 16 46" stroke={col(ROPE, '#3A2618')} strokeWidth={9} />
          <ellipse cx={2} cy={0} rx={19} ry={15} fill={col(ROPE, '#3A2618')} stroke={INK} strokeWidth={6} />
          <path d="M -10 -4 q 12 10 24 2" stroke={col(ROPE_D, '#1E120A')} strokeWidth={4} />
        </g>
      )}
    </g>
  );
};
const hexToRgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mixHex = (a: string, b: string, k: number) => { const A = hexToRgb(a), B = hexToRgb(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };

/** a tied man: the figure and its ropes as one group (so a fall turns both). `fall` = degrees turned about the feet. */
export const tiedGroup = (p: {x: number; y: number; scale: number}, rig: React.ReactNode, o: {fall?: number; burn?: number; seed?: number; ropes?: boolean; n?: number; knot?: boolean} = {}) => (
  <g transform={o.fall ? `rotate(${o.fall.toFixed(2)} ${p.x.toFixed(1)} ${p.y.toFixed(1)})` : undefined}>
    {rig}
    {o.ropes !== false && <g transform={`translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) scale(${p.scale.toFixed(4)})`}><Ropes burn={o.burn} seed={o.seed} n={o.n} knot={o.knot} /></g>}
  </g>
);

/** how far a bound man has tipped (degrees) `tau` seconds after the shove: a rigid body turning about its feet
    (theta'' = (3g / 2L) sin theta, linearised: it starts slowly and runs away). 4 degrees of lean and a 38 deg/s shove. */
export const toppleDeg = (tau: number, th0 = 4, w0 = 38) => { if (tau <= 0) return 0; const w = 2.86 * tau; return Math.min(112, th0 * Math.cosh(w) + (w0 / 2.86) * Math.sinh(w)); };

/* ------------------------------------------------------------------------------------------------ the fourth */
/** The fourth figure in the fire (Dan 3:25): light and an outline, never a face. Drawn in px: (x, y) = the feet, `h` = the
    height in px. Taller than a man. A reverent form: a long robe of light, a head of light, one hand a little lifted. */
export const LightFigure: React.FC<{x: number; y: number; h: number; t: number; o?: number; id?: string}> = ({x, y, h, t, o = 1, id = 'lf'}) => {
  const s = h / 760, br = 1 + 0.03 * Math.sin(t * 2.1);
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(4)})`} opacity={o}>
      <defs>
        <radialGradient id={`${id}a`}><stop offset="0" stopColor="#FFFFFF" stopOpacity={0.6} /><stop offset="0.45" stopColor="#FFF3C4" stopOpacity={0.3} /><stop offset="1" stopColor="#FFE9A0" stopOpacity={0} /></radialGradient>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#FFF6D6" /><stop offset="1" stopColor="#FFE9A8" stopOpacity={0.75} /></linearGradient>
      </defs>
      {/* a broad bloom behind the WHOLE figure (never a ring round the head) */}
      <ellipse cx={0} cy={-390} rx={330 * br} ry={520 * br} fill={`url(#${id}a)`} style={{mixBlendMode: 'screen'}} />
      {/* the robe and shoulders, the head, the lifted hand: soft-edged light with a thin warm outline */}
      <g style={{filter: 'blur(1.4px)'}}>
        <path d="M -128 0 Q -150 -250 -104 -468 Q -96 -540 -40 -556 L 40 -556 Q 96 -540 104 -468 Q 150 -250 128 0 Z" fill={`url(#${id}b)`} stroke="#D9962A" strokeWidth={7} />
        <ellipse cx={0} cy={-650} rx={92} ry={104} fill="#FFFFFF" stroke="#D9962A" strokeWidth={7} />
        <path d="M 96 -452 Q 170 -470 196 -548 Q 206 -572 190 -580 Q 172 -584 160 -556 Q 138 -502 88 -500 Z" fill="#FFFDF2" stroke="#D9962A" strokeWidth={6} />
        <path d="M -40 -420 Q -10 -250 -30 -20 M 36 -420 Q 20 -240 48 -20" stroke="#EDC670" strokeWidth={5} fill="none" opacity={0.8} />
      </g>
    </g>
  );
};

/* ------------------------------------------------------------------------------------------------ small shared helpers */
/** mouth shapes from the word times, for a QUOTED speaker only: open in the middle of each word, closed between words
    (never generic flapping). Give it to the speaker's rig as `viseme={visemeAt(t, from, to)}`; everyone else stays shut. */
export const visemeAt = (t: number, from: number, to: number) => {
  if (t < from || t > to) return 'X';
  const w = wordsF.find((q) => q.start <= t && t < q.end);
  if (!w) return 'X';
  const len = w.end - w.start, p = (t - w.start) / Math.max(0.05, len), opens = len > 0.42 ? 2 : 1, ph = (p * opens) % 1;
  return ph < 0.25 || ph > 0.75 ? 'B' : 'C';
};
/** a row of middle-sized crisp flames standing on the ground at depth z (one huge <Flame> is drawn soft). For a P3 `raw`. */
export const fireRow = (cam: Cam3, t: number, z: number, o: {n: number; spread: number; w: number; h: number; seed: string; sink?: number; tongues?: number; x?: number}) => {
  const B = scr(cam, [o.x ?? 0, 0, z]), m = B.ppm;
  return Array.from({length: o.n}, (_, i) => { const u = o.n === 1 ? 0 : i / (o.n - 1) - 0.5, c = 1 - Math.abs(u) * 0.9;
    return <Flame key={i} t={t + i * 1.7} x={B.x + u * o.spread * m} y={B.y + (o.sink ?? 0.12) * m} w={o.w * m} h={o.h * m * (0.6 + 0.4 * c)} tongues={o.tongues ?? 4} glow={false} noBase soft={2.2} palette={i % 2 ? 'fire' : 'holy'} seed={`${o.seed}${i}`} />; });
};
/** THE TALLY that runs through the ending: "DID IT BURN?" and one row per thing the narrator names. It sits top-left
    (x 72 to about 520, y 200 to 560): keep faces and the thing being shown out of that corner. `rows` = how many rows this
    shot may show (3 in the inserts; S12 adds the fourth). Every shot from "They came out" on draws the same tally. */
export const TALLY_ROWS: {text: string; at: number}[] = [{text: 'HAIR: NO', at: T.singed - 0.3}, {text: 'CLOTHES: NO', at: T.burned2 - 0.36}, {text: 'SMELL: NO', at: T.smell - 0.05}]   // each NO lands on the spoken "not" / "no";
const TALLY_ATS = [T.hair - 0.05, ...TALLY_ROWS.map((r) => r.at)];     // a series: an older row goes quiet once two newer have come
export const Tally: React.FC<{t: number; until?: number}> = ({t, until}) => (
  <>
    <Label text="DID IT BURN?" at={T.hair - 0.05} ats={TALLY_ATS} i={0} until={until} x={72} y={214} anchor="start" size={56} color="#FFD93B" t={t} />
    {TALLY_ROWS.map((r, i) => <Label key={i} text={r.text} at={r.at} ats={TALLY_ATS} i={i + 1} until={until} x={72} y={300 + i * 82} anchor="start" size={60} t={t} />)}
  </>
);
