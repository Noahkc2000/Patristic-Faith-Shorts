/* "sin", SHOTS 4 TO 12 (9.77 to 32.97 s): the "very good" garden before the fall. Brief: docs/sin/build_brief.md; notes for the
   assembler: docs/sin/build_notes_A.md. One export, SinShotsA: it draws each shot on its own frames and nothing outside them.
   No captions, no sound, no headline here (the assembly adds them). The only words are the small GENESIS 2:17 of shot 9.

   What these nine shots plant for the rest of the video:
     - GOD IS THE LIGHT: broad gold rays from the UPPER RIGHT of the picture in every shot. The two face them and are lit by them.
     - THE SHADOW (Chekhov's prop) is short, soft and BEHIND them (shot 4), and there is none between them (shot 7).
     - THE ONE TREE stands apart, darker, unguarded; two trodden ways lie open, one into the rays and one to the tree (11, 12).
   Before the eating the two are only seen from the collarbone up from the front (a 2D cover drawn AFTER them, its edge taken
   from the rig's own collar line) or from behind in tall grass to the shoulder blades.
   Every time comes from a spoken word (sinTimes `at`). Nothing here uses Math.random; nothing living moves in a straight line. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FPS} from '../theme';
import {frameExact} from '../engine/camera/CameraStd';
import type {Cam3} from '../engine/camera/Lens';
import {projectPoint} from '../engine/camera/Lens';
import type {V3} from '../engine/Stylized3DEnvironment';
import {Label} from '../engine/words/WordsKit';
import {CUT, at, shotFrames} from './sinTimes';
import {drawTrueHand, poseAt} from '../characters/HandModel';
import {ADAM_BODY, ADAM_SKIN, ADAM_SKIN_SHADE, Adam, BODY, EVE_BODY, Eve, FIT, collarY, rigToPx} from './SinCast';
import {BRANCH_TIP, EVE_AT_TREE, FruitBranch, Garden, GardenLook, GardenTree, INK, LeafCover, OvalLeaf, PP, Rays, SinP3, SinStage, branchPose, c01, ease, gardenLook, groundH, lerp, mixCam, place} from './SinWorld';
import {HandShot, handCam} from './SinOpen';

/* ============================================================================================================ times and helpers */
/** the spoken words the nine shots act on (seconds) */
const W = {
  lose: at('lose'), life: at('life', 11.5), death: at('death', 12), walking: at('walking'), garden: at('garden', 14), very: at('very', 16), good: at('good', 17),
  shame: at('shame'), hiding: at('hiding'), shadow: at('shadow', 19.5), between: at('between'), warning: at('warning'), tree: at('tree', 23), you: at('you', 24),
  surely: at('surely'), trap: at('trap'), no: at('No', 26.5), refuse: at('refuse'), isnt: at('isn\'t'), oneWay: at('one way', 31), say: at('say', 32),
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
const yOf = (p: object) => (p as {y?: number}).y ?? 0, scaleOf = (p: object) => (p as {scale?: number}).scale ?? 1;
const eyes = (x: number, y: number) => ({aim: [x, y]} as never as object);

/* ============================================================================================================ 2D pieces of this file */
/** one grass blade: a pointed leaf from its foot (x, y), `L` long, leaning `a` radians (positive = to the right) */
const bladeD = (x: number, y: number, L: number, w: number, a: number) => {
  const tx = x + Math.sin(a) * L, ty = y - Math.cos(a) * L, mx = x + Math.sin(a * 0.4) * L * 0.5, my = y - L * 0.55;
  return `M ${fx1(x - w)} ${fx1(y)} Q ${fx1(mx - w * 0.6)} ${fx1(my)} ${fx1(tx)} ${fx1(ty)} Q ${fx1(mx + w * 0.6)} ${fx1(my)} ${fx1(x + w)} ${fx1(y)} Z`;
};
/** TALL GRASS IN FRONT OF A BODY: a FRINGE of inked blades along its top, and a QUIET body under it. Everything from `top`
    down is SOLID. No tip rises more than `rise` px above `top` (a number, or a function of x: low under a chin, the grass's
    true height away from a face). `fringe` px = how deep the inked blades go (120 to 160): below it no blade has an outline,
    the blades are large and close in tone, and the green darkens gently to the bottom, so the eye passes over it and words
    lie on it cleanly. `bow(x, y)` adds degrees of lean (the grass bows where the light or the wind passes). `shift` px slides
    the blades sideways, the near rows more (a camera that moves past them). Same blade and colours as SinWorld's GrassCover. */
const TallGrass: React.FC<{id: string; top: Fx; rise?: Fx; bottom?: number; x0?: number; x1?: number; blade?: number; dense?: number; look: GardenLook; t: number; seed?: number;
  wind?: number; bow?: (x: number, y: number) => number; tones?: [string, string, string]; shift?: number; glow?: number; count?: number; fringe?: number}> =
({id, top, rise = 60, bottom = 1980, x0 = -60, x1 = 1140, blade: B = 150, dense = 1, look, t, seed = 1, wind = 3, bow, tones, shift = 0, glow = 0, count, fringe = 140}) => {
  // `count`: the blade size the NUMBER of blades is worked out from. A camera that moves changes `blade` a little every frame;
  // the number of blades in a row must not change with it, or the whole row jumps to new places in one frame.
  const Bc = count ?? B, tn = tones ?? look.blade, N = 36, span = x1 - x0, xs = Array.from({length: N + 1}, (_, i) => lerp(x0, x1, i / N));
  const yMin = Math.min(...xs.map((x) => fxAt(top, x))), yQ = yMin + fringe * 0.7, cTop = hexMix(hexMix(tn[0], tn[1], 0.62), '#F4EDA8', glow * 0.1), cBot = hexMix(tn[0], '#10281A', 0.5);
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
      inked.push(<path key={`${r}-${i}`} d={bladeD(x, y0, L, B * (0.05 + 0.035 * h1(k + 3)), a)} fill={glow > 0 ? hexMix(tn[tone], '#F4EDA8', glow * (0.34 - r * 0.1)) : tn[tone]} stroke={ink} strokeWidth={sw} strokeLinejoin="round" />);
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
      quiet.push(<path key={`q${r}-${i}`} d={bladeD(x, y0, L, Br * (0.06 + 0.04 * h1(k + 3)), a)} fill={hexMix(c, h1(k + 5) > 0.5 ? tn[2] : '#0A1E10', 0.05 + 0.06 * h1(k + 7))} />);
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
/** THE SHORT, SOFT SHADOW of one of the two, lying toward the lens on the tops of the grass they stand in (Chekhov's prop, as it
    is BEFORE: short, soft, behind them). The plain shape of shoulders and a head, the head nearest to us; the grass's own
    green about a fifth darker, never black. (x, y) = the middle of the shoulders where the body meets the grass; `w` = the
    head's width in px; `len` px long; `skew` = how far it leans sideways for each px it runs (the light is at the upper right). */
const BackShadow: React.FC<{id: string; x: number; y: number; w: number; len: number; skew?: number; dark?: number}> = ({id, x, y, w, len, skew = -0.3, dark = 0.34}) => {
  const at = (u: number, v: number) => `${fx1(x + u * w + skew * v * len)} ${fx1(y + v * len)}`;
  // the shoulders (a wide flat top that slopes in), the neck, then the head: one outline, so the three never read as separate patches
  const d = `M ${at(-1.18, 0)} L ${at(1.18, 0)} C ${at(1.2, 0.2)} ${at(0.34, 0.2)} ${at(0.25, 0.36)} L ${at(0.25, 0.46)} C ${at(0.62, 0.5)} ${at(0.62, 1)} ${at(0, 1)} C ${at(-0.62, 1)} ${at(-0.62, 0.5)} ${at(-0.25, 0.46)} L ${at(-0.25, 0.36)} C ${at(-0.34, 0.2)} ${at(-1.2, 0.2)} ${at(-1.18, 0)} Z`;
  return (
    <g opacity={dark}>
      <defs><filter id={`${id}f`} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation={Math.max(3.5, w * 0.016)} /></filter></defs>
      <path d={d} fill="#0C2412" filter={`url(#${id}f)`} />
    </g>
  );
};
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
const FORK_AT: P2 = [3.5, 9], WAY_IN = bez([2.6, 26], [4.2, 16], FORK_AT), WAY_TREE = bez(FORK_AT, [2.5, 5.0], [0.55, 1.45]), WAY_RAYS = bez(FORK_AT, [5.4, 4.4], [8.2, -1.6]);
const wayD = (cam: Cam3, pts: P2[], half: number) => {
  const L: string[] = [], R: string[] = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], dl = Math.hypot(dx, dz) || 1, nx = -dz / dl, nz = dx / dl, wob = 1 + 0.1 * Math.sin(i * 0.55 + pts[0][0]);
    const l = projectPoint(cam, [pts[i][0] + nx * half * wob, 0.03, pts[i][1] + nz * half * wob]), r = projectPoint(cam, [pts[i][0] - nx * half * (2 - wob), 0.03, pts[i][1] - nz * half * (2 - wob)]);
    if (l.depth < 0.4 || r.depth < 0.4) continue;
    L.push(`${fx1(l.x)} ${fx1(l.y)}`); R.unshift(`${fx1(r.x)} ${fx1(r.y)}`);
  }
  return L.length < 2 ? '' : `M ${L.join(' L ')} L ${R.join(' L ')} Z`;
};
const Ways: React.FC<{id: string; cam: Cam3; look: GardenLook; half?: number; k?: number; lit?: number}> = ({id, cam, look, half = 1.05, k = 1, lit = 0}) => {
  const col = hexMix(look.path, '#EFE4AE', 0.5), d = [WAY_IN, WAY_TREE, WAY_RAYS].map((w) => wayD(cam, w, half)).join(' '), d2 = [WAY_IN, WAY_TREE, WAY_RAYS].map((w) => wayD(cam, w, half * 0.5)).join(' ');
  return (
    <g opacity={k}>
      <defs><filter id={`${id}a`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={5} /></filter><filter id={`${id}b`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={11} /></filter></defs>
      <path d={[WAY_IN, WAY_TREE, WAY_RAYS].map((w) => wayD(cam, w, half * 1.22)).join(' ')} fill={hexMix(look.grass, '#2E4A1E', 0.45)} opacity={0.4} filter={`url(#${id}b)`} />
      <path d={d} fill={col} filter={`url(#${id}a)`} />
      <path d={d2} fill={hexMix(col, '#FFF8DC', 0.5 + 0.3 * lit)} opacity={0.75} filter={`url(#${id}b)`} />
    </g>
  );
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
/** WATER lying in the meadow: a pale band that holds the sky, darker grass at its banks, and small glints that come and go */
const Stream: React.FC<{id: string; cam: Cam3; pts: P2[]; half?: number; t: number}> = ({id, cam, pts, half = 0.5, t}) => (
  <g>
    <defs><filter id={`${id}a`} x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation={3} /></filter><filter id={`${id}b`} x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation={7} /></filter></defs>
    <path d={ribbonD(cam, pts, half * 1.5)} fill="#3C6430" opacity={0.55} filter={`url(#${id}b)`} />
    <path d={ribbonD(cam, pts, half)} fill="#BFDCD2" stroke="#56806A" strokeWidth={2} strokeLinejoin="round" />
    <path d={ribbonD(cam, pts, half * 0.55)} fill="#F4F6DE" opacity={0.9} filter={`url(#${id}a)`} />
    {pts.map((q, i) => { const g = projectPoint(cam, [q[0], groundH(q[0], q[1]) + 0.05, q[1]]), g1 = projectPoint(cam, [q[0], groundH(q[0], q[1]) + 1.05, q[1]]), s = Math.abs(g.y - g1.y), tw = Math.max(0, Math.sin(t * 2.6 + i * 2.1)) ** 2;
      return g.depth < 0.5 || i % 2 === 0 ? null : <ellipse key={i} cx={g.x + (h1(i * 3.1) - 0.5) * half * s * 0.8} cy={g.y} rx={Math.max(5, 0.2 * s)} ry={Math.max(1.6, 0.022 * s)} fill="#FFFFFF" opacity={0.25 + 0.75 * tw} />; })}
  </g>
);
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
    look at. Their two SHORT, SOFT shadows lie behind them, toward us, on the grass. On "lose" both lift their heads a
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
    {id: 'adam', pos: A4, height: ADAM_H, dim: 0.5, draw: (p) => <Adam state="bare" back {...p} t={t + 1.7} seed={3} tilt={-3 * answer} headOffset={[-2 * answer, -5 * lift]} {...calm} />},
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
        <Stream id="st4" cam={cam} pts={STREAM4} t={t} />
        <LightPool id="lp4" x={land.x} y={land.y} rx={3.0 * land.ppm} ry={0.85 * land.ppm} k={0.85} />
        <Blossoms cam={cam} n={44} x={[1.5, 11]} z={[-14, -1.2]} seed={4} t={t} />
        <Clumps cam={cam} look={look} t={t} seed={4} n={70} x={[2.4, 9.8]} z={[0.4, 4.6]} skip={(x) => x > 4.9 && x < 7.2} />
        <Beams id="r4" x={land.x + lerp(-60, 50, ease(u))} y={land.y + 16} ang={22} w={4.6 * land.ppm} n={6} k={1} t={t} blur={18} paint={0.85} tint="#F7BC3C" foot={0.93} />
        {bu > 0 && bu < 1 && <Bird x={lerp(210, 1000, bu)} y={330 - 70 * Math.sin(bu * Math.PI) + 14 * Math.sin(bu * 9)} s={84} f={t * 34} rot={-8 + 14 * bu} />}
        {/* at the first frame two birds go up out of the grass beside them and fly into the rays (the garden is alive, and it too turns to the light) */}
        {[0, 1].map((i) => { const b = c01((t - (CUT[4] + 0.05 + i * 0.22)) / 1.9), e = 1 - Math.pow(1 - b, 1.7); return b > 0 && b < 1 ? <Bird key={`up${i}`} x={lerp(900 - i * 90, 1180, e)} y={lerp(1060 + i * 20, 240 + i * 60, e) - 70 * Math.sin(Math.PI * e)} s={96 - i * 14} f={t * 30 + i * 2} rot={-38 + 22 * e} /> : null; })}
      </>}
      over={<>
        <TallGrass id="g4" top={topLine} rise={0.2 * pe.ppm} blade={0.36 * pe.ppm} count={0.36 * place(cam0, E4).ppm} look={look} t={t} seed={4} glow={0.9} bow={gust} fringe={120} />
        {/* the shadow (Chekhov's prop) as it is BEFORE: short, soft, behind them, on the grass: two plain shapes, a head and shoulders each */}
        <BackShadow id="s4e" x={pe.x - 26} y={ge + 88} w={hw * EVE_BODY.heightK * 1.1} len={0.5 * pe.ppm} />
        <BackShadow id="s4a" x={pa.x - 26} y={ga + 88} w={hw * ADAM_BODY.heightK} len={0.52 * pa.ppm} />
        <Rays id="r4o" x={760} y={1980} ang={22} w={1300} n={5} k={0.3} t={t} look={look} clip={[-60, Math.min(ge, ga) + 60, 1140, 1980]} blur={44} />
      </>} />
  );
};

