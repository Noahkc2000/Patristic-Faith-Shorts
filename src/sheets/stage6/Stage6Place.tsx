/* THE TEST PLACES OF STAGE 6 (backgrounds, objects and every shot, 2026-12-26). For the "was / now" proofs only: NOT
   researched hero sets, not registered in sets/index.ts, used by no video. Built from the set kit (Kit.tsx) and the new
   pieces of stage 6 (KitWorld.tsx). One definition, five small places chosen by `opts.place`:

     cana      the service court of a house in Cana: plastered walls, a doorway, an unlit lamp niche, a mat
               (of the six stone jars only the one being filled is drawn, as a kit object: John 2:6-7)
     night     a poor room in Patara at night (about AD 280): one lamp in a real niche, a sleeping mat, a chest, jars, a
               small high window with the moon's patch on the floor
     dawn      the court over the lions' den at first light (Daniel 6:19): a palace wall with one door, paving, the mouth of
               the den LEVEL with the paving under a stone slab with a cord and a clay seal (6:17)
     furnace   the brick furnace on the plain of Dura (Daniel 3): a kiln wall with an arched mouth, daylight
     elah      the Valley of Elah (1 Samuel 17): open ground, the dry brook, low hills

   Every surface that lies on another is APART (2 cm) from it: the paving flicker of the Furnace video is not built in here.
   Our drawings, confidence C: before a video films in one of these it needs its own research card and a registered set. */
import React from 'react';
import * as THREE from 'three';
import {InkBox, InkCylinder} from '../../engine/Stylized3DEnvironment';
import {PAINTED_PRESETS} from '../../engine/PaintedLight';
import {Chest, Ground, Heap, LightPool, LowTable, Paving, ReedMat, Vessel, Wall, K} from '../../engine/sets/Kit';
import {APART, DeepNiche, LightPatch, nicheOpening} from '../../engine/sets/KitWorld';
import {hash01} from '../../engine/physics/WorldMotion';
import type {HeroSetDef, SetProps} from '../../engine/sets/HeroSet';

type V3 = [number, number, number];
export type Stage6PlaceId = 'cana' | 'night' | 'dawn' | 'furnace' | 'elah';
const PLASTER = '#E2D6BC', DARK = '#241A12', STONE = '#D4C6A2';

/* ----------------------------------------------------------------------------------------------------------- cana */
export const CANA = {wallZ: -3.4, t: 0.5, nicheX: -0.78};
const Cana: React.FC<SetProps> = () => (
  <group>
    <Ground x0={-12} x1={12} z0={-9} z1={9} y={-APART} color="#B9A27C" tex="mud" />
    <Paving x0={-4.2} x1={4.2} z0={CANA.wallZ} z1={6} y={0} th={0.3} size={[0.95, 0.72]} color="#CBBD9A" tex="plaster" seed={4} />
    <Wall a={[-4.4, CANA.wallZ]} b={[4.4, CANA.wallZ]} h={3.8} t={CANA.t} color={PLASTER} tex="plaster" seed={3}
      openings={[{at: 1.5, w: 1.1, h: 2.3, arch: true, fill: DARK}]} />
    <InkBox pos={[-2.9, 0.03, CANA.wallZ + 0.2]} size={[1.25, 0.06, 0.34]} color={STONE} kind="painted" tex="stone" edge={2} shadow={false} />
    <Wall a={[-4.4, 6]} b={[-4.4, CANA.wallZ]} h={3.8} t={0.5} color="#D8CBB0" tex="plaster" seed={7} openings={[{at: 4.4, w: 0.7, h: 0.7, y: 1.9, fill: DARK}]} />
  </group>
);

