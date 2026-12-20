/* "What happens the moment you die?" — the stylized toon 3D sets (CLAUDE.md ★★ STYLIZED TOON 3D + painted-light skill).
   GolgothaSet: an old limestone quarry outside the wall of Jerusalem (lore 04 §22): a low rocky knoll with three crosses
   (Christ's centre and a little higher, the two criminals either side), dry grass and stones, a road at its foot, the city
   wall with towers behind; a rock face with rock-cut tombs and a small garden beside it (John 19:41) — the same set gives the
   crucifixion shots, the evening after and the tomb at dawn (lore 04 §23).
   ParadiseSet: a garden of light (Luke 23:43, "paradise" = a garden): a stone gateway, a path, a stream, fruit trees,
   flowers, the light beyond. PaulRoomSet: a plastered room at night, an arched window, a shelf of scrolls, the oil lamp.
   No halos anywhere; divine light is broad light from behind/above. */
import React from 'react';
import * as THREE from 'three';
import {InkBox, InkCylinder, Column, Arch, Hills, V3, SurfaceMat, Ink, HULL_W} from '../engine/Stylized3DEnvironment';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {Boulder, C, CFn, GrassTufts, HFn, Terrain, Tree, Wildflowers, clamp01, fbm, mix, ridged, sstep} from '../trinity/TrinityNature';
import {CanopyTree, DatePalm, FarRange, FlowerMeadow, LimestoneCliff, MountainRange} from '../engine/NatureKit';

/* ======================= GOLGOTHA ======================= */
/** ground height: a low knoll for the crosses (centre z≈0), the road at z≈4.5, the quarry floor to the right */
export const golgothaH: HFn = (x, z) => {
  const knoll = 1.25 * Math.exp(-((x * x) / 26 + ((z + 0.4) ** 2) / 10));
  const rough = (fbm(x * 0.35, z * 0.35, 71, 4) - 0.5) * 0.35 + (ridged(x * 0.2, z * 0.2, 72, 3) - 0.5) * 0.25;
  const road = -0.12 * Math.exp(-((z - 4.6) ** 2) / 0.5);
  const back = sstep(-6, -14, z) * 0.9;                                  // the ground rises slightly toward the city
  return knoll + rough * (0.5 + 0.5 * sstep(1, 3, Math.abs(x))) + road + back;
};
const G = {rock: C('#BEB49C'), rockL: C('#D6CDB6'), rockD: C('#8F8670'), soil: C('#A8957A'), dry: C('#B3A67C'), scrub: C('#7C7A52'), road: C('#9A8466')};
const golgothaCol: CFn = (x, z, y, slope) => {
  const n = fbm(x * 0.5, z * 0.5, 73, 4), f = fbm(x * 2.4, z * 2.4, 74, 2);
  let c = mix(mix(G.soil, G.rock, n), G.rockL, sstep(0.6, 0.85, f) * 0.5);
  c = mix(c, G.dry, sstep(0.52, 0.7, n) * (1 - slope) * 0.6);
  c = mix(c, G.scrub, sstep(0.66, 0.8, fbm(x * 0.9, z * 0.9, 75, 3)) * 0.55);
  c = mix(c, G.rockD, sstep(0.3, 0.7, slope) * 0.7);                     // bare rock on the steeper knoll faces
  c = mix(c, G.road, Math.exp(-((z - 4.6) ** 2) / 0.6) * 0.75);           // the road at the foot (Mark 15:29)
  return c;
};

/** crosses: x positions, feet heights (metres above the ground) and the crossbeam height above the feet */
export const CROSS = {
  thiefX: -2.4, christX: 0, otherX: 2.4, z: 0,
  thiefFeet: 0.72, christFeet: 1.0, beam: 1.1,
};
export const groundAt = (x: number, z = CROSS.z) => golgothaH(x, z);
export const feetY = (who: 'thief' | 'christ' | 'other') =>
  who === 'christ' ? groundAt(CROSS.christX) + CROSS.christFeet : who === 'thief' ? groundAt(CROSS.thiefX) + CROSS.thiefFeet : groundAt(CROSS.otherX) + CROSS.thiefFeet;

const WOOD = '#6E5238', WOOD_D = '#5A4230';
/** one rough timber cross: the upright set in the rock, the crossbeam (patibulum), a small footrest; `titulus` on Christ's */
const Cross: React.FC<{x: number; z: number; feet: number; titulus?: boolean}> = ({x, z, feet, titulus}) => {
  const g = golgothaH(x, z);
  const top = feet + CROSS.beam + (titulus ? 0.75 : 0.42);
  return (
    <group position={[x, 0, z - 0.14]}>
      <InkBox pos={[0, (g - 0.3 + top) / 2, 0]} size={[0.17, top - g + 0.3, 0.15]} color={WOOD} kind="painted" tex="wood" />
      <InkBox pos={[0, feet + CROSS.beam, 0.02]} size={[1.62, 0.15, 0.14]} color={WOOD_D} kind="painted" tex="wood" />
      <InkBox pos={[0, feet - 0.05, 0.1]} size={[0.3, 0.07, 0.2]} color={WOOD_D} kind="painted" tex="wood" edge={3} />
      {titulus && <InkBox pos={[0, feet + CROSS.beam + 0.6, 0.09]} size={[0.56, 0.2, 0.03]} color="#CDBB98" kind="painted" tex="wood" edge={3} />}
      {/* wedge stones at the foot */}
      <Boulder pos={[0.18, g - 0.05, 0.12]} r={0.16} color="#9A907A" seed={Math.round(x * 10) + 7} />
      <Boulder pos={[-0.2, g - 0.05, 0.05]} r={0.13} color="#8E846E" seed={Math.round(x * 10) + 9} />
    </group>
  );
};

/** A Second Temple rolling stone (cf. the tomb of Herod's family, Jerusalem): a THICK rough-hewn round of limestone, not a
    perfect disc — an uneven rim, chamfered edges, a slightly domed and pitted face. Axis along z (face toward the camera). */
