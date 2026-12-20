/* ERA KIT: the building pieces every hero set shares (Ultra T18, 2026-12-19; opt-in, new file). First-century Judea and
   Galilee were built from a small number of things: dressed limestone with drafted margins (Herodian work), rough fieldstone
   in mud mortar, black basalt (round the lake), mud plaster, flat roofs of beams + reeds + packed clay, thick walls with
   small openings, plank doors on pivots, stone paving, lathe-turned and wheel-made vessels, reed mats, oil lamps.
   Everything here has THICKNESS, stands on something, and keeps stacked faces 2 cm apart (no flicker).
   Units: metres, y up. All pieces use the painted material, so they must sit inside a <PaintedWorld>. */
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Line} from '@react-three/drei';
import {Ink, InkBox, InkCylinder, V3} from '../Stylized3DEnvironment';
import {InkHull, PaintedMat} from '../PaintedLight';
import type {BrushKind} from '../paintedTextures';
import {flameFlicker} from '../PhysicsEngine';
import {fbm} from '../../trinity/TrinityNature';

/** the materials of the period, as colours (the painted material mutes them to the house saturation by itself) */
export const K = {
  lime: '#D8CBA8', limeD: '#BFB08A', limeL: '#E8DFC4',            // Jerusalem limestone, dressed
  field: '#B9A988', fieldD: '#A39272',                            // fieldstone in mud mortar
  basalt: '#5E5A54', basaltD: '#48443F', basaltL: '#77726A',      // the black stone of Capernaum and Chorazin
  plaster: '#D9CDB4', plasterD: '#C2B498', wash: '#E9E3D3',       // mud plaster; lime wash
  mud: '#9C8464', mudD: '#86704F', earth: '#8E765A', dust: '#B79E78',
  wood: '#6E5238', woodD: '#54402C', woodL: '#8A6A48', cedar: '#7A4E34',
  clay: '#A87048', clayD: '#946040', clayL: '#BE8A60', chalk: '#D8D0BC',
  reed: '#B8A06A', straw: '#C8A868', rope: '#9A8258', linen: '#D8CFB8', wool: '#7A5A44',
  bronze: '#8A6A3A', gold: '#C9A227', marble: '#E8E4DA', purple: '#5A2E5E', crimson: '#8A2A26', blue: '#2E4A7A',
  dark: '#231A12', soot: '#3A2E24', water: '#3E5A6A',
};
const rnd = (seed: number, i: number, j = 0) => { const s = Math.sin(seed * 127.1 + i * 311.7 + j * 74.7) * 43758.5453; return s - Math.floor(s); };
const shade = (hex: string, k: number) => { const c = new THREE.Color(hex); c.multiplyScalar(k); return '#' + c.getHexString(); };

/* ----------------------------------------------------------------------------------------------------------- walls */
/** an opening in a wall: `at` = its centre along the wall (m from the wall's start), `y` = sill height (0 = a door) */
export type Opening = {at: number; w: number; h: number; y?: number; /** a round-arched head (the total height `h` includes the arch) */ arch?: boolean;
  /** a flat dark card in the middle of the wall's thickness (a room beyond that is not built); leave out to see through */ fill?: string};
type JointOpts = {course: number; block?: number; /** drafted margins round every block (Herodian work) */ margins?: boolean; color?: string; w?: number; opacity?: number};

function jointPoints(L: number, h: number, zf: number, J: JointOpts, openings: Opening[], seed: number): [number, number, number][] {
  const pts: [number, number, number][] = [], c = J.course, B = J.block ?? c * 2.2;
  const hit = (x: number, y0: number, y1: number, pad = 0) => openings.some((o) => x > o.at - o.w / 2 - pad && x < o.at + o.w / 2 + pad && y1 > (o.y ?? 0) && y0 < (o.y ?? 0) + o.h);
  const n = Math.ceil(h / c);
  for (let k = 0; k < n; k++) {
    const y0 = k * c, y1 = Math.min(h, y0 + c);
    if (k > 0) {                                                     // the bed joint under this course, broken at openings
      let x = 0;
      const cuts = openings.filter((o) => y0 > (o.y ?? 0) + 0.01 && y0 < (o.y ?? 0) + o.h - 0.01).sort((p, q) => p.at - q.at);
      for (const o of cuts) { if (o.at - o.w / 2 > x) pts.push([x, y0, zf], [o.at - o.w / 2, y0, zf]); x = o.at + o.w / 2; }
      if (x < L) pts.push([x, y0, zf], [L, y0, zf]);
    }
    const xs: number[] = [0];                                        // the upright joints of this course, staggered
    let x = (k % 2 ? B * 0.5 : 0) + (rnd(seed, k, 3) - 0.5) * B * 0.3;
    for (let i = 0; x < L - B * 0.25; i++) { if (x > B * 0.25) xs.push(x); x += B * (0.78 + rnd(seed, k, i) * 0.5); }
    xs.push(L);
    for (let i = 1; i < xs.length - 1; i++) if (!hit(xs[i], y0, y1)) pts.push([xs[i], y0 + 0.01, zf], [xs[i], y1 - 0.01, zf]);
    if (J.margins) for (let i = 0; i < xs.length - 1; i++) {
      const m = Math.min(0.09, c * 0.1), a = xs[i] + m, b = xs[i + 1] - m, lo = y0 + m, hi = y1 - m;
      if (b - a < 0.2 || hi - lo < 0.1 || hit((a + b) / 2, lo, hi, (b - a) / 2)) continue;
      pts.push([a, lo, zf], [b, lo, zf], [b, lo, zf], [b, hi, zf], [b, hi, zf], [a, hi, zf], [a, hi, zf], [a, lo, zf]);
    }
  }
  return pts;
}

/** A wall from `a` to `b` (floor plan [x, z]) with real thickness and real openings: doors cut to the floor, windows with a
    sill, round arches. `joints` draws the stone courses (and the drafted margins of Herodian blocks) on both faces. */
export const Wall: React.FC<{a: [number, number]; b: [number, number]; h: number; t?: number; y0?: number; color?: string; tex?: BrushKind;
  openings?: Opening[]; joints?: JointOpts; seed?: number; edge?: number; noClouds?: boolean; shadow?: boolean}> =
  ({a, b, h, t = 0.45, y0 = 0, color = K.lime, tex = 'stone', openings = [], joints, seed = 1, edge, noClouds, shadow = true}) => {
    const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), th = -Math.atan2(dz, dx);
    const key = JSON.stringify([L, h, t, openings, joints, seed]);
    const {geo, pts} = useMemo(() => {
      const s = new THREE.Shape();
      const doors = openings.filter((o) => !(o.y ?? 0)).sort((p, q) => p.at - q.at);
      s.moveTo(0, 0);
      for (const o of doors) {
        const x0 = o.at - o.w / 2, x1 = o.at + o.w / 2;
        s.lineTo(x0, 0);
        if (o.arch) { s.lineTo(x0, o.h - o.w / 2); s.absarc(o.at, o.h - o.w / 2, o.w / 2, Math.PI, 0, true); } else { s.lineTo(x0, o.h); s.lineTo(x1, o.h); }
        s.lineTo(x1, 0);
      }
      s.lineTo(L, 0); s.lineTo(L, h); s.lineTo(0, h); s.closePath();
      for (const o of openings.filter((q) => (q.y ?? 0) > 0)) {
        const x0 = o.at - o.w / 2, x1 = o.at + o.w / 2, yb = o.y!, p = new THREE.Path();
        p.moveTo(x0, yb);
        if (o.arch) { p.lineTo(x0, yb + o.h - o.w / 2); p.absarc(o.at, yb + o.h - o.w / 2, o.w / 2, Math.PI, 0, true); } else { p.lineTo(x0, yb + o.h); p.lineTo(x1, yb + o.h); }
        p.lineTo(x1, yb); p.closePath();
        s.holes.push(p);
      }
      const g = new THREE.ExtrudeGeometry(s, {depth: t, bevelEnabled: false, curveSegments: 10});
      g.translate(0, 0, -t / 2);
      const zf = t / 2 + 0.012;
      return {geo: g, pts: joints ? [...jointPoints(L, h, zf, joints, openings, seed), ...jointPoints(L, h, -zf, joints, openings, seed + 9)] : []};
    }, [key]);   // eslint-disable-line react-hooks/exhaustive-deps
    return (
      <group position={[a[0], y0, a[1]]} rotation={[0, th, 0]}>
        <mesh geometry={geo} castShadow={shadow} receiveShadow>
          <PaintedMat color={color} tex={tex} noClouds={noClouds} />
          <Ink w={edge} />
        </mesh>
        {pts.length > 0 && <Line points={pts} segments worldUnits lineWidth={joints!.w ?? 0.014} color={joints!.color ?? shade(color, 0.62)} transparent opacity={joints!.opacity ?? 0.6} />}
        {openings.filter((o) => o.fill).map((o, i) => (
          <mesh key={i} position={[o.at, (o.y ?? 0) + o.h / 2, 0]}><boxGeometry args={[o.w + 0.04, o.h + 0.04, 0.03]} /><meshBasicMaterial color={o.fill} /></mesh>
        ))}
      </group>
    );
  };

