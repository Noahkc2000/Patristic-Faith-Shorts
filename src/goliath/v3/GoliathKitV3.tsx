/* David vs Goliath v3 — the shared kit: the stage frame (sky + 3D Valley of Elah + characters), the hero rigs with the full
   mastery stack (FACS faces with a continuous mouth, mannerisms, inertial pose blends, one shared wind), the two armies as
   living-world extras, and the world positions every beat uses. Pure + seeded. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CharacterRig} from '../../engine/CharacterRig';
import {CharacterStyleContext} from '../../characters/Person';
import {World3DStage, ground3D, place3D, to3} from '../../engine/world/World3D';
import {type Char3, type V3} from '../../engine/Stylized3DEnvironment';
import {PaintedSky, PaintedWorld, paintedRig} from '../../engine/PaintedLight';
import {toScreen, type Ground2D} from '../../engine/world/Ground2D';
import {extraFor, type ExtraSpec} from '../../engine/world/Extras';
import {Extra2D, SkyBirds} from '../../engine/world/BackgroundLife';
import {type Cam3, projectPoint, aimRotate} from '../../engine/camera/Lens';
import {makeFaceLife} from '../../engine/face/FaceLife';
import {WIND_PRESETS, makeWind} from '../../engine/secondary/WindField';
import {mannerismAt, mannerismPlan, type MannerismPlan} from '../../engine/motion/Mannerisms';
import {SceneWrapper} from '../../engine/SceneWrapper';
import {FocusVignette} from '../../engine/ViewerFocus';
import {T, TR, GOLIATH_TOTAL, wordsG} from '../goliathTimes';
import mouthJson from '../../data/goliath_mouth.json';
import {ElahSet3D, ELAH_P, elahH, h01, inTent, tentBlocks} from './ElahSet3D';

export {T, GOLIATH_TOTAL};
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const smooth = (u: number) => { const x = clamp(u); return x * x * (3 - 2 * x); };
export const easeIn = (u: number) => clamp(u) ** 3;
export const easeOut = (u: number) => 1 - (1 - clamp(u)) ** 3;
export type P2 = [number, number];

/* ---------------- style: every mastery layer on (hands defined + true model, real arms, physical eye turns) ---------------- */
export const STYLE_FULL = {faceStyle: 'storybook' as const, headScale: 1.12, headStretch: [0.9, 1.1] as [number, number], eyeTurn: 'physical' as const,
  hands: 'defined' as const, handModel: 'true' as const, handSize: 1.15, arms: 'real' as const};
export const STYLE_CLOSE = {...STYLE_FULL, handSize: 1.0};
/** the re-cut (2026-12-21, owner: "wooden puppet hands"): the FLESH hand look and slimmer fingers. The published video does
 *  not set this, so it renders as it did. */
export const RecutLook = React.createContext(false);
const FLESH = {handLook: 'flesh' as const, handStock: 1.16};

/* ---------------- light + wind ---------------- */
export const P = ELAH_P;
export const RIG = paintedRig(P);
export const HAZE = {near: P.fogNear, far: P.fogFar, color: P.fog[1]};
/** the rig's 2D light, matched to the 3D key (from the upper left) */
export const SUN = {color: '#FFE2B0', angle: 132, strength: 0.75};
/** ONE wind for the valley: a breeze off the coastal plain, from the Philistine side (screen-right → left) */
export const WIND = makeWind({...WIND_PRESETS.breeze, dir: 180, seed: 17});
export const hem = (t: number, x: number) => -1.3 * WIND.speed(t, x);

/* ---------------- heights (scale: Goliath 2.9 m only as a picture, never a number) ---------------- */
export const H_GOL = 2.9, H_DAV = 1.55, H_SAUL = 1.95, H_BEARER = 1.72, H_SOLDIER = 1.68;
/** rig units of the storybook eyes above the feet (≈ 560 of 700): eye height in metres for a figure */
export const eyeM = (h: number) => h * 0.83;

