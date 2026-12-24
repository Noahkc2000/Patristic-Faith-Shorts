/* ROOM SHADE (top-tier worlds, second pass, 2026-12-24, opt-in). A lamp-lit room that goes dark away from its lamps,
   on ANY wall: plain ones and the PAINTED walls of the hero sets (where a real flame draws rings, see LampRoom3.tsx).

   It is not a light. It is a darkness laid over the finished picture of the set. For every part of the frame it asks:
   which point of the room do I see here (the room is taken as a box), how far is that point from each flame, and how
   bright would a PERSON standing there be drawn (LightPlan's half-stops rule)? The set is darkened to that share. So a
   wall and the person in front of it fall off by the same rule and cannot disagree.

     <Stylized3DEnvironment ... lights={<RoomShade cam={cam} flames={[{at: [-1.2, 1.5, -3.9]}]} box={{min: [-3, 0, -3.9], max: [3, 3.2, 3.7]}} />} />
     <HeroSetShot def={heroSet('upperRoom')} angle="along" hour="lamp" roomShade ... />        // the set knows its own lamps, walls and openings

   People are drawn over the set and are not touched: light them with `lampPlans3` + `pickPlan` and give `<Lit dim={0.8}>`
   (with the shade on, the wall behind them is as dim as they are, so they no longer look dirty).
   A lamp that stands out in the room keeps its own flame and bowl bright: nothing within `GLOW_R` of a flame is darkened.
   The darkness is WARM, not grey: a cream wall multiplied by plain black turns olive, so the dark keeps a little more red
   and loses a little more blue (`warmth`, 0 = plain black, default 0.6). People are not touched, so skin keeps its hue.
   How much of the fall is used is `amount` (1 = the people's full rule). Give the people's <Lit dim> the SAME number.
   An opening on the night (`open`: a doorway, a cave mouth) is left as it was painted where the view passes right through
   it; its own sides, top and threshold are part of the room and go dark with the wall.
   HONEST LIMITS: the room is a box, so a pillar or a table takes the shade of the wall behind it; nothing throws a shadow;
   the shade is steady (it does not flicker with the flame, on purpose: a whole room that pulses reads as a fault). */
import React, {useEffect, useMemo} from 'react';
import * as THREE from 'three';
import {LIGHT_TYPES} from './LightPlan';
import {camBasis3, type CamLike, type V3} from './LightPlan3';

export type RoomFlame = {/** the flame, in the set's metres */ at: V3; kind?: 'lamp' | 'candle' | 'torch' | 'fire'; /** how many flames burn together here */ n?: number};
export type RoomBox = {min: V3; max: V3};
/** A hole in a wall (a doorway, a cave mouth): a box as DEEP AS THE WALL IS THICK, standing outside the room's box against one of its faces, from the threshold to the lintel */
export type RoomOpening = RoomBox & {/** how far inside this opening's edge the darkness has faded out, metres (a built doorway about 0.05; default: the shade's `openSoft`) */ soft?: number};
export type RoomShadeSpec = {cam: CamLike & {fov: number}; flames: RoomFlame[]; /** the inside of the room: floor, walls and ceiling (metres). Without it: the floor and one wall facing the camera behind the farthest flame */ box?: RoomBox;
  /** openings in the walls (a doorway on the night, a cave mouth): where the view passes right THROUGH one of these, nothing is darkened, because what is seen there is not lit by the lamp. The opening's own sides, top and threshold belong to the room and are darkened like the wall */ open?: RoomOpening[];
  /** how far inside an opening's edge the darkness has faded out, metres (default 0.2: a rough rock mouth never gets a ruled edge) */ openSoft?: number;
  floorY?: number; /** the darkest the room gets, as a share of its own brightness (default 0.36, the people's own floor) */ floor?: number;
  /** how much of the fall is used, 0 to 1 (default 1) */ amount?: number; /** the colour of the darkness: 0 = plain black, 1 = a deep warm brown, under 0 = toward blue (default 0.6) */ warmth?: number;
  /** width over height of the picture (default 9 / 16) */ aspect?: number};

