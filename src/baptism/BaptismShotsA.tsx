/* SHOTS of "baptism", 4.20 to 19.95 s (beats B02 to B05). Beat sheet: docs/baptism/beats.md; plan: docs/baptism/animatic.json v5.
   Every cut, hand and word is keyed to a word time (baptismTimes.ts).

   HAND-OVER at CUT.c6 (19.95 s), for the going-under that follows (all in the world of BaptismWorld.tsx: y 0 = the surface):
     Jesus  stands at END.jesus = [0.21, WAIST, 0.12] (where the bowed man knelt), front to us, JESUS_TUNIC (red tunic, belt), holy,
            hands low at His sides, chin a little down, eyes on the water, mouth closed.
     John   stands at END.john = [-0.62, WAIST, 0.0], on His right (screen-left), turned to Him (turn 0.6), drawn with <John>;
            his left hand (rig side `r`) lies on Jesus's near shoulder (handOnShoulder from the hand planner, 30 units nearer to him), the other arm hangs.
     Camera camWade(CUT.c6) (exported). Hour of the light: 'river'. */
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {LampRig} from '../engine/Lampstand';
import {frameExact} from '../engine/camera/CameraStd';
import type {Cam3} from '../engine/camera/Lens';
import type {V3} from '../engine/Stylized3DEnvironment';
import {armFor, handOnShoulder, rigProps, toLocal, toScreen, type Pt} from '../engine/hands/TwoHands';
import {HAND_SHAPES, type HandPose3} from '../characters/HandModel';
import {locoRig, planRoute, routeAt} from '../engine/motion/Locomotion';
import {Label, VerseCard} from '../engine/words/WordsKit';
import {INK, P3, bump, ease, mix, mixCam, scr} from '../nicholas/NicholasArt';
import {CUT, T, wordsB} from './baptismTimes';
import {JESUS, JESUS_TUNIC, JesusBack, John, Soldier, TaxMan} from './BaptismCast';
import {PP, RiverStage, WAIST, lids, on} from './BaptismOpen';
import {CLOAK_TREE, Wade, groundH} from './BaptismWorld';

type Shot = {from: number; C: React.FC<{t: number}>; name: string};
const still = {blinks: false, shadow: false, autoPose: false, darts: false, weight: false, life: {blink: 0}} as const;
const M2 = (a: Pt, b: Pt, k: number): Pt => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
const span = (t: number, a: number, b: number) => ease((t - a) / (b - a));
const face = (x: number, z: number, h = 1.38): V3 => [x, groundH(x, z) + h, z];

/* ------------------------------------------------------------------------------------------------ B02  empty hands */
const B2 = {jesus: [0.45, -1.7] as [number, number], tax: [1.2, -2.95] as [number, number], sol: [-0.62, -2.95] as [number, number]};
const camHands = (t: number): Cam3 => {
  const at = (H: number) => frameExact(0, face(...B2.jesus), H, 725, 13, -6, 34, 490) as Cam3;
  return mixCam(at(4.3), at(4.02), (t - CUT.c2) / (CUT.c3 - CUT.c2));                                  // a clear step wider and lower than picture B, then a slow creep in on the open hands
};
const EmptyHands: React.FC<{t: number}> = ({t}) => {
  const cam = camHands(t), up = span(t, CUT.c2 - 0.1, T.jesus2 + 0.2), sq = bump(t, T.jesus2 + 0.2, T.wash, 0.25);
  // the hands come a little forward and turn up, open: nothing in them. Elbows stay at the sides (never a shrug)
  const L = M2([-110, -258], [-122, -302], up), R = M2([110, -254], [119, -296], span(t, CUT.c2, T.jesus2 + 0.32));
  const th = {kind: 'open'} as const;
  const people: P3[] = [
    {id: 'taxc', pos: on(...B2.tax), draw: (p) => <TaxMan {...p} t={t} seed={21} {...still} acting={[[-1, 'ashamed']]} turn={-0.3} pitch={0.55 + 0.08 * sq} aim={[-0.3, 0.8]} facePost={lids(0.12)} />},
    {id: 'soldier', pos: on(...B2.sol), draw: (p) => <Soldier {...p} t={t} seed={22} {...still} acting={[[-1, 'sad', 0.7]]} turn={0.25} pitch={0.45 + 0.08 * sq} aim={[0.3, 0.7]} facePost={lids(0.08)} />},
    {id: 'jesus', pos: on(...B2.jesus), draw: (p) => <LampRig {...p} look={JESUS} t={t} seed={61} holy {...still} acting={[[-1, 'peaceful']]} turn={-0.12} pitch={0.2} aim={[-0.1, 0.55]} facePost={lids(0.03)}
      hands={{l: L, r: R}} elbows={{l: [-122, -330], r: [122, -330]}} trueHand={{l: {...th, point: 112, palm: [0, 74]}, r: {...th, point: 68, palm: [180, 74]}}} />},
  ];
  return <RiverStage t={t} cam={cam} seed="b2" people={people} />;
};

