/* HERO SET: a first-century synagogue in Galilee (Ultra T18, new build). The plan is the Gamla synagogue (the best kept
   one from before AD 70); the carved stone in the middle is the Magdala stone. One hall: stepped stone benches along all
   four walls, a ring of plain columns, an open floor in the middle where the reader STANDS (Luke 4:16). No platform, no
   fixed scroll shrine, no pictures, no balcony. Black basalt for Capernaum; set SYNAGOGUE.options.stone = 'limestone' for
   Nazareth and the hill towns.
   Plan (metres): the floor is y = 0. Inside it is 12 wide (x -6..6) and 15 long (z -7.5..7.5), 5.4 high. The double door is
   in the +z end wall. Benches take 1.5 m along every wall; the columns stand at x = +-3.6 and z = +-4.8. */
import React from 'react';
import {Line} from '@react-three/drei';
import {InkBox} from '../../Stylized3DEnvironment';
import {PAINTED_PRESETS} from '../../PaintedLight';
import {Beams, Chest, Col, DoorLeaf, FlatBox, Ground, K, LightPool, Paving, Wall} from '../Kit';
import type {Opening} from '../Kit';
import type {HeroSetDef, SetProps} from '../HeroSet';

export const SYN = {x: 6, z: 7.5, h: 5.4, colX: 3.6, colZ: [-4.8, -2.4, 0, 2.4, 4.8], colH: 4.7, door: 1.7, stone: [0, 0, 0.7] as [number, number, number]};
const stoneSet = () => (SYNAGOGUE.options?.stone === 'limestone'
  ? {wall: K.lime, bench: K.limeD, floor: '#B8AA8C', col: K.limeL, joint: '#8A7C62', out: '#E4D8BC'}
  : {wall: '#6C6760', bench: '#7E7870', floor: '#958E83', col: '#8E8880', joint: '#AAA296', out: '#D8CDB8'});

