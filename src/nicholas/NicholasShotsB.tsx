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
import {foldedHands} from '../engine/hands/TwoHands';
import {HAND_SHAPES, type HandPose3} from '../characters/HandModel';
import {BowedFather} from './NicholasBow';
import {RunLeg, STRIDE_T, footOf as runFoot, hipXu, hipY, legsAt} from './NicholasRun';
import {CUT, T} from './nicholasTimes';
import {FATHER, NICHOLAS_CLOAK, NICHOLAS_HOODED} from './NicholasCast';
import {LOW_H, Lane, PoorRoom, ROOM} from './NicholasWorld';
import {ClipQuad, Coin, Glow2, INK, LYCIA_DAWN, LYCIA_NIGHT, NStage, P3, Purse, ROOM_LAMP, ROOM_MOON, bump, c01, drift, ease, mix, mixCam, openingQuad, outExpo, ring, scr} from './NicholasArt';

type Shot = React.FC<{t: number}> | null;
type PP = {x: number; y: number; scale: number};
type Pt = [number, number];
const never = (x: unknown) => x as never;
const W = LOW_H.win, D = LOW_H.door;
/** NIGHT 3, the father's house seen from the lane, the SAME in every shot from the door flying open to "tell no one": he watched in the
    dark by the window, his one lamp burning low on the table deep in the room, so the open doorway shows a DIM amber room and a faint
    light on the stones (a bright doorway one cut after a blue moonlit room was a different house) */
const N3 = {lamp: 0.15, spill: 0.45} as const;
/** the switches LampRig turns on, for the BodyActor figures (BodyActor draws a CharacterRig, not a LampRig) */
const RIGX = {roundShoulders: true, turnMode: 'threeQuarter', armSolve: 'natural'} as const;
const ACTOR_CTX = (frontK: number, seed: number, holy = false): Ctx => ({holy, seed, roundShoulders: true, build: 1, frontK, ...({realArms: true} as object)});
/** a plan read at a WARPED time (a move done faster than the library's own timing, the shape kept) */
const warpState = (plan: Plan, ctx: Ctx, tw: number): BodyState => bodyAt(tw, plan, ctx);
const SKIN = '#C89A70', SKIN_S = '#A87A52', ROBE = '#8C7C64', ROBE_S = '#6C5E4A';
/* HANDS OF A MAN SEEN FROM BEHIND (owner 2026-12-23: "its flipped the wrong way and his thumb on right hand is on the right it should be on
   the left"). The rig draws a figure's two hands as it sees them from the FRONT; from behind, the hand on the right of the picture is his real
   right hand, so its shape has to be the other hand's (`mirror`), or the thumb of a hand whose back we see is on the wrong side.
   BEHIND = that switch. CLOSED_ON = a hand closed on a shoulder or an arm, its back toward us: the fingers go over and round the far side,
   the thumb stays on our side. LAID_ON = an open hand laid on a shoulder, the fingers long and a little curved. */
const BEHIND = {mirror: true} as const;
// the library's own hand for this (`hug`: "the palm laid on a big round thing: a shoulder, an arm"; it is placed by its PALM): `grip` = how big the
// thing it lies on is, in hand lengths. A small one wraps the fingers round an arm; a big one lays them over a shoulder.
const CLOSED_ON: HandPose3 = {...HAND_SHAPES.hug, grip: 0.6, flex: 12}, LAID_ON: HandPose3 = {...HAND_SHAPES.hug, grip: 1.5};


/* =====================================================================================================================
   S15 · WHO WAS IT · grey dawn, the lane. The father stands INSIDE at his small window and leans on its sill: his elbows
   rest on the sill, his forearms come out over it and his hands hang down in front of it. He looks down the lane one way,
   then the other. Nobody.
   (Owner 2026-12-22: "make the fathers arms properly leaning on the inside of the window with his arms slightly hanging
   out ... make sure they arent glitching through or going through the window frame ... arms and hands fully drawn".)
   HOW: this figure's head alone is as wide as the real opening (0.8 m), so in this one shot he is drawn at K15 of his
   size: head, beard and shoulders then sit INSIDE the opening with room round them. His body is cut by the opening as the
   thick wall really cuts it (its outer AND its inner edge); his arms are drawn after it, over the sill board.
   ===================================================================================================================== */
const K15 = 0.6, SILL_UP = 0.15;                                           // his shoulders stand this far (m) above the sill
const FW: V3 = [W.x + 0.03, W.y + SILL_UP - 1.0125 * K15, -0.46];
const WIN_MID: V3 = [W.x, W.y + 0.3, 0];
const C15a = frameExact(0, WIN_MID, 2.1, 740, 8, 2, 34, 540) as Cam3, C15b = frameExact(0, WIN_MID, 1.92, 730, 5, 2, 34, 540) as Cam3;
/** the top of the sill in his own rig units, and where an arm that LIES on it has its joints */
const SILL_RIG = -(405 - (SILL_UP * 400) / K15), ON_SILL = SILL_RIG - 19;
export const WhoWasIt: Shot = ({t}) => {
  const u = t - CUT.s15, cam = mixCam(C15a, C15b, ease(u / 1.2));
  const sw = ease((t - (CUT.s15 + 0.45)) / 0.38);                       // from one end of the lane to the other
  const eyes = ease((t - (CUT.s15 + 0.4)) / 0.14);                      // the eyes go first
  const lean = mix(-1, 1, sw);                                          // his weight goes with the look: one elbow takes it, then the other
  const people: P3[] = [
    {id: 'father', pos: FW, noShadow: true, draw: (p: PP) => {
      const rig = {...p, x: p.x + 5 * lean * p.scale, scale: p.scale * K15, look: FATHER, t, seed: 31, shadow: false, autoPose: false, darts: false, weight: false, life: {blink: 0},
        acting: never([[-1, 'concern']]), aim: [mix(-0.95, 0.95, eyes), 0.1] as Pt, turn: mix(-0.66, 0.66, sw), pitch: 0.1, tilt: mix(-4, 4, sw),
        // the elbows lie on the sill a little outside the shoulders; the forearms come OUT over it (short in the picture: they
        // point at us); the hands hang from the sill's outer edge, the backs of the hands toward us, fingers down
        hands: {l: [-108, ON_SILL + 22 - 2 * lean] as Pt, r: [112, ON_SILL + 20 + 2 * lean] as Pt},
        elbows: never({l: [-144, ON_SILL - 2], r: [146, ON_SILL - 2]}),
        trueHand: never({l: {kind: 'relaxed', point: 97, palm: [0, -78]}, r: {kind: 'rest', point: 82, palm: [180, -76]}}),
        handShape: never({l: 'relaxed', r: 'relaxed'})};
      return <g>
        <ClipQuad id="s15o" cam={cam} quad={openingQuad(W, 0)}><ClipQuad id="s15i" cam={cam} quad={openingQuad(W, -0.4)}>
          <LampRig {...(rig as unknown as React.ComponentProps<typeof LampRig>)} layer="body" />
        </ClipQuad></ClipQuad>
        <ClipQuad id="s15a" cam={cam} quad={openingQuad({x: W.x, y: W.y - 0.45, w: W.w - 0.03, h: W.h + 0.45}, 0)}>
          <LampRig {...(rig as unknown as React.ComponentProps<typeof LampRig>)} layer="arms" feetHidden />
        </ClipQuad>
      </g>;
    }},
  ];
  return <NStage t={t} cam={cam} seed="n15" preset={LYCIA_DAWN} light="lowSun" close people={people} set={<Lane t={t} hour="dawn" trees={false} />} />;
};

