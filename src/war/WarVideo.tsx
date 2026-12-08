import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {FPS} from '../theme';
import {Captions} from '../components/Captions';
import {CharacterStyleContext} from '../characters/Person';
import * as S from './WarScenes';
import {WAR_TOTAL, ShotProps, T, tlW} from './warTimes';

/* "Can a Christian go to war?" — John 18:10; Matthew 26:52–53; John 15:13; Basil, Letter 188 can. 13; Ezekiel 33:11; Luke 22:51.
   Hook H4 in medias res · S7 argument as a journey · E6 callback + E1 loop as a HIDDEN ENDING. Brief: docs/war/ENGAGE.md. */
export const warDuration = Math.round(WAR_TOTAL * FPS);
type Shot = {s: number; C: React.FC<ShotProps>; name: string};
export const SHOTS_WAR: Shot[] = [
  {s: 0, C: S.S1, name: "S1 hook: Peter's sword strikes the servant's ear (torch-lit garden)"},
  {s: T.stopped, C: S.S2, name: "S2 Jesus' hand closes on Peter's wrist"},
  {s: T.so, C: S.S3, name: 'S3 the sword slides into the scabbard → Peter looks down'},
  {s: T.many, C: S.S4, name: 'S4 AD 200s: a soldier lays down his sword at church'},
  {s: T.but1, C: S.S5, name: 'S5 twelve legions of light fill the sky'},
  {s: T.he1, C: S.S6, name: 'S6 He offers His wrists → the cross on the hill'},
  {s: T.but2, C: S.S7, name: 'S7 a mother shields her child; shadows close in'},
  {s: T.said, C: S.S8, name: 'S8 upper room: "No greater love…" (John 15:13)'},
  {s: T.if1, C: S.S9, name: 'S9 a man steps between them and the shadows'},
  {s: T.in300, C: S.S10, name: "S10 Basil writes → the letter: NOT MURDER"},
  {s: T.but3, C: S.S11, name: 'S11 basilica: the soldier apart from communion, 3 years'},
  {s: T.why, C: S.S12, name: 'S12 CU: he looks at his hands'},
  {s: T.because, C: S.S13, name: 'S13 Ezekiel 33:11 on the scroll'},
  {s: T.he2, C: S.S14, name: 'S14 the raider turns back toward the dawn'},
  {s: T.it1, C: S.S15, name: 'S15 low angle: he stands guard, they are safe'},
  {s: T.its, C: S.S16, name: 'S16 POV basin: the water clouds'},
  {s: T.in2, C: S.S17, name: 'S17 callback: He walks past Peter to the servant'},
  {s: T.last, C: S.S18, name: 'S18 payoff: He heals the ear — cut while pushing in (loop)'},
];
const CAPTIONS = {
  maxWords: 3, maxChars: 12, emphasis: ['wrong', 'clean.', 'healed'], emphasisAt: [T.wrong, T.clean, T.healed],
  keep: ["man's ear", 'to protect Jesus', 'Jesus stopped him', 'always wrong', 'for a Christian', 'early Christians', 'thought so', '12 legions', 'of angels',
    'He chose', 'the cross', 'save themselves', 'Jesus said', 'No greater love', 'your life', 'for your friends', 'If no one', 'stands between', 'the weak die',
    'In the 300s', 'a bishop', 'named Basil', 'killing in war', 'protect others', "isn't murder", 'those soldiers', 'skip communion', 'three years',
    'Why, if they', 'did right', 'God takes', 'no pleasure', 'the wicked', 'He wants them', 'turn back', 'It can be right', "It's never clean", 'In the garden',
    "didn't just", 'stop Peter', 'The last person', 'he healed', 'before the cross', 'the man', 'whose ear', 'Peter cut off'],
  hide: [] as [string, string][],
};

export const WarVideo: React.FC<{hideCaptions?: boolean}> = ({hideCaptions}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  let idx = 0;
  for (let i = 0; i < SHOTS_WAR.length; i++) if (t >= SHOTS_WAR[i].s) idx = i;
  const Cur = SHOTS_WAR[idx].C;
  return (
    <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1]}}>
      <AbsoluteFill style={{background: '#000'}}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <Cur t={t} T={T} />
        </svg>
        <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse 80% 65% at 50% 48%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.36) 100%)'}} />
        {!hideCaptions && <Captions tl={tlW} options={CAPTIONS} top={430} size={112} highlight="#FFD93B" base="#FFFFFF" scrim={() => 0} />}
        <Audio src={staticFile('war/voice.mp3')} />
      </AbsoluteFill>
    </CharacterStyleContext.Provider>
  );
};
