/* SHOTS 29 TO 33 of "sin" (70.53 to 84.47 s): the grey garden, the answer. Brief: docs/sin/build_brief.md; notes for the
   assembler: docs/sin/build_notes_C.md.
     29  his back to the light: seen from the side of the light. Adam's back in a fig bush, the ground lit round him, his long
         hard shadow running away from him to its head and shoulders. On "shadow" the light grows; the shadow does not move.
     30  light, man, shadow: one picture, top to bottom. Broad low rays behind him, the man who blocks them, his shadow
         coming toward the lens and ending in a plain head and shoulders above the caption band. On "something" a dry leaf
         blows out of the light over his shoulder and goes dark where it comes down inside the shadow.
     31  that is sin: the head and shoulders of the same shadow, close. On "sin" the word SIN lies inside it, on the ground.
         While the voice says "Not a thing God created" the letters empty one by one to an outline.
     32  a good creature, turned: Adam close, in the leaves to the collarbone. The rays are still there, warm, behind his
         far shoulder. On "turning" his head turns away from them and down.
     33  the cut branch: a cut bough on the ground, its leaves greying and curling from the tip; the trunk it came from
         lit and green beside it; Adam's turned back small beyond it, in that tree's shade. One slow come-down of the camera.
   God is never a figure: only broad rays (never a ring, a disc or a glow round a head). The shadow never moves by itself.
   Skin never changes colour: light on Adam is the stage's light plan, plus brightness only. Every hand is under the
   leaves. No captions and no sound here (the assembly adds them); the verse card, the reference and the word SIN are here. */
import React from 'react';
import {Label, TextScan, VerseCard, WORD_COL} from '../engine/words/WordsKit';
import {frameExact} from '../engine/camera/CameraStd';
import {projectPoint, type Cam3} from '../engine/camera/Lens';
import type {V3} from '../engine/Stylized3DEnvironment';
import {FONT} from '../theme';
import {CUT, at, shotFrames, wordsS} from './sinTimes';
import {ADAM_BODY, Adam, BODY, FIT, collarY} from './SinCast';
import {CutScar, FigBushCover, Garden, GardenTree, GroundShadow, INK, OvalLeaf, Rays, SinStage, c01, ease, gardenLook, lerp, mixCam, place, type PP, type SinP3} from './SinWorld';

export const C_FRAMES: [number, number] = [shotFrames(29)[0], shotFrames(33)[1]];
type Pt = [number, number];
const D2R = Math.PI / 180, FPS = 30;
const sm = (a: number, b: number, x: number) => ease((x - a) / (b - a));
const h1 = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const hexMix = (a: string, b: string, k: number) => { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16), c = (s: number) => Math.round((A >> s & 255) * (1 - k) + (B >> s & 255) * k); return `#${(c(16) << 16 | c(8) << 8 | c(0)).toString(16).padStart(6, '0')}`; };
const f1 = (n: number) => n.toFixed(1);
const outBack = (x: number, s = 1.9) => { const k = c01(x) - 1; return 1 + k * k * ((s + 1) * k + s); };

/** the spoken words these five shots are keyed to */
const W = {
  shadow: at('shadow', 70.6), either: at('either', 71), something: at('something', 72.5), blocks: at('blocks', 73), light: at('light', 73.8),
  sin: at('sin', 74.9), not: at('Not', 75.6), thing: at('thing', 76), god: at('God', 76.4), created: at('created', 76.6),
  creature: at('creature', 78), turning: at('turning', 78.6), back: at('back', 79), him: at('Him', 79.5),
  death: at('death', 80.4), cut: at('Cut', 81), branch: at('branch', 81.4), tree: at('tree', 82), nobody: at('nobody', 82.7), kill: at('kill', 83.4),
};

/* ------------------------------------------------------------------------------------------------ the place and its light */
/* An open, lit part of the grey garden. The ONE tree is left out of these five shots' set: it would stand between the lens
   and Adam (shot 29) and its long shadow would swallow the man's (shot 30). One light for all five: the grey garden's own,
   low (15.6 degrees) and BEHIND him. */
const LOOK = gardenLook('grey');
const KEY = LOOK.preset.keyDir as V3, KFL = Math.hypot(KEY[0], KEY[2]);
/** which way a shadow falls on the ground (away from the light), and the same as a camera yaw (degrees) */
const DIR: Pt = [-KEY[0] / KFL, -KEY[2] / KFL], AXIS = Math.atan2(DIR[0], DIR[1]) / D2R;
/** across the shadow, toward the picture's right when the lens looks at his face */
const ACR: Pt = [DIR[1], -DIR[0]];
const A: V3 = [-0.6, 0, 3.2];
const HK = ADAM_BODY.heightK, ADAM_H = 1.88 * HK, EYE = (-BODY.eyes / 400) * HK;
/** the shadow: 3.6 times his height (the light stands 15.6 degrees up); `wide` so that its head is as wide as the rig's own */
const SH_LEN = 3.6 * ADAM_H, SH_WIDE = 1.5;
/** a point of the ground: `u` of the way along the shadow (0 his feet, 1 the top of its head), `s` metres across it */
const G = (u: number, s = 0, y = 0.02): V3 => [A[0] + DIR[0] * u * SH_LEN + ACR[0] * s, y, A[2] + DIR[1] * u * SH_LEN + ACR[1] * s];
const px = (cam: Cam3, p: V3): Pt => { const q = projectPoint(cam, p); return [q.x, q.y]; };
/** the line a back view is covered to: the shoulder blades */
const bladesY = (p: PP) => p.y + (BODY.shoulder + 26) * p.scale * HK;
const garden = (t: number) => <Garden t={t} look={LOOK} oneTree={false} fruit={false} />;

/* ------------------------------------------------------------------------------------------------ 2D pieces of this file */
/** THE LIGHT ON THE GROUND: a long lane of lit ground along the light's own direction, round the man. It is laid UNDER the
    shadow, so the shadow is simply where this light does not reach. `k` 0..1 its strength: the light grows, nothing else moves. */
