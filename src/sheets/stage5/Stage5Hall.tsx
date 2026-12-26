/* THE TEST HALLWAY (stage 5, the camera, 2026-12-25). A place for the camera proofs only: NOT one of the researched
   hero sets, not registered in sets/index.ts, used by no video. Built from the set kit (src/engine/sets/Kit.tsx).

   What it is: a covered passage along one side of the courtyard of a large house in Jerusalem (the upper city, the time
   of the Gospels). Our drawing, confidence C: rich houses of that city had paved courts with rooms round them; a walk
   with columns on the court side is our choice, made so that a camera has something near and something far to pass.

   Plan (metres). The passage runs toward -z, 2.3 m clear (wall face x -1.15, columns x 1.35), from z = 8 to z = -24.
     left   the house wall with three arched doors, two lattice windows, four lamp niches, a woven hanging; jars, a
            chest and a bench stand along it
     right  a row of eleven columns (every 3.2 m) carrying a beam; beyond them the open court in the sun
     above  roof beams across the passage, a flat clay roof
     end    a wall with ONE arched door (z = -24); behind it a small lamp-lit room
   `STAGE5_WALLS` gives the same walls as boxes for the recipes' own check (the lens must stay out of them and must not
   look through them at a person). */
import React from 'react';
import {InkBox} from '../../engine/Stylized3DEnvironment';
import {PAINTED_PRESETS} from '../../engine/PaintedLight';
import {Beams, Bench, Card, Chest, CisternMouth, Colonnade, DoorLeaf, FlatRoof, Ground, Ladder, LampNiche, LampStand, Lattice, LightPool, LowTable, Paving, ReedMat, Vessel, Wall, K} from '../../engine/sets/Kit';
import type {HeroSetDef, SetProps} from '../../engine/sets/HeroSet';
import {wallBox, type WallBox, type Block} from '../../engine/camera/Recipes';

type V3 = [number, number, number];
/** toward the sun of the test place: low, over the court */
export const STAGE5_SUN: V3 = [0.7, 0.42, 0.25];
export const HALL = {x0: -1.15, x1: 1.18, wallX: -1.4, zA: 8, zB: -24, h: 3.4, colX: 1.35, colN: 11, endDoorW: 1.3, room: [-31, -24.5] as [number, number],
  doors: [2, -6, -14], windows: [-2, -18], niches: [3.2, -3.2, -9.6, -16], lampY: 1.42};
const PLASTER = '#E4D8BE', PLASTER_D = '#CDBF9F', DARK = '#2A2018', STONE = '#D6C8A4';
const zAt = (z: number) => HALL.zA - z;                              // metres along the left wall from its start
export const colZ = (i: number) => HALL.zA + ((HALL.zB - HALL.zA) * i) / (HALL.colN - 1);

/** the passage's own columns: drawn in the set, or (for a camera that stands in the court) in front of the people */
const Columns: React.FC = () => <Colonnade a={[HALL.colX, HALL.zA]} b={[HALL.colX, HALL.zB]} n={HALL.colN} h={2.9} r={0.17} order="doric" color={STONE} beam={0.5} />;

