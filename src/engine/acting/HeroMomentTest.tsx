/* QA comp (Ultra T14, 2026-12-19): ONE HERO MOMENT, BEFORE AND AFTER, in a real scene.
   The scene: the wise men enter the house and see the Child (Matthew 2:11: "they fell down and worshipped him. Then, opening
   their treasures, they offered him gifts"). The set, the cast, the gifts, Mary and the Child are the published video's own
   (src/wisemen); only the two magi are re-acted.
     BEFORE  shot S5 exactly as published: they slide in, the heads dip, the camera punches in. 85 frames.
     AFTER   the hero-moment recipe (HeroMoment.ts): he SEES (eyes, then head), a breath, he draws the gift to his chest and
             sinks to his knees (both hands are full, so the trunk stays upright), the head bows; the second man bows a
             different way 24 frames later; the Child looks at the gift 8 frames after the knees land; then he opens the lid
             and offers it; the camera arrives 3 frames before the knees land and then only breathes. 150 frames.
   props: {mode: 'both' | 'before' | 'after', notes: boolean}
   The plan is checked by `npx tsx tools/qa_poses.ts --hero` (checkHero). The published video is NOT changed. */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Cam} from '../../components/Cam';
import {CharacterStyleContext, Look} from '../../characters/Person';
import {Wrap} from '../../joseph/JosephScenes';
import {S5, MAGI, capped, MaryAndChild, HLIFT} from '../../wisemen/WmScenes';
import {GoldCasket, HouseInside, MyrrhJar} from '../../wisemen/WmSets';
import {BodyActor} from '../BodyActions';
import {BodyState, Plan, bodyAt} from '../MotionLibrary';
import {LampstandStyle, lampLook} from '../Lampstand';
import {MAGI_HERO, heroCamera} from './HeroMoment';
import {T as WM_T} from '../../wisemen/wmTimes';

const FONT = "'Montserrat', 'Arial Black', sans-serif";
const WARM = {color: '#FFD09A', angle: 120, strength: 0.75};
const c01 = (x: number) => Math.max(0, Math.min(1, x));
const ss = (x: number) => { const u = c01(x); return u * u * u * (u * (u * 6 - 15) + 10); };       // smooth start and stop
const ramp = (t: number, at: number, d: number) => ss((t - at) / d);
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
type P = [number, number];
const lp = (a: P, b: P, u: number): P => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

export const BEFORE_T0 = 15.6, BEFORE_LEN = 86, AFTER_LEN = 150;

/** the hero plan (seconds from the cut): what happens when. It lives in HeroMoment.ts and is checked by checkHero(). */
const H = MAGI_HERO;
const OFFER = 3.78;                                              // he lifts the casket forward and opens the lid

/* ---------- the two men ---------- */
// STAGING: the hero (the man with the gold) is nearest the Child with clear floor in front of him; the second man stands
// further back and to the side, is drawn BEHIND him, and never leans across him (published marks: 400 and 235)
const LEAD = {x: 276, y: 1640, s: 0.9, m: 0, seed: 41}, SECOND = {x: 112, y: 1606, s: 0.84, m: 2, seed: 43};
const leadPlan: Plan = [{at: 0, do: 'walk', dur: 0.75, style: 'procession'}, {at: 0.75, do: 'stop'}, {at: H.go, do: 'kneelDown', dur: 1.5}];
const secondPlan: Plan = [{at: 0, do: 'walk', dur: 0.95, style: 'procession'}, {at: 0.95, do: 'stop'}, {at: H.second!, do: 'bowWaist', dur: 4.4, amount: 10}];
/** how far each walks in, so he ends on his published mark */
const walked = (plan: Plan) => bodyAt(1.6, plan, {frontK: 0}).dx;

const CARRY: P = [104, -326], CHEST: P = [84, -338], OUT: P = [176, -350];
/** the lead: eyes, head, breath, the gift to the chest, the kneel with both hands full, the bow, the offering */
const leadAdd = (st: BodyState, t: number): BodyState => {
  const see = ramp(t, H.see, 0.1), head = ramp(t, H.head, 0.3), breath = Math.sin(Math.PI * c01((t - H.windup) / (H.go - H.windup))) ** 2;
  const toChest = ramp(t, H.windup, 0.4), offer = ramp(t, OFFER, 0.5), bow = ramp(t, H.contact - 0.2, 0.55);
  const hand = lp(lp(CARRY, CHEST, toChest), OUT, offer);
  return {...st,
    hands: {l: [-2, -330], r: hand}, handShape: undefined, palmOut: undefined,
    drop: st.drop - 5 * breath, sy: 1 + 0.012 * breath,                           // the breath in: the chest lifts (the opposite of the kneel)
    turn: st.turn + 0.16 * head, lookX: 0.25 + 0.55 * see, lookY: lerp(0.05, 0.4, bow) - 0.5 * offer,
    pitch: st.pitch + 0.02 * head + 0.3 * bow - 0.16 * offer, tilt: st.tilt + 2 * head};
};
/** the second man: sees four frames later, then bows from the hips (a different way down, and later) */
const secondAdd = (st: BodyState, t: number): BodyState => {
  const see = ramp(t, H.see + 0.13, 0.1), head = ramp(t, H.head + 0.2, 0.3), bow = ramp(t, H.second! + 0.2, 0.6);
  return {...st, hands: {l: [-2, -326], r: [98, -322]}, handShape: undefined, palmOut: undefined,
    turn: st.turn + 0.14 * head, lookX: 0.2 + 0.6 * see, lookY: 0.1 + 0.4 * bow, pitch: st.pitch + 0.16 * bow, tilt: st.tilt - 2 * head};
};