const Lane: React.FC<{id: string; cam: Cam3; k: number; half?: number; from?: number; to?: number}> = ({id, cam, k, half = 1.9, from = -1.4, to = 1.9}) => {
  if (k <= 0.004) return null;
  const N = 14, L: string[] = [], R: string[] = [];
  for (let i = 0; i <= N; i++) { const u = lerp(from, to, i / N), a = projectPoint(cam, G(u, -half)), b = projectPoint(cam, G(u, half)); if (a.depth < 0.3 || b.depth < 0.3) continue; L.push(`${f1(a.x)} ${f1(a.y)}`); R.unshift(`${f1(b.x)} ${f1(b.y)}`); }
  if (L.length < 2) return null;
  return <g style={{mixBlendMode: 'screen'}} opacity={k}><defs><filter id={`${id}f`} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation={34} /></filter></defs><path d={`M ${L.join(' L ')} L ${R.join(' L ')} Z`} fill={LOOK.ray} filter={`url(#${id}f)`} /></g>;
};
/** BARE PALE GROUND where he stands and where his shadow lies: a long patch of earth along the light's own line, soft at its
    edge. It is flat 2D art laid over the 3D ground, so no grass tuft stands inside it: the shadow is read on clean ground. */
const Bare: React.FC<{id: string; cam: Cam3; from?: number; to?: number; half?: number}> = ({id, cam, from = -0.8, to = 1.5, half = 1.85}) => {
  const N = 30, L: string[] = [], R: string[] = [];
  for (let i = 0; i <= N; i++) {
    const q = i / N, u = lerp(from, to, q), w = half * (0.25 + 0.75 * Math.pow(Math.sin(Math.PI * c01(0.04 + 0.92 * q)), 0.35)), a = projectPoint(cam, G(u, -w * (1 + 0.08 * Math.sin(i * 1.7 + 1)))), b = projectPoint(cam, G(u, w * (1 + 0.08 * Math.sin(i * 2.3 + 2))));
    if (a.depth < 0.6 || b.depth < 0.6) continue;
    L.push(`${f1(a.x)} ${f1(a.y)}`); R.unshift(`${f1(b.x)} ${f1(b.y)}`);
  }
  if (L.length < 2) return null;
  const n0 = px(cam, G(Math.min(to, 1.2))), n1 = px(cam, G(-0.6));
  return (
    <g>
      <defs>
        <linearGradient id={`${id}g`} gradientUnits="userSpaceOnUse" x1={n0[0]} y1={n0[1]} x2={n1[0]} y2={n1[1]}><stop offset="0" stopColor="#BDBCAB" /><stop offset="1" stopColor="#C6C6BA" /></linearGradient>
        <filter id={`${id}f`} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation={13} /></filter>
      </defs>
      <path d={`M ${L.join(' L ')} L ${R.join(' L ')} Z`} fill={`url(#${id}g)`} filter={`url(#${id}f)`} opacity={0.96} />
    </g>
  );
};
/** the flat shadow of the fig bush he stands in: lighter than his own (leaves let light through), with a leafy far edge */
const BushShadow: React.FC<{cam: Cam3; half?: number; len?: number; dark?: number}> = ({cam, half = 0.6, len = 2.3, dark = 0.34}) => {
  const N = 22, near: string[] = [], far: string[] = [];
  for (let i = 0; i <= N; i++) {
    const q = i / N, s = lerp(-half, half, q), l = len * (0.45 + 0.55 * Math.sqrt(Math.sin(Math.PI * q))) * (1 + 0.08 * Math.sin(i * 2.3) + 0.06 * Math.sin(i * 5.1 + 1));
    const a = projectPoint(cam, G(-0.04, s)), c = projectPoint(cam, G(l / SH_LEN, s * 1.08));
    if (a.depth < 0.2 || c.depth < 0.2) return null;
    near.push(`${f1(a.x)} ${f1(a.y)}`); far.unshift(`${f1(c.x)} ${f1(c.y)}`);
  }
  return <path d={`M ${near.join(' L ')} L ${far.join(' L ')} Z`} fill="#0E120C" opacity={dark} />;
};
/** everything that lies on the ground under the man: the light, the bush's shade, his shadow (it never moves by itself) */
/** a few small stones on the bare ground, each with its own short hard shadow that falls the same way as his: the ground is
    a place, and the one light is read from them too. The same stones in the same places in shots 29, 30 and 31. */
const STONES: [number, number, number][] = [[0.1, -1.0, 0.034], [0.22, 0.95, 0.03], [0.36, -0.7, 0.024], [0.47, 0.62, 0.02], [0.55, -0.6, 0.03], [0.7, -0.68, 0.022], [0.86, 0.5, 0.028], [0.97, 0.66, 0.02],
  [1.07, -0.2, 0.024], [1.2, -0.62, 0.032], [1.3, 0.1, 0.02], [1.42, 0.55, 0.026]];
