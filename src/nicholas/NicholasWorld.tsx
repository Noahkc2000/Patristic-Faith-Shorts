/* THE PLACES of "Why Santa comes at night" as stylized 3D sets (metres; y = 0 is the floor). Cards: docs/nicholas/cards.md.

   1. LANE: a lane in Patara, Lycia (today Turkey), about AD 300. The lane runs along x. On its far side (z < 0) stand,
      wall to wall, NICHOLAS'S HOUSE (tall, cut stone, a tile roof, a lit window) and THE LOW HOUSE of the neighbour (one
      storey, cracked plaster, a small high window with a plank shutter, a plank door). Their fronts are the plane z = 0.
      The camera stands in the lane (z > 0). Across the lane: a field wall, olives and cypresses, hills.
   2. POOR ROOM: the one room inside the low house (the same window and door, seen from inside).
   3. NICK ROOM: a corner of a room in Nicholas's house, with the chest.
   4. BEDROOM: tonight, a child's bedroom: a wide window on the night, a tree with lights.
   2D people are painted OVER the 3D set, so nothing here is something a person stands behind (those pieces are exported
   separately for the stage's `front` layer: PoorTable, NickChest). */
import React, {useMemo} from 'react';
import {Line} from '@react-three/drei';
import {InkBox, InkCylinder, V3} from '../engine/Stylized3DEnvironment';
import {Beams, Bench, BoxHouse, Card, DoorLeaf, FieldWall, FlatBox, FlatRoof, Ground, Heap, LampNiche, LightPool, OilLamp, Paving, ReedMat, Scatter, Stool, Vessel, Wall} from '../engine/sets/Kit';
import {CanopyTree, MountainRange} from '../engine/NatureKit';

export type Hour = 'night' | 'morning' | 'dawn';
/** Nicholas's house: x0..x1 along the lane, height; his door and the lit ground-floor window (centre x, sill y, w, h) */
// THE SILL IS 0.9 m UP (owner 2026-12-23: he must be seen BEHIND his sill, "exactly how it is" otherwise). A man inside is cut off by the INNER edge
// of the sill; with the sill at 1.0 m that left only his head. 10 cm lower, as much of his shoulders shows as before, and all of it is behind the sill.
export const NICK_H = {x0: -12, x1: -3.4, h: 6.2, door: {x: -10.6, w: 1.2, h: 2.2}, win: {x: -5.6, y: 0.9, w: 0.95, h: 1.4}};
/** how thick the front walls are (metres): a person inside is seen through the OUTER and the INNER edge of a window, so a clip needs both */
export const NICK_WALL = 0.5, LOW_WALL = 0.4;
/** the low house: its small window (sill 1.45 m: a bag tossed underhand from the lane goes UP through it) and its door */
export const LOW_H = {x0: -3.4, x1: 3.4, h: 2.9, win: {x: -1.2, y: 1.45, w: 0.8, h: 0.7}, door: {x: 1.9, w: 0.95, h: 1.9}};
export const LANE = {z0: 0, z1: 4.4};
/** colours of the stone and plaster by the hour (the painted light does the rest) */
const STONE = '#C9BFA6', STONE_D = '#A89E86', PLASTER = '#B9AC92', PLASTER_D = '#8E826C', TILE = '#B4633E', WOOD = '#6A4A2A';

const Shutter: React.FC<{x: number; y: number; w: number; h: number; z?: number; color?: string}> = ({x, y, w, h, z = 0.05, color = '#5E4226'}) => (
  <group>
    <InkBox pos={[x, y + h / 2, z]} size={[w, h, 0.05]} color={color} kind="painted" tex="wood" edge={3} />
    {[0.25, 0.75].map((k) => <InkBox key={k} pos={[x, y + h * k, z + 0.035]} size={[w * 0.92, 0.07, 0.025]} color="#4A3420" kind="painted" tex="wood" edge={2} />)}
  </group>
);

