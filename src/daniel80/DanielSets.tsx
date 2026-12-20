/* THE PLACES of "Daniel was about eighty" as stylized 3D sets (metres; y = 0 is the floor). Era cards: docs/daniel80/cards.md.
   Rule for every set here: the tall frame is only about 24 degrees wide, so a set is what lies in a narrow wedge behind the
   person. Nothing here is taller than it has to be to fill that wedge. */
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {InkBox, InkCylinder, V3} from '../engine/Stylized3DEnvironment';
import {PaintedMat} from '../engine/PaintedLight';
import {Beams, Chest, Col, FlatBox, Ground, LampStand, LightPool, Paving, ReedMat, Stool, Wall} from '../engine/sets/Kit';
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
export const GATE = {z: -7, face: -5.9, towerFace: -4.8, open: [1.05, 5.0] as [number, number], BLUE: '#1F56A6', BLUE_D: '#173F7E', GOLD: '#E0B040', CREAM: '#EADFC2'};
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
      <InkBox pos={[-1.25, 7, G.towerFace - 1.16]} size={[3.5, 14, 2.3]} color={blue} kind="painted" tex="brick" />
      <InkBox pos={[5.95, 7, G.towerFace - 1.16]} size={[3.5, 14, 2.3]} color={blue} kind="painted" tex="brick" />
      {/* yellow bands with white rosettes: on the tower and across the wall */}
      {[0.62, 4.25].map((y) => <InkBox key={y} pos={[-1.25, y, G.towerFace + 0.04]} size={[3.5, 0.3, 0.06]} color={G.GOLD} kind="painted" tex="brick" edge={2} shadow={false} />)}
      {[0.62, 4.25].map((y) => [-2.6, -2.05, -1.5, -0.95, -0.4, 0.15].map((x) => <FlatBox key={`${y}${x}`} pos={[x, y, G.towerFace + 0.07]} size={[0.15, 0.15, 0.02]} color={G.CREAM} />))}
      {/* the beasts: a bull below, a dragon above (the gate's own two animals), walking toward the way through */}
      <Relief pos={[-0.95, 0.95, G.towerFace + 0.02]} s={1.0} color="#D9A84A" horn />
      <Relief pos={[-0.9, 2.5, G.towerFace + 0.02]} s={1.02} color={G.CREAM} />
      <Relief pos={[-0.95, 4.75, G.towerFace + 0.02]} s={1.0} color="#D9A84A" horn />
      <Relief pos={[5.6, 0.95, G.towerFace + 0.02]} s={1.0} dir={-1} color="#D9A84A" horn />
      <Relief pos={[5.6, 2.5, G.towerFace + 0.02]} s={1.02} dir={-1} color={G.CREAM} />
      {/* beyond the way through: the road, far walls in haze, palms */}
      <Ground x0={-30} x1={30} z0={-70} z1={-24} color={road} tex="sand" noClouds />
      <FlatBox pos={[3, 4, -44]} size={[60, 8, 0.4]} color={far} />
      {!night && [[1.4, -20, 7.2], [4.6, -27, 8.2], [2.6, -34, 7.6]].map(([x, z, h], i) => <DatePalm key={i} pos={[x, 0, z]} seed={i + 3} t={t} h={h} />)}
    </group>
  );
};

/* ------------------------------------------------------------------------------------------- the palace hall, his room */
/** A Persian palace hall at evening (fluted columns, a painted dado, bronze lampstands) with a doorway in its back wall
    that opens into a small lit room beyond, where a window glows (shot 5: "His rivals ... knew he prayed"). */
