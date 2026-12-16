/* =====================================================================================================================
   FacePerformance — the PERFORMANCE LAYER for faces (owner 2026-12-16: "custom or complex facial expression and movements",
   like a channel with several hundred thousand subscribers). Skill: .claude/skills/face-acting/ · owner summary:
   docs/research/FACE_ACTING.md · QA sheet: composition `FaceActingSheet` (src/engine/FaceActingSheet.tsx).

   WHAT IT ADDS ON TOP OF FacialActingController (which stays exactly as it was):
   • 55 NUANCED EXPRESSIONS (guardedHope, dawningRealization, suppressedGrief, betrayed, tempted, reluctantAgreement,
     holyZeal …), each a FACS recipe: brows + lids + the NEW rig extras (one-sided mouth corners, lip press, chin raiser,
     cheek raise, squint per eye, brow knit, wet eyes — FaceParams.x in src/characters/Person.tsx) + head/gaze/body companions
     + its own TEMPO and ANTICIPATION + idle behaviour (thinking eyes drift, listeners nod, a grieving chin trembles).
   • OVERLAPPING TIMING inside the face: the EYES move first (−3 f), then brows (−1), lids, mouth (+2), head (+3), body (+6).
     Tension rises fast (attack 3–26 f by tempo, small overshoot) and lets go slowly (release 14 f, never snapped).
   • ANTICIPATION by type: blink (a thought changes) · inhale (before resolve / speech / relief) · dip (brows dip before they
     lift) · squash (shock) · freeze (the held beat before a realisation: eyes and breath stop).
   • MICRO-EXPRESSION FLASHES: [t, 'flash:contempt', 0.6] → 6 frames (0.2 s) of another feeling leaking through.
   • BEATS: blink, doubleBlink, swallow, gulp, sigh, nod, nods, shake, browFlash, thinkBeat, doubleTake, lipPress, wince, startle.
   • LOOK-AT: look={[[t, [x, y]], …]} — the eyes jump in 3 frames, the head follows on a spring 3 frames later, a blink rides
     every big eye jump.
   • REVERENCE GUARD (holy): every preset names what a holy figure does instead; then guardHoly() clamps the final face —
     inner brows never below level (except holyZeal, the owner-approved Temple anger), no smirk (corners kept even), no
     teeth/laugh, no fear stretch, no sneer folds, gentle cheeks only. Christ's own `face.smile` still scales every lift.

   USE (with ActingPerson or CharacterRig — the `performance` prop takes over from `acting`):
     <CharacterRig look={PETER} t={t} … performance={[[-1, 'listening'], [T.word, 'dawningRealization'], [T.word + 1.4, 'swallow']]} />
     <CharacterRig look={CHRIST} holy … performance={{cues: [[-1, 'holyAuthority'], [T.zeal, 'holyZeal']], look: [[T.turn, [0.5, 0]]]}} />
     Sequences: performance={[...SEQ.doubtfulThenConvinced(T.claim), …]}
   ===================================================================================================================== */
import {FACE_PRESETS, FaceParams, FaceX, Expression, HEAD_Y} from '../characters/Person';
import type {ActingState, ActingFrame, Emotion} from './FacialActingController';
import {stateFor} from './FacialActingController';
import {noise1, rnd} from '../fx/noise';

/* ------------------------------------------------ building blocks ------------------------------------------------ */
type Tempo = 'snap' | 'quick' | 'normal' | 'slow' | 'verySlow';
/** attack frames to the new face, overshoot fraction, settle frames (research: surprise tolerates fast onsets, sadness reads
 *  best slow — Recio et al. 2013; felt smiles have longer onsets than posed ones — Krumhuber & Kappas 2005) */
export const TEMPO: Record<Tempo, {attack: number; ov: number; settle: number}> = {
  snap: {attack: 3, ov: 0.12, settle: 6}, quick: {attack: 5, ov: 0.07, settle: 7}, normal: {attack: 8, ov: 0.04, settle: 8},
  slow: {attack: 16, ov: 0, settle: 0}, verySlow: {attack: 26, ov: 0, settle: 0},
};
export const RELEASE_FRAMES = 14;
type Antic = 'none' | 'blink' | 'inhale' | 'dip' | 'squash' | 'freeze';
type Idle = {think?: number; nods?: number; flashes?: number; chinTremble?: number; darts?: number; noBlink?: boolean};

export type PerfPreset = {
  st: ActingState;
  x: FaceX;
  yaw?: number;
  tempo: Tempo;
  antic: Antic;
  idle?: Idle;
  /** 'ok' = passes the reverence guard as it is · 'zeal' = holy anger (V brows allowed) · a preset name = what holy figures do instead */
  holy: string;
  family: 'hope' | 'thought' | 'resolve' | 'sorrow' | 'fear' | 'will' | 'pride';
  /** the FACS recipe + companions, in plain words */
  recipe: string;
};

const BASE: Omit<ActingState, 'face'> = {
  head: {tilt: 0, pitch: 0, recoil: 0, drop: 0},
  gaze: {x: 0, y: 0, tremble: 0},
  body: {lean: 0, rise: 0, slump: 0, bounce: 0, shiver: 0, breathRate: 0.28, breathDepth: 0.35},
  fx: {sweat: 0, tears: 0, glisten: 0, flush: 0, furrow: 0, underEye: 0, nostril: 0, mouthTremble: 0},
};
type StOpts = {head?: Partial<ActingState['head']>; gaze?: Partial<ActingState['gaze']>; body?: Partial<ActingState['body']>; fx?: Partial<ActingState['fx']>};
const fc = (b: number[], b2: number[] | null, lid: number[], pupil: number, m: number[]): FaceParams => ({bl: b, br: b2 ?? b.slice(), lid, pupil, m});
const P = (face: FaceParams, o: StOpts, x: FaceX, tempo: Tempo, antic: Antic, holy: string, family: PerfPreset['family'], recipe: string, extra: {idle?: Idle; yaw?: number} = {}): PerfPreset => ({
  st: {face, head: {...BASE.head, ...o.head}, gaze: {...BASE.gaze, ...o.gaze}, body: {...BASE.body, ...o.body}, fx: {...BASE.fx, ...o.fx}},
  x, tempo, antic, holy, family, recipe, ...extra,
});

/* ------------------------------------------------ the catalogue ------------------------------------------------ */
/* Brow numbers: [inner y, outer y, arch] (− = raised). Lids: [upper close, angle (+ = inner corner down), lower lift].
   Mouth: [half width, curve (+ smile), open, sideways]. Neutral = brows [0,0,-7], lids [.12,0,0], pupil 15, mouth [20,4,0,0]. */