/** A stone floor: one slab with its paving joints drawn (staggered rows). `size` = one flagstone [along x, along z]. */
export const Paving: React.FC<{x0: number; x1: number; z0: number; z1: number; y?: number; th?: number; size?: [number, number]; color?: string; tex?: BrushKind; seed?: number; joints?: boolean; jointColor?: string; noClouds?: boolean}> =
  ({x0, x1, z0, z1, y = 0, th = 0.2, size = [1.1, 0.8], color = K.lime, tex = 'stone', seed = 1, joints = true, jointColor, noClouds}) => {
    const pts = useMemo(() => {
      const p: [number, number, number][] = [], yy = y + 0.012;
      if (!joints) return p;
      const rows = Math.max(1, Math.round((z1 - z0) / size[1])), dz = (z1 - z0) / rows;
      for (let r = 0; r <= rows; r++) { const z = z0 + r * dz; if (r > 0 && r < rows) p.push([x0, yy, z], [x1, yy, z]); }
      for (let r = 0; r < rows; r++) {
        let x = x0 + (r % 2 ? size[0] * 0.5 : 0) + rnd(seed, r, 1) * size[0] * 0.3;
        for (let i = 0; x < x1 - 0.2; i++) { if (x > x0 + 0.2) p.push([x, yy, z0 + r * dz], [x, yy, z0 + (r + 1) * dz]); x += size[0] * (0.75 + rnd(seed, r, i + 2) * 0.55); }
      }
      return p;
    }, [x0, x1, z0, z1, y, size[0], size[1], seed, joints]);   // eslint-disable-line react-hooks/exhaustive-deps
    return (
      <group>
        <mesh position={[(x0 + x1) / 2, y - th / 2, (z0 + z1) / 2]} receiveShadow>
          <boxGeometry args={[x1 - x0, th, z1 - z0]} /><PaintedMat color={color} tex={tex} noClouds={noClouds} groundAO={0} />
        </mesh>
        {pts.length > 0 && <Line points={pts} segments worldUnits lineWidth={0.016} color={jointColor ?? shade(color, 0.6)} transparent opacity={0.55} />}
      </group>
    );
  };

/** A packed-earth or bare-rock floor (no joints). */
export const Ground: React.FC<{x0: number; x1: number; z0: number; z1: number; y?: number; color?: string; tex?: BrushKind; noClouds?: boolean}> =
  ({x0, x1, z0, z1, y = 0, color = K.earth, tex = 'mud', noClouds}) => (
    <mesh position={[(x0 + x1) / 2, y - 0.1, (z0 + z1) / 2]} receiveShadow><boxGeometry args={[x1 - x0, 0.2, z1 - z0]} /><PaintedMat color={color} tex={tex} noClouds={noClouds} groundAO={0} /></mesh>
  );

/** Round roof beams laid side by side across a room, `along` the given axis, between the two limits of the other axis. */
export const Beams: React.FC<{x0: number; x1: number; z0: number; z1: number; y: number; n: number; r?: number; along?: 'x' | 'z'; color?: string; /** false inside a room: ceiling beams must not stripe the walls with shadow */ shadow?: boolean}> =
  ({x0, x1, z0, z1, y, n, r = 0.08, along = 'x', color = K.woodD, shadow = true}) => (
    <group>{Array.from({length: n}).map((_, i) => {
      const k = (i + 0.5) / n;
      return along === 'x'
        ? <InkCylinder key={i} pos={[(x0 + x1) / 2, y, z0 + (z1 - z0) * k]} rot={[0, 0, Math.PI / 2]} r={r * (0.9 + rnd(7, i) * 0.25)} h={x1 - x0} seg={8} color={color} kind="painted" tex="wood" edge={2} shadow={shadow} />
        : <InkCylinder key={i} pos={[x0 + (x1 - x0) * k, y, (z0 + z1) / 2]} rot={[Math.PI / 2, 0, 0]} r={r * (0.9 + rnd(7, i) * 0.25)} h={z1 - z0} seg={8} color={color} kind="painted" tex="wood" edge={2} shadow={shadow} />;
    })}</group>
  );

/** A flat roof as it was built: beams, then reeds and brushwood, then packed clay rolled flat; a low parapet (Deuteronomy
    22:8). `y` = the underside of the beams. Seen from below you get the beams; from above the clay and the parapet. */
export const FlatRoof: React.FC<{x0: number; x1: number; z0: number; z1: number; y: number; beams?: number; along?: 'x' | 'z'; parapet?: number; over?: number; color?: string; wall?: string}> =
  ({x0, x1, z0, z1, y, beams = 7, along = 'x', parapet = 0.45, over = 0.12, color = K.mud, wall = K.plaster}) => (
    <group>
      {beams > 0 && <Beams x0={x0 - over} x1={x1 + over} z0={z0} z1={z1} y={y + 0.08} n={beams} along={along} />}
      <InkBox pos={[(x0 + x1) / 2, y + 0.3, (z0 + z1) / 2]} size={[x1 - x0 + over * 2, 0.26, z1 - z0 + over * 2]} color={color} kind="painted" tex="mud" edge={3} />
      {parapet > 0 && [[x0 - over + 0.1, (z0 + z1) / 2, 0.2, z1 - z0 + over * 2], [x1 + over - 0.1, (z0 + z1) / 2, 0.2, z1 - z0 + over * 2],
        [(x0 + x1) / 2, z0 - over + 0.1, x1 - x0 + over * 2, 0.2], [(x0 + x1) / 2, z1 + over - 0.1, x1 - x0 + over * 2, 0.2]].map(([px, pz, sx, sz], i) => (
        <InkBox key={i} pos={[px, y + 0.43 + parapet / 2, pz]} size={[sx, parapet, sz]} color={wall} kind="painted" tex="plaster" edge={3} />
      ))}
    </group>
  );

/** A plank door on pivots (no hinges of the modern kind): `pos` = the pivot at floor level, `open` = radians it has swung
    (positive swings toward +z when the door runs along +x). Battens, a wooden bolt, a pull ring. */
export const DoorLeaf: React.FC<{pos: V3; w: number; h: number; rotY?: number; open?: number; color?: string; th?: number}> = ({pos, w, h, rotY = 0, open = 0, color = K.wood, th = 0.06}) => (
  <group position={pos} rotation={[0, rotY + open, 0]}>
    <InkBox pos={[w / 2, h / 2, 0]} size={[w, h, th]} color={color} kind="painted" tex="wood" edge={3} />
    {[0.18, 0.5, 0.82].map((k) => <InkBox key={k} pos={[w / 2, h * k, th / 2 + 0.02]} size={[w * 0.94, 0.09, 0.03]} color={shade(color, 0.8)} kind="painted" tex="wood" edge={2} />)}
    {[0.33, 0.66].map((k) => <mesh key={k} position={[w * k, h / 2, th / 2 + 0.004]}><boxGeometry args={[0.012, h * 0.96, 0.004]} /><meshBasicMaterial color={shade(color, 0.55)} /></mesh>)}
    <InkBox pos={[w * 0.78, h * 0.5, th / 2 + 0.05]} size={[0.3, 0.06, 0.04]} color={shade(color, 0.7)} kind="painted" tex="wood" edge={2} />
    <InkCylinder pos={[0, h / 2, 0]} r={0.035} h={h + 0.08} seg={8} color={shade(color, 0.75)} kind="painted" tex="wood" edge={2} />
  </group>
);

/* --------------------------------------------------------------------------------------------- turned and thrown things */
/** A shape turned on a wheel or a lathe: `profile` = [radius, height] pairs from the foot up. Drawn with a silhouette ink line. */
export const Lathe: React.FC<{pos?: V3; rot?: V3; profile: [number, number][]; s?: number; color: string; tex?: BrushKind; seg?: number; hull?: number; vivid?: boolean}> =
  ({pos = [0, 0, 0], rot = [0, 0, 0], profile, s = 1, color, tex = 'plaster', seg = 18, hull = 0.014, vivid}) => {
    const geo = useMemo(() => {
      const g = new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(Math.max(0.0001, r), y)), seg);
      g.computeVertexNormals();
      return g;
    }, [JSON.stringify(profile), seg]);   // eslint-disable-line react-hooks/exhaustive-deps
    return (
      <group position={pos} rotation={rot} scale={s}>
        <mesh geometry={geo} castShadow receiveShadow><PaintedMat color={color} tex={tex} side={THREE.DoubleSide} vivid={vivid} groundAO={0.25} /></mesh>
        <InkHull geometry={geo} w={hull / s} />
      </group>
    );
  };
export type VesselKind = 'storage' | 'water' | 'amphora' | 'cookpot' | 'stoneJar' | 'bowl' | 'cup' | 'juglet' | 'basket' | 'basin';
const VESSELS: Record<VesselKind, {p: [number, number][]; color: string; tex: BrushKind; handles?: [number, number, number]}> = {
  /* the bag-shaped Judean storage jar: about 55 cm, widest low down, a short neck, two small loop handles on the shoulder */
  storage: {p: [[0, 0], [0.13, 0], [0.2, 0.07], [0.225, 0.24], [0.21, 0.42], [0.14, 0.52], [0.065, 0.55], [0.062, 0.6], [0.08, 0.62]], color: K.clay, tex: 'plaster', handles: [0.17, 0.47, 0.045]},
  /* a water jar carried on the head or shoulder: rounder, with a wider mouth */
  water: {p: [[0, 0], [0.08, 0], [0.16, 0.08], [0.19, 0.2], [0.16, 0.33], [0.08, 0.4], [0.07, 0.44], [0.095, 0.47]], color: K.clayL, tex: 'plaster', handles: [0.13, 0.36, 0.04]},
  /* a transport amphora (wine, oil, fish sauce): tall, a pointed toe, so it LEANS on a wall or stands in a ring */
  amphora: {p: [[0, 0], [0.025, 0.02], [0.06, 0.12], [0.15, 0.36], [0.16, 0.56], [0.12, 0.7], [0.055, 0.76], [0.05, 0.9], [0.065, 0.93]], color: K.clayD, tex: 'plaster', handles: [0.09, 0.8, 0.06]},
  cookpot: {p: [[0, 0], [0.06, 0], [0.13, 0.05], [0.15, 0.12], [0.12, 0.19], [0.09, 0.21], [0.1, 0.24]], color: K.soot, tex: 'mud', handles: [0.11, 0.2, 0.03]},
  /* the big stone jar of John 2:6: limestone turned on a lathe (stone does not become unclean), 65-80 cm, on a foot */
  stoneJar: {p: [[0, 0], [0.15, 0], [0.16, 0.035], [0.09, 0.09], [0.1, 0.14], [0.23, 0.3], [0.265, 0.5], [0.24, 0.66], [0.21, 0.7], [0.225, 0.74], [0.2, 0.76]], color: K.chalk, tex: 'stone'},
  bowl: {p: [[0, 0], [0.04, 0], [0.085, 0.03], [0.1, 0.06]], color: K.clayL, tex: 'plaster'},
  cup: {p: [[0, 0], [0.028, 0], [0.036, 0.04], [0.04, 0.075]], color: K.clay, tex: 'plaster'},
  juglet: {p: [[0, 0], [0.03, 0], [0.055, 0.04], [0.05, 0.09], [0.02, 0.12], [0.02, 0.15], [0.03, 0.16]], color: K.clayD, tex: 'plaster', handles: [0.035, 0.13, 0.025]},
  basket: {p: [[0, 0], [0.16, 0], [0.2, 0.1], [0.23, 0.24], [0.24, 0.26]], color: K.reed, tex: 'sand'},
  basin: {p: [[0, 0], [0.16, 0], [0.24, 0.05], [0.28, 0.12], [0.3, 0.14]], color: K.clayL, tex: 'plaster'},
};
/** A period vessel standing on the floor at `pos` (its foot). `tilt` leans it (an amphora against a wall). */
export const Vessel: React.FC<{kind: VesselKind; pos: V3; s?: number; rotY?: number; tilt?: number; color?: string}> = ({kind, pos, s = 1, rotY = 0, tilt = 0, color}) => {
  const v = VESSELS[kind], c = color ?? v.color;
  return (
    <group position={pos} rotation={[0, rotY, tilt]}>
      <Lathe profile={v.p} s={s} color={c} tex={v.tex} />
      {v.handles && [-1, 1].map((sd) => (
        <mesh key={sd} position={[sd * v.handles![0] * s, v.handles![1] * s, 0]} rotation={[0, 0, sd > 0 ? -Math.PI / 2 : Math.PI / 2]} castShadow>
          <torusGeometry args={[v.handles![2] * s, 0.012 * s, 6, 10, Math.PI]} /><PaintedMat color={shade(c, 0.9)} tex="plaster" />
        </mesh>
      ))}
    </group>
  );
};

