/* FX LAB — test scenes for the FX kit (src/fx). Compositions: FXStorm, FXDawn, FXInterior, FXCity (1080x1920, 5 s each).
   Stills: npx remotion still FXStorm out/fx/storm.png --frame=31  (a lightning frame)  — see docs/FX_KIT.md. */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Shade} from '../god2/God2Scenes';
import {AshlarWall, Arch, Column, RoofTiles} from './Architecture';
import {mixc} from './noise';
import {CloudBank, Ridges, SKY, TimeSky} from './Sky';
import {FresnelWater, WaterReflection} from './Water';
import {Bloom, Embers, Fog, GroundFog, LightShafts, Lightning, LightningFlash, lightningLevel, Puddle, Rain, Smoke, Splashes, WetPillar} from './Weather';

const useT = () => { const f = useCurrentFrame(); const {fps} = useVideoConfig(); return f / fps; };
const Frame: React.FC<{children: React.ReactNode}> = ({children}) => (
  <AbsoluteFill style={{background: '#000'}}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>{children}</svg></AbsoluteFill>
);

/** A small lantern on a post (the scene's warm light). */
const Lantern: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => {
  const fl = 0.85 + 0.15 * Math.sin(t * 17) * Math.sin(t * 7.3);
  return (
    <g>
      <rect x={x - 5} y={y} width={10} height={300} fill="#1A140E" />
      <circle cx={x} cy={y - 18} r={90 * fl} fill="#FFB860" opacity={0.18} />
      <Bloom r={16} strength={1}><path d={`M ${x - 18} ${y - 4} L ${x + 18} ${y - 4} L ${x + 13} ${y - 40} L ${x - 13} ${y - 40} Z`} fill={`rgba(255,${190 + 30 * fl},110,1)`} stroke="#1A140E" strokeWidth={4} /></Bloom>
      <path d={`M ${x - 22} ${y - 40} L ${x + 22} ${y - 40} L ${x} ${y - 58} Z`} fill="#1A140E" />
    </g>
  );
};

/** The ruined wall + column used in the storm scene (drawn twice: once for real, once inside the puddle reflection). */
const Ruin: React.FC = () => (
  <g>
    <AshlarWall x={80} y={1010} w={640} h={330} style="herodian" course={66} col="#8A8070" light="right" seed="ruin" grime={0.5} />
    <Column x={830} yBase={1340} h={470} d={84} order="ionic" col="#9A9488" light="right" />
  </g>
);

export const FXStorm: React.FC = () => {
  const t = useT();
  const L1 = 0.9, L2 = 3.3;
  const lv = Math.max(lightningLevel(t, L1, 'b1'), lightningLevel(t, L2, 'b2'));
  const P = SKY.storm;
  return (
    <Frame>
      <TimeSky tod="storm" t={t} horizon={1060} />
      <rect x={0} y={0} width={1080} height={1060} fill="#E8EEFF" opacity={lv * 0.35} />
      <CloudBank tod="storm" t={t} y={330} n={6} s={1.7} wind={14} depth={0.2} seed="sc1" />
      <CloudBank tod="storm" t={t} y={520} n={6} s={1.1} wind={9} depth={0.5} seed="sc2" o={0.9} />
      <Lightning t={t} at={L1} x={300} yTop={300} yBottom={1020} seed="b1" />
      <Lightning t={t} at={L2} x={760} yTop={240} yBottom={990} seed="b2" width={4} />
      <Ridges y={1040} layers={3} amp={150} spacing={22} near="#2A333A" haze={mixc(P.horizon, '#E8EEFF', lv * 0.5)} sunX={540} kind="hills" seed="sr" />
      {/* ground */}
      <rect x={0} y={1300} width={1080} height={620} fill="#22282C" />
      <Rain t={t} amount={0.7} wind={12} layers={2} seed="rb" />
      <Ruin />
      <Lantern x={980} y={1060} t={t} />
      <Puddle d="M 40 1460 C 160 1400 520 1395 760 1430 C 1000 1460 1060 1560 900 1620 C 640 1700 220 1690 90 1620 C -20 1560 -20 1500 40 1460 Z" mirrorY={1340} t={t} seed="p1">
        <rect x={0} y={1040} width={1080} height={300} fill={P.horizon} />
        <Ruin />
        <Lantern x={980} y={1060} t={t} />
      </Puddle>
      <WetPillar x={980} y={1460} len={320} t={t} />
      <Splashes t={t} y0={1320} y1={1900} n={70} />
      <GroundFog top={1240} bottom={1420} col="#8A949C" o={0.35} />
      <Rain t={t} amount={1.2} wind={12} layers={4} seed="rf" light={{x: 980, y: 1020, r: 260}} />
      <Shade lights={[{x: 980, y: 1040, r: 420}]} dark={0.25} />
      <LightningFlash t={t} at={L1} seed="b1" />
      <LightningFlash t={t} at={L2} seed="b2" />
    </Frame>
  );
};