const STONE_R = 0.66, STONE_T = 0.36;
const stoneHull = new THREE.MeshBasicMaterial({color: '#181512', side: THREE.BackSide});
const RollingStone: React.FC<{seed: number}> = ({seed}) => {
  const geo = React.useMemo(() => {
    const R = STONE_R, h = STONE_T / 2, c = 0.07;
    const prof = [new THREE.Vector2(0.001, -h), new THREE.Vector2(R * 0.55, -h - 0.015), new THREE.Vector2(R - c, -h),
      new THREE.Vector2(R, -h + c), new THREE.Vector2(R, h - c), new THREE.Vector2(R - c, h), new THREE.Vector2(R * 0.55, h + 0.015), new THREE.Vector2(0.001, h)];
    const g0 = new THREE.LatheGeometry(prof, 40);
    g0.deleteAttribute('normal');
    const g = mergeVertices(g0);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const a = Math.atan2(z, x), rr = Math.hypot(x, z);
      // uneven hand-cut rim (a few broad lumps + small chips) and a pitted, chisel-dressed face
      const rim = 1 + 0.035 * Math.sin(a * 3 + seed) + 0.022 * Math.sin(a * 7 + seed * 2.3) + 0.012 * Math.sin(a * 17 + seed * 5.1);
      const k = rr / R;
      const pit = (fbm(x * 6 + seed, z * 6, 91 + seed, 3) - 0.5) * 0.06 * k;
      p.setXYZ(i, x * (k > 0.5 ? rim : 1 + (rim - 1) * k * 2), y + Math.sign(y) * pit, z * (k > 0.5 ? rim : 1 + (rim - 1) * k * 2));
    }
    g.rotateX(Math.PI / 2);
    g.computeVertexNormals();
    return g;
  }, [seed]);
  return (
    <mesh geometry={geo} castShadow receiveShadow>
      <SurfaceMat color="#83775C" kind="painted" tex="rock" />
      <Ink threshold={35} />
      <mesh geometry={geo} material={stoneHull} scale={[1 + HULL_W / STONE_R, 1 + HULL_W / STONE_R, 1 + HULL_W / STONE_T]} />
    </mesh>
  );
};

/** the rock face with the rock-cut tombs (x 7…19, face at z ≈ −3.2). Tomb 0 = the new tomb (John 19:41). `roll[i]` 0 = shut,
    1 = rolled aside; `glow[i]` light from inside. */
export const TOMBS: {x: number; y: number}[] = [{x: 9.2, y: 0}, {x: 12.0, y: 0.25}, {x: 14.6, y: 0.1}, {x: 17.0, y: 0.4}, {x: 19.4, y: 0.2}];
export const TOMB_Z = -3.2;
export const tombFloor = (i: number) => golgothaH(TOMBS[i].x, TOMB_Z + 0.6) + TOMBS[i].y * 0;
/** v2 (opt-in, assessment 2026-12-09): one continuous LimestoneCliff with the five doors cut into hewn facades, instead of boxes */
const CLIFF = {x0: 4.8, x1: 23.6, y0: -0.4, h: 4.9, z: -3.5};
/** v3: the plane of the door openings in the hewn facades */
export const DOOR_Z = CLIFF.z - 0.13;
const cliffCuts = TOMBS.flatMap((tb) => {
  const y = golgothaH(tb.x, TOMB_Z + 0.6) + 0.1 - CLIFF.y0;
  // the low door (≈ 1.1 m: "stooping down", John 20:5) in a hewn facade, and to its left the hewn slot the stone rolls into
  return [{x: tb.x, w: 0.82, h: 1.08, y, facade: 0.5, depth: 1.2}, {x: tb.x - 1.15, w: 0, h: 1.05, y, facade: 0.72, depth: 0}];
});
/** v3: the stone sits against the hewn face (in the cut channel), not out in front of it */
const STONE_Z_V2 = CLIFF.z - 0.16 + STONE_T / 2 + 0.03;
/** the hillside the tombs are cut into (v3, owner 2026-12-10: "actually look like the tomb … in the mountain, no walls"):
    rises back from the crest of the cliff, rock and spring grass, olives and a cypress on it */
