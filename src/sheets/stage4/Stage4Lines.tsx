/* Stage4Lines (stage 4, 2026-12-25): six lines from finished videos, three bank pictures each. Nothing here is used by a video.
   Every shot names the bank entry it was taken from. The entry gives the DEVICE and the pattern; the people, the place and
   the hour are the line's own. All mouths are shut: nobody in these stills is the one whose words are heard. No words are drawn. */
import React from 'react';
import {KitProp} from '../../props/kit/PropKit';
import {Fig, HANG, HANG_BACK, H, Held, Hills, INK, JESUS, LONG, MOON, Mask, NO_MANTLE, NightRoom, STILL, Soft, W, Yard, cast, lampAt, type FigP} from './Stage4Kit';

const T = 1.0;
const GOLD = '#D8A83A';

/* ================================================================================================ LINE 1 (Baptism 0:04.3) "but Jesus has no sins to wash away."
   was: Jesus in the line, whole, facing us, open empty hands, the words WITHOUT SIN. A holy line: holy-safe pictures only */
const R_MAN = cast({sex: 'm', age: 46, role: 'farmer', seed: 7101}, {...LONG, robe: '#8A7A4E', robeShade: '#6A5C38', sleeveColor: '#8A7A4E', ...NO_MANTLE, head: 'none'});
const R_WOMAN = cast({sex: 'f', age: 31, seed: 7102}, {robe: '#7A4F6A', robeShade: '#5C3A50', sleeveColor: '#7A4F6A', head: 'mantle', headColor: '#D8C49A', headShade: '#B59F73'});
const R_OLD = cast({sex: 'm', age: 64, role: 'fisherman', seed: 7103}, {...LONG, robe: '#5F7B6E', robeShade: '#475E53', sleeveColor: '#5F7B6E', ...NO_MANTLE, head: 'none'});
const JOHN_B = cast({sex: 'm', age: 31, role: 'shepherd', seed: 7104}, {...LONG, robe: '#8B6A44', robeShade: '#6B4F30', sleeveColor: '#8B6A44', sleeves: 'bare', ...NO_MANTLE, head: 'none', hairStyle: 'long', beard: 'long', belt: '#3E2A1A'});

