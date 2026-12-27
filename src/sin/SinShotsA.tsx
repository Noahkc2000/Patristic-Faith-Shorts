/* "sin", SHOTS 4 TO 12 (9.77 to 32.97 s): the "very good" garden before the fall. Brief: docs/sin/build_brief.md; notes for the
   assembler: docs/sin/build_notes_A.md. One export, SinShotsA: it draws each shot on its own frames and nothing outside them.
   No captions, no sound, no headline here (the assembly adds them). The only words are the small GENESIS 2:17 of shot 9.

   What these nine shots plant for the rest of the video:
     - GOD IS THE LIGHT: broad gold rays from the UPPER RIGHT of the picture in every shot. The two face them and are lit by them.
     - NO SHADOW lies behind them yet (Chekhov's prop): only a short pale contact shade at their base in the grass (shot 4),
       and there is none between them (shot 7). The long shadows come after the eating.
     - THE ONE TREE stands apart, darker, unguarded; two trodden ways lie open, one into the rays and one to the tree (11, 12).
   Before the eating the two are only seen from the upper chest up from the front (neck, shoulders and the tops of the arms: `Stand`) (a 2D cover drawn AFTER them, its edge taken
   from the rig's own collar line) or from behind in tall grass to the shoulder blades.
   Every time comes from a spoken word (sinTimes `at`). Nothing here uses Math.random; nothing living moves in a straight line. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FPS} from '../theme';
import {frameExact} from '../engine/camera/CameraStd';
import type {Cam3} from '../engine/camera/Lens';
import {projectPoint} from '../engine/camera/Lens';
import type {V3} from '../engine/Stylized3DEnvironment';
import {Label, WORD_COL} from '../engine/words/WordsKit';
import {drawTrueHand, poseAt, type HandOpts} from '../characters/HandModel';
import {CUT, at, shotFrames} from './sinTimes';
import {LampRig} from '../engine/Lampstand';
import type {Look} from '../characters/Person';
import {ADAM_BODY, ADAM_SKIN, ADAM_SKIN_SHADE, Adam, BODY, EVE_BARE, EVE_BODY, EVE_SKIN, EVE_SKIN_SHADE, Eve, FIT, collarY} from './SinCast';
import {BRANCH_TIP, EVE_AT_TREE, Fruit, FRUIT_D, FruitBranch, Garden, GardenLook, GardenTree, INK, LeafCover, OvalLeaf, PP, Rays, SinP3, SinStage, branchPose, type BranchPose, c01, ease, gardenLook, groundH, lerp, mixCam, place} from './SinWorld';
import {HandShot, handCam} from './SinOpen';

/* ============================================================================================================ times and helpers */
/** the spoken words the nine shots act on (seconds) */
const W = {
  lose: at('lose'), life: at('life', 11.5), death: at('death', 12), walking: at('walking'), garden: at('garden', 14), very: at('very', 16), good: at('good', 17),
  shame: at('shame'), hiding: at('hiding'), shadow: at('shadow', 19.5), between: at('between'), warning: at('warning'), tree: at('tree', 23), you: at('you', 24),
  surely: at('surely'), trap: at('trap'), no: at('No', 26.5), refuse: at('refuse'), isnt: at('isn\'t'), oneWay: at('one way', 31), so: at('so', 30.13), to: at('to', 31.7), say: at('say', 32),
};
export const A_FRAMES: [number, number] = [shotFrames(4)[0], shotFrames(12)[1]];
type P2 = [number, number];
type Fx = number | ((x: number) => number);
const fxAt = (v: Fx, x: number) => (typeof v === 'number' ? v : v(x));
const sm = (a: number, b: number, x: number) => ease((x - a) / (b - a));
const h1 = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const hexMix = (a: string, b: string, k: number) => { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16), c = (s: number) => Math.round((A >> s & 255) * (1 - k) + (B >> s & 255) * k); return `#${(c(16) << 16 | c(8) << 8 | c(0)).toString(16).padStart(6, '0')}`; };
const lerp3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const fx1 = (n: number) => n.toFixed(1);
/** a camera's slow way from a to b: already moving at the cut and still moving at the next one (never a held picture) */
const drift = (u: number) => 0.55 * c01(u) + 0.45 * ease(u);
/** the direction TO the light (metres, world) for a camera that stands BEHIND the two: the rays are ahead of them, high, to the right */
const KEY_AHEAD: V3 = [0.5, 0.74, -0.34];
/** ... and for a camera that looks at their FACES: the light is high, in front of them, from the right of the picture */
const KEY_FACES: V3 = [0.42, 0.78, 0.46];
/** the line a back view is covered to: the shoulder blades */
const bladesY = (p: PP, heightK: number) => p.y + (BODY.shoulder + 26) * p.scale * heightK;
const ADAM_H = 1.88 * ADAM_BODY.heightK, EVE_H = 1.88 * EVE_BODY.heightK, ADAM_EYE = (-BODY.eyes / 400) * ADAM_BODY.heightK, EVE_EYE = (-BODY.eyes / 400) * EVE_BODY.heightK;
/** the face of the two before the fall: at peace, a soft closed smile (never a grin). `aim` = where the eyes look: [x, y], x positive = picture RIGHT, y negative = up */
const calm = {acting: [[0, 'peaceful', 0.9]]} as never as object;
/** THE RIG'S OWN DIP BEFORE A CHANGE OF FACE. Before every later `acting` cue the rig squashes and lowers the whole body for
    4 frames and lets it go in 3 (FacialActingController, "anticipation"). On a whole figure that is a few pixels. On a head
    that fills a third of the picture it measured 46 to 55 px down and back within a quarter of a second: a hiccup in a
    still picture (the motion check read it as camera shake in shot 9). This is the lift in px that takes four fifths of
    it back, so a small dip is left before the face changes. `tRig` and `cueAt` are in the rig's own time. */
const dipLift = (tRig: number, cueAt: number, pxPerUnit: number) => {
  const f = tRig * 30, f0 = cueAt * 30;
  if (f < f0 - 4 || f >= f0 + 3) return 0;
  return 0.8 * 25 * pxPerUnit * Math.sin((c01(f < f0 ? (f - (f0 - 4)) / 4 : 1 - (f - f0) / 3) * Math.PI) / 2);
};

/* ------------------------------------------------------------------------------------------------ a person who STANDS there: head, neck, shoulders */
/** px outline of a neck, two sloping shoulders and the tops of the arms as ONE piece of skin, in the units of BODY (y down, feet 0) */
type BustDims = {n: number; nb: number; c1: P2; c2: P2; s: P2; o: P2; raise: number};
const BUST: Record<'adam' | 'eve', BustDims> = {
  adam: {n: 50, nb: -500, c1: [53, -472], c2: [84, -463], s: [126, -452], o: [170, -392], raise: 40},
  eve: {n: 30, nb: -492, c1: [32, -462], c2: [56, -455], s: [92, -446], o: [127, -388], raise: 50},
};
const bustD = (b: BustDims, open: 0 | 1 | -1 = 0) => {
  const half = (k: 1 | -1) => ({neck: `${k * b.n} ${b.nb}`, trap: `${k * b.c1[0]} ${b.c1[1]}, ${k * b.c2[0]} ${b.c2[1]}, ${k * b.s[0]} ${b.s[1]}`, cap: `${k * (b.s[0] + 0.55 * (b.o[0] - b.s[0]))} ${b.s[1] + 6}, ${k * b.o[0]} ${b.o[1] - 32}, ${k * b.o[0]} ${b.o[1]}`,
    trapR: `${k * b.c2[0]} ${b.c2[1]}, ${k * b.c1[0]} ${b.c1[1]}, ${k * b.n} ${b.nb}`, capR: `${k * b.o[0]} ${b.o[1] - 32}, ${k * (b.s[0] + 0.55 * (b.o[0] - b.s[0]))} ${b.s[1] + 6}, ${k * b.s[0]} ${b.s[1]}`});
  const L = half(-1), R = half(1);
  // the side whose arm is lifted ends at the ribs: that arm is drawn apart and the two are inked as ONE outline (Bust)
  if (open === 1) return `M ${-b.n} ${b.nb - 60} L ${L.neck} C ${L.trap} C ${L.cap} L ${-b.o[0] - 3} -300 L ${b.o[0] - 44} -300 L ${b.o[0] - 36} -384 L ${b.s[0] - 4} ${b.s[1] + 2} C ${R.trapR} L ${b.n} ${b.nb - 60} Z`;
  if (open === -1) return `M ${-b.n} ${b.nb - 60} L ${L.neck} C ${L.trap} L ${-b.o[0] + 36} -384 L ${-b.o[0] + 44} -300 L ${b.o[0] + 3} -300 L ${b.o[0]} ${b.o[1]} C ${R.capR} C ${R.trapR} L ${b.n} ${b.nb - 60} Z`;
  return `M ${-b.n} ${b.nb - 60} L ${L.neck} C ${L.trap} C ${L.cap} L ${-b.o[0] - 3} -300 L ${b.o[0] + 3} -300 L ${b.o[0]} ${b.o[1]} C ${R.capR} C ${R.trapR} L ${b.n} ${b.nb - 60} Z`;
};
/** AN ARM IN THE OPEN AIR, in the units of BODY. Angles in degrees: 0 = straight out to the side, 90 = up, -90 = hanging.
    `side` 1 = the arm at the picture's right. `up` the upper arm, `fore` the forearm, `hand` where the fingers point. */
export type ArmP = {side: 1 | -1; up: number; fore: number; hand: number; curl?: number; roll?: number; kind?: 'open' | 'palmUp' | 'cup' | 'relaxed'; opts?: HandOpts};
const ARM = {adam: {J: [116, -416] as P2, U: 122, F: 112, ws: 37, we: 28, wf: 30, ww: 17.5, L: 84}, eve: {J: [87, -418] as P2, U: 108, F: 104, ws: 26, we: 20.5, wf: 21.5, ww: 13, L: 78}};
/** the arm's middle line (two straight bones and a short soft corner at the elbow), its two edges and its shaded strip */
const armShape = (who: 'adam' | 'eve', a: ArmP) => {
  const A = ARM[who], dir = (g: number): P2 => [a.side * Math.cos((g * Math.PI) / 180), -Math.sin((g * Math.PI) / 180)], d1 = dir(a.up), d2 = dir(a.fore);
  const J: P2 = [a.side * A.J[0], A.J[1]], E: P2 = [J[0] + d1[0] * A.U, J[1] + d1[1] * A.U], W: P2 = [E[0] + d2[0] * A.F, E[1] + d2[1] * A.F], rc = 11, pts: {p: P2; d: P2; s: number}[] = [];
  for (let i = 0; i <= 8; i++) { const s = ((A.U - rc) * i) / 8; pts.push({p: [J[0] + d1[0] * s, J[1] + d1[1] * s], d: d1, s}); }
  for (let i = 1; i < 8; i++) { const u = i / 8, v = 1 - u, dx = v * d1[0] + u * d2[0], dy = v * d1[1] + u * d2[1], l = Math.hypot(dx, dy) || 1; pts.push({p: [E[0] - v * v * d1[0] * rc + u * u * d2[0] * rc, E[1] - v * v * d1[1] * rc + u * u * d2[1] * rc], d: [dx / l, dy / l], s: A.U + (u - 0.5) * 2 * rc}); }
  for (let i = 0; i <= 12; i++) { const s = rc + ((A.F - rc) * i) / 12; pts.push({p: [E[0] + d2[0] * s, E[1] + d2[1] * s], d: d2, s: A.U + s}); }
  // the arm's end is turned half way to the hand's own line, so the two outlines meet at the wrist with no step
  const dh = dir(a.hand), hx = d2[0] + dh[0], hy = d2[1] + dh[1], hl = Math.hypot(hx, hy) || 1, last = pts[pts.length - 1]; last.d = [hx / hl, hy / hl];
  const wide = (s: number) => s < A.U ? lerp(A.ws, A.we, ease(s / A.U)) : s < A.U + 0.28 * A.F ? lerp(A.we, A.wf, ease((s - A.U) / (0.28 * A.F))) : lerp(A.wf, A.ww, ease((s - A.U - 0.28 * A.F) / (0.72 * A.F)));
  const l: string[] = [], r: string[] = [], P = (x: number, y: number) => `${fx1(x)} ${fx1(y)}`, bend = d1[0] * d2[1] - d1[1] * d2[0];
  // the outer side of the bend stands out a little: the point of a real elbow, never a hose's round curve
  pts.forEach(({p, d, s}) => { const w = wide(s), k = 1 + 0.17 * Math.exp(-Math.pow((s - A.U) / 15, 2)) * Math.min(1, Math.abs(bend)), n: P2 = [-d[1], d[0]], wl = w * (bend < 0 ? k : 1), wr = w * (bend < 0 ? 1 : k);
    l.push(P(p[0] + n[0] * wl, p[1] + n[1] * wl)); r.unshift(P(p[0] - n[0] * wr, p[1] - n[1] * wr)); });
  // the shaded side of each bone (down and to the left: the rays come from the upper right), thin at the shoulder and full lower down
  const shadeN = (d: P2): {n: P2; q: number; left: boolean} => { const q0 = d[1] * 0.5 + d[0] * 0.87; return {n: q0 >= 0 ? [-d[1], d[0]] : [d[1], -d[0]], q: Math.abs(q0), left: q0 >= 0}; }, same = shadeN(d1).left === shadeN(d2).left;
  // on one side all the way: the two strips meet round the elbow's point; on two sides (her forearm): each runs out thin before the bend
  const strip = (o: P2, d: P2, s0: number, s1: number, off: number, thin: (s: number) => number) => { const {n, q} = shadeN(d), out: string[] = [], inn: string[] = [];
    for (let i = 0; i <= 14; i++) { const s = lerp(s0, s1, i / 14), w = wide(s), x = o[0] + d[0] * (s - off), y = o[1] + d[1] * (s - off), e = w * (1.06 - 0.76 * c01(q * 1.3) * thin(s)); out.push(P(x + n[0] * (same ? w + 10 : 1.08 * w), y + n[1] * (same ? w + 10 : 1.08 * w))); inn.unshift(P(x + n[0] * e, y + n[1] * e)); }
    return `M ${out.join(' L ')} L ${inn.join(' L ')} Z`; };
  const nr: P2 = [-d1[1], d1[0]], up = nr[1] > 0 ? -1 : 1, rm = (s: number) => P(J[0] + d1[0] * s + up * nr[0] * wide(s) * 0.62, J[1] + d1[1] * s + up * nr[1] * wide(s) * 0.62);
  return {J, E, W, d1, d2, ws: A.ws, body: `M ${l.join(' L ')} L ${r.join(' L ')} Z`, shade: [strip(J, d1, 0, A.U + (same ? 34 : 6), 0, (s) => ease((s + 6) / 70) * (same ? 1 : ease((A.U + 6 - s) / 46))), strip(E, d2, A.U + (same ? -34 : 8), A.U + A.F + 6, A.U, (s) => (same ? 1 : ease((s - A.U - 8) / 60)))], rim: `M ${rm(14)} L ${rm(A.U * 0.62)}`};
};
/** the hand at the end of it: the rig's own hand model in the flesh look, joined to the forearm with no line across the wrist.
    The palm lies open to the light; the thumb is on the side of the head. */
