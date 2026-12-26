/* LAMPSTAND — the ONE SWITCH for every rig upgrade the owner has approved (Ultra Upgrade T04, 2026-12-18).

   WHY: by December 2026 the rig had more than a dozen opt-in switches, set in four different places (the style context, the
   Look, a Person prop, `life`). New videos forgot some. Measured on 2026-12-18: Christmas, Santa and Goliath set
   `roundShoulders: true` on the LOOK, where the rig never reads it, so the round shoulders approved on 2026-12-14 were OFF
   in three videos; Goliath v3 also dropped `hairReal` and the clean beard on its soldiers.

   USE (every NEW Christian-channel scene):

     import {LampstandStyle, LampRig, lampLook, lampMannerisms} from '../engine/Lampstand';

     const PETER = lampLook(PETER_GOSPEL);                       // real hair + clean beard, once, where the cast is defined
     <LampstandStyle close={shotIsMCUorCloser}>                  // the style context: storybook face, true defined hands, real arms …
       <LampRig look={PETER} x={540} y={1500} scale={1.1} t={t} seed={7} turn={0.3} fl={PETER_LIFE} mann={PETER_MANN} wind={WIND} />
     </LampstandStyle>

   Everything here is OPT-IN by construction: nothing in this file is imported by an old video, so old videos render
   pixel-identical. When the owner approves a new upgrade, add it HERE (and to LAMPSTAND_APPROVED) — one place.
   `.claude/hooks/code_check.py` warns when a new Christian scene draws a rig without this file. */
import React from 'react';
import {CharacterRig} from './CharacterRig';
import {CharacterStyleContext, withCleanBeard, type Look, type Proportion} from '../characters/Person';
import {proportionOf, personProportion, ADULT_AGE, type ProportionName} from '../characters/Proportions';
import {makeFaceLife, type FaceLifePlan} from './face/FaceLife';
import {makeBlinkTrack, modesFromCues} from './face/BlinkModel';
import {mannerismAt, mannerismPlan, type MannerismPlan, type MannerismOpts} from './motion/Mannerisms';
import {restAt, type RestSpec} from './motion/RestAttitudes';
import {type Wind} from './secondary/WindField';
import {idleStance, sideBend, spineAdd, stanceAt, type StanceKey} from './motion/Spine';
import {gestureAt, type GestureFrame} from './motion/Gesture';
import type {PersonLife} from './life/ShotLife';
import {ownLife} from './life/OwnLife';
import {facingDeg, type Facing, solidHeadLife} from '../characters/SolidTurn';
import {solidCan} from '../characters/SolidBody';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {applyPhonemeMouth, mouthOf, type PhonemeMouth} from './face/PhonemeMouth';
import {wetColour, type ClothDrive, type ClothPose, type GarmentFabric} from './secondary/Garments';
import {useBodyBalance} from '../hooks/useBiomechanics';
import {kneelFramesFor} from './physics/TrueMotion';

/* ---------------- 1. the style context ---------------- */
/** Full-body and medium shots (a figure about 350–700 px tall): hands a touch larger so they read. */
export const LAMPSTAND_STYLE = {
  faceStyle: 'storybook' as const, headScale: 1.12, headStretch: [0.9, 1.1] as [number, number],
  eyeTurn: 'physical' as const,        // 2026-12-11 far eye narrows on a turn, no "second nose"
  hands: 'defined' as const,           // 2026-12-18 never mitten hands
  handModel: 'true' as const,          // 2026-12-18 true finger lengths, grips by object width
  handSize: 1.15,                      // 2026-12-18 full-body framing
  arms: 'real' as const,               // 2026-12-18 shoulder rises with the arm, no twin arms
  handDetail: 'auto' as const,         // 2026-12-19 a held prop no longer cuts the wrist; small hands drawn simpler (pass viewZoom = the camera zoom)
};
/** MCU and closer: hands at true size. */
export const LAMPSTAND_STYLE_CLOSE = {...LAMPSTAND_STYLE, handSize: 1.0};
/** REAL HANDS (owner 2026-12-21: "they look like wooden puppet hands ... make this a skill and new implementation for all
 *  people no more unrealistic hands"). The FLESH look of the true hand model: no ink line across the wrist (on a bare arm the
 *  hand is one piece of skin with the forearm), the lines between fingers in dark skin tone instead of black ink, one shadow
 *  tone per finger bone and on the palm, knuckle dimples and joint creases, a thinner outline, slimmer fingers. It is ON for
 *  every figure drawn through <LampstandStyle>. A video finished before this date passes `hands="classic"` so it renders
 *  exactly as it was. Skill: .claude/skills/real-hands/. Sheet: comps `FleshHandTest`, `FleshHandTest2`. */
export const LAMPSTAND_FLESH = {handLook: 'flesh' as const, handStock: 1.16};
export type LampstandStyleValue = typeof LAMPSTAND_STYLE;

/** pick the hand size from how tall the figure is on screen (px, feet to crown) */
export const lampStyleFor = (figurePx: number): LampstandStyleValue => (figurePx > 700 ? LAMPSTAND_STYLE_CLOSE : LAMPSTAND_STYLE);

/** TOP-TIER PEOPLE (2026-12-24): four looks that are BUILT and WAITING for the owner's yes (docs/decisions/PENDING_SWITCHES.md).
 *  Nothing uses them unless a scene asks: `<LampstandStyle gaze="read" shoes="formed" limbs="formed" rest="natural">`.
 *  This is all four at once, as style-context fields (the sheets use it). */
export const LAMPSTAND_PEOPLE2 = {gazeLook: 'read' as const, shoeLook: 'formed' as const, limbLook: 'formed' as const, restLook: 'natural' as const};

/** THE PEOPLE OF 2027 (the look stage, 2026-12-25; the owner: "use your best judgment and do what's best"). The looks that
 *  every NEW Christian video turns on with one word: `<LampstandStyle people="2027">`. Finished videos do not say the word
 *  and stay as they are. ONE LINE = ONE LOOK: to take a look back for every new video, delete its line here.
 *  With it, a new video also casts its unnamed people with `castRig2027(p)` (src/characters/Casting.ts) and gives each named
 *  man of its own a `hairLine` and a `beardCut` on his look. Sheets: comp `LookStage1Sheet`; report
 *  docs/research/CHARACTERS_2026-12/01_LOOK_REPORT.md. */
export const LAMPSTAND_PEOPLE_2027 = {
  proportion: 'grown' as const,   // T07: 2.8 heads in place of 2.44, so a man reads as a man (never 'adult' / 'tall': another style)
  face: 'grown' as const,         // new: brows nearer the eye, a smaller eye, a drawn nose, a jaw; a child is left alone
  shade: 'contact' as const,      // new: the head's shadow on the chest, the belt's shadow, a darker hem, folds as wedges
  shoulders: 'joined' as const,   // new: no outlined ball at the shoulder: the cap joins the chest while the arm hangs
  rest: 'calm' as const,          // P2, the calm form: free arms hang like a person's, never as mirror twins. A hand at the belt or
                                  // in the mantle only when a shot asks (rest={{attitude: 'gather' | 'sling'}}): two blind checks
                                  // read a hand at the belt as stomach ache when people simply stand
  gaze: 'read' as const,          // P1: the eye shows where it looks
  limbs: 'formed' as const,       // P4: an arm with an elbow point and a forearm that tapers
  shoes: 'legs' as const,         // P3 where the legs show: a shoe with a flat sole. Under a long robe the soft toe of today stays
  lashes: false as const,         // T08 without the lashes (women read as women, never as dolls)
  // --- life stage 2 (2026-12-25): how alive the people are ---
  legs: 'jointed' as const,       // a bare leg that WALKS has a thigh, a knee and a shin, and the shoe rolls from heel to toe. A leg
                                  // that stands, kneels or sits is the leg of before (0 pixels differ). Only under a short tunic
  life: 'own' as const,           // nobody is a statue: a person the scene gave no `alive` breathes at their own tempo, blinks from
                                  // their own card, rests the weight on one leg and shifts it now and then. The quiet layer only: no
                                  // hand habit, no nod, no look. For the dead: alive={false} or breathe={false}. For someone who lies,
                                  // sits or is carried in a turned <g>: alive="breath". Only a LampRig has it (not a BodyActor)
};
/** THE STEP OF 2027 (life stage 2, 2026-12-25): the longest step of a planned walk on the grown body, in rig units (0.43 m). Pass it
 *  to the walk planner on every new video: planRoute(..., {maxStep: LAMP_STEP_2027}). Picked on clips: 150 is a shuffle on the longer
 *  leg, 186 over-reaches on bare legs. */