/* ============================================================================================================ shot 5: God walking */
const EYE5: V3 = [6.3, 1.56, 6.0];
const from5 = (deg: number, dist: number, y = 0): V3 => [EYE5[0] + dist * Math.sin((deg * Math.PI) / 180), y, EYE5[2] - dist * Math.cos((deg * Math.PI) / 180)];
/** WHAT THE TWO SEE (Adam's eyes): the broad gold rays MOVE between the trunks, toward us. "God walking in the garden" is light
    that moves: never a figure, never a footprint. On "walking" the rays pass behind a trunk (its lit edge changes side); the
    grass bows where they pass; on "garden" the nearest ray reaches us and the whole picture warms.
    Camera: his eyes follow the light (a slow pan to the right and a little up). */
const Shot5: React.FC<{t: number}> = ({t}) => {
  const u = c01((t - CUT[5]) / (CUT[6] - CUT[5])), look = gardenLook('morning', {key: KEY_AHEAD}), k = drift(u);
  const cam: Cam3 = {pos: EYE5, target: lerp3(from5(-6.5, 10, 1.3), from5(-3, 10, 1.75), k), fov: 42};
  // the rays' foot on the ground: an unhurried glide, a little faster in the middle, with a slow breath sideways
  const kr = 0.3 * u + 0.7 * ease(u), ray = from5(lerp(-15, -3.2, kr) + 0.4 * Math.sin(t * 1.4), lerp(10.5, 5.4, kr)), q = place(cam, ray);
  const T1 = from5(-9.2, 7.2), T2 = from5(2.6, 9), T3 = from5(-19.5, 5), q1 = place(cam, T1), q2 = place(cam, T2), q3 = place(cam, T3);
  const side1 = Math.max(-1, Math.min(1, (q.x - q1.x) / 160)), near = sm(W.garden - 0.25, CUT[6] + 0.1, t);
  const bowAt = (x: number, z: number) => { const dx = x - ray[0], dz = z - ray[2], d2 = dx * dx + dz * dz; return (dx >= 0 ? 1 : -1) * 34 * Math.exp(-d2 / 2.6); };
  const front = (x: number) => { const dx = x - (q.x + 40); return (dx >= 0 ? 1 : -1) * 26 * Math.exp(-(dx * dx) / (2 * 330 * 330)) * (0.35 + 0.65 * kr); };
  return (
    <SinStage t={t} cam={cam} look={look} seed="sA5" people={[]} clear={[[5.6, 1.5, 5], [4.5, -3, 3.2]]}
      ground={<>
        <LightPool id="lp5" x={q.x} y={q.y} rx={1.7 * q.ppm} ry={0.24 * q.ppm} k={0.9} />
        <Clumps cam={cam} look={look} t={t} seed={9} n={200} x={[0.5, 9.5]} z={[-6, 2.6]} bow={bowAt} h={0.9} />
        <Beams id="r5" x={q.x} y={q.y + 0.05 * q.ppm} ang={17} w={2.5 * q.ppm} n={5} k={1 - 0.2 * near} t={t} blur={Math.max(22, q.ppm * 0.06)} paint={0.6 + 0.25 * near} tint={hexMix('#FFD45C', '#F0A92C', near)} />
        <Trunk2D id="tk2" x={q2.x} y={q2.y} s={q2.ppm} look={look} rim={-0.3 - 0.6 * kr} seed={5} w={0.17} t={t} />
        <Trunk2D id="tk1" x={q1.x} y={q1.y} s={q1.ppm} look={look} rim={side1} seed={2} t={t} />
        <Trunk2D id="tk3" x={q3.x} y={q3.y} s={q3.ppm} look={look} rim={0.5 + 0.4 * kr} seed={8} w={0.22} t={t} />
      </>}
      over={<>
        <TallGrass id="g5" top={1540} rise={150} blade={170} look={look} t={t} seed={7} bow={(x) => front(x)} glow={0.5 + 0.5 * near} />
        {/* the light reaches us: by "garden" the picture is DEEP GOLD (soft light keeps the darks dark, so nothing turns to fog) */}
        <rect x={-40} y={-40} width={1160} height={2000} fill="#F5AA2E" opacity={0.8 * near} style={{mixBlendMode: 'soft-light'}} />
        <rect x={-40} y={-40} width={1160} height={2000} fill="#E8A020" opacity={0.1 * near} />
        <Beams id="r5n" x={q.x + 60} y={2060} ang={17} w={lerp(700, 1250, near)} n={3} k={0.24 * near} t={t} blur={60} len={2800} paint={0.3} tint="#F0A92C" />
      </>} />
  );
};