const ArmHand: React.FC<{who: 'adam' | 'eve'; a: ArmP; W: P2; t: number; uid: string}> = ({who, a, W, t, uid}) => {
  const A = ARM[who], ang = (Math.atan2(-Math.sin((a.hand * Math.PI) / 180), a.side * Math.cos((a.hand * Math.PI) / 180)) * 180) / Math.PI, g = (ang * Math.PI) / 180, sd = a.side, c = a.curl ?? 0;
  const down: P2 = [-0.5 * Math.cos(g) + 0.87 * Math.sin(g), (0.5 * Math.sin(g) + 0.87 * Math.cos(g)) * sd];
  const o: HandOpts = {...(a.opts ?? {}), roll: a.roll ?? -148, slender: who === 'eve', curl: [4 + 14 * c, 8 + 20 * c, 13 + 26 * c, 19 + 32 * c]}, pose = poseAt(a.kind ?? 'open', t, who === 'adam' ? 3 : 12, false, false, o, undefined, 1.16);
  const d = drawTrueHand(pose, {skin: who === 'adam' ? ADAM_SKIN : EVE_SKIN, shade: who === 'adam' ? ADAM_SKIN_SHADE : EVE_SKIN_SHADE, ink: INK, L: A.L, inkW: 8, innerW: 3, uid, flesh: {down, wrist: {back: 0, w: A.ww, ink: 4, at: [0, 0]}}}, false, 'h');
  return <g transform={`translate(${fx1(W[0])} ${fx1(W[1])}) rotate(${ang.toFixed(2)}) scale(1 ${sd})`}>{d.back}{d.front}</g>;
};
/** THE NECK AND THE SHOULDERS. The rig's bare body is a box under the head with two balls for shoulders; from the chest up that
    read as "a head on a lawn". Here the neck, the sloping shoulders and the tops of the arms are one flesh outline. The shaded
    side is the picture's LEFT (the rays come from the upper right); the shade is the rig's own shade tone of the same skin. */
export const Bust: React.FC<{who: 'adam' | 'eve'; x: number; y: number; u: number; uid: string; t: number; back?: boolean; arm?: ArmP}> = ({who, x, y, u, uid, t, back, arm}) => {
  const b = BUST[who], d = bustD(b, arm?.side ?? 0), ar = arm ? armShape(who, arm) : null, crease = (k: 1 | -1) => (arm?.side === k ? `M ${k * (b.o[0] - 39)} -384 Q ${k * (b.o[0] - 50)} -398 ${k * (b.o[0] - 58)} -416` : `M ${k * (b.o[0] - 40)} -404 Q ${k * (b.o[0] - 47)} -370 ${k * (b.o[0] - 44)} -300`), skin = who === 'adam' ? ADAM_SKIN : EVE_SKIN, shade = who === 'adam' ? ADAM_SKIN_SHADE : EVE_SKIN_SHADE, lit = hexMix(skin, '#FFFFFF', 0.2), m = who === 'adam';
  const line = {fill: 'none', stroke: shade, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  return (
    <g transform={`translate(${fx1(x)} ${fx1(y - 10 * u + 1.1 * u * Math.sin(t * 1.5))}) scale(${u.toFixed(4)}) rotate(${m ? 0.8 : -0.9} 0 -440)`}>
      <defs><clipPath id={`${uid}c`}><path d={d} /></clipPath>{ar && <clipPath id={`${uid}ac`}><path d={ar.body} /><circle cx={ar.J[0]} cy={ar.J[1]} r={ar.ws} /></clipPath>}</defs>
      {/* with a lifted arm: the ink first round body and arm together, then the skin over it, so no line runs across the shoulder */}
      {ar && <g fill={INK} stroke={INK} strokeWidth={9} strokeLinejoin="round"><path d={d} /><path d={ar.body} /><circle cx={ar.J[0]} cy={ar.J[1]} r={ar.ws} /></g>}
      <path d={d} fill={skin} />
      {ar && <><path d={ar.body} fill={skin} /><circle cx={ar.J[0]} cy={ar.J[1]} r={ar.ws} fill={skin} /></>}
      <g clipPath={`url(#${uid}c)`}>
        {/* the side away from the rays: down the neck, over the shoulder's edge and the arm */}
        <path d={arm?.side === -1 ? `M ${-b.n - 6} ${b.nb - 70} L ${-b.n * 0.42} ${b.nb - 70} Q ${-b.n * 0.5} ${b.nb + 14} ${-b.n * 0.95} ${b.nb + 40} Q ${-b.s[0] * 0.8} ${b.s[1] + 9} ${-b.s[0] - 8} ${b.s[1] + 4} L ${-b.s[0]} ${b.s[1] - 40} Z` : `M ${-b.n - 6} ${b.nb - 70} L ${-b.n * 0.42} ${b.nb - 70} Q ${-b.n * 0.5} ${b.nb + 14} ${-b.n * 0.95} ${b.nb + 40} Q ${-b.s[0]} ${b.s[1] + 10} ${-b.o[0] + 26} ${b.o[1] - 8} Q ${-b.o[0] + 20} ${b.o[1] + 40} ${-b.o[0] + 24} -290 L ${-b.o[0] - 20} -290 L ${-b.o[0] - 20} ${b.s[1] - 40} Z`} fill={shade} />
        {/* the head's own shade on the neck */}
        <ellipse cx={m ? -8 : -6} cy={b.nb - 8} rx={b.n * 1.7} ry={m ? 26 : 23} fill={shade} />
        {/* where the arm leaves the chest: a soft crease on each side, never a round joint */}
        <path d={`${crease(-1)} ${crease(1)}`} {...line} strokeWidth={5} />
        {back ? <path d={`M 0 ${b.nb + 34} Q 3 -420 0 -300`} {...line} strokeWidth={5} opacity={0.7} />
          : <path d={`M -11 -434 Q ${-b.s[0] * 0.42} -444 ${-b.s[0] * 0.86} -436 M 11 -434 Q ${b.s[0] * 0.42} -444 ${b.s[0] * 0.86} -436`} {...line} strokeWidth={m ? 5.5 : 4.5} opacity={0.85} />}
        {/* the light on the near edge of the other shoulder */}
        <path d={`M ${b.c2[0] + 6} ${b.c2[1] + 11} Q ${b.s[0] + 14} ${b.s[1] + 10} ${b.o[0] - 13} ${b.o[1] - 14}`} fill="none" stroke={arm?.side === 1 ? 'none' : lit} strokeWidth={8} strokeLinecap="round" opacity={0.75} />
      </g>
      {!ar && <path d={d} fill="none" stroke={INK} strokeWidth={8} strokeLinejoin="round" />}
      {ar && arm && <>
        <g clipPath={`url(#${uid}ac)`}>{ar.shade.map((q, i) => <path key={i} d={q} fill={shade} />)}<path d={ar.rim} fill="none" stroke={lit} strokeWidth={7} strokeLinecap="round" opacity={0.45} /></g>
        {/* the bend of the elbow: one short soft fold on its inner side */}
        <path d={`M ${fx1(ar.E[0] + (ar.d2[0] - ar.d1[0]) * 13)} ${fx1(ar.E[1] + (ar.d2[1] - ar.d1[1]) * 13)} L ${fx1(ar.E[0] + (ar.d2[0] - ar.d1[0]) * 3)} ${fx1(ar.E[1] + (ar.d2[1] - ar.d1[1]) * 3)}`} {...line} strokeWidth={4} opacity={0.8} />
        <ArmHand who={who} a={arm} W={ar.W} t={t} uid={`${uid}h`} />
      </>}
    </g>
  );
};
const EVE_HEAD = {...EVE_BARE, hairLen: 0.2} as Look;
type StandP = {who: 'adam' | 'eve'; p: PP; t: number; seed: number; uid: string; /** picture frame: + = to the right */ turn?: number; pitch?: number; tilt?: number; /** Adam only: the head's own small shift, rig units (Eve's hair is drawn apart and would not follow) */ off?: P2; aim?: P2; acting?: unknown; eyesClosed?: number;
  /** px the head is lifted against the rig's dip */ dip?: number; rim?: number; back?: boolean; /** one arm lifted into the open air */ arm?: ArmP};
/** ADAM OR EVE FROM THE CHEST UP, standing upright: the rig's own head on a drawn neck and shoulders (`Bust`). The rig's body is let
    down under the cover (its head is lifted back by the same amount), so its box and its ball joints are never seen.
    The head is drawn MIRRORED: the rig paints the shaded strip of a face always on its own right side, and here the rays come
    from the picture's right, so the shade must lie on the left. All angles are given as they look in the PICTURE.
    `formLight` is off on the head: that filter shades the lower edge of whatever it is laid on, and on a head without its body it
    drew a dark band along the chin that read as stubble. */
const Stand: React.FC<StandP> = ({who, p, t, seed, uid, turn: turn0 = 0, pitch = 0, tilt: tilt0 = 0, off = [0, 0], aim, acting, eyesClosed, dip = 0, rim = 0, back, arm}) => {
  const hk = who === 'adam' ? ADAM_BODY.heightK : EVE_BODY.heightK, u = p.scale * hk, D = 135, turn = turn0 + 0.02 * Math.sin(t * 0.9 + seed), tilt = tilt0 + 0.6 * Math.sin(t * 0.7 + seed * 2), a = (tilt * Math.PI) / 180, yh = p.y - BUST[who].raise * u - dip;
  const face = {flip: true, seed, turn: -turn, pitch, tilt: -tilt, back, ...(eyesClosed === undefined ? {} : {eyesClosed}), ...(aim ? {aim: [-aim[0], aim[1]]} : {}), acting, formLight: false, ...(who === 'eve' ? {rim: false} : {})} as never as object;
  const at0 = {x: p.x, y: yh, scale: p.scale}, low = {x: p.x, y: yh + D * FIT * u, scale: p.scale, headAdd: [(who === 'adam' ? off[0] : 0) - D * Math.sin(a), (who === 'adam' ? off[1] : 0) - D * Math.cos(a)] as P2};
  const bust = <Bust who={who} x={p.x} y={p.y} u={u} uid={`${uid}b`} t={t} back={back} arm={arm} />;
  if (who === 'adam') return <g>{bust}<Adam state="bare" t={t} {...low} layer="body" {...face} /></g>;
  return (
    <g>
      {/* her hair behind the neck: the cast's own fall, and its dark mass filled in between the neck and the two locks */}
      <Eve state="bare" t={t} {...at0} layer="body" {...face} />
      <path d="M -128 -600 L 128 -600 Q 150 -480 132 -372 Q 60 -352 0 -360 Q -60 -352 -132 -372 Q -150 -480 -128 -600 Z" fill="#1D130E" transform={`translate(${fx1(p.x)} ${fx1(yh)}) scale(${u.toFixed(4)})`} />
      {bust}
      <LampRig look={EVE_HEAD} {...EVE_BODY} holy shadow={false} autoPose={false} {...low} t={t} layer="body" {...face} />
      <Eve state="tunic" t={t} {...at0} layer="arms" {...({armsBehind: {l: true, r: true}} as never as object)} {...face} />
      {rim > 0.01 && <path d="M 118 -738 C 146 -712, 159 -680, 160 -642 M 160 -582 C 157 -548, 164 -520, 168 -494" transform={`translate(${fx1(p.x - 4 * u)} ${fx1(yh)}) scale(${u.toFixed(4)}) rotate(${tilt.toFixed(2)} 0 -480)`} fill="none" stroke="#E6CC62" strokeOpacity={0.8 * rim} strokeWidth={6} strokeLinecap="round" />}
    </g>
  );
};
/** the cover in front of people who stand in the open: its SOLID edge lies on each one's own cover line (`collarY`: the upper chest)
    and never below it; the edge waves a little, and the blade tips stand low over a chest and at the grass's true height beside a body */
const standCover = (ps: {p: PP & {ppm: number}; hk: number}[]) => {
  const q = [...ps].sort((a, b) => a.p.x - b.p.x).map((s) => ({x: s.p.x, u: s.p.scale * s.hk, y: collarY(s.p, s.hk), ppm: s.p.ppm})), l = q[0], r = q[q.length - 1];
  const line = (x: number) => (l === r ? l.y : lerp(l.y, r.y, ease((x - l.x - 60) / (r.x - l.x - 120))));
  // beside the bodies the meadow is LOWER than in front of them, so they rise out of it and do not sit in it
  const away = (x: number) => Math.min(...q.map((s) => sm(178, 320, Math.abs(x - s.x) / s.u) * 62 * s.u));
  return {top: (x: number) => line(x) - l.u * (3 + 2 * Math.sin(x * 0.021 + 1) + 1 * Math.sin(x * 0.05)) + away(x), rise: (x: number) => Math.min(...q.map((s) => lerp(12 * s.u, 0.13 * s.ppm, sm(150, 260, Math.abs(x - s.x) / s.u))))};
};
/** wild flowers of the meadow standing up out of the NEAR grass, at the sides of the picture: [x px, height px, 0 pale | 1 yellow] */
const NearFlowers: React.FC<{at: [number, number, number][]; top: (x: number) => number; t: number}> = ({at, top, t}) => <g>{at.map(([x, h, c], i) => { const y = top(x), sx = 7 * Math.sin(t * 1.1 + i * 1.9), hx = x + sx, hy = y - h, r = 17 + 5 * h1(i * 3.3);
  return <g key={i}><path d={`M ${x} ${fx1(y + 60)} Q ${x + 3} ${fx1(y - h * 0.4)} ${fx1(hx)} ${fx1(hy)}`} fill="none" stroke="#3C5A24" strokeWidth={7} strokeLinecap="round" /><path d={`M ${x} ${fx1(y + 60)} Q ${x + 3} ${fx1(y - h * 0.4)} ${fx1(hx)} ${fx1(hy)}`} fill="none" stroke="#7FA044" strokeWidth={3.5} strokeLinecap="round" />
    {[0, 1, 2, 3, 4, 5].map((k) => <ellipse key={k} cx={hx} cy={hy - r * 0.62} rx={r * 0.36} ry={r * 0.6} transform={`rotate(${k * 60 + i * 17} ${fx1(hx)} ${fx1(hy)})`} fill={c ? '#F2CC52' : '#FBF4DE'} stroke={INK} strokeWidth={2.2} />)}<circle cx={hx} cy={hy} r={r * 0.32} fill={c ? '#B9762A' : '#EBBE3E'} stroke={INK} strokeWidth={2} /></g>; })}</g>;
/** a few single blades that stand in FRONT of the chest and the arms, each its own height (so the grass never ends in a hedge's straight line) */
const Strays: React.FC<{at: {x: number; u: number}[]; top: (x: number) => number; look: GardenLook; t: number; seed?: number; tones?: [string, string, string]}> = ({at, top, look, t, seed = 1, tones}) => {
  const tn = tones ?? look.blade, ink = hexMix(INK, tn[0], 0.5);
  return <g>{at.flatMap((s, j) => [-158, -139, -118, -93, -70, 64, 88, 112, 131, 152].map((d, i) => { const k = seed * 37 + j * 41 + i * 7, x = s.x + (d + (h1(k) - 0.5) * 16) * s.u, L = (44 + 46 * h1(k + 1)) * s.u, a = (((h1(k + 2) - 0.5) * 30 + 4 + Math.sin(t * 1.2 + k) * 2.6) * Math.PI) / 180;
    return <path key={`${j}-${i}`} d={bladeD(x, top(x) + 22 * s.u, L, (3.4 + 1.8 * h1(k + 3)) * s.u, a)} fill={tn[h1(k + 4) > 0.45 ? 2 : 1]} stroke={ink} strokeWidth={2.4} strokeLinejoin="round" />; }))}</g>;
};

/* ============================================================================================================ 2D pieces of this file */
/** one grass blade: a pointed leaf from its foot (x, y), `L` long, leaning `a` radians (positive = to the right) */
const bladeD = (x: number, y: number, L: number, w: number, a: number, /** true: the foot runs out to a point as well (no flat cut end on a light ground) */ foot = false) => {
  const tx = x + Math.sin(a) * L, ty = y - Math.cos(a) * L, mx = x + Math.sin(a * 0.4) * L * 0.5, my = y - L * 0.55;
  return `M ${fx1(x - w)} ${fx1(y)} Q ${fx1(mx - w * 0.6)} ${fx1(my)} ${fx1(tx)} ${fx1(ty)} Q ${fx1(mx + w * 0.6)} ${fx1(my)} ${fx1(x + w)} ${fx1(y)} ${foot ? `Q ${fx1(x + w * 0.7)} ${fx1(y + L * 0.2)} ${fx1(x - Math.sin(a) * L * 0.3)} ${fx1(y + L * 0.34)} Q ${fx1(x - w * 0.7)} ${fx1(y + L * 0.2)} ${fx1(x - w)} ${fx1(y)} ` : ''}Z`;
};
/** TALL GRASS IN FRONT OF A BODY: a FRINGE of inked blades along its top, and a QUIET body under it. Everything from `top`
    down is SOLID. No tip rises more than `rise` px above `top` (a number, or a function of x: low under a chin, the grass's
    true height away from a face). `fringe` px = how deep the inked blades go (120 to 160): below it no blade has an outline,
    the blades are large and close in tone, and the green darkens gently to the bottom, so the eye passes over it and words
    lie on it cleanly. `bow(x, y)` adds degrees of lean (the grass bows where the light or the wind passes). `shift` px slides
    the blades sideways, the near rows more (a camera that moves past them). Same blade and colours as SinWorld's GrassCover. */
const TallGrass: React.FC<{id: string; top: Fx; rise?: Fx; bottom?: number; x0?: number; x1?: number; blade?: number; dense?: number; look: GardenLook; t: number; seed?: number;
  wind?: number; bow?: (x: number, y: number) => number; tones?: [string, string, string]; shift?: number; glow?: number; count?: number; fringe?: number; /** 0..1: how dark the grass gets toward the bottom of the picture (default 0.5; an open sunny meadow: about 0.1) */ deep?: number}> =
({id, top, rise = 60, bottom = 1980, x0 = -60, x1 = 1140, blade: B = 150, dense = 1, look, t, seed = 1, wind = 3, bow, tones, shift = 0, glow = 0, count, fringe = 140, deep = 0.5}) => {
  // `count`: the blade size the NUMBER of blades is worked out from. A camera that moves changes `blade` a little every frame;
  // the number of blades in a row must not change with it, or the whole row jumps to new places in one frame.
  const Bc = count ?? B, tn = tones ?? look.blade, N = 36, span = x1 - x0, xs = Array.from({length: N + 1}, (_, i) => lerp(x0, x1, i / N));
  const yMin = Math.min(...xs.map((x) => fxAt(top, x))), yQ = yMin + fringe * 0.7, cTop = hexMix(hexMix(tn[0], tn[1], 0.62), '#F4EDA8', glow * 0.1), cBot = hexMix(deep < 0.5 ? hexMix(tn[0], tn[1], 0.55 * (1 - 2 * deep)) : tn[0], '#10281A', deep);
  const colAt = (y: number) => hexMix(cTop, cBot, c01((y - yQ) / Math.max(200, bottom - yQ)));
  const ink = hexMix(INK, tn[0], 0.5), sw = Math.max(1.6, B * 0.016), wrap = (x: number) => x0 + ((((x - x0) % span) + span) % span);
  const leanAt = (x: number, y: number, k: number, r: number, wide: number) => ((wind + Math.sin(t * 1.2 + x * 0.008 + r) * 2.4 + (h1(k + 4) - 0.5) * wide + (bow ? bow(x, y) : 0)) * Math.PI) / 180;
  const inked: React.ReactNode[] = [], quiet: React.ReactNode[] = [];
  // THE FRINGE: two rows of blades with an outline. The first row's tips are the top edge; the second stands just in front of it.
  for (let r = 0; r < 2; r++) {
    const per = Math.max(4, Math.round((span / (Bc * 0.105)) * dense * (r === 0 ? 2.3 : 1.25)));
    for (let i = 0; i < per; i++) {
      const k = seed * 53 + r * 131 + i * 3, x = wrap(lerp(x0, x1, (i + h1(k)) / per) + shift * (1 + r * 0.16)), ty = fxAt(top, x), up = fxAt(rise, x);
      const y0 = ty + fringe * (r === 0 ? 0.2 + 0.3 * h1(k + 1) : 0.58 + 0.4 * h1(k + 1)), a = leanAt(x, y0, k, r, 28), ca = Math.max(0.45, Math.cos(a));
      const L = r === 0 ? (y0 - ty + up * (0.55 + 0.45 * h1(k + 6))) / ca : Math.min(B * (0.7 + 0.75 * h1(k + 2)), (y0 - (ty - up * 0.9)) / ca);
      const tone = r === 0 ? (h1(k + 5) > 0.45 ? 2 : 1) : h1(k + 5) > 0.7 ? 2 : h1(k + 5) > 0.3 ? 1 : 0;
      inked.push(<path key={`${r}-${i}`} d={bladeD(x, y0, L, B * (0.05 + 0.035 * h1(k + 3)), a, deep < 0.5)} fill={glow > 0 ? hexMix(tn[tone], '#F4EDA8', glow * (0.34 - r * 0.1)) : tn[tone]} stroke={ink} strokeWidth={sw} strokeLinejoin="round" />);
    }
  }
  // THE QUIET BODY: large blades with NO outline, each only a little lighter or darker than the green behind it
  // (rows are added downward until a whole row would lie under the picture's lower edge, so a row never appears in view when the camera moves)
  const rowQ = B * 0.8;
  for (let r = 0; yMin + fringe + r * rowQ - 1.25 * B * (1.25 + 0.2 * r) < 1925 && r < 40; r++) {
    const Br = B * (1.25 + 0.2 * r), per = Math.max(3, Math.round((span / (Bc * (1.25 + 0.2 * r) * 0.15)) * dense));
    for (let i = 0; i < per; i++) {
      const k = seed * 71 + r * 97 + i * 5, x = wrap(lerp(x0, x1, (i + h1(k)) / per) + shift * (1.3 + r * 0.2)), ty = fxAt(top, x);
      const y0 = ty + fringe * 0.95 + r * rowQ + Br * (0.25 + 0.45 * h1(k + 1)), a = leanAt(x, y0, k, r + 2, 24), ca = Math.max(0.45, Math.cos(a));
      const L = Math.min(Br * (0.9 + 0.6 * h1(k + 2)), (y0 - (ty + fringe * 0.42)) / ca), c = colAt(y0 - L * 0.5);
      quiet.push(<path key={`q${r}-${i}`} d={bladeD(x, y0, L, Br * (0.06 + 0.04 * h1(k + 3)), a, deep < 0.5)} fill={hexMix(c, h1(k + 5) > 0.5 ? tn[2] : '#0A1E10', 0.05 + 0.06 * h1(k + 7))} />);
    }
  }
  const body = `M ${xs.map((x) => `${fx1(x)} ${fx1(fxAt(top, x) + B * 0.05)}`).join(' L ')} L ${x1} ${bottom} L ${x0} ${bottom} Z`;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}g`} gradientUnits="userSpaceOnUse" x1={0} y1={yQ} x2={0} y2={bottom}><stop offset="0" stopColor={cTop} /><stop offset="1" stopColor={cBot} /></linearGradient>
        <linearGradient id={`${id}d`} gradientUnits="userSpaceOnUse" x1={0} y1={yMin + fringe} x2={0} y2={bottom}><stop offset="0" stopColor={cBot} stopOpacity={0} /><stop offset="1" stopColor={cBot} stopOpacity={0.3} /></linearGradient>
      </defs>
      <path d={body} fill={`url(#${id}g)`} />
      {inked}
      {quiet}
      <path d={body} fill={`url(#${id}d)`} />
    </g>
  );
};
/** THE CONTACT SHADE of one of the two: a short, pale, soft darkening of the grass right where the body stands in it. No head, no
    shoulders, nothing that runs toward the lens: in the good garden nobody throws a long shadow (that is what shots 22 to 24
    compare with). (x, y) = the middle of the body where it meets the grass; `w` = the head's width in px. */
