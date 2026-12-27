/* "Where did sin come from?" (sin): ST BASIL'S ROOM, shots 26, 27 and 28 (62.33 to 70.53 s).
   The voice (the narrator's, never his): "St. Basil the Great explained it with an eye: / God made the eye, not blindness. /
   Blindness is only sight, gone."  His lips stay closed in all three shots: the eye lines are our paraphrase of his homily
   "That God is not the cause of evils" (dated 369); the picture of the eye and blindness is his own.

   26 StBasilWrites  a small plastered room in Caesarea of Cappadocia, night, ONE bronze oil lamp. He sits at a plain flat table:
                     dips the reed pen, writes the end of a line, then draws one curved line on "eye". Level, locked camera.
   27 TheEye         his page, seen as he sees it: the drawn eye, whole and bright. On "not blindness" his left arm reaches
                     across toward the lamp and the SHADE OF HIS OWN SLEEVE comes down over the eye like a lid. No ink is added.
   28 SightGone      the same page, closer, in that shade: the outline is still there. The cloth has stirred the flame: it
                     flutters once on "sight" (the shade jumps up, the eye shows), and on "gone" the shade drops back. Held.

   WHAT IS WHERE (metres; y = 0 is the floor; he faces +z, toward the camera of shot 26; his LEFT is +x = the picture's right):
     the table 1.32 x 0.74, its top at 0.62 m (the card's 70 cm table a little lowered, so the top is at the height of this
     figure's elbows: skill tool-handling, "lower the work surface"); he sits behind it; the leaf in front of him, a little
     to his right; the inkwell at his right hand; the bronze lamp on its stand (35 cm together, era card
     constantine_fathers, section 6) on the table at his left, beyond the top of the leaf.
   2D people are painted OVER the 3D set: his body is drawn, then the table and what stands on it (a second 3D layer), then his
   arms, the pen and the flame (flat art placed through the shot's own camera).

   EXPORT: <SinShotsBasil frame={absoluteFrameOfTheVideo} /> draws nothing outside shots 26 to 28. Every time is a word time
   from sinTimes.ts. No Math.random. Mounted by the video file once, over the whole video (see docs/sin/build_notes_basil.md). */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Over, Wrap} from '../joseph/JosephScenes';
import {InkBox, Stylized3DEnvironment, type Char3, type V3} from '../engine/Stylized3DEnvironment';
import {PAINTED_PRESETS, PaintedWorld, paintedRig, type PaintedPreset} from '../engine/PaintedLight';
import {LampRig, LampstandStyle, lampLook} from '../engine/Lampstand';
import {Lit} from '../engine/light/LightKit';
import {pickPlan} from '../engine/light/LightPlan';
import {at3, charKey3, lampPlans3} from '../engine/light/LightPlan3';
import type {Cam3} from '../engine/camera/Lens';
import {projectPoint} from '../engine/camera/Lens';
import {frameExact} from '../engine/camera/CameraStd';
import {Chest, Ground, Lathe, LightPool, Stool, Wall} from '../engine/sets/Kit';
import {LampFlame} from '../engine/world/WorldFx';
import {Label} from '../engine/words/WordsKit';
import {oneHand, rigProps} from '../engine/hands/TwoHands';
import {ReedPenHeld} from '../props/Period1st';
import {BASIL} from '../characters/cast';
import type {Look} from '../characters/Person';
import {proportionOf} from '../characters/Proportions';
import {TRUE_HANDS, drawTrueHand, prep} from '../characters/HandModel';
import {FPS} from '../theme';
import {CUT, at, shotFrames} from './sinTimes';

type Pt = [number, number];
type PP = {x: number; y: number; scale: number};
const INK = '#1B1611';
const c01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** a move that starts and stops softly (never linear) */
const ease = (x: number) => { const k = c01(x); return k * k * k * (k * (k * 6 - 15) + 10); };
const seg = (t: number, a: number, b: number) => ease((t - a) / (b - a));
const never = (x: unknown) => x as never;
const f1 = (n: number) => n.toFixed(1);

/* ============================================================================================================ the times */
const S26 = CUT[26], S27 = CUT[27], S28 = CUT[28];
/** the spoken words these three shots hang on */
const WD = {
  explained: at('explained', S26), eyeA: at('eye', S26), not: at('not', S27), blindness: at('blindness', S27),
  sight: at('sight', S28), gone: at('gone', S28),
};
/** the first and the frame after the last frame of this file's part of the video */
export const BASIL_FRAMES: [number, number] = [shotFrames(26)[0], shotFrames(28)[1]];

/* ============================================================================================================ his look
   From his icon (CLAUDE.md section 11): FULL DARK HAIR, a long dark POINTED beard, a thin grave face. The cast's BASIL is the
   start; `halo` is off (no ring, disc or glow at his head, ever), the cloak is plain (the crossed pattern is a later icon
   convention), the cheeks a little hollow. Holy figures keep their icon hair and beard: no `hairLine`, no `beardCut`. */
export const ST_BASIL: Look = lampLook({...BASIL, halo: false, bishopPattern: 'plain', face: {...BASIL.face, hollow: true, hollowSoft: true}});
const SKIN = ST_BASIL.skin, SKIN_SH = ST_BASIL.skinShade ?? '#C08F66', CLOAK = ST_BASIL.phelonion ?? '#E9DFC8';

/* ============================================================================================================ the pen's path
   ONE path for both views (the room and the page), in the LEAF's own centimetres: u = from his left to his right, v = down the
   page toward him; the leaf is 20 wide and 25 tall, its middle is (0, 0). `lift` = centimetres above the leaf. */
