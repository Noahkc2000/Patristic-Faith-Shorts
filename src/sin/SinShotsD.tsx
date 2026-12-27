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
import {handOnChest, oneHand, rigProps, type TH} from '../engine/hands/TwoHands';
import {frameExact} from '../engine/camera/CameraStd';
import {projectPoint, type Cam3} from '../engine/camera/Lens';
import type {V3} from '../engine/Stylized3DEnvironment';
import {makePhonemeMouth, type PhoneTrack} from '../engine/face/PhonemeMouth';
import phonesJson from './sin_phones_D.json';
import {CUT, at, endOf, shotFrames} from './sinTimes';
import {ADAM_BODY, Adam, BODY, EVE_BODY, Eve, FIT, collarY, eyesY, rigToPx} from './SinCast';
import {FigBushCover, Garden, GroundShadow, HIDE, Rays, SinP3, SinStage, c01, ease, gardenLook, groundH, lerp, mixLook, place, type GardenLook} from './SinWorld';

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
const EYE_E = (-BODY.eyes / 400) * EVE_BODY.heightK;
/** the rays: where they stop to call (behind the two, between the two trunks), and where they stand when the two are clothed */
const RAY_STOP: Pt = [HIDE[0] + 0.6, HIDE[2] - 3.4], RAY_NEAR: Pt = [HIDE[0] + 0.1, HIDE[2] + 1.4];
const EYE_A = (-BODY.eyes / 400) * ADAM_BODY.heightK;
/** the light of the evening before the rays arrive: low and BEHIND the two, as in the grey garden (the long hard shadow) */
const KEY_LOW: V3 = [0.05, 0.27, -0.96];
const keyOf = (elDeg: number, azDeg: number): V3 => { const e = elDeg * D2R, a = azDeg * D2R; return [Math.cos(e) * Math.sin(a), Math.sin(e), -Math.cos(e) * Math.cos(a)]; };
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
    pos.push(cx, groundH(cx, cz) + 0.05, cz); col.push(0.5 * k, 0.21 * k, 0.025 * k);
    for (let i = 1; i <= RINGS; i++) for (let j = 0; j < SEG; j++) {
      const q = i / RINGS, th = (j / SEG) * Math.PI * 2, wob = 1 + 0.07 * Math.sin(j * 1.7 + 2) + 0.05 * Math.sin(j * 3.1), x = cx + Math.cos(th) * rx * q * wob, z = cz + Math.sin(th) * rz * q * wob, f = Math.pow(1 - q * q, 1.6) * k;
      pos.push(x, groundH(x, z) + 0.05, z); col.push(0.5 * f, 0.21 * f, 0.025 * f);
    }
    for (let j = 0; j < SEG; j++) idx.push(0, 1 + ((j + 1) % SEG), 1 + j);
    for (let i = 1; i < RINGS; i++) for (let j = 0; j < SEG; j++) { const a = 1 + (i - 1) * SEG + j, b = 1 + (i - 1) * SEG + ((j + 1) % SEG), c = a + SEG, d = b + SEG; idx.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
    return g;
  }, [cx, cz, rx, rz, k]);
  if (k <= 0.004) return null;
  return <mesh geometry={geo} renderOrder={2}><meshBasicMaterial vertexColors transparent blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} fog={false} toneMapped={false} /></mesh>;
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
  <g style={{filter: `saturate(${lerp(0.72, 0.88, warm).toFixed(2)}) brightness(${lerp(0.66, 0.88, warm).toFixed(2)}) hue-rotate(${lerp(34, 6, warm).toFixed(0)}deg)`}}><FigBushCover {...p} /></g>
);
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
const adamAt = (pos: V3, state: 'leaves' | 'tunic', t: number, props: (p: PP) => RigX, o: Partial<SinP3> = {}, wrap?: (p: PP, el: React.ReactNode) => React.ReactNode): SinP3 =>
  ({id: 'adam', pos, height: 1.8 * ADAM_BODY.heightK, ...o, draw: (p) => { const x = eyesOf(props(p)), el = <Adam state={state} {...p} y={liftOf(p, t, x, ADAM_BODY.heightK)} t={t} seed={3} {...x} />; return wrap ? wrap(p, el) : el; }});
