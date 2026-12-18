/* CinematographyTest — QA comp for the Mastery 6/7 cinematography kit (2026-12-18). Six 5-second scenes on a 3D Judean
   market (World3DStage + the living-world pieces), each showing one film-crew move done with the real lens maths:
     1. DOLLY-ZOOM 85 → 24 mm on a vendor (non-holy): his face stays the same size while the street looms behind him;
     2. CRANE REVEAL: start low behind a stall's awning, rise over it — the town on the hill appears as the lens clears it;
     3. FOREGROUND WIPE: a porter crosses close to the lens and the cut to the reverse angle hides inside his body;
     4. RACK FOCUS: a jar near the lens → the two people talking → the houses far away (thin-lens blur per layer);
     5. OTS PAIR: over her shoulder onto him, then over his shoulder onto her — both from the SAME side of the line (180°);
     6. SCALE: WRONG (a 2.9 m man filmed at his own eye height reads normal) vs RIGHT (from a 1.5 m eye height, 24 mm,
        crown cut by the frame top, a normal man beside him, `scaleReads` = ok).
   The line at the top of each scene says what it shows (QA only). */
import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {CharacterStyleContext} from '../../characters/Person';
import {World3DStage, ground3D, walkers3D, group3D, groupPlans, place3D, House3D, Stall3D, Awning3D, Terrace3D, WearDecal, to3, type House3DSpec} from '../world/World3D';
import {InkBox, InkCylinder, Hills, type V3, type Char3} from '../Stylized3DEnvironment';
import {PaintedSky, PaintedWorld, paintedRig, PAINTED_PRESETS} from '../PaintedLight';
import {CanopyTree, FarRange} from '../NatureKit';
import {toScreen, type Ground2D} from '../world/Ground2D';
import {extraFor, type ExtraSpec} from '../world/Extras';
import {planGroup, type Walker} from '../world/LifePlan';
import {Extra2D} from '../world/BackgroundLife';
import {type Cam3, fovFromMM, mmFromFov} from './Lens';
import {dollyZoom, frameCam} from './Moves';
import {otsShot} from './ShotPresets';
import {craneReveal, wipeWalker, rackFocus, stageFocus, scaleFrame, scaleReads, RIG_H} from './Rigs';

const FPS = 30, SCENE = 150;
export const CINEMATOGRAPHY_FRAMES = SCENE * 6;
const STYLE = {faceStyle: 'storybook' as const, headScale: 1.12, headStretch: [0.9, 1.1] as [number, number], eyeTurn: 'physical' as const, hands: 'defined' as const, handModel: 'true' as const, handSize: 1.15, arms: 'real' as const};
const P = {...PAINTED_PRESETS.noon, keyDir: [-0.62, 0.52, 0.42] as V3, fogNear: 22, fogFar: 170, fogAmt: 0.8};
const RIG = paintedRig(P);
const HAZE = {near: P.fogNear, far: P.fogFar, color: P.fog[1]};