const EYE = {u: 0, v: 1.5, w: 3.1, up: 2.75, down: 2.06, iris: 1.0, irisV: 1.32};
const INKWELL = {u: 13, v: -4};
const REST = {u: 6.3, v: 5.6};
const PT = (() => {
  const lift = S26 + 0.34, go = S26 + 0.58, land = WD.explained - 0.04, writeEnd = WD.eyeA - 0.27;
  const up0 = WD.eyeA, up1 = up0 + 0.46, lo0 = up1 + 0.2, lo1 = lo0 + 0.4, ir0 = lo1 + 0.12, ir1 = ir0 + 0.3, dot0 = ir1 + 0.07, dot1 = dot0 + 0.1, out0 = dot1 + 0.06, out1 = out0 + 0.4;
  return {lift, go, land, writeEnd, up0, up1, lo0, lo1, ir0, ir1, dot0, dot1, out0, out1};
})();
const bez = (k: number, a: Pt, c: Pt, b: Pt): Pt => [(1 - k) * (1 - k) * a[0] + 2 * k * (1 - k) * c[0] + k * k * b[0], (1 - k) * (1 - k) * a[1] + 2 * k * (1 - k) * c[1] + k * k * b[1]];
const E0: Pt = [EYE.u - EYE.w, EYE.v], E1: Pt = [EYE.u + EYE.w, EYE.v], EUP: Pt = [EYE.u, EYE.v - EYE.up], EDN: Pt = [EYE.u, EYE.v + EYE.down];
const IR_A0 = -0.6;
const irisPt = (k: number): Pt => { const a = IR_A0 + k * Math.PI * 2.08; return [EYE.u + EYE.iris * Math.cos(a), EYE.irisV + EYE.iris * Math.sin(a)]; };
/** a stroke: the pen starts gently, runs, and slows into the end */
const stroke = (t: number, a: number, b: number) => { const k = c01((t - a) / (b - a)); return k * k * (3 - 2 * k); };
const hop = (k: number, a: Pt, b: Pt, h: number) => ({u: mix(a[0], b[0], k), v: mix(a[1], b[1], k), lift: h * Math.sin(Math.PI * k)});
type Pen = {u: number; v: number; lift: number; /** the nib is wet with ink */ wet: number};
const penAt = (t: number): Pen => {
  const P = PT, W0: Pt = [-1.3, -3.5], W1: Pt = [1.5, -3.5];
  if (t < P.go) {   // in the inkwell: a small stir, then the pen comes up
    const k = seg(t, P.lift, P.go);
    return {u: INKWELL.u + 0.25 * Math.sin((t - S26) * 9) * (1 - k), v: INKWELL.v, lift: mix(-1.7 + 0.25 * Math.sin((t - S26) * 11), 3.2, k), wet: 1};
  }
  if (t < P.land) { const k = seg(t, P.go, P.land); return {u: mix(INKWELL.u, W0[0], k), v: mix(INKWELL.v, W0[1], k), lift: 3.2 * (1 - k) + 1.6 * Math.sin(Math.PI * k), wet: 1}; }
  if (t < P.writeEnd) {   // the last letters of a line: small round strokes, a tiny lift between them
    const k = stroke(t, P.land, P.writeEnd), ph = (t - P.land) * 5.4 * Math.PI * 2;
    return {u: mix(W0[0], W1[0], k) + 0.1 * Math.sin(ph * 0.5), v: W0[1] + 0.34 * Math.sin(ph), lift: 0.5 * Math.max(0, Math.sin(ph * 0.5 + 1) - 0.8), wet: 1};
  }
  if (t < P.up0) return {...hop(seg(t, P.writeEnd, P.up0), W1, E0, 1.3), wet: 1};
  if (t < P.up1) { const q = bez(stroke(t, P.up0, P.up1), E0, EUP, E1); return {u: q[0], v: q[1], lift: 0, wet: 1}; }
  if (t < P.lo0) return {...hop(seg(t, P.up1, P.lo0), E1, E0, 1.1), wet: 1};
  if (t < P.lo1) { const q = bez(stroke(t, P.lo0, P.lo1), E0, EDN, E1); return {u: q[0], v: q[1], lift: 0, wet: 1}; }
  if (t < P.ir0) return {...hop(seg(t, P.lo1, P.ir0), E1, irisPt(0), 0.8), wet: 1};
  if (t < P.ir1) { const q = irisPt(stroke(t, P.ir0, P.ir1)); return {u: q[0], v: q[1], lift: 0, wet: 1}; }
  if (t < P.dot1) { const k = seg(t, P.ir1, P.dot0); return {...hop(k, irisPt(1), [EYE.u, EYE.irisV], 0.5), wet: 1}; }
  const k = seg(t, P.out0, P.out1), b = 0.12 * Math.sin((t - P.out1) * 1.3);
  return {u: mix(EYE.u, REST.u, k) + b, v: mix(EYE.irisV, REST.v, k) + b * 0.6, lift: mix(0, 1.6, k), wet: 1};
};
/** how much of each stroke of the eye is on the leaf (0 to 1) */
const inkAt = (t: number) => ({up: stroke(t, PT.up0, PT.up1), lo: stroke(t, PT.lo0, PT.lo1), iris: stroke(t, PT.ir0, PT.ir1), dot: c01((t - PT.dot0) / (PT.dot1 - PT.dot0)),
  /** the letters of the last line he writes in shot 26 */ line: stroke(t, PT.land, PT.writeEnd)});

/* ============================================================================================================ the room (3D) */
const TB = {x0: -0.66, x1: 0.66, z0: -0.33, z1: 0.41, y: 0.62, th: 0.05};
const SEAT: V3 = [0, 0, -0.58], SIT = 0.22;
/** the leaf's middle on the table, in front of him */
const LEAF_C: V3 = [-0.15, TB.y + 0.004, 0];
/** In the room the leaf and what is on it are drawn 1.3 times life size (26 x 32 cm for the card's 20 x 25): this figure's
    head and hands are large, and a true-size leaf under them is a sliver (skill tool-handling, "size it to the hands"). */
const ROOM_K = 1.3;
/** a point of the leaf (its own centimetres) in the room */
const leafW = (u: number, v: number, lift = 0): V3 => [LEAF_C[0] - (u * ROOM_K) / 100, LEAF_C[1] + lift / 100, LEAF_C[2] - (v * ROOM_K) / 100];
const INKWELL_W: V3 = [leafW(INKWELL.u, INKWELL.v)[0], TB.y, leafW(INKWELL.u, INKWELL.v)[2]];
/** the lamp stands at his left, beyond the top of the leaf (for him: up and to the left of the page) */
const LAMP_W: V3 = [0.42, TB.y, 0.25];
/** the wick's tip: the lamp's nozzle points toward the leaf */
const FLAME_W: V3 = [LAMP_W[0] - 0.14, LAMP_W[1] + 0.302, LAMP_W[2]];
const ROOM = {zBack: -1.85, xSide: 1.95, h: 3.5};
const WOOD = '#6B4A2A', WOOD_D = '#4E3620', BRONZE = '#A07A3C', BRONZE_D = '#6E4E24', PARCH = '#E9DAB2';

/** the room by ONE lamp: a warm small key from the lamp's side, a low cool fill (the night in the room) */
const ROOM_NIGHT: PaintedPreset = {...PAINTED_PRESETS.lamp, keyDir: [0.62, 0.36, 0.7], keyI: 1.75, hemiSky: '#4C5478', hemiGround: '#2E2118', bg: '#17110C'};

/** A BOOK of the fourth century (Scripture is a book with pages by now): two plain wooden boards, the parchment leaves between
    them, a leather back. `pos` = the middle of its underside; it lies flat (books were kept lying). */
const Codex: React.FC<{pos: V3; rotY?: number; size?: V3; board?: string}> = ({pos, rotY = 0, size = [0.19, 0.055, 0.25], board = '#5A3E24'}) => {
  const [w, h, d] = size;
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <InkBox pos={[0, 0.007, 0]} size={[w, 0.014, d]} color={board} kind="painted" tex="wood" edge={2} shadow={false} />
      <InkBox pos={[0.006, h / 2, 0]} size={[w - 0.018, h - 0.028, d - 0.014]} color="#DCCCA4" kind="matte" shadow={false} />
      <InkBox pos={[0, h - 0.007, 0]} size={[w, 0.014, d]} color={board} kind="painted" tex="wood" edge={2} shadow={false} />
      <InkBox pos={[-w / 2 + 0.004, h / 2, 0]} size={[0.012, h, d]} color="#3A271A" kind="toon" edge={2} shadow={false} />
    </group>
  );
};

/** THE LAMP (object card in docs/sin/cards.md; era card A: "a bronze oil lamp ... on its own tall stand, 35 cm high together").
    The stand: three small feet, a spreading foot, a turned stem with two knops, a dish with a spike the lamp sits on.
    The lamp: a low boat-shaped body on a foot ring, ONE long nozzle (toward -x; the flame burns at its tip, never in the
    middle), a small lid with a knob over the filling hole, a ring handle at the back. Plain: no cross, no griffin. */
