/* HERO SET: a street in Jerusalem in the time of the Gospels (Ultra T18, new build). The stepped street that climbs
   along the foot of the Temple Mount: big limestone slabs, two steps and then a landing, shops on both sides with stone
   counters and awnings, the giant wall of the Temple Mount (blocks with drafted margins) on one side higher up, and the
   great arch that carried a stair up to the Temple courts across the street.
   Plan (metres): the street is 8 wide (x -4..4) and climbs toward -z: every 3 m there is a landing 2.6 m long and two
   risers of 18 cm (streetY(z) gives the height). Shops are 3 m wide, one to a landing. The Temple wall is at x = 7.5 from
   z = -13 upward; the arch spans the street from z = -19 to -34. */
import React from 'react';
import * as THREE from 'three';
import {InkBox, InkCylinder} from '../../Stylized3DEnvironment';
import {PaintedMat, PAINTED_PRESETS} from '../../PaintedLight';
import {BoxHouse, FlatBread, K, Paving, Vessel, Wall} from '../Kit';
import type {HeroSetDef, SetProps} from '../HeroSet';

const Z0 = 8, CYC = 3, LAND = 2.6, RISE = 0.18, N = 19;
/** the height of the street at depth z */
export const streetY = (z: number) => { const u = Z0 - z; if (u <= 0) return 0; const c = Math.floor(u / CYC), r = u - c * CYC; return c * RISE * 2 + (r > LAND ? RISE : 0); };
const st = (x: number, z: number): [number, number, number] => [x, streetY(z), z];
const h1 = (a: number, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const STONE = '#D8C9A4', STONE_D = '#BBAA84', PLASTER = '#E2D6BC', AWN = ['#D9CDB2', '#A8503C', '#4E6C8A', '#C29A48', '#8A6A4A'];
export const STREET = {half: 4, wallX: 7.5, wallFrom: -13, arch: [-34, -19] as [number, number], archTop: 17, openShop: 2};

/** one shop: its front wall with the wide opening, the building behind, a counter, an awning or a propped shutter, goods */
const Shop: React.FC<{c: number; side: 1 | -1; low?: boolean; open?: boolean; t: number; frontOnly?: boolean}> = ({c, side, low, open, frontOnly}) => {
  const zA = Z0 - c * CYC, y = c * RISE * 2, zm = zA - 1.3, sd = c * 2 + (side > 0 ? 1 : 0), H = low ? 3.1 : 5.0 + h1(sd, 1) * 2.0, depth = low ? 3.1 : 5.5;
  const x = side * (STREET.half + 0.25), awn = h1(sd, 2) < 0.62, kind = Math.floor(h1(sd, 3) * 5), col = AWN[Math.floor(h1(sd, 4) * AWN.length)], dark = '#1E1712';
  const ops = [{at: 1.4, w: 2.0, h: 2.3, fill: open ? undefined : dark}, ...(low ? [] : [{at: 1.4 + (h1(sd, 5) - 0.5) * 0.8, w: 0.45, h: 0.62, y: 3.35, fill: dark}])];
  const out = (d: number) => side * (STREET.half - d);                // a point d metres out into the street from the shop front
  const counter = (
    <group>
      <InkBox pos={[out(0.05), y + 0.43, zm + 0.25]} size={[0.5, 0.86, 1.45]} color={STONE_D} kind="painted" tex="stone" edge={3} />
      {kind === 0 && [0, 1, 2].map((i) => <Vessel key={i} kind={(['bowl', 'juglet', 'cup'] as const)[i]} pos={[out(0.05), y + 0.86, zm - 0.3 + i * 0.45]} s={1.5} />)}
      {kind === 1 && [0, 1, 2, 3].map((i) => <FlatBread key={i} pos={[out(0.05), y + 0.86 + i * 0.02, zm + 0.1 + (i % 2) * 0.4]} r={0.15} rotY={i} />)}
      {kind === 2 && [0, 1, 2].map((i) => <InkCylinder key={i} pos={[out(0.05), y + 0.94, zm - 0.25 + i * 0.4]} rot={[0, 0, Math.PI / 2]} r={0.085} h={0.46} seg={10} color={AWN[(i + sd) % AWN.length]} kind="painted" tex="plaster" edge={2} />)}
      {kind === 3 && <Vessel kind="basket" pos={[out(0.05), y + 0.86, zm + 0.25]} s={0.9} />}
      {kind === 4 && <Vessel kind="cookpot" pos={[out(0.05), y + 0.86, zm + 0.2]} s={1.3} />}
    </group>
  );
  if (frontOnly) return counter;
  return (
    <group>
      <Wall a={[x, zA]} b={[x, zA - CYC]} h={H} t={0.5} y0={y} color={h1(sd, 6) < 0.5 ? PLASTER : STONE} tex={h1(sd, 6) < 0.5 ? 'plaster' : 'stone'} openings={ops} joints={h1(sd, 6) < 0.5 ? undefined : {course: 0.42, opacity: 0.4}} seed={sd + 3} />
      {!open && <InkBox pos={[side * (STREET.half + 0.5 + depth / 2), y + H / 2 - 0.5, zA - CYC / 2]} size={[depth, H + 1 - 0.04, CYC - 0.02]} color={h1(sd, 6) < 0.5 ? PLASTER : STONE} kind="painted" tex="plaster" edge={2} />}
      <InkBox pos={[side * (STREET.half + 0.5 + depth / 2), y + H + 0.14, zA - CYC / 2]} size={[depth + 0.5, 0.28, CYC]} color={K.mud} kind="painted" tex="mud" edge={3} />
      {open && <InkBox pos={[side * (STREET.half + 0.5 + depth / 2), y - 0.05, zA - CYC / 2]} size={[depth, 0.1, CYC]} color={K.earth} kind="painted" tex="mud" edge={0} />}
      {counter}
      {awn ? (
        <group>
          <mesh position={[out(0.75), y + 2.42, zm + 0.1]} rotation={[0, 0, side * 0.3]} castShadow receiveShadow><boxGeometry args={[1.62, 0.03, 2.5]} /><PaintedMat color={col} tex="plaster" side={THREE.DoubleSide} groundAO={0} /></mesh>
          {[-1.1, 1.3].map((dz) => <InkCylinder key={dz} pos={[out(1.5), y + 1.1, zm + dz]} r={0.032} h={2.2} seg={6} color={K.woodD} kind="painted" tex="wood" edge={2} />)}
        </group>
      ) : <InkBox pos={[out(0.42), y + 2.55, zm + 0.1]} rot={[0, 0, side * 0.75]} size={[1.2, 0.05, 2.0]} color={K.wood} kind="painted" tex="wood" edge={3} />}
      {kind === 3 && <Vessel kind="basket" pos={[out(0.75), y, zm - 0.9]} />}
      {kind === 0 && <Vessel kind="storage" pos={[out(0.6), y, zm - 1.0]} />}
      {kind === 4 && <Vessel kind="amphora" pos={[out(0.2), y, zm - 1.05]} tilt={side * -0.2} />}
    </group>
  );
};

const Street: React.FC<SetProps> = ({t}) => {
  const {half, wallX, wallFrom, arch, archTop} = STREET, yArch = streetY(arch[1]);
  return (
    <group>
      {/* the stepped street: a landing of big slabs, then two risers, again and again */}
      <Paving x0={-half - 5} x1={half + 5} z0={Z0} z1={Z0 + 14} y={0} th={1.2} size={[1.7, 1.15]} color={STONE} seed={1} />
      {Array.from({length: N}).map((_, c) => {
        const zA = Z0 - c * CYC, y = c * RISE * 2;
        return (
          <group key={c}>
            <Paving x0={-half} x1={half} z0={zA - LAND} z1={zA} y={y} th={1.4} size={[1.7, 1.2]} color={c % 2 ? STONE : '#D2C39E'} seed={c + 5} jointColor="#6E6248" />
            <Paving x0={-half} x1={half} z0={zA - CYC} z1={zA - LAND} y={y + RISE} th={1.6} size={[1.9, 0.4]} color={STONE_D} seed={c + 40} />
          </group>
        );
      })}
      {/* shops on both sides (on the right only as far as the great wall, then low shops built against its foot) */}
      {Array.from({length: N}).map((_, c) => <Shop key={`l${c}`} c={c} side={-1} t={t} open={c === STREET.openShop} />)}
      {Array.from({length: N}).map((_, c) => <Shop key={`r${c}`} c={c} side={1} t={t} low={Z0 - c * CYC <= wallFrom + 0.1} />)}
      {/* the wall of the Temple Mount: huge blocks, each with a drafted margin, every course set back a finger's width */}
      <Wall a={[wallX + 1.5, wallFrom]} b={[wallX + 1.5, -78]} h={36} t={3} y0={streetY(wallFrom) - 0.5} color="#E0D2AE" joints={{course: 1.1, block: 3.4, margins: true, opacity: 0.8, color: '#8E7E5C', w: 0.035}} seed={11} />
      {/* the great arch across the street: it springs from the wall and carried a stair up to the Temple courts */}
      <Wall a={[-9.6, (arch[0] + arch[1]) / 2]} b={[wallX, (arch[0] + arch[1]) / 2]} h={archTop + 2.2} t={arch[1] - arch[0]} y0={yArch} color="#DCCDA8" openings={[{at: 9.6, w: 15, h: archTop, arch: true}]} joints={{course: 1.0, block: 2.6, margins: true, opacity: 0.75, color: '#8E7E5C', w: 0.03}} seed={21} />
      <InkBox pos={[-1, yArch + archTop + 2.2 + 0.5, (arch[0] + arch[1]) / 2]} size={[17.6, 1.0, arch[1] - arch[0] + 0.6]} color="#D2C29C" kind="painted" tex="stone" edge={3} />
      {/* the top of the street: houses close the view */}
      <BoxHouse pos={[-2.5, streetY(Z0 - N * CYC), Z0 - N * CYC - 5.5]} w={15} d={7} h={8.5} color={PLASTER} windows={3} door={1} seed={31} />
      <BoxHouse pos={[-14, streetY(-30), -44]} w={9} d={14} h={11} rotY={Math.PI / 2} color={STONE} tex="stone" course={0.45} windows={2} door={null} seed={33} />
      {/* houses behind the left row, for the view from the roofs */}
      {[0, 1, 2, 3].map((i) => <BoxHouse key={i} pos={[-15 - (i % 2) * 2, streetY(4 - i * 9) - 0.5, 2 - i * 9]} w={8} d={7.5} h={6 + (i % 2) * 1.5} rotY={Math.PI / 2} color={i % 2 ? STONE : PLASTER} tex={i % 2 ? 'stone' : 'plaster'} course={i % 2 ? 0.45 : undefined} door={null} seed={50 + i} />)}
      {[0, 1].map((i) => <BoxHouse key={i} pos={[14.5, -0.5, 3 - i * 9]} w={8} d={7.5} h={6.5 + i * 1.2} rotY={-Math.PI / 2} color={i ? PLASTER : STONE} tex={i ? 'plaster' : 'stone'} course={i ? undefined : 0.45} door={null} seed={60 + i} />)}
    </group>
  );
};
/** for the view from inside a shop: its own counter and goods are drawn in front of the people in the street */
const Front: React.FC<SetProps> = ({t, angle}) => (angle === 'shop' ? <Shop c={STREET.openShop} side={-1} t={t} frontOnly /> : null);

const shopZ = Z0 - STREET.openShop * CYC - 1.3, shopY = STREET.openShop * RISE * 2;
export const CITY_STREET: HeroSetDef = {
  id: 'cityStreet', name: 'A street in Jerusalem, below the Temple Mount', interior: false,
  scenes: ['Going up to the Temple at the feasts (Luke 2:41-42; John 7:14)', 'Crowds in the city; "Who is this?" (Matthew 21:10-11)', 'Buying and selling; the widow, the poor, the beggar at the gate (Acts 3:1-10)', 'The way through the city to the cross (John 19:16-17)', 'The apostles in Jerusalem (Acts 2-5)'],
  hours: ['golden', 'noon', 'dawn', 'storm'], hour: 'golden',
  over: {golden: {...PAINTED_PRESETS.golden, keyDir: [0.25, 0.75, 0.6], shadowVal: 0.58}, noon: {...PAINTED_PRESETS.noon, keyDir: [0.3, 0.85, 0.42]}},
  Set: Street, Front,
  place: 'cityStreet', palette: 'jerusalemLimestone',
  bounds: {x: [-3.8, 3.8], z: [-48, 16]},
  spots: {low: st(0.5, 5), mid: st(-0.6, -1.5), shopFront: st(-2.2, shopZ), across: st(2.4, -4.5), underArch: st(0.6, -24), beforeArch: st(0.8, -17), top: st(0, -44)},
  angles: [
    {id: 'up', name: 'Up the steps', size: 'WS', angle: 'low',
      why: 'From low on the street, looking up it: the steps and landings climb the tall frame, the shops close in on both sides, and the great wall and the arch stand over everything at the top. People coming down the steps face us.',
      cam: {pos: [-0.7, 1.05, 12.2], target: [0.5, streetY(-16) + 5, -16], fov: 50}, to: {pos: [-0.6, 1.05, 11.2], target: [0.5, streetY(-16) + 5, -16], fov: 50}, subject: st(0.5, 4.4), second: st(-1.2, 3.2)},
    {id: 'shop', name: 'From inside a shop', size: 'MWS', angle: 'eye', fg: true,
      why: 'From the dark of a shop, over its counter: the opening is a frame, the goods are in the foreground, and the street goes by in the sun. A shopkeeper\'s view of someone passing.',
      cam: {pos: [-6.6, shopY + 1.45, shopZ + 0.35], target: [3, shopY + 1.2, shopZ - 0.3], fov: 44}, subject: st(-1.2, shopZ - 0.2), second: st(1.6, shopZ - 0.9)},
    {id: 'paving', name: 'At the level of the paving', size: 'MWS', angle: 'low',
      why: 'The camera almost on the slabs: the worn stone and its joints fill the bottom of the frame, feet and hems come toward us, the steps rise behind. Use it for walking, for a fall, for something dropped.',
      cam: {pos: [1.3, streetY(2.5) + 0.6, 2.5], target: [0.2, streetY(-4) + 1.25, -4], fov: 40}, subject: st(0.3, -2.3)},
    {id: 'roof', name: 'From a roof', size: 'EWS', angle: 'high',
      why: 'From a flat roof above the shops: the street is a canyon of light and shadow with awnings along it, the people are small, and the Temple Mount wall is a cliff of stone on the far side. It shows the city.',
      cam: {pos: [-4.4, 10.4, 9.5], target: [2.2, streetY(-22) + 2, -22], fov: 48}, to: {pos: [-4.3, 10.4, 8.5], target: [2.2, streetY(-22) + 2, -22], fov: 48}, subject: st(1.2, -12), second: st(-0.6, -17)},
    {id: 'arch', name: 'Under the great arch', size: 'EWS', angle: 'low',
      why: 'From the steps just below the arch, looking up: the vault spans the whole frame high overhead, the wall goes up beside it out of sight, and a person on the steps is tiny under it. It gives the scale of the Temple.',
      cam: {pos: [-1.6, streetY(-11) + 1.3, -11], target: [0.8, streetY(-26) + 6, -26], fov: 56}, subject: st(0.8, -22)},
  ],
  facts: [
    {what: 'A paved, stepped street ran along the foot of the western wall of the Temple Mount: about 8 m wide, of limestone slabs 1 to 2 m long, with two steps and then a landing.', conf: 'A', src: 'excavations in Jerusalem (research file 18, card 9)'},
    {what: 'Small shops lined the street, some built against the foot of the Temple Mount wall and inside the pier of the great arch.', conf: 'A', src: 'excavations below Robinson\'s Arch'},
    {what: 'The wall of the Temple Mount is built of huge limestone blocks about 1.1 m high, each with a flat drafted margin round a smooth raised face, laid without mortar, each course set back a little.', conf: 'A', src: 'the standing wall'},
    {what: 'A great arch about 15 m wide sprang from the wall about 17 m above the street and carried a stair up to the Temple courts ("Robinson\'s Arch").', conf: 'A', src: 'the spring of the arch still on the wall'},
    {what: 'The street was probably laid in the time of Pontius Pilate, so it was new when Jesus walked in the city. (Our older notes called it "Herodian".)', conf: 'B', src: 'coins found under the paving (research file 18, card 9)'},
    {what: 'The shop fronts (2 m openings, stone counters, plank shutters, cloth awnings) and the heights of the houses are drawn from the remains and from Roman-period shops elsewhere.', conf: 'C', src: 'our reconstruction'},
    {what: 'People went about on foot. Loads went on donkeys or on backs; this street has steps and took no carts.', conf: 'B', src: 'the stepped paving'},
  ],
  traps: [
    'A straight street with columns on both sides (that is the Cardo, built centuries later).',
    'Carts and wheel ruts (a stepped street; people, donkeys, porters).',
    'Pointed arches, domes, wooden balconies, glass (round arches and flat roofs only).',
    'Togas on everyone (tunics and mantles; a toga only on a Roman citizen on a formal day).',
    'Images of people or animals on shop signs or walls (the city avoided them).',
    'Rough small stones for the Temple wall (huge smooth blocks with drafted margins).',
    'A dirty, dark alley (a broad, well-paved main street).',
  ],
  choices: [
    'The great arch is placed across this stretch of the street so that it is in the view; the real street passed under it at the south-west corner of the Temple Mount.',
    'The shops and houses are a general Jerusalem street, not a map of the dig.',
    'Our older notes say this street is "Herodian"; newer digs date its paving to the governor Pontius Pilate. The look is the same.',
  ],
};