const Stones: React.FC<{cam: Cam3}> = ({cam}) => {
  const lit = (cam.target[0] - cam.pos[0]) * DIR[0] + (cam.target[2] - cam.pos[2]) * DIR[1] > 0; // the lens is on the light's side: it sees their lit faces
  return (
    <g>
      {STONES.map(([u, sd, r], i) => { const g = G(u, sd), q = place(cam, g); if (q.depth < 0.6) return null; const e = px(cam, [g[0] + DIR[0] * r * 1.7, g[1], g[2] + DIR[1] * r * 1.7]), rx = r * q.ppm * (1 + 0.25 * h1(i * 3.7)), ry = r * q.ppm * 0.5; return (
        <g key={i}>
          <ellipse cx={(q.x + e[0]) / 2} cy={(q.y + e[1]) / 2} rx={Math.hypot(e[0] - q.x, e[1] - q.y) / 2 + ry * 0.45} ry={rx * 0.92} transform={`rotate(${f1(Math.atan2(e[1] - q.y, e[0] - q.x) / D2R)} ${f1((q.x + e[0]) / 2)} ${f1((q.y + e[1]) / 2)})`} fill="#0E120C" opacity={0.5} />
          <path d={`M ${f1(q.x - rx)} ${f1(q.y)} C ${f1(q.x - rx)} ${f1(q.y - ry * 1.5)}, ${f1(q.x + rx * 0.9)} ${f1(q.y - ry * 1.7)}, ${f1(q.x + rx)} ${f1(q.y)} C ${f1(q.x + rx)} ${f1(q.y + ry * 0.3)}, ${f1(q.x - rx)} ${f1(q.y + ry * 0.3)}, ${f1(q.x - rx)} ${f1(q.y)} Z`}
            fill={lit ? '#B3B2A0' : '#85867A'} stroke={INK} strokeWidth={Math.max(1.5, rx * 0.1)} strokeLinejoin="round" />
        </g>); })}
    </g>
  );
};
const OnGround: React.FC<{id: string; cam: Cam3; light: number; bush?: boolean; from?: number; to?: number}> = ({id, cam, light, bush = true, from = 0.1, to}) => (
  <g>
    <Bare id={`${id}b`} cam={cam} to={to} />
    <Lane id={`${id}l`} cam={cam} k={light} />
    <Stones cam={cam} />
    {bush && <BushShadow cam={cam} />}
    <GroundShadow id={`${id}s`} cam={cam} at={A} dir={DIR} len={SH_LEN} h={ADAM_H} dark={0.63} wide={SH_WIDE} from={from} />
  </g>
);
/** one grass blade from its foot (x, y) */
const bladeD = (x: number, y: number, L: number, w: number, a: number) => { const tx = x + Math.sin(a) * L, ty = y - Math.cos(a) * L, mx = x + Math.sin(a * 0.4) * L * 0.5, my = y - L * 0.55; return `M ${f1(x - w)} ${f1(y)} Q ${f1(mx - w * 0.6)} ${f1(my)} ${f1(tx)} ${f1(ty)} Q ${f1(mx + w * 0.6)} ${f1(my)} ${f1(x + w)} ${f1(y)} Z`; };
/** THE FIG BUSH HE STANDS IN, whole (a wide shot sees its sides and its foot): a middle mass up to the line `top` and a lower
    clump on each side, grass at its foot. `p` = Adam's place in the picture; solid from `top` down. Grey by the look itself. */
const FigBush: React.FC<{id: string; p: PP & {ppm: number}; top: (x: number) => number; t: number; seed?: number; bright?: number}> = ({id, p, top, t, seed = 5, bright = 1}) => {
  const m = p.ppm, leaf = 0.2 * m, foot = p.y + 0.1 * m, x0 = p.x - 0.64 * m, x1 = p.x + 0.64 * m, lowL = (x: number) => foot - 0.78 * m + 0.05 * m * Math.sin(x * 0.03 + seed), lowR = (x: number) => foot - 0.66 * m + 0.05 * m * Math.sin(x * 0.027 + seed * 2);
  const blades: React.ReactNode[] = [], n = 26, ink = hexMix(INK, LOOK.blade[0], 0.5);
  for (let i = 0; i < n; i++) { const k = seed * 31 + i * 7, x = lerp(p.x - 0.9 * m, p.x + 0.92 * m, (i + h1(k)) / n), a = ((h1(k + 1) - 0.5) * 60 + Math.sin(t * 1.2 + i) * 3) * D2R; blades.push(<path key={i} d={bladeD(x, foot + (h1(k + 2) - 0.2) * 0.06 * m, m * (0.14 + 0.2 * h1(k + 3)), m * 0.016, a)} fill={LOOK.blade[h1(k + 4) > 0.6 ? 2 : 1]} stroke={ink} strokeWidth={Math.max(1.4, m * 0.006)} strokeLinejoin="round" />); }
  return (
    <g style={bright !== 1 ? {filter: `brightness(${bright.toFixed(3)})`} : undefined}>
      <FigBushCover id={`${id}l`} top={lowL} x0={p.x - 0.94 * m} x1={p.x - 0.2 * m} bottom={foot} leaf={leaf * 0.92} look={LOOK} t={t} seed={seed + 2} />
      <FigBushCover id={`${id}r`} top={lowR} x0={p.x + 0.22 * m} x1={p.x + 0.96 * m} bottom={foot} leaf={leaf * 0.92} look={LOOK} t={t} seed={seed + 4} />
      <FigBushCover id={`${id}m`} top={top} x0={x0} x1={x1} bottom={foot} leaf={leaf} look={LOOK} t={t} seed={seed} />
      {blades}
    </g>
  );
};
/** the hands hang at his sides, under the leaves (no hand is seen in these five shots) */
const HANGING = {hands: {l: [-100, -214] as Pt, r: [105, -221] as Pt}, trueHand: {l: {kind: 'relaxed', roll: 30}, r: {kind: 'relaxed', roll: 18, curl: [4, 8, 12, 18]}}} as never as object;
/** THE RIG'S OWN DIP BEFORE A CHANGE OF FACE (the same lift as in SinShotsA and SinShotsD). Before every LATER `acting` cue the
    rig squashes and lowers the whole body for 4 frames and lets it go in 3. On a close head that is a hiccup of 45 to 62 px.
    This is the lift in px that takes four fifths of it back. `cueAt` in the rig's own time (here: the video's seconds). */