const River: React.FC<{uid: string; waterY: number}> = ({uid, waterY}) => (
  <g>
    <defs>
      <linearGradient id={`${uid}sk`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9CC3D8" /><stop offset="1" stopColor="#E9E4C8" /></linearGradient>
      <linearGradient id={`${uid}wt`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8FB9B6" /><stop offset="1" stopColor="#4F8494" /></linearGradient>
    </defs>
    <rect x={0} y={0} width={W} height={waterY} fill={`url(#${uid}sk)`} />
    <path d={`M 0 ${waterY - 190} C 220 ${waterY - 260}, 420 ${waterY - 220}, 620 ${waterY - 250} C 800 ${waterY - 280}, 960 ${waterY - 230}, 1080 ${waterY - 250} V ${waterY} H 0 Z`} fill="#A8AE86" />
    <path d={`M 0 ${waterY - 70} C 260 ${waterY - 110}, 520 ${waterY - 80}, 760 ${waterY - 104} C 900 ${waterY - 116}, 1000 ${waterY - 96}, 1080 ${waterY - 100} V ${waterY} H 0 Z`} fill="#8E9A66" />
    {[60, 150, 930, 1010, 860].map((x, i) => <path key={i} d={`M ${x} ${waterY} q ${i % 2 ? 14 : -12} -90 ${i % 2 ? 30 : -26} -150`} stroke="#6F7C44" strokeWidth={9} fill="none" strokeLinecap="round" />)}
    <rect x={0} y={waterY} width={W} height={H - waterY} fill={`url(#${uid}wt)`} />
  </g>
);
/** a figure standing in water: as drawn above the water line, only a pale shape seen through the water below it */
const Wade: React.FC<{uid: string; wy: number; fig: (id: string) => React.ReactNode}> = ({uid, wy, fig}) => (
  <g>
    <clipPath id={`${uid}a`}><rect x={-400} y={-400} width={W + 800} height={wy + 400} /></clipPath>
    <clipPath id={`${uid}b`}><rect x={-400} y={wy} width={W + 800} height={H} /></clipPath>
    <g clipPath={`url(#${uid}b)`} opacity={0.15}>{fig(`${uid}u`)}</g>
    <g clipPath={`url(#${uid}a)`}>{fig(`${uid}o`)}</g>
  </g>
);
/** the water line round a body: two rings */
const Rings: React.FC<{x: number; y: number; w: number}> = ({x, y, w}) => (
  <g fill="none" stroke="#E8F6F2"><ellipse cx={x} cy={y + 4} rx={w * 0.9} ry={w * 0.16} strokeWidth={5} opacity={0.85} /><ellipse cx={x} cy={y + 10} rx={w * 1.25} ry={w * 0.24} strokeWidth={3} opacity={0.5} /></g>
);
/** what the water carries off: a brown cloud that drifts downstream (to the right) */
const Murk: React.FC<{uid: string; x: number; y: number; w: number}> = ({uid, x, y, w}) => (
  <g>
    <defs><radialGradient id={uid}><stop offset="0" stopColor="#573A1A" stopOpacity={0.95} /><stop offset="0.55" stopColor="#6A4A24" stopOpacity={0.72} /><stop offset="1" stopColor="#7A5A32" stopOpacity={0} /></radialGradient></defs>
    <ellipse cx={x + w * 0.22} cy={y + w * 0.46} rx={w * 1.3} ry={w * 0.7} fill={`url(#${uid})`} />
    {[0, 1, 2].map((i) => <path key={i} d={`M ${x - w * 0.5 + i * w * 0.42} ${y + w * (0.3 + i * 0.2)} q ${w * 0.3} ${w * 0.16} ${w * 0.6} ${w * 0.02} q ${w * 0.2} ${-w * 0.1} ${w * 0.34} ${w * 0.05}`} stroke="#44290F" strokeWidth={7} strokeLinecap="round" fill="none" opacity={0.55} />)}
  </g>
);
/** clear water: pale, with two glints */
const Clear: React.FC<{x: number; y: number; w: number}> = ({x, y, w}) => (
  <g><ellipse cx={x} cy={y + w * 0.4} rx={w * 1.3} ry={w * 0.56} fill="#E4F6F4" opacity={0.3} />
    {[[-0.7, 0.36, 0.34], [0.5, 0.56, 0.26]].map(([a, b, l], i) => <path key={i} d={`M ${x + w * a} ${y + w * b} h ${w * l}`} stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" opacity={0.7} />)}</g>
);
/** 1A · mean.purity.result (new entry): what the water carries off. A line of people stands in the river; the water clouds brown
    round each of them; round one it stays clear. Seen from behind, at eye level: no high angle on a holy figure */
const L1A: React.FC = () => {
  const row: [typeof R_MAN | null, number, number, number][] = [[R_MAN, 150, 1210, 0.92], [R_WOMAN, 388, 1290, 0.98], [null, 640, 1380, 1.06], [R_OLD, 930, 1480, 1.14]];
  return (
    <>
      <River uid="l1a" waterY={760} />
      {row.map(([b, x, y, s], i) => { const wy = y - 300 * s, w = 150 * s; return (
        <g key={i}>
          <Wade uid={`l1a${i}`} wy={wy} fig={(id) => <Fig id={id} {...(b ?? {look: JESUS})} holy={!b} t={T} seed={11 + i} x={x} y={y} scale={s} back turn={0} {...STILL} {...HANG_BACK} cast={false} />} />
          {b ? <Murk uid={`l1ac${i}`} x={x} y={wy} w={w} /> : <Clear x={x} y={wy} w={w} />}
          <Rings x={x} y={wy} w={w} />
        </g>); })}
    </>
  );
};
/** 1B · mean.purity.object (new entry): one object stands for it. Wax tablets hang in a row, each crowded with tally marks; one is clean */
const Tablet: React.FC<{x: number; y: number; marks: number; seed: number}> = ({x, y, marks, seed}) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M 0 -150 V -110" stroke="#5A4630" strokeWidth={7} /><circle cx={0} cy={-156} r={11} fill="#6B5236" stroke={INK} strokeWidth={4} />
    <rect x={-88} y={-112} width={176} height={250} rx={10} fill="#9A7648" stroke={INK} strokeWidth={7} />
    <rect x={-70} y={-94} width={140} height={214} rx={4} fill="#3B3027" stroke="#2A211A" strokeWidth={4} />
    {Array.from({length: marks}).map((_, i) => { const c = i % 5, r = Math.floor(i / 5), gx = -54 + (r % 2) * 62 + c * 10, gy = -78 + Math.floor(r / 2) * 40 + ((seed + r) % 3) * 2;
      return c === 4 ? <path key={i} d={`M ${gx - 44} ${gy + 24} L ${gx - 2} ${gy + 2}`} stroke="#E9DFC6" strokeWidth={4} strokeLinecap="round" /> : <path key={i} d={`M ${gx} ${gy} l ${((seed + i) % 3) - 1} 26`} stroke="#E9DFC6" strokeWidth={4} strokeLinecap="round" />; })}
  </g>
);
const L1B: React.FC = () => (
  <>
    <Yard uid="l1b" wall="#EBDDBB" wall2="#D2BC90" floorY={1180} />
    <rect x={60} y={520} width={960} height={26} rx={8} fill="#7A5E3C" stroke={INK} strokeWidth={6} />
    {[[150, 46, 3], [345, 50, 5], [735, 48, 2], [930, 50, 7]].map(([x, m, s], i) => <Tablet key={i} x={x} y={700} marks={m} seed={s} />)}
    <rect x={430} y={400} width={220} height={640} fill="#FFF6D8" opacity={0.3} />
    <Tablet x={540} y={700} marks={0} seed={1} />
  </>
);
/** 1C · act.baptizes.watcher (new entry): the reaction of the one who watches. The baptizer's wet hands stop in mid-air as he looks
    at the man who has stepped in front of him. Over the shoulder of that man, at eye level */
const L1C: React.FC = () => (
  <>
    <River uid="l1c" waterY={820} />
    <Wade uid="l1cj" wy={1140} fig={(id) => <Fig id={id} {...JOHN_B} holy t={T} seed={15} x={470} y={1560} scale={1.42} {...STILL} acting={[[-1, 'awe', 0.7]]} turn={0.2} pitch={-0.1} aim={[0.5, -0.1]}
      hands={{l: [-118, -372], r: [96, -392]}} trueHand={{l: {kind: 'open', roll: 150}, r: {kind: 'open', roll: 150}}} cast={false} />} />
    {[[-118, -372], [96, -392]].map(([hx, hy], i) => <g key={i}>{[0, 1, 2].map((d) => <path key={d} d={`M ${470 + hx * 1.42 + (d - 1) * 16} ${1560 + hy * 1.42 + 44} q 3 26 0 ${44 + d * 12}`} stroke="#D8F0EE" strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.9} />)}</g>)}
    <Clear x={470} y={1140} w={210} /><Rings x={470} y={1140} w={210} />
    {/* the one in front of him: near the lens, from behind, calm; long hair, the blue cloak over the dark red tunic. No ring, no glow */}
    <Fig id="l1cx" look={JESUS} holy t={T} seed={16} x={905} y={2520} scale={2.3} back turn={0} {...STILL} {...HANG_BACK} cast={false} />
  </>
);

/* ================================================================================================ LINE 2 (Nicholas 0:23.4) "who to thank,"
   was: the father on his knees with the bag, weeping, facing us */
const FATHER = cast({sex: 'm', age: 57, cls: 'poor', era: 'imperialChurch', seed: 7201}, {...LONG, robe: '#8F8672', robeShade: '#6E6656', sleeveColor: '#8F8672', ...NO_MANTLE, head: 'none'});
const Window: React.FC<{x: number; y: number; w: number; h: number}> = ({x, y, w, h}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill="#1C2740" stroke="#2A221B" strokeWidth={26} />
    {[[0.14, 0.14], [0.36, 0.28], [0.74, 0.1], [0.88, 0.36], [0.56, 0.08]].map(([a, b], i) => <circle key={i} cx={x + w * a} cy={y + h * b} r={3.5} fill="#E8EEF8" />)}
    <rect x={x + 13} y={y + h * 0.56} width={w - 26} height={h * 0.44 - 13} fill="#3A4258" /><rect x={x + 13} y={y + h * 0.56} width={w - 26} height={10} fill="#56607A" />
    <path d={`M ${x + 30} ${y + h * 0.78} h ${w - 60}`} stroke="#2C3448" strokeWidth={6} /><path d={`M ${x + 13} ${y + h - 13} H ${x + w - 13}`} stroke="#141A28" strokeWidth={10} />
  </g>
);
/** 2A · act.gives.trace: the thing left behind. The bag lies in the moonlight under the open window; the lane outside is empty */
const L2A: React.FC = () => (
  <>
    <NightRoom uid="l2a" floorY={1080} />
    <Window x={330} y={300} w={420} h={470} />
    <path d="M 300 1130 L 720 1130 L 880 1520 L 240 1520 Z" fill="#AEC0E8" opacity={0.26} />
    <Soft x={545} y={1336} rx={130} ry={20} o={0.4} />
    <KitProp id="purse" x={540} groundY={1336} k={3.0} exact />
  </>
);
/** 2B · act.searches.light (new entry): light carries it. He holds a lamp out of his window into the night; its light shows an empty lane */
const L2B: React.FC = () => { const man: Omit<FigP, 'id'> = {...FATHER, t: T, seed: 22, x: 430, y: 1560, scale: 1.3, ...STILL, acting: [[-1, 'concern', 0.8]], turn: 0.45, aim: [0.9, 0.1], cast: false,
    hands: {l: [-104, -232], r: [252, -464]}, trueHand: {l: {kind: 'relaxed', roll: 30}, r: {kind: 'palmUp', roll: 180}}};
  return (
  <>
    <rect x={0} y={0} width={W} height={H} fill="#1A2136" />
    {[[90, 120], [300, 210], [520, 90], [760, 180], [980, 110], [650, 300], [180, 330]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3.5} fill="#E8EEF8" />)}
    {/* his house wall, seen from the lane */}
    <rect x={0} y={380} width={W} height={900} fill="#4A4A5A" /><rect x={0} y={380} width={W} height={18} fill="#606074" />
    <rect x={0} y={1280} width={W} height={640} fill="#33384A" /><rect x={0} y={1280} width={W} height={12} fill="#000" opacity={0.3} />
    <defs>
      <radialGradient id="l2bp" cx={760} cy={930} r={560} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#FFC977" stopOpacity={0.62} /><stop offset="1" stopColor="#FFC977" stopOpacity={0} /></radialGradient>
      <clipPath id="l2bc"><rect x={260} y={520} width={380} height={470} /></clipPath>
      <clipPath id="l2bd"><rect x={260} y={520} width={820} height={470} /></clipPath>
    </defs>
    <rect x={246} y={506} width={408} height={498} fill="#2A221B" /><rect x={260} y={520} width={380} height={470} fill="#6A4E30" />
    <g clipPath="url(#l2bc)"><Fig id="l2bf" plan={lampAt(0.6, 1.4, 2.2)} {...man} layer="body" /></g>
    {/* his own arm comes out over the sill; the lamp sits on his open palm */}
    <g clipPath="url(#l2bd)"><Fig id="l2bg" plan={lampAt(0.6, 1.4, 2.2)} {...man} layer="arms" feetHidden
      hold={{r: <KitProp id="lamp" x={0} groundY={-4} k={1.9} lit exact shadow={false} />}} holdOver={{r: true}} /></g>
    <rect x={240} y={990} width={420} height={30} fill="#3A2E22" stroke="#1E1812" strokeWidth={6} />
    <rect x={0} y={0} width={W} height={H} fill="url(#l2bp)" />
    {/* the lane in the lamp's light: ground, a rut, nobody */}
    <ellipse cx={740} cy={1420} rx={330} ry={90} fill="#FFC977" opacity={0.16} />
    {[[610, 1400], [790, 1450], [700, 1520], [880, 1390]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={34} ry={7} fill="#000" opacity={0.2} />)}
  </>
); };
/** 2C · view.near-thing-far-thing.through: the gift near and large, the man far and small at his open door, looking out into the night */
const L2C: React.FC = () => (
  <>
    <NightRoom uid="l2c" floorY={1010} pool={[300, 1250, 520]} />
    <rect x={580} y={380} width={310} height={630} fill="#1C2740" stroke="#2A221B" strokeWidth={22} />
    {[[640, 450], [760, 520], [850, 430], [700, 600]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3} fill="#E8EEF8" />)}
    <rect x={591} y={860} width={288} height={150} fill="#3A4258" />
    <path d="M 580 1010 L 890 1010 L 1040 1300 L 530 1300 Z" fill="#AEC0E8" opacity={0.2} />
    <Fig id="l2cf" plan={MOON} {...FATHER} t={T} seed={23} x={720} y={1034} scale={0.8} turn={0.9} pitch={-0.1} aim={[1, -0.1]} {...STILL} acting={[[-1, 'curious', 0.9]]}
      hands={{l: [-104, -232], r: [124, -592]}} trueHand={{l: {kind: 'relaxed', roll: 30}, r: {kind: 'open', roll: 100}}} />
    <Soft x={300} y={1318} rx={190} ry={28} o={0.45} />
    <KitProp id="purse" x={300} groundY={1318} k={4.2} exact />
  </>
);

