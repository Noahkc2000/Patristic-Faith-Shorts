/* LUTHER'S ROOM AT THE WARTBURG, winter 1521 to 1522 (shots 7, 8, 9 of "faith"): a small wood-lined room in 3D with his desk, and the STAGE that puts him in it.
   What is known (era card `reformation`): wood-lined walls, a green tiled stove, a plain table, a small window of little panes in lead. Our choice: where they
   stand, the candle, the shelf, the peg with the knight's cloak and sword (he lives here as "Junker Joerg").

   THE FLOOR PLAN, metres, y up. He sits at 0,0 on a box chair and faces the window wall (z -1.35).
     desk    x -0.80 to 0.62, z -0.98 to -0.30, its top at y DESK_Y (made for the rig's proportions: just over his belt)
     on it   the Greek book at his left (x -0.36), his sheet before his right hand (x 0.14), the candle at the far left (x -0.62), ink and knife at the right
     window  in the wall before him, a little to his left; the stove in the far left corner behind him; cloak and sword on the left wall behind him
   `hide` leaves out the wall the camera looks through. The chair and the desk are drawn OVER him or UNDER him, whichever the camera asks for.
   Light: only brightness and the set are tinted; the people take their light from ONE lightPlan3 a shot, inside <Lit>. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Over, Wrap} from '../joseph/JosephScenes';
import {LampstandStyle} from '../engine/Lampstand';
import {PAINTED_PRESETS, PaintedWorld, paintedRig, usePaintedWorld, type PaintedPreset} from '../engine/PaintedLight';
import {InkBox, InkCylinder, Stylized3DEnvironment, type Char3, type V3} from '../engine/Stylized3DEnvironment';
import {FlatBox, Flame, Lathe, LightPool} from '../engine/sets/Kit';
import {Lit} from '../engine/light/LightKit';
import {at3, lightPlan3} from '../engine/light/LightPlan3';
import {projectPoint, type Cam3} from '../engine/camera/Lens';
import {h1, lerp} from './FaithPaper';

export const DESK_Y = 0.74, DESK = {x0: -0.8, x1: 0.62, z0: -0.98, z1: -0.3} as const;
/** the flame, and the middle of the window */
export const CANDLE: V3 = [-0.62, DESK_Y + 0.3, -0.8], WINDOW: V3 = [-0.95, 1.5, -1.35];
const ROOM = {x0: -1.75, x1: 1.75, z0: -1.35, z1: 2.1, h: 2.62};
const PINE = ['#7E5A38', '#74512F', '#87623E', '#6B4A2B', '#7A5534'], BEAM = '#4B3421', DESKWOOD = '#8A6238', DESKDARK = '#5F4226', TILE = ['#3F6B4E', '#38614A', '#467455', '#335844'], IRON = '#3A3836';
const P = {kind: 'painted' as const, tex: 'wood' as const};

/** a point of the room in the picture; `ppm` px per metre there, `scale` for the rig */
export const roomPx = (cam: Cam3, p: V3) => { const a = projectPoint(cam, p), b = projectPoint(cam, [p[0], p[1] + 1, p[2]]), ppm = Math.abs(a.y - b.y); return {x: a.x, y: a.y, ppm, scale: ppm / 400, depth: a.depth}; };

/* ------------------------------------------------------------------------------------------------ the light of the room */
/** late afternoon: cold snow light from the window wall; `eve` 0..1 the day goes and the candle takes over */
export const roomPreset = (eve: number): PaintedPreset => ({...PAINTED_PRESETS.lamp, keyDir: [-0.35, 0.55, -0.75], keyColor: '#DCE4EE', keyI: lerp(2.5, 1.9, eve), hemiSky: '#6A6A7C', hemiGround: '#4A3626',
  litTint: [lerp(1.0, 1.1, eve), lerp(0.98, 0.94, eve), lerp(0.98, 0.76, eve)], shadowTint: [0.84, 0.78, 0.86], shadowVal: 0.5, termAmt: 0.18, rim: 0.1, fog: ['#4A382A', '#3A2B20', '#2A1F17'], fogNear: 5, fogFar: 16, fogAmt: 0.55, bg: '#1E1610'});

