/* SHARED PIECES of "Why Santa comes at night" (nicholas): the stage every 3D shot stands on, the hours of the place,
   and the small things that are drawn as 2D art held in the 3D world (the bag of gold, the gift, coins, the wax tablet,
   the bride's veil on its peg, snow). Shots live in NicholasOpen.tsx / NicholasShotsA.tsx / NicholasShotsB.tsx.

   HOW A 3D SHOT IS BUILT (copy this):
     const cam = ...;                                            // frameExact / springMove / drift, a pure function of t
     const people: P3[] = [{id, pos: [x, 0, z], draw: (p) => <LampRig {...p} look={...} t={t} seed={n} shadow={false} autoPose={false} ... />}];
     return <NStage t={t} cam={cam} seed="n5" preset={LYCIA_NIGHT} light="moon" people={people} set={<Lane t={t} hour="night" />} />;
   The stage makes ONE light plan (the far light of the hour, plus every lamp given in `lamps`) and wraps every person in
   <Lit>: never give a figure `light` / `rim` / `formLight` by hand.
   2D people are painted OVER the 3D set. A thing a person stands BEHIND goes in `front` (a second 3D layer over the
   people) or is drawn as flat art in `over`. A person seen THROUGH an opening is wrapped in <ClipQuad>. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Over, Wrap} from '../joseph/JosephScenes';
import {Char3, Stylized3DEnvironment, V3} from '../engine/Stylized3DEnvironment';
import {PAINTED_PRESETS, PaintedPreset, PaintedSky, PaintedWorld, paintedRig} from '../engine/PaintedLight';
import {LampstandStyle} from '../engine/Lampstand';
import {CharacterStyleContext} from '../characters/Person';
import {pickPlan, type LightKind, type LightPlan} from '../engine/light/LightPlan';
import {at3, charKey3, lampPlans3, lightPlan3} from '../engine/light/LightPlan3';
import {Lit} from '../engine/light/LightKit';
import type {Cam3} from '../engine/camera/Lens';
import {projectPoint} from '../engine/camera/Lens';

export const INK = '#1B1611';
export const c01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const ease = (x: number) => { const k = c01(x); return k * k * k * (k * (k * 6 - 15) + 10); };
export const outExpo = (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * c01(x)));
export const outBack = (x: number, s = 1.6) => { const k = c01(x) - 1; return 1 + k * k * ((s + 1) * k + s); };
/** 0 -> 1 -> 0 between a and b, with soft ends of `d` seconds */
export const bump = (t: number, a: number, b: number, d = 0.08) => c01((t - a) / d) * (1 - c01((t - b) / d));
/** a damped swing that starts at t0: 1 at the start, ringing down (for things that hang) */
export const ring = (t: number, t0: number, hz = 1.6, damp = 2.2) => (t < t0 ? 0 : Math.exp(-(t - t0) * damp) * Math.cos((t - t0) * hz * Math.PI * 2));
export const mixCam = (a: Cam3, b: Cam3, k: number): Cam3 => ({
  pos: [0, 1, 2].map((i) => a.pos[i] + (b.pos[i] - a.pos[i]) * k) as V3,
  target: [0, 1, 2].map((i) => a.target[i] + (b.target[i] - a.target[i]) * k) as V3, fov: a.fov + (b.fov - a.fov) * k});
/** a slow drift on top of a camera (never a fully still frame): `k` 0..1 over the shot */
export const drift = (c: Cam3, k: number, d: V3 = [0.06, 0.02, -0.1]): Cam3 => ({...c, pos: [c.pos[0] + d[0] * k, c.pos[1] + d[1] * k, c.pos[2] + d[2] * k]});
/** where a world point is in the picture (px) and how many px a metre is there */
export const scr = (cam: Cam3, p: V3) => { const a = projectPoint(cam, p), b = projectPoint(cam, [p[0], p[1] + 1, p[2]]); return {x: a.x, y: a.y, ppm: Math.abs(a.y - b.y), depth: a.depth}; };
/** a closed svg path through world points, as the camera sees them */
export const worldPath = (cam: Cam3, pts: V3[]) => pts.map((p, i) => { const q = projectPoint(cam, p); return `${i ? 'L' : 'M'} ${q.x.toFixed(1)} ${q.y.toFixed(1)}`; }).join(' ') + ' Z';
/** the four corners of an upright opening in a wall that runs along x at depth z (x centre, sill, width, height) */
export const openingQuad = (o: {x: number; y: number; w: number; h: number}, z: number): V3[] =>
  [[o.x - o.w / 2, o.y, z], [o.x + o.w / 2, o.y, z], [o.x + o.w / 2, o.y + o.h, z], [o.x - o.w / 2, o.y + o.h, z]];