/** NICHOLAS'S HOUSE. `lit` 0..1: the lamp light in his ground-floor window; `door` 0..1: his door stands open and light spills out. */
export const NickHouse: React.FC<{t: number; lit?: number; door?: number}> = ({t, lit = 1, door = 0}) => {
  const N = NICK_H, L = N.x1 - N.x0, joints = {course: 0.46, block: 0.95, color: '#7E745E', opacity: 0.55, w: 0.02};
  return (
    <group>
      <Wall a={[N.x0, -0.25]} b={[N.x1, -0.25]} h={N.h} t={0.5} color={STONE} tex="stone" joints={joints} seed={11} noClouds
        openings={[
          {at: N.door.x - N.x0, w: N.door.w, h: N.door.h, fill: door > 0.5 ? '#E9A850' : '#17120E'},
          {at: N.win.x - N.x0, w: N.win.w, h: N.win.h, y: N.win.y},
          ...[1.7, 4.4, 7.1].map((at) => ({at, w: 0.7, h: 1.05, y: 3.85, fill: '#12141E'})),
        ]} />
      {/* the body of the house behind the front wall, the tile roof with its eave, a cornice */}
      <InkBox pos={[(N.x0 + N.x1) / 2, N.h / 2, -5.0]} size={[L - 0.02, N.h, 6.0]} color={STONE_D} kind="painted" tex="stone" />
      <InkBox pos={[(N.x0 + N.x1) / 2, N.h + 0.1, -0.3]} size={[L + 0.5, 0.22, 1.1]} color={STONE_D} kind="painted" tex="stone" />
      <InkBox pos={[(N.x0 + N.x1) / 2, N.h + 0.62, -3.6]} rot={[0.16, 0, 0]} size={[L + 0.9, 0.2, 8.2]} color={TILE} kind="painted" tex="roof" />
      {/* the room behind the lit window: a warm wall, a shelf of scrolls, the lamp light */}
      <FlatBox pos={[N.win.x, 1.7, -1.95]} size={[4.6, 3.4, 0.05]} color={lit > 0.3 ? '#C98A4A' : '#2A2018'} />
      {/* the top of the room is in shadow (the lamp stands low): words that sit over the window's top stay readable */}
      <FlatBox pos={[N.win.x, 2.95, -1.93]} size={[4.6, 1.5, 0.02]} color={lit > 0.3 ? '#6A4426' : '#1E1812'} />
      <FlatBox pos={[N.win.x, 2.12, -1.925]} size={[4.6, 0.2, 0.02]} color={lit > 0.3 ? '#9A6636' : '#241C14'} />
      <FlatBox pos={[N.win.x + 0.55, 2.3, -1.9]} size={[1.0, 0.05, 0.12]} color="#3A2614" />
      {[0.2, 0.42, 0.64, 0.86].map((dx, i) => <FlatBox key={i} pos={[N.win.x + dx, 2.46 + (i % 2) * 0.02, -1.86]} size={[0.14, 0.26 + (i % 3) * 0.03, 0.1]} color={['#D8C8A0', '#B89A6A', '#C8B088'][i % 3]} />)}
      {lit > 0.05 && <LightPool pos={[N.win.x + 0.5, 1.75, -1.88]} rot={[0, 0, 0]} r={1.7} color="#FFD890" amt={0.5 * lit} />}
      {lit > 0.05 && <LightPool pos={[N.win.x, 0.02, 1.0]} r={1.6} color="#FFB45E" amt={0.3 * lit} />}
      {/* the window's stone sill and lintel; the shutters of the upper windows, folded back */}
      <InkBox pos={[N.win.x, N.win.y - 0.07, 0.06]} size={[N.win.w + 0.36, 0.14, 0.22]} color={STONE_D} kind="painted" tex="stone" edge={3} />
      <InkBox pos={[N.win.x, N.win.y + N.win.h + 0.09, 0.03]} size={[N.win.w + 0.3, 0.18, 0.14]} color={STONE_D} kind="painted" tex="stone" edge={3} />
      {[1.7, 4.4, 7.1].map((at) => <group key={at}><Shutter x={N.x0 + at - 0.6} y={3.85} w={0.42} h={1.05} /><Shutter x={N.x0 + at + 0.6} y={3.85} w={0.42} h={1.05} /></group>)}
      {/* his door: two stone steps, a plank leaf (open: swung inwards, the hall lit behind it), a lamp niche beside it */}
      <InkBox pos={[N.door.x, 0.08, 0.32]} size={[1.9, 0.16, 0.64]} color={STONE_D} kind="painted" tex="stone" edge={3} />
      {door < 0.5 && <DoorLeaf pos={[N.door.x - N.door.w / 2, 0.16, -0.06]} w={N.door.w} h={N.door.h - 0.16} color="#5A3C20" />}
      {door > 0.5 && <LightPool pos={[N.door.x, 0.03, 1.2]} r={2.3} color="#FFB45E" amt={0.55} />}
      <LampNiche pos={[N.door.x + 1.15, 1.75, 0.0]} t={t} lit={door > 0.5} seed={4} wall={STONE} pool={door > 0.5 ? 1.2 : 0} />
    </group>
  );
};

/** THE LOW HOUSE of the neighbour. `lamp` 0..1: the weak lamp seen in its window; `door` 0..1: the door stands open. */
/** how far the low house's door swings when it is fully open (radians; the sign that carries the leaf INTO the house) */
const DOOR_IN = 1.9;
export const LowHouse: React.FC<{t: number; lamp?: number; door?: number; /** 0..1: the lamp's light falls out of the open door onto the lane */ spill?: number;
  /** false = no roof-beam ends (a camera close under the eave sees one as a dark lump at the top of the frame) */ beams?: boolean}> =
