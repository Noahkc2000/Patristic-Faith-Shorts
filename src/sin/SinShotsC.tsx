/* SHOTS 29 TO 33 of "sin" (70.53 to 84.47 s): the grey garden, the answer. Brief: docs/sin/build_brief.md; notes for the
   assembler: docs/sin/build_notes_C.md.
     29  his back to the light: seen from the side of the light. Adam's back in a fig bush, and on the lit ground before him ONE
         shadow, his and the bush's: out of the leafy mass his own round head and wide shoulders. On "shadow" the light grows.
     30  light, man, shadow: one picture, top to bottom. Broad low rays behind him, the man who blocks them, his shadow
         coming toward the lens and ending in his head above the caption band. On "something" a dry leaf blows out of the
         light over his shoulder and goes dark where it comes down inside the shadow.
     31  that is sin: the same shadow, close. On "sin" the word SIN lies across its shoulders; it is gone before "Not", and then
         the whole phrase NOT A THING / GOD CREATED stands in the caption band (C_QUIET keeps the captions away).
     32  a good creature, turning its back: the light at the picture's right in both halves. 32a Adam close, his face to the
         warm rays, then turning from them; on "turning" a hard cut to 32b: he faces left, the rays behind his back, his head
         going down, his shadow before him on grey ground (C_CUTS).
     33  the cut branch: a cut bough on the earth at the foot of its tree, its leaves browning and curling from the tip; the wound
         in the lit living trunk above it; Adam's turned back small beyond. One slow come-down of the camera. No words here.
   HE STANDS BEHIND A FIG BUSH (FigPlant) that is a plant of its own; above it the rig draws his head and Torso his neck and
   shoulders.
   God is never a figure: only broad rays (never a ring, a disc or a glow round a head). The shadow never moves by itself.
   Skin never changes colour: light on Adam is the stage's light plan, plus brightness only. Every hand is under the
   leaves. No captions and no sound here (the assembly adds them); the word SIN and the phrase of shot 31 are here. */
import React from 'react';
import {TextScan, WORD_COL} from '../engine/words/WordsKit';
import {frameExact} from '../engine/camera/CameraStd';
import {projectPoint, type Cam3} from '../engine/camera/Lens';
import type {V3} from '../engine/Stylized3DEnvironment';
import {FONT} from '../theme';
import {CUT, at, shotFrames} from './sinTimes';
import {ADAM_BODY, ADAM_SKIN, ADAM_SKIN_SHADE, Adam, BODY, FIT, collarY} from './SinCast';
import {FigBushCover, Garden, INK, OvalLeaf, Rays, SinStage, c01, ease, gardenLook, lerp, mixCam, place, type PP, type SinP3} from './SinWorld';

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
/** the shadow: 3.6 times his height (the light stands 15.6 degrees up), as wide as he is */
const SH_LEN = 3.6 * ADAM_H;
/** a point of the ground: `u` of the way along the shadow (0 his feet, 1 the top of its head), `s` metres across it */
const G = (u: number, s = 0, y = 0.02): V3 => [A[0] + DIR[0] * u * SH_LEN + ACR[0] * s, y, A[2] + DIR[1] * u * SH_LEN + ACR[1] * s];
/** HOW A SHADOW FALLS in one shot. `L` = metres of ground for one metre of him (3.6: the light stands 15.6 degrees up). `hk` = how
    much of that length his head and shoulders keep: a lens near the ground sees a shadow's far end stretched or squashed,
    and his head has to come out as round as the head he has. One pair of numbers a shot, never a number that moves. */
type Fall = {L: number; hk: number; /** how high the bush stands in the shadow, as a share of its height (under 1: his shoulders are seen whole above it) */ bush?: number};
const HS = (372 / 400) * HK;
/** metres along the ground, from his feet, where the height `h` (metres) of him or of his bush falls */
const along = (h: number, f: Fall) => (h <= HS ? h : HS + (h - HS) * f.hk) * f.L;
/** the ground point `d` metres along the shadow, `s` metres across it */
const Gm = (d: number, s = 0): V3 => G(d / SH_LEN, s);
const px = (cam: Cam3, p: V3): Pt => { const q = projectPoint(cam, p); return [q.x, q.y]; };
/** `noTrees`: no far trees (a shot that looks down at the ground sees none of them, only the blue pools of their shadows) */
const garden = (t: number, noTrees = false) => <Garden t={t} look={LOOK} oneTree={false} fruit={false} clear={noTrees ? [[0, 0, 90]] : undefined} />;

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
/** one soft blade, narrow at its foot, widest a third of the way up */
const leafBlade = (x: number, y: number, L: number, w: number, a: number) => { const tx = x + Math.sin(a) * L, ty = y - Math.cos(a) * L, mx = x + Math.sin(a * 0.4) * L * 0.42, my = y - L * 0.45; return `M ${f1(x)} ${f1(y + w)} Q ${f1(mx - w * 1.1)} ${f1(my)} ${f1(tx)} ${f1(ty)} Q ${f1(mx + w * 1.1)} ${f1(my)} ${f1(x)} ${f1(y + w)} Z`; };
/** a tuft of grass that stands in the ground at (x, y); `h` px high. No ink: it matches the 3D grass behind it. */
const Tuft: React.FC<{x: number; y: number; h: number; k: number; t: number; tone?: number}> = ({x, y, h, k, t, tone = 0}) => (
  <g>{Array.from({length: 7}, (_, i) => { const a = ((i / 6 - 0.5) * 78 + (h1(k + i) - 0.5) * 18 + Math.sin(t * 1.2 + k) * 2.5) * D2R, L = h * (0.55 + 0.5 * h1(k + i * 3.1)); return <path key={i} d={leafBlade(x + (i / 6 - 0.5) * h * 0.24, y + h * 0.05 * Math.sin(i * 2), L, h * 0.062, a)} fill={hexMix(LOOK.blade[(i + Math.round(k)) % 3 === 0 ? 2 : (i % 2)], '#B4B7A6', 0.18 + tone)} />; })}</g>
);
/** THE BARE GROUND where he stands and where his shadow lies: trodden earth along the light's own line. It is solid (nothing
    shows through it), a little uneven in tone, and grass stands along its edge, rooted, near tufts bigger than far ones. */
const Bare: React.FC<{id: string; cam: Cam3; t: number; from?: number; to?: number; half?: number}> = ({id, cam, t, from = -0.8, to = 1.5, half = 1.85}) => {
  const N = 40, L: string[] = [], R: string[] = [], edge: {p: PP & {ppm: number; depth: number}; k: number}[] = [];
  for (let i = 0; i <= N; i++) {
    const q = i / N, u = lerp(from, to, q), w = half * (0.25 + 0.75 * Math.pow(Math.sin(Math.PI * c01(0.04 + 0.92 * q)), 0.35)), wl = -w * (1 + 0.08 * Math.sin(i * 1.7 + 1)), wr = w * (1 + 0.08 * Math.sin(i * 2.3 + 2)), a = projectPoint(cam, G(u, wl)), b = projectPoint(cam, G(u, wr));
    if (a.depth < 0.6 || b.depth < 0.6) continue;
    L.push(`${f1(a.x)} ${f1(a.y)}`); R.unshift(`${f1(b.x)} ${f1(b.y)}`);
    [wl, wr].forEach((e, j) => { for (let m = 0; m < 3; m++) { const pt = place(cam, G(u + (h1(i * 7 + m + j * 50) - 0.5) * 0.05, e * (0.97 + 0.16 * h1(i * 5 + m * 3 + j * 31)))); if (pt.depth > 1.2 && pt.y < 2050) edge.push({p: pt, k: i * 13 + j * 5 + m * 3}); } });
  }
  for (let i = 0; i < 34; i++) { const pt = place(cam, G(to + 0.02 * h1(i * 3.7), half * 0.5 * ((i / 33) * 2 - 1))); if (pt.depth > 1.2 && pt.y < 2050) edge.push({p: pt, k: i * 17 + 3}); }
  if (L.length < 2) return null;
  edge.sort((a, b) => b.p.depth - a.p.depth);
  const n0 = px(cam, G(Math.min(to, 1.2))), n1 = px(cam, G(-0.6));
  // the earth's own unevenness: low flat patches, a shade darker or lighter than the ground round them
  const patches = Array.from({length: 34}, (_, i) => { const u = lerp(-0.3, Math.min(to, 1.6), h1(i * 3.3 + 2)), sd = (h1(i * 5.7 + 1) - 0.5) * 2.9, r = 0.1 + 0.3 * h1(i * 9.1), pts: string[] = [];
    for (let j = 0; j < 14; j++) { const a = (j / 14) * Math.PI * 2, rr = r * (0.75 + 0.4 * h1(i * 17 + j)), g = projectPoint(cam, G(u + (Math.cos(a) * rr * 1.2) / SH_LEN, sd + Math.sin(a) * rr)); if (g.depth < 0.6) return null; pts.push(`${f1(g.x)} ${f1(g.y)}`); }
    return <path key={i} d={`M ${pts.join(' L ')} Z`} fill={h1(i * 2.9) > 0.45 ? '#7E7C68' : '#E2DFCB'} opacity={0.2} />; });
  return (
    <g>
      <defs>
        <linearGradient id={`${id}g`} gradientUnits="userSpaceOnUse" x1={n0[0]} y1={n0[1]} x2={n1[0]} y2={n1[1]}><stop offset="0" stopColor="#B7B3A0" /><stop offset="1" stopColor="#C2C0B0" /></linearGradient>
        <filter id={`${id}f`} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation={7} /></filter>
        <filter id={`${id}p`} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation={5} /></filter>
      </defs>
      <path d={`M ${L.join(' L ')} L ${R.join(' L ')} Z`} fill={`url(#${id}g)`} filter={`url(#${id}f)`} />
      <g filter={`url(#${id}p)`}>{patches}</g>
      {edge.map((e, i) => <Tuft key={i} x={e.p.x} y={e.p.y} h={e.p.ppm * (0.2 + 0.24 * h1(e.k + 0.5))} k={e.k} t={t} tone={0.12 * c01(e.p.depth / 20)} />)}
    </g>
  );
};
/* ---------------- HIS OUTLINE, for the shadow: the rig's own measures (BODY), half of it from the crown down to the foot.
   The hair with its waves, the ear, the round beard, the neck, his own wide shoulders (Torso), and from there one plain mass:
   his arms hang against his sides behind the bush, so no arm ever stands apart. [x, y] in rig units, y up is negative. */