const dipLift = (tRig: number, cueAt: number, pxPerUnit: number) => {
  const f = tRig * 30, f0 = cueAt * 30;
  if (f < f0 - 4 || f >= f0 + 3) return 0;
  return 0.8 * 25 * pxPerUnit * Math.sin((c01(f < f0 ? (f - (f0 - 4)) / 4 : 1 - (f - f0) / 3) * Math.PI) / 2);
};
/** `laterCues` = the times of every acting cue after the first one (each gets the lift above) */
const adam = (t: number, props: object, o: Partial<SinP3> = {}, wrap?: (p: PP, el: React.ReactNode) => React.ReactNode, laterCues: number[] = []): SinP3 =>
  ({id: 'adam', pos: A, height: 1.8 * HK, ...o, draw: (p) => { const lift = laterCues.reduce((a, c) => a + dipLift(t, c, p.scale * FIT * HK), 0), el = <Adam state="leaves" {...p} y={p.y - lift} t={t} seed={3} {...HANGING} {...props} />; return wrap ? wrap(p, el) : el; }});
/** the body is cut off inside the bush (nothing of it may ever show under or beside the leaves) */
const cutBelow = (id: string, yMax: number) => (_p: PP, el: React.ReactNode) => <g><defs><clipPath id={id}><rect x={-400} y={-400} width={1880} height={yMax + 400} /></clipPath></defs><g clipPath={`url(#${id})`}>{el}</g></g>;

/** the line the leaves are solid from in a BACK view: the base of his neck across the whole back (this rig's bare shoulders
    are a straight slab with a joint at each end, so they stay under the leaves), then the bush rounds off at its sides */
const backTop = (p: PP & {ppm: number}) => { const sy = p.y + BODY.shoulderTop * p.scale * HK; return (x: number) => sy - 7 - 0.02 * p.ppm + 4 * Math.sin(x * 0.05 + 1) + 3 * Math.sin(x * 0.11 + 2) + 0.6 * p.ppm * Math.pow(c01((Math.abs(x - p.x) - 0.36 * p.ppm) / (0.4 * p.ppm)), 2); };
/** ... and in a FRONT view: the collarbone under his chin, a little higher over each shoulder */
const frontTop = (p: PP & {ppm: number}, wave = 1) => { const ca = collarY(p, HK); return (x: number) => { const dx = Math.abs(x - p.x); return ca - 0.012 * p.ppm - 0.05 * p.ppm * sm(0.1 * p.ppm, 0.26 * p.ppm, dx) + wave * (4 * Math.sin(x * 0.05 + 1) + 3 * Math.sin(x * 0.11 + 2)) + 0.6 * p.ppm * Math.pow(c01((dx - 0.36 * p.ppm) / (0.4 * p.ppm)), 2); }; };

/* ============================================================================================================ SHOT 29 */
/** HIS BACK TO THE LIGHT, seen from the light's side and a little above. The lens stands 14 degrees off the light's own line,
    so the shadow runs out past his shoulder to the upper right and its head and shoulders lie clear of his own head. */
const Shot29: React.FC<{t: number}> = ({t}) => {
  const cam = frameExact(0, [A[0], EYE, A[2]], 4.8, 920, 187, 28, 38, 400) as Cam3;
  const grow = sm(CUT[29] - 0.05, W.shadow + 0.4, t), sink = sm(W.either - 0.1, W.either + 0.7, t);
  const pa = place(cam, A), by = bladesY(pa), top = backTop(pa);
  const people: SinP3[] = [adam(t, {back: true, tilt: -2 - 2 * sink, headOffset: [-2 * sink, 7 * sink]}, {dim: 0.25},
    (p, el) => cutBelow('c29c', by + 0.45 * pa.ppm)(p, <g style={{filter: `brightness(${(1.02 + 0.14 * grow).toFixed(3)})`}}>{el}</g>))];
  return (
    <SinStage t={t} cam={cam} look={LOOK} seed="c29" people={people} set={garden(t)}
      ground={<OnGround id="c29" cam={cam} light={0.2 + 0.42 * grow} />}
      over={<FigBush id="c29b" p={pa} top={top} t={t} seed={5} bright={1 + 0.12 * grow} />} />
  );
};

/* ============================================================================================================ SHOT 30 */
/** a dry leaf: it comes out of the light over his shoulder, turning, and lies down inside the shadow, where it is dark */
const BlownLeaf: React.FC<{cam: Cam3; pa: PP & {ppm: number}; t: number}> = ({cam, pa, t}) => {
  const t0 = W.something - 0.3, t1 = W.blocks + 0.3; if (t < t0) return null;
  const q = c01((t - t0) / (t1 - t0)), fall = q * q * (3 - 2 * q) * 0.55 + q * q * 0.45, land = px(cam, G(0.52, 0.06)), m1 = place(cam, G(0.52)).ppm;
  const P0: Pt = [pa.x + 400, pa.y - 2.75 * pa.ppm], P1: Pt = [pa.x + 150, pa.y - 2.05 * pa.ppm], v = 1 - fall;
  const x = v * v * P0[0] + 2 * v * fall * P1[0] + fall * fall * land[0] + Math.sin(q * 9.5) * 26 * (1 - q), y = v * v * P0[1] + 2 * v * fall * P1[1] + fall * fall * land[1];
  const dark = sm(0.8, 0.93, q), L = lerp(0.2 * pa.ppm, 0.2 * m1, fall), rot = lerp(-40, 74, q) + Math.sin(q * 11) * 34 * (1 - q), flat = lerp(1, 0.55, sm(0.86, 1, q));
  return <g transform={`translate(${f1(x)} ${f1(y)}) scale(1 ${flat.toFixed(3)})`}><OvalLeaf x={0} y={L * 0.5} L={L} rot={rot} fill={hexMix('#CFC79A', '#3E423A', dark)} vein={hexMix('#EFE8C4', '#565A50', dark)} ink={3} /></g>;
};
/** LIGHT, MAN, SHADOW in one picture, top to bottom. The lens is low in front of him, on the shadow's own line: the shadow comes
    toward it, widens and ends in a plain head and shoulders at y 1165, above the caption band. Locked. */