const hillH: HFn = (x, z) => {
  const crest = CLIFF.y0 + CLIFF.h * 0.92;
  const back = Math.max(0, -4.2 - z);
  const xn = x + (fbm(x * 0.4, z * 0.4, 81, 3) - 0.5) * 2.4 + (z + 4) * 0.12;    // an irregular, rocky flank (never a straight ramp)
  const ends = sstep(4.2, 9.0, xn) * sstep(24.5, 21.0, x) * sstep(-17, -11.5, z);   // …and melts back into the plain behind                       // the hill falls away at both ends of the face
  const h = crest + back * 0.32 + (fbm(x * 0.25, z * 0.25, 77, 4) - 0.5) * 1.1 + (ridged(x * 0.12, z * 0.12, 78, 3) - 0.5) * 0.8;
  return (z > -4.2 ? crest - (z + 4.2) * 4 : h) * ends + golgothaH(x, z) * (1 - ends);
};
const hillCol: CFn = (x, z, y, slope) => {
  const n = fbm(x * 0.6, z * 0.6, 79, 4);
  let c = mix(C('#A49A76'), C('#8C9258'), sstep(0.45, 0.65, n) * (1 - slope));    // dry soil ↔ spring grass
  c = mix(c, C('#C9BD9E'), sstep(0.35, 0.65, slope) * 0.8);                      // limestone showing on the steep parts
  return mix(c, C('#6E7444'), sstep(0.7, 0.85, fbm(x * 1.5, z * 1.5, 80, 2)) * 0.5);
};
const RockFace: React.FC<{roll: number[]; glow: number[]; v2?: boolean; stone?: 'disc' | 'plug'}> = ({roll, glow, v2, stone = 'disc'}) => (
  <group>
    {v2 && <Terrain id="gol-hill" x0={3.5} x1={25.5} z0={-17} z1={-3.6} res={0.25} h={hillH} col={hillCol} />}
    {v2 && [[7.6, -6.4, 0.9, 61, 'olive'], [11.5, -8.6, 1.0, 62, 'olive'], [15.2, -6.0, 0.85, 63, 'olive'], [19.6, -7.6, 1.05, 64, 'olive'],
      [13.4, -10.5, 1.1, 65, 'cypress'], [22.2, -9.4, 1.0, 66, 'cypress'], [9.2, -11.8, 1.1, 67, 'olive'], [5.9, -6.2, 0.85, 68, 'olive'], [6.6, -9.4, 0.95, 69, 'terebinth']].map(([x, z, sc, sd, k]) => (
      <CanopyTree key={`h${sd}`} pos={[x as number, hillH(x as number, z as number) - 0.05, z as number]} s={sc as number} seed={sd as number} kind={k as 'olive' | 'cypress' | 'terebinth'} t={0} rotY={sd as number} />
    ))}
    {v2 && [[5.2, -4.8, 0.7], [6.1, -7.6, 0.9], [7.4, -5.0, 0.6], [5.6, -10.5, 1.0]].map(([x, z, r], i) => (
      <Boulder key={`hb${i}`} pos={[x, hillH(x, z) - r * 0.35, z]} r={r} squash={0.6} color="#B8AE94" seed={760 + i} />
    ))}
    {v2 && <GrassTufts id="gol-hill-g" x0={5} x1={24} z0={-14} z1={-4.4} n={260} h={hillH} size={0.34} dry={0.45} />}
    {v2 && <LimestoneCliff x0={CLIFF.x0} x1={CLIFF.x1} y0={CLIFF.y0} h={CLIFF.h} z={CLIFF.z} seed={7} cuts={cliffCuts} color="#C9BD9E" />}
    {/* the quarried face: big stepped blocks of bedrock with ledges, scrub on top */}
    {!v2 && [[13.5, 2.2, -4.6, 15.5, 4.4, 2.4], [10.2, 4.6, -5.2, 7, 1.4, 2.6], [16.8, 4.9, -5.4, 7.5, 1.6, 2.8], [21.5, 2.6, -4.9, 4, 5.2, 2.6],
      [6.6, 1.6, -4.4, 2.2, 3.6, 2.2]].map(([x, y, z, w, h, d], i) => (
      <InkBox key={i} pos={[x, y, z]} size={[w, h, d]} color={i % 2 ? '#B2A68A' : '#A69A7E'} kind="painted" tex="rock" />
    ))}
    {/* weathered detail: jutting ledges, fallen blocks, cracks and scrub along the top */}
    {/* faint water stains running down from the top edge */}
    {!v2 && Array.from({length: 12}).map((_, i) => {
      const x = 6.2 + i * 1.4 + Math.sin(i * 3.1) * 0.4, h = 1.2 + ((i * 29) % 6) * 0.3;
      return <InkBox key={`st${i}`} pos={[x, 4.3 - h / 2, -3.39]} size={[0.3 + (i % 3) * 0.15, h, 0.01]} color={i % 2 ? '#ABA084' : '#A69A7E'} kind="painted" tex="rock" edge={0} shadow={false} />;
    })}
    {/* the natural rock above the quarried face: big weathered boulders break the straight top edge */}
    {Array.from({length: 16}).map((_, i) => {
      const x = 5.6 + i * 1.12 + Math.sin(i * 2.7) * 0.35, y = 4.5 + ((i * 53) % 7) * 0.12;
      return <Boulder key={`l${i}`} pos={[x, y, -4.2 - (i % 3) * 0.35]} r={0.75 + ((i * 31) % 5) * 0.16} squash={0.7} color={i % 2 ? '#9C9076' : '#ADA184'} seed={300 + i} />;
    })}
    {/* rock spurs at both ends so the face reads as cut into a hillside, not a wall */}
    {[[5.2, 1.4, -3.0, 1.5, 310], [5.6, 2.8, -3.6, 1.3, 311], [23.2, 1.6, -3.3, 1.7, 312], [22.6, 3.4, -3.9, 1.4, 313]].map(([x, y, z, r, sd]) => (
      <Boulder key={`s${sd}`} pos={[x, y, z]} r={r} squash={0.8} color="#A0957A" seed={sd} />
    ))}
    {/* scattered dressed-stone chips at the foot of the face */}
    {Array.from({length: 14}).map((_, i) => (
      <Boulder key={`ch${i}`} pos={[6.4 + i * 1.2 + Math.cos(i) * 0.3, golgothaH(6.4 + i * 1.2, -2.85) - 0.02, -2.85 + (i % 3) * 0.18]} r={0.07 + (i % 3) * 0.04} color="#B5AA90" seed={400 + i} />
    ))}
    {!v2 && Array.from({length: 18}).map((_, i) => {
      const x = 6.4 + i * 0.85 + Math.cos(i * 1.9) * 0.25;
      if (TOMBS.some((tb) => Math.abs(x - tb.x) < 1.1)) return null;
      return <InkBox key={`c${i}`} pos={[x, 1.2 + ((i * 17) % 5) * 0.35, -3.36]} size={[0.035, 0.9 + (i % 3) * 0.5, 0.02]} rot={[0, 0, (i % 2 ? 0.25 : -0.2)]} color="#4A4234" edge={0} shadow={false} />;
    })}
    {Array.from({length: 9}).map((_, i) => (
      <Boulder key={`b${i}`} pos={[6.8 + i * 1.7, golgothaH(6.8 + i * 1.7, -2.7) - 0.05, -2.7 + (i % 2) * 0.3]} r={0.2 + (i % 3) * 0.1} color="#8E846C" seed={200 + i} />
    ))}
    <GrassTufts id="gol-ledge" x0={6} x1={23} z0={-5.6} z1={-3.6} n={160} h={(x, z) => (z < -4.2 ? 5.6 : 4.4) + Math.sin(x * 1.3) * 0.15} size={0.32} dry={0.6} />
    {TOMBS.map((tb, i) => {
      const fy = golgothaH(tb.x, TOMB_Z + 0.6);
      const r = clamp01(roll[i] ?? 0), gl = clamp01(glow[i] ?? 0);
      const dx = -1.15 * r;                                               // the stone rolls left along its channel
      return (
        <group key={i} position={[tb.x, 0, 0]}>
          {/* smoothed panel around the low doorway */}
          {/* the smoothed panel (front face at TOMB_Z + 0.12) */}
          {!v2 && <InkBox pos={[0, fy + 1.0, TOMB_Z + 0.06]} size={[1.9, 2.0, 0.12]} color="#AFA387" kind="painted" tex="rock" edge={3} />}
          {/* a cut stone frame standing proud of the panel (front at + 0.18) — separate depths, so nothing flickers */}
          {!v2 && <InkBox pos={[0, fy + 0.68, TOMB_Z + 0.15]} size={[1.06, 1.22, 0.06]} color="#958A6E" kind="painted" tex="stone" edge={3} shadow={false} />}
          {/* the low doorway: a dark opening (+ 0.21), with a soft warm light from deep inside when glow > 0 */}
          <mesh position={[0, fy + 0.62, v2 ? CLIFF.z - 0.13 : TOMB_Z + 0.21]}>
            <planeGeometry args={[0.78, 1.0]} />
            <meshBasicMaterial color={new THREE.Color('#0B0806').lerp(new THREE.Color('#5A3E22'), gl * (v2 ? 0.3 : 0.9))} />
          </mesh>
          {/* the track: a groove cut into the bedrock, sloping slightly down toward the door, with a raised lip at the front */}
          {!v2 && <InkBox pos={[-0.62, fy - 0.02, TOMB_Z + 0.44]} size={[2.9, 0.06, 0.46]} color="#6E654F" kind="painted" tex="rock" edge={2} shadow={false} />}
          {!v2 && <InkBox pos={[-0.62, fy + 0.07, TOMB_Z + 0.73]} size={[2.9, 0.16, 0.1]} color="#A29678" kind="painted" tex="rock" edge={2} />}
          {/* the guide wall: a low wall of rock in front of the slot where the stone rests when it is rolled aside */}
          {!v2 && <InkBox pos={[-1.42, fy + 0.34, TOMB_Z + 0.89]} size={[1.25, 0.68, 0.16]} color="#988C72" kind="painted" tex="rock" edge={3} />}
          {/* the rolling stone (rolls left along the track into the slot behind the guide wall) */}
          {stone === 'disc' && <group position={[dx, fy + STONE_R - 0.02, v2 ? STONE_Z_V2 : TOMB_Z + 0.44]} rotation={[0, 0, r * 1.15 / STONE_R]}>
            <RollingStone seed={i + 3} />
          </group>}
          {/* opt-in (Ultra T18): the usual closing stone of the period, a squared PLUG block (over 98 % of the tombs round
              Jerusalem): in the doorway when shut; pulled out and leaned on the rock beside the door when open */}
          {stone === 'plug' && (() => { const z0 = (v2 ? CLIFF.z - 0.16 : TOMB_Z + 0.2) + 0.25; return (
            <group position={[1.12 * r, fy + 0.5 - 0.03 * r, z0 + 0.34 * r]} rotation={[-0.2 * r, 0.25 * r, 0.1 * r]}>
              <InkBox pos={[0, 0, 0]} size={[0.98, 1.0, 0.3]} color="#BDB296" kind="painted" tex="stone" edge={3} />
              <InkBox pos={[0, 0.02, -0.22]} size={[0.74, 0.86, 0.16]} color="#A99E82" kind="painted" tex="stone" edge={3} />
            </group>
          ); })()}
          {/* the wedge stone that keeps it shut (kicked aside once it rolls) */}
          {stone === 'disc' && <Boulder pos={[0.74 + r * 0.5, fy + 0.06, (v2 ? STONE_Z_V2 + 0.22 : TOMB_Z + 0.66) + r * 0.2]} r={0.11} color="#8E846C" seed={520 + i} />}
        </group>
      );
    })}
  </group>
);

