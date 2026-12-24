/* WORLD 3D — the living-world kit inside the channel's signature 3D look (round 2, 2026-12-18).

   The 2D kit (Walkers2D, StandingGroup2D, Extra2D, FarPerson, Donkey, Dog, Peckers2D, SkyBirds, SmokePlume, GalileeBoat …) places
   everything through a Ground2D camera. Here the SAME pieces run through the 3D camera of a Stylized3DEnvironment:

   1. `ground3D(cam)` — a Ground2D whose `proj` is the real three.js camera (living coords X across, Z away, Y up → three
      [X, Y, −Z]; the camera at three z = 0 looks toward −z). Every kit function that takes `g` now works in 3D unchanged.
   2. `walkers3D` / `group3D` / `place3D` — turn walkers, standing groups and any 2D piece (animal, boat, smoke, birds) into
      `Char3` entries: projected through the camera, a floor shadow ON the 3D floor (contact + cast, from the key light),
      depth-sorted with the hero characters, sized by distance, hazed like the set's fog. Use them in a plain
      <Stylized3DEnvironment characters=…> scene.
   3. <World3DStage> — when people walk BEHIND mid-ground set pieces (stalls, a well, a low wall, a cart), one character layer
      is not enough. The stage re-draws the mid pieces in extra see-through canvases stacked between the character layers
      (pieces nearer than each boundary cover the people behind them), with the rest of the set as invisible shadow casters so
      the shading matches the back canvas exactly. Same camera, same light, same fog.
   4. Judean set pieces in 3D (src/lore/02): <House3D> (plastered fieldstone, dressed quoins, socle, beam ends, flat mud roof with
      a parapet, outside stair, upper room, small high windows with lintels and sills, a doorway with jambs, lintel, threshold
      and a half-open plank door), <Stall3D> (trestle table, baskets of figs/olives/grain, bread, cloth bolts, jars),
      <Awning3D> (cloth on poles whose free edge moves with travelling gusts), <Terrace3D> (retaining wall for a hillside row).

   All opt-in, deterministic (seed + time; no Math.random), nothing existing changes. */
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import * as THREE from 'three';
import {ThreeCanvas} from '@remotion/three';
import {PerspectiveCamera} from '@react-three/drei';
import {useFrame} from '@react-three/fiber';
import {CharacterStyleContext} from '../../characters/Person';
import {type Cam3, type Char3, type V3, InkBox, InkCylinder, LightRig3D, CharacterShadow, SurfaceMat, makeCamera, project, RIG_HEIGHT, W3, H3} from '../Stylized3DEnvironment';
import {sameLight, shadowInMap, lieHead, shapedMapSize, type ShapedPose} from '../light/ShapedShadow';
import {ShapeCaster} from '../light/ShapeCaster';
import {depthAir, hazeMatrix, personAir, type DepthAir} from '../light/DepthAir';
import {WorldSwitchContext} from '../light/WorldSwitches';
import {ContactAO, PaintedMat} from '../PaintedLight';
import {GLTFProp} from '../GLTFProp';
import {type Ground2D, hazeAt, h01, toScreen} from './Ground2D';
import {type Walker, walkerAt, type StandingGroup, speakingNow, talkerAt} from './LifePlan';
import {Extra2D} from './BackgroundLife';
import {mannerismPlan, type MannerismPlan} from '../motion/Mannerisms';
import {makeWind, type Wind} from '../secondary/WindField';

/* =============================================== 1. the 3D ground camera =============================================== */
/** living-world point → three.js world point */
export const to3 = (X: number, Z: number, Y = 0): V3 => [X, Y, -Z];

/** A Ground2D driven by the real 3D camera (pixels per metre measured vertically at the spot, like the rig's height). */
export function ground3D(cam: Cam3): Ground2D {
  const c = makeCamera(cam);
  return {
    horizon: 0, f: 0, camH: cam.pos[1], cx: W3 / 2, camX: cam.pos[0],
    proj: (X, Z, Y) => {
      const a = project(c, to3(X, Z, Y)), b = project(c, to3(X, Z, Y + 1));
      return {x: a.x, y: a.y, ppm: Math.max(0.01, a.y - b.y), z: a.depth};
    },
  };
}

/** Haze for a person/animal at view depth `z`, matched to a painted preset's fog (near/far in metres). */
export type Haze3 = {near: number; far: number; max?: number; color: string};
const hz = (z: number, h?: Haze3) => (h ? hazeAt(z, {near: h.near, far: h.far * 1.5, max: h.max ?? 0.75}) : 0);

/** px per metre from the scale a Char3 render receives (the environment sizes everyone as a 1.75 m person) */
const ppmOf = (scale: number) => (scale * RIG_HEIGHT) / 1.75;

