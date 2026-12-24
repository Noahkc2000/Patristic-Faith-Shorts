/* THE OPENING and THE ENDING of "Why Santa comes at night" (built FIRST: seconds 0 to 6.98, and the last 5.1 s that loop
   into frame 0). Opening gate: docs/nicholas/hook_verdict.json. Three versions of the first-second event were built and
   compared (docs/nicholas/hook_lab.md); the one that won was then made bigger.

   H1 · 0 - 2.05 s · "Santa only comes at night."  ·  CAUGHT.  From a child's pillow: Santa tiptoes in from the window
     toward the foot of the bed, a gift hanging from his fist, eyes on the floor. At 0.6 s his step lands on a board that
     creaks. He stops dead on his toes (the gift and his cap's bobble swing on) and his eyes come up to US.
   H2 · 2.05 - 5.7 s · "Why? Santa Claus means Saint Nicholas."  ·  SHH.  Closer: his finger arrives at his lips ON "Why?".
     The guess is struck out; his name rewrites itself (NicholasVideo draws the words).
   S3 · 5.7 - 6.98 s · THE MATCH CUT: the same eyes in the same place, young Nicholas at his window.
   S25 · 40.75 - 42.44 s · "tell no one..."  ·  Nicholas's finger at his lips; the verse card above his head.
   S26 · 42.44 - 45.89 s · "Santa comes at night so only God will see."  ·  THE MATCH CUT back: Santa, the same finger. He
     lowers it, nods once and backs away on tiptoe to where frame 0 finds him. */
import React from 'react';
import {LampRig} from '../engine/Lampstand';
import {frameExact} from '../engine/camera/CameraStd';
import type {Cam3} from '../engine/camera/Lens';
import {V3} from '../engine/Stylized3DEnvironment';
import {CUT, T} from './nicholasTimes';
import {NICHOLAS, NICHOLAS_CLOAK, SANTA} from './NicholasCast';
import {BED, Bedroom, Lane, NICK_H, NICK_WALL} from './NicholasWorld';
import {BEDROOM, ClipQuad, Gift, INK, LYCIA_NIGHT, NStage, P3, Purse, Snow, c01, drift, ease, mix, mixCam, openingQuad, outExpo, ring, scr} from './NicholasArt';

type PP = {x: number; y: number; scale: number};
const never = (x: unknown) => x as never;
const SP = BED.santa, EYES: V3 = [SP[0], 1.5, SP[2]];
/** the tree's lights are the room's lamp (to the right of the camera); the window gives a little cool light from behind */
const LAMPS = [{kind: 'lamp' as const, at: [BED.tree[0] - 0.3, 1.3, BED.tree[2] + 0.5] as V3, n: 9}];

/** the houses across the street, seen through the window (flat art UNDER the 3D wall), and the falling snow */
const Outside: React.FC<{cam: Cam3; t: number; /** a lower framing (the thumbnail) sees below the houses' eaves at the window's edge: fill that strip with the night's own blue */ fill?: boolean}> = ({cam, t, fill}) => {
  const H = [[-5.2, 3.2, 3.6, -9], [-1.4, 2.5, 3.0, -10], [1.9, 3.5, 3.4, -9.5], [5.4, 2.7, 3.2, -10.5]];
  return (
    <g>
      {fill && <rect x={0} y={scr(cam, [0, 0, -9]).y - 520} width={1080} height={524} fill="#232B58" />}
      {H.map(([x, h, w, z], i) => { const a = scr(cam, [x - w / 2, 0, z]), b = scr(cam, [x + w / 2, h, z]), top = scr(cam, [x, h + 1.1, z]);
        return <g key={i}>
          <rect x={a.x} y={b.y} width={b.x - a.x} height={a.y - b.y} fill={i % 2 ? '#1E2850' : '#243060'} />
          <path d={`M ${a.x - 8} ${b.y} L ${top.x} ${top.y} L ${b.x + 8} ${b.y} Z`} fill="#DDE6FA" />
          <path d={`M ${a.x - 8} ${b.y} L ${top.x} ${top.y} L ${b.x + 8} ${b.y} Z`} fill="none" stroke="#8FA0CC" strokeWidth={3} />
          {[0.28, 0.7].map((k, j) => (i + j) % 2 === 0 && <rect key={j} x={a.x + (b.x - a.x) * k - 9} y={b.y + (a.y - b.y) * 0.3} width={18} height={24} fill="#FFC66A" opacity={0.9} />)}
        </g>; })}
      <rect x={0} y={scr(cam, [0, 0, -9]).y - 4} width={1080} height={400} fill="#C9D4F0" />
      <Snow t={t} x0={-40} y0={0} x1={1120} y1={1500} n={70} size={5.5} seed={7} />
    </g>
  );
};

