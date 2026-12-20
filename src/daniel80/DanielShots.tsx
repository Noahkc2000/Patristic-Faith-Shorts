/* THE SHOTS of "Daniel in the lions' den was about eighty" (daniel80).
   Plan: docs/daniel80/animatic.json (version 3), cards.md, colour_script.json, camera_card.json. Each shot is one component
   that takes the video's clock `t` (seconds). People: the one switch (LampstandStyle + LampRig + lampLook). Light: ONE light
   plan per shot, every figure inside <Lit> (never `light` / `rim` / `formLight` by hand). Words: the words kit.
   The idea the camera serves: old Daniel's FACE is kept from the viewer (his back, his hands, the view from the pit) until
   the last line. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Over, Wrap} from '../joseph/JosephScenes';
import {SceneWrapper} from '../engine/SceneWrapper';
import {Char3, Stylized3DEnvironment, V3} from '../engine/Stylized3DEnvironment';
import {PAINTED_PRESETS, PaintedPreset, PaintedSky, PaintedWorld, paintedRig} from '../engine/PaintedLight';
import {LampRig, LampstandStyle} from '../engine/Lampstand';
import {lightPlan, pickPlan, type LightKind, type LightPlan} from '../engine/light/LightPlan';
import {at3, charKey3, lightPlan3} from '../engine/light/LightPlan3';
import {Lit, atOfPx, viewFromFigure} from '../engine/light/LightKit';
import type {Cam3} from '../engine/camera/Lens';
import {frameExact, springMove} from '../engine/camera/CameraStd';
import {foldedHands, rigProps} from '../engine/hands/TwoHands';
import {heldKit} from '../props/kit/PropKit';
import {Label} from '../engine/words/WordsKit';
import {CUT, T} from './danielTimes';
import {BABYLONIAN, DANIEL_BOOK, DANIEL_TEEN, captive} from './DanielCast';
import {Cam2, RedCircle, RedMark, StoryLion, StoryPage, Tally, ease} from './DanielArt';
import {IshtarGate} from './DanielSets';

const c01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const outExpo = (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * c01(x)));

/* =====================================================================================================================
   SHOTS 1 and 2 · 0 - 6.0 s · THE STORYBOOK PAGE
   "Most pictures of Daniel and the lions are wrong." / "They show a young man; count the years."
   Frame 0 is the thumbnail: the picture everyone knows (a smiling young Daniel among friendly lions), bright and warm,
   his eyes on the viewer, the headline above his head. 1.0 s ("Daniel"): a red pen circles his face; then a red question
   mark lands beside it. 2.47 s ("wrong."): cut IN to the circled young face (the subject is kept through the first cut).
   4.9 s ("count the years"): red tally marks race across the page. Then a match cut on the face to the real boy of 605 BC.
   ===================================================================================================================== */
const BOOK = {x: 540, groundY: 1352, k: 1.22, eyes: [540, 642] as [number, number], head: [540, 640] as [number, number]};
const BOOK_VIEW = viewFromFigure(BOOK.x, BOOK.groundY, BOOK.k);
const BOOK_PLAN = lightPlan({view: BOOK_VIEW, from: {az: -35, height: 58, kind: 'sun'}, floor: '#E4B062', behind: '#FFE9A8'});
const HANDS = foldedHands();
/** the storybook camera: a steady push from frame 0, a small punch when the pen lands, then the cut in to the face */
const bookCam = (t: number): {cx: number; cy: number; z: number; rot: number} => {
  if (t < CUT.s2) {
    const k = t / CUT.s2, settle = 1 - outExpo(t / 0.27), punch = 0.025 * Math.exp(-Math.max(0, t - T.daniel1) * 7) * (t >= T.daniel1 ? 1 : 0);
    return {cx: 540, cy: mix(948, 900, ease(k)), z: mix(1.0, 1.085, k) + punch, rot: -1.6 * settle};
  }
  const k = (t - CUT.s2) / (CUT.s3 - CUT.s2), z = mix(1.94, 2.1, k);
  // close: his eyes sit at 36 % of the frame height
  return {cx: BOOK.eyes[0] + mix(8, 0, k), cy: BOOK.eyes[1] + (960 - 0.36 * 1920) / z, z, rot: 0};
};
export const Storybook: React.FC<{t: number}> = ({t}) => {
  const cam = bookCam(t), close = t >= CUT.s2;
  const circle = c01((t - T.daniel1) / 0.24), tally = Math.max(0, (t - (T.count - 0.04)) * 23);
  // his eyes: on the viewer; they drop to the pen marks when the counting starts, then come back up
  const look = ease((t - (T.count + 0.1)) / 0.2) * (1 - ease((t - (T.years1 + 0.25)) / 0.25));
  return (
    <SceneWrapper t={t} seed="d1" grade="neutral" particles={null} vignette={0.1} grain={0.03} light={{color: '#FFE2A8', angle: 110, strength: 0.4}}>
      <AbsoluteFill>
        <Over>
          <Cam2 cx={cam.cx} cy={cam.cy} z={cam.z} rot={cam.rot}>
            <StoryPage t={t}>
              <StoryLion x={770} y={1212} k={0.78} flip t={t} seed={8} lookX={1} />
              <StoryLion x={214} y={1330} k={1.2} t={t} seed={3} lookX={1} />
              <StoryLion x={884} y={1342} k={1.16} flip t={t} seed={5} lookX={1} sleepy />
              <LampstandStyle close={close}>
                <Lit plan={BOOK_PLAN} at={atOfPx(BOOK_VIEW, BOOK.x, BOOK.groundY)} shadow={false} dim={false}>
                  <LampRig look={DANIEL_BOOK} x={BOOK.x} y={BOOK.groundY} scale={BOOK.k} t={t} seed={21} holy autoPose={false} darts={false} weight={false}
                    acting={[[-1, 'gentle']] as never} lookY={-0.6 * look} pitch={-0.1 * look} {...rigProps(HANDS)} />
                </Lit>
              </LampstandStyle>
            </StoryPage>
            {/* the red pen, on the page */}
            <RedCircle cx={BOOK.head[0]} cy={BOOK.head[1] - 4} rx={178} ry={196} k={circle} w={close ? 7 : 13} />
            {!close && <RedMark x={836} y={560} s={1.05} since={t - (T.daniel1 + 0.5)} />}
            {close && <Tally x={352} y={BOOK.eyes[1] - 240} n={tally} h={42} gap={12.6} w={4.8} perRow={25} rowGap={62} />}
          </Cam2>
        </Over>
      </AbsoluteFill>
    </SceneWrapper>
  );
};

