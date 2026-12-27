/* "sin", SHOTS 13 TO 25: the 2D pieces and helpers of SinShotsB.tsx (that file holds the thirteen shots).
   Nothing here is shared with another builder: the arm, the hand wrapper, the grass and the beams are this file's OWN copies of
   pieces that are private in SinOpen.tsx / SinShotsA.tsx / SinShotsC.tsx / SinShotsD.tsx (said in docs/sin/build_notes_B.md).
   No Math.random. Nothing living moves in a straight line. */
import React from 'react';
import type {Cam3} from '../engine/camera/Lens';
import {projectPoint} from '../engine/camera/Lens';
import type {V3} from '../engine/Stylized3DEnvironment';
import {drawTrueHand, handGeometry, poseAt, type AnyHandKind, type HandOpts, type HandPose3} from '../characters/HandModel';
import {ADAM_SKIN, ADAM_SKIN_SHADE, EVE_SKIN, EVE_SKIN_SHADE} from './SinCast';
import {FigBushCover, INK, OvalLeaf, c01, ease, lerp, place, type BranchPose, type GardenLook} from './SinWorld';

/* ============================================================================================================ small helpers */
export type Pt = [number, number];
export type Fx = number | ((x: number) => number);
export const fxAt = (v: Fx, x: number) => (typeof v === 'number' ? v : v(x));
export const sm = (a: number, b: number, x: number) => ease((x - a) / (b - a));
export const h1 = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const hexMix = (a: string, b: string, k: number) => { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16), c = (s: number) => Math.round((A >> s & 255) * (1 - k) + (B >> s & 255) * k); return `#${(c(16) << 16 | c(8) << 8 | c(0)).toString(16).padStart(6, '0')}`; };
export const f1 = (n: number) => n.toFixed(1);
export const unit = (x: number, y: number): Pt => { const l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
export const D2R = Math.PI / 180;
/** a camera's slow way from a to b: already moving at the cut and still moving at the next one (never a held picture) */
export const drift = (u: number) => 0.55 * c01(u) + 0.45 * ease(u);
export const bez2 = (a: Pt, c: Pt, b: Pt, k: number): Pt => { const v = 1 - k; return [v * v * a[0] + 2 * v * k * c[0] + k * k * b[0], v * v * a[1] + 2 * v * k * c[1] + k * k * b[1]]; };
export const mixPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
/** a spring that was let go at tau = 0: 1 at the start, swings through 0, dies away (never a straight line, never a stop) */
export const spring = (tau: number, freq: number, decay: number) => (tau <= 0 ? 1 : Math.exp(-tau * decay) * Math.cos(tau * freq));

/* ============================================================================================================ skin, arm, hand */
/** where shadows fall on the screen while the rays stand at the upper right: down and a little LEFT */
export const FLESH_DOWN: Pt = [-0.3, 0.954];
export type Who = 'eve' | 'adam';
/** skin, its shade, and the same skin where the light lies on it (the same hue, only lighter) */
export const SKIN: Record<Who, {skin: string; shade: string; lit: string}> = {eve: {skin: EVE_SKIN, shade: EVE_SKIN_SHADE, lit: '#D2A27A'}, adam: {skin: ADAM_SKIN, shade: ADAM_SKIN_SHADE, lit: '#C2916C'}};
/** the elbow of an arm from shoulder S to wrist W (px), upper arm U and forearm F long; `side` picks the bend */
export const elbowIK = (S: Pt, W: Pt, U: number, F: number, side: 1 | -1): Pt => {
  const dx = W[0] - S[0], dy = W[1] - S[1], d0 = Math.hypot(dx, dy) || 1, D = Math.min(d0, (U + F) * 0.999), ux = dx / d0, uy = dy / d0;
  const a = (U * U - F * F + D * D) / (2 * D), h = Math.sqrt(Math.max(0, U * U - a * a));
  return [S[0] + ux * a - uy * h * side, S[1] + uy * a + ux * h * side];
};
/** ONE BARE ARM as one soft tapering piece of skin (skill real-hands: no joint line, no ball at the elbow, never one width from
    end to end). S, E, W: shoulder, elbow, wrist (px); ws, we, ww: half widths there; the forearm swells a little below the
    elbow. One shadow tone on the side away from the light, a lighter line on the side of the light. ONLY THE TWO SIDES carry
    the outline: nothing crosses the wrist, and the arm runs on a little way under the heel of the hand, so the hand (drawn
    after it, `hand` = the direction its fingers point, degrees) joins with no step and no gap.
    The same construction as the reaching arm of the opening (SinOpen's private ReachArm), for either of the two. */
export const Arm: React.FC<{id: string; S: Pt; E: Pt; W: Pt; ws: number; we: number; ww: number; ink: number; who: Who; lit?: number; hand?: number; down?: Pt; line?: number}> =
({S, E, W, ws, we, ww, ink, who, lit = 0.6, hand, down = FLESH_DOWN, line = 1}) => {
  const C = SKIN[who], hA: Pt | null = hand === undefined ? null : [Math.cos(hand * D2R), Math.sin(hand * D2R)];
  const Cc: Pt = [2 * E[0] - (S[0] + W[0]) / 2, 2 * E[1] - (S[1] + W[1]) / 2], N = 28, P: {x: number; y: number; nx: number; ny: number; hw: number; u: number}[] = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, v = 1 - u, x = v * v * S[0] + 2 * u * v * Cc[0] + u * u * W[0], y = v * v * S[1] + 2 * u * v * Cc[1] + u * u * W[1];
    const dx = 2 * v * (Cc[0] - S[0]) + 2 * u * (W[0] - Cc[0]), dy = 2 * v * (Cc[1] - S[1]) + 2 * u * (W[1] - Cc[1]), dl = Math.hypot(dx, dy) || 1, n0x = -dy / dl, n0y = dx / dl;
    let nx = n0x, ny = n0y, mit = 1;
    if (i === N && hA) { const bx = n0x - hA[1], by = n0y + hA[0], bl = Math.hypot(bx, by) || 1; nx = bx / bl; ny = by / bl; mit = 1 / Math.max(0.8, nx * n0x + ny * n0y); }
    const hw = mit * ((u < 0.5 ? lerp(ws, we, ease(u / 0.5)) : lerp(we, ww, ease((u - 0.5) / 0.5))) + we * 0.1 * Math.sin(Math.PI * c01((u - 0.5) / 0.4)));
    P.push({x, y, nx, ny, hw, u});
    // the arm runs on a little way under the heel of the hand, along the hand's own line
    if (i === N) { const ex = ink + 6, tx = hA ? hA[0] : dx / dl, ty = hA ? hA[1] : dy / dl; P.push({x: x + tx * ex, y: y + ty * ex, nx: hA ? -hA[1] : nx, ny: hA ? hA[0] : ny, hw: hw / mit, u: 1}); }
  }
  const mid = P[N / 2], sg = mid.nx * down[0] + mid.ny * down[1] >= 0 ? 1 : -1;
  const at = (q: typeof P[number], k: number) => `${f1(q.x + q.nx * k)} ${f1(q.y + q.ny * k)}`;
  // the outline is a shape, not a stroke: as heavy as the body's line at the elbow, as fine as the hand's own line at the wrist
  const lw = (u: number) => ink * line * lerp(1, 0.44, sm(0.5, 1, u)), edge = (sd: 1 | -1) => `M ${P.map((q) => at(q, sd * (q.hw + lw(q.u) / 2))).join(' L ')} L ${P.slice().reverse().map((q) => at(q, sd * (q.hw - lw(q.u) / 2))).join(' L ')} Z`;
  // the shadow tone lies on the side away from the light and thins away to nothing before the wrist (the hand's heel is one flat tone)
  const band = (deep: number) => `M ${P.map((q) => at(q, sg * q.hw)).join(' L ')} L ${P.slice().reverse().map((q) => at(q, sg * q.hw * (1 - deep * (1 - sm(0.5, 0.94, q.u))))).join(' L ')} Z`;
  const rim = P.filter((q) => q.u > 0.1 && q.u < 0.86).map((q) => at(q, -sg * q.hw * 0.52));
  return (
    <g>
      <path d={`M ${P.map((q) => at(q, q.hw)).join(' L ')} L ${P.slice().reverse().map((q) => at(q, -q.hw)).join(' L ')} Z`} fill={C.skin} />
      <path d={band(0.5)} fill="#3A1A0A" opacity={0.1} />
      <path d={band(0.34)} fill="#3A1A0A" opacity={0.11} />
      <path d={`${edge(1)} ${edge(-1)}`} fill={INK} />
      <path d={`M ${rim.join(' L ')}`} fill="none" stroke={C.lit} strokeWidth={ink * 0.9} strokeLinecap="round" strokeLinejoin="round" opacity={0.55 * lit} />
    </g>
  );
};
/** the pose of a hand of the rig's own hand model. `opts.gripD` = the diameter of the held thing in px (the fingers of a ball
    grip are solved round it). `held`: the thing is IN the hand (the model then sorts fingers before and behind it). */