/* ------------------------------------------------------------------------------------------------ B03  John bars the way */
const PJ: V3 = [-0.6, WAIST, -0.5], PC: [number, number] = [0.4, -1.3];
/** the long line gets a second, closer framing where John turns the question round (nothing is held longer than about 4 s) */
export const CLOSER3 = T.and1 - 0.07;
const camOverJohn = (t: number): Cam3 => {
  const at = (H: number, x: number, yaw = 17, y = 930) => frameExact(0, face(...PC, 1.4), H, y, yaw, -5, 46, x) as Cam3;
  if (t >= CLOSER3) return mixCam(at(3.62, 742, 25, 965), at(3.5, 742, 25, 968), (t - CLOSER3) / (CUT.c4 - CLOSER3));   // "and you come to me?": closer
  return mixCam(at(4.62, 772), at(4.44, 775), (t - CUT.c3) / (CLOSER3 - CUT.c3));
};
/** John's right hand (screen-right seen from behind), by the words: up = stop · to his own chest · open toward Jesus */
const barHand = (t: number) => {
  const up = span(t, T.tries - 0.1, T.stop + 0.12), me = span(t, T.byYou - 0.32, T.byYou + 0.12), to = span(t, T.youCome - 0.28, T.come + 0.2);
  const H = M2(M2(M2([112, -230], [232, -512], up), [104, -412], me), [228, -432], to), E = M2(M2(M2([116, -318], [182, -402], up), [134, -316], me), [176, -356], to);
  return {H, E, up, me, to};
};
const BarsTheWay: React.FC<{t: number}> = ({t}) => {
  const cam = camOverJohn(t), w = scr(cam, [PJ[0], 0, PJ[2]]), q = barHand(t), nod = bump(t, T.toMe + 0.12, T.toMe + 0.42, 0.2);
  const th = q.to > 0.5 ? {kind: 'open', point: -24, palm: [-90, 30], mirror: true} : q.me > 0.5 ? {kind: 'rest', point: -140, mirror: true} : {kind: 'open', point: mix(80, -84, q.up), palm: [0, -86], mirror: true};
  const people: P3[] = [
    {id: 'jesus', pos: on(...PC), draw: (p) => <LampRig {...p} look={JESUS} t={t} seed={61} holy {...still} acting={[[-1, 'peaceful'], [T.need, 'gentle', 0.5]]} turn={-0.5} pitch={0.1 + 0.16 * nod} aim={[-0.5, 0.3]} facePost={lids(0.02)}
      hands={{l: [-106, -220], r: [105, -216]}} trueHand={{l: {kind: 'relaxed', roll: 30}, r: {kind: 'relaxed', roll: 30}}} />},
    {id: 'john', pos: PJ, noShadow: true, draw: (p) => <Wade id="b3" x={p.x} wl={w.y} w={116 * p.scale} s={p.scale} t={t}>
      <John {...p} back t={t} seed={33} holy {...still} feetHidden turn={0.3} tilt={mix(2, 5, q.me) - 3 * q.to} pitch={0.05} acting={[[-1, 'solemn']]} armsBehind={{r: true}}
        hands={{l: [-112, -224], r: q.H}} elbows={{r: q.E}} trueHand={{l: {kind: 'relaxed', roll: 30}, r: th as never}} /></Wade>},
  ];
  return <RiverStage t={t} cam={cam} seed="b3" people={people} stirs={[{x: PJ[0], z: PJ[2], k: 0.9}]} />;
};