/* ============================================================================================================ shots 6 and 7: the two faces */
type Pl = PP & {ppm: number};
/** how far (px) the tips of the grass may stand above its solid edge, `d` rig units from the middle of a face. Measured on
    full-size stills: the drawn chin ends only about 8 units above the collarbone, and the jaw rises from there to the cheek
    (28 units up at 75 from the middle, 55 at 90). So the tips are very low under the chin and the jaw (no tip ever crosses
    a chin or a mouth), a little higher beside the cheek, and at the grass's true height away from the face. */
const tipRise = (d: number, un: number, far: number) => lerp(lerp(7 * un, 16 * un, sm(55, 80, d)), far, sm(118, 215, d));
/** beside a neck the SOLID edge stands a little higher than the collarbone, so the top of a shoulder is never seen */
const neckBump = (d: number, un: number) => 13 * un * sm(58, 80, d);
/** Adam's beard hangs to 36 units above his collarbone and the neck under it is drawn dark: with the grass at the collarbone
    a black bar and a strip of chest showed under the beard. For him the solid edge rises to the beard's lower edge (30 units,
    the tips reach it), and beside the neck it stays above the top line of his shoulders (17 units) */
const beardBump = (d: number, un: number) => un * lerp(30, 21, sm(85, 120, d));
/** the tall grass in front of two faces: solid from each one's own collarbone (a little higher beside each neck) */
const faceCover = (pa: Pl, pe: Pl) => {
  const ua = pa.scale * ADAM_BODY.heightK, ue = pe.scale * EVE_BODY.heightK, ca = collarY(pa, ADAM_BODY.heightK), ce = collarY(pe, EVE_BODY.heightK);
  const l = pa.x < pe.x ? {x: pa.x, y: ca} : {x: pe.x, y: ce}, r = pa.x < pe.x ? {x: pe.x, y: ce} : {x: pa.x, y: ca};
  // each one's own rise of the edge beside the neck; between the two it passes smoothly from his to hers
  const top = (x: number) => lerp(l.y, r.y, ease((x - l.x - 60) / (r.x - l.x - 120))) - lerp(beardBump(Math.abs(x - pa.x) / ua, ua), neckBump(Math.abs(x - pe.x) / ue, ue), sm(0.35, 0.65, (x - pa.x) / (pe.x - pa.x)));
  const rise = (x: number) => Math.min(tipRise(Math.abs(x - pa.x) / ua, ua, 0.2 * pa.ppm), tipRise(Math.abs(x - pe.x) / ue, ue, 0.2 * pe.ppm));
  return {top, rise};
};
const RAY_ANG = 24, rayTan = Math.tan((RAY_ANG * Math.PI) / 180);
const E6: V3 = [6.0, 0, 6.0];
/** the tall grass in front of ONE near face: solid from her collarbone (a little higher beside her neck), its tips low under
    her chin and her jaw, and at the grass's true height away from her */
