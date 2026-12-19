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
import {CharacterStyleContext, withCleanBeard, type Look} from '../characters/Person';
import {makeFaceLife} from './face/FaceLife';
import {mannerismAt, mannerismPlan, type MannerismPlan, type MannerismOpts} from './motion/Mannerisms';
import {type Wind} from './secondary/WindField';
import {idleStance, stanceAt, type StanceKey} from './motion/Spine';

/* ---------------- 1. the style context ---------------- */
/** Full-body and medium shots (a figure about 350–700 px tall): hands a touch larger so they read. */
export const LAMPSTAND_STYLE = {
  faceStyle: 'storybook' as const, headScale: 1.12, headStretch: [0.9, 1.1] as [number, number],
  eyeTurn: 'physical' as const,        // 2026-12-11 far eye narrows on a turn, no "second nose"
  hands: 'defined' as const,           // 2026-12-18 never mitten hands
  handModel: 'true' as const,          // 2026-12-18 true finger lengths, grips by object width
  handSize: 1.15,                      // 2026-12-18 full-body framing
  arms: 'real' as const,               // 2026-12-18 shoulder rises with the arm, no twin arms
};
/** MCU and closer: hands at true size. */
export const LAMPSTAND_STYLE_CLOSE = {...LAMPSTAND_STYLE, handSize: 1.0};
export type LampstandStyleValue = typeof LAMPSTAND_STYLE;

/** pick the hand size from how tall the figure is on screen (px, feet to crown) */
export const lampStyleFor = (figurePx: number): LampstandStyleValue => (figurePx > 700 ? LAMPSTAND_STYLE_CLOSE : LAMPSTAND_STYLE);

export const LampstandStyle: React.FC<{close?: boolean; figurePx?: number; children: React.ReactNode}> = ({close, figurePx, children}) => (
  <CharacterStyleContext.Provider value={figurePx !== undefined ? lampStyleFor(figurePx) : close ? LAMPSTAND_STYLE_CLOSE : LAMPSTAND_STYLE}>
    {children}
  </CharacterStyleContext.Provider>
);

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

export type LampRigProps = RigP & {
  /** the face engines (gaze, blinks, breath, AU face, continuous mouth) from `makeFaceLife({...})`. Give one to every face at
   *  MCU or closer, or about 90 px tall or more. */
  fl?: FaceLife;
  /** small unconscious movements while the hands are free, from `lampMannerisms(...)`. Anyone standing more than ~2 s. */
  mann?: MannerismPlan;
  /** the shot's ONE wind (`makeWind(...)`); the robe hem leans with it. `windAt` = the figure's screen x (defaults to `x`). */
  wind?: Wind;
  windAt?: number;
  /** degrees of hem lean per unit of wind speed (default −1.3, as in Goliath v3) */
  hemGain?: number;
  /** BODIES THAT BEND (Ultra T06, waiting for the owner's yes, so OFF unless you ask for it): weight on one leg.
   *  'idle' = the person shifts from foot to foot by themself every few seconds (listeners, anyone waiting);
   *  a list = shifts at the moments you give (`[{at: 2.4, side: 'l'}]`, seconds, side = the foot that takes the weight).
   *  It replaces the old whole-body sway. Holy figures get a quieter version. Or pass `spine={…}` yourself. */
  stance?: 'idle' | StanceKey[];
};

/** CharacterRig with every approved switch on:
 *  round shoulders · true 3/4 head on any turn · inertial pose blending (no hand pops) · elbows kept at the sides when the
 *  hands are placed explicitly · the face engines · mannerisms · the shared wind on the hem.
 *  Every one can still be overridden by passing the prop yourself (e.g. `turnMode="slide"`, `elbowsAtSides={false}`). */
export const LampRig: React.FC<LampRigProps> = ({fl, mann, wind, windAt, hemGain = -1.3, stance, ...p}) => {
  const f = fl?.at(p.t);
  const m = mann ? mannerismAt(p.t, mann) : null;
  const hemLag = wind ? hemGain * wind.speed(p.t, windAt ?? (typeof p.x === 'number' ? p.x : 0)) : undefined;
  const life = {poseBlend: 'inertial' as const, ...(hemLag !== undefined ? {hemLag} : {}), ...(f?.life ?? {}), ...(p.life ?? {})};
  // a mannerism only takes the hands when the scene has not placed them
  const mp = m && !p.hands && m.hands ? {hands: m.hands, handShape: m.handShape, palmOut: m.palmOut} : {};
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
  };
  const pitch = (p.pitch ?? 0) + (m?.pitch ?? 0), tilt = (p.tilt ?? 0) + (m?.tilt ?? 0);
  if (!f || !fl) return <CharacterRig {...base} {...p} {...mp} pitch={pitch} tilt={tilt} life={life} />;
  return (
    <CharacterRig {...base} {...p} {...mp} {...fl.rigFlags} acting={[[-1, 'neutral', 0.3]] as RigP['acting']} aim={f.aim}
      turn={(p.turn ?? 0) + f.turn} pitch={pitch + f.pitch} tilt={tilt + f.tilt} headAdd={f.headAdd} facePost={f.facePost} life={life} />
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
];
/** built, but NOT in the switch until the owner has seen a sample sheet and said yes */
export const LAMPSTAND_PENDING: {what: string; task: string}[] = [
  {what: 'real step length + robe opening over the stride (life.feet, life.robeStride)', task: 'T13'},
  {what: 'pro look shading on characters (ProLook)', task: 'T21'},
  {what: 'true turnaround: one angle turns head and body from front to profile to back (yaw= on LampRig / Person). Built 2026-12-18, sheet TurnaroundTest; walking in profile and held props in turned views still to build', task: 'T05'},
  {what: 'bodies that bend: weight on one leg, side bend, chest turn (LampRig stance= / spine=). Built 2026-12-18, sheet SpineBendTest; legs under clothes, seated and lying bodies still to build', task: 'T06'},
  {what: 'adult proportions and adult face option', task: 'T07'},
  {what: 'simulated robe, sleeve, hair and beard cloth', task: 'T12'},
];