/* ------------------------------------------------------------------------------------------------ B04 a  allow it now */
/** the reverse is filmed 0.9 m along the bank, where the trodden ramp is behind the camera and no clay face stands in the way */
const RJ: V3 = [0.7, PJ[1], PJ[2]], RC: [number, number] = [PC[0] + 1.06, PC[1]];   // and He stands a little to the side, so the air between their two hands is open
const camOverJesus = (t: number): Cam3 => {
  const at = (H: number, x: number) => frameExact(0, [RJ[0], WAIST + 1.4, RJ[2]], H, 1010, 200, 21, 48, x) as Cam3;
  return mixCam(at(3.6, 728), at(3.5, 724), (t - CUT.c4) / (CUT.c4b - CUT.c4));
};
const CLOSED_ON: HandPose3 = {...HAND_SHAPES.hug, grip: 0.6, flex: 12};
const AllowIt: React.FC<{t: number}> = ({t}) => {
  const cam = camOverJesus(t), w = scr(cam, [RJ[0], 0, RJ[2]]), jq = scr(cam, RJ), cq = scr(cam, on(...RC));
  const jp = {x: jq.x, y: jq.y, scale: jq.ppm / 400}, cp = {x: cq.x, y: cq.y, scale: cq.ppm / 400};
  // John's right hand (screen-left now) is where the last shot left it: open toward Jesus at the chest ("you come to me?"). ON "Allow"
  // His hand closes on that wrist, and on "it now" both go down together, the palm turning over as the arm sinks
  const come = span(t, T.allow - 0.4, T.allow + 0.06), low = span(t, T.allow + 0.2, T.now + 0.34), ask = bump(t, T.jesus3 - 0.1, T.jesus3 + 0.4, 0.35);
  const Hj = M2([-200 - 10 * ask, -424 - 8 * ask], [-156, -256], low), Ej = M2([-164, -350], [-130, -328], low), u = armFor(Hj, -1).u;
  const wrist = toScreen([Hj[0] - u[0] * 40, Hj[1] - u[1] * 40], jp), W = toLocal(wrist, cp), H = M2([140, -246], [W[0] - 24, W[1]], come);
  const people: P3[] = [
    {id: 'john', pos: RJ, noShadow: true, draw: (p) => <Wade id="b4" x={p.x} wl={w.y} w={116 * p.scale} s={p.scale} t={t}>
      <John {...p} t={t} seed={33} holy {...still} feetHidden acting={[[-1, 'concern', 0.8], [T.now, 'solemn']]} turn={-0.42} pitch={mix(0.02, 0.2, low)} tilt={-2} aim={[-0.7, mix(-0.15, 0.35, low)]} facePost={lids(0.06 * low)}
        hands={{l: Hj, r: [106, -222]}} elbows={{l: Ej}} trueHand={{l: {plan: [[0, 'open'], [T.allow + 0.3, 'relaxed']], roll: mix(-136, 30, low), point: mix(204, 100, low)}, r: {kind: 'relaxed', roll: 30}}} /></Wade>},
    {id: 'jesus', pos: on(...RC), draw: (p) => <JesusBack {...p} t={t} seed={61} holy {...still} acting={[[-1, 'peaceful']]} turn={0.25} pitch={0.08}
      armsBehind={{r: true}} hands={{l: [-106, -220], r: H}} elbows={{r: M2([126, -330], [148, -330], come)}} trueHand={{l: {kind: 'relaxed', roll: 30}, r: come > 0.55 ? {plan: [[0, CLOSED_ON]], palm: [40, -70], mirror: true} : come > 0.12 ? {kind: 'relaxed', roll: 30, mirror: true} : {kind: 'relaxed', roll: 30}}} />},
  ];
  return <RiverStage t={t} cam={cam} seed="b4" flow={-1} far people={people} stirs={[{x: RJ[0], z: RJ[2], k: 0.8}]} />;
};