const Shot30: React.FC<{t: number}> = ({t}) => {
  const cam = frameExact(0, [A[0], EYE, A[2]], 8.5, 400, AXIS, 11, 42, 540) as Cam3;
  const flare = sm(W.blocks - 0.1, W.blocks + 0.32, t), seen = sm(W.something + 0.1, W.blocks + 0.3, t);
  const pa = place(cam, A), ca = collarY(pa, HK), top = frontTop(pa);
  // he looks down at the ground before him, where his shadow lies; the leaf passing takes his eyes for a moment
  const people: SinP3[] = [adam(t, {acting: [[-1, 'sad', 0.45]], turn: -0.1 - 0.06 * seen, pitch: 0.3 + 0.08 * seen, tilt: -2, aim: [-0.25 - 0.2 * seen, 0.7]}, {dim: 0.4}, cutBelow('c30c', ca + 0.5 * pa.ppm))];
  return (
    <SinStage t={t} cam={cam} look={LOOK} seed="c30" people={people} set={garden(t)}
      ground={<>
        <OnGround id="c30" cam={cam} light={0.2 + 0.3 * flare} to={1.62} />
        <Rays id="c30r" x={pa.x + 90} y={pa.y + 40} ang={16} w={3.8 * pa.ppm} n={5} k={0.7 + 0.3 * flare} len={1500} t={t} look={LOOK} color="#FFE9B0" blur={18} />
        <Rays id="c30q" x={pa.x + 150} y={pa.y + 30} ang={16} w={2.6 * pa.ppm} n={3} k={0.45 + 0.4 * flare} len={1500} t={t + 3} look={LOOK} color="#FFE9B0" blur={30} />
      </>}
      over={<><FigBush id="c30b" p={pa} top={top} t={t} seed={5} /><BlownLeaf cam={cam} pa={pa} t={t} /></>} />
  );
};

/* ============================================================================================================ SHOT 31 */
/** a 3 x 3 picture matrix as CSS: the page rectangle (0,0) (w,0) (w,h) (0,h) laid on four points of the picture */
const quadCss = (w: number, h: number, q: [Pt, Pt, Pt, Pt]) => {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q, dx1 = x1 - x2, dx2 = x3 - x2, sx = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, sy = y0 - y1 + y2 - y3, den = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / den, hh = (dx1 * sy - sx * dy1) / den, a = x1 - x0 + g * x1, b = x3 - x0 + hh * x3, d = y1 - y0 + g * y1, e = y3 - y0 + hh * y3;
  return `matrix3d(${[a / w, d / w, 0, g / w, b / h, e / h, 0, hh / h, 0, 0, 1, 0, x0, y0, 0, 1].map((v) => v.toFixed(7)).join(',')})`;
};
const SIN_YELLOW = WORD_COL.yellow;
/** THE WORD SIN, LYING ON THE GROUND INSIDE THE SHADOW (bold capitals, as "SIN?" was in shot 3). `drain` 0..1 for each letter:
    its fill runs out behind a moving edge, far side first, and only the outline is left: a name with nothing in it. */
const GroundWord: React.FC<{cam: Cam3; t: number; from: number; drain: [number, number, number]}> = ({cam, t, from, drain}) => {
  if (t < from) return <TextScan />;
  const Wd = 600, Hd = 300, FS = 300, SWK = 9, pop = 0.55 + 0.45 * outBack(((t - from) * FPS) / 6);
  // the lens looks along the shadow from his side: the far edge of the word is its top, and +ACR is the picture's left
  const quad: [Pt, Pt, Pt, Pt] = [px(cam, G(0.735, 0.3)), px(cam, G(0.735, -0.3)), px(cam, G(0.575, -0.3)), px(cam, G(0.575, 0.3))];
  const row: React.CSSProperties = {position: 'absolute', left: 0, top: 0, width: Wd, height: Hd, display: 'flex', justifyContent: 'center', alignItems: 'center', fontFamily: FONT.caption, fontWeight: 900, fontSize: FS, lineHeight: 1, letterSpacing: 10, whiteSpace: 'nowrap'};
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: Wd, height: Hd, transformOrigin: '0 0', transform: quadCss(Wd, Hd, quad)}}>
      <TextScan />
      <div style={{position: 'absolute', left: 0, top: 0, width: Wd, height: Hd, transform: `scale(${pop.toFixed(4)})`, transformOrigin: '50% 60%'}}>
        {/* THE OUTLINE: the whole fat letter minus the same letter worn down from its edge. (A stroke on see-through letters
            shows the lines where a letter's own parts overlap: the N had a triangle in it.) A thin dark line round the yellow. */}
        <svg width={0} height={0} style={{position: 'absolute'}} aria-hidden>
          <defs>
            <filter id="c31hy" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB"><feMorphology in="SourceAlpha" operator="erode" radius={SWK / 2 + 5} result="e" /><feComposite in="SourceGraphic" in2="e" operator="out" /></filter>
            <filter id="c31hk" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB"><feMorphology in="SourceAlpha" operator="erode" radius={SWK / 2 + 4 + 5 + 4} result="e" /><feComposite in="SourceGraphic" in2="e" operator="out" /></filter>
          </defs>
        </svg>
        <div style={{...row, filter: 'url(#c31hk)'}} aria-hidden><span style={{color: '#14160F', WebkitTextStroke: `${SWK + 8}px #14160F`}}>SIN</span></div>
        <div style={{...row, filter: 'url(#c31hy)'}}><span data-txt="key" data-cap="0.7" data-g="sin-word" data-live="1" style={{color: SIN_YELLOW, WebkitTextStroke: `${SWK}px ${SIN_YELLOW}`}}>SIN</span></div>
        <div style={row} aria-hidden>{['S', 'I', 'N'].map((ch, i) => <span key={i} style={{display: 'inline-block', color: SIN_YELLOW, WebkitTextStroke: `${SWK}px ${SIN_YELLOW}`, clipPath: `inset(${(c01(drain[i]) * 100).toFixed(2)}% -20px -20px -20px)`}}>{ch}</span>)}</div>
      </div>
    </div>
  );
};
/** THAT IS SIN. The head and shoulders of the same shadow, seen from where he stands (the side of the light, as in shot 29),
    so the shadow is an upright head and shoulders; no person in the picture. The word lies across its chest. Locked. */