({t, lamp = 0.4, door = 0, spill = 0, beams = true}) => {
  const H = LOW_H, L = H.x1 - H.x0;
  return (
    <group>
      <Wall a={[H.x0, -0.2]} b={[H.x1, -0.2]} h={H.h} t={0.4} color={PLASTER} tex="plaster" seed={21} noClouds
        openings={[{at: H.win.x - H.x0, w: H.win.w, h: H.win.h, y: H.win.y}, {at: H.door.x - H.x0, w: H.door.w, h: H.door.h, fill: '#2B221A'}]} />
      {/* the dark room behind the window, and the lamp that is nearly out */}
      <InkBox pos={[0, H.h / 2, -3.2]} size={[L - 0.02, H.h, 3.2]} color={PLASTER_D} kind="painted" tex="plaster" />
      <FlatBox pos={[H.win.x, 1.8, -1.5]} size={[2.6, 2.2, 0.04]} color="#1F1812" />
      {lamp > 0.02 && <LightPool pos={[H.win.x + 0.12, 1.66, -1.45]} rot={[0, 0, 0]} r={0.6} color="#FFA850" amt={0.55 * lamp * (0.86 + 0.14 * Math.sin(t * 9) * Math.sin(t * 3.7))} />}
      <FlatRoof x0={H.x0} x1={H.x1} z0={-4.8} z1={0} y={H.h} beams={8} parapet={0.4} color="#8E7E64" wall={PLASTER} />
      {/* the window's plank shutter folded back, a rough timber lintel */}
      <Shutter x={H.win.x - H.win.w / 2 - 0.3} y={H.win.y - 0.02} w={0.5} h={H.win.h + 0.04} />
      <InkBox pos={[H.win.x, H.win.y + H.win.h + 0.07, 0.03]} size={[H.win.w + 0.12, 0.14, 0.14]} color={WOOD} kind="painted" tex="wood" edge={3} shadow={false} />
      {/* the window's two timber jambs: a window frame has sides (and the 5 cm of wall between the folded shutter and the opening showed the
          plaster's worn edge as a jagged band in the close shot of the window) */}
      {[-1, 1].map((k) => <InkBox key={`wj${k}`} pos={[H.win.x + k * (H.win.w / 2 + 0.035), H.win.y + H.win.h / 2, 0.055]} size={[0.07, H.win.h, 0.13]} color={WOOD} kind="painted" tex="wood" edge={3} shadow={false} />)}
      {/* the window's sill: a rough board that stands out from the wall (what an arm leans on) */}
      <InkBox pos={[H.win.x, H.win.y - 0.045, 0.05]} size={[H.win.w + 0.12, 0.09, 0.18]} color={WOOD} kind="painted" tex="wood" edge={3} shadow={false} />
      {/* the wall stands on a footing of field stones (two lengths: the doorway is open between them) */}
      {([[H.x0, H.door.x - H.door.w / 2 - 0.12], [H.door.x + H.door.w / 2 + 0.12, H.x1]] as [number, number][]).map(([a, b], i) => (
        <Wall key={i} a={[a, 0.035]} b={[b, 0.035]} h={0.46} t={0.07} color="#A79C86" tex="stone" seed={41 + i} noClouds shadow={false} joints={{course: 0.23, block: 0.52, color: '#6E6654', opacity: 0.6, w: 0.018}} />
      ))}
      {/* the ends of the roof beams stand out under the parapet */}
      {beams && Array.from({length: 9}, (_, i) => <InkCylinder key={i} pos={[H.x0 + 0.45 + i * ((L - 0.9) / 8), H.h - 0.1, 0.07]} rot={[Math.PI / 2, 0, 0]} r={0.055} h={0.12} seg={10} color="#7A5A3A" kind="painted" tex="wood" edge={2} shadow={false} />)}
      {/* a stone bench against the wall, a storage jar by the door, a worn mat on the step */}
      <Bench pos={[-2.52, 0, 0.24]} size={[1.35, 0.38, 0.4]} color="#A39882" />
      <Vessel kind="juglet" pos={[-2.95, 0.42, 0.22]} s={1.5} rotY={1.2} />
      <InkBox pos={[H.door.x, H.door.h + 0.08, 0.03]} size={[H.door.w + 0.4, 0.16, 0.14]} color={WOOD} kind="painted" tex="wood" edge={3} shadow={false} />
      {/* the door's two timber posts */}
      {[-1, 1].map((k) => <InkBox key={k} pos={[H.door.x + k * (H.door.w / 2 + 0.06), H.door.h / 2, 0.03]} size={[0.12, H.door.h, 0.14]} color={WOOD} kind="painted" tex="wood" edge={3} shadow={false} />)}
      <InkBox pos={[H.door.x, 0.05, 0.22]} size={[1.3, 0.1, 0.44]} color="#9A8E78" kind="painted" tex="stone" edge={3} />
      {/* THE DOOR OPENS INWARD, in every shot (a house door does; swung out into the lane its leaf was a black slab beside whoever stood near it,
          and it stood open one way in one shot and another way in the next). Open, the leaf lies back along the inside of the wall, out of sight. */}
      <DoorLeaf pos={[H.door.x - H.door.w / 2, 0.1, -0.02]} w={H.door.w} h={H.door.h - 0.1} open={DOOR_IN * door} color="#6A4C2C" />
      {/* the lamp inside: its light shows in the open doorway and lies on the step and the stones of the lane */}
      {spill > 0.02 && <group>
        {/* a low lamp (spill under 0.75) shows a dim room, a bright one a lit room: the doorway never glows more than the room does */}
        <FlatBox pos={[H.door.x, H.door.h * 0.45, -0.17]} size={[H.door.w, H.door.h * 0.9, 0.02]} color={spill > 0.75 ? '#5A3C22' : '#34261A'} />
        <LightPool pos={[H.door.x - 0.25, H.door.h * 0.4, -0.15]} rot={[0, 0, 0]} r={0.75} color="#FFB060" amt={0.5 * spill} />
        <LightPool pos={[H.door.x + 0.05, 0.03, 0.8]} r={1.55} color="#FFB45E" amt={0.42 * spill} />
      </group>}
    </group>
  );
};

/** THE LANE'S TWO ENDS (owner 2026-12-23: "make the end of the pathway complete ... im not sure what it would realistically lead to").
    A lane in a walled Lycian town does not run out into nothing: it meets another street. WEST (the way Nicholas goes home, past his own
    door): a house built across the lane, with a round-arched passage under its upper room that leads through to the next street (a
    lamp burns somewhere beyond it), cypresses behind its roof, the hills. EAST: a garden wall with a plank gate, an olive over it, a
    house and the hills behind. Both are OUR choice: the Life names no street. */
const LaneEnds: React.FC<{t: number; night: boolean; far: string; haze: string}> = ({t, night, far, haze}) => {
  const J = {course: 0.46, block: 0.95, color: '#7E745E', opacity: 0.5, w: 0.02};
  return (
    <group>
      {/* ---- west */}
      <Wall a={[-31, 8.2]} b={[-31, -3.4]} h={6.3} t={0.5} color="#BDB198" tex="stone" seed={61} noClouds joints={J}
        openings={[{at: 6.0, w: 2.1, h: 3.1, arch: true, fill: night ? '#0E101C' : '#2A241C'}, {at: 2.6, w: 0.6, h: 0.95, y: 3.9, fill: '#12141E'}, {at: 9.4, w: 0.6, h: 0.95, y: 3.9, fill: '#12141E'}]} />
      {/* a flat roof with a low parapet, as on the lane's other houses (a red tiled slope here drew a red bar beside Nicholas's head in the hood shot) */}
      <InkBox pos={[-34.2, 3.15, 2.4]} size={[5.8, 6.3, 11.4]} color={STONE_D} kind="painted" tex="stone" />
      <InkBox pos={[-30.95, 6.4, 2.4]} size={[0.9, 0.22, 12.0]} color={STONE_D} kind="painted" tex="stone" />
      {/* the arch's ring of cut stones, a worn step, the lamp of the street beyond */}
      <InkBox pos={[-30.68, 0.07, 2.2]} size={[0.7, 0.14, 2.7]} color={STONE_D} kind="painted" tex="stone" edge={3} />
      {night && <LightPool pos={[-30.9, 1.15, 2.2]} rot={[0, Math.PI / 2, 0]} r={1.05} color="#FFB060" amt={0.3} />}
      {night && <LightPool pos={[-29.6, 0.03, 2.2]} r={1.6} color="#FFB45E" amt={0.16} />}
      <CanopyTree pos={[-38.6, 0, -1.6]} s={1.75} seed={71} kind="cypress" t={t} />
      <CanopyTree pos={[-39.4, 0, 5.4]} s={1.5} seed={72} kind="cypress" t={t} />
      <group rotation={[0, Math.PI / 2, 0]}><MountainRange z={-84} x0={-70} x1={70} base={0} amp={20} seed={14} {...({color: far, haze} as object)} /></group>
      {/* ---- east */}
      <Wall a={[27.6, -3.2]} b={[27.6, 8.2]} h={2.7} t={0.45} color={PLASTER} tex="plaster" seed={63} noClouds openings={[{at: 5.4, w: 1.3, h: 2.05, fill: '#3A2A1A'}]} />
      <InkBox pos={[27.6, 2.76, 2.5]} size={[0.62, 0.12, 11.5]} color={STONE_D} kind="painted" tex="stone" edge={3} />
      <InkBox pos={[27.36, 2.12, 2.2]} size={[0.14, 0.14, 1.7]} color={WOOD} kind="painted" tex="wood" edge={3} shadow={false} />
      <CanopyTree pos={[30.4, 0, 5.6]} s={1.15} seed={73} kind="olive" t={t} />
      <BoxHouse pos={[34.5, 0, 0.6]} w={9} d={6} h={4.4} rotY={-Math.PI / 2} color="#B8AC94" tex="stone" course={0.45} seed={9} door={null} windows={0} />
      <CanopyTree pos={[39.5, 0, -3.5]} s={1.6} seed={74} kind="cypress" t={t} />
      <group rotation={[0, -Math.PI / 2, 0]}><MountainRange z={-84} x0={-70} x1={70} base={0} amp={17} seed={15} {...({color: far, haze} as object)} /></group>
    </group>
  );
};