/* ------------------------------------------------------------------------------------------------ B04 b  John gives way */
const camTwo = (t: number): Cam3 => {
  const at = (H: number, x: number) => frameExact(0, [0.12, 1.12, -0.8], H, 980, 3, -4, 36, x) as Cam3;
  return mixCam(at(4.35, 520), at(4.2, 545), (t - CUT.c4b) / (CUT.c5 - CUT.c4b));
};
const GivesWay: React.FC<{t: number}> = ({t}) => {
  const cam = camTwo(t), yieldK = span(t, T.john3 - 0.05, T.allows + 0.12), bow = span(t, T.allows, T.it2 + 0.12), step = span(t, T.john3 + 0.1, T.it2 + 0.2);
  const J: V3 = [mix(-0.22, -0.4, step), WAIST, -0.35], w = scr(cam, [J[0], 0, J[2]]), rise = Math.sin(step * Math.PI) * 5;
  const people: P3[] = [
    {id: 'jesus', pos: on(0.62, -1.4), draw: (p) => <LampRig {...p} look={JESUS} t={t} seed={61} holy {...still} acting={[[-1, 'gentle', 0.6]]} turn={-0.58} pitch={0.16} aim={[-0.7, 0.35]} facePost={lids(0.03)}
      hands={{l: M2([-122, -262], [-106, -222], span(t, CUT.c4b, T.allows)), r: [105, -216]}} trueHand={{l: {kind: 'relaxed', roll: 30}, r: {kind: 'relaxed', roll: 30}}} />},
    {id: 'john', pos: J, noShadow: true, draw: (p) => <Wade id="b4b" x={p.x} wl={w.y} w={116 * p.scale} s={p.scale} t={t}>
      <John {...p} y={p.y - rise} t={t} seed={33} holy {...still} feetHidden acting={[[-1, 'concern'], [T.john3, 'solemn'], [T.allows, 'peaceful']]} turn={mix(0.5, 0.38, bow)} pitch={mix(0.02, 0.5, bow)} tilt={mix(-2, 5, bow)} aim={[mix(0.7, 0.25, yieldK), mix(0.05, 0.85, yieldK)]} facePost={lids(0.3 * bow)}
        hands={{l: M2([-138, -300], [-106, -222], yieldK), r: [106, -224]}} trueHand={{l: {kind: 'relaxed', roll: 30}, r: {kind: 'relaxed', roll: 30}}} /></Wade>},
  ];
  return <RiverStage t={t} cam={cam} seed="b4b" people={people} stirs={[{x: J[0], z: J[2], k: 1}]} />;
};

/* ------------------------------------------------------------------------------------------------ B05 a  the cloak on the tamarisk */
const PT: [number, number] = [CLOAK_TREE[0] - 0.95, CLOAK_TREE[2] + 0.3];
const camCloak = (t: number): Cam3 => {
  const at = (H: number) => frameExact(0, [PT[0] + 0.32, groundH(...PT) + 1.36, PT[1]], H, 830, -8, -2, 36, 500) as Cam3;
  return mixCam(at(4.15), at(3.98), (t - CUT.c5) / 1.0);
};
/** THE CLOAK over the branch (px drawing in rig units): two falls of blue wool with weight, a fold along the top; `k` 0..1 = laid down */
const CloakOver: React.FC<{k: number; t: number}> = ({k, t}) => { const sw = Math.sin((t - CUT.c5) * 9) * 7 * Math.exp(-(t - CUT.c5) * 2.4), B = JESUS.himation ?? '#1F3A5F', D = '#152A47', y = -26 * (1 - k); return (
  <g transform={`translate(0 ${y})`} strokeLinejoin="round" strokeLinecap="round">
    <path d={`M -84 6 C -60 -14, 50 -18, 86 2 C 96 70, ${92 + sw} 150, ${86 + sw} 232 L ${50 + sw} 222 L ${20 + sw} 236 C 8 160, 2 90, -4 26 Z`} fill={D} stroke={INK} strokeWidth={6} />
    <path d={`M -88 8 C -66 -20, 46 -24, 84 0 C 60 18, 40 22, 22 24 C 26 100, ${24 + sw} 200, ${20 + sw} 300 L ${-18 + sw} 286 L ${-54 + sw} 302 L ${-92 + sw} 288 C ${-98 + sw} 190, -98 90, -88 8 Z`} fill={B} stroke={INK} strokeWidth={6.5} />
    <path d={`M -58 14 C -64 100, ${-62 + sw} 190, ${-60 + sw} 268 M -20 18 C -22 110, ${-18 + sw} 190, ${-20 + sw} 256 M 4 22 C 8 90, ${6 + sw} 150, ${4 + sw} 200`} fill="none" stroke={D} strokeWidth={7} opacity={0.8} />
    <path d={`M -90 ${262} C ${-60 + sw} 274, ${-20 + sw} 262, ${18 + sw} 274`} fill="none" stroke="#7A2A26" strokeWidth={4} opacity={0.7} />
    <path d="M -70 -2 C -40 -14, 20 -16, 58 -6" fill="none" stroke="#4E6E9C" strokeWidth={6} opacity={0.8} />
  </g>); };