export const PERF = {
  /* ---------- HOPE · FAITH · LOVE ---------- */
  guardedHope: P(fc([-9, 1, -6], [-6, 2, -6], [0.14, -2, 0.04], 14, [17, 1, 0, 0]), {head: {tilt: 4, pitch: -0.12}, gaze: {y: -0.25}, body: {rise: 2, breathRate: 0.3}},
    {cornerR: 3.5, cornerL: 0.5, press: 0.35, cheekR: 0.15}, 'slow', 'inhale', 'ok', 'hope',
    'AU1 light + ONE-SIDED AU12 + AU24 — the smile starts on one side and is held back by pressed lips; chin lifts a little'),
  dawningHope: P(fc([-13, -5, -10], null, [0.04, 0, 0.08], 13, [16, 3, 3, 0]), {head: {pitch: -0.25, tilt: 3}, gaze: {y: -0.4}, body: {rise: 5, breathRate: 0.22, breathDepth: 0.8}},
    {cornerL: 2, cornerR: 2.5, cheekL: 0.25, cheekR: 0.3, wet: 0.35}, 'verySlow', 'inhale', 'ok', 'hope',
    'AU1+2 rising slowly, lips part, cheeks begin to lift (AU6 light), eyes wet — hope arriving; slow deep inhale, head lifts'),
  quietAwe: P(fc([-15, -9, -12], null, [0.02, 0, 0.06], 12, [13, -2, 5, 0]), {head: {pitch: -0.4, recoil: 2}, gaze: {y: -0.7}, body: {rise: 6, breathRate: 0.14, breathDepth: 0.9}},
    {wet: 0.3, funnel: 0.15}, 'slow', 'freeze', 'ok', 'hope',
    'AU1+2+5, lips parted (AU25), a held breath first (freeze), then a slow deep inhale; head tips back, eyes up'),
  worship: P(fc([-13, -3, -10], null, [0.1, -3, 0.16], 14, [15, 3, 0, 0]), {head: {pitch: -0.45, tilt: 3}, gaze: {y: -0.55}, body: {rise: 4, breathRate: 0.16, breathDepth: 0.7}},
    {cheekL: 0.2, cheekR: 0.2, wet: 0.35}, 'slow', 'none', 'ok', 'hope',
    'soft AU1+2, lids soft (never cutting the lifted pupils — that reads as an eye-roll), a faint AU6 — adoration, eyes lifted; very slow breath'),
  tender: P(fc([-7, 1, -8], null, [0.24, -2, 0.14], 15, [17, 4, 0, 0]), {head: {tilt: 7, pitch: 0.18}, gaze: {y: 0.35}, body: {lean: 3, breathRate: 0.24}},
    {cornerL: 2, cornerR: 2, cheekL: 0.3, cheekR: 0.3, press: 0.1}, 'slow', 'none', 'ok', 'hope',
    'light AU1, soft lids, closed AU6+12 smile — tenderness (mother and child); head tilts toward the one loved'),
  compassion: P(fc([-12, 2, -5], null, [0.18, -3, 0.04], 14, [17, 0, 0, 0]), {head: {tilt: -5, pitch: 0.06}, gaze: {x: 0.3}, body: {lean: 4}},
    {press: 0.25, wet: 0.35, knit: 0.2}, 'slow', 'none', 'ok', 'hope',
    'AU1+4 light (concern), lips gently pressed, eyes wet — feeling another\'s pain; leans in'),
  serenePeace: P(fc([-4, -1, -9], null, [0.32, 0, 0.06], 15, [16, 5, 0, 0]), {head: {tilt: 2}, body: {breathRate: 0.18, breathDepth: 0.5}},
    {cornerL: 1, cornerR: 1, cheekL: 0.12, cheekR: 0.12}, 'verySlow', 'none', 'ok', 'hope',
    'relaxed brows, lids at rest, the faintest AU6+12 — peace; slow breath, almost no movement'),
  gratitude: P(fc([-10, -3, -9], null, [0.14, -1, 0.24], 15, [19, 8, 0, 0]), {head: {pitch: 0.12, tilt: 4}, gaze: {y: -0.2}, body: {rise: 3}},
    {cheekL: 0.45, cheekR: 0.45, wet: 0.55, cornerL: 1.5, cornerR: 1.5}, 'slow', 'inhale', 'ok', 'hope',
    'AU1+2 light + AU6+12 felt smile + wet eyes — thanks that moves you; small bow of the head'),
  bittersweet: P(fc([-12, 4, -4], null, [0.24, -4, 0.1], 14, [18, 3, 0, 0]), {head: {tilt: -5, pitch: 0.12}, gaze: {y: 0.25}, body: {slump: 0.2, breathRate: 0.2}},
    {cornerL: 2.5, cornerR: 3.5, cheekL: 0.2, cheekR: 0.25, wet: 0.6, knit: 0.2}, 'slow', 'none', 'ok', 'hope',
    'GRIEF brows (AU1+4) over a SMILE (AU6+12) with wet eyes — Faigin\'s bittersweet smile (farewells, memories)'),
  warmJoy: P(fc([-8, -3, -10], null, [0.12, 0, 0.3], 15, [21, 9, 0, 0]), {head: {pitch: -0.1, tilt: 4}, body: {rise: 4}},
    {cheekL: 0.55, cheekR: 0.55, cornerL: 2, cornerR: 2, nasolabial: 0.2}, 'normal', 'none', 'ok', 'hope',
    'Duchenne smile, mouth closed: AU6+12 (cheeks lift the lower lids) — the holy-safe joy'),
  radiantJoy: P(fc([-12, -6, -11], null, [0.08, 0, 0.42], 15, [24, 13, 11, 0]), {head: {pitch: -0.18, tilt: 4}, body: {rise: 7, bounce: 0.6, breathRate: 0.4}, fx: {flush: 0.3}},
    {cheekL: 0.85, cheekR: 0.85, nasolabial: 0.5, cornerL: 2, cornerR: 2}, 'quick', 'inhale', 'warmJoy', 'hope',
    'full Duchenne: AU6+12+25 (teeth), crow\'s feet, nasolabial folds, buoyant body — Pascha, release (never on holy figures)'),
  relief: P(fc([-10, 4, -5], null, [0.3, -3, 0.04], 14, [19, 4, 3, 0]), {head: {pitch: 0.12, drop: 3}, body: {slump: 0.35, breathRate: 0.18, breathDepth: 1}},
    {cheekL: 0.15, cheekR: 0.15}, 'normal', 'inhale', 'ok', 'hope',
    'inner brows release, lids soften, an exhale through parted lips; shoulders drop — danger has passed'),
  forgiving: P(fc([-8, 0, -8], null, [0.22, -2, 0.12], 15, [17, 4, 0, 0]), {head: {tilt: 5, pitch: 0.1}, gaze: {x: 0.3}, body: {lean: 3}},
    {cornerL: 1.5, cornerR: 1.5, cheekL: 0.25, cheekR: 0.25, wet: 0.3}, 'slow', 'none', 'ok', 'hope',
    'soft AU1, gentle AU6+12, wet eyes, a small nod — mercy given'),
  invitation: P(fc([-9, -4, -9], null, [0.1, 0, 0.16], 14, [19, 6, 0, 0]), {head: {tilt: 6, pitch: -0.05}, gaze: {x: 0.3}, body: {lean: 4, rise: 2}},
    {cheekL: 0.35, cheekR: 0.35, cornerL: 1.5, cornerR: 1.5}, 'normal', 'none', 'ok', 'hope',
    'open brows, warm AU6+12, head tilts toward the viewer, body leans in — "come"'),
  /* ---------- THOUGHT · LISTENING · REALISATION ---------- */
  listening: P(fc([-4, -1, -8], null, [0.1, 0, 0], 15, [17, 3, 0, 0]), {head: {tilt: 5, pitch: 0.04}, gaze: {x: 0.45}, body: {lean: 2}},
    {}, 'normal', 'none', 'ok', 'thought',
    'open attentive face, eyes on the speaker; small nods every 2.6–4.4 s and an occasional brow flash (back-channel)', {idle: {nods: 1, flashes: 0.5}}),
  thinking: P(fc([-12, -8, -10], [5, 1, -3], [0.16, 0, 0], 14, [16, -1, 0, 0]), {head: {tilt: 8, pitch: -0.12}, gaze: {x: -0.5, y: -0.55}},
    {jawX: 6, press: 0.4, cornerL: -1, cornerR: 1.5, knit: 0.25}, 'normal', 'blink', 'pondering', 'thought',
    'one brow up / one down, mouth pressed and pushed to one side, eyes AWAY and up (gaze aversion under load — Glenberg 1998)', {idle: {think: 1}}),
  pondering: P(fc([-6, -2, -8], null, [0.2, 0, 0], 15, [16, 1, 0, 0]), {head: {tilt: 5, pitch: 0.1}, gaze: {x: -0.35, y: 0.3}},
    {press: 0.25, jawX: 3}, 'slow', 'blink', 'ok', 'thought',
    'the holy-safe thinking face: level brows, lips lightly pressed, eyes lowered and to the side, slow drift', {idle: {think: 0.6}}),
  recalling: P(fc([-8, -3, -8], [-2, 1, -6], [0.24, 0, 0], 14, [17, 0, 0, 0]), {head: {tilt: -4, pitch: 0.15}, gaze: {x: -0.55, y: 0.5}},
    {press: 0.2, jawX: -3}, 'normal', 'blink', 'ok', 'thought',
    'memory: eyes drop away to the side and defocus, lids heavier, brows slightly lifted', {idle: {think: 0.8}}),
  dawningRealization: P(fc([-16, -9, -12], null, [0, 0, 0.02], 12, [12, -2, 6, 0]), {head: {recoil: 4, pitch: -0.12}, body: {rise: 4, breathRate: 0.3}},
    {funnel: 0.25, wet: 0.2}, 'slow', 'freeze', 'ok', 'thought',
    'FREEZE (eyes and breath stop) → AU1+2+5 widen slowly, lips part, head draws back then the eyes lock — "oh…"'),
  stunnedSilence: P(fc([-18, -12, -13], null, [0, 0, 0], 10.5, [12, -3, 9, 0]), {head: {recoil: 6}, body: {rise: 3, breathRate: 0.08, breathDepth: 0.1}},
    {}, 'snap', 'squash', 'quietAwe', 'thought',
    'jaw hangs, eyes fixed wide, NO blinks, no breath — after a revelation', {idle: {noBlink: true}}),
  curious: P(fc([-13, -8, -12], [-6, -3, -10], [0.06, 0, 0], 13, [15, 1, 2, 0]), {head: {tilt: 9}, gaze: {x: 0.3}, body: {lean: 4}},
    {cornerR: 1}, 'normal', 'dip', 'ok', 'thought',
    'one brow higher (both raised), eyes open, lips just apart, head tilts, body leans in'),
  puzzled: P(fc([-15, -10, -11], [8, 3, -2], [0.14, 0, 0], 13, [14, -4, 0, 0]), {head: {tilt: 13, pitch: -0.1}, gaze: {x: -0.35, y: -0.3}, fx: {furrow: 0.35}},
    {jawX: -8, cornerL: -2.5, cornerR: 2, press: 0.3, knit: 0.45, squintR: 0.35}, 'normal', 'blink', 'curious', 'thought',
    'brows split + knit, one eye narrows, mouth twisted to the side — "how can that be?" (Nicodemus)'),
  doubtful: P(fc([-6, -2, -6], [6, 2, -3], [0.26, 3, 0.06], 14, [16, -3, 0, 0]), {head: {tilt: -6, recoil: 4, pitch: 0.05}, gaze: {x: 0.4}, fx: {furrow: 0.2}},
    {press: 0.55, cornerL: -2, cornerR: 1, jawX: 4, squintR: 0.45}, 'normal', 'none', 'pondering', 'thought',
    'one eye narrowed (AU7 one side), lips pressed and pulled aside, head draws back — not convinced yet'),
  skepticalSquint: P(fc([-16, -12, -12], [7, 3, -2], [0.18, 2, 0.02], 13.5, [15, -2, 0, 0]), {head: {tilt: 7, recoil: 3, pitch: 0.12}, gaze: {x: 0.35, y: -0.15}, fx: {furrow: 0.2}},
    {squintR: 0.6, lidR: 0.1, cornerR: 5, cornerL: -1, press: 0.35, jawX: 5}, 'quick', 'dip', 'curious', 'thought',
    'the full skeptic: one brow HIGH, the other low over a squinting eye, a one-sided mouth (AU14), looking from under — Thomas'),
  impressed: P(fc([-14, -11, -12], null, [0.06, 0, 0], 13, [19, -7, 0, 0]), {head: {recoil: 3, pitch: -0.05, tilt: -4}, body: {rise: 2}},
    {chin: 0.6, press: 0.3, cornerL: -3, cornerR: -3}, 'normal', 'none', 'quietAwe', 'thought',
    'brows UP + mouth corners DOWN with the chin pushed up (AU1+2 + AU15+17) — the "huh, not bad" face; very readable'),
  reluctantAgreement: P(fc([-7, 2, -6], [-3, 2, -6], [0.32, -2, 0.02], 14, [17, -2, 0, 0]), {head: {tilt: -6, pitch: 0.2, drop: 3}, gaze: {x: -0.3, y: 0.35}, body: {slump: 0.3, breathRate: 0.2}},
    {press: 0.6, cornerL: -2, cornerR: 1.5, jawX: -4, chin: 0.25}, 'slow', 'inhale', 'ok', 'thought',
    'pressed lips pulled to one side, eyes drop away, a sigh and a small nod — "…fine, you\'re right"'),
  /* ---------- RESOLVE · AUTHORITY · ANGER ---------- */
  resolute: P(fc([4, 4, -3], null, [0.24, 1, 0.04], 14, [18, -3, 0, 0]), {head: {pitch: 0.08}, gaze: {x: 0.15}, body: {rise: 7, lean: 2, breathRate: 0.2, breathDepth: 0.6}, fx: {nostril: 0.25}},
    {press: 0.7, chin: 0.35, squintL: 0.15, squintR: 0.15}, 'normal', 'inhale', 'ok', 'resolve',
    'level lowered brows, lids slightly tightened, jaw set with pressed lips (AU24+17), a deep breath first, chest up'),
  steeled: P(fc([6, 5, -2], null, [0.3, 2, 0.06], 14, [18, -5, 0, 0]), {head: {pitch: 0.1}, body: {rise: 5, breathRate: 0.4, breathDepth: 0.7}, fx: {nostril: 0.5, furrow: 0.4}},
    {press: 0.85, chin: 0.5, squintL: 0.35, squintR: 0.35, knit: 0.3}, 'quick', 'inhale', 'ok', 'resolve',
    'resolve under strain: everything tightened (AU4+7+17+24), nostrils flare — a martyr before the judge'),
  holyAuthority: P(fc([-1, -1, -6], null, [0.22, 0, 0.02], 15, [17, 0, 0, 0]), {head: {pitch: -0.06}, body: {rise: 5, breathRate: 0.18, breathDepth: 0.5}},
    {press: 0.2}, 'slow', 'none', 'ok', 'resolve',
    'serene authority: level brows, steady eyes, closed level mouth, utter stillness — Christ teaching, Christ before Pilate'),
  holyZeal: P(fc([13, 2, -1], null, [0.34, 11, 0], 13, [19, -10, 0, 0]), {head: {pitch: 0.12, recoil: -4}, gaze: {x: 0.5}, body: {lean: 7, rise: 6, breathRate: 0.5, breathDepth: 0.7}, fx: {furrow: 0.95, nostril: 0.6, flush: 0.12}},
    {press: 0.6, knit: 0.7, chin: 0.2, squintL: 0.2, squintR: 0.2}, 'quick', 'inhale', 'zeal', 'resolve',
    'the Temple (Mark 3:5, John 2:17): V brows knit hard, eyes narrowed, lips pressed, jaw set — CLEARLY angry, never a snarl or open mouth'),
  coldAnger: P(fc([14, -4, -2], null, [0.3, 10, 0.08], 13, [18, -6, 0, 0]), {head: {pitch: 0.14, drop: 2}, gaze: {y: -0.2}, body: {rise: 3, breathRate: 0.3}, fx: {furrow: 0.8, nostril: 0.6}},
    {press: 0.9, chin: 0.35, squintL: 0.4, squintR: 0.4, knit: 0.6}, 'quick', 'freeze', 'holyZeal', 'resolve',
    'controlled rage: still, head down, eyes looking UP from under the brows, lips pressed white'),
  indignant: P(fc([10, -6, -2], null, [0.2, 8, 0], 12.5, [21, -7, 5, 0]), {head: {recoil: -2, tilt: -3}, body: {lean: 5, rise: 4, breathRate: 0.45}, fx: {furrow: 0.7, nostril: 0.6, flush: 0.3}},
    {knit: 0.5, nasolabial: 0.3, stretch: 0.2}, 'quick', 'inhale', 'holyZeal', 'resolve',
    'moral outrage: V brows, mouth open to protest, nostrils flare, leaning in (a crowd, an accuser)'),
  hardHearted: P(fc([6, 0, -3], null, [0.38, 4, 0.04], 14, [17, -4, 0, 0]), {head: {pitch: -0.2, recoil: 3}, gaze: {y: 0.4}, body: {rise: 5}, fx: {nostril: 0.2}},
    {press: 0.8, chin: 0.55, cornerL: -1, cornerR: -2}, 'normal', 'none', 'holyAuthority', 'pride',
    'stubborn: chin up, heavy lids looking DOWN, lips pressed, chin raised (AU17+24) — Pharaoh'),
  smugPride: P(fc([-8, -11, -10], [5, 1, -4], [0.42, 0, 0.04], 14, [17, 2, 0, 4]), {head: {pitch: -0.3, tilt: -5, recoil: 3}, gaze: {y: 0.4, x: 0.2}},
    {cornerR: 6, cornerL: -1, press: 0.25, cheekR: 0.25, nasolabial: 0.15}, 'quick', 'none', 'holyAuthority', 'pride',
    'one corner up (AU12 unilateral) + heavy lids + chin up — pleased with himself (the Pharisee\'s prayer)'),
  contempt: P(fc([-5, -8, -8], [6, 2, -3], [0.44, 2, 0.04], 14, [16, -1, 0, 4]), {head: {pitch: -0.32, tilt: -4, recoil: 5}, gaze: {y: 0.5, x: 0.25}, fx: {nostril: 0.3}},
    {cornerR: 5.5, cornerL: -1.5, press: 0.35, squintR: 0.15}, 'quick', 'none', 'holyAuthority', 'pride',
    'AU14 on ONE side (the only one-sided basic emotion — Ekman), eyes down the nose, head back'),
  revulsion: P(fc([9, -3, -2], [7, -2, -2], [0.34, 7, 0.2], 13, [16, -8, 2, 0]), {head: {recoil: 7, tilt: -6}, body: {lean: -3}, fx: {nostril: 0.6}},
    {nasolabial: 0.8, squintL: 0.4, squintR: 0.4, chin: 0.3, cornerL: -2, cornerR: -3, knit: 0.4}, 'quick', 'none', 'compassion', 'pride',
    'disgust (AU9+10+17): nose wrinkled, deep folds, head pulls away — sin shown, villains only'),
  /* ---------- SORROW · SHAME ---------- */
  suppressedGrief: P(fc([-17, 6, -3], null, [0.3, -8, 0.06], 14, [16, -5, 0, 0]), {head: {pitch: 0.22, drop: 5, tilt: -3}, gaze: {y: 0.4}, body: {slump: 0.35, breathRate: 0.5, breathDepth: 0.25}, fx: {furrow: 0.3}},
    {press: 0.75, chin: 0.7, knit: 0.4, wet: 0.85, cornerL: -2, cornerR: -3}, 'slow', 'none', 'ok', 'sorrow',
    'Darwin\'s grief muscles (AU1+4) with the mouth FIGHTING it: lips pressed, chin pushed up and trembling (AU17+24), wet eyes, swallowing', {idle: {chinTremble: 1}}),
  openGrief: P(fc([-19, 9, -2], null, [0.5, -10, 0.08], 14, [17, -12, 6, 0]), {head: {pitch: 0.5, drop: 9, tilt: -4}, gaze: {y: 0.75}, body: {slump: 0.85, breathRate: 0.24, breathDepth: 0.7}, fx: {tears: 0.6, mouthTremble: 0.7, underEye: 0.2}},
    {wet: 1, chin: 0.4, knit: 0.3}, 'verySlow', 'none', 'quietSorrow', 'sorrow',
    'weeping: grief triangle, open down-turned mouth, tears, trembling, collapsed posture'),
  quietSorrow: P(fc([-13, 4, -4], null, [0.36, -6, 0.04], 14, [15, -3, 0, 0]), {head: {pitch: 0.28, drop: 4, tilt: -4}, gaze: {y: 0.45}, body: {slump: 0.3, breathRate: 0.18, breathDepth: 0.6}},
    {wet: 0.6, press: 0.3, knit: 0.15}, 'verySlow', 'none', 'ok', 'sorrow',
    'holy-safe sorrow (the Theotokos at the cross): raised inner brows, lowered eyes, wet, still mouth'),
  betrayed: P(fc([-18, 4, -4], null, [0.02, -3, 0], 12, [15, -5, 4, 0]), {head: {recoil: 6, pitch: 0.08, tilt: -4}, gaze: {x: 0.4}, body: {rise: 2, breathRate: 0.4}},
    {wet: 0.6, cornerL: -2, cornerR: -4, chin: 0.3, knit: 0.3}, 'quick', 'squash', 'sorrowfulGaze', 'sorrow',
    'shock turning into hurt: wide eyes under grief brows, lips parted, corners falling unevenly, head pulls back'),
  sorrowfulGaze: P(fc([-11, 2, -6], null, [0.2, -3, 0.02], 15, [16, -2, 0, 0]), {head: {pitch: 0.05, tilt: -3}, gaze: {x: 0.4}, body: {breathRate: 0.2}},
    {wet: 0.45, press: 0.2}, 'slow', 'none', 'ok', 'sorrow',
    'Christ\'s look at Peter / Judas (Luke 22:61): steady eyes, gently raised inner brows, wet, still mouth — love that grieves'),
  ashamed: P(fc([-11, 6, -3], null, [0.55, -8, 0.04], 13, [14, -6, 0, 0]), {head: {pitch: 0.55, drop: 10, tilt: -6}, gaze: {y: 0.85, x: -0.4}, body: {slump: 0.6, breathRate: 0.22}, fx: {flush: 0.45}},
    {press: 0.55, chin: 0.4, cornerL: -2, cornerR: -1}, 'slow', 'none', 'quietSorrow', 'sorrow',
    'eyes down and away, head drops and turns, lips pressed, flush — can\'t meet the gaze (Peter after the rooster)'),
  guilty: P(fc([-9, 4, -4], null, [0.3, -5, 0.02], 13, [15, -4, 0, 0]), {head: {pitch: 0.2, tilt: 5, recoil: 3}, gaze: {x: -0.7, y: 0.3}, fx: {flush: 0.3}},
    {press: 0.6, jawX: -4, cornerL: -2}, 'normal', 'blink', 'quietSorrow', 'sorrow',
    'gaze slides AWAY and keeps darting, lips pressed aside, a swallow — hiding something (Achan, Judas)', {idle: {darts: 1}}),
  repentantPrayer: P(fc([-10, 4, -5], null, [0.92, -4, 0], 15, [14, -3, 0, 0]), {head: {pitch: 0.6, drop: 10}, gaze: {y: 0.6}, body: {lean: 5, slump: 0.3, breathRate: 0.16, breathDepth: 0.6}},
    {press: 0.3, knit: 0.25}, 'verySlow', 'none', 'ok', 'sorrow',
    'eyes closed, inner brows raised and knit, head bowed — the publican\'s prayer'),
  weary: P(fc([-8, 3, -5], null, [0.55, -4, 0], 14, [16, -4, 3, 0]), {head: {pitch: 0.3, drop: 7, tilt: -5}, gaze: {y: 0.4}, body: {slump: 0.9, rise: -3, breathRate: 0.18, breathDepth: 1}, fx: {underEye: 0.8}},
    {chin: 0.15}, 'verySlow', 'none', 'ok', 'sorrow',
    'burdened: heavy lids, under-eye shadow, mouth slack, long slow breaths, everything sags'),
  /* ---------- FEAR · WORRY ---------- */
  dread: P(fc([-17, -4, -6], null, [0.02, 0, 0], 10, [19, -5, 0, 0]), {head: {drop: 3, recoil: 3}, gaze: {tremble: 0.35}, body: {rise: 2, breathRate: 1.0, breathDepth: 0.3}, fx: {furrow: 0.5}},
    {press: 0.5, stretch: 0.35, knit: 0.5, wet: 0.2}, 'slow', 'freeze', 'soberConcern', 'fear',
    'fear brows (AU1+2+4), wide eyes, lips pressed and pulled wide (AU20+24), breath shallow — something is coming', {idle: {darts: 0.5}}),
  terror: P(fc([-19, -3, -6], null, [0, 0, 0], 9, [22, -6, 13, 0]), {head: {recoil: 8, drop: 3}, gaze: {tremble: 0.8}, body: {shiver: 0.7, breathRate: 1.6, breathDepth: 0.35}, fx: {sweat: 0.8, furrow: 0.6}},
    {stretch: 0.85, knit: 0.6}, 'snap', 'squash', 'soberConcern', 'fear',
    'full fear (AU1+2+4+5+20+26): mouth stretched wide and flat, trembling eyes, recoil, shiver'),
  soberConcern: P(fc([-11, 2, -5], null, [0.12, -4, 0], 14, [17, -2, 0, 0]), {head: {pitch: 0.05}, body: {breathRate: 0.32}},
    {press: 0.3, knit: 0.15}, 'normal', 'none', 'ok', 'fear',
    'holy-safe concern: raised inner brows, steady eyes, lips gently pressed — Christ before the storm, Gethsemane (with anguish)'),
  anxiousWorry: P(fc([-14, 2, -4], null, [0.08, -4, 0], 13, [16, -4, 0, 0]), {head: {drop: 2, tilt: 3}, gaze: {y: 0.1}, body: {breathRate: 0.7, breathDepth: 0.3}, fx: {furrow: 0.45}},
    {press: 0.5, knit: 0.5, jawX: 3, cornerL: -2, cornerR: -1}, 'normal', 'none', 'soberConcern', 'fear',
    'worry: knit raised brows, restless darting eyes, lips pressed aside, fast shallow breathing', {idle: {darts: 1}}),
  dismay: P(fc([-16, 6, -3], null, [0.08, -5, 0], 13, [20, -8, 4, 0]), {head: {drop: 4, pitch: 0.12, recoil: 3}, body: {slump: 0.4, breathRate: 0.4}},
    {stretch: 0.3, chin: 0.2, cornerL: -3, cornerR: -3}, 'quick', 'squash', 'quietSorrow', 'fear',
    'bad news lands: inner brows up, mouth falls open and down, shoulders drop'),
  /* ---------- WILL · TEMPTATION · PLEA ---------- */
  tempted: P(fc([-4, -8, -9], [-2, -6, -9], [0.36, 0, 0.08], 13, [17, 2, 2, 0]), {head: {tilt: 6, pitch: 0.06}, gaze: {x: 0.55, y: 0.25}, body: {lean: 5, breathRate: 0.4}},
    {cornerR: 4, cornerL: 0.5, cheekR: 0.2, funnel: 0.1}, 'slow', 'none', 'holyAuthority', 'will',
    'eyes FIXED on the thing, lids heavy with wanting, a half smile on one side, leaning toward it, a swallow (Eve, David, Judas\'s coins)'),
  resistingTemptation: P(fc([6, 2, -3], null, [0.7, 3, 0.06], 14, [17, -4, 0, 0]), {head: {pitch: 0.3, tilt: -6}, gaze: {x: -0.5, y: 0.3}, body: {rise: 3, breathRate: 0.4, breathDepth: 0.7}, fx: {furrow: 0.6}},
    {press: 0.9, knit: 0.6, chin: 0.4}, 'normal', 'blink', 'holyAuthority', 'will',
    'eyes squeezed and turned AWAY, head turns off, lips pressed hard — Joseph leaving his cloak', {yaw: -0.25}),
  pleading: P(fc([-18, -6, -6], null, [0.04, -2, 0.04], 13, [15, -4, 6, 0]), {head: {pitch: -0.3, tilt: 4}, gaze: {x: 0.35, y: -0.55}, body: {lean: 5, rise: 3, breathRate: 0.4}, fx: {furrow: 0.3}},
    {wet: 0.6, knit: 0.35}, 'normal', 'inhale', 'ok', 'will',
    'earnest plea: inner brows high and knit, eyes wide and wet, lips parted to ask, head lifted toward the one asked'),
  wideEyedWonder: P(fc([-17, -12, -14], null, [0, 0, 0.06], 11.5, [12, 1, 7, 0]), {head: {pitch: -0.2, tilt: 5}, gaze: {y: -0.3}, body: {rise: 6, bounce: 0.15}},
    {funnel: 0.35, cheekL: 0.15, cheekR: 0.15}, 'quick', 'dip', 'quietAwe', 'will',
    'a child\'s wonder: brows way up, round eyes, round "ooh" mouth (AU1+2+5+18+26), up on the toes'),
  shyEmbarrassed: P(fc([-8, 0, -8], null, [0.3, -2, 0.2], 15, [16, 6, 0, 0]), {head: {pitch: 0.3, tilt: -9, drop: 4}, gaze: {x: -0.5, y: 0.5}, fx: {flush: 0.7}},
    {cornerR: 3, cornerL: 1, cheekL: 0.4, cheekR: 0.4, press: 0.25}, 'normal', 'none', 'tender', 'will',
    'a smile they try to hide (pressed, lopsided), eyes down and away, flush, head ducks'),
} satisfies Record<string, PerfPreset>;
export type PerfName = keyof typeof PERF;
export const PERF_NAMES = Object.keys(PERF) as PerfName[];