/* =====================================================================================================================
   S16 · TO THANK · inside, by day. On his knees on the floor, the second bag held up in front of his chest in BOTH hands,
   face lifted to the roof beams, eyes wet. On "thank" his eyes and head go to the window (screen left). A slow push in.
   THE HOLD (owner 2026-12-22: "not holding the bag of gold correctly ... whether underneath or hands cusping or gripping
   the sides"): a heavy purse is carried like a small jar: a hand on each side of its belly, low, so the weight sits in the
   palms and the fingers go round under it (the hand planner's jar hold). Drawn body, then the bag, then the arms: each
   hand lies over the bag's own edge and nothing passes through it. The bag is held above the captions.
   ===================================================================================================================== */
const DAY_ROOM = {...ROOM_LAMP, keyColor: '#C8D6F4', litTint: [0.84, 0.92, 1.12], hemiSky: '#8E9CCC', hemiGround: '#4A4A5C'} as typeof ROOM_LAMP;       // grey first light through the window: cool, not lamp-warm
const KP: V3 = [0.3, 0, -2.05], K_EYES: V3 = [0.3, 1.24, -2.05];
const C16a = frameExact(0, K_EYES, 2.6, 520, 70, 3, 34, 560) as Cam3, C16b = frameExact(0, K_EYES, 2.3, 490, 70, 3, 34, 560) as Cam3;       // his eyes high in the frame: the face, the bag and both hands above the caption band
const KNEEL_PLAN: Plan = [{at: -20, do: 'kneelDown', dur: 0.3}];
/** the purse he holds: its size (times the 0.15 m purse), the middle of its belly in his upper-body units, its width there */
/** the purse he holds: its size (times the 0.15 m purse) and the middle of its BASE in his upper-body units: it sits in his two cupped palms */
const BAG16 = {k: 1.4, base: [0, -310] as Pt};
const CUP16 = {l: {kind: 'cup', palm: [-90, 40]}, r: {kind: 'cup', palm: [-90, 40]}} as const;
export const ToThank: Shot = ({t}) => {
  const u = t - CUT.s16, cam = mixCam(C16a, C16b, ease(u / 1.45));
  const look = ease((t - (T.thank - 0.12)) / 0.3), eyes = ease((t - (T.thank - 0.16)) / 0.12);
  const lift = 5 * Math.sin(t * 2.6) - 10 * bump(t, T.thank - 0.1, T.thank + 0.5, 0.2);      // it rides his breath; on "thank" he lifts it a little toward the window
  const c: Pt = [BAG16.base[0] - 6 * look, BAG16.base[1] + lift];
  // two cupped hands side by side under it, the little fingers nearly together; the right one a little lower (no two hands match)
  const hands = {l: [c[0] - 33, c[1] + 3] as Pt, r: [c[0] + 33, c[1] + 6] as Pt};
  const poseAdd = (st: BodyState): BodyState => ({...st, hands, pitch: mix(-0.26, -0.06, look), turn: 0});
  const people: P3[] = [
    {id: 'father', pos: KP, draw: (p: PP) => {
      const ctx = ACTOR_CTX(1, 31), st = poseAdd(bodyAt(t, KNEEL_PLAN, ctx)), xf = actorXf(st, {x: p.x, y: p.y, scale: p.scale, frontK: 1});
      const bag = xf.fwd([c[0], c[1] - 4]);                               // the purse's base, down in the cup of the palms
      const common = {...RIGX, kneelSoft: true, look: FATHER, x: p.x, y: p.y, scale: p.scale, t, seed: 31, plan: KNEEL_PLAN, view: 'front' as const, shadow: false, darts: false, weight: false,
        // hold = both hands carry something (the purse is drawn by this shot, ON both palms; these empty marks only say so to the rig's record,
        // or the acting check reads a man with a bag in his hands as a man with his hands clasped at his waist)
        hold: {l: <g />, r: <g />},
        life: {blink: 0, poseBlend: 'inertial'}, poseAdd, trueHand: CUP16, acting: never([[-1, 'grief'], [T.thank - 0.1, 'curious']]),
        aim: [mix(0, -0.9, eyes), mix(-0.8, 0.0, eyes)] as Pt, turn: mix(0, -0.34, look)};
      return <g>
        {/* body and arms first, then the purse ON the palms: the hands show under it and at both sides, nothing passes through it */}
        <BodyActor {...(common as unknown as React.ComponentProps<typeof BodyActor>)} />
        <Purse x={bag[0]} y={bag[1]} s={400 * p.scale * BAG16.k} rot={-3 - 3 * look} />
      </g>;
    }},
  ];
  return <NStage t={t} cam={cam} seed="n16" preset={DAY_ROOM} light="window" lamps={[{kind: 'window', at: [W.x, 1.8, -0.45], n: 3}]} lampsOnly dim={0.25} close people={people}
    set={<PoorRoom t={t} lamp={0} />} />;
};

