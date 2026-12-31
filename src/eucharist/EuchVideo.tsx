/* "The crowd walked out on Jesus" (eucharist), 94.2 s = 2826 frames. THE ASSEMBLY: the shot groups in order, the captions, the voice.
     A  EuchSynA.tsx + EuchOpen.tsx   S01 to S02 (the opening), S04 to S07, S24 to S25b   the synagogue at Capernaum
     B  EuchShotsB.tsx + EuchHillB    S03 (the hillside), S10 to S12 (the Greek page), S19 (the map)
     D  EuchSynD.tsx                  S08 to S09b, S13 to S16c                             the synagogue, the middle
     C  EuchShotsC.tsx                S17 to S18b (the supper), S20 to S23b (the ship, Rome)
   Every group draws only on its own frames and returns nothing outside them. Cards, labels and key words belong to the shots;
   the word captions are laid here and are quiet while a shot shows the same words (each group's QUIET list). The last shot
   (S25b) is frame 0's picture again: frame 2825 runs into frame 0, no hold and no fade.
   Sound: `mix` chooses the voice alone (the draft) or the finished mix (public/audio/eucharist_mix.wav, made by tools/sfx_eucharist.py). */
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {LampCaptions} from '../engine/words/WordsKit';
import {S, tlE} from './euchTimes';
import {EuchShotsA, QUIET_A} from './EuchSynA';
import {EuchShotsB, QUIET_B} from './EuchShotsB';
import {EuchShotsC, QUIET_C} from './EuchShotsC';
import {EuchShotsD, QUIET_D} from './EuchSynD';

/** every cut: no caption is carried across one */
const CLEAR = [...new Set(Object.values(S))].sort((a, b) => a - b);
export const QUIET_E: [number, number][] = [...QUIET_A, ...QUIET_B, ...QUIET_C, ...QUIET_D];

export const EuchVideo: React.FC<{captions?: boolean; sound?: boolean; mix?: boolean}> = ({captions = true, sound = true, mix = false}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <EuchShotsA frame={frame} />
      <EuchShotsB frame={frame} />
      <EuchShotsD frame={frame} />
      <EuchShotsC frame={frame} />
      {captions && <LampCaptions tl={tlE} quiet={QUIET_E} maxChars={9} fitWidth={760} clearAt={CLEAR} questionMarks />}
      {sound && <Audio src={staticFile(mix ? 'audio/eucharist_mix.wav' : 'audio/eucharist.mp3')} />}
    </AbsoluteFill>
  );
};
