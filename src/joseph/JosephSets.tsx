/* Joseph — the sets. A 1st-century Nazareth courtyard house (src/lore/02: Galilean village houses = rubble limestone walls
   plastered with mud, a FLAT roof of beams + brushwood + packed clay with a low parapet, an outside stair to the roof, a low
   doorway, a shared courtyard with a clay bread oven (tabun), a water jar, a tethered donkey). Joseph is a tekton
   (Matthew 13:55): a workbench of heavy planks on trestles, a squared beam, an adze and a bow-saw on the bench.
   Walls have thickness; nothing floats; stacked details ≥ 2 cm apart (no z-fighting). Units: metres, floor y = 0. */
import React from 'react';
import {InkBox, InkCylinder, V3} from '../engine/Stylized3DEnvironment';
import {Boulder} from '../trinity/TrinityNature';
import {CanopyTree, DatePalm, FarRange, MountainRange} from '../engine/NatureKit';

export const WALL = '#BCA683', WALL_D = '#A8916E', MUD = '#8E7658', WOOD = '#6E5238', WOOD_D = '#54402C', WOOD_L = '#8A6A48';
/** where things are (used by the scenes to place people and aim cameras) */
export const YARD = {
  backZ: -3.5, wallH: 2.6, doorX: -0.9, doorW: 0.86, doorH: 1.62,
  sideL: -4.2, sideR: 3.8, gateZ0: -0.6, gateZ1: 0.6,
  bench: [1.0, 0, -1.6] as V3, donkey: [1.7, 0, 0.5] as V3, mat: [-2.9, 0, -3.05] as V3, oven: [-3.3, 0, 0.9] as V3,
};

/** a wall slab with a slight lean of stone courses (painted texture does the rest) */
const Slab: React.FC<{pos: V3; size: V3; color?: string}> = ({pos, size, color = WALL}) => (
  <InkBox pos={pos} size={size} color={color} kind="painted" tex="plaster" />
);

/** the house front: back wall with a LOW DOORWAY (real thickness, a dark interior behind), flat roof with beam ends and a
    parapet, the outside stair rising along the wall to the roof */
