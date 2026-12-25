/* "baptism", 19.95 to 35.00 s: beats B06, B07, B08 (docs/baptism/beats.md; animatic version 5, shots 10 to 16).

   B06 · 19.95 - 22.20 · no words · THE HERO MOMENT: 10 He goes down into the river under John's hand, 11 the hold under the water.
   B07 · 22.20 - 29.35 · THE TURN, one spectacle (lightReveal, its peak on "opens"): 12 the sky opens, 13 the dove, 14 "my beloved Son".
   B08 · 29.35 - 35.00 · 15 the new light on the line, 16 where we stand (frame 0's framing: it loops).

   Everything is in metres at the river of BaptismWorld (y = 0 is the water); 400 rig units = 1 m. Every time is a word time.
   No halo, ring or glow at a head: the light is one broad shaft from a tear in the cloud down onto the water around Him. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {HAND_SHAPES} from '../characters/HandModel';
import type {FaceParams} from '../characters/Person';
import {LampRig, LampstandStyle} from '../engine/Lampstand';
import {frameExact} from '../engine/camera/CameraStd';
import type {Cam3} from '../engine/camera/Lens';
import {Lit} from '../engine/light/LightKit';
import {lightPlan} from '../engine/light/LightPlan';
import {locoRig, planRoute, routeAt} from '../engine/motion/Locomotion';
import type {V3} from '../engine/Stylized3DEnvironment';
import {Label, VerseCard} from '../engine/words/WordsKit';
import {SpectaclePlan, spectacleAt, spectacleTimes} from '../fx/spectacle/SpectaclePlan';
import {NStage, P3, c01, ease, mix, mixCam, scr} from '../nicholas/NicholasArt';
import {Dove} from '../trinity/TrinitySets';
import {CHILD, CoinBag, JESUS_TUNIC, John as JohnRig, Soldier, TAXMAN, TaxMan, WOMAN_OLD} from './BaptismCast';
import {PP, RiverStage, WAIST, lids, on} from './BaptismOpen';
import {END as HANDOVER, CLOAK_AT, camWade, cloakOnTree} from './BaptismShotsA';
import {HOURS, JordanRiver, RiverHour, Stir, Tear, UnderRiver, Wade, groundH, tearPoint} from './BaptismWorld';
import {CUT, T, tlB, wordsB} from './baptismTimes';

export type ShotB = {from: number; C: React.FC<{t: number}>; name: string};
type Pt = [number, number];
type Rig = Partial<React.ComponentProps<typeof LampRig>>;

/* ------------------------------------------------------------------------------------------------ the cuts inside the beats */
const C10 = CUT.c6, C11 = 20.92, C12 = CUT.c7, C13 = T.voice - 0.06, C14 = T.this1 - 0.12, C15 = CUT.c8, C16 = CUT.c8b;
/** the one spectacle of the video: planned at script time, checked with checkSpectacle */
export const SPECTACLE_B: SpectaclePlan = {kind: 'lightReveal', at: T.opens, why: 'the heavens were opened (Matthew 3:16)', holy: true, flash: 0.22};
const SP = spectacleTimes(SPECTACLE_B);
/** seconds in which the captions stay away: while His face rises through the caption band, and while the verse card says the same words. BaptismVideo adds these to its QUIET list. */
export const QUIET_B: [number, number][] = [[CUT.c7, T.sky + 0.03], [T.this1 - 0.3, CUT.c8]];

/* ------------------------------------------------------------------------------------------------ helpers */
const holy = {holy: true, blinks: false, shadow: false, autoPose: false, darts: false, weight: false, feetHidden: true} as const;
const plain = {blinks: false, shadow: false, autoPose: false, darts: false} as const;
const HANG = {kind: 'relaxed', roll: 30} as const;
/** the x (metres) at which something at depth z stands at `px` on the screen */
const xAt = (cam: Cam3, px: number, z: number) => { let a = -1, b = 1; for (let i = 0; i < 6; i++) { const pa = scr(cam, [a, 0, z]).x, pb = scr(cam, [b, 0, z]).x; if (Math.abs(pb - pa) < 1e-6) break; const n = a + ((px - pa) * (b - a)) / (pb - pa); a = b; b = n; } return b; };
const ppOf = (cam: Cam3, p: V3): PP => { const q = scr(cam, p); return {x: q.x, y: q.y, scale: q.ppm / 400}; };
/** a face eased by hand toward other brows, lids and mouth (the acting engine's own cue dips the whole body first) */
const faceTo = (to: {bl?: number[]; br?: number[]; lid?: number[]; m?: number[]}, k: number) => (f: FaceParams): FaceParams => {
  const go = (a: number[], b?: number[]) => (b ? a.map((v, i) => mix(v, b[i] ?? v, k)) : a);
  return {...f, bl: go(f.bl, to.bl), br: go(f.br, to.br), lid: go(f.lid, to.lid), m: go(f.m, to.m)};
};
/** the eyes gently shut: the lids come down (a soft arc), they do not squeeze */
const shutEyes = (k: number) => (f: FaceParams): FaceParams => ({...f, lid: [Math.max(f.lid[0] ?? 0, 0.95 * k), mix(f.lid[1] ?? 0, 0, k), mix(f.lid[2] ?? 0, 0, k)]});
/** half the width (rig units) of a robed figure cut by the water `h` units above its feet: body, shoulders, head with hair, crown */
const CROWN = 765;
const bodyW = (h: number) => (h < 390 ? 116 : h < 450 ? mix(116, 160, (h - 390) / 60) : h < 610 ? 160 : h < CROWN ? 160 * Math.sqrt(Math.max(0, 1 - Math.pow((h - 610) / (CROWN - 610), 2))) : 0);
/** the blue cloak on the young tamarisk (helper A's drawing), only when that spot of the bank is inside this camera's frame */
const cloak = (cam: Cam3, t: number): P3[] => { const q = scr(cam, CLOAK_AT); return q.x > -140 && q.x < 1220 && q.ppm > 0 ? cloakOnTree(cam, t) : []; };
/** JOHN in the river. `part` lets another figure stand between his body and his arm. `lean` turns him about his waist. */
const John: React.FC<{id: string; t: number; p: PP; wl: number; hour: RiverHour; lean?: number; part?: 'all' | 'body' | 'arms'; rig: Rig}> = ({id, t, p, wl, hour, lean = 0, part = 'all', rig}) => {
  const r = {...p, t, seed: 33, ...holy, life: {blink: 0}, ...rig} as React.ComponentProps<typeof JohnRig>, tf = `rotate(${lean} ${p.x} ${wl})`;
  const arms = <JohnRig {...r} layer="arms" />;
  if (part === 'arms') return <g><defs><clipPath id={`${id}c`}><rect x={-3000} y={-4000} width={7000} height={4000 + wl + 6 * p.scale} /></clipPath></defs><g clipPath={`url(#${id}c)`}><g transform={tf}>{arms}</g></g></g>;
  return <Wade id={id} x={p.x} wl={wl} w={116 * p.scale} s={p.scale} t={t} hour={hour}><g transform={tf}><JohnRig {...r} {...(part === 'body' ? {layer: 'body' as const} : {})} /></g></Wade>;
};
/** JESUS in the river, the red tunic wet and darker */
const WET = {...JESUS_TUNIC, robe: '#74201E', robeShade: '#4E1414', sleeveColor: '#74201E'};
const Jesus: React.FC<{t: number; p: PP; rig: Rig}> = ({t, p, rig}) => <LampRig {...({...p, look: WET, t, seed: 61, ...holy, life: {blink: 0}, acting: [[-1, 'peaceful']], hands: {l: [-107, -220], r: [106, -217]}, trueHand: {l: HANG, r: HANG}, ...rig} as React.ComponentProps<typeof LampRig>)} />;
/** WATER RUNNING OFF HIM (rig units, over the figure): bright rills down the hair and the tunic, and drops from the hair, the beard
    and the hands. `k` 1 = just risen .. 0 = still. `floor` = the water line above the feet. */
