/* SEEN THROUGH AN OPENING (top-tier worlds, second pass, 2026-12-24)

   The 2D people are painted OVER the 3D set. A person who stands BEHIND a wall and is seen through its door or window is
   therefore painted over the wall, unless the shot cuts him to the opening. Cut to the opening's NEAR edge alone he is still
   painted over the top of the sill and over the side of the opening (owner, Nicholas v5: "the window sill coming across his
   body is covering his body"). The true cut is BOTH ends of the hole: a line from the lens reaches him only when it passes the
   opening in the wall's near face AND the opening in its far face (the hole is a straight box, so this is exact).
   <SeenThrough> draws its children inside both.

   The hole is the SAME box the room shade uses for a doorway (`RoomOpening`, a hero set's `room.open`): as deep as the wall
   is thick.

     const hole = heroSet('upperRoom').room!.open![0];
     characters={[{id: 'judas', pos: [4.1, 0, 2.45], render: (p) =>
       <SeenThrough id="st-judas" cam={cam} hole={hole}><Lit plan={plan} at={p}><LampRig x={p.x} y={p.y} scale={p.scale} /></Lit></SeenThrough>}]}

   RULES
   - Wrap only a person who stands BEYOND the wall. A person on the camera's side is not hidden by it, and the wrap would cut
     him to the opening: `checkSeenThrough` says so.
   - A hand or an arm that comes INTO the hole (hands on a sill) is drawn by itself with ends="near": inside the wall's
     thickness only the near edge can hide it.
   - A face is either seen or hidden, never a sliver: read `checkSeenThrough` for the shot's first and last camera.
   - Give the SAME camera the shot uses, at the same moment (the cut moves with the camera).
   - A hole nearly as deep as it is wide (a slit window in a thick wall): say `axis`, the guess takes the thinnest side.

   Everything here is new and nothing calls it by itself: no finished video changes. Self-test: npx tsx tools/qa_sets.ts */
import React from 'react';
import type {Cam3, V3} from '../Stylized3DEnvironment';
import {basisOf, FRAME_W, FRAME_H, ASPECT} from '../camera/Lens';
import type {RoomBox} from '../light/RoomShade';

/** the axis the hole runs through the wall along: 0 = x, 1 = y (a hatch in a floor or a roof), 2 = z */
export type HoleAxis = 0 | 1 | 2;
export type ThroughEnds = 'both' | 'near';
type P2 = [number, number];
const D2R = Math.PI / 180, NEAR = 0.05;
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** the axis the hole runs through the wall along: the one given, or the one on which the box is thinnest */
export const holeAxis = (hole: RoomBox, axis?: HoleAxis): HoleAxis => {
  if (axis != null) return axis;
  const e = [0, 1, 2].map((k) => hole.max[k] - hole.min[k]);
  return e.indexOf(Math.min(...e)) as HoleAxis;
};
/** the two ends of the hole (its opening in each face of the wall), four corners each: [the end at min, the end at max] */
export function holeEnds(hole: RoomBox, axis?: HoleAxis): [V3[], V3[]] {
  const ax = holeAxis(hole, axis), [a, b] = [0, 1, 2].filter((k) => k !== ax);
  const end = (w: number): V3[] => ([[hole.min[a], hole.min[b]], [hole.max[a], hole.min[b]], [hole.max[a], hole.max[b]], [hole.min[a], hole.max[b]]] as P2[])
    .map(([p, q]) => { const v: V3 = [0, 0, 0]; v[ax] = w; v[a] = p; v[b] = q; return v; });
  return [end(hole.min[ax]), end(hole.max[ax])];
}
/** where the camera stands: 1 = beyond the max end, -1 = beyond the min end, 0 = inside the wall's thickness (passing the door) */
export const holeSide = (camPos: V3, hole: RoomBox, axis?: HoleAxis): -1 | 0 | 1 => {
  const ax = holeAxis(hole, axis);
  return camPos[ax] > hole.max[ax] ? 1 : camPos[ax] < hole.min[ax] ? -1 : 0;
};
/** which ends cut, for this camera: `near` = the end on the camera's side (none while the camera is inside the wall's
    thickness), `far` = the other one (inside the thickness: the end the camera looks toward). Values are the plane's place on the axis. */
