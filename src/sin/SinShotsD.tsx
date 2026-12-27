/* SHOTS 34 TO 40 of "sin" (84.47 to 99.03 s): the blue evening that warms. Brief: docs/sin/build_brief.md; notes for the
   assembler: docs/sin/build_notes_D.md. Shot 41 (the match cut into frame 0) is NOT here.
     34  the cool of the day (Genesis 3:8): the two crouch behind the fig bush, their long hard shadows still in front of
         them; broad warm rays come walking between the far trunks TOWARD the hiding place.
     35  "Where are you?" (Genesis 3:9): Adam close. The rays take their last steps and STOP at the trees behind him, as
         someone stops to call. His head comes up an inch. No mouth moves: the words are God's.
     36  the finger: Adam has stood up behind the bush. His INDEX finger points down at Eve and is held; on "and God" it
         tips up to the rays and is held. His eyes stay down. Eve lowers hers.
     37  "The woman whom You gave to be with me" (Genesis 3:12): his own words, so HIS mouth moves on them (the phoneme
         track sin_phones_D.json), nobody else's. On "You gave" his face turns up to the rays. Eve draws back.
     38  tunics of skin (Genesis 3:21): the first full-length sight of them. The rays lie on the cloth; her hand smooths a
         sleeve, his lies flat on the hide over his chest.
     39  the shadow: the light comes over Adam and round to his face. Trees, ground and his own long shadow all follow the
         ONE moving light: the shadow runs back to a small shape at his feet. It never fades.
     40  his face lifts into the light, where Eve's face sits in frame 0. Cut before "because".
   God is never a figure: only broad gold rays (3D shafts that stand in the world behind the trunks, shots 34 to 37; the
   2D rays of SinWorld, shots 38 to 40). Skin never changes colour: light on a person is the stage's light plan plus a
   brightness-only copy inside the ray shapes. No captions and no sound here (the assembly adds them). */
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import * as THREE from 'three';
import {Label} from '../engine/words/WordsKit';
import {frameExact} from '../engine/camera/CameraStd';
import {projectPoint, type Cam3} from '../engine/camera/Lens';
import type {V3} from '../engine/Stylized3DEnvironment';
import {makePhonemeMouth, type PhoneTrack} from '../engine/face/PhonemeMouth';
import phonesJson from './sin_phones_D.json';
import {CUT, at, endOf, shotFrames} from './sinTimes';
import {drawTrueHand, poseAt, type AnyHandKind, type HandOpts, type HandPose3} from '../characters/HandModel';
import {actingAt, type Cue} from '../engine/FacialActingController';
import {FigLeaf} from '../figtree/FigProps';
import {ADAM_BODY, ADAM_SKIN, ADAM_SKIN_SHADE, Adam, BODY, EVE_BODY, EVE_SKIN, EVE_SKIN_SHADE, Eve, FIT, HIDE as HIDE_CLOTH, HIDE_SHADE, collarY} from './SinCast';
import {FigBushCover, Garden, HIDE, INK, Rays, SinP3, SinStage, c01, ease, gardenLook, groundH, lerp, mixLook, place, type GardenLook} from './SinWorld';

const FPS = 30;
type Pt = [number, number];
type PP = {x: number; y: number; scale: number};
/** smooth 0..1 between two moments (never linear for a living thing) */
const sm = (a: number, b: number, x: number) => ease((x - a) / (b - a));
const h1 = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const D2R = Math.PI / 180;

/** the frames of shots 34 to 40: [first, one past the last] */
export const D_FRAMES: [number, number] = [shotFrames(34)[0], shotFrames(40)[1]];

/* ------------------------------------------------------------------------------------------------ the spoken words (seconds) */
const W = {
  listen: at('listen', 84), first: at('first', 85), where: at('Where', 86.5), are: at('are', 87.5), youEnd: endOf('you', 88),
  adam: at('Adam', 88), blamed: at('blamed', 88), wife: at('wife', 89), wifeEnd: endOf('wife', 89), andGod: at('and', 90), god36: at('God', 90), god36End: endOf('God', 90),
  the: at('The', 90.9), woman: at('woman', 91), whom: at('whom', 91), youGave: at('you', 92), gave: at('gave', 92), gaveEnd: endOf('gave', 92), toBe: at('to', 92.5), withMe: at('with', 93), meEnd: endOf('me', 93),
  god38: at('God', 93.5), clothed: at('clothed', 94), them: at('them', 94), anyway: at('anyway', 94.5), anywayEnd: endOf('anyway', 94.5),
  never: at('never', 96), made: at('made', 96), sin: at('sin', 96.5), sinEnd: endOf('sin', 96.5), he: at('He', 97), came: at('came', 97), cameEnd: endOf('came', 97), forUs: at('for', 98), us: at('us', 98.3), usEnd: endOf('us', 98.3),
};

/* ------------------------------------------------------------------------------------------------ the place (metres) */
/** how far a crouching body is let down behind the bush (the feet go under the ground; the 2D bush hides everything below the collarbone) */
const SINK = -0.45;
const A_HIDE: V3 = [HIDE[0] - 0.6, SINK, HIDE[2] + 0.3], E_HIDE: V3 = [HIDE[0] + 0.65, SINK, HIDE[2]];
/** the front of the fig bush on the ground */
const BUSH_Z = HIDE[2] + 0.85;
/** where they stand once they are clothed, in front of the bush */
const A_OUT: V3 = [HIDE[0] - 0.35, 0, HIDE[2] + 2.4], E_OUT: V3 = [HIDE[0] + 0.6, 0, HIDE[2] + 2.0];
/** the rays: where they stop to call (behind the two, between the two trunks), and where they stand when the two are clothed */
const RAY_STOP: Pt = [HIDE[0] + 0.6, HIDE[2] - 3.4], RAY_NEAR: Pt = [HIDE[0] + 0.1, HIDE[2] + 1.4];
const EYE_A = (-BODY.eyes / 400) * ADAM_BODY.heightK;
/** the light of the evening before the rays arrive: low and BEHIND the two, as in the grey garden (the long hard shadow) */
const KEY_LOW: V3 = [0.05, 0.27, -0.96];
/** the flat shadow a body of height h throws under a light from `key` (the direction TO the light) */
const shadowOf = (key: V3, h: number, cap = 3.7) => { const flat = Math.hypot(key[0], key[2]) || 1e-6, len = Math.min(cap * h, (h * flat) / Math.max(0.04, key[1])); return {dir: [-key[0] / flat, -key[2] / flat] as Pt, len}; };

/* ------------------------------------------------------------------------------------------------ the evening, and its warmth */
/* SinWorld's warmed evening is grey-green (build_notes_main.md, section 6). The warmth is mixed here: `warm` 0..1 turns the
   whole garden a little toward gold, and WarmPool (below) lays real gold on the ground where the rays stand. Skin is never
   touched by either. */
const WARM: Partial<GardenLook> = {grass: '#A8924E', path: '#BEA86C', leaf: '#737A3E', bark: '#786248', glow: '#FFDFA6', glowK: 0.8, sky: ['#3C5676', '#8A929A', '#E6C68E'],
  cover: ['#26301C', '#3C4A28', '#646C38'], rim: '#E8C878', blade: ['#4E5A2C', '#767C3A', '#B0A858']};
/** the evening of shots 34 to 40: SinWorld's blue evening, lifted to the colour script's value (44) so faces of leaves, trunks
    and the long shadows can be read on a phone; still cyan-blue. */
const DUSK: Partial<GardenLook> = {grass: '#6A8EA0', path: '#8AA6B2', leaf: '#46687A', bark: '#566270', sky: ['#34507A', '#5478A0', '#8CA8BE'], blade: ['#2C4C66', '#44687E', '#6A8EA2']};
const eveningLook = (warm: number, key: V3 = KEY_LOW): GardenLook => {
  const b0 = gardenLook('evening', {key});
  const base = {...b0, ...DUSK, preset: {...b0.preset, keyI: 2.5, hemiSky: '#7A98C6', hemiGround: '#3C4E64', shadowVal: 0.68, fog: ['#486684', '#5C7C9A', '#7C9AB2'], bg: '#6484A2'}} as GardenLook;
  if (warm <= 0) return base;
  const w = {...base, ...WARM, preset: {...base.preset, keyColor: '#FFDCA8', hemiSky: '#9AA2A8', hemiGround: '#545240', litTint: [1.12, 1.0, 0.8], termTint: [1.25, 1.0, 0.7], termAmt: 0.35, fog: ['#667480', '#96988E', '#D4C096'], bg: '#969C94'}} as GardenLook;
  return mixLook(base, w, c01(warm));
};

/* ------------------------------------------------------------------------------------------------ 3D: the rays in the world */
const RAY_RGB: [number, number, number] = [1.0, 0.5, 0.09];
/** BROAD GOLD SHAFTS STANDING IN THE WORLD at the ground point `at` [x, z]: flat sheets of light that face the camera, soft at
    both edges, fading out at the ground and at the top. They are IN the 3D set, so a trunk or a crown in front of them hides
    them: the rays really pass BETWEEN the trunks. Never a ring, a disc or a figure. `lean` degrees from upright (positive =
    they come from the upper right), `w` metres across the bundle, `h` metres tall, `k` 0..1 strength. */
const Shafts3D: React.FC<{cam: Cam3; at: Pt; k: number; t: number; w?: number; n?: number; lean?: number; h?: number}> = ({cam, at: [ax, az], k, t, w = 3.2, n = 4, lean = 20, h = 14}) => {
  const geo = useMemo(() => {
    const fx = cam.target[0] - cam.pos[0], fz = cam.target[2] - cam.pos[2], fl = Math.hypot(fx, fz) || 1, rx = -fz / fl, rz = fx / fl, a = lean * D2R;
    const COLS = 9, ROWS: [number, number][] = [[0, 0], [0.035, 0.75], [0.14, 0.95], [0.5, 0.8], [0.82, 0.5], [1, 0]], pos: number[] = [], col: number[] = [], idx: number[] = [];
    for (let i = 0; i < n; i++) {
      const u0 = n === 1 ? 0.5 : i / (n - 1), off = (u0 - 0.5) * w * 0.8 + (h1(i * 3.3 + 1) - 0.5) * w * 0.12, hw = (w / n) * (0.36 + 0.3 * h1(i * 5.1 + 2)), o = (0.5 + 0.5 * h1(i * 7.7 + 3)) * (0.86 + 0.14 * Math.sin(t * 0.5 + i * 1.9));
      const bx = ax + rx * off, bz = az + rz * off, by = groundH(bx, bz), base = pos.length / 3;
      for (const [v, av] of ROWS) for (let c = 0; c < COLS; c++) {
        const u = c / (COLS - 1), s = Math.sin(Math.PI * u), side = (u - 0.5) * 2 * hw * (1 + 0.25 * v), up = v * h;
        pos.push(bx + rx * (side + Math.sin(a) * up), by + Math.cos(a) * up, bz + rz * (side + Math.sin(a) * up) + i * 0.02);
        col.push(RAY_RGB[0], RAY_RGB[1], RAY_RGB[2], s * s * av * o * k * 0.95);
      }
      for (let r = 0; r < ROWS.length - 1; r++) for (let c = 0; c < COLS - 1; c++) { const q = base + r * COLS + c; idx.push(q, q + 1, q + COLS, q + 1, q + COLS + 1, q + COLS); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.setIndex(idx);
    return g;
  }, [cam.pos[0], cam.pos[2], cam.target[0], cam.target[2], ax, az, k, t, w, n, lean, h]);
  if (k <= 0.004) return null;
  return <mesh geometry={geo} renderOrder={5}><meshBasicMaterial vertexColors transparent blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} fog={false} toneMapped={false} /></mesh>;
};
/** THE GROUND WARMS WHERE THE RAYS STAND: gold light added to the ground itself (the grass keeps its drawing), brightest in
    the middle and gone at the edge. `r` = [across, toward the lens] in metres. Laid on the land, under trunks and people. */
const WarmPool: React.FC<{at: Pt; r: Pt; k: number}> = ({at: [cx, cz], r: [rx, rz], k}) => {
  const geo = useMemo(() => {
    const RINGS = 9, SEG = 36, pos: number[] = [], col: number[] = [], idx: number[] = [];
    pos.push(cx, groundH(cx, cz) + 0.008, cz); col.push(0.5 * k, 0.21 * k, 0.025 * k);
    for (let i = 1; i <= RINGS; i++) for (let j = 0; j < SEG; j++) {
      const q = i / RINGS, th = (j / SEG) * Math.PI * 2, wob = 1 + 0.07 * Math.sin(j * 1.7 + 2) + 0.05 * Math.sin(j * 3.1), x = cx + Math.cos(th) * rx * q * wob, z = cz + Math.sin(th) * rz * q * wob, f = Math.pow(1 - q * q, 1.6) * k;
      pos.push(x, groundH(x, z) + 0.008, z); col.push(0.5 * f, 0.21 * f, 0.025 * f);
    }
    for (let j = 0; j < SEG; j++) idx.push(0, 1 + ((j + 1) % SEG), 1 + j);
    for (let i = 1; i < RINGS; i++) for (let j = 0; j < SEG; j++) { const a = 1 + (i - 1) * SEG + j, b = 1 + (i - 1) * SEG + ((j + 1) % SEG), c = a + SEG, d = b + SEG; idx.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
    return g;
  }, [cx, cz, rx, rz, k]);
  if (k <= 0.004) return null;
  return <mesh geometry={geo} renderOrder={2}><meshBasicMaterial polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-4} vertexColors transparent blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} fog={false} toneMapped={false} /></mesh>;
};

