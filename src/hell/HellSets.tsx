/* "Is hell everlasting fire?" — the stylized toon 3D sets (CLAUDE.md ★★ STYLIZED TOON 3D, scene-detail + painted-light skills).
   OlivesSet: the western slope of the Mount of Olives at dusk (Matthew 24:3 "as He sat on the Mount of Olives"; Mark 13:3
   "opposite the temple"): Jesus sits on a limestone outcrop FACING WEST toward the Temple, so the low sun lights His face and
   the darkening eastern sky (the upper slope) is behind Him; olive trees on stone terraces, dry-stone walls, spring grass and
   anemones (Passover is two days away, Matt 26:2), a few rock-cut tombs in the slope (the Kidron-side necropolis).
   DanielRoom: a mud-brick room in Babylon at night (Daniel 7:1 "visions of his head as he lay in his bed … he wrote down the
   dream"): a low wooden bed, a reed mat, a small high window, a clay lamp in a niche, a scroll and reed pen on a stool.
   Basilica: a 4th-century basilica (Basil preached at Caesarea in Cappadocia): stone floor, round arches on columns, a
   semicircular apse with a bishop's bench (synthronon), an arched window with the snowy volcanic peak (Mount Argaeus), oil
   lamps on stands. No halos anywhere. */
import React from 'react';
import {InkBox, InkCylinder, Column, Arch, V3} from '../engine/Stylized3DEnvironment';
import {Boulder, C, CFn, GrassTufts, HFn, Terrain, fbm, mix, ridged, sstep} from '../trinity/TrinityNature';
import {CanopyTree, FlowerMeadow} from '../engine/NatureKit';

