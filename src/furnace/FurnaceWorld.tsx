/* THE PLACE of "The fire burned one thing" as ONE stylized 3D world (metres; y = 0 is the ground). Cards: docs/furnace/cards.md.
   The plain of Dura, outside Babylon, a bright late morning (Dan 3:1). Everything every shot needs stands in this one
   world, so the geography never changes between shots:
     - the FURNACE: a great brick kiln. Its front wall is the plane z = 0, its one arched MOUTH is centred on x = 0 and
       opens to the ground (the floor inside is lower: "they fell down", Dan 3:23). The king looks in through the same
       mouth and they walk out of it (3:24-26).
     - the KING'S DAIS: +z, facing the mouth from 17 m (a throne under a purple awning).
     - the GOLD STATUE: 60 cubits by 6 (about 27 m by 2.7 m, Dan 3:1), behind and to one side of the dais.
     - far off: the walls of Babylon and its temple tower, date palms. Babylonia is FLAT: no hills.
   2D people are painted OVER the 3D set, so nothing here is something a person stands behind. The FIRE is 2D art that
   FurnaceArt.tsx holds in this world (it is never part of the 3D set). */
import React from 'react';
import {InkBox, InkCylinder, V3} from '../engine/Stylized3DEnvironment';
import {Col, FlatBox, Ground, Heap, Paving, SmokeColumn, Wall} from '../engine/sets/Kit';
import {DatePalm} from '../engine/NatureKit';

export const BRICK = '#B06E44', BRICK_D = '#8A4E2E', BRICK_J = '#6A3A20', CLAY = '#D2B488', GOLD3 = '#E9B93A';
/** the furnace mouth: centre x, half width, where the round head springs from, total height (metres); front face z = 0 */
export const MOUTH = {x: 0, half: 1.2, spring: 1.7, h: 2.9};
export const FURN = {half: 4.6, h: 5.6, depth: 7.5};
export const DAIS = {z: 17, y: 0.8, eyes: [0, 0.8 + 1.5, 17.2] as V3, seat: [0, 0.8, 17.2] as V3};
export const STATUE = {pos: [-15, 0, 64] as V3, h: 27};

const joints = {course: 0.24, block: 0.56, color: BRICK_J, opacity: 0.6, w: 0.02};

/** the gold image: a stepped stone base, a tall narrow figure of gold (a king-like form with a tall crown), 27 m in all */
export const GoldStatue: React.FC<{pos?: V3}> = ({pos = STATUE.pos}) => {
  const [x, , z] = pos;
  return (
    <group>
      <InkBox pos={[x, 1.2, z]} size={[9, 2.4, 9]} color="#C9B48E" kind="painted" tex="stone" />
      <InkBox pos={[x, 3.2, z]} size={[6.4, 1.6, 6.4]} color="#BFA982" kind="painted" tex="stone" />
      {/* (pass 2) the figure FACES the plain (-z: the crowd and the furnace): before, its beard and bent arm were on the far
          side, so every shot saw its back and it read as a pillar. A long round robe that widens to the hem, a belt, the
          chest and shoulders, two arms (one at the side, one bent across the waist), a head with a long squared beard,
          the tall cap of a Babylonian king. */}
      <InkCylinder pos={[x, 9.9, z]} r={1.85} rTop={1.3} h={11.8} seg={18} color={GOLD3} kind="toon" />
      <InkCylinder pos={[x, 4.5, z]} r={1.98} rTop={1.9} h={1.0} seg={18} color="#D9A82E" kind="toon" />
      <InkCylinder pos={[x, 15.6, z]} r={1.42} rTop={1.42} h={0.7} seg={18} color="#C9982A" kind="toon" />
      <InkCylinder pos={[x, 17.3, z]} r={1.38} rTop={1.75} h={2.8} seg={18} color={GOLD3} kind="toon" />
      <InkBox pos={[x, 18.75, z]} size={[4.5, 1.1, 2.1]} color={GOLD3} kind="toon" />
      <InkCylinder pos={[x - 2.3, 15.4, z]} r={0.5} rTop={0.58} h={6.2} seg={12} color="#D9A82E" kind="toon" />
      <InkCylinder pos={[x + 2.3, 16.7, z]} r={0.52} rTop={0.58} h={3.6} seg={12} color="#D9A82E" kind="toon" />
      <InkBox pos={[x + 1.25, 15.2, z - 1.2]} size={[2.5, 0.8, 0.8]} color="#D9A82E" kind="toon" />
      {/* the neck, the head, the long squared beard down the chest, the ears of hair at the sides, the tall cap */}
      <InkCylinder pos={[x, 19.6, z]} r={0.7} h={0.8} color="#D9A82E" kind="toon" />
      <InkCylinder pos={[x, 21.2, z]} r={1.3} rTop={1.22} h={2.6} seg={18} color={GOLD3} kind="toon" />
      <InkBox pos={[x, 19.3, z - 1.02]} size={[1.7, 2.7, 0.7]} color="#C9982A" kind="toon" />
      <InkBox pos={[x, 20.6, z + 0.25]} size={[3.0, 2.2, 1.5]} color="#C9982A" kind="toon" />
      <InkBox pos={[x, 21.6, z - 1.3]} size={[0.34, 0.9, 0.3]} color="#D9A82E" kind="toon" />
      <InkCylinder pos={[x, 23.9, z]} r={1.36} rTop={1.02} h={2.8} seg={18} color="#F2CE5A" kind="toon" />
      <InkCylinder pos={[x, 22.75, z]} r={1.46} rTop={1.46} h={0.5} seg={18} color="#D9A82E" kind="toon" />
      <InkCylinder pos={[x, 25.85, z]} r={0.42} rTop={0.06} h={1.2} seg={12} color="#F2CE5A" kind="toon" />
    </group>
  );
};