const BronzeLamp: React.FC<{pos: V3}> = ({pos}) => (
  <group position={pos}>
    {[0.4, 2.5, 4.6].map((a) => <InkBox key={a} pos={[Math.cos(a) * 0.06, 0.011, Math.sin(a) * 0.06]} rot={[0, -a, 0]} size={[0.04, 0.022, 0.022]} color={BRONZE_D} kind="toon" edge={2} shadow={false} />)}
    <Lathe pos={[0, 0.018, 0]} color={BRONZE} tex="wood" seg={14} hull={0.006}
      profile={[[0, 0], [0.072, 0], [0.074, 0.008], [0.034, 0.03], [0.013, 0.046], [0.012, 0.084], [0.024, 0.095], [0.012, 0.107], [0.011, 0.158], [0.021, 0.17], [0.011, 0.183], [0.013, 0.202], [0.054, 0.216], [0.057, 0.225], [0.008, 0.226], [0.007, 0.236]]} />
    <group position={[0, 0.25, 0]}>
      <group scale={[1.7, 1, 1.05]}>
        <Lathe color={BRONZE} tex="wood" seg={16} hull={0.005} profile={[[0, 0], [0.02, 0], [0.025, 0.006], [0.04, 0.022], [0.042, 0.036], [0.033, 0.05], [0.014, 0.057], [0, 0.057]]} />
      </group>
      {/* the long nozzle, a little raised toward its tip, with a flared lip; the wick hole at the end */}
      <Lathe pos={[-0.05, 0.03, 0]} rot={[0, 0, Math.PI / 2 - 0.16]} color={BRONZE} tex="wood" seg={10} hull={0.005} profile={[[0, 0], [0.019, 0], [0.014, 0.045], [0.013, 0.07], [0.018, 0.082], [0.013, 0.088], [0, 0.088]]} />
      <mesh position={[-0.138, 0.046, 0]}><sphereGeometry args={[0.007, 8, 8]} /><meshBasicMaterial color="#1A1410" toneMapped={false} /></mesh>
      {/* the lid over the filling hole: a low dome with a small knob */}
      <Lathe pos={[0.012, 0.055, 0]} color={BRONZE_D} tex="wood" seg={10} hull={0.004} profile={[[0, 0], [0.017, 0], [0.015, 0.006], [0.005, 0.01], [0.004, 0.015], [0.008, 0.019], [0.006, 0.025], [0, 0.026]]} />
      {/* the ring handle at the back */}
      <mesh position={[0.086, 0.036, 0]}><torusGeometry args={[0.02, 0.0055, 8, 18]} /><meshBasicMaterial color={BRONZE_D} toneMapped={false} /></mesh>
    </group>
  </group>
);

/** what the lamp lights round it: a pool on the table, on the wall behind it and on the side wall */
const LampPools: React.FC<{k: number}> = ({k}) => (
  <group>
    <LightPool pos={[FLAME_W[0] + 0.55, 1.25, ROOM.zBack + 0.02]} rot={[0, 0, 0]} r={2.3} color="#FFB868" amt={0.36 * k} />
    <LightPool pos={[ROOM.xSide - 0.02, 1.05, 0.2]} rot={[0, -Math.PI / 2, 0]} r={2.0} color="#FFB060" amt={0.3 * k} />
    <LightPool pos={[FLAME_W[0] - 0.1, 0.03, 0.9]} r={2.4} color="#FFB45E" amt={0.2 * k} />
  </group>
);

/** THE ROOM (our choice inside the era card: a small plastered room, a flag floor, a shelf with a few books, a closed shutter) */
const BasilRoom: React.FC<{t: number}> = ({t}) => {
  const flick = 0.94 + 0.04 * Math.sin(t * 7.3) + 0.02 * Math.sin(t * 12.7);
  return (
    <group>
      <Ground x0={-7} x1={7} z0={-3} z1={9} color="#6A5640" tex="mud" noClouds />
      <Wall a={[-7, ROOM.zBack - 0.2]} b={[7, ROOM.zBack - 0.2]} h={ROOM.h} t={0.4} color="#8E7556" tex="plaster" seed={81} noClouds shadow={false} />
      <Wall a={[ROOM.xSide + 0.2, ROOM.zBack]} b={[ROOM.xSide + 0.2, 7]} h={ROOM.h} t={0.4} color="#7E6648" tex="plaster" seed={82} noClouds shadow={false} />
      {/* a shelf on the back wall at his left, beside the lamp's light: three books lying flat, one more beside them */}
      <InkBox pos={[1.02, 1.5, ROOM.zBack + 0.15]} size={[1.05, 0.04, 0.3]} color={WOOD} kind="painted" tex="wood" edge={3} shadow={false} />
      {[0.6, 1.44].map((x) => <InkBox key={x} pos={[x, 1.41, ROOM.zBack + 0.1]} size={[0.04, 0.16, 0.2]} color={WOOD_D} kind="painted" tex="wood" edge={2} shadow={false} />)}
      <Codex pos={[0.82, 1.52, ROOM.zBack + 0.16]} rotY={0.08} size={[0.26, 0.06, 0.2]} />
      <Codex pos={[0.84, 1.58, ROOM.zBack + 0.16]} rotY={-0.06} size={[0.24, 0.05, 0.19]} board="#6A4A2C" />
      <Codex pos={[0.81, 1.63, ROOM.zBack + 0.16]} rotY={0.12} size={[0.22, 0.045, 0.18]} board="#4E3822" />
      <Codex pos={[1.27, 1.52, ROOM.zBack + 0.16]} rotY={-0.2} size={[0.24, 0.07, 0.2]} board="#62442A" />
      {/* a small window, its two wooden leaves shut for the night (our choice: the account names no room) */}
      <InkBox pos={[-0.8, 1.42, ROOM.zBack + 0.03]} size={[0.62, 0.8, 0.06]} color={WOOD_D} kind="painted" tex="wood" edge={3} shadow={false} />
      {[-1, 1].map((sd) => <InkBox key={sd} pos={[-0.8 + sd * 0.135, 1.42, ROOM.zBack + 0.07]} size={[0.25, 0.68, 0.03]} color={WOOD} kind="painted" tex="wood" edge={2} shadow={false} />)}
      <InkBox pos={[-0.8, 1.42, ROOM.zBack + 0.095]} size={[0.5, 0.05, 0.025]} color={WOOD_D} kind="painted" tex="wood" edge={2} shadow={false} />
      {/* a chest against the wall under it */}
      <Chest pos={[-1.08, 0, ROOM.zBack + 0.36]} size={[0.8, 0.46, 0.44]} rotY={0.06} />
      {/* the stool he sits on */}
      <Stool pos={[SEAT[0], 0, SEAT[2]]} h={0.42} />
      <LampPools k={flick} />
    </group>
  );
};

/** a loose leaf of parchment lying on the table: its own cream in the lamp light, a thin dark edge so it parts from the wood */
const LeafFlat: React.FC<{pos: V3; rotY: number; color: string}> = ({pos, rotY, color}) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.0008, 0]}><planeGeometry args={[0.2 * ROOM_K + 0.012, 0.25 * ROOM_K + 0.012]} /><meshBasicMaterial color="#3A2A18" toneMapped={false} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.2 * ROOM_K, 0.25 * ROOM_K]} /><meshBasicMaterial color={color} toneMapped={false} /></mesh>
  </group>
);

/** THE TABLE and what stands on it: drawn OVER his body (he sits behind it), under his arms. A plain flat table (never a
    sloping desk): a top, four legs, a rail under the top. On it: the leaf he writes on, two loose leaves, a closed book with
    wooden boards, the lamp on its stand. (The inkwell is flat art in the shot: the pen has to go INTO it.) */
