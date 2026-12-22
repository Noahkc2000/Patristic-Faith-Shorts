/* FORGIVE, THE KING'S STORY REBUILT (Ultra T34 part 1, 2026-12-20). NOT part of the published video: a proof clip.
   The data (docs/forgive/retention_sheet.md): from 16 to 26 s the video fell from 85 % to 72 %; 16 to 19 s lost 1.5 to 2.1
   times what the trend expects. On screen then: a cut to a NEW place with THREE new people on the set-up line "Jesus told
   this story", and 1.5 s later a second new place where the servant is seen only from BEHIND and never moves.
   What this version changes, and with which tool:
     N1  "Jesus told this story."      ONE person, the one from frame 0, close (was three people in a new yard)
     N2  "A servant owes a king 10,000 talents, a mountain of silver, 60 million days of wages."
                                        ONE unbroken shot from the king's seat (was three shots, the servant seen from behind
                                        and never moving): he walks up to us, stops and looks up (planned walk); the camera
                                        settles on "10,000" (key word); on "a mountain" it pulls back and the heap he stood in
                                        front of is seen whole (the one spectacle, scaleReveal); on "million" he falls to his
                                        knees (the hero moment, Matt 18:26), which is what makes the heap tower over him
     N4  "The king forgives all of it" the king, low and close, his hand opens on "forgives"
     N5  "and takes the whole loss himself."   the IDENTICAL wide frame, the heap gone, daylight from the door, the man up
   So the hall is entered by ONE cut, not three. First try (kept as a lesson): a high wide looked DOWN on the heap, which
   made it a floor of coins, and the man, drawn over the set, seemed to stand in it.
   The heap is at TRUE size for the first time: 10,000 talents is about 340 tonnes of silver, 32 cubic metres solid, a
   loose pile some 4 m high and 8 m across.
   People: the one switch (LampstandStyle + LampRig + lampLook). Walk: planRoute. Kneel and rise: the story-pose shelf.
   Hands: hand plans. Camera: CameraStd spring + the spectacle's pull-back. Words: the words kit. The set, its light and the
   two looks are the OLD video's own (ForgiveSets / ForgiveScenes), so the difference seen is staging, acting and camera.
   Not used, because they wait for the owner's yes: the light plan, cloth, turned bodies. */
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Char3, InkBox, Stylized3DEnvironment, V3} from '../../engine/Stylized3DEnvironment';
import {PaintedPreset, PaintedSky, PaintedWorld, paintedRig} from '../../engine/PaintedLight';
import {DAY, Over, Wrap} from '../../joseph/JosephScenes';
import {NazarethYard} from '../../joseph/JosephSets';
import {HALL, SilverHeap, ThroneHall} from '../ForgiveSets';
import {HALL_P, KING, SERVANT} from '../ForgiveScenes';
import {CHRIST as CHRIST_BASE} from '../../characters/cast';
import {withCleanBeard} from '../../characters/Person';
import {LampRig, LampstandStyle, lampLook} from '../../engine/Lampstand';
import {OtsShoulder} from '../../engine/OtsShoulder';
import {T, tlF} from '../forgiveTimes';
import type {Cam3} from '../../engine/camera/Lens';
import {springLead, springMove} from '../../engine/camera/CameraStd';
import {checkSpectacle, scaleRevealCam, spectacleTimes, type SpectaclePlan} from '../../fx/spectacle/SpectaclePlan';
import {checkHero, type HeroPlan} from '../../engine/acting/HeroMoment';
import {poseById} from '../../engine/acting/StoryPoses';
import {StoryScene} from '../../engine/acting/StoryStage';
import {locoRig, planRoute, routeAt} from '../../engine/motion/Locomotion';
import {handOnChest, oneHand, rigProps} from '../../engine/hands/TwoHands';
import {KeyWord, Label, LampCaptions} from '../../engine/words/WordsKit';

