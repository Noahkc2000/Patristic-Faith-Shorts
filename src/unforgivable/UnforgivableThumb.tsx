import React from 'react';
import {ThumbFrame, ThumbText, ThumbVignette} from '../components/ThumbKit';
import {CharacterRig} from '../engine/CharacterRig';
import {CharacterStyleContext} from '../characters/Person';
import {CHRIST, SCRIBE_L} from './UnforgivableScenes';

/* Unforgivable thumbnail (THUMBNAILS.md standard, 2026-12-14). Title "Most Christians Don't Know What the Unforgivable Sin Is"
   → the thumbnail ADDS the viewer's own fear as an honest 2-word question: "UNFORGIVABLE / YOU?" (the video answers it:
   the men Jesus warned weren't afraid — they were certain).
   The picture carries it with the words covered: Jesus, close and warm-lit, eyes on YOU, ONE finger raised (one sin);
   behind Him, in cold blue shadow in the gateway, the scribe points at Him — calling God's work evil, the sin itself.
   Everything shown is in the video. No halo, no cross mark, no shock face, hue-neutral vignette. */
const INK = '#16110C';
const STYLE = {faceStyle: 'storybook' as const, headScale: 1.12, headStretch: [0.9, 1.1] as [number, number], eyeTurn: 'physical' as const};

export const UnforgivableThumb: React.FC = () => (
  <ThumbFrame text={<ThumbText lead="UNFORGIVABLE" keyWord="YOU?" leadSize={112} keySize={300} top={150} />}>
    <defs>
      <linearGradient id="uwall" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#8A5E36" /><stop offset="0.5" stopColor="#4A3220" /><stop offset="1" stopColor="#141820" />
      </linearGradient>
      <linearGradient id="usky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0E0C14" /><stop offset="1" stopColor="#3A2A24" />
      </linearGradient>
      <linearGradient id="ugate" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1C2836" /><stop offset="1" stopColor="#0A0E14" />
      </linearGradient>
      <radialGradient id="ukey" cx="0.35" cy="0.55" r="0.5">
        <stop offset="0" stopColor="#FFB866" stopOpacity={0.55} /><stop offset="1" stopColor="#FFB866" stopOpacity={0} />
      </radialGradient>
    </defs>
    {/* dark evening sky behind the words, the courtyard wall below: warm (lamp side, left) → cold (gate side, right) */}
    <rect width={1080} height={1920} fill="url(#usky)" />
    <rect y={700} width={1080} height={1220} fill="url(#uwall)" />
    <path d="M 0 700 L 1080 700" stroke={INK} strokeWidth={8} />
    {[900, 1120, 1340, 1560, 1780].map((y, i) => <path key={i} d={`M 0 ${y} L 1080 ${y + 6}`} stroke="#000" strokeOpacity={0.14} strokeWidth={3} />)}
    {/* the gateway on the right: a deep cold opening with a stone jamb (the wall's thickness) */}
    <rect x={700} y={860} width={420} height={1100} fill="url(#ugate)" />
    <rect x={672} y={860} width={34} height={1100} fill="#2E3440" stroke={INK} strokeWidth={6} />
    <rect x={672} y={830} width={440} height={40} fill="#3A4250" stroke={INK} strokeWidth={6} />
    {/* the scribe in the gate's cold shadow, pointing at Jesus (smaller = further back) */}
    <CharacterStyleContext.Provider value={STYLE}>
      <CharacterRig look={SCRIBE_L} x={975} y={1930} scale={1.05} t={1.1} seed={41} shadow={false} flip
        acting={[[-1, 'stern', 0.85]]} pose="pointing" turn={-0.4} turnMode="threeQuarter" aim={[-0.6, 0.02]} viseme="X"
        light={{color: '#8FB4E0', angle: -40, strength: 0.7}} formLight bounce="#2A3444" />
    </CharacterStyleContext.Provider>
    {/* cold wash over the gate side so Jesus is the one warm, bright subject */}
    <rect x={660} y={830} width={420} height={1100} fill="#0A1420" opacity={0.28} />
    {/* warm key light BEHIND Jesus (lamp side) */}
    <rect width={1080} height={1920} fill="url(#ukey)" />
    {/* Jesus: close, eyes on you, ONE finger raised */}
    <CharacterStyleContext.Provider value={STYLE}>
      <CharacterRig look={CHRIST} holy x={430} y={2150} scale={1.95} t={1.2} seed={61} shadow={false}
        acting={[[-1, 'solemn', 0.8]]} turn={0.05} turnMode="threeQuarter" aim={[0, 0]} pitch={0.02} viseme="X"
        hands={{l: [-128, -405], r: [104, -218]}} handShape={{l: 'point', r: 'relaxed'}} elbowsAtSides
        light={{color: '#FFC27A', angle: -140, strength: 0.9}} formLight bounce="#8A6A4A" />
    </CharacterStyleContext.Provider>
    <ThumbVignette cx={0.42} cy={0.62} k={0.65} />
  </ThumbFrame>
);
