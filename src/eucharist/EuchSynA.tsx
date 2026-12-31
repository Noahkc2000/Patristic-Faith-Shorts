/* GROUP A of "eucharist": THE SYNAGOGUE AT CAPERNAUM and the shots S04 to S07 and S24 to S25b (docs/eucharist/build_brief.md).
   The opening (S01, S02) is in EuchOpen.tsx and is drawn from here too.

   FOR OTHER BUILDERS (group D films in the same room). Everything below is exported; the floor plan is the brief's, in metres,
   the door in the +z end wall. Seen from a camera on the -z side that looks at the door, world +x is SCREEN-LEFT.
     EUCH_SYN          the hall WITHOUT the carved stone (it stood exactly where Christ's feet are seen), lit from the door
     EuchSynStage      the stage of every shot here: the hall, ONE light plan, every person inside <Lit> and people="2027",
                       people beyond the door seen only through the doorway, people behind a column hidden by it
     MAIN_CAM, NEAR_CAM, CLOSE_CAM   the three views of Christ: whole (frame 0), nearer (S02), head and chest (S07, S25)
     christCam, camOn  a camera that frames Christ by the picture; a camera at a bearing round a point
     JESUS_AT, PETER_AT, ARGUERS_AT, BREAD_MAN_AT, BASKET_AT, SCRAP_AT, DOOR_AT   the places
     ChristStill       Christ as He stands: hands open at His sides (open 1) or folded at the waist (open 0), mouth shut
     synCrowd          the crowd for the three states of the room: 'full' | 'leaving' | 'empty'
     leavingCrowd      the walk-out as group D films it, by its own clock
     seatedDraw        one person sitting on a bench step, seen from the front and from afar only
     BasketOfLoaves, BreadScrap, basketP, scrapP   the basket of barley loaves with one loaf beside it; the piece of bread
     DoorLight         the broad daylight from the door, behind the people (never a round glow)
     GreyWords         the grey words that are OURS (never a card)
     EuchQuestion      the question of frame 0, the same picture every time it is drawn
     turnedFor         the `turned` angle of a standing person who faces a point, for any camera */
import React from 'react';
import {InkBox, type Char3, type V3} from '../engine/Stylized3DEnvironment';
import type {Cam3} from '../engine/camera/Lens';
import {projectPoint} from '../engine/camera/Lens';
import {Beams, Chest, Col, DoorLeaf, FlatBox, Ground, K, LightPool, Paving, Wall, type Opening} from '../engine/sets/Kit';
import {heroSet, HeroSetShot, presetFor, type HeroSetDef, type SetProps} from '../engine/sets';
import {LAMP_STEP_2027, LampRig, LampstandStyle, type LampRigProps} from '../engine/Lampstand';
import {PROPORTIONS, figureFit} from '../characters/Proportions';
import {at3, charKey3, lightPlan3} from '../engine/light/LightPlan3';
import {Lit} from '../engine/light/LightKit';
import {locoRig, planRoute, routeAt, type Route} from '../engine/motion/Locomotion';
import {routePlace3} from '../engine/motion/WalkPlace3';
import {foldedHands, handOnChest, type Pt, type TH} from '../engine/hands/TwoHands';
import {Label, TextScan, VerseCard} from '../engine/words/WordsKit';
import {CAP_RATIO} from '../engine/words/WordsStd';
import {FONT} from '../theme';
import {APOSTLE_BODIES, ARGUER_A, ARGUER_B, ARGUER_C, BREAD_MAN, Jesus, PETER_L, SAYS, crowdPerson} from './EuchCast';
import {E_FRAMES, FPS, S, at, endOf, fr, wordsE} from './euchTimes';
import {EuchOpening, nearBacks} from './EuchOpen';

export type Body = ReturnType<typeof crowdPerson>;
type PP = {x: number; y: number; scale: number};
const INK = '#1B1611';
export const c01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
/** a living start and stop: no speed at either end */
export const ease = (x: number) => { const u = c01(x); return u * u * u * (u * (u * 6 - 15) + 10); };
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const mixP = (a: Pt, b: Pt, k: number): Pt => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
export const mixCam = (a: Cam3, b: Cam3, k: number): Cam3 => ({pos: [0, 1, 2].map((i) => mix(a.pos[i], b.pos[i], k)) as V3, target: [0, 1, 2].map((i) => mix(a.target[i], b.target[i], k)) as V3, fov: mix(a.fov, b.fov, k)});

/* ================================================================================================ the places (metres) */
export const JESUS_AT: V3 = [0, 0, 1.2];
export const PETER_AT: V3 = [0.6, 0, -1.3];
/** the three who argue: A (35, the one who speaks), B (55), C */
export const ARGUERS_AT: V3[] = [[-2.2, 0, 2.0], [-1.3, 0, 2.7], [-2.9, 0, 3.0]];
/** the man with the bread while the room is full */
export const BREAD_MAN_AT: V3 = [1.9, 0, 0.4];
/** the basket of barley loaves, on the lowest bench step */
export const BASKET_AT: V3 = [4.3, 0.4, 0.6];
export const DOOR_AT: V3 = [0, 0, 7.9];
const DOOR_HALF = 0.85, DOOR_H = 2.45;