/* =============================================== 2. kit → Char3 =============================================== */
/** All planned walkers on screen at t as Char3 entries (full rig near, FarPerson far — the same LOD rule as in 2D). */
export function walkers3D(g: Ground2D, walkers: Walker[], t: number, o: {lodPx?: number; haze?: Haze3; idPrefix?: string} = {}): Char3[] {
  const out: Char3[] = [];
  for (const w of walkers) {
    const f = walkerAt(w, t);
    if (!f.active) continue;
    const s = toScreen(g, f.X, f.Z);
    if (s.z <= 0.2 || s.x < -220 || s.x > W3 + 220) continue;
    const haze = hz(s.z, o.haze);
    out.push({id: `${o.idPrefix ?? 'w'}${w.id}`, pos: to3(f.X, f.Z), render: (p) => (
      <Extra2D spec={w.spec} x={p.x} y={p.y} ppm={ppmOf(p.scale)} t={t} seed={w.seed} walking side={f.side} away={f.away} toward={f.toward}
        lodPx={o.lodPx} haze={haze} hazeColor={o.haze?.color} noContact />
    )});
  }
  return out;
}

/** A standing group (F-formation): talker's mouth moves, listeners look at the talker, everyone has their own mannerisms.
 *  Pass `plans` from `groupPlans()` (memoised once per group) so mannerisms are not re-planned every frame. */
export function group3D(g: Ground2D, group: StandingGroup, t: number, plans: MannerismPlan[], o: {lodPx?: number; haze?: Haze3; idPrefix?: string} = {}): Char3[] {
  const talker = talkerAt(group, t);
  return group.members.map((m, i) => {
    const s = toScreen(g, m.X, m.Z);
    const tk = talker >= 0 && talker !== i ? group.members[talker] : null;
    const lookTo = tk ? Math.sign(tk.X - m.X) * 0.6 * (m.flip ? -1 : 1) : 0;
    const haze = hz(s.z, o.haze);
    return {id: `${o.idPrefix ?? 'g'}${group.seed}_${i}`, pos: to3(m.X, m.Z), render: (p) => (
      <Extra2D spec={m.spec} x={p.x} y={p.y} ppm={ppmOf(p.scale)} t={t} seed={m.seed} flip={m.flip} turn={m.turn} away={m.back}
        mann={plans[i]} talking={speakingNow(group, i, t)} lookTo={lookTo} lodPx={o.lodPx} haze={haze} hazeColor={o.haze?.color} noContact />
    )};
  });
}
/** mannerism plans for a group (call inside useMemo) — same recipe as StandingGroup2D */
export const groupPlans = (group: StandingGroup, from = 0, to = 60) => group.members.map((m, i) => mannerismPlan({seed: m.seed, from, to,
  situation: 'listening', persona: i % 2 ? ['warm'] : ['thoughtful'], beard: m.spec.look.beard !== undefined && m.spec.look.beard !== 'none',
  build: m.spec.build, roundShoulders: true}));

/** Any 2D piece at a world spot (animal, boat, smoke, birds, a cart): `draw` gets the screen point, px per metre and the haze
 *  amount. `shadow` false for things that are not standing on the floor (smoke, birds, boats on water). */
export function place3D(id: string, X: number, Z: number, draw: (s: {x: number; y: number; ppm: number; haze: number}) => React.ReactNode,
  o: {Y?: number; shadow?: boolean; g?: Ground2D; haze?: Haze3} = {}): Char3 {
  const depth = o.g ? toScreen(o.g, X, Z, o.Y ?? 0).z : Z;
  const haze = hz(depth, o.haze);
  return {id, pos: to3(X, Z, o.Y ?? 0), noShadow: o.shadow === false, shadowPose: 'ellipse', render: (p) => draw({x: p.x, y: p.y, ppm: ppmOf(p.scale), haze})};
}

/* =============================================== 3. the layered stage =============================================== */
/** Makes every mesh inside it invisible while still casting shadows: meshes get one shared colour-less, depth-less material
 *  (never a clone — cloning copies userData, which can hold big texture data), ink lines are hidden (lines cast no shadows). */
const SHADOW_ONLY_MAT = new THREE.MeshBasicMaterial({colorWrite: false, depthWrite: false});
const ShadowOnly: React.FC<{children: React.ReactNode}> = ({children}) => {
  const ref = useRef<THREE.Group>(null);
  const hide = () => ref.current?.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) { const m = o as THREE.Mesh; if (m.material !== SHADOW_ONLY_MAT) m.material = SHADOW_ONLY_MAT; }
    else if ((o as THREE.LineSegments).isLine || (o as THREE.Points).isPoints) o.visible = false;
  });
  useLayoutEffect(hide);
  // glTF props (GLTFProp) load AFTER the first layout pass and would draw with their own (unlit → black) material in the
  // extra canvases — re-hide right before every frame is drawn (fix 2026-12-18, Mastery 6/7: a black wicker basket floated
  // over a person standing in front of a stall in CinematographyTest)
  useFrame(hide);
  return <group ref={ref}>{children}</group>;
};

export type MidPiece = {
  /** living Z (m) of the piece's NEAREST point — people farther than this are covered by it */
  z: number;
  node: React.ReactNode;
};