const HALF: Pt[] = [[0, -757], [24, -758], [46, -750], [66, -739], [85, -719], [99, -694], [107, -668], [113, -650], [112, -632], [119, -624], [122, -605], [118, -586], [110, -576], [110, -548], [103, -520], [88, -496], [66, -482], [52, -472], [52, -460], [72, -450], [106, -441], [138, -425], [155, -396], [160, -358], [159, -300], [156, -220], [150, -110], [142, 0], [0, 0]];
/** the whole outline, closed and smooth; the two sides are not quite the same (a man never stands like a chess piece) */
const outlineOf = (half: Pt[]): Pt[] => {
  const side = (sd: 1 | -1): Pt[] => half.map(([x, y]) => [sd * x, y + (sd < 0 && y > -470 && y < -200 ? 7 : 0)] as Pt);
  const ring = [...side(1), ...side(-1).slice(1, -1).reverse()], n = ring.length, out: Pt[] = [];
  for (let i = 0; i < n; i++) { const [a, b, c, d] = [ring[(i + n - 1) % n], ring[i], ring[(i + 1) % n], ring[(i + 2) % n]]; for (let j = 0; j < 6; j++) { const u = j / 6, f = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u); out.push([f(0), f(1)]); } }
  return out;
};
const OUTLINE = outlineOf(HALF);
/** THE FIG BUSH: its rounded masses [across, up, half width, half height] in metres, seen from in front of him. Not the same on
    the two sides of him, not the same height. `h` = where its top stands at his body (metres above the ground). */
type Mass = [number, number, number, number];
const MASSES = (h: number): Mass[] => [[-0.98, 0.62, 0.44, 0.44], [0.92, 0.42, 0.32, 0.29], [-0.78, h - 0.1, 0.17, 0.2], [-0.44, h - 0.42, 0.54, 0.41], [0.34, h - 0.45, 0.5, 0.42], [-1.34, 0.33, 0.24, 0.21], [-0.84, 0.46, 0.4, 0.32], [1.16, 0.25, 0.22, 0.14], [0.66, 0.31, 0.38, 0.2], [-0.1, 0.36, 0.46, 0.24]];
const FRONT_H = (-BODY.collar / 400) * HK;
const inMass = (a: number, [cx, cy, rx, ry]: Mass, k = 1): Pt => { const c = Math.cos(a), s = Math.sin(a), q = Math.pow(Math.pow(Math.abs(c), 2.5) + Math.pow(Math.abs(s), 2.5), -1 / 2.5); return [cx + c * q * rx * k, cy + s * q * ry * k]; };
/** THE SHADOW OF THIS MAN AND OF HIS BUSH on the ground. One light makes both, so it is ONE tone and one shape: the bush's
    leafy mass, and out of it his shoulders and his head, as wide and as round as his own. It begins under the bush, runs
    straight away from the light, is crisp near him and soft at its far end. It never moves by itself. */
const LOW: Fall = {L: 3.6, hk: 0.74, bush: 0.88};
const ManShadow: React.FC<{id: string; cam: Cam3; dark?: number; soft?: number; fall?: Fall}> = ({id, cam, dark = 0.6, soft = 5, fall = LOW}) => {
  const path = (pts: Pt[]) => { const out: string[] = []; for (const [s, hgt] of pts) { const q = projectPoint(cam, Gm(along(hgt, fall), s)); if (q.depth < 0.35) continue; out.push(`${f1(q.x)} ${f1(q.y)}`); } return out.length > 3 ? `M ${out.join(' L ')} Z` : ''; };
  const man = path(OUTLINE.map(([x, y]) => [(x / 400) * HK, (-y / 400) * HK] as Pt));
  const bush = MASSES(FRONT_H).map((m, i) => path(Array.from({length: 180}, (_, j) => { const [x, y] = inMass((j / 180) * Math.PI * 2, m, 0.99 + 0.07 * Math.abs(Math.sin(j * 0.14 + i)) + 0.055 * Math.abs(Math.sin(j * 0.47 + i * 2))); return [x, Math.max(0, y * (fall.bush ?? 0.88))] as Pt; })));
  const g0 = px(cam, Gm(along(HS * 0.95, fall))), g1 = px(cam, Gm(along(1.9 * HK, fall))), all = {x: -300, y: -300, width: 1680, height: 2520}, shape = <>{[...bush, man].map((d, i) => d && <path key={i} d={d} fill="#FFFFFF" />)}</>;
  return (
    <g>
      <defs>
        <filter id={`${id}f`} filterUnits="userSpaceOnUse" {...all}><feGaussianBlur stdDeviation={soft} /></filter>
        <filter id={`${id}h`} filterUnits="userSpaceOnUse" {...all}><feGaussianBlur stdDeviation={soft * 2} /></filter>
        <linearGradient id={`${id}g`} gradientUnits="userSpaceOnUse" x1={g0[0]} y1={g0[1]} x2={g1[0]} y2={g1[1]}><stop offset="0" stopColor="#000000" /><stop offset="1" stopColor="#FFFFFF" /></linearGradient>
        <mask id={`${id}k`} maskUnits="userSpaceOnUse" {...all}><rect {...all} fill={`url(#${id}g)`} /></mask>
        <mask id={`${id}m`} maskUnits="userSpaceOnUse" {...all}>
          <g filter={`url(#${id}f)`}>{shape}</g>
          <g mask={`url(#${id}k)`}><g filter={`url(#${id}h)`}><rect {...all} fill="#000000" />{shape}</g></g>
        </mask>
      </defs>
      <rect {...all} fill="#0E120C" opacity={dark} mask={`url(#${id}m)`} />
    </g>
  );
};
/** everything that lies on the ground under the man: the earth, the light on it, his shadow (it never moves by itself) */
const OnGround: React.FC<{id: string; cam: Cam3; t: number; light: number; from?: number; to?: number; soft?: number; half?: number; fall?: Fall; dark?: number; mid?: React.ReactNode}> = ({id, cam, t, light, from, to, soft, half, fall, dark, mid}) => (
  <g>
    <Bare id={`${id}b`} cam={cam} t={t} from={from} to={to} half={half} />
    <Lane id={`${id}l`} cam={cam} k={light} />
    {mid}
    <ManShadow id={`${id}s`} cam={cam} soft={soft} fall={fall} dark={dark} />
  </g>
);
const LEAF_D = 'M 0 -6 C -8 -4 -22 -6 -34 -14 C -46 -20 -56 -30 -51 -37 C -44 -40 -36 -37 -30 -39 C -43 -49 -55 -63 -50 -77 C -40 -80 -28 -71 -18 -63 C -21 -77 -14 -95 0 -107 C 14 -95 21 -77 18 -63 C 28 -71 40 -80 50 -77 C 55 -63 43 -49 30 -39 C 36 -37 44 -40 51 -37 C 56 -30 46 -20 34 -14 C 22 -6 8 -4 0 -6 Z';
/** THE FIG BUSH, a plant of its own, 2.5 m wide: he stands behind it. Several stems rise out of the earth, and each rounded mass
    of leaves has its own light top and dark underside. (x, y) = its foot in the picture, `m` px a metre, `line` = the px line
    it hides him from (its middle masses stand there), `flip` -1 = seen from behind him, `lit` 0..1 = how much light falls on
    the side we see. */