/** draw the children only INSIDE a world quad (a person seen through a window or a door) */
export const ClipQuad: React.FC<{id: string; cam: Cam3; quad: V3[]; children: React.ReactNode}> = ({id, cam, quad, children}) => (
  <g><defs><clipPath id={id}><path d={worldPath(cam, quad)} /></clipPath></defs><g clipPath={`url(#${id})`}>{children}</g></g>
);
const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/* ------------------------------------------------------------------------------------------------ the hours */
/** TONIGHT: a child's bedroom on Christmas Eve. The warm light is the tree (to the right of the camera); the window is night. */
export const BEDROOM: PaintedPreset = {...PAINTED_PRESETS.lamp, keyDir: [0.62, 0.5, 0.6], keyColor: '#FFC27A', keyI: 2.9, hemiSky: '#6E78A8', hemiGround: '#4A3424',
  shadowTint: [0.74, 0.72, 0.98], shadowVal: 0.5, fog: ['#3A3048', '#322C48', '#2A2A4C'], fogNear: 9, fogFar: 40, fogAmt: 0.5, sky: 'night', bg: '#232C58'};
/** LYCIA, a clear night with a high bright moon in front of the houses (so their fronts are lit and the lane can be read) */
export const LYCIA_NIGHT: PaintedPreset = {...PAINTED_PRESETS.night, keyDir: [0.34, 0.72, 0.6], keyI: 1.9, hemiSky: '#3E55A8', hemiGround: '#1C2038',
  litTint: [0.2, 0.33, 0.84], shadowVal: 0.5, fog: ['#222A4A', '#26305A', '#2A3766'], fogNear: 14, fogFar: 90, fogAmt: 0.8};
/** the same lane on a bright morning: a low warm sun from the left front, a clear blue sky */
export const LYCIA_MORNING: PaintedPreset = {...PAINTED_PRESETS.noon, keyDir: [-0.5, 0.56, 0.62], keyColor: '#FFF2DC', keyI: 4.3, clouds: 0.12,
  fog: ['#E8D8B8', '#D8E2EA', '#CFE2F2'], fogNear: 26, fogFar: 160};
/** grey first light, before the sun: no shadows, little colour */
export const LYCIA_DAWN: PaintedPreset = {...PAINTED_PRESETS.dawn, keyDir: [-0.5, 0.3, 0.6], keyI: 1.7, keyColor: '#C8D4F0', litTint: [0.84, 0.92, 1.12], hemiSky: '#8E9CC8', clouds: 0, fog: ['#A8A8B4', '#B4B8C4', '#C4C8D2'], fogNear: 16, fogFar: 110};
/** inside the low house by one weak lamp */
export const ROOM_LAMP: PaintedPreset = {...PAINTED_PRESETS.lamp, keyDir: [0.2, 0.5, 0.75], keyI: 2.1, hemiSky: '#4E4A5E', hemiGround: '#32241A', sky: 'night', bg: '#1C2244'};
/** inside the low house with the lamp out: only the moon through the small window */
export const ROOM_MOON: PaintedPreset = {...PAINTED_PRESETS.night, keyDir: [0.2, 0.6, 0.7], keyI: 2.4, hemiSky: '#5C74D0', hemiGround: '#2C3052',
  litTint: [0.36, 0.48, 0.94], shadowVal: 0.6, fog: ['#1C2038', '#1E2440', '#222A4C'], fogNear: 5, fogFar: 22, fogAmt: 0.6};