/* ================================================================================================ the hall */
const SYN0 = heroSet('synagogue');
const X = 6, Z = 7.5, HH = 5.4, COL_X = 3.6, COL_Z = [-4.8, -2.4, 0, 2.4, 4.8], COL_H = 4.7;
const ST = {wall: '#6C6760', bench: '#7E7870', floor: '#958E83', col: '#8E8880', joint: '#AAA296', out: '#D8CDB8'};
const BenchRun: React.FC<{a: [number, number]; b: [number, number]; into: [number, number]; color: string}> = ({a, b, into, color}) => {
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), along = Math.abs(dx) > Math.abs(dz);
  return (
    <group>
      {[0, 1, 2].map((k) => {
        const depth = 1.5 - k * 0.5, h = 0.4 * (k + 1), cx = (a[0] + b[0]) / 2 + into[0] * depth / 2, cz = (a[1] + b[1]) / 2 + into[1] * depth / 2;
        return <InkBox key={k} pos={[cx, h / 2, cz]} size={along ? [L - k * 0.03, h, depth] : [depth, h, L - k * 0.03]} color={k === 1 ? color : k ? K.basaltL : color} kind="painted" tex="stone" edge={3} />;
      })}
    </group>
  );
};
/** the synagogue of the hero set, piece for piece, without the carved stone; the daylight of the door lies as a path on the floor */
const HallBase: React.FC<{noCol?: [number, number]}> = ({noCol}) => {
  const wins = (n: number, L: number): Opening[] => Array.from({length: n}).map((_, i) => ({at: ((i + 0.5) * L) / n, w: 0.5, h: 0.85, y: 3.75}));
  const J = {course: 0.36, color: ST.joint, opacity: 0.45};
  return (
    <group>
      <Ground x0={-X - 0.4} x1={X + 0.4} z0={-Z - 0.4} z1={Z + 0.4} y={-0.02} color={ST.floor} tex="stone" noClouds />
      <Paving x0={-4.5} x1={4.5} z0={-6} z1={6} y={0} th={0.03} size={[0.95, 0.7]} color={ST.floor} tex="stone" seed={3} noClouds />
      <Wall a={[-X - 0.4, -Z - 0.4]} b={[X + 0.4, -Z - 0.4]} h={HH + 0.5} t={0.8} color={ST.wall} joints={J} shadow={false} seed={2} openings={wins(3, X * 2 + 0.8)} />
      <Wall a={[-X - 0.4, -Z - 0.4]} b={[-X - 0.4, Z + 0.4]} h={HH + 0.5} t={0.8} color={ST.wall} joints={J} shadow={false} seed={4} openings={wins(5, Z * 2 + 0.8)} />
      <Wall a={[X + 0.4, -Z - 0.4]} b={[X + 0.4, Z + 0.4]} h={HH + 0.5} t={0.8} color={ST.wall} joints={J} shadow={false} seed={6} openings={wins(5, Z * 2 + 0.8)} />
      <Wall a={[-X - 0.4, Z + 0.4]} b={[X + 0.4, Z + 0.4]} h={HH + 0.5} t={0.8} color={ST.wall} joints={J} shadow={false} seed={8} openings={[{at: X + 0.4, w: DOOR_HALF * 2, h: DOOR_H}]} />
      <FlatBox pos={[0, -0.1, Z + 5]} size={[16, 0.2, 8.4]} color={ST.out} />
      <FlatBox pos={[0, 2.2, Z + 9.4]} size={[18, 5, 0.3]} color="#EDE3CC" />
      <DoorLeaf pos={[-DOOR_HALF, 0, Z + 0.05]} w={DOOR_HALF} h={DOOR_H} rotY={0} open={-Math.PI * 0.48} />
      <DoorLeaf pos={[DOOR_HALF, 0, Z + 0.05]} w={DOOR_HALF} h={DOOR_H} rotY={Math.PI} open={Math.PI * 0.48} />
      {/* the daylight of the open door: a path on the floor that reaches Christ's feet and thins out */}
      <LightPool pos={[0, 0.035, Z - 1.5]} r={2.5} amt={0.46} color="#FFF0D0" />
      <LightPool pos={[0.05, 0.04, Z - 3.6]} r={2.2} amt={0.34} color="#FFF0D0" />
      <LightPool pos={[0.1, 0.045, Z - 5.6]} r={2.0} amt={0.24} color="#FFF0D0" />
      <LightPool pos={[0.15, 0.05, Z - 7.4]} r={1.8} amt={0.15} color="#FFF0D0" />
      <BenchRun a={[-X, -Z]} b={[-X, Z]} into={[1, 0]} color={ST.bench} />
      <BenchRun a={[X, -Z]} b={[X, Z]} into={[-1, 0]} color={ST.bench} />
      <BenchRun a={[-4.5, -Z]} b={[4.5, -Z]} into={[0, 1]} color={ST.bench} />
      <BenchRun a={[-4.5, Z]} b={[-DOOR_HALF - 0.5, Z]} into={[0, -1]} color={ST.bench} />
      <BenchRun a={[DOOR_HALF + 0.5, Z]} b={[4.5, Z]} into={[0, -1]} color={ST.bench} />
      {COL_Z.map((cz) => [-1, 1].map((sd) => (noCol && noCol[0] === sd * COL_X && noCol[1] === cz ? null : <Col key={`${cz}${sd}`} pos={[sd * COL_X, 0, cz]} h={COL_H} r={0.27} order="doric" color={ST.col} />)))}
      {[-1.2, 1.2].map((cx) => [-4.8, 4.8].map((cz) => <Col key={`${cx}${cz}`} pos={[cx, 0, cz]} h={COL_H} r={0.27} order="doric" color={ST.col} />))}
      {[-1, 1].map((sd) => <InkBox key={sd} pos={[sd * COL_X, COL_H + 0.17, 0]} size={[0.5, 0.34, 10.2]} color={K.woodD} kind="painted" tex="wood" edge={3} shadow={false} />)}
      {[-4.8, 4.8].map((cz) => <InkBox key={cz} pos={[0, COL_H + 0.17, cz]} size={[COL_X * 2 - 0.5, 0.34, 0.5]} color={K.woodD} kind="painted" tex="wood" edge={3} shadow={false} />)}
      <Beams x0={-X - 0.2} x1={X + 0.2} z0={-Z} z1={Z} y={HH - 0.14} n={14} r={0.11} shadow={false} />
      <InkBox pos={[0, HH + 0.14, 0]} size={[X * 2 + 1, 0.26, Z * 2 + 1]} color={K.mudD} kind="painted" tex="mud" edge={0} shadow={false} />
      {[-5, -2].map((lz, i) => <LightPool key={i} pos={[1.4 + (i % 2) * 0.5, 0.04, lz]} r={1.25} amt={0.26} color="#FFF3D2" />)}
      {[-3.6, 0.4, 3.4].map((lz, i) => <LightPool key={i} pos={[4.9, 0.83, lz]} r={0.9} amt={0.28} color="#FFF3D2" />)}
      <Chest pos={[1.5, 0.4, -5.5]} size={[0.8, 0.5, 0.45]} rotY={0.1} />
    </group>
  );
};
const Hall: React.FC<SetProps> = () => <HallBase />;
/* S05 only: the camera stands beside the column at [-3.6, 2.4], and a sliver of it lay along the left edge of the picture.
   That one column is taken out for that one shot (a film crew's wild wall); nobody is near it. */
const Hall05: React.FC<SetProps> = () => <HallBase noCol={[-COL_X, 2.4]} />;
/** where the daylight comes FROM for every figure and every shadow: the open door, a little from the -x side */
const KEY: V3 = [-0.18, 0.62, 0.77];
/** THE ROOM OF THIS VIDEO: the hero set's synagogue without the carved stone, lit from its door (use it in place of heroSet('synagogue')) */
export const EUCH_SYN: HeroSetDef = {...SYN0, Set: Hall, Front: undefined, over: {...SYN0.over, noon: {...(SYN0.over?.noon ?? {}), keyDir: KEY}}};
const EUCH_SYN_05: HeroSetDef = {...EUCH_SYN, Set: Hall05};
const PRESET = presetFor(EUCH_SYN, 'noon');

/* ================================================================================================ cameras */
/** a camera on the -z side of `tg`, `bearing` degrees round it toward +x (0 = straight in front of Christ), `d` metres away, `y` high */
export const camOn = (tg: V3, bearing: number, d: number, y: number, fov: number): Cam3 => {
  const b = (bearing * Math.PI) / 180;
  return {pos: [tg[0] + Math.sin(b) * d, y, tg[2] - Math.cos(b) * d], target: tg, fov};
};
const fpx = (cam: {fov: number}) => 960 / Math.tan((cam.fov * Math.PI) / 360);
/** a camera that frames CHRIST by the picture: `s` px for one metre at His place, and the height `h` (metres) on Him at screen y `y`.
    `bearing` as in camOn (0 = the lens, Christ and the door in one line), `camY` = how high the lens is. */
export const christCam = (s: number, h: number, y: number, o: {bearing?: number; camY: number; fov: number; /** px: He stands this far right of the middle (negative: left) */ shift?: number}): Cam3 => {
  const c = camOn([JESUS_AT[0], h - (960 - y) / s, JESUS_AT[2]], o.bearing ?? 0, fpx(o) / s, o.camY, o.fov);
  const fx = c.target[0] - c.pos[0], fz = c.target[2] - c.pos[2], L = Math.hypot(fx, fz) || 1, m = -(o.shift ?? 0) / s, r = [(-fz / L) * m, (fx / L) * m];
  return {pos: [c.pos[0] + r[0], c.pos[1], c.pos[2] + r[1]], target: [c.target[0] + r[0], c.target[1], c.target[2] + r[1]], fov: c.fov};
};
/** His height as the rig draws Him (top of the hair) and the height of His eyes, in metres: measured in the picture.
    (The body is 2.8 heads tall: the head with its hair is 0.68 m wide, the open hands are at 0.79 m, the folded hands at 0.78 m.) */
export const CHRIST_H = 1.875, CHRIST_EYE = 1.5;
/** THE MAIN VIEW (frame 0, S24, S24b, S25b): the lens LOW (0.8 m) and on the line of Christ and the door, looking a little up.
    He fills the picture from y 500 (hair) to y 1480 (feet); the bright door stands straight behind His whole figure. */
export const MAIN_CAM: Cam3 = christCam(523, 0, 1480, {camY: 0.8, fov: 37.85});
/** THE NEAR VIEW (S02): from lower and 12 degrees round, so the bright door and the people going out are seen beside Him on the
    left. Only a little larger than the main view: with His arms open, both hands must stay above the caption band (y 1190) and left
    of the phone's buttons (x 870), and that is as large as He can be. The cut reads by the new angle. */
export const NEAR_CAM: Cam3 = christCam(560, CHRIST_H, 500, {bearing: 12, camY: 0.55, fov: 34, shift: -30});
/** THE CLOSE VIEW (S07, S25): head and chest, the eyes at y 700, from a little below. A hard cut; it never moves.
    His folded hands lie just under the caption band. */