/* ------------------------------------------------------------------------------------------------ 2D: light on a person, the bush */
/** A PERSON IN THE RAYS: the same drawing a second time, only brighter, inside the shapes of the shafts (the same shafts as
    <Rays id x y ang w n>). Brightness only: hue and saturation of skin, hair and cloth stay as they are. */
const InRays: React.FC<{id: string; x: number; y: number; ang?: number; w?: number; n?: number; len?: number; k: number; t: number; blur?: number; children: React.ReactNode}> = ({id, x, y, ang = 24, w = 520, n = 4, len = 2300, k, t, blur = 26, children}) => {
  if (k <= 0.01) return <>{children}</>;
  const a = ang * D2R, ux = Math.sin(a), uy = -Math.cos(a);
  const shafts = Array.from({length: n}, (_, i) => { const u = n === 1 ? 0.5 : i / (n - 1), cx = x + (u - 0.5) * w * 0.8 + (h1(i * 3.3 + 1) - 0.5) * w * 0.12, hw = (w / n) * (0.32 + 0.3 * h1(i * 5.1 + 2)), o = (0.5 + 0.5 * h1(i * 7.7 + 3)) * (0.86 + 0.14 * Math.sin(t * 0.5 + i * 1.9)); return {cx, hw, o}; });
  return (
    <g>
      <defs>
        <filter id={`${id}b`} x="-50%" y="-20%" width="200%" height="140%"><feGaussianBlur stdDeviation={blur} /></filter>
        <mask id={`${id}m`} maskUnits="userSpaceOnUse" x={0} y={0} width={1080} height={1920}>
          <rect width={1080} height={1920} fill="#000" />
          {shafts.map((s, i) => <path key={i} d={`M ${s.cx + ux * len - s.hw * 1.25} ${y + uy * len} L ${s.cx + ux * len + s.hw * 1.25} ${y + uy * len} L ${s.cx + s.hw} ${y} L ${s.cx - s.hw} ${y} Z`} fill="#fff" filter={`url(#${id}b)`} opacity={Math.min(1, s.o * 1.25)} />)}
        </mask>
      </defs>
      {children}
      <g mask={`url(#${id}m)`}><g style={{filter: `brightness(${(1 + 0.3 * k).toFixed(3)})`}}>{children}</g></g>
    </g>
  );
};
/** the fig bush in front of the two, in the evening's own colours: SinWorld's bush is always full green, so it is muted and
    cooled here, and less so as the garden warms (`warm` 0..1). Solid from `top` down. */
const Bush: React.FC<{id: string; top: number | ((x: number) => number); x0: number; x1: number; bottom: number; leaf: number; look: GardenLook; t: number; warm?: number; seed?: number}> = ({warm = 0, ...p}) => (
  <g style={{filter: leafCss(warm)}}><FigBushCover {...p} /></g>
);
/* ------------------------------------------------------------------------------------------------ the bare shoulders, arms and hands; the hedge */
/* THE SAME DRAWINGS AS SHOTS 13 TO 25 (SinShotsBParts.tsx; this file's own copies, so a change there never moves these shots): the
   neck, shoulders and upper arms as ONE piece of skin with the rig's head on it (FrontPerson; the approach of Torso / bust in
   SinShotsC.tsx), one bare tapering arm (Arm), the rig's own hand model joined to it (fleshHand), the stems and the shade at
   the foot of the fig bush (HedgeRoots), loose grass at the foot of a thing (FootGrass), a mass of fig leaves (LeafMass). */
