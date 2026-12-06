import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {FPS} from '../theme';
import {Captions} from '../components/Captions';
import {CharacterStyleContext} from '../characters/Person';
import {Label} from '../canon/CanonProps';
import * as S from './PrayerScenes';
import {PRAYER_TOTAL, ShotProps, T, tlP} from './prayerTimes';

/* "Why doesn't God answer some prayers?" — Matthew 26:36–46; 2 Corinthians 12:7–9; Hebrews 5:7. Hook H12 contradiction ·
   S10 Bible story with a hidden meaning + S11 contrast pair · E6 callback + E1 loop as a HIDDEN ENDING (cut 0.45 s after
   "saved", camera still moving, loops into frame 1). Brief: docs/prayer/ENGAGE.md. */
export const prayerDuration = Math.round(PRAYER_TOTAL * FPS);
type Shot = {s: number; C: React.FC<ShotProps>; name: string};
export const SHOTS_PRAYER: Shot[] = [
  {s: 0, C: S.S1, name: 'S1 hook: Christ kneeling, low angle, cloud covers the moon on "no"'},
  {s: T.the, C: S.S2, name: 'S2 EWS: Gethsemane, Jerusalem across the valley, torches'},
  {s: T.fell, C: S.S3, name: 'S3 He falls on His face'},
  {s: T.father, C: S.S4, name: 'S4 CU "Father… let this cup pass": the cup appears'},
  {s: T.nevertheless, C: S.S5, name: 'S5 not as I will: palms open, bows, looks up'},
  {s: T.three1, C: S.S6, name: 'S6 three times: moon time-lapse + tally'},
  {s: T.years, C: S.S7, name: "S7 Paul's room: 3× tally, the thorn's shadow"},
  {s: T.same, C: S.S8, name: 'S8 split screen: same answer, no'},
  {s: T.instead, C: S.S9, name: 'S9 my grace: dawn through the thorn shadow'},
  {s: T.so, C: S.S10, name: 'S10 re-hook: high angle, alone under the cup'},
  {s: T.hebrews, C: S.S11, name: 'S11 Hebrews 5:7: a tear, then the beam on "heard"'},
  {s: T.yet, C: S.S12a, name: 'S12a torches flood the garden'},
  {s: T.they, C: S.S12b, name: 'S12b Golgotha shadow play, lightning on "nailed"'},
  {s: T.god3, C: S.S13, name: 'S13 the tomb shuts ("from death")'},
  {s: T.he3, C: S.S14, name: 'S14 the stone rolls back, light bursts out ("out of it")'},
  {s: T.let2, C: S.S15, name: 'S15 callback: "Let this cup pass" from the side'},
  {s: T.it4, C: S.S16, name: "S16 It didn't: He rises to His feet"},
  {s: T.and5, C: S.S17, name: 'S17 payoff: the Anastasis, cut while rising (loop)'},
];
const CAPTIONS = {
  // 3 emphasis beats only: the hook "NO", the payoff "NO" and the last word "SAVED"
  maxWords: 3, maxChars: 12, emphasis: ['no', 'saved'], emphasisAt: [T.no1, T.no3, T.saved],
  // (later entries win where two start on the same word: 'he prayed' first, then 'he prayed it')
  keep: ['he prayed', 'to Jesus', 'the night before', 'the cross', 'Three times', 'he prayed it', 'Years later', 'thorn in the flesh', 'Same answer',
    'God told him', 'My grace', 'is sufficient', 'made perfect', 'in weakness', 'So was', 'Jesus ignored', 'says he prayed', 'loud cries', 'and tears',
    'he was heard', 'Yet hours later', 'they nailed him', 'to a cross', "God didn't", 'save him', 'from death', 'he saved him', 'out of it',
    'Let this cup', 'pass from me', "It didn't", 'And that', 'is the reason', 'you can be'],
  // the place stamp and the verse label replace these words (never the same name as a caption and a card)
  hide: [['in Gethsemane', 'Gethsemane'], ['Hebrews', 'Hebrews']] as [string, string][],
};
/* Scripture on screen (mute viewers): outlined lettering, no boxes, below the caption band, left of the right-hand buttons. */
const VERSES: {at: number; until: number; text: string; size?: number; y?: number}[] = [
  {at: T.gethsemane, until: T.fell, text: 'GETHSEMANE', size: 74, y: 820},
  {at: T.gethsemane + 0.25, until: T.fell, text: 'MATTHEW 26', size: 42, y: 885},
  {at: T.father + 0.2, until: T.three1, text: 'MATTHEW 26:39', size: 50, y: 360},
  {at: T.three1 + 0.15, until: T.years, text: 'MATTHEW 26:44', size: 50, y: 360},
  {at: T.paul, until: T.same, text: '2 CORINTHIANS 12:8', size: 50, y: 360},
  {at: T.my, until: T.so, text: '2 CORINTHIANS 12:9', size: 50, y: 360},
  {at: T.hebrews, until: T.yet, text: 'HEBREWS 5:7', size: 58, y: 360},
];

export const PrayerVideo: React.FC<{hideCaptions?: boolean}> = ({hideCaptions}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  let idx = 0;
  for (let i = 0; i < SHOTS_PRAYER.length; i++) if (t >= SHOTS_PRAYER[i].s) idx = i;
  const Cur = SHOTS_PRAYER[idx].C;
  return (
    <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1]}}>
      <AbsoluteFill style={{background: '#000'}}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <Cur t={t} T={T} />
        </svg>
        <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse 80% 65% at 50% 48%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.36) 100%)'}} />
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          {VERSES.map((v, i) => <Label key={i} x={470} y={v.y ?? 800} text={v.text} t={t} at={v.at} until={v.until} size={v.size ?? 50} col="#F2D27A" />)}
        </svg>
        {!hideCaptions && <Captions tl={tlP} options={CAPTIONS} top={430} size={112} highlight="#FFD93B" base="#FFFFFF" scrim={() => 0} />}
        <Audio src={staticFile('prayer/voice.mp3')} />
      </AbsoluteFill>
    </CharacterStyleContext.Provider>
  );
};
