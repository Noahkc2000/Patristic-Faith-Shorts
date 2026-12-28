/* GROUP C of "faith": the hungry man at the door (James 2:15-16). Shots 18, 19, 20, 21, 22, 27, 30. The house, the lamp, the table, the
   bread and the rain are in FaithDoor.tsx; the people in FaithCast.tsx. Every time comes from a spoken word. No captions, no sound here.
     18  outside, night, rain: he knocks three times on the shut door
     19  from inside: the door opens and the lamp's light falls on his face; the rain behind him
     20  from INSIDE the warm room: the householder pats his arm, takes the edge of the door and shuts it ("door"); the leaf covers the man until only boards
         are left; the lamp and three loaves stand on the table beside him
     21  outside, wide: the shut door, a line of light under it; his hand sinks. JAMES 2:16
     22  two dim shadows in the dark yard behind him; on "shudder" the line of light grows and they shrink back. JAMES 2:19
     27  the door stands open; on "gave" the loaf goes from the householder's hands into his
     30  at the table by the lamp: he has eaten, and his chest rises with one long breath, full on "breathe" */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {V3} from '../engine/Stylized3DEnvironment';
import {projectPoint, type Cam3} from '../engine/camera/Lens';
import {CUT, at, shotEnd} from './faithTimes';
import {FAITH_BODY, HOUSEHOLDER, HUNGRY, HungryMan, Householder} from './FaithCast';
import {INK, h1, lerp, mixHex, type Pt} from './FaithPaper';
import {DOOR, DoorSpill, DoorStage, Drips, GroundSplash, LOAF_R, LOAVES, Loaf2, PK, Puddle, RainFall, RefLabel, TABLE, TABLE_H, Thumb, UnderDoorLight, aim, clamp01, f1, leafPoint, px, sm, type PP} from './FaithDoor';

import {ASK, Bunch, FIST, EDGE, FLAT, HeldPiece, OVER, UNDER, arms, dirOf, farReach, hang, seen, sideReach, toArm, type Arm} from './FaithDoorHands';

const W = {
  knock: [at('knocks', 52), at('knocks', 52) + 0.28, at('knocks', 52) + 0.56], cold: at('cold', 53.9), wish: at('wish', 55.5), well: at('well', 55.9), shut: at('shut', 56.5), door: at('door', 57),
  good: at('good', 58), that: at('that', 58.4), enough: at("isn't enough", 59), demons: at('demons', 61), shudder: at('shudder', 63), hungry: at('hungry', 79), gave: at('gave', 80), food: at('food', 81),
  nothing: at('nothing', 88), breathe: at('breathe', 90),
};
const HK = {man: PK * FAITH_BODY.hungry.heightK, host: PK * FAITH_BODY.householder.heightK};
/** a point of the picture in the rig units of a man who stands at `p` */
const loc = (q: Pt, p: PP, hk: number): Pt => [(q[0] - p.x) / (p.scale * hk), (q[1] - p.y) / (p.scale * hk)];
const mixP = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
/** his right fist holds the wet cloak shut over his chest: the back of the hand to us, the thumb on top */
const CLOAK: Arm = {E: [-74, -312], H: [6, -330], roll: 30, pose: FIST};
/** the cloak in that fist, its two edges pulled together */
const bunch = (o: {low?: boolean; inkOut?: boolean; inkIn?: boolean; wide?: boolean; o?: number} = {}) => <Bunch {...o} cloth={mixHex(HUNGRY.himation as string, '#1E1A18', 0.34)} tunic={mixHex(HUNGRY.robeShade as string, '#1E1A18', 0.34)} />;
const rigP = (p: PP) => ({x: p.x, y: p.y, scale: p.scale * PK});
const MAN_AT: V3 = [-0.12, 0, 0.74];
/** the hungry man, three quarters, with his FAR arm raised. The rig lays a raised far sleeve over the beard; here the head and the beard are drawn once more on top
 *  (the same man, the same second, his arm down, cut to the outline of the beard), so the arm comes out from behind it */