const RUN_L = '#F1F2E4', RUN_D = '#8E9070';
const Streams: React.FC<{p: PP; t: number; k: number; floor?: number; hands?: [Pt, Pt]}> = ({p, t, k, floor = 168, hands = [[-107, -200], [106, -200]]}) => {
  const rill = (d: string, w: number, i: number) => <path key={d} d={d} fill="none" stroke={RUN_L} strokeWidth={w * (0.4 + 0.6 * k)} strokeLinecap="round" opacity={0.85 * c01(k * 1.6)} pathLength={100} strokeDasharray="26 14 12 48" strokeDashoffset={-((t * 190 + i * 31) % 100)} />;
  const from: Pt[] = [[-146, -452], [-124, -430], [144, -446], [122, -424], hands[0], hands[1]];
  return (
    <g transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${p.scale.toFixed(4)})`}>
      {['M -78 -728 C -122 -690, -140 -610, -142 -480', 'M -48 -744 C -98 -712, -120 -620, -124 -470', 'M 76 -730 C 120 -690, 138 -610, 142 -484', 'M 46 -746 C 98 -712, 120 -620, 122 -466', 'M -70 -372 C -78 -310, -76 -250, -82 -180', 'M 62 -376 C 72 -310, 66 -240, 76 -180'].map((d, i) => rill(d, i < 4 ? 9 : 7, i))}
      {from.map(([x, y], i) => { const per = mix(1.5, 0.36, k) * (1 + (i % 3) * 0.16), u = ((t + i * 0.37) % per) / per, a = u * per, d = 0.5 * 9.81 * 400 * a * a * 0.55, H = -floor - y; return d > H || u < 0.05 ? null : <path key={i} d={`M ${x} ${y + d - 17} C ${x + 3} ${y + d - 8}, ${x + 8} ${y + d - 3}, ${x + 8} ${y + d + 2} A 8 8 0 1 1 ${x - 8} ${y + d + 2} C ${x - 8} ${y + d - 3}, ${x - 3} ${y + d - 8}, ${x} ${y + d - 17} Z`} fill={RUN_L} stroke={RUN_D} strokeWidth={2.6} />; })}
    </g>
  );
};
/** THE LIGHT ARRIVES AS A THING: broad soft beams fan out of the opening in the cloud and stand on the water around Him, with a pool of
    broken gold where they land. Drawn BEHIND the people in the water (over the land and the line), so faces keep their contrast; a
    fainter pass in front. The beams are wide and uneven and come from the opening: never a ring, a disc or a glow at a head. */
const BEAMS: [number, number, number, number][] = [[-0.86, 0.13, 0.26, 0.75], [-0.5, 0.2, 0.34, 1], [-0.12, 0.12, 0.22, 0.7], [0.2, 0.22, 0.36, 1], [0.58, 0.12, 0.24, 0.65], [0.88, 0.14, 0.3, 0.85]];   // place, half width at the top, at the water, strength
const Beams: React.FC<{cam: Cam3; tear: Tear; to: V3; halfW: number; topW: number; topY?: number; k: number; t: number; id: string}> = ({cam, tear, to, halfW, topW, topY, k, t, id}) => {
  if (k <= 0.004) return null;
  const a = scr(cam, tearPoint(tear)), b = scr(cam, to), w = halfW * b.ppm, y0 = topY ?? a.y;
  return (
    <g style={{mixBlendMode: 'screen'}} opacity={k}>
      <defs><linearGradient id={`${id}g`} gradientUnits="userSpaceOnUse" x1={0} y1={y0} x2={0} y2={b.y + 30}><stop offset="0" stopColor="#FFF1C4" stopOpacity={0.35} /><stop offset="0.14" stopColor="#FFF5BC" stopOpacity={0.9} /><stop offset="0.7" stopColor="#FFEFA4" stopOpacity={0.6} /><stop offset="1" stopColor="#FFEB98" stopOpacity={0.4} /></linearGradient>
        <filter id={`${id}b`} x="-30%" y="-10%" width="160%" height="120%"><feGaussianBlur stdDeviation={11} /></filter></defs>
      <g filter={`url(#${id}b)`}>{BEAMS.map(([u, h0, h1, o], i) => { const sw = Math.sin(t * 0.8 + i * 1.9) * 10; return <path key={i} d={`M ${a.x + (u - h0 * 0.6) * topW} ${y0} L ${a.x + (u + h0 * 0.6) * topW} ${y0} L ${b.x + (u + h1 * 0.6) * w + sw} ${b.y + 14} L ${b.x + (u - h1 * 0.6) * w + sw} ${b.y + 14} Z`} fill={`url(#${id}g)`} opacity={o * (0.72 + 0.16 * Math.sin(t * 1.1 + i * 2.3))} />; })}</g>
    </g>
  );
};
/** the gold where the beams stand on the river: a flat pool, broken into dashes that ride the current */
const Gold: React.FC<{cam: Cam3; to: V3; halfW: number; near?: number; k: number; t: number; id: string}> = ({cam, to, halfW, near = 2.6, k, t, id}) => {
  if (k <= 0.004) return null;
  const b = scr(cam, to), dz = Math.sign(cam.pos[2] - to[2]) || 1, n = scr(cam, [to[0], 0, to[2] + dz * near]).y, f = scr(cam, [to[0], 0, to[2] - dz * halfW]).y, rx = halfW * b.ppm, up = Math.abs(b.y - Math.min(n, f)), dn = Math.abs(Math.max(n, f) - b.y);
  return (
    <g opacity={k} style={{mixBlendMode: 'screen'}}>
      <defs><radialGradient id={`${id}r`}><stop offset="0" stopColor="#FFF0A6" stopOpacity={0.95} /><stop offset="0.6" stopColor="#F4DF7C" stopOpacity={0.68} /><stop offset="1" stopColor="#FFEC94" stopOpacity={0} /></radialGradient></defs>
      <ellipse cx={b.x} cy={b.y + (dn - up) / 2} rx={rx * 1.15} ry={(up + dn) / 2} fill={`url(#${id}r)`} />
      {Array.from({length: 26}).map((_, i) => { const q = ((i * 0.7549 + t * 0.05) % 1) * 2 - 1, v = ((i * 0.5698 + 0.3) % 1) * 1.7 - 0.7, y = b.y + (v < 0 ? v * up : v * dn), x = b.x + q * rx * 0.92, L = (0.05 + 0.07 * ((i * 0.27) % 1)) * b.ppm * (1 + 0.6 * Math.max(0, v)), o = c01(1 - q * q) * (0.45 + 0.45 * Math.sin(t * 3.1 + i * 2.4)); return o < 0.03 ? null : <path key={i} d={`M ${x - L} ${y} Q ${x} ${y + 3} ${x + L} ${y}`} fill="none" stroke="#FFF6D2" strokeWidth={(0.009 + 0.008 * Math.max(0, v)) * b.ppm} strokeLinecap="round" opacity={o} />; })}
    </g>
  );
};
/** the light caught by His wet hair and wet shoulders (rig units, over the figure): short strokes on the locks, never along the crown */
const Sheen: React.FC<{p: PP; k: number}> = ({p, k}) => (k <= 0.01 ? null : <g transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${p.scale.toFixed(4)})`} fill="none" stroke="#FFF0C2" strokeLinecap="round" opacity={0.85 * k}>
  <path d="M -112 -650 C -128 -612, -134 -572, -135 -536 M 112 -650 C 126 -612, 132 -580, 133 -556" strokeWidth={9} /><path d="M -132 -512 C -134 -492, -134 -480, -132 -466 M 130 -530 C 132 -510, 132 -494, 130 -480" strokeWidth={6} />
  <path d="M -116 -366 C -114 -384, -106 -396, -92 -403 M 116 -366 C 114 -384, 106 -396, 92 -403" strokeWidth={8} /><path d="M -122 -346 L -126 -320 M 122 -346 L 128 -322" strokeWidth={5} /></g>);
/** rings that spread on the water from one spot after `t0`: broken, thin, fading (never a glowing ring: they lie flat on the river) */
const Rings: React.FC<{x: number; y: number; s: number; t: number; t0: number; col?: string; front?: boolean}> = ({x, y, s, t, t0, col = '#C2C4AC', front}) => (
  <g fill="none" stroke={col} strokeLinecap="round">{[0, 0.13, 0.3, 0.52].map((d, i) => { const a = t - t0 - d; if (a <= 0) return null; const r = (70 + 400 * Math.pow(a, 0.72)) * s, o = c01(a * 8) * Math.exp(-a * 1.5); return <g key={i} opacity={o * 0.8}><path d={`M ${x - r} ${y} A ${r} ${r * 0.17} 0 0 0 ${x + r * 0.62} ${y + r * 0.133}`} strokeWidth={(9 - i) * s} />{!front && <><path d={`M ${x + r * 0.86} ${y + r * 0.087} A ${r} ${r * 0.17} 0 0 0 ${x + r * 0.3} ${y - r * 0.162}`} strokeWidth={(6 - i) * s} opacity={0.7} /><path d={`M ${x - r * 0.1} ${y - r * 0.169} A ${r} ${r * 0.17} 0 0 0 ${x - r * 0.94} ${y - r * 0.058}`} strokeWidth={(5 - i * 0.6) * s} opacity={0.6} /></>}</g>; })}</g>
);

/* ================================================================================================ SHOT 10 · He goes down */
const J0: Pt = [HANDOVER.jesus[0], HANDOVER.jesus[2]], JB: Pt = [HANDOVER.john[0], HANDOVER.john[2]];
const cam10 = (t: number): Cam3 => { const at = (H: number): Cam3 => frameExact(0, [-0.2, 0, 0.06], H, 1424, -7, -5, 34, 532) as Cam3; return mixCam(camWade(C10), at(3.4), ease((t - C10) / 0.97)); };
/** how deep He has gone, metres: already on the way at the cut, slow in, slow out (a lowering, not a fall) */
const sink = (t: number) => mix(0, 1.56, ease((t - C10 - 0.02) / 0.96));
const Down: React.FC<{t: number}> = ({t}) => {
  const cam = cam10(t), hour = 'river' as const, d = sink(t), jp0 = ppOf(cam, [J0[0], WAIST, J0[1]]), wl = scr(cam, [J0[0], 0, J0[1]]).y, jp = {...jp0, y: jp0.y + d * 400 * jp0.scale};
  const bp0 = ppOf(cam, [JB[0], WAIST, JB[1]]), bl = scr(cam, [JB[0], 0, JB[1]]).y, h = 168 + d * 400, w = bodyW(h);
  // John goes down with Him: he bends at the waist and knees, and his right palm stays on the shoulder to the water
  const g = ease(d / 1.0), s0 = ease((t - C10) / 0.3), lean = mix(0, 17, g), dip = mix(0, 74, g), bp = {...bp0, y: bp0.y + dip * bp0.scale};
  const sh = {x: jp.x - 122 * jp.scale, y: Math.min(jp.y - 392 * jp.scale, wl - 10 * jp.scale)}, a = (-lean * Math.PI) / 180, vx = sh.x - bp.x, vy = sh.y - bl;
  const hand: Pt = [(vx * Math.cos(a) - vy * Math.sin(a)) / bp.scale, (vx * Math.sin(a) + vy * Math.cos(a) + bl - bp.y) / bp.scale];
  const jr: Rig = {acting: [[-1, 'solemn']], turn: mix(0.6, 0.42, g), pitch: mix(0.16, 0.5, g), tilt: mix(0, 6, g), aim: [mix(0.8, 0.7, g), mix(0.2, 0.75, g)], facePost: (f) => faceTo({bl: [-3, 4, -2], br: [-3, 4, -2], m: [11, -5, 0, 0]}, 0.8 * s0)(lids(0.16 * s0)(f)),
    hands: {l: [-104, -206], r: hand}, trueHand: {l: HANG, r: {plan: [[0, {...HAND_SHAPES.hug, grip: 1.5}]], palm: [90, -74]}}};
  const shut = ease((d - 0.32) / 0.34);
  const people: P3[] = [
    // the same two, where shot 9 left them
    {id: 'taxc', pos: on(0.7, -7.0), draw: (p) => <TaxMan {...p} t={t} seed={21} {...plain} life={{blink: 0}} acting={[[T.confessed, 'awe', 0.45]]} turn={-0.4} pitch={0.05} aim={[-0.6, 0.25]} />},
    {id: 'soldier', pos: on(-0.65, -4.4), draw: (p) => <Soldier {...p} t={t} seed={22} {...plain} life={{blink: 0}} acting={[[-1, 'sad', 0.6]]} turn={0.25} pitch={0.3} aim={[0.3, 0.55]} />},
    {id: 'johnBody', pos: [JB[0], WAIST, JB[1]], noShadow: true, draw: () => <John id="djb" t={t} p={bp} wl={bl} hour={hour} lean={lean} part="body" rig={jr} />},
    {id: 'jesus', pos: [J0[0], WAIST, J0[1]], noShadow: true, draw: () => (w <= 0 ? null : <Wade id="dj" x={jp.x} wl={wl} w={Math.max(8, mix(120, w * 0.62, s0)) * jp.scale} s={jp.scale} t={t} hour={hour}>
      <Jesus t={t} p={jp} rig={{look: JESUS_TUNIC, turn: mix(-0.2, -0.12, g), pitch: mix(0.24, 0.34, g), aim: [mix(-0.25, -0.1, g), 0.6], facePost: (f) => shutEyes(shut)(lids(0.04)(f)), hands: {l: [mix(-106, -118, s0), -222], r: [mix(106, 118, s0), -222]}}} /></Wade>)},
    {id: 'johnArm', pos: [J0[0], WAIST, J0[1] + 0.05], noShadow: true, draw: () => <John id="dja" t={t} p={bp} wl={bl + 4} hour={hour} lean={lean} part="arms" rig={jr} />},
    {id: 'rings', pos: [J0[0], 0, J0[1] + 0.08], raw: true, draw: () => <Rings x={jp.x} y={wl + 4} s={jp.scale} t={t} t0={C10 + 0.78} />},
  ];
  return <RiverStage t={t} cam={cam} seed="b10" hour={hour} people={[...cloak(cam, t), ...people]} stirs={[{x: JB[0], z: JB[1], k: 0.9}, {x: J0[0], z: J0[1], k: 1}]} />;
};

/* ================================================================================================ SHOT 11 · under the water: the hold */
const UNDER_VIEW = {f: 1883, horizon: 700, cx: 540, camH: 1.6, heading: 0};
const Under: React.FC<{t: number}> = ({t}) => {
  const u = t - C11, s = 1.74 + 0.045 * u, p: PP = {x: 536 + Math.sin(u * 1.1) * 8 - 8 * u, y: 1700 + 6 * u + Math.sin(u * 1.7 + 0.6) * 4, scale: s}, light = c01((t - SP.turn0) / (C12 - SP.turn0));
  const plan = lightPlan({view: UNDER_VIEW, from: {az: -12, height: 78, kind: 'overcast'}}), float = Math.sin(u * 1.3) * 4;
  return (
    <AbsoluteFill>
      <UnderRiver t={t} gold={0.35 * ease(light)}>
        <defs>
          <linearGradient id="ufm" gradientUnits="userSpaceOnUse" x1={0} y1={1190} x2={0} y2={1420}><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#fff" stopOpacity={0} /></linearGradient>
          <mask id="ufk" maskUnits="userSpaceOnUse" x={-200} y={-200} width={1500} height={2300}><rect x={-200} y={-200} width={1500} height={2300} fill="url(#ufm)" /></mask>
          {/* the river's own colour lies between us and Him: greener and darker, still His face */}
          <linearGradient id="udk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2C3322" stopOpacity={0} /><stop offset="0.42" stopColor="#2A3020" /><stop offset="1" stopColor="#1F2318" /></linearGradient>
          <filter id="uft" x="-10%" y="-10%" width="120%" height="120%"><feColorMatrix type="matrix" values="0.60 0.12 0.04 0 0.05  0.10 0.66 0.06 0 0.07  0.05 0.14 0.48 0 0.03  0 0 0 1 0" /></filter>
        </defs>
        {/* He stands waist-deep: we see Him from the chest up, and below that only the dim river (no bed, no legs) */}
        <rect x={-10} y={1020} width={1100} height={920} fill="url(#udk)" />
        <g mask="url(#ufk)"><g filter="url(#uft)"><LampstandStyle><Lit plan={plan} at={{X: 0, Z: 4}} shadow={false} edge={2}>
          <Jesus t={t} p={p} rig={{turn: -0.06, pitch: 0.1, tilt: 1.5, facePost: shutEyes(1), hands: {l: [-168, -336 + float], r: [162, -312 - float]}, trueHand: {l: {kind: 'palmUp'}, r: {kind: 'palmUp'}}}} />
        </Lit></LampstandStyle></g></g>
        {/* the last of His breath: a few small bubbles, slow, never a struggle */}
        {[[868, -0.4, 11], [896, 0.0, 7], [850, 0.45, 9]].map(([x, d, r], i) => { const a = u - d; return a < 0 ? null : <g key={i} opacity={0.75 * c01(a * 6)}><circle cx={x + Math.sin(a * 5 + i) * 7} cy={640 - a * 300} r={r} fill="#DDE2C2" fillOpacity={0.28} stroke="#E6EACF" strokeWidth={3} /><circle cx={x + Math.sin(a * 5 + i) * 7 - r * 0.3} cy={640 - a * 300 - r * 0.35} r={r * 0.25} fill="#F6F8E8" /></g>; })}
      </UnderRiver>
    </AbsoluteFill>
  );
};
/** the other choice for shot 11, built to compare: the closed surface, the rings, John's hand resting on the water */
export const UnderSurface: React.FC<{t: number}> = ({t}) => {
  const cam = mixCam(frameExact(0, [-0.12, 0, 0.1], 2.7, 1180, -7, 9, 34, 540) as Cam3, frameExact(0, [-0.12, 0, 0.1], 2.55, 1180, -7, 9, 34, 540) as Cam3, c01((t - C11) / 1.3)), hour = 'river' as const, bp0 = ppOf(cam, [JB[0], WAIST, JB[1]]), bl = scr(cam, [JB[0], 0, JB[1]]).y, bp = {...bp0, y: bp0.y + 74 * bp0.scale}, q = scr(cam, [J0[0], 0, J0[1]]);
  return <RiverStage t={t} cam={cam} seed="b11" hour={hour} stirs={[{x: JB[0], z: JB[1], k: 0.9}, {x: J0[0], z: J0[1], k: 0.8}]} people={[
    {id: 'john', pos: [JB[0], WAIST, JB[1]], noShadow: true, draw: () => <John id="usj" t={t} p={bp} wl={bl} hour={hour} lean={17} rig={{acting: [[-1, 'solemn', 0.9]], turn: 0.42, pitch: 0.5, tilt: 6, aim: [0.7, 0.8], facePost: lids(0.16), hands: {l: [-104, -206], r: [214, -262]}, trueHand: {l: HANG, r: {kind: 'rest', palm: [90, -60]}}}} />},
    {id: 'rings', pos: [J0[0], 0, J0[1] + 0.05], raw: true, draw: () => <Rings x={q.x} y={q.y} s={q.ppm / 400} t={t} t0={C10 + 0.7} />}]} />;
};

/* ================================================================================================ SHOTS 12 and 13 · the sky opens; the dove */
/** one rent in the cloud, up and to one side; it lies in the same place in the sky in both shots */
const TEAR_R: Omit<Tear, 'open'> = {az: -3.4, el: 18, len: 0.46, wid: 0.27, rot: -16};
/** a seam of light on "the sky", then it opens and is open ON "opens" */
const openAt = (t: number) => { const s = spectacleAt(SP, t); return Math.max(0.1 * ease((t - T.sky) / 0.3), s.k * s.k * 0.35, ease((t - (T.opens - 0.2)) / 0.24)); };
const shaftAt = (t: number) => 0.84 * ease((t - (T.opens - 0.18)) / 0.2) + 0.14 * spectacleAt(SP, t).glow;
const swell = (t: number) => 0.12 * ease((t - T.beloved) / 0.5);
const J12: Pt = [0.21, 0.12], B12: Pt = [-0.64, -0.75];
const cam12 = (t: number): Cam3 => { const at = (H: number, y: number): Cam3 => frameExact(0, [J12[0], 0, J12[1]], H, y, 0, -7.5, 36, 664) as Cam3; const k = ease((t - C12) / (T.opens - C12)); return mixCam(at(4.35, 1420), at(4.0, 1440), k * 0.92 + 0.08 * c01((t - C12) / (C13 - C12))); };
const rise = (t: number) => mix(1.5, 0, ease((t - C12 + 0.1) / 0.7)) - 0.03 * Math.sin(Math.PI * c01((t - C12 - 0.54) / 0.5));
/** John's awe: brows high and level (never drawn down), eyes wide, the lips just parted */
const AWE = {bl: [-6, -5, -6], br: [-6, -5, -6], lid: [0, 0, 0], m: [12, 2, 4, 0]};
/** His hands: at rest they hang curled, the back of the hand toward us and the thumb toward the body, never two alike; `k` 0..1 lifts the
    RIGHT forearm only (elbow at His side) and its palm turns up once the hand has left the side; the left keeps clear of John and of the frame edge */
const HandsUp = (k: number): Rig => ({hands: {l: [-107, -223], r: [mix(111, 168, k), mix(-208, -330, k)]}, trueHand: {l: HANG, r: k > 0.42 ? {kind: 'palmUp'} : {kind: 'relaxed', roll: 42}}});
const handsAt = (k: number): [Pt, Pt] => [[-107, -204], [mix(111, 168, k), mix(-190, -312, k)]];
/** the wide shot: they sink back to His sides under the voice */
const down14 = (t: number) => 1 - ease((t - C14 - 0.1) / 0.8);
const Opens: React.FC<{t: number}> = ({t}) => {
  const cam = cam12(t), hour = 'opening' as const, tear: Tear = {...TEAR_R, open: openAt(t)}, up = rise(t), k = shaftAt(t), wet = 1 - 0.75 * ease((t - C12 - 0.5) / 1.1);
  const jp0 = ppOf(cam, [J12[0], WAIST, J12[1]]), wl = scr(cam, [J12[0], 0, J12[1]]).y, jp = {...jp0, y: jp0.y + up * 400 * jp0.scale}, w = bodyW(168 + up * 400);
  // John sees it 0.2 s before the peak: brows up, eyes wide, and he draws back half a step; his wet hand comes to his chest
  const aw = ease((t - (T.opens - 0.44)) / 0.36), back = ease((t - (T.opens - 0.4)) / 0.6), bz = B12[1] - 0.22 * back, bp = ppOf(cam, [B12[0] - 0.05 * back, WAIST, bz]), bl = scr(cam, [B12[0], 0, bz]).y, hc = ease((t - T.opens - 0.02) / 0.5);
  // the quiet beat: the whole picture a touch darker, then the light comes and only the edges stay dark
  const hush = 0.24 * ease((t - C12) / 0.45) * (1 - ease((t - T.opens + 0.2) / 0.2)), edgeK = 0.24 * ease((t - T.opens + 0.1) / 0.3);
  const jr: Rig = {acting: [[-1, 'solemn', 0.8]], turn: mix(0.34, 0.5, aw), pitch: mix(0.12, -0.18, aw), tilt: mix(3, -11, aw), aim: [mix(0.6, 0.5, aw), mix(0.3, -0.95, aw)], facePost: faceTo(AWE, aw),
    hands: {l: [-108, -214], r: [mix(118, 22, hc), mix(-228, -318, hc)]}, trueHand: {l: HANG, r: hc > 0.35 ? {kind: 'rest', palm: [180, -74]} : HANG}};
  const people: P3[] = [
    // John is the only witness: no Gospel says the crowd saw or heard this
    {id: 'gold', pos: [J12[0], 0, bz - 0.06], raw: true, draw: () => <Gold cam={cam} to={[J12[0] - 0.05, 0, J12[1] + 0.1]} halfW={1.5} near={4.0} k={c01(k * 1.15)} t={t} id="g12" />},
    {id: 'beams', pos: [J12[0], 0, bz - 0.05], raw: true, draw: () => <Beams cam={cam} tear={tear} to={[J12[0] - 0.05, 0, J12[1] + 0.1]} halfW={1.3} topW={330} k={k} t={t} id="b12" />},
    // the flash of the opening lies on the land and the sky BEHIND them, never as a veil over their faces
    {id: 'flash', pos: [J12[0], 0, bz - 0.04], raw: true, draw: () => <rect x={-20} y={-20} width={1120} height={1960} fill="#FFF3D2" opacity={0.2 * Math.max(0, 1 - Math.abs(t - T.opens - 0.03) / 0.17)} />},
    {id: 'john', pos: [B12[0], WAIST, bz], noShadow: true, draw: () => <John id="oj" t={t} p={bp} wl={bl} hour={hour} lean={mix(3, -8, back)} rig={jr} />},
    {id: 'jesus', pos: [J12[0], WAIST, J12[1]], noShadow: true, draw: () => (w <= 0 ? null : <Wade id="os" x={jp.x} wl={wl} w={Math.max(8, w * (up > 0.2 ? 0.7 : 1)) * jp.scale} s={jp.scale} t={t} hour={hour}>
      <Jesus t={t} p={jp} rig={{turn: mix(0, -0.4, ease((t - T.sky) / 0.55)), pitch: mix(0.1, -0.5, ease((t - T.sky + 0.1) / 0.6)), tilt: mix(0, 6, ease((t - T.sky + 0.1) / 0.6)), aim: [-0.4, mix(0, -0.65, ease((t - T.sky) / 0.5))], facePost: shutEyes(1 - ease((t - T.sky - 0.05) / 0.3)), ...HandsUp(ease((t - T.but3 - 0.05) / 0.75))}} />
      <Streams p={jp} t={t} k={wet} floor={168 + up * 400} hands={handsAt(ease((t - T.but3 - 0.05) / 0.75))} /><Sheen p={jp} k={k} /></Wade>)},
    {id: 'rings', pos: [J12[0], 0, J12[1] + 0.06], raw: true, draw: () => <Rings x={jp.x} y={wl + 4} s={jp.scale} t={t} t0={C12 - 0.1} col="#EADFB4" front />},
  ];
  return <RiverStage t={t} cam={cam} seed="b12" hour={hour} lift={Math.min(1, k * 1.15)} people={[...cloak(cam, t), ...people]} tear={tear} pool={[J12[0] - 0.05, J12[1] + 0.25, 1.7, c01(k * 1.4)]} stirs={[{x: B12[0], z: bz, k: 0.8}, {x: J12[0], z: J12[1], k: 1}]}
    over={<><g opacity={0.1}><Beams cam={cam} tear={tear} to={[J12[0] - 0.05, 0, J12[1] + 0.1]} halfW={1.3} topW={330} k={k} t={t} id="f12" /></g>
      <defs><radialGradient id="e12" gradientUnits="userSpaceOnUse" cx={560} cy={1000} r={1150} gradientTransform="translate(560 1000) scale(0.72 1) translate(-560 -1000)"><stop offset="0.55" stopColor="#10110E" stopOpacity={0} /><stop offset="1" stopColor="#10110E" /></radialGradient></defs>
      <rect x={-20} y={-20} width={1120} height={1960} fill="#10110E" opacity={hush} /><rect x={-20} y={-20} width={1120} height={1960} fill="url(#e12)" opacity={edgeK} />
      <rect x={-20} y={-20} width={1120} height={1960} fill="#FFF3D2" opacity={0.05 * Math.max(0, 1 - Math.abs(t - T.opens - 0.03) / 0.17)} /></>} />;
};

/* the dove: down the shaft in a curve, beating, then wings spread and held, above and beside His shoulder, never on His head */
/** a dark line round the whole bird (about 4 px) and a cool shade on the under side of wings, breast and tail, so white reads on cloud */
const DoveInk: React.FC<{id: string; w?: number; children: React.ReactNode}> = ({id, w = 4, children}) => (
  <g><defs><filter id={id} x="-15%" y="-25%" width="130%" height="150%" colorInterpolationFilters="sRGB">
    <feComponentTransfer in="SourceAlpha" result="a"><feFuncA type="linear" slope={14} intercept={-12.4} /></feComponentTransfer>
    <feMorphology in="a" operator="dilate" radius={w} result="fat" /><feFlood floodColor="#2A241C" result="ink" /><feComposite in="ink" in2="fat" operator="in" result="line" />
    <feOffset in="a" dy={-9} dx={-3} result="up" /><feComposite in="a" in2="up" operator="out" result="low" /><feGaussianBlur in="low" stdDeviation={2} result="lowb" /><feFlood floodColor="#7C8794" floodOpacity={0.8} result="sh" /><feComposite in="sh" in2="lowb" operator="in" result="sh1" /><feComposite in="sh1" in2="a" operator="in" result="shade" />
    <feComposite in="SourceGraphic" in2="a" operator="in" result="bird" /><feMerge><feMergeNode in="line" /><feMergeNode in="bird" /><feMergeNode in="shade" /></feMerge>
  </filter></defs><g filter={`url(#${id})`}>{children}</g></g>
);
const cam13 = (t: number): Cam3 => { const at = (H: number): Cam3 => frameExact(0, [J12[0], 1.08, J12[1]], H, 905, -5, -6, 34, 336) as Cam3; return mixCam(at(3.12), at(2.96), (t - C13) / (C14 - C13)); };
const DoveShot: React.FC<{t: number}> = ({t}) => {
  const cam = cam13(t), hour = 'opening' as const, tear: Tear = {...TEAR_R, open: 1}, p = ppOf(cam, [J12[0], WAIST, J12[1]]), wl = scr(cam, [J12[0], 0, J12[1]]).y, u = c01((t - C13) / 0.98), e = 1 - Math.pow(1 - u, 2.2);
  const dx = mix(772, 796, e) + Math.sin(u * 3.1) * 14 * (1 - u), dy = mix(400, 700, e), ds = (0.58 * p.scale * 400) / 367;
  const people: P3[] = [
    // the cloud beside the opening is the dark one: the white bird comes down against it
    {id: 'cloud', pos: [J12[0], 0, -8], raw: true, draw: () => <g><defs><filter id="c13" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={60} /></filter></defs><path d="M 720 200 C 820 150, 1000 170, 1180 240 L 1180 820 C 1020 860, 820 850, 730 760 C 690 620, 690 330, 720 200 Z" fill="#5A86A6" opacity={0.6} filter="url(#c13)" /></g>},
    {id: 'gold', pos: [J12[0], 0, J12[1] - 0.3], raw: true, draw: () => <Gold cam={cam} to={[J12[0], 0, J12[1] + 0.1]} halfW={1.2} k={0.9} t={t} id="g13" />},
    {id: 'beams', pos: [J12[0], 0, J12[1] - 0.2], raw: true, draw: () => <Beams cam={cam} tear={tear} to={[J12[0] - 0.05, 0, J12[1] + 0.1]} halfW={1.0} topW={330} k={0.72} t={t} id="b13" />},
    {id: 'jesus', pos: [J12[0], WAIST, J12[1]], noShadow: true, draw: () => <Wade id="vj" x={p.x} wl={wl} w={116 * p.scale} s={p.scale} t={t} hour={hour}>
      <Jesus t={t} p={p} rig={{turn: 0.5, pitch: mix(-0.6, -0.4, e), aim: [0.6, mix(-0.75, -0.35, e)], tilt: mix(-5, -3, e), ...HandsUp(1)}} /><Streams p={p} t={t} k={0.22} hands={handsAt(1)} /><Sheen p={p} k={0.8} /></Wade>},
    {id: 'dove', pos: [J12[0], 0, J12[1] + 0.3], raw: true, draw: () => <DoveInk id="dv13"><Dove x={dx} y={dy} s={ds} t={t} rot={mix(14, -8, e) + Math.sin(t * 5) * 1.5} glide={ease((u - 0.72) / 0.28)} /></DoveInk>},
  ];
  return <RiverStage t={t} cam={cam} seed="b13" hour={hour} people={[...cloak(cam, t), ...people]} tear={tear} pool={[J12[0] + 0.2, J12[1] + 0.2, 1.8, 1]} stirs={[{x: J12[0], z: J12[1], k: 0.9}]} />;
};