/* =====================================================================================================================
   S17 · THE WATCH · inside, night, moon only. The window top-left of centre; the father keeps watch on his knees under it,
   ALONE in the picture (owner 2026-12-22: "whats in front of father at 0:26? ... i would take this away and just make the
   scene look good with the father only": the blanket round him and the sleeper cut by the frame are gone). Three nights
   as three framings (the moon's square on the floor jumps, his pose changes), a counter NIGHT 1 / 2 / 3.
   Night 1: upright, hands on his thighs, eyes on the window. Night 2: he rubs one eye with the back of a loose fist, the
   elbow up in front of his shoulder, the head tipped to the hand. Night 3: hands folded in his lap, one slow nod.
   HOLD 27.1-28.7. SNAP on "lands": the third bag flies in through the window and lands beside him; his head whips to it,
   his hands fly apart; by 29.2 he is getting up.
   ===================================================================================================================== */
const WATCH_MOON = {...ROOM_MOON, keyDir: [-0.25, 0.55, -0.8], keyI: 1.8, hemiSky: '#6078D4', hemiGround: '#2E3256'} as typeof ROOM_MOON;
const CW: Cam3 = {pos: [-0.95, 1.3, -4.0], target: [-1.45, 0.35, -0.4], fov: 62};
/** NIGHT AFTER NIGHT: each night is its own framing (time passes at each cut): wide, then near on the tired man, then wide from a step to the side for the landing */
const CW_N: Cam3[] = [CW, {pos: [-1.3, 1.2, -3.0], target: [-1.9, 0.85, -0.8], fov: 56}, {pos: [-0.35, 1.3, -3.55], target: [-1.62, 0.34, -0.7], fov: 62}];   // night 3: from a step to the side, for the landing
const FP: V3 = [-1.92, 0, -0.8];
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
/** a hand that lies on his own thigh: palm down, the back of the hand toward us */
const ON_THIGH = {kind: 'rest', palm: [90, -72]} as const;
const THIGH_L: Pt = [-74, -238], THIGH_R: Pt = [76, -240];
/** night 2: the back of a loose fist at his eye (the eye is about [44, -548] once the head has come down to the hand) */
const RUB = {hand: [50, -506] as Pt, elbow: [98, -418] as Pt, true: {kind: 'fist', point: -97, palm: [180, -82]} as const};
/** night 3: one hand over the other in his lap */
const FOLD3 = foldedHands([4, -240], 'r');
export const Watch: Shot = ({t}) => {
  const n = nightOf(t), moon = MOONS[n], c = t - T.lands, bag = bagAt(t);
  // each night is its own framing and each one creeps in a little (a locked camera on a kneeling man is a frozen frame)
  const cam = drift(CW_N[n], c01((t - (n === 0 ? CUT.s17 : NIGHT_AT[n])) / [0.8, 1.1, 3.0][n]), ([[0.05, 0.015, 0.06], [0.04, 0.012, 0.05], [0.12, 0.03, 0.16]] as V3[])[n]);
  // THE HOLD: one slow nod (he dozes) and back
  const nod = n === 2 ? 0.26 * Math.sin(Math.PI * c01((t - 27.45) / 1.0)) : 0, doze = n === 2 ? 0.7 * bump(t, 27.65, 28.1, 0.25) : 0;
  // THE SNAP: the eyes in 2 frames, the head in 4, a flinch; the hands fly apart
  const snapE = ease(c / 0.07), snapH = ease((c - 0.02) / 0.12), flinch = c > 0 ? Math.exp(-c * 6) * c01(c / 0.05) : 0;
  const ctx = ACTOR_CTX(1, 33);
  const rising = t >= RISE + 0.05;
  const poseAdd = (st: BodyState, tt: number): BodyState => {
    // hem: 0 = no robe skew while he gets up (the skirt's lower half slid out to one side as a square panel)
    if (tt >= RISE + 0.05) return {...st, hem: 0, pitch: st.pitch + 0.1, turn: -0.25};
    const rub = n === 1 ? Math.sin(tt * 9) : 0;
    const hands: {l: Pt; r: Pt} = n === 0 ? {l: THIGH_L, r: THIGH_R}
      : n === 1 ? {l: THIGH_L, r: [RUB.hand[0] + 5 * rub, RUB.hand[1] - 7 * rub]}
      : {l: [mix(FOLD3.hands.l[0], -112, snapH), mix(FOLD3.hands.l[1], -258, snapH)], r: [mix(FOLD3.hands.r[0], 116, snapH), mix(FOLD3.hands.r[1], -252, snapH)]};   // the hands jump apart, low: the elbows stay by his sides
    const pitch = [-0.12, 0.2, -0.16][n] + nod;
    return {...st, hands, handShape: {l: 'relaxed', r: 'relaxed'}, pitch: mix(pitch, 0.32, snapH), turn: mix([-0.3, -0.12, -0.3][n], -0.22, snapH),
      tilt: (n === 1 ? 8 : 0) * (1 - snapH), headX: n === 1 ? 6 : 0, headY: (n === 1 ? 20 : 0) - 10 * flinch, eyesClosed: Math.max(n === 1 ? 0.94 : 0, doze) * (1 - snapE)};   // he shuts both eyes while he rubs one
  };
  const trueHand = rising ? undefined : n === 0 ? {l: ON_THIGH, r: ON_THIGH} : n === 1 ? {l: ON_THIGH, r: RUB.true} : snapH > 0.3 ? {l: {kind: 'open', palm: [90, -40]}, r: {kind: 'open', palm: [90, -40]}} : FOLD3.trueHand;
  // after he is up: he goes toward the door (screen left), fast
  const go = ease((t - (RISE + 0.45)) / 0.5);
  const fpos: V3 = [FP[0] + 1.1 * go, 0, FP[2] - 0.25 * go];
  const bagS = scr(cam, bag.p);
  const people: P3[] = [
    {id: 'father', pos: fpos, draw: (p: PP) => (
      <BodyActor {...(RIGX as object)} kneelSoft fabric={0} look={FATHER} x={p.x} y={p.y} scale={p.scale} t={t} seed={33} plan={WATCH_PLAN} view="front" shadow={false} darts={false} weight={false}
        life={{blink: 0, poseBlend: 'inertial'} as never} poseAdd={poseAdd} acting={never([[-1, 'concern'], [T.lands + 0.02, 'wonder']])}
        {...(never({trueHand, ...(n === 1 && !rising ? {elbows: {r: RUB.elbow}} : {})}) as object)}
        aim={[mix(-0.6, -0.55, snapE), mix(-0.55, 0.6, snapE)]} />
    )},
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
  return (
    <NStage t={t} cam={cam} seed="n17" preset={WATCH_MOON} light="moon" dim={0.3} particles={null} people={people}
      set={<PoorRoom t={t} lamp={0} moon={moon} east dress />} over={beam}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 420, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, top: 0}}>
          <Label text={`NIGHT ${n + 1}`} at={NIGHT_AT[0]} until={T.lands + 0.6} x={1000} y={232} anchor="end" size={64} color="#E9DFC8" g="label:night" t={t} />
        </div>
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
        hands={{l: [-132 + 6 * pump, -286 - 84 * pump], r: [132 + 6 * pump, -286 + 84 * pump]}} handShape={never({l: 'fist', r: 'fist'})}
        trueHand={never({l: {kind: 'fist', palm: [0, -62]}, r: {kind: 'fist', palm: [180, -62]}})} />;
      return pos[2] < 0.3 ? <ClipQuad id="s18door" cam={cam} quad={openingQuad({x: D.x, y: 0.1, w: D.w, h: D.h - 0.1}, 0.02)}>{body}</ClipQuad> : body;
    }},
  ];
  return <NStage t={t} cam={cam} seed="n18" preset={LYCIA_NIGHT} light="moon" people={people} set={<Lane t={t} hour="night" trees={false} lowLamp={N3.lamp} lowDoor={c01(door)} lowSpill={N3.spill * c01(door)} />} />;
};