/* ================================================================================================ LINE 3 (Goliath 0:30.4) "But a sling is no stick."
   was: David, whole, facing us, whirling the sling, the words A WEAPON OF WAR */
const mkSlinger = (seed: number, robe: string, shade: string, age: number) => cast({sex: 'm', age, era: 'unitedMonarchy', seed}, {short: true, hairStyle: 'short', stripes: undefined, robe, robeShade: shade, sleeveColor: robe, sleeves: 'bare', ...NO_MANTLE, head: 'none', belt: '#4A2E1A'});
const SLINGERS = [mkSlinger(7301, '#9A6A44', '#784E30', 29), mkSlinger(7302, '#7E7A52', '#5F5C3C', 36), mkSlinger(7303, '#A8885A', '#846842', 24)];
const BOY = cast({sex: 'm', age: 11, era: 'unitedMonarchy', role: 'shepherd', seed: 7304}, {short: true, hairStyle: 'short', robe: '#C9B58A', robeShade: '#A8946A', sleeveColor: '#C9B58A', sleeves: 'bare', ...NO_MANTLE, head: 'none'});
const DAVID_N = cast({sex: 'm', age: 17, era: 'unitedMonarchy', role: 'shepherd', seed: 7305}, {short: true, hairStyle: 'short', beard: 'none', robe: '#D2C29A', robeShade: '#B0A078', sleeveColor: '#D2C29A', sleeves: 'bare', ...NO_MANTLE, head: 'none', belt: '#6A4A2E'});
/** a sling in flight round a raised hand: the cords, the pouch with its stone, the path it has just travelled */
const Loaded: React.FC<{from: [number, number]; to: [number, number]; k: number}> = ({from, to, k}) => (<g>
  {[-5, 5].map((o) => <g key={o}><path d={`M ${from[0]} ${from[1]} Q ${(from[0] + to[0]) / 2 + o * k} ${(from[1] + to[1]) / 2 + 16 * k} ${to[0] + o * 2.4 * k} ${to[1]}`} stroke={INK} strokeWidth={7 * k} fill="none" strokeLinecap="round" /><path d={`M ${from[0]} ${from[1]} Q ${(from[0] + to[0]) / 2 + o * k} ${(from[1] + to[1]) / 2 + 16 * k} ${to[0] + o * 2.4 * k} ${to[1]}`} stroke="#C9A878" strokeWidth={3.4 * k} fill="none" strokeLinecap="round" /></g>)}
  <ellipse cx={to[0]} cy={to[1] + 6 * k} rx={26 * k} ry={17 * k} fill="#8A6238" stroke={INK} strokeWidth={5 * k} /><ellipse cx={to[0]} cy={to[1] - 2 * k} rx={15 * k} ry={12 * k} fill="#B8B0A0" stroke={INK} strokeWidth={3.4 * k} />
</g>);
/** 3A · time.side-by-side.split2: two matched panels. Above, what we picture: a boy with a stick. Below, what the text means: a rank of
    army slingers with loaded slings at the ready (the pouch and its stone in one hand, the cords taut to the other), stones at their feet, spears behind them */
