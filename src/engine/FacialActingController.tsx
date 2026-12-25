/* =====================================================================================================================
   FacialActingController — parametric facial acting + full-body reactions for EVERY person on the Christian channel.
   (owner, 2026-12-07: "ultra-versatile facial acting"; rule in CLAUDE.md → "FACIAL ACTING + PHYSICS ENGINE")

   HOW IT WORKS (plain words)
   • A face is a list of numbers (brows, lids, pupils, mouth — see FaceParams in src/characters/Person.tsx). Each emotion below
     is a full ACTING STATE: face numbers + head (tilt, nod, recoil) + gaze + body (lean, rise, slump, squash, bounce, shiver,
     breathing) + micro-details (sweat, tears, glistening eyes, flush, brow furrows, under-eye shadow, nostril flare).
   • You give a cue list keyed to spoken words: [[tl.at('fell'), 'shock'], [tl.at('roots'), 'grief']].
     Every number travels from the old state to the new one on a Remotion spring (mass 0.5, stiffness 220, damping 16 —
     a crisp, slightly lively settle in ~0.25 s). Nothing snaps and there are no static face icons.
   • SITUATIONAL REACTION RULE: each cue gets a 4-frame ANTICIPATION micro-pose (a small dip/squash, a half-blink, the head
     drawing in) that ends exactly on the cue's word, then the reaction lands ON the word (shock uses a 3-frame squash).
   • It drives the REAL rig: <ActingPerson> = <Person> + this controller. Character looks are unchanged — the controller only
     moves the rig's own brows, lids, pupils, mouth, head and body, and draws micro-details on the face.

   REVERENCE GUARD (CLAUDE.md §5/§6/§11 — wins over any preset): pass `holy` for Christ, the Theotokos, saints, angels.
   Holy figures never get inner brows below level, a snarl, a smirk, a sneer, a toothy laugh, terror or sweat:
     righteousAnger → "holy zeal" (level lowered brows, firm closed mouth, steady eyes, upright) · contempt → stern ·
     fear → sober concern · joy → warm · skepticism/confusion → curious. Christ in the Temple is ZEAL, never rage.

   USAGE
     import {ActingPerson} from '../engine/FacialActingController';
     <ActingPerson look={PETER_ICON} t={t} x={660} y={1720} scale={0.62} facing={-1}
       acting={[[-1, 'neutral'], [T.dead, 'shock'], [T.roots + 0.4, 'grief']]} />
     // or the numbers only (custom drawings): const A = actingAt(t, fps, cues, {holy: true});
   ===================================================================================================================== */
import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Person, PersonProps, FACE_PRESETS, FaceParams, HEAD_Y, Expression, Pose} from '../characters/Person';
import {noise1} from '../fx/noise';
import {performanceAt, PerformanceInput} from './FacePerformance';

export const FACE_SPRING = {mass: 0.5, stiffness: 220, damping: 16} as const;
export const ANTICIPATION_FRAMES = 4;

/** the 12 emotional states from the owner's spec + calm defaults. Any rig Expression name also works as a cue. */
export type Emotion =
  | 'neutral' | 'calm'
  | 'awe' | 'conviction' | 'shock' | 'skepticism' | 'grief' | 'righteousAnger'
  | 'fear' | 'joy' | 'confusion' | 'exhaustion' | 'humility' | 'contempt'
  /** added 2026-12-10 (moment v3): an EARNEST PLEA — hope and need together (the thief's "Jesus, remember me"): inner brows
   *  raised, eyes wide open (NO tears), head lifted toward the one asked, slight forward lean, lips parted */
  | 'plea';

export type ActingState = {
  face: FaceParams;
  /** head: tilt = roll in degrees (+ = toward screen-right) · pitch = rig pitch (−1 up … 1 down; −0.4 ≈ 10° up) ·
   *  recoil = px the head pulls BACK from what the character faces · drop = px the head lowers (bow / slump) */
  head: {tilt: number; pitch: number; recoil: number; drop: number};
  /** gaze: x/y = rig lookX/lookY (x + = toward the faced side) · tremble = trembling pupils 0..1 */
  gaze: {x: number; y: number; tremble: number};
  /** body: lean = degrees forward toward the faced side · rise = px up (posture/chest) · slump = 0..1 shoulders down ·
   *  bounce = 0..1 buoyant hop (joy) · shiver = 0..1 · breathRate = breaths/s · breathDepth = 0..1 */
  body: {lean: number; rise: number; slump: number; bounce: number; shiver: number; breathRate: number; breathDepth: number};
  /** micro-details 0..1 */
  fx: {sweat: number; tears: number; glisten: number; flush: number; furrow: number; underEye: number; nostril: number; mouthTremble: number};
  /** suggested arm pose (only used when the scene gives no pose/poses/hands/hold — the arm rules stay in charge) */
  pose?: Pose;
};