/** the lane's paving joints for ONE camera position (owner 2026-12-23: the floor "flashing" at 0:17). A joint is a line 1.6 cm wide: far
    from the lens the short joints that lie ACROSS the view are thinner than a pixel and flicker as the camera moves. So they are drawn
    only near `from` (the camera's place on the ground) and thin out with distance; the long joints that run along the lane stay. */
const CalmJoints: React.FC<{x0: number; x1: number; z0: number; z1: number; size: [number, number]; seed: number; from: [number, number]; near?: number; far?: number}> = ({x0, x1, z0, z1, size, seed, from, near = 8, far = 17}) => {
  const pts = useMemo(() => {
    const h = (a: number, b: number) => { const v = Math.sin(a * 127.1 + b * 311.7 + seed * 74.7) * 43758.5453; return v - Math.floor(v); };
    const p: [number, number, number][] = [], yy = 0.012;
    const rows = Math.max(1, Math.round((z1 - z0) / size[1])), dz = (z1 - z0) / rows;
    for (let r = 1; r < rows; r++) { const z = z0 + r * dz; p.push([Math.max(x0, from[0] - 34), yy, z], [Math.min(x1, from[0] + 34), yy, z]); }
    for (let r = 0; r < rows; r++) {
      let x = x0 + (r % 2 ? size[0] * 0.5 : 0) + h(r, 1) * size[0] * 0.3;
      for (let i = 0; x < x1 - 0.2; i++) {
        const d = Math.hypot(x - from[0], z0 + (r + 0.5) * dz - from[1]), keep = d <= near ? 1 : d >= far ? 0 : 1 - (d - near) / (far - near);
        if (x > x0 + 0.2 && h(r * 13 + i, 7) < keep) p.push([x, yy, z0 + r * dz], [x, yy, z0 + (r + 1) * dz]);
        x += size[0] * (0.75 + h(r, i + 2) * 0.55);
      }
    }
    return p;
  }, [x0, x1, z0, z1, size[0], size[1], seed, from[0], from[1], near, far]);   // eslint-disable-line react-hooks/exhaustive-deps
  return <Line points={pts} segments worldUnits lineWidth={0.016} color="#6C6659" transparent opacity={0.55} />;
};

/** THE LANE with both houses, the neighbours along it, the field wall and trees across it, and the hills of Lycia. */
export const Lane: React.FC<{t: number; hour?: Hour; nickLit?: number; nickDoor?: number; lowLamp?: number; lowDoor?: number; lowSpill?: number; lowBeams?: boolean; /** false = no trees across the lane (a shot where one would stand behind a head) */ trees?: boolean;
  /** false = the field wall across the lane is left out (a camera that stands back where it runs would look through it) */ fieldWall?: boolean; /** how far the lane's paving runs toward the camera (m) */ paveTo?: number;
  /** the camera's place on the ground [x, z]: the paving's joints are thinned with distance from it (a long view down the lane: no flicker) */ calmFrom?: [number, number]; children?: React.ReactNode}> =