const FigPlant: React.FC<{id: string; x: number; y: number; m: number; line: number; t: number; flip?: 1 | -1; lit?: number; seed?: number; warm?: number}> = ({id, x, y, m, line, t, flip = 1, lit = 0, seed = 5, warm = 0}) => {
  const h = (y - line) / m, ms = MASSES(h), L = 0.165 * m, P = (a: number, b: number): Pt => [x + flip * a * m, y - b * m], ink = Math.max(1.6, m * 0.0085);
  const tone = (k: number) => { const c = k < 0.5 ? hexMix('#1D261D', '#46543F', k * 2) : hexMix('#46543F', '#93A67E', (k - 0.5) * 2); return warm > 0 ? hexMix(c, '#B7AE62', warm * 0.5 * k) : c; };
  const poly = (pts: Pt[]) => `M ${pts.map(([a, b]) => { const q = P(a, b); return `${f1(q[0])} ${f1(q[1])}`; }).join(' L ')} Z`;
  const stems: [number, number, number, number][] = [[-0.5, -1.18, 0.4, 0.035], [-0.42, -0.86, 0.5, 0.04], [-0.24, -0.5, 0.6, 0.05], [-0.1, -0.1, 0.6, 0.045], [0.08, 0.22, 0.6, 0.05], [0.24, 0.56, 0.5, 0.042], [0.36, 0.92, 0.42, 0.036]];
  return (
    <g>
      <defs><filter id={`${id}c`} x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation={m * 0.03} /></filter></defs>
      {/* where it meets the earth: a dark soft shade */}
      <ellipse cx={P(-0.12, 0)[0]} cy={y + 0.01 * m} rx={1.2 * m} ry={0.085 * m} fill="#0E120C" opacity={0.6} filter={`url(#${id}c)`} />
      {/* the dark inside of the bush, and behind it nothing of him is seen */}
      <path d={poly([[-0.62, 0.02], [-1.12, 0.3], [-0.95, 0.5], [-0.4, h - 0.05], [0.4, h - 0.05], [0.8, 0.46], [0.94, 0.3], [0.5, 0.02]])} fill="#141A13" />
      {stems.map(([a, b, c, w], i) => { const p0 = P(a, -0.015), p1 = P(lerp(a, b, 0.35), c * 0.45), p2 = P(b, c); return <g key={i} fill="none" strokeLinecap="round"><path d={`M ${f1(p0[0])} ${f1(p0[1])} Q ${f1(p1[0])} ${f1(p1[1])} ${f1(p2[0])} ${f1(p2[1])}`} stroke={INK} strokeWidth={w * m + ink * 2} /><path d={`M ${f1(p0[0])} ${f1(p0[1])} Q ${f1(p1[0])} ${f1(p1[1])} ${f1(p2[0])} ${f1(p2[1])}`} stroke="#8D8674" strokeWidth={w * m} /></g>; })}
      {ms.map((ma, i) => {
        const [cx, cy, rx, ry] = ma, lv: {p: Pt; r: number; ny: number; nx: number; k: number}[] = [], sp = 0.098;
        for (let r = -6; r <= 6; r++) for (let c = -8; c <= 8; c++) { const k = seed * 41 + i * 211 + r * 17 + c * 5, a = c * sp + (r % 2 ? sp / 2 : 0) + (h1(k) - 0.5) * 0.045, b = r * sp * 0.86 + (h1(k + 1) - 0.5) * 0.045, nx = a / rx, ny = b / ry, d = Math.pow(Math.pow(Math.abs(nx), 2.5) + Math.pow(Math.abs(ny), 2.5), 1 / 2.5); if (d <= 0.94) lv.push({p: [cx + a, cy + b], r: d, nx, ny, k}); }
        lv.sort((a, b) => b.r - a.r);
        return (
          <g key={i}>
            <path d={poly(Array.from({length: 44}, (_, j) => inMass((j / 44) * Math.PI * 2, ma, 0.97 + 0.05 * Math.sin(j * 1.9 + i))))} fill="#141A13" stroke={INK} strokeWidth={ink * 1.6} strokeLinejoin="round" />
            {lv.map((v, j) => { const q = P(v.p[0], v.p[1] - 0.035), up = v.ny > 0.3 && v.r > 0.62, kk = c01(0.36 + 0.34 * v.ny + 0.16 * lit + (up ? 0.26 : 0) - (i < 3 ? 0.1 : 0) + (h1(v.k + 2) - 0.5) * 0.2), rot = flip * Math.atan2(v.nx * 0.9, v.ny + 0.75) / D2R + (h1(v.k + 3) - 0.5) * 44 + Math.sin(t * 1.05 + v.k) * 1.5, s = (L / 106) * (0.82 + 0.4 * h1(v.k + 4)); return (
              <g key={j} transform={`translate(${f1(q[0])} ${f1(q[1])}) rotate(${rot.toFixed(1)}) scale(${s.toFixed(3)})`}>
                <path d={LEAF_D} fill={tone(kk)} stroke={INK} strokeWidth={ink / s} strokeLinejoin="round" />
                <path d="M 0 -6 L 0 -94 M 0 -16 L -38 -66 M 0 -16 L 38 -66" stroke={hexMix(tone(kk), '#C9D3B0', 0.3)} strokeWidth={(ink * 0.6) / s} fill="none" strokeLinecap="round" opacity={0.75} />
              </g>); })}
          </g>);
      })}
      {/* grass at its foot */}
      {[-1.02, -0.72, -0.34, 0.12, 0.5, 0.8].map((a, i) => { const q = P(a, -0.03 - 0.03 * h1(i)); return <Tuft key={i} x={q[0]} y={q[1]} h={m * (0.13 + 0.09 * h1(i + 4))} k={i * 7 + 1} t={t} />; })}
    </g>
  );
};
/** the bush in the picture for a camera: 0.42 m on the lens's side of him */
const bushAt = (cam: Cam3, a: V3) => { const dx = cam.pos[0] - a[0], dz = cam.pos[2] - a[2], l = Math.hypot(dx, dz), q = place(cam, [a[0] + (dx / l) * 0.42, 0, a[2] + (dz / l) * 0.42]); return {x: q.x, y: q.y, m: q.ppm}; };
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
/** how far the head is lifted off the rig's trunk (rig units, for `headOffset`) */
const NECK = -20;
/** HIS NECK, SHOULDERS AND UPPER ARMS, drawn here as one piece of flesh. The rig's bare trunk is a straight slab with no neck and a
    doll's joint at each shoulder; above the leaves that is all one sees of him. So the rig draws his HEAD and this draws what
    carries it: a neck, the slope of the muscle down to a round shoulder, the arm that grows out of it. In the units of BODY;
    the same two skin tones as the rig, the shade on the same side. It ends under the leaves. */
