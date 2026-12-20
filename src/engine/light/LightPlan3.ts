/* LIGHT PLAN FOR THE 3D SETS (Ultra T21): the same plan, made from a set's own key light (or a lamp's place in the
   room) and its camera, so the 2D people standing in a hero set are lit by the light that lights the walls.

     const plan = lightPlan3({cam, key: preset.keyDir, kind: 'sun'});                 // the set's sun or moon
     const plan = lightPlan3({cam, lamp: {kind: 'lamp', at: [0.4, 0.95, -1.2]}});     // a lamp, in the set's metres
     characters={[{id: 'a', pos, keyDir: charKey3(plan, pos, cam), render: (p) =>
        <Lit plan={plan} at={at3(cam, pos)} shadow={false}><LampRig {...p} ... /></Lit>}]}

   The 3D floor draws its own shadows, so <Lit shadow={false}>; `charKey3` tells the floor which way THIS person's
   shadow falls (away from a flame, each in its own direction). Pure maths, no three.js. */
import {LIGHT_TYPES, flameFlick, type LightKind, type LightPlan, type NearLight} from './LightPlan';

export type V3 = [number, number, number];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const DEG = 180 / Math.PI;

export type CamLike = {pos: V3; target: V3};
/** the camera's own right, up and forward directions (the same as three.js lookAt with +Y up) */
export const camBasis3 = (cam: CamLike) => { const f = norm(sub(cam.target, cam.pos)), r = norm(cross(f, [0, 1, 0])), u = cross(r, f); return {r, u, f}; };
/** a point of the set, as the plan sees it: metres to the right of the camera, above it, and away from it */
export const toCam3 = (cam: CamLike, p: V3): V3 => { const b = camBasis3(cam), d = sub(p, cam.pos); return [dot(d, b.r), dot(d, b.u), dot(d, b.f)]; };
/** a floor spot of the set as a figure place for `figureLight` / <Lit> */
export const at3 = (cam: CamLike, pos: V3, h = 1.75) => { const c = toCam3(cam, pos); return {X: c[0], Y: c[1], Z: c[2], h}; };

export function lightPlan3(o: {cam: CamLike; /** world direction TO the far light (a preset's keyDir) */ key?: V3; kind?: LightKind;
  /** or a lamp, torch, fire or window at a place in the set (metres) */ lamp?: Omit<NearLight, 'at'> & {at: V3}; floor?: string; behind?: string; t?: number; seed?: number}): LightPlan {
  const view = {f: 1883, horizon: 900, cx: 540, camH: 1.6, heading: 0, W: 1080, H: 1920}, b = camBasis3(o.cam), notes: string[] = [];
  if (o.lamp) {
    const type = LIGHT_TYPES[o.lamp.kind], n = Math.max(1, o.lamp.n ?? 1), cd = (o.lamp.cd ?? type.cd ?? 1) * n, full = (type.full ?? 1) * Math.sqrt(cd / (type.cd ?? cd));
    notes.push(`${type.name}${n > 1 ? ` x ${n}` : ''}: ${type.note}`);
    return {kind: o.lamp.kind, type, view, far: null, near: {...o.lamp, at: toCam3(o.cam, o.lamp.at), cd, full}, flick: type.flicker ? flameFlick(o.t ?? 0, type.flicker * 0.5, o.seed ?? 1) : 1,
      floor: o.floor, behind: o.behind, grade: o.lamp.kind === 'window' ? 'noon' : 'lamp', notes};
  }
  const k = norm(o.key ?? [-0.55, 0.6, 0.45]), height = Math.asin(Math.max(-1, Math.min(1, k[1]))) * DEG, kind = o.kind ?? (height < 12 ? 'lowSun' : 'sun'), type = LIGHT_TYPES[kind];
  const dir: V3 = [dot(k, b.r), dot(k, b.u), dot(k, b.f)], rel = Math.atan2(dir[0], dir[2]) * DEG;
  notes.push(`${type.name}: ${type.note}`);
  return {kind, type, view, far: {dir, height, rel}, near: null, flick: 1, floor: o.floor, behind: o.behind, grade: kind === 'moon' ? 'night' : kind === 'dusk' ? 'dusk' : kind === 'lowSun' ? 'golden' : 'noon', notes};
}

/** A room with several flames: one plan per flame, each knowing the others (they add brightness and soften the shadow).
    Give the list to `pickPlan(plans, at)` for each person: the flame that lights them most gives the light side. */
export const lampPlans3 = (o: {cam: CamLike; lamps: (Omit<NearLight, 'at'> & {at: V3})[]; floor?: string; behind?: string; t?: number}): LightPlan[] =>
  o.lamps.map((l, i) => ({...lightPlan3({cam: o.cam, lamp: l, floor: o.floor, behind: o.behind, t: o.t, seed: i + 1}),
    others: o.lamps.filter((_, j) => j !== i).map((q) => ({at: toCam3(o.cam, q.at), cd: (q.cd ?? LIGHT_TYPES[q.kind].cd ?? 1) * Math.max(1, q.n ?? 1)}))}));

/** The direction TO the light for one person on the set's floor (world), for `Char3.keyDir`: the set's key for a far
    light; for a flame, from the person's chest to the flame (never flatter than about 20 degrees, so the floor shadow
    stays a shadow and not a line to the wall). */
export function charKey3(plan: LightPlan, pos: V3, cam: CamLike, key?: V3): V3 {
  if (!plan.near) return key ?? [-0.55, 0.6, 0.45];
  const b = camBasis3(cam), a = plan.near.at, w: V3 = [cam.pos[0] + a[0] * b.r[0] + a[1] * b.u[0] + a[2] * b.f[0], cam.pos[1] + a[0] * b.r[1] + a[1] * b.u[1] + a[2] * b.f[1], cam.pos[2] + a[0] * b.r[2] + a[1] * b.u[2] + a[2] * b.f[2]];
  const d = norm(sub(w, [pos[0], pos[1] + 1.2, pos[2]])), flat = Math.hypot(d[0], d[2]) || 1e-6, up = Math.max(d[1], flat * 0.36);
  return norm([d[0], up, d[2]]);
}
