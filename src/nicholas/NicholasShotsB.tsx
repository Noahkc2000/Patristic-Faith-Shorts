/* "Why Santa comes at night": shots 15 to 24 (Builder B). Plan: docs/nicholas/build_brief.md, the hero moment and the
   hold-then-snap: docs/nicholas/hero.md. Every time is a word time (T) or a cut (CUT) from nicholasTimes.ts.

   S15 WhoWasIt   22.35-23.45  grey dawn: the father leans out of his small window, looks down the lane one way, then the other
   S16 ToThank    23.45-24.85  inside, day: on his knees, the second bag held to his chest, face lifted; on "thank" to the window
   S17 Watch      24.85-29.60  ONE locked shot, night: three nights by his window (NIGHT 1 / 2 / 3), a long hold, then the
                               third bag flies in through the window and lands beside him (the snap) and he scrambles up
   S18 Runs       29.60-30.25  the lane: his door flies open and he runs out toward the lens
   S19 Feet       30.25-30.95  insert, low and side-on: bare feet slap the paving, the hem flying
   S20 Ahead      30.95-31.50  over his shoulder: the hooded back ahead, near; his hand goes out
   S21 Caught     31.50-32.10  insert: his hand lands on the dark cloak's shoulder and closes
   S22 Hood       32.10-34.80  THE REVEAL: the hood goes back: Nicholas, young, calm
   S23 AtHisFeet  34.80-37.40  THE HERO MOMENT: the father drops to his knees and bows to Nicholas's feet
   S24 LiftsHim   37.40-40.75  Nicholas lifts him to his feet; on "promise" the father nods, Nicholas keeps a hand on his arm */
import React from 'react';
import {LampRig} from '../engine/Lampstand';
import {BodyActor} from '../engine/BodyActions';
import {bodyAt, actorXf, type BodyState, type Plan, type Ctx} from '../engine/MotionLibrary';
import {frameExact} from '../engine/camera/CameraStd';
import type {Cam3} from '../engine/camera/Lens';
import {V3} from '../engine/Stylized3DEnvironment';
import {Label} from '../engine/words/WordsKit';
import {CUT, T} from './nicholasTimes';
import {FATHER, NICHOLAS_CLOAK, NICHOLAS_HOODED} from './NicholasCast';
import {LOW_H, Lane, PoorRoom, ROOM} from './NicholasWorld';
import {ClipQuad, Coin, Glow2, INK, LYCIA_DAWN, LYCIA_NIGHT, NStage, P3, Purse, ROOM_LAMP, ROOM_MOON, bump, c01, drift, ease, mix, mixCam, openingQuad, outExpo, ring, scr} from './NicholasArt';

type Shot = React.FC<{t: number}> | null;
type PP = {x: number; y: number; scale: number};
type Pt = [number, number];
const never = (x: unknown) => x as never;
const W = LOW_H.win, D = LOW_H.door;
/** the switches LampRig turns on, for the BodyActor figures (BodyActor draws a CharacterRig, not a LampRig) */
const RIGX = {roundShoulders: true, turnMode: 'threeQuarter', armSolve: 'natural'} as const;
const ACTOR_CTX = (frontK: number, seed: number, holy = false): Ctx => ({holy, seed, roundShoulders: true, build: 1, frontK, ...({realArms: true} as object)});
/** a plan read at a WARPED time (a move done faster than the library's own timing, the shape kept) */
const warpState = (plan: Plan, ctx: Ctx, tw: number): BodyState => bodyAt(tw, plan, ctx);
const SKIN = '#C89A70', SKIN_S = '#A87A52', ROBE = '#8C7C64', ROBE_S = '#6C5E4A';

/* =====================================================================================================================
   S15 · WHO WAS IT · grey dawn, the lane. The father leans out of his small window: head and shoulders through it, both
   forearms on the sill. He looks down the lane one way, then the other. Nobody.
   ===================================================================================================================== */
const FW: V3 = [W.x, 0.45, 0.14], FW_EYES: V3 = [W.x, 1.95, 0.14];
const C15a = frameExact(0, FW_EYES, 2.6, 780, 12, 2, 34, 540) as Cam3, C15b = frameExact(0, FW_EYES, 2.4, 770, 10, 2, 34, 540) as Cam3;
export const WhoWasIt: Shot = ({t}) => {
  const u = t - CUT.s15, cam = mixCam(C15a, C15b, ease(u / 1.2));
  const sw = ease((t - (CUT.s15 + 0.45)) / 0.38);                       // from one end of the lane to the other
  const eyes = ease((t - (CUT.s15 + 0.4)) / 0.14);                      // the eyes go first
  const people: P3[] = [
    {id: 'father', pos: FW, noShadow: true, draw: (p: PP) => (
      <ClipQuad id="s15win" cam={cam} quad={openingQuad({x: W.x, y: W.y + 0.02, w: 2.6, h: 2.0}, 0.02)}>
        <LampRig {...p} look={FATHER} t={t} seed={31} shadow={false} autoPose={false} darts={false} weight={false} life={{blink: 0}}
          acting={never([[-1, 'concern']])} aim={[mix(-0.95, 0.95, eyes), 0.1]} turn={mix(-0.66, 0.66, sw)} pitch={0.08} tilt={mix(-4, 4, sw)}
          hands={{l: [-124, -404], r: [124, -404]}} elbows={never({l: [-172, -396], r: [172, -396]})} handShape={never({l: 'relaxed', r: 'relaxed'})} />
      </ClipQuad>
    )},
  ];
  return <NStage t={t} cam={cam} seed="n15" preset={LYCIA_DAWN} light="lowSun" close people={people} set={<Lane t={t} hour="dawn" trees={false} />} />;
};

/* =====================================================================================================================
   S16 · TO THANK · inside, by day. On his knees on the floor, the second bag held to his chest in both hands, face lifted
   to the roof beams, eyes wet. On "thank" his eyes and head go to the window (screen left). A slow push in.
   ===================================================================================================================== */