export const LAMP_STEP_2027 = 172;

/** PREVIEW (decision sheets only; never in a video). A sheet that wraps a FINISHED shot in this provider sees that shot with a
 *  waiting switch turned on, without one character of the finished video being edited: `style` is merged into the style
 *  context of every <LampstandStyle> inside, `proportion` replaces its proportion, `rig` may change the props of every
 *  <LampRig> inside (add cloth, a stance, a turned body, a changed look). With no provider (every video) nothing happens. */
export type LampPreview = {
  style?: Partial<React.ContextType<typeof CharacterStyleContext>>;
  proportion?: ProportionName | Proportion;
  rig?: (p: LampRigProps) => LampRigProps;
};
export const LampstandPreviewContext = React.createContext<LampPreview | null>(null);

/** What `people="2027"` hands down to every <LampstandStyle> INSIDE it. Shared pieces open a plain <LampstandStyle> of their own
 *  (the crowd kit Crowd3D does, round every person): without this they fell back to the old body and the lashes, so the crowd
 *  stood beside the grown main people as toddlers (review of look stage 1, 2026-12-25). Null in every video that does not say
 *  the word, so nothing changes there. */
type PeopleSet = {proportion?: ProportionName | Proportion; gaze?: 'read' | false; shoes?: 'formed' | 'legs' | false; limbs?: 'formed' | false; rest?: 'natural' | 'calm' | false;
  lashes?: boolean; shade?: 'contact' | false; face?: 'grown' | false; shoulders?: 'joined' | false; legs?: 'jointed' | false; life?: 'own' | false; bodyTime?: 'aged' | false};
const LampstandPeopleContext = React.createContext<PeopleSet | null>(null);
/** Does this shot draw the grown people (`people="2027"`)? Asks what was HANDED DOWN first: a 3D set (Stylized3DEnvironment) puts a
 *  short style of its own round its characters, and `faceLook` is lost there, so the style alone answers no (2026-12-25). */
export const useGrownPeople = (): boolean => {
  const handed = React.useContext(LampstandPeopleContext), own = React.useContext(CharacterStyleContext).faceLook;
  return (handed ? handed.face : own) === 'grown';
};

/** `proportion` (Ultra T07, opt-in, waiting for the owner's pick): 'grown' | 'adult' | 'tall' or your own bundle. It changes how
 *  grown-up every figure inside reads (head against body, neck, shoulders, arms, hands, feet); LampRig keeps the figure's height.
 *  `gaze` / `shoes` / `limbs` / `rest` (top-tier people 2026-12-24, opt-in, waiting for the owner's yes): eyes that show where
 *  they look, a shoe with a flat sole, an arm with an elbow, free arms that rest like a person's (see Person.tsx
 *  CharacterStyleContext and motion/RestAttitudes.ts).
 *  `lashes={false}` (2026-12-24, opt-in): nobody inside is drawn with lashes, whatever their look says (the cast pack gives
 *  women and girls lashes; this is for an owner's "yes to the full cast, no lashes").
 *  `people="2027"` (the look stage, 2026-12-25): ONE word that turns on every look in LAMPSTAND_PEOPLE_2027 (below). Every
 *  NEW video writes it. A video can still say otherwise for one look: `proportion="storybook"`, `gaze={false}`,
 *  `shade={false}`, `face={false}`, `shoulders={false}`, `rest={false}`, `limbs={false}`, `shoes={false}`, `lashes` (= keep the lashes).
 *  The word is handed down: put it on ONE <LampstandStyle> round the whole shot and every <LampstandStyle> inside (a crowd from
 *  `crowdChars3`, a shared piece) draws the same people. A one-look answer on the outer one is handed down with it.
 *  `shade="contact"` and `face="grown"` are the two looks that stage built (see Person.tsx CharacterStyleContext). */
export const LampstandStyle: React.FC<{close?: boolean; figurePx?: number; proportion?: ProportionName | Proportion; hands?: 'flesh' | 'classic';
  people?: '2027'; gaze?: 'read' | false; shoes?: 'formed' | 'legs' | false; limbs?: 'formed' | false; rest?: 'natural' | 'calm' | false; lashes?: boolean;
  shade?: 'contact' | false; face?: 'grown' | false; shoulders?: 'joined' | false;
  /** stage 2 (2026-12-25; part of the word 2027, `legs={false}` takes it out): a bare leg with a real knee while it walks
   *  (thigh, knee, shin, a shoe that rolls from heel to toe). Only legs that show under a short tunic. Person.tsx `legLook`. */
  legs?: 'jointed' | false;
  /** stage 2 (2026-12-25; part of the word 2027, `life={false}` takes it out): nobody is a statue when the author forgets. A
   *  <LampRig> inside that gets no `alive` still has a quiet life of its own: breath, blinks, resting eyes, a slow head, the weight on
   *  the other leg now and then (src/engine/life/OwnLife.ts). No hand, no nod, no look, no face. It is ADDED to a typed head and eyes; it
   *  replaces `darts={false}` and `weight={false}` (a habit of our newest scenes); `breathe={false}` = dead, it stands down. Handed down. */
  life?: 'own' | false;
  /** stage 3 (2026-12-25; per shot, NOT part of the word 2027): `bodyTime="aged"` = every kneel inside takes the time the person's
   *  age needs (src/engine/physics/TrueMotion.ts `kneelFramesFor`), in two moves. Read by LampRig only. One person: `kneelFrames`. */
  bodyTime?: 'aged' | false; children: React.ReactNode}> = ({close, figurePx, proportion: proportion0, hands = 'flesh', people, gaze: gaze0, shoes: shoes0, limbs: limbs0, rest: rest0, lashes: lashes0, shade: shade0, face: face0, shoulders: shoulders0, legs: legs0, life: life0, bodyTime: bodyTime0, children}) => {
  const pv = React.useContext(LampstandPreviewContext);
  const base = figurePx !== undefined ? lampStyleFor(figurePx) : close ? LAMPSTAND_STYLE_CLOSE : LAMPSTAND_STYLE;
  // the bundle fills in only what the video did not say itself
  const handed = React.useContext(LampstandPeopleContext);
  const B: PeopleSet | null = people === '2027' ? LAMPSTAND_PEOPLE_2027 : handed;
  const proportion = proportion0 ?? B?.proportion, gaze = gaze0 ?? B?.gaze, shoes = shoes0 ?? B?.shoes, limbs = limbs0 ?? B?.limbs, rest = rest0 ?? B?.rest;
  const lashes = lashes0 ?? B?.lashes, shade = shade0 ?? B?.shade, face = face0 ?? B?.face, shoulders = shoulders0 ?? B?.shoulders, legs = legs0 ?? B?.legs, life = life0 ?? B?.life, bodyTime = bodyTime0 ?? B?.bodyTime;
  const pp = proportionOf(pv?.proportion ?? proportion);
  const pvStyle = pv?.style;
  const value = React.useMemo(() => {
    const v = pp && pp.name !== 'storybook' ? {...base, proportion: pp} : base;
    const w = hands === 'flesh' ? {...v, ...LAMPSTAND_FLESH} : v;
    if (!gaze && !shoes && !limbs && !rest && lashes !== false && !shade && !face && !shoulders && !legs && !life && !bodyTime && !pvStyle) return w;
    return {...w, ...(gaze ? {gazeLook: gaze} : {}), ...(shoes ? {shoeLook: shoes} : {}), ...(limbs ? {limbLook: limbs} : {}), ...(rest ? {restLook: rest} : {}), ...(lashes === false ? {noLashes: true} : {}),
      ...(shade ? {shadeLook: shade} : {}), ...(face ? {faceLook: face} : {}), ...(shoulders ? {shoulderLook: shoulders} : {}), ...(legs ? {legLook: legs} : {}), ...(life ? {lifeLook: life} : {}), ...(bodyTime ? {bodyTime} : {}), ...(pvStyle ?? {})};
  }, [base, pp, hands, gaze, shoes, limbs, rest, lashes, shade, face, shoulders, legs, life, bodyTime, pvStyle]);
  const styled = <CharacterStyleContext.Provider value={value}>{children}</CharacterStyleContext.Provider>;
  if (!B && !life) return styled;
  return <LampstandPeopleContext.Provider value={{proportion, gaze, shoes, limbs, rest, lashes, shade, face, shoulders, legs, life, bodyTime}}>{styled}</LampstandPeopleContext.Provider>;
};