export const handPose = (kind: AnyHandKind, t: number, opts: HandOpts, L: number, seed = 12, held = false): HandPose3 => poseAt(kind, t, seed, held, false, opts, opts.gripD ? opts.gripD / L : undefined, 1.16);
/** where the four fingertips are, seen from the wrist, in the hand's own drawing: `phi` degrees off the hand's axis (already
    turned for `side`) and `dist` px */
export const tipsOf = (pose: HandPose3, L: number, side: 1 | -1): {phi: number; dist: number} => {
  const tp = handGeometry(pose).tips.slice(0, 4), mx = tp.reduce((q, v) => q + v[0], 0) / 4, my = (tp.reduce((q, v) => q + v[1], 0) / 4) * side;
  return {phi: (Math.atan2(my, mx) * 180) / Math.PI, dist: Math.hypot(mx, my) * L};
};
export type HandDraw = {/** the part of the hand behind a held thing (the whole hand when nothing is held) */ back: React.ReactNode; /** the fingers in front of the held thing */ front: React.ReactNode; /** px in the picture: the middle of the held thing (a ball grip), or the palm */ anchor: Pt; pose: HandPose3};
/** A HAND OF THE RIG'S OWN HAND MODEL WITH THE FLESH LOOK (skill real-hands: slim fingers that differ, dark-skin lines between
    them, a shadow tone, knuckles and creases, the thinner outline), its wrist joined to OUR forearm with no line across it.
    (x, y) = the wrist in px; `ang` = where the fingers point (degrees); `side` -1 mirrors it; `L` = the hand's length in px;
    `ink` = the ARM's outline; `wristW` = the forearm's half width at the wrist. Draw `back`, then the held thing at `anchor`,
    then `front`. */
export const fleshHand = (o: {x: number; y: number; ang: number; side: 1 | -1; kind: AnyHandKind; t: number; L: number; ink: number; wristW: number; opts: HandOpts; uid: string; seed?: number; who: Who; held?: boolean; down?: Pt}): HandDraw => {
  const a = o.ang * D2R, dn = o.down ?? FLESH_DOWN, down: Pt = [dn[0] * Math.cos(a) + dn[1] * Math.sin(a), (-dn[0] * Math.sin(a) + dn[1] * Math.cos(a)) * o.side];
  const pose = handPose(o.kind, o.t, o.opts, o.L, o.seed ?? 12, !!o.held), C = SKIN[o.who];
  const d = drawTrueHand(pose, {skin: C.skin, shade: C.shade, ink: INK, L: o.L, inkW: o.ink, innerW: Math.max(1.6, o.ink * 0.4), uid: o.uid, flesh: {down, wrist: {back: 0, w: o.wristW, ink: o.ink * 0.5, at: [0, 0]}}}, !!o.held, 'h');
  const tf = `translate(${f1(o.x)} ${f1(o.y)}) rotate(${o.ang.toFixed(2)}) scale(1 ${o.side})`, ax = d.anchor[0], ay = d.anchor[1] * o.side;
  return {back: <g transform={tf}>{d.back}</g>, front: <g transform={tf}>{d.front}</g>, anchor: [o.x + Math.cos(a) * ax - Math.sin(a) * ay, o.y + Math.sin(a) * ax + Math.cos(a) * ay], pose};
};
/** the wrist that puts a hand's anchor (the middle of the ball it grips) on the point `at`: the hand is placed FROM the thing */
export const wristFor = (at: Pt, o: {ang: number; side: 1 | -1; kind: AnyHandKind; t: number; L: number; opts: HandOpts; seed?: number; held?: boolean}): Pt => {
  const g = handGeometry(handPose(o.kind, o.t, o.opts, o.L, o.seed ?? 12, !!o.held)).anchor, a = o.ang * D2R, ax = g[0] * o.L, ay = g[1] * o.L * o.side;
  return [at[0] - (Math.cos(a) * ax - Math.sin(a) * ay), at[1] - (Math.sin(a) * ax + Math.cos(a) * ay)];
};

/* ============================================================================================================ the serpent */
/** A REAL SNAKE ON THE LOW BRANCH (cards: a Palestine viper's sandy body with dark lozenges; no horns, no red, no face, no
    smile, no fangs; slow; it coils on the branch and only its head comes down into the light; it never strikes and never
    touches anyone). Drawn the way a thick body round a thin branch is seen from the side: each turn is one short fat band
    lying slantwise across the branch, the next turn half over it; a thin tail lies along the branch toward the trunk; the
    fore-body leaves the last turn on the underside and hangs in a slow curve that ends in the head.
      drop   metres the head hangs below the branch         reach  metres the head is carried toward the tip's side
      slide  metres of body that have already come through the coil (the pattern travels, the tail shortens)
      lit    0..1: how far up the fore-body the light reaches (the coil itself stays in the tree's shade)
      tongue 0..1: the dark forked tongue (it tastes the air while its words are heard)        headUp degrees
      from   where on the branch (0 trunk end .. 1 tip) the fore-body leaves;  gap  the share of the branch between two turns
    The marks are placed by their distance from the head, so when the fore-body grows the whole body is seen to slide. */