/* ------------------------------------------------------------------------------------------------------ light and fire */
const glowTex = (() => {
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
/** A soft pool of warm light lying ON a surface (a floor: default; a wall: give `rot`). The painted material has one key
    light, so a lamp's own light is added like this: brightest by the lamp, gone within `r` metres. Never a hard disc. */
export const LightPool: React.FC<{pos: V3; r: number; color?: string; amt?: number; rot?: V3; /** draw it over an UNEVEN surface (living rock): it is not cut where the rock bulges through it. Hide it in views from the other side of that wall. */ through?: boolean}> = ({pos, r, color = '#FFB45E', amt = 0.5, rot = [-Math.PI / 2, 0, 0], through = false}) => (
  <mesh position={pos} rotation={rot} renderOrder={3}>
    <planeGeometry args={[r * 2, r * 2]} />
    <meshBasicMaterial map={glowTex()} color={color} transparent opacity={amt} depthWrite={false} depthTest={!through} blending={THREE.AdditiveBlending} toneMapped={false} />
  </mesh>
);
/** A small flame (lamp wick, taper): a bright teardrop that leans and flickers, with a soft glow round it. `s` = height in m. */
export const Flame: React.FC<{pos: V3; t: number; seed?: number; s?: number; glow?: number}> = ({pos, t, seed = 1, s = 0.045, glow = 1}) => {
  const f = flameFlicker(t, seed, 1), k = 0.5 + (f.bright - 1) * 2.5;
  const lean = (f.lean * Math.PI) / 180 * 1.6, hgt = s * f.sy;
  return (
    <group position={pos}>
      <mesh position={[lean * hgt * 0.4, hgt * 0.5, 0]} rotation={[0, 0, -lean]} scale={[0.36, 1, 0.36]} renderOrder={5}>
        <sphereGeometry args={[hgt * 0.5, 8, 8]} /><meshBasicMaterial color="#FFE9A8" toneMapped={false} />
      </mesh>
      <mesh position={[lean * hgt * 0.3, hgt * 0.34, 0]} scale={[0.6, 1, 0.6]} renderOrder={4}>
        <sphereGeometry args={[hgt * 0.56, 8, 8]} /><meshBasicMaterial color="#FF9A3A" transparent opacity={0.55} depthWrite={false} toneMapped={false} />
      </mesh>
      {/* the glow: one soft picture that always faces the camera (stacked balls showed as rings) */}
      <sprite position={[0, hgt * 0.5, 0]} scale={[hgt * 16, hgt * 16, 1]} renderOrder={6}>
        <spriteMaterial map={glowTex()} color="#FFB050" transparent opacity={0.5 * glow * (0.85 + 0.3 * (k - 0.5))} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </sprite>
    </group>
  );
};
/** The everyday lamp of Jesus' time: a small round wheel-made clay body (about 9 cm) with a short splayed nozzle. The flame
    sits AT THE NOZZLE (the wick end), never in the middle. `rotY` turns the nozzle. */
export const OilLamp: React.FC<{pos: V3; rotY?: number; t: number; lit?: boolean; seed?: number; s?: number}> = ({pos, rotY = 0, t, lit = true, seed = 1, s = 1}) => (
  <group position={pos} rotation={[0, rotY, 0]} scale={s}>
    <Lathe profile={[[0, 0], [0.03, 0], [0.042, 0.012], [0.04, 0.026], [0.014, 0.034], [0.012, 0.03]]} color={K.clayL} seg={12} hull={0.006} />
    <mesh position={[0.05, 0.018, 0]} rotation={[0, 0, -0.12]} castShadow><boxGeometry args={[0.045, 0.018, 0.03]} /><PaintedMat color={K.clayL} tex="plaster" /><Ink w={2} /></mesh>
    <mesh position={[0.068, 0.026, 0]}><boxGeometry args={[0.014, 0.006, 0.014]} /><meshBasicMaterial color="#1A1410" /></mesh>
    {lit && <Flame pos={[0.068, 0.028, 0]} t={t} seed={seed} />}
  </group>
);
/** A lampstand (Matthew 5:15): a turned post on a foot with a small dish on top for the lamp. About 1 m for a floor stand. */
export const LampStand: React.FC<{pos: V3; h?: number; t: number; lit?: boolean; seed?: number; color?: string}> = ({pos, h = 1.0, t, lit = true, seed = 3, color = K.bronze}) => (
  <group position={pos}>
    <Lathe profile={[[0, 0], [0.12, 0], [0.13, 0.02], [0.05, 0.05], [0.022, 0.09], [0.02, h * 0.45], [0.034, h * 0.47], [0.02, h * 0.5], [0.02, h - 0.05], [0.07, h - 0.015], [0.075, h]]} color={color} tex="wood" seg={12} hull={0.008} />
    <OilLamp pos={[0, h, 0]} t={t} lit={lit} seed={seed} rotY={0.6} />
  </group>
);

/* -------------------------------------------------------------------------------------------------------- furnishings */
/** A woven reed or rush mat lying on the floor (people sat and slept on these). */
export const ReedMat: React.FC<{pos: V3; size: [number, number]; rotY?: number; color?: string}> = ({pos, size, rotY = 0, color = K.reed}) => {
  const pts = useMemo(() => {
    const p: [number, number, number][] = [], n = Math.max(3, Math.round(size[1] / 0.09));
    for (let i = 1; i < n; i++) { const z = -size[1] / 2 + (size[1] * i) / n; p.push([-size[0] / 2 + 0.02, 0.032, z], [size[0] / 2 - 0.02, 0.032, z]); }
    return p;
  }, [size[0], size[1]]);   // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <InkBox pos={[0, 0.012, 0]} size={[size[0], 0.024, size[1]]} color={color} kind="painted" tex="sand" edge={2} />
      <Line points={pts} segments worldUnits lineWidth={0.008} color={shade(color, 0.68)} transparent opacity={0.6} />
    </group>
  );
};
/** A stone or plastered bench built against a wall. */
export const Bench: React.FC<{pos: V3; size: V3; color?: string; tex?: BrushKind; rotY?: number}> = ({pos, size, color = K.limeD, tex = 'stone', rotY = 0}) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <InkBox pos={[0, size[1] / 2, 0]} size={size} color={color} kind="painted" tex={tex} edge={3} />
    <InkBox pos={[0, size[1] + 0.02, 0]} size={[size[0] + 0.04, 0.04, size[2] + 0.04]} color={shade(color, 1.06)} kind="painted" tex={tex} edge={2} />
  </group>
);
/** A low wooden table (about knee height or lower: people sat on the floor or reclined). Round if `round`. */
export const LowTable: React.FC<{pos: V3; size: [number, number]; h?: number; round?: boolean; color?: string; rotY?: number}> = ({pos, size, h = 0.3, round, color = K.wood, rotY = 0}) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    {round ? <Lathe pos={[0, h - 0.05, 0]} profile={[[size[0] / 2 - 0.012, 0], [size[0] / 2, 0.012], [size[0] / 2, 0.04], [size[0] / 2 - 0.012, 0.05], [0.001, 0.05]]} color={color} tex="wood" seg={24} hull={0.008} />
      : <InkBox pos={[0, h - 0.025, 0]} size={[size[0], 0.05, size[1]]} color={color} kind="painted" tex="wood" edge={3} />}
    {[[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([sx, sz], i) => (
      <InkBox key={i} pos={[sx * (size[0] / 2 - 0.09) * (round ? 0.68 : 1), (h - 0.05) / 2, sz * ((round ? size[0] : size[1]) / 2 - 0.09) * (round ? 0.68 : 1)]} size={[0.06, h - 0.05, 0.06]} color={shade(color, 0.8)} kind="painted" tex="wood" edge={2} />
    ))}
  </group>
);
/** A dining couch for reclining: a low frame, a mattress, a bolster at the head end (+x). People lay on the left elbow. */
export const Couch: React.FC<{pos: V3; len?: number; w?: number; rotY?: number; cloth?: string}> = ({pos, len = 1.9, w = 0.75, rotY = 0, cloth = K.wool}) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <InkBox pos={[0, 0.14, 0]} size={[len, 0.1, w]} color={K.woodD} kind="painted" tex="wood" edge={3} />
    {[[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([sx, sz], i) => <InkBox key={i} pos={[sx * (len / 2 - 0.07), 0.045, sz * (w / 2 - 0.07)]} size={[0.08, 0.09, 0.08]} color={K.woodD} kind="painted" tex="wood" edge={2} />)}
    <InkBox pos={[0, 0.245, 0]} size={[len - 0.06, 0.11, w - 0.04]} color={cloth} kind="painted" tex="plaster" edge={3} />
    <InkCylinder pos={[len / 2 - 0.2, 0.37, 0]} rot={[Math.PI / 2, 0, 0]} r={0.1} h={w - 0.12} seg={12} color={shade(cloth, 1.2)} kind="painted" tex="plaster" edge={2} />
  </group>
);
/** A wooden chest with a lid. */
export const Chest: React.FC<{pos: V3; size?: V3; rotY?: number}> = ({pos, size = [0.7, 0.45, 0.42], rotY = 0}) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <InkBox pos={[0, size[1] / 2, 0]} size={size} color={K.wood} kind="painted" tex="wood" edge={3} />
    <InkBox pos={[0, size[1] + 0.025, 0]} size={[size[0] + 0.04, 0.05, size[2] + 0.04]} color={K.woodD} kind="painted" tex="wood" edge={3} />
  </group>
);
/** A three-legged stool or a small square one. */
export const Stool: React.FC<{pos: V3; h?: number}> = ({pos, h = 0.36}) => (
  <group position={pos}>
    <InkCylinder pos={[0, h - 0.02, 0]} r={0.17} h={0.04} seg={14} color={K.wood} kind="painted" tex="wood" edge={3} />
    {[0, 2.1, 4.2].map((a) => <InkCylinder key={a} pos={[Math.cos(a) * 0.11, (h - 0.04) / 2, Math.sin(a) * 0.11]} rot={[Math.sin(a) * 0.16, 0, -Math.cos(a) * 0.16]} r={0.022} h={h - 0.03} seg={6} color={K.woodD} kind="painted" tex="wood" edge={2} />)}
  </group>
);
/** A ladder leaning on a wall: `foot` on the ground, `top` where it rests. */
export const Ladder: React.FC<{foot: V3; top: V3; w?: number}> = ({foot, top, w = 0.42}) => {
  const d = new THREE.Vector3(top[0] - foot[0], top[1] - foot[1], top[2] - foot[2]), L = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  const side = new THREE.Vector3(d.z, 0, -d.x).normalize().multiplyScalar(w / 2), n = Math.floor(L / 0.3);
  return (
    <group>
      {[-1, 1].map((s) => <mesh key={s} position={[foot[0] + d.x / 2 + side.x * s, foot[1] + d.y / 2, foot[2] + d.z / 2 + side.z * s]} quaternion={q} castShadow><cylinderGeometry args={[0.028, 0.032, L, 7]} /><PaintedMat color={K.woodL} tex="wood" /><Ink w={2} /></mesh>)}
      {Array.from({length: n}).map((_, i) => { const k = (i + 0.7) / (n + 0.4); return (
        <mesh key={i} position={[foot[0] + d.x * k, foot[1] + d.y * k, foot[2] + d.z * k]} rotation={[0, Math.atan2(side.x, side.z), Math.PI / 2]}><cylinderGeometry args={[0.018, 0.018, w + 0.06, 6]} /><PaintedMat color={K.wood} tex="wood" /><Ink w={2} /></mesh>
      ); })}
    </group>
  );
};
/** Small loose things on a floor so it is not bare: straws, pebbles, chips. Seeded, never on the paths given in `avoid`. */
export const Scatter: React.FC<{x0: number; x1: number; z0: number; z1: number; y?: number; n: number; seed: number; kind?: 'straw' | 'pebble' | 'chip'; avoid?: (x: number, z: number) => boolean}> =
  ({x0, x1, z0, z1, y = 0, n, seed, kind = 'straw', avoid}) => (
    <group>{Array.from({length: n}).map((_, i) => {
      const x = x0 + rnd(seed, i, 1) * (x1 - x0), z = z0 + rnd(seed, i, 2) * (z1 - z0), a = rnd(seed, i, 3) * Math.PI;
      if (avoid?.(x, z)) return null;
      const sz: V3 = kind === 'straw' ? [0.16 + rnd(seed, i, 4) * 0.2, 0.01, 0.014] : kind === 'pebble' ? [0.05 + rnd(seed, i, 4) * 0.07, 0.03, 0.05 + rnd(seed, i, 5) * 0.05] : [0.07, 0.012, 0.035];
      if (kind === 'pebble') return <mesh key={i} position={[x, y + sz[1] * 0.3, z]} rotation={[0, a, 0]} scale={[sz[0] / 2, sz[1] / 2, sz[2] / 2]}><sphereGeometry args={[1, 8, 6]} /><PaintedMat color={rnd(seed, i, 6) > 0.5 ? K.fieldD : K.field} /></mesh>;
      return <mesh key={i} position={[x, y + sz[1] / 2 + 0.002, z]} rotation={[0, a, 0]}><boxGeometry args={sz} /><PaintedMat color={kind === 'straw' ? K.straw : K.woodL} /></mesh>;
    })}</group>
  );

