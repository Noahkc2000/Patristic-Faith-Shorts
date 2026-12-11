import React from 'react';
import {ThumbFrame, ThumbText, ThumbVignette} from '../components/ThumbKit';
import {CharacterRig} from '../engine/CharacterRig';
import {CharacterStyleContext} from '../characters/Person';
import {HerodianLamp, LampGlow} from '../props/Period1st';
import {PovTablet} from './ForgiveInserts';
import {DEBTOR} from './ForgiveScenes';

/* Forgive thumbnail (THUMBNAILS.md standard; owner 2026-12-11: a generated, honest, intriguing picture related to the video).
   "WHO / PAYS?" — the video's question in two words, the picture proves it is a real dilemma:
   the debtor, lamp-lit, close, eyes on the viewer, empty palms up; YOUR hand holds his debt tablet half wiped smooth (frame 1
   of the video); behind him the lamp throws the SHADOW OF A CROSS on the plaster (where the video ends). Everything shown is
   in the video. No halo, no cross mark, hue-neutral vignette, no shock face. */
const INK = '#16110C';

export const ForgiveThumb: React.FC = () => (
  <ThumbFrame text={<ThumbText lead="WHO" keyWord="PAYS?" top={210} keySize={250} />}>
    <defs>
      <radialGradient id="fwall" cx="0.28" cy="0.55" r="0.85">
        <stop offset="0" stopColor="#8A5E36" /><stop offset="0.45" stopColor="#4A3220" /><stop offset="1" stopColor="#140D08" />
      </radialGradient>
      <linearGradient id="fcross" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#000" stopOpacity={0.75} /><stop offset="1" stopColor="#000" stopOpacity={0.55} /></linearGradient>
    </defs>
    {/* lamp-lit plaster wall with faint stone courses */}
    <rect width={1080} height={1920} fill="url(#fwall)" />
    {[760, 1000, 1240, 1480].map((y, i) => <path key={i} d={`M 0 ${y} Q 540 ${y + 8} 1080 ${y - 4}`} stroke="#000" strokeOpacity={0.12} strokeWidth={3} fill="none" />)}
    {/* the cast shadow of a cross on the wall, right of him: soft-edged, slightly skewed (the lamp is low and to the left) */}
    <g transform="translate(830 640) skewX(-5)" style={{filter: 'blur(8px)'}}>
      <rect x={-40} y={0} width={80} height={1300} fill="url(#fcross)" />
      <rect x={-210} y={190} width={420} height={74} fill="url(#fcross)" />
    </g>
    {/* the lamp on a niche ledge at the left edge (its glow BEHIND the man) */}
    <LampGlow x={150} y={1150} r={600} t={1} o={0.5} />
    <rect x={20} y={1228} width={230} height={26} fill="#3A2818" stroke={INK} strokeWidth={5} />
    <HerodianLamp x={130} y={1226} s={8} t={1} />
    {/* the debtor: eyes on you, empty palms up */}
    <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1], eyeTurn: 'physical'}}>
    <CharacterRig look={DEBTOR} x={430} y={2080} scale={1.85} t={1.2} seed={81} shadow={false}
      acting={[[-1, 'plea', 0.85]]} aim={[0.05, 0.04]} turn={-0.1} turnMode="threeQuarter" viseme="X"
      hands={{l: [-152, -266], r: [152, -266]}} handShape={{l: 'palmUp', r: 'palmUp'}} elbowsAtSides
      light={{color: '#FFC27A', angle: -140, strength: 0.9}} formLight bounce="#8A6A4A" />
    </CharacterStyleContext.Provider>
    <ThumbVignette cx={0.45} cy={0.6} k={0.75} />
    {/* YOUR hand (POV, bottom right) holding his debt tablet — the left half already wiped smooth */}
    <PovTablet t={1} x={720} y={1600} s={0.95} wiped={0.45} id="fth" />
  </ThumbFrame>
);
