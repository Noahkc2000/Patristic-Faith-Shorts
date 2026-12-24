/* STYLIZED 3D ENVIRONMENTS — crisp-edged, matte / cel-shaded Three.js sets with the 2D rig characters standing inside them
   (owner, 2026-12-08: "stylized, crisp-edged 3D environments … NOT hyper-realistic Blender renders"; rules in CLAUDE.md
   "★★ STYLIZED TOON 3D ENVIRONMENTS").

   HOW IT WORKS (three stacked layers that share ONE camera, so everything lines up exactly):
     1. <ThreeCanvas> BACK  — the set (floor, walls, columns, hills…), lights, fog, soft shadows, and each character's
        contact + cast shadow ON the 3D floor (in perspective).
     2. SVG overlay         — the 2D characters (ActingPerson), placed by projecting their 3D feet point through the same
        camera; their size comes from projecting a 1.75 m person at that spot, so they shrink with distance and slide with
        parallax when the camera orbits or pushes in.
     3. <ThreeCanvas> FRONT — foreground pieces (a near column, a branch) drawn OVER the characters (transparent canvas),
        so a pillar can pass the lens in front of them.
   The camera is a pure function of time (keys + easing) → identical on every render; no useFrame, no randomness.

   USE:
     <Stylized3DEnvironment t={t} camera={camAt(t, KEYS)}
       set={<>…<InkBox/> <Column/> <Arch/>…</>}
       foreground={<Column pos={[-1.4, 0, 3]} />}
       characters={[{id: 'christ', pos: [0.4, 0, -1], render: (p) => <ActingPerson {...p} look={CHRIST} holy … />}]} />
   `render` receives {x, y, scale} in the 1080×1920 frame — pass them straight to <ActingPerson>/<Person>.

   RENDERING: WebGL needs a GL backend in headless Chrome — `npx remotion render <Comp> out.mp4 --gl=angle` on a machine with a
   GPU (owner PC); in the cloud container (no GPU) use `--gl=swangle` (software, slower). */
import React, {useMemo} from 'react';
import {probeOn} from './qa/RigProbe';
import {CamProbe} from './qa/CamProbe';
import * as THREE from 'three';
import {ThreeCanvas} from '@remotion/three';
import {Edges, PerspectiveCamera} from '@react-three/drei';
import {CharacterStyleContext} from '../characters/Person';
import {muted, vivid as vividColor} from './ViewerFocus';
import {PaintedMat} from './PaintedLight';
import type {BrushKind} from './paintedTextures';
import {sameLight, shadowInMap, lieHead, shapedMapSize, type ShadowPose, type ShapedPose} from './light/ShapedShadow';
import {ShapeCaster} from './light/ShapeCaster';
import {depthAir, hazeMatrix, personAir, type DepthAir} from './light/DepthAir';
import {WorldSwitchContext} from './light/WorldSwitches';

export type V3 = [number, number, number];
export const W3 = 1080, H3 = 1920;

/* ---------------- palette + materials ---------------- */
export const INK3 = '#181512';
/** Edge-line width in screen pixels at 1080×1920 (crisp ink outlines; thinner on distant/small pieces if needed). */
export const EDGE_W = 5;

/** 3-band cel gradient (shadow / mid / lit). NearestFilter keeps the bands crisp instead of blurred. */
const toonGradient = (() => {
  let tex: THREE.DataTexture | null = null;
  return () => {
    if (tex) return tex;
    const data = new Uint8Array([90, 90, 90, 255, 175, 175, 175, 255, 255, 255, 255, 255]);
    tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
    tex.minFilter = THREE.NearestFilter;
    tex.magFilter = THREE.NearestFilter;
    tex.generateMipmaps = false;
    tex.needsUpdate = true;
    return tex;
  };
})();