const AfterScene: React.FC<{h: number; stepped?: boolean}> = ({h, stepped}) => {
  // `stepped`: the BODIES are drawn on twos (each drawing held 2 frames, 15 a second) while the camera stays on ones.
  // A LOOK change (benchmark C2): shown only as an A/B sample for the owner.
  const hb = stepped ? Math.floor(h * 15 + 1e-6) / 15 : h;
  const tt = BEFORE_T0 + h;                                      // the set and the holy figures keep the published clock
  const lid = ramp(hb, OFFER + 0.25, 0.4);
  const gaze = ramp(h, H.witness!, 0.3);                         // the Child looks down at the gift after the knees land
  const cam = heroCamera(0, H, [512, 960, 1.04], [494, 1004, 1.09]);
  const keys = [...cam.slice(0, 3), {t: OFFER + 0.6, x: 502, y: 1012, z: 1.12, ease: 'sine' as const}, {t: H.len + 0.1, x: 505, y: 1014, z: 1.13, ease: 'sine' as const}];
  const man = (p: typeof LEAD, plan: Plan, add: (st: BodyState, t: number) => BodyState, gift: React.ReactNode, cues: [number, string, number?][]) => (
    <BodyActor look={lampLook(capped(MAGI[p.m])) as Look} plan={plan} t={hb} seed={p.seed} x={p.x - walked(plan) * p.s} y={p.y} scale={p.s} turn={0.4} view="side" seat={false}
      poseAdd={add} handShape={{r: 'palmUp'}} armsBehind={{l: true}} hold={{r: gift}} life={{poseBlend: 'inertial'}} roundShoulders armSolve="natural" turnMode="threeQuarter"
      acting={cues as never} light={WARM} formLight bounce="#A88E6C" />
  );
  return (
    <Wrap t={tt} seed="wm5" grade="covenant" light={WARM} particles="dust">
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <Cam t={h} keys={keys}>
          <g transform={`translate(0 ${-HLIFT})`}>
            <HouseInside t={tt} />
            <LampstandStyle>
              {man(SECOND, secondPlan, secondAdd, <MyrrhJar x={0} y={-4} s={0.7} />, [[-1, 'curious'], [H.see + 0.34, 'awe', 0.6], [H.second! + 0.3, 'humility']])}
              {man(LEAD, leadPlan, leadAdd, <GoldCasket x={0} y={-4} s={0.89} open={lid} glint={lid} t={hb} />, [[-1, 'curious'], [H.see + 0.2, 'wonder', 0.8], [H.contact - 0.15, 'humility'], [OFFER + 0.1, 'solemn']])}
            </LampstandStyle>
            <MaryAndChild t={tt} childAim={[lerp(-0.7, -0.78, gaze), lerp(0.15, 0.5, gaze)]} childPitch={0.16 * gaze} />
          </g>
        </Cam>
      </svg>
    </Wrap>
  );
};

/** the published video's own character style (WmVideo.tsx): Mary and the Child are drawn with it in both halves */
const WM_STYLE = {faceStyle: 'storybook' as const, headScale: 1.12, headStretch: [0.9, 1.1] as [number, number], eyeTurn: 'physical' as const};
const BEATS: [number, string][] = [[0, 'they come in'], [H.see, 'he SEES (eyes first, then the head)'], [H.windup, 'a breath; the gift to his chest'], [H.go, 'he sinks to his knees'],
  [H.contact, 'knees down; the head bows'], [OFFER, 'he opens the gift and offers it']];

const Tag: React.FC<{text: string; sub?: string; col: string}> = ({text, sub, col}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <svg width={1080} height={1920}>
      <g style={{filter: 'drop-shadow(0 3px 5px rgba(0,0,0,0.6))'}}>
        <text x={54} y={1650} fontFamily={FONT} fontWeight={900} fontSize={66} fill={col} stroke="#181512" strokeWidth={12} paintOrder="stroke" strokeLinejoin="round">{text}</text>
        {sub && <text x={56} y={1706} fontFamily={FONT} fontWeight={800} fontSize={32} fill="#FFFFFF" stroke="#181512" strokeWidth={8} paintOrder="stroke" strokeLinejoin="round">{sub}</text>}
      </g>
    </svg>
  </AbsoluteFill>
);

export const HeroMomentTest: React.FC<{mode?: 'both' | 'before' | 'after'; notes?: boolean; stepped?: boolean}> = ({mode = 'both', notes = true, stepped}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const before = mode === 'before' || (mode === 'both' && frame < BEFORE_LEN);
  if (before) {
    const t = BEFORE_T0 + frame / fps;
    return (
      <AbsoluteFill style={{background: '#000'}}>
        <CharacterStyleContext.Provider value={WM_STYLE}><S5 t={t} T={WM_T} /></CharacterStyleContext.Provider>
        {notes && <Tag text="BEFORE" sub="as published: they step in and nod" col="#FFD93B" />}
      </AbsoluteFill>
    );
  }
  const h = (mode === 'both' ? frame - BEFORE_LEN : frame) / fps;
  const beat = [...BEATS].reverse().find((b) => h >= b[0]) ?? BEATS[0];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <CharacterStyleContext.Provider value={WM_STYLE}><AfterScene h={h} stepped={stepped} /></CharacterStyleContext.Provider>
      {notes && <Tag text={stepped ? 'B · ON TWOS' : mode === 'after' ? 'A · SMOOTH' : 'AFTER'} sub={stepped ? 'each body drawing held 2 frames' : beat[1]} col="#8FE08A" />}
    </AbsoluteFill>
  );
};
