/* KIT WORLD (stage 6, 2026-12-26): set pieces added beside Kit.tsx, opt-in, a new file, used by no finished video.
   Kit.tsx itself is not changed (cana, daniel80, furnace and nicholas import it).

     nicheOpening(at, y)  +  <DeepNiche .../>   a lamp niche that is really CUT INTO the wall, with a lamp that reads as a lamp
     <FlamePoint pos t />                       a pointed flame for any wick in a 3D set (the old one is two balls: "an egg")
     <LightPatch pos w d />                     the light of a window on a floor: window-shaped, soft at the rim, with the bar of the frame
     APART                                      how far apart two surfaces that lie on each other must be (2 cm)

   Why the old `LampNiche` failed the fresh eyes of stage 5 ("a severed hand", "bread", "an egg", "a dark lump in a blank
   yellow niche"): the niche was a flat card ON the wall, the pale lamp sat on a pale ledge in front of a mid-dark card, and
   the flame was round. Here the recess has real depth, the back of it is lit by the flame, so the lamp is a DARK shape
   against a LIGHT ground with its nozzle seen from the side, and the flame comes to a point. */
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Ink, InkBox, V3} from '../Stylized3DEnvironment';
import {PaintedMat} from '../PaintedLight';
import {lampFlameAt} from '../physics/WorldMotion';
import {K, Lathe, LightPool, type Opening} from './Kit';

/** Two surfaces that lie on each other (paving on a ground, a mat on paving, a pool on a wall) must be this far apart, in
 *  metres, or the picture flickers between their two colours as the camera moves (stage 6 found it in 11 shots of one video). */
export const APART = 0.02;

const softTex = (() => {
  let tex: THREE.DataTexture | null = null;
  return () => {
    if (tex) return tex;
    const n = 64, d = new Uint8Array(n * n * 4);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const r = Math.hypot((i + 0.5) / n * 2 - 1, (j + 0.5) / n * 2 - 1), a = r >= 1 ? 0 : Math.pow(1 - r, 2.2), q = (j * n + i) * 4;
      d[q] = d[q + 1] = d[q + 2] = 255; d[q + 3] = Math.round(a * 255);
    }
    tex = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearFilter; tex.needsUpdate = true;
    return tex;
  };
})();

/** A pointed flame at a wick: a teardrop that comes to a tip, pale inside and orange at the edge, nearly still (a lamp in a
 *  room has no beat; `draft` 0..1 makes it bend). `pos` = the wick's tip, `s` = the flame's height in metres (a lamp: 0.025
 *  to 0.03; a torch is not this: use RisingFire). `glow` 0 = no soft light round it. */
export const FlamePoint: React.FC<{pos: V3; t: number; seed?: number; s?: number; glow?: number; draft?: number}> = ({pos, t, seed = 1, s = 0.028, glow = 1, draft = 0}) => {
  const geo = useMemo(() => new THREE.LatheGeometry([[0, 0], [0.13, 0.03], [0.19, 0.14], [0.2, 0.24], [0.16, 0.4], [0.1, 0.6], [0.045, 0.82], [0.001, 1]].map(([r, y]) => new THREE.Vector2(Math.max(0.0001, r), y)), 12), []);
  const L = lampFlameAt(t, {seed, draft}), h = s * L.h, lean = (L.lean * Math.PI) / 180;
  return (
    <group position={pos}>
      <group rotation={[0, 0, -lean]}>
        {/* the orange edge: only its far side is drawn, so the pale flame stands in front of it */}
        <mesh geometry={geo} scale={[h * 1.5 * L.w, h * 1.16, h * 1.5 * L.w]} position={[0, -h * 0.05, 0]} renderOrder={4}><meshBasicMaterial color="#F28A22" side={THREE.BackSide} toneMapped={false} /></mesh>
        <mesh geometry={geo} scale={[h * L.w, h, h * L.w]} renderOrder={5}><meshBasicMaterial color="#FFD866" toneMapped={false} /></mesh>
        <mesh geometry={geo} scale={[h * 0.5 * L.w, h * 0.56, h * 0.5 * L.w]} position={[0, h * 0.04, h * 0.12]} renderOrder={6}><meshBasicMaterial color="#FFF8DC" toneMapped={false} depthTest={false} /></mesh>
      </group>
      {glow > 0 && <sprite position={[0, h * 0.5, 0]} scale={[h * 9, h * 9, 1]} renderOrder={7}>
        <spriteMaterial map={softTex()} color="#FFB050" transparent opacity={0.42 * glow * L.bright} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </sprite>}
    </group>
  );
};

export const NICHE = {w: 0.36, h: 0.44};
/** The hole for a lamp niche, for `<Wall openings={[...]}>`: `at` = metres along the wall, `y` = the sill's height (niches
 *  were about 1.4 to 1.6 m up; default 1.45). The wall should be 0.4 m thick or more: the recess is half its thickness deep.
 *  `lit` false gives the cold dark back of a niche whose lamp is out. */