const f1 = (n: number) => n.toFixed(1);
const hexMix = (a: string, b: string, k: number) => { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16), c = (s: number) => Math.round((A >> s & 255) * (1 - k) + (B >> s & 255) * k); return `#${(c(16) << 16 | c(8) << 8 | c(0)).toString(16).padStart(6, '0')}`; };
/** where shadows fall on skin and cloth here: down and a little left */
const FLESH_DOWN: Pt = [-0.3, 0.954];
type HandDraw = {back: React.ReactNode; front: React.ReactNode; anchor: Pt; pose: HandPose3};
type Who = 'eve' | 'adam';
const SKIN: Record<Who, {skin: string; shade: string; lit: string}> = {eve: {skin: EVE_SKIN, shade: EVE_SKIN_SHADE, lit: '#D2A27A'}, adam: {skin: ADAM_SKIN, shade: ADAM_SKIN_SHADE, lit: '#C2916C'}};
const Arm: React.FC<{id: string; S: Pt; E: Pt; W: Pt; ws: number; we: number; ww: number; ink: number; who: Who; lit?: number; hand?: number; down?: Pt; line?: number}> =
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
const handPose = (kind: AnyHandKind, t: number, opts: HandOpts, L: number, seed = 12, held = false): HandPose3 => poseAt(kind, t, seed, held, false, opts, opts.gripD ? opts.gripD / L : undefined, 1.16);
const fleshHand = (o: {x: number; y: number; ang: number; side: 1 | -1; kind: AnyHandKind; t: number; L: number; ink: number; wristW: number; opts: HandOpts; uid: string; seed?: number; who: Who; held?: boolean; down?: Pt}): HandDraw => {
  const a = o.ang * D2R, dn = o.down ?? FLESH_DOWN, down: Pt = [dn[0] * Math.cos(a) + dn[1] * Math.sin(a), (-dn[0] * Math.sin(a) + dn[1] * Math.cos(a)) * o.side];
  const pose = handPose(o.kind, o.t, o.opts, o.L, o.seed ?? 12, !!o.held), C = SKIN[o.who];
  const d = drawTrueHand(pose, {skin: C.skin, shade: C.shade, ink: INK, L: o.L, inkW: o.ink, innerW: Math.max(1.6, o.ink * 0.4), uid: o.uid, flesh: {down, wrist: {back: 0, w: o.wristW, ink: o.ink * 0.5, at: [0, 0]}}}, !!o.held, 'h');
  const tf = `translate(${f1(o.x)} ${f1(o.y)}) rotate(${o.ang.toFixed(2)}) scale(1 ${o.side})`, ax = d.anchor[0], ay = d.anchor[1] * o.side;
  return {back: <g transform={tf}>{d.back}</g>, front: <g transform={tf}>{d.front}</g>, anchor: [o.x + Math.cos(a) * ax - Math.sin(a) * ay, o.y + Math.sin(a) * ax + Math.cos(a) * ay], pose};
};
const bladeD = (x: number, y: number, L: number, w: number, a: number) => {
  const tx = x + Math.sin(a) * L, ty = y - Math.cos(a) * L, mx = x + Math.sin(a * 0.4) * L * 0.5, my = y - L * 0.55;
  return `M ${f1(x - w)} ${f1(y)} Q ${f1(mx - w * 0.6)} ${f1(my)} ${f1(tx)} ${f1(ty)} Q ${f1(mx + w * 0.6)} ${f1(my)} ${f1(x + w)} ${f1(y)} Z`;
};
type FrontQ = {x?: number; y?: number; scale?: number; t?: number; seed?: number; turn?: number; tilt?: number; headOffset?: [number, number]; eyesClosed?: number; acting?: unknown};
const breathOf = (t: number, seed: number) => 1.1 * Math.sin((t + seed) * 1.75);
const FrontPerson: React.FC<{id: string; who: Who; hk: number; q: FrontQ; tense?: number; /** seen from behind: the nape, no collarbones */ back?: boolean; body: React.ReactNode; locks?: React.ReactNode; /** the picture-right arm is raised and is drawn here, in the units of BODY, growing out of the shoulder */ arm?: ArmPose}> = ({id, who, hk, q, tense = 0, back, body, locks, arm}) => {
  const eve = who === 'eve', C = SKIN[who], x = q.x ?? 0, y = q.y ?? 0, sB = (q.scale ?? 1) * hk, s = sB * FIT, t = q.t ?? 0, seed = q.seed ?? 0;
  const act = q.acting ? actingAt(t, 30, q.acting as Cue[], {holy: true, facing: 1, seed}).out : null;
  const follow = act ? `translate(${x} ${f1(y + act.bodyDy * s)}) rotate(${act.bodyRot.toFixed(3)}) scale(${act.bodySx.toFixed(4)} ${act.bodySy.toFixed(4)}) translate(${-x} ${-y})` : undefined;
  const sway = Math.sin(t * 0.35 + seed * 1.7) * 0.7, tf = `translate(${f1(x)} ${f1(y)}) scale(${sB.toFixed(4)}) rotate(${sway.toFixed(3)})`;
  const ha = (Math.sin(t * 0.27 + seed * 2.3) * 1.6 * (1 - (q.eyesClosed ?? 0)) + (q.turn ?? 0) * 3 + (q.tilt ?? 0) + (act?.tilt ?? 0)) * D2R, ho: Pt = [((q.headOffset?.[0] ?? 0) + (act?.headOffset[0] ?? 0)) * FIT, ((q.headOffset?.[1] ?? 0) + (act?.headOffset[1] ?? 0)) * FIT];
  const H = (px: number, py: number): Pt => { const X = px + ho[0], Y = py + ho[1] + 464.6; return [X * Math.cos(ha) - Y * Math.sin(ha), X * Math.sin(ha) + Y * Math.cos(ha) - 464.6]; };
  const path = (P: Pt[]) => `M ${P.map((c) => `${f1(c[0])} ${f1(c[1])}`).join(' L ')} Z`, mir = (P: Pt[]): Pt[] => P.concat(P.slice().reverse().map((c): Pt => [-c[0], c[1]]));
  // the outline of the head: Eve's long oval; Adam's beard with its two lower corners
  const ov = (rx: number, ry: number, a0: number, a1: number, n = 18): Pt[] => Array.from({length: n + 1}, (_, i) => { const a = lerp(a0, a1, i / n) * D2R; return [rx * Math.sin(a), -604.9 - ry * Math.cos(a)] as Pt; });
  const head = mir(back ? [[0, -840], [190, -840], [190, -526], [101, -526], ...ov(109, 141, 125, 180)] : eve ? [[0, -840], [210, -840], [210, -512], [98, -512], ...ov(105, 151.5, 128, 180)] : [[0, -840], [190, -840], [190, -520], [104, -500], [97, -479], [80, -476], [60, -474.5], [44, -471], [24, -467.5], [0, -467]]).map((c) => H(c[0], c[1]));
  const chin = mir(eve ? ov(107, 152, 96, 180) : back ? ov(107, 139, 96, 180) : [[104, -560], [104, -500], [96, -481], [80, -478], [60, -471], [24, -466], [0, -465]]).map((c) => H(c[0], c[1]));
  // the shoulders: from the neck, over the slope, round the top of the arm and down it
  const k = tense, n = eve ? 40 : 56, xs = (eve ? 104 : 122) - 7 * k, xa = (eve ? 119 : 143) - 8 * k, ys = (eve ? -440 : -443) - 11 * k + breathOf(t, seed);
  const side = (g: 1 | -1) => `M ${f1(g * n)} -482 C ${f1(g * (n + 3))} -462, ${f1(g * n * 1.45)} ${f1(ys - 7)}, ${f1(g * xs * 0.78)} ${f1(ys - 1.5)} C ${f1(g * xs * 0.95)} ${f1(ys + 1.5)}, ${f1(g * (xa - 1))} ${f1(ys + 10)}, ${f1(g * xa)} ${f1(ys + 34)} C ${f1(g * (xa + 2))} ${f1(ys + 60)}, ${f1(g * (xa + 3))} -350, ${f1(g * (xa + 1))} -318`;
  const R = side(1), Lr = `L ${f1(-(xa + 1))} -318 C ${f1(-(xa + 3))} -350, ${f1(-(xa + 2))} ${f1(ys + 60)}, ${f1(-xa)} ${f1(ys + 34)} C ${f1(-(xa - 1))} ${f1(ys + 10)}, ${f1(-xs * 0.95)} ${f1(ys + 1.5)}, ${f1(-xs * 0.78)} ${f1(ys - 1.5)} C ${f1(-n * 1.45)} ${f1(ys - 7)}, ${f1(-(n + 3))} -462, ${f1(-n)} -482 Z`, skin = `${R} ${Lr}`;
  // under a raised arm the outline runs off the shoulder straight into the arm's own upper edge, and the trunk's side line starts in the armpit, behind the arm
  const aj = (() => { if (!arm) return null; const {S, E, W} = arm, dx = 2 * E[0] - (S[0] + W[0]) / 2 - S[0], dy = 2 * E[1] - (S[1] + W[1]) / 2 - S[1], l = Math.hypot(dx, dy) || 1; return {top: `M ${n} -482 C ${n + 3} -462, ${f1(n * 1.45)} ${f1(ys - 7)}, ${f1(xs * 0.72)} ${f1(ys - 2)} Q ${f1(xs * 0.82)} ${f1(ys - 0.5)}, ${f1(S[0] + dy / l * 25 + dx / l * 3)} ${f1(S[1] - dx / l * 25 + dy / l * 3)}`, side: `M ${f1(xs - 7)} ${f1(ys + 62)} C ${f1(xs - 8)} -372, ${f1(xs - 9)} -345, ${f1(xs - 9)} -318`}; })();
  const skinR = aj ? `${aj.top} L ${f1(xs - 9)} ${f1(ys + 50)} L ${f1(xs - 9)} -318 ${Lr}` : skin;
  const cb = (g: 1 | -1) => `M ${g * 15} ${f1(ys + 23)} C ${g * 34} ${f1(ys + 18)}, ${g * 58} ${f1(ys + 17 - 3 * k)}, ${f1(g * xs * 0.8)} ${f1(ys + 11 - 3 * k)}`;
  return (
    <g>
      {eve && body}
      <defs>
        <clipPath id={`${id}bs`} clipPathUnits="userSpaceOnUse"><path d={skinR} /></clipPath>
        <clipPath id={`${id}hd`} clipPathUnits="userSpaceOnUse"><path d={path(head)} transform={`${follow ?? ''} ${tf}`} /></clipPath>
        {/* the rig's own chest line (it stands still while the head sinks) is never let through beside the chin */}
        <clipPath id={`${id}bl`} clipPathUnits="userSpaceOnUse"><path d="M -500 -1000 H 500 V -474 H 38 V -440 H -38 V -474 H -500 Z" transform={`${follow ?? ''} ${tf}`} /></clipPath>
        {/* the locks alone: SinCast's shoulder cover is laid with them, and over dark hair it paints a tab of skin: that part is left out */}
        <clipPath id={`${id}lk`} clipPathUnits="userSpaceOnUse"><path clipRule="evenodd" d="M -400 -900 H 400 V 100 H -400 Z M -109 -468 H 109 V -300 H -109 Z" transform={`${follow ?? ''} ${tf}`} /></clipPath>
        <filter id={`${id}sf`} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation={3.2 * sB} /></filter>
      </defs>
      <g transform={follow}><g transform={tf}>
        {/* the hair behind the neck, plain and dark (Eve): nothing of the rig's own hair ends shows between the jaw and the locks */}
        {eve && <path d="M -148 -590 L 148 -590 C 154 -520, 146 -450, 140 -384 L -140 -384 C -146 -450, -154 -520, -148 -590 Z" fill="#1D130E" />}
        <path d={skinR} fill={C.skin} />
        <g clipPath={`url(#${id}bs)`}>
          <path d={`M ${f1(xa - 20)} ${f1(ys - 12)} C ${f1(xa - 25)} ${f1(ys + 30)}, ${f1(xa - 23)} ${f1(ys + 60)}, ${f1(xa - 26)} -318 L ${xa + 20} -318 L ${xa + 20} ${f1(ys - 20)} Z`} fill={C.shade} opacity={0.62} />
          <g transform="translate(-3 17)"><path d={path(chin)} fill={C.shade} opacity={0.85} /></g>
          <path d={back ? '' : `${cb(1)} ${cb(-1)}`} fill="none" stroke={C.shade} strokeWidth={5} strokeLinecap="round" opacity={0.8} />
          <path d={`M ${f1(-xs * 0.86)} ${f1(ys + 8)} C ${f1(-(xa - 10))} ${f1(ys + 14)}, ${f1(-(xa - 9))} ${f1(ys + 28)}, ${f1(-(xa - 8))} ${f1(ys + 46)}`} fill="none" stroke={C.lit} strokeWidth={6} strokeLinecap="round" opacity={0.5} />
        </g>
        {aj && <path d={aj.side} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />}
        {arm && bareArm(`${id}a`, who, t, arm)}
        <path d={`${aj ? aj.top : R} ${side(-1)}`} fill="none" stroke={INK} strokeWidth={eve ? 7 : 7.6} strokeLinecap="round" strokeLinejoin="round" />
        {!eve && <path d={path(chin)} fill={back ? C.shade : '#231914'} stroke={INK} strokeWidth={back ? 7 : 3} strokeLinejoin="round" />}
      </g></g>
      <g clipPath={eve ? undefined : `url(#${id}bl)`}><g clipPath={`url(#${id}hd)`}>{body}</g></g>
      {locks && <g clipPath={`url(#${id}lk)`}>{locks}</g>}
      {!eve && !back && <g transform={follow}><g transform={tf}><path d={([1, -1] as const).map((g) => `M ${[[103, -540], [96, -494], [72, -484], [44, -479]].map(([a, b]) => H(g * a, b).map(f1).join(' ')).join(' L ')}`).join(' ')} fill="none" stroke="#1F1511" strokeWidth={13} strokeLinejoin="round" strokeLinecap="round" /></g></g>}
    </g>
  );
};
const HedgeRoots: React.FC<{id: string; x0: number; x1: number; foot: number; s: number; seed?: number; bark?: string; dark?: string}> = ({id, x0, x1, foot, s, seed = 2, bark = '#5C544A', dark = '#141A12'}) => {
  const n = Math.max(5, Math.round((x1 - x0) / (0.17 * s)));
  return (
    <g>
      <defs><filter id={`${id}f`} x="-20%" y="-100%" width="140%" height="300%"><feGaussianBlur stdDeviation={9} /></filter></defs>
      <ellipse cx={(x0 + x1) / 2} cy={foot + 2} rx={(x1 - x0) / 2 + 10} ry={0.085 * s} fill={dark} opacity={0.62} filter={`url(#${id}f)`} />
      <path d={`M ${x0 + 0.12 * s} ${foot - 0.3 * s} L ${x1 - 0.12 * s} ${foot - 0.3 * s} L ${x1 - 0.1 * s} ${foot - 0.02 * s} Q ${(x0 + x1) / 2} ${foot + 0.02 * s} ${x0 + 0.1 * s} ${foot - 0.02 * s} Z`} fill={dark} />
      {Array.from({length: n}, (_, i) => { const x = lerp(x0 + 0.16 * s, x1 - 0.16 * s, (i + 0.25 + 0.5 * h1(seed + i * 2.1)) / n), w = s * (0.015 + 0.013 * h1(seed + i * 3.7)), top = foot - s * (0.24 + 0.05 * h1(i)), a = (h1(seed * 3 + i) - 0.5) * 0.14 * s, fy = foot + 0.012 * s * (h1(i * 5.3) - 0.3);
        return <g key={i}><path d={`M ${f1(x - w * 1.5)} ${f1(fy)} Q ${f1(x - w)} ${f1((fy + top) / 2)} ${f1(x + a - w * 0.7)} ${f1(top)} L ${f1(x + a + w * 0.7)} ${f1(top)} Q ${f1(x + w)} ${f1((fy + top) / 2)} ${f1(x + w * 1.6)} ${f1(fy)} Q ${f1(x)} ${f1(fy + w * 0.6)} ${f1(x - w * 1.5)} ${f1(fy)} Z`} fill={bark} stroke={INK} strokeWidth={3} strokeLinejoin="round" /></g>; })}
    </g>
  );
};
const FootGrass: React.FC<{x0: number; x1: number; y: number; h: number; tone: [string, string]; t: number; seed?: number; dense?: number; ink?: number}> = ({x0, x1, y, h, tone, t, seed = 1, dense = 1, ink = 0}) => {
  const n = Math.round(((x1 - x0) / (h * 0.16)) * dense);
  return <g>{Array.from({length: n}, (_, i) => { const x = lerp(x0, x1, (i + h1(seed + i)) / n), clump = 0.55 + 0.45 * Math.sin(x * 0.021 + seed) * Math.sin(x * 0.0083 + seed * 2), L = h * (0.4 + 0.75 * h1(seed * 3 + i)) * (0.55 + 0.6 * clump), yy = y + (h1(seed * 5 + i * 1.9) - 0.35) * h * 0.3;
    return <path key={i} d={bladeD(x, yy, L, h * 0.028 + 1, ((h1(seed * 7 + i) - 0.5) * 46 + Math.sin(t * 1.1 + i) * 2.4) * D2R)} fill={hexMix(tone[0], tone[1], h1(seed * 11 + i))} stroke={ink ? hexMix(INK, tone[0], 0.55) : undefined} strokeWidth={ink || undefined} strokeLinejoin="round" />; })}</g>;
};
const LeafMass: React.FC<{x: number; y: number; rx: number; ry: number; leaf: number; t: number; seed?: number; css?: string}> = ({x, y, rx, ry, leaf, t, seed = 1, css = 'saturate(0.4) brightness(0.86)'}) => {
  const out: React.ReactNode[] = [], rows = Math.ceil((2 * ry) / (leaf * 0.5) - 1e-6); // the ratio is exactly 17 for FigBehind: without the 1e-6 a rounding crumb (17.000000000000004) made 18 rows on some frames, and every leaf jumped
  for (let r = rows; r >= 0; r--) { const v = (r / rows) * 2 - 1, half = rx * Math.sqrt(Math.max(0.04, 1 - Math.pow(Math.max(0, -v), 2))), n = Math.ceil((2 * half) / (leaf * 0.55) - 1e-6); for (let c = 0; c <= n; c++) { const k = seed * 31 + r * 13 + c * 7; out.push(<FigLeaf key={`${r}-${c}`} x={x - half + (c / n) * 2 * half + (h1(k) - 0.5) * leaf * 0.4} y={y + v * ry + leaf * 0.4 + (h1(k + 1) - 0.5) * leaf * 0.3} s={(leaf / 105) * (0.8 + 0.4 * h1(k + 2))} rot={(h1(k + 3) - 0.5) * 100 + Math.sin(t + k) * 1.2} tone={h1(k + 4) > 0.55 ? 2 : 1} outline={2.4} flipX={h1(k + 5) > 0.5} />); } }
  return <g style={{filter: css}}>{out}</g>;
};
/** ONE ARM IN THE UNITS OF BODY: shoulder S, elbow E, wrist W, and the hand (`ang` = where its fingers point, degrees). */
type ArmPose = {S: Pt; E: Pt; W: Pt; ang: number; side: 1 | -1; kind: AnyHandKind; opts: HandOpts};
const HAND_L = 80;
const bareArm = (id: string, who: Who, t: number, a: ArmPose) => {
  const h = fleshHand({x: a.W[0], y: a.W[1], ang: a.ang, side: a.side, kind: a.kind, t, L: HAND_L, ink: 6.4, wristW: 13, opts: a.opts, uid: `${id}h`, who});
  return <g><Arm id={id} S={a.S} E={a.E} W={a.W} ws={25} we={18.5} ww={12} ink={7.2} who={who} lit={0.4} hand={a.ang} line={0.95} />{h.back}{h.front}</g>;
};
/** the acting's own body move and the idle sway of the rig, for art laid over it in the units of BODY */
const bodyFrame = (q: FrontQ, hk: number) => {
  const x = q.x ?? 0, y = q.y ?? 0, sB = (q.scale ?? 1) * hk, s = sB * FIT, t = q.t ?? 0, seed = q.seed ?? 0, act = q.acting ? actingAt(t, 30, q.acting as Cue[], {holy: true, facing: 1, seed}).out : null;
  return `${act ? `translate(${x} ${f1(y + act.bodyDy * s)}) rotate(${act.bodyRot.toFixed(3)}) scale(${act.bodySx.toFixed(4)} ${act.bodySy.toFixed(4)}) translate(${-x} ${-y}) ` : ''}translate(${f1(x)} ${f1(y)}) scale(${sB.toFixed(4)}) rotate(${(Math.sin(t * 0.35 + seed * 1.7) * 0.7).toFixed(3)})`;
};
/** A SLEEVE OF THE HIDE TUNIC AND THE HAND IN IT: one soft tube that grows out of the body's own shoulder (no round cap, no square
    elbow), a shade on the side away from the light, two folds at the bend, an open cuff with the wrist coming out of it. */