/* ------------------------------------------------------------------------------------------------------------ columns */
export type Order = 'plain' | 'doric' | 'corinthian';
/** A stone column that stands on a base and carries a capital (never a bare cylinder into the floor). `h` = total height. */
export const Col: React.FC<{pos: V3; h: number; r?: number; order?: Order; color?: string; tex?: BrushKind; drums?: boolean}> = ({pos, h, r = h / 16, order = 'doric', color = K.lime, tex = 'stone', drums = true}) => {
  const capH = order === 'corinthian' ? r * 2.3 : r * 1.0, baseH = order === 'plain' ? r * 0.5 : r * 1.0, sh = h - capH - baseH;
  const shaft: [number, number][] = [[r, 0], [r * 1.0, sh * 0.33], [r * 0.93, sh * 0.7], [r * 0.85, sh]];
  const cap: [number, number][] = order === 'corinthian'
    ? [[r * 0.86, 0], [r * 0.95, capH * 0.08], [r * 0.9, capH * 0.3], [r * 1.12, capH * 0.5], [r * 1.0, capH * 0.62], [r * 1.38, capH * 0.86], [r * 1.42, capH * 0.9]]
    : [[r * 0.85, 0], [r * 0.9, capH * 0.15], [r * 1.25, capH * 0.6], [r * 1.25, capH * 0.62]];
  const rings = useMemo(() => {
    const p: [number, number, number][] = [];
    if (!drums) return p;
    const n = Math.max(2, Math.round(sh / (r * 3.2)));
    for (let i = 1; i < n; i++) { const y = baseH + (sh * i) / n, rr = r * (1 - 0.15 * (i / n)) + 0.012; for (let a = 0; a < 16; a++) p.push([Math.cos(a / 16 * 6.2832) * rr, y, Math.sin(a / 16 * 6.2832) * rr], [Math.cos((a + 1) / 16 * 6.2832) * rr, y, Math.sin((a + 1) / 16 * 6.2832) * rr]); }
    return p;
  }, [sh, r, baseH, drums]);
  return (
    <group position={pos}>
      <InkBox pos={[0, baseH * 0.22, 0]} size={[r * 2.9, baseH * 0.44, r * 2.9]} color={shade(color, 0.94)} kind="painted" tex={tex} edge={3} />
      <Lathe pos={[0, baseH * 0.44, 0]} profile={[[r * 1.3, 0], [r * 1.36, baseH * 0.16], [r * 1.1, baseH * 0.32], [r * 1.18, baseH * 0.44], [r, baseH * 0.56]]} color={color} tex={tex} seg={16} />
      <Lathe pos={[0, baseH, 0]} profile={shaft} color={color} tex={tex} seg={18} hull={0.02} />
      {rings.length > 0 && <Line points={rings} segments worldUnits lineWidth={0.012} color={shade(color, 0.62)} transparent opacity={0.5} />}
      <Lathe pos={[0, baseH + sh, 0]} profile={cap} color={shade(color, 1.03)} tex={tex} seg={16} />
      <InkBox pos={[0, h - capH * 0.07, 0]} size={[r * 2.9, capH * 0.14, r * 2.9]} color={color} kind="painted" tex={tex} edge={3} />
    </group>
  );
};
/** A row of columns from `a` to `b` (floor plan) carrying a stone beam. `n` columns, ends included. */
export const Colonnade: React.FC<{a: [number, number]; b: [number, number]; n: number; h: number; r?: number; order?: Order; color?: string; y0?: number; beam?: number; skip?: number[]}> =
  ({a, b, n, h, r, order = 'doric', color = K.lime, y0 = 0, beam = 0.5, skip = []}) => {
    const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), th = -Math.atan2(dz, dx), rr = r ?? h / 16;
    return (
      <group>
        {Array.from({length: n}).map((_, i) => skip.includes(i) ? null : <Col key={i} pos={[a[0] + (dx * i) / (n - 1), y0, a[1] + (dz * i) / (n - 1)]} h={h} r={rr} order={order} color={color} />)}
        {beam > 0 && <group position={[(a[0] + b[0]) / 2, y0 + h, (a[1] + b[1]) / 2]} rotation={[0, th, 0]}>
          <InkBox pos={[0, beam * 0.3, 0]} size={[L + rr * 3, beam * 0.6, rr * 2.5]} color={color} kind="painted" tex="stone" edge={3} />
          <InkBox pos={[0, beam * 0.8, 0]} size={[L + rr * 3.4, beam * 0.4, rr * 3.1]} color={shade(color, 0.95)} kind="painted" tex="stone" edge={3} />
        </group>}
      </group>
    );
  };

/** A flat card of one colour with no outline (what is seen through a doorway that is not built; a sky-coloured gap). */
export const Card: React.FC<{pos: V3; size: [number, number]; rot?: V3; color: string}> = ({pos, size, rot = [0, 0, 0], color}) => (
  <mesh position={pos} rotation={rot}><planeGeometry args={size} /><meshBasicMaterial color={color} side={THREE.DoubleSide} toneMapped={false} /></mesh>
);

