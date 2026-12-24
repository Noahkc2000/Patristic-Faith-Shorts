/* HERO SET: the cave of the Nativity at Bethlehem (Ultra T18, new build). Luke names only a manger (a feeding trough);
   the cave is the oldest tradition (second century). In the Judean hills houses were built over or in front of a natural
   cave and the animals were kept in it, so "a house built over a cave, the animals in the cave" satisfies both. This is a
   WORKING ANIMAL CAVE: straw, soot, rubbed rock; never a clean marble grotto, never a wooden barn.
   Plan (metres): the floor of the cave is y = 0; the mouth is at z = -3.6 (the ground outside is 0.5 higher: three rock
   steps come down); the back of the cave is at z = +3.2; it is 4.2 wide. The one lamp is on the left wall. */
import React from 'react';
import {InkBox} from '../../Stylized3DEnvironment';
import {PAINTED_PRESETS} from '../../PaintedLight';
import {CanopyTree, FarRange} from '../../NatureKit';
import {Boulder} from '../../../trinity/TrinityNature';
import {House3D} from '../../world/World3D';
import {Card, FieldWall, FlatBox, Ground, Heap, K, LightPool, OilLamp, RockRoof, RockSheet, Scatter, Trough, Vessel} from '../Kit';
import type {HeroSetDef, SetProps} from '../HeroSet';

export const CAVE = {halfW: 2.5, back: 4.6, mouth: -4.4, thick: 0.55, mouthAt: -0.1, mouthW: 2.3, lintel: 2.2, out: 0.5,
  manger: [0.1, 0, -0.6] as [number, number, number], lamp: [-2.3, 1.4, 0.2] as [number, number, number]};
const ROCK = '#B0A282', ROCK_D = '#8E8268', NIGHT = {ground: '#3A4466', hill: '#2C3556', house: '#46507A', lit: '#E8B46A'};

/** what lies outside the mouth. From inside it is only a cold blue shape (flat colours the lamp does not touch); for the
    view from outside it is built and lit by the moon: the rock slope, the house above, a field wall, the hills. */
