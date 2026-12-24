/* TRUE TURNAROUND — the maths behind the opt-in `yaw` prop of <Person> (Ultra T05 part 1, 2026-12-18).

   yaw = how far the whole figure has turned, in degrees. 0 = facing us, +90 = profile with the face pointing screen-right,
   180 = seen from behind. Negative = the other way.

   ONE continuous model from 0° to 180°, so a slow turn has no frame where the drawing is swapped:
     0–40°    the rig's approved 3/4 head (`turnMode="threeQuarter"`), unchanged.
     40–180°  the same head keeps turning:
              · the face (eyes, brows, nose, mouth) slides to the front edge and narrows; each eye and brow is hidden when its
                own side of the ball has turned out of sight (the far eye near 57°, the near eye near 120°);
              · the front of the face grows out of the ball as a real profile line: brow, nose, lips, chin;
              · the BACK-VIEW art of the hair, headcloth or mantle is laid over the head, cut along the hairline in front of
                the ear. That cut is a meridian of the ball, so it sweeps across the head as the head turns and has covered
                everything by about 160°. At 180° the head is exactly the back view;
              · the ears travel across the ball (the near ear is in the middle of the head in profile).
     body     narrows to its side width, the far arm goes behind it, and each arm is turned in 3D: the part of an arm that was
              foreshortened toward the camera in the front view swings out to the front in profile.
     `yawStyle="clean"` on <Person> (opt-in, 2026-12-24) is the second pass at a body that STANDS turned: the far arm
              (see `yawArm`), the cut of a turned beard and the face opening of a veil (both in Person.tsx).

   Everything here is a pure function of the angle. Nothing in this file is used unless `yaw` is passed. */

export type P2 = [number, number];
const HR = 125, HY = -545;
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sm = (x: number) => { const u = cl(x); return u * u * (3 - 2 * u); };
const mix = (a: number, b: number, u: number) => a + (b - a) * u;
const D = Math.PI / 180;

export type YawFrame = {
  deg: number; a: number; s: number; rad: number;
  /** 0 at 40°, 1 at 90° (not clamped above) */
  ex: number; ex1: number;
  /** the body is seen from behind */
  back: boolean;
  /** width of the body compared with the front view (a body is about 0.7 as deep as it is wide) */
  bodyW: number;
  /** face group: x shift and x squeeze */
  faceTx: number; faceGx: number;
  /** how much of the profile line (brow, nose, lips, chin) has grown out of the ball, 0..1 */
  p: number;
  /** the drawn nose inside the face fades as the profile nose takes over */
  noseIn: number;
  /** beard: centre shift (inside the beard drawing) and squeeze toward the front edge */
  beardOff: number; beardK: number; beardOn: boolean; beardPivot: number;
  /** head sits a little forward of the body in profile */
  headFwd: number;
};

export const yawFrame = (yaw: number): YawFrame => {
  const deg = cl(yaw, -180, 180), a = Math.abs(deg), s = deg < 0 ? -1 : 1;
  const ex = (a - 40) / 50, ex1 = cl(ex);
  const past = Math.max(0, a - 90);
  const c = Math.cos(a * D), sn = Math.sin(a * D);
  return {
    deg, a, s, rad: deg * D, ex, ex1,
    back: a > 90,
    bodyW: Math.sqrt(c * c + 0.62 * 0.62 * sn * sn),
    faceTx: s * (a <= 40 ? (a / 40) * 68 : 68 + 32 * ex1 + past * 0.9),
    faceGx: a <= 40 ? 1 - 0.3 * (a / 40) : Math.max(0.3, 0.7 - 0.38 * ex1),
    p: sm((a - 40) / 40) * (1 - sm((a - 100) / 36)),
    noseIn: 1 - sm((a - 48) / 24),
    beardOff: s * (a <= 40 ? (a / 40) * 68 : mix(68, 79.5, ex1)),
    beardK: 1 - 0.45 * ex1 - 0.43 * sm(past / 45),
    beardOn: a < 132,
    beardPivot: s * HR * (1 - 0.22 * sm(past / 45)),
    headFwd: s * 9 * sn,
  };
};

/** how wide an eye or brow on one side is drawn (1 = front view), and whether it has turned out of sight.
 *  Each eye sits about 30° to its side of the nose on the ball. side +1 = the screen-right eye. */
export const yawEye = (f: YawFrame, side: number): {w: number; ky: number; vis: boolean} => {
  const th = f.rad, ph = 30 * D;
  const cs = Math.cos(th + side * ph);
  return {w: Math.max(0.03, Math.min(1.06, cs / Math.cos(ph))), ky: 1 - 0.05 * Math.sin(th) * side, vis: cs > 0.03};
};