const F = (e: Expression): FaceParams => FACE_PRESETS[e];
const face = (bl: number[], br: number[], lid: number[], pupil: number, m: number[]): FaceParams => ({bl, br, lid, pupil, m});
const BASE: Omit<ActingState, 'face'> = {
  head: {tilt: 0, pitch: 0, recoil: 0, drop: 0},
  gaze: {x: 0, y: 0, tremble: 0},
  body: {lean: 0, rise: 0, slump: 0, bounce: 0, shiver: 0, breathRate: 0.28, breathDepth: 0.35},
  fx: {sweat: 0, tears: 0, glisten: 0, flush: 0, furrow: 0, underEye: 0, nostril: 0, mouthTremble: 0},
};
const S = (fc: FaceParams, o: {head?: Partial<ActingState['head']>; gaze?: Partial<ActingState['gaze']>; body?: Partial<ActingState['body']>; fx?: Partial<ActingState['fx']>; pose?: Pose} = {}): ActingState => ({
  face: fc,
  head: {...BASE.head, ...o.head}, gaze: {...BASE.gaze, ...o.gaze}, body: {...BASE.body, ...o.body}, fx: {...BASE.fx, ...o.fx}, pose: o.pose,
});

/* ------------------------------------------------ the presets ------------------------------------------------ */
export const ACTING_PRESETS: Record<Emotion, ActingState> = {
  neutral: S(F('neutral')),
  calm: S(F('peaceful')),
  // 1 AWE / REVERENCE — miracle, Transfiguration, an angel, the Liturgy: wide eyes, inner+outer brows up, lips parted,
  //   head up 8–12°, a slow deep inhale (chest rises)
  awe: S(face([-16, -10, -12], [-16, -10, -12], [0.02, 0, 0.06], 13, [12, 2, 8, 0]),
    {head: {pitch: -0.42, tilt: 2}, gaze: {y: -0.75}, body: {rise: 6, breathRate: 0.16, breathDepth: 0.9}}),
  // 2 CONVICTION / BOLDNESS — Athanasius, Basil, a prophet before a king: level LOWERED brows (inner = outer, so fine for
  //   saints), focused steady pupils, firm set jaw, upright, slight forward lean
  conviction: S(face([4, 4, -2], [4, 4, -2], [0.24, 1, 0], 14, [17, -6, 0, 0]),
    {head: {pitch: -0.08}, gaze: {x: 0.35}, body: {lean: 3, rise: 5, breathRate: 0.24, breathDepth: 0.3}}),
  // 3 SHOCK / DISBELIEF — heresy, betrayal, an empty tomb: 3-frame squash first (see anticipation), wide eyes, CONTRACTED
  //   pupils, high arched brows, dropped jaw, head recoils 10 px back
  shock: S(face([-21, -15, -15], [-21, -15, -15], [0, 0, 0], 9.5, [11, 0, 17, 0]),
    {head: {recoil: 10, pitch: -0.1}, body: {rise: 4, breathRate: 0.5, breathDepth: 0.6}, fx: {furrow: 0.15}, pose: 'recoil'}),
  // 4 SKEPTICISM / DOUBT — Thomas, a council debate: one brow up, one down, squinting lids, side-glance, pressed crooked mouth,
  //   slight head tilt
  skepticism: S(face([-15, -11, -11], [7, 3, -2], [0.22, 2, 0.03], 13.5, [14, -3, 0, 9]),
    {head: {tilt: 6, recoil: 3}, gaze: {x: 0.42, y: 0.05}, fx: {furrow: 0.2}}),
  // 5 GRIEF / SORROW / REPENTANCE — sadness triangle (inner brows UP), glistening lower lids, gaze down, trembling down-turned
  //   mouth, slumped shoulders, slow head bow
  grief: S(face([-19, 9, -2], [-19, 9, -2], [0.42, -10, 0.08], 14, [17, -12, 3, 0]),
    {head: {pitch: 0.5, drop: 8, tilt: -3}, gaze: {y: 0.7}, body: {slump: 0.8, breathRate: 0.2, breathDepth: 0.6}, fx: {glisten: 1, tears: 0.55, mouthTremble: 0.7}, pose: 'grief'}),
  // 6 RIGHTEOUS ANGER / INDIGNATION — rejecting idols, a villain's rage: V-shaped furrowed brows, narrowed eyes, flared nostrils,
  //   tense open/gritted mouth, sharp forward jab.  (HOLY figures get HOLY_OVERRIDES.righteousAnger instead.)
  righteousAnger: S(face([17, -8, -1], [17, -8, -1], [0.34, 15, 0], 12.5, [22, -9, 6, 0]),
    {head: {pitch: 0.12}, gaze: {x: 0.5}, body: {lean: 6, rise: 3, breathRate: 0.42, breathDepth: 0.55}, fx: {furrow: 1, nostril: 1, flush: 0.45}, pose: 'pointing'}),
  // 7 FEAR / TERROR / ANXIETY — storm on Galilee, the arena: raised PINCHED brows, wide eyes (sclera all round), trembling
  //   pupils, mouth corners pulled back, rapid shallow breathing, shiver, a sweat drop
  fear: S(face([-19, -3, -6], [-19, -3, -6], [0, 0, 0], 9.5, [21, -6, 4, 0]),
    {head: {recoil: 6, drop: 3}, gaze: {tremble: 0.8}, body: {shiver: 0.7, breathRate: 1.6, breathDepth: 0.35}, fx: {sweat: 1, furrow: 0.55}, pose: 'recoil'}),
  // 8 JOY / TRIUMPH / PEACE — Pascha, release from prison, a baptism: Duchenne smile (cheeks push the lower lids up), relaxed
  //   arched brows, open warm smile, buoyant upward bounce
  joy: S(face([-11, -6, -12], [-11, -6, -12], [0.08, 0, 0.42], 15, [24, 13, 10, 0]),
    {head: {pitch: -0.15, tilt: 3}, body: {rise: 6, bounce: 0.8, breathRate: 0.33, breathDepth: 0.45}, fx: {flush: 0.35}}),
  // 9 CONFUSION / PUZZLED — Nicodemus hearing "born again": one brow up, head tilted 15°, eyes up and to the side, pursed
  //   off-centre lips, hand to chin
  confusion: S(face([-14, -9, -10], [7, 3, -2], [0.12, 0, 0], 13, [11, -5, 0, -11]),
    {head: {tilt: 15, pitch: -0.12}, gaze: {x: -0.55, y: -0.55}, fx: {furrow: 0.3}, pose: 'thinkChin'}),
  // 10 EXHAUSTION / SUFFERING / ENDURANCE — desert asceticism, a long road: heavy half-closed lids, dark under-eyes, parted
  //   mouth, slow heavy breathing, posture sags
  exhaustion: S(face([-6, 3, -4], [-6, 3, -4], [0.6, -3, 0], 14, [15, -5, 6, 0]),
    {head: {pitch: 0.28, drop: 7, tilt: -4}, gaze: {y: 0.35}, body: {slump: 1, rise: -4, breathRate: 0.19, breathDepth: 1}, fx: {underEye: 1, sweat: 0.35}}),
  // 11 HUMILITY / SUBMISSION / PRAYER — monastic prayer, bowing before God: eyes gently closed, soft mouth, a smooth bow,
  //   stillness, slow breathing
  humility: S(face([-5, 2, -6], [-5, 2, -6], [0.93, 0, 0], 15, [13, -2, 0, 0]),
    {head: {pitch: 0.75, drop: 14}, gaze: {y: 0.6}, body: {lean: 5, rise: -2, breathRate: 0.15, breathDepth: 0.5}}),
  // 12 CONTEMPT / ARROGANCE — a corrupt governor, a proud heresiarch: chin up, half-lidded stare DOWN, asymmetric smirk/sneer
  contempt: S(face([-6, -9, -8], [6, 2, -3], [0.5, 2, 0], 14, [17, 4, 0, 12]),
    {head: {pitch: -0.32, tilt: -4, recoil: 4}, gaze: {y: 0.55, x: 0.25}, fx: {nostril: 0.3}}),
  // 13 EARNEST PLEA (2026-12-10) — asking for mercy with hope: inner brows up (not the full grief triangle), wide open eyes,
  //   head lifted toward the one asked, small forward lean, lips parted to speak; no tears (the request is hope, not weeping)
  plea: S(face([-17, -7, -6], [-17, -7, -6], [0.04, 0, 0.04], 14, [15, -3, 6, 0]),
    {head: {pitch: -0.28, tilt: 3}, gaze: {x: 0.35, y: -0.55}, body: {lean: 4, rise: 3, breathRate: 0.34, breathDepth: 0.55}, fx: {furrow: 0.25}}),
};