/** the same room in WINTER LIGHT (shots 8, 9): blue-grey snow light lies on the boards and the floor, the candle is the only warm thing. Only the set is tinted: the people keep their own light */
export const winterPreset = (eve: number): PaintedPreset => ({...roomPreset(eve), keyColor: '#C4D6EC', hemiSky: '#6C7C96', hemiGround: '#39424E', litTint: [lerp(0.5, 0.44, eve), lerp(0.74, 0.66, eve), lerp(1.28, 1.2, eve)], shadowTint: [0.46, 0.66, 1.22],
  skyAmb: [0.86, 0.94, 1.14], groundBounce: [0.9, 0.96, 1.06], termTint: [0.8, 0.92, 1.12], fog: ['#39485C', '#2C394B', '#202A38'], bg: '#141B25'});

/* ------------------------------------------------------------------------------------------------ walls */
/** a wall of upright boards from a to b (floor plan), each board a little other in colour and depth, a rail at the height of a chair back, a foot board */
const BoardWall: React.FC<{a: [number, number]; b: [number, number]; seed: number; gap?: {from: number; to: number; y0: number; y1: number}}> = ({a, b, seed, gap}) => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / 0.27), w = L / n, rot = -Math.atan2(b[1] - a[1], b[0] - a[0]);
  return (
    <group position={[a[0], 0, a[1]]} rotation={[0, rot, 0]}>
      {Array.from({length: n}, (_, i) => {
        const x = (i + 0.5) * w, c = PINE[Math.floor(h1(i, seed) * PINE.length)], d = 0.012 * h1(i, seed + 1), cut = gap && x > gap.from - w * 0.5 && x < gap.to + w * 0.5;
        return cut ? <React.Fragment key={i}><InkBox pos={[x, gap.y0 / 2, -0.05 + d]} size={[w, gap.y0, 0.1]} color={c} edge={2.5} {...P} /><InkBox pos={[x, (gap.y1 + ROOM.h) / 2, -0.05 + d]} size={[w, ROOM.h - gap.y1, 0.1]} color={c} edge={2.5} {...P} /></React.Fragment>
          : <InkBox key={i} pos={[x, ROOM.h / 2, -0.05 + d]} size={[w, ROOM.h, 0.1]} color={c} edge={2.5} {...P} />;
      })}
      {!gap && <InkBox pos={[L / 2, 0.98, 0.03]} size={[L, 0.09, 0.06]} color={BEAM} edge={3} {...P} />}
      {gap && <><InkBox pos={[gap.from / 2, 0.98, 0.03]} size={[gap.from, 0.09, 0.06]} color={BEAM} edge={3} {...P} /><InkBox pos={[(gap.to + L) / 2, 0.98, 0.03]} size={[L - gap.to, 0.09, 0.06]} color={BEAM} edge={3} {...P} /></>}
      <InkBox pos={[L / 2, 0.08, 0.03]} size={[L, 0.16, 0.05]} color={BEAM} edge={3} {...P} />
      <InkBox pos={[L / 2, ROOM.h - 0.1, 0.05]} size={[L, 0.2, 0.12]} color={BEAM} edge={3} {...P} />
    </group>
  );
};
/** the small window: a deep frame, two lights of little panes in lead, snow on the sill outside. It stands in the wall at z ROOM.z0 */
const SnowWindow: React.FC<{glow: number}> = ({glow}) => {
  const w = 0.66, h = 0.84, x = WINDOW[0], y = WINDOW[1], z = ROOM.z0, nx = 4, ny = 5;
  return (
    <group position={[x, y, z]}>
      <FlatBox pos={[0, 0, -0.1]} size={[w + 0.1, h + 0.1, 0.01]} color={glow > 0.6 ? '#D5E2EC' : '#A9BCCD'} />
      {/* the snowy hill and the sky beyond, very soft */}
      <FlatBox pos={[0, -h * 0.33, -0.092]} size={[w, h * 0.34, 0.004]} color={glow > 0.6 ? '#EEF4F8' : '#BFD0DE'} />
      {Array.from({length: nx - 1}, (_, i) => <FlatBox key={`v${i}`} pos={[-w / 2 + ((i + 1) * w) / nx, 0, -0.08]} size={[0.012, h, 0.01]} color="#4B5258" />)}
      {Array.from({length: ny - 1}, (_, i) => <FlatBox key={`h${i}`} pos={[0, -h / 2 + ((i + 1) * h) / ny, -0.08]} size={[w, 0.012, 0.01]} color="#4B5258" />)}
      <InkBox pos={[0, 0, -0.05]} size={[0.045, h, 0.05]} color={BEAM} edge={2.5} {...P} />
      {[-1, 1].map((g) => <InkBox key={g} pos={[g * (w / 2 + 0.04), 0, 0]} size={[0.09, h + 0.18, 0.16]} color={BEAM} edge={3} {...P} />)}
      <InkBox pos={[0, h / 2 + 0.05, 0]} size={[w + 0.2, 0.1, 0.16]} color={BEAM} edge={3} {...P} />
      <InkBox pos={[0, -h / 2 - 0.045, 0.04]} size={[w + 0.26, 0.08, 0.26]} color={DESKDARK} edge={3} {...P} />
      <FlatBox pos={[0, -h / 2 + 0.025, -0.089]} size={[w - 0.03, 0.05, 0.004]} color="#EEF4F8" />
    </group>
  );
};
/** the green tiled stove: a stone foot, a wide lower box, a narrower upper box, each of square tiles with a sunk middle */
const Stove: React.FC<{pos: V3; rotY?: number}> = ({pos, rotY = 0}) => {
  const face = (w: number, d: number, y0: number, nx: number, ny: number, s: number, k: number) => (
    <group key={k}>
      <InkBox pos={[0, y0 + (ny * s) / 2, 0]} size={[w, ny * s, d]} color="#2C4A3A" edge={3.5} kind="painted" tex="plaster" />
      {[0, 1].map((side) => Array.from({length: nx * ny}, (_, i) => { const u = -w / 2 + (w / nx) * ((i % nx) + 0.5), v = y0 + s * (Math.floor(i / nx) + 0.5), c = TILE[Math.floor(h1(i, k * 7 + side) * 4)], tw = w / nx - 0.02;
        return side === 0 ? <group key={`f${i}`}><InkBox pos={[u, v, d / 2 + 0.008]} size={[tw, s - 0.02, 0.02]} color={c} edge={2} kind="painted" tex="plaster" /><InkCylinder pos={[u, v, d / 2 + 0.02]} rot={[Math.PI / 2, 0, 0]} r={tw * 0.24} h={0.006} seg={16} color="#2C4A3A" edge={1.5} kind="painted" tex="plaster" /></group>
          : <InkBox key={`s${i}`} pos={[w / 2 + 0.008, v, -d / 2 + (d / nx) * ((i % nx) + 0.5)]} size={[0.02, s - 0.02, d / nx - 0.02]} color={c} edge={2} kind="painted" tex="plaster" />; }))}
    </group>
  );
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <InkBox pos={[0, 0.12, 0]} size={[0.92, 0.24, 0.92]} color="#8E8474" edge={3.5} kind="painted" tex="stone" />
      {face(0.82, 0.82, 0.24, 3, 3, 0.25, 1)}
      <InkBox pos={[0, 1.02, 0]} size={[0.92, 0.07, 0.92]} color="#38614A" edge={3} kind="painted" tex="plaster" />
      {face(0.62, 0.62, 1.055, 2, 3, 0.27, 2)}
      <InkBox pos={[0, 1.9, 0]} size={[0.72, 0.08, 0.72]} color="#38614A" edge={3} kind="painted" tex="plaster" />
    </group>
  );
};
/** a peg board on the left wall with a dark riding cloak and a plain sword in its belt: the room of a man who passes for a knight */
const CloakAndSword: React.FC<{z: number}> = ({z}) => (
  <group position={[ROOM.x0, 0, z]} rotation={[0, Math.PI / 2, 0]}>
    <InkBox pos={[0, 1.78, 0.05]} size={[1.0, 0.1, 0.05]} color={BEAM} edge={3} {...P} />
    {[-0.36, 0, 0.36].map((x) => <InkCylinder key={x} pos={[x, 1.77, 0.11]} rot={[Math.PI / 2 - 0.2, 0, 0]} r={0.016} h={0.12} seg={8} color={DESKDARK} edge={1.5} {...P} />)}
    {/* the cloak: a hanging mass that widens in three folds */}
    {[-0.13, 0, 0.13].map((x, i) => <InkCylinder key={x} pos={[0.24 + x, 1.25, 0.1 + 0.03 * (i % 2)]} r={0.105} rTop={0.045} h={1.0} seg={12} color={i === 1 ? '#5E3230' : '#532B2A'} edge={2.5} kind="painted" tex="sand" />)}
    {/* the sword in its sheath */}
    <group position={[-0.3, 1.2, 0.1]} rotation={[0, 0, 0.1]}>
      <InkBox pos={[0, -0.12, 0]} size={[0.06, 0.8, 0.03]} color="#3B2A20" edge={2.5} {...P} />
      <InkBox pos={[0, 0.3, 0]} size={[0.24, 0.035, 0.04]} color={IRON} edge={2.5} {...P} />
      <InkBox pos={[0, 0.4, 0]} size={[0.035, 0.17, 0.035]} color="#4A3222" edge={2} {...P} />
      <InkCylinder pos={[0, 0.51, 0]} r={0.035} h={0.05} seg={10} color={IRON} edge={2} kind="painted" tex="stone" />
    </group>
  </group>
);
/** a shelf on the window wall: a few bound books, a jug */
const Shelf: React.FC = () => (
  <group position={[0.62, 1.62, ROOM.z0 + 0.13]}>
    <InkBox pos={[0, 0, 0]} size={[0.95, 0.045, 0.24]} color={DESKDARK} edge={3} {...P} />
    {[-0.36, 0.36].map((x) => <InkBox key={x} pos={[x, -0.09, -0.03]} size={[0.05, 0.15, 0.16]} color={BEAM} edge={2} {...P} />)}
    {[[-0.36, 0.3, 0.075, '#5A2F28', 0], [-0.27, 0.27, 0.07, '#6B5230', 0], [-0.19, 0.32, 0.06, '#3F4A3C', 0], [-0.09, 0.28, 0.07, '#4E3A2A', -0.16]].map(([x, h, w, c, r], i) => <InkBox key={i} pos={[x as number, 0.022 + (h as number) / 2, 0]} rot={[0, 0, r as number]} size={[w as number, h as number, 0.2]} color={c as string} edge={2.5} kind="painted" tex="plaster" />)}
    <Lathe pos={[0.25, 0.022, 0]} profile={[[0, 0], [0.06, 0], [0.085, 0.07], [0.075, 0.15], [0.04, 0.19], [0.048, 0.23]]} color="#8A8478" tex="plaster" hull={0.01} />
  </group>
);