const soloCover = (p: Pl, hk: number) => {
  const un = p.scale * hk, c = collarY(p, hk);
  return {top: (x: number) => c - neckBump(Math.abs(x - p.x) / un, un), rise: (x: number) => tipRise(Math.abs(x - p.x) / un, un, 0.15 * p.ppm)};
};
/** EVE ALONE, CLOSE, LIT AND AT REST (the face of frame 0, with nothing to fear): collarbone up in the tall grass, turned to the
    light, her eyes raised into the glow. The rays come down beside her from the upper right. On "very" her eyes close for
    one breath in the warmth and open again. (Adam is in the next shot.)
    Camera: a slow drift round her (the garden slides behind her); no push. */
const Shot6: React.FC<{t: number}> = ({t}) => {
  const u = c01((t - CUT[6]) / (CUT[7] - CUT[6])), look = gardenLook('morning'), k = drift(u);
  const camAt = (kk: number) => frameExact(0, [E6[0], EVE_EYE, E6[2]], lerp(2.3, 2.2, kk), 815, lerp(-3, -1.4, kk), 0, 30, 500) as Cam3, cam = camAt(k), cam0 = camAt(0);
  const shut = sm(W.very - 0.14, W.very + 0.1, t) * (1 - sm(W.good + 0.12, W.good + 0.42, t)), warm = sm(W.very - 0.2, W.good + 0.3, t);
  const pe = place(cam, E6), cv = soloCover(pe, EVE_BODY.heightK), line = collarY(pe, EVE_BODY.heightK);
  const people: SinP3[] = [
    {id: 'eve', pos: E6, height: EVE_H, dim: 0.28 - 0.26 * warm, draw: (p) => <Eve state="bare" {...p} t={t} seed={12} turn={0.2} pitch={-0.28 - 0.08 * shut} tilt={2 + 1.5 * shut} headOffset={[0, -3 * shut]} eyesClosed={shut} hairRim={0.5 + 0.5 * warm} {...eyes(0.55, -0.85)} {...calm} />},
  ];
  return (
    <SinStage t={t} cam={cam} look={look} seed="sA6" close people={people}
      ground={<>
        {/* she stands IN the light that shot 5 ended on: the garden behind her is still gold (under the people, so her skin
            keeps its colour). Shot 7 is the plain green morning again, so the cut to the two of them is a change of colour too */}
        <rect x={-40} y={-40} width={1160} height={2000} fill="#F5AA2E" opacity={0.74} style={{mixBlendMode: 'soft-light'}} />
        <rect x={-40} y={-40} width={1160} height={2000} fill="#F2B43C" opacity={0.1} />
        <Beams id="r6" x={pe.x + 250} y={line + 40} ang={RAY_ANG} w={860} n={6} k={0.8 + 0.2 * warm} t={t} blur={22} tint="#FBC748" />
      </>}
      over={<>
        <TallGrass id="g6" top={cv.top} rise={cv.rise} blade={0.36 * pe.ppm} count={0.36 * place(cam0, E6).ppm} look={look} t={t} seed={6} glow={1} fringe={150}
          tones={[hexMix(look.blade[0], '#C9A63A', 0.42), hexMix(look.blade[1], '#E2BE48', 0.46), hexMix(look.blade[2], '#F6DC6E', 0.5)]} />
        <Rays id="r6o" x={pe.x + 220} y={1980} ang={RAY_ANG} w={1000} n={4} k={0.62 + 0.2 * warm} t={t} look={look} clip={[-60, line + 60, 1140, 1980]} blur={40} />
      </>} />
  );
};
const A7: V3 = [5.64, 0, 6.28], E7: V3 = [6.38, 0, 5.7];
/** BOTH FACES IN FULL LIGHT. "No shame": Adam turns his head to Eve, his face open. "No hiding": she turns and meets his eyes;
    neither looks away. "No shadow between them": the rays come down INTO the gap between their heads and the grass there
    is as bright as their faces. Nothing dark anywhere in the picture.
    Camera: a slow arc to the side that opens the gap between them; no push, no tilt. */