const BEARD = 'M -180 -800 L 180 -800 L 180 -486 L 112 -478 L 96 -442 L 80 -450 L 57 -423 L 44 -426 L 26 -436 L 12 -443 L -14 -466 L -36 -480 L -180 -480 Z', BEARD_EDGE = 'M 10 -445 C 22 -439 34 -430 44 -427 C 50 -425 54 -424 57 -424 C 62 -434 72 -445 80 -451';
const ACT18 = [[0, 'concern']], ACT21 = [[0, 'sad']];
const ArmBehindBeard: React.FC<{id: string; p: PP; far: Arm; /** how far this head stands from where the outline was measured, rig units */ dx?: number; props: React.ComponentProps<typeof HungryMan>}> = ({id, p, far, dx = 0, props}) => (
  <g>
    <defs><clipPath id={id}><path d={BEARD} transform={`translate(${f1(p.x)} ${f1(p.y)}) scale(${(p.scale * HK.man).toFixed(4)}) translate(${dx} 0)`} /></clipPath></defs>
    <HungryMan {...props} {...arms(CLOAK, far)} hold={{l: bunch()} as never} />
    <g clipPath={`url(#${id})`}><HungryMan {...props} shadow={false} {...arms(CLOAK, hang(1))} /></g>
    {far.H[1] < -318 && <path d={BEARD_EDGE} transform={`translate(${f1(p.x)} ${f1(p.y)}) scale(${(p.scale * HK.man).toFixed(4)}) translate(${dx} 0)`} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />}
  </g>
);
/* ============================================================================================================ SHOT 18 */
const Shot18: React.FC<{t: number}> = ({t}) => {
  const k = sm(CUT[18] - 0.6, CUT[19] + 0.5, t), cam = aim([lerp(5.0, 4.7, k), 1.55, lerp(4.7, 4.35, k)], [0, 1.0, 0.42], 545, 690, 34.6);
  const raise = sm(CUT[18] - 0.1, W.knock[0] - 0.18, t);
  // three knocks: the fist draws back from the boards (which is to the LEFT from this side), the elbow bends, and it lands on the beat
  const back = W.knock.reduce((a, q) => Math.max(a, t < q ? sm(q - 0.2, q - 0.09, t) * (1 - sm(q - 0.07, q, t)) : 0), 0);
  return (
    <DoorStage t={t} cam={cam} seed="f18" open={0} light="night"
      ground={<><Puddle id="pu18" cam={cam} at={[1.5, 0, 1.3]} rx={0.5} rz={0.5} t={t} warm={0.8} /><UnderDoorLight cam={cam} k={1} /><GroundSplash t={t} cam={cam} x={[-3, 2]} z={[0.7, 4]} /><RainFall t={t} seed={1} /></>}
      people={[{id: 'man', pos: MAN_AT, bright: 0.74, draw: (p) => {
        const up = farReach(34, [240 - 42 * back, -460 + 10 * back], {roll: 0, flex: -6 - 10 * back, pose: FIST}), r = toArm({...hang(1), pose: FIST}, up, raise, 0);
        return <><ArmBehindBeard id="bd18" dx={37} p={p} far={r} props={{...rigP(p), t: t + 0.5, seed: 5, wet: 1, turned: 34, acting: ACT18 as never}} /><Drips p={p} t={t} /></>;
      }}]}
      over={<RainFall t={t} near seed={2} />} />
  );
};