const BaseShade: React.FC<{id: string; x: number; y: number; w: number; dark?: number}> = ({id, x, y, w, dark = 0.2}) => (
  <g opacity={dark}>
    <defs><filter id={`${id}f`} x="-30%" y="-150%" width="160%" height="400%"><feGaussianBlur stdDeviation={Math.max(8, w * 0.07)} /></filter></defs>
    <ellipse cx={x} cy={y} rx={w * 0.78} ry={w * 0.12} fill="#0C2412" filter={`url(#${id}f)`} />
  </g>
);
/** a veil of calm green over the lower part of a leaf cover: the leaves stay, their outlines go quiet (words lie on it cleanly) */
const QuietVeil: React.FC<{id: string; top: number; color: string; k?: number}> = ({id, top, color, k = 0.62}) => (
  <g>
    <defs><linearGradient id={id} gradientUnits="userSpaceOnUse" x1={0} y1={top} x2={0} y2={1980}><stop offset="0" stopColor={color} stopOpacity={0} /><stop offset="0.16" stopColor={color} stopOpacity={k * 0.8} /><stop offset="1" stopColor={hexMix(color, '#08180E', 0.35)} stopOpacity={k} /></linearGradient></defs>
    <rect x={-40} y={top} width={1160} height={2000 - top} fill={`url(#${id})`} />
  </g>
);
/** CLUMPS OF TALL GRASS standing in the world (metres), behind the people: the meadow the two stand in. Far ones are paler. */
const Clumps: React.FC<{cam: Cam3; look: GardenLook; t: number; seed?: number; n: number; x: [number, number]; z: [number, number]; h?: number; skip?: (x: number, z: number) => boolean; bow?: (x: number, z: number) => number}> =
({cam, look, t, seed = 1, n, x, z, h = 1.0, skip, bow}) => {
  const it: {x: number; y: number; ppm: number; d: number; i: number; wx: number; wz: number}[] = [];
  for (let i = 0; i < n; i++) {
    const wx = lerp(x[0], x[1], h1(seed * 7 + i * 1.31)), wz = lerp(z[0], z[1], h1(seed * 11 + i * 2.17));
    if (skip && skip(wx, wz)) continue;
    const q = place(cam, [wx, 0, wz]);
    if (q.depth < 0.6 || q.x < -90 || q.x > 1170 || q.y < 0 || q.y > 2100) continue;
    it.push({x: q.x, y: q.y, ppm: q.ppm, d: q.depth, i, wx, wz});
  }
  it.sort((a, b) => b.d - a.d);
  const pale = hexMix(look.preset.fog[1], look.blade[2], 0.5);
  return (
    <g>
      {it.map((c) => { const fog = c01((c.d - 7) / 26) * 0.6, ink = hexMix(hexMix(INK, look.blade[0], 0.5), pale, fog), lean = bow ? bow(c.wx, c.wz) : 0;
        return <g key={c.i}>{[0, 1, 2, 3, 4, 5].map((b) => { const k = seed * 17 + c.i * 13 + b * 5, a = (((b / 5 - 0.5) * 46 + (h1(k) - 0.5) * 14 + 3 + lean + Math.sin(t * 1.2 + c.i + b) * 2.2) * Math.PI) / 180, L = h * c.ppm * (0.55 + 0.5 * h1(k + 1));
          return <path key={b} d={bladeD(c.x + (b - 2.5) * 0.035 * c.ppm, c.y, L, 0.03 * c.ppm, a)} fill={hexMix(look.blade[h1(k + 2) > 0.6 ? 2 : h1(k + 2) > 0.25 ? 1 : 0], pale, fog)} stroke={ink} strokeWidth={Math.max(1.2, c.ppm * 0.006)} strokeLinejoin="round" />; })}</g>; })}
    </g>
  );
};
/** the three trodden ways of the garden's own map (SinWorld PATHS: pressed grass, never paving): one wide way up to the fork,
    then two. In the 3D land they are only a paler green, so here they are drawn again as flat shapes on the ground. */
const bez = (a: P2, c: P2, b: P2, n = 18): P2[] => Array.from({length: n + 1}, (_, i) => { const u = i / n, v = 1 - u; return [v * v * a[0] + 2 * u * v * c[0] + u * u * b[0], v * v * a[1] + 2 * u * v * c[1] + u * u * b[1]] as P2; });
const FORK_AT: P2 = [3.5, 9], WAY_IN = bez([2.6, 26], [4.2, 16], FORK_AT, 34), WAY_TREE = bez(FORK_AT, [2.9, 4.6], [0.2, 0.62], 22), WAY_RAYS = bez(FORK_AT, [4.6, 4.6], [8.0, -1.7], 26);
/** the half width of a way at its point i of n: it narrows from the wide trodden way to a foot's track at the end of each arm */
const wayHalf = (w: P2[], half: number, i: number) => half * (w === WAY_IN ? 1 : lerp(1, 0.62, i / (w.length - 1)));
const wayD = (cam: Cam3, pts: P2[], half: number, rough = 0.16) => {
  const L: string[] = [], R: string[] = [], sd = pts[pts.length - 1][0] * 3.1;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], dl = Math.hypot(dx, dz) || 1, nx = -dz / dl, nz = dx / dl;
    // trodden earth has no ruled edge: each side goes in and out by itself
    const hw = half * (pts === WAY_IN ? 1 : lerp(1, 0.62, i / (pts.length - 1))), wl = hw * (1 + rough * (Math.sin(i * 1.9 + sd) + 0.8 * (h1(i * 3.7 + sd) - 0.5))), wr = hw * (1 + rough * (Math.sin(i * 1.5 + sd + 2) + 0.8 * (h1(i * 5.3 + sd) - 0.5)));
    const l = projectPoint(cam, [pts[i][0] + nx * wl, 0.03, pts[i][1] + nz * wl]), r = projectPoint(cam, [pts[i][0] - nx * wr, 0.03, pts[i][1] - nz * wr]);
    if (l.depth < 0.4 || r.depth < 0.4) continue;
    L.push(`${fx1(l.x)} ${fx1(l.y)}`); R.unshift(`${fx1(r.x)} ${fx1(r.y)}`);
  }
  return L.length < 2 ? '' : `M ${L.join(' L ')} L ${R.join(' L ')} Z`;
};
/** THE TRODDEN WAYS: bare EARTH worn into the grass (never paving, never a smooth pale band): soft thin grass at its edges, earth
    with darker and lighter patches, tufts that lean in over it and a few stones. One arm ends at the foot of the one tree, in a
    worn patch in front of its trunk; the other runs into the place where the rays stand. */