export const CLOSE_CAM: Cam3 = christCam(1040, CHRIST_EYE, 700, {camY: 1.15, fov: 30});
/** the first main view of this build: group D's walk-out (leavers) was laid out in it and stays as it was */
const VIEW0: Cam3 = {pos: [0.75, 0.8, -4.16], target: [0, 0.486, 1.2], fov: 62.4};
/** the floor point that is seen at screen x `sx`, `d` metres in front of the camera (to place people by the picture) */
export const floorAt = (cam: Cam3, sx: number, d: number): V3 => {
  const fx = cam.target[0] - cam.pos[0], fz = cam.target[2] - cam.pos[2], L = Math.hypot(fx, fz) || 1, f = [fx / L, fz / L], r = [-f[1], f[0]], lat = ((sx - 540) / fpx(cam)) * d;
  return [cam.pos[0] + f[0] * d + r[0] * lat, 0, cam.pos[2] + f[1] * d + r[1] * lat];
};
/** where the piece of bread lies after it fell: on the floor beside Christ's feet, on the right of the main view (x 770, y 1462) */
export const SCRAP_AT: V3 = floorAt(MAIN_CAM, 770, 5.6);
/** the `turned` angle (LampRig) of someone who stands at `pos` and faces `to`, for this camera: 0 = toward us, 90 = facing screen-right,
    180 = the back. Angles the rig is not built for (39 to 74, 101 to 139) go to the nearest one it is built for. */
export const turnedFor = (cam: Cam3, pos: V3, to: V3): number => {
  const fx = cam.target[0] - cam.pos[0], fz = cam.target[2] - cam.pos[2], L = Math.hypot(fx, fz) || 1, f = [fx / L, fz / L], r = [-f[1], f[0]];
  const dx = to[0] - pos[0], dz = to[2] - pos[2], a = (Math.atan2(dx * r[0] + dz * r[1], -(dx * f[0] + dz * f[1])) * 180) / Math.PI, m = Math.abs(a), s = a < 0 ? -1 : 1;
  return s * (m <= 38 ? m : m < 56 ? 38 : m < 75 ? 75 : m <= 100 ? m : m < 120 ? 100 : m < 140 ? 140 : m);
};

/* ================================================================================================ the stage */
/** one person (or prop) of a shot. `raw`: a prop, drawn as it is (no light, no shadow). `blur`: px, someone out of focus. */
export type SynP = {id: string; pos: V3; h?: number; draw: (p: PP) => React.ReactNode; raw?: boolean; blur?: number; dim?: number; noShadow?: boolean; shadowPose?: Char3['shadowPose']};
const COLS: [number, number][] = [...COL_Z.flatMap((cz) => [[-COL_X, cz], [COL_X, cz]] as [number, number][]), [-1.2, -4.8], [1.2, -4.8], [-1.2, 4.8], [1.2, 4.8]];
const pt = (q: {x: number; y: number}) => `${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
/** the doorway as this camera sees it: what a person out in the street is seen through */
const doorQuad = (cam: Cam3) => {
  const P = (x: number, y: number, z: number) => projectPoint(cam, [x, y, z]);
  const l = Math.max(P(DOOR_HALF, 1, Z).x, P(DOOR_HALF, 1, Z + 0.8).x, P(-DOOR_HALF, 1, Z).x > P(DOOR_HALF, 1, Z).x ? -1e9 : P(-DOOR_HALF, 1, Z).x, -1e9);
  const xs = [P(DOOR_HALF, 1, Z).x, P(DOOR_HALF, 1, Z + 0.8).x, P(-DOOR_HALF, 1, Z).x, P(-DOOR_HALF, 1, Z + 0.8).x];
  const a = [Math.min(xs[0], xs[2]), Math.max(xs[0], xs[2])], b = [Math.min(xs[1], xs[3]), Math.max(xs[1], xs[3])];
  void l;
  return {x0: Math.max(a[0], b[0]), x1: Math.min(a[1], b[1]), y0: Math.max(P(0, DOOR_H, Z).y, P(0, DOOR_H, Z + 0.8).y), y1: P(0, 0, Z).y + 4};
};
/** what hides a person at `pos`: every column nearer to the lens than he is, and the wall round the door once he is outside */
const HideClip: React.FC<{cam: Cam3; pos: V3; id: string; children: React.ReactNode}> = ({cam, pos, id, children}) => {
  const dp = projectPoint(cam, pos).depth, f = fpx(cam), holes: string[] = [];
  for (const [cx, cz] of COLS) {
    const b = projectPoint(cam, [cx, 0, cz]), tp = projectPoint(cam, [cx, COL_H + 0.4, cz]);
    if (b.depth < 0.4 || b.depth > dp - 0.25) continue;
    const w = (0.3 / b.depth) * f;
    if (b.x + w < -200 || b.x - w > 1280) continue;
    holes.push(`M ${pt({x: b.x - w, y: b.y + 6})} L ${pt({x: b.x + w, y: b.y + 6})} L ${pt({x: tp.x + w, y: tp.y})} L ${pt({x: tp.x - w, y: tp.y})} Z`);
  }
  const out = pos[2] > Z + 0.4;
  if (!holes.length && !out) return <>{children}</>;
  const q = doorQuad(cam);
  return (
    <g>
      <defs>
        {holes.length > 0 && <clipPath id={`${id}c`} clipPathUnits="userSpaceOnUse"><path clipRule="evenodd" d={`M -400 -400 H 1480 V 2320 H -400 Z ${holes.join(' ')}`} /></clipPath>}
        {out && <clipPath id={`${id}d`} clipPathUnits="userSpaceOnUse"><rect x={q.x0} y={q.y0} width={Math.max(0, q.x1 - q.x0)} height={Math.max(0, q.y1 - q.y0)} /></clipPath>}
      </defs>
      <g clipPath={out ? `url(#${id}d)` : undefined}><g clipPath={holes.length ? `url(#${id}c)` : undefined}>{children}</g></g>
    </g>
  );
};
/** THE BROAD DAYLIGHT OF THE DOOR, drawn over the set and UNDER the people: a bloom on the doorway and a wide cone of lit air that
    opens toward us. It is as wide as the room at Christ's feet and has straight edges: never a ring or a round glow, and His head
    stands against the dark wall, not against the light. `k` = strength. */
export const DoorLight: React.FC<{cam: Cam3; k?: number; id?: string; /** how far the bloom stands out round the doorway, in door widths (a figure in front of the door: 0.34) */ broad?: number}> = ({cam, k = 1, id = 'dl', broad = 0.1}) => {
  const P = (x: number, y: number, z: number) => projectPoint(cam, [x, y, z]);
  const t1 = P(DOOR_HALF, DOOR_H, Z), t2 = P(-DOOR_HALF, DOOR_H, Z), b1 = P(DOOR_HALF, 0, Z), b2 = P(-DOOR_HALF, 0, Z);
  const zn = Math.max(-0.6, cam.pos[2] + 2.4), n1 = P(3.0, 0, zn), n2 = P(-3.0, 0, zn);
  if (t1.depth < 1 || n1.depth < 0.5 || n2.depth < 0.5) return null;
  const xa = Math.min(t1.x, t2.x), xb = Math.max(t1.x, t2.x), na = Math.min(n1.x, n2.x), nb = Math.max(n1.x, n2.x), ny = Math.max(n1.y, n2.y), by = Math.max(b1.y, b2.y), ty = Math.min(t1.y, t2.y), w = xb - xa;
  return (
    <g style={{mixBlendMode: 'screen'}}>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1={ty} x2="0" y2={ny} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#FFE9BE" stopOpacity={0.42 * k} /><stop offset="0.45" stopColor="#FFE2AE" stopOpacity={0.26 * k} /><stop offset="1" stopColor="#FFDCA0" stopOpacity={0.06 * k} /></linearGradient>
        <filter id={`${id}f`} filterUnits="userSpaceOnUse" x={-400} y={-400} width={1880} height={2720}><feGaussianBlur stdDeviation={Math.max(26, w * 0.26)} /></filter>
        <filter id={`${id}h`} x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation={Math.max(14, w * 0.14)} /></filter>
      </defs>
      <path d={`M ${xa} ${ty} L ${xb} ${ty} L ${nb} ${ny} L ${na} ${ny} Z`} fill={`url(#${id}g)`} filter={`url(#${id}f)`} />
      <rect x={xa - w * broad} y={ty - w * 0.1} width={w * (1 + 2 * broad)} height={by - ty + w * 0.16} fill="#FFF1D2" opacity={0.42 * k} filter={`url(#${id}h)`} />
    </g>
  );
};
/** THE STAGE of every shot in the synagogue. `ground`: svg art over the set and under the people. `over`: svg art over the people.
    `doorLight`: the strength of the daylight cone (0 = none). People are sorted by the stage: far ones first. */
