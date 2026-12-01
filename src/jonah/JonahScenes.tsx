import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {C, DAY_SKY} from '../theme';
import {ramp} from '../lib/anim';
import {Camera, Stage} from '../components/Look';
import {Cloud, LightRays, Sky, uidOf} from '../props/Nature';
import {SeaBands, Sun} from '../props/Sea';
import {Birds, Bush, DustMotes, Hills, OliveTree, RainSplashes, Rock} from '../props/Scenery';
import {Person} from '../characters/Person';
import {CHRIST, ISRAELITE_MAN, ISRAELITE_WOMAN, ISRAELITE_YOUTH, NEOPHYTE, WOMAN_4C} from '../characters/cast';
import {ChurchFront, Lightning, Rain} from '../ark/ArkProps';
import {Lamplit} from '../ark/Signature';
import {SceneProps, useT} from '../scenes/common';
import {ADAM, BrokenDoors, Candle, ChainBit, EVE, GreatFish, JONAH, Key, Lock, SAILOR, SAILOR2, SarcophagusBack, SarcophagusFront, Ship} from './JonahProps';

const INK = C.ink;
const lin = (a: number, b: number, p: number) => a + (b - a) * Math.min(1, Math.max(0, p));
const View: React.FC<{o: number; children: React.ReactNode}> = ({o, children}) => (o <= 0.001 ? null : <AbsoluteFill style={{opacity: Math.min(1, o)}}>{children}</AbsoluteFill>);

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
      {children}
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
const WaveFront: React.FC<{t: number; y: number; color: string}> = ({t, y, color}) => {
  const pts: string[] = [];
  for (let x = -200; x <= 1280; x += 20) pts.push(`${x} ${(y + Math.sin(x / 70 + t * 3) * 14 + Math.sin(x / 33 - t * 2) * 6).toFixed(1)}`);
  return (
    <g>
      <path d={`M ${pts.join(' L ')} L 1280 2400 L -200 2400 Z`} fill={color} />
      <path d={`M ${pts.join(' L ')}`} fill="none" stroke="#E8F2F5" strokeWidth={10} strokeLinecap="round" opacity={0.85} strokeDasharray="70 40" strokeDashoffset={-t * 60} />
    </g>
  );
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
  const fly = ramp(t, tThrown, tThrown + 0.9, (x) => x);
  const inWater = t > tThrown + 0.9;
  const jx = inWater ? 330 : lin(470, 330, fly);
  const jy = inWater ? 1440 + Math.sin(t * 2.4) * 8 : 1080 - Math.sin(fly * Math.PI) * 160 + fly * 360;
  const rise = ramp(t, tSw - 0.95, tSw - 0.15) - ramp(t, tSw + 0.7, tSw + 1.5);
  const mouth = ramp(t, tSw - 0.6, tSw - 0.2) - ramp(t, tSw + 0.15, tSw + 0.5);
  const jonahGone = ramp(t, tSw + 0.1, tSw + 0.35);
  return (
    <AbsoluteFill>
      <View o={1 - vIn}>
        <Camera p={(t - start) / 6} zoom={[1.0, 1.05]} shake={t > tSw - 0.2 && t < tSw + 0.6 ? 3 : 0} t={t}>
          <Stage>
            <Sky top="#141C2E" mid="#2C3850" bottom="#56667E" horizon={1150} />
            {[[220, 300, 1.8], [800, 240, 2.0], [520, 520, 1.5]].map(([cx, cy, cs], i) => (
              <g key={i} transform={`translate(${(cx as number) + Math.sin(t * 0.4 + i) * 20} ${cy}) scale(${cs})`}>
                {[-120, -50, 20, 90, 150].map((dx, k) => <circle key={k} cx={dx} cy={Math.sin(k * 2) * 20} r={60 + (k % 3) * 14} fill="#232C40" />)}
              </g>
            ))}
            <Lightning t={t} times={[start + 0.6, tSw - 0.3]} x={880} />
            <SeaBands t={t} horizon={1150} rows={8} dark={0.6} colors={['#4E6A84', '#0E2A44']} glitter={0} />
            <Ship x={640} y={1210} s={0.78} t={t} rock={rock}>
              <Person look={SAILOR} x={110} y={-30} scale={0.62} t={t} seed={4} expression="concern" pose="hold" hideBelow lookX={-0.6} />
              <Person look={SAILOR2} x={260} y={-30} scale={0.6} t={t} seed={5} expression="concern" pose="idle" hideBelow lookX={-0.6} />
              {t < tThrown && <Person look={JONAH} x={-150} y={-30} scale={0.64} t={t} seed={6} expression="concern" pose="idle" hideBelow lookX={-0.4} />}
            </Ship>
            {t >= tThrown && (
              <g opacity={1 - jonahGone}>
                <g transform={`rotate(${inWater ? 0 : -50 * Math.sin(fly * Math.PI)} ${jx} ${jy - 200})`}>
                  <Person look={JONAH} x={jx} y={jy} scale={0.5} t={t} seed={6} expression="concern" pose={inWater ? 'orans' : 'armsUp'} hideBelow lookY={-0.6} />
                </g>
              </g>
            )}
            {rise > 0.01 && <GreatFish x={463} y={lin(1900, 1500, rise)} s={0.62} t={t} mouth={mouth} rot={60} />}
            <WaveFront t={t} y={1450} color="#163A58" />
            {t > tThrown + 0.85 && t < tThrown + 1.6 && Array.from({length: 12}).map((_, i) => {
              const life = (t - tThrown - 0.85) / 0.75;
              const a = (i / 12) * Math.PI;
              return <circle key={i} cx={330 + Math.cos(a) * 140 * life} cy={1440 - Math.sin(a) * 160 * life + life * life * 120} r={12 * (1 - life) + 3} fill="#fff" opacity={1 - life} />;
            })}
            <Rain t={t} o={0.8} />
            <RainSplashes t={t} y0={1180} y1={1900} n={24} o={0.8} />
          </Stage>
        </Camera>
      </View>
      <View o={vIn}>
        <Camera p={(t - tDark) / 5} zoom={[1.0, 1.07]}>
          <Stage>
            <FishInterior t={t} />
            <Person look={JONAH} x={540} y={1660} scale={0.92} t={t} seed={7} hideBelow lookY={lin(0, -0.8, ramp(t, tPray - 0.4, tPray + 0.4))}
              expressions={[[start - 1, 'concern'], [tPray, 'awe'], [tCried + 0.3, 'peaceful']]} poses={[[start - 1, 'idle'], [tPray - 0.2, 'orans']]} />
            <path d={`M -200 1520 Q 540 ${1500 + Math.sin(t * 1.5) * 8} 1280 1520 L 1280 2400 L -200 2400 Z`} fill="#3A1A1A" opacity={0.92} />
            <path d={`M 300 1528 Q 540 ${1516 + Math.sin(t * 1.5) * 6} 780 1528`} fill="none" stroke="#C98A6A" strokeWidth={6} opacity={0.6} />
            <Lamplit lights={[{x: 540, y: 600, r: 700}]} darkness={0.35} warmth={0.2} />
          </Stage>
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
          <Stage>
            <Sky top={DAY_SKY.top} mid={DAY_SKY.mid} bottom={DAY_SKY.bottom} horizon={1060} />
            <Sun x={860} y={330} r={52} />
            <Cloud x={260} y={360} s={1.3} color="#fff" light="#fff" seed={3} drift={t * 4} />
            <Birds t={t} y={460} n={3} seed={2} />
            <Hills y={1060} amp={50} color="#A8B89A" shade="#8E9E80" seed={8} />
            <SeaBands t={t} horizon={1060} rows={6} calm={0.6} sunX={860} />
            {jump > 0 && jump < 1 && <GreatFish x={lin(880, 680, jump)} y={1180 - Math.sin(jump * Math.PI) * 130} s={0.16} t={t} rot={lin(40, -40, jump)} />}
            {jump > 0 && jump < 0.5 && <ellipse cx={880} cy={1190} rx={20 + 90 * jump} ry={8 + 10 * jump} fill="none" stroke="#fff" strokeWidth={4} opacity={1 - jump * 2} />}
            {jump > 0.85 && <ellipse cx={680} cy={1190} rx={20 + 80 * (jump - 0.85) * 6} ry={10} fill="none" stroke="#fff" strokeWidth={5} opacity={Math.max(0, 1 - (jump - 0.85) * 4)} />}
            {jump > 0.88 && jump < 1 && Array.from({length: 6}).map((_, i) => <circle key={i} cx={680 + (i - 2.5) * 14} cy={1180 - Math.sin(((jump - 0.88) / 0.12) * Math.PI) * (30 + (i % 3) * 14)} r={4} fill="#fff" />)}
            <path d="M -200 1300 Q 300 1220 700 1290 Q 950 1330 1280 1300 L 1280 2400 L -200 2400 Z" fill="#8FA866" />
            <path d="M -200 1360 Q 400 1300 1280 1380 L 1280 2400 L -200 2400 Z" fill="#7E9858" opacity={0.6} />
            <OliveTree x={90} y={1330} s={0.9} t={t} seed={1} />
            <Bush x={980} y={1500} s={1} t={t} seed={3} />
            <Person look={CHRIST} x={300} y={1620} scale={0.86} t={t} seed={9} turn={0.4} lookX={0.7}
              expressions={[[start - 1, 'peaceful'], [tAs, 'solemn']]} poses={[[start - 1, 'talking'], [tPoint, 'pointing']]} />
            {crowd.map((c, i) => <Person key={i} look={c.look} back x={c.x} y={c.y} scale={c.s} t={t} seed={c.seed} pose="idle" />)}
          </Stage>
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
  const tConq = tl.at('as its conqueror');
  const scroll = (t - start) * 140;
  const burst = ramp(t, tConq - 0.2, tConq + 0.6);
  const lightR = lin(300, 520, ramp(t, start, tConq)) + burst * 600;
  const wall = (side: -1 | 1, k: number) => {
    const pts: string[] = [];
    for (let i = -2; i <= 14; i++) {
      const y = ((i * 180 - scroll * k) % 2880 + 2880) % 2880 - 400;
      void y;
    }
    for (let i = 0; i <= 16; i++) {
      const y = -400 + i * 170;
      const jag = 60 + random(`wj${side}${k}${Math.floor((i * 170 + scroll * k) / 170)}`) * 120;
      pts.push(`${side < 0 ? jag + (k === 1 ? 40 : 0) : 1080 - jag - (k === 1 ? 40 : 0)} ${y - ((scroll * k) % 170)}`);
    }
    const edgeX = side < 0 ? -200 : 1280;
    return `M ${edgeX} -600 L ${pts.join(' L ')} L ${edgeX} 2600 Z`;
  };
  return (
    <AbsoluteFill>
      <Camera p={(t - start) / (end - start)} zoom={[1.0, 1.06]} shake={burst > 0 && burst < 1 ? 3 : 0} t={t}>
        <Stage>
          <defs>
            <linearGradient id={`${id}d`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1F2A44" /><stop offset="0.5" stopColor="#0E1220" /><stop offset="1" stopColor="#05070C" /></linearGradient>
            <radialGradient id={`${id}l`}><stop offset="0" stopColor="#FFF4CC" stopOpacity={0.95} /><stop offset="0.45" stopColor="#FFD98A" stopOpacity={0.45} /><stop offset="1" stopColor="#FFD98A" stopOpacity={0} /></radialGradient>
          </defs>
          <rect x={-200} y={-200} width={1480} height={2400} fill={`url(#${id}d)`} />
          {/* darkness drawing back from the light */}
          {Array.from({length: 8}).map((_, i) => {
            const a = (i / 8) * Math.PI * 2 + t * 0.2;
            const d = 380 + lightR * 0.5 + Math.sin(t + i) * 30;
            return <ellipse key={i} cx={540 + Math.cos(a) * d} cy={1150 + Math.sin(a) * d * 1.3} rx={220} ry={40} fill="#0A0612" opacity={0.35 * (1 - burst)} transform={`rotate(${(a * 180) / Math.PI} ${540 + Math.cos(a) * d} ${1150 + Math.sin(a) * d * 1.3})`} />;
          })}
          <circle cx={540} cy={1150} r={lightR} fill={`url(#${id}l)`} />
          {burst > 0 && <LightRays x={540} y={1050} opacity={burst} t={t} color="#FFF1C2" spread={1.6} />}
          <path d={wall(-1, 0.6)} fill="#1E1A22" opacity={0.8} />
          <path d={wall(1, 0.6)} fill="#1E1A22" opacity={0.8} />
          <path d={wall(-1, 1)} fill={burst > 0.3 ? '#4A3E36' : '#2A2228'} stroke={INK} strokeWidth={6} />
          <path d={wall(1, 1)} fill={burst > 0.3 ? '#4A3E36' : '#2A2228'} stroke={INK} strokeWidth={6} />
          {/* broken chains falling away: "not as a prisoner" */}
          {t > tNot && Array.from({length: 6}).map((_, i) => {
            const life = ramp(t, tNot + i * 0.12, tNot + 1.8 + i * 0.12, (x) => x);
            return <ChainBit key={i} x={300 + random(`cb${i}`) * 480} y={900 + life * 1100} r={life * 260 + i * 40} s={1.1} />;
          })}
          <Person look={CHRIST} x={540} y={1560 + Math.sin(t * 1.2) * 10} scale={0.92} t={t} seed={9}
            expressions={[[start - 1, 'peaceful'], [tNot, 'solemn'], [tConq + 0.2, 'gentle']]} poses={[[start - 1, 'idle'], [tConq - 0.1, 'outstretch']]} />
        </Stage>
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
        <Stage>
          <defs>
            <pattern id={`${id}m`} width="30" height="30" patternUnits="userSpaceOnUse">
              <rect width="30" height="30" fill="#D7B04A" /><rect x="1.5" y="1.5" width="12.5" height="12.5" fill="#DDB852" /><rect x="16" y="1.5" width="12.5" height="12.5" fill="#D3AA44" />
              <rect x="1.5" y="16" width="12.5" height="12.5" fill="#D0A642" /><rect x="16" y="16" width="12.5" height="12.5" fill="#DBB650" />
            </pattern>
            <radialGradient id={`${id}g`}><stop offset="0" stopColor="#FFF6D8" stopOpacity={1} /><stop offset="0.5" stopColor="#FFE9A8" stopOpacity={0.6} /><stop offset="1" stopColor="#FFE9A8" stopOpacity={0} /></radialGradient>
          </defs>
          {/* icon gold above, the dark mouth of Hades below */}
          <rect x={-200} y={-200} width={1480} height={2400} fill={`url(#${id}m)`} />
          <path d="M -200 1250 Q -60 1030 160 1060 Q 300 900 540 920 Q 780 900 920 1060 Q 1140 1030 1280 1250 L 1280 2400 L -200 2400 Z" fill="#6E5A44" stroke={INK} strokeWidth={8} />
          <path d="M 40 2400 L 60 1400 Q 140 1150 540 1120 Q 940 1150 1020 1400 L 1040 2400 Z" fill="#120C0A" />
          <circle cx={540} cy={1180} r={560} fill={`url(#${id}g)`} />
          <defs><clipPath id={`${id}tc`}><rect x={-200} y={-400} width={1480} height={2000} /></clipPath></defs>
          <SarcophagusBack x={152} y={1400} lidSide={-1} />
          <SarcophagusBack x={928} y={1400} lidSide={1} />
          <g clipPath={`url(#${id}tc)`}>
          <Person look={ADAM} x={152} y={lin(1935, 1515, rise)} scale={0.75} t={t} seed={11} hideBelow lookX={0.7} lookY={-0.3}
            expressions={[[start - 1, 'awe'], [tRaise + 1.0, 'relief']]} poses={[[start - 1, 'idle'], [tRaise - 0.3, 'reach']]} />
          <Person look={EVE} flip x={928} y={lin(1935, 1515, rise)} scale={0.75} t={t} seed={12} hideBelow lookX={-0.7} lookY={-0.3}
            expressions={[[start - 1, 'awe'], [tRaise + 1.0, 'relief']]} poses={[[start - 1, 'idle'], [tRaise - 0.3, 'reach']]} />
          </g>
          <SarcophagusFront x={152} y={1390} />
          <SarcophagusFront x={928} y={1390} />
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
        </Stage>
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
  const vShore = ramp(t, tJW - 0.6, tJW - 0.25);
  const vTomb = ramp(t, tTomb - 0.4, tTomb - 0.05);
  const spit = ramp(t, tJW - 0.2, tJW + 0.5, (x) => x);
  const mouth = ramp(t, tJW - 0.5, tJW - 0.2) - ramp(t, tJW + 0.6, tJW + 1.0);
  const landed = spit >= 1;
  const jx = lin(560, 400, spit);
  const jy = landed ? 1660 : 1290 - Math.sin(spit * Math.PI) * 140 + spit * 370;
  const bloom = ramp(t, tRisen - 0.2, tRisen + 0.8);
  return (
    <AbsoluteFill>
      <View o={1 - vShore}><PaschaNight t={t} p={(t - start) / 4 + 0.4} /></View>
      <View o={vShore * (1 - vTomb)}>
        <Camera p={(t - tJW) / 2} zoom={[1.0, 1.04]}>
          <Stage>
            <Sky top="#F2A86A" mid="#F7CE96" bottom="#FCE6BE" horizon={1100} />
            <Sun x={760} y={1020} r={70} />
            <SeaBands t={t} horizon={1100} rows={7} calm={0.6} sunX={760} colors={['#E6B48A', '#2E6E99']} />
            <GreatFish x={800} y={1290} s={0.6} t={t} mouth={mouth} rot={-6} />
            <path d="M -200 1380 Q 300 1330 700 1380 Q 900 1400 1280 1370 L 1280 2400 L -200 2400 Z" fill="#E2C48E" />
            <path d={`M -200 1380 Q 300 ${1330 + Math.sin(t * 1.5) * 8} 700 1380 Q 900 1400 1280 1370`} fill="none" stroke="#fff" strokeWidth={12} opacity={0.8} />
            <Rock x={140} y={1720} s={1} />
            <g transform={`rotate(${landed ? 0 : -60 * Math.sin(spit * Math.PI)} ${jx} ${jy - 200})`}>
              <Person look={JONAH} x={jx} y={jy} scale={0.66} t={t} seed={8} lookY={-0.5} lookX={0.3}
                expressions={[[start - 1, 'surprised'], [tJW + 0.8, 'relief']]} poses={[[start - 1, 'armsUp'], [tJW + 0.7, 'orans']]} />
            </g>
          </Stage>
        </Camera>
      </View>
      <View o={vTomb}>
        <Camera p={(t - tTomb) / 4} zoom={[1.0, 1.06]}>
          <Stage>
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
            <LightRays x={560} y={1250} opacity={0.6 + 0.4 * bloom} t={t} color="#FFF1C2" spread={1.3} />
            <circle cx={800} cy={1310} r={120} fill="#9C9078" stroke={INK} strokeWidth={9} />
            <circle cx={800} cy={1310} r={70} fill="none" stroke="#7A6E5A" strokeWidth={6} />
            <OliveTree x={110} y={1420} s={0.9} t={t} seed={6} />
            {[200, 380, 700, 900].map((fx, i) => <Bush key={fx} x={fx} y={1500 + (i % 2) * 60} s={0.8} t={t} seed={i + 2} color="#6E8A4A" />)}
            {Array.from({length: 14}).map((_, i) => <circle key={i} cx={random(`fl${i}`) * 1080} cy={1480 + random(`fm${i}`) * 400} r={8} fill={i % 2 ? '#F2E6C8' : '#E8A0A8'} stroke={INK} strokeWidth={2} />)}
            <DustMotes t={t} x0={420} x1={700} y0={900} y1={1420} n={30} o={0.6 + 0.4 * bloom} />
            <rect x={-200} y={-200} width={1480} height={2400} fill="#FFF4D0" opacity={0.25 * bloom} style={{mixBlendMode: 'screen'}} />
          </Stage>
        </Camera>
      </View>
    </AbsoluteFill>
  );
};
