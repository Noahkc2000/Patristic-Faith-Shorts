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
     38  God clothed them (Genesis 3:21): THE GIVING. Still behind the bush, bare shoulders, each with a folded tunic of skins on
         the forearms, in the light from above; she draws the corner of hers up to her shoulder.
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
const FrontPerson: React.FC<{id: string; who: Who; hk: number; q: FrontQ; tense?: number; /** seen from behind: the nape, no collarbones */ back?: boolean; body: React.ReactNode; locks?: React.ReactNode; /** the picture-right arm is raised and is drawn here, in the units of BODY, growing out of the shoulder */ arm?: ArmPose; /** clothes, in the units of BODY: over the shoulders, under the head and the locks */ wear?: React.ReactNode; /** what lies over the locks too: a hand at the shoulder */ front?: React.ReactNode; /** no dark line along the jaw (over a tunic nothing has to be covered there) */ plain?: boolean}> = ({id, who, hk, q, tense = 0, back, body, locks, arm, wear, front, plain}) => {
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
  const chin = mir(eve ? ov(107, 152, 96, 180) : back ? ov(107, 139, 96, 180) : [[95, -560], [95, -500], [90, -481], [78, -478], [60, -471], [24, -466], [0, -465]]).map((c) => H(c[0], c[1]));
  // the shoulders: from the neck, over the slope, round the top of the arm and down it
  const k = tense, n = eve ? 40 : 56, xs = plain ? (eve ? 76 : 88) : (eve ? 104 : 122) - 7 * k, xa = plain ? (eve ? 84 : 98) : (eve ? 119 : 143) - 8 * k, ys = (eve ? -440 : -443) - 11 * k + breathOf(t, seed);
  const side = (g: 1 | -1) => `M ${f1(g * n)} -482 C ${f1(g * (n + 3))} -462, ${f1(g * n * 1.45)} ${f1(ys - 7)}, ${f1(g * xs * 0.78)} ${f1(ys - 1.5)} C ${f1(g * xs * 0.95)} ${f1(ys + 1.5)}, ${f1(g * (xa - 1))} ${f1(ys + 10)}, ${f1(g * xa)} ${f1(ys + 34)} C ${f1(g * (xa + 2))} ${f1(ys + 60)}, ${f1(g * (xa + 3))} -350, ${f1(g * (xa + 1))} -318`;
  const R = side(1), Lr = `L ${f1(-(xa + 1))} -318 C ${f1(-(xa + 3))} -350, ${f1(-(xa + 2))} ${f1(ys + 60)}, ${f1(-xa)} ${f1(ys + 34)} C ${f1(-(xa - 1))} ${f1(ys + 10)}, ${f1(-xs * 0.95)} ${f1(ys + 1.5)}, ${f1(-xs * 0.78)} ${f1(ys - 1.5)} C ${f1(-n * 1.45)} ${f1(ys - 7)}, ${f1(-(n + 3))} -462, ${f1(-n)} -482 Z`, skin = `${R} ${Lr}`;
  // under a raised arm the outline runs off the shoulder straight into the arm's own upper edge, and the trunk's side line starts in the armpit, behind the arm
  const aj = (() => { if (!arm) return null; const {S, E, W} = arm, dx = 2 * E[0] - (S[0] + W[0]) / 2 - S[0], dy = 2 * E[1] - (S[1] + W[1]) / 2 - S[1], l = Math.hypot(dx, dy) || 1; return {top: `M ${n} -482 C ${n + 3} -462, ${f1(n * 1.45)} ${f1(ys - 7)}, ${f1(xs * 0.72)} ${f1(ys - 2)} Q ${f1(xs * 0.82)} ${f1(ys - 0.5)}, ${f1(S[0] + dy / l * 25 + dx / l * 3)} ${f1(S[1] - dx / l * 25 + dy / l * 3)}`, side: `M ${f1(xs - 7)} ${f1(ys + 62)} C ${f1(xs - 8)} -372, ${f1(xs - 9)} -345, ${f1(xs - 9)} -318`}; })();
  const skinR = aj ? `${aj.top} L ${f1(xs - 9)} ${f1(ys + 50)} L ${f1(xs - 9)} -318 ${Lr}` : skin;
  const cb = (g: 1 | -1) => `M ${g * 15} ${f1(ys + 23)} C ${g * 34} ${f1(ys + 18)}, ${g * 58} ${f1(ys + 17 - 3 * k)}, ${f1(g * xs * 0.8)} ${f1(ys + 11 - 3 * k)}`;
  return (
    <g>
      {eve && (wear ? <g clipPath={`url(#${id}up)`}>{body}</g> : body)}
      <defs>
        <clipPath id={`${id}bs`} clipPathUnits="userSpaceOnUse"><path d={skinR} /></clipPath>
        <clipPath id={`${id}up`} clipPathUnits="userSpaceOnUse"><path d="M -400 -900 H 400 V -290 H -400 Z M -122 -470 V -280 H 122 V -470 Z" clipRule="evenodd" transform={tf} /></clipPath>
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
        {wear}
        {!eve && <path d={path(chin)} fill={back ? C.shade : '#231914'} stroke={INK} strokeWidth={back ? 7 : 3} strokeLinejoin="round" />}
      </g></g>
      <g clipPath={eve ? undefined : `url(#${id}bl)`}><g clipPath={`url(#${id}hd)`}>{body}</g></g>
      {locks && <g clipPath={`url(#${id}lk)`}>{locks}</g>}
      {front && <g transform={follow}><g transform={tf}>{front}</g></g>}
      {!eve && !back && !plain && <g transform={follow}><g transform={tf}><path d={([1, -1] as const).map((g) => `M ${[[93, -540], [87, -494], [68, -484], [44, -479]].map(([a, b]) => H(g * a, b).map(f1).join(' ')).join(' L ')}`).join(' ')} fill="none" stroke="#1F1511" strokeWidth={13} strokeLinejoin="round" strokeLinecap="round" /></g></g>}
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
type ArmPose = {S: Pt; E: Pt; W: Pt; ang: number; side: 1 | -1; kind: AnyHandKind; opts: HandOpts; /** half the wrist (an upturned palm shows its broad side) */ ww?: number};
const HAND_L = 80;
const bareArm = (id: string, who: Who, t: number, a: ArmPose) => {
  const h = fleshHand({x: a.W[0], y: a.W[1], ang: a.ang, side: a.side, kind: a.kind, t, L: HAND_L, ink: 6.4, wristW: 13, opts: a.opts, uid: `${id}h`, who});
  return <g><Arm id={id} S={a.S} E={a.E} W={a.W} ws={25} we={18.5} ww={a.ww ?? 12} ink={7.2} who={who} lit={0.4} hand={a.ang} line={0.95} />{h.back}{h.front}</g>;
};
/** the acting's own body move and the idle sway of the rig, for art laid over it in the units of BODY */
const bodyFrame = (q: FrontQ, hk: number) => {
  const x = q.x ?? 0, y = q.y ?? 0, sB = (q.scale ?? 1) * hk, s = sB * FIT, t = q.t ?? 0, seed = q.seed ?? 0, act = q.acting ? actingAt(t, 30, q.acting as Cue[], {holy: true, facing: 1, seed}).out : null;
  return `${act ? `translate(${x} ${f1(y + act.bodyDy * s)}) rotate(${act.bodyRot.toFixed(3)}) scale(${act.bodySx.toFixed(4)} ${act.bodySy.toFixed(4)}) translate(${-x} ${-y}) ` : ''}translate(${f1(x)} ${f1(y)}) scale(${sB.toFixed(4)}) rotate(${(Math.sin(t * 0.35 + seed * 1.7) * 0.7).toFixed(3)})`;
};
/* ------------------------------------------------------------------------------------------------ the hide tunics (Genesis 3:21) */
const crv = (p: Pt[]) => { let d = `M ${f1(p[0][0])} ${f1(p[0][1])}`; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], e = p[Math.min(p.length - 1, i + 2)]; d += ` C ${f1(b[0] + (c[0] - a[0]) / 6)} ${f1(b[1] + (c[1] - a[1]) / 6)}, ${f1(c[0] - (e[0] - b[0]) / 6)} ${f1(c[1] - (e[1] - b[1]) / 6)}, ${f1(c[0])} ${f1(c[1])}`; } return d; };
const more = (d: string) => d.replace(/^M/, 'L');
/** the tan of dressed hide, its shade, the darker line of a seam, the pale raw cut edge */
const TAN = '#B8905C', TAN_SHADE = '#7E5C34', TAN_SEAM = '#6E4E2B', TAN_EDGE = '#DDBE8E';
const TUN: Record<Who, {n: number; xs: number; xa: number; ys: number; hip: number; hem: number; hemY: number; leg: number; foot: number; arm: number}> = {
  adam: {n: 56, xs: 122, xa: 143, ys: -443, hip: 131, hem: 146, hemY: -90, leg: 47, foot: 1, arm: 35}, eve: {n: 40, xs: 104, xa: 119, ys: -440, hip: 115, hem: 130, hemY: -84, leg: 41, foot: 0.88, arm: 31}};
