/* HERO SET: the shore of the Sea of Galilee at Capernaum (Ultra T18, new build). Black basalt fishing town on the
   north-west shore: houses of dark fieldstone with flat earth roofs, a cobble beach, a stone pier, the true-size boat,
   nets drying, and ALWAYS the far shore: a long even wall of brown-gold slopes 8 to 11 km away across the water.
   Plan (metres): the water is y = 0 and the waterline is z = 0. The lake runs toward -z, the land rises toward +z (the
   beach slopes up 14 cm in every metre to the town level, 0.91, at z = 6.5). The pier is at x 3.2..6.0. */
import React from 'react';
import {InkBox} from '../../Stylized3DEnvironment';
import {FarRange} from '../../NatureKit';
import {Boulder, ReedClump} from '../../../trinity/TrinityNature';
import {Boat3D, BoxHouse, FieldWall, Ground, K, LakeWater, NetRack, Paving, Vessel} from '../Kit';
import type {HeroSetDef, SetProps} from '../HeroSet';

/** the height of the ground at depth z (the beach slope, then the town level) */
export const shoreY = (z: number) => (z >= 6.5 ? 0.91 : Math.max(-0.5, 0.14 * z));
export const SHORE = {pier: {x0: 3.2, x1: 6.0, z0: -20, z1: 4, top: 1.0}, town: 0.91, mooredBoat: [1.95, 0, -13] as [number, number, number], beachedBoat: [-5.4, 0.1, -1.5] as [number, number, number]};
const on = (x: number, z: number): [number, number, number] => [x, shoreY(z), z];
const WATER: Record<string, {near: string; far: string; mark: string; hill: string; haze: string}> = {
  dawn: {near: '#6F8C9E', far: '#EFC9AE', mark: '#FFE2C8', hill: '#8E7458', haze: '#E9C4A6'},
  golden: {near: '#3E7488', far: '#DCC8A4', mark: '#FFF0D0', hill: '#B08C58', haze: '#E8CFA2'},
  noon: {near: '#2F7C9C', far: '#A9CBD8', mark: '#FFFFFF', hill: '#9C8C6C', haze: '#C4D6DC'},
  storm: {near: '#36444C', far: '#6A767C', mark: '#C8D4D8', hill: '#4A5258', haze: '#6E7A80'},
  night: {near: '#131B36', far: '#28325A', mark: '#8FA8E8', hill: '#1E2646', haze: '#26305A'},
};
const HOUSES: {x: number; z: number; w: number; d: number; h: number; stair?: -1 | 0 | 1; turn?: number}[] = [
  {x: -10.5, z: 11.6, w: 6.2, d: 5, h: 2.6}, {x: -3.4, z: 12.4, w: 5.2, d: 4.6, h: 2.4, stair: 1}, {x: 3.4, z: 11.2, w: 5.6, d: 5, h: 2.7},
  {x: 10.6, z: 12.6, w: 6, d: 4.6, h: 2.5, stair: -1}, {x: -7, z: 19.5, w: 7, d: 5, h: 2.9}, {x: 1.6, z: 20.4, w: 6, d: 5, h: 2.6}, {x: 9.6, z: 20, w: 6.4, d: 5, h: 2.8},
  {x: -17.5, z: 13, w: 6, d: 5, h: 2.5, turn: 0.2}, {x: 17.8, z: 14, w: 6, d: 5, h: 2.6, turn: -0.15},
];