/* ----------------------------------------------------------------------------------------------------------- night */
export const NIGHT = {wallZ: -2.7, t: 0.5, leftX: -2.7, nicheX: 0.58, nicheY: 1.5, window: {z: -1.2, y: 2.05, w: 0.5, h: 0.5}, patch: [-0.72, 0, -0.42] as V3};
/** the flame of the niche lamp, in metres: the people's light plan reads this */
export const NIGHT_LAMP: V3 = [NIGHT.nicheX + 0.05, NIGHT.nicheY + 0.06, NIGHT.wallZ + NIGHT.t / 2 - 0.09];
const Night: React.FC<SetProps> = ({t}) => (
  <group>
    <Ground x0={-9} x1={9} z0={-8} z1={8} y={0} color="#7E6A52" tex="mud" />
    <Wall a={[-3.2, NIGHT.wallZ]} b={[3.6, NIGHT.wallZ]} h={3.2} t={NIGHT.t} color="#CDBE9E" tex="plaster" seed={5} openings={[nicheOpening(NIGHT.nicheX + 3.2, NIGHT.nicheY)]} />
    <DeepNiche pos={[NIGHT.nicheX, NIGHT.nicheY, NIGHT.wallZ + NIGHT.t / 2]} t={t} depth={NIGHT.t / 2} wall="#CDBE9E" pool={1.5} seed={4} glow={0.4} s={1.75} />
    {/* the lamp's light on the back wall and on the floor under it */}
    <LightPool pos={[NIGHT.nicheX, 1.35, NIGHT.wallZ + NIGHT.t / 2 + 0.03]} rot={[0, 0, 0]} r={2.6} amt={0.42} />
    <LightPool pos={[NIGHT.nicheX - 0.2, APART, NIGHT.wallZ + 1.5]} r={2.3} amt={0.36} />
    <Wall a={[NIGHT.leftX, 4]} b={[NIGHT.leftX, NIGHT.wallZ]} h={3.2} t={0.5} color="#BFB092" tex="plaster" seed={9}
      openings={[{at: 4 - NIGHT.window.z, w: NIGHT.window.w, h: NIGHT.window.h, y: NIGHT.window.y, fill: '#5E78A8'}]} />
    {/* the moon comes in by the small window: a slanted patch in the window's shape on the floor (never a round spot) */}
    <LightPatch pos={[NIGHT.patch[0], APART * 1.5, NIGHT.patch[2]]} w={0.8} d={1.05} rotY={0.45} color="#9DB4EA" amt={0.24} />
    {/* what a poor house holds, at the walls: the bed mat with its rolled cover, a chest, the store jars, a low table */}
    <ReedMat pos={[0.05, 0.012 + APART, NIGHT.wallZ + 0.95]} size={[1.8, 0.8]} />
    <Chest pos={[2.55, 0, NIGHT.wallZ + 0.7]} size={[0.8, 0.5, 0.45]} />
    <LowTable pos={[2.35, 0, -0.75]} size={[0.6, 0.6]} round /><Vessel kind="bowl" pos={[2.35, 0.3, -0.75]} />
  </group>
);

/* ----------------------------------------------------------------------------------------------------------- dawn */
export const DAWN = {wallZ: -4.2, den: [0.44, 0, -0.9] as V3, r: 0.38};
/** The stone on the den (Daniel 6:17; checker's repair: the first one, a pale box with a cord across it, read as a parcel). A rough
 *  grey slab, uneven all round; ONE cord that goes from its top over the edge to the rim below; a flat lump of clay pressed on the cord
 *  ACROSS THE JOINT, with the mark of a seal in it: whoever moves the stone breaks the clay. Our drawing (C): the text says only "sealed". */
