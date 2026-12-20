/* "Daniel in the lions' den was about eighty" (daniel80), 45.8 s. The shot list, the words on screen and the voice.
   Captions: the hook headline until the first cut (2.47 s), then the word captions in the locked band. */
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {HookHeadline} from '../engine/HookHeadline';
import {LampCaptions} from '../engine/words/WordsKit';
import {CUT, T, danielFrames, tlD} from './danielTimes';
import {Answer, AsBefore, CountYears, Decree, Eighty, KingRuns, KingTrapped, NightGate, PitCall, Rivals, SHOT_NAMES, StoneShut, Storybook, TeenAtGate, WindowPrayer} from './DanielShots';

export const danielDuration = danielFrames;
type Shot = {from: number; C: React.FC<{t: number}> | null};
const SHOTS: Shot[] = [
  {from: CUT.s1, C: Storybook}, {from: CUT.s2, C: Storybook},
  {from: CUT.s3, C: TeenAtGate}, {from: CUT.s4, C: NightGate}, {from: CUT.s5, C: Rivals}, {from: CUT.s6, C: Decree}, {from: CUT.s7, C: WindowPrayer}, {from: CUT.s8, C: AsBefore},
  {from: CUT.s9, C: KingTrapped}, {from: CUT.s10, C: StoneShut}, {from: CUT.s11, C: KingRuns}, {from: CUT.s12, C: PitCall}, {from: CUT.s13, C: Answer}, {from: CUT.s14, C: CountYears}, {from: CUT.s15, C: Eighty},
];
/** seconds with no word caption: the hook headline is up, or a card / key word says the same words */
export const QUIET: [number, number][] = [[0, CUT.s2], [CUT.s8, CUT.s9], [T.about, CUT.end]];

export const DanielVideo: React.FC<{captions?: boolean; sound?: boolean}> = ({captions = true, sound = true}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig(), t = frame / fps;
  let i = 0;
  for (let k = 0; k < SHOTS.length; k++) if (t >= SHOTS[k].from - 1e-6) i = k;
  const C = SHOTS[i].C;
  return (
    <AbsoluteFill style={{background: '#14100C'}}>
      {C ? <C t={t} /> : <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', color: '#6A5A44', fontSize: 54, fontFamily: 'sans-serif'}}>{i + 1} · {SHOT_NAMES[i]}</AbsoluteFill>}
      {captions && t < CUT.s2 && <HookHeadline tl={tlD} lines={['THE WRONG', 'DANIEL?']} keyWords={['WRONG']} until={CUT.s2} top={168} size={112} />}
      {captions && <LampCaptions tl={tlD} quiet={QUIET} maxChars={11} />}
      {sound && <Audio src={staticFile('daniel80/voice.mp3')} />}
    </AbsoluteFill>
  );
};
void T;
