import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {C, DAY_SKY} from '../theme';
import {ramp} from '../lib/anim';
import {Camera, Stage} from '../components/Look';
import {Cloud, LightRays, Sky, uidOf} from '../props/Nature';
import {SeaBands, Sun} from '../props/Sea';
import {Birds, Bush, DustMotes, Hills, OliveTree, PalmTree, RainSplashes, Rock} from '../props/Scenery';
import {Person} from '../characters/Person';
import {CHRIST, ISRAELITE_MAN, ISRAELITE_WOMAN, ISRAELITE_YOUTH, NEOPHYTE, WOMAN_4C} from '../characters/cast';
import {ChurchFront, Lightning, Rain} from '../ark/ArkProps';
import {Lamplit} from '../ark/Signature';
import {SceneProps, useT} from '../scenes/common';
import {ADAM, Amphora, Anchor, BrokenDoors, ChainAlong, Candle, ChainBit, EVE, GreatFish, JONAH, Key, Lock, SAILOR, SAILOR2, SarcophagusBack, SarcophagusFront, Ship} from './JonahProps';

const INK = C.ink;
const lin = (a: number, b: number, p: number) => a + (b - a) * Math.min(1, Math.max(0, p));
const View: React.FC<{o: number; children: React.ReactNode}> = ({o, children}) => (o <= 0.001 ? null : <AbsoluteFill style={{opacity: Math.min(1, o)}}>{children}</AbsoluteFill>);

/* ======================= camera shots =======================
   A crisp vector camera (zooms the SVG itself, so lines stay sharp). keys = [time, centreX, centreY, zoom];
   it eases smoothly from one key to the next and never shows past the picture's edges. */
type Key = [number, number, number, number];
const shot = (t: number, keys: Key[]) => {
  let k = keys[0];
  if (t >= keys[keys.length - 1][0]) k = keys[keys.length - 1];
  else for (let i = 0; i < keys.length - 1; i++) {
    const [t0, x0, y0, z0] = keys[i], [t1, x1, y1, z1] = keys[i + 1];
    if (t >= t0 && t < t1) {
      const u = (t - t0) / (t1 - t0), e = u * u * (3 - 2 * u);
      k = [t, x0 + (x1 - x0) * e, y0 + (y1 - y0) * e, z0 + (z1 - z0) * e];
      break;
    }
  }
  const z = Math.max(1, k[3]);
  const cx = Math.min(1080 - 540 / z, Math.max(540 / z, k[1]));
  const cy = Math.min(1920 - 960 / z, Math.max(960 / z, k[2]));
  return `translate(540 960) scale(${z}) translate(${-cx} ${-cy})`;
};
const Shot: React.FC<{t: number; keys: Key[]; children: React.ReactNode}> = ({t, keys, children}) => <g transform={shot(t, keys)}>{children}</g>;

/* ======================= shared views ======================= */