const Ways: React.FC<{id: string; cam: Cam3; look: GardenLook; t: number; half?: number; lit?: number}> = ({id, cam, look, t, half = 0.62, lit = 0}) => {
  const ALL = [WAY_IN, WAY_TREE, WAY_RAYS], earth = hexMix('#A88758', look.path, 0.22 + 0.1 * lit), dark = hexMix(earth, '#5A4226', 0.3), pale = hexMix(earth, '#F0DDAE', 0.5), foot = place(cam, [0.12, 0, 0.55]);
  const edge: {x: number; y: number; ppm: number; d: number; k: number; kind: 'tuft' | 'stone' | 'patch'; s: number; key: string}[] = [];   // `key` = way, step, side, number: never the seed `k`, which two tufts can share (then a running render leaves copies of them behind, frame after frame)
  ALL.forEach((w, wi) => w.forEach((q, i) => {
    if (i === 0) return;
    const a = w[i - 1], dx = q[0] - a[0], dz = q[1] - a[1], dl = Math.hypot(dx, dz) || 1, nx = -dz / dl, nz = dx / dl, hw = wayHalf(w, half, i);
    const put = (kind: 'tuft' | 'stone' | 'patch', side: number, k: number, along: number, s: number) => { const wx = q[0] - dx * along + nx * side, wz = q[1] - dz * along + nz * side; if (kind === 'tuft' && (Math.hypot(wx - 0.12, wz - 0.4) < 0.75 || ALL.some((o) => o !== w && o.some((c, n) => Math.hypot(c[0] - wx, c[1] - wz) < wayHalf(o, half, n) * 1.02)))) return;
      const g = place(cam, [wx, 0, wz]); if (g.depth > 1.2 && g.x > -60 && g.x < 1140 && g.y > -40 && g.y < 2000) edge.push({x: g.x, y: g.y, ppm: g.ppm, d: g.depth, k, kind, s, key: `${kind}-${wi}-${i}-${k}`}); };
    for (const sd of [-1, 1]) for (let j = 0; j < 2; j++) { const k = wi * 191 + i * 17 + j * 7 + (sd + 1) * 3; if (h1(k) > 0.5) put('tuft', sd * hw * (0.92 + 0.7 * h1(k + 1) * h1(k + 6)), k, h1(k + 2), 0.55 + 0.95 * h1(k + 3)); }
    const k2 = wi * 311 + i * 29; if (h1(k2) > 0.6) put('stone', (h1(k2 + 1) > 0.5 ? 1 : -1) * hw * (0.62 + 0.4 * h1(k2 + 2)), k2, h1(k2 + 3), 0.06 + 0.07 * h1(k2 + 4));
    if (h1(k2 + 5) > 0.35) put('patch', (h1(k2 + 6) - 0.5) * hw * 1.1, k2 + 9, h1(k2 + 7), 0.16 + 0.2 * h1(k2 + 8));
  }));
  edge.sort((a, b) => b.d - a.d);
  return (
    <g>
      <defs><filter id={`${id}a`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={3.4} /></filter><filter id={`${id}b`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={9} /></filter></defs>
      {/* the thin, trampled grass on both sides, then the earth */}
      <g opacity={0.62} filter={`url(#${id}b)`} fill={hexMix(look.grass, earth, 0.5)}>{ALL.map((w, i) => <path key={i} d={wayD(cam, w, half * 1.6)} />)}<ellipse cx={foot.x} cy={foot.y} rx={0.95 * foot.ppm} ry={0.42 * foot.ppm} /></g>
      <g filter={`url(#${id}a)`}>
        <g fill={dark}>{ALL.map((w, i) => <path key={i} d={wayD(cam, w, half * 1.06)} />)}</g>
        <g fill={earth}>{ALL.map((w, i) => <path key={i} d={wayD(cam, w, half * 0.9, 0.2)} />)}</g>
      </g>
      {/* the worn ground at the foot of the one tree: a soft patch with no edge (never a ring) */}
      <ellipse cx={foot.x} cy={foot.y} rx={0.6 * foot.ppm} ry={0.6 * foot.ppm * Math.min(0.5, Math.max(0.2, (cam.pos[1] - cam.target[1]) / 32))} fill={earth} opacity={0.85} filter={`url(#${id}b)`} />
      <g filter={`url(#${id}a)`}>{edge.filter((e) => e.kind === 'patch').map((e) => <ellipse key={e.key} cx={e.x} cy={e.y} rx={e.s * 1.5 * e.ppm} ry={e.s * 0.42 * e.ppm} fill={h1(e.k + 3) > 0.45 ? pale : dark} opacity={0.42} />)}</g>
      {edge.filter((e) => e.kind !== 'patch').map((e) => {
        if (e.kind === 'stone') { const r = e.s * e.ppm, ry = r * 0.62; return <g key={e.key}><ellipse cx={e.x - r * 0.25} cy={e.y + ry * 0.35} rx={r * 1.15} ry={ry * 0.6} fill="#2A2A16" opacity={0.35} /><path d={`M ${fx1(e.x - r)} ${fx1(e.y + ry * 0.2)} Q ${fx1(e.x - r * 0.9)} ${fx1(e.y - ry * 0.8)} ${fx1(e.x - r * 0.1)} ${fx1(e.y - ry)} Q ${fx1(e.x + r * 0.9)} ${fx1(e.y - ry * 0.9)} ${fx1(e.x + r)} ${fx1(e.y + ry * 0.15)} Q ${fx1(e.x + r * 0.5)} ${fx1(e.y + ry * 0.6)} ${fx1(e.x - r)} ${fx1(e.y + ry * 0.2)} Z`} fill="#A9A08A" stroke={hexMix(INK, '#8A8068', 0.3)} strokeWidth={Math.max(1.4, r * 0.12)} strokeLinejoin="round" /><path d={`M ${fx1(e.x)} ${fx1(e.y - ry * 0.72)} Q ${fx1(e.x + r * 0.6)} ${fx1(e.y - ry * 0.66)} ${fx1(e.x + r * 0.74)} ${fx1(e.y - ry * 0.1)}`} fill="none" stroke="#DCD3B6" strokeWidth={Math.max(1.4, r * 0.2)} strokeLinecap="round" /></g>; }
        const ink = hexMix(INK, look.blade[0], 0.62), L = 0.3 * e.s * e.ppm;
        return <g key={e.key}>{[0, 1, 2, 3, 4].map((b) => { const a = (((b / 4 - 0.5) * 64 + (h1(e.k + b) - 0.5) * 16 + 3 + Math.sin(t * 1.2 + e.k + b) * 2.4) * Math.PI) / 180;
          return <path key={b} d={bladeD(e.x + (b - 2) * 0.028 * e.ppm, e.y, L * (0.62 + 0.5 * h1(e.k + b * 3)), 0.022 * e.ppm, a)} fill={look.blade[h1(e.k + b * 5) > 0.55 ? 2 : 1]} stroke={ink} strokeWidth={Math.max(0.9, e.ppm * 0.005)} strokeLinejoin="round" />; })}</g>; })}
    </g>
  );
};
/** THE FRUIT OF THE ONE TREE IN A FAR VIEW: each one hangs from a short stem INSIDE the lower half of the crown, in a dark
    hollow of its leaves. (The set's own fruits stand at fixed places round the crown, and some of them hang in open air
    beside it, so these shots leave them out: `fruit={false}`.) Metres from the middle of the crown, as the camera sees it. */
const CROWN_FRUIT: P2[] = [[-1.78, 0.1], [-1.52, 0.42], [-0.86, 0.72], [-0.62, 0.98], [0.16, 0.66], [0.98, 0.98], [1.22, 0.7], [1.78, 0.34], [-0.95, -0.42], [0.62, 0.05]];
const CrownFruit: React.FC<{id: string; cam: Cam3; look: GardenLook; t: number}> = ({id, cam, look, t}) => {
  const c = place(cam, [0, 4.05, 0]);
  return <g>{CROWN_FRUIT.map(([dx, dy], i) => { const r = FRUIT_D * (0.5 + 0.1 * h1(i * 2.3)) * c.ppm, x = c.x + dx * c.ppm, y = c.y + dy * c.ppm, a = 4 * Math.sin(t * 1.2 + i * 1.7);
    // the soft dark hollow in the leaves that it hangs in, its short stem, the fruit
    return <g key={i} transform={`rotate(${fx1(a)} ${fx1(x)} ${fx1(y - r * 2)})`}>
      <ellipse cx={x} cy={y - r * 0.7} rx={r * 1.7} ry={r * 1.9} fill={hexMix(look.oneLeaf, '#08140A', 0.62)} opacity={0.6} filter={`url(#${id}h)`} />
      <Fruit id={`${id}${i}`} x={x} y={y} r={r} lit={0.9} />
    </g>; })}<defs><filter id={`${id}h`} x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation={Math.max(1.5, 0.03 * c.ppm)} /></filter></defs></g>;
};
/** a small bird in flight, seen from the side: (x, y) px, `s` px of wing, `f` the beat of its wings (radians) */
const Bird: React.FC<{x: number; y: number; s: number; f: number; rot?: number}> = ({x, y, s, f, rot = 0}) => {
  const up = Math.sin(f), wy = -s * 0.62 * up, wx = s * 0.1;
  return (
    <g transform={`translate(${fx1(x)} ${fx1(y)}) rotate(${fx1(rot)})`} strokeLinejoin="round">
      <path d={`M ${-s * 0.46} ${-s * 0.02} L ${-s * 0.2} ${-s * 0.07} L ${-s * 0.2} ${s * 0.06} Z`} fill="#3E2F22" stroke={INK} strokeWidth={2} />
      <path d={`M ${-wx} 0 Q ${-s * 0.3} ${wy * 0.9} ${-s * 0.18} ${wy} Q ${s * 0.12} ${wy * 0.6} ${s * 0.14} 0 Z`} fill="#5A4632" stroke={INK} strokeWidth={2} />
      <ellipse cx={0} cy={0} rx={s * 0.3} ry={s * 0.11} fill="#4A392A" stroke={INK} strokeWidth={2} />
      <path d={`M ${-wx} ${s * 0.01} Q ${-s * 0.2} ${wy * 0.75 + s * 0.04} ${-s * 0.02} ${wy * 0.9} Q ${s * 0.2} ${wy * 0.5} ${s * 0.16} ${s * 0.01} Z`} fill="#6E5840" stroke={INK} strokeWidth={2} />
      <path d={`M ${s * 0.28} ${-s * 0.02} L ${s * 0.4} ${s * 0.01} L ${s * 0.28} ${s * 0.04} Z`} fill="#C9A24A" stroke={INK} strokeWidth={1.5} />
    </g>
  );
};
/** one honey bee: (x, y) px, `s` px long, heading `rot` degrees, `f` the wings' beat */
const Bee: React.FC<{x: number; y: number; s: number; rot: number; f: number; flip?: boolean}> = ({x, y, s, rot, f, flip}) => (
  <g transform={`translate(${fx1(x)} ${fx1(y)}) scale(${flip ? -1 : 1} 1) rotate(${fx1(rot)})`}>
    <ellipse cx={-s * 0.05} cy={-s * 0.3} rx={s * 0.32} ry={s * (0.1 + 0.07 * Math.abs(Math.sin(f)))} fill="#FFFFFF" opacity={0.55} transform={`rotate(${-24 + 10 * Math.sin(f)})`} />
    <ellipse cx={s * 0.08} cy={-s * 0.28} rx={s * 0.26} ry={s * (0.08 + 0.06 * Math.abs(Math.cos(f)))} fill="#FFFFFF" opacity={0.45} transform={`rotate(${18 - 10 * Math.sin(f)})`} />
    <ellipse cx={-s * 0.12} cy={0} rx={s * 0.34} ry={s * 0.2} fill="#D9A22E" stroke={INK} strokeWidth={Math.max(2, s * 0.06)} />
    <path d={`M ${-s * 0.24} ${-s * 0.17} L ${-s * 0.24} ${s * 0.17} M ${-s * 0.06} ${-s * 0.2} L ${-s * 0.06} ${s * 0.2}`} stroke="#2A1E14" strokeWidth={s * 0.1} strokeLinecap="round" />
    <circle cx={s * 0.3} cy={-s * 0.01} r={s * 0.15} fill="#2A1E14" stroke={INK} strokeWidth={Math.max(2, s * 0.05)} />
  </g>
);
/** a tree trunk as flat art, standing in the world and running up out of the picture: the light passes BEHIND it (shot 5).
    Drawn like the trunk of the opening's close shot: dark bark that lightens toward its lit edge, long bark lines, an ink
    outline; its foot spreads into roots and stands IN the grass (a few blades in front of it).
    (x, y) = its foot in px, `s` px per metre. `rim` -1..1: which side the light is on, and how strong. */
const Trunk2D: React.FC<{id: string; x: number; y: number; s: number; look: GardenLook; rim: number; seed?: number; w?: number; t?: number}> = ({id, x, y, s, look, rim, seed = 1, w: wM = 0.2, t = 0}) => {
  const w = wM * s, H = 9, lean = (h1(seed) - 0.5) * 0.5 * s, side = rim >= 0 ? 1 : -1, lit = Math.abs(rim), sw = Math.max(4, s * 0.012), P = (u: number, v: number) => `${fx1(x + u * w)} ${fx1(y - v * s)}`;
  // a living trunk is never a column: its middle line wanders a little and its width swells and narrows on the way up
  const cx = (v: number) => x + lean * Math.pow(c01((v - 0.6) / (H - 0.6)), 1.2) + w * 0.09 * Math.sin(v * 0.9 + seed * 2), hw = (v: number) => w * (1.04 - 0.44 * c01((v - 0.6) / (H - 0.6))) + w * 0.06 * Math.sin(v * 1.7 + seed);
  const vs = Array.from({length: 15}, (_, i) => 0.6 + ((H - 0.6) * i) / 14), at = (u: number, v: number) => `${fx1(cx(v) + u * hw(v))} ${fx1(y - v * s)}`;
  // up the left side, across the top, down the right side, then three roots along the ground (the middle one comes toward us)
  const d = `M ${P(-2.6, -0.05)} Q ${P(-1.3, 0.06)} ${at(-1, 0.6)} L ${vs.map((v) => at(-1, v)).join(' L ')} L ${[...vs].reverse().map((v) => at(1, v)).join(' L ')} Q ${P(1.35, 0.06)} ${P(2.8, -0.06)} Q ${P(1.6, -0.11)} ${P(0.95, -0.02)} Q ${P(0.3, -0.17)} ${P(-0.5, -0.03)} Q ${P(-1.4, -0.12)} ${P(-2.6, -0.05)} Z`;
  const tufts = [-2.3, -1.5, -0.7, 0.2, 1.0, 1.8, 2.5].map((u, i) => { const k = seed * 13 + i * 7, a = (((h1(k) - 0.5) * 44 + 3 + Math.sin(t * 1.3 + i * 1.7 + seed) * 2.6) * Math.PI) / 180;
    return <path key={i} d={bladeD(x + u * w + (h1(k + 1) - 0.5) * w * 0.4, y + (0.05 + 0.06 * h1(k + 2)) * s, (0.2 + 0.26 * h1(k + 3)) * s, 0.02 * s, a)} fill={look.blade[h1(k + 4) > 0.5 ? 2 : 1]} stroke={hexMix(INK, look.blade[0], 0.5)} strokeWidth={Math.max(1.6, s * 0.006)} strokeLinejoin="round" />; });
  // bark: broken furrows of uneven length that follow the trunk and waver, never ruled lines
  const furrows: React.ReactNode[] = [];
  for (let i = 0; i < 13; i++) {
    const k = seed * 19 + i * 5, u = -0.82 + 1.64 * h1(k), v0 = 0.15 + (H - 1.6) * h1(k + 1), len = 0.7 + 2.2 * h1(k + 2), n = 7;
    const pts = Array.from({length: n + 1}, (_, j) => { const v = Math.min(H, v0 + (len * j) / n); return `${fx1(cx(Math.max(0.6, v)) + (u + 0.07 * Math.sin(v * 2.6 + i * 1.9)) * hw(Math.max(0.6, v)) * (v < 0.6 ? 1 + (0.6 - v) * 1.4 : 1))} ${fx1(y - v * s)}`; });
    furrows.push(<path key={i} d={`M ${pts.join(' L ')}`} fill="none" stroke={h1(k + 3) > 0.78 ? '#8A7A62' : '#1E1812'} strokeOpacity={h1(k + 3) > 0.78 ? 0.4 : 0.3 + 0.3 * h1(k + 4)} strokeWidth={Math.max(2.2, w * (0.04 + 0.05 * h1(k + 5)))} strokeLinecap="round" strokeLinejoin="round" />);
  }
  const edge = (uu: number) => `M ${fx1(x + side * w * (uu + 0.3))} ${fx1(y)} L ${vs.map((v) => at(side * uu, v)).join(' L ')}`;
  return (
    <g>
      <defs>
        <clipPath id={`${id}c`}><path d={d} /></clipPath><filter id={`${id}f`} x="-100%" y="-5%" width="300%" height="110%"><feGaussianBlur stdDeviation={Math.max(2, w * 0.1)} /></filter>
        <linearGradient id={`${id}g`} gradientUnits="userSpaceOnUse" x1={x - side * w * 1.15} y1={0} x2={x + side * w * 1.1} y2={0}><stop offset="0" stopColor="#2C241C" /><stop offset="0.55" stopColor="#463A2E" /><stop offset="0.86" stopColor="#5E5142" /><stop offset="1" stopColor={hexMix('#7A6B56', '#C9A860', 0.5 * lit)} /></linearGradient>
      </defs>
      <path d={d} fill={`url(#${id}g)`} />
      <g clipPath={`url(#${id}c)`}>
        {furrows}
        <path d={edge(0.84)} fill="none" stroke={look.rim} strokeWidth={w * 0.5} opacity={0.8 * lit} filter={`url(#${id}f)`} />
        <path d={edge(0.99)} fill="none" stroke="#FFF2B8" strokeWidth={w * 0.2} opacity={0.9 * lit} filter={`url(#${id}f)`} />
      </g>
      <path d={d} fill="none" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
      {tufts}
    </g>
  );
};
/** the pool of light where the rays stand on the ground (a flat oval on the grass, never a ring) */
const LightPool: React.FC<{id: string; x: number; y: number; rx: number; ry: number; k: number}> = ({id, x, y, rx, ry, k}) => (
  <g opacity={k}>
    <defs><radialGradient id={id}><stop offset="0" stopColor="#FFF6C0" stopOpacity={0.95} /><stop offset="0.55" stopColor="#F4EC9C" stopOpacity={0.5} /><stop offset="1" stopColor="#F0E88C" stopOpacity={0} /></radialGradient></defs>
    <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={`url(#${id})`} />
    <ellipse cx={x} cy={y} rx={rx * 0.8} ry={ry * 0.8} fill={`url(#${id})`} style={{mixBlendMode: 'screen'}} />
  </g>
);
/** THE BROAD GOLD RAYS, strong enough to be seen on a bright morning meadow: the same shafts as SinWorld's Rays (which only
    ADD light, so they vanish on a pale ground), laid twice: once as warm gold paint (`tint`), once as added light.
    They stand on the point (x, y) and come from the upper RIGHT (`ang` degrees off the vertical). Never a ring, never a disc. */
const Beams: React.FC<{id: string; x: number; y: number; ang?: number; w: number; n?: number; k?: number; len?: number; t: number; blur?: number; paint?: number; tint?: string; foot?: number}> = ({id, x, y, ang = 22, w, n = 5, k = 1, len = 2700, t, blur = 16, paint = 0.55, tint = '#FFD45C', foot = 0.8}) => {
  if (k <= 0.004) return null;
  const a = (ang * Math.PI) / 180, ux = Math.sin(a), uy = -Math.cos(a);
  const sh = Array.from({length: n}, (_, i) => { const u = n === 1 ? 0.5 : i / (n - 1), cx = x + (u - 0.5) * w * 0.8 + (h1(i * 3.3 + 1) - 0.5) * w * 0.12, hw = (w / n) * (0.3 + 0.3 * h1(i * 5.1 + 2)), o = (0.55 + 0.45 * h1(i * 7.7 + 3)) * (0.86 + 0.14 * Math.sin(t * 0.5 + i * 1.9));
    return <path key={i} d={`M ${fx1(cx + ux * len - hw * 1.3)} ${fx1(y + uy * len)} L ${fx1(cx + ux * len + hw * 1.3)} ${fx1(y + uy * len)} L ${fx1(cx + hw)} ${fx1(y)} L ${fx1(cx - hw)} ${fx1(y)} Z`} opacity={o} />; });
  const grad = (gid: string, col: string) => <linearGradient id={gid} gradientUnits="userSpaceOnUse" x1={x + ux * len} y1={y + uy * len} x2={x} y2={y}><stop offset="0" stopColor={col} stopOpacity={0} /><stop offset="0.06" stopColor={col} stopOpacity={1} /><stop offset={foot} stopColor={col} stopOpacity={0.85} /><stop offset="1" stopColor={col} stopOpacity={0} /></linearGradient>;
  return (
    <g>
      <defs>{grad(`${id}p`, tint)}{grad(`${id}l`, '#FFEFB4')}<filter id={`${id}b`} x="-60%" y="-20%" width="220%" height="140%"><feGaussianBlur stdDeviation={blur} /></filter></defs>
      <g fill={`url(#${id}p)`} opacity={paint * k} filter={`url(#${id}b)`}>{sh}</g>
      <g fill={`url(#${id}l)`} opacity={0.7 * k} filter={`url(#${id}b)`} style={{mixBlendMode: 'screen'}}>{sh}</g>
    </g>
  );
};

/* ============================================================================================================ shot 4: turned to the light */
const A4: V3 = [6.44, 0, 6.0], E4: V3 = [5.62, 0, 5.7];
/** where the rays stand in shot 4: on the open meadow in front of the two, in plain view over their heads */
const RAY4: V3 = [6.7, 0, -7.2];
/** the stream of the garden (Genesis 2:10: a river went out of Eden to water the garden), far across the meadow: world x, z */
const STREAM4 = [...bez([0.2, -7.0], [3.4, -7.4], [5.2, -10.2], 12), ...bez([5.2, -10.2], [7.0, -13.0], [13.0, -12.4], 14).slice(1)];
/** a ribbon lying on the garden's own ground (it follows the land's rise and fall): the outline of the way `pts`, `half` metres to each side */
const ribbonD = (cam: Cam3, pts: P2[], half: number) => {
  const L: string[] = [], R: string[] = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], dl = Math.hypot(dx, dz) || 1, nx = -dz / dl, nz = dx / dl, wob = 1 + 0.22 * Math.sin(i * 0.9 + 1);
    const lx = pts[i][0] + nx * half * wob, lz = pts[i][1] + nz * half * wob, rx = pts[i][0] - nx * half * (2 - wob), rz = pts[i][1] - nz * half * (2 - wob);
    const l = projectPoint(cam, [lx, groundH(lx, lz) + 0.04, lz]), r = projectPoint(cam, [rx, groundH(rx, rz) + 0.04, rz]);
    if (l.depth < 0.4 || r.depth < 0.4) continue;
    L.push(`${fx1(l.x)} ${fx1(l.y)}`); R.unshift(`${fx1(r.x)} ${fx1(r.y)}`);
  }
  return L.length < 2 ? '' : `M ${L.join(' L ')} L ${R.join(' L ')} Z`;
};
/** WATER lying in the meadow, in its BED: a dark wet edge of earth on both sides, water that is deeper in colour by the banks and holds
    the sky in its middle, ripples and glints that come and go, and reeds and stones along the banks (the far bank's stand behind the
    water, the near bank's in front of it) */