export type SnakeOut = {back: React.ReactNode; front: React.ReactNode; head: Pt; nose: Pt};
export const snakeOn = (pose: BranchPose, o: {id: string; t: number; drop: number; reach?: number; slide?: number; lit?: number; tongue?: number; headUp?: number; from?: number; shade?: number; gap?: number; coils?: number; size?: number}): SnakeOut => {
  const {pts, s} = pose, [p0, p1, p2] = pts, c: Pt = [2 * p1[0] - (p0[0] + p2[0]) / 2, 2 * p1[1] - (p0[1] + p2[1]) / 2], K = o.size ?? 1;
  const bAt = (u: number) => { const v = 1 - u, x = v * v * p0[0] + 2 * u * v * c[0] + u * u * p2[0], y = v * v * p0[1] + 2 * u * v * c[1] + u * u * p2[1], dx = 2 * v * (c[0] - p0[0]) + 2 * u * (p2[0] - c[0]), dy = 2 * v * (c[1] - p0[1]) + 2 * u * (p2[1] - c[1]), d = Math.hypot(dx, dy) || 1; return {x, y, tx: dx / d, ty: dy / d, nx: -dy / d, ny: dx / d}; };
  const rb = 0.027 * s * K, uA = o.from ?? 0.5, gap = o.gap ?? 0.1, n = o.coils ?? 3, lit = o.lit ?? 0.5, shadeMax = o.shade ?? 0.42, slide = (o.slide ?? 0) * s;
  const wB = (u: number) => lerp(0.031, 0.009, u) * s, ink = Math.max(3.2, s * 0.0042), body = '#B8A078', mark = '#5A4630', belly = '#D8C8A0', headC = '#A68E66', dark = '#0D1812';
  // a lozenge of the back: at (x, y), long axis (tx, ty), half length hl, half width hw
  const loz = (key: string, x: number, y: number, tx: number, ty: number, hl: number, hw: number) => <path key={key} d={`M ${f1(x - tx * hl)} ${f1(y - ty * hl)} L ${f1(x - ty * hw)} ${f1(y + tx * hw)} L ${f1(x + tx * hl)} ${f1(y + ty * hl)} L ${f1(x + ty * hw)} ${f1(y - tx * hw)} Z`} fill={mark} stroke={mark} strokeWidth={hw * 0.22} strokeLinejoin="round" />;
  // ---- the turns round the branch: fat slanted bands, drawn from the trunk side to the head side (each half over the last)
  const SL = 62 * D2R, turns: React.ReactNode[] = [];
  let last: Pt = [0, 0];
  for (let i = n - 1; i >= 0; i--) {
    const u = uA - (i + 0.5) * gap, B = bAt(u), dx = B.tx * Math.cos(SL) - B.ty * Math.sin(SL), dy = B.tx * Math.sin(SL) + B.ty * Math.cos(SL), sg = dy >= 0 ? 1 : -1, ax = dx * sg, ay = dy * sg;
    const hl = wB(u) + rb * 0.8, a: Pt = [B.x - ax * hl, B.y - ay * hl], b: Pt = [B.x + ax * hl, B.y + ay * hl], px = -ay, py = ax;
    const d = `M ${f1(a[0] + px * rb)} ${f1(a[1] + py * rb)} A ${f1(rb)} ${f1(rb)} 0 0 1 ${f1(a[0] - px * rb)} ${f1(a[1] - py * rb)} L ${f1(b[0] - px * rb)} ${f1(b[1] - py * rb)} A ${f1(rb)} ${f1(rb)} 0 0 1 ${f1(b[0] + px * rb)} ${f1(b[1] + py * rb)} Z`, cid = `${o.id}t${i}`;
    // the marks ride round the turn as the body slides through it
    const ph = (((slide / (0.07 * s)) + i * 0.37) % 1 + 1) % 1, ms = [-1, 0, 1].map((m) => { const q = (m + ph) * 0.9, w = 1 - Math.min(1, Math.abs(q) / 1.25); return w <= 0.05 ? null : loz(`m${m}`, B.x + ax * hl * q * 0.9 + px * rb * 0.22 * (m % 2 === 0 ? 1 : -1), B.y + ay * hl * q * 0.9 + py * rb * 0.22 * (m % 2 === 0 ? 1 : -1), ax, ay, 0.021 * s * K * (0.5 + 0.5 * w), rb * 0.5 * (0.5 + 0.5 * w)); });
    turns.push(
      <g key={i}>
        <defs><clipPath id={cid}><path d={d} /></clipPath></defs>
        <path d={d} fill={body} />
        <g clipPath={`url(#${cid})`}>
          <path d={`M ${f1(a[0] - px * rb * 0.74)} ${f1(a[1] - py * rb * 0.74)} L ${f1(b[0] - px * rb * 0.74)} ${f1(b[1] - py * rb * 0.74)}`} stroke={belly} strokeWidth={rb * 0.5} strokeLinecap="round" opacity={0.7} />
          <path d={`M ${f1(a[0] + px * rb * 0.8)} ${f1(a[1] + py * rb * 0.8)} L ${f1(b[0] + px * rb * 0.8)} ${f1(b[1] + py * rb * 0.8)}`} stroke="#6E5A3C" strokeWidth={rb * 0.5} strokeLinecap="round" opacity={0.45} />
          {ms}
          <path d={d} fill={dark} opacity={shadeMax} />
        </g>
        <path d={d} fill="none" stroke={INK} strokeWidth={ink} strokeLinejoin="round" />
      </g>,
    );
    if (i === 0) last = b;
  }
  // ---- the tail: a thin tapering end lying along the top of the branch toward the trunk; it shortens as the body slides on
  const uT1 = uA - n * gap + 0.01, tailLen = Math.max(0.05, 0.2 - (o.slide ?? 0) * 0.5) * s, T: Pt[] = [], NT = 10;
  { let u = uT1, run = 0, prev = bAt(u); for (let i = 0; i <= NT && u > 0.01; i++) { const B = bAt(u), off = wB(u) * 0.55 + rb * 0.3; T.push([B.x - B.nx * off * (B.ny > 0 ? 1 : -1), B.y - Math.abs(B.ny) * off]); u -= 0.02; const N = bAt(Math.max(0.01, u)); run += Math.hypot(N.x - prev.x, N.y - prev.y); prev = N; if (run > tailLen) break; } }
  const tailD = (() => { if (T.length < 3) return ''; const L: string[] = [], R: string[] = []; T.forEach((q, i) => { const A = T[Math.max(0, i - 1)], Bq = T[Math.min(T.length - 1, i + 1)], dx = Bq[0] - A[0], dy = Bq[1] - A[1], dl = Math.hypot(dx, dy) || 1, w = rb * 0.62 * Math.pow(1 - i / (T.length - 1), 0.8) + 0.8; L.push(`${f1(q[0] - (dy / dl) * w)} ${f1(q[1] + (dx / dl) * w)}`); R.unshift(`${f1(q[0] + (dy / dl) * w)} ${f1(q[1] - (dx / dl) * w)}`); }); return `M ${L.join(' L ')} L ${R.join(' L ')} Z`; })();
  // ---- the fore-body: from the underside of the last turn down to the head, one slow curve
  const hu = (o.headUp ?? 6) * D2R, hd: Pt = [Math.cos(hu), -Math.sin(hu)], J = bAt(uA), P1: Pt = [last[0], last[1] - rb * 0.3];
  const Hb: Pt = [P1[0] + (o.reach ?? 0.1) * s, P1[1] + o.drop * s], k = Math.max(0.05 * s, o.drop * s);
  const C1: Pt = [Hb[0] - hd[0] * k * 0.6, Hb[1] - hd[1] * k * 0.6 + k * 0.08], C2: Pt = [P1[0] + J.tx * k * 0.25 - k * 0.12, P1[1] + k * 0.62], NF = 28, F: {x: number; y: number; q: number}[] = [];
  let q = 0, prev: Pt = Hb;
  for (let i = 0; i <= NF; i++) { const w = i / NF, v = 1 - w, x = v * v * v * Hb[0] + 3 * v * v * w * C1[0] + 3 * v * w * w * C2[0] + w * w * w * P1[0], y = v * v * v * Hb[1] + 3 * v * v * w * C1[1] + 3 * v * w * w * C2[1] + w * w * w * P1[1]; q += Math.hypot(x - prev[0], y - prev[1]); prev = [x, y]; F.push({x, y, q}); }
  const Lf = q, Lp: string[] = [], Rp: string[] = [], fp: {x: number; y: number; nx: number; ny: number; q: number; r: number}[] = [];
  F.forEach((f, i) => { const A = F[Math.max(0, i - 1)], Bq = F[Math.min(NF, i + 1)], dx = Bq.x - A.x, dy = Bq.y - A.y, dl = Math.hypot(dx, dy) || 1, nx = -dy / dl, ny = dx / dl, rr = rb * lerp(0.66, 1, sm(0, 0.2 * s, f.q)); fp.push({x: f.x, y: f.y, nx, ny, q: f.q, r: rr}); Lp.push(`${f1(f.x + nx * rr)} ${f1(f.y + ny * rr)}`); Rp.unshift(`${f1(f.x - nx * rr)} ${f1(f.y - ny * rr)}`); });
  const fd = `M ${Lp.join(' L ')} L ${Rp.join(' L ')} Z`, fmarks: React.ReactNode[] = [], step = 0.07 * s * K;
  for (let m = Math.ceil((slide + 0.09 * s * K) / step); m * step - slide <= Lf; m++) {
    const qm = m * step - slide; if (qm < 0.085 * s * K) continue;
    let j = 0; while (j < fp.length - 2 && fp[j + 1].q < qm) j++;
    const A = fp[j], Bq = fp[j + 1], w = c01((qm - A.q) / Math.max(1e-6, Bq.q - A.q)), x = lerp(A.x, Bq.x, w), y = lerp(A.y, Bq.y, w), sd = m % 2 === 0 ? 1 : -1;
    fmarks.push(loz(`f${m}`, x + A.nx * A.r * 0.24 * sd, y + A.ny * A.r * 0.24 * sd, A.ny, -A.nx, 0.021 * s * K, A.r * 0.54));
  }
  const qLit = Lf * lerp(0.1, 1.05, lit), sh0 = shadeMax * c01((0 - qLit * 0.35) / (qLit * 0.65 + 1)), sh1 = shadeMax * c01((Lf - qLit * 0.35) / (qLit * 0.65 + 1));
  // ---- the head, seen from the side: a blunt wedge, the pale throat under it, ONE plain dark eye bead. No mouth line, no fang.
  const HL = 0.1 * s * K, hh = rb * 1.14, ha = Math.atan2(hd[1], hd[0]) / D2R, tng = c01(o.tongue ?? 0), flk = Math.sin(o.t * 46) * 0.25;
  const HP: Pt[] = [[-0.18, -0.66], [0.14, -1.02], [0.52, -0.96], [0.84, -0.6], [1.0, -0.14], [0.97, 0.22], [0.78, 0.54], [0.42, 0.8], [0.04, 0.84], [-0.18, 0.66]];
  const hx = (p: Pt): Pt => [p[0] * HL, p[1] * hh], mp = (i: number): Pt => { const A = hx(HP[i % HP.length]), Bq = hx(HP[(i + 1) % HP.length]); return [(A[0] + Bq[0]) / 2, (A[1] + Bq[1]) / 2]; };
  const hD = `M ${f1(mp(0)[0])} ${f1(mp(0)[1])} ` + HP.map((_, i) => { const P = hx(HP[(i + 1) % HP.length]), M = mp(i + 1); return `Q ${f1(P[0])} ${f1(P[1])} ${f1(M[0])} ${f1(M[1])}`; }).join(' ') + ' Z';
  const tl = tng * 0.06 * s * K, tw = Math.max(2.5, 0.008 * s * K);
  const head = (
    <g transform={`translate(${f1(Hb[0])} ${f1(Hb[1])}) rotate(${ha.toFixed(2)})`}>
      <defs><clipPath id={`${o.id}hc`}><path d={hD} /></clipPath><linearGradient id={`${o.id}hg`} gradientUnits="userSpaceOnUse" x1={0} y1={-hh} x2={0} y2={hh}><stop offset="0" stopColor={hexMix(headC, '#6E5A3C', 0.25)} /><stop offset="0.52" stopColor={headC} /><stop offset="0.74" stopColor={belly} /><stop offset="1" stopColor={belly} /></linearGradient></defs>
      {tl > 2 && <g transform={`translate(${f1(HL * 0.97)} ${f1(hh * 0.1)}) rotate(${(flk * 14).toFixed(1)})`} fill="none" stroke="#3A1A1A" strokeWidth={tw} strokeLinecap="round" strokeLinejoin="round">
        <path d={`M 0 0 L ${f1(tl * 0.7)} 0 L ${f1(tl)} ${f1(-tl * 0.16)} M ${f1(tl * 0.7)} 0 L ${f1(tl)} ${f1(tl * 0.16)}`} />
      </g>}
      <path d={hD} fill={`url(#${o.id}hg)`} stroke={INK} strokeWidth={ink} strokeLinejoin="round" />
      <g clipPath={`url(#${o.id}hc)`}>
        <path d={`M ${f1(-0.1 * HL)} ${f1(-0.42 * hh)} Q ${f1(0.3 * HL)} ${f1(-0.76 * hh)} ${f1(0.74 * HL)} ${f1(-0.5 * hh)}`} fill="none" stroke={mark} strokeWidth={hh * 0.2} strokeLinecap="round" opacity={0.7} />
        <path d={hD} fill={dark} opacity={sh0} />
      </g>
      <circle cx={0.58 * HL} cy={-0.28 * hh} r={Math.max(3, hh * 0.19)} fill="#141210" />
    </g>
  );
  const nose: Pt = [Hb[0] + hd[0] * HL, Hb[1] + hd[1] * HL], A0 = fp[0], A1 = fp[fp.length - 1];
  const fore = (
    <g>
      <defs><clipPath id={`${o.id}fc`}><path d={fd} /></clipPath><linearGradient id={`${o.id}fs`} gradientUnits="userSpaceOnUse" x1={A0.x} y1={A0.y} x2={A1.x} y2={A1.y}><stop offset="0" stopColor={dark} stopOpacity={sh0} /><stop offset="1" stopColor={dark} stopOpacity={sh1} /></linearGradient></defs>
      <path d={fd} fill={body} />
      <g clipPath={`url(#${o.id}fc)`}>
        <path d={`M ${Lp.join(' L ')}`} fill="none" stroke={belly} strokeWidth={rb * 0.7} strokeLinejoin="round" opacity={0.75} />
        <path d={`M ${Rp.slice().reverse().join(' L ')}`} fill="none" stroke="#6E5A3C" strokeWidth={rb * 0.55} strokeLinejoin="round" opacity={0.4} />
        {fmarks}
        <path d={fd} fill={`url(#${o.id}fs)`} />
      </g>
      <path d={`M ${Lp.join(' L ')} M ${Rp.slice().reverse().join(' L ')}`} fill="none" stroke={INK} strokeWidth={ink} strokeLinejoin="round" strokeLinecap="round" />
    </g>
  );
  return {
    back: <g />,
    front: (
      <g>
        {tailD && <g><path d={tailD} fill={body} stroke={INK} strokeWidth={ink * 0.9} strokeLinejoin="round" /><path d={tailD} fill={dark} opacity={shadeMax} /></g>}
        {fore}
        {turns}
        {head}
      </g>
    ),
    head: Hb, nose,
  };
};