/** REVERENCE GUARD: what holy figures (Christ, the Theotokos, saints, angels) do instead. Inner brows never below level. */
export const HOLY_OVERRIDES: Partial<Record<Emotion, ActingState>> = {
  // HOLY ANGER (owner 2026-12-07: "Jesus doesn't even look angry" in the Temple; Mark 3:5 "He looked around at them with
  // anger", John 2:17 "zeal for your house"): CLEARLY angry — brows pulled down and together into a V, deep furrow, narrowed
  // hard eyes, flared nostrils, jaw set and mouth pressed firm, head forward, chest up. Still never a snarl, teeth, an open
  // shouting mouth or a sneer (reverence), and never out of control.
  righteousAnger: S(face([13, 2, -1], [13, 2, -1], [0.34, 11, 0], 13, [19, -10, 0, 0]),
    {head: {pitch: 0.12, recoil: -4}, gaze: {x: 0.5}, body: {lean: 7, rise: 6, breathRate: 0.5, breathDepth: 0.7}, fx: {furrow: 0.95, nostril: 0.6, flush: 0.12}, pose: 'stop'}),
  contempt: S(F('stern'), {gaze: {x: 0.3}}),
  fear: S(F('concern'), {head: {drop: 2}, body: {breathRate: 0.4}}),
  joy: S(F('warm'), {head: {pitch: -0.08}, body: {rise: 3}}),
  skepticism: S(F('curious'), {head: {tilt: 4}}),
  confusion: S(F('curious'), {head: {tilt: 6}, gaze: {y: -0.3}}),
  shock: S(face([-16, -10, -12], [-16, -10, -12], [0.02, 0, 0], 12, [12, 0, 8, 0]), {head: {recoil: 5}, body: {rise: 3}}),
  exhaustion: S(face([-6, 3, -4], [-6, 3, -4], [0.5, -2, 0], 14, [15, -4, 3, 0]), {head: {pitch: 0.25, drop: 5}, body: {slump: 0.7, breathRate: 0.2, breathDepth: 0.9}, fx: {underEye: 0.6}}),
};