/** The hills reflected in the lake in the dawn scene. */
const DawnHills: React.FC = () => <Ridges y={1010} layers={4} amp={330} spacing={40} near="#3A4A3A" haze={SKY.dawn.horizon} sunX={700} kind="mountains" snowLine={0.22} seed="dh" />;

export const FXDawn: React.FC = () => {
  const t = useT();
  return (
    <Frame>
      <TimeSky tod="dawn" t={t} horizon={1130} sunX={700} sunY={1010} sunR={40} />
      <CloudBank tod="dawn" t={t} y={380} n={4} s={1.2} sunX={700} wind={8} depth={0.3} seed="dc1" />
      <CloudBank tod="dawn" t={t} y={700} n={5} s={0.7} sunX={700} wind={5} depth={0.7} seed="dc2" />
      <DawnHills />
      <Fog t={t} y={1080} h={120} n={7} col="#F4D8C8" o={0.45} speed={10} seed="df" />
      <FresnelWater t={t} tod="dawn" yH={1130} sunX={700} deep="#1A2A40" />
      <WaterReflection mirrorY={1130} t={t} y0={1130} y1={1600} o={0.4}><DawnHills /></WaterReflection>
      {/* near shore: dark reeds and rocks framing the bottom */}
      <path d="M -20 1700 C 200 1640 380 1660 560 1700 C 760 1740 900 1680 1100 1690 L 1100 1940 L -20 1940 Z" fill="#1E2420" />
      {Array.from({length: 46}).map((_, i) => { const x = i * 24 + (i % 3) * 5, hgt = 90 + (i * 37) % 80, sw = Math.sin(t * 1.4 + i * 0.6) * 8; return <path key={i} d={`M ${x} 1720 Q ${x + sw * 0.5} ${1720 - hgt / 2} ${x + sw} ${1720 - hgt}`} stroke="#2A3428" strokeWidth={5} fill="none" strokeLinecap="round" />; })}
    </Frame>
  );
};

