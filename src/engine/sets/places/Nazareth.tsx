/* HERO SET: a Nazareth village house, first century (Ultra T18). The place itself is the courtyard house and the one-room
   interior already built for the Joseph video (src/joseph/JosephSets.tsx), unchanged; this file adds the five saved angles,
   the floor spots and the accuracy card. */
import React from 'react';
import {HouseRoom, NazarethYard, ROOM, RoomFront, Workbench, YARD, YardFront} from '../../../joseph/JosephSets';
import {LightPool, OilLamp} from '../Kit';
import type {HeroSetDef, SetProps} from '../HeroSet';

const isDay = (h: string) => h === 'dawn' || h === 'noon' || h === 'golden' || h === 'grove';
const N = ROOM.niche;
const Set: React.FC<SetProps> = ({t, hour, angle}) => angle === 'room'
  ? <group>
      <HouseRoom t={t} dawn={isDay(hour) ? 1 : 0} />
      {/* the lamp in its wall niche is the room's own light: a small flame at the nozzle, a warm pool on the wall and the floor */}
      <OilLamp pos={[N[0], N[1] + 0.005, N[2] - 0.12]} rotY={-0.5} t={t} lit={!isDay(hour)} seed={5} s={1.5} />
      {!isDay(hour) && <LightPool pos={[N[0], N[1] + 0.25, N[2] + 0.02]} rot={[0, 0, 0]} r={1.7} amt={0.42} />}
      {!isDay(hour) && <LightPool pos={[N[0], 0.02, N[2] + 1.1]} r={1.9} amt={0.3} />}
    </group>
  : <NazarethYard t={t} gate={0.25} doorOpen={1} lit={isDay(hour) ? 0 : 1} bench={false} post={false} />;
/* the workbench is drawn in FRONT of the people, so that someone working at it stands behind it (2D people are always
   drawn over the 3D set; anything a person stands behind must be in the front layer) */
const Front: React.FC<SetProps> = ({angle}) => angle === 'room' ? <RoomFront /> : (
  <group>
    <Workbench pos={YARD.bench} />
    {angle === 'yard' && <YardFront pos={[-1.6, 0, 3.4]} />}
  </group>
);