/* ------------------------------------------------------------------------------------------------ the desk and the chair */
export const CandleStick: React.FC<{t: number; lit?: boolean; glow?: number}> = ({t, lit = true, glow = 1}) => (
  <group position={[CANDLE[0], DESK_Y, CANDLE[2]]}>
    <Lathe profile={[[0, 0], [0.085, 0], [0.09, 0.012], [0.03, 0.03], [0.018, 0.05], [0.018, 0.09], [0.04, 0.1], [0.044, 0.112], [0.024, 0.114], [0.024, 0.13]]} color="#6E5A36" tex="plaster" seg={16} hull={0.008} />
    <Lathe pos={[0, 0.112, 0]} profile={[[0, 0], [0.019, 0], [0.0185, 0.16], [0.014, 0.172], [0, 0.17]]} color="#EADFC2" tex="plaster" seg={12} hull={0.007} />
    {lit && <Flame pos={[0, 0.285, 0]} t={t} s={0.075} glow={glow} seed={4} />}
  </group>
);
/** paper and wax keep their own cream in the winter light (the blue tint of the boards made the Greek book and the candle blue, and the next shot shows the same page cream) */
const Cream: React.FC<{children: React.ReactNode}> = ({children}) => { const w = usePaintedWorld(), cold = w.P.litTint[2] > 1.1; return cold ? <PaintedWorld preset={w.P} t={w.t} over={{litTint: [1.12, 1.0, 0.86], shadowTint: [0.86, 0.86, 0.92], skyAmb: [1, 1, 1], groundBounce: [1, 1, 1], termTint: [1, 0.96, 0.9]}}>{children}</PaintedWorld> : <>{children}</>; };
/** the desk: a closed box with a wide top; `things`: what lies on it */
export const LutherDesk: React.FC<{t: number; glow?: number}> = ({t, glow = 1}) => {
  const {x0, x1, z0, z1} = DESK, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
  return (
    <group>
      <InkBox pos={[cx, DESK_Y / 2 - 0.03, cz]} size={[w - 0.12, DESK_Y - 0.06, d - 0.12]} color={DESKDARK} edge={3} {...P} />
      {Array.from({length: 5}, (_, i) => <InkBox key={i} pos={[x0 + 0.06 + ((w - 0.12) * (i + 0.5)) / 5, DESK_Y / 2 - 0.05, z0 + 0.05]} size={[(w - 0.12) / 5 - 0.03, DESK_Y - 0.24, 0.03]} color="#6E4D2C" edge={2.5} {...P} />)}
      {[0.27, 0.73].map((u) => <InkBox key={u} pos={[x0 + 0.05, DESK_Y / 2 - 0.05, z0 + 0.06 + (d - 0.12) * u]} size={[0.03, DESK_Y - 0.24, (d - 0.12) / 2 - 0.05]} color="#6E4D2C" edge={2.5} {...P} />)}
      <InkBox pos={[cx, DESK_Y - 0.03, cz]} size={[w, 0.06, d]} color={DESKWOOD} edge={4} {...P} />
      {/* the Greek book, open, at his left */}
      <Cream><group position={[-0.34, DESK_Y, -0.6]} rotation={[0, 0.1, 0]}>
        <InkBox pos={[0, 0.012, 0]} size={[0.5, 0.024, 0.34]} color="#5A3A22" edge={2.5} kind="painted" tex="plaster" />
        {[-1, 1].map((g) => <group key={g}><InkBox pos={[g * 0.119, 0.045, 0]} rot={[0, 0, -g * 0.07]} size={[0.232, 0.045, 0.31]} color="#E4D6B2" edge={2.5} kind="painted" tex="plaster" />
          {/* thin lines of print: seen from the side, thick ones read as the keys of a keyboard */}
          {Array.from({length: 11}, (_, i) => <FlatBox key={i} pos={[g * 0.12, 0.071, -0.125 + i * 0.025]} rot={[0, 0, -g * 0.07]} size={[0.165 - 0.03 * h1(i, g + 3), 0.002, 0.005]} color="#A39473" />)}</group>)}
      </group>
      {/* his sheet, two more under it, the ink and the knife */}
      <InkBox pos={[0.16, DESK_Y + 0.004, -0.52]} rot={[0, -0.16, 0]} size={[0.27, 0.006, 0.34]} color="#CDBB92" edge={2} kind="painted" tex="plaster" />
      <InkBox pos={[0.13, DESK_Y + 0.011, -0.5]} rot={[0, -0.05, 0]} size={[0.27, 0.006, 0.34]} color="#E9DCB8" edge={2} kind="painted" tex="plaster" /></Cream>
      {/* the ink pot of the close shots: round, a rim, a dark opening */}
      <group position={[0.43, DESK_Y, -0.8]} scale={0.1}>{/* drawn ten times too large and scaled down: the kit's ink shell has one fixed thickness, on so small a thing it swallowed the pot */}
        <InkCylinder pos={[0, 0.26, 0]} r={0.5} rTop={0.46} h={0.52} seg={28} color="#6A6358" edge={3} kind="painted" tex="plaster" />
        <InkCylinder pos={[0, 0.58, 0]} r={0.36} h={0.14} seg={28} color="#857C6C" edge={2.5} kind="painted" tex="plaster" />
        <InkCylinder pos={[0, 0.655, 0]} r={0.25} h={0.03} seg={24} color="#0E0A08" edge={1} kind="painted" tex="plaster" />
      </group>
      <Cream><CandleStick t={t} glow={glow} /></Cream>
    </group>
  );
};
/** the plain armchair he sits on: a seat board at the height of a knee, four legs, an arm rail on each side, a low back of boards. Under the rail and under the seat it is
    OPEN, so one sees that he sits (as a closed box it read as a crate he stood in).
    `sides`: which side to draw (-1 = at his left, 1 = at his right); `back`: the back of it; `seat`: the seat board */