const eveAt = (pos: V3, state: 'leaves' | 'tunic', t: number, props: (p: PP) => RigX, o: Partial<SinP3> = {}, wrap?: (p: PP, el: React.ReactNode) => React.ReactNode): SinP3 =>
  ({id: 'eve', pos, height: 1.8 * EVE_BODY.heightK, ...o, draw: (p) => { const x = eyesOf(props(p)), el = <Eve state={state} {...p} y={liftOf(p, t, x, EVE_BODY.heightK)} t={t} seed={12} {...x} />; return wrap ? wrap(p, el) : el; }});
/** px per classic rig unit of a figure placed at p */
const HANG_L: Pt = [-100, -214], HANG_R: Pt = [105, -221];
const RELAX_L: TH = {kind: 'relaxed', roll: 30}, RELAX_R: TH = {kind: 'relaxed', roll: 18, curl: [4, 8, 12, 18]};
const HANGING = {hands: {l: HANG_L, r: HANG_R}, trueHand: {l: RELAX_L, r: RELAX_R}};
const bez2 = (a: Pt, c: Pt, b: Pt, k: number): Pt => { const v = 1 - k; return [v * v * a[0] + 2 * v * k * c[0] + k * k * b[0], v * v * a[1] + 2 * v * k * c[1] + k * k * b[1]]; };

/** a crouching body is cut off inside the bush (its let-down legs must never show under the leaves) */
const cutBelow = (id: string, yMax: number) => (_p: PP, el: React.ReactNode) => <g><defs><clipPath id={id}><rect x={-400} y={-400} width={1880} height={yMax + 400} /></clipPath></defs><g clipPath={`url(#${id})`}>{el}</g></g>;
/** the flat shadow of the fig bush itself: from its front line toward `dir`, `len` metres, with a leafy far edge */
const BushShadow: React.FC<{cam: Cam3; x0: number; x1: number; z: number; dir: Pt; len: number; dark?: number}> = ({cam, x0, x1, z, dir, len, dark = 0.4}) => {
  const N = 26, near: string[] = [], far: string[] = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, x = lerp(x0, x1, u), edge = Math.sin(Math.PI * u), l = len * (0.5 + 0.5 * Math.sqrt(edge)) * (1 + 0.07 * Math.sin(i * 2.3) + 0.05 * Math.sin(i * 5.1 + 1));
    const a = projectPoint(cam, [x, 0.02, z - 0.3]), c = projectPoint(cam, [x + dir[0] * l, 0.02, z + dir[1] * l]);
    near.push(`${a.x.toFixed(1)} ${a.y.toFixed(1)}`); far.unshift(`${c.x.toFixed(1)} ${Math.min(2400, c.depth < 0.2 ? 2400 : c.y).toFixed(1)}`);
  }
  return <path d={`M ${near.join(' L ')} L ${far.join(' L ')} Z`} fill="#0E120C" opacity={dark} />;
};

/* ============================================================================================================ SHOT 34 */
/** THE COOL OF THE DAY. Wide, a slow sideways move (the two near trunks slide over the deep garden). The two crouch behind
    the fig bush; their long hard shadows still lie toward us. Far behind them the rays come on between the trunks. */