/* ============================================================================================================ SHOT 19 */
/** draws its children only where the doorway shows them: inside both ends of the hole in the wall, and not where the door leaf stands before them */
const ThroughDoor: React.FC<{id: string; cam: Cam3; open: number; children: React.ReactNode}> = ({id, cam, open, children}) => {
  const quad = (pts: V3[]) => `M ${pts.map((q) => { const a = px(cam, q); return `${f1(a[0])} ${f1(a[1])}`; }).join(' L ')} Z`, T = DOOR.t / 2, a = DOOR.w / 2;
  const hole = (z: number, i = 0) => quad([[-a + i, i, z], [a - i, i, z], [a - i, DOOR.h - 1.7 * i, z], [-a + i, DOOR.h - 1.7 * i, z]]), lf = (r: number, y: number, f: 1 | -1) => leafPoint(open, r, y, f);
  if (open < 0.025) return null;   // shut: not one line of him or of the night
  const faces = [1, -1].map((f) => quad([lf(0, 0.05, f as 1), lf(0.983, 0.05, f as 1), lf(0.983, 1.95, f as 1), lf(0, 1.95, f as 1)])).concat(quad([lf(0.983, 0.05, 1), lf(0.983, 0.05, -1), lf(0.983, 1.95, -1), lf(0.983, 1.95, 1)]));
  return (
    <g>
      <defs><clipPath id={`${id}n`}><path d={hole(-T)} /></clipPath><clipPath id={`${id}f`}><path d={hole(T, 0.055)} /></clipPath>
        <mask id={`${id}m`} maskUnits="userSpaceOnUse" x={-600} y={-600} width={2280} height={3120}><rect x={-600} y={-600} width={2280} height={3120} fill="#fff" />{faces.map((d, i) => <path key={i} d={d} fill="#000" stroke="#000" strokeWidth={2} />)}</mask></defs>
      <g mask={`url(#${id}m)`}><g clipPath={`url(#${id}n)`}><g clipPath={`url(#${id}f)`}>{children}</g></g></g>
    </g>
  );
};
const Shot19: React.FC<{t: number}> = ({t}) => {
  const cam = aim([1.0, 1.5, -4.3], [-0.12, 1.32, 0.56], 560, 660, 23.5), open = lerp(1.03, 1.12, sm(CUT[19] - 0.12, CUT[19] + 0.75, t)), lit = sm(CUT[19], CUT[19] + 0.6, t);
  const up = sm(CUT[19] + 0.25, CUT[19] + 0.7, t);
  return (
    <DoorStage t={t} cam={cam} seed="f19" open={open} light="lamp" inside noTable
      people={[
        {id: 'rainB', pos: [-0.1, 0, 3], raw: true, draw: () => <ThroughDoor id="td19a" cam={cam} open={open}><RainFall t={t} seed={3} slant={9} /><RainFall t={t} seed={7} slant={9} near o={0.7} /></ThroughDoor>},
        {id: 'man', pos: [-0.12, 0, 0.56], bright: lerp(0.66, 1, lit), draw: (p) => <ThroughDoor id="td19b" cam={cam} open={open}>
          <HungryMan {...rigP(p)} t={t} seed={5} wet={1} turned={-30} armsBehind={{l: true}} {...arms({E: [-60, -310], H: [-90, -322], roll: -150, pose: ASK}, {E: [74, -312], H: [-6, -330], roll: 30, pose: FIST})} hold={{r: <g transform="scale(-1 1)">{bunch({inkOut: true, wide: true})}</g>} as never} pitch={lerp(0.5, -0.12, up)} acting={[[0, 'concern'], [CUT[19] + 0.5, 'gentle']] as never} />
          <Drips p={p} t={t} hem={false} dir={-1} /></ThroughDoor>},
      ]} />
  );
};

/* ============================================================================================================ SHOT 20 */
/** the second at which the leaf meets its frame (a whole frame): the sound of the door belongs here */
export const DOOR_SHUT = Math.round((W.door + 0.107) * 30) / 30;
/** SHOT 20, seen from INSIDE the room: the wall is whole, the night is only in the doorway. The householder (from the side) pats the man's shoulder, takes the
 *  free edge of the leaf and pulls it to; the leaf sweeps over the opening from the hinge at the right and covers the man until only boards are left. The lamp
 *  and the bread stand on the table beside him all the time. */
