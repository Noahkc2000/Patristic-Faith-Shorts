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
const House: React.FC<{doorOpen?: number; lit?: number; seamless?: boolean; beamSeg?: number}> = ({doorOpen = 1, lit = 0, seamless = false, beamSeg = 8}) => {
  const {backZ, wallH, doorX, doorW, doorH, sideL, sideR} = YARD;
  const T = 0.5, zc = backZ - T / 2;
  const xL = sideL, xR = sideR, dl = doorX - doorW / 2, dr = doorX + doorW / 2;
  return (
    <group>
      {/* wall left of the door, right of the door, the lintel band above.
          `seamless` (opt-in, Forgive v5): one full-width upper band, so no ink seam runs up from the door jambs to the roof
          (that line landed on a head like a string); the only joint is hidden behind the timber lintel */}
      {seamless ? (
        <>
          <Slab pos={[(xL + dl) / 2, doorH / 2, zc]} size={[dl - xL, doorH, T]} />
          <Slab pos={[(dr + xR) / 2, doorH / 2, zc]} size={[xR - dr, doorH, T]} />
          <Slab pos={[(xL + xR) / 2, doorH + (wallH - doorH) / 2, zc]} size={[xR - xL, wallH - doorH, T]} />
        </>
      ) : (
        <>
          <Slab pos={[(xL + dl) / 2, wallH / 2, zc]} size={[dl - xL, wallH, T]} />
          <Slab pos={[(dr + xR) / 2, wallH / 2, zc]} size={[xR - dr, wallH, T]} />
          <Slab pos={[doorX, doorH + (wallH - doorH) / 2, zc]} size={[doorW, wallH - doorH, T]} />
        </>
      )}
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
        <InkCylinder key={i} pos={[xL + 0.35 + i * ((xR - xL - 0.7) / 10), wallH - 0.04, backZ + 0.08]} rot={[Math.PI / 2, 0, 0]} r={0.065} h={0.2} seg={beamSeg} color={WOOD_D} kind="painted" tex="wood" edge={2} />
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
export const Workbench: React.FC<{pos: V3; adze?: boolean; k?: number}> = ({pos, adze = true, k = 1}) => (
  // k: height scale. The rig's shoulders sit at ~1.0 m (big storybook head), so a real 0.8 m bench reaches its shoulders and
  // the arms fold up; working shots use k ≈ 0.74 (beam top ≈ 0.69 m ≈ 130 rig units below the shoulder, like a real bench
  // under a real man's hands). Default 1 = unchanged.
  <group position={pos} scale={[1, k, 1]}>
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
const Beyond: React.FC<{t: number; egypt?: boolean; lakeside?: boolean}> = ({t, egypt, lakeside}) => (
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
      {lakeside ? <DatePalm pos={[-8.6, 0, -6.2]} s={1.05} seed={52} t={t} h={6.0} lean={0.22} /> : <CanopyTree pos={[6.0, 0, -4.8]} s={1.0} seed={32} kind="olive" t={t} />}
      <CanopyTree pos={[8.4, -0.3, -10]} s={1.2} seed={33} kind="cypress" t={t} />
      <CanopyTree pos={[-10, -0.4, -9]} s={1.0} seed={34} kind="olive" t={t} />
    </>}
    {!egypt && <MountainRange z={-48} x0={-80} x1={80} depth={26} base={-1.5} amp={9} seed={17} low="#6E7A52" mid="#8A8468" high="#B8AE96" />}
    <FarRange z={-75} amp={7} seed={18} color="#8C8C86" haze="#B8B8B0" />
    <Boulder pos={[4.4, 0.05, 2.2]} r={0.3} color="#A89C84" seed={41} />
    <Boulder pos={[-3.8, 0.04, 2.4]} r={0.22} color="#A2967E" seed={42} />
  </group>
);

export const NazarethYard: React.FC<{t: number; gate?: number; doorOpen?: number; lit?: number; bench?: boolean; egypt?: boolean; seamless?: boolean; /** opt-in (unforgivable): false = no donkey tether post */ post?: boolean; /** opt-in (unforgivable v2): the near olive behind the east wall becomes a date palm (lakeside Capernaum) */ lakeside?: boolean; /** opt-in (cana): false = no small store jars, sleeping mat or lamp ledge (the wall is left free for other things) */ clutter?: boolean; /** opt-in (cana v5): sides of the roof beam ends (default 8; 18 = round logs: the eight-sided ends read as iron bolts in close shots) */ beamSeg?: number}> = ({t, gate = 0, doorOpen = 1, lit = 0, bench = true, egypt, seamless, post = true, lakeside, clutter = true, beamSeg = 8}) => (
  <group>
    {/* packed-earth courtyard */}
    <InkBox pos={[0, -0.05, -1]} size={[30, 0.1, 30]} color="#9C8464" kind="painted" tex="mud" edge={1} />
    <House doorOpen={doorOpen} lit={lit} seamless={seamless} beamSeg={beamSeg} />
    <SideWalls gate={gate} />
    {bench && <Workbench pos={YARD.bench} />}
    <Oven pos={YARD.oven} />
    {clutter && <Jars pos={[YARD.doorX - 0.95, 0, YARD.backZ + 0.35]} />}
    {clutter && <Mat pos={YARD.mat} />}
    {/* a small stone ledge built out of the wall beside the sleeping place — the night lamp stands on it */}
    {clutter && <InkBox pos={[YARD.mat[0] + 0.65, 0.56, YARD.backZ + 0.13]} size={[0.36, 0.07, 0.26]} color="#B8A88A" kind="painted" tex="stone" edge={3} />}
    {clutter && <InkBox pos={[YARD.mat[0] + 0.65, 0.27, YARD.backZ + 0.08]} size={[0.26, 0.52, 0.16]} color={WALL_D} kind="painted" tex="stone" edge={2} />}
    {post && <Post pos={[YARD.donkey[0] - 0.95, 0, YARD.donkey[2] - 0.2]} />}
    <Beyond t={t} egypt={egypt} lakeside={lakeside} />
  </group>
);

/* =====================================================================================================================
   THE HOUSE INSIDE (owner 2026-12-10: "have Joseph sleeping in a spot where he would realistically sleep and not outside").
   A 1st-century Galilean house was one main room: the family slept on reed mats on the packed-earth floor along the wall,
   the clay lamp burned in a WALL NICHE, stores stood in big jars, bedding was rolled up by day, cloaks hung on pegs, a small
   high window with bars let air in, the door opened onto the courtyard; ceiling = wooden beams under brushwood + clay
   (src/lore/02). In Egypt (Matthew 2:14) the same kind of room in mud brick with a palm-log ceiling.
   Room coordinates: floor y = 0, back wall inner face z = ROOM.backZ, side walls x = ±ROOM.halfW, open toward +z (camera).
   ===================================================================================================================== */
export const ROOM = {backZ: -1.8, halfW: 2.7, h: 2.5, niche: [0.25, 0.78, -1.8] as V3, door: [2.7, 0, 0.1] as V3};
const BRICK = '#A87A52', BRICK_D = '#946A46';
export const HouseRoom: React.FC<{t: number; egypt?: boolean; dawn?: number; backDoor?: number}> = ({t, egypt = false, dawn = 0, backDoor}) => {
  const {backZ, halfW, h, niche} = ROOM;
  const wall = egypt ? BRICK : WALL, wallD = egypt ? BRICK_D : WALL_D, tex: 'brick' | 'plaster' = egypt ? 'brick' : 'plaster';
  const T = 0.3;
  return (
    <group>
      {/* packed-earth floor */}
      <InkBox pos={[0, -0.05, 0]} size={[halfW * 2 + 1, 0.1, 8]} color={egypt ? '#9A7650' : '#8E765A'} kind="painted" tex="mud" edge={1} />
      {/* back wall, with the lamp niche cut INTO it (a recess: the wall is built around a dark box set back 18 cm) */}
      <InkBox pos={[(-halfW + niche[0] - 0.2) / 2, h / 2, backZ - T / 2]} size={[niche[0] - 0.2 + halfW, h, T]} color={wall} kind="painted" tex={tex} />
      {backDoor === undefined ? <InkBox pos={[(niche[0] + 0.2 + halfW) / 2, h / 2, backZ - T / 2]} size={[halfW - niche[0] - 0.2, h, T]} color={wall} kind="painted" tex={tex} /> : <>
        {/* a doorway OUT through the back wall (thick jambs, a timber lintel): the night outside, a palm, the way home */}
        <InkBox pos={[(niche[0] + 0.2 + backDoor - 0.42) / 2, h / 2, backZ - T / 2]} size={[backDoor - 0.42 - niche[0] - 0.2, h, T]} color={wall} kind="painted" tex={tex} />
        <InkBox pos={[(backDoor + 0.42 + halfW) / 2, h / 2, backZ - T / 2]} size={[halfW - backDoor - 0.42, h, T]} color={wall} kind="painted" tex={tex} />
        <InkBox pos={[backDoor, (1.62 + h) / 2, backZ - T / 2]} size={[0.84, h - 1.62, T]} color={wall} kind="painted" tex={tex} />
        <InkBox pos={[backDoor, 1.68, backZ + 0.03]} size={[1.2, 0.12, 0.14]} color={WOOD_D} kind="painted" tex="wood" edge={3} />
        <InkBox pos={[backDoor, 0.04, backZ - T / 2]} size={[0.84, 0.08, T + 0.04]} color={wallD} kind="painted" tex="stone" edge={3} />
        <InkBox pos={[backDoor, -0.04, backZ - 3]} size={[6, 0.08, 5.6]} color={dawn > 0.5 ? '#B89A6A' : '#4A4E62'} kind="painted" tex="sand" edge={1} />
        <InkBox pos={[backDoor - 2.2, 1.1, backZ - 4.2]} size={[2.6, 2.2, 1.6]} color={dawn > 0.5 ? BRICK : '#5A5068'} kind="painted" tex="brick" />
        <DatePalm pos={[backDoor + 0.9, 0, backZ - 3.4]} s={0.9} seed={57} t={t} h={4.8} lean={-0.15} />
      </>}
      <InkBox pos={[niche[0], (niche[1] - 0.04) / 2, backZ - T / 2]} size={[0.4, niche[1] - 0.04, T]} color={wall} kind="painted" tex={tex} />
      <InkBox pos={[niche[0], (niche[1] + 0.36 + h) / 2, backZ - T / 2]} size={[0.4, h - niche[1] - 0.36, T]} color={wall} kind="painted" tex={tex} />
      <InkBox pos={[niche[0], niche[1] + 0.16, backZ - T + 0.02]} size={[0.4, 0.4, 0.04]} color="#3A2A1C" kind="matte" edge={2} />
      <InkBox pos={[niche[0], niche[1] - 0.02, backZ - 0.11]} size={[0.44, 0.04, 0.22]} color={wallD} kind="painted" tex="stone" edge={3} />
      {/* side walls */}
      <InkBox pos={[-halfW - T / 2, h / 2, backZ + 3]} size={[T, h, 6.2]} color={wallD} kind="painted" tex={tex} />
      {/* right wall with the doorway out to the courtyard (thick jambs, a lintel; the yard beyond is moon/dawn-lit) */}
      <InkBox pos={[halfW + T / 2, h / 2, (backZ + ROOM.door[2] - 0.45) / 2]} size={[T, h, ROOM.door[2] - 0.45 - backZ]} color={wallD} kind="painted" tex={tex} />
      <InkBox pos={[halfW + T / 2, h / 2, (ROOM.door[2] + 0.45 + 4.4) / 2]} size={[T, h, 4.4 - ROOM.door[2] - 0.45]} color={wallD} kind="painted" tex={tex} />
      <InkBox pos={[halfW + T / 2, (1.6 + h) / 2, ROOM.door[2]]} size={[T, h - 1.6, 0.9]} color={wallD} kind="painted" tex={tex} />
      <InkBox pos={[halfW + 0.04, 1.66, ROOM.door[2]]} size={[0.16, 0.12, 1.3]} color={WOOD_D} kind="painted" tex="wood" edge={3} />
      <InkBox pos={[halfW + 1.2, 0.8, ROOM.door[2]]} size={[0.05, 1.8, 2.2]} color={dawn > 0.5 ? '#E8C898' : '#4A5878'} kind="matte" edge={0} />
      {/* ceiling: beams across the room, brushwood + clay laid over them */}
      <InkBox pos={[0, h + 0.14, backZ + 2.5]} size={[halfW * 2 + 0.6, 0.18, 5.4]} color={egypt ? '#6E5A3E' : '#5E4A36'} kind="painted" tex={egypt ? 'roof' : 'mud'} />
      {Array.from({length: 7}).map((_, i) => (
        <InkCylinder key={i} pos={[0, h, backZ + 0.3 + i * 0.62]} rot={[0, 0, Math.PI / 2]} r={egypt ? 0.09 : 0.075} h={halfW * 2 + 0.3} seg={8} color={egypt ? '#7A5E3E' : WOOD_D} kind="painted" tex="wood" edge={2} />
      ))}
      {/* the small high window (bars, a sill), moonlight or dawn coming through */}
      <InkBox pos={[-1.75, 1.95, backZ - T / 2]} size={[0.36, 0.4, T + 0.02]} color={dawn > 0.5 ? '#E8C08A' : '#3A4868'} kind="matte" edge={2} />
      <InkBox pos={[-1.75, 1.72, backZ + 0.04]} size={[0.5, 0.06, 0.12]} color={wallD} kind="painted" tex="stone" edge={2} />
      {[-0.07, 0.07].map((dx, i) => <InkBox key={i} pos={[-1.75 + dx, 1.95, backZ + 0.02]} size={[0.03, 0.4, 0.03]} color="#5A4230" kind="matte" edge={2} />)}
      {/* a peg with a hanging cloak and a goatskin water bag (moved clear of the doorway when there is one) */}
      {(() => { const px = backDoor !== undefined ? 1.95 : 1.25; return <>
        <InkCylinder pos={[px, 1.62, backZ + 0.06]} rot={[Math.PI / 2, 0, 0]} r={0.025} h={0.14} seg={6} color={WOOD_D} kind="matte" edge={2} />
        <InkBox pos={[px, 1.16, backZ + 0.08]} size={[0.42, 0.9, 0.06]} rot={[0, 0, 0.03]} color={egypt ? '#6E6248' : '#5E5648'} kind="painted" tex="wood" edge={3} />
        <InkCylinder pos={[px + 0.37, 1.25, backZ + 0.1]} r={0.1} rTop={0.06} h={0.34} seg={10} color="#6A4A30" kind="painted" tex="mud" edge={2} />
      </>; })()}
      {/* stores: a big storage jar, a smaller jar, a basket (dates in Egypt), a wooden chest (none in the borrowed room in Egypt) */}
      <InkCylinder pos={[-2.25, 0.42, backZ + 0.45]} r={0.26} rTop={0.15} h={0.84} seg={16} color="#A87048" kind="painted" tex="plaster" edge={3} />
      <InkCylinder pos={[-1.88, 0.2, backZ + 0.75]} r={0.13} rTop={0.08} h={0.4} seg={12} color="#9A6440" kind="painted" tex="plaster" edge={3} />
      <InkCylinder pos={[2.05, 0.14, backZ + 0.5]} r={0.22} rTop={0.25} h={0.28} seg={14} color="#B89A62" kind="painted" tex="sand" edge={3} />
      {egypt && Array.from({length: 7}).map((_, i) => <InkBox key={i} pos={[1.96 + (i % 3) * 0.08, 0.3, backZ + 0.44 + Math.floor(i / 3) * 0.07]} size={[0.05, 0.03, 0.03]} color="#5A2E1A" kind="matte" edge={1} />)}
      {backDoor === undefined && <>
        <InkBox pos={[1.35, 0.24, backZ + 0.35]} size={[0.7, 0.48, 0.42]} color={WOOD} kind="painted" tex="wood" edge={3} />
        <InkBox pos={[1.35, 0.5, backZ + 0.35]} size={[0.74, 0.05, 0.46]} color={WOOD_D} kind="painted" tex="wood" edge={3} />
      </>}
      {/* the sleeping mat along the back wall, a rolled spare blanket at its head */}
      <InkBox pos={[-0.6, 0.015, backZ + 0.5]} size={[2.0, 0.03, 0.9]} color={egypt ? '#B89A5A' : '#B8A06A'} kind="painted" tex="sand" edge={2} />
      <InkCylinder pos={[-1.5, 0.1, backZ + 0.3]} rot={[Math.PI / 2, 0, Math.PI / 2]} r={0.09} h={0.5} seg={12} color="#7A5A44" kind="painted" tex="plaster" edge={2} />
    </group>
  );
};

/** foreground of the room (drawn nearest the lens, at the bottom of the frame): a low round wooden table with the evening's
 *  flatbread, a bowl and a clay cup, and a water jar standing on the floor. Fills the empty floor in the room's wide shots. */
export const RoomFront: React.FC<{pos?: V3; jarX?: number}> = ({pos = [-1.0, 0, 1.5], jarX = 1.35}) => (
  <group>
    <group position={pos}>
      <InkCylinder pos={[0, 0.27, 0]} r={0.42} h={0.05} seg={24} color={WOOD} kind="painted" tex="wood" edge={3} />
      {[[0.26, 0.26], [-0.26, 0.26], [0.26, -0.26], [-0.26, -0.26]].map(([x, z], i) =>
        <InkBox key={i} pos={[x * 0.8, 0.125, z * 0.8]} size={[0.05, 0.25, 0.05]} color={WOOD_D} kind="painted" tex="wood" edge={2} />)}
      <InkCylinder pos={[-0.1, 0.305, 0.05]} r={0.17} h={0.02} seg={18} color="#D6B47E" kind="painted" tex="sand" edge={2} />
      <InkCylinder pos={[0.17, 0.33, -0.06]} r={0.1} rTop={0.13} h={0.07} seg={14} color="#9A6440" kind="painted" tex="plaster" edge={2} />
      {[0, 1, 2].map((i) => <InkBox key={i} pos={[0.13 + i * 0.04, 0.37, -0.07 + (i % 2) * 0.03]} size={[0.04, 0.025, 0.025]} color="#5A2E1A" kind="matte" edge={1} />)}
      <InkCylinder pos={[0.02, 0.34, -0.22]} r={0.045} rTop={0.055} h={0.09} seg={12} color="#A87048" kind="painted" tex="plaster" edge={2} />
    </group>
    <InkCylinder pos={[jarX, 0.32, pos[2] + 0.2]} r={0.2} rTop={0.11} h={0.64} seg={16} color="#A87048" kind="painted" tex="plaster" edge={3} />
    <InkCylinder pos={[jarX, 0.68, pos[2] + 0.2]} r={0.08} rTop={0.1} h={0.1} seg={12} color="#946040" kind="painted" tex="plaster" edge={2} />
  </group>
);

/** courtyard foreground (nearest the lens, bottom of frame): a hewn stone water trough, a jar and a few fallen straws —
 *  things a Nazareth courtyard really held; a tracking camera passes them for parallax. */
export const YardFront: React.FC<{pos: V3}> = ({pos}) => (
  <group position={pos}>
    <InkBox pos={[0, 0.22, 0]} size={[1.1, 0.44, 0.46]} color="#A89878" kind="painted" tex="stone" edge={3} />
    <InkBox pos={[0, 0.43, 0]} size={[0.92, 0.04, 0.3]} color="#3E4A58" kind="matte" edge={2} />
    <InkCylinder pos={[0.82, 0.3, 0.1]} r={0.19} rTop={0.11} h={0.6} seg={16} color="#A87048" kind="painted" tex="plaster" edge={3} />
    <InkCylinder pos={[0.82, 0.64, 0.1]} r={0.07} rTop={0.09} h={0.09} seg={12} color="#946040" kind="painted" tex="plaster" edge={2} />
    {[[-0.7, 0.4, 0.3], [-0.45, 0.55, -0.4], [0.3, 0.5, 0.9], [-0.9, 0.35, 1.4]].map(([x, z, r], i) =>
      <InkBox key={i} pos={[x, 0.01, z]} rot={[0, r, 0]} size={[0.32, 0.012, 0.018]} color="#C8A868" kind="matte" edge={1} shadow={false} />)}
  </group>
);
