/* HERO SET: the Temple courts in Jerusalem in the time of the Gospels (Ultra T18, new build). Herod's Temple, standing.
   Plan (metres; the camera mostly looks WEST = -z, so north is +x and east, the Mount of Olives side, is +z):
     - the great outer court (Court of the Gentiles): x -110..110, z -150..95, floor y 0, roofed porches on all four sides:
       Solomon's Porch on the east (z 80..95), the Royal Stoa on the south (x -111..-84);
     - the soreg (a low stone lattice with warning slabs) round the inner courts, 14 steps up to a terrace, then the wall;
     - inside the east gate, the Court of the Women (floor y 3.64); at its far side 15 steps in a half circle go up to the
       great bronze gate (floor y 7.54); beyond it the altar with its ramp, and the sanctuary: 52 m wide and 52 m high.
   This set is far bigger than the others, so every angle gives its own `origin` (shadows) and `far` (how far it sees). */
import React, {useMemo} from 'react';
import {Line} from '@react-three/drei';
import {InkBox, InkCylinder} from '../../Stylized3DEnvironment';
import {PAINTED_PRESETS} from '../../PaintedLight';
import {FarRange} from '../../NatureKit';
import {Arcade, Chest, Colonnade, FlatBox, Ground, HalfSteps, K, Paving, SmokeColumn, Stool, Vessel, Wall} from '../Kit';
import type {HeroSetDef, SetProps} from '../HeroSet';

type V3 = [number, number, number];
export const TEMPLE = {half: 110, east: 95, west: -150, IN: 32, wallZ: 6, helZ: 11, soregZ: 23, soregX: 49, yIn: 3.64, wallH: 12, nicZ: -54, yUp: 7.54,
  altar: [0, -78] as [number, number], sanctZ: -100, ySanct: 10.66, porch: [80, 87.5] as [number, number], stoa: [-84, -91, -104] as [number, number, number]};
const T = TEMPLE, MARBLE = '#EFE7D6', LIME = '#E2D5B4', LIME_D = '#C9BA96', GOLD = '#D9AE3C', BRONZE = '#A8742E', CEDAR = '#7A5236';
const JOINT = {course: 1.0, block: 2.6, opacity: 0.38, color: '#8E7E5C'};