const WriteTable: React.FC = () => {
  const cx = (TB.x0 + TB.x1) / 2, cz = (TB.z0 + TB.z1) / 2, w = TB.x1 - TB.x0, d = TB.z1 - TB.z0, lh = TB.y - TB.th;
  return (
    <group>
      <InkBox pos={[cx, TB.y - TB.th / 2, cz]} size={[w, TB.th, d]} color="#7A5632" kind="painted" tex="wood" edge={3} shadow={false} />
      {[[TB.x0 + 0.07, TB.z0 + 0.06], [TB.x1 - 0.07, TB.z0 + 0.06], [TB.x0 + 0.07, TB.z1 - 0.06], [TB.x1 - 0.07, TB.z1 - 0.06]].map(([x, z], i) => <InkBox key={i} pos={[x, lh / 2, z]} size={[0.065, lh, 0.065]} color={WOOD_D} kind="painted" tex="wood" edge={2} shadow={false} />)}
      <InkBox pos={[cx, lh - 0.045, TB.z1 - 0.06]} size={[w - 0.2, 0.07, 0.025]} color={WOOD_D} kind="painted" tex="wood" edge={2} shadow={false} />
      {/* the lamp's light lying on the table top */}
      <LightPool pos={[FLAME_W[0] - 0.14, TB.y + 0.006, FLAME_W[2] - 0.12]} r={0.6} color="#FFC070" amt={0.42} />
      {/* the leaf he writes on, and two more under the book's edge */}
      <LeafFlat pos={[-0.5, TB.y + 0.002, 0.24]} rotY={-0.26} color="#CDBB8E" />
      <LeafFlat pos={[-0.49, TB.y + 0.004, 0.22]} rotY={0.1} color="#D8C89C" />
      <LeafFlat pos={[LEAF_C[0], TB.y + 0.003, LEAF_C[2]]} rotY={0} color={PARCH} />
      <Codex pos={[-0.5, TB.y, -0.17]} rotY={0.22} />
      <BronzeLamp pos={LAMP_W} />
    </group>
  );
};

/* ============================================================================================================ helpers for flat art in the room */
const FIT = proportionOf('grown')?.fit ?? 1;
/** where a figure of 1.75 m standing at `pos` is drawn (the numbers the 3D stage gives its people) */
const place = (cam: Cam3, pos: V3, h = 1.75): PP => { const a = projectPoint(cam, pos), b = projectPoint(cam, [pos[0], pos[1] + h, pos[2]]); return {x: a.x, y: a.y, scale: (Math.max(0, a.y - b.y) / 700) * (h / 1.75)}; };
/** a point of the room in his own rig units: a hand that must land ON a thing takes its place from the thing */
const toRig = (cam: Cam3, q: PP, w: V3): Pt => { const s = projectPoint(cam, w); return [(s.x - q.x) / (q.scale * FIT), (s.y - q.y) / (q.scale * FIT)]; };
const scr = (cam: Cam3, w: V3) => { const a = projectPoint(cam, w), b = projectPoint(cam, [w[0], w[1] + 1, w[2]]); return {x: a.x, y: a.y, ppm: Math.abs(a.y - b.y)}; };
const pathW = (cam: Cam3, pts: V3[], close = false) => pts.map((p, i) => { const s = projectPoint(cam, p); return `${i ? 'L' : 'M'} ${f1(s.x)} ${f1(s.y)}`; }).join(' ') + (close ? ' Z' : '');

/** THE INKWELL as flat art (prop card `inkwell`: a small bronze pot 5 cm high with a narrow mouth, black ink). `part` back =
    the mouth and the ink in it (drawn before the pen), front = the pot's body (drawn after it: the nib goes IN). */
const Inkwell2D: React.FC<{cam: Cam3; part: 'back' | 'front'}> = ({cam, part}) => {
  const s = scr(cam, INKWELL_W), k = s.ppm / 100, top = s.y - 5 * k;
  return (
    <g transform={`translate(${f1(s.x)} 0)`}>
      {part === 'back' && <g>
        <ellipse cx={0} cy={s.y + 0.2 * k} rx={3.2 * k} ry={0.75 * k} fill="#000" opacity={0.4} />
        <ellipse cx={0} cy={top} rx={1.5 * k} ry={0.42 * k} fill="#0F0C0A" stroke={INK} strokeWidth={2.4} />
      </g>}
      {part === 'front' && <g>
        <path d={`M ${f1(-1.5 * k)} ${f1(top)} C ${f1(-1.5 * k)} ${f1(top + 1.1 * k)} ${f1(-2.4 * k)} ${f1(top + 1.6 * k)} ${f1(-2.3 * k)} ${f1(top + 3.4 * k)} C ${f1(-2.2 * k)} ${f1(s.y + 0.5 * k)} ${f1(2.2 * k)} ${f1(s.y + 0.5 * k)} ${f1(2.3 * k)} ${f1(top + 3.4 * k)} C ${f1(2.4 * k)} ${f1(top + 1.6 * k)} ${f1(1.5 * k)} ${f1(top + 1.1 * k)} ${f1(1.5 * k)} ${f1(top)} Q 0 ${f1(top + 0.75 * k)} ${f1(-1.5 * k)} ${f1(top)} Z`}
          fill={BRONZE_D} stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
        <path d={`M ${f1(0.7 * k)} ${f1(top + 1.4 * k)} C ${f1(1.6 * k)} ${f1(top + 2.0 * k)} ${f1(1.7 * k)} ${f1(top + 3.4 * k)} ${f1(1.3 * k)} ${f1(top + 4.3 * k)}`} fill="none" stroke="#C89A52" strokeWidth={Math.max(1.4, 0.35 * k)} strokeLinecap="round" opacity={0.75} />
      </g>}
    </g>
  );
};

/** what is written on the leaf, seen in the room (very small there: grey strokes, never letters) */
const LeafMarks: React.FC<{cam: Cam3; t: number}> = ({cam, t}) => {
  const K = inkAt(t), rows = [-9.5, -7.5, -5.5];
  const n = 14, up = Array.from({length: n + 1}, (_, i) => bez((i / n) * K.up, E0, EUP, E1)), lo = Array.from({length: n + 1}, (_, i) => bez((i / n) * K.lo, E0, EDN, E1));
  const ir = Array.from({length: n + 1}, (_, i) => irisPt((i / n) * K.iris));
  const P = (q: Pt[]) => pathW(cam, q.map(([u, v]) => leafW(u, v, 0.3)));
  return (
    <g fill="none" stroke="#2A2018" strokeLinecap="round" strokeLinejoin="round">
      {rows.map((v) => <path key={v} d={P([[-7.5, v], [7.5, v]])} strokeWidth={2.2} strokeDasharray="7 3 11 3 5 3" opacity={0.7} />)}
      <path d={P([[-7.5, -3.5], [mix(-1.3, 1.5, K.line), -3.5]])} strokeWidth={2.2} strokeDasharray="7 3 11 3 5 3" opacity={0.7} />
      {K.up > 0.02 && <path d={P(up)} strokeWidth={2.4} />}
      {K.lo > 0.02 && <path d={P(lo)} strokeWidth={2.4} />}
      {K.iris > 0.02 && <path d={P(ir)} strokeWidth={2.2} />}
    </g>
  );
};

/** the rig's shoulder and arm bones (rig units), and the elbow of a plain two-bone arm that bends OUT at the figure's side */
const SHOULDER: Pt = [86, -405], BONE: Pt = [98, 92];
const elbowFor = (side: -1 | 1, H: Pt): Pt => {
  const S: Pt = [side * SHOULDER[0], SHOULDER[1]], dx = H[0] - S[0], dy = H[1] - S[1], d = Math.max(1, Math.hypot(dx, dy));
  const k = d > (BONE[0] + BONE[1]) * 0.97 ? d / ((BONE[0] + BONE[1]) * 0.97) : 1, a = BONE[0] * k, b = BONE[1] * k;
  const x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x));
  const E1: Pt = [S[0] + (dx / d) * x - (dy / d) * h, S[1] + (dy / d) * x + (dx / d) * h], E2: Pt = [S[0] + (dx / d) * x + (dy / d) * h, S[1] + (dy / d) * x - (dx / d) * h];
  return side * E1[0] > side * E2[0] ? E1 : E2;
};

/* ============================================================================================================ SHOT 26
   Level, locked camera (a holy figure: no push, no tilt, no high angle). His eyes stay on his work; his lips are closed. */
const EYES_W: V3 = [SEAT[0], 1.27, SEAT[2]];
const CAM26 = frameExact(0, EYES_W, 3.65, 692, -11, 6, 30, 505) as Cam3;
/** The rig draws a held thing at the hand's holding point, never turned or mirrored, and ReedPenHeld leans the way a pen
    leans in the hand on the picture's RIGHT. His writing hand is on the picture's left, so the pen is mirrored; its nib then
    lies 12 units right of and 23 below the holding point. */