const Shot31: React.FC<{t: number}> = ({t}) => {
  const cam = frameExact(0, G(0.8), 2.9, 640, AXIS + 180, 24, 20, 540) as Cam3;
  const d = (a: number) => sm(a, a + 0.34, t);
  return (
    <SinStage t={t} cam={cam} look={LOOK} seed="c31" people={[]} set={garden(t)}
      ground={<OnGround id="c31" cam={cam} light={0.5} />}>
      <GroundWord cam={cam} t={t} from={W.sin} drain={[d(W.not), d(W.thing), d(W.god + 0.12)]} />
    </SinStage>
  );
};

/* ============================================================================================================ SHOT 32 */
/** WARM SHAFTS OF LIGHT, drawn here: the world's Rays are a screen blend and are lost over a pale sky. Broad straight bands
    from the upper right that land at (x, y). Never a ring, never round a head. */
const Shafts: React.FC<{id: string; x: number; y: number; ang?: number; w?: number; n?: number; k?: number; len?: number; t: number; color?: string}> = ({id, x, y, ang = 17, w = 600, n = 4, k = 1, len = 2200, t, color = '#FFE2A0'}) => {
  const a = ang * D2R, ux = Math.sin(a), uy = -Math.cos(a);
  return (
    <g opacity={k}>
      <defs>
        <linearGradient id={`${id}g`} gradientUnits="userSpaceOnUse" x1={x + ux * len} y1={y + uy * len} x2={x} y2={y}><stop offset="0" stopColor={color} stopOpacity={0.8} /><stop offset="0.72" stopColor={color} stopOpacity={0.5} /><stop offset="1" stopColor={color} stopOpacity={0} /></linearGradient>
        <filter id={`${id}b`} x="-50%" y="-20%" width="200%" height="140%"><feGaussianBlur stdDeviation={13} /></filter>
      </defs>
      {Array.from({length: n}, (_, i) => { const u = n === 1 ? 0.5 : i / (n - 1), cx = x + (u - 0.5) * w + (h1(i * 3.3 + 1) - 0.5) * w * 0.1, hw = (w / n) * (0.26 + 0.2 * h1(i * 5.1 + 2)), o = (0.55 + 0.45 * h1(i * 7.7 + 3)) * (0.88 + 0.12 * Math.sin(t * 0.9 + i * 1.7));
        return <path key={i} d={`M ${f1(cx + ux * len - hw * 1.2)} ${f1(y + uy * len)} L ${f1(cx + ux * len + hw * 1.2)} ${f1(y + uy * len)} L ${f1(cx + hw)} ${y} L ${f1(cx - hw)} ${y} Z`} fill={`url(#${id}g)`} filter={`url(#${id}b)`} opacity={o} />; })}
    </g>
  );
};
/** A GOOD CREATURE, TURNING ITS BACK. Adam close, the leaves to his collarbone. The rays stand behind his far shoulder (never
    round his head). He half hears them; on "turning" his head turns away and down. His mouth stays shut. Locked. */
const Shot32: React.FC<{t: number}> = ({t}) => {
  const cam = frameExact(0, [A[0], EYE, A[2]], 2.45, 790, AXIS + 5, 1.5, 34, 470) as Cam3;
  const warm = sm(W.creature - 0.1, W.creature + 0.5, t), away = sm(W.turning - 0.05, W.back + 0.25, t), set2 = sm(W.back + 0.1, W.him + 0.3, t);
  const pa = place(cam, A), ca = collarY(pa, HK);
  const top = (x: number) => ca - 28 - 0.05 * pa.ppm * sm(0.1 * pa.ppm, 0.26 * pa.ppm, Math.abs(x - pa.x)) + 9 * Math.sin(x * 0.016 + 1) + 6 * Math.sin(x * 0.041);
  const people: SinP3[] = [adam(t, {acting: [[-1, 'sad', 0.4], [W.turning - 0.1, 'concern', 0.55]], turn: lerp(0.24, -0.3, away), pitch: lerp(0.06, 0.34, away) + 0.05 * set2, tilt: lerp(2, -4, away),
    aim: [lerp(0.55, -0.45, away), lerp(0.05, 0.75, away)], headOffset: [0, 3 * set2]}, {dim: 0.4}, cutBelow('c32c', ca + 300), [W.turning - 0.1])];
  return (
    <SinStage t={t} cam={cam} look={LOOK} seed="c32" people={people} set={garden(t)} close
      ground={<><Rays id="c32r" x={pa.x + 380} y={1500} ang={17} w={640} n={4} k={0.66 + 0.34 * warm} t={t} look={LOOK} color="#FBE7AE" /><Shafts id="c32s" x={pa.x + 350} y={1500} ang={17} w={680} n={5} k={0.5 + 0.5 * warm} t={t} /></>}
      over={<FigBushCover id="c32b" top={top} x0={-120} x1={1200} bottom={2000} leaf={0.2 * pa.ppm} look={LOOK} t={t} seed={5} />} />
  );
};

/* ============================================================================================================ SHOT 33 */
const OVAL = (L: number, w = 0.44) => `M 0 0 C ${w * L} ${-0.22 * L}, ${w * L} ${-0.78 * L}, 0 ${-L} C ${-w * L} ${-0.78 * L}, ${-w * L} ${-0.22 * L}, 0 0 Z`;
const GREEN = hexMix(LOOK.leaf, '#5E8A3A', 0.72), DRY = '#8E8A78';
/** A CUT BOUGH on the ground: 1.5 m, cut clean across (the pale face is its near end, at (x, y) px), lying toward `dir` (1 =
    picture right, -1 = left). `s` px per metre. `wither` 0..1: the leaves go from green to a dry grey and curl, from the TIP
    inward. No blade and nobody cutting is ever in the picture. */
