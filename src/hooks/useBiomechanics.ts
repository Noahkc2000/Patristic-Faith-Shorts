/* =====================================================================================================================
   useBiomechanics — the BIOMECHANICAL ACTING standard in code (owner, 2026-12-09; rules in
   .claude/skills/biomechanical-acting/SKILL.md). Three deterministic "hooks" for every character on both channels:

     useStaggeredChain  — successive breaking of joints: shoulder → elbow → wrist → cloth, 2 frames apart, each on its own
                          spring (140/15 · 120/13 · 100/11 · 80/9), with a 10–15 % anticipation pull and a natural 5–8 % overshoot.
     useFacialPhysics   — FACS timing: brows reach their peak in 4 frames and relax over 15, inner-brow asymmetry for
                          skepticism / grief / questioning, brow → eyelid coupling, blinks that shut in 2 frames and open in 5,
                          a blink at frame 2 of every quick head turn, saccadic eye snaps with a 0.5 px overshoot and 25–60
                          frame holds, a jaw that pivots 0–14° from the TMJ with the voice (1 frame behind), ±1.5° head nods,
                          and the face changing 4–8 frames BEFORE a line.
     useBodyBalance     — pelvis first: contrapposto (pelvis 3°, shoulders −3°, weight shift every 120–180 frames over 6
                          frames), spine counter-tilt, ±1.5 % breathing, anticipation/overshoot of an action, 24-frame walk and
                          16-frame run cycles, sit/kneel descent with a forward hinge, flinch, and a gravity fall with a 3-frame
                          impact squash.

   WHY "frame" IS AN ARGUMENT: each function is a pure function of the frame number (Remotion spring(), interpolate(),
   seeded random() and @remotion/noise noise2D() only — never Math.random()), so the same frame always renders the same
   pose, on any machine, in any order. They hold no React state, so they are safe to call inside loops and helpers.
   (useVoiceRms at the bottom is the one real React hook: it loads the voiceover with useAudioData.)

   UNITS: angles in degrees; distances in RIG units of the 2D <Person> (1 rig unit ≈ scale × headScale screen px for faces,
   ≈ scale px for the body) unless a name ends in Px. Convert with the `pxPerUnit` option.

   USED BY: <CharacterRig> (src/engine/CharacterRig.tsx) — pass `emotion` and/or a biomechanical `pose`
   ("contraposto" | "walk" | "kneel" | "gesturePoint" | "flinch") and all of this runs automatically.
   ===================================================================================================================== */
import {spring, interpolate, Easing, random} from 'remotion';
import {noise2D} from '@remotion/noise';
import {useAudioData} from '@remotion/media-utils';
import type {AudioData} from '@remotion/media-utils';
import type {FaceParams} from '../characters/Person';
import {stateFor} from '../engine/FacialActingController';

/* --------------------------------------------- shared helpers --------------------------------------------- */
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const easeOutCubic = Easing.bezier(0.33, 1, 0.68, 1);
const easeInOutSine = Easing.bezier(0.37, 0, 0.63, 1);
const easeInQuad = Easing.bezier(0.11, 0, 0.5, 0);

export type BioSpring = {stiffness: number; damping: number; mass?: number};

/** The kinetic chain springs from the standard (§2). Cloth is softer so it keeps moving 4–6 frames after the wrist settles. */
export const CHAIN_SPRINGS = {
  torso: {stiffness: 180, damping: 18} as BioSpring,
  shoulder: {stiffness: 140, damping: 15} as BioSpring,   // upper arm
  elbow: {stiffness: 120, damping: 13} as BioSpring,      // forearm
  wrist: {stiffness: 100, damping: 11} as BioSpring,      // wrist + fingers
  cloth: {stiffness: 80, damping: 9} as BioSpring,        // sleeve, robe hem, hair, beard
};

/** Vertical arc for any limb travelling between two poses (§2 "Curved Motion Arcs"). */
export const arcOffset = (progress: number, arcHeight: number) => Math.sin(clamp(progress) * Math.PI) * arcHeight;

/**
 * One joint's progress 0 → 1 for an action that STARTS at `start` (frame): a short pull the opposite way before it
 * (anticipation: `antic` of the move over `anticFrames`), then a spring from −antic to 1 that overshoots and settles.
 */