/* ---------------------------------------------------------------------------------------------------------- living rock */
/** A face of living rock (a cave wall, a quarry face) from `a` to `b` on the floor plan: an uneven surface that can lean
    in toward the top (`lean`, metres), with the limestone's level beds drawn as lines. The rock faces, bulges and leans toward the
    RIGHT-hand side as you walk from a to b (give the ends in the order that puts the viewer on your right). Smooth, never faceted. */
export type RockHole = {/** centre along the wall (m from a) */ at: number; w: number; /** height of the opening above its foot */ h: number; /** height of its foot above the wall's foot */ y?: number; seed?: number};
/** is the point (u, v) of a rock wall inside its opening? (an uneven arch; > 1 = outside) */
const holeG = (H: RockHole, u: number, v: number) => {
  const yb = H.y ?? 0, du = u - H.at, dv = v - yb;
  if (dv < -0.001) return 9;
  const n = 1 + 0.26 * (fbm(Math.atan2(dv, du) * 1.6 + 7, (H.seed ?? 1) * 3.3, H.seed ?? 1, 3) - 0.5);
  return Math.pow(Math.abs(du) / ((H.w / 2) * n), 2) + Math.pow(Math.max(0, dv) / (H.h * n), 2.6);
};
export const RockSheet: React.FC<{a: [number, number]; b: [number, number]; h: number; y0?: number; amp?: number; lean?: number; seed?: number; color?: string; beds?: number; res?: number; side?: 1 | -1; lineColor?: string;
  /** an uneven arched opening through the rock (a cave mouth) */ hole?: RockHole; shadow?: boolean}> =
  ({a, b, h, y0 = 0, amp = 0.22, lean = 0, seed = 1, color = '#BDB194', beds = 4, res = 0.2, side = 1, lineColor, hole, shadow = false}) => {
    const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), th = -Math.atan2(dz, dx);
    const {geo, pts} = useMemo(() => {
      const nx = Math.max(2, Math.ceil(L / res)), ny = Math.max(2, Math.ceil(h / res)), pos: number[] = [], idx: number[] = [];
      const bedH = h / (beds + 0.5);
      const d = (u: number, v: number) => side * ((fbm(u * 0.8 + seed * 3.1, v * 0.8, seed, 4) - 0.5) * 2 * amp + lean * Math.pow(v / h, 2) + 0.07 * (((v / bedH) % 1) - 0.5) * (beds > 0 ? 1 : 0)
        + (fbm(u * 3 + seed, v * 3, seed + 5, 2) - 0.5) * amp * 0.25);
      const uv: [number, number][] = [], inside: boolean[] = [];
      for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = (i / nx) * L, v = (j / ny) * h; uv.push([u, v]); inside.push(!!hole && holeG(hole, u, v) < 1); }
      const used = new Set<number>();
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const p = j * (nx + 1) + i;
        for (const tri of [[p, p + 1, p + nx + 1], [p + 1, p + nx + 2, p + nx + 1]]) { if (tri.every((q) => inside[q])) continue; idx.push(...tri); tri.forEach((q) => used.add(q)); }
      }
      if (hole) for (const q of used) if (inside[q]) {              // pull the rim of the opening onto its true curve (a smooth edge, not steps)
        const c: [number, number] = [hole.at, hole.y ?? 0], [u, v] = uv[q];
        let lo = 1, hi = 8;
        for (let k = 0; k < 18; k++) { const m = (lo + hi) / 2; if (holeG(hole, c[0] + (u - c[0]) * m, c[1] + (v - c[1]) * m) < 1) lo = m; else hi = m; }
        uv[q] = [c[0] + (u - c[0]) * hi, Math.max(c[1], c[1] + (v - c[1]) * hi)];
      }
      for (const [u, v] of uv) pos.push(u, v, d(u, v));
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      const line: [number, number, number][] = [];
      for (let k = 1; k <= beds; k++) {
        const n = Math.ceil(L / 0.3);
        for (let i = 0; i < n; i++) {
          if (rnd(seed, k, i) < 0.22) continue;                       // beds break and start again
          const u0 = (i / n) * L, u1 = ((i + 1) / n) * L, w = (uu: number) => k * bedH + (fbm(uu * 0.5 + k, seed, seed + 2, 2) - 0.5) * 0.16;
          if (hole && (holeG(hole, u0, w(u0)) < 1.25 || holeG(hole, u1, w(u1)) < 1.25)) continue;
          line.push([u0, w(u0), d(u0, w(u0)) + side * 0.02], [u1, w(u1), d(u1, w(u1)) + side * 0.02]);
        }
      }
      return {geo: g, pts: line};
    }, [L, h, amp, lean, seed, beds, res, side, JSON.stringify(hole)]);   // eslint-disable-line react-hooks/exhaustive-deps
    return (
      <group position={[a[0], y0, a[1]]} rotation={[0, th, 0]}>
        <mesh geometry={geo} receiveShadow castShadow={shadow}><PaintedMat color={color} tex="rock" side={THREE.DoubleSide} noClouds groundAO={0.6} aoHeight={0.9} /></mesh>
        {pts.length > 0 && <Line points={pts} segments worldUnits lineWidth={0.02} color={lineColor ?? shade(color, 0.55)} transparent opacity={0.55} />}
      </group>
    );
  };
/** The rock roof of a cave: uneven, hanging lower toward the walls (`droop`, metres). */
export const RockRoof: React.FC<{x0: number; x1: number; z0: number; z1: number; y: number; amp?: number; droop?: number; seed?: number; color?: string; res?: number}> =
  ({x0, x1, z0, z1, y, amp = 0.2, droop = 0.5, seed = 1, color = '#9C9078', res = 0.25}) => {
    const geo = useMemo(() => {
      const nx = Math.ceil((x1 - x0) / res), nz = Math.ceil((z1 - z0) / res), pos: number[] = [], idx: number[] = [];
      for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
        const x = x0 + ((x1 - x0) * i) / nx, z = z0 + ((z1 - z0) * j) / nz, e = Math.pow(Math.abs((x - (x0 + x1) / 2) / ((x1 - x0) / 2)), 2.2);
        pos.push(x, y - e * droop + (fbm(x * 0.9 + seed, z * 0.9, seed, 4) - 0.5) * 2 * amp, z);
      }
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const p = j * (nx + 1) + i; idx.push(p, p + 1, p + nx + 1, p + 1, p + nx + 2, p + nx + 1); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      return g;
    }, [x0, x1, z0, z1, y, amp, droop, seed, res]);
    return <mesh geometry={geo}><PaintedMat color={color} tex="rock" side={THREE.DoubleSide} noClouds groundAO={0} /></mesh>;
  };

