/* THE RUNNING LEGS (shot S19, the feet insert), drawn from the side (owner 2026-12-22: "smooth out the lines on the legs that
   are shown running ... add the enhancement and fixes you think are needed").

   WHAT WAS WRONG: each shin was a straight tube with a square cut top, the foot was a second outlined shape (a black line
   across the ankle), and the foot's angle ignored the shin: on the trailing leg the toes lay back along the shin, which no
   ankle can do.

   NOW: one leg is ONE smooth limb, hip to ankle: the thigh comes down out of the robe, the knee is a bend in it (never a
   joint ball), the calf swells behind the shin and narrows to the ankle, and the foot is part of the same piece of skin
   (both outlines are inked first and both fills laid over them, so no line crosses the ankle). The foot's angle comes
   from the SHIN plus what an ankle can do: it lands heel first with the toes a little up, lies flat, rolls up onto the
   ball as the heel leaves, trails with the toes down behind him, and comes through with the toes lifting for the next
   strike. A planted foot stays where it struck.

   Everything is in metres in the lane's own side view (x along the lane, he runs toward -x; y up); the shot gives `S`,
   which turns such a point into the picture. */
import React from 'react';

type Pt = [number, number];
const c01 = (x: number) => Math.max(0, Math.min(1, x));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const ease = (x: number) => { const k = c01(x); return k * k * (3 - 2 * k); };
const rad = (d: number) => (d * Math.PI) / 180;

export const RUN_V = 4.2, STRIDE_T = 0.6, STANCE = 0.27;
const THIGH = 0.45, SHIN = 0.45, HIP_Y = 0.92, TOE_OFF = 36, STRIKE = -12, AHEAD = 0.3;
/** the foot is drawn in centimetres and shown at this size (a foot of about 27 cm on a leg of 90) */
const FOOT_K = 0.82, SOLE = 0.085 * FOOT_K, TOE = 0.235 * FOOT_K, HEEL = 0.06 * FOOT_K;
/** the ankle of a foot whose flat place is at `xw`, turned `d` degrees toes-down: it turns about the TOES (d > 0) or about the HEEL (d < 0), so nothing ever dips into the ground */
const ankleOn = (xw: number, d: number): Pt => {
  const c = Math.cos(rad(Math.abs(d))), s = Math.sin(rad(Math.abs(d)));
  return d >= 0 ? [xw - TOE + TOE * c - SOLE * s, TOE * s + SOLE * c] : [xw + HEEL - HEEL * c + SOLE * s, HEEL * s + SOLE * c];
};
/** where his hips are along the lane, `u` seconds into the shot */
export const hipXu = (u: number) => 1.1 - RUN_V * u;
/** the hips ride a little up and down: lowest as a foot takes the weight */
export const hipY = (u: number) => HIP_Y + 0.03 * Math.abs(Math.sin((Math.PI * 2 * u) / STRIDE_T));
/** the ankle of one leg (world x, height) and, while the foot is on the ground, how far its toes point DOWN (degrees) */
export const footOf = (u: number, off: number): {x: number; y: number; down: number | null; s: number} => {
  const ph = (u / STRIDE_T + off + 10) % 1;
  if (ph < STANCE) {
    const q = ph / STANCE, uc = u - ph * STRIDE_T, xw = hipXu(uc) - AHEAD;                    // planted where it struck: it does not slide
    const land = 1 - ease(q / 0.22), roll = ease((q - 0.5) / 0.5), down = STRIKE * land + TOE_OFF * roll, a = ankleOn(xw, down);
    return {x: a[0], y: a[1], down, s: -1};
  }
  const s = (ph - STANCE) / (1 - STANCE);
  const off0 = ankleOn(0, TOE_OFF), end = ankleOn(0, STRIKE), rel0 = -AHEAD + RUN_V * STANCE * STRIDE_T + off0[0], y0 = off0[1];
  // the foot leaves the ground behind him, is carried up and through under the body, and reaches out in front for the next strike
  return {x: hipXu(u) + mix(rel0, -AHEAD + end[0], ease(s)), y: mix(y0, end[1], s) + 0.25 * Math.sin(Math.PI * Math.pow(s, 0.72)), down: null, s};
};
/** the knee of a leg from hip `h` to ankle `a` (world, y up): it bends FORWARD, the way he runs (-x) */
export const kneeOf = (h: Pt, a: Pt): Pt => {
  const dx = a[0] - h[0], dy = a[1] - h[1], d = Math.min(THIGH + SHIN - 1e-4, Math.hypot(dx, dy));
  const ang = Math.atan2(dy, dx), A = Math.acos(Math.max(-1, Math.min(1, (THIGH * THIGH + d * d - SHIN * SHIN) / (2 * THIGH * d))));
  const k1: Pt = [h[0] + THIGH * Math.cos(ang + A), h[1] + THIGH * Math.sin(ang + A)], k2: Pt = [h[0] + THIGH * Math.cos(ang - A), h[1] + THIGH * Math.sin(ang - A)];
  return k1[0] < k2[0] ? k1 : k2;
};