export function jointProgress(frame: number, fps: number, start: number, cfg: BioSpring, antic = 0.12, anticFrames = 4): number {
  if (frame < start - anticFrames) return 0;
  if (frame < start) return -antic * easeInOutSine(clamp((frame - (start - anticFrames)) / anticFrames));
  const s = spring({frame: frame - start, fps, config: {mass: cfg.mass ?? 1, stiffness: cfg.stiffness, damping: cfg.damping}});
  return -antic + (1 + antic) * s;
}

/* ===================================================================================================================
   1. useStaggeredChain — successive breaking of joints
   =================================================================================================================== */
export type ChainConfig = {
  /** frames between joints (default 2) */
  stagger?: number;
  /** extra delay before the shoulder starts (default 0; CharacterRig passes 2 so the TORSO leads the arm) */
  offset?: number;
  /** anticipation pull, fraction of the move (default 0.12 = 12 %; standard 10–15 %) */
  anticipation?: number;
  /** anticipation length in frames (default 4; standard 3–5) */
  anticipationFrames?: number;
  /** replace any of the four springs */
  springs?: Partial<Record<'shoulder' | 'elbow' | 'wrist' | 'cloth', BioSpring>>;
  /** reverence guard (Christ, the Theotokos, saints, angels): half the anticipation, 30 % more damping (dignified, never jerky) */
  holy?: boolean;
};

/**
 * Staggered progress values [shoulder, elbow, wrist, cloth] for one action triggered at `triggerFrame`.
 * Each starts 2 frames after the one before it and runs on its own spring, so no two joints move on the same frame.
 * Values go a little below 0 (anticipation) and a little above 1 (overshoot) — use them as interpolation amounts.
 */
export function useStaggeredChain(frame: number, fps: number, triggerFrame: number, config: ChainConfig = {}): [number, number, number, number] {
  const st = config.stagger ?? 2, off = config.offset ?? 0;
  const holy = !!config.holy;
  const a = (config.anticipation ?? 0.12) * (holy ? 0.5 : 1);
  const N = config.anticipationFrames ?? 4;
  const sp = (k: 'shoulder' | 'elbow' | 'wrist' | 'cloth'): BioSpring => {
    const c = config.springs?.[k] ?? CHAIN_SPRINGS[k];
    return holy ? {...c, damping: c.damping * 1.3} : c;
  };
  return [
    jointProgress(frame, fps, triggerFrame + off, sp('shoulder'), a, N),
    jointProgress(frame, fps, triggerFrame + off + st, sp('elbow'), a, N),
    jointProgress(frame, fps, triggerFrame + off + st * 2, sp('wrist'), a * 0.6, N),
    jointProgress(frame, fps, triggerFrame + off + st * 3, sp('cloth'), a * 0.4, N),
  ];
}

/**
 * A hand travelling from `from` to `to` (rig units) on the staggered chain: x follows the upper arm (earlier), y follows
 * the forearm (later) and an arc lifts the path, so the hand moves on a curve, never a straight diagonal.
 * `torso` = the torso's own lead (frame 0 of the chain) — rotate the body toward the gesture with it.
 */
export function useGestureArc(frame: number, fps: number, triggerFrame: number, from: [number, number], to: [number, number],
  o: ChainConfig & {arcHeight?: number} = {}) {
  const torso = jointProgress(frame, fps, triggerFrame, o.holy ? {...CHAIN_SPRINGS.torso, damping: 23} : CHAIN_SPRINGS.torso, (o.anticipation ?? 0.12) * (o.holy ? 0.5 : 1), o.anticipationFrames ?? 4);
  const [sh, el, wr, cl] = useStaggeredChain(frame, fps, triggerFrame, {offset: 2, ...o});
  const arc = o.arcHeight ?? 34;
  const hand: [number, number] = [lerp(from[0], to[0], sh), lerp(from[1], to[1], el) - arcOffset(el, arc)];
  return {hand, torso, shoulder: sh, elbow: el, wrist: wr, cloth: cl};
}

/* ===================================================================================================================
   2. useFacialPhysics — FACS timing for brows, lids, eyes, jaw
   =================================================================================================================== */
