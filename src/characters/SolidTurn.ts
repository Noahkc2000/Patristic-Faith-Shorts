/* THE SOLID TURN: the numbers behind `yawStyle="solid"` on <Person> (stage 7, 2026-12-26; the owner: "for this you have my
   yes to build or use turned views"). A scene asks for it with ONE word on <LampRig>: `turned="right"` or `turned={135}`.

   WHY. The first turned body (Turnaround.ts) drew the FRONT view of the body narrower. A front view squeezed is still a
   front view: in profile the person was a flat card with a ball for a shoulder, both arms swung forward, the feet stayed
   small ovals. Measured on seven people at seven angles: docs/research/CHARACTERS_2026-12/07_TURN_DIAGNOSIS.md.

   WHAT IS DIFFERENT. The body is a stack of CROSS-SECTIONS. Each has a half-width (side to side), a depth to the front and
   a depth to the back. Seen at any angle, its edges are where those ellipses end, so the outline changes smoothly from the
   front view to the profile (chest forward, shoulder blades back, a hollow back) to the back view, with no drawing swapped.
   A belt, a hem, a collar are RINGS on that body: we see the near half, which is a curve, never a straight line. A fold, a
   stripe, the edge of a mantle are LINES ON THE SURFACE: they travel across the body as it turns and go out of sight.
   An arm hangs from a shoulder that has a place in depth, so in profile there is ONE arm over the body and the other is
   behind it, and from behind both arms are half hidden by the back.

   Conventions (the same as Turnaround.ts): yaw 0 = facing us, +90 = profile with the face pointing screen-right,
   180 = seen from behind. Body frame: X = the picture's right in the front view (the person's own LEFT), Z = toward the
   viewer in the front view (the person's FRONT), y = down. A point (X, Z) is drawn at x = X cos + Z sin and its nearness
   to the viewer is d = Z cos - X sin.

   Everything here is a pure function of its arguments. Nothing in this file runs unless `yawStyle="solid"` is passed. */

export type P2 = [number, number];
const D = Math.PI / 180;
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sm = (x: number) => { const u = cl(x); return u * u * (3 - 2 * u); };
const mix = (a: number, b: number, u: number) => a + (b - a) * u;
export const wrap180 = (a: number) => ((((a + 180) % 360) + 360) % 360) - 180;

/** the view: one angle */
export type SolidView = {deg: number; a: number; sg: number; c: number; s: number};
export const solidView = (yaw: number): SolidView => {
  const deg = cl(yaw, -180, 180), r = deg * D;
  return {deg, a: Math.abs(deg), sg: deg < 0 ? -1 : 1, c: Math.cos(r), s: Math.sin(r)};
};

/** one cross-section of a body: at height `y`, half-width `a`, depth to the front `f`, depth to the back `b` */
export type Sec = {y: number; a: number; f: number; b: number};

/** THE ROBED BODY, shoulder to ground. The side-to-side widths are the torso WITHOUT the arms (the arms hang outside it, as
 *  on a person), so a far arm shows beside the chest at three quarters. From the belt down it is the robe of the front view
 *  (138 wide at the hem). Front to back: the chest is furthest forward at y -370, the shoulder blades furthest back at
 *  y -396, the small of the back is hollow at y -300, the seat comes out again (a flat S, never a plank). */
export const ROBE_SECS: Sec[] = [
  {y: -428, a: 80, f: 46, b: 62},
  {y: -414, a: 90, f: 60, b: 73},
  {y: -396, a: 92, f: 72, b: 80},
  {y: -370, a: 90, f: 80, b: 78},
  {y: -335, a: 92, f: 80, b: 71},
  {y: -300, a: 99, f: 78, b: 66},
  {y: -262, a: 112, f: 77, b: 66},
  {y: -240, a: 117, f: 77, b: 69},
  {y: -200, a: 123, f: 77, b: 75},
  {y: -150, a: 128, f: 77, b: 78},
  {y: -100, a: 132, f: 78, b: 80},
  {y: -50, a: 135, f: 80, b: 83},
  {y: -8, a: 138, f: 83, b: 86},
];
/** the cloth closes round the base of the neck (the top of the body's outline) */
export const NECK_RING: Sec = {y: -437, a: 31, f: 27, b: 31};
/** the neckline: a ring that lies on the shoulders and dips on the chest (drawn as a line, as in the front view) */
export const COLLAR: Sec = {y: -434, a: 77, f: 45, b: 54};

/** a body for this person: `build` widens it (and deepens it a little less), `breath` -1..1 moves the chest */
export const bodySecs = (o: {build?: number; breath?: number; hemY?: number} = {}): Sec[] => {
  const bw = o.build ?? 1, bd = 1 + (bw - 1) * 0.6, br = o.breath ?? 0, hemY = o.hemY ?? -8;
  const out: Sec[] = [];
  for (const q of ROBE_SECS) {
    if (q.y > hemY + 0.5) break;
    const chest = Math.max(0, 1 - Math.abs(q.y + 372) / 60);
    out.push({y: q.y, a: q.a * bw, f: q.f * bd + 1.6 * br * chest, b: q.b * bd});
  }
  if (out[out.length - 1].y < hemY - 0.5) { const q = secAt(ROBE_SECS, hemY); out.push({y: hemY, a: q.a * bw, f: q.f * bd, b: q.b * bd}); }
  return out;
};

/** the section at any height (straight between the listed ones) */
export const secAt = (secs: Sec[], y: number): Sec => {
  if (y <= secs[0].y) return {...secs[0], y};
  for (let i = 1; i < secs.length; i++) {
    if (y <= secs[i].y) { const p = secs[i - 1], q = secs[i], u = (y - p.y) / (q.y - p.y); return {y, a: mix(p.a, q.a, u), f: mix(p.f, q.f, u), b: mix(p.b, q.b, u)}; }
  }
  return {...secs[secs.length - 1], y};
};