const SealedStone: React.FC<{at: V3}> = ({at}) => {
  const {slab, line} = React.useMemo(() => {
    const n = 13, H = 0.2, r = (k: number) => hash01(41 + k), top: V3[] = [], bot: V3[] = [];
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, q = 0.6 * (0.86 + 0.17 * r(i)); bot.push([Math.cos(a) * q * 1.08, 0, Math.sin(a) * q]); top.push([Math.cos(a) * q * (0.9 + 0.06 * r(i + 20)) * 1.08, H * (0.9 + 0.14 * r(i + 40)), Math.sin(a) * q * 0.93]); }
    const v: number[] = [], tri = (a: V3, b: V3, c: V3) => v.push(...a, ...b, ...c), mid: V3 = [0.02, H * 1.05, 0];
    for (let i = 0; i < n; i++) { const k = (i + 1) % n; tri(bot[i], top[i], bot[k]); tri(top[i], top[k], bot[k]); tri(top[i], mid, top[k]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals();
    return {slab: g, line: [...top, top[0]]};
  }, []);
  const z = 0.578;
  return (
    <group position={at}>
      <mesh geometry={slab} castShadow receiveShadow><meshLambertMaterial color="#AEB6BE" flatShading side={THREE.DoubleSide} /></mesh>
      <mesh geometry={slab} scale={[1.009, 1.012, 1.009]} position={[0, -0.001, 0]}><meshBasicMaterial color="#1B1611" side={THREE.BackSide} /></mesh>
      {line.slice(1).map((b, i) => { const a = line[i], m: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), d.clone().normalize()); return <mesh key={i} position={m} quaternion={q}><boxGeometry args={[d.length(), 0.007, 0.007]} /><meshBasicMaterial color="#7C7E80" /></mesh>; })}
      {/* the cord: over the top, down the front, on to the rim */}
      <mesh position={[0.1, 0.212, 0.22]} rotation={[0.02, 0, 0]}><boxGeometry args={[0.028, 0.018, 0.62]} /><meshBasicMaterial color="#5E4628" /></mesh>
      <mesh position={[0.1, 0.085, z - 0.02]} rotation={[-0.14, 0, 0]}><boxGeometry args={[0.028, 0.27, 0.018]} /><meshBasicMaterial color="#5E4628" /></mesh>
      {/* the clay across the joint of stone and rim, and the seal's mark: three wedges in an oval (NEVER a cross here: five centuries too early) */}
      <mesh position={[0.1, 0.01, z + 0.02]} scale={[1.2, 0.72, 0.26]}><sphereGeometry args={[0.092, 20, 14]} /><meshLambertMaterial color="#9C6A4A" /></mesh>
      <mesh position={[0.1, 0.012, z + 0.048]} scale={[1.15, 0.72, 1]}><ringGeometry args={[0.044, 0.053, 22]} /><meshBasicMaterial color="#5E3A26" /></mesh>
      {[-0.022, 0, 0.022].map((dx, i) => <mesh key={i} position={[0.1 + dx, 0.012 + (i === 1 ? 0.004 : 0), z + 0.0485]} rotation={[0, 0, -Math.PI / 2]}><circleGeometry args={[0.014, 3]} /><meshBasicMaterial color="#5E3A26" /></mesh>)}
    </group>
  );
};
const Dawn: React.FC<SetProps> = () => (
  <group>
    <Ground x0={-40} x1={40} z0={-40} z1={14} y={-APART} color="#A8906E" tex="mud" />
    <Paving x0={-6} x1={6} z0={DAWN.wallZ} z1={7} y={0} th={0.3} size={[1.1, 0.85]} color="#C9B896" seed={6} />
    <Wall a={[-7, DAWN.wallZ]} b={[7, DAWN.wallZ]} h={2.9} t={0.7} color="#C8A878" tex="plaster" seed={11} joints={{course: 0.34, block: 0.7, opacity: 0.35}} />
    {/* the first light: it comes low from the right and warms the top of the wall first (the court below is still in the cool) */}
    <LightPool pos={[3.4, 2.5, DAWN.wallZ + 0.38]} rot={[0, 0, 0]} r={6.5} amt={0.55} color="#FF9A5A" />
    <LightPool pos={[2.2, APART, -1.4]} r={3.6} amt={0.22} color="#FFB070" />
    {/* far off, the stepped temple tower of the city: three plain steps, pale in the morning air */}
    {[[20, 7, 0], [13, 6, 7], [7, 5, 13]].map(([w, h, y], i) => <InkBox key={i} pos={[-19, y + h / 2, -150]} size={[w, h, w]} color="#B89A78" kind="painted" tex="plaster" edge={2} shadow={false} />)}
    {/* the mouth of the den: a ring of cut stone level with the paving, and the stone laid on it */}
    {/* the low stone ring round the mouth of the den: a plain lit cylinder (the inked one left a black wedge of its outline hull at the far end) */}
    <mesh position={[DAWN.den[0], 0.06, DAWN.den[2]]} receiveShadow><cylinderGeometry args={[DAWN.r + 0.24, DAWN.r + 0.26, 0.12, 44]} /><meshLambertMaterial color="#B4A27E" /></mesh>
    <mesh position={[DAWN.den[0], 0.125, DAWN.den[2]]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[DAWN.r, 22]} /><meshBasicMaterial color="#120C08" /></mesh>
    <SealedStone at={[DAWN.den[0], 0.12, DAWN.den[2]]} />
  </group>
);