const NIB_OFF: Pt = [-12.2, -23];
const StBasilWrites: React.FC<{t: number}> = ({t}) => {
  const cam = CAM26, PL = paintedRig(ROOM_NIGHT);
  const p0 = place(cam, SEAT), q: PP = {x: p0.x, y: p0.y + SIT * 400 * p0.scale, scale: p0.scale}, floorY = p0.y + 2;
  const plans = lampPlans3({cam, lamps: [{kind: 'lamp', at: FLAME_W, n: 2}], t}), AT = at3(cam, SEAT, 1.75), plan = pickPlan(plans, AT);
  // ---- the hands, from the things they are on
  const pen = penAt(t), nib = toRig(cam, q, leafW(pen.u, pen.v, pen.lift)), look = penAt(t + 0.12), lookR = toRig(cam, q, leafW(look.u, look.v, 0));
  const press = 1.2 * Math.sin(t * 1.9);
  // his left hand lies flat on the table with its fingers on the leaf's edge, holding the leaf still
  const r0 = toRig(cam, q, [0.12, TB.y + 0.012, -0.05]), restAt: Pt = [r0[0] - 3 * seg(t, PT.writeEnd, PT.up0), r0[1] + press * 0.3];
  const penAtRig: Pt = [nib[0] + NIB_OFF[0], nib[1] + NIB_OFF[1]];
  const hp0 = oneHand('l', penAtRig, {kind: 'tripod'}, {at: restAt, th: {kind: 'rest', palm: [90, -70], point: 172}});
  // The elbows are given, so each hand lands EXACTLY on its thing (the rig's own solve keeps a hand back at the body line).
  // Pen arm: a plain two-bone bend, the elbow out at his side. Left arm: the elbow out and above the table, the forearm
  // coming down across the table's edge, the wrist bent so the hand lies flat ALONG the table and not over its front edge.
  const hp = {...hp0, elbows: {l: elbowFor(-1, penAtRig), r: [restAt[0] + 72, restAt[1] - 57] as Pt}};
  // ---- the head: the eyes lead the pen from the inkwell to the leaf, the head follows a little later
  const headTo = c01((penAt(t - 0.1).u - 2) / (INKWELL.u - 2));
  const rig = {...q, look: ST_BASIL, t, seed: 26, holy: true, build: 0.92, shadow: false, autoPose: false, alive: 'breath' as const,
    acting: never([[-1, 'serious']]), aim: [Math.max(-0.6, Math.min(0.3, lookR[0] / 240)), 0.86] as Pt, turn: -0.12 * headTo, pitch: 0.34 + 0.03 * headTo,
    ...rigProps(hp), hold: {l: <g transform="scale(-1 1)"><ReedPenHeld s={1} ink={pen.wet} /></g>}};
  const lit = (node: React.ReactNode) => <LampstandStyle close><Lit plan={plan} at={AT} shadow={false} dim={0.45} edge={2}>{node}</Lit></LampstandStyle>;
  // where the robe meets the floor, behind the table: the hem spread on the flags, the toes of two plain closed shoes
  const F = (-SIT * 400) / FIT, hem = (
    <g transform={`translate(${f1(q.x)} ${f1(q.y)}) scale(${(q.scale * FIT).toFixed(4)})`}>
      {/* The cast's bishop band ends in a red cross at knee height, and the rig has no switch for it. The cards say NO crosses
          (none are found this early), so the band's end is painted over with the cloak's own cloth: under the table the
          cloak is plain. Higher up the band lies behind his beard and the table. */}
      <rect x={-46} y={-232} width={92} height={112} fill={CLOAK} />
      <ellipse cx={0} cy={F + 6} rx={190} ry={24} fill="#000" opacity={0.34} />
      {[-1, 1].map((sd) => <path key={sd} d={`M ${sd * 30} ${F + 2} C ${sd * 30} ${F - 20}, ${sd * 76} ${F - 24}, ${sd * 90} ${F - 8} C ${sd * 96} ${F + 4}, ${sd * 80} ${F + 13}, ${sd * 58} ${F + 13} C ${sd * 40} ${F + 13}, ${sd * 30} ${F + 10}, ${sd * 30} ${F + 2} Z`} fill={ST_BASIL.feet ?? '#3a2a1e'} stroke={INK} strokeWidth={6} strokeLinejoin="round" />)}
      <path d={`M -120 ${F - 74} C -126 ${F - 38}, -138 ${F - 18}, -152 ${F - 4} C -118 ${F + 6}, -62 ${F - 2}, -40 ${F - 8} C -14 ${F - 14}, 14 ${F - 14}, 40 ${F - 8} C 62 ${F - 2}, 118 ${F + 6}, 152 ${F - 4} C 138 ${F - 18}, 126 ${F - 38}, 120 ${F - 74} Z`}
        fill={ST_BASIL.robe} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d={`M 28 ${F - 64} C 58 ${F - 42}, 106 ${F - 20}, 136 ${F - 6}`} fill="none" stroke={ST_BASIL.robeShade} strokeWidth={14} strokeLinecap="round" opacity={0.7} />
    </g>
  );
  const chars: Char3[] = [
    {id: 'basil', pos: SEAT, noShadow: true, keyDir: charKey3(plan, SEAT, cam, ROOM_NIGHT.keyDir), render: () => lit(
      <g>
        <defs><clipPath id="sb26floor"><rect x={-200} y={-200} width={1480} height={floorY + 200} /></clipPath></defs>
        <g clipPath="url(#sb26floor)"><LampRig {...(rig as unknown as React.ComponentProps<typeof LampRig>)} layer="body" /></g>
        {hem}
      </g>)},
  ];
  const fl = scr(cam, FLAME_W), tEdge = scr(cam, [0, TB.y, TB.z1]);
  return (
    <AbsoluteFill style={{backgroundColor: ROOM_NIGHT.bg}}>
      <LampstandStyle people="2027">
        <Wrap t={t} seed="sb26" grade="neutral" particles={null}>
          <AbsoluteFill>
            <Stylized3DEnvironment t={t} camera={cam as never} light={PL.light}
              set={<PaintedWorld preset={ROOM_NIGHT} t={t}><BasilRoom t={t} /></PaintedWorld>}
              foreground={<PaintedWorld preset={ROOM_NIGHT} t={t}><WriteTable /></PaintedWorld>}
              characters={chars} />
            <Over>
              <LeafMarks cam={cam} t={t} />
              <Inkwell2D cam={cam} part="back" />
              {lit(<LampRig {...(rig as unknown as React.ComponentProps<typeof LampRig>)} layer="arms" feetHidden />)}
              <Inkwell2D cam={cam} part="front" />
              <LampFlame x={fl.x} y={fl.y} k={(fl.ppm * 0.032) / 10} t={t} seed={3} glow={1.6} id="sb26f" />
              {/* under the table the room is dark: the lamp stands above the top */}
              <defs><linearGradient id="sb26under" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0C0806" stopOpacity="0" /><stop offset="1" stopColor="#0C0806" stopOpacity="0.62" /></linearGradient></defs>
              <rect x={0} y={tEdge.y + 20} width={1080} height={Math.max(10, 1920 - tEdge.y - 20)} fill="url(#sb26under)" />
            </Over>
          </AbsoluteFill>
        </Wrap>
      </LampstandStyle>
      <Label text="ST BASIL THE GREAT" at={S26 + 0.2} until={S27} x={540} y={306} size={60} anchor="middle" t={t} g="basil-name" />
      <Label text="Caesarea, 4th century" at={S26 + 0.2} until={S27} x={540} y={385} size={47} anchor="middle" t={t} g="basil-name" />
    </AbsoluteFill>
  );
};