/* ================================================================================================ SHOT 14 · "my beloved Son", from the bank */
const TEAR_B: Tear = {open: 1, az: 183, el: 9, len: 0.8, wid: 0.3, rot: 12};
const J14: Pt = [0.18, 0.3], B14: Pt = [-0.62, 0.55];
/** "with whom I am well pleased": a second, closer framing of the two in the river, past the woman and the child */
const CLOSER14 = T.withWhom - 0.09;
const cam14 = (t: number): Cam3 => { const at = (H: number, y: number, x: number): Cam3 => frameExact(0, [J14[0], 0, J14[1]], H, y, 180, 6, 27, x) as Cam3; if (t >= CLOSER14) return mixCam(at(3.9, 1690, 334), at(3.78, 1708, 328), (t - CLOSER14) / (C15 - CLOSER14)); return mixCam(at(5.9, 1370, 484), at(5.5, 1390, 457), (t - C14) / (CLOSER14 - C14)); };
const backP = (id: string, x: number, z: number, body: object, seed: number, t: number, rig: Rig): P3 => ({id, pos: on(x, z), shade: true, draw: (p) => <LampRig {...(body as {look: never})} {...p} t={t} seed={seed} {...plain} back pitch={-0.35} hands={{l: [-104, -222], r: [104, -220]}} trueHand={{l: HANG, r: HANG}} {...rig} />});
const Beloved: React.FC<{t: number}> = ({t}) => {
  const cam = cam14(t), hour = 'opening' as const, p = ppOf(cam, [J14[0], WAIST, J14[1]]), wl = scr(cam, [J14[0], 0, J14[1]]).y, bp = ppOf(cam, [B14[0], WAIST, B14[1]]), bl = scr(cam, [B14[0], 0, B14[1]]).y, near = ease((t - T.withWhom) / 1.1);
  const dv = {x: p.x + mix(196, 176, near) * p.scale + Math.sin(t * 0.9) * 4, y: p.y - mix(872, 812, near) * p.scale + Math.sin(t * 1.6) * 5}, lx = (px: number, z: number) => xAt(cam14(C14), px, z);
  const people: P3[] = [
    {id: 'gold', pos: [J14[0], 0, B14[1] + 0.12], raw: true, draw: () => <Gold cam={cam} to={[J14[0] - 0.1, 0, J14[1]]} halfW={1.2} near={1.0} k={0.85 + swell(t)} t={t} id="g14" />},
    {id: 'beams', pos: [J14[0], 0, B14[1] + 0.1], raw: true, draw: () => <Beams cam={cam} tear={TEAR_B} to={[J14[0] - 0.1, 0, J14[1]]} halfW={1.15} topW={330} topY={-20} k={0.84 + swell(t)} t={t} id="b14" />},
    {id: 'john', pos: [B14[0], WAIST, B14[1]], noShadow: true, draw: () => <John id="bj" t={t} p={bp} wl={bl} hour={hour} lean={2} rig={{acting: [[-1, 'solemn', 0.8]], turn: -0.3, pitch: -0.2, tilt: 6, facePost: faceTo(AWE, 1), aim: [-0.35, -0.8], hands: {l: [-20, -316], r: [106, -218]}, trueHand: {l: {kind: 'rest', palm: [0, -74]}, r: HANG}}} />},
    {id: 'jesus', pos: [J14[0], WAIST, J14[1]], noShadow: true, draw: () => <Wade id="bs" x={p.x} wl={wl} w={116 * p.scale} s={p.scale} t={t} hour={hour}>
      <Jesus t={t} p={p} rig={{turn: 0.05, pitch: mix(-0.28, 0.02, ease((t - T.well) / 1.0)), aim: [0, mix(-0.5, 0.1, ease((t - T.well) / 0.9))], ...HandsUp(down14(t))}} /><Streams p={p} t={t} k={0.12} hands={handsAt(down14(t))} /></Wade>},
    {id: 'dove', pos: [J14[0], 0, J14[1] - 0.3], raw: true, draw: () => <DoveInk id="dv14" w={3}><Dove x={dv.x} y={dv.y} s={(0.7 * p.scale * 400) / 367} t={t} rot={-7} glide={0.82} /></DoveInk>},
    ...(t >= CLOSER14 ? [] : [backP('wb', lx(60, -3.3), -3.3, WOMAN_OLD, 23, t, {turn: 0.2, tilt: 2}), backP('cb', lx(204, -2.9), -2.9, CHILD, 24, t, {turn: 0.1})]),
  ];
  return <RiverStage t={t} cam={cam} seed="b14" hour={hour} flow={-1} far people={[...cloak(cam, t), ...people]} tear={TEAR_B} pool={[J14[0], J14[1], 1.9, 1]} stirs={[{x: J14[0], z: J14[1], k: 0.8}, {x: B14[0], z: B14[1], k: 0.7}]} />;
};