/** Jerusalem beyond (v3, owner 2026-12-10: "more detailed … accurate"): Golgotha lay just OUTSIDE the north-west wall, by the
    Gennath gate and Herod's palace with its three great towers (Hippicus, Phasael, Mariamne — Josephus, War 5.4.3). Seen from
    there: the wall of big pale Herodian ashlars with towers of different sizes, the three towers rising high, the palace behind,
    flat-roofed houses climbing the hill with roof parapets and a few upper rooms, cypresses in courtyards, the Temple gleaming
    white-and-gold to the east, the long Mount of Olives ridge behind it. Between the knoll and the wall: an olive grove, dry-stone
    field walls and a cypress or two (detail densest near the focus, simpler with distance). */
const towerXs: [number, number, number][] = [[-38, 3.0, 8], [-29, 2.6, 7.4], [-6, 2.8, 7.8], [3, 3.2, 8.4], [12, 2.6, 7.2], [21, 3.0, 8], [31, 2.8, 7.6], [41, 3.0, 8]];
const HEROD: [number, number, number, number][] = [[-21.5, 3.6, 15.5, 0], [-16.8, 4.2, 13.5, 1], [-12.6, 3.2, 11.5, 2]];   // x, w, h
const CityBeyond: React.FC = () => (
  <group>
    {/* the Mount of Olives ridge (east, behind the Temple) and the hills beyond — real ridges, never a pyramid */}
    <MountainRange z={-96} x0={-90} x1={110} depth={26} amp={11} base={-1} seed={21} low="#8E8A68" mid="#9A927A" high="#B8B09A" peakX={30} res={1.4} />
    <FarRange z={-130} amp={9} seed={22} color="#8A8478" haze="#9A8E7C" hazeK={0.5} />
    {/* the wall: Herodian ashlar, a lighter coping band, towers of varied size with slit windows and crenels */}
    <InkBox pos={[0, 3.0, -34]} size={[90, 6.0, 1.6]} color="#C2B392" kind="painted" tex="stone" />
    <InkBox pos={[0, 6.1, -33.15]} size={[90, 0.25, 0.2]} color="#D2C4A4" kind="painted" tex="stone" edge={2} shadow={false} />
    {towerXs.map(([x, w, h]) => (
      <group key={x}>
        <InkBox pos={[x, h / 2, -33.6]} size={[w, h, w]} color="#B8A988" kind="painted" tex="stone" />
        <InkBox pos={[x, h + 0.1, -33.6 + w / 2 + 0.06]} size={[w + 0.2, 0.22, 0.14]} color="#CFC0A0" kind="painted" tex="stone" edge={2} shadow={false} />
        {[-1, 0, 1].map((k) => <InkBox key={k} pos={[x + k * w * 0.34, h + 0.5, -33.6 + w / 2 - 0.1]} size={[w * 0.2, 0.6, 0.35]} color="#B0A180" kind="painted" tex="stone" edge={2} shadow={false} />)}
        <InkBox pos={[x, h * 0.62, -33.6 + w / 2 + 0.03]} size={[0.16, 0.6, 0.04]} color="#2E251C" edge={0} shadow={false} />
      </group>
    ))}
    {Array.from({length: 60}).map((_, i) => <InkBox key={`cr${i}`} pos={[-44 + i * 1.5, 6.55, -33.4]} size={[0.75, 0.7, 0.5]} color="#BCAD8C" kind="painted" tex="stone" edge={2} shadow={false} />)}
    {/* Herod's three towers by the palace (the tallest things on the skyline here) */}
    {HEROD.map(([x, w, h, i]) => (
      <group key={`hr${i}`}>
        <InkBox pos={[x, h * 0.36, -34.4]} size={[w, h * 0.72, w]} color="#BFAF8C" kind="painted" tex="stone" />
        <InkBox pos={[x, h * 0.72 + (h * 0.28) / 2, -34.4]} size={[w * 0.82, h * 0.28, w * 0.82]} color="#C9BA98" kind="painted" tex="stone" />
        <InkBox pos={[x, h * 0.72 + 0.12, -34.4 + w / 2 + 0.05]} size={[w + 0.3, 0.24, 0.2]} color="#D6C8A8" kind="painted" tex="stone" edge={2} shadow={false} />
        {[-1, 0, 1].map((k) => <InkBox key={k} pos={[x + k * w * 0.28, h + 0.35, -34.4 + w * 0.41 - 0.1]} size={[w * 0.16, 0.7, 0.3]} color="#BBAC8A" kind="painted" tex="stone" edge={2} shadow={false} />)}
        {[0.45, 0.82].map((f) => <InkBox key={f} pos={[x, h * f, -34.4 + (f > 0.72 ? w * 0.41 : w / 2) + 0.03]} size={[0.32, 0.55, 0.04]} color="#2E251C" edge={0} shadow={false} />)}
      </group>
    ))}
    {/* Herod's palace behind the towers: a long colonnaded hall */}
    <InkBox pos={[-4, 8.2, -42]} size={[22, 4.4, 6]} color="#D8CCB0" kind="painted" tex="stone" edge={2} />
    {Array.from({length: 13}).map((_, i) => <InkBox key={`pc${i}`} pos={[-14.4 + i * 1.73, 7.8, -38.9]} size={[0.32, 3.4, 0.32]} color="#E8DEC8" kind="painted" tex="stone" edge={2} shadow={false} />)}
    <InkBox pos={[-4, 10.55, -40.5]} size={[22.6, 0.4, 3.4]} color="#C8BA9A" kind="painted" tex="stone" edge={2} shadow={false} />
    {/* the Gennath ("Garden") gate: an arched opening between two piers */}
    <group position={[-9.6, 0, -33.1]}>
      <InkBox pos={[0, 1.6, 0]} size={[2.4, 3.2, 0.2]} color="#2E251C" edge={2} shadow={false} />
      {[-1, 1].map((k) => <InkBox key={k} pos={[k * 1.55, 2.1, 0.12]} size={[0.7, 4.2, 0.3]} color="#CDBE9C" kind="painted" tex="stone" edge={2} />)}
      <InkBox pos={[0, 3.55, 0.12]} size={[3.8, 0.55, 0.3]} color="#D2C4A2" kind="painted" tex="stone" edge={2} />
    </group>
    {/* houses climbing the hill: flat roofs, parapets, a few upper rooms and stairs, dark doors and small high windows */}
    {Array.from({length: 34}).map((_, i) => {
      const row = i % 4, x = -34 + (i * 2.35) % 70 + row * 0.9, z = -37.5 - row * 2.6, rise = row * 0.9 + Math.max(0, x) * 0.04;
      const h = 2.0 + ((i * 37) % 9) * 0.22, w = 2.0 + ((i * 13) % 5) * 0.25;
      return (
        <group key={i}>
          <InkBox pos={[x, 5.0 + rise + h / 2, z]} size={[w, h, 2.1]} color={['#D8C9A8', '#CBBB98', '#DDD0B2', '#C4B390'][i % 4]} kind="painted" tex="plaster" edge={2} />
          <InkBox pos={[x, 5.15 + rise + h, z + 1.0]} size={[w, 0.3, 0.12]} color="#C2B28F" kind="painted" tex="plaster" edge={2} shadow={false} />
          {i % 5 === 0 && <InkBox pos={[x - w * 0.22, 5.0 + rise + h + 0.6, z - 0.2]} size={[w * 0.45, 1.2, 1.2]} color="#D2C4A4" kind="painted" tex="plaster" edge={2} />}
          {i % 3 === 0 && <InkBox pos={[x - w * 0.25, 5.0 + rise + h * 0.62, z + 1.07]} size={[0.3, 0.4, 0.04]} color="#3A2E24" edge={0} shadow={false} />}
          {i % 4 === 1 && <InkBox pos={[x + w * 0.2, 5.0 + rise + 0.55, z + 1.07]} size={[0.5, 1.0, 0.04]} color="#3A2E24" edge={0} shadow={false} />}
        </group>
      );
    })}
    {[[-25, -38.5], [-2, -39.2], [8.5, -40.5], [16, -38.6], [27, -41]].map(([x, z], i) => (
      <CanopyTree key={`cc${i}`} pos={[x, 5.0 + Math.max(0, x) * 0.04 + 0.6, z]} s={1.3} seed={90 + i} kind="cypress" t={0} ink="none" />
    ))}
    {/* the Temple to the east: the platform with the Royal Stoa colonnade, the white sanctuary with its gold-plated top */}
    <InkBox pos={[24, 7.0, -52]} size={[22, 4, 12]} color="#E0D6BE" kind="painted" tex="stone" edge={2} />
    {Array.from({length: 16}).map((_, i) => <InkBox key={`ts${i}`} pos={[13.6 + i * 1.4, 9.7, -46.2]} size={[0.3, 1.5, 0.3]} color="#F0E8D6" kind="painted" tex="stone" edge={2} shadow={false} />)}
    <InkBox pos={[24, 10.6, -47.4]} size={[22.4, 0.35, 2.2]} color="#D6CBB2" kind="painted" tex="stone" edge={2} shadow={false} />
    <InkBox pos={[25, 12.6, -52]} size={[5.4, 7.2, 5.4]} color="#F2ECDD" kind="painted" tex="stone" edge={2} />
    <InkBox pos={[25, 14.9, -49.25]} size={[3.2, 2.6, 0.1]} color="#C9A24A" kind="painted" edge={2} shadow={false} />
    <InkBox pos={[25, 16.35, -52]} size={[5.8, 0.4, 5.8]} color="#D9B45A" kind="painted" edge={2} />
  </group>
);

