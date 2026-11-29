import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT} from './theme';
import {Person} from './characters/Person';
import {ANTHONY, ATHANASIUS, BASIL, CHRYSOSTOM, CYRIL, EPHREM, GREGORY, GREGORY_THEOLOGIAN, NICHOLAS} from './characters/cast';
import {PaperAndVignette} from './components/Look';

const FATHERS = [
  {look: GREGORY, name: 'St. Gregory of Nyssa'},
  {look: CYRIL, name: 'St. Cyril of Jerusalem'},
  {look: BASIL, name: 'St. Basil the Great', narrow: true},
  {look: GREGORY_THEOLOGIAN, name: 'St. Gregory the Theologian'},
  {look: CHRYSOSTOM, name: 'St. John Chrysostom'},
  {look: ATHANASIUS, name: 'St. Athanasius'},
  {look: NICHOLAS, name: 'St. Nicholas'},
  {look: ANTHONY, name: 'St. Anthony the Great'},
  {look: EPHREM, name: 'St. Ephrem the Syrian'},
];

/** Reference sheet of the Church Fathers for approval. */
export const FathersSheet: React.FC = () => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  return (
    <AbsoluteFill style={{background: `linear-gradient(${C.parchment}, #E2D2AE)`}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <text x={540} y={110} textAnchor="middle" fontFamily={FONT.title} fontWeight={900} fontSize={58} fill={C.blue}>THE CHURCH FATHERS</text>
        {FATHERS.map((f, i) => {
          const col = i % 3;
          const row = Math.floor(i / 3);
          const x = 190 + col * 350;
          const y = 560 + row * 520;
          return (
            <g key={f.name}>
              <Person look={f.look} x={x} y={y} scale={f.narrow ? 0.46 : 0.5} t={t} seed={i * 3} expression="neutral" pose={i % 3 === 1 ? 'blessing' : 'idle'} />
              <text x={x} y={y + 52} textAnchor="middle" fontFamily={FONT.title} fontWeight={700} fontSize={21} fill={C.ink}>{f.name}</text>
            </g>
          );
        })}
      </svg>
      <PaperAndVignette />
    </AbsoluteFill>
  );
};