/* ------------------------------------------------ beats (momentary events) ------------------------------------------------ */
export const BEATS = ['blink', 'doubleBlink', 'swallow', 'gulp', 'sigh', 'nod', 'nods', 'shake', 'browFlash', 'thinkBeat', 'doubleTake', 'lipPress', 'wince', 'startle'] as const;
export type BeatName = typeof BEATS[number];
const BEAT_SET = new Set<string>(BEATS);
/** frames each beat lasts (from its word) */
export const BEAT_LEN: Record<BeatName, number> = {blink: 6, doubleBlink: 12, swallow: 16, gulp: 18, sigh: 36, nod: 16, nods: 28, shake: 26, browFlash: 12, thinkBeat: 36, doubleTake: 24, lipPress: 14, wince: 16, startle: 16};

/* ------------------------------------------------ cue types ------------------------------------------------ */
/** [seconds, what, intensity 0..1.5] — what = a PERF preset, an old controller emotion / rig expression, a BEAT, or 'flash:<preset>' */
export type PerfCue = [number, PerfName | Emotion | Expression | BeatName | `flash:${string}`, number?];
/** [seconds, [lookX, lookY] facing-relative (x + = toward the faced side, y + = down), head follow 0..1 (default 0.6)] */
export type LookCue = [number, [number, number], number?];
export type PerformanceInput = PerfCue[] | {cues: PerfCue[]; look?: LookCue[]; lead?: number};