/* ================================================================================================ SHOT 15 · the new light on the line */
/** a woman's face softened: brows lifted, eyes open, the lips resting with the least lift (never a dark bar) */
const GRACE = {...WOMAN_OLD, look: {...WOMAN_OLD.look, face: {...WOMAN_OLD.look.face, smile: 0.8}}};
const SOFT = (f: FaceParams): FaceParams => faceTo({bl: [-7, 0, -1], br: [-7, 0, -1], lid: [0.06, 0, 0.12], m: [19, 3, 0, 0]}, 1)(f);
/** the warm hour with softer shade: on this bank its shadows turned navy and read as dirt */
const SOFT_WARM = {...HOURS.warm.preset, shadowTint: [1.04, 0.96, 0.86] as V3, shadowVal: 0.82, skyAmb: [1.0, 0.97, 0.92] as V3, hemiSky: '#D2C8B8'};
const WarmStage: React.FC<{t: number; cam: Cam3; seed: string; people: P3[]; stirs?: Stir[]}> = ({t, cam, seed, people, stirs}) => <NStage t={t} cam={{...cam, far: 420} as Cam3} seed={seed} preset={SOFT_WARM} light={HOURS.warm.light} people={people} sky={false} dim={0.4} set={<JordanRiver t={t} hour="warm" stirs={stirs} />} />;
const S15: Pt = [0.0, -3.1], W15: Pt = [0.86, -3.25], X15: Pt = [1.7, -3.05];
const cam15 = (t: number): Cam3 => { const u = (t - C15) / (C16 - C15), k = mix(u, ease(u), 0.65), x = mix(0.1, 1.68, k), z = -3.1; return frameExact(0, [x, groundH(x, z) + 1.5, z], 3.02, 655, mix(-8, 7, k), -2, 32, mix(500, 505, k)) as Cam3; };
/** the coin bag stands on his open left palm, his right fist shut round its neck; the fist opens and lifts away */
const openT = T.way - 0.12;
/** hope, quietly: brows a little up, eyes open, the closed mouth level with the least lift */
const HOPE = faceTo({bl: [-13, -8, -11], br: [-13, -8, -11], lid: [0.02, 0, 0.1], m: [14, 3, 0, 0]}, 1);
const LightOnLine: React.FC<{t: number}> = ({t}) => {
  const cam = cam15(t), e = ease((t - openT + 0.08) / 0.5), o = ease((t - openT) / 0.42), we = ease((t - C15 - 0.25) / 0.8);
  const people: P3[] = [
    {id: 'soldier', pos: on(...S15), draw: (p) => <Soldier {...p} t={t} seed={22} {...plain} life={{blink: 0}} acting={[[-1, 'relief', 0.6]]} facePost={HOPE} turn={0.18} pitch={0.08} aim={[0.3, -0.35]} />},
    {id: 'woman', pos: on(...W15), draw: (p) => <LampRig {...GRACE} {...p} t={t} seed={23} {...plain} life={{blink: 0}} acting={[[-1, 'relief', 0.7]]} facePost={(f) => lids(0.14 * (1 - we))(SOFT(f))} turn={mix(-0.05, -0.32, we)} pitch={mix(0.5, 0.0, we)} tilt={mix(-3, 5, we)} aim={[-0.3, mix(0.5, -0.5, we)]} hands={{l: [-104, -224], r: [16, -326]}} trueHand={{l: HANG, r: {kind: 'rest', palm: [180, -74]}}} />},
    {id: 'taxc', pos: on(...X15), draw: (p) => <LampRig {...TAXMAN} {...p} t={t} seed={21} {...plain} life={{blink: 0}} acting={[[-1, 'ashamed', 0.8]]} turn={mix(-0.2, -0.34, e)} pitch={mix(1.0, -0.06, e)} tilt={mix(-7, 4, e)} aim={[-0.3, mix(0.8, -0.35, e)]}
      facePost={(f) => faceTo({bl: [-13, -7, -10], br: [-13, -7, -10], lid: [0.02, 0, 0.08], m: [13, 1, 3, 0]}, e)(lids(0.2 * (1 - e))(f))}
      hands={{l: [-20, -330], r: [mix(28, 172, o), mix(-392, -306, o)]}} trueHand={{l: {kind: 'platform', palm: [-90, 30]}, r: o > 0.25 ? {kind: 'open', point: mix(140, 28, o)} : {kind: 'fist', palm: [180, -50]}}} hold={{l: <g transform="translate(16 -62)"><CoinBag /></g>}} />},
  ];
  return <WarmStage t={t} cam={cam} seed="b15" people={[...cloak(cam, t), ...people]} />;
};