const CHRIST = withCleanBeard(CHRIST_BASE);
const U = 400;
const c01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const ease = (x: number) => { const k = c01(x); return k * k * k * (k * (k * 6 - 15) + 10); };
const mixCam = (a: Cam3, b: Cam3, k: number): Cam3 => ({
  pos: [0, 1, 2].map((i) => a.pos[i] + (b.pos[i] - a.pos[i]) * k) as V3,
  target: [0, 1, 2].map((i) => a.target[i] + (b.target[i] - a.target[i]) * k) as V3, fov: a.fov + (b.fov - a.fov) * k});

/* ---------------- the cuts (every one on a word of the voice) ---------------- */
export const KR = {
  n1: T.jesus1,                 // "Jesus told this story."
  n2: T.servant - 0.16,         // "A servant owes a king 10,000 talents, a mountain of silver, 60 million days of wages." (runs under "The king")
  n4: T.forgives - 0.12,        // "forgives all of it"
  n5: T.takes - 0.16,           // "and takes the whole loss himself."
  end: T.but2,
};
export const KR_START = KR.n1, KR_FRAMES = Math.round((KR.end - KR.n1) * 30);

/* ---------------- where people stand (metres; the hall runs along z, the dais at the far end) ---------------- */
const KING_AT: V3 = [HALL.dais[0], HALL.daisH, HALL.dais[2] + 0.1], KING_EYES: V3 = [KING_AT[0], KING_AT[1] + 1.5, KING_AT[2]];
const SX = 0.55, S_Z0 = -0.9, S_Z1 = -1.7;            // the servant takes his last steps and stops 2.5 m from the dais
const STOP: V3 = [SX, 0, S_Z1];
const HEAP_AT: V3 = [0.7, 0, 3.6], HEAP_K = 2.1;       // the heap, at true size, fills the hall behind him
// the walk: footprints first. Planned once to learn how long it takes, then started so that he STOPS just after "10,000"
const LEGS = [{to: (S_Z0 - S_Z1) * U, style: 'fearful' as const}];
const WALK_S = planRoute({t0: 0, x0: 0, legs: LEGS, seed: 12, facing0: 1}).tEnd, STOP_T = T.talents + 0.3;
const ROUTE = planRoute({t0: STOP_T - WALK_S, x0: 0, legs: LEGS, seed: 12, facing0: 1});
const servantAt = (t: number) => { const f = routeAt(ROUTE, t); return {f, pos: [SX, 0, S_Z0 - f.x / U] as V3}; };

/* ---------------- the hero moment and the one spectacle (checked as numbers: tools/qa_king_rebuild.ts) ---------------- */
const FALL = poseById('fallToKnees')!;
const HIT = T.million + 0.02;                                    // the knees land on "million"
const GO = HIT - (FALL.timing.ant + FALL.timing.go);            // so the fall starts this much earlier
/** the hero moment is the second half of the long shot: it is counted from the word "a mountain" (the pull-back starts) */
const T0H = T.mountain - 0.2;
/** his eyes go back to the heap this long after the pull-back starts (then the head; both are back on the king before the fall) */
const LOOK0 = T0H + 0.27;
export const KING_HERO: HeroPlan = {
  len: KR.n4 - T0H,
  see: LOOK0 - T0H, head: LOOK0 + 0.12 - T0H, windup: GO - 0.42 - T0H, go: GO - T0H,
  contact: HIT - T0H, settled: HIT - T0H + 0.27,
  camStart: 0.12, camArrive: HIT - T0H - 0.1, nextCut: KR.n4 - T0H,
};
export const KING_SPECTACLE: SpectaclePlan = {
  kind: 'scaleReveal', at: HIT - 0.1, turn: HIT - 0.1 - (T0H + 0.12), hold: KR.n4 - (HIT - 0.1),
  why: 'the script says "a mountain of silver, 60 million days of wages": one man, then the size of what he owes',
  layers: ['the pull-back itself', 'one size label'], flash: 0,
};
const ST = spectacleTimes(KING_SPECTACLE);
export const kingRebuildChecks = () => ({
  hero: checkHero(KING_HERO),
  spectacle: checkSpectacle([KING_SPECTACLE], {dur: 48.3, hero: HIT, busy: []}),
  walk: {seconds: WALK_S, starts: STOP_T - WALK_S, stops: ROUTE.tEnd, cutToHall: KR.n2, cutToFace: KR.n2},
});