/** stepped benches along a straight run: three steps, the lowest toward the hall */
const BenchRun: React.FC<{a: [number, number]; b: [number, number]; into: [number, number]; color: string}> = ({a, b, into, color}) => {
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), along = Math.abs(dx) > Math.abs(dz);
  return (
    <group>
      {[0, 1, 2].map((k) => {
        const depth = 1.5 - k * 0.5, h = 0.4 * (k + 1), cx = (a[0] + b[0]) / 2 + into[0] * depth / 2, cz = (a[1] + b[1]) / 2 + into[1] * depth / 2;
        return <InkBox key={k} pos={[cx, h / 2, cz]} size={along ? [L - k * 0.03, h, depth] : [depth, h, L - k * 0.03]} color={k === 1 ? color : k ? K.basaltL : color} kind="painted" tex="stone" edge={3} />;
      })}
    </group>
  );
};
/** the carved stone found in the Magdala synagogue: a low block on four feet, a rosette on top, a lampstand on one end */
const CarvedStone: React.FC<{pos: [number, number, number]}> = ({pos}) => {
  const pts: [number, number, number][] = [], top = 0.462;
  for (let i = 0; i < 6; i++) for (let j = 0; j < 10; j++) {
    const a0 = (i * Math.PI) / 3, f = (u: number): [number, number, number] => { const r = 0.16 * Math.sin(u * Math.PI), aa = a0 + (u - 0.5) * 0.9; return [Math.cos(aa) * r * 1.0 + Math.cos(a0) * 0.02, top, Math.sin(aa) * r + Math.sin(a0) * 0.02]; };
    pts.push(f(j / 10), f((j + 1) / 10));
  }
  for (let j = 0; j < 24; j++) { const a0 = (j / 24) * 6.283, a1 = ((j + 1) / 24) * 6.283; pts.push([Math.cos(a0) * 0.19, top, Math.sin(a0) * 0.19], [Math.cos(a1) * 0.19, top, Math.sin(a1) * 0.19]); }
  const zf = 0.262, lamp: [number, number, number][] = [[0, 0.14, zf], [0, 0.38, zf], [-0.06, 0.14, zf], [0.06, 0.14, zf]];
  for (const r of [0.05, 0.09, 0.13]) for (let j = 0; j < 8; j++) { const a0 = Math.PI + (j / 8) * Math.PI, a1 = Math.PI + ((j + 1) / 8) * Math.PI; lamp.push([Math.cos(a0) * r, 0.38 + Math.sin(a0) * r * 0.9 + r * 0.0, zf], [Math.cos(a1) * r, 0.38 + Math.sin(a1) * r * 0.9, zf]); }
  return (
    <group position={pos}>
      {[[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([sx, sz], i) => <InkBox key={i} pos={[sx * 0.23, 0.05, sz * 0.19]} size={[0.1, 0.1, 0.1]} color={K.limeD} kind="painted" tex="stone" edge={2} />)}
      <InkBox pos={[0, 0.28, 0]} size={[0.6, 0.36, 0.5]} color={K.limeL} kind="painted" tex="stone" edge={3} />
      <Line points={pts} segments worldUnits lineWidth={0.012} color="#6A5C44" />
      <Line points={lamp} segments worldUnits lineWidth={0.012} color="#6A5C44" />
    </group>
  );
};

const Hall: React.FC<SetProps> = ({t: _t, hour, opts}) => {
  // stage 6 (2026-12-26, OPT-IN): `opts={{floorApart: 1}}` on <HeroSetShot> lowers the ground under the paving by 2 cm. The two floors lay at ONE
  // height (the rule: two set pieces never share one height or plane), which can flash as the camera moves. Without the option nothing changes.
  // Tested 2026-12-26 (06_verify.md): three moving clips (bench, door, reader) do NOT flash with or without it: both floors have one colour here.
  const groundY = opts && opts.floorApart ? -0.02 : 0;
  const {x, z, h, colX, colZ, colH, door, stone} = SYN, S = stoneSet(), late = hour === 'golden';
  const wins = (n: number, L: number): Opening[] => Array.from({length: n}).map((_, i) => ({at: ((i + 0.5) * L) / n, w: 0.5, h: 0.85, y: 3.75}));
  const J = {course: 0.36, color: S.joint, opacity: 0.45};
  return (
    <group>
      <Ground x0={-x - 0.4} x1={x + 0.4} z0={-z - 0.4} z1={z + 0.4} y={groundY} color={S.floor} tex="stone" noClouds />
      <Paving x0={-4.5} x1={4.5} z0={-6} z1={6} y={0} th={0.03} size={[0.95, 0.7]} color={S.floor} tex="stone" seed={3} noClouds />
      {/* thick stone walls; small openings high up let the daylight in */}
      <Wall a={[-x - 0.4, -z - 0.4]} b={[x + 0.4, -z - 0.4]} h={h + 0.5} t={0.8} color={S.wall} joints={J} shadow={false} seed={2} openings={wins(3, x * 2 + 0.8)} />
      <Wall a={[-x - 0.4, -z - 0.4]} b={[-x - 0.4, z + 0.4]} h={h + 0.5} t={0.8} color={S.wall} joints={J} shadow={false} seed={4} openings={wins(5, z * 2 + 0.8)} />
      <Wall a={[x + 0.4, -z - 0.4]} b={[x + 0.4, z + 0.4]} h={h + 0.5} t={0.8} color={S.wall} joints={J} shadow={false} seed={6} openings={wins(5, z * 2 + 0.8)} />
      <Wall a={[-x - 0.4, z + 0.4]} b={[x + 0.4, z + 0.4]} h={h + 0.5} t={0.8} color={S.wall} joints={J} shadow={false} seed={8} openings={[{at: x + 0.4, w: door, h: 2.45}]} />
      {/* outside the open door: the bright street */}
      <FlatBox pos={[0, -0.1, z + 5]} size={[16, 0.2, 8.4]} color={S.out} />
      <FlatBox pos={[0, 2.2, z + 9.4]} size={[18, 5, 0.3]} color={late ? '#E8C896' : '#EDE3CC'} />
      <DoorLeaf pos={[-door / 2, 0, z + 0.05]} w={door / 2} h={2.45} rotY={0} open={-Math.PI * 0.48} />
      <DoorLeaf pos={[door / 2, 0, z + 0.05]} w={door / 2} h={2.45} rotY={Math.PI} open={Math.PI * 0.48} />
      <LightPool pos={[0, 0.03, z - 1.6]} r={2.6} amt={0.4} color="#FFF0D0" />
      {/* stepped benches along all four walls (the people sat here, facing the middle) */}
      <BenchRun a={[-x, -z]} b={[-x, z]} into={[1, 0]} color={S.bench} />
      <BenchRun a={[x, -z]} b={[x, z]} into={[-1, 0]} color={S.bench} />
      <BenchRun a={[-4.5, -z]} b={[4.5, -z]} into={[0, 1]} color={S.bench} />
      <BenchRun a={[-4.5, z]} b={[-door / 2 - 0.5, z]} into={[0, -1]} color={S.bench} />
      <BenchRun a={[door / 2 + 0.5, z]} b={[4.5, z]} into={[0, -1]} color={S.bench} />
      {/* the ring of columns and the beams they carry */}
      {colZ.map((cz) => [-1, 1].map((sd) => <Col key={`${cz}${sd}`} pos={[sd * colX, 0, cz]} h={colH} r={0.27} order="doric" color={S.col} />))}
      {[-1.2, 1.2].map((cx) => [-4.8, 4.8].map((cz) => <Col key={`${cx}${cz}`} pos={[cx, 0, cz]} h={colH} r={0.27} order="doric" color={S.col} />))}
      {[-1, 1].map((sd) => <InkBox key={sd} pos={[sd * colX, colH + 0.17, 0]} size={[0.5, 0.34, 10.2]} color={K.woodD} kind="painted" tex="wood" edge={3} shadow={false} />)}
      {[-4.8, 4.8].map((cz) => <InkBox key={cz} pos={[0, colH + 0.17, cz]} size={[colX * 2 - 0.5, 0.34, 0.5]} color={K.woodD} kind="painted" tex="wood" edge={3} shadow={false} />)}
      <Beams x0={-x - 0.2} x1={x + 0.2} z0={-z} z1={z} y={h - 0.14} n={14} r={0.11} shadow={false} />
      <InkBox pos={[0, h + 0.14, 0]} size={[x * 2 + 1, 0.26, z * 2 + 1]} color={K.mudD} kind="painted" tex="mud" edge={0} shadow={false} />
      {/* daylight falling from the high openings onto the floor and the benches */}
      {[-5, -2, 1, 4].map((lz, i) => <LightPool key={i} pos={[1.4 + (i % 2) * 0.5, 0.04, lz]} r={1.25} amt={late ? 0.42 : 0.3} color={late ? '#FFD08A' : '#FFF3D2'} />)}
      {[-3.6, 0.4, 3.4].map((lz, i) => <LightPool key={i} pos={[4.9, 0.83, lz]} r={0.9} amt={0.28} color={late ? '#FFD08A' : '#FFF3D2'} />)}
      {/* the carved stone in the middle; the chest the scrolls are carried in; a lamp is not needed by day */}
      <CarvedStone pos={stone} />
      <Chest pos={[1.5, 0.4, -5.5]} size={[0.8, 0.5, 0.45]} rotY={0.1} />
      <InkBox pos={[-1.6, 0.43, -5.5]} size={[0.5, 0.06, 0.4]} rot={[0, -0.2, 0]} color={K.reed} kind="painted" tex="sand" edge={2} />
    </group>
  );
};
/** drawn again IN FRONT of the people: the carved stone (people stand on its far side), and two columns for the view between them */
const Front: React.FC<SetProps> = ({angle}) => {
  const S = stoneSet();
  return (
    <group>
      {angle !== 'bench' && <CarvedStone pos={SYN.stone} />}
      {angle === 'columns' && [0, 2.4].map((cz) => <Col key={cz} pos={[SYN.colX, 0, cz]} h={SYN.colH} r={0.27} order="doric" color={S.col} />)}
    </group>
  );
};

const DAY = {...PAINTED_PRESETS.temple, keyDir: [-0.55, 0.75, 0.3] as [number, number, number], keyI: 2.5, shadowVal: 0.68, sky: 'day' as const, bg: PAINTED_PRESETS.noon.bg, fogNear: 14, fogFar: 60, fogAmt: 0.35};
export const SYNAGOGUE: HeroSetDef = {
  id: 'synagogue', name: 'A synagogue in Galilee', interior: true,
  scenes: ['Jesus reads Isaiah at Nazareth (Luke 4:16-30) - use limestone', 'Teaching with authority; the man with an unclean spirit, Capernaum (Mark 1:21-28)', 'The man with the withered hand (Mark 3:1-6)', 'The bread of life (John 6:59)', 'Paul in the synagogues (Acts 13:14-16)'],
  hours: ['noon', 'golden'], hour: 'noon',
  over: {noon: DAY, golden: {...DAY, keyColor: '#FFC98A', keyDir: [0.2, 0.5, 0.85] as [number, number, number], sky: 'golden', bg: PAINTED_PRESETS.golden.bg}},
  options: {stone: 'basalt'},
  Set: Hall, Front,
  place: 'synagogue', palette: 'galileeDawn',
  bounds: {x: [-5.9, 5.9], z: [-7.4, 7.4]},
  spots: {reader: [0, 0, -0.6], attendant: [0.85, 0, -0.7], floorLeft: [-2.2, 0, -1.6], floorRight: [2.3, 0, -2.2], manInNeed: [-2.4, 0, 1.2], elders: [0, 0.4, -5.2], door: [0, 0, 6.2], benchLeft: [-5, 0.4, 0], benchRight: [5, 0.4, -1]},
  angles: [
    {id: 'bench', name: 'From the top bench', size: 'WS', angle: 'high',
      why: 'From where a late-comer sits, high on the side: the whole hall is below, the benches full on the far side, the columns, and one person standing alone on the open floor. It shows that every eye is on the reader (Luke 4:20).',
      cam: {pos: [5.5, 2.75, 1.6], target: [-1.2, 0.9, -0.4], fov: 46}, to: {pos: [5.35, 2.7, 1.55], target: [-1.2, 0.9, -0.4], fov: 46}, subject: [0, 0, -0.6], second: [-1.8, 0, 0.6]},
    {id: 'reader', name: 'Low at the centre, looking up', size: 'MS', angle: 'low', fg: true,
      why: 'From the floor beside the carved stone, looking up at the one who stands to read: he is tall in the frame, the columns rise behind him to the dark beams. A low camera gives the words weight ("with authority", Mark 1:22).',
      cam: {pos: [1.0, 0.7, 2.6], target: [0, 1.3, -0.6], fov: 42}, subject: [0, 0, -0.6]},
    {id: 'columns', name: 'Between two columns', size: 'MWS', angle: 'eye', fg: true,
      why: 'From the lowest bench, between two columns: the dark columns frame the sides, the reader and the people nearest him are in the light between them. It is the view of someone in the congregation.',
      cam: {pos: [5.2, 1.35, 1.2], target: [-0.6, 1.15, -0.9], fov: 40}, subject: [0, 0, -0.6], second: [-2.0, 0, -0.3]},
    {id: 'scroll', name: 'The scroll is handed over', size: 'MS', angle: 'eye', fg: true,
      why: 'Close on two people at the middle of the hall: the attendant hands the scroll to the reader, and takes it back (Luke 4:17, 20). Both faces and the hands are in the frame; the benches are soft behind.',
      cam: {pos: [0.3, 1.5, 3.3], target: [0.36, 1.25, -0.7], fov: 36}, subject: [0, 0, -0.6], second: [0.85, 0, -0.7]},
    {id: 'door', name: 'From the door', size: 'WS', angle: 'eye', fg: true,
      why: 'What someone sees who comes in from the bright street: the two lines of columns run away up the frame, the benches are on both sides, the carved stone and the reader are in the middle of the floor.',
      cam: {pos: [0.5, 1.55, 6.9], target: [0, 1.5, -4], fov: 50}, to: {pos: [0.4, 1.55, 6.2], target: [0, 1.5, -4], fov: 50}, subject: [0, 0, -0.6], second: [1.7, 0, -2.4]},
  ],
  facts: [
    {what: 'Jesus stood up to read, was handed the scroll by the attendant, gave it back and sat down to teach; every eye was fixed on him (Luke 4:16-20).', conf: 'A', src: 'Luke 4:16-20'},
    {what: 'Synagogues from before AD 70 (Gamla, Magdala, Masada, Herodium) are one hall with stepped stone benches along the walls, columns, and an open floor in the middle.', conf: 'A', src: 'excavations at Gamla and Magdala (research file 18, card 4)'},
    {what: 'The Gamla hall is about 25 m by 17 m outside. This set is a smaller hall on the same plan: 12 m by 15 m inside.', conf: 'B', src: 'Gamla; our size'},
    {what: 'A carved limestone block about 0.6 m long, with a rosette on top and a seven-branched lampstand on one end, stood in the middle of the Magdala synagogue.', conf: 'A', src: 'the Magdala stone (found 2009)'},
    {what: 'There was no fixed shrine for the scrolls yet: they were kept in a chest and carried in.', conf: 'B', src: 'research file 18, card 4'},
    {what: 'Capernaum built in black basalt. The white limestone synagogue that stands there now is from the fourth or fifth century.', conf: 'A', src: 'excavations at Capernaum'},
    {what: 'Whether a first-century synagogue lies under the white one at Capernaum is argued by scholars; and the Nazareth synagogue has not been found. Both are drawn here on the Gamla plan.', conf: 'C', src: 'research file 18, card 4'},
  ],
  traps: [
    'The white Capernaum synagogue with its carved front (it is three or four centuries later).',
    'A Torah shrine or cupboard on the wall, a raised platform, a pulpit (a chest that is carried in; the reader stands on the floor).',
    'A zodiac or picture mosaic on the floor (those are centuries later).',
    'Pews in rows facing the front (stone benches round the walls, facing the middle).',
    'A women\'s balcony or a screen (there is no evidence for one this early).',
    'The six-pointed star as a symbol (it is medieval). A seven-branched lampstand is right.',
    'A reader at a lectern with a bound book (a scroll held in both hands).',
  ],
  choices: [
    'BASALT OR LIMESTONE? Black basalt for Capernaum and the lake towns (the default); set SYNAGOGUE.options.stone = "limestone" for Nazareth and the hill towns.',
    'The size of the hall is ours; so is the place of the door in the end wall.',
    'The carved stone is copied from Magdala. No one knows that Capernaum or Nazareth had one; it can be left out.',
  ],
};