/** between the knoll and the wall: an olive grove, dry-stone field walls (rows of small stones), a few cypresses */
const Valley: React.FC<{t: number}> = ({t}) => (
  <group>
    {[[-17, -14, 1.0, 1], [-11, -17.5, 1.1, 2], [-4.5, -15.5, 0.95, 3], [3.5, -18, 1.15, 4], [-1.5, -12.5, 1.0, 5], [15.5, -19.5, 1.1, 6],
      [-21, -21, 1.2, 7], [-8, -23, 1.2, 8], [6.5, -24, 1.2, 9], [19, -25, 1.2, 10]].map(([x, z, sc, sd]) => (
      <CanopyTree key={`v${sd}`} pos={[x, golgothaH(x, z) - 0.05, z]} s={sc} seed={140 + sd} kind="olive" t={t} rotY={sd * 1.3} />
    ))}
    {[[-14, -27, 1.2, 1], [1, -28.5, 1.25, 2], [12, -28, 1.15, 3]].map(([x, z, sc, sd]) => (
      <CanopyTree key={`vc${sd}`} pos={[x, golgothaH(x, z) - 0.05, z]} s={sc} seed={160 + sd} kind="cypress" t={t} />
    ))}
    {/* field walls: low lines of rough stones following the slope */}
    {[[-24, 6, -12.5], [-22, 22, -20.5], [-26, 12, -26.5]].flatMap(([xa, xb, z], w) => Array.from({length: Math.round((xb - xa) / 0.55)}).map((_, i) => {
      const x = xa + i * 0.55, zz = z + Math.sin(x * 0.2 + w) * 0.6;
      return <Boulder key={`fw${w}_${i}`} pos={[x, golgothaH(x, zz) + 0.05, zz]} r={0.26 + ((i * 7 + w) % 3) * 0.05} squash={0.8} color={i % 2 ? '#B2A88E' : '#A69C82'} seed={600 + w * 50 + i} />;
    }))}
  </group>
);