/* ---------------- the cameras ---------------- */
const J_EYES: V3 = [-0.2, 1.5, -0.9];
const camN1 = (t: number): Cam3 => mixCam({pos: [0.62, 1.66, 2.55], target: [-0.16, 1.3, -0.9], fov: 38}, {pos: [0.5, 1.64, 2.25], target: [-0.16, 1.31, -0.9], fov: 38}, ease((t - KR.n1) / (KR.n2 - KR.n1 + 0.3)));
// N2: from the king's seat. A spring push that settles ON "10,000", the aim riding his head while he walks; then, on
// "a mountain", the pull-back: the camera drops back and low beside the throne and the lens opens
const A2: Cam3 = {pos: [0.15, 1.8, -4.3], target: [SX, 1.34, S_Z1], fov: 44}, B2: Cam3 = {pos: [0.25, 1.72, -4.1], target: [SX, 1.34, S_Z1], fov: 44};
const WIDE: Cam3 = {pos: [0.85, 1.45, -5.5], target: [0.72, 0.9, 0.4], fov: 62};
const camN2 = (t: number): Cam3 => {
  if (t >= ST.turn0) return scaleRevealCam(t, {t0: ST.turn0, t1: ST.peak, detail: B2, wide: WIDE, keep: [SX, 0.95, S_Z1], drift: 0.03}) as Cam3;
  const c = springMove(t, T.talents - springLead(0.4), A2, B2, 0.4), z = servantAt(t).pos[2];
  // A walk TOWARD the lens is framed from the knees up: this rig carries a front walker's feet with the body, so a planted
  // foot would be seen to drift (the picture check measured 2.9 px a frame). The aim sits a little high while he is far.
  return {...c, target: [c.target[0], c.target[1] + 0.15 * (z - S_Z1) / (S_Z0 - S_Z1), z]};
};
const WIDE_END = camN2(KR.n4 - 1 / 30);
// N4: the king, low and close, from the kneeling man's side
const camN4 = (t: number): Cam3 => mixCam({pos: [0.55, 1.2, -0.95], target: [KING_EYES[0] + 0.12, KING_EYES[1] - 0.42, KING_EYES[2]], fov: 43}, {pos: [0.46, 1.22, -1.25], target: [KING_EYES[0] + 0.12, KING_EYES[1] - 0.41, KING_EYES[2]], fov: 43}, ease((t - KR.n4) / (KR.n5 - KR.n4 + 0.25)));
// N5: the same wide frame as the end of N2 (so the ONE change reads), still drifting a little
const camN5 = (t: number): Cam3 => mixCam(WIDE_END, {...WIDE_END, pos: [WIDE_END.pos[0] - 0.1, WIDE_END.pos[1] + 0.05, WIDE_END.pos[2]]}, ease((t - KR.n5) / (KR.end - KR.n5 + 0.3)));

/** the hall as this clip uses it: the old set with its heap taken out, the heap put back at true size behind the man, and
    the wall at the door end (the old cameras never looked that way, so the old set has none) */
