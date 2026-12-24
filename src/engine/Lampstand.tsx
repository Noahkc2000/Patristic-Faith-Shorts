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
import {proportionOf, personProportion, type ProportionName} from '../characters/Proportions';
import {makeFaceLife, type FaceLifePlan} from './face/FaceLife';
import {makeBlinkTrack, modesFromCues} from './face/BlinkModel';
import {mannerismAt, mannerismPlan, type MannerismPlan, type MannerismOpts} from './motion/Mannerisms';
import {restAt, type RestSpec} from './motion/RestAttitudes';
import {type Wind} from './secondary/WindField';
import {idleStance, stanceAt, type StanceKey} from './motion/Spine';
import {useVideoConfig} from 'remotion';
import {wetColour, type ClothDrive, type ClothPose, type GarmentFabric} from './secondary/Garments';
import {useBodyBalance} from '../hooks/useBiomechanics';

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

/** `proportion` (Ultra T07, opt-in, waiting for the owner's pick): 'grown' | 'adult' | 'tall' or your own bundle. It changes how
 *  grown-up every figure inside reads (head against body, neck, shoulders, arms, hands, feet); LampRig keeps the figure's height.
 *  `gaze` / `shoes` / `limbs` / `rest` (top-tier people 2026-12-24, opt-in, waiting for the owner's yes): eyes that show where
 *  they look, a shoe with a flat sole, an arm with an elbow, free arms that rest like a person's (see Person.tsx
 *  CharacterStyleContext and motion/RestAttitudes.ts).
 *  `lashes={false}` (2026-12-24, opt-in): nobody inside is drawn with lashes, whatever their look says (the cast pack gives
 *  women and girls lashes; this is for an owner's "yes to the full cast, no lashes"). */