export const HALL = {back: -6.5, door: [-0.15, 1.5, 2.7] as [number, number, number], roomBack: -10.2, win: [-0.15, 1.05, 1.0, 1.15] as [number, number, number, number]};
export const PalaceHall: React.FC<{t: number; sky?: string; unlit?: boolean; noCols?: boolean}> = ({t, sky = '#FFD79A', unlit, noCols}) => {
  const H = HALL, WALL = '#CDBB98', DADO = '#7A3A2E', [dx, dw, dh] = H.door, [wx, wy, ww, wh] = H.win;
  return (
    <group>
      <Paving x0={-6} x1={6} z0={H.roomBack} z1={7} size={[0.9, 0.9]} color="#B9A78A" tex="stone" noClouds />
      <Wall a={[-6, H.back]} b={[6, H.back]} h={5.2} t={0.6} color={WALL} tex="plaster" noClouds shadow={false} openings={[{at: 6 + dx, w: dw, h: dh}]} />
      <InkBox pos={[dx - dw / 2 - 2.9, 0.55, H.back + 0.31]} size={[5.8, 1.1, 0.03]} color={DADO} kind="painted" tex="plaster" edge={2} shadow={false} />
      <InkBox pos={[dx + dw / 2 + 2.9, 0.55, H.back + 0.31]} size={[5.8, 1.1, 0.03]} color={DADO} kind="painted" tex="plaster" edge={2} shadow={false} />
      <InkBox pos={[dx, dh + 0.18, H.back + 0.33]} size={[dw + 0.5, 0.36, 0.06]} color="#B08A4A" kind="painted" tex="wood" edge={2} shadow={false} />
      {!noCols && [-2.1, 1.8].map((x, i) => <group key={i}><Col pos={[x, 0, -3.4]} h={5.2} r={0.27} order="plain" color="#D8C8A8" /></group>)}
      {!unlit && [-1.55, 1.25].map((x, i) => <LampStand key={i} pos={[x, 0, -2.2]} h={1.5} t={t} seed={i + 4} />)}
      {/* the little room beyond: its far wall with the window, a reed mat under it */}
      <Wall a={[-3, H.roomBack]} b={[3, H.roomBack]} h={3.2} t={0.4} color="#D9C7A4" tex="plaster" noClouds shadow={false} openings={[{at: 3 + wx, w: ww, h: wh, y: wy}]} />
      <Wall a={[-1.6, H.back]} b={[-1.6, H.roomBack]} h={3.2} t={0.3} color="#C8B48E" tex="plaster" noClouds shadow={false} />
      <Wall a={[1.3, H.back]} b={[1.3, H.roomBack]} h={3.2} t={0.3} color="#C8B48E" tex="plaster" noClouds shadow={false} />
      <FlatBox pos={[wx, wy + wh / 2, H.roomBack - 0.6]} size={[3, 2.4, 0.05]} color={sky} />
      <ReedMat pos={[wx, 0, H.roomBack + 1.0]} size={[1.2, 1.4]} />
      <LightPool pos={[wx, 0.02, H.roomBack + 1.3]} r={1.2} color="#FFC873" amt={0.45} />
    </group>
  );
};

/** His upper room, late afternoon: ONE plain window in the west wall (toward Jerusalem), its wooden shutters folded back,
    the low sun beyond it; a reed mat under it; a chest, a stool, a lamp niche (unlit). He walks to it from the camera. */