/* ---------------- world positions (LIVING coords: X across, Z away, Y up) ---------------- */
export const GOL = {X: 5.2, Z: 16};
export const BEARER_AT = {X: 6.1, Z: 15.2};
export const DAV = {X: -3.6, Z: 15.2};
export const at3 = (X: number, Z: number, dy = 0): V3 => to3(X, Z, elahH(X, Z) + dy);
/** a point on a standing figure (h metres above its feet) */
export const on = (p: {X: number; Z: number}, hM: number): V3 => at3(p.X, p.Z, hM);

/* ---------------- faces: FACS AUs + continuous mouth (only the speaker's mouth, only on his own quoted words) ---------------- */
const UNTIL = GOLIATH_TOTAL + 1;
const CUES = (mouthJson as {mouthCues: {start: number; end: number; value: string}[]}).mouthCues;
const GOL_WORDS = wordsG.filter((w) => w.start >= T.dog - 0.05 && w.start <= T.sticks + 0.05);
const DAV_WORDS = wordsG.filter((w) => w.start >= T.battle - 0.05);
export const GOL_LIFE = makeFaceLife({
  facing: -1,
  gaze: {seed: 'goliath3', headShare: 0.35, until: UNTIL,
    targets: {you: [0, 0.02], down: [-0.15, 0.25], david: [-0.45, 0.18], far: [-0.55, 0.02], hair: [0.2, 0.1]},
    segments: [[-1, 'stare', {target: 'you'}], [1.8, 'attend', {target: 'down'}], [T.one1 - 0.05, 'stare', {target: 'you'}], [T.helmet - 0.1, 'attend', {target: 'far'}],
      [T.forty - 0.1, 'attend', {target: 'far'}], [T.scoffed - 0.1, 'stare', {target: 'david'}], [T.all - 0.1, 'stare', {target: 'you'}], [T.sank - 0.1, 'stare', {target: 'david'}]]},
  blink: {seed: 'goliath3', modes: [[-1, 'contempt']], until: UNTIL},
  breath: {seed: 'goliath3', modes: [[-1, 'calm']], until: UNTIL},
  mouth: {cues: CUES, speaking: [[T.dog - 0.05, T.sticks + 0.4]], mode: 'continuous', amount: 1.05},
  au: {seed: 'goliath3', until: UNTIL, cues: [[-1, 'contempt', 0.65], [1.0, 'coldAnger', 0.5], [T.helmet, 'contempt', 0.55], [T.scoffed - 0.15, 'contempt', 0.9],
    [T.dog, 'contempt', 0.85], [T.sticks - 0.1, 'contempt', 1.0], [T.all, 'coldAnger', 0.45], [T.sank - 0.2, 'contempt', 0.5]],
    emphasis: {words: GOL_WORDS, stress: ['dog,', 'sticks?"']}},
});
export const DAV_LIFE = makeFaceLife({
  facing: 1, holy: true,
  gaze: {seed: 'david3', holy: true, headShare: 0.6, until: UNTIL,
    targets: {ahead: [0.45, -0.04], king: [0.15, -0.25], helm: [0.05, 0.35], water: [0.1, 0.5], gol: [0.55, -0.12], up: [0.12, -0.5]},
    segments: [[-1, 'attend', {target: 'ahead'}], [T.king - 0.1, 'attend', {target: 'king'}], [T.off + 0.2, 'attend', {target: 'helm'}],
      [T.but1 - 0.1, 'stare', {target: 'gol'}], [T.never - 0.1, 'attend', {target: 'gol'}], [T.thanked + 0.2, 'stare', {target: 'up'}], [T.battle - 0.3, 'stare', {target: 'gol'}]]},
  blink: {seed: 'david3', modes: [[-1, 'rest'], [T.but1 - 0.1, 'focus'], [T.never - 0.1, 'peace'], [T.battle - 0.3, 'focus']], until: UNTIL},
  breath: {seed: 'david3', modes: [[-1, 'calm']], until: UNTIL},
  mouth: {cues: CUES, speaking: [[T.battle - 0.05, T.lastWord + 0.1]], mode: 'continuous', amount: 0.9},
  au: {seed: 'david3', until: UNTIL, cues: [[-1, 'curious', 0.4], [T.david1, 'hope', 0.4], [T.king, 'concern', 0.3], [T.off, 'resolve', 0.45],
    [T.but1, 'resolve', 0.65], [T.thanked, 'prayer', 0.55], [T.already, 'hope', 0.45], [T.battle, 'resolve', 0.7]],
    emphasis: {words: DAV_WORDS, stress: ['battle', 'Lord\'s."']}},
});
export const SAUL_LIFE = makeFaceLife({
  facing: 1,
  gaze: {seed: 'saul3', headShare: 0.5, until: UNTIL, targets: {d: [0.1, 0.4], dd: [0.2, 0.3]}, segments: [[-1, 'attend', {target: 'd'}], [T.took, 'attend', {target: 'dd'}]]},
  blink: {seed: 'saul3', modes: [[-1, 'rest']], until: UNTIL},
  breath: {seed: 'saul3', modes: [[-1, 'calm']], until: UNTIL},
  au: {seed: 'saul3', until: UNTIL, cues: [[-1, 'concern', 0.35], [T.armorS, 'hope', 0.35], [T.took, 'doubt', 0.35]]},
});
/* the re-cut's Saul beat (B8y): they stand side by side; he holds his helmet out, David's raised hand turns it down */
export const DAV_LIFE_R = makeFaceLife({
  facing: 1, holy: true,
  gaze: {seed: 'david3', holy: true, headShare: 0.6, until: UNTIL, targets: {saul: [0.5, -0.24], helm: [0.5, 0.1]},
    segments: [[-1, 'attend', {target: 'saul'}], [TR.king + 0.45, 'attend', {target: 'helm'}], [TR.david - 0.1, 'attend', {target: 'saul'}]]},
  blink: {seed: 'david3', modes: [[-1, 'rest']], until: UNTIL},
  breath: {seed: 'david3', modes: [[-1, 'calm']], until: UNTIL},
  au: {seed: 'david3', until: UNTIL, cues: [[-1, 'curious', 0.4], [TR.gave, 'concern', 0.35], [TR.david - 0.1, 'resolve', 0.5]]},
});
export const SAUL_LIFE_R = makeFaceLife({
  facing: 1,
  gaze: {seed: 'saul3', headShare: 0.5, until: UNTIL, targets: {d: [-0.5, 0.26], h: [-0.25, 0.5]}, segments: [[-1, 'attend', {target: 'd'}], [TR.wear - 0.1, 'attend', {target: 'h'}]]},
  blink: {seed: 'saul3', modes: [[-1, 'rest']], until: UNTIL},
  breath: {seed: 'saul3', modes: [[-1, 'calm']], until: UNTIL},
  au: {seed: 'saul3', until: UNTIL, cues: [[-1, 'concern', 0.35], [TR.king + 0.3, 'hope', 0.4], [TR.wouldnt, 'doubt', 0.4]]},
});
const soldierLife = (i: number) => makeFaceLife({
  facing: 1,
  gaze: {seed: `sold${i}`, headShare: 0.5, until: UNTIL, targets: {gol: [0.5, -0.02], floor: [0.25, 0.5]}, segments: [[-1, 'stare', {target: 'gol'}], [T.went - 0.2 + i * 0.13, 'attend', {target: 'floor'}]]},
  blink: {seed: `sold${i}`, modes: [[-1, 'rest']], until: UNTIL},
  breath: {seed: `sold${i}`, modes: [[-1, i === 1 ? 'fear' : 'calm']], until: UNTIL},
  au: {seed: `sold${i}`, until: UNTIL, cues: [[-1, 'fear', 0.35], [T.went - 0.25 + i * 0.12, 'shame', 0.65]]},
});
export const SOLD_LIFE = [0, 1, 2, 3].map(soldierLife);
export type FL = ReturnType<typeof makeFaceLife>;