/** Ready-made sequences: each returns cues starting at t (seconds). */
export const SEQ = {
  doubtfulThenConvinced: (t: number, dt = 1.6): PerfCue[] => [[t, 'doubtful'], [t + dt * 0.5, 'thinkBeat'], [t + dt, 'dawningRealization'], [t + dt + 0.9, 'resolute', 0.7]],
  temptedThenResolute: (t: number, dt = 1.8): PerfCue[] => [[t, 'tempted'], [t + dt * 0.55, 'swallow'], [t + dt * 0.75, 'resistingTemptation'], [t + dt + 0.8, 'resolute']],
  shockToGrief: (t: number, dt = 1.2): PerfCue[] => [[t, 'flash:stunnedSilence', 1], [t + 0.05, 'dismay'], [t + dt, 'suppressedGrief'], [t + dt + 1.6, 'openGrief', 0.8]],
  griefToHope: (t: number, dt = 1.6): PerfCue[] => [[t, 'suppressedGrief'], [t + dt * 0.6, 'swallow'], [t + dt, 'dawningHope'], [t + dt + 1.2, 'guardedHope']],
  listenThenRealize: (t: number, dt = 1.4): PerfCue[] => [[t, 'listening'], [t + dt * 0.6, 'thinkBeat'], [t + dt, 'dawningRealization']],
  betrayalTake: (t: number): PerfCue[] => [[t - 0.4, 'listening'], [t, 'flash:stunnedSilence', 0.9], [t + 0.25, 'betrayed']],
  reluctantYes: (t: number, dt = 1.2): PerfCue[] => [[t, 'doubtful'], [t + dt * 0.5, 'sigh'], [t + dt, 'reluctantAgreement'], [t + dt + 0.4, 'nod']],
};