function cutEnds(cam: {pos: V3; target: V3}, hole: RoomBox, ax: HoleAxis): {near: number | null; far: number; side: -1 | 0 | 1} {
  const side = holeSide(cam.pos, hole, ax);
  if (side > 0) return {near: hole.max[ax], far: hole.min[ax], side};
  if (side < 0) return {near: hole.min[ax], far: hole.max[ax], side};
  return {near: null, far: cam.target[ax] - cam.pos[ax] >= 0 ? hole.max[ax] : hole.min[ax], side};
}
/** does the straight line from `o` through `p` cross the plane `axis = w` in front of `o`, inside the hole's outline there? */
function passes(o: V3, p: V3, hole: RoomBox, ax: HoleAxis, w: number) {
  const d = sub(p, o);
  if (Math.abs(d[ax]) < 1e-12) return false;
  const t = (w - o[ax]) / d[ax];
  if (t <= 0) return false;
  for (let k = 0; k < 3; k++) if (k !== ax) { const q = o[k] + d[k] * t; if (q < hole.min[k] || q > hole.max[k]) return false; }
  return true;
}

/** WHAT <SeenThrough> DRAWS: is this world point inside the cut, for this camera? (The line from the lens through the point
    passes the near end, and with ends "both" the far end as well.) It does not ask where the point stands: see `seenThrough`. */
export function throughClip(cam: {pos: V3; target: V3}, hole: RoomBox, p: V3, axis?: HoleAxis, ends: ThroughEnds = 'both'): boolean {
  const ax = holeAxis(hole, axis), c = cutEnds(cam, hole, ax);
  if (c.near != null && !passes(cam.pos, p, hole, ax, c.near)) return false;
  return ends === 'near' ? true : passes(cam.pos, p, hole, ax, c.far);
}
/** THE TRUTH: can this camera see the world point, as far as this wall is concerned? A point on the camera's side of the wall:
    yes (the wall does not hide it). A point beyond the wall: only through both ends of the hole. A point inside the wall's
    thickness (a hand on the sill): when it lies in the hole and the line to it passes the near end. */
export function seenThrough(cam: {pos: V3; target: V3}, hole: RoomBox, p: V3, axis?: HoleAxis): boolean {
  const ax = holeAxis(hole, axis), c = cutEnds(cam, hole, ax);
  const beyond = (w: number) => (c.far > (c.near ?? cam.pos[ax]) ? p[ax] > w : p[ax] < w);
  if (c.near != null && !beyond(c.near)) return true;
  if (c.near != null && !passes(cam.pos, p, hole, ax, c.near)) return false;
  if (!beyond(c.far)) { for (let k = 0; k < 3; k++) if (k !== ax && (p[k] < hole.min[k] || p[k] > hole.max[k])) return false; return true; }
  return passes(cam.pos, p, hole, ax, c.far);
}

/** a world polygon as the camera sees it (frame pixels, the same numbers as `projectPoint`), cut at the lens plane: a corner
    behind the camera would otherwise be drawn mirrored on the wrong side of the picture */
export function screenPoly(cam: Cam3, pts: V3[]): P2[] {
  const B = basisOf(cam.pos, cam.target), th = Math.tan((cam.fov * D2R) / 2);
  const cs = pts.map((p) => { const v = sub(p, cam.pos); return [dot(v, B.r), dot(v, B.u), dot(v, B.f)] as V3; });
  const out: V3[] = [];
  for (let i = 0; i < cs.length; i++) {
    const a = cs[i], b = cs[(i + 1) % cs.length], ia = a[2] >= NEAR, ib = b[2] >= NEAR;
    if (ia) out.push(a);
    if (ia !== ib) { const t = (NEAR - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, NEAR]); }
  }
  return out.map(([x, y, z]) => [((x / (z * th * ASPECT)) * 0.5 + 0.5) * FRAME_W, ((-y / (z * th)) * 0.5 + 0.5) * FRAME_H] as P2);
}
/** the cut as the camera sees it: the outline of the hole's near end and of its far end, in frame pixels (`near` is null
    while the camera is inside the wall's thickness) */