({t, hour = 'night', nickLit = 1, nickDoor = 0, lowLamp = 0.4, lowDoor = 0, lowSpill = 0, lowBeams = true, trees = true, fieldWall = true, paveTo = LANE.z1, calmFrom, children}) => {
  const night = hour === 'night', far = night ? '#2A3460' : hour === 'dawn' ? '#9AA0B0' : '#A8B8C8', haze = night ? '#26305A' : hour === 'dawn' ? '#B4B8C4' : '#D8E2EA';
  return (
    <group>
      {/* THE GROUND LIES 2 cm UNDER THE PAVING (owner 2026-12-23: outside, "the floor seems to be flashing"). Both tops were at height 0:
          two surfaces in one place, and the renderer showed the paving on some frames and the ground on others (the whole floor jumped
          14 levels brighter for one frame, about one frame in four). At night the ground's tone was the one seen on three frames in four,
          so the paving now HAS that tone and texture: the floor the viewer knew, on every frame. The joints keep their colour. */}
      <Ground x0={-70} x1={70} z0={-90} z1={60} y={-0.02} color={night ? '#8C8672' : '#B8A888'} tex="sand" noClouds />
      <Paving x0={-40} x1={40} z0={LANE.z0} z1={paveTo} size={[0.95, 0.7]} color={night ? '#8C8672' : '#B4AA94'} tex={night ? 'sand' : 'stone'} jointColor="#8F8775" seed={5} noClouds joints={!calmFrom} />
      {calmFrom && <CalmJoints x0={-40} x1={40} z0={LANE.z0} z1={paveTo} size={[0.95, 0.7]} seed={5} from={calmFrom} />}
      <LaneEnds t={t} night={night} far={far} haze={haze} />
      {/* the moon lies on the stones of the lane (night): the ground has a light side and is never one flat tone */}
      {night && <LightPool pos={[-0.4, 0.028, 2.3]} r={4.2} color="#AFC0FF" amt={0.22} />}
      <NickHouse t={t} lit={night ? nickLit : 0} door={nickDoor} />
      <LowHouse t={t} lamp={night ? lowLamp : 0} door={lowDoor} spill={night ? lowSpill : 0} beams={lowBeams} />
      {/* the neighbours along the same side of the lane, and one across it far down */}
      <BoxHouse pos={[6.4, 0, -2.4]} w={5.6} d={4.6} h={3.5} color="#C2B498" seed={3} door={-1.2} windows={2} />
      <BoxHouse pos={[13.2, 0, -2.6]} w={6.6} d={5} h={4.6} color="#B8AC94" tex="stone" course={0.45} seed={4} door={1.0} windows={2} stair={1} />
      <BoxHouse pos={[-16.4, 0, -2.6]} w={7.6} d={5} h={4.2} color="#BEB29A" seed={5} door={1.4} windows={2} />
      <BoxHouse pos={[-25, 0, -2.4]} w={7} d={4.6} h={3.3} color="#B4A88E" seed={6} door={0} windows={1} />
      <BoxHouse pos={[21, 0, -2.2]} w={6} d={4.4} h={3.2} color="#BCAE94" seed={7} door={-1} windows={1} />
      {/* across the lane: a dry-stone field wall, olives and cypresses behind it */}
      {fieldWall && <FieldWall a={[-40, 5.0]} b={[40, 5.0]} h={1.05} t={0.5} seed={8} />}
      {trees && [[-9, 8.5, 'olive', 1.0], [-2.5, 9.5, 'cypress', 1.25], [4.5, 8.2, 'olive', 1.1], [11, 10, 'cypress', 1.3], [-16, 9, 'cypress', 1.2], [17, 8.6, 'olive', 0.95], [-23, 10, 'olive', 1.1]]
        .map(([x, z, k, s], i) => <CanopyTree key={i} pos={[x as number, 0, z as number]} s={s as number} seed={i + 31} kind={k as 'olive'} t={t} />)}
      {/* the hills of Lycia behind the houses and beyond the fields */}
      <MountainRange z={-70} x0={-120} x1={120} base={0} amp={22} seed={3} {...({color: far, haze} as object)} />
      <MountainRange z={64} x0={-120} x1={120} base={0} amp={15} seed={9} {...({color: far, haze} as object)} />
      {children}
    </group>
  );
};

/* ---------------------------------------------------------------------------------------------- inside the low house */
/** the room inside the low house (x -3.1..3.1, z -4.3..-0.4; the front wall with the window and the door is z = -0.4).
    The EAST wall (x = 3.1) is left out: the camera stands there and looks west. */
export const ROOM = {x0: -3.1, x1: 3.1, z0: -4.3, z1: -0.4, h: 2.5,
  /** the window as the room sees it (the opening's centre, sill, size) and the spot on the floor under it */
  win: {x: LOW_H.win.x, y: LOW_H.win.y, w: LOW_H.win.w, h: LOW_H.win.h}, door: {x: LOW_H.door.x, w: LOW_H.door.w, h: LOW_H.door.h},
  /** where things stand */
  table: [0.75, 0, -2.5] as V3, seat: [0.0, 0, -2.5] as V3, mat: [-1.85, 0, -3.55] as V3, peg: [-1.85, 1.72, -4.24] as V3, lamp: [1.0, 0.76, -2.35] as V3,
  /** where a bag that comes in through the window lands, and where the father keeps watch under the window */
  land: [-0.75, 0, -1.55] as V3, watch: [-2.2, 0, -0.95] as V3};