const Shot7: React.FC<{t: number}> = ({t}) => {
  const u = c01((t - CUT[7]) / (CUT[8] - CUT[7])), look = gardenLook('morning'), k = drift(u);
  const camAt = (kk: number) => frameExact(0, [6.0, 1.52, 6.0], 2.72, 826, lerp(-3, 3.5, kk), 0, 30, 548) as Cam3, cam = camAt(k), cam0 = camAt(0);
  // eyes lead, the head follows
  const aEye = sm(W.shame - 0.1, W.shame + 0.16, t), aHead = sm(W.shame, W.shame + 0.55, t), eEye = sm(W.hiding - 0.1, W.hiding + 0.16, t), eHead = sm(W.hiding, W.hiding + 0.55, t), gap = sm(W.shadow - 0.15, W.shadow + 0.7, t);
  const pe = place(cam, E7), pa = place(cam, A7), cv = faceCover(pa, pe), gx = (pa.x + 118 * pa.scale + pe.x - 135 * pe.scale) / 2, landY = Math.max(cv.top(pa.x), cv.top(pe.x)) + 40;
  const people: SinP3[] = [
    {id: 'eve', pos: E7, height: EVE_H, dim: 0.26 - 0.24 * gap, draw: (p) => <Eve state="bare" {...p} y={yOf(p) - dipLift(t, W.hiding + 0.3, scaleOf(p) * FIT * EVE_BODY.heightK)} t={t} seed={12} turn={lerp(0.2, -0.62, eHead)} pitch={lerp(-0.28, -0.04, eHead)} tilt={lerp(2, -4, eHead)} hairRim={0.7} {...eyes(lerp(0.55, -0.9, eEye), lerp(-0.85, -0.05, eEye))}
      {...({acting: [[0, 'peaceful', 0.9], [W.hiding + 0.3, 'smile', 0.55]]} as never as object)} />},
    {id: 'adam', pos: A7, height: ADAM_H, dim: 0.26 - 0.24 * gap, draw: (p) => <Adam state="bare" {...p} y={yOf(p) - dipLift(t + 1.7, W.shame + 1.7 + 0.3, scaleOf(p) * FIT * ADAM_BODY.heightK)} t={t + 1.7} seed={3} turn={lerp(0.16, 0.225, aHead)} pitch={lerp(-0.3, -0.03, aHead)} tilt={lerp(-1, 4.5, aHead)} headOffset={[0, 2 * aHead]} {...eyes(lerp(0.5, 1, aEye), lerp(-0.85, 0.04, aEye))}
      {...({acting: [[0, 'peaceful', 0.9], [W.shame + 1.7 + 0.3, 'smile', 0.5]]} as never as object)} />},
  ];
  return (
    <SinStage t={t} cam={cam} look={look} seed="sA7" close people={people}
      ground={<>
        <Beams id="r7" x={lerp(pe.x - 120, gx - rayTan * 330, gap)} y={landY} ang={RAY_ANG} w={lerp(900, 560, gap)} n={6} k={0.85} t={t} blur={22} tint="#FBC748" />
        <Beams id="r7g" x={gx - rayTan * 330} y={landY} ang={RAY_ANG} w={230} n={2} k={0.9 * gap} t={t} blur={16} paint={0.55} />
      </>}
      over={<>
        <TallGrass id="g7" top={cv.top} rise={cv.rise} blade={0.36 * pe.ppm} count={0.36 * place(cam0, E7).ppm} look={look} t={t} seed={8} glow={0.8 + 0.2 * gap} fringe={150} />
        <Rays id="r7o" x={lerp(pe.x, gx - rayTan * 330 + 60, gap)} y={1980} ang={RAY_ANG} w={lerp(1000, 640, gap)} n={4} k={0.34 + 0.3 * gap} t={t} look={look} clip={[-60, Math.min(cv.top(pa.x), cv.top(pe.x)) + 60, 1140, 1980]} blur={40} />
      </>} />
  );
};

/* ============================================================================================================ shot 8: the tree apart */
/** the low branch of the one tree as flat art (the same piece as in frame 0) */
const branchOf = (cam: Cam3, look: GardenLook, t: number, o: {sway?: number; swing?: number; root?: boolean; id?: string; extra?: React.ReactNode} = {}): SinP3 => ({id: 'branch', pos: [BRANCH_TIP[0], BRANCH_TIP[1], BRANCH_TIP[2] - 0.06], raw: true,
  draw: () => <g><FruitBranch pose={branchPose(cam, o.sway ?? 0, o.swing ?? 0)} look={look} t={t} id={o.id ?? 'fbA'} root={o.root ? [place(cam, [-0.06, 1.66, 0]).x, place(cam, [-0.06, 1.66, 0]).y] : undefined} rootColor={hexMix(look.bark, '#8A6A40', 0.4)} />{o.extra}</g>});
/** ONE TREE, APART FROM ALL THE OTHERS, its crown and its fruit darker than theirs. The rays stand far off behind it to the
    right: this tree is not in them. Camera: a drift past the tall grass that comes to rest on the tree with the word "warning". */