export const SEAT = {y: 0.46, z0: -0.17, z1: 0.42} as const;
export const BoxChair: React.FC<{sides?: number[]; back?: boolean; seat?: boolean}> = ({sides = [-1, 1], back = true, seat = true}) => (
  <group>
    {seat && <InkBox pos={[0, SEAT.y - 0.03, (SEAT.z0 + SEAT.z1) / 2]} size={[0.66, 0.05, SEAT.z1 - SEAT.z0]} color="#8A6238" edge={3} {...P} />}
    {sides.map((g) => <group key={g}>
      <InkBox pos={[g * 0.36, 0.34, SEAT.z0 + 0.04]} size={[0.06, 0.68, 0.07]} color="#75522F" edge={3} {...P} />
      <InkBox pos={[g * 0.36, SEAT.y - 0.04, 0.13]} size={[0.05, 0.1, 0.5]} color="#7E5A36" edge={3} {...P} />
      <InkBox pos={[g * 0.36, 0.13, 0.13]} size={[0.04, 0.05, 0.5]} color="#6B4A2B" edge={2.5} {...P} />
      <InkBox pos={[g * 0.36, 0.69, 0.1]} size={[0.09, 0.045, 0.64]} color={DESKWOOD} edge={3} {...P} />
    </group>)}
    {back && <><InkBox pos={[0, 0.36, 0.41]} size={[0.72, 0.22, 0.05]} color="#6B4A2B" edge={3} {...P} />
    <InkBox pos={[0, 0.62, 0.41]} size={[0.72, 0.26, 0.05]} color="#7E5A36" edge={3.5} {...P} />
    <InkBox pos={[0, 0.77, 0.41]} size={[0.8, 0.06, 0.08]} color={DESKWOOD} edge={3.5} {...P} />
    {[-1, 1].map((g) => <InkBox key={g} pos={[g * 0.37, 0.42, 0.41]} size={[0.07, 0.84, 0.08]} color="#75522F" edge={3.5} {...P} />)}</>}
  </group>
);