/* =====================================================================================================================
   S19 · FEET · insert, low and side-on on the paving, the camera running with him: bare feet slap down twice, the hem flies,
   a little dust stays low. Drawn as flat art over the real lane (legs from above the frame, real feet: heel, arch, toes).
   ===================================================================================================================== */
const FZ = 2.3;
const hipX = (t: number) => hipXu(t - CUT.s19);
// the two feet are a metre apart at their widest (the strike 55 cm ahead of the hips, the toe-off 45 behind): the frame is 1.15 m wide so neither is cut
const C19 = (t: number) => frameExact(0, [hipX(t) - 0.05, 0.2, FZ], 2.05, 800, 0, 3, 40, 540) as Cam3;
const RUN_LOOK = {skin: SKIN, skinShade: SKIN_S, ink: INK, shoe: FATHER.feet ?? '#6A4A2E', shoeShade: '#3E2A18'};
/* The legs themselves are in NicholasRun.tsx (owner 2026-12-22: "smooth out the lines on the legs that are shown running"):
   each leg is ONE smooth limb from the hip under the robe to the ankle, the knee a bend in it, the foot part of the same
   skin, and the foot's angle follows the shin and what an ankle can do. */
export const Feet: Shot = ({t}) => {
  const u = t - CUT.s19, cam = C19(t), hx = hipX(t), bob = hipY(u) - 0.92;
  const S = (w: [number, number, number]) => scr(cam, w);
  const legs = legsAt(u, (x, y) => S([x, y, FZ]));
  // a soft shadow on the stones under each foot: dark and tight while the foot is down, faint and wide while it is in the air
  const shadows = [0.5, 0].map((off, i) => {
    const f = runFoot(u, off), g = S([f.x - 0.08, 0, FZ]), k = 1 - 0.8 * c01((f.y - 0.07) / 0.26);
    return <ellipse key={i} cx={g.x} cy={g.y + 0.004 * g.ppm} rx={0.15 * g.ppm * (1.25 - 0.25 * k)} ry={0.02 * g.ppm} fill="#0E1226" opacity={0.34 * k} />;
  });
  // the dust: crisp low puffs where a foot struck, drifting back and thinning
  const puffs = [0, 0.5].flatMap((off) => [0, 1, 2].map((j) => {
    const ph = (u / STRIDE_T + off + 10) % 1, tc = t - ph * STRIDE_T - j * STRIDE_T, age = t - tc;
    if (age < 0 || age > 0.42 || tc < CUT.s19 - 0.3) return null;
    const x0 = hipX(tc) - 0.3, q = S([x0 + 0.06 + 0.25 * age, 0.02, FZ + 0.02]), k = age / 0.42;
    const m = q.ppm, g = 1 + 1.2 * k, up = 0.03 * m * k;
    return <g key={`${off}${j}`} opacity={0.3 * Math.sin(Math.PI * Math.sqrt(k))} fill="#9AA4C0">
      {/* three small round puffs that touch, low on the stones, rising a little as they thin (the lane's own dust under the moon) */}
      <circle cx={q.x - 0.035 * m * g} cy={q.y - 0.022 * m - up} r={0.024 * m * g} />
      <circle cx={q.x + 0.004 * m * g} cy={q.y - 0.032 * m - up} r={0.03 * m * g} />
      <circle cx={q.x + 0.045 * m * g} cy={q.y - 0.02 * m - up} r={0.022 * m * g} />
    </g>;
  }));
  // the hem of his robe, flying back, cut off by the top of the frame
  const hem = S([hx, 0.46 + bob, FZ]), ppm = hem.ppm, fl = Math.sin(t * 19) * 0.02 * ppm;
  // the knee that is forward lifts the front of the hem; the back of the hem flies out behind (to the right)
  const kneeF = Math.max(...legs.map((l) => l.kneeY));
  const front = S([hx - 0.42, Math.max(0.46, kneeF + 0.06) + bob, FZ]);
  // the skirt of the robe: narrow at the hips (the top of the frame), flaring to the hem; the front is lifted by the knee, the back flies
  const tl = hem.x - 0.2 * ppm, tr = hem.x + 0.22 * ppm;
  const robe = (
    <g>
      <path d={`M ${tl} -40 C ${tl - 0.06 * ppm} ${front.y * 0.5}, ${front.x} ${front.y - 0.3 * ppm}, ${front.x} ${front.y - 0.05 * ppm}
        C ${front.x} ${front.y + 0.03 * ppm}, ${front.x + 0.1 * ppm} ${Math.max(front.y, hem.y) + 0.03 * ppm}, ${hem.x + 0.16 * ppm} ${hem.y - 0.02 * ppm + fl}
        Q ${hem.x + 0.34 * ppm} ${hem.y - 0.08 * ppm - fl} ${hem.x + 0.5 * ppm} ${hem.y - 0.16 * ppm}
        C ${hem.x + 0.44 * ppm} ${hem.y - 0.42 * ppm}, ${tr + 0.08 * ppm} ${hem.y * 0.42}, ${tr} -40 Z`} fill={ROBE} stroke={INK} strokeWidth={0.0044 * ppm} strokeLinejoin="round" />
      <path d={`M ${hem.x + 0.06 * ppm} -40 C ${hem.x + 0.1 * ppm} ${hem.y * 0.5}, ${hem.x + 0.24 * ppm} ${hem.y - 0.14 * ppm}, ${hem.x + 0.38 * ppm} ${hem.y - 0.14 * ppm}`} fill="none" stroke={ROBE_S} strokeWidth={0.03 * ppm} strokeLinecap="round" opacity={0.8} />
      <path d={`M ${hem.x - 0.12 * ppm} -40 C ${hem.x - 0.16 * ppm} ${front.y * 0.5}, ${front.x + 0.1 * ppm} ${front.y - 0.24 * ppm}, ${front.x + 0.13 * ppm} ${front.y - 0.03 * ppm}`} fill="none" stroke={ROBE_S} strokeWidth={0.02 * ppm} strokeLinecap="round" opacity={0.6} />
    </g>
  );
  const legOf = (i: number) => <RunLeg key={i} {...legs[i]} look={RUN_LOOK} />;
  const people: P3[] = [{id: 'legs', pos: [hx, 0, FZ], raw: true, draw: () => <g>{shadows}{legOf(0)}{puffs}{legOf(1)}{robe}</g>}];
  return <NStage t={t} cam={cam} seed="n19" preset={LYCIA_NIGHT} light="moon" people={people} set={<Lane t={t} hour="night" trees={false} lowLamp={N3.lamp} lowDoor={1} lowSpill={N3.spill} fieldWall={false} paveTo={14} />} />;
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
        hands={{l: [mix(-112, -176, reach), mix(-250, -430, reach)], r: [118, -262 + 12 * run]}} handShape={never({l: reach > 0.5 ? 'open' : 'relaxed', r: 'relaxed'})}
        trueHand={never({l: BEHIND})} />
    )},
  ];
  return <NStage t={t} cam={cam} seed="n20" preset={LYCIA_NIGHT} light="moon" people={people} set={<Lane t={t} hour="night" trees={false} lowLamp={N3.lamp} lowDoor={1} lowSpill={N3.spill} />} />;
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
        hands={{l: [mix(from[0], tgt[0], land), mix(from[1], tgt[1], land)], r: [110, -240]}} handShape={never({l: 'open', r: 'relaxed'})}
        trueHand={never({l: {...BEHIND, plan: [[-1, LAID_ON], [CUT.s21 + 0.05, CLOSED_ON]]}})} />;
    }},
  ];
  return <NStage t={t} cam={cam} seed="n21" preset={LYCIA_NIGHT} light="moon" close people={people} set={<Lane t={t} hour="night" trees={false} lowLamp={N3.lamp} lowDoor={1} lowSpill={N3.spill} />} />;
};