/** where a section's outline ends on each side of the picture, and at which place round the body (`psi`, degrees from the
 *  person's front toward their own left) that is */
export const secEdges = (q: Sec, v: SolidView): {L: number; R: number; psiL: number; psiR: number} => {
  const DR = v.s >= 0 ? q.f : q.b, DL = v.s >= 0 ? q.b : q.f;
  return {
    R: Math.sqrt(q.a * q.a * v.c * v.c + DR * DR * v.s * v.s), L: -Math.sqrt(q.a * q.a * v.c * v.c + DL * DL * v.s * v.s),
    psiR: Math.atan2(q.a * v.c, DR * v.s) / D, psiL: Math.atan2(-q.a * v.c, -DL * v.s) / D,
  };
};

/** a point on the body's surface: `psi` round the body, on section `q`. x in the picture, d = nearness (+ = toward us) */
export const surf = (q: Sec, psi: number, v: SolidView): {x: number; d: number} => {
  const sp = Math.sin(psi * D), cp = Math.cos(psi * D), X = q.a * sp, Z = (cp >= 0 ? q.f : q.b) * cp;
  return {x: X * v.c + Z * v.s, d: Z * v.c - X * v.s};
};

/** the span of `psi` we can see on this section, as [from, to] measured from the place that faces us (so from < 0 < to) */
export const nearSpan = (q: Sec, v: SolidView): [number, number] => {
  const e = secEdges(q, v);
  let rl = wrap180(e.psiL + v.deg), rr = wrap180(e.psiR + v.deg);
  if (rl > 0) rl -= 360;
  if (rr < 0) rr += 360;
  return [rl, rr];
};
/** can we see the surface at `psi` on this section? 0 = no, 1 = fully; it fades over `soft` degrees at the edge */
export const seen = (q: Sec, psi: number, v: SolidView, soft = 14): number => {
  const [rl, rr] = nearSpan(q, v), r = wrap180(psi + v.deg);
  return sm(Math.min(r - rl, rr - r) / soft);
};

/** THE NEAR HALF OF A RING (a hem, a belt, a collar): the points we see, from the picture's left edge to its right edge.
 *  `drop(psi, d)` = how much lower a point is drawn (a hem seen a little from above hangs lower where it is nearer). */
export const ringNear = (q: Sec, v: SolidView, n = 24, drop?: (psi: number, d: number) => number): P2[] => {
  const [rl, rr] = nearSpan(q, v), out: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const psi = rl + ((rr - rl) * i) / n - v.deg, p = surf(q, psi, v);
    out.push([p.x, q.y + (drop ? drop(psi, p.d) : 0)]);
  }
  return out;
};