/* ------------------------------------------------ the set (a smaller copy of LivingWorldTest's 3D market) ------------------------------------------------ */
const HOUSES: House3DSpec[] = [
  {X: -10.5, Z: 23, w: 6, d: 5, h: 3.1, seed: 201, stair: 'right', jars: true},
  {X: -3.6, Z: 24, w: 6.6, d: 5, h: 3.3, seed: 202, upper: true, windows: 2},
  {X: 3.4, Z: 23.2, w: 6.2, d: 5, h: 3.0, seed: 203, stair: 'left', shade: true},
  {X: 10.2, Z: 23.6, w: 6.4, d: 5, h: 3.2, seed: 204, upper: true, jars: true},
  {X: -9.6, Z: 14, w: 7, d: 5, h: 3.1, seed: 205, rotY: Math.PI / 2, door: 1.2, stair: 'left'},
  {X: 10.4, Z: 15, w: 7.5, d: 5, h: 3.3, seed: 206, rotY: -Math.PI / 2, door: -1.4, upper: true},
  {X: -12, Z: 34, w: 6, d: 5, h: 3, seed: 207, base: 2.4, upper: true},
  {X: -4.5, Z: 35, w: 6.4, d: 5, h: 3.1, seed: 208, base: 2.4, stair: 'right'},
  {X: 3, Z: 34.5, w: 6, d: 5, h: 2.9, seed: 209, base: 2.4, jars: true},
  {X: 10.4, Z: 35.2, w: 6.4, d: 5, h: 3.2, seed: 210, base: 2.4, upper: true},
  {X: -8, Z: 47, w: 6.4, d: 5, h: 3, seed: 211, base: 5.2},
  {X: 0, Z: 48, w: 6.8, d: 5, h: 3.3, seed: 212, base: 5.2, upper: true},
  {X: 8, Z: 47.5, w: 6, d: 5, h: 3, seed: 213, base: 5.2, stair: 'left'},
];
const MarketSet: React.FC<{t: number}> = ({t}) => (
  <group>
    <InkBox pos={[0, -0.1, -30]} size={[70, 0.2, 70]} color="#C9B48A" edge={1} shadow={false} kind="painted" tex="stone" />
    <WearDecal X={0} Z={8} w={5} d={16} />
    {HOUSES.map((h) => <House3D key={h.seed} h={h} />)}
    <Terrace3D x0={-30} x1={30} Z={30.5} top={2.4} />
    <Terrace3D x0={-30} x1={30} Z={43} top={5.2} bottom={2.4} />
    <CanopyTree pos={[-15.5, 2.4, -38]} s={1.2} seed={11} kind="olive" t={t} />
    <CanopyTree pos={[15.5, 2.4, -37]} s={1.3} seed={23} kind="olive" t={t} />
    <CanopyTree pos={[-3.8, 5.2, -52]} s={1.1} seed={31} kind="cypress" t={t} />
    <CanopyTree pos={[14.5, 5.2, -50]} s={1.2} seed={41} kind="olive" t={t} />
    <Hills pos={[0, 5.2, -70]} w={160} d={34} amp={15} color="#9C9466" seed={8} kind="painted" tex="grass" />
    <FarRange z={-125} amp={30} base={4} seed={3} color="#8E8A74" haze="#DCE6EC" hazeK={0.38} />
    <FarRange z={-170} amp={30} base={6} seed={7} color="#B4B0A0" haze="#DCE6EC" hazeK={0.65} />
  </group>
);
const StallWithAwning: React.FC<{X: number; Z: number; t: number; seed: number; goods: ('figs' | 'olives' | 'grain' | 'bread' | 'jars' | 'pomegranates' | 'cloth' | 'lentils')[]; col?: string; st?: string}> = ({X, Z, t, seed, goods, col = '#D4C4A0', st = '#8A3A2A'}) => (
  <group>
    <Stall3D X={X} Z={Z} goods={goods} seed={seed} />
    <Awning3D X={X} Z={Z + 0.25} w={2.7} d={1.9} hBack={2.35} hFront={1.95} t={t} color={col} stripe={st} seed={seed + 3} />
  </group>
);

/* ------------------------------------------------ people ------------------------------------------------ */
const VENDOR: ExtraSpec = {...extraFor('vendor', 41, {region: 'judea'}), heightM: 1.7};
const WOMAN: ExtraSpec = {...extraFor('woman', 52, {region: 'judea'}), heightM: 1.6, carry: 'none'};
const PORTER: ExtraSpec = {...extraFor('porter', 73, {region: 'judea'}), heightM: 1.74};
const GIANT: ExtraSpec = {...extraFor('soldier', 91, {region: 'judea'}), heightM: 2.9, carry: 'none'};
const REFMAN: ExtraSpec = {...extraFor('man', 92, {region: 'judea'}), heightM: 1.72, carry: 'none'};
/** one standing person at a world spot (no shadow handled by the stage) */
const stand = (id: string, spec: ExtraSpec, X: number, Z: number, t: number, o: {flip?: boolean; turn?: number; away?: boolean; talking?: boolean; seed?: number; g?: Ground2D} = {}): Char3 =>
  place3D(id, X, Z, (s) => <Extra2D spec={spec} x={s.x} y={s.y} ppm={s.ppm} t={t} seed={o.seed ?? 5} flip={o.flip} turn={o.turn} away={o.away} talking={o.talking} haze={s.haze} hazeColor={HAZE.color} noContact />, {g: o.g, haze: HAZE});

