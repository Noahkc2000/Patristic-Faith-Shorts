/* =====================================================================================================================
   FaceLife — one call that wires the face-upgrade modules (gaze, blinks, breath, lip sync, continuous emotion) into the props
   ActingPerson / CharacterRig already accept. Nothing in the rig is edited: everything goes through `aim`, `turn`, `pitch`,
   `tilt`, `headAdd`, `life`, `facePost` (2026-12-18, face upgrade track T2). OPT-IN.

   USE:
     const L = makeFaceLife({
       facing: 1, holy: false,
       gaze:   {seed: 'peter', targets: {mary: [0.5, 0]}, segments: [[-1, 'speak', {target: 'mary'}]], phrases: ph},
       blink:  {seed: 'peter', modes: [[-1, 'speaking']], phraseEnds: ph.map((p) => p.end)},
       breath: {seed: 'peter', phrases: ph},
       mouth:  {cues: mouth.mouthCues, speaking: [[0, 10]]},
       emotion:{keys: [[-1, 'listening'], [4.2, 'recognition']]},
     });
     const f = L.at(t);
     <CharacterRig look={PETER} t={t} … {...L.rigFlags} acting={[[-1, 'neutral']]}
        aim={f.aim} turn={baseTurn + f.turn} pitch={f.pitch} tilt={f.tilt} headAdd={f.headAdd} life={f.life} facePost={f.facePost} />
   With `performance` instead of `emotion` (FacePerformance presets/beats), leave `emotion` out: facePost then only adds lids,
   mouth and breath on top of the performance face.
   ===================================================================================================================== */
import type {FaceParams} from '../../characters/Person';
import {makeGazeTrack, GazePlan, GazeFrame} from './GazeEngine';
import {makeBlinkTrack, BlinkPlan, BlinkFrame} from './BlinkModel';
import {makeBreathTrack, BreathPlan, BreathFrame} from './Breath';
import {makeMouthTrack, applyMouth, MouthOpts, MouthParams} from './Coarticulation';
import {makeEmotionTrack, EmotionKey} from './EmotionSpace';
import {makeAUTrack, AUCue, AUPlan} from './AUFace';
import type {MouthCue} from './faceMath';
import {clamp} from './faceMath';
import {headMovesAt, HeadCue} from './HeadMoves';

export type FaceLifePlan = {
  facing?: number;
  holy?: boolean;
  fps?: number;
  gaze?: GazePlan;
  blink?: BlinkPlan;
  breath?: BreathPlan;
  mouth?: MouthOpts & {cues: MouthCue[]; mode?: 'continuous' | 'discrete'};
  emotion?: {keys: EmotionKey[]; lead?: number};
  /** MASTERY 3/7 (opt-in): the FACS action-unit face (src/engine/face/AUFace.ts) — muscle-level timing, asymmetry, skin
   *  lines, eyebrow flashes + nods on stressed words, and the smooth mouth / lid-follows-eye / lid-wipe drawing. When set,
   *  it supplies the face (`emotion` then only steers head + gaze), and the gaze lid coupling is drawn by the rig instead. */
  au?: AUPlan & {cues: AUCue[]};
  /** Ultra T11 (opt-in): head actions on the face's clock - nods, a bowed head, a tilt, a look away (HeadMoves.ts) */
  head?: HeadCue[];
  /** Ultra T11 (opt-in): the chest rises and falls with THIS breath track (needs `breath`); the rig's own sine is replaced */
  chest?: boolean;
};

export type FaceLifeFrame = {
  aim: [number, number];
  turn: number;
  pitch: number;
  tilt: number;
  headAdd: [number, number];
  /** only the parts this plan drives (blink when `blink` is planned, dart [0,0] when `gaze` is) */
  life: {blink?: number; dart?: [number, number]; breathValue?: number};
  /** Ultra T11: tears, wet eyes, sweat and flush from the muscle track (with `au`); pass as `fxAdd` */
  fx?: {tears: number; glisten: number; sweat: number; flush: number};
  /** Ultra T11: per-eye look offset [screen-left eye, screen-right eye] (the eyes turn in a little on a near face); pass as `lookSplit` */
  lookSplit?: [number, number];
  facePost: (f: FaceParams) => FaceParams;
  /** discrete lip sync only: pass as `viseme` */
  viseme?: string;
  /** body offset in rig units (chest/shoulder rise from breathing) — multiply by scale for screen px */
  bodyRise: number;
  debug: {gaze?: GazeFrame; blink?: BlinkFrame; breath?: BreathFrame; mouth?: MouthParams; emotion?: number};
};

