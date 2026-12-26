/* CameraStage5 (stage 5, the camera, 2026-12-25): THE MOVING PROOF of the camera recipes. Used by no video.

   One comp, one clip per `clip` name. Every camera here comes from a recipe (src/engine/camera/Recipes.ts) and every
   recipe checks itself (`STAGE5_REPORT`, printed by `npx tsx src/sheets/stage5/qa_stage5.ts`). The place is the test
   hallway (Stage5Hall.tsx). The people are new, each from the cast kit with its own seed, inside
   <LampstandStyle people="2027">; a walker's feet are planted through the shot's own camera (routePlace3) with the 2027 step.

     follow_behind   a young servant hurries down the passage to the last door; the camera goes with him, behind
     follow_lead     an older woman comes up the passage; the camera walks backwards in front of her
     follow_beside   a merchant walks along the passage; the camera travels beside him in the court, columns pass the lens
     pull_out        night: from one lamp in its niche back to the father who waits beside it and the empty passage
     holy_speaks     Christ speaks: a held, level frame from a little below with a very slow push (the allowed camera)
     door_enter      the camera goes through the last door into the lamp-lit room where a mother and a child look up
     way_*           the SAME six seconds (the servant reaches the door) filmed four ways: behind, lead, hold, beside

   Checks: GL=angle node tools/probe_scene.mjs Stage5FollowBehind --every 1 ; npx tsx tools/qa_walk.ts out/qa/Stage5FollowBehind_probe.json */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Cam3, V3, Char3} from '../../engine/Stylized3DEnvironment';
import {LAMP_STEP_2027, LampRig, LampstandStyle, lampLook} from '../../engine/Lampstand';
import type {Look} from '../../characters/Person';
import {castPerson, castRig2027, type CastSpec} from '../../characters/Casting';
import {CHRIST} from '../../characters/cast';
import {PROPORTIONS, figureFit} from '../../characters/Proportions';
import {locoRig, planRoute, routeAt, type Route} from '../../engine/motion/Locomotion';
import {lineAt, routePlace3} from '../../engine/motion/WalkPlace3';
import {HeroSetShot} from '../../engine/sets/HeroSet';
import {Lit} from '../../engine/light/LightKit';
import {at3, charKey3, lightPlan3} from '../../engine/light/LightPlan3';
import {enterByDoor, followWalker, lockOff, pullOut, pushIn, type CheckOpts, type Recipe, type Subject} from '../../engine/camera/Recipes';
import {frameExact} from '../../engine/camera/CameraStd';
import {HALL, NEAR_FAR, STAGE5_COLUMNS, STAGE5_HALL, STAGE5_SUN, STAGE5_WALLS, colZ} from './Stage5Hall';

export type Stage5Clip = 'follow_behind' | 'follow_lead' | 'follow_beside' | 'pull_out' | 'holy_speaks' | 'door_enter' | 'way_behind' | 'way_lead' | 'way_hold' | 'way_beside';
export const STAGE5_FPS = 30;