/* ============================================================================================================ SHOTS 27 and 28: the page
   The leaf as HE sees it (56 px to a centimetre in shot 27: the leaf fills the frame from edge to edge): the lines of capitals above (grey strokes, never letters), the
   eye below them. His right hand with the pen comes in from the lower right; his left arm crosses toward the lamp, which
   stands beyond the upper left of the frame. Nothing is ever added to the page after the eye is whole: only the light changes. */
const PX = 56, PC: Pt = [540, 800];
const pageXY = (u: number, v: number): Pt => [PC[0] + (u - EYE.u) * PX, PC[1] + (v - EYE.v) * PX];
/** an ink stroke of a reed pen through page points, drawn up to `k` */
const InkStroke: React.FC<{pts: Pt[]; w: number; k?: number; o?: number}> = ({pts, w, k = 1, o = 1}) => {
  if (k <= 0.004) return null;
  const d = pts.map((p, i) => `${i ? 'L' : 'M'} ${f1(p[0])} ${f1(p[1])}`).join(' ');
  let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return <path d={d} fill="none" stroke="#1E1610" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} strokeDasharray={`${f1(len * k)} ${f1(len + 40)}`} />;
};
const hsh = (i: number, j = 0) => { const s = Math.sin(i * 127.1 + j * 311.7 + 17.3) * 43758.5453; return s - Math.floor(s); };
/** THE DRAWN EYE: two curved lines and a round iris with its pupil, in black ink. A plain drawing, never a real eye. */
const DrawnEye: React.FC<{t: number}> = ({t}) => {
  const K = inkAt(t), n = 28;
  const up = Array.from({length: n + 1}, (_, i) => { const q = bez(i / n, E0, EUP, E1); return pageXY(q[0], q[1]); });
  const lo = Array.from({length: n + 1}, (_, i) => { const q = bez(i / n, E0, EDN, E1); return pageXY(q[0], q[1]); });
  const ir = Array.from({length: n + 1}, (_, i) => { const q = irisPt(i / n); return pageXY(q[0], q[1]); });
  const c = pageXY(EYE.u, EYE.irisV);
  return (
    <g>
      <InkStroke pts={up} w={11} k={K.up} />
      <InkStroke pts={lo} w={9} k={K.lo} />
      <InkStroke pts={ir} w={9} k={K.iris} />
      {K.dot > 0 && <circle cx={c[0]} cy={c[1]} r={17 * Math.sqrt(K.dot)} fill="#1E1610" />}
    </g>
  );
};
/** THE LEAF: cream parchment, a little cockled, ruled lines with large rounded capitals as grey strokes (unreadable on purpose) */
const Leaf: React.FC = () => {
  const a = pageXY(-10, -12.5), b = pageXY(10, 12.5), w = b[0] - a[0], h = b[1] - a[1];
  const rows = [-9.5, -7.5, -5.5, -3.5];
  return (
    <g>
      {/* the leaf's own shadow on the table, then the leaf with its uneven edge */}
      <path d={`M ${a[0] + 10} ${a[1] + 16} h ${w} v ${h} h ${-w} Z`} fill="#000" opacity={0.3} />
      <path d={`M ${a[0]} ${a[1] + 6} C ${a[0] + w * 0.3} ${a[1] - 6}, ${a[0] + w * 0.7} ${a[1] + 8}, ${b[0]} ${a[1]} C ${b[0] + 8} ${a[1] + h * 0.3}, ${b[0] - 6} ${a[1] + h * 0.7}, ${b[0] + 3} ${b[1]} C ${a[0] + w * 0.7} ${b[1] + 8}, ${a[0] + w * 0.3} ${b[1] - 7}, ${a[0] + 2} ${b[1] + 3} C ${a[0] - 7} ${a[1] + h * 0.7}, ${a[0] + 6} ${a[1] + h * 0.3}, ${a[0]} ${a[1] + 6} Z`}
        fill="#EFE0B8" stroke="#7A6440" strokeWidth={4} strokeLinejoin="round" />
      {/* the skin's own cloudiness and two soft waves where it cockles */}
      {Array.from({length: 9}, (_, i) => <ellipse key={i} cx={a[0] + w * (0.12 + 0.76 * hsh(i, 1))} cy={a[1] + h * (0.1 + 0.8 * hsh(i, 2))} rx={90 + 110 * hsh(i, 3)} ry={50 + 60 * hsh(i, 4)} fill={i % 2 ? '#E2CF9E' : '#F7EBCB'} opacity={0.22} style={{filter: 'blur(18px)'}} />)}
      {/* ruled lines (a dry point leaves a faint groove) */}
      {rows.map((v) => { const p = pageXY(-8, v + 0.55), q = pageXY(8, v + 0.55); return <path key={v} d={`M ${p[0]} ${p[1]} L ${q[0]} ${q[1]}`} stroke="#B9A478" strokeWidth={2} opacity={0.6} />; })}
      {/* the writing: plain grey-brown strokes, one for a letter, with gaps for words. Never letters: nobody is to read it,
          and made-up Greek would be a false quotation. The last line stops where he stopped. */}
      {rows.map((v, r) => {
        const end = r === 3 ? 1.5 : 7.6, out: React.ReactNode[] = [];
        let u = -7.6, i = 0;
        // one thin pen line a word, rising and falling like a hand's writing (the first try, a grey block a letter, read as a
        // blacked-out page). Still never letters.
        while (u < end - 0.6) {
          const n = 2 + Math.floor(5 * hsh(r * 31 + i, 5)), wd = Math.min(n * 0.36, end - u), steps = Math.max(3, Math.round(wd / 0.18));
          const pts: Pt[] = Array.from({length: steps + 1}, (_, j) => {
            const tall = hsh(r * 57 + i * 13 + j, 7) < 0.14 ? 1.9 : 1;
            const dv = (j % 2 ? -1 : 0.5) * (0.2 + 0.13 * hsh(r * 57 + i * 13 + j, 8)) * (j % 2 ? tall : 1);
            return pageXY(u + (j / steps) * wd, v + 0.12 + dv);
          });
          let d = `M ${f1(pts[0][0])} ${f1(pts[0][1])}`;
          for (let j = 1; j < pts.length - 1; j++) d += ` Q ${f1(pts[j][0])} ${f1(pts[j][1])} ${f1((pts[j][0] + pts[j + 1][0]) / 2)} ${f1((pts[j][1] + pts[j + 1][1]) / 2)}`;
          d += ` L ${f1(pts[pts.length - 1][0])} ${f1(pts[pts.length - 1][1])}`;
          out.push(<path key={i} d={d} fill="none" stroke="#33241A" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />);
          u += wd + 0.5; i++;
        }
        return <g key={v} opacity={0.72}>{out}</g>;
      })}
    </g>
  );
};
/** the table's top under the leaf: dark planks */
const TableTop: React.FC = () => (
  <g>
    <rect x={-400} y={-400} width={1880} height={2720} fill="#5E4226" />
    {[-260, 120, 505, 890, 1270, 1650, 2030].map((y, i) => <g key={y}>
      <rect x={-400} y={y} width={1880} height={372} fill={i % 2 ? '#644729' : '#573C22'} />
      <path d={`M -400 ${y} H 1480`} stroke="#33220F" strokeWidth={5} />
      {[0.2, 0.45, 0.72].map((k) => <path key={k} d={`M -400 ${y + 372 * k} C 100 ${y + 372 * k - 14}, 600 ${y + 372 * k + 16}, 1480 ${y + 372 * k - 6}`} fill="none" stroke="#3F2A14" strokeWidth={2.5} opacity={0.5} />)}
    </g>)}
  </g>
);