const DAY_ROOM = {...ROOM_LAMP, keyColor: '#C8D6F4', litTint: [0.84, 0.92, 1.12], hemiSky: '#8E9CCC', hemiGround: '#4A4A5C'} as typeof ROOM_LAMP;       // grey first light through the window: cool, not lamp-warm
const KP: V3 = [0.3, 0, -2.05], K_EYES: V3 = [0.3, 1.24, -2.05];
const C16a = frameExact(0, K_EYES, 2.4, 660, 70, 3, 34, 560) as Cam3, C16b = frameExact(0, K_EYES, 2.0, 640, 70, 3, 34, 560) as Cam3;       // close: the face and the purse at his chest above the caption band
const KNEEL_PLAN: Plan = [{at: -20, do: 'kneelDown', dur: 0.3}];
export const ToThank: Shot = ({t}) => {
  const u = t - CUT.s16, cam = mixCam(C16a, C16b, ease(u / 1.45));
  const look = ease((t - (T.thank - 0.12)) / 0.3), eyes = ease((t - (T.thank - 0.16)) / 0.12);
  const breath = 4 * Math.sin(t * 2.6);
  const hands = {l: [-36, -364 + breath] as Pt, r: [36, -360 + breath] as Pt};
  const poseAdd = (st: BodyState): BodyState => ({...st, hands, handShape: {l: 'grip', r: 'grip'}, pitch: mix(-0.26, -0.06, look), turn: 0});
  const people: P3[] = [
    {id: 'father', pos: KP, draw: (p: PP) => {
      const ctx = ACTOR_CTX(1, 31), st = poseAdd(bodyAt(t, KNEEL_PLAN, ctx)), xf = actorXf(st, {x: p.x, y: p.y, scale: p.scale, frontK: 1});
      const bag = xf.fwd([0, -318]);
      const common = {...RIGX, kneelSoft: true, look: FATHER, x: p.x, y: p.y, scale: p.scale, t, seed: 31, plan: KNEEL_PLAN, view: 'front' as const, shadow: false, darts: false, weight: false,
        life: {blink: 0, poseBlend: 'inertial'}, poseAdd, acting: never([[-1, 'grief'], [T.thank - 0.1, 'curious']]),
        aim: [mix(0, -0.9, eyes), mix(-0.8, 0.0, eyes)] as Pt, turn: mix(0, -0.34, look)};
      return <g>
        <BodyActor {...(common as unknown as React.ComponentProps<typeof BodyActor>)} />
        <Purse x={bag[0]} y={bag[1]} s={400 * p.scale * 1.25} rot={-4} />
        <BodyActor {...(common as unknown as React.ComponentProps<typeof BodyActor>)} armsOnly />
      </g>;
    }},
  ];
  return <NStage t={t} cam={cam} seed="n16" preset={DAY_ROOM} light="window" lamps={[{kind: 'window', at: [W.x, 1.8, -0.45], n: 3}]} lampsOnly dim={0.25} close people={people}
    set={<PoorRoom t={t} lamp={0} />} />;
};

/* =====================================================================================================================
   S17 · THE WATCH · ONE locked camera inside, night, moon only. The window top-left of centre; the father sits on the floor
   against the wall beside it; the youngest asleep along the wall. Three nights as jump-changes (the moon's square on the
   floor jumps, his pose changes), a counter NIGHT 1 / 2 / 3 that rolls. HOLD 27.1-28.7 (one slow nod). SNAP on "lands":
   the third bag flies in through the window and lands beside him; his head whips to it; by 29.2 he is getting up.
   ===================================================================================================================== */