export type World3DStageProps = {
  camera: Cam3;
  light: React.ComponentProps<typeof LightRig3D>;
  /** wrap the content of every canvas (e.g. (n) => <PaintedWorld preset=… t=…>{n}</PaintedWorld>) */
  wrap?: (n: React.ReactNode) => React.ReactNode;
  /** scenery that is always behind every character (floor, buildings at the back, hills, far range) */
  set: React.ReactNode;
  /** mid-ground pieces that people can walk behind */
  mids?: MidPiece[];
  /** pieces in front of everyone (a branch or a column passing the lens) */
  foreground?: React.ReactNode;
  characters: Char3[];
  /** see-through back canvas so an SVG sky behind the stage shows */
  transparent?: boolean;
  /** extra SVG drawn over the characters but under the foreground (rare: e.g. laundry projected from the set) */
  overlay?: React.ReactNode;
  /** re-draw the rest of the set as invisible shadow casters in the extra canvases (default true) */
  shadowCasters?: boolean;
  /** OPT-IN depth of field (Mastery 6/7 cinematography, 2026-12-18): CSS blur in px for the back canvas, each mid canvas
   *  (far → near, the same order as the mid bands), the foreground canvas, and each character by its view depth. Build it from a lens with
   *  `stageFocus()` (camera/Rigs.ts) and pull focus with `rackFocus()`. Leave it out = the stage renders exactly as before. */
  focus?: {back?: number; mids?: number[]; fore?: number; chars?: (depth: number, id: string) => number};
  /** Top-tier worlds (opt-in, default off): people lit by the key light throw a shadow in their own shape (light/ShapedShadow.ts).
   *  This stage draws every person 1.75 m tall: give a taller or smaller one `shadowHeight`. */
  shapeShadows?: boolean;
  /** Top-tier worlds (opt-in, default off): people BEHIND the main person take their wall's share of the haze (light/DepthAir.ts).
   *  This stage cannot move the fog (a painted hour lives in the caller's `wrap`), so here the air only fades the far people. */
  air?: DepthAir;
};
const blurStyle = (base: React.CSSProperties, px?: number): React.CSSProperties => (px !== undefined && px > 0.05 ? {...base, filter: `blur(${px.toFixed(2)}px)`} : base);

/** Boundaries closer than `merge` metres are merged (fewer canvases); at most `maxLayers` extra canvases. */
const bands = (mids: MidPiece[], merge = 1.5, maxLayers = 3) => {
  const zs = [...new Set(mids.map((m) => m.z))].sort((a, b) => b - a);
  const out: number[] = [];
  for (const z of zs) if (!out.length || out[out.length - 1] - z > merge) out.push(z);
  while (out.length > maxLayers) out.splice(out.length - 2, 1);   // keep the farthest and the nearest boundaries
  return out;   // far → near
};

