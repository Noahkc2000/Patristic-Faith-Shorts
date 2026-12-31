/* THE OPENING of "eucharist": S01 (frames 0 to 75, the main view) and S02 (75 to 120, the near view). ONE version.
   Frame 0: two large backs stand near us, one on each side, already walking apart and away to the door; Christ's face is whole
   between them. On frame 6 the right man's hand opens and a torn piece of barley bread falls, hops once and lies still beside
   Christ's feet. More people go out past Him on both sides, never in step, until 4 s. He does not move His feet; His eyes go with
   the man who dropped the bread for a moment and come back to us.
   The walk-out runs on ONE clock (0 = frame 0); the last frames of the video (EuchSynA, S25b) run up to it with the same two backs. */
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import type {V3} from '../engine/Stylized3DEnvironment';
import type {Cam3} from '../engine/camera/Lens';
import {projectPoint} from '../engine/camera/Lens';
import type {LampRigProps} from '../engine/Lampstand';
import {routeAt} from '../engine/motion/Locomotion';
import {dropAt, type DropOpts} from '../engine/physics/TrueMotion';
import {LampCaptions} from '../engine/words/WordsKit';
import {FPS, S, fr, tlE} from './euchTimes';
import {BreadScrap, ChristStill, EuchQuestion, EuchSynStage, JESUS_AT, LOOP_T, M, MAIN_CAM, NEAR_CAM, SCRAP_AT, SCRAP_HALF, SCRAP_REST, ease, leaver, leaverP, mix, type Leaver, type SynP} from './EuchSynA';

type Pt = [number, number];
const mixP = (a: Pt, b: Pt, k: number): Pt => [mix(a[0], b[0], k), mix(a[1], b[1], k)];

/** the moment the hand lets go (frame 6) and the hand that holds the bread, in the walker's own rig units (his inner hand) */
const ELBOW: Pt | null = null;
const REL = 0.2, HOLD: Pt = [132, -274];   /* (was 140, -296: at the waist the elbow flipped with his stride and the cupped hand swung out sideways from under the bread) */
/** straight away from the lens: the way everyone came before he is seen */
const FWD: [number, number] = [0, 1];