const Shot34: React.FC<{t: number}> = ({t}) => {
  const u = c01((t - CUT[34]) / (CUT[35] - CUT[34])), ck = 0.75 * u + 0.25 * ease(u);
  const cam = frameExact(0, [HIDE[0] + 0.05, 0.95, HIDE[2] - 0.2], 6.0, 850, lerp(-9, -1, ck), 8, 34, 540) as Cam3;
  const ray = rayWalk(t), look = eveningLook(0.12 + 0.1 * u);
  // the light clears the far trunk on "first": they sink lower behind the leaves
  const duck = sm(W.first - 0.35, W.first + 0.35, t), A: V3 = [A_HIDE[0], SINK - 0.08 * duck, A_HIDE[2]], E: V3 = [E_HIDE[0], SINK - 0.05 - 0.1 * duck, E_HIDE[2]];
  const pa = place(cam, A), pe = place(cam, E), ca = collarY(pa, ADAM_BODY.heightK), ce = collarY(pe, EVE_BODY.heightK);
  const bl = place(cam, [HIDE[0] - 1.72, 0, BUSH_Z]), br = place(cam, [HIDE[0] + 1.72, 0, BUSH_Z]), bm = place(cam, [HIDE[0], 0, BUSH_Z + 0.12]);
  // a bush, not a hedge: the top is uneven and both ends round down to the ground inside the picture
  const top = (x: number) => { const base = lerp(ca, ce, sm(pa.x + 50, pe.x - 50, x)) - 5 + 7 * Math.sin(x * 0.023 + 1) + 9 * Math.sin(x * 0.011 + 2), e = c01(1 - Math.min(x - bl.x, br.x - x) / 150); return base + (bm.y - 40 - base) * (1 - Math.sqrt(1 - e * e)); };
  const cutY = Math.max(ca, ce) + 150;
  // he listens over his shoulder toward the light; she looks to him; then both go down
  const people: SinP3[] = [
    adamAt(A, 'leaves', t, () => ({acting: [[-1, 'afraid', 0.6]], turn: lerp(0.3, 0.12, duck), pitch: lerp(0.05, 0.3, duck), lookX: lerp(0.7, 0.2, duck), lookY: lerp(-0.1, 0.5, duck), tilt: -2 - 2 * duck, eyesClosed: 0.3 * duck}), {dim: 0.3}, cutBelow('d34ca', cutY)),
    eveAt(E, 'leaves', t, () => ({acting: [[-1, 'afraid', 0.55]], turn: lerp(-0.3, -0.16, duck), pitch: lerp(0.08, 0.34, duck), lookX: lerp(-0.6, -0.1, duck), lookY: lerp(0, 0.5, duck), tilt: 3 + 2 * duck, eyesClosed: 0.3 * sm(W.first, W.first + 0.5, t)}), {dim: 0.3}, cutBelow('d34ce', cutY)),
  ];
  const sh = shadowOf(KEY_LOW, 1.0);
  return (
    <SinStage t={t} cam={cam} look={look} seed="d34" people={people}
      set={<><Garden t={t} look={look} /><WarmPool at={ray.at} r={[4.8, 4.4]} k={ray.k} /><Shafts3D cam={cam} at={ray.at} k={ray.k} t={t} lean={ray.lean} w={5.0} n={5} h={16} /></>}
      ground={<>
        <BushShadow cam={cam} x0={HIDE[0] - 1.75} x1={HIDE[0] + 1.7} z={BUSH_Z} dir={sh.dir} len={2.5} />
        <GroundShadow id="d34a" cam={cam} at={[A[0], 0, A[2]]} dir={sh.dir} len={sh.len + 1.3} h={1.5} wide={1.15} from={0.3} />
        <GroundShadow id="d34e" cam={cam} at={[E[0], 0, E[2]]} dir={sh.dir} len={sh.len + 1.5} h={1.4} wide={1.1} from={0.34} />
      </>}
      over={<Bush id="d34b" top={top} x0={bl.x} x1={br.x} bottom={bm.y} leaf={0.2 * bm.ppm} look={look} t={t} warm={0.05} seed={4} />} />
  );
};

/** the two behind the bush for one camera: where they are on screen, the leaf line that hides everything below the
    collarbones, and where their let-down bodies are cut off */
const hidePair = (cam: Cam3, A: V3, E: V3, dip = 0) => {
  const pa = place(cam, A), pe = place(cam, E), ca = collarY(pa, ADAM_BODY.heightK), ce = collarY(pe, EVE_BODY.heightK);
  // `dip`: the leaves are lower between the two (px), so the arm that comes out over them is seen from the elbow
  const x0 = pa.x + 118 * pa.scale * ADAM_BODY.heightK, x1 = pe.x - 150 * pe.scale * EVE_BODY.heightK, gap = (x: number) => (x <= x0 || x >= x1 ? 0 : Math.sin((Math.PI * (x - x0)) / (x1 - x0)) ** 1.4);
  const top = (x: number) => lerp(ca, ce, sm(pa.x + 60, pe.x - 60, x)) - 6 + 7 * Math.sin(x * 0.023 + 1) + 6 * Math.sin(x * 0.009 + 2) + dip * gap(x);
  return {pa, pe, ca, ce, top, cutY: Math.max(ca, ce) + 170};
};

/* ============================================================================================================ SHOT 35 */
/** "WHERE ARE YOU?" Adam close, behind the leaves. The rays take their last steps and stop at the trees behind him, as
    someone stops to call. His head comes up an inch and turns toward the light. No mouth moves: the words are God's. */