const L3A: React.FC = () => (
  <>
    <clipPath id="l3at"><rect x={0} y={0} width={W} height={900} /></clipPath><clipPath id="l3ab"><rect x={0} y={940} width={W} height={980} /></clipPath>
    <g clipPath="url(#l3at)">
      <Hills uid="l3a1" horizon={640} />
      <Held id="l3ab" kit="staff" body={BOY} t={T} seed={31} x={540} y={850} scale={0.92} at={[112, -300]} side="r" {...STILL} acting={[[-1, 'neutral']]} />
    </g>
    <g clipPath="url(#l3ab)"><g transform="translate(0 940)">
      <Hills uid="l3a2" horizon={560} field="#BFA76E" />
      {[80, 190, 300, 800, 900, 1000, 420, 660].map((x, i) => <g key={i}><path d={`M ${x} 560 V ${250 + (i % 3) * 22}`} stroke={INK} strokeWidth={9} /><path d={`M ${x} ${250 + (i % 3) * 22} l -11 34 h 22 z`} fill="#8E9098" stroke={INK} strokeWidth={5} strokeLinejoin="round" /></g>)}
      {SLINGERS.map((b, i) => { const x = 200 + i * 330, y = 880, s = 0.86, hr: [number, number] = [172, -486], hl: [number, number] = [-18, -352];
        return (<g key={i}>
          <Fig id={`l3as${i}`} {...b} t={T} seed={32 + i} x={x} y={y} scale={s} {...STILL} acting={[[-1, 'stern', 0.7]]} turn={0.3} aim={[0.8, 0]}
            hands={{l: hl, r: hr}} trueHand={{l: {kind: 'cup', roll: 150}, r: {kind: 'fist', roll: 90}}} />
          <Loaded from={[x + hr[0] * s, y + (hr[1] + 6) * s]} to={[x + (hl[0] + 4) * s, y + (hl[1] - 26) * s]} k={s} />
          {[0, 1, 2, 3, 4].map((q) => <ellipse key={q} cx={x - 96 + (q % 3) * 22 + (q > 2 ? 11 : 0)} cy={y + 12 - (q > 2 ? 14 : 0)} rx={13} ry={10} fill="#B8B0A0" stroke={INK} strokeWidth={4} />)}
        </g>); })}
    </g></g>
    <rect x={0} y={900} width={W} height={40} fill="#17120E" />
  </>
);
/** 3B · act.fights.result (new entry): what the stone leaves. A row of clay pots set on a field wall as targets; one is shattered and
    the round stone lies beyond it. (Not a helmet: in the text the stone strikes the forehead, 1 Samuel 17:49.) */