const circX = (dy: number) => Math.sqrt(Math.max(0, HR * HR - dy * dy));

/** a smooth curve through points (Catmull-Rom as cubic Béziers) */
const curve = (pts: P2[]): string => {
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1: P2 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: P2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C ${c1[0].toFixed(1)} ${c1[1].toFixed(1)}, ${c2[0].toFixed(1)} ${c2[1].toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
};

/** THE PROFILE LINE: the front of the face on the turned side, from the forehead down round the chin and back under the jaw.
 *  At p = 0 it is the ball with the rig's small 3/4 cheek bulge; at p = 1 it is a full profile.
 *  [dy from the head centre, x of the full profile]. `nose` = how far this nose sticks out (dot 0.75, button 0.85, long 1.1, hook 1.2).
 *  `chin` 0..1: a bearded chin is hidden, so it only needs a little. */
export const profilePath = (f: YawFrame, nose = 1, chin = 1, jaw = 0): {line: string; fill: string; pts: P2[]; mouth: string | null} => {
  const tip = 126 + 20 * nose;
  const J = Math.max(0, Math.min(1, jaw));
  // the mouth line is at dy 76, where the rig's front-view mouth is drawn. `jaw` 0..1 (speech): the lower lip and chin swing
  // down and a little back about the jaw hinge by the ear, and the corner of the mouth goes back into the face.
  const dn = 11 * J, bk = 4 * J;
  const prof: [number, number][] = [
    [-98, circX(-98)], [-72, 105], [-44, 120], [-26, 127.5], [-8, 123], [10, 131], [26, tip], [36, tip - 6], [45, 120.5],
    [58, 123.5], [70, 121.5], [76 + dn * 0.45, 116 - 15 * J], [82 + dn, 119.5 - bk], [89 + dn, 111 - bk], [99 + dn, 103 + 8 * chin - bk],
    [109 + dn * 0.8, 89 + 8 * chin - bk], [117 + dn * 0.45, 62 + 7 * chin - bk * 0.5], [122, 34 + 3 * chin], [124, circX(124)],
  ];
  const pts: P2[] = prof.map(([dy, px]) => {
    const base = circX(dy) + (dy > -6 && dy < 88 ? 4 * Math.min(1, f.a / 40) * Math.sin((Math.PI * (dy + 6)) / 94) : 0);
    return [f.s * mix(base, px, f.p), HY + dy] as P2;
  });
  const line = curve(pts);
  // the fill reaches back inside the ball so it covers the ball's own outline behind the new edge
  const inner: P2[] = prof.map(([dy]) => [f.s * (circX(dy) - 20), HY + dy] as P2).reverse();
  const fill = `${line} L ${inner.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(' L ')} Z`;
  // the dark of the open mouth: the gap between the lips, seen from the side (drawn UNDER the skin, it shows only in the gap)
  const mouth = J > 0.06 && f.p > 0.35 ? [pts[10], pts[11], pts[12]].map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(' ') : null;
  return {line, fill, pts, mouth};
};

/** THE HAIRLINE CUT: everything on the far side of this line (away from the face) shows the BACK-VIEW art.
 *  `phiH` = how far round the head the hairline sits, in degrees from the nose (short hair ≈ 84: just in front of the ear;
 *  long hair ≈ 76; a cloth that frames the face ≈ 62). The line is that meridian of the ball seen at this angle, so in the
 *  front view it lies on the far edge (nothing shows) and it has passed the front edge by about 160°.
 *  Returns the polygon's points in head coordinates.
 *  `fromFront`: for hair that hangs BEHIND the body in the front view: it is taken away from the face side as the head
 *  turns (the same line, but everything is kept until about 20°). */
export const hairCut = (f: YawFrame, phiH: number, fromFront = false, faceSide = false, grow = 0): string => {
  const ang = f.a - phiH;                                   // the hairline's own angle from the view axis
  let unit = (ang >= 90 ? 1 : Math.sin(ang * D)) + 2.2 * sm((ang - 52) / 40) - 0.6 * (1 - sm(f.a / 22));
  if (fromFront) unit = mix(1.7, unit, sm((f.a - 12) / 40));
  if (faceSide) unit -= 1.6 * (1 - sm((f.a - 8) / 30));     // near the front view nothing that hangs on the far shoulder is cut
  const pts: P2[] = [];
  for (let y = HY - HR - 80; y <= HY + HR + 340; y += 9) {
    const dy = y - HY;
    let rho = Math.sqrt(Math.max(0, (HR + 14) * (HR + 14) - dy * dy));
    if (dy > 96) rho = Math.max(rho, 62 + Math.min(52, (dy - 96) * 0.5));   // neck, then shoulders: hanging hair and cloth
    rho = Math.max(rho, 30);
    // once the hairline has passed the edge of the head the cut moves right off the figure (no notch where the neck is narrower)
    const off = Math.max(0, unit - 0.92) * 900 + Math.min(0, unit + 0.92) * 900;
    pts.push([f.s * (unit * rho + off + grow), y]);     // `grow`: the same cut moved toward the face (for the ink line along it)
  }
  const far = (faceSide ? 1 : -1) * f.s * 900;   // `faceSide`: the other half instead (what is still in front of the hairline)
  return [...pts, [far, HY + HR + 340] as P2, [far, HY - HR - 80] as P2].map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(' ');
};

/** THE FRONT HAIRLINE. The front-view hair (fringe, the two curtains of long hair, the frame of a headcloth) is drawn for a
 *  face that looks at us. As the head turns, the curtain on the far side goes out of sight behind the face, and the
 *  forehead shows at the front edge. So the front-view art is kept only (a) behind a vertical line that moves in from the
 *  face-side edge and (b) above a line that rises toward the front edge. `line` is that rising edge, to be inked. */
export const frontHair = (f: YawFrame): {clip: string; line: string; on: number} => {
  const k = sm((f.a - 15) / 45);
  const xf = HR + 90 - 156 * k;                     // the far curtain is cut behind this line
  const xd = Math.min(xf, mix(HR + 90, 44, sm((f.a - 24) / 14)));   // below the chin the cut sweeps across quickly: a hanging end of cloth is there or gone, not a sliver
  const xl = -(HR + 130) + 132 * sm((f.a - 60) / 60); // near the back view nothing of the front hair may stick out behind
  const yA = HY - 58, yB = HY - 58 - 44 * k;        // hairline height at the cut and at the front of the forehead
  const xk = xf + 22;                               // the hairline climbs quickly from the temple, then runs level
  const P = (x: number, y: number) => `${(f.s * x).toFixed(1)},${y.toFixed(1)}`;
  return {
    clip: [P(xl, 600), P(xl, -2400), P(900, -2400), P(900, yB - 6), P(xk, yB), P(xf, yA), P(xf, HY + HR - 6), P(xd, HY + HR + 26), P(xd, 600)].join(' '),
    line: `M ${(f.s * xf).toFixed(1)} ${yA.toFixed(1)} Q ${(f.s * (xf + 4)).toFixed(1)} ${(yB + 4).toFixed(1)} ${(f.s * xk).toFixed(1)} ${yB.toFixed(1)} L ${(f.s * (HR + 12)).toFixed(1)} ${(yB - 1).toFixed(1)}`,
    on: sm((f.a - 38) / 22) * (1 - sm((f.a - 118) / 30)),
  };
};

/** the two ears, each riding on the ball 100° round from the nose. `near` = the ear on the side that turns toward us: it
 *  comes out from behind the head, crosses the middle of the head just after profile and ends at the face-side edge in the
 *  back view. `far` peeks out behind the head only close to the front view and close to the back view.
 *  `k` = size (the rig's front view shows no ears, so they grow in over the first few degrees);
 *  `reveal` 0..1 = how far the near ear has come round in front of the head. */
export const yawEars = (f: YawFrame): {near: {x: number; rx: number; k: number; reveal: number}; far: {x: number; rx: number; k: number}} => {
  const grow = sm((f.a - 4) / 14);
  return {
    near: {x: f.s * (HR + 3) * Math.sin((f.a - 100) * D), rx: 17 + 5 * sm((f.a - 40) / 40) * (1 - sm((f.a - 120) / 50)), k: grow, reveal: sm((f.a - 14) / 24)},
    far: {x: f.s * (HR + 3) * Math.sin((f.a + 100) * D), rx: 17, k: f.a < 90 ? grow * (1 - sm((f.a - 20) / 20)) : sm((f.a - 150) / 20)},
  };
};

/** turn one solved arm with the body. The front view only knows x and y; the missing depth of each bone is what its drawn
 *  length is short of its real length, and that depth points toward the camera (a gesture is made in front of the body). */
/** `clean`: how far the far arm lies in FRONT of the shoulder line, in rig units (see `yawArm`) */
export const FAR_OUT = 30;
export const yawArm = (f: YawFrame, S: P2, A: {E: P2; H: P2}, l1: number, l2: number, swing = 0, clean = false): {S: P2; E: P2; H: P2; z: number; behind: boolean; wipe: number; keep: [number, number]} => {
  const d1 = Math.hypot(A.E[0] - S[0], A.E[1] - S[1]), d2 = Math.hypot(A.H[0] - A.E[0], A.H[1] - A.E[1]);
  // `swing` (Ultra T13): a walking arm swings along the body's own forward axis (+ = ahead). The elbow leads less than the
  // hand, and bends a little more on the forward swing.
  const z1 = Math.sqrt(Math.max(0, l1 * l1 - d1 * d1)) + swing * 0.46, z2 = z1 - swing * 0.46 + Math.sqrt(Math.max(0, l2 * l2 - d2 * d2)) + swing * (swing > 0 ? 1.12 : 0.92);
  const c = Math.cos(f.rad), s = Math.sin(f.rad);
  const R = (p: P2, z: number): P2 => [p[0] * c + z * s, p[1]];
  const far = -S[0] * s < -1e-6;
  // `clean` (opt-in, 2026-12-24): THE FAR ARM OF A BODY THAT STANDS TURNED. The first pass (below) wipes the far arm away
  // between 20° and 48°. That is right for a turn that passes through, and wrong for the main use of this look, a person
  // who STANDS turned 25° to 40° toward someone: the wipe is frozen half-way, and the far sleeve, cuff and hand are sliced by
  // a straight line with no outline, over the body and over a long beard (seen by an independent check of the first sample
  // picture, 32°). In a drawing an arm is not cut by a line: it is in front of the body, or it comes out from BEHIND the
  // body's own outline. So `clean` decides by where the far HAND is in the front view (`q`):
  //   the hand hangs or reaches OUTSIDE the body (q = 0): the arm is behind the body from 12° on (it changes over 2° to
  //     11.5°, where nobody stands turned: a person who stands turned is given 12° or more) and the body's own inked
  //     outline is the edge that hides it. Drawn behind the flat body
  //     at its own place it would be a sliver 6 units wide (the far shoulder comes in by the cosine, faster than the body
  //     narrows), so it lies FAR_OUT units in front of the shoulder line, on the front half of the body's side, where an arm
  //     hangs: about two thirds of it shows at 32°. The shift is FAR_OUT x sin(angle), so nothing jumps at 0°; it fades
  //     out from 55° to 90° (side-on the arm is behind the body whatever it does);
  //   the hand is OVER the body (q = 1: at the chest, at the belt, on a thing held in front): it is in front of the chest,
  //     and it stays in front, whole, until 55°; it is wiped from 55° to 75°, where few people stand and talk.
  // `q` changes over 8 units of hand travel at the body's edge, where half the hand is outside the body anyway.
  // A back view is as the first pass, except that the far arm stays behind the body until 168° (first pass: 132°).
  const q = clean && far ? sm((Math.abs(S[0]) - 4 - Math.abs(A.H[0])) / 8) : 0;
  const zf = clean && far ? FAR_OUT * (1 - q) * (1 - sm((f.a - 55) / 35)) : 0;
  const S2 = R(S, zf), E2 = R(A.E, z1 + zf), H2 = R(A.H, z2 + zf);
  // THE FAR ARM goes behind the body as the figure turns side-on. It must not pop from "in front" to "behind", so between
  // about 20° and 48° (and the same near the back view) it is drawn in BOTH places, and the copy in front is wiped away from
  // its inner edge outward: `keep` = the x range of the front copy that is still shown, `wipe` 0..1 = how far that has gone.
  const m = Math.min(f.a, 180 - f.a);
  // `clean`, the hand outside the body: the edge crosses the arm at an EVEN pace from 2° to 11.5°, over a span that is
  // little more than the arm itself. The first version eased it over 3° to 9° across the first pass's wide span, so the
  // edge spent two thirds of those six degrees outside the arm and the whole arm went behind the body between 5° and 7°:
  // three frames of a slow turn, one frame of a quick one, seen as the arm blinking away (TurnedStandTest frames 240 to
  // 359, a man with a hanging far arm: 6,389 changed pixels in one frame against 2,700 in the frames before it).
  const even = Math.min(1, Math.max(0, (m - 2) / 9.5));
  const wipe = far ? (clean ? mix(even, sm((m - 55) / 20), q) : sm((m - 20) / 28)) : 0;
  const sg = Math.sign(S2[0]) || 1;
  const xs = [S2[0] * sg, E2[0] * sg, H2[0] * sg];
  const e = mix(Math.min(...xs) - 34, Math.max(...xs) + (clean ? 34 : 46), wipe);
  return {S: S2, E: E2, H: H2, z: -S[0] * s, behind: wipe > 0, wipe, keep: sg > 0 ? [e, 3000] : [-3000, -e]};
};