/** the foot of the bed, in front of everything: the quilt over our own legs, the bed rail, a toy bear seen from behind */
const BedFoot: React.FC<{k?: number; t: number}> = ({k = 0, t}) => {
  const y = 1548 + 60 * k, bob = Math.sin(t * 1.1) * 1.5;
  const patch = ['#7A3A3E', '#3E6A56', '#C9B88A', '#46587E', '#8A5A3A'];
  return (
    <g transform={`translate(0 ${bob.toFixed(2)})`}>
      {/* the rail and its two posts */}
      <rect x={-20} y={y - 8} width={1120} height={52} rx={22} fill="#5A3A22" stroke={INK} strokeWidth={7} />
      <rect x={-20} y={y - 2} width={1120} height={13} rx={6} fill="#8A6238" opacity={0.75} />
      {[70, 1006].map((x) => <g key={x}><rect x={x - 30} y={y - 96} width={60} height={160} rx={16} fill="#5A3A22" stroke={INK} strokeWidth={7} /><circle cx={x} cy={y - 118} r={36} fill="#6A4628" stroke={INK} strokeWidth={7} /><circle cx={x - 10} cy={y - 130} r={10} fill="#A47A4A" opacity={0.8} /></g>)}
      {/* the quilt: patches, rising over our knees on the right */}
      <path d={`M -20 ${y + 40} C 200 ${y + 6}, 420 ${y + 22}, 600 ${y + 6} C 780 ${y - 12}, 940 ${y + 4}, 1100 ${y + 30} L 1100 1940 L -20 1940 Z`} fill="#6A3438" stroke={INK} strokeWidth={7} />
      {Array.from({length: 4}, (_, r) => Array.from({length: 7}, (_, c) => <rect key={`${r}-${c}`} x={-20 + c * 164 + (r % 2) * 60} y={y + 62 + r * 96} width={150} height={84} rx={8} fill={patch[(r * 2 + c) % 5]} opacity={0.9} />))}
      <path d={`M -20 ${y + 40} C 200 ${y + 6}, 420 ${y + 22}, 600 ${y + 6} C 780 ${y - 12}, 940 ${y + 4}, 1100 ${y + 30} L 1100 ${y + 70} C 900 ${y + 40}, 700 ${y + 34}, 540 ${y + 50} C 380 ${y + 62}, 180 ${y + 50}, -20 ${y + 80} Z`} fill="#F0EADC" stroke={INK} strokeWidth={6} />
      <TeddyBear x={246} y={y - 40} />
    </g>
  );
};
/** THE TEDDY BEAR at the foot of the bed (owner 2026-12-22: "teddy bear arms and legs ... typical teddy bear eyes and face").
    He sits on the quilt FACING the pillow (us): two stubby legs out in front with their paw pads toward us, two arms at his
    sides, a round tummy, round ears, a pale muzzle with a dark nose and a stitched mouth, two bead eyes, a red bow.
    Origin: the middle of his seat. About 300 px tall. Nothing in him moves (a toy). */
