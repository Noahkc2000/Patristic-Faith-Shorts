/* THE HOUSE AT NIGHT (faith, group C: shots 18 to 22, 27, 30). One first-century village house, one door, one lamp, one low table, the same
   round loaves in every shot. A 3D set (Kit pieces) with 2D people of 2027. James 2:15-16 names no place, no rain, no night: our choice.

   THE MAP, metres, y = 0 the ground. The wall with the door runs along x at z = 0 (0.4 m thick). OUTSIDE is +z (night, rain), INSIDE is -z (the lamp).
     the doorway  x -0.5 .. 0.5, 1.98 high; the leaf hangs at x = -0.5 and opens INWARD
     MAN_AT       where the hungry man stands before the door
     TABLE        the low round table: the lamp and the bread stand on it
   EVERY camera stands on the +x side and looks toward -x: outside (the man) is always at the picture's LEFT, inside (the householder) at its RIGHT.
   `cut`: the near half of the front wall is taken away, as in a doll's house, so one picture holds the rain and the warm room.
   2D people are painted over the 3D set; what stands in front of them goes into `front`. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Char3, InkBox, InkCylinder, Stylized3DEnvironment, type V3} from '../engine/Stylized3DEnvironment';
import {PAINTED_PRESETS, PaintedMat, PaintedWorld, paintedRig, type PaintedPreset} from '../engine/PaintedLight';
import {LampstandStyle} from '../engine/Lampstand';
import {at3, charKey3, lightPlan3} from '../engine/light/LightPlan3';
import {Lit} from '../engine/light/LightKit';
import {projectPoint, type Cam3} from '../engine/camera/Lens';
import {FlatRoof, Ground, Lathe, LightPool, LowTable, ReedMat, Vessel} from '../engine/sets/Kit';
import {Over, Wrap} from '../joseph/JosephScenes';
import {FONT} from '../theme';
import {CAP_RATIO} from '../engine/words/WordsStd';
import {TextScan} from '../engine/words/WordsKit';
import {INK, h1, lerp, mixHex, type Pt} from './FaithPaper';
import {useV2} from './FaithV2';

export type PP = {x: number; y: number; scale: number};
export const DOOR = {w: 1, h: 1.98, t: 0.4, hinge: [-0.5, 0, -0.02] as V3};
export const TABLE: V3 = [0.82, 0, -1.25], TABLE_H = 0.3;
export const LAMP: V3 = [TABLE[0] - 0.06, TABLE_H + 0.08, TABLE[2] - 0.24];
/** three loaves lie on the table until he gives one away */
export const LOAVES: V3[] = [[TABLE[0] + 0.14, TABLE_H, TABLE[2] + 0.19], [TABLE[0] + 0.2, TABLE_H, TABLE[2] - 0.08], [TABLE[0] + 0.17, TABLE_H + 0.055, TABLE[2] + 0.06]];
/** the rig's grown man is 1.93 m tall at 400 units a metre: at 0.9 he is 1.75 m, a little lower than the door */
export const PK = 0.9;
const D2R = Math.PI / 180;
export const f1 = (n: number) => n.toFixed(1);
export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
/** smooth 0..1 between two times */
export const sm = (a: number, b: number, t: number) => { const k = clamp01((t - a) / (b - a)); return k * k * k * (k * (k * 6 - 15) + 10); };
export const px = (cam: Cam3, p: V3): Pt => { const q = projectPoint(cam, p); return [q.x, q.y]; };

/** a camera that stands at `pos` and holds the world point `P` at (sx, sy) of the picture */
export const aim = (pos: V3, P: V3, sx: number, sy: number, fov: number): Cam3 => {
  const f = 960 / Math.tan((fov / 2) * D2R), d: V3 = [P[0] - pos[0], P[1] - pos[1], P[2] - pos[2]];
  let yaw = Math.atan2(d[0], -d[2]), pit = Math.atan2(d[1], Math.hypot(d[0], d[2]));
  const cam = (): Cam3 => ({pos, target: [pos[0] + Math.sin(yaw) * Math.cos(pit) * 5, pos[1] + Math.sin(pit) * 5, pos[2] - Math.cos(yaw) * Math.cos(pit) * 5], fov});
  for (let i = 0; i < 14; i++) { const q = projectPoint(cam(), P); yaw += Math.atan((q.x - sx) / f); pit -= Math.atan((q.y - sy) / f); }
  return cam();
};
/** a point of the door leaf when it stands `open` radians: `r` metres from the hinge, `y` metres up, on its outer (+1) or inner (-1) face */
export const leafPoint = (open: number, r: number, y: number, face: 1 | -1 = 1): V3 => { const n = 0.035 * face; return [DOOR.hinge[0] + r * Math.cos(open) + n * Math.sin(open), y, DOOR.hinge[2] - r * Math.sin(open) + n * Math.cos(open)]; };

/* ------------------------------------------------------------------------------------------------ light */
const N = PAINTED_PRESETS.night, L = PAINTED_PRESETS.lamp;
const KEY: V3 = [0.62, 0.62, 0.48];
/** the wet night: blue-black, a little more light than the house preset so that stone, wood and cloth still read on a phone */
const NIGHT: PaintedPreset = {...N, keyDir: KEY, litTint: [0.16, 0.25, 0.5], shadowTint: [0.42, 0.58, 1.1], shadowVal: 0.36, fog: ['#1B2440', '#22304F', '#2A3A5C'], fogNear: 7, fogFar: 26, fogAmt: 0.8, sky: null, bg: '#1B2440'};
/** the same night on baked clay: less blue in it, so the jar stands off the wall */
const CLAY: PaintedPreset = {...NIGHT, litTint: [0.34, 0.3, 0.32], shadowTint: [0.62, 0.52, 0.62], skyAmb: [1.05, 0.9, 0.85]};
const ROOM: PaintedPreset = {...L, keyDir: KEY, litTint: [1.0, 0.78, 0.55], shadowTint: [0.95, 0.72, 0.6], shadowVal: 0.56, fogNear: 12, fogFar: 40, fogAmt: 0.3, termAmt: 0.35};

/** the same room when the lamp is out: a cold blue-grey, darker, no warm shadow. `k` 0..1 from the one to the other */
const mix3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const coldRoom = (k: number): PaintedPreset => (k <= 0 ? ROOM : {...ROOM, litTint: mix3(ROOM.litTint as V3, [0.27, 0.35, 0.5], k), shadowTint: mix3(ROOM.shadowTint as V3, [0.5, 0.62, 0.92], k), termTint: mix3(ROOM.termTint as V3, [0.8, 0.9, 1.1], k), skyAmb: mix3(ROOM.skyAmb as V3, [0.75, 0.88, 1.15], k), groundBounce: mix3(ROOM.groundBounce as V3, [0.8, 0.9, 1.08], k), shadowVal: lerp(ROOM.shadowVal, 0.4, k), fog: ROOM.fog.map((c, i) => mixHex(c, ['#26314A', '#26314A', '#2A3652'][i], k)) as [string, string, string]});