/** The five high-level emotions of the standard; any FacialActingController emotion or rig Expression name also works. */
export type BioEmotion = 'neutral' | 'skeptical' | 'grief' | 'awe' | 'resolve' | 'shock';
export const BIO_EMOTION_MAP: Record<BioEmotion, string> = {
  neutral: 'neutral', skeptical: 'skepticism', grief: 'grief', awe: 'awe', resolve: 'conviction', shock: 'shock',
};
export const toActingEmotion = (e: string) => (BIO_EMOTION_MAP as Record<string, string>)[e] ?? e;
/** emotions that get the inner-brow asymmetry (§1 Asymmetry Rule) */
const ASYM = new Set(['skepticism', 'grief', 'sad', 'sorrow', 'confusion', 'confused', 'curious', 'thinking', 'anguish', 'concern', 'worried', 'ashamed']);
const SLOW = new Set(['grief', 'sad', 'sorrow', 'exhaustion', 'humility', 'prayerful', 'ashamed', 'anguish', 'repose']);

/** emotion = one name, or keys [[frame, name], …] (frames are when the WORD lands; the face leads it by `lead` frames) */
export type EmotionKeys = string | [number, string][];

export type FacialOptions = {
  seed?: number;
  /** reverence guard: inner brows only ever RISE from the asymmetry, never drop */
  holy?: boolean;
  /** frames the face changes BEFORE the keyed word (default 6; standard 4–8) */
  lead?: number;
  /** frames at which a quick head turn (> 20°) starts → a blink at its frame 2 */
  turns?: number[];
  /** frames at which this character's own lines start → lips press + brows knit 4–8 frames before */
  lines?: number[];
  /** screen px per rig unit of the face (≈ scale × headScale; default 0.67) */
  pxPerUnit?: number;
  /** rig pupil travel per look unit (storybook eyes ≈ 9.5 rig units) */
  pupilTravel?: number;
  /** saccade amplitude in look units (default [0.22, 0.12]) */
  dartAmp?: [number, number];
  /** voice amplitude → jaw gain (default 2.2: an RMS of ~0.45 opens the jaw fully) */
  gain?: number;
};

export type FacialFrame = {
  emotion: string;
  /** brow offsets for custom drawings: dy in px (+ = down), tilt in degrees (+ = inner end down) */
  brows: {l: {inner: number; outer: number; dyPx: number; tilt: number}; r: {inner: number; outer: number; dyPx: number; tilt: number}};
  /** upper-lid openness multiplier: 1 = normal, 0.8 = dropped 20 % (furrow), 1.15 = wide (lift) */
  lidOpen: number;
  /** 0 = open … 1 = shut (2-frame close, 5-frame open) */
  blink: number;
  /** eye saccade in rig look units and in px */
  saccade: [number, number];
  saccadePx: [number, number];
  /** jaw rotation (deg, 0–14), backward slide (px, 0–2), vertical head nod (deg, ±1.5) */
  jawDeg: number;
  jawBackPx: number;
  headNod: number;
  /** 0..1 lips pressed before a line */
  press: number;
  /** map everything onto the 2D rig's FaceParams (brows timed + asymmetric, lids coupled, jaw open, lips pressed) */
  apply: (face: FaceParams) => FaceParams;
};

const keyList = (e: EmotionKeys): [number, string][] => (typeof e === 'string' ? [[-1e9, e]] : e.length ? [...e].sort((a, b) => a[0] - b[0]) : [[-1e9, 'neutral']]);

/** brow vector of an emotion: [innerL, outerL, innerR, outerR] in rig units (+ = down), reverence guard included */
const browsOf = (emo: string, holy: boolean) => {
  const f = stateFor(toActingEmotion(emo) as never, 1, holy).face;
  return [f.bl[0], f.bl[1], f.br[0], f.br[1]];
};
const tensionOf = (v: number[]) => Math.abs(v[0]) + Math.abs(v[1]) + Math.abs(v[2]) + Math.abs(v[3]);

/**
 * Value of a keyed track where each change TENSES in `attack` frames (ease-out) and RELAXES in `release` frames
 * (ease-in-out) — muscles fire fast and let go slowly (§1: 3–5 frames to peak, 12–18 to relax).
 */
function facsTrack(frame: number, keys: [number, number[]][], attack = 4, release = 15): number[] {
  let v = keys[0][1].slice();
  for (let i = 1; i < keys.length; i++) {
    const s = keys[i][0];
    if (frame < s) break;
    const from = v, to = keys[i][1];
    const dur = tensionOf(to) >= tensionOf(from) ? attack : release;
    const u = clamp((frame - s) / dur);
    const k = dur === attack ? easeOutCubic(u) : easeInOutSine(u);
    const next = keys[i + 1]?.[0];
    v = from.map((x, j) => lerp(x, to[j], k));
    if (next !== undefined && frame >= next) {
      // evaluate where this segment had got to when the next key started (so the next change starts from there)
      const u2 = clamp((next - s) / dur);
      const k2 = dur === attack ? easeOutCubic(u2) : easeInOutSine(u2);
      v = from.map((x, j) => lerp(x, to[j], k2));
    }
  }
  return v;
}