export const World3DStage: React.FC<World3DStageProps> = ({camera, light: light0, wrap = (n) => n, set, mids = [], foreground, characters, transparent = true, overlay, shadowCasters = true, focus, shapeShadows, air: air0}) => {
  const sw = React.useContext(WorldSwitchContext), airId = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const shapeOn = (shapeShadows ?? sw.shapeShadows ?? false) && light0.shadows !== false;
  const air = air0 ?? (sw.air ? depthAir({cam: camera, subject: sw.air.subject, deepest: sw.air.deepest, amt: sw.air.amt, haze: sw.air.haze ?? light0.fog?.[0] ?? '#1a1715', own: {near: light0.fog?.[1] ?? 12, far: light0.fog?.[2] ?? 35}, keep: true}) : undefined);
  // the people's shadows fall in the back canvas: only that one gets the finer shadow map. Both switches off = the very same `light` object as before
  const light = shapeOn ? {mapSize: shapedMapSize(light0.extent), ...light0} : light0;
  const cam = makeCamera(camera);
  const keyDir = light.keyDir ?? [-0.55, 0.6, 0.45];
  const shaped = (c: Char3) => shapeOn && !c.noShadow && c.shadowPose !== 'ellipse' && sameLight(c.keyDir, keyDir) && shadowInMap(c.pos, keyDir, light);
  const outerStyle = React.useContext(CharacterStyleContext);
  const placed = characters.map((c) => {
    const feet = project(cam, c.pos), head = project(cam, [c.pos[0], c.pos[1] + 1.75, c.pos[2]]);
    return {c, feet, scale: Math.max(0, feet.y - head.y) / RIG_HEIGHT};
  }).filter((p) => p.feet.depth > 0.15).sort((a, b) => b.feet.depth - a.feet.depth);
  const B = bands(mids);
  const zOf = (c: Char3) => -c.pos[2];
  const canvasStyle: React.CSSProperties = {position: 'absolute', inset: 0};
  const camEl = <PerspectiveCamera makeDefault position={camera.pos} quaternion={new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(new THREE.Vector3(...camera.pos), new THREE.Vector3(...camera.target), new THREE.Vector3(0, 1, 0)))} fov={camera.fov} near={0.1} far={200} />;
  const charLayer = (list: typeof placed, key: string) => (
    <CharacterStyleContext.Provider key={key} value={{...outerStyle, faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1]}}>
      <svg viewBox={`0 0 ${W3} ${H3}`} width={W3} height={H3} style={canvasStyle}>
        {list.map((q) => {
          const {c, feet, scale} = q, px = focus?.chars ? focus.chars(feet.depth, c.id) : 0, m = air && !c.noAir ? personAir(air, feet.depth) : 0, fid = `air${airId}_${placed.indexOf(q)}`;
          // deeper air: someone behind the main person takes their wall's share of the haze (their own see-through parts are kept)
          const body = m < 0.004 ? c.render({x: feet.x, y: feet.y, scale}) : (
            <g filter={`url(#${fid})`}>
              <filter id={fid} filterUnits="userSpaceOnUse" x={0} y={0} width={W3} height={H3} colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values={hazeMatrix(air!.haze, m)} /></filter>
              {c.render({x: feet.x, y: feet.y, scale})}
            </g>
          );
          return px > 0.05 ? <g key={c.id} style={{filter: `blur(${px.toFixed(2)}px)`}}>{body}</g> : <g key={c.id}>{body}</g>;
        })}
      </svg>
    </CharacterStyleContext.Provider>
  );
  const layers: React.ReactNode[] = [];
  // characters farther than the farthest boundary
  let prev = Infinity;
  B.forEach((b, k) => {
    layers.push(charLayer(placed.filter((p) => zOf(p.c) <= prev && zOf(p.c) > b), `c${k}`));
    const near = mids.filter((m) => m.z <= b), rest = mids.filter((m) => m.z > b);
    layers.push(
      <ThreeCanvas key={`m${k}`} width={W3} height={H3} shadows style={blurStyle(canvasStyle, focus?.mids?.[k])} gl={{antialias: true, alpha: true}}>
        {camEl}
        <LightRig3D {...light0} bg={null} />
        {wrap(<>
          {near.map((m, i) => <React.Fragment key={i}>{m.node}</React.Fragment>)}
          {shadowCasters && <ShadowOnly>{set}{rest.map((m, i) => <React.Fragment key={i}>{m.node}</React.Fragment>)}</ShadowOnly>}
        </>)}
      </ThreeCanvas>,
    );
    prev = b;
  });
  layers.push(charLayer(placed.filter((p) => zOf(p.c) <= prev), 'cN'));
  return (
    <div style={{position: 'absolute', inset: 0, width: W3, height: H3}}>
      <ThreeCanvas width={W3} height={H3} shadows style={blurStyle(canvasStyle, focus?.back)} gl={transparent ? {antialias: true, alpha: true} : {antialias: true}}>
        {camEl}
        <LightRig3D {...light} {...(transparent ? {bg: null} : {})} />
        {wrap(<>{set}{mids.map((m, i) => <React.Fragment key={i}>{m.node}</React.Fragment>)}</>)}
        {characters.filter((c) => !c.noShadow && !(c.shadowPose === 'lie' && shaped(c))).map((c) => <CharacterShadow key={c.id} pos={c.pos} keyDir={keyDir} floorY={c.pos[1]} contactOnly={shaped(c)} />)}
        {shapeOn && characters.filter(shaped).map((c) => <ShapeCaster key={`cast_${c.id}`} pos={c.pos} camPos={camera.pos} drawn={c.shadowHeight} pose={c.shadowPose as ShapedPose | undefined} head={c.shadowHead ?? (c.shadowPose === 'lie' ? lieHead(camera, c.pos, {drawn: c.shadowHeight}) : undefined)} />)}
      </ThreeCanvas>
      {layers}
      {overlay && <svg viewBox={`0 0 ${W3} ${H3}`} width={W3} height={H3} style={canvasStyle}>{overlay}</svg>}
      {foreground && (
        <ThreeCanvas width={W3} height={H3} style={blurStyle(canvasStyle, focus?.fore)} gl={{antialias: true, alpha: true}}>
          {camEl}
          <LightRig3D {...light0} bg={null} shadows={false} />
          {wrap(foreground)}
        </ThreeCanvas>
      )}
    </div>
  );
};

/* =============================================== 4. Judean set pieces in 3D =============================================== */
export const J3 = {
  plaster: '#DCCDAA', plasterB: '#D2C09A', stone: '#CDBB94', socle: '#B49E78', quoin: '#D8C8A2', dark: '#2A2018',
  wood: '#6A4A2E', woodL: '#8A6A48', roofMud: '#A8906C', parapet: '#CDB892',
};
const hsh = (s: number, i: number) => h01(s, i);