export const EuchSynStage: React.FC<{t: number; cam: Cam3; people: SynP[]; ground?: React.ReactNode; over?: React.ReactNode; doorLight?: number; doorBroad?: number; setBlur?: number; shadows?: boolean; def?: HeroSetDef; children?: React.ReactNode}> =
  ({t, cam, people, ground, over, doorLight = 1, doorBroad, setBlur, shadows = true, def = EUCH_SYN, children}) => {
    const plan = lightPlan3({cam, key: KEY, kind: 'sun', t});
    const chars: Char3[] = people.map((q) => {
      if (q.raw) return {id: q.id, pos: q.pos, noShadow: true, render: (p) => <HideClip cam={cam} pos={q.pos} id={`h${q.id}`}>{q.draw(p)}</HideClip>};
      const a3 = at3(cam, q.pos, q.h ?? 1.75);
      return {id: q.id, pos: q.pos, height: q.h ?? 1.75, noShadow: q.noShadow, shadowPose: q.shadowPose, keyDir: charKey3(plan, q.pos, cam, KEY),
        render: (p) => (
          <HideClip cam={cam} pos={q.pos} id={`h${q.id}`}>
            <g style={q.blur ? {filter: `blur(${q.blur}px)`} : undefined}>
              <LampstandStyle people="2027"><Lit plan={plan} at={a3} shadow={false} dim={q.dim ?? 0.4} edge={2}>{q.draw(p)}</Lit></LampstandStyle>
            </g>
          </HideClip>
        )};
    });
    // the ground layer is a flat thing far behind everyone, so it is painted first
    const f = [cam.target[0] - cam.pos[0], cam.target[1] - cam.pos[1], cam.target[2] - cam.pos[2]], fl = Math.hypot(f[0], f[1], f[2]) || 1;
    const far: V3 = [cam.pos[0] + (f[0] / fl) * 90, cam.pos[1] + (f[1] / fl) * 90, cam.pos[2] + (f[2] / fl) * 90];
    chars.unshift({id: '_ground', pos: far, noShadow: true, render: () => <g>{doorLight > 0 && <DoorLight cam={cam} k={doorLight} broad={doorBroad} />}{ground}</g>});
    return (
      <HeroSetShot def={def} angle="bench" hour="noon" t={t} camera={cam} characters={chars} setBlur={setBlur} shapeShadows={shadows}>
        {over && <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>{over}</svg>}
        {children}
      </HeroSetShot>
    );
  };

/* ================================================================================================ the props */
const LOAF = '#B07E42', LOAF_D = '#8A5C2A', LOAF_L = '#D2A566', CRUMB = '#C8A873';   // (were dark browns: the loaves and the torn piece read as wood. Now the golden brown of the loaves on the hill)
/** the piece of bread: how much bigger than its drawing (60 units), how high its middle lies above the floor, half its length (rig units) */
export const SCRAP_K = 1.65, SCRAP_REST = 14, SCRAP_HALF = 48;
/** one flat round barley loaf, dark, seen a little from above. `k` = px per rig unit (400 units = 1 m); the loaf is 22 cm across */
const Loaf: React.FC<{x: number; y: number; k: number; r?: number; rot?: number}> = ({x, y, k, r = 44, rot = 0}) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot}) scale(${k.toFixed(4)})`}>
    <ellipse cx={0} cy={-7} rx={r} ry={r * 0.36} fill={LOAF} stroke={INK} strokeWidth={3} />
    <path d={`M ${-r} -7 Q ${-r} 3 0 4 Q ${r} 3 ${r} -7`} fill={LOAF_D} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    <path d={`M ${-r * 0.55} -9 Q 0 -13 ${r * 0.5} -9`} fill="none" stroke={LOAF_L} strokeWidth={3} strokeLinecap="round" />
  </g>
);
/** THE BASKET OF BARLEY LOAVES, with one loaf lying beside it. (x, y) = the middle of its foot on the bench; `k` = the scale the
    stage gives (px per rig unit). A wicker basket 36 cm across, five dark loaves heaped in it. */
export const BasketOfLoaves: React.FC<PP & {loafSide?: 1 | -1}> = ({x, y, scale: k, loafSide = 1}) => (
  <g>
    <ellipse cx={x} cy={y + 2 * k} rx={96 * k} ry={12 * k} fill="#000" opacity={0.22} />
    <Loaf x={x + loafSide * 122 * k} y={y} k={k} rot={loafSide * -4} />
    {[[-34, -92, -8], [30, -94, 6], [-2, -112, 0], [-40, -76, -14], [38, -78, 12]].map(([dx, dy, rot], i) => <Loaf key={i} x={x + dx * k} y={y + dy * k} k={k} rot={rot} />)}
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(4)})`}>
      <path d="M -72 -78 Q -70 -18 -52 0 L 52 0 Q 70 -18 72 -78 Q 0 -60 -72 -78 Z" fill="#B48A4E" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      {[-58, -38, -18].map((yy, i) => <path key={i} d={`M ${-70 + i * 5} ${yy} Q 0 ${yy + 16} ${70 - i * 5} ${yy}`} fill="none" stroke="#8A6632" strokeWidth={3.5} />)}
      {[-48, -24, 0, 24, 48].map((xx, i) => <path key={i} d={`M ${xx * 1.2} -70 Q ${xx * 1.05} -30 ${xx * 0.86} -2`} fill="none" stroke="#8A6632" strokeWidth={2.5} opacity={0.8} />)}
      <path d="M -72 -78 Q 0 -60 72 -78" fill="none" stroke="#D2A866" strokeWidth={7} strokeLinecap="round" />
      <path d="M -72 -78 Q 0 -60 72 -78" fill="none" stroke={INK} strokeWidth={2.5} strokeLinecap="round" opacity={0.6} transform="translate(0 5)" />
    </g>
  </g>
);
/** THE PIECE OF BREAD: a torn half of a barley loaf, 22 cm long (big enough to be seen on a phone from the main view). (x, y) = the point of the floor under its middle; `up` = how high its
    middle is above that point (rig units); `rot` = degrees. Lying still: up 0, rot 0. */
export const BreadScrap: React.FC<PP & {up?: number; rot?: number; shadow?: number}> = ({x, y, scale: k, up = 0, rot = 0, shadow = 1}) => (
  <g>
    <ellipse cx={x} cy={y + 1.5 * k} rx={(46 - Math.min(18, up * 0.06)) * k} ry={7 * k} fill="#000" opacity={0.3 * shadow * (1 - Math.min(0.6, up / 500))} />
    <g transform={`translate(${x.toFixed(1)} ${(y - (up + SCRAP_REST) * k).toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${(k * SCRAP_K).toFixed(4)})`}>
      {/* (redrawn for the final: three blind reviewers read the long dark piece as a snapped stick or a cigar. Now a torn HALF of a round
          loaf, the same golden brown as the loaves in the boy's basket: a domed crust, its thick side, and the pale torn face with its holes) */}
      <path d="M -30 -2 Q -30 -15 -8 -17 L 8 -16 L 14 -11 L 9 -6 L 16 -1 L 10 5 L 15 10 L 6 13 Q -8 16 -22 11 Q -30 7 -30 -2 Z" fill={LOAF} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
      <path d="M -29 0 Q -28 7 -21 10 Q -8 14.5 5 12 L 4 6 Q -8 9 -20 5 Q -26 3 -29 0 Z" fill={LOAF_D} />
      <path d="M 8 -16 L 14 -11 L 9 -6 L 16 -1 L 10 5 L 15 10 L 6 13 Q 0 5 1 -3 Q 2 -11 8 -16 Z" fill="#EFDDB0" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
      <ellipse cx={7} cy={-8} rx={1.7} ry={1.3} fill={CRUMB} /><ellipse cx={9} cy={1} rx={1.9} ry={1.4} fill={CRUMB} /><ellipse cx={6} cy={7.5} rx={1.5} ry={1.1} fill={CRUMB} /><ellipse cx={4.5} cy={-1.5} rx={1.1} ry={0.9} fill={CRUMB} />
      <path d="M -24 -6 Q -13 -13 -1 -12" fill="none" stroke={LOAF_L} strokeWidth={3.4} strokeLinecap="round" />
      {[[-18, -3], [-9, -7.5], [-4, -2], [-13, 2], [-22, 3]].map(([sx, sy], q) => <ellipse key={q} cx={sx} cy={sy} rx={1.5} ry={1} fill="#7A5226" opacity={0.6} />)}
    </g>
  </g>
);
/** the basket on its bench step, for a stage's `people` */
export const basketP = (): SynP => ({id: 'basket', pos: BASKET_AT, raw: true, draw: (p) => <BasketOfLoaves {...p} loafSide={-1} />});
/** the scrap lying where it fell, for a stage's `people` */
export const scrapP = (): SynP => ({id: 'scrap', pos: SCRAP_AT, raw: true, draw: (p) => <BreadScrap {...p} />});