/** the king's dais: a low brick platform with three steps toward the furnace, a throne, a purple awning on four poles */
export const KingDais: React.FC = () => {
  const z = DAIS.z, y = DAIS.y;
  return (
    <group>
      <InkBox pos={[0, y / 2, z + 0.6]} size={[6.4, y, 4.6]} color="#C8A476" kind="painted" tex="brick" />
      {[0, 1, 2].map((i) => <InkBox key={i} pos={[0, (y / 4) * (i + 0.5), z - 1.95 - (2 - i) * 0.36]} size={[3.4, (y / 4) * (i + 1) * 0.999, 0.36]} color="#BE9A6C" kind="painted" tex="brick" />)}
      {/* a carpet up the middle */}
      <FlatBox pos={[0, y + 0.012, z + 0.3]} size={[1.9, 0.02, 3.6]} color="#8A2E3A" />
      {/* the throne: seat, high back, two arm rests, a footstool */}
      <InkBox pos={[0, y + 0.3, z + 1.35]} size={[1.25, 0.6, 1.0]} color="#D9A82E" kind="toon" />
      <InkBox pos={[0, y + 1.25, z + 1.9]} size={[1.35, 2.5, 0.2]} color="#C9982A" kind="toon" />
      {/* (pass 2) the back is upholstered: a wine-red panel inside the gold frame with a row of gold studs under the top
          rail (a close shot of the seated king was one flat olive card) */}
      <InkBox pos={[0, y + 1.52, z + 1.775]} size={[1.07, 1.72, 0.03]} color="#7A2A3C" kind="matte" />
      {[-0.72, 0.72].map((x) => <InkBox key={x} pos={[x, y + 0.62, z + 1.35]} size={[0.16, 0.34, 1.0]} color="#C9982A" kind="toon" />)}
      <InkBox pos={[0, y + 0.1, z + 0.55]} size={[0.8, 0.2, 0.45]} color="#7A2E3A" kind="matte" />
      {/* the awning */}
      {[[-2.9, z - 1.2], [2.9, z - 1.2], [-2.9, z + 2.6], [2.9, z + 2.6]].map(([x, zz], i) => <Col key={i} pos={[x, y, zz]} h={3.9} r={0.09} order="plain" color="#6A4A2A" tex="wood" drums={false} />)}
      <InkBox pos={[0, y + 4.0, z + 0.7]} size={[6.5, 0.14, 4.5]} color="#5A2466" kind="matte" />
      <FlatBox pos={[0, y + 3.8, z - 1.56]} size={[6.5, 0.34, 0.04]} color="#D8A83A" />
      {/* two standards beside the dais */}
      {[-4.3, 4.3].map((x) => (
        <group key={x}>
          <InkCylinder pos={[x, 2.6, z - 0.6]} r={0.06} h={5.2} color="#5A3E22" kind="matte" />
          <InkBox pos={[x + 0.5 * Math.sign(x), 4.5, z - 0.6]} size={[0.9, 1.3, 0.04]} color="#8A2E2A" kind="matte" />
          <InkCylinder pos={[x, 5.3, z - 0.6]} r={0.2} h={0.08} rot={[Math.PI / 2, 0, 0]} color="#D8A83A" kind="toon" />
        </group>
      ))}
    </group>
  );
};