/* ------------------------------------------------------------------------------------------------ the people */
type Body = ReturnType<typeof castRig2027>;
const cast = (spec: Omit<CastSpec, 'era' | 'people'>, over: Partial<Look> = {}): Body => {
  const r = castRig2027(castPerson({era: 'herodianJudea', people: 'israelite', ...spec}));
  return {...r, look: {...r.look, feet: '#6A4A2E', ...over, face: {...r.look.face, ...(over.face ?? {})}}};
};
const PLAIN = {stripes: undefined, himation: undefined, tassels: undefined, gammadia: undefined} as const;
/** a young servant sent with a message: a short tunic, bare legs, a belt (his steps can be seen) */
const SERVANT = cast({sex: 'm', age: 22, role: 'servant', seed: 7501}, {...PLAIN, short: true, hairStyle: 'short', head: 'none', belt: '#4A2E1A', robe: '#B58A4E', robeShade: '#8E6A36', sleeveColor: '#B58A4E'});
/** an older woman of the house: a long robe, her head covered by her mantle */
const MATRON = cast({sex: 'f', age: 57, seed: 7502}, {robe: '#5C6E58', robeShade: '#445341', sleeveColor: '#5C6E58', head: 'mantle', headColor: '#C2A06C', headShade: '#9C7E4E'});
/** a merchant: a long pale tunic and a dark mantle over the shoulder */
const MERCHANT = cast({sex: 'm', age: 46, role: 'merchant', seed: 7503}, {short: undefined, sleeves: 'normal', stripes: undefined, robe: '#D2BE90', robeShade: '#AE9A6A', sleeveColor: '#D2BE90', himation: '#5A3F52'});
/** the father who waits at night: old, grey, a long brown robe */
const FATHER = cast({sex: 'm', age: 68, seed: 7504}, {...PLAIN, short: undefined, sleeves: 'normal', robe: '#7A5E44', robeShade: '#5C4530', sleeveColor: '#7A5E44'});
/** a mother and her boy of eight in the lamp-lit room */
const MOTHER = cast({sex: 'f', age: 31, seed: 7505}, {robe: '#8A4A3C', robeShade: '#6A362B', sleeveColor: '#8A4A3C', head: 'mantle', headColor: '#D9C9A2', headShade: '#B3A27A'});
const BOY = cast({sex: 'm', age: 8, seed: 7506}, {...PLAIN, short: true, hairStyle: 'short', head: 'none', robe: '#4F7A78', robeShade: '#3A5C5B', sleeveColor: '#4F7A78', beard: 'none'});
/** JESUS as in the newest video (src/baptism/BaptismCast.tsx): dark red tunic, blue cloak, no halo */
const JESUS: Look = lampLook({...CHRIST, feet: '#6A4A2E'} as Look);
/** hands that hang at rest: thumbs toward the body (stage 2 values); from behind each hand is drawn as the body's other hand */
const HANG = {hands: {l: [-104, -232] as [number, number], r: [103, -228] as [number, number]}, trueHand: {l: {kind: 'relaxed' as const, roll: 30}, r: {kind: 'relaxed' as const, roll: 30}}};

/* ------------------------------------------------------------------------------------------------ a planned walk on the floor */
type Walk = {route: Route; at: (x: number) => V3; feet: (t: number) => V3; arrive: number; body: Body; seed: number};
/** a walk of `len` metres that ENDS at `to` at second `arrive` (so it is already under way when the clip starts) */
const walkTo = (body: Body, to: V3, dir: V3, len: number, arrive: number, seed: number, style: 'normal' | 'brisk' | 'stroll' | 'elder' = 'normal'): Walk => {
  const kid = body.age !== undefined && body.age < 16, fit = figureFit({heightK: body.heightK, age: body.age}, kid ? undefined : PROPORTIONS.grown), legU = 236 * fit;
  const L = Math.hypot(dir[0], dir[2]) || 1, d: V3 = [dir[0] / L, 0, dir[2] / L], from: V3 = [to[0] - d[0] * len, 0, to[2] - d[2] * len];
  const plan = (t0: number) => planRoute({t0, x0: 0, legs: [{to: len * 400, style, maxStep: LAMP_STEP_2027 * Math.min(1, fit)}], legU, seed});
  const route = plan(arrive - plan(0).tEnd), at = lineAt(from, to);
  return {route, at, feet: (t) => at(routeAt(route, t).x), arrive: route.tEnd, body, seed};
};
/** a grown 2027 figure stands 1.92 m to the top of the hair and has its eyes at 1.5 m, times its own heightK (measured on the first stills) */
const tall = (b: {heightK?: number}) => ({h: 1.92 * (b.heightK ?? 1), eye: 1.5 * (b.heightK ?? 1)});
const subjectOf = (w: Walk, name: string, holy = false): Subject => ({feet: w.feet, name, holy, ...tall(w.body)});