const Label: React.FC<{text: string; sub?: string}> = ({text, sub}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    <text x={24} y={48} fontFamily="Montserrat, sans-serif" fontWeight={800} fontSize={30} fill="#FFFFFF" stroke="#000" strokeWidth={5} paintOrder="stroke">{text}</text>
    {sub && <text x={24} y={88} fontFamily="Montserrat, sans-serif" fontWeight={700} fontSize={22} fill="#FFE9A8" stroke="#000" strokeWidth={4} paintOrder="stroke">{sub}</text>}
  </svg>
);
const Frame3D: React.FC<{cam: Cam3; t: number; chars: Char3[]; mids?: {z: number; node: React.ReactNode}[]; foreground?: React.ReactNode; focus?: React.ComponentProps<typeof World3DStage>['focus']; extraSet?: React.ReactNode}> = ({cam, t, chars, mids, foreground, focus, extraSet}) => {
  const g = ground3D(cam);
  const horizonY = toScreen(g, cam.pos[0], 2000, cam.pos[1]).y;
  const wrap = (n: React.ReactNode) => <PaintedWorld preset={P} t={t}>{n}</PaintedWorld>;
  return (
    <AbsoluteFill style={{backgroundColor: P.bg}}>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, ...(focus?.back ? {filter: `blur(${(focus.back * 1.2).toFixed(2)}px)`} : {})}}><PaintedSky preset={P} t={t} horizon={horizonY} /></svg>
      <World3DStage camera={cam} light={RIG.light} wrap={wrap} set={<group><MarketSet t={t} />{extraSet}</group>} mids={mids} characters={chars} foreground={foreground} focus={focus} />
    </AbsoluteFill>
  );
};
const useT = () => useCurrentFrame() / FPS;

/* ------------------------------------------------ 1. dolly-zoom ------------------------------------------------ */
const DZ_FRAME = {h: to3(0, 6, 1.55), H: RIG_H.MCU, faceY: 0.32 * 1920, yaw: 12, elev: 0, screenX: 560};
const DollyZoomScene: React.FC = () => {
  const t = useT();
  const cam = dollyZoom(t, {t0: 0.6, t1: 4.2, frame: DZ_FRAME, fromMM: 85, toMM: 24});
  const chars = [stand('vendor', VENDOR, 0, 6, t, {turn: 0.15, seed: 41})];
  const mids = [{z: 10.5, node: <StallWithAwning X={-3.4} Z={11.4} t={t} seed={2} goods={['figs', 'olives', 'grain']} />}, {z: 11.5, node: <StallWithAwning X={3.9} Z={12.4} t={t} seed={3} goods={['bread', 'jars', 'pomegranates']} col="#CDB892" st="#3E5A7A" />}];
  return (<>
    <Frame3D cam={cam} t={t} chars={chars} mids={mids} />
    <Label text="1 · DOLLY-ZOOM 85 → 24 mm" sub={`lens ${mmFromFov(cam.fov).toFixed(0)} mm · face stays MCU · the street looms (once per video, never on holy faces)`} />
  </>);
};