/* ---------------- 2. the look ---------------- */
/** Apply the approved per-Look switches: real hair (never box hair, owner 2026-12-14) and, for bearded men, the clean facial
 *  hair (moustache distinct from the face, owner 2026-12-11). Call it once where the cast is defined. */
export const lampLook = <L extends Look>(look: L, o: {hairReal?: boolean; cleanBeard?: boolean} = {}): L => {
  const bearded = look.beard !== undefined && look.beard !== 'none';
  const withHair = (o.hairReal ?? true) ? ({...look, hairReal: true} as L) : look;
  return (o.cleanBeard ?? bearded) ? withCleanBeard(withHair) : withHair;
};

/* ---------------- 3. the rig ---------------- */
type RigP = React.ComponentProps<typeof CharacterRig>;
export type FaceLife = ReturnType<typeof makeFaceLife>;

export type LampRigProps = Omit<RigP, 'cloth'> & {
  /** the face engines (gaze, blinks, breath, AU face, continuous mouth) from `makeFaceLife({...})`. Give one to every face at
   *  MCU or closer, or about 90 px tall or more. */
  fl?: FaceLife;
  /** the same thing as a PLAN (Ultra T11): `face={{gaze, blink, breath, mouth, au, head}}` and the rig builds the engines
   *  itself (built once per plan object, so define the plan OUTSIDE the component, not inline). For two people talking use
   *  `conversation(...)` from face/Conversation.ts and pass its result as `fl`. */
  face?: FaceLifePlan;
  /** small unconscious movements while the hands are free, from `lampMannerisms(...)`. Anyone standing more than ~2 s. */
  mann?: MannerismPlan;
  /** the shot's ONE wind (`makeWind(...)`); the robe hem leans with it. `windAt` = the figure's screen x (defaults to `x`). */
  wind?: Wind;
  windAt?: number;
  /** THIS person's own body (Ultra T08, opt-in; spread `castRig(person)` from src/characters/Casting.ts to set all three):
   *  `age` in years (under 16 = a child's proportions and height), `heightK` height against the average adult (0.9–1.12),
   *  `headW` face width (0.92 narrow … 1.08 broad). */
  age?: number;
  heightK?: number;
  headW?: number;
  /** degrees of hem lean per unit of wind speed (default −1.3, as in Goliath v3) */
  hemGain?: number;
  /** BODIES THAT BEND (Ultra T06, waiting for the owner's yes, so OFF unless you ask for it): weight on one leg.
   *  'idle' = the person shifts from foot to foot by themself every few seconds (listeners, anyone waiting);
   *  a list = shifts at the moments you give (`[{at: 2.4, side: 'l'}]`, seconds, side = the foot that takes the weight).
   *  It replaces the old whole-body sway. Holy figures get a quieter version. Or pass `spine={…}` yourself. */
  stance?: 'idle' | StanceKey[];
  /** CLOTH THAT BEHAVES (Ultra T12, waiting for the owner's yes, so OFF unless you ask for it): the robe's skirt, the beard,
   *  long locks, mantle ends, veil tails and wide sleeves arrive late and settle. `true`, a fabric name, or options.
   *  The cloth reads the figure's HISTORY, so give what moves as functions of time: `motion={(t) => [x, y]}` for a figure that
   *  travels (not a changing `x`), the face plan (`fl` / `face`) for head moves, and `cloth={{track: (t) => ({yaw, feet})}}`
   *  for a turn or a planned walk. With `wind` it catches the shot's gusts. */
  cloth?: LampCloth;
  /** REST ATTITUDES (top-tier people 2026-12-24, waiting for the owner's yes, so OFF unless you ask for it): 'natural' = when
   *  the scene has given the arms nothing to do, they rest like a person's and never as mirror twins (one hand in front of
   *  the thigh, a hand holding the robe, a hand in the fold of the mantle; by `seed`). Or fix one:
   *  `rest={{attitude: 'sling', side: 'l'}}`. `false` switches it off for this figure when the style turned it on.
   *  It never touches a figure with `hands`, `hold`, a named pose or a walk; a back view only with the style's rest look on
   *  (`people="2027"`): then one hand hangs half hidden by the body, the other at the side. motion/RestAttitudes.ts. */
  rest?: RestSpec | false;
  /** ALIVE (stage 2, 2026-12-25, OFF unless you give it): this person's bundle from `shotLife({...})` (src/engine/life): the
   *  face, the looks, the breath and blinks at their own tempo, the held stance, the small habits and the talking hands, all
   *  from one personality card. Anything the scene passes itself (`fl`, `mann`, `stance`, `hands`, `spine`, `weight`) wins.
   *  Give the body a small base `turn` only (0 to 0.3): the look turns the head. Works with `flip` or with a plain turn.
   *  `alive={false}`: it stands still, for a statue, a painted figure or the dead: no own life, and no automatic breath, blink, eye
   *  dart, sway or weight shift either. `alive="breath"`: breath, blinks and eyes only, for someone who lies, sleeps, sits,
   *  or is carried inside a turned <g>: the rig cannot know that by itself. */
  alive?: PersonLife | 'breath' | false;
  /** THE MOUTH ON THE SOUND (stage 3, 2026-12-25; per speaker): this person's OWN heard words, as a plan from
   *  `makePhonemeMouth(track, {from, to})` (src/engine/face/PhonemeMouth.ts; the track is `src/data/<video>_phones.json`,
   *  made by `python tools/mouth_track.py`). The mouth lands on the sounds: shut on M B P, the lip on the teeth for F V,
   *  round for OO and W, a little early, shut in pauses and after the last sound. Give it ONLY to the person whose words are
   *  heard; everyone else gets nothing and stays shut. Several lines of one speaker in a shot: an array. With `says` the
   *  old `viseme` and `talking` are ignored. A holy speaker (`holy` on this rig) gets the small, calm mouth without teeth,
   *  whatever the plan asks (guarded in PhonemeMouth.ts, cases in qa_face.ts).
   *  Check: `python tools/qa_mouth.py <probe.json> --phones src/data/<video>_phones.json`. */
  says?: PhonemeMouth | PhonemeMouth[];
  /** TURNED VIEWS (stage 7, 2026-12-26, the owner's yes; OFF unless you give it): which way this person is turned, in one
   *  word or as an angle. 'front' = toward us (0), 'threeQuarterRight' (34), 'right' = profile, the face toward the
   *  picture's right (90), 'awayRight' = three quarters from behind (138), 'away' = seen from behind (180), and the same
   *  to the left. A number is degrees: 0 front, 90 profile right, 180 from behind, negative = to the left.
   *  It draws the SOLID turned body (`yawStyle="solid"`, src/characters/SolidTurn.ts): a body with a chest, a back and a
   *  side, arms that hang, shoes that point the way the feet point. Do not combine it with `flip`, `back` or `turn`.
   *  `turnedHead`: the head alone looks another way (kept within 75 degrees of the body).
   *  Which angles are good and which are weak: docs/research/CHARACTERS_2026-12/07_TURN_REPORT.md. */
  turned?: Facing;
  turnedHead?: Facing;
};
export type LampCloth = boolean | GarmentFabric | {
  fabric?: GarmentFabric;
  /** 0..1 soaked through: darker, heavier, clings */
  wet?: number;
  /** seconds: the start of the shot (before it the cloth hangs at rest). Default 0. */
  t0?: number;
  /** 'far' = one lean for the whole skirt (figures under about 300 px tall get it by themselves) */
  detail?: 'full' | 'far';
  bands?: number; gain?: number;
  /** extra history as a PURE function of time: `yaw` (degrees) for a turn, `feet`, `hands`, `drop`, `lean`, `head` */
  track?: (t: number) => Partial<ClothPose>;
};
/** Darker cloth for a soaked figure (skin, hair and metal untouched). */
export const wetLook = <L extends Look>(look: L, k: number): L => {
  if (!(k > 0)) return look;
  const out: Record<string, unknown> = {...look};
  for (const f of ['robe', 'sleeveColor', 'headColor', 'headShade', 'phelonion', 'melote', 'stripes'] as const) {
    const v = (look as Record<string, unknown>)[f];
    if (typeof v === 'string') out[f] = wetColour(v, k);
  }
  return out as L;
};
const SIG_T = [0, 0.9, 2.3, 4.1, 7.7, 13.1, 24.7, 41.3];
const hashStr = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };

/** CharacterRig with every approved switch on:
 *  round shoulders · true 3/4 head on any turn · inertial pose blending (no hand pops) · elbows kept at the sides when the
 *  hands are placed explicitly · the face engines · mannerisms · the shared wind on the hem.
 *  Every one can still be overridden by passing the prop yourself (e.g. `turnMode="slide"`, `elbowsAtSides={false}`). */
const FL_CACHE = new WeakMap<object, FaceLife>();
const flOf = (plan: FaceLifePlan): FaceLife => {
  let v = FL_CACHE.get(plan);
  if (!v) { v = makeFaceLife(plan); FL_CACHE.set(plan, v); }
  return v;
};
/** Ultra T11: a face played with `performance` (and no face engines) gets blinks that FIT the feeling - slow in grief,
 *  none through terror or awe, quick when anxious - instead of the rig's neutral timer. Built once per cue list. */
const PB_CACHE = new WeakMap<object, Map<string, ReturnType<typeof makeBlinkTrack>>>();
const perfBlinks = (perf: NonNullable<RigP['performance']>, seed: number, holy: boolean) => {
  const cues = (Array.isArray(perf) ? perf : perf.cues) as [number, string, number?][];
  let m = PB_CACHE.get(perf as object);
  if (!m) { m = new Map(); PB_CACHE.set(perf as object, m); }
  const key = `${seed}|${holy}`;
  let tr = m.get(key);
  if (!tr) { tr = makeBlinkTrack({seed: `pb${seed}`, modes: modesFromCues(cues), ...(holy ? {rateScale: 0.8} : {})}); m.set(key, tr); }
  return tr;
};

/** TURNED VIEWS: what does not go together with `turned` is said out loud, once (it draws, but not what was meant) */
const warned = new Set<string>();
const warnOnce = (m: string) => { if (!warned.has(m)) { warned.add(m); console.warn(`LampRig: ${m}`); } };
const turnedWarn = (p: LampRigProps, grown: boolean) => {
  const q = p as unknown as Record<string, unknown>;
  const bad = ['flip', 'back', 'turn', 'yaw', 'bodyYaw'].filter((k) => q[k] !== undefined && q[k] !== false && q[k] !== 0);
  if (bad.length) warnOnce(`turned together with ${bad.join(', ')}: use turned alone (and turnedHead for the head).`);
  if (!grown) warnOnce('turned outside <LampstandStyle people="2027">: the turned drawing is made for the people of 2027 only.');
  if (!solidCan(p.look)) warnOnce('turned on a garment that has no turned drawing yet (armour, vestments, a kilt, modern clothes): the old turned body is drawn. Do not use it.');
};

export const LampRig: React.FC<LampRigProps> = (propsIn) => {
  const pv = React.useContext(LampstandPreviewContext);
  const {age, heightK, headW, turned, turnedHead, ...rest0} = pv?.rig ? pv.rig(propsIn) : propsIn;
  // TURNED VIEWS (opt-in `turned`): one word or an angle becomes the body's angle, the head's angle and the solid style
  const rest = turned === undefined ? rest0 : {...rest0, bodyYaw: facingDeg(turned), yaw: turnedHead === undefined ? facingDeg(turned) : facingDeg(turnedHead), yawStyle: 'solid' as const};
  const styleNow = React.useContext(CharacterStyleContext);
  if (turned !== undefined) turnedWarn(propsIn, styleNow.faceLook === 'grown'); else if (turnedHead !== undefined) warnOnce('turnedHead does nothing without turned.');
  // With the grown look (faceLook 'grown' = the people of 2027) a CHILD is built on the storybook body, not on the grown one:
  // a child's head is big and round, and a blind check read the child on the grown body as a shrunken adult.
  const childStory = age !== undefined && age < ADULT_AGE && styleNow.faceLook === 'grown';
  const own = React.useMemo(() => personProportion(childStory ? undefined : styleNow.proportion, {age, heightK, headW}), [styleNow.proportion, childStory, age, heightK, headW]);
  const value = React.useMemo(() => ({...styleNow, proportion: own}), [styleNow, own]);
  if (own === styleNow.proportion) return <LampRigInner {...rest} ownAge={age} />;
  return <CharacterStyleContext.Provider value={value}><LampRigInner {...rest} ownAge={age} /></CharacterStyleContext.Provider>;
};
/** the hand on the side a person faces does the talking: a gesture plan is written for someone who faces the rig's own right, so
 *  it is mirrored for a person who faces the other way without `flip` (used by `alive` only) */
const facedHand = (g: GestureFrame, own: number): GestureFrame => (own > 0 ? g : {...g, hands: {l: [-g.hands.r[0], g.hands.r[1]], r: [-g.hands.l[0], g.hands.l[1]]},
  handShape: {l: g.handShape.r, r: g.handShape.l}, palmOut: {l: g.palmOut.r, r: g.palmOut.l}});