const Shore: React.FC<SetProps> = ({t, hour}) => {
  const W = WATER[hour] ?? WATER.dawn, P = SHORE.pier, rough = hour === 'storm' ? 2.2 : 1;
  const bob = Math.sin(t * 1.9) * 0.03 * rough, heel = Math.sin(t * 1.3) * 0.025 * rough;
  return (
    <group>
      {/* the lake, and the far shore that is always there */}
      <LakeWater t={t} z0={1.5} z1={-170} x0={-190} x1={190} near={W.near} far={W.far} mark={W.mark} rough={rough} seed={3}
        glitter={hour === 'dawn' ? {x: -7, w: 5, amt: 0.8} : hour === 'night' ? {x: 6, w: 3, color: '#C8D8FF', amt: 0.45} : undefined} shore={{z: 0, x0: -70, x1: 70}} />
      <FarRange z={-168} x0={-260} x1={260} base={0} amp={13} seed={62} color={W.hill} haze={W.haze} hazeK={0.42} flatTop />
      <FarRange z={-160} x0={-260} x1={260} base={0} amp={5} seed={31} color={W.hill} haze={W.haze} hazeK={0.25} />
      {/* the beach: dark basalt cobbles sloping up to the town; wet and darker at the water */}
      <InkBox pos={[0, 0.245 - 0.25, 1.75]} rot={[-Math.atan(0.14), 0, 0]} size={[80, 0.5, 9.7]} color="#6E665C" kind="painted" tex="rock" edge={0} shadow={false} />
      <InkBox pos={[0, 0.02 - 0.25, 0.3]} rot={[-Math.atan(0.14), 0, 0]} size={[80, 0.5, 1.3]} color="#4A443E" kind="painted" tex="rock" edge={0} shadow={false} />
      <Ground x0={-45} x1={45} z0={6.4} z1={48} y={SHORE.town} color="#7E7466" tex="mud" />
      {Array.from({length: 46}).map((_, i) => {
        const r1 = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1, r2 = Math.abs(Math.sin(i * 78.233) * 12543.123) % 1, r3 = Math.abs(Math.sin(i * 39.425) * 9643.77) % 1;
        const x = -15 + r1 * 30, z = -0.9 + r2 * 6.6, r = 0.07 + r3 * r3 * 0.24;
        if (x > P.x0 - 0.4 && x < P.x1 + 0.4) return null;
        return <Boulder key={i} pos={[x, shoreY(z) + r * 0.15, z]} r={r} seed={i + 3} color={i % 3 ? '#4C4844' : '#5E5852'} squash={0.6} />;
      })}
      {/* the pier: a mole of basalt blocks out into the lake, paved on top, with pierced mooring stones */}
      <InkBox pos={[(P.x0 + P.x1) / 2, P.top - 1.2, (P.z0 + P.z1) / 2]} size={[P.x1 - P.x0, 2.4, P.z1 - P.z0]} color={K.basalt} kind="painted" tex="rock" edge={3} />
      <Paving x0={P.x0} x1={P.x1} z0={P.z0} z1={P.z1} y={P.top} th={0.06} size={[0.9, 0.7]} color={K.basaltL} tex="rock" seed={5} />
      {Array.from({length: 16}).map((_, i) => [P.x0 - 0.25, P.x1 + 0.25].map((x, j) => {
        const z = P.z0 - 0.3 + i * 1.5, r = 0.32 + (Math.abs(Math.sin(i * 7.3 + j)) % 1) * 0.22;
        return z < 0.4 ? <Boulder key={`${i}${j}`} pos={[x, 0.02, z]} r={r} seed={i * 2 + j + 40} color={K.basaltD} squash={0.7} /> : null;
      }))}
      {[-17, -11, -5].map((z, i) => <InkBox key={i} pos={[P.x0 + 0.3, P.top + 0.24, z]} size={[0.3, 0.42, 0.3]} color={K.basaltD} kind="painted" tex="rock" edge={3} />)}
      {/* boats: one moored at the pier, one drawn up on the beach, one at anchor, one far out under sail */}
      <Boat3D pos={[SHORE.mooredBoat[0], bob, SHORE.mooredBoat[2]]} rotY={Math.PI / 2} heel={heel} pitch={heel * 0.4} />
      <Boat3D pos={SHORE.beachedBoat} rotY={-Math.PI / 2 + 0.28} pitch={0.075} heel={0.09} draft={0.16} sail="none" color="#5E432C" />
      <Boat3D pos={[-13, bob * 0.8, -15]} rotY={2.5} heel={-heel} color="#74553A" nets={false} />
      <Boat3D pos={[-26, 0, -62]} rotY={0.35} sail="set" t={t} nets={false} oars={false} />
      <Boat3D pos={[30, 0, -95]} rotY={2.9} sail="set" t={t + 2} nets={false} oars={false} color="#5E432C" />
      {/* work on the beach: a net drying on poles, fish baskets, an anchor stone, a jar */}
      <NetRack a={[-1.7, shoreY(3.7) + 1.75, 3.7]} b={[1.5, shoreY(4.3) + 1.75, 4.3]} ground={shoreY(4)} />
      <Vessel kind="basket" pos={on(-7.4, 2.4)} /><Vessel kind="basket" pos={on(-6.8, 2.8)} s={0.85} /><Vessel kind="basket" pos={on(2.2, 2.9)} />
      <Vessel kind="storage" pos={on(-0.9, 5.4)} /><Vessel kind="amphora" pos={[6.6, SHORE.town, 7.3]} tilt={0.2} />
      <Boulder pos={[-6.9, shoreY(1.4) + 0.1, 1.4]} r={0.26} seed={77} color={K.basaltD} squash={0.8} />
      {[[-12.2, 0.5, 3], [-14.4, 0.1, 5], [-10.6, -0.2, 7]].map(([x, z, sd], i) => <ReedClump key={i} pos={[x, shoreY(z), z]} seed={sd} t={t} />)}
      {/* the town: dark basalt fieldstone, light mud in the joints, flat earth roofs, stairs to the roofs, yard walls */}
      {HOUSES.map((h, i) => <BoxHouse key={i} pos={[h.x, SHORE.town, h.z]} w={h.w} d={h.d} h={h.h} rotY={Math.PI + (h.turn ?? 0)} color={K.basalt} tex="rock" roof={K.mud} stair={h.stair ?? 0} course={0.3} jointColor="#9A9082" seed={i + 2} windows={i % 2 ? 2 : 1} door={i % 2 ? 0.8 : -0.6} />)}
      <FieldWall a={[-7.2, 9.4]} b={[-6.2, 9.4]} y0={SHORE.town} color={K.basalt} h={1.4} seed={3} />
      <FieldWall a={[-0.6, 10.2]} b={[0.4, 9.6]} y0={SHORE.town} color={K.basalt} h={1.3} seed={5} />
      <FieldWall a={[6.4, 9.6]} b={[7.4, 10.6]} y0={SHORE.town} color={K.basalt} h={1.4} seed={8} />
    </group>
  );
};
/** the boat the camera rides in, for the view from the lake (its bow fills the bottom of the frame) */
const Front: React.FC<SetProps> = ({t, angle}) => (angle === 'boat' ? <Boat3D pos={[-0.9, Math.sin(t * 1.9) * 0.03, -12.9]} rotY={-Math.PI / 2} heel={Math.sin(t * 1.3) * 0.02} sail="none" nets={false} /> : null);