/** SITUATIONAL REACTIONS: what a narration event makes a witness feel (pick, then key it to the event's word). */
export const REACTION_FOR = {
  miracle: 'awe', theophany: 'awe', angel: 'awe', liturgy: 'awe', vision: 'awe',
  revelation: 'shock', heresy: 'shock', betrayal: 'shock', resurrection: 'shock', sudden: 'shock',
  threat: 'fear', storm: 'fear', persecution: 'fear', arena: 'fear',
  rebuke: 'conviction', confession: 'conviction', defiance: 'conviction',
  death: 'grief', sin: 'grief', exile: 'grief', martyrdom: 'grief',
  idolatry: 'righteousAnger', injustice: 'righteousAnger',
  rescue: 'joy', pascha: 'joy', baptism: 'joy', healing: 'joy',
  paradox: 'confusion', parable: 'confusion', claim: 'skepticism', debate: 'skepticism',
  journey: 'exhaustion', fasting: 'exhaustion', prayer: 'humility', mockery: 'contempt',
} as const satisfies Record<string, Emotion>;

/* ------------------------------------------------ vector maths ------------------------------------------------ */
const toVec = (a: ActingState): number[] => [
  ...a.face.bl, ...a.face.br, ...a.face.lid, a.face.pupil, ...a.face.m,
  a.head.tilt, a.head.pitch, a.head.recoil, a.head.drop,
  a.gaze.x, a.gaze.y, a.gaze.tremble,
  a.body.lean, a.body.rise, a.body.slump, a.body.bounce, a.body.shiver, a.body.breathRate, a.body.breathDepth,
  a.fx.sweat, a.fx.tears, a.fx.glisten, a.fx.flush, a.fx.furrow, a.fx.underEye, a.fx.nostril, a.fx.mouthTremble,
];
const fromVec = (v: number[], pose?: Pose): ActingState => {
  let i = 0;
  const n = (k: number) => v.slice(i, (i += k));
  const c01 = (x: number) => Math.max(0, Math.min(1, x));
  const bl = n(3), br = n(3), lid = n(3), [pupil] = n(1), m = n(4);
  const [tilt, pitch, recoil, drop] = n(4), [gx, gy, tremble] = n(3);
  const [lean, rise, slump, bounce, shiver, breathRate, breathDepth] = n(7);
  const [sweat, tears, glisten, flush, furrow, underEye, nostril, mouthTremble] = n(8);
  return {
    face: {bl, br, lid: [c01(lid[0]), lid[1], c01(lid[2])], pupil: Math.max(7, pupil), m: [Math.max(6, m[0]), m[1], Math.max(0, m[2]), m[3]]},
    head: {tilt, pitch: Math.max(-1, Math.min(1, pitch)), recoil, drop},
    gaze: {x: Math.max(-1, Math.min(1, gx)), y: Math.max(-1, Math.min(1, gy)), tremble: c01(tremble)},
    body: {lean, rise, slump: c01(slump), bounce: c01(bounce), shiver: c01(shiver), breathRate: Math.max(0.05, breathRate), breathDepth: c01(breathDepth)},
    fx: {sweat: c01(sweat), tears: c01(tears), glisten: c01(glisten), flush: c01(flush), furrow: c01(furrow), underEye: c01(underEye), nostril: c01(nostril), mouthTremble: c01(mouthTremble)},
    pose,
  };
};
const mixVec = (a: number[], b: number[], k: number) => a.map((x, i) => x + (b[i] - x) * k);