/* ---------------- the hero rig wrapper ---------------- */
type RigP = React.ComponentProps<typeof CharacterRig>;
type Acting = RigP['acting'];
/** CharacterRig + FaceLife (AU face, gaze, blinks, breath, continuous mouth) + mannerisms (when the hands are free) +
 *  inertial pose blends + the shared wind on the hem */
export const Rig3: React.FC<RigP & {fl?: FL; hemAt?: number; mann?: MannerismPlan}> = ({fl, hemAt, mann, ...p}) => {
  const f = fl?.at(p.t);
  const m = mann ? mannerismAt(p.t, mann) : null;
  const life = {poseBlend: 'inertial' as const, ...(hemAt !== undefined ? {hemLag: hem(p.t, hemAt)} : {}), ...(f?.life ?? {}), ...(p.life ?? {})};
  const mp = m && !p.hands && m.hands ? {hands: m.hands, handShape: m.handShape, palmOut: m.palmOut} : {};
  const mPitch = m ? m.pitch : 0, mTilt = m ? m.tilt : 0;
  if (!f || !fl) return <CharacterRig {...p} {...mp} pitch={(p.pitch ?? 0) + mPitch} tilt={(p.tilt ?? 0) + mTilt} life={life} />;
  return <CharacterRig {...p} {...mp} {...fl.rigFlags} acting={[[-1, 'neutral', 0.3]] as Acting} aim={f.aim} turn={(p.turn ?? 0) + f.turn}
    pitch={(p.pitch ?? 0) + f.pitch + mPitch} tilt={(p.tilt ?? 0) + f.tilt + mTilt} headAdd={f.headAdd} facePost={f.facePost} life={life} />;
};
export const mannFor = (seed: number, from: number, to: number, o: Partial<Parameters<typeof mannerismPlan>[0]> = {}) =>
  mannerismPlan({seed, from, to, armsReal: true, roundShoulders: true, ...o});