/* ------------------------------------------------------------------------------------------------ the room and its stage */
export type RoomSide = 'window' | 'left' | 'right' | 'back';
export const LutherRoom3: React.FC<{hide: RoomSide[]; glow: number}> = ({hide, glow}) => {
  const {x0, x1, z0, z1, h} = ROOM, no = (s: RoomSide) => hide.includes(s);
  return (
    <group>
      {Array.from({length: 13}, (_, i) => <InkBox key={i} pos={[x0 + 0.135 + i * 0.27, -0.03, (z0 + z1) / 2]} size={[0.27, 0.06, z1 - z0]} color={PINE[Math.floor(h1(i, 40) * 5)]} edge={2} {...P} />)}
      {!no('window') && <><BoardWall a={[x0, z0]} b={[x1, z0]} seed={3} gap={{from: WINDOW[0] - x0 - 0.33, to: WINDOW[0] - x0 + 0.33, y0: 1.08, y1: 1.92}} /><SnowWindow glow={glow} /><Shelf /></>}
      {!no('left') && <BoardWall a={[x0, z1]} b={[x0, z0]} seed={11} />}
      {!no('right') && <BoardWall a={[x1, z0]} b={[x1, z1]} seed={19} />}
      {!no('back') && <BoardWall a={[x1, z1]} b={[x0, z1]} seed={27} />}
      {/* the ceiling: boards and heavy beams */}
      <InkBox pos={[0, h + 0.05, (z0 + z1) / 2]} size={[x1 - x0, 0.06, z1 - z0]} color="#5A3F28" edge={2} {...P} />
      {[-0.7, 0.25, 1.2].map((z) => <InkBox key={z} pos={[0, h - 0.07, z]} size={[x1 - x0, 0.18, 0.2]} color={BEAM} edge={3} {...P} />)}
      {!no('back') && <><Stove pos={[-1.12, 0, 1.5]} /></>}
      {!no('left') && <CloakAndSword z={0.32} />}
    </group>
  );
};
/** THE STAGE of shots 7, 8 and 9. `figures` draw him (svg, in px): they stand between the set and `front` (3D pieces nearer than he is).
    `wash`: svg over the set and under the people (light on the boards, his shadow). `over`: svg over him and the front pieces. `top`: labels. */