/** blink curve: shut in `close` frames (ease-in), 1 frame held, open in `open` frames (ease-out) */
const blinkCurve = (f: number, close = 2, open = 5) => {
  if (f < 0) return 0;
  if (f < close) return easeInQuad((f + 1) / close);
  if (f < close + 1) return 1;
  if (f < close + 1 + open) return 1 - easeOutCubic((f - close - 1 + 1) / open);
  return 0;
};

/** seeded blink schedule: every 90–150 frames (3–5 s), sometimes a double blink */
function scheduledBlink(frame: number, seed: number, slow: boolean) {
  let start = Math.floor(random(`bb${seed}`) * 60) - 40, n = 0, out = 0;
  while (start <= frame && n < 400) {
    const close = slow ? 3 : 2, open = slow ? 6 : 5;
    out = Math.max(out, blinkCurve(frame - start, close, open));
    if (random(`bd${seed}:${n}`) < 0.18) out = Math.max(out, blinkCurve(frame - start - 9, close, open));
    start += 90 + Math.floor(random(`bi${seed}:${n}`) * 61);
    n++;
  }
  return out;
}

/** saccades: snap to a new target in 2 frames with a 0.5 px overshoot, then hold 25–60 frames */
function saccadeAt(frame: number, seed: number, amp: [number, number], overshootLook: number): [number, number] {
  let start = -Math.floor(random(`ss${seed}`) * 40), n = 0;
  let prev: [number, number] = [0, 0], cur: [number, number] = [0, 0];
  for (;;) {
    const len = 25 + Math.floor(random(`sl${seed}:${n}`) * 36);
    if (start + len > frame || n > 600) break;
    start += len; n++;
    prev = cur;
    // a saccade is a clear jump: the new target lands on the other side most of the time, never right next to the old one
    const sideX = prev[0] === 0 ? (random(`sd${seed}:${n}`) < 0.5 ? -1 : 1) : (random(`sd${seed}:${n}`) < 0.7 ? -Math.sign(prev[0]) : Math.sign(prev[0]));
    cur = [sideX * (0.35 + 0.65 * random(`sx${seed}:${n}`)) * amp[0], (random(`sy${seed}:${n}`) - 0.5) * 2 * amp[1]];
    if (Math.hypot(cur[0] - prev[0], cur[1] - prev[1]) < 0.3 * amp[0]) cur = [-cur[0], cur[1]];
  }
  const f = frame - start;
  const jump = Math.hypot(cur[0] - prev[0], cur[1] - prev[1]) || 1;
  const ov = Math.min(0.15, overshootLook / jump);                      // 0.5 px past the target, as a fraction of the jump
  const k = n === 0 ? 1 : f <= 0 ? 0 : f === 1 ? 0.62 : f === 2 ? 1 + ov : f === 3 ? 1 + ov * 0.35 : 1;
  return [lerp(prev[0], cur[0], k), lerp(prev[1], cur[1], k)];
}

/**
 * The face at `frame`. `emotion` = one name or [[frame, name], …]; `isSpeaking` = this character's OWN words are playing;
 * `audioAmplitude` = voice RMS 0..1 — pass a function (frame → RMS) so the jaw can read it 1 frame late, as real jaws do.
 */