const Torso: React.FC<{id: string; p: PP; back?: boolean; /** the light comes from the picture's RIGHT: the shade is on the left */ litRight?: boolean}> = ({id, p, back, litRight}) => {
  const S = p.scale * HK, ink = S > 1.7 ? 4.6 : 7.5;
  const shape = 'M -47 -520 L -48 -482 C -50 -466, -66 -458, -92 -450 C -122 -441, -146 -428, -154 -396 C -160 -366, -158 -330, -156 -270 L 156 -270 C 158 -330, 160 -366, 154 -396 C 146 -428, 122 -441, 92 -450 C 66 -458, 50 -466, 48 -482 L 47 -520 Z';
  const soft = {fill: 'none', stroke: ADAM_SKIN_SHADE, strokeLinecap: 'round' as const};
  return (
    <g transform={`translate(${p.x} ${p.y}) scale(${litRight ? -S : S} ${S})`} strokeLinejoin="round">
      <defs><clipPath id={id}><path d={shape} /></clipPath></defs>
      <path d={shape} fill={ADAM_SKIN} />
      <g clipPath={`url(#${id})`}>
        {/* the side away from the light, and the shade of the head on the neck */}
        <path d="M 60 -540 C 50 -470, 78 -440, 96 -400 C 104 -360, 92 -320, 96 -260 L 180 -260 L 180 -540 Z" fill={ADAM_SKIN_SHADE} />
        <path d={back ? 'M -60 -540 L 60 -540 L 56 -478 Q 0 -458 -56 -478 Z' : 'M -80 -540 L 80 -540 L 74 -466 Q 0 -436 -74 -466 Z'} fill={ADAM_SKIN_SHADE} />
        {back
          ? <g {...soft} strokeWidth={6}><path d="M 0 -448 C 3 -400, -2 -340, 0 -270" /><path d="M -84 -408 C -58 -396, -46 -366, -50 -330" /><path d="M 84 -408 C 58 -396, 46 -366, 50 -330" /></g>
          : <g {...soft} strokeWidth={6}><path d="M -16 -428 C -46 -436, -78 -438, -106 -430" /><path d="M 16 -428 C 46 -436, 78 -438, 106 -430" /><path d="M -10 -434 Q 0 -422 10 -434" /></g>}
      </g>
      <path d="M -108 -270 C -106 -312, -108 -344, -116 -372 M 108 -270 C 106 -312, 108 -344, 116 -372" fill="none" stroke={INK} strokeWidth={ink * 0.8} strokeLinecap="round" />
      <path d={shape} fill="none" stroke={INK} strokeWidth={ink} />
    </g>
  );
};
/** the rig's head on that body, both cut off inside the bush at `yMax` (nothing of him may ever show under or beside the leaves).
    `chin`: the rig is kept down to this line (its own trunk starts at BODY.shoulderTop); NECK lifts the
    head clear of it, which also gives him the neck a man has */
const bust = (id: string, yMax: number, back = false, turn = 0, chin = -476, litRight = false) => (p: PP, el: React.ReactNode) => (
  <g>
    <defs>
      <clipPath id={id}><rect x={-400} y={-400} width={1880} height={yMax + 400} /></clipPath>
      {/* from in front the cut under the beard is round, as a beard is */}
      <clipPath id={`${id}h`}><rect x={-400} y={-400} width={1880} height={p.y + (back ? chin : -536) * p.scale * HK + 400} />{!back && <ellipse cx={p.x + 78 * turn * p.scale * HK} cy={p.y - 542 * p.scale * HK} rx={(litRight ? 148 : 126) * p.scale * HK} ry={72 * p.scale * HK} />}</clipPath>
    </defs>
    <g clipPath={`url(#${id})`}><Torso id={`${id}t`} p={p} back={back} litRight={litRight} /></g>
    <g clipPath={`url(#${id}h)`}>{el}</g>
  </g>
);

/** the line the bush hides him from in a BACK view: under the shoulder blades, so his neck, his shoulders and the tops of his arms
    show. (A FRONT view: collarY, never lower.) */
const backY = (p: PP) => p.y + BACK_LINE * p.scale * HK;
const BACK_LINE = -372;

/* ============================================================================================================ SHOT 29 */
/** HIS BACK TO THE LIGHT, seen from the light's side and a little above. The lens stands 7 degrees off the light's own line,
    so the shadow runs out past his shoulder and its head and shoulders lie clear of his own head. */
const Shot29: React.FC<{t: number}> = ({t}) => {
  const cam = frameExact(0, [A[0], EYE, A[2]], 4.8, 920, AXIS + 180 + 7, 28, 38, 400) as Cam3;
  const grow = sm(CUT[29] - 0.05, W.shadow + 0.4, t), sink = sm(W.either - 0.1, W.either + 0.7, t);
  const pa = place(cam, A), by = backY(pa), b = bushAt(cam, A);
  const people: SinP3[] = [adam(t, {back: true, tilt: -2 - 2 * sink, headOffset: [-2 * sink, NECK + 7 * sink]}, {dim: 0.25},
    (p, el) => bust('c29c', by + 0.1 * pa.ppm, true)(p, <g style={{filter: `brightness(${(1.02 + 0.14 * grow).toFixed(3)})`}}>{el}</g>))];
  return (
    <SinStage t={t} cam={cam} look={LOOK} seed="c29" people={people} set={garden(t, true)}
      ground={<OnGround id="c29" cam={cam} t={t} light={0.12 + 0.36 * grow} soft={3.5} />}
      over={<FigPlant id="c29b" {...b} line={by} t={t} flip={-1} lit={0.5 + 0.5 * grow} />} />
  );
};

/* ============================================================================================================ SHOT 30 */
/** a dry leaf: it comes out of the light over his shoulder, turning, and lies down inside the shadow, where it is dark */
const BlownLeaf: React.FC<{cam: Cam3; pa: PP & {ppm: number}; t: number}> = ({cam, pa, t}) => {
  const t0 = W.something - 0.3, t1 = W.blocks + 0.3; if (t < t0) return null;
  const q = c01((t - t0) / (t1 - t0)), fall = q * q * (3 - 2 * q) * 0.55 + q * q * 0.45, land = px(cam, G(0.475, 0.02)), m1 = place(cam, G(0.475)).ppm;
  const P0: Pt = [pa.x + 400, pa.y - 2.75 * pa.ppm], P1: Pt = [pa.x + 150, pa.y - 2.05 * pa.ppm], v = 1 - fall;
  const x = v * v * P0[0] + 2 * v * fall * P1[0] + fall * fall * land[0] + Math.sin(q * 9.5) * 26 * (1 - q), y = v * v * P0[1] + 2 * v * fall * P1[1] + fall * fall * land[1];
  const dark = sm(0.8, 0.93, q), L = lerp(0.2 * pa.ppm, 0.2 * m1, fall), rot = lerp(-40, 74, q) + Math.sin(q * 11) * 34 * (1 - q), flat = lerp(1, 0.55, sm(0.86, 1, q));
  return <g transform={`translate(${f1(x)} ${f1(y)}) scale(1 ${flat.toFixed(3)})`}><OvalLeaf x={0} y={L * 0.5} L={L} rot={rot} fill={hexMix('#CFC79A', '#3E423A', dark)} vein={hexMix('#EFE8C4', '#565A50', dark)} ink={3} /></g>;
};
/** LIGHT, MAN, SHADOW in one picture, top to bottom. The lens is low in front of him, on the shadow's own line: the shadow comes
    toward it, widens and ends in a plain head and shoulders at y 1165, above the caption band. Locked. */
const Shot30: React.FC<{t: number}> = ({t}) => {
  const cam = frameExact(0, [A[0], EYE, A[2]], 8.5, 400, AXIS, 12.9, 30, 540) as Cam3;
  const flare = sm(W.blocks - 0.1, W.blocks + 0.32, t), seen = sm(W.something + 0.1, W.blocks + 0.3, t);
  const pa = place(cam, A), ca = collarY(pa, HK), b = bushAt(cam, A);
  // he looks down at the ground before him, where his shadow lies; the leaf passing takes his eyes for a moment
  const people: SinP3[] = [adam(t, {acting: [[-1, 'sad', 0.45]], turn: -0.1 - 0.06 * seen, pitch: 0.3 + 0.08 * seen, tilt: -2, headOffset: [0, NECK], aim: [-0.25 - 0.2 * seen, 0.7]}, {dim: 0.4}, bust('c30c', ca + 0.1 * pa.ppm))];
  return (
    <SinStage t={t} cam={cam} look={LOOK} seed="c30" people={people} set={garden(t)}
      ground={<>
        <OnGround id="c30" cam={cam} t={t} light={0.12 + 0.26 * flare} to={3} half={2.1} soft={5} fall={{L: 3.6, hk: 0.88, bush: 0.8}} />
        <Rays id="c30r" x={pa.x + 90} y={pa.y + 40} ang={16} w={3.8 * pa.ppm} n={5} k={0.7 + 0.3 * flare} len={1500} t={t} look={LOOK} color="#FFE9B0" blur={18} />
        <Rays id="c30q" x={pa.x + 150} y={pa.y + 30} ang={16} w={2.6 * pa.ppm} n={3} k={0.45 + 0.4 * flare} len={1500} t={t + 3} look={LOOK} color="#FFE9B0" blur={30} />
      </>}
      over={<><FigPlant id="c30b" {...b} line={ca} t={t} /><BlownLeaf cam={cam} pa={pa} t={t} /></>} />
  );
};