const WATCH_MOON = {...ROOM_MOON, keyDir: [-0.25, 0.55, -0.8], keyI: 1.8, hemiSky: '#6078D4', hemiGround: '#2E3256'} as typeof ROOM_MOON;
const CW: Cam3 = {pos: [-0.95, 1.3, -4.0], target: [-1.45, 0.35, -0.4], fov: 62};
/** NIGHT AFTER NIGHT: each night is its own framing (time passes at each cut): wide, then near on the tired man, then wide from a step to the side for the landing */
const CW_N: Cam3[] = [CW, {pos: [-1.3, 1.2, -3.0], target: [-1.9, 0.85, -0.8], fov: 56}, {pos: [-0.15, 1.15, -2.95], target: [-1.6, 0.44, -0.7], fov: 70}];   // night 3: nearer, from the sleeping girl's side
const FP: V3 = [-1.92, 0, -0.8], GIRL: V3 = [-0.28, 0, -1.0];
const LAND: V3 = [-1.46, 0, -0.95], BAG0: V3 = [W.x + 0.05, W.y + 0.32, -0.45];
const MOONS: [number, number][] = [[-1.05, -1.6], [-0.78, -1.82], [-0.55, -2.02]];
const NIGHT_AT = [CUT.s17 + 0.12, T.after - 0.02, T.stays - 0.02];
const nightOf = (t: number) => (t < NIGHT_AT[1] ? 0 : t < NIGHT_AT[2] ? 1 : 2);
const THROW0 = T.lands - 0.42, RISE = T.lands + 0.16;
const WATCH_PLAN: Plan = [{at: -20, do: 'kneelDown', dur: 0.3}, {at: RISE, do: 'standFromKneel', dur: 0.55}];
/** the bag in flight and after it lands: world position, spin, squash */
const bagAt = (t: number): {p: V3; rot: number; squash: number; on: boolean} => {
  const Dd = T.lands - THROW0;
  if (t < THROW0) return {p: BAG0, rot: 0, squash: 0, on: false};
  if (t < T.lands) {
    const tau = t - THROW0, k = tau / Dd, vy = (0 - BAG0[1] + 4.9 * Dd * Dd) / Dd;
    return {p: [mix(BAG0[0], LAND[0], k), BAG0[1] + vy * tau - 4.9 * tau * tau, mix(BAG0[2], LAND[2], k)], rot: 360 * k, squash: 0, on: true};
  }
  const c = t - T.lands, hop = c < 0.2 ? 0.07 * Math.sin(Math.PI * c / 0.2) : 0;
  const sq = c < 0.1 ? 1 - c / 0.1 : c > 0.2 && c < 0.27 ? 0.45 * (1 - (c - 0.2) / 0.07) : 0;
  return {p: [LAND[0] + 0.07 * outExpo(c / 0.3), hop, LAND[2]], rot: 360 + 10 * outExpo(c / 0.3) - 10 * outExpo((c - 0.2) / 0.2), squash: sq, on: true};
};
/** three coins jump out of the purse's mouth when it lands, and settle flat */
const COINS = [[-0.16, 0.13, 0.05], [0.12, 0.09, -0.06], [0.2, 0.16, 0.08]];
const SleepingGirl: React.FC<{x: number; y: number; s: number; t: number}> = ({x, y, s, t}) => {
  const b = 0.012 * Math.sin(t * 1.4);                                    // she breathes, slow
  const m = (v: number) => v * s;
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={m(0.01)} rx={m(0.72)} ry={m(0.06)} fill="#0E0C14" opacity={0.35} />
      {/* the rolled cloth under her head */}
      <ellipse cx={m(-0.58)} cy={m(-0.05)} rx={m(0.17)} ry={m(0.07)} fill="#8A7A62" stroke={INK} strokeWidth={m(0.012)} />
      {/* the blanket over her, a long low hump, folds */}
      <path d={`M ${m(-0.48)} 0 C ${m(-0.46)} ${m(-0.2 - b)}, ${m(-0.2)} ${m(-0.27 - b)}, ${m(0.02)} ${m(-0.25 - b)} C ${m(0.3)} ${m(-0.23)}, ${m(0.5)} ${m(-0.15)}, ${m(0.66)} 0 Z`}
        fill="#5C6278" stroke={INK} strokeWidth={m(0.013)} strokeLinejoin="round" />
      <path d={`M ${m(0.02)} ${m(-0.25 - b)} C ${m(0.3)} ${m(-0.23)}, ${m(0.5)} ${m(-0.15)}, ${m(0.66)} 0 L ${m(0.3)} 0 C ${m(0.32)} ${m(-0.1)}, ${m(0.2)} ${m(-0.18)}, ${m(0.02)} ${m(-0.25 - b)} Z`} fill="#454A5E" opacity={0.8} />
      <path d={`M ${m(-0.2)} ${m(-0.22)} C ${m(-0.1)} ${m(-0.12)}, ${m(-0.06)} ${m(-0.06)}, ${m(-0.08)} 0`} fill="none" stroke="#3E4256" strokeWidth={m(0.012)} strokeLinecap="round" />
      {/* her head on the cloth, lying on her side toward us: the mantle round it, eyes shut */}
      <g transform={`translate(${m(-0.56)} ${m(-0.15)}) rotate(-80)`}>
        <ellipse cx={0} cy={0} rx={m(0.115)} ry={m(0.13)} fill="#66688A" stroke={INK} strokeWidth={m(0.013)} />
        <ellipse cx={0} cy={m(0.018)} rx={m(0.082)} ry={m(0.095)} fill="#E2B890" stroke={INK} strokeWidth={m(0.01)} />
        <path d={`M ${m(-0.045)} ${m(0.005)} q ${m(0.02)} ${m(0.014)} ${m(0.036)} 0 M ${m(0.012)} ${m(0.005)} q ${m(0.02)} ${m(0.014)} ${m(0.036)} 0`} fill="none" stroke={INK} strokeWidth={m(0.008)} strokeLinecap="round" />
        <circle cx={m(-0.05)} cy={m(0.045)} r={m(0.016)} fill="#E89A8A" opacity={0.45} /><circle cx={m(0.05)} cy={m(0.045)} r={m(0.016)} fill="#E89A8A" opacity={0.45} />
        <path d={`M ${m(-0.012)} ${m(0.07)} q ${m(0.012)} ${m(0.008)} ${m(0.024)} 0`} fill="none" stroke="#8A4A3A" strokeWidth={m(0.007)} strokeLinecap="round" />
      </g>
      {/* one small hand out on the blanket under her chin */}
      <ellipse cx={m(-0.36)} cy={m(-0.2 - b)} rx={m(0.045)} ry={m(0.03)} fill="#E2B890" stroke={INK} strokeWidth={m(0.009)} />
    </g>
  );
};
/** the blanket round the father's shoulders on the third night (rig units, over the upper body; hands inside it) */
const Blanket: React.FC = () => (
  <g>
    <path d="M -58 -400 C -112 -412, -156 -384, -170 -320 C -180 -260, -172 -190, -150 -138 L 8 -138 C 4 -200, -2 -262, -8 -318 C -20 -340, -40 -372, -58 -400 Z" fill="#6E5E7C" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M 58 -400 C 112 -412, 156 -384, 170 -320 C 180 -260, 172 -190, 150 -138 L 4 -138 C 10 -200, 14 -262, 18 -318 C 26 -344, 42 -372, 58 -400 Z" fill="#6E5E7C" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M 14 -312 C 10 -260, 8 -200, 6 -140" fill="none" stroke="#4A3E5A" strokeWidth={6} strokeLinecap="round" />
    <path d="M 100 -380 C 136 -340, 150 -250, 140 -150 L 110 -150 C 118 -240, 112 -320, 84 -372 Z" fill="#54466A" opacity={0.8} />
    <path d="M -150 -170 L -76 -170 M 150 -170 L 76 -170" stroke="#A89470" strokeWidth={8} strokeLinecap="round" opacity={0.85} />
  </g>
);
export const Watch: Shot = ({t}) => {
  const n = nightOf(t), moon = MOONS[n], c = t - T.lands, bag = bagAt(t);
  // each night is its own framing and each one creeps in a little (a locked camera on a kneeling man is a frozen frame)
  const cam = drift(CW_N[n], c01((t - (n === 0 ? CUT.s17 : NIGHT_AT[n])) / [0.8, 1.1, 3.0][n]), ([[0.05, 0.015, 0.06], [0.04, 0.012, 0.05], [0.12, 0.03, 0.16]] as V3[])[n]);
  // THE HOLD: one slow nod (he dozes) and back
  const nod = n === 2 ? 0.26 * Math.sin(Math.PI * c01((t - 27.45) / 1.0)) : 0, doze = n === 2 ? 0.7 * bump(t, 27.65, 28.1, 0.25) : 0;
  // THE SNAP: the eyes in 2 frames, the head in 4, a flinch
  const snapE = ease(c / 0.07), snapH = ease((c - 0.02) / 0.12), flinch = c > 0 ? Math.exp(-c * 6) * c01(c / 0.05) : 0;
  const ctx = ACTOR_CTX(1, 33);
  const nightHands: [Pt, Pt][] = [[[-82, -262], [82, -262]], [[-82, -262], [34, -548]], [[-40, -330], [40, -330]]];
  const poseAdd = (st: BodyState, tt: number): BodyState => {
    if (tt >= RISE + 0.05) return {...st, pitch: st.pitch + 0.1, turn: -0.25};
    const [l, r0] = nightHands[n], rub = n === 1 ? Math.sin(tt * 10) : 0, r: Pt = [r0[0] + 6 * rub, r0[1] - 16 * rub];   // night 2: he rubs his eye
    const pitch = [-0.12, 0.12, -0.16][n] + nod;
    return {...st, hands: {l, r}, handShape: {l: 'relaxed', r: n === 1 ? 'fist' : 'relaxed'}, pitch: mix(pitch, 0.32, snapH), turn: mix(-0.3, -0.22, snapH),
      tilt: (n === 1 ? 7 : 0) * (1 - snapH), headY: -10 * flinch, eyesClosed: Math.max(n === 1 ? 0.32 : 0, doze) * (1 - snapE)};
  };
  // after he is up: he goes toward the door (screen left), fast
  const go = ease((t - (RISE + 0.45)) / 0.5);
  const fpos: V3 = [FP[0] + 1.1 * go, 0, FP[2] - 0.25 * go];
  const bagS = scr(cam, bag.p);
  const people: P3[] = [
    {id: 'girl', pos: GIRL, raw: true, draw: () => { const q = scr(cam, GIRL); return <g transform={`translate(${2 * q.x} 0) scale(-1 1)`}><SleepingGirl x={q.x} y={q.y} s={q.ppm} t={t} /></g>; }},
    {id: 'father', pos: fpos, draw: (p: PP) => {
      const st = poseAdd(bodyAt(t, WATCH_PLAN, ctx), t), xf = actorXf(st, {x: p.x, y: p.y, scale: p.scale, frontK: 1});
      const o = xf.fwd([0, 0]);
      return <g>
        <BodyActor {...(RIGX as object)} kneelSoft look={FATHER} x={p.x} y={p.y} scale={p.scale} t={t} seed={33} plan={WATCH_PLAN} view="front" shadow={false} darts={false} weight={false}
          life={{blink: 0, poseBlend: 'inertial'} as never} poseAdd={poseAdd} acting={never([[-1, 'concern'], [T.lands + 0.02, 'wonder']])}
          aim={[mix(-0.6, -0.55, snapE), mix(-0.55, 0.6, snapE)]} />
        {n === 2 && t < RISE + 0.1 && <g transform={`translate(${o[0]} ${o[1]}) scale(${p.scale})`} opacity={1 - c01((t - RISE) / 0.1)}><Blanket /></g>}
      </g>;
    }},
    ...(bag.on ? [{id: 'bag', pos: bag.p, raw: true, draw: () => (
      <g>
        <Glow2 id="s17bag" x={bagS.x} y={bagS.y - bagS.ppm * 0.08} rx={bagS.ppm * 0.17} color="#C8D4FF" o={0.4} />
        <Purse x={bagS.x} y={bagS.y} s={bagS.ppm * 1.25} rot={bag.rot} squash={bag.squash} />
        {c > 0.04 && COINS.map(([dx, h, dz], i) => {
          const cc = c - 0.04 - i * 0.03; if (cc < 0) return null;
          const k = c01(cc / 0.32), y = h * Math.sin(Math.PI * k) * (1 - 0.4 * k), q = scr(cam, [LAND[0] + 0.07 + dx * outExpo(k), Math.max(0, y), LAND[2] + dz * k]);
          return <Coin key={i} x={q.x} y={q.y - q.ppm * 0.012} s={q.ppm * 1.25} tilt={k < 1 ? (cc * 3.2 + i * 0.3) % 1 : 0.82} rot={i * 30} />;
        })}
      </g>) } as P3] : []),
  ];
  // the moonbeam from the window to its square on the floor, with dust in it
  const wq = openingQuad({x: W.x, y: W.y, w: W.w, h: W.h}, -0.42).map((v) => scr(cam, v));
  const fq = [[-0.42, -0.36], [0.42, -0.36], [0.42, 0.36], [-0.42, 0.36]].map(([dx, dz]) => scr(cam, [moon[0] + dx, 0.02, moon[1] + dz]));
  const beam = (
    <g>
      <defs><filter id="s17bb" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={10} /></filter></defs>
      <path d={`M ${wq[0].x} ${wq[0].y} L ${wq[1].x} ${wq[1].y} L ${fq[2].x} ${fq[2].y} L ${fq[3].x} ${fq[3].y} Z`} fill="#B8C8FF" opacity={0.1} filter="url(#s17bb)" />
      <path d={`M ${wq[3].x} ${wq[3].y} L ${wq[2].x} ${wq[2].y} L ${fq[1].x} ${fq[1].y} L ${fq[0].x} ${fq[0].y} Z`} fill="#B8C8FF" opacity={0.08} filter="url(#s17bb)" />
      {Array.from({length: 14}, (_, i) => {
        const k = ((i * 0.37 + t * 0.05 * (1 + (i % 3) * 0.3)) % 1), a = wq[0], b = fq[(i % 2) + 1];
        const x = mix(a.x, b.x, k) + 26 * Math.sin(i * 2.1 + t * 0.6), y = mix(a.y, b.y, k);
        return <circle key={i} cx={x} cy={y} r={2.4} fill="#E4ECFF" opacity={0.5 * Math.sin(Math.PI * k)} />;
      })}
    </g>
  );
  // the counter: ONE text that rolls (over three frames) from night to night
  const roll = 1;                                                        // each night is a cut now: the count changes ON the cut, no roll
  const lab = (i: number, y: number, o: number) => (
    <div key={i} style={{position: 'absolute', left: 0, top: 0, opacity: o, transform: `translateY(${y}px)`}}>
      <Label text={`NIGHT ${i + 1}`} at={NIGHT_AT[0]} until={T.lands + 0.6} x={1000} y={250} anchor="end" size={64} color="#E9DFC8" g="label:night" t={t} />
    </div>
  );
  return (
    <NStage t={t} cam={cam} seed="n17" preset={WATCH_MOON} light="moon" dim={0.3} particles={null} people={people}
      set={<PoorRoom t={t} lamp={0} moon={moon} east />} over={beam}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 420, overflow: 'hidden'}}>
        {n > 0 && roll < 1 && lab(n - 1, -40 * roll, 1 - roll)}
        {lab(n, n > 0 ? 40 * (1 - roll) : 0, n > 0 ? roll : 1)}
      </div>
    </NStage>
  );
};