export const LutherStage: React.FC<{t: number; seed: string; cam: Cam3; hide: RoomSide[]; eve?: number; back3?: React.ReactNode; front?: React.ReactNode; wash?: React.ReactNode; figure: (p: {x: number; y: number; scale: number}) => React.ReactNode; dim?: number;
  over?: (p: {x: number; y: number; scale: number}) => React.ReactNode; shade?: React.ReactNode; top?: React.ReactNode; /** blue-grey winter light on the set */ winter?: boolean; /** which light he stands in */ light: 'window' | 'candle'}> = ({t, seed, cam, hide, eve = 0, back3, front, wash, figure, dim = 0.35, over, shade, top, winter, light}) => {
  const preset = winter ? winterPreset(eve) : roomPreset(eve), PL = paintedRig(preset), key3 = {...PL.light, /* a small room: a fine shadow map, so no saw teeth */ extent: 3.2, dist: 7, shadowFar: 16, /* by candle the day throws no shadows */ shadows: eve < 0.9}, plan = lightPlan3({cam, t, lamp: light === 'window' ? {kind: 'window', at: WINDOW} : {kind: 'candle', at: CANDLE, n: 3}}), at = at3(cam, [0, 0, 0], 1.75), me = roomPx(cam, [0, 0, 0]);
  const lit = (el: React.ReactNode) => <LampstandStyle people="2027"><Lit plan={plan} at={at} shadow={false} dim={dim} edge={2}>{el}</Lit></LampstandStyle>;
  const f = [cam.target[0] - cam.pos[0], cam.target[1] - cam.pos[1], cam.target[2] - cam.pos[2]], fl = Math.hypot(f[0], f[1], f[2]) || 1, far: V3 = [cam.pos[0] + (f[0] / fl) * 90, cam.pos[1] + (f[1] / fl) * 90, cam.pos[2] + (f[2] / fl) * 90];
  // snow light on the set only, behind the people: a cool veil, strongest by the window side, that leaves the candle's own small circle warm
  const cn = roomPx(cam, CANDLE), snow = winter ? <g><defs><radialGradient id={`${seed}sn`} gradientUnits="userSpaceOnUse" cx={cn.x} cy={cn.y} r={1250}><stop offset="0" stopColor="#6F93BF" stopOpacity={0} /><stop offset="0.12" stopColor="#6F93BF" stopOpacity={0.06} /><stop offset="0.3" stopColor="#6F93BF" stopOpacity={0.36} /><stop offset="1" stopColor="#4E6E98" stopOpacity={0.36} /></radialGradient></defs><rect x={-300} y={-300} width={1700} height={2600} fill={`url(#${seed}sn)`} /></g> : null;
  const chars: Char3[] = [...(snow ? [{id: '_snow', pos: far, noShadow: true, render: () => snow}] : []), ...(wash ? [{id: '_wash', pos: far, noShadow: true, render: () => wash}] : []), {id: 'luther', pos: [0, 0, 0] as V3, height: 1.75, noShadow: true, render: () => lit(figure({x: me.x, y: me.y, scale: me.scale}))}];
  return (
    <AbsoluteFill style={{background: preset.bg}}>
      <LampstandStyle people="2027">
        <Wrap t={t} seed={seed} grade="neutral" particles="dust">
          <AbsoluteFill>
            <Stylized3DEnvironment t={t} camera={cam} light={key3} set={<PaintedWorld preset={preset} t={t}><LutherRoom3 hide={hide} glow={1 - eve} />{back3}</PaintedWorld>}
              foreground={front ? <PaintedWorld preset={preset} t={t}>{front}</PaintedWorld> : undefined} characters={chars} />
            {over && <Over>{lit(over({x: me.x, y: me.y, scale: me.scale}))}</Over>}
            {shade}
          </AbsoluteFill>
        </Wrap>
        {top}
      </LampstandStyle>
    </AbsoluteFill>
  );
};
export {LightPool};