const Stream: React.FC<{id: string; cam: Cam3; pts: P2[]; half?: number; t: number; look: GardenLook}> = ({id, cam, pts, half = 0.8, t, look}) => {
  const bank = (far: boolean) => pts.flatMap((q, i) => { if (i === 0) return [];
    const a = pts[i - 1], dx = q[0] - a[0], dz = q[1] - a[1], dl = Math.hypot(dx, dz) || 1, sg = (dx / dl) >= 0 ? 1 : -1, out: React.ReactNode[] = [];
    for (let j = 0; j < 2; j++) {
      const k = i * 23 + j * 11 + (far ? 500 : 0), off = half * (1.12 + 0.22 * h1(k)) * (far ? -1 : 1) * sg, along = h1(k + 1), wx = q[0] - dx * along - (dz / dl) * off, wz = q[1] - dz * along + (dx / dl) * off, g = place(cam, [wx, groundH(wx, wz), wz]);
      if (g.depth < 1 || g.x < -40 || g.x > 1120) continue;
      const m = g.ppm;
      if (h1(k + 2) > 0.62) { const r = (0.09 + 0.1 * h1(k + 3)) * m; out.push(<path key={`s${k}`} d={`M ${fx1(g.x - r)} ${fx1(g.y + r * 0.2)} Q ${fx1(g.x - r * 0.8)} ${fx1(g.y - r * 0.7)} ${fx1(g.x)} ${fx1(g.y - r * 0.75)} Q ${fx1(g.x + r)} ${fx1(g.y - r * 0.6)} ${fx1(g.x + r)} ${fx1(g.y + r * 0.2)} Z`} fill="#A39A82" stroke="#4A4634" strokeWidth={2} strokeLinejoin="round" />); }
      else if (h1(k + 2) > 0.16) { const hgt = (far ? 0.62 : 0.5) + 0.35 * h1(k + 4); out.push(<g key={`r${k}`}>{[0, 1, 2, 3, 4].map((b) => { const an = (((b / 4 - 0.5) * 24 + (h1(k + b) - 0.5) * 8 + 3 + Math.sin(t * 1.1 + k + b) * 2) * Math.PI) / 180; return <path key={b} d={bladeD(g.x + (b - 2) * 0.05 * m, g.y + 2, hgt * m * (0.7 + 0.4 * h1(k + b * 3)), 0.022 * m, an)} fill={look.blade[b % 2 ? 1 : 0]} stroke="#2C4420" strokeWidth={1.3} strokeLinejoin="round" />; })}</g>); }
    }
    return out; });
  return (
    <g>
      <defs><filter id={`${id}a`} x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation={2.4} /></filter><filter id={`${id}b`} x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation={6} /></filter></defs>
      <path d={ribbonD(cam, pts, half * 1.7)} fill="#2F5426" opacity={0.6} filter={`url(#${id}b)`} />
      <path d={ribbonD(cam, pts, half * 1.26)} fill="#5E4C2E" stroke="#3A3420" strokeWidth={2} strokeLinejoin="round" />
      {bank(true)}
      <path d={ribbonD(cam, pts, half)} fill="#5E9AA0" stroke="#2F5A5C" strokeWidth={3} strokeLinejoin="round" />
      <path d={ribbonD(cam, pts, half * 0.66)} fill="#9CCACA" filter={`url(#${id}a)`} />
      <path d={ribbonD(cam, pts, half * 0.26)} fill="#EAF2DC" opacity={0.8} filter={`url(#${id}a)`} />
      {pts.map((q, i) => { const g = place(cam, [q[0], groundH(q[0], q[1]) + 0.05, q[1]]), s = g.ppm, tw = Math.max(0, Math.sin(t * 2.6 + i * 2.1)) ** 2, dr = 0.25 * s * Math.sin(t * 0.9 + i);
        return g.depth < 0.5 ? null : <g key={i}><path d={`M ${fx1(g.x + dr - 0.34 * s)} ${fx1(g.y + (h1(i * 2.3) - 0.5) * half * 0.3 * s)} q ${fx1(0.17 * s)} ${fx1(-0.05 * s)} ${fx1(0.34 * s)} 0 t ${fx1(0.3 * s)} 0`} fill="none" stroke="#3F7C84" strokeWidth={1.8} strokeLinecap="round" opacity={0.7} />{i % 2 ? <ellipse cx={g.x + (h1(i * 3.1) - 0.5) * half * s * 0.8} cy={g.y} rx={Math.max(5, 0.16 * s)} ry={Math.max(1.6, 0.02 * s)} fill="#FFFFFF" opacity={0.2 + 0.8 * tw} /> : null}</g>; })}
      {bank(false)}
    </g>
  );
};
/** LOW FLOWERS in the meadow, in the world (metres): small pale and yellow heads in loose patches (no tulip, no sunflower) */
const Blossoms: React.FC<{cam: Cam3; n: number; x: [number, number]; z: [number, number]; seed?: number; t: number; skip?: (x: number, z: number) => boolean}> = ({cam, n, x, z, seed = 1, t, skip}) => {
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const cx = lerp(x[0], x[1], h1(seed * 3 + i * 1.7)), cz = lerp(z[0], z[1], h1(seed * 5 + i * 2.9)), col = h1(seed + i * 4.3) > 0.45 ? '#FBF4DC' : '#F0CC56';
    if (skip && skip(cx, cz)) continue;
    for (let j = 0; j < 6; j++) {
      const wx = cx + (h1(i * 11 + j * 3 + 1) - 0.5) * 1.3, wz = cz + (h1(i * 13 + j * 5 + 2) - 0.5) * 1.0, q = place(cam, [wx, groundH(wx, wz), wz]);
      if (q.depth < 1 || q.x < -20 || q.x > 1100) continue;
      const hgt = (0.1 + 0.09 * h1(i * 7 + j)) * q.ppm, r = Math.max(2.4, 0.032 * q.ppm), sx = Math.sin(t * 1.4 + i + j * 1.3) * 0.02 * q.ppm;
      out.push(<g key={`${i}-${j}`}><path d={`M ${fx1(q.x)} ${fx1(q.y)} Q ${fx1(q.x + sx * 0.4)} ${fx1(q.y - hgt * 0.5)} ${fx1(q.x + sx)} ${fx1(q.y - hgt)}`} fill="none" stroke="#5E8436" strokeWidth={Math.max(1.4, r * 0.3)} /><circle cx={q.x + sx} cy={q.y - hgt} r={r} fill={col} stroke={hexMix(INK, '#6E7A3A', 0.5)} strokeWidth={Math.max(1, r * 0.22)} /></g>);
    }
  }
  return <g>{out}</g>;
};
/** FROM BEHIND, low in the picture: the two stand in tall grass to the shoulder blades, and the garden OPENS in front of them:
    a near tree (its crown frames the upper left), the meadow with its flowers and a stream that holds the sky, trees in the
    middle distance and far, and the broad gold rays that come down through them from the upper right. That is what the two
    look at. No shadow lies behind them: only a pale contact shade at their base. On "lose" both lift their heads a
    little more into the light; on "life" Eve leans her head to Adam; on "death" a bird crosses the rays.
    Camera: a slow settle toward them (we come to stand with them); no push on a word. */
const Shot4: React.FC<{t: number}> = ({t}) => {
  const u = c01((t - CUT[4]) / (CUT[5] - CUT[4])), look = gardenLook('morning', {key: KEY_AHEAD});
  const cam0 = frameExact(0, [6.02, 1.53, 5.85], 3.9, 975, 0, 14.5, 40, 540) as Cam3, cam = mixCam(cam0, frameExact(0, [6.02, 1.53, 5.85], 3.68, 978, 0, 13.5, 40, 540) as Cam3, drift(u));
  const lift = sm(W.lose - 0.12, W.lose + 0.5, t), lean = sm(W.life - 0.05, W.life + 0.75, t), answer = sm(W.life + 0.55, W.life + 1.4, t);
  const pe = place(cam, E4), pa = place(cam, A4), ge = bladesY(pe, EVE_BODY.heightK), ga = bladesY(pa, ADAM_BODY.heightK);
  const topLine = (x: number) => lerp(ge, ga, c01((x - pe.x) / (pa.x - pe.x)));
  const people: SinP3[] = [
    {id: 'eve', pos: E4, height: EVE_H, dim: 0.5, draw: (p) => <Eve state="bare" back {...p} t={t} seed={12} tilt={11 * lean} headOffset={[9 * lean, -5 * lift + 3 * lean]} {...calm} />},
    {id: 'adam', pos: A4, height: ADAM_H, dim: 0.5, draw: (p) => <Stand who="adam" uid="a4" back p={p} t={t + 1.7} seed={3} tilt={-3 * answer} off={[-2 * answer, -5 * lift]} {...calm} />},
  ];
  // a breath of wind runs through the tall grass from the side of the rays, twice (the garden is alive from the first frame)
  const gust = (x: number, y: number) => { let g = 0; for (const t0 of [CUT[4] - 0.25, CUT[4] + 1.75]) { const xc = 1250 - (t - t0) * 760 + (y - 900) * 0.35, d = (x - xc) / 250; g -= 15 * Math.exp(-d * d); } return g; };
  const land = place(cam, RAY4), bu = c01((t - (W.death - 0.2)) / (CUT[5] + 0.25 - (W.death - 0.2))), hw = (BODY.headW / 400) * pe.ppm;
  const tree = (x: number, z: number, kind: 'round' | 'broad' | 'tall', seed: number, s: number, rot: number) => <GardenTree key={`${x}_${z}`} pos={[x, groundH(x, z) - 0.05, z]} kind={kind} seed={seed} s={s} rotY={rot} t={t} look={look} />;
  return (
    <SinStage t={t} cam={cam} look={look} seed="sA4" people={people}
      set={<>
        <Garden t={t} look={look} clear={[[5.3, -10.4, 2.5], [6, 5.5, 3]]} />
        {/* trees at three depths: one near (4 m in front of them, at the left), two in the middle distance; the garden's own ring is the far one */}
        {tree(4.0, 0.2, 'round', 42, 1.06, 1.2)}
        {tree(1.6, -11.5, 'tall', 44, 1.12, 2.2)}
        {tree(10.9, -9.5, 'broad', 41, 1.0, 0.4)}
      </>}
      ground={<>
        <Stream id="st4" cam={cam} pts={STREAM4} t={t} look={look} />
        <LightPool id="lp4" x={land.x} y={land.y} rx={3.0 * land.ppm} ry={0.85 * land.ppm} k={0.85} />
        <Blossoms cam={cam} n={44} x={[1.5, 11]} z={[-14, -1.2]} seed={4} t={t} />
        <Clumps cam={cam} look={look} t={t} seed={4} n={70} x={[2.4, 9.8]} z={[0.4, 4.6]} skip={(x) => x > 4.9 && x < 7.2} />
        <Beams id="r4" x={land.x + lerp(-60, 50, ease(u))} y={land.y + 16} ang={22} w={4.6 * land.ppm} n={6} k={1} t={t} blur={18} paint={0.85} tint="#F7BC3C" foot={0.93} />
        {bu > 0 && bu < 1 && <Bird x={lerp(210, 1000, bu)} y={330 - 70 * Math.sin(bu * Math.PI) + 14 * Math.sin(bu * 9)} s={84} f={t * 34} rot={-8 + 14 * bu} />}
        {/* at the first frame two birds go up out of the far meadow, in the gap between the two heads and well above both, into the rays */}
        {[0, 1].map((i) => { const b = c01((t - (CUT[4] + 0.02 + i * 0.24)) / 1.9), e = 1 - Math.pow(1 - b, 1.7); return b > 0 && b < 1 ? <Bird key={`up${i}`} x={lerp(585 - i * 70, 930 + i * 60, e)} y={lerp(640 + i * 14, 170 + i * 70, e) - 50 * Math.sin(Math.PI * e)} s={62 - i * 8} f={t * 30 + i * 2} rot={-34 + 20 * e} /> : null; })}
      </>}
      over={<>
        <TallGrass id="g4" top={topLine} rise={0.2 * pe.ppm} blade={0.36 * pe.ppm} count={0.36 * place(cam0, E4).ppm} look={look} t={t} seed={4} glow={0.9} bow={gust} fringe={120} />
        {/* the shadow (Chekhov's prop) is not there yet: a pale contact shade at the base of each, nothing more */}
        <BaseShade id="s4e" x={pe.x - 14} y={ge + 0.13 * pe.ppm} w={hw * EVE_BODY.heightK * 1.3} />
        <BaseShade id="s4a" x={pa.x - 14} y={ga + 0.13 * pa.ppm} w={hw * ADAM_BODY.heightK * 1.3} />
        <Rays id="r4o" x={760} y={1980} ang={22} w={1300} n={5} k={0.3} t={t} look={look} clip={[-60, Math.min(ge, ga) + 60, 1140, 1980]} blur={44} />
      </>} />
  );
};