const Shot35: React.FC<{t: number}> = ({t}) => {
  const u = c01((t - CUT[35]) / (CUT[36] - CUT[35]));
  const cam = frameExact(0, [A_HIDE[0], EYE_A + SINK, A_HIDE[2]], lerp(2.46, 2.38, ease(u)), 700, 0, 0, 34, 380) as Cam3;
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
      ground={<Rays id="d35g" x={rp.x + 30} y={1300} ang={ray.lean} w={1.55 * rp.ppm} k={0.42 + 0.58 * arrive} t={t} look={look} color="#FFD88E" />}
      over={<><Bush id="d35b" top={(x) => ca - 6 + 9 * Math.sin(x * 0.016 + 1) + 6 * Math.sin(x * 0.041)} x0={-120} x1={1200} bottom={2000} leaf={0.2 * pa.ppm} look={look} t={t} warm={0.1 + 0.3 * arrive} seed={5} />
        <Rays id="d35o" x={rp.x + 30} y={1500} ang={ray.lean} w={1.55 * rp.ppm} k={0.2 * arrive} t={t} look={look} clip={[0, ca - 30, 1080, 1920]} /></>}>
      <Label text="GENESIS 3:9" at={W.where - 0.01} until={CUT[36]} x={600} y={318} t={t} />
    </SinStage>
  );
};

/* ============================================================================================================ SHOTS 36, 37 */
const A_UP: V3 = [A_HIDE[0], SINK + 0.05, A_HIDE[2]], E_UP: V3 = [E_HIDE[0], SINK + 0.2, E_HIDE[2]];
/** where the pointing hand is (the rig's units, the arm at the right of the picture): at Eve, and up at the rays */
// P_EVE is a tried place: at x 196 the same pointing hand was drawn as a closed fist (the wrist is bent too far from the forearm
// there). Do not move it nearer to his body without looking at a still.
const P_EVE: Pt = [210, -522], P_GOD: Pt = [150, -548], P_DOWN: Pt = [104, -300];
const POINT_UP: TH = {kind: 'point', point: -86, palm: [180, -85], size: 1.15};
/** the hide two-shots share their ground: the bush's shadow and the two long shadows toward the lens */
const HideGround: React.FC<{cam: Cam3; A: V3; E: V3; id: string}> = ({cam, A, E, id}) => { const sh = shadowOf(KEY_LOW, 1.0); return (<>
  <BushShadow cam={cam} x0={HIDE[0] - 1.75} x1={HIDE[0] + 1.75} z={BUSH_Z} dir={sh.dir} len={2.5} />
  <GroundShadow id={`${id}a`} cam={cam} at={[A[0], 0, A[2]]} dir={sh.dir} len={sh.len + 1.5} h={1.55} wide={1.15} from={0.3} />
  <GroundShadow id={`${id}e`} cam={cam} at={[E[0], 0, E[2]]} dir={sh.dir} len={sh.len + 1.7} h={1.5} wide={1.1} from={0.34} />
</>); };
/** THE FINGER. Adam's index finger goes out at Eve and is held; on "and God" it tips up to the rays behind them and is
    held. His eyes stay down. Eve looks at him, then lowers hers. No mouth moves. */