/** the soreg: a chest-high stone lattice between posts, with a rail on top */
const SoregRun: React.FC<{a: [number, number]; b: [number, number]; fine?: boolean}> = ({a, b, fine}) => {
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), th = -Math.atan2(dz, dx), n = Math.max(1, Math.round(L / 3)), H = 1.3;
  const pts = useMemo(() => {
    const p: V3[] = [];
    if (!fine) return p;
    const s = 0.33;
    for (let x = -L / 2; x < L / 2 - 0.01; x += s) { const x1 = Math.min(L / 2, x + (H - 0.3)); p.push([x, 0.2, 0], [x1, 0.2 + (x1 - x), 0], [x1, 0.2, 0], [x, 0.2 + (x1 - x), 0]); }
    return p;
  }, [L, fine]);
  return (
    <group position={[(a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2]} rotation={[0, th, 0]}>
      <InkBox pos={[0, 0.1, 0]} size={[L, 0.2, 0.3]} color={LIME_D} kind="painted" tex="stone" edge={2} />
      <InkBox pos={[0, H - 0.07, 0]} size={[L, 0.14, 0.3]} color={LIME} kind="painted" tex="stone" edge={3} />
      {fine ? Array.from({length: n + 1}).map((_, i) => <InkBox key={i} pos={[-L / 2 + (L * i) / n, H / 2 + 0.06, 0]} size={[0.3, H + 0.12, 0.34]} color={LIME} kind="painted" tex="stone" edge={3} />)
        : <InkBox pos={[0, H / 2, 0]} size={[L, H - 0.3, 0.12]} color={LIME_D} kind="painted" tex="stone" edge={0} />}
      {pts.length > 0 && <Line points={pts} segments worldUnits lineWidth={0.05} color="#B8A884" />}
      {pts.length > 0 && <FlatBox pos={[0, H / 2, -0.05]} size={[L, H - 0.34, 0.02]} color="#8A7C5E" />}
    </group>
  );
};
/** the warning slab on the soreg: Greek capitals, the letters painted red (two of these slabs have been found) */
const WarningSlab: React.FC<{pos: V3}> = ({pos}) => (
  <group position={pos}>
    <InkBox pos={[0, 0, 0]} size={[0.9, 0.6, 0.12]} color="#EDE4CE" kind="painted" tex="stone" edge={3} />
    {Array.from({length: 7}).map((_, r) => Array.from({length: 9}).map((__, c) => ((r * 7 + c * 3) % 11 === 0 ? null :
      <FlatBox key={`${r}${c}`} pos={[-0.36 + c * 0.09, 0.22 - r * 0.073, 0.065]} size={[0.06, 0.038, 0.005]} color="#A23C2C" />)))}
  </group>
);
/** a money changer's table: a stone top on one stone leg, with piles of coins, a small balance and a box */
const MoneyTable: React.FC<{pos: V3; rotY?: number; seed?: number}> = ({pos, rotY = 0, seed = 1}) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <InkBox pos={[0, 0.03, 0]} size={[0.4, 0.06, 0.34]} color={LIME_D} kind="painted" tex="stone" edge={3} />
    <InkBox pos={[0, 0.38, 0]} size={[0.17, 0.66, 0.17]} color={LIME} kind="painted" tex="stone" edge={3} />
    <InkBox pos={[0, 0.74, 0]} size={[0.92, 0.07, 0.52]} color={MARBLE} kind="painted" tex="stone" edge={3} />
    {[0, 1, 2, 3].map((i) => <InkCylinder key={i} pos={[-0.3 + i * 0.13 + (seed % 3) * 0.02, 0.775 + 0.012 * (1 + ((i + seed) % 3)), -0.06 + ((i * 7 + seed) % 3) * 0.06]} r={0.028} h={0.024 * (1 + ((i + seed) % 3))} seg={10} color={i % 2 ? '#B9B4A6' : '#C49A3E'} kind="painted" tex="stone" edge={1} />)}
    <InkBox pos={[0.27, 0.82, 0.05]} size={[0.2, 0.1, 0.15]} color={K.wood} kind="painted" tex="wood" edge={2} />
    <InkCylinder pos={[0.02, 0.88, 0.14]} r={0.008} h={0.2} seg={6} color={BRONZE} kind="painted" tex="stone" edge={0} />
    <InkBox pos={[0.02, 0.975, 0.14]} size={[0.26, 0.012, 0.012]} color={BRONZE} kind="painted" tex="stone" edge={0} />
    {[-1, 1].map((s) => <InkCylinder key={s} pos={[0.02 + s * 0.12, 0.86, 0.14]} r={0.04} h={0.008} seg={10} color={BRONZE} kind="painted" tex="stone" edge={1} />)}
  </group>
);
/** a dove seller's cage: a wicker box with bars, on a low bench */
const DoveCage: React.FC<{pos: V3; rotY?: number}> = ({pos, rotY = 0}) => {
  const bars = useMemo(() => { const p: V3[] = []; for (let i = 0; i <= 8; i++) { const x = -0.26 + i * 0.065; p.push([x, 0.02, 0.19], [x, 0.36, 0.19], [x, 0.02, -0.19], [x, 0.36, -0.19]); } return p; }, []);
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <InkBox pos={[0, 0.02, 0]} size={[0.56, 0.04, 0.4]} color={K.wood} kind="painted" tex="wood" edge={2} />
      <InkBox pos={[0, 0.37, 0]} size={[0.56, 0.035, 0.4]} color={K.wood} kind="painted" tex="wood" edge={2} />
      <FlatBox pos={[0, 0.19, 0]} size={[0.5, 0.3, 0.34]} color="#3A2E22" />
      {[-0.12, 0.1].map((x, i) => <FlatBox key={i} pos={[x, 0.11, 0.1]} size={[0.11, 0.08, 0.07]} color={i ? '#D8D4CC' : '#B4B0AC'} />)}
      <Line points={bars} segments worldUnits lineWidth={0.012} color="#B48A56" />
    </group>
  );
};
/** one of the thirteen offering chests ("trumpets") in the Court of the Women: a chest with a bronze funnel on top */
const TrumpetChest: React.FC<{pos: V3; rotY?: number}> = ({pos, rotY = 0}) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <Chest pos={[0, 0, 0]} size={[0.8, 0.7, 0.55]} />
    <InkCylinder pos={[0, 0.98, 0]} r={0.05} rTop={0.2} h={0.5} seg={14} color={BRONZE} kind="painted" tex="stone" edge={2} />
  </group>
);