/* ================================================================================================ SHOT 16 · where we stand (frame 0 again) */
/** picture A's camera (its height, angle, place of John and slow truck), a little wider because He stands where a man knelt: it ends
    moving, one frame before it would begin again */
const END = 35, H16 = 4.2;   // wide enough that the tax collector is whole and clear of the player's buttons from the first frame
const cam16 = (t: number): Cam3 => { const at = (yaw: number, H: number): Cam3 => frameExact(0, [JB[0], 0, JB[1]], H, 1490, yaw, -4.6, 36, 215) as Cam3; return mixCam(at(0, H16), at(-1.8, H16 * 0.97), (t - END) / CUT.b + 1); };
const STAGE16 = (() => { const c = cam16(END), zT = -1.05, zS = -2.75; return {j: [0.03, 0.07] as Pt, b: JB, t1: [xAt(c, 828, zT), zT] as Pt, t0: [xAt(c, 850, zS), zS] as Pt}; })();
const D16 = Math.hypot(STAGE16.t1[0] - STAGE16.t0[0], STAGE16.t1[1] - STAGE16.t0[1]) * 400;
const LEGS16 = [{to: D16, style: 'humble'} as never];
/** the foot that enters the water comes down 2.663 s after his first shift of weight: the walk begins a little before the cut (he is
    already leaning into the first step as the shot opens), so that foot meets the water ON the last "stand" */
