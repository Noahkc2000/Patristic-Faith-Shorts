/* SHAPED SHADOWS: the maths (top-tier worlds, second pass, 2026-12-24). OPT-IN, DEFAULT OFF.
   A person in a 3D set can throw a shadow in the shape of a person. An invisible simple body (a turned body and a head:
   <ShapeCaster> in ./ShapeCaster.tsx) stands at the person's feet, and the set's own key light and shadow map do the rest:
   across the floor, up a wall, over steps. It joins the shade of a wall instead of drawing a dark oval inside it.

     <Stylized3DEnvironment shapeShadows ... />     <HeroSetShot shapeShadows ... />     <WorldSwitches shapeShadows>...</WorldSwitches>
     characters={[{id, pos, shadowPose: 'kneel', render}]}      // default 'stand'; also 'sit', 'lie' (+ shadowHead), 'ellipse'

   WHO GETS ONE: everyone lit by the set's key light (sun, moon, a window). A person whose own `keyDir` points somewhere else
   (a lamp or a fire beside them) keeps the old soft oval, which runs away from THEIR flame: one far light cannot do that.
   So does a person who stands outside the light's shadow map (14 m round the origin unless the set says more), and
   everybody in a set whose light has `shadows` off: nobody ever loses a shadow because the switch is on.
   An animal, a boat or a cart says `shadowPose: 'ellipse'` (or `noShadow`), or it would throw the shadow of a person.

   Here: the outlines, how tall the figure is DRAWN, and `checkShapedShadow` (is the shadow inside the shadow map, and in the
   picture?). Pure maths: no three.js, no clock. Metres, y up, floor y = 0. */
import type {V3, CamLike} from './LightPlan3';
import {toCam3} from './LightPlan3';

/** 'ellipse' = keep the old soft floor oval for this one (an animal, a boat: not the shape of a person) */
export type ShadowPose = 'stand' | 'kneel' | 'sit' | 'lie' | 'ellipse';
export type ShapedPose = Exclude<ShadowPose, 'ellipse'>;

/** The storybook figure is drawn taller than its nominal height: its hair ends about 1.90 m up when `height` is 1.75.
    The engine sizes a figure by px(height) x height / 1.75, so a small `height` counts twice. */
export const DRAWN_K = 1.085;
export const drawnHeight = (height = 1.75) => ((height * height) / 1.75) * DRAWN_K;

type P2 = [number, number];
/** HALF outlines of the body, [half-width, height], from just under the floor up to the neck, in DRAWN heights (the whole
    figure = 1). The body is turned round its middle line, so a light from any side finds a body there. The outline starts
    1 % under the floor, so no line of light shows between the feet and the shadow. */
const STAND: P2[] = [[0.17, -0.01], [0.172, 0.12], [0.166, 0.25], [0.185, 0.34], [0.186, 0.42], [0.172, 0.5], [0.14, 0.565], [0.095, 0.59]];
const HEAD0 = {cy: 0.77, rx: 0.185, ry: 0.23};
/** How far the body comes down, in drawn heights. The rig lowers the hips 104 units to kneel and 84 to sit
    (KNEEL_DROP and SIT_DROP in src/engine/MotionLibrary.ts) and the drawn figure is 760 units tall: this short-legged
    figure loses only about an eighth of its height when it kneels. */
export const KNEEL_DOWN = 104 / 760, SIT_DOWN = 84 / 760;
/** the standing body lowered by `d`, cut at the floor, with a wider foot `base` (the robe pooling, or the seat) */
const lowered = (d: number, base: number): P2[] => [[base, -0.01], [base * 0.97, 0.07], ...STAND.filter(([, y]) => y - d > 0.1).map(([x, y]) => [x, y - d] as P2)];
const closed = (side: P2[]): P2[] => [[0, -0.01], ...side, [0, side[side.length - 1][1] + 0.03]];
export const SHADOW_BODY: Record<'stand' | 'kneel' | 'sit', P2[]> = {stand: closed(STAND), kneel: closed(lowered(KNEEL_DOWN, 0.205)), sit: closed(lowered(SIT_DOWN, 0.2))};
/** the head: an oval, its middle `cy` above the floor, half as wide as `rx` and half as tall as `ry` (drawn heights) */
export const SHADOW_HEAD: Record<'stand' | 'kneel' | 'sit', {cy: number; rx: number; ry: number}> = {
  stand: HEAD0, kneel: {...HEAD0, cy: HEAD0.cy - KNEEL_DOWN}, sit: {...HEAD0, cy: HEAD0.cy - SIT_DOWN},
};
/** The drawn figure is flat and faces the camera, so the body is thinner front to back than side to side (a light from
    the side throws a narrower body). The head stays nearly round. */
