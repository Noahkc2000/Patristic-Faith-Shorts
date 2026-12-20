/* HERO SETS: Golgotha, and the garden with the new tomb beside it (Ultra T18). John 19:41 puts the two in one place: "in
   the place where he was crucified there was a garden, and in the garden a new tomb". So they are ONE piece of ground, the
   set built for the Moment video (src/moment/MomentSets.tsx), unchanged; this file adds the saved angles, the floor spots
   and the accuracy cards. The ground is not flat: use `golgothaH(x, z)` for the height under anyone's feet. */
import React from 'react';
import {CROSS, GolgothaSet, TOMBS, TOMB_Z, golgothaH} from '../../../moment/MomentSets';
import type {V3} from '../../Stylized3DEnvironment';
import {Line} from '@react-three/drei';
import {InkBox, InkCylinder} from '../../Stylized3DEnvironment';
import {PAINTED_PRESETS} from '../../PaintedLight';
import {Card, Ground, LightPool, OilLamp, Vessel, Wall} from '../Kit';
import type {HeroSetDef, SetProps} from '../HeroSet';

const at = (x: number, z: number): V3 => [x, golgothaH(x, z), z];
const T0 = TOMBS[0];

const Hill: React.FC<SetProps> = ({t}) => <GolgothaSet t={t} v2 roll={[0, 0, 0, 0, 0]} />;
export const GOLGOTHA: HeroSetDef = {
  id: 'golgotha', name: 'Golgotha, outside the wall', interior: false,
  scenes: ['The crucifixion (Matthew 27, Mark 15, Luke 23, John 19)', 'The two thieves (Luke 23:39-43)', 'The women and John at the cross (John 19:25-27)', 'The centurion (Mark 15:39)', 'The taking down from the cross (John 19:38)'],
  hours: ['noon', 'storm', 'golden', 'dawn'], hour: 'noon',
  Set: Hill,
  place: 'golgotha', palette: 'judeanLimestone',
  bounds: {x: [-12, 6], z: [-4, 7]},
  spots: {foot: at(-0.9, 0.9), mary: at(-1.2, 0.75), john: at(1.2, 0.8), soldier: at(3.9, 1.7), road: at(-2, 4.6), far: at(-6, 3.2)},
  angles: [
    {id: 'road', name: 'From the road', size: 'WS', angle: 'eye',
      why: 'The place was beside a road near the city gate, so passers-by saw and spoke (Mark 15:29). This is their view: three crosses on the rock, the city wall behind.',
      cam: {pos: [1.4, 1.5, 14.5], target: [-0.3, 2.3, 0], fov: 40}, to: {pos: [1.1, 1.5, 13.2], target: [-0.3, 2.35, 0], fov: 40}, subject: at(-1.2, 0.75), second: at(1.2, 0.8)},
    {id: 'foot', name: 'At the foot of the cross', size: 'MWS', angle: 'low',
      why: 'A low camera among those who stood near. The cross rises above the lens; this is where his mother and John stood (John 19:25-26).',
      cam: {pos: [-3.4, 0.9, 4.2], target: [-0.3, 2.3, 0], fov: 38}, subject: at(-1.2, 0.75)},
    {id: 'beam', name: 'Level with the beam', size: 'MS', angle: 'eye',
      why: 'Eye to eye with the men on the crosses, for the words spoken between them (Luke 23:39-43). The camera is raised to their height, as a low rock would raise a watcher.',
      cam: {pos: [-0.4, 3.0, 5.2], target: [-1.2, 3.1, 0], fov: 34}, subject: at(-1.2, 0.75)},
    {id: 'city', name: 'The city behind, from high up', size: 'EWS', angle: 'high',
      why: 'From above and behind the watchers: the knoll is small, the wall and Herod\'s towers are close. It was just outside the gate (Hebrews 13:12).',
      cam: {pos: [5.5, 6.4, 13.5], target: [-0.8, 1.6, -3], fov: 44}, to: {pos: [4.8, 6.0, 12.4], target: [-0.8, 1.6, -3], fov: 44}, subject: at(1.6, 4.6), second: at(0.4, 5.3)},
    {id: 'far', name: 'The women at a distance', size: 'MS', angle: 'ots',
      why: 'The women who had followed from Galilee "stood at a distance, watching" (Luke 23:49). Over their shoulders, the crosses are small against the sky.',
      cam: {pos: [-8.6, 1.9, 6.2], target: [-0.4, 2.4, 0], fov: 32}, subject: at(-6.4, 4.4), second: at(-7.2, 3.6)},
  ],
  facts: [
    {what: 'The traditional site was an old stone quarry with rock faces, ledges and tombs, outside the city wall in AD 30.', conf: 'A', src: 'excavations under the Church of the Holy Sepulchre (Corbo; Gibson and Taylor)'},
    {what: 'It was near the city and beside a road: passers-by read the notice and spoke (John 19:20; Mark 15:29).', conf: 'A', src: 'the Gospels'},
    {what: 'There was a garden in the place, and in it a new tomb (John 19:41). The tomb is less than 45 m from the rock.', conf: 'A', src: 'John 19:41; the site as it stands'},
    {what: 'The notice was in three scripts: Hebrew (or Aramaic), Latin and Greek (John 19:20).', conf: 'A', src: 'John 19:20'},
    {what: 'The crosses are low: the feet 0.3 to 1 m above the ground, so the faces are just above those standing. A sponge on a short stalk reached the mouth (John 19:29).', conf: 'C', src: 'our estimate from the text'},
    {what: 'The city wall with its towers stands close behind, and the three great towers of Herod\'s palace are the biggest thing on the skyline.', conf: 'B', src: 'Josephus, War 5.4; the wall\'s exact line here is not preserved'},
    {what: 'Each wrist is lashed with one rope on all three crosses (the channel\'s stand-in for the nails; ropes are attested for Roman crucifixion).', conf: 'B', src: 'owner rule 2026-12-10; Pliny, Natural History 28.46'},
    {what: 'From the sixth to the ninth hour there was darkness (Luke 23:44): a midday sky gone dark, not night.', conf: 'A', src: 'Luke 23:44-45'},
  ],
  traps: [
    'A green hill far away, alone on the horizon (a low rocky place right beside the wall and the road).',
    'A skull-shaped cliff (that idea is from the 1800s).',
    'Three crosses towering five metres up (low crosses).',
    'Night sky, moon and stars for the darkness (a midday sky gone dark; use the storm hour and the dark-noon light).',
    'A notice reading only INRI (three scripts).',
    'An empty wilderness (a road, a gate, gardens, people).',
    'A disc or ring of light behind any head.',
  ],
  choices: [
    'Is the traditional site right? Most archaeologists say it is the best candidate (outside the wall in AD 30, a quarry with tombs). We draw it.',
    'Where exactly the crosses stood is argued: on the rock knob, or about 200 m south by the gate, because three crosses hardly fit on the knob. We draw a low rocky rise wide enough for three, near the road, with the wall behind. That fits both views.',
    'Whether the quarry had soil for a garden was doubted; recent digging found olive and grape remains. We draw a modest working garden, not a park.',
  ],
};