/* ============================================================================================================ light */
/** THE BROAD GOLD RAYS, strong enough to be seen on a bright ground: the shafts of SinWorld's Rays laid twice, once as warm
    gold paint (`tint`), once as added light. They stand on (x, y) and come from the upper RIGHT (`ang` degrees off upright).
    Never a ring, never a disc. (SinShotsA's private Beams; this is this file's own copy.) */
export const Beams: React.FC<{id: string; x: number; y: number; ang?: number; w: number; n?: number; k?: number; len?: number; t: number; blur?: number; paint?: number; tint?: string}> = ({id, x, y, ang = 22, w, n = 5, k = 1, len = 2700, t, blur = 16, paint = 0.55, tint = '#FFD45C'}) => {
  if (k <= 0.004) return null;
  const a = ang * D2R, ux = Math.sin(a), uy = -Math.cos(a);
  const sh = Array.from({length: n}, (_, i) => { const u = n === 1 ? 0.5 : i / (n - 1), cx = x + (u - 0.5) * w * 0.8 + (h1(i * 3.3 + 1) - 0.5) * w * 0.12, hw = (w / n) * (0.3 + 0.3 * h1(i * 5.1 + 2)), o = (0.55 + 0.45 * h1(i * 7.7 + 3)) * (0.86 + 0.14 * Math.sin(t * 0.5 + i * 1.9));
    return <path key={i} d={`M ${f1(cx + ux * len - hw * 1.3)} ${f1(y + uy * len)} L ${f1(cx + ux * len + hw * 1.3)} ${f1(y + uy * len)} L ${f1(cx + hw)} ${f1(y)} L ${f1(cx - hw)} ${f1(y)} Z`} opacity={o} />; });
  const grad = (gid: string, col: string) => <linearGradient id={gid} gradientUnits="userSpaceOnUse" x1={x + ux * len} y1={y + uy * len} x2={x} y2={y}><stop offset="0" stopColor={col} stopOpacity={0} /><stop offset="0.06" stopColor={col} stopOpacity={1} /><stop offset="0.8" stopColor={col} stopOpacity={0.85} /><stop offset="1" stopColor={col} stopOpacity={0} /></linearGradient>;
  return (
    <g>
      <defs>{grad(`${id}p`, tint)}{grad(`${id}l`, '#FFEFB4')}<filter id={`${id}b`} x="-60%" y="-20%" width="220%" height="140%"><feGaussianBlur stdDeviation={blur} /></filter></defs>
      <g fill={`url(#${id}p)`} opacity={paint * k} filter={`url(#${id}b)`}>{sh}</g>
      <g fill={`url(#${id}l)`} opacity={0.7 * k} filter={`url(#${id}b)`} style={{mixBlendMode: 'screen'}}>{sh}</g>
    </g>
  );
};
/** the pool of light where the rays stand on the ground (a flat oval, never a ring) */
export const LightPool: React.FC<{id: string; x: number; y: number; rx: number; ry: number; k: number}> = ({id, x, y, rx, ry, k}) => (k <= 0.004 ? null :
  <g opacity={k}>
    <defs><radialGradient id={id}><stop offset="0" stopColor="#FFF6C0" stopOpacity={0.95} /><stop offset="0.55" stopColor="#F4EC9C" stopOpacity={0.5} /><stop offset="1" stopColor="#F0E88C" stopOpacity={0} /></radialGradient></defs>
    <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={`url(#${id})`} />
    <ellipse cx={x} cy={y} rx={rx * 0.8} ry={ry * 0.8} fill={`url(#${id})`} style={{mixBlendMode: 'screen'}} />
  </g>
);