/** a room in Nicholas's house: good lamps, warm plaster */
export const NICK_ROOM: PaintedPreset = {...PAINTED_PRESETS.lamp, keyDir: [-0.45, 0.5, 0.7], keyI: 2.9, hemiSky: '#6A6478', hemiGround: '#4A3220'};

/* ------------------------------------------------------------------------------------------------ the stage */
export type P3 = {id: string; pos: V3; height?: number; shade?: boolean; noShadow?: boolean; /** drawn as it is: no light plan (a thing that is not a person) */ raw?: boolean;
  draw: (p: {x: number; y: number; scale: number}) => React.ReactNode};
type Grade = React.ComponentProps<typeof Wrap>['grade'];
export type Lamp3 = {kind: 'lamp' | 'candle' | 'torch' | 'fire' | 'window'; at: V3; n?: number; cd?: number};
export const NStage: React.FC<{t: number; cam: Cam3; preset: PaintedPreset; /** the kind of the far light of this hour */ light?: LightKind; /** lamps in the place (metres): they add to the far light */ lamps?: Lamp3[];
  /** only the lamps light the people (a closed room at night) */ lampsOnly?: boolean; seed: string; grade?: Grade; horizon?: number; plans?: LightPlan[]; dim?: number; close?: boolean;
  particles?: 'dust' | 'embers' | null; set: React.ReactNode; front?: React.ReactNode; people: P3[]; extras?: Char3[]; sky?: boolean;
  /** svg art UNDER the 3D set and over the sky (things seen through a window) */ under?: React.ReactNode;
  /** svg art over the people, inside the scene's grade */ over?: React.ReactNode; /** svg art over everything, after the grade and the vignette */ top?: React.ReactNode; children?: React.ReactNode}> =