export function useFacialPhysics(frame: number, fps: number, emotion: EmotionKeys, isSpeaking = false,
  audioAmplitude: number | ((frame: number) => number) = 0, o: FacialOptions = {}): FacialFrame {
  const seed = o.seed ?? 0, holy = !!o.holy, lead = o.lead ?? 6, ppu = o.pxPerUnit ?? 0.67;
  const keys = keyList(emotion);
  const active = keys.reduce((acc, k) => (k[0] - lead <= frame ? k[1] : acc), keys[0][1]);
  const actEmo = toActingEmotion(active);

  // --- brows: FACS attack/release on the emotion's own (on-model, reverence-guarded) brow values ---
  const tracks = keys.map(([f, e], i) => [i === 0 ? -1e9 : f - lead, browsOf(e, holy)] as [number, number[]]);
  const [iL0, oL0, iR0, oR0] = facsTrack(frame, tracks);
  // asymmetry: one inner brow 1.5–3 px higher/lower than the other and 2–4° more tilted, seeded per character, with a
  // slow living wobble (noise2D) so it is never a frozen mask. Faded in with the same attack as the brows.
  const passed = keys.filter((k) => k[0] - lead <= frame);
  const lastKey = passed[passed.length - 1] ?? keys[0];
  const prevKey = passed.length > 1 ? passed[passed.length - 2] : undefined;
  const asymNow = ASYM.has(toActingEmotion(lastKey[1])), asymPrev = prevKey ? ASYM.has(toActingEmotion(prevKey[1])) : asymNow;
  const sinceKey = lastKey[0] > -1e8 ? frame - (lastKey[0] - lead) : 999;
  // the asymmetry fades in with the brow attack (4 f) and out with the release (15 f) — only when it actually changes
  const A = asymNow ? (asymPrev ? 1 : easeOutCubic(clamp(sinceKey / 4))) : (asymPrev ? 1 - easeInOutSine(clamp(sinceKey / 15)) : 0);
  const dyPx = (1.5 + random(`ad${seed}`) * 1.5) * (random(`as${seed}`) < 0.5 ? -1 : 1) + noise2D(`aw${seed}`, frame / 90, 0) * 0.35;
  const tiltDeg = 2 + random(`at${seed}`) * 2;
  const dyU = (dyPx / ppu) * A, tU = tiltDeg * 0.7 * A;                // 1° of tilt ≈ 0.7 rig units across the brow's inner half
  let iL = iL0 + dyU / 2 + tU / 2, oL = oL0 - tU / 2;
  let iR = iR0 - dyU / 2 - tU / 2, oR = oR0 + tU / 2;
  if (holy) {                                                           // reverence: the asymmetry may only RAISE an inner brow
    iL = Math.min(iL, iL0); iR = Math.min(iR, iR0);
  }

  // --- pre-dialogue micro-expression: lips press + brows knit 4–8 frames before each line ---
  let press = 0;
  for (const ls of o.lines ?? []) {
    const f = frame - (ls - 8);
    if (f >= 0 && f < 10) press = Math.max(press, f < 4 ? easeOutCubic(f / 4) : 1 - easeInOutSine((f - 4) / 6));
  }
  const knit = press * (holy ? 1.2 : 2.2);
  iL += knit; iR += knit;

  // --- brow → eyelid coupling (whole-brow lift = wider eyes; whole-brow furrow = heavier lids) ---
  const mean = (iL + oL + iR + oR) / 4;
  const furrow = clamp(mean / 12), lift = clamp(-mean / 12);
  const lidOpen = 1 - 0.18 * furrow + 0.13 * lift;

  // --- blinks: scheduled + blink-on-turn (frame 2 of a quick turn) ---
  const slow = SLOW.has(actEmo);
  let blink = scheduledBlink(frame, seed, slow);
  for (const tf of o.turns ?? []) blink = Math.max(blink, blinkCurve(frame - (tf + 1), 2, 5));   // shut at the turn's frame 2

  // --- saccades ---
  const pt = o.pupilTravel ?? 9.5;
  const sac = saccadeAt(frame, seed, o.dartAmp ?? [0.22, 0.12], 0.5 / (ppu * pt));

  // --- jaw + head nod from the voice, 1 frame behind the audio ---
  const amp = (f: number) => clamp(typeof audioAmplitude === 'function' ? audioAmplitude(f) : audioAmplitude);
  const g = o.gain ?? 2.2;
  const a1 = isSpeaking ? clamp(amp(frame - 1) * g) : 0;
  const a2 = isSpeaking ? clamp(amp(frame - 2) * g) : 0;
  const a4 = isSpeaking ? clamp(amp(frame - 4) * g) : 0;
  const jawDeg = 14 * (a1 * 0.75 + a2 * 0.25);
  const headNod = clamp((a1 - a4) * 3, -1, 1) * 1.5;                    // down on a voice transient, back up as it fades

  const brows = {
    l: {inner: iL, outer: oL, dyPx: (iL - iL0) * ppu, tilt: (iL - oL - (iL0 - oL0)) / 0.7},
    r: {inner: iR, outer: oR, dyPx: (iR - iR0) * ppu, tilt: (iR - oR - (iR0 - oR0)) / 0.7},
  };

  const apply = (face: FaceParams): FaceParams => {
    const lid0 = face.lid[0];
    // lid[0] is CLOSURE (0 open … 1 shut): an openness multiplier on the open part of the eye
    const lid = clamp(1 - (1 - lid0) * lidOpen, 0, 0.95);
    const open = jawDeg > 0.2 ? Math.max(face.m[2] * (1 - press), jawDeg * 1.1) : face.m[2] * (1 - press);
    return {
      ...face,
      bl: [iL, oL, face.bl[2]],
      br: [iR, oR, face.br[2]],
      lid: [lid, face.lid[1], face.lid[2]],
      m: [face.m[0] - press * 2 - jawDeg * 0.2, face.m[1] - press * 1.5, open, face.m[3]],
    };
  };

  return {
    emotion: active, brows, lidOpen, blink, saccade: sac, saccadePx: [sac[0] * pt * ppu, sac[1] * pt * ppu],
    jawDeg, jawBackPx: 2 * (jawDeg / 14), headNod, press, apply,
  };
}