/** a smooth closed curve through points (each point is a soft corner: the curve runs between the midpoints) */
const smooth = (p: Pt[]): string => {
  const n = p.length, m = (i: number): Pt => [(p[i % n][0] + p[(i + 1) % n][0]) / 2, (p[i % n][1] + p[(i + 1) % n][1]) / 2];
  let d = `M ${m(0)[0].toFixed(1)} ${m(0)[1].toFixed(1)}`;
  for (let i = 1; i <= n; i++) d += ` Q ${p[i % n][0].toFixed(1)} ${p[i % n][1].toFixed(1)} ${m(i)[0].toFixed(1)} ${m(i)[1].toFixed(1)}`;
  return d + ' Z';
};
/** a bare foot from the side, toes to the LEFT; the ankle at 0,0; in centimetres (the sole is 8.5 below the ankle) */
const FOOT = 'M 3.6 -3 C 5 -1, 6.6 1.6, 6.6 4.2 C 6.6 7, 4.8 8.5, 2 8.5 C -1.6 8.5, -4.2 7.4, -7.6 7.4 C -10.6 7.4, -12.6 8.5, -15.6 8.5 L -20.6 8.5 C -23.6 8.5, -25.4 7.4, -25.4 5.8 C -25.4 4.4, -24.2 3.6, -22 3.4 C -17.4 3, -12.6 1, -8.8 -1.8 C -7 -3.1, -5.4 -4, -3.8 -4.4 Z';
const SOLE_D = 'M 6.2 5 C 5.4 7.6, 3.2 8.2, 0.4 8.2 C -2.6 8.2, -4.8 7.1, -7.8 7.1 C -10.6 7.1, -12.6 8.2, -15.6 8.2 L -20.6 8.2 C -21.8 8.2, -23 7.9, -24 7.4 L -23.2 6.5 C -18 6.9, -12.2 6.4, -8 5.5 C -3.4 4.6, 1.6 4.9, 6.2 5 Z';

/** THE SHOE (owner 2026-12-22: "in the context would he have shoes? if so then give him shoes ... correct shoes for the time"): a low, soft,
    one-piece leather shoe, a little bigger than the foot inside it, its opening dipping under the ankle bone, one thin tie round the ankle.
    The same family as the plain rounded shoe every robed person on the channel wears. In the foot's own units (the ankle is 0,0; toes at -x). */