export type House3DSpec = {
  /** living X / Z (m) of the house centre; the front faces the camera (+Z toward it) unless rotY is set */
  X: number; Z: number; w: number; d: number; h: number; seed: number;
  /** ground height under the house (hillside rows) */
  base?: number;
  rotY?: number;
  upper?: boolean;
  stair?: 'left' | 'right';
  /** door offset along the front (m from centre); null = no door on this face */
  door?: number | null;
  /** number of small high windows */
  windows?: number;
  /** plastered (default) or bare dressed stone */
  plastered?: boolean;
  jars?: boolean;
  /** a palm-frond / reed shade on the roof (sukkah-like) */
  shade?: boolean;
};

/** A 1st-century Judean house (src/lore/02 §1–2): plastered fieldstone on a dressed-stone socle with quoins at the corners, a flat
 *  roof of beams + reeds + rolled mud whose beam ends show under the eave, a low parapet (Deut 22:8), an outside stair to the roof,
 *  an optional upper room, small high windows with lintels and sills, and a doorway (jambs, stone lintel, threshold, a half-open
 *  plank door). Every detail is ≥ 2 cm proud of the face behind it (no z-fighting flicker — Moment v1 lesson). */
export const House3D: React.FC<{h: House3DSpec}> = ({h}) => {
  const {w, d, h: H, seed} = h;
  const base = h.base ?? 0;
  const wallC = h.plastered === false ? J3.stone : hsh(seed, 1) < 0.5 ? J3.plaster : J3.plasterB;
  const wallTex = h.plastered === false ? 'stone' as const : 'plaster' as const;
  const fz = d / 2;   // front face
  const door = h.door === undefined ? (hsh(seed, 2) - 0.5) * w * 0.4 : h.door;
  const nWin = h.windows ?? (w > 5 ? 2 : 1);
  const beams = Math.max(3, Math.floor(w / 0.6));
  const quoinRows = Math.floor(H / 0.34);
  const stairSide = h.stair === 'left' ? -1 : h.stair === 'right' ? 1 : 0;
  const nSteps = Math.ceil(H / 0.28);
  return (
    <group position={[h.X, base, -h.Z]} rotation={[0, h.rotY ?? 0, 0]}>
      {/* walls + socle */}
      <InkBox pos={[0, H / 2, 0]} size={[w, H, d]} color={wallC} kind="painted" tex={wallTex} />
      <InkBox pos={[0, 0.28, 0]} size={[w + 0.08, 0.56, d + 0.08]} color={J3.socle} kind="painted" tex="stone" edge={3} />
      {/* dressed quoins at the two front corners (alternating long/short, Herodian margins read as the ink edge) */}
      {[-1, 1].map((sx) => Array.from({length: quoinRows - 2}, (_, r) => {
        const long = r % 2 === 0, y = 0.56 + r * 0.34 + 0.17;
        if (y > H - 0.3) return null;
        return <InkBox key={`q${sx}${r}`} pos={[sx * (w / 2 - (long ? 0.28 : 0.18) + 0.03), y, fz - (long ? 0.18 : 0.28) + 0.03]} size={[long ? 0.6 : 0.4, 0.3, long ? 0.4 : 0.6]} color={J3.quoin} kind="painted" tex="stone" edge={2} />;
      }))}
      {/* roof slab (rolled mud over reeds) with the beam ends showing under the front eave */}
      <InkBox pos={[0, H + 0.07, 0]} size={[w + 0.22, 0.14, d + 0.22]} color={J3.roofMud} kind="painted" tex="mud" edge={3} />
      {Array.from({length: beams}, (_, i) => {
        const x = -w / 2 + 0.3 + (i * (w - 0.6)) / (beams - 1);
        return <InkBox key={`b${i}`} pos={[x, H - 0.06, fz + 0.12]} size={[0.13, 0.12, 0.24]} color={J3.wood} kind="painted" tex="wood" edge={2} />;
      })}
      {/* parapet round the roof (Deut 22:8) */}
      <InkBox pos={[0, H + 0.34, fz + 0.04]} size={[w + 0.22, 0.42, 0.14]} color={J3.parapet} kind="painted" tex="plaster" edge={3} />
      <InkBox pos={[0, H + 0.34, -fz - 0.04]} size={[w + 0.22, 0.42, 0.14]} color={J3.parapet} kind="painted" tex="plaster" edge={3} />
      {[-1, 1].map((sx) => <InkBox key={`pp${sx}`} pos={[sx * (w / 2 + 0.04), H + 0.34, 0]} size={[0.14, 0.42, d + 0.08]} color={J3.parapet} kind="painted" tex="plaster" edge={3} />)}
      {/* doorway: jambs, stone lintel, threshold, a dark opening, a half-open plank door */}
      {door !== null && (
        <group position={[door, 0, fz]}>
          <InkBox pos={[0, 1.0, 0.025]} size={[0.92, 1.86, 0.03]} color={J3.dark} edge={2} shadow={false} />
          {[-1, 1].map((sx) => <InkBox key={sx} pos={[sx * 0.56, 1.0, 0.05]} size={[0.2, 2.0, 0.1]} color={J3.stone} kind="painted" tex="stone" edge={2} />)}
          <InkBox pos={[0, 2.08, 0.07]} size={[1.5, 0.26, 0.14]} color={J3.stone} kind="painted" tex="stone" edge={3} />
          <InkBox pos={[0, 0.07, 0.2]} size={[1.3, 0.14, 0.42]} color={J3.socle} kind="painted" tex="stone" edge={2} />
          <group position={[-0.46, 0, 0.06]} rotation={[0, -1.15, 0]}>
            <InkBox pos={[0.44, 1.02, 0]} size={[0.88, 1.8, 0.06]} color={J3.woodL} kind="painted" tex="wood" edge={2} />
          </group>
        </group>
      )}
      {/* small high windows: dark opening, stone lintel, sill */}
      {Array.from({length: nWin}, (_, i) => {
        let x = nWin === 1 ? (door !== null && door < 0 ? w * 0.22 : -w * 0.22) : -w * 0.3 + (i * w * 0.6) / (nWin - 1);
        if (door !== null && Math.abs(x - door) < 1.0) x += x > door ? 0.8 : -0.8;
        const y = H - 0.72;
        return (
          <group key={`w${i}`} position={[x, y, fz]}>
            <InkBox pos={[0, 0, 0.025]} size={[0.34, 0.3, 0.03]} color={J3.dark} edge={2} shadow={false} />
            <InkBox pos={[0, 0.22, 0.05]} size={[0.62, 0.12, 0.1]} color={J3.stone} kind="painted" tex="stone" edge={2} />
            <InkBox pos={[0, -0.19, 0.05]} size={[0.48, 0.06, 0.12]} color={J3.stone} kind="painted" tex="stone" edge={2} />
          </group>
        );
      })}
      {/* outside stair up the side wall to the roof: a solid stepped mass */}
      {stairSide !== 0 && Array.from({length: nSteps}, (_, i) => {
        const run = (d - 0.3) / nSteps, top = (i + 1) * (H / nSteps);
        return <InkBox key={`s${i}`} pos={[stairSide * (w / 2 + 0.42), top / 2, fz - 0.15 - run * (i + 0.5)]} size={[0.8, top, run]} color={J3.stone} kind="painted" tex="stone" edge={2} />;
      })}
      {/* upper room (aliyah) on the back half of the roof, with its own window and door onto the roof */}
      {h.upper && (
        <group position={[w * 0.18, H + 0.14, -d * 0.18]}>
          <InkBox pos={[0, 1.1, 0]} size={[w * 0.46, 2.2, d * 0.5]} color={wallC} kind="painted" tex={wallTex} />
          <InkBox pos={[0, 2.26, 0]} size={[w * 0.46 + 0.16, 0.12, d * 0.5 + 0.16]} color={J3.roofMud} kind="painted" tex="mud" edge={2} />
          <InkBox pos={[-w * 0.08, 0.85, d * 0.25 + 0.025]} size={[0.7, 1.6, 0.03]} color={J3.dark} edge={2} shadow={false} />
          <InkBox pos={[-w * 0.08, 1.72, d * 0.25 + 0.06]} size={[1.0, 0.16, 0.1]} color={J3.stone} kind="painted" tex="stone" edge={2} />
          <InkBox pos={[w * 0.12, 1.55, d * 0.25 + 0.025]} size={[0.3, 0.26, 0.03]} color={J3.dark} edge={2} shadow={false} />
        </group>
      )}
      {/* storage jars on the roof, a reed shade */}
      {h.jars && [0, 1, 2].map((i) => (
        <InkCylinder key={`j${i}`} pos={[-w * 0.32 + i * 0.42, H + 0.14 + 0.3, -d * 0.2 + (i % 2) * 0.3]} r={0.17} rTop={0.11} h={0.6} seg={10} color="#B57A52" kind="painted" />
      ))}
      {h.shade && (
        <group position={[-w * 0.2, H + 0.14, d * 0.05]}>
          {[[-0.7, -0.6], [0.7, -0.6], [-0.7, 0.6], [0.7, 0.6]].map(([x, z], i) => <InkCylinder key={i} pos={[x, 0.85, z]} r={0.04} h={1.7} seg={6} color={J3.wood} />)}
          <InkBox pos={[0, 1.72, 0]} size={[1.7, 0.06, 1.5]} color="#9A8A5A" kind="painted" tex="grass" edge={2} />
        </group>
      )}
      <ContactAO pos={[0, 0, 0]} size={[w + 0.4, d + 0.4]} opacity={0.32} />
    </group>
  );
};