const Hall: React.FC<{t: number; heap: boolean}> = ({t, heap}) => (
  <group>
    <ThroneHall t={t} heap={0} />
    <group position={[HEAP_AT[0] - HALL.heap[0], 0, HEAP_AT[2] - HALL.heap[2]]}><SilverHeap amount={heap ? HEAP_K : 0} /></group>
    <InkBox pos={[-4.75, 3.5, 6.3]} size={[6.5, 7, 0.6]} color="#CFC9BE" kind="painted" tex="plaster" />
    <InkBox pos={[4.75, 3.5, 6.3]} size={[6.5, 7, 0.6]} color="#CFC9BE" kind="painted" tex="plaster" />
    <InkBox pos={[0, 5.55, 6.3]} size={[3, 2.9, 0.6]} color="#CFC9BE" kind="painted" tex="plaster" />
    {[-1.72, 1.72].map((x) => <InkBox key={x} pos={[x, 2.05, 5.96]} size={[0.44, 4.1, 0.14]} color="#B9B2A6" kind="painted" tex="stone" edge={2} />)}
    <InkBox pos={[0, 4.22, 5.96]} size={[3.9, 0.36, 0.16]} color="#B9B2A6" kind="painted" tex="stone" edge={2} />
    <mesh position={[0, 2.05, 6.7]}><planeGeometry args={[3.3, 4.3]} /><meshBasicMaterial color="#FFF1CC" fog={false} side={2} /></mesh>
    <mesh position={[0, 0.02, 4.6]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[2.6, 3.2]} /><meshBasicMaterial color="#FFF1CC" fog={false} transparent opacity={0.3} /></mesh>
    {[-6.2, -4.4, -2.7, 2.7, 4.4, 6.2].map((x) => <InkBox key={`p${x}`} pos={[x, 2.9, 5.95]} size={[0.5, 5.8, 0.12]} color="#C2BBAF" kind="painted" tex="stone" edge={2} />)}
    {[-4.6, 4.6].map((x) => <InkBox key={`d${x}`} pos={[x, 0.55, 5.97]} size={[5.9, 1.1, 0.06]} color="#B4AC9F" kind="painted" tex="stone" edge={2} />)}
  </group>
);

/* ---------------- one view: the old video's wrapper, light and set; people through the one switch ---------------- */
const View: React.FC<{t: number; cam: Cam3; preset: PaintedPreset; seed: string; grade: 'neutral' | 'covenant' | 'revelation'; sky?: boolean; bg?: string; set: React.ReactNode; chars: Char3[]; children?: React.ReactNode}> =
({t, cam, preset, seed, grade, sky, bg, set, chars, children}) => {
  const PL = paintedRig(preset);
  return (
    <Wrap t={t} seed={seed} grade={grade} particles="dust">
      <AbsoluteFill>
        <Over>{sky ? <PaintedSky preset={preset} t={t} horizon={900} /> : <rect width={1080} height={1920} fill={bg ?? '#2A1E14'} />}</Over>
        <Stylized3DEnvironment t={t} camera={cam as never} transparent light={PL.light}
          set={<PaintedWorld preset={preset} t={t}>{set}</PaintedWorld>} characters={chars} />
      </AbsoluteFill>
      {children}
    </Wrap>
  );
};
const person = (id: string, pos: V3, draw: (p: {x: number; y: number; scale: number}) => React.ReactNode): Char3 => ({id, pos, render: (p) => <LampstandStyle hands="classic">{draw(p)}</LampstandStyle>});