/** a young stem of the same tamarisk at the foot of the clay: it forks low, the cloak lies over the level limb, the other limb is in leaf.
    Drawn in rig units from the cloak's place; `foot` = where the ground is. */
const LEAF_AT: [number, number, number, number][] = [[168, -214, -70, 1], [160, -190, -20, 1.05], [150, -150, 22, 1], [128, -96, 14, 0.95], [150, -160, -120, 0.85], [118, -70, -150, 0.6], [108, -40, 34, 0.8], [172, -220, -105, 0.9]];
/** one tamarisk plume: no leaves to see, only a thin drooping twig with fine feathery threads along both sides (as on the tree behind) */
const h01 = (q: number) => { const v = Math.sin(q * 12.9898) * 43758.5453; return v - Math.floor(v); };
const Plume: React.FC<{n: number}> = ({n}) => <g fill="none">
  <path d="M 0 0 C 34 -8, 76 -2, 116 22" stroke="#66745A" strokeWidth={4} />
  {Array.from({length: 11}).flatMap((_, i) => [-1, 1].map((sd) => { const u = 0.08 + i * 0.088, x = 116 * u, y = -9 * Math.sin(u * 2.4) + 22 * u * u, L = (34 - 16 * u) * (0.8 + 0.4 * h01(n * 13 + i * 5 + sd + 3)), dy = sd * L * 0.62;
    return <path key={`${i}${sd}`} d={`M ${x} ${y} Q ${x + L * 0.55} ${y + dy * 0.75}, ${x + L} ${y + dy + 7}`} stroke={['#66745A', '#7E896A', '#8F9A76', '#99A380'][(i + n + (sd > 0 ? 1 : 0)) % 4]} strokeWidth={5.5 - 2 * u} />; }))}