/** the darkest a lamp-lit wall is drawn (the same floor the light plan gives a person) */
export const ROOM_FLOOR = LIGHT_TYPES.lamp.floor;
/** the flame, its bowl and the air right round it are never darkened: metres round each flame, as the camera sees it */
export const GLOW_R = 0.14;
/** the default colour of the darkness (see `warmth`) */
export const SHADE_WARMTH = 0.6;
/** What each colour channel of the set keeps where the room keeps `level` of its brightness: red a little more, blue a
    little less, so that a dark wall stays warm. At level 1 nothing changes; at warmth 0 all three are `level`. */
export function tintMul(level: number, warmth = SHADE_WARMTH): V3 {
  const L = clamp(level, 0.0001, 1), w = clamp(warmth, -1, 1);
  return [Math.pow(L, 1 - 0.18 * w), Math.pow(L, 1 + 0.02 * w), Math.pow(L, 1 + 0.22 * w)];
}
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
/** How much of a view ray really leaves the room through an opening, 0 to 1. The ray counts only if it goes in through the
    opening's face on the room's side and comes out through the opposite one. A ray that ends on the opening's own side,
    its top or its threshold sees a part of the room: 0, so it takes the wall's shade (a doorway's reveal does not stay
    day-bright at night). Fades out over `soft` metres inside the opening's edges. */
export function throughOpening(o: V3, d: V3, h: RoomOpening, room?: RoomBox, soft = h.soft ?? 0.2) {
  // the face that lies outside the room: the axis along which the opening sticks out of the room's box the most; with no box (or an opening inside it), its thinnest axis, away from the camera
  let ax = 0, side = 1, best = -Infinity;
  if (room) for (let k = 0; k < 3; k++) { const hi = h.max[k] - room.max[k], lo = room.min[k] - h.min[k]; if (hi > best) { best = hi; ax = k; side = 1; } if (lo > best) { best = lo; ax = k; side = -1; } }
  if (!room || best <= 1e-6) { const ext = [0, 1, 2].map((k) => h.max[k] - h.min[k]); ax = ext.indexOf(Math.min(...ext)); side = d[ax] >= 0 ? 1 : -1; }
  if (d[ax] * side <= 1e-9) return 0;
  const tin = ((side > 0 ? h.min[ax] : h.max[ax]) - o[ax]) / d[ax], tout = ((side > 0 ? h.max[ax] : h.min[ax]) - o[ax]) / d[ax];
  if (tout <= 0) return 0;
  let edge = Infinity;
  for (const t of [Math.max(tin, 0), tout]) for (let k = 0; k < 3; k++) if (k !== ax) { const q = o[k] + d[k] * t; edge = Math.min(edge, q - h.min[k], h.max[k] - q); }
  if (edge <= 0) return 0;
  const s = clamp(edge / Math.max(1e-6, soft), 0, 1);
  return s * s * (3 - 2 * s);
}

/** light at a point from every flame, in lux (one candle at one metre = 1) */
export const roomLux = (flames: RoomFlame[], p: V3) => flames.reduce((s, f) => {
  const T = LIGHT_TYPES[f.kind ?? 'lamp'], d2 = (f.at[0] - p[0]) ** 2 + (f.at[1] - p[1]) ** 2 + (f.at[2] - p[2]) ** 2;
  return s + ((T.cd ?? 1) * Math.max(1, f.n ?? 1)) / Math.max(0.09, d2);
}, 0);
/** THE HALF-STOPS RULE, as `figureLight` applies it to a person: full brightness at 4 lux (half a metre from one lamp),
    then the stops are halved, never under the floor. One lamp: 1 m 73 %, 2 m 53 %, 3 m 44 %, 4 m 39 %. */
export const levelAt = (lux: number, floor = ROOM_FLOOR) => clamp(Math.pow(0.25 * Math.max(0, lux), 0.22725), floor, 1);

/** The point of the room that a view ray ends on: where it leaves the box; with no box (or a miss), the floor or a wall
    that faces the camera one metre behind the farthest flame. Null = the ray meets nothing (drawn at the floor level). */