/* ------------------------------------------------------------------------------------------------ the clips */
type Person3 = {id: string; pos: (t: number) => V3; draw: (t: number, cam: Cam3) => React.ReactNode};
type Clip = {dur: number; angle: 'along' | 'court' | 'room'; hour: 'golden' | 'night'; recipe: Recipe; check: CheckOpts; people: Person3[]; title: string; lamp?: V3; shade?: boolean; /** per-shot settings the hall reads */ opts?: Record<string, string | number>};

const SUN = STAGE5_SUN;
type View = 'back' | 'front' | 'side';
/** a walker drawn through the shot's own camera. From the front or from behind each foot is projected from its own floor
    point (`routePlace3`). From the SIDE the walk lies in the picture's own plane (the camera looks square across his way), so
    the stage 2 side walk is exact: the figure is placed and sized by the camera, and a planted foot stays on its floor point. */
const walker = (id: string, w: Walk, view: View, light: (cam: Cam3, pos: V3, body: React.ReactNode) => React.ReactNode, extra: Record<string, unknown> = {}): Person3 => ({
  id, pos: w.feet, draw: (t, cam) => {
    if (view === 'side') {
      const f = routeAt(w.route, t, {sideYaw: 78}), P = routePlace3(cam, w.at)(f.x), lr = locoRig(f, {scale: P.scale, groundY: P.y, originX: P.x - f.x * P.scale});
      // seen from the court the columns are drawn IN FRONT of the people and throw no shadow into the picture behind them: a walker who
      // got darker there had no visible cause (a fresh viewer: "it looks like a colour jump"). So from the side: the plain sun.
      return (light === shadeLight ? sunLight : light)(cam, w.feet(t), <LampRig {...w.body} {...lr} t={t} seed={w.seed} pose="idle" autoPose={false} darts={false} weight={false} shadow={false} acting={[[-1, 'neutral']] as never} {...extra} />);
    }
    const f = routeAt(w.route, t), lr = locoRig(f, {place: routePlace3(cam, w.at)});
    return light(cam, w.feet(t), <LampRig {...w.body} {...lr} {...(view === 'back' ? {turn: 0, back: true} : {})} t={t} seed={w.seed} pose="idle" autoPose={false} weight={false} shadow={false}
      {...extra} />);   // no other hand pose when he stops: the walk's own resting hands stay (a switch here was a one-frame jump of 13 to 17 px, measured on the probe)
  }});
/** someone who stands */
const stander = (id: string, body: Body | {look: Look}, pos: V3, seed: number, rig: (t: number) => Record<string, unknown>, light: (cam: Cam3, pos: V3, body: React.ReactNode, t: number) => React.ReactNode): Person3 => ({
  id, pos: () => pos, draw: (t, cam) => {
    const c = routePlace3(cam, () => pos)(0);
    return light(cam, pos, <LampRig {...body} x={c.x} y={c.y} scale={c.scale} t={t} seed={seed} pose="idle" autoPose={false} weight={false} shadow={false} {...rig(t)} />, t);
  }});
/** the low sun that comes in between the columns: one light plan for the shot, each figure lit from the side the sun is on */
/** How deep this spot of the passage stands in the shadow of a column, 0 to 1. The sun is low and each column throws an upright
    slab of shade across the walk; a person is about half a metre wide, so the shade comes on and goes off over a step. */
export const columnShade = (pos: V3): number => {
  const k = Math.hypot(SUN[0], SUN[2]) || 1, dx = SUN[0] / k, dz = SUN[2] / k;
  let best = 1e9;
  for (let i = 0; i < HALL.colN; i++) { const cz = colZ(i), ax = pos[0] - HALL.colX, az = pos[2] - cz; if (ax * dx + az * dz < 0) best = Math.min(best, Math.abs(ax * dz - az * dx)); }
  const u = Math.max(0, Math.min(1, (0.42 - best) / 0.3)); return u * u * (3 - 2 * u);
};
/** brightness only (the hue of skin and cloth stays): a fifth darker in the middle of a column's shadow */
const sunLight = (cam: Cam3, pos: V3, body: React.ReactNode) => <Lit plan={lightPlan3({cam, key: SUN, kind: 'sun'})} at={at3(cam, pos)} shadow={false} dim={0.35}>{body}</Lit>;
const shadeLight = (cam: Cam3, pos: V3, body: React.ReactNode) => { const sh = columnShade(pos), lit = sunLight(cam, pos, body);
  return sh > 0.01 ? <g style={{filter: `brightness(${(1 - 0.2 * sh).toFixed(3)})`}}>{lit}</g> : lit; };