export const LampstandStyle: React.FC<{close?: boolean; figurePx?: number; proportion?: ProportionName | Proportion; hands?: 'flesh' | 'classic';
  gaze?: 'read'; shoes?: 'formed'; limbs?: 'formed'; rest?: 'natural'; lashes?: false; children: React.ReactNode}> = ({close, figurePx, proportion, hands = 'flesh', gaze, shoes, limbs, rest, lashes, children}) => {
  const pv = React.useContext(LampstandPreviewContext);
  const base = figurePx !== undefined ? lampStyleFor(figurePx) : close ? LAMPSTAND_STYLE_CLOSE : LAMPSTAND_STYLE;
  const pp = proportionOf(pv?.proportion ?? proportion);
  const pvStyle = pv?.style;
  const value = React.useMemo(() => {
    const v = pp && pp.name !== 'storybook' ? {...base, proportion: pp} : base;
    const w = hands === 'flesh' ? {...v, ...LAMPSTAND_FLESH} : v;
    if (!gaze && !shoes && !limbs && !rest && lashes !== false && !pvStyle) return w;
    return {...w, ...(gaze ? {gazeLook: gaze} : {}), ...(shoes ? {shoeLook: shoes} : {}), ...(limbs ? {limbLook: limbs} : {}), ...(rest ? {restLook: rest} : {}), ...(lashes === false ? {noLashes: true} : {}), ...(pvStyle ?? {})};
  }, [base, pp, hands, gaze, shoes, limbs, rest, lashes, pvStyle]);
  return <CharacterStyleContext.Provider value={value}>{children}</CharacterStyleContext.Provider>;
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
   *  It never touches a figure with `hands`, `hold`, a named pose, a walk or a back view. motion/RestAttitudes.ts. */
  rest?: RestSpec | false;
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

export const LampRig: React.FC<LampRigProps> = (propsIn) => {
  const pv = React.useContext(LampstandPreviewContext);
  const {age, heightK, headW, ...rest} = pv?.rig ? pv.rig(propsIn) : propsIn;
  const styleNow = React.useContext(CharacterStyleContext);
  const own = React.useMemo(() => personProportion(styleNow.proportion, {age, heightK, headW}), [styleNow.proportion, age, heightK, headW]);
  const value = React.useMemo(() => ({...styleNow, proportion: own}), [styleNow, own]);
  if (own === styleNow.proportion) return <LampRigInner {...rest} />;
  return <CharacterStyleContext.Provider value={value}><LampRigInner {...rest} /></CharacterStyleContext.Provider>;
};
/** does this person wear a draped outer garment a hand can rest in? (allows the `sling` rest attitude) */
const wearsMantle = (look: Look): boolean => !!look.himation || look.head === 'mantle' || !!look.phelonion || !!look.melote;
const LampRigInner: React.FC<Omit<LampRigProps, 'age' | 'heightK' | 'headW'>> = ({fl: flIn, face, mann: mannIn, wind, windAt, hemGain = -1.3, stance, cloth: clothIn, rest: restIn, ...p0}) => {
  const {fps} = useVideoConfig();
  const styleNow = React.useContext(CharacterStyleContext);
  // REST ATTITUDES (opt-in): only when the scene has given the arms nothing to do
  const restSpec: RestSpec | undefined = restIn === false ? undefined : restIn ?? (styleNow.restLook === 'natural' ? 'natural' : undefined);
  const restFree = !!restSpec && !p0.hands && !p0.hold && !p0.elbows && !p0.trueHand && !p0.poses && (p0.pose === undefined || p0.pose === 'idle') && !p0.walking && !p0.life?.feet
    && !((p0.hang ?? 0) > 0) && (p0.layer === undefined || p0.layer === 'all') && !p0.back && !p0.armsBehind;
  const restO = restFree ? {seed: p0.seed ?? 0, holy: !!p0.holy, mantle: wearsMantle(p0.look), build: (p0.build ?? 1) * (styleNow.proportion?.build ?? 1), ...(typeof restSpec === 'object' ? restSpec : {})} : null;
  // a mannerism starts from the attitude and returns to it
  const mann = mannIn && restO ? {...mannIn, rest: (tt: number) => restAt(tt, restO).hands} : mannIn;
  const viewZoom = styleNow.viewZoom ?? 1, fitK = styleNow.proportion?.fit ?? 1;
  const fl = flIn ?? (face ? flOf(face) : undefined);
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
        ...(kneelF !== undefined ? {drop: useBodyBalance(tt * fps, fps, 'kneel', kneelF).bodyDy} : {})};
      return co.track ? {...pose, ...co.track(tt)} : pose;
    };
    const sig = hashStr(JSON.stringify([SIG_T.map((tt) => { const q = track(tt); return [Math.round(q.x), Math.round(q.y), q.yaw ?? 0, q.drop ?? 0, q.head?.rot ?? 0, q.feet?.l ?? 0, q.hands?.l ?? 0].map((v) => (typeof v === 'number' ? Math.round(v * 10) : v)); }),
      wind?.spec ?? 0, co.fabric ?? 0, co.wet ?? 0, co.t0 ?? 0, co.bands ?? 0, co.gain ?? 1, !!p.flip, !!p.holy, p.seed ?? 0, p.look.robe, p.look.short ?? 0, p.look.head ?? 0]));
    const tall = 700 * s * viewZoom;
    clothDrive = {key: sig, track, wind, fabric: co.fabric, wet: co.wet, t0: co.t0, fps, holy: !!p.holy, flip: !!p.flip,
      detail: co.detail ?? (tall < 300 ? 'far' : 'full'), bands: co.bands, gain: co.gain};
  }
  const f = fl?.at(p.t);
  const m = mann ? mannerismAt(p.t, mann) : null;
  const hemLag = wind && !co ? hemGain * wind.speed(p.t, windAt ?? (typeof p.x === 'number' ? p.x : 0)) : undefined;
  const life = {poseBlend: 'inertial' as const, ...(hemLag !== undefined ? {hemLag} : {}), ...(f?.life ?? {}), ...(p.life ?? {})};
  // a mannerism only takes the hands when the scene has not placed them; a rest attitude holds them the rest of the time
  const rf = restO ? restAt(p.t ?? 0, restO) : null;
  const mp = m && !p.hands && m.hands ? {hands: m.hands, handShape: rf ? {l: m.handShape?.l ?? rf.handShape.l, r: m.handShape?.r ?? rf.handShape.r} : m.handShape, palmOut: m.palmOut}
    : rf ? {hands: rf.hands, handShape: rf.handShape, ...(rf.trueHand ? {trueHand: rf.trueHand} : {})} : {};
  const base = {
    roundShoulders: true,
    turnMode: 'threeQuarter' as const,
    armSolve: 'natural' as const,
    // also when a mannerism places the hands (hand to chin, scratch by the ear): the rig audit caught the elbow folding 83 units
    // into the chest there (2026-12-18)
    ...((p.hands || mp.hands) && !p.elbows ? {elbowsAtSides: true} : {}),
    // a bending body carries the weight shift itself: the old whole-figure sway is switched off with it
    ...(stance && !p.spine ? {spine: stance === 'idle' ? idleStance(p.t, p.seed ?? 0, {holy: !!p.holy}) : stanceAt(stance, p.t, {holy: !!p.holy})} : {}),
    ...(stance || p.spine ? {weight: false} : {}),
    ...(clothDrive ? {cloth: clothDrive} : {}),
  };
  const pitch = (p.pitch ?? 0) + (m?.pitch ?? 0), tilt = (p.tilt ?? 0) + (m?.tilt ?? 0);
  if (!f || !fl) {
    // performance-driven blinks (only when the scene has not set blinks itself)
    const pb = p.performance && p.blinks === undefined && p.life?.blink === undefined ? perfBlinks(p.performance, p.seed ?? 0, !!p.holy).at(p.t ?? 0) : undefined;
    return <CharacterRig {...base} {...p} {...mp} pitch={pitch} tilt={tilt} {...(pb ? {blinks: false, life: {...life, blink: pb.closure}} : {life})} />;
  }
  return (
    <CharacterRig {...base} {...p} {...mp} {...fl.rigFlags} acting={[[-1, 'neutral', 0.3]] as RigP['acting']} aim={f.aim}
      turn={(p.turn ?? 0) + f.turn} pitch={pitch + f.pitch} tilt={tilt + f.tilt} headAdd={f.headAdd} facePost={f.facePost} life={life}
      {...(f.fx ? {fxAdd: f.fx} : {})} {...(f.lookSplit ? {lookSplit: f.lookSplit} : {})} />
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
/** APPROVED, but used PER SHOT, not inside the switch: it needs the shot's own camera and light, which a single figure
 *  does not know. Every NEW video wraps each figure in it. (Kept apart from LAMPSTAND_APPROVED, which lists rig switches.) */
export const LAMPSTAND_PER_SHOT: {what: string; where: string; since: string}[] = [
  {what: 'one light plan for the set and every figure: light side, shadow side, rim, floor shadow and brightness from the shot\'s one light. Do NOT also pass light / rim / formLight by hand. Pro Look shading stays a separate, waiting switch',
    where: 'const plan = lightPlan({...}) | lightPlan3 / lampPlans3 -> <Lit plan at><LampRig ... /></Lit> (src/engine/light)', since: '2026-12-20'},
];
/** built, but NOT in the switch until the owner has seen a sample sheet and said yes */
export const LAMPSTAND_PENDING: {what: string; task: string}[] = [
  {what: 'real step length (maxStep 172 or 186 instead of 150) + robe opening over the stride (life.feet, life.robeStride). Planned walks built 2026-12-19 (src/engine/motion/Locomotion.ts), sheet LocomotionTest page 9 = the pick', task: 'T13'},
  {what: 'pro look shading on characters (ProLook)', task: 'T21'},
  {what: 'true turnaround: one angle turns head and body from front to profile to back (yaw= on LampRig / Person). Built 2026-12-18, sheet TurnaroundTest; walking in profile and held props in turned views still to build', task: 'T05'},
  {what: 'bodies that bend: weight on one leg, side bend, chest turn (LampRig stance= / spine=). Built 2026-12-18, sheet SpineBendTest; legs under clothes, seated and lying bodies still to build', task: 'T06'},
  {what: 'age lines by age (look.face.age) and teeth per person (look.face.teeth). Built 2026-12-19, sheet FaceConversationTest page 3', task: 'T11'},
  {what: 'the full cast: children by age (LampRig age=), women\'s and girls\' hair (womanLong / braid / bun), lashes, long shawl, bead collar, hem band, patterned cloth, and the casting helper castPerson / castCrowd / castRig (src/characters/Casting.ts). Built 2026-12-19, sheets CastSheet + DesignBible', task: 'T08'},
  {what: 'proportion bundles (grown 2.8 / adult 3.2 / tall 3.7 heads) and the adult face (LampstandStyle proportion=, adultFace(look)). Built 2026-12-19, sheet ProportionTest', task: 'T07'},
  {what: 'cloth that behaves: skirt, beard, locks, mantle ends, veil tails and wide sleeves arrive late and settle; fabrics; wet cloth (LampRig cloth=). Built 2026-12-19, sheet ClothTest', task: 'T12'},
  // top-tier people upgrade, 2026-12-24. One page with a before-and-after picture of each: docs/decisions/PENDING_SWITCHES.md
  {what: 'eyes that show where they look: the dark eye slides inside its outline and a sliver of eye-white opens on the other side; straight ahead it is the eye of today (LampstandStyle gaze="read"). Built 2026-12-24, sheet PeopleUpgradeSheet', task: 'P1'},
  {what: 'rest attitudes: free arms rest like a person\'s and never as mirror twins: a hand in front of the thigh, a hand holding the robe, a hand in the fold of the mantle (LampRig rest="natural" / LampstandStyle rest="natural"). Built 2026-12-24, sheet PeopleUpgradeSheet', task: 'P2'},
  {what: 'a formed shoe: flat sole and rounded toe in place of the dark oval (LampstandStyle shoes="formed"). Built 2026-12-24, sheet PeopleUpgradeSheet', task: 'P3'},
  {what: 'a formed limb: the arm is one limb with an elbow point, an inner crease, a forearm that swells and tapers, a sleeve whose underside hangs (LampstandStyle limbs="formed"). Built 2026-12-24, sheet PeopleUpgradeSheet', task: 'P4'},
];