({t, cam, preset, light = 'sun', lamps = [], lampsOnly, seed, grade = 'neutral', horizon = 900, plans, dim = 0.45, close, particles = null, set, front, people, extras = [], sky = true, under, over, top, children}) => {
  const PL = paintedRig(preset);
  const all = plans ?? [...(lampsOnly && lamps.length ? [] : [lightPlan3({cam, key: preset.keyDir, kind: light, t})]), ...(lamps.length ? lampPlans3({cam, lamps: lamps as never, t}) : [])];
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
          {sky && <Over><PaintedSky preset={preset} t={t} horizon={horizon} sunY={-520} /></Over>}
          {under && <Over>{under}</Over>}
          <Stylized3DEnvironment t={t} camera={cam as never} transparent light={PL.light}
            set={<PaintedWorld preset={preset} t={t}>{set}</PaintedWorld>} foreground={front ? <PaintedWorld preset={preset} t={t}>{front}</PaintedWorld> : undefined}
            characters={[...chars, ...extras]} />
          {over && <Over>{over}</Over>}
        </AbsoluteFill>
        {children}
      </Wrap>
      {top && <Over>{top}</Over>}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------------------------------------ small things, as flat art
   Every piece is drawn about its own origin and placed with x, y (px) and s (px per METRE at its place: take `scr(cam, p).ppm`),
   so a thing is always its true size next to the people. No dark lines inside; one shadow tone, one light tone. */

/** THE BAG OF GOLD: a leather purse two fists big (0.15 m), drawn shut with a thong. Origin: the middle of its base.
    `squash` 0..1 flattens it for the frames it lands; `rot` degrees. */
export const Purse: React.FC<{x: number; y: number; s: number; rot?: number; squash?: number; glint?: number}> = ({x, y, s, rot = 0, squash = 0, glint = 0}) => {
  const u = s * 0.15 / 100, sx = 1 + 0.22 * squash, sy = 1 - 0.26 * squash;
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${(u * sx).toFixed(4)} ${(u * sy).toFixed(4)})`}>
      {/* the gathered neck and its two ears of leather */}
      <path d="M -20 -82 C -34 -104, -24 -122, -6 -112 C 0 -124, 14 -122, 14 -108 C 30 -116, 36 -98, 22 -82 Z" fill="#7A5230" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      {/* the body: heavy at the bottom, slumped */}
      <path d="M -22 -84 C -58 -62, -66 -20, -52 -4 C -30 6, 30 6, 52 -4 C 66 -20, 58 -62, 22 -84 Z" fill="#8E6238" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M 6 -80 C 40 -60, 52 -24, 42 -6 C 52 -8, 60 -22, 54 -44 C 48 -64, 36 -76, 22 -84 Z" fill="#6A4626" opacity={0.75} />
      <path d="M -40 -40 C -42 -56, -32 -68, -22 -74" fill="none" stroke="#B88A56" strokeWidth={7} strokeLinecap="round" opacity={0.8} />
      {/* the thong, wound twice and knotted, its two ends hanging */}
      <path d="M -24 -84 Q 0 -74 24 -84" fill="none" stroke={INK} strokeWidth={11} strokeLinecap="round" />
      <path d="M -24 -84 Q 0 -74 24 -84" fill="none" stroke="#3A2616" strokeWidth={6} strokeLinecap="round" />
      <path d="M 14 -80 q 14 10 10 26 M 16 -80 q 2 14 -8 22" fill="none" stroke="#3A2616" strokeWidth={5} strokeLinecap="round" />
      {glint > 0 && <path d="M -34 -30 l 6 -16 l 6 16 l 16 6 l -16 6 l -6 16 l -6 -16 l -16 -6 Z" fill="#FFE9A8" opacity={glint} />}
    </g>
  );
};

/** ONE GOLD COIN (an aureus, 2 cm; drawn 3.4 cm so it reads). `tilt` 0 = face on .. 1 = edge on (it spins). */
export const Coin: React.FC<{x: number; y: number; s: number; tilt?: number; rot?: number}> = ({x, y, s, tilt = 0, rot = 0}) => {
  const r = s * 0.017, k = Math.max(0.12, Math.abs(Math.cos(tilt * Math.PI / 2)));
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)})`}>
      <ellipse rx={r} ry={r * k} fill="#F2C24A" stroke={INK} strokeWidth={Math.max(2, r * 0.22)} />
      <ellipse rx={r * 0.62} ry={r * 0.62 * k} fill="none" stroke="#B8862A" strokeWidth={Math.max(1.2, r * 0.12)} />
      <ellipse cx={-r * 0.3} cy={-r * 0.3 * k} rx={r * 0.22} ry={r * 0.14 * k} fill="#FFF2C0" opacity={0.9} />
    </g>
  );
};

/** SANTA'S GIFT: a box 0.26 m wide in deep green paper with a gold ribbon and a bow. Origin: the TOP of the bow (where the
    ribbon loop is held), so a fist holds it there and it hangs and swings from that point. */
