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
import {at3, charKey3, lampPlans3, lightPlan3} from '../engine/light/LightPlan3';
import {Lit, atOfPx, viewFromFigure} from '../engine/light/LightKit';
import type {Cam3} from '../engine/camera/Lens';
import {frameExact, springLead, springMove} from '../engine/camera/CameraStd';
import {locoRig, planRoute, routeAt, type Route} from '../engine/motion/Locomotion';
import {OtsShoulder} from '../engine/OtsShoulder';
import {checkHero, type HeroPlan} from '../engine/acting/HeroMoment';
import {foldedHands, rigProps} from '../engine/hands/TwoHands';
import {heldKit} from '../props/kit/PropKit';
import {Label, VerseCard} from '../engine/words/WordsKit';
import {CUT, T, wordsD} from './danielTimes';
import {BABYLONIAN, DANIEL_BOOK, DANIEL_OLD, DANIEL_OLD_BACK, DANIEL_TEEN, KING_DARIUS, RIVAL_A, RIVAL_B, captive, guard} from './DanielCast';
import {Cam2, DecreeInsert, PitInterior, PitLight, PitUp, RealLion, RedCircle, RedMark, StoryLion, StoryPage, Tally, ease} from './DanielArt';
import {KeyWord} from '../engine/words/WordsKit';
import {LightReveal} from '../fx/spectacle/Spectacle';
import {checkSpectacle, spectacleTimes, type SpectaclePlan} from '../fx/spectacle/SpectaclePlan';
import {HALL, IshtarGate, PalaceHall, PitStone, PitYard, ROOM, UpperRoomWest} from './DanielSets';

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
              <LampstandStyle hands="classic" close={close}>
                <Lit plan={BOOK_PLAN} at={atOfPx(BOOK_VIEW, BOOK.x, BOOK.groundY)} shadow={false} dim={false}>
                  <LampRig look={DANIEL_BOOK} x={BOOK.x} y={BOOK.groundY} scale={BOOK.k} t={t} seed={21} holy autoPose={false} darts={false} weight={false} blinks={false} life={{blink: 0}}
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
      render: (p) => <LampstandStyle hands="classic" close={close}><Lit plan={plan} at={at} shadow={false} shade={q.shade} dim={dim}>{q.draw(p)}</Lit></LampstandStyle>};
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
const G3A = frameExact(0, TEEN_EYES, 1.5, 0.32 * 1920, 0, 2, 24) as Cam3, G3B = frameExact(0, [0.12, 1.33, 0], 3.05, 0.4 * 1920, -7, 3, 36) as Cam3;
const camGate3 = (t: number): Cam3 => drift(springMove(t, CUT.s3 + 0.15, G3A, G3B, 0.95), ease((t - CUT.s3) / (CUT.s4 - CUT.s3)), [0.05, 0.02, 0.16]);
export const TeenAtGate: React.FC<{t: number}> = ({t}) => {
  const cam = camGate3(t), spear = heldKit('spear', {t, side: 'r'});
  // his eyes: on us; up at the walls as the camera opens out; down at the rope on "prisoner"
  const up = ease((t - (T.babylon1 - 0.1)) / 0.5) * (1 - ease((t - (T.prisoner - 0.3)) / 0.45)), down = ease((t - (T.prisoner - 0.2)) / 0.5);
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

/* walking with planned footprints, for a figure that walks TOWARD or AWAY from the lens: the feet barely move across the
   picture (their forward travel is in depth), the arms swing a little, the head rides the step. `dir` +1 = toward the
   camera (+z), -1 = away. Returns where the feet are (metres) and the rig props. */
const U = 400;
const walker = (route: Route, t: number, x: number, z0: number, dir: 1 | -1) => {
  const f = routeAt(route, t), moving = t > route.t0 && t < route.tEnd;
  return {pos: [x, 0, z0 + dir * f.x / U] as V3, props: (p: {x: number; y: number; scale: number}) => {
    if (!moving) return {};
    const lr = locoRig(f, {scale: p.scale, groundY: p.y, originX: 0, front: true}), ft = lr.life.feet, kf = 0.1;
    return {pose: 'idle', weight: false, headAdd: [lr.headAdd[0] * kf, lr.headAdd[1]] as [number, number],
      life: {...lr.life, feet: {...ft, l: {...ft.l, fwd: ft.l.fwd * kf}, r: {...ft.r, fwd: ft.r.fwd * kf}, armL: ft.armL * 0.45, armR: ft.armR * 0.45, travel: 1}}} as Record<string, unknown>;
  }};
};

/* =====================================================================================================================
   SHOT 4 · 8.8 - 11.4 s · THE NIGHT BABYLON FELL  ·  "He was still there the night Babylon fell."
   The SAME blue gate (so the place is known again), now at night. Old Daniel from BEHIND, close at the left: white hair,
   cream robe, the blue sash. Persian soldiers with torches come through the gateway toward us. No fighting is shown
   (the city was taken without a battle: the Nabonidus Chronicle). Label: 539 BC · BABYLON FALLS. A slow push.
   ===================================================================================================================== */
const NIGHT_GATE: PaintedPreset = {...PAINTED_PRESETS.night, keyDir: [0.4, 0.72, -0.3], keyI: 1.7};
const D4_HEAD: V3 = [-0.5, 1.5, 1.3];
const G4A = frameExact(0, D4_HEAD, 4.3, 0.44 * 1920, -15, 5, 40, 300) as Cam3, G4B = frameExact(0, D4_HEAD, 3.7, 0.45 * 1920, -12, 4, 40, 320) as Cam3;
const SOLDIERS4 = [{x: 1.75, z0: -9.6, i: 0, delay: 0, torch: true}, {x: 3.1, z0: -10.6, i: 1, delay: 0.35, torch: false}, {x: 4.1, z0: -12.0, i: 2, delay: 0.7, torch: true}];
const ROUTES4 = SOLDIERS4.map((q, k) => planRoute({t0: CUT.s4 - 0.6 + q.delay, x0: 0, legs: [{to: 2.6 * U, style: 'proud'}], seed: 40 + k, facing0: 1}));
export const NightGate: React.FC<{t: number}> = ({t}) => {
  const cam = mixCam(G4A, G4B, ease((t - CUT.s4) / (CUT.s5 - CUT.s4 + 0.4)));
  const ws = SOLDIERS4.map((q) => ({pos: [q.x, 0, q.z0 + 2.6] as V3, props: (_p: unknown) => ({}) as Record<string, unknown>}));
  const torches = SOLDIERS4.map((q, k) => ({on: q.torch, at: [q.x + 0.32, 1.95, ws[k].pos[2] + 0.05] as V3})).filter((q) => q.on);
  const plans = [lightPlan3({cam, key: NIGHT_GATE.keyDir, kind: 'moon', t}), ...lampPlans3({cam, lamps: torches.map((q) => ({kind: 'torch' as const, at: q.at})), t})];
  const people: P3[] = [
    ...SOLDIERS4.map((q, k): P3 => {
      const torch = q.torch ? heldKit('torch', {t, lit: true, side: 'r', seed: k}) : heldKit('spear', {t, side: 'r'});
      return {id: `p${k}`, pos: ws[k].pos, draw: (p) => <LampRig {...p} look={guard(q.i)} t={t + k * 1.7} seed={50 + k} shadow={false} autoPose={false} darts={false} acting={[[-1, 'stern']] as never} turn={[-0.3, 0.15, -0.1][k]} lookX={[-0.5, 0.2, -0.3][k]}
        {...(torch ? {...rigProps(torch.plan), hold: torch.hold} : {})} {...ws[k].props(p)} />};
    }),
    {id: 'daniel', pos: [D4_HEAD[0], 0, D4_HEAD[2]], draw: (p) => <LampRig {...p} look={DANIEL_OLD_BACK} t={t} seed={23} holy back shadow={false} autoPose={false} weight={false} />},
  ];
  return (
    <Stage t={t} cam={cam} preset={NIGHT_GATE} seed="d4" grade="neutral" sky horizon={700} plans={plans} set={<IshtarGate t={t} night />} people={people} particles="embers">
      <Label text="539 BC · BABYLON FALLS" at={T.night - 0.05} until={CUT.s5} x={540} y={250} anchor="middle" size={58} t={t} />
    </Stage>
  );
};

/* =====================================================================================================================
   SHOT 5 · 11.4 - 14.9 s · THE RIVALS  ·  "His rivals wanted him gone, and knew he prayed."
   An evening palace hall. One rival's dark shoulder fills the lower left (over-the-shoulder); the other faces him, serious
   and smooth, never a villain's face. Behind them a doorway opens on a small lit room: old Daniel, small and far, from
   behind, hands lifted at his window. On "knew he prayed" the camera pushes between the two men toward that doorway.
   ===================================================================================================================== */
const HALL_P: PaintedPreset = {...PAINTED_PRESETS.lamp, keyDir: [0.35, 0.5, 0.6], fog: ['#3A2A1E', '#33251A', '#2A1E14'], fogNear: 5, fogFar: 26};
const RB: V3 = [0.62, 0, -0.5], D5: V3 = [HALL.win[0], 0, HALL.roomBack + 1.15];
const C5A: Cam3 = {pos: [-0.35, 1.62, 3.6], target: [0.3, 1.32, -1.2], fov: 38}, C5B: Cam3 = {pos: [-0.12, 1.55, 1.15], target: [-0.1, 1.15, -8.5], fov: 34};
const camHall5 = (t: number): Cam3 => drift(springMove(t, T.knew - springLead(1.0) + 0.25, C5A, C5B, 1.0), ease((t - CUT.s5) / (CUT.s6 - CUT.s5)), [0.04, 0, -0.08]);
export const Rivals: React.FC<{t: number}> = ({t}) => {
  const cam = camHall5(t);
  const plans = lampPlans3({cam, lamps: [{kind: 'lamp', at: [-1.55, 1.62, -2.2]}, {kind: 'lamp', at: [1.25, 1.62, -2.2]}, {kind: 'window', at: [HALL.win[0], 1.55, HALL.roomBack - 0.2]}], t});
  // he looks at the man whose shoulder we see; on "knew he prayed" his eyes slide to the doorway behind (he knows where to look)
  const slide = ease((t - (T.knew - 0.1)) / 0.3);
  const people: P3[] = [
    {id: 'daniel', pos: D5, height: 1.75, draw: (p) => <LampRig {...p} look={DANIEL_OLD_BACK} t={t} seed={23} holy back shadow={false} autoPose={false} weight={false}
      hands={{l: [-200, -420], r: [200, -428]}} handShape={{l: 'open', r: 'open'}} />},
    {id: 'rivalB', pos: RB, draw: (p) => <LampRig {...p} look={RIVAL_B} t={t} seed={42} shadow={false} autoPose={false} darts={false}
      acting={[[-1, 'skepticism'], [T.knew, 'stern', 0.6]] as never} turn={-0.32} lookX={-0.7 + 0.45 * slide} lookY={-0.05} {...rigProps(foldedHands())} />},
  ];
  const ots = 1 - ease((t - (T.knew - 0.25)) / 0.6);
  return (
    <Stage t={t} cam={cam} preset={HALL_P} seed="d5" grade="covenant" plans={plans} set={<PalaceHall t={t} noCols />} people={people} dim={0.5}>
      {ots > 0.01 && <Over><LampstandStyle hands="classic"><OtsShoulder look={RIVAL_A} side="left" t={t} scale={2.35} y={3020} blur={4} dim={0.35} seed={41} drift={-560 * (1 - ots)} /></LampstandStyle></Over>}
      <Label text="DANIEL 6:4" at={T.rivals + 0.05} until={CUT.s6} x={540} y={230} anchor="middle" size={56} t={t} />
    </Stage>
  );
};

/* =====================================================================================================================
   SHOT 7 · 18.3 - 22.5 s · THE WINDOW (THE ONE HERO MOMENT)  ·  "But Daniel went home, knelt at his open window, and prayed."
   His upper room, the low sun in the west window (toward Jerusalem). From BEHIND: two slow steps to the window, down on
   his knees ON "knelt", the head bows, then both open hands lift ON "prayed". The camera pushes from full figure to medium
   and ARRIVES just before the knees land, then holds (with a drift). Light: the window.
   ===================================================================================================================== */
const ROOM_P: PaintedPreset = {...PAINTED_PRESETS.golden, keyDir: [0.0, 0.25, -1], sky: null, bg: '#2A1E14', fog: ['#4A3424', '#3A2A1C', '#2A1E14'], fogNear: 6, fogFar: 24, clouds: 0};
const D7_Z0 = -0.35, D7_Z1 = ROOM.back + 0.85;
const ROUTE7 = planRoute({t0: CUT.s7 + 0.1, x0: 0, legs: [{to: (D7_Z0 - D7_Z1) * U, style: 'aged'}], seed: 71, facing0: 1});
export const KNEEL_AT = T.knelt - 0.4;                       // the rig's kneel takes 12 frames: the knees land on "knelt"
export const LIFT_AT = T.prayed2 - 0.42;                     // the open hands arrive on "prayed"
const K7A = frameExact(0, [0, 1.42, D7_Z0], 3.8, 0.44 * 1920, 5, 6, 38) as Cam3, K7B = frameExact(0, [0, 1.0, D7_Z1], 3.0, 0.5 * 1920, 3, 8, 36) as Cam3;
const camRoom7 = (t: number): Cam3 => drift(springMove(t, T.knelt - 0.1 - springLead(1.0), K7A, K7B, 1.0), ease((t - CUT.s7) / (CUT.s9 - CUT.s7)), [0.03, -0.02, -0.12]);
/** old Daniel at the window: walking, then kneeling, hands lifting. `close` for the closer shot after it. */
const danielAtWindow = (t: number): P3 => {
  const w = walker(ROUTE7, t, 0, D7_Z0, -1), lift = ease((t - LIFT_AT) / 0.42);
  const kneeling = t >= KNEEL_AT;
  // from behind, hands are only seen where a real person's would be: hanging at the sides, then lifted beside the head
  const hands = {l: [-104 - 100 * lift, -218 - 200 * lift] as [number, number], r: [104 + 100 * lift, -220 - 202 * lift] as [number, number]};
  return {id: 'daniel', pos: w.pos, draw: (p) => <LampRig {...p} look={DANIEL_OLD_BACK} t={t} seed={23} holy back shadow={false} autoPose={false} darts={false} weight={false}
    {...(kneeling ? {pose: 'kneel', actionAt: KNEEL_AT} : w.props(p))} hands={hands} handShape={{l: lift > 0.4 ? 'open' : 'relaxed', r: lift > 0.4 ? 'open' : 'relaxed'}} />};
};
export const WINDOW_HERO: HeroPlan = {
  len: CUT.s8 - CUT.s7, see: 0.15, head: 0.3, windup: KNEEL_AT - 0.25 - CUT.s7, go: KNEEL_AT - CUT.s7, contact: T.knelt - CUT.s7, settled: T.knelt + 0.3 - CUT.s7,
  camStart: T.knelt - 0.1 - springLead(0.7) - CUT.s7, camArrive: T.knelt - 0.1 - CUT.s7, nextCut: CUT.s8 - CUT.s7,
};
export const windowHeroCheck = () => checkHero(WINDOW_HERO);
export const WindowPrayer: React.FC<{t: number}> = ({t}) => {
  const cam = camRoom7(t);
  const plans = [lightPlan3({cam, lamp: {kind: 'window', at: [ROOM.win[0], 1.6, ROOM.back - 0.2]}, t})];
  return (
    <Stage t={t} cam={cam} preset={ROOM_P} seed="d7" grade="covenant" plans={plans} set={<UpperRoomWest t={t} />} people={[danielAtWindow(t)]} dim={0.4} particles="dust">
      <Label text="TOWARD JERUSALEM" at={T.window - 0.05} until={CUT.s8} x={540} y={250} anchor="middle" size={56} t={t} />
    </Stage>
  );
};

/* =====================================================================================================================
   SHOT 8 · 22.5 - 25.0 s · "AS HE DID BEFORE"  ·  ""As he did before," the Bible says."
   Closer, from behind and a little to the side: his lifted hands and bowed white head against the window. The Scripture
   page for Daniel 6:10 in the top of the frame; "as he did before" lights as it is spoken. Captions are quiet meanwhile.
   ===================================================================================================================== */
const K8A = frameExact(0, [0, 1.15, D7_Z1], 2.7, 0.62 * 1920, 18, 7, 32) as Cam3, K8B = frameExact(0, [0, 1.15, D7_Z1], 2.45, 0.62 * 1920, 15, 7, 32) as Cam3;
const V610 = 'He went into his house (now his windows were open in his room toward Jerusalem) and he kneeled on his knees three times a day, and prayed... as he did before.';
export const AsBefore: React.FC<{t: number}> = ({t}) => {
  const cam = mixCam(K8A, K8B, ease((t - CUT.s8) / (CUT.s9 - CUT.s8 + 0.3)));
  const plans = [lightPlan3({cam, lamp: {kind: 'window', at: [ROOM.win[0], 1.6, ROOM.back - 0.2]}, t})];
  return (
    <Stage t={t} cam={cam} preset={ROOM_P} seed="d8" grade="covenant" plans={plans} set={<UpperRoomWest t={t} />} people={[danielAtWindow(t)]} dim={0.4} close particles="dust">
      <VerseCard refText="DANIEL 6:10" text={V610} words={wordsD} from={T.as - 0.05} to={T.bible - 0.05} at={CUT.s8 + 0.08} until={CUT.s9} y={0.25 * 1920} note="WORLD ENGLISH BIBLE" t={t} />
    </Stage>
  );
};
/* ===================================================================================== flat (2D) shots: shared pieces */
const Flat: React.FC<{t: number; seed: string; grade?: Grade; light?: {color: string; angle: number; strength: number}; vignette?: number; bg?: string;
  cam: {cx: number; cy: number; z: number; rot?: number}; children: React.ReactNode; over?: React.ReactNode}> = ({t, seed, grade = 'neutral', light, vignette = 0.16, bg = '#000', cam, children, over}) => (
  <SceneWrapper t={t} seed={seed} grade={grade} particles={null} vignette={vignette} grain={0.03} light={light} background={bg}>
    <AbsoluteFill><Over><Cam2 cx={cam.cx} cy={cam.cy} z={cam.z} rot={cam.rot ?? 0}>{children}</Cam2></Over></AbsoluteFill>
    {over}
  </SceneWrapper>
);
/** a person drawn flat, lit by ONE light plan made for where they stand */
const Lit2: React.FC<{x: number; y: number; k: number; az: number; height: number; kind: LightKind; close?: boolean; children: React.ReactNode}> = ({x, y, k, az, height, kind, close, children}) => {
  const view = viewFromFigure(x, y, k), plan = lightPlan({view, from: {az, height, kind}});
  return <LampstandStyle hands="classic" close={close}><Lit plan={plan} at={atOfPx(view, x, y)} shadow={false} dim={false}>{children}</Lit></LampstandStyle>;
};
const bump = (t: number, a: number, b: number) => (t <= a || t >= b ? 0 : Math.sin(((t - a) / (b - a)) * Math.PI));

/* =====================================================================================================================
   SHOT 6 · 14.9 - 18.3 s · THE BAN  ·  "So they had the king ban prayer for thirty days."
   From above: the decree on the king's table, NO PRAYER / 30 DAYS in plain English. His hand comes down and presses his
   ring into the clay ON "ban"; it lifts and the seal mark stays. "30 DAYS" is underlined in red on "thirty".
   ===================================================================================================================== */
export const Decree: React.FC<{t: number}> = ({t}) => {
  const k = ease((t - CUT.s6) / (CUT.s7 - CUT.s6));
  const cam = {cx: 552 + 24 * k, cy: 790 + 30 * k, z: 1.04 + 0.07 * k, rot: -0.6 + 0.8 * k};
  const line = c01((t - (T.thirty - 0.04)) / 0.3);
  return (
    <Flat t={t} seed="d6" cam={cam} light={{color: '#FFD49A', angle: 70, strength: 0.32}} vignette={0.22}
      over={<Label text="KING DARIUS · DANIEL 6:9" at={CUT.s6 + 0.15} until={CUT.s7} x={540} y={226} anchor="middle" size={52} t={t} />}>
      <DecreeInsert t={t} press={t - T.ban} skin={KING_DARIUS.skin ?? '#C99A6E'} skinShade="#A87650" />
      {line > 0 && <path d={`M 236 776 Q 540 ${790 + 6} ${236 + 610 * line} ${772 + 4 * line}`} fill="none" stroke="#C0281E" strokeWidth={14} strokeLinecap="round" />}
    </Flat>
  );
};

/* =====================================================================================================================
   SHOT 9 · 25.0 - 27.7 s · THE KING TRAPPED  ·  "So the king, trapped by his own law,"
   The same hall at dusk (cooler, the window beyond gone violet). King Darius close and a little from above (he is small
   now), his own sealed decree in his hand; his head sinks ON "law". The two rivals stand behind him, still. Grief, never
   anger.
   ===================================================================================================================== */
const HALL_DUSK: PaintedPreset = {...PAINTED_PRESETS.night, keyColor: '#B6A6DA', keyI: 2.2, keyDir: [0.2, 0.4, -0.9], fog: ['#3A3352', '#2E2A46', '#24223A'], fogNear: 4, fogFar: 18, bg: '#24223A'};
const K9_EYES: V3 = [0, 1.5, 0.5];
const K9A = frameExact(0, K9_EYES, 2.55, 0.37 * 1920, -12, 13, 34, 400) as Cam3, K9B = frameExact(0, K9_EYES, 2.3, 0.37 * 1920, -9, 15, 34, 410) as Cam3;
export const KingTrapped: React.FC<{t: number}> = ({t}) => {
  const cam = mixCam(K9A, K9B, ease((t - CUT.s9) / (CUT.s10 - CUT.s9 + 0.3)));
  const plans = [lightPlan3({cam, key: HALL_DUSK.keyDir, kind: 'dusk', t})];
  const sink = ease((t - (T.law - 0.22)) / 0.5);
  const people: P3[] = [
    {id: 'rivalA', pos: [1.15, 0, -2.2], draw: (p) => <LampRig {...p} look={RIVAL_A} t={t} seed={41} shadow={false} autoPose={false} darts={false} acting={[[-1, 'solemn']] as never} lookX={-0.6} turn={-0.25} {...rigProps(foldedHands())} />},
    {id: 'rivalB', pos: [2.15, 0, -3.3], draw: (p) => <LampRig {...p} look={RIVAL_B} t={t} seed={42} shadow={false} autoPose={false} darts={false} acting={[[-1, 'skepticism']] as never} lookX={-0.7} turn={-0.3} {...rigProps(foldedHands())} />},
    {id: 'king', pos: [K9_EYES[0], 0, K9_EYES[2]], draw: (p) => <LampRig {...p} look={KING_DARIUS} t={t} seed={31} shadow={false} autoPose={false} darts={false}
      acting={[[-1, 'concern'], [T.trapped, 'sad']] as never} pitch={0.32 * sink} lookY={-0.35 * sink} hands={{l: [-104, -218], r: [104, -220]}} handShape={{l: 'relaxed', r: 'relaxed'}} />},
  ];
  return (
    <Stage t={t} cam={cam} preset={HALL_DUSK} seed="d9" grade="exile" plans={plans} set={<PalaceHall t={t} sky="#7E74B4" unlit />} people={people} dim={0.5}>
      <Label text="A LAW HE CANNOT CHANGE" at={T.trapped - 0.05} until={CUT.s10} x={540} y={232} anchor="middle" size={54} t={t} />
    </Stage>
  );
};

/* =====================================================================================================================
   SHOT 10 · 27.7 - 29.3 s · THE STONE  ·  "threw him to the lions."
   From above, at dusk: the pit's dark mouth, two lion eyes in it, and the flat stone pushed over it by two guards (seen
   from above: the tops of their heads, shoulders, arms). The last sliver of dark closes ON "lions." Dust at the rim. Daniel
   is not shown being thrown (Daniel 6:16-17: a stone was laid on the mouth of the den and sealed).
   ===================================================================================================================== */
const PIT = {x: 540, y: 980, rx: 300, ry: 205};
const StoneTop: React.FC<{t: number; k: number}> = ({t, k}) => {
  const slabY = PIT.y - 820 * (1 - k), sw = 780, sh = 560, top = slabY - sh / 2;
  const eyeOn = 1 - bump(t, 28.05, 28.25);
  const guards = [{x: 370, sleeve: '#8A2C22', hair: '#2A1C12'}, {x: 700, sleeve: '#5E6A34', hair: '#1E140C'}];
  return (
    <g>
      <rect x={-200} y={-200} width={1480} height={2320} fill="#4E4A5E" />
      {Array.from({length: 9}, (_, r) => Array.from({length: 7}, (_, c) => <rect key={`${r}-${c}`} x={-180 + c * 220 + (r % 2) * 110} y={-120 + r * 250} width={210} height={240} rx={14} fill="#5E5A70" stroke="#2E2A3C" strokeWidth={5} opacity={0.9} />))}
      {/* the curb of big stones round the mouth */}
      <ellipse cx={PIT.x} cy={PIT.y + 14} rx={PIT.rx + 96} ry={PIT.ry + 80} fill="#706A80" stroke="#1B1611" strokeWidth={7} />
      {Array.from({length: 14}, (_, i) => { const a = (i / 14) * Math.PI * 2; return <path key={i} d={`M ${PIT.x + Math.cos(a) * PIT.rx} ${PIT.y + Math.sin(a) * PIT.ry} L ${PIT.x + Math.cos(a) * (PIT.rx + 96)} ${PIT.y + 14 + Math.sin(a) * (PIT.ry + 80)}`} stroke="#1B1611" strokeWidth={5} />; })}
      <ellipse cx={PIT.x} cy={PIT.y} rx={PIT.rx} ry={PIT.ry} fill="#0A0806" stroke="#1B1611" strokeWidth={7} />
      <ellipse cx={PIT.x} cy={PIT.y - PIT.ry * 0.55} rx={PIT.rx * 0.9} ry={PIT.ry * 0.4} fill="#2A2018" opacity={0.6} />
      {/* two amber eyes looking up out of the dark */}
      <g opacity={0.95}>{[-30, 30].map((dx, i) => <ellipse key={i} cx={PIT.x + 40 + dx} cy={PIT.y + 60} rx={11} ry={8 * eyeOn + 0.5} fill="#E6A632" />)}</g>
      {/* the slab: its thickness shows on the leading edge */}
      <rect x={PIT.x - sw / 2} y={top + 34} width={sw} height={sh} rx={40} fill="#3E3A4C" stroke="#1B1611" strokeWidth={7} />
      <rect x={PIT.x - sw / 2} y={top} width={sw} height={sh} rx={40} fill="#858096" stroke="#1B1611" strokeWidth={8} />
      <path d={`M ${PIT.x - 260} ${top + 120} q 80 -20 150 10 M ${PIT.x + 60} ${top + 380} q 90 14 170 -12 M ${PIT.x - 120} ${top + 300} l 40 22`} stroke="#625D74" strokeWidth={6} fill="none" strokeLinecap="round" />
      {/* the guards from above: shoulders, the top of the head, both arms reaching down to the slab's back edge */}
      {guards.map((g, i) => {
        const hy = top + 34, sy = hy - 330, sway = Math.sin(t * 2.2 + i * 2) * 3;
        return (
          <g key={i} transform={`translate(${sway} 0)`}>
            {[-70, 70].map((dx, j) => (
              <g key={j}>
                <path d={`M ${g.x + dx * 1.3} ${sy + 40} L ${g.x + dx * 0.9} ${hy - 30}`} stroke="#1B1611" strokeWidth={70} strokeLinecap="round" />
                <path d={`M ${g.x + dx * 1.3} ${sy + 40} L ${g.x + dx * 0.9} ${hy - 30}`} stroke={g.sleeve} strokeWidth={56} strokeLinecap="round" />
                <ellipse cx={g.x + dx * 0.9} cy={hy + 4} rx={34} ry={40} fill="#B98458" stroke="#1B1611" strokeWidth={6} />
                {[-18, -6, 6, 18].map((fx, n) => <path key={n} d={`M ${g.x + dx * 0.9 + fx} ${hy + 10} v 26`} stroke="#8A5E3C" strokeWidth={4} strokeLinecap="round" />)}
              </g>
            ))}
            <ellipse cx={g.x} cy={sy} rx={150} ry={70} fill={g.sleeve} stroke="#1B1611" strokeWidth={7} />
            <circle cx={g.x} cy={sy - 22} r={66} fill={g.hair} stroke="#1B1611" strokeWidth={7} />
            <path d={`M ${g.x - 64} ${sy - 10} Q ${g.x} ${sy + 18} ${g.x + 64} ${sy - 10}`} stroke="#B8302A" strokeWidth={12} fill="none" />
          </g>
        );
      })}
      {/* dust where stone grinds on stone, as it closes */}
      {k > 0.82 && Array.from({length: 12}, (_, i) => { const u = c01((t - (T.lions2 - 0.12)) / 0.9), a = (i / 12) * Math.PI - Math.PI * 0.02;
        return <circle key={i} cx={PIT.x + Math.cos(a) * (PIT.rx + 60 + 90 * u)} cy={PIT.y + 150 + Math.sin(a) * (60 + 70 * u)} r={20 + 30 * u} fill="#C8B89A" opacity={0.42 * (1 - u)} style={{filter: 'blur(6px)'}} />; })}
    </g>
  );
};
export const StoneShut: React.FC<{t: number}> = ({t}) => {
  const k = ease(c01((t - (CUT.s10 + 0.05)) / (T.lions2 - (CUT.s10 + 0.05))));
  const s = c01((t - CUT.s10) / (CUT.s11 - CUT.s10));
  const shake = 0;
  return (
    <Flat t={t} seed="d10" grade="exile" cam={{cx: 540 + shake, cy: 900 + 20 * s, z: 1.02 + 0.05 * s}} light={{color: '#A8A6D8', angle: 120, strength: 0.25}} vignette={0.3}>
      <StoneTop t={t} k={k} />
    </Flat>
  );
};

/* =====================================================================================================================
   SHOT 11 · 29.3 - 31.2 s · THE KING RUNS  ·  "At dawn he ran to the pit:"
   A short pale flash (the night is over). The same courtyard in the cold light before sunrise: the sealed stone on the pit
   in front of us, and the king hurrying toward it from the palace door (a planned, hurried walk). Two guards by the pit.
   ===================================================================================================================== */
const DAWN_COLD: PaintedPreset = {...PAINTED_PRESETS.dawn, litTint: [0.9, 0.96, 1.14], shadowTint: [0.6, 0.68, 0.96], termTint: [0.92, 0.98, 1.12], groundBounce: [0.9, 0.95, 1.06], hemiSky: '#A8B4D0', hemiGround: '#5A5E6E', keyColor: '#E2E2F0', keyI: 2.7, keyDir: [0.6, 0.28, -0.5], fog: ['#7484B4', '#8494C2', '#98A6CE'], fogNear: 6, fogFar: 26, bg: '#98A6CE', clouds: 0.08, sky: 'overcast'};
const ROUTE11 = planRoute({t0: CUT.s11 - 1.1, x0: 0, legs: [{to: 3.9 * U, style: 'hurried'}], seed: 111, facing0: 1});
const C11: Cam3 = {pos: [0.7, 2.7, 4.3], target: [0.05, 0.85, -3.6], fov: 40};
export const KingRuns: React.FC<{t: number}> = ({t}) => {
  const s = ease((t - CUT.s11) / (CUT.s12 - CUT.s11));
  const cam = drift({...C11, pos: [C11.pos[0] - 0.12 * s, C11.pos[1], C11.pos[2] - 0.35 * s]}, s, [0.02, 0, -0.04]);
  const w = walker(ROUTE11, t, 0.1, -6.9, 1);
  const plans = [lightPlan3({cam, key: DAWN_COLD.keyDir, kind: 'overcast', t})];
  const flash = 0.42 * (1 - c01((t - CUT.s11) / 0.11));
  const people: P3[] = [
    ...[{x: -1.05, z: -2.5, i: 0}, {x: 1.1, z: -2.8, i: 1}].map((g): P3 => ({id: `g${g.i}`, pos: [g.x, 0, g.z], draw: (p) => {
      const sp = heldKit('spear', {t, side: 'r'});
      return <LampRig {...p} look={guard(g.i)} t={t} seed={60 + g.i} shadow={false} autoPose={false} darts={false} acting={[[-1, 'stern']] as never} lookX={g.x < 0 ? 0.5 : -0.5} turn={g.x < 0 ? 0.3 : -0.3} {...(sp ? {...rigProps(sp.plan), hold: sp.hold} : {})} />;
    }})),
    {id: 'king', pos: w.pos, draw: (p) => <LampRig {...p} look={KING_DARIUS} t={t} seed={31} shadow={false} autoPose={false} darts={false} acting={[[-1, 'concern']] as never} lookY={-0.3} {...w.props(p)} />},
  ];
  return (
    <Stage t={t} cam={cam} preset={DAWN_COLD} seed="d11" grade="neutral" sky horizon={640} plans={plans} set={<PitYard t={t} cool />} front={<PitStone t={t} sealed />} people={people}>
      <AbsoluteFill style={{background: '#F2EEFF', opacity: flash}} />
    </Stage>
  );
};

/* =====================================================================================================================
   SHOT 12 · 31.2 - 33.4 s · THE CALL  ·  ""Daniel! Did your God save you?""
   From the bottom of the pit, looking UP: rings of stone, the round mouth; the stone slides away, the morning comes in,
   and the king leans over the rim, looking down at us. His mouth moves on his OWN words only. Label DANIEL 6:20.
   ===================================================================================================================== */
const MOUTH: [number, number] = [540, 700];
/** mouth shapes from the word times: open in the middle of each word, closed between words (no generic flapping) */
const visemeAt = (t: number, from: number, to: number) => {
  if (t < from || t > to) return 'X';
  const w = wordsD.find((q) => q.start <= t && t < q.end);
  if (!w) return 'X';
  const p = (t - w.start) / Math.max(0.05, w.end - w.start), n = w.word.length;
  const len = w.end - w.start, opens = len > 0.42 ? 2 : 1, ph = (p * opens) % 1;
  void n;
  return ph < 0.25 || ph > 0.75 ? 'B' : 'C';
};
export const PitCall: React.FC<{t: number}> = ({t}) => {
  const open = ease(c01((t - (CUT.s12 - 0.05)) / 0.45)), lean = ease(c01((t - (CUT.s12 + 0.12)) / 0.42));
  const s = ease((t - CUT.s12) / (CUT.s13 - CUT.s12));
  const kx = MOUTH[0] - 10, kk = 0.92, ky = MOUTH[1] + 150 + 582 * kk + 300 * (1 - lean);
  return (
    <Flat t={t} seed="d12" cam={{cx: 540, cy: 900 - 20 * s, z: 1.0 + 0.06 * s}} light={{color: '#FFE6B8', angle: 90, strength: 0.35}} vignette={0.24}
      over={<Label text="DANIEL 6:20" at={CUT.s12 + 0.25} until={CUT.s13} x={540} y={236} anchor="middle" size={56} t={t} />}>
      <PitUp t={t} open={open} mouth={MOUTH} r={330} cool={1}>
        <Lit2 x={kx} y={ky} k={kk} az={180} height={62} kind="overcast" close>
          <LampRig look={KING_DARIUS} x={kx} y={ky} scale={kk} t={t} seed={31} autoPose={false} darts={false} weight={false}
            acting={[[-1, 'concern'], [T.save, 'fear']] as never} viseme={visemeAt(t, T.call - 0.02, T.called - 0.1)} hands={{l: [-140, -440], r: [140, -444]}} handShape={{l: 'open', r: 'open'}} />
        </Lit2>
      </PitUp>
    </Flat>
  );
};

/* =====================================================================================================================
   SHOT 13 · 33.4 - 37.7 s · THE ANSWER  ·  "Daniel called back, unhurt: God had shut the lions' mouths."
   In the pit, in the light now falling in: old Daniel from behind, large at the left, standing, unhurt; a lion lying in
   the light pool, mouth shut, a slow blink; another in the dark. The camera pushes to the lion's closed mouth ON "shut".
   ===================================================================================================================== */
const LION13 = {x: 470, y: 1330, k: 1.0};
export const Answer: React.FC<{t: number}> = ({t}) => {
  const go = ease(c01((t - (T.shut - 1.0)) / 1.0)), s = ease((t - CUT.s13) / (CUT.s14 - CUT.s13));
  const cam = {cx: mix(560, 760, go) + 10 * s, cy: mix(980, 1140, go), z: mix(1.0, 1.3, go) + 0.03 * s};
  const slow = bump(t, T.mouths - 0.2, T.mouths + 0.7);
  return (
    <Flat t={t} seed="d13" grade="covenant" cam={cam} light={{color: '#D6E0F4', angle: 95, strength: 0.3}} vignette={0.26}
      over={<Label text="DANIEL 6:22" at={CUT.s13 + 0.2} until={CUT.s14} x={540} y={232} anchor="middle" size={56} t={t} />}>
      <PitInterior t={t} light={0.85} floorY={1250} cx={620} cool={1} />
      <RealLion x={820} y={1150} k={0.62} flip t={t} seed={12} dark={0.55} />
      <RealLion x={LION13.x} y={LION13.y} k={LION13.k} t={t} seed={7} lookUp={0.25} blink={slow > 0.05 ? slow : undefined} />
      <PitLight t={t} light={0.8} x={640} floorY={1360} color={['#DCE8FF', '#A6C0EE']} />
      <Lit2 x={200} y={2140} k={2.05} az={30} height={70} kind="overcast">
        <LampRig look={DANIEL_OLD_BACK} x={200} y={2140} scale={2.05} t={t} seed={23} holy back autoPose={false} darts={false} weight={false} />
      </Lit2>
    </Flat>
  );
};

/* =====================================================================================================================
   SHOT 14 · 37.7 - 41.8 s · COUNT THE YEARS  ·  "But he had come as a teenager, sixty-six years earlier."
   The sum, on screen: the boy at the left under 605 BC (ABOUT 15), the old man at the right as a dark shape under 539 BC
   (his face is kept for the last shot), a bar filling between them, 66 YEARS landing ON "sixty-six". Dawn gold begins.
   ===================================================================================================================== */
const BAR = {x0: 290, x1: 790, y: 470};
export const CountYears: React.FC<{t: number}> = ({t}) => {
  const s = ease((t - CUT.s14) / (CUT.s15 - CUT.s14)), fill = ease(c01((t - (T.teenager + 0.2)) / (T.sixty + 0.08 - T.teenager - 0.2)));
  const old = c01((t - (T.sixty - 0.6)) / 0.4);
  return (
    <Flat t={t} seed="d14" cam={{cx: 540, cy: 960 - 10 * s, z: 1.0 + 0.04 * s}} light={{color: '#FFD08A', angle: 60, strength: 0.4}} vignette={0.14} bg="#7E9ED0"
      over={<>
        <KeyWord text="66 YEARS" at={T.sixty} until={CUT.s15} y={0.17 * 1920} size={140} motion="grow" t={t} />
        <Label text="605 BC (AGE 15) TO 539 BC" at={CUT.s14 + 0.05} until={CUT.s15} x={(BAR.x0 + BAR.x1) / 2} y={BAR.y + 76} anchor="middle" size={44} t={t} />
      </>}>
      <linearGradient id="cyDawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7E9ED0" /><stop offset="0.5" stopColor="#C4D0E0" /><stop offset="1" stopColor="#F0CF96" /></linearGradient>
      <rect x={-200} y={-200} width={1480} height={2320} fill="url(#cyDawn)" />
      <rect x={BAR.x0} y={BAR.y - 12} width={BAR.x1 - BAR.x0} height={24} rx={12} fill="#6E7E96" stroke="#1B1611" strokeWidth={5} />
      <rect x={BAR.x0} y={BAR.y - 12} width={(BAR.x1 - BAR.x0) * fill} height={24} rx={12} fill="#E6B54A" />
      {[BAR.x0, BAR.x1].map((x, i) => <circle key={i} cx={x} cy={BAR.y} r={22} fill={i === 0 || fill > 0.98 ? '#F2C65A' : '#6E7E96'} stroke="#1B1611" strokeWidth={6} />)}
      <Lit2 x={BAR.x0} y={1520} k={1.0} az={-40} height={45} kind="lowSun" close>
        <LampRig look={DANIEL_TEEN} x={BAR.x0} y={1520} scale={1.0} t={t} seed={22} holy autoPose={false} darts={false} weight={false} acting={[[-1, 'solemn']] as never} {...rigProps(foldedHands())} />
      </Lit2>
      <g opacity={0.2 + 0.7 * old} style={{filter: 'brightness(0)'}}>
        <LampRig look={DANIEL_OLD} x={BAR.x1} y={1520} scale={1.0} t={t} seed={23} holy autoPose={false} darts={false} weight={false} {...rigProps(foldedHands())} />
      </g>
      <RedMark x={BAR.x1 + 6} y={950} s={0.9} since={t - (T.earlier - 0.1)} />
    </Flat>
  );
};

/* =====================================================================================================================
   SHOT 15 · 41.8 - 45.8 s · ABOUT EIGHTY (THE SPECTACLE, AND THE LOOP)  ·  "In that pit, Daniel was not young: he was about eighty."
   The storybook picture's exact layout, made real: old Daniel standing where the boy stood, three real lions lying where
   the book's lions sat, stone walls, and the dawn light coming down through the mouth above. Dim on "not young"; the light
   reaches his lifted face ON "about". A lion lifts its eyes to him just before. ABOUT 80 where the headline was. Then a
   hard cut back to frame 0.
   ===================================================================================================================== */
export const SPECTACLE15: SpectaclePlan = {kind: 'lightReveal', at: T.about, why: 'the dawn light reaches his face: he was about eighty', holy: true, hold: 0.8};
const ST15 = spectacleTimes(SPECTACLE15);
export const spectacleCheck = () => checkSpectacle([SPECTACLE15], {dur: CUT.end, hero: T.knelt});
const D15 = {x: 540, y: 1352, k: 1.22};
export const Eighty: React.FC<{t: number}> = ({t}) => {
  const s = ease((t - CUT.s15) / (CUT.end - CUT.s15)), lift = ease(c01((t - (T.about - 0.55)) / 0.55));
  const cam = {cx: 540, cy: mix(930, 870, s), z: mix(1.0, 1.12, s)};
  return (
    <SceneWrapper t={t} seed="d15" grade="revelation" particles={null} vignette={0.2} grain={0.03} light={{color: '#FFE2A8', angle: 100, strength: 0.35}}>
      <LightReveal t={t} times={ST15} source={[640, -30]} size={[280, 200]} angle={98} spread={58} flash={0.3} hush={0.22} holyHead={[D15.x, 640]} seed="d15">
        {(k: number) => (
          <AbsoluteFill><Over><Cam2 cx={cam.cx} cy={cam.cy} z={cam.z}>
            <PitInterior t={t} light={0.45 + 0.55 * k} floorY={1240} cx={600} cool={1} />
            <RealLion x={700} y={1212} k={0.5} flip t={t} seed={8} lookUp={0.35 * c01((t - (T.about - 0.25)) / 0.3)} dark={0.4 * (1 - k)} />
            <RealLion x={20} y={1330} k={0.8} t={t} seed={3} dark={0.5 * (1 - k)} />
            <RealLion x={1060} y={1342} k={0.78} flip t={t} seed={5} dark={0.5 * (1 - k)} />
            <PitLight t={t} light={0.2 + 0.8 * k} x={600} floorY={1352} w0={170} w1={360} />
            <Lit2 x={D15.x} y={D15.y} k={D15.k} az={20} height={72} kind="window" close>
              <LampRig look={DANIEL_OLD} x={D15.x} y={D15.y} scale={D15.k} t={t} seed={23} holy autoPose={false} darts={false} weight={false}
                acting={[[-1, 'solemn'], [T.about - 0.4, 'wonder']] as never} pitch={-0.22 * lift} lookY={0.3 * lift} hands={{l: [-104, -218], r: [104, -220]}} handShape={{l: 'relaxed', r: 'relaxed'}} />
            </Lit2>
          </Cam2></Over></AbsoluteFill>
        )}
      </LightReveal>
      <KeyWord text="ABOUT 80" at={T.about} until={CUT.end + 1} y={0.16 * 1920} size={150} motion="stamp" t={t} />
    </SceneWrapper>
  );
};

export const SHOT_NAMES = ['storybook', 'the young man', 'teen at the gate', 'babylon falls', 'the rivals', 'the ban', 'the window', 'as he did before', 'the king trapped', 'the stone', 'the king runs', 'the call', 'the answer', 'count the years', 'about eighty'];
