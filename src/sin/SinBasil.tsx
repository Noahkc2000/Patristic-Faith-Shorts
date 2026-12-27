/* "Where did sin come from?" (sin): ST BASIL'S ROOM, shots 26, 27 and 28 (62.33 to 70.53 s).
   The voice (the narrator's, never his): "St. Basil the Great explained it with an eye: / God made the eye, not blindness. /
   Blindness is only sight, gone."  His lips stay closed in all three shots: the eye lines are our paraphrase of his homily
   "That God is not the cause of evils" (dated 369); the picture of the eye and blindness is his own.

   26 StBasilWrites  a small plastered room in Caesarea of Cappadocia, night, ONE small clay oil lamp. He sits on a bench at a plain flat table:
                     dips the reed pen, writes the end of a line, then draws one curved line on "eye". Level, locked camera.
   27 TheEye         his page, seen as he sees it: the drawn eye, whole and bright. On "not blindness" his left arm comes in
                     from the left between the lamp and the page, and ITS SHADOW lies over the eye. No ink is added.
   28 SightGone      the same page, closer, in that shadow: the outline is still there. The arm draws away on "sight" (its shadow
                     leaves the eye with it), and on "gone" it comes back and the shadow lies over the eye again. Held.

   WHAT IS WHERE (metres; y = 0 is the floor; he faces +z, toward the camera of shot 26; his LEFT is +x = the picture's right):
     the table 1.32 x 0.74, its top at 0.56 m (the card's 70 cm table lowered, so the top is at the height of this
     figure's elbows: skill tool-handling, "lower the work surface"); he sits behind it; the leaf in front of him, a little
     to his right; the inkwell at his right hand; a small clay lamp on a low wooden block on the table at his left, beyond the top of the leaf.
   2D people are painted OVER the 3D set: his seated body is drawn, then the table and what stands on it (a second 3D layer), then
   his sleeves, his head (the ONLY part that comes from the rig), his hands, the pen and the lamp (flat art placed through the shot's
   own camera). The body, sleeves and hands are drawn here (fix round 2026-12-27).

   EXPORT: <SinShotsBasil frame={absoluteFrameOfTheVideo} /> draws nothing outside shots 26 to 28. Every time is a word time
   from sinTimes.ts. No Math.random. Mounted by the video file once, over the whole video (see docs/sin/build_notes_basil.md). */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Over, Wrap} from '../joseph/JosephScenes';
import {InkBox, Stylized3DEnvironment, type Char3, type V3} from '../engine/Stylized3DEnvironment';
import {PAINTED_PRESETS, PaintedWorld, paintedRig, type PaintedPreset} from '../engine/PaintedLight';
import {LampRig, LampstandStyle, lampLook} from '../engine/Lampstand';
import {Lit} from '../engine/light/LightKit';
import {pickPlan} from '../engine/light/LightPlan';
import {at3, charKey3, lampPlans3} from '../engine/light/LightPlan3';
import type {Cam3} from '../engine/camera/Lens';
import {projectPoint} from '../engine/camera/Lens';
import {frameExact} from '../engine/camera/CameraStd';
import {Chest, Ground, LightPool, Wall} from '../engine/sets/Kit';
import {SceneWrapper} from '../engine/SceneWrapper';
import {FocusVignette} from '../engine/ViewerFocus';
import {LampFlame} from '../engine/world/WorldFx';
import {KeyWord, Label} from '../engine/words/WordsKit';
import {BASIL} from '../characters/cast';
import type {Look} from '../characters/Person';
import {proportionOf} from '../characters/Proportions';
import {FPS} from '../theme';
import {CUT, at, shotFrames} from './sinTimes';

type Pt = [number, number];
type PP = {x: number; y: number; scale: number};
const INK = '#1B1611';
const c01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** a move that starts and stops softly (never linear) */
const ease = (x: number) => { const k = c01(x); return k * k * k * (k * (k * 6 - 15) + 10); };
const seg = (t: number, a: number, b: number) => ease((t - a) / (b - a));
const never = (x: unknown) => x as never;
const f1 = (n: number) => n.toFixed(1);

/* ============================================================================================================ the times */
const S26 = CUT[26], S27 = CUT[27], S28 = CUT[28];
/** the spoken words these three shots hang on */
const WD = {
  explained: at('explained', S26), eyeA: at('eye', S26), not: at('not', S27), blindness: at('blindness', S27),
  sight: at('sight', S28), gone: at('gone', S28),
};
/** the first and the frame after the last frame of this file's part of the video */
export const BASIL_FRAMES: [number, number] = [shotFrames(26)[0], shotFrames(28)[1]];

/* ============================================================================================================ his look
   From his icon (CLAUDE.md section 11): FULL DARK HAIR, a long dark POINTED beard, a thin grave face. The cast's BASIL is the
   start; `halo` is off (no ring, disc or glow at his head, ever), the cloak is plain (the crossed pattern is a later icon
   convention), the cheeks a little hollow. The beard: the cast's 'pointed' beard is so long that
   the table hid its POINT and it read as a block in front of him (fix round, 2026-12-27): 'medium' + 'wisp' ends in a real point on
   his chest, long and thin as in the icon. */
export const ST_BASIL: Look = lampLook({...BASIL, halo: false, bishopPattern: 'plain', face: {...BASIL.face, hollow: true, hollowSoft: true}, beard: 'medium', beardCut: 'wisp'});
/** the same man for the shot where only his HEAD comes from the rig: a plain cream robe, so nothing else shows round the beard */
const BASIL_HEAD: Look = {...ST_BASIL, bishop: false, phelonion: undefined, belt: undefined, robe: '#E9DFC8', robeShade: '#E9DFC8'};
const SKIN = ST_BASIL.skin, SKIN_SH = ST_BASIL.skinShade ?? '#C08F66', CLOAK = ST_BASIL.phelonion ?? '#E9DFC8', CLOAK_SH = '#B9AB8C';

/* ============================================================================================================ the pen's path
   ONE path for both views (the room and the page), in the LEAF's own centimetres: u = from his left to his right, v = down the
   page toward him; the leaf is 20 wide and 25 tall, its middle is (0, 0). `lift` = centimetres above the leaf. */
const EYE = {u: 0, v: 1.5, w: 3.1, up: 2.75, down: 2.06, iris: 1.0, irisV: 1.32};
const INKWELL = {u: 11.8, v: -2};
const REST = {u: 6.3, v: 5.6};
const PT = (() => {
  const lift = S26 + 0.34, go = S26 + 0.58, land = WD.explained - 0.04, writeEnd = WD.eyeA - 0.27;
  const up0 = WD.eyeA, up1 = up0 + 0.46, lo0 = up1 + 0.2, lo1 = lo0 + 0.4, ir0 = lo1 + 0.12, ir1 = ir0 + 0.3, dot0 = ir1 + 0.07, dot1 = dot0 + 0.1, out0 = dot1 + 0.06, out1 = out0 + 0.4;
  return {lift, go, land, writeEnd, up0, up1, lo0, lo1, ir0, ir1, dot0, dot1, out0, out1};
})();
const bez = (k: number, a: Pt, c: Pt, b: Pt): Pt => [(1 - k) * (1 - k) * a[0] + 2 * k * (1 - k) * c[0] + k * k * b[0], (1 - k) * (1 - k) * a[1] + 2 * k * (1 - k) * c[1] + k * k * b[1]];
const E0: Pt = [EYE.u - EYE.w, EYE.v], E1: Pt = [EYE.u + EYE.w, EYE.v], EUP: Pt = [EYE.u, EYE.v - EYE.up], EDN: Pt = [EYE.u, EYE.v + EYE.down];
const IR_A0 = -0.6;
const irisPt = (k: number): Pt => { const a = IR_A0 + k * Math.PI * 2.08; return [EYE.u + EYE.iris * Math.cos(a), EYE.irisV + EYE.iris * Math.sin(a)]; };
/** a stroke: the pen starts gently, runs, and slows into the end */
const stroke = (t: number, a: number, b: number) => { const k = c01((t - a) / (b - a)); return k * k * (3 - 2 * k); };
const hop = (k: number, a: Pt, b: Pt, h: number) => ({u: mix(a[0], b[0], k), v: mix(a[1], b[1], k), lift: h * Math.sin(Math.PI * k)});
type Pen = {u: number; v: number; lift: number; /** the nib is wet with ink */ wet: number};
const penAt = (t: number): Pen => {
  const P = PT, W0: Pt = [-1.3, -3.5], W1: Pt = [1.5, -3.5];
  if (t < P.go) {   // in the inkwell: a small stir, then the pen comes up
    const k = seg(t, P.lift, P.go);
    return {u: INKWELL.u + 0.25 * Math.sin((t - S26) * 9) * (1 - k), v: INKWELL.v, lift: mix(-1.7 + 0.25 * Math.sin((t - S26) * 11), 3.2, k), wet: 1};
  }
  if (t < P.land) { const k = seg(t, P.go, P.land); return {u: mix(INKWELL.u, W0[0], k), v: mix(INKWELL.v, W0[1], k), lift: 3.2 * (1 - k) + 1.6 * Math.sin(Math.PI * k), wet: 1}; }
  if (t < P.writeEnd) {   // the last letters of a line: small round strokes, a tiny lift between them
    const k = stroke(t, P.land, P.writeEnd), ph = (t - P.land) * 5.4 * Math.PI * 2;
    return {u: mix(W0[0], W1[0], k) + 0.1 * Math.sin(ph * 0.5), v: W0[1] + 0.34 * Math.sin(ph), lift: 0.5 * Math.max(0, Math.sin(ph * 0.5 + 1) - 0.8), wet: 1};
  }
  if (t < P.up0) return {...hop(seg(t, P.writeEnd, P.up0), W1, E0, 1.3), wet: 1};
  if (t < P.up1) { const q = bez(stroke(t, P.up0, P.up1), E0, EUP, E1); return {u: q[0], v: q[1], lift: 0, wet: 1}; }
  if (t < P.lo0) return {...hop(seg(t, P.up1, P.lo0), E1, E0, 1.1), wet: 1};
  if (t < P.lo1) { const q = bez(stroke(t, P.lo0, P.lo1), E0, EDN, E1); return {u: q[0], v: q[1], lift: 0, wet: 1}; }
  if (t < P.ir0) return {...hop(seg(t, P.lo1, P.ir0), E1, irisPt(0), 0.8), wet: 1};
  if (t < P.ir1) { const q = irisPt(stroke(t, P.ir0, P.ir1)); return {u: q[0], v: q[1], lift: 0, wet: 1}; }
  if (t < P.dot1) { const k = seg(t, P.ir1, P.dot0); return {...hop(k, irisPt(1), [EYE.u, EYE.irisV], 0.5), wet: 1}; }
  const k = seg(t, P.out0, P.out1), b = 0.12 * Math.sin((t - P.out1) * 1.3);
  return {u: mix(EYE.u, REST.u, k) + b, v: mix(EYE.irisV, REST.v, k) + b * 0.6, lift: mix(0, 1.6, k), wet: 1};
};
/** how much of each stroke of the eye is on the leaf (0 to 1) */
const inkAt = (t: number) => ({up: stroke(t, PT.up0, PT.up1), lo: stroke(t, PT.lo0, PT.lo1), iris: stroke(t, PT.ir0, PT.ir1), dot: c01((t - PT.dot0) / (PT.dot1 - PT.dot0)),
  /** the letters of the last line he writes in shot 26 */ line: stroke(t, PT.land, PT.writeEnd)});

