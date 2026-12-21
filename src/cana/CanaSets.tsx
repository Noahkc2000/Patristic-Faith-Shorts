/* THE PLACE of "How much wine did Jesus make?" (cana): a house courtyard in Cana of Galilee on a wedding day, late
   afternoon going to sunset. It is built on the Nazareth courtyard (src/joseph/JosephSets.tsx: the same village kind, a
   few miles apart), with the house's small things taken away (`clutter={false}`) and the wedding put in:
   - SIX STONE JARS (John 2:6) in a row along the left wall: white chalk turned on a lathe, about 72 cm tall and 46 cm across
     (prop card `stoneJar`, A for the kind, B for the size: two or three metretes each is 75-115 litres, so these are the
     large lathe-turned "kallal" jars, about 80 cm; the Vessel profile is scaled 1.08). Open (they are being filled).
   - an awning of striped wool on four poles over the feast: reed mats, low tables, bowls, cups, bread, oil lamps on stands
     (a wedding feast ran for days, Judges 14:12, Tobit 11:18; guests ate on mats and couches; src/lore/04).
   - olive and fig trees over the walls, the village beyond.
   Coordinates: metres, floor y = 0, the house wall at z = -3.5, camera usually at +z looking toward -z. */
import React from 'react';
import {InkBox, InkCylinder, V3} from '../engine/Stylized3DEnvironment';
import {Card, LampStand, LowTable, OilLamp, ReedMat, Vessel, Cushion} from '../engine/sets/Kit';
import {NazarethYard, YARD} from '../joseph/JosephSets';

/** the six jars: x along the left wall, z from the back toward the camera; index 0 is the back one */
export const JARS: V3[] = [-3.0, -2.48, -1.96, -1.44, -0.92, -0.40].map((z) => [-3.78, 0, z] as V3);
export const JAR_S = 1.08;
/** height of a jar's mouth (m) */
export const JAR_TOP = 0.76 * JAR_S;
/** where the people stand (metres on the floor) */
export const SPOT = {
  jesus: [-2.62, 0, -1.25] as V3, mary: [-2.1, 0, -0.7] as V3,
  servantA: [-3.15, 0, -0.05] as V3, servantB: [-3.2, 0, -1.72] as V3,
  steward: [0.95, 0, -1.05] as V3, groom: [1.75, 0, -1.55] as V3,
  peter: [-1.95, 0, -1.85] as V3, andrew: [-1.55, 0, -1.2] as V3, john: [-2.25, 0, -0.25] as V3,
};
/** the feast under the awning: where guests stand or sit, and the table */
export const FEAST = {x0: 0.2, x1: 3.3, z0: -2.7, z1: -0.6};
export const GUEST_SPOTS: V3[] = [[0.35, 0, -2.25], [2.6, 0, -2.4], [3.0, 0, -0.95], [0.25, 0, -0.35], [1.35, 0, -2.6], [2.25, 0, -0.2]];

const WOOD = '#7A5634', WOOD_D = '#5E4026';
/** the striped awning: a wool cloth sagging between four poles, guy ropes, a fringe of shadow under it */
const Awning: React.FC<{t: number}> = ({t}) => {
  const {x0, x1, z0, z1} = FEAST, h = 2.35, sway = Math.sin(t * 1.1) * 0.015;
  const stripes = 7, w = (x1 - x0) / stripes;
  return (
    <group>
      {[[x0, z0], [x1, z0], [x0, z1], [x1, z1]].map(([x, z], i) => (
        <InkCylinder key={i} pos={[x, h / 2, z]} r={0.045} h={h} seg={8} color={WOOD_D} kind="painted" tex="wood" edge={2} />
      ))}
      {Array.from({length: stripes}).map((_, i) => (
        <InkBox key={i} pos={[x0 + w * (i + 0.5), h - 0.06 + sway * (i % 2 ? 1 : -1) - 0.08 * Math.sin(((i + 0.5) / stripes) * Math.PI), (z0 + z1) / 2]}
          size={[w + 0.005, 0.03, z1 - z0 + 0.3]} color={i % 2 ? '#B8452E' : '#D9C49A'} kind="painted" tex="plaster" edge={i === 0 || i === stripes - 1 ? 3 : 1} />
      ))}
    </group>
  );
};

