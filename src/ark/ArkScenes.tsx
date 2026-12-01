import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {C, DAY_SKY} from '../theme';
import {ramp} from '../lib/anim';
import {Camera, Stage} from '../components/Look';
import {Cloud, LightRays, Sky} from '../props/Nature';
import {SeaBands, Sun} from '../props/Sea';
import {Baptistery, Font, Lamp} from '../props/Objects';
import {Person} from '../characters/Person';
import {AUGUSTINE, BISHOP, CHRIST, ISRAELITE_MAN, ISRAELITE_WOMAN, ISRAELITE_YOUTH, NEOPHYTE, PATRIARCH as NOAH} from '../characters/cast';
import {SceneProps, useT} from '../scenes/common';
import {Altar, Animal, AnimalKind, Ark, ChurchFront, Lightning, Rain, Streams} from './ArkProps';
import {IconCard, Lamplit} from './Signature';
import {Birds, Bush, DustMotes, Hills, OliveTree, PalmTree, RainSplashes, Rock, SandRipples} from '../props/Scenery';
import {PETER} from '../characters/cast';

const INK = C.ink;
const lin = (a: number, b: number, p: number) => a + (b - a) * Math.min(1, Math.max(0, p));

const Ground: React.FC<{y: number; c1?: string; c2?: string}> = ({y, c1 = '#D9B987', c2 = '#B8955E'}) => (
  <g>
    <defs>
      <linearGradient id={`gr${y}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c1} /><stop offset="1" stopColor={c2} /></linearGradient>
    </defs>
    <rect x={-200} y={y} width={1480} height={2000 - y} fill={`url(#gr${y})`} />
    {Array.from({length: 14}).map((_, i) => <ellipse key={i} cx={random(`gx${i}`) * 1080} cy={y + 60 + random(`gy${i}`) * (1800 - y)} rx={10 + random(`gr${i}`) * 26} ry={4 + random(`gq${i}`) * 8} fill="#8A6A3C" opacity={0.25} />)}
  </g>
);

/* ===== 1. Noah leads the animals into the ark (0–10.4) ===== */
export const A1: React.FC<SceneProps> = ({tl, from, start, end}) => {
  const t = useT(from);
  const p = (t - start) / (end - start);
  const tDoor = tl.at('single door');
  const glow = ramp(t, tDoor - 0.2, tDoor + 0.4) - ramp(t, tDoor + 1.3, tDoor + 2.4);
  // Genesis 6:15 — about 300 cubits long: the ark towers over Noah and the animals
  const kinds: {kind: AnimalKind; s: number; at: number}[] = [
    {kind: 'sheep', s: 1.0, at: 0.2}, {kind: 'lion', s: 0.95, at: 1.9}, {kind: 'giraffe', s: 0.6, at: 3.6}, {kind: 'elephant', s: 0.78, at: 5.3}, {kind: 'sheep', s: 1.0, at: 7.0},
  ];
  const DUR = 3.6;
  const pos = (u: number): [number, number] => {
    if (u < 0.45) return [lin(1330, 1010, u / 0.45), lin(1720, 1480, u / 0.45)];
    return [lin(1010, 600, (u - 0.45) / 0.55), lin(1480, 1206, (u - 0.45) / 0.55)];
  };
  return (
    <AbsoluteFill>
      <Camera p={p} zoom={[1.0, 1.06]} x={[0, -14]}>
        <Stage>
          <Sky top={DAY_SKY.top} mid={DAY_SKY.mid} bottom={DAY_SKY.bottom} horizon={1100} />
          <Sun x={860} y={300} r={56} />
          <Cloud x={260} y={420} s={1.5} color="#fff" light="#fff" seed={3} drift={t * 5} />
          <Cloud x={900} y={620} s={1.2} color="#fff" light="#fff" seed={4} drift={-t * 4} />
          <Birds t={t} y={380} n={4} seed={1} />
          {/* depth layers: far mountains move least, near dunes more */}
          <Hills y={1110} amp={80} color="#C9B39C" shade="#A8927C" seed={2} dx={p * 12} />
          <Hills y={1170} amp={42} color="#D8BA8A" shade="#B89A6A" seed={5} dx={p * 4} />
          <PalmTree x={1010} y={1180} s={0.48} t={t} seed={1} />
          <PalmTree x={1070} y={1196} s={0.58} t={t} seed={2} />
          <Ground y={1200} />
          <SandRipples y0={1260} y1={1900} seed={1} />
          <Ark x={380} y={1200} s={1.4} doorGlow={glow} />
          {/* ramp up to the single door */}
          <polygon points="500,1200 690,1200 1110,1470 905,1470" fill="#8B5A2B" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          {[0.2, 0.4, 0.6, 0.8].map((k) => <line key={k} x1={lin(500, 905, k)} y1={lin(1200, 1470, k)} x2={lin(690, 1110, k)} y2={lin(1200, 1470, k)} stroke={C.ink} strokeOpacity={0.4} strokeWidth={4} />)}
          {/* animals in pairs, spaced so they never overlap */}
          {kinds.flatMap((k, i) => [0, 1].map((j) => {
            const u = (t - start - k.at - j * 0.75) / DUR;
            if (u < 0 || u > 1) return null;
            const [ax, ay] = pos(u);
            return <Animal key={`${i}${j}`} kind={k.kind} x={ax} y={ay} s={k.s * (1 - 0.25 * u)} flip t={t} seed={i * 2 + j} opacity={u > 0.92 ? (1 - u) * 12 : 1} />;
          }))}
          <g transform={`translate(${-p * 26} 0)`}>
            <Bush x={1000} y={1640} s={1.1} t={t} seed={2} />
            <Rock x={960} y={1880} s={1.2} />
            <Bush x={330} y={1900} s={1.2} t={t} seed={5} />
          </g>
          <Person look={NOAH} x={150} y={1820} scale={0.78} t={t} seed={2} expressions={[[start - 1, 'peaceful'], [tl.at('two by two'), 'smile']]} poses={[[start - 1, 'idle']]} lookX={0.7} turn={0.45} />
        </Stage>
      </Camera>
    </AbsoluteFill>
  );
};

/* ===== 2. The Lord shuts the door; the flood rises (10.4–18.6) ===== */
export const A2: React.FC<SceneProps> = ({tl, from, start, end}) => {
  const t = useT(from);
  const p = (t - start) / (end - start);
  const tShut = tl.at('shut the door');
  const tRose = tl.at('flood rose');
  const tEight = tl.at('Eight souls');
  const tCarry = tl.at('carried safely');
  const close = Math.pow(ramp(t, tShut - 0.1, tShut + 0.55), 2);
  const slam = t > tShut + 0.5 && t < tShut + 0.95 ? Math.sin((t - tShut) * 70) * 5 * (1 - (t - tShut - 0.5) / 0.45) : 0;
  const storm = ramp(t, tShut + 1.0, tRose + 0.5);
  const calm = ramp(t, tCarry, tCarry + 1.6);
  const HX = 910; // door hinge x
  return (
    <AbsoluteFill>
      {/* A: the door closes on the family */}
      <AbsoluteFill style={{opacity: 1 - storm}}>
        <Camera p={p * 3} zoom={[1.0, 1.04]} shake={slam} t={t}>
          <Stage>
            <rect x={-200} y={-200} width={1480} height={2400} fill="#3A2616" />
            <defs>
              <linearGradient id="a2in" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8A5E32" /><stop offset="1" stopColor="#F2C46D" /></linearGradient>
              <clipPath id="a2door"><path d="M 170 1560 L 170 760 Q 540 380 910 760 L 910 1560 Z" /></clipPath>
            </defs>
            <path d="M 170 1560 L 170 760 Q 540 380 910 760 L 910 1560 Z" fill="url(#a2in)" stroke={INK} strokeWidth={14} />
            <g clipPath="url(#a2door)">
              {[260, 820].map((ax, i) => <Animal key={i} kind="sheep" x={ax} y={1380} s={0.5} t={t} seed={i} walking={false} />)}
              <Person look={ISRAELITE_WOMAN} x={380} y={1560} scale={0.82} t={t} seed={3} expressions={[[start - 1, 'solemn'], [tShut + 0.3, 'concern']]} lookX={0.3} lookY={-0.2} poses={[[start - 1, 'idle']]} />
              <Person look={ISRAELITE_YOUTH} x={550} y={1580} scale={0.78} t={t} seed={4} expressions={[[start - 1, 'solemn'], [tShut + 0.5, 'concern']]} lookX={0.4} lookY={-0.2} poses={[[start - 1, 'idle']]} />
              <Person look={NOAH} x={720} y={1560} scale={0.82} t={t} seed={5} expressions={[[start - 1, 'solemn'], [tShut + 0.2, 'awe']]} lookY={-0.7} poses={[[start - 1, 'idle']]} />
              {/* door leaf swinging shut from the right */}
              <g transform={`translate(${HX} 0) scale(${close} 1) translate(${-HX} 0)`}>
                <path d="M 170 1560 L 170 760 Q 540 380 910 760 L 910 1560 Z" fill="#7A5230" stroke={INK} strokeWidth={10} />
                {[250, 340, 430, 520, 610, 700, 790].map((lx) => <line key={lx} x1={lx} y1={1560} x2={lx} y2={lx < 540 ? 640 + (540 - lx) * 0.7 : 640 + (lx - 540) * 0.7} stroke={C.ink} strokeOpacity={0.5} strokeWidth={5} />)}
                <rect x={170} y={900} width={740} height={34} fill="#2E2218" stroke={INK} strokeWidth={5} /><rect x={170} y={1300} width={740} height={34} fill="#2E2218" stroke={INK} strokeWidth={5} />
                <circle cx={230} cy={1100} r={16} fill="#E0BE4A" stroke={INK} strokeWidth={5} />
              </g>
            </g>
          </Stage>
        </Camera>
      </AbsoluteFill>
      {/* B: the flood — the ark rides above the waters */}
      <AbsoluteFill style={{opacity: storm}}>
        <Camera p={(t - tShut) / 8} zoom={[1.04, 1.0]}>
          <Stage>
            <Sky top={`#${calm > 0.5 ? '4A6A8E' : '1E2A44'}`} mid="#3C4C6C" bottom="#8A97A8" horizon={1000} />
            {[[200, 300, 1.7], [820, 220, 1.9], [540, 480, 1.4], [980, 600, 1.2]].map(([cx, cy, cs], i) => (
              <g key={i} transform={`translate(${(cx as number) + Math.sin(t * 0.3 + i) * 20} ${cy}) scale(${cs})`} opacity={0.95 - calm * 0.3}>
                {[-120, -50, 20, 90, 150].map((dx, k) => <circle key={k} cx={dx} cy={Math.sin(k * 2) * 20} r={60 + (k % 3) * 14} fill={calm > 0.4 ? '#7C8AA0' : '#2B3446'} />)}
              </g>
            ))}
            {calm > 0.02 && <LightRays x={540} y={-60} opacity={calm * 0.9} t={t} />}
            <SeaBands t={t} horizon={1000} rows={10} dark={0.55 * (1 - calm * 0.6)} calm={0} colors={['#5E7A92', '#0E2A44']} glitter={0.2} />
            <RainSplashes t={t} y0={1020} y1={1900} n={30} o={0.9 * (1 - calm * 0.7)} />
            <Ark x={540} y={1120 + Math.sin(t * 1.3) * 16} s={0.82} rock={Math.sin(t * 0.9) * 2.6} doorClose={1} storm={1 - calm} />
            {[-1, 1].map((sd) => <path key={sd} d={`M ${540 + sd * 330} ${1128 + Math.sin(t * 1.3) * 16} q ${sd * 30} ${-28 - Math.max(0, Math.sin(t * 2.6 + sd)) * 30} ${sd * 70} 0`} fill="none" stroke="#F2F8FA" strokeWidth={12} strokeLinecap="round" opacity={0.8} />)}
            <ellipse cx={540} cy={1130 + Math.sin(t * 1.3) * 16} rx={420} ry={22} fill="#EAF2F4" opacity={0.45} />
            <Rain t={t} o={0.85 * (1 - calm * 0.7)} />
            <Lightning t={t} times={[tRose + 0.1, tEight + 0.9]} x={300} />
          </Stage>
        </Camera>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ===== 3. The door is Christ; the cross; blood and water (18.6–28.9) ===== */
export const A3: React.FC<SceneProps> = ({tl, from, start, end}) => {
  const t = useT(from);
  const p = (t - start) / (end - start);
  const tChrist = tl.at('door is Christ');
  const tPierced = tl.at('pierced');
  const tBlood = tl.at('blood and water');
  const cross = ramp(t, tPierced - 0.25, tPierced - 0.08); // quick, clean cut to the cross
  const spear = ramp(t, tPierced + 0.2, tBlood - 0.2);
  const christView = ramp(t, tChrist - 0.35, tChrist + 0.1);
  const tWalk0 = tl.at('baptism, which') - 0.5;
  const peterCard = 1 - ramp(t, tl.at('baptism, which') - 0.2, tl.at('baptism, which') + 0.25);
  const crowd = [
    {look: NEOPHYTE, x: 330, y: 1760, s: 0.62, seed: 1}, {look: ISRAELITE_MAN, x: 760, y: 1790, s: 0.62, seed: 2},
    {look: ISRAELITE_WOMAN, x: 220, y: 1840, s: 0.7, seed: 3}, {look: NEOPHYTE, x: 860, y: 1870, s: 0.7, seed: 4},
  ];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{opacity: 1 - cross}}>
        <Camera p={p * 2.2} zoom={[1.0, 1.08]} y={[0, -20]}>
          <Stage>
            <Sky top={DAY_SKY.top} mid={DAY_SKY.mid} bottom={DAY_SKY.bottom} horizon={1000} />
            <Cloud x={300} y={330} s={1.4} color="#fff" light="#fff" seed={6} drift={t * 4} />
            <Cloud x={860} y={450} s={1.1} color="#fff" light="#fff" seed={7} drift={-t * 3} />
            <Hills y={1430} amp={46} color="#B9C29A" shade="#98A27A" seed={7} dx={-p * 10} />
            <rect x={-200} y={1420} width={1480} height={700} fill="#C9BBA0" />
            {Array.from({length: 9}).map((_, i) => <line key={i} x1={-200} y1={1440 + i * 70} x2={1280} y2={1440 + i * 70} stroke="#9C8E74" strokeWidth={4} opacity={0.6} />)}
            <Birds t={t} y={260} n={3} seed={3} />
            <ChurchFront x={540} y={1430} s={1.1} glow={0.8 + 0.2 * ramp(t, tChrist - 0.3, tChrist + 0.8)} t={t} />
            <OliveTree x={60} y={1450} s={0.9} t={t} seed={1} />
            <OliveTree x={1030} y={1460} s={0.8} t={t} seed={2} />
            {crowd.map((c, i) => {
              // the faithful walk up toward the church, seen from behind, getting smaller as they go
              const w = ramp(t, tWalk0 + i * 0.12, tChrist + 0.2, (x) => x);
              return <Person key={i} look={c.look} back x={lin(c.x, 540 + (c.x - 540) * 0.55, w)} y={c.y - w * 180} scale={c.s * (1 - 0.24 * w)} t={t} seed={c.seed} walking={w > 0 && w < 0.99} />;
            })}
          </Stage>
        </Camera>
      </AbsoluteFill>
      {/* "And the door is Christ": Christ by Himself, in soft light */}
      <AbsoluteFill style={{opacity: christView * (1 - cross)}}>
        <Camera p={(t - tChrist + 0.4) / 3} zoom={[1.0, 1.05]}>
          <Stage>
            <defs>
              <linearGradient id="a3cs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E9D6A8" /><stop offset="0.6" stopColor="#F6E8C4" /><stop offset="1" stopColor="#D9C08A" /></linearGradient>
              <radialGradient id="a3cg"><stop offset="0" stopColor="#FFF6D8" stopOpacity={0.95} /><stop offset="1" stopColor="#FFF6D8" stopOpacity={0} /></radialGradient>
            </defs>
            <rect x={-200} y={-200} width={1480} height={2400} fill="url(#a3cs)" />
            <circle cx={540} cy={820} r={560} fill="url(#a3cg)" />
            <LightRays x={540} y={-80} opacity={0.5} t={t} color="#FFF1C2" />
            <Hills y={1520} amp={36} color="#C9B48A" shade="#AE9A70" seed={11} />
            <rect x={-200} y={1500} width={1480} height={600} fill="#BFA676" />
            <Person look={CHRIST} x={540} y={1640} scale={1.1} t={t} seed={9} expressions={[[start - 1, 'peaceful'], [tChrist + 0.5, 'gentle']]} poses={[[start - 1, 'idle']]} />
          </Stage>
        </Camera>
      </AbsoluteFill>
      <AbsoluteFill style={{opacity: cross}}>
        <Camera p={(t - tPierced) / 4} zoom={[1.0, 1.06]}>
          <Stage>
            <defs>
              <linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#35294E" /><stop offset="0.55" stopColor="#B5654A" /><stop offset="1" stopColor="#E9A55A" /></linearGradient>
              <radialGradient id="cglow"><stop offset="0" stopColor="#FFE2A0" stopOpacity={0.7} /><stop offset="1" stopColor="#FFE2A0" stopOpacity={0} /></radialGradient>
            </defs>
            <rect x={-200} y={-200} width={1480} height={2400} fill="url(#dusk)" />
            <circle cx={540} cy={900} r={420} fill="url(#cglow)" />
            <Hills y={1400} amp={60} color="#3A2A2A" seed={9} />
            <path d="M -200 1500 Q 300 1380 540 1420 Q 800 1360 1280 1480 L 1280 2000 L -200 2000 Z" fill="#2A1E18" />
            <rect x={510} y={620} width={60} height={800} fill="#6B4426" stroke={INK} strokeWidth={8} />
            <rect x={340} y={800} width={400} height={56} fill="#6B4426" stroke={INK} strokeWidth={8} />
            {/* soft light rising behind the cross as it is named */}
            <circle cx={540} cy={830} r={300} fill="url(#cglow)" opacity={0.9 * spear} />
            <Streams t={t} o={ramp(t, tBlood - 0.1, tBlood + 0.5)} x={540} y0={860} y1={1960} />
          </Stage>
        </Camera>
      </AbsoluteFill>
      <IconCard look={PETER} name="ST. PETER" sub="1 Peter 3:20–21" t={t} o={peterCard} pose="book" />
    </AbsoluteFill>
  );
};

/* ===== 4. The font: Augustine and the ark (28.9–36.3) ===== */
export const A4: React.FC<SceneProps> = ({tl, from, start, end}) => {
  const t = useT(from);
  const p = (t - start) / (end - start);
  const tAug = tl.at('St. Augustine');
  const tFont = tl.at('In the font');
  const tOld = tl.at('the old life');
  const tNew = tl.at('a new life');
  const sink = ramp(t, tOld, tOld + 1.5);
  const lift = ramp(t, tNew - 0.1, tNew + 1.2);
  const augCard = 1 - ramp(t, tFont - 0.6, tFont - 0.15);
  return (
    <AbsoluteFill>
      <Camera p={p} zoom={[1.0, 1.06]} y={[0, -20]}>
        <Stage>
          <Baptistery t={t} />
          <Streams t={t} o={ramp(t, start, start + 0.5) * (1 - ramp(t, tAug + 0.8, tAug + 1.8))} x={540} y0={-40} y1={1300} />
          <Font x={540} y={1330} t={t} rippleStart={start - 1} ripples={1 + 0.4 * ramp(t, tFont, tFont + 1)} />
          {/* the ark floats in the font */}
          <defs><clipPath id="a4water"><rect x={-200} y={-400} width={1480} height={1742} /></clipPath></defs>
          <g clipPath="url(#a4water)">
            <g transform={`translate(0 ${sink * (1 - lift) * 70 - lift * 26})`}>
              <Ark x={540} y={1332 + Math.sin(t * 1.6) * 5} s={0.19} rock={Math.sin(t * 1.1) * 3} doorClose={1} />
            </g>
          </g>
          {sink > 0.05 && <ellipse cx={540} cy={1340} rx={50 + sink * 60} ry={10 + sink * 6} fill="none" stroke="#E6F6FB" strokeWidth={5} opacity={0.9 * (1 - lift)} />}
          {/* a new life is lifted up */}
          {lift > 0 && (
            <g opacity={lift * (1 - ramp(t, end - 0.4, end))}>
              <rect x={480} y={640} width={120} height={700} fill="#FFE9A8" opacity={0.25} />
              {Array.from({length: 12}).map((_, i) => {
                const life = (t * 0.5 + random(`ls${i}`)) % 1;
                return <circle key={i} cx={500 + random(`lx${i}`) * 80} cy={1320 - life * 620} r={4 + random(`lr${i}`) * 5} fill="#FFF4C8" opacity={1 - life} />;
              })}
            </g>
          )}
          <Person look={AUGUSTINE} x={190} y={1800} scale={0.86} t={t} seed={7} expressions={[[start - 1, 'peaceful'], [tNew, 'smile']]} poses={[[start - 1, 'idle'], [tAug, 'pointing']]} lookX={0.6} />
          <DustMotes t={t} x0={430} x1={800} y0={520} y1={1500} n={30} />
          <Lamplit lights={[{x: 540, y: 600, r: 640}, {x: 200, y: 740, r: 300}, {x: 820, y: 740, r: 300}, {x: 540, y: 1330, r: 420}]} darkness={0.42} />
        </Stage>
      </Camera>
      <IconCard look={AUGUSTINE} name="ST. AUGUSTINE" sub="City of God 15.26" t={t} o={augCard} pose="book" />
    </AbsoluteFill>
  );
};

/* ===== 5. Born of water, fed at the altar; the door stays open (36.3–45.2) ===== */
export const A5: React.FC<SceneProps> = ({tl, from, start, end}) => {
  const t = useT(from);
  const tBorn = tl.at('Born of water');
  const tFed = tl.at('fed at the altar');
  const tLives = tl.at('this is how');
  const tOpen = tl.at('the door stays');
  const tWolf = tl.at('even to the wolf');
  const pan = ramp(t, tFed - 0.6, tFed + 1.4);
  const door = ramp(t, tOpen, tOpen + 0.9);
  const wolf = ramp(t, tWolf - 0.1, tWolf + 0.7);
  return (
    <AbsoluteFill>
      <Camera p={(t - start) / (end - start)} zoom={[1.02, 1.1]}>
        <Stage>
          <g transform={`translate(${-pan * 150} 0)`}>
            <Baptistery t={t} />
            {/* open door in the back wall, light beyond */}
            <path d="M 700 1180 L 700 700 Q 790 600 880 700 L 880 1180 Z" fill="#FFE2A0" opacity={0.2 + 0.7 * door} stroke={INK} strokeWidth={9} />
            <g transform={`translate(880 0) scale(${1 - door * 0.82} 1) translate(-880 0)`}>
              <path d="M 700 1180 L 700 700 Q 790 600 880 700 L 880 1180 Z" fill="#7A5230" stroke={INK} strokeWidth={9} />
              {[740, 790, 840].map((lx) => <line key={lx} x1={lx} y1={1180} x2={lx} y2={680} stroke={INK} strokeOpacity={0.4} strokeWidth={4} />)}
            </g>
            <Animal kind="wolf" x={800} y={1200} s={0.95} flip t={t} seed={3} walking={false} opacity={wolf} />
            <Font x={300} y={1400} t={t} s={0.85} rippleStart={start - 1} />
            <Altar x={930} y={1560} s={1.35} t={t} glow={ramp(t, tFed - 0.2, tFed + 0.8)} />
            <Person look={BISHOP} x={630} y={1740} scale={0.88} t={t} seed={5} expressions={[[start - 1, 'peaceful']]} poses={[[start - 1, 'baptize'], [tFed, 'blessing']]} lookX={t > tWolf ? 0.8 : 0.2} />
            {[0, 1].map((i) => <Person key={i} look={NEOPHYTE} x={lin(40 + i * 95, 190 + i * 110, ramp(t, tLives - 0.2, tLives + 2.0))} y={1840 + i * 40} scale={0.66} walking={t > tLives - 0.2 && t < tLives + 2.2} t={t} seed={10 + i} expressions={[[start - 1, 'peaceful'], [tLives + 0.3, 'smile'], [tWolf + 0.2, 'concern']]} lookY={-0.2} lookX={t > tWolf ? 0.8 : 0} />)}
            <Lamplit lights={[{x: 540, y: 600, r: 640}, {x: 200, y: 740, r: 300}, {x: 820, y: 740, r: 300}, {x: 790, y: 950, r: 360 * (0.4 + door)}, {x: 930, y: 1450, r: 360}]} darkness={0.4} />
          </g>
        </Stage>
      </Camera>
    </AbsoluteFill>
  );
};

/* ===== 6. The wolf becomes a lamb; the flock enters the church (45.2–56.45) ===== */
export const A6: React.FC<SceneProps> = ({tl, from, start, end}) => {
  const t = useT(from);
  const tIn = tl.at('Inside');
  const tLamb = tl.at('The wolf becomes');
  const tStorm = tl.at('While the storm');
  const tFlock = tl.at('the flock walks');
  const tArk = tl.at('The ark was never');
  const morph = ramp(t, tLamb + 0.2, tLamb + 1.3);
  const church = ramp(t, tFlock - 0.6, tFlock + 0.3);
  const rainO = ramp(t, tStorm - 0.3, tStorm + 0.5);
  const wx = lin(880, 640, ramp(t, tIn - 0.2, tIn + 1.4));
  const flock = Array.from({length: 8}).map((_, i) => ({x0: 120 + (i * 140) % 880, y0: 1880 + (i % 3) * 60, d: i * 0.18}));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{opacity: 1 - church}}>
        <Camera p={(t - start) / 6} zoom={[1.0, 1.06]}>
          <Stage>
            <defs>
              <linearGradient id="a6in" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4A3220" /><stop offset="1" stopColor="#8A5E32" /></linearGradient>
              <clipPath id="a6door"><path d="M 720 1500 L 720 520 Q 860 380 1000 520 L 1000 1500 Z" /></clipPath>
            </defs>
            <rect x={-200} y={-200} width={1480} height={2400} fill="url(#a6in)" />
            {Array.from({length: 12}).map((_, i) => <line key={i} x1={-200} y1={i * 170} x2={1280} y2={i * 170} stroke="#2A1A10" strokeWidth={6} opacity={0.5} />)}
            <rect x={-200} y={1500} width={1480} height={500} fill="#6B4426" />
            {/* the open door and the storm outside */}
            <path d="M 720 1500 L 720 520 Q 860 380 1000 520 L 1000 1500 Z" fill="#2B3446" stroke={INK} strokeWidth={10} />
            <g clipPath="url(#a6door)">
              <rect x={700} y={360} width={320} height={1160} fill="#3C4C6C" opacity={0.4 + 0.6 * rainO} />
              {[0, 1, 2].map((k) => <ellipse key={k} cx={760 + k * 110 + Math.sin(t * 0.6 + k) * 24} cy={520 + k * 70} rx={130} ry={50} fill="#222B3C" opacity={0.9 * rainO} />)}
              <Rain t={t} n={50} x0={700} x1={1020} y0={360} y1={1500} o={rainO} />
              <Lightning t={t} times={[tStorm + 0.4, tStorm + 1.6]} x={860} />
            </g>
            <Animal kind="elephant" x={600} y={1490} s={0.5} t={t} seed={4} walking={false} />
            <Animal kind="sheep" x={470} y={1500} s={0.58} flip t={t} seed={5} walking={false} />
            <Animal kind="giraffe" x={380} y={1500} s={0.42} t={t} seed={6} walking={false} />
            <rect x={-200} y={1380} width={900} height={22} fill="#5A3A20" stroke={INK} strokeWidth={4} />
            <rect x={-200} y={1440} width={900} height={22} fill="#5A3A20" stroke={INK} strokeWidth={4} />
            {[60, 260, 460, 660].map((px) => <rect key={px} x={px} y={1350} width={26} height={160} fill="#4A2E18" stroke={INK} strokeWidth={4} />)}
            <Lamp x={140} y={760} t={t} s={1.1} seed={1} />
            <Person look={NOAH} x={140} y={1780} scale={0.64} t={t} seed={5} expressions={[[start - 1, 'concern'], [tLamb + 0.3, 'awe'], [tLamb + 1.8, 'smile']]} poses={[[start - 1, 'idle']]} lookX={0.5} />
            <Person look={ISRAELITE_WOMAN} x={290} y={1795} scale={0.6} t={t} seed={6} expressions={[[start - 1, 'concern'], [tLamb + 0.3, 'awe'], [tLamb + 1.8, 'smile']]} lookX={0.5} />
            <Animal kind="wolf" x={wx} y={1700} s={1.5} flip t={t} seed={2} walking={t < tIn + 1.6} opacity={1 - morph} glow={ramp(t, tLamb, tLamb + 0.8)} />
            <Animal kind="sheep" x={wx} y={1700} s={1.5} flip t={t} seed={2} walking={false} opacity={morph} glow={ramp(t, tLamb + 0.2, tLamb + 1.0) * (1 - ramp(t, tLamb + 1.6, tLamb + 2.4))} />
            {morph > 0 && morph < 1 && <ellipse cx={wx} cy={1710} rx={230 + morph * 60} ry={36} fill="none" stroke="#FFE9A8" strokeWidth={10} opacity={0.8} />}
            <Lamplit lights={[{x: 140, y: 760, r: 420}, {x: 500, y: 1380, r: 340}, {x: wx, y: 1550, r: 300 + 200 * ramp(t, tLamb, tLamb + 0.8)}]} darkness={0.42} />
          </Stage>
        </Camera>
      </AbsoluteFill>
      <AbsoluteFill style={{opacity: church}}>
        <Camera p={(t - tFlock) / 5} zoom={[1.0, 1.08]}>
          <Stage>
            <Sky top="#4A6E9C" mid="#9DB6D2" bottom="#F0DDB4" horizon={1100} />
            <Cloud x={300} y={380} s={1.4} color="#fff" light="#fff" seed={8} drift={t * 4} />
            <Cloud x={820} y={520} s={1.1} color="#fff" light="#fff" seed={9} drift={-t * 3} />
            <rect x={-200} y={1400} width={1480} height={700} fill="#BDAF92" />
            {Array.from({length: 8}).map((_, i) => <line key={i} x1={-200} y1={1420 + i * 78} x2={1280} y2={1420 + i * 78} stroke="#9C8E74" strokeWidth={4} opacity={0.5} />)}
            {/* the ark, faint, above the church on the last line */}
            <g opacity={0.32 * ramp(t, tArk, tArk + 1.2)}>
              <Ark x={540} y={560} s={0.46} doorClose={0} doorGlow={1} rock={Math.sin(t) * 1.5} />
            </g>
            <Birds t={t} y={240} n={4} seed={6} dir={-1} />
            <ChurchFront x={540} y={1400} s={1.18} glow={1} t={t} />
            <OliveTree x={50} y={1420} s={0.9} t={t} seed={3} />
            <OliveTree x={1040} y={1415} s={0.8} t={t} seed={4} />
            <Bush x={170} y={1700} s={1} t={t} seed={7} />
            <Bush x={930} y={1720} s={1} t={t} seed={8} />
            <polygon points="470,1400 610,1400 860,1960 220,1960" fill="#FFE9A8" opacity={0.22} />
            {flock.map((f, i) => {
              const u = ramp(t, tFlock - 0.3 + f.d, tFlock + 3.8 + f.d);
              const sx = lin(f.x0, 540 + (i - 3) * 22, u);
              const sy = lin(f.y0, 1420 + (i % 2) * 14, u);
              return <Animal key={i} kind="sheep" x={sx} y={sy} s={lin(1.3, 0.75, u)} flip={sx > 540} t={t} seed={i} walking={u < 0.98} />;
            })}
          </Stage>
        </Camera>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