const Sleeve: React.FC<{id: string; who: Who; t: number; a: ArmPose}> = ({id, who, t, a}) => {
  const {S, E, W} = a, ink = 7.2, u0: Pt = [(W[0] - E[0]), (W[1] - E[1])], ul = Math.hypot(u0[0], u0[1]) || 1, u: Pt = [u0[0] / ul, u0[1] / ul], n: Pt = [-u[1], u[0]];
  // the middle line: straight, a round bend at the elbow, straight
  const p1: Pt = [lerp(E[0], S[0], 0.42), lerp(E[1], S[1], 0.42)], p2: Pt = [lerp(E[0], W[0], 0.42), lerp(E[1], W[1], 0.42)], end: Pt = [W[0] - u[0] * 15, W[1] - u[1] * 15], P: {p: Pt; w: number}[] = [];
  for (let i = 0; i <= 8; i++) P.push({p: [lerp(S[0], p1[0], i / 8), lerp(S[1], p1[1], i / 8)], w: lerp(31, 27, i / 8)});
  for (let i = 1; i <= 12; i++) P.push({p: bez2(p1, E, p2, i / 12), w: lerp(27, 24, i / 12)});
  for (let i = 1; i <= 6; i++) P.push({p: [lerp(p2[0], end[0], i / 6), lerp(p2[1], end[1], i / 6)], w: lerp(24, 21, i / 6)});
  const tube = (grow: number, col: string, off: Pt = [0, 0], k = 1) => P.slice(0, -1).map((q, i) => { const r = P[i + 1]; return <path key={i} d={`M ${f1(q.p[0] + off[0])} ${f1(q.p[1] + off[1])} L ${f1(r.p[0] + off[0])} ${f1(r.p[1] + off[1])}`} stroke={col} strokeWidth={2 * (q.w * k + grow)} strokeLinecap="round" fill="none" />; });
  const sd = S[0] < 0 ? -1 : 1, h = fleshHand({x: W[0] + u[0] * 3, y: W[1] + u[1] * 3, ang: a.ang, side: a.side, kind: a.kind, t, L: HAND_L, ink: 6.2, wristW: 13, opts: a.opts, uid: `${id}h`, who});
  const bent = c01((Math.hypot(S[0] - E[0], S[1] - E[1]) + ul - Math.hypot(S[0] - W[0], S[1] - W[1])) / 40), m = bez2(p1, E, p2, 0.5), inn: Pt = [(S[0] + W[0]) / 2 - E[0], (S[1] + W[1]) / 2 - E[1]], il = Math.hypot(inn[0], inn[1]) || 1, iu: Pt = [inn[0] / il, inn[1] / il];
  const cu = (d: number, w: number): Pt => [W[0] + u[0] * d + n[0] * w, W[1] + u[1] * d + n[1] * w], c = [cu(-15, 24.4), cu(3, 25.6), cu(3, -25.6), cu(-15, -24.4)], mid = cu(9, 0), S1: Pt = [S[0] - sd * 34, S[1] + 14];
  return (
    <g strokeLinejoin="round">
      <defs>
        {/* no line between the shoulder and the chest: the ink fades out on the body's side of the shoulder */}
        <radialGradient id={`${id}g`} gradientUnits="userSpaceOnUse" cx={0} cy={0} r={1} gradientTransform={`translate(${f1(S1[0])} ${f1(S1[1])}) scale(34 50)`}><stop offset="0.55" stopColor="#000" /><stop offset="1" stopColor="#fff" /></radialGradient>
        <mask id={`${id}m`} maskUnits="userSpaceOnUse" x={-500} y={-900} width={1000} height={1000}><rect x={-500} y={-900} width={1000} height={1000} fill={`url(#${id}g)`} /></mask>
        <mask id={`${id}k`} maskUnits="userSpaceOnUse" x={-500} y={-900} width={1000} height={1000}>{tube(0, '#fff')}</mask>
      </defs>
      <g mask={`url(#${id}m)`}>{tube(ink, INK)}</g>
      {tube(0, HIDE_CLOTH)}
      <g mask={`url(#${id}k)`}>
        <g mask={`url(#${id}m)`}>{tube(0, HIDE_SHADE)}{tube(0, HIDE_CLOTH, [-13, -5])}</g>
        {bent > 0.15 && <path d={`M ${f1(m[0] + iu[0] * 25)} ${f1(m[1] + iu[1] * 25)} Q ${f1(m[0] + iu[0] * 12 + iu[1] * 3)} ${f1(m[1] + iu[1] * 12 - iu[0] * 3)} ${f1(m[0] + iu[0] * 3 + iu[1] * 12)} ${f1(m[1] + iu[1] * 3 - iu[0] * 12)}`} fill="none" stroke="#8A6D41" strokeWidth={3.6} strokeLinecap="round" opacity={bent} />}
      </g>
      {/* the upper edge of the forearm, from the crook of the elbow to the cuff */}
      {bent > 0.15 && <path d={`M ${P.slice(14).map((q) => { const g = n[0] * iu[0] + n[1] * iu[1] > 0 ? 1 : -1; return `${f1(q.p[0] + g * n[0] * (q.w + ink / 2))} ${f1(q.p[1] + g * n[1] * (q.w + ink / 2))}`; }).join(' L ')}`} fill="none" stroke={INK} strokeWidth={ink} strokeLinecap="round" opacity={bent} />}
      {h.back}{h.front}
      {/* the open cuff lies over the wrist */}
      <path d={`M ${f1(c[0][0])} ${f1(c[0][1])} L ${f1(c[1][0])} ${f1(c[1][1])} Q ${f1(mid[0])} ${f1(mid[1])} ${f1(c[2][0])} ${f1(c[2][1])} L ${f1(c[3][0])} ${f1(c[3][1])}`} fill={HIDE_CLOTH} stroke={INK} strokeWidth={ink} />
      <path d={`M ${f1(cu(-15, 20.4)[0])} ${f1(cu(-15, 20.4)[1])} L ${f1(cu(-15, -20.4)[0])} ${f1(cu(-15, -20.4)[1])}`} stroke={HIDE_CLOTH} strokeWidth={ink + 5} />
    </g>
  );
};
/** the rig's own faint shade under the feet goes pale grey where the rays are laid over the figure: the shadow here is CastShade's */
const NO_POOL = {life: {groundShadow: false}} as object;
/** A PERSON IN THE HIDE TUNIC: the rig's body, the two sleeves drawn here, Eve's front locks over them. `cloth` = what lies on the
    chest under the arms (the fold a hand has taken hold of). */
const Robed: React.FC<{id: string; who: Who; hk: number; q: FrontQ; l: ArmPose; r: ArmPose; first?: 'l' | 'r'; cloth?: React.ReactNode}> = ({id, who, hk, q, l, r, first = 'l', cloth}) => {
  const C = who === 'eve' ? Eve : Adam, tf = bodyFrame(q, hk), t = q.t ?? 0, L = <Sleeve key="l" id={`${id}l`} who={who} t={t} a={l} />, R = <Sleeve key="r" id={`${id}r`} who={who} t={t} a={r} />, noArms = {layer: 'arms', armsBehind: {l: true, r: true}} as object;
  return (
    <g>
      <g transform={tf}>{who === 'eve' ? <path d="M -136 -590 L 136 -590 C 142 -520, 134 -460, 124 -414 L -124 -414 C -134 -460, -142 -520, -136 -590 Z" fill="#1D130E" /> : <path d="M -74 -520 L 74 -520 C 74 -480, 84 -462, 100 -446 L -100 -446 C -84 -462, -74 -480, -74 -520 Z" fill={ADAM_SKIN_SHADE} stroke={INK} strokeWidth={7} />}</g>
      <C state="tunic" {...(q as object)} {...NO_POOL} t={t} layer="body" />
      <g transform={tf}>{cloth}{first === 'l' ? [L, R] : [R, L]}</g>
      {who === 'eve' && <g><defs><clipPath id={`${id}lk`} clipPathUnits="userSpaceOnUse"><path clipRule="evenodd" d="M -400 -900 H 400 V 100 H -400 Z M -127 -447 H 127 V -100 H -127 Z" transform={tf} /></clipPath></defs><g clipPath={`url(#${id}lk)`}><C state="tunic" {...(q as object)} t={t} {...noArms} /></g></g>}
    </g>
  );
};

/* ------------------------------------------------------------------------------------------------ the evening's ground, and the shadows on it */
/** GRASS AND EARTH, flat art over the 3D floor (which is one blank tone and read as water, then as sand). Every tuft and every
    patch of worn earth stands at its own place in the world, so it keeps its place when the lens moves. `tone` = [ground far,
    ground near, earth, blade dark, blade light]; `x`, `z` = the stretch of ground (metres); `lane` 0..1 at a place = how bare
    it is there (a shadow is read on short grass). */
type Tone5 = [string, string, string, string, string];
const Turf: React.FC<{id: string; cam: Cam3; t: number; x: Pt; z: Pt; tone: Tone5; n?: number; seed?: number; h?: number; lane?: (x: number, z: number) => number; fade?: number}> = ({id, cam, t, x, z, tone, n = 900, seed = 1, h = 0.085, lane, fade = 0.35}) => {
  const y0 = place(cam, [(x[0] + x[1]) / 2, 0, z[0]]).y, y1 = place(cam, [(x[0] + x[1]) / 2, 0, z[0] + fade]).y, earth: React.ReactNode[] = [], tufts: React.ReactNode[] = [];
  for (let i = 0; i < 70; i++) { const wx = lerp(x[0], x[1], h1(seed * 5 + i * 2.3)), wz = lerp(z[0], z[1], h1(seed * 3 + i * 1.7)), q = place(cam, [wx, 0, wz]); if (q.depth < 0.5 || q.y > 2100 || q.x < -300 || q.x > 1380) continue; const el = (place(cam, [wx, 0, wz + 0.1]).y - q.y) / 0.1; earth.push(<ellipse key={i} cx={q.x} cy={q.y} rx={q.ppm * (0.14 + 0.34 * h1(i * 3.1))} ry={Math.max(2, el * (0.06 + 0.13 * h1(i * 4.7)))} fill={i % 3 === 0 ? tone[3] : tone[2]} opacity={i % 3 === 0 ? 0.16 : 0.42} />); }
  for (let i = 0; i < n; i++) {
    const wx = lerp(x[0], x[1], h1(seed * 9 + i * 1.37)), wz = lerp(z[0], z[1], (i + h1(seed + i)) / n), bare = lane ? lane(wx, wz) : 0; if (h1(seed + i * 3.3) < bare * 0.7) continue;
    const q = place(cam, [wx, 0, wz]); if (q.depth < 0.5 || q.x < -120 || q.x > 1200 || q.y > 2060) continue;
    const L = q.ppm * h * lerp(1, 0.6, bare) * (0.65 + 0.8 * h1(i * 2.9)), b = 4 + (i % 2);
    tufts.push(<g key={i}><ellipse cx={q.x} cy={q.y} rx={L * 0.3} ry={L * 0.07} fill="#0E140C" opacity={0.2} />{Array.from({length: b}, (_, j) => { const a = ((j / (b - 1) - 0.5) * 66 + (h1(i * 5 + j) - 0.5) * 24 + Math.sin(t * 1.1 + i + j) * 2) * D2R; return <path key={j} d={bladeD(q.x + (j - (b - 1) / 2) * L * 0.05, q.y + L * 0.02, L * (0.65 + 0.5 * h1(i + j * 7)), L * 0.055, a)} fill={hexMix(tone[3], tone[4], h1(i * 7 + j * 3))} />; })}</g>);
  }
  return (
    <g>
      <defs>
        <linearGradient id={`${id}g`} gradientUnits="userSpaceOnUse" x1={0} y1={y0} x2={0} y2={1920}><stop offset="0" stopColor={tone[0]} /><stop offset="1" stopColor={tone[1]} /></linearGradient>
        <linearGradient id={`${id}m`} gradientUnits="userSpaceOnUse" x1={0} y1={y0} x2={0} y2={Math.max(y0 + 8, y1)}><stop offset="0" stopColor="#fff" stopOpacity={0} /><stop offset="1" stopColor="#fff" /></linearGradient>
        <mask id={`${id}k`} maskUnits="userSpaceOnUse" x={-100} y={y0} width={1280} height={2100}><rect x={-100} y={y0} width={1280} height={2100} fill={`url(#${id}m)`} /></mask>
        <filter id={`${id}f`} x="-40%" y="-80%" width="180%" height="260%"><feGaussianBlur stdDeviation={8} /></filter>
      </defs>
      <g mask={`url(#${id}k)`}><rect x={-100} y={y0} width={1280} height={2100} fill={`url(#${id}g)`} /><g filter={`url(#${id}f)`}>{earth}</g></g>
      {/* far to near already: `wz` grows with i, so the order never changes while the lens moves */}
      {tufts}
    </g>
  );
};
/** half the outline of each of the two, crown to foot, in the units of BODY (y up is negative): hair and beard, neck, sloping
    shoulders (Adam as in SinShotsC's HALF); Eve with her long hair to the shoulders. `robe`: the hide tunic to the feet. */
const OUT: Record<Who, {top: Pt[]; bare: Pt[]; robe: Pt[]}> = {
  adam: {top: [[0, -757], [30, -754], [60, -741], [84, -717], [99, -684], [104, -650], [103, -622], [109, -600], [106, -574], [99, -556], [93, -530], [79, -506], [60, -490], [49, -474], [53, -460], [84, -449], [120, -436], [142, -412], [150, -372], [152, -322]], bare: [[150, -268], [148, -200], [140, -120], [90, -60], [0, -50]], robe: [[150, -262], [145, -210], [137, -150], [132, -80], [130, -8], [70, 2], [0, 2]]},
  eve: {top: [[0, -757], [40, -753], [84, -738], [120, -706], [142, -660], [150, -610], [156, -560], [166, -510], [168, -478], [150, -456], [128, -446], [130, -432], [140, -410], [144, -372], [142, -322]], bare: [[140, -268], [138, -200], [130, -120], [90, -60], [0, -50]], robe: [[136, -262], [131, -210], [124, -150], [119, -80], [117, -8], [60, 2], [0, 2]]},
};
const ringOf = (who: Who, robe: boolean): Pt[] => {
  const half = [...OUT[who].top, ...(robe ? OUT[who].robe : OUT[who].bare)].map(([x, y]): Pt => (y < -474 ? [x * 0.87, -474 + (y + 474) * 0.87] : [x, y])), ring = [...half, ...half.slice(1, -1).reverse().map(([x, y]): Pt => [-x * (y > -430 ? 1.04 : 1), y + (y > -470 && y < -200 ? 6 : 0)])], n = ring.length, out: Pt[] = [];
  for (let i = 0; i < n; i++) { const [a, b, c, d] = [ring[(i + n - 1) % n], ring[i], ring[(i + 1) % n], ring[(i + 2) % n]]; for (let j = 0; j < 5; j++) { const u = j / 5, f = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u); out.push([f(0), f(1)]); } }
  return out;
};
const RING = {adam: {bare: ringOf('adam', false), robe: ringOf('adam', true)}, eve: {bare: ringOf('eve', false), robe: ringOf('eve', true)}};
/** THE SHADOWS THAT LIE ON THE GROUND: each point of an outline stands at its height above the ground, and its shadow falls `r`
    metres along `dir` for every metre of height. So a shadow starts at the feet (or at the foot of the bush) and stretches
    away in the lens's own perspective. `bush`: the fig bush's own, lighter (leaves let light through), with a leafy edge. */