const Shot36: React.FC<{t: number}> = ({t}) => {
  const u = c01((t - CUT[36]) / (CUT[37] - CUT[36]));
  const cam = frameExact(0, [A_UP[0], EYE_A + A_UP[1], A_UP[2]], lerp(4.5, 4.4, ease(u)), 720, -12, 5, 34, 225) as Cam3;
  const look = eveningLook(0.3), {pa, pe, top, cutY} = hidePair(cam, A_UP, E_UP, 46), hk = ADAM_BODY.heightK;
  // the arm: up from behind the leaves and out at her by "blamed"; a small jab on "wife"; up to the rays on "and God"
  const out = sm(CUT[36] + 0.04, W.blamed + 0.2, t), up = sm(W.andGod - 0.16, W.god36 + 0.02, t), jab = Math.exp(-Math.max(0, t - W.wife) * 7) * Math.sin(Math.max(0, t - W.wife) * 16) * (t > W.wife ? 1 : 0);
  const H0 = bez2(P_DOWN, [200, -372], P_EVE, out), H: Pt = up > 0 ? bez2(P_EVE, [222, -560], P_GOD, up) : [H0[0] + 3 * jab, H0[1] + 1.5 * jab];
  const hp = rigToPx(pa, P_EVE, hk), toEve = (Math.atan2(eyesY(pe, EVE_BODY.heightK) + 0.1 * pe.scale * 400 - hp[1], pe.x - hp[0]) * 180) / Math.PI;
  // the finger comes out only when the hand has cleared the leaves. Seen from the palm side, the index is the TOP edge of the
  // hand and the three folded fingers are all under it (the back view put the thumb under the index: fingers on both sides)
  const th: TH = out < 0.7 ? {kind: 'relaxed', roll: 30} : up > 0.5 ? POINT_UP : {kind: 'point', point: toEve, palm: [90, 85], size: 1.15};
  const plan = oneHand('r', H, th, {at: HANG_L, th: RELAX_L});
  // Eve: her eyes go to him as the finger comes, then down
  const seen = sm(W.blamed - 0.05, W.blamed + 0.25, t), low = sm(W.wife + 0.1, W.wifeEnd + 0.35, t);
  const people: SinP3[] = [
    adamAt(A_UP, 'leaves', t, () => ({...rigProps(plan), acting: [[-1, 'sad', 0.5], [W.andGod, 'concern', 0.6]], turn: lerp(-0.2, -0.3, up), pitch: lerp(0.5, 0.58, up), tilt: lerp(-2, -4, up), lookX: -0.5, lookY: 0.8}), {}, cutBelow('d36ca', cutY)),
    eveAt(E_UP, 'leaves', t, () => ({...HANGING, acting: [[-1, 'afraid', 0.4], [W.blamed + 0.1, 'concern', 0.6], [W.wife + 0.15, 'sad', 0.6]], turn: lerp(lerp(-0.1, -0.34, seen), -0.08, low), pitch: lerp(0.06, 0.6, low), tilt: 2 + 3 * low,
      lookX: lerp(-0.8 * seen, 0, low), lookY: 0.9 * low}), {}, cutBelow('d36ce', cutY)),
  ];
  return (
    <SinStage t={t} cam={cam} look={look} seed="d36" people={people}
      set={<><Garden t={t} look={look} /><WarmPool at={RAY_STOP} r={[3.4, 3.4]} k={1} /><Shafts3D cam={cam} at={RAY_STOP} k={1} t={t} lean={15} w={3.0} h={16} /></>}
      ground={<HideGround cam={cam} A={A_UP} E={E_UP} id="d36" />}
      over={<Bush id="d36b" top={top} x0={-140} x1={1220} bottom={place(cam, [HIDE[0], 0, BUSH_Z + 0.12]).y} leaf={0.2 * pa.ppm} look={look} t={t} warm={0.3} seed={6} />} />
  );
};
const phones = phonesJson as unknown as PhoneTrack;
const ADAM_SAYS = makePhonemeMouth(phones, {from: W.the - 0.06, to: W.meEnd + 0.06});
/** "THE WOMAN WHOM YOU GAVE TO BE WITH ME." His own words: his mouth moves on them, nobody else's. The finger comes down;
    on "You gave" his face turns up to the rays, then sinks. Eve draws back toward the trunk, her eyes down. */