/* ======================= MOUNT OF OLIVES ======================= */
/** ground: the slope rises toward −z (east, behind Jesus) and falls toward +z (west, toward the Kidron and the Temple) */
export const olivesH: HFn = (x, z) => {
  const slope = -0.16 * z;                                              // rises behind Him
  const terr = 0.22 * Math.floor((-z + 0.5) / 2.2) * 0 + 0;              // (terraces are drawn as walls, ground stays smooth)
  const rough = (fbm(x * 0.3, z * 0.3, 91, 4) - 0.5) * 0.45 + (ridged(x * 0.18, z * 0.18, 92, 3) - 0.5) * 0.3;
  const seat = 0.2 * Math.exp(-((x * x) + (z * z)) / 1.5);              // a low rise where He sits
  return slope + terr + rough * 0.6 + seat;
};
const O = {soil: C('#A08A6C'), rock: C('#C9BEA2'), grass: C('#8E9258'), grassD: C('#6E7446'), dry: C('#B8A878')};
const olivesCol: CFn = (x, z, y, slope) => {
  const n = fbm(x * 0.5, z * 0.5, 93, 4), f = fbm(x * 2.2, z * 2.2, 94, 2);
  let c = mix(O.soil, O.grass, sstep(0.38, 0.62, n));
  c = mix(c, O.grassD, sstep(0.6, 0.8, f) * 0.5);
  c = mix(c, O.dry, sstep(0.7, 0.9, fbm(x, z, 95, 3)) * 0.5);
  c = mix(c, O.rock, sstep(0.35, 0.7, slope) * 0.8);
  return c;
};
/** where Jesus sits (feet), and the four who asked (Mark 13:3) — sitting on the ground in front of Him, in depth */
export const OL = {
  christ: [0, 0, 0] as V3,
  peter: [-1.05, 0, 1.55] as V3, john: [0.95, 0, 1.35] as V3, andrew: [-1.85, 0, 0.75] as V3, james: [1.85, 0, 0.6] as V3,
};
/** a dry-stone terrace wall (fieldstones, no mortar) following the slope */
const Terrace: React.FC<{z: number; x0: number; x1: number; seed: number}> = ({z, x0, x1, seed}) => (
  <group>
    {Array.from({length: Math.round((x1 - x0) / 0.42)}).map((_, i) => {
      const x = x0 + i * 0.42 + (fbm(i, seed, seed, 1) - 0.5) * 0.12;
      return <Boulder key={i} pos={[x, olivesH(x, z) - 0.02, z]} r={0.24 + fbm(i * 3, seed, seed + 1, 1) * 0.08} squash={0.6} color="#BDB197" seed={seed * 40 + i} />;
    })}
  </group>
);
export const OlivesSet: React.FC<{t: number; clearEast?: boolean}> = ({t, clearEast}) => (
  <group>
    <Terrain id="olives" x0={-22} x1={22} z0={-26} z1={12} res={0.25} h={olivesH} col={olivesCol} />
    {/* the limestone outcrop He sits on, and the low rocks around it */}
    <Boulder pos={[0.05, olivesH(0, -0.35) - 0.1, -0.35]} r={0.62} squash={0.55} color="#C6BBA0" seed={301} />
    <Boulder pos={[-0.75, olivesH(-0.75, -0.6) - 0.08, -0.6]} r={0.4} squash={0.55} color="#B8AD92" seed={302} />
    <Boulder pos={[0.85, olivesH(0.85, -0.7) - 0.08, -0.7]} r={0.34} squash={0.6} color="#BFB399" seed={303} />
    {/* terraces up the slope behind Him */}
    <Terrace z={-3.2} x0={-9} x1={9} seed={11} />
    <Terrace z={-6.8} x0={-12} x1={12} seed={12} />
    <Terrace z={-11} x0={-15} x1={15} seed={13} />
    {/* olive trees: gnarled, silver-green, spaced like an old grove (never in front of a face) */}
    {[[-3.6, -2.2, 1.0, 1], [3.9, -1.6, 0.95, 2], [-6.4, -5.0, 1.15, 3], [1.6, -5.4, 1.05, 4], [6.6, -4.6, 1.1, 5], [-2.4, -8.6, 1.2, 6],
      [5.0, -9.4, 1.2, 7], [-8.2, -10.2, 1.25, 8], [9.6, -8.4, 1.2, 9], [-5.4, 2.4, 0.9, 10], [5.6, 3.0, 0.95, 11]]
      .filter(([x, z]) => !clearEast || !(Math.abs(x) < 7 && z < -1)).map(([x, z, s, sd]) => (
      <CanopyTree key={sd} pos={[x, olivesH(x, z) - 0.05, z]} s={s} seed={500 + sd} kind="olive" t={t} rotY={sd * 0.9} />
    ))}
    {/* rock-cut tombs in a low scarp up the slope (dark doorways, a rolling stone in its slot) */}
    {!clearEast && [[-11, -14], [-7.6, -14.4], [8.4, -13.6]].map(([x, z], i) => (
      <group key={i} position={[x, olivesH(x, z), z]}>
        <InkBox pos={[0, 0.9, 0]} size={[2.6, 1.9, 0.8]} color="#BFB295" kind="painted" tex="rock" />
        <InkBox pos={[0, 0.42, 0.41]} size={[0.62, 0.78, 0.04]} color="#2A2420" kind="painted" />
        {i === 1 && <InkCylinder pos={[0.62, 0.48, 0.5]} rot={[Math.PI / 2, 0, 0]} r={0.48} h={0.2} seg={18} color="#B2A68A" kind="painted" tex="stone" />}
      </group>
    ))}
    <GrassTufts id="ol-grass" x0={-12} x1={12} z0={-12} z1={8} n={700} h={olivesH} size={0.28} dry={0.35}
      avoid={(x, z) => Math.abs(x) < 2.4 && z > -1.2 && z < 2.4} />
    <FlowerMeadow id="ol-flowers" x0={-12} x1={12} z0={-12} z1={8} n={260} h={olivesH} mix={{anemone: 0.5, chamomile: 0.35, mustard: 0.15}} t={t}
      avoid={(x, z) => Math.abs(x) < 2.6 && z > -1.4 && z < 2.6} />
  </group>
);