/** a hero on the stage. World3DStage sizes every Char3 as a 1.75 m person measured from its feet; a close low camera (24 mm,
 *  looking up) makes that wrong for anyone taller (the upper body is deeper in the frame). So the rig scale comes from the
 *  REAL projected height: feet → crown through the same camera. */
export const hero = (id: string, X: number, Z: number, heightM: number, draw: (x: number, y: number, s: number) => React.ReactNode,
  o: {cam: Cam3; noShadow?: boolean; dy?: number}): Char3 => {
  const feet = at3(X, Z, o.dy ?? 0);
  const a = projectPoint(o.cam, feet), b = projectPoint(o.cam, [feet[0], feet[1] + heightM, feet[2]]);
  const s = Math.max(0.001, (a.y - b.y) / 700);
  return {id, pos: feet, noShadow: o.noShadow, render: (p) => draw(p.x, p.y, s)};
};

/* ---------------- the two armies: islands of men on their camp shelves (never rows, never in sync) ---------------- */
type Man = {X: number; Z: number; seed: number; spec: ExtraSpec; flip: boolean; turn: number};
const philSpec = (seed: number): ExtraSpec => {
  const s = extraFor('man', seed, {region: 'judea'});
  const kilt = ['#D8CCB0', '#C9B48A', '#B88A5A'][seed % 3];
  return {...s, heightM: 1.66 + h01(seed, 9) * 0.12, carry: 'spear', load: 0.4,
    look: {...s.look, robe: kilt, robeShade: '#A8906A', short: true, himation: undefined, tassels: undefined, beard: 'none', head: undefined} as ExtraSpec['look'],
    far: {...s.far, tunic: kilt, mantle: '#9A3A2A', head: '#C8B27A', headKind: 'turban', beard: false, short: true}};
};
const israelSpec = (seed: number): ExtraSpec => {
  const s = extraFor('man', seed, {region: 'judea'});
  return {...s, heightM: 1.6 + h01(seed, 9) * 0.14, carry: h01(seed, 8) < 0.7 ? 'spear' : 'staff', load: 0.4,
    look: {...s.look, short: true, himation: undefined} as ExtraSpec['look'],
    far: {...s.far, short: true, head: h01(seed, 7) < 0.4 ? '#7A5A3A' : s.far.head, headKind: h01(seed, 7) < 0.4 ? 'helmet' : s.far.headKind}};
};
const islands = (side: -1 | 1, n: number, seed0: number): Man[] => {
  const out: Man[] = [];
  for (let k = 0; k < n; k++) {
    const cx = side * (19.5 + h01(k, seed0) * 15), cz = 6 + k * (64 / n) + (h01(k, seed0 + 1) - 0.5) * 4;
    const m = 4 + Math.floor(h01(k, seed0 + 2) * 7);
    for (let j = 0; j < m; j++) {
      const a = h01(k * 31 + j, seed0 + 3) * 6.28, r = 0.6 + h01(k * 31 + j, seed0 + 4) * 2.4;
      const seed = seed0 * 1000 + k * 37 + j;
      out.push({X: cx + Math.cos(a) * r, Z: cz + Math.sin(a) * r * 0.8, seed, spec: side > 0 ? philSpec(seed) : israelSpec(seed),
        flip: side > 0 ? h01(seed, 5) < 0.82 : h01(seed, 5) < 0.18, turn: 0.2 + h01(seed, 6) * 0.5});
    }
  }
  return out;
};
export const ISRAEL_MEN = islands(-1, 11, 17), PHIL_MEN = islands(1, 11, 29);
/** RE-CUT SWITCH (2026-12-21; default off, so the published video renders as it was): the 2D men are always drawn OVER the 3D
 *  set, so a man who stands behind a tent was painted on its roof, and some stood inside a tent. With `tents` on, a man is left
 *  out when he stands in a tent's footprint or when a tent's canvas is between the lens and his feet, waist or head. */