const Outside: React.FC<{t: number; painted: boolean}> = ({t, painted}) => {
  const {halfW, mouth, thick, mouthAt, mouthW, lintel, out} = CAVE, zo = mouth - thick;
  if (!painted) return (
    <group>
      <FlatBox pos={[0, out - 0.1, zo - 16]} size={[60, 0.2, 32]} color={NIGHT.ground} />
      <FlatBox pos={[-5, out + 1.3, zo - 26]} size={[30, 2.8, 4]} color={NIGHT.hill} />
      {[[-8.4, 1.6, 2.2], [-6.2, 1.3, 1.8], [-4.2, 1.7, 2.4], [-2.2, 1.2, 1.7], [-0.4, 1.5, 2.0]].map(([x, h, w], i) => <FlatBox key={i} pos={[x, out + 2.7 + h / 2, zo - 25]} size={[w, h, 2]} color={NIGHT.house} />)}
      <FlatBox pos={[-4.2, out + 3.3, zo - 23.9]} size={[0.22, 0.3, 0.05]} color={NIGHT.lit} />
    </group>
  );
  return (
    <group>
      <Ground x0={-30} x1={30} z0={zo - 40} z1={zo + 0.3} y={out} color="#A89878" tex="mud" />
      {/* the rock slope the cave opens in (it leans back as it rises), and the terrace above it */}
      <RockSheet a={[halfW + 5, zo - 0.42]} b={[-halfW - 5, zo - 0.42]} h={3.6} y0={out} seed={21} color={ROCK} lean={0} amp={0.26} res={0.14}
        hole={{at: halfW + 5 - mouthAt, w: mouthW, h: lintel - out, seed: 4}} />
      <InkBox pos={[0, out + 3.55, zo + 4.6]} size={[16, 0.3, 8]} color="#9A8C6C" kind="painted" tex="mud" edge={2} />
      {/* the house above: rough stone, flat roof (the family lives there; the animals are below) */}
      <House3D h={{X: 1.2, Z: zo + 5.0, w: 5.0, d: 4.0, h: 2.6, seed: 12, base: out + 3.7, rotY: Math.PI, plastered: false, door: -1.2, windows: 1, stair: 'left'}} />
      <FieldWall a={[-7, zo - 3.6]} b={[-2.6, zo - 2.8]} seed={4} y0={out} />
      <FieldWall a={[2.4, zo - 2.4]} b={[7, zo - 3.8]} seed={7} y0={out} />
      <Vessel kind="water" pos={[1.7, out, zo - 1.0]} />
      {[[-2.5, 0.5, 0.9, 3], [-3.3, 0.36, 1.7, 5], [2.3, 0.55, 1.0, 7], [3.2, 0.36, 1.9, 9], [1.75, 0.24, 1.9, 11], [-1.9, 0.22, 1.5, 13]].map(([x, r, dz, sd], i) => <Boulder key={i} pos={[x, out + r * 0.25, zo - dz]} r={r} seed={sd} color={ROCK_D} />)}
      <Boulder pos={[mouthAt + 0.2, lintel + 1.0, zo - 0.25]} r={1.5} seed={31} color={ROCK} squash={0.42} />
      <Boulder pos={[-2.9, out + 1.5, zo - 0.2]} r={1.1} seed={33} color={ROCK} squash={0.8} />
      <Boulder pos={[2.9, out + 1.2, zo - 0.2]} r={1.2} seed={35} color={ROCK} squash={0.7} />
      <CanopyTree pos={[5.4, out, zo - 6.2]} s={1.0} seed={8} kind="olive" t={t} />
      <FarRange z={zo - 60} amp={7} base={1} seed={5} color="#3E4870" haze="#2A3458" hazeK={0.5} />
      {/* the warm light of the one lamp showing in the mouth, and spilling a little onto the ground */}
      <Card pos={[mouthAt, 1.4, mouth + 2.2]} size={[6, 4]} color="#C98A4A" />
      <LightPool pos={[mouthAt, out + 0.02, zo - 1.4]} r={2.6} amt={0.36} />
    </group>
  );
};