/** does this person wear a draped outer garment a hand can rest in? (allows the `sling` rest attitude) */
const wearsMantle = (look: Look): boolean => !!look.himation || look.head === 'mantle' || !!look.phelonion || !!look.melote;
const LampRigInner: React.FC<Omit<LampRigProps, 'age' | 'heightK' | 'headW'> & {ownAge?: number}> = ({fl: flIn, face, mann: mannP, wind, windAt, hemGain = -1.3, stance: stanceP, cloth: clothIn, rest: restIn, alive: aliveIn, says, ownAge, ...p0}) => {
  const alive = aliveIn && aliveIn !== 'breath' ? aliveIn : undefined;
  const frameNow = useCurrentFrame();
  const mannIn = mannP ?? alive?.mann, stance = stanceP ?? alive?.stance;
  const {fps} = useVideoConfig();
  const styleNow = React.useContext(CharacterStyleContext);
  // REST ATTITUDES (opt-in): only when the scene has given the arms nothing to do
  const restSpec: RestSpec | undefined = restIn === false ? undefined : restIn ?? (styleNow.restLook === 'natural' ? 'natural' : styleNow.restLook === 'calm' || alive ? {attitude: 'hang'} : undefined);
  const restFree = !!restSpec && !p0.hands && !p0.hold && !p0.elbows && !p0.trueHand && !p0.poses && (p0.pose === undefined || p0.pose === 'idle') && !p0.walking && !p0.life?.feet
    && !((p0.hang ?? 0) > 0) && (p0.layer === undefined || p0.layer === 'all') && (!p0.back || !!styleNow.restLook) && !p0.armsBehind;
  const restO = restFree ? {seed: p0.seed ?? 0, holy: !!p0.holy, mantle: wearsMantle(p0.look), build: (p0.build ?? 1) * (styleNow.proportion?.build ?? 1), ...(typeof restSpec === 'object' ? restSpec : {}), ...(p0.back ? {back: true} : {})} : null;
  // a mannerism starts from the attitude and returns to it
  const mann = mannIn && restO ? {...mannIn, rest: (tt: number) => restAt(tt, restO).hands} : mannIn;
  const viewZoom = styleNow.viewZoom ?? 1, fitK = styleNow.proportion?.fit ?? 1;
  const fl = flIn ?? (face ? flOf(face) : alive?.fl);
  const co: Exclude<LampCloth, boolean | string> | null = clothIn ? (clothIn === true ? {} : typeof clothIn === 'string' ? {fabric: clothIn} : clothIn) : null;
  // planned feet (life.feet) are given in the units of the `scale` the scene passes; a figure with its own size (a child,
  // a tall man, a proportion bundle) is drawn fitK times that, so its feet are converted here or a planted foot would slide
  // by the difference (found by tools/qa_walk.ts on a child of four, Ultra T13)
  const ft = p0.life?.feet;
  const feetFit = ft && fitK !== 1 ? {...ft, l: {...ft.l, fwd: ft.l.fwd / fitK, lift: ft.l.lift / fitK, ...(ft.l.dy !== undefined ? {dy: ft.l.dy / fitK} : {})},
    r: {...ft.r, fwd: ft.r.fwd / fitK, lift: ft.r.lift / fitK, ...(ft.r.dy !== undefined ? {dy: ft.r.dy / fitK} : {})},
    ...(ft.swing ? {swing: {l: [ft.swing.l[0] / fitK, ft.swing.l[1] / fitK] as [number, number], r: [ft.swing.r[0] / fitK, ft.swing.r[1] / fitK] as [number, number]}} : {}),
    hipBob: ft.hipBob !== undefined ? ft.hipBob / fitK : undefined} : ft;
  const p1 = fitK !== 1 ? {...p0, scale: (p0.scale ?? 1) * fitK, ...(ft ? {life: {...p0.life, feet: feetFit}} : {})} : p0;            // a proportion bundle keeps the figure's height
  const p = co?.wet ? {...p1, look: wetLook(p1.look, co.wet)} : p1;
  // BODY TIME (opt-in per shot, stage 3): a kneel takes the frames this age needs; a scene's own `kneelFrames` wins
  const kneelN = p.kneelFrames ?? (styleNow.bodyTime === 'aged' && p.pose === 'kneel' ? kneelFramesFor(ownAge) : undefined);
  // CLOTH: the figure's history as a pure function of time. Only things that ARE functions of time go in (the path, the
  // face plan, the mannerism plan, the kneel); a number that the scene changes from frame to frame cannot be read back.
  let clothDrive: ClothDrive | undefined;
  if (co) {
    const s = p.scale ?? 1, qx = Math.round((p.x ?? 0) / 120) * 120, qy = Math.round((p.y ?? 0) / 120) * 120;
    const kneelF = p.pose === 'kneel' ? (p.actionAt ?? 0.3) * fps : undefined;
    const track = (tt: number): ClothPose => {
      const [x, y] = p.motion ? p.motion(tt) : [qx, qy];
      const ff = fl?.at(tt), mm = mann && !p.hands ? mannerismAt(tt, mann) : null;
      const pose: ClothPose = {x, y, s,
        head: {rot: (ff?.tilt ?? 0) + (mm?.tilt ?? 0) + (ff?.turn ?? 0) * 3, dx: ff?.headAdd?.[0] ?? 0, dy: ff?.headAdd?.[1] ?? 0},
        ...(mm?.hands ? {hands: mm.hands} : restO ? {hands: restAt(tt, restO).hands} : {}),
        ...(kneelF !== undefined ? {drop: useBodyBalance(tt * fps, fps, 'kneel', kneelF, kneelN ? {stanceFrames: kneelN} : {}).bodyDy} : {})};
      return co.track ? {...pose, ...co.track(tt)} : pose;
    };
    const sig = hashStr(JSON.stringify([SIG_T.map((tt) => { const q = track(tt); return [Math.round(q.x), Math.round(q.y), q.yaw ?? 0, q.drop ?? 0, q.head?.rot ?? 0, q.feet?.l ?? 0, q.hands?.l ?? 0].map((v) => (typeof v === 'number' ? Math.round(v * 10) : v)); }),
      wind?.spec ?? 0, co.fabric ?? 0, co.wet ?? 0, co.t0 ?? 0, co.bands ?? 0, co.gain ?? 1, !!p.flip, !!p.holy, p.seed ?? 0, p.look.robe, p.look.short ?? 0, p.look.head ?? 0]));
    const tall = 700 * s * viewZoom;
    clothDrive = {key: sig, track, wind, fabric: co.fabric, wet: co.wet, t0: co.t0, fps, holy: !!p.holy, flip: !!p.flip,
      detail: co.detail ?? (tall < 300 ? 'far' : 'full'), bands: co.bands, gain: co.gain};
  }
  // OWN LIFE (opt-in `life="own"`): only where the scene gave no `alive` and no face engines. Someone who walks, kneels, hangs, holds
  // something or has any typed pose gets breath and blinks only: the rest of the body belongs to what they do. A person who lies or sits
  // because the SCENE turned them (a rotated <g>) looks like a standing one from here: the scene says alive="breath".
  // `breathe={false}` is how our scenes say "dead" (Goliath): own life stands down altogether.
  const ownL = styleNow.lifeLook === 'own' && (aliveIn === undefined || aliveIn === 'breath') && p0.breathe !== false && !fl ? ownLife({seed: p0.seed ?? 0, age: ownAge, holy: !!p0.holy}, p0.t ?? 0) : null;
  const stands = !!ownL && aliveIn !== 'breath' && !p0.walking && !p0.life?.feet && !p0.motion && !p0.hold && !p0.poses && (p0.pose === undefined || p0.pose === 'idle') && !((p0.hang ?? 0) > 0) && !p0.hideBelow && (p0.layer === undefined || p0.layer === 'all');
  // eyes that close (sleep, prayer) quiet the head and the weight with them, softly: a sleeper only breathes
  const awake = 1 - Math.max(0, Math.min(1, p0.eyesClosed ?? 0));
  const ownT = p0.t ?? 0, ownH0 = ownL && stands ? ownL.head(ownT) : null;
  const ownH = ownH0 ? {turn: ownH0.turn * awake, pitch: ownH0.pitch * awake, tilt: ownH0.tilt * awake} : null;
  // a typed turn that is already at its end (1) hides anything added past it: the drift is folded back, so that head lives too
  const ownTurn = (d: number) => { const a = p0.turn ?? 0, v = a + d; return Math.abs(a) > 1 ? v : v > 1 ? 2 - v : v < -1 ? -2 - v : v; };
  // the weight: not under typed hands (a hand on a jar must stay there), bare legs (it looked like tipping over) or a turned view (the arms slide)
  const ownW = ownL && stands && !stance && !p0.spine && !p0.hands && !p0.look.short && p0.yaw === undefined && !p0.weight ? stanceAt(awake < 1 ? ownL.stance.map((q) => ({...q, k: (q.k ?? 1) * awake})) : ownL.stance, ownT, {holy: !!p0.holy, dur: ownL.dur, fps}) : null;
  const ownBody = ownL ? ownL.body(ownT) : null;
  // a `performance` face has blinks that fit its feeling, and `blinks={false}` says the scene does them itself: then none from here
  const ownBlink = !!ownBody && !p0.performance && p0.blinks !== false;
  const ownLife0 = ownBody ? {breathValue: ownBody.breathValue, ...(ownBlink ? {blink: ownBody.blink} : {}), ...(ownL && stands && !p0.performance ? {dart: ownL.eyes(ownT)} : {})} : {};
  const f = fl?.at(p.t);
  const m = mann ? mannerismAt(p.t, mann) : null;
  const hemLag = wind && !co ? hemGain * wind.speed(p.t, windAt ?? (typeof p.x === 'number' ? p.x : 0)) : undefined;
  // THE DEAD, A STATUE: `alive={false}`, or `breathe={false}` inside life="own". `breathe={false}` alone still leaves the rig's small
  // built-in breath and its idle sway, so chest, lids, eyes and sway are held here (`life.still`). Someone who only breathes does not sway.
  const still = aliveIn === false || (styleNow.lifeLook === 'own' && aliveIn === undefined && !fl && p0.breathe === false);
  const stillLife = still ? {...(p0.breathe === true ? {} : {breathValue: 0}), blink: 0, dart: [0, 0] as [number, number], still: true} : aliveIn === 'breath' ? {still: true} : {};
  const life = {poseBlend: 'inertial' as const, ...(hemLag !== undefined ? {hemLag} : {}), ...stillLife, ...ownLife0, ...(f?.life ?? {}), ...(p.life ?? {})};
  // a mannerism only takes the hands when the scene has not placed them; a rest attitude holds them the rest of the time
  const rf = restO ? restAt(p.t ?? 0, restO) : null;
  // (from behind the calm hang holds: an arm that goes to the face or the chest is on the far side of the body)
  const mp: Partial<RigP> = m && !p.hands && m.hands && !(rf && p.back) ? {hands: m.hands, handShape: rf ? {l: m.handShape?.l ?? rf.handShape.l, r: m.handShape?.r ?? rf.handShape.r} : m.handShape, palmOut: m.palmOut,
      ...(m.handPlan ? {trueHand: {...(rf?.trueHand ?? {}), ...(m.handPlan.l ? {l: {plan: m.handPlan.l}} : {}), ...(m.handPlan.r ? {r: {plan: m.handPlan.r}} : {})}} : {})}
    : rf ? {hands: rf.hands, handShape: rf.handShape, ...(rf.trueHand ? {trueHand: rf.trueHand} : {})} : {};
  // from behind the hand in front of the thigh is on the far side: the body is drawn over its inner half,
  // the arm down to the elbow stays in front (a person with talking hands keeps both arms in front: they may lift at any moment)
  if (rf && p.back && !alive?.gestures) Object.assign(mp, {armsBehind: {[rf.acts]: 'fore'}, elbows: {[rf.acts]: rf.elbow}});
  // ALIVE: the bundle also brings talking hands, a lean, and the parts of a mannerism that were dropped before
  const own = alive ? alive.facing * (p.flip ? -1 : 1) : 1;                    // the faced side, in the rig's own frame
  const gp = alive?.gestures, tn = p.t ?? 0;
  const g = gp && !p.hands && gp.cues.some((c) => tn > c.at - 1.4 && tn < c.end + 1.4) ? facedHand(gestureAt(gp, tn), own) : null;
  if (g && gp) {
    // the plan's hands rest at one fixed place and the person's own drift a little: add only what the gesture moves
    const g0 = facedHand(gestureAt(gp, -1e3), own).hands, add = (k: 'l' | 'r'): [number, number] => { const h = rf?.hands[k] ?? g0[k]; return [h[0] + g.hands[k][0] - g0[k][0], h[1] + g.hands[k][1] - g0[k][1]]; };
    const away = (['l', 'r'] as const).some((k) => Math.hypot(g.hands[k][0] - g0[k][0], g.hands[k][1] - g0[k][1]) > 0.5);
    if (away) { for (const k of Object.keys(mp)) delete (mp as Record<string, unknown>)[k]; 
      // a hand keeps its hanging shape (thumb toward the body) until it has left the side
      const up = (k: 'l' | 'r') => Math.hypot(g.hands[k][0] - g0[k][0], g.hands[k][1] - g0[k][1]) > 34, hangTH = (k: 'l' | 'r') => (up(k) ? undefined : (rf?.trueHand as {l?: object; r?: object} | undefined)?.[k] ?? {kind: 'relaxed', roll: 30});
      Object.assign(mp, {hands: {l: add('l'), r: add('r')}, handShape: {l: up('l') ? g.handShape.l : 'relaxed', r: up('r') ? g.handShape.r : 'relaxed'}, palmOut: {l: up('l') && g.palmOut.l, r: up('r') && g.palmOut.r},
        trueHand: {...(up('l') ? {} : {l: hangTH('l')}), ...(up('r') ? {} : {r: hangTH('r')})}}); }
  }
  // the elbow LEADS a small habit of the hands by three frames: it is solved for where the hand will be (Person.tsx `armLead`)
  const handsNow = (mp as {hands?: unknown}).hands;
  if (alive && mann && restO && !p.hands && !p.back && handsNow && (handsNow === m?.hands || handsNow === rf?.hands))
    Object.assign(mp as object, {armLead: mannerismAt(tn + 0.1, mann).hands ?? restAt(tn + 0.1, restO).hands});
  let leanDeg = alive ? (m?.lean ?? 0) + (g?.lean ?? 0) * own : 0;
  if (alive?.lean) for (const [at, deg] of alive.lean) { const u = Math.max(0, Math.min(1, ((tn - at) * alive.card.tempo) / 1.1)); leanDeg += deg * own * u * u * u * (u * (6 * u - 15) + 10); }
  const aliveSpine = alive && !p.spine && !p.walking && (stance || leanDeg || m?.dx) ? spineAdd(
    stance ? (stance === 'idle' ? idleStance(tn, p.seed ?? 0, {holy: !!p.holy}) : stanceAt(stance, tn, {holy: !!p.holy, dur: stanceP ? undefined : alive.stanceDur, fps})) : null, leanDeg ? sideBend(leanDeg) : null, m?.dx ? {shift: m.dx} : null) : undefined;
  // `hipDx` is for the measuring tool only: the probe's hip points do not know that the spine moved the hips
  const aliveBody = alive && !p.spine && !p.walking ? {weight: false, ...(aliveSpine ? {spine: aliveSpine, probeInfo: {hipDx: aliveSpine.shift ?? 0}} : {})} : {};
  if (alive && m?.armsBehind && (mp as {hands?: unknown}).hands === m.hands) Object.assign(mp, {armsBehind: m.armsBehind});
  const base = {
    // (a typed prop still wins)
    ...(still ? {breathe: false, blinks: false, darts: false, weight: false} : aliveIn === 'breath' ? {weight: false} : {}),
    roundShoulders: true,
    ...(kneelN ? {kneelFrames: kneelN} : {}),
    turnMode: 'threeQuarter' as const,
    armSolve: 'natural' as const,
    // also when a mannerism places the hands (hand to chin, scratch by the ear): the rig audit caught the elbow folding 83 units
    // into the chest there (2026-12-18)
    ...((p.hands || mp.hands) && !p.elbows ? {elbowsAtSides: true} : {}),
    // a bending body carries the weight shift itself: the old whole-figure sway is switched off with it
    ...(stance && !p.spine ? {spine: stance === 'idle' ? idleStance(p.t, p.seed ?? 0, {holy: !!p.holy}) : stanceAt(stance, p.t, {holy: !!p.holy})} : {}),
    ...(stance || p.spine ? {weight: false} : {}),
    ...(clothDrive ? {cloth: clothDrive} : {}),
    ...aliveBody,
    ...(ownW ? {spine: ownW, weight: false, probeInfo: {hipDx: ownW.shift ?? 0}} : {}),
  };
  const pitch = (p.pitch ?? 0) + (m?.pitch ?? 0), tilt = (p.tilt ?? 0) + (m?.tilt ?? 0);
  // THE MOUTH ON THE SOUND (opt-in `says`): the speaker's own sounds are written into the finished face last. Without `says`
  // this is an empty object and nothing changes.
  const sayNow = says ? mouthOf(says, p.t ?? frameNow / fps, !!p.holy) : undefined;
  const say = sayNow ? {
    mouthPost: (face: Parameters<typeof applyPhonemeMouth>[0]) => applyPhonemeMouth(face, sayNow.m, {holy: sayNow.holy, teeth: sayNow.teeth}),
    viseme: undefined, talking: false,
    probeInfo: {...((base as {probeInfo?: Record<string, unknown>}).probeInfo ?? {}), ...(p.probeInfo ?? {}), says: sayNow.m.says ? 1 : 0,
      mj: Math.round(sayNow.m.jaw * 1000) / 1000, mp: Math.round(Math.max(sayNow.m.press, sayNow.m.tuck) * 1000) / 1000, mr: Math.round(sayNow.m.round * 1000) / 1000, ms: sayNow.m.sound},
  } : {};
  if (!f || !fl) {
    // performance-driven blinks (only when the scene has not set blinks itself)
    const pb = p.performance && p.blinks === undefined && p.life?.blink === undefined ? perfBlinks(p.performance, p.seed ?? 0, !!p.holy).at(p.t ?? 0) : undefined;
    if (ownL) return <CharacterRig {...base} {...p} {...mp} pitch={pitch + (ownH?.pitch ?? 0)} tilt={tilt + (ownH?.tilt ?? 0)} {...(ownH && p.yaw === undefined ? {turn: ownTurn(ownH.turn)} : ownH && p.yaw !== undefined && p.yawStyle === 'solid' ? solidHeadLife(p.yaw, p.bodyYaw, ownH.turn) : {})}
      breathe={false} {...(stands && !p.performance ? {darts: false} : {})} {...(ownBlink ? {blinks: false} : {})} {...(ownW ? {weight: false} : {})} {...(pb ? {blinks: false, life: {...life, blink: pb.closure}} : {life})} {...say} />;
    return <CharacterRig {...base} {...p} {...mp} pitch={pitch} tilt={tilt} {...(pb ? {blinks: false, life: {...life, blink: pb.closure}} : {life})} {...say} />;
  }
  if (alive && fl === alive.fl) {
    return (
      <CharacterRig {...base} facing={alive.facing} {...p} {...mp} {...fl.rigFlags} acting={[[-1, 'neutral', 0.3]] as RigP['acting']}
        aim={m ? [f.aim[0] + m.lookX * own, f.aim[1] + m.lookY] : f.aim} turn={(p.turn ?? 0) + f.turn * own} pitch={pitch + f.pitch} tilt={tilt + f.tilt}
        headAdd={g ? [f.headAdd[0], f.headAdd[1] + g.headOffset[1]] : f.headAdd} facePost={f.facePost} life={life}
        {...(f.fx ? {fxAdd: f.fx} : {})} {...(f.lookSplit ? {lookSplit: f.lookSplit} : {})} {...say} />
    );
  }
  return (
    <CharacterRig {...base} {...p} {...mp} {...fl.rigFlags} acting={[[-1, 'neutral', 0.3]] as RigP['acting']} aim={f.aim}
      turn={(p.turn ?? 0) + f.turn} pitch={pitch + f.pitch} tilt={tilt + f.tilt} headAdd={f.headAdd} facePost={f.facePost} life={life}
      {...(f.fx ? {fxAdd: f.fx} : {})} {...(f.lookSplit ? {lookSplit: f.lookSplit} : {})} {...say} />
  );
};