/** The surface looks: 'toon' = MeshToonMaterial with crisp bands; 'matte' = smooth MeshStandardMaterial (roughness 0.85,
    metalness 0.05); 'painted' (opt-in, 2026-12-09) = the Painted Light material (src/engine/PaintedLight.tsx: coloured 3-band
    ramp, warm terminator, AO, rim, painted brush texture `tex`, gradient fog — needs a <PaintedWorld> around the set).
    Never textures that read as noisy or photographic.
    Visual hierarchy (viral-polish): set colours are MUTED to ≤ 40 % saturation automatically; pass `vivid` only on a
    focal prop (≥ 80 %). */
export type SurfaceKind = 'toon' | 'matte' | 'painted';
export const SurfaceMat: React.FC<{color: string; kind?: SurfaceKind; side?: THREE.Side; vivid?: boolean; tex?: BrushKind}> = ({color, kind = 'matte', side, vivid, tex}) => {
  const c = vivid ? vividColor(color) : muted(color);
  if (kind === 'painted') return <PaintedMat color={c} premuted side={side} tex={tex} />;
  return kind === 'toon'
    ? <meshToonMaterial color={c} gradientMap={toonGradient()} side={side} />
    : <meshStandardMaterial color={c} roughness={0.85} metalness={0.05} side={side} />;
};

/** Edges on every piece: `threshold` 15° so only real corners and silhouettes get a line (no wireframe on curved faces). */
export const Ink: React.FC<{w?: number; threshold?: number}> = ({w = EDGE_W, threshold = 15}) => (
  <Edges threshold={threshold} color={INK3} lineWidth={w} />
);

type MeshBase = {pos?: V3; rot?: V3; color: string; kind?: SurfaceKind; tex?: BrushKind; edge?: number; shadow?: boolean};

/** Silhouette ink for CURVED shapes: Edges only draws hard corners, so a smooth shaft would have no outline down its sides.
    Inverted hull = a slightly larger copy drawn inside-out in ink (world units, so it thins with distance like real ink). */
export const HULL_W = 0.024;
const hullMat = (() => { let m: THREE.MeshBasicMaterial | null = null; return () => m ?? (m = new THREE.MeshBasicMaterial({color: INK3, side: THREE.BackSide})); })();

/** A box with ink edges (walls, steps, blocks, beams, tables). */
export const InkBox: React.FC<MeshBase & {size: V3}> = ({pos = [0, 0, 0], rot = [0, 0, 0], size, color, kind, tex, edge, shadow = true}) => (
  <mesh position={pos} rotation={rot} castShadow={shadow} receiveShadow>
    <boxGeometry args={size} />
    <SurfaceMat color={color} kind={kind} tex={tex} />
    <Ink w={edge} />
  </mesh>
);

/** A cylinder with ink edges (column shafts, drums, wells). `seg` low (10–16) keeps a stylized faceted silhouette. */
export const InkCylinder: React.FC<MeshBase & {r: number; h: number; rTop?: number; seg?: number}> = ({pos = [0, 0, 0], rot = [0, 0, 0], r, rTop, h, seg = 14, color, kind, tex, edge, shadow = true}) => (
  <mesh position={pos} rotation={rot} castShadow={shadow} receiveShadow>
    <cylinderGeometry args={[rTop ?? r, r, h, seg]} />
    <SurfaceMat color={color} kind={kind} tex={tex} />
    {/* faceted cylinders: a higher threshold keeps outlines on the silhouette rings, not on every facet */}
    <Ink w={edge} threshold={40} />
    <mesh material={hullMat()}><cylinderGeometry args={[(rTop ?? r) + HULL_W, r + HULL_W, h + HULL_W * 2, seg]} /></mesh>
  </mesh>
);

/** A classical column: square plinth, base torus, slightly tapering shaft, capital (echinus + abacus). Height in metres. */
export const Column: React.FC<{pos: V3; h?: number; r?: number; color?: string; kind?: SurfaceKind; tex?: BrushKind}> = ({pos, h = 4, r = 0.28, color = '#D9C9A6', kind = 'matte', tex}) => {
  const shaft = h - 0.62;
  return (
    <group position={pos}>
      <InkBox pos={[0, 0.09, 0]} size={[r * 2.9, 0.18, r * 2.9]} color={color} kind={kind} tex={tex} />
      <InkCylinder pos={[0, 0.24, 0]} r={r * 1.3} rTop={r * 1.12} h={0.12} color={color} kind={kind} tex={tex} />
      <InkCylinder pos={[0, 0.3 + shaft / 2, 0]} r={r} rTop={r * 0.88} h={shaft} color={color} kind={kind} tex={tex} />
      <InkCylinder pos={[0, 0.3 + shaft + 0.08, 0]} r={r * 0.92} rTop={r * 1.3} h={0.16} color={color} kind={kind} tex={tex} />
      <InkBox pos={[0, h - 0.07, 0]} size={[r * 3.0, 0.14, r * 3.0]} color={color} kind={kind} tex={tex} />
    </group>
  );
};