/* ------------------------------------------------------------------------------------------------ the pieces */
const PL = '#C6B592', PLD = '#AB9A78', WOOD = '#7A5A3C', WOODD = '#543C28', STONE = '#A99B80';
/** a soft curve through a few turning points of a pot's outline (few straight steps read as a cut gem) */
const curve = (p: [number, number][], n = 5): [number, number][] => p.flatMap((b, i) => { if (i === p.length - 1) return [b]; const a = p[Math.max(0, i - 1)], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]; return Array.from({length: n}, (_, j) => { const u = j / n, f = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u); return [Math.max(0.001, f(0)), Math.max(0, f(1))] as [number, number]; }); });
const JAR = curve([[0.1, 0], [0.2, 0.09], [0.24, 0.26], [0.21, 0.42], [0.12, 0.53], [0.08, 0.58], [0.085, 0.63], [0.105, 0.66]]), JUG = curve([[0.03, 0], [0.06, 0.05], [0.05, 0.1], [0.022, 0.13], [0.022, 0.16], [0.034, 0.18]]), BOWL = curve([[0.045, 0], [0.09, 0.022], [0.115, 0.06]], 6).concat([[0.106, 0.062], [0.08, 0.03], [0.001, 0.014]]);
const Pot: React.FC<{pos: V3; p: [number, number][]; s?: number; color?: string; hull?: number}> = ({pos, p, s = 1, color = '#A87048', hull = 0.011}) => <Lathe pos={pos} profile={p} s={s} color={color} tex="plaster" seg={36} hull={hull} />;
/** THE WATER JAR of the yard: a flat foot that stands on the ground, a ring of ink round the foot (the Lathe's own outline is open below), two ears, a dark mouth, and its shadow */
const JARF = curve([[0.125, 0], [0.13, 0.03], [0.19, 0.12], [0.245, 0.29], [0.215, 0.44], [0.12, 0.55], [0.085, 0.6], [0.09, 0.65], [0.115, 0.675]]);
const YardJar: React.FC<{pos: V3; s?: number; color?: string}> = ({pos, s = 0.95, color = '#C87A4C'}) => (
  <group position={pos}>
    {[[0.34, 0.2], [0.27, 0.26], [0.205, 0.36]].map(([r, o], i) => <mesh key={i} position={[-0.05 * (3 - i) * 0.6, 0.006 + i * 0.002, 0.03]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.25, 1, 1]} renderOrder={1}><circleGeometry args={[r * s, 40]} /><meshBasicMaterial color="#070B16" transparent opacity={o} depthWrite={false} fog={false} toneMapped={false} /></mesh>)}
    <mesh position={[0, 0.014, 0]}><cylinderGeometry args={[0.142 * s, 0.142 * s, 0.016, 40]} /><meshBasicMaterial color={INK} fog={false} toneMapped={false} /></mesh>
    <Pot pos={[0, 0.02, 0]} p={JARF} s={s} color={color} hull={0.012} />
    <mesh position={[0, 0.02 + 0.668 * s, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.1 * s, 32]} /><meshBasicMaterial color="#120C0A" fog={false} toneMapped={false} /></mesh>
  </group>
);
/** THE FOOT OF THE WALL: one course of rough field stones on the ground, no two the same width, leaning on the plaster (outside only) */
const WallFoot: React.FC<{x0: number; x1: number; z: number; seed: number}> = ({x0, x1, z, seed}) => {
  const out: React.ReactNode[] = []; let x = x0;
  for (let i = 0; x < x1 - 0.1 && i < 40; i++) { const w = Math.min(x1 - x, 0.24 + 0.24 * h1(seed * 13 + i * 2.9)), h = 0.2 + 0.12 * h1(seed * 7 + i * 5.3), d = 0.05 + 0.05 * h1(seed + i * 3.7); out.push(<InkBox key={i} pos={[x + w / 2, h / 2 - 0.01, z + d / 2]} rot={[0, 0, (h1(seed + i * 8.1) - 0.5) * 0.05]} size={[w - 0.016, h, d]} color={mixHex('#C2B69C', '#93897A', h1(seed * 3 + i * 4.3))} kind="painted" tex="stone" edge={2.2} shadow={false} />); x += w; }
  return <group>{out}</group>;
};
const Glow: React.FC<{pos: V3; size: V3; rot?: V3; color?: string; o?: number}> = ({pos, size, rot, color = '#FFC873', o = 1}) => <mesh position={pos} rotation={rot}><boxGeometry args={size} /><meshBasicMaterial color={color} transparent={o < 1} opacity={o} toneMapped={false} fog={false} /></mesh>;
/** THE DOOR: four thick boards on a pivot post, three battens and a wooden bar on the inner side, a short wooden grip outside. No metal. */
export const Leaf: React.FC<{open: number}> = ({open}) => (
  <group position={DOOR.hinge} rotation={[0, open, 0]}>
    {[0, 1, 2, 3].map((i) => <InkBox key={i} pos={[0.125 + i * 0.246, 1.0, 0]} size={[0.24, 1.9, 0.06]} color={mixHex(WOOD, i % 2 ? '#94704C' : '#5F4630', 0.18)} kind="painted" tex="wood" edge={2.5} shadow={false} />)}
    {[0.35, 1.0, 1.65].map((y) => <InkBox key={y} pos={[0.49, y, -0.05]} size={[0.92, 0.12, 0.04]} color={WOODD} kind="painted" tex="wood" edge={2.5} shadow={false} />)}
    <InkBox pos={[0.62, 1.18, -0.095]} size={[0.62, 0.08, 0.05]} color="#8A6844" kind="painted" tex="wood" edge={2.5} shadow={false} />
    <InkBox pos={[0.84, 1.0, 0.055]} size={[0.05, 0.24, 0.05]} color="#8A6844" kind="painted" tex="wood" edge={2.5} shadow={false} />
    <InkCylinder pos={[0, 1.0, 0]} r={0.04} h={1.96} seg={10} color={WOODD} kind="painted" tex="wood" edge={2} shadow={false} />
  </group>
);
/** a round flat loaf, about 26 cm across and thick enough to see (the size of the rig's big hands) */
export const LOAF_R = 0.13;
/** THE TABLE with its bowl. The lamp and the loaves on it are drawn in 2D (TableTop), so the bread is the SAME bread as in the hands. */
/** `by`: the table (with its lamp and bread) moved that far, for a picture that needs it nearer the door */
export const TableSet: React.FC<{by?: V3; warm?: number; lampAt?: V3}> = ({by = [0, 0, 0], warm = 1, lampAt}) => (
  <group position={by}>
    <LowTable pos={TABLE} size={[0.96, 0.96]} h={TABLE_H} round color="#8A6240" />
    <LightPool pos={lampAt ? [lampAt[0] - by[0], TABLE_H + 0.012, lampAt[2] - by[2]] : [LAMP[0] + 0.12, TABLE_H + 0.012, LAMP[2] + 0.05]} r={0.6} amt={0.42 * warm} color="#FF9E48" />
    <Pot pos={[TABLE[0] + 0.06, TABLE_H, TABLE[2] + 0.34]} p={BOWL} s={0.95} color="#A4683F" hull={0.006} />
  </group>
);
/** WHAT STANDS ON THE TABLE, drawn over it: the clay lamp with its flame at the nozzle, and the round loaves. `at` = where each loaf lies (m) */
/** THE LAMP DIES (shot 30): `size` and `gut` of the flame, `u` seconds since it went out, `cold` 0..1 how far the warm light has left the room */
export type Dying = {size: number; gut: number; u: number; cold: number};
export const TableTop: React.FC<{cam: Cam3; t: number; loaves: V3[]; lamp?: V3; dying?: Dying}> = ({cam, t, loaves, lamp = LAMP, dying: D}) => {
  const dimF = D && D.cold > 0 ? {filter: `brightness(${(1 - 0.5 * D.cold).toFixed(3)}) saturate(${(1 - 0.3 * D.cold).toFixed(3)})`} : undefined;
  const q = projectPoint(cam, [lamp[0], TABLE_H, lamp[2]]), u = projectPoint(cam, [lamp[0], TABLE_H + 1, lamp[2]]), m = Math.abs(q.y - u.y), k = m / 1000;
  const dip = clamp01((cam.pos[1] - TABLE_H) / Math.hypot(cam.pos[0] - TABLE[0], cam.pos[2] - TABLE[2]) / 0.46);
  const P = {stroke: INK, strokeWidth: Math.max(4, 5 / 1) / k / 1.1, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
  return <g>
    <g style={dimF} transform={`translate(${f1(q.x)} ${f1(q.y)}) scale(${k.toFixed(4)})`}>
      <ellipse cx={6} cy={2} rx={92} ry={16} fill="#3A1E0C" opacity={0.45} />
      <path d="M -50 0 C -44 -14 -22 -22 -20 -44 L 24 -44 C 26 -22 46 -14 52 0 C 30 10 -30 10 -50 0 Z" fill="#96603C" {...P} />
      <path d="M 84 -92 C 122 -112 138 -76 92 -66" fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" /><path d="M 84 -92 C 122 -112 138 -76 92 -66" fill="none" stroke="#A86C44" strokeWidth={13} strokeLinecap="round" />
      <path d="M -148 -104 C -120 -98 -98 -108 -66 -112 C -20 -120 50 -118 92 -98 C 104 -78 62 -44 8 -42 C -48 -40 -74 -62 -104 -72 C -128 -78 -146 -86 -148 -104 Z" fill="#B87A4E" {...P} />
      <path d="M -60 -62 C -30 -48 40 -46 80 -74 C 62 -52 36 -43 8 -42 C -22 -41 -44 -50 -60 -62 Z" fill="#7E4A2C" opacity={0.7} />
      <ellipse cx={14} cy={-104} rx={58} ry={10} fill="#8E5836" stroke={INK} strokeWidth={6} /><ellipse cx={14} cy={-103} rx={20} ry={4.5} fill="#2A160B" /><ellipse cx={-134} cy={-104} rx={13} ry={5} fill="#2A160B" />
    </g>
    {D ? <><LampSmoke x={q.x - 134 * k} y={q.y - 104 * k} m={m} u={D.u} /><LampFlame x={q.x - 134 * k} y={q.y - 104 * k} m={m} t={t} size={D.size} gut={D.gut} /></> : <LampFlame x={q.x - 134 * k} y={q.y - 104 * k} m={m} t={t} />}
    <g style={dimF}>{loaves.map((L, i) => { const a = projectPoint(cam, L), b = projectPoint(cam, [L[0], L[1] + 1, L[2]]), R = LOAF_R * Math.abs(a.y - b.y); return <g key={i}><ellipse cx={a.x + R * 0.06} cy={a.y} rx={R * 1.06} ry={R * 0.4 * (0.35 + 0.65 * dip)} fill="#3A1E0C" opacity={0.4} /><Loaf2 x={a.x} y={a.y - R * 0.3} r={R} flat={0.5 + 0.5 * dip} /></g>; })}</g>
  </g>;
};
/** THE LAMP'S FLAME, drawn: a teardrop that leans and breathes, a white-gold heart, a soft glow. */
export const LampFlame: React.FC<{x: number; y: number; /** px per metre */ m: number; t: number; k?: number; /** the size of the flame, 1 = as always, 0 = out */ size?: number; /** 0..1 it gutters: it leans and jumps */ gut?: number}> = ({x, y, m, t, k = 1, size = 1, gut = 0}) => {
  if (size <= 0.02) return null;
  const h = size * (1 + gut * (0.2 * Math.sin(t * 23) + 0.14 * Math.sin(t * 37 + 2))) * 0.105 * m * (1 + 0.07 * Math.sin(t * 11.3) + 0.05 * Math.sin(t * 17.9 + 1)), l = h * (0.1 * Math.sin(t * 3.1) + 0.05 * Math.sin(t * 7.7) + gut * (0.34 * Math.sin(t * 13.7) + 0.2 * Math.sin(t * 21 + 1))), w = h * (0.24 + 0.05 * gut);
  const drop = (a: number) => `M 0 0 C ${f1(-w * a)} ${f1(-h * 0.08)} ${f1(-w * a)} ${f1(-h * 0.42 * a)} ${f1(l * a)} ${f1(-h * a)} C ${f1(w * a)} ${f1(-h * 0.42 * a)} ${f1(w * a)} ${f1(-h * 0.08)} 0 0 Z`;
  return <g transform={`translate(${f1(x)} ${f1(y)})`}><defs><radialGradient id="lfg"><stop offset="0" stopColor="#FFC878" stopOpacity={0.62 * k} /><stop offset="0.35" stopColor="#FF9A40" stopOpacity={0.24 * k} /><stop offset="1" stopColor="#FF8A30" stopOpacity={0} /></radialGradient></defs>
    <circle cx={0} cy={-h * 0.4} r={h * 3.6} fill="url(#lfg)" style={{mixBlendMode: 'screen'}} /><path d={drop(1.12)} fill="#F0862E" /><path d={drop(0.92)} fill="#FFC64F" /><path d={drop(0.6)} fill="#FFF6D2" /></g>;
};
/** THE THREAD OF SMOKE from a wick that has just gone out: `u` seconds since then. It climbs, it wanders more the higher it is, and thins away. */
export const LampSmoke: React.FC<{x: number; y: number; m: number; u: number}> = ({x, y, m, u}) => {
  if (u <= 0) return null;
  const H = 0.62 * m * (1 - Math.exp(-1.9 * u)), N = 34, pt = (i: number, g: number): string => { const a = i / N, yy = -H * a, wob = 0.05 * m * Math.min(1, H / (0.42 * m)) * Math.pow(a, 1.25) * (Math.sin(a * 7.4 - u * 3.4) + 0.45 * Math.sin(a * 13 - u * 5.1 + 1)); return `${f1(wob + g * (1.6 + 0.012 * m * a))} ${f1(yy)}`; };
  const d = `M ${Array.from({length: N + 1}, (_, i) => pt(i, -1)).join(' L ')} L ${Array.from({length: N + 1}, (_, i) => pt(N - i, 1)).join(' L ')} Z`, em = Math.exp(-3.2 * u);
  return <g transform={`translate(${f1(x)} ${f1(y)})`}><defs><linearGradient id="lsm" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={f1(-H)}><stop offset="0" stopColor="#E3E9F2" stopOpacity={0.9} /><stop offset="0.55" stopColor="#CBD5E4" stopOpacity={0.62} /><stop offset="1" stopColor="#CBD5E4" stopOpacity={0} /></linearGradient><filter id="lsb" x="-300%" y="-20%" width="700%" height="140%"><feGaussianBlur stdDeviation="1.6" /></filter></defs>
    <path d={d} fill="url(#lsm)" filter="url(#lsb)" /><circle cx={0} cy={-3} r={0.006 * m} fill="#FF7A2E" opacity={em} /></g>;
};
/** where the plaster has come off: a few courses of the fieldstone behind it, packed close, no two the same */
const Stones: React.FC<{seed: number; at: [number, number]; rows?: number; w?: number; z: number; face: 1 | -1}> = ({seed, at, rows = 3, w = 0.62, z, face}) => (
  <group>{Array.from({length: rows * 3}, (_, i) => { const r = Math.floor(i / 3), c = i % 3, k = seed * 31 + i * 7, sw = w / 3, wide = sw * (0.8 + 0.3 * h1(k)); if (h1(k + 9) < 0.16) return null; return <InkBox key={i} pos={[at[0] + (c - 1) * sw + (r % 2 ? sw * 0.38 : 0) + (h1(k + 1) - 0.5) * 0.02, at[1] + r * 0.125, z + face * 0.006]} rot={[0, 0, (h1(k + 2) - 0.5) * 0.12]} size={[wide, 0.112 - 0.02 * h1(k + 4), 0.02]} color={mixHex('#9A8F78', '#7E7462', h1(k + 5))} kind="painted" tex="stone" edge={1.2} shadow={false} />; })}</group>
);
/** the front wall: far half, the piece over the door, near half (left out in a cut view) */
const FrontWall: React.FC<{cut?: boolean; inner?: boolean}> = ({cut, inner}) => {
  const T = DOOR.t / 2, z = inner ? -T / 2 : T / 2, H = 2.6, c = inner ? PL : PLD, W: [number, number, number, number][] = [[-2.6, -0.5, 0, H], [-0.5, 0.5, DOOR.h, H], ...(cut ? [] : [[0.5, 3.6, 0, H] as [number, number, number, number]])];
  return (
    <group>
      {W.map(([a, b, y0, y1], i) => <mesh key={i} position={[(a + b) / 2, (y0 + y1) / 2, z]}><boxGeometry args={[b - a, y1 - y0, T]} /><PaintedMat color={c} tex="plaster" /></mesh>)}
      {/* the timber over the door, both sides */}
      <InkBox pos={[cut ? -0.12 : 0, DOOR.h + 0.07, inner ? -T - 0.02 : T + 0.02]} size={[cut ? 1.24 : 1.5, 0.15, 0.08]} color={WOODD} kind="painted" tex="wood" edge={3} shadow={false} />
      {!inner && <><WallFoot x0={-2.6} x1={-0.66} z={T} seed={2} />{!cut && <WallFoot x0={0.66} x1={3.6} z={T} seed={5} />}<Stones seed={1} at={[-1.95, 0.42]} rows={4} z={T} face={1} /><Stones seed={11} at={[-1.02, 1.12]} rows={3} w={0.5} z={T} face={1} /><Stones seed={3} at={[-1.5, 1.9]} rows={2} w={0.5} z={T} face={1} />{!cut && <><Stones seed={5} at={[1.12, 0.4]} rows={5} w={0.7} z={T} face={1} /><Stones seed={13} at={[2.2, 1.75]} rows={4} w={0.7} z={T} face={1} /><Stones seed={17} at={[0.98, 2.12]} rows={2} w={0.46} z={T} face={1} /><Stones seed={19} at={[3.15, 0.42]} rows={4} z={T} face={1} /><Stones seed={6} at={[2.5, 0.9]} z={T} face={1} /></>}</>}
      {inner && <Stones seed={8} at={[-1.5, 0.3]} rows={2} w={0.5} z={-T} face={-1} />}
    </group>
  );
};
/** THE FRAME the leaf shuts against, seen from inside: a stone sill and wooden stops on the outer side of the leaf, so that a shut door shows no night at any edge */
const Stops: React.FC = () => (
  <group>
    <InkBox pos={[0, 0.03, 0.11]} size={[1, 0.06, 0.18]} color="#8F8470" kind="painted" tex="stone" edge={2} shadow={false} />
    <InkBox pos={[0, DOOR.h - 0.045, 0.11]} size={[1, 0.09, 0.18]} color={WOODD} kind="painted" tex="wood" edge={2} shadow={false} />
    {[-1, 1].map((g) => <InkBox key={g} pos={[g * 0.475, 1, 0.11]} size={[0.05, 2, 0.18]} color={WOODD} kind="painted" tex="wood" edge={2} shadow={false} />)}
  </group>
);
/** the warm room */
const Room: React.FC<{t: number; cut?: boolean; warm: number; stops?: boolean; lampAt?: V3; glow?: boolean}> = ({t, cut, warm, stops, lampAt = LAMP, glow}) => (
  <group>
    {stops && <Stops />}
    {/* the lamp stands near this wall: its light lies on the plaster at the left and dies away toward the door */}
    {glow && <><LightPool pos={[1.62, 0.8, -0.225]} rot={[0, Math.PI, 0]} r={1.1} amt={0.34 * warm} color="#FFA850" /><LightPool pos={[-1.62, 1.1, -0.225]} rot={[0, Math.PI, 0]} r={1.08} amt={0.2 * warm} color="#FFA850" /><LightPool pos={[lampAt[0] - 0.5, 0.03, lampAt[2] - 0.5]} r={2.2} amt={0.3 * warm} color="#FFA850" /></>}
    <Ground x0={-2.4} x1={9} z0={-9} z1={0} y={0} color="#A08560" />
    <ReedMat pos={[TABLE[0] - 0.25, 0.01, TABLE[2]]} size={[1.9, 2.3]} color="#A98F5C" />
    <FrontWall cut={cut} inner />
    <mesh position={[-2.5, 1.3, -2.3]}><boxGeometry args={[0.2, 2.6, 4.6]} /><PaintedMat color={PL} tex="plaster" /></mesh>
    <mesh position={[0.5, 1.3, -4.7]}><boxGeometry args={[6.2, 2.6, 0.2]} /><PaintedMat color={PLD} tex="plaster" /></mesh>
    {Array.from({length: 7}, (_, i) => <InkCylinder key={i} pos={[cut ? -0.95 : 0.5, 2.52, -0.45 - i * 0.62]} rot={[0, 0, Math.PI / 2]} r={0.075} h={cut ? 2.9 : 6} seg={10} color={WOODD} kind="painted" tex="wood" edge={2} shadow={false} />)}
    {/* the far wall: a shelf cut into the wall with two pots, a hanging cloth on a peg, store jars, a chest */}
    <InkBox pos={[-2.395, 1.42, -2.0]} size={[0.03, 0.42, 0.7]} color="#6E4C30" kind="painted" tex="plaster" edge={3} shadow={false} />
    <Pot pos={[-2.33, 1.22, -1.85]} p={JUG} s={1.5} color="#9A6440" hull={0.007} /><Pot pos={[-2.33, 1.22, -2.12]} p={BOWL} s={0.9} hull={0.007} />
    <InkCylinder pos={[-2.34, 1.78, -3.05]} rot={[0, 0, Math.PI / 2]} r={0.025} h={0.16} seg={8} color={WOODD} kind="painted" tex="wood" edge={2} shadow={false} />
    <InkBox pos={[-2.33, 1.3, -3.05]} size={[0.07, 0.95, 0.42]} color="#7D4636" kind="painted" tex="plaster" edge={3} shadow={false} />
    <Pot pos={[-2.05, 0, -0.78]} p={JAR} s={1.1} /><Vessel kind="basket" pos={[-1.95, 0, -2.7]} s={1.1} />
    {/* (1.5 cm in front of the shelf: on the same plane the two flickered as moving stripes) */}<LightPool pos={[-2.365, 1.35, lampAt[2]]} rot={[0, Math.PI / 2, 0]} r={2.4} amt={0.26 * warm} color="#FF9A44" /><LightPool pos={[lampAt[0], 0.03, lampAt[2]]} r={2.6} amt={0.26 * warm} color="#FF9A44" />
    {/* (never across the swing of the leaf: the pool would cut a pale edge into it) */}
    {!glow && <LightPool pos={[-1.4, 1.2, -0.23]} rot={[0, Math.PI, 0]} r={1.6} amt={0.2 * warm} color="#FF9A44" />}
  </group>
);
/** the wet yard and the village behind it */
const Yard: React.FC<{cut?: boolean; warm: number; shut: number; noJar?: boolean; inside?: boolean}> = ({cut, warm, shut, noJar, inside}) => (
  <group>
    <Ground x0={-26} x1={9} z0={0} z1={24} y={0} color="#7B7468" noClouds /><Ground x0={-26} x1={-2.6} z0={-14} z1={0} y={0} color="#7B7468" noClouds />
    <FrontWall cut={cut} />
    {/* the head of the frame: closes the gap over the leaf */}
    {!inside && !cut && <InkBox pos={[0, DOOR.h - 0.03, 0.05]} size={[1, 0.07, 0.08]} color={WOODD} kind="painted" tex="wood" edge={2} shadow={false} />}
    <InkBox pos={[-2.6, 1.3, -2.3]} size={[0.06, 2.6, 4.6]} color={PLD} kind="painted" tex="plaster" shadow={false} />
    {!cut && <FlatRoof x0={-2.6} x1={3.6} z0={-4.6} z1={0.2} y={2.6} beams={0} over={0.22} color="#8E7658" wall={PLD} />}
    {cut && <InkBox pos={[-1.12, 2.78, -2.2]} size={[3.3, 0.28, 5.0]} color="#8E7658" kind="painted" tex="mud" edge={3} shadow={false} />}
    {Array.from({length: cut ? 4 : 9}, (_, i) => <InkCylinder key={i} pos={[-2.3 + i * 0.66, 2.55, 0.28]} rot={[Math.PI / 2, 0, 0]} r={0.06} h={0.22} seg={12} color={WOODD} kind="painted" tex="wood" edge={2} shadow={false} />)}
    {/* the flat stone before the door, and the stone jar beside it */}
    <InkBox pos={[0, 0.025, 0.42]} size={[1.3, 0.05, 0.5]} color="#9C927E" kind="painted" tex="stone" edge={3} shadow={false} />
    {!noJar && <PaintedWorld preset={CLAY} t={0}><YardJar pos={[-1.35, 0, 0.55]} /></PaintedWorld>}
    {/* one small high slot of light in the near half of the wall */}
    {!cut && <><InkBox pos={[1.55, 1.86, 0.19]} size={[0.38, 0.44, 0.06]} color={WOODD} kind="painted" tex="wood" edge={3} shadow={false} /><Glow pos={[1.55, 1.86, 0.215]} size={[0.26, 0.32, 0.03]} color="#FFBE66" />{[-0.045, 0.045].map((d) => <InkBox key={d} pos={[1.55 + d, 1.86, 0.24]} size={[0.025, 0.34, 0.02]} color={WOODD} kind="painted" tex="wood" edge={1.5} shadow={false} />)}<LightPool pos={[1.55, 1.8, 0.225]} rot={[0, 0, 0]} r={0.75} amt={0.4 * warm} /></>}
    {/* the light round the shut door: under it, and a hair at its edge */}
    {shut > 0.5 && <><Glow pos={[0, 0.03, -0.03]} size={[0.98, 0.05, 0.05]} /><Glow pos={[0.494, 1.0, -0.04]} size={[0.012, 1.9, 0.03]} color="#D98A3E" /></>}
    {/* a field wall, neighbours' flat roofs, one of them awake */}
    <InkBox pos={[-6.4, 0.6, 3.4]} size={[0.5, 1.2, 9]} color="#8C8472" kind="painted" tex="stone" edge={3} shadow={false} />
    {[[-9.5, 2.4, 1.0, 4.2], [-11.5, 3.1, 5.6, 4.4], [-9.8, 2.2, 10.2, 3.8], [-14, 3.6, -3.4, 5]].map(([x, h, z, w], i) => <group key={i}><InkBox pos={[x, h / 2, z]} size={[3.4, h, w]} color={i % 2 ? PL : PLD} kind="painted" tex="plaster" shadow={false} /><InkBox pos={[x, h + 0.1, z]} size={[3.6, 0.24, w + 0.2]} color="#8E7658" kind="painted" tex="mud" edge={2} shadow={false} />{i === 1 && <Glow pos={[x + 1.71, h * 0.62, z + 0.8]} size={[0.04, 0.34, 0.24]} color="#D9974A" />}</group>)}
  </group>
);

/* ------------------------------------------------------------------------------------------------ 2D: the night sky, the rain, the light on the ground */
const NightSky: React.FC<{t: number}> = ({t}) => (
  <g>
    <defs><linearGradient id="fdsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0E1526" /><stop offset="0.45" stopColor="#22304F" /><stop offset="1" stopColor="#2F4266" /></linearGradient><filter id="fdskyb" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation={34} /></filter></defs>
    <rect width={1080} height={1920} fill="url(#fdsky)" />
    <g filter="url(#fdskyb)">{Array.from({length: 9}, (_, i) => <ellipse key={i} cx={((h1(i) * 1500 + t * 9) % 1500) - 200} cy={60 + 620 * h1(i + 20)} rx={260 + 160 * h1(i + 40)} ry={46 + 40 * h1(i + 60)} fill={i % 2 ? '#0F1728' : '#3A4C70'} opacity={0.55} />)}</g>
  </g>
);
/** THE RAIN: drawn streaks, one slant, three depths; each streak has its own height, place and speed. `near` true = the few big ones in front of people. */
export const RainFall: React.FC<{t: number; near?: boolean; amount?: number; slant?: number; clip?: string; o?: number; seed?: number}> = ({t, near, amount = 1, slant = -9, clip, o = 1, seed = 1}) => {
  const tan = Math.tan(slant * D2R), Ls = near ? [[26, 118, 3.4, 3300, 0.5], [44, 78, 2.6, 2700, 0.42]] : [[120, 34, 1.6, 1700, 0.34], [90, 56, 2.1, 2200, 0.4]];
  return <g clipPath={clip} opacity={o} strokeLinecap="round" fill="none">{Ls.map(([n, len, w, v, op], j) => { let d = ''; const H = 1920 + 2 * len; for (let i = 0; i < n * amount; i++) { const k = seed * 97 + j * 1009 + i * 3.7, y = ((h1(k) * H + t * v * (0.9 + 0.2 * h1(k + 2))) % H) - len, x = h1(k + 1) * 1480 - 200 + (y - 960) * tan; d += `M ${f1(x)} ${f1(y)} l ${f1(len * tan)} ${f1(len)} `; } return <path key={j} d={d} stroke={near ? '#D5E2F2' : '#A9BEDC'} strokeWidth={w} opacity={op} />; })}</g>;
};
/** drops that jump where the rain hits the ground (points of the yard, so near ones are bigger) */
export const GroundSplash: React.FC<{t: number; cam: Cam3; x: [number, number]; z: [number, number]; n?: number}> = ({t, cam, x, z, n = 46}) => (
  <g fill="none" stroke="#C4D4EA" strokeLinecap="round">{Array.from({length: n}, (_, i) => {
    const per = 0.42 + 0.4 * h1(i * 3.1), ph = t / per + h1(i * 5.3), c = Math.floor(ph), a = ph - c, q = projectPoint(cam, [lerp(x[0], x[1], h1(i * 7 + c * 1.7)), 0.02, lerp(z[0], z[1], h1(i * 11 + c * 2.3))]);
    if (q.depth < 0.6 || q.y > 1920 || q.x < -60 || q.x > 1140) return null;
    const s = 420 / q.depth / 90, r = 4 + 22 * a;
    return <g key={i} opacity={0.75 * (1 - a)}><ellipse cx={q.x} cy={q.y} rx={r * s} ry={r * 0.3 * s} strokeWidth={2.2 * s} />{a < 0.5 && [-1, 0, 1].map((e) => <path key={e} d={`M ${f1(q.x + e * 9 * s * (0.4 + a))} ${f1(q.y - 26 * s * Math.sin(a * 2 * Math.PI) * (1 - Math.abs(e) * 0.3))} l 0 ${f1(5 * s)}`} strokeWidth={3 * s} />)}</g>;
  })}</g>
);
/** a patch of light (or of dark water) on the ground: its corners are points of the yard; soft edges */
export const GroundPatch: React.FC<{id: string; cam: Cam3; pts: V3[]; color: string; o: number; soft?: number; screen?: boolean; /** it dies away from the first point to the second */ fade?: [V3, V3]}> = ({id, cam, pts, color, o, soft = 14, screen = true, fade}) => {
  const q = pts.map((p) => projectPoint(cam, p)); if (q.some((a) => a.depth < 0.3) || o <= 0.003) return null;
  const g = fade && fade.map((p) => projectPoint(cam, p));
  return <g style={screen ? {mixBlendMode: 'screen'} : undefined} opacity={o}><defs><filter id={id} x="-40%" y="-80%" width="180%" height="260%"><feGaussianBlur stdDeviation={soft} /></filter>{g && <linearGradient id={`${id}g`} gradientUnits="userSpaceOnUse" x1={g[0].x} y1={g[0].y} x2={g[1].x} y2={g[1].y}><stop offset="0" stopColor={color} /><stop offset="0.45" stopColor={color} stopOpacity={0.42} /><stop offset="1" stopColor={color} stopOpacity={0} /></linearGradient>}</defs><path d={`M ${q.map((a) => `${f1(a.x)} ${f1(a.y)}`).join(' L ')} Z`} fill={g ? `url(#${id}g)` : color} filter={`url(#${id})`} /></g>;
};
/** a puddle in the yard: it holds the pale night sky and, near the door, a broken streak of the warm light. `at` = its middle, rx / rz its half sizes (m) */
export const Puddle: React.FC<{id: string; cam: Cam3; at: V3; rx: number; rz: number; t: number; warm?: number}> = ({id, cam, at, rx, rz, t, warm = 0}) => {
  const q = Array.from({length: 36}, (_, i) => { const a = (i / 36) * Math.PI * 2, r = 1 + 0.13 * Math.sin(a * 3 + at[0]) + 0.08 * Math.sin(a * 5 + at[2]); return projectPoint(cam, [at[0] + Math.cos(a) * rx * r, 0.012, at[2] + Math.sin(a) * rz * r]); });
  if (q.some((a) => a.depth < 0.5)) return null;
  const ys = q.map((a) => a.y), xs = q.map((a) => a.x), y0 = Math.min(...ys), y1 = Math.max(...ys), x0 = Math.min(...xs), x1 = Math.max(...xs), d = `M ${q.map((a) => `${f1(a.x)} ${f1(a.y)}`).join(' L ')} Z`, h = y1 - y0, w = x1 - x0;
  // THE REFLECTION: one soft streak of light with uneven edges that breathe, broken by a few thin dark ripples of unequal width at unequal distances (never even bars)
  const cx = x0 + w * 0.52, N = 30, edge = (g: 1 | -1) => Array.from({length: N + 1}, (_, i) => { const u = i / N, k = g > 0 ? 0 : 5.3, wob = 0.34 * Math.sin(u * 9.5 + t * 1.5 + k) + 0.26 * Math.sin(u * 21 - t * 2.3 + 2 * k) + 0.16 * Math.sin(u * 39 + t * 3.1 + k); return `${f1(cx + w * 0.012 * Math.sin(u * 7 + t * 1.1) + g * w * (0.105 - 0.05 * u) * (1 + wob))} ${f1(y0 + h * u)}`; });
  const streak = `M ${edge(-1).join(' L ')} L ${edge(1).reverse().join(' L ')} Z`;
  return <g><defs><filter id={`${id}b`} x="-30%" y="-10%" width="160%" height="120%"><feGaussianBlur stdDeviation="15 10" /></filter><filter id={`${id}c`} x="-10%" y="-60%" width="120%" height="220%"><feGaussianBlur stdDeviation="15 7" /></filter><clipPath id={id}><path d={d} /></clipPath><linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3E5277" /><stop offset="1" stopColor="#232F48" /></linearGradient><linearGradient id={`${id}w`} gradientUnits="userSpaceOnUse" x1="0" y1={f1(y0)} x2="0" y2={f1(y1)}><stop offset="0" stopColor="#FFC27A" stopOpacity={0.85} /><stop offset="0.5" stopColor="#F0A255" stopOpacity={0.5} /><stop offset="1" stopColor="#D98A45" stopOpacity={0.08} /></linearGradient></defs>
    <path d={d} fill={`url(#${id}g)`} opacity={0.72} stroke="#151E32" strokeWidth={2.5} strokeOpacity={0.45} />
    <g clipPath={`url(#${id})`}>
      {warm > 0 && <><path d={streak} fill={`url(#${id}w)`} opacity={Math.min(1, warm)} filter={`url(#${id}b)`} />
        <g filter={`url(#${id}c)`}>{Array.from({length: 6}, (_, i) => { const u = (i + 0.3 + 0.75 * h1(i * 5.1 + at[2])) / 6.6, yy = y0 + h * u + 2.5 * Math.sin(t * 1.9 + i * 2.2), l = w * (0.045 + 0.06 * h1(i * 2.3 + 1)), xx = cx + w * 0.085 * (i % 2 ? 1 : -1) * (0.55 + 0.6 * h1(i * 3.7 + 2)) + w * 0.012 * Math.sin(t * 1.3 + i); return <ellipse key={i} cx={f1(xx)} cy={f1(yy)} rx={f1(l)} ry={f1(Math.max(2.2, h * (0.012 + 0.02 * h1(i * 7.7))))} fill="#2C3C5B" opacity={0.5} />; })}</g></>}
      {/* rings where drops fall into it */}
      <g fill="none" stroke="#9DB4D8">{Array.from({length: 8}, (_, i) => { const per = 0.9 + 0.5 * h1(i * 3.3), ph = t / per + h1(i * 5.9), c = Math.floor(ph), a = ph - c, rr = w * (0.012 + 0.075 * a); return <ellipse key={i} cx={f1(x0 + w * (0.12 + 0.76 * h1(i * 7 + c * 1.9)))} cy={f1(y0 + h * (0.2 + 0.6 * h1(i * 11 + c * 2.7)))} rx={f1(rr)} ry={f1((rr * h) / w)} strokeWidth={2.2} opacity={0.5 * (1 - a) * Math.min(1, a * 8)} />; })}</g>
    </g></g>;
};
/** the light that comes under the shut door: a thin fan on the wet stone. `k` its strength */
export const UnderDoorLight: React.FC<{cam: Cam3; k: number; reach?: number}> = ({cam, k, reach = 1.5}) => (
  <g>
    <GroundPatch id="fdu1" cam={cam} pts={[[-0.5, 0.055, 0.0], [0.5, 0.055, 0.0], [0.72, 0.055, reach], [-0.72, 0.055, reach]]} color="#E08A34" o={0.75 * k} soft={16} fade={[[0, 0.05, 0], [0, 0.05, reach]]} />
    <GroundPatch id="fdu2" cam={cam} pts={[[-0.48, 0.055, 0.0], [0.48, 0.055, 0.0], [0.54, 0.055, 0.42], [-0.54, 0.055, 0.42]]} color="#FFC873" o={0.85 * k} soft={8} />
  </g>
);
/** the light that falls out of the OPEN door into the rain */
export const DoorSpill: React.FC<{cam: Cam3; k: number}> = ({cam, k}) => (
  <g>
    <GroundPatch id="fds1" cam={cam} pts={[[-0.5, 0.03, 0.1], [0.5, 0.03, 0.1], [0.55, 0.03, 3.6], [-2.1, 0.03, 3.6]]} color="#D8853A" o={0.85 * k} soft={26} fade={[[0, 0, 0.1], [-0.8, 0, 3.5]]} />
    <GroundPatch id="fds2" cam={cam} pts={[[-0.48, 0.05, 0.05], [0.48, 0.05, 0.05], [0.5, 0.05, 1.3], [-0.95, 0.05, 1.3]]} color="#FFB45E" o={0.6 * k} soft={16} />
  </g>
);

/* ------------------------------------------------------------------------------------------------ 2D: bread, drops on the man */
/** the same loaf in the hands: seen a little from above. (x, y) = its middle, `r` = its half width in px. `bite` = a torn-off piece at its left */
export const Loaf2: React.FC<{x: number; y: number; r: number; rot?: number; torn?: boolean; /** flatter when seen from lower (1 = as in the hands) */ flat?: number}> = ({x, y, r, rot = 0, torn, flat = 1}) => {
  const ink = Math.max(3.5, r * 0.055), top = torn ? 'M -46 -34 C -20 -52 40 -50 74 -34 C 104 -18 104 10 74 22 C 40 36 -8 38 -34 28 L -26 14 L -44 6 L -30 -8 L -52 -18 Z' : 'M -100 0 C -100 -30 -52 -46 0 -46 C 52 -46 100 -30 100 0 C 100 24 52 40 0 40 C -52 40 -100 24 -100 0 Z';
  return (
    <g transform={`translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)}) scale(${(r / 100).toFixed(4)} ${((r * flat) / 100).toFixed(4)})`} strokeLinejoin="round" strokeLinecap="round">
      <path d={torn ? 'M -34 28 C -8 38 40 36 74 22 C 104 10 104 -4 98 -12 L 98 6 C 96 30 50 54 0 54 C -16 54 -28 48 -34 28 Z' : 'M -100 0 C -100 24 -52 40 0 40 C 52 40 100 24 100 0 L 98 18 C 92 42 48 58 0 58 C -48 58 -92 42 -98 18 Z'} fill="#A8713A" stroke={INK} strokeWidth={(ink * 100) / r} />
      <path d={top} fill="#D9A863" stroke={INK} strokeWidth={(ink * 100) / r} />
      <path d="M -10 -34 C 24 -40 58 -32 74 -18" fill="none" stroke="#F0CF92" strokeWidth={7} opacity={0.8} />
      {[[18, -8, 11], [46, 8, 8], [-6, 14, 9], [30, 20, 6], [60, -14, 6], ...(torn ? [] : [[-48, -10, 10], [-62, 12, 7], [-28, -24, 7]])].map(([a, b, s], i) => <ellipse key={i} cx={a} cy={b} rx={s} ry={s * 0.5} fill="#8E5A2C" opacity={0.55} />)}
      {torn && <path d="M -34 28 L -26 14 L -44 6 L -30 -8 L -52 -18 L -46 -34 L -34 -30 L -38 -16 L -18 -6 L -30 6 L -14 16 L -20 30 Z" fill="#F3DFB4" stroke={INK} strokeWidth={(ink * 60) / r} />}
    </g>
  );
};
/** a thumb laid over the rim of the loaf (the fingers are under it). (x, y) = its tip, `rot` = the way it points, `L` px long */
/** version 2 (2026-12-29, two blind hand reviewers: "the thumb looks laid on top; its thick lines stop dead mid-hand"): the root of the thumb runs out into
 *  the hand. Its skin fades into the hand's skin, and each ink line thins to a point instead of ending blunt. The first cut draws the old thumb. */
const ThumbSoft: React.FC<{x: number; y: number; rot: number; L: number; skin: string; shade: string}> = ({x, y, rot, L, skin, shade}) => {
  const id = `thb${React.useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <g transform={`translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)}) scale(${(L / 100).toFixed(3)})`} strokeLinejoin="round" strokeLinecap="round">
      <defs><linearGradient id={`${id}g`} gradientUnits="userSpaceOnUse" x1={-114} y1={0} x2={-70} y2={0}><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#fff" stopOpacity="1" /></linearGradient>
        <mask id={`${id}m`} maskUnits="userSpaceOnUse" x={-130} y={-50} width={160} height={100}><rect x={-130} y={-50} width={160} height={100} fill={`url(#${id}g)`} /></mask></defs>
      <g mask={`url(#${id}m)`}><path d="M -114 -21 C -70 -30 -34 -26 -10 -18 C 6 -12 6 12 -10 17 C -34 25 -72 28 -114 23 Z" fill={skin} /><path d="M -90 18 C -64 21 -34 18 -12 11" fill="none" stroke={shade} strokeWidth={9} /></g>
      <path d="M -78.3 -25.9 C -52.75 -27.75 -28 -24 -10 -18 C 6 -12 6 12 -10 17 C -28 23 -53.9 26.2 -79.2 25.7" fill="none" stroke={INK} strokeWidth={9} />
      <path d="M -78.3 -30.4 C -92 -28.6 -104 -25 -116 -19.6 C -103 -20.6 -91 -21.2 -78.3 -21.4 Z M -79.2 30.2 C -93 30 -105 27.6 -116 22.6 C -104 22.4 -92 21.8 -79.2 21.2 Z" fill={INK} stroke="none" />
      <path d="M -50 -20 q 5 8 1 17" fill="none" stroke={shade} strokeWidth={5} /><path d="M -16 -9 C -6 -9 -5 5 -16 6 C -26 5 -26 -8 -16 -9 Z" fill={mixHex(skin, '#FFE6D0', 0.4)} stroke={shade} strokeWidth={3} />
    </g>
  );
};
export const Thumb: React.FC<{x: number; y: number; rot: number; L: number; skin: string; shade: string}> = (p) => (useV2() ? <ThumbSoft {...p} /> : <ThumbOld {...p} />);
const ThumbOld: React.FC<{x: number; y: number; rot: number; L: number; skin: string; shade: string}> = ({x, y, rot, L, skin, shade}) => (
  <g transform={`translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)}) scale(${(L / 100).toFixed(3)})`} strokeLinejoin="round" strokeLinecap="round"><path d="M -104 -22 C -70 -30 -34 -26 -10 -18 C 6 -12 6 12 -10 17 C -34 25 -72 28 -104 24 Z" fill={skin} /><path d="M -104 -22 C -70 -30 -34 -26 -10 -18 C 6 -12 6 12 -10 17 C -34 25 -72 28 -104 24" fill="none" stroke={INK} strokeWidth={9} /><path d="M -96 17 C -66 21 -34 18 -12 11" fill="none" stroke={shade} strokeWidth={9} /><path d="M -50 -20 q 5 8 1 17" fill="none" stroke={shade} strokeWidth={5} /><path d="M -16 -9 C -6 -9 -5 5 -16 6 C -26 5 -26 -8 -16 -9 Z" fill={mixHex(skin, '#FFE6D0', 0.4)} stroke={shade} strokeWidth={3} /></g>
);
/** WATER ON HIM, in rig units round his feet: drops that gather at the hair ends, the beard, the elbow and the hem and fall; wet beads on the cloak. */
export const Drips: React.FC<{p: PP; hk?: number; t: number; hem?: boolean; dir?: 1 | -1}> = ({p, hk = 1.02, t, hem = true, dir = 1}) => {
  const S = p.scale * PK * hk, from: [number, number][] = [[-104 * dir, -520], [100 * dir, -530], [34 * dir, -470], [-92 * dir, -556], [-104 * dir, -300], ...(hem ? [[-70, -14], [10, -12], [84, -14]] as [number, number][] : [])];
  return (
    <g transform={`translate(${f1(p.x)} ${f1(p.y)}) scale(${S.toFixed(4)})`}>
      {from.map(([x, y], i) => { const per = 0.8 + 0.7 * h1(i * 3.3), a = (t / per + h1(i * 1.9)) % 1, g = Math.min(1, a / 0.55), fall = a < 0.55 ? 0 : (a - 0.55) / 0.45, yy = y + fall * fall * Math.min(300, -y); return <path key={i} d={`M ${f1(x)} ${f1(yy - 9 * g)} q ${f1(6 * g)} ${f1(11 * g)} 0 ${f1(15 * g)} q ${f1(-6 * g)} ${f1(-4 * g)} 0 ${f1(-15 * g)} Z`} fill="#DCEAFB" stroke="#7D97BD" strokeWidth={1.4} opacity={fall > 0.9 ? 0 : 0.95} />; })}
      {Array.from({length: 12}, (_, i) => <path key={`b${i}`} d={`M ${f1(lerp(-84, 92, h1(i * 2.7)))} ${f1(lerp(-330, -40, h1(i * 4.1)))} l -1 ${f1(7 + 9 * h1(i))}`} stroke="#BFD2EC" strokeWidth={3.2} strokeLinecap="round" opacity={0.42} />)}
    </g>
  );
};