export type Cue = [number, Emotion | Expression, number?];   // [seconds (word time), emotion, intensity 0..1.5 (default 1)]
export type ActingOptions = {holy?: boolean; anticipation?: number; seed?: number};

/** resolve a cue to its target state (reverence guard + intensity scaled from neutral) */
export const stateFor = (emo: Emotion | Expression, intensity = 1, holy = false): ActingState => {
  let st: ActingState;
  if (emo in ACTING_PRESETS) st = (holy && HOLY_OVERRIDES[emo as Emotion]) || ACTING_PRESETS[emo as Emotion];
  else {
    let e = emo as Expression;
    if (holy && ['angry', 'determined', 'serious', 'fear', 'smug', 'disgust', 'afraid'].includes(e)) e = 'stern';  // CLAUDE.md 2026-11-30
    st = S(F(e));
  }
  if (intensity === 1) return st;
  return fromVec(mixVec(toVec(ACTING_PRESETS.neutral), toVec(st), intensity), st.pose);
};

export type ActingFrame = ActingState & {
  /** derived per-frame values, ready for the rig */
  out: {
    lookX: number; lookY: number; pitch: number; tilt: number;
    headOffset: [number, number];       // rig units (already flipped toward/away from the faced side)
    bodyDy: number; bodySx: number; bodySy: number; bodyRot: number; // apply around the feet
    blinkBoost: number;                 // anticipation half-blink (0..1), add to eyesClosed
    cue: number;                        // index of the active cue
  };
};

/**
 * The acting state at time t (seconds). Pure + deterministic: same t → same face, every render.
 * facing: +1 = the character faces screen-right, −1 = screen-left (recoil goes the other way, lean goes forward).
 */