export const ARMY_FIX = {tents: false};
/** RE-CUT SWITCH 2 (2026-12-21; default off): Goliath's kit as 1 Samuel 17 lists it. The published video drew him with a
 *  Roman soldier's studded strap apron and without the javelin on his back (17:6) or his sword (17:45, 51). With `gear` on
 *  he wears a tasselled Philistine kilt, the javelin slung behind his right shoulder and the sheathed sword at his left hip. */
export const GOL_TRUE = {gear: false};
export const golLook = <L extends object>(l: L): L => (GOL_TRUE.gear ? {...l, apron: 'tassels', backJavelin: true, hipSword: true} as L : l);
/** The test must give the SAME answer on every frame of a shot, or a man pops out as the camera moves. So it is asked from
 *  fixed places: three eyes on the valley floor (where nearly every camera stands, looking out at a camp), plus the cameras a
 *  shot names itself (`tentCams`: its first, middle and last camera when it films inside a camp). */
const tentHides = (X: number, Z: number, cams?: Cam3[]) => {
  if (inTent(X, Z, 0.35)) return true;
  const g = elahH(X, Z);
  const eyes: V3[] = [[0, 1.7, -Z], [0, 1.7, -(Z - 14)], [0, 1.7, -(Z + 14)], ...(cams ?? []).map((c) => c.pos as V3)];
  return eyes.some((e) => [0.1, 0.85, 1.5].some((dy) => tentBlocks(e, [X, g + dy, -Z])));
};
/** the army men the camera can see, as Char3 (FarPerson when small, full rigs when near — Extra2D's LOD) */
export const armyChars = (cam: Cam3, t: number, o: {israel?: boolean; phil?: boolean; skip?: (m: Man) => boolean; react?: number; tentCams?: Cam3[]} = {}): Char3[] => {
  const g = ground3D(cam);
  const out: Char3[] = [];
  const list = [...(o.israel !== false ? ISRAEL_MEN : []), ...(o.phil !== false ? PHIL_MEN : [])];
  for (const m of list) {
    if (o.skip?.(m)) continue;
    if (ARMY_FIX.tents && tentHides(m.X, m.Z, o.tentCams)) continue;
    const s = toScreen(g, m.X, m.Z, elahH(m.X, m.Z));
    if (s.z < 1 || s.x < -120 || s.x > 1200 || s.y < -200 || s.y > 2200) continue;
    out.push(place3D(`a${m.seed}`, m.X, m.Z, (q) => (
      <Extra2D spec={m.spec} x={q.x} y={q.y} ppm={q.ppm} t={t + h01(m.seed, 2) * 7} seed={m.seed} flip={m.flip} turn={m.turn} haze={q.haze} hazeColor={HAZE.color} noContact {...(ARMY_FIX.tents ? {armSolve: 'natural' as const} : {})} />
    ), {Y: elahH(m.X, m.Z), g, haze: HAZE}));
  }
  return out;
};