/* =====================================================================================================================
   S18 · RUNS · the lane at night, knees up on the low door. It flies open and he runs out, toward the lens and past it.
   ===================================================================================================================== */
const C18: Cam3 = frameExact(0, [D.x - 0.3, 1.0, 0.8], 2.9, 860, -24, 2, 40, 540) as Cam3;
const RUN0: V3 = [D.x, 0, -0.25], RUN1: V3 = [1.3, 0, 2.75];
const OPEN = CUT.s18 + 0.02, OUT = OPEN + 0.08;
export const Runs: Shot = ({t}) => {
  const cam = drift(C18, ease((t - CUT.s18) / 0.65), [-0.05, 0.0, 0.08]);
  const k = c01((t - OUT) / (CUT.s19 + 0.05 - OUT)), pos: V3 = [mix(RUN0[0], RUN1[0], k), 0, mix(RUN0[2], RUN1[2], k)];
  const door = Math.min(1, outExpo((t - OPEN) / 0.12)) + 0.04 * ring(t, OPEN + 0.12, 2.4, 4);
  const people: P3[] = [
    {id: 'father', pos, draw: (p: PP) => {
      const ph = Math.max(0, t - OUT) * 3.4, pump = Math.sin(Math.PI * ph), fly = Math.abs(Math.sin(Math.PI * ph));
      const body = <LampRig {...p} y={p.y - 12 * fly * p.scale} look={FATHER} t={t} seed={34} shadow={false} autoPose={false} darts={false} weight={false}
        walking walkSpeed={150} life={{blink: 0, stepsPerSec: 3.4} as never} acting={never([[-1, 'concern']])} aim={[0.2, 0.0]} turn={0.1} pitch={0.04} tilt={2.5 * pump}
        hands={{l: [-132 + 6 * pump, -286 - 84 * pump], r: [132 + 6 * pump, -286 + 84 * pump]}} handShape={never({l: 'fist', r: 'fist'})} />;
      return pos[2] < 0.3 ? <ClipQuad id="s18door" cam={cam} quad={openingQuad({x: D.x, y: 0.1, w: D.w, h: D.h - 0.1}, 0.02)}>{body}</ClipQuad> : body;
    }},
  ];
  return <NStage t={t} cam={cam} seed="n18" preset={LYCIA_NIGHT} light="moon" people={people} set={<Lane t={t} hour="night" trees={false} lowLamp={0.5} lowDoor={c01(door)} />} />;
};

/* =====================================================================================================================
   S19 · FEET · insert, low and side-on on the paving, the camera running with him: bare feet slap down twice, the hem flies,
   a little dust stays low. Drawn as flat art over the real lane (legs from above the frame, real feet: heel, arch, toes).
   ===================================================================================================================== */