const House: React.FC<{doorOpen?: number; lit?: number}> = ({doorOpen = 1, lit = 0}) => {
  const {backZ, wallH, doorX, doorW, doorH, sideL, sideR} = YARD;
  const T = 0.5, zc = backZ - T / 2;
  const xL = sideL, xR = sideR, dl = doorX - doorW / 2, dr = doorX + doorW / 2;
  return (
    <group>
      {/* wall left of the door, right of the door, the lintel band above */}
      <Slab pos={[(xL + dl) / 2, wallH / 2, zc]} size={[dl - xL, wallH, T]} />
      <Slab pos={[(dr + xR) / 2, wallH / 2, zc]} size={[xR - dr, wallH, T]} />
      <Slab pos={[doorX, doorH + (wallH - doorH) / 2, zc]} size={[doorW, wallH - doorH, T]} />
      {/* a timber lintel over the door, sitting proud of the wall */}
      <InkBox pos={[doorX, doorH + 0.07, backZ + 0.04]} size={[doorW + 0.5, 0.14, 0.16]} color={WOOD_D} kind="painted" tex="wood" />
      {/* the dark room behind (a box set back, so the doorway has depth) + a faint lamp glow inside when lit */}
      <InkBox pos={[doorX, doorH / 2, backZ - T - 0.9]} size={[doorW + 1.2, doorH + 0.4, 0.1]} color={lit > 0 ? '#5A3A22' : '#1E1812'} kind="matte" />
      <InkBox pos={[doorX, 0.01, backZ - T / 2 - 0.5]} size={[doorW, 0.02, 1.0]} color="#3A2C20" kind="matte" edge={2} />
      {/* the door leaf, swung open inward against the jamb (thickness 6 cm, pivot at the left jamb) */}
      <group position={[dl + 0.03, 0, backZ - T + 0.05]} rotation={[0, -1.35 * doorOpen, 0]}>
        <InkBox pos={[doorW / 2 - 0.03, doorH / 2 - 0.02, 0]} size={[doorW - 0.08, doorH - 0.06, 0.06]} color={WOOD} kind="painted" tex="wood" edge={3} />
      </group>
      {/* a threshold stone */}
      <InkBox pos={[doorX, 0.05, backZ + 0.12]} size={[doorW + 0.24, 0.1, 0.3]} color="#B8A88A" kind="painted" tex="stone" edge={3} />
      {/* small high window slit */}
      <InkBox pos={[1.9, 2.0, backZ + 0.005]} size={[0.32, 0.42, 0.02]} color="#2E241A" kind="matte" edge={2} />
      {/* its stone sill + lintel and two wooden bars, so it reads as a real opening with depth */}
      <InkBox pos={[1.9, 1.77, backZ + 0.06]} size={[0.44, 0.06, 0.12]} color="#B9A27E" kind="matte" edge={2} />
      <InkBox pos={[1.9, 2.24, backZ + 0.06]} size={[0.44, 0.07, 0.12]} color="#A8916E" kind="matte" edge={2} />
      {[-0.06, 0.06].map((dx, i) => <InkBox key={i} pos={[1.9 + dx, 2.0, backZ + 0.04]} size={[0.03, 0.42, 0.03]} color="#6A4E34" kind="matte" edge={2} />)}
      {/* the flat roof: a thick clay slab, beam ends poking out under it, a low parapet on the edge */}
      <InkBox pos={[(xL + xR) / 2, wallH + 0.11, backZ - 2.0]} size={[xR - xL + 0.2, 0.22, 4.2]} color={MUD} kind="painted" tex="mud" />
      {Array.from({length: 11}).map((_, i) => (
        <InkCylinder key={i} pos={[xL + 0.35 + i * ((xR - xL - 0.7) / 10), wallH - 0.04, backZ + 0.08]} rot={[Math.PI / 2, 0, 0]} r={0.065} h={0.2} seg={8} color={WOOD_D} kind="painted" tex="wood" edge={2} />
      ))}
      <Slab pos={[(xL + xR) / 2, wallH + 0.38, backZ - 0.1]} size={[xR - xL + 0.2, 0.34, 0.24]} color={WALL_D} />
      {/* outside stair: solid stone treads built against the wall, rising to the roof on the right */}
      {Array.from({length: 12}).map((_, i) => {
        const x = 1.0 + i * 0.2, h = 0.215 * (i + 1);
        return <InkBox key={i} pos={[x, h / 2, backZ + 0.36]} size={[0.2, h, 0.72]} color={i % 2 ? WALL_D : WALL} kind="painted" tex="stone" edge={i === 11 ? 4 : 2} />;
      })}
    </group>
  );
};

/** courtyard side walls (rubble stone, ~2 m), the RIGHT wall has the gate (an opening with a swinging plank gate) */
const SideWalls: React.FC<{gate?: number}> = ({gate = 0}) => {
  const {backZ, sideL, sideR, gateZ0, gateZ1} = YARD;
  const H = 2.0, T = 0.45, front = 3.2;
  return (
    <group>
      <Slab pos={[sideL - T / 2, H / 2, (backZ + front) / 2]} size={[T, H, front - backZ]} color={WALL_D} />
      <Slab pos={[sideR + T / 2, H / 2, (backZ + gateZ0) / 2]} size={[T, H, gateZ0 - backZ]} color={WALL_D} />
      <Slab pos={[sideR + T / 2, H / 2, (gateZ1 + front) / 2]} size={[T, H, front - gateZ1]} color={WALL_D} />
      {/* gate posts + a plank gate swinging outward on its back post */}
      <InkBox pos={[sideR + T / 2, H / 2 + 0.05, gateZ0 - 0.06]} size={[T + 0.06, H + 0.1, 0.12]} color={WOOD_D} kind="painted" tex="wood" edge={3} />
      <InkBox pos={[sideR + T / 2, H / 2 + 0.05, gateZ1 + 0.06]} size={[T + 0.06, H + 0.1, 0.12]} color={WOOD_D} kind="painted" tex="wood" edge={3} />
      <group position={[sideR + 0.05, 0, gateZ0]} rotation={[0, 1.5 * gate, 0]}>
        <InkBox pos={[0, 0.85, (gateZ1 - gateZ0) / 2]} size={[0.07, 1.6, gateZ1 - gateZ0 - 0.04]} color={WOOD} kind="painted" tex="wood" edge={3} />
      </group>
      {/* coping stones on top of the walls */}
      <InkBox pos={[sideL - T / 2, H + 0.06, (backZ + front) / 2]} size={[T + 0.08, 0.12, front - backZ]} color="#C8B696" kind="painted" tex="stone" edge={2} />
    </group>
  );
};