const CastShade: React.FC<{id: string; cam: Cam3; dir: Pt; r: number; dark?: number; soft?: number; who: {who: Who; at: V3; robe?: boolean}[]; bush?: {x0: number; x1: number; z: number; h: number}}> = ({id, cam, dir, r, dark = 0.6, soft = 4, who, bush}) => {
  const path = (pts: V3[]) => { const o: string[] = []; for (const [px, hgt, pz] of pts) { const h = Math.max(0, hgt), q = projectPoint(cam, [px + dir[0] * h * r, 0.01, pz + dir[1] * h * r]); if (q.depth < 0.35) continue; o.push(`${f1(q.x)} ${f1(q.y)}`); } return o.length > 3 ? `M ${o.join(' L ')} Z` : ''; };
  const men = who.map((w) => { const k = (w.who === 'adam' ? ADAM_BODY : EVE_BODY).heightK / 400; return path(RING[w.who][w.robe ? 'robe' : 'bare'].map(([x, y]): V3 => [w.at[0] + x * k * dir[1], w.at[1] - y * k, w.at[2] - x * k * dir[0]])); });
  const leafy = bush ? path([[bush.x0, 0, bush.z - 0.2], ...Array.from({length: 90}, (_, i): V3 => { const u = i / 89, e = Math.pow(Math.sin(Math.PI * c01(0.02 + 0.96 * u)), 0.42); return [lerp(bush.x0, bush.x1, u), bush.h * e * (0.92 + 0.07 * Math.abs(Math.sin(i * 0.61)) + 0.05 * Math.sin(i * 1.9)), bush.z]; }), [bush.x1, 0, bush.z - 0.2]]) : '';
  return (
    <g>
      <defs>
        <filter id={`${id}f`} filterUnits="userSpaceOnUse" x={-300} y={-300} width={1680} height={2520}><feGaussianBlur stdDeviation={soft} /></filter>
        <mask id={`${id}m`} maskUnits="userSpaceOnUse" x={-300} y={-300} width={1680} height={2520}><g filter={`url(#${id}f)`}>{leafy && <path d={leafy} fill="#A8A8A8" />}{men.map((d, i) => d && <path key={i} d={d} fill="#FFF" />)}</g></mask>
      </defs>
      <rect x={-300} y={-300} width={1680} height={2520} fill="#0B120E" opacity={dark} mask={`url(#${id}m)`} />
    </g>
  );
};
/** a broad soft patch of warm light on the ground (never a ring) */
const Glow: React.FC<{id: string; x: number; y: number; rx: number; ry: number; k: number; color?: string}> = ({id, x, y, rx, ry, k, color = '#FFDC7E'}) => (k <= 0.004 ? null : <g opacity={k}><defs><radialGradient id={id}><stop offset="0" stopColor={color} stopOpacity={0.9} /><stop offset="0.5" stopColor={color} stopOpacity={0.5} /><stop offset="1" stopColor={color} stopOpacity={0} /></radialGradient></defs><ellipse cx={x} cy={y} rx={rx} ry={ry} fill={`url(#${id})`} /></g>);
/** the ground of the evening, of the ground where the warm rays stand, and of the gold at the end */
const T_EVE: Tone5 = ['#5E7862', '#3C5442', '#6F6A52', '#29442F', '#86A47A'], T_WARM: Tone5 = ['#93924E', '#565F36', '#8C784C', '#33491F', '#A8A652'], T_GOLD: Tone5 = ['#B3B24E', '#7F8D3C', '#B0964E', '#4A6A28', '#BCC25A'];
const toneMix = (a: Tone5, b: Tone5, k: number): Tone5 => a.map((c, i) => hexMix(c, b[i], c01(k))) as Tone5;
/** the leaves of the evening's fig bush: muted and cooled, less so as the garden warms */
const leafCss = (warm: number, b = 1) => `saturate(${lerp(0.72, 0.88, warm).toFixed(4)}) brightness(${(lerp(0.66, 0.88, warm) * b).toFixed(4)}) hue-rotate(${lerp(34, 6, warm).toFixed(2)}deg)`;
/** the fig behind the two: leaves over SinWorld's smooth 3D hump, which stood round their heads like a green stone */
const FigBehind: React.FC<{cam: Cam3; t: number; warm: number}> = ({cam, t, warm}) => { const m = place(cam, [HIDE[0], 0, HIDE[2] - 0.6]); return <LeafMass x={m.x} y={m.y - 0.9 * m.ppm} rx={1.5 * m.ppm} ry={1.02 * m.ppm} leaf={0.24 * m.ppm} t={t} seed={3} css={`${leafCss(warm, 0.72)} blur(1.2px)`} />; };
/** ONE LAYOUT A SHOT. The bush, its stems and its grass count their leaves and blades from widths in px; a width that drifts with the
    lens changes the count, and then every leaf jumps. So they are laid out ONCE, for the shot's middle lens `cam0`, and the whole
    layer is moved with the lens: `tf`. `now` = a picture x of the layout as it is on this frame; `top` turns a top edge that is
    known in the picture of this frame (the collar line) into the layout's own numbers. */
const hold = (cam: Cam3, cam0: Cam3, at: V3) => {
  const P = place(cam, at), R = place(cam0, at), k = P.ppm / R.ppm, now = (x: number) => P.x + (x - R.x) * k;
  return {R, now, tf: `translate(${P.x.toFixed(3)} ${P.y.toFixed(3)}) scale(${k.toFixed(6)}) translate(${(-R.x).toFixed(3)} ${(-R.y).toFixed(3)})`, top: (f: (x: number) => number) => (x: number) => R.y + (f(now(x)) - P.y) / k};
};
/** the foot of the bush: its dark inside, its stems in the earth, the grass that stands before them */
const BushFoot: React.FC<{id: string; x0: number; x1: number; foot: number; m: number; t: number; front?: boolean}> = ({id, x0, x1, foot, m, t, front}) => (front
  ? <FootGrass x0={x0 - 0.1 * m} x1={x1 + 0.1 * m} y={foot + 0.03 * m} h={0.15 * m} tone={['#22392A', '#6E8C66']} t={t} seed={7} dense={0.8} ink={1.2} />
  : <HedgeRoots id={id} x0={x0} x1={x1} foot={foot} s={m} bark="#4E4A44" dark="#0E1712" />);

/* ------------------------------------------------------------------------------------------------ the rays' walk (shots 34, 35) */
const bez3 = (p: Pt[], q: number): Pt => { const v = 1 - q, a = v * v * v, b = 3 * v * v * q, c = 3 * v * q * q, d = q * q * q; return [a * p[0][0] + b * p[1][0] + c * p[2][0] + d * p[3][0], a * p[0][1] + b * p[1][1] + c * p[2][1] + d * p[3][1]]; };
/** from behind the far broad tree, round its trunk, to the trees of the hiding place */
const WALK: Pt[] = [[HIDE[0] + 2.4, HIDE[2] - 9.6], [HIDE[0] + 1.9, HIDE[2] - 7.4], [HIDE[0] + 0.9, HIDE[2] - 5.0], RAY_STOP];
const T_STOP = W.where + 0.5;
/** where the rays are at `t`: a steady walking pace with the small rhythm of steps, slowing to a stop as He speaks */
const rayWalk = (t: number): {at: Pt; lean: number; k: number; going: number} => {
  const tau = c01((t - CUT[34]) / (T_STOP - CUT[34])), td = 0.74, q0 = tau < td ? tau : td + (tau - td) - ((tau - td) * (tau - td)) / (2 * (1 - td)), going = tau < td ? 1 : 1 - (tau - td) / (1 - td);
  const q = c01(q0 / (td + (1 - td) / 2) + 0.011 * Math.sin((t - CUT[34]) * 2 * Math.PI * 1.8) * going);
  // while they search, the shafts swing a little, the way a lamp is turned; standing, they are still
  return {at: bez3(WALK, q), lean: 15 + 6 * going + 3.5 * Math.sin((t - CUT[34]) * 2.6) * going, k: 0.92 + 0.08 * (1 - going), going};
};

/* ------------------------------------------------------------------------------------------------ people */
type RigX = Record<string, unknown>;
/** `lookX` / `lookY` in a shot = where the eyes look (the rig's `aim`: x positive = picture right, y negative = up) */
const eyesOf = (o: RigX): RigX => { const {lookX, lookY, ...r} = o; return lookX !== undefined || lookY !== undefined ? {...r, aim: [lookX ?? 0, lookY ?? 0]} : r; };
/** THE RIG'S OWN DIP BEFORE A CHANGE OF FACE (coordinator, after builder A measured it): before every later `acting` cue the
    rig squashes the whole body 2.5 % for 4 frames and lets go in 3. On a whole figure that is nothing; on shot 40's close
    head it measured 62 px down and back in a quarter of a second, a hiccup exactly where his face is meant to lift. This
    is the lift in px that takes four fifths of it back, for every later cue in the list. */
const dipLift = (t: number, acting: unknown, pxPerUnit: number) => {
  let lift = 0; const list = (Array.isArray(acting) ? acting : []) as [number, string, number?][];
  for (let i = 1; i < list.length; i++) { const f = t * 30, f0 = list[i][0] * 30; if (f >= f0 - 4 && f < f0 + 3) lift = Math.max(lift, 0.8 * 25 * pxPerUnit * Math.sin((c01(f < f0 ? (f - (f0 - 4)) / 4 : 1 - (f - f0) / 3) * Math.PI) / 2)); }
  return lift;
};
const liftOf = (p: PP, t: number, x: RigX, hk: number) => ((p as {y?: number}).y ?? 0) - dipLift(t, x.acting, ((p as {scale?: number}).scale ?? 1) * FIT * hk);
/** THE TWO, drawn through this file's own bodies. 'leaves': FrontPerson (neck, shoulders and upper arms as one skin), `arm` = the
    raised picture-right arm. 'tunic': Robed with its two sleeves. */
type Extra = {arm?: ArmPose; l?: ArmPose; r?: ArmPose; first?: 'l' | 'r'; cloth?: React.ReactNode; tense?: number};
const bodyAt = (who: Who, seed: number) => (pos: V3, state: 'leaves' | 'tunic', t: number, props: (p: PP) => RigX, o: Partial<SinP3> = {}, wrap?: (p: PP, el: React.ReactNode) => React.ReactNode): SinP3 => {
  const B = who === 'adam' ? ADAM_BODY : EVE_BODY, C = who === 'adam' ? Adam : Eve;
  return {id: who, pos, height: 1.8 * B.heightK, ...o, draw: (p) => {
    const {arm, l, r, first, cloth, tense, ...x} = eyesOf(props(p)) as RigX & Extra, q = {...p, y: liftOf(p, t, x, B.heightK), t, seed, ...x}, id = `d${who}${Math.round(pos[0] * 100)}${state}`.replace(/[^a-z0-9]/gi, '_'), noArms = {layer: 'arms', armsBehind: {l: true, r: true}} as object;
    const el = state === 'tunic' ? <Robed id={id} who={who} hk={B.heightK} q={q} l={l ?? HANG(-1)} r={r ?? HANG(1)} first={first} cloth={cloth} />
      : <FrontPerson id={id} who={who} hk={B.heightK} q={q} tense={tense} body={<C state="leaves" {...q} layer="body" />} locks={who === 'eve' ? <C state="leaves" {...q} {...noArms} /> : undefined} arm={arm} />;
    return wrap ? wrap(p, el) : el;
  }};
};
const adamAt = bodyAt('adam', 3), eveAt = bodyAt('eve', 12);
/** an arm that hangs, a little away from the body, the thumb toward it */
const HANG = (sd: 1 | -1, out = 0): ArmPose => ({S: [sd * 97, -412], E: [sd * (121 + out), -318], W: [sd * (117 + out), -232], ang: 90 + sd * 4, side: sd, kind: 'relaxed', opts: {roll: sd > 0 ? 30 : 18, curl: [4, 8, 12, 18]}});
const mixPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
/** from one arm pose to another: the elbow and the wrist go on their own bent ways, the hand turns late */
const mixArm = (a: ArmPose, b: ArmPose, k: number, bow: Pt = [0, 0], turnAt = 0.45): ArmPose => { const m = (p: Pt, q: Pt): Pt => [(p[0] + q[0]) / 2 + bow[0], (p[1] + q[1]) / 2 + bow[1]], h = c01((k - 0.25) / 0.6); return {S: mixPt(a.S, b.S, k), E: mixPt(a.E, b.E, k), W: bez2(a.W, m(a.W, b.W), b.W, k), ang: lerp(a.ang, b.ang, h), side: b.side, kind: k < turnAt ? a.kind : b.kind, opts: k < turnAt ? {...a.opts, roll: lerp(a.opts.roll ?? 0, b.opts.roll ?? 0, h)} : {...b.opts, roll: lerp(a.opts.roll ?? 0, b.opts.roll ?? 0, h)}}; };
const bez2 = (a: Pt, c: Pt, b: Pt, k: number): Pt => { const v = 1 - k; return [v * v * a[0] + 2 * v * k * c[0] + k * k * b[0], v * v * a[1] + 2 * v * k * c[1] + k * k * b[1]]; };

/** a crouching body is cut off inside the bush (its let-down legs must never show under the leaves) */
const cutBelow = (id: string, yMax: number) => (_p: PP, el: React.ReactNode) => <g><defs><clipPath id={id}><rect x={-400} y={-400} width={1880} height={yMax + 400} /></clipPath></defs><g clipPath={`url(#${id})`}>{el}</g></g>;
/* ============================================================================================================ SHOT 34 */
/** THE COOL OF THE DAY. Wide, a slow sideways move (the two near trunks slide over the deep garden). The two crouch behind
    the fig bush; their long hard shadows still lie toward us. Far behind them the rays come on between the trunks. */