/* =====================================================================================================================
   THE 3D STAGE every other shot uses: one camera, one painted-light preset, ONE light plan, and every person inside <Lit>.
   `people`: where each stands on the floor (metres) and how they are drawn. The light plan gives each figure its light
   side, shadow depth, rim and brightness; never pass `light`, `rim` or `formLight` to a rig by hand.
   ===================================================================================================================== */
export type P3 = {id: string; pos: V3; height?: number; shade?: boolean; noShadow?: boolean; draw: (p: {x: number; y: number; scale: number}) => React.ReactNode};
type Grade = React.ComponentProps<typeof Wrap>['grade'];
export const Stage: React.FC<{t: number; cam: Cam3; preset: PaintedPreset; seed: string; grade?: Grade; sky?: boolean; horizon?: number; bg?: string; kind?: LightKind; plans?: LightPlan[];
  dim?: number; close?: boolean; particles?: 'dust' | 'embers' | null; set: React.ReactNode; front?: React.ReactNode; people: P3[]; under?: React.ReactNode; children?: React.ReactNode}> =
({t, cam, preset, seed, grade = 'neutral', sky, horizon = 900, bg, kind, plans, dim = 0.45, close, particles = 'dust', set, front, people, under, children}) => {
  const PL = paintedRig(preset);
  const all = plans ?? [lightPlan3({cam, key: preset.keyDir, kind, t})];
  const chars: Char3[] = people.map((q) => {
    const at = at3(cam, q.pos, q.height ?? 1.75), plan = pickPlan(all, at);
    return {id: q.id, pos: q.pos, height: q.height, noShadow: q.noShadow, keyDir: charKey3(plan, q.pos, cam, preset.keyDir),
      render: (p) => <LampstandStyle close={close}><Lit plan={plan} at={at} shadow={false} shade={q.shade} dim={dim}>{q.draw(p)}</Lit></LampstandStyle>};
  });
  return (
    <Wrap t={t} seed={seed} grade={grade} particles={particles}>
      <AbsoluteFill>
        <Over>{sky ? <PaintedSky preset={preset} t={t} horizon={horizon} /> : <rect width={1080} height={1920} fill={bg ?? preset.bg} />}{under}</Over>
        <Stylized3DEnvironment t={t} camera={cam as never} transparent light={PL.light}
          set={<PaintedWorld preset={preset} t={t}>{set}</PaintedWorld>} foreground={front ? <PaintedWorld preset={preset} t={t}>{front}</PaintedWorld> : undefined} characters={chars} />
      </AbsoluteFill>
      {children}
    </Wrap>
  );
};
const mixCam = (a: Cam3, b: Cam3, k: number): Cam3 => ({
  pos: [0, 1, 2].map((i) => a.pos[i] + (b.pos[i] - a.pos[i]) * k) as V3,
  target: [0, 1, 2].map((i) => a.target[i] + (b.target[i] - a.target[i]) * k) as V3, fov: a.fov + (b.fov - a.fov) * k});
