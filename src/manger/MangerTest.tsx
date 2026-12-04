import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CharacterStyleContext, Person} from '../characters/Person';
import * as M from './MangerSets';

export const MangerTest: React.FC<{part?: number}> = ({part = 0}) => {
  const t = useCurrentFrame() / 30 + 1;
  const stars = M.makeStars('a', 260, -100, -100, 1280, 1100);
  return (
    <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1]}}>
      <AbsoluteFill style={{background: '#000'}}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
          {part === 0 && <g>
            <M.NightSky /><M.MilkyWay t={t} /><M.Stars stars={stars} t={t} />
            <M.NightHills y={1000} t={t} />
            <M.BethlehemStar x={760} y={260} s={0.9} t={t} ray={{x: 560, y: 1070}} />
            <M.CaveExterior t={t}>
              <M.OxHead x={330} y={1390} s={0.85} t={t} steam={1} />
              <M.DonkeyHead x={820} y={1370} s={0.85} t={t} flip />
              <M.Manger x={550} y={1500} s={0.95} t={t} />
              <M.Infant x={560} y={1468} s={0.95} t={t} glow={0.7} />
            </M.CaveExterior>
          </g>}
          {part === 1 && <g>
            <rect width={1080} height={1920} fill="#3A2416" />
            <M.Maphorion part="back" x={540} y={1900} scale={1.6} t={t} seed={11} />
            <Person look={M.THEOTOKOS} x={540} y={1900} scale={1.6} t={t} seed={11} expression="peaceful" hideBelow />
            <M.Maphorion part="front" x={540} y={1900} scale={1.6} t={t} seed={11} />
            <M.Infant x={540} y={600} s={2.2} t={t} hand={1} grip={0.2} />
          </g>}
          {part === 2 && <g>
            <rect width={1080} height={1920} fill="#04060F" />
            <M.EarthGlobe x={540} y={500} r={360} t={t} />
            <M.Galaxy x={540} y={1400} r={480} t={t} />
            <M.GoldThreads x={540} y={1400} grow={1} t={t} />
          </g>}
        </svg>
      </AbsoluteFill>
    </CharacterStyleContext.Provider>
  );
};