const TeddyBear: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => {
  const FUR = '#B07A44', FUR_D = '#8A5A2E', FUR_L = '#C8935A', PAD = '#E2C08C', DARK = '#2A1A12';
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* ears (behind the head) */}
      {[-1, 1].map((k) => <g key={k}><circle cx={k * 64} cy={-166} r={33} fill={FUR} stroke={INK} strokeWidth={7} /><circle cx={k * 64} cy={-164} r={16} fill={PAD} /></g>)}
      {/* arms (behind the body's edge): short, rounded, hanging a little forward, a pad on each paw */}
      {[-1, 1].map((k) => <g key={k} transform={`translate(${k * 96} -22) rotate(${k * -20})`}>
        <ellipse cx={0} cy={22} rx={31} ry={56} fill={FUR} stroke={INK} strokeWidth={7} />
        <ellipse cx={0} cy={58} rx={15} ry={12} fill={PAD} opacity={0.9} />
      </g>)}
      {/* the body and its pale tummy */}
      <ellipse cx={0} cy={0} rx={98} ry={90} fill={FUR} stroke={INK} strokeWidth={7} />
      <ellipse cx={0} cy={8} rx={58} ry={56} fill={FUR_L} />
      <path d="M 0 -30 C 2 -6, -2 22, 0 48" fill="none" stroke={FUR_D} strokeWidth={4} strokeLinecap="round" strokeDasharray="7 9" opacity={0.7} />
      <path d="M 52 -62 C 84 -40, 96 0, 84 44" fill="none" stroke={FUR_D} strokeWidth={12} strokeLinecap="round" opacity={0.5} />
      {/* legs: out in front of him, the round soles toward us */}
      {[-1, 1].map((k) => <g key={k} transform={`translate(${k * 62} 66) rotate(${k * -10})`}>
        <ellipse cx={0} cy={0} rx={44} ry={38} fill={FUR} stroke={INK} strokeWidth={7} />
        <ellipse cx={0} cy={4} rx={24} ry={20} fill={PAD} />
        {[-1, 0, 1].map((j) => <circle key={j} cx={j * 17} cy={-20 + Math.abs(j) * 4} r={6.5} fill={PAD} />)}
      </g>)}
      {/* the head */}
      <circle cx={0} cy={-104} r={84} fill={FUR} stroke={INK} strokeWidth={7} />
      <path d="M 34 -172 C 70 -150, 82 -112, 72 -72" fill="none" stroke={FUR_D} strokeWidth={12} strokeLinecap="round" opacity={0.5} />
      {/* the muzzle, the nose, the stitched mouth */}
      <ellipse cx={0} cy={-80} rx={41} ry={32} fill={PAD} stroke={INK} strokeWidth={4} />
      <path d="M -14 -98 Q 0 -104 14 -98 Q 12 -84 0 -80 Q -12 -84 -14 -98 Z" fill={DARK} />
      <path d="M 0 -80 V -70 M -17 -64 Q -8 -56 0 -70 Q 8 -56 17 -64" fill="none" stroke={DARK} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
      {/* two bead eyes with a small light in each, and soft brows of darker fur */}
      {[-1, 1].map((k) => <g key={k}><circle cx={k * 31} cy={-122} r={10.5} fill={DARK} /><circle cx={k * 31 - 3.5} cy={-125.5} r={3.4} fill="#FFFFFF" /></g>)}
      {/* a red bow under his chin */}
      <path d="M 0 -36 L -40 -54 C -48 -42, -48 -26, -40 -14 Z M 0 -36 L 40 -54 C 48 -42, 48 -26, 40 -14 Z" fill="#B8342E" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <circle cx={0} cy={-36} r={10} fill="#9A2620" stroke={INK} strokeWidth={5} />
    </g>
  );
};

/** the gift as a thing held in the rig's own units (400 = 1 m): it hangs from the fist by its ribbon loop and swings */
const GiftHeld: React.FC<{rot: number}> = ({rot}) => <Gift x={0} y={6} s={520} rot={rot} />;
/** a cloth sack standing on the floor, its mouth open (version C only). Origin: the middle of its base. px per metre `s`. */
const Sack: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <g transform={`translate(${x} ${y}) scale(${(s / 400).toFixed(4)})`}>
    <path d="M -120 0 C -160 -90, -150 -220, -96 -300 C -60 -330, 60 -330, 96 -300 C 150 -220, 160 -90, 120 0 Z" fill="#8A6A44" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <path d="M 30 -320 C 80 -300, 140 -220, 150 -90 C 150 -50, 136 -20, 120 0 L 60 0 C 90 -100, 80 -240, 30 -320 Z" fill="#6A4E30" opacity={0.7} />
    <ellipse cx={0} cy={-306} rx={92} ry={26} fill="#3A2A1A" stroke={INK} strokeWidth={8} />
    <path d="M -90 -180 C -60 -170, -40 -150, -30 -110" fill="none" stroke="#B49468" strokeWidth={9} strokeLinecap="round" opacity={0.7} />
  </g>
);

/** the cap's bobble: it swings when the head jolts or nods (each [time, degrees]) and rings down */
export const capSwing = (t: number, kicks: [number, number][]) => kicks.reduce((s, [t0, a]) => s + a * ring(t, t0, 1.7, 2.3) * (t >= t0 ? 1 : 0), 0);
/** the same for a NOD: each swing starts from rest and grows (the first form puts the bobble at its full swing on the kick's own frame,
    which is right for a body that stops dead and wrong for a nod: the bobble jumped 8 to 12 degrees in one frame) */
export const capSwingSoft = (t: number, kicks: [number, number][]) => kicks.reduce((s, [t0, a]) => s + (t < t0 ? 0 : 1.25 * a * Math.exp(-(t - t0) * 2.3) * Math.sin((t - t0) * 1.7 * Math.PI * 2)), 0);
/** Santa with his cap's bobble swung by `deg` degrees */
export const santaLook = (deg: number) => ({...SANTA, headSwing: deg}) as typeof SANTA;

