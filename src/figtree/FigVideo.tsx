import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {FPS} from '../theme';
import {Captions} from '../components/Captions';
import {CharacterStyleContext} from '../characters/Person';
import * as S from './FigScenes2';
import {FIG_TOTAL, ShotProps, T, tlF} from './figTimes';

/* "Why did Jesus kill a fig tree out of season?" — Mark 11:12–25; Jeremiah 7:11; 8:13; Mark 13:2; Josephus, Jewish War 6.
   Hook H1 twist-ender · S1 mystery box · E3 quiet revelation + E1 loop as a HIDDEN ENDING (cut 0.45 s after "another",
   stones still falling → frame 1). Signature device: THE SPLIT (Mark cuts the tree story in half; the Temple slides in). */
export const figDuration = Math.round(FIG_TOTAL * FPS);
type Shot = {s: number; C: React.FC<ShotProps>; name: string};
export const SHOTS_FIG: Shot[] = [
  {s: 0, C: S.S1, name: 'S1 hook: low angle, Christ reaches toward the fig tree, leaves curling'},
  {s: T.mark1, C: S.S2, name: 'S2 insert: Mark 11:13 on a scroll, "not the season for figs" lights up'},
  {s: T.but1, C: S.S3, name: 'S3 EWS: spring road, the tree in full leaf, Christ + disciples walking'},
  {s: T.those, C: S.S4, name: 'S4 macro: early figs pop at the leaf bases'},
  {s: T.leaves2, C: S.S4b, name: 'S4b v4: "The leaves were a promise" — the hook tree in full leaf, the Temple on the horizon'},
  {s: T.this, C: S.S5a, name: 'S5a MCU: He looks up into the leaves'},
  {s: T.nothing - 0.2, C: S.S5b, name: 'S5b POV up into the crown: nothing to eat'},
  {s: T.then, C: S.S6, name: 'S6 THE SPLIT: the tree story cut in half, the Temple slides in'},
  {s: T.in, C: S.S7, name: 'S7 the Temple tables overturned (anticipation, slow-mo, shake)'},
  {s: T.my, C: S.S8a, name: 'S8a low angle MCU: "My house shall be called a house of prayer"'},
  {s: T.but2, C: S.S8b, name: 'S8b MS: "but you have made it a den of robbers" (He points)'},
  {s: T.a1, C: S.S9, name: 'S9 split screen: tree full of leaves | Temple full of people; v4: the tree alone → MATCH CUT to the Temple on "warning"'},
  {s: T.den2, C: S.S10, name: 'S10 Jeremiah 7:11 lights up; v4: Solomon\'s Temple standing, cold (Jeremiah 7), punch on "fall"'},
  {s: T.jer2, C: S.S11, name: 'S11 Jeremiah 8:13: no figs, the leaves withered (a leaf browns)'},
  {s: T.and3, C: S.S12, name: 'S12 smash cut: the first Temple burns, 586 BC'},
  {s: T.by, C: S.S13, name: 'S13 grey dawn: the tree dead from the roots, Peter points'},
  {s: T.within, C: S.S14, name: 'S14 AD 30 → 70: the Temple burns and falls, seen past the dead tree'},
  {s: T.not, C: S.S15, name: 'S15 payoff: stones topple one per word, cut mid-fall (loop)'},
];
const CAPTIONS = {
  // emphasis beats: the hook word, the Temple's "no prayer", the warning, and the payoff
  maxWords: 3, maxChars: 12, emphasis: ['killed', 'prayer', 'warning', 'stone'], emphasisAt: [T.killed, T.prayer2, T.warning, T.stone],
  keep: ['Jesus killed', 'a tree', 'no fruit', 'fig season', 'full leaf', 'early figs', 'all leaves', 'a promise', 'nothing to eat', 'in half', 'In the middle',
    'Temple tables', 'My house', 'house of prayer', 'den of robbers', 'no prayer', 'a warning', "Jeremiah's line", 'of his day', 'the building', 'instead of God', 'it will fall', 'He also wrote', 'No figs', 'fig tree', 'are withered', 'that Temple',
    'By morning', 'from the roots', 'Within 40 years', 'the Temple fell', 'not one stone', 'on another'],
  hide: [] as [string, string][],
};
/* Scripture references and places are drawn INSIDE each shot (v2: Screen labels in FigScenes2), above the caption band. */

export const FigVideo: React.FC<{hideCaptions?: boolean}> = ({hideCaptions}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  let idx = 0;
  for (let i = 0; i < SHOTS_FIG.length; i++) if (t >= SHOTS_FIG[i].s) idx = i;
  const Cur = SHOTS_FIG[idx].C;
  return (
    <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1]}}>
      <AbsoluteFill style={{background: '#000'}}>
        <Cur t={t} T={T} />
        {!hideCaptions && <Captions tl={tlF} options={CAPTIONS} top={430} size={112} highlight="#FFD93B" base="#FFFFFF" scrim={() => 0} />}
        <Audio src={staticFile('figtree/voice.mp3')} />
      </AbsoluteFill>
    </CharacterStyleContext.Provider>
  );
};