export const GolgothaSet: React.FC<{t: number; roll?: number[]; glow?: number[]; crosses?: boolean; v2?: boolean; /** opt-in (Ultra T18): 'plug' = a squared plug stone instead of the rolling disc */ stone?: 'disc' | 'plug'}> = ({t, roll = [1, 0, 0, 0, 0], glow = [0, 0, 0, 0, 0], crosses = true, v2, stone}) => (
  <group>
    <Terrain id="golgotha" x0={-24} x1={30} z0={-22} z1={14} res={0.25} h={golgothaH} col={golgothaCol} />
    {crosses && (
      <group>
        <Cross x={CROSS.thiefX} z={CROSS.z} feet={feetY('thief')} />
        <Cross x={CROSS.christX} z={CROSS.z} feet={feetY('christ')} titulus />
        <Cross x={CROSS.otherX} z={CROSS.z} feet={feetY('other')} />
      </group>
    )}
    <RockFace roll={roll} glow={glow} v2={v2} stone={stone} />
    {/* the garden in front of the tombs: olives, flowers, grass */}
    {(v2 ? [[6.2, -1.4, 0.75, 41], [21.6, -1.2, 0.9, 45], [23.8, -2.2, 0.8, 46], [7.6, 1.6, 0.6, 47]] : [[6.4, -2.1, 0.7, 41], [10.9, -2.6, 0.62, 42], [13.3, -2.5, 0.72, 43], [18.2, -2.4, 0.78, 44], [21.0, -1.6, 0.9, 45]]).map(([x, z, s, sd]) => (
      v2 ? <CanopyTree key={sd} pos={[x, golgothaH(x, z) - 0.05, z]} s={s * 1.05} seed={sd} kind="olive" t={t} rotY={sd} />
        : <Tree key={sd} pos={[x, golgothaH(x, z) - 0.05, z]} s={s} seed={sd} kind="olive" t={t} rotY={sd} />
    ))}
    <GrassTufts id="gol-garden" x0={6} x1={22} z0={-2.6} z1={3} n={420} h={golgothaH} size={0.3} dry={0.4}
      avoid={(x, z) => TOMBS.some((tb) => Math.abs(x - tb.x) < 1.6 && z < -1.6)} />
    {v2 ? <FlowerMeadow id="gol-flowers2" x0={6} x1={22} z0={-2.2} z1={3} n={300} h={golgothaH} mix={{anemone: 0.55, chamomile: 0.35, cyclamen: 0.1}} t={t}
        avoid={(x, z) => TOMBS.some((tb) => Math.abs(x - tb.x) < 1.6 && z < -1.6)} />
      : <Wildflowers id="gol-flowers" x0={6} x1={22} z0={-2.2} z1={3} n={260} h={golgothaH}
        avoid={(x, z) => TOMBS.some((tb) => Math.abs(x - tb.x) < 1.6 && z < -1.6)} />}
    {/* dry grass and stones on the knoll and along the road */}
    <GrassTufts id="gol-knoll" x0={-12} x1={6} z0={-5} z1={6} n={360} h={golgothaH} size={0.26} dry={0.75}
      avoid={(x, z) => [CROSS.thiefX, CROSS.christX, CROSS.otherX].some((cx) => Math.abs(x - cx) < 0.6 && Math.abs(z) < 0.6)} />
    {[[-5.2, 1.8, 0.5, 1], [-7.4, -1.6, 0.7, 2], [4.4, 2.4, 0.45, 3], [-3.6, 3.2, 0.35, 4], [3.1, -2.6, 0.55, 5], [-9.6, 2.6, 0.6, 6], [1.2, 3.6, 0.3, 7]].map(([x, z, r, sd]) => (
      <Boulder key={sd} pos={[x, golgothaH(x, z) - 0.06, z]} r={r} color="#A89E86" seed={sd + 60} />
    ))}
    {[[-11, -6.5, 1.0, 51], [-15.5, -3.2, 1.1, 52], [-19, -8, 1.2, 53]].map(([x, z, s, sd]) => (
      v2 ? <CanopyTree key={sd} pos={[x, golgothaH(x, z) - 0.05, z]} s={s * 1.05} seed={sd} kind="olive" t={t} rotY={sd * 0.7} />
        : <Tree key={sd} pos={[x, golgothaH(x, z) - 0.05, z]} s={s} seed={sd} kind="olive" t={t} rotY={sd * 0.7} />
    ))}
    {/* v3: spring on the knoll (Passover falls in March–April: the rains have just ended, the rocky hills are green-gold with
        anemones and chamomile) — sparse, in clusters, never on the paths round the crosses; limestone outcrops break it up */}
    {v2 && <FlowerMeadow id="gol-knoll-fl" x0={-12} x1={6} z0={-4} z1={6} n={140} h={golgothaH} mix={{anemone: 0.45, chamomile: 0.4, mustard: 0.15}} t={t}
      avoid={(x, z) => [CROSS.thiefX, CROSS.christX, CROSS.otherX].some((cx) => Math.abs(x - cx) < 1.2 && Math.abs(z) < 1.6) || (Math.abs(x) < 4.5 && z > 0.3 && z < 2.4)} />}
    {v2 && [[-6.4, -2.8, 0.9, 1], [-8.8, 0.6, 0.7, 2], [5.6, -1.2, 0.8, 3], [-4.2, 4.6, 0.55, 4], [7.4, 3.6, 0.6, 5]].map(([x, z, r, sd]) => (
      <group key={`oc${sd}`}>
        <Boulder pos={[x, golgothaH(x, z) - 0.1, z]} r={r} squash={0.55} color="#B9AF96" seed={700 + sd} />
        <Boulder pos={[x + r * 0.9, golgothaH(x + r, z + 0.3) - 0.08, z + 0.3]} r={r * 0.55} squash={0.6} color="#AEA48A" seed={720 + sd} />
      </group>
    ))}
    {v2 && <Valley t={t} />}
    <CityBeyond />
  </group>
);

