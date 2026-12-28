/* "faith", GROUP A: A SMALL STREET OF TODAY (shots 4 and 5), an ordinary town in no named country, a dry autumn day in soft daylight.
   THE PLAN, metres, y up. The street runs away from us along -z. She stands at 0,0 on the pavement.
     shops     their front stands on x WALL and looks at +x (at the left of the picture): a baker's, a bookshop, a door, more behind
     kerb      x KERB; the road beyond it to x 7.4; the far pavement and a row of houses at x 9
     along the kerb: a lamp post, two thin trees, a bus stop with a bench (z -6.4)
   No brand, no readable sign: the boards over the windows are plain. The passers-by are drawn by StreetPeople. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Wrap} from '../joseph/JosephScenes';
import {LampRig, LampstandStyle} from '../engine/Lampstand';
import {PAINTED_PRESETS, PaintedMat, PaintedWorld, paintedRig, type PaintedPreset} from '../engine/PaintedLight';
import {InkBox, InkCylinder, Stylized3DEnvironment, type Char3, type V3} from '../engine/Stylized3DEnvironment';
import {FlatBox, Paving} from '../engine/sets/Kit';
import {Lit} from '../engine/light/LightKit';
import {at3, lightPlan3} from '../engine/light/LightPlan3';
import type {Cam3} from '../engine/camera/Lens';
import {locoRig, planRoute, routeAt} from '../engine/motion/Locomotion';
import {lineAt, routePlace3} from '../engine/motion/WalkPlace3';
import {FIT, who, type Cast} from './FaithHill';
import {h1} from './FaithPaper';

const WALL = -2.5, KERB = 1.75;
/** soft light from a pale sky: cool shade, no hard sun (colour script: cyan-blue first, value 64) */
export const STREET: PaintedPreset = {...PAINTED_PRESETS.noon, keyDir: [0.42, 0.82, 0.42], keyColor: '#F4F5F1', keyI: 2.9, hemiSky: '#C9D6E0', hemiGround: '#8A8C8E', litTint: [1.0, 1.01, 1.02], shadowTint: [0.86, 0.93, 1.04], shadowVal: 0.76, skyAmb: [0.95, 0.98, 1.05], groundBounce: [1.0, 1.0, 1.0],
  termTint: [1.0, 0.99, 0.98], termAmt: 0.08, rim: 0.06, fog: ['#C3CFD7', '#C9D5DD', '#D2DDE4'], fogNear: 9, fogFar: 44, fogAmt: 0.8, clouds: 0, bg: '#CBD7DF'};
const S = {kind: 'painted' as const};