/* ================================================================================================ the people */
const rigBody = (b: Body) => b as unknown as LampRigProps;
/** the calm stance: His hands folded at the waist, one over the other */
const CALM = foldedHands([0, -250], 'r');
/** the open hands: elbows at the ribs, the forearms out to the SIDES and a little down, hands 30 cm from the body at the waist, palms up */
const OPEN_L: Pt = [-168, -288], OPEN_R: Pt = [162, -274];
const OPEN_TH: {l: TH; r: TH} = {l: {kind: 'palmUp', point: 170, palm: [-90, 46], curl: [0, 4, 8, 14]}, r: {kind: 'palmUp', point: 20, palm: [-90, 40], curl: [10, 3, 0, 12]}};
/** CHRIST AS HE STANDS: still, eyes on us, mouth shut. `open` 1 = His hands open at His sides, palms up, nothing in them (the main
    view of frame 0); `open` 0 = the calm stance, hands folded at the waist; between: the hands on their way. */
export const ChristStill: React.FC<PP & {t: number; open?: number; turn?: number; lookX?: number; lookY?: number; pitch?: number; /** 0..1: the lids held this far down (eyes lowered); 0 = He blinks as usual */ lids?: number}> = ({t, open = 1, turn = 0, lookX = 0, lookY = 0, pitch = 0.04, lids = 0, ...p}) => {
  // unfolding, each hand sinks a little and swings out in an arc (it never passes under its own elbow)
  const k = ease(open), arc = (a: Pt, c: Pt, b: Pt): Pt => [(1 - k) * (1 - k) * a[0] + 2 * k * (1 - k) * c[0] + k * k * b[0], (1 - k) * (1 - k) * a[1] + 2 * k * (1 - k) * c[1] + k * k * b[1]];
  const L = arc(CALM.hands.l, [-118, -232], OPEN_L), R = arc(CALM.hands.r, [112, -232], OPEN_R);
  return <Jesus {...p} t={t} seed={61} acting={[[-1, 'peaceful']]} turn={turn} aim={[lookX, lookY]} pitch={pitch} {...(lids > 0.02 ? {life: {blink: lids}} : {})}
    hands={{l: L, r: R}} trueHand={k > 0.5 ? OPEN_TH : CALM.trueHand} />;
};

/** one of the crowd: the same person in every state of the room */
export type SynWho = {key: string; body: Body; seed: number; /** where he is while the room is full (seated: the floor point in front of his seat) */ spot: V3; seated: boolean; child: boolean};
const STAND: [number, number, number][] = [[0, 0.9, 2.6], [1, 1.9, 2.9], [7, 2.3, 3.1], [2, -0.3, 3.3], [5, 0.5, 3.9], [8, 1.5, 4.0], [10, -1.1, 4.2], [13, -0.72, 4.38], [12, -2.1, 4.4], [14, -0.2, 4.9], [20, 0.9, 5.2], [21, 2.0, 5.0], [16, -1.5, 5.4], [9, 2.9, 2.5]];
const SIT_R: [number, number][] = [[3, -2.6], [17, -1.5], [26, -0.4], [11, 1.7], [15, 2.6], [27, 3.5], [19, 4.3], [29, 5.0]];
const SIT_L: [number, number][] = [[4, -2.8], [23, -1.7], [6, -0.6], [22, 0.5], [24, 1.6], [18, 2.7], [25, 3.8], [28, 4.8]];
/** everybody in the room except Christ and the Twelve: 30 of the crowd, the three who argue, the man with the bread */
export const SYN_PEOPLE: SynWho[] = [
  ...STAND.map(([i, x, z]) => ({key: `c${i}`, body: crowdPerson(i), seed: 300 + i, spot: [x, 0, z] as V3, seated: false, child: (crowdPerson(i).age ?? 30) < 16})),
  ...SIT_R.map(([i, z]) => ({key: `c${i}`, body: crowdPerson(i), seed: 300 + i, spot: [4.36, 0, z] as V3, seated: true, child: false})),
  ...SIT_L.map(([i, z]) => ({key: `c${i}`, body: crowdPerson(i), seed: 300 + i, spot: [-4.36, 0, z] as V3, seated: true, child: false})),
  {key: 'argA', body: ARGUER_A, seed: 201, spot: ARGUERS_AT[0], seated: false, child: false},
  {key: 'argB', body: ARGUER_B, seed: 202, spot: ARGUERS_AT[1], seated: false, child: false},
  {key: 'argC', body: ARGUER_C, seed: 203, spot: ARGUERS_AT[2], seated: false, child: false},
  {key: 'bread', body: BREAD_MAN, seed: 204, spot: BREAD_MAN_AT, seated: false, child: false},
];
const who = (key: string) => SYN_PEOPLE.find((w) => w.key === key)!;
const heightOf = (b: Body) => ((b.age ?? 30) < 16 ? 0.95 + ((b.age ?? 10) - 7) * 0.055 : 1.75 * (b.heightK ?? 1));

/** ONE PERSON SITTING ON THE LOWEST BENCH STEP, feet on the floor, hands in the lap. The rig has no seated body: this lowers the
    standing figure onto the step and draws the lap edge. It holds from the FRONT and from afar (under about 300 px); it is not for
    a close shot or a side view. `p` = the place of his FEET on the floor as the stage gives it. */
export const seatedDraw = (w: SynWho, t: number, turned = 0) => (p: PP) => {
  const k = p.scale, drop = 46;
  return (
    <g>
      <LampRig {...rigBody(w.body)} x={p.x} y={p.y + drop * k} scale={k} t={t} seed={w.seed} turned={turned} alive="breath" shadow={false}
        hands={{l: [-58, -222], r: [54, -226]}} trueHand={{l: {kind: 'rest', palm: [90, -60]}, r: {kind: 'relaxed', roll: 30}}} />
      <path d={`M ${p.x - 74 * k} ${p.y - 118 * k} Q ${p.x} ${p.y - 104 * k} ${p.x + 74 * k} ${p.y - 118 * k}`} fill="none" stroke={INK} strokeWidth={3 * k} strokeLinecap="round" opacity={0.5} />
    </g>
  );
};