/** A SEAM SEWN WITH A THONG: the line where two hides meet and the short stitches over it */
const Seam: React.FC<{p: Pt[]; step?: number}> = ({p, step = 25}) => { const marks: string[] = []; for (let i = 0; i < p.length - 1; i++) { const [a, b] = [p[i], p[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / step)), ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l; for (let j = 0; j < n; j++) { const u = (j + 0.5) / n, x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u); marks.push(`M ${f1(x - uy * 5 - ux * 3)} ${f1(y + ux * 5 - uy * 3)} L ${f1(x + uy * 5 + ux * 3)} ${f1(y - ux * 5 + uy * 3)}`); } } return <g fill="none" strokeLinecap="round"><path d={crv(p)} stroke={TAN_SEAM} strokeWidth={3} opacity={0.6} /><path d={marks.join(' ')} stroke={TAN_SEAM} strokeWidth={3.8} opacity={0.75} /></g>; };
/** ONE BARE LEG FROM UNDER THE HEM, AND ITS FOOT: the shin, the ankle, the instep, five toes (the big one on the inner side).
    `d` = the way the foot turns out (picture side), `x`, `y` = where the ankle comes down. */
const BareLeg: React.FC<{who: Who; x: number; y: number; d: 1 | -1; k: number; turn?: number}> = ({who, x, y, d, k, turn = 0}) => {
  const C = SKIN[who], T: [number, number, number, number][] = [[-18, 4, 12.5, 9.5], [0, 7, 9, 8], [13.5, 5.5, 8, 7.4], [25, 2.5, 7.2, 6.6], [35, -2, 6.2, 5.8]];
  const leg = 'M -23 -132 C -23 -96, -14 -62, -13.5 -34 C -14 -20, -27 -12, -29 1 C -20 9, 26 9, 40 -5 C 38 -16, 20 -20, 14.5 -34 C 14 -62, 24 -96, 24 -132 Z';
  return (
    <g transform={`translate(${f1(x)} ${f1(y)}) scale(${(d * k).toFixed(3)} ${k.toFixed(3)}) rotate(${turn})`} strokeLinejoin="round" strokeLinecap="round">
      <g fill={INK} stroke={INK} strokeWidth={12}><path d={leg} />{T.map(([a, b, rx, ry], i) => <ellipse key={i} cx={a} cy={b} rx={rx} ry={ry} />)}</g>
      <path d={leg} fill={C.skin} />
      <path d={d > 0 ? 'M 24 -132 C 24 -96, 14 -62, 14.5 -34 C 20 -20, 38 -16, 40 -5 C 28 -8, 12 -16, 5 -34 C 4 -62, 11 -96, 10 -132 Z' : 'M -23 -132 C -23 -96, -14 -62, -13.5 -34 C -14 -20, -27 -12, -29 1 C -18 -4, -6 -18, -4 -34 C -4 -62, -10 -96, -9 -132 Z'} fill={C.shade} opacity={0.55} />
      {T.slice().reverse().map(([a, b, rx, ry], i) => <ellipse key={i} cx={a} cy={b} rx={rx} ry={ry} fill={C.skin} stroke={C.shade} strokeWidth={2.8} />)}
      <path d="M -26 -3 C -14 -12, 14 -14, 34 -8 L 20 -20 L -12 -20 Z" fill={C.skin} />
      {T.map(([a, b, rx, ry], i) => <path key={i} d={`M ${f1(a - rx * 0.42)} ${f1(b + ry * 0.12)} Q ${a} ${f1(b - ry * 0.3)} ${f1(a + rx * 0.42)} ${f1(b + ry * 0.12)}`} stroke={C.lit} strokeWidth={3} fill="none" opacity={0.9} />)}
      <path d="M -7 -34 Q -10 -30 -7 -26 M 8 -35 Q 11 -31 8 -27" stroke={C.shade} strokeWidth={3} fill="none" />
    </g>
  );
};
/** A BARE ARM IN THE SHORT SLEEVE OF THE HIDE: one arm (skin, wrist, hand) out of a sleeve that is the shoulder of the tunic itself. The
    sleeve has a line on its outer side, at its open edge, and on the inner side only below the armpit: none on the chest. */
const HideArm: React.FC<{id: string; who: Who; t: number; a: ArmPose; seed?: number}> = ({id, who, t, a, seed = 0}) => {
  const {S, E, W} = a, g = S[0] < 0 ? -1 : 1, T0 = TUN[who], w = T0.arm, uE = Math.hypot(S[0] - W[0], S[1] - W[1]) < 140 ? 0.4 : 0.46, Cc: Pt = [2 * E[0] - (S[0] + W[0]) / 2, 2 * E[1] - (S[1] + W[1]) / 2], N = 14;
  const Q = Array.from({length: N + 1}, (_, i) => { const u = (i / N) * uE, v = 1 - u, x = v * v * S[0] + 2 * u * v * Cc[0] + u * u * W[0], y = v * v * S[1] + 2 * u * v * Cc[1] + u * u * W[1], dx = 2 * v * (Cc[0] - S[0]) + 2 * u * (W[0] - Cc[0]), dy = 2 * v * (Cc[1] - S[1]) + 2 * u * (W[1] - Cc[1]), l = Math.hypot(dx, dy) || 1; return {x, y, t: [dx / l, dy / l] as Pt, n: [(g * dy) / l, (-g * dx) / l] as Pt, w: w + 3 * (i / N)}; });
  const bent = Math.hypot(S[0] - W[0], S[1] - W[1]) < 140, yb = T0.ys + breathOf(t, seed) - 3, up = [0.5, 0.64, 0.78].concat(bent ? [] : [0.9]).map((k): Pt => { const v = 1 - k, c = [v * v * v, 3 * v * v * k, 3 * v * k * k, k * k * k]; return [g * (c[0] * (T0.n + 15) + c[1] * T0.xs * 0.86 + c[2] * (T0.xa + 1) + c[3] * (T0.xa + 3)), c[0] * (yb - 5) + c[1] * (yb + 1) + c[2] * (yb + 8) + c[3] * (yb + 38)]; }), O = Q.map((q): Pt => [q.x + q.n[0] * q.w, q.y + q.n[1] * q.w]), I = Q.map((q): Pt => [q.x - q.n[0] * q.w, q.y - q.n[1] * q.w]), e = Q[N], cf = (k: number, d: number): Pt => [e.x + e.n[0] * e.w * k + e.t[0] * d, e.y + e.n[1] * e.w * k + e.t[1] * d];
  const cuff: Pt[] = [O[N], cf(0.5, 4), cf(0.05, 2), cf(-0.35, 5), I[N]], outer: Pt[] = [...up, ...O.slice(3)], body = `${crv(outer)} ${more(crv(cuff))} L ${I.slice().reverse().map((p) => `${f1(p[0])} ${f1(p[1])}`).join(' L ')} L ${f1(I[0][0] - Q[0].t[0] * 12)} ${f1(I[0][1] - Q[0].t[1] * 12)} Z`;
  // a bent arm: the forearm is its own straight piece from a round elbow (one ribbon round so sharp a bend folds over itself)
  const elbow = Q[N], fore = (() => { const P0: Pt = [elbow.x + elbow.t[0] * 11, elbow.y + elbow.t[1] * 11], m: Pt = [(P0[0] + W[0]) / 2, (P0[1] + W[1]) / 2 + 3], h = fleshHand({x: W[0], y: W[1], ang: a.ang, side: a.side, kind: a.kind, t, L: HAND_L, ink: 6.4, wristW: 13, opts: a.opts, uid: `${id}h`, who}); return <g><circle cx={P0[0]} cy={P0[1]} r={21.6} fill={INK} /><circle cx={P0[0]} cy={P0[1]} r={14.8} fill={SKIN[who].skin} /><Arm id={`${id}f`} S={P0} E={m} W={W} ws={18} we={17} ww={13} ink={7.2} who={who} lit={0.4} hand={a.ang} line={0.95} />{h.back}{h.front}</g>; })();
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <defs><clipPath id={`${id}sc`}><path d={body} /></clipPath></defs>
      {!bent && bareArm(id, who, t, a)}
      <path d={body} fill={TAN} />
      <g clipPath={`url(#${id}sc)`}>
        {/* the sleeve's own shadow side: away from the middle of the body, soft, and under the open edge */}
        <path d={crv((g > 0 ? O : I).slice(g > 0 ? 0 : 6))} fill="none" stroke={TAN_SHADE} strokeWidth={26} opacity={0.42} />
        <path d={crv(cuff)} fill="none" stroke={TAN_EDGE} strokeWidth={15} opacity={0.75} />
      </g>
      <path d={`${crv(outer)} ${more(crv(cuff))} ${more(crv(I.slice(bent ? 14 : 7).reverse()))}`} fill="none" stroke={INK} strokeWidth={7} />
      {/* a bent arm: the forearm comes back over the sleeve, in front of it */}
      {bent && fore}
    </g>
  );
};
/** THE TUNIC OF SKINS: hides sewn together with thongs, down to the calf. The lower edge is the uneven edge of the hides, never a cut
    hem. `hip` -1..1 = the side the weight is on: that hip goes out, the other knee bends and pushes the hide forward, its foot is
    set out and a little nearer to us, so nobody stands like a post. */