/* =====================================================================================================================
   H1 · CAUGHT  (the version that won: 'tiptoe'. The three first tries are kept below as SantaCaughtAlt.)
   Santa tiptoes in from the window toward the foot of the bed: two careful steps, eyes on the floor. His second step
   lands on a board that CREAKS (0.6 s): he stops dead on his toes, the gift swings on its ribbon, the cap's bobble swings,
   and his eyes come up to US.
   ===================================================================================================================== */
export const CREAK = 0.6;
/** where he comes from (by the window) and where the board stops him */
export const S_FROM: V3 = [-0.62, 0, 0.72], S_AT: V3 = [0.05, 0, 1.72];
export const EYES_AT: V3 = [S_AT[0], 1.5, S_AT[2]];
/** the pillow view: a wide lens close to him, so two steps toward us are a big change of size */
const PILLOW = frameExact(0, EYES_AT, 3.3, 790, 6, -3, 55, 540) as Cam3;
export const openCam = (t: number): Cam3 => drift(PILLOW, c01(t / 2.4), [0.03, 0.0, -0.12]);
/** how far along his two steps he is (0..1): each step eases in and out; the second one lands ON the creak */
const stepsIn = (t: number) => 0.5 * ease(t / (CREAK / 2)) + 0.5 * ease((t - CREAK / 2) / (CREAK / 2));
const at = (k: number): V3 => [mix(S_FROM[0], S_AT[0], k), 0, mix(S_FROM[2], S_AT[2], k)];
/** up on his toes in the middle of each step (rig units, + = down) */
const tiptoe = (t: number) => (t < CREAK ? -15 * Math.abs(Math.sin((Math.PI * t) / (CREAK / 2))) : 0);
/** the hands while he sneaks: the gift carried low on its ribbon, the other arm out for balance */
const GIFT_HAND: [number, number] = [142, -312], BALANCE: [number, number] = [-166, -306], HALF_UP: [number, number] = [-72, -356];

export const SantaCaught: React.FC<{t: number; /** another framing of the same moment (the thumbnail) */ cam?: Cam3; /** how far the bed's foot is lowered with that framing (1 = 60 px) */ foot?: number}> = ({t, cam: camO, foot = 0}) => {
  const cam = camO ?? openCam(t), c = t - CREAK;
  const k = stepsIn(Math.min(t, CREAK));
  const eyesUp = ease((c - 0.03) / 0.1);                                    // the eyes snap up first (3 frames)...
  const headUp = ease((c - 0.07) / 0.24);                                   // ...the head follows
  const flinch = c01(c / 0.07) * (1 - 0.65 * ease((c - 0.07) / 0.5));       // the shoulders jump and half settle
  const lurch = c > 0 ? 17 * Math.exp(-c * 5) * Math.sin(c * 11) : 0;       // he stops dead: the body rocks forward and back
  const shh = ease((t - 1.45) / 0.6);                                       // the free hand starts up toward his lips
  const sway = t < CREAK ? Math.sin((Math.PI * t) / (CREAK / 2)) : 0;       // one sway a step
  const dy = tiptoe(t) + lurch - 9 * c01(c / 0.4);                          // after the stop he stays UP on his toes
  const rot = (t < CREAK ? 7 * sway : 0) + (c > 0 ? 24 * ring(t, CREAK, 1.45, 1.7) : 0);
  const people: P3[] = [
    {id: 'santa', pos: at(k), height: 1.78, draw: (p: PP) => (
      <LampRig {...p} y={p.y + dy * p.scale} look={santaLook(capSwing(t, [[CREAK / 2, 9], [CREAK, 30]]) + 3 * Math.sin(t * 2.1))} t={t} seed={11} shadow={false} autoPose={false} darts={false} weight={false} life={{blink: 0}}
        acting={never([[-1, 'concern'], [CREAK + 0.02, 'wonder']])} aim={[mix(0.16, 0, eyesUp), mix(0.8, -0.02, eyesUp)]}
        pitch={mix(0.34, 0.0, headUp)} turn={mix(0.16, 0.03, headUp)} tilt={2.2 * sway * (1 - c01(c / 0.1)) + (c > 0 ? 2.5 * ring(t, CREAK, 1.2, 2.6) : 0)}
        headOffset={[0, 5 * flinch]}
        hands={{l: [mix(BALANCE[0] - 6 * flinch, HALF_UP[0], shh), mix(BALANCE[1] - 5 * sway - 12 * flinch, HALF_UP[1], shh)], r: [GIFT_HAND[0], GIFT_HAND[1] + 5 * sway - 9 * flinch]}}
        handShape={never({l: 'open', r: 'fist'})} hold={{r: <GiftHeld rot={rot} />}} />
    )},
  ];
  return (
    <NStage t={t} cam={cam} seed="n1" preset={BEDROOM} lamps={LAMPS} lampsOnly dim={0.3} close horizon={1010} people={people}
      set={<Bedroom t={t} />} under={<Outside cam={cam} t={t} />} over={<BedFoot t={t} k={foot} />} />
  );
};