export function roomHit(spec: Pick<RoomShadeSpec, 'cam' | 'flames' | 'box' | 'floorY'>, d: V3): V3 | null {
  const o = spec.cam.pos, at = (t: number): V3 => [o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t];
  if (spec.box) {
    let t0 = -Infinity, t1 = Infinity, miss = false;
    for (let k = 0; k < 3; k++) {
      if (Math.abs(d[k]) < 1e-9) { if (o[k] < spec.box.min[k] || o[k] > spec.box.max[k]) miss = true; continue; }
      const a = (spec.box.min[k] - o[k]) / d[k], b = (spec.box.max[k] - o[k]) / d[k];
      t0 = Math.max(t0, Math.min(a, b)); t1 = Math.min(t1, Math.max(a, b));
    }
    if (!miss && t1 >= t0 && t1 > 0) return at(t1);
  }
  const f = camBasis3(spec.cam).f, fl = Math.hypot(f[0], f[2]) || 1, fh: V3 = [f[0] / fl, 0, f[2] / fl], fy = spec.floorY ?? spec.box?.min[1] ?? 0;
  let best = Infinity;
  if (d[1] < -1e-6) { const t = (fy - o[1]) / d[1]; if (t > 0) best = t; }
  const depth = Math.max(...spec.flames.map((q) => (q.at[0] - o[0]) * fh[0] + (q.at[2] - o[2]) * fh[2]), 1) + 1, along = d[0] * fh[0] + d[2] * fh[2];
  if (along > 1e-6) best = Math.min(best, depth / along);
  return Number.isFinite(best) ? at(best) : null;
}

/** How bright the set is left at a place in the picture: u, v from the top left corner, 0 to 1. 1 = untouched. */
export function shadeAt(spec: RoomShadeSpec, u: number, v: number) {
  const {r, u: up, f} = camBasis3(spec.cam), th = Math.tan(((spec.cam.fov ?? 40) * Math.PI) / 360), sx = (2 * u - 1) * th * (spec.aspect ?? 9 / 16), sy = (1 - 2 * v) * th;
  const d: V3 = [f[0] + r[0] * sx + up[0] * sy, f[1] + r[1] * sx + up[1] * sy, f[2] + r[2] * sx + up[2] * sy], dl = Math.hypot(d[0], d[1], d[2]) || 1, o = spec.cam.pos;
  const p = roomHit(spec, d), floor = spec.floor ?? ROOM_FLOOR, reach = p ? Math.hypot(p[0] - o[0], p[1] - o[1], p[2] - o[2]) : Infinity;
  let level = p && spec.flames.length ? levelAt(roomLux(spec.flames, p), floor) : spec.flames.length ? floor : 1;
  if (p && spec.open) for (const h of spec.open) level += (1 - level) * throughOpening(o, d, h, spec.box, h.soft ?? spec.openSoft);
  // a flame that stands out in the room, in front of the wall this ray ends on: the view passes close by it, so nothing is darkened there
  for (const q of spec.flames) {
    const along = ((q.at[0] - o[0]) * d[0] + (q.at[1] - o[1]) * d[1] + (q.at[2] - o[2]) * d[2]) / dl;
    if (along <= 0 || along > reach + 0.05) continue;
    const c = Math.hypot(o[0] + (d[0] / dl) * along - q.at[0], o[1] + (d[1] / dl) * along - q.at[1], o[2] + (d[2] / dl) * along - q.at[2]);
    if (c < GLOW_R) { const s = clamp((c / GLOW_R - 0.4) / 0.6, 0, 1), e = s * s * (3 - 2 * s); level = Math.max(level, 1 - (1 - level) * e); }
  }
  return 1 - (1 - level) * clamp(spec.amount ?? 1, 0, 1);
}
/** the darkness for the whole frame as a small picture: nx by ny cells, rows from the BOTTOM (as a texture wants them), 0 to 255 */
export function shadeGrid(spec: RoomShadeSpec, nx = 54, ny = 96) {
  const a = new Uint8Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) a[j * nx + i] = Math.round((1 - shadeAt(spec, (i + 0.5) / nx, 1 - (j + 0.5) / ny)) * 255);
  return a;
}
/** What the shade will do, in words and numbers (for a test and for a look before rendering). */
export function checkRoomShade(spec: RoomShadeSpec) {
  const g = shadeGrid(spec, 27, 48), lv = Array.from(g, (x) => 1 - x / 255), min = Math.min(...lv), max = Math.max(...lv), mean = lv.reduce((s, x) => s + x, 0) / lv.length, warns: string[] = [];
  if (!spec.flames.length) warns.push('no flame: the shade does nothing');
  if (max < 0.9) warns.push(`no part of the picture is near a flame (the brightest part keeps ${Math.round(max * 100)} %): the whole set will look dim; check the lamps' places`);
  if (mean < 0.5) warns.push(`the picture keeps ${Math.round(mean * 100)} % of its brightness on average: hard to read on a phone; add a lamp or raise \`floor\``);
  if (max - min < 0.15 && spec.flames.length) warns.push('the room is evenly lit by its lamps in this view: the shade changes little');
  return {min, max, mean, warns};
}