const Pot: React.FC<{x: number; y: number; k?: number; broken?: boolean}> = ({x, y, k = 1, broken}) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    {broken
      ? <g><path d="M -58 -70 L -40 -96 L -22 -66 L 0 -104 L 20 -62 L 44 -90 L 60 -64 Q 66 -20 40 0 H -40 Q -66 -20 -58 -70 Z" fill="#B9764A" stroke={INK} strokeWidth={8} strokeLinejoin="round" /><path d="M -40 -70 L -22 -52 L 0 -78 L 22 -50 L 42 -68" fill="none" stroke="#5E3418" strokeWidth={14} strokeLinejoin="round" opacity={0.7} /></g>
      : <g><path d="M -34 -172 Q -80 -150 -74 -70 Q -66 -20 -40 0 H 40 Q 66 -20 74 -70 Q 80 -150 34 -172 Z" fill="#B9764A" stroke={INK} strokeWidth={8} strokeLinejoin="round" /><rect x={-36} y={-196} width={72} height={30} rx={8} fill="#A9683E" stroke={INK} strokeWidth={8} />
          <path d="M -54 -120 Q -60 -60 -34 -22" fill="none" stroke="#8E5432" strokeWidth={12} strokeLinecap="round" opacity={0.6} /></g>}
  </g>
);
const Shard: React.FC<{x: number; y: number; rot: number; k?: number}> = ({x, y, rot, k = 1}) => <path transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`} d="M -30 8 L -8 -22 L 26 -12 L 18 14 Z" fill="#B9764A" stroke={INK} strokeWidth={7} strokeLinejoin="round" />;
const L3B: React.FC = () => (
  <>
    <Hills uid="l3b" horizon={760} field="#B9A46C" />
    {/* the field wall: dry stone, three courses */}
    <rect x={0} y={1010} width={W} height={250} fill="#A39A86" stroke={INK} strokeWidth={8} />
    {[0, 1, 2].map((r) => <g key={r}>{[0, 1, 2, 3, 4, 5, 6].map((c) => <rect key={c} x={-70 + c * 190 + (r % 2) * 95} y={1014 + r * 82} width={182} height={76} rx={20} fill={['#B4AB96', '#A69D88', '#BDB4A0'][(r + c) % 3]} stroke={INK} strokeWidth={6} />)}</g>)}
    <rect x={0} y={1260} width={W} height={22} fill="#000" opacity={0.2} />
    {[130, 335, 745, 950].map((x, i) => <Pot key={i} x={x} y={1010} k={1.05} />)}
    <Pot x={540} y={1010} k={1.05} broken />
    {/* the pieces: in the air behind the wall, on the wall, on the ground in front */}
    {[[420, 860, -30, 1.1], [640, 800, 40, 1.2], [700, 930, 110, 0.9], [470, 990, 10, 0.8], [610, 1000, 160, 0.9]].map(([x, y, r, k], i) => <Shard key={i} x={x} y={y} rot={r} k={k} />)}
    {[[380, 1420, 70, 1.3], [520, 1500, 200, 1.1], [690, 1390, -20, 1.2]].map(([x, y, r, k], i) => <g key={i}><ellipse cx={x} cy={y + 18} rx={40} ry={8} fill="#000" opacity={0.25} /><Shard x={x} y={y} rot={r} k={k} /></g>)}
    {[[560, 880, 600, 780], [520, 900, 470, 810], [590, 930, 690, 880]].map(([a, b, c, d], i) => <path key={i} d={`M ${a} ${b} L ${c} ${d}`} stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" opacity={0.55} />)}
    {/* the stone, come to rest in front of the wall */}
    <Soft x={800} y={1566} rx={92} ry={16} o={0.4} />
    <path d="M 742 1520 Q 746 1468 800 1464 Q 858 1466 862 1516 Q 862 1562 800 1566 Q 744 1564 742 1520 Z" fill="#B8B0A0" stroke={INK} strokeWidth={8} /><path d="M 766 1500 q 22 -24 50 -18" stroke="#E4DED0" strokeWidth={9} strokeLinecap="round" fill="none" />
    {[[790, 1530], [826, 1512], [812, 1544]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={5} fill="#8E8778" />)}
  </>
);
/** 3C · time.how-big-how-heavy.scale3: size against a known thing. One sling stone fills a young man's open palm; the sling hangs from his other hand */
const L3C: React.FC = () => (
  <>
    <Hills uid="l3c" horizon={520} />
    <Fig id="l3cd" {...DAVID_N} t={T} seed={36} x={250} y={2700} scale={5.6} {...STILL} acting={[[-1, 'solemn']]} pitch={0.5} aim={[0.2, 0.9]} cast={false}
      hands={{l: [-112, -236], r: [44, -330]}} trueHand={{l: {kind: 'relaxed', roll: 30}, r: {kind: 'palmUp', roll: 180}}}
      hold={{r: <g transform="translate(-2 -4) scale(1.22)"><path d="M -25 -18 Q -24 -40 -2 -41 Q 20 -43 26 -24 Q 30 -6 10 0 Q -18 6 -25 -18 Z" fill="#A9A294" stroke={INK} strokeWidth={3} strokeLinejoin="round" /><path d="M -14 -28 q 10 -9 20 -6" stroke="#D6D0C2" strokeWidth={3.4} strokeLinecap="round" fill="none" /><path d="M 6 -6 q 12 -4 16 -16" stroke="#857F72" strokeWidth={3} strokeLinecap="round" fill="none" />{[[-6, -14], [10, -22], [4, -8], [-14, -20], [16, -12], [-2, -30]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={1.6} fill="#6E685C" />)}</g>}} holdOver={{r: true}} />
  </>
);

/* ================================================================================================ LINE 4 (Cana 0:23.7) "The man running the feast tasted it."
   was: the old man of the feast, whole, facing us, a cup in his hand. A light beat (John 2:9-10), ordinary people */
const STEWARD = cast({sex: 'm', age: 61, cls: 'wealthy', role: 'merchant', seed: 7401}, {...LONG, robe: '#8C3F4E', robeShade: '#6B2E3B', sleeveColor: '#8C3F4E', himation: '#D9C79C', head: 'none'});
const SERV_A = cast({sex: 'm', age: 24, role: 'servant', seed: 7402}, {...LONG, robe: '#A9A074', robeShade: '#857C53', sleeveColor: '#A9A074', ...NO_MANTLE, head: 'none', beard: 'none', belt: '#5A3A22'});
const SERV_B = cast({sex: 'm', age: 37, role: 'servant', seed: 7403}, {...LONG, robe: '#6E7F4E', robeShade: '#535F39', sleeveColor: '#6E7F4E', ...NO_MANTLE, head: 'none', belt: '#4A2E1A'});
const Garland: React.FC<{y: number}> = ({y}) => (<g>
  <path d={`M 0 ${y} Q 270 ${y + 110} 540 ${y + 20} Q 810 ${y + 110} 1080 ${y}`} fill="none" stroke="#5E7A3C" strokeWidth={16} strokeLinecap="round" />
  {Array.from({length: 13}).map((_, i) => { const u = i / 12, x = u * 1080, yy = y + (u < 0.5 ? 4 * 110 * (u * 2) * (1 - u * 2) * 0.5 + 20 * u * 2 : 4 * 110 * ((u - 0.5) * 2) * (1 - (u - 0.5) * 2) * 0.5 + 20 * (1 - (u - 0.5) * 2));
    return <circle key={i} cx={x} cy={yy + 6} r={13} fill={['#C8524A', '#E8C65A', '#F2EDE0'][i % 3]} stroke={INK} strokeWidth={4} />; })}
</g>);
/** 4A · hum.the-small-thing-against-the-huge.ordinary3 (humour: light beats and ordinary people only): the steward tastes and his
    eyebrows climb, while the servants behind him look at the floor to hide their smiles */
const L4A: React.FC = () => (
  <>
    <Yard uid="l4a" wall="#F2DDB4" wall2="#D6B98A" />
    <Garland y={330} />
    <KitProp id="stoneJar" x={545} groundY={1100} k={0.95} exact />
    <Fig id="l4a1" {...SERV_A} t={T} seed={41} x={215} y={1250} scale={0.95} {...STILL} acting={[[-1, 'smile', 0.9]]} turn={0.15} pitch={1} aim={[0.1, 1]} eyesClosed={0.3}
      hands={{l: [-104, -232], r: [26, -452]}} trueHand={{l: {kind: 'relaxed', roll: 30}, r: {kind: 'relaxed', roll: 120}}} />
    <Fig id="l4a2" {...SERV_B} t={T} seed={42} x={890} y={1240} scale={0.97} {...STILL} {...HANG} acting={[[-1, 'smile', 0.8]]} turn={-0.2} pitch={1} aim={[-0.1, 1]} eyesClosed={0.3} />
    <Held id="l4a3" kit="cup" body={STEWARD} t={T} seed={43} x={545} y={1420} scale={1.32} at={[52, -468]} tilt={-30} side="r" {...STILL} acting={[[-1, 'awe']]} pitch={-0.15} aim={[0, -0.6]} />
  </>
);
/** 4B · act.pours.toolpov: the cup's own view. From inside the cup: the round rim, his face above it looking in, the wine near us */
const L4B: React.FC = () => (
  <>
    <rect x={0} y={0} width={W} height={H} fill="#F2DDB4" />
    <Garland y={360} />
    <Fig id="l4b" {...STEWARD} t={T} seed={44} x={540} y={2500} scale={3.0} {...STILL} {...HANG} acting={[[-1, 'awe']]} pitch={0.7} aim={[0, 0.9]} cast={false} />
    {/* the wine, near the lens: it lies in the tipped cup and runs up to his lower lip */}
    <clipPath id="l4bo"><circle cx={540} cy={860} r={470} /></clipPath>
    <g clipPath="url(#l4bo)">
      <path d="M 0 1040 Q 270 1000 540 1030 Q 810 1060 1080 1020 V 1400 H 0 Z" fill="#7A1F2A" /><path d="M 60 1036 Q 270 1000 540 1030 Q 810 1060 1020 1024" fill="none" stroke="#C2505A" strokeWidth={14} strokeLinecap="round" />
      {[[300, 1120, 120], [640, 1180, 170], [470, 1250, 90]].map(([x, y, l], i) => <path key={i} d={`M ${x} ${y} q ${l / 2} -16 ${l} 0`} stroke="#E8A0A6" strokeWidth={9} strokeLinecap="round" fill="none" opacity={0.7} />)}
    </g>
    <Mask d="M 540 390 A 470 470 0 1 0 540.1 1330 A 470 470 0 1 0 540 390 Z" fill="#A9683E" />
    {[540, 640, 760, 900].map((r, i) => <circle key={i} cx={540} cy={860} r={r} fill="none" stroke="#8E5432" strokeWidth={16} opacity={0.55 - i * 0.1} />)}
    <circle cx={540} cy={860} r={470} fill="none" stroke={INK} strokeWidth={10} /><circle cx={540} cy={860} r={490} fill="none" stroke="#C98A5C" strokeWidth={30} /><circle cx={540} cy={860} r={506} fill="none" stroke={INK} strokeWidth={8} />
    {/* his fingers hold the cup: four fingertips over the rim on one side, the thumb on the other */}
    {[0, 1, 2, 3].map((i) => { const a = (-32 + i * 15) * Math.PI / 180, x = 540 + 492 * Math.cos(a), y = 860 + 492 * Math.sin(a);
      return <g key={i} transform={`translate(${x} ${y}) rotate(${(a * 180) / Math.PI})`}><rect x={-64} y={-30} width={128} height={60} rx={30} fill={STEWARD.look.skin} stroke={INK} strokeWidth={8} /><path d="M -46 -8 q 10 -10 22 -6" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" fill="none" opacity={0.35} /></g>; })}
    <g transform={`translate(${540 - 486} ${860 + 60}) rotate(8)`}><rect x={-70} y={-36} width={140} height={72} rx={36} fill={STEWARD.look.skin} stroke={INK} strokeWidth={8} /></g>
  </>
);
/** 4C · act.serves.watcher (new entry): the ones who know. Behind the stone jars two servants watch the steward's back as he lifts the cup */
const L4C: React.FC = () => (
  <>
    <Yard uid="l4c" wall="#F2DDB4" wall2="#D6B98A" floorY={1010} />
    <Garland y={300} />
    <Fig id="l4c1" {...SERV_A} t={T} seed={45} x={640} y={1080} scale={0.86} {...STILL} acting={[[-1, 'curious', 0.9]]} turn={-0.5} aim={[-0.9, 0.1]}
      hands={{l: [-104, -232], r: [30, -450]}} trueHand={{l: {kind: 'relaxed', roll: 30}, r: {kind: 'relaxed', roll: 120}}} />
    <Fig id="l4c2" {...SERV_B} t={T} seed={46} x={890} y={1090} scale={0.9} {...STILL} {...HANG} acting={[[-1, 'smile', 0.5]]} turn={-0.5} aim={[-0.9, 0.05]} />
    <KitProp id="stoneJar" x={560} groundY={1180} k={1.12} exact /><KitProp id="stoneJar" x={770} groundY={1196} k={1.12} exact /><KitProp id="stoneJar" x={985} groundY={1180} k={1.12} exact />
    <Held id="l4c3" kit="cup" body={STEWARD} t={T} seed={47} x={250} y={1640} scale={1.5} back at={[64, -470]} tilt={-20} side="r" turn={0} {...STILL} />
  </>
);

/* ================================================================================================ LINE 5 (Furnace 0:26.8) "he jumped up."
   was: the king on his feet in front of the throne, facing us */
const KING_N = cast({sex: 'm', age: 52, cls: 'elite', people: 'mesopotamian', era: 'babylonExile', seed: 7501}, {...LONG, robe: '#5A2466', robeShade: '#40184A', sleeves: 'wide', sleeveColor: '#5A2466', belt: GOLD, hemBand: GOLD, beard: 'long', head: 'crown', headColor: GOLD, feet: '#4A2E1E', ...NO_MANTLE});
const OFF_A = cast({sex: 'm', age: 47, cls: 'elite', people: 'mesopotamian', era: 'babylonExile', role: 'official', seed: 7502}, {...LONG, robe: '#2F6A5A', robeShade: '#214C40', sleeveColor: '#2F6A5A', hemBand: '#C8A050', beard: 'long', head: 'turban', headColor: '#B8483A', ...NO_MANTLE});
const OFF_B = cast({sex: 'm', age: 63, cls: 'elite', people: 'mesopotamian', era: 'babylonExile', role: 'official', seed: 7503}, {...LONG, robe: '#8A3A2A', robeShade: '#6A281C', sleeveColor: '#8A3A2A', hemBand: '#C8A050', beard: 'long', head: 'turban', headColor: '#3E6A4A', ...NO_MANTLE});
const Throne: React.FC<{x: number; y: number; k: number; dent?: boolean}> = ({x, y, k, dent}) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <rect x={-190} y={-640} width={380} height={640} rx={18} fill="#B8862E" stroke={INK} strokeWidth={9} /><rect x={-150} y={-600} width={300} height={380} rx={10} fill="#7A1F2A" stroke={INK} strokeWidth={6} />
    {[-190, 190].map((ax) => <circle key={ax} cx={ax} cy={-650} r={30} fill="#E6C768" stroke={INK} strokeWidth={8} />)}
    <rect x={-230} y={-250} width={70} height={250} fill="#C9A23E" stroke={INK} strokeWidth={8} /><rect x={160} y={-250} width={70} height={250} fill="#C9A23E" stroke={INK} strokeWidth={8} />
    <rect x={-240} y={-282} width={90} height={40} rx={12} fill="#E6C768" stroke={INK} strokeWidth={8} /><rect x={150} y={-282} width={90} height={40} rx={12} fill="#E6C768" stroke={INK} strokeWidth={8} />
    <path d={dent ? 'M -160 -150 Q -80 -176 0 -128 Q 80 -176 160 -150 V -100 H -160 Z' : 'M -160 -150 Q 0 -190 160 -150 V -100 H -160 Z'} fill="#9A2C3A" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <rect x={-170} y={-104} width={340} height={104} fill="#B8862E" stroke={INK} strokeWidth={8} />
  </g>
);
const Hall: React.FC<{floorY: number}> = ({floorY}) => (<g>
  <rect x={0} y={0} width={W} height={floorY} fill="#34405E" />
  {[90, 990].map((x) => <g key={x}><rect x={x - 56} y={0} width={112} height={floorY} fill="#4A5676" stroke={INK} strokeWidth={6} /><rect x={x - 70} y={floorY - 60} width={140} height={60} fill="#5C6888" stroke={INK} strokeWidth={6} /></g>)}
  <rect x={0} y={floorY} width={W} height={H - floorY} fill="#8E8272" /><rect x={0} y={floorY} width={W} height={14} fill="#000" opacity={0.25} />
  {[0, 1, 2, 3].map((r) => <path key={r} d={`M 0 ${floorY + 120 + r * 190} H ${W}`} stroke="#000" strokeWidth={4} opacity={0.12} />)}
</g>);
const GoldCup: React.FC<{x: number; y: number; rot: number; k?: number}> = ({x, y, rot, k = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`}>
    <path d="M -34 -60 H 34 L 24 0 Q 0 14 -24 0 Z" fill="#E0B84A" stroke={INK} strokeWidth={7} strokeLinejoin="round" /><ellipse cx={0} cy={-60} rx={34} ry={10} fill="#7A1F2A" stroke={INK} strokeWidth={6} />
    <path d="M 0 8 V 34" stroke={INK} strokeWidth={16} /><path d="M 0 8 V 34" stroke="#E0B84A" strokeWidth={7} /><ellipse cx={0} cy={38} rx={24} ry={8} fill="#E0B84A" stroke={INK} strokeWidth={6} />
  </g>
);
/** 5A · act.rises.after (new entry): the moment just after. The throne stands empty, the cushion still dented; his cup rolls down the steps, spilling */
const L5A: React.FC = () => (
  <>
    <Hall floorY={1010} />
    <rect x={170} y={930} width={740} height={84} fill="#A39684" stroke={INK} strokeWidth={8} /><rect x={90} y={1010} width={900} height={96} fill="#978A78" stroke={INK} strokeWidth={8} />
    <Throne x={540} y={934} k={1.02} dent />
    <path d="M 610 1000 Q 700 1010 760 1090 Q 800 1150 860 1160 L 884 1186 Q 760 1200 690 1110 Q 650 1050 596 1030 Z" fill="#7A1F2A" opacity={0.85} />
    <GoldCup x={850} y={1150} rot={104} k={1.5} />
    <Soft x={846} y={1186} rx={90} ry={12} o={0.3} />
    <KitProp id="stool" x={300} groundY={1190} k={1.1} lean={74} exact />
  </>
);
/** 5B · act.rises.feet: only the feet. They have just hit the floor in front of the throne; the footstool is kicked over, the hem still swings */
const L5B: React.FC = () => (
  <>
    <rect x={0} y={0} width={W} height={H} fill="#34405E" />
    <rect x={120} y={0} width={840} height={600} fill="#B8862E" stroke={INK} strokeWidth={9} /><rect x={190} y={0} width={700} height={470} fill="#7A1F2A" /><path d="M 190 470 Q 380 420 540 486 Q 700 420 890 470 V 540 H 190 Z" fill="#9A2C3A" stroke={INK} strokeWidth={7} />
    <rect x={60} y={600} width={960} height={140} fill="#A39684" stroke={INK} strokeWidth={8} /><rect x={60} y={600} width={960} height={20} fill="#C4B8A4" />
    <rect x={0} y={740} width={W} height={H - 740} fill="#8E8272" /><rect x={0} y={740} width={W} height={16} fill="#000" opacity={0.25} />
    {[0, 1, 2].map((r) => <path key={r} d={`M 0 ${1000 + r * 260} H ${W}`} stroke="#000" strokeWidth={4} opacity={0.12} />)}
    <KitProp id="stool" x={850} groundY={1090} k={1.9} lean={76} exact />
    <Fig id="l5b" {...KING_N} t={T} seed={51} x={430} y={1040} scale={3.0} {...STILL} {...HANG} wind={undefined} />
    {[[150, 1000], [110, 1060], [720, 1030]].map(([x, y], i) => <path key={i} d={`M ${x} ${y} q ${i === 2 ? 40 : -40} -14 ${i === 2 ? 70 : -70} 4`} stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" fill="none" opacity={0.5} />)}
  </>
);
/** 5C · act.rises.watcher: the reaction of those who watch. Two officials look up, startled, at someone who has just stood: we see only the edge of his robe */
const L5C: React.FC = () => (
  <>
    <Hall floorY={1120} />
    <g transform="rotate(5 560 1420)"><Fig id="l5c1" {...OFF_A} t={T} seed={52} x={560} y={1420} scale={1.2} {...STILL} acting={[[-1, 'fear', 1]]} turn={-0.5} pitch={-0.9} aim={[-0.9, -0.9]}
      hands={{l: [-118, -372], r: [96, -392]}} trueHand={{l: {kind: 'open', roll: 150}, r: {kind: 'open', roll: 150}}} /></g>
    <g transform="rotate(6 880 1380)"><Fig id="l5c2" {...OFF_B} t={T} seed={53} x={880} y={1380} scale={1.12} {...STILL} acting={[[-1, 'fear', 0.9]]} turn={-0.5} pitch={-0.9} aim={[-0.9, -0.9]}
      hands={{l: [-104, -232], r: [100, -400]}} trueHand={{l: {kind: 'relaxed', roll: 30}, r: {kind: 'open', roll: 150}}} /></g>
    {/* the cup one of them held: in the air, tipping, the wine leaving it */}
    <path d="M 706 1290 q -30 50 -16 110 q 30 -30 50 -96 z" fill="#7A1F2A" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><GoldCup x={730} y={1262} rot={150} k={1.1} />
    {[[690, 1180], [770, 1170]].map(([x, y], i) => <path key={i} d={`M ${x} ${y} v 46`} stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" opacity={0.55} />)}
    <Fig id="l5ck" {...KING_N} t={T} seed={54} x={70} y={1700} scale={2.7} back turn={0} {...STILL} {...HANG_BACK} cast={false} />
    {/* he has just gone UP: lines along his side, the hem still swinging */}
    {[[470, 760, 250], [520, 980, 200], [500, 1240, 230]].map(([x, y, l], i) => <path key={i} d={`M ${x} ${y} v ${-l}`} stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" opacity={0.5} />)}
    {[[440, 1640], [470, 1700]].map(([x, y], i) => <path key={i} d={`M ${x} ${y} q 40 -16 76 6`} stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" fill="none" opacity={0.5} />)}
  </>
);

/* ================================================================================================ LINE 6 (Daniel 0:26.0) "trapped by his own law,"
   was: the king, half figure, facing us, two officials behind, the words A LAW HE CANNOT CHANGE */
const DARIUS = cast({sex: 'm', age: 62, cls: 'elite', people: 'persian', era: 'persian', seed: 7601}, {...LONG, robe: '#3E4E8A', robeShade: '#2C3866', sleeves: 'wide', sleeveColor: '#3E4E8A', belt: GOLD, hemBand: GOLD, beard: 'long', head: 'crown', headColor: GOLD, feet: '#4A2E1E', ...NO_MANTLE});
const Seal: React.FC<{x: number; y: number; k?: number}> = ({x, y, k = 1}) => (<g transform={`translate(${x} ${y}) scale(${k})`}>
  <path d="M -30 -4 Q -36 -30 -8 -32 Q 6 -44 24 -30 Q 42 -20 32 4 Q 36 26 10 30 Q -12 40 -26 22 Q -40 12 -30 -4 Z" fill="#B0282E" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
  <path d="M -12 8 L -12 -8 L -5 0 L 0 -10 L 5 0 L 12 -8 L 12 8 Z" fill="#7E1A20" stroke="#5E1016" strokeWidth={3} strokeLinejoin="round" />
</g>);
const Decree: React.FC<{x: number; y: number; k?: number; rot?: number}> = ({x, y, k = 1, rot = 0}) => (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`}>
  <rect x={-120} y={-46} width={240} height={92} rx={40} fill="#E6D6AE" stroke={INK} strokeWidth={7} />{[-96, 96].map((ex) => <ellipse key={ex} cx={ex} cy={0} rx={22} ry={46} fill="#D0BE92" stroke={INK} strokeWidth={6} />)}
  <path d="M -60 -46 V 46 M 60 -46 V 46" stroke="#8A6A3E" strokeWidth={9} /><Seal x={0} y={4} k={1.15} />
</g>);
/** 6A · mean.sin.scripture5 (Proverbs 5:22): a man held by cords of his own making. The cord of the king's own sealed decree is wound round him */
const L6A: React.FC = () => (
  <>
    <Hall floorY={1150} />
    <Fig id="l6a" {...DARIUS} t={T} seed={61} x={540} y={1500} scale={1.42} {...STILL} acting={[[-1, 'sad', 0.8]]} pitch={0.4} aim={[0.1, 0.8]}
      hands={{l: [-84, -236], r: [84, -236]}} trueHand={{l: {kind: 'fist', roll: 30}, r: {kind: 'fist', roll: 30}}} />
    {[0, 1, 2, 3].map((i) => { const y = 930 + i * 66, l = 372 - i * 4, r = 708 + i * 4; return (<g key={i}>
      <path d={`M ${l} ${y} Q 540 ${y + 44} ${r} ${y - 10}`} stroke={INK} strokeWidth={17} fill="none" strokeLinecap="round" /><path d={`M ${l} ${y} Q 540 ${y + 44} ${r} ${y - 10}`} stroke="#C9A878" strokeWidth={9} fill="none" strokeLinecap="round" />
    </g>); })}
    <path d="M 708 1118 Q 760 1180 742 1262" stroke={INK} strokeWidth={17} fill="none" strokeLinecap="round" /><path d="M 708 1118 Q 760 1180 742 1262" stroke="#C9A878" strokeWidth={9} fill="none" strokeLinecap="round" />
    <Decree x={742} y={1310} k={1.0} rot={-8} />
  </>
);
/** 6B · mean.folly.shadow (new entry): a shadow says it. The lattice of his own window throws its shadow across the king like the bars of a cage */
const L6B: React.FC = () => (
  <>
    <Hall floorY={1150} />
    <defs><linearGradient id="l6bl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFE9B8" stopOpacity={0.5} /><stop offset="1" stopColor="#FFE9B8" stopOpacity={0.08} /></linearGradient></defs>
    <path d="M 0 250 L 0 900 L 1080 1900 L 1080 760 Z" fill="url(#l6bl)" />
    <Fig id="l6b" {...DARIUS} t={T} seed={62} x={560} y={1500} scale={1.42} {...STILL} {...HANG} acting={[[-1, 'sad', 0.7]]} turn={-0.3} pitch={0.2} aim={[-0.6, 0.3]} />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M ${-120 + i * 170} 250 L ${260 + i * 170} 1920`} stroke="#0A0705" strokeWidth={54} opacity={0.5} />)}
    {[0, 1].map((i) => <path key={i} d={`M 0 ${700 + i * 520} L 1080 ${1040 + i * 520}`} stroke="#0A0705" strokeWidth={40} opacity={0.4} />)}
  </>
);
/** 6C · act.commands.hands: only the hands. The king's ring hand presses his seal into the wax on his own decree */
const L6C: React.FC = () => { const king: Omit<FigP, 'id'> = {...DARIUS, t: T, seed: 63, x: 470, y: 1960, scale: 3.0, ...STILL, cast: false, acting: [[-1, 'solemn']], pitch: 0.5, aim: [0.3, 0.9],
    hands: {l: [-78, -232], r: [76, -246]}, trueHand: {l: {kind: 'relaxed', roll: 30}, r: {kind: 'fist', roll: 30}}};
  return (
  <>
    <rect x={0} y={0} width={W} height={H} fill="#34405E" />
    <Fig id="l6c" {...king} layer="body" />
    <path d="M 0 1080 H 1080 V 1920 H 0 Z" fill="#7A5A36" stroke={INK} strokeWidth={10} /><rect x={0} y={1080} width={W} height={26} fill="#96724A" />
    <path d="M 70 1120 L 930 1120 L 1040 1560 L -30 1560 Z" fill="#E6D6AE" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    {[0, 1, 2, 3, 4].map((r) => <path key={r} d={`M ${120 - r * 12} ${1320 + r * 48} H ${470 + r * 34}`} stroke="#6A5A44" strokeWidth={7} strokeLinecap="round" opacity={0.75} />)}
    <Seal x={700} y={1300} k={3.4} />
    {/* his arms lie on the table; the fist with the gold signet is pressed into the soft wax */}
    <Fig id="l6ca" {...king} layer="arms" feetHidden hold={{r: <path d="M -15 8 H 15 L 20 30 H -20 Z" fill={GOLD} stroke={INK} strokeWidth={3} strokeLinejoin="round" />}} />
  </>
); };

export const LINE_SHOTS: Record<string, React.FC> = {L1A, L1B, L1C, L2A, L2B, L2C, L3A, L3B, L3C, L4A, L4B, L4C, L5A, L5B, L5C, L6A, L6B, L6C};
