/* THE PLACES of "Daniel was about eighty" as stylized 3D sets (metres; y = 0 is the floor). Era cards: docs/daniel80/cards.md.
   Rule for every set here: the tall frame is only about 24 degrees wide, so a set is what lies in a narrow wedge behind the
   person. Nothing here is taller than it has to be to fill that wedge. */
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {InkBox, V3} from '../engine/Stylized3DEnvironment';
import {PaintedMat} from '../engine/PaintedLight';
import {FlatBox, Ground, Paving, Wall} from '../engine/sets/Kit';
import {DatePalm} from '../engine/NatureKit';

/* ------------------------------------------------------------------------------------------- glazed-brick reliefs */
/** the outline of a striding beast facing +x, about 2.2 long and 1.15 high (the lions of the Processional Way) */
const BEAST: [number, number][] = [
  [-0.92, 0.8], [-0.8, 0.94], [-0.3, 0.92], [0.2, 0.9], [0.48, 1.0], [0.66, 1.14], [0.88, 1.13], [1.0, 1.05], [1.1, 0.95], [1.06, 0.85], [0.9, 0.8], [0.8, 0.62],
  [0.86, 0.34], [0.98, 0.06], [1.02, 0], [0.8, 0], [0.74, 0.3], [0.66, 0.5], [0.6, 0.28], [0.56, 0], [0.38, 0], [0.44, 0.3], [0.4, 0.52],
  [0, 0.5], [-0.36, 0.54], [-0.3, 0.3], [-0.2, 0], [-0.4, 0], [-0.48, 0.3], [-0.56, 0.5], [-0.66, 0.3], [-0.74, 0], [-0.94, 0], [-0.86, 0.32], [-0.96, 0.56],
];
const TAIL: [number, number][] = [[-0.9, 0.86], [-1.08, 0.74], [-1.22, 0.86], [-1.2, 1.04], [-1.13, 1.04], [-1.14, 0.9], [-1.08, 0.82], [-0.92, 0.76]];
const HORN: [number, number][] = [[0.8, 1.12], [0.84, 1.34], [0.94, 1.38], [0.9, 1.12]];
const shapeOf = (pts: [number, number][]) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; };
/** A beast in low relief on a wall: `pos` = the ground line under its middle ON the wall face, `rotY` turns it to the
    wall, `s` its size, `dir` -1 mirrors it (it walks the other way). No ink line: a small flat thing with an ink hull
    reads as a black blob. */
export const Relief: React.FC<{pos: V3; rotY?: number; s?: number; dir?: 1 | -1; color?: string; horn?: boolean}> = ({pos, rotY = 0, s = 1, dir = 1, color = '#E2C470', horn}) => {
  const geo = useMemo(() => new THREE.ExtrudeGeometry([shapeOf(BEAST), shapeOf(TAIL), ...(horn ? [shapeOf(HORN)] : [])], {depth: 0.05, bevelEnabled: false}), [horn]);
  return (
    <group position={pos} rotation={[0, rotY, 0]} scale={[s * dir, s, 1]}>
      <mesh geometry={geo}><PaintedMat color={color} tex="brick" noClouds side={THREE.DoubleSide} /></mesh>
    </group>
  );
};

/* ------------------------------------------------------------------------------------------- the Ishtar Gate */
export const GATE = {z: -7, face: -5.9, towerFace: -4.8, open: [-0.3, 4.0] as [number, number], BLUE: '#1F56A6', BLUE_D: '#173F7E', GOLD: '#E0B040', CREAM: '#EADFC2'};
/** The inner side of the Ishtar Gate of Babylon: deep-blue glazed brick, bands of yellow, rows of bulls and dragons in
    relief, a round-arched gateway (to the viewer's right) with the road and daylight beyond. The person stands at the
    origin facing +z; a plain run of wall is kept directly behind the head. `night` = the night Babylon fell (shot 4). */
export const IshtarGate: React.FC<{t: number; night?: boolean}> = ({t, night}) => {
  const G = GATE, blue = G.BLUE, far = night ? '#2A3358' : '#DCE6EE', road = night ? '#3A405A' : '#D8CDB4';
  const joints = {course: 0.34, block: 0.72, color: G.BLUE_D, opacity: 0.55, w: 0.02};
  return (
    <group>
      <Paving x0={-9} x1={9} z0={-24} z1={9} size={[1.1, 0.9]} color={road} tex="stone" noClouds />
      {/* the gate wall with its arched way through (the wall is 2.2 m thick: you see the inside of the arch) */}
      <Wall a={[-13, G.z]} b={[13, G.z]} h={13} t={2.2} color={blue} tex="brick" noClouds joints={joints} seed={4}
        openings={[{at: 13 + (G.open[0] + G.open[1]) / 2, w: G.open[1] - G.open[0], h: 7.6, arch: true}]} />
      {/* the tower that stands forward of the wall, to the left of the way through */}
      <InkBox pos={[-2.65, 7, G.towerFace - 1.16]} size={[3.5, 14, 2.3]} color={blue} kind="painted" tex="brick" />
      <InkBox pos={[5.95, 7, G.towerFace - 1.16]} size={[3.5, 14, 2.3]} color={blue} kind="painted" tex="brick" />
      {/* yellow bands with white rosettes: on the tower and across the wall */}
      {[0.62, 4.25].map((y) => <InkBox key={y} pos={[-2.65, y, G.towerFace + 0.04]} size={[3.5, 0.3, 0.06]} color={G.GOLD} kind="painted" tex="brick" edge={2} shadow={false} />)}
      {[0.62, 4.25].map((y) => [-4.0, -3.45, -2.9, -2.35, -1.8, -1.25].map((x) => <FlatBox key={`${y}${x}`} pos={[x, y, G.towerFace + 0.07]} size={[0.15, 0.15, 0.02]} color={G.CREAM} />))}
      {/* the beasts: a bull below, a dragon above (the gate's own two animals), walking toward the way through */}
      <Relief pos={[-2.1, 0.95, G.towerFace + 0.02]} s={1.0} color="#D9A84A" horn />
      <Relief pos={[-2.05, 2.5, G.towerFace + 0.02]} s={1.02} color={G.CREAM} />
      <Relief pos={[-2.1, 4.75, G.towerFace + 0.02]} s={1.0} color="#D9A84A" horn />
      <Relief pos={[5.6, 0.95, G.towerFace + 0.02]} s={1.0} dir={-1} color="#D9A84A" horn />
      <Relief pos={[5.6, 2.5, G.towerFace + 0.02]} s={1.02} dir={-1} color={G.CREAM} />
      {/* beyond the way through: the road, far walls in haze, palms */}
      <Ground x0={-30} x1={30} z0={-70} z1={-24} color={road} tex="sand" noClouds />
      <FlatBox pos={[3, 4, -44]} size={[60, 8, 0.4]} color={far} />
      {!night && [[1.4, -20, 7.2], [4.6, -27, 8.2], [2.6, -34, 7.6]].map(([x, z, h], i) => <DatePalm key={i} pos={[x, 0, z]} seed={i + 3} t={t} h={h} />)}
    </group>
  );
};