/* ===================================================================================================================
   3. useBodyBalance — pelvis-first balance, breathing, cycles, descents, flinch, fall
   =================================================================================================================== */
export type Stance = 'contraposto' | 'walk' | 'run' | 'kneel' | 'sit' | 'flinch' | 'fall' | 'gesturePoint';

export type BalanceOptions = {
  seed?: number;
  /** reverence guard: no flinch, no stumble, no impact squash; softer weight shifts */
  holy?: boolean;
  /** frame the stance began (walk/run cycle start, kneel/sit descent start). Default = actionTrigger ?? 0 */
  stanceStart?: number;
  /** supporting leg for the action's pre-shift: −1 = screen-left foot, +1 = screen-right foot (default +1) */
  supportLeg?: -1 | 1;
  /** fall height in rig units (default 236 = hips to the ground) */
  fallHeight?: number;
  /** stage 3 (2026-12-25, opt-in): frames a kneel or a sit-down takes. Default 12, as before. An old body needs more:
   *  `kneelFramesFor(age)` in src/engine/physics/TrueMotion.ts */
  stanceFrames?: number;
};

export type BalanceFrame = {
  /** −1 / +1: which foot carries the weight */
  weightLeg: number;
  /** hip shift toward the weight leg (rig units), pelvis tilt, shoulder counter-tilt, spine counter-balance (degrees) */
  hipX: number; pelvisDeg: number; shoulderDeg: number; spineDeg: number;
  /** breathing: −1..1 and the chest scale (1 ± 0.015) */
  breath: number; chestScale: number;
  /** whole-body vertical offset (rig units, + = down: walk bob, descent, fall) and forward hinge (degrees) */
  bodyDy: number; hinge: number;
  /** 0..1 how far down a kneel/sit descent is */
  descent: number;
  /** the action envelope: −anticipation … 1 + overshoot → 1 (0 before the action's anticipation starts) */
  action: number; anticipation: number; overshoot: number;
  /** walk/run: cycle phase 0..1, arm swing (−1..1, + = screen-right arm forward), both feet off the ground */
  phase: number; armSwing: number; airborne: boolean; lean: number; elbowDeg: number;
  /** flinch: shoulders up (rig units), chin tuck, elbows in, eyes shut (0..1) */
  shoulderLift: number; chinTuck: number; elbowsIn: number; eyesShut: number;
  /** fall: arms windmill angle (deg), impact squash about the feet, the impact frame (for a camera micro-shake) */
  windmill: number; squash: {sx: number; sy: number}; impactFrame?: number;
};

/** seeded contrapposto weight schedule: the weight changes legs every 120–180 frames; the hips travel over 6 frames */
function weightSchedule(frame: number, seed: number) {
  let t = -Math.floor(random(`ws${seed}`) * 120), leg = random(`wl${seed}`) < 0.5 ? -1 : 1, n = 0;
  let prevLeg = leg;
  for (;;) {
    const len = 120 + Math.floor(random(`wn${seed}:${n}`) * 61);
    if (t + len > frame || n > 400) break;
    t += len; n++;
    prevLeg = leg; leg = -leg;
  }
  const u = n === 0 ? 1 : clamp((frame - t) / 6);
  return lerp(prevLeg, leg, easeInOutSine(u));                         // −1 … 1, smooth only during the 6-frame shift
}

