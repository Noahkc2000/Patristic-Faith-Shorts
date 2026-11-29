import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C} from '../theme';
import {ramp, track} from '../lib/anim';
import {Camera, Stage} from '../components/Look';
import {Cloud, LightRays, Sky, mix} from '../props/Nature';
import {SeaBands, Sun} from '../props/Sea';
import {Expression, Person} from '../characters/Person';
import {ISRAELITE_CHILD, ISRAELITE_ELDER, ISRAELITE_MAN, ISRAELITE_WOMAN} from '../characters/cast';
import {SceneProps, useT} from './common';

// 6. "Israel didn't defeat Pharaoh…" — Israelites safe on the far shore, light breaking through the clouds.
export const Scene6: React.FC<SceneProps> = ({tl, from, start, end}) => {
  const t = useT(from);
  const tJust = tl.at('They just walked');
  const tGod = tl.at('and God did the rest');
  const light = ramp(t, tGod - 0.4, tGod + 1.2);
  const part = ramp(t, tJust, tGod + 1.0);

  const ex: [number, Expression][] = [[start - 1, 'thinking'], [tJust, 'awe'], [tGod, 'relief']];
  const [ly] = track([[start - 1, [-0.1]], [tGod, [-0.7]]], t, 1.0);

  return (
    <AbsoluteFill>
      <Camera p={(t - start) / (end - start)} zoom={[1.06, 1.0]} y={[-20, 10]}>
        <Stage>
          <Sky top={mix('#6C93C4', '#2F86D6', light)} mid={mix('#A4BFDB', '#7CBEEB', light)} bottom={mix('#E6E2D2', '#DCEFF6', light)} horizon={900} glow={mix('#F2E6C8', '#FFF3C8', light)} glowX={540} />
          <Sun x={540} y={300} r={70} o={0.35 + 0.65 * light} />
          <LightRays x={560} y={120} opacity={light} t={t} />
          <Cloud x={300 - part * 260} y={220} s={2.0} color={mix('#7883B0', '#D8CCBE', light)} light={mix('#C0C6DE', '#FFF4DA', light)} seed={21} />
          <Cloud x={820 + part * 260} y={200} s={2.1} color={mix('#7883B0', '#D8CCBE', light)} light={mix('#C0C6DE', '#FFF4DA', light)} seed={22} />
          <Cloud x={560} y={430 - part * 140} s={1.2} color={mix('#828CB6', '#DED2C4', light)} light={mix('#CBD0E4', '#FFF6E0', light)} seed={23} opacity={1 - part * 0.7} />
          <SeaBands t={t} horizon={900} rows={8} calm={0.5} sunX={540} glitter={0.4 + 0.6 * light} />
          {/* the far shore they are standing on */}
          <path d="M -200 1280 Q 300 1220 1280 1300 L 1280 2400 L -200 2400 Z" fill={C.sand} />
          <path d={`M -200 1280 Q 300 ${1220 + Math.sin(t * 1.3) * 6} 1280 1300 L 1280 1320 Q 300 1250 -200 1300 Z`} fill={C.foam} opacity={0.7} />
          <path d="M -200 1400 Q 540 1350 1280 1420 L 1280 2400 L -200 2400 Z" fill={C.sandShade} opacity={0.35} />
          {/* gold light washing over them */}
          <rect x={-200} y={-200} width={1480} height={2400} fill="#FFE2A0" opacity={0.12 * light} style={{mixBlendMode: 'screen'}} />
          <Person look={ISRAELITE_ELDER} x={210} y={1720} scale={0.78} t={t} seed={31} expressions={ex} poses={[[start - 1, 'staff'], [tGod, 'armsUp']]} lookY={ly} lookX={0.3}
            extra={({r}) => (t >= tGod + 0.3 ? null : <line x1={r[0]} y1={r[1] - 330} x2={r[0] + 6} y2={r[1] + 360} stroke="#6B4A2B" strokeWidth={16} strokeLinecap="round" />)} />
          <Person look={ISRAELITE_WOMAN} x={500} y={1650} scale={0.74} t={t} seed={32} expressions={ex} poses={[[start - 1, 'praying'], [tGod, 'tambourine']]} lookY={ly}
            extra={({r}) => (t >= tGod + 0.3 ? <g transform={`translate(${r[0]} ${r[1] - 10})`}><circle r={52} fill="#D9B77E" stroke={C.ink} strokeWidth={8} /><circle r={36} fill="#EAD3A4" />{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 52} cy={Math.sin((a * Math.PI) / 180) * 52} r={9} fill={C.gold} stroke={C.ink} strokeWidth={3} />)}</g> : null)} />
          <Person look={ISRAELITE_CHILD} x={680} y={1740} scale={0.5} t={t} seed={33} expressions={ex} poses={[[start - 1, 'idle'], [tGod + 0.2, 'armsUp']]} lookY={ly} />
          <Person look={ISRAELITE_MAN} x={830} y={1700} scale={0.76} t={t} seed={34} expressions={ex} poses={[[start - 1, 'idle'], [tJust, 'praying']]} lookY={ly} lookX={-0.3} />
        </Stage>
      </Camera>
    </AbsoluteFill>
  );
};