/* ======================= PARADISE ======================= */
export const paradiseH: HFn = (x, z) => {
  const roll = (fbm(x * 0.12, z * 0.12, 81, 3) - 0.5) * 1.2 * sstep(2, 7, Math.abs(x));
  const stream = -0.28 * Math.exp(-((x - (3.4 + Math.sin(z * 0.35) * 1.2)) ** 2) / 0.35);
  return roll + stream + sstep(-14, -30, z) * 2.2;
};
const P = {g: C('#6E9A4A'), gL: C('#9CC060'), gD: C('#4E7A38'), path: C('#D8C49A'), water: C('#7FB2C8')};
const paradiseCol: CFn = (x, z, y) => {
  const n = fbm(x * 0.4, z * 0.4, 82, 4), f = fbm(x * 2, z * 2, 83, 2);
  let c = mix(mix(P.gD, P.g, n * 1.3), P.gL, sstep(0.55, 0.8, f) * 0.6);
  const pathK = Math.exp(-((x - Math.sin(z * 0.25) * 0.5) ** 2) / 0.35) * sstep(3, 2, z);
  c = mix(c, P.path, pathK * 0.85);
  c = mix(c, P.water, sstep(-0.08, -0.2, y) * 0.9);
  return c;
};
export const PARADISE = {gateZ: -3.2, christ: [0, 0, -7.4] as V3};
export const ParadiseSet: React.FC<{t: number; gate: number}> = ({t, gate}) => {
  const open = clamp01(gate);
  return (
    <group>
      <Terrain id="paradise" x0={-26} x1={26} z0={-34} z1={10} res={0.25} h={paradiseH} col={paradiseCol} />
      {/* the stream (a bright ribbon of water) */}
      <mesh position={[3.4, -0.16, -4]} rotation={[-Math.PI / 2, 0, 0.12]}>
        <planeGeometry args={[0.9, 30]} />
        <meshStandardMaterial color="#8CC4DA" roughness={0.35} metalness={0} />
      </mesh>
      {/* the gateway: two white stone piers, an arch, low garden walls, two gold-bronze doors swinging inward */}
      <group position={[0, 0, PARADISE.gateZ]}>
        <Column pos={[-1.35, 0, 0]} h={3.2} r={0.24} color="#EFE6D2" kind="painted" tex="stone" />
        <Column pos={[1.35, 0, 0]} h={3.2} r={0.24} color="#EFE6D2" kind="painted" tex="stone" />
        <Arch pos={[0, 3.2, 0]} span={2.7} depth={0.6} band={0.34} color="#F2EAD8" kind="painted" tex="stone" />
        {[-1, 1].map((sd) => (
          <InkBox key={sd} pos={[sd * 5.4, 0.6, 0]} size={[8, 1.2, 0.5]} color="#E6DCC4" kind="painted" tex="stone" />
        ))}
        {[-1, 1].map((sd) => (
          <group key={`d${sd}`} position={[sd * 1.2, 0, 0]} rotation={[0, sd * open * 1.35, 0]}>
            <InkBox pos={[-sd * 0.6, 1.4, 0]} size={[1.18, 2.8, 0.08]} color="#C9A24A" kind="painted" tex="wood" edge={3} />
            {[0.55, 1.4, 2.25].map((py) => (
              <InkBox key={py} pos={[-sd * 0.6, py, 0.05]} size={[0.86, 0.64, 0.04]} color="#B48A36" kind="painted" tex="wood" edge={2} />
            ))}
            <InkCylinder pos={[-sd * 0.12, 1.4, 0.09]} rot={[Math.PI / 2, 0, 0]} r={0.06} h={0.04} seg={12} color="#8A6A2A" />
          </group>
        ))}
      </group>
      {/* v3 (owner 2026-12-10: "better animated trees … what trees are most appealing"): a garden of the trees the Bible's
          gardens are made of — olives (silver-green, gnarled), figs (broad bright green), almonds in white-pink blossom (the first
          tree to flower in spring), tall dark cypresses as vertical accents, and date palms along the stream. Big–medium–small,
          grouped in clusters with open lawn between, the path and the view to Christ kept clear. */}
      {([[-4.4, -1.6, 1.0, 1, 'olive'], [-6.9, -6.2, 1.1, 3, 'fig'], [6.6, -7.4, 1.0, 4, 'almond'], [-3.3, -10.6, 1.1, 5, 'almond'],
        [-9.8, -12.4, 1.2, 7, 'olive'], [9.8, -12.0, 1.15, 8, 'fig'], [-12.4, -4.2, 1.1, 9, 'olive'], [-1.6, -16.5, 1.3, 11, 'olive'],
        [-5.6, -3.4, 1.0, 13, 'cypress'], [-8.2, -9.2, 1.1, 14, 'cypress'], [11.8, -6.0, 1.1, 15, 'cypress'], [-14.5, -9.0, 1.2, 16, 'almond'],
        [13.6, -15.5, 1.2, 17, 'olive'], [7.8, -17.5, 1.3, 12, 'cypress']] as [number, number, number, number, string][]).map(([x, z, sc, sd, k]) => (
        <CanopyTree key={sd} pos={[x, paradiseH(x, z) - 0.05, z]} s={sc} seed={sd + 100} kind={k as 'olive' | 'fig' | 'almond' | 'cypress'} t={t} rotY={sd * 0.9} />
      ))}
      {[[4.6, -1.2, 1.0, 1, 0.3], [5.4, -4.8, 0.9, 2, 0.2], [2.4, -8.6, 1.05, 3, 0.25], [5.2, -11.5, 1.1, 4, 0.18], [3.0, -15.5, 1.15, 5, 0.3]].map(([x, z, sc, sd, ln]) => (
        <DatePalm key={`p${sd}`} pos={[x, paradiseH(x, z) - 0.05, z]} s={sc} seed={sd + 30} t={t} lean={ln} />
      ))}
      <GrassTufts id="par-grass" x0={-14} x1={14} z0={-16} z1={6} n={700} h={paradiseH} size={0.3} dry={0.05}
        avoid={(x, z) => Math.abs(x - Math.sin(z * 0.25) * 0.5) < 0.7 && z < 3} />
      <Wildflowers id="par-flowers" x0={-14} x1={14} z0={-16} z1={6} n={900} h={paradiseH}
        avoid={(x, z) => Math.abs(x - Math.sin(z * 0.25) * 0.5) < 0.7 && z < 3} />
      {/* v3: real mountains (ridged peaks, valleys, spurs) at two depths + a far hazy range — the old low-poly hill read as a pyramid */}
      <MountainRange z={-58} x0={-80} x1={80} depth={22} amp={13} base={-0.5} seed={41} low="#7FA258" mid="#8E9A72" high="#D8DCC8" peakX={-14} res={0.9} />
      <MountainRange z={-84} x0={-110} x1={110} depth={26} amp={22} base={-1} seed={44} low="#86A270" mid="#9AA28C" high="#EEF0E6" peakX={26} res={1.2} />
      <FarRange z={-120} amp={14} seed={46} color="#9EB4B0" haze="#E8ECD8" hazeK={0.55} />
    </group>
  );
};