const Cave: React.FC<SetProps> = ({t, hour, angle}) => {
  const {halfW, back, mouth, thick, mouthAt, mouthW, lintel, out, manger, lamp} = CAVE, outside = angle === 'outside';
  const lit = hour !== 'dawn', L0 = halfW + 0.2 + mouthAt;
  return (
    <group>
      <Ground x0={-halfW - 0.6} x1={halfW + 0.6} z0={mouth - thick - 0.2} z1={back + 0.6} color="#7E6E54" tex="mud" noClouds />
      {/* the rock: two side walls leaning in, the back, the wall the mouth opens in, the roof */}
      <RockSheet a={[-halfW, back + 0.3]} b={[-halfW, mouth - thick]} h={2.9} seed={3} color={ROCK} lean={0.7} />
      <RockSheet a={[halfW, mouth - thick]} b={[halfW, back + 0.3]} h={2.9} seed={5} color={ROCK} lean={0.7} />
      <RockSheet a={[halfW + 0.2, back]} b={[-halfW - 0.2, back]} h={2.6} seed={7} color={ROCK_D} lean={0.8} />
      <RockSheet a={[-halfW - 0.2, mouth]} b={[halfW + 0.2, mouth]} h={3.0} seed={9} color={ROCK} lean={0.3} res={0.14}
        hole={{at: L0, w: mouthW, h: lintel, seed: 4}} />
      {/* the thickness of the rock round the mouth (dark blocks between the inner and the outer face) */}
      {[[-halfW - 0.2, mouthAt - mouthW / 2 - 0.12], [mouthAt + mouthW / 2 + 0.12, halfW + 0.2]].map(([x0, x1], i) => <FlatBox key={i} pos={[(x0 + x1) / 2, 1.6, mouth - thick / 2]} size={[x1 - x0, 3.2, thick - 0.04]} color="#2A2218" />)}
      <FlatBox pos={[mouthAt, lintel + 0.72, mouth - thick / 2]} size={[mouthW + 0.3, 1.0, thick - 0.04]} color="#2A2218" />
      {!outside && <RockRoof x0={-halfW - 0.3} x1={halfW + 0.3} z0={mouth - thick} z1={back + 0.4} y={2.65} droop={0.85} seed={4} color={ROCK_D} />}
      {/* three rock steps down from the ground outside */}
      {[0, 1, 2].map((i) => <InkBox key={i} pos={[mouthAt, (out * (3 - i)) / 6, mouth - thick + 0.2 + i * 0.36]} size={[mouthW + 0.5, (out * (3 - i)) / 3, 0.38]} color={ROCK_D} kind="painted" tex="rock" edge={3} />)}
      {/* the rough stone wall that half closes the mouth against the wind */}
      <FieldWall a={[mouthAt - mouthW / 2 - 0.15, mouth - thick - 0.75]} b={[mouthAt - 0.6, mouth - thick - 0.75]} h={0.8} t={0.4} y0={out} seed={3} color={outside ? K.field : '#4A5270'} />
      {/* the manger: a stone trough with straw (the child is laid here). Two more troughs with fodder along the wall */}
      <Trough pos={manger} rotY={0.12} fill={0.8} />
      <Trough pos={[1.9, 0, 1.6]} rotY={Math.PI / 2} fill={0.55} fillColor="#A89A5A" />
      <Trough pos={[1.9, 0, 2.8]} rotY={Math.PI / 2 + 0.06} fill={0.3} fillColor="#A89A5A" />
      <Heap pos={[1.6, 0, -3.1]} r={0.62} h={0.42} seed={5} />
      <Scatter x0={-1.8} x1={1.9} z0={-2.4} z1={3.2} n={100} seed={8} />
      <Scatter x0={-1.6} x1={1.8} z0={-3.8} z1={-2.2} n={20} seed={9} kind="pebble" />
      {/* what they travelled with: a water jar, saddle bags and a rolled cloak by the back wall */}
      <Vessel kind="water" pos={[-1.9, 0, 2.6]} />
      <InkBox pos={[-1.8, 0.14, 3.5]} size={[0.55, 0.28, 0.34]} rot={[0, 0.3, 0]} color={K.wool} kind="painted" tex="plaster" edge={3} />
      <InkBox pos={[-1.25, 0.11, 3.75]} size={[0.5, 0.22, 0.3]} rot={[0, -0.2, 0]} color="#8A6A4A" kind="painted" tex="plaster" edge={3} />
      <Vessel kind="bowl" pos={[-1.5, 0, 2.0]} />
      {/* the one lamp, on a ledge of the left wall: its flame, its light on the rock and the floor */}
      <InkBox pos={[lamp[0] + 0.08, lamp[1] - 0.04, lamp[2]]} size={[0.34, 0.07, 0.3]} color={ROCK_D} kind="painted" tex="rock" edge={3} />
      <OilLamp pos={[lamp[0] + 0.12, lamp[1], lamp[2]]} rotY={-0.4} t={t} lit={lit} seed={6} s={1.6} />
      {!outside && <LightPool through pos={[lamp[0] + 0.3, lamp[1] + 0.2, lamp[2]]} rot={[0, Math.PI / 2, 0]} r={2.0} amt={lit ? 0.5 : 0.12} />}
      <LightPool pos={[-0.7, 0.02, lamp[2] - 0.2]} r={3.2} amt={lit ? 0.5 : 0.1} />
      <LightPool pos={[manger[0], 0.44, manger[2]]} r={0.7} amt={lit ? 0.14 : 0.04} color="#FFD9A0" />
      <Outside t={t} painted={outside} />
    </group>
  );
};

const LAMP_NIGHT = {...PAINTED_PRESETS.lamp, keyDir: [-0.8, 0.4, 0.25] as [number, number, number], keyI: 2.0, termAmt: 0.1, litTint: [0.86, 0.62, 0.4] as [number, number, number], shadowTint: [0.62, 0.46, 0.5] as [number, number, number], shadowVal: 0.3, sky: 'night' as const, bg: PAINTED_PRESETS.night.bg,
  fog: ['#3A2A1E', '#2A2230', '#26305A'] as [string, string, string], fogNear: 6, fogFar: 34};