/** Christ in the walk: the same low sun, but the turn from light to shade on Him is soft (`edge`, an option of the light kit). It also comes a little more from the front than the set's own sun. With the hard
    stepped edge His raised hand went half dark and read as a dirty glove (the reviewer, 2026-12-25). */
const softSun = (cam: Cam3, pos: V3, body: React.ReactNode) => <Lit plan={lightPlan3({cam, key: [0.42, 0.42, 0.62], kind: 'sun'})} at={at3(cam, pos)} shadow={false} dim={0.35} edge={3}>{body}</Lit>;
/** inside the room at the end, out of the sun */
const roomLight = (cam: Cam3, pos: V3, body: React.ReactNode) => <Lit plan={lightPlan3({cam, key: SUN, kind: 'sun'})} at={at3(cam, pos)} shadow={false} shade dim={0.5}>{body}</Lit>;
const lampLight = (lamp: V3, n = 1) => (cam: Cam3, pos: V3, body: React.ReactNode, t = 0) => <Lit plan={lightPlan3({cam, lamp: {kind: 'lamp', at: lamp, n}, t})} at={at3(cam, pos)} shadow={false} dim={0.55}>{body}</Lit>;

const WAY_X = 0.05;                                                    // the line the walkers keep: the middle of the clear floor
const DOOR_STOP: V3 = [WAY_X, 0, HALL.zB + 1.5];                          // where the servant stops: a step and a half before the last door
/** seen from BEHIND he keeps to the wall side of the passage, so the lit arch of the last door stands beside him. In the middle of the
    floor it stood round his head like a halo for the last three seconds (the reviewer, 2026-12-25). */
const SIDE_STOP: V3 = [-0.62, 0, HALL.zB + 2.2];
const DOWN: V3 = [0, 0, -1], UP: V3 = [0, 0, 1];
const along: CheckOpts = {walls: STAGE5_WALLS, blocks: STAGE5_COLUMNS, ...NEAR_FAR};
const FRONT_COLUMNS = STAGE5_COLUMNS.map((b) => ({...b, front: true}));   // from the court they are drawn in front of the people
const fromCourt: CheckOpts = {walls: STAGE5_WALLS, blocks: FRONT_COLUMNS, near: [HALL.colX, 1.4, colZ(5)], far: [HALL.x0, HALL.lampY, HALL.niches[2]]};

