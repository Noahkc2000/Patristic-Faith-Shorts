/* HERO SET: the upper room in Jerusalem (Ultra T18, new build). "A large upper room, furnished" (Mark 14:15): the guest
   room on the upper floor of a well-off Jerusalem house. They RECLINED to eat (Matthew 26:20; John 13:23), by lamp light
   ("and it was night", John 13:30). This set lays the meal on mats and cushions in a U with low tables inside it.
   Plan (metres): the floor is y = 0. The room is 6 wide (x -3..3) and 7.6 deep (z -3.9..3.7), the ceiling 3.2. The U is
   open toward +z. The door is in the right wall near the front; it opens on an outside stair landing. */
import React from 'react';
import {InkBox} from '../../Stylized3DEnvironment';
import {PAINTED_PRESETS} from '../../PaintedLight';
import {Beams, Cushion, DoorLeaf, FlatBox, FlatBread, Ground, K, LampNiche, LampStand, Lattice, LightPool, LowTable, ReedMat, Stool, Vessel, Wall} from '../Kit';
import type {HeroSetDef, SetProps} from '../HeroSet';

export const UPPER = {x: 3, z0: -3.9, z1: 3.7, h: 3.2, door: 2.45, in: 0.95, out: 2.25, arm: [-1.8, 1.5] as [number, number], backArm: [-3.1, -1.8] as [number, number]};
const TABLES: [number, number][] = [[-0.5, -0.65], [0.5, -0.65], [0, -1.45], [-0.5, 0.65], [0.5, 0.65]];
const WALL = '#D9CDB4', DADO = '#A86A50';

/** the low tables and what is on them (drawn again in front of the people for the views from the open end) */
const Tables: React.FC = () => (
  <group>
    {TABLES.map(([x, z], i) => (
      <group key={i}>
        <LowTable pos={[x, 0, z]} size={[0.56, 0.56]} h={0.3} round />
        <Vessel kind="bowl" pos={[x - 0.1, 0.3, z + 0.08]} s={0.9} />
        <FlatBread pos={[x + 0.12, 0.3, z - 0.06]} r={0.095} rotY={i} torn={i === 2} />
        {i !== 2 && <Vessel kind="cup" pos={[x + 0.02, 0.3, z + 0.18]} s={0.9} />}
      </group>
    ))}
    {/* the one cup, and the dish they dipped in, on the table of the back arm */}
    <Vessel kind="cup" pos={[0.14, 0.3, -1.32]} s={1.35} color={K.chalk} />
    <Vessel kind="juglet" pos={[-0.18, 0.3, -1.6]} s={1.3} />
  </group>
);