/** one house with a shop: `w` along the street. Drawn looking at +z round its own middle; the street turns it */
const Shop: React.FC<{w: number; wall: string; trim: string; awning?: string; goods?: 'bread' | 'books' | 'plants' | 'none'; seed: number; h?: number}> = ({w, wall, trim, awning, goods = 'none', seed, h = 6.4}) => {
  const win = w - 1.5, wx = -0.5;   // the wide window; the door stands at the right end
  return (
    <group>
      <InkBox pos={[0, h / 2, -0.6]} size={[w, h, 1.1]} color={wall} {...S} tex="brick" edge={3} />
      {/* the shop front: a wooden frame, a low panel, one large pane, a door with a pane */}
      <InkBox pos={[0, 1.5, -0.02]} size={[w - 0.12, 3.0, 0.1]} color={trim} {...S} tex="wood" edge={3} />
      <InkBox pos={[wx, 0.28, 0.06]} size={[win, 0.5, 0.08]} color={trim} {...S} tex="wood" edge={2.5} />
      <FlatBox pos={[wx, 1.45, 0.045]} size={[win - 0.16, 1.7, 0.02]} color="#5E7480" />
      <FlatBox pos={[wx, 0.95, 0.058]} size={[win - 0.16, 0.72, 0.004]} color="#7C8E96" />
      {[-0.3, 0.12].map((u, i) => <FlatBox key={i} pos={[wx + u * win, 1.5, 0.062]} rot={[0, 0, -0.42]} size={[i ? 0.08 : 0.2, 2.0, 0.003]} color="#93A7B1" />)}
      {goods === 'bread' && Array.from({length: 14}, (_, i) => <mesh key={i} position={[wx - win * 0.4 + ((i % 7) * win * 0.8) / 6, i < 7 ? 0.64 : 1.12, 0.1]} rotation={[0, 0, (h1(i, seed) - 0.5) * 0.3]} scale={[0.13 + 0.03 * h1(i, seed + 1), 0.075, 0.05]}><sphereGeometry args={[1, 14, 10]} /><PaintedMat color={i % 3 ? '#B98B55' : '#A47442'} tex="sand" /></mesh>)}
      {goods === 'bread' && <InkBox pos={[wx, 1.03, 0.08]} size={[win - 0.2, 0.04, 0.08]} color={trim} {...S} tex="wood" edge={1.5} />}
      {goods === 'books' && Array.from({length: 13}, (_, i) => { const hh = 0.26 + 0.12 * h1(i, seed); return <InkBox key={i} pos={[wx - win * 0.42 + (i * win * 0.84) / 12, 0.55 + hh / 2, 0.1]} rot={[0, 0, (h1(i, seed + 2) - 0.5) * 0.12]} size={[0.13, hh, 0.05]} color={['#7A4A42', '#4A6272', '#8A8262', '#5A6A54', '#6A5A6E'][i % 5]} {...S} tex="plaster" edge={2} />; })}
      {goods === 'plants' && Array.from({length: 4}, (_, i) => <group key={i} position={[wx - win * 0.36 + i * win * 0.24, 0, 0.34]}><InkCylinder pos={[0, 0.16, 0]} r={0.12} rTop={0.15} h={0.32} seg={12} color="#8E7362" {...S} tex="plaster" edge={2} />{Array.from({length: 7}, (_q, j) => <mesh key={j} position={[0.1 * Math.cos(j * 2.4), 0.42 + 0.09 * h1(j, i + seed), 0.1 * Math.sin(j * 2.4)]} scale={[0.1, 0.13, 0.1]}><sphereGeometry args={[1, 10, 8]} /><PaintedMat color={j % 2 ? '#6C7F5E' : '#5B6F54'} tex="grass" /></mesh>)}</group>)}
      <InkBox pos={[wx, 2.36, 0.07]} size={[win, 0.1, 0.08]} color={trim} {...S} tex="wood" edge={2} />
      {[-1, 0, 1].map((g) => <InkBox key={g} pos={[wx + (g * (win - 0.08)) / 2, 1.4, 0.07]} size={[0.08, 1.9, 0.08]} color={trim} {...S} tex="wood" edge={2} />)}
      <InkBox pos={[w / 2 - 0.68, 1.12, 0.05]} size={[0.92, 2.24, 0.08]} color="#56666E" {...S} tex="wood" edge={3} />
      <FlatBox pos={[w / 2 - 0.68, 1.38, 0.096]} size={[0.6, 1.4, 0.01]} color="#6E858F" /><InkBox pos={[w / 2 - 0.99, 1.05, 0.12]} size={[0.035, 0.34, 0.05]} color="#B9BCB8" {...S} tex="plaster" edge={1.5} />
      {/* the plain board and the awning */}
      <InkBox pos={[0, 2.78, 0.1]} size={[w - 0.1, 0.46, 0.16]} color={trim} {...S} tex="wood" edge={3} /><FlatBox pos={[0, 2.78, 0.185]} size={[w - 0.5, 0.24, 0.006]} color={wall} />
      {awning && <group position={[wx, 2.5, 0.12]}>{Array.from({length: 8}, (_, i) => { const sw = win / 8, x = -win / 2 + (i + 0.5) * sw; return <React.Fragment key={i}><InkBox pos={[x, -0.16, 0.42]} rot={[0.38, 0, 0]} size={[sw, 0.03, 0.92]} color={i % 2 ? '#DADFDF' : awning} {...S} tex="plaster" edge={1.5} /><InkBox pos={[x, -0.42, 0.85]} size={[sw, 0.17, 0.02]} color={i % 2 ? '#CFD5D6' : awning} {...S} tex="plaster" edge={1.5} /></React.Fragment>; })}</group>}
      {/* the rooms above: two rows of windows, a string course, the eaves */}
      <InkBox pos={[0, 3.18, 0]} size={[w, 0.14, 0.2]} color="#C9CCCA" {...S} tex="stone" edge={2} />
      {[4.2, 5.85].map((y) => Array.from({length: Math.max(2, Math.round(w / 1.35))}, (_, i, a = Math.max(2, Math.round(w / 1.35))) => { const x = -w / 2 + ((i + 0.5) * w) / a; return <group key={`${y}${i}`} position={[x, y, 0]}><InkBox pos={[0, 0, -0.02]} size={[0.84, 1.22, 0.1]} color="#D3D6D3" {...S} tex="plaster" edge={2.5} /><FlatBox pos={[0, 0, 0.036]} size={[0.66, 1.04, 0.01]} color="#6B818C" /><FlatBox pos={[-0.12, 0.1, 0.043]} rot={[0, 0, -0.4]} size={[0.1, 0.9, 0.003]} color="#8FA3AD" /><FlatBox pos={[0, 0.06, 0.046]} size={[0.66, 0.04, 0.01]} color="#D3D6D3" /><InkBox pos={[0, -0.64, 0.06]} size={[0.96, 0.07, 0.16]} color="#C9CCCA" {...S} tex="stone" edge={2} /></group>; }))}
      <InkBox pos={[0, h + 0.06, 0]} size={[w + 0.06, 0.16, 0.36]} color="#B4B9B9" {...S} tex="stone" edge={3} />
    </group>
  );
};
/** a thin street tree in autumn: a trunk that forks, clumps of dull yellow-green leaves */
const StreetTree: React.FC<{x: number; z: number; seed: number}> = ({x, z, seed}) => (
  <group position={[x, 0, z]}>
    <InkBox pos={[0, 0.005, 0]} size={[0.9, 0.03, 0.9]} color="#7E7A70" {...S} tex="mud" edge={2} />
    <InkCylinder pos={[0, 1.2, 0]} r={0.1} rTop={0.07} h={2.4} seg={10} color="#6E665C" {...S} tex="wood" edge={3} />
    {[-1, 1].map((g) => <InkCylinder key={g} pos={[g * 0.2, 2.6, g * 0.08]} rot={[0, 0, -g * 0.5]} r={0.055} rTop={0.03} h={0.95} seg={8} color="#6E665C" {...S} tex="wood" edge={2} />)}
    {Array.from({length: 19}, (_, i) => { const a = i * 2.4, r = 0.25 + 0.75 * Math.sqrt(h1(i, seed)), y = 3.45 + 1.2 * (h1(i, seed + 1) - 0.45); return <mesh key={i} position={[r * Math.cos(a), y, r * Math.sin(a) * 0.8]} scale={[0.42 + 0.16 * h1(i, seed + 2), 0.34 + 0.12 * h1(i, seed + 3), 0.4]} castShadow><icosahedronGeometry args={[1, 2]} /><PaintedMat color={['#A09A62', '#8E8E5E', '#B0A066', '#7F8759'][i % 4]} tex="grass" /></mesh>; })}
  </group>
);
const BusStop: React.FC<{z: number}> = ({z}) => (
  <group position={[KERB - 0.75, 0, z]}>
    {[[-0.55, -1.3], [-0.55, 1.3], [0.5, -1.3], [0.5, 1.3]].map(([x, y], i) => <InkCylinder key={i} pos={[x, 1.2, y]} r={0.04} h={2.4} seg={8} color="#4F5E68" {...S} tex="plaster" edge={2} />)}
    <InkBox pos={[0, 2.45, 0]} size={[1.4, 0.1, 2.9]} color="#5E707B" {...S} tex="plaster" edge={3} />
    <mesh position={[0.5, 1.3, 0]}><boxGeometry args={[0.02, 1.9, 2.5]} /><meshBasicMaterial color="#B5C8D1" transparent opacity={0.45} /></mesh>
    <InkBox pos={[0.28, 0.46, 0]} size={[0.36, 0.06, 1.9]} color="#8C7B66" {...S} tex="wood" edge={2.5} />{[-0.8, 0.8].map((q) => <InkBox key={q} pos={[0.28, 0.22, q]} size={[0.3, 0.44, 0.06]} color="#4F5E68" {...S} tex="plaster" edge={2} />)}
  </group>
);
const LampPost: React.FC<{z: number}> = ({z}) => <group position={[KERB - 0.25, 0, z]}><InkCylinder pos={[0, 0.3, 0]} r={0.1} rTop={0.08} h={0.6} seg={10} color="#46535C" {...S} tex="plaster" edge={2.5} /><InkCylinder pos={[0, 2.4, 0]} r={0.05} rTop={0.035} h={3.8} seg={8} color="#46535C" {...S} tex="plaster" edge={2.5} /><InkBox pos={[-0.3, 4.3, 0]} size={[0.75, 0.07, 0.12]} color="#46535C" {...S} tex="plaster" edge={2} /></group>;
export const Street3: React.FC = () => (
  <group>
    <Paving x0={WALL - 0.2} x1={KERB} z0={-30} z1={5} size={[0.95, 0.7]} color="#B9BEBE" seed={4} jointColor="#7F888C" />
    <InkBox pos={[KERB + 0.09, -0.05, -12]} size={[0.18, 0.12, 36]} color="#D0D3D1" {...S} tex="stone" edge={2.5} />
    <InkBox pos={[4.7, -0.22, -12]} size={[5.6, 0.2, 36]} color="#7B858B" {...S} tex="sand" edge={0} />
    {Array.from({length: 9}, (_, i) => <FlatBox key={i} pos={[4.7, -0.115, 2 - i * 3.4]} size={[0.12, 0.004, 1.6]} color="#D6DBDA" />)}
    <InkBox pos={[8.4, -0.05, -12]} size={[1.9, 0.12, 36]} color="#C4C8C6" {...S} tex="stone" edge={2.5} />
    {/* the shops at the left; z = the middle of each house */}
    <group rotation={[0, Math.PI / 2, 0]} position={[WALL, 0, 0]}>
      <group position={[-2.6, 0, 0]}><Shop w={4.4} wall="#B9ADA0" trim="#6A7F86" goods="plants" seed={3} /></group>
      <group position={[1.8, 0, 0]}><Shop w={4.2} wall="#A9B3B8" trim="#5B6B78" awning="#7F98A5" goods="books" seed={7} h={6.9} /></group>
      <group position={[6.1, 0, 0]}><Shop w={4.2} wall="#C2B6A4" trim="#7C6E62" awning="#A98F7A" goods="bread" seed={11} /></group>
      <group position={[10.4, 0, 0]}><Shop w={4.2} wall="#A7A9A6" trim="#66776F" goods="none" seed={13} h={7.1} /></group>
      <group position={[14.8, 0, 0]}><Shop w={4.4} wall="#B8AFA6" trim="#6C7680" awning="#8FA09A" goods="none" seed={17} /></group>
    </group>
    {/* the far side, and the row of houses where the street bends */}
    {[2, -3, -8, -13, -18].map((z, i) => <group key={z} rotation={[0, -Math.PI / 2, 0]} position={[9.4, 0, z]}><Shop w={4.9} wall={['#B3ACA2', '#A4AFB5', '#BBB2A6', '#A9ADA9', '#B5AA9E'][i]} trim={['#6E7C82', '#75695F', '#5F7078', '#6C7A70', '#7A7068'][i]} seed={20 + i} h={6 + (i % 2) * 0.8} /></group>)}
    {[-7, -2.2, 2.6, 7.4].map((x, i) => <group key={x} position={[x + 1, 0, -25]}><Shop w={4.7} wall={['#B4B4AE', '#B9ADA0', '#A9B3B8', '#BDB4A8'][i]} trim="#6F7E84" seed={30 + i} h={6.2 + (i % 2)} /></group>)}
    <LampPost z={-3.6} /><StreetTree x={KERB - 0.5} z={-7.6} seed={2} /><StreetTree x={KERB - 0.5} z={-17} seed={5} /><StreetTree x={8.1} z={-7} seed={8} /><BusStop z={-11.2} />
    {/* a few leaves on the pavement */}
    {Array.from({length: 26}, (_, i) => <mesh key={i} position={[WALL + 0.4 + 3.6 * h1(i, 41), 0.016, 1.8 - 9 * h1(i, 42)]} rotation={[-Math.PI / 2, 0, 6.28 * h1(i, 43)]} scale={[0.05, 0.028, 1]}><circleGeometry args={[1, 7]} /><meshBasicMaterial color={['#A8935A', '#96834F', '#8C8A58'][i % 3]} /></mesh>)}
  </group>
);