/* ============================================================================================================ the limb, a row of leaves, the gold shafts */
/** THE LOW LIMB OF THE ONE TREE AS FLAT ART, laid over the 3D limb (which ends in a square cut where the drawn branch begins
    and is a little thicker than it): one tapering piece from the trunk to a little way along the drawn branch, in the
    branch's own bark colour, so a close lens sees ONE limb with no joint. Draw it AFTER <FruitBranch> and before what sits
    on the branch. `pose` = the branch's pose for this camera. */
export const LimbArt: React.FC<{id: string; cam: Cam3; look: GardenLook; pose: BranchPose}> = ({id, cam, look, pose}) => {
  const {pts, s} = pose, [p0, p1, p2] = pts, bc: Pt = [2 * p1[0] - (p0[0] + p2[0]) / 2, 2 * p1[1] - (p0[1] + p2[1]) / 2], on = bez2(p0 as Pt, bc, p2 as Pt, 0.05);
  const A = place(cam, [0.05, 1.45, 0.08]), B = place(cam, [0.11, 1.66, 0.25]), a: Pt = [A.x, A.y], b: Pt = [B.x, B.y], c: Pt = [2 * b[0] - (a[0] + p0[0]) / 2, 2 * b[1] - (a[1] + p0[1]) / 2];
  const N = 14, up: string[] = [], dn: string[] = [], bark = hexMix(look.bark, '#2E2620', 0.55), ink = Math.max(3.5, s * 0.0055), wEnd = lerp(0.031, 0.009, 0.05) * s;
  const at = (u: number): Pt => (u <= 1 ? bez2(a, c, p0 as Pt, u) : [lerp(p0[0], on[0], (u - 1) / 0.12), lerp(p0[1], on[1], (u - 1) / 0.12)]);
  for (let i = 0; i <= N; i++) { const u = (i / N) * 1.12, p = at(u), q1 = at(Math.min(1.12, u + 0.02)), q0 = at(Math.max(0, u - 0.02)), d = unit(q1[0] - q0[0], q1[1] - q0[1]), w = u >= 1 ? wEnd : lerp(0.076 * A.ppm, wEnd, Math.pow(u, 0.75)); up.push(`${f1(p[0] - d[1] * w)} ${f1(p[1] + d[0] * w)}`); dn.push(`${f1(p[0] + d[1] * w)} ${f1(p[1] - d[0] * w)}`); }
  return (
    <g>
      {/* it comes out of the trunk: the first third fades in (no cut end lies on the trunk) */}
      <defs><linearGradient id={id} gradientUnits="userSpaceOnUse" x1={a[0]} y1={a[1]} x2={p0[0]} y2={p0[1]}><stop offset="0" stopColor="#fff" stopOpacity={0} /><stop offset="0.34" stopColor="#fff" stopOpacity={1} /></linearGradient><mask id={`${id}m`} maskUnits="userSpaceOnUse" x={-400} y={-400} width={1900} height={2800}><rect x={-400} y={-400} width={1900} height={2800} fill={`url(#${id})`} /></mask></defs>
      <g mask={`url(#${id}m)`}>
        <path d={`M ${up.join(' L ')} L ${dn.slice().reverse().join(' L ')} Z`} fill={bark} />
        <path d={`M ${up.join(' L ')} M ${dn.join(' L ')}`} fill="none" stroke={INK} strokeWidth={ink} strokeLinejoin="round" strokeLinecap="butt" />
      </g>
    </g>
  );
};
/** A SHORT ROW OF A LEAF COVER'S OWN LEAVES, two deep, lying across the place where a drawn arm comes up out of the cover (the
    arm is clipped a little below `y`; the row hides the cut). `front`: the lighter leaves of a cover's top row, with veins;
    without it the dark flat leaves of a cover's caption band. `lift` = the cover's own lift. Everything from about `y` down
    to `y` + one leaf is solid between x0 and x1. */
