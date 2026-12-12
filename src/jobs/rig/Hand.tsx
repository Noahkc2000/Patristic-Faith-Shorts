// Jobs rig hand library: 4 fingers + thumb ("mitten family" — never ball hands). Poses are numbers, so two poses can be
// blended smoothly (no 1-frame hand pops). Returns Parts so the hand joins the character's ink silhouette.
import {Part} from './Ink';
import {P, add, capsule, lerp, rot, smoothClosed} from './geom';

export type HandShape = {curl: [number, number, number, number]; spread: [number, number, number, number]; thumbA: number; thumbCurl: number; fist?: number};
export const HAND: Record<string, HandShape> = {
  relaxed: {curl: [0.16, 0.22, 0.28, 0.34], spread: [-4, -1, 2, 5], thumbA: -26, thumbCurl: 0.2},
  open: {curl: [0, 0, 0, 0], spread: [-16, -5, 6, 17], thumbA: -62, thumbCurl: 0},
  point: {curl: [0, 0.95, 1, 1], spread: [-3, 0, 4, 8], thumbA: -18, thumbCurl: 0.55, fist: 0.6},
  fist: {curl: [1, 1, 1, 1], spread: [-3, -1, 1, 3], thumbA: 8, thumbCurl: 0.5, fist: 1},
  grip: {curl: [0.86, 0.86, 0.88, 0.9], spread: [-2, 0, 2, 4], thumbA: -8, thumbCurl: 0.35, fist: 0.7},
  pinch: {curl: [0.55, 0.45, 0.5, 0.55], spread: [-8, -2, 4, 9], thumbA: -24, thumbCurl: 0.45},
  palmUp: {curl: [0.12, 0.14, 0.18, 0.22], spread: [-10, -3, 4, 11], thumbA: -50, thumbCurl: 0.05},
  flat: {curl: [0, 0, 0, 0], spread: [-2, 0, 2, 4], thumbA: -24, thumbCurl: 0},
};
export type HandName = keyof typeof HAND;
/** Finger lines are lighter than body lines (screen px): only the gaps BETWEEN fingers read, never a knuckle row. */
export const FINGER_LINE = 1.9;
export const blendHand = (a: HandShape, b: HandShape, t: number): HandShape => ({
  curl: a.curl.map((c, i) => lerp(c, b.curl[i], t)) as HandShape['curl'],
  spread: a.spread.map((c, i) => lerp(c, b.spread[i], t)) as HandShape['spread'],
  thumbA: lerp(a.thumbA, b.thumbA, t), thumbCurl: lerp(a.thumbCurl, b.thumbCurl, t), fist: lerp(a.fist ?? 0, b.fist ?? 0, t),
});

/** wrist = screen point, dirDeg = direction the hand points (along the forearm), L = hand length (wrist → middle tip),
 *  thumbSide ±1 = which side of the pointing axis the thumb sits on (screen), back = we see the back of the hand. */
export function handParts(wrist: P, dirDeg: number, L: number, shape: HandShape | HandName, o: {thumbSide?: number; back?: boolean; skin: string; sleeve?: string; edge?: number}): Part[] {
  const h = typeof shape === 'string' ? HAND[shape] : shape;
  const ts = o.thumbSide ?? 1;
  const ek = o.edge ?? 1;
  const T = (p: P): P => add(wrist, rot([p[0] * L, p[1] * L * ts * ek], dirDeg));
  const fistK = h.fist ?? 0;
  const palmLen = lerp(0.5, 0.42, fistK);
  const palm = smoothClosed([
    T([0.02, -0.16]), T([palmLen * 0.55, -0.205]), T([palmLen, -0.2]), T([palmLen + 0.03, 0]), T([palmLen, 0.2]),
    T([palmLen * 0.55, 0.2]), T([0.02, 0.15]), T([-0.03, 0]),
  ], 0.9);
  const ys = [-0.135, -0.045, 0.045, 0.135];
  const lens = [0.4, 0.46, 0.42, 0.33];
  const fingers: Part[] = ys.map((y, i) => {
    const c = h.curl[i];
    const base: P = [palmLen - 0.03, y];
    const l = lens[i] * (1 - 0.74 * c);
    const dir = rot([1, 0], h.spread[i] * ts * (1 - 0.6 * c));
    const tip: P = [base[0] + dir[0] * Math.max(0.06, l), base[1] + dir[1] * Math.max(0.06, l) / ts];
    const r = 0.066 - 0.004 * i;
    return {d: capsule(T(base), T(tip), r * L * (0.75 + 0.25 * ek), (r - 0.008 + 0.01 * c) * L * (0.75 + 0.25 * ek)), fill: o.skin, sh: 0, inner: FINGER_LINE, hide: [{d: palm}]};
  });
  const tb: P = [0.13, -0.15];
  const tl = 0.34 * (1 - 0.45 * h.thumbCurl);
  const tdir = rot([1, 0], h.thumbA);
  const ttip: P = [tb[0] + tdir[0] * tl, tb[1] + tdir[1] * tl];
  // seamless: the thumb grows out of the palm (its root line fades), the palm grows out of the wrist (no wrist seam)
  const thumb: Part = {d: capsule(T(tb), T(ttip), 0.08 * L, 0.066 * L), fill: o.skin, sh: 0, inner: FINGER_LINE, hide: [{c: T([0.1, -0.1]), r: 0.2 * L}]};
  const palmPart: Part = {d: palm, fill: o.skin, sh: L * 0.05, shAmt: 0.45, hide: [{c: wrist, r: 0.3 * L}]};
  // order: back of hand → thumb behind palm; palm side → fingers under the thumb; a fist shows the thumb across the knuckles
  if (o.back) return [thumb, palmPart, ...fingers];
  return [palmPart, ...fingers.reverse(), thumb];
}