export const FXInterior: React.FC = () => {
  const t = useT();
  return (
    <Frame>
      <AshlarWall x={0} y={0} w={1080} h={1500} style="herodian" course={78} col="#B8A888" light="left" seed="iw" grime={0.55} />
      {/* window: an arch with sky inside */}
      <g>
        <rect x={300} y={360} width={260} height={360} fill="#BFD6EA" />
        <path d="M 300 360 A 130 130 0 0 1 560 360 Z" fill="#CFE2F0" />
        <rect x={300} y={700} width={260} height={20} fill="#E8F2F8" />
      </g>
      <Arch cx={430} ySpring={360} span={260} thick={56} n={11} col="#C8B894" light="left" />
      <rect x={0} y={1500} width={1080} height={420} fill="#4A3E30" />
      <AshlarWall x={0} y={1500} w={1080} h={420} style="roman" course={105} col="#6A5C48" light="left" seed="fl" grime={0.2} />
      <Shade lights={[{x: 520, y: 900, r: 1100}]} dark={0.55} />
      <LightShafts t={t} x={300} y={300} w={260} h={420} dx={0.55} dy={1} len={1500} o={0.42} bars={1} />
      {/* clay lamp on a ledge with a thread of smoke */}
      <rect x={700} y={1180} width={260} height={30} fill="#3A2E22" stroke="#1A140E" strokeWidth={3} />
      <ellipse cx={830} cy={1170} rx={46} ry={14} fill="#8A4A26" stroke="#1A140E" strokeWidth={3} />
      <Smoke t={t} x={872} y={1140} height={700} col="#9A9490" o={0.22} wind={30} width={14} n={16} />
      <Bloom r={12}><ellipse cx={872} cy={1146} rx={7} ry={16} fill="#FFD27A" /></Bloom>
      <Embers t={t} x={872} y={1150} spread={8} height={200} n={6} wind={10} o={0.6} />
    </Frame>
  );
};

export const FXCity: React.FC = () => {
  const t = useT();
  return (
    <Frame>
      <TimeSky tod="golden" t={t} horizon={1150} sunX={180} sunY={760} sunR={44} />
      <CloudBank tod="golden" t={t} y={430} n={4} s={1} sunX={180} wind={6} depth={0.35} seed="gc" />
      <Ridges y={1120} layers={3} amp={170} spacing={40} near="#6A6A3E" haze={SKY.golden.horizon} sunX={180} kind="hills" seed="gr" />
      {/* side houses with Roman tiled roofs (the roof plane seen from the eave side) */}
      {[[-30, 1060], [800, 1090]].map(([hx, hy], k) => <g key={k}>
        <AshlarWall x={hx} y={hy + 110} w={310} h={420} style="rubble" course={48} col="#D8C49C" light="left" seed={`h${k}`} grime={0.25} />
        <RoofTiles x={hx - 20} y={hy} w={350} h={120} rows={4} col="#B4583A" light="left" seed={`rt${k}`} />
        <rect x={hx + 120} y={hy + 300} width={70} height={110} fill="#2A2018" stroke="#2A2018" strokeWidth={3} />
      </g>)}
      <g transform="translate(108 296) scale(0.8)">
      {/* the temple porch: wall behind, columns, entablature, tiled roof */}
      <AshlarWall x={120} y={760} w={840} h={720} style="roman" course={60} col="#E2D2B0" light="left" seed="cw" grime={0.3} />
      <rect x={430} y={1100} width={220} height={380} fill="#2A2018" />
      <Arch cx={540} ySpring={1100} span={220} thick={52} n={11} col="#E8D8B6" light="left" />
      {[200, 400, 680, 880].map((x, i) => <Column key={x} x={x} yBase={1480} h={720} d={88} order="corinthian" col="#EDE2C8" light="left" />)}
      <rect x={110} y={700} width={860} height={60} fill="#E6D8BA" stroke="#2A2018" strokeWidth={3} />
      <rect x={110} y={700} width={860} height={14} fill="#FFF2D8" opacity={0.6} />
      <path d="M 90 700 L 540 520 L 990 700 Z" fill="#DCCDAE" stroke="#2A2018" strokeWidth={4} />
      <path d="M 150 690 L 540 540 L 930 690 Z" fill="#C8B892" stroke="#2A2018" strokeWidth={2} />
      </g>
      {/* steps */}
      {[0, 1, 2, 3].map((k) => <rect key={k} x={80 - k * 26} y={1480 + k * 34} width={920 + k * 52} height={34} fill={mixc('#E2D2B0', '#B8A684', k / 4)} stroke="#2A2018" strokeWidth={2.5} />)}
      <rect x={0} y={1616} width={1080} height={304} fill="#8A7A56" />
      <AshlarWall x={0} y={1616} w={1080} h={304} style="rubble" course={70} col="#A8946C" light="left" seed="pv" grime={0.15} />
    </Frame>
  );
};