const Shot37: React.FC<{t: number}> = ({t}) => {
  const u = c01((t - CUT[37]) / (CUT[38] - CUT[37])), hk = ADAM_BODY.heightK;
  // a single on the one who speaks. After the two-shot (4.5 m) this is a real step in (3.4 m) from 18 degrees further round, not a
  // jump between two look-alike frames. From here the rays stand on HIS LEFT and Eve is out of the picture on his right, so the two
  // blames go two ways: a glance right on "woman", the face up and left to the light on "You gave". (Shot 35 has him on the left
  // with the light on the right: the mirror of this one.)
  const cam = frameExact(0, [A_UP[0], EYE_A + A_UP[1], A_UP[2]], lerp(3.4, 3.3, ease(u)), 730, -30, 5, 34, 560) as Cam3;
  const look = eveningLook(0.32), pa = place(cam, A_UP), ca = collarY(pa, hk), rp = place(cam, [RAY_STOP[0], 0, RAY_STOP[1]]);
  // the arm comes down from the rays while he says "The woman whom"; the finger folds as it sinks behind the leaves
  const down = sm(CUT[37] + 0.1, W.whom + 0.25, t), H = bez2(P_GOD, [214, -450], P_DOWN, down), plan = oneHand('r', H, down < 0.42 ? POINT_UP : {kind: 'relaxed', roll: 28}, {at: HANG_L, th: RELAX_L});
  // "You gave": the face goes up to the light; "to be with me": it sinks again
  const nodHer = sm(W.woman - 0.06, W.woman + 0.14, t) * (1 - sm(W.whom, W.whom + 0.25, t)), upK = sm(W.youGave - 0.12, W.gave + 0.1, t) * (1 - sm(W.toBe + 0.05, W.withMe + 0.3, t));
  // the leaves are lower where his forearm comes out over them
  const armX = pa.x + 0.42 * pa.ppm, top = (x: number) => ca - 6 + 9 * Math.sin(x * 0.016 + 1) + 6 * Math.sin(x * 0.041) + 52 * Math.exp(-(((x - armX) / (0.3 * pa.ppm)) ** 2));
  const people: SinP3[] = [
    adamAt(A_UP, 'leaves', t, () => ({...rigProps(plan), says: ADAM_SAYS, acting: [[-1, 'sad', 0.5], [W.youGave - 0.1, 'worried', 0.7], [W.withMe, 'sad', 0.6]], turn: -0.12 + 0.4 * nodHer - 0.3 * upK, pitch: lerp(0.5, -0.5, upK) - 0.12 * nodHer, tilt: -2 + 3 * nodHer - 3 * upK,
      lookX: 0.6 * nodHer - 0.6 * upK, lookY: lerp(0.8, -0.7, upK)}), {dim: 0.4 - 0.1 * upK}, cutBelow('d37ca', ca + 300)),
  ];
  return (
    <SinStage t={t} cam={cam} look={look} seed="d37" people={people} close
      set={<><Garden t={t} look={look} /><WarmPool at={RAY_STOP} r={[3.4, 3.4]} k={1} /><Shafts3D cam={cam} at={RAY_STOP} k={1} t={t} lean={15} w={3.0} h={16} /></>}
      ground={<Rays id="d37g" x={rp.x + 30} y={1300} ang={15} w={1.55 * rp.ppm} k={0.8} t={t} look={look} color="#FFD88E" />}
      over={<><Bush id="d37b" top={top} x0={-140} x1={1220} bottom={2000} leaf={0.2 * pa.ppm} look={look} t={t} warm={0.3} seed={7} />
        <Rays id="d37o" x={rp.x + 30} y={1500} ang={15} w={1.55 * rp.ppm} k={0.16} t={t} look={look} clip={[0, ca - 30, 1080, 1920]} /></>}>
      <Label text="GENESIS 3:12" at={W.the - 0.01} until={CUT[38]} x={540} y={318} t={t} />
    </SinStage>
  );
};

/* ============================================================================================================ SHOT 38 */
/** TUNICS OF SKIN (Genesis 3:21). The first full-length sight of them, out in front of the bush. The rays stand right behind
    them and lie on the cloth. He lifts his forearm and looks at the sleeve; she lays her hand on the hide over her heart. */
