/* "Jesus Had No Sins. So Why Was He Baptized?" (baptism), 35.0 s. The shot list, the words on screen and the voice.
   0 to 4.20 s: BaptismOpen.tsx. 4.20 to 19.95 s: BaptismShotsA.tsx. 19.95 s to the end: BaptismShotsB.tsx. */
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {HookHeadline} from '../engine/HookHeadline';
import {Label, LampCaptions} from '../engine/words/WordsKit';
import {CUT, T, baptismFrames, tlB} from './baptismTimes';
import {OpenVersion, PictureA, PictureB} from './BaptismOpen';
import {SHOTS_A, WordsA} from './BaptismShotsA';
import {QUIET_B, SHOTS_B, WordsB} from './BaptismShotsB';

export const baptismDuration = baptismFrames;
type Shot = {from: number; C: React.FC<{t: number}>; name: string};
export const SHOTS: Shot[] = [{from: CUT.a, C: PictureA, name: 'A his hands stop'}, {from: CUT.b, C: PictureB, name: 'B the last step'}, ...SHOTS_A, ...SHOTS_B];

/** the hook's words: the question from frame 0, the guess most people would give under it from 1.5 s (struck out later, on "no sins") */
export const HOOK_TOP = 260, GUESS_Y = 505;
export const HookWords: React.FC = () => (
  <>
    <HookHeadline tl={tlB} lines={['WHY WAS JESUS', 'BAPTIZED?']} keyWords={['BAPTIZED?']} until={CUT.c2} from={44} top={HOOK_TOP} size={84} />
    <Label text="TO BE FORGIVEN?" at={1.5} until={CUT.c2} x={490} y={GUESS_Y} anchor="middle" size={56} g="guess" />
  </>
);
/** no caption while the headline, a verse card or a label already shows the words being said */
const QUIET: [number, number][] = [[0, CUT.c2 - 0.02], [T.i1 - 0.1, CUT.c4], [T.allow - 0.1, CUT.c4b], [T.confessed - 0.04, CUT.c6], ...QUIET_B];

export const BaptismVideo: React.FC<{captions?: boolean; sound?: boolean; version?: OpenVersion}> = ({captions = true, sound = true, version = 1}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig(), t = frame / fps;
  let i = 0;
  for (let k = 0; k < SHOTS.length; k++) if (t >= SHOTS[k].from - 1e-6) i = k;
  const C = SHOTS[i].C;
  return (
    <AbsoluteFill style={{background: '#8E9490'}}>
      {i === 0 ? <PictureA t={t} version={version} /> : <C t={t} />}
      {captions && <><HookWords /><WordsA /><WordsB /></>}
      {captions && <LampCaptions tl={tlB} quiet={QUIET} maxChars={9} fitWidth={760} clearAt={Object.values(CUT).filter((c) => c > 0)} />}
      {sound && <Audio src={staticFile('audio/baptism.mp3')} />}
    </AbsoluteFill>
  );
};