export const BETHLEHEM_CAVE: HeroSetDef = {
  id: 'bethlehemCave', name: 'The cave of the Nativity, Bethlehem', interior: true,
  scenes: ['The birth and the manger (Luke 2:6-7)', 'The shepherds come (Luke 2:15-20)', 'NOT the wise men: they come later, to "the house" (Matthew 2:11)'],
  hours: ['night', 'dawn'], hour: 'night',
  over: {night: LAMP_NIGHT, dawn: {...LAMP_NIGHT, keyI: 1.5, shadowVal: 0.42, sky: 'dawn', bg: PAINTED_PRESETS.dawn.bg, fog: ['#3A2A1E', '#6A5A60', PAINTED_PRESETS.dawn.bg]}},
  Set: Cave,
  // the one lamp on its ledge burns at night (at dawn it is out); the mouth opens on the night and is not darkened; the two views from outside the cave are left as they are
  lamps: (hour) => (hour === 'dawn' ? [] : [{at: [CAVE.lamp[0] + 0.22, CAVE.lamp[1] + 0.05, CAVE.lamp[2] + 0.04]}]),
  room: {box: {min: [-CAVE.halfW, 0, CAVE.mouth], max: [CAVE.halfW, 2.65, CAVE.back + 0.3]},
    // the mouth is a rough arch through 0.55 m of rock, from the ground outside (0.5 m up: the steps below it are inside the cave) to under the arch; its box is kept inside the
    // rock's edge and fades in softly. One lamp in a nine-metre cave: half of the fall (seen on a still)
    open: [{min: [CAVE.mouthAt - CAVE.mouthW / 2 + 0.22, CAVE.out, CAVE.mouth - CAVE.thick], max: [CAVE.mouthAt + CAVE.mouthW / 2 - 0.22, CAVE.lintel - 0.3, CAVE.mouth]}], skip: ['outside', 'shepherds'], amount: 0.5},
  place: 'houseInterior', palette: 'candlelitUpperRoom',
  bounds: {x: [-2.2, 2.2], z: [-4.2, 4.3]},
  spots: {mary: [-0.7, 0, -0.3], joseph: [0.9, 0, -1.3], ox: [1.5, 0, 0.7], donkey: [-1.6, 0, -2.2], shepherd1: [0.3, 0, -3.0], shepherd2: [-0.8, 0, -3.5], back: [0.3, 0, 3.6]},
  angles: [
    {id: 'back', name: 'From the back of the cave, looking out', size: 'MWS', angle: 'eye',
      why: 'The hero view. Dark rock frames the sides and the top; the manger is low in the middle in the lamp light; the cold blue mouth is above it. The tall frame stacks manger, family and night sky.',
      cam: {pos: [0.3, 1.1, 4.3], target: [0.05, 1.05, -4.4], fov: 52}, to: {pos: [0.25, 1.1, 3.95], target: [0.05, 1.03, -4.4], fov: 52}, subject: [-0.7, 0, -0.3], second: [0.9, 0, -1.3]},
    {id: 'ox', name: 'Past the ox, from the side', size: 'MWS', angle: 'eye',
      why: 'From the animals\' side of the cave: an ox lying here fills the bottom of the frame, dark, and the manger and the mother are beyond it in the light. The lamp is on the far wall behind them.',
      cam: {pos: [2.1, 1.3, 3.3], target: [-0.6, 0.95, -0.4], fov: 44}, subject: [-0.7, 0, -0.3]},
    {id: 'manger', name: 'The manger, from above', size: 'INSERT', angle: 'high',
      why: 'Looking down along the stone trough from its end: the rim, the straw, the child wrapped tight in bands of cloth (Luke 2:7, 12). The trough runs up the tall frame. One hand on the rim gives the size.',
      cam: {pos: [1.75, 1.7, -0.4], target: [0.15, 0.22, -0.6], fov: 40}, subject: [-0.7, 0, -0.3]},
    {id: 'outside', name: 'From outside, low, at night', size: 'WS', angle: 'low', hours: ['night'], elsewhere: true,
      over: {...PAINTED_PRESETS.night, keyDir: [-0.5, 0.5, -0.7], keyI: 1.9, litTint: [0.36, 0.46, 0.9], termAmt: 0.08},
      why: 'A house on the rock, a cave under it, one warm opening in a cold night. This is how the shepherds found it; it reads as "under a home", not as wilderness.',
      cam: {pos: [-2.0, 1.2, -16], target: [0.1, 2.3, -4.9], fov: 40}, to: {pos: [-1.7, 1.2, -14.8], target: [0.1, 2.3, -4.9], fov: 40}, subject: [-1.25, 0.5, -8.6]},
    {id: 'shepherds', name: 'The shepherds\' view, down the steps', size: 'MWS', angle: 'high',
      why: 'From the mouth, looking down the rock steps to the family: what the shepherds saw when they came in haste (Luke 2:16). A shoulder and a staff can stand dark at the edge of the frame.',
      cam: {pos: [0.1, 1.75, -5.9], target: [0.05, 0.55, -0.6], fov: 46}, to: {pos: [0.08, 1.7, -5.45], target: [0.05, 0.55, -0.6], fov: 46}, subject: [-0.7, 0, -0.3], second: [0.9, 0, -1.3]},
  ],
  facts: [
    {what: 'Luke says only that the child was laid in a manger (a feeding trough) because there was no room in the guest room (Luke 2:7).', conf: 'A', src: 'Luke 2:7'},
    {what: 'A cave at Bethlehem was shown to visitors as the place by about AD 248; the tradition of a cave goes back to the second century.', conf: 'B', src: 'Origen, Against Celsus 1.51; Justin Martyr, Dialogue 78'},
    {what: 'Stone troughs in a cave beside a first-century house have been found near Bethlehem; houses in the Judean hills were often built over or in front of a cave where the animals were kept.', conf: 'A', src: 'excavations near Bethlehem (see research file 18, source S26)'},
    {what: 'The manger is a stone trough about 0.95 m long. A newborn is about 0.5 m long, so the trough looks big round the child.', conf: 'C', src: 'our estimate; no measured trough was available'},
    {what: 'The ox and the donkey come from Isaiah 1:3 and long tradition, not from Luke.', conf: 'C', src: 'Isaiah 1:3'},
    {what: 'The only light is one clay oil lamp. Outside it is night: the shepherds were keeping watch by night (Luke 2:8).', conf: 'A', src: 'Luke 2:8'},
    {what: 'The house above is rough Judean limestone with a flat roof. No complete first-century house has been dug inside Bethlehem, so it is drawn by comparison.', conf: 'B', src: 'research file 18, card 2'},
  ],
  traps: [
    'A wooden barn or shed with a pitched roof and a hay loft (a rock cave under a stone house).',
    'A wooden crib on crossed legs (a stone trough).',
    'An innkeeper at a hotel door ("no room in the guest room" of a crowded family house).',
    'Snow (not in the text; Bethlehem nights are cold and clear).',
    'The wise men at the manger with the shepherds, three kings with crowns (they come later, to a house; Matthew gives no number and no crowns).',
    'A star as a disc or a ring by the child\'s head (a soft, broad shaft from above, or nothing).',
    'A clean, empty, church-like grotto (a working animal cave: straw, soot, rubbed rock).',
    'Mary on a chair, the cave full of standing visitors (Mary resting low beside the trough; few people).',
  ],
  choices: [
    'CAVE OR HOUSE? Luke names only a manger. The cave is an early tradition, not an excavated fact. Many scholars read "guest room" as part of a family house with the animals close by. A house built over a cave, with the animals in the cave, satisfies both: that is what this set draws.',
    'The trough sizes and the size of the cave are our estimates.',
    'The ox and the donkey are tradition; they are expected and harmless, and are placed by the video (floor spots "ox" and "donkey").',
  ],
};