const Bough: React.FC<{x: number; y: number; s: number; wither: number; dir?: 1 | -1; rot?: number; squash?: number; len?: number; thick?: number}> = ({x, y, s, wither, dir = 1, rot = -5, squash = 1, len = 1.5, thick = 1}) => {
  const LEN = len, at2 = (u: number): Pt => [u * LEN * s, (-0.1 * Math.sin(u * Math.PI) - 0.05 * u) * s], half = (u: number) => lerp(0.06, 0.014, u) * s * thick;
  const N = 16, upS: string[] = [], dnS: string[] = [];
  for (let i = 0; i <= N; i++) { const u = i / N, [bx, by] = at2(u); upS.push(`${f1(bx)} ${f1(by - half(u))}`); dnS.unshift(`${f1(bx)} ${f1(by + half(u))}`); }
  const twigs = [{u: 0.3, side: -1, a: 46, l: 0.3}, {u: 0.42, side: 1, a: 40, l: 0.27}, {u: 0.55, side: -1, a: 42, l: 0.28}, {u: 0.66, side: 1, a: 38, l: 0.24}, {u: 0.78, side: -1, a: 36, l: 0.2}, {u: 0.88, side: 1, a: 30, l: 0.16}]
    .map((w) => { const [bx, by] = at2(w.u), a = w.a * D2R; return {...w, b: [bx, by] as Pt, e: [bx + Math.cos(a) * w.l * s, by + w.side * Math.sin(a) * w.l * s] as Pt}; });
  // every leaf: its foot, the way it points (degrees from the bough's own line; negative = the upper side), how far along the bough
  const leaves: {p: Pt; th: number; u: number; k: number}[] = [];
  twigs.forEach((w, i) => { for (let j = 1; j <= 3; j++) { const q = j / 3; leaves.push({p: [lerp(w.b[0], w.e[0], q), lerp(w.b[1], w.e[1], q)], th: w.side * (w.a + (j === 3 ? 0 : j % 2 ? 36 : -30)) + (h1(i * 7 + j) - 0.5) * 16, u: w.u + 0.08 * q, k: i * 5 + j}); } });
  [0.2, 0.36, 0.5, 0.62, 0.74, 0.84, 0.93].forEach((u, i) => leaves.push({p: at2(u), th: (i % 2 ? 1 : -1) * (54 + (h1(i * 3.1) - 0.5) * 24), u, k: 60 + i}));
  leaves.push({p: at2(0.97), th: -44, u: 0.97, k: 91}, {p: at2(0.97), th: 38, u: 0.97, k: 92}, {p: at2(1), th: -6, u: 1, k: 90});
  const L = 0.25 * s;
  return (
    <g transform={`translate(${f1(x)} ${f1(y)}) scale(${dir} ${squash.toFixed(3)}) rotate(${rot})`}>
      <ellipse cx={0.5 * LEN * s} cy={0.1 * s} rx={0.57 * LEN * s} ry={0.11 * s} fill="#0E120C" opacity={0.3} />
      {twigs.map((w, i) => <g key={i}><path d={`M ${f1(w.b[0])} ${f1(w.b[1])} L ${f1(w.e[0])} ${f1(w.e[1])}`} stroke={INK} strokeWidth={0.03 * s} strokeLinecap="round" /><path d={`M ${f1(w.b[0])} ${f1(w.b[1])} L ${f1(w.e[0])} ${f1(w.e[1])}`} stroke={LOOK.bark} strokeWidth={0.016 * s} strokeLinecap="round" /></g>)}
      <path d={`M ${upS.join(' L ')} L ${dnS.join(' L ')} Z`} fill={LOOK.bark} stroke={INK} strokeWidth={Math.max(3.5, 0.012 * s)} strokeLinejoin="round" />
      <path d={`M ${f1(0.08 * LEN * s)} ${f1(-0.022 * s)} Q ${f1(0.47 * LEN * s)} ${f1(-0.16 * s)} ${f1(0.87 * LEN * s)} ${f1(-0.085 * s)}`} fill="none" stroke={hexMix(LOOK.bark, '#FFFFFF', 0.3)} strokeWidth={0.008 * s} strokeLinecap="round" opacity={0.7} />
      {leaves.map((lf, i) => { const k = c01((wither - (1 - lf.u) * 0.78) / 0.3), col = hexMix(GREEN, DRY, k), sg = lf.th < 0 ? -1 : 1; return (
        <g key={i} transform={`translate(${f1(lf.p[0])} ${f1(lf.p[1])}) rotate(${(lf.th + 90 + sg * 30 * k).toFixed(1)}) scale(${(1 - 0.46 * k).toFixed(3)} ${(1 - 0.14 * k).toFixed(3)})`}>
          <path d={OVAL(L * (0.85 + 0.3 * h1(lf.k)))} fill={col} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <path d={`M 0 ${f1(-0.08 * L)} L 0 ${f1(-0.8 * L)}`} stroke={hexMix(col, '#FFFFFF', 0.28)} strokeWidth={2.5} strokeLinecap="round" opacity={0.7} />
        </g>); })}
      {/* the clean pale cut: the near end, turned a little to the lens */}
      <g transform={`scale(1 ${(1 / squash).toFixed(3)})`}>
        <ellipse cx={-0.012 * s} cy={0} rx={0.04 * s * thick} ry={0.062 * s * thick} fill="#EFE3C2" stroke={INK} strokeWidth={Math.max(3.5, 0.012 * s)} />
        <ellipse cx={-0.012 * s} cy={0} rx={0.02 * s * thick} ry={0.033 * s * thick} fill="none" stroke="#C9B68E" strokeWidth={Math.max(2, 0.006 * s)} />
      </g>
    </g>
  );
};
/** the green that is still ON the tree: a short leafy shoot beside the scar, lit */
const Sprig: React.FC<{x: number; y: number; s: number; t: number; dir?: 1 | -1}> = ({x, y, s, t, dir = 1}) => {
  const L = 0.2 * s, sway = Math.sin(t * 1.3) * 2.5, lit = hexMix(GREEN, '#B9C860', 0.42);
  const lv: [number, number, number][] = [[0.1, -0.02, -62], [0.2, -0.07, 28], [0.3, -0.13, -40], [0.38, -0.2, 40], [0.46, -0.3, -6]];
  return (
    <g transform={`translate(${f1(x)} ${f1(y)}) scale(${dir} 1) rotate(${sway.toFixed(2)})`}>
      <path d={`M 0 0 Q ${f1(0.22 * s)} ${f1(-0.04 * s)} ${f1(0.46 * s)} ${f1(-0.3 * s)}`} fill="none" stroke={INK} strokeWidth={0.036 * s} strokeLinecap="round" />
      <path d={`M 0 0 Q ${f1(0.22 * s)} ${f1(-0.04 * s)} ${f1(0.46 * s)} ${f1(-0.3 * s)}`} fill="none" stroke={hexMix(LOOK.bark, '#8A7A5A', 0.5)} strokeWidth={0.02 * s} strokeLinecap="round" />
      {lv.map(([lx, ly, a], i) => <OvalLeaf key={i} x={lx * s} y={ly * s} L={L * (0.85 + 0.25 * h1(i * 9.1))} rot={a + Math.sin(t * 1.6 + i) * 3} fill={i % 2 ? lit : hexMix(GREEN, '#9AB450', 0.3)} vein={hexMix(lit, '#FFFFFF', 0.35)} ink={4} />)}
    </g>
  );
};
/** SHOT 33 stands a few steps from the other four, where a tall tree stands in the lit strip of the garden. A33 = Adam there;
    TREE33 = the tree the bough was cut from, between the light and him. */