const Room: React.FC<SetProps> = ({t, hour, angle}) => {
  const {x, z0, z1, h, door, in: xi, out: xo, arm, backArm} = UPPER, day = hour === 'noon', lit = !day, top = angle === 'high';
  const night = {ground: '#333C5E', wall: '#272F50', far: '#3D4770', lamp: '#E8B46A'}, sun = {ground: '#D8CBB0', wall: '#C9BB9E', far: '#D9CFBA', lamp: '#D9CFBA'};
  const O = day ? sun : night;
  return (
    <group>
      <Ground x0={-x - 0.3} x1={x + 0.3} z0={z0 - 0.3} z1={z1 + 0.3} color="#B9AB90" tex="plaster" noClouds />
      {/* four plastered walls. Windows are small and high, with wooden lattice; the door is in the right wall */}
      <Wall a={[-x - 0.25, z0 - 0.25]} b={[x + 0.25, z0 - 0.25]} h={h + 0.4} t={0.5} color={WALL} tex="plaster" shadow={false} openings={[{at: x + 0.25 + 1.5, w: 0.62, h: 0.9, y: 1.15}]} />
      <Wall a={[-x - 0.25, z0 - 0.25]} b={[-x - 0.25, z1 + 0.25]} h={h + 0.4} t={0.5} color={WALL} tex="plaster" shadow={false} openings={[{at: 2.9, w: 0.62, h: 0.9, y: 1.15}, {at: 5.9, w: 0.62, h: 0.9, y: 1.15}]} />
      <Wall a={[x + 0.25, z0 - 0.25]} b={[x + 0.25, z1 + 0.25]} h={h + 0.4} t={0.5} color={WALL} tex="plaster" shadow={false} openings={[{at: door - z0 + 0.25, w: 0.95, h: 1.95}]} />
      {!top && <Wall a={[-x - 0.25, z1 + 0.25]} b={[x + 0.25, z1 + 0.25]} h={h + 0.4} t={0.5} color={WALL} tex="plaster" shadow={false} />}
      <Lattice pos={[1.5, 1.6, z0 - 0.25]} size={[0.62, 0.9]} />
      <Lattice pos={[-x - 0.25, 1.6, z0 + 2.65]} size={[0.62, 0.9]} rotY={Math.PI / 2} />
      <Lattice pos={[-x - 0.25, 1.6, z0 + 5.65]} size={[0.62, 0.9]} rotY={Math.PI / 2} />
      {/* a painted band low on the walls (wealthy Jerusalem houses had coloured plaster panels) */}
      <InkBox pos={[0, 0.5, z0 + 0.012]} size={[x * 2, 1.0, 0.02]} color={DADO} kind="painted" tex="plaster" edge={2} shadow={false} />
      <InkBox pos={[-x + 0.012, 0.5, (z0 + z1) / 2]} size={[0.02, 1.0, z1 - z0]} color={DADO} kind="painted" tex="plaster" edge={2} shadow={false} />
      <InkBox pos={[x - 0.012, 0.5, (z0 + door - 0.6) / 2]} size={[0.02, 1.0, door - 0.6 - z0]} color={DADO} kind="painted" tex="plaster" edge={2} shadow={false} />
      {/* the ceiling: round beams across the short span, reeds and clay above (hidden for the high view) */}
      {!top && <Beams x0={-x - 0.1} x1={x + 0.1} z0={z0} z1={z1} y={h - 0.09} n={10} r={0.09} shadow={false} />}
      {!top && <InkBox pos={[0, h + 0.14, (z0 + z1) / 2]} size={[x * 2 + 0.6, 0.26, z1 - z0 + 0.6]} color={K.mudD} kind="painted" tex="mud" edge={0} shadow={false} />}
      {/* the door (open, swung inward) and the stair landing outside it */}
      <DoorLeaf pos={[x + 0.02, 0, door + 0.475]} w={0.95} h={1.95} rotY={Math.PI / 2} open={Math.PI * 0.42} />
      <FlatBox pos={[x + 1.5, -0.1, door]} size={[2.0, 0.2, 2.6]} color={O.ground} />
      <FlatBox pos={[x + 2.45, 0.4, door]} size={[0.2, 0.9, 2.6]} color={O.wall} />
      {[[9, -1.4, 3.2, 2.6], [10, -3.2, 2.4, 2.0], [12, 1.5, 3.6, 2.2], [14, 3.6, 2.6, 3.0]].map(([dx, y, w, d], i) => <FlatBox key={i} pos={[x + dx, y, door + d - 2.4]} size={[4, 3, w]} color={O.far} />)}
      {lit && <FlatBox pos={[x + 6.95, -0.4, door + 0.9]} size={[0.04, 0.3, 0.22]} color={night.lamp} />}
      {/* the U of mats, open toward the front; a cushion at each place to lean the left elbow on */}
      <ReedMat pos={[-(xi + xo) / 2, 0, (arm[0] + arm[1]) / 2]} size={[xo - xi, arm[1] - arm[0]]} />
      <ReedMat pos={[(xi + xo) / 2, 0, (arm[0] + arm[1]) / 2]} size={[xo - xi, arm[1] - arm[0]]} />
      <ReedMat pos={[0, 0, (backArm[0] + backArm[1]) / 2]} size={[xo * 2, backArm[1] - backArm[0]]} />
      {[-1.4, -0.65, 0.1, 0.85].map((z, i) => [-1, 1].map((sd) => <Cushion key={`${i}${sd}`} pos={[sd * (xi + 0.2), 0.02, z]} rotY={sd * 0.2} color={(i + (sd > 0 ? 1 : 0)) % 2 ? '#8A4A3A' : '#5A6A8A'} />))}
      {[-1.5, -0.75, 0, 0.75, 1.5].map((cx, i) => <Cushion key={i} pos={[cx, 0.02, backArm[1] - 0.2]} rotY={Math.PI / 2} color={i % 2 ? '#5A6A8A' : '#8A4A3A'} />)}
      <Tables />
      {/* light: lamps in wall niches and one tall lampstand in the back corner (behind everyone) */}
      <LampNiche pos={[-1.2, 1.5, z0 + 0.005]} t={t} lit={lit} seed={2} wall={WALL} pool={1.5} />
      <LampNiche pos={[-x + 0.005, 1.5, 0.3]} rotY={Math.PI / 2} t={t} lit={lit} seed={4} wall={WALL} pool={1.5} />
      <LampNiche pos={[x - 0.005, 1.5, -1.9]} rotY={-Math.PI / 2} t={t} lit={lit} seed={6} wall={WALL} pool={1.5} />
      <LampNiche pos={[x - 0.005, 1.5, 0.6]} rotY={-Math.PI / 2} t={t} lit={lit} seed={8} wall={WALL} pool={1.5} />
      <LampStand pos={[-2.6, 0, -3.5]} h={1.25} t={t} lit={lit} seed={5} />
      <LampStand pos={[2.6, 0, -3.5]} h={1.25} t={t} lit={lit} seed={9} />
      {lit && <LightPool pos={[0, 0.03, -0.6]} r={3.4} amt={0.36} />}
      {lit && <LightPool pos={[0, 1.6, z0 + 0.03]} rot={[0, 0, 0]} r={3.2} amt={0.22} />}
      {/* by the door: the big stone water jar, the basin, the jug and the towel (John 13:4-5) */}
      <Vessel kind="stoneJar" pos={[2.55, 0, 3.3]} />
      <Vessel kind="basin" pos={[2.45, 0, 1.0]} />
      <Vessel kind="juglet" pos={[2.8, 0, 1.25]} s={2.2} />
      <Stool pos={[2.72, 0, -0.6]} h={0.34} />
      <InkBox pos={[2.72, 0.38, -0.6]} size={[0.3, 0.07, 0.46]} rot={[0, 0.2, 0]} color={K.linen} kind="painted" tex="plaster" edge={2} />
      <Vessel kind="amphora" pos={[-2.72, 0, 3.3]} tilt={-0.16} />
      <Vessel kind="storage" pos={[-2.5, 0, 2.7]} />
    </group>
  );
};
const Front: React.FC<SetProps> = ({angle}) => (angle === 'along' || angle === 'shoulder' ? <Tables /> : null);