/* ------------------------------------------------------------------------------------------------ the walk-out */
type Path = {at: (x: number) => V3; len: number};
/** a straight walk on the floor, or one gentle bend round `via` (a person never walks through Christ): route x in rig units */
const pathOf = (a: V3, b: V3, via?: V3): Path => {
  const N = 48, pts: V3[] = [], cum: number[] = [0];
  for (let i = 0; i <= N; i++) { const u = i / N, v = 1 - u; pts.push(via ? [v * v * a[0] + 2 * v * u * via[0] + u * u * b[0], 0, v * v * a[2] + 2 * v * u * via[2] + u * u * b[2]] : [a[0] + (b[0] - a[0]) * u, 0, a[2] + (b[2] - a[2]) * u]); }
  for (let i = 1; i <= N; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]));
  const len = cum[N] * 400;
  return {len, at: (x: number): V3 => {
    const s = Math.max(0, Math.min(cum[N], x / 400));
    let i = 1; while (i < N && cum[i] < s) i++;
    const u = (s - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]);
    return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, 0, pts[i - 1][2] + (pts[i][2] - pts[i - 1][2]) * u];
  }};
};
type Style = 'normal' | 'brisk' | 'stroll' | 'elder' | 'child8';
export type Leaver = {w: SynWho; path: Path; route: Route; /** the walker is drawn only from this moment of the walk-out clock on */ from?: number; edge?: boolean};
/** a walker who, at clock 0, is `p0` and walks on to the door point `dx` (and out into the street); `back` metres of walk lie before p0 */
export const leaver = (key: string, p0: V3, dx: number, style: Style = 'normal', o: {via?: V3; back?: number; lead?: number; edge?: boolean; from?: number; /** the way he came BEFORE p0, as a direction of travel [x, z] (default: straight on toward his next point) */ cameBy?: [number, number]; /** metres: with `cameBy`, he comes round into his new direction on a CURVE that ends at p0 (a person does not turn on the spot: without it his body snapped round in two frames). 0 = the old corner */ bend?: number} = {}): Leaver => {
  const w = who(key), end: V3 = [dx * 0.9, 0, 12.6], door: V3 = [dx, 0, Z + 0.4];
  // the way: back from p0 along its own first direction, then p0 -> (via) -> the door -> the street
  const first = o.via ?? door, d0 = Math.hypot(first[0] - p0[0], first[2] - p0[2]) || 1, back = o.back ?? 5, cb = o.cameBy ?? [(first[0] - p0[0]) / d0, (first[2] - p0[2]) / d0], cl = Math.hypot(cb[0], cb[1]) || 1;
  // the bend: the corner lies `bend` metres before p0 on the line he leaves by; he comes to it along `cameBy` and rounds it. The way
  // up to p0 keeps its length, so his steps from p0 on are the same to the digit.
  const bend = o.bend ?? 0, cnr: V3 = [p0[0] - ((first[0] - p0[0]) / d0) * bend, 0, p0[2] - ((first[2] - p0[2]) / d0) * bend];
  const inA: V3 = [cnr[0] - (cb[0] / cl) * bend, 0, cnr[2] - (cb[1] / cl) * bend], pm = bend > 0 ? pathOf(inA, p0, cnr) : null, lm = pm ? pm.len : 0, run = Math.max(0.1, back - lm / 400);
  const start: V3 = [inA[0] - (cb[0] / cl) * run, 0, inA[2] - (cb[1] / cl) * run];
  const pa = pathOf(start, inA), pb = pathOf(p0, door, o.via), pc = pathOf(door, end), la = pa.len, l1 = la + lm, l2 = l1 + pb.len;
  const path: Path = {len: l2 + pc.len, at: (x) => (x <= la || !pm ? (x <= l1 ? pa.at(x) : x <= l2 ? pb.at(x - l1) : pc.at(x - l2)) : x <= l1 ? pm.at(x - la) : x <= l2 ? pb.at(x - l1) : pc.at(x - l2))};
  const kid = w.child, fit = figureFit({heightK: w.body.heightK, age: w.body.age}, kid ? undefined : PROPORTIONS.grown);
  const plan = (t0: number) => planRoute({t0, x0: 0, legs: [{to: path.len, style, maxStep: LAMP_STEP_2027 * Math.min(1, fit)}], legU: 236 * fit, seed: w.seed});
  // when is he at p0? walk the plan once from 0 and find the moment; then start that much before the clock's 0 (+ `lead`: later or earlier)
  const r0 = plan(0); let lo = 0, hi = 60;
  for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (routeAt(r0, m).x < l1) lo = m; else hi = m; }
  return {w, path, route: plan(-lo + (o.lead ?? 0)), edge: o.edge, from: o.from};
};
/** a floor point given by where it is seen in the MAIN VIEW: [screen x, metres from the lens] */
export const M = (sx: number, d: number) => floorAt(MAIN_CAM, sx, d);
const M0 = (sx: number, d: number) => floorAt(VIEW0, sx, d);
let LEAVERS: Leaver[] | null = null;
/** THE WALK-OUT AS GROUP D FILMS IT (made once): thirty people on their way to the door, by one clock. (The opening has its own
    cast for its own view: EuchOpen.tsx.) */
export const leavers = (): Leaver[] => {
  if (LEAVERS) return LEAVERS;
  const L: Leaver[] = [
    // between Christ and the door: the stream that is going out
    leaver('c9', [0.2, 0, 7.3], 0.2),
    leaver('c1', [0.62, 0, 6.2], 0.12), leaver('c7', [1.02, 0, 6.3], 0.5, 'child8'),
    leaver('c4', [-0.55, 0, 5.7], -0.35, 'elder'),
    leaver('c11', [0.3, 0, 4.9], 0.0, 'stroll'),
    leaver('argB', [-1.35, 0, 4.5], -0.3), leaver('argC', [-2.3, 0, 3.7], -0.45, 'brisk'),
    leaver('c21', [1.75, 0, 4.4], 0.45, 'brisk'),
    leaver('c10', [-1.55, 0, 2.7], -0.1, 'stroll'), leaver('c13', [-1.9, 0, 2.95], -0.5, 'child8'),
    leaver('c5', [1.5, 0, 2.2], 0.35),
    leaver('argA', M0(905, 6.9), -0.2, 'normal', {via: [-1.3, 0, 3.4]}),
    // the two whose backs are only just coming into the picture at its edges
    leaver('c20', M0(60, 4.5), 0.4, 'normal', {edge: true, back: 3, cameBy: [VIEW0.target[0] - VIEW0.pos[0], VIEW0.target[2] - VIEW0.pos[2]]}),
    leaver('c12', M0(1042, 3.9), -0.4, 'normal', {edge: true, back: 3, via: [-1.9, 0, 1.6], cameBy: [VIEW0.target[0] - VIEW0.pos[0], VIEW0.target[2] - VIEW0.pos[2]]}),
  ];
  // everybody else has gone out already: they are in the street at clock 0 and were in the room before it
  const used = new Set(L.map((l) => l.w.key).concat(['bread', 'c2', 'c8']));
  SYN_PEOPLE.filter((w) => !used.has(w.key)).forEach((w, j) => L.push(leaver(w.key, [((j % 5) - 2) * 0.55, 0, 5.0], ((j % 5) - 2) * 0.16, w.body.age && w.body.age > 60 ? 'elder' : 'normal', {back: 4, lead: -(4.6 + j * 0.8)})));
  LEAVERS = L;
  return L;
};
/** one walker of the walk-out at clock `T` for this camera (null once he is out of sight in the street, or before his `from`) */
export const leaverP = (l: Leaver, T: number, cam: Cam3, extra?: (lr: ReturnType<typeof locoRig>, T: number) => Partial<LampRigProps>): SynP | null => {
  if (l.from !== undefined && T < l.from) return null;
  const f = routeAt(l.route, T), pos = l.path.at(f.x);
  if (pos[2] > 10.6) return null;
  const lr = locoRig(f, {place: routePlace3(cam, l.path.at), turned: true});
  return {id: l.w.key, pos, h: heightOf(l.w.body), draw: () => <LampRig {...rigBody(l.w.body)} {...lr} t={T + 60} seed={l.w.seed} pose="idle" autoPose={false} weight={false} shadow={false} darts={false} {...(extra ? extra(lr, T) : {})} />};
};
/** THE WALK-OUT at clock `T` (0 = frame 0 of the video; the opening runs 0 to 4, the last frames of the video run a little below 0).
    `only`: choose who is drawn. The man with the bread and the two who part in version C are not in it: the opening adds them. */
export const leavingCrowd = (T: number, cam: Cam3, only?: (l: Leaver) => boolean): SynP[] =>
  leavers().filter((l) => !only || only(l)).map((l) => leaverP(l, T, cam)).filter((q): q is SynP => q !== null);

/** THE CROWD FOR A STATE OF THE ROOM, ready for a stage's `people`.
    'full'    everyone at his place: 16 seated on the side benches, 14 standing behind Christ, the three who argue, the man with the bread.
              Standing people face `faceTo` (default Christ). `skip`: keys to leave out (c0 to c29, argA, argB, argC, bread).
    'leaving' the walk-out at clock `T` (see leavingCrowd).
    'empty'   nobody. */
export const synCrowd = (state: 'full' | 'leaving' | 'empty', o: {t: number; cam: Cam3; T?: number; faceTo?: V3; skip?: string[]; blur?: number; lean?: number}): SynP[] => {
  if (state === 'empty') return [];
  if (state === 'leaving') return leavingCrowd(o.T ?? 0, o.cam);
  const to = o.faceTo ?? [JESUS_AT[0], 0, JESUS_AT[2]], lean = o.lean ?? 0;
  return SYN_PEOPLE.filter((w) => !(o.skip ?? []).includes(w.key)).map((w) => {
    const pos: V3 = w.seated ? [w.spot[0], 0, w.spot[2]] : w.spot, tn = turnedFor(o.cam, pos, to);
    if (w.seated) return {id: w.key, pos, h: 1.3, blur: o.blur, shadowPose: 'sit' as const, draw: seatedDraw(w, o.t, Math.abs(tn) <= 38 ? tn : tn < 0 ? -30 : 30)};
    return {id: w.key, pos, h: heightOf(w.body), blur: o.blur, draw: (p: PP) => <LampRig {...rigBody(w.body)} {...p} t={o.t} seed={w.seed} turned={tn} shadow={false}
      pitch={0.07 * lean} acting={[[-1, 'neutral']]} />};
  });
};

/* ================================================================================================ words */
const GREY = '#C4BCB0';
/** THE GREY WORDS THAT ARE OURS ("I ONLY MEANT A SYMBOL.", "SYMBOL."): plain grey capitals on a soft dark patch, never a card, never
    a verse. (x, y) = the middle of the block. The letters are a LIGHT grey: WORD_COL.quiet itself is too dark to read on a dark patch. */