/* ------------------------------------------------------------------------------------------------ the three first tries
   'lower' (the gift lowered on its ribbon), 'step' (one step toward us), 'sack' (the gift drawn up out of the sack).
   Compared as strips on 2026-12-22 (docs/nicholas/hook_lab.md): 'step' was the only one where something BIG travelled;
   the winner above is 'step' made bigger (two steps on a diagonal, a wide lens) with the stop moved to 0.6 s. */
export type OpenV = 'tiptoe' | 'lower' | 'step' | 'sack';
const A0 = frameExact(0, EYES, 3.15, 0.372 * 1920, 9, -3, 36, 520) as Cam3, A1 = frameExact(0, EYES, 3.0, 0.372 * 1920, 7, -3, 36, 526) as Cam3;
export const SantaCaughtAlt: React.FC<{t: number; v: OpenV}> = ({t, v}) => {
  const C0 = 0.9, cam = mixCam(A0, A1, outExpo(t / 0.5) * 0.35 + 0.65 * ease(t / 2.4));
  const caught = c01((t - C0) / 0.1), eyesUp = ease((t - C0 - 0.02) / 0.12), headUp = ease((t - C0 - 0.07) / 0.26);
  const flinch = c01((t - C0) / 0.07) * (1 - 0.6 * ease((t - C0 - 0.07) / 0.5)), shh = ease((t - 1.45) / 0.6);
  let pos: V3 = SP, dip = 0, hands: {l: [number, number]; r: [number, number]}, rot = 0;
  if (v === 'step') {
    const k = Math.min(ease(t / 1.05), ease(C0 / 1.05));
    pos = [SP[0] + 0.1 * k, 0, SP[2] + 0.95 * k];
    dip = 30 * Math.sin(Math.PI * c01(t / C0)) * (t < C0 ? 1 : 0) + 18 * caught - 8 * flinch;
    hands = {l: [mix(-108, -50, shh), mix(-232, -330, shh)], r: [146, -330 - 8 * flinch]};
    rot = (t < C0 ? 7 * Math.sin(t * 6.4) : 0) + 20 * ring(t, C0, 1.6, 1.9) * (t >= C0 ? 1 : 0);
  } else if (v === 'sack') {
    const k = Math.min(outExpo(t / 0.8), outExpo(C0 / 0.8));
    hands = {l: [mix(-108, -50, shh), mix(-232, -330, shh)], r: [mix(150, 146, k), mix(-196, -380, k) - 8 * flinch]};
    dip = 34 * (1 - k) - 10 * flinch;
    rot = (t < C0 ? 6 * Math.sin(t * 7) * (1 - k) : 0) + 15 * ring(t, C0, 1.6, 2.0) * (t >= C0 ? 1 : 0);
  } else {
    const stop = Math.min(ease(t / 1.25) * 1.18, ease(C0 / 1.25) * 1.18);
    dip = 38 * stop - 10 * flinch;
    hands = {l: [mix(-108, -50, shh), mix(-232, -330, shh)], r: [mix(152, 146, stop), mix(-436, -318, stop) - 8 * flinch]};
    rot = (t < C0 ? -5 * Math.sin(t * 5.2) * (1 - stop * 0.5) : 0) + 17 * ring(t, C0, 1.55, 1.9) * (t >= C0 ? 1 : 0) - 4 * caught;
  }
  const people: P3[] = [
    ...(v === 'sack' ? [{id: 'sack', pos: [SP[0] + 0.5, 0, SP[2] + 0.02] as V3, raw: true, draw: () => { const q = scr(cam, [SP[0] + 0.52, 0, SP[2]]); return <Sack x={q.x} y={q.y} s={q.ppm} />; }}] : []),
    {id: 'santa', pos, height: 1.78, draw: (p: PP) => (
      <LampRig {...p} y={p.y + dip * p.scale} look={santaLook(capSwing(t, [[C0, 26]]))} t={t} seed={11} shadow={false} autoPose={false} darts={false} weight={false} life={{blink: 0}}
        acting={never([[-1, 'peaceful'], [C0, 'wonder']])} aim={[mix(0.34, 0.1, eyesUp), mix(0.82, -0.04, eyesUp)]} pitch={mix(0.42, 0.02, headUp)} turn={mix(0.2, 0.06, headUp)}
        headOffset={[0, -7 * flinch]} hands={hands} handShape={never({l: 'relaxed', r: 'fist'})} hold={{r: <GiftHeld rot={rot} />}} />
    )},
  ];
  return (
    <NStage t={t} cam={cam} seed="n1" preset={BEDROOM} lamps={LAMPS} lampsOnly dim={0.3} close horizon={1010} people={people}
      set={<Bedroom t={t} />} under={<Outside cam={cam} t={t} />} over={<BedFoot t={t} />} />
  );
};