const Shot38: React.FC<{t: number}> = ({t}) => {
  const u = c01((t - CUT[38]) / (CUT[39] - CUT[38]));
  const cam = frameExact(0, [(A_OUT[0] + E_OUT[0]) / 2, EYE_A, (A_OUT[2] + E_OUT[2]) / 2], lerp(3.74, 3.66, ease(u)), 560, 0, 2, 34, 500) as Cam3;
  const look = eveningLook(0.5 + 0.08 * u), pa = place(cam, A_OUT), pe = place(cam, E_OUT), rp = place(cam, [RAY_NEAR[0], 0, RAY_NEAR[1]]);
  // the hands leave the sides late and settle on "clothed"; then each does its small thing with the cloth
  const liftA = sm(CUT[38] + 0.05, W.clothed + 0.12, t), liftE = sm(CUT[38] + 0.22, W.clothed + 0.3, t), feel = sm(W.them, W.anywayEnd, t);
  const HA = bez2(HANG_L, [-128, -262], [-40 + 5 * Math.sin(feel * Math.PI), -302 - 6 * feel], liftA), planA = oneHand('l', HA, liftA < 0.55 ? RELAX_L : {kind: 'rest', palm: [90, -74]}, {at: HANG_R, th: RELAX_R});
  const cE = handOnChest('r'), HE = bez2(HANG_R, [128, -280], [cE.hands.r[0], cE.hands.r[1] + 8 * feel], liftE), planE = oneHand('r', HE, liftE < 0.6 ? RELAX_R : {kind: 'rest', palm: [90, -74]}, {at: [-98, -212], th: {kind: 'relaxed', roll: 32}});
  const sh = shadowOf(KEY_LOW, 1.85), lit = 0.55 + 0.25 * u;
  const people: SinP3[] = [
    adamAt(A_OUT, 'tunic', t, () => ({...rigProps(planA), acting: [[-1, 'sad', 0.4], [W.clothed, 'concern', 0.3]], turn: -0.24 * liftA, pitch: lerp(0.3, 0.62, liftA), tilt: -3 * liftA, lookX: -0.4 * liftA, lookY: 0.9}), {dim: 0.3},
      (_p, el) => <InRays id="d38ra" x={rp.x} y={pa.y} ang={18} w={3.4 * rp.ppm} k={lit} t={t}>{el}</InRays>),
    eveAt(E_OUT, 'tunic', t, () => ({...rigProps(planE), hairRim: 0.5 + 0.3 * u, acting: [[-1, 'sad', 0.35], [W.them, 'wonder', 0.3]], turn: 0.14 * liftE, pitch: lerp(0.45, -0.3, sm(W.them, W.anyway + 0.3, t)), tilt: 3, lookX: 0.3, lookY: lerp(0.8, -0.6, sm(W.them, W.anyway + 0.3, t))}), {dim: 0.3},
      (_p, el) => <InRays id="d38re" x={rp.x} y={pe.y} ang={18} w={3.4 * rp.ppm} k={lit} t={t}>{el}</InRays>),
  ];
  return (
    <SinStage t={t} cam={cam} look={look} seed="d38" people={people}
      set={<><Garden t={t} look={look} /><WarmPool at={[RAY_NEAR[0], RAY_NEAR[1] + 0.4]} r={[3.0 + 0.4 * u, 2.6 + 0.4 * u]} k={1} /><Shafts3D cam={cam} at={RAY_NEAR} k={1} t={t} lean={16 + 2 * Math.sin(t * 0.9)} w={3.4} h={16} /></>}
      ground={<>
        <GroundShadow id="d38a" cam={cam} at={A_OUT} dir={sh.dir} len={sh.len} h={1.94} from={0.02} />
        <GroundShadow id="d38e" cam={cam} at={E_OUT} dir={sh.dir} len={sh.len * 0.93} h={1.8} from={0.02} />
      </>}>
      <Label text="GENESIS 3:21" at={W.clothed - 0.05} until={CUT[39]} x={540} y={292} t={t} />
    </SinStage>
  );
};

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
  const shA = shadowOf(key, 1.94, 3.6), shE = shadowOf(key, 1.8, 3.6);
  // the rays walk over them: from behind the two to in front of them, on the side the light is on
  const rayAt: Pt = bez2(RAY_NEAR, [A_OUT[0] + 2.2, A_OUT[2] - 0.2], [A_OUT[0] + 1.5, A_OUT[2] + 2.0], g), pool: Pt = bez2([RAY_NEAR[0], RAY_NEAR[1] + 0.4], [A_OUT[0] + 0.8, A_OUT[2]], [A_OUT[0] + 0.3, A_OUT[2] + 0.9], g), rq = place(cam, [rayAt[0], 0, rayAt[1]]);
  // the hands come down from the cloth in the first half second; then the two stand, and his head begins to come up
  const dn = sm(CUT[39] + 0.05, CUT[39] + 0.75, t), cE = handOnChest('r');
  const planA = oneHand('l', bez2([-40, -306], [-126, -270], HANG_L, dn), RELAX_L, {at: HANG_R, th: RELAX_R});
  const planE = oneHand('r', bez2(cE.hands.r, [126, -290], HANG_R, sm(CUT[39] + 0.3, CUT[39] + 1.1, t)), sm(CUT[39] + 0.3, CUT[39] + 1.1, t) < 0.3 ? {kind: 'rest', palm: [90, -74]} : RELAX_R, {at: [-98, -212], th: {kind: 'relaxed', roll: 32}});
  const people: SinP3[] = [
    adamAt(A_OUT, 'tunic', t, () => ({...rigProps(planA), acting: [[-1, 'sad', 0.4]], turn: 0.1 * g, pitch: lerp(0.6, 0.45, g), lookY: 0.8}), {dim: 0.36 - 0.3 * g},
      (_p, el) => <InRays id="d39ra" x={rq.x} y={pa.y + 20} ang={lerp(16, 26, g)} w={3.2 * rq.ppm} k={0.5 + 0.4 * g} t={t} blur={12}>{el}</InRays>),
    eveAt(E_OUT, 'tunic', t, () => ({...rigProps(planE), hairRim: 0.6 + 0.4 * g, acting: [[-1, 'wonder', 0.3]], turn: 0.14, pitch: lerp(-0.2, -0.36, g), lookX: 0.3, lookY: -0.5}), {dim: 0.36 - 0.3 * g},
      (_p, el) => <InRays id="d39re" x={rq.x} y={pa.y + 20} ang={lerp(16, 26, g)} w={3.2 * rq.ppm} k={0.5 + 0.4 * g} t={t} blur={12}>{el}</InRays>),
  ];
  return (
    <SinStage t={t} cam={cam} look={look} seed="d39" people={people}
      set={<><Garden t={t} look={look} /><WarmPool at={pool} r={[lerp(3.2, 6.5, g), lerp(2.8, 6.0, g)]} k={1} /><Shafts3D cam={cam} at={rayAt} k={1} t={t} lean={lerp(16, 26, g)} w={3.6} h={18} /></>}
      ground={<>
        <GroundShadow id="d39a" cam={cam} at={A_OUT} dir={shA.dir} len={shA.len} h={1.94} from={0.02} soft={2 * g} />
        <GroundShadow id="d39e" cam={cam} at={E_OUT} dir={shE.dir} len={shE.len} h={1.8} from={0.02} soft={2 * g} />
      </>}
      over={<Rays id="d39o" x={rq.x} y={rq.y} ang={lerp(16, 26, g)} w={3.2 * rq.ppm} k={0.3 * g} t={t} look={look} blur={14} />} />
  );
};