/** A round arch (half-ring voussoir band) spanning `span` metres, springing at height `y`, `depth` thick (along z). */
export const Arch: React.FC<{pos: V3; span: number; depth?: number; band?: number; rotY?: number; color?: string; kind?: SurfaceKind; tex?: BrushKind}> = ({pos, span, depth = 0.6, band = 0.4, rotY = 0, color = '#CDBB94', kind = 'matte', tex}) => {
  const geo = useMemo(() => {
    const R = span / 2 + band, r = span / 2;
    const s = new THREE.Shape();
    s.moveTo(R, 0);
    s.absarc(0, 0, R, 0, Math.PI, false);
    s.lineTo(-r, 0);
    s.absarc(0, 0, r, Math.PI, 0, true);
    s.lineTo(R, 0);
    const g = new THREE.ExtrudeGeometry(s, {depth, bevelEnabled: false, curveSegments: 16});
    g.translate(0, 0, -depth / 2);
    return g;
  }, [span, depth, band]);
  return (
    <mesh position={pos} rotation={[0, rotY, 0]} geometry={geo} castShadow receiveShadow>
      <SurfaceMat color={color} kind={kind} tex={tex} />
      <Ink threshold={30} />
    </mesh>
  );
};

/** A flight of steps rising toward −z (n steps of `rise` × `run`), `width` wide. */
export const Steps: React.FC<{pos: V3; n?: number; width?: number; rise?: number; run?: number; color?: string; kind?: SurfaceKind; tex?: BrushKind}> = ({pos, n = 4, width = 6, rise = 0.17, run = 0.34, color = '#CDBE9E', kind, tex}) => (
  <group position={pos}>
    {Array.from({length: n}).map((_, i) => (
      <InkBox key={i} pos={[0, rise * (i + 0.5), -run * (i + 0.5) - (run * (n - i - 1)) / 2]} size={[width, rise, run * (n - i)]} color={color} kind={kind} tex={tex} />
    ))}
  </group>
);

/** Stylized low-poly hills: a displaced plane with flat-ish facets, gently shaded (no noise texture). Seeded, deterministic. */
export const Hills: React.FC<{pos: V3; w?: number; d?: number; amp?: number; color?: string; seed?: number; kind?: SurfaceKind; tex?: BrushKind}> = ({pos, w = 60, d = 20, amp = 3.5, color = '#8C8A62', seed = 1, kind = 'toon', tex}) => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(w, d, 24, 8);
    g.rotateX(-Math.PI / 2);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i);
      const back = (d / 2 - z) / d; // 0 at the front edge, 1 at the back
      const h = (Math.sin(x * 0.21 + seed) * 0.6 + Math.sin(x * 0.53 + seed * 2.3) * 0.3 + Math.sin(x * 0.11 + seed * 0.7) * 0.5) * amp;
      p.setY(i, Math.max(0, h + amp * 0.7) * back);
    }
    g.computeVertexNormals();
    return g;
  }, [w, d, amp, seed]);
  return (
    <mesh position={pos} geometry={geo} receiveShadow>
      <SurfaceMat color={color} kind={kind} tex={tex} />
      <Ink threshold={28} w={2} />
    </mesh>
  );
};

/* ---------------- light + atmosphere (rule 3) ---------------- */
/** ONE warm directional key light with soft shadows + a subtle hemisphere fill + distance fog. `keyDir` = where the light
    comes FROM (a direction, normalised internally); keep it low enough that shadows cover ~20–25% of the frame. */