const Hall: React.FC<SetProps> = ({t, hour, angle, opts}) => {
  const night = hour === 'night' || hour === 'lamp', court = angle === 'court';
  // one shot may ask for the far end of the wall to be clear (the holy clip: the stone bench and the jar stood, in the flat picture,
  // exactly under Christ's open hand, and a fresh viewer saw them "stick out of him")
  const clearFar = !!opts?.clearFar;
  return (
    <group>
      {/* floors: the paved passage, the beaten earth of the court */}
      <Paving x0={HALL.wallX} x1={HALL.colX + 0.35} z0={HALL.zB - 0.2} z1={HALL.zA + 6} y={0} th={0.3} size={[1.0, 0.8]} color="#CFC2A0" seed={3} />
      <Ground x0={HALL.colX + 0.35} x1={16} z0={HALL.zB - 6} z1={HALL.zA + 6} y={-0.02} color="#BFA67C" tex="mud" />
      <Paving x0={-2.6} x1={2.6} z0={HALL.room[0]} z1={HALL.zB - 0.2} y={0} th={0.3} size={[0.9, 0.7]} color="#C4B692" seed={9} />
      {/* the left wall: doors, windows, niches */}
      <Wall a={[HALL.wallX, HALL.zA + 6]} b={[HALL.wallX, HALL.zB - 0.5]} h={HALL.h + 0.6} t={0.5} color={PLASTER} tex="plaster" seed={5}
        openings={[...HALL.doors.map((z) => ({at: zAt(z) + 6, w: 1.15, h: 2.35, arch: true, fill: DARK})), ...HALL.windows.map((z) => ({at: zAt(z) + 6, w: 0.7, h: 0.7, y: 1.75, fill: DARK}))]} />
      {HALL.doors.map((z, i) => <group key={z}>
        {/* a stone sill and a plank door standing half open into the room */}
        <InkBox pos={[HALL.x0 - 0.1, 0.03, z]} size={[0.32, 0.06, 1.25]} color={STONE} kind="painted" tex="stone" edge={2} shadow={false} />
        {/* a plank door on its pivot: the first shut, the second open to a dark room, the third standing ajar */}
        {i !== 1 && <DoorLeaf pos={[HALL.x0 - 0.12, 0.06, z + 0.55]} w={1.1} h={2.2} rotY={Math.PI / 2} open={i ? -0.38 : 0} color={i ? '#7A5A38' : K.wood} />}
      </group>)}
      {HALL.windows.map((z) => <Lattice key={z} pos={[HALL.x0 + 0.005, 2.1, z]} size={[0.7, 0.7]} rotY={Math.PI / 2} n={5} />)}
      {HALL.niches.map((z, i) => <LampNiche key={z} pos={[HALL.x0 + 0.005, HALL.lampY - 0.17, z]} rotY={Math.PI / 2} t={t} lit={night} seed={i + 2} wall={PLASTER} pool={1.2} />)}
      {/* things on the wall and along it */}
      <Card pos={[HALL.x0 + 0.008, 1.72, -11.9]} size={[1.0, 1.25]} rot={[0, Math.PI / 2, 0]} color="#8A3B2E" />
      {[0, 1, 2, 3].map((i) => <Card key={i} pos={[HALL.x0 + 0.01, 1.24 + i * 0.3, -11.9]} size={[1.0, 0.07]} rot={[0, Math.PI / 2, 0]} color={i % 2 ? '#D9B25A' : '#3E4F6A'} />)}
      <InkBox pos={[HALL.x0 + 0.03, 2.38, -11.9]} size={[0.05, 0.05, 1.14]} color={K.woodD} kind="painted" tex="wood" edge={2} shadow={false} />
      <Vessel kind="storage" pos={[-0.8, 0, 0.3]} s={1.05} /><Vessel kind="water" pos={[-0.84, 0, -0.5]} />{/* at night nothing lights this corner and the basket was a black shape in the pull-out's last frame: it is taken in for the night */}
      {!night && <Vessel kind="basket" pos={[-0.95, 0, -5.0]} s={1.1} />}
      {/* the things along the wall stand where no clip ENDS with one of them cut by the edge of the picture (measured on every clip's last
          frame: the basket and the stone jar were each cut large in a corner, and a fresh viewer took that for a mistake). The leaning
          amphora is gone: it "balanced on its point" for one viewer and sat exactly under Christ's open hand in the holy clip. */}
      {!clearFar && <Vessel kind="stoneJar" pos={[-0.95, 0, -20.9]} />}
      <Chest pos={[-0.86, 0, -4.4]} size={[0.5, 0.48, 0.85]} />
      {!clearFar && <Bench pos={[-0.92, 0.22, -19.6]} size={[0.42, 0.44, 1.7]} color={STONE} />}
      {/* the court side */}
      {!court && <Columns />}
      {/* the roof over the passage */}
      {/* the beams throw no shadow: with a low sun every beam end drew a "drip" on the wall, and a fresh viewer read the row of them as dripping paint */}
      <FlatRoof x0={HALL.wallX - 0.25} x1={HALL.colX + 0.3} z0={HALL.zB - 0.5} z1={HALL.zA + 6} y={HALL.h} beams={0} along="x" parapet={0.4} over={0.1} wall={PLASTER} />
      <Beams x0={HALL.wallX - 0.35} x1={HALL.colX + 0.4} z0={HALL.zB - 0.5} z1={HALL.zA + 6} y={HALL.h + 0.08} n={26} along="x" shadow={false} />
      {/* the end wall and its one door; the lamp-lit room behind */}
      <Wall a={[HALL.wallX - 0.25, HALL.zB - 0.25]} b={[HALL.colX + 0.4, HALL.zB - 0.25]} h={HALL.h + 0.6} t={0.5} color={PLASTER} tex="plaster" seed={8} openings={[{at: -(HALL.wallX - 0.25), w: HALL.endDoorW, h: 2.4, arch: true}]} />
      <InkBox pos={[0, 0.03, HALL.zB - 0.25]} size={[1.4, 0.06, 0.6]} color={STONE} kind="painted" tex="stone" edge={2} shadow={false} />
      <DoorLeaf pos={[0.66, 0.06, HALL.zB - 0.52]} w={1.26} h={2.3} open={1.05} />
      <Wall a={[-2.6, HALL.room[0]]} b={[2.6, HALL.room[0]]} h={3.6} t={0.4} color="#D8B98A" tex="plaster" seed={12} />
      <Wall a={[-2.6, HALL.room[0]]} b={[-2.6, HALL.zB - 0.5]} h={3.6} t={0.4} color="#CDAE80" tex="plaster" seed={13} />
      <Wall a={[2.6, HALL.room[0]]} b={[2.6, HALL.zB - 0.5]} h={3.6} t={0.4} color="#CDAE80" tex="plaster" seed={14} />
      <InkBox pos={[0, 3.7, (HALL.room[0] + HALL.zB) / 2]} size={[5.6, 0.2, HALL.zB - HALL.room[0] + 0.4]} color={K.mud} kind="painted" tex="mud" edge={2} />
      <LowTable pos={[1.5, 0, HALL.room[0] + 1.1]} size={[0.9, 0.6]} /><Vessel kind="bowl" pos={[1.5, 0.3, HALL.room[0] + 1.1]} /><ReedMat pos={[-0.1, 0.01, HALL.room[0] + 2.5]} size={[1.7, 1.1]} />
      <LampStand pos={[-0.95, 0, HALL.room[0] + 0.7]} h={1.15} t={t} lit seed={4} />
      <LightPool pos={[-0.95, 1.5, HALL.room[0] + 0.22]} rot={[0, 0, 0]} r={2.6} amt={0.6} /><LightPool pos={[0.3, 1.2, HALL.room[0] + 0.23]} rot={[0, 0, 0]} r={1.8} amt={0.35} />
      <Vessel kind="stoneJar" pos={[2.1, 0, HALL.room[0] + 2.6]} /><Vessel kind="stoneJar" pos={[2.15, 0, HALL.room[0] + 3.4]} s={0.9} />
      {/* the court: its far wall with a door, a cistern, jars, a ladder to the roof */}
      <Wall a={[15, HALL.zA + 6]} b={[15, HALL.zB - 6]} h={4.6} t={0.6} color={PLASTER_D} tex="plaster" seed={21}
        openings={[{at: 13, w: 1.2, h: 2.3, arch: true, fill: DARK}, {at: 27, w: 1.2, h: 2.3, arch: true, fill: DARK}, {at: 20, w: 0.6, h: 0.6, y: 2.4, fill: DARK}, {at: 33, w: 0.6, h: 0.6, y: 2.4, fill: DARK}]} />
      <Wall a={[HALL.colX + 0.4, HALL.zB - 6]} b={[15, HALL.zB - 6]} h={4.6} t={0.6} color={PLASTER_D} tex="plaster" seed={22} openings={[{at: 7, w: 1.6, h: 2.6, arch: true, fill: DARK}]} />
      <CisternMouth pos={[7.2, 0, -7]} r={0.42} />
      <Vessel kind="water" pos={[7.9, 0, -6.4]} /><Vessel kind="storage" pos={[13.8, 0, -1.5]} s={1.2} /><Vessel kind="storage" pos={[13.7, 0, -2.6]} s={1.0} /><Vessel kind="basin" pos={[6.4, 0, -6.2]} />
      <Ladder foot={[13.3, 0, -15]} top={[14.6, 4.6, -15]} />
      <Bench pos={[10.5, 0.22, -20.5]} size={[2.2, 0.44, 0.5]} color={STONE} />
    </group>
  );
};
/** for a camera that stands in the court and looks into the passage: the columns pass IN FRONT of the people */
const Front: React.FC<SetProps> = ({angle}) => (angle === 'court' ? <Columns /> : null);