/* =====================================================================================================================
   S22 · THE HOOD · over the father's shoulder (his back and head big on the right), Nicholas from the front, a little left
   of centre. The hood is up, his face in deep shadow; on "Nicholas" his hand pushes it back: the hood falls (drawn, three
   frames), never a fade. Moonlight on a young, calm face, eyes to the father. On "young man next door" the father's head
   tips and the camera eases wider so the lit window of the tall house shows beside Nicholas.
   ===================================================================================================================== */
const NP: V3 = [0.55, 0, 1.7], N_EYES: V3 = [0.55, 1.5, 1.7], DAD: V3 = [1.4, 0, 1.22];   // the father 14 cm further from the lens's line: his ear hid one of Nicholas's eyes
const C22a = frameExact(0, N_EYES, 2.3, 768, 78, 1, 34, 430) as Cam3, C22b = frameExact(0, N_EYES, 2.8, 800, 74, 1, 34, 450) as Cam3;
const HOOD_OFF = T.nicholas3;
export const Hood: Shot = ({t}) => {
  const u = t - CUT.s22, cam = mixCam(C22a, C22b, ease((t - (T.youngMan - 0.1)) / 1.0));
  const cd = drift(cam, ease(u / 2.7), [0.0, 0.0, 0.05]);
  const up = ease((t - (HOOD_OFF - 0.24)) / 0.2), down = ease((t - (HOOD_OFF + 0.14)) / 0.42), hand = up * (1 - down);
  const off = t >= HOOD_OFF, fall = c01((t - HOOD_OFF) / 0.2);
  const tip = 0.09 * ease((t - (T.youngMan - 0.05)) / 0.5);
  const people: P3[] = [
    {id: 'nick', pos: NP, draw: (p: PP) => {
      // the middle of his head in the picture (the hood's shadow lies on the face; the hood falls BEHIND the head)
      const s = p.scale, hx = p.x, hc = p.y - 565 * s;
      const shade = off ? 0.3 * (1 - c01((t - HOOD_OFF) / 0.1)) : 0.62 * (1 - 0.5 * up);
      // the cloth: at the frame the hood leaves his crown its back half still stands behind his head, then it drops behind his neck and
      // shoulders (slow off the crown, then fast) and is gone behind him. It is drawn BEFORE him: nothing ever floats above his head.
      const apex = hc + mix(-172, 118, fall * fall) * s, hw = mix(140, 104, fall) * s, base = hc + 150 * s, ctl = base + (apex - base) / 0.75;
      return <g>
        {off && fall < 1 && <path d={`M ${hx - hw} ${base} C ${hx - hw} ${ctl}, ${hx + hw} ${ctl}, ${hx + hw} ${base} Z`} fill={CLOAK} stroke={INK} strokeWidth={8 * s} strokeLinejoin="round" />}
        <LampRig {...p} look={off ? NICHOLAS_CLOAK : NICHOLAS_HOODED} holy t={t} seed={21} shadow={false} autoPose={false} darts={false} weight={false} life={{blink: 0}}
          acting={never([[-1, 'solemn'], [HOOD_OFF + 0.2, 'gentle']])} aim={[0.32, 0.04]} turn={0.12} pitch={off ? 0 : 0.08 * (1 - up)}
          hands={{l: [-104, -222], r: [mix(104, 168, hand), mix(-222, -588, hand)]}} handShape={never({l: 'relaxed', r: hand > 0.5 ? 'open' : 'relaxed'})} />
        {/* the face in the hood's deep shadow: it lies INSIDE the hood's opening (never a dark cloud round his head), and it lifts in three frames
            as the hood goes (the moon reaching his face) */}
        {shade > 0.01 && <g opacity={shade}>
          <defs>
            <filter id="s22sb" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={16 * s} /></filter>
            <clipPath id="s22sc"><ellipse cx={hx} cy={hc + 4 * s} rx={116 * s} ry={140 * s} /></clipPath>
          </defs>
          <g clipPath="url(#s22sc)"><ellipse cx={hx + 4 * s} cy={hc - 34 * s} rx={124 * s} ry={118 * s} fill="#07050A" filter="url(#s22sb)" /></g>
        </g>}
      </g>;
    }},
    {id: 'father', pos: DAD, draw: (p: PP) => (
      <LampRig {...p} look={FATHER} back t={t} seed={31} shadow={false} autoPose={false} darts={false} weight={false} life={{blink: 0}} tilt={-6 * tip / 0.09} pitch={tip}
        hands={{l: [-120, -300], r: [110, -240]}} handShape={never({l: 'relaxed', r: 'relaxed'})} />
    )},
  ];
  return (
    <NStage t={t} cam={cd} seed="n22" preset={LYCIA_NIGHT} light="moon" people={people} set={<Lane t={t} hour="night" trees={false} lowLamp={N3.lamp} lowDoor={1} lowSpill={N3.spill} />}>
      <Label text="NICHOLAS · NOT YET A BISHOP" at={T.nicholas3 + 0.36} until={CUT.s23} x={72} y={300} anchor="start" size={54} t={t} />
    </NStage>
  );
};