const Shot8: React.FC<{t: number}> = ({t}) => {
  const look = gardenLook('morning'), k = 1 - Math.pow(1 - c01((t - CUT[8]) / (W.warning + 0.3 - CUT[8])), 2.4), settle = 0.2 * sm(W.warning + 0.3, CUT[9] + 0.4, t);
  const cam = frameExact(0, [0.15, 2.75, 0], 9.4, 700, lerp(9.5, 6, k) - settle, 3.5, 38, lerp(556, 540, k)) as Cam3, pr = place(cam, [3.2, 0, -9]);
  return (
    <SinStage t={t} cam={cam} look={look} seed="sA8" people={[branchOf(cam, look, t, {swing: 2 * Math.sin(t * 1.3)})]}
      ground={<><LightPool id="lp8" x={pr.x} y={pr.y} rx={3 * pr.ppm} ry={0.5 * pr.ppm} k={0.7} /><Beams id="r8" x={pr.x + 26 * Math.sin((t - CUT[8]) * 1.3)} y={pr.y} ang={12} w={3.4 * pr.ppm} n={5} k={0.9} t={t} blur={12} tint="#FBC748" /></>}
      over={<TallGrass id="g8" top={(x) => 1610 + 60 * Math.sin(x * 0.004 + 1)} rise={170} blade={190} look={look} t={t} seed={3} shift={lerp(-112, 0, k) - 8 * settle} glow={0.9} tones={['#57823A', '#7EA244', '#B4C45E']} />} />
  );
};

/* ============================================================================================================ shot 9: the warning */
const ADAM_AT_TREE: V3 = [EVE_AT_TREE[0] + 0.03, 0, EVE_AT_TREE[2]];
/** where shadows fall on the screen in this video: down and a little LEFT (the rays come from the upper right) */
const FLESH_DOWN: P2 = [-0.3, 0.954];
/** Adam's skin on the side of the light (the same hue, lighter) */
const ADAM_LIT = '#C2916C';
/** ONE BARE ARM as one piece of skin (skill real-hands: no joint line, no ball at the elbow, never one width from end to end):
    shoulder S, elbow E, wrist W in px; the elbow is a soft bend, the forearm swells a little below it and narrows to the
    wrist; one shadow tone on the side away from the light and a lighter line on the side of the light. Half widths ws, we,
    ww at S, E, W. The hand is drawn after it with the rig's own hand model and joins it with no line across the wrist.
    (The opening draws Eve's reaching arm the same way; its piece is private to SinOpen, so this is this file's own.) */
const SkinArm: React.FC<{id: string; S: P2; E: P2; W: P2; ws: number; we: number; ww: number; ink: number; skin: string; lit?: number}> = ({id, S, E, W, ws, we, ww, ink, skin, lit = 0.6}) => {
  const N = 30, mixP = (a: P2, b: P2, k: number): P2 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)], A = mixP(S, E, 0.7), B = mixP(E, W, 0.3), cen: P2[] = [];
  for (let i = 0; i <= N; i++) { const u = i / N;
    if (u < 0.36) cen.push(mixP(S, A, u / 0.36)); else if (u > 0.64) cen.push(mixP(B, W, (u - 0.64) / 0.36));
    else { const v = (u - 0.36) / 0.28, w = 1 - v; cen.push([w * w * A[0] + 2 * v * w * E[0] + v * v * B[0], w * w * A[1] + 2 * v * w * E[1] + v * v * B[1]]); } }
  const a: string[] = [], b: string[] = [], rim: number[][] = []; let mid = [E[0], E[1], 0, -1];
  for (let i = 0; i <= N; i++) {
    const u = i / N, p0 = cen[Math.max(0, i - 1)], p1 = cen[Math.min(N, i + 1)], dx = p1[0] - p0[0], dy = p1[1] - p0[1], dl = Math.hypot(dx, dy) || 1, nx = -dy / dl, ny = dx / dl;
    const hw = (u < 0.5 ? lerp(ws, we, ease(u / 0.5)) : lerp(we, ww, ease((u - 0.5) / 0.5))) + we * 0.1 * Math.sin(Math.PI * c01((u - 0.52) / 0.36));
    a.push(`${fx1(cen[i][0] + nx * hw)} ${fx1(cen[i][1] + ny * hw)}`); b.unshift(`${fx1(cen[i][0] - nx * hw)} ${fx1(cen[i][1] - ny * hw)}`);
    if (u > 0.6 && u < 0.94) rim.push([cen[i][0], cen[i][1], nx, ny, hw]);
    if (i === Math.round(N * 0.82)) mid = [cen[i][0], cen[i][1], nx, ny];
  }
  const sg = mid[2] * FLESH_DOWN[0] + mid[3] * FLESH_DOWN[1] >= 0 ? 1 : -1, d = `M ${a.join(' L ')} L ${b.join(' L ')} Z`;
  return (
    <g>
      <defs><linearGradient id={`${id}g`} gradientUnits="userSpaceOnUse" x1={mid[0] - sg * mid[2] * we} y1={mid[1] - sg * mid[3] * we} x2={mid[0] + sg * mid[2] * we} y2={mid[1] + sg * mid[3] * we}><stop offset="0" stopColor="#3A1A0A" stopOpacity={0} /><stop offset="0.56" stopColor="#3A1A0A" stopOpacity={0} /><stop offset="0.72" stopColor="#3A1A0A" stopOpacity={0.2} /><stop offset="1" stopColor="#3A1A0A" stopOpacity={0.2} /></linearGradient>
        <clipPath id={`${id}c`}><path d={d} /></clipPath><filter id={`${id}f`} x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation={ww * 0.55} /></filter></defs>
      <path d={d} fill={skin} />
      <path d={d} fill={`url(#${id}g)`} />
      <path d={`M ${rim.map((q) => `${fx1(q[0] - sg * q[2] * q[4] * 0.52)} ${fx1(q[1] - sg * q[3] * q[4] * 0.52)}`).join(' L ')}`} fill="none" stroke={ADAM_LIT} strokeWidth={ink * 0.9} strokeLinecap="round" strokeLinejoin="round" opacity={0.55 * lit} />
      {/* toward the wrist the arm's own shading dies away into plain skin, so the hand (drawn over this end) joins it with no edge */}
      <g clipPath={`url(#${id}c)`}><circle cx={W[0]} cy={W[1]} r={ww * 2.1} fill={skin} filter={`url(#${id}f)`} /></g>
      <path d={d} fill="none" stroke={INK} strokeWidth={ink * 0.64} strokeLinejoin="round" />
    </g>
  );
};
/** the spray of the low branch that Adam holds by its end. It hangs from the branch's end (metres); held, its end is drawn a
    little toward him; let go, it swings back to hang straight (a damped swing, never a straight line). */
const TWIG_ROOT: V3 = [BRANCH_TIP[0] + 0.05, BRANCH_TIP[1] - 0.01, BRANCH_TIP[2]];
/** the arm of shot 9 in rig units (the arm at the LEFT of the picture): shoulder; wrist while it holds; wrist when it is down
    under the leaves; the bend of the road between them; forearm and hand lengths */