export const nicheOpening = (at: number, y = 1.45, o: {lit?: boolean; back?: string} = {}): Opening =>
  ({at, w: NICHE.w, h: NICHE.h, y, arch: true, fill: o.back ?? (o.lit === false ? '#4A4034' : '#8E6236')});

/** The things IN a niche made with `nicheOpening`: the sill, a clay lamp seen from the side, its pointed flame, the flame's
 *  light on the back of the recess and a little on the wall round the hole. `pos` = the middle of the sill ON THE WALL'S
 *  FACE (the same `at` and `y`); the niche opens toward +z before `rotY`; `depth` = half the wall's thickness.
 *  The lamp is 1.2 x the 9 cm lamp (11 cm: the top of the real range, said here so nobody thinks it is exact). */
export const DeepNiche: React.FC<{pos: V3; rotY?: number; t: number; lit?: boolean; seed?: number; depth?: number; wall?: string; pool?: number; s?: number; draft?: number; flip?: boolean; /** how bright the back of the recess is, 0..1 (1 = the first drawing; about 0.5 keeps the lamp a clear dark shape) */ glow?: number}> =
  ({pos, rotY = 0, t, lit = true, seed = 1, depth = 0.22, wall = K.plaster, pool = 0.9, s = 1.2, draft = 0, flip = false, glow = 1}) => {
    const sd = flip ? -1 : 1, zl = -depth * 0.42, lampX = -0.035 * sd, wick: V3 = [lampX + 0.07 * s * sd, 0.03 * s, zl];
    return (
      <group position={pos} rotation={[0, rotY, 0]}>
        {/* the sill: a slab that reaches a little out of the wall, its top lit by the lamp */}
        <InkBox pos={[0, -0.02, -depth / 2 + 0.025]} size={[NICHE.w + 0.06, 0.04, depth + 0.05]} color={wall} kind="painted" tex="plaster" edge={2} shadow={false} />
        {lit && <>
          {/* the flame's light on the back of the recess: brightest beside the flame, gone at the arch */}
          <mesh position={[wick[0], 0.1, -depth + 0.022]} renderOrder={2}><planeGeometry args={[0.5, 0.5]} /><meshBasicMaterial map={softTex()} color="#E8A050" transparent opacity={0.8 * glow} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></mesh>
          <mesh position={[0, 0.002, -depth / 2]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={2}><planeGeometry args={[NICHE.w, depth]} /><meshBasicMaterial color="#FFD58A" transparent opacity={0.35} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></mesh>
        </>}
        {/* the lamp, side on: a round body, the filling hole's rim, the nozzle toward the room's light side. Dark clay: a shape against the light */}
        <group position={[lampX, 0, zl]} rotation={[0, flip ? Math.PI : 0, 0]} scale={s}>
          <Lathe profile={[[0, 0], [0.028, 0], [0.041, 0.011], [0.04, 0.024], [0.016, 0.033], [0.013, 0.03]]} color="#4E2C1A" seg={14} hull={0.007} />
          <mesh position={[0.048, 0.017, 0]} rotation={[0, 0, -0.1]}><boxGeometry args={[0.05, 0.017, 0.028]} /><PaintedMat color="#4E2C1A" tex="plaster" /><Ink w={2.4} /></mesh>
          <mesh position={[0.07, 0.025, 0]}><boxGeometry args={[0.012, 0.006, 0.012]} /><meshBasicMaterial color="#140E0A" /></mesh>
        </group>
        {lit && <FlamePoint pos={wick} t={t} seed={seed} s={0.03 * s} draft={draft} />}
        {lit && pool > 0 && <LightPool pos={[0, 0.2, 0.02]} rot={[0, 0, 0]} r={pool} amt={0.34} />}
      </group>
    );
  };

const patchTex = (() => {
  const made: Record<string, THREE.DataTexture> = {};
  return (bar: boolean) => {
    const key = bar ? 'b' : 'p';
    if (made[key]) return made[key];
    const n = 64, d = new Uint8Array(n * n * 4), sm = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n, v = (j + 0.5) / n, rim = (x: number) => sm(0, 0.2, x) * sm(0, 0.2, 1 - x), q = (j * n + i) * 4;
      let a = rim(u) * rim(v);
      if (bar) a *= 0.2 + 0.8 * sm(0.015, 0.07, Math.abs(u - 0.5));
      d[q] = d[q + 1] = d[q + 2] = 255; d[q + 3] = Math.round(a * 255);
    }
    const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat);
    t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
    return (made[key] = t);
  };
})();

/** The light a window throws on a floor: the SHAPE of the window (never a round spot), soft at the rim so that it reads as light
 *  and not as a sheet lying there, with the shadow of the window's middle bar. `pos` is the middle of the patch, on the floor
 *  (lift it by APART); `w` across, `d` along the light. */
export const LightPatch: React.FC<{pos: V3; w?: number; d?: number; rotY?: number; color?: string; amt?: number; bar?: boolean}> = ({pos, w = 0.7, d = 1, rotY = 0, color = '#9DB4EA', amt = 0.22, bar = true}) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
      <planeGeometry args={[w, d]} />
      <meshBasicMaterial map={patchTex(bar)} color={color} transparent opacity={amt} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </mesh>
  </group>
);