/* =====================================================================================================================
   S23 · AT HIS FEET (THE HERO MOMENT), now in TWO shots (owner 2026-12-22: "his body looks a bit boxed in the animation or
   physics of him bending over"; "the background doesnt look as good compared to when he was running after nicholas").
   The rig draws people from the FRONT, so its side-view bow was a front drawing turned on its side. Each half of the moment
   is now filmed from the side the drawing is TRUE from:
   23a  34.80 - X23   the reverse of the reveal: the father's own face (he faces Nicholas, so he faces us), breathing hard,
                      a hand half out; his knees give and he drops out of his height (the rig's front kneel).
   23b  X23 - 37.40   from the side, low, the lane's stones in front: he is on his knees at Nicholas's feet (drawn from the
                      side: NicholasBow), his hands go to the ground, his back rounds and his brow comes down ON "feet";
                      a sob on "thanks"; Nicholas's hand starts down to him at 36.9 and he begins to lift his head.
   The cut is on the action, on the word boundary before "falls". The lane is moonlit with the lamp's light out of the open
   door behind them; the low house has its stone footing, bench, jar, door posts and beam ends (NicholasWorld).
   ===================================================================================================================== */
/* WHERE THEY STAND: in front of the father's own house, where he caught him (S22). The side view (23b) is a long lens square to the wall
   and close to it: its frame runs from just right of the window (the dark window stood behind Nicholas's head) to the door he ran out of,
   so there is PLAIN plaster behind both heads, and the door is behind the kneeling man's feet. The bowed man is 1.37 m long (crown to toes):
   Nicholas, the gap and he need 2.15 m, and the wall between window and door is 2.1 m, so the door has to be in the frame. */
const N23: V3 = [-0.14, 0, 0.6], D23: V3 = [1.06, 0, 0.6];               // Nicholas; the father's knees, 1.2 m from him (his crown reaches the hem)
const D23A: V3 = [1.06, 0, 1.3];                                           // the same man seen from the front (23a): out from the wall, the lane behind him
/** the lane as it is for the fall and the lift: his door stands open with the leaf swung back INSIDE, so the doorway shows the lamp-lit room
    and its light lies on the stones */