/* the servant, standing still or walking, drawn from the front (he comes toward the lens) or from behind */
const servantChar = (t: number, o: {back?: boolean; lookUp?: number; lookBack?: number; headBack?: number; acting: [number, string, number?][]}): Char3 => {
  const W = servantAt(t);
  return person('servant', W.pos, (p) => {
    const moving = t < ROUTE.tEnd, lr = locoRig(W.f, {scale: p.scale, groundY: p.y, originX: 0, front: true}), ft = lr.life.feet, kf = 0.1;
    const feet = {...ft, l: {...ft.l, fwd: ft.l.fwd * kf}, r: {...ft.r, fwd: ft.r.fwd * kf}, armL: ft.armL * 0.4, armR: ft.armR * 0.4, travel: 1};
    const walk = moving ? ({pose: 'idle', weight: false, headAdd: [lr.headAdd[0] * kf, lr.headAdd[1]], life: {...lr.life, feet}} as Record<string, unknown>) : {};
    const lb = o.lookBack ?? 0, hb = o.headBack ?? 0;
    return <LampRig {...p} look={lampLook(SERVANT)} t={t} seed={92} shadow={false} autoPose={false} back={o.back} pitch={o.back ? 0 : -(o.lookUp ?? 0)} lookY={o.back ? 0 : -(o.lookUp ?? 0) * 0.8}
      lookX={0.85 * lb} turn={STAND_TURN * ease((t - ROUTE.tEnd) / 0.7) + 0.45 * hb} weight={false} darts={false} rim={false}
      acting={o.acting as never} {...walk} />;
  });
};
const kingChar = (t: number, o: {acting: [number, string, number?][]; give?: number; chest?: number; turn?: number; back?: boolean}): Char3 => person('king', KING_AT, (p) => {
  const give = o.give ?? 0, chest = o.chest ?? 0;
  // his right hand: at rest, then lifted and opened toward the man ("forgives"), or laid on his own chest ("himself")
  const plan = chest > 0.5 ? handOnChest('r') : give > 0.02 ? oneHand('r', [104 + 80 * give, -218 - 122 * give], {kind: 'open', palm: [-90, 35]} as never) : null;
  return <LampRig {...p} look={lampLook(KING)} t={t} seed={91} shadow={false} autoPose={false} back={o.back} turn={o.turn ?? 0} pitch={o.back ? 0 : 0.22} lookY={o.back ? 0 : 0.3}
    acting={o.acting as never} {...(plan ? rigProps(plan) : {})} />;
});

/* ---------------- the shots ---------------- */
const N1: React.FC<{t: number}> = ({t}) => {
  const open = ease((t - (T.story - 0.5)) / 0.5);
  const plan = oneHand('r', [112 + 46 * open, -224 - 62 * open], {kind: 'open', palm: [-90, 35]} as never);
  return (
    <View t={t} cam={camN1(t)} preset={DAY} seed="k1" grade="neutral" sky set={<NazarethYard t={t} bench={false} seamless />}
      chars={[person('christ', [J_EYES[0], 0, J_EYES[2]], (p) => <LampRig {...p} look={lampLook(CHRIST)} t={t} seed={61} holy shadow={false} autoPose={false} turn={0.28} lookX={0.35}
        acting={[[-1, 'calm']] as never} {...rigProps(plan)} />)]}>
      <Label text="MATTHEW 18" at={T.story - 0.1} until={KR.n2} x={540} y={330} anchor="middle" size={56} t={t} />
    </View>
  );
};
const SERVANT_KNEEL = {...FALL, expr: 'plea'};
/* ONE man, two rigs: he is drawn by the walking rig until the fall starts and by the story-pose rig after it. So that
   nothing jumps at the hand-over, both get the SAME face plan, the same head turn, no weight shift and no eye darts, and
   his glance back at the heap is over before the fall. */