const Shot20: React.FC<{t: number}> = ({t}) => {
  const cam = aim([1.0, 1.1, -4.3], [-0.12, 1.1, 0.56], 705, 668, 54), DEG = 92, OPEN = 1.08;
  // his weight: he leans in for the edge of the leaf, then steps back and draws it with him
  const reachIn = sm(W.well + 0.1, W.well + 0.56, t), T0 = W.well + 0.55, u = clamp01((t - T0) / (DOOR_SHUT - T0)), swing = 1 - Math.pow(1 - Math.pow(u, 1.7), 1.2), open = OPEN * (1 - swing), draw = sm(T0 - 0.02, DOOR_SHUT + 0.04, t), rest = sm(DOOR_SHUT + 0.1, DOOR_SHUT + 0.46, t);
  const manPos: V3 = [-0.19, 0, 0.56], hostX = lerp(lerp(0.76, 0.42, reachIn), 0.95, draw), lean = lerp(lerp(2.5, 7, reachIn), 1.5 * (1 - rest), draw);
  // his feet: the near one goes in first, then the far one; the far one comes back first. Each is planted while the other moves (metres, + = toward the leaf)
  const st = (a: number, b: number, c: number, e: number) => { const i = sm(a, b, t), o = sm(c, e, t); return {x: lerp(lerp(0.76, 0.42, i), 0.95, o), lift: 15 * (Math.sin(Math.PI * i) + Math.sin(Math.PI * o))}; };
  const A0 = W.well + 0.08, nearF = st(A0, A0 + 0.32, T0 + 0.22, DOOR_SHUT + 0.04), farF = st(A0 + 0.2, T0 + 0.04, T0 + 0.05, T0 + 0.34), foot = (q: {x: number; lift: number}, o: number) => ({fwd: ((hostX - q.x) * 400) / HK.host + o, lift: q.lift, pitch: 0});
  const pat = [W.wish + 0.12, W.wish + 0.42].reduce((a, q) => Math.max(a, sm(q - 0.17, q - 0.08, t) * (1 - sm(q - 0.07, q, t))), 0);
  // the table stands beside him; from this side the bread is in front of the lamp, so it lies low and the flame is clear above it
  const by: V3 = [0.2, 0, 0.3], TX = TABLE[0] + by[0], TZ = TABLE[2] + by[2], loaves: V3[] = [[TX + 0.16, TABLE_H, TZ - 0.2], [TX - 0.13, TABLE_H, TZ - 0.24], [TX + 0.02, TABLE_H + 0.055, TZ - 0.21]];
  return (
    <DoorStage t={t} cam={cam} seed="f20" open={open} light="lamp" inside tableFront tableBy={by} tableLamp={[TX - 0.12, TABLE_H + 0.08, TZ + 0.2]} onTable={loaves} warm={1.1}
      people={[
        {id: 'rainB', pos: [-0.1, 0, 3], raw: true, draw: () => <ThroughDoor id="td20a" cam={cam} open={open}><RainFall t={t} seed={4} slant={9} /><DoorSpill cam={cam} k={1 - swing} /><RainFall t={t} seed={7} slant={9} near o={0.55} /></ThroughDoor>},
        {id: 'man', pos: manPos, bright: lerp(1, 0.7, swing), draw: (p) => <ThroughDoor id="td20b" cam={cam} open={open}>
          <HungryMan {...rigP(p)} t={t} seed={5} wet={1} turned={-30} {...arms(hang(-1), {E: [74, -312], H: [-6, -330], roll: 30, pose: FIST})} hold={{r: <g transform="scale(-1 1)">{bunch({inkOut: true})}</g>} as never} pitch={-0.1} acting={[[0, 'gentle'], [W.shut - 0.1, 'sad']] as never} />
          <Drips p={p} t={t} dir={-1} /></ThroughDoor>},
        {id: 'host', pos: [hostX, 0, -0.35], bright: 1, draw: (p) => {
          const m = projectPoint(cam, manPos), k0 = (Math.abs(m.y - projectPoint(cam, [manPos[0], 1, manPos[2]]).y) / 400) * HK.man;
          // a point of the picture in HIS units, the lean taken out (he turns about his feet)
          const un = (q: Pt): Pt => { const c = Math.cos(-lean * Math.PI / 180), s2 = Math.sin(-lean * Math.PI / 180), dx = q[0] - p.x, dy = q[1] - p.y; return loc([p.x + dx * c - dy * s2, p.y + dx * s2 + dy * c], p, HK.host); };
          const sh = un([m.x - 100 * k0, m.y - 350 * k0]), ed = un(px(cam, leafPoint(open, 0.985, 0.78, -1)));
          const go = sm(W.well + 0.1, T0 - 0.02, t), way = mixP([sh[0] - 80 - 14 * pat, sh[1] + 20 - 10 * pat], [ed[0] - lerp(48, 24, swing), ed[1] + 4], go), l0 = sideReach(DEG, [way[0], way[1] + 26 * Math.sin(Math.PI * go)], {roll: lerp(-30, -20, go), flex: 14 * (1 - go), dev: -6 * (1 - go), pose: [[-1, OVER], [T0 - 0.16, FLAT], [T0 - 0.05, EDGE], [DOOR_SHUT - 0.12, FLAT]]});
          const l = rest > 0 ? toArm(l0, hang(-1), rest, DOOR_SHUT + 0.18) : l0;
          return <g transform={`rotate(${lean.toFixed(3)} ${f1(p.x)} ${f1(p.y)})`}><Householder {...rigP(p)} t={t} seed={9} turned={DEG} life={{feet: {l: foot(nearF, 0), r: foot(farF, 0)}, handsGround: true}} {...arms(l, hang(1))} acting={[[0, 'warm']] as never} /></g>;
        }},
      ]} />
  );
};