const HideTunic: React.FC<{id: string; who: Who; t: number; seed: number; hip: number}> = ({id, who, t, seed, hip}) => {
  const T = TUN[who], b = breathOf(t, seed), ys = T.ys + b - 3, h = hip * 11, eve = who === 'eve', free = hip >= 0 ? -1 : 1, bend = Math.abs(hip);
  const side = (g: 1 | -1): Pt[] => [[g * (T.xs - 4), -380], [g * (T.xs - 9) + h * 0.4, -310], [g * T.hip + h, -225], [g * (T.hip + 5) + h * 0.8 + (g === free ? free * 5 * bend : 0), -165], [g * T.hem + h * 0.35 + (g === free ? free * 8 * bend : 0), T.hemY - (g === free ? 6 * bend : 0)]];
  const R = side(1), Lf = side(-1), a = R[4], z = Lf[4], ru = eve ? [0, 6, 9, 4, -3, 2, 11, 7, 0] : [0, 3, 10, 6, -4, -1, 7, 9, 0], hem: Pt[] = ru.map((d, i): Pt => { const u = i / (ru.length - 1); return [lerp(a[0], z[0], u), lerp(a[1], z[1], u) + d + 6 * Math.sin(Math.PI * u)]; });
  const nk = T.n + 15, neck: Pt[] = [[-nk, ys - 5], [-nk * 0.72, ys + 9], [-nk * 0.2, ys + 25], [nk * 0.25, ys + 24], [nk * 0.74, ys + 8], [nk, ys - 5]];
  const sh = (g: 1 | -1) => `C ${f1(g * T.xs * 0.86)} ${f1(ys + 1)}, ${f1(g * (T.xa + 1))} ${f1(ys + 8)}, ${f1(g * (T.xa + 3))} ${f1(ys + 38)}`;
  const body = `M ${f1(neck[5][0])} ${f1(neck[5][1])} ${sh(1)} L ${f1(R[0][0])} ${f1(R[0][1])} ${more(crv(R))} ${more(crv(hem))} ${more(crv(Lf.slice().reverse()))} L ${f1(-(T.xa + 3))} ${f1(ys + 38)} C ${f1(-(T.xa + 1))} ${f1(ys + 8)}, ${f1(-T.xs * 0.86)} ${f1(ys + 1)}, ${f1(neck[0][0])} ${f1(neck[0][1])} ${more(crv(neck))} Z`;
  const wx = -free * T.leg * 0.86 + h * 0.6, fx = free * (T.leg * 1.12) + h * 0.3, kx = free * T.leg * 1.05 + h * 0.5;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <defs><clipPath id={`${id}bc`}><path d={body} /></clipPath><filter id={`${id}bf`} x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation={9} /></filter></defs>
      {/* the shade where each foot presses the grass */}
      <g filter={`url(#${id}bf)`} fill="#0B120E" opacity={0.5}><ellipse cx={wx - free * 6} cy={4} rx={50} ry={12} /><ellipse cx={fx + free * 6} cy={12} rx={52} ry={13} /></g>
      <BareLeg who={who} x={wx} y={-8} d={-free as 1 | -1} k={T.foot} />
      <BareLeg who={who} x={fx} y={-2 + 5 * bend} d={free as 1 | -1} k={T.foot * 1.03} turn={-3} />
      <path d={body} fill={TAN} />
      <g clipPath={`url(#${id}bc)`}>
        {/* no two hides take the smoke alike: broad soft patches, no weave */}
        <g filter={`url(#${id}bf)`}><ellipse cx={-T.hip * 0.55} cy={-250} rx={44} ry={62} fill="#CFA874" opacity={0.5} /><ellipse cx={T.hip * 0.35} cy={-150} rx={52} ry={40} fill="#94683A" opacity={0.3} /><ellipse cx={T.hip * 0.2} cy={-345} rx={50} ry={34} fill="#CFA874" opacity={0.4} /><ellipse cx={-T.hip * 0.45} cy={-120} rx={38} ry={26} fill="#94683A" opacity={0.26} /></g>
        <path d={`${crv(R)} L ${f1(a[0] - 40)} ${f1(a[1] + 14)} C ${f1(a[0] - 36)} -190, ${f1(R[2][0] - 34)} -260, ${f1(R[0][0] - 22)} -384 Z`} fill={TAN_SHADE} opacity={0.42} />
        {/* the knee under the hide, and the one long fold that falls from the hip to it */}
        <path d={`M ${f1(-free * T.hip * 0.5 + h)} -236 C ${f1(kx - free * 40)} -205, ${f1(kx - free * 26)} -160, ${f1(kx - free * 24)} ${f1(T.hemY + 14)} L ${f1(kx - free * 44)} ${f1(T.hemY + 14)} C ${f1(kx - free * 44)} -150, ${f1(kx - free * 60)} -196, ${f1(-free * T.hip * 0.5 + h)} -236 Z`} fill={TAN_SHADE} opacity={0.4 * bend} />
        <Seam p={([[0.46, ys + 14], [0.5, -330], [0.58, -230], [0.66, -150], [0.7, T.hemY + 12]] as Pt[]).map(([m, y], i): Pt => [(eve ? 1 : -1) * T.xs * m + h * [0, 0.4, 1, 0.6, 0.4][i], y])} />
        <path d={crv(hem)} fill="none" stroke={TAN_EDGE} strokeWidth={15} opacity={0.8} />
        <path d={crv(neck)} fill="none" stroke={TAN_EDGE} strokeWidth={15} opacity={0.8} />
      </g>
      <path d={`M ${f1(neck[5][0])} ${f1(neck[5][1])} ${sh(1)} M ${f1(R[0][0])} ${f1(R[0][1])} ${more(crv(R))} ${more(crv(hem))} ${more(crv(Lf.slice().reverse()))} M ${f1(neck[0][0])} ${f1(neck[0][1])} ${sh(-1).replace(/^C/, 'C')} M ${f1(neck[0][0])} ${f1(neck[0][1])} ${more(crv(neck))}`} fill="none" stroke={INK} strokeWidth={7.2} />
    </g>
  );
};
/** A PERSON IN THE TUNIC OF SKINS: the same neck, shoulders and head as behind the leaves (FrontPerson), the tunic over them, two bare arms in
    their short sleeves, two bare feet on the ground, Eve's front locks over the hide. */