const RUN_V = 4.2, STRIDE_T = 0.6, STANCE = 0.27, FZ = 2.3;
const hipX = (t: number) => 1.1 - RUN_V * (t - CUT.s19);
const C19 = (t: number) => frameExact(0, [hipX(t) - 0.02, 0.2, FZ], 1.4, 800, 0, 3, 40, 540) as Cam3;
/** where one foot is (world x, height of the ankle) and its pitch (deg, + = toes up) */
const footOf = (t: number, off: number): {x: number; y: number; pitch: number; plant: number} => {
  const ph = ((t - CUT.s19) / STRIDE_T + off + 10) % 1;
  if (ph < STANCE) {
    const tc = t - ph * STRIDE_T, xw = hipX(tc) - 0.3;                  // planted where it struck: it does not slide
    const roll = c01((ph - STANCE * 0.55) / (STANCE * 0.45));
    return {x: xw, y: 0.07 + 0.05 * roll, pitch: -32 * roll, plant: tc};
  }
  const s = (ph - STANCE) / (1 - STANCE);
  const rel = mix(0.32, -0.3, ease(s)), lift = 0.3 * Math.sin(Math.PI * Math.pow(s, 0.8));
  return {x: hipX(t) + rel, y: 0.07 + lift, pitch: mix(-40, 8, ease(s)), plant: -1};
};
const ik2 = (h: Pt, a: Pt, l1: number, l2: number): Pt => {
  const dx = a[0] - h[0], dy = a[1] - h[1], d = Math.min(l1 + l2 - 1e-4, Math.hypot(dx, dy));
  const ang = Math.atan2(dy, dx), cosA = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), A = Math.acos(Math.max(-1, Math.min(1, cosA)));
  // the knee bends FORWARD (toward -x, the way he runs). In world y-up coordinates.
  const k1: Pt = [h[0] + l1 * Math.cos(ang + A), h[1] + l1 * Math.sin(ang + A)], k2: Pt = [h[0] + l1 * Math.cos(ang - A), h[1] + l1 * Math.sin(ang - A)];
  return k1[0] < k2[0] ? k1 : k2;
};
/** a bare foot from the side, toes pointing LEFT. Origin: the ankle. px per metre s. */
const BareFoot: React.FC<{x: number; y: number; s: number; pitch: number; far?: boolean}> = ({x, y, s, pitch, far}) => {
  const k = s / 100, sk = far ? SKIN_S : SKIN;
  return (
    <g transform={`translate(${x} ${y}) rotate(${-pitch}) scale(${k})`}>
      {/* one piece of skin: heel, the arch lifted off the ground, the ball, the big toe in front; the top of the foot up to the ankle */}
      <path d="M 2 -8 C 5 -4, 7 0, 7 4 C 7 7, 5 8.5, 2 8.5 C -2 8.5, -4 7, -7 7 C -10 7, -12 8.5, -15 8.5 L -21 8.5 C -24 8.5, -26.5 7.5, -26.5 5.6 C -26.5 4, -25 3.2, -23 3.2 C -19 3, -14 1.5, -9 -1.5 C -6 -3.5, -4 -6, -4 -8 Z"
        fill={sk} stroke={INK} strokeWidth={0.8} strokeLinejoin="round" />
      {/* the shadow side under the foot, the small toes along the front of the sole (skin-tone lines, never ink) */}
      <path d="M 6.5 5 C 5.5 7.8, 3 8.2, 0 8.2 C -3 8.2, -5 6.8, -7 6.8 C -10 6.8, -12 8.2, -15 8.2 L -21 8.2 C -22 8.2, -23 8, -24 7.6 L -23.5 6.6 C -18 7, -12 6.4, -8 5.4 C -3 4.4, 2 4.8, 6.5 5 Z" fill={SKIN_S} opacity={far ? 0.5 : 0.75} />
      <path d="M -21 8.4 C -21.4 7.4, -21.4 6.6, -20.8 6 M -18.6 8.4 C -19 7.5, -19 6.8, -18.4 6.2 M -16.4 8.4 C -16.7 7.6, -16.6 7, -16.1 6.5" fill="none" stroke={SKIN_S} strokeWidth={0.7} strokeLinecap="round" opacity={0.95} />
      <ellipse cx={-25.1} cy={4.5} rx={1.4} ry={0.8} fill="#EBC6A6" opacity={0.85} />
      <ellipse cx={0.5} cy={-2.5} rx={1.6} ry={1.2} fill={SKIN_S} opacity={0.5} />
      <path d="M -10 -0.6 C -7 -2.4, -5 -4.2, -4.6 -6.4" fill="none" stroke="#E2B892" strokeWidth={1.1} strokeLinecap="round" opacity={far ? 0.2 : 0.55} />
    </g>
  );
};
export const Feet: Shot = ({t}) => {
  const cam = C19(t), hx = hipX(t), bob = 0.03 * Math.abs(Math.sin((Math.PI * 2 * (t - CUT.s19)) / STRIDE_T));
  const H: Pt = [hx, 0.92 + bob];
  const S = (w: [number, number, number]) => scr(cam, w);
  const leg = (off: number, far: boolean) => {
    const f = footOf(t, off), A: Pt = [f.x, f.y], K = ik2(H, A, 0.45, 0.45);
    const h = S([H[0] + (far ? 0.04 : 0), H[1], FZ]), kk = S([K[0], K[1], FZ]), a = S([A[0], A[1], FZ]), ppm = a.ppm;
    // the calf: one piece of flesh, swelling behind the shin and narrowing to the ankle
    const dx = a.x - kk.x, dy = a.y - kk.y, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
    const w0 = 0.062 * ppm, w1 = 0.034 * ppm, sw = 0.074 * ppm, side = nx > 0 ? 1 : -1;
    const P = (u: number, w: number) => [kk.x + dx * u + nx * w * side, kk.y + dy * u + ny * w * side];
    const [b1, b2, b3] = [P(0, w0), P(0.35, sw), P(1, w1)], [f1, f2, f3] = [P(1, -w1 * 0.9), P(0.5, -w0 * 0.82), P(0, -w0)];
    const col = far ? SKIN_S : SKIN;
    return (
      <g key={off}>
        <path d={`M ${b1[0]} ${b1[1]} Q ${b2[0]} ${b2[1]} ${b3[0]} ${b3[1]} L ${f1[0]} ${f1[1]} Q ${f2[0]} ${f2[1]} ${f3[0]} ${f3[1]} Z`} fill={col} stroke={INK} strokeWidth={3.2} strokeLinejoin="round" />
        <path d={`M ${P(0.12, w0 * 0.55)[0]} ${P(0.12, w0 * 0.55)[1]} Q ${P(0.4, sw * 0.7)[0]} ${P(0.4, sw * 0.7)[1]} ${P(0.9, w1 * 0.5)[0]} ${P(0.9, w1 * 0.5)[1]}`} fill="none" stroke={SKIN_S} strokeWidth={0.024 * ppm} strokeLinecap="round" opacity={far ? 0.3 : 0.55} />
        <BareFoot x={a.x} y={a.y} s={ppm} pitch={f.pitch} far={far} />
      </g>
    );
  };
  // the dust: crisp low puffs where a foot struck, drifting back and thinning
  const puffs = [0, 0.5].flatMap((off) => [0, 1, 2].map((j) => {
    const ph = ((t - CUT.s19) / STRIDE_T + off + 10) % 1, tc = t - ph * STRIDE_T - j * STRIDE_T, age = t - tc;
    if (age < 0 || age > 0.42 || tc < CUT.s19 - 0.3) return null;
    const x0 = hipX(tc) - 0.3, q = S([x0 + 0.06 + 0.25 * age, 0.02, FZ + 0.02]), k = age / 0.42;
    return <g key={`${off}${j}`} opacity={0.55 * (1 - k)}>
      <ellipse cx={q.x - 0.05 * q.ppm * (1 + k)} cy={q.y - 0.015 * q.ppm} rx={0.05 * q.ppm * (1 + 1.6 * k)} ry={0.018 * q.ppm * (1 + k)} fill="#D8CCB0" />
      <ellipse cx={q.x + 0.06 * q.ppm * (1 + k)} cy={q.y - 0.025 * q.ppm} rx={0.04 * q.ppm * (1 + 1.4 * k)} ry={0.016 * q.ppm * (1 + k)} fill="#CFC2A4" />
    </g>;
  }));
  // the hem of his robe, flying back, cut off by the top of the frame
  const hem = S([hx, 0.46 + bob, FZ]), ppm = hem.ppm, fl = Math.sin(t * 19) * 0.02 * ppm;
  // the knee that is forward lifts the front of the hem; the back of the hem flies out behind (to the right)
  const kneeF = Math.max(...[0, 0.5].map((off) => { const f = footOf(t, off); return ik2(H, [f.x, f.y], 0.45, 0.45)[1]; }));
  const front = S([hx - 0.42, Math.max(0.46, kneeF + 0.06) + bob, FZ]);
  const robe = (
    <g>
      <path d={`M ${front.x} -40 L ${front.x} ${front.y} Q ${hem.x - 0.1 * ppm} ${hem.y + 0.02 * ppm} ${hem.x + 0.16 * ppm} ${hem.y - 0.02 * ppm + fl}
        Q ${hem.x + 0.34 * ppm} ${hem.y - 0.08 * ppm - fl} ${hem.x + 0.5 * ppm} ${hem.y - 0.16 * ppm} L ${hem.x + 0.44 * ppm} -40 Z`} fill={ROBE} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d={`M ${hem.x + 0.08 * ppm} -40 C ${hem.x + 0.12 * ppm} ${hem.y * 0.5}, ${hem.x + 0.24 * ppm} ${hem.y - 0.14 * ppm}, ${hem.x + 0.38 * ppm} ${hem.y - 0.14 * ppm}`} fill="none" stroke={ROBE_S} strokeWidth={0.03 * ppm} strokeLinecap="round" opacity={0.8} />
      <path d={`M ${front.x + 0.08 * ppm} -40 C ${front.x + 0.1 * ppm} ${front.y * 0.5}, ${front.x + 0.06 * ppm} ${front.y - 0.1 * ppm}, ${front.x + 0.12 * ppm} ${front.y - 0.02 * ppm}`} fill="none" stroke={ROBE_S} strokeWidth={0.02 * ppm} strokeLinecap="round" opacity={0.6} />
    </g>
  );
  const people: P3[] = [{id: 'legs', pos: [hx, 0, FZ], raw: true, draw: () => <g>{leg(0.5, true)}{puffs}{leg(0, false)}{robe}</g>}];
  return <NStage t={t} cam={cam} seed="n19" preset={LYCIA_NIGHT} light="moon" people={people} set={<Lane t={t} hour="night" trees={false} lowLamp={0.3} lowDoor={1} />} />;
};