/* ============================================================================================================ REAL HANDS AND SLEEVES
   (fix round 2026-12-27: "a wooden sausage", "a jointed paper puppet"). A finger, a thumb and a sleeve are all one kind of
   shape: a soft limb round a bent middle line. Its BASE IS OPEN, so it grows out of the palm (or the shoulder) and never has a
   round cap or a line of its own there. A hand = one ink silhouette under everything, then the skin, then thin skin-dark lines. */
type Limb = {fill: string; /** its edge, open at the base; `trim` leaves the first part of each side out */ edge: string; /** a soft band along one side (the shade) */ band: string; tip: Pt; dir: number};
const limb = (pts: Pt[], r: number[], o: {trim?: [number, number]; shadeSide?: 1 | -1; band?: number; flat?: boolean; /** leaves the last part of the edge out */ tail?: number} = {}): Limb => {
  const n = pts.length - 1, N = 18, P: Pt[] = [], R: number[] = [];
  const g = (i: number): Pt => (i < 0 ? [2 * pts[0][0] - pts[1][0], 2 * pts[0][1] - pts[1][1]] : i > n ? [2 * pts[n][0] - pts[n - 1][0], 2 * pts[n][1] - pts[n - 1][1]] : pts[i]);
  for (let i = 0; i < n; i++) for (let j = i ? 1 : 0; j <= N; j++) {
    const u = j / N, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2);
    const cr = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u);
    P.push([cr(0), cr(1)]); R.push(mix(r[i], r[i + 1], u * u * (3 - 2 * u)));
  }
  const m = P.length, A: Pt[] = [], B: Pt[] = [], BI: Pt[] = [], ss = o.shadeSide ?? 1, bk = o.band ?? 0.42;
  let ang = 0;
  P.forEach((p, i) => {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(m - 1, i + 1)]; ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const nx = -Math.sin(ang), ny = Math.cos(ang);
    A.push([p[0] - nx * R[i], p[1] - ny * R[i]]); B.push([p[0] + nx * R[i], p[1] + ny * R[i]]);
    const bw = 1 - bk * 2 * Math.min(1, (m - 1 - i) / 9, i / 34); BI.push([p[0] + ss * nx * R[i] * bw, p[1] + ss * ny * R[i] * bw]);
  });
  const rt = R[m - 1], tp = P[m - 1], cap: Pt[] = o.flat ? [] : [-75, -60, -45, -30, -15, 0, 15, 30, 45, 60, 75].map((d) => [tp[0] + rt * Math.cos(ang + (d * Math.PI) / 180), tp[1] + rt * Math.sin(ang + (d * Math.PI) / 180)] as Pt);
  const L = (q: Pt[]) => q.map((p) => `${f1(p[0])} ${f1(p[1])}`).join(' L ');
  const [ta, tb] = o.trim ?? [0, 0], e = m - Math.round((o.tail ?? 0) * m), A2 = A.slice(Math.min(e - 1, Math.round(ta * (m - 1))), e), B2 = B.slice(Math.min(e - 1, Math.round(tb * (m - 1))), e);
  const S = ss === 1 ? B : A;
  return {fill: `M ${L([...A, ...cap, ...[...B].reverse()])} Z`, edge: o.flat ? `M ${L(A2)} M ${L(B2)}` : `M ${L([...A2, ...cap, ...[...B2].reverse()])}`, band: `M ${L([...S, ...[...BI].reverse()])} Z`, tip: tp, dir: (ang * 180) / Math.PI};
};
const CREASE = '#9C6844', NAIL = '#EBC7A6';

/** HIS RIGHT HAND HOLDING THE REED PEN, seen from above, in the PEN'S OWN FRAME: the nib is at (0, 0), the pen runs along +x,
    the thumb lies on the +y side, the finger knuckles on the -y side. Used big on the page (shot 27) and, turned round, small in
    the room (shot 26). The thumb grows out of the ball of the hand and is as long as the index finger's first two joints; thumb
    and index PINCH the pen just behind the nib; the pen lies in the web between them and its end points back over the wrist.
    `ink` = the outline's width in this frame; `detail` off = the small one (no creases, no nails). */