const LANE23 = {hour: 'night', trees: false, lowLamp: N3.lamp, lowDoor: 1, lowSpill: N3.spill} as const;
export const X23 = Math.floor(T.falls * 30) / 30;                        // the cut: the last frame boundary before "falls" (in the gap after "father")
const KNEE0 = X23 - 0.44;                                               // his knees are down as the cut comes
const C23a = frameExact(0, [D23A[0], 1.22, D23A[2]], 3.0, 650, -74, 2, 36, 552) as Cam3, C23a2 = frameExact(0, [D23A[0], 1.12, D23A[2]], 2.8, 560, -72, 2, 36, 552) as Cam3;   // the camera goes down with him: his face and hands stay above the captions
const C23b = frameExact(0, [0.5425, 0, 0.6], 4.24, 1130, 0, 5, 24, 540) as Cam3, C23b2 = frameExact(0, [0.5425, 0, 0.6], 4.18, 1132, 0, 5, 24, 540) as Cam3;   // a long lens from across the lane, square to the wall
const KNEEL23: Plan = [{at: KNEE0, do: 'kneelDown', dur: 0.44}];
const BOW_LOOK = {skin: FATHER.skin, skinShade: FATHER.skinShade ?? SKIN_S, robe: FATHER.robe, robeShade: FATHER.robeShade ?? ROBE_S, belt: '#4A3220', hair: '#77706A', beard: '#8A827A', beardLight: '#B6B1AB', stripe: '#6A5444', feet: FATHER.feet};
/** the bow over time: the hands lead, the trunk follows, the head lands ON "feet"; a sob on "thanks"; he starts to lift at the end */
const bowAt = (t: number) => {
  const k = c01((t - X23) / (T.feet - X23)), fold0 = 0.24 + 0.76 * ease(Math.pow(k, 1.1));     // he is already tipping forward as the cut comes: his head is clear of the door post from the first frame
  const up = ease((t - 37.08) / 0.5);
  return {fold: fold0 * (1 - 0.2 * up), hands: ease((t - X23 + 0.06) / 0.34), lag: 13 * Math.sin(Math.PI * k) * (k < 1 ? 1 : 0) - 5 * ring(t, T.feet, 1.6, 5),
    shake: 5.5 * Math.sin((t - T.thanks) * 11) * bump(t, T.thanks - 0.02, T.thanks + 0.34, 0.07), breath: 0.5 + 0.5 * Math.sin(t * 3.4), eyes: 1 - 0.5 * up, tears: true};
};
export const AtHisFeet: Shot = ({t}) => {
  if (t < X23) {
    // ---- 23a: his own face; the knees give
    const u = t - CUT.s23, cam = mixCam(C23a, C23a2, ease(u / (X23 - CUT.s23)));
    const ctx = ACTOR_CTX(1, 35), drop = ease((t - KNEE0) / 0.4), pant = 5 * Math.sin(t * 12) * (1 - drop);
    const poseAdd = (st: BodyState): BodyState => ({...st,
      hands: {l: [mix(-104, -84, drop), mix(-228, -236, drop)], r: [mix(128, 96, drop) + pant * 0.4, mix(-286, -232, drop) + pant]},
      pitch: st.pitch + mix(-0.04, 0.34, drop), headY: st.headY + pant * 0.5, turn: 0, eyesClosed: 0.75 * ease((t - KNEE0 - 0.12) / 0.2)});
    const people: P3[] = [
      {id: 'father', pos: D23A, draw: (p: PP) => (
        <BodyActor {...(RIGX as object)} kneelSoft look={FATHER} x={p.x} y={p.y} scale={p.scale} t={t} seed={35} plan={KNEEL23} view="front" shadow={false} darts={false} weight={false}
          life={{blink: 0, poseBlend: 'inertial'} as never} poseAdd={poseAdd} acting={never([[-1, 'wonder'], [KNEE0 - 0.02, 'grief']])}
          {...(never({trueHand: {l: {kind: 'relaxed'}, r: drop > 0.5 ? {kind: 'relaxed'} : {kind: 'relaxed', roll: 30, flex: 6, dev: 0}}}) as object)} aim={[-0.1, mix(0.0, 0.7, drop)]} />
      )},
    ];
    return <NStage t={t} cam={cam} seed="n23a" preset={LYCIA_NIGHT} light="moon" close people={people} set={<Lane t={t} {...LANE23} lowBeams={false} />} />;
  }
  // ---- 23b: from the side: the bow
  const cam = drift(mixCam(C23b, C23b2, ease((t - X23) / 1.5)), ease((t - T.feet) / 1.3), [0.03, 0.0, 0.05]);
  const pose = bowAt(t), reach = ease((t - 36.9) / 0.5), see = ease((t - X23 - 0.1) / 0.5);
  const kq = scr(cam, D23), ks = kq.ppm / 400;
  const people: P3[] = [
    // the moon is high on our left: the standing man's shadow lies soft on the plaster behind him, low and to the right (a wall with nobody's shadow on it is a backdrop)
    {id: 'wallshade', pos: [N23[0] + 0.3, 0, 0.04], raw: true, noShadow: true, draw: () => {
      const b = scr(cam, [N23[0] + 0.34, 0.52, 0.03]), h = scr(cam, [N23[0] + 0.36, 0.86, 0.03]), m = b.ppm;
      return <g opacity={0.2}>
        <defs><filter id="s23ws" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={0.035 * m} /></filter></defs>
        <g filter="url(#s23ws)" fill="#0B0E22"><ellipse cx={b.x} cy={b.y} rx={0.37 * m} ry={0.56 * m} /><circle cx={h.x} cy={h.y} r={0.33 * m} /></g>
      </g>;
    }},
    {id: 'nick', pos: N23, draw: (p: PP) => (
      <LampRig {...p} look={NICHOLAS_CLOAK} holy t={t} seed={21} shadow={false} autoPose={false} darts={false} weight={false} life={{blink: 0}}
        acting={never([[-1, 'gentle'], [T.feet + 0.1, 'solemn']])} turn={mix(0.52, 0.74, see)} aim={[0.85, mix(0.3, 0.9, see)]}
        pitch={0.1 + 0.42 * see} tilt={8 * see} hands={{l: [-104, -222], r: [mix(104, 152, reach), mix(-222, -256, reach)]}}
        handShape={never({l: 'relaxed', r: reach > 0.4 ? 'open' : 'relaxed'})} trueHand={never({l: {kind: 'relaxed'}, r: reach > 0.4 ? {kind: 'open', palm: [90, -48], point: 62} : {kind: 'relaxed'}})} />
    )},
    {id: 'father', pos: D23, noShadow: true, draw: () => (
      <g>
        <BowedFather id="s23bow" x={kq.x} y={kq.y} s={ks} pose={pose} look={BOW_LOOK} />
        {/* the dust his knees struck out of the paving: two crisp low puffs that drift and thin */}
        {[0, 1].map((i) => { const age = t - X23 + 0.03, k = age / 0.5; if (k > 1) return null;
          return <ellipse key={i} cx={kq.x + (i ? 0.2 : -0.12) * kq.ppm * (1 + k)} cy={kq.y - 0.02 * kq.ppm} rx={0.07 * kq.ppm * (1 + 1.5 * k)} ry={0.022 * kq.ppm * (1 + k)} fill={i ? '#A8B0CC' : '#B8BED6'} opacity={0.5 * (1 - k)} />; })}
      </g>
    )},
  ];
  return <NStage t={t} cam={cam} seed="n23" preset={LYCIA_NIGHT} light="moon" people={people}
    set={<Lane t={t} {...LANE23} fieldWall={false} paveTo={14} />} />;
};