export const Gift: React.FC<{x: number; y: number; s: number; rot?: number}> = ({x, y, s, rot = 0}) => {
  const u = s * 0.26 / 200;
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${u.toFixed(4)})`}>
      {/* the loop the fist holds, and the bow */}
      <path d="M 0 0 C -10 26, -8 44, 0 58 C 8 44, 10 26, 0 0 Z" fill="none" stroke={INK} strokeWidth={17} strokeLinejoin="round" />
      <path d="M 0 0 C -10 26, -8 44, 0 58 C 8 44, 10 26, 0 0 Z" fill="none" stroke="#E9B93A" strokeWidth={9} strokeLinejoin="round" />
      <rect x={-100} y={74} width={200} height={170} rx={10} fill="#2B4FA0" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      <path d="M 38 74 H 90 Q 100 74 100 84 V 234 Q 100 244 90 244 H 38 Z" fill="#1D3878" opacity={0.75} />
      <rect x={-17} y={74} width={34} height={170} fill="#E9B93A" /><rect x={-100} y={142} width={200} height={32} fill="#E9B93A" />
      <rect x={-17} y={74} width={12} height={170} fill="#FFE08A" opacity={0.7} /><rect x={-100} y={142} width={200} height={10} fill="#FFE08A" opacity={0.7} />
      <rect x={-100} y={74} width={200} height={170} rx={10} fill="none" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      <path d="M 0 66 C -34 30, -78 36, -66 62 C -58 80, -22 78, 0 66 Z M 0 66 C 34 30, 78 36, 66 62 C 58 80, 22 78, 0 66 Z" fill="#E9B93A" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <circle cx={0} cy={66} r={13} fill="#FFD766" stroke={INK} strokeWidth={8} />
      {[[-62, 104], [58, 112], [-48, 206], [66, 214], [-70, 160]].map(([a, b], i) => <path key={i} d={`M ${a} ${b - 9} l 3 6 l 6 3 l -6 3 l -3 6 l -3 -6 l -6 -3 l 6 -3 Z`} fill="#CFE0FF" opacity={0.8} />)}
    </g>
  );
};

/** A WAX TABLET (two wooden leaves tied with a cord, 0.15 by 0.12 m each, dark wax) with its bronze stylus, lying open on a
    table, seen from above and in front. Origin: the middle of the hinge. Nothing written on it can be read. */
export const WaxTablet: React.FC<{x: number; y: number; s: number; rot?: number}> = ({x, y, s, rot = 0}) => {
  const u = s * 0.15 / 150;
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${u.toFixed(4)})`}>
      {[-1, 1].map((sd) => (
        <g key={sd}>
          <path d={`M ${sd * 6} -52 L ${sd * 156} -44 L ${sd * 168} 44 L ${sd * 6} 52 Z`} fill="#B8884E" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <path d={`M ${sd * 22} -38 L ${sd * 142} -32 L ${sd * 152} 32 L ${sd * 22} 38 Z`} fill="#2E261E" />
          {[-20, -6, 8, 22].map((yy, i) => <path key={i} d={`M ${sd * 34} ${yy} q ${sd * 22} ${-3 + (i % 2) * 5} ${sd * 46} 0 t ${sd * (30 + (i * 7) % 20)} 0`} fill="none" stroke="#8A7A62" strokeWidth={3} strokeLinecap="round" opacity={0.8} />)}
        </g>
      ))}
      <path d="M 0 -52 V 52" stroke={INK} strokeWidth={8} /><path d="M -4 -30 h 8 M -4 30 h 8" stroke="#5A3A22" strokeWidth={9} strokeLinecap="round" />
      {/* the stylus lies across the right leaf */}
      <path d="M 60 60 L 196 22" stroke={INK} strokeWidth={13} strokeLinecap="round" /><path d="M 60 60 L 196 22" stroke="#C89A4A" strokeWidth={6} strokeLinecap="round" />
      <path d="M 186 18 l 16 2 l -8 12 Z" fill="#C89A4A" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    </g>
  );
};

/** A BRIDE'S VEIL folded over a wooden peg, with a wreath of dry leaves hung on the same peg (made ready, never used).
    Origin: the peg. `veil` false = only the bare peg (it has been worn). About 0.5 m wide, hangs 0.7 m. */
/** Pins the rig's hand detail level for the figures inside. The rig picks the level by the hand's size on screen, so a camera that pushes
    in carries a hand across the threshold (62 px) and the hand's drawing swaps in ONE frame: the motion check's "one-frame snap". */
export const HandDetail: React.FC<{level: 'full' | 'mid' | 'far'; children: React.ReactNode}> = ({level, children}) => {
  const ctx = React.useContext(CharacterStyleContext);
  return <CharacterStyleContext.Provider value={{...ctx, handDetail: level}}>{children}</CharacterStyleContext.Provider>;
};
/** A pair of sandals left on the floor, drawn FLAT on the floor through the shot's own camera (so they turn with a pan): a foot-shaped
    leather sole, a toe strap in a V, two side straps and a heel strap. `rot` 0 = toes away from us (toward -z). Three little boxes read
    as wooden blocks (double check, 2026-12-22). Not lit by the light plan: the colours are the lamp-lit room's own. */