const Shot34: React.FC<{t: number}> = ({t}) => {
  const u = c01((t - CUT[34]) / (CUT[35] - CUT[34])), ck = 0.75 * u + 0.25 * ease(u);
  const camAt = (k: number) => frameExact(0, [HIDE[0] + 0.05, 0.95, HIDE[2] - 0.2], 6.0, 850, lerp(-9, -1, k), 8, 34, 540) as Cam3, cam = camAt(ck), cam0 = camAt(0.5);
  const ray = rayWalk(t), look = eveningLook(0.12 + 0.1 * u);
  // the light clears the far trunk on "first": they sink lower behind the leaves
  const duck = sm(W.first - 0.35, W.first + 0.35, t), A: V3 = [A_HIDE[0], SINK - 0.08 * duck, A_HIDE[2]], E: V3 = [E_HIDE[0], SINK - 0.05 - 0.1 * duck, E_HIDE[2]];
  const pa = place(cam, A), pe = place(cam, E), ca = collarY(pa, ADAM_BODY.heightK), ce = collarY(pe, EVE_BODY.heightK);
  const mid: V3 = [HIDE[0], 0, BUSH_Z + 0.12], bl = place(cam0, [HIDE[0] - 1.72, 0, BUSH_Z]), br = place(cam0, [HIDE[0] + 1.72, 0, BUSH_Z]), bm = place(cam0, mid), H = hold(cam, cam0, mid), yb = place(cam, mid).y;
  // a bush, not a hedge: the top is uneven and both ends round down to the ground inside the picture
  const top = (x: number) => { const base = lerp(ca, ce, sm(pa.x + 50, pe.x - 50, x)) - 5 + 7 * Math.sin(x * 0.023 + 1) + 9 * Math.sin(x * 0.011 + 2), e = c01(1 - Math.min(x - H.now(bl.x), H.now(br.x) - x) / 150); return base + (yb - 40 - base) * (1 - Math.sqrt(1 - e * e)); };
  const cutY = Math.max(ca, ce) + 150;
  // he listens over his shoulder toward the light; she looks to him; then both go down
  const people: SinP3[] = [
    adamAt(A, 'leaves', t, () => ({acting: [[-1, 'afraid', 0.6]], turn: lerp(0.3, 0.12, duck), pitch: lerp(0.05, 0.3, duck), lookX: lerp(0.7, 0.2, duck), lookY: lerp(-0.1, 0.5, duck), tilt: -2 - 2 * duck, eyesClosed: 0.3 * duck}), {dim: 0.3}, cutBelow('d34ca', cutY)),
    eveAt(E, 'leaves', t, () => ({acting: [[-1, 'afraid', 0.55]], turn: lerp(-0.3, -0.16, duck), pitch: lerp(0.08, 0.34, duck), lookX: lerp(-0.6, -0.1, duck), lookY: lerp(0, 0.5, duck), tilt: 3 + 2 * duck, eyesClosed: 0.3 * sm(W.first, W.first + 0.5, t)}), {dim: 0.3}, cutBelow('d34ce', cutY)),
  ];
  return (
    <SinStage t={t} cam={cam} look={look} seed="d34" people={people}
      set={<><Garden t={t} look={look} /><WarmPool at={ray.at} r={[4.8, 4.4]} k={ray.k} /><Shafts3D cam={cam} at={ray.at} k={ray.k} t={t} lean={ray.lean} w={5.0} n={5} h={16} /></>}
      ground={<><HideGround cam={cam} A={A} E={E} id="d34" t={t} x0={HIDE[0] - 1.72} x1={HIDE[0] + 1.72} /><FigBehind cam={cam} t={t} warm={0.05} /></>}
      over={<g transform={H.tf}><BushFoot id="d34f" x0={bl.x} x1={br.x} foot={bm.y} m={bm.ppm} t={t} /><Bush id="d34b" top={H.top(top)} x0={bl.x} x1={br.x} bottom={bm.y - 0.15 * bm.ppm} leaf={0.2 * bm.ppm} look={look} t={t} warm={0.05} seed={4} /><BushFoot front id="d34g" x0={bl.x} x1={br.x} foot={bm.y} m={bm.ppm} t={t} /></g>} />
  );
};

/** the two behind the bush for one camera: where they are on screen, the leaf line that hides everything below the
    collarbones, and where their let-down bodies are cut off */
const hidePair = (cam: Cam3, A: V3, E: V3, dip = 0) => {
  const pa = place(cam, A), pe = place(cam, E), ca = collarY(pa, ADAM_BODY.heightK), ce = collarY(pe, EVE_BODY.heightK);
  // `dip`: the leaves are lower between the two (px), so the arm that comes out over them is seen from the elbow
  const x0 = pa.x + 52 * pa.scale * ADAM_BODY.heightK, x1 = pe.x - 150 * pe.scale * EVE_BODY.heightK, gap = (x: number) => (x <= x0 || x >= x1 ? 0 : sm(x0, x0 + 0.34 * (x1 - x0), x) * (1 - sm(x0 + 0.66 * (x1 - x0), x1, x)));
  const top = (x: number) => lerp(ca, ce, sm(pa.x + 60, pe.x - 60, x)) - 6 + 7 * Math.sin(x * 0.023 + 1) + 6 * Math.sin(x * 0.009 + 2) + dip * gap(x);
  return {pa, pe, ca, ce, top, cutY: Math.max(ca, ce) + 170};
};

/* ============================================================================================================ SHOT 35 */
/** "WHERE ARE YOU?" Adam close, behind the leaves. The rays take their last steps and stop at the trees behind him, as
    someone stops to call. His head comes up an inch and turns toward the light. No mouth moves: the words are God's. */
const Shot35: React.FC<{t: number}> = ({t}) => {
  const u = c01((t - CUT[35]) / (CUT[36] - CUT[35]));
  const camAt = (k: number) => frameExact(0, [A_HIDE[0], EYE_A + SINK, A_HIDE[2]], lerp(2.46, 2.38, k), 700, 0, 0, 34, 380) as Cam3, cam = camAt(ease(u)), H = hold(cam, camAt(0.5), [A_HIDE[0], SINK, A_HIDE[2]]);
  const ray = rayWalk(t), arrive = sm(CUT[35], T_STOP + 0.2, t), look = eveningLook(0.16 + 0.2 * arrive);
  // he hears it: the eyes first, then the head an inch up and round toward the light
  const eyes = sm(W.where + 0.12, W.where + 0.4, t), rise = sm(W.where + 0.3, W.are + 0.15, t), A: V3 = [A_HIDE[0], SINK + 0.03 * rise, A_HIDE[2]];
  const pa = place(cam, A), ca = collarY(pa, ADAM_BODY.heightK), rp = place(cam, [ray.at[0], 0, ray.at[1]]);
  const people: SinP3[] = [adamAt(A, 'leaves', t, () => ({acting: [[-1, 'afraid', 0.55], [W.where + 0.35, 'worried', 0.6]], turn: lerp(-0.06, 0.34, rise), pitch: lerp(0.5, -0.05, rise), tilt: lerp(-3, 2, rise),
    lookX: lerp(0, 0.8, eyes), lookY: lerp(0.5, -0.2, eyes), eyesClosed: 0.22 * (1 - eyes)}), {dim: 0.4 - 0.12 * arrive},
    (p, el) => cutBelow('d35c', ca + 260)(p, <InRays id="d35r" x={rp.x} y={1150} ang={ray.lean} w={2.4 * rp.ppm} k={0.75 * arrive} t={t}>{el}</InRays>))];
  return (
    <SinStage t={t} cam={cam} look={look} seed="d35" people={people} close
      set={<><Garden t={t} look={look} /><WarmPool at={ray.at} r={[3.2, 3.2]} k={ray.k} /><Shafts3D cam={cam} at={ray.at} k={ray.k} t={t} lean={ray.lean} w={2.6} h={16} /></>}
      ground={<><FigBehind cam={cam} t={t} warm={0.1 + 0.3 * arrive} /><Rays id="d35g" x={rp.x + 30} y={1300} ang={ray.lean} w={1.55 * rp.ppm} k={0.42 + 0.58 * arrive} t={t} look={look} color="#FFD88E" /></>}
      over={<><g transform={H.tf}><Bush id="d35b" top={H.top((x) => ca - 6 + 9 * Math.sin(x * 0.016 + 1) + 6 * Math.sin(x * 0.041))} x0={-160} x1={1240} bottom={2060} leaf={0.2 * H.R.ppm} look={look} t={t} warm={0.1 + 0.3 * arrive} seed={5} /></g>
        <Rays id="d35o" x={rp.x + 30} y={1500} ang={ray.lean} w={1.55 * rp.ppm} k={0.2 * arrive} t={t} look={look} clip={[0, ca - 30, 1080, 1920]} /></>}>
      <Label text="GENESIS 3:9" at={W.where - 0.01} until={CUT[36]} x={600} y={318} t={t} />
    </SinStage>
  );
};

/* ============================================================================================================ SHOTS 36, 37 */
const A_UP: V3 = [A_HIDE[0] - 0.02, SINK + 0.05, A_HIDE[2]], E_UP: V3 = [E_HIDE[0] + 0.1, SINK + 0.2, E_HIDE[2]];
/** ADAM'S LEFT ARM (the picture's right), in the units of BODY. It grows out of his shoulder. DOWN: under the leaves. AT_HER: level,
    sideways, the index finger straight out at Eve and the other three folded under it. TO_GOD: the same hand open, its palm
    up and toward us, lifted to the rays: "You gave". Hands chosen on a sheet (out/sin/fix/D/hands.png). */
const ARM_DOWN: ArmPose = {S: [99, -416], E: [160, -340], W: [168, -262], ang: 60, side: 1, kind: 'relaxed', opts: {roll: 120}};
const AT_HER: ArmPose = {S: [99, -417], E: [188, -402], W: [264, -424], ang: -5, side: 1, kind: 'point', opts: {roll: 168}};
const TO_GOD: ArmPose = {S: [99, -417], E: [181, -384], W: [226, -470], ang: -52, side: 1, kind: 'palmUp', opts: {roll: 208}};
/** the hide shots share their ground: evening grass and worn earth, the bush's shadow and, out of it, the two long shadows */
const HideGround: React.FC<{cam: Cam3; A: V3; E: V3; id: string; t: number; x0: number; x1: number}> = ({cam, A, E, id, t, x0, x1}) => { const dir: Pt = [-0.07, 1]; /* away from the rays, which stand behind them on the right */ return (<>
  <Turf id={`${id}tf`} cam={cam} t={t} x={[HIDE[0] - 3.6, HIDE[0] + 3.6]} z={[HIDE[2] - 1.1, HIDE[2] + 6]} tone={T_EVE} seed={4} n={3000} h={0.13} lane={(x, z) => (z < BUSH_Z ? 0 : 0.55 * (1 - c01((Math.abs(x - HIDE[0]) - 1.1) / 0.9)))} />
  <CastShade id={`${id}s`} cam={cam} dir={dir} r={2.4} dark={0.6} soft={5} who={[{who: 'adam', at: A}, {who: 'eve', at: E}]} bush={{x0, x1, z: BUSH_Z, h: 0.2}} />
</>); };
/* the fingers open BEFORE the arm rises (the plans below): a single raised finger is never seen on the way up */
/** the open hand has been held: from here the forearm swings back to Eve, and it points at her again when the cut comes */
const SWING = CUT[37] - 0.42;
/** THE BLAME. Adam's arm comes up out of the leaves and points sideways at Eve on "blamed his wife", and is held; on "and God" the
    same hand opens and is lifted, palm up, to the rays: an accusing offer, his eyes go up after it. Before the cut it swings
    back to her, and shot 37 opens on that same pointing arm. Eve looks at the finger, draws back a little, then lowers her eyes. No mouth moves. */
const Shot36: React.FC<{t: number}> = ({t}) => {
  const u = c01((t - CUT[36]) / (CUT[37] - CUT[36]));
  const camAt = (k: number) => frameExact(0, [A_UP[0], EYE_A + A_UP[1], A_UP[2]], lerp(4.5, 4.4, k), 720, -12, 5, 34, 225) as Cam3, cam = camAt(ease(u)), cam0 = camAt(0.5);
  // her eyes go to him as the finger comes, she draws back a hand's breadth; then her eyes go down
  const seen = sm(W.blamed - 0.05, W.blamed + 0.25, t), low = sm(W.wife + 0.1, W.wifeEnd + 0.35, t), E: V3 = [E_UP[0] + 0.07 * sm(W.blamed, W.wife + 0.1, t), E_UP[1], E_UP[2]];
  const mid: V3 = [HIDE[0], 0, BUSH_Z + 0.12], look = eveningLook(0.3), {top, cutY} = hidePair(cam, A_UP, E, 88), foot = place(cam0, mid), H = hold(cam, cam0, mid);
  const out = sm(CUT[36] + 0.04, W.blamed + 0.2, t), up = sm(W.andGod - 0.14, W.god36 + 0.06, t), back = sm(SWING, CUT[37] - 0.03, t), jab = t > W.wife ? Math.exp(-(t - W.wife) * 7) * Math.sin((t - W.wife) * 16) : 0;
  const a0 = up > 0 ? mixArm(AT_HER, TO_GOD, up - back, [16, -6], 0.4) : mixArm(ARM_DOWN, AT_HER, out, [22, 14], 0.5), arm: ArmPose = {...a0, W: [a0.W[0] + 4 * jab, a0.W[1] + jab], ...(up > 0 ? {opts: {...a0.opts, plan: [[0, 'point'], [W.andGod - 0.16, 'palmUp'], [SWING + 0.12, 'point']]}} : {})}, eyesUp = up - back;
  const people: SinP3[] = [
    adamAt(A_UP, 'leaves', t, () => ({arm, acting: [[-1, 'sad', 0.5], [W.andGod, 'worried', 0.65], [SWING + 0.1, 'sad', 0.5]], turn: lerp(-0.28, 0.12, eyesUp), pitch: lerp(0.3, -0.34, eyesUp), tilt: lerp(-3, 2, eyesUp), lookX: lerp(-0.5, 0.55, eyesUp), lookY: lerp(0.6, -0.8, eyesUp)}), {}, cutBelow('d36ca', cutY)),
    eveAt(E, 'leaves', t, () => ({acting: [[-1, 'afraid', 0.4], [W.blamed + 0.1, 'concern', 0.6], [W.wife + 0.15, 'sad', 0.6]], tense: 0.6 * seen, turn: lerp(lerp(-0.1, -0.34, seen), -0.08, low), pitch: lerp(0.06, 0.42, low), tilt: 2 + 3 * low,
      lookX: lerp(-0.8 * seen, 0, low), lookY: 0.9 * low}), {}, cutBelow('d36ce', cutY)),
  ];
  return (
    <SinStage t={t} cam={cam} look={look} seed="d36" people={people}
      set={<><Garden t={t} look={look} /><WarmPool at={RAY_STOP} r={[3.4, 3.4]} k={1} /><Shafts3D cam={cam} at={RAY_STOP} k={1} t={t} lean={15} w={3.0} h={16} /></>}
      ground={<><HideGround cam={cam} A={A_UP} E={E} id="d36" t={t} x0={HIDE[0] - 1.8} x1={HIDE[0] + 1.9} /><FigBehind cam={cam} t={t} warm={0.3} /></>}
      over={<g transform={H.tf}><BushFoot id="d36f" x0={-140} x1={1220} foot={foot.y} m={foot.ppm} t={t} /><Bush id="d36b" top={H.top(top)} x0={-140} x1={1220} bottom={foot.y - 0.15 * foot.ppm} leaf={0.2 * place(cam0, A_UP).ppm} look={look} t={t} warm={0.3} seed={6} /><BushFoot front id="d36g" x0={-140} x1={1220} foot={foot.y} m={foot.ppm} t={t} /></g>} />
  );
};
const phones = phonesJson as unknown as PhoneTrack;
const ADAM_SAYS = makePhonemeMouth(phones, {from: W.the - 0.06, to: W.meEnd + 0.06});
/** "THE WOMAN WHOM YOU GAVE TO BE WITH ME." His own words: his mouth moves on them, nobody else's. "The woman": his arm is level,
    the index finger out at her, his face half turned away. "whom You gave": the same hand opens and is lifted, palm up, to
    the rays, and his face goes up to them. "to be with me": hand and face sink. The same evening as shot 36. */