export const LeafRow: React.FC<{x0: number; x1: number; y: number; leaf: number; look: GardenLook; t: number; seed?: number; lift?: number; front?: boolean}> = ({x0, x1, y, leaf, look, t, seed = 1, lift = 0, front}) => {
  const sp = leaf * 0.34, n = Math.ceil((x1 - x0) / sp), calm = hexMix(hexMix(look.cover[0], look.cover[1], 0.22), '#A6C456', lift * 0.38), edge = hexMix(INK, look.cover[0], 0.55), out: React.ReactNode[] = [];
  for (let r = 2; r >= 0; r--) for (let i = 0; i <= n; i++) {
    const k = seed * 37 + r * 19 + i * 5, x = x0 + i * sp + (r % 2) * sp * 0.5 + (h1(k) - 0.5) * sp * 0.4, L = leaf * (0.84 + 0.3 * h1(k + 3)), tone = h1(k + 2) > 0.74 ? 2 : 1, top = front && r === 0;
    out.push(<OvalLeaf key={`${r}-${i}`} x={x} y={y + leaf * (0.92 + 0.3 * r) + h1(k + 1) * leaf * 0.1} L={L} rot={(h1(k + 4) - 0.5) * (r === 0 ? 52 : 80) + Math.sin(t * 1.1 + k * 0.7) * 1.4}
      fill={top ? hexMix(look.cover[tone], '#A6C456', lift) : front ? hexMix(look.cover[r === 1 ? 1 : 0], '#A6C456', lift * 0.74) : calm} vein={top ? look.cover[Math.min(2, tone + 1)] : undefined} ink={front ? 4.5 : 3} edge={front ? INK : edge} />);
  }
  return <g>{out}</g>;
};
/** BROAD SOFT SHAFTS OF GOLD LIGHT, each placed by hand (so a whole head stands inside one shaft and no dark gap crosses it):
    `items` = where each shaft stands on the line y (px) and its half width; they come from the upper RIGHT (`ang` degrees off
    upright). Laid twice like Beams: warm paint, then added light. Never a ring, never a disc. */
export const Shafts: React.FC<{id: string; y: number; ang?: number; len?: number; items: {x: number; hw: number; o?: number}[]; k?: number; t: number; blur?: number; paint?: number; tint?: string}> = ({id, y, ang = 26, len = 2600, items, k = 1, t, blur = 40, paint = 0.3, tint = '#FFC94A'}) => {
  if (k <= 0.004) return null;
  const a = ang * D2R, ux = Math.sin(a), uy = -Math.cos(a), x0 = items[0]?.x ?? 540;
  const sh = items.map((q, i) => <path key={i} d={`M ${f1(q.x + ux * len - q.hw * 1.35)} ${f1(y + uy * len)} L ${f1(q.x + ux * len + q.hw * 1.35)} ${f1(y + uy * len)} L ${f1(q.x + q.hw)} ${f1(y)} L ${f1(q.x - q.hw)} ${f1(y)} Z`} opacity={(q.o ?? 1) * (0.88 + 0.12 * Math.sin(t * 0.5 + i * 1.9))} />);
  const grad = (gid: string, col: string) => <linearGradient id={gid} gradientUnits="userSpaceOnUse" x1={x0 + ux * len} y1={y + uy * len} x2={x0} y2={y}><stop offset="0" stopColor={col} stopOpacity={0} /><stop offset="0.08" stopColor={col} stopOpacity={1} /><stop offset="0.82" stopColor={col} stopOpacity={0.9} /><stop offset="1" stopColor={col} stopOpacity={0} /></linearGradient>;
  return (
    <g>
      <defs>{grad(`${id}p`, tint)}{grad(`${id}l`, '#FFEFB4')}<filter id={`${id}b`} x="-80%" y="-30%" width="260%" height="160%"><feGaussianBlur stdDeviation={blur} /></filter></defs>
      <g fill={`url(#${id}p)`} opacity={paint * k} filter={`url(#${id}b)`}>{sh}</g>
      <g fill={`url(#${id}l)`} opacity={0.6 * k} filter={`url(#${id}b)`} style={{mixBlendMode: 'screen'}}>{sh}</g>
    </g>
  );
};
/* ============================================================================================================ grass */
/** one grass blade: a pointed leaf from its foot (x, y), `L` long, leaning `a` radians (positive = to the right) */
export const bladeD = (x: number, y: number, L: number, w: number, a: number) => {
  const tx = x + Math.sin(a) * L, ty = y - Math.cos(a) * L, mx = x + Math.sin(a * 0.4) * L * 0.5, my = y - L * 0.55;
  return `M ${f1(x - w)} ${f1(y)} Q ${f1(mx - w * 0.6)} ${f1(my)} ${f1(tx)} ${f1(ty)} Q ${f1(mx + w * 0.6)} ${f1(my)} ${f1(x + w)} ${f1(y)} Z`;
};
/** TALL GRASS IN FRONT OF A BODY: a fringe of inked blades along its top and a quiet body under it. Everything from `top` down
    is SOLID. No tip rises more than `rise` px above `top`. (SinShotsA's private TallGrass; this file's own copy.) */
export const TallGrass: React.FC<{id: string; top: Fx; rise?: Fx; bottom?: number; x0?: number; x1?: number; blade?: number; dense?: number; look: GardenLook; t: number; seed?: number;
  wind?: number; bow?: (x: number, y: number) => number; tones?: [string, string, string]; glow?: number; count?: number; fringe?: number}> =