const Temple: React.FC<SetProps> = ({t, angle}) => {
  const {half, east, west, IN, wallZ, helZ, soregZ, soregX, yIn, wallH, nicZ, yUp, sanctZ, ySanct} = T;
  const far = angle === 'pinnacle', inStoa = angle === 'tables', inPorch = angle === 'colonnade';
  const fine = angle === 'soreg';
  return (
    <group>
      {/* the land outside, and far hills (the city is hinted as haze: this set is the Temple, not the town) */}
      <Ground x0={-600} x1={600} z0={-600} z1={400} y={-1.2} color="#CDBF9E" tex="sand" noClouds />
      {far && <FarRange z={-330} x0={-600} x1={600} base={-2} amp={22} seed={3} color="#C9B994" haze="#E6D6B8" hazeK={0.45} flatTop />}
      {far && <FarRange z={-430} x0={-700} x1={700} base={0} amp={46} seed={7} color="#B9AE98" haze="#E6D6B8" hazeK={0.62} />}
      {/* the great outer court */}
      <Paving x0={-half - 6} x1={half + 6} z0={west - 6} z1={east + 2} y={0} th={1.0} size={far ? [5.2, 3.8] : [2.6, 1.9]} color={LIME} seed={2} jointColor="#8E7E5C" />

      {/* the inner courts stand on a raised base: 14 steps on the front and the sides */}
      {Array.from({length: 14}).map((_, i) => { const g = (13 - i) * 0.5, h = (i + 1) * 0.26, z1 = helZ + g, z0 = -146 - g; return (
        <InkBox key={i} pos={[0, h / 2, (z0 + z1) / 2]} size={[(IN + 5 + g) * 2, h, z1 - z0]} color={i % 2 ? LIME : '#DCCFAC'} kind="painted" tex="stone" edge={fine ? 3 : 2} />
      ); })}
      <Paving x0={-IN + 1} x1={IN - 1} z0={nicZ + 1.2} z1={wallZ - 1} y={yIn + 0.02} th={0.06} size={[1.8, 1.4]} color="#E6DABC" seed={4} jointColor="#8E7E5C" />
      {/* the soreg round them, with openings; the warning slabs stand beside the opening */}
      <SoregRun a={[-soregX, soregZ]} b={[-3.4, soregZ]} fine={fine} />
      <SoregRun a={[3.4, soregZ]} b={[soregX, soregZ]} fine={fine} />
      <SoregRun a={[-soregX, soregZ]} b={[-soregX, -150]} />
      <SoregRun a={[soregX, soregZ]} b={[soregX, -150]} />
      {[-4.6, 4.6].map((x) => <WarningSlab key={x} pos={[x, 0.95, soregZ + 0.24]} />)}

      {/* the wall of the inner courts and the east gate with its bronze doors standing open */}
      <Wall a={[-IN, wallZ]} b={[IN, wallZ]} h={wallH} t={2} y0={yIn} color={MARBLE} openings={[{at: IN, w: 5.25, h: 10.5}]} joints={JOINT} seed={5} />
      <InkBox pos={[0, yIn + wallH + 1.6, wallZ]} size={[11, 3.2, 3.2]} color={MARBLE} kind="painted" tex="stone" edge={3} />
      <InkBox pos={[0, yIn + wallH + 3.4, wallZ]} size={[11.6, 0.5, 3.8]} color={GOLD} kind="painted" tex="stone" edge={3} />
      <InkBox pos={[0, yIn + wallH + 0.25, wallZ]} size={[IN * 2 + 2.4, 0.5, 2.5]} color={LIME} kind="painted" tex="stone" edge={3} />
      {[-1, 1].map((s) => <InkBox key={s} pos={[s * 2.7, yIn + 5.25, wallZ - 2.25]} size={[0.2, 10.5, 2.6]} color={BRONZE} kind="painted" tex="stone" edge={3} />)}
      {[-1, 1].map((s) => <Wall key={s} a={[s * IN, wallZ]} b={[s * IN, -146]} h={16} t={2} y0={yIn} color={MARBLE} joints={far ? undefined : JOINT} seed={6 + s} />)}
      <Wall a={[-IN, -146]} b={[IN, -146]} h={16} t={2} y0={yIn} color={MARBLE} seed={9} />
      {/* the Court of the Women: the offering chests along the wall */}
      {!far && [-12, -17, -22, -27, -32].map((z, i) => <TrumpetChest key={i} pos={[IN - 2.2, yIn, z]} rotY={-Math.PI / 2} />)}

      {/* the 15 steps in a half circle and the great bronze gate above them */}
      <HalfSteps pos={[0, yIn, nicZ + 1.2]} n={15} r0={4.3} color={MARBLE} />
      <Wall a={[-IN, nicZ]} b={[IN, nicZ]} h={16} t={2.4} y0={yIn} color={MARBLE} openings={[{at: IN, w: 6.2, h: 11, y: 3.9}]} joints={JOINT} seed={11} />
      <InkBox pos={[0, yIn + 16 + 1.4, nicZ]} size={[8.4, 2.8, 3.4]} color={MARBLE} kind="painted" tex="stone" edge={3} />
      <InkBox pos={[0, yIn + 16 + 3.0, nicZ]} size={[9, 0.5, 4]} color={GOLD} kind="painted" tex="stone" edge={3} />
      {[-1, 1].map((s) => <InkBox key={s} pos={[s * 3.2, yUp + 5.5, nicZ - 2.7]} size={[0.24, 11, 3.0]} color="#C28A34" kind="painted" tex="stone" edge={3} />)}
      {/* the upper court: the altar (unhewn whitewashed stone, a ramp and no steps), its smoke, and the sanctuary */}
      <InkBox pos={[0, (yIn + yUp) / 2, (nicZ - 1.2 - 146) / 2]} size={[IN * 2, yUp - yIn, 146 + nicZ - 1.2]} color={LIME} kind="painted" tex="stone" edge={2} />
      <InkBox pos={[T.altar[0], yUp + 2.5, T.altar[1]]} size={[16, 5, 16]} color="#EFE9DA" kind="painted" tex="plaster" edge={3} />
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <InkBox key={i} pos={[T.altar[0] + a * 7.6, yUp + 5.3, T.altar[1] + b * 7.6]} size={[0.8, 0.6, 0.8]} color="#EFE9DA" kind="painted" tex="plaster" edge={3} />)}
      <InkBox pos={[T.altar[0] - 16, yUp + 2.35, T.altar[1]]} rot={[0, 0, Math.atan2(5, 16)]} size={[16.9, 0.7, 8]} color="#E9E2D0" kind="painted" tex="plaster" edge={3} />
      <InkBox pos={[T.altar[0] - 12, yUp + 1.5, T.altar[1]]} size={[8, 3, 7.8]} color="#E9E2D0" kind="painted" tex="plaster" edge={0} />
      <SmokeColumn pos={[T.altar[0], yUp + 5.4, T.altar[1]]} t={t} h={angle === 'pinnacle' ? 46 : 40} r={angle === 'pinnacle' ? 3.6 : 2.6} lean={11} amt={angle === 'pinnacle' ? 0.9 : 0.46} color={angle === 'pinnacle' ? '#8A847C' : '#9A948C'} />
      {Array.from({length: 12}).map((_, i) => { const g = (11 - i) * 0.5, h = (i + 1) * 0.26; return <InkBox key={i} pos={[0, yUp + h / 2, sanctZ + 0.5 + g / 2]} size={[52.5, h, 1 + g]} color={i % 2 ? MARBLE : '#E6DCC8'} kind="painted" tex="stone" edge={2} />; })}
      <Wall a={[-26.25, sanctZ - 1]} b={[26.25, sanctZ - 1]} h={52.5} t={2} y0={ySanct} color="#F6F0E2" openings={[{at: 26.25, w: 10.5, h: 21}]} joints={{course: 2.6, block: 5.2, opacity: 0.22, color: '#A89A7C'}} seed={13} />
      <InkBox pos={[0, ySanct + 26.25, sanctZ - 7.5]} size={[52.5, 52.5, 11]} color="#F6F0E2" kind="painted" tex="stone" edge={3} />
      <InkBox pos={[0, ySanct + 26.25, sanctZ - 35]} size={[35, 52.5, 44]} color="#F1EADA" kind="painted" tex="stone" edge={3} />
      {/* through the open doorway: the dark porch, the gold inner doorway and the great veil */}
      <FlatBox pos={[0, ySanct + 10.5, sanctZ - 2.06]} size={[10.5, 21, 0.1]} color="#1F1610" />
      <FlatBox pos={[0, ySanct + 9, sanctZ - 2.0]} size={[8.2, 18, 0.05]} color="#6A5020" />
      <FlatBox pos={[0, ySanct + 8.4, sanctZ - 1.96]} size={[6.6, 16.8, 0.05]} color="#3E2338" />
      {[-2.2, -0.7, 0.8, 2.3].map((x, i) => <FlatBox key={i} pos={[x, ySanct + 8.4, sanctZ - 1.93]} size={[0.5, 16.8, 0.03]} color={['#2E2A52', '#5A2028', '#2E2A52', '#5A2028'][i]} />)}
      {/* gold: round the doorway (the golden vine), on the capitals, along the top, and the spikes on the roof */}
      <InkBox pos={[0, ySanct + 21.9, sanctZ + 0.12]} size={[13.6, 1.6, 0.5]} color={GOLD} kind="painted" tex="stone" edge={3} />
      {[-1, 1].map((s) => <InkBox key={s} pos={[s * 6.05, ySanct + 10.6, sanctZ + 0.12]} size={[1.3, 21.2, 0.5]} color={GOLD} kind="painted" tex="stone" edge={3} />)}
      {[-21, -12.5, 12.5, 21].map((x) => (
        <group key={x}>
          <InkBox pos={[x, ySanct + 21.5, sanctZ + 0.25]} size={[2.6, 43, 0.7]} color="#FBF6EA" kind="painted" tex="stone" edge={3} />
          <InkBox pos={[x, ySanct + 44.3, sanctZ + 0.3]} size={[3.3, 2.6, 0.9]} color={GOLD} kind="painted" tex="stone" edge={3} />
        </group>
      ))}
      <InkBox pos={[0, ySanct + 47, sanctZ + 0.2]} size={[52.9, 1.4, 0.7]} color={GOLD} kind="painted" tex="stone" edge={3} />
      <InkBox pos={[0, ySanct + 52.5 + 0.7, sanctZ - 6.5]} size={[54, 1.4, 13.6]} color={GOLD} kind="painted" tex="stone" edge={3} />
      {Array.from({length: 27}).map((_, i) => <InkCylinder key={i} pos={[-26 + i * 2, ySanct + 54.6, sanctZ - 0.6]} r={0.16} rTop={0.01} h={1.7} seg={6} color={GOLD} kind="painted" tex="stone" edge={0} shadow={false} />)}

      {/* Solomon's Porch along the east side: a double row of columns under a cedar roof, against the outer wall */}
      <Wall a={[-half - 4, east + 1]} b={[half + 4, east + 1]} h={14} t={2} color={LIME} joints={inPorch ? {course: 1.1, block: 3.2, margins: true, opacity: 0.5, color: '#8E7E5C'} : undefined} seed={15} />
      <InkBox pos={[0, 12.1, (T.porch[0] + east) / 2]} size={[half * 2 + 8, 0.7, east - T.porch[0] + 2.2]} color={CEDAR} kind="painted" tex="wood" edge={3} />
      {inPorch ? (
        <group>
          {T.porch.map((z) => <Colonnade key={z} a={[-55, z]} b={[25, z]} n={17} h={11.4} r={0.72} order="doric" color={MARBLE} beam={0.7} />)}
          {T.porch.map((z) => [[-half - 4, -57.5], [27.5, half + 4]].map(([x0, x1]) => <Arcade key={`${z}${x0}`} a={[x0, z]} b={[x1, z]} h={11.9} bay={5} color={MARBLE} />))}
        </group>
      ) : <Arcade a={[-half - 4, T.porch[0]]} b={[half + 4, T.porch[0]]} h={11.9} bay={5} color={MARBLE} />}
      {/* the north and west porches */}
      <Arcade a={[half, east]} b={[half, west]} h={11.9} bay={5} color={MARBLE} />
      <InkBox pos={[half + 4, 12.1, (east + west) / 2]} size={[9.6, 0.7, east - west]} color={CEDAR} kind="painted" tex="wood" edge={2} />
      <InkBox pos={[half + 9, 7, (east + west) / 2]} size={[1.6, 14, east - west]} color={LIME} kind="painted" tex="stone" edge={2} />
      <Arcade a={[T.stoa[0], west]} b={[half, west]} h={11.9} bay={5} color={MARBLE} />
      <InkBox pos={[(T.stoa[0] + half) / 2, 12.1, west - 4]} size={[half - T.stoa[0], 0.7, 9.6]} color={CEDAR} kind="painted" tex="wood" edge={2} />
      <InkBox pos={[(T.stoa[0] + half) / 2, 7, west - 9]} size={[half - T.stoa[0] + 10, 14, 1.6]} color={LIME} kind="painted" tex="stone" edge={2} />
      {/* the fortress at the north-west corner, where the Roman soldiers were */}
      <InkBox pos={[half - 22, 13, west - 34]} size={[64, 28, 42]} color="#D6C8A4" kind="painted" tex="stone" edge={3} />
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <InkBox key={i} pos={[half - 22 + a * 29, 19, west - 34 + b * 18]} size={[9, 40, 9]} color="#DCCEAA" kind="painted" tex="stone" edge={3} />)}

      {/* the Royal Stoa along the south side: four rows of columns, a high middle aisle with windows */}
      <InkBox pos={[-112.2, 15, 0]} size={[1.6, 32, 188]} color={LIME} kind="painted" tex="stone" edge={2} />
      <InkBox pos={[(T.stoa[0] + T.stoa[1]) / 2, 12.2, 0]} size={[8.4, 0.7, 184]} color={CEDAR} kind="painted" tex="wood" edge={2} />
      <InkBox pos={[(T.stoa[2] - 111.4) / 2, 12.2, 0]} size={[8.6, 0.7, 184]} color={CEDAR} kind="painted" tex="wood" edge={2} />
      {[T.stoa[1], T.stoa[2]].map((x) => <Wall key={x} a={[x, -92]} b={[x, 92]} h={15.4} t={1.2} y0={12.5} color={MARBLE} openings={Array.from({length: 22}).map((_, i) => ({at: 8 + i * 8, w: 1.6, h: 4.2, y: 6.5, arch: true}))} seed={17} />)}
      <InkBox pos={[(T.stoa[1] + T.stoa[2]) / 2, 28.2, 0]} size={[15, 0.7, 186]} color="#CDBB98" kind="painted" tex="plaster" edge={3} />
      {[-92, 92].map((z) => <InkBox key={z} pos={[-98, 14, z]} size={[29, 28.6, 1.4]} color={LIME} kind="painted" tex="stone" edge={3} />)}
      {inStoa ? (
        <group>
          {T.stoa.map((x) => <Colonnade key={x} a={[x, -45]} b={[x, 45]} n={19} h={11.6} r={0.75} order="corinthian" color={MARBLE} beam={0.9} />)}
          {T.stoa.map((x) => [[-92, -47.5], [47.5, 92]].map(([z0, z1]) => <Arcade key={`${x}${z0}`} a={[x, z0]} b={[x, z1]} h={12.3} bay={5} color={MARBLE} />))}
        </group>
      ) : <Arcade a={[T.stoa[0], -92]} b={[T.stoa[0], 92]} h={12.3} bay={5} color={MARBLE} />}
      {/* the market in the Royal Stoa: money tables, dove cages, stools, baskets */}
      {(inStoa || far) && [[-96.2, 16.2, 0.2], [-99.2, 11.5, -0.3], [-95.4, 8.5, 0.1], [-100.3, 3.5, 0.3], [-96.6, -3, -0.2], [-99.4, -9, 0.1], [-87.6, 13, 1.5], [-87.2, 2, 1.6], [-88, -8, 1.5]].map(([x, z, r], i) => (
        <group key={i}>
          <MoneyTable pos={[x, 0, z]} rotY={r} seed={i} />
          <Stool pos={[x + (i % 2 ? 0.75 : -0.75), 0, z - 0.2]} />
        </group>
      ))}
      {inStoa && [[-100.4, 14.2], [-100.6, 13.4], [-94.6, 5.2], [-101, -1.5], [-86.6, 8.2]].map(([x, z], i) => (
        <group key={i}>
          <InkBox pos={[x, 0.22, z]} size={[0.7, 0.44, 0.5]} color={K.wood} kind="painted" tex="wood" edge={3} />
          <DoveCage pos={[x, 0.44, z]} rotY={i} />
          {i % 2 === 0 && <DoveCage pos={[x + 0.05, 0.84, z]} rotY={i + 0.3} />}
        </group>
      ))}
      {inStoa && <Vessel kind="basket" pos={[-94.8, 0, 12.6]} />}
      {inStoa && <Vessel kind="storage" pos={[-101.6, 0, 9]} />}
    </group>
  );
};
/** near things a person stands behind: a money table by the lens (Royal Stoa), two near columns (Solomon's Porch) */
const Front: React.FC<SetProps> = ({angle}) => {
  if (angle === 'tables') return (
    <group>
      <MoneyTable pos={[-98.25, 0, 19.3]} rotY={0.35} seed={4} />
      <InkBox pos={[-96.75, 0.22, 19.0]} size={[0.7, 0.44, 0.5]} color={K.wood} kind="painted" tex="wood" edge={3} />
      <DoveCage pos={[-96.75, 0.44, 19.0]} rotY={0.2} />
      <DoveCage pos={[-96.7, 0.84, 19.0]} rotY={-0.1} />
    </group>
  );
  if (angle === 'colonnade') return <Colonnade a={[-30, T.porch[0]]} b={[-25, T.porch[0]]} n={2} h={11.4} r={0.72} order="doric" color={MARBLE} beam={0} />;
  return null;
};

