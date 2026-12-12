import React from 'react';
import {ThumbFrame, ThumbText, ThumbVignette} from '../components/ThumbKit';
import {CharacterRig} from '../engine/CharacterRig';
import {CharacterStyleContext} from '../characters/Person';
import {HerodianLamp, LampGlow} from '../props/Period1st';
import {PovHand} from '../war/WarScenes';
import {PovTablet, SKIN, Stylus} from './ForgiveInserts';
import {DEBTOR} from './ForgiveScenes';

/* Forgive thumbnail v2 (owner 2026-12-12: "another great thumbnail, not super clickbaity but enough to make someone want to
   see what the video is about"). THUMBNAILS.md standard. Title "Couldn't God Just Forgive?" → the thumbnail ADDS the twist as
   an honest question: "IS FORGIVING / FREE?" (3 words; the video answers it: no — someone always takes the loss).
   The picture carries it on its own: the debtor, lamp-lit, close, eyes on YOU, both empty palms up; YOUR hand holds his
   DEBT tablet with the spatula about to wipe it (the choice is yours); through the small window behind him, a dusk sky and
   one cross on a hill — the one vivid colour and the quiet hint of the cost. Everything shown is in the video. No halo, no
   cross mark, no shock face, hue-neutral vignette. */
const INK = '#16110C';

export const ForgiveThumb2: React.FC = () => (
  <ThumbFrame text={<ThumbText lead="IS FORGIVING" keyWord="FREE?" leadSize={108} keySize={250} top={200} />}>
    <defs>
      <radialGradient id="f2wall" cx="0.3" cy="0.6" r="0.85">
        <stop offset="0" stopColor="#7E5532" /><stop offset="0.45" stopColor="#40291A" /><stop offset="1" stopColor="#110B07" />
      </radialGradient>
      <linearGradient id="f2sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#3A2A4A" /><stop offset="0.45" stopColor="#C8502A" /><stop offset="0.8" stopColor="#F2A450" /><stop offset="1" stopColor="#F8C878" />
      </linearGradient>
      <clipPath id="f2win"><path d="M 760 1060 L 760 800 Q 760 690 870 690 Q 980 690 980 800 L 980 1060 Z" /></clipPath>
    </defs>
    {/* lamp-lit plaster wall with faint stone courses */}
    <rect width={1080} height={1920} fill="url(#f2wall)" />
    {[780, 1020, 1260, 1500].map((y, i) => <path key={i} d={`M 0 ${y} Q 540 ${y + 8} 1080 ${y - 4}`} stroke="#000" strokeOpacity={0.12} strokeWidth={3} fill="none" />)}
    {/* the small arched window: a dusk sky, the far hills, ONE cross on a bare hill (the cost, far away) */}
    <g clipPath="url(#f2win)">
      <rect x={740} y={680} width={260} height={400} fill="url(#f2sky)" />
      <path d="M 740 1000 Q 800 975 860 990 Q 930 1005 1000 985 L 1000 1080 L 740 1080 Z" fill="#5A3A3A" opacity={0.7} />
      <path d="M 740 1035 Q 820 985 900 1000 Q 950 1010 1000 1030 L 1000 1080 L 740 1080 Z" fill="#2A1A18" />
      <g transform="translate(902 1000)" fill="#1A100C">
        <rect x={-5} y={-104} width={10} height={106} />
        <rect x={-34} y={-82} width={68} height={9} />
      </g>
    </g>
    {/* deep window reveal (the wall's thickness) + sill */}
    <path d="M 760 1060 L 760 800 Q 760 690 870 690 Q 980 690 980 800 L 980 1060" fill="none" stroke={INK} strokeWidth={8} />
    <path d="M 742 1060 L 998 1060 L 1010 1086 L 730 1086 Z" fill="#5A3E26" stroke={INK} strokeWidth={6} />
    {/* the lamp on a niche ledge at the left edge (its glow BEHIND the man: the key light on his face) */}
    <LampGlow x={150} y={1150} r={620} t={1} o={0.55} />
    <rect x={20} y={1228} width={230} height={26} fill="#3A2818" stroke={INK} strokeWidth={5} />
    <HerodianLamp x={130} y={1226} s={8} t={1} />
    {/* the debtor: eyes on you, BOTH empty palms up, elbows at his sides */}
    <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1], eyeTurn: 'physical'}}>
      <CharacterRig look={DEBTOR} x={430} y={2060} scale={1.85} t={1.2} seed={81} shadow={false}
        acting={[[-1, 'plea', 0.85]]} aim={[0.05, 0.04]} turn={-0.1} turnMode="threeQuarter" viseme="X"
        hands={{l: [-152, -266], r: [152, -266]}} handShape={{l: 'palmUp', r: 'palmUp'}} elbowsAtSides
        light={{color: '#FFC27A', angle: -140, strength: 0.9}} formLight bounce="#8A6A4A" />
    </CharacterStyleContext.Provider>
    <ThumbVignette cx={0.45} cy={0.6} k={0.7} />
    {/* YOUR hands: the right holds his DEBT tablet from below (as in the video's frame 0); the left brings the spatula end of
        the stylus to the tablet's LEFT edge — about to wipe, the word still whole */}
    <PovTablet t={1} x={616} y={1730} s={0.86} id="ft2" />
    {/* the stylus first, then the hand over it: the fingers wrap the shaft (grip layering) */}
    <Stylus x={408} y={1746} ang={128} len={330} />
    <PovHand arm={{entry: [60, 2010], wrist: [200, 1935], twist: -20}} side={-1} palm="down" s={1.25} curl={0.75} skin={SKIN.skin} shade={SKIN.shade} sleeve={SKIN.sleeve} sleeveShade={SKIN.sleeveShade} />
  </ThumbFrame>
);