/** a smooth curve through points (Catmull-Rom as cubic Beziers); `move` false = continue a path */
export const curveThrough = (pts: P2[], move = true): string => {
  let d = move ? `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}` : `L ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    d += ` C ${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)}, ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
};
const poly = (pts: P2[], move = true) => pts.map((p, i) => `${i || !move ? 'L' : 'M'} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');

/** how much lower the near side of a ring is drawn, per unit of nearness: we look a little down on a hem and a belt */
export const HEM_TILT = 0.1, BELT_TILT = 0.055, COLLAR_TILT = 0.07;
/** the collar dips at the person's front and rides up a little at the nape */
export const collarDrop = (psi: number, d: number) => { const cp = Math.cos(psi * D); return (cp > 0 ? 20 * Math.pow(cp, 1.3) : 6 * cp) + COLLAR_TILT * d; };
/** how much lower the hem hangs at each place: its nearest point hangs `HEM_DIP` lower than its ends, at every angle (the
 *  front view's hem dips 9; a plain tilt made the profile's hem swallow the feet, the side of a robe being nearer) */
export const HEM_DIP = 9;
export const hemDrop = (q: Sec, v: SolidView) => { const dn = Math.sqrt(q.a * q.a * v.s * v.s + (v.c >= 0 ? q.f : q.b) ** 2 * v.c * v.c) || 1; return (_psi: number, d: number) => (HEM_DIP * Math.max(0, d)) / dn; };

export type SolidBodyGeo = {
  /** the whole outline of the robed body: left side, the collar, right side, the hem */
  outline: string;
  /** the side edges, top to bottom (for anything that follows the edge) */
  left: P2[]; right: P2[];
  hem: P2[]; collar: P2[];
  /** the neckline, to be drawn as a line on the cloth */
  neckline: P2[];
  /** the picture's x of the body's own middle line of the front (psi 0) and whether it is in sight, at chest height */
  midX: number;
};

/** the outline of the body at this angle. `walk`: a robed walker's hem follows the ankles (front and back x of the feet at
 *  the ground, in body units), so a step fits under the robe and the hem opens to the front and the back. */
export const solidBody = (secs: Sec[], v: SolidView, o: {collar?: Sec; walk?: {front: number; back: number}} = {}): SolidBodyGeo => {
  const col = o.collar ?? NECK_RING, hemSec = secs[secs.length - 1];
  const edge = secs.map((q) => secEdges(q, v));
  const hem0 = ringNear(hemSec, v, 18, hemDrop(hemSec, v));
  // a step under the robe: below the knee the cloth is pushed out to the ankle on each side
  const push = (x: number, y: number, side: 1 | -1): number => {
    if (!o.walk) return x;
    const k = sm((y + 170) / 150), want = side > 0 ? o.walk.front : o.walk.back;
    return side > 0 ? Math.max(x, mix(x, want, k)) : Math.min(x, mix(x, want, k));
  };
  const right: P2[] = secs.map((q, i) => [push(edge[i].R, q.y, 1), q.y] as P2);
  const left: P2[] = secs.map((q, i) => [push(edge[i].L, q.y, -1), q.y] as P2);
  let hem = hem0;
  if (o.walk) {
    const x0 = hem0[0][0], x1 = hem0[hem0.length - 1][0], nl = left[left.length - 1][0], nr = right[right.length - 1][0];
    hem = hem0.map(([x, y]) => [nl + ((x - x0) / (x1 - x0 || 1)) * (nr - nl), y] as P2);
  }
  right[right.length - 1][1] = hem[hem.length - 1][1];
  left[left.length - 1][1] = hem[0][1];
  const collar = ringNear(col, v, 10, (_p, d) => 0.05 * d);
  const outline = `${curveThrough([...left].reverse())} ${curveThrough(collar, false)} ${curveThrough(right, false)} ${curveThrough([...hem].reverse(), false)} Z`;
  return {outline, left, right, hem, collar, neckline: ringNear({...COLLAR, a: COLLAR.a * (secs[0].a / ROBE_SECS[0].a)}, v, 16, collarDrop), midX: surf(secAt(secs, -360), 0, v).x};
};

/** a band between two heights that goes round the body (a belt, a hem band): the near half, as a closed shape */
export const solidBand = (secs: Sec[], v: SolidView, y0: number, y1: number, tilt = BELT_TILT): string => {
  const top = ringNear(secAt(secs, y0), v, 14, (_p, d) => tilt * d), bot = ringNear(secAt(secs, y1), v, 14, (_p, d) => tilt * d);
  // a little past the edge on both sides, so the body's own outline closes the band
  const ext = (r: P2[]): P2[] => [[r[0][0] - 10, r[0][1]], ...r, [r[r.length - 1][0] + 10, r[r.length - 1][1]]];
  return `${curveThrough(ext(top))} ${curveThrough(ext(bot).reverse(), false)} Z`;
};

/** a line that runs DOWN the surface at one place round the body (a fold, a stripe's edge), from y0 to y1.
 *  `lean` = degrees it drifts round the body on the way down. Returns the points and how well it is in sight (0..1). */
export const surfaceLine = (secs: Sec[], v: SolidView, psi: number, y0: number, y1: number, lean = 0, n = 6): {pts: P2[]; on: number} => {
  const pts: P2[] = [];
  let on = 1;
  for (let i = 0; i <= n; i++) {
    const u = i / n, y = mix(y0, y1, u), q = secAt(secs, y), p = psi + lean * u, sp = surf(q, p, v);
    pts.push([sp.x, y + (y >= secs[secs.length - 1].y - 1 ? hemDrop(q, v)(p, sp.d) : 0)]);
    on = Math.min(on, seen(q, p, v));
  }
  return {pts, on};
};

/** THE MANTLE'S EDGE (himation), as the height of its upper border at each place round the body. In the front view it runs
 *  from the base of the neck down across the chest to the person's own left hip (the rig's front drawing). It does not
 *  stop there: it goes on round the back and climbs to the right shoulder. So from behind the diagonal runs the OTHER way
 *  in the picture, as it does on a real wrapped cloth. psi in degrees from the front toward the person's left. */
const MANTLE_EDGE: P2[] = [[-14, -452], [-1.7, -391], [16.5, -335], [44.5, -283], [72, -258], [90, -250], [112, -256], [140, -280], [170, -318], [200, -360], [230, -398], [262, -428], [300, -446], [346, -452]];
export const mantleEdgeY = (psi: number): number => {
  const p = ((((psi + 14) % 360) + 360) % 360) - 14, T = MANTLE_EDGE;
  for (let i = 1; i < T.length; i++) if (p <= T[i][0]) { const u = sm((p - T[i - 1][0]) / (T[i][0] - T[i - 1][0])); return mix(T[i - 1][1], T[i][1], 0.5 * u + 0.5 * ((p - T[i - 1][0]) / (T[i][0] - T[i - 1][0]))); }
  return T[T.length - 1][1];
};
/** the mantle as a shape on the near side: everything below its edge. `edge` = the border line itself (to ink) */
export const solidMantle = (secs: Sec[], v: SolidView, n = 30): {fill: string; edge: string} => {
  const top = secs[0], [rl, rr] = nearSpan(secAt(secs, -330), v), pts: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const psi = rl + ((rr - rl) * i) / n - v.deg, y = Math.max(top.y - 30, mantleEdgeY(psi)), q = secAt(secs, y), [ql, qr] = nearSpan(q, v);
    // on its own section the place may be just out of sight: keep it on the edge
    const r = cl(wrap180(psi + v.deg), ql, qr), p = surf(q, r - v.deg, v);
    pts.push([p.x, y]);
  }
  const far = 900, bot = secs[secs.length - 1].y + 60;
  return {edge: curveThrough(pts), fill: `${poly([[-far, pts[0][1]], ...pts, [far, pts[pts.length - 1][1]], [far, bot], [-far, bot]])} Z`};
};

/* ---------------- the arms ---------------- */
/** how far behind the body's middle the shoulder joint sits, and where a hanging arm's elbow and hand are in depth */
export const SHOULDER_Z = -6, REST_ELBOW_Z = -13, REST_HAND_Z = 9;
export type SolidArm = {S: P2; E: P2; H: P2; z: number; behind: boolean; wipe: number; keep: [number, number]; rest: number; near: boolean; mirror: boolean};
/** ONE ARM OF A TURNED BODY. `S`, `A` = the arm as the front view solved it. A hanging arm keeps hanging: its elbow a little
 *  behind the shoulder, its hand a little in front (the first turned body gave every arm the depth its front drawing was
 *  short of, so a hanging arm pointed forward in profile). A gesture keeps the old rule: it is made in front of the body.
 *  `rest` 0..1 = how much this arm simply hangs (the caller knows the hand's rest place).
 *  WHICH IS IN FRONT: at the front view both arms are drawn over the body as always. The FAR arm goes behind the body
 *  between 2 and 11.5 degrees and comes out again between 152 and 168 (in the drawing the cut shows only at about 8 to 11.5 and 152 to 158): seen from behind both arms hang at the sides as
 *  they do from the front. The NEAR arm is always over the body. An arm goes behind by a wipe from its inner edge
 *  (`keep`), the same way as in Turnaround.ts, so nothing pops.
 *  `mirror` = draw the hand as the other hand, so the thumb stays toward the body (front and back) and forward (profile). */
export const solidArm = (v: SolidView, S: P2, A: {E: P2; H: P2}, l1: number, l2: number, o: {swing?: number; over?: number; sideX?: number} = {}): SolidArm => {
  const swing = o.swing ?? 0, sideS = S[0] < 0 ? -1 : 1;
  // a hand below the belt hangs or rests: it lies beside the thigh, or in front of it when the front view has it further in
  // (the FAR hand stays within the body's side: seen from the side, fingers that come out in front of the far hip read as a fault)
  const rest = sm((A.H[1] + 305) / 55), inward = Math.max(0, (o.sideX ?? 118) - sideS * A.H[0]), isFar = -S[0] * v.s < -1e-6;
  const zRestH = Math.min(isFar ? mix(92, 36, sm(v.a / 40)) : 92, REST_HAND_Z + 0.85 * inward), zRestE = REST_ELBOW_Z + 0.3 * Math.min(60, inward);
  const d1 = Math.hypot(A.E[0] - S[0], A.E[1] - S[1]), d2 = Math.hypot(A.H[0] - A.E[0], A.H[1] - A.E[1]);
  // a gesture: the missing length of each bone points to the front
  const g1 = Math.sqrt(Math.max(0, l1 * l1 - d1 * d1)), g2 = g1 + Math.sqrt(Math.max(0, l2 * l2 - d2 * d2));
  const zS = SHOULDER_Z;
  // A WALKER'S ARM SWINGS AS A PENDULUM from the shoulder, in the body's own fore-and-aft plane: the hand goes forward or
  // back and rises a little, and the elbow stays where it hangs. (The flat front view could only show a swing by lifting the
  // hand, which pushes the elbow out sideways: seen from behind that read as hands on the hips.)
  const zE0 = mix(zS + g1, zRestE, rest), zH0 = mix(zS + g2, zRestH, rest);
  const sn = swing ? Math.max(-0.75, Math.min(0.75, (swing * (swing > 0 ? 1.12 : 0.92)) / Math.max(60, A.H[1] - S[1]))) : 0, cs = Math.sqrt(1 - sn * sn);
  const pend = (p: P2, z: number): [P2, number] => { const dy = p[1] - S[1], dz = z - zS; return [[p[0], S[1] + dy * cs - dz * sn], zS + dz * cs + dy * sn]; };
  const [Ep, zE] = swing ? pend(A.E, zE0) : [A.E, zE0], [Hp, zH] = swing ? pend(A.H, zH0) : [A.H, zH0];
  const R = (p: P2, z: number): P2 => [p[0] * v.c + z * v.s, p[1]];
  const S2 = R(S, zS), E2 = R(Ep, zE), H2 = R(Hp, zH);
  const near = -S[0] * v.s > 1e-6, far = -S[0] * v.s < -1e-6;
  const m = v.a;
  // the hand over the body (at the chest, at the belt): that arm is in front of the chest and stays there longer
  const q = far ? sm(((o.over ?? 0) - 0.5) * 4 + 0.5) : 0;
  let wipe = 0;
  // the far arm is behind the body from 11.5 degrees; near the back view it comes out again (from 152 on; Person.tsx draws
  // the crossing itself only between about 8 and 11.5 and between 152 and 158, along the body's own side line): seen from
  // behind both arms hang at the sides, drawn over the back's edge like the front view's arms over the chest's
  if (far) wipe = mix(cl((m - 2) / 9.5), sm((m - 55) / 20), q) * (1 - cl((m - 152) / 16));
  const sg = Math.sign(S2[0]) || (S[0] < 0 ? -1 : 1) * (v.c >= 0 ? 1 : -1) || 1;
  const xs = [S2[0] * sg, E2[0] * sg, H2[0] * sg];
  const e = mix(Math.min(...xs) - 34, Math.max(...xs) + 34, wipe);
  // the thumb: toward the body in the front view and from behind, forward in profile
  // (at exactly 0 and 180 degrees an arm is neither near nor far: from behind it is mirrored like both its neighbours)
  const mirror = far ? v.a > 58 && (rest > 0.5 || v.a > 100) : near ? v.a > 135 : v.a > 90;
  return {S: S2, E: E2, H: H2, z: -S[0] * v.s, behind: wipe > 0, wipe, keep: sg > 0 ? [e, 3000] : [-3000, -e], rest, near, mirror};
};

/** a FAR eye narrower than this (1 = the front view) is a scratch at the far edge of a turned face, not an eye: it is not
 *  drawn. So the far eye is in sight up to about 39 degrees. */
export const EYE_MIN_W = 0.4;
/** the NEAR eye stays longer: in a side view it is 0.58 wide and it is the only eye there is. It goes when the face has
 *  turned away, at about 106 degrees (at 108 it was a slit with a dot for a brow). (With the far eye's rule it went at
 *  100, and fresh eyes saw "no eye at all, just a blank patch of skin" on a woman at 100 degrees.) */
export const EYE_MIN_NEAR = 0.28;
/** is this eye drawn on a turned head? `w` is its own width, `wOther` the other eye's (the far eye is the narrower one) */
export const eyeShown = (w: number, wOther: number): boolean => w >= (w < wOther ? EYE_MIN_W : EYE_MIN_NEAR);
const eyeAt = (min: number) => (Math.acos(min * Math.cos(Math.PI / 6)) * 180) / Math.PI;
/** the two angles of the head at which an eye leaves the picture: the far eye (about 39.7 degrees), the near eye (about 106.0) */
export const EYE_LEAVES: [number, number] = [eyeAt(EYE_MIN_W) - 30, eyeAt(EYE_MIN_NEAR) + 30];
/** TURNED VIEWS: a turned person's head still lives. The small turn of own life is added to the HEAD's angle (18 degrees
 *  for a full unit), the body keeps its angle. Past 110 degrees it fades and from 145 it is off: from behind a head that
 *  turns would bring an ear round through the hair, so there a person shows life by breath, tilt and arms.
 *  The small turn never carries the head ACROSS an angle where an eye leaves or comes back: a head that drifts there
 *  (a person held at 38 degrees) would make the far eye blink in and out. */
export const solidHeadLife = (yaw: number, bodyYaw: number | undefined, turn: number): {yaw: number; bodyYaw: number} => {
  const a = Math.abs(yaw), u = Math.max(0, Math.min(1, (145 - a) / 35)), k = u * u * (3 - 2 * u), sg = yaw < 0 ? -1 : 1;
  let ay = (yaw + turn * 18 * k) * sg;
  for (const T of EYE_LEAVES) ay = a < T ? Math.min(ay, Math.max(a, T - 0.5)) : Math.max(ay, Math.min(a, T + 0.5));
  return {yaw: Math.max(-180, Math.min(180, ay * sg)), bodyYaw: bodyYaw ?? yaw};
};

/* ---------------- legs and feet ---------------- */
/** how far apart the feet stand (each side of the middle), how far the toes point out, where the ankle is against the body */
export const FOOT_X = 46, FOOT_SPLAY = 30, FOOT_Z = 10;
export type SolidFoot = {x: number; dy: number; half: number; toe: number; near: boolean; d: number; heel: number};
/** ONE FOOT OF A TURNED BODY, standing. `side` -1 = the picture's left in the front view. The shoe is drawn from the side
 *  when it points across the picture (long), and short when it points at us or away. `toe` = which way it points in the
 *  picture; `heel` 0..1 = how much we see it from behind. The far foot stands a little higher in the picture (`dy` < 0). */
export const solidFoot = (v: SolidView, side: number, o: {fwd?: number; splay?: number; /** a walk IN DEPTH: where the foot is in the picture, from the body's middle (x) and from the ground line (y); then `fwd` is not read */ sx?: number; sy?: number} = {}): SolidFoot => {
  if (o.sx !== undefined) {
    const X0 = side * FOOT_X, al0 = (v.deg + side * (o.splay ?? FOOT_SPLAY)) * D, across0 = Math.sin(al0), d0 = FOOT_Z * v.c - X0 * v.s;
    const heel0 = sm((-Math.cos(al0) - 0.2) / 0.6);
    return {x: X0 * v.c + FOOT_Z * v.s + o.sx, dy: o.sy ?? 0, half: 16 + 24 * Math.pow(Math.abs(across0) * (1 - 0.5 * sm((-Math.cos(al0) - 0.6) / 0.3)), 0.8), toe: across0 >= 0 ? 1 : -1, near: (o.sy ?? 0) > 0 || ((o.sy ?? 0) === 0 && d0 >= 0), d: (o.sy ?? 0) * 10 + d0 * 0.01, heel: heel0};
  }
  const X = side * FOOT_X, Z = FOOT_Z + (o.fwd ?? 0);
  const al = (v.deg + side * (o.splay ?? FOOT_SPLAY)) * D;          // the foot's own direction against the view
  const across = Math.sin(al), away = -Math.cos(al);
  const d = Z * v.c - X * v.s;
  // (seen from behind a foot is its HEEL: short and level. With the full length of a toe that points out, the two shoes of a
  // person who walks away read as two side views that point apart: fresh eyes, 2026-12-26)
  const heel = sm((away - 0.2) / 0.6);
  return {x: X * v.c + Z * v.s, dy: -0.055 * (FOOT_X - d) + 0.055 * FOOT_X, half: 16 + 24 * Math.pow(Math.abs(across) * (1 - 0.5 * sm((away - 0.6) / 0.3)), 0.8), toe: across >= 0 ? 1 : -1, near: d >= 0, d, heel};
};

/* ---------------- the head ---------------- */
/** how much deeper than wide a head is, seen from the side (a real head is about 1.3 times; ours is drawn tall and narrow
 *  in the front view, so in profile it is given back the depth a skull has) */
export const HEAD_DEEP = 1.16;
/** the head's width in the picture against the front view, at this angle */
export const headWide = (v: SolidView): number => Math.sqrt(v.c * v.c + HEAD_DEEP * HEAD_DEEP * v.s * v.s);
/** how far the head stands in front of the body's middle line (the neck leans forward), in rig units */
export const headForward = (v: SolidView): number => 15 * v.s;

/** which way a person faces, in plain words, as an angle. THREE QUARTERS is 34 degrees: up to about 38 both eyes are whole
 *  and the far side of the hair or veil stays on the head; from 40 to 70 the far side breaks up (looked at, 2026-12-26) */
export type Facing = number | 'front' | 'right' | 'left' | 'away' | 'threeQuarterRight' | 'threeQuarterLeft' | 'awayRight' | 'awayLeft';
export const FACING_DEG: Record<Exclude<Facing, number>, number> = {front: 0, threeQuarterRight: 34, right: 90, awayRight: 138, away: 180, awayLeft: -138, left: -90, threeQuarterLeft: -34};
/** (the back view keeps the side it was reached from: a person who turns LEFT to -180 stays the mirror picture of one who
 *  turns right to 180, so nothing flips on the last frame of a turn) */
export const facingDeg = (f: Facing): number => {
  const n = typeof f === 'number' ? f : Object.prototype.hasOwnProperty.call(FACING_DEG, f) ? FACING_DEG[f] : NaN;
  // a number that is no number, or a word that is not in the list: the front view, said out loud (it drew a head with no body)
  if (!Number.isFinite(n)) { console.warn(`turned: "${String(f)}" is not an angle and not one of ${Object.keys(FACING_DEG).join(', ')}. Drawn from the front.`); return 0; }
  const w = wrap180(n); return w === -180 && n > 0 ? 180 : w;
};

/* ---------------- the head: hairline, forelock, beard ---------------- */
const HR = 125, HY = -545;
const tableAt = (T: P2[], x: number): number => {
  if (x <= T[0][0]) return T[0][1];
  for (let i = 1; i < T.length; i++) if (x <= T[i][0]) return mix(T[i - 1][1], T[i][1], (x - T[i - 1][0]) / (T[i][0] - T[i - 1][0]));
  return T[T.length - 1][1];
};
/** THE HAIRLINE of a turned head, as "how far round the head from the nose the hair begins" at each height (dy from the
 *  head's centre). The first turned head used ONE angle for every height, so the hair ended along a straight line from the
 *  crown to the jaw: a helmet. A hairline comes FORWARD at the top (the forehead), goes back at the temple, comes down in
 *  front of the ear, and under the ear it goes back to the nape.
 *  'short' = short hair, a bald crown with hair at the sides; 'long' = hair that hangs past the ears. */
const HAIRLINE: Record<'short' | 'long', P2[]> = {
  short: [[-125, 50], [-100, 54], [-70, 66], [-40, 77], [-10, 83], [12, 86], [30, 89], [44, 96], [58, 104], [75, 110], [90, 119], [100, 130], [112, 150], [130, 164]],
  // (below the ear long hair goes BACK to the nape and falls behind the shoulder. With one angle for every height it came
  // straight down in front of the near shoulder, and with the back drawing's straight outer edge that was a slab from the
  // crown to the chest: hair as a box, the one thing the owner never wants)
  long: [[-125, 56], [-100, 60], [-70, 68], [-40, 74], [-15, 76], [96, 76], [130, 112], [180, 119], [240, 123], [400, 123]],
};
/** the cut between the front drawing of the hair and the back drawing, as a polygon in head coordinates (the solid turn's
 *  version of `hairCut` in Turnaround.ts: the same line, but with the hairline's own shape). `base` = the one angle the
 *  first version uses for this hair (84 short, 76 long): near the front view the two are the same line. */
export const solidHairCut = (a: number, s: number, kind: 'short' | 'long', base: number, o: {grow?: number; /** the hair on the back is drawn by `solidHairFall`: the back drawing is only the skull, so nothing is cut at the back */ sheet?: boolean} = {}): string => {
  // the hairline's own shape comes in between 32 and 70 degrees and goes out again between 120 and 165: in the front view
  // and in the back view the cut is the plain one (there it lies off the head)
  const T = HAIRLINE[kind], shaped = sm((a - 32) / 38) * (1 - sm((a - 120) / 45)), grow = o.grow ?? 0;
  const pts: P2[] = [];
  for (let y = HY - HR - 80; y <= HY + HR + 340; y += 6) {
    // (long hair's way back to the nape, below the ear, fades out again past the side view: from behind it is all hair)
    const dy = y - HY, tab = kind === 'long' && dy > 96 ? base + (tableAt(T, dy) - base) * (1 - sm((a - 112) / 20)) : tableAt(T, dy), ang = a - mix(base, tab, shaped);
    const unit = (ang >= 90 ? 1 : ang <= -90 ? -1 : Math.sin(ang * D)) + 2.2 * sm((ang - 52) / 40) - 0.6 * (1 - sm(a / 22));
    let rho = Math.sqrt(Math.max(0, (HR + 14) * (HR + 14) - dy * dy));
    if (dy > 96) rho = Math.max(rho, 62 + Math.min(52, (dy - 96) * 0.5));
    rho = Math.max(rho, 30);
    const off = Math.max(0, unit - 0.92) * 900 + Math.min(0, unit + 0.92) * 900;
    pts.push([s * (unit * rho + off + grow), y]);
  }
  const far = -s * 900;
  // LONG HAIR SEEN FROM THE SIDE lies on the back: under the skull its outer edge comes in to the nape and then follows the
  // back (the back drawing alone hangs straight down from the widest point of the skull, a hand's width behind the body).
  // Only round the side view; from behind the hair keeps its full width.
  const wb = kind === 'long' && !o.sheet ? sm((a - 50) / 25) * (1 - sm((a - 100) / 25)) : 0;
  const back: P2[] = [];
  if (wb > 0) for (let y = HY + HR + 340; y >= HY + 30; y -= 6) {
    const dy = y - HY, xb = dy < 170 ? mix(-150, -118, sm((dy - 30) / 140)) : Math.min(-100, -118 + (dy - 170) * 0.11);
    back.push([s * mix(-150, xb, wb), y]);
  }
  return [...pts, ...back, ...(wb > 0 ? [[far, HY + 30] as P2] : [[far, HY + HR + 340] as P2]), [far, HY - HR - 80] as P2].map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(' ');
};

/** LONG LOOSE HAIR THAT LIES ON THE BACK, as ONE SHEET seen at the body's angle. From behind it has its full width and is
 *  narrower than the shoulders; from the side it is a narrow band that leaves the skull, comes in to the nape and follows
 *  the back; from the front only its edge shows behind the neck. It gets narrower toward its end and ends in uneven
 *  strands. (Before, the back drawing of the head was used at every angle: a curtain as wide as the head with a level end,
 *  which from the side stood behind the body as a board. Fresh eyes named it on three pictures: "a flat, stiff slab".)
 *  `len` = how far below the head's centre the longest strand ends, in the head's own units. `y0` = the height at which
 *  the hair leaves the skull. `over` = the sheet is in front of the body (seen from behind); else it is drawn before the body. */
/** (how wide the sheet is across the back, and how far behind the body's middle its outside lies, at each height of the BODY) */
const FALL_W: P2[] = [[-470, 84], [-430, 78], [-390, 72], [-340, 64], [-280, 56], [-210, 50]];
const FALL_Z: P2[] = [[-470, -100], [-430, -94], [-390, -93], [-340, -91], [-280, -85], [-210, -80]];
/** (seen from the side: how far in toward the neck the hair reaches at the nape, and how much of that at each angle) */
const FALL_NAPE = -22;
export const fallSide = (S: number): number => sm((S - 0.8) / 0.15);
/** the round of hair on the skull, as it lies in the BODY's coordinates (the head is smaller on a grown body, sits on a
 *  neck and leans forward): its centre, its two half-widths in the picture, and its half-width seen from behind */
export type HairBall = {cx: number; cy: number; rx: number; ry: number; rx0: number};
export const solidHairFall = (v: SolidView, h: HairBall, o: {len?: number} = {}): {d: string; strands: string[]; edgeL: string; edgeR: string; over: boolean; y0: number} => {
  const len = o.len ?? 244, S = Math.abs(v.s), sg = v.s < 0 ? -1 : 1, k = h.ry / 131, cx = sg * h.cx;
  const y0 = h.cy + 0.46 * h.ry;                                       // where the hair leaves the skull
  const wAt = (y: number) => mix(0.888 * h.rx0, tableAt(FALL_W, y), sm((y - y0) / (0.9 * h.ry)));
  const hw0 = 0.888 * h.rx;                                            // the skull's half-width in the picture at that height
  const at = (y: number, u: number): number => wAt(y) * u * v.c + tableAt(FALL_Z, y) * (1 - 0.3 * u * u) * S;
  const ext = (y: number): [number, number] => {
    let lo = 1e9, hi = -1e9;
    for (let u = -1; u <= 1.0001; u += 0.25) { const x = at(y, u); lo = Math.min(lo, x); hi = Math.max(hi, x); }
    // where it leaves the skull its edges are the skull's own edges AT THAT HEIGHT; from there each edge goes over to the
    // back in one smooth line (following the skull's round further down made it go in at the nape and out again: a shelf)
    const w = sm((y - y0) / (0.8 * h.ry));
    const L = mix(cx - hw0 + 2, lo - 4, w), R0 = mix(Math.min(hi + 4, cx + hw0 - 2), hi + 4, w);
    // SEEN FROM THE SIDE the hair lies on the nape and on the upper back: its inner edge reaches in to the neck from where it
    // leaves the skull down to the shoulders, so it is widest at the top and no background shows between hair and neck
    // (second repair round: "a separate flat brown strip, like a plank or strap"). The body and the head lie over that part.
    const R = mix(R0, Math.max(R0, FALL_NAPE), fallSide(S) * (1 - sm((y + 432) / 44)));
    return [L, Math.max(R, L + 12)];
  };
  const yEnd = h.cy + (len - 28) * k, L: P2[] = [], R: P2[] = [];
  for (let y = y0; y < yEnd; y += 8) { const e = ext(y); L.push([e[0], y]); R.push([e[1], y]); }
  const eE = ext(yEnd), W = eE[1] - eE[0], kt = Math.min(1, W / 96) * k;
  // the end: uneven strands (the narrow band of a side view ends in one soft point)
  const tips: P2[] = W > 44
    ? ([[0, 0], [0.15, 18], [0.3, 8], [0.48, 28], [0.64, 12], [0.83, 22], [1, -2]] as P2[]).map(([f, dr]) => [eE[0] + W * f, yEnd + dr * kt] as P2)
    : ([[0, 0], [0.42, 20 * k], [1, 2]] as P2[]).map(([f, dr]) => [eE[0] + W * f, yEnd + dr] as P2);
  const P = (q: P2) => `${(sg * q[0]).toFixed(1)} ${q[1].toFixed(1)}`;
  // (the first piece of each side edge, where the hair leaves the skull: it is drawn once more on top, because the colour that
  // covers the skull's lower line also covered these few units and left a hole in the outline)
  const nE = Math.max(2, Math.ceil((0.62 * h.ry) / 8)), edge = (q: P2[]) => `M ${q.slice(0, nE).map(P).join(' L ')}`;
  const edgeL = edge(L), edgeR = R[0][0] > cx + hw0 - 4 ? edge(R) : '';   // (only where that edge begins on the skull's own rim)
  const d = `M ${[...L, ...tips, ...R.reverse()].map(P).join(' L ')} Z`;
  const strands = W > 56 ? [-0.42, 0.3].map((u, i) => { const pts: P2[] = []; for (let y = y0 + 0.5 * h.ry; y <= yEnd + (i ? 8 : 14) * kt; y += 16) pts.push([at(Math.min(y, yEnd), u), y]); return `M ${pts.map(P).join(' L ')}`; }) : [];
  return {d, strands, edgeL, edgeR, over: v.c < 0, y0};
};

/** THE FORELOCK. The front drawing of the hair is kept behind a line that moves in from the face side (as in `frontHair`
 *  of Turnaround.ts). There the top of the hair was then cut LEVEL, which left a pointed bill of hair sticking out over the
 *  forehead from 60 degrees on. Here the hair over the forehead ends along a line that leans back like a hairline, so the
 *  hair's front end lies on the skull. Near the front view it keeps what the old clip keeps. */
export const solidFrontHair = (a: number, s: number): {clip: string; line: string; on: number; wipe: number; backR: number; topR: number; topC: number} => {
  const k = sm((a - 15) / 45);
  const xf = HR + 90 - 156 * k, xd = Math.min(xf, mix(HR + 90, 44, sm((a - 24) / 14)));
  const xl = -(HR + 130) + 132 * sm((a - 60) / 60);
  const yA = HY - 58, phi = mix(90, 38, sm((a - 20) / 45)) * D, dx = Math.sin(phi), dy = -Math.cos(phi);
  const P = (x: number, y: number) => `${(s * x).toFixed(1)},${y.toFixed(1)}`;
  return {
    clip: [P(xl, 600), P(xl, -2400), P(xf + 1500 * dx, Math.min(-2400, yA + 1500 * dy)), P(xf + 1500 * dx, yA + 1500 * dy), P(xf, yA), P(xf, HY + HR - 6), P(xd, HY + HR + 26), P(xd, 600)].join(' '),
    // no ink line along this cut: on a high forehead it lay on bare skin, as a stray stroke by the brow
    line: '', on: 0,
    // past profile the front drawing of the hair is taken away from the face side: by 150 degrees none of it is left
    // (a tuft of it stood out past the back of the head in the back view)
    wipe: mix(300, -190, sm((a - 95) / 55)),
    // on the side that has turned to the back, the front drawing is kept only inside this circle round the head: a tuft or
    // a hanging lock of the front view does not stand out past the back of the head
    backR: mix(460, HR + 4, sm((a - 28) / 32)),
    // and over the top of the head it is kept inside a second circle whose centre lies toward the face (`topC`): the front
    // drawing's taller dome of hair thins out toward the back and runs into the back drawing's outline, with no step
    topR: mix(700, 148.5, sm((a - 28) / 32)), topC: 40,
  };
};

/** A BEARD SEEN FROM THE SIDE. The first turned beard was the front drawing squeezed: a strip hanging from the chin. From
 *  the side a beard runs along the jaw from in front of the ear to the chin, stands out under the lower lip, and hangs to
 *  a point in front of the chest; its back edge leans from the jaw's corner forward to that point.
 *  `len` = how far it hangs below the chin (rig units: short 52, full 60, medium 117, forked 162, long 190, pointed 212).
 *  Returned in head coordinates for a face that looks to +x; the caller mirrors by `s`.
 *  HOW IT COMES IN (no frame swaps a drawing): `reveal` = it is uncovered from the chin backward between 42 and 70 degrees;
 *  `oldKeep` = the squeezed front drawing is then taken away from the chin backward between 70 and 88; past 90 the shape
 *  narrows with the sine of the angle (`kx`), and its hanging part goes behind the body (`topKeep`, `behind`). */
export const profileBeard = (a: number, len: number, kind: 'round' | 'point' | 'fork' = 'round'): null | {
  d: string; lines: string[]; ax: number; bx: number; axB: number; bxB: number; reveal: number; oldKeep: number; topKeep: number; behind: boolean; chinY: number;
} => {
  if (len < 30 || a < 40 || a > 172) return null;
  const tipY = HY + 93 + len, xt = mix(102, 84, cl(len / 200)), w = mix(26, 34, cl(len / 200));
  const f = (x: number, y: number) => `${x.toFixed(1)} ${y.toFixed(1)}`;
  // from the sideburn along the cheek to under the lip, down the front, round the tip, up the back to the jaw's corner
  const front = `M ${f(4, HY + 26)} C ${f(30, HY + 52)}, ${f(62, HY + 70)}, ${f(88, HY + 76)} Q ${f(104, HY + 80)} ${f(113, HY + 91)} C ${f(124, HY + 104)}, ${f(122, HY + 100 + len * 0.3)}, ${f(xt + 14, tipY - len * 0.32)}`;
  const tip = kind === 'point'
    ? `Q ${f(xt + 8, tipY - 8)} ${f(xt - 2, tipY + 6)} Q ${f(xt - 14, tipY - 16)} ${f(xt - w + 2, tipY - len * 0.42)}`
    : kind === 'fork'
      ? `Q ${f(xt + 12, tipY - 6)} ${f(xt + 3, tipY + 2)} L ${f(xt - 7, tipY - 18)} L ${f(xt - 17, tipY + 1)} Q ${f(xt - w - 2, tipY - 12)} ${f(xt - w, tipY - len * 0.4)}`
      : `Q ${f(xt + 10, tipY - 4)} ${f(xt - 4, tipY + 1)} Q ${f(xt - w + 2, tipY)} ${f(xt - w, tipY - len * 0.36)}`;
  const back = `C ${f(xt - w - 8, HY + 128 + len * 0.2)}, ${f(34, HY + 122)}, ${f(20, HY + 100)} Q ${f(4, HY + 74)} ${f(-4, HY + 40)} Q ${f(-4, HY + 28)} ${f(4, HY + 26)} Z`;
  const lines = [0.38, 0.68].map((u) => `M ${f(mix(30, 100, u), HY + 86 + 10 * u)} Q ${f(mix(40, 112, u), HY + 100 + len * 0.4)} ${f(xt - w * (1 - u) + 2, tipY - len * 0.16 - 6)}`);
  return {
    d: `${front} ${tip} ${back}`, lines,
    // the shape is drawn for the profile. At other angles it is stretched between two places that turn with the head: the
    // front of the chin (119 in profile) and the sideburn in front of the near ear (8 in profile, by the far ear's side at 45)
    ...(() => { const F = a <= 90 ? 119 : 119 * Math.max(0, Math.sin(a * D)), xs = 0.95 * HR * Math.sin((a - 86) * D), bx = Math.max(0.02, (F - xs) / 110.7), bxB = Math.max(bx, 0.62); return {ax: F - 119 * bx, bx, axB: F - 119 * bxB, bxB}; })(),
    // (`axB`, `bxB`: the copy BEHIND the body keeps a beard's real width: a beard is as deep as it is wide, and the body hides
    // what lies on the chest. The copy on the face narrows between the ear and the chin)
    // uncovered from the chin backward (42 to 70 degrees); past 118 the part on the jaw is covered again (gone by 142:
    // from behind, the head hides the cheek)
    reveal: Math.max(mix(130, -160, sm((a - 42) / 28)), mix(-160, 260, sm((a - 118) / 24))),
    oldKeep: mix(190, -170, sm((a - 70) / 18)),
    topKeep: mix(-220, 220, sm((a - 100) / 25)),
    behind: a > 95,
    chinY: HY + 118,
  };
};