/** Deep sea: light from the surface, bubbles, swaying seaweed. */
const Underwater: React.FC<{t: number; children?: React.ReactNode}> = ({t, children}) => {
  const id = uidOf();
  return (
    <>
      <defs>
        <linearGradient id={`${id}u`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3E9CC4" /><stop offset="0.45" stopColor="#1A5F8E" /><stop offset="1" stopColor="#0A2742" /></linearGradient>
      </defs>
      <rect x={-200} y={-200} width={1480} height={2400} fill={`url(#${id}u)`} />
      <path d={`M -200 120 Q 140 ${96 + Math.sin(t * 1.4) * 10} 540 120 T 1280 120 L 1280 -200 L -200 -200 Z`} fill="#9FDCEB" opacity={0.55} />
      <LightRays x={540} y={-120} opacity={0.55} t={t} color="#CFF3FA" spread={0.9} />
      {Array.from({length: 26}).map((_, i) => {
        const life = (t * (0.12 + random(`ub${i}`) * 0.12) + random(`uc${i}`)) % 1;
        return <circle key={i} cx={random(`ux${i}`) * 1080 + Math.sin(t * 2 + i) * 8} cy={1900 - life * 1800} r={3 + random(`ur${i}`) * 8} fill="none" stroke="#DDF6FB" strokeWidth={2.5} opacity={0.6 * Math.sin(life * Math.PI)} />;
      })}
      {/* a school of small fish, swimming the way they face (left) */}
      {Array.from({length: 9}).map((_, i) => {
        const fx = ((1300 - t * 70 - random(`sf${i}`) * 260) % 1500 + 1500) % 1500 - 200;
        const fy = 560 + random(`sg${i}`) * 220 + Math.sin(t * 2 + i) * 10;
        const w = Math.sin(t * 12 + i) * 6;
        return (
          <g key={`sf${i}`} transform={`translate(${fx} ${fy})`}>
            <path d={`M 0 0 Q 18 -14 40 0 Q 18 14 0 0 Z M 38 0 L 56 ${-10 + w} L 56 ${10 + w} Z`} fill={i % 2 ? '#F2C46D' : '#E8A54B'} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
            <circle cx={10} cy={-2} r={2.5} fill={INK} />
          </g>
        );
      })}
      {children}
      {/* starfish and a crab on the sea floor */}
      <g transform="translate(300 1868) rotate(12)">
        <path d={Array.from({length: 5}).map((_, k) => { const a = -Math.PI / 2 + (k * 2 * Math.PI) / 5, b = a + Math.PI / 5; return `${k ? 'L' : 'M'} ${Math.cos(a) * 34} ${Math.sin(a) * 34} L ${Math.cos(b) * 13} ${Math.sin(b) * 13}`; }).join(' ') + ' Z'} fill="#E0704A" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      </g>
      <g transform={`translate(${760 + Math.sin(t * 1.1) * 40} 1872)`}>
        {[-1, 1].map((sd) => [0, 1, 2].map((k) => <path key={`${sd}${k}`} d={`M ${sd * 14} ${-4 + k * 5} l ${sd * 16} ${Math.sin(t * 14 + k * 2) * 4 + 4} l ${sd * 6} 9`} fill="none" stroke="#7A2A1A" strokeWidth={4} strokeLinecap="round" />))}
        <ellipse cx={0} cy={0} rx={22} ry={13} fill="#B8452A" stroke={INK} strokeWidth={4} />
        <circle cx={-7} cy={-20} r={4} fill={INK} /><circle cx={7} cy={-20} r={4} fill={INK} />
        <line x1={-6} y1={-12} x2={-7} y2={-18} stroke={INK} strokeWidth={3} /><line x1={6} y1={-12} x2={7} y2={-18} stroke={INK} strokeWidth={3} />
      </g>
      {[60, 170, 880, 1000].map((sx, i) => (
        <path key={sx} d={`M ${sx} 1960 Q ${sx + Math.sin(t * 1.3 + i) * 30} 1760 ${sx + Math.sin(t * 1.1 + i) * 50} ${1560 + i * 30}`} fill="none" stroke={i % 2 ? '#2E6E4A' : '#3E8A5A'} strokeWidth={22} strokeLinecap="round" />
      ))}
      <path d="M -200 1880 Q 300 1830 600 1870 T 1280 1860 L 1280 2200 L -200 2200 Z" fill="#C9B07A" opacity={0.7} />
    </>
  );
};

/** Christ by Himself in soft golden light (the house rule for "about Him"). */
const ChristAlone: React.FC<{t: number; start: number; mark: number}> = ({t, start, mark}) => {
  const id = uidOf();
  return (
    <Camera p={(t - mark) / 3} zoom={[1.0, 1.05]}>
      <Stage>
        <defs>
          <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E9D6A8" /><stop offset="0.6" stopColor="#F6E8C4" /><stop offset="1" stopColor="#D9C08A" /></linearGradient>
          <radialGradient id={`${id}g`}><stop offset="0" stopColor="#FFF6D8" stopOpacity={0.95} /><stop offset="1" stopColor="#FFF6D8" stopOpacity={0} /></radialGradient>
        </defs>
        <rect x={-200} y={-200} width={1480} height={2400} fill={`url(#${id}s)`} />
        <circle cx={540} cy={820} r={560} fill={`url(#${id}g)`} />
        <LightRays x={540} y={-80} opacity={0.5} t={t} color="#FFF1C2" />
        <Hills y={1520} amp={36} color="#C9B48A" shade="#AE9A70" seed={11} />
        <rect x={-200} y={1500} width={1480} height={600} fill="#BFA676" />
        <Person look={CHRIST} x={540} y={1640} scale={1.1} t={t} seed={9} expressions={[[start - 1, 'peaceful'], [mark + 0.6, 'gentle']]} pose="idle" />
      </Stage>
    </Camera>
  );
};

/** Paschal night: the church lit from within, the faithful holding candles. */
const PaschaNight: React.FC<{t: number; p: number}> = ({t, p}) => {
  const id = uidOf();
  const crowd = [
    {look: WOMAN_4C, x: 150, y: 1740, s: 0.6, seed: 1},
    {look: ISRAELITE_MAN, x: 350, y: 1790, s: 0.64, seed: 2},
    {look: NEOPHYTE, x: 560, y: 1760, s: 0.62, seed: 3},
    {look: ISRAELITE_WOMAN, x: 760, y: 1790, s: 0.62, seed: 4},
    {look: ISRAELITE_YOUTH, x: 930, y: 1750, s: 0.58, seed: 5},
  ];
  return (
    <Camera p={p} zoom={[1.0, 1.06]}>
      <Stage>
        <defs><linearGradient id={`${id}n`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0B1236" /><stop offset="0.7" stopColor="#24305E" /><stop offset="1" stopColor="#3A3F6A" /></linearGradient></defs>
        <rect x={-200} y={-200} width={1480} height={2400} fill={`url(#${id}n)`} />
        {Array.from({length: 40}).map((_, i) => <circle key={i} cx={random(`st${i}`) * 1080} cy={random(`sy${i}`) * 900} r={1.5 + random(`sr${i}`) * 2.5} fill="#FFFBE6" opacity={0.5 + 0.5 * Math.sin(t * 2 + i * 1.7)} />)}
        <circle cx={850} cy={330} r={58} fill="#F6EFD2" />
        <circle cx={872} cy={318} r={50} fill="#1A2350" opacity={0.0} />
        <Hills y={1300} amp={60} color="#1A2142" seed={4} />
        <ChurchFront x={540} y={1380} s={1.05} glow={1} t={t} />
        <rect x={-200} y={1370} width={1480} height={700} fill="#2A2A3E" />
        {crowd.map((c, i) => (
          <Person key={i} look={c.look} x={c.x} y={c.y} scale={c.s} t={t} seed={c.seed} expression={i % 2 ? 'gentle' : 'peaceful'} pose="hold" lookY={-0.15}
            extra={({r}) => <Candle x={r[0]} y={r[1] - 6} t={t} seed={i} s={1.1} />} />
        ))}
        <Lamplit lights={[{x: 540, y: 1180, r: 420}, ...crowd.map((c) => ({x: c.x + 60 * c.s, y: c.y - 360 * c.s, r: 260}))]} darkness={0.4} warmth={0.3} />
      </Stage>
    </Camera>
  );
};

/* ======================= 1. Hook (0–10 s) ======================= */
export const J1: React.FC<SceneProps> = ({tl, from, start, end}) => {
  const t = useT(from);
  const tChrist = tl.at('Christ Himself');
  const tChurch = tl.at('and the Orthodox');
  const vChrist = ramp(t, tChrist - 0.4, tChrist);
  const vChurch = ramp(t, tChurch - 0.4, tChurch);
  const fx = lin(760, 520, (t - start) / (tChrist - start));
  const fy = 1030 + Math.sin(t * 1.2) * 14;
  const zk = ramp(t, start + 1.2, tChrist - 0.5);
  const z = 1 + 1.6 * zk;
  const wx = fx + 60 * 1.12, wy = fy + 8 * 1.12;
  const cx = lin(540, wx, zk), cy = lin(1000, wy, zk), sy = lin(1000, 1080, zk);
  return (
    <AbsoluteFill>
      <View o={1 - vChrist}>
        <Camera p={(t - start) / 4} zoom={[1.0, 1.05]}>
          <Stage>
            <g transform={`translate(540 ${sy}) scale(${z}) translate(${-cx} ${-cy})`}>
              <Underwater t={t}>
                <GreatFish x={fx} y={fy} s={1.12} t={t} cutaway={ramp(t, start + 0.5, start + 1.2)} rot={Math.sin(t * 0.8) * 2} />
              </Underwater>
            </g>
          </Stage>
        </Camera>
      </View>
      <View o={vChrist * (1 - vChurch)}><ChristAlone t={t} start={start} mark={tChrist} /></View>
      <View o={vChurch}><PaschaNight t={t} p={(t - tChurch) / 4} /></View>
    </AbsoluteFill>
  );
};

/* ======================= 2. The storm, the fish, the prayer (10–20 s) ======================= */
const WaveFront: React.FC<{t: number; y: number; color: string; o?: number}> = ({t, y, color, o = 1}) => {
  const pts: string[] = [];
  for (let x = -200; x <= 1280; x += 20) pts.push(`${x} ${(y + Math.sin(x / 70 + t * 3) * 14 + Math.sin(x / 33 - t * 2) * 6).toFixed(1)}`);
  return (
    <g>
      <path d={`M ${pts.join(' L ')} L 1280 2400 L -200 2400 Z`} fill={color} opacity={o} />
      {/* one smooth crest line riding the waves */}
      <path d={`M ${pts.join(' L ')}`} fill="none" stroke="#E8F2F5" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={0.8} />
    </g>
  );
};

/** Where the leaping whale's mouth is at leap progress k (quadratic arc), and which way it is heading. */
const LEAP = {p0: [1080, 1640] as const, p1: [660, 520] as const, p2: [300, 1395] as const};
const leapAt = (k: number) => {
  const {p0, p1, p2} = LEAP;
  if (k <= 1) {
    const u = 1 - k;
    const x = u * u * p0[0] + 2 * k * u * p1[0] + k * k * p2[0];
    const y = u * u * p0[1] + 2 * k * u * p1[1] + k * k * p2[1];
    const vx = 2 * u * (p1[0] - p0[0]) + 2 * k * (p2[0] - p1[0]);
    const vy = 2 * u * (p1[1] - p0[1]) + 2 * k * (p2[1] - p1[1]);
    return {x, y, vx, vy};
  }
  // after the catch it keeps going the same way, down into the sea
  const vx = 2 * (p2[0] - p1[0]), vy = 2 * (p2[1] - p1[1]);
  return {x: p2[0] + vx * (k - 1) * 0.55, y: p2[1] + vy * (k - 1) * 0.55, vx, vy};
};

export const J2: React.FC<SceneProps> = ({tl, from, start, end}) => {
  const t = useT(from);
  const tThrown = tl.at('Thrown');
  const tSw = tl.at('swallowed');
  const tDark = tl.at('and from the darkness');
  const tPray = tl.at('prayed');
  const tCried = tl.at('I cried');
  const vIn = ramp(t, tDark - 0.5, tDark - 0.1);
  const rock = Math.sin(t * 1.3) * 5;
  const SEA = 1450; // sea surface in front
  // 1) thrown from the deck, 2) plunges completely under, 3) pops his head up, 4) the whale leaps and swallows him
  const tSplash = tThrown + 0.62, tUp = tSplash + 0.7, tUp2 = tUp + 0.28;
  const fly = ramp(t, tThrown, tSplash, (x) => x);
  const deckX = 600 - 150 * 0.92, deckY = 1200 - 40 * 0.92;
  const JX = 300;
  let jx = JX, jy = 1665, jrot = 0;
  if (t < tSplash) {
    jx = lin(deckX, JX, fly);
    jy = lin(deckY, 1560, fly) - Math.sin(fly * Math.PI) * 190;
    jrot = -75 * fly;
  } else if (t < tUp) {
    const u = (t - tSplash) / (tUp - tSplash);
    jx = JX - 10 * u;
    jy = 1560 + Math.sin(u * Math.PI) * 330 + u * 120;
    jrot = lin(-75, 0, u * 1.4);
  } else {
    const u = ramp(t, tUp, tUp2, (x) => 1 - Math.pow(1 - x, 3));
    jx = JX;
    jy = lin(1680 + 120, 1665, u) + Math.sin(t * 5) * 7 * u;
  }
  // the whale's leap: out of the sea on the right, nose first, arcing left with its mouth opening, down onto Jonah
  const tLeap0 = tThrown + 0.95;
  const kk = (t - tLeap0) / (tSw - tLeap0);
  const L = leapAt(kk);
  const rot = Math.max(-62, Math.min(62, (Math.atan2(-L.vy, -L.vx) * 180) / Math.PI));
  const FS = 0.86;
  const mouth = 1.75 * (ramp(kk, 0.3, 0.72) - ramp(kk, 1.0, 1.1));
  const ml = {x: -345 * FS, y: 48 * FS};
  const ra = (rot * Math.PI) / 180;
  const fx = L.x - (ml.x * Math.cos(ra) - ml.y * Math.sin(ra));
  const fy = L.y - (ml.x * Math.sin(ra) + ml.y * Math.cos(ra));
  const caught = kk >= 1.02;
  const whaleOn = kk > -0.25 && kk < 1.9;
  // where the leap breaks the surface (for the splash)
  let kOut = 0;
  for (let k = -0.3; k < 0.5; k += 0.01) if (leapAt(k).y < SEA + 40) { kOut = k; break; }
  const outX = leapAt(kOut).x + 120, tOut = tLeap0 + kOut * (tSw - tLeap0);
  const tIn = tSw + 0.18;
  const splash = (cx: number, t0: number, big: number, key: string, ringOnly = false) => {
    if (t < t0 || t > t0 + 1.1) return null;
    const life = (t - t0) / 1.1;
    return (
      <g key={key}>
        <ellipse cx={cx} cy={SEA + 6} rx={(60 + 260 * life) * big} ry={(12 + 30 * life) * big} fill="none" stroke="#E8F2F5" strokeWidth={8} opacity={1 - life} />
        {Array.from({length: 18}).map((_, i) => {
          const a = Math.PI * (0.08 + 0.84 * (i / 17));
          const v = (180 + random(`${key}v${i}`) * 260) * big;
          const px = cx + Math.cos(a) * v * life * 1.2;
          const py = SEA - Math.sin(a) * v * life * 1.6 + life * life * 520 * big;
          if (ringOnly && Math.abs(Math.cos(a)) < 0.6) return null; // keep the face clear
          return py < SEA + 30 ? <circle key={i} cx={px} cy={py} r={(14 - 9 * life) * big + 3} fill="#F2FAFC" stroke="#9CC6D6" strokeWidth={2} opacity={1 - life * 0.6} /> : null;
        })}
      </g>
    );
  };
  return (
    <AbsoluteFill>
      <View o={1 - vIn}>
        <Camera p={(t - start) / 6} zoom={[1.0, 1.05]} shake={(t > tSw - 0.05 && t < tSw + 0.7) || (t > tSplash && t < tSplash + 0.25) ? 3 : 0} t={t}>
          <Stage><Shot t={t} keys={[[start, 540, 960, 1], [tThrown - 0.2, 540, 960, 1], [tSplash, 400, 1250, 1.15], [tUp + 0.2, 420, 1200, 1.25], [tSw, 330, 1330, 1.4], [tSw + 0.25, 330, 1330, 1.4], [tSw + 1.0, 540, 1100, 1.05]]}>
            <Sky top="#141C2E" mid="#2C3850" bottom="#56667E" horizon={1150} />
            {[[220, 300, 1.8], [800, 240, 2.0], [520, 520, 1.5]].map(([cx, cy, cs], i) => (
              <g key={i} transform={`translate(${(cx as number) + Math.sin(t * 0.4 + i) * 20} ${cy}) scale(${cs})`}>
                {[-120, -50, 20, 90, 150].map((dx, k) => <circle key={k} cx={dx} cy={Math.sin(k * 2) * 20} r={60 + (k % 3) * 14} fill="#232C40" />)}
              </g>
            ))}
            <Lightning t={t} times={[start + 0.6, tSw - 0.3]} x={900} />
            <SeaBands t={t} horizon={1150} rows={8} dark={0.6} colors={['#4E6A84', '#0E2A44']} glitter={0} />
            <Ship x={600} y={1200} s={0.92} t={t} rock={rock} water={1200 - 22 * 0.92} waterColor="#2F4A64">
              <Person look={SAILOR} x={90} y={-40} scale={0.62} t={t} seed={4} expression="concern" pose={t > tThrown - 0.5 && t < tSplash ? 'outstretch' : 'hold'} hideBelow lookX={-0.6} lookY={t > tSplash ? 0.4 : 0} />
              <Person look={SAILOR2} x={240} y={-40} scale={0.6} t={t} seed={5} expressions={[[start - 1, 'concern'], [tSw - 0.4, 'surprised'], [tSw + 1.2, 'concern']]} pose="idle" hideBelow lookX={-0.6} lookY={t > tSplash ? 0.4 : 0} />
              {t < tThrown && <Person look={JONAH} x={-150} y={-40} scale={0.64} t={t} seed={6} expression="concern" pose="idle" hideBelow lookX={-0.4} />}
            </Ship>
            {/* jars of cargo the sailors threw overboard (Jonah 1:5), bobbing */}
            {[[120, 0.9, 0], [880, 1.0, 2], [700, 0.8, 4]].map(([ax, as, ph]) => (
              <Amphora key={ax} x={ax} y={SEA - 4 + Math.sin(t * 2 + ph) * 8} r={80 + Math.sin(t * 1.6 + ph) * 14} s={as} />
            ))}
            {/* Jonah: drawn before the sea in front, so whatever is under the surface is hidden or faint */}
            {t >= tThrown && !caught && (
              <g transform={`rotate(${jrot} ${jx} ${jy - 300 * 0.5})`}>
                <Person look={JONAH} x={jx} y={jy} scale={0.5} t={t} seed={6} lookX={t > tUp ? 0.8 : 0} lookY={t > tUp ? -0.5 : -0.2}
                  expressions={[[start - 1, 'concern'], [tUp + 0.25, 'surprised']]} pose="armsUp" />
              </g>
            )}
            {whaleOn && <GreatFish x={fx} y={fy} s={FS} t={t} mouth={mouth} rot={rot} tailSpeed={2.4} />}
            {/* the sea surface in front, slightly see-through so shapes under it show faintly */}
            <WaveFront t={t} y={SEA} color="#163A58" o={0.88} />
            {/* bubbles while Jonah is under water */}
            {t > tSplash && t < tUp + 0.3 && Array.from({length: 14}).map((_, i) => {
              const life = ((t - tSplash) * (1.6 + random(`jb${i}`)) + random(`jc${i}`)) % 1;
              const yy = SEA + 330 - life * 330;
              return <circle key={i} cx={JX - 30 + random(`jd${i}`) * 60 + Math.sin(t * 6 + i) * 6} cy={yy} r={4 + random(`je${i}`) * 9} fill="none" stroke="#DDF6FB" strokeWidth={3} opacity={0.8 * (1 - life)} />;
            })}
            {splash(JX, tSplash, 0.8, 'sj')}
            {splash(JX, tUp, 0.4, 'su', true)}
            {splash(outX, tOut, 1.0, 'so')}
            {splash(JX - 40, tIn, 1.5, 'si')}
            <Rain t={t} o={0.8} />
            <RainSplashes t={t} y0={1180} y1={1900} n={24} o={0.8} />
          </Shot></Stage>
        </Camera>
      </View>
      <View o={vIn}>
        <Camera p={(t - tDark) / 5} zoom={[1.0, 1.07]}>
          <Stage><Shot t={t} keys={[[tDark, 540, 960, 1], [tCried, 540, 1150, 1.2]]}>
            <FishInterior t={t} />
            <Person look={JONAH} x={540} y={1660} scale={0.92} t={t} seed={7} hideBelow lookY={lin(0, -0.8, ramp(t, tPray - 0.4, tPray + 0.4))}
              expressions={[[start - 1, 'concern'], [tPray, 'awe'], [tCried + 0.3, 'peaceful']]} poses={[[start - 1, 'idle'], [tPray - 0.2, 'orans']]} />
            <path d={`M -200 1520 Q 540 ${1500 + Math.sin(t * 1.5) * 8} 1280 1520 L 1280 2400 L -200 2400 Z`} fill="#3A1A1A" opacity={0.92} />
            <path d={`M 300 1528 Q 540 ${1516 + Math.sin(t * 1.5) * 6} 780 1528`} fill="none" stroke="#C98A6A" strokeWidth={6} opacity={0.6} />
            <Lamplit lights={[{x: 540, y: 600, r: 700}]} darkness={0.35} warmth={0.2} />
          </Shot></Stage>
        </Camera>
      </View>
    </AbsoluteFill>
  );
};

/** Inside the great fish: ribbed walls, a faint light from above, dripping water. */
const FishInterior: React.FC<{t: number}> = ({t}) => {
  const id = uidOf();
  return (
    <>
      <defs><radialGradient id={`${id}f`} cx="0.5" cy="0.3" r="0.8"><stop offset="0" stopColor="#8A4A3A" /><stop offset="0.5" stopColor="#4A1E1A" /><stop offset="1" stopColor="#1E0A0A" /></radialGradient></defs>
      <rect x={-200} y={-200} width={1480} height={2400} fill={`url(#${id}f)`} />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const k = 1 - i * 0.14;
        return <path key={i} d={`M ${540 - 620 * k} 1700 Q ${540 - 620 * k} ${300 + i * 60} 540 ${260 + i * 70} Q ${540 + 620 * k} ${300 + i * 60} ${540 + 620 * k} 1700`} fill="none" stroke={i % 2 ? '#6A2A24' : '#7A342C'} strokeWidth={34 - i * 3} opacity={0.85} />;
      })}
      <ellipse cx={540} cy={200} rx={160} ry={34} fill="#FFE9B0" opacity={0.75} />
      <LightRays x={540} y={190} opacity={0.6} t={t} color="#FFE9B0" spread={0.5} />
      {Array.from({length: 10}).map((_, i) => {
        const life = (t * 0.6 + random(`dr${i}`)) % 1;
        return <ellipse key={i} cx={200 + random(`dx${i}`) * 680} cy={300 + life * 1200} rx={4} ry={9} fill="#E6C9B8" opacity={0.7 * (1 - life)} />;
      })}
    </>
  );
};