/** HIS RIGHT HAND WITH THE PEN, seen from his own side (skill real-hands: the same hand model the rig uses, the flesh look,
    the hand one piece of skin with the wrist). The pen is placed first; the hand's pinch is put ON it; the cream sleeve of
    his cloak covers the forearm. `nib` = where the pen's point is in the picture. */
const HAND_L = 760, HAND_ANG = -128;
const PenHand: React.FC<{nib: Pt; lift: number}> = ({nib, lift}) => {
  const L = HAND_L, a = (HAND_ANG * Math.PI) / 180;
  const pose = prep({...TRUE_HANDS.tripod, stock: 1.0, slender: true, prepared: false});
  // where shadows fall (down and to the right: the lamp is beyond the upper left) in the hand's own frame, mirrored for a right hand
  const dn: Pt = [0.6 * Math.cos(a) + 0.8 * Math.sin(a), -(-0.6 * Math.sin(a) + 0.8 * Math.cos(a))];
  const h = drawTrueHand(pose, {skin: SKIN, shade: SKIN_SH, ink: INK, inkW: 7, innerW: 3, L, uid: 'sb27r', flesh: {down: dn, wrist: {back: 0, w: L * 0.17, ink: 7, at: [0, 0]}}}, true, 'r');
  const A = h.anchor as Pt, web = [h.geo.web[0] * L, h.geo.web[1] * L] as Pt;
  // the pen lies in the pinch and back over the web of the thumb: its line in the hand's frame
  const dl = Math.hypot(A[0] - web[0], A[1] - web[1]) || 1, d: Pt = [(A[0] - web[0]) / dl, (A[1] - web[1]) / dl];
  const NIB = 0.2 * L, TOP = 1.2 * L, nibH: Pt = [A[0] + d[0] * NIB, A[1] + d[1] * NIB], topH: Pt = [A[0] - d[0] * TOP, A[1] - d[1] * TOP];
  // hand frame -> picture: mirror (a RIGHT hand), turn, then put the nib on its point
  const M = (p: Pt): Pt => [p[0] * Math.cos(a) + p[1] * Math.sin(a), p[0] * Math.sin(a) - p[1] * Math.cos(a)];
  const nm = M(nibH), Wr: Pt = [nib[0] - nm[0], nib[1] - nm[1] - lift * PX * 0.5];
  const pw = 0.034 * L, nx = -d[1], ny = d[0];
  const pen = (
    <g>
      <path d={`M ${f1(topH[0] + nx * pw)} ${f1(topH[1] + ny * pw)} L ${f1(A[0] + d[0] * NIB * 0.35 + nx * pw)} ${f1(A[1] + d[1] * NIB * 0.35 + ny * pw)} L ${f1(nibH[0] + nx * pw * 0.18)} ${f1(nibH[1] + ny * pw * 0.18)} L ${f1(nibH[0] - nx * pw * 0.18)} ${f1(nibH[1] - ny * pw * 0.18)} L ${f1(A[0] + d[0] * NIB * 0.35 - nx * pw)} ${f1(A[1] + d[1] * NIB * 0.35 - ny * pw)} L ${f1(topH[0] - nx * pw)} ${f1(topH[1] - ny * pw)} Z`}
        fill="#D8C08A" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d={`M ${f1(A[0] + d[0] * NIB * 0.45 + nx * pw * 0.8)} ${f1(A[1] + d[1] * NIB * 0.45 + ny * pw * 0.8)} L ${f1(nibH[0] + nx * pw * 0.18)} ${f1(nibH[1] + ny * pw * 0.18)} L ${f1(nibH[0] - nx * pw * 0.18)} ${f1(nibH[1] - ny * pw * 0.18)} L ${f1(A[0] + d[0] * NIB * 0.45 - nx * pw * 0.8)} ${f1(A[1] + d[1] * NIB * 0.45 - ny * pw * 0.8)} Z`} fill="#2A1C12" opacity={0.92} />
      <path d={`M ${f1(topH[0] + d[0] * TOP * 0.3 + nx * pw)} ${f1(topH[1] + d[1] * TOP * 0.3 + ny * pw)} L ${f1(topH[0] + d[0] * TOP * 0.3 - nx * pw)} ${f1(topH[1] + d[1] * TOP * 0.3 - ny * pw)}`} stroke="#9C8250" strokeWidth={5} strokeLinecap="round" />
      <path d={`M ${f1(topH[0] + nx * pw * 0.3)} ${f1(topH[1] + ny * pw * 0.3)} L ${f1(A[0] + nx * pw * 0.3)} ${f1(A[1] + ny * pw * 0.3)}`} stroke="#B89E66" strokeWidth={2.5} opacity={0.8} />
    </g>
  );
  const sw = L * 0.34, c0 = -L * 0.2;
  return (
    <g>
      {/* the hand's soft shadow on the leaf, away from the lamp; it closes up as the hand comes down */}
      <g transform={`translate(${f1(Wr[0] + 26 + lift * 16)} ${f1(Wr[1] + 34 + lift * 20)}) rotate(${HAND_ANG}) scale(1 -1)`} opacity={0.3} style={{filter: 'blur(14px)'}}>
        <path d={`M ${-L * 2.2} ${-sw * 1.2} L ${c0} ${-sw} L ${L * 0.72} ${-L * 0.2} L ${L * 0.8} ${L * 0.17} L ${c0} ${sw} L ${-L * 2.2} ${sw * 1.2} Z`} fill="#000" />
      </g>
      <g transform={`translate(${f1(Wr[0])} ${f1(Wr[1])}) rotate(${HAND_ANG}) scale(1 -1)`}>
        {/* the wide sleeve of his cream cloak comes down to the wrist (the same sleeve as in the room) */}
        <path d={`M ${c0 - 40} ${-L * 0.15} L ${L * 0.02} ${-L * 0.15} L ${L * 0.02} ${L * 0.15} L ${c0 - 40} ${L * 0.15} Z`} fill={SKIN} />
        <path d={`M ${-L * 2.4} ${-sw * 1.2} L ${c0} ${-sw} Q ${c0 + L * 0.1} 0 ${c0} ${sw} L ${-L * 2.4} ${sw * 1.2} Z`} fill={CLOAK} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <path d={`M ${-L * 2.4} ${sw * 0.45} L ${c0 + L * 0.04} ${sw * 0.4} Q ${c0 + L * 0.03} ${sw * 0.7} ${c0} ${sw} L ${-L * 2.4} ${sw * 1.2} Z`} fill="#B9AB8C" opacity={0.7} />
        <path d={`M ${c0 - 16} ${-sw * 0.94} Q ${c0 + L * 0.075} 0 ${c0 - 16} ${sw * 0.94}`} fill="none" stroke="#8E8064" strokeWidth={12} strokeLinecap="round" opacity={0.55} />
        <path d={`M ${-L * 1.9} ${-sw * 0.5} C ${-L * 1.2} ${-sw * 0.42}, ${-L * 0.8} ${-sw * 0.5}, ${c0 - L * 0.1} ${-sw * 0.6} M ${-L * 1.9} ${sw * 0.1} C ${-L * 1.3} ${sw * 0.02}, ${-L * 0.9} ${sw * 0.1}, ${c0 - L * 0.08} ${sw * 0.05}`} fill="none" stroke="#A89A7C" strokeWidth={7} strokeLinecap="round" opacity={0.7} />
        {h.back}
        {pen}
        {h.front}
      </g>
    </g>
  );
};

/** the edge of the sleeve's shade on the page: a shallow curve, lower in the middle, like the edge of an upper lid.
    `y` = how far down it has come (picture px, at the middle). The shade is everything ABOVE the edge. */
/** where the lid stops: below the eye, above the foot of the page. The foot of the page stays in the lamp's light, so the
    picture says "a shade lies here", never "the picture fades out" (and a phone still shows a light and a dark). */