/* ------------------------------------------------ vector maths ------------------------------------------------ */
const XKEYS = ['cornerL', 'cornerR', 'press', 'chin', 'jawX', 'funnel', 'stretch', 'nasolabial', 'cheekL', 'cheekR', 'squintL', 'squintR', 'lidL', 'lidR', 'knit', 'wet'] as const;
type G = 'brows' | 'lids' | 'mouth' | 'head' | 'eyes' | 'body' | 'fx';
/** channel group of every vector slot: the face's OVERLAPPING ACTION — eyes lead, mouth and head follow, body last */
const GROUPS: G[] = [
  'brows', 'brows', 'brows', 'brows', 'brows', 'brows', 'lids', 'lids', 'lids', 'lids', 'mouth', 'mouth', 'mouth', 'mouth',
  'head', 'head', 'head', 'head', 'eyes', 'eyes', 'eyes', 'body', 'body', 'body', 'body', 'body', 'body', 'body',
  'fx', 'fx', 'fx', 'fx', 'fx', 'fx', 'fx', 'fx',
  'mouth', 'mouth', 'mouth', 'mouth', 'mouth', 'mouth', 'mouth', 'mouth', 'lids', 'lids', 'lids', 'lids', 'lids', 'lids', 'brows', 'lids',
  'head',
];
export const CHANNEL_OFFSET: Record<G, number> = {eyes: -3, brows: -1, lids: 0, mouth: 2, fx: 2, head: 3, body: 6};
type Res = {v: number[]; tempo: Tempo; antic: Antic; idle?: Idle; zeal: boolean; name: string};