export const LightRig3D: React.FC<{keyDir?: V3; keyColor?: string; keyI?: number; sky?: string; ground?: string; fillI?: number;
  fog?: [string, number, number]; bg?: string | null; shadows?: boolean; extent?: number; /** opt-in, very large sets only: how far away the key light sits (default 25 m) and how deep its shadows reach (default 60 m) */ dist?: number; shadowFar?: number; /** opt-in: dots along one side of the shadow map (default 2048; shaped shadows ask for 4096 on a set wider than 15 m each way) */ mapSize?: number; /** opt-in (set by lampRoom3): a flame handed in through the stage's `lights` throws the shadows instead of this key light; the stage reads it, this rig does nothing with it */ flameShadows?: boolean}> = ({
  keyDir = [-0.55, 0.6, 0.45], keyColor = '#FFD9A0', keyI = 2.8, sky = '#C8D4E6', ground = '#6A5A46', fillI = 1.6,
  fog = ['#1a1715', 12, 35], bg = '#1a1715', shadows = true, extent = 14, dist = 25, shadowFar = 60, mapSize = 2048}) => {
  const d = new THREE.Vector3(...keyDir).normalize().multiplyScalar(dist);
  return (
    <>
      {bg && <color attach="background" args={[bg]} />}
      <fog attach="fog" args={fog} />
      <hemisphereLight args={[sky, ground, fillI]} />
      <directionalLight position={[d.x, d.y, d.z]} color={keyColor} intensity={keyI} castShadow={shadows}
        shadow-mapSize-width={mapSize} shadow-mapSize-height={mapSize} shadow-bias={-0.0004} shadow-normalBias={0.02} shadow-radius={4}
        shadow-camera-left={-extent} shadow-camera-right={extent} shadow-camera-top={extent} shadow-camera-bottom={-extent}
        shadow-camera-near={1} shadow-camera-far={shadowFar} />
    </>
  );
};

/* ---------------- camera (pure function of time) ---------------- */
export type Cam3 = {pos: V3; target: V3; fov: number; /** opt-in: how far this camera sees, metres (default 200; only very large sets need more) */ far?: number};
export type Cam3Key = Cam3 & {t: number};
const easeInOutCubic = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerpV = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
/** Camera at time t from keys (eased cubic between keys, never linear). */
export const camAt = (t: number, keys: Cam3Key[]): Cam3 => {
  if (t <= keys[0].t) return keys[0];
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i].t) {
      const a = keys[i - 1], b = keys[i];
      const k = easeInOutCubic((t - a.t) / (b.t - a.t));
      return {pos: lerpV(a.pos, b.pos, k), target: lerpV(a.target, b.target, k), fov: lerp(a.fov, b.fov, k)};
    }
  }
  return keys[keys.length - 1];
};
/** Orbit helper: a point on a circle of `radius` around `target` at `angleDeg` (0 = straight down +z), `height` above it. */
export const orbit = (target: V3, radius: number, angleDeg: number, height: number): V3 => {
  const a = (angleDeg * Math.PI) / 180;
  return [target[0] + Math.sin(a) * radius, target[1] + height, target[2] + Math.cos(a) * radius];
};
/* ---- shot-design helpers (2026-12-10, .claude/skills/shot-design) — NEW exports only; camAt/orbit unchanged ---- */
const cr = (p0: number, p1: number, p2: number, p3: number, u: number) =>
  0.5 * (2 * p1 + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u * u * u);
const crV = (a: V3, b: V3, c: V3, d: V3, u: number): V3 => [cr(a[0], b[0], c[0], d[0], u), cr(a[1], b[1], c[1], d[1], u), cr(a[2], b[2], c[2], d[2], u)];
/** ONE continuous camera move through 3+ keys (Catmull-Rom through every key, ONE ease over the whole move), so the camera
    never stops at a middle key the way camAt does. `ease` 'inOut' (default) | 'out' (fast start: whips/arrivals) | 'none'. */