/** which closing stone the tomb has: the rolling disc (the look the owner approved on 2026-12-10) or the squared plug stone
    (what over 98 % of the tombs of the period had). Set GARDEN_TOMB.options.stone = 'plug' to use the second. */
const Garden: React.FC<SetProps> = ({t, hour, angle, opts}) => {
  // the evening of the burial and the night: shut. Ultra T26 (opt-in): opts.stone 'open' | 'shut' says it for one shot (John 20:1: still dark, the stone already taken away)
  const sealed = opts?.stone === 'open' ? false : opts?.stone === 'shut' ? true : hour === 'golden' || hour === 'night';
  if (angle === 'inside') return <TombChamber t={t} />;
  return <GolgothaSet t={t} v2 crosses={false} stone={GARDEN_TOMB.options?.stone === 'plug' ? 'plug' : 'disc'} roll={[sealed ? 0 : 1, 0, 0, 0, 0]} glow={[typeof opts?.glow === 'number' ? opts.glow : hour === 'dawn' ? 0.5 : 0, 0, 0, 0, 0]} />;
};
const fy = golgothaH(T0.x, TOMB_Z + 0.6);

/* INSIDE THE TOMB (new build). A room cut with chisels, about 3 m square: a standing pit in the middle of the floor so
   that people can stand upright, a rock bench on three sides, a low door (you stoop: John 20:5) with two steps down. The
   body lay on the bench on the RIGHT as you come in (Mark 16:5), which is the LEFT of this view. The only light is the door.
   The chamber is built far from the hill (x = 100), with the floor of the pit at y = 0. */