/** `lamp` 0..1: the lamp niche on the back wall burns; `moon`: a square of moonlight on the floor (its centre x, z), or none */
export const PoorRoom: React.FC<{t: number; lamp?: number; moon?: [number, number] | null; door?: number; east?: boolean; /** the sleeping mat's middle along z (default: against the back wall) */ matZ?: number; /** the window's timber and the fallen plaster by the front wall (the watch shots) */ dress?: boolean; /** the water jar by the front wall (only in a framing that holds it whole) */ dressJar?: boolean; children?: React.ReactNode}> = ({t, lamp = 0.5, moon = null, door = 0, east = false, matZ = ROOM.mat[2], dress = false, dressJar = false, children}) => {
  // with the lamp out the plaster is read by moonlight: blue-grey (warm plaster under a blue light went grey-brown)
  const R = ROOM, cool = !!moon && lamp < 0.05, wall = cool ? '#8E96B8' : '#A89878', wallD = cool ? '#747CA0' : '#8C7E62';
  return (
    <group>
      <Ground x0={R.x0 - 0.4} x1={R.x1 + 0.4} z0={R.z0 - 0.4} z1={R.z1 + 0.4} color={cool ? '#6E7698' : '#8A765A'} tex="mud" noClouds />
      <Wall a={[R.x0, R.z0 - 0.2]} b={[R.x1, R.z0 - 0.2]} h={R.h} t={0.4} color={wall} tex="plaster" seed={31} noClouds shadow={false} />
      <Wall a={[R.x0 - 0.2, R.z0]} b={[R.x0 - 0.2, R.z1]} h={R.h} t={0.4} color={wallD} tex="plaster" seed={32} noClouds shadow={false} />
      <Wall a={[R.x0, R.z1 + 0.2]} b={[R.x1, R.z1 + 0.2]} h={R.h} t={0.4} color={wallD} tex="plaster" seed={33} noClouds shadow={false}
        openings={[{at: R.win.x - R.x0, w: R.win.w, h: R.win.h, y: R.win.y}, {at: R.door.x - R.x0, w: R.door.w, h: R.door.h, ...(door > 0.5 ? {} : {fill: '#3A2A1A'})}]} />
      {east && <Wall a={[R.x1 + 0.2, R.z0]} b={[R.x1 + 0.2, R.z1]} h={R.h} t={0.4} color={wall} tex="plaster" seed={34} noClouds shadow={false} />}
      {/* the ceiling: dark boards on round beams (no shadows from them) */}
      <FlatBox pos={[0, R.h + 0.14, (R.z0 + R.z1) / 2]} size={[R.x1 - R.x0 + 0.8, 0.08, R.z1 - R.z0 + 0.8]} color="#3A2C1E" />
      <Beams x0={R.x0} x1={R.x1} z0={R.z0} z1={R.z1} y={R.h} n={6} along="z" r={0.07} shadow={false} />
      {/* an empty shelf, an empty jar lying on its side: everything has been sold (no plaster patches: a pale rectangle on a wall reads as a box behind a head) */}
      <InkBox pos={[1.4, 1.5, R.z0 + 0.14]} size={[1.5, 0.06, 0.26]} color="#5E4226" kind="painted" tex="wood" edge={3} shadow={false} />
      <InkCylinder pos={[2.45, 0.16, R.z0 + 0.5]} rot={[0, 0.5, Math.PI / 2]} r={0.16} rTop={0.1} h={0.42} seg={12} color="#B07A4E" kind="toon" />
      <LampNiche pos={[R.lamp[0], 1.3, R.z0 + 0.02]} t={t} lit={lamp > 0.05} seed={2} wall={wall} pool={lamp > 0.05 ? 0.9 * lamp : 0} />
      {/* the sleeping mat in the back corner; straw on the floor */}
      <ReedMat pos={[R.mat[0], 0.02, matZ]} size={[2.4, 1.45]} color="#A8946A" />
      <Scatter x0={R.x0 + 0.3} x1={R.x1 - 0.3} z0={R.z0 + 0.3} z1={R.z1 - 0.3} n={34} seed={5} kind="straw" avoid={(x, z) => Math.abs(x - R.mat[0]) < 1.3 && z < matZ + 0.8} />
      {/* the moonlight that comes through the small window */}
      {moon && <LightPool pos={[moon[0], 0.03, moon[1]]} r={0.62} color="#A9BEFF" amt={0.62} />}
      {moon && <LightPool pos={[R.win.x, R.win.y + R.win.h / 2, R.z1 + 0.02]} rot={[0, Math.PI, 0]} r={0.75} color="#93A8F0" amt={0.4} />}
      {dress && <group>
        {/* the window from inside: a timber lintel and a sill board */}
        <InkBox pos={[R.win.x, R.win.y + R.win.h + 0.07, R.z1 - 0.03]} size={[R.win.w + 0.34, 0.14, 0.1]} color={cool ? '#4A4660' : '#5E4226'} kind="painted" tex="wood" edge={3} shadow={false} />
        <InkBox pos={[R.win.x, R.win.y - 0.04, R.z1 - 0.05]} size={[R.win.w + 0.22, 0.08, 0.14]} color={cool ? '#4A4660' : '#5E4226'} kind="painted" tex="wood" edge={3} shadow={false} />
        {/* a water jar in the corner, a three-legged stool, a basket: what a poor house still has */}
        {dressJar && <Vessel kind="water" pos={[-0.55, 0, R.z1 - 0.34]} s={1.2} rotY={0.4} color={cool ? '#A89C94' : undefined} />}
      </group>}
      {children}
    </group>
  );
};
/** A pair of worn leather sandals lying on the floor (soles 0.2 m long). */
export const Sandals: React.FC<{pos: V3; rotY?: number; s?: number}> = ({pos, rotY = 0, s = 1}) => (
  <group position={pos} rotation={[0, rotY, 0]} scale={s}>
    {[-1, 1].map((k) => <group key={k} position={[k * 0.065, 0, k * 0.012]} rotation={[0, k * 0.12, 0]}>
      <InkBox pos={[0, 0.012, 0]} size={[0.085, 0.022, 0.21]} color="#7A5A3A" kind="painted" tex="wood" edge={2} shadow={false} />
      <InkBox pos={[0, 0.04, -0.04]} size={[0.09, 0.035, 0.018]} color="#4E3622" kind="painted" tex="wood" edge={2} shadow={false} />
    </group>)}
  </group>
);
/** THE DOWRY CHEST, open and EMPTY (0.74 m wide): four boards and a floor you can see, the lid thrown back. */
export const EmptyChest: React.FC<{pos: V3; rotY?: number; /** false = the lid is off (a lid thrown back stands up behind the chest: from a high camera it would rise in front of whoever lies beyond it) */ lid?: boolean}> = ({pos, rotY = 0, lid = true}) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <InkBox pos={[0, 0.03, 0]} size={[0.74, 0.06, 0.44]} color="#5A4026" kind="painted" tex="wood" edge={3} shadow={false} />
    <InkBox pos={[0, 0.2, -0.2]} size={[0.74, 0.4, 0.04]} color="#6E4E2C" kind="painted" tex="wood" edge={3} shadow={false} />
    <InkBox pos={[-0.35, 0.2, 0]} size={[0.04, 0.4, 0.44]} color="#644628" kind="painted" tex="wood" edge={3} shadow={false} />
    <InkBox pos={[0.35, 0.2, 0]} size={[0.04, 0.4, 0.44]} color="#644628" kind="painted" tex="wood" edge={3} shadow={false} />
    <FlatBox pos={[0, 0.066, 0]} size={[0.66, 0.012, 0.36]} color="#241A12" />
    <InkBox pos={[0, 0.2, 0.2]} size={[0.74, 0.4, 0.04]} color="#7A5632" kind="painted" tex="wood" edge={3} shadow={false} />
    {[-0.24, 0.24].map((x) => <InkBox key={x} pos={[x, 0.2, 0.224]} size={[0.06, 0.41, 0.012]} color="#3A3A40" kind="toon" edge={2} shadow={false} />)}
    {/* the lid, thrown back on its hinges */}
    {lid && <group position={[0, 0.4, -0.22]} rotation={[-1.95, 0, 0]}>
      <InkBox pos={[0, 0, 0.22]} size={[0.78, 0.045, 0.46]} color="#7A5632" kind="painted" tex="wood" edge={3} shadow={false} />
    </group>}
  </group>
);
/** the daughters' corner of the room, kept SMALL (owner 2026-12-22: "it can stay simple", "minimal enhancements"): the lamp's light lying on the
    mat, and three pairs of sandals in a row at its foot (theirs: they are asleep). Placed for the shot's own camera: all three pairs clear of the captions. */