/** The darkness itself: one flat piece held in front of the lens, drawn last. It multiplies what the canvas has already
    drawn (an empty part of a see-through canvas stays empty), so it is safe in the foreground canvas over the people too. */
export const RoomShade: React.FC<RoomShadeSpec & {/** how fine the darkness is worked out (default 54 x 96; twice as fine when there are openings, whose edges are sharp) */ cells?: [number, number]}> = (p) => {
  const {cam, flames, box, open, openSoft, floorY, floor, amount, warmth, aspect = 9 / 16, cells = open?.length ? [108, 192] : [54, 96]} = p;
  const key = JSON.stringify([cam.pos, cam.target, cam.fov, flames, box, open, openSoft, floorY, floor, amount, warmth, aspect, cells]);
  const tex = useMemo(() => {
    const [nx, ny] = cells, spec = {cam, flames, box, open, openSoft, floorY, floor, amount, aspect}, data = new Uint8Array(nx * ny * 4);
    // what each channel keeps, cell by cell, rows from the bottom. Stored as sRGB so that the picture is multiplied by these very numbers.
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const m = tintMul(shadeAt(spec, (i + 0.5) / nx, 1 - (j + 0.5) / ny), warmth), k = (j * nx + i) * 4;
      data[k] = Math.round(m[0] * 255); data[k + 1] = Math.round(m[1] * 255); data[k + 2] = Math.round(m[2] * 255); data[k + 3] = 255;
    }
    const t = new THREE.DataTexture(data, nx, ny, THREE.RGBAFormat);
    t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
    return t;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  useEffect(() => () => tex.dispose(), [tex]);
  const b = camBasis3(cam), D = 1, th = Math.tan((cam.fov * Math.PI) / 360) * D * 1.004;
  const q = useMemo(() => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(...b.r), new THREE.Vector3(...b.u), new THREE.Vector3(-b.f[0], -b.f[1], -b.f[2]))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key]);
  if (!flames.length) return null;
  return (
    <mesh position={[cam.pos[0] + b.f[0] * D, cam.pos[1] + b.f[1] * D, cam.pos[2] + b.f[2] * D]} quaternion={q} renderOrder={9999} frustumCulled={false}>
      <planeGeometry args={[2 * th * aspect, 2 * th]} />
      {/* picture x this piece's colour, channel by channel; the canvas's own see-through parts are kept as they are */}
      <meshBasicMaterial map={tex} transparent depthTest={false} depthWrite={false} fog={false} toneMapped={false}
        blending={THREE.CustomBlending} blendEquation={THREE.AddEquation} blendSrc={THREE.DstColorFactor} blendDst={THREE.ZeroFactor}
        blendSrcAlpha={THREE.ZeroFactor} blendDstAlpha={THREE.OneFactor} />
    </mesh>
  );
};