/* ============================================================================================================ SHOT 31 */
/** a 3 x 3 picture matrix as CSS: the page rectangle (0,0) (w,0) (w,h) (0,h) laid on four points of the picture */
const quadCss = (w: number, h: number, q: [Pt, Pt, Pt, Pt]) => {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q, dx1 = x1 - x2, dx2 = x3 - x2, sx = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, sy = y0 - y1 + y2 - y3, den = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / den, hh = (dx1 * sy - sx * dy1) / den, a = x1 - x0 + g * x1, b = x3 - x0 + hh * x3, d = y1 - y0 + g * y1, e = y3 - y0 + hh * y3;
  return `matrix3d(${[a / w, d / w, 0, g / w, b / h, e / h, 0, hh / h, 0, 0, 1, 0, x0, y0, 0, 1].map((v) => v.toFixed(7)).join(',')})`;
};
const SIN_YELLOW = WORD_COL.yellow, FALL31: Fall = {L: 3.6, hk: 1, bush: 0.7};
/** THE WORD SIN, LYING ON THE GROUND ACROSS THE CHEST OF THE SHADOW (bold capitals, as "SIN?" was in shot 3). It pops in on "sin"
    and it is GONE before "Not" is spoken, so no caption is ever read together with it (never "SIN GOD", never "SIN CREATED"). */
const GroundWord: React.FC<{cam: Cam3; t: number; from: number; until: number}> = ({cam, t, from, until}) => {
  if (t < from || t >= until) return <TextScan />;
  const Wd = 600, Hd = 300, SWK = 9, c = along((410 / 400) * HK, FALL31), out = c01((until - t) * FPS / 3), pop = (0.55 + 0.45 * outBack(((t - from) * FPS) / 6)) * (0.25 + 0.75 * out);
  // the lens looks along the shadow from his side: the far edge of the word is its top, and +ACR is the picture's left
  const quad: [Pt, Pt, Pt, Pt] = [px(cam, Gm(c + 0.36, 0.26)), px(cam, Gm(c + 0.36, -0.26)), px(cam, Gm(c - 0.36, -0.26)), px(cam, Gm(c - 0.36, 0.26))];
  const row: React.CSSProperties = {position: 'absolute', left: 0, top: 0, width: Wd, height: Hd, display: 'flex', justifyContent: 'center', alignItems: 'center', fontFamily: FONT.caption, fontWeight: 900, fontSize: 290, lineHeight: 1, letterSpacing: 10, whiteSpace: 'nowrap'};
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: Wd, height: Hd, transformOrigin: '0 0', transform: quadCss(Wd, Hd, quad)}}>
      <TextScan />
      <div style={{position: 'absolute', left: 0, top: 0, width: Wd, height: Hd, transform: `scale(${pop.toFixed(4)})`, transformOrigin: '50% 60%'}}>
        <div style={row} aria-hidden><span style={{color: '#14160F', WebkitTextStroke: `${SWK + 10}px #14160F`}}>SIN</span></div>
        <div style={row}><span data-txt="key" data-cap="0.7" data-g="sin-word" data-live="1" style={{color: SIN_YELLOW, WebkitTextStroke: `${SWK}px ${SIN_YELLOW}`}}>SIN</span></div>
      </div>
    </div>
  );
};
/** the captions are quiet from the moment SIN is gone to the end of shot 31: the shot says the phrase itself (WholePhrase) */
export const C_QUIET: [number, number][] = [[W.not - 0.07, CUT[32]]];
/** NOT A THING / GOD CREATED: the whole phrase at once, two lines in the caption band. Page by page it put the single word GOD
    on the dark figure. In the captions' own letters; NOT is the yellow word. */