/* =====================================================================================================================
   S20 · AHEAD · over the father's shoulder (his back and head big on the right), down the lane: the hooded back ahead,
   walking, nearer each frame; his hand goes out toward it.
   ===================================================================================================================== */
const NZ = 1.7, FZ20 = 1.3;
const nickX = (t: number) => 1.35 - 1.15 * (t - CUT.s20);                // Nicholas walks west, unhurried
const dadX = (t: number) => 2.72 - 2.15 * (t - CUT.s20);                  // the father runs after him
export const Ahead: Shot = ({t}) => {
  const fx = dadX(t), nx = nickX(t), run = Math.abs(Math.sin(Math.PI * 3.2 * (t - CUT.s20)));
  const cam = frameExact(0, [(fx + nx) / 2 - 0.1, 1.2 - 0.012 * run, 1.55], 3.5, 770, 66, 10, 36, 520) as Cam3;
  const reach = ease((t - (CUT.s20 + 0.12)) / 0.36);
  const people: P3[] = [
    {id: 'nick', pos: [nx, 0, NZ], draw: (p: PP) => (
      <LampRig {...p} look={NICHOLAS_HOODED} holy back t={t} seed={21} shadow={false} autoPose={false} darts={false} weight={false} walking walkSpeed={70} life={{blink: 0, stepsPerSec: 1.9} as never} />
    )},
    {id: 'father', pos: [fx, 0, FZ20], draw: (p: PP) => (
      <LampRig {...p} y={p.y + 8 * run * p.scale} look={FATHER} back t={t} seed={31} shadow={false} autoPose={false} darts={false} weight={false} life={{blink: 0}}
        hands={{l: [mix(-112, -176, reach), mix(-250, -430, reach)], r: [118, -262 + 12 * run]}} handShape={never({l: reach > 0.5 ? 'open' : 'relaxed', r: 'relaxed'})} />
    )},
  ];
  return <NStage t={t} cam={cam} seed="n20" preset={LYCIA_NIGHT} light="moon" people={people} set={<Lane t={t} hour="night" trees={false} lowDoor={1} />} />;
};

/* =====================================================================================================================
   S21 · CAUGHT · insert from behind: the hooded back big in the frame; the father, off the right edge, reaches in and his
   hand lands on the right shoulder and closes (the back of the hand toward us). He is pulled up short; the hood turns a little.
   ===================================================================================================================== */
const CNP: V3 = [0.75, 0, NZ], CDP: V3 = [1.28, 0, 1.3];
const C21: Cam3 = frameExact(0, [0.98, 1.35, 1.55], 2.9, 800, 66, 8, 34, 520) as Cam3;
const CLOAK = '#4A3A2E';
export const Caught: Shot = ({t}) => {
  const u = t - CUT.s21, cam = drift(C21, ease(u / 0.6), [0.04, 0.0, 0.0]);
  const land = outExpo((u + 0.02) / 0.1), close = ease((u - 0.05) / 0.12);
  const lurch = u < 0.07 ? 7 * u / 0.07 : 7 * Math.exp(-(u - 0.07) * 7) * Math.cos((u - 0.07) * 14);   // pulled up short
  const turn = ease((u - 0.22) / 0.32);
  const nq = scr(cam, CNP), ns = nq.ppm / 400;
  const shoulder: Pt = [nq.x + 96 * ns, nq.y - 426 * ns + lurch * ns];
  const people: P3[] = [
    {id: 'nick', pos: CNP, draw: (p: PP) => (
      <LampRig {...p} y={p.y + lurch * p.scale} look={NICHOLAS_HOODED} holy back t={t} seed={21} shadow={false} autoPose={false} darts={false} weight={false} life={{blink: 0}}
        turn={0.22 * turn} hands={{l: [-104, -222], r: [104, -222]}} handShape={never({l: 'relaxed', r: 'relaxed'})} />
    )},
    {id: 'father', pos: CDP, draw: (p: PP) => {
      const tgt: Pt = [(shoulder[0] - p.x) / p.scale, (shoulder[1] - p.y) / p.scale + 6];
      const from: Pt = [-150, -480];
      return <LampRig {...p} look={FATHER} back t={t} seed={31} shadow={false} autoPose={false} darts={false} weight={false} life={{blink: 0}}
        hands={{l: [mix(from[0], tgt[0], land), mix(from[1], tgt[1], land)], r: [110, -240]}} handShape={never({l: close > 0.5 ? 'grip' : 'open', r: 'relaxed'})} />;
    }},
  ];
  return <NStage t={t} cam={cam} seed="n21" preset={LYCIA_NIGHT} light="moon" close people={people} set={<Lane t={t} hour="night" trees={false} lowLamp={0} lowDoor={1} />} />;
};

/* =====================================================================================================================
   S22 · THE HOOD · over the father's shoulder (his back and head big on the right), Nicholas from the front, a little left
   of centre. The hood is up, his face in deep shadow; on "Nicholas" his hand pushes it back: the hood falls (drawn, three
   frames), never a fade. Moonlight on a young, calm face, eyes to the father. On "young man next door" the father's head
   tips and the camera eases wider so the lit window of the tall house shows beside Nicholas.
   ===================================================================================================================== */