/** a slow drift on top of a camera (never a fully still frame): `k` 0..1 over the shot */
const drift = (c: Cam3, k: number, d: V3 = [0.06, 0.02, -0.1]): Cam3 => ({...c, pos: [c.pos[0] + d[0] * k, c.pos[1] + d[1] * k, c.pos[2] + d[2] * k]});
/** rope round both wrists (drawn in the right hand's own frame, over the two crossed hands) */
const WristRope: React.FC = () => (
  <g strokeLinecap="round">
    {[-13, -4, 5].map((y) => <path key={y} d={`M -44 ${y} Q -6 ${y + 9} 34 ${y - 1}`} fill="none" stroke="#1B1611" strokeWidth={11} />)}
    {[-13, -4, 5].map((y) => <path key={`f${y}`} d={`M -44 ${y} Q -6 ${y + 9} 34 ${y - 1}`} fill="none" stroke="#B89A66" strokeWidth={6} />)}
    <path d="M 30 0 q 14 16 4 40" fill="none" stroke="#1B1611" strokeWidth={10} /><path d="M 30 0 q 14 16 4 40" fill="none" stroke="#B89A66" strokeWidth={5.5} />
  </g>
);

/* =====================================================================================================================
   SHOT 3 · 6.0 - 8.8 s · THE BOY AT THE GATE  ·  "He came to Babylon as a teenage prisoner."
   A MATCH CUT on the face: the storybook face becomes the real boy of 605 BC, the same size and place in the frame. Then
   the camera pulls back (a spring that settles on "teenage") and the picture explains itself: roped wrists, a Babylonian
   soldier at his shoulder, more boys coming through the blue gate. First proof on screen: DANIEL 1 · 605 BC (6.2 s).
   ===================================================================================================================== */
const TEEN_H = 1.56, TEEN_EYES: V3 = [0, 1.33, 0];
const GATE_DAY: PaintedPreset = {...PAINTED_PRESETS.noon, keyDir: [-0.5, 0.72, 0.5], clouds: 0, fog: ['#C9D6E4', '#CFDDEA', '#DCE8F2'], fogNear: 14, fogFar: 70};
const G3A = frameExact(0, TEEN_EYES, 1.36, 0.36 * 1920, 0, 2, 24) as Cam3, G3B = frameExact(0, [0.12, 1.33, 0], 3.05, 0.4 * 1920, -7, 3, 36) as Cam3;
const camGate3 = (t: number): Cam3 => drift(springMove(t, CUT.s3 + 0.22, G3A, G3B, 0.62), ease((t - CUT.s3) / (CUT.s4 - CUT.s3)), [0.05, 0.02, 0.16]);
export const TeenAtGate: React.FC<{t: number}> = ({t}) => {
  const cam = camGate3(t), spear = heldKit('spear', {t, side: 'r'});
  // his eyes: on us; up at the walls as the camera opens out; down at the rope on "prisoner"
  const up = ease((t - (T.babylon1 - 0.05)) / 0.3) * (1 - ease((t - (T.prisoner - 0.12)) / 0.25)), down = ease((t - (T.prisoner - 0.05)) / 0.3);
  const people: P3[] = [
    {id: 'captive2', pos: [1.8, 0, -5.6], height: 1.5, shade: true, draw: (p) => <LampRig {...p} look={captive(1)} t={t} seed={34} shadow={false} autoPose={false} acting={[[-1, 'concern']] as never} pitch={0.1} {...rigProps(foldedHands())} />},
    {id: 'captive1', pos: [1.2, 0, -3.0], height: 1.52, draw: (p) => <LampRig {...p} look={captive(0)} t={t + 1.7} seed={33} shadow={false} autoPose={false} acting={[[-1, 'solemn']] as never} turn={-0.3} lookX={-0.5} {...rigProps(foldedHands())} />},
    {id: 'soldier', pos: [-0.56, 0, -1.0], height: 1.86, draw: (p) => <LampRig {...p} look={BABYLONIAN} t={t} seed={31} shadow={false} autoPose={false} acting={[[-1, 'stern']] as never} turn={0.35} lookX={0.6}
      {...(spear ? {...rigProps(spear.plan), hold: spear.hold} : {})} />},
    {id: 'teen', pos: [0, 0, 0], height: TEEN_H, draw: (p) => <LampRig {...p} look={DANIEL_TEEN} t={t} seed={22} holy shadow={false} autoPose={false} darts={false} weight={false}
      acting={[[-1, 'concern'], [T.prisoner, 'solemn', 0.8]] as never} lookY={-0.55 * up + 0.6 * down} pitch={-0.12 * up + 0.16 * down} lookX={-0.25 * up}
      {...rigProps(foldedHands())} hold={{r: <WristRope />}} />},
  ];
  return (
    <Stage t={t} cam={cam} preset={GATE_DAY} seed="d3" grade="neutral" sky horizon={760} kind="sun" set={<IshtarGate t={t} />} people={people} close={t < CUT.s3 + 0.5}>
      <Label text="DANIEL 1 · 605 BC" at={CUT.s3 + 0.18} until={CUT.s4} x={540} y={212} anchor="middle" size={56} t={t} />
      <Label text="ABOUT 15" at={T.teenage - 0.05} until={CUT.s4} x={540} y={304} anchor="middle" size={66} t={t} />
    </Stage>
  );
};
export const SHOT_NAMES = ['storybook', 'the young man', 'teen at the gate', 'babylon falls', 'the rivals', 'the ban', 'the window', 'as he did before', 'the king trapped', 'the stone', 'the king runs', 'the call', 'the answer', 'count the years', 'about eighty'];