</g>;
const Bough: React.FC<{foot: number; t: number; dip: number}> = ({foot, t, dip}) => {
  const limbs = [`M 104 ${foot} C 92 ${foot * 0.66}, 118 ${foot * 0.35}, 92 78 C 86 40, 96 -10, 112 -52 C 128 -104, 150 -150, 168 -214`, `M 94 84 C 84 42, 54 ${18 + dip}, 4 ${12 + dip} C -40 ${8 + dip}, -88 ${14 + dip}, -134 ${2 + dip}`, `M 112 -52 C 134 -78, 176 -84, 206 -116`];
  const sway = Math.sin(t * 1.9) * 2.4;
  return <g strokeLinecap="round" strokeLinejoin="round" fill="none">
    {limbs.map((d, i) => <path key={i} d={d} stroke={INK} strokeWidth={[32, 26, 15][i]} />)}
    {limbs.map((d, i) => <path key={i} d={d} stroke="#5E4B3C" strokeWidth={[20, 15, 7][i]} />)}
    <path d={limbs[0]} stroke="#7D6750" strokeWidth={5} transform="translate(-4 0)" />
    {[...LEAF_AT, [206, -116, -30, 0.9], [204, -114, 24, 0.85]].map(([x, y, r, k], n) => <g key={n} transform={`translate(${x} ${y}) rotate(${r + sway * (n % 2 ? 1 : 1.4)}) scale(${k})`}>
<Plume n={n} /></g>)}
  </g>;
};
const Sandals: React.FC = () => <g strokeLinejoin="round" strokeLinecap="round">{[[-34, 0, -8], [28, 8, 10]].map(([x, y, r], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(1 0.6)`}><path d="M -26 0 C -28 -16, -8 -18, 6 -15 C 24 -14, 34 -8, 32 4 C 28 16, -20 16, -26 0 Z" fill="#7A5534" stroke={INK} strokeWidth={5} /><path d="M -8 -14 C 0 -30, 14 -28, 16 -13 M 4 -24 L 22 -8" fill="none" stroke="#4A3018" strokeWidth={6} /></g>)}</g>;
/** where the cloak hangs (world metres: x, height, z), on the young tamarisk at the foot of the clay; its sandals lie beside it */
export const CLOAK_AT: V3 = [PT[0] + 0.46, groundH(...PT) + 0.93, PT[1] - 0.02];
/** THE CLOAK ON THE TREE for any shot: `people={[...cloakOnTree(cam, t), ...]}` in a RiverStage. Three flat pieces (stem, cloak, sandals),
    drawn at true size through the shot's own camera and sorted by depth with the people. `lay` 0..1 = laid down (1 = lying there). */
export const cloakOnTree = (cam: Cam3, t: number, lay = 1): P3[] => {
  const b = scr(cam, CLOAK_AT), s = b.ppm / 400, sd: V3 = on(PT[0] + 0.42, PT[1] + 0.3), sq = scr(cam, sd), foot = (scr(cam, on(...PT)).y - b.y) / s;
  return [
    {id: 'bough', pos: [CLOAK_AT[0], CLOAK_AT[1], PT[1] - 0.02], raw: true, draw: () => <g transform={`translate(${b.x} ${b.y}) scale(${s})`}><ellipse cx={104} cy={foot + 2} rx={52} ry={8} fill="#1B1208" opacity={0.3} /><Bough foot={foot} t={t} dip={5 * lay} /></g>},
    {id: 'cloak', pos: [CLOAK_AT[0], CLOAK_AT[1], PT[1] + 0.01], raw: true, draw: () => <g transform={`translate(${b.x} ${b.y}) scale(${s})`}><CloakOver k={lay} t={t} /></g>},
    {id: 'sandals', pos: [sd[0], sd[1], PT[1] + 0.02], raw: true, draw: () => <g transform={`translate(${sq.x} ${sq.y}) scale(${sq.ppm / 400})`}><ellipse cy={9} rx={74} ry={11} fill="#1B1208" opacity={0.3} /><Sandals /></g>},
  ];
};
const TheCloak: React.FC<{t: number}> = ({t}) => {
  const cam = camCloak(t), lay = span(t, CUT.c5 - 0.25, T.jesus4 + 0.28), off = span(t, T.jesus4 + 0.3, T.steps + 0.24);
  const b = scr(cam, CLOAK_AT), s = b.ppm / 400;
  const jq = scr(cam, on(...PT)), jp = {x: jq.x, y: jq.y, scale: jq.ppm / 400};
  const top = (dx: number, dy: number): Pt => toLocal([b.x + dx * s, b.y + (dy - 26 * (1 - lay)) * s], jp);
  const people: P3[] = [
    {id: 'jesus', pos: on(...PT), draw: (p) => <LampRig {...p} look={JESUS_TUNIC} t={t} seed={61} holy {...still} acting={[[-1, 'peaceful']]} turn={mix(0.5, -0.1, off)} pitch={mix(0.24, 0.16, off)} aim={[mix(0.6, -0.2, off), 0.55]} facePost={lids(0.04)}
      hands={{l: [-104, -222], r: M2(top(-6, -2), [108, -226], off)}} trueHand={{l: {kind: 'relaxed', roll: 30}, r: {kind: off > 0.4 ? 'relaxed' : 'rest', ...(off > 0.4 ? {roll: 30} : {})}} as never} layer="body" />},
    ...cloakOnTree(cam, t, lay),
    {id: 'jesusArms', pos: [PT[0], groundH(...PT), PT[1] + 0.03], noShadow: true, draw: (p) => <LampRig {...p} {...jp} look={JESUS_TUNIC} t={t} seed={61} holy {...still} acting={[[-1, 'peaceful']]} turn={mix(0.5, -0.1, off)} pitch={mix(0.24, 0.16, off)} feetHidden layer="arms"
      hands={{l: [-104, -222], r: M2(top(-6, -2), [108, -226], off)}} trueHand={{l: {kind: 'relaxed', roll: 30}, r: off > 0.4 ? {kind: 'relaxed', roll: 30} : {kind: 'rest', palm: [90, -70]}}} />},
  ];
  return <RiverStage t={t} cam={cam} seed="b5" people={people} skip={(x, d) => x > 2.4 && x < 4 && d < 1.2} />;
};

/* ------------------------------------------------------------------------------------------------ B05 b  into the water */
export const END = {jesus: [0.21, WAIST, 0.12] as V3, john: [-0.62, WAIST, 0] as V3};
const W0: [number, number] = [0.5, -1.35], W1: [number, number] = [END.jesus[0], END.jesus[2]], WLEN = Math.hypot(W1[0] - W0[0], W1[1] - W0[1]) * 400;
const WADE = planRoute({t0: CUT.c5b - 0.45, x0: 0, legs: [{to: WLEN, holy: true} as never], seed: 6});
export const camWade = (t: number): Cam3 => {
  const at = (H: number, x: number, yaw: number) => frameExact(0, [0.21, 1.0, 0.12], H, 860, yaw, 4, 34, x) as Cam3;
  return mixCam(at(5.0, 560, 10), at(4.5, 580, 5), ease((t - CUT.c5b) / (CUT.c6 - CUT.c5b)) * 0.94 + 0.06 * ((t - CUT.c5b) / (CUT.c6 - CUT.c5b)));
};
const IntoTheWater: React.FC<{t: number}> = ({t}) => {
  const cam = camWade(t), f = routeAt(WADE, t), u = Math.min(1, f.x / WLEN), X = mix(W0[0], W1[0], u), Z = mix(W0[1], W1[1], u);
  const depth = (z: number) => mix(0.02, WAIST, ease((z - W0[1]) / (W1[1] - 0.25 - W0[1])));
  const place = (x: number, up = 0) => { const k = x / WLEN, zx = mix(W0[0], W1[0], k), zz = mix(W0[1], W1[1], k), q = scr(cam, [zx, depth(zz), zz]); return {x: q.x, y: q.y - up * (q.ppm / 400), scale: q.ppm / 400}; };
  const lr = locoRig(f, {place, centerX: 540}) as {x: number; y: number; scale: number; life?: object}, wl = scr(cam, [X, 0, Z]).y, jw = scr(cam, [END.john[0], 0, END.john[2]]);
  const jq = scr(cam, END.john), jp = {x: jq.x, y: jq.y, scale: jq.ppm / 400}, cq = scr(cam, [X, depth(Z), Z]), cp = {x: cq.x, y: cq.y, scale: cq.ppm / 400};
  const reach = span(t, T.confessed + 0.3, T.sins2 + 0.2), look = span(t, T.confessed, T.confessed + 0.5), endP = scr(cam, END.jesus), sh = rigProps(handOnShoulder(jp, {x: endP.x, y: endP.y, scale: endP.ppm / 400}).a) as {hands: {l: Pt; r: Pt}; trueHand: object}; void cp;
  const people: P3[] = [
    {id: 'taxc', pos: on(0.7, -7.0), draw: (p) => <TaxMan {...p} t={t} seed={21} {...still} acting={[[-1, 'ashamed'], [T.confessed, 'awe', 0.45]]} turn={-0.4} pitch={mix(0.55, 0.05, look)} aim={[-0.6, mix(0.7, 0.25, look)]} facePost={lids(mix(0.12, 0, look))} />},
    {id: 'soldier', pos: on(-0.65, -4.4), draw: (p) => <Soldier {...p} t={t} seed={22} {...still} acting={[[-1, 'sad', 0.6]]} turn={0.25} pitch={0.3} aim={[0.3, 0.55]} />},
    {id: 'jesus', pos: [X, depth(Z), Z], noShadow: true, draw: () => <Wade id="b5j" x={lr.x} wl={wl} w={120 * lr.scale} s={lr.scale} t={t} hour="river">
      <LampRig {...(lr as object)} look={JESUS_TUNIC} t={t} seed={61} holy {...still} life={{...(lr.life ?? {}), blink: 0}} feetHidden acting={[[-1, 'peaceful']]} turn={-0.2} pitch={0.24} aim={[-0.25, 0.6]} facePost={lids(0.04)} trueHand={{l: {kind: 'relaxed', roll: 30}, r: {kind: 'relaxed', roll: 30}}} /></Wade>},
    {id: 'john', pos: [END.john[0], END.john[1], 0.7], noShadow: true, draw: () => <Wade id="b5b" x={jp.x} wl={jw.y} w={116 * jp.scale} s={jp.scale} t={t + 0.7} hour="river">
      <John {...jp} t={t} seed={33} holy {...still} feetHidden acting={[[-1, 'solemn']]} turn={0.6} pitch={0.16} aim={[0.8, 0.2]}
        hands={{l: [-106, -222], r: M2([110, -250], [sh.hands.r[0] - 30, sh.hands.r[1] - 8], reach)}} trueHand={{l: {kind: 'relaxed', roll: 30}, r: reach > 0.5 ? (sh.trueHand as {r: object}).r : {kind: 'relaxed', roll: 30}} as never} /></Wade>},
  ];
  return <RiverStage t={t} cam={cam} seed="b5b" hour="river" people={people} stirs={[{x: END.john[0], z: END.john[2], k: 0.8}, {x: X, z: Z, k: 1}]} />;
};

export const SHOTS_A: Shot[] = [
  {from: CUT.c2, C: EmptyHands, name: 'B02 empty hands'}, {from: CUT.c3, C: BarsTheWay, name: 'B03 John bars the way'}, {from: CUT.c4, C: AllowIt, name: 'B04a allow it now'},
  {from: CUT.c4b, C: GivesWay, name: 'B04b John gives way'}, {from: CUT.c5, C: TheCloak, name: 'B05a the cloak'}, {from: CUT.c5b, C: IntoTheWater, name: 'B05b into the water'},
];

/* ------------------------------------------------------------------------------------------------ the words */
export const V314 = '"I need to be baptized by you, and you come to me?"', V315 = '"Allow it now, for this is the fitting way for us to fulfill all righteousness."';
const GUESS_TILL = T.wash - 0.12;
export const WordsA: React.FC = () => (
  <>
    <Label text="TO BE FORGIVEN?" at={CUT.c2} until={GUESS_TILL} x={490} y={296} size={64} g="guess" />
    <StrikeOut at={T.no} until={GUESS_TILL} x={490} y={296} w={690} />
    <Label text="WITHOUT SIN" at={GUESS_TILL} until={CUT.c3} x={490} y={290} size={78} color="#FFD93B" g="without" />
    <Label text="HEBREWS 4:15" at={GUESS_TILL} until={CUT.c3} x={490} y={366} size={48} g="without" />
    <VerseCard refText="Matthew 3:14" text={V314} words={wordsB} from={T.i1 - 0.05} to={T.toMe + 0.4} at={CUT.c3} until={CUT.c4} y={434} />
    <VerseCard refText="Matthew 3:15" text={V315} words={wordsB} from={T.allow - 0.05} to={T.now + 0.05} at={CUT.c4} until={CUT.c5} y={418} />
    <Label text="CONFESSING THEIR SINS" at={T.confessed} until={CUT.c6} x={490} y={300} size={58} g="m36" />
    <Label text="MATTHEW 3:6" at={T.confessed} until={CUT.c6} x={490} y={374} size={48} g="m36" />
  </>
);
/** the red line through the guess, drawn on the word (the kit's own strike needs its big key-word size) */
const StrikeOut: React.FC<{at: number; until: number; x: number; y: number; w: number}> = ({at, until, x, y, w}) => {
  const t = useCurrentFrame() / 30; if (t < at || t >= until) return null;
  const k = 1 - Math.pow(2, -10 * Math.min(1, ((t - at) * 30) / 6));
  return <div style={{position: 'absolute', left: x - w / 2, top: y - 7, width: w * k, height: 11, background: '#C23327', borderRadius: 7, transform: 'rotate(-2.5deg)', transformOrigin: '0 50%', boxShadow: `0 0 0 4px ${INK}`}} />;
};