const NP: V3 = [0.55, 0, 1.7], N_EYES: V3 = [0.55, 1.5, 1.7], DAD: V3 = [1.4, 0, 1.36];
const C22a = frameExact(0, N_EYES, 2.3, 768, 78, 1, 34, 430) as Cam3, C22b = frameExact(0, N_EYES, 2.8, 800, 74, 1, 34, 450) as Cam3;
const HOOD_OFF = T.nicholas3;
export const Hood: Shot = ({t}) => {
  const u = t - CUT.s22, cam = mixCam(C22a, C22b, ease((t - (T.youngMan - 0.1)) / 1.0));
  const cd = drift(cam, ease(u / 2.7), [0.0, 0.0, 0.05]);
  const up = ease((t - (HOOD_OFF - 0.24)) / 0.2), down = ease((t - (HOOD_OFF + 0.14)) / 0.42), hand = up * (1 - down);
  const off = t >= HOOD_OFF, fall = c01((t - HOOD_OFF) / 0.13);
  const tip = 0.09 * ease((t - (T.youngMan - 0.05)) / 0.5);
  const people: P3[] = [
    {id: 'nick', pos: NP, draw: (p: PP) => {
      const s = p.scale, hx = p.x, hy = p.y - 640 * s;
      return <g>
        <LampRig {...p} look={off ? NICHOLAS_CLOAK : NICHOLAS_HOODED} holy t={t} seed={21} shadow={false} autoPose={false} darts={false} weight={false} life={{blink: 0}}
          acting={never([[-1, 'solemn'], [HOOD_OFF + 0.2, 'gentle']])} aim={[0.32, 0.04]} turn={0.12} pitch={off ? 0 : 0.08 * (1 - up)}
          hands={{l: [-104, -222], r: [mix(104, 168, hand), mix(-222, -588, hand)]}} handShape={never({l: 'relaxed', r: hand > 0.5 ? 'open' : 'relaxed'})} />
        {/* the face in the hood's deep shadow, until it goes back */}
        {!off && <g opacity={0.62 * (1 - 0.5 * up)}>
          <defs><filter id="s22sb" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={18 * s} /></filter></defs>
          <ellipse cx={hx + 4 * s} cy={hy - 30 * s} rx={118 * s} ry={104 * s} fill="#07050A" filter="url(#s22sb)" />
        </g>}
        {/* the hood falling back off the crown (drawn over three frames), then gone onto the shoulders behind */}
        {off && fall < 1 && <g opacity={1 - 0.3 * fall}>
          <path d={`M ${hx - 160 * s} ${hy - (60 + 70 * fall) * s} C ${hx - 150 * s} ${hy - (200 + 30 * fall) * s}, ${hx + 150 * s} ${hy - (200 + 30 * fall) * s}, ${hx + 160 * s} ${hy - (60 + 70 * fall) * s}
            C ${hx + 110 * s} ${hy - (140 + 60 * fall) * s}, ${hx - 110 * s} ${hy - (140 + 60 * fall) * s}, ${hx - 160 * s} ${hy - (60 + 70 * fall) * s} Z`} fill={CLOAK} stroke={INK} strokeWidth={8 * s} strokeLinejoin="round" />
        </g>}
      </g>;
    }},
    {id: 'father', pos: DAD, draw: (p: PP) => (
      <LampRig {...p} look={FATHER} back t={t} seed={31} shadow={false} autoPose={false} darts={false} weight={false} life={{blink: 0}} tilt={-6 * tip / 0.09} pitch={tip}
        hands={{l: [-120, -300], r: [110, -240]}} handShape={never({l: 'relaxed', r: 'relaxed'})} />
    )},
  ];
  return (
    <NStage t={t} cam={cd} seed="n22" preset={LYCIA_NIGHT} light="moon" people={people} set={<Lane t={t} hour="night" trees={false} lowLamp={0} lowDoor={1} />}>
      <Label text="NICHOLAS · NOT YET A BISHOP" at={T.nicholas3 + 0.36} until={CUT.s23} x={72} y={300} anchor="start" size={54} t={t} />
    </NStage>
  );
};

/* =====================================================================================================================
   S23 · AT HIS FEET (THE HERO MOMENT) · from the lane side, a little above (the over-the-shoulder view hid the father behind
   Nicholas: the rig is drawn upright at its feet, so a near figure fills the frame), Nicholas left, the father right. The father, a step away,
   breathing hard, his hand just off the cloak: on "falls" his knees give and land, his hands catch the ground, he bows
   until his forehead is at Nicholas's feet on "feet", and stays; his shoulders shake once on "thanks". Nicholas's hand
   starts down toward him at 36.9.
   ===================================================================================================================== */
const DAD23: V3 = [2.3, 0, 1.66];
const C23a = frameExact(0, [1.52, 0.9, 1.66], 5.0, 700, 34, 9, 38, 540) as Cam3;          // wide enough that the kneeling man is whole in frame, knees and all
const C23b = frameExact(0, [1.52, 0.75, 1.66], 4.8, 760, 34, 9, 38, 540) as Cam3;
const KNEE0 = T.falls - 0.42, FOLD0 = T.falls + 0.04, FOLD_REAL = T.feet - FOLD0, FOLD_PLAN = 1.1;
const HERO_PLAN: Plan = [{at: KNEE0, do: 'kneelDown', dur: 0.44}, {at: FOLD0, do: 'prostrate'}];
/** the fold done in 0.62 s instead of the library's 1.1 s (the same shape) */
const heroTime = (t: number) => (t < FOLD0 ? t : t < T.feet ? FOLD0 + ((t - FOLD0) * FOLD_PLAN) / FOLD_REAL : FOLD0 + FOLD_PLAN + (t - T.feet));
const heroAdd = (ctx: Ctx) => (st: BodyState, t: number): BodyState => {
  const s = warpState(HERO_PLAN, ctx, heroTime(t));
  const pant = t < KNEE0 ? 5 * Math.sin(t * 11) : 0;                      // breathing hard before he goes down
  const shake = 2.2 * Math.sin((t - T.thanks) * 11) * bump(t, T.thanks - 0.02, T.thanks + 0.3, 0.06);
  const pre = t < KNEE0 ? {hands: {l: [-104, -226] as Pt, r: [132 + pant * 0.4, -262 + pant] as Pt}, handShape: {l: 'relaxed' as const, r: 'open' as const}} : {};
  const deep = 20 * ease((t - (T.feet - 0.34)) / 0.34);                    // the last of the bow: the forehead goes on down toward the ground
  return {...s, ...pre, hinge: s.hinge + shake + Math.sign(s.hinge || 1) * deep, pitch: s.pitch + 0.25 * ease((t - (T.feet - 0.3)) / 0.3), headY: s.headY + (t < KNEE0 ? pant * 0.5 : 0) + shake * 1.5};
};
export const AtHisFeet: Shot = ({t}) => {
  const k = outExpo((t - (T.feet - 0.85)) / 0.8), cam = drift(mixCam(C23a, C23b, k), ease((t - T.feet) / 1.3), [0.03, -0.02, 0.04]);
  const ctx = ACTOR_CTX(0, 35), poseAdd = heroAdd(ctx);
  const reach = ease((t - 36.9) / 0.6);
  const people: P3[] = [
    {id: 'nick', pos: NP, draw: (p: PP) => (
      <LampRig {...p} look={NICHOLAS_CLOAK} holy t={t} seed={21} shadow={false} autoPose={false} darts={false} weight={false} life={{blink: 0}}
        acting={never([[-1, 'gentle'], [T.falls + 0.25, 'solemn']])} turn={mix(0.5, 0.74, ease((t - T.falls - 0.1) / 0.5))} aim={[0.85, mix(0.2, 0.9, ease((t - T.falls - 0.2) / 0.5))]}
        pitch={0.05 + 0.45 * ease((t - T.falls - 0.15) / 0.6)} tilt={8 * ease((t - T.falls - 0.15) / 0.6)} hands={{l: [-104, -222], r: [mix(104, 166, reach), mix(-222, -262, reach)]}} handShape={never({l: 'relaxed', r: reach > 0.4 ? 'open' : 'relaxed'})} />
    )},
    {id: 'father', pos: DAD23, draw: (p: PP) => (
      <BodyActor {...(RIGX as object)} kneelSoft look={FATHER} x={p.x} y={p.y} scale={p.scale} t={t} seed={35} plan={HERO_PLAN} view="side" turn={0.42} flip shadow={false} darts={false} weight={false}
        life={{blink: 0, poseBlend: 'inertial'} as never} poseAdd={poseAdd} acting={never([[-1, 'wonder'], [T.falls - 0.3, 'grief'], [T.thanks + 0.2, 'awe']])}
        aim={[-0.5, 0.2]} />
    )},
  ];
  return <NStage t={t} cam={cam} seed="n23" preset={LYCIA_NIGHT} light="moon" people={people} set={<Lane t={t} hour="night" trees={false} lowLamp={0} lowDoor={1} />} />;
};