/* ======================= DANIEL'S ROOM, BABYLON ======================= */
export const DAN = {bedZ: -0.9, bedTop: 0.42, daniel: [0.1, 0, -0.75] as V3};
export const DanielRoom: React.FC = () => (
  <group>
    <InkBox pos={[0, -0.05, -0.5]} size={[8, 0.1, 8]} color="#8A7456" kind="painted" tex="mud" edge={2} />
    {/* sun-dried mud-brick walls, mud-plastered */}
    <InkBox pos={[0, 1.6, -2.1]} size={[7, 3.2, 0.4]} color="#A88E6A" kind="painted" tex="brick" />
    <InkBox pos={[-2.4, 1.6, 0]} size={[0.4, 3.2, 5]} color="#9C8260" kind="painted" tex="plaster" />
    {/* a small high window (night) */}
    <mesh position={[1.3, 2.45, -1.89]}><planeGeometry args={[0.55, 0.42]} /><meshBasicMaterial color="#141A30" /></mesh>
    {/* v3.4: the night shows in it — a moon and a few stars */}
    <mesh position={[1.42, 2.52, -1.885]}><circleGeometry args={[0.06, 20]} /><meshBasicMaterial color="#E8E4CC" /></mesh>
    {[[1.12, 2.58], [1.2, 2.36], [1.5, 2.34], [1.34, 2.6]].map(([x, y], i) => <mesh key={i} position={[x, y, -1.885]}><circleGeometry args={[0.012, 8]} /><meshBasicMaterial color="#F2EED8" /></mesh>)}
    <InkBox pos={[1.3, 2.2, -1.86]} size={[0.75, 0.06, 0.1]} color="#8A7050" kind="painted" tex="wood" edge={2} />
    {/* wall niche with the clay lamp */}
    <InkBox pos={[-1.35, 1.35, -1.88]} size={[0.5, 0.42, 0.06]} color="#6A563E" kind="painted" />
    {/* v3.4: the clay oil lamp burning in the niche (flame at the nozzle) and the warm pool of light it throws on the wall */}
    <InkCylinder pos={[-1.35, 1.2, -1.82]} r={0.09} rTop={0.06} h={0.06} seg={14} color="#A8714A" kind="painted" />
    <mesh position={[-1.27, 1.27, -1.8]}><sphereGeometry args={[0.028, 10, 10]} /><meshBasicMaterial color="#FFD27A" /></mesh>
    <mesh position={[-1.27, 1.31, -1.8]} scale={[1, 1.8, 1]}><sphereGeometry args={[0.02, 10, 10]} /><meshBasicMaterial color="#FFF0C0" /></mesh>
    <mesh position={[-1.3, 1.3, -1.875]}><circleGeometry args={[0.55, 32]} /><meshBasicMaterial color="#FFB860" transparent opacity={0.18} /></mesh>
    <pointLight position={[-1.27, 1.35, -1.6]} color="#FFB060" intensity={2.2} distance={4} decay={1.6} />
    {/* the low bed: wooden frame, a mattress, a wool blanket */}
    <InkBox pos={[0, 0.22, DAN.bedZ]} size={[2.1, 0.18, 0.95]} color="#6A4C32" kind="painted" tex="wood" />
    {[-0.95, 0.95].map((x) => [-0.4, 0.4].map((dz) => <InkBox key={`${x}${dz}`} pos={[x, 0.08, DAN.bedZ + dz]} size={[0.08, 0.16, 0.08]} color="#5A4028" kind="painted" />))}
    <InkBox pos={[0, 0.36, DAN.bedZ]} size={[2.0, 0.12, 0.88]} color="#C8B48E" kind="painted" tex="plaster" edge={2} />
    <InkBox pos={[0.55, 0.44, DAN.bedZ + 0.05]} size={[0.95, 0.06, 0.9]} color="#6E5A82" kind="painted" tex="plaster" edge={2} />
    {/* a reed mat and a stool with the scroll */}
    <InkBox pos={[0.2, 0.005, 0.35]} size={[1.6, 0.01, 0.8]} color="#B89E6A" kind="painted" tex="wood" edge={1} />
    <InkBox pos={[-1.55, 0.25, -0.55]} size={[0.42, 0.04, 0.42]} color="#5E4430" kind="painted" tex="wood" edge={2} />
    <InkBox pos={[-1.55, 0.12, -0.55]} size={[0.36, 0.22, 0.36]} color="#4E3826" kind="painted" />
    <InkCylinder pos={[-1.55, 0.31, -0.55]} rot={[0, 0.4, Math.PI / 2]} r={0.045} h={0.3} seg={10} color="#E2D2AE" kind="painted" />
    {/* water jar */}
    <InkCylinder pos={[1.9, 0.3, -1.6]} r={0.2} rTop={0.12} h={0.6} seg={14} color="#A8714A" kind="painted" tex="plaster" />
  </group>
);