const LID_END = 1200;
/** the flame is never still, so the edge of a shade it casts is never still: a few pixels, slow */
const lidWaver = (t: number) => 5 * Math.sin(t * 5.3) + 3 * Math.sin(t * 8.9 + 1);
const shadePath = (y: number) => `M -400 -600 L 1480 -600 L 1480 ${f1(y - 190)} C 1100 ${f1(y - 40)}, 800 ${f1(y + 26)}, 520 ${f1(y)} C 260 ${f1(y - 22)}, -60 ${f1(y - 110)}, -400 ${f1(y - 300)} Z`;
/** HIS LEFT SLEEVE, crossing between the lamp and the page: near the eye, so it is soft; the cream cloth is dim on the side
    that faces away from the flame. It comes in from the upper left, where the lamp stands. `k` 0 to 1 = how far it has come. */
const SleeveOver: React.FC<{k: number}> = ({k}) => {
  const dx = mix(-640, 0, k), dy = mix(-600, 0, k);
  return (
    <g transform={`translate(${f1(dx)} ${f1(dy)})`} style={{filter: 'blur(1.6px)'}}>
      <path d="M -80 110 L 500 -80 L 930 -80 C 900 60, 760 170, 600 260 C 460 340, 330 430, 240 540 C 160 640, 40 680, -80 650 Z" fill="#948468" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <path d="M 880 20 C 760 170, 600 260, 600 260 C 460 340, 330 430, 240 540 C 160 640, 40 680, -80 650 L -80 520 C 60 520, 150 470, 230 390 C 360 270, 560 180, 760 60 Z" fill="#74654E" opacity={0.85} />
      <path d="M -80 300 C 80 250, 300 130, 520 -20 M -80 440 C 60 420, 200 330, 330 220" fill="none" stroke="#655741" strokeWidth={11} strokeLinecap="round" opacity={0.7} />
    </g>
  );
};

/** the page in the lamp's light and in the sleeve's shade. `zoom` = shot 28 (the same page, closer). */
const PageView: React.FC<{t: number; zoom: number; /** 0 = the full lamp light .. 1 = the sleeve's shade over the whole page */ shade: number; /** where the shade's edge is (px) */ edge: number; /** 0 to 1: how deep the dark is once the page is in the shade (shot 28) */ dark?: number; sleeve: number; hand: boolean; seed: string}> = ({t, zoom, shade, edge, dark = 0, sleeve, hand, seed}) => {
  const pen = penAt(t), nib = pageXY(pen.u, pen.v);
  const breathe = 1 + 0.012 * Math.sin(t * 6.1) + 0.008 * Math.sin(t * 10.3);   // the flame is never quite still
  // the hand takes the shade as brightness only (skin keeps its colour in any light)
  const handDim = 1 - 0.4 * ease((edge - 880) / 320) * (shade > 0 ? 1 : 0);
  return (
    <AbsoluteFill style={{backgroundColor: '#1A120C'}}>
      <Wrap t={t} seed={seed} grade="neutral" particles={null}>
        <Over>
          <defs>
            <radialGradient id={`${seed}lamp`} cx={-260} cy={-380} r={2500} gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#FFE2A6" stopOpacity={0.3 * breathe} /><stop offset="0.42" stopColor="#FFC074" stopOpacity={0.1} /><stop offset="0.62" stopColor="#3A2410" stopOpacity={0.12} /><stop offset="1" stopColor="#1E1208" stopOpacity={0.5} />
            </radialGradient>
            <filter id={`${seed}soft`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={52 / zoom} /></filter>
          </defs>
          <g transform={`translate(${PC[0]} ${PC[1]}) scale(${zoom}) rotate(-2.2) translate(${-PC[0]} ${-PC[1]})`}>
            <TableTop />
            <Leaf />
            <DrawnEye t={t} />
          </g>
          {/* the lamp's light: warm and strongest toward the upper left, falling away across the page */}
          <rect x={0} y={0} width={1080} height={1920} fill={`url(#${seed}lamp)`} />
          {/* THE SHADE: nothing is drawn ON the page. The light is taken off it: a warm brown dark, never black */}
          {shade > 0.001 && <g style={{mixBlendMode: 'multiply'}} opacity={shade}>
            <g transform={`translate(${PC[0]} ${PC[1]}) scale(${zoom}) translate(${-PC[0]} ${-PC[1]})`}><path d={shadePath(edge)} fill="#40322A" filter={`url(#${seed}soft)`} /></g>
          </g>}
          {/* the same shade, deeper (shot 28). It has the same edge: below it the lamp still lights the foot of the page */}
          {dark > 0.001 && <g opacity={0.62 * dark} transform={`translate(${PC[0]} ${PC[1]}) scale(${zoom}) translate(${-PC[0]} ${-PC[1]})`}><path d={shadePath(edge)} fill="#0F0B08" filter={`url(#${seed}soft)`} /></g>}
          {hand && <g style={{filter: handDim < 0.995 ? `brightness(${handDim.toFixed(3)})` : undefined}}><PenHand nib={nib} lift={pen.lift} /></g>}
          {sleeve > 0.001 && <SleeveOver k={sleeve} />}
          {/* an oil flame is never steady: all the light in the picture breathes with it, slowly (about one beat a second) */}
          <rect x={0} y={0} width={1080} height={1920} fill="#0A0705" opacity={0.03 + 0.1 * (0.5 + 0.3 * Math.sin(t * 6.1) + 0.2 * Math.sin(t * 10.3 + 1))} />
        </Over>
      </Wrap>
    </AbsoluteFill>
  );
};

/** SHOT 27: the eye, whole and bright; then the shade of his own sleeve comes down over it like a lid */
const TheEye: React.FC<{t: number}> = ({t}) => {
  const k = seg(t, WD.not - 0.08, WD.blindness + 0.5);
  return <PageView t={t} zoom={1} shade={k > 0 ? 0.9 : 0} edge={mix(-340, LID_END, k) + lidWaver(t) * k} sleeve={ease((t - (WD.not - 0.2)) / 0.75)} hand seed="sb27" />;
};
/** SHOT 28: the same page, closer, in the shade. On "sight" the flame flutters (the cloth stirred it): for a moment its
    light gets past the sleeve, the edge of the shade jumps up and the eye shows; on "gone" the shade drops back over it,
    the way a lid shuts. The shade MOVES, the picture never dissolves. Nothing was added to the page: the light is what is
    missing. The camera is held to the cut; the lamp's light keeps breathing. */
const LID_OPEN = 470;
const SightGone: React.FC<{t: number}> = ({t}) => {
  const up = seg(t, WD.sight - 0.1, WD.sight + 0.1), dn = seg(t, WD.gone - 0.08, WD.gone + 0.16);
  const pulse = 0.5 + 0.5 * Math.cos((t - WD.sight - 0.1) * 15) * Math.exp(-Math.max(0, t - WD.sight) * 1.4);
  const open = up * (1 - dn) * (0.8 + 0.2 * pulse);
  return <PageView t={t} zoom={1.5} shade={0.93} edge={mix(LID_END, LID_OPEN, open) + lidWaver(t)} dark={0.16 + 0.08 * dn} sleeve={0} hand={false} seed="sb28" />;
};

/* ============================================================================================================ the export */
/** Shots 26, 27 and 28 on their own times. `frame` = the frame of the whole video (0 to 2999). Outside 62.33 to 70.53 s it draws nothing. */
export const SinShotsBasil: React.FC<{frame: number}> = ({frame}) => {
  if (frame < BASIL_FRAMES[0] || frame >= BASIL_FRAMES[1]) return null;
  const t = frame / FPS;
  if (frame < shotFrames(27)[0]) return <StBasilWrites t={t} />;
  if (frame < shotFrames(28)[0]) return <TheEye t={t} />;
  return <SightGone t={t} />;
};
