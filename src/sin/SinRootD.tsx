import React from 'react';
import {AbsoluteFill, Audio, Composition, staticFile, useCurrentFrame} from 'remotion';
import {FPS} from '../theme';
import {D_FRAMES, SinShotsD} from './SinShotsD';
import {LampstandStyle} from '../engine/Lampstand';
import {handOnChest, oneHand, rigProps, type TH} from '../engine/hands/TwoHands';
import {Adam, Eve} from './SinCast';
/* The compositions of the sin video that belong to builder D (shots 34 to 40, 84.47 to 99.03 s): its test clip.
   One file per builder so two builders never edit the same registration file. Included once from src/Root.tsx.
   SinShotsDTest = shots 34 to 40 alone, with the voice from the cut of shot 34. Not part of the video. */
const SinShotsDTest: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <SinShotsD frame={D_FRAMES[0] + f} />
      <Audio src={staticFile('audio/sin.mp3')} startFrom={D_FRAMES[0]} />
    </AbsoluteFill>
  );
};
/* SinDHands = a one-frame sheet to choose the hands by eye (the pointing finger nine ways; the hands of the clothed two).
   Not part of the video. */
const PT: [string, [number, number], TH][] = [
  ['default', [250, -470], {kind: 'point'}],
  ['p-5 palm 90,-85', [250, -470], {kind: 'point', point: -5, palm: [90, -85]}],
  ['p-5 palm -90,-85', [250, -470], {kind: 'point', point: -5, palm: [-90, -85]}],
  ['p-5 palm 90,85', [250, -470], {kind: 'point', point: -5, palm: [90, 85]}],
  ['p-5 roll 0', [250, -470], {kind: 'point', point: -5, roll: 0}],
  ['p-5 roll 180', [250, -470], {kind: 'point', point: -5, roll: 180}],
  ['up p-58 palm 180,-85', [190, -540], {kind: 'point', point: -58, palm: [180, -85]}],
  ['up p-58 palm -148,-85', [190, -540], {kind: 'point', point: -58, palm: [-148, -85]}],
  ['up p-88 palm 180,-85', [150, -560], {kind: 'point', point: -88, palm: [180, -85]}],
];
const SinDHands: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{backgroundColor: '#7E8C96'}}>
      <LampstandStyle people="2027">
        <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
          {f === 0 && PT.map(([name, at, th], i) => { const pl = oneHand('r', at, th, {at: [-104, -218], th: {kind: 'relaxed', roll: 30}}); return (
            <g key={i}>
              <Adam state="leaves" x={150 + (i % 3) * 350} y={640 + Math.floor(i / 3) * 630} scale={0.72} t={1} seed={3} {...(rigProps(pl) as object)} />
              <text x={150 + (i % 3) * 350} y={676 + Math.floor(i / 3) * 630} fontSize={26} textAnchor="middle" fill="#fff" fontFamily="sans-serif">{name}</text>
            </g>); })}
          {f === 1 && <>
            <Adam state="tunic" x={300} y={900} scale={1.0} t={1} seed={3} {...(rigProps(handOnChest('r')) as object)} />
            <Eve state="tunic" x={780} y={900} scale={1.0} t={1} seed={12} {...(rigProps(oneHand('l', [-40, -300], {kind: 'rest', palm: [90, -74]}, {at: [100, -214], th: {kind: 'relaxed', roll: 30}})) as object)} />
            <Adam state="tunic" x={300} y={1820} scale={1.0} t={1} seed={3} hands={{l: [-100, -214], r: [104, -218]}} trueHand={{l: {kind: 'relaxed', roll: 30}, r: {kind: 'relaxed', roll: 24}}} />
            <Eve state="tunic" x={780} y={1820} scale={1.0} t={1} seed={12} {...(rigProps(handOnChest('l')) as object)} />
          </>}
        </svg>
      </LampstandStyle>
    </AbsoluteFill>
  );
};
export const SinCompsD: React.FC = () => (
  <>
    <Composition id="SinDHands" component={SinDHands} durationInFrames={2} fps={FPS} width={1080} height={1920} />
    <Composition id="SinShotsDTest" component={SinShotsDTest} durationInFrames={D_FRAMES[1] - D_FRAMES[0]} fps={FPS} width={1080} height={1920} />
  </>
);