export const ROOM = {back: -2.6, win: [0, 0.95, 1.05, 1.3] as [number, number, number, number]};
export const UpperRoomWest: React.FC<{t: number; glow?: number}> = ({t, glow = 1}) => {
  const R = ROOM, WALL = '#D2BE9A', [wx, wy, ww, wh] = R.win;
  return (
    <group>
      <Paving x0={-4} x1={4} z0={R.back} z1={6} size={[0.7, 0.7]} color="#A99474" tex="plaster" noClouds joints={false} />
      <Wall a={[-4, R.back]} b={[4, R.back]} h={3.4} t={0.45} color={WALL} tex="plaster" noClouds shadow={false} openings={[{at: 4 + wx, w: ww, h: wh, y: wy}]} />
      <Wall a={[-2.4, R.back]} b={[-2.4, 6]} h={3.4} t={0.4} color="#C4AE88" tex="plaster" noClouds shadow={false} />
      <Wall a={[2.4, R.back]} b={[2.4, 6]} h={3.4} t={0.4} color="#C4AE88" tex="plaster" noClouds shadow={false} />
      <Beams x0={-2.4} x1={2.4} z0={R.back} z1={6} y={3.32} n={8} r={0.08} shadow={false} />
      {/* the shutters, folded back against the wall inside */}
      {[-1, 1].map((sd) => <FlatBox key={sd} pos={[wx + sd * (ww / 2 + 0.27), wy + wh / 2, R.back + 0.26]} size={[0.5, wh, 0.05]} color="#6E5238" ink={2} />)}
      <FlatBox pos={[wx, wy - 0.05, R.back + 0.27]} size={[ww + 0.2, 0.08, 0.14]} color="#8A6A48" ink={2} />
      {/* the sky beyond the window, low sun, far roofs of the city */}
      <FlatBox pos={[wx, wy + wh / 2, R.back - 3.5]} size={[6, 4, 0.05]} color={glow > 0.5 ? '#FFC979' : '#E9A866'} />
      <FlatBox pos={[wx - 0.7, wy + 0.2, R.back - 3.2]} size={[1.6, 0.55, 0.05]} color="#B57A52" />
      <FlatBox pos={[wx + 0.8, wy + 0.1, R.back - 3.1]} size={[1.3, 0.4, 0.05]} color="#A86E48" />
      <ReedMat pos={[wx, 0, R.back + 0.75]} size={[1.1, 1.2]} />
      <LightPool pos={[wx, 0.02, R.back + 1.1]} r={1.0} color="#FFC873" amt={0.55 * glow} />
      <Chest pos={[-1.7, 0, R.back + 0.55]} />
      <Stool pos={[1.65, 0, R.back + 0.9]} />
    </group>
  );
};

/** The courtyard of the lions' pit, in the cold light before sunrise: paving, the palace wall with its door behind (the
    king comes out of it). The pit itself is drawn in FRONT of the people (`PitStone`), so a person behind it is cut by its
    curb, as in life. */
export const PIT3 = {x: 0, z: -1.6, r: 0.62, curb: 0.4};
export const PitYard: React.FC<{t: number; cool?: boolean}> = ({t, cool}) => (
  <group>
    <Paving x0={-7} x1={7} z0={-12} z1={6} size={[1.0, 0.8]} color={cool ? "#8C92A8" : "#A8987E"} tex="stone" noClouds />
    <Wall a={[-8, -9.2]} b={[8, -9.2]} h={6.5} t={0.8} color={cool ? "#9CA2BC" : "#BFAE8E"} tex="plaster" noClouds shadow={false} openings={[{at: 8.1, w: 1.8, h: 3.0}]} />
    <InkBox pos={[0.1, 3.25, -8.75]} size={[2.4, 0.4, 0.1]} color="#8A6A3A" kind="painted" tex="wood" edge={2} shadow={false} />
    <FlatBox pos={[0.1, 1.5, -9.9]} size={[1.9, 3.0, 0.05]} color="#3A3040" />
    {[-4.6, 4.8].map((x, i) => <Col key={i} pos={[x, 0, -8.4]} h={6.0} r={0.32} order="plain" color="#CDBE9E" />)}
    {void t}
  </group>
);
/** the pit's round curb of big stones and the flat stone laid on it; `sealed`: the cord across it with the king's clay seal */
export const PitStone: React.FC<{t: number; sealed?: boolean}> = ({t, sealed}) => {
  const P = PIT3;
  return (
    <group>
      <InkCylinder pos={[P.x, P.curb / 2, P.z]} r={P.r + 0.28} h={P.curb} seg={18} color="#9C8A6E" kind="painted" tex="stone" />
      <InkBox pos={[P.x, P.curb + 0.13, P.z]} rot={[0, 0.12, 0]} size={[1.55, 0.24, 1.45]} color="#8E8068" kind="painted" tex="stone" />
      {sealed && <group>
        <InkBox pos={[P.x - 0.02, P.curb + 0.27, P.z + 0.15]} rot={[0, 0.12, 0]} size={[1.6, 0.025, 0.04]} color="#5A4028" edge={1} shadow={false} />
        <InkCylinder pos={[P.x + 0.1, P.curb + 0.3, P.z + 0.16]} r={0.11} h={0.07} seg={12} color="#9A6A44" kind="painted" tex="mud" />
      </group>}
      {void t}
    </group>
  );
};