/* ======================= PAUL'S ROOM ======================= */
export const PaulRoomSet: React.FC = () => (
  <group>
    <InkBox pos={[0, -0.05, -1]} size={[10, 0.1, 10]} color="#7A6248" kind="painted" tex="stone" edge={2} />
    <InkBox pos={[0, 1.8, -2.6]} size={[8, 3.6, 0.3]} color="#B39A78" kind="painted" tex="plaster" />
    <InkBox pos={[-2.6, 1.8, -0.5]} size={[0.3, 3.6, 5]} color="#A88E6C" kind="painted" tex="plaster" />
    {/* arched window with the night outside */}
    <mesh position={[1.4, 2.0, -2.44]}><planeGeometry args={[0.9, 1.1]} /><meshBasicMaterial color="#1E2A50" /></mesh>
    <Arch pos={[1.4, 2.55, -2.42]} span={0.9} depth={0.12} band={0.14} color="#C8B08A" kind="painted" tex="stone" />
    <InkBox pos={[1.4, 1.42, -2.36]} size={[1.1, 0.08, 0.2]} color="#C8B08A" kind="painted" tex="stone" edge={2} />
    {/* a shelf of scrolls and codices */}
    <InkBox pos={[-1.2, 1.9, -2.32]} size={[1.6, 0.06, 0.32]} color="#5E4430" kind="painted" tex="wood" edge={2} />
    {[-1.75, -1.5, -1.25, -1.0, -0.72].map((x, i) => (
      <InkCylinder key={i} pos={[x, 2.0, -2.3]} rot={[0, 0, Math.PI / 2]} r={0.07} h={0.22 + (i % 2) * 0.05} seg={10} color={i % 2 ? '#E2D2AE' : '#D6C49C'} kind="painted" tex="plaster" />
    ))}
    <InkBox pos={[-0.45, 2.04, -2.3]} size={[0.24, 0.2, 0.18]} color="#6A3A22" kind="painted" tex="wood" edge={2} />
    {/* a water jar in the corner */}
    <InkCylinder pos={[-2.1, 0.32, -2.1]} r={0.22} rTop={0.14} h={0.64} seg={14} color="#A8714A" kind="painted" tex="plaster" />
  </group>
);
/** the writing table drawn IN FRONT of Paul (foreground canvas): top at y 0.72 under his forearms, the codex, inkpot, lamp */
export const DESK_TOP = 0.72;
export const PaulDesk: React.FC<{px: number; pz: number}> = ({px, pz}) => (
  <group position={[px, 0, pz + 0.3]}>
    <InkBox pos={[0, DESK_TOP - 0.04, 0]} size={[1.5, 0.08, 0.66]} color="#6E5034" kind="painted" tex="wood" />
    <InkBox pos={[0, DESK_TOP / 2 - 0.04, 0.3]} size={[1.42, DESK_TOP - 0.1, 0.06]} color="#5A4028" kind="painted" tex="wood" />
    {/* the open codex (two pages) */}
    <InkBox pos={[0.1, DESK_TOP + 0.012, -0.05]} size={[0.62, 0.02, 0.36]} color="#EADDBE" kind="painted" tex="plaster" edge={2} />
    {/* inkpot on the writing-hand side */}
    <InkCylinder pos={[0.55, DESK_TOP + 0.05, -0.08]} r={0.05} rTop={0.035} h={0.1} seg={12} color="#3A2A22" kind="painted" />
    {/* clay oil lamp on the far side */}
    <InkCylinder pos={[-0.5, DESK_TOP + 0.035, -0.12]} r={0.09} rTop={0.06} h={0.07} seg={14} color="#B5643A" kind="painted" />
  </group>
);
export const LAMP_POS = (px: number, pz: number): V3 => [px - 0.5, DESK_TOP + 0.1, pz + 0.18];