export function makeFaceLife(plan: FaceLifePlan) {
  const facing = plan.facing ?? 1, holy = !!plan.holy, fps = plan.fps ?? 30;
  const G = plan.gaze ? makeGazeTrack({fps, holy, ...plan.gaze}) : undefined;
  const B = plan.blink ? makeBlinkTrack({fps, ...(holy ? {rateScale: 0.8} : {}), ...plan.blink,
    gazeShifts: [...(plan.blink.gazeShifts ?? []), ...(G?.shifts ?? [])]}) : undefined;
  const Br = plan.breath ? makeBreathTrack({...(holy ? {amount: 0.8} : {}), ...plan.breath}) : undefined;
  const M = plan.mouth ? makeMouthTrack(plan.mouth.cues, {fps, ...(holy ? {amount: 0.85} : {}), ...plan.mouth}) : undefined;
  const E = plan.emotion ? makeEmotionTrack(plan.emotion.keys, {holy, fps, lead: plan.emotion.lead}) : undefined;
  const discrete = plan.mouth?.mode === 'discrete';
  const A = plan.au ? makeAUTrack(plan.au.cues, {fps, holy, ...plan.au}) : undefined;

  const at = (t: number): FaceLifeFrame => {
    const g = G?.at(t), b = B?.at(t), br = Br?.at(t), e = E?.at(t);
    const hm = plan.head ? headMovesAt(plan.head, t, {holy}) : undefined;
    const m = M && !discrete ? M.mouthAt(t) : undefined;
    const talking = !!m && m.jaw + m.press + m.round > 0.03;
    // eyes: GazeEngine in charge; an emotion's own gaze stays as a small bias (25 %), as in FacePerformance look tracks
    const aim: [number, number] = g ? [g.eye[0] + (e ? e.gaze.x * 0.25 : 0), g.eye[1] + (e ? e.gaze.y * 0.25 : 0)] : e ? [e.gaze.x, e.gaze.y] : [0, 0];
    const facePost = (f0: FaceParams): FaceParams => {
      let f: FaceParams = A ? A.faceAt(t) : e ? e.face : f0;
      if (g && !A) f = {...f, lid: [clamp(f.lid[0] + g.lidAdd, 0, 0.95), f.lid[1], f.lid[2]]};
      if (m) f = A ? applyMouth(f, m, 1, {teeth: true}) : applyMouth(f, m, 1);
      if (br && br.mouth > 0 && !talking) f = {...f, m: [f.m[0], f.m[1], f.m[2] + br.mouth * (holy ? 0.6 : 1), f.m[3]]};
      return f;
    };
    return {
      aim, turn: (g?.head.yaw ?? 0) + (hm?.turn ?? 0), pitch: (g?.head.pitch ?? 0) + (e?.head.pitch ?? 0) + (A ? A.headAt(t).pitch : 0) + (hm?.pitch ?? 0),
      tilt: ((e?.head.tilt ?? 0) + (hm?.tilt ?? 0)) * facing,
      headAdd: [-facing * (e?.head.recoil ?? 0), (e?.head.drop ?? 0) - (br?.head ?? 0)],
      life: {...(b ? {blink: b.closure} : {}), ...(g ? {dart: [0, 0] as [number, number]} : {}), ...(br && plan.chest ? {breathValue: clamp((2 * br.fill - 1) * 1.5, -1.3, 1.9)} : {})},
      ...(A ? {fx: A.fxAt(t)} : {}),
      ...(g && g.vergence > 0 ? {lookSplit: [g.vergence, -g.vergence] as [number, number]} : {}),
      facePost, viseme: M && discrete ? M.visemeAt(t) : undefined,
      bodyRise: (br?.chest ?? 0) * 0.3,
      debug: {gaze: g, blink: b, breath: br, mouth: m, emotion: e?.active},
    };
  };
  /** props to hand CharacterRig so its own blinks / darts / breathing don't fight these */
  const rigFlags = {blinks: !B ? true : false, darts: !G ? true : false, breathe: !Br};
  return {at, rigFlags, tracks: {gaze: G, blink: B, breath: Br, mouth: M, emotion: E, au: A}};
}