/** one low table with its food: bread, a bowl of olives, figs, cups; the wine cups are EMPTY in the "ran out" shots */
const FeastTable: React.FC<{pos: V3; rotY?: number}> = ({pos, rotY = 0}) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <ReedMat pos={[0, 0.005, 0]} size={[2.0, 1.3]} />
    <LowTable pos={[0, 0, 0]} size={[1.25, 0.6]} h={0.32} />
    <Vessel kind="bowl" pos={[-0.32, 0.33, 0.05]} s={1.1} />
    <Vessel kind="bowl" pos={[0.3, 0.33, -0.08]} s={0.9} color="#8A5A36" />
    {[[-0.05, 0.12], [0.45, 0.16], [-0.5, -0.15]].map(([x, z], i) => <Vessel key={i} kind="cup" pos={[x, 0.33, z]} s={1} />)}
    {/* flat loaves */}
    {[[0.05, -0.12], [0.18, 0.04]].map(([x, z], i) => <InkCylinder key={i} pos={[x, 0.345, z]} r={0.11} h={0.035} seg={14} color="#C99A5E" kind="painted" tex="sand" edge={2} />)}
    <Cushion pos={[-0.9, 0, 0.35]} size={[0.5, 0.14, 0.4]} color="#8A3A2E" />
    <Cushion pos={[0.9, 0, -0.3]} size={[0.5, 0.14, 0.4]} color="#3A5A7A" />
  </group>
);

/** the six stone jars. `fill` 0..1 = water level shown at the mouth (only seen from above, in the insert); `wine` shows a
    dark red surface instead (after the servants drew out wine) */
export const SixJars: React.FC<{fill?: number; wine?: boolean}> = ({fill = 1, wine}) => (
  <group>
    {JARS.map((p, i) => (
      <group key={i}>
        <Vessel kind="stoneJar" pos={p} s={JAR_S} rotY={i * 0.7} />
        {/* the liquid surface just inside the mouth (r of the mouth ~0.2 m x s) */}
        {fill > 0.05 && <InkCylinder pos={[p[0], JAR_TOP - 0.05 - 0.25 * (1 - fill), p[2]]} r={0.19 * JAR_S} h={0.01} seg={18} color={wine ? '#5A1020' : '#5E8FA0'} kind="matte" edge={0} />}
      </group>
    ))}
  </group>
);

/** the whole courtyard on the wedding day. `t` for life (lamps, leaves) */
export const CanaYard: React.FC<{t: number; jars?: boolean; wine?: boolean; fill?: number; lamps?: boolean; /** false = the awning is out of this shot's view (its poles would stand behind a head) */ awning?: boolean}> = ({t, jars = true, wine, fill = 1, lamps = true, awning = true}) => (
  <group>
    <NazarethYard t={t} bench={false} post={false} clutter={false} seamless lit={lamps ? 0.6 : 0} beamSeg={18} />
    {jars && <SixJars fill={fill} wine={wine} />}
    {awning && <Awning t={t} />}
    <FeastTable pos={[1.75, 0, -1.6]} />
    {/* a serving shelf by the door: the empty wineskins hang on pegs, cups stacked */}
    <InkBox pos={[YARD.doorX + 1.05, 0.9, YARD.backZ + 0.2]} size={[0.8, 0.06, 0.32]} color={WOOD} kind="painted" tex="wood" edge={3} />
    {[[-0.25, 0], [0.05, 0.06], [0.28, -0.03]].map(([x, z], i) => <Vessel key={i} kind="cup" pos={[YARD.doorX + 1.05 + x, 0.93, YARD.backZ + 0.2 + z]} s={1} />)}
    <Vessel kind="juglet" pos={[YARD.doorX + 0.72, 0.93, YARD.backZ + 0.22]} s={1.1} />
    {lamps && <LampStand pos={[0.15, 0, -2.85]} h={1.05} t={t} seed={4} />}
    {lamps && <LampStand pos={[3.35, 0, -0.45]} h={1.05} t={t} seed={7} />}
    {lamps && <OilLamp pos={[1.6, 0.33, -1.45]} t={t} seed={9} />}
    {/* a garland of olive branches hung over the door: a wedding house (a later custom too; kept small) */}
    {[-0.36, -0.12, 0.12, 0.36].map((dx, i) => (
      <InkBox key={i} pos={[YARD.doorX + dx, YARD.doorH + 0.24 - 0.05 * Math.cos(dx * 4), YARD.backZ + 0.12]} size={[0.26, 0.07, 0.05]} rot={[0, 0, (i - 1.5) * 0.18]} color="#5E7A3A" kind="painted" tex="grass" edge={2} />
    ))}
  </group>
);

/** a flat painted disc for a jar's mouth seen from far: not used in 3D (kept for the insert) */
export const _unused = Card;