/** a few men of Israel stood on purpose in open ground (a close camp shot: the tents hide the scattered ones) */
export const placedMen = (cam: Cam3, t: number, list: {X: number; Z: number; seed: number; flip?: boolean; turn?: number}[]): Char3[] => {
  const g = ground3D(cam);
  return list.map((m) => { const spec = israelSpec(m.seed); return place3D(`pm${m.seed}`, m.X, m.Z, (q) => (
    <Extra2D spec={spec} x={q.x} y={q.y} ppm={q.ppm} t={t + h01(m.seed, 2) * 7} seed={m.seed} flip={m.flip} turn={m.turn ?? 0.3} haze={q.haze} hazeColor={HAZE.color} noContact {...(ARMY_FIX.tents ? {armSolve: 'natural' as const} : {})} />
  ), {Y: elahH(m.X, m.Z), g, haze: HAZE}); });
};

/* ---------------- one frame of the valley ---------------- */
export type StageFocus = React.ComponentProps<typeof World3DStage>['focus'];
export const Frame3D: React.FC<{cam: Cam3; t: number; chars: Char3[]; mids?: {z: number; node: React.ReactNode}[]; foreground?: React.ReactNode;
  focus?: StageFocus; extraSet?: React.ReactNode; overlay?: React.ReactNode; birds?: boolean; trees?: boolean; camps?: boolean; standards?: boolean;
  grade?: React.ComponentProps<typeof SceneWrapper>['grade']; seed: string; particles?: 'dust' | null; drift?: number; light?: typeof SUN; close?: boolean;
  children?: React.ReactNode}> =
  ({cam, t, chars, mids, foreground, focus, extraSet, overlay, birds = true, trees = true, camps = true, standards = true, grade = 'neutral', seed, particles = 'dust', drift = 0.6, light = SUN, close, children}) => {
  const g: Ground2D = ground3D(cam);
  const horizonY = toScreen(g, cam.pos[0], 2000, cam.pos[1]).y;
  const wrap = (n: React.ReactNode) => <PaintedWorld preset={P} t={t}>{n}</PaintedWorld>;
  const recut = React.useContext(RecutLook);
  // kites wheel high over the valley (they follow armies) — placed in the sky in screen space above the far hills
  return (
    <CharacterStyleContext.Provider value={recut ? {...(close ? STYLE_CLOSE : STYLE_FULL), ...FLESH} : close ? STYLE_CLOSE : STYLE_FULL}>
      <SceneWrapper t={t} seed={seed} light={light} grade={grade} particles={particles} vignette={0.18} grain={0.03} drift={drift}>
        <AbsoluteFill style={{backgroundColor: P.bg}}>
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, ...(focus?.back ? {filter: `blur(${(focus.back * 1.1).toFixed(2)}px)`} : {})}}>
            <PaintedSky preset={P} t={t} horizon={horizonY} />
            {birds && horizonY > 300 && <SkyBirds t={t} kind="kite" n={3} centre={[700, Math.max(160, horizonY - 520)]} radius={[120, 60]} ppm={9} seed={7} drift={6} color="#3A3430" />}
          </svg>
          <World3DStage camera={cam} light={RIG.light} wrap={wrap} set={<group><ElahSet3D t={t} trees={trees} camps={camps} standards={standards} />{extraSet}</group>}
            mids={mids} characters={chars} foreground={foreground} focus={focus} overlay={overlay} />
          {children}
        </AbsoluteFill>
        <FocusVignette strength={0.3} cy={0.42} />
      </SceneWrapper>
    </CharacterStyleContext.Provider>
  );
};