/** a mannerism plan that knows this rig has real arms and round shoulders. Use the SAME seed as the LampRig. */
export const lampMannerisms = (seed: number, from: number, to: number, o: Partial<MannerismOpts> = {}): MannerismPlan =>
  mannerismPlan({seed, from, to, armsReal: true, roundShoulders: true, ...o});

/* ---------------- 4. what is in the switch, and what is waiting ---------------- */
export const LAMPSTAND_APPROVED: {what: string; where: string; since: string}[] = [
  {what: 'storybook face, head 1.12, oval head', where: 'style', since: '2026-11-30'},
  {what: 'true 3/4 head on turns (turnMode threeQuarter)', where: 'LampRig', since: '2026-12-10'},
  {what: 'physical eye foreshortening on turns', where: 'style', since: '2026-12-11'},
  {what: 'clean facial hair on bearded men', where: 'lampLook', since: '2026-12-11'},
  {what: 'elbows at the sides with explicit hands', where: 'LampRig', since: '2026-12-11'},
  {what: 'real hair (never box hair)', where: 'lampLook', since: '2026-12-14'},
  {what: 'round shoulders, arms leave the body at the torso edge', where: 'LampRig', since: '2026-12-14'},
  {what: 'defined hands (never mittens)', where: 'style', since: '2026-12-18'},
  {what: 'true hand model, hand size 1.15 full-body / 1.0 close', where: 'style', since: '2026-12-18'},
  {what: 'real arms (shoulder rises with the arm, no twin arms)', where: 'style', since: '2026-12-18'},
  {what: 'inertial pose blending (no hand pops)', where: 'LampRig', since: '2026-12-18'},
  {what: 'face engines: gaze, blinks, breath, AU face, continuous mouth', where: 'LampRig fl=', since: '2026-12-18'},
  {what: 'mannerisms while the hands are free', where: 'LampRig mann=', since: '2026-12-18'},
  {what: 'one wind per shot on the robe hem', where: 'LampRig wind=', since: '2026-12-18'},
  {what: 'natural arm solver: elbows at the sides for NAMED poses too, free hand hangs relaxed, hand stops at the face edge', where: 'LampRig armSolve=', since: '2026-12-18'},
  {what: 'hand detail by size: a held prop never cuts the wrist, small hands get thicker lines and fewer details (a fix under the defined-hands rule)', where: 'style handDetail', since: '2026-12-19'},
  {what: 'real hands (the flesh look): no wrist line on a bare arm, skin-tone finger lines, shaded finger bones and palm, slimmer fingers', where: 'LampstandStyle (hands="classic" pins a finished video)', since: '2026-12-21'},
];
/** THE PEOPLE OF 2027 (look stage 1, decided 2026-12-25 under the owner's "do whatever else you need without my permission").
 *  APPROVED for every NEW video, and switched on by ONE word: <LampstandStyle people="2027">. One line of
 *  LAMPSTAND_PEOPLE_2027 = one look; delete that line to take the look back. Finished videos do not say the word.
 *  Reasons, one each: docs/decisions/PENDING_SWITCHES.md. (A list of its own, because the golden sheet LampstandSwitchTest
 *  prints how long LAMPSTAND_APPROVED is, and a finished sheet must not change.) */