/* ============================================================================================================ SHOT 21 */
const Shot21: React.FC<{t: number}> = ({t}) => {
  const cam = aim([6.6, 1.75, 6.9], [0, 1.05, 0.4], 560, 760, 32);
  const sink = sm(W.good - 0.02, W.good + 0.6, t), bow = sm(W.that + 0.5, W.that + 1.5, t), touch = px(cam, leafPoint(0, 0.36, 1.12));
  return (
    <DoorStage t={t} cam={cam} seed="f21" open={0} light="night"
      ground={<><Puddle id="pu21" cam={cam} at={[1.35, 0, 1.45]} rx={0.6} rz={0.55} t={t} warm={0.8} /><Puddle id="pv21" cam={cam} at={[0.3, 0, 3.1]} rx={0.42} rz={0.3} t={t} /><UnderDoorLight cam={cam} k={1} /><GroundSplash t={t} cam={cam} x={[-4, 3]} z={[0.7, 5]} n={64} /><RainFall t={t} seed={6} /></>}
      people={[{id: 'man', pos: MAN_AT, bright: 0.74, draw: (p) => {
        const on = loc(touch, p, HK.man), flat: Arm = {E: [on[0] - 58, on[1] + 66], H: [on[0] - 14, on[1]], roll: 8, dev: -28, pose: FLAT};
        return <><ArmBehindBeard id="bd21" p={p} far={toArm(flat, hang(1), sink, W.good + 0.16)} props={{...rigP(p), t, seed: 5, wet: 1, turned: 34, pitch: 0.75 * bow, acting: ACT21 as never}} /><Drips p={p} t={t} /></>;
      }}]}
      over={<RainFall t={t} near seed={8} />}>
      {t < W.enough - 0.1 && <RefLabel text="JAMES 2:16" />}
    </DoorStage>
  );
};

/* ============================================================================================================ SHOT 22 */
/** A SHADOW THAT IS NOBODY: a low, broad drift of dark, like smoke lying on the ground; no head, no limb, no face. (x, y) = its foot, `w` px wide. */
const Shade: React.FC<{id: string; x: number; y: number; w: number; t: number; seed: number; shiver: number; shrink: number}> = ({id, x, y, w, t, seed, shiver, shrink}) => {
  const k = 1 - 0.42 * shrink, top = y - 0.8 * w * k;
  return (
    <g opacity={0.92 - 0.3 * shrink}>
      <defs>
        <filter id={id} x="-60%" y="-60%" width="220%" height="220%" colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation={24} /></filter>
        <linearGradient id={`${id}g`} gradientUnits="userSpaceOnUse" x1={0} y1={top} x2={0} y2={y}><stop offset="0" stopColor="#0A0E1C" stopOpacity={0} /><stop offset="0.5" stopColor="#070A15" stopOpacity={0.72} /><stop offset="0.85" stopColor="#04060D" stopOpacity={0.95} /><stop offset="1" stopColor="#04060D" stopOpacity={0.6} /></linearGradient>
      </defs>
      <g filter={`url(#${id})`} fill={`url(#${id}g)`}>{Array.from({length: 11}, (_, i) => {
        const u = i / 10 - 0.5, tw = shiver * Math.sin(t * 88 + i * 2.1) * 0.014 * w, sway = 0.03 * w * Math.sin(t * (0.9 + 0.5 * h1(seed + i)) + i * 1.7);
        const hh = w * (0.13 + 0.2 * (1 - 4 * u * u) * (0.45 + 0.55 * h1(seed * 3 + i))) * k * (1 + 0.06 * Math.sin(t * 1.3 + i));
        return <ellipse key={i} cx={x + u * w * k + sway + tw - 0.2 * w * shrink} cy={y - hh * 0.9 - 0.06 * w * h1(seed + i * 5)} rx={w * (0.12 + 0.06 * h1(seed + i * 7)) * k} ry={hh} />; })}</g>
    </g>
  );
};
/** the z at which a point with this x stands at the picture's `sx` */
const zAt = (cam: Cam3, x: number, sx: number) => { let a = 0.2, b = 9; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (projectPoint(cam, [x, 0, m]).x > sx) a = m; else b = m; } return (a + b) / 2; };
const Shot22: React.FC<{t: number}> = ({t}) => {
  const k = sm(CUT[22] - 1.2, shotEnd(22) + 1.2, t), cam = aim([5.9, 1.5, lerp(3.4, 2.5, k)], [-0.12, 1.02, 0.8], lerp(690, 712, k), 698, 35.3);
  const shiver = sm(W.shudder - 0.04, W.shudder + 0.05, t) * (1 - sm(W.shudder + 0.4, W.shudder + 0.6, t)), shrink = sm(W.shudder + 0.1, W.shudder + 0.7, t), glow = 1 + 0.5 * sm(W.shudder - 0.12, W.shudder + 0.25, t);
  const mid = aim([5.9, 1.5, 2.95], [-0.12, 1.02, 0.8], 701, 698, 35.3), z1 = zAt(mid, -1.5, 385), z2 = zAt(mid, -2.2, 175);
  const seen = sm(CUT[22] - 0.4, CUT[22] + 0.5, t);
  return (
    <DoorStage t={t} cam={cam} seed="f22" open={0} light="night" noJar warm={glow}
      ground={<><defs><radialGradient id="mist22"><stop offset="0" stopColor="#6C86B4" stopOpacity={0.62} /><stop offset="0.6" stopColor="#5A74A4" stopOpacity={0.3} /><stop offset="1" stopColor="#5A74A4" stopOpacity={0} /></radialGradient></defs><ellipse cx={230} cy={720} rx={480} ry={560} fill="url(#mist22)" />
        <Puddle id="pu22" cam={cam} at={[1.45, 0, 1.35]} rx={0.5} rz={0.5} t={t} warm={0.8 * glow} /><UnderDoorLight cam={cam} k={0.9 * glow} reach={1.3 + 0.8 * (glow - 1)} /><GroundSplash t={t} cam={cam} x={[-4, 3]} z={[0.7, 5]} n={50} /><RainFall t={t} seed={9} /></>}
      people={[
        {id: 'sh1', pos: [-1.5, 0, z1 + 0.16 * shrink], raw: true, draw: (p) => <g opacity={seen}><Shade id="shd1" x={p.x} y={p.y} w={p.scale * 470} t={t} seed={3} shiver={shiver} shrink={shrink} /></g>},
        {id: 'sh2', pos: [-2.2, 0, z2 + 0.12 * shrink], raw: true, draw: (p) => <g opacity={seen}><Shade id="shd2" x={p.x} y={p.y} w={p.scale * 430} t={t + 3} seed={8} shiver={shiver} shrink={shrink} /></g>},
        {id: 'man', pos: MAN_AT, bright: 0.76, draw: (p) => <><HungryMan {...rigP(p)} t={t} seed={5} wet={1} turned={34} pitch={0.4} {...arms(CLOAK, hang(1))} hold={{l: bunch()} as never} acting={[[0, 'sad']] as never} /><Drips p={p} t={t} /></>},
      ]}
      over={<RainFall t={t} near seed={10} />}>
      <RefLabel text="JAMES 2:19" />
    </DoorStage>
  );
};