/* ======================= 3. "The sign of Jonah" (20–30 s) ======================= */
export const J3: React.FC<SceneProps> = ({tl, from, start, end}) => {
  const t = useT(from);
  const tPoint = tl.at('pointed');
  const tAs = tl.at('As Jonah');
  const tSon = tl.at('so the Son');
  const tHeart = tl.at('heart of the earth');
  const vCut = ramp(t, tSon - 0.4, tSon);
  const jump = ramp(t, tAs + 0.2, tAs + 1.6, (x) => x);
  const crowd = [
    {look: ISRAELITE_WOMAN, x: 560, y: 1830, s: 0.7, seed: 1},
    {look: ISRAELITE_MAN, x: 730, y: 1870, s: 0.74, seed: 2},
    {look: ISRAELITE_YOUTH, x: 900, y: 1840, s: 0.68, seed: 3},
    {look: NEOPHYTE, x: 640, y: 1980, s: 0.8, seed: 4},
  ];
  const glow = ramp(t, tHeart - 0.4, tHeart + 0.8);
  return (
    <AbsoluteFill>
      <View o={1 - vCut}>
        <Camera p={(t - start) / 7} zoom={[1.0, 1.05]}>
          <Stage><Shot t={t} keys={[[start, 540, 960, 1], [tPoint - 0.3, 540, 960, 1], [tPoint + 0.8, 420, 1240, 1.15], [tAs, 420, 1240, 1.15], [tAs + 0.5, 770, 1150, 1.6], [tAs + 1.9, 770, 1150, 1.6], [tSon, 600, 1150, 1.2]]}>
            <Sky top={DAY_SKY.top} mid={DAY_SKY.mid} bottom={DAY_SKY.bottom} horizon={1060} />
            <Sun x={860} y={330} r={52} />
            <Cloud x={260} y={360} s={1.3} color="#fff" light="#fff" seed={3} drift={t * 4} />
            <Birds t={t} y={460} n={3} seed={2} />
            <Hills y={1060} amp={50} color="#A8B89A" shade="#8E9E80" seed={8} />
            <SeaBands t={t} horizon={1060} rows={6} calm={0.6} sunX={860} />
            {/* a small fishing boat out on the Sea of Galilee */}
            <g transform={`translate(${380 + t * 4} ${1102 + Math.sin(t * 1.4) * 3}) rotate(${Math.sin(t * 1.2) * 2}) scale(0.22)`}>
              <line x1={0} y1={-40} x2={0} y2={-330} stroke="#5A3A1E" strokeWidth={14} />
              <path d="M 6 -320 L 150 -80 L 6 -80 Z" fill="#EFE3C8" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
              <path d="M -230 -60 L 230 -60 Q 200 30 120 40 L -130 40 Q -210 30 -230 -60 Z" fill="#7A4E2C" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
              <circle cx={-70} cy={-90} r={30} fill="#C99A6E" stroke={INK} strokeWidth={8} />
            </g>
            {jump > 0 && jump < 1 && <GreatFish x={lin(880, 680, jump)} y={1180 - Math.sin(jump * Math.PI) * 130} s={0.16} t={t} rot={lin(40, -40, jump)} />}
            {jump > 0 && jump < 0.5 && <ellipse cx={880} cy={1190} rx={20 + 90 * jump} ry={8 + 10 * jump} fill="none" stroke="#fff" strokeWidth={4} opacity={1 - jump * 2} />}
            {jump > 0.85 && <ellipse cx={680} cy={1190} rx={20 + 80 * (jump - 0.85) * 6} ry={10} fill="none" stroke="#fff" strokeWidth={5} opacity={Math.max(0, 1 - (jump - 0.85) * 4)} />}
            {jump > 0.88 && jump < 1 && Array.from({length: 6}).map((_, i) => <circle key={i} cx={680 + (i - 2.5) * 14} cy={1180 - Math.sin(((jump - 0.88) / 0.12) * Math.PI) * (30 + (i % 3) * 14)} r={4} fill="#fff" />)}
            <path d="M -200 1300 Q 300 1220 700 1290 Q 950 1330 1280 1300 L 1280 2400 L -200 2400 Z" fill="#8FA866" />
            <path d="M -200 1360 Q 400 1300 1280 1380 L 1280 2400 L -200 2400 Z" fill="#7E9858" opacity={0.6} />
            <OliveTree x={90} y={1330} s={0.9} t={t} seed={1} />
            {/* wildflowers in the grass */}
            {Array.from({length: 22}).map((_, i) => {
              const fx = random(`gf${i}`) * 1080, fy = 1340 + random(`gg${i}`) * 420;
              return (
                <g key={`fl${i}`} transform={`translate(${fx} ${fy}) rotate(${Math.sin(t * 1.5 + i) * 6})`}>
                  <line x1={0} y1={0} x2={0} y2={22} stroke="#5E7A3A" strokeWidth={3} />
                  {[0, 1, 2, 3, 4].map((k) => <circle key={k} cx={Math.cos(k * 1.256) * 7} cy={Math.sin(k * 1.256) * 7} r={5} fill={i % 3 === 0 ? '#E86A6A' : i % 3 === 1 ? '#F2E6C8' : '#E6C65C'} />)}
                  <circle cx={0} cy={0} r={4} fill="#C98A2A" />
                </g>
              );
            })}
            <Bush x={980} y={1500} s={1} t={t} seed={3} />
            <Person look={CHRIST} x={300} y={1620} scale={0.86} t={t} seed={9} turn={0.4} lookX={0.7}
              expressions={[[start - 1, 'peaceful'], [tAs, 'solemn']]} poses={[[start - 1, 'talking'], [tPoint, 'pointing']]} />
            {crowd.map((c, i) => <Person key={i} look={c.look} back x={c.x} y={c.y} scale={c.s} t={t} seed={c.seed} pose="idle" />)}
          </Shot></Stage>
        </Camera>
      </View>
      <View o={vCut}>
        <Camera p={(t - tSon) / 3.5} zoom={[1.0, 1.06]} y={[0, -30]}>
          <Stage>
            <Sky top={DAY_SKY.top} mid={DAY_SKY.mid} bottom={DAY_SKY.bottom} horizon={700} />
            {/* the hill cut open: "the heart of the earth" */}
            <path d="M -200 760 Q 200 560 540 600 Q 880 560 1280 760 L 1280 2400 L -200 2400 Z" fill="#8FA866" />
            <path d="M -200 800 Q 200 610 540 650 Q 880 610 1280 800 L 1280 2400 L -200 2400 Z" fill="#8A6A44" />
            {[900, 1080, 1280, 1500, 1720].map((sy, i) => <path key={sy} d={`M -200 ${sy} Q 540 ${sy - 40 + (i % 2) * 30} 1280 ${sy}`} fill="none" stroke={i % 2 ? '#6E5232' : '#7A5C3A'} strokeWidth={60} opacity={0.7} />)}
            {Array.from({length: 18}).map((_, i) => <ellipse key={i} cx={random(`hr${i}`) * 1080} cy={900 + random(`hs${i}`) * 950} rx={14 + random(`ht${i}`) * 30} ry={9 + random(`hu${i}`) * 14} fill="#5A4230" opacity={0.6} />)}
            <OliveTree x={540} y={610} s={0.6} t={t} seed={4} />
            <circle cx={540} cy={1300} r={420 * (0.5 + glow)} fill="#FFE9A8" opacity={0.3 * glow} />
            <rect x={300} y={1150} width={480} height={300} rx={60} fill="#3A2A1C" stroke={INK} strokeWidth={10} />
            <rect x={300} y={1150} width={480} height={300} rx={60} fill="#FFE2A0" opacity={0.15 + 0.5 * glow} />
            <rect x={340} y={1360} width={400} height={50} fill="#9C9078" stroke={INK} strokeWidth={6} />
            <path d="M 380 1360 Q 450 1320 540 1340 Q 630 1320 700 1360 Z" fill="#F4EFE4" stroke={INK} strokeWidth={5} />
          </Stage>
        </Camera>
      </View>
    </AbsoluteFill>
  );
};