export const BODY_DEPTH = 0.62, HEAD_DEPTH = 0.92;
/** how high the shape reaches, in drawn heights (a lying figure is as high as its head is deep) */
export const outlineTop = (pose: ShapedPose = 'stand') => (pose === 'lie' ? 2 * SHADOW_HEAD.stand.rx * HEAD_DEPTH : SHADOW_HEAD[pose].cy + SHADOW_HEAD[pose].ry);
/** the whole outline as one closed line (for a drawing or a check): up the left side, round the head, down the right */
export function shadowOutline(pose: 'stand' | 'kneel' | 'sit' = 'stand'): P2[] {
  const side = SHADOW_BODY[pose].slice(1, -1), h = SHADOW_HEAD[pose], neck = side[side.length - 1][1];
  const a = Math.asin(Math.max(-1, Math.min(1, (neck - h.cy) / h.ry))), pts: P2[] = side.map(([x, y]) => [-x, y] as P2), n = 22;
  for (let i = 0; i <= n; i++) { const q = Math.PI - a - ((Math.PI - 2 * a) * i) / n; pts.push([h.rx * Math.cos(q), h.cy + h.ry * Math.sin(q)]); }
  return [...pts, ...[...side].reverse()];
}

const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

/** Does this person's own light direction agree with the set's key light? (then the key light can throw their shadow) */
export const sameLight = (a: V3 | undefined, key: V3) => !a || dot(norm(a), norm(key)) > 0.9995;

/** Is this person inside the key light's shadow map (feet and head, half a metre from its edge)? Outside it the light
    draws no shadow at all, so the person keeps the old soft oval. `reach` = the numbers given to LightRig3D. */
export function shadowInMap(pos: V3, key: V3, reach: {extent?: number; dist?: number; shadowFar?: number} = {}, height = 1.75): boolean {
  const {extent = 14, dist = 25, shadowFar = 60} = reach, k = norm(key), f: V3 = [-k[0], -k[1], -k[2]], r = norm(cross(f, [0, 1, 0])), u = cross(r, f);
  return [pos, [pos[0], pos[1] + drawnHeight(height), pos[2]] as V3].every((p) => { const d = dist - dot(p, k); return Math.abs(dot(p, r)) <= extent - 0.5 && Math.abs(dot(p, u)) <= extent - 0.5 && d >= 1 && d <= shadowFar; });
}

/** Where the top of a LYING figure's head is drawn, as a floor spot [x, z] (for `shadowHead`). The rig lays a person down by
    turning the drawn figure in the picture, so the body runs along the picture's width from the feet, and its length on
    the floor is what the picture shows: under a high camera that is up to 13 % shorter than a true body. `side` = which
    way the head points in the picture (the rig's `lieDown`: to the viewer's left). */
export function lieHead(cam: CamLike, feet: V3, o: {height?: number; drawn?: number; side?: 'left' | 'right'} = {}): [number, number] {
  const h = o.height ?? 1.75, H = o.drawn ?? drawnHeight(h), s = o.side === 'right' ? 1 : -1;
  const f = norm([cam.target[0] - cam.pos[0], cam.target[1] - cam.pos[1], cam.target[2] - cam.pos[2]]), r = norm(cross(f, [0, 1, 0])), u = cross(r, f);
  const a = toCam3(cam, feet), b = toCam3(cam, [feet[0], feet[1] + h, feet[2]]);
  const flat = (): [number, number] => [feet[0] + s * r[0] * H, feet[2] + s * r[2] * H];
  if (a[2] < 0.1 || b[2] < 0.1) return flat();
  // the drawn length, in the picture's own units (the stage sizes a person from feet to head through this camera)
  const L = (b[1] / b[2] - a[1] / a[2]) * (H / h), sx = a[0] / a[2] + s * L, sy = a[1] / a[2];
  const d: V3 = [f[0] + sx * r[0] + sy * u[0], f[1] + sx * r[1] + sy * u[1], f[2] + sx * r[2] + sy * u[2]], t = d[1] < -1e-6 ? (feet[1] - cam.pos[1]) / d[1] : -1;
  // a camera at or under the floor sees no floor there: a true body length along the picture's width
  if (!(t > 0) || !(L > 0)) return flat();
  const spot: [number, number] = [cam.pos[0] + t * d[0], cam.pos[2] + t * d[2]], len = Math.hypot(spot[0] - feet[0], spot[1] - feet[2]);
  return len > H * 1.6 || len < H * 0.4 ? flat() : spot;
}