({id, top, rise = 60, bottom = 1980, x0 = -60, x1 = 1140, blade: B = 150, dense = 1, look, t, seed = 1, wind = 3, bow, tones, glow = 0, count, fringe = 140}) => {
  const Bc = count ?? B, tn = tones ?? look.blade, N = 36, span = x1 - x0, xs = Array.from({length: N + 1}, (_, i) => lerp(x0, x1, i / N));
  const yMin = Math.min(...xs.map((x) => fxAt(top, x))), yQ = yMin + fringe * 0.7, cTop = hexMix(hexMix(tn[0], tn[1], 0.62), '#F4EDA8', glow * 0.1), cBot = hexMix(tn[0], '#10281A', 0.5);
  const colAt = (y: number) => hexMix(cTop, cBot, c01((y - yQ) / Math.max(200, bottom - yQ)));
  const ink = hexMix(INK, tn[0], 0.5), sw = Math.max(1.6, B * 0.016);
  const leanAt = (x: number, y: number, k: number, r: number, wide: number) => ((wind + Math.sin(t * 1.2 + x * 0.008 + r) * 2.4 + (h1(k + 4) - 0.5) * wide + (bow ? bow(x, y) : 0)) * Math.PI) / 180;
  const inked: React.ReactNode[] = [], quiet: React.ReactNode[] = [];
  for (let r = 0; r < 2; r++) {
    const per = Math.max(4, Math.round((span / (Bc * 0.105)) * dense * (r === 0 ? 2.3 : 1.25)));
    for (let i = 0; i < per; i++) {
      const k = seed * 53 + r * 131 + i * 3, x = lerp(x0, x1, (i + h1(k)) / per), ty = fxAt(top, x), up = fxAt(rise, x);
      const y0 = ty + fringe * (r === 0 ? 0.2 + 0.3 * h1(k + 1) : 0.58 + 0.4 * h1(k + 1)), a = leanAt(x, y0, k, r, 28), ca = Math.max(0.45, Math.cos(a));
      const L = r === 0 ? (y0 - ty + up * (0.55 + 0.45 * h1(k + 6))) / ca : Math.min(B * (0.7 + 0.75 * h1(k + 2)), (y0 - (ty - up * 0.9)) / ca);
      const tone = r === 0 ? (h1(k + 5) > 0.45 ? 2 : 1) : h1(k + 5) > 0.7 ? 2 : h1(k + 5) > 0.3 ? 1 : 0;
      inked.push(<path key={`${r}-${i}`} d={bladeD(x, y0, L, B * (0.05 + 0.035 * h1(k + 3)), a)} fill={glow > 0 ? hexMix(tn[tone], '#F4EDA8', glow * (0.34 - r * 0.1)) : tn[tone]} stroke={ink} strokeWidth={sw} strokeLinejoin="round" />);
    }
  }
  const rowQ = B * 0.8;
  for (let r = 0; yMin + fringe + r * rowQ - B * 0.6 < bottom; r++) {
    const Br = B * (1.25 + 0.2 * r), per = Math.max(3, Math.round((span / (Bc * (1.25 + 0.2 * r) * 0.15)) * dense));
    for (let i = 0; i < per; i++) {
      const k = seed * 71 + r * 97 + i * 5, x = lerp(x0, x1, (i + h1(k)) / per), ty = fxAt(top, x);
      const y0 = ty + fringe * 0.95 + r * rowQ + Br * (0.25 + 0.45 * h1(k + 1)), a = leanAt(x, y0, k, r + 2, 24), ca = Math.max(0.45, Math.cos(a));
      const L = Math.min(Br * (0.9 + 0.6 * h1(k + 2)), (y0 - (ty + fringe * 0.42)) / ca), cc = colAt(y0 - L * 0.5);
      quiet.push(<path key={`q${r}-${i}`} d={bladeD(x, y0, L, Br * (0.06 + 0.04 * h1(k + 3)), a)} fill={hexMix(cc, h1(k + 5) > 0.5 ? tn[2] : '#0A1E10', 0.07 + 0.07 * h1(k + 7))} />);
    }
  }
  const bodyD = `M ${xs.map((x) => `${f1(x)} ${f1(fxAt(top, x) + B * 0.05)}`).join(' L ')} L ${x1} ${bottom} L ${x0} ${bottom} Z`;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}g`} gradientUnits="userSpaceOnUse" x1={0} y1={yQ} x2={0} y2={bottom}><stop offset="0" stopColor={cTop} /><stop offset="1" stopColor={cBot} /></linearGradient>
        <linearGradient id={`${id}d`} gradientUnits="userSpaceOnUse" x1={0} y1={yMin + fringe} x2={0} y2={bottom}><stop offset="0" stopColor={cBot} stopOpacity={0} /><stop offset="1" stopColor={cBot} stopOpacity={0.3} /></linearGradient>
      </defs>
      <path d={bodyD} fill={`url(#${id}g)`} />
      {inked}
      {quiet}
      <path d={bodyD} fill={`url(#${id}d)`} />
    </g>
  );
};
/** short grass standing on the ground in the world (metres), in front of and behind a small thing: loose tufts, far ones paler */
export const Tufts: React.FC<{cam: Cam3; look: GardenLook; t: number; seed?: number; n: number; x: [number, number]; z: [number, number]; h?: number; skip?: (x: number, z: number) => boolean}> = ({cam, look, t, seed = 1, n, x, z, h = 0.16, skip}) => {
  const it: {x: number; y: number; ppm: number; d: number; i: number}[] = [];
  for (let i = 0; i < n; i++) {
    const wx = lerp(x[0], x[1], h1(seed * 7 + i * 1.31)), wz = lerp(z[0], z[1], h1(seed * 11 + i * 2.17));
    if (skip && skip(wx, wz)) continue;
    const q = place(cam, [wx, 0, wz]);
    if (q.depth < 0.3 || q.x < -120 || q.x > 1200 || q.y < 0 || q.y > 2200) continue;
    it.push({x: q.x, y: q.y, ppm: q.ppm, d: q.depth, i});
  }
  it.sort((a, b) => b.d - a.d);
  const ink = hexMix(INK, look.blade[0], 0.5);
  return <g>{it.map((cq) => <g key={cq.i}>{[0, 1, 2, 3, 4].map((b) => { const k = seed * 17 + cq.i * 13 + b * 5, a = ((b / 4 - 0.5) * 60 + (h1(k) - 0.5) * 18 + Math.sin(t * 1.2 + cq.i + b) * 2.4) * D2R, L = h * cq.ppm * (0.5 + 0.6 * h1(k + 1));
    return <path key={b} d={bladeD(cq.x + (b - 2) * 0.014 * cq.ppm, cq.y, L, 0.011 * cq.ppm, a)} fill={look.blade[h1(k + 2) > 0.6 ? 2 : h1(k + 2) > 0.25 ? 1 : 0]} stroke={ink} strokeWidth={Math.max(1.2, cq.ppm * 0.0035)} strokeLinejoin="round" />; })}</g>)}</g>;
};

/* ============================================================================================================ the trunk, the bush, the ground */
/** the trunk of the one tree as flat art over the 3D trunk (a box when the lens is near): dark bark, its lit edge toward the
    rays, long bark lines. `e0` = the x of its right edge in px. (The close hand of the opening draws the same; its piece is private.) */