const WALK16 = 2.663;
const R16 = planRoute({t0: T.stand2 - WALK16, x0: 0, legs: LEGS16, seed: 9});
const WhereWeStand: React.FC<{t: number}> = ({t}) => {
  const cam = cam16(t), hour = 'warm' as const, S = STAGE16, p = ppOf(cam, [S.j[0], WAIST, S.j[1]]), wl = scr(cam, [S.j[0], 0, S.j[1]]).y, bp = ppOf(cam, [S.b[0], WAIST, S.b[1]]), bl = scr(cam, [S.b[0], 0, S.b[1]]).y;
  const f = routeAt(R16, t), at = (x: number): V3 => { const u = c01(x / D16), X = mix(S.t0[0], S.t1[0], u), Z = mix(S.t0[1], S.t1[1], u); return [X, mix(groundH(X, Z), WAIST + 0.06, ease((Z + 1.75) / 0.75)), Z]; };
  const place = (x: number, up = 0) => { const q = scr(cam, at(x)); return {x: q.x, y: q.y - up * (q.ppm / 400), scale: q.ppm / 400}; };
  const pos = at(f.x), lr = locoRig(f, {place, centerX: 540}) as Rig & {life?: object}, tl = scr(cam, [pos[0], 0, pos[2]]), wet = pos[1] < 0 || t >= T.stand2 - 0.08;
  // the water closes over the foot he has set down first, then climbs to his waist as he comes down the last of the bank
  const wlT = tl.y + 62 * (tl.ppm / 400) * (1 - ease((t - T.stand2 + 0.05) / 0.34));
  const bow = ease((t - T.we + 0.05) / 0.62), turn = ease((t - T.stand1) / 0.6), hand = ease((t - T.stand1 + 0.05) / 0.55);
  const man = <LampRig {...TAXMAN} {...(lr as object)} t={t} seed={21} {...plain} life={{...lr.life, blink: 0}} acting={[[-1, 'relief', 0.5]]} turn={mix(-0.22, -0.34, bow)} pitch={mix(0.12, 0.34, bow)} tilt={mix(0, -5, bow)} aim={[mix(-0.45, -0.7, bow), mix(0.1, 0.35, bow)]} facePost={HOPE} trueHand={{l: HANG, r: HANG}} />;
  // the coin bag he held in the last shot lies on the bank where he stood: he has left it (it never just vanishes at the cut)
  const bagX = S.t0[0] + 0.41, bagZ = S.t0[1] + 0.06, bg = scr(cam, [bagX, groundH(bagX, bagZ), bagZ]), bs = bg.ppm / 400;
  const people: P3[] = [
    {id: 'bag', pos: [bagX, groundH(bagX, bagZ), bagZ], raw: true, draw: () => <g transform={`translate(${bg.x} ${bg.y}) scale(${bs})`}><ellipse cx={4} cy={-2} rx={46} ry={9} fill="#1B1208" opacity={0.35} /><g transform="translate(0 -62)"><CoinBag rot={-7} /></g></g>},
    {id: 'john', pos: [S.b[0], WAIST, S.b[1]], noShadow: true, draw: () => <John id="wj" t={t} p={bp} wl={bl} hour={hour} lean={2} rig={{acting: [[-1, 'peaceful', 0.9]], turn: 0.4, pitch: 0.1, aim: [0.65, 0.1], hands: {l: [-104, -216], r: [120, -232]}, trueHand: {l: HANG, r: HANG}}} />},
    {id: 'taxc', pos, noShadow: wet, draw: () => (wet ? <Wade id="wt" x={tl.x} wl={wlT} w={116 * (tl.ppm / 400)} s={tl.ppm / 400} t={t} hour={hour}>{man}</Wade> : man)},
    {id: 'jesus', pos: [S.j[0], WAIST, S.j[1]], noShadow: true, draw: () => <Wade id="ws" x={p.x} wl={wl} w={116 * p.scale} s={p.scale} t={t} hour={hour}>
      <Jesus t={t} p={p} rig={{turn: mix(0.02, 0.3, turn), pitch: 0.04, aim: [mix(0, 0.6, turn), 0.1], hands: {l: [-107, -220], r: [mix(107, 112, hand), mix(-217, -207, hand)]}, trueHand: {l: HANG, r: {kind: 'relaxed', roll: 42}}}} /><Streams p={p} t={t} k={0.1} hands={[[-107, -200], [112, -194]]} /></Wade>},
  ];
  return <WarmStage t={t} cam={cam} seed="ba" people={[...cloak(cam, t), ...people]} stirs={[{x: S.b[0], z: S.b[1], k: 0.7}, {x: S.j[0], z: S.j[1], k: 0.9}, ...(wet ? [{x: pos[0], z: pos[2], k: 0.9}] : [])]} />;
};