/* ------------------------------------------------------------------------------------------------ who walks where */
/* (made on first use: this file and EuchSynA.tsx import each other, so nothing of EuchSynA may be used while this file loads) */
type Cast = {nearL: Leaver; nearR: Leaver; crowd: Leaver[]; rel: V3; dir: V3; drop: DropOpts};
let CAST: Cast | null = null;
const cast = (): Cast => {
  if (CAST) return CAST;
  // THE TWO NEAR BACKS, by the picture of frame 0 (screen x, metres from the lens). Each bends out round Christ, wide of His open
  // hand, and comes back in to the door behind Him: so on the screen they move APART first.
  // (They came up from the side benches, a little inward; the door is behind Him, so each gives Him room and passes between the two
  // columns beyond. Before frame 0 they are outside the picture and come into it from its edges: the last second of the video.)
  const pL = M(130, 3.7), pR = M(950, 3.7);
  const nearL = leaver('c20', pL, -0.15, 'normal', {back: 3.2, via: [1.75, 0, 2.8], cameBy: [-0.225, 1], bend: 0.4});
  const nearR = leaver('bread', pR, 0.15, 'normal', {back: 3.2, via: [-1.75, 0, 2.8], cameBy: [0.225, 1], bend: 0.4});
  // those already on their way between Christ and the door: world places [x, z] at frame 0 (+x is the left of the picture)
  const W = (key: string, x: number, z: number, dx: number, style: Parameters<typeof leaver>[3] = 'normal') => leaver(key, [x, 0, z], dx, style);
  // those who come after, up the two sides of the room (`side` 1 = left of the picture): beside Christ `lead` seconds after frame 0.
  // Their lane is wide, so near the lens they are outside the picture and come into it only at His depth.
  const F = (key: string, side: 1 | -1, lead: number, style: Parameters<typeof leaver>[3] = 'normal') => leaver(key, [side * 1.05, 0, 0.8], side * 0.05, style, {back: 6, cameBy: FWD, via: [side * 1.2, 0, 2.2], lead});
  const crowd: Leaver[] = [
    // (each line of walk passes BETWEEN the two columns at z 4.8, which stand 0.93 m out from the middle)
    W('argC', 0.85, 2.0, 0.3, 'brisk'), W('c5', -0.9, 2.9, -0.25), W('c10', 0.95, 3.2, 0.1, 'stroll'), W('c13', 0.55, 3.9, 0.2, 'child8'),
    W('c21', -0.9, 3.6, -0.1, 'brisk'), W('argB', -0.7, 4.5, -0.25), W('c11', 0.7, 5.2, 0.25, 'stroll'), W('c4', -0.45, 5.9, -0.2, 'elder'),
    W('c7', 0.95, 6.1, 0.4, 'child8'), W('c1', 0.5, 6.4, 0.15), W('argA', -0.9, 6.9, -0.3), W('c9', -0.15, 7.3, -0.1),
    F('c12', -1, 0.5), F('c2', 1, 1.1, 'stroll'), F('c8', -1, 1.9, 'brisk'), F('c14', 1, 2.5), F('c16', -1, 3.1, 'elder'), F('c0', 1, 3.6),
  ];
  // THE BREAD. Where the hand is in the room at the moment it opens: his inner hand, 0.32 m from the middle of his back.
  const f = routeAt(nearR.route, REL), b0 = nearR.path.at(f.x), b1 = nearR.path.at(f.x + 8), ul = Math.hypot(b1[0] - b0[0], b1[2] - b0[2]) || 1;
  const u: V3 = [(b1[0] - b0[0]) / ul, 0, (b1[2] - b0[2]) / ul], r: V3 = [-u[2], 0, u[0]];
  const relX = (HOLD[0] - 52) / 400;   /* the bread lies 52 units along the cupped hand, toward the body: the fall starts where it lay */
  const rel: V3 = [b0[0] - r[0] * relX, 0, b0[2] - r[2] * relX];
  // it leaves the hand with the speed of his stride and of the swinging arm, toward the spot beside Christ's feet where it must lie
  const gap = Math.hypot(SCRAP_AT[0] - rel[0], SCRAP_AT[2] - rel[2]), dir: V3 = [(SCRAP_AT[0] - rel[0]) / gap, 0, (SCRAP_AT[2] - rel[2]) / gap];
  const base: DropOpts = {from: [0, HOLD[1] - 14], floorY: 0, rest: SCRAP_REST, half: SCRAP_HALF, mat: 'stone', rot0: -22, spin: 170, restAngles: [0]};
  const per = dropAt(9, {...base, vx: 100}).x / 100;
  CAST = {nearL, nearR, crowd, rel, dir, drop: {...base, vx: (gap * 400) / per}};
  return CAST;
};

/** someone very near the lens is out of focus, and nobody is drawn nearer than 1.2 m */
const soft = (q: SynP | null, cam: Cam3): SynP | null => {
  if (!q) return null;
  const d = projectPoint(cam, q.pos).depth;
  if (d < 1.2) return null;
  return d < 3.3 ? {...q, blur: Math.min(9, (3.3 - d) * 6)} : q;
};
/** the man with the bread: he carries it at his waist in his inner hand (a real grip: the bread lies between palm and fingers);
    the hand opens, the bread falls, and the arm swings with his walk again. He is seen from BEHIND: the hand that holds takes
    `mirror`, the hand that hangs does not (its thumb is toward the body from the front and from behind). `dev` turns the hand about
    the bread until its wrist lies on the end of the forearm: without it the heel of the hand stood out beside the cuff like a stump. */
/*  ROUND 4 (both blind hand reviewers): a grip hand is drawn about its GRIP point, so its heel covered the cuff and the hand read as a
    stump with no arm. Now a CUPPED hand that hangs from its cuff like every other hand of the rig, and the bread lies in it. */
/** trial drawings only (EuchHeroLab): another hand or hold for the bread hand. Empty in the video. */
export const BH_TRIAL: {th?: object; hold?: React.ReactNode; H?: Pt; el?: Pt | null} = {};
/*  ROUND 9 (both blind hand reviewers, on the final draft): the bread lay in FRONT of the hand and no finger or thumb came over it, so it
    read as stuck on. The thumb now lies over the top of the crust: the hand HOLDS the bread until it opens (REL). The thumb is open at
    its root (no ink where it leaves the hand) and is part of the hold, so it goes with the bread at the moment he lets go. */
