/* "Where did sin come from?" (sin), 100.00 s = 3000 frames. THE ASSEMBLY: the shot groups in order, the captions, the voice.
     0     to  9.77 s  SinOpen.tsx      shots 1 to 3   (version D: the hand rises to the fruit; her face; the close hand)
     9.77  to 32.97 s  SinShotsA.tsx    shots 4 to 12
    32.97  to 62.33 s  SinShotsB.tsx    shots 13 to 25 (the hero moment, the one spectacle)
    62.33  to 70.53 s  SinBasil.tsx     shots 26 to 28
    70.53  to 84.47 s  SinShotsC.tsx    shots 29 to 33
    84.47  to 99.03 s  SinShotsD.tsx    shots 34 to 40
    99.03  to 100.0 s  shot 41, here:   frame 0 again, 0.97 s BEFORE frame 0 (the hand lower, coming up). No hold, no fade:
                                         frame 2999 runs into frame 0.
   Every group draws only on its own frames and returns nothing outside them. Cards and key words belong to the shots; the
   word captions are laid here and are quiet while a shot shows the same words (QUIET). Sound: the voice here; the effects
   are mixed outside (sinSound.ts) into public/audio/sin_mix when it exists. */
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {LampCaptions} from '../engine/words/WordsKit';
import {CUT, SIN_FRAMES, at, endOf, fr, shotFrames, tlS} from './sinTimes';
import {HandShot, SinOpen, reachK, swayAt, swingAt} from './SinOpen';
import {SinShotsA} from './SinShotsA';
import {SinShotsBasil} from './SinBasil';
import {SinShotsC} from './SinShotsC';
import {SinShotsD} from './SinShotsD';

const FPS = 30;
/** a group that is not built yet: a plain dark slate that names it (drafts only; the finished video has none) */
const NotYet: React.FC<{frame: number; from: number; to: number; name: string}> = ({frame, from, to, name}) =>
  frame >= from && frame < to ? (
    <AbsoluteFill style={{background: '#14110E', alignItems: 'center', justifyContent: 'center', color: '#8A7A62', fontFamily: 'sans-serif', fontSize: 44}}>{name}: not built yet</AbsoluteFill>
  ) : null;

/** SHOT 41: the frame-0 picture, 0.97 s before frame 0. The same HandShot with the same numbers as shot 1 in SinOpen.tsx
    (dist 2.3, sy -0.4, rise from reachK): at frame 3000 it IS frame 0. */
const Shot41: React.FC<{frame: number}> = ({frame}) => {
  const [a, b] = shotFrames(41);
  if (frame < a || frame >= b) return null;
  // For the first half second only the fruit hangs there under the word "because"; then the hand comes up from under the
  // frame, fast at first and slowing, and is at frame 0's place with frame 0's speed on frame 3000. Its top crosses the
  // caption band 0.36 s before the end, just after the caption has cleared (QUIET), so no word ever lies across the hand.
  const t = (frame - SIN_FRAMES) / FPS, s = -t, r0 = (1 - reachK(0, 'B')) * 786, q = Math.min(1, Math.max(0, (t + 0.97) / 0.6)), live = q * q * (3 - 2 * q);   // the branch's sway grows into frame 0's own
  return <HandShot t={t} dist={2.3} sy={-0.4} k={1} rise={r0 + 880 * s + 1574 * s * s} curl={1.6 * (1 - reachK(0, 'B')) + 0.5 * Math.min(1, s / 0.4)} sway={swayAt(t) * live} swing={swingAt(t) * live} lightK={0.45} seed="open1d" />;
};

/** seconds with no caption: a card, a key word or the headline already shows the words being said. The opening lays its
    own captions (SinOpen), so the assembly's captions start at CUT[4]. */
export const QUIET: [number, number][] = [[0, CUT[4]], /* shot 31: the word SIN lies on the ground while it is said */ [CUT[31], at('Not', 75.6) - 0.05], [endOf('because...', 98.87) - 0.08, SIN_FRAMES / FPS + 1]];

export const SinVideo: React.FC<{captions?: boolean; sound?: boolean}> = ({captions = true, sound = true}) => {
  const frame = useCurrentFrame(), open = frame < fr(CUT[4]);
  const B = shotFrames(13)[0], B1 = shotFrames(25)[1];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {open && <SinOpen v="D" sound={false} captions={captions} />}
      <SinShotsA frame={frame} />
      <NotYet frame={frame} from={B} to={B1} name="shots 13 to 25" />
      <SinShotsBasil frame={frame} />
      <SinShotsC frame={frame} />
      <SinShotsD frame={frame} />
      <Shot41 frame={frame} />
      {captions && !open && <LampCaptions tl={tlS} quiet={QUIET} maxChars={9} fitWidth={760} clearAt={CUT.slice(4)} />}
      {sound && <Audio src={staticFile('audio/sin.mp3')} />}
    </AbsoluteFill>
  );
};