const spot = (x: number, z: number): V3 => [x, 0, z];
export const STAGE5_HALL: HeroSetDef = {
  id: 'stage5Hall', name: 'A covered passage beside the court of a large house (camera test place)', interior: false,
  scenes: ['A test place for the camera proofs of stage 5: no Bible scene is claimed for it'],
  hours: ['golden', 'noon', 'night'], hour: 'golden',
  // late afternoon: the sun stands low over the court, so it comes in between the columns and lays their shadows across the floor
  // and up the house wall (a walker passes through bars of light: the eye reads his speed from them)
  over: {golden: {...PAINTED_PRESETS.golden, keyDir: STAGE5_SUN}, noon: {...PAINTED_PRESETS.noon, keyDir: [0.5, 0.8, 0.2]}, night: {...PAINTED_PRESETS.night, keyDir: [0.5, 0.7, -0.2]}},
  Set: Hall, Front,
  place: 'cityStreet', palette: 'jerusalemLimestone',
  bounds: {x: [-2.3, 14], z: [-30.6, 13]},
  spots: {start: spot(0.1, 4), middle: spot(0.1, -8), door: spot(0, -22.6), room: spot(0.2, -29.5), court: spot(7, -8)},
  angles: [
    {id: 'along', name: 'Down the passage', size: 'WS', angle: 'eye', why: 'From inside the passage, looking along it to the last door: the walls, the lamps and the columns run to one point.',
      cam: {pos: [0.1, 1.4, 7], target: [0, 1.3, -24], fov: 46}, subject: spot(0.1, 2), origin: [0, 0, -14], extent: 16, far: 90},
    {id: 'court', name: 'From the court', size: 'WS', angle: 'eye', fg: true, why: 'From the open court, looking between the columns at whoever walks in the passage: the columns pass in front, the wall with its doors behind.',
      cam: {pos: [5, 1.3, -8], target: [0, 1.2, -8], fov: 46}, subject: spot(0, -8), origin: [2, 0, -12], extent: 15, far: 90},
    {id: 'room', name: 'Into the room at the end', size: 'WS', angle: 'eye', why: 'From the passage through the last door into the lamp-lit room: the doorway frames whoever is inside.',
      cam: {pos: [0, 1.4, -21], target: [0, 1.2, -29], fov: 50}, subject: spot(0, -29.5), origin: [0, 0, -26], extent: 9, far: 60},
  ],
  facts: [{what: 'Large houses of the upper city of Jerusalem had paved courts with rooms opening onto them, plastered walls, stone jars and oil lamps in wall niches.', conf: 'B', src: 'excavations in the Jewish Quarter (as summarised in our research file 18)'},
    {what: 'The covered walk with a row of columns on the court side is our own drawing, chosen for the camera.', conf: 'C', src: 'our reconstruction'}],
  traps: ['Glass in the windows.', 'Hinged doors with metal handles (plank doors on pivots).', 'Pointed arches.'],
  choices: ['This is a test place: before a video films here it needs its own research card and a registered hero set.'],
};