const toVec = (a: ActingState, x: FaceX, yaw: number): number[] => [
  ...a.face.bl, ...a.face.br, ...a.face.lid, a.face.pupil, ...a.face.m,
  a.head.tilt, a.head.pitch, a.head.recoil, a.head.drop, a.gaze.x, a.gaze.y, a.gaze.tremble,
  a.body.lean, a.body.rise, a.body.slump, a.body.bounce, a.body.shiver, a.body.breathRate, a.body.breathDepth,
  a.fx.sweat, a.fx.tears, a.fx.glisten, a.fx.flush, a.fx.furrow, a.fx.underEye, a.fx.nostril, a.fx.mouthTremble,
  ...XKEYS.map((k) => x[k] ?? 0), yaw,
];
type Unpacked = {st: ActingState; x: Record<typeof XKEYS[number], number>; yaw: number};
const fromVec = (v: number[]): Unpacked => {
  let i = 0;
  const n = (k: number) => v.slice(i, (i += k));
  const bl = n(3), br = n(3), lid = n(3), [pupil] = n(1), m = n(4);
  const [tilt, pitch, recoil, drop] = n(4), [gx, gy, tremble] = n(3);
  const [lean, rise, slump, bounce, shiver, breathRate, breathDepth] = n(7);
  const [sweat, tears, glisten, flush, furrow, underEye, nostril, mouthTremble] = n(8);
  const xs = n(XKEYS.length), [yaw] = n(1);
  const x = {} as Record<typeof XKEYS[number], number>;
  XKEYS.forEach((k, j) => { x[k] = xs[j]; });
  return {
    st: {face: {bl, br, lid, pupil, m}, head: {tilt, pitch, recoil, drop}, gaze: {x: gx, y: gy, tremble},
      body: {lean, rise, slump, bounce, shiver, breathRate, breathDepth}, fx: {sweat, tears, glisten, flush, furrow, underEye, nostril, mouthTremble}},
    x, yaw,
  };
};
const NEUTRAL_ST: ActingState = {face: FACE_PRESETS.neutral, ...BASE};
const NEUTRAL_V = toVec(NEUTRAL_ST, {}, 0);
/** how much a state departs from neutral on the face (decides attack vs release) */
const tension = (v: number[]) => v.slice(0, 14).reduce((s, x, i) => s + Math.abs(x - NEUTRAL_V[i]), 0) + v.slice(36, 52).reduce((s, x, i) => s + Math.abs(x - NEUTRAL_V[36 + i]) * 8, 0);

const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const eOutC = (u: number) => 1 - Math.pow(1 - clamp(u), 3);
const eInOut = (u: number) => -(Math.cos(Math.PI * clamp(u)) - 1) / 2;
/** attack: ease-out to 1+overshoot, then settle; slow tempos: a pure ease-in-out (no overshoot) */
const attackCurve = (f: number, T: {attack: number; ov: number; settle: number}) => {
  if (f <= 0) return 0;
  if (T.ov === 0) return eInOut(f / T.attack);
  if (f < T.attack) return (1 + T.ov) * eOutC(f / T.attack);
  if (f < T.attack + T.settle) return 1 + T.ov * (1 - eInOut((f - T.attack) / T.settle));
  return 1;
};
const releaseCurve = (f: number) => (f <= 0 ? 0 : eInOut(f / RELEASE_FRAMES));
/** attack · hold · release envelope (frames) */
const env = (f: number, a: number, h: number, r: number) => (f < 0 ? 0 : f < a ? eOutC(f / a) : f < a + h ? 1 : f < a + h + r ? 1 - eInOut((f - a - h) / r) : 0);
const blinkEnv = (f: number) => env(f, 2, 1, 3);

/* ------------------------------------------------ resolve a cue ------------------------------------------------ */
const resolve = (name: string, k: number, holy: boolean): Res => {
  let key = name;
  if (key in PERF) {
    let p = PERF[key as PerfName] as PerfPreset;
    if (holy && p.holy !== 'ok' && p.holy !== 'zeal' && p.holy in PERF) { key = p.holy; p = PERF[key as PerfName] as PerfPreset; }
    const v = toVec(p.st, p.x, p.yaw ?? 0);
    return {v: k === 1 ? v : NEUTRAL_V.map((n0, i) => n0 + (v[i] - n0) * k), tempo: p.tempo, antic: p.antic, idle: p.idle, zeal: holy && p.holy === 'zeal', name: key};
  }
  const st = stateFor(name as Emotion, k, holy);   // an old controller emotion or a rig expression
  const v = toVec(st, {}, 0);
  const snap = name === 'shock' || name === 'surprised' || name === 'shocked';
  return {v, tempo: snap ? 'snap' : 'normal', antic: snap ? 'squash' : 'none', zeal: holy && name === 'righteousAnger', name};
};

/* ------------------------------------------------ the reverence guard ------------------------------------------------ */
/** Clamp a face for Christ, the Theotokos, saints and angels (CLAUDE.md §5/§6/§11). `zeal` keeps the owner-approved Temple V brows. */
export function guardHoly(face: FaceParams, x: FaceX, zeal = false): {face: FaceParams; x: FaceX} {
  const bl = face.bl.slice(), br = face.br.slice(), m = face.m.slice();
  if (!zeal) { bl[0] = Math.min(bl[0], bl[1] + 0.5); br[0] = Math.min(br[0], br[1] + 0.5); }   // inner brows never below level
  // brows stay a matching pair (no skeptic split): pull both halves toward their mean
  const mi = (bl[0] + br[0]) / 2, mo = (bl[1] + br[1]) / 2;
  bl[0] = mi + (bl[0] - mi) * 0.25; br[0] = mi + (br[0] - mi) * 0.25; bl[1] = mo + (bl[1] - mo) * 0.25; br[1] = mo + (br[1] - mo) * 0.25;
  if (m[2] > 3 && m[1] > 4) m[1] = 4;            // no open laugh / teeth
  m[2] = Math.min(m[2], 9);
  m[3] = clamp(m[3], -2, 2);                     // no sideways sneer
  const cL = x.cornerL ?? 0, cR = x.cornerR ?? 0, cm = (cL + cR) / 2;
  const nx: FaceX = {
    ...x,
    cornerL: cm + clamp(cL - cm, -0.75, 0.75), cornerR: cm + clamp(cR - cm, -0.75, 0.75),   // no smirk
    stretch: 0, nasolabial: Math.min(x.nasolabial ?? 0, 0.25), jawX: clamp(x.jawX ?? 0, -3, 3),
    cheekL: Math.min(x.cheekL ?? 0, 0.45), cheekR: Math.min(x.cheekR ?? 0, 0.45),
    squintL: Math.min(x.squintL ?? 0, zeal ? 0.25 : 0.15), squintR: Math.min(x.squintR ?? 0, zeal ? 0.25 : 0.15),
  };
  // matching eyes too
  const sq = ((nx.squintL ?? 0) + (nx.squintR ?? 0)) / 2; nx.squintL = sq; nx.squintR = sq;
  const ld = ((x.lidL ?? 0) + (x.lidR ?? 0)) / 2; nx.lidL = ld; nx.lidR = ld;
  return {face: {...face, bl, br, m, lid: face.lid.slice()}, x: nx};
}