/* ======================= 4th-CENTURY BASILICA, CAESAREA IN CAPPADOCIA ======================= */
export const BAS = {basil: [0, 0.34, -4.4] as V3, apseZ: -6.2, naveW: 3.2};
export const Basilica: React.FC = () => (
  <group>
    <InkBox pos={[0, -0.05, -2]} size={[12, 0.1, 16]} color="#B6A88C" kind="painted" tex="stone" edge={2} />
    {/* the raised bema in front of the apse */}
    <InkBox pos={[0, 0.17, -5.2]} size={[5.4, 0.34, 2.4]} color="#C8BA9C" kind="painted" tex="stone" />
    {/* apse: a curved wall with a half-dome, the bishop's bench round it */}
    {Array.from({length: 11}).map((_, i) => {
      const a = Math.PI * (i / 10), R = 2.3;
      return <InkBox key={i} pos={[Math.cos(a) * R, 2.0, BAS.apseZ - Math.sin(a) * R * 0.75]} rot={[0, -a + Math.PI / 2, 0]} size={[0.75, 4.0, 0.3]} color="#B8A27E" kind="painted" tex="plaster" />;
    })}
    <InkBox pos={[0, 0.55, BAS.apseZ - 1.2]} size={[3.6, 0.4, 0.4]} color="#C2B496" kind="painted" tex="stone" edge={2} />
    {/* the apse window: an arch with the snowy volcanic peak beyond (Mount Argaeus) */}
    <mesh position={[0, 2.45, BAS.apseZ - 1.68]}><planeGeometry args={[0.9, 1.2]} /><meshBasicMaterial color="#6E86A8" /></mesh>
    <mesh position={[0, 2.25, BAS.apseZ - 1.67]}><coneGeometry args={[0.52, 0.55, 3]} /><meshBasicMaterial color="#E8ECF2" /></mesh>
    <Arch pos={[0, 3.05, BAS.apseZ - 1.64]} span={0.9} depth={0.1} band={0.12} color="#D2C29E" kind="painted" tex="stone" />
    {/* nave arcades: columns carrying round arches, aisle walls behind */}
    {[-1, 1].map((sd) => (
      <group key={sd}>
        {[-4.2, -2.4, -0.6, 1.2, 3.0].map((z) => <Column key={z} pos={[sd * BAS.naveW, 0, z]} h={3.4} r={0.2} color="#D8CCB0" kind="painted" tex="stone" />)}
        {[-3.3, -1.5, 0.3, 2.1].map((z) => <Arch key={z} pos={[sd * BAS.naveW, 3.4, z]} span={1.4} depth={0.4} band={0.2} rotY={Math.PI / 2} color="#CDBD9A" kind="painted" tex="stone" />)}
        <InkBox pos={[sd * BAS.naveW, 4.6, -0.6]} size={[0.4, 1.6, 9.6]} color="#C4B08C" kind="painted" tex="plaster" />
        <InkBox pos={[sd * (BAS.naveW + 2.2), 2.2, -0.6]} size={[0.3, 4.4, 10]} color="#A89272" kind="painted" tex="plaster" />
      </group>
    ))}
    {/* tall oil-lamp stands along the nave */}
    {[[-2.2, -3.6], [2.2, -3.6], [-2.2, -0.4], [2.2, -0.4]].map(([x, z], i) => (
      <group key={i} position={[x, 0, z]}>
        <InkCylinder pos={[0, 0.75, 0]} r={0.03} h={1.5} seg={8} color="#5A4A34" kind="painted" />
        <InkCylinder pos={[0, 1.52, 0]} r={0.12} rTop={0.16} h={0.06} seg={12} color="#8A6A3A" kind="painted" />
        <InkCylinder pos={[0, 0.03, 0]} r={0.18} h={0.06} seg={12} color="#5A4A34" kind="painted" />
      </group>
    ))}
    {/* the ambo (reading desk) on the bema */}
    <InkBox pos={[-0.85, 0.9, -4.2]} size={[0.5, 0.9, 0.4]} color="#C2B08C" kind="painted" tex="stone" edge={2} />
  </group>
);