/* =====================================================================================================================
   S24 · LIFTS HIM · over Nicholas's shoulder (his back and head big on the LEFT: the reverse of S22), on the father's
   FACE. A new angle after the side view of the bow, never the same view a second time (that would be a jump cut), and the
   lane runs away behind him as it did while he ran. The cut carries his rise from the ground: he comes up onto his knees,
   upright, his head still low; he lifts his face to the man above him. Nicholas bends, takes him by the arm and lifts: the
   father is on his feet ON "up" and the camera rises with him. On "promise" the father lays his free hand flat on his
   chest and nods once; Nicholas's hand goes from the arm to his shoulder. Both bodies stay upright (owner 2026-12-22:
   "his body looks a bit boxed"): the lift is told by the knees, the arm and the face.
   ===================================================================================================================== */
const DAD24: V3 = [1.06, 0, 1.3], N24: V3 = [0.18, 0, 0.75];
const C24a = frameExact(0, [DAD24[0], 1.15, DAD24[2]], 2.7, 725, -76, 2, 34, 650) as Cam3, C24b = frameExact(0, [DAD24[0], 1.39, DAD24[2]], 2.7, 690, -76, 1, 34, 650) as Cam3;
const STAND0 = T.up - 0.58;
const LIFT_PLAN: Plan = [{at: -20, do: 'kneelDown', dur: 0.3}, {at: STAND0, do: 'standFromKneel', dur: 0.58}];
/** a hand target pulled inside the arm's reach (an arm never stretches) */
const reachTo = (a: Pt, g: Pt, max: number): Pt => { const dx = g[0] - a[0], dy = g[1] - a[1], d = Math.hypot(dx, dy) || 1; return d <= max ? g : [a[0] + (dx * max) / d, a[1] + (dy * max) / d]; };
export const LiftsHim: Shot = ({t}) => {
  const u = t - CUT.s24, up = ease((t - STAND0) / 0.58);
  const cam = drift(mixCam(C24a, C24b, ease((t - (STAND0 - 0.06)) / 0.72)), ease(u / 3.3), [0.03, 0.0, -0.06]);
  const dctx = ACTOR_CTX(1, 35);
  const rise = ease((u + 0.04) / 0.5), lookUp = ease((t - (CUT.s24 + 0.2)) / 0.5);
  const take = ease((t - (T.but3 + 0.2)) / 0.34), letGo = ease((t - (T.promise - 0.1)) / 0.4);
  const promise = ease((t - (T.promise - 0.2)) / 0.3), nod = 0.14 * Math.sin(Math.PI * c01((t - (T.promise + 0.05)) / 0.5));
  const dadAdd = (st: BodyState, _tt: number): BodyState => {
    // the hand on the side away from Nicholas goes flat on his own chest on "promise"; the arm Nicholas holds is a little lifted by the hold
    const h = st.hands ?? {l: [-92, -217] as Pt, r: [92, -217] as Pt};
    const r: Pt = [mix(h.r[0], 30, promise), mix(h.r[1], -336, promise)], l: Pt = [h.l[0] - 6 * take * (1 - letGo), h.l[1] - 20 * take * (1 - letGo)];
    // hem: 0 = no robe skew while he gets up (the skirt's lower half slid out to one side as a dark square panel)
    return {...st, hem: 0, hinge: st.hinge + 12 * (1 - rise), hands: {l, r}, handShape: {...(st.handShape ?? {}), r: promise > 0.5 ? 'open' : 'relaxed'} as BodyState['handShape'],
      pitch: st.pitch + nod + mix(0.55, mix(-0.26, -0.03, up), lookUp), eyesClosed: 0.8 * (1 - lookUp)};
  };
  // where the father is on screen this frame (the same numbers the stage uses), so Nicholas's hand is solved onto his arm
  const dq = scr(cam, DAD24), dS = dq.ppm / 400;
  const dadXf = () => actorXf(dadAdd(bodyAt(t, LIFT_PLAN, dctx), t), {x: dq.x, y: dq.y, scale: dS, frontK: 1});
  const people: P3[] = [
    {id: 'father', pos: DAD24, draw: (p: PP) => (
      <BodyActor {...(RIGX as object)} kneelSoft fabric={0} beardOverArms={false} look={FATHER} x={p.x} y={p.y} scale={p.scale} t={t} seed={35} plan={LIFT_PLAN} view="front" turn={-0.3} shadow={false} darts={false} weight={false}
        life={{blink: 0, poseBlend: 'inertial'} as never} poseAdd={dadAdd} acting={never([[-1, 'grief'], [T.up - 0.2, 'relief'], [T.promise + 0.1, 'solemn']])} aim={[-0.55, mix(-0.5, -0.06, up)]}
        {...(never({trueHand: promise > 0.5 ? {r: {kind: 'rest', palm: [180, -70], point: -160}} : undefined}) as object)} />
    )},
    {id: 'nick', pos: N24, draw: (p: PP) => {
      // he bends to the kneeling man and straightens as he lifts; his hand: the father's upper arm, then his shoulder
      const bend = 20 * take * (1 - up), py = p.y + bend * p.scale;
      const dx = dadXf(), arm = dx.fwd([-116, -344]), sh = dx.fwd([-108, -392]);   // just under the shoulder (above the caption band), then the shoulder
      const on: Pt = [mix(arm[0], sh[0], letGo), mix(arm[1], sh[1], letGo)];
      const tgt = reachTo([94, -405], [(on[0] - p.x) / p.scale, (on[1] - py) / p.scale], 184);
      return <LampRig {...p} y={py} look={NICHOLAS_CLOAK} holy back t={t} seed={21} shadow={false} autoPose={false} darts={false} weight={false} life={{blink: 0}}
        turn={0.2} pitch={0.3 * take * (1 - up)} hands={{l: [-104, -222], r: [mix(104, tgt[0], take), mix(-222, tgt[1], take)]}}
        handShape={never({l: 'relaxed', r: 'relaxed'})}
        trueHand={never({r: {...BEHIND, plan: [[-1, LAID_ON], [T.but3 + 0.36, CLOSED_ON], [T.promise + 0.04, LAID_ON]]}})} />;
    }},
  ];
  return <NStage t={t} cam={cam} seed="n24" preset={LYCIA_NIGHT} light="moon" close people={people}
    set={<Lane t={t} {...LANE23} lowBeams={false} />} />;
};