export const camPath = (t: number, keys: Cam3Key[], ease: 'inOut' | 'out' | 'none' = 'inOut'): Cam3 => {
  if (keys.length < 3) return camAt(t, keys);
  const t0 = keys[0].t, t1 = keys[keys.length - 1].t;
  if (t <= t0) return keys[0];
  if (t >= t1) return keys[keys.length - 1];
  const x = (t - t0) / (t1 - t0);
  const e = ease === 'none' ? x : ease === 'out' ? 1 - Math.pow(1 - x, 3) : easeInOutCubic(x);
  const tt = t0 + e * (t1 - t0);
  let i = 1;
  while (i < keys.length - 1 && tt > keys[i].t) i++;
  const a = keys[Math.max(0, i - 2)], b = keys[i - 1], c = keys[i], d = keys[Math.min(keys.length - 1, i + 1)];
  const u = (tt - b.t) / (c.t - b.t);
  return {pos: crV(a.pos, b.pos, c.pos, d.pos, u), target: crV(a.target, b.target, c.target, d.target, u), fov: lerp(b.fov, c.fov, u)};
};
/** Frame a subject point `h` (usually a face): `H` = metres of picture height, the point lands at screen y `faceY` px,
    the camera sits `yaw`° around it (from +z toward +x) and `elev`° up (negative = LOW angle, looking up). Same maths as
    the moment video's `fr()`. Shot sizes for a 1.75 m person: ECU H≈0.35 · CU 0.6–0.8 · MCU 1.0–1.2 · MS 1.4–1.8 ·
    FS 2.4–3.0 · WS 5–9 · EWS 15+. Close-ups: faceY 560–730 (eyes at y 30–38 %, mouth above the caption band). */
export const frameOn = (t: number, h: V3, H: number, faceY: number, yaw: number, elev: number, fov = 34): Cam3Key => {
  const d = H / (2 * Math.tan((fov * Math.PI) / 360));
  const y = (yaw * Math.PI) / 180, e = (elev * Math.PI) / 180;
  const tg: V3 = [h[0], h[1] + ((faceY - 960) / 1920) * H, h[2]];
  return {t, pos: [tg[0] + d * Math.sin(y) * Math.cos(e), tg[1] + d * Math.sin(e), tg[2] + d * Math.cos(y) * Math.cos(e)], target: tg, fov};
};
/** Over-the-shoulder: the camera sits just behind and beside the LISTENER's head `from`, looking at the SPEAKER's face `to`.
    `side` +1 = over the listener's right shoulder (camera's right), −1 = left. `side` is relative to the LISTENER, so for the
    reverse shot of a pair FLIP `side` to stay on the same side of the line (180° rule) — or use `otsShot(…, lineSide)` from
    src/engine/camera (line-relative; 2026-12-18 fix: keeping the same `side` both ways crosses the line). Draw the listener's back/shoulder as a near foreground plane (blurred, 20–30 % of the frame edge). */
export const overShoulder = (t: number, from: V3, to: V3, side: 1 | -1 = 1, back = 0.75, up = 0.12, fov = 30): Cam3Key => {
  const dx = to[0] - from[0], dz = to[2] - from[2];
  const L = Math.hypot(dx, dz) || 1;
  const fx = dx / L, fz = dz / L;                 // listener → speaker, on the ground plane
  const rx = -fz, rz = fx;                        // listener's right-hand side (facing −z, right = +x)
  const pos: V3 = [from[0] - fx * back + rx * 0.32 * side, from[1] + up, from[2] - fz * back + rz * 0.32 * side];
  return {t, pos, target: to, fov};
};
const camQuat = (c: Cam3) => {
  const m = new THREE.Matrix4().lookAt(new THREE.Vector3(...c.pos), new THREE.Vector3(...c.target), new THREE.Vector3(0, 1, 0));
  return new THREE.Quaternion().setFromRotationMatrix(m);
};
const NEAR = 0.1, FAR = 200;
/** Builds a plain three.js camera identical to the rendered one (used to place the 2D characters). */
export const makeCamera = (c: Cam3) => {
  const cam = new THREE.PerspectiveCamera(c.fov, W3 / H3, NEAR, c.far ?? FAR);
  cam.position.set(...c.pos);
  cam.quaternion.copy(camQuat(c));
  cam.updateMatrixWorld(true);
  cam.updateProjectionMatrix();
  return cam;
};
/** World point → frame pixels (+ view depth in metres; depth ≤ 0 means behind the camera). */
export const project = (cam: THREE.PerspectiveCamera, p: V3) => {
  const v = new THREE.Vector3(...p);
  const depth = -v.clone().applyMatrix4(cam.matrixWorldInverse).z;
  v.project(cam);
  return {x: (v.x * 0.5 + 0.5) * W3, y: (-v.y * 0.5 + 0.5) * H3, depth};
};
const SceneCamera: React.FC<{cam: Cam3}> = ({cam}) => (
  <PerspectiveCamera makeDefault position={cam.pos} quaternion={camQuat(cam)} fov={cam.fov} near={NEAR} far={cam.far ?? FAR} />
);