/* ============================================================================================================ SHOT 27 */
const Shot27: React.FC<{t: number}> = ({t}) => {
  const k = sm(CUT[27] - 0.6, shotEnd(27) + 0.5, t), cam = aim([lerp(4.9, 4.55, k), 1.5, lerp(3.35, 3.1, k)], [0, 1.0, 0.72], 500, 675, 38);
  const hostPos: V3 = [0.02, 0, 0.3], manPos: V3 = [-0.05, 0, 1.14], P0 = projectPoint(cam, hostPos), P1 = projectPoint(cam, manPos);
  const pp = (P: V3): PP => { const a = projectPoint(cam, P), b = projectPoint(cam, [P[0], P[1] + 1, P[2]]); return {x: a.x, y: a.y, scale: Math.abs(a.y - b.y) / 400}; }, h = pp(hostPos), m = pp(manPos), S = m.scale * HK.man;
  // the loaf: near his own chest, then across on "gave", in the man's hands on "food"
  const go = sm(W.gave - 0.42, W.gave + 0.16, t), take = sm(W.gave + 0.3, W.food + 0.16, t), Sh = h.scale * HK.host, y1 = m.y - 326 * S;
  const A: Pt = [h.x - 82 * Sh, y1 + 6], M: Pt = [h.x - 136 * Sh, y1 - 8], B: Pt = [m.x + 150 * S, y1], loaf = mixP(mixP(A, M, go), B, take), R = LOAF_R * 400 * m.scale;
  const open2 = sm(CUT[27] + 0.05, CUT[27] + 0.65, t), leave = sm(W.gave + 0.34, W.food + 0.1, t), meet = sm(W.gave - 0.3, W.gave + 0.14, t), tL = W.gave + 0.32;
  // he gives with one hand, palm up under the loaf, the thumb over its rim; the other hangs. The man's far hand is there first, then his near hand closes on the rim
  // (the rig draws a raised arm DY units higher than it is asked for: its body stands on its soles, so the arms are asked for that much lower)
  const DY = 27, give = loc([loaf[0], loaf[1]], h, HK.host), got = loc([loaf[0], loaf[1]], m, HK.man), low = (a: Arm): Arm => ({...a, E: [a.E[0], a.E[1] + DY], H: [a.H[0], a.H[1] + DY]});
  const giveArm = seen(-34, 1, low({E: [Math.max(14, give[0] + 160), -322], H: [give[0] + 82, give[1] + 8], roll: 158, pose: UNDER})), hostR = leave > 0 ? toArm(giveArm, hang(1), leave, tL + 0.1) : giveArm;
  const farH: Pt = mixP([158, -312], [Math.min(158, got[0] - 6), got[1] + 16], meet), nearH: Pt = [got[0] - 82, got[1] + 14];
  const manR = toArm(hang(1), seen(34, 1, low({E: [70, -306], H: farH, roll: -150, pose: ASK})), open2, CUT[27] + 0.36);
  // a raised far arm passes behind his chest. While it hangs the rig does that by itself: asked for twice, the arm is drawn twice and a stray hand stays in the picture
  const farBehind = (a: Arm) => { const x = clamp01((-250 - a.H[1]) / 50); return x * x * (3 - 2 * x) > 0.65; };
  const manL = toArm(CLOAK, seen(34, -1, low({E: [-22, -314], H: nearH, roll: 160, pose: UNDER})), take, W.gave + 0.4);
  return (
    <DoorStage t={t} cam={cam} seed="f27" open={2.5} light="lamp" noJar warm={1.1}
      ground={<><DoorSpill cam={cam} k={1} /><Puddle id="pu27" cam={cam} at={[1.7, 0, 1.45]} rx={0.42} rz={0.5} t={t} warm={1} /><GroundSplash t={t} cam={cam} x={[-3, 2]} z={[1.2, 4]} n={40} /><RainFall t={t} seed={11} /></>}
      people={[
        {id: 'host', pos: hostPos, bright: 1, draw: (p) => <Householder {...rigP(p)} t={t} seed={9} turned={-34} {...arms({...hang(-1), H: [-84, -222]}, hostR)} acting={[[0, 'warm']] as never} />},
        {id: 'man', pos: manPos, bright: 0.94, draw: (p) => <><HungryMan {...rigP(p)} t={t} seed={5} wet={1} turned={34} pitch={0.3 * take} {...arms(manL, manR)} armsBehind={{r: farBehind(manR)}} hold={{l: t < W.gave + 0.36 ? bunch({low: false, inkIn: true, o: 1 - sm(W.gave + 0.17, W.gave + 0.36, t)}) : null} as never} acting={[[0, 'concern'], [W.gave + 0.1, 'relief']] as never} /><Drips p={p} t={t} /></>},
      ]}
      over={<g><Loaf2 x={loaf[0]} y={loaf[1]} r={R} rot={lerp(-3, 4, take)} />
        {t < tL && <Thumb x={loaf[0] + R * 0.46} y={loaf[1] + R * 0.06} rot={184} L={R * 0.68} skin={HOUSEHOLDER.skin} shade={HOUSEHOLDER.skinShade} />}
        {take > 0.9 && <Thumb x={loaf[0] - R * 0.46} y={loaf[1] + R * 0.08} rot={-4} L={R * 0.68} skin={HUNGRY.skin} shade={HUNGRY.skinShade} />}
        <RainFall t={t} near seed={12} o={0.7} /></g>} />
  );
};