/* ============================================================================================================ shot 5: God walking */
const EYE5: V3 = [6.3, 1.56, 6.0];
const from5 = (deg: number, dist: number, y = 0): V3 => [EYE5[0] + dist * Math.sin((deg * Math.PI) / 180), y, EYE5[2] - dist * Math.cos((deg * Math.PI) / 180)];
/** WHAT THE TWO SEE (Adam's eyes): the broad gold rays MOVE between the trunks, toward us. "God walking in the garden" is light
    that moves: never a figure, never a footprint, no ring. From the FIRST frame the rays stand among the trees and walk across the
    picture; they pass behind a near trunk (its lit edge changes side) and in front of a far one; the grass bows, the twigs swing
    and small seeds lift where they pass; on "garden" the light has reached us and the whole picture warms.
    Camera: his eyes follow the light (a slow pan to the right and a little up). */
const Shot5: React.FC<{t: number}> = ({t}) => {
  const u = c01((t - CUT[5]) / (CUT[6] - CUT[5])), look = gardenLook('morning', {key: KEY_AHEAD}), k = drift(u);
  const cam: Cam3 = {pos: EYE5, target: lerp3(from5(-6.5, 10, 1.3), from5(-3, 10, 1.75), k), fov: 42};
  // THE LIGHT WALKS: it is already under way at the cut and crosses the garden from the left to the right and a little toward us, at
  // the pace of an unhurried walk (about 1.4 m a second), with a step's soft surge in it; it never slides like a machine
  const kr = c01(0.8 * u + 0.2 * ease(u) + 0.012 * Math.sin((t - CUT[5]) * 11)), ray = from5(lerp(-14.5, 1.8, kr), lerp(8.6, 6.2, kr)), q = place(cam, ray);
  const T1 = from5(-9.2, 7.2), T2 = from5(2.6, 9), T3 = from5(-19.5, 5), q1 = place(cam, T1), q2 = place(cam, T2), q3 = place(cam, T3);
  const near = sm(W.garden - 0.1, CUT[6] + 0.15, t), ANG = 17, tan5 = Math.tan((ANG * Math.PI) / 180), beamX = (y: number) => q.x + (q.y - y) * tan5, bw = 1.15 * q.ppm;
  // the lit edge of each trunk is the one that faces the light, and it changes sides as the light goes by
  const rimOf = (T: {x: number; y: number}) => Math.max(-1, Math.min(1, (beamX(900) - T.x) / 130));
  const bowAt = (x: number, z: number) => { const dx = x - ray[0], dz = z - ray[2], d2 = dx * dx + dz * dz; return (dx >= -0.1 ? 1 : -1) * 44 * Math.exp(-d2 / 1.9); };
  const front = (x: number) => { const dx = x - (q.x - 60); return (dx >= 0 ? 1 : -1) * 34 * Math.exp(-(dx * dx) / (2 * 240 * 240)); };
  // twigs of a near tree hang into the top of the picture: each one is stirred as the light passes it, and swings out after it
  const twigs = [[70, 250], [330, 190], [560, 230], [820, 180], [1010, 270]].map(([x, L], i) => { const d = (beamX(200) - 330 - x) / 210, stir = Math.exp(-d * d), sw = 3 * Math.sin(t * 1.1 + i * 2) + stir * (13 + 7 * Math.sin(t * 9 + i));
    return <g key={i} transform={`rotate(${fx1(-sw)} ${x} -60)`}><path d={`M ${x} -60 Q ${x + 8} ${L * 0.4} ${x - 6} ${L}`} fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" /><path d={`M ${x} -60 Q ${x + 8} ${L * 0.4} ${x - 6} ${L}`} fill="none" stroke="#6A5238" strokeWidth={4.5} strokeLinecap="round" />
      {[0.22, 0.38, 0.54, 0.7, 0.86, 1].map((w, j) => { const sd = j === 5 ? 0 : j % 2 ? 1 : -1; return <OvalLeaf key={j} x={x + 8 * 2 * w * (1 - w) - 6 * w * w} y={-60 * (1 - w) * (1 - w) + 2 * w * (1 - w) * L * 0.4 + w * w * L} L={78 - 5 * j} rot={180 - sd * 58 + Math.sin(t * 1.5 + i + j) * 3 + stir * 10 * Math.sin(t * 13 + j * 2)} fill={hexMix(look.cover[(i + j) % 3], '#F0C850', 0.55 * stir)} vein={look.cover[2]} ink={3.5} />; })}</g>; });
  // seeds and small leaves that lift out of the grass in the light and are carried along with it
  const motes = Array.from({length: 34}, (_, i) => { const life = (((t * (0.22 + 0.16 * h1(i * 3.1)) + h1(i * 5.7)) % 1) + 1) % 1, y = lerp(q.y - 10, 330, life), x = beamX(y) + (h1(i * 7.3) - 0.5) * bw * 1.7 + 16 * Math.sin(t * 2 + i), o = Math.sin(Math.PI * life);
    return i % 4 === 0 ? <OvalLeaf key={i} x={x} y={y} L={26 + 10 * h1(i)} rot={t * 90 * (h1(i + 2) - 0.5) * 2 + i * 50} fill={hexMix(look.cover[2], '#E8C850', 0.45)} ink={2.6} /> : <circle key={i} cx={x} cy={y} r={3 + 3.5 * h1(i * 1.9)} fill="#FFF6CE" opacity={0.95 * o} />; });
  return (
    <SinStage t={t} cam={cam} look={look} seed="sA5" people={[]} clear={[[5.6, 1.5, 5], [4.5, -3, 3.2]]}
      ground={<>
        {/* the garden where the light is NOT is in soft morning shade, so the light that goes through it is seen from the first frame */}
        <defs><filter id="d5f" x="-60%" y="-20%" width="220%" height="140%"><feGaussianBlur stdDeviation={70} /></filter>
          <mask id="d5m" maskUnits="userSpaceOnUse" x={-100} y={-100} width={1280} height={2120}><rect x={-100} y={-100} width={1280} height={2120} fill="#fff" /><path d={`M ${fx1(beamX(-200) - bw * 0.8)} -200 L ${fx1(beamX(-200) + bw * 0.8)} -200 L ${fx1(beamX(1500) + bw * 0.62)} 1500 L ${fx1(beamX(1500) - bw * 0.62)} 1500 Z`} fill="#000" filter="url(#d5f)" /></mask></defs>
        <rect x={-100} y={-100} width={1280} height={2120} fill="#6C8E7C" opacity={0.62 * (1 - 0.8 * near)} mask="url(#d5m)" style={{mixBlendMode: 'multiply'}} />
        <LightPool id="lp5" x={q.x} y={q.y} rx={1.5 * q.ppm} ry={0.24 * q.ppm} k={0.95} />
        <Clumps cam={cam} look={look} t={t} seed={9} n={200} x={[0.5, 9.5]} z={[-6, 2.6]} bow={bowAt} h={0.9} />
        <Trunk2D id="tk2" x={q2.x} y={q2.y} s={q2.ppm} look={look} rim={rimOf(q2)} seed={5} w={0.17} t={t} />
        <Beams id="r5" x={q.x} y={q.y + 0.08 * q.ppm} ang={ANG} w={bw * 1.5} n={4} k={1} t={t} blur={13} paint={0.86} tint="#FFC93E" foot={0.95} />
        {motes}
        <Trunk2D id="tk1" x={q1.x} y={q1.y} s={q1.ppm} look={look} rim={rimOf(q1)} seed={2} t={t} />
        <Trunk2D id="tk3" x={q3.x} y={q3.y} s={q3.ppm} look={look} rim={rimOf(q3)} seed={8} w={0.22} t={t} />
        {twigs}
      </>}
      over={<>
        <TallGrass id="g5" top={1540} rise={150} blade={170} look={look} t={t} seed={7} bow={(x) => front(x)} glow={0.45 + 0.55 * near} />
        {/* the light goes over the near grass too, and by "garden" the whole picture is DEEP GOLD (soft light keeps the darks dark, so nothing turns to fog) */}
        <Beams id="r5n" x={beamX(2060)} y={2060} ang={ANG} w={lerp(bw * 1.3, 1150, near)} n={3} k={0.2 + 0.1 * near} t={t} blur={50} len={2800} paint={0.3} tint="#F0A92C" />
        <rect x={-40} y={-40} width={1160} height={2000} fill="#F5AA2E" opacity={0.8 * near} style={{mixBlendMode: 'soft-light'}} />
        <rect x={-40} y={-40} width={1160} height={2000} fill="#E8A020" opacity={0.1 * near} />
      </>} />
  );
};

/* ============================================================================================================ shots 6 and 7: in the open */
/** NOTHING TO HIDE FROM (fresh eyes F24, 2026-12-27: "sunk behind a wall of grass, they look exactly like people hiding"). The
    cover cannot go lower than the upper chest, so everything else says OPEN, and the opposite of the hiding shots (53 s: a dark
    bush over them, hunched, eyes down): a low camera, so the two stand up against a wide clear sky; far distance on both
    sides; faces lifted; an arm of each in the open air with the palm open to the light; and the grass is a sunny flower
    meadow that falls away beside them, light to the bottom of the picture, never a wall. */
const RAY_ANG = 24, rayTan = Math.tan((RAY_ANG * Math.PI) / 180);
/** the clear morning sky of the two open shots */
const openLook = (): GardenLook => { const l = gardenLook('morning'); return {...l, sky: ['#BBDCE0', '#DEEACF', '#FBF1CB'], blade: ['#5E8434', '#83A440', '#BFC862']} as GardenLook; };
/** the trees that would stand close behind them are left out: only far ones, small, along the hills */
const OPEN_CLEAR: [number, number, number][] = [[6, -8, 17], [7, -22, 9]];
/** the two far trees that stay in the view stand IN grass: a tuft at the foot of each (their trunks ended in a bare flat edge) */
const TreeFeet: React.FC<{cam: Cam3; look: GardenLook; t: number}> = ({cam, look, t}) => <g>{([[0.79, -33.84], [10.28, -39.58]] as P2[]).map(([x, z], i) => { const q = place(cam, [x, groundH(x, z), z]), far = hexMix(look.blade[2], look.sky[2], 0.35);
  return <g key={i}>{Array.from({length: 15}, (_, b) => { const u = b / 14 - 0.5, k = i * 31 + b * 3, a = ((u * 50 + (h1(k) - 0.5) * 18 + 2 * Math.sin(t * 1.1 + b)) * Math.PI) / 180; return <path key={b} d={bladeD(q.x + u * 1.5 * q.ppm, q.y + 0.1 * q.ppm, (0.42 + 0.5 * h1(k + 1)) * q.ppm, 0.05 * q.ppm, a, true)} fill={hexMix(far, look.blade[1], 0.3 * h1(k + 2))} />; })}</g>; })}</g>;
/** the cover of the two open shots: on each body exactly the cover line (`collarY`), and beside the bodies it falls away at once,
    so a lifted arm and its elbow stand in clear air and the far meadow shows on both sides */
const openCover = (ps: {p: PP & {ppm: number}; hk: number}[]) => {
  const q = [...ps].sort((a, b) => a.p.x - b.p.x).map((s) => ({x: s.p.x, u: s.p.scale * s.hk, y: collarY(s.p, s.hk), ppm: s.p.ppm})), l = q[0], r = q[q.length - 1];
  const line = (x: number) => (l === r ? l.y : lerp(l.y, r.y, ease((x - l.x - 60) / (r.x - l.x - 120)))), far = (x: number) => Math.min(...q.map((s) => Math.abs(x - s.x) / s.u));
  return {top: (x: number) => line(x) - l.u * (3 + 2 * Math.sin(x * 0.021 + 1) + Math.sin(x * 0.05)) + l.u * (64 * sm(140, 226, far(x)) + sm(215, 320, far(x)) * (44 + 26 * Math.sin(x * 0.024 + 1) + 15 * Math.sin(x * 0.055 + 2)) - 78 * sm(955, 1075, x)),
    rise: (x: number) => lerp(12 * l.u, 0.17 * l.ppm, sm(150, 260, far(x)))};
};
/** THE MEADOW BETWEEN THEM AND THE LENS, so the green in front of them is ground that comes toward us and not a wall: loose tufts and
    flowers that grow larger from the far edge down to the lens, then a near row of tall sunlit grass with flowers standing in it. Every
    place is laid ONCE (seeds only) and slides with the camera (`shift`). The caption band keeps only a few small ones. */