export const GreyWords: React.FC<{lines: string[]; x: number; y: number; size?: number; strike?: boolean}> = ({lines, x, y, size = 50, strike}) => {
  const w = Math.max(...lines.map((l) => l.length)) * size * 0.72 + size * 1.3, h = lines.length * size * 1.22 + size * 0.9;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
      <TextScan />
      <div style={{position: 'absolute', inset: 0, background: 'rgba(20, 17, 14, 0.62)', borderRadius: size * 0.7, filter: `blur(${Math.round(size * 0.36)}px)`}} />
      {lines.map((l, i) => (
        <div key={i} data-txt="label" data-cap={String(CAP_RATIO.montserrat)} data-g="grey" data-live="1" style={{position: 'relative', fontFamily: FONT.caption, fontWeight: 700, fontSize: size, lineHeight: 1.22, letterSpacing: size * 0.06, color: GREY, whiteSpace: 'nowrap', textDecoration: strike ? 'line-through' : undefined}}>{l}</div>
      ))}
    </div>
  );
};
/** THE QUESTION of frame 0: JESUS LET THEM LEAVE. WHY? It does not move and does not light word by word, so the last six frames of
    the video can show it exactly as frame 0 does. Top zone: y 262 to 474, x 150 to 930. */
export const EuchQuestion: React.FC = () => {
  const line: React.CSSProperties = {fontFamily: FONT.caption, fontWeight: 900, color: '#FFFFFF', whiteSpace: 'nowrap', WebkitTextStroke: '11px #141110', paintOrder: 'stroke fill', textShadow: '0 5px 0 #141110', letterSpacing: 1};
  const tag = {'data-txt': 'headline', 'data-cap': String(CAP_RATIO.montserrat), 'data-g': 'hook', 'data-live': '1'};
  return (
    <div style={{position: 'absolute', left: 90, width: 900, top: 262, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <TextScan />
      <div {...tag} style={{...line, fontSize: 88, lineHeight: '96px'}}>JESUS LET THEM</div>
      <div style={{display: 'flex', alignItems: 'baseline', gap: 26}}>
        <div {...tag} style={{...line, fontSize: 88, lineHeight: '116px'}}>LEAVE.</div>
        <div {...tag} style={{...line, fontSize: 116, lineHeight: '116px', color: '#FFD93B'}}>WHY?</div>
      </div>
    </div>
  );
};

/* ================================================================================================ S04: "the bread ... is my flesh" */
const T04 = {flesh: at('my flesh', 8.5), bread: at('The bread that', 8.5)};
/** Christ large under the verse card (His hair just below it), the listeners' heads round and behind Him in depth; the lens low */
const CAM04 = christCam(590, CHRIST_H, 716, {bearing: 6, camY: 0.9, fov: 34});
/** the small label of the cut back in time stays 1.5 s (to frame 286); the verse card comes in on the frame the label goes */
const LABEL04_END = fr(S.S04) / FPS + 1.5;
/** who stands behind Him in the teaching shots (the ones a camera in front of Him can see) */
const behindHim = (t: number, cam: Cam3, lean = 0, blur = 1.6): SynP[] => synCrowd('full', {t, cam, blur, lean, skip: ['bread', 'c0', ...SIT_R.map(([i]) => `c${i}`), ...SIT_L.map(([i]) => `c${i}`)]});
const Shot04: React.FC<{t: number}> = ({t}) => {
  const cam = CAM04;
  // The caption band (y 1190 to 1382) lies across His chest at this size. While captions run (the first 1.5 s) both hands are
  // BELOW it: one rests on the fold of His mantle at the waist, the other is open, low, palm up, toward the loaves. When the verse
  // card is up the captions are quiet, and on "my flesh" the SAME open hand comes up in an arc and is laid on His own chest.
  const k = ease((t - (T04.flesh - 0.45)) / 0.5), chest = handOnChest('l', [-22, -348]), hold = handOnChest('r', [56, -252]);
  const LOW: Pt = [-172, -246], VIA: Pt = [-196, -338], q = (a: number, b: number, c: number) => (1 - k) * (1 - k) * a + 2 * k * (1 - k) * b + k * k * c;
  const L: Pt = [q(LOW[0], VIA[0], chest.hands.l[0]), q(LOW[1], VIA[1], chest.hands.l[1])];
  const th: TH = k > 0.6 ? chest.trueHand.l : {kind: 'palmUp', point: 150, palm: [-90, 44], curl: [0, 4, 8, 14]};
  const people: SynP[] = [
    // (nobody far behind Him whose face would lie in the caption band beside Him: the caption word lay on that face; six proofs, draft 16)
    ...behindHim(t, cam, 0, 3).filter((q) => { const hd = projectPoint(cam, [q.pos[0], (q.h ?? 1.7) * 0.9, q.pos[2]]); return !(hd.x > 380 && hd.x < 1010 && hd.y > 940 && hd.y < 1400); }),   // from x 380: two more stood wholly hidden behind His body, their faces under the caption for the check
    {id: 'jesus', pos: JESUS_AT, draw: (p) => <Jesus {...p} t={t} seed={61} says={SAYS.flesh} acting={[[-1, 'peaceful']]} turn={-0.12 * (1 - k)} aim={[-0.3 * (1 - k), 0]} pitch={0.02}
      hands={{l: L, r: hold.hands.r}} trueHand={{l: th, r: hold.trueHand.r}} />},
  ];
  return (
    <EuchSynStage t={t} cam={cam} people={people} setBlur={2}>
      <Label text="EARLIER THAT MORNING" at={S.S04} until={LABEL04_END} x={540} y={292} anchor="middle" t={t} g="label:earlier" />
      <Label text="CAPERNAUM" at={S.S04} until={LABEL04_END} x={540} y={346} anchor="middle" t={t} g="label:earlier" />
      <VerseCard refText="John 6:51" text="The bread that I will give for the life of the world is my flesh." words={wordsE} from={T04.bread - 0.1} to={endOf('my flesh', 8.5) + 0.1} at={LABEL04_END} until={S.S05} y={482} t={t} />
    </EuchSynStage>
  );
};

/* ================================================================================================ S05: "How can this man give us his flesh to eat?" */
/* The camera stands on the door side and looks back into the room, so the three faces are seen and Christ is behind them. From the
   brief's own three places nobody can see all four at once (C stands in front of A from every side that shows Christ): in THIS shot
   C stands 2 m nearer to Christ. Christ has turned to the men who argue (John 6:43, 6:61: He answers their murmuring). */
const ARG05: V3[] = [ARGUERS_AT[0], [-1.15, 0, 2.7], [-1.85, 0, 1.0]];
const CAM05 = (() => {
  const pos: V3 = [-4.97, 1.45, 5.0], b = (51.8 * Math.PI) / 180, tg: V3 = [pos[0] + Math.sin(b) * 5, 1.234, pos[2] - Math.cos(b) * 5], r: V3 = [Math.cos(b), 0, Math.sin(b)];
  const sh = (m: number): Cam3 => ({pos: [pos[0] + r[0] * m, pos[1], pos[2] + r[2] * m], target: [tg[0] + r[0] * m, tg[1], tg[2] + r[2] * m], fov: 56});
  return {a: sh(-0.147), b: sh(0)};
})();
const Shot05: React.FC<{t: number}> = ({t}) => {
  // a quick level slide from the far man to the speaker: the argument moves, He does not
  const cam = mixCam(CAM05.a, CAM05.b, ease((t - S.S05 - 0.08) / 0.62));
  const ask = ease((t - (S.S05b - 0.3)) / 0.36), drop = ease((t - (endOf('to eat', 13) + 0.25)) / 0.5), g = ask * (1 - drop);
  const tA = turnedFor(cam, ARG05[0], ARG05[1]), tB = turnedFor(cam, ARG05[1], ARG05[0]), tC = turnedFor(cam, ARG05[2], ARG05[0]), tJ = turnedFor(cam, JESUS_AT, ARG05[0]);
  const fit = (a: number, m = 34) => Math.max(-m, Math.min(m, a));
  const people: SynP[] = [
    // soft, far: the people on the far bench and two of the Twelve
    ...SIT_R.slice(0, 5).map(([i]) => who(`c${i}`)).map((w) => ({id: w.key, pos: w.spot, h: 1.3, blur: 3.5, shadowPose: 'sit' as const, draw: seatedDraw(w, t, fit(turnedFor(cam, w.spot, JESUS_AT), 30))})),
    {id: 'peter', pos: PETER_AT, blur: 3.5, draw: (p) => <LampRig {...p} look={PETER_L} holy build={1.12} heightK={0.99} t={t} seed={71} turned={fit(turnedFor(cam, PETER_AT, JESUS_AT), 38)} shadow={false} />},
    {id: 'ap0', pos: [1.5, 0, -1.9], blur: 3.5, draw: (p) => <LampRig {...rigBody(APOSTLE_BODIES[0])} {...p} holy t={t} seed={72} turned={fit(turnedFor(cam, [1.5, 0, -1.9], JESUS_AT), 38)} shadow={false} />},
    {id: 'jesus', pos: JESUS_AT, blur: 2.2, draw: (p) => <Jesus {...p} t={t} seed={61} acting={[[-1, 'peaceful']]} turned={fit(tJ, 28)} shadow={false} />},
    {id: 'argC', pos: ARG05[2], blur: 1.2, draw: (p) => <LampRig {...rigBody(ARGUER_C)} {...p} t={t} seed={203} turned={fit(tC)} shadow={false} acting={[[-1, 'confusion', 0.7]]} hands={{l: [-60, -300], r: [104, -218]}} trueHand={{l: {kind: 'relaxed', roll: 40}, r: {kind: 'relaxed', roll: 30}}} />},
    {id: 'argB', pos: ARG05[1], draw: (p) => <LampRig {...rigBody(ARGUER_B)} {...p} t={t} seed={202} turned={fit(tB)} shadow={false} acting={[[-1, 'skepticism', 0.8]]}
      hands={{l: [-106, -222], r: [58, -322]}} elbows={{r: [118, -300]}} trueHand={{l: {kind: 'relaxed', roll: 30}, r: {kind: 'rest', palm: [90, -74]}}} />},
    // the one who asks: his far hand goes out and back toward Christ, open, palm up; his mouth moves only on his own words
    {id: 'argA', pos: ARG05[0], draw: (p) => <LampRig {...rigBody(ARGUER_A)} {...p} t={t} seed={201} turned={fit(tA)} shadow={false} says={SAYS.how} acting={[[-1, 'confusion', 0.9]]}
      hands={{l: [-106 - 5 * g, -220 - 4 * g], r: mixP([150, -290], [188, -304], g)}} elbows={{r: [84, -258]}}
      trueHand={{l: {kind: 'relaxed', roll: 30}, r: g > 0.45 ? {kind: 'palmUp', point: 8, palm: [-90, 44]} : {kind: 'open', point: 20, palm: [-90, 30]}}} />},
  ];
  return (
    <EuchSynStage t={t} cam={cam} people={people} setBlur={2.5} doorLight={0} def={EUCH_SYN_05}>
      <VerseCard refText="John 6:52" text="How can this man give us his flesh to eat?" words={wordsE} from={S.S05b - 0.05} to={endOf('to eat', 13) + 0.1} at={S.S05b - 0.2} until={S.S06} y={470} t={t} />
    </EuchSynStage>
  );
};

/* ================================================================================================ S06 and S07: the way out He did not take */
/** S06: Christ large, the grey words above Him, the room behind Him; His folded hands end above the caption band */
const CAM06 = christCam(600, CHRIST_H, 440, {bearing: -5, camY: 0.9, fov: 34});
const Shot06: React.FC<{t: number}> = ({t}) => {
  // S07 ("He didn't."): a HARD CUT to the close view (a cut, never a move on Him), and there He lifts His eyes to us
  const close = t >= S.S07, cam = close ? CLOSE_CAM : CAM06, lean = ease((t - S.S06 - 0.2) / 1.6);
  // S06: His eyes are lowered, He is quiet
  const lift = ease((t - S.S07 - 0.08) / 0.4);
  const people: SynP[] = [
    ...behindHim(t, cam, lean, close ? 3.4 : 1.8),
    {id: 'jesus', pos: JESUS_AT, draw: (p) => <ChristStill {...p} t={t} open={0} lookY={0.9 * (1 - lift)} pitch={mix(0.45, 0.02, lift)} lids={0.34 * (1 - lift)} />},
  ];
  return (
    <EuchSynStage t={t} cam={cam} people={people} setBlur={close ? 3 : 1.4}>
      {t >= S.S06b && t < S.S07 && <GreyWords lines={['I ONLY MEANT', 'A SYMBOL.']} x={540} y={350} size={46} strike={t >= S.S07 - 0.55} />}
    </EuchSynStage>
  );
};

/* ================================================================================================ S24 to S25b: the empty room */
/** Christ's own clock at frame 0 of the video (breath, blinks); the last shot counts up to it, so the loop does not jump.
 *  The number is chosen so that He does not blink from 3.6 s before the loop to 5.3 s after it (His blinks: frames -110 and +160). */
export const LOOP_T = 16344 / 30;
const CAM24 = (t: number): Cam3 => {
  // a slow level drift of 3 % across the empty room; it comes to rest on the main view before the grey word
  const m = 0.06 * (1 - ease((t - S.S24) / (S.S24b - S.S24 - 0.1)));
  return {pos: [MAIN_CAM.pos[0] + m, MAIN_CAM.pos[1], MAIN_CAM.pos[2]], target: [MAIN_CAM.target[0] + m, MAIN_CAM.target[1], MAIN_CAM.target[2]], fov: MAIN_CAM.fov};
};
const Shot24: React.FC<{t: number; frame: number}> = ({t, frame}) => {
  // S24 the main view, the room empty, the slow drift. S24b the same view, the grey word. S25 a HARD CUT to the close view.
  // S25b the main view exactly as frame 0, the first backs coming in.
  const close = t >= S.S25 && t < S.S25b, cam = close ? CLOSE_CAM : t < S.S24b ? CAM24(t) : MAIN_CAM;
  // His hands are folded and His eyes rest on the piece of bread they left on the floor; on the grey word He looks up to us;
  // on "He meant it" His hands open, as on frame 0
  const upk = ease((t - S.S24b - 0.12) / 0.5), open = ease((t - S.S25b - 0.02) / 0.5);
  // the loop: the walk-out clock runs up to its 0 = frame 0 (His own clock too: the last frame's breath is the one before frame 0's)
  const T = (frame - E_FRAMES) / FPS;
  const people: SynP[] = [
    // the piece of bread lies on the floor until the cut back to frame 0, where the man still holds it
    ...(t < S.S25b ? [scrapP()] : []),
    {id: 'jesus', pos: JESUS_AT, draw: (p) => <ChristStill {...p} t={LOOP_T + T} open={open} turn={0.1 * (1 - upk)} lookX={0.4 * (1 - upk)} lookY={0.6 * (1 - upk)} pitch={mix(0.22, 0.04, upk)} lids={0.2 * (1 - upk)} />},
    ...(t >= S.S25b ? nearBacks(T, cam) : []),
  ];
  return (
    <EuchSynStage t={t} cam={cam} people={people} doorLight={0.85} doorBroad={0.34} setBlur={close ? 2.5 : undefined}>
      {t >= S.S24b && t < S.S25 && <GreyWords lines={['SYMBOL.']} x={540} y={372} size={88} />}
      {frame >= E_FRAMES - 6 && <EuchQuestion />}
    </EuchSynStage>
  );
};

/* ================================================================================================ the group's frames */
/** seconds without captions: while a verse card or our grey words say the same words. (S01 and S02 are NOT quiet.) */
export const QUIET_A: [number, number][] = [[LABEL04_END, S.S05], [S.S05b - 0.25, S.S06], [S.S06b, S.S07], [S.S24b, S.S25]];
/** GROUP A's frames of the whole video: 0 to 120 (the opening), 241 to 651, 2614 to 2826. Null on every other frame.
    (`open` chose between three openings while they were tried; there is ONE now and the prop does nothing.) */
export const EuchShotsA: React.FC<{frame: number; open?: 'A' | 'B' | 'C'}> = ({frame}) => {
  const t = frame / FPS;
  if (frame < 0 || frame >= E_FRAMES) return null;
  if (frame < fr(S.S03)) return <EuchOpening frame={frame} />;
  if (frame < fr(S.S04)) return null;
  if (frame < fr(S.S05)) return <Shot04 t={t} />;
  if (frame < fr(S.S06)) return <Shot05 t={t} />;
  if (frame < fr(S.S08)) return <Shot06 t={t} />;
  if (frame < fr(S.S24)) return null;
  return <Shot24 t={t} frame={frame} />;
};