export const TrunkArt: React.FC<{id: string; e0: number; lit?: number}> = ({id, e0, lit = 1}) => {
  const ex = (y: number) => e0 + 15 * Math.sin(y / 240 + 1) + 80 * Math.pow(c01((y - 1450) / 470), 2) + 46 * c01((300 - y) / 300);
  const ys = Array.from({length: 26}, (_, i) => -40 + i * 80), edge = ys.map((y) => `${ex(y).toFixed(1)} ${y}`).join(' L ');
  return (
    <g>
      <defs>
        <linearGradient id={`${id}k`} gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={e0} y2={0}><stop offset="0" stopColor="#2C241C" /><stop offset="0.6" stopColor="#463A2E" /><stop offset="0.9" stopColor={hexMix('#4E4336', '#5E5142', lit)} /><stop offset="1" stopColor={hexMix('#5A4E40', '#7A6B56', lit)} /></linearGradient>
        <linearGradient id={`${id}c`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0C1E12" stopOpacity={0.95} /><stop offset="1" stopColor="#0C1E12" stopOpacity={0} /></linearGradient>
      </defs>
      <path d={`M -40 -40 L ${edge} L -40 1960 Z`} fill={`url(#${id}k)`} />
      {[0.1, 0.24, 0.37, 0.52, 0.66, 0.8].map((u, i) => { const x = e0 * u, y0 = -30 + 90 * ((i * 37) % 5); return <path key={i} d={`M ${x} ${y0} C ${x + 16} ${y0 + 320}, ${x - 14} ${y0 + 660}, ${x + 10} ${y0 + 1000} S ${x - 8} ${y0 + 1600}, ${x + 12} 1960`} fill="none" stroke="#1E1812" strokeOpacity={0.55} strokeWidth={5} strokeLinecap="round" />; })}
      {[0.3, 0.6, 0.86].map((u, i) => { const x = e0 * u, y0 = 380 + i * 420; return <path key={`k${i}`} d={`M ${x} ${y0} q 10 60 -4 130`} fill="none" stroke="#8A7A62" strokeOpacity={0.4} strokeWidth={4} strokeLinecap="round" />; })}
      <path d={`M ${edge}`} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <rect x={-40} y={-40} width={e0 + 140} height={380} fill={`url(#${id}c)`} />
    </g>
  );
};
/** THE FIG BUSH IN FRONT OF A BODY, in the light of the shot: SinWorld's bush is always full green, so it is muted here.
    `grey` 0 = the gold morning's green, 1 = the grey garden. Solid from `top` down. */
export const Bush: React.FC<{id: string; top: Fx; x0: number; x1: number; bottom: number; leaf: number; look: GardenLook; t: number; grey?: number; seed?: number; bright?: number}> = ({grey = 1, bright = 1, ...p}) => (
  <g style={{filter: `saturate(${lerp(0.95, 0.42, grey).toFixed(2)}) brightness(${(lerp(1, 0.94, grey) * bright).toFixed(3)})`}}><FigBushCover {...p} look={{...p.look}} /></g>
);
/** a person let down behind a bush is cut off inside it (nothing of the body may ever show under or beside the leaves) */
export const cutBelow = (id: string, yMax: number, el: React.ReactNode) => <g><defs><clipPath id={id}><rect x={-400} y={-400} width={1880} height={yMax + 400} /></clipPath></defs><g clipPath={`url(#${id})`}>{el}</g></g>;
/** a flat patch on the ground (world metres): the outline of the points `at(u, s)` for u in [u0, u1] along a line and s = -half..half across */
const groundPatch = (cam: Cam3, P: (u: number, s: number) => V3, u0: number, u1: number, half: (q: number) => number, N = 28) => {
  const L: string[] = [], R: string[] = [];
  for (let i = 0; i <= N; i++) { const q = i / N, u = lerp(u0, u1, q), w = half(q), a = projectPoint(cam, P(u, -w)), b = projectPoint(cam, P(u, w)); if (a.depth < 0.35 || b.depth < 0.35) continue; L.push(`${f1(a.x)} ${f1(a.y)}`); R.unshift(`${f1(b.x)} ${f1(b.y)}`); }
  return L.length < 2 ? '' : `M ${L.join(' L ')} L ${R.join(' L ')} Z`;
};
/** BARE PALE GROUND along a line on the ground (from `o`, toward `dir`, metres): flat 2D art over the 3D ground, so no grass tuft
    stands inside it and a shadow is read on clean ground; and, laid on it, the low light itself (`light` 0..1). */
export const PaleGround: React.FC<{id: string; cam: Cam3; o: V3; dir: Pt; from: number; to: number; half: number; light?: number; tone?: [string, string]}> = ({id, cam, o, dir, from, to, half, light = 0.25, tone = ['#BDBCAB', '#C6C6BA']}) => {
  const ac: Pt = [dir[1], -dir[0]], P = (u: number, s: number): V3 => [o[0] + dir[0] * u + ac[0] * s, 0.02, o[2] + dir[1] * u + ac[1] * s];
  const d = groundPatch(cam, P, from, to, (q) => half * (0.3 + 0.7 * Math.pow(Math.sin(Math.PI * c01(0.04 + 0.92 * q)), 0.35)) * (1 + 0.06 * Math.sin(q * 40 + 1)));
  if (!d) return null;
  const n0 = projectPoint(cam, P(to, 0)), n1 = projectPoint(cam, P(from, 0));
  return (
    <g>
      <defs>
        <linearGradient id={`${id}g`} gradientUnits="userSpaceOnUse" x1={n0.x} y1={n0.y} x2={n1.x} y2={n1.y}><stop offset="0" stopColor={tone[0]} /><stop offset="1" stopColor={tone[1]} /></linearGradient>
        <filter id={`${id}f`} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation={13} /></filter><filter id={`${id}h`} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation={34} /></filter>
      </defs>
      <path d={d} fill={`url(#${id}g)`} filter={`url(#${id}f)`} opacity={0.96} />
      {light > 0.004 && <g style={{mixBlendMode: 'screen'}} opacity={light}><path d={groundPatch(cam, P, from + 0.3, to - 0.3, () => half * 0.8, 14)} fill="#F3E8C2" filter={`url(#${id}h)`} /></g>}
    </g>
  );
};
/** the flat shadow of the fig bush itself: from its front line (x0..x1 at depth z) toward `dir`, `len` metres, with a leafy far edge */
export const BushShadow: React.FC<{cam: Cam3; x0: number; x1: number; z: number; dir: Pt; len: number; dark?: number}> = ({cam, x0, x1, z, dir, len, dark = 0.4}) => {
  const N = 26, near: string[] = [], far: string[] = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, x = lerp(x0, x1, u), edge = Math.sin(Math.PI * u), l = len * (0.5 + 0.5 * Math.sqrt(edge)) * (1 + 0.07 * Math.sin(i * 2.3) + 0.05 * Math.sin(i * 5.1 + 1));
    const a = projectPoint(cam, [x, 0.02, z - 0.3]), cq = projectPoint(cam, [x + dir[0] * l, 0.02, z + dir[1] * l]);
    if (a.depth < 0.2) continue;
    near.push(`${f1(a.x)} ${f1(a.y)}`); far.unshift(`${f1(cq.x)} ${f1(Math.min(2400, cq.depth < 0.2 ? 2400 : cq.y))}`);
  }
  return near.length < 2 ? null : <path d={`M ${near.join(' L ')} L ${far.join(' L ')} Z`} fill="#0E120C" opacity={dark} />;
};
/** A FLY (shot 24): a small dark body, two pale wings that blur while it flies and fold when it has landed. (x, y) px, `s` px long. */
export const Fly: React.FC<{x: number; y: number; s: number; rot: number; flying: number; f: number}> = ({x, y, s, rot, flying, f}) => (
  <g transform={`translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)})`}>
    <ellipse cx={-s * 0.12} cy={-s * 0.3} rx={s * 0.42} ry={s * lerp(0.13, 0.24 + 0.1 * Math.abs(Math.sin(f)), flying)} fill="#E8ECEC" opacity={lerp(0.7, 0.42, flying)} transform={`rotate(${lerp(-12, -34 + 14 * Math.sin(f), flying).toFixed(1)})`} />
    <ellipse cx={-s * 0.02} cy={-s * 0.26} rx={s * 0.38} ry={s * lerp(0.12, 0.2 + 0.1 * Math.abs(Math.cos(f)), flying)} fill="#E8ECEC" opacity={lerp(0.6, 0.36, flying)} transform={`rotate(${lerp(8, 26 - 14 * Math.sin(f), flying).toFixed(1)})`} />
    <ellipse cx={-s * 0.1} cy={0} rx={s * 0.34} ry={s * 0.19} fill="#22201E" stroke={INK} strokeWidth={Math.max(1.4, s * 0.06)} />
    <circle cx={s * 0.27} cy={-s * 0.02} r={s * 0.16} fill="#2E2A28" stroke={INK} strokeWidth={Math.max(1.4, s * 0.06)} />
    {flying < 0.5 && <path d={`M ${f1(-s * 0.2)} ${f1(s * 0.16)} l ${f1(-s * 0.12)} ${f1(s * 0.2)} M ${f1(0)} ${f1(s * 0.17)} l ${f1(s * 0.02)} ${f1(s * 0.22)} M ${f1(s * 0.16)} ${f1(s * 0.14)} l ${f1(s * 0.14)} ${f1(s * 0.2)}`} fill="none" stroke={INK} strokeWidth={Math.max(1.2, s * 0.05)} strokeLinecap="round" opacity={1 - flying * 2} />}
  </g>
);