/* ------------------------------------------------ 2. crane reveal ------------------------------------------------ */
const CR = {t0: 0.5, t1: 4.0, block: to3(0, 3.2), blockTop: 1.7, reveal: to3(0, 40, 4.5), back: 1.3, lowY: 1.42, highY: 4.2, mm: 24};
/** a dry-stone field wall the camera hides behind (the 'block' of the crane reveal) */
const Wall: React.FC = () => <InkBox pos={[0, 0.85, -3.45]} size={[6, 1.7, 0.5]} color="#9C8A6A" kind="painted" tex="stone" edge={3} />;
const CraneRevealScene: React.FC = () => {
  const t = useT();
  const cr = craneReveal(t, CR), clearsAt = cr.clearsAt;
  // after the reveal lands the camera keeps a slow drift forward (never an all-stop)
  const after = Math.max(0, t - CR.t1);
  const cam: Cam3 = {...cr.cam, pos: [cr.cam.pos[0] + 0.05 * after, cr.cam.pos[1], cr.cam.pos[2] - 0.12 * after]};
  const chars = [stand('vendor', VENDOR, 0.4, 7.6, t, {turn: 0.2, seed: 41}), stand('buyer', WOMAN, 2.4, 9.5, t, {flip: true, turn: 0.5, seed: 52})];
  const mids = [{z: 3.2, node: <Wall />}, {z: 6.0, node: <StallWithAwning X={0} Z={6.8} t={t} seed={2} goods={['figs', 'olives', 'grain']} />}, {z: 11.5, node: <StallWithAwning X={3.9} Z={12.4} t={t} seed={3} goods={['bread', 'jars', 'pomegranates']} col="#CDB892" st="#3E5A7A" />}];
  return (<>
    <Frame3D cam={cam} t={t} chars={chars} mids={mids} />
    <Label text="2 · CRANE REVEAL over a wall" sub={`lens clears the wall at ${clearsAt.toFixed(2)} s → land the word there · cam ${cam.pos[1].toFixed(2)} m high`} />
  </>);
};

/* ------------------------------------------------ 3. foreground wipe hiding a cut ------------------------------------------------ */
const PAIR = planGroup({centre: [0.1, 5.3], specs: [VENDOR, WOMAN], seed: 5, from: 0, to: 6, radius: 0.5});
const WIPE_CUT = 2.5;
const camWA: Cam3 = frameCam(0, {h: to3(0.1, 5.3, 1.45), H: RIG_H.MS + 0.6, faceY: 0.3 * 1920, yaw: 20, elev: 4, mm: 35});
const camWB: Cam3 = frameCam(0, {h: to3(0.6, 5.3, 1.5), H: RIG_H.MCU, faceY: 0.32 * 1920, yaw: -32, elev: 2, mm: 50, screenX: 600});
const WIPE_A = wipeWalker(camWA, {tCross: WIPE_CUT, d: 1.1, dir: 1, spec: PORTER, id: 'wipeA', seed: 73});
const WIPE_B = wipeWalker(camWB, {tCross: WIPE_CUT, d: 1.0, dir: -1, spec: PORTER, id: 'wipeB', seed: 73});
const WipeScene: React.FC = () => {
  const t = useT();
  const A = t < WIPE_CUT;
  const cam0 = A ? camWA : camWB;
  // a slow drift so neither half is frozen
  const drift = A ? (t / WIPE_CUT) : (t - WIPE_CUT) / (5 - WIPE_CUT);
  const cam: Cam3 = {...cam0, pos: [cam0.pos[0] + (A ? 0.12 : -0.08) * drift, cam0.pos[1], cam0.pos[2]], target: cam0.target};
  const g = ground3D(cam);
  const plans = React.useMemo(() => groupPlans(PAIR, 0, 6), []);
  const wipe: Walker = A ? WIPE_A.walker : WIPE_B.walker;
  const chars = [...group3D(g, PAIR, t, plans, {haze: HAZE, idPrefix: 'pair'}), ...walkers3D(g, [wipe], t, {lodPx: 60})];
  const mids = [{z: 10.5, node: <StallWithAwning X={-3.4} Z={11.4} t={t} seed={2} goods={['figs', 'olives', 'grain']} />}, {z: 11.5, node: <StallWithAwning X={3.9} Z={12.4} t={t} seed={3} goods={['bread', 'jars', 'pomegranates']} col="#CDB892" st="#3E5A7A" />}];
  const wf = stageFocus({mm: A ? 35 : 50, fStop: 2.8, focus: A ? 5.6 : 5.3, strength: 0.9, maxPx: 10});
  return (<>
    <Frame3D cam={cam} t={t} chars={chars} mids={mids} focus={{chars: (d) => (d < 2.5 ? wf.chars(d) : 0)}} />
    <Label text="3 · FOREGROUND WIPE hides the cut" sub={`cut at ${WIPE_CUT.toFixed(2)} s inside the porter · coverage A ${(WIPE_A.coverage * 100).toFixed(0)} % / B ${(WIPE_B.coverage * 100).toFixed(0)} % of the width`} />
  </>);
};