const Shot37: React.FC<{t: number}> = ({t}) => {
  const u = c01((t - CUT[37]) / (CUT[38] - CUT[37])), hk = ADAM_BODY.heightK;
  // a single on the one who speaks: a real step in from the two-shot (4.5 m to 3.4 m), from 18 degrees further round. He stands left
  // of the middle, so the arm that points at Eve (she stands beside him, out of the picture on the right) is whole.
  const camAt = (k: number) => frameExact(0, [A_UP[0], EYE_A + A_UP[1], A_UP[2]], lerp(3.4, 3.3, k), 730, -30, 5, 34, 400) as Cam3, cam = camAt(ease(u)), H = hold(cam, camAt(0.5), A_UP);
  const look = eveningLook(0.3), pa = place(cam, A_UP), ca = collarY(pa, hk), un = pa.scale * hk;
  const open = sm(W.whom - 0.02, W.youGave + 0.06, t), sink = sm(W.toBe + 0.1, W.meEnd + 0.1, t), jab = t > W.woman ? Math.exp(-(t - W.woman) * 7) * Math.sin((t - W.woman) * 16) : 0;
  const a0 = mixArm(AT_HER, TO_GOD, open, [16, -6], 0.4), // the shot opens on the very pose shot 36 ends on: the cut lies on a held gesture
    a1 = sink > 0 ? mixArm(TO_GOD, ARM_DOWN, sink, [20, 10], 0.5) : a0, arm: ArmPose = {...a1, W: [a1.W[0] + 4 * jab, a1.W[1] + jab], opts: {...a1.opts, plan: [[0, 'point'], [W.whom - 0.04, 'palmUp'], [W.toBe + 0.35, 'relaxed']]}};
  const upK = sm(W.whom + 0.04, W.gave, t) * (1 - sm(W.toBe + 0.05, W.withMe + 0.3, t));
  // the leaves are lower where his arm comes out over them
  const armX = pa.x + 190 * un, top = (x: number) => ca - 6 + 9 * Math.sin(x * 0.016 + 1) + 6 * Math.sin(x * 0.041) + 66 * Math.exp(-(((x - armX) / (105 * un)) ** 4));
  const people: SinP3[] = [
    adamAt(A_UP, 'leaves', t, () => ({arm, says: ADAM_SAYS, acting: [[-1, 'sad', 0.5], [W.youGave - 0.1, 'worried', 0.7], [W.withMe, 'sad', 0.6]], turn: lerp(-0.28, 0.16, upK), pitch: lerp(0.3, -0.5, upK), tilt: lerp(-3, 3, upK),
      lookX: lerp(-0.5, 0.5, upK), lookY: lerp(0.6, -0.8, upK)}), {dim: 0.4 - 0.1 * upK}, cutBelow('d37ca', ca + 300)),
  ];
  return (
    <SinStage t={t} cam={cam} look={look} seed="d37" people={people} close
      set={<><Garden t={t} look={look} /><WarmPool at={RAY_STOP} r={[3.4, 3.4]} k={1} /><Shafts3D cam={cam} at={RAY_STOP} k={1} t={t} lean={15} w={3.0} h={16} /></>}
      ground={<><NightWash id="d37n" k={0.62} /><FigBehind cam={cam} t={t} warm={0.3} /></>}
      over={<g transform={H.tf}><Bush id="d37b" top={H.top(top)} x0={-140} x1={1220} bottom={2060} leaf={0.2 * H.R.ppm} look={look} t={t} warm={0.3} seed={7} /></g>}>
      <Label text="GENESIS 3:12" at={W.the - 0.01} until={CUT[38]} x={540} y={318} t={t} />
    </SinStage>
  );
};
/** from this side the lens looks into the pale mist where the rays stand, and the evening turned to a grey day at the cut. This lays
    the evening's own blue over that mist (multiplied: the rays and the trunks keep their drawing). */
const NightWash: React.FC<{id: string; k?: number}> = ({id, k = 1}) => <g style={{mixBlendMode: 'multiply'}} opacity={k}><defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5E7C96" /><stop offset="0.6" stopColor="#7C94A6" /><stop offset="1" stopColor="#6E8894" /></linearGradient></defs><rect width={1080} height={1920} fill={`url(#${id})`} /></g>;

/* ============================================================================================================ SHOT 38 */
/** HIS HAND HAS TAKEN A FOLD OF THE NEW GARMENT at the chest (the picture-left arm), as a person feels a new coat. */
const FEEL: ArmPose = {S: [-97, -412], E: [-140, -332], W: [-70, -366], ang: -24, side: -1, kind: 'lateral', opts: {roll: -14}};
/** the same hold, close: a little higher, so the hand and its cuff stand clear of the caption */
const FEEL_UP: ArmPose = {...FEEL, E: [-142, -346], W: [-68, -392], ang: -28};
/** HER HAND LIES ON HER OTHER SLEEVE, high on the arm (the picture-right arm across the breast, the thumb up). */
const HUG: ArmPose = {S: [88, -410], E: [122, -326], W: [28, -340], ang: 200, side: 1, kind: 'rest', opts: {roll: 10}};
const E_HANG = (sd: 1 | -1, out = 0): ArmPose => { const h = HANG(sd, out); return {...h, S: [sd * 88, -410], E: [sd * (108 + out), -318], W: [sd * (104 + out), -234]}; };
/** the fold he holds: a small tent of cloth lifted off the chest at the hand, its creases running away from it (`k` 0..1) */
const ClothFold: React.FC<{k: number; at: Pt}> = ({k, at: [x, y]}) => (k < 0.02 ? null : (
  <g opacity={c01(k * 1.6)} fill="none" strokeLinecap="round">
    <path d={`M ${x - 8} ${y} Q ${x + 14} ${y + 30 * k} ${x + 4} ${y + 84 * k} Q ${x + 24} ${y + 52 * k} ${x + 38} ${y + 40 * k} Q ${x + 16} ${y + 16} ${x - 8} ${y} Z`} fill={HIDE_SHADE} opacity={0.7} />
    <path d={`M ${x - 8} ${y} Q ${x + 13} ${y + 30 * k} ${x + 4} ${y + 86 * k} M ${x - 6} ${y - 4} Q ${x + 18} ${y + 14 * k} ${x + 40} ${y + 42 * k} M ${x - 6} ${y - 10} Q ${x + 22} ${y - 12} ${x + 44} ${y - 24 * k}`} stroke="#8A6D41" strokeWidth={3.8} />
  </g>));
/** THE LIGHT COMES DOWN ON THEM: the drawing above the line `y` is lit, what is still below it lies in the evening's shade */
const LightDown: React.FC<{id: string; y: number; from?: number; children: React.ReactNode}> = ({id, y, from = 0.6, children}) => (y > 2100 ? <>{children}</> : (
  <g>
    <defs><linearGradient id={`${id}g`} gradientUnits="userSpaceOnUse" x1={60} y1={y - 130} x2={0} y2={y + 130}><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#000" /></linearGradient><mask id={`${id}m`} maskUnits="userSpaceOnUse" x={-200} y={-200} width={1480} height={2400}><rect x={-200} y={-200} width={1480} height={2400} fill={`url(#${id}g)`} /></mask></defs>
    <g style={{filter: `brightness(${from})`}}>{children}</g>
    <g mask={`url(#${id}m)`}>{children}</g>
  </g>));
/** the whole picture of the clothed two leans a little about the feet (no two people stand on the same plumb line) */
const leanAt = (p: PP, deg: number, el: React.ReactNode) => <g transform={`rotate(${deg.toFixed(2)} ${f1(p.x)} ${f1(p.y)})`}>{el}</g>;
/** TUNICS OF SKIN (Genesis 3:21). The first full-length sight of them, out in front of the bush. As the shot opens the broad rays
    come DOWN on them, from the crown to the hem, and both look down at what they wear: his hand has closed on a fold of the
    hide at his chest, hers goes over the sleeve of her other arm. Then she looks up into the light, and he after her. */
const Shot38: React.FC<{t: number}> = ({t}) => {
  const u = c01((t - CUT[38]) / (CUT[39] - CUT[38]));
  const cam = frameExact(0, [(A_OUT[0] + E_OUT[0]) / 2 - 0.07, EYE_A, (A_OUT[2] + E_OUT[2]) / 2], lerp(4.16, 4.06, ease(u)), 560, 0, 2, 34, 500) as Cam3;
  const fall = sm(CUT[38] - 0.12, CUT[38] + 0.62, t), yL = lerp(120, 1800, fall), k = 0.25 + 0.75 * fall;
  const look = eveningLook(0.34 + 0.24 * fall), pa = place(cam, A_OUT), pe = place(cam, E_OUT), rp = place(cam, [RAY_NEAR[0], 0, RAY_NEAR[1]]);
  // he rubs the fold between his fingers; her hand goes slowly up the sleeve
  const rub = 0.5 - 0.5 * Math.cos((t - CUT[38]) * 5.2), go = sm(CUT[38] - 0.1, W.anyway + 0.2, t), upE = sm(W.them, W.anyway + 0.25, t), upA = sm(W.anyway + 0.05, CUT[39] + 0.1, t);
  const feel: ArmPose = {...FEEL, W: [FEEL.W[0] + 3 * rub, FEEL.W[1] - 5 * rub]}, hug: ArmPose = {...HUG, W: [HUG.W[0] + 3 * go, lerp(-318, -346, go)], ang: lerp(192, 204, go)};
  const sh = shadowOf(KEY_LOW, 1), lit = (0.5 + 0.25 * u) * fall;
  const people: SinP3[] = [
    adamAt(A_OUT, 'tunic', t, () => ({l: feel, r: HANG(1, 4), cloth: <ClothFold k={0.8 + 0.2 * rub} at={[feel.W[0] + 52, feel.W[1] - 18]} />, acting: [[-1, 'concern', 0.35], [W.anyway, 'wonder', 0.45]], turn: lerp(-0.14, 0.14, upA), pitch: lerp(0.5, -0.26, upA), tilt: lerp(-4, 2, upA), lookX: lerp(-0.15, 0.4, upA), lookY: lerp(1, -0.7, upA), eyesClosed: 0.34 * (1 - upA)}), {dim: 0.3},
      (p, el) => leanAt(p, -0.8, <LightDown id="d38la" y={yL}><InRays id="d38ra" x={rp.x} y={pa.y} ang={18} w={3.4 * rp.ppm} k={lit} t={t}>{el}</InRays></LightDown>)),
    eveAt(E_OUT, 'tunic', t, () => ({r: hug, l: E_HANG(-1, 2), hairRim: 0.7 * fall, acting: [[-1, 'concern', 0.3], [W.them, 'wonder', 0.4]], turn: lerp(-0.22, 0.2, upE), pitch: lerp(0.5, -0.34, upE), tilt: lerp(-5, 4, upE), lookX: lerp(-0.4, 0.4, upE), lookY: lerp(1, -0.75, upE), eyesClosed: 0.34 * (1 - upE)}), {dim: 0.3},
      (p, el) => leanAt(p, 1.2, <LightDown id="d38le" y={yL - 60}><InRays id="d38re" x={rp.x} y={pe.y} ang={18} w={3.4 * rp.ppm} k={lit} t={t}>{el}</InRays></LightDown>)),
  ];
  return (
    <SinStage t={t} cam={cam} look={look} seed="d38" people={people}
      set={<><Garden t={t} look={look} /><Shafts3D cam={cam} at={RAY_NEAR} k={k} t={t} lean={16 + 2 * Math.sin(t * 0.9)} w={3.4} h={16} /></>}
      ground={<>
        <FigBehind cam={cam} t={t} warm={0.45} />
        <Turf id="d38t" cam={cam} t={t} x={[HIDE[0] - 2.6, HIDE[0] + 2.8]} z={[HIDE[2] + 0.2, HIDE[2] + 6.2]} tone={toneMix(T_EVE, T_WARM, 0.35 + 0.65 * fall)} seed={6} n={1150} h={0.12} />
        <Glow id="d38w" x={rp.x} y={rp.y + 40} rx={2.1 * rp.ppm} ry={0.36 * rp.ppm} k={0.55 * fall} />
        <CastShade id="d38s" cam={cam} dir={sh.dir} r={sh.len} dark={0.26 + 0.26 * fall} soft={4} who={[{who: 'adam', at: A_OUT, robe: true}, {who: 'eve', at: E_OUT, robe: true}]} />
      </>}
      over={<HemGrass at={[pa, pe]} t={t} warm={0.3 + 0.7 * fall} />}>
      <Label text="GENESIS 3:21" at={W.clothed - 0.05} until={CUT[39]} x={540} y={292} t={t} />
    </SinStage>
  );
};
/** the grass they stand IN: tufts in front of each hem and of the bare feet, rooted a little nearer to us than the feet are */
const HemGrass: React.FC<{at: (PP & {ppm: number})[]; t: number; warm: number; gold?: number}> = ({at: ps, t, warm, gold = 0}) => { const c = toneMix(toneMix(T_EVE, T_WARM, warm), T_GOLD, gold); return <g>{ps.map((p, i) => <g key={i}>
  <FootGrass x0={p.x - 0.44 * p.ppm} x1={p.x + 0.44 * p.ppm} y={p.y + 0.045 * p.ppm} h={0.2 * p.ppm} tone={[c[3], c[4]]} t={t} seed={11 + i * 7} dense={1.25} ink={p.ppm > 300 ? 1.4 : 0} />
  <FootGrass x0={p.x - 0.62 * p.ppm} x1={p.x + 0.6 * p.ppm} y={p.y + 0.085 * p.ppm} h={0.13 * p.ppm} tone={[c[3], c[4]]} t={t} seed={23 + i * 5} dense={0.8} ink={p.ppm > 300 ? 1.2 : 0} />
</g>)}</g>; };