const CH = {x: 100, half: 1.55, back: 1.6, door: -1.6, h: 2.0, bench: 0.72, pit: [0.95, 1.05] as [number, number]};
const ROCK = '#8E826A', ROCK_D = '#6E6452';
const chisel = (x0: number, x1: number, y0: number, y1: number, z: number, seed: number, axis: 'x' | 'z' = 'x'): [number, number, number][] => {
  const p: [number, number, number][] = [];
  for (let i = 0; i < 46; i++) {
    const r = (k: number) => { const s = Math.sin(seed * 91.7 + i * 37.3 + k * 11.1) * 43758.5; return s - Math.floor(s); };
    const u = x0 + r(1) * (x1 - x0), v = y0 + r(2) * (y1 - y0), l = 0.04 + r(3) * 0.05;
    if (axis === 'x') p.push([u, v, z], [u + l * 0.6, v - l, z]); else p.push([z, v, u], [z, v - l, u + l * 0.6]);
  }
  return p;
};
const TombChamber: React.FC<{t: number}> = () => {
  const {x, half, back, door, h, bench, pit} = CH;
  return (
    <group position={[x, 0, 0]}>
      {/* the standing pit and the benches on three sides */}
      <Ground x0={-half - 0.4} x1={half + 0.4} z0={door - 0.9} z1={back + 0.4} color={ROCK_D} tex="rock" noClouds />
      <InkBox pos={[-(half + pit[0]) / 2, bench / 2, (back + door) / 2 + 0.25]} size={[half - pit[0], bench, back - door - 0.5]} color={ROCK} kind="painted" tex="rock" edge={3} />
      <InkBox pos={[(half + pit[0]) / 2, bench / 2, (back + door) / 2 + 0.25]} size={[half - pit[0], bench, back - door - 0.5]} color={ROCK} kind="painted" tex="rock" edge={3} />
      {/* the two steps down from the door */}
      <InkBox pos={[0, 0.125, door + 0.62]} size={[0.8, 0.25, 0.34]} color={ROCK} kind="painted" tex="rock" edge={3} />
      <InkBox pos={[0, 0.25, door + 0.3]} size={[0.8, 0.5, 0.34]} color={ROCK} kind="painted" tex="rock" edge={3} />
      {/* the rock walls: the door wall is thick (a short passage), with the low opening and the bright morning beyond */}
      <Wall a={[-half - 0.3, door]} b={[half + 0.3, door]} h={h + 0.3} t={0.7} color={ROCK} tex="rock" openings={[{at: half + 0.3, w: 0.72, h: 0.88, y: 0.5}]} noClouds />
      <Wall a={[-half, door]} b={[-half, back + 0.3]} h={h + 0.3} t={0.3} color={ROCK_D} tex="rock" noClouds shadow={false} />
      <Wall a={[half, door]} b={[half, back + 0.3]} h={h + 0.3} t={0.3} color={ROCK_D} tex="rock" noClouds shadow={false} />
      <InkBox pos={[0, h + 0.2, 0]} size={[half * 2 + 0.6, 0.4, back - door + 0.8]} color={ROCK_D} kind="painted" tex="rock" edge={2} shadow={false} />
      <Line points={[...chisel(-half + 0.2, half - 0.2, 0.9, h - 0.1, door + 0.37, 3), ...chisel(door + 0.5, back, 0.85, h - 0.1, -half + 0.165, 5, 'z'), ...chisel(door + 0.5, back, 0.85, h - 0.1, half - 0.165, 8, 'z')]} segments worldUnits lineWidth={0.012} color="#6E6450" transparent opacity={0.5} />
      {/* outside the door: morning light, the forecourt, a little green */}
      <Card pos={[0, 1.2, door - 2.6]} size={[5, 3.4]} color="#F6E7C4" />
      <InkBox pos={[0, 0.45, door - 1.5]} size={[4, 0.1, 2.4]} color="#D9C79A" kind="matte" edge={0} shadow={false} />
      <InkBox pos={[0.9, 0.75, door - 2.0]} size={[0.5, 0.5, 0.4]} color="#9AA468" kind="matte" edge={0} shadow={false} />
      {/* the light that falls in through the door: a pale patch down the steps and across the pit */}
      <LightPool pos={[0, 0.02, door + 1.5]} r={1.25} color="#FFF0CC" amt={0.42} />
      <LightPool pos={[0, 0.52, door + 0.36]} r={0.6} color="#FFF4D8" amt={0.5} />
      {/* the grave cloths lying on the bench where the body was, and the face cloth rolled up by itself (John 20:6-7) */}
      <InkBox pos={[-(half + pit[0]) / 2, bench + 0.03, 0.25]} size={[0.42, 0.05, 1.15]} color="#E9E2D0" kind="painted" tex="plaster" edge={2} />
      <InkBox pos={[-(half + pit[0]) / 2 + 0.05, bench + 0.065, 0.55]} size={[0.36, 0.03, 0.4]} rot={[0, 0.2, 0]} color="#DDD4BE" kind="painted" tex="plaster" edge={2} />
      <InkCylinder pos={[-(half + pit[0]) / 2, bench + 0.06, -0.72]} rot={[Math.PI / 2, 0, 0.4]} r={0.06} h={0.24} seg={10} color="#EFE8D8" kind="painted" tex="plaster" edge={2} />
      {/* an unlit lamp in a small niche, and a jar of spices left on the far bench */}
      <InkBox pos={[half - 0.14, 1.32, 0.3]} size={[0.04, 0.22, 0.22]} color="#3A3024" kind="matte" edge={2} shadow={false} />
      <OilLamp pos={[half - 0.22, 1.215, 0.3]} rotY={Math.PI} t={0} lit={false} s={1.4} />
      <Vessel kind="juglet" pos={[(half + pit[0]) / 2, bench, -0.5]} s={1.3} />
    </group>
  );
};
export const GARDEN_TOMB: HeroSetDef = {
  id: 'gardenTomb', name: 'The garden and the new tomb', interior: false,
  scenes: ['The burial (John 19:38-42)', 'The women at dawn (Mark 16:1-8)', 'Peter and John run to the tomb (John 20:3-10)', 'Mary Magdalene and the gardener (John 20:11-18)', 'Lazarus\' tomb, with a different stone (John 11:38-44)'],
  hours: ['dawn', 'golden', 'night', 'grove'], hour: 'dawn',
  options: {stone: 'disc'},
  Set: Garden,
  place: 'tombGarden', palette: 'judeanLimestone',
  bounds: {x: [5.5, 22], z: [-3, 6.5]},
  spots: {door: at(T0.x - 0.1, TOMB_Z + 1.3), path: at(T0.x + 1.2, 1.2), olive: at(7.6, 2.2), garden: at(12.5, 1.5), far: at(15, 3.5)},
  angles: [
    {id: 'garden', name: 'The garden, wide', size: 'WS', angle: 'eye',
      why: 'The tomb was in a garden (John 19:41): olives, spring flowers, a rock face with tomb doors cut in it. This is the first sight of the open door at dawn.',
      cam: {pos: [T0.x + 2.6, fy + 1.5, 7.4], target: [T0.x - 0.2, fy + 0.9, TOMB_Z], fov: 42}, to: {pos: [T0.x + 2.0, fy + 1.45, 6.4], target: [T0.x - 0.2, fy + 0.9, TOMB_Z], fov: 42}, subject: at(T0.x + 1.2, 1.2)},
    {id: 'door', name: 'At the low door', size: 'MWS', angle: 'eye',
      why: 'The doorway is under a metre high: you must stoop to look in (John 20:5, 11). The stone stands rolled back in its cut track beside it.',
      cam: {pos: [T0.x + 1.6, fy + 1.15, 4.6], target: [T0.x - 0.05, fy + 0.85, TOMB_Z], fov: 38}, subject: at(T0.x + 1.15, TOMB_Z + 1.5)},
    {id: 'stone', name: 'The stone, from the ground', size: 'MWS', angle: 'low',
      why: 'From the ground the stone is big and heavy: "Who will roll away the stone for us?" (Mark 16:3). A person beside it gives its size.',
      cam: {pos: [T0.x + 3.0, fy + 0.4, 4.2], target: [T0.x - 0.3, fy + 0.95, TOMB_Z], fov: 34}, subject: at(T0.x + 1.0, TOMB_Z + 1.3)},
    {id: 'rockface', name: 'The rock face, from above', size: 'WS', angle: 'high',
      why: 'A quarry wall with several tombs, as at the real site. From above the path, the garden and the row of doors read at once, with the city wall near.',
      cam: {pos: [10.4, 3.4, 8.2], target: [14.4, 0.75, TOMB_Z], fov: 46}, to: {pos: [11.2, 3.1, 7.2], target: [14.8, 0.8, TOMB_Z], fov: 45}, subject: at(12.5, 1.5)},
    {id: 'inside', name: 'From inside, looking out', size: 'MS', angle: 'pov', hours: ['dawn'], elsewhere: true,
      why: 'The signature view: black rock all round and one low bright door. Whoever comes must stoop into it (John 20:5). The cloths lie on the bench where the body was.',
      over: {...PAINTED_PRESETS.night, keyDir: [0.05, 0.32, -1], keyColor: '#FFE9C0', keyI: 2.4, litTint: [1.0, 0.92, 0.74], shadowTint: [0.5, 0.52, 0.66], shadowVal: 0.3,
        fog: ['#1A1612', '#14110E', '#0E0C0A'], fogNear: 4, fogFar: 16, sky: null, bg: '#0E0C0A', rim: 0.5},
      cam: {pos: [CH.x - 0.55, 1.12, CH.back - 0.15], target: [CH.x + 0.15, 0.95, CH.door], fov: 56}, to: {pos: [CH.x - 0.47, 1.1, CH.back - 0.4], target: [CH.x + 0.15, 0.95, CH.door], fov: 56},
      subject: [CH.x + 0.38, 0, -0.8]},
  ],
  facts: [
    {what: 'Rock-cut tombs of this period round Jerusalem have a low doorway (about 0.75 to 0.9 m high) in a smoothed rock face: everyone stoops.', conf: 'B', src: 'Kloner and Zissu, The Necropolis of Jerusalem; John 20:5'},
    {what: 'The chamber is a single room about 3 m square, cut with chisels, with a pit in the middle of the floor to stand in and rock benches on three sides.', conf: 'B', src: 'the standard form of the period; a bench (not a slot) fits John 20:12'},
    {what: 'Of more than 900 tombs of the period, only four had a round rolling stone, all royal or very rich; the rest had a squared plug stone.', conf: 'A', src: 'A. Kloner, Biblical Archaeology Review 1999'},
    {what: 'A burial shelf cut from the cave wall survives inside the shrine in the Church of the Holy Sepulchre (uncovered in 2016).', conf: 'A', src: 'National Technical University of Athens restoration, 2016'},
    {what: 'The tomb was in a garden, close to the place of the crucifixion, and it was new (John 19:41).', conf: 'A', src: 'John 19:41'},
    {what: 'The grave cloths lay there, and the face cloth was rolled up in a place by itself (John 20:6-7).', conf: 'A', src: 'John 20:6-7'},
    {what: 'The young man sat on the right side as the women came in (Mark 16:5), so the place of the body is the right-hand bench.', conf: 'B', src: 'Mark 16:5'},
    {what: 'Spring flowers, olives and bare limestone: Passover falls in March or April, just after the rains.', conf: 'B', src: 'src/lore/03'},
  ],
  traps: [
    'A tall doorway one can walk through upright (under a metre: everyone stoops).',
    'A natural cave with stalactites (a room cut with chisels: flat faces, straight edges).',
    'A built stone hut or a brick arch in front (rock only).',
    'A coffin or a raised stone box (a flat rock bench along the wall).',
    'The look of the "Garden Tomb" shown to visitors (that tomb is from the 8th-7th century BC, not a new tomb).',
    'A cemetery with headstones and crosses (a garden with a few tomb doors in the rock).',
    'The risen Christ fading in like a ghost, or a ring of light behind his head.',
  ],
  choices: [
    'ROUND OR SQUARE STONE? The Gospels say the stone was "rolled". Almost every tomb of the period had a squared plug stone; a rolling disc was rare and rich (Joseph of Arimathea was rich: Matthew 27:57). This set keeps the rolling disc in its cut channel, which the owner approved on 2026-12-10, and offers the squared stone as a switch (options.stone = "plug"). Our older notes disagree with each other on this; the evidence favours the squared stone.',
    'Bench, arched recess or deep slot? The Gospel details point to a bench. We draw benches on three sides and no slots (a new tomb).',
    'Whether there was an outer room is not known. We draw a forecourt outside and one chamber inside.',
  ],
};