export const DaughtersCorner: React.FC<{matZ?: number}> = ({matZ = ROOM.mat[2]}) => {
  const R = ROOM;
  return (
    <group>
      <LightPool pos={[R.mat[0] + 0.3, 0.035, matZ - 0.1]} r={1.9} color="#FFC078" amt={0.34} />
    </group>
  );
};
/** the bare table (0.74 m high) and its stool: for the stage's `front` layer when the father sits BEHIND it */
export const PoorTable: React.FC<{pos?: V3; lamp?: number; t?: number}> = ({pos = ROOM.table, lamp = 0, t = 0}) => (
  <group position={pos}>
    <InkBox pos={[0, 0.71, 0]} size={[0.7, 0.06, 1.15]} color="#7A5632" kind="painted" tex="wood" edge={3} shadow={false} />
    {[[-0.28, -0.5], [0.28, -0.5], [-0.28, 0.5], [0.28, 0.5]].map(([x, z], i) => <InkBox key={i} pos={[x, 0.34, z]} size={[0.07, 0.68, 0.07]} color="#5E4226" kind="painted" tex="wood" edge={2} shadow={false} />)}
    {lamp > 0.02 && <OilLamp pos={[0.12, 0.74, -0.38]} t={t} lit seed={7} rotY={0.6} />}
  </group>
);

/* ---------------------------------------------------------------------------------------------- Nicholas's room */
export const NROOM = {chest: [0.55, 0, 0.9] as V3, stand: [0, 0, 0.1] as V3};
export const NickRoom: React.FC<{t: number; children?: React.ReactNode}> = ({t, children}) => (
  <group>
    <Paving x0={-6} x1={6} z0={-1} z1={7} size={[0.6, 0.6]} color="#B8A482" tex="stone" seed={3} noClouds />
    {/* a plastered wall with a painted dado: deep red below, a dark band, warm cream above (a good Roman house) */}
    <Wall a={[-6, -1.0]} b={[6, -1.0]} h={3.4} t={0.4} color="#D8C49C" tex="plaster" seed={41} noClouds shadow={false} />
    <FlatBox pos={[0, 0.55, -0.79]} size={[12, 1.1, 0.02]} color="#8A3A2C" /><FlatBox pos={[0, 1.14, -0.785]} size={[12, 0.09, 0.02]} color="#3A2A22" />
    <FlatBox pos={[0, 2.86, -0.79]} size={[12, 0.07, 0.02]} color="#8A3A2C" />
    {/* a wall cupboard of scrolls to one side, a bronze lampstand on the other (neither behind where he stands) */}
    <InkBox pos={[-2.2, 1.9, -0.7]} size={[1.3, 1.1, 0.24]} color="#5E4226" kind="painted" tex="wood" edge={3} shadow={false} />
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <InkCylinder key={i} pos={[-2.66 + (i % 4) * 0.3, 1.62 + Math.floor(i / 4) * 0.5, -0.56]} rot={[Math.PI / 2, 0, 0]} r={0.085} h={0.22} seg={10} color={i % 2 ? '#E2D4B0' : '#CDB98E'} kind="toon" shadow={false} />)}
    <InkCylinder pos={[2.3, 0.72, -0.3]} r={0.03} h={1.44} seg={8} color="#8A6A2E" kind="toon" shadow={false} />
    <InkCylinder pos={[2.3, 0.03, -0.3]} r={0.2} rTop={0.06} h={0.06} seg={12} color="#8A6A2E" kind="toon" shadow={false} />
    <OilLamp pos={[2.3, 1.45, -0.3]} t={t} lit seed={3} />
    <LightPool pos={[2.1, 1.7, -0.77]} rot={[0, 0, 0]} r={1.5} color="#FFC470" amt={0.42} />
    {children}
  </group>
);
/** the iron-bound chest, open (0.98 m wide, 0.52 m high): for the stage's `front` layer (he stands BEHIND it). Its rim is
    at y = 0.52 m: draw the bags that show over the rim as flat `Purse` art in the stage's `over`. */
export const NickChest: React.FC<{pos?: V3}> = ({pos = NROOM.chest}) => (
  <group position={pos}>
    <InkBox pos={[0, 0.26, 0]} size={[0.98, 0.52, 0.56]} color="#6A4A2A" kind="painted" tex="wood" edge={3} shadow={false} />
    {[-0.34, 0, 0.34].map((x) => <InkBox key={x} pos={[x, 0.26, 0.285]} size={[0.07, 0.54, 0.02]} color="#3A3A40" kind="toon" edge={2} shadow={false} />)}
    <InkBox pos={[0, 0.5, 0.285]} size={[1.0, 0.05, 0.02]} color="#3A3A40" kind="toon" edge={2} shadow={false} />
    {/* a dark inside (the bags in it are flat art drawn by the shot: `Purse`); the lid has been lifted off and leans on the wall */}
    <FlatBox pos={[0, 0.525, 0]} size={[0.9, 0.01, 0.48]} color="#2A1C12" />
  </group>
);