export function actingAt(t: number, fps: number, cues: Cue[], opts: ActingOptions & {facing?: number} = {}): ActingFrame {
  const holy = !!opts.holy, facing = opts.facing ?? 1, seed = opts.seed ?? 0;
  const list = cues.length ? [...cues].sort((a, b) => a[0] - b[0]) : [[-1, 'neutral'] as Cue];
  const frame = t * fps;
  const targets = list.map((c) => toVec(stateFor(c[1], c[2] ?? 1, holy)));
  // spring superposition: start at cue 0's state, add each change on its own spring from the frame of its word
  let v = targets[0].slice();
  let active = 0;
  for (let i = 1; i < list.length; i++) {
    const f0 = list[i][0] * fps;
    if (frame < f0 - 12) break;
    if (frame >= f0) active = i;
    const k = frame <= f0 ? 0 : spring({frame: frame - f0, fps, config: FACE_SPRING});
    if (k > 0) v = v.map((x, j) => x + (targets[i][j] - targets[i - 1][j]) * k);
  }
  const st = fromVec(v, stateFor(list[active][1], list[active][2] ?? 1, holy).pose);

  // ANTICIPATION micro-pose before each cue's word: a dip/squash, half-blink, head draws in (shock: 3 frames, deeper)
  let antic = 0, squashAmt = 0.025;
  for (let i = 1; i < list.length; i++) {
    const f0 = list[i][0] * fps;
    const isShock = list[i][1] === 'shock';
    const N = isShock ? 3 : opts.anticipation ?? ANTICIPATION_FRAMES;
    if (frame >= f0 - N && frame < f0 + 3) {
      const u = frame < f0 ? (frame - (f0 - N)) / N : 1 - (frame - f0) / 3;  // rise over N frames, release over 3
      const a = Math.sin(Math.max(0, Math.min(1, u)) * Math.PI / 2);
      if (a > antic) { antic = a; squashAmt = isShock && !holy ? 0.06 : 0.025; }
    }
  }

  // life layered on top: breathing, joy bounce, shiver, trembling pupils / mouth
  const ph = t * st.body.breathRate * 2 * Math.PI + seed;
  const breath = Math.sin(ph) * st.body.breathDepth;
  const bounce = st.body.bounce * Math.abs(Math.sin(t * Math.PI * 2.2 + seed)) * 7;
  const shiverX = st.body.shiver * noise1(t * 26, `sh${seed}`) * 2.2;
  const tremX = st.gaze.tremble * noise1(t * 18, `tx${seed}`) * 0.07, tremY = st.gaze.tremble * noise1(t * 21, `ty${seed}`) * 0.06;
  const mt = st.fx.mouthTremble * noise1(t * 14, `mt${seed}`) * 2.5;
  st.face = {...st.face, m: [st.face.m[0], st.face.m[1] + mt, st.face.m[2] + Math.max(0, mt) * 0.4, st.face.m[3]]};

  // head offset: recoil = away from the faced side and slightly up; drop = down. Anticipation draws the head in 3 px.
  const hx = -facing * st.head.recoil + shiverX * 0.5;
  const hy = -st.head.recoil * 0.35 + st.head.drop + st.body.slump * 6 + antic * 3;
  const sy = 1 - antic * squashAmt + breath * 0.006;
  return {
    ...st,
    out: {
      lookX: st.gaze.x * facing + tremX, lookY: st.gaze.y + tremY,
      pitch: st.head.pitch, tilt: st.head.tilt * facing + shiverX * 0.4,
      headOffset: [hx, hy],
      bodyDy: -st.body.rise + st.body.slump * 8 - bounce - breath * 1.5 + antic * 5,
      bodySx: 1 + antic * squashAmt * 0.6 + st.body.slump * 0.01, bodySy: sy - st.body.slump * 0.015,
      bodyRot: st.body.lean * facing + shiverX * 0.25,
      blinkBoost: antic * 0.55,
      cue: active,
    },
  };
}

/** hook form: reads the frame from Remotion (for components without a `t`). */
export const useActing = (cues: Cue[], opts: ActingOptions & {facing?: number} = {}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return actingAt(frame / fps, fps, cues, opts);
};