/* ------------------------------------------------------------------------------------------------- more furnishings */
/** A box of one flat colour that the scene's light does not touch (a far house at night seen through a doorway). */
export const FlatBox: React.FC<{pos: V3; size: V3; color: string; rot?: V3; ink?: number}> = ({pos, size, color, rot = [0, 0, 0], ink = 0}) => (
  <mesh position={pos} rotation={rot}><boxGeometry args={size} /><meshBasicMaterial color={color} toneMapped={false} />{ink > 0 && <Ink w={ink} />}</mesh>
);
/** A stone feeding trough (a manger): a hollowed block. Rim rubbed smooth; `fill` 0..1 = how full of straw or fodder it is. */
export const Trough: React.FC<{pos: V3; size?: V3; rotY?: number; color?: string; fill?: number; fillColor?: string}> = ({pos, size = [0.95, 0.38, 0.46], rotY = 0, color = K.limeD, fill = 0.7, fillColor = K.straw}) => {
  const [w, h, d] = size, t = 0.075;
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <InkBox pos={[0, 0.09, 0]} size={[w - 0.04, 0.18, d - 0.04]} color={shade(color, 0.92)} kind="painted" tex="stone" edge={3} />
      <InkBox pos={[0, h / 2 + 0.05, d / 2 - t / 2]} size={[w, h - 0.1, t]} color={color} kind="painted" tex="stone" edge={3} />
      <InkBox pos={[0, h / 2 + 0.05, -d / 2 + t / 2]} size={[w, h - 0.1, t]} color={color} kind="painted" tex="stone" edge={3} />
      <InkBox pos={[w / 2 - t / 2, h / 2 + 0.05, 0]} size={[t, h - 0.1, d - t * 2]} color={color} kind="painted" tex="stone" edge={3} />
      <InkBox pos={[-w / 2 + t / 2, h / 2 + 0.05, 0]} size={[t, h - 0.1, d - t * 2]} color={color} kind="painted" tex="stone" edge={3} />
      {fill > 0 && <InkBox pos={[0, 0.18 + (h - 0.22) * fill * 0.5, 0]} size={[w - t * 2 - 0.02, (h - 0.22) * fill, d - t * 2 - 0.02]} color={fillColor} kind="painted" tex="sand" edge={2} />}
      {fill > 0 && Array.from({length: 9}).map((_, i) => (
        <mesh key={i} position={[(rnd(31, i) - 0.5) * (w - 0.2), 0.2 + (h - 0.22) * fill + 0.01, (rnd(32, i) - 0.5) * (d - 0.2)]} rotation={[0.2 * (rnd(33, i) - 0.5), rnd(34, i) * 3, 0.3 * (rnd(35, i) - 0.5)]}>
          <boxGeometry args={[0.2 + rnd(36, i) * 0.16, 0.012, 0.016]} /><PaintedMat color={shade(fillColor, 1.12)} /></mesh>
      ))}
    </group>
  );
};
/** A cushion or bolster to lean on (people leaned on the left elbow at a meal). */
export const Cushion: React.FC<{pos: V3; size?: V3; rotY?: number; color?: string}> = ({pos, size = [0.5, 0.15, 0.4], rotY = 0, color = K.wool}) => (
  <mesh position={[pos[0], pos[1] + size[1] / 2, pos[2]]} rotation={[0, rotY, 0]} scale={[size[0] / 2, size[1] / 2, size[2] / 2]} castShadow>
    <sphereGeometry args={[1, 14, 10]} /><PaintedMat color={color} tex="plaster" groundAO={0.3} />
  </mesh>
);
/** A heap (cut fodder, straw, grain, a pile of net): a low rounded mound. */
export const Heap: React.FC<{pos: V3; r?: number; h?: number; color?: string; tex?: BrushKind; seed?: number}> = ({pos, r = 0.5, h = 0.3, color = K.straw, tex = 'sand', seed = 1}) => (
  <group position={pos}>
    <Lathe profile={[[r, 0], [r * 0.92, h * 0.25], [r * 0.7, h * 0.62], [r * 0.38, h * 0.9], [0.001, h]]} color={color} tex={tex} seg={14} hull={0.012} />
    {Array.from({length: 10}).map((_, i) => { const a2 = rnd(seed, i) * 6.28, rr = r * (0.75 + rnd(seed, i, 2) * 0.5); return (
      <mesh key={i} position={[Math.cos(a2) * rr, 0.012, Math.sin(a2) * rr]} rotation={[0, rnd(seed, i, 3) * 3, 0]}><boxGeometry args={[0.2, 0.012, 0.016]} /><PaintedMat color={shade(color, 1.1)} /></mesh>
    ); })}
  </group>
);
/** A clay bread oven (tabun): a low dome with an opening on top, sooty at the mouth. */
export const BreadOven: React.FC<{pos: V3; r?: number}> = ({pos, r = 0.38}) => (
  <group position={pos}>
    <Lathe profile={[[r, 0], [r * 1.02, 0.1], [r * 0.9, 0.28], [r * 0.6, 0.42], [r * 0.4, 0.46], [r * 0.38, 0.44]]} color={K.mud} tex="mud" seg={16} />
    <mesh position={[0, 0.44, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[r * 0.37, 14]} /><meshBasicMaterial color="#17110C" /></mesh>
  </group>
);
/** A hand mill: two round basalt stones, the upper one with a wooden peg to turn it. */
export const HandMill: React.FC<{pos: V3}> = ({pos}) => (
  <group position={pos}>
    <InkCylinder pos={[0, 0.05, 0]} r={0.22} h={0.1} seg={16} color={K.basalt} kind="painted" tex="rock" edge={3} />
    <InkCylinder pos={[0, 0.155, 0]} r={0.2} h={0.1} seg={16} color={K.basaltL} kind="painted" tex="rock" edge={3} />
    <InkCylinder pos={[0.14, 0.26, 0]} r={0.018} h={0.12} seg={6} color={K.woodL} kind="painted" tex="wood" edge={2} />
  </group>
);
/** A round cistern mouth in the rock with its stone cover pushed half aside. */
export const CisternMouth: React.FC<{pos: V3; r?: number}> = ({pos, r = 0.32}) => (
  <group position={pos}>
    <Lathe profile={[[r + 0.16, 0], [r + 0.15, 0.2], [r + 0.02, 0.24], [r, 0.2]]} color={K.limeD} tex="stone" seg={16} />
    <mesh position={[0, 0.2, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[r, 16]} /><meshBasicMaterial color="#14100C" /></mesh>
    <InkCylinder pos={[r * 0.9, 0.28, 0.1]} rot={[0.05, 0, 0.12]} r={r + 0.1} h={0.07} seg={16} color={K.lime} kind="painted" tex="stone" edge={3} />
  </group>
);
/** A low dry-stone field wall from `a` to `b`: rough stones, no mortar, an uneven top. */
export const FieldWall: React.FC<{a: [number, number]; b: [number, number]; h?: number; t?: number; y0?: number; color?: string; seed?: number}> = ({a, b, h = 0.75, t = 0.5, y0 = 0, color = K.field, seed = 1}) => {
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), th = -Math.atan2(dz, dx), n = Math.max(2, Math.round(L / 0.55));
  return (
    <group position={[a[0], y0, a[1]]} rotation={[0, th, 0]}>
      <InkBox pos={[L / 2, h * 0.36, 0]} size={[L, h * 0.72, t]} color={shade(color, 0.92)} kind="painted" tex="rock" edge={3} />
      {Array.from({length: n}).map((_, i) => { const w = (L / n) * (0.8 + rnd(seed, i) * 0.3), hh = h * (0.26 + rnd(seed, i, 2) * 0.16); return (
        <InkBox key={i} pos={[(i + 0.5) * (L / n), h * 0.72 + hh / 2, (rnd(seed, i, 3) - 0.5) * 0.08]} rot={[0, (rnd(seed, i, 4) - 0.5) * 0.3, (rnd(seed, i, 5) - 0.5) * 0.12]} size={[w, hh, t * (0.75 + rnd(seed, i, 6) * 0.2)]} color={rnd(seed, i, 7) > 0.5 ? color : shade(color, 1.07)} kind="painted" tex="rock" edge={3} />
      ); })}
    </group>
  );
};

/* --------------------------------------------------------------------------------------------- windows and lamp niches */
/** A wooden lattice in a window opening (no glass): crossing laths. `pos` = the centre of the opening; it lies in the x-y
    plane before `rotY` (give the wall's turn). */
export const Lattice: React.FC<{pos: V3; size: [number, number]; rotY?: number; n?: number; color?: string}> = ({pos, size, rotY = 0, n = 5, color = K.woodD}) => {
  const [w, h] = size, L = Math.hypot(w, h) * 0.5;
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {Array.from({length: n * 2 - 1}).map((_, i) => { const k = (i + 1) / (n * 2) - 0.5; return [1, -1].map((sd) => {
        const cx = k * w * 2 * 0.5, len = Math.min(L * 2, (0.5 - Math.abs(k)) * 2 * Math.hypot(w, h));
        return <mesh key={`${i}${sd}`} position={[cx, 0, sd * 0.008]} rotation={[0, 0, sd * Math.atan2(h, w)]}><boxGeometry args={[Math.max(0.02, len), 0.022, 0.014]} /><PaintedMat color={color} tex="wood" /></mesh>;
      }); })}
      {[[0, h / 2, w + 0.06, 0.05], [0, -h / 2, w + 0.06, 0.05], [-w / 2, 0, 0.05, h], [w / 2, 0, 0.05, h]].map(([x, y, sx, sy], i) => <InkBox key={i} pos={[x, y, 0]} size={[sx, sy, 0.05]} color={color} kind="painted" tex="wood" edge={2} />)}
    </group>
  );
};
/** A lamp niche in a wall: a small dark recess with a ledge, a clay lamp on it, and the lamp's light on the wall. `pos` = a
    point on the wall's face at the ledge; the niche faces +z before `rotY`. Niches were 1.4-1.6 m up. */
export const LampNiche: React.FC<{pos: V3; rotY?: number; t: number; lit?: boolean; seed?: number; wall?: string; pool?: number}> = ({pos, rotY = 0, t, lit = true, seed = 1, wall = K.plaster, pool = 1.1}) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0.17, 0.004]}><planeGeometry args={[0.3, 0.34]} /><meshBasicMaterial color={shade(wall, lit ? 0.62 : 0.4)} toneMapped={false} /></mesh>
    <mesh position={[0, 0.34, 0.004]}><circleGeometry args={[0.15, 12, 0, Math.PI]} /><meshBasicMaterial color={shade(wall, lit ? 0.62 : 0.4)} toneMapped={false} /></mesh>
    <mesh position={[0, 0.5, 0.006]}><planeGeometry args={[0.2, 0.36]} /><meshBasicMaterial map={glowTex()} color="#1A120C" transparent opacity={0.5} depthWrite={false} /></mesh>
    <InkBox pos={[0, -0.025, 0.06]} size={[0.36, 0.05, 0.14]} color={shade(wall, 0.9)} kind="painted" tex="plaster" edge={2} shadow={false} />
    <OilLamp pos={[-0.02, 0, 0.07]} rotY={-0.5} t={t} lit={lit} seed={seed} s={1.5} />
    {lit && <LightPool pos={[0, 0.25, 0.02]} rot={[0, 0, 0]} r={pool} amt={0.5} />}
  </group>
);
/** A round flat loaf (bread was a flat disc about a hand-span across, torn, never sliced). */
export const FlatBread: React.FC<{pos: V3; r?: number; rotY?: number; torn?: boolean}> = ({pos, r = 0.1, rotY = 0, torn}) => (
  <mesh position={[pos[0], pos[1] + 0.009, pos[2]]} rotation={[0, rotY, 0]} castShadow>
    <cylinderGeometry args={[r, r * 1.03, 0.018, 14, 1, false, 0, torn ? Math.PI * 1.25 : Math.PI * 2]} /><PaintedMat color="#C9A56B" tex="sand" />
  </mesh>
);

/* ---------------------------------------------------------------------------------------------------- water and boats */
/** A lake or calm sea in real 3D: a surface that pales with distance, small wave marks that drift with the wind and come and
    go, an optional path of sun glitter, and a foam line where it meets the shore. A pure function of `t`. The surface is at
    `y`; the land must cover it where there is land. `wind` = the direction the marks travel, radians (0 = toward +x). */