const Robed: React.FC<{id: string; who: Who; hk: number; q: FrontQ; l: ArmPose; r: ArmPose; first?: 'l' | 'r'; cloth?: React.ReactNode; hip?: number}> = ({id, who, hk, q, l, r, first = 'l', cloth, hip = 0}) => {
  const C = who === 'eve' ? Eve : Adam, t = q.t ?? 0, L = <HideArm key="l" id={`${id}l`} who={who} t={t} a={l} seed={q.seed} />, R = <HideArm key="r" id={`${id}r`} who={who} t={t} a={r} seed={q.seed} />, noArms = {layer: 'arms', armsBehind: {l: true, r: true}} as object;
  return <FrontPerson plain id={id} who={who} hk={hk} q={q} body={<C state="leaves" {...(q as object)} t={t} layer="body" />} locks={who === 'eve' ? <C state="leaves" {...(q as object)} t={t} {...noArms} /> : undefined} wear={<g><HideTunic id={`${id}t`} who={who} t={t} seed={q.seed ?? 0} hip={hip} />{cloth}{first === 'l' ? [L, R] : [R, L]}</g>} />;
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
  adam: {top: [[0, -757], [30, -754], [60, -741], [84, -717], [99, -684], [104, -650], [103, -622], [109, -600], [106, -574], [99, -556], [93, -530], [79, -506], [60, -490], [49, -474], [53, -460], [84, -449], [120, -436], [142, -412], [150, -372], [152, -322]], bare: [[150, -268], [148, -200], [140, -120], [90, -60], [0, -50]], robe: [[146, -262], [142, -210], [146, -150], [150, -92], [78, -86], [72, -40], [80, -4], [28, 2], [26, -40], [24, -84], [0, -86]]},
  eve: {top: [[0, -757], [40, -753], [84, -738], [120, -706], [142, -660], [150, -610], [156, -560], [166, -510], [168, -478], [150, -456], [128, -446], [130, -432], [140, -410], [144, -372], [142, -322]], bare: [[140, -268], [138, -200], [130, -120], [90, -60], [0, -50]], robe: [[126, -262], [122, -210], [128, -150], [134, -86], [66, -80], [62, -40], [70, -4], [24, 2], [22, -40], [20, -78], [0, -80]]},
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
        <mask id={`${id}m`} maskUnits="userSpaceOnUse" x={-300} y={-300} width={1680} height={2520}><g filter={`url(#${id}f)`}>{leafy && <path d={leafy} fill="#D8D8D8" />}{men.map((d, i) => d && <path key={i} d={d} fill="#FFF" />)}</g></mask>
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
type Extra = {arm?: ArmPose; l?: ArmPose; r?: ArmPose; first?: 'l' | 'r'; cloth?: React.ReactNode; over?: React.ReactNode; front?: React.ReactNode; hip?: number; tense?: number};
const bodyAt = (who: Who, seed: number) => (pos: V3, state: 'leaves' | 'tunic', t: number, props: (p: PP) => RigX, o: Partial<SinP3> = {}, wrap?: (p: PP, el: React.ReactNode) => React.ReactNode): SinP3 => {
  const B = who === 'adam' ? ADAM_BODY : EVE_BODY, C = who === 'adam' ? Adam : Eve;
  return {id: who, pos, height: 1.8 * B.heightK, ...o, draw: (p) => {
    const {arm, l, r, first, cloth, over, front, hip, tense, ...x} = eyesOf(props(p)) as RigX & Extra, q = {...p, y: liftOf(p, t, x, B.heightK), t, seed, ...x}, id = `d${who}${Math.round(pos[0] * 100)}${state}`.replace(/[^a-z0-9]/gi, '_'), noArms = {layer: 'arms', armsBehind: {l: true, r: true}} as object;
    const el = state === 'tunic' ? <Robed id={id} who={who} hk={B.heightK} q={q} l={l ?? HANG(-1)} r={r ?? HANG(1)} first={first} cloth={cloth} hip={hip} />
      : <FrontPerson id={id} who={who} hk={B.heightK} q={q} tense={tense} body={<C state="leaves" {...q} layer="body" />} locks={who === 'eve' ? <C state="leaves" {...q} {...noArms} /> : undefined} arm={arm} wear={over} front={front} />;
    return wrap ? wrap(p, el) : el;
  }};
};
const adamAt = bodyAt('adam', 3), eveAt = bodyAt('eve', 12);
/** an arm that hangs, a little away from the body, the thumb toward it */
const HANG = (sd: 1 | -1, out = 0): ArmPose => ({S: [sd * 97, -412], E: [sd * (121 + out), -318], W: [sd * (117 + out), -232], ang: 90 + sd * 4, side: sd, kind: 'relaxed', opts: {roll: sd > 0 ? 30 : 18, curl: [4, 8, 12, 18]}});
const mixPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
/** from one arm pose to another: the elbow and the wrist go on their own bent ways, the hand turns late */
const mixArm = (a: ArmPose, b: ArmPose, k: number, bow: Pt = [0, 0], turnAt = 0.45): ArmPose => { const m = (p: Pt, q: Pt): Pt => [(p[0] + q[0]) / 2 + bow[0], (p[1] + q[1]) / 2 + bow[1]], h = c01((k - 0.25) / 0.6); return {S: mixPt(a.S, b.S, k), E: mixPt(a.E, b.E, k), W: bez2(a.W, m(a.W, b.W), b.W, k), ang: lerp(a.ang, b.ang, h), ww: lerp(a.ww ?? 12, b.ww ?? 12, h), side: b.side, kind: k < turnAt ? a.kind : b.kind, opts: k < turnAt ? {...a.opts, roll: lerp(a.opts.roll ?? 0, b.opts.roll ?? 0, h)} : {...b.opts, roll: lerp(a.opts.roll ?? 0, b.opts.roll ?? 0, h)}}; };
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
      ground={<><HideGround cam={cam} id="d34" t={t} x0={HIDE[0] - 1.72} x1={HIDE[0] + 1.72} /><FigBehind cam={cam} t={t} warm={0.05} /></>}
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
    sideways, the index finger straight out at Eve and the other three folded under it. TO_GOD: the forearm stays low and
    forward, the same hand open, palm up and tipped to the rays, as if showing Him something: "You gave". Hands chosen on a sheet (out/sin/fix/D/hands.png). */
const ARM_DOWN: ArmPose = {S: [99, -416], E: [160, -340], W: [168, -262], ang: 60, side: 1, kind: 'relaxed', opts: {roll: 120}};
const AT_HER: ArmPose = {S: [99, -417], E: [188, -402], W: [264, -424], ang: -5, side: 1, kind: 'point', opts: {roll: 168}};
const TO_GOD: ArmPose = {S: [99, -417], E: [178, -384], W: [246, -406], ang: -22, side: 1, kind: 'palmUp', opts: {roll: 234, curl: [6, 10, 14, 18]}, ww: 14.5};
/** the hide shots share their ground: evening grass and worn earth, and the ONE long leafy shadow of the bush they stand in */
const HideGround: React.FC<{cam: Cam3; id: string; t: number; x0: number; x1: number}> = ({cam, id, t, x0, x1}) => { const dir: Pt = [-0.07, 1]; /* away from the rays, which stand behind them on the right */ return (<>
  <Turf id={`${id}tf`} cam={cam} t={t} x={[HIDE[0] - 3.6, HIDE[0] + 3.6]} z={[HIDE[2] - 1.1, HIDE[2] + 6]} tone={T_EVE} seed={4} n={3000} h={0.13} lane={(x, z) => (z < BUSH_Z ? 0 : 0.55 * (1 - c01((Math.abs(x - HIDE[0]) - 1.1) / 0.9)))} />
  {/* the big bush stands behind them and round them: its one leafy shadow swallows theirs, so no head stands out of it */}
  <CastShade id={`${id}s`} cam={cam} dir={dir} r={2.4} dark={0.66} soft={5} who={[]} bush={{x0, x1, z: BUSH_Z, h: 0.56}} />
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
  const a0 = up > 0 ? mixArm(AT_HER, TO_GOD, up - back, [-6, 16], 0.4) : mixArm(ARM_DOWN, AT_HER, out, [22, 14], 0.5), arm: ArmPose = {...a0, W: [a0.W[0] + 4 * jab, a0.W[1] + jab], ...(up > 0 ? {opts: {...a0.opts, plan: [[0, 'point'], [W.andGod - 0.16, 'palmUp'], [SWING + 0.12, 'point']]}} : {})}, eyesUp = up - back;
  const people: SinP3[] = [
    adamAt(A_UP, 'leaves', t, () => ({arm, acting: [[-1, 'sad', 0.5], [W.andGod, 'worried', 0.65], [SWING + 0.1, 'sad', 0.5]], turn: lerp(-0.28, 0.12, eyesUp), pitch: lerp(0.3, -0.34, eyesUp), tilt: lerp(-3, 2, eyesUp), lookX: lerp(-0.5, 0.55, eyesUp), lookY: lerp(0.6, -0.8, eyesUp)}), {}, cutBelow('d36ca', cutY)),
    eveAt(E, 'leaves', t, () => ({acting: [[-1, 'afraid', 0.4], [W.blamed + 0.1, 'concern', 0.6], [W.wife + 0.15, 'sad', 0.6]], tense: 0.6 * seen, turn: lerp(lerp(-0.1, -0.34, seen), -0.08, low), pitch: lerp(0.06, 0.42, low), tilt: 2 + 3 * low,
      lookX: lerp(-0.8 * seen, 0, low), lookY: 0.9 * low}), {}, cutBelow('d36ce', cutY)),
  ];
  return (
    <SinStage t={t} cam={cam} look={look} seed="d36" people={people}
      set={<><Garden t={t} look={look} /><WarmPool at={RAY_STOP} r={[3.4, 3.4]} k={1} /><Shafts3D cam={cam} at={RAY_STOP} k={1} t={t} lean={15} w={3.0} h={16} /></>}
      ground={<><HideGround cam={cam} id="d36" t={t} x0={HIDE[0] - 1.8} x1={HIDE[0] + 1.9} /><FigBehind cam={cam} t={t} warm={0.3} /></>}
      over={<g transform={H.tf}><BushFoot id="d36f" x0={-140} x1={1220} foot={foot.y} m={foot.ppm} t={t} /><Bush id="d36b" top={H.top(top)} x0={-140} x1={1220} bottom={foot.y - 0.15 * foot.ppm} leaf={0.2 * place(cam0, A_UP).ppm} look={look} t={t} warm={0.3} seed={6} /><BushFoot front id="d36g" x0={-140} x1={1220} foot={foot.y} m={foot.ppm} t={t} /></g>} />
  );
};
/** where she stands in his close shot, from him (x, z): only her hair and shoulder come into the picture, right of the finger */
const E37: Pt = [1.36, 0.5];
const phones = phonesJson as unknown as PhoneTrack;
const ADAM_SAYS = makePhonemeMouth(phones, {from: W.the - 0.06, to: W.meEnd + 0.06});
/** "THE WOMAN WHOM YOU GAVE TO BE WITH ME." His own words: his mouth moves on them, nobody else's. "The woman": his arm is level,
    the index finger out at her, his face half turned away. "whom You gave": the same hand opens and is lifted, palm up, to
    the rays, and his face goes up to them. "to be with me": hand and face sink. The same evening as shot 36. */
const Shot37: React.FC<{t: number}> = ({t}) => {
  const u = c01((t - CUT[37]) / (CUT[38] - CUT[37])), hk = ADAM_BODY.heightK;
  // a single on the one who speaks: a real step in from the two-shot (4.5 m to 3.4 m), from 18 degrees further round. He stands left
  // of the middle, so the arm that points at Eve (the edge of her is seen on the right) is whole.
  const camAt = (k: number) => frameExact(0, [A_UP[0], EYE_A + A_UP[1], A_UP[2]], lerp(3.4, 3.3, k), 730, -30, 5, 34, 372) as Cam3, cam = camAt(ease(u)), H = hold(cam, camAt(0.5), A_UP);
  const look = eveningLook(0.3), pa = place(cam, A_UP), ca = collarY(pa, hk), un = pa.scale * hk;
  const open = sm(W.whom - 0.02, W.youGave + 0.06, t), sink = sm(W.toBe + 0.1, W.meEnd + 0.1, t), jab = t > W.woman ? Math.exp(-(t - W.woman) * 7) * Math.sin((t - W.woman) * 16) : 0;
  const a0 = mixArm(AT_HER, TO_GOD, open, [-6, 16], 0.4), // the shot opens on the very pose shot 36 ends on: the cut lies on a held gesture
    a1 = sink > 0 ? mixArm(TO_GOD, ARM_DOWN, sink, [20, 10], 0.5) : a0, arm: ArmPose = {...a1, W: [a1.W[0] + 4 * jab, a1.W[1] + jab], opts: {...a1.opts, plan: [[0, 'point'], [W.whom - 0.04, 'palmUp'], [W.toBe + 0.35, 'relaxed']]}};
  const E: V3 = [A_UP[0] + E37[0], E_UP[1], A_UP[2] + E37[1]], pe = place(cam, E), ce = collarY(pe, EVE_BODY.heightK);
  const upK = sm(W.whom + 0.04, W.gave, t) * (1 - sm(W.toBe + 0.05, W.withMe + 0.3, t));
  // the leaves are lower where his arm comes out over them
  const armX = pa.x + 214 * un, top = (x: number) => lerp(ca, ce, sm(pe.x - 260, pe.x - 120, x)) - 6 + 9 * Math.sin(x * 0.016 + 1) + 6 * Math.sin(x * 0.041) + 92 * Math.exp(-(((x - armX) / (128 * un)) ** 4));
  const people: SinP3[] = [
    adamAt(A_UP, 'leaves', t, () => ({arm, says: ADAM_SAYS, acting: [[-1, 'sad', 0.5], [W.youGave - 0.1, 'worried', 0.7], [W.withMe, 'sad', 0.6]], turn: lerp(-0.28, 0.16, upK), pitch: lerp(0.3, -0.5, upK), tilt: lerp(-3, 3, upK),
      lookX: lerp(-0.5, 0.5, upK), lookY: lerp(0.6, -0.8, upK)}), {dim: 0.4 - 0.1 * upK}, cutBelow('d37ca', ca + 300)),
    // the one his finger is meant for: only the edge of her, quiet and in the shade, her eyes down as shot 36 left them
    eveAt(E, 'leaves', t, () => ({acting: [[-1, 'sad', 0.6]], turn: -0.08, pitch: 0.42, tilt: 5, lookX: 0, lookY: 0.9}), {dim: 0.62}, (p, el) => cutBelow('d37ce', ca + 300)(p, <g style={{filter: 'blur(2.2px)'}}>{el}</g>)),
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
/** HIS HAND LIES OPEN ON THE HIDE at the chest (the picture-left arm): fingers together, the thumb up, as a man who has been given something. */
const FEEL: ArmPose = {S: [-109, -408], E: [-146, -330], W: [-84, -360], ang: -14, side: -1, kind: 'rest', opts: {roll: 4}};
/** the same, close: a little higher, so the hand stands clear of the caption */
const FEEL_UP: ArmPose = {...FEEL, E: [-148, -342], W: [-84, -379], ang: -13};
/** HER HAND LIES ON HER OTHER ARM (the picture-right arm across the breast, the thumb up). */
const HUG: ArmPose = {S: [92, -406], E: [124, -326], W: [30, -338], ang: 200, side: 1, kind: 'rest', opts: {roll: 10}};
const A_HANG = (out = 0): ArmPose => { const h = HANG(1, out); return {...h, S: [109, -408], E: [126 + out, -316], W: [122 + out, -232]}; };
const E_HANG = (sd: 1 | -1, out = 0): ArmPose => { const h = HANG(sd, out); return {...h, S: [sd * 92, -406], E: [sd * (108 + out), -318], W: [sd * (104 + out), -234]}; };
/** her hand come down: it rests low on the front of the hide, the elbow a little out */
const E_REST: ArmPose = {S: [92, -406], E: [128, -308], W: [52, -284], ang: 193, side: 1, kind: 'rest', opts: {roll: 6}};
/** two soft folds of the hide under the hand that lies on it */
const SoftFolds: React.FC<{at: Pt}> = ({at: [x, y]}) => <g fill={TAN_SHADE} opacity={0.3}><path d={`M ${x - 6} ${y + 22} C ${x + 22} ${y + 44}, ${x + 34} ${y + 80}, ${x + 36} ${y + 128} C ${x + 22} ${y + 84}, ${x + 10} ${y + 52}, ${x - 6} ${y + 22} Z`} /><path d={`M ${x + 34} ${y + 6} C ${x + 66} ${y + 20}, ${x + 84} ${y + 50}, ${x + 92} ${y + 92} C ${x + 74} ${y + 56}, ${x + 56} ${y + 28}, ${x + 34} ${y + 6} Z`} /></g>;
/** A TUNIC OF SKINS, FOLDED, LYING ON TWO FOREARMS (units of BODY; `w` half its width, `y` its lower side). `lift` 0..1: the corner on the picture's
    right is drawn up out of the fold to the hand at `to`, at her shoulder, and the hide hangs from it. */
const Folded: React.FC<{id: string; w: number; y: number; h: number; lift?: number; to?: Pt; seed?: number}> = ({id, w, y, h, lift = 0, to = [0, 0], seed = 0}) => {
  const j = (i: number, a: number) => (h1(seed * 7 + i) - 0.5) * a, top = y - h, layer = (y0: number, y1: number, x0: number, x1: number, r: number) => `M ${x0 + r} ${f1(y0)} C ${x0 + r + 40} ${f1(y0 - 4)}, ${x1 - r - 40} ${f1(y0 + 3)}, ${x1 - r} ${f1(y0)} C ${f1(x1 + r * 0.5)} ${f1(y0)}, ${f1(x1 + r * 0.5)} ${f1(y1)}, ${x1 - r} ${f1(y1)} C ${x1 - r - 40} ${f1(y1 + 5)}, ${x0 + r + 40} ${f1(y1 + 4)}, ${x0 + r} ${f1(y1)} C ${f1(x0 - r * 0.5)} ${f1(y1)}, ${f1(x0 - r * 0.5)} ${f1(y0)}, ${x0 + r} ${f1(y0)} Z`;
  const a = layer(y - h * 0.4, y, -w, w - 4, 14), b = layer(y - h * 0.72, y - h * 0.32, -w + 5, w, 14), c = layer(top, y - h * 0.62, -w + 2, w - 6, 12);
  // the front flap: the hide's own uneven lower edge, folded over toward us, with the seam on it
  const f0 = -w * 0.62, f1x = w * 0.3, fl: Pt[] = [[f0, top + 4], [f0 - 5, y - h * 0.4], [f0 + 6, y - h * 0.12 + j(1, 4)], [lerp(f0, f1x, 0.3), y - h * 0.2], [lerp(f0, f1x, 0.52), y - h * 0.06 + j(2, 4)], [lerp(f0, f1x, 0.78), y - h * 0.18], [f1x - 3, y - h * 0.1], [f1x + 3, y - h * 0.5], [f1x - 2, top + 4]];
  const up: Pt = [lerp(w * 0.62, to[0], 1), to[1]], hang: Pt[] = [[-w * 0.3, top + 6], [lerp(0, up[0] * 0.35, 1), lerp(top, (top + up[1]) / 2 + 12, lift)], [up[0] - 26, up[1] + 6], [up[0], up[1] - 8], [up[0] + 18, up[1] + 10], [w + 2, lerp(top + 14, (top + up[1]) / 2 + 26, lift)], [w - 2, y - h * 0.2], [w * 0.62, y - h * 0.08 + 5], [w * 0.34, y - h * 0.22], [0, y - h * 0.3]];
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <defs><clipPath id={`${id}fc`}><path d={`${crv(fl)} Z`} /></clipPath><clipPath id={`${id}hc`}><path d={`${crv(hang)} Z`} /></clipPath></defs>
      {[a, b, c].map((d, i) => <g key={i}><path d={d} fill={['#8E6B3E', '#A27C4B', '#C39C68'][i]} stroke={INK} strokeWidth={6.6} /></g>)}
      <path d={`M ${-w + 20} ${f1(y - h * 0.12)} L ${w - 26} ${f1(y - h * 0.12)} M ${-w + 22} ${f1(y - h * 0.46)} L ${w - 22} ${f1(y - h * 0.46)}`} stroke={TAN_EDGE} strokeWidth={4} opacity={0.5} fill="none" />
      {lift < 0.03 && <g><path d={`${crv(fl)} Z`} fill={TAN} stroke={INK} strokeWidth={6.6} /><g clipPath={`url(#${id}fc)`}><path d={crv(fl.slice(1, 8))} fill="none" stroke={TAN_EDGE} strokeWidth={14} opacity={0.85} /><Seam p={[[lerp(f0, f1x, 0.62), top], [lerp(f0, f1x, 0.6), y]]} step={15} /></g></g>}
      {lift >= 0.03 && <g><path d={`${crv(hang)} Z`} fill={TAN} stroke={INK} strokeWidth={6.6} /><g clipPath={`url(#${id}hc)`}>
        <path d={`M ${f1(up[0] - 6)} ${f1(up[1])} C ${f1(up[0] - 8)} ${f1(up[1] + 40)}, ${f1(w * 0.5)} ${f1(top + 20)}, ${f1(w * 0.4)} ${f1(y)} L ${f1(w * 0.62)} ${f1(y)} C ${f1(w * 0.7)} ${f1(top + 20)}, ${f1(up[0] + 2)} ${f1(up[1] + 40)}, ${f1(up[0] + 2)} ${f1(up[1])} Z`} fill={TAN_SHADE} opacity={0.4} />
        <path d={crv(hang.slice(5))} fill="none" stroke={TAN_EDGE} strokeWidth={14} opacity={0.85} /><Seam p={[[up[0] * 0.5, up[1]], [w * 0.2, top + 10], [w * 0.16, y]]} step={15} /></g></g>}
    </g>
  );
};
/** the two forearms that carry it: out of the leaves, palms up under the hide, the thumbs toward us */
const CARRY = (who: Who, sd: 1 | -1, y: number): ArmPose => { const k = who === 'eve' ? 0.86 : 1; return {S: [sd * 122 * k, y + 78], E: [sd * 120 * k, y + 34], W: [sd * 82 * k, y + 13], ang: sd > 0 ? 187 : -7, side: sd, kind: 'palmUp', opts: {roll: 104}, ww: 14}; };
const EVE_LIFT0: ArmPose = {S: [134, -256], E: [126, -306], W: [88, -346], ang: 236, side: 1, kind: 'fist', opts: {roll: 14}}, EVE_LIFT1: ArmPose = {S: [134, -256], E: [136, -326], W: [106, -382], ang: 244, side: 1, kind: 'fist', opts: {roll: 14}};
/** THE LIGHT COMES DOWN ON THEM: the drawing above the line `y` is lit, what is still below it lies in the evening's shade */
const LightDown: React.FC<{id: string; y: number; from?: number; children: React.ReactNode}> = ({id, y, from = 0.6, children}) => (y > 2100 ? <>{children}</> : (
  <g>
    <defs><linearGradient id={`${id}g`} gradientUnits="userSpaceOnUse" x1={60} y1={y - 130} x2={0} y2={y + 130}><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#000" /></linearGradient><mask id={`${id}m`} maskUnits="userSpaceOnUse" x={-200} y={-200} width={1480} height={2400}><rect x={-200} y={-200} width={1480} height={2400} fill={`url(#${id}g)`} /></mask></defs>
    <g style={{filter: `brightness(${from})`}}>{children}</g>
    <g mask={`url(#${id}m)`}>{children}</g>
  </g>));
/** the whole picture of the clothed two leans a little about the feet (no two people stand on the same plumb line) */
const leanAt = (p: PP, deg: number, el: React.ReactNode) => <g transform={`rotate(${deg.toFixed(2)} ${f1(p.x)} ${f1(p.y)})`}>{el}</g>;
/** GOD CLOTHED THEM (Genesis 3:21): THE GIVING. The two still stand behind the fig bush with bare shoulders. The broad rays come down on
    them from above, and in that light each has a folded tunic of skins lying on both forearms: it has just been laid there. He
    who gives is not drawn: only the light. They look down at it, then up into the light, she first; she draws the corner of
    hers up to her shoulder, he lifts his to his chest. The next shot shows them wearing it. */
const Shot38: React.FC<{t: number}> = ({t}) => {
  const u = c01((t - CUT[38]) / (CUT[39] - CUT[38])), hkA = ADAM_BODY.heightK, hkE = EVE_BODY.heightK;
  const mid: V3 = [HIDE[0], 0, BUSH_Z + 0.12], A: V3 = [HIDE[0] - 0.46, A_UP[1], A_UP[2]], E: V3 = [HIDE[0] + 0.46, E_UP[1] - 0.02, E_UP[2] + 0.1];
  const camAt = (k: number) => frameExact(0, [(A[0] + E[0]) / 2, EYE_A + A[1], (A[2] + E[2]) / 2], lerp(3.5, 3.4, k), 566, 0, 4, 34, 500) as Cam3, cam = camAt(ease(u)), cam0 = camAt(0.5), foot = place(cam0, mid), H = hold(cam, cam0, mid);
  const fall = sm(CUT[38] - 0.3, CUT[38] + 0.6, t), yL = lerp(300, 1500, fall), look = eveningLook(0.36 + 0.22 * fall), pa = place(cam, A), pe = place(cam, E), rp = place(cam, [HIDE[0] + 0.1, 0, HIDE[2] + 0.4]);
  // her hand has the corner of the hide and draws it up; he lifts his a little nearer; the eyes go up before the heads
  const draw = sm(W.clothed - 0.12, W.anyway + 0.06, t), hold38 = sm(W.anyway - 0.11, W.anyway + 0.34, t), upE = sm(W.them + 0.12, W.anyway + 0.3, t), upA = sm(W.anyway + 0.05, CUT[39] + 0.1, t);
  const yA = -322 - 7 * hold38, yE = -318, corner = mixArm(EVE_LIFT0, EVE_LIFT1, draw, [10, 0], 0.5), grip: Pt = [corner.W[0] + 42 * Math.cos(corner.ang * D2R), corner.W[1] + 42 * Math.sin(corner.ang * D2R)];
  const unA = pa.scale * hkA, unE = pe.scale * hkE, lit = (0.55 + 0.25 * u) * fall;
  // the leaves stand up to the elbows and leave the hides and the hands free
  const line = (x: number, p: PP, un: number, w: number) => p.y - (286 + 56 * ease((Math.abs(x - p.x) / un - w) / 46)) * un;
  const top = (x: number) => lerp(line(x, pa, unA, 104), Math.min(line(x, pe, unE, 88), pe.y - (286 + 32 * ease(((x - pe.x) / unE - 4) / 40)) * unE), sm(pa.x + 150 * unA, pe.x - 140 * unE, x)) + 5 * Math.sin(x * 0.023 + 1) + 5 * Math.sin(x * 0.011 + 2);
  const cutY = Math.max(collarY(pa, hkA), collarY(pe, hkE)) + 220;
  const over = (who: Who, y: number, w: number, k: number, l: ArmPose, r: ArmPose | null) => <g><Folded id={`d38${who}`} w={w} y={y} h={who === 'eve' ? 76 : 82} seed={who === 'eve' ? 3 : 8} lift={k} to={grip} />{bareArm(`d38${who}l`, who, t, l)}{r && bareArm(`d38${who}r`, who, t, r)}</g>;
  const people: SinP3[] = [
    adamAt(A, 'leaves', t, () => ({over: over('adam', yA, 122, 0, CARRY('adam', -1, yA), CARRY('adam', 1, yA)), acting: [[-1, 'concern', 0.35], [W.anyway, 'wonder', 0.45]], turn: lerp(-0.06, 0.14, upA), pitch: lerp(0.5, -0.3, upA), tilt: lerp(-4, 2, upA), lookX: lerp(0, 0.35, upA), lookY: lerp(1, -0.75, upA), eyesClosed: 0.26 * (1 - upA)}), {dim: 0.24},
      (p, el) => cutBelow('d38ca', cutY)(p, <LightDown id="d38la" y={yL}><InRays id="d38ra" x={rp.x} y={pa.y} ang={16} w={3.0 * rp.ppm} k={lit} t={t}>{el}</InRays></LightDown>)),
    eveAt(E, 'leaves', t, () => ({over: over('eve', yE, 106, 0.04 + 0.96 * draw, CARRY('eve', -1, yE), null), front: bareArm('d38evec', 'eve', t, corner), hairRim: 0.7 * fall, acting: [[-1, 'concern', 0.3], [W.them, 'wonder', 0.4]], turn: lerp(-0.1, 0.14, upE), pitch: lerp(0.5, -0.36, upE), tilt: lerp(-4, 4, upE), lookX: lerp(0, 0.3, upE), lookY: lerp(1, -0.8, upE), eyesClosed: 0.26 * (1 - upE)}), {dim: 0.24},
      (p, el) => cutBelow('d38ce', cutY)(p, <LightDown id="d38le" y={yL - 40}><InRays id="d38re" x={rp.x} y={pe.y} ang={16} w={3.0 * rp.ppm} k={lit} t={t}>{el}</InRays></LightDown>)),
  ];
  return (
    <SinStage t={t} cam={cam} look={look} seed="d38" people={people}
      set={<><Garden t={t} look={look} /><WarmPool at={RAY_STOP} r={[3.4, 3.4]} k={1} /><Shafts3D cam={cam} at={[HIDE[0] + 0.1, HIDE[2] - 0.9]} k={0.4 + 0.6 * fall} t={t} lean={16} w={3.2} h={16} /></>}
      ground={<><HideGround cam={cam} id="d38" t={t} x0={HIDE[0] - 1.8} x1={HIDE[0] + 1.9} /><FigBehind cam={cam} t={t} warm={0.3 + 0.35 * fall} /></>}
      over={<><g transform={H.tf}><BushFoot id="d38f" x0={-140} x1={1220} foot={foot.y} m={foot.ppm} t={t} /><Bush id="d38b" top={H.top(top)} x0={-140} x1={1220} bottom={foot.y - 0.15 * foot.ppm} leaf={0.17 * place(cam0, A).ppm} look={look} t={t} warm={0.6} seed={6} /><BushFoot front id="d38g" x0={-140} x1={1220} foot={foot.y} m={foot.ppm} t={t} /></g><Rays id="d38o" x={rp.x} y={rp.y} ang={16} w={3.0 * rp.ppm} n={4} k={0.2 * fall} t={t} look={look} blur={18} /></>}>
      <Label text="GENESIS 3:21" at={W.clothed - 0.05} until={CUT[39]} x={540} y={292} t={t} />
    </SinStage>
  );
};
/** the grass they stand IN: tufts in front of each hem and of the bare feet, rooted a little nearer to us than the feet are */
const HemGrass: React.FC<{at: (PP & {ppm: number})[]; t: number; warm: number; gold?: number}> = ({at: ps, t, warm, gold = 0}) => { const c0 = toneMix(toneMix(T_EVE, T_WARM, warm), T_GOLD, gold), c = [...c0.slice(0, 3), hexMix(c0[3], c0[4], 0.38), c0[4]]; return <g>{ps.map((p, i) => <g key={i}>
  <FootGrass x0={p.x - 0.5 * p.ppm} x1={p.x + 0.5 * p.ppm} y={p.y + 0.05 * p.ppm} h={0.12 * p.ppm} tone={[c[3], c[4]]} t={t} seed={11 + i * 7} dense={0.5} ink={p.ppm > 300 ? 1.4 : 0} />
  <FootGrass x0={p.x - 0.62 * p.ppm} x1={p.x + 0.6 * p.ppm} y={p.y + 0.1 * p.ppm} h={0.1 * p.ppm} tone={[c[3], c[4]]} t={t} seed={23 + i * 5} dense={0.5} ink={p.ppm > 300 ? 1.2 : 0} />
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
  const cam = frameExact(0, [A_OUT[0], 1.62, A_OUT[2]], lerp(7.5, 7.2, ease(u)), 440, 0, 14, 44, 540) as Cam3;
  const look = toDawn(eveningLook(0.55 + 0.35 * g, key), key, 0.35 * g), pa = place(cam, A_OUT);
  const pe = place(cam, E_OUT), sh = shadowOf(key, 1, 3.4);
  // the rays walk over them: from behind the two to in front of them, on the side the light is on
  const rayAt: Pt = bez2(RAY_NEAR, [A_OUT[0] + 2.2, A_OUT[2] - 0.2], [A_OUT[0] + 1.5, A_OUT[2] + 2.0], g), pool: Pt = bez2([RAY_NEAR[0], RAY_NEAR[1] + 0.4], [A_OUT[0] + 0.8, A_OUT[2]], [A_OUT[0] + 0.3, A_OUT[2] + 0.9], g), rq = place(cam, [rayAt[0], 0, rayAt[1]]);
  // his hand lies open on the hide; hers comes down off the other arm and rests on the front of the tunic; his head comes up after hers
  const dnE = sm(CUT[39] + 0.2, CUT[39] + 1.1, t), upA = sm(W.never - 0.2, W.sin, t);
  const people: SinP3[] = [
    adamAt(A_OUT, 'tunic', t, () => ({l: FEEL, r: A_HANG(4), hip: -0.9, cloth: <SoftFolds at={FEEL.W} />, acting: [[-1, 'concern', 0.35]], turn: lerp(0.14, 0.22, g), pitch: lerp(0.1, -0.2, upA), tilt: lerp(0, 2, upA), lookX: 0.4, lookY: lerp(0.1, -0.6, upA)}), {dim: 0.36 - 0.3 * g},
      (p, el) => leanAt(p, -0.8, <InRays id="d39ra" x={rq.x} y={pa.y + 20} ang={lerp(16, 26, g)} w={3.2 * rq.ppm} k={0.5 + 0.4 * g} t={t} blur={12}>{el}</InRays>)),
    eveAt(E_OUT, 'tunic', t, () => ({r: mixArm(HUG, E_REST, dnE, [14, 0], 0.5), l: E_HANG(-1, 2), hip: 0.75, hairRim: 0.6 + 0.4 * g, acting: [[-1, 'wonder', 0.3]], turn: lerp(0.2, -0.1, g), pitch: lerp(-0.3, -0.24, g), tilt: lerp(4, -4, g), lookX: lerp(0.4, 0.2, g), lookY: -0.5}), {dim: 0.36 - 0.3 * g},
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

/** small white and gold flowers in the grass at his side: each at its own place in the world, a fixed number of them */
const Meadow: React.FC<{id: string; cam: Cam3; t: number}> = ({cam, t}) => <g>{Array.from({length: 26}, (_, i) => { const sd = i % 2 ? 1 : -1, q = place(cam, [A_OUT[0] + sd * (0.42 + 0.5 * h1(i * 3.7)), 0, A_OUT[2] - 1.35 + 1.5 * (i / 26)]), r = q.ppm * (0.017 + 0.009 * h1(i * 5.3)), sw = Math.sin(t * 1.3 + i) * 3, top = q.y - q.ppm * (0.1 + 0.08 * h1(i * 2.1)); return (
  <g key={i}><path d={`M ${f1(q.x)} ${f1(q.y)} Q ${f1(q.x + 4)} ${f1((q.y + top) / 2)} ${f1(q.x + sw)} ${f1(top)}`} stroke="#4A6A28" strokeWidth={3.4} fill="none" strokeLinecap="round" />
    {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={q.x + sw + Math.cos((a + i * 20) * D2R) * r * 0.75} cy={top + Math.sin((a + i * 20) * D2R) * r * 0.6} rx={r * 0.62} ry={r * 0.52} fill={i % 3 ? '#F6EFD8' : '#F2C94E'} stroke="#7A6A3A" strokeWidth={1.4} />)}
    <circle cx={q.x + sw} cy={top} r={r * 0.36} fill={i % 3 ? '#E0A92E' : '#A8701E'} /></g>); })}</g>;
/** a few grains of dust that drift in the rays, only where the rays are */
const Motes: React.FC<{t: number; k: number; x: number; ang: number}> = ({t, k, x, ang}) => <g fill="#FFF0BE" opacity={0.75 * k}>{Array.from({length: 18}, (_, i) => { const y = 260 + 900 * h1(i * 7.1) + 26 * Math.sin(t * 0.5 + i), dx = (h1(i * 3.3) - 0.35) * 620; return <circle key={i} cx={x + Math.tan(ang * D2R) * (1500 - y) + dx + 12 * Math.sin(t * 0.7 + i * 2)} cy={y} r={2.4 + 3 * h1(i * 1.7)} opacity={0.35 + 0.5 * h1(i * 9.1)} />; })}</g>;

/* ============================================================================================================ SHOT 40 */
/** FOUND. Adam close, in the middle of the picture. The rays are a step away from him on the right; as "looking for us" is said they
    come the last way over the grass TO him and lie on him, from his shoulder to his face, and his face lifts to them: the eyes
    first, then the head. His open hand still lies on the garment. He is still rising at the cut. */
const Shot40: React.FC<{t: number}> = ({t}) => {
  const u = c01((t - CUT[40]) / (CUT[41] - CUT[40])), key = keyAt(1);
  const cam = frameExact(0, [A_OUT[0], EYE_A, A_OUT[2]], lerp(2.2, 2.12, u), 618, 0, 0, 34, 518) as Cam3;
  const come = sm(CUT[40] - 0.12, W.us + 0.04, t), look = toDawn(eveningLook(0.9 + 0.1 * u, key), key, 0.35 + 0.35 * ease(u)), pa = place(cam, A_OUT);
  const eyes = sm(CUT[40] + 0.1, CUT[40] + 0.4, t), head = sm(CUT[40] + 0.22, CUT[41] + 0.2, t), rx = lerp(1360, pa.x + 30, come), ang = lerp(31, 24, come);
  const people: SinP3[] = [adamAt(A_OUT, 'tunic', t, () => ({l: FEEL_UP, r: A_HANG(2), hip: -0.9, cloth: <SoftFolds at={FEEL_UP.W} />, acting: [[-1, 'wonder', 0.45]], turn: lerp(0.04, 0.24, head), pitch: lerp(0.45, -0.6, head), tilt: lerp(-2, 3, head),
    lookX: lerp(0, 0.45, eyes), lookY: lerp(0.9, -0.9, eyes), headOffset: [2 * head, -5 * head]}), {dim: 0.2 - 0.18 * come},
    (_p, el) => <g><g style={{filter: 'brightness(0.94)'}}><InRays id="d40r" x={rx - Math.tan(ang * D2R) * 420} y={1920} ang={ang} w={900} k={0.4 + 0.85 * come} t={t} blur={30}>{el}</InRays></g><defs><linearGradient id="d40lg" gradientUnits="userSpaceOnUse" x1={rx - 640} y1={0} x2={rx - 280} y2={140}><stop offset="0" stopColor="#000" /><stop offset="1" stopColor="#fff" /></linearGradient><mask id="d40lm" maskUnits="userSpaceOnUse" x={-200} y={-200} width={1480} height={2400}><rect x={-200} y={-200} width={1480} height={2400} fill="url(#d40lg)" /></mask></defs><g mask="url(#d40lm)"><InRays id="d40q" x={rx - Math.tan(ang * D2R) * 420} y={1920} ang={ang} w={900} k={0.4 + 0.85 * come} t={t} blur={30}>{el}</InRays></g></g>)];
  return (
    <AbsoluteFill>
      <SinStage t={t} cam={cam} look={look} seed="d40" people={people} close
        set={<><Garden t={t} look={look} /><WarmPool at={[A_OUT[0] + 0.3, A_OUT[2] + 0.9]} r={[6.5, 6]} k={0.55} /></>}
        ground={<>
          <FigBehind cam={cam} t={t} warm={1} />
          <Turf id="d40t" cam={cam} t={t} x={[A_OUT[0] - 2.4, A_OUT[0] + 2.4]} z={[HIDE[2] + 0.2, A_OUT[2] + 1]} tone={T_GOLD} seed={6} n={420} h={0.13} />
          <defs><linearGradient id="d40gg" x1="1" y1="0" x2="0.15" y2="0.75"><stop offset="0" stopColor="#FFC247" /><stop offset="0.55" stopColor="#D9A23A" stopOpacity={0.45} /><stop offset="1" stopColor="#D9A23A" stopOpacity={0} /></linearGradient></defs>
          <rect x={-60} y={-60} width={1200} height={2040} fill="url(#d40gg)" opacity={0.2 + 0.3 * come} style={{mixBlendMode: 'soft-light'}} />
          <Rays id="d40g" x={rx + 40} y={1760} ang={ang} w={1050} n={5} k={0.95} t={t} color="#FFD27A" />
          <Meadow id="d40m" cam={cam} t={t} />
          <Motes t={t} k={come} x={rx} ang={ang} />
        </>}
        over={<><Rays id="d40o" x={rx + 40} y={1760} ang={ang} w={1050} n={5} k={0.14 + 0.18 * come} t={t} color="#FFE3A2" /><LeafMass x={70} y={10} rx={330} ry={150} leaf={118} t={t} seed={9} css={`${leafCss(1, 0.62)} blur(4px)`} /></>} />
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