/* =====================================================================================================================
   H2 · SHH
   ===================================================================================================================== */
/** the close framing the first match shares (Santa's finger at his lips, then young Nicholas at his window): where the
    EYES are in the picture (px from the top), the picture's height in metres, the face a little left of centre */
export const MATCH = {H: 2.4, eyes: 880, x: 532};
/** the framing of the LAST match (Nicholas's finger at his lips, then Santa's): wide enough for the verse card above the head */
export const END = {H: 3.0, eyes: 950, x: 532};
/** on his toes he stands a little taller */
export const EYES_T: V3 = [S_AT[0], 1.5 + 9 / 400, S_AT[2]];
const B0 = frameExact(0, EYES_T, MATCH.H * 1.07, MATCH.eyes, 5, -1, 32, MATCH.x) as Cam3;
const B1 = frameExact(0, EYES_T, MATCH.H, MATCH.eyes, 4, -1, 32, MATCH.x) as Cam3;
/** the finger at the lips: the hand's place (rig units), its elbow (at the side, lifted a little, so the forearm comes up
    across the chest) and its view. The INDEX finger stands straight up across the closed lips; the other three fingers are
    folded on one side of it and the thumb lies over them: it can be nothing but a "shh". */
export const SHH_HAND: [number, number] = [30, -458];
export const SHH_ELBOW: [number, number] = [-100, -344];
export const SHH_TRUE = {kind: 'point' as const, point: -90, palm: [0, -80] as [number, number], size: 1.12};
const REST_L: [number, number] = [-108, -232];

export const SantaShh: React.FC<{t: number; cam?: Cam3}> = ({t, cam: camO}) => {
  const u = t - CUT.s2, cam = camO ?? mixCam(B0, B1, outExpo(u / 0.45) * 0.5 + 0.5 * ease(u / 3.6));
  // the hand was already half way up before the cut; it ARRIVES on "Why?" and holds; one small nod on "Nicholas"
  const k = outExpo((t - (T.why - 0.22)) / 0.28);
  const nod = 0.1 * Math.sin(Math.PI * c01((t - T.nicholas1) / 0.5));
  const people: P3[] = [
    {id: 'santa', pos: S_AT, height: 1.78, draw: (p: PP) => (
      <LampRig {...p} y={p.y - 9 * p.scale} look={santaLook(capSwing(t, [[CREAK, 30]]) + capSwingSoft(t, [[T.nicholas1, 10]]) + 3 * Math.sin(t * 2.1))} t={t} seed={11} shadow={false} autoPose={false} darts={false} weight={false} life={{blink: 0}}
        acting={never([[-1, 'wonder'], [T.why + 0.25, 'gentle']])} aim={[0, -0.02]} pitch={nod} turn={0.03}
        hands={{l: [mix(HALF_UP[0], SHH_HAND[0], k), mix(HALF_UP[1], SHH_HAND[1], k)], r: GIFT_HAND}} elbows={never({l: SHH_ELBOW})} handShape={never({l: 'point', r: 'fist'})}
        trueHand={never({l: SHH_TRUE})} hold={{r: <GiftHeld rot={24 * ring(t, CREAK, 1.45, 1.7) + 2.5 * Math.sin(t * 1.3)} />}} />
    )},
  ];
  return (
    <NStage t={t} cam={cam} seed="n2" preset={BEDROOM} lamps={LAMPS} lampsOnly dim={0.3} close horizon={1010} people={people}
      set={<Bedroom t={t} />} under={<Outside cam={cam} t={t} fill={!!camO} />} />
  );
};