/* ============================================================================================================ SHOT 39 */
/** THE SHADOW. Wide and a little above. The light comes over the two and round to their faces: trees, ground, the light on
    the people and both long shadows follow the ONE moving light, so the shadows swing and run back to a small shape at the
    feet. Nothing fades. */
/** the last warmth: the evening mixed toward the gold dawn of frame 0 (SinWorld's own dawn look), under the light `key` */
const toDawn = (l: GardenLook, key: V3, k: number): GardenLook => { const d = gardenLook('dawn', {key}); return mixLook(l, d, c01(k)); };
const lightGo = (t: number) => sm(W.made - 0.2, W.cameEnd, t);
const K_END: V3 = (() => { const v = [0.42, 0.8, 0.42], l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l] as V3; })();
/** the light's way from low behind them, over the top on the right, to high in front of them (one arc, no jump) */
const keyAt = (g: number): V3 => { const a = KEY_LOW, b = K_END, la = Math.hypot(a[0], a[1], a[2]), d = (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / la, om = Math.acos(Math.max(-1, Math.min(1, d))), s0 = Math.sin((1 - g) * om) / Math.sin(om), s1 = Math.sin(g * om) / Math.sin(om); return [s0 * a[0] / la + s1 * b[0], s0 * a[1] / la + s1 * b[1], s0 * a[2] / la + s1 * b[2]]; };
const Shot39: React.FC<{t: number}> = ({t}) => {
  const u = c01((t - CUT[39]) / (CUT[40] - CUT[39])), g = lightGo(t), key = keyAt(g);
  const cam = frameExact(0, [A_OUT[0], 1.62, A_OUT[2]], lerp(9, 8.7, ease(u)), 440, 0, 14, 44, 540) as Cam3;
  const look = toDawn(eveningLook(0.55 + 0.35 * g, key), key, 0.35 * g), pa = place(cam, A_OUT);
  const pe = place(cam, E_OUT), sh = shadowOf(key, 1, 3.4);
  // the rays walk over them: from behind the two to in front of them, on the side the light is on
  const rayAt: Pt = bez2(RAY_NEAR, [A_OUT[0] + 2.2, A_OUT[2] - 0.2], [A_OUT[0] + 1.5, A_OUT[2] + 2.0], g), pool: Pt = bez2([RAY_NEAR[0], RAY_NEAR[1] + 0.4], [A_OUT[0] + 0.8, A_OUT[2]], [A_OUT[0] + 0.3, A_OUT[2] + 0.9], g), rq = place(cam, [rayAt[0], 0, rayAt[1]]);
  // his hand keeps the fold; hers comes down off the sleeve and hangs; his head comes up after hers
  const dnE = sm(CUT[39] + 0.2, CUT[39] + 1.1, t), upA = sm(W.never - 0.2, W.sin, t);
  const people: SinP3[] = [
    adamAt(A_OUT, 'tunic', t, () => ({l: FEEL, r: HANG(1, 4), cloth: <ClothFold k={0.9} at={[FEEL.W[0] + 52, FEEL.W[1] - 18]} />, acting: [[-1, 'concern', 0.35]], turn: lerp(0.14, 0.22, g), pitch: lerp(0.1, -0.2, upA), tilt: lerp(0, 2, upA), lookX: 0.4, lookY: lerp(0.1, -0.6, upA)}), {dim: 0.36 - 0.3 * g},
      (p, el) => leanAt(p, -0.8, <InRays id="d39ra" x={rq.x} y={pa.y + 20} ang={lerp(16, 26, g)} w={3.2 * rq.ppm} k={0.5 + 0.4 * g} t={t} blur={12}>{el}</InRays>)),
    eveAt(E_OUT, 'tunic', t, () => ({r: mixArm(HUG, E_HANG(1, 6), dnE, [22, 0], 0.5), l: E_HANG(-1, 2), hairRim: 0.6 + 0.4 * g, acting: [[-1, 'wonder', 0.3]], turn: lerp(0.2, -0.1, g), pitch: lerp(-0.3, -0.24, g), tilt: lerp(4, -4, g), lookX: lerp(0.4, 0.2, g), lookY: -0.5}), {dim: 0.36 - 0.3 * g},
      (p, el) => leanAt(p, 1.2, <InRays id="d39re" x={rq.x} y={pa.y + 20} ang={lerp(16, 26, g)} w={3.2 * rq.ppm} k={0.5 + 0.4 * g} t={t} blur={12}>{el}</InRays>)),
  ];
  const po = place(cam, [pool[0], 0, pool[1]]);
  return (
    <SinStage t={t} cam={cam} look={look} seed="d39" people={people}
      set={<><Garden t={t} look={look} /><WarmPool at={pool} r={[lerp(3.2, 6.5, g), lerp(2.8, 6.0, g)]} k={1} /><Shafts3D cam={cam} at={rayAt} k={1} t={t} lean={lerp(16, 26, g)} w={3.6} h={18} /></>}
      ground={<>
        <FigBehind cam={cam} t={t} warm={0.6 + 0.4 * g} />
        <Turf id="d39t" cam={cam} t={t} x={[A_OUT[0] - 3.6, A_OUT[0] + 3.6]} z={[HIDE[2] + 0.4, HIDE[2] + 11.4]} tone={toneMix(toneMix(T_EVE, T_WARM, 0.35 + 0.65 * g), T_GOLD, g)} seed={6} n={2500} h={0.13} />
        <Glow id="d39w" x={po.x} y={po.y + 20} rx={lerp(1.7, 4.2, g) * po.ppm} ry={lerp(0.42, 1.5, g) * po.ppm} k={0.55} />
        <CastShade id="d39s" cam={cam} dir={sh.dir} r={sh.len} dark={0.6} soft={2.5 + 2 * g} who={[{who: 'adam', at: A_OUT, robe: true}, {who: 'eve', at: E_OUT, robe: true}]} />
      </>}
      over={<><HemGrass at={[pa, pe]} t={t} warm={1} gold={g} /><Rays id="d39o" x={rq.x} y={rq.y} ang={lerp(16, 26, g)} w={3.2 * rq.ppm} k={0.3 * g} t={t} look={look} blur={14} /></>} />
  );
};

/* ============================================================================================================ SHOT 40 */
/** FOUND. Adam close, in the middle of the picture. The rays are a step away from him on the right; as "looking for us" is said they
    come the last way over the grass TO him and lie on him, from his shoulder to his face, and his face lifts to them: the eyes
    first, then the head. His hand still holds the fold of the garment. He is still rising at the cut. */
const Shot40: React.FC<{t: number}> = ({t}) => {
  const u = c01((t - CUT[40]) / (CUT[41] - CUT[40])), key = keyAt(1);
  const cam = frameExact(0, [A_OUT[0], EYE_A, A_OUT[2]], lerp(2.2, 2.12, u), 618, 0, 0, 34, 518) as Cam3;
  const come = sm(CUT[40] - 0.12, W.us + 0.04, t), look = toDawn(eveningLook(0.9 + 0.1 * u, key), key, 0.35 + 0.35 * ease(u)), pa = place(cam, A_OUT);
  const eyes = sm(CUT[40] + 0.1, CUT[40] + 0.4, t), head = sm(CUT[40] + 0.22, CUT[41] + 0.2, t), rx = lerp(1360, pa.x + 30, come), ang = lerp(31, 24, come);
  const people: SinP3[] = [adamAt(A_OUT, 'tunic', t, () => ({l: FEEL_UP, r: HANG(1, 2), cloth: <ClothFold k={0.9} at={[FEEL_UP.W[0] + 50, FEEL_UP.W[1] - 22]} />, acting: [[-1, 'wonder', 0.45]], turn: lerp(0.04, 0.24, head), pitch: lerp(0.45, -0.6, head), tilt: lerp(-2, 3, head),
    lookX: lerp(0, 0.45, eyes), lookY: lerp(0.9, -0.9, eyes), headOffset: [2 * head, -5 * head]}), {dim: 0.2 - 0.18 * come},
    (_p, el) => <g><g style={{filter: 'brightness(0.9)'}}><InRays id="d40r" x={rx - Math.tan(ang * D2R) * 420} y={1920} ang={ang} w={900} k={0.4 + 0.6 * come} t={t} blur={30}>{el}</InRays></g><defs><linearGradient id="d40lg" gradientUnits="userSpaceOnUse" x1={rx - 640} y1={0} x2={rx - 280} y2={140}><stop offset="0" stopColor="#000" /><stop offset="1" stopColor="#fff" /></linearGradient><mask id="d40lm" maskUnits="userSpaceOnUse" x={-200} y={-200} width={1480} height={2400}><rect x={-200} y={-200} width={1480} height={2400} fill="url(#d40lg)" /></mask></defs><g mask="url(#d40lm)"><InRays id="d40q" x={rx - Math.tan(ang * D2R) * 420} y={1920} ang={ang} w={900} k={0.4 + 0.6 * come} t={t} blur={30}>{el}</InRays></g></g>)];
  return (
    <AbsoluteFill>
      <SinStage t={t} cam={cam} look={look} seed="d40" people={people} close
        set={<><Garden t={t} look={look} /><WarmPool at={[A_OUT[0] + 0.3, A_OUT[2] + 0.9]} r={[6.5, 6]} k={0.55} /></>}
        ground={<>
          <FigBehind cam={cam} t={t} warm={1} />
          <Turf id="d40t" cam={cam} t={t} x={[A_OUT[0] - 2.4, A_OUT[0] + 2.4]} z={[HIDE[2] + 0.2, A_OUT[2] + 1]} tone={T_GOLD} seed={6} n={420} h={0.13} />
          <Rays id="d40g" x={rx + 40} y={1760} ang={ang} w={1050} n={5} k={0.95} t={t} color="#FFDC8C" />
        </>}
        over={<Rays id="d40o" x={rx + 40} y={1760} ang={ang} w={1050} n={5} k={0.16 + 0.12 * come} t={t} color="#FFF2C4" />} />
      {/* the stage darkens the bottom of every picture; here his hand hangs in it and went three shades darker than his face. This gives the brightness back (brightness only: the hue of the skin stays) */}
      <AbsoluteFill style={{mixBlendMode: 'color-dodge', background: 'linear-gradient(to bottom, #000 0%, #000 70%, #484848 80%, #626262 87%, #6A6A6A 100%)'}} />
    </AbsoluteFill>
  );
};

/* ============================================================================================================ the export */
/** Shots 34 to 40 on their own times. `frame` = the frame of the WHOLE video. Outside 84.47 to 99.03 s it draws nothing. */
export const SinShotsD: React.FC<{frame: number}> = ({frame}) => {
  if (frame < D_FRAMES[0] || frame >= D_FRAMES[1]) return null;
  const t = frame / FPS;
  if (frame < shotFrames(35)[0]) return <Shot34 t={t} />;
  if (frame < shotFrames(36)[0]) return <Shot35 t={t} />;
  if (frame < shotFrames(37)[0]) return <Shot36 t={t} />;
  if (frame < shotFrames(38)[0]) return <Shot37 t={t} />;
  if (frame < shotFrames(39)[0]) return <Shot38 t={t} />;
  if (frame < shotFrames(40)[0]) return <Shot39 t={t} />;
  return <Shot40 t={t} />;
};

