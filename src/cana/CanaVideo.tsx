/* "How much wine did Jesus make?" (cana), 48.7 s. The shot list, the words on screen and the voice.
   Captions: the hook headline (the question) until the first cut, then the word captions in the locked band. */
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {HookHeadline} from '../engine/HookHeadline';
import {LampCaptions} from '../engine/words/WordsKit';
import {CUT, T, canaFrames, tlC} from './canaTimes';
import {ASign, DrawnOut, FarTooMuch, FillJars, GoodWine, HisMother, NoWine, OneJar, SHOT_NAMES, SixJars, Tastes, TheCount, TheGuess, ThePromise, ThatDay, ToTheBrim, WhySoMuch, WineAppears} from './CanaShots';

export const canaDuration = canaFrames;
type Shot = {from: number; C: React.FC<{t: number}> | null};
const SHOTS: Shot[] = [
  {from: CUT.s1, C: WineAppears}, {from: CUT.s2, C: WineAppears}, {from: CUT.s3, C: TheGuess}, {from: CUT.s4, C: SixJars}, {from: CUT.s5, C: OneJar},
  {from: CUT.s6, C: NoWine}, {from: CUT.s7, C: HisMother}, {from: CUT.s8, C: FillJars}, {from: CUT.s9, C: ToTheBrim}, {from: CUT.s10, C: DrawnOut},
  {from: CUT.s11, C: Tastes}, {from: CUT.s12, C: GoodWine}, {from: CUT.s13, C: WhySoMuch}, {from: CUT.s14, C: ASign}, {from: CUT.s15, C: ThePromise},
  {from: CUT.s16, C: ThatDay}, {from: CUT.s17, C: FarTooMuch}, {from: CUT.s18, C: TheCount},
];
/** seconds with no word caption: the headline is up, a key word says the same word, or the count is on screen */
export const QUIET: [number, number][] = [[0, CUT.s2], [T.sign - 0.02, T.points - 0.05], [T.six3 - 0.02, CUT.end + 1]];

export const CanaVideo: React.FC<{captions?: boolean; sound?: boolean}> = ({captions = true, sound = true}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig(), t = frame / fps;
  let i = 0;
  for (let k = 0; k < SHOTS.length; k++) if (t >= SHOTS[k].from - 1e-6) i = k;
  const C = SHOTS[i].C;
  return (
    <AbsoluteFill style={{background: '#14100C'}}>
      {C ? <C t={t} /> : <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', color: '#6A5A44', fontSize: 54}}>{i + 1} · {SHOT_NAMES[i]}</AbsoluteFill>}
      {captions && t < CUT.s2 && <HookHeadline tl={tlC} lines={['HOW MUCH WINE', 'DID JESUS MAKE?']} keyWords={['WINE']} until={CUT.s2} top={150} size={104} />}
      {captions && <LampCaptions tl={tlC} quiet={QUIET} maxChars={11} keep={['stone jars,', '20 to 30', 'no wine."', 'the brim.', 'good wine', 'a sign.']} />}
      {sound && <Audio src={staticFile('audio/cana.mp3')} />}
    </AbsoluteFill>
  );
};