/** the carpenter's bench: two trestles, a thick plank top, a squared beam, an adze and a bow-saw lying ON the top */
export const Workbench: React.FC<{pos: V3; adze?: boolean}> = ({pos, adze = true}) => (
  <group position={pos}>
    <InkBox pos={[0, 0.72, 0]} size={[1.9, 0.1, 0.56]} color={WOOD_L} kind="painted" tex="wood" />
    {[-0.72, 0.72].map((x) => (
      <group key={x}>
        <InkBox pos={[x - 0.14, 0.34, 0]} rot={[0, 0, 0.18]} size={[0.08, 0.72, 0.08]} color={WOOD_D} kind="painted" tex="wood" edge={3} />
        <InkBox pos={[x + 0.14, 0.34, 0]} rot={[0, 0, -0.18]} size={[0.08, 0.72, 0.08]} color={WOOD_D} kind="painted" tex="wood" edge={3} />
        <InkBox pos={[x, 0.62, 0]} size={[0.42, 0.08, 0.5]} color={WOOD_D} kind="painted" tex="wood" edge={3} />
      </group>
    ))}
    {/* the squared beam being dressed (shavings at its end) */}
    <InkBox pos={[-0.1, 0.85, -0.08]} size={[1.6, 0.16, 0.16]} color="#B08A5E" kind="painted" tex="wood" />
    {Array.from({length: 6}).map((_, i) => (
      <InkBox key={i} pos={[0.55 + (i % 3) * 0.07, 0.79, 0.1 + Math.floor(i / 3) * 0.06]} rot={[0, i * 0.7, 0.3]} size={[0.06, 0.012, 0.025]} color="#D8B888" kind="matte" edge={1} />
    ))}
    {/* the adze: a curved iron blade at right angles to a short haft (lies flat on the plank) */}
    {adze && <group position={[0.55, 0.79, 0.14]} rotation={[0, 0.5, 0]}>
      <InkBox pos={[0, 0, 0]} size={[0.38, 0.035, 0.035]} color={WOOD_D} kind="painted" tex="wood" edge={2} />
      <InkBox pos={[0.2, 0, 0.05]} size={[0.04, 0.03, 0.13]} color="#5E5A56" kind="matte" edge={2} />
    </group>}
    {/* a bow-saw hung on the wall side of the bench */}
    <InkBox pos={[-0.6, 0.79, 0.16]} size={[0.5, 0.02, 0.05]} color="#6A6460" kind="matte" edge={2} />
  </group>
);

/** a clay bread oven (tabun): a squat dome with a mouth and a lid, ash at its foot */
const Oven: React.FC<{pos: V3}> = ({pos}) => (
  <group position={pos}>
    <InkCylinder pos={[0, 0.36, 0]} r={0.55} rTop={0.3} h={0.72} seg={16} color="#A6744C" kind="painted" tex="mud" />
    <InkCylinder pos={[0, 0.78, 0]} r={0.2} rTop={0.16} h={0.12} seg={12} color="#8A5E3C" kind="painted" tex="mud" />
    <InkBox pos={[0.06, 0.02, 0.6]} size={[0.5, 0.02, 0.3]} color="#4A4440" kind="matte" edge={1} />
  </group>
);

/** water jars by the door */
const Jars: React.FC<{pos: V3}> = ({pos}) => (
  <group position={pos}>
    <InkCylinder pos={[0, 0.3, 0]} r={0.2} rTop={0.13} h={0.6} seg={14} color="#B07A50" kind="painted" tex="plaster" />
    <InkCylinder pos={[0.38, 0.22, 0.08]} r={0.15} rTop={0.1} h={0.44} seg={12} color="#9E6C46" kind="painted" tex="plaster" />
  </group>
);

/** the sleeping place under the wall: a reed mat on the floor and a rolled wool blanket */
const Mat: React.FC<{pos: V3}> = ({pos}) => (
  <group position={pos}>
    <InkBox pos={[0, 0.02, 0.35]} size={[1.9, 0.03, 0.85]} color="#B8A06A" kind="painted" tex="sand" edge={2} />
    <InkCylinder pos={[-0.75, 0.12, 0.35]} rot={[Math.PI / 2, 0, 0]} r={0.1} h={0.75} seg={12} color="#7A5A44" kind="painted" tex="plaster" edge={2} />
  </group>
);