const WholePhrase: React.FC<{t: number}> = ({t}) => {
  const [a, b] = C_QUIET[0]; if (t < a + 1 / FPS || t >= b) return null;
  const size = 88, k = 0.9 + 0.1 * outBack(((t - a) * FPS) / 6, 1.5);
  const w = (s: string, c: string = WORD_COL.white) => <span style={{fontFamily: FONT.caption, fontWeight: 800, fontSize: size, lineHeight: 1.09, letterSpacing: 1, color: c, WebkitTextStroke: `${Math.round(size * 0.16)}px ${WORD_COL.ink}`, paintOrder: 'stroke fill', textShadow: `0 ${Math.round(size * 0.07)}px 0 rgba(27,22,17,0.6), 0 10px 24px rgba(0,0,0,0.35)`, whiteSpace: 'nowrap'}}>{s}</span>;
  return (
    <div data-txt-group="caption" data-cap="0.7" style={{position: 'absolute', left: 490, top: 1286, transform: `translate(-50%, -50%) scale(${k.toFixed(4)})`, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{display: 'flex', gap: 22}}>{w('NOT', WORD_COL.yellow)}{w('A')}{w('THING')}</div>
      <div style={{display: 'flex', gap: 22}}>{w('GOD')}{w('CREATED')}</div>
    </div>
  );
};
/** THAT IS SIN. The head, the shoulders and the arms of the same shadow, seen from where he stands (the side of the light, as in
    shot 29), so the shadow is upright; no person in the picture. The word lies across its shoulders while it is said. Then only the
    shadow is left: nobody made a thing there. The light round it grows; the lens comes a little nearer, once. */
const Shot31: React.FC<{t: number}> = ({t}) => {
  const near = sm(CUT[31] - 0.6, CUT[32] + 0.5, t), cam = frameExact(0, Gm(along(EYE, FALL31)), lerp(3.0, 2.76, near), 470, AXIS + 180, 18, 20, 540) as Cam3;
  return (<>
    <SinStage t={t} cam={cam} look={LOOK} seed="c31" people={[]} set={garden(t, true)}
      ground={<OnGround id="c31" cam={cam} t={t} light={0.22 + 0.24 * sm(W.not - 0.1, W.god + 0.3, t)} to={2.4} half={2.2} soft={6} fall={FALL31} />}>
      <GroundWord cam={cam} t={t} from={W.sin} until={W.not - 0.07} />
    </SinStage>
    <WholePhrase t={t} />
  </>);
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
/** A GOOD CREATURE, TURNING ITS BACK, in two pictures from the SAME side: the light stands at the picture's right in both.
    32a: Adam close, his face to the warm rays at the right, open; then his head turns from them, to the left. On "turning", a
    hard cut: 32b, wider. The rays come down behind him, on the back of his head and his shoulders; he faces the other way,
    his head goes down, and his shadow lies in front of him on grey ground. No ray is ever on the side he faces. His mouth
    stays shut. Both locked. (`flip` in 32a: the rig's own shade is then on the side away from the light.) */
const YAW32 = AXIS + 26;
/** the same garden, moved under him, so that behind him lies the open meadow and no trunk stands near the lens */
const meadow = (t: number, noTrees = false) => <group position={[-6, 0, -4]}>{garden(t, noTrees)}</group>;
/** HIS NECK AND SHOULDERS FROM THE SIDE, facing the picture's LEFT: the same flesh, tones and units as Torso. The light is behind
    him (at the right), so the shade lies on his front and the back is lit. It ends under the leaves. */
const SideTorso: React.FC<{id: string; p: PP}> = ({id, p}) => {
  const S = p.scale * HK, ink = 7.5, shape = 'M -36 -530 L -34 -478 C -38 -458, -58 -446, -72 -420 C -86 -392, -92 -350, -92 -270 L 116 -270 C 122 -330, 122 -376, 108 -408 C 98 -432, 74 -446, 66 -466 C 60 -484, 60 -506, 60 -530 Z';
  return (
    <g transform={`translate(${p.x} ${p.y}) scale(${S})`} strokeLinejoin="round" strokeLinecap="round">
      <defs><clipPath id={id}><path d={shape} /></clipPath></defs>
      <path d={shape} fill={ADAM_SKIN} />
      <g clipPath={`url(#${id})`}>
        <path d="M -140 -540 L 34 -540 C 30 -490, 6 -462, -30 -452 C -44 -430, -52 -380, -50 -260 L -140 -260 Z" fill={ADAM_SKIN_SHADE} />
        <path d="M -40 -270 C -46 -330, -44 -372, -22 -394 C 0 -414, 34 -414, 54 -394 C 74 -372, 76 -330, 72 -270" fill={ADAM_SKIN} stroke={ADAM_SKIN_SHADE} strokeWidth={7} />
      </g>
      <path d={shape} fill="none" stroke={INK} strokeWidth={ink} />
      <path d="M 70 -462 C 80 -444, 102 -432, 112 -404 C 122 -380, 122 -340, 118 -300" fill="none" stroke="#FFE2A0" strokeWidth={6} opacity={0.75} />
    </g>
  );
};
/** the light of 32b stands a little higher, so that the whole shadow, head and all, is in the picture */
const FALL32: Fall = {L: 1.3, hk: 1.05, bush: 0.6}, LOOK32 = gardenLook('grey', {key: [KEY[0], KFL / FALL32.L, KEY[2]]});
const Shot32a: React.FC<{t: number}> = ({t}) => {
  const cam = frameExact(0, [A[0], EYE, A[2]], 2.6, 775, YAW32, 1.5, 34, 470) as Cam3;
  const warm = sm(CUT[32] - 0.2, W.creature + 0.2, t), away = sm(W.creature, W.turning + 0.16, t), eyes = sm(W.creature - 0.1, W.turning - 0.12, t);
  const pa = place(cam, A), ca = collarY(pa, HK), turn = lerp(0.34, -0.3, away);
  const top = (x: number) => { const d = (x - pa.x) / pa.ppm; return ca + 0.02 * pa.ppm - 0.1 * pa.ppm * sm(0.42, 0.62, -d) + 0.07 * pa.ppm * sm(0.44, 0.7, d) + 8 * Math.sin(x * 0.016 + 1) + 6 * Math.sin(x * 0.041); };
  const people: SinP3[] = [adam(t, {flip: true, acting: [[-1, 'neutral', 0.4]], turn: -turn, pitch: lerp(-0.12, 0.16, away), tilt: lerp(3, -3, away), headOffset: [0, NECK - 16], aim: [-lerp(0.7, -0.6, eyes), lerp(-0.3, 0.3, away)]}, {dim: 0.3}, bust('c32c', ca + 200, false, turn, -476, true))];
  return (
    <SinStage t={t} cam={cam} look={LOOK} seed="c32" people={people} set={meadow(t)} close
      ground={<><Rays id="c32r" x={pa.x + 380} y={1500} ang={17} w={640} n={4} k={0.66 + 0.34 * warm} t={t} look={LOOK} color="#FBE7AE" /><Shafts id="c32s" x={pa.x + 350} y={1500} ang={17} w={680} n={5} k={0.5 + 0.5 * warm} t={t} /></>}
      over={<FigBushCover id="c32b" top={top} x0={-120} x1={1200} bottom={2000} leaf={0.17 * pa.ppm} look={LOOK} t={t} seed={5} />} />
  );
};
const Shot32b: React.FC<{t: number}> = ({t}) => {
  const cam = frameExact(0, [A[0], EYE, A[2]], 6.2, 405, YAW32, 24, 22, 650) as Cam3;
  const sink = sm(W.turning, W.him + 0.2, t), pa = place(cam, A), ca = collarY(pa, HK), b = bushAt(cam, A);
  const people: SinP3[] = [adam(t, {state: 'tunic', turned: -84, acting: [[-1, 'sad', 0.4]], pitch: lerp(0.1, 0.42, sink), headOffset: [lerp(0, -8, sink), NECK + 8 * sink], aim: [-0.5, 0.7]}, {dim: 0.3},
    (p, el) => <g>
      <defs><clipPath id="c32k"><rect x={-400} y={-400} width={1880} height={ca + 0.1 * pa.ppm + 400} /></clipPath>{/* the head ends where a head ends: round under the bearded chin, the jaw rising to the ear, short uneven locks at the nape */}
        <clipPath id="c32kh"><path transform={`translate(${p.x} ${p.y}) scale(${p.scale * HK})`} d="M -400 -1200 L -400 -500 L -140 -500 C -134 -470, -96 -462, -66 -468 C -44 -474, -18 -500, 14 -520 L 30 -520 L 36 -494 Q 42 -484 50 -480 Q 56 -490 60 -486 Q 66 -472 76 -472 Q 82 -486 88 -484 Q 98 -484 106 -496 L 400 -520 L 400 -1200 Z" /></clipPath></defs>
      <g clipPath="url(#c32k)"><SideTorso id="c32kt" p={p} /></g>
      <g clipPath="url(#c32kh)">{el}</g>
    </g>)];
  return (
    <SinStage t={t} cam={cam} look={LOOK32} seed="c32b" people={people} set={meadow(t, true)}
      ground={<>
        <OnGround id="c32g" cam={cam} t={t} light={0} soft={3} half={5} to={2.4} fall={FALL32} />
        <defs><linearGradient id="c32e" gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={pa.x + 40} y2={0}><stop offset="0" stopColor="#3E4442" stopOpacity={0.5} /><stop offset="0.7" stopColor="#3E4442" stopOpacity={0.28} /><stop offset="1" stopColor="#3E4442" stopOpacity={0} /></linearGradient></defs>
        <rect x={-10} y={-10} width={1100} height={1940} fill="url(#c32e)" />
        <Shafts id="c32t" x={pa.x + 235} y={b.y + 60} ang={21} w={470} n={4} k={1} t={t} color="#FFD06E" />
        <Shafts id="c32u" x={pa.x + 250} y={b.y + 60} ang={21} w={400} n={3} k={0.75} t={t + 2} color="#FFE9B4" />
      </>}
      over={<FigPlant id="c32p" {...b} line={ca} t={t} lit={0.7} warm={0.3} />} />
  );
};
const Shot32: React.FC<{t: number}> = ({t}) => (t < C_CUTS[0] ? <Shot32a t={t} /> : <Shot32b t={t} />);
/** the hard cut INSIDE shot 32 (seconds): the word "turning" */
export const C_CUTS: number[] = [Math.round((W.turning - 0.02) * FPS) / FPS];

/* ============================================================================================================ SHOT 33 */
/** the same leaf as it dries: its tip hooks over to one side (`c` -1..1) and one edge rolls in */
const curled = (L: number, c: number, w = 0.44) => { const a = Math.abs(c), l = w * (1 - (c < 0 ? 0.1 : 0.45) * a), r = w * (1 - (c > 0 ? 0.1 : 0.45) * a), tx = 0.4 * c; return `M 0 0 C ${f1(r * L)} ${f1(-0.22 * L)}, ${f1((r + 0.12 * c) * L)} ${f1(-0.78 * L)}, ${f1(tx * L)} ${f1(-(1 - 0.1 * a) * L)} C ${f1((-l + 0.3 * c) * L)} ${f1(-0.9 * L)}, ${f1(-l * L)} ${f1(-0.3 * L)}, 0 0 Z`; };
/** the bark of the living tree and of its cut bough: one colour */
const BARK33 = '#94876C';
const GREEN = hexMix(LOOK.leaf, '#5E8A3A', 0.72), DRY = '#8C6A42';
/** CUT WOOD, seen a little from the side: pale wood inside an uneven dark bark edge, growth rings out of the middle, one crack */
const Wood: React.FC<{x: number; y: number; rx: number; ry: number; seed: number}> = ({x, y, rx, ry, seed}) => {
  const ring = (k: number, w: number, ox = 0, oy = 0) => `M ${Array.from({length: 30}, (_, i) => { const a = (i / 30) * Math.PI * 2, q = k * (1 + w * Math.sin(a * 3 + seed) + w * 0.8 * Math.sin(a * 7 + seed * 2)); return `${f1(x + ox + Math.cos(a) * rx * q)} ${f1(y + oy + Math.sin(a) * ry * q)}`; }).join(' L ')} Z`, w = Math.max(1.4, rx * 0.055);
  return (
    <g strokeLinejoin="round">
      <path d={ring(1.1, 0.045)} fill="#4A4034" />
      <path d={ring(0.93, 0.03)} fill="#CDB588" />
      <path d={ring(0.8, 0.025, rx * 0.05, ry * 0.05)} fill="#DDC99D" />
      {[0.62, 0.43, 0.25].map((k) => <path key={k} d={ring(k, 0.04, rx * 0.1, ry * 0.1)} fill="none" stroke="#9C8054" strokeWidth={w} opacity={0.8} />)}
      <path d={`M ${f1(x + rx * 0.1)} ${f1(y + ry * 0.1)} L ${f1(x - rx * 0.3)} ${f1(y - ry * 0.3)} L ${f1(x - rx * 0.42)} ${f1(y - ry * 0.62)}`} fill="none" stroke="#6E5638" strokeWidth={w * 1.2} strokeLinecap="round" />
    </g>
  );
};
/** THE TREE THE BOUGH CAME FROM: a trunk that stands in the earth on its own roots. (x, y) = its foot, `m` px a metre.
    THE WOUND is set into the bark on the side the bough lies: a swollen torn lip of bark, the shade of that lip on the
    wood, the pale wood with its rings, and splinters where the last of it tore. */
const Trunk: React.FC<{id: string; x: number; y: number; m: number}> = ({id, x, y, m}) => {
  const half = (h: number) => 0.2 + 0.05 * Math.exp(-h / 0.5) + 0.07 * Math.exp(-h / 0.13) + 0.006 * Math.sin(h * 7), ax = (h: number) => 0.05 * h + 0.03 * Math.sin(h * 1.4), P = (a: number, h: number) => `${f1(x + a * m)} ${f1(y - h * m)}`, H = 4.6, n = 26, L: string[] = [], R: string[] = [];
  for (let i = 0; i <= n; i++) { const h = lerp(H, 0.16, i / n); L.push(P(ax(h) - half(h), h)); R.unshift(P(ax(h) + half(h), h)); }
  const body = `M ${L.join(' L ')} C ${P(-0.31, 0.1)}, ${P(-0.38, 0.05)}, ${P(-0.52, -0.01)} C ${P(-0.42, -0.05)}, ${P(-0.32, -0.02)}, ${P(-0.24, -0.02)} C ${P(-0.2, -0.05)}, ${P(-0.18, -0.09)}, ${P(-0.12, -0.14)} C ${P(-0.02, -0.13)}, ${P(0.0, -0.06)}, ${P(0.08, -0.04)} C ${P(0.2, -0.03)}, ${P(0.3, -0.07)}, ${P(0.5, -0.05)} C ${P(0.42, 0.03)}, ${P(0.34, 0.08)}, ${R[0]} L ${R.join(' L ')} Z`;
  const wh = 1.2, wx = x + (ax(wh) - 0.06) * m, wy = y - wh * m, rx = 0.1 * m, ry = 0.13 * m, ink = Math.max(3, 0.012 * m);
  const lip = (k: number, w: number, dy = 0) => `M ${Array.from({length: 26}, (_, i) => { const a = (i / 26) * Math.PI * 2, q = k * (1 + w * Math.sin(a * 5 + 1) + w * Math.sin(a * 9 + 2)); return `${f1(wx + Math.cos(a) * rx * q)} ${f1(wy + dy + Math.sin(a) * ry * q)}`; }).join(' L ')} Z`;
  return (
    <g strokeLinejoin="round">
      <defs>
        <linearGradient id={`${id}b`} gradientUnits="userSpaceOnUse" x1={x - 0.3 * m} y1={0} x2={x + 0.42 * m} y2={0}><stop offset="0" stopColor="#8F8268" /><stop offset="0.36" stopColor="#A6987A" /><stop offset="0.62" stopColor="#85785F" /><stop offset="1" stopColor="#5F5646" /></linearGradient>
        <filter id={`${id}f`} x="-40%" y="-100%" width="180%" height="300%"><feGaussianBlur stdDeviation={0.03 * m} /></filter>
        <clipPath id={`${id}c`}><path d={lip(1, 0.02)} /></clipPath>
      </defs>
      <ellipse cx={x + 0.02 * m} cy={y + 0.05 * m} rx={0.66 * m} ry={0.11 * m} fill="#0E120C" opacity={0.5} filter={`url(#${id}f)`} />
      <path d={body} fill={`url(#${id}b)`} stroke={INK} strokeWidth={ink} />
      {/* the bark: long broken furrows that follow the trunk, and run out into the roots */}
      {Array.from({length: 22}, (_, i) => { const u = -0.8 + 1.6 * h1(i * 3.3 + 1), h0 = 0.12 + 3.6 * h1(i * 5.9 + 2), l = 0.2 + 0.4 * h1(i * 2.7), q = (h: number, d = 0) => P(ax(h) + half(h) * u + d, h); if (Math.abs(ax(h0) + half(h0) * u + 0.07 - ax(wh)) < 0.17 && h0 < wh + 0.2 && h0 + l > wh - 0.22) return null; return <path key={i} d={`M ${q(h0)} Q ${q(h0 + l * 0.5, 0.012 * (i % 2 ? 1 : -1))} ${q(h0 + l)}`} fill="none" stroke={i % 3 ? '#5B5141' : '#BDAF90'} strokeWidth={0.012 * m} strokeLinecap="round" opacity={0.75} />; })}
      {[`M ${P(-0.2, 0.22)} Q ${P(-0.25, 0.08)} ${P(-0.4, 0.02)}`, `M ${P(-0.06, 0.24)} Q ${P(-0.08, 0.06)} ${P(-0.12, -0.07)}`, `M ${P(0.14, 0.24)} Q ${P(0.18, 0.08)} ${P(0.36, -0.01)}`].map((d, i) => <path key={i} d={d} fill="none" stroke="#5B5141" strokeWidth={0.013 * m} strokeLinecap="round" opacity={0.8} />)}
      {/* the wound */}
      <path d={lip(1.42, 0.05, 0.01 * m)} fill="#7A6E57" stroke="#4A4034" strokeWidth={ink * 0.7} />
      <path d={lip(1.24, 0.045)} fill="#B3A485" />
      <Wood x={wx} y={wy} rx={rx} ry={ry} seed={4} />
      <g clipPath={`url(#${id}c)`}><path d={`M ${f1(wx - rx * 1.3)} ${f1(wy - ry * 1.3)} H ${f1(wx + rx * 1.3)} V ${f1(wy - ry * 0.3)} Q ${f1(wx + rx * 0.2)} ${f1(wy - ry * 0.95)} ${f1(wx - rx * 0.62)} ${f1(wy + ry * 0.2)} L ${f1(wx - rx * 1.3)} ${f1(wy + ry * 0.5)} Z`} fill="#2A2216" opacity={0.26} /></g>
    </g>
  );
};
/** the green crown of that tree hanging in at the top of the picture, lower at the right: it is alive */
const Hanging: React.FC<{t: number; dy: number}> = ({t, dy}) => {
  const lv: {x: number; y: number; k: number; i: number}[] = [];
  for (let c = 0; c < 17; c++) for (let r = 0; r < 14; r++) { const i = c * 14 + r, x = 470 + c * 42 + (h1(i * 3.1) - 0.5) * 40 + (r % 2) * 20, y = dy - 60 + r * 46 + (h1(i * 7.3) - 0.5) * 34, low = dy + 40 + 60 * Math.sin(c * 0.9) + 560 * Math.pow(c01((x - 900) / 130), 0.6); if (y < low) lv.push({x, y, k: h1(i * 5.1), i}); }
  return <g>{lv.sort((a, b) => b.y - a.y).map(({x, y, k, i}) => <OvalLeaf key={i} x={x} y={y - 40} L={78 + 30 * k} rot={180 + (k - 0.5) * 96 + Math.sin(t * 1.2 + i) * 3} fill={hexMix(GREEN, i % 3 ? '#34502A' : '#7E9A46', 0.2 + 0.3 * k)} vein={hexMix(GREEN, '#FFFFFF', 0.25)} ink={3.6} />)}</g>;
};
/** the near grass, down to the bottom of the picture: tufts that stand in dark ground, bigger as they come nearer */
const NearGrass: React.FC<{y0: number; t: number}> = ({y0, t}) => {
  const rows: React.ReactNode[] = []; let y = y0;
  for (let r = 0; r < 12 && y < 2080; r++) { const h = 74 + r * 17, sp = h * 0.42, n = Math.ceil(1200 / sp) + 1; for (let i = 0; i < n; i++) { const k = r * 101 + i * 7; rows.push(<Tuft key={k} x={-60 + (i + (h1(k) - 0.5) * 0.7 + (r % 2) * 0.5) * sp} y={y + (h1(k + 2) - 0.5) * h * 0.3} h={h * (0.8 + 0.5 * h1(k + 5))} k={k} t={t} tone={-0.1 - 0.008 * r} />); } y += h * 0.5; }
  return <g><defs><linearGradient id="c33n" gradientUnits="userSpaceOnUse" x1={0} y1={y0 - 30} x2={0} y2={y0 + 130}><stop offset="0" stopColor="#5F675B" stopOpacity={0} /><stop offset="0.5" stopColor="#5F675B" /><stop offset="1" stopColor="#4E564C" /></linearGradient></defs><rect x={-10} y={y0 - 30} width={1100} height={2000} fill="url(#c33n)" />{rows}</g>;
};
/** A CUT BOUGH on the ground: cut clean across (the pale face is its near end, at (x, y) px), lying toward `dir` (1 =
    picture right, -1 = left). `s` px per metre. `wither` 0..1: the leaves go from green to a dry grey and curl, from the TIP
    inward. No blade and nobody cutting is ever in the picture. */
const Bough: React.FC<{x: number; y: number; s: number; wither: number; dir?: 1 | -1; rot?: number; squash?: number; len?: number; thick?: number; leaf?: number}> = ({x, y, s, wither, dir = 1, rot = -5, squash = 1, len = 1.5, thick = 1, leaf = 0.25}) => {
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
  const L = leaf * s;
  return (
    <g transform={`translate(${f1(x)} ${f1(y)}) scale(${dir} ${squash.toFixed(3)}) rotate(${rot})`}>
      <ellipse cx={0.5 * LEN * s} cy={0.1 * s} rx={0.57 * LEN * s} ry={0.11 * s} fill="#0E120C" opacity={0.3} />
      {twigs.map((w, i) => <g key={i}><path d={`M ${f1(w.b[0])} ${f1(w.b[1])} L ${f1(w.e[0])} ${f1(w.e[1])}`} stroke={INK} strokeWidth={0.03 * s} strokeLinecap="round" /><path d={`M ${f1(w.b[0])} ${f1(w.b[1])} L ${f1(w.e[0])} ${f1(w.e[1])}`} stroke={BARK33} strokeWidth={0.016 * s} strokeLinecap="round" /></g>)}
      <path d={`M ${upS.join(' L ')} L ${dnS.join(' L ')} Z`} fill={BARK33} stroke={INK} strokeWidth={Math.max(3.5, 0.012 * s)} strokeLinejoin="round" />
      <path d={`M ${f1(0.08 * LEN * s)} ${f1(-0.022 * s)} Q ${f1(0.47 * LEN * s)} ${f1(-0.16 * s)} ${f1(0.87 * LEN * s)} ${f1(-0.085 * s)}`} fill="none" stroke={hexMix(BARK33, '#FFFFFF', 0.3)} strokeWidth={0.008 * s} strokeLinecap="round" opacity={0.7} />
      {leaves.map((lf, i) => { const k = c01((wither - (1 - lf.u) * 0.78) / 0.3), col = hexMix(GREEN, DRY, k), sg = lf.th < 0 ? -1 : 1; return (
        <g key={i} transform={`translate(${f1(lf.p[0])} ${f1(lf.p[1])}) rotate(${(lf.th + 90 + sg * 30 * k).toFixed(1)}) scale(${(1 - 0.38 * k).toFixed(3)} ${(1 - 0.14 * k).toFixed(3)})`}>
          <path d={curled(L * (0.85 + 0.3 * h1(lf.k)), sg * k)} fill={col} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <path d={`M 0 ${f1(-0.08 * L)} Q ${f1(-0.06 * sg * k * L)} ${f1(-0.5 * L)} ${f1(0.24 * sg * k * L)} ${f1(-(0.8 - 0.04 * k) * L)}`} stroke={hexMix(col, '#FFFFFF', 0.28)} strokeWidth={2.5} strokeLinecap="round" opacity={0.7} />
        </g>); })}
      {/* the cut end, the pair of the wound on the trunk: the same pale wood, the same rings, the bark round it */}
      <g transform={`scale(1 ${(1 / squash).toFixed(3)})`}><Wood x={-0.006 * s} y={0} rx={0.045 * s * thick} ry={0.064 * s * thick} seed={4} /></g>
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
/** SHOT 33 stands a few steps from the other four, in the lit strip of the garden. A33 = Adam there; TREE33 = the foot of the
    tree the bough was cut from, between the light and him; BOUGH33 = the bough's cut end, under the wound. */
const TREE33: V3 = [-0.66, 0, -1.05], A33: V3 = [1.6, 0, 6], BOUGH33: V3 = [-0.13, 0.02, -0.9];
/** THE CUT BRANCH. From the light's side. The bough lies on the bare earth at the foot of its tree, its pale cut under the wound
    it left; the trunk stands lit on the right with green on it; Adam's turned back is small beyond, in grey. The lens comes
    down slowly, once (his head keeps its place; the ground and the trunk move). */
const Shot33: React.FC<{t: number}> = ({t}) => {
  const u = c01((t - CUT[33]) / (CUT[34] - CUT[33])), down = 0.5 * u + 0.5 * ease(u);
  const camOf = (el: number) => frameExact(0, [A33[0], -BODY.top / 400 * HK, A33[2]], 12, 592, AXIS + 180 + 1.5, el, 46, 250) as Cam3;
  const cam = mixCam(camOf(7.6), camOf(5.8), down);
  const pa = place(cam, A33), by = backY(pa), b = bushAt(cam, A33);
  const wither = lerp(0.06, 1.12, sm(W.death + 0.15, CUT[34] - 0.1, t));
  const pb = place(cam, BOUGH33), base = place(cam, TREE33), m = base.ppm, grassY = base.y + 0.36 * m;
  const people: SinP3[] = [{id: 'adam', pos: A33, height: 1.8 * HK, dim: 0.55, shade: true,
    draw: (p) => bust('c33c', by + 0.1 * pa.ppm, true)(p, <Adam state="leaves" back {...p} t={t} seed={3} {...HANGING} tilt={-3} headOffset={[-2, NECK + 5]} />)}];
  // the bare earth round the foot of the tree: an uneven edge, solid, with grass standing along its far side
  const earthY = (x: number) => base.y - 0.26 * m + 9 * Math.sin(x * 0.011 + 1) + 6 * Math.sin(x * 0.027), far = Array.from({length: 30}, (_, i) => { const x = -60 + i * 41; return [x, earthY(x)] as Pt; });
  return (
    <SinStage t={t} cam={cam} look={LOOK} seed="c33" people={people} set={garden(t)}
      ground={<>
        <Rays id="c33r" x={base.x - 60} y={base.y + 20} ang={-12} w={430} n={3} k={0.8} len={1700} t={t} look={LOOK} color="#FBE7AE" />
      </>}
      over={<>
        <FigPlant id="c33b" {...b} line={by} t={t} flip={-1} lit={0.3} />
        <defs><linearGradient id="c33e" gradientUnits="userSpaceOnUse" x1={0} y1={base.y - 0.3 * m} x2={0} y2={base.y + 0.5 * m}><stop offset="0" stopColor="#A9A693" /><stop offset="1" stopColor="#8E8A76" /></linearGradient></defs>
        <path d={`M ${far.map(([x, y]) => `${f1(x)} ${f1(y)}`).join(' L ')} L 1140 1980 L -60 1980 Z`} fill="url(#c33e)" />
        {Array.from({length: 26}, (_, i) => { const x = -20 + 1120 * h1(i * 4.7), y = base.y + (-0.16 + 0.5 * h1(i * 8.3)) * m; return <ellipse key={i} cx={x} cy={y} rx={24 + 60 * h1(i * 2.1)} ry={3 + 6 * h1(i * 6.1)} fill={i % 2 ? '#6F6B59' : '#C2BEA8'} opacity={0.28} />; })}
        {far.filter((_, i) => i % 1 === 0).map(([x, y], i) => <Tuft key={i} x={x + 20 * h1(i)} y={y + 6 + 8 * h1(i * 3)} h={m * (0.12 + 0.14 * h1(i * 5.3))} k={i * 3 + 2} t={t} />)}
        <Hanging t={t} dy={(base.y - 1131) * 0.4} />
        <Trunk id="c33t" x={base.x} y={base.y} m={m} />
        <Sprig x={base.x - 0.13 * m} y={base.y - 1.66 * m} s={m * 0.95} t={t} dir={-1} />
        <Bough x={pb.x} y={pb.y} s={pb.ppm} wither={wither} dir={-1} rot={-3} len={1.6} squash={0.92} thick={1.5} leaf={0.31} />
        {[-0.44, -0.26, 0.02, 0.24, 0.47].map((a, i) => <Tuft key={`r${i}`} x={base.x + a * m} y={base.y + (0.09 + 0.06 * h1(i * 3)) * m} h={m * (0.14 + 0.07 * h1(i))} k={i * 11 + 4} t={t} />)}
        <NearGrass y0={grassY + 30} t={t} />
      </>} />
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