/* ---------------- 2D characters on Z-depth planes (rule 4) ---------------- */
/** Rig units from the feet to the top of the head for the storybook Person (headScale 1.12) — used to size characters. */
export const RIG_HEIGHT = 700;
export type Char3 = {
  id: string;
  /** feet position on the floor (metres) */
  pos: V3;
  /** real height in metres (adult ≈ 1.75, child ≈ 1.2) */
  height?: number;
  /** draws the character: pass {x, y, scale} straight to <ActingPerson>/<Person> */
  render: (p: {x: number; y: number; scale: number}) => React.ReactNode;
  /** opt-in: no floor shadow (someone held off the ground, e.g. on a cross) */
  noShadow?: boolean;
  /** opt-in (T21): this character's own direction TO the light, for a lamp or fire near it (shadows run away from a
      flame, each in its own direction). Default = the scene's key light. Get it from `charKey3(plan, pos)`. */
  keyDir?: V3;
  /** opt-in, read ONLY when the shot has `shapeShadows` (light/ShapedShadow.ts): the shape this person throws. Default
      'stand'. 'kneel', 'sit', 'lie' (the head is taken to lie to the viewer's left of the feet, as the rig's `lieDown` draws it;
      give `shadowHead` when it does not). 'ellipse' keeps the old soft oval (an animal, a cart). */
  shadowPose?: ShadowPose;
  /** with shadowPose 'lie': the floor spot [x, z] where the head rests (`pos` is the feet) */
  shadowHead?: [number, number];
  /** with `shapeShadows`: how tall this one is DRAWN, in metres, when it is not a plain figure (a child drawn smaller) */
  shadowHeight?: number;
  /** opt-in, read ONLY when the shot has `air` (light/DepthAir.ts): this far person keeps full colour (someone the story is about, seen far off) */
  noAir?: boolean;
};

/** A soft radial alpha texture for floor shadows (generated in code, deterministic). */
const shadowTex = (() => {
  let tex: THREE.DataTexture | null = null;
  return () => {
    if (tex) return tex;
    const n = 64, data = new Uint8Array(n * n * 4);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const dx = (i + 0.5) / n * 2 - 1, dy = (j + 0.5) / n * 2 - 1;
      const r = Math.sqrt(dx * dx + dy * dy);
      const a = r >= 1 ? 0 : Math.pow(1 - r, 1.6);
      const k = (j * n + i) * 4;
      data[k] = data[k + 1] = data[k + 2] = 0;
      data[k + 3] = Math.round(a * 255);
    }
    tex = new THREE.DataTexture(data, n, n, THREE.RGBAFormat);
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    return tex;
  };
})();
/** Grounded floor shadows under a 2D character, drawn ON the 3D floor in perspective: a dark contact shadow under the feet +
    a lighter cast shadow stretched away from the key light. */