const ARM9 = {S: [-88, -405] as P2, hold: [-143, -482] as P2, down: [-132, -290] as P2, via: [-166, -400] as P2, F: 95, hand: 62 * 1.15};
/** LOW UNDER THAT TREE: Adam from the collarbone up among the leaves, his face raised to the rays and listening. His forearm
    comes up out of the leaves and he holds the end of a hanging spray between thumb and finger (a pad pinch: the spray was
    placed first, the hand is on it). On "tree" the fingers open, the spray swings back, and the hand sinks EMPTY into the
    leaves (he was told, and he understood). On "surely" he nods once, his eyes still on the light.
    GENESIS 2:17, small, while the quoted words are heard. Camera: locked, low. Only the man, the leaves and the light move. */
const Shot9: React.FC<{t: number}> = ({t}) => {
  const look = gardenLook('morning'), cam = frameExact(0, [ADAM_AT_TREE[0] - 0.02, ADAM_EYE, ADAM_AT_TREE[2]], 2.62, 818, -6, -5, 30, 640) as Cam3;
  const hk = ADAM_BODY.heightK, pa = place(cam, ADAM_AT_TREE), line = collarY(pa, hk);
  const tGo = W.tree - 0.04, go = t - tGo, holding = go < 0.07, down = sm(0.24, 1.2, go);
  const nod = sm(W.surely - 0.04, W.surely + 0.22, t) * (1 - sm(W.surely + 0.26, W.surely + 0.66, t));
  const q0 = place(cam, TWIG_ROOT), s = q0.ppm;
  const people: SinP3[] = [
    branchOf(cam, look, t, {sway: -1.6 * (go > 0 ? Math.exp(-go * 3) * Math.sin(go * 11) : 0), swing: 2 * Math.sin(t * 1.2) + (go > 0 ? 6 * Math.exp(-go * 2.5) * Math.sin(go * 9) : 0), root: true, id: 'fb9'}),
    {id: 'adam', pos: ADAM_AT_TREE, height: ADAM_H, dim: 0.12, draw: (p) => {
      const k1 = p.scale * FIT * hk, px = (c: P2): P2 => rigToPx(p, c, hk), Lh = ARM9.hand * k1, ink = Lh * 0.058;
      // THE HAND'S ROAD: it holds; then (6 frames after the fingers open) the wrist leads an arc down and in, the forearm still upright, until the leaves take it
      const v = 1 - down, Wc: P2 = [v * v * ARM9.hold[0] + 2 * down * v * ARM9.via[0] + down * down * ARM9.down[0] + Math.sin(t * 1.6) * 0.7 * v, v * v * ARM9.hold[1] + 2 * down * v * ARM9.via[1] + down * down * ARM9.down[1] + Math.sin(t * 2.1 + 1) * 0.9 * v];
      const leanDeg = lerp(17.5, 5, down) + 5 * Math.sin(Math.PI * down), fd: P2 = [Math.sin((leanDeg * Math.PI) / 180), -Math.cos((leanDeg * Math.PI) / 180)], Ec: P2 = [Wc[0] - fd[0] * ARM9.F, Wc[1] - fd[1] * ARM9.F];
      const S = px(ARM9.S), E = px(Ec), Wp = px(Wc), ang = (Math.atan2(fd[1], fd[0]) * 180) / Math.PI + 12 * sm(0.15, 0.8, go), side = -1 as const;
      // the rig's own hand model with the flesh look, joined to this forearm (no line across the wrist)
      const a = (ang * Math.PI) / 180, dn: P2 = [FLESH_DOWN[0] * Math.cos(a) + FLESH_DOWN[1] * Math.sin(a), (-FLESH_DOWN[0] * Math.sin(a) + FLESH_DOWN[1] * Math.cos(a)) * side];
      const limp = sm(0.12, 0.7, go), pose = poseAt('pinch', t, 3, holding, false, {plan: [[tGo - 100, 'pinch'], [tGo, 'relaxed']], curl: [8 * limp, 16 * limp, 26 * limp, 38 * limp], roll: lerp(52, 22, limp)}, undefined, 1.16);
      const hd = drawTrueHand(pose, {skin: ADAM_SKIN, shade: ADAM_SKIN_SHADE, ink: INK, L: Lh, inkW: ink, innerW: Math.max(1.6, ink * 0.4), uid: 'a9h', flesh: {down: dn, wrist: {back: 0, w: 0.165 * Lh - 0.46 * ink, ink, at: [0, 0]}}}, holding, 'h');
      // THE SPRAY: its end is where the finger pads are while they hold it (read from the holding hand itself, so the
      // end never jumps when the fingers start to open)
      const hp = drawTrueHand(poseAt('pinch', t, 3, true, false, {}, undefined, 1.16), {skin: ADAM_SKIN, shade: ADAM_SKIN_SHADE, ink: INK, L: Lh, inkW: ink, innerW: Math.max(1.6, ink * 0.4), uid: 'a9p'}, true, 'p').anchor;
      const pads: P2 = [Wp[0] + Math.cos(a) * hp[0] - Math.sin(a) * hp[1] * side, Wp[1] + Math.sin(a) * hp[0] + Math.cos(a) * hp[1] * side];
      // it hangs 0.42 m from the branch's end; held, its lower end is drawn toward him and runs on a little past his fingers
      const g2 = go - 0.02, swing = g2 <= 0 ? 0 : 1 - Math.exp(-g2 * 2.4) * Math.cos(g2 * 8.5), hang: P2 = [q0.x - 0.015 * s, q0.y + 0.43 * s];
      const hx = pads[0] - q0.x, hy = pads[1] - q0.y, hl = Math.hypot(hx, hy) || 1, heldTip: P2 = [pads[0] + (hx / hl) * 0.07 * s, pads[1] + (hy / hl) * 0.07 * s];
      const tip: P2 = [lerp(heldTip[0], hang[0], swing), lerp(heldTip[1], hang[1], swing) - 0.04 * s * Math.sin(Math.PI * c01(swing))];
      // the stem bows like a hanging shoot: nearly straight under the branch, bending to where its end is
      const cx = q0.x + (tip[0] - q0.x) * 0.12, cy = lerp(q0.y, tip[1], 0.6), pt = (w: number): P2 => [(1 - w) * (1 - w) * q0.x + 2 * w * (1 - w) * cx + w * w * tip[0], (1 - w) * (1 - w) * q0.y + 2 * w * (1 - w) * cy + w * w * tip[1]];
      const dirAt = (w: number) => { const p0 = pt(Math.max(0, w - 0.03)), p1 = pt(Math.min(1, w + 0.03)); return (Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) * 180) / Math.PI; };
      const shake = g2 > 0 ? Math.exp(-g2 * 2.4) * Math.sin(g2 * 8.5) : 0, lv: [number, number, number][] = [[0.36, 1, 1], [0.5, -1, 0], [0.64, 1, 2]];
      const stem = `M ${fx1(q0.x)} ${fx1(q0.y)} Q ${fx1(cx)} ${fx1(cy)} ${fx1(tip[0])} ${fx1(tip[1])}`;
      const leaf = (w: number, side2: number, tone: number, key: string, L = 0.13) => { const q = pt(w); return <OvalLeaf key={key} x={q[0]} y={q[1]} L={L * s} rot={dirAt(w) + 90 + side2 * 56 + Math.sin(t * 1.4 + w * 9) * 2 + 14 * shake * (side2 || 1)} fill={look.cover[tone]} vein={look.cover[Math.min(2, tone + 1)]} ink={Math.max(3.5, s * 0.0055)} />; };
      return (
        <g>
          <Adam state="bare" {...p} y={yOf(p) - dipLift(t + 1.7, W.you + 1.7 - 0.3, k1)} t={t + 1.7} seed={3} turn={0.22} pitch={-0.34 + 0.3 * nod} tilt={2 - 1.5 * nod} headOffset={[0, 4 * nod]} {...eyes(0.95, -0.7)}
            {...({acting: [[0, 'peaceful', 0.8], [W.you + 1.7 - 0.3, 'solemn', 0.8]]} as never as object)} />
          <SkinArm id="a9a" S={S} E={E} W={Wp} ws={0.27 * Lh} we={0.215 * Lh} ww={0.165 * Lh} ink={ink} skin={ADAM_SKIN} />
          <g transform={`translate(${fx1(Wp[0])} ${fx1(Wp[1])}) rotate(${ang.toFixed(2)}) scale(1 ${side})`}>{hd.back}</g>
          <path d={stem} fill="none" stroke={INK} strokeWidth={0.021 * s} strokeLinecap="round" />
          <path d={stem} fill="none" stroke={hexMix(look.bark, '#8A5A2C', 0.55)} strokeWidth={0.011 * s} strokeLinecap="round" />
          {lv.map(([w, sd, tone], i) => leaf(w, sd, tone, `l${i}`))}
          {leaf(1, 0, 2, 'end', 0.105)}
          <g transform={`translate(${fx1(Wp[0])} ${fx1(Wp[1])}) rotate(${ang.toFixed(2)}) scale(1 ${side})`}>{hd.front}</g>
        </g>
      );
    }},
  ];
  return (
    <AbsoluteFill>
      <SinStage t={t} cam={cam} look={look} seed="sA9" close people={people} clear={[[2.5, -6, 9]]} fruit={false}
        ground={<Beams id="r9" x={pa.x - 60} y={line + 60} ang={RAY_ANG} w={760} n={5} k={0.9} t={t} blur={22} />}
        over={<>
          <LeafCover id="lc9" top={(x: number) => line - neckBump(Math.abs(x - pa.x) / (pa.scale * hk), pa.scale * hk)} look={look} t={t} leaf={0.2 * pa.ppm} rise={28 * pa.scale} seed={5} lit={1} lift={0.85} calm={[line + 0.3 * pa.ppm, 2000]} />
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
    {id: 'adam', pos: A11, height: ADAM_H, dim: 0.5, draw: (p) => <Adam state="bare" back {...p} t={t + 1.7} seed={3} tilt={-9 * lookL} headOffset={[-9 * lookL, 2 * lookL]} turn={-0.5 * lookL} {...calm} />},
    {id: 'eve', pos: E11, height: EVE_H, dim: 0.5, draw: (p) => <g transform={`rotate(${fx1(-4.5 * tip)} ${fx1(p.x)} ${fx1(p.y - 150 * p.scale)})`}><Eve state="bare" back {...p} t={t} seed={12} tilt={3.5 * tip} headOffset={[-3 * tip, 0]} {...calm} /></g>},
  ];
  const pr = place(cam, RAYS11);
  return (
    <SinStage t={t} cam={cam} look={look} seed="sA11" people={people}
      ground={<>
        <Ways id="w11" cam={cam} look={look} />
        <LightPool id="lp11" x={pr.x - 20} y={pr.y} rx={2.6 * pr.ppm} ry={0.6 * pr.ppm} k={0.85} />
        <Beams id="r11" x={pr.x - 40} y={pr.y + 10} ang={6} w={3.6 * pr.ppm} n={6} k={1} t={t} blur={14} paint={0.9} tint="#F7BC3C" foot={0.93} />
      </>}
      over={<>
        <TallGrass id="g11" top={topLine} rise={0.2 * pe.ppm} blade={0.36 * pe.ppm} look={look} t={t} seed={11} glow={0.8} fringe={120} />
        <Rays id="r11o" x={820} y={1980} ang={9} w={900} n={4} k={0.3} t={t} look={look} clip={[-60, Math.min(ge, ga) + 60, 1140, 1980]} blur={36} />
      </>} />
  );
};
/** THE CAMERA RISES over the place where they stand: every tree of the garden glows gold, and by "one way" the ONE tree has
    come into plain view among them, darker, at the end of its open way. The other way runs into the rays.
    Camera: one rise that turns a little to the left (it shows the whole gift, and the one "no" inside it). */