const BIG = {fogNear: 45, fogFar: 430, fogAmt: 0.6};
const MORNING: [number, number, number] = [0.3, 0.5, 0.8];
export const TEMPLE_COURTS: HeroSetDef = {
  id: 'templeCourts', name: 'The Temple courts, Jerusalem', interior: false,
  scenes: ['The boy Jesus among the teachers (Luke 2:41-50)', 'The cleansing of the Temple (John 2:13-17; Mark 11:15-17)', 'Jesus teaching in the Temple; Solomon\'s Porch (John 10:22-24)', 'The widow\'s two small coins (Mark 12:41-44)', 'The presentation: Simeon and Anna (Luke 2:22-38)', 'Peter and John at the gate; the first believers in Solomon\'s Porch (Acts 3; 5:12)', 'Paul seized in the Temple (Acts 21:27-36)', 'The pinnacle of the Temple (Luke 4:9)'],
  hours: ['golden', 'noon', 'dawn', 'storm'], hour: 'golden',
  over: {golden: {...PAINTED_PRESETS.golden, ...BIG, keyDir: MORNING, keyColor: '#FFCB86', termAmt: 0.3}, noon: {...PAINTED_PRESETS.noon, ...BIG}, dawn: {...PAINTED_PRESETS.dawn, ...BIG, keyDir: [0.25, 0.32, 0.9]}, storm: {...PAINTED_PRESETS.storm, ...BIG, fogFar: 260}},
  Set: Temple, Front,
  place: 'templeCourt', palette: 'jerusalemLimestone',
  bounds: {x: [-108, 108], z: [-148, 94]},
  spots: {beforeSoreg: [1.6, 0, 26.2], outerCourt: [-20, 0, 50], porch: [-26, 0, 83.6], womenCourt: [1.5, T.yIn, -30], treasury: [T.IN - 4, T.yIn, -20], topOfSteps: [0, T.yUp, -52.8], stoa: [-96.4, 0, 17.4]},
  angles: [
    {id: 'soreg', name: 'The barrier and the rise', size: 'WS', angle: 'low', origin: [0, 0, 20], extent: 30, far: 420,
      why: 'From the outer court, low, just outside the stone lattice: the barrier with its warning stone in Greek, the fourteen steps, the wall and the bronze gate stand in layers above a person, and the altar smoke rises behind. This is as far as anyone from the nations could go.',
      cam: {pos: [-7.2, 1.3, 36.5], target: [-4.2, 8.0, 6], fov: 54}, subject: [-7.4, 0, 28.3]},
    {id: 'colonnade', name: 'Down Solomon\'s Porch', size: 'WS', angle: 'eye', fg: true, origin: [-20, 0, 84], extent: 34, far: 420, hours: ['golden'],
      over: {keyDir: [0.35, 0.4, -0.82]},
      why: 'Along the eastern porch in the afternoon: two rows of white columns run away down the frame, bars of sun and shade lie across the floor, and the bright court opens on one side. A place to walk and talk (John 10:23).',
      cam: {pos: [-34.5, 1.5, 84.6], target: [20, 4.4, 83.2], fov: 46}, subject: [-26.4, 0, 83.6], second: [-23, 0, 85.6]},
    {id: 'steps', name: 'Below the fifteen steps', size: 'WS', angle: 'low', origin: [0, 0, -42], extent: 32, far: 420,
      why: 'From the floor of the Court of the Women, looking up the half circle of steps to the great bronze gate, with the white and gold front of the sanctuary rising behind the wall. The camera looks up, as every worshipper did.',
      cam: {pos: [-2.2, T.yIn + 1.05, -33], target: [0.3, T.yUp + 6, -54], fov: 54}, subject: [-0.4, T.yIn + 0.78, -42.8], second: [-1.6, T.yUp, -50.4]},
    {id: 'pinnacle', name: 'From the high corner', size: 'EWS', angle: 'high', origin: [-20, 0, 10], extent: 120, far: 640,
      why: 'From the roof at the south-east corner, the highest point of the walls: the whole mountain of the house is laid out, the porches round the great court, the inner courts on their base, the altar smoke, the sanctuary over everything. People are specks.',
      cam: {pos: [-89.4, 37, 91], target: [-6, -12, -62], fov: 54}, to: {pos: [-86, 35, 84.6], target: [-6, -12, -62], fov: 54}, subject: [-63, 0, 34]},
    {id: 'tables', name: 'Among the tables, Royal Stoa', size: 'MWS', angle: 'low', fg: true, origin: [-97, 0, 6], extent: 34, far: 320, hours: ['golden'],
      over: {keyDir: [0.72, 0.36, 0.6], shadowVal: 0.6},
      why: 'Low in the great hall on the south side, at the height of the money tables: coins, balances and dove cages in front, columns going up out of the frame, the bright court between them. The camera is at the level of what gets overturned.',
      cam: {pos: [-97.6, 1.2, 22], target: [-96.6, 5.2, -20], fov: 52}, subject: [-97.0, 0, 17.4], second: [-98.4, 0, 14.6]},
  ],
  facts: [
    {what: 'The inner courts were ringed by a chest-high stone lattice (the soreg) with slabs in Greek and Latin warning that no foreigner may pass on pain of death.', conf: 'A', src: 'two of the Greek slabs have been found; Josephus, War 5.193-194'},
    {what: 'Beyond the barrier 14 steps led up to a terrace and the wall of the inner courts; gates were about 5 m wide and 10 m high.', conf: 'B', src: 'Josephus, War 5.195-198; Mishnah Middot 2'},
    {what: 'Fifteen steps in a half circle led from the Court of the Women up to a great gate of bronze.', conf: 'A', src: 'Mishnah Middot 2.5; Josephus, War 5.201-206'},
    {what: 'The sanctuary front was about 50 m wide and 50 m high, of white stone with gold, with a huge open doorway and gold spikes on the roof; Josephus says it shone like a snowy mountain.', conf: 'B', src: 'Josephus, War 5.207-224; Middot 4'},
    {what: 'The altar was of unhewn whitewashed stone and was reached by a ramp, never by steps.', conf: 'A', src: 'Exodus 20:25-26; Middot 3'},
    {what: 'Roofed porches with tall columns ran round the outer court; the eastern one was called Solomon\'s Porch; the southern one (the Royal Stoa) had four rows of columns and a higher middle aisle.', conf: 'A', src: 'John 10:23; Acts 3:11; Josephus, Antiquities 15.411-416'},
    {what: 'The sellers and money changers were probably in or beside the Royal Stoa. Money tables are drawn from stone tables found in Jerusalem houses.', conf: 'C', src: 'our reconstruction (research file 18, card 8)'},
    {what: 'There were thirteen trumpet-shaped offering chests in the Court of the Women.', conf: 'B', src: 'Mishnah Shekalim 6.5; Mark 12:41'},
  ],
  traps: [
    'A dome (the Dome of the Rock is 600 years later). The sanctuary was a tall flat-topped block.',
    'Statues, or images of people or animals anywhere (only plants and patterns).',
    'Steps up to the altar (it had a ramp).',
    'The Western Wall as "the Temple" (that is the outer retaining wall, seen from outside).',
    'A small building in an empty yard: the courts were vast, layered and crowded at the feasts.',
    'Priests in black, or with bare heads (white linen, a sash, a cap; barefoot).',
    'Sellers inside the inner courts (they were in the outer court).',
  ],
  choices: [
    'The warning slab is drawn with marks for Greek letters, not readable words; a video that reads it shows the text as a caption.',
    'The barrier is drawn 1.3 m high. Our older notes say 1.5 m, Josephus says three cubits, and some scholars reckon nearer 0.8 m.',
    'The city round the Temple is only haze and far hills. The Royal Stoa is drawn 184 m long with its real columns only near the camera.',
    'Sun shining into the Royal Stoa is the low summer sun of early morning; at other hours that hall is in shade.',
    'The great bronze gate is placed at the top of the fifteen steps (the usual view). Some scholars place the gate called "Beautiful" and "Nicanor" differently.',
  ],
};