/** a tether post */
const Post: React.FC<{pos: V3}> = ({pos}) => (
  <InkCylinder pos={[pos[0], 0.55, pos[2]]} r={0.06} h={1.1} seg={8} color={WOOD_D} kind="painted" tex="wood" edge={3} />
);

/** Nazareth beyond the walls: neighbours' flat roofs stepping down the hillside, the Galilean hills, olives */
const Beyond: React.FC<{t: number; egypt?: boolean}> = ({t, egypt}) => (
  <group>
    {[[-8, -9, 2.6, 4], [-3.5, -12, 2.2, 3.6], [1.8, -11, 2.4, 3.2], [6.5, -9.5, 2.8, 4.2], [10, -13, 2.2, 3.6], [-12, -14, 2.4, 3.8]].map(([x, z, h, w], i) => (
      <group key={i}>
        <InkBox pos={[x, h / 2 - 0.6, z]} size={[w, h + 1.2, 3]} color={i % 2 ? WALL : WALL_D} kind="painted" tex="plaster" />
        <InkBox pos={[x, h + 0.1, z]} size={[w + 0.15, 0.2, 3.1]} color={MUD} kind="painted" tex="mud" edge={2} />
      </group>
    ))}
    {egypt ? <>
      {/* Egypt (Matthew 2:14): date palms over the mud-brick walls, no olives */}
      <DatePalm pos={[-6.2, 0, -2.2]} s={1.0} seed={51} t={t} h={5.6} lean={0.2} />
      <DatePalm pos={[6.2, 0, -5.4]} s={1.1} seed={52} t={t} h={6.2} lean={-0.25} />
      <DatePalm pos={[-9.5, -0.3, -9.5]} s={1.0} seed={53} t={t} h={5.0} />
    </> : <>
      <CanopyTree pos={[-6.4, 0, -1.8]} s={1.15} seed={31} kind="olive" t={t} />
      <CanopyTree pos={[6.0, 0, -4.8]} s={1.0} seed={32} kind="olive" t={t} />
      <CanopyTree pos={[8.4, -0.3, -10]} s={1.2} seed={33} kind="cypress" t={t} />
      <CanopyTree pos={[-10, -0.4, -9]} s={1.0} seed={34} kind="olive" t={t} />
    </>}
    {!egypt && <MountainRange z={-48} x0={-80} x1={80} depth={26} base={-1.5} amp={9} seed={17} low="#6E7A52" mid="#8A8468" high="#B8AE96" />}
    <FarRange z={-75} amp={7} seed={18} color="#8C8C86" haze="#B8B8B0" />
    <Boulder pos={[3.3, 0.05, 2.6]} r={0.3} color="#A89C84" seed={41} />
    <Boulder pos={[-3.8, 0.04, 2.4]} r={0.22} color="#A2967E" seed={42} />
  </group>
);

export const NazarethYard: React.FC<{t: number; gate?: number; doorOpen?: number; lit?: number; bench?: boolean; egypt?: boolean}> = ({t, gate = 0, doorOpen = 1, lit = 0, bench = true, egypt}) => (
  <group>
    {/* packed-earth courtyard */}
    <InkBox pos={[0, -0.05, -1]} size={[30, 0.1, 30]} color="#9C8464" kind="painted" tex="mud" edge={1} />
    <House doorOpen={doorOpen} lit={lit} />
    <SideWalls gate={gate} />
    {bench && <Workbench pos={YARD.bench} />}
    <Oven pos={YARD.oven} />
    <Jars pos={[YARD.doorX - 0.95, 0, YARD.backZ + 0.35]} />
    <Mat pos={YARD.mat} />
    {/* a small stone ledge built out of the wall beside the sleeping place — the night lamp stands on it */}
    <InkBox pos={[YARD.mat[0] + 0.65, 0.56, YARD.backZ + 0.13]} size={[0.36, 0.07, 0.26]} color="#B8A88A" kind="painted" tex="stone" edge={3} />
    <InkBox pos={[YARD.mat[0] + 0.65, 0.27, YARD.backZ + 0.08]} size={[0.26, 0.52, 0.16]} color={WALL_D} kind="painted" tex="stone" edge={2} />
    <Post pos={[YARD.donkey[0] - 0.95, 0, YARD.donkey[2] - 0.2]} />
    <Beyond t={t} egypt={egypt} />
  </group>
);