export const SHOTS_B: ShotB[] = [
  {from: C10, C: Down, name: 'B06 10 goes down'}, {from: C11, C: Under, name: 'B06 11 under the water'},
  {from: C12, C: Opens, name: 'B07 12 the sky opens'}, {from: C13, C: DoveShot, name: 'B07 13 the dove'}, {from: C14, C: Beloved, name: 'B07 14 my beloved Son'},
  {from: C15, C: LightOnLine, name: 'B08 15 light on the line'}, {from: C16, C: WhereWeStand, name: 'B08 16 where we stand'},
];

/* ================================================================================================ the words */
export const WordsB: React.FC = () => (
  <>
    <Label text="MATTHEW 3:16" at={T.opens + 0.3} until={C14 - 0.02} x={350} y={236} anchor="middle" size={48} />
    <VerseCard refText="Matthew 3:17" text={'\u201CThis is my beloved Son, with whom I am well pleased.\u201D'} words={wordsB} from={T.this1 - 0.05} to={tlB.end('pleased')} at={C14} until={CUT.c8} y={410} />
    <Label text="AN OLD READING" at={T.christians} until={C16 - 0.02} x={450} y={236} anchor="middle" size={50} />
  </>
);
/** for the checks and the sound: the planned walk of the last shot */
export const WALK_LAST = {route: R16, D: D16, stage: STAGE16};