/* ------------------------------------------------ micro-details on the face ------------------------------------------------ */
/** Drawn INSIDE the rig's face group (head coordinates, so it follows turn/pitch). Hue-neutral shadows; tears/sweat are clear. */
export const FaceFx: React.FC<{fx: ActingState['fx']; t: number; skinShade?: string; seed?: number}> = ({fx, t, skinShade = '#B97A5C', seed = 0}) => {
  const Y = HEAD_Y;
  const out: React.ReactNode[] = [];
  if (fx.underEye > 0.02) [-1, 1].forEach((s) => out.push(
    <path key={`ue${s}`} d={`M ${s * 30} ${Y + 22} Q ${s * 50} ${Y + 34} ${s * 70} ${Y + 22}`} fill="none" stroke="#3A2A30" strokeWidth={7} strokeLinecap="round" opacity={0.28 * fx.underEye} />));
  if (fx.flush > 0.02) [-1, 1].forEach((s) => out.push(
    <ellipse key={`fl${s}`} cx={s * 72} cy={Y + 38} rx={30} ry={17} fill="#E05A4A" opacity={0.3 * fx.flush} />));
  if (fx.furrow > 0.02) out.push(
    <g key="fur" fill="none" stroke={skinShade} strokeWidth={4} strokeLinecap="round">
      <path d={`M -9 ${Y - 66} Q -12 ${Y - 56} -9 ${Y - 46} M 9 ${Y - 66} Q 12 ${Y - 56} 9 ${Y - 46}`} opacity={0.6 * fx.furrow} />
      {fx.furrow > 0.4 && <path d={`M -24 ${Y - 75} Q 0 ${Y - 80} 24 ${Y - 75}`} opacity={0.5 * (fx.furrow - 0.4) / 0.6} />}
    </g>);
  if (fx.nostril > 0.02) [-1, 1].forEach((s) => out.push(
    <path key={`no${s}`} d={`M ${s * 9} ${Y + 26} Q ${s * (17 + 4 * fx.nostril)} ${Y + 32} ${s * 10} ${Y + 40}`} fill="none" stroke={skinShade} strokeWidth={4} strokeLinecap="round" opacity={0.85 * fx.nostril} />));
  if (fx.glisten > 0.02) [-1, 1].forEach((s) => out.push(
    <path key={`gl${s}`} d={`M ${s * 34} ${Y + 18} Q ${s * 50} ${Y + 24} ${s * 66} ${Y + 18}`} fill="none" stroke="#FFFFFF" strokeWidth={3.5} strokeLinecap="round" opacity={0.75 * fx.glisten} />));
  if (fx.tears > 0.02) [-1, 1].forEach((s) => {
    const period = 2.6 + s * 0.4;
    const u = (((t + seed * 0.7 + (s > 0 ? 1.1 : 0)) % period) + period) % period / period; // a tear forms, rolls down the cheek, fades
    const ty = Y + 22 + u * 70 * fx.tears;
    out.push(<g key={`te${s}`} opacity={Math.min(1, fx.tears * 1.6) * (1 - u * 0.8)}>
      <path d={`M ${s * 52} ${Y + 22} Q ${s * 56} ${(Y + 22 + ty) / 2} ${s * 54} ${ty}`} fill="none" stroke="#CFE8F5" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
      <path d={`M ${s * 54} ${ty - 9} Q ${s * 54 - 6} ${ty + 2} ${s * 54} ${ty + 5} Q ${s * 54 + 6} ${ty + 2} ${s * 54} ${ty - 9} Z`} fill="#DDF1FA" stroke="#7FA9C4" strokeWidth={2} />
    </g>);
  });
  if (fx.sweat > 0.02) {
    const u = ((t * 0.45 + seed * 0.3) % 1 + 1) % 1;   // a drop beads at the temple and slides down
    const sy = Y - 46 + u * 60;
    out.push(<g key="sw" opacity={Math.min(1, fx.sweat * 1.4) * (u < 0.85 ? 1 : (1 - u) / 0.15)}>
      <path d={`M 100 ${sy - 14} Q 90 ${sy + 2} 100 ${sy + 8} Q 110 ${sy + 2} 100 ${sy - 14} Z`} fill="#E6F4FB" stroke="#6E9DBA" strokeWidth={2.5} />
      <circle cx={97} cy={sy} r={2.5} fill="#fff" />
    </g>);
  }
  return <g>{out}</g>;
};

/* ------------------------------------------------ the rig wrapper ------------------------------------------------ */
export type ActingPersonProps = PersonProps & {
  /** word-keyed emotion cues (optional when `performance` is given) */
  acting?: Cue[];
  /** Christ, the Theotokos, saints, angels → reverence guard */
  holy?: boolean;
  /** +1 faces screen-right (default; −1 if `flip`) */
  facing?: number;
  /** use the emotion's suggested arm pose when the scene sets no pose/poses/hands/hold (default true) */
  autoPose?: boolean;
  /** extra lookX/lookY added to the emotion's gaze (aim the eyes at what matters) */
  aim?: [number, number];
  /** optional last step on the face numbers (CharacterRig's biomechanical FACS layer: timed asymmetric brows, coupled lids, jaw) */
  facePost?: (face: FaceParams) => FaceParams;
  /** extra head offset in rig units added to the emotion's own (e.g. a flinch sinking the head into raised shoulders) */
  headAdd?: [number, number];
  /** opt-in PERFORMANCE LAYER (2026-12-16, src/engine/FacePerformance.tsx): nuanced FACS expressions, beats, flashes, look-at.
   *  When given it takes over from `acting` (which may then be omitted). Leave it out and nothing changes. */
  performance?: PerformanceInput;
  /** opt-in (Ultra T11): tears, wet eyes, sweat and flush from the face engines (FaceLife `fx`); the larger of this and the
   *  emotion's own value is drawn. Holy figures never sweat or flush here. */
  fxAdd?: Partial<ActingState['fx']>;
};