export const NAZARETH_HOUSE: HeroSetDef = {
  id: 'nazarethHouse', name: 'A Nazareth village house', interior: false,
  scenes: ['The Annunciation (Luke 1:26-38)', 'Joseph\'s dream (Matthew 1:20)', 'The hidden years (Luke 2:39-40, 51-52)', 'Joseph the builder at work (Matthew 13:55)', 'Any Galilean village home: the paralytic\'s friends, the lost coin, the friend at midnight'],
  hours: ['dawn', 'noon', 'golden', 'night', 'lamp'], hour: 'golden',
  over: {lamp: {fogNear: 6, fogFar: 22}},
  Set, Front,
  // the one lamp in its wall niche burns after dark, in the view from inside the room; the room is open toward the camera
  lamps: (hour, angle) => (angle === 'room' && !isDay(hour) ? [{at: [N[0] + 0.09, N[1] + 0.05, N[2] - 0.07]}] : []),
  // one lamp, and this room is already painted dark at night: 60 % of the fall is enough (seen on a still)
  room: {box: {min: [-ROOM.halfW, 0, ROOM.backZ], max: [ROOM.halfW, ROOM.h, 4.6]}, amount: 0.6},
  place: 'courtyard', palette: 'judeanLimestone',
  bounds: {x: [YARD.sideL + 0.4, YARD.sideR - 0.4], z: [YARD.backZ + 0.3, 4.5]},
  spots: {door: [YARD.doorX, 0, YARD.backZ + 0.9], bench: [YARD.bench[0], 0, YARD.bench[2] - 0.75], oven: [YARD.oven[0] + 0.9, 0, YARD.oven[2]], yard: [-0.4, 0, -0.6], mat: [-0.6, 0, ROOM.backZ + 1.3], gate: [2.6, 0, 0.2]},
  angles: [
    {id: 'yard', name: 'The courtyard, wide', size: 'WS', angle: 'eye', fg: true,
      why: 'The whole home in one picture: the low doorway, the flat roof with its stair, the oven, the workbench. Daily life happened in the court, not indoors.',
      cam: {pos: [0.9, 1.5, 6.6], target: [-0.4, 1.25, -3], fov: 40}, to: {pos: [0.3, 1.5, 6.0], target: [-0.5, 1.25, -3], fov: 40},
      subject: [-0.4, 0, -0.6], second: [1.0, 0, -2.35]},
    {id: 'doorway', name: 'At the low doorway', size: 'MWS', angle: 'eye', fg: true,
      why: 'The door is only about 1.6 m high, so a grown man stoops to go in. Someone arriving or leaving is framed by the dark opening.',
      cam: {pos: [0.9, 1.4, 3.6], target: [-0.75, 1.1, -3.4], fov: 32}, subject: [-0.9, 0, -3.1]},
    {id: 'bench', name: 'The workbench, from low down', size: 'MS', angle: 'low', fg: true,
      why: 'A low camera beside the bench makes the worker and his tools large against the wall: the angle for honest work.',
      cam: {pos: [3.4, 1.0, 2.3], target: [0.9, 1.05, -2.2], fov: 34}, subject: [1.0, 0, -2.35]},
    {id: 'roof', name: 'Down from the roof', size: 'EWS', angle: 'high', fg: true,
      why: 'The flat roof was used for drying, sleeping and praying. From up there the court is small and the hills of Galilee show behind.',
      cam: {pos: [5.6, 5.4, 6.4], target: [-0.6, 0.6, -1.8], fov: 44}, to: {pos: [5.0, 5.0, 5.6], target: [-0.6, 0.6, -1.8], fov: 44}, subject: [-0.4, 0, -0.6]},
    {id: 'room', name: 'Inside the one room', size: 'MWS', angle: 'eye', fg: true, hours: ['lamp', 'night', 'dawn'], elsewhere: true,
      why: 'One room for everything: the lamp in its wall niche, the sleeping mat along the wall, the store jars. The only light is the lamp, the door and one small high window.',
      cam: {pos: [0.5, 1.3, 4.3], target: [-0.3, 0.95, -1.6], fov: 40}, subject: [-0.5, 0, -0.6]},
  ],
  facts: [
    {what: 'A first-century house was dug up in Nazareth in 2009: two rooms and a courtyard with a rock-cut cistern.', conf: 'A', src: 'Israel Antiquities Authority, 2009 excavation'},
    {what: 'A second house (under the Sisters of Nazareth convent) has walls partly cut from the rock, a rock-cut doorway and a floor of crushed white limestone.', conf: 'A', src: 'K. Dark, Sisters of Nazareth site'},
    {what: 'The village was small: about 50 houses on about 1.6 hectares.', conf: 'B', src: 'excavator\'s estimate, 2009'},
    {what: 'Walls are rough pale fieldstone in mud, about 0.6 m thick, mud-plastered. Nazareth stone is pale (never the black stone of Capernaum).', conf: 'B', src: 'by comparison with Capernaum, where 0.6 m walls are measured'},
    {what: 'The roof is flat: beams, then branches and reeds, then packed mud, with a low wall round the edge and a stair or ladder up.', conf: 'B', src: 'standard reconstruction; the same build is attested at Capernaum (Mark 2:4)'},
    {what: 'The doorway is low (about 1.6 m) and narrow; there are no windows at eye level, only one or two small high slots.', conf: 'C', src: 'our estimate; no measured Nazareth doorway is published'},
    {what: 'Inside is one room: lamp in a wall niche, sleeping mats along the wall, store jars. Meals are eaten on mats, not at a table.', conf: 'B', src: 'src/lore/02, src/lore/06'},
    {what: 'The bread oven and the workbench are in the courtyard. The bench is low: men worked sitting or kneeling.', conf: 'C', src: 'our reconstruction'},
  ],
  traps: [
    'A neat cut-stone cottage with a pitched, tiled roof (draw rough fieldstone and a flat mud roof).',
    'Glass windows, hinged shutters, a chimney (smoke leaves by the door; the oven is outside).',
    'A tall European carpenter\'s bench with a vice (a low bench in the yard).',
    'A table and chairs for meals (mats on the floor, a shared dish).',
    'Candles (clay oil lamps).',
    'A town with paved streets (a few dozen houses, earth lanes).',
    'The hiding pit found under the 2009 house: it belongs to the war of AD 67, never to Jesus\' childhood.',
  ],
  choices: [
    'How big Nazareth was is argued; we draw a small village (the two excavated houses settle that people lived there).',
    'The Sisters of Nazareth house is a real first-century house; that it was the Holy Family\'s home is a much later tradition. Never narrate it as fact.',
    'Room sizes, door height and window size are our estimates from other Galilee villages: rooms under 4 m wide, a door a tall man ducks through.',
  ],
};