export const LAMPSTAND_2027: {what: string; where: string; since: string}[] = [
  {what: 'T07 the grown body: 2.8 heads in place of 2.44, the same standing height (a man reads as a man). Only "grown"; "adult" and "tall" stay off', where: 'LampstandStyle people="2027" (proportion)', since: '2026-12-25'},
  {what: 'the grown face: brows nearer the eye and level, a slightly smaller eye, a drawn nose, a jaw, less blush; a woman keeps her smile and some colour; a child keeps a child\'s face. It takes the place of adultFace(look): never use both', where: 'LampstandStyle people="2027" (face) -> grownFace in src/characters/Proportions.ts', since: '2026-12-25'},
  {what: 'the contact shade: the head\'s soft shadow on the chest, the belt\'s shadow, a hem that darkens toward the ground, folds as wedges; no robe folds over a mantle or armour', where: 'LampstandStyle people="2027" (shade)', since: '2026-12-25'},
  {what: 'joined shoulders: no outlined ball at the shoulder; the cap joins the chest while the arm hangs (same cloth only)', where: 'LampstandStyle people="2027" (shoulders)', since: '2026-12-25'},
  {what: 'P2 in its calm form: free arms hang like a person\'s, never as mirror twins. The hand at the belt and the hand in the mantle are asked for shot by shot (LampRig rest={{attitude}}), never picked by themselves', where: 'LampstandStyle people="2027" (rest: calm)', since: '2026-12-25'},
  {what: 'P1 eyes that show where they look', where: 'LampstandStyle people="2027" (gaze)', since: '2026-12-25'},
  {what: 'P4 a formed limb (an elbow point, a forearm that swells and tapers) and P3 a formed shoe (a flat sole, a rounded toe) where the legs show; under a long robe the soft toe of today stays', where: 'LampstandStyle people="2027" (limbs, shoes: legs)', since: '2026-12-25'},
  {what: 'T08 the full cast WITHOUT lashes: castPerson / castCrowd drawn with castRig2027(p) (each man his own hairline, beard outline, width and height), children by age (a child keeps the big round head), women\'s hair', where: 'castRig2027 in src/characters/Casting.ts + LampstandStyle people="2027" (lashes off)', since: '2026-12-25'},
  {what: 'T11 age lines (look.face.age) from about 58 years, lighter at the eye corners. Teeth stay off', where: 'look.face.age; castRig2027 sets it', since: '2026-12-25'},
  {what: 'a hairline (look.hairLine: high | receding | part; part only for later periods and today) and a beard outline (look.beardCut: square | round | wisp) on each named man of a new video; holy figures keep their icon hair and beard', where: 'the Look', since: '2026-12-25'},
  // life stage 2 (2026-12-25): how alive the people are
  {what: 'own life: a person the scene gave no `alive` is never a statue: own breath tempo, own blinks, weight on one leg and a shift now and then. Quiet layer only. LampRig people only, not a BodyActor', where: 'LampstandStyle people="2027" (life: own) -> src/engine/life/OwnLife.ts; alive={false} or breathe={false} = the dead or a statue; alive="breath" = someone who lies, sits or is carried', since: '2026-12-25'},
  {what: 'a walking bare leg with a knee (thigh, knee, shin) and a shoe that rolls from heel to toe; standing, kneeling and sitting legs are unchanged', where: 'LampstandStyle people="2027" (legs: jointed) -> Person.tsx legLook, src/engine/motion/FootRoll.ts', since: '2026-12-25'},
  {what: 'from behind, free arms do not hang as twins: one elbow bent with its hand half hidden by the body, the other hand at the side, thumbs toward the body', where: 'comes with rest: calm (RestAttitudes.ts back view); rest={false} turns it off', since: '2026-12-25'},
  {what: 'the crowd kit draws its people with the look of 2027 (own hairlines and beards) at the heights the crowd plan already uses', where: 'automatic inside people="2027": src/engine/world/Crowd3D.tsx (useGrownPeople)', since: '2026-12-25'},
];
/** APPROVED, but used PER SHOT, not inside the switch: it needs the shot's own camera and light, which a single figure
 *  does not know. Every NEW video wraps each figure in it. (Kept apart from LAMPSTAND_APPROVED, which lists rig switches.) */