/* ============================================================================================================ SHOT 30 */
/** SITTING ON THE MAT: the rig's body lowered to the floor, cut at the seat, and the crossed legs drawn as one lap of cloth. `drop` rig units. */
const Seated: React.FC<{id: string; p: PP; hk: number; drop?: number; cloth: string; breath?: number; lapFlip?: boolean; children: (q: PP) => React.ReactNode}> = ({id, p, hk, drop = 172, cloth, breath = 0, lapFlip, children}) => {
  const S = p.scale * hk, dark = mixHex(cloth, '#1B1410', 0.34), light = mixHex(cloth, '#E8C9A0', 0.18), g = `translate(${f1(p.x)} ${f1(p.y)}) scale(${lapFlip ? -S : S} ${S})`, w = 1 + 0.02 * breath, hh = 1 + 0.046 * breath, wy = p.y - 60 * S;
  return (
    <g>
      <defs><clipPath id={id}><rect x={-400} y={-600} width={1900} height={p.y - 34 * S + 600} /></clipPath></defs>
      <ellipse cx={p.x} cy={p.y} rx={196 * S} ry={26 * S} fill="#1A0F08" opacity={0.5} />
      <g clipPath={`url(#${id})`}><g transform={`translate(${f1(p.x)} ${f1(wy)}) scale(${w.toFixed(4)} ${hh.toFixed(4)}) translate(${f1(-p.x)} ${f1(-wy)})`}>{children({...p, y: p.y + drop * S})}</g></g>
      <g transform={g} strokeLinejoin="round" strokeLinecap="round">
        <path d="M -178 -8 C -196 -34 -176 -66 -138 -82 C -104 -98 -70 -104 -30 -98 C 0 -90 34 -96 70 -102 C 112 -104 154 -84 178 -58 C 196 -36 190 -10 170 -4 C 110 6 -120 8 -178 -8 Z" fill={cloth} stroke={INK} strokeWidth={7.5} />
        <path d="M -178 -8 C -120 -34 -40 -40 20 -30 C 90 -26 150 -30 186 -38 C 190 -18 184 -8 170 -4 C 110 6 -120 8 -178 -8 Z" fill={dark} opacity={0.7} />
        <path d="M -30 -98 C -20 -70 10 -46 62 -34 M 70 -102 C 50 -78 10 -58 -44 -46 M -138 -82 C -120 -66 -96 -56 -66 -52 M 178 -58 C 150 -52 126 -50 104 -52" fill="none" stroke={dark} strokeWidth={6} />
        <path d="M -128 -80 C -104 -92 -78 -96 -52 -94 M 84 -96 C 112 -96 140 -84 158 -68" fill="none" stroke={light} strokeWidth={6} opacity={0.7} />
      </g>
    </g>
  );
};
const Shot30: React.FC<{t: number}> = ({t}) => {
  const k = sm(CUT[30] - 1.5, CUT[31] + 1.5, t), cam = aim([lerp(4.85, 4.6, k), 1.15, -1.62], [0.1, 0.72, -1.2], 425, 740, 33.5);
  const swallow = sm(CUT[30] + 0.5, CUT[30] + 0.85, t);
  const manEat: Arm = {E: [-66, -312], H: [lerp(-38, -28, swallow), lerp(-356, -338, swallow)], roll: 158, pose: UNDER}, hostEat: Arm = {E: [78, -304], H: [26, -340], roll: 158, pose: UNDER};
  // one long breath: in from "nothing" to the top on "breathe", then slowly out
  const breath = t < W.breathe ? sm(W.nothing + 0.1, W.breathe, t) : 1 - 0.75 * sm(W.breathe + 0.12, W.breathe + 1.7, t);
  return (
    <DoorStage t={t} cam={cam} seed="f30" open={0} light="lamp" cut tableFront onTable={[[TABLE[0] + 0.12, TABLE_H, TABLE[2] - 0.02]]} warm={1.25} inside
      people={[
        {id: 'host', pos: [0.0, 0, -1.69], bright: 0.96, draw: (p) => <Seated id="st30h" p={p} hk={HK.host} cloth={HOUSEHOLDER.robe} lapFlip>{(q) => <Householder {...rigP(q)} t={t} seed={9} alive="breath" turned={-34} shadow={false} {...arms({E: [-104, -306], H: [-92, -226], roll: 30, pose: hang(1).pose}, hostEat)} hold={{r: <HeldPiece dir={dirOf(hostEat)} side={-1} skin={HOUSEHOLDER.skin} shade={HOUSEHOLDER.skinShade} />} as never} acting={[[0, 'warm']] as never} />}</Seated>},
        {id: 'man', pos: [0.05, 0, -0.98], bright: 1, draw: (p) => <Seated id="st30m" p={p} hk={HK.man} cloth={HUNGRY.himation as string} breath={breath}>{(q) => <HungryMan {...rigP(q)} t={t} seed={5} alive="breath" turned={34} shadow={false} pitch={lerp(0.34, -0.1, breath)} wet={1.5} {...arms(manEat, {E: [104, -306], H: [92, -226], roll: 30, pose: hang(1).pose})} hold={{l: <HeldPiece dir={dirOf(manEat)} side={1} skin={HUNGRY.skin} shade={HUNGRY.skinShade} />} as never} acting={[[0, 'relief']] as never} />}</Seated>},
      ]} />
  );
};

/** draws the right shot of group C for the video second `t`; nothing outside its shots */
export const C_SHOTS: [number, React.FC<{t: number}>][] = [[18, Shot18], [19, Shot19], [20, Shot20], [21, Shot21], [22, Shot22], [27, Shot27], [30, Shot30]];
export const FaithShotsC: React.FC<{t: number}> = ({t}) => {
  const hit = C_SHOTS.find(([n]) => t >= CUT[n] - 1e-4 && t < shotEnd(n) - 1e-4);
  if (!hit) return null;
  const S = hit[1];
  return <AbsoluteFill><S t={t} /></AbsoluteFill>;
};