/* ============================================================================================================ SHOT 40 */
/** HIS FACE LIFTS. Adam close, where Eve's face sits in frame 0; the rays come from the upper right as they do there. His
    eyes come up on "looking", then the head, into the light. He is still rising at the cut. */
const Shot40: React.FC<{t: number}> = ({t}) => {
  const u = c01((t - CUT[40]) / (CUT[41] - CUT[40])), key = keyAt(1);
  const cam = frameExact(0, [A_OUT[0], EYE_A, A_OUT[2]], lerp(2.2, 2.12, u), 650, 0, 0, 34, 700) as Cam3;
  const look = toDawn(eveningLook(0.9 + 0.1 * u, key), key, 0.35 + 0.35 * ease(u)), pa = place(cam, A_OUT);
  const eyes = sm(CUT[40] + 0.02, CUT[40] + 0.3, t), head = sm(CUT[40] + 0.18, CUT[41] + 0.22, t), glow = 0.45 + 0.55 * head;
  const people: SinP3[] = [adamAt(A_OUT, 'tunic', t, () => ({...HANGING, acting: [[-1, 'sad', 0.4], [W.forUs - 0.1, 'wonder', 0.5]], turn: lerp(0.1, 0.4, head), pitch: lerp(0.45, -0.6, head), tilt: lerp(-1, 3, head),
    lookX: lerp(0, 0.7, eyes), lookY: lerp(0.9, -0.8, eyes), headOffset: [2 * head, -5 * head]}), {dim: 0.12 - 0.1 * head},
    (_p, el) => <InRays id="d40r" x={pa.x + 40} y={1500} ang={25} w={900} k={glow} t={t} blur={30}>{el}</InRays>)];
  return (
    <SinStage t={t} cam={cam} look={look} seed="d40" people={people} close
      set={<><Garden t={t} look={look} /><WarmPool at={[A_OUT[0] + 0.3, A_OUT[2] + 0.9]} r={[6.5, 6]} k={0.55} /><Shafts3D cam={cam} at={[A_OUT[0] - 0.45, A_OUT[2] - 0.6]} k={(0.75 + 0.25 * head) * 0.42} t={t} lean={25} w={2.4} h={12} /></>}
      ground={<>
        <defs><linearGradient id="d40w" x1="1" y1="0" x2="0.15" y2="1"><stop offset="0" stopColor="#FFA43A" stopOpacity={0.8} /><stop offset="1" stopColor="#F29A3C" stopOpacity={0.25} /></linearGradient></defs>
        <rect width={1080} height={1920} fill="url(#d40w)" opacity={0.5 + 0.3 * head} style={{mixBlendMode: 'soft-light'}} />
        <Rays id="d40g" x={pa.x + 60} y={1700} ang={25} w={1100} n={5} k={0.8 + 0.2 * head} t={t} color="#FFF2C4" />
      </>}
      over={<Rays id="d40o" x={pa.x + 60} y={1700} ang={25} w={1100} n={5} k={0.14 + 0.14 * head} t={t} color="#FFF2C4" />} />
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
void EYE_E; void AbsoluteFill; void keyOf;