function build(): Record<Stage5Clip, Clip> {
  /* 1. follow from behind */
  const w1 = walkTo(SERVANT, SIDE_STOP, DOWN, 12, 6.0, 7501, 'brisk'), s1 = subjectOf(w1, 'the servant');
  const r1 = followWalker({mode: 'behind', walker: s1, dir: DOWN, t0: 0, t1: 8, word: w1.arrive, H: 4.7, eyeY: 800, screenX: 305, elev: 7, fov: 54, id: 'follow_behind',
    why: 'We go with him down the passage and do not know what waits behind the last door: the camera stops when he stops.'});
  /* 2. the camera leads */
  const w2 = walkTo(MATRON, [WAY_X, 0, -9.0], UP, 10, 5.6, 7502, 'normal'), s2 = subjectOf(w2, 'the woman');
  const r2 = followWalker({mode: 'lead', walker: s2, dir: UP, t0: 0, t1: 7.2, word: w2.arrive, H: 3.9, eyeY: 700, fov: 46, id: 'follow_lead',
    why: 'Her face matters more than the place: the camera walks backwards in front of her and the door she left grows small behind her.'});
  /* 3. beside, from the court */
  const w3 = walkTo(MERCHANT, [WAY_X, 0, -13.2], DOWN, 10, 5.8, 7503, 'normal'), s3 = subjectOf(w3, 'the merchant');
  const r3 = followWalker({mode: 'beside', walker: s3, dir: DOWN, side: 1, t0: 0, t1: 7.2, word: w3.arrive, H: 4.2, eyeY: 720, fov: 46, id: 'follow_beside',
    why: 'He walks the length of the house: the camera travels beside him, the columns pass the lens and the doors pass behind him.'});
  /* 4. pull out, at night */
  const zN = HALL.niches[2], NICHE: V3 = [HALL.x0 + 0.1, HALL.lampY - 0.08, zN - 0.03], FATHER_AT: V3 = [-0.3, 0, zN - 1.25], sF: Subject = {feet: () => FATHER_AT, name: 'the father', holy: false, ...tall(FATHER)};
  const r4 = pullOut({t0: 0.6, t1: 7, detail: NICHE, detailH: 0.62, detailY: 800, whole: [-0.45, 1.2, zN - 0.6], wholeH: 4.6, wholeY: 820, yaw: 74, yaw1: 4, elev0: 3, elev1: 1, fov0: 34, fov1: 40, hold: 1.5, subject: sF, carry: 'foot', id: 'pull_out',
    why: 'One small flame: then the old man who keeps it burning, awake in the dark passage, waiting for someone to come home.'});
  /* 5. a holy figure speaks */
  const JESUS_AT: V3 = [0.5, 0, -9.2], sJ: Subject = {feet: () => JESUS_AT, name: 'Christ', holy: true, h: 1.95, eye: 1.53};
  const r5 = pushIn({t0: 0, t1: 6, subject: sJ, H0: 3.45, H1: 3.2, word: 4.6, seconds: 2.6, yaw: 0, elev: 0, fov: 31, eyeY: 530, id: 'holy_speaks',
    why: 'He speaks: nothing moves but His words. The camera is level, a little below His eyes, and comes a hand nearer by the key word.'});
  /* 6. enter by the door */
  const MOTHER_AT: V3 = [0.2, 0, HALL.room[0] + 1.35], BOY_AT: V3 = [-0.32, 0, HALL.room[0] + 1.62], LAMP: V3 = [-0.95, 1.25, HALL.room[0] + 0.7];
  const sM: Subject = {feet: () => [-0.02, 0, MOTHER_AT[2]], name: 'the mother and her boy', holy: false, ...tall(MOTHER), halfW: 0.55};
  const r6 = enterByDoor({t0: 0.3, t1: 5.6, door: [0, 1.38, HALL.zB - 0.25], doorW: HALL.endDoorW, subject: sM, back: 3.2, past: 0.9, fov: 50, eyeY: 700, id: 'door_enter',
    why: 'We are let in: the dark doorway frames the lamp-lit room, and the two who live there look up as we come through.'});
  /* 7. the same six seconds, four ways */
  const w7 = walkTo(SERVANT, DOOR_STOP, DOWN, 10, 4.6, 7501, 'brisk'), s7 = subjectOf(w7, 'the servant');
  const w7b = walkTo(SERVANT, SIDE_STOP, DOWN, 10, 4.6, 7501, 'brisk'), s7b = subjectOf(w7b, 'the servant');   // from behind: the same walk on the wall side, clear of the lit arch
  const WHY7 = 'A servant brings a message to the last door of the house: ';
  const a7 = followWalker({mode: 'behind', walker: s7b, dir: DOWN, t0: 0, t1: 6, word: w7b.arrive, H: 4.7, eyeY: 800, screenX: 305, elev: 7, fov: 54, id: 'way_behind', why: WHY7 + 'we go with him and do not know what waits.'});
  const b7 = followWalker({mode: 'lead', walker: s7, dir: DOWN, t0: 0, t1: 6, word: w7.arrive, H: 3.9, eyeY: 700, fov: 46, id: 'way_lead', why: WHY7 + 'his face tells us how much the message weighs.'});
  const c7 = lockOff({t0: 0, t1: 6, cam: frameExact(0, [WAY_X, 1.5, DOOR_STOP[2]], 4.1, 700, 180, -1, 46), subject: s7, id: 'way_hold',
    why: WHY7 + 'the room is waiting and does not move: we see who comes as the room sees him, framed by its door.'});
  const d7 = followWalker({mode: 'beside', walker: s7, dir: DOWN, side: 1, t0: 0, t1: 6, word: w7.arrive, H: 4.2, eyeY: 720, fov: 46, id: 'way_beside', why: WHY7 + 'the length of the house passes behind him.'});

  const ease = (x: number) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };
  const jesus = stander('jesus', {look: JESUS}, JESUS_AT, 7507, (t) => { const lift = ease((t - 0.9) / 1.3) * (1 - ease((t - 4.7) / 1.1)); return {holy: true, talking: t > 1.2 && t < 4.5, acting: [[-1, 'peaceful']] as never, lookX: 0, turn: 0,
    hands: {l: [-92 - 72 * lift, -226 - 70 * lift] as [number, number], r: [92, -226] as [number, number]}, handShape: {l: lift > 0.4 ? 'palmUp' : 'relaxed', r: 'relaxed'}}; }, softSun);
  const way = (r: Recipe, view: View, angle: 'along' | 'court', title: string, check: CheckOpts, w = w7, opts?: Clip['opts']): Clip => ({dur: 6, angle, hour: 'golden', recipe: r, check: {walls: STAGE5_WALLS, blocks: STAGE5_COLUMNS, ...check}, title, opts, people: [walker('servant', w, view, shadeLight)]});
  const back7: CheckOpts = {near: [HALL.x0, HALL.lampY, HALL.niches[3]], far: [0, 1.4, HALL.zA]};                       // looking back up the passage
  return {
    follow_behind: {dur: 7.5, angle: 'along', hour: 'golden', recipe: r1, check: along, title: 'FOLLOW, FROM BEHIND', opts: {clearFar: 1}, people: [walker('servant', w1, 'back', shadeLight)]},
    follow_lead: {dur: 7, angle: 'along', hour: 'golden', recipe: r2, check: {...along, near: [HALL.x0, HALL.lampY, HALL.niches[3]], far: [0, 1.4, HALL.zB]}, title: 'FOLLOW, LEADING', people: [walker('matron', w2, 'front', shadeLight)]},
    follow_beside: {dur: 7, angle: 'court', hour: 'golden', recipe: r3, check: fromCourt, title: 'FOLLOW, BESIDE', people: [walker('merchant', w3, 'side', shadeLight)]},
    pull_out: {dur: 7, angle: 'along', hour: 'night', recipe: r4, check: {walls: STAGE5_WALLS, blocks: STAGE5_COLUMNS, near: NICHE, far: [0, 1.4, HALL.zB]}, title: 'PULL OUT', lamp: NICHE,
      people: [stander('father', FATHER, FATHER_AT, 7504, () => ({turn: -0.5, lookX: -0.7, ...HANG}), lampLight([NICHE[0] + 0.25, NICHE[1], NICHE[2]], 2))]},
    holy_speaks: {dur: 6, angle: 'along', hour: 'golden', recipe: r5, check: {walls: STAGE5_WALLS, blocks: STAGE5_COLUMNS}, title: 'A HOLY FIGURE SPEAKS', people: [jesus], opts: {clearFar: 1}},
    door_enter: {dur: 6.5, angle: 'room', hour: 'golden', recipe: r6, check: {walls: STAGE5_WALLS, near: [HALL.endDoorW / 2, 1.4, HALL.zB - 0.25], far: [0, 1.4, HALL.room[0]]}, title: 'ENTER BY THE DOOR', lamp: LAMP,
      people: [stander('mother', MOTHER, MOTHER_AT, 7505, (t) => ({turn: -0.35 * (1 - Math.min(1, Math.max(0, (t - 2.2) / 0.9))), lookX: -0.5 * (1 - Math.min(1, Math.max(0, (t - 2.0) / 0.7))), ...HANG}), lampLight(LAMP, 2)),
        stander('boy', BOY, BOY_AT, 7506, (t) => ({turn: 0.3 * (1 - Math.min(1, Math.max(0, (t - 2.7) / 0.8))), lookX: 0.4 * (1 - Math.min(1, Math.max(0, (t - 2.5) / 0.6))), ...HANG}), lampLight(LAMP, 2))]},
    way_behind: way(a7, 'back', 'along', 'A  FOLLOW BEHIND', NEAR_FAR, w7b, {clearFar: 1}), way_lead: way(b7, 'front', 'along', 'B  FOLLOW, LEADING', back7), way_hold: way(c7, 'front', 'along', 'C  HELD, FROM INSIDE', back7),
    way_beside: way(d7, 'side', 'court', 'D  FOLLOW BESIDE', {blocks: FRONT_COLUMNS, near: [HALL.colX, 1.4, colZ(8)], far: [HALL.x0, HALL.lampY, HALL.niches[3]]}),
  };
}
export const STAGE5_CLIPS = build();
/** stage 7 (turned views, 2026-12-26) films two of these walks again with turned people: the parts it needs, as they are here.
    Nothing above reads this. */