/* ======================= 4. The descent into Hades (30–38 s) ======================= */
export const J4: React.FC<SceneProps> = ({tl, from, start, end}) => {
  const t = useT(from);
  const id = uidOf();
  const tNot = tl.at('not go down');
  const tPris = tl.at('prisoner');
  const tHades = tl.at('into Hades');
  const tConq = tl.at('as its conqueror');
  const SPEED = 150; // the walls rise past us: we are going down with Him
  const scroll = (t - start) * SPEED;
  const burst = ramp(t, tConq - 0.2, tConq + 0.6);
  const lightR = lin(300, 520, ramp(t, start, tConq)) + burst * 600;
  const depthGlow = 0.35 + 0.4 * ramp(t, tHades - 0.6, tHades + 0.4);
  const cy = 1150 + Math.sin(t * 1.2) * 10; // Christ's light centre
  const FEET = 1560;
  // rocky shaft walls: a jagged edge that scrolls upward
  const wallPts = (side: -1 | 1, k: number, inset: number) => {
    const pts: [number, number][] = [];
    const off = (scroll * k) % 170;
    for (let i = 0; i <= 17; i++) {
      const y = -400 + i * 170 - off;
      const cell = Math.floor((i * 170 + scroll * k) / 170);
      const jag = 70 + random(`wj${side}${k}${cell}`) * 130 + inset;
      pts.push([side < 0 ? jag : 1080 - jag, y]);
    }
    return pts;
  };
  const wallPath = (pts: [number, number][], side: -1 | 1, dx = 0) => {
    const edgeX = side < 0 ? -200 : 1280;
    return `M ${edgeX} -600 L ${pts.map(([x, y]) => `${x + dx} ${y}`).join(' L ')} L ${edgeX} 2600 Z`;
  };
  const near = {l: wallPts(-1, 1, 0), r: wallPts(1, 1, 0)};
  const far = {l: wallPts(-1, 0.45, 70), r: wallPts(1, 0.45, 70)};
  const rim = 12 + 10 * burst;
  const lit = burst > 0.3 ? '#8A6A4E' : '#5A4A48';
  // stalactites hanging under the jutting points of the near walls
  const drips = (pts: [number, number][], side: -1 | 1) => pts.map(([x, y], i) => {
    if (i === 0 || i === pts.length - 1) return null;
    const juts = side < 0 ? x > pts[i - 1][0] && x > pts[i + 1][0] : x < pts[i - 1][0] && x < pts[i + 1][0];
    if (!juts) return null;
    const len = 50 + random(`dl${side}${i}${Math.floor(y)}`) * 70;
    const bx = x - side * 26;
    return <path key={i} d={`M ${bx - 26} ${y + 6} L ${bx - 2} ${y + len} L ${bx + 22} ${y + 6} Z`} fill="#2A2228" stroke={INK} strokeWidth={5} strokeLinejoin="round" />;
  });
  // the chains: two chains across the shaft, rising toward Him; at "prisoner" they snap at His feet
  const tSnap = [tPris + 0.05, tPris + 0.2];
  const chains = [0, 1].map((ci) => {
    const yA = FEET - 110 + ci * 150 - (t - tSnap[0]) * SPEED;
    const sag = ci ? 90 : 120;
    const A: [number, number] = [ci ? 46 : 38, yA], B: [number, number] = [ci ? 1034 : 1042, yA + (ci ? -20 : 10)]; // bolted into the rock walls
    const mid: [number, number] = [540, (A[1] + B[1]) / 2 + sag];
    const ts = tSnap[ci];
    if (t < ts) {
      const pts: [number, number][] = [];
      for (let k = 0; k <= 16; k++) {
        const u = k / 16;
        pts.push([lin(A[0], B[0], u), lin(A[1], B[1], u) + Math.sin(u * Math.PI) * sag + (t > ts - 0.4 ? Math.sin((t - ts) * 70) * 4 : 0)]);
      }
      return {A, B, pts: [pts], broken: false, mid, ts};
    }
    const tau = t - ts;
    const half = (P: [number, number], dir: 1 | -1) => {
      const len = Math.hypot(mid[0] - P[0], mid[1] - P[1]) * 1.05;
      const a0 = Math.atan2(mid[1] - P[1], (mid[0] - P[0]));
      const down = Math.PI / 2;
      const a = down + (a0 - down) * Math.exp(-2.4 * tau) * Math.cos(5.2 * tau);
      const bend = (a - down) * 0.25; // the free end lags behind
      const pts: [number, number][] = [];
      for (let k = 0; k <= 12; k++) {
        const u = k / 12;
        const aa = a + bend * u * u;
        pts.push([P[0] + Math.cos(aa) * len * u, P[1] + Math.sin(aa) * len * u]);
      }
      void dir;
      return pts;
    };
    return {A, B, pts: [half(A, 1), half(B, -1)], broken: true, mid, ts};
  });
  return (
    <AbsoluteFill>
      <Camera p={(t - start) / (end - start)} zoom={[1.0, 1.06]} shake={(burst > 0 && burst < 1) || (t > tSnap[0] && t < tSnap[1] + 0.3) ? 3 : 0} t={t}>
        <Stage><Shot t={t} keys={[[start, 540, 980, 1.7], [tNot - 0.8, 540, 1150, 1.0], [tPris - 0.3, 540, 1350, 1.2], [tPris + 0.6, 540, 1350, 1.2], [tConq - 0.3, 540, 1100, 1.0]]}>
          <defs>
            <linearGradient id={`${id}d`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1C2238" /><stop offset="0.55" stopColor="#100E18" /><stop offset="1" stopColor="#1A0806" /></linearGradient>
            <radialGradient id={`${id}l`}><stop offset="0" stopColor="#FFF4CC" stopOpacity={0.95} /><stop offset="0.45" stopColor="#FFD98A" stopOpacity={0.45} /><stop offset="1" stopColor="#FFD98A" stopOpacity={0} /></radialGradient>
            <radialGradient id={`${id}r`} cy="1"><stop offset="0" stopColor="#B8401E" stopOpacity={0.8} /><stop offset="1" stopColor="#B8401E" stopOpacity={0} /></radialGradient>
          </defs>
          <rect x={-200} y={-200} width={1480} height={2400} fill={`url(#${id}d)`} />
          {/* a dull red glow from the depths below */}
          <ellipse cx={540} cy={2050} rx={900} ry={700} fill={`url(#${id}r)`} opacity={depthGlow * (1 - burst * 0.7)} />
          {/* far rock layer (moves slower: depth) */}
          <path d={wallPath(far.l, -1)} fill="#1A161E" />
          <path d={wallPath(far.r, 1)} fill="#1A161E" />
          {/* mist bands drifting across the shaft */}
          {[0, 1, 2, 3, 4].map((i) => {
            const my = ((i * 430 - scroll * 0.7) % 2150 + 2150) % 2150 - 150;
            return <ellipse key={i} cx={540 + Math.sin(t * 0.5 + i) * 120} cy={my} rx={520} ry={34} fill="#8A90A8" opacity={0.1 * (1 - burst)} />;
          })}
          <circle cx={540} cy={cy} r={lightR} fill={`url(#${id}l)`} />
          {burst > 0 && <LightRays x={540} y={1050} opacity={burst} t={t} color="#FFF1C2" spread={1.6} />}
          {/* near walls with a rim of light on the edges that face Him */}
          <path d={wallPath(near.l, -1, rim)} fill={lit} opacity={0.9} />
          <path d={wallPath(near.r, 1, -rim)} fill={lit} opacity={0.9} />
          <path d={wallPath(near.l, -1)} fill={burst > 0.3 ? '#4A3E36' : '#2A2228'} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <path d={wallPath(near.r, 1)} fill={burst > 0.3 ? '#4A3E36' : '#2A2228'} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          {drips(near.l, -1)}
          {drips(near.r, 1)}
          {/* rising embers and falling ash */}
          {Array.from({length: 22}).map((_, i) => {
            const life = (t * (0.25 + random(`em${i}`) * 0.3) + random(`en${i}`)) % 1;
            const ex = 160 + random(`eo${i}`) * 760 + Math.sin(t * 1.5 + i) * 20;
            return <circle key={`e${i}`} cx={ex} cy={1950 - life * 2000} r={2.5 + random(`ep${i}`) * 3} fill={i % 3 ? '#FF9A4A' : '#FFD27A'} opacity={0.7 * Math.sin(life * Math.PI) * (1 - burst * 0.5)} />;
          })}
          {Array.from({length: 16}).map((_, i) => {
            const life = (t * (0.1 + random(`as${i}`) * 0.1) + random(`at${i}`)) % 1;
            return <rect key={`a${i}`} x={150 + random(`au${i}`) * 780 + Math.sin(t + i) * 30} y={-100 + life * 2100} width={5} height={5} fill="#9A94A0" opacity={0.35} transform={`rotate(${t * 60 + i * 30} ${150 + random(`au${i}`) * 780} ${-100 + life * 2100})`} />;
          })}
          <Person look={CHRIST} x={540} y={FEET + Math.sin(t * 1.2) * 10} scale={0.92} t={t} seed={9}
            expressions={[[start - 1, 'peaceful'], [tNot, 'solemn'], [tConq + 0.2, 'gentle']]} poses={[[start - 1, 'idle'], [tConq - 0.1, 'outstretch']]} />
          {/* chains, their wall anchors, and the snap */}
          {chains.map((c, ci) => (
            <g key={ci}>
              {c.pts.map((pts, k) => <ChainAlong key={k} pts={pts} L={38} />)}
              <Anchor x={c.A[0]} y={c.A[1]} s={1.1} />
              <Anchor x={c.B[0]} y={c.B[1]} s={1.1} />
              {t > c.ts && t < c.ts + 0.7 && (() => {
                const life = (t - c.ts) / 0.7;
                return (
                  <g>
                    <circle cx={c.mid[0]} cy={c.mid[1]} r={30 + 120 * life} fill={`url(#${id}l)`} opacity={1 - life} style={{mixBlendMode: 'screen'}} />
                    {Array.from({length: 16}).map((_, i) => {
                      const a = (i / 16) * Math.PI * 2 + ci;
                      const v = 260 + random(`sk${ci}${i}`) * 300;
                      const x1 = c.mid[0] + Math.cos(a) * v * life, y1 = c.mid[1] + Math.sin(a) * v * life + life * life * 300;
                      const x0 = c.mid[0] + Math.cos(a) * v * Math.max(0, life - 0.12), y0 = c.mid[1] + Math.sin(a) * v * Math.max(0, life - 0.12) + Math.pow(Math.max(0, life - 0.12), 2) * 300;
                      return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke={i % 2 ? '#FFE08A' : '#FFB04A'} strokeWidth={6} strokeLinecap="round" opacity={1 - life} />;
                    })}
                  </g>
                );
              })()}
            </g>
          ))}
        </Shot></Stage>
      </Camera>
    </AbsoluteFill>
  );
};

/* ======================= 5. The icon of the Resurrection (38–48 s) ======================= */
export const J5: React.FC<SceneProps> = ({tl, from, start, end}) => {
  const t = useT(from);
  const id = uidOf();
  const tGates = tl.at('shattered gates');
  const tLocks = tl.at('locks and chains');
  const tRaise = tl.at('raising Adam');
  const shake = t > tGates && t < tGates + 0.5 ? Math.sin((t - tGates) * 60) * 10 * (1 - (t - tGates) / 0.5) : 0;
  const scatter = ramp(t, tLocks - 0.1, tLocks + 0.9, (x) => 1 - Math.pow(1 - x, 3));
  const rise = ramp(t, tRaise - 0.2, tRaise + 1.1);
  const items = Array.from({length: 12}).map((_, i) => {
    const a = Math.PI * (0.05 + 0.9 * (i / 11));
    const d = 260 + random(`sd${i}`) * 240;
    return {kind: i % 3, x0: 540 + (random(`sx${i}`) - 0.5) * 120, y0: 1580, x1: 540 - Math.cos(a) * d, y1: 1600 + random(`sy${i}`) * 220, r: random(`sr${i}`) * 360};
  });
  return (
    <AbsoluteFill>
      <Camera p={(t - start) / (end - start)} zoom={[1.0, 1.05]} y={[0, -20]}>
        <Stage><Shot t={t} keys={[[start - 0.5, 540, 1600, 2.0], [start + 0.6, 540, 1600, 2.0], [tGates - 0.2, 540, 1250, 1.2], [tLocks, 540, 1560, 1.35], [tLocks + 1.0, 540, 1560, 1.35], [tRaise - 0.3, 540, 1150, 1.0]]}>
          <defs>
            <pattern id={`${id}m`} width="30" height="30" patternUnits="userSpaceOnUse">
              <rect width="30" height="30" fill="#D7B04A" /><rect x="1.5" y="1.5" width="12.5" height="12.5" fill="#DDB852" /><rect x="16" y="1.5" width="12.5" height="12.5" fill="#D3AA44" />
              <rect x="1.5" y="16" width="12.5" height="12.5" fill="#D0A642" /><rect x="16" y="16" width="12.5" height="12.5" fill="#DBB650" />
            </pattern>
            <radialGradient id={`${id}g`}><stop offset="0" stopColor="#FFF6D8" stopOpacity={1} /><stop offset="0.5" stopColor="#FFE9A8" stopOpacity={0.6} /><stop offset="1" stopColor="#FFE9A8" stopOpacity={0} /></radialGradient>
          </defs>
          {/* smooth icon-gold sky, soft rays, and terraced icon mountains on both sides (as in the Resurrection icon) */}
          <defs>
            <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#C99A3A" /><stop offset="0.45" stopColor="#E8C46E" /><stop offset="0.75" stopColor="#F6E2AE" /><stop offset="1" stopColor="#F2D898" /></linearGradient>
          </defs>
          <rect x={-200} y={-200} width={1480} height={2400} fill={`url(#${id}sky)`} />
          <LightRays x={540} y={1150} opacity={0.45} t={t} color="#FFF6D8" spread={1.4} />
          {Array.from({length: 26}).map((_, i) => <circle key={`gs${i}`} cx={random(`gx${i}`) * 1080} cy={150 + random(`gy${i}`) * 700} r={1.5 + random(`gr${i}`) * 2.5} fill="#FFF8E0" opacity={0.3 + 0.5 * Math.abs(Math.sin(t * 1.5 + i))} />)}
          {[-1, 1].map((sd) => (
            <g key={`mt${sd}`} transform={sd > 0 ? 'translate(1080 0) scale(-1 1)' : ''}>
              {[[-200, 70, 610, 200], [-200, 150, 740, 210], [-200, 210, 880, 220], [-200, 250, 1030, 240]].map(([x0, x1, y0, h], k) => (
                <g key={k}>
                  <path d={`M ${x0} ${y0} L ${x1} ${y0} L ${x1 + 46} ${y0 + h} L ${x0} ${y0 + h} Z`} fill={k % 2 ? '#A88C62' : '#B09468'} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
                  <path d={`M ${x1 - 70} ${y0} L ${x1} ${y0} L ${x1 + 46} ${y0 + h} L ${x1 - 24} ${y0 + h} Z`} fill="#7E6646" opacity={0.55} />
                  <path d={`M ${x0} ${y0} L ${x1} ${y0} L ${x1 + 6} ${y0 + 18} L ${x0} ${y0 + 18} Z`} fill="#F2E2B0" />
                  <path d={`M ${x0} ${y0} L ${x1} ${y0}`} stroke={INK} strokeWidth={5} />
                  {[0.3, 0.6].map((u) => <path key={u} d={`M ${x0 + (x1 - x0) * u + 60} ${y0 + 40} l 18 30 l -8 26`} fill="none" stroke={INK} strokeOpacity={0.25} strokeWidth={3} />)}
                </g>
              ))}
            </g>
          ))}
          <path d="M -200 1250 Q -60 1030 160 1060 Q 300 900 540 920 Q 780 900 920 1060 Q 1140 1030 1280 1250 L 1280 2400 L -200 2400 Z" fill="#6E5A44" stroke={INK} strokeWidth={8} />
          <path d="M 40 2400 L 60 1400 Q 140 1150 540 1120 Q 940 1150 1020 1400 L 1040 2400 Z" fill="#120C0A" />
          <circle cx={540} cy={1180} r={560} fill={`url(#${id}g)`} />
          <defs><clipPath id={`${id}tc`}><rect x={-200} y={-400} width={1480} height={1972} /></clipPath></defs>
          <SarcophagusBack x={186} y={1400} s={0.9} lidSide={-1} />
          <SarcophagusBack x={894} y={1400} s={0.9} lidSide={1} />
          <g clipPath={`url(#${id}tc)`}>
          <Person look={ADAM} x={186} y={lin(1935, 1515, rise)} scale={0.75} t={t} seed={11} hideBelow lookX={0.7} lookY={-0.3}
            expressions={[[start - 1, 'awe'], [tRaise + 1.0, 'relief']]} poses={[[start - 1, 'idle'], [tRaise - 0.3, 'reach']]} />
          <Person look={EVE} flip x={894} y={lin(1935, 1515, rise)} scale={0.75} t={t} seed={12} hideBelow lookX={-0.7} lookY={-0.3}
            expressions={[[start - 1, 'awe'], [tRaise + 1.0, 'relief']]} poses={[[start - 1, 'idle'], [tRaise - 0.3, 'reach']]} />
          </g>
          <SarcophagusFront x={186} y={1390} s={0.9} />
          <SarcophagusFront x={894} y={1390} s={0.9} />
          <BrokenDoors x={540} y={1590} s={0.95} shake={shake} />
          {t > tGates && t < tGates + 0.8 && Array.from({length: 10}).map((_, i) => {
            const life = (t - tGates) / 0.8;
            return <rect key={i} x={540 + (random(`sp${i}`) - 0.5) * 300 * (1 + life * 2)} y={1560 - life * 200 + life * life * 260} width={18} height={6} fill="#7A5230" opacity={1 - life} transform={`rotate(${i * 40})`} />;
          })}
          {items.map((it, i) => {
            const x = lin(it.x0, it.x1, scatter), y = lin(it.y0, it.y1, scatter) - Math.sin(scatter * Math.PI) * 120;
            const r = it.r * scatter;
            return it.kind === 0 ? <Key key={i} x={x} y={y} r={r} /> : it.kind === 1 ? <Lock key={i} x={x} y={y} r={r} /> : <ChainBit key={i} x={x} y={y} r={r} />;
          })}
          <Person look={CHRIST} x={540} y={1530} scale={0.9} t={t} seed={9}
            expressions={[[start - 1, 'peaceful'], [tRaise, 'gentle']]} poses={[[start - 1, 'idle'], [tRaise - 0.3, 'outstretch']]} />
        </Shot></Stage>
      </Camera>
    </AbsoluteFill>
  );
};

/* ======================= 6. Pascha: like Jonah from the whale, You arose (48–57 s) ======================= */
export const J6: React.FC<SceneProps> = ({tl, from, start, end}) => {
  const t = useT(from);
  const id = uidOf();
  const tJW = tl.at('like Jonah from');
  const tTomb = tl.at('You arose');
  const tRisen = tl.at('Christ is risen');
  const vShore = ramp(t, tJW - 1.1, tJW - 0.75);
  const vTomb = ramp(t, tTomb - 0.4, tTomb - 0.05);
  // the whale opens wide, Jonah shoots out flailing, does a flip and lands on the beach; the whale winks and spouts
  const tOut = tJW - 0.05, tLand = tOut + 0.62;
  const spit = ramp(t, tOut, tLand, (x) => x);
  const mouth = 1.4 * (ramp(t, tJW - 0.5, tOut) - ramp(t, tOut + 0.25, tOut + 0.6));
  const landed = t >= tLand;
  const bounce = landed ? Math.abs(Math.sin(Math.min(1, (t - tLand) / 0.35) * Math.PI)) * 40 * (1 - Math.min(1, (t - tLand) / 0.35)) : 0;
  // he comes out of the open mouth (small, as if from inside) and grows to full size as he flies toward us
  const jx = landed ? 210 : lin(480, 210, spit);
  const jy = landed ? 1700 - bounce : lin(1350 + 0.25 * 330, 1700, spit) - Math.sin(spit * Math.PI) * 420;
  const js = 0.62 * lin(0.4, 1, spit / 0.45);
  const jrot = landed ? 0 : -360 * spit;
  const wink = ramp(t, tLand + 0.1, tLand + 0.2) - ramp(t, tLand + 0.45, tLand + 0.55);
  const spout = ramp(t, tLand + 0.05, tLand + 0.9, (x) => x);
  const bloom = ramp(t, tRisen - 0.2, tRisen + 0.8);
  const crabX = 760 + Math.sin(t * 1.3) * 90;
  return (
    <AbsoluteFill>
      <View o={1 - vShore}><PaschaNight t={t} p={(t - start) / 4 + 0.4} /></View>
      <View o={vShore * (1 - vTomb)}>
        <Camera p={(t - tJW + 1) / 3} zoom={[1.0, 1.04]}>
          <Stage><Shot t={t} keys={[[tJW - 1.1, 540, 1200, 1.0], [tLand - 0.3, 540, 1200, 1.0], [tLand + 0.2, 420, 1330, 1.3], [tTomb, 420, 1330, 1.3]]}>
            <Sky top="#F2A86A" mid="#F7CE96" bottom="#FCE6BE" horizon={1100} />
            <Sun x={760} y={1020} r={70} />
            <Cloud x={250} y={420} s={1.1} color="#FFF4E0" light="#fff" seed={4} drift={t * 5} />
            <Birds t={t + 20} y={380} n={4} seed={7} dir={-1} />
            <SeaBands t={t} horizon={1100} rows={7} calm={0.6} sunX={760} colors={['#E6B48A', '#2E6E99']} />
            {/* the great fish, lying in the shallows */}
            <GreatFish x={860} y={1290} s={1.12} t={t} mouth={mouth} rot={-4} wink={wink} spout={spout} />
            {/* shallow water over its belly */}
            <path d={`M 300 ${1420 + Math.sin(t * 1.8) * 6} Q 700 ${1400 + Math.sin(t * 2.1) * 8} 1280 ${1415} L 1280 2400 L 300 2400 Z`} fill="#3E86A8" opacity={0.85} />
            <path d={`M 300 ${1420 + Math.sin(t * 1.8) * 6} Q 700 ${1400 + Math.sin(t * 2.1) * 8} 1280 ${1415}`} fill="none" stroke="#F2FAFC" strokeWidth={7} strokeLinecap="round" opacity={0.8} />
            {/* the beach */}
            <path d="M -200 1390 Q 260 1380 460 1470 Q 700 1590 1280 1640 L 1280 2400 L -200 2400 Z" fill="#E2C48E" />
            <path d={`M -200 1390 Q 260 ${1380 + Math.sin(t * 1.5) * 6} 460 1470 Q 700 ${1590 + Math.sin(t * 1.5 + 1) * 6} 1280 1640`} fill="none" stroke="#fff" strokeWidth={12} opacity={0.75} />
            <path d="M -200 1430 Q 260 1420 460 1510 Q 700 1630 1280 1680" fill="none" stroke="#C9A870" strokeWidth={6} opacity={0.6} />
            <PalmTree x={70} y={1470} s={0.9} t={t} seed={2} />
            <Rock x={960} y={1830} s={1} color="#B09A78" />
            {/* a crab scuttling sideways (that is how crabs walk) */}
            <g transform={`translate(${crabX} 1790) scale(1.6)`}>
              {[-1, 1].map((sd) => [0, 1, 2].map((k) => <path key={`${sd}${k}`} d={`M ${sd * 18} ${-6 + k * 6} l ${sd * 22} ${Math.sin(t * 18 + k * 2 + sd) * 6 + 6} l ${sd * 8} 12`} fill="none" stroke="#8A2A1A" strokeWidth={5} strokeLinecap="round" />))}
              <ellipse cx={0} cy={0} rx={30} ry={18} fill="#C2452A" stroke={INK} strokeWidth={5} />
              <circle cx={-28} cy={-22} r={9} fill="#C2452A" stroke={INK} strokeWidth={4} /><circle cx={28} cy={-22} r={9} fill="#C2452A" stroke={INK} strokeWidth={4} />
              <line x1={-8} y1={-16} x2={-10} y2={-30} stroke={INK} strokeWidth={4} /><line x1={8} y1={-16} x2={10} y2={-30} stroke={INK} strokeWidth={4} />
              <circle cx={-10} cy={-32} r={5} fill={INK} /><circle cx={10} cy={-32} r={5} fill={INK} />
            </g>
            {/* sand puff where Jonah lands */}
            {t > tLand && t < tLand + 0.7 && Array.from({length: 8}).map((_, i) => {
              const life = (t - tLand) / 0.7;
              return <circle key={i} cx={210 + (i - 3.5) * 26 * (1 + life * 2)} cy={1700 - life * 40 - (i % 2) * 14} r={12 + life * 16} fill="#EAD6A8" opacity={0.8 * (1 - life)} />;
            })}
            {t > tOut && (
              <g transform={`rotate(${jrot} ${jx} ${jy - js * 330}) translate(${jx} ${jy}) scale(${js / 0.62}) translate(${-jx} ${-jy})`}>
                <Person look={JONAH} x={jx} y={jy} scale={0.62} t={t} seed={8} lookY={-0.3} lookX={landed ? 0.6 : 0}
                  expressions={[[start - 1, 'surprised'], [tLand + 0.35, 'relief']]} poses={[[start - 1, 'armsUp'], [tLand + 0.3, 'orans']]} />
                {/* a strand of seaweed stuck on his head */}
                <path d={`M ${jx - 40} ${jy - 0.62 * 700} Q ${jx + 10} ${jy - 0.62 * 740} ${jx + 50} ${jy - 0.62 * 690} Q ${jx + 90} ${jy - 0.62 * 600} ${jx + 76 + Math.sin(t * 4) * 6} ${jy - 0.62 * 470}`} fill="none" stroke="#3E7A3A" strokeWidth={13} strokeLinecap="round" />
                <path d={`M ${jx - 40} ${jy - 0.62 * 700} Q ${jx + 10} ${jy - 0.62 * 740} ${jx + 50} ${jy - 0.62 * 690}`} fill="none" stroke="#6AA85A" strokeWidth={4} strokeLinecap="round" />
                {[0.25, 0.5, 0.75, 0.95].map((u, k) => {
                  const lx = jx + 50 + (26 + Math.sin(t * 4) * 6 * u) * Math.sin(u * 2.4), ly = jy - 0.62 * (690 - 220 * u);
                  return <ellipse key={k} cx={lx + 10} cy={ly} rx={13} ry={7} fill="#4E8A44" stroke={INK} strokeWidth={2.5} transform={`rotate(${30 + k * 15} ${lx + 10} ${ly})`} />;
                })}
              </g>
            )}
          </Shot></Stage>
        </Camera>
      </View>
      <View o={vTomb}>
        <Camera p={(t - tTomb) / 4} zoom={[1.0, 1.06]}>
          <Stage><Shot t={t} keys={[[tTomb, 540, 1100, 1], [tRisen - 0.5, 540, 1100, 1], [tRisen + 1.2, 560, 1300, 1.35]]}>
            <Sky top="#7EA8D8" mid="#F2CFA0" bottom="#FCE6BE" horizon={1150} />
            <Sun x={300} y={1040} r={60} />
            <Birds t={t} y={420} n={3} seed={5} />
            <Hills y={1180} amp={60} color="#A8B89A" shade="#8E9E80" seed={9} />
            <rect x={-200} y={1300} width={1480} height={900} fill="#8FA866" />
            {/* rock-cut tomb in the garden; the round stone rolled away */}
            <path d="M 230 1420 Q 210 980 380 820 Q 560 700 1280 720 L 1280 1420 Z" fill="#A8987C" stroke={INK} strokeWidth={9} />
            <path d="M 380 820 Q 560 700 1280 720 L 1280 790 Q 600 770 420 880 Z" fill="#7E9858" />
            {[[330, 980], [760, 900], [980, 1060], [880, 1250], [320, 1240], [1080, 900]].map(([cx, cy], i) => <path key={i} d={`M ${cx} ${cy} l 20 18 l -6 24 m 6 -24 l 22 -6`} fill="none" stroke={INK} strokeOpacity={0.3} strokeWidth={4} strokeLinecap="round" />)}
            {[[560, 950, 90], [900, 1150, 70], [360, 1100, 60]].map(([cx, cy, r], i) => <ellipse key={`s${i}`} cx={cx} cy={cy} rx={r} ry={r * 0.45} fill="#000" opacity={0.08} />)}
            <Bush x={460} y={830} s={0.7} t={t} seed={9} color="#6E8A4A" />
            <Bush x={780} y={760} s={0.6} t={t} seed={10} color="#6E8A4A" />
            <defs><radialGradient id={`${id}t`}><stop offset="0" stopColor="#FFF6D0" /><stop offset="1" stopColor="#FFD98A" /></radialGradient></defs>
            <path d="M 470 1420 L 470 1150 Q 560 1060 650 1150 L 650 1420 Z" fill={`url(#${id}t)`} stroke={INK} strokeWidth={9} />
            {/* inside: the stone bench with the linen cloths lying there, the face cloth folded by itself (John 20:5-7) */}
            <rect x={480} y={1350} width={160} height={70} fill="#C9B48E" stroke={INK} strokeWidth={5} />
            <path d="M 488 1350 Q 530 1326 580 1340 Q 610 1330 632 1350 Z" fill="#FBF8F0" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            <path d="M 500 1346 Q 540 1334 570 1344" fill="none" stroke="#D8CFBE" strokeWidth={3} />
            <rect x={596} y={1318} width={34} height={20} rx={4} fill="#FBF8F0" stroke={INK} strokeWidth={4} />
            <LightRays x={560} y={1250} opacity={0.6 + 0.4 * bloom} t={t} color="#FFF1C2" spread={1.3} />
            <circle cx={800} cy={1310} r={120} fill="#9C9078" stroke={INK} strokeWidth={9} />
            <circle cx={800} cy={1310} r={70} fill="none" stroke="#7A6E5A" strokeWidth={6} />
            <OliveTree x={110} y={1420} s={0.9} t={t} seed={6} />
            {[200, 380, 700, 900].map((fx, i) => <Bush key={fx} x={fx} y={1500 + (i % 2) * 60} s={0.8} t={t} seed={i + 2} color="#6E8A4A" />)}
            {Array.from({length: 14}).map((_, i) => <circle key={i} cx={random(`fl${i}`) * 1080} cy={1480 + random(`fm${i}`) * 400} r={8} fill={i % 2 ? '#F2E6C8' : '#E8A0A8'} stroke={INK} strokeWidth={2} />)}
            <DustMotes t={t} x0={420} x1={700} y0={900} y1={1420} n={30} o={0.6 + 0.4 * bloom} />
            <rect x={-200} y={-200} width={1480} height={2400} fill="#FFF4D0" opacity={0.25 * bloom} style={{mixBlendMode: 'screen'}} />
          </Shot></Stage>
        </Camera>
      </View>
    </AbsoluteFill>
  );
};