const Flower: React.FC<{x: number; y: number; r: number; stem: number; t: number; i: number; c: number}> = ({x, y, r, stem, t, i, c}) => {
  const sx = r * 0.4 * Math.sin(t * 1.1 + i * 1.9), hx = x + sx, pet = c > 0.72 ? '#F4D050' : c > 0.56 ? '#EBCBD8' : '#FBF4DE', ink = hexMix(INK, '#4E6A2C', 0.45);
  return <g><path d={`M ${fx1(x)} ${fx1(y + stem)} Q ${fx1(x + 2)} ${fx1(y + stem * 0.5)} ${fx1(hx)} ${fx1(y)}`} fill="none" stroke="#4C6E2A" strokeWidth={Math.max(2, r * 0.22)} strokeLinecap="round" />
    {[0, 1, 2, 3, 4].map((b) => <ellipse key={b} cx={hx} cy={y - r * 0.56} rx={r * 0.38} ry={r * 0.56} transform={`rotate(${b * 72 + i * 23} ${fx1(hx)} ${fx1(y)})`} fill={pet} stroke={ink} strokeWidth={Math.max(1.2, r * 0.1)} />)}
    <circle cx={hx} cy={y} r={r * 0.3} fill={c > 0.72 ? '#B9762A' : '#E6B53A'} stroke={ink} strokeWidth={Math.max(1, r * 0.08)} /></g>;
};
const NearMeadow: React.FC<{id: string; top: (x: number) => number; seed: number; t: number; look: GardenLook; tones: [string, string, string]; shift?: number}> = ({id, top, seed, t, look, tones, shift = 0}) => {
  const N0 = 1500, tufts = Array.from({length: 74}, (_, i) => { const v = (i + 0.5) / 74, x = -70 + 1220 * ((h1(seed + i * 1.7) + i * 0.618) % 1); return {i, v, x: x + shift * (0.6 + 0.8 * v)}; });
  const nearTop = (x: number) => N0 + 34 * Math.sin(x * 0.0062 + seed) + 14 * Math.sin(x * 0.019 + 1), ink = hexMix(INK, tones[0], 0.62);
  return (
    <g>
      {tufts.map(({i, v, x}) => { const y = lerp(top(x) + 92, N0 + 60, Math.pow(v, 0.85)), cap = y > 1180 && y < 1400; if (cap && h1(seed + i * 3.3) > 0.4) return null;
        const m = lerp(0.55, 1.25, v) * (0.8 + 0.4 * h1(seed + i * 2.3)), fl = h1(seed + i * 4.9);
        return <g key={i} opacity={cap ? 0.7 : 1}>{[0, 1, 2, 3, 4, 5].map((b) => { const k = seed * 9 + i * 13 + b * 5, a = (((b / 5 - 0.5) * 62 + (h1(k) - 0.5) * 16 + 3 + Math.sin(t * 1.2 + i + b) * 2.6) * Math.PI) / 180;
          return <path key={b} d={bladeD(x + (b - 2.5) * 6 * m, y, 74 * m * (0.6 + 0.55 * h1(k + 1)), 5.4 * m, a, true)} fill={tones[h1(k + 2) > 0.5 ? 2 : 1]} stroke={ink} strokeWidth={1.7} strokeLinejoin="round" />; })}
          {fl > 0.42 && <Flower x={x + 16 * m * (h1(i) - 0.5)} y={y - 84 * m * (0.8 + 0.4 * fl)} r={12.5 * m} stem={76 * m} t={t} i={i} c={h1(seed + i * 7.7)} />}
          {fl > 0.74 && <Flower x={x + 24 * m} y={y - 56 * m} r={11 * m} stem={50 * m} t={t} i={i + 200} c={h1(seed + i * 9.1)} />}</g>; })}
      <TallGrass id={id} top={nearTop} rise={150} blade={215} count={215} look={look} t={t} seed={seed + 3} glow={0.5} fringe={190} deep={0.16} tones={tones} shift={shift * 1.6} />
      {Array.from({length: 26}, (_, i) => { const x = -60 + 1200 * ((h1(seed + i * 2.9) + i * 0.618) % 1) + shift * 1.6, d = h1(seed + i * 5.3); return {i, x, d}; }).sort((a, b) => a.d - b.d).map(({i, x, d}) => <Flower key={i} x={x} y={nearTop(x) - 95 + 400 * d * d} r={21 + 13 * d} stem={150} t={t} i={i} c={h1(seed + i * 6.7)} />)}
    </g>
  );
};
/** an arm on its way from "just lifted" (k 0: the elbow low, the hand curled beside the shoulder) to open (k 1); the fingers open last */
const armBetween = (side: 1 | -1, a: [number, number, number], b: [number, number, number], k: number, t: number): ArmP => { const f = c01(k * 1.35 - 0.35), w = 1.3 * Math.sin(t * 1.25 + side);
  return {side, up: lerp(a[0], b[0], k) + w * 0.6, fore: lerp(a[1], b[1], k) + w, hand: lerp(a[2], b[2], f) + w * 1.7, curl: 0.9 * (1 - f) + 0.1 + 0.06 * Math.sin(t * 1.7)}; };
const EVE_LOW: [number, number, number] = [-50, 86, 82], EVE_FEEL: [number, number, number] = [-17, 60, 28], EVE_HALF: [number, number, number] = [-32, 86, 68], EVE_OPEN: [number, number, number] = [-6, 78, 42];
const ADAM_LOW: [number, number, number] = [-52, 86, 80], ADAM_OPEN: [number, number, number] = [-14, 78, 42];
const E6: V3 = [6.0, 0, 6.0];
/** EVE ALONE, LIT AND AT REST (the face of frame 0, with nothing to fear): she stands in the open under a wide sky, her face
    lifted into the glow, and on "very good" her hand comes up into the ray to feel its warmth. Her eyes narrow for one breath.
    Camera: low, a slow drift round her (the hills slide behind her); no push. */
const FL6: [number, number, number][] = [[70, 150, 0], [150, 96, 1], [930, 120, 1], [1010, 150, 0]];
const Shot6: React.FC<{t: number}> = ({t}) => {
  const u = c01((t - CUT[6]) / (CUT[7] - CUT[6])), look = openLook(), k = drift(u);
  const camAt = (kk: number) => frameExact(0, [E6[0], EVE_EYE, E6[2]], lerp(4.2, 4.08, kk), 770, lerp(-3, -1.4, kk), 0, 30, 452) as Cam3, cam = camAt(k), cam0 = camAt(0);
  const shut = sm(W.very - 0.14, W.very + 0.1, t) * (1 - sm(W.good + 0.12, W.good + 0.42, t)), warm = sm(W.very - 0.2, W.good + 0.3, t);
  const gold: [string, string, string] = [hexMix(look.blade[0], '#C9A63A', 0.42), hexMix(look.blade[1], '#E2BE48', 0.46), hexMix(look.blade[2], '#F6DC6E', 0.5)];
  const pe = place(cam, E6), cv = openCover([{p: pe, hk: EVE_BODY.heightK}]), line = collarY(pe, EVE_BODY.heightK), sh = (pe.x - place(cam0, E6).x);
  const lift = sm(CUT[6] - 0.5, W.good - 0.02, t);
  const people: SinP3[] = [
    {id: 'eve', pos: E6, height: EVE_H, dim: 0.28 - 0.26 * warm, draw: (p) => <Stand who="eve" uid="e6" p={p} t={t} seed={12} arm={armBetween(1, EVE_LOW, EVE_FEEL, lift, t)} turn={0.2} pitch={-0.28 - 0.08 * shut} tilt={2 + 1.5 * shut} eyesClosed={0.3 * shut /* softly narrowed, never shut: the rig has no closed lid, a HELD close leaves two white slits */} rim={0.5 + 0.5 * warm} aim={[0.55, -0.85]} {...calm} />},
  ];
  return (
    <SinStage t={t} cam={cam} look={look} seed="sA6" close people={people} clear={OPEN_CLEAR}
      ground={<>
        {/* she stands IN the light that shot 5 ended on: the garden behind her is still gold (under the people, so her skin
            keeps its colour). Shot 7 is the clear morning, so the cut to the two of them is a change of colour too */}
        <TreeFeet cam={cam} look={look} t={t} />
        <rect x={-40} y={-40} width={1160} height={2000} fill="#F5AA2E" opacity={0.6} style={{mixBlendMode: 'soft-light'}} />
        <rect x={-40} y={-40} width={1160} height={2000} fill="#F2B43C" opacity={0.1} />
        <Blossoms cam={cam} n={120} x={[-3, 15]} z={[-24, 3]} seed={6} t={t} />
        <Beams id="r6" x={pe.x + 250} y={line + 90} ang={RAY_ANG} w={860} n={6} k={0.8 + 0.2 * warm} t={t} blur={22} tint="#FBC748" />
      </>}
      over={<>
        <NearFlowers at={FL6} top={cv.top} t={t} />
        <TallGrass id="g6" top={cv.top} rise={cv.rise} blade={0.36 * pe.ppm} count={0.36 * place(cam0, E6).ppm} look={look} t={t} seed={6} glow={1} fringe={150} tones={gold} deep={0.1} />
        <Strays at={[{x: pe.x, u: pe.scale * EVE_BODY.heightK}]} top={cv.top} look={look} t={t} seed={6} tones={gold} />
        <NearMeadow id="g6n" top={cv.top} seed={6} t={t} look={look} tones={gold} shift={sh} />
        <Rays id="r6o" x={pe.x + 220} y={1980} ang={RAY_ANG} w={1000} n={4} k={0.5 + 0.16 * warm} t={t} look={look} clip={[-60, line + 60, 1140, 1980]} blur={40} />
      </>} />
  );
};
const A7: V3 = [5.55, 0, 6.28], E7: V3 = [6.47, 0, 5.7];
/** THE TWO OF THEM IN THE OPEN, under the whole sky. "No shame": Adam's arm opens into the light. "No hiding": Eve's opens on the other
    side; both faces are lifted to the rays, nothing is held in front of them. "No shadow between them": they turn to each other,
    and the rays come down INTO the gap between their heads.
    Camera: low (about chest high), wide, a slow arc to the side that opens the gap between them; no push, no tilt. */
const Shot7: React.FC<{t: number}> = ({t}) => {
  const u = c01((t - CUT[7]) / (CUT[8] - CUT[7])), look = openLook(), k = drift(u);
  const camAt = (kk: number) => frameExact(0, [6.0, 1.52, 6.0], 6.15, 730, lerp(-3, 3.5, kk), 0, 30, 506) as Cam3, cam = camAt(k), cam0 = camAt(0);
  // the arms: his is already opening at the cut and is open on "shame"; hers opens on "hiding". Then the eyes lead and the heads follow
  const aArm = lerp(0.22, 1, 1 - Math.pow(1 - c01((t - CUT[7]) / (W.shame + 0.42 - CUT[7])), 2.2)), eArm = sm(W.hiding - 0.3, W.hiding + 0.34, t);
  const gap = sm(W.shadow - 0.15, W.shadow + 0.7, t), aEye = sm(W.shadow - 0.1, W.shadow + 0.16, t), aHead = sm(W.shadow, W.shadow + 0.5, t), eEye = sm(W.between - 0.16, W.between + 0.08, t), eHead = sm(W.between - 0.06, W.between + 0.44, t);
  const pe = place(cam, E7), pa = place(cam, A7), cv = openCover([{p: pa, hk: ADAM_BODY.heightK}, {p: pe, hk: EVE_BODY.heightK}]), gx = (pa.x + 118 * pa.scale + pe.x - 135 * pe.scale) / 2, landY = Math.max(cv.top(pa.x), cv.top(pe.x)) + 60;
  const people: SinP3[] = [
    {id: 'eve', pos: E7, height: EVE_H, dim: 0.2 - 0.18 * gap, draw: (p) => <Stand who="eve" uid="e7" p={p} arm={armBetween(1, EVE_HALF, EVE_OPEN, eArm, t)} dip={dipLift(t, W.between + 0.2, p.scale * FIT * EVE_BODY.heightK)} t={t} seed={12} turn={lerp(0.2, -0.5, eHead)} pitch={lerp(-0.3, -0.06, eHead)} tilt={lerp(2, -4, eHead)} rim={0.7} aim={[lerp(0.55, -0.9, eEye), lerp(-0.85, -0.05, eEye)]}
      acting={[[0, 'peaceful', 0.9], [W.between + 0.2, 'smile', 0.55]]} />},
    {id: 'adam', pos: A7, height: ADAM_H, dim: 0.2 - 0.18 * gap, draw: (p) => <Stand who="adam" uid="a7" p={p} arm={armBetween(-1, ADAM_LOW, ADAM_OPEN, aArm, t + 0.8)} dip={dipLift(t + 1.7, W.shadow + 1.7 + 0.3, p.scale * FIT * ADAM_BODY.heightK)} t={t + 1.7} seed={3} turn={lerp(0.16, 0.225, aHead)} pitch={lerp(-0.32, -0.03, aHead)} tilt={lerp(-1, 4.5, aHead)} off={[0, 2 * aHead]} aim={[lerp(0.5, 1, aEye), lerp(-0.85, 0.04, aEye)]}
      acting={[[0, 'smile', 0.6], [W.shadow + 1.7 + 0.3, 'smile', 0.85]]} />},
  ];
  return (
    <SinStage t={t} cam={cam} look={look} seed="sA7" close people={people} clear={OPEN_CLEAR}
      ground={<>
        <TreeFeet cam={cam} look={look} t={t} />
        <Blossoms cam={cam} n={150} x={[-3, 15]} z={[-24, 3]} seed={7} t={t} />
        <Beams id="r7" x={lerp(pe.x - 60, gx - rayTan * 330, gap)} y={landY} ang={RAY_ANG} w={lerp(900, 560, gap)} n={6} k={0.85} t={t} blur={22} tint="#FBC748" />
        <Beams id="r7g" x={gx - rayTan * 330} y={landY} ang={RAY_ANG} w={210} n={2} k={0.9 * gap} t={t} blur={16} paint={0.55} />
      </>}
      over={<>
        <NearFlowers at={[[948, 120, 0], [1012, 150, 1], [1056, 90, 0]]} top={cv.top} t={t} />
        <TallGrass id="g7" top={cv.top} rise={cv.rise} blade={0.36 * pe.ppm} count={0.36 * place(cam0, E7).ppm} look={look} t={t} seed={8} glow={0.8 + 0.2 * gap} fringe={130} deep={0.08} />
        <Strays at={[{x: pa.x, u: pa.scale * ADAM_BODY.heightK}, {x: pe.x, u: pe.scale * EVE_BODY.heightK}]} top={cv.top} look={look} t={t} seed={8} />
        <NearMeadow id="g7n" top={cv.top} seed={8} t={t} look={look} tones={look.blade} shift={pe.x - place(cam0, E7).x} />
        <Rays id="r7o" x={lerp(pe.x, gx - rayTan * 330 + 60, gap)} y={1980} ang={RAY_ANG} w={lerp(1000, 640, gap)} n={4} k={0.3 + 0.2 * gap} t={t} look={look} clip={[-60, Math.min(cv.top(pa.x), cv.top(pe.x)) + 60, 1140, 1980]} blur={40} />
      </>} />
  );
};

/* ============================================================================================================ shot 8: the tree apart */
/** the low branch of the one tree as flat art (the same piece as in frame 0) */
const branchOf = (cam: Cam3, look: GardenLook, t: number, o: {sway?: number; swing?: number; root?: boolean; id?: string; extra?: React.ReactNode} = {}): SinP3 => ({id: 'branch', pos: [BRANCH_TIP[0], BRANCH_TIP[1], BRANCH_TIP[2] - 0.06], raw: true,
  draw: () => <g><FruitBranch pose={branchPose(cam, o.sway ?? 0, o.swing ?? 0)} look={look} t={t} id={o.id ?? 'fbA'} root={o.root ? [place(cam, [-0.06, 1.66, 0]).x, place(cam, [-0.06, 1.66, 0]).y] : undefined} rootColor={hexMix(look.bark, '#8A6A40', 0.4)} />{o.extra}</g>});
/** THE SAME LOW BOUGH IN A WIDE VIEW (fresh eyes F38: "the branch the story turns on is missing"). At its true size the fruit is 7 to 12 px in
    a wide view and nobody sees it, so the spray is drawn `K` times larger about the place where it leaves the trunk: the same leaves, the
    one dark fruit under them, at a standing person's chest to face height, on the same side (the picture's right) as in the close shots. */
const lowBough = (cam: Cam3, look: GardenLook, t: number, K: number, id: string): SinP3 => ({id: 'branch', pos: [BRANCH_TIP[0], BRANCH_TIP[1], BRANCH_TIP[2] - 0.06], raw: true, draw: () => {
  const b = branchPose(cam, 0.7 * Math.sin(t * 0.9), 2.5 * Math.sin(t * 1.3)), o = b.pts[0], z = (q: P2): P2 => [o[0] + (q[0] - o[0]) * K, o[1] + (q[1] - o[1]) * K], root = place(cam, [0.03, 1.3, 0.26]), s = b.s * K;
  const pose: BranchPose = {pts: b.pts.map(z), tip: z(b.tip), stem: z(b.stem), fruit: z(b.fruit), r: b.r * K, s, swing: b.swing}, ink = Math.max(3.5, s * 0.0055), bark = hexMix(look.bark, '#2E2620', 0.55);
  // the thick lower part of the bough: it grows out of the trunk (its foot has no line across it) and runs into the spray
  const m = pose.pts[1], c: P2 = [2 * m[0] - (o[0] + pose.tip[0]) / 2, 2 * m[1] - (o[1] + pose.tip[1]) / 2], dl = Math.hypot(c[0] - o[0], c[1] - o[1]) || 1, e: P2 = [o[0] + ((c[0] - o[0]) / dl) * 0.05 * s, o[1] + ((c[1] - o[1]) / dl) * 0.05 * s];
  const q: P2 = [o[0] - ((c[0] - o[0]) / dl) * 0.09 * s, o[1] - ((c[1] - o[1]) / dl) * 0.09 * s], up: string[] = [], dn: string[] = [];
  for (let i = 0; i <= 10; i++) { const u = i / 10, v = 1 - u, x = v * v * root.x + 2 * u * v * q[0] + u * u * e[0], y = v * v * root.y + 2 * u * v * q[1] + u * u * e[1], dx = 2 * v * (q[0] - root.x) + 2 * u * (e[0] - q[0]), dy = 2 * v * (q[1] - root.y) + 2 * u * (e[1] - q[1]), d = Math.hypot(dx, dy) || 1, w = lerp(0.056, 0.0295, 1 - Math.pow(1 - u, 1.6)) * s; up.push(`${fx1(x - (dy / d) * w)} ${fx1(y + (dx / d) * w)}`); dn.unshift(`${fx1(x + (dy / d) * w)} ${fx1(y - (dx / d) * w)}`); }
  return <g><FruitBranch pose={pose} look={look} t={t} id={id} lit={0} fruit={false} />
    <defs>{([['a', bark, 0.08, 0.4], ['b', INK, 0.2, 0.5]] as const).map(([n, col, a, z1]) => <linearGradient key={n} id={`${id}r${n}`} gradientUnits="userSpaceOnUse" x1={root.x} y1={root.y} x2={o[0]} y2={o[1]}><stop offset={a} stopColor={col} stopOpacity={0} /><stop offset={z1} stopColor={col} stopOpacity={1} /></linearGradient>)}</defs>
    <path d={`M ${up.join(' L ')} L ${dn.join(' L ')} Z`} fill={`url(#${id}ra)`} /><path d={`M ${up.join(' L ')} M ${dn.join(' L ')}`} fill="none" stroke={`url(#${id}rb)`} strokeWidth={ink} />
    <Fruit id={`${id}f`} x={pose.fruit[0]} y={pose.fruit[1]} r={pose.r} rot={pose.swing} lit={0.9} litFrom={-38} stem={false} /></g>; }});