export const LAMPSTAND_PER_SHOT: {what: string; where: string; since: string}[] = [
  {what: 'one light plan for the set and every figure: light side, shadow side, rim, floor shadow and brightness from the shot\'s one light. Do NOT also pass light / rim / formLight by hand. Pro Look shading stays a separate, waiting switch',
    where: 'const plan = lightPlan({...}) | lightPlan3 / lampPlans3 -> <Lit plan at><LampRig ... /></Lit> (src/engine/light)', since: '2026-12-20'},
  {what: 'T06, the HELD part only: the weight on one leg for a ROBED main person who stands still (never on bare legs: a soldier looked as if he was tipping over; never the swaying "idle")',
    where: '<LampRig stance={[{at: 0, side: \'l\'}]}>', since: '2026-12-25'},
  // life stage 2 (2026-12-25): how alive the people are
  {what: 'THE LIFE PLAN, one a shot, for every shot with people: who speaks, who listens, where each looks, what happens. It gives every person a personality card, a face that changes, eyes that look away and come back, listeners who answer a few frames later one after another, talking hands on the stressed word, weight shifts. Christ and the saints are clamped to calm. Check: python tools/qa_life.py on the draft\'s probe',
    where: 'const L = shotLife({until, people: {a: {seed, card, at}, ...}, turns, narration, focus, events}) -> <LampRig ... alive={L.a} /> (src/engine/life). One person alone: soloLife', since: '2026-12-25'},
  {what: 'the longer step on the grown body: a planned walk with maxStep 172 (0.43 m; 150 shuffles on the longer leg, 186 over-reaches), feet from the plan and the robe opening over the stride',
    where: 'planRoute(..., {maxStep: LAMP_STEP_2027}) + routeAt + locoRig (life.feet, life.robeStride)', since: '2026-12-25'},
  {what: 'cloth that behaves, ONLY in a shot where the cloth is the subject (wind, a run, a fall). In a calm walk nobody can see it on a phone. Never give the cloth track `feet`: the skirt buckles',
    where: '<LampRig cloth={...}> (sheet ClothTest)', since: '2026-12-25'},
  // stage 3 (2026-12-25): mouths and physics
  {what: 'THE MOUTH ON THE SOUND, for every person whose own words are heard: the mouth is made from the sounds of the recording (shut on M B P, a narrow tucked mouth for F V, round for OO and W, open two frames before the first sound, shut in a pause and within three frames of the last sound). No teeth (a line can ask with teeth: true; a reviewer found them stark). A holy speaker gets the small calm mouth by itself. The line holds the WHOLE quote. Check: tools/qa_mouth.py',
    where: 'python tools/mouth_track.py <voice> <words.json> --out src/data/<video>_phones.json, then const S = makePhonemeMouth(phones, {from, to}) -> <LampRig ... says={S} /> (src/engine/face/PhonemeMouth.ts); never `viseme` from word times', since: '2026-12-25'},
  {what: 'a thing that falls, is thrown, is pushed or rolled, a person who sits down or gets up (startled: true when he springs up), a poured stream: the TIME comes from the height and the weight, never from a typed number. A thing in the air turns about its own middle and lies where it lands. Mark the thing so the check sees it. Check: tools/qa_truemotion.py',
    where: 'dropAt, tossAt, heavyAt, bodyMoveAt, jetAt (src/engine/physics/TrueMotion.ts) + <PhysMark id kind at /> (src/engine/physics/PhysMark.tsx); breaking, floating, nets: bakeAt, floatAt (kit F)', since: '2026-12-25'},
  {what: 'a slower kneel in two moves, by age (24 frames for an adult, 31 at sixty, 40 at eighty, 18 for a child; without it 12 for everyone). LOOK at the first ten frames: the robe already has its kneeling drawing while the head is still at full height. Never for someone who should be down at frame 0, unless actionAt lies early enough',
    where: '<LampRig pose="kneel" kneelFrames={kneelFramesFor(age)} /> or <LampstandStyle bodyTime="aged">', since: '2026-12-25'},
  // stage 7 (2026-12-26): turned views, the owner's yes: "for this you have my yes to build or use turned views"
  {what: 'TURNED VIEWS: a person seen at three quarters, from the side or from behind, drawn as a solid body (a chest, a side, a back; arms that hang; feet that point the way the body faces). USE in a medium or wide shot, for a short time: 0 to 38 degrees, 75 to 100 (the side; a veil or a head cloth only to about 95, then it cuts the eye), 140 to 180 (from behind). Inside those ranges do not REST at 9 to 14 or at 152 to 158: an arm is half-way round the body there. WEAK, pass through and never hold: 40 to 70 and 105 to 135. Christ is held at 0 to 30 or from behind; His profile for a short look. A person with a braid: 0 to 38 or 115 to 180 only (the braid is not drawn, or is a thread, between). NOT CLEAN: fresh AI viewers preferred it to the first turned body in 9 of 9 pairs (three of them narrowly), and still named a fault in 10 of 10 single stills: most often the shoulder and arm (a flap or a tube laid on the body), then no neck, hair like a helmet with a step where long hair leaves the skull, the white hair of a bald man seen from behind that can read as a mask. A lifted far arm shows its shoulder on the chest; never armsBehind= on a turned person (stumps); praying and pointing do not read from the side. NOT YET for modern clothes, armour, a kilt, a bishop or a priest, a chlamys, a sheepskin, an imperial robe, a loincloth (solidCan says no: they keep the first, narrow turned body), and not with a thing held in two hands',
    where: '<LampRig turned="threeQuarterRight" /> (34 degrees) or turned={30}; turnedHead= for the head alone; a walker: locoRig(f, {..., turned: true}); a camera that follows: followWalker({..., turned: true}); the angle in a 3D set: turnedFor(cam, place, dir). Two people who talk: turned={34} and turned={-34}, the head with the body. Check: npx tsx src/characters/qa_turn.ts; python tools/qa_turn_frames.py <a clip without cuts>; WALK-WAY in node tools/qa_rig.mjs; then LOOK, no check judges the picture. Report: docs/research/CHARACTERS_2026-12/07_TURN_REPORT.md', since: '2026-12-26'},
];
/** built, but NOT in the switch until the owner has seen a sample sheet and said yes */
export const LAMPSTAND_PENDING: {what: string; task: string}[] = [
  // What is still OFF after look stage 1 (2026-12-25), each with its reason. The page for the owner: docs/decisions/PENDING_SWITCHES.md
  // Life stage 2 (2026-12-25) decided the two looks stage 1 passed on: the longer step (172) and cloth are in LAMPSTAND_PER_SHOT.
  {what: 'OFF: three hand habits that draw wrongly (touchChin and smoothRobe flip the elbow, handsBehindBack ends in stumps). The life plan never picks them. To be redrawn', task: 'life stage 2'},
  // stage 3 (2026-12-25): mouths and physics
  {what: 'OFF: teeth in the talking mouth (makePhonemeMouth(..., {teeth: true}) draws the upper teeth on F V S Z). A blind reviewer called them a stark white sliver, and our people are never toothy. Never on a holy figure', task: 'stage 3'},
  {what: 'NOT BUILT: a kneel that is good enough to come with the word: a clear forward lean, a hand to the ground, a robe that changes with the body (the slower kneel is per shot: its slow start shows a stretched figure), flames that rise, a stream with a splash, a robe that swings in a run or a fall. Drawing work', task: 'stage 3'},
  {what: 'OFF: a head that turns on a person seen from behind with the FIRST turned view (yaw from -179.5): an ear floats in the hair and the far ear vanishes in one frame. With the turned view of stage 7 (turned="away" and turnedHead=) it is built and drew without damage in the few stills the reviewer looked at; no fresh viewer has judged it: look before a video uses it. From behind a person shows life by breath, a tilt, weight and arms', task: 'life stage 2'},
  {what: 'OFF: Pro Look. Only its heavier outer line is still offered, and our line is already heavy; its own shading was replaced by the light plan', task: 'T21'},
  {what: 'OFF: the FIRST turned body (yaw= / bodyYaw= on LampRig, with or without yawStyle="clean"). Stage 7 replaced it for new videos by turned= (see LAMPSTAND_PER_SHOT); it stays in the code so that its own test sheets draw as before. Sheet TurnaroundTest', task: 'T05'},
  {what: 'WEAK inside turned views (turned=), so never HELD in a shot: 40 to 70 degrees and 105 to 135 for everybody; a person with a braid between about 40 and 115 (the braid is not drawn there, or is a stub or a thread). Named by fresh viewers and not solved: the shoulder and arm, no neck and a tassel that hangs free (both in the front drawing too), the step in long hair. NOT BUILT: a turned body in the clothes solidCan refuses, a thing held in two hands that follows the turn, the small weight shift while turned, a turn-round on a route in depth, the order eyes, head, chest, feet', task: 'stage 7'},
  {what: 'OFF: the swaying "idle" stance, any stance on bare legs, and spine= by hand. (The HELD stance for a robed person is in LAMPSTAND_PER_SHOT.) Sheet SpineBendTest', task: 'T06'},
  {what: 'OFF: teeth per person (look.face.teeth). Our people are never toothy', task: 'T11'},
  {what: 'OFF: lashes (a woman with lashes read as a doll, and the lashes as scratches)', task: 'T08'},
  {what: 'OFF: the "adult" (3.2) and "tall" (3.7 heads) bodies: another channel\'s people. And adultFace(look): the grown face took its place', task: 'T07'},
];