/* ----------------------------------------------------------------------------------------------------------- furnace */
export const FURNACE = {wallZ: -2.4, t: 1.0, mouthW: 1.5, mouthH: 1.9, top: 3.7, mouth: [0, 0, -1.86] as V3};
const BRICK = '#9E6A48';
const Furnace: React.FC<SetProps> = () => (
  <group>
    <Ground x0={-60} x1={60} z0={-60} z1={14} y={-APART} color="#BDA47A" tex="mud" />
    <Paving x0={-5} x1={5} z0={FURNACE.wallZ - 0.4} z1={5} y={0} th={0.3} size={[0.6, 0.6]} color="#B59470" tex="plaster" seed={8} />
    {/* the kiln: a thick fired-brick wall, an arched firing mouth, a stepped top */}
    <Wall a={[-3.1, FURNACE.wallZ]} b={[3.1, FURNACE.wallZ]} h={FURNACE.top} t={FURNACE.t} color={BRICK} tex="mud" seed={2} joints={{course: 0.16, block: 0.42, opacity: 0.5, color: '#5E3A24'}}
      openings={[{at: 3.1, w: FURNACE.mouthW, h: FURNACE.mouthH, arch: true, fill: '#FFC24A'}]} />
    {/* the fire-blackened brick round the mouth: a ring of darker brick (soot), drawn as a frame */}
    {[-1, 1].map((sd) => <InkBox key={sd} pos={[sd * (FURNACE.mouthW / 2 + 0.14), FURNACE.mouthH * 0.42, FURNACE.wallZ + FURNACE.t / 2 + 0.03]} size={[0.26, FURNACE.mouthH * 0.84, 0.06]} color="#5A3622" kind="painted" tex="mud" edge={2} shadow={false} />)}
    <InkBox pos={[0, 4.0, FURNACE.wallZ]} size={[4.4, 0.6, FURNACE.t]} color="#8E5E40" kind="painted" tex="mud" edge={3} />
    <InkBox pos={[0, 4.55, FURNACE.wallZ]} size={[2.6, 0.5, FURNACE.t]} color="#8E5E40" kind="painted" tex="mud" edge={3} />
    {/* fuel beside it, and the fire's light on the paving */}
    <Heap pos={[-3.3, 0, -1.2]} r={0.7} h={0.45} color="#4A3A2C" tex="mud" seed={3} />
    <LightPool pos={[0, APART, -0.6]} r={3.4} amt={0.55} color="#FF9A3A" />
    <LightPool pos={[0, APART * 1.4, -1.3]} r={1.6} amt={0.5} color="#FFD27A" />
  </group>
);