/* ---------------- cameras placed like a real operator: a body at a real height, a lens, and where the subject sits on screen ---------------- */
const D2R = Math.PI / 180;
/** a camera at three-coords `from` aimed so the three-point `at` lands at screen fraction `eye` (x, y), lens `mm` */
export const lookCam = (from: V3, at: V3, mm: number, eye: [number, number] = [0.5, 0.5]): Cam3 => {
  const fov = 2 * Math.atan(18 / mm) / D2R, th = Math.tan(fov * D2R / 2);
  const c: Cam3 = {pos: from, target: at, fov};
  return aimRotate(c, -Math.atan((eye[0] - 0.5) * 2 * th * (1080 / 1920)), -Math.atan((0.5 - eye[1]) * 2 * th));
};
/** the camera body for a subject point: `yaw` as in Lens (0 = on the near side, looking down the valley; − = toward Israel's
 *  side), horizontal distance D (m), lens height camY (m above the ground under the CAMERA) */
export const bodyAt = (subject: V3, yaw: number, D: number, camY: number): V3 => {
  const x = subject[0] + Math.sin(yaw * D2R) * D, z = subject[2] + Math.cos(yaw * D2R) * D;
  return [x, elahH(x, -z) + camY, z];
};
/** distance that gives H metres of picture height at a subject with lens mm */
export const distFor = (H: number, mm: number) => H / (2 * Math.tan(Math.atan(18 / mm)));
/** blend two cameras (positions, aims, lens) on an eased curve */
export const camLerp = (A: Cam3, B: Cam3, k: number): Cam3 => ({
  pos: [lerp(A.pos[0], B.pos[0], k), lerp(A.pos[1], B.pos[1], k), lerp(A.pos[2], B.pos[2], k)],
  target: [lerp(A.target[0], B.target[0], k), lerp(A.target[1], B.target[1], k), lerp(A.target[2], B.target[2], k)],
  fov: (Math.atan(lerp(Math.tan(A.fov * D2R / 2), Math.tan(B.fov * D2R / 2), k)) * 2) / D2R,
});
/** the film ease (slow-in, slow-out, no linear segments) */
export const filmEase = (u: number) => { const x = clamp(u); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const sineEase = (u: number) => -(Math.cos(Math.PI * clamp(u)) - 1) / 2;
/** frame a FIGURE (the storybook rig has a big head, so metres of picture height mislead): the whole figure would be `figPx` tall
 *  on screen and its crown sits at screen (crownX, crownY px). Camera body at `yaw`, `camY` m above the ground, lens `mm`. */
export const frameFig = (p: {X: number; Z: number}, H: number, yaw: number, camY: number, mm: number, figPx: number, crownY: number, crownX = 0.5): Cam3 => {
  const D = (960 * mm / 18) * H / figPx;
  const crown = on(p, H);
  return lookCam(bodyAt(crown, yaw, D, camY), crown, mm, [crownX, crownY / 1920]);
};