export const STAGE5_PARTS = {SERVANT, MERCHANT, SIDE_STOP, DOWN, WAY_X, walkTo, subjectOf, shadeLight, sunLight, along, fromCourt};
export const stage5Frames = (clip: Stage5Clip) => Math.round(STAGE5_CLIPS[clip].dur * STAGE5_FPS);
/** every clip's recipe, checked by itself (numbers only): `npx tsx src/sheets/stage5/qa_stage5.ts` prints it */
export const stage5Report = () => (Object.keys(STAGE5_CLIPS) as Stage5Clip[]).map((k) => ({clip: k, ...STAGE5_CLIPS[k].recipe.check(STAGE5_CLIPS[k].check), note: STAGE5_CLIPS[k].recipe.note}));

export const CameraStage5: React.FC<{clip: Stage5Clip; label?: boolean}> = ({clip, label = false}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig(), C = STAGE5_CLIPS[clip], t = Math.min(C.dur - 1e-3, frame / fps), cam = C.recipe.camAt(t);
  const chars: Char3[] = C.people.map((p) => ({id: p.id, pos: p.pos(t), keyDir: C.lamp ? charKey3(lightPlan3({cam, lamp: {kind: 'lamp', at: C.lamp}}), p.pos(t), cam) : undefined,
    render: () => <LampstandStyle people="2027">{p.draw(t, cam)}</LampstandStyle>}));
  return (
    <AbsoluteFill style={{background: '#15110D'}}>
      {/* in the sun the people throw a shadow in their own shape (the opt-in of light/ShapedShadow.ts): beside the columns' long
          shadows a person with only a pale oval under the feet looked pasted on (two fresh viewers named it first). NOT from the court:
          there the shadow falls on the wall right behind a side-on walker and read as "a lumpy blob, a hole in the wall or a second figure" */}
      <HeroSetShot def={STAGE5_HALL} angle={C.angle} hour={C.hour} t={t} camera={cam} characters={chars} shapeShadows={!C.lamp && C.angle !== 'court'} opts={C.opts} />
      {label && (
        <div style={{position: 'absolute', left: 92, top: 262, width: 860, fontFamily: 'Montserrat, Arial, sans-serif', color: '#FFFFFF', textShadow: '0 0 6px #1B1611, 0 2px 0 #1B1611, 2px 0 0 #1B1611, -2px 0 0 #1B1611, 0 -2px 0 #1B1611'}}>
          <div style={{fontSize: 44, fontWeight: 800, letterSpacing: 1}}>{C.title}</div>
        </div>
      )}
    </AbsoluteFill>
  );
};