/* =====================================================================================================================
   S3 · 5.7 - 6.98 s · "Legend says a father"  ·  THE MATCH CUT: the same eyes, 1,700 years earlier. Young Nicholas at his
   lit window, seen from the lane; on "father" his eyes go across to the house next door.
   ===================================================================================================================== */
const NW = NICK_H.win, NP: V3 = [NW.x, 0, -0.66], NEYES: V3 = [NW.x, 1.5, -0.66];
const N0 = frameExact(0, NEYES, MATCH.H, MATCH.eyes, 3, 0, 32, MATCH.x) as Cam3;
const N1 = frameExact(0, NEYES, MATCH.H * 1.06, MATCH.eyes, 1.5, 0, 32, MATCH.x) as Cam3;
export const YoungNicholas: React.FC<{t: number; cam?: Cam3; /** the thumbnail only: a finger at his lips (the thumbnail draws the gold on the sill itself) */ secret?: boolean}> = ({t, cam: camO, secret}) => {
  const u = t - CUT.s3, cam = camO ?? mixCam(N0, N1, ease(u / 1.5));
  const eyes = ease((t - (T.father1 - 0.1)) / 0.14), head = ease((t - (T.father1 - 0.02)) / 0.3);
  const people: P3[] = [
    {id: 'nick', pos: NP, draw: (p: PP) => (
      // HE STANDS INSIDE, BEHIND THE SILL (owner 2026-12-23: "make sure the window sill coming across his body is covering his body"). The wall
      // is half a metre thick: what is seen of the room is what shows through BOTH ends of the opening, its outer edge and its inner one.
      // Clipped to the outer edge alone, his chest was drawn over the sill's top and its front.
      <ClipQuad id="n3win" cam={cam} quad={openingQuad({x: NW.x, y: NW.y, w: NW.w, h: NW.h}, 0)}><ClipQuad id="n3wini" cam={cam} quad={openingQuad({x: NW.x, y: NW.y, w: NW.w, h: NW.h}, -NICK_WALL)}>
        <LampRig {...p} look={NICHOLAS} holy t={t} seed={21} shadow={false} autoPose={false} darts={false} weight={false} life={{blink: 0}}
          acting={never([[-1, 'solemn'], [T.father1 + 0.05, 'concern']])} aim={[mix(0, 0.8, eyes), 0]} turn={mix(0.03, 0.3, head)}
          {...(secret ? {hands: {l: SHH_HAND, r: [104, -222] as [number, number]}, elbows: never({l: SHH_ELBOW}), handShape: never({l: 'point', r: 'relaxed'}), trueHand: never({l: SHH_TRUE})} : {})} />
      </ClipQuad></ClipQuad>
    )},
  ];
  return (
    <NStage t={t} cam={cam} seed="n3" preset={LYCIA_NIGHT} light="moon" lamps={[{kind: 'lamp', at: [NW.x + 0.8, 1.8, -1.3], n: 4}]} close people={people}
      set={<Lane t={t} hour="night" trees={false} />} />
  );
};

/* =====================================================================================================================
   S25 · 40.75 - 42.44 s · "tell no one..."  ·  Nicholas, in the lane, lays one finger on his closed lips. The verse card
   comes up above his head (NicholasVideo draws it; it stays over the match cut to Santa).
   ===================================================================================================================== */
const TP: V3 = [0.55, 0, 1.7];
export const TEYES: V3 = [0.55, 1.5, 1.7];
const E0 = frameExact(0, TEYES, END.H * 1.05, END.eyes, -4, 0, 32, END.x) as Cam3;
const E1 = frameExact(0, TEYES, END.H, END.eyes, -3, 0, 32, END.x) as Cam3;
export const TellNoOne: React.FC<{t: number; cam?: Cam3; /** the thumbnail only: a bag of gold lies on his other palm */ gold?: boolean}> = ({t, cam: camO, gold}) => {
  const u = t - CUT.s25, cam = camO ?? mixCam(E0, E1, outExpo(u / 0.5) * 0.4 + 0.6 * ease(u / 1.7));
  // the hand is already on its way at the cut and arrives ON "Tell"
  const k = 0.3 + 0.7 * outExpo((t - (T.tell - 0.14)) / 0.28);
  const people: P3[] = [
    {id: 'nick', pos: TP, draw: (p: PP) => (
      <LampRig {...p} look={NICHOLAS_CLOAK} holy t={t} seed={21} shadow={false} autoPose={false} darts={false} weight={false} life={{blink: 0}}
        acting={never([[-1, 'solemn'], [T.no + 0.1, 'gentle']])} aim={[0, 0]} pitch={0.05 * Math.sin(Math.PI * c01((t - T.oneE) / 0.5))} turn={0.03}
        hands={{l: [mix(REST_L[0], SHH_HAND[0], k), mix(REST_L[1], SHH_HAND[1], k)], r: gold ? [168, -316] : [104, -222]}} elbows={never({l: SHH_ELBOW})}
        handShape={never({l: 'point', r: gold ? 'palmUp' : 'relaxed'})} trueHand={never({l: SHH_TRUE})}
        hold={gold ? {r: <Purse x={0} y={8} s={520} rot={-5} glint={0.85} />} : undefined} />
    )},
  ];
  return (
    <NStage t={t} cam={cam} seed="n25" preset={LYCIA_NIGHT} light="moon" people={people} set={<Lane t={t} hour="night" trees={false} lowLamp={0.15} lowDoor={1} lowSpill={0.45} />} />
  );
};