/* ------------------------------------------------ 4. rack focus ------------------------------------------------ */
const RF_CAM: Cam3 = {pos: [0.55, 1.25, 0], target: [0.05, 1.3, -5.3], fov: fovFromMM(50)};
const RF_KEYS: [number, number][] = [[0, 1.55], [1.9, 5.3], [3.7, 22]];
const Jars: React.FC = () => (
  <group>
    <InkBox pos={[0.68, 0.47, -1.62]} size={[0.6, 0.94, 0.5]} color="#7A5A3A" kind="painted" tex="wood" edge={3} />
    <InkCylinder pos={[0.54, 1.07, -1.52]} r={0.085} rTop={0.045} h={0.26} color="#B36A3E" kind="painted" tex="mud" edge={3} />
    <InkCylinder pos={[0.72, 1.05, -1.66]} r={0.07} rTop={0.04} h={0.22} color="#A85E36" kind="painted" tex="mud" edge={3} />
  </group>
);
const RackScene: React.FC = () => {
  const t = useT();
  const focusM = rackFocus(t, RF_KEYS, 0.55);
  const F = stageFocus({mm: 50, fStop: 1.8, focus: focusM, strength: 0.9, maxPx: 9, backDepth: 22, foreDepth: 1.55, midDepths: [11.5]});
  const cam: Cam3 = {...RF_CAM, pos: [RF_CAM.pos[0] - 0.04 * t, RF_CAM.pos[1], RF_CAM.pos[2] - 0.05 * t]};
  const g = ground3D(cam);
  const plans = React.useMemo(() => groupPlans(PAIR, 0, 6), []);
  const chars = group3D(g, PAIR, t, plans, {haze: HAZE, idPrefix: 'pair'});
  const mids = [{z: 10.5, node: <StallWithAwning X={-3.4} Z={11.4} t={t} seed={2} goods={['figs', 'olives', 'grain']} />}];
  const focus = {back: F.back, fore: F.fore, mids: F.mids, chars: (d: number) => F.chars(d)};
  return (<>
    <Frame3D cam={cam} t={t} chars={chars} mids={mids} foreground={<Jars />} focus={focus} />
    <Label text="4 · RACK FOCUS jar → pair → town" sub={`focus ${focusM.toFixed(1)} m · 50 mm f/1.8 · blur fore ${F.fore.toFixed(1)} / pair ${F.chars(5.3).toFixed(1)} / back ${F.back.toFixed(1)} px`} />
  </>);
};

/* ------------------------------------------------ 5. OTS pair, same side of the line ------------------------------------------------ */
const HA = to3(-0.55, 5.5, 1.5), HB = to3(0.55, 5.5, 1.6);
const OTS_CUT = 2.5;
/** storybook-rig OTS: the big cartoon head needs the camera further back and further out than a real one (0.75 / 0.34) */
const OTS_O = {mm: 50, back: 1.45, out: 1.0};
const OtsScene: React.FC = () => {
  const t = useT();
  const first = t < OTS_CUT;
  // shot 1 over HER (A, left) onto HIM (B); shot 2 over HIM onto HER — the same lineSide keeps both cameras on one side
  const cam0 = first ? otsShot(t, HA, HB, 1, OTS_O) : otsShot(t, HB, HA, 1, OTS_O);
  const u = first ? t / OTS_CUT : (t - OTS_CUT) / (5 - OTS_CUT);
  const cam: Cam3 = {...cam0, pos: [cam0.pos[0], cam0.pos[1], cam0.pos[2] - 0.12 * u], target: cam0.target};   // slow push
  const chars = [
    stand('her', WOMAN, -0.55, 5.5, t, {away: first, turn: first ? 0 : 0.6, talking: !first, seed: 52}),
    stand('him', VENDOR, 0.55, 5.5, t, {away: !first, flip: true, turn: first ? 0.6 : 0, talking: first, seed: 41}),
  ];
  const mids = [{z: 10.5, node: <StallWithAwning X={-3.4} Z={11.4} t={t} seed={2} goods={['figs', 'olives', 'grain']} />}, {z: 11.5, node: <StallWithAwning X={3.9} Z={12.4} t={t} seed={3} goods={['bread', 'jars', 'pomegranates']} col="#CDB892" st="#3E5A7A" />}];
  return (<>
    <Frame3D cam={cam} t={t} chars={chars} mids={mids} />
    <Label text={`5 · OTS ${first ? 'over her → him' : 'over him → her'}`} sub="otsShot(…, lineSide 1) both ways: same side of the 180° line · she stays LEFT, he stays RIGHT" />
  </>);
};