/** ONE TREE, APART FROM ALL THE OTHERS, its crown and its fruit darker than theirs. The rays stand far off behind it to the
    right: this tree is not in them. Camera: a drift past the tall grass that comes to rest on the tree with the word "warning". */
const Shot8: React.FC<{t: number}> = ({t}) => {
  const look = gardenLook('morning'), k = 1 - Math.pow(1 - c01((t - CUT[8]) / (W.warning + 0.3 - CUT[8])), 2.4), settle = 0.2 * sm(W.warning + 0.3, CUT[9] + 0.4, t);
  const cam = frameExact(0, [0.15, 2.75, 0], 9.4, 700, lerp(9.5, 6, k) - settle, 3.5, 38, lerp(556, 540, k)) as Cam3, pr = place(cam, [3.2, 0, -9]);
  return (
    <SinStage t={t} cam={cam} look={look} seed="sA8" fruit={false} people={[lowBough(cam, look, t, 1.75, 'fb8')]}
      ground={<><LightPool id="lp8" x={pr.x} y={pr.y} rx={3 * pr.ppm} ry={0.5 * pr.ppm} k={0.7} /><Beams id="r8" x={pr.x + 26 * Math.sin((t - CUT[8]) * 1.3)} y={pr.y} ang={12} w={3.4 * pr.ppm} n={5} k={0.9} t={t} blur={12} tint="#FBC748" /><CrownFruit id="cf8" cam={cam} look={look} t={t} /></>}
      over={<TallGrass id="g8" top={(x) => 1610 + 60 * Math.sin(x * 0.004 + 1)} rise={170} blade={190} look={look} t={t} seed={3} shift={lerp(-112, 0, k) - 8 * settle} glow={0.9} tones={['#57823A', '#7EA244', '#B4C45E']} />} />
  );
};

/* ============================================================================================================ shot 9: the warning */
const ADAM_AT_TREE: V3 = [EVE_AT_TREE[0] + 0.03, 0, EVE_AT_TREE[2]];
/** LOW UNDER THAT TREE: Adam stands before it, upright, his arms at his sides (his hands are nowhere near the tree). The one fruit
    hangs from its branch untouched, with clear air all round it. His face is lifted to the rays that come down from above: he is being
    SPOKEN TO, and he listens. On "tree" only his eyes go to the fruit, and come straight back up to the light; on "you" his face
    turns grave; on "surely" he nods once, his eyes still on the light.
    GENESIS 2:17, small, while the quoted words are heard. Camera: locked, low. Only the man, the leaves and the light move. */
const Shot9: React.FC<{t: number}> = ({t}) => {
  const look = gardenLook('morning'), cam = frameExact(0, [ADAM_AT_TREE[0] - 0.02, ADAM_EYE, ADAM_AT_TREE[2]], 2.62, 818, -6, -5, 30, 640) as Cam3;
  const hk = ADAM_BODY.heightK, pa = place(cam, ADAM_AT_TREE), line = collarY(pa, hk), un = pa.scale * hk;
  const nod = sm(W.surely - 0.04, W.surely + 0.22, t) * (1 - sm(W.surely + 0.26, W.surely + 0.66, t)), look1 = sm(W.tree - 0.12, W.tree + 0.06, t) * (1 - sm(W.tree + 0.5, W.tree + 0.72, t));
  const people: SinP3[] = [
    branchOf(cam, look, t, {swing: 2 * Math.sin(t * 1.2), root: true, id: 'fb9'}),
    {id: 'adam', pos: ADAM_AT_TREE, height: ADAM_H, dim: 0.12, draw: (p) => <Stand who="adam" uid="a9" p={p} dip={dipLift(t + 1.7, W.you + 1.7 - 0.3, p.scale * FIT * hk)} t={t + 1.7} seed={3} turn={0.22 - 0.05 * look1} pitch={-0.42 + 0.3 * nod + 0.05 * look1} tilt={3 - 1.5 * nod} off={[0, 4 * nod]}
      aim={[lerp(0.8, -0.95, look1), lerp(-0.95, -0.1, look1)]} acting={[[0, 'peaceful', 0.8], [W.you + 1.7 - 0.3, 'solemn', 0.8]]} />},
  ];
  return (
    <AbsoluteFill>
      <SinStage t={t} cam={cam} look={look} seed="sA9" close people={people} clear={[[2.5, -6, 9]]} fruit={false}
        ground={<Beams id="r9" x={pa.x + 40} y={line + 60} ang={RAY_ANG} w={760} n={5} k={0.95} t={t} blur={22} tint="#FBC748" />}
        over={<>
          <LeafCover id="lc9" top={(x: number) => line - 4 * un * (1 + Math.sin(x * 0.017))} look={look} t={t} leaf={0.2 * pa.ppm} rise={28 * pa.scale} seed={5} lit={1} lift={0.85} calm={[line + 0.3 * pa.ppm, 2000]} />
          {/* below its top fringe the wall of leaves goes quiet: no strong outlines, a calmer, darker green, the rays lying over it */}
          <QuietVeil id="q9" top={line + 0.2 * pa.ppm} color={hexMix(look.cover[0], look.cover[1], 0.55)} />
          <Rays id="r9o" x={pa.x + 170} y={1980} ang={RAY_ANG} w={900} n={4} k={0.42} t={t} look={look} clip={[-60, line + 60, 1140, 1980]} blur={40} />
        </>} />
      <Label text="GENESIS 2:17" at={W.you - 0.12} until={CUT[10]} x={312} y={336} t={t} />
    </AbsoluteFill>
  );
};

/* ============================================================================================================ shot 10: no fence */
/** THE FRUIT, CLOSE, hanging at hand height in open air: no fence, no thorn, nothing that guards it. "A trap?" is answered by
    the picture before the word "No": on "No" one bee wanders past in front of it and flies on.
    The picture is the opening's own close shot (SinOpen HandShot: the drawn trunk, the branch, the fruit), with the hand
    out of the picture, so the fruit looks the same in every close shot of the video.
    Camera: a hand's width of drift toward the fruit. */
const Shot10: React.FC<{t: number}> = ({t}) => {
  const u = c01((t - CUT[10]) / (CUT[11] - CUT[10])), dist = lerp(2.34, 2.26, drift(u)), sy = -0.27;
  const sway = 0.5 * Math.sin(t * 1.1), swing = 3.2 * Math.sin((t - CUT[10]) * 2.1 + 0.5) + 1.2 * Math.sin(t * 3.3), pose = branchPose(handCam(dist, 0.07, sy), sway, swing);
  // the bee: in from the right on a lazy double curve, in front of the fruit on "No", on to the left; it never lands
  const b = c01((t - (W.no - 0.62)) / 1.25), bx = lerp(pose.fruit[0] + 640, pose.fruit[0] - 640, 0.3 * b + 0.7 * ease(b)), by = pose.fruit[1] + 22 + 70 * Math.sin(b * 5.2 + 0.6) - 46 * b;
  return <HandShot t={t} k={1} rise={3000} dist={dist} sy={sy} sway={sway} swing={swing} lightK={0.8} seed="sA10"
    top={b > 0 && b < 1 ? <Bee x={bx} y={by + 5 * Math.sin(t * 31)} s={0.075 * pose.s} rot={-16 * Math.cos(b * 5.2 + 0.6)} f={t * 80} flip /> : null} />;
};

/* ============================================================================================================ shots 11 and 12: two open ways */
const A11: V3 = [3.92, 0, 19.0], E11: V3 = [3.1, 0, 19.25], RAYS11: V3 = [7.9, 0, -1.6];
/** the look of the two wide shots: the whole garden in the gold of the morning (the light comes from the right) */
const wideLook = (gold: number) => { const l = gardenLook('morning', {key: [0.66, 0.72, 0.08]}); return {...l, leaf: hexMix(l.leaf, '#A9A63A', 0.3 + 0.3 * gold), grass: hexMix(l.grass, '#A4AC40', 0.25 * gold)} as GardenLook; };
/** FROM BEHIND, where the wide trodden way SPLITS: one way runs on to the rays (right), one bends to the one tree (left).
    Both lie open: no fence, no gate, no guard, and the light does not move to bar the way. "A love that can't refuse isn't
    love" is carried by this: they could go either way. On "refuse" Eve's shoulders tip toward the tree's way and come back;
    on "isn't" Adam looks down that way, then to the rays again. Camera: locked. */
const Shot11: React.FC<{t: number}> = ({t}) => {
  const look = wideLook(0.3), cam = frameExact(0, [3.5, 1.53, 19.1], 5.6, 1010, 0, 16, 44, 540) as Cam3;
  const tip = sm(W.refuse - 0.1, W.refuse + 0.45, t) * (1 - sm(W.refuse + 0.6, W.refuse + 1.25, t)), lookL = sm(W.isnt - 0.08, W.isnt + 0.32, t) * (1 - sm(W.isnt + 0.55, W.isnt + 0.98, t));
  const pe = place(cam, E11), pa = place(cam, A11), ge = bladesY(pe, EVE_BODY.heightK), ga = bladesY(pa, ADAM_BODY.heightK), topLine = (x: number) => lerp(ge, ga, c01((x - pe.x) / (pa.x - pe.x)));
  const people: SinP3[] = [
    lowBough(cam, look, t, 2.1, 'fb11'),
    {id: 'adam', pos: A11, height: ADAM_H, dim: 0.5, draw: (p) => <Stand who="adam" uid="a11" back p={p} t={t + 1.7} seed={3} tilt={-9 * lookL} off={[-9 * lookL, 2 * lookL]} turn={-0.5 * lookL} {...calm} />},
    {id: 'eve', pos: E11, height: EVE_H, dim: 0.5, draw: (p) => <g transform={`rotate(${fx1(-4.5 * tip)} ${fx1(p.x)} ${fx1(p.y - 150 * p.scale)})`}><Eve state="bare" back {...p} t={t} seed={12} tilt={3.5 * tip} headOffset={[-3 * tip, 0]} {...calm} /></g>},
  ];
  const pr = place(cam, RAYS11);
  return (
    <SinStage t={t} cam={cam} look={look} seed="sA11" fruit={false} people={people}
      ground={<>
        <Ways id="w11" cam={cam} look={look} t={t} />
        <CrownFruit id="cf11" cam={cam} look={look} t={t} />
        <LightPool id="lp11" x={pr.x - 20} y={pr.y} rx={2.6 * pr.ppm} ry={0.6 * pr.ppm} k={0.85} />
        <Beams id="r11" x={pr.x - 40} y={pr.y + 10} ang={6} w={3.6 * pr.ppm} n={6} k={1} t={t} blur={14} paint={0.9} tint="#F7BC3C" foot={0.93} />
      </>}
      over={<>
        <TallGrass id="g11" top={topLine} rise={0.2 * pe.ppm} blade={0.36 * pe.ppm} look={look} t={t} seed={11} glow={0.8} fringe={120} />
        <Rays id="r11o" x={820} y={1980} ang={9} w={900} n={4} k={0.3} t={t} look={look} clip={[-60, Math.min(ge, ga) + 60, 1140, 1980]} blur={36} />
      </>} />
  );
};
/** no running caption while shot 12 writes its own line. (It showed SO GOD LEFT alone, which without sound reads as "God went away".) */
export const A_QUIET: [number, number][] = [[CUT[12] - 0.5 / FPS, CUT[13]]];   // half a frame early: the shot's first frame (911) lies 3 ms before the cut's time, and SO GOD LEFT flashed on it
/** THE LINE OF SHOT 12, kept whole: GOD LEFT ONE WAY / TO SAY NO, in the caption band. The first line on "so", the second on "to". */
const OneWay: React.FC<{t: number}> = ({t}) => {
  const a = W.so, b = W.to, end = CUT[13], g = 'oneway';
  return <><Label text="GOD LEFT ONE WAY" at={a} until={end} x={492} y={1208} size={70} t={t} g={g} />
    <Label text="TO SAY" at={b} until={end} x={556} y={1304} size={84} anchor="end" t={t} g={g} /><Label text="NO" at={b} until={end} x={584} y={1304} size={84} anchor="start" color={WORD_COL.yellow} t={t} g={g} /></>;
};
/** THE CAMERA RISES over the place where they stand: every tree of the garden glows gold, and by "one way" the ONE tree has
    come into plain view among them, darker, at the end of its open way. The other way runs into the rays.
    Camera: one rise that turns a little to the left (it shows the whole gift, and the one "no" inside it). */
const Shot12: React.FC<{t: number}> = ({t}) => {
  const u = c01((t - CUT[12]) / (CUT[13] - CUT[12])), k = 1 - Math.pow(1 - u * u * (3 - 2 * u), 1.5), look = wideLook(0.3 + 0.7 * k);   // the rise starts from rest and comes to rest
  const cam = mixCam({pos: [4.4, 6.0, 20.5], target: [7.6, 1.6, 0], fov: 44}, {pos: [2.9, 15.5, 27.5], target: [3.2, 0.2, 5.2], fov: 44}, k), pr = place(cam, RAYS11);
  return (
    <AbsoluteFill><SinStage t={t} cam={cam} look={look} seed="sA12" fruit={false} people={[lowBough(cam, look, t, 2.3, 'fb12')]}
      ground={<>
        <Ways id="w12" cam={cam} look={look} t={t} lit={k} />
        <CrownFruit id="cf12" cam={cam} look={look} t={t} />
        <LightPool id="lp12" x={pr.x} y={pr.y} rx={3.2 * pr.ppm} ry={1.3 * pr.ppm} k={0.85} />
        <Beams id="r12" x={pr.x} y={pr.y + 10} ang={10} w={4.2 * pr.ppm} n={6} k={1} t={t} blur={14} paint={0.7} />
        <Rays id="r12w" x={760} y={2100} ang={14} w={1500} n={4} k={0.2 + 0.16 * k} t={t} look={look} blur={70} len={2800} />
      </>} />
      <OneWay t={t} />
    </AbsoluteFill>
  );
};

/* ============================================================================================================ the export */
/** Shots 4 to 12 on their own times. `frame` = the frame of the whole video (0 to 2999). Outside 9.77 to 32.97 s it draws nothing. */
export const SinShotsA: React.FC<{frame: number}> = ({frame}) => {
  if (frame < A_FRAMES[0] || frame >= A_FRAMES[1]) return null;
  const t = frame / FPS, n = [5, 6, 7, 8, 9, 10, 11, 12].filter((s) => frame >= shotFrames(s)[0]).length + 4;
  const S = [Shot4, Shot5, Shot6, Shot7, Shot8, Shot9, Shot10, Shot11, Shot12][n - 4];
  return <AbsoluteFill><S key={n} t={t} /></AbsoluteFill>;
};
