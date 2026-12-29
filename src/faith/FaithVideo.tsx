/* "Why Isn't Faith Alone Enough?" (faith), 92.40 s = 2772 frames. THE ASSEMBLY: the shot groups in order, the captions, the voice.
     Open   shots 1 to 3 (version 1) and 31      FaithOpen.tsx
     A      shots 4, 5, 6, 12 + 13, 14, 17       FaithShotsA.tsx
     B      shots 7 to 11, 25, 28, 29            FaithShotsB.tsx
     C      shots 18 to 22, 27, 30               FaithShotsC.tsx
     D      shots 15, 16, 23, 24, 26             FaithShotsD.tsx
   Every group draws only on its own frames and returns nothing outside them; the cuts are hard and lie at CUT (faithTimes.ts).
   Cards and labels belong to the shots, except MATTHEW 25:35 (shot 27), which is laid here. The word captions are laid here and are
   quiet while the page or a card shows the same words (QUIET). Sound: the voice here; the effects are mixed outside
   (faithSound.ts, tools/sfx_faith.py). The last frame (2771) runs into frame 0: no hold, no fade. */
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {LampCaptions} from '../engine/words/WordsKit';
import {CUT, FAITH_SEC, FPS, at, shotEnd, tlF} from './faithTimes';
import {RefLabel} from './FaithDoor';
import {FaithOpenShots, FaithShot31} from './FaithOpen';
import {A_QUIET, FaithShotsA, LOOKUP_AT} from './FaithShotsA';
import {B_QUIET, FaithShotsB} from './FaithShotsB';
import {FaithShotsC} from './FaithShotsC';
import {FaithShotsD} from './FaithShotsD';

/** every cut, and the cut inside shot 5 (the page, then her face): a caption whose words are said never hangs over the next shot */
const CLEAR = [...new Set([...CUT.slice(1), LOOKUP_AT])].sort((a, b) => a - b);
/** seconds with no caption: the page or a card already shows the words being said */
export const QUIET: [number, number][] = [
  /* shot 2: the finger still hides "not"; the caption WITH NOT must not show the word before the finger does */ [CUT[2], at('not in front', 3) - 0.04],
  /* shot 3: the sentence lights up on the page word by word */ [at('justified', 5) - 0.07, CUT[4]],
  /* shot 6: the page shows MARTIN LUTHER under his portrait while the voice says it */ [at('Martin', 17) - 0.06, CUT[7]],
  ...A_QUIET, ...B_QUIET,
  /* shot 11: he writes ALONE while the voice says it */ [at('Alone', 34.5) - 0.06, shotEnd(11)],
  /* shot 23: the label JOHN CHRYSOSTOM, ABOUT 390 is up while the voice says it */ [CUT[23], at('preached', 66) - 0.05],
  /* the headline goes on from "which is": WHY ISN'T FAITH ALONE ENOUGH?; the hand is in the caption band from here, and the end runs into frame 0 */ [at('why', 91.6) - 0.03, FAITH_SEC + 1],
];

/** words that say the opposite when they stand alone on a page (ALIVE, SUFFICIENT, ENOUGH, NOT IN): each stays with its "isn't" */
export const KEEP = ['in front', 'just believe', "isn't enough", "isn't sufficient", "isn't alive", "doesn't breathe"];

/** WHERE THE CAPTION STANDS: [from, to, right, down, size] px off its usual place (top y 1190, middle x 490). `LOW` puts a page on the lower edge of the band (y 1382) where a hand that
    does something, or a face, stands at the usual height; a step sideways where the hand runs through the whole band. Every row was looked at on a still */
const LOW = 88;
export const PLACE: [number, number, number, number, number?][] = [
  /* 2: the finger points at NOT from below, at the left */ [CUT[2], CUT[3], 80, 0],
  /* 5b: her hands hold the book */ [LOOKUP_AT, CUT[6], 0, LOW],
  /* 6: the words under the portrait */ [CUT[6], CUT[7], 0, LOW],
  /* 7: his hands on the desk */ [CUT[7], CUT[8], 0, LOW, 0.94],
  /* 8, 9: his hand at the desk; his hands gripped before him */ [CUT[8], CUT[10], 0, LOW],
  /* 10: the pointing hand, at the left */ [CUT[10], CUT[11], 114, 0],
  /* 12: Paul's sheet and the hand on it */ [CUT[12], shotEnd(12), 0, LOW],
  /* 24: his left hand on the stand */ [CUT[24], CUT[25], 0, LOW],
  /* 25: the left hand holds the sheet */ [CUT[25], CUT[26], 0, LOW],
  /* 26: the heads of the people */ [CUT[26], CUT[27], 0, LOW],
];
/** shots 5, 6, 7, 13 and 21 hold long pages (TRANSLATING, MARTIN LUTHER, ISN'T ENOUGH) that the usual fit would set under 60 px capitals. The fit counts
    letters generously: 880 there is about 730 px on the screen, inside the 760 px limit */
export const wide = (t: number) => [5, 6, 7, 13, 21].some((n) => t >= CUT[n] - 0.05 && t < shotEnd(n) - 1e-4);
/** shot 24: ISN'T SUFFICIENT on ONE line, 83 px type, 775 px on the screen: its thin letters need less than the fit counts */
const fit = (t: number) => (/* shot 7 is drawn at 0.94: NEW TESTAMENT keeps 60 px capitals */ t >= CUT[7] - 0.05 && t < CUT[8] - 1e-4 ? 940 : wide(t) ? 880 : 760);

export const FaithVideo: React.FC<{captions?: boolean; sound?: boolean}> = ({captions = true, sound = true}) => {
  const t = useCurrentFrame() / FPS, e = 1e-4, [, , dx, dy, sz = 1] = PLACE.find(([a, b]) => t >= a - e && t < b - e) ?? [0, 0, 0, 0];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {t < CUT[4] - e && <FaithOpenShots t={t} version={1} />}
      <FaithShotsA t={t} />
      <FaithShotsB t={t} />
      <FaithShotsC t={t} />
      <FaithShotsD t={t} />
      {t >= CUT[27] - e && t < shotEnd(27) - e && /* right of the hungry man's hair, above the householder's */ <div style={{position: 'absolute', inset: 0, transform: 'translateX(168px)'}}><RefLabel text="JESUS' WORDS:" y={264} /><RefLabel text="MATTHEW 25:35" y={322} /></div>}
      {/* clarity pass 2026-12-28: every stranger was lost at "On the last day": which day, and who is looking? */ t >= CUT[26] + 0.1 - e && t < shotEnd(26) - e && <><RefLabel text="THE LAST DAY" y={276} size={76} />{t >= at('Jesus', 76.4) - 0.08 && <RefLabel text="WHEN JESUS JUDGES THE WORLD" y={372} size={46} />}</>}
      {t >= CUT[31] - e && <FaithShot31 t={t} version={1} />}
      {captions && <div style={{position: 'absolute', inset: 0, transformOrigin: '490px 1240px', transform: `translate(${dx}px, ${dy}px) scale(${sz})`}}><LampCaptions tl={tlF} keep={KEEP} quiet={QUIET} maxChars={9} fitWidth={fit(t)} clearAt={CLEAR} questionMarks /></div>}
      {sound && <Audio src={staticFile('audio/faith.mp3')} />}
    </AbsoluteFill>
  );
};