export const LakeWater: React.FC<{t: number; y?: number; x0?: number; x1?: number; z0: number; z1: number; near: string; far: string; mark?: string; seed?: number; wind?: number; rough?: number;
  glitter?: {x: number; w: number; color?: string; amt?: number}; shore?: {z: number; x0: number; x1: number; color?: string}}> =
  ({t, y = 0, x0 = -120, x1 = 120, z0, z1, near, far, mark = '#FFFFFF', seed = 1, wind = 0.3, rough = 1, glitter, shore}) => {
    const surface = useMemo(() => {
      const g = new THREE.PlaneGeometry(x1 - x0, Math.abs(z1 - z0), 1, 24); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
      const p = g.attributes.position, col: number[] = [], cn = new THREE.Color(near), cf = new THREE.Color(far), c = new THREE.Color();
      const zn = Math.max(z0, z1), zf = Math.min(z0, z1);
      for (let i = 0; i < p.count; i++) { const k = Math.pow(Math.min(1, Math.max(0, (zn - p.getZ(i)) / (zn - zf))), 0.55); c.copy(cn).lerp(cf, k); col.push(c.r, c.g, c.b); }
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      return g;
    }, [x0, x1, z0, z1, near, far]);
    const marks = useMemo(() => {
      const pos: number[] = [], col: number[] = [], zn = Math.max(z0, z1), zf = Math.min(z0, z1), n = Math.round(1700 * rough);
      const cw = Math.cos(wind), sw = Math.sin(wind), cm = new THREE.Color(mark), cg = new THREE.Color(glitter?.color ?? '#FFF2C8');
      for (let i = 0; i < n; i++) {
        const nearBand = i % 5 !== 0, band = Math.min(80, zn - zf - 1);   // most marks in the 80 m by the shore, evenly; a few big ones far out
        const d = nearBand ? rnd(seed, i, 1) * (band / (zn - zf - 1)) : Math.pow(rnd(seed, i, 1), 0.8), z = zn - 0.4 - d * (zn - zf - 1), spread = nearBand ? 48 : (x1 - x0) * 0.5;
        const life = 2.6 + rnd(seed, i, 3) * 3, ph = (t / life + rnd(seed, i, 4)) % 1, a = Math.sin(ph * Math.PI);
        let x = (x0 + x1) / 2 + (rnd(seed, i, 2) - 0.5) * 2 * spread + cw * ph * 0.5; const zz = z + sw * ph * 0.5;
        const len = (0.35 + rnd(seed, i, 5) * 0.9) * (nearBand ? 1 : 1 + d * 6) * a, wd = (nearBand ? 0.03 + rnd(seed, i, 8) * 0.03 : 0.05 + d * 0.2) * rough;
        let amt = 0.3 * a, cc = cm;
        if (glitter) { const gx = glitter.x + (rnd(seed, i, 6) - 0.5) * glitter.w * (0.5 + d * 1.6); if (rnd(seed, i, 7) < 0.3) { x = gx; amt = (glitter.amt ?? 0.75) * a * (0.5 + 0.5 * Math.sin(t * 5 + i)); cc = cg; } }
        if (len < 0.05) continue;
        const q = [x - len / 2, y + 0.012, zz - wd / 2, x + len / 2, y + 0.012, zz - wd / 2, x + len / 2, y + 0.012, zz + wd / 2, x - len / 2, y + 0.012, zz - wd / 2, x + len / 2, y + 0.012, zz + wd / 2, x - len / 2, y + 0.012, zz + wd / 2];
        pos.push(...q); for (let k = 0; k < 6; k++) col.push(cc.r * amt, cc.g * amt, cc.b * amt);
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      return g;
    }, [t, y, x0, x1, z0, z1, seed, wind, rough, mark, JSON.stringify(glitter)]);   // eslint-disable-line react-hooks/exhaustive-deps
    const foam = useMemo(() => {
      if (!shore) return null;
      const n = 80, pos: number[] = [], idx: number[] = [];
      for (let i = 0; i <= n; i++) {
        const x = shore.x0 + ((shore.x1 - shore.x0) * i) / n, run = 0.16 * Math.sin(t * 0.9 + x * 0.7) + 0.08 * Math.sin(t * 1.7 + x * 1.9 + 1);
        pos.push(x, y + 0.02, shore.z + run + 0.02, x, y + 0.02, shore.z + run - 0.16 - 0.05 * Math.sin(x * 3.1 + t));
      }
      for (let i = 0; i < n; i++) { const p = i * 2; idx.push(p, p + 1, p + 2, p + 1, p + 3, p + 2); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
      return g;
    }, [t, y, JSON.stringify(shore)]);   // eslint-disable-line react-hooks/exhaustive-deps
    return (
      <group>
        <mesh geometry={surface} position={[0, y, 0]}><meshBasicMaterial vertexColors toneMapped={false} /></mesh>
        <mesh geometry={marks} renderOrder={2}><meshBasicMaterial vertexColors transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} side={THREE.DoubleSide} /></mesh>
        {foam && <mesh geometry={foam} renderOrder={2}><meshBasicMaterial color={shore?.color ?? '#F4EFE2'} transparent opacity={0.7} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} /></mesh>}
      </group>
    );
  };

/** half-breadth and heights of the boat's hull at station u (-1 stern .. +1 bow) */
const hullAt = (u: number, L: number, B: number, H: number) => {
  const a = Math.abs(u), b = (B / 2) * Math.pow(Math.max(0, 1 - Math.pow(a, 2.6)), 0.62);
  return {x: (u * L) / 2, b, keel: 0.02 + 0.5 * H * Math.pow(a, 3.2), sheer: H * (0.8 + 0.3 * a * a)};
};
/** The Galilee fishing boat (the first-century boat found near Ginosar in 1986: about 8.2 m long, 2.3 m wide, 1.3 m deep):
    shallow and nearly flat-bottomed, both ends curving up to a post, one mast with one SQUARE sail, a steering oar at the
    stern quarter, no keel fin, no rudder, no cabin. `pos` = the point on the water under its middle; the bow points to +x
    before `rotY`. `draft` = how deep it sits (0.38 afloat; 0 = on the beach). */
export const Boat3D: React.FC<{pos: V3; rotY?: number; s?: number; sail?: 'furled' | 'set' | 'none'; heel?: number; pitch?: number; draft?: number; color?: string; nets?: boolean; oars?: boolean; t?: number}> =
  ({pos, rotY = 0, s = 1, sail = 'furled', heel = 0, pitch = 0, draft = 0.38, color = '#6E4E32', nets = true, oars = true, t = 0}) => {
    const L = 8.2, B = 2.3, H = 1.25, deckY = 0.5;
    const {hull, deck, lines} = useMemo(() => {
      const nu = 40, nv = 9, pos2: number[] = [], idx: number[] = [], dpos: number[] = [], didx: number[] = [];
      const sect = (u: number, v: number) => {                       // v 0 = keel .. 1 = sheer
        const h = hullAt(u, L, B, H), ph = (v * Math.PI) / 2;
        return [h.x, h.keel + (h.sheer - h.keel) * Math.pow(1 - Math.cos(ph), 0.85), h.b * Math.pow(Math.sin(ph), 0.62)];
      };
      for (const sd of [1, -1]) {
        const o = pos2.length / 3;
        for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const [x, y, z] = sect(-1 + (2 * i) / nu, j / nv); pos2.push(x, y, sd * z); }
        for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const p = o + i * (nv + 1) + j; idx.push(p, p + 1, p + nv + 1, p + 1, p + nv + 2, p + nv + 1); }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos2, 3)); g.setIndex(idx); g.computeVertexNormals();
      for (let i = 0; i <= nu; i++) {                                 // the floor boards: they hide the water inside the hull
        const u = -0.93 + (1.86 * i) / nu, h = hullAt(u, L, B, H), k = Math.min(1, Math.max(0, (deckY - h.keel) / (h.sheer - h.keel)));
        const w = h.b * Math.pow(Math.sin(Math.acos(Math.max(0, 1 - Math.pow(k, 1 / 0.85)))), 0.62) * 0.97, yy = Math.max(deckY, h.keel + 0.04);
        dpos.push(h.x, yy, w, h.x, yy, -w);
      }
      for (let i = 0; i < nu; i++) { const p = i * 2; didx.push(p, p + 2, p + 1, p + 1, p + 2, p + 3); }
      const d = new THREE.BufferGeometry(); d.setAttribute('position', new THREE.Float32BufferAttribute(dpos, 3)); d.setIndex(didx); d.computeVertexNormals();
      const ln: [number, number, number][] = [];
      for (const sd of [1, -1]) for (const v of [0.45, 0.68, 0.86, 1]) for (let i = 0; i < nu; i++) {
        const a = sect(-1 + (2 * i) / nu, v), b = sect(-1 + (2 * (i + 1)) / nu, v), out = v === 1 ? 0 : 0.012;
        ln.push([a[0], a[1], sd * (a[2] + out)], [b[0], b[1], sd * (b[2] + out)]);
      }
      return {hull: g, deck: d, lines: ln};
    }, []);
    const yard = 3.9, mastH = 4.4, mx = 0.5;
    return (
      <group position={[pos[0], pos[1] - draft * s, pos[2]]} rotation={[heel, rotY, pitch]} scale={s}>
        <mesh geometry={hull} castShadow receiveShadow><PaintedMat color={color} tex="wood" side={THREE.DoubleSide} groundAO={0} /></mesh>
        <mesh geometry={deck} receiveShadow><PaintedMat color={shade(color, 1.18)} tex="wood" side={THREE.DoubleSide} groundAO={0} /></mesh>
        <Line points={lines} segments worldUnits lineWidth={0.03} color="#241A12" />
        {/* the stem and stern posts rise above the sheer */}
        <InkBox pos={[L / 2 - 0.02, H * 1.1 + 0.1, 0]} rot={[0, 0, -0.42]} size={[0.11, 0.55, 0.11]} color={shade(color, 0.8)} kind="painted" tex="wood" edge={3} />
        <InkBox pos={[-L / 2 + 0.02, H * 1.1 + 0.14, 0]} rot={[0, 0, 0.5]} size={[0.11, 0.65, 0.11]} color={shade(color, 0.8)} kind="painted" tex="wood" edge={3} />
        {/* thwarts (the benches the rowers sit on) and the short decks at the ends */}
        {[-2.2, -0.9, 1.6, 2.7].map((x, i) => { const h = hullAt((x * 2) / L, L, B, H); return <InkBox key={i} pos={[x, 0.86, 0]} size={[0.24, 0.05, h.b * 1.8]} color={shade(color, 1.1)} kind="painted" tex="wood" edge={3} />; })}
        <InkBox pos={[-L / 2 + 0.95, 1.02, 0]} size={[1.3, 0.05, 1.3]} color={shade(color, 1.05)} kind="painted" tex="wood" edge={3} />
        <InkBox pos={[L / 2 - 0.8, 1.04, 0]} size={[1.0, 0.05, 1.0]} color={shade(color, 1.05)} kind="painted" tex="wood" edge={3} />
        {/* the mast, stepped a little forward of the middle, with its yard and the one square sail */}
        {sail !== 'none' && <InkCylinder pos={[mx, deckY + mastH / 2, 0]} r={0.075} rTop={0.05} h={mastH} seg={8} color={shade(color, 0.9)} kind="painted" tex="wood" edge={3} />}
        {sail !== 'none' && <InkCylinder pos={[mx + 0.09, deckY + mastH - 0.35, 0]} rot={[Math.PI / 2, 0, 0]} r={0.045} h={yard} seg={8} color={shade(color, 0.9)} kind="painted" tex="wood" edge={2} />}
        {sail === 'furled' && <mesh position={[mx + 0.09, deckY + mastH - 0.5, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.8]} castShadow><cylinderGeometry args={[0.13, 0.13, yard * 0.9, 10]} /><PaintedMat color={K.linen} tex="plaster" /></mesh>}
        {sail === 'set' && (() => {
          const g = new THREE.PlaneGeometry(yard * 0.94, 3.3, 10, 8), p = g.attributes.position;
          for (let i = 0; i < p.count; i++) { const u = p.getX(i) / (yard * 0.47), v = p.getY(i) / 1.65; p.setZ(i, (1 - u * u) * (1 - v * v * 0.6) * (0.42 + 0.05 * Math.sin(t * 1.3 + v * 2))); }
          g.computeVertexNormals();
          return <mesh geometry={g} position={[mx + 0.12, deckY + mastH - 0.38 - 1.65, 0]} rotation={[0, Math.PI / 2, 0]} castShadow><PaintedMat color={K.linen} tex="plaster" side={THREE.DoubleSide} groundAO={0} /><Ink w={3} threshold={60} /></mesh>;
        })()}
        {/* the steering oar on the stern quarter */}
        <group position={[-L / 2 + 0.9, 1.25, B / 2 - 0.45]} rotation={[0, 0, 0.62]}>
          <InkCylinder pos={[0, -0.4, 0]} r={0.04} h={2.9} seg={6} color={shade(color, 0.9)} kind="painted" tex="wood" edge={2} />
          <InkBox pos={[0, -1.75, 0]} size={[0.3, 0.95, 0.04]} color={shade(color, 0.9)} kind="painted" tex="wood" edge={2} />
        </group>
        {oars && [0.24, -0.24].map((z, i) => <InkCylinder key={i} pos={[-0.9, 0.93, z * 2.2]} rot={[0, 0.04 * (i ? 1 : -1), Math.PI / 2]} r={0.03} h={3.4} seg={6} color={shade(color, 1.15)} kind="painted" tex="wood" edge={2} />)}
        {nets && <Heap pos={[2.2, deckY, 0.1]} r={0.62} h={0.34} color={K.rope} tex="sand" seed={4} />}
        <mesh position={[3.0, 1.1, 0.25]} scale={[0.2, 0.13, 0.16]} castShadow><sphereGeometry args={[1, 10, 8]} /><PaintedMat color={K.basalt} tex="rock" /></mesh>
      </group>
    );
  };