/* ------------------------------------------------ the evaluator ------------------------------------------------ */
export type PerformanceFrame = ActingFrame & {
  x: FaceX;
  perf: {yaw: number; blinkAdd: number; freeze: number; blinkSuppress: number; active: string; beat?: string};
};

/**
 * The performance at time t (seconds). Pure + deterministic. facing: +1 = faces screen-right, −1 = screen-left.
 * Returns everything actingAt returns (so ActingPerson can draw it) + the FaceX extras + head yaw / blink / freeze.
 */
export function performanceAt(t: number, fps: number, input: PerformanceInput, opts: {holy?: boolean; facing?: number; seed?: number} = {}): PerformanceFrame {
  const holy = !!opts.holy, facing = opts.facing ?? 1, seed = opts.seed ?? 0;
  const inp = Array.isArray(input) ? {cues: input} : input;
  const lead = inp.lead ?? 5;
  const frame = t * fps;
  const all = [...inp.cues].sort((a, b) => a[0] - b[0]);
  const states = all.filter((c) => !BEAT_SET.has(c[1]) && !String(c[1]).startsWith('flash:'));
  const beats = all.filter((c) => BEAT_SET.has(c[1]));
  const flashes = all.filter((c) => String(c[1]).startsWith('flash:'));
  const list = states.length ? states : [[-1, 'neutral'] as PerfCue];
  const R = list.map((c) => resolve(c[1], c[2] ?? 1, holy));

  // 1. STATES: spring-free superposition, each channel on its own clock (eyes lead … body last)
  let v = R[0].v.slice();
  let active = 0;
  for (let i = 1; i < list.length; i++) {
    const f0 = list[i][0] * fps - (R[i].tempo === 'snap' ? 2 : lead);
    if (frame >= f0) active = i;
    const up = tension(R[i].v) >= tension(R[i - 1].v);
    const T = TEMPO[R[i].tempo];
    for (let j = 0; j < v.length; j++) {
      const fl = frame - (f0 + CHANNEL_OFFSET[GROUPS[j]] * (R[i].tempo === 'snap' ? 0.5 : 1));
      if (fl <= 0) continue;
      const k = up ? attackCurve(fl, T) : releaseCurve(fl);
      v[j] += (R[i].v[j] - R[i - 1].v[j]) * k;
    }
  }

  // 2. MICRO-EXPRESSION FLASHES: 6 frames of another feeling on the face only (brows, lids, mouth, extras)
  for (const c of flashes) {
    const name = String(c[1]).slice(6);
    const r = resolve(name, c[2] ?? 1, holy);
    const e = env(frame - c[0] * fps, 1, 2, 3);
    if (e > 0) for (let j = 0; j < v.length; j++) if (j < 14 || (j >= 36 && j < 52)) v[j] += (r.v[j] - v[j]) * e;
  }
  const U = fromVec(v);
  const st = U.st, x = U.x;
  let yaw = U.yaw;
  const cur = R[active];

  // 3. ANTICIPATION before each state change
  let antic = 0, squash = 0.025, blinkAdd = 0, freeze = 0;
  for (let i = 1; i < list.length; i++) {
    const fw = list[i][0] * fps - (R[i].tempo === 'snap' ? 2 : lead);
    const a = R[i].antic;
    if (a === 'squash' && frame >= fw - 3 && frame < fw + 3) {
      const u = frame < fw ? (frame - (fw - 3)) / 3 : 1 - (frame - fw) / 3;
      const s = Math.sin(clamp(u) * Math.PI / 2);
      if (s > antic) { antic = s; squash = holy ? 0.025 : 0.06; }
      blinkAdd = Math.max(blinkAdd, s * 0.5);
    } else if (a === 'blink') {
      blinkAdd = Math.max(blinkAdd, blinkEnv(frame - (fw - 3)));             // a thought changes → a blink just before
    } else if (a === 'inhale') {
      const e = env(frame - (fw - 8), 8, 0, 8);
      st.body.rise += 4 * e; st.head.pitch -= 0.05 * e; st.face.m[2] += 2 * e * (holy ? 0.5 : 1);
    } else if (a === 'dip') {
      const e = env(frame - (fw - 4), 3, 1, 4);                              // brows dip before they lift
      st.face.bl[0] += 3 * e; st.face.bl[1] += 3 * e; st.face.br[0] += 3 * e; st.face.br[1] += 3 * e; st.head.drop += 2 * e;
    } else if (a === 'freeze') {
      freeze = Math.max(freeze, env(frame - (fw - 9), 3, 8, 6));
    }
  }

  // 4. BEATS
  let beatName: string | undefined;
  for (const c of beats) {
    const b = c[1] as BeatName, k = c[2] ?? 1, f = frame - c[0] * fps;
    if (f < -2 || f > BEAT_LEN[b] + 2) continue;
    beatName = b;
    switch (b) {
      case 'blink': blinkAdd = Math.max(blinkAdd, blinkEnv(f) * k); break;
      case 'doubleBlink': blinkAdd = Math.max(blinkAdd, blinkEnv(f) * k, blinkEnv(f - 6) * k); break;
      case 'swallow': case 'gulp': {
        const g = b === 'gulp' ? 1.3 : 1;
        const p = env(f, 3, 4, 6) * k, h = env(f - 3, 4, 2, 7) * k;
        x.press = Math.max(x.press, 0.85 * p * g); x.chin += 0.4 * p * g;
        st.head.pitch += 0.06 * h * g; st.head.drop += 2.5 * h * g;
        blinkAdd = Math.max(blinkAdd, 0.6 * blinkEnv(f - 2) * k);
        if (b === 'gulp') { st.face.lid[0] -= 0.06 * p; st.face.pupil -= 1.5 * p; }
        break;
      }
      case 'sigh': {
        const inh = env(f, 12, 0, 6) * k, exh = env(f - 12, 6, 6, 12) * k;
        st.body.rise += 5 * inh; st.head.pitch -= 0.05 * inh; st.face.m[2] += 2 * inh + 3 * exh;
        st.body.slump = clamp(st.body.slump + 0.4 * exh); st.head.drop += 4 * exh; st.face.lid[0] += 0.15 * exh;
        break;
      }
      case 'nod': st.head.pitch += 0.17 * k * env(f, 5, 1, 10); st.head.drop += 3 * k * env(f, 5, 1, 10); break;
      case 'nods': st.head.pitch += 0.12 * k * (env(f, 4, 0, 8) + env(f - 12, 4, 0, 10)); break;
      case 'shake': yaw += 0.16 * k * Math.sin((2 * Math.PI * clamp(f / 24) * 24) / 12) * (1 - clamp(f / 26)); break;
      case 'browFlash': {
        const e = env(f, 3, 3, 6) * k * (holy ? 0.6 : 1);
        st.face.bl[0] -= 6 * e; st.face.bl[1] -= 6 * e; st.face.br[0] -= 6 * e; st.face.br[1] -= 6 * e;
        break;
      }
      case 'thinkBeat': {
        const e = env(f, 4, 26, 6) * k;
        st.gaze.x += (holy ? -0.3 : -0.45) * e; st.gaze.y += (holy ? 0.3 : -0.45) * e;
        x.knit += 0.3 * e; x.jawX += 4 * e; x.press = Math.max(x.press, 0.3 * e); st.head.tilt += 4 * e;
        blinkAdd = Math.max(blinkAdd, blinkEnv(f) * k, blinkEnv(f - 30) * k);
        break;
      }
      case 'doubleTake': {
        const glance = env(f, 3, 2, 4), snap = env(f - 12, 2, 6, 6);
        st.gaze.x += 0.5 * glance * k + 0.55 * snap * k;
        st.face.bl[0] -= 8 * snap; st.face.bl[1] -= 8 * snap; st.face.br[0] -= 8 * snap; st.face.br[1] -= 8 * snap;
        st.head.recoil += 5 * snap * k; blinkAdd = Math.max(blinkAdd, blinkEnv(f - 10) * k);
        break;
      }
      case 'lipPress': x.press = Math.max(x.press, env(f, 3, 6, 5) * k); break;
      case 'wince': {
        const e = env(f, 2, 3, 10) * k * (holy ? 0.4 : 1);
        x.squintL += 0.7 * e; x.squintR += 0.7 * e; x.cornerL -= 2 * e; x.cornerR -= 2 * e; x.knit += 0.5 * e; st.head.recoil += 3 * e;
        blinkAdd = Math.max(blinkAdd, 0.5 * e);
        break;
      }
      case 'startle': {
        const e = env(f, 2, 2, 12) * k * (holy ? 0.4 : 1);
        st.face.bl[0] -= 10 * e; st.face.bl[1] -= 10 * e; st.face.br[0] -= 10 * e; st.face.br[1] -= 10 * e;
        st.face.lid[0] -= 0.1 * e; st.head.recoil += 7 * e; st.body.rise += 3 * e;
        blinkAdd = Math.max(blinkAdd, blinkEnv(f) * k);
        if (f >= 0 && f < 4 && !holy) { antic = Math.max(antic, Math.sin((1 - f / 4) * Math.PI / 2)); squash = 0.05; }
        break;
      }
    }
  }

  // 5. IDLE behaviour of the active state (fades in over 12 frames)
  const id = cur.idle;
  let blinkSuppress = 0;
  if (id) {
    const since = active === 0 ? 999 : frame - (list[active][0] * fps - lead);
    const w = clamp(since / 12);
    if (id.think) {
      // thinking eyes: hold a spot 1.2–2.2 s, move in 3 frames, never back to the viewer (gaze aversion)
      const slot = Math.floor((t + rnd(`th${seed}`) * 2) / 1.7);
      const tx = (rnd(`tx${seed}:${slot}`) - 0.5) * 0.4, ty = (rnd(`ty${seed}:${slot}`) - 0.5) * 0.3;
      const px = (rnd(`tx${seed}:${slot - 1}`) - 0.5) * 0.4, py = (rnd(`ty${seed}:${slot - 1}`) - 0.5) * 0.3;
      const into = clamp((((t + rnd(`th${seed}`) * 2) / 1.7) % 1) * 1.7 * fps / 3);
      st.gaze.x += (px + (tx - px) * eOutC(into)) * id.think * w; st.gaze.y += (py + (ty - py) * eOutC(into)) * id.think * w;
    }
    if (id.nods) {
      const per = 2.6 + rnd(`np${seed}`) * 1.8, ph = ((t + rnd(`no${seed}`) * per) % per) * fps;
      st.head.pitch += 0.1 * id.nods * w * env(ph, 5, 1, 9);
    }
    if (id.flashes) {
      const per = 5.5 + rnd(`fp${seed}`) * 2.5, ph = ((t + 1.3 + rnd(`fo${seed}`) * per) % per) * fps;
      const e = env(ph, 3, 3, 6) * id.flashes * w * (holy ? 0.6 : 1);
      st.face.bl[0] -= 5 * e; st.face.bl[1] -= 5 * e; st.face.br[0] -= 5 * e; st.face.br[1] -= 5 * e;
    }
    if (id.chinTremble) {
      const n = noise1(t * 11, `ct${seed}`);
      x.chin += 0.22 * n * id.chinTremble * w; x.cornerL += 0.9 * noise1(t * 9, `cl${seed}`) * id.chinTremble * w; x.cornerR += 0.9 * noise1(t * 9.5, `cr${seed}`) * id.chinTremble * w;
    }
    if (id.darts) {
      const slot = Math.floor((t + rnd(`ds${seed}`)) / 0.55);
      st.gaze.x += (rnd(`dx${seed}:${slot}`) - 0.5) * 0.45 * id.darts * w; st.gaze.y += (rnd(`dy${seed}:${slot}`) - 0.5) * 0.25 * id.darts * w;
    }
    if (id.noBlink) blinkSuppress = w;
  }

  // 6. LOOK-AT: eyes jump in 3 frames (−2 f), the head follows 3 frames later on an ease; big jumps get a blink
  let headPitchAdd = 0;
  if (inp.look?.length) {
    const L = [...inp.look].sort((a, b) => a[0] - b[0]);
    let gx = 0, gy = 0, hx = 0, hy = 0, started = false;
    for (let i = 0; i < L.length; i++) {
      const fe = L[i][0] * fps - 2, prev = i === 0 ? [0, 0] : L[i - 1][1];
      if (frame < fe) break;
      started = true;
      const [tx, ty] = L[i][1], follow = L[i][2] ?? 0.6;
      const ke = eOutC((frame - fe) / 3), kh = eInOut((frame - fe - 3) / 10);
      gx = prev[0] + (tx - prev[0]) * ke; gy = prev[1] + (ty - prev[1]) * ke;
      hx = hx + (tx * follow - hx) * kh; hy = hy + (ty * follow - hy) * kh;
      if (Math.hypot(tx - prev[0], ty - prev[1]) > 0.6) blinkAdd = Math.max(blinkAdd, blinkEnv(frame - fe - 1));
    }
    if (started) {
      // the eyes go where the look says; the emotion's own gaze stays as a small bias; the head takes part of the turn
      st.gaze.x = gx - hx * 0.5 + st.gaze.x * 0.25; st.gaze.y = gy - hy * 0.5 + st.gaze.y * 0.25;
      yaw += hx * 0.35; headPitchAdd = hy * 0.35;
    }
  }

  // 7. REVERENCE GUARD
  let face = st.face, fx: FaceX = {...x};
  if (holy) { const g = guardHoly(face, fx, cur.zeal); face = g.face; fx = g.x; }

  // 8. outputs (same maths as actingAt, plus freeze)
  const still = 1 - freeze;
  const ph = t * st.body.breathRate * 2 * Math.PI + seed;
  const breath = Math.sin(ph) * st.body.breathDepth * (1 - 0.8 * freeze);
  const bounce = st.body.bounce * Math.abs(Math.sin(t * Math.PI * 2.2 + seed)) * 7;
  const shiverX = st.body.shiver * noise1(t * 26, `sh${seed}`) * 2.2;
  const tremX = st.gaze.tremble * noise1(t * 18, `tx${seed}`) * 0.07, tremY = st.gaze.tremble * noise1(t * 21, `ty${seed}`) * 0.06;
  const mt = st.fx.mouthTremble * noise1(t * 14, `mt${seed}`) * 2.5;
  const c01 = (q: number) => clamp(q);
  face = {
    bl: face.bl, br: face.br,
    lid: [c01(face.lid[0]), face.lid[1], c01(face.lid[2])], pupil: Math.max(7, face.pupil),
    m: [Math.max(6, face.m[0]), face.m[1] + mt, Math.max(0, face.m[2] + Math.max(0, mt) * 0.4), face.m[3]],
  };
  const fxc: FaceX = {};
  for (const k of XKEYS) fxc[k] = k === 'jawX' || k === 'cornerL' || k === 'cornerR' ? fx[k] ?? 0 : Math.max(0, Math.min(k === 'lidL' || k === 'lidR' ? 0.9 : 1, fx[k] ?? 0));
  const hx = -facing * st.head.recoil + shiverX * 0.5;
  const hy = -st.head.recoil * 0.35 + st.head.drop + st.body.slump * 6 + antic * 3;
  const sy = 1 - antic * squash + breath * 0.006;
  return {
    face, head: st.head, gaze: st.gaze, body: st.body, fx: st.fx, x: fxc,
    out: {
      lookX: clamp(st.gaze.x, -1, 1) * facing + tremX * still, lookY: clamp(st.gaze.y, -1, 1) + tremY * still,
      pitch: clamp(st.head.pitch + headPitchAdd, -1, 1), tilt: st.head.tilt * facing + shiverX * 0.4,
      headOffset: [hx, hy],
      bodyDy: -st.body.rise + st.body.slump * 8 - bounce - breath * 1.5 + antic * 5,
      bodySx: 1 + antic * squash * 0.6 + st.body.slump * 0.01, bodySy: sy - st.body.slump * 0.015,
      bodyRot: st.body.lean * facing + shiverX * 0.25,
      blinkBoost: antic * 0.55,
      cue: active,
    },
    perf: {yaw: clamp(yaw, -0.6, 0.6), blinkAdd: clamp(blinkAdd), freeze, blinkSuppress, active: cur.name, beat: beatName},
  };
}

/** Head-local y of the eyes (rig units) — handy for drawing eye-line guides in QA sheets. */
export const EYE_Y = HEAD_Y + 2;