const SHOE = 'M 6.2 -1.7 C 7 0.5, 7.1 2.6, 6.9 4.4 C 6.8 7.3, 4.9 8.9, 2 8.9 C -1.6 8.9, -4.2 7.8, -7.6 7.8 C -10.6 7.8, -12.6 8.9, -15.6 8.9 L -20.8 8.9 C -24.3 8.9, -26.3 7.6, -26.3 5.8 C -26.3 4, -24.7 3, -22.3 2.8 C -17.7 2.4, -12.9 0.4, -9.3 -2.4 C -8.7 -2.9, -7.9 -3.3, -7.1 -3.3 C -5.5 -0.7, -2.7 1, 0.2 1 C 2.9 1, 5.1 0, 6.2 -1.7 Z';
const SHOE_SOLE = 'M 6.7 5.6 C 6 8, 3.6 8.9, 1 8.9 C -2.2 8.9, -4.6 7.8, -7.6 7.8 C -10.6 7.8, -12.6 8.9, -15.6 8.9 L -20.8 8.9 C -23 8.9, -24.8 8.4, -25.7 7.4 L -25 6.6 C -19 7.3, -12.4 6.5, -8 5.7 C -3.2 4.9, 2 5.3, 6.7 5.6 Z';
export type RunLook = {skin: string; skinShade: string; ink: string; /** the shoe's leather; leave it out for a bare foot */ shoe?: string; shoeShade?: string};
/** ONE leg. `h`, `k`, `a` = hip, knee, ankle in the PICTURE (px), `ppm` px per metre, `down` = how far the toes point down (degrees). */
export const RunLeg: React.FC<{h: Pt; k: Pt; a: Pt; ppm: number; down: number; far?: boolean; look: RunLook; line?: number}> = ({h, k, a, ppm, down, far, look, line = 0.004}) => {
  // ---- the limb's middle line: hip -> (a rounded knee) -> a little past the ankle (the foot covers its end)
  const sd: Pt = [a[0] - k[0], a[1] - k[1]], sl = Math.hypot(sd[0], sd[1]) || 1, a2: Pt = [a[0] + (sd[0] / sl) * 0.02 * ppm, a[1] + (sd[1] / sl) * 0.02 * ppm];
  const R = 0.26, N = 22;
  const at = (s: number): Pt => {
    const lin = (p: Pt, q: Pt, v: number): Pt => [mix(p[0], q[0], v), mix(p[1], q[1], v)];
    if (s < 1 - R) return lin(h, k, s);
    if (s > 1 + R) return lin(k, a2, s - 1);
    const v = (s - (1 - R)) / (2 * R), p0 = lin(h, k, 1 - R), p2 = lin(k, a2, R);              // the knee: a curve, never a corner
    return [(1 - v) * (1 - v) * p0[0] + 2 * v * (1 - v) * k[0] + v * v * p2[0], (1 - v) * (1 - v) * p0[1] + 2 * v * (1 - v) * k[1] + v * v * p2[1]];
  };
  // the back of the leg is the side the knee folds toward (hamstring and calf); with the leg straight it is the side away from the way he runs
  const tn: Pt = [k[0] - h[0], k[1] - h[1]], nn: Pt = [-tn[1], tn[0]], bend = nn[0] * (a[0] - k[0]) + nn[1] * (a[1] - k[1]);
  const post = Math.abs(bend) > 0.02 * ppm * Math.hypot(tn[0], tn[1]) ? Math.sign(bend) : Math.sign(nn[0]) || 1;
  const wPost = (s: number) => (s <= 1 ? mix(0.088, 0.06, s) + 0.008 * Math.sin(Math.PI * s) : (() => { const v = s - 1; return mix(0.058, 0.035, Math.pow(v, 0.9)) + 0.03 * 3.1 * Math.pow(v, 0.7) * Math.pow(1 - v, 1.7); })());
  const wAnt = (s: number) => (s <= 1 ? mix(0.084, 0.056, s) + 0.012 * Math.sin(Math.PI * s) : mix(0.055, 0.033, Math.pow(s - 1, 0.8)));
  const back: Pt[] = [], front: Pt[] = [], shade: Pt[] = [];
  for (let i = 0; i <= N; i++) {
    const s = (2 * i) / N, p = at(s), q = at(Math.min(2, s + 0.02)), q0 = at(Math.max(0, s - 0.02));
    const tx = q[0] - q0[0], ty = q[1] - q0[1], tl = Math.hypot(tx, ty) || 1, nx = (-ty / tl) * post, ny = (tx / tl) * post;
    back.push([p[0] + nx * wPost(s) * ppm, p[1] + ny * wPost(s) * ppm]);
    front.push([p[0] - nx * wAnt(s) * ppm, p[1] - ny * wAnt(s) * ppm]);
    if (s >= 0.95) shade.push([p[0] + nx * wPost(s) * ppm * 0.42, p[1] + ny * wPost(s) * ppm * 0.42]);
  }
  const limb = smooth([...back, ...front.reverse()]);
  const calfShade = smooth([...back.slice(back.length - shade.length), ...shade.reverse()]);
  const fk = (ppm / 100) * FOOT_K, lw = line * ppm, foot = `translate(${a[0].toFixed(1)} ${a[1].toFixed(1)}) rotate(${(-down).toFixed(2)}) scale(${fk.toFixed(4)})`;
  // the ankle itself: a round of skin as wide as the leg is there, so the leg and the foot join smoothly at every angle
  const ar = 0.036 * ppm;
  const skin = far ? look.skinShade : look.skin;
  return (
    <g>
      {/* both outlines first, then both fills: the leg and the foot are one piece of skin, no line crosses the ankle */}
      <path d={limb} fill="none" stroke={look.ink} strokeWidth={lw * 2} strokeLinejoin="round" />
      <path d={FOOT} transform={foot} fill="none" stroke={look.ink} strokeWidth={(lw * 2) / fk} strokeLinejoin="round" />
      <circle cx={a[0]} cy={a[1]} r={ar} fill="none" stroke={look.ink} strokeWidth={lw * 2} />
      <path d={FOOT} transform={foot} fill={skin} />
      <circle cx={a[0]} cy={a[1]} r={ar} fill={skin} />
      <path d={limb} fill={skin} />
      {/* one soft shadow tone: down the back of the calf, and under the foot; two small toe lines in the same tone */}
      {!far && <path d={calfShade} fill={look.skinShade} opacity={0.5} />}
      {look.shoe && <g transform={foot}>
        {/* the shoe goes on OVER the foot and the lower ankle: its opening is one curve under the ankle bone (never a bar across the leg) */}
        <path d={SHOE} fill={far ? look.shoeShade ?? look.shoe : look.shoe} stroke={look.ink} strokeWidth={lw / fk} strokeLinejoin="round" />
        <path d={SHOE_SOLE} fill={look.shoeShade ?? '#3A2414'} opacity={far ? 0.5 : 0.85} />
        {/* the seam down the instep, a crease where the toes bend, and the tie round the ankle */}
        <path d="M -8.4 -1.4 C -11 0.4, -14 1.6, -17 2.2" fill="none" stroke={look.shoeShade ?? '#3A2414'} strokeWidth={0.75} strokeLinecap="round" opacity={0.8} />
        <path d="M -17.6 3 C -18.4 4.4, -18.4 5.6, -17.8 6.6" fill="none" stroke={look.shoeShade ?? '#3A2414'} strokeWidth={0.7} strokeLinecap="round" opacity={0.6} />
        <path d="M 6 -2.4 C 3.4 -3.9, -3.8 -4.6, -7 -3.9" fill="none" stroke={look.ink} strokeWidth={1.9} strokeLinecap="round" />
        <path d="M 6 -2.4 C 3.4 -3.9, -3.8 -4.6, -7 -3.9" fill="none" stroke={far ? look.shoeShade ?? look.shoe : look.shoe} strokeWidth={1.0} strokeLinecap="round" />
      </g>}
      {!look.shoe && <g transform={foot}>
        <path d={SOLE_D} fill={look.skinShade} opacity={far ? 0.35 : 0.7} />
        <path d="M -20.8 8.2 C -21.2 7.5, -21.2 6.9, -20.7 6.4 M -18.4 8.2 C -18.8 7.6, -18.8 7.1, -18.3 6.6" fill="none" stroke={look.skinShade} strokeWidth={0.7} strokeLinecap="round" opacity={far ? 0.5 : 0.9} />
      </g>}
    </g>
  );
};
/** both legs at `u` seconds into the shot. `S` turns a point of the lane's side view (x, height) into the picture. */
export const legsAt = (u: number, S: (x: number, y: number) => {x: number; y: number; ppm: number}) => [0.5, 0].map((off, i) => {
  const far = i === 0, f = footOf(u, off), H: Pt = [hipXu(u) + (far ? 0.04 : 0), hipY(u)], A: Pt = [f.x, f.y], K = kneeOf(H, A);
  const h = S(H[0], H[1]), k = S(K[0], K[1]), a = S(A[0], A[1]);
  // the shin's lean from straight down (degrees; + = the ankle is behind the knee): a foot that is off the ground turns with it
  const lean = (Math.atan2(a.x - k.x, a.y - k.y) * 180) / Math.PI;
  const loose = lean + mix(26, -10, ease(f.s));                                                  // toes down after it leaves the ground, lifting before it lands
  const down = f.down !== null ? f.down : mix(mix(TOE_OFF, loose, ease(f.s / 0.22)), STRIKE, ease((f.s - 0.82) / 0.18));
  return {far, h: [h.x, h.y] as Pt, k: [k.x, k.y] as Pt, a: [a.x, a.y] as Pt, ppm: a.ppm, down, kneeY: K[1]};
});
