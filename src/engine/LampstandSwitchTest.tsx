/* QA sheet for the ONE SWITCH (src/engine/Lampstand.tsx, Ultra T04).
   LEFT  = a scene that only set the basic storybook style and used a plain CharacterRig (what a video that forgets the
           opt-ins looks like).
   RIGHT = the same call written with <LampstandStyle hands="classic"> + <LampRig> + lampLook(), and nothing else. */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CharacterRig} from './CharacterRig';
import {CharacterStyleContext, type Look} from '../characters/Person';
import {CHRIST} from '../characters/cast';
import {PETER_GOSPEL, GALILEAN_WOMAN, PHARISEE, FISHERMAN, JOHN_ELDER} from '../lore/loreCast';
import {LampstandStyle, LampRig, lampLook, lampMannerisms, LAMPSTAND_APPROVED} from './Lampstand';
import {makeWind, WIND_PRESETS} from './secondary/WindField';

const INK = '#1B1611';
const BASIC = {faceStyle: 'storybook' as const, headScale: 1.12, headStretch: [0.9, 1.1] as [number, number]};
const WIND = makeWind({...WIND_PRESETS.breeze, dir: 180, seed: 5});

type Row = {name: string; look: Look; holy?: boolean; turn: number; hands?: {l: [number, number]; r: [number, number]};
  handShape?: {l?: 'relaxed' | 'open' | 'palmUp' | 'point' | 'fist'; r?: 'relaxed' | 'open' | 'palmUp' | 'point' | 'fist'}; pose?: 'idle' | 'pointing'};
const PAGES: Row[][] = [
  [
    {name: 'Christ · rest, turned', look: CHRIST, holy: true, turn: 0.35},
    {name: 'Peter · offering hand (explicit hands)', look: PETER_GOSPEL, turn: -0.3, hands: {l: [-104, -218], r: [150, -330]}, handShape: {l: 'relaxed', r: 'palmUp'}},
    {name: 'Galilean woman · rest, turned', look: GALILEAN_WOMAN, turn: 0.4},
  ],
  [
    {name: 'Pharisee · pointing', look: PHARISEE, turn: 0.3, pose: 'pointing'},
    {name: 'Fisherman · hands together in front (explicit)', look: FISHERMAN, turn: -0.2, hands: {l: [-30, -300], r: [34, -296]}, handShape: {l: 'relaxed', r: 'relaxed'}},
    {name: 'John (elder) · rest', look: JOHN_ELDER, turn: 0.25},
  ],
];

export const LampstandSwitchTest: React.FC<{page?: number}> = ({page = 0}) => {
  const t = useCurrentFrame() / 30 + 2;
  const rows = PAGES[page % PAGES.length];
  return (
    <AbsoluteFill style={{backgroundColor: '#EDE3CC'}}>
      <svg width={1080} height={1920}>
        <text x={270} y={64} textAnchor="middle" fontFamily="Montserrat, sans-serif" fontWeight={800} fontSize={34} fill="#8E2A22">BASIC (switches forgotten)</text>
        <text x={810} y={64} textAnchor="middle" fontFamily="Montserrat, sans-serif" fontWeight={800} fontSize={34} fill="#1F5A32">ONE SWITCH (Lampstand)</text>
        <line x1={540} y1={90} x2={540} y2={1900} stroke={INK} strokeOpacity={0.25} strokeWidth={2} />
        {rows.map((r, i) => (
          <text key={r.name} x={540} y={118 + i * 610} textAnchor="middle" fontFamily="Montserrat, sans-serif" fontWeight={700} fontSize={24} fill={INK}>{r.name}</text>
        ))}
        {page === 0 && <text x={540} y={1908} textAnchor="middle" fontFamily="Montserrat, sans-serif" fontSize={18} fill={INK} opacity={0.7}>
          {LAMPSTAND_APPROVED.length} approved switches in one place · src/engine/Lampstand.tsx
        </text>}
        {rows.map((r, i) => {
        const y = 690 + i * 610;
        const common = {x: 0, y, scale: 0.7, t, seed: 11 + i * 7 + page * 31, turn: r.turn, holy: r.holy, hands: r.hands, handShape: r.handShape, pose: r.pose};
        return (
          <React.Fragment key={r.name}>
            <CharacterStyleContext.Provider value={BASIC}>
              <CharacterRig {...common} x={270} look={r.look} />
            </CharacterStyleContext.Provider>
            <LampstandStyle hands="classic">
              <LampRig {...common} x={810} look={lampLook(r.look)} wind={WIND} mann={r.hands || r.pose ? undefined : lampMannerisms(common.seed, 0, 20, {holy: r.holy})} />
            </LampstandStyle>
          </React.Fragment>
        );
        })}
      </svg>
    </AbsoluteFill>
  );
};