/* ----------------------------------------------------------------------------------------------------------- elah */
const Elah: React.FC<SetProps> = () => (
  <group>
    <Ground x0={-200} x1={200} z0={-240} z1={30} y={0} color="#C2AC80" tex="sand" />
    {/* the hills on both sides of the valley: low and round, each a little paler than the one in front of it */}
    {[[-30, -46, 24, 6.5, '#9A9060'], [26, -52, 26, 7.5, '#A29868'], [-4, -74, 36, 9, '#ACA274'], [54, -90, 40, 11, '#B4AA80'], [-62, -96, 44, 12, '#B8AE86']].map(([x, z, r, h, c], i) => (
      <Heap key={`h${i}`} pos={[x as number, -0.3, z as number]} r={r as number} h={h as number} color={c as string} tex="sand" seed={i + 11} />
    ))}
    {/* dry scrub on the valley floor behind them: low dark tufts, none behind a head */}
    {[[-5.2, -9, 0.5], [5.6, -11, 0.6], [-9, -16, 0.7], [10, -18, 0.8], [2.6, -22, 0.7], [-3, -26, 0.8]].map(([x, z, r], i) => <Heap key={`s${i}`} pos={[x, 0, z]} r={r} h={r * 0.75} color="#6E7248" tex="sand" seed={i + 30} />)}
  </group>
);

const Place: React.FC<SetProps> = (p) => {
  const place = (p.opts?.place ?? 'cana') as Stage6PlaceId;
  return place === 'night' ? <Night {...p} /> : place === 'dawn' ? <Dawn {...p} /> : place === 'furnace' ? <Furnace {...p} /> : place === 'elah' ? <Elah {...p} />
    : <Cana {...p} />;
};

const spot = (x: number, z: number): V3 => [x, 0, z];
export const STAGE6_PLACE: HeroSetDef = {
  id: 'stage6Place', name: 'Five small test places for the "was / now" proofs of stage 6', interior: false,
  scenes: ['Test places only: no video films here'],
  hours: ['golden', 'noon', 'night', 'dawn'], hour: 'golden',
  over: {
    golden: {...PAINTED_PRESETS.golden, keyDir: [0.5, 0.62, 0.6]},
    noon: {...PAINTED_PRESETS.noon, keyDir: [-0.45, 0.8, 0.4], fogNear: 30, fogFar: 160},
    // a room at night with one lamp: the far light is weak and comes from the lamp's side, the fog is near and warm-dark
    night: {...PAINTED_PRESETS.night, keyDir: [0.35, 0.6, 0.7], fogNear: 5, fogFar: 26},
    dawn: {...PAINTED_PRESETS.dawn, keyDir: [0.7, 0.3, 0.45]},
  },
  Set: Place,
  place: 'cityStreet', palette: 'jerusalemLimestone',
  bounds: {x: [-12, 12], z: [-12, 8]},
  spots: {middle: spot(0, 0)},
  angles: [{id: 'front', name: 'From the front', size: 'WS', angle: 'eye', why: 'The test camera: square to the back wall.', cam: {pos: [0, 1.4, 7], target: [0, 1.2, 0], fov: 34}, subject: spot(0, 0), origin: [0, 0, 0], extent: 8, far: 400}],
  facts: [{what: 'Six stone water jars stood at the wedding in Cana, each holding two or three measures (John 2:6).', conf: 'A', src: 'John 2:6'},
    {what: 'A stone was laid on the mouth of the den and sealed with the king\'s signet (Daniel 6:17).', conf: 'A', src: 'Daniel 6:17'},
    {what: 'The rooms, the kiln and the valley are our own drawings for the tests.', conf: 'C', src: 'our reconstruction'}],
  traps: ['A round pool of light with no window to make it.', 'Two floors at one height (the picture flickers between their colours).', 'A lamp niche painted on the wall instead of cut into it.'],
  choices: ['Test places: before a video films in one, it needs its own research card and a registered hero set.'],
};