const TREE33: V3 = [-0.2, 0, -3.4], A33: V3 = [1.6, 0, 6];
/** THE CUT BRANCH. From the light's side. The bough lies across the foreground, its pale cut toward the trunk; the trunk
    stands lit on the right with a green shoot still on it; Adam's turned back is small beyond, in grey. The lens comes
    down slowly, once (his head keeps its place under the verse card; the ground and the trunk move). */
const Shot33: React.FC<{t: number}> = ({t}) => {
  const u = c01((t - CUT[33]) / (CUT[34] - CUT[33])), down = 0.5 * u + 0.5 * ease(u);
  const camOf = (el: number) => frameExact(0, [A33[0], -BODY.top / 400 * HK, A33[2]], 12, 592, AXIS + 180 + 1.5, el, 46, 250) as Cam3;
  const cam = mixCam(camOf(7.6), camOf(5.8), down);
  const pa = place(cam, A33), top = backTop(pa), sy = pa.y + BODY.shoulderTop * pa.scale * HK;
  const wither = lerp(0.06, 1.12, sm(W.death + 0.15, CUT[34] - 0.1, t));
  const pb = place(cam, [-0.29, 0.02, -0.32]), scar = place(cam, [TREE33[0], 1.05, TREE33[2]]), base = place(cam, TREE33);
  const people: SinP3[] = [{id: 'adam', pos: A33, height: 1.8 * HK, dim: 0.55, shade: true,
    draw: (p) => cutBelow('c33c', sy + 0.6 * pa.ppm)(p, <Adam state="leaves" back {...p} t={t} seed={3} {...HANGING} tilt={-3} headOffset={[-2, 6]} />)}];
  return (
    <SinStage t={t} cam={cam} look={LOOK} seed="c33" people={people}
      set={<>{garden(t)}<GardenTree pos={TREE33} kind="tall" seed={64} s={1.08} rotY={0.7} t={t} look={LOOK} leaf={hexMix(LOOK.leaf, '#5E8A3A', 0.72)} bark={hexMix(LOOK.bark, '#7A6A50', 0.5)} /></>}
      ground={<>
        {/* ground mist over the nearest grass: the lens is low here and the nearest tufts would stand as tall as the man */}
        <defs><linearGradient id="c33m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#BFC1B4" stopOpacity={0} /><stop offset="0.42" stopColor="#BFC1B4" stopOpacity={0.9} /><stop offset="1" stopColor="#A9ABA0" stopOpacity={0.97} /></linearGradient></defs>
        <rect x={-10} y={1215} width={1100} height={720} fill="url(#c33m)" />
        <Rays id="c33r" x={base.x - 10} y={base.y + 20} ang={-12} w={430} n={3} k={0.8} len={1700} t={t} look={LOOK} color="#FBE7AE" />
        <CutScar x={scar.x + 0.11 * scar.ppm} y={scar.y} s={scar.ppm * 1.5} />
        <Sprig x={scar.x - 0.06 * scar.ppm} y={scar.y - 0.05 * scar.ppm} s={scar.ppm * 0.9} t={t} dir={-1} />
      </>}
      over={<><FigBush id="c33b" p={pa} top={top} t={t} seed={5} bright={0.92} /><Bough x={pb.x} y={pb.y} s={pb.ppm} wither={wither} dir={-1} rot={-3} len={1.8} squash={0.74} thick={1.4} /></>}>
      <VerseCard refText="Genesis 2:17" text="You shall surely die." words={wordsS} allLit at={W.death} until={W.nobody} y={392} t={t} />
      <Label text="ROMANS 5:12" at={W.nobody} until={CUT[34]} x={540} y={318} t={t} />
    </SinStage>
  );
};

/* ============================================================================================================ the five shots */
const SHOTS: [number, React.FC<{t: number}>][] = [[29, Shot29], [30, Shot30], [31, Shot31], [32, Shot32], [33, Shot33]];
/** Shots 29 to 33, on the whole video's frame count. Outside its frames it draws nothing. */
export const SinShotsC: React.FC<{frame: number}> = ({frame}) => {
  if (frame < C_FRAMES[0] || frame >= C_FRAMES[1]) return null;
  const t = frame / FPS;
  for (const [n, C] of SHOTS) { const [a, b] = shotFrames(n); if (frame >= a && frame < b) return <C t={t} />; }
  return null;
};
