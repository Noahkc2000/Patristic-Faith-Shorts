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
import {makeGazeTrack, GazePlan, GazeFrame, HeadStyle} from './GazeEngine';
import {makeBlinkTrack, BlinkPlan, BlinkFrame} from './BlinkModel';
import {makeBreathTrack, BreathPlan, BreathFrame} from './Breath';
import {makeMouthTrack, applyMouth, MouthOpts, MouthParams} from './Coarticulation';
import {makeEmotionTrack, EmotionKey} from './EmotionSpace';
import {makeAUTrack, AUCue, AUPlan} from './AUFace';
import type {MouthCue} from './faceMath';
import {clamp, noise1, smoothstep} from './faceMath';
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
  /** opt-in (life engine 2026-12-25): this person's own head tempo, wind-up and overshoot, for the looks and the head cues */
  headStyle?: HeadStyle;
  /** opt-in (life engine 2026-12-25): how this person carries the head at rest (rig units; tilt in degrees) */
  headRest?: {pitch?: number; tilt?: number; turn?: number};
  /** opt-in (life engine 2026-12-25): a slow drift of the head inside these stretches (their own speech): `amp` in degrees */
  headDrift?: {seed: string | number; amp: number; windows: [number, number][]; hz?: number};
  /** opt-in (life engine 2026-12-25): the most the EYES may turn in the head (look units; `down` and `up` too). They ease into the
   *  limit; the head carries the rest of a look. A holy person's eyes stay near the middle: no side-eye. */
  eyeCap?: {side: number; down: number; up?: number};
  /** opt-in (life engine 2026-12-25): the upper lid never covers more than this share of the eye, a blink apart; `free` = the
   *  stretches of a named feeling (prayer, grief, awe) where the lids may do what the feeling asks */
  lidMax?: number; lidFree?: [number, number][];
  /** opt-in (life engine, a holy face): no crease is drawn on the forehead or between the brows, however the brow moves; and no
   *  grin: no teeth, and the smile stops at a gentle one, also when the scene types `joy` */
  noLines?: boolean;
  /** opt-in (life engine 2026-12-25): the only stretches in which the mouth may open (their own words). `[]` = never (a listener) */
  mouthOnly?: [number, number][];
  /** opt-in (life engine 2026-12-25): a raised lid is drawn as part of the eye (Person.tsx FaceX `raiseIn`) */
  raiseIn?: boolean;
};
/** ease into a limit: true to the value up to half of it, never past it */
const softCap = (v: number, lim: number): number => { const a = Math.abs(v), h = lim / 2; return a <= h ? v : Math.sign(v) * (h + h * Math.tanh((a - h) / h)); };
/** 1 inside the windows, easing over `lead` seconds before and `tail` after */
const inside = (w: [number, number][], t: number, lead: number, tail: number): number => Math.max(0, ...w.map(([a, b]) => smoothstep((t - a + lead) / lead) * (1 - smoothstep((t - b) / tail))));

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
  const G = plan.gaze ? makeGazeTrack({fps, holy, ...(plan.headStyle ? {headStyle: plan.headStyle} : {}), ...plan.gaze}) : undefined;
  const B = plan.blink ? makeBlinkTrack({fps, ...(holy ? {rateScale: 0.8} : {}), ...plan.blink,
    gazeShifts: [...(plan.blink.gazeShifts ?? []), ...(G?.shifts ?? [])]}) : undefined;
  const Br = plan.breath ? makeBreathTrack({...(holy ? {amount: 0.8} : {}), ...plan.breath}) : undefined;
  const M = plan.mouth ? makeMouthTrack(plan.mouth.cues, {fps, ...(holy ? {amount: 0.85} : {}), ...plan.mouth}) : undefined;
  const E = plan.emotion ? makeEmotionTrack(plan.emotion.keys, {holy, fps, lead: plan.emotion.lead}) : undefined;
  const discrete = plan.mouth?.mode === 'discrete';
  const A = plan.au ? makeAUTrack(plan.au.cues, {fps, holy, ...(plan.mouthOnly ? {mouthOnly: plan.mouthOnly} : {}), ...plan.au}) : undefined;

  // with `lidMax` the LOWER lid does not rise at all outside `lidFree` either: a held squint reads as sleepy or grumpy
  const lids = (max: number, t: number) => { const free = inside(plan.lidFree ?? [], t, 0.5, 0.8); return {lidMax: max + (0.8 - max) * free, lowMax: 0.7 * free}; };
  const at = (t: number): FaceLifeFrame => {
    const g = G?.at(t), b = B?.at(t), br = Br?.at(t), e = E?.at(t);
    const hm = plan.head ? headMovesAt(plan.head, t, {holy, ...(plan.headStyle ? {style: plan.headStyle} : {})}) : undefined;
    const hr = plan.headRest, hd = plan.headDrift;
    let dy = hr?.turn ?? 0, dp = hr?.pitch ?? 0, dt = hr?.tilt ?? 0;
    if (hd) {
      const w = Math.max(0, ...hd.windows.map(([a, b]) => smoothstep((t - a + 0.4) / 0.6) * (1 - smoothstep((t - b) / 0.8)))) * hd.amp, z = hd.hz ?? 0.7;
      if (w > 0) { dy += (noise1(t * z, hd.seed, 'hy') * w) / 40; dp += (noise1(t * z * 1.2, hd.seed, 'hp') * w) / 25; dt += noise1(t * z * 0.8, hd.seed, 'ht') * w * 0.8; }
    }
    const m = M && !discrete ? M.mouthAt(t) : undefined;
    const talking = !!m && m.jaw + m.press + m.round > 0.03;
    // eyes: GazeEngine in charge; an emotion's own gaze stays as a small bias (25 %), as in FacePerformance look tracks
    const aim0: [number, number] = g ? [g.eye[0] + (e ? e.gaze.x * 0.25 : 0), g.eye[1] + (e ? e.gaze.y * 0.25 : 0)] : e ? [e.gaze.x, e.gaze.y] : [0, 0];
    const cap = plan.eyeCap;
    const aim: [number, number] = cap ? [softCap(aim0[0], cap.side), aim0[1] > 0 ? softCap(aim0[1], cap.down) : softCap(aim0[1], cap.up ?? cap.side)] : aim0;
    const facePost = (f0: FaceParams): FaceParams => {
      let f: FaceParams = A ? A.faceAt(t) : e ? e.face : f0;
      if (g && !A) f = {...f, lid: [clamp(f.lid[0] + g.lidAdd, 0, 0.95), f.lid[1], f.lid[2]]};
      if (m) f = A ? applyMouth(f, m, 1, {teeth: true}) : applyMouth(f, m, 1);
      if (br && br.mouth > 0 && !talking) f = {...f, m: [f.m[0], f.m[1], f.m[2] + br.mouth * (holy ? 0.6 : 1), f.m[3]]};
      if (plan.mouthOnly) { const k = inside(plan.mouthOnly, t, 0.6, 0.35); if (k < 1 && f.m[2] > 0) f = {...f, m: [f.m[0], f.m[1], f.m[2] * k, f.m[3]]}; }
      if (plan.lidMax !== undefined || plan.raiseIn) f = {...f, x: {...(f.x ?? {}), ...(plan.raiseIn ? {raiseIn: 1} : {}), ...(plan.lidMax !== undefined ? {...lids(plan.lidMax, t)} : {})}};
      if (plan.noLines && f.x) f = {...f, x: {...f.x, foreheadH: 0, foreheadC: 0, glabella: 0, teeth: 0, cornerL: Math.min(f.x.cornerL ?? 0, 1), cornerR: Math.min(f.x.cornerR ?? 0, 1), cheekL: Math.min(f.x.cheekL ?? 0, 0.25), cheekR: Math.min(f.x.cheekR ?? 0, 0.25)}, m: [f.m[0], Math.min(f.m[1], 9.5), f.m[2], f.m[3]]};
      return f;
    };
    return {
      aim, turn: (g?.head.yaw ?? 0) + (hm?.turn ?? 0) + dy, pitch: (g?.head.pitch ?? 0) + (e?.head.pitch ?? 0) + (A ? A.headAt(t).pitch : 0) + (hm?.pitch ?? 0) + dp,
      tilt: ((e?.head.tilt ?? 0) + (hm?.tilt ?? 0) + dt) * facing,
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