export const CharacterShadow: React.FC<{pos: V3; keyDir?: V3; height?: number; floorY?: number; /** opt-in: only the small dark patch under the feet (the shaped shadow does the rest) */ contactOnly?: boolean}> = ({pos, keyDir = [-0.55, 0.6, 0.45], height = 1.75, floorY = 0, contactOnly = false}) => {
  const away = new THREE.Vector2(-keyDir[0], -keyDir[2]).normalize();
  const elev = Math.atan2(keyDir[1], Math.hypot(keyDir[0], keyDir[2]));
  const len = Math.min(height / Math.tan(Math.max(elev, 0.35)), height * 2.2);
  const ang = Math.atan2(away.y, away.x);
  return (
    <group position={[pos[0], floorY + 0.004, pos[2]]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} renderOrder={2}>
        <planeGeometry args={[0.9, 0.42]} />
        <meshBasicMaterial map={shadowTex()} transparent opacity={0.8} depthWrite={false} />
      </mesh>
      {!contactOnly && <mesh position={[away.x * len * 0.5, 0.002, away.y * len * 0.5]} rotation={[-Math.PI / 2, 0, -ang]} renderOrder={1}>
        <planeGeometry args={[len, 0.5]} />
        <meshBasicMaterial map={shadowTex()} transparent opacity={0.4} depthWrite={false} />
      </mesh>}
    </group>
  );
};