const PEN_LEN = 600, PINCH = 112;
/** a pen that stands up out of the hand turns about the PINCH; the whole hand is moved so that its nib is still at (0, 0) */
const penShift = (lean: number): Pt => { const a = (lean * Math.PI) / 180; return [-(PINCH - PINCH * Math.cos(a)), PINCH * Math.sin(a)]; };
const WritingHand: React.FC<{ink: number; detail?: boolean; penInk?: number; penW?: number; /** degrees the pen stands up out of the hand (the room's low view) */ lean?: number; /** where the sleeve's mouth cuts the forearm off */ end?: number; id: string}> = ({ink, detail = true, penInk, penW = 15, lean = 0, end = 860, id}) => {
  const sm = !detail, pi = penInk ?? ink;
  const index = limb([[352, -88], [215, -112], [134, -70], [90, -20]], [40, 33, 28, 23], {trim: [0.12, 0.2], shadeSide: -1});
  const middle = limb([[385, -140], [235, -170], [146, -122], [104, -58]], [42, 35, 30, 24], {trim: [0.1, 0.2], shadeSide: -1});
  const ring = limb([[430, -172], [285, -218], [196, -182], [150, -122]], [42, 35, 30, 25], {trim: [0.1, 0.2], shadeSide: -1});
  const little = limb([[470, -186], [350, -246], [268, -222], [222, -172]], [40, 32, 27, 23], {trim: [0.12, 0.3], shadeSide: -1});
  const thumb = limb([[500, 62], [368, 84], [236, 66], [140, 22]], [66, 46, 36, 27], {trim: [0.34, 0.42], shadeSide: -1});
  // the back of the hand, the ball of the thumb, the wrist and the forearm: ONE outline that runs on into the sleeve
  const body = 'M 340 -56 C 372 -30, 372 14, 352 44 L 372 131 C 440 143, 540 130, 600 100 C 660 80, 740 86, 860 96 L 860 -112 C 760 -108, 690 -108, 630 -126 C 580 -146, 540 -204, 480 -236 C 452 -251, 424 -259, 394 -258 C 372 -200, 348 -140, 340 -56 Z';
  const all = [little.fill, ring.fill, middle.fill, body, thumb.fill, index.fill];
  const line = {fill: 'none', stroke: CREASE, strokeWidth: sm ? ink * 0.42 : ink * 0.62, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  const finger = (L: Limb, k: string) => <g key={k}><path d={L.fill} fill={SKIN} /><path d={L.band} fill={SKIN_SH} opacity={0.55} /><path d={L.edge} {...line} /></g>;
  const pw = penW;
  const off = penShift(lean);
  return (
    <g strokeLinejoin="round" transform={lean ? `translate(${f1(off[0])} ${f1(off[1])})` : undefined}>
      <clipPath id={id}><rect x={-60} y={-400} width={60 + end} height={800} /></clipPath>
      <g clipPath={`url(#${id})`}>
      {all.map((d, i) => <path key={i} d={d} fill={INK} stroke={INK} strokeWidth={ink * 2} />)}
      {/* inside the pinch: the side of the middle finger that carries the pen from below, in shade */}
      <path d="M 372 -60 L 210 -96 L 118 -40 L 140 26 L 250 60 L 372 50 Z" fill={SKIN_SH} stroke={INK} strokeWidth={ink * 0.6} />
      {finger(little, 'l')}{finger(ring, 'r')}{finger(middle, 'm')}
      <path d={body} fill={SKIN} />
      {/* the shade under the knuckles and along the outer edge of the hand */}
      <path d="M 860 -112 C 760 -108, 690 -108, 630 -126 C 580 -146, 540 -204, 480 -236 C 505 -180, 560 -112, 640 -84 C 710 -66, 780 -66, 860 -68 Z" fill={SKIN_SH} opacity={0.6} />
      <path d="M 350 -48 C 374 -26, 374 12, 356 40" {...line} />
      {!sm && <path d="M 600 96 C 604 74, 600 54, 590 40 M 628 -122 C 622 -104, 622 -92, 628 -78" {...line} opacity={0.55} />}
      {!sm && [[430, -176], [388, -132]].map(([x, y], i) => <path key={i} d={`M ${x + 6} ${y - 22} Q ${x + 34} ${y + 2} ${x + 22} ${y + 28}`} {...line} opacity={0.5} />)}
      <path d="M 372 131 C 440 143, 540 130, 600 100 C 660 80, 740 86, 860 96 M 394 -258 C 424 -259, 452 -251, 480 -236 C 540 -204, 580 -146, 630 -126 C 690 -108, 760 -108, 860 -112" {...line} stroke={INK} strokeWidth={sm ? ink * 0.4 : ink * 0.85} />
      <path d={thumb.fill} fill={SKIN} /><path d={thumb.edge} {...line} stroke={INK} strokeWidth={sm ? ink * 0.5 : ink * 0.85} />
      </g>
      <g transform={lean ? `rotate(${lean} ${PINCH} 0)` : undefined}>
      {/* THE PEN: a cut reed. Under the finger tips, over the web of the thumb, its end back over the wrist */}
      <path d={`M 0 0 L 62 ${-pw} L ${PEN_LEN} ${-pw} Q ${PEN_LEN + 8} 0 ${PEN_LEN} ${pw} L 62 ${pw} Z`} fill="#D8C08A" stroke={INK} strokeWidth={pi} />
      <path d={`M 0 0 L 62 ${-pw} L 74 ${-pw} Q 66 0 74 ${pw} L 62 ${pw} Z`} fill="#2A1C12" />
      {!sm && <><path d={`M 470 ${-pw} Q 478 0 470 ${pw}`} fill="none" stroke="#9C8250" strokeWidth={6} /><path d={`M 90 ${pw * 0.35} H ${PEN_LEN - 12}`} stroke="#B2965C" strokeWidth={5} opacity={0.8} /></>}
      </g>
      <clipPath id={`${id}t`}><rect x={60} y={-60} width={sm ? 130 : 160} height={200} /></clipPath>
      {/* the thumb and the index finger close on it */}
      <g clipPath={`url(#${id}t)`}><path d={thumb.fill} fill={SKIN} /><path d={thumb.edge} {...line} stroke={INK} strokeWidth={sm ? ink * 0.5 : ink * 0.85} /></g>
      <path d={index.fill} fill={SKIN} /><path d={index.band} fill={SKIN_SH} opacity={0.35} />
      <path d={index.edge} {...line} stroke={INK} strokeWidth={sm ? ink * 0.5 : ink * 0.85} />
      {!sm && <>
        {/* the thumb's nail and joint, the index finger's nail and joints */}
        <g transform="translate(166 30) rotate(25)"><ellipse cx={0} cy={0} rx={21} ry={14} fill={NAIL} stroke={CREASE} strokeWidth={3.5} /></g>
        <path d="M 246 44 Q 256 62 250 84 M 262 48 Q 270 62 266 78" {...line} opacity={0.6} />
        <path d="M 214 -132 Q 204 -116 210 -96 M 230 -134 Q 222 -118 226 -102" {...line} opacity={0.6} />
        <path d="M 146 -88 Q 142 -74 150 -60" {...line} opacity={0.5} />
      </>}
    </g>
  );
};

/** HIS LEFT HAND LYING FLAT, seen from above: the wrist at (0, 0), the fingers along +x, the thumb on the +y side. */
const FLAT_BODY = 'M -260 -74 L -20 -66 C 30 -66, 80 -100, 150 -112 C 190 -118, 216 -108, 226 -80 L 236 70 C 226 98, 190 104, 160 100 L 96 124 C 40 114, 14 78, -20 66 L -260 74 Z';
const flatLimbs = () => ({
  F: [
    limb([[190, -84], [262, -108], [322, -124], [368, -132]], [27, 25, 22, 18], {trim: [0.3, 0.3], shadeSide: 1}),
    limb([[200, -38], [300, -54], [378, -62], [432, -62]], [30, 28, 25, 20], {trim: [0.25, 0.25], shadeSide: 1}),
    limb([[205, 12], [312, 8], [396, 8], [456, 14]], [31, 29, 26, 21], {trim: [0.25, 0.25], shadeSide: 1}),
    limb([[195, 62], [298, 70], [376, 78], [428, 90]], [30, 28, 25, 20], {trim: [0.25, 0.3], shadeSide: 1}),
  ],
  thumb: limb([[62, 62], [132, 124], [206, 158], [268, 166]], [48, 37, 29, 22], {trim: [0.42, 0.22], shadeSide: 1}),
});
const FlatHand: React.FC<{ink: number; detail?: boolean; /** where the sleeve's mouth cuts the forearm off */ end?: number; id: string}> = ({ink, detail = true, end = -260, id}) => {
  const sm = !detail;
  const {F, thumb} = flatLimbs(), body = FLAT_BODY;
  const line = {fill: 'none', stroke: CREASE, strokeWidth: sm ? ink * 0.42 : ink * 0.62, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  return (
    <g strokeLinejoin="round" clipPath={`url(#${id})`}>
      <clipPath id={id}><rect x={end} y={-400} width={1000} height={800} /></clipPath>
      {[body, thumb.fill, ...F.map((q) => q.fill)].map((d, i) => <path key={i} d={d} fill={INK} stroke={INK} strokeWidth={ink * 2} />)}
      <path d={thumb.fill} fill={SKIN} /><path d={thumb.band} fill={SKIN_SH} opacity={0.6} />
      {F.map((q, i) => <g key={i}><path d={q.fill} fill={SKIN} /><path d={q.band} fill={SKIN_SH} opacity={0.6} /></g>)}
      <path d={body} fill={SKIN} />
      <path d="M -260 74 L -20 66 C 10 72, 40 104, 96 118 C 70 80, 30 44, -20 34 L -260 40 Z" fill={SKIN_SH} opacity={0.5} />
      {F.map((q, i) => <path key={i} d={q.edge} {...line} />)}<path d={thumb.edge} {...line} />
      {!sm && <>
        {[[214, -82], [226, -36], [230, 12], [222, 60]].map(([x, y], i) => <path key={i} d={`M ${x - 10} ${y - 14} Q ${x + 6} ${y} ${x - 10} ${y + 14}`} {...line} opacity={0.5} />)}
        {[[270, -110], [308, -55], [320, 8], [306, 70]].map(([x, y], i) => <path key={i} d={`M ${x} ${y - 14} Q ${x + 7} ${y} ${x} ${y + 14} M ${x + 14} ${y - 12} Q ${x + 20} ${y} ${x + 14} ${y + 12}`} {...line} opacity={0.5} />)}
        {([[366, -132, 12], [430, -62, 0], [454, 13, 6], [426, 89, 14]] as const).map(([x, y, a], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${a})`}><ellipse cx={0} cy={0} rx={15} ry={11} fill={NAIL} stroke={CREASE} strokeWidth={3} /></g>)}
        <g transform="translate(262 164) rotate(8)"><ellipse cx={0} cy={0} rx={18} ry={12} fill={NAIL} stroke={CREASE} strokeWidth={3} /></g>
      </>}
    </g>
  );
};

/* ============================================================================================================ the room (3D) */
const TB = {x0: -0.66, x1: 0.66, z0: -0.33, z1: 0.41, y: 0.56, th: 0.045};
const SEAT: V3 = [0, 0, -0.58], SIT = 0.185, BENCH_H = 0.34;
/** the leaf's middle on the table, in front of him */
const LEAF_C: V3 = [-0.05, TB.y + 0.004, 0];
/** In the room the leaf and what is on it are drawn 1.3 times life size (26 x 32 cm for the card's 20 x 25): this figure's
    head and hands are large, and a true-size leaf under them is a sliver (skill tool-handling, "size it to the hands"). */
const ROOM_K = 1.3;
/** a point of the leaf (its own centimetres) in the room */
const leafW = (u: number, v: number, lift = 0): V3 => [LEAF_C[0] - (u * ROOM_K) / 100, LEAF_C[1] + lift / 100, LEAF_C[2] - (v * ROOM_K) / 100];
const INKWELL_W: V3 = [leafW(INKWELL.u, INKWELL.v)[0], TB.y, leafW(INKWELL.u, INKWELL.v)[2]];
/** the lamp stands at his left, beyond the top of the leaf (for him: up and to the left of the page) */
const LAMP_W: V3 = [0.565, TB.y, 0.1];
/** the wick's tip: the lamp's nozzle points toward the leaf */
const LAMP_STAND = 0.085;
const FLAME_W: V3 = [LAMP_W[0] - 0.093, LAMP_W[1] + LAMP_STAND + 0.053, LAMP_W[2]];
const ROOM = {zBack: -1.85, xSide: 1.95, h: 3.5};
const WOOD = '#6B4A2A', WOOD_D = '#4E3620', BRONZE_D = '#6E4E24', PARCH = '#E9DAB2', CLAY = '#A8704A', CLAY_D = '#7C4E32';

/** the room by ONE lamp: a warm small key from the lamp's side, a low cool fill (the night in the room) */
const ROOM_NIGHT: PaintedPreset = {...PAINTED_PRESETS.lamp, keyDir: [0.62, 0.36, 0.7], keyI: 1.75, hemiSky: '#4C5478', hemiGround: '#2E2118', bg: '#17110C'};

/** A BOOK of the fourth century (Scripture is a book with pages by now): two plain wooden boards, the parchment leaves between
    them, a leather back. `pos` = the middle of its underside; it lies flat (books were kept lying). */
const Codex: React.FC<{pos: V3; rotY?: number; size?: V3; board?: string}> = ({pos, rotY = 0, size = [0.19, 0.055, 0.25], board = '#5A3E24'}) => {
  const [w, h, d] = size;
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <InkBox pos={[0, 0.007, 0]} size={[w, 0.014, d]} color={board} kind="painted" tex="wood" edge={2} shadow={false} />
      <InkBox pos={[0.006, h / 2, 0]} size={[w - 0.018, h - 0.028, d - 0.014]} color="#DCCCA4" kind="matte" shadow={false} />
      <InkBox pos={[0, h - 0.007, 0]} size={[w, 0.014, d]} color={board} kind="painted" tex="wood" edge={2} shadow={false} />
      <InkBox pos={[-w / 2 + 0.004, h / 2, 0]} size={[0.012, h, d]} color="#3A271A" kind="toon" edge={2} shadow={false} />
    </group>
  );
};

/** THE LAMP'S STAND: a plain low wooden block on the table, so the small light falls down on the page. The lamp on it is flat art
    (<ClayLamp2D>), like the inkwell. */
const LampBlock: React.FC<{pos: V3}> = ({pos}) => <InkBox pos={[pos[0], pos[1] + LAMP_STAND / 2, pos[2]]} size={[0.15, LAMP_STAND, 0.13]} color={WOOD_D} kind="painted" tex="wood" edge={2} shadow={false} />;

/** what the lamp lights round it: a pool on the table, on the wall behind it and on the side wall */
const LampPools: React.FC<{k: number}> = ({k}) => (
  <group>
    <LightPool pos={[FLAME_W[0] + 0.55, 1.25, ROOM.zBack + 0.02]} rot={[0, 0, 0]} r={2.3} color="#FFB868" amt={0.36 * k} />
    <LightPool pos={[ROOM.xSide - 0.02, 1.05, 0.2]} rot={[0, -Math.PI / 2, 0]} r={2.0} color="#FFB060" amt={0.3 * k} />
    <LightPool pos={[FLAME_W[0] - 0.1, 0.03, 0.9]} r={2.4} color="#FFB45E" amt={0.2 * k} />
  </group>
);

/** THE ROOM (our choice inside the era card: a small plastered room, a flag floor, a shelf with a few books, a closed shutter) */
const BasilRoom: React.FC<{t: number}> = ({t}) => {
  const flick = 0.94 + 0.04 * Math.sin(t * 7.3) + 0.02 * Math.sin(t * 12.7);
  return (
    <group>
      <Ground x0={-7} x1={7} z0={-3} z1={9} color="#6A5640" tex="mud" noClouds />
      <Wall a={[-7, ROOM.zBack - 0.2]} b={[7, ROOM.zBack - 0.2]} h={ROOM.h} t={0.4} color="#8E7556" tex="plaster" seed={81} noClouds shadow={false} />
      <Wall a={[ROOM.xSide + 0.2, ROOM.zBack]} b={[ROOM.xSide + 0.2, 7]} h={ROOM.h} t={0.4} color="#7E6648" tex="plaster" seed={82} noClouds shadow={false} />
      {/* a shelf on the back wall at his left, beside the lamp's light: three books lying flat, one more beside them */}
      <InkBox pos={[1.02, 1.5, ROOM.zBack + 0.15]} size={[1.05, 0.04, 0.3]} color={WOOD} kind="painted" tex="wood" edge={3} shadow={false} />
      {[0.6, 1.44].map((x) => <InkBox key={x} pos={[x, 1.41, ROOM.zBack + 0.1]} size={[0.04, 0.16, 0.2]} color={WOOD_D} kind="painted" tex="wood" edge={2} shadow={false} />)}
      <Codex pos={[0.82, 1.52, ROOM.zBack + 0.16]} rotY={0.08} size={[0.26, 0.06, 0.2]} />
      <Codex pos={[0.84, 1.58, ROOM.zBack + 0.16]} rotY={-0.06} size={[0.24, 0.05, 0.19]} board="#6A4A2C" />
      <Codex pos={[0.81, 1.63, ROOM.zBack + 0.16]} rotY={0.12} size={[0.22, 0.045, 0.18]} board="#4E3822" />
      <Codex pos={[1.27, 1.52, ROOM.zBack + 0.16]} rotY={-0.2} size={[0.24, 0.07, 0.2]} board="#62442A" />
      {/* a small window, its two wooden leaves shut for the night (our choice: the account names no room) */}
      <InkBox pos={[-0.8, 1.42, ROOM.zBack + 0.03]} size={[0.62, 0.8, 0.06]} color={WOOD_D} kind="painted" tex="wood" edge={3} shadow={false} />
      {[-1, 1].map((sd) => <InkBox key={sd} pos={[-0.8 + sd * 0.135, 1.42, ROOM.zBack + 0.07]} size={[0.25, 0.68, 0.03]} color={WOOD} kind="painted" tex="wood" edge={2} shadow={false} />)}
      <InkBox pos={[-0.8, 1.42, ROOM.zBack + 0.095]} size={[0.5, 0.05, 0.025]} color={WOOD_D} kind="painted" tex="wood" edge={2} shadow={false} />
      {/* a chest against the wall under it */}
      <Chest pos={[-1.08, 0, ROOM.zBack + 0.36]} size={[0.8, 0.46, 0.44]} rotY={0.06} />
      {/* the plain wooden bench he sits on: wider than he is, so it can be SEEN on both sides of him under the table */}
      <InkBox pos={[SEAT[0], BENCH_H - 0.025, SEAT[2]]} size={[0.92, 0.05, 0.3]} color="#7A5632" kind="painted" tex="wood" edge={3} shadow={false} />
      {[-0.37, 0.37].map((x) => <InkBox key={x} pos={[SEAT[0] + x, (BENCH_H - 0.05) / 2, SEAT[2]]} size={[0.06, BENCH_H - 0.05, 0.24]} color={WOOD_D} kind="painted" tex="wood" edge={2} shadow={false} />)}
      <LampPools k={flick} />
    </group>
  );
};

/** a loose leaf of parchment lying on the table: its own cream in the lamp light, a thin dark edge so it parts from the wood */
const LeafFlat: React.FC<{pos: V3; rotY: number; color: string}> = ({pos, rotY, color}) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.0008, 0]}><planeGeometry args={[0.2 * ROOM_K + 0.012, 0.25 * ROOM_K + 0.012]} /><meshBasicMaterial color="#3A2A18" toneMapped={false} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.2 * ROOM_K, 0.25 * ROOM_K]} /><meshBasicMaterial color={color} toneMapped={false} /></mesh>
  </group>
);

/** THE TABLE and what stands on it: drawn OVER his body (he sits behind it), under his arms. A plain flat table (never a
    sloping desk): a top and four legs (no rail under
    the front edge: it hid his knees). On it: the leaf he writes on, two loose leaves, a closed book with
    wooden boards, the block the lamp stands on. (The lamp and the inkwell are flat art; the inkwell is flat art in the shot: the pen has to go INTO it.) */
const WriteTable: React.FC = () => {
  const cx = (TB.x0 + TB.x1) / 2, cz = (TB.z0 + TB.z1) / 2, w = TB.x1 - TB.x0, d = TB.z1 - TB.z0, lh = TB.y - TB.th;
  return (
    <group>
      <InkBox pos={[cx, TB.y - TB.th / 2, cz]} size={[w, TB.th, d]} color="#7A5632" kind="painted" tex="wood" edge={3} shadow={false} />
      {[[TB.x0 + 0.07, TB.z0 + 0.06], [TB.x1 - 0.07, TB.z0 + 0.06], [TB.x0 + 0.07, TB.z1 - 0.06], [TB.x1 - 0.07, TB.z1 - 0.06]].map(([x, z], i) => <InkBox key={i} pos={[x, lh / 2, z]} size={[0.065, lh, 0.065]} color={WOOD_D} kind="painted" tex="wood" edge={2} shadow={false} />)}
      {/* the lamp's light lying on the table top */}
      <LightPool pos={[FLAME_W[0] - 0.14, TB.y + 0.006, FLAME_W[2] - 0.12]} r={0.6} color="#FFC070" amt={0.42} />
      {/* the leaf he writes on, and two more under the book's edge */}
      <LeafFlat pos={[-0.5, TB.y + 0.002, 0.24]} rotY={-0.26} color="#CDBB8E" />
      <LeafFlat pos={[-0.49, TB.y + 0.004, 0.22]} rotY={0.1} color="#D8C89C" />
      <LeafFlat pos={[LEAF_C[0], TB.y + 0.003, LEAF_C[2]]} rotY={0} color={PARCH} />
      <Codex pos={[-0.54, TB.y, -0.18]} rotY={0.14} />
      <LampBlock pos={LAMP_W} />
    </group>
  );
};

/* ============================================================================================================ helpers for flat art in the room */
const FIT = proportionOf('grown')?.fit ?? 1;
/** where a figure of 1.75 m standing at `pos` is drawn (the numbers the 3D stage gives its people) */
const place = (cam: Cam3, pos: V3, h = 1.75): PP => { const a = projectPoint(cam, pos), b = projectPoint(cam, [pos[0], pos[1] + h, pos[2]]); return {x: a.x, y: a.y, scale: (Math.max(0, a.y - b.y) / 700) * (h / 1.75)}; };
/** a point of the room in his own rig units: a hand that must land ON a thing takes its place from the thing */
const toRig = (cam: Cam3, q: PP, w: V3): Pt => { const s = projectPoint(cam, w); return [(s.x - q.x) / (q.scale * FIT), (s.y - q.y) / (q.scale * FIT)]; };
const scr = (cam: Cam3, w: V3) => { const a = projectPoint(cam, w), b = projectPoint(cam, [w[0], w[1] + 1, w[2]]); return {x: a.x, y: a.y, ppm: Math.abs(a.y - b.y)}; };
const pathW = (cam: Cam3, pts: V3[], close = false) => pts.map((p, i) => { const s = projectPoint(cam, p); return `${i ? 'L' : 'M'} ${f1(s.x)} ${f1(s.y)}`; }).join(' ') + (close ? ' Z' : '');

/** THE INKWELL as flat art (prop card `inkwell`: a small bronze pot 5 cm high with a narrow mouth, black ink). `part` back =
    the mouth and the ink in it (drawn before the pen), front = the pot's body (drawn after it: the nib goes IN). */
const Inkwell2D: React.FC<{cam: Cam3; part: 'back' | 'front'}> = ({cam, part}) => {
  const s = scr(cam, INKWELL_W), k = s.ppm / 100, top = s.y - 5 * k;
  return (
    <g transform={`translate(${f1(s.x)} 0)`}>
      {part === 'back' && <g>
        <ellipse cx={0} cy={s.y + 0.2 * k} rx={3.2 * k} ry={0.75 * k} fill="#000" opacity={0.4} />
        <ellipse cx={0} cy={top} rx={1.5 * k} ry={0.42 * k} fill="#0F0C0A" stroke={INK} strokeWidth={2.4} />
      </g>}
      {part === 'front' && <g>
        <path d={`M ${f1(-1.5 * k)} ${f1(top)} C ${f1(-1.5 * k)} ${f1(top + 1.1 * k)} ${f1(-2.4 * k)} ${f1(top + 1.6 * k)} ${f1(-2.3 * k)} ${f1(top + 3.4 * k)} C ${f1(-2.2 * k)} ${f1(s.y + 0.5 * k)} ${f1(2.2 * k)} ${f1(s.y + 0.5 * k)} ${f1(2.3 * k)} ${f1(top + 3.4 * k)} C ${f1(2.4 * k)} ${f1(top + 1.6 * k)} ${f1(1.5 * k)} ${f1(top + 1.1 * k)} ${f1(1.5 * k)} ${f1(top)} Q 0 ${f1(top + 0.75 * k)} ${f1(-1.5 * k)} ${f1(top)} Z`}
          fill={BRONZE_D} stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
        <path d={`M ${f1(0.7 * k)} ${f1(top + 1.4 * k)} C ${f1(1.6 * k)} ${f1(top + 2.0 * k)} ${f1(1.7 * k)} ${f1(top + 3.4 * k)} ${f1(1.3 * k)} ${f1(top + 4.3 * k)}`} fill="none" stroke="#C89A52" strokeWidth={Math.max(1.4, 0.35 * k)} strokeLinecap="round" opacity={0.75} />
      </g>}
    </g>
  );
};

/** THE LAMP: a small plain CLAY oil lamp, the kind on every table of the 4th century (fix round 2026-12-27: the tall bronze lamp
    with its long spout and ring handle read as Aladdin's magic lamp). Seen from the side: a low closed bowl on a small foot, one
    filling hole in its flat top, ONE short blunt nozzle toward the leaf with the wick in it, a small lug to hold it by. */
const ClayLamp2D: React.FC<{cam: Cam3}> = ({cam}) => {
  const s = scr(cam, [LAMP_W[0], LAMP_W[1] + LAMP_STAND, LAMP_W[2]]), k = s.ppm / 100;
  return (
    <g transform={`translate(${f1(s.x)} ${f1(s.y)}) scale(${k.toFixed(3)})`} strokeLinejoin="round" strokeLinecap="round">
      <ellipse cx={0} cy={0.1} rx={6.4} ry={0.9} fill="#000" opacity={0.4} />
      <path d="M 5.6 -4.2 C 7.6 -5.4, 9.2 -4.4, 8.6 -2.9 C 8.1 -1.9, 6.9 -1.9, 5.8 -2.4 Z" fill={CLAY_D} stroke={INK} strokeWidth={0.5} />
      <path d="M -10.4 -5 C -9.9 -5.7, -8.7 -5.7, -8.2 -5 C -7.2 -4.7, -6.2 -4.9, -5 -5.2 C -2.4 -6, 2.4 -6, 5 -5.2 C 7.2 -4.4, 6.9 -2.3, 4.6 -1 C 3.6 -0.3, 3.2 0, 2.8 0.2 L -2.8 0.2 C -3.4 -0.1, -4.4 -0.7, -5.6 -1.5 C -7.4 -2, -9.4 -2.7, -10.4 -5 Z" fill={CLAY} stroke={INK} strokeWidth={0.55} />
      <path d="M 5.8 -3.4 C 5.4 -2.3, 4 -1.3, 2.8 -0.5 L -2.4 -0.5 C 1.4 -1, 4.4 -2, 5.8 -3.4 Z" fill={CLAY_D} opacity={0.8} />
      <ellipse cx={0} cy={-5.25} rx={3.9} ry={0.72} fill="#8F5C3A" stroke={INK} strokeWidth={0.3} />
      <ellipse cx={0} cy={-5.2} rx={1.3} ry={0.32} fill="#1A1410" />
      <ellipse cx={-9.3} cy={-5.15} rx={0.95} ry={0.3} fill="#1A1410" />
      <path d="M -7.8 -4.1 C -5 -3.8, -2 -4, 1 -4.3" fill="none" stroke="#CF9468" strokeWidth={0.5} opacity={0.9} />
    </g>
  );
};

/** what is written on the leaf, seen in the room (very small there: grey strokes, never letters) */
const LeafMarks: React.FC<{cam: Cam3; t: number}> = ({cam, t}) => {
  const K = inkAt(t), rows = [-9.5, -7.5, -5.5];
  const n = 14, up = Array.from({length: n + 1}, (_, i) => bez((i / n) * K.up, E0, EUP, E1)), lo = Array.from({length: n + 1}, (_, i) => bez((i / n) * K.lo, E0, EDN, E1));
  const ir = Array.from({length: n + 1}, (_, i) => irisPt((i / n) * K.iris));
  const P = (q: Pt[]) => pathW(cam, q.map(([u, v]) => leafW(u, v, 0.3)));
  return (
    <g fill="none" stroke="#2A2018" strokeLinecap="round" strokeLinejoin="round">
      {rows.map((v) => <path key={v} d={P([[-7.5, v], [7.5, v]])} strokeWidth={2.2} strokeDasharray="7 3 11 3 5 3" opacity={0.7} />)}
      <path d={P([[-7.5, -3.5], [mix(-1.3, 1.5, K.line), -3.5]])} strokeWidth={2.2} strokeDasharray="7 3 11 3 5 3" opacity={0.7} />
      {K.up > 0.02 && <path d={P(up)} strokeWidth={2.4} />}
      {K.lo > 0.02 && <path d={P(lo)} strokeWidth={2.4} />}
      {K.iris > 0.02 && <path d={P(ir)} strokeWidth={2.2} />}
    </g>
  );
};

/* ============================================================================================================ SHOT 26
   Level, locked camera (a holy figure: no push, no tilt, no high angle). His eyes stay on his work; his lips are closed. */
const EYES_W: V3 = [SEAT[0], 1.27, SEAT[2]];
const CAM26 = frameExact(0, EYES_W, 3.65, 692, -11, 6, 30, 505) as Cam3;
/** HIS HAIRLINE. The rig's fringe is a row of even zigzag teeth ("a cartoon wig"). In the head's own numbers: the skin is
    painted over the teeth and the same dark hair comes down again with a soft, uneven edge, parted a little off the middle and
    falling to the temples. Full dark hair, as in his icon. It moves with the head (the rig's own head transform). */
const Hairline: React.FC = () => {
  const P = proportionOf('grown'), hs = P?.headScale ?? 1, st = P?.headStretch ?? [0.9, 1.1], nk = P?.neck ?? 24, hc = ST_BASIL.hair ?? '#2E2018';
  const edge = 'M -106 -566 C -103 -590, -92 -606, -76 -616 C -58 -627, -40 -626, -22 -634 C -8 -640, 4 -642, 14 -640 C 30 -634, 44 -622, 62 -617 C 82 -611, 98 -592, 106 -566';
  return (
    <g transform={`translate(0 ${-nk}) translate(0 -420) scale(${hs}) translate(0 420) translate(0 -545) scale(${st[0]} ${st[1]}) translate(0 545)`}>
      <path d="M -101 -572 C -98 -600, -80 -632, -40 -644 L 40 -644 C 80 -632, 98 -600, 101 -572 C 92 -590, 84 -598, 74 -602 L -74 -602 C -84 -598, -92 -590, -101 -572 Z M -84 -640 H 84 V -598 H -84 Z" fill={SKIN} />
      <path d={`${edge} C 112 -600, 104 -640, 70 -660 L -70 -660 C -104 -640, -112 -600, -106 -566 Z`} fill={hc} />
      <path d={edge} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      {/* a few strands that follow the fall of the hair */}
      <path d="M 12 -642 C -20 -646, -60 -634, -88 -600 M 8 -652 C -30 -660, -76 -646, -100 -606 M 18 -642 C 46 -640, 74 -626, 92 -598 M 22 -652 C 56 -654, 88 -634, 104 -602" fill="none" stroke="#5A4632" strokeWidth={3.4} strokeLinecap="round" opacity={0.55} />
    </g>
  );
};
/** HIS LOWERED EYES (fix round 2: "he stares at us while he writes"). The rig's eye is one dark oval, so a look DOWN hardly shows.
    A lid that follows the eye down is drawn over the upper half of each: skin, with a soft edge that hangs like a real lowered lid.
    Never closed, no white. `side` = how far the head is still turned to the inkwell (1 to 0). */
const LoweredLids: React.FC<{side: number; y: number}> = ({side, y}) => (
  <g strokeLinecap="round" strokeLinejoin="round">
    {[mix(-38, -43.2, side), mix(30.3, 23.5, side)].map((x, i) => (
      <g key={i} transform={`translate(${f1(x)} ${f1(y)})`}>
        <path d="M -17 -2 C -18 -25, 18 -25, 17 -2 C 9 5, -9 5, -17 -2 Z" fill={SKIN} />
        <path d="M -17 -2 C -9 5, 9 5, 17 -2" fill="none" stroke={INK} strokeWidth={4.6} />
      </g>))}
  </g>
);
const StBasilWrites: React.FC<{t: number}> = ({t}) => {
  const cam = CAM26, PL = paintedRig(ROOM_NIGHT);
  const p0 = place(cam, SEAT), q: PP = {x: p0.x, y: p0.y + SIT * 400 * p0.scale, scale: p0.scale};
  const plans = lampPlans3({cam, lamps: [{kind: 'lamp', at: FLAME_W, n: 2}], t}), AT = at3(cam, SEAT, 1.75), plan = pickPlan(plans, AT);
  // ---- the hands, from the things they are on
  const pen = penAt(t), /* over the inkwell the nib works at the height of its mouth, 5 cm up, not at the table */ well = 5.2 * c01((pen.u - 8) / (INKWELL.u - 9)), nib = toRig(cam, q, leafW(pen.u, pen.v, pen.lift + well)), look = penAt(t + 0.12), lookR = toRig(cam, q, leafW(look.u, look.v, 0));
  const press = 1.2 * Math.sin(t * 1.9), breath = 0.9 * Math.sin(t * 1.55);
  // ---- the head: the eyes lead the pen from the inkwell to the leaf, the head follows a little later. The head is drawn MIRRORED
  //      (`flip`): the rig always paints the shaded side of a face on its own right, and the lamp stands on the picture's right
  const headTo = c01((penAt(t - 0.1).u - 2) / (INKWELL.u - 2));
  const rig = {...q, look: BASIL_HEAD, t, seed: 26, holy: true, build: 0.92, shadow: false, autoPose: false, alive: 'breath' as const, flip: true,
    acting: never([[-1, 'serious']]), aim: [-Math.max(-0.6, Math.min(0.3, lookR[0] / 240)), 0.86] as Pt, turn: 0.12 * headTo, pitch: 0.34 + 0.03 * headTo};
  const lit = (node: React.ReactNode) => <LampstandStyle close><Lit plan={plan} at={AT} shadow={false} dim={0.45} edge={2}>{node}</Lit></LampstandStyle>;
  const K = q.scale * FIT, own = `translate(${f1(q.x)} ${f1(q.y)}) scale(${K.toFixed(4)})`;
  const R = (w: V3) => toRig(cam, q, w);
  // ---- THE ARMS (fix round 2, 2026-12-27: "blown-up bags with the elbows out like wings"). The upper arm hangs from the shoulder
  //      close to his side, the elbow is just behind the table's back edge, and the forearm lies ON the table top, forward and
  //      inward to the hand. Over the inkwell the writing hand stands up and the forearm lifts with it.
  const HS = 0.136, dip = ease((pen.u - 2) / (INKWELL.u - 3)), PEN_A = mix(199, 222, dip), PEN_LEAN = 24;   // the writing hand: its size, and the way the pen leans (from the nib up and back to his shoulder)
  const WR = 610, pa = (PEN_A * Math.PI) / 180, atHand = (x: number, y: number): Pt => [nib[0] + HS * (x * Math.cos(pa) - y * Math.sin(pa)), nib[1] + HS * (x * Math.sin(pa) + y * Math.cos(pa))];
  const sh = penShift(PEN_LEAN), cuffR = atHand(WR + sh[0], -10 + sh[1]);
  const rest0 = R([0.208, TB.y + 0.012, -0.075]), rest: Pt = [rest0[0] - 2 * seg(t, PT.writeEnd, PT.up0), rest0[1] + press * 0.3];
  const LS = 0.154, LA = 171, la = (LA * Math.PI) / 180, atL = (x: number, y: number): Pt => [rest[0] + LS * (x * Math.cos(la) - y * Math.sin(la)), rest[1] + LS * 0.8 * (x * Math.sin(la) + y * Math.cos(la))];
  const cuffL = atL(-30, 0);
  const elR: Pt = [Math.min(-131, cuffR[0] - 24), -287 + 6 * dip], elL: Pt = [Math.max(131, cuffL[0] + 24), -299];
  const mid = (e: Pt, c: Pt, k: number): Pt => [mix(e[0], c[0], k), mix(e[1], c[1], k) + 5];
  const flat = mid(elR, cuffR, 0.5);
  const slR = limb([[-60, -391 + breath], [-108, -346 + breath], elR, flat, cuffR], [42, 36, 31, 27, 23], {flat: true, shadeSide: 1, trim: [0.57, 0], band: 0.28});
  const slL = limb([[60, -391 + breath], [108, -346 + breath], elL, mid(elL, cuffL, 0.5), cuffL], [42, 36, 31, 27, 23], {flat: true, trim: [0, 0.53]});
  const cuff = (c: Pt, a: number, r: number) => <g transform={`translate(${f1(c[0])} ${f1(c[1])}) rotate(${a})`}><ellipse cx={0} cy={0} rx={r * 0.42} ry={r} fill="#5B4F3C" stroke={INK} strokeWidth={6.5} /></g>;
  const dirOf = (e: Pt, c: Pt) => (Math.atan2(c[1] - e[1], c[0] - e[0]) * 180) / Math.PI;
  const sleeve = (L: Limb, band: boolean) => <g strokeLinecap="round" strokeLinejoin="round"><path d={L.fill} fill={CLOAK} stroke={CLOAK} strokeWidth={3} />{band && <path d={L.band} fill={CLOAK_SH} opacity={0.75} />}<path d={L.edge} fill="none" stroke={INK} strokeWidth={7} /></g>;
  /** the forearm and the hand lie on the wood: their own soft shadow under them */
  const onTable = (e: Pt, c: Pt, h: Pt) => <path d={`M ${f1(e[0])} ${f1(e[1] + 22)} L ${f1(c[0])} ${f1(c[1] + 15)} L ${f1(h[0])} ${f1(h[1] + 9)}`} fill="none" stroke="#000" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" opacity={0.3} style={{filter: 'blur(5px)'}} />;
  // ---- THE BODY, seated: one long cream tunic from the shoulders over the lap and the bent knees to the shins
  const kn = R([0.15, 0.37, -0.2]), hemP = R([0.17, 0.13, -0.2]), ft = R([0.12, 0, -0.14]), hipY = -((SIT + BENCH_H) * 400) / FIT;
  const kx = kn[0], ky = kn[1], hx = hemP[0], hy = hemP[1];
  const robe = `M -30 -446 C -56 -438, -78 -430, -94 -418 C -106 -408, -112 -400, -114 -390 L -116 -300 C -118 ${hipY}, -128 ${ky - 30}, ${-kx - 46} ${ky + 4} C ${-kx - 50} ${ky + 40}, ${-hx - 34} ${hy - 30}, ${-hx - 40} ${hy + 2}`
    + ` C ${-hx - 10} ${hy + 14}, -34 ${hy + 12}, 0 ${hy + 4} C 34 ${hy + 12}, ${hx + 10} ${hy + 14}, ${hx + 40} ${hy + 2} C ${hx + 34} ${hy - 30}, ${kx + 50} ${ky + 40}, ${kx + 46} ${ky + 4} C 128 ${ky - 30}, 118 ${hipY}, 116 -300 L 114 -390 C 112 -400, 106 -408, 94 -418 C 78 -430, 56 -438, 30 -446 Z`;
  const bodyArt = (
    <g transform={own} strokeLinejoin="round" strokeLinecap="round">
      <ellipse cx={0} cy={ft[1] + 6} rx={150} ry={16} fill="#000" opacity={0.34} />
      {/* shins and plain closed shoes, flat on the floor under the table */}
      {[-1, 1].map((sd) => <g key={sd}>
        <path d={`M ${sd * (ft[0] - 18)} ${hy - 6} L ${sd * (ft[0] - 16)} ${ft[1] - 20} L ${sd * (ft[0] + 18)} ${ft[1] - 20} L ${sd * (ft[0] + 20)} ${hy - 6} Z`} fill={SKIN_SH} stroke={INK} strokeWidth={6} />
        <path d={`M ${sd * (ft[0] - 24)} ${ft[1] + 4} C ${sd * (ft[0] - 28)} ${ft[1] - 26}, ${sd * (ft[0] + 28)} ${ft[1] - 28}, ${sd * (ft[0] + 34)} ${ft[1] - 2} C ${sd * (ft[0] + 34)} ${ft[1] + 14}, ${sd * (ft[0] - 22)} ${ft[1] + 14}, ${sd * (ft[0] - 24)} ${ft[1] + 4} Z`} fill={ST_BASIL.feet ?? '#3a2a1e'} stroke={INK} strokeWidth={6} />
      </g>)}
      <path d={robe} fill={CLOAK} stroke={INK} strokeWidth={8} />
      {/* the lap runs away from us under the table: darker; the two knees catch the light; the cloth hangs in a fold between them */}
      <path d={`M -112 ${ky - 6} C -90 ${ky - 34}, -40 ${ky - 34}, -14 ${ky + 6} C -6 ${ky + 20}, 6 ${ky + 20}, 14 ${ky + 6} C 40 ${ky - 34}, 90 ${ky - 34}, 112 ${ky - 6} L 112 ${hipY - 40} L -112 ${hipY - 40} Z`} fill={CLOAK_SH} opacity={0.75} />
      <path d={`M -20 ${ky + 8} C -8 ${ky + 26}, 8 ${ky + 26}, 20 ${ky + 8} C 14 ${ky + 60}, 20 ${hy - 20}, 24 ${hy + 6} L -24 ${hy + 6} C -20 ${hy - 20}, -14 ${ky + 60}, -20 ${ky + 8} Z`} fill={CLOAK_SH} opacity={0.9} />
      <path d={`M ${-kx - 38} ${ky + 2} C ${-kx - 24} ${ky - 30}, ${-kx + 28} ${ky - 32}, -16 ${ky + 8} M ${kx + 38} ${ky + 2} C ${kx + 24} ${ky - 30}, ${kx - 28} ${ky - 32}, 16 ${ky + 8}`} fill="none" stroke="#6E6149" strokeWidth={5.5} />
      <path d={`M ${-kx - 14} ${ky + 20} C ${-kx - 20} ${ky + 50}, ${-hx - 14} ${hy - 30}, ${-hx - 16} ${hy - 4} M ${kx - 6} ${ky + 18} C ${kx - 14} ${ky + 50}, ${hx - 14} ${hy - 30}, ${hx - 12} ${hy} M ${kx + 26} ${ky + 26} C ${kx + 28} ${ky + 54}, ${hx + 20} ${hy - 26}, ${hx + 22} ${hy - 4}`} fill="none" stroke="#8E8064" strokeWidth={5} opacity={0.8} />
    </g>
  );
  const chars: Char3[] = [
    {id: 'basil', pos: SEAT, noShadow: true, keyDir: charKey3(plan, SEAT, cam, ROOM_NIGHT.keyDir), render: () => lit(bodyArt)},
  ];
  const fl = scr(cam, FLAME_W), tEdge = scr(cam, [0, TB.y, TB.z1]);
  return (
    <AbsoluteFill style={{backgroundColor: ROOM_NIGHT.bg}}>
      <LampstandStyle people="2027">
        <Wrap t={t} seed="sb26" grade="neutral" particles={null}>
          <AbsoluteFill>
            <Stylized3DEnvironment t={t} camera={cam as never} light={PL.light}
              set={<PaintedWorld preset={ROOM_NIGHT} t={t}><BasilRoom t={t} /></PaintedWorld>}
              foreground={<PaintedWorld preset={ROOM_NIGHT} t={t}><WriteTable /></PaintedWorld>}
              characters={chars} />
            <Over>
              <LeafMarks cam={cam} t={t} />
              <Inkwell2D cam={cam} part="back" />
              {/* the pot is in front of the pen only while the nib is IN it; after that the writing hand passes in front of the pot */}
              {t >= PT.go && <Inkwell2D cam={cam} part="front" />}
              {lit(<g>
                <g transform={own}>
                  {onTable(elR, cuffR, atHand(300, 60))}{onTable(elL, cuffL, atL(300, 40))}
                  {sleeve(slR, true)}{sleeve(slL, false)}
                  {/* the beard's shadow on the chest, and two long folds from the shoulders */}
                  <path d="M -70 -424 C -62 -386, -38 -330, 2 -316 C 40 -330, 60 -386, 70 -424 Z" fill={CLOAK_SH} opacity={0.7} />
                  <path d="M -40 -330 C -36 -310, -34 -290, -36 -262 M 40 -326 C 34 -306, 34 -290, 38 -262" fill="none" stroke="#8E8064" strokeWidth={5} strokeLinecap="round" opacity={0.7} /></g>
                <defs><clipPath id="sb26head"><rect x={0} y={0} width={1080} height={q.y - 464 * K} /><path transform={own} d="M -100 -468 L 100 -468 L 76 -441 C 72 -424, 66 -414, 58 -400 L 38 -370 Q 12 -336 0 -336 Q -12 -336 -38 -370 L -58 -400 C -66 -414, -72 -424, -76 -441 Z" /></clipPath></defs>
                <g clipPath="url(#sb26head)"><LampRig {...(rig as unknown as React.ComponentProps<typeof LampRig>)} layer="body" /></g>
                <g transform={`${own} scale(-1 1)`}><Hairline /></g>
                <g transform={own}><LoweredLids side={headTo} y={mix(-544.5, -539.5, headTo)} /></g>
                <g transform={own}>
                  {cuff(cuffR, mix(dirOf(flat, cuffR), PEN_A - 180, 0.5 + 0.45 * dip), 24)}{cuff(cuffL, dirOf(mid(elL, cuffL, 0.5), cuffL), 23)}
                  <g transform={`translate(${f1(rest[0])} ${f1(rest[1])}) scale(1 0.8) rotate(${LA}) scale(${LS})`}><FlatHand ink={28} detail={false} end={-30} id="sb26fh" /></g>
                  <g transform={`translate(${f1(nib[0])} ${f1(nib[1])}) rotate(${PEN_A}) scale(${HS})`}><WritingHand ink={34} detail={false} penInk={26} penW={20} lean={PEN_LEAN} end={WR} id="sb26wh" /></g>
                </g>
              </g>)}
              {t < PT.go && <Inkwell2D cam={cam} part="front" />}
              <ClayLamp2D cam={cam} />
              <LampFlame x={fl.x} y={fl.y} k={(fl.ppm * 0.032) / 10} t={t} seed={3} glow={1.6} id="sb26f" />
              {/* under the table the room is dark: the lamp stands above the top */}
              <defs><linearGradient id="sb26under" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0C0806" stopOpacity="0" /><stop offset="1" stopColor="#0C0806" stopOpacity="0.62" /></linearGradient></defs>
              <rect x={0} y={tEdge.y + 20} width={1080} height={Math.max(10, 1920 - tEdge.y - 20)} fill="url(#sb26under)" />
            </Over>
          </AbsoluteFill>
        </Wrap>
      </LampstandStyle>
      <Label text="ST BASIL THE GREAT" at={S26 + 0.2} until={S27} x={540} y={306} size={60} anchor="middle" t={t} g="basil-name" />
      <Label text="Caesarea, 4th century" at={S26 + 0.2} until={S27} x={540} y={385} size={47} anchor="middle" t={t} g="basil-name" />
    </AbsoluteFill>
  );
};

/* ============================================================================================================ SHOTS 27 and 28: the page
   The leaf as HE sees it (56 px to a centimetre in shot 27: the leaf fills the frame from edge to edge): the lines of capitals above (grey strokes, never letters), the
   eye below them. His right hand with the pen comes in from the lower right; his left arm crosses toward the lamp, which
   stands beyond the upper left of the frame. Nothing is ever added to the page after the eye is whole: only the light changes. */
const PX = 56, PC: Pt = [540, 800];
const pageXY = (u: number, v: number): Pt => [PC[0] + (u - EYE.u) * PX, PC[1] + (v - EYE.v) * PX];
/** an ink stroke of a reed pen through page points, drawn up to `k` */
const InkStroke: React.FC<{pts: Pt[]; w: number; k?: number; o?: number}> = ({pts, w, k = 1, o = 1}) => {
  if (k <= 0.004) return null;
  const d = pts.map((p, i) => `${i ? 'L' : 'M'} ${f1(p[0])} ${f1(p[1])}`).join(' ');
  let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return <path d={d} fill="none" stroke="#1E1610" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} strokeDasharray={`${f1(len * k)} ${f1(len + 40)}`} />;
};
const hsh = (i: number, j = 0) => { const s = Math.sin(i * 127.1 + j * 311.7 + 17.3) * 43758.5453; return s - Math.floor(s); };
/** THE DRAWN EYE: two curved lines and a round iris with its pupil, in black ink. A plain drawing, never a real eye. */
const DrawnEye: React.FC<{t: number}> = ({t}) => {
  const K = inkAt(t), n = 28;
  const up = Array.from({length: n + 1}, (_, i) => { const q = bez(i / n, E0, EUP, E1); return pageXY(q[0], q[1]); });
  const lo = Array.from({length: n + 1}, (_, i) => { const q = bez(i / n, E0, EDN, E1); return pageXY(q[0], q[1]); });
  const ir = Array.from({length: n + 1}, (_, i) => { const q = irisPt(i / n); return pageXY(q[0], q[1]); });
  const c = pageXY(EYE.u, EYE.irisV);
  return (
    <g>
      <InkStroke pts={up} w={11} k={K.up} />
      <InkStroke pts={lo} w={9} k={K.lo} />
      <InkStroke pts={ir} w={9} k={K.iris} />
      {K.dot > 0 && <circle cx={c[0]} cy={c[1]} r={17 * Math.sqrt(K.dot)} fill="#1E1610" />}
    </g>
  );
};
/** THE LEAF: cream parchment, a little cockled, ruled lines with large rounded capitals as grey strokes (unreadable on purpose) */
const Leaf: React.FC = () => {
  const a = pageXY(-10, -12.5), b = pageXY(10, 12.5), w = b[0] - a[0], h = b[1] - a[1];
  const rows = [-9.5, -7.5, -5.5, -3.5];
  return (
    <g>
      {/* the leaf's own shadow on the table, then the leaf with its uneven edge */}
      <path d={`M ${a[0] + 10} ${a[1] + 16} h ${w} v ${h} h ${-w} Z`} fill="#000" opacity={0.3} />
      <path d={`M ${a[0]} ${a[1] + 6} C ${a[0] + w * 0.3} ${a[1] - 6}, ${a[0] + w * 0.7} ${a[1] + 8}, ${b[0]} ${a[1]} C ${b[0] + 8} ${a[1] + h * 0.3}, ${b[0] - 6} ${a[1] + h * 0.7}, ${b[0] + 3} ${b[1]} C ${a[0] + w * 0.7} ${b[1] + 8}, ${a[0] + w * 0.3} ${b[1] - 7}, ${a[0] + 2} ${b[1] + 3} C ${a[0] - 7} ${a[1] + h * 0.7}, ${a[0] + 6} ${a[1] + h * 0.3}, ${a[0]} ${a[1] + 6} Z`}
        fill="#EFE0B8" stroke="#7A6440" strokeWidth={4} strokeLinejoin="round" />
      {/* the skin's own cloudiness and two soft waves where it cockles */}
      {Array.from({length: 9}, (_, i) => <ellipse key={i} cx={a[0] + w * (0.12 + 0.76 * hsh(i, 1))} cy={a[1] + h * (0.1 + 0.8 * hsh(i, 2))} rx={90 + 110 * hsh(i, 3)} ry={50 + 60 * hsh(i, 4)} fill={i % 2 ? '#E2CF9E' : '#F7EBCB'} opacity={0.22} style={{filter: 'blur(18px)'}} />)}
      {/* ruled lines (a dry point leaves a faint groove) */}
      {rows.map((v) => { const p = pageXY(-8, v + 0.55), q = pageXY(8, v + 0.55); return <path key={v} d={`M ${p[0]} ${p[1]} L ${q[0]} ${q[1]}`} stroke="#B9A478" strokeWidth={2} opacity={0.6} />; })}
      {/* the writing: plain grey-brown strokes, one for a letter, with gaps for words. Never letters: nobody is to read it,
          and made-up Greek would be a false quotation. The last line stops where he stopped. */}
      {rows.map((v, r) => {
        const end = r === 3 ? 1.5 : 7.6, out: React.ReactNode[] = [];
        let u = -7.6, i = 0;
        // one thin pen line a word, rising and falling like a hand's writing (the first try, a grey block a letter, read as a
        // blacked-out page). Still never letters.
        while (u < end - 0.6) {
          const n = 2 + Math.floor(5 * hsh(r * 31 + i, 5)), wd = Math.min(n * 0.36, end - u), steps = Math.max(3, Math.round(wd / 0.18));
          const pts: Pt[] = Array.from({length: steps + 1}, (_, j) => {
            const tall = hsh(r * 57 + i * 13 + j, 7) < 0.14 ? 1.9 : 1;
            const dv = (j % 2 ? -1 : 0.5) * (0.2 + 0.13 * hsh(r * 57 + i * 13 + j, 8)) * (j % 2 ? tall : 1);
            return pageXY(u + (j / steps) * wd, v + 0.12 + dv);
          });
          let d = `M ${f1(pts[0][0])} ${f1(pts[0][1])}`;
          for (let j = 1; j < pts.length - 1; j++) d += ` Q ${f1(pts[j][0])} ${f1(pts[j][1])} ${f1((pts[j][0] + pts[j + 1][0]) / 2)} ${f1((pts[j][1] + pts[j + 1][1]) / 2)}`;
          d += ` L ${f1(pts[pts.length - 1][0])} ${f1(pts[pts.length - 1][1])}`;
          out.push(<path key={i} d={d} fill="none" stroke="#33241A" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />);
          u += wd + 0.5; i++;
        }
        return <g key={v} opacity={0.72}>{out}</g>;
      })}
    </g>
  );
};
/** the table's top under the leaf: dark planks */
const TableTop: React.FC = () => (
  <g>
    <rect x={-400} y={-400} width={1880} height={2720} fill="#5E4226" />
    {[-260, 120, 505, 890, 1270, 1650, 2030].map((y, i) => <g key={y}>
      <rect x={-400} y={y} width={1880} height={372} fill={i % 2 ? '#644729' : '#573C22'} />
      <path d={`M -400 ${y} H 1480`} stroke="#33220F" strokeWidth={5} />
      {[0.2, 0.45, 0.72].map((k) => <path key={k} d={`M -400 ${y + 372 * k} C 100 ${y + 372 * k - 14}, 600 ${y + 372 * k + 16}, 1480 ${y + 372 * k - 6}`} fill="none" stroke="#3F2A14" strokeWidth={2.5} opacity={0.5} />)}
    </g>)}
  </g>
);

/** HIS RIGHT HAND WITH THE PEN, seen from his own side: <WritingHand> with its nib on `nib`; the cream sleeve of his tunic comes in
    from the lower right (his right arm) and lets out the wrist. `lift` = centimetres the nib is above the leaf. */
const PEN_ANG = 48, HAND_K = 0.86;
const SleeveCloth: React.FC<{d: string; mouth: React.ReactNode; folds: string; shade: string}> = ({d, mouth, folds, shade}) => (
  <g strokeLinejoin="round" strokeLinecap="round">
    <path d={d} fill={CLOAK} stroke={INK} strokeWidth={9} />
    <path d={shade} fill={CLOAK_SH} opacity={0.75} />
    <path d={folds} fill="none" stroke="#8E8064" strokeWidth={8} opacity={0.75} />
    {mouth}
  </g>
);
const PenHand: React.FC<{nib: Pt; lift: number}> = ({nib, lift}) => {
  const y = nib[1] - lift * PX * 0.5;
  return (
    <g>
      {/* the hand's soft shadow on the leaf, away from the lamp; it closes up as the hand comes down */}
      <g transform={`translate(${f1(nib[0] + 26 + lift * 16)} ${f1(y + 34 + lift * 20)}) rotate(${PEN_ANG}) scale(${HAND_K})`} opacity={0.3} style={{filter: 'blur(14px)'}}>
        <path d="M 40 0 L 220 -190 L 470 -220 L 640 -120 L 1700 -260 L 1700 260 L 640 110 L 420 130 L 150 50 Z" fill="#000" />
      </g>
      <g transform={`translate(${f1(nib[0])} ${f1(y)}) rotate(${PEN_ANG}) scale(${HAND_K})`}>
        {/* the inside of the wide sleeve behind the wrist, the hand, then the front of the sleeve over the forearm */}
        <path d="M 742 -176 C 700 -120, 700 100, 742 172 L 860 160 L 860 -160 Z" fill="#5B4F3C" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        <WritingHand ink={8} id="sb27wh" />
        <SleeveCloth d="M 742 -176 C 800 -110, 806 104, 742 172 C 900 214, 1300 262, 1800 280 L 1800 -300 C 1300 -280, 900 -226, 742 -176 Z"
          shade="M 742 172 C 900 214, 1300 262, 1800 280 L 1800 130 C 1300 120, 960 90, 790 60 C 780 110, 764 148, 742 172 Z"
          folds="M 812 -96 C 960 -130, 1200 -120, 1500 -150 M 822 -10 C 980 -30, 1160 0, 1420 -20 M 800 86 C 900 100, 1040 120, 1240 128" mouth={null} />
      </g>
    </g>
  );
};

/** HIS LEFT ARM. He sits at the foot of the picture, so his left arm comes in from the LEFT edge: the wide cream sleeve with its cuff
    and folds, and his own hand at its end, held a little above the page, between the lamp and the eye. */
const ARM = {x: 342, y: 490, a: -17, s: 0.95};
/** where the arm is on "sight", counted from where it is over the page (page px): back toward him and up, off the eye's side */
const ARM_AWAY: Pt = [-505, -72];
/** the lamp, in page px: beyond the upper left (the same point the lamp's light on the page runs out from) */
const LAMP_P: Pt = [-260, -380];
/** THE SHADOW IS THE ARM'S (fix round 2, 2026-12-27: a soft band across the whole page "went from nearly black to bright" while the
    hand moved a little). A small lamp stands low, so an arm three or four centimetres above the page throws its shadow well past
    itself: the arm's own outline, drawn larger from the lamp's point (SHADOW_K times as far from the lamp as the arm is). It is
    computed from the arm on every frame: it comes, leaves and returns exactly as far as the arm does. */
const SHADOW_K = 1.36;
const SLEEVE_D = 'M -46 -168 C -112 -104, -118 124, -46 196 C -190 262, -560 330, -1500 380 L -1500 -330 C -700 -300, -230 -226, -46 -168 Z';
/** `k` 0 to 1 = how far the arm has come in; `away` 0 to 1 = drawn back off the eye (shot 28, "sight"). A held arm is never quite
    still: it rides a few pixels on his slow breath, and its shadow with it. */
const armAt = (k: number, away: number, t: number) => {
  const a = (ARM.a * Math.PI) / 180, back = mix(1150, 0, k);
  return `translate(${f1(ARM.x - back * Math.cos(a) + ARM_AWAY[0] * away + 1.6 * Math.sin(t * 1.3 + 1))} ${f1(ARM.y - back * Math.sin(a) + ARM_AWAY[1] * away + 3.2 * Math.sin(t * 1.55))}) rotate(${ARM.a}) scale(${ARM.s})`;
};
const ArmShadow: React.FC<{k: number; away: number; t: number; id: string}> = ({k, away, t, id}) => {
  const {F, thumb} = flatLimbs(), d = [SLEEVE_D, FLAT_BODY, thumb.fill, ...F.map((q) => q.fill)].join(' '), N = 16;
  const far = SHADOW_K + 0.004 * Math.sin(t * 5.3) + 0.002 * Math.sin(t * 8.9 + 1);   // the flame is never still, so the edge of a shadow it throws is never still
  return (
    <g style={{mixBlendMode: 'multiply'}} opacity={0.94}>
      <defs><filter id={`${id}pen`} x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={8} /></filter></defs>
      <g filter={`url(#${id}pen)`} fill="#3A2D25">
        {Array.from({length: N + 1}, (_, i) => { const m = 1 + ((far - 1) * i) / N; return <path key={i} transform={`translate(${f1(LAMP_P[0] * (1 - m))} ${f1(LAMP_P[1] * (1 - m))}) scale(${m.toFixed(4)}) ${armAt(k, away, t)}`} d={d} fillRule="nonzero" />; })}
      </g>
    </g>
  );
};
const SleeveArm: React.FC<{k: number; away: number; t: number}> = ({k, away, t}) => (
  <g transform={armAt(k, away, t)}>
    <path d="M -46 -168 C -8 -110, -8 130, -46 196 L -190 180 L -190 -150 Z" fill="#5B4F3C" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <FlatHand ink={8} id="sbfh" />
    <SleeveCloth d={SLEEVE_D}
      shade="M -46 196 C -190 262, -560 330, -1500 380 L -1500 170 C -700 160, -300 110, -100 70 C -92 120, -74 166, -46 196 Z"
      folds="M -122 -80 C -260 -120, -470 -130, -800 -160 M -130 10 C -300 -20, -520 10, -860 -20 M -116 96 C -230 120, -380 150, -640 176 M -330 -60 C -420 -70, -520 -56, -640 -70" mouth={<path d="M -72 -140 C -126 -84, -130 104, -72 172" fill="none" stroke="#A3946F" strokeWidth={9} opacity={0.9} />} />
  </g>
);

/** the finish of the page shots: the usual one (<Wrap>), but the soft dark at the picture's edges is light and centred a little toward the LAMP (upper
    left). At full strength it fell on the hands at the picture's edges and turned them brown. */
const PageWrap: React.FC<{t: number; seed: string; children: React.ReactNode}> = ({t, seed, children}) => (
  <SceneWrapper t={t} seed={seed} light={{color: '#FFD9A0', angle: 125, strength: 0.7}} grade="neutral" particles={null} vignette={0.08} grain={0.035}>
    {children}
    <FocusVignette strength={0.2} cx={0.44} cy={0.38} id={`${seed}fv`} />
  </SceneWrapper>
);
/** the page in the lamp's light, and his arm with its shadow. `zoom` = shot 28 (the same page, closer). The lamp's light on the page
    never changes: what is dark is dark because the arm is in front of the lamp. Both hands lie in the same light, so both are
    painted with the same skin and NO filter of their own (fresh eyes: the left hand was dimmed and read as another person's). */
const PageView: React.FC<{t: number; zoom: number; /** 0 to 1: the arm has come in */ arm: number; /** 0 to 1: drawn back off the eye */ away?: number; hand: boolean; seed: string}> = ({t, zoom, arm, away = 0, hand, seed}) => {
  const pen = penAt(t), nib = pageXY(pen.u, pen.v);
  const breathe = 1 + 0.012 * Math.sin(t * 6.1) + 0.008 * Math.sin(t * 10.3);   // the flame is never quite still
  const zoomed = `translate(${PC[0]} ${PC[1]}) scale(${zoom}) translate(${-PC[0]} ${-PC[1]})`;
  return (
    <AbsoluteFill style={{backgroundColor: '#1A120C'}}>
      <PageWrap t={t} seed={seed}>
        <Over>
          <defs>
            <radialGradient id={`${seed}lamp`} cx={LAMP_P[0]} cy={LAMP_P[1]} r={2500} gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#FFE2A6" stopOpacity={0.3 * breathe} /><stop offset="0.42" stopColor="#FFC074" stopOpacity={0.1} /><stop offset="0.62" stopColor="#3A2410" stopOpacity={0.12} /><stop offset="1" stopColor="#1E1208" stopOpacity={0.5} />
            </radialGradient>
          </defs>
          <g transform={`translate(${PC[0]} ${PC[1]}) scale(${zoom}) rotate(-2.2) translate(${-PC[0]} ${-PC[1]})`}>
            <TableTop />
            <Leaf />
            <DrawnEye t={t} />
          </g>
          {/* the lamp's light: warm and strongest toward the upper left, falling away across the page */}
          <rect x={0} y={0} width={1080} height={1920} fill={`url(#${seed}lamp)`} />
          {/* THE SHADOW: nothing is drawn ON the page. The arm takes the light off it: a warm brown dark, never black */}
          {arm > 0.001 && <g transform={zoomed} style={{mixBlendMode: 'multiply'}}><ArmShadow k={arm} away={away} t={t} id={seed} /></g>}
          {hand && <PenHand nib={nib} lift={pen.lift} />}
          {arm > 0.001 && <g transform={zoomed}><SleeveArm k={arm} away={away} t={t} /></g>}
          {/* an oil flame is never steady: all the light in the picture breathes with it, slowly (about one beat a second) */}
          <rect x={0} y={0} width={1080} height={1920} fill="#0A0705" opacity={0.03 + 0.1 * (0.5 + 0.3 * Math.sin(t * 6.1) + 0.2 * Math.sin(t * 10.3 + 1))} />
        </Over>
      </PageWrap>
    </AbsoluteFill>
  );
};

/** SHOT 27: the eye, whole and bright; then his arm comes between it and the lamp */
const TheEye: React.FC<{t: number}> = ({t}) => <PageView t={t} zoom={1} arm={ease((t - (WD.not - 0.2)) / 0.75)} hand seed="sb27" />;
/** SHOT 28: the same page, closer, in the shadow of his arm. On "sight" he draws the arm back, off the eye's side of the page, and
    the shadow goes with it: the eye lies in the lamp's light. On "gone" the arm comes back and the shadow lies over the eye again.
    The picture never dissolves, nothing was added to the page: the light is what is missing. The camera is held to the cut. */
const SightGone: React.FC<{t: number}> = ({t}) => {
  const away = seg(t, WD.sight - 0.24, WD.sight + 0.2) * (1 - seg(t, WD.gone - 0.24, WD.gone + 0.2));
  // THE TWO WORDS ARE READ ONE AT A TIME, each on its own picture (fresh eyes, 2026-12-27: the caption SIGHT GONE stood over the
  // lit eye and said the opposite): SIGHT while the eye is lit, GONE only once the arm's shadow is over it again. The caption band is quiet here.
  return (
    <AbsoluteFill>
      <PageView t={t} zoom={1.5} arm={1} away={away} hand={false} seed="sb28" />
      <KeyWord text="SIGHT" at={WD.sight} until={WD.gone - 0.04} x={490} y={1286} size={96} motion="grow" t={t} />
      <KeyWord text="GONE." at={WD.gone + 0.1} until={BASIL_FRAMES[1] / FPS} x={490} y={1286} size={96} color="#FFFFFF" motion="slam" t={t} />
    </AbsoluteFill>
  );
};
/** seconds with no caption: the two words are drawn by the shot itself */
export const BASIL_QUIET: [number, number][] = [[WD.sight - 0.08, BASIL_FRAMES[1] / FPS]];

/* ============================================================================================================ the export */
/** Shots 26, 27 and 28 on their own times. `frame` = the frame of the whole video (0 to 2999). Outside 62.33 to 70.53 s it draws nothing. */
export const SinShotsBasil: React.FC<{frame: number}> = ({frame}) => {
  if (frame < BASIL_FRAMES[0] || frame >= BASIL_FRAMES[1]) return null;
  const t = frame / FPS;
  if (frame < shotFrames(27)[0]) return <StBasilWrites t={t} />;
  if (frame < shotFrames(28)[0]) return <TheEye t={t} />;
  return <SightGone t={t} />;
};