const NIGHT_ROOM = {...PAINTED_PRESETS.lamp, keyDir: [0.2, 0.75, 0.5] as [number, number, number], keyI: 2.1, shadowVal: 0.56, shadowTint: [0.95, 0.74, 0.62] as [number, number, number], termAmt: 0.25, sky: 'night' as const, bg: PAINTED_PRESETS.night.bg, fogNear: 8, fogFar: 30};
const DAY_ROOM = {...PAINTED_PRESETS.temple, keyDir: [-0.7, 0.55, -0.2] as [number, number, number], keyI: 2.3, sky: 'day' as const, bg: PAINTED_PRESETS.noon.bg, fogNear: 10, fogFar: 40, fogAmt: 0.4};
export const UPPER_ROOM: HeroSetDef = {
  id: 'upperRoom', name: 'The upper room, Jerusalem', interior: true,
  scenes: ['The Last Supper (Mark 14:12-26; Luke 22:7-23)', 'The washing of the feet (John 13:1-17)', 'Judas goes out: "and it was night" (John 13:30)', 'The risen Lord stands among them; Thomas (John 20:19-29)', 'Waiting and prayer; Pentecost (Acts 1:13-14; 2:1-4) - by day'],
  hours: ['lamp', 'noon'], hour: 'lamp',
  over: {lamp: NIGHT_ROOM, noon: DAY_ROOM},
  Set: Room, Front,
  // the six flames that burn at night (four wall niches, two stands) and the inside of the room: the people's light plans and the room shade read these
  lamps: (hour) => (hour === 'noon' ? [] : ([[-1.13, 1.55, UPPER.z0 + 0.12], [-UPPER.x + 0.12, 1.55, 0.3], [UPPER.x - 0.12, 1.55, -1.9], [UPPER.x - 0.12, 1.55, 0.6], [-2.54, 1.28, -3.54], [2.66, 1.28, -3.54]] as [number, number, number][]).map((at) => ({at}))),
  room: {box: {min: [-UPPER.x, 0, UPPER.z0], max: [UPPER.x, UPPER.h, UPPER.z1]},
    // the door on the night, in the right wall: the hole itself, as deep as the wall is thick (0.5 m), so that its sides and threshold go dark with the room
    open: [{min: [UPPER.x, 0, UPPER.door - 0.475], max: [UPPER.x + 0.5, 1.95, UPPER.door + 0.475], soft: 0.05}]},
  place: 'houseInterior', palette: 'candlelitUpperRoom',
  bounds: {x: [-2.85, 2.85], z: [-3.75, 3.55]},
  spots: {centre: [0, 0, -2.35], host: [-1.6, 0, -1.4], beloved: [-1.6, 0, -0.65], peter: [1.6, 0, -1.4], judas: [-1.6, 0, 0.1], door: [2.4, 0, 2.45], server: [0, 0, 2.3], washer: [2.45, 0, -0.5], feet: [1.9, 0, -0.5], thomas: [0.8, 0, 1.9]},
  angles: [
    {id: 'along', name: 'Floor level, along the U', size: 'WS', angle: 'low', fg: true,
      why: 'From the open end, at the height of someone reclining: the low tables run up the frame, the two arms of the U run away on each side, the back arm and the lamps close the top. The tall frame shows the whole meal at once.',
      cam: {pos: [0, 0.62, 3.45], target: [0, 0.8, -2.6], fov: 50}, to: {pos: [0, 0.62, 3.0], target: [0, 0.8, -2.6], fov: 50}, subject: [0, 0, -2.35], second: [-1.6, 0, -0.65]},
    {id: 'shoulder', name: 'Over a reclining shoulder', size: 'MWS', angle: 'ots', fg: true,
      why: 'From behind someone on the right arm, looking across the tables to the people on the left arm: a face answering a question ("Lord, is it I?"). A dark shoulder at the edge of the frame puts the viewer at the meal.',
      cam: {pos: [2.2, 0.95, 1.2], target: [-1.5, 0.85, -1.3], fov: 40}, subject: [-1.6, 0, -1.4], second: [-1.6, 0, -0.2]},
    {id: 'high', name: 'From above, the whole U', size: 'EWS', angle: 'high',
      why: 'High over the open end with the ceiling taken away: the U, the tables and every place can be counted. Use it for "one of you" and for who is next to whom. People should be drawn reclining, not standing.',
      cam: {pos: [0, 6.0, 3.9], target: [0, 0.1, -0.9], fov: 48}, subject: [0, 0, -2.35], second: [1.6, 0, -0.65]},
    {id: 'door', name: 'The door opening on the night', size: 'MWS', angle: 'eye',
      why: 'From inside, across the room to the door: warm lamp light this side, cold blue night outside. Someone standing in the doorway is half in each. This is the picture of "and it was night" (John 13:30).',
      cam: {pos: [-2.3, 1.35, 0.1], target: [3.2, 1.1, 2.55], fov: 40}, to: {pos: [-1.9, 1.35, 0.3], target: [3.2, 1.1, 2.55], fov: 40}, subject: [2.4, 0, 2.45]},
    {id: 'feet', name: 'The washing of the feet, low', size: 'MS', angle: 'low',
      why: 'Low in the corner by the door, looking across the right arm of the U: the one who serves kneels in the aisle at the feet of those who recline, the basin beside him. The low camera makes the kneeling figure the centre.',
      cam: {pos: [2.78, 0.85, 2.9], target: [1.7, 0.8, -1.6], fov: 50}, subject: [2.45, 0, -0.5], second: [1.05, 0, -0.9]},
  ],
  facts: [
    {what: 'The meal was in "a large upper room, furnished and ready" (Mark 14:15; Luke 22:12).', conf: 'A', src: 'Mark 14:15; Luke 22:12'},
    {what: 'They reclined to eat; one disciple leaned back against Jesus (Matthew 26:20; John 13:23-25). No chairs and no high table.', conf: 'A', src: 'Matthew 26:20; John 13:23-25'},
    {what: 'It was night, so the room is lit by clay oil lamps (John 13:30). Candles were not used in Judea at this time.', conf: 'A', src: 'John 13:30'},
    {what: 'A basin, water and a towel were at hand for washing feet (John 13:4-5).', conf: 'A', src: 'John 13:4-5'},
    {what: 'Large stone water jars stood in Jewish houses for the washing rites (John 2:6); many have been found in first-century Jerusalem houses.', conf: 'A', src: 'John 2:6; Jewish Quarter excavations'},
    {what: 'Well-off houses in first-century Jerusalem had plastered rooms, some with coloured wall panels, and low stone or wooden tables.', conf: 'B', src: 'Herodian Quarter houses, Jerusalem (research file 18, card 3)'},
    {what: 'The room is 6 m by 7.6 m with a 3.2 m ceiling. No one knows the real size; this holds thirteen people reclining.', conf: 'C', src: 'our estimate'},
    {what: 'After the Ascension the disciples stayed in "the upper room" in Jerusalem (Acts 1:13). That it was the same room as the Supper, and the place of Pentecost, is an old tradition, not stated in the text.', conf: 'B', src: 'Acts 1:13; 2:1-2'},
  ],
  traps: [
    'One long high table with everyone sitting on one side on chairs (that is a painting from the 1490s; they reclined round low tables).',
    'Candles and candlesticks (small clay oil lamps: on a stand or in a wall niche).',
    'A Gothic hall with pointed arches (the room shown to visitors today was built in the Middle Ages).',
    'Daylight at the Supper (it was night; Pentecost is the daytime scene).',
    'A jewelled golden chalice (a plain cup).',
    'A fluffy risen loaf sliced with a knife (flat round bread, torn by hand).',
    'Glass in the windows (a wooden lattice or a shutter).',
  ],
  choices: [
    'MATS OR COUCHES? The Gospels say only that they reclined. Our research recommends mats and cushions on the floor in a U; our older notes say Roman dining couches. This set draws mats and cushions. Raised couches can be added if the owner prefers them.',
    'WHERE DID JESUS RECLINE? Art puts Him in the middle of the back. At a real meal the host lay near one end of the left arm, with the honoured guest in front of him (that fits John 13:23-26). Both floor spots are saved ("centre" and "host"); the video chooses.',
    'The size of the room and the coloured band on the walls are our choices.',
  ],
};