/** How fine the key light's shadow map is drawn while shaped shadows are on: the map the set always had (2048 dots a side)
    when it reaches 15 m or less round the middle, so the set's own shadows do not change at all; twice as fine on a bigger
    set, where one dot would be wider than 1.5 cm and a person's shadow would go soft (seen on WorldsUpgradeSheet 14 to 16). */
export const shapedMapSize = (extent = 14) => (extent > 15 ? 4096 : 2048);

export type ShadowCheck = {ok: boolean; /** metres on flat ground */ length: number; /** share of the shadow inside the shadow map / the picture */ inMap: number; inPicture: number; /** one shadow-map dot, stretched along the shadow, cm */ dotCm: number; warns: string[]};
/** Will this person's shaped shadow be drawn whole, and will anyone see it? `key` = the set's key light (direction TO it).
    `wallAt` = metres from the feet to the wall the shadow climbs (the floor part stops there). `reach` = the shadow map of
    LightRig3D (extent 14 m round the origin, light 25 m away, 60 m deep; `shapedMapSize` dots a side). */
export function checkShapedShadow(o: {cam: CamLike & {fov: number}; pos: V3; key?: V3; height?: number; pose?: ShapedPose; wallAt?: number; id?: string;
  reach?: {extent?: number; dist?: number; shadowFar?: number; mapSize?: number}}): ShadowCheck {
  const H = drawnHeight(o.height) * outlineTop(o.pose), {extent = 14, dist = 25, shadowFar = 60} = o.reach ?? {}, mapSize = o.reach?.mapSize ?? shapedMapSize(extent), warns: string[] = [], who = o.id ? `${o.id}: ` : '';
  const k = norm(o.key ?? [-0.55, 0.6, 0.45]), flat = Math.hypot(k[0], k[2]) || 1e-6, dir: P2 = [-k[0] / flat, -k[2] / flat];
  const length = (H * flat) / Math.max(1e-3, k[1]), L = Math.min(length, o.wallAt ?? Infinity, 60);
  // the light's own picture plane (three.js lookAt the origin, y up)
  const f: V3 = [-k[0], -k[1], -k[2]], r = norm(cross(f, [0, 1, 0])), u = cross(r, f), F = 960 / Math.tan((o.cam.fov * Math.PI) / 360);
  let map = 0, pic = 0, n = 0;
  for (let i = 0; i <= 30; i++) for (const w of [-0.3, 0, 0.3]) {
    const s = (L * i) / 30, p: V3 = [o.pos[0] + dir[0] * s - dir[1] * w, o.pos[1], o.pos[2] + dir[1] * s + dir[0] * w]; n++;
    const d = dist - dot(p, k); if (Math.abs(dot(p, r)) <= extent && Math.abs(dot(p, u)) <= extent && d >= 1 && d <= shadowFar) map++;
    const c = toCam3(o.cam, p); if (c[2] > 0.1) { const x = 540 + (F * c[0]) / c[2], y = 960 - (F * c[1]) / c[2]; if (x >= 0 && x <= 1080 && y >= 0 && y <= 1920) pic++; }
  }
  const inMap = map / n, inPicture = pic / n, dotCm = ((2 * extent) / mapSize / Math.max(0.02, k[1])) * 100;
  if (inMap < 0.999) warns.push(`${who}the shadow is ${length.toFixed(1)} m long and ${((1 - inMap) * 100).toFixed(0)} % of it lies outside the shadow map (it reaches ${extent} m round the origin): it will be cut off. Raise \`extent\`, move the set nearer the origin, or raise the sun`);
  if (inPicture < 0.5) warns.push(`${who}only ${(inPicture * 100).toFixed(0)} % of the shadow (${Math.min(length, 60).toFixed(1)} m long) falls inside the picture: nobody will see it. Turn the light, or move the person`);
  if (dotCm > 6) warns.push(`${who}the light is so low that one dot of the shadow map is ${dotCm.toFixed(1)} cm long on the ground: the tip will show steps. Raise the light or make \`extent\` smaller`);
  return {ok: warns.length === 0, length, inMap, inPicture, dotCm, warns};
}