const STAND_TURN = FALL.turn ?? 0.2;
const FACE: [number, string, number?][] = [[-99, 'concern'], [T.talents - 0.1, 'fear', 0.6]];
const FACE_KNEEL: [number, string, number?][] = [...FACE.map(([a, b, c]) => [a < -50 ? a : a - GO, b, c] as [number, string, number?]), [0.02, 'plea']];
const RISE = poseById('riseHealed')!;
/* N2 and N5 share one component so that N5 is the IDENTICAL picture with one change */
const HallShot: React.FC<{t: number; after?: boolean}> = ({t, after}) => {
  const kneeling = !after && t >= GO - 1 / 60;
  const servant: Char3 = after
    ? person('servant', STOP, (p) => <StoryScene pose={{...RISE, expr: 'relief'} as never} t={Math.max(RISE.timing.ant, t - (T.loss - RISE.timing.ant - RISE.timing.go))} x={p.x} groundY={p.y} k={p.scale} look={lampLook(SERVANT)} seed={92} hold={9} ground={false} />)
    : kneeling
      ? person('servant', STOP, (p) => <StoryScene pose={SERVANT_KNEEL as never} t={t - GO} x={p.x} groundY={p.y} k={p.scale} look={lampLook(SERVANT)} seed={92} hold={9} ground={false} acting={FACE_KNEEL} />)
      // standing: first he looks up at the king (us), then on "a mountain" his eyes and then his head go back over his shoulder to what he owes
      : servantChar(t, {lookUp: 0.3 * ease((t - (ROUTE.tEnd - 0.3)) / 0.5) * (1 - ease((t - LOOK0) / 0.25)),
        lookBack: ease((t - LOOK0) / 0.25) * (1 - ease((t - (GO - 0.5)) / 0.25)), headBack: ease((t - (LOOK0 + 0.12)) / 0.3) * (1 - ease((t - (GO - 0.42)) / 0.3)),
        acting: FACE});
  return (
    <View t={t} cam={after ? camN5(t) : camN2(t)} preset={HALL_P} seed="k2" grade={after ? 'revelation' : 'covenant'} set={<Hall t={t} heap={!after} />} chars={[servant]}>
      {(after || t > ST.turn0) && <Over><LampstandStyle hands="classic"><OtsShoulder look={lampLook(KING)} side="left" t={t} scale={2.3} y={3080} blur={5} dim={0.3} seed={91}
        drift={after ? 6 * (t - KR.n5) : -620 * (1 - ease((t - ST.turn0) / (ST.peak - ST.turn0)))} /></LampstandStyle></Over>}
      {after
        ? <KeyWord text="HE TAKES THE LOSS" at={T.whole - 0.05} until={KR.end} x={540} y={0.19 * 1920} size={84} motion="stamp" t={t} />
        : <>
          <KeyWord text="10,000 TALENTS" at={T.talents} until={T0H} x={540} y={0.17 * 1920} size={96} motion="slam" t={t} />
          <KeyWord text="60 MILLION" at={T.sixty} until={KR.n4} x={540} y={0.17 * 1920} size={112} motion="grow" t={t} />
          <Label text="DAYS' WAGES" at={T.days} until={KR.n4} x={540} y={0.17 * 1920 + 104} anchor="middle" size={52} t={t} />
        </>}
    </View>
  );
};
const N4: React.FC<{t: number}> = ({t}) => (
  <View t={t} cam={camN4(t)} preset={HALL_P} seed="k5" grade="revelation" set={<Hall t={t} heap />}
    chars={[kingChar(t, {acting: [[-1, 'peaceful'], [T.forgives - 0.15, 'gentle', 1]], give: ease((t - (T.forgives - 0.2)) / 0.5), turn: 0.12})]}>
    <Label text="MATTHEW 18:27" at={T.forgives} until={KR.n5} x={540} y={236} anchor="middle" size={56} t={t} />
  </View>
);

/* ---------------- the clip ---------------- */
export const KingRebuild: React.FC<{captions?: boolean; sound?: boolean}> = ({captions = true, sound = true}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig(), t = KR.n1 + frame / fps;
  const shot = t < KR.n2 ? <N1 t={t} /> : t < KR.n4 ? <HallShot t={t} /> : t < KR.n5 ? <N4 t={t} /> : <HallShot t={t} after />;
  return (
    <AbsoluteFill style={{background: '#14100C'}}>
      {shot}
      {/* the captions read the frame clock, so they are given the video's own clock (the clip starts at 15.9 s) */}
      {captions && <Sequence from={-Math.round(KR.n1 * fps)} layout="none"><LampCaptions tl={tlF} quiet={[[T.talents - 0.05, T.talents + 1.5], [T.sixty - 0.05, T.wages2 + 0.5], [T.whole - 0.1, KR.end]]} /></Sequence>}
      {sound && <Audio src={staticFile('forgive/voice.mp3')} startFrom={Math.round(KR.n1 * fps)} />}
    </AbsoluteFill>
  );
};