export const FloorSandals: React.FC<{cam: Cam3; at: [number, number]; rot?: number; s?: number; gap?: number; sole?: string; strap?: string}> =
({cam, at, rot = 0, s = 1, gap = 0.125, sole = '#94663A', strap = '#4A2A14'}) => {
  const L = 0.25 * s, Wd = 0.094 * s;
  const one = (off: number, side: number, r: number, key: string) => {
    const c = Math.cos(r), sn = Math.sin(r);
    // u = along the foot (toe +), v = across it; the pair stands side by side across the base direction
    const P = (u: number, v: number) => scr(cam, [at[0] + off * Math.cos(rot) + u * sn + v * c, 0.012, at[1] + off * Math.sin(rot) - u * c + v * sn]);
    const pts = Array.from({length: 24}, (_, i) => {
      const a = (i / 24) * Math.PI * 2, u = (L / 2) * Math.cos(a);
      const w = (Wd / 2) * (1 + 0.24 * Math.cos(a)) * (Math.sin(a) * side > 0 ? 1.08 : 0.9);      // wider at the toes; the outer edge fuller than the inner
      return P(u, w * Math.sin(a));
    });
    const d = pts.map((q, i) => `${i ? 'L' : 'M'} ${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join(' ') + ' Z';
    const k = pts[0].ppm;
    const toe = P(L * 0.27, 0), sA = P(-L * 0.04, Wd * 0.5), sB = P(-L * 0.04, -Wd * 0.5), hA = P(-L * 0.3, Wd * 0.42), hB = P(-L * 0.3, -Wd * 0.42), hM = P(-L * 0.47, 0);
    const sw = Math.max(2.2, 0.021 * k);
    return (
      <g key={key}>
        <path d={d} transform={`translate(${(0.014 * k).toFixed(1)} ${(0.016 * k).toFixed(1)})`} fill="#000" opacity={0.3} />
        <path d={d} fill={sole} stroke="#2A1A10" strokeWidth={Math.max(1.8, 0.012 * k)} strokeLinejoin="round" />
        <path d={`M ${sA.x} ${sA.y} L ${toe.x} ${toe.y} L ${sB.x} ${sB.y}`} fill="none" stroke={strap} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M ${sA.x} ${sA.y} L ${hA.x} ${hA.y} Q ${hM.x} ${hM.y} ${hB.x} ${hB.y} L ${sB.x} ${sB.y}`} fill="none" stroke={strap} strokeWidth={sw * 0.85} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    );
  };
  return <g>{one(-gap / 2, -1, rot + 0.1, 'a')}{one(gap / 2, 1, rot - 0.16, 'b')}</g>;
};
export const VeilOnPeg: React.FC<{x: number; y: number; s: number; veil?: boolean; wreath?: boolean; sway?: number; /** squeeze the height (a wall seen from above is foreshortened) */ sy?: number}> = ({x, y, s, veil = true, wreath = true, sway = 0, sy = 1}) => {
  const u = s / 400;
  // CLOTH ON A HOOK (owner 2026-12-22: the room needed "more feel and realism"; the first drawing was a flat yellow board):
  // the veil is caught on the peg by its middle, gathered to a neck there, and falls in folds that fan out to a wavy hem.
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${u.toFixed(4)} ${(u * sy).toFixed(4)})`}>
      {veil && <g transform={`rotate(${sway.toFixed(2)})`}>
        <path d="M -16 2 C -30 40, -66 130, -84 262 C -62 252, -48 274, -26 264 C -8 254, 6 280, 26 268 C 44 256, 62 278, 90 262 C 76 140, 40 40, 22 0 C 10 -10, -8 -10, -16 2 Z" fill="#DDA23C" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        {/* the folds: shadow down the hollow of each, a light ridge beside it; the right side turns from the lamp */}
        <path d="M 22 0 C 40 40, 76 140, 90 262 C 76 272, 62 270, 52 262 C 50 170, 36 70, 12 8 Z" fill="#B27A22" opacity={0.6} />
        <path d="M -8 12 C -18 90, -44 190, -56 256 M 4 14 C 2 100, 0 190, -2 266" fill="none" stroke="#B27A22" strokeWidth={9} strokeLinecap="round" opacity={0.7} />
        <path d="M -2 14 C -8 96, -24 190, -32 258 M 12 14 C 18 100, 22 190, 22 262" fill="none" stroke="#F1C766" strokeWidth={6} strokeLinecap="round" opacity={0.75} />
        {/* a woven band near the hem, following its waves */}
        <path d="M -78 236 C -58 226, -46 248, -26 238 C -8 228, 6 254, 26 242 C 44 230, 60 252, 84 238" fill="none" stroke="#8E2F22" strokeWidth={6} strokeLinecap="round" opacity={0.75} />
      </g>}
      {/* the wooden peg it hangs on, over the gathered cloth */}
      <path d="M -8 2 L 30 -6" stroke={INK} strokeWidth={20} strokeLinecap="round" /><path d="M -8 2 L 30 -6" stroke="#6A4A2A" strokeWidth={11} strokeLinecap="round" />
      {wreath && <g transform="translate(6 74)">
        <ellipse rx={44} ry={48} fill="none" stroke={INK} strokeWidth={26} /><ellipse rx={44} ry={48} fill="none" stroke="#6E6C3E" strokeWidth={16} />
        {Array.from({length: 14}, (_, i) => { const a = (i / 14) * Math.PI * 2, cx = Math.cos(a) * 44, cy = Math.sin(a) * 48; return <ellipse key={i} cx={cx} cy={cy} rx={14} ry={6.5} transform={`rotate(${(a * 180 / Math.PI + 70).toFixed(0)} ${cx.toFixed(1)} ${cy.toFixed(1)})`} fill={i % 3 ? '#93905A' : '#B0A662'} />; })}
        {[0.6, 2.4, 4.3].map((a, i) => <circle key={i} cx={Math.cos(a) * 44} cy={Math.sin(a) * 48} r={5.5} fill="#E8DCC0" />)}
      </g>}
    </g>
  );
};

/** SANTA'S CAP, drawn in the rig's HEAD coordinates (give it to the rig as `faceExtras`, so it tilts and nods with the head):
    a white fur band that wraps the brow on a curve, a soft red crown that flops over to one side, a white bobble that hangs
    and swings (`swing` degrees: the bobble keeps moving after the head stops). The head's centre is (0, -545), its radius 125. */

/** falling snow, drawn in a box of the picture (clip it to the window it is seen through). Seeded: no Math.random. */
export const Snow: React.FC<{t: number; x0: number; y0: number; x1: number; y1: number; n?: number; size?: number; seed?: number}> = ({t, x0, y0, x1, y1, n = 46, size = 5, seed = 3}) => (
  <g>{Array.from({length: n}, (_, i) => {
    const a = hash(i * 3.1 + seed), b = hash(i * 7.7 + seed + 1), c = hash(i * 1.3 + seed + 2), sp = 46 + 70 * c, H = y1 - y0 + 40;
    const y = y0 - 20 + ((b * H + t * sp) % H), x = x0 + a * (x1 - x0) + Math.sin(t * (0.6 + c) + i) * (8 + 10 * c);
    return <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r={(size * (0.5 + 0.7 * c)).toFixed(1)} fill="#F4F7FF" opacity={0.55 + 0.4 * c} />;
  })}</g>
);

/** a soft warm (or cool) glow painted on the picture: lamp light on a wall, light spilling from a door. Not for heads. */
export const Glow2: React.FC<{id: string; x: number; y: number; rx: number; ry?: number; color?: string; o?: number}> = ({id, x, y, rx, ry = rx, color = '#FFB45E', o = 0.5}) => (
  <g style={{mixBlendMode: 'screen'}}>
    <defs><radialGradient id={id}><stop offset="0" stopColor={color} stopOpacity={o} /><stop offset="1" stopColor={color} stopOpacity={0} /></radialGradient></defs>
    <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={`url(#${id})`} />
  </g>
);