/* =====================================================================================================================
   S24 · LIFTS HIM · a level two-shot from the lane side, knees up: Nicholas left, the father right, the low house's plain
   wall behind. Nicholas bends and takes the father by the arm (his near hand on the father's upper arm; the father's own
   hand grips Nicholas's forearm) and lifts: the father is on his feet ON "up". Face to face, close. On "promise" the
   father lays his right hand flat on his chest and nods once; Nicholas's hand leaves the arm and rests on his shoulder.
   ===================================================================================================================== */
const DAD24: V3 = [0.8, 0, 1.68], N24a = -0.5, N24b = -0.2;
const C24a = frameExact(0, [0.15, 0.8, 1.69], 3.5, 800, 8, 3, 40, 540) as Cam3, C24b = frameExact(0, [0.4, 1.4, 1.69], 3.0, 740, 8, 3, 40, 540) as Cam3;
const RISE0 = T.nicholas4 + 0.1, STAND0 = T.up - 0.58;
const LIFT_PLAN: Plan = [{at: -20, do: 'kneelDown', dur: 0.3}, {at: -19, do: 'prostrate'}, {at: RISE0, do: 'riseFromProstrate', dur: 0.5}, {at: STAND0, do: 'standFromKneel', dur: 0.58}];
const NICK_PLAN: Plan = [{at: T.but3 + 0.08, do: 'bowWaist', amount: 14, dur: T.up - T.but3 + 0.1}];
export const LiftsHim: Shot = ({t}) => {
  const u = t - CUT.s24, cam = drift(mixCam(C24a, C24b, ease((t - (T.nicholas4 + 0.15)) / (T.up - T.nicholas4 - 0.05))), ease(u / 3.3), [0.04, 0.0, -0.08]);
  const dctx = ACTOR_CTX(0, 35), nctx = ACTOR_CTX(0, 21, true);
  const NP24: V3 = [mix(N24a, N24b, ease((t - (T.but3 + 0.25)) / 0.7)), 0, 1.7];
  const promise = ease((t - (T.promise - 0.2)) / 0.3), nod = 0.14 * Math.sin(Math.PI * c01((t - (T.promise + 0.05)) / 0.5));
  // the father's state now (the hand plan is solved onto it)
  const dadAdd = (st: BodyState, _tt: number): BodyState => {
    // the near hand (toward Nicholas: `r` on a figure that faces left) goes flat on his own chest on "promise"
    const h = st.hands ?? {l: [-92, -217] as Pt, r: [92, -217] as Pt};
    const r: Pt = [mix(h.r[0], 46, promise), mix(h.r[1], -334, promise)];
    return {...st, hands: {l: h.l, r}, handShape: {...(st.handShape ?? {}), r: promise > 0.5 ? 'open' : 'relaxed'} as BodyState['handShape'], pitch: st.pitch + nod};
  };
  // where the father is on screen this frame (the same numbers the stage uses), so Nicholas's hand is solved onto his arm
  const dq = scr(cam, DAD24), dS = dq.ppm / 400;
  const dadXf = () => actorXf(dadAdd(bodyAt(t, LIFT_PLAN, dctx), t), {x: dq.x, y: dq.y, scale: dS, flip: true, frontK: 0});
  const people: P3[] = [
    {id: 'father', pos: DAD24, draw: (p: PP) => (
      <BodyActor {...(RIGX as object)} kneelSoft look={FATHER} x={p.x} y={p.y} scale={p.scale} t={t} seed={35} plan={LIFT_PLAN} view="side" turn={0.56} flip shadow={false} darts={false} weight={false}
        life={{blink: 0, poseBlend: 'inertial'} as never} poseAdd={dadAdd} acting={never([[-1, 'grief'], [T.up - 0.2, 'relief'], [T.promise + 0.1, 'solemn']])} aim={[-0.5, -0.05]} />
    )},
    {id: 'nick', pos: NP24, draw: (p: PP) => {
      const take = ease((t - (T.but3 + 0.12)) / 0.32), letGo = ease((t - (T.promise - 0.1)) / 0.4);
      return <BodyActor {...(RIGX as object)} kneelSoft look={NICHOLAS_CLOAK} holy x={p.x} y={p.y} scale={p.scale} t={t} seed={21} plan={NICK_PLAN} view="side" turn={0.56} shadow={false} darts={false} weight={false}
        life={{blink: 0, poseBlend: 'inertial'} as never} acting={never([[-1, 'gentle'], [T.promise, 'solemn']])} aim={[0.5, -0.05]}
        handsAt={(st, xf) => {
          const restL = xf.fwd([-100, -222]);                             // the far arm hangs at his side all through the bow
          if (take <= 0) return {l: restL};
          const dx = dadXf(), arm = dx.fwd([150, -310]), sh = dx.fwd([146, -330]);
          const rest = xf.fwd([92, -218]), target: Pt = [mix(arm[0], sh[0], letGo), mix(arm[1], sh[1], letGo) + 6];
          return {l: restL, r: [mix(rest[0], target[0], take), mix(rest[1], target[1], take)]};
        }}
        handShape={never({l: 'relaxed', r: take > 0.6 ? 'grip' : 'relaxed'})} />;
    }},
  ];
  return <NStage t={t} cam={cam} seed="n24" preset={LYCIA_NIGHT} light="moon" people={people} set={<Lane t={t} hour="night" trees={false} lowLamp={0} lowDoor={1} />} />;
};