/** A retaining wall for a terrace row on a hillside (dressed stone, slightly battered), from x0 to x1 at living Z, top at `top`. */
export const Terrace3D: React.FC<{x0: number; x1: number; Z: number; top: number; bottom?: number; depth?: number}> = ({x0, x1, Z, top, bottom = 0, depth = 30}) => (
  <group>
    <InkBox pos={[(x0 + x1) / 2, (top + bottom) / 2, -Z]} size={[x1 - x0, top - bottom, 0.6]} color={J3.socle} kind="painted" tex="stone" edge={3} />
    {/* the terrace ground behind it */}
    <InkBox pos={[(x0 + x1) / 2, top - 0.05, -Z - depth / 2 - 0.3]} size={[x1 - x0, 0.1, depth]} color="#B8A27C" kind="painted" tex="sand" edge={1} shadow={false} />
  </group>
);

/** A market awning: a cloth from a beam on two back poles to two front poles; the free front edge lifts and ripples with travelling
 *  gusts (WindField), base-to-tip (the back edge never moves). Stripes are woven in (natural dyes: madder red, woad blue). */
export const Awning3D: React.FC<{X: number; Z: number; w: number; d: number; hBack: number; hFront: number; t: number; color?: string; stripe?: string; seed?: number; wind?: Wind}> =
  ({X, Z, w, d, hBack, hFront, t, color = '#D8C8A2', stripe = '#8A3A2A', seed = 1, wind}) => {
  const W = useMemo(() => wind ?? makeWind({mean: 1.0, gustFactor: 1.5, seed}), [wind, seed]);
  const nx = 12, nz = 5;
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(w, d, nx, nz);
    const cols: number[] = [];
    const a = new THREE.Color(color), b = new THREE.Color(stripe);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const u = (p.getX(i) + w / 2) / w;
      const st = Math.abs(((u * 6) % 1) - 0.5) < 0.1;
      const c = st ? b : a;
      cols.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    return g;
  }, [w, d, stripe, color]);
  // displace every frame (pure function of t): plane x → X, plane y → depth (back +d/2 → front −d/2)
  const p = geo.attributes.position as THREE.BufferAttribute;
  for (let iz = 0; iz <= nz; iz++) for (let ix = 0; ix <= nx; ix++) {
    const i = iz * (nx + 1) + ix;
    const u = ix / nx, v = iz / nz;                  // v 0 = back edge, 1 = front edge
    const x = -w / 2 + u * w;
    const g = W.gust(t, X + x);
    const sag = Math.sin(u * Math.PI) * 0.06 + Math.sin(v * Math.PI) * 0.05;
    const flap = v * v * (Math.sin(t * 5.2 + u * 6.5 + seed) * 0.04 * g + g * 0.03);
    p.setXYZ(i, x, hBack + (hFront - hBack) * v - sag + flap, -d / 2 + v * d);
  }
  p.needsUpdate = true;
  geo.computeVertexNormals();
  return (
    <group position={[X, 0, -Z]}>
      <mesh geometry={geo} castShadow receiveShadow>
        <PaintedMat color="#FFFFFF" premuted vertexColors side={THREE.DoubleSide} />
      </mesh>
      {[[-w / 2, -d / 2, hBack], [w / 2, -d / 2, hBack], [-w / 2, d / 2, hFront], [w / 2, d / 2, hFront]].map(([x, z, hh], i) => (
        <InkCylinder key={i} pos={[x, hh / 2, z]} r={0.035} h={hh} seg={6} color={J3.wood} />
      ))}
    </group>
  );
};