/* ------------------------------------------------ 6. scale: wrong vs right ------------------------------------------------ */
const G_FEET = to3(0.35, 9, 0), R_FEET = to3(-0.75, 9.2, 0);
const camWrong: Cam3 = frameCam(0, {h: to3(0.35, 9, 2.55), H: RIG_H.MS + 0.8, faceY: 0.29 * 1920, yaw: 8, elev: 0, mm: 50});
const RIGHT = scaleFrame({giantFeet: G_FEET, giantH: 2.9, from: to3(-0.4, 0, 0), eyeY: 1.5, mm: 24, crownY: -0.03, feetY: 0.84, sideX: -0.6});
const ScaleScene: React.FC = () => {
  const t = useT();
  const right = t >= 2.5;
  // both halves drift slowly (never frozen): RIGHT creeps toward him (dread), WRONG trucks a little
  const cam: Cam3 = right
    ? {...RIGHT.cam, pos: [RIGHT.cam.pos[0], RIGHT.cam.pos[1], RIGHT.cam.pos[2] - 0.25 * ((t - 2.5) / 2.5)]}
    : {...camWrong, pos: [camWrong.pos[0] + 0.1 * (t / 2.5), camWrong.pos[1], camWrong.pos[2]]};
  const chars = right
    ? [stand('giant', GIANT, 0.35, 9, t, {turn: 0.3, flip: true, seed: 91}), stand('ref', REFMAN, -0.75, 9.2, t, {turn: 0.35, seed: 92})]
    : [stand('giant', GIANT, 0.35, 9, t, {turn: 0.3, flip: true, seed: 91})];
  const R = scaleReads(cam, {id: 'g', feet: G_FEET, heightM: 2.9}, {id: 'r', feet: R_FEET, heightM: 1.72});
  const mids = [{z: 10.5, node: <StallWithAwning X={-3.4} Z={11.4} t={t} seed={2} goods={['figs', 'olives', 'grain']} />}];
  return (<>
    <Frame3D cam={cam} t={t} chars={chars} mids={mids} />
    <Label text={right ? '6 · SCALE — RIGHT' : '6 · SCALE — WRONG'}
      sub={right ? `cam 1.5 m (a boy's eyes) · 24 mm · elev ${R.elev.toFixed(0)}° · crown cut ${R.cutTop ? 'yes' : 'no'} · ${R.ratio.toFixed(2)}× the man · ${R.ok ? 'READS GIANT' : 'fails'}`
        : `cam at his own eye height (2.7 m) · 50 mm · alone → he reads like a normal man (elev ${R.elev.toFixed(0)}°)`} />
  </>);
};

export const CinematographyTest: React.FC = () => (
  <CharacterStyleContext.Provider value={STYLE}>
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <Sequence durationInFrames={SCENE}><DollyZoomScene /></Sequence>
      <Sequence from={SCENE} durationInFrames={SCENE}><CraneRevealScene /></Sequence>
      <Sequence from={SCENE * 2} durationInFrames={SCENE}><WipeScene /></Sequence>
      <Sequence from={SCENE * 3} durationInFrames={SCENE}><RackScene /></Sequence>
      <Sequence from={SCENE * 4} durationInFrames={SCENE}><OtsScene /></Sequence>
      <Sequence from={SCENE * 5} durationInFrames={SCENE}><ScaleScene /></Sequence>
    </AbsoluteFill>
  </CharacterStyleContext.Provider>
);