/** The furnace. `heat` 0 = an ordinary firing, 1 = seven times hotter (the brick round the mouth goes paler and scorched). */
export const Furnace: React.FC<{t: number; heat?: number; smoke?: boolean}> = ({t, heat = 0, smoke = true}) => {
  const F = FURN, M = MOUTH, wall = heat > 0.5 ? '#B8744A' : BRICK;
  return (
    <group>
      {/* the front wall with its arched mouth (0.6 m thick, z = -0.6 .. 0: the inside of the arch shows) */}
      <Wall a={[-F.half, -0.3]} b={[F.half, -0.3]} h={F.h} t={0.6} color={wall} tex="brick" noClouds joints={joints} seed={7}
        openings={[{at: F.half + M.x, w: M.half * 2, h: M.h, arch: true}]} />
      <Wall a={[-F.half, -0.5]} b={[-F.half, -F.depth]} h={F.h} t={1.0} color={BRICK} tex="brick" noClouds joints={joints} seed={8} />
      <Wall a={[F.half, -0.5]} b={[F.half, -F.depth]} h={F.h} t={1.0} color={BRICK} tex="brick" noClouds joints={joints} seed={9} />
      <Wall a={[-F.half, -F.depth]} b={[F.half, -F.depth]} h={F.h} t={1.0} color={BRICK_D} tex="brick" noClouds seed={10} />
      {/* the dark inside (a card deep in the kiln, so the mouth is never a hole to the sky) */}
      <FlatBox pos={[0, 2.2, -6.9]} size={[F.half * 2 - 1, 4.6, 0.1]} color="#2A130A" />
      <FlatBox pos={[0, 0.012, -3.7]} size={[F.half * 2 - 1, 0.02, 6.2]} color="#3A1A0C" />
      {/* two piers that stand forward of the wall, a corbelled top course, a plinth */}
      {[-2.25, 2.25].map((x) => <InkBox key={x} pos={[x, F.h / 2 + 0.15, 0.3]} size={[0.9, F.h + 0.3, 0.6]} color={BRICK_D} kind="painted" tex="brick" />)}
      <InkBox pos={[0, F.h + 0.22, -0.35]} size={[F.half * 2 + 0.8, 0.44, 1.7]} color={BRICK_D} kind="painted" tex="brick" />
      {[-3.6, 3.6].map((x) => <InkBox key={x} pos={[x, 0.2, 0.22]} size={[1.8, 0.4, 0.44]} color={BRICK_D} kind="painted" tex="brick" />)}
      {/* the stokers' steps up the left side, to the open top */}
      {Array.from({length: 12}, (_, i) => <InkBox key={i} pos={[-F.half - 0.95, (i + 1) * 0.225, -0.9 - i * 0.5]} size={[1.5, (i + 1) * 0.45, 0.5]} color="#BE8A5E" kind="painted" tex="brick" edge={2} />)}
      {/* fuel: a heap of charcoal, a stack of logs, brushwood */}
      <Heap pos={[5.9, 0, 1.6]} r={1.15} h={0.75} color="#2E2620" seed={3} />
      <Heap pos={[6.9, 0, 3.0]} r={0.8} h={0.5} color="#3A2E24" seed={5} />
      {[0, 1, 2, 3, 4, 5].map((i) => <InkCylinder key={i} pos={[-6.4 + (i % 3) * 0.34, 0.17 + Math.floor(i / 3) * 0.3, 2.6]} rot={[Math.PI / 2, 0, 0]} r={0.16} h={1.8} seg={10} color={i % 2 ? '#7A5230' : '#8A5E38'} kind="painted" tex="wood" />)}
      {smoke && <SmokeColumn pos={[0.4, F.h + 0.3, -3.6]} t={t} h={22} r={1.9 + heat} color={heat > 0.5 ? '#5E5650' : '#7E766E'} lean={5} amt={0.42 + 0.2 * heat} />}
    </group>
  );
};

/** the whole plain: ground, the brick yard, the furnace, the dais, the statue, far Babylon, palms */
export const Dura: React.FC<{t: number; heat?: number; smoke?: boolean; dais?: boolean; statue?: boolean; /** false = no palms (a shot where one would stand behind a head) */ palms?: boolean; children?: React.ReactNode}> = ({t, heat = 0, smoke = true, dais = true, statue = true, palms = true, children}) => (
  <group>
    <Ground x0={-160} x1={160} z0={-240} z1={170} color={CLAY} tex="sand" noClouds />
    <Paving x0={-9} x1={9} z0={0} z1={8.5} size={[0.9, 0.6]} color="#C49A6C" tex="brick" seed={2} noClouds />
    <Furnace t={t} heat={heat} smoke={smoke} />
    {dais && <KingDais />}
    {statue && <GoldStatue />}
    {/* far Babylon behind the furnace: the city wall with towers, the temple tower (stepped), all in haze */}
    <FlatBox pos={[10, 6, -200]} size={[330, 12, 1]} color="#D8C5A2" />
    {Array.from({length: 13}, (_, i) => <FlatBox key={i} pos={[-140 + i * 25, 8, -199]} size={[7, 16, 1]} color="#D2BE9A" />)}
    {[[52, 12, 0], [38, 12, 12], [26, 11, 24], [15, 10, 35], [7, 8, 45]].map(([w, h, y], i) => <FlatBox key={`z${i}`} pos={[58, y + h / 2, -190 + i * 0.5]} size={[w, h, 1]} color={i % 2 ? '#CDB48C' : '#D6BE98'} />)}
    {/* the far side (behind the dais): a low line of the canal bank and palms */}
    <FlatBox pos={[0, 2, 160]} size={[330, 4, 1]} color="#CDBE9E" />
    {palms && [[-13, -22, 8], [-19, -30, 9], [12, -26, 8.4], [17, -18, 7.6], [-26, -52, 9], [25, -60, 8.6], [-9, 38, 8], [9, 44, 9], [-22, 30, 8.4], [21, 34, 8.2], [15, 58, 9], [-30, 78, 9.4], [3, 92, 8.6]]
      .map(([x, z, h], i) => <DatePalm key={`p${i}`} pos={[x, 0, z]} seed={i + 11} t={t} h={h} />)}
    {children}
  </group>
);