type Goods = 'figs' | 'olives' | 'grain' | 'bread' | 'cloth' | 'jars' | 'pomegranates' | 'lentils';
const GOODS_COL: Record<Goods, string> = {figs: '#5A3A4A', olives: '#4E5228', grain: '#D8B868', bread: '#C8945A', cloth: '#7A3A2E', jars: '#B57A52', pomegranates: '#A8322A', lentils: '#A8643A'};

/** A wicker basket (open top, woven rim) heaped with fruit/grain — spheres for fruit, a mound for grain/lentils. No ink hull on
 *  the small fruit (tiny hulled shapes read as black dots — Forgive v9 lesson). */
const Basket3D: React.FC<{pos: V3; r?: number; goods: Goods; seed: number}> = ({pos, r = 0.2, goods, seed}) => {
  const fruit = goods === 'figs' || goods === 'olives' || goods === 'pomegranates';
  const fr = goods === 'olives' ? 0.022 : goods === 'figs' ? 0.04 : 0.06;
  return (
    <group position={pos}>
      <InkCylinder pos={[0, 0.09, 0]} r={r * 0.82} rTop={r} h={0.18} seg={14} color="#A8844E" kind="painted" tex="wood" />
      {fruit ? Array.from({length: goods === 'olives' ? 26 : 11}, (_, i) => {
        const a = hsh(seed, i) * Math.PI * 2, rr = Math.sqrt(hsh(seed, 40 + i)) * (r - fr * 1.2);
        const y = 0.18 + fr * 0.6 + (1 - rr / r) * r * 0.25;
        return <mesh key={i} position={[Math.cos(a) * rr, y, Math.sin(a) * rr]} castShadow><sphereGeometry args={[fr, 10, 8]} /><SurfaceMat color={GOODS_COL[goods]} kind="painted" vivid={goods === 'pomegranates'} /></mesh>;
      }) : (
        <mesh position={[0, 0.17, 0]} scale={[1, 0.42, 1]} castShadow><sphereGeometry args={[r * 0.95, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><SurfaceMat color={GOODS_COL[goods]} kind="painted" tex="sand" /></mesh>
      )}
    </group>
  );
};

/** A market stall: a trestle table (planks on two trestles) with goods in baskets, bread rounds, folded cloth, and jars standing on
 *  the ground beside it (glTF jug/pot props with ink). Sized to real hands: table 0.8 m high, 1.8 × 0.8 m. */
export const Stall3D: React.FC<{X: number; Z: number; goods: Goods[]; seed?: number; rotY?: number}> = ({X, Z, goods, seed = 1, rotY = 0}) => {
  const W = 1.8, D = 0.8, H = 0.8;
  return (
    <group position={[X, 0, -Z]} rotation={[0, rotY, 0]}>
      <InkBox pos={[0, H - 0.03, 0]} size={[W, 0.06, D]} color={J3.woodL} kind="painted" tex="wood" edge={3} />
      {[-1, 1].map((sx) => (
        <group key={sx} position={[sx * (W / 2 - 0.25), 0, 0]}>
          {[-1, 1].map((sz) => <InkBox key={sz} pos={[0, (H - 0.06) / 2, sz * (D / 2 - 0.08)]} rot={[sz * 0.12, 0, 0]} size={[0.07, H - 0.04, 0.07]} color={J3.wood} edge={2} />)}
          <InkBox pos={[0, 0.3, 0]} size={[0.06, 0.06, D - 0.12]} color={J3.wood} edge={2} />
        </group>
      ))}
      {goods.slice(0, 3).map((gd, i) => {
        const x = -W / 2 + 0.33 + i * 0.57;
        if (gd === 'bread') return <group key={i}>{[0, 1, 2, 3].map((k) => <InkCylinder key={k} pos={[x + (k % 2) * 0.22 - 0.11, H + 0.02 + Math.floor(k / 2) * 0.045, (k % 2 ? 0.08 : -0.1)]} r={0.11} rTop={0.1} h={0.04} seg={14} color={GOODS_COL.bread} kind="painted" />)}</group>;
        if (gd === 'cloth') return <group key={i}>{[0, 1, 2].map((k) => <InkBox key={k} pos={[x, H + 0.04 + k * 0.07, 0]} size={[0.44, 0.07, 0.34]} color={['#7A3A2E', '#3E5A7A', '#CDBE9E'][k]} kind="painted" edge={2} />)}</group>;
        if (gd === 'jars') return <GLTFProp key={i} src="props/jug_01.glb" pos={[x, H, 0]} height={0.36} color="#B57A52" />;
        return <Basket3D key={i} pos={[x, H, (i % 2) * 0.06 - 0.03]} goods={gd} seed={seed * 10 + i} />;
      })}
      {/* jars + a basket on the ground at the front corner */}
      <GLTFProp src="props/ceramic_pot.glb" pos={[W / 2 + 0.25, 0, 0.25]} height={0.55} color="#B07850" />
      <ContactAO pos={[W / 2 + 0.25, 0, 0.25]} size={[0.4, 0.4]} />
      <GLTFProp src="props/wicker_basket_01.glb" pos={[-W / 2 - 0.2, 0, 0.3]} height={0.34} color="#9A7A4A" />
      <ContactAO pos={[-W / 2 - 0.2, 0, 0.3]} size={[0.45, 0.4]} />
      <ContactAO pos={[0, 0, 0]} size={[W, D]} opacity={0.36} />
    </group>
  );
};

/** Worn paving: a soft darker track where feet and hooves go (mud carried in, polish) — a soft-edged decal on the floor. */
const softTex = (() => {
  let tex: THREE.DataTexture | null = null;
  return () => {
    if (tex) return tex;
    const n = 64, data = new Uint8Array(n * n * 4);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const dx = Math.abs((i + 0.5) / n * 2 - 1), dy = Math.abs((j + 0.5) / n * 2 - 1);
      const a = Math.max(0, 1 - Math.pow(Math.max(dx, dy * 0.6), 3)) * (1 - dy * 0.4);
      const k = (j * n + i) * 4;
      data[k] = data[k + 1] = data[k + 2] = 255; data[k + 3] = Math.round(a * 255);
    }
    tex = new THREE.DataTexture(data, n, n, THREE.RGBAFormat);
    tex.magFilter = THREE.LinearFilter; tex.needsUpdate = true;
    return tex;
  };
})();
export const WearDecal: React.FC<{X: number; Z: number; w: number; d: number; color?: string; opacity?: number; rotY?: number}> = ({X, Z, w, d, color = '#6A5438', opacity = 0.22, rotY = 0}) => (
  <mesh position={[X, 0.008, -Z]} rotation={[-Math.PI / 2, 0, rotY]} renderOrder={1}>
    <planeGeometry args={[w, d]} />
    <meshBasicMaterial map={softTex()} color={color} transparent opacity={opacity} depthWrite={false} polygonOffset polygonOffsetFactor={-1} />
  </mesh>
);