/** <Person> driven by the controller. Everything else (look, hold, hands, viseme, layer…) passes straight through. */
export const ActingPerson: React.FC<ActingPersonProps> = ({acting, holy, facing, autoPose = true, aim, facePost, headAdd, performance, fxAdd, ...p}) => {
  const {fps} = useVideoConfig();
  const frame = useCurrentFrame();
  const t = p.t ?? frame / fps;
  const dir = facing ?? (p.flip ? -1 : 1);
  const PF = performance ? performanceAt(t, fps, performance, {holy, facing: dir, seed: p.seed ?? 0}) : undefined;
  const A = PF ?? actingAt(t, fps, acting ?? [], {holy, facing: dir, seed: p.seed ?? 0});
  const o = A.out;
  // performance extras: FaceX on the face, head yaw, beat blinks, a frozen beat (no darts) and blink suppression (stunned)
  const face0: FaceParams = PF ? {...A.face, x: PF.x} : A.face;
  const perfProps = PF ? {
    turn: (p.turn ?? 0) + PF.perf.yaw * dir * (p.flip ? -1 : 1),
    ...(PF.perf.freeze > 0 || PF.perf.blinkSuppress > 0 ? {life: {...(p.life ?? {}),
      ...(PF.perf.freeze > 0 ? {dart: [(p.life?.dart?.[0] ?? 0) * (1 - PF.perf.freeze), (p.life?.dart?.[1] ?? 0) * (1 - PF.perf.freeze)] as [number, number]} : {}),
      ...(PF.perf.blinkSuppress > 0 ? {blink: (p.life?.blink ?? 0) * (1 - PF.perf.blinkSuppress)} : {})}} : {}),
  } : {};
  const x = p.x ?? 0, y = p.y ?? 0;
  const usePose = autoPose && !p.pose && !p.poses && !p.hands && !p.hold && A.pose;
  // Person mirrors lookX/turn itself when flipped — feed it values in its own (unflipped) frame
  const lx = (o.lookX + (aim?.[0] ?? 0) * dir) * (p.flip ? -1 : 1);
  // Ultra T15 (opt-in, life.handsGround): hands pinned to a place in the world are taken back through this body motion
  // (the rise, slump, lean and squash of the acting), so the body can act while the hand stays exactly on its object.
  const pinned = p.hands && p.life?.handsGround ? (() => {
    const fs_ = p.flip ? -1 : 1, a = (-o.bodyRot * Math.PI) / 180;
    const inv = (q: [number, number]): [number, number] => {
      const X = q[0] * fs_, Y = q[1] - o.bodyDy;
      return [((X * Math.cos(a) - Y * Math.sin(a)) / o.bodySx) * fs_, (X * Math.sin(a) + Y * Math.cos(a)) / o.bodySy];
    };
    return {hands: {l: inv(p.hands.l), r: inv(p.hands.r)}};
  })() : undefined;
  return (
    <g transform={`translate(${x} ${y + o.bodyDy * (p.scale ?? 1)}) rotate(${o.bodyRot}) scale(${o.bodySx} ${o.bodySy}) translate(${-x} ${-y})`}>
      <Person {...p} {...pinned} t={t} probeInfo={{holy: !!holy, ...p.probeInfo}}
        faceParams={facePost ? facePost(face0) : face0}
        faceExtras={<FaceFx fx={fxAdd ? {...A.fx, tears: Math.max(A.fx.tears, fxAdd.tears ?? 0), glisten: Math.max(A.fx.glisten, fxAdd.glisten ?? 0), sweat: holy ? 0 : Math.max(A.fx.sweat, fxAdd.sweat ?? 0), flush: holy ? 0 : Math.max(A.fx.flush, fxAdd.flush ?? 0)} : A.fx} t={t} skinShade={p.look.skinShade} seed={p.seed ?? 0} />}
        headOffset={[(o.headOffset[0] + (headAdd?.[0] ?? 0)) * (p.flip ? -1 : 1), o.headOffset[1] + (headAdd?.[1] ?? 0)]}
        lookX={Math.max(-1, Math.min(1, lx))} lookY={Math.max(-1, Math.min(1, o.lookY + (aim?.[1] ?? 0)))}
        pitch={(p.pitch ?? 0) + o.pitch} tilt={(p.tilt ?? 0) + o.tilt * (p.flip ? -1 : 1)}
        eyesClosed={Math.min(1, (p.eyesClosed ?? 0) + o.blinkBoost * (1 - A.face.lid[0]) + (PF ? PF.perf.blinkAdd * (1 - PF.perf.blinkSuppress) : 0))}
        pose={usePose ? (A.pose as Pose) : p.pose}
        {...perfProps}
      />
    </g>
  );
};