export const GALILEE_SHORE: HeroSetDef = {
  id: 'galileeShore', name: 'The shore of the Sea of Galilee, Capernaum', interior: false,
  scenes: ['The call of the fishermen (Mark 1:16-20)', 'Teaching from the boat (Mark 4:1; Luke 5:1-3)', 'The great catch (Luke 5:4-11)', 'The storm and the walking on the water (Mark 4:35-41; 6:45-52) - storm, night', 'Breakfast on the shore after the Resurrection (John 21:1-14) - dawn'],
  hours: ['dawn', 'golden', 'noon', 'storm', 'night'], hour: 'dawn',
  Set: Shore, Front,
  place: 'shore', palette: 'galileeDawn',
  bounds: {x: [-16, 16], z: [-19.5, 24]},
  spots: {waterline: on(0.4, 0.5), beach: on(0.5, 2), nets: on(-3.9, 0.5), netRack: on(0.3, 4.8), fire: on(2.4, 1.7), pierEnd: [4.6, 1.0, -17.5], pierMid: [4.7, 1.0, -4.2], pierFoot: [4.5, 1.0, 2.5], town: [1, 0.91, 8.2], roofStair: [-0.3, 0.91, 10.6]},
  angles: [
    {id: 'water', name: 'From the lake, at water level', size: 'WS', angle: 'low',
      why: 'Low on the water looking in: water fills the bottom of the frame, then a boat, then the cobble beach and the dark town, and the hills above. Someone standing at the waterline is small but clear against the pale beach.',
      cam: {pos: [-1.8, 0.5, -9.5], target: [0.6, 1.55, 4], fov: 42}, to: {pos: [-1.6, 0.5, -8.6], target: [0.6, 1.55, 4], fov: 42}, subject: on(0.4, 0.5), second: on(1.5, 1.3)},
    {id: 'pier', name: 'Along the pier', size: 'WS', angle: 'eye',
      why: 'From the foot of the pier, looking out along it: the pier runs up the tall frame to the far shore, the moored boat is beside it, the lake is on both sides. People walk away from us or toward us along it.',
      cam: {pos: [4.15, 2.55, 2.6], target: [4.7, 1.95, -18], fov: 40}, to: {pos: [4.2, 2.55, 1.8], target: [4.7, 1.95, -18], fov: 40}, subject: [4.7, 1.0, -4.2]},
    {id: 'boat', name: 'From the boat, looking in to the shore', size: 'WS', angle: 'pov', fg: true,
      why: 'What the fishermen saw from the boat: their own bow at the bottom of the frame, a strip of water, and a figure standing on the beach in the early light (John 21:4). The boat edge puts the viewer on the water.',
      cam: {pos: [-0.9, 1.95, -14.0], target: [0.4, 0.4, 1.5], fov: 40}, subject: on(0.4, 0.3), second: on(2.4, 1.2)},
    {id: 'roof', name: 'From a roof, the town and the lake', size: 'EWS', angle: 'high',
      why: 'From a flat roof: the roofs of the town step down to the beach, the pier points out into the lake, the boats are small, and the far shore is a long even wall under the sky. This shows where we are.',
      cam: {pos: [-3.2, 5.6, 14.2], target: [3.2, 0.2, -14], fov: 46}, to: {pos: [-3.0, 5.6, 13.4], target: [3.2, 0.2, -14], fov: 46}, subject: on(0.5, 2), second: [4.7, 1.0, -4.2]},
    {id: 'nets', name: 'The net menders, low', size: 'MWS', angle: 'low',
      why: 'Low on the cobbles beside the boat that is drawn up on the beach: a man mending a net is big in the frame, the hull curves up behind him, the lake and the far shore are beyond. This is where the call comes (Mark 1:19).',
      cam: {pos: [-1.5, 0.95, 5.2], target: [-4.3, 1.0, -0.8], fov: 40}, subject: on(-4.0, 0.4)},
  ],
  facts: [
    {what: 'Capernaum was built of the local black basalt: rough fieldstone walls about 0.6 m thick, one storey, flat roofs of beams, branches and packed earth, rooms round open yards.', conf: 'A', src: 'excavations at Capernaum (research file 18, card 5)'},
    {what: 'The boat is the size of the first-century boat found near Ginosar in 1986: 8.2 m long, 2.3 m wide, 1.3 m deep, shallow and nearly flat-bottomed.', conf: 'A', src: 'the Ginosar ("Galilee") boat'},
    {what: 'It had one mast with one square sail, a steering oar at the stern quarter, and could be rowed by four. No keel fin, no rudder, no cabin.', conf: 'B', src: 'the Ginosar boat; the Magdala boat mosaic'},
    {what: 'Capernaum had a stone promenade and piers along the shore. The pier here is 2.8 m wide and 24 m long, about 1 m above the water.', conf: 'B', src: 'shore surveys of the ancient harbours of the lake'},
    {what: 'The far shore is always in view: the lake is 8 to 11 km across here, and the hills on the far side stand as a long even wall of brown-gold slopes.', conf: 'A', src: 'geography of the lake'},
    {what: 'The beach is dark basalt cobbles and pebbles, not sand.', conf: 'A', src: 'the north-west shore today'},
    {what: 'They fished at night and washed and mended the nets by day (Luke 5:2, 5). The risen Lord stood on the shore at daybreak (John 21:4).', conf: 'A', src: 'Luke 5:2-5; John 21:4'},
    {what: 'How many people the boat held (about fifteen is often said) is a modern estimate.', conf: 'C', src: 'modern estimate'},
  ],
  traps: [
    'White stone houses (Capernaum is BLACK basalt; the white synagogue seen there today was built centuries later).',
    'A sandy beach with palm trees (dark cobbles; reeds at the water).',
    'A triangular (lateen) sail (one square sail).',
    'A deep hull with a keel fin, a rudder on the stern or a cabin (shallow, a steering oar, open).',
    'An empty horizon (the far shore is always there).',
    'Pitched or tiled roofs, tall houses (one storey, flat earth roofs).',
    'A small rowing dinghy for thirteen men (the boat is more than 8 m long).',
  ],
  choices: [
    'The pier and the promenade are drawn from surveys of the old harbours; their exact form at Capernaum in the first century is not certain.',
    'Which house was Peter\'s is not shown. The town is a general Capernaum, not a map of the dig.',
    'The boat\'s capacity is an estimate. We seat no more than thirteen and usually fewer.',
  ],
};