/* ------------------------------------------------------------------------------------- the same place, for the recipes' check */
export const STAGE5_WALLS: WallBox[] = [
  {...wallBox([HALL.wallX, HALL.zA + 6], [HALL.wallX, HALL.zB - 0.5], HALL.h + 0.6, 0.5), name: 'the house wall'},
  {...wallBox([HALL.wallX - 0.25, HALL.zB - 0.25], [-HALL.endDoorW / 2, HALL.zB - 0.25], HALL.h + 0.6, 0.5), name: 'the end wall'},
  {...wallBox([HALL.endDoorW / 2, HALL.zB - 0.25], [HALL.colX + 0.4, HALL.zB - 0.25], HALL.h + 0.6, 0.5), name: 'the end wall'},
  {min: [HALL.wallX - 0.25, HALL.h, HALL.zB - 0.5], max: [HALL.colX + 0.3, HALL.h + 0.6, HALL.zA + 6], name: 'the roof'},
];
export const STAGE5_COLUMNS: Block[] = Array.from({length: HALL.colN}, (_, i) => ({at: [HALL.colX, 1.4, colZ(i)] as V3, r: 0.32, name: 'a column'}));
/** a thing near the lens and a thing far away for the parallax measure, for a camera that looks along the passage */
export const NEAR_FAR = {near: [HALL.x0, HALL.lampY, HALL.niches[3]] as V3, far: [0, 1.4, HALL.zB] as V3};