export function holeQuads(cam: Cam3, hole: RoomBox, axis?: HoleAxis): {axis: HoleAxis; side: -1 | 0 | 1; near: P2[] | null; far: P2[]} {
  const ax = holeAxis(hole, axis), c = cutEnds(cam, hole, ax), [lo, hi] = holeEnds(hole, ax);
  const at = (w: number) => (w === hole.min[ax] ? lo : hi);
  return {axis: ax, side: c.side, near: c.near == null ? null : screenPoly(cam, at(c.near)), far: screenPoly(cam, at(c.far))};
}
const pathOf = (p: P2[]) => (p.length >= 3 ? p.map(([x, y], i) => `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ') + ' Z' : 'M 0 0 Z');

/** Draw the children only where the camera really sees them through the hole: inside the hole's near end AND its far end.
    `id` must be the only one of its name in the picture. ends="near" = only the near end cuts (a hand that reaches into the hole). */
export const SeenThrough: React.FC<{id: string; cam: Cam3; hole: RoomBox; axis?: HoleAxis; ends?: ThroughEnds; children: React.ReactNode}> = ({id, cam, hole, axis, ends = 'both', children}) => {
  const q = holeQuads(cam, hole, axis), far = ends === 'both';
  let body: React.ReactNode = children;
  if (far) body = <g clipPath={`url(#${id}-far)`}>{body}</g>;
  if (q.near) body = <g clipPath={`url(#${id}-near)`}>{body}</g>;
  return (
    <g data-seen-through={id}>
      <defs>
        {q.near && <clipPath id={`${id}-near`}><path d={pathOf(q.near)} /></clipPath>}
        {far && <clipPath id={`${id}-far`}><path d={pathOf(q.far)} /></clipPath>}
      </defs>
      {body}
    </g>
  );
};

export type ThroughNote = {level: 'FAIL' | 'WARN' | 'NOTE'; what: string};
export type ThroughPerson = {name: string; /** where the feet are, in the set's metres */ at: V3; /** top of the hair, metres above the feet (this figure: 2.1) */ top?: number;
  /** the eyes, metres above the feet (this figure: 1.5) */ eyes?: number; /** half the body's width, metres (0.25) */ halfW?: number};
/** Before a shot is built: is each person the right one to wrap, and how much of him does the opening show? Ask it for the
    shot's FIRST and LAST camera. FAIL = the picture would be wrong; WARN = look at it; NOTE = information. */
export function checkSeenThrough(cam: Cam3, hole: RoomBox, people: ThroughPerson[], axis?: HoleAxis): ThroughNote[] {
  const notes: ThroughNote[] = [], ax = holeAxis(hole, axis), ext = [0, 1, 2].map((k) => hole.max[k] - hole.min[k]);
  if (ext.some((e) => !(e > 0))) { notes.push({level: 'FAIL', what: 'the hole is not a box: every side needs max above min'}); return notes; }
  const others = [0, 1, 2].filter((k) => k !== ax).map((k) => ext[k]);
  if (axis == null && ext[ax] > 0.8 * Math.min(...others)) notes.push({level: 'WARN', what: `the hole is nearly as deep (${ext[ax].toFixed(2)} m) as it is wide or tall (${Math.min(...others).toFixed(2)} m): say \`axis\`, or the guess may take the wrong side for the wall's thickness`});
  const c = cutEnds(cam, hole, ax), B = basisOf(cam.pos, cam.target);
  if (c.side === 0) notes.push({level: 'NOTE', what: 'the camera stands inside the wall\'s thickness (it is passing the opening): only the end ahead of it cuts'});
  const beyond = (w: number, v: number) => (c.far > (c.near ?? cam.pos[ax]) ? v > w : v < w);
  for (const who of people) {
    const top = who.top ?? 2.1, eyes = who.eyes ?? 1.5, hw = who.halfW ?? 0.25, at = who.at;
    if (c.near != null && !beyond(c.near, at[ax])) { notes.push({level: 'WARN', what: `${who.name} stands on the camera's side of the wall: do not wrap him in <SeenThrough>, it would cut him to the opening`}); continue; }
    if (!beyond(c.far, at[ax])) { notes.push({level: 'WARN', what: `${who.name} stands inside the wall's thickness (in the opening itself): wrap him with ends="near", the far end must not cut him`}); continue; }
    // the body as a board that faces the camera: 3 across, 11 up
    const pt = (dx: number, h: number): V3 => [at[0] + B.r[0] * dx, at[1] + h, at[2] + B.r[2] * dx];
    let seen = 0, all = 0;
    for (let i = 0; i <= 10; i++) for (const dx of [-hw, 0, hw]) { all++; if (throughClip(cam, hole, pt(dx, 0.04 + (top - 0.08) * (i / 10)), ax)) seen++; }
    const face = [[-0.13, eyes], [0, eyes], [0.13, eyes], [0, eyes - 0.22], [0, eyes + 0.2]].map(([dx, h]) => throughClip(cam, hole, pt(dx, h), ax)), nFace = face.filter(Boolean).length;
    const share = Math.round((seen / all) * 100);
    if (!seen) notes.push({level: 'WARN', what: `${who.name} cannot be seen through the opening from this camera: leave him out of the shot, or move him or the camera`});
    else if (nFace > 0 && nFace < face.length) notes.push({level: 'WARN', what: `${who.name}'s face is cut by the edge of the opening (${nFace} of ${face.length} face points seen): a face is either seen or hidden, never a sliver`});
    else if (share < 25) notes.push({level: 'WARN', what: `only a sliver of ${who.name} is seen through the opening (${share} % of the body${nFace ? ', with the face' : ', no face'}): bring him in or leave him out`});
    else notes.push({level: 'NOTE', what: `${who.name}: ${share} % of the body is seen through the opening, the face ${nFace ? 'is seen' : 'is hidden'}`});
  }
  return notes;
}