/* =====================================================================================================================
   S26 · 42.44 - 45.89 s · "Santa comes at night so only God will see."  ·  THE MATCH CUT back: the same finger at the same
   lips. He lowers it, nods once, and backs away on tiptoe to the window, to where frame 0 finds him: the loop.
   ===================================================================================================================== */
const S0 = frameExact(0, EYES_T, END.H, END.eyes, 4, -1, 55, END.x) as Cam3;
export const SantaAgain: React.FC<{t: number}> = ({t}) => {
  const u = t - CUT.s26, L = CUT.end - CUT.s26;
  const camK = ease((u - 0.7) / (L - 0.75));                               // from the match framing to the pillow view of frame 0
  const cam = mixCam(S0, PILLOW, camK);
  const down = ease((t - (T.night5 - 0.3)) / 0.5);                         // the finger comes down as we hear "night"
  const nod = 0.12 * Math.sin(Math.PI * c01((t - (T.so2 - 0.25)) / 0.55));
  // two tiptoe steps BACK to the window, eyes still on us; in the last quarter second his eyes go to the floor (frame 0)
  const B_T0 = T.god - 0.22, B_D = CUT.end - 0.06 - B_T0, bu = c01((t - B_T0) / B_D);
  const back = 0.5 * ease(bu * 2) + 0.5 * ease(bu * 2 - 1), sway = bu > 0 && bu < 1 ? Math.sin(Math.PI * bu * 2) : 0;
  const gone = ease((t - (CUT.end - 0.26)) / 0.22);
  const dy = -9 * (1 - back) - 15 * Math.abs(sway) * (bu < 1 ? 1 : 0);
  const people: P3[] = [
    {id: 'santa', pos: at(1 - back), height: 1.78, draw: (p: PP) => (
      <LampRig {...p} y={p.y + dy * p.scale} look={santaLook(capSwingSoft(t, [[T.night5 - 0.3, 8], [T.so2 - 0.2, 12], [B_T0, 9], [B_T0 + B_D / 2, 9]]) + 3 * Math.sin(t * 2.1))} t={t} seed={11} shadow={false} autoPose={false} darts={false} weight={false} life={{blink: 0}}
        acting={never([[-1, 'gentle'], [T.so2 - 0.2, 'warm'], [CUT.end - 0.3, 'concern']])} aim={[0.16 * gone, mix(-0.02, 0.8, gone)]} pitch={nod + 0.34 * gone} turn={0.03 + 0.13 * gone} tilt={2.2 * sway}
        hands={{l: [mix(SHH_HAND[0], BALANCE[0], down), mix(SHH_HAND[1], BALANCE[1], down) - 5 * sway], r: [GIFT_HAND[0], GIFT_HAND[1] + 5 * sway]}}
        elbows={never(down < 0.55 ? {l: SHH_ELBOW} : {})} handShape={never({l: down < 0.45 ? 'point' : 'open', r: 'fist'})} trueHand={never(down < 0.45 ? {l: SHH_TRUE} : {})}
        hold={{r: <GiftHeld rot={2.5 * Math.sin(t * 1.3) + 7 * sway} />}} />
    )},
  ];
  return (
    <NStage t={t} cam={cam} seed="n26" preset={BEDROOM} lamps={LAMPS} lampsOnly dim={0.3} close horizon={1010} people={people}
      set={<Bedroom t={t} />} under={<Outside cam={cam} t={t} />} over={camK > 0.02 ? <g transform={`translate(0 ${((1 - ease(camK * 1.12)) * 560).toFixed(1)})`}><BedFoot t={t} /></g> : null} />
  );
};