/* ---------------------------------------------------------------------------------------------- tonight: the bedroom */
/** the window wall is z = 0; the window is wide (the night shows behind Santa's head and shoulders); the tree is to the right */
export const BED = {win: {x: 0, y: 0.85, w: 2.5, h: 1.75}, santa: [0, 0, 1.05] as V3, tree: [1.0, 0, 0.42] as V3};
export const Bedroom: React.FC<{t: number; children?: React.ReactNode}> = ({t, children}) => {
  const W = BED.win, wall = '#B48C60', lights = ['#FFD36A', '#FF7A5A', '#7AD0FF', '#FFE9A8', '#8AE08A'];
  return (
    <group>
      <Paving x0={-7} x1={7} z0={-0.4} z1={9} size={[0.22, 2.4]} color="#9A6A40" tex="wood" seed={2} noClouds />
      <Wall a={[-7, -0.2]} b={[7, -0.2]} h={3.4} t={0.4} color={wall} tex="plaster" seed={51} noClouds shadow={false} openings={[{at: 7 + W.x, w: W.w, h: W.h, y: W.y}]} />
      {/* the window frame (no bar crosses the middle: a head stands there), a deep sill with snow on it, two curtains */}
      {[[W.x, W.y - 0.06, W.w + 0.3, 0.12], [W.x, W.y + W.h + 0.06, W.w + 0.3, 0.12]].map(([x, y, w, h], i) => <InkBox key={i} pos={[x, y, 0.04]} size={[w, h, 0.16]} color="#E8E2D2" kind="matte" edge={3} shadow={false} />)}
      {[-1, 1].map((sd) => <InkBox key={sd} pos={[W.x + sd * (W.w / 2 + 0.06), W.y + W.h / 2, 0.04]} size={[0.12, W.h, 0.16]} color="#E8E2D2" kind="matte" edge={3} shadow={false} />)}
      <FlatBox pos={[W.x, W.y + 0.045, -0.12]} size={[W.w, 0.09, 0.22]} color="#F4F7FF" />
      {[-1, 1].map((sd) => <group key={sd}>
        <InkBox pos={[W.x + sd * (W.w / 2 + 0.42), 1.72, 0.1]} size={[0.56, 2.5, 0.08]} color="#8A2E38" kind="matte" edge={3} shadow={false} />
        {[-0.16, 0, 0.16].map((dx) => <FlatBox key={dx} pos={[W.x + sd * (W.w / 2 + 0.42) + dx, 1.72, 0.145]} size={[0.03, 2.42, 0.01]} color="#6A1E28" />)}
      </group>)}
      <InkBox pos={[W.x, 3.0, 0.1]} size={[W.w + 1.6, 0.1, 0.1]} color="#5A3A22" kind="matte" edge={3} shadow={false} />
      {/* a skirting board, a striped rug */}
      <InkBox pos={[0, 0.09, 0.04]} size={[14, 0.18, 0.06]} color="#E8E2D2" kind="matte" edge={2} shadow={false} />
      <FlatBox pos={[0.2, 0.012, 2.3]} size={[3.4, 0.02, 2.4]} color="#7A3A3A" />
      {[-1.2, -0.4, 0.4, 1.2].map((dx) => <FlatBox key={dx} pos={[0.2 + dx, 0.016, 2.3]} size={[0.16, 0.02, 2.4]} color="#C8A86A" />)}
      {/* the tree: four tiers, a star, lights (they are the warm light of the room) */}
      {[[0.66, 0.5, 0.95], [0.54, 1.05, 0.9], [0.42, 1.6, 0.85], [0.28, 2.12, 0.8]].map(([r, y, h], i) => <InkCylinder key={i} pos={[BED.tree[0], y, BED.tree[2]]} r={r} rTop={r * 0.22} h={h} seg={12} color={i % 2 ? '#4E9A68' : '#3F8658'} kind="matte" shadow={false} />)}
      <InkCylinder pos={[BED.tree[0], 0.14, BED.tree[2]]} r={0.1} h={0.28} seg={8} color="#5A3A22" kind="toon" shadow={false} />
      {Array.from({length: 22}, (_, i) => { const a = i * 2.4, y = 0.35 + (i / 22) * 2.0, r = 0.66 * (1 - (y - 0.2) / 2.5) + 0.04, on = 0.75 + 0.25 * Math.sin(t * 3 + i * 1.7);
        return <mesh key={i} position={[BED.tree[0] + Math.cos(a) * r, y, BED.tree[2] + Math.sin(a) * r * 0.9 + 0.1]}><sphereGeometry args={[0.045, 8, 8]} /><meshBasicMaterial color={lights[i % 5]} transparent opacity={on} toneMapped={false} /></mesh>; })}
      <LightPool pos={[BED.tree[0] - 0.2, 0.03, BED.tree[2] + 1.0]} r={2.6} color="#FFC070" amt={0.34} />
      <LightPool pos={[BED.tree[0] - 1.0, 1.5, 0.03]} rot={[0, 0, 0]} r={1.7} color="#FFC070" amt={0.2} />
      {/* a small table with a plate (the cookies) on the other side, and a framed picture above it */}
      <InkBox pos={[-2.5, 0.52, 0.5]} size={[0.7, 0.06, 0.6]} color="#6A4A2A" kind="painted" tex="wood" edge={3} shadow={false} />
      {[[-2.78, 0.3], [-2.22, 0.3], [-2.78, 0.72], [-2.22, 0.72]].map(([x, z], i) => <InkBox key={i} pos={[x, 0.25, z]} size={[0.06, 0.5, 0.06]} color="#5A3A22" kind="painted" tex="wood" edge={2} shadow={false} />)}
      <InkCylinder pos={[-2.5, 0.565, 0.5]} r={0.18} h={0.025} seg={14} color="#F0EADC" kind="toon" shadow={false} />
      <InkBox pos={[-2.6, 2.05, 0.03]} size={[0.7, 0.9, 0.05]} color="#C8A050" kind="matte" edge={3} shadow={false} /><FlatBox pos={[-2.6, 2.05, 0.062]} size={[0.54, 0.74, 0.01]} color="#34506A" />
      {children}
    </group>
  );
};
/** unused pieces kept out of the bundle's warnings */
export const _kit = {Card};