/* ------------------------------------------------------------------------------------------------ the passers-by */
/** quiet clothes, so that the green jumper and the lit page stay the only strong colours of the shot */
const wear = (c: Cast, robe: string, robeShade: string): Cast => ({...c, look: {...c.look, robe, robeShade, sleeveColor: robe}});
const cropped = (c: Cast): Cast => ({...c, look: {...c.look, hairStyle: 'short'}});
type Walker = {id: string; c: Cast; from: V3; to: V3; seed: number; /** he walks away from us: seen from behind */ away?: boolean};
/** new people, cast for this video; nobody looks at her unkindly, each just goes his way */
const WALKERS: Walker[] = [
  {id: 'w1', c: wear(who('today', 'm', 46, 911, 'african'), '#5F6C78', '#4B5661'), from: [-1.5, 0, -5.6], to: [-1.6, 0, 1.5], seed: 3},
  /* her hair is short: seen from behind, a loose curtain of hair let the round shoulders and a second slab of hair stick out beside it */
  {id: 'w2', c: cropped(who('today', 'f', 63, 927, 'eastAsian')), from: [1.05, 0, -4.4], to: [0.95, 0, -16], seed: 5, away: true},
  {id: 'w3', c: wear(who('today', 'm', 24, 933, 'southAsian'), '#B9AE98', '#9A907C'), from: [0.12, 0, -9.4], to: [0.0, 0, 2], seed: 8},
];
const T0 = 6, ROUTES = WALKERS.map((w) => ({w, line: lineAt(w.from, w.to), route: planRoute({t0: T0, x0: 0, legs: [{to: 6000, style: w.c.age > 60 ? 'elder' : 'normal', maxStep: 172}], legU: 236 * FIT * w.c.heightK, seed: w.seed})}));
const WAITS = [{id: 's2', c: wear(who('today', 'm', 11, 963, 'european'), '#7E93A3', '#66798A'), pos: [0.6, 0, -10.2] as V3, turn: 0.5, seed: 9}];
/** `shift` seconds: the same walkers a little later on their way (shot 5) */
export const streetPeople = (cam: Cam3, t: number, shift = 0, soft = 0, only?: string[]): Char3[] => {
  const plan = lightPlan3({cam, key: STREET.keyDir, kind: 'sun', t}), wrap = (pos: V3, el: React.ReactNode) => <g style={soft ? {filter: `blur(${soft}px)`} : undefined}><LampstandStyle people="2027"><Lit plan={plan} at={at3(cam, pos)} shadow={false} dim={0.15} edge={2}>{el}</Lit></LampstandStyle></g>;
  return [
    ...ROUTES.map(({w, line, route}): Char3 => { const f = routeAt(route, t - 3.4 + shift), pos = line(f.x); return {id: w.id, pos, render: () => wrap(pos, <LampRig {...w.c} {...locoRig(f, {place: routePlace3(cam, line)})} back={w.away} t={t} seed={w.seed} pose="idle" autoPose={false} weight={false} shadow={false} />)}; }),
    ...WAITS.map((w): Char3 => ({id: w.id, pos: w.pos, render: (p) => wrap(w.pos, <LampRig {...w.c} {...p} turn={w.turn} t={t} seed={w.seed} shadow={false} />)})),
  ].filter((c) => !only || only.includes(c.id));
};
/** a pale sky with soft cloud, behind the 3D street */
const Sky: React.FC = () => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    <defs><linearGradient id="fsk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#A9C0CE" /><stop offset="0.5" stopColor="#D5DFE4" /></linearGradient><filter id="fskb" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation={24} /></filter></defs>
    <rect width={1080} height={1920} fill="url(#fsk)" />
    <g filter="url(#fskb)" fill="#EDF1F2" opacity={0.85}>{[[240, 150, 330, 60], [820, 90, 300, 50], [620, 330, 380, 56], [960, 420, 260, 44], [120, 420, 240, 40]].map(([x, y, a, b], i) => <ellipse key={i} cx={x} cy={y} rx={a} ry={b} />)}</g>
  </svg>
);
/** THE STAGE of shots 4 and 5: sky, street, people, then `front` (svg in px) over everybody, then `top` (labels) */
export const StreetStage: React.FC<{t: number; seed: string; cam: Cam3; people: Char3[]; blur?: number; front?: React.ReactNode; top?: React.ReactNode}> = ({t, seed, cam, people, blur = 0, front, top}) => (
  <AbsoluteFill style={{background: STREET.bg}}><LampstandStyle people="2027">
    <Wrap t={t} seed={seed} grade="neutral" particles={null} light={{color: '#E4EDF2', angle: 125, strength: 0.4}}><AbsoluteFill><Sky />
      <Stylized3DEnvironment t={t} transparent setBlur={blur} camera={cam} light={{...paintedRig(STREET).light, extent: 9}} set={<PaintedWorld preset={STREET} t={t}><Street3 /></PaintedWorld>} characters={people} />
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>{front}</svg>
    </AbsoluteFill></Wrap>
    {top}
  </LampstandStyle></AbsoluteFill>
);