/* ---------------- the environment ---------------- */
export type Stylized3DProps = {
  t: number;
  camera: Cam3;
  /** the 3D set behind/around the characters (use InkBox / InkCylinder / Column / Arch / Steps / Hills or your own meshes with <Ink/>) */
  set: React.ReactNode;
  /** 3D pieces drawn IN FRONT of the characters (near columns, branches passing the lens) */
  foreground?: React.ReactNode;
  characters?: Char3[];
  /** light + atmosphere (passed to LightRig3D) */
  light?: React.ComponentProps<typeof LightRig3D>;
  /** optional (default off): a see-through back canvas, so an SVG/HTML sky drawn BEHIND the component shows through */
  transparent?: boolean;
  /** Ultra T23 (opt-in, default 0): blur the 3D SET by this many px (the lens is focused on a near person; see camera/CameraStd lensDof). People are not touched. */
  setBlur?: number;
  /** Top-tier worlds (opt-in, default off; a <WorldSwitches> round the video can also turn it on): every person lit by the
      key light throws a shadow in the shape of a person, by the set's own shadow map (light/ShapedShadow.ts). */
  shapeShadows?: boolean;
  /** Top-tier worlds (opt-in, default off): the air worked out for this shot (light/DepthAir.ts `depthAir`): it sets the
      fog, and people BEHIND the main person take the same share of haze as their wall. */
  air?: DepthAir;
  /** Top-tier worlds (opt-in, default none): extra lights for the set, drawn beside the key light in the back canvas and in
      the foreground canvas (the flames of light/LampRoom3.tsx). They light plain walls (matte or toon); on a painted wall a
      flame draws rings. With `shapeShadows` in such a lamp room, the first flame throws every person's shape on the walls. */
  lights?: React.ReactNode;
};
export const Stylized3DEnvironment: React.FC<Stylized3DProps> = ({camera, set, foreground, characters = [], light: light0 = {}, transparent = false, setBlur = 0, shapeShadows, air: air0, lights}) => {
  const sw = React.useContext(WorldSwitchContext), airId = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const shapeOn = (shapeShadows ?? sw.shapeShadows ?? false) && light0.shadows !== false;
  // a lamp room (light/LampRoom3.tsx: the key light throws no shadows, the flames in `lights` do): the same switch gives people a shape for the flame to throw
  const lampShapes = (shapeShadows ?? sw.shapeShadows ?? false) && light0.shadows === false && light0.flameShadows === true && lights != null;
  const air = air0 ?? (sw.air ? depthAir({cam: camera, subject: sw.air.subject, deepest: sw.air.deepest, strength: sw.air.strength, amt: sw.air.amt, haze: sw.air.haze ?? light0.fog?.[0] ?? '#1a1715', own: {near: light0.fog?.[1] ?? 12, far: light0.fog?.[2] ?? 35}, keep: !sw.air.moveFog}) : undefined);
  // both switches off = the very same `light` object as before
  const light = shapeOn || air ? {...(shapeOn ? {mapSize: shapedMapSize(light0.extent)} : {}), ...light0, ...(air ? {fog: air.fog} : {})} : light0;
  const cam = makeCamera(camera);
  const keyDir = light.keyDir ?? [-0.55, 0.6, 0.45];
  // farthest first, so nearer characters overlap farther ones
  const outerStyle = React.useContext(CharacterStyleContext); // pass an opt-in eyeTurn from the video through (defaults unchanged)
  const placed = characters
    .map((c) => {
      const h = c.height ?? 1.75;
      const feet = project(cam, c.pos);
      const head = project(cam, [c.pos[0], c.pos[1] + h, c.pos[2]]);
      return {c, feet, scale: Math.max(0, feet.y - head.y) / RIG_HEIGHT * (h / 1.75)};
    })
    .filter((p) => p.feet.depth > NEAR)
    .sort((a, b) => b.feet.depth - a.feet.depth);
  const canvasStyle: React.CSSProperties = {position: 'absolute', inset: 0};
  // a shaped shadow for everyone the key light lights; a person with their own flame keeps the oval that runs away from it
  const shaped = (c: Char3) => lampShapes ? !c.noShadow && c.shadowPose !== 'ellipse'
    : shapeOn && !c.noShadow && c.shadowPose !== 'ellipse' && sameLight(c.keyDir, keyDir) && shadowInMap(c.pos, keyDir, light, c.height);
  return (
    <div style={{position: 'absolute', inset: 0, width: W3, height: H3}}>
      {probeOn() && <CamProbe camera={camera} chars={characters} />}
      <ThreeCanvas width={W3} height={H3} shadows style={setBlur >= 0.5 ? {...canvasStyle, filter: `blur(${setBlur.toFixed(2)}px)`} : canvasStyle} gl={transparent ? {antialias: true, alpha: true} : {antialias: true}}>
        <SceneCamera cam={camera} />
        <LightRig3D {...light} {...(transparent ? {bg: null} : {})} />
        {lights}
        {set}
        {characters.filter((c) => !c.noShadow && !(c.shadowPose === 'lie' && shaped(c))).map((c) => <CharacterShadow key={c.id} pos={c.pos} keyDir={c.keyDir ?? keyDir} height={c.height} floorY={c.pos[1]} contactOnly={shaped(c)} />)}
        {(shapeOn || lampShapes) && characters.filter(shaped).map((c) => <ShapeCaster key={`cast_${c.id}`} pos={c.pos} camPos={camera.pos} height={c.height} drawn={c.shadowHeight} pose={c.shadowPose as ShapedPose | undefined} head={c.shadowHead ?? (c.shadowPose === 'lie' ? lieHead(camera, c.pos, {height: c.height, drawn: c.shadowHeight}) : undefined)} />)}
      </ThreeCanvas>
      <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1], eyeTurn: outerStyle.eyeTurn, hands: outerStyle.hands}}>
        <svg viewBox={`0 0 ${W3} ${H3}`} width={W3} height={H3} style={canvasStyle}>
          {placed.map(({c, feet, scale}, i) => {
            const m = air && !c.noAir ? personAir(air, feet.depth) : 0;
            if (m < 0.004) return <g key={c.id}>{c.render({x: feet.x, y: feet.y, scale})}</g>;
            // deeper air: someone behind the main person takes their wall's share of the haze (the filter keeps their own see-through parts)
            return (
              <g key={c.id} filter={`url(#air${airId}_${i})`}>
                <filter id={`air${airId}_${i}`} filterUnits="userSpaceOnUse" x={0} y={0} width={W3} height={H3} colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values={hazeMatrix(air!.haze, m)} /></filter>
                {c.render({x: feet.x, y: feet.y, scale})}
              </g>
            );
          })}
        </svg>
      </CharacterStyleContext.Provider>
      {foreground && (
        <ThreeCanvas width={W3} height={H3} style={canvasStyle} gl={{antialias: true, alpha: true}}>
          <SceneCamera cam={camera} />
          <LightRig3D {...light} bg={null} shadows={false} />
          {lights}
          {foreground}
        </ThreeCanvas>
      )}
    </div>
  );
};