/* ------------------------------------------------------------------------------------------------ 2D: the label */
export const RefLabel: React.FC<{text: string; y?: number; size?: number}> = ({text, y = 270, size = 46}) => (
  <div style={{position: 'absolute', left: 90, width: 900, top: y, textAlign: 'center'}}>
    <TextScan />
    <span data-txt="ref" data-g="ref" data-cap={String(CAP_RATIO.montserrat)} style={{fontFamily: FONT.caption, fontWeight: 800, fontSize: size, letterSpacing: 2, color: '#FFF3D2', WebkitTextStroke: '9px #141110', paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>{text}</span>
  </div>
);

/* ------------------------------------------------------------------------------------------------ the stage */
export type DoorP3 = {id: string; pos: V3; /** drawn as it is (a thing, a shape, a sheet of rain), with no light plan */ raw?: boolean; /** brightness only, never a tint: how dark this person stands (1 = as drawn) */ bright?: number; draw: (p: PP) => React.ReactNode};
/** ONE SHOT AT THE HOUSE. `light` 'lamp' = the clay lamp is the one light of the shot, 'night' = the wet night sky. `open` radians. */
export const DoorStage: React.FC<{t: number; cam: Cam3; seed: string; open: number; light: 'lamp' | 'night'; people: DoorP3[]; cut?: boolean; front?: React.ReactNode; ground?: React.ReactNode; over?: React.ReactNode; tableFront?: boolean; /** the table moved (metres) */ tableBy?: V3; /** the lamp stands elsewhere on that table (metres of the room) */ tableLamp?: V3; warm?: number; close?: boolean; inside?: boolean; /** the table is in the picture: the loaves that lie on it (the lamp is drawn with them) */ onTable?: V3[]; noTable?: boolean; /** no jar beside the door */ noJar?: boolean; dying?: Dying; children?: React.ReactNode}> =
  ({t, cam, seed, open, light, people, cut, front, ground, over, tableFront, tableBy, warm = 1, close, inside, onTable, noTable, noJar, tableLamp, dying, children}) => {
    const lampK = dying ? (1 - dying.cold) * (0.55 + 0.45 * Math.min(1, dying.size)) : 1, room = coldRoom(dying?.cold ?? 0);
    const lampAt: V3 = tableLamp ?? (tableBy ? [LAMP[0] + tableBy[0], LAMP[1], LAMP[2] + tableBy[2]] : LAMP);
    const PLt = paintedRig(NIGHT), plan = light === 'lamp' ? lightPlan3({cam, lamp: {kind: 'lamp', at: [lampAt[0], lampAt[1] + 0.12, lampAt[2]], n: 6}, t}) : lightPlan3({cam, key: [0.3, 0.8, 0.75], kind: 'moon', t});
    const chars: Char3[] = people.map((q) => q.raw ? {id: q.id, pos: q.pos, noShadow: true, render: q.draw}
      : {id: q.id, pos: q.pos, height: 1.75, noShadow: true, keyDir: charKey3(plan, q.pos, cam, KEY),
        render: (p) => <LampstandStyle people="2027" close={close}><Lit plan={plan} at={at3(cam, q.pos, 1.7)} shadow={false} dim={0} edge={2}><g style={q.bright !== undefined && q.bright < 0.995 ? {filter: `brightness(${q.bright.toFixed(3)})`} : undefined}>{q.draw(p)}</g></Lit></LampstandStyle>});
    const f = [0, 1, 2].map((i) => cam.target[i] - cam.pos[i]), fl = Math.hypot(...f) || 1;
    if (ground) chars.unshift({id: '_ground', pos: [0, 1, 2].map((i) => cam.pos[i] + (f[i] / fl) * 400) as V3, noShadow: true, render: () => ground});
    const table = noTable ? null : <TableSet by={tableBy} warm={lampK} lampAt={dying ? lampAt : undefined} />;
    return (
      <AbsoluteFill style={{background: '#141C30'}}>
        <LampstandStyle people="2027" close={close}>
          <Wrap t={t} seed={seed} grade="neutral" particles={null}>
            <AbsoluteFill>
              <Over><NightSky t={t} /></Over>
              <Stylized3DEnvironment t={t} camera={{...cam, far: 120} as never} transparent light={{...PLt.light, shadows: false}}
                set={<group>
                  <PaintedWorld preset={NIGHT} t={t}><Yard cut={cut} warm={warm} shut={open < 0.03 && !(inside && !cut) ? 1 : 0} noJar={noJar} inside={inside} />{!inside && open < 0.4 && !cut && <Leaf open={open} />}</PaintedWorld>
                  <PaintedWorld preset={room} t={t}><Room t={t} cut={cut} warm={warm * lampK} stops={inside && !cut} lampAt={lampAt} glow={inside && !cut && !noTable} />{(inside || cut || open >= 0.4) && <Leaf open={open} />}{!tableFront && table}</PaintedWorld>
                </group>}
                foreground={front || tableFront ? <PaintedWorld preset={room} t={t}>{tableFront && table}{front}</PaintedWorld> : undefined}
                characters={chars} />
              {(over || onTable) && <Over>{onTable && <TableTop cam={cam} t={t} loaves={onTable} lamp={lampAt} dying={dying} />}{over}</Over>}
            </AbsoluteFill>
            {children}
          </Wrap>
        </LampstandStyle>
      </AbsoluteFill>
    );
  };