/* ------------------------------------------------------------------------------------------------------- simple houses */
/** A flat-roofed house as a whole piece, for village rows and backgrounds: four thick walls, a door, small high windows, a
    flat roof with a parapet, and (optionally) an outside stair to the roof. `pos` = the middle of its floor; its front
    (with the door) faces +z before `rotY`. Stone courses are drawn when `course` is given. */
export const BoxHouse: React.FC<{pos: V3; w: number; d: number; h: number; rotY?: number; color?: string; tex?: BrushKind; roof?: string; door?: number | null; windows?: number; stair?: -1 | 0 | 1;
  course?: number; jointColor?: string; seed?: number; dark?: string}> =
  ({pos, w, d, h, rotY = 0, color = K.plaster, tex = 'plaster', roof = K.mud, door = 0, windows = 1, stair = 0, course, jointColor, seed = 1, dark = '#1A1410'}) => {
    const J = course ? {course, color: jointColor, opacity: 0.5} : undefined, ops: Opening[] = [];
    if (door !== null) ops.push({at: w / 2 + door, w: 0.9, h: Math.min(1.9, h - 0.5), fill: dark});
    for (let i = 0; i < windows; i++) { const at = w / 2 + (door ?? 0) + (i % 2 ? -1 : 1) * (1.3 + Math.floor(i / 2) * 1.2); if (at > 0.6 && at < w - 0.6) ops.push({at, w: 0.38, h: 0.5, y: Math.min(h - 0.9, 1.7), fill: dark}); }
    const nS = Math.ceil(h / 0.26);
    return (
      <group position={pos} rotation={[0, rotY, 0]}>
        <Wall a={[-w / 2, d / 2 - 0.25]} b={[w / 2, d / 2 - 0.25]} h={h} t={0.5} color={color} tex={tex} openings={ops} joints={J} seed={seed} />
        <Wall a={[-w / 2, -d / 2 + 0.25]} b={[w / 2, -d / 2 + 0.25]} h={h} t={0.5} color={color} tex={tex} joints={J} seed={seed + 1} />
        <Wall a={[-w / 2 + 0.25, -d / 2 + 0.5]} b={[-w / 2 + 0.25, d / 2 - 0.5]} h={h} t={0.5} color={color} tex={tex} joints={J} seed={seed + 2} />
        <Wall a={[w / 2 - 0.25, -d / 2 + 0.5]} b={[w / 2 - 0.25, d / 2 - 0.5]} h={h} t={0.5} color={color} tex={tex} joints={J} seed={seed + 3} />
        <FlatRoof x0={-w / 2} x1={w / 2} z0={-d / 2} z1={d / 2} y={h - 0.3} beams={Math.max(3, Math.round(d / 0.8))} parapet={0.35} wall={color} color={roof} />
        {stair !== 0 && Array.from({length: nS}).map((_, i) => (
          <InkBox key={i} pos={[stair * (w / 2 + 0.45), ((i + 1) * h) / nS / 2, d / 2 - 0.4 - i * 0.3]} size={[0.9, ((i + 1) * h) / nS, 0.32]} color={shade(color, 0.94)} kind="painted" tex={tex} edge={3} />
        ))}
      </group>
    );
  };
/** A net hung to dry between two poles: a sagging mesh of cords. `a`, `b` = the tops of the poles. */
export const NetRack: React.FC<{a: V3; b: V3; drop?: number; color?: string; ground?: number}> = ({a, b, drop = 1.3, color = K.rope, ground = 0}) => {
  const pts = useMemo(() => {
    const p: [number, number, number][] = [], n = 14, m = 6;
    const at = (i: number, j: number): [number, number, number] => { const u = i / n, sag = 0.22 * Math.sin(u * Math.PI) * (1 + j * 0.25); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag - (j / m) * drop, a[2] + (b[2] - a[2]) * u + 0.05 * Math.sin(u * 9 + j)]; };
    for (let j = 0; j <= m; j++) for (let i = 0; i < n; i++) p.push(at(i, j), at(i + 1, j));
    for (let i = 0; i <= n; i++) for (let j = 0; j < m; j++) p.push(at(i, j), at(i + (j % 2 ? 0.5 : -0.5) * 0 , j + 1));
    return p;
  }, [JSON.stringify([a, b, drop])]);   // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <group>
      {[a, b].map((q, i) => <InkCylinder key={i} pos={[q[0], (q[1] + ground) / 2 + 0.05, q[2]]} r={0.035} h={q[1] - ground + 0.1} seg={6} color={K.woodD} kind="painted" tex="wood" edge={2} />)}
      <Line points={pts} segments worldUnits lineWidth={0.014} color={color} transparent opacity={0.85} />
    </group>
  );
};

/* ----------------------------------------------------------------------------------------------- big public buildings */
/** A long porch front seen from a distance: one wall cut into tall bays between square piers (cheap: one shape). Use real
    `Col` columns only where the camera is close. */
export const Arcade: React.FC<{a: [number, number]; b: [number, number]; h: number; y0?: number; bay?: number; pier?: number; t?: number; color?: string; top?: number}> =
  ({a, b, h, y0 = 0, bay = 5, pier = 1.3, t = 1.2, color = K.marble, top = 1.3}) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / bay));
    const ops: Opening[] = Array.from({length: n}).map((_, i) => ({at: ((i + 0.5) * L) / n, w: L / n - pier, h: h - top}));
    return <Wall a={a} b={b} h={h} t={t} y0={y0} color={color} tex="stone" openings={ops} shadow={false} edge={2} />;
  };
/** Steps in a half circle against a wall (the wall is on the -z side; the steps bulge toward +z). `pos` = the middle of
    the wall line at the level of the lowest floor; `r0` = the radius of the top landing. */
export const HalfSteps: React.FC<{pos: V3; n: number; r0: number; rise?: number; run?: number; color?: string}> = ({pos, n, r0, rise = 0.26, run = 0.5, color = K.lime}) => (
  <group position={pos}>
    {Array.from({length: n}).map((_, i) => { const r = r0 + (n - 1 - i) * run, h = (i + 1) * rise; return (
      <mesh key={i} position={[0, h / 2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[r, r, h, 56, 1, false, -Math.PI / 2, Math.PI]} /><PaintedMat color={i % 2 ? color : shade(color, 0.96)} tex="stone" groundAO={0} /><Ink w={3} threshold={50} />
      </mesh>
    ); })}
  </group>
);
/** A column of smoke that rises, widens and leans with the wind (an altar, a cooking fire). A pure function of `t`. */
export const SmokeColumn: React.FC<{pos: V3; t: number; h?: number; r?: number; color?: string; lean?: number; amt?: number}> = ({pos, t, h = 14, r = 1.2, color = '#8E8A84', lean = 3, amt = 0.34}) => (
  <group position={pos}>
    {Array.from({length: 12}).map((_, i) => {
      const u = (t * 0.07 + i / 12) % 1, s = r * (1 + u * 3.2);
      return <sprite key={i} position={[u * u * lean + Math.sin(u * 5 + i) * 0.4 * u, u * h, Math.cos(u * 4 + i * 2) * 0.3 * u]} scale={[s * 2, s * 2, 1]} renderOrder={7}>
        <spriteMaterial map={glowTex()} color={color} transparent opacity={amt * Math.sin(Math.PI * Math.min(1, u * 1.15)) * (1 - u * 0.5)} depthWrite={false} toneMapped={false} /></sprite>;
    })}
  </group>
);
