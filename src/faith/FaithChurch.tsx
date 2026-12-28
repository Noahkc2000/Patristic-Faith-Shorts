/* "faith", GROUP D: THE CHURCH OF SHOTS 23 AND 24 (Antioch, about 390; era card constantine_fathers) and THE READER'S ROOM of shots 15 and 16.
   The church: a plain long hall with rows of columns, a timber roof, high windows, a round end with a bench, a low lattice screen, glass oil lamps on chains and one step to
   speak from. No dome, no pews, no icon wall; the round end has no window at all, so no bright shape ever stands behind his head. */
import React from 'react';
import {BackSide} from 'three';
import {Arch, Column, InkBox, InkCylinder, type V3} from '../engine/Stylized3DEnvironment';
import {PAINTED_PRESETS, PaintedMat, type PaintedPreset} from '../engine/PaintedLight';
import {Beams, Flame, Lattice, Lathe, LightPool, Wall} from '../engine/sets/Kit';
import {INK} from './FaithPaper';

export const BEMA = 0.34, PREACHER: V3 = [0, BEMA, -4.4];
export const CHURCH: PaintedPreset = {...PAINTED_PRESETS.lamp, keyDir: [-0.62, 0.62, 0.5], keyColor: '#FFD08A', keyI: 2.9, litTint: [1.16, 0.98, 0.72], shadowTint: [0.92, 0.72, 0.6], shadowVal: 0.52, hemiSky: '#A88A66', hemiGround: '#5A3E26', fog: ['#7A5630', '#8E6636', '#A2763E'], fogNear: 7, fogFar: 30, fogAmt: 0.55, termAmt: 0.4, bg: '#6A4A2A'};
const STONE = '#CDBB98', PLASTER = '#C2A67A', WOOD = '#6A4A2E';
/** a small open cup of greenish glass on three chains, a flame on the oil */
const GlassLamp: React.FC<{pos: V3; t: number; seed: number; top?: number}> = ({pos: [x, y, z], t, seed, top = 4.2}) => (
  <group>
    <mesh position={[x, (y + 0.3 + top) / 2, z]}><cylinderGeometry args={[0.009, 0.009, top - y - 0.3, 6]} /><meshBasicMaterial color="#3A2A18" /></mesh>
    {[0, 1, 2].map((i) => { const a = (i * 2 * Math.PI) / 3 + 0.4; return <mesh key={i} position={[x + Math.cos(a) * 0.036, y + 0.2, z + Math.sin(a) * 0.036]} rotation={[-Math.sin(a) * 0.32, 0, Math.cos(a) * 0.32]}><cylinderGeometry args={[0.006, 0.006, 0.23, 5]} /><meshBasicMaterial color="#3A2A18" /></mesh>; })}
    <Lathe pos={[x, y, z]} profile={[[0, 0], [0.03, 0], [0.055, 0.03], [0.075, 0.1], [0.07, 0.1], [0.001, 0.08]]} color="#A9C09A" tex="plaster" seg={14} hull={0.007} />
    <Flame pos={[x, y + 0.09, z]} t={t} seed={seed} s={0.085} glow={0.9} />
  </group>
);
export const Church3: React.FC<{t: number}> = ({t}) => (
  <group>
    <InkBox pos={[0, -0.05, -2]} size={[12, 0.1, 18]} color="#B49C74" kind="painted" tex="stone" edge={2} />
    {/* the raised floor, its front step, and the round end with the bench */}
    <InkBox pos={[0, BEMA / 2, -5.7]} size={[5.4, BEMA, 3.2]} color={STONE} kind="painted" tex="stone" edge={3} />
    <InkBox pos={[0, BEMA / 4, -3.95]} size={[1.5, BEMA / 2, 0.4]} color="#BDAA86" kind="painted" tex="stone" edge={3} />
    <group position={[0, 0, -6.5]} scale={[1, 1, 0.8]}>{([[1.68, 3, 6.4, PLASTER], [1.67, 2.98, 0.09, '#9A4E34'], [1.67, 2.8, 0.03, '#6E7A52'], [1.67, 3.14, 0.03, '#6E7A52']] as const).map(([R, y, h, c], i) => <mesh key={i} position={[0, y, 0]}><cylinderGeometry args={[R, R, h, 48, 1, true, Math.PI / 2, Math.PI]} /><PaintedMat color={c} tex="plaster" side={BackSide} /></mesh>)}</group>
    {Array.from({length: 13}).map((_, i) => { const a = Math.PI * ((i + 1) / 14), R = 1.45; return <InkBox key={i} pos={[Math.cos(a) * R, BEMA + 0.24, -6.5 - Math.sin(a) * R * 0.8]} rot={[0, -a + Math.PI / 2, 0]} size={[0.42, 0.48, 0.36]} color={STONE} kind="painted" tex="stone" edge={2} />; })}
    {/* the wall with the great arch before the round end */}
    {[-1, 1].map((g) => <group key={g}><Column pos={[g * 1.62, BEMA, -5.5]} h={2.7} r={0.17} color="#DCCDAA" kind="painted" tex="stone" /><InkBox pos={[g * 2.6, 2.6, -5.5]} size={[1.6, 5.2, 0.34]} color={PLASTER} kind="painted" tex="plaster" edge={3} /></group>)}
    <Arch pos={[0, 3.04, -5.5]} span={2.95} depth={0.34} band={0.22} color="#D3BF94" kind="painted" tex="stone" />
    {/* the rows of columns of the hall, the wall over them with high windows, the side walls */}
    {[-1, 1].map((g) => (
      <group key={g}>
        {[-3.9, -2.3, -0.7, 0.9].map((z) => <Column key={z} pos={[g * 2.35, 0, z]} h={3.0} r={0.17} color="#D8C8A4" kind="painted" tex="stone" />)}
        {[-3.1, -1.5, 0.1].map((z) => <Arch key={z} pos={[g * 2.35, 3.0, z]} span={1.24} depth={0.34} band={0.18} rotY={Math.PI / 2} color="#CDB88E" kind="painted" tex="stone" />)}
        <Wall a={[g * 2.35, -5.3]} b={[g * 2.35, 2]} y0={3.7} h={1.5} t={0.3} color={PLASTER} tex="plaster" openings={[1, 2.6, 4.2].map((at) => ({at, w: 0.5, y: 0.35, h: 0.8, arch: true, fill: '#FFE9B4'}))} seed={3} />
        <InkBox pos={[g * 4, 2, -1.5]} size={[0.3, 4, 9]} color="#A98C62" kind="painted" tex="plaster" />
      </group>
    ))}
    <Beams x0={-2.4} x1={2.4} z0={-5.2} z1={1.5} y={4.5} n={7} r={0.1} color={WOOD} shadow={false} />
    <InkBox pos={[0, 5.0, -2]} size={[5, 0.08, 8]} color="#7A5836" kind="painted" tex="wood" shadow={false} />
    {/* the low lattice screen, open in the middle */}
    {[-1, 1].map((g) => <group key={g}><Lattice pos={[g * 1.32, BEMA + 0.36, -4.16]} size={[1.02, 0.66]} n={5} color="#8A6440" />{[0.78, 1.86].map((x) => <InkBox key={x} pos={[g * x, BEMA + 0.42, -4.16]} size={[0.1, 0.84, 0.1]} color="#7A5636" kind="painted" tex="wood" edge={2} />)}</group>)}
    {([[-0.98, 2.62, -4.9, 2], [0.98, 2.62, -4.9, 5], [-1.35, 2.95, -3.1, 7], [1.3, 2.95, -3.1, 9]] as const).map(([x, y, z, s]) => <GlassLamp key={s} pos={[x, y, z]} t={t} seed={s} />)}
    <LightPool pos={[-0.98, 2.5, -5.28]} rot={[0, 0, 0]} r={0.9} amt={0.3} /><LightPool pos={[0.98, 2.5, -5.28]} rot={[0, 0, 0]} r={0.9} amt={0.3} />
    {([[-0.5, 0.02, -2.6, 0.9], [0.35, 0.02, -1.2, 1.1], [0.1, 0.02, -3.3, 0.7]] as const).map(([x, y, z, r], i) => <LightPool key={i} pos={[x, y, z]} r={r} amt={0.4} color="#FFD08A" />)}
    <LightPool pos={[0.2, BEMA + 0.02, -4.7]} r={1.6} amt={0.35} color="#FFD694" />
  </group>
);
/** THE STAND at his left hand, in his own rig units (feet at 0,0): a wooden post on a cross foot, a sloped board, an open book */
export const BookStand: React.FC<{x: number}> = ({x}) => (
  <g transform={`translate(${x} 0)`} strokeLinejoin="round">
    <ellipse cx={0} cy={4} rx={78} ry={12} fill="#1A100A" opacity={0.35} />
    <path d="M -62 2 L -54 -16 L 54 -16 L 62 2 Z" fill="#6A4A2E" stroke={INK} strokeWidth={6} /><path d="M -13 -14 L -10 -216 L 10 -216 L 13 -14 Z" fill="#7E5A38" stroke={INK} strokeWidth={6} /><path d="M 2 -18 L 2 -216 L 8 -216 L 10 -18 Z" fill="#5A3E26" opacity={0.7} />
    {/* the sloping board, deep enough for a hand to lie flat on the open book */}
    <g transform="translate(0 18)">
    <path d="M -84 -246 L 84 -246 L 72 -324 L -72 -324 Z" fill="#8A6440" stroke={INK} strokeWidth={6} /><path d="M -87 -246 L 87 -246 L 87 -231 L -87 -231 Z" fill="#6A4A2E" stroke={INK} strokeWidth={5} />
    <path d="M 0 -250 Q -34 -263 -74 -253 L -64 -327 Q -30 -336 0 -324 Q 30 -336 64 -327 L 74 -253 Q 34 -263 0 -250 Z" fill="#EADBB6" stroke={INK} strokeWidth={5} /><path d="M 0 -250 L 0 -324" stroke={INK} strokeWidth={3} />
    {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${-62 + i} ${-265 - i * 12} Q -34 ${-273 - i * 12} -9 ${-264 - i * 12} M ${62 - i} ${-265 - i * 12} Q 34 ${-273 - i * 12} 9 ${-264 - i * 12}`} fill="none" stroke="#8A7452" strokeWidth={2.4} />)}</g>
  </g>
);

/* ------------------------------------------------------------------------------------------------ the reader's room, by day */
export const HOME: PaintedPreset = {...PAINTED_PRESETS.temple, keyDir: [0.42, 0.86, 0.42], keyColor: '#FFE8BE', keyI: 2.8, litTint: [1.08, 1.01, 0.88], shadowTint: [0.82, 0.8, 0.84], shadowVal: 0.56, fog: ['#BFAE92', '#B9A88C', '#B4A286'], fogNear: 9, fogFar: 40, fogAmt: 0.4, bg: '#B0A084'};
export const TABLE16 = {x: -0.62, z: -0.2, h: 0.72};
export const Home3: React.FC<{table?: boolean}> = ({table}) => (
  <group>
    <InkBox pos={[0, -0.05, 0]} size={[9, 0.1, 8]} color="#9A7852" kind="painted" tex="wood" edge={2} />{Array.from({length: 14}, (_, i) => <InkBox key={i} pos={[-3.2 + i * 0.5, 0.003, 0]} size={[0.012, 0.008, 8]} color="#6A4E34" kind="painted" tex="wood" edge={0} shadow={false} />)}
    <InkBox pos={[0, 1.5, -1.75]} size={[8, 3.4, 0.15]} color="#C9B894" kind="painted" tex="plaster" edge={0} /><InkBox pos={[0, 0.09, -1.66]} size={[8, 0.18, 0.05]} color="#E6DAC0" kind="painted" tex="wood" edge={2} />
    {/* the window with its curtain, far to the left; a shelf with books and a plant on the right */}
    <group position={[-1.5, 1.62, -1.66]}><mesh><planeGeometry args={[0.95, 1.15]} /><meshBasicMaterial color="#DCEBEE" toneMapped={false} /></mesh>{[[0, 0.6, 1.08, 0.08], [0, -0.6, 1.16, 0.09], [-0.5, 0, 0.08, 1.2], [0.5, 0, 0.08, 1.2], [0, 0, 0.045, 1.15], [0, 0.1, 0.95, 0.045]].map(([x, y, w, h], i) => <InkBox key={i} pos={[x, y, 0.03]} size={[w, h, 0.06]} color="#E9DFC8" kind="painted" tex="wood" edge={2} shadow={false} />)}
      {[0, 1, 2, 3].map((i) => <InkCylinder key={i} pos={[0.62 + i * 0.07, -0.12, 0.09]} r={0.045} h={1.7} seg={8} color={i % 2 ? '#B9694A' : '#A95B3E'} kind="painted" tex="plaster" edge={2} shadow={false} />)}</group>
    <group position={[1.25, 1.42, -1.55]}><InkBox pos={[0, 0, 0]} size={[1.35, 0.05, 0.26]} color="#7A5636" kind="painted" tex="wood" edge={3} shadow={false} />
      {[['#8A3E32', 0.27], ['#2F4A5C', 0.31], ['#C49A4A', 0.25], ['#5A6A48', 0.3], ['#6A4A5A', 0.28], ['#B8805A', 0.24]].map(([c, h], i) => <InkBox key={i} pos={[-0.52 + i * 0.075, 0.025 + (h as number) / 2, 0]} size={[0.062, h as number, 0.19]} color={c as string} kind="painted" tex="plaster" edge={2} shadow={false} />)}
      <InkCylinder pos={[0.4, 0.1, 0]} r={0.07} rTop={0.095} h={0.16} seg={12} color="#B26A48" kind="painted" tex="plaster" edge={2} shadow={false} />{Array.from({length: 9}, (_, i) => { const a = i * 0.7; return <mesh key={i} position={[0.4 + Math.cos(a) * 0.08, 0.28 + (i % 3) * 0.045, Math.sin(a) * 0.05]} rotation={[0.3, a, 0.9 * Math.cos(a) * -1]} scale={[0.035, 0.11, 0.02]}><sphereGeometry args={[1, 8, 6]} /><meshBasicMaterial color={i % 2 ? '#5E7A48' : '#4A653A'} /></mesh>; })}</group>
    {table && <group position={[TABLE16.x, 0, TABLE16.z]}><InkBox pos={[0, TABLE16.h - 0.03, 0]} size={[0.86, 0.06, 0.7]} color="#8E673F" kind="painted" tex="wood" edge={3} />{[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <InkBox key={i} pos={[a * 0.37, (TABLE16.h - 0.06) / 2, b * 0.29]} size={[0.07, TABLE16.h - 0.06, 0.07]} color="#74512F" kind="painted" tex="wood" edge={3} />)}</group>}
  </group>
);