const Shot12: React.FC<{t: number}> = ({t}) => {
  const u = c01((t - CUT[12]) / (CUT[13] - CUT[12])), k = 1 - Math.pow(1 - u * u * (3 - 2 * u), 1.5), look = wideLook(0.3 + 0.7 * k);   // the rise starts from rest and comes to rest
  const cam = mixCam({pos: [4.4, 6.0, 20.5], target: [7.6, 1.6, 0], fov: 44}, {pos: [3.7, 15.5, 27.5], target: [4.05, 0.2, 5.2], fov: 44}, k), pr = place(cam, RAYS11);
  return (
    <SinStage t={t} cam={cam} look={look} seed="sA12" people={[]}
      ground={<>
        <Ways id="w12" cam={cam} look={look} lit={k} />
        <LightPool id="lp12" x={pr.x} y={pr.y} rx={3.2 * pr.ppm} ry={1.3 * pr.ppm} k={0.85} />
        <Beams id="r12" x={pr.x} y={pr.y + 10} ang={10} w={4.2 * pr.ppm} n={6} k={1} t={t} blur={14} paint={0.7} />
        <Rays id="r12w" x={760} y={2100} ang={14} w={1500} n={4} k={0.2 + 0.16 * k} t={t} look={look} blur={70} len={2800} />
      </>} />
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
