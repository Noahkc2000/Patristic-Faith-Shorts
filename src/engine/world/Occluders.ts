/**
 * OCCLUDERS — who is hidden by the set (Goliath re-cut 2, owner 2026-12-21: "people are in the middle of the tents as well as
 * on top of the tents in the background").
 *
 * WHY: on this channel the 2D people are always painted OVER the 3D set. So a man who stands BEHIND a tent, a hut, a wall or a
 * cart is painted on its roof, and a man who stands INSIDE its footprint looks as if he grew out of it. The set cannot hide
 * him; the scene has to leave him out (or move him).
 *
 * HOW: describe every solid piece near background people as an Occluder (a box or a ridge tent on the ground), then
 *   const seen = keepVisible(people, cams, occluders);          // people: {pos: [x, y, z] feet, h?: metres tall}
 * `cams` = the camera at the shot's FIRST, MIDDLE and LAST frame (one entry for a still camera). The answer must be the same on
 * every frame of a shot, or a man pops in or out as the camera moves, so the test is never made with "this frame's camera".
 * Pure maths, no drawing, opt-in. Coordinates are three.js world metres ([x, up, z]); `rot` is the turn about the up axis.
 * Self-test: npx tsx tools/qa_occluders.ts
 */
export type Vec3 = [number, number, number];

export type Occluder = {
  /** centre of the footprint on the ground: [x, groundY, z] */
  c: Vec3;
  /** half-width (local x) and half-depth (local z) of the footprint, metres */
  half: [number, number];
  /** height at the top, metres */
  h: number;
  /** turn about the up axis, radians (default 0) */
  rot?: number;
  /** 'box' = flat top (hut, wall, cart, chest). 'ridge' = a tent or pitched roof: full height along the local z axis in the
   *  middle, falling to `eave` at the long sides. 'cone' = round tent, heap or bush: full height at the centre. Default box. */
  roof?: 'box' | 'ridge' | 'cone';
  /** height of the long edges of a 'ridge' roof (default 0: an A-tent whose canvas comes down to the ground) */
  eave?: number;
};

const local = (o: Occluder, x: number, z: number): [number, number] => {
  const r = o.rot ?? 0, dx = x - o.c[0], dz = z - o.c[2], c = Math.cos(r), s = Math.sin(r);
  return [dx * c + dz * s, -dx * s + dz * c];
};

/** height of the solid above the ground at world (x, z), with the footprint grown by `margin` metres; -1 outside it */
export const topAt = (o: Occluder, x: number, z: number, margin = 0): number => {
  const [lx, lz] = local(o, x, z);
  const hx = o.half[0] + margin, hz = o.half[1] + margin;
  if (Math.abs(lx) > hx || Math.abs(lz) > hz) return -1;
  if (o.roof === 'ridge') { const e = o.eave ?? 0; return e + (o.h - e) * (1 - Math.min(1, Math.abs(lx) / hx)); }
  if (o.roof === 'cone') return o.h * Math.max(0, 1 - Math.hypot(lx / hx, lz / hz));
  return o.h;
};

/** is this ground point inside any solid's footprint? (`margin` = the room a body needs, about 0.35 m) */
export const insideAny = (p: Vec3, occ: Occluder[], margin = 0.35): boolean => occ.some((o) => topAt(o, p[0], p[2], margin) >= 0);

/** does the straight line from the eye to the point pass through a solid? */
export const hiddenBy = (eye: Vec3, p: Vec3, occ: Occluder[], steps = 24): boolean => {
  for (const o of occ) {
    // only the stretch of the ray near this solid matters: sample around the closest approach to its centre
    const ax = p[0] - eye[0], az = p[2] - eye[2], L2 = ax * ax + az * az || 1;
    const k0 = Math.max(0, Math.min(1, ((o.c[0] - eye[0]) * ax + (o.c[2] - eye[2]) * az) / L2));
    const span = (Math.hypot(o.half[0], o.half[1]) + 0.2) / Math.sqrt(L2);
    for (let i = 0; i <= steps; i++) {
      const k = k0 + span * (i / steps * 2 - 1);
      if (k <= 0.02 || k >= 0.995) continue;                       // not at the eye, not at the person himself
      const x = eye[0] + ax * k, z = eye[2] + az * k, y = eye[1] + (p[1] - eye[1]) * k;
      const top = topAt(o, x, z);
      if (top >= 0 && y - o.c[1] < top) return true;
    }
  }
  return false;
};

export type Standing = {pos: Vec3; h?: number};
export type Seen = 'clear' | 'inside' | 'behind' | 'half';

/**
 * How one standing person reads from a set of cameras: 'inside' a solid's footprint, wholly 'behind' one, 'half' hidden (the
 * feet, the middle or the head is behind a solid from at least one camera: painted over the set he would look cut in two or
 * stuck on a roof), or 'clear'. Only 'clear' people are safe to draw.
 */
export const seenFrom = (m: Standing, cams: Vec3[], occ: Occluder[], margin = 0.35): Seen => {
  if (insideAny(m.pos, occ, margin)) return 'inside';
  const H = m.h ?? 1.7;
  let hits = 0, tests = 0;
  for (const eye of cams) for (const f of [0.06, 0.5, 0.9]) {
    tests++;
    if (hiddenBy(eye, [m.pos[0], m.pos[1] + H * f, m.pos[2]], occ)) hits++;
  }
  return hits === 0 ? 'clear' : hits === tests ? 'behind' : 'half';
};

/** keep only the people the set does not hide, cut or swallow (use the shot's first, middle and last camera positions) */
export const keepVisible = <T extends Standing>(people: T[], cams: Vec3[], occ: Occluder[], margin = 0.35): T[] =>
  people.filter((m) => seenFrom(m, cams, occ, margin) === 'clear');

/** a short report for the scene's author: how many were left out and why (print it once while building a shot) */
export const occlusionReport = (people: Standing[], cams: Vec3[], occ: Occluder[], margin = 0.35): string => {
  const n = {clear: 0, inside: 0, behind: 0, half: 0};
  for (const m of people) n[seenFrom(m, cams, occ, margin)]++;
  return `${people.length} people: ${n.clear} clear, ${n.inside} inside a solid, ${n.behind} hidden behind one, ${n.half} half hidden (the last three are left out)`;
};