const TH = {a: [9, 19.5] as Pt, b: [37, 31] as Pt, w: 12};
const breadHold = (): React.ReactNode => {
  const skin = (cast().nearR.w.body as {look?: {skin?: string}}).look?.skin ?? '#C8996B', {a, b, w} = TH, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
  return (
    <g>
      <BreadScrap x={52} y={SCRAP_REST * 1.4 + 24} scale={1} up={0} rot={-22} shadow={0} />
      <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]}`} stroke="#1B1611" strokeWidth={w + 6} strokeLinecap="round" fill="none" />
      <path d={`M ${a[0] - (dx / l) * 8} ${a[1] - (dy / l) * 8} L ${b[0]} ${b[1]}`} stroke={skin} strokeWidth={w} strokeLinecap="round" fill="none" />
      <ellipse cx={b[0] - (dx / l) * 1.5} cy={b[1] - (dy / l) * 1.5} rx={4.4} ry={3.1} transform={`rotate(${(Math.atan2(dy, dx) * 180) / Math.PI} ${b[0] - (dx / l) * 1.5} ${b[1] - (dy / l) * 1.5})`} fill="#F0D6BC" opacity={0.8} />
      <path d={`M ${a[0] + (dx / l) * 14 + 1.5} ${a[1] + (dy / l) * 14 - 4.2} l 1.2 7.6`} stroke="#00000030" strokeWidth={1.6} strokeLinecap="round" />
    </g>
  );
};
const breadHand = (lr: ReturnType<typeof import('../engine/motion/Locomotion').locoRig>, t: number): Partial<LampRigProps> => {
  const sw = (lr.life.feet as {swing?: {l: Pt; r: Pt}}).swing ?? {l: [0, 0] as Pt, r: [0, 0] as Pt}, free = ease((t - REL - 0.2) / 0.55);
  const L: Pt = [-104 + sw.l[0], -218 + sw.l[1]], HH = BH_TRIAL.H ?? HOLD, R = mixP(HH, [104 + sw.r[0], -218 + sw.r[1]], free), EL = BH_TRIAL.el === undefined ? ELBOW : BH_TRIAL.el;
  return {hands: {l: L, r: R}, trueHand: {l: {kind: 'relaxed', roll: 30}, r: t < REL ? (BH_TRIAL.th as {kind: 'cup'} | undefined) ?? {kind: 'cup', mirror: true, size: 1.2} : free < 0.55 ? {kind: 'open', curl: [0, 6, 12, 20]} : {kind: 'relaxed', roll: 30}},
    ...(t < REL && EL ? {elbows: {r: [HH[0] + EL[0], HH[1] + EL[1]] as Pt}} : {}),
    hold: t < REL ? {r: BH_TRIAL.hold ?? breadHold()} : undefined} as Partial<LampRigProps>;
};
/** THE TWO NEAR BACKS at walk-out clock `T` (0 = frame 0; the last second of the video runs from -1 up to it) */
export const nearBacks = (T: number, cam: Cam3): SynP[] => {
  const C = cast();
  return [soft(leaverP(C.nearL, T, cam), cam), soft(leaverP(C.nearR, T, cam, breadHand), cam)].filter((q): q is SynP => q !== null);
};
/** the piece of bread in the air and on the floor, from the moment the hand lets go */
const fallingScrap = (T: number, cam: Cam3): SynP => {
  const C = cast(), d = dropAt(T - REL, C.drop), pos: V3 = [C.rel[0] + C.dir[0] * (d.x / 400), 0, C.rel[2] + C.dir[2] * (d.x / 400)];
  // The stage paints far things first. The bread flies ahead of the man who dropped it, so for some frames his own tunic would
  // cover it, and the fall is the event of the first second: the bread is given a place 1.25 m from the lens on the SAME line of
  // sight (the same spot and size in the picture), so it is painted over everyone. Nobody else crosses that line of sight.
  const dist = Math.hypot(pos[0] - cam.pos[0], pos[1] - cam.pos[1], pos[2] - cam.pos[2]), k = 1.25 / dist;
  const near: V3 = [cam.pos[0] + (pos[0] - cam.pos[0]) * k, cam.pos[1] + (pos[1] - cam.pos[1]) * k, cam.pos[2] + (pos[2] - cam.pos[2]) * k];
  return {id: 'scrap', pos: near, raw: true, draw: (p) => <BreadScrap {...p} scale={p.scale * k} up={-d.y - SCRAP_REST} rot={d.rot} />};
};
/** THE CRUMBS that jump off the bread where it first hits the floor (the hit is the event of the first second: it must be SEEN).
    Each crumb flies its own small arc under real gravity, lands and lies still. [sideways units/s, upward units/s, radius] */
const CRUMBS: [number, number, number][] = [[-230, 470, 4.6], [-120, 560, 3.6], [-40, 400, 4.2], [70, 520, 3.4], [150, 450, 4.8], [250, 380, 3.8], [-310, 330, 3.2], [330, 300, 3.4]];
const crumbsP = (T: number, cam: Cam3): SynP | null => {
  const C = cast(), tHit = dropAt(0, C.drop).hits[0], s = T - REL - tHit;
  if (s < 0) return null;
  const dh = dropAt(tHit, C.drop), pos: V3 = [C.rel[0] + C.dir[0] * (dh.x / 400), 0, C.rel[2] + C.dir[2] * (dh.x / 400)];
  const dist = Math.hypot(pos[0] - cam.pos[0], pos[1] - cam.pos[1], pos[2] - cam.pos[2]), k = 1.27 / dist, G = 9.81 * 400;
  const near: V3 = [cam.pos[0] + (pos[0] - cam.pos[0]) * k, cam.pos[1] + (pos[1] - cam.pos[1]) * k, cam.pos[2] + (pos[2] - cam.pos[2]) * k];
  return {id: 'crumbs', pos: near, raw: true, draw: (p) => {
    const u = p.scale * k;
    return <g>{CRUMBS.map(([vx, vy, r], i) => {
      const tt = Math.min(s, (2 * vy) / G), x = vx * tt, y = -(vy * tt - 0.5 * G * tt * tt);
      return <ellipse key={i} cx={p.x + x * u} cy={p.y + (y - r * 0.6) * u} rx={r * u} ry={r * 0.8 * u} fill="#DDBF86" stroke="#1E1712" strokeWidth={Math.max(1, 1.3 * u)} />;
    })}</g>;
  }};
};
const walkers = (T: number, cam: Cam3): SynP[] => {
  const out: SynP[] = cast().crowd.map((l) => soft(leaverP(l, T, cam), cam)).filter((q): q is SynP => q !== null);
  out.push(...nearBacks(T, cam));
  if (T >= REL) out.push(fallingScrap(T, cam));
  const cr = crumbsP(T, cam);
  if (cr) out.push(cr);
  return out;
};

/* ------------------------------------------------------------------------------------------------ the two shots */
/** THE OPENING: frames 0 to 119 of the video. Drawn by EuchShotsA; the test composition below adds the voice. */
export const EuchOpening: React.FC<{frame: number}> = ({frame}) => {
  const t = frame / FPS, near = frame >= fr(S.S02), cam = near ? NEAR_CAM : MAIN_CAM;
  // His eyes go with the man who dropped the bread as he passes on His left (the right of the picture): the eyes first, the head a
  // few degrees after them; both are back on us before the cut to the near view. His feet never move.
  const eyes = ease((t - 0.6) / 0.3) * (1 - ease((t - 1.5) / 0.5)), head = ease((t - 0.74) / 0.4) * (1 - ease((t - 1.55) / 0.55));
  const people: SynP[] = [
    ...walkers(t, cam),
    {id: 'jesus', pos: JESUS_AT, draw: (p) => <ChristStill {...p} t={LOOP_T + t} turn={0.14 * head} lookX={0.7 * eyes} />},
  ];
  return (
    <EuchSynStage t={t} cam={cam} people={people} doorBroad={0.34} setBlur={near ? 1.2 : undefined}>
      <EuchQuestion />
    </EuchSynStage>
  );
};
/** the test composition of the opening: frames 0 to 119 with the voice and the captions (the captions are the lead's in the real video) */
export const EuchOpenComp: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <EuchOpening frame={f} />
      <LampCaptions tl={tlE} maxChars={9} fitWidth={760} t={f / FPS} />
      <Audio src={staticFile('audio/eucharist.mp3')} />
    </AbsoluteFill>
  );
};