/**
 * Body balance at `frame` for a stance. `actionTrigger` (frame) = when the action starts (a gesture, a step, a flinch, a
 * fall); the hips pre-shift toward the supporting leg over the 6 frames before it.
 */
export function useBodyBalance(frame: number, fps: number, stance: Stance = 'contraposto', actionTrigger?: number, o: BalanceOptions = {}): BalanceFrame {
  const seed = o.seed ?? 0, holy = !!o.holy;
  const t = frame / fps;
  const st0 = o.stanceStart ?? actionTrigger ?? 0;
  const s = holy && (stance === 'flinch' || stance === 'fall') ? 'contraposto' : stance;

  // breathing ±1.5 %, 3.4–3.8 s, the period drifting a little with noise so it never looks like a metronome
  const breathPh = 2 * Math.PI * (t / 3.6) + noise2D(`br${seed}`, t * 0.15, 0) * 0.6 + seed;
  const breath = Math.sin(breathPh);
  const chestScale = 1 + 0.015 * breath;

  // contrapposto weight + the action's pre-shift onto the supporting leg (5–7 frames before the trigger)
  let w = weightSchedule(frame, seed);
  if (actionTrigger !== undefined) {
    const pre = clamp((frame - (actionTrigger - 6)) / 6);
    w = lerp(w, o.supportLeg ?? 1, easeInOutSine(pre));
  }
  const amp = holy ? 0.6 : 1;
  const sway = noise2D(`sw${seed}`, t * 0.4, 1) * 0.5;
  let hipX = w * 9 * amp + sway, pelvisDeg = w * 3 * amp;
  let shoulderDeg = -pelvisDeg, spineDeg = -w * 3 * amp;               // hips one way, upper torso 2–4° the other

  // action envelope (anticipation 12 % over 4 frames → spring 140/15 overshoot ≈ 7 % → settle)
  const action = actionTrigger === undefined ? 1 : jointProgress(frame, fps, actionTrigger, CHAIN_SPRINGS.shoulder, holy ? 0.06 : 0.12, 4);
  const anticipation = Math.min(0, action), overshoot = Math.max(0, action - 1);

  let bodyDy = 0, hinge = 0, descent = 0, phase = 0, armSwing = 0, airborne = false, lean = 0, elbowDeg = 15;
  let shoulderLift = 0, chinTuck = 0, elbowsIn = 0, eyesShut = 0, windmill = 0, squash = {sx: 1, sy: 1};
  let impactFrame: number | undefined;

  if (s === 'walk') {
    // 24 frames per 2-step cycle: Contact 0 · Down 3 · Passing 6 · Up 9 · Contact 12 · Down 15 · Passing 18 · Up 21
    phase = ((((frame - st0) / 24) % 1) + 1) % 1;
    bodyDy = interpolate(phase, [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1], [0, 5, 0, -4, 0, 5, 0, -4, 0]);
    armSwing = Math.cos(2 * Math.PI * phase);                           // left leg forward at 0 → right arm forward
    hipX = Math.sin(2 * Math.PI * phase) * 3; pelvisDeg = Math.sin(2 * Math.PI * phase) * 2.5; shoulderDeg = -pelvisDeg * 1.4;
    spineDeg = 0; lean = 3; elbowDeg = 20;
  } else if (s === 'run') {
    // 16 frames per cycle; each 8-frame step = 5–6 frames of stance + 2–3 frames airborne
    phase = ((((frame - st0) / 16) % 1) + 1) % 1;
    const stepPh = (phase * 2) % 1;
    airborne = stepPh > 0.69;
    bodyDy = airborne ? -6 - Math.sin(((stepPh - 0.69) / 0.31) * Math.PI) * 6 : Math.sin((stepPh / 0.69) * Math.PI) * 6;
    armSwing = Math.cos(2 * Math.PI * phase);
    lean = 15; elbowDeg = 75; spineDeg = 0;
  } else if (s === 'kneel' || s === 'sit') {
    // hips compress over 12 frames (10–14); the torso hinges forward 15–20° during the descent, then straightens
    const u = clamp((frame - st0) / (o.stanceFrames ?? 12));
    descent = easeInOutSine(u);
    hinge = 18 * Math.sin(Math.PI * u);
    if (o.stanceFrames !== undefined && s === 'kneel') {
      // a kneel with its own time (stage 3) goes down as a person does, in TWO moves and never at one even speed: down onto
      // the first knee (the legs brake, so it slows before the knee meets the ground), a short catch with the weight on that
      // knee, then the second knee. No bounce at the bottom. The trunk leans in as the first knee goes down (from rest: no
      // jump on the first frame), STAYS leaning through the catch, and straightens only while the second knee goes down,
      // always more slowly than the body sinks: so the head never comes up on the way down (measured on the probe).
      const sm5 = (x: number) => { const q = clamp(x); return q * q * q * (q * (q * 6 - 15) + 10); };
      descent = 0.55 * sm5(u / 0.55) + 0.45 * sm5((u - 0.63) / 0.37);
      hinge = 12 * (sm5(u / 0.45) - sm5((u - 0.63) / 0.37));
    }
    bodyDy = (s === 'kneel' ? 104 : 130) * descent;
    hipX *= 1 - descent; pelvisDeg *= 1 - descent; shoulderDeg *= 1 - descent; spineDeg *= 1 - descent;
  } else if (s === 'flinch' && actionTrigger !== undefined) {
    // 4 frames: shoulders snap up 8 px, chin tucks, elbows pull in, eyes shut; hold 10 frames; release over 12
    const f = frame - actionTrigger;
    const env = f < 0 ? 0 : f < 4 ? easeOutCubic(f / 4) : f < 14 ? 1 : 1 - easeInOutSine(clamp((f - 14) / 12));
    shoulderLift = 8 * env; chinTuck = env; elbowsIn = env; eyesShut = f >= 0 && f < 20 ? Math.min(1, env * 1.4) : env;
    squash = {sx: 1 + 0.015 * env, sy: 1 - 0.03 * env};
  } else if (s === 'fall' && actionTrigger !== undefined) {
    // hips drop first under gravity (½·g·f²), arms windmill up, a 3-frame squash on impact (+ camera micro-shake)
    const H = o.fallHeight ?? 236, gPerFrame2 = 2.4;
    const f = frame - actionTrigger;
    const tImpact = Math.sqrt((2 * H) / gPerFrame2);
    impactFrame = actionTrigger + Math.ceil(tImpact);
    if (f >= 0) {
      bodyDy = Math.min(H, 0.5 * gPerFrame2 * f * f);
      windmill = f < tImpact ? Math.sin(f * 0.9) * 70 + 40 : 40 * Math.exp(-(f - tImpact) / 6);
      const fi = frame - impactFrame;
      if (fi >= 0 && fi < 3) squash = {sx: 1 + 0.1 * (1 - fi / 3), sy: 1 - 0.14 * (1 - fi / 3)};   // 3-frame squash
      else if (fi >= 3) {                                                // then a small damped rebound to rest
        const k = spring({frame: fi - 3, fps, config: {stiffness: 200, damping: 14}});
        squash = {sx: 1, sy: 1 + 0.025 * Math.sin(k * Math.PI) * (1 - k)};
      }
    }
  }

  return {
    weightLeg: Math.sign(w) || 1, hipX, pelvisDeg, shoulderDeg, spineDeg, breath, chestScale, bodyDy, hinge, descent,
    action, anticipation, overshoot, phase, armSwing, airborne, lean, elbowDeg,
    shoulderLift, chinTuck, elbowsIn, eyesShut, windmill, squash, impactFrame,
  };
}

/* ===================================================================================================================
   Voice RMS (the one real React hook): useAudioData + an RMS window, deterministic per frame.
   =================================================================================================================== */
/** RMS (0..~0.7) of the voiceover around a frame: a 1-frame window of the first channel. */
export function rmsAt(audio: AudioData | null, frame: number, fps: number): number {
  if (!audio || frame < 0) return 0;
  const ch = audio.channelWaveforms[0];
  const sr = audio.sampleRate;
  const a = Math.floor((frame / fps) * sr), b = Math.min(ch.length, Math.floor(((frame + 1) / fps) * sr));
  if (b <= a) return 0;
  let s = 0;
  for (let i = a; i < b; i += 4) s += ch[i] * ch[i];
  return Math.sqrt(s / Math.ceil((b - a) / 4));
}

/** Returns a function frame → voice RMS for `src` (staticFile path). Use it as useFacialPhysics' audioAmplitude. */
export function useVoiceRms(src: string, fps: number): (frame: number) => number {
  const audio = useAudioData(src);
  return (frame: number) => rmsAt(audio, frame, fps);
}
