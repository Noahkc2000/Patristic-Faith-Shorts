import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {FPS} from '../theme';
import {Captions} from '../components/Captions';
import {CharacterStyleContext} from '../characters/Person';
import {CAPTION_LOCK} from '../engine/ViewerFocus';
import {LoopWhip} from '../engine/LoopBack';
import {MusicBed, SoundEngine, cutsFromStarts} from '../engine/SoundEngine';
import * as S from './MomentScenes';
import {MOMENT_TOTAL, ShotProps, T, tlM} from './momentTimes';
import wordsJson from '../data/moment_words.json';

/* "What happens the moment you die?" — Luke 23:42–43 · 2 Corinthians 5:8 · John 5:28–29 · 1 Corinthians 15.
   Opener family: overheard-line ("Jesus, remember me." from the criminal's own mouth) · Hook H4 in medias res + H3 stakes
   question · S1 mystery → answer (at ~10 s, not before) → SECOND TWIST at 62 % ("But the thief's body stayed on that cross")
   · E1 line loop + E3 quiet revelation as a HIDDEN ENDING ("…is coming back." → "Jesus, remember me."). */
export const momentDuration = Math.round(MOMENT_TOTAL * FPS);
type Shot = {s: number; C: React.FC<ShotProps>; name: string};
const CUT2 = 65 / FPS;   // Hook Master: the frame-65 angle change (CU → wide)
export const SHOTS_MOMENT: Shot[] = [
  {s: 0, C: S.S1, name: 'S1 hook: CU the criminal on the cross turning to Jesus — "Jesus, remember me."'},
  {s: CUT2, C: S.S2, name: 'S2 WIDE low angle: three crosses in the gloom, Mary and John, a soldier; punch-in on "Jesus"'},
  {s: T.hours, C: S.S3, name: 'S3 MS low: "Hours to live." — he sags, the sun disc fades'},
  {s: T.what, C: S.S4, name: 'S4 slow push into his eyes: "What happens to him the moment he dies?"'},
  {s: T.jesus3, C: S.S5, name: 'S5 low MCU: Christ turns to him — "Today you will be with me in paradise." (LUKE 23:43)'},
  {s: T.not1, C: S.S6, name: 'S6 CU in the gloom: his eyes close in peace'},
  {s: T.today2 - 0.1, C: S.S7, name: 'S7 MATCH CUT: the same face in paradise, eyes open — "today."'},
  {s: T.paul, C: S.S8, name: "S8 Paul writing by lamplight (PAUL · APOSTLE)"},
  {s: T.away, C: S.S9, name: 'S9 closer on Paul; the page: "away from the body … at home with the Lord" (2 COR 5:8)'},
  {s: T.so, C: S.S10, name: 'S10 paradise: the gate opens, he walks through to Christ who welcomes him'},
  {s: T.but, C: S.S11, name: "S11 (Silence Rule) evening: the criminal's body still on the cross"},
  {s: T.and, C: S.S12, name: 'S12 his still face; a gold light begins: "God isn\'t done with it."'},
  {s: T.three, C: S.S13, name: 'S13 3 DAYS LATER: the stone rolls, the risen Christ walks out of the tomb'},
  {s: T.he, C: S.S14, name: 'S14 the light runs from tomb to tomb (JOHN 5:28–29)'},
  {s: T.paradise2, C: S.S15, name: 'S15 paradise: together; the light streams down — "not the end"'},
  {s: T.the, C: S.S16, name: 'S16 the tombs at dawn: the stones begin to move — "coming back" → whip into frame 1'},
];
const CAPTIONS = {
  maxWords: 3, maxChars: 12, emphasis: ['today.', 'stayed', 'back.'], emphasisAt: [T.today2, T.stayed, T.back],
  keep: ['Jesus,', 'remember me.', 'A criminal', 'said it,', 'dying', 'on a cross', 'beside Jesus.', 'Hours to live.', 'What happens', 'to him',
    'the moment', 'he dies?', 'Jesus told him,', '"Today', 'you will be', 'with me', 'in paradise."', 'Not someday,', 'today.', 'Paul,', 'the apostle,',
    'said the same,', '"Away', 'from the body,', 'at home', 'with the Lord."', 'So the moment', 'you die', 'in Christ,', 'you are', 'with him.',
    "But the thief's", 'body', 'stayed', 'on that cross,', 'and God', "isn't done", 'with it.', 'Three days', 'later,', "Jesus's own body", 'walked out',
    'of his tomb.', 'He promised', 'ours', 'would follow.', 'Paradise', 'is not the end.', 'The body', 'you leave behind', 'is coming back.'],
  hide: [] as [string, string][],
};
const HOOK_CAP_END = 2.0;   // hook caption sits at 38–45 % (Hook Master) while line 1 plays, then the locked band (62–72 %)

const Body: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  let idx = 0;
  for (let i = 0; i < SHOTS_MOMENT.length; i++) if (t >= SHOTS_MOMENT[i].s) idx = i;
  const Cur = SHOTS_MOMENT[idx].C;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Cur t={t} T={T} />
    </AbsoluteFill>
  );
};

export const MomentVideo: React.FC<{hideCaptions?: boolean}> = ({hideCaptions}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const f = (s: number) => Math.round(s * FPS);
  const cuts = cutsFromStarts(SHOTS_MOMENT.map((s) => s.s), FPS).filter((c) => c !== f(CUT2) && c !== f(T.but) && c !== f(T.today2 - 0.1));
  return (
    <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1]}}>
      <AbsoluteFill style={{background: '#000'}}>
        <LoopWhip firstFrame={<S.S1Picture t={0} />} dir={-1}>
          <Body />
        </LoopWhip>
        {!hideCaptions && (t < HOOK_CAP_END
          ? <Captions tl={tlM} options={CAPTIONS} top={770} size={112} highlight="#FFD93B" base="#FFFFFF" scrim={() => 0} />
          : <Captions tl={tlM} options={CAPTIONS} top={CAPTION_LOCK.top} size={CAPTION_LOCK.size} highlight="#FFD93B" base="#FFFFFF" scrim={() => 0} />)}
        <Audio src={staticFile('moment/voice.mp3')} />
        {/* foley: whoosh before cuts, the frame-65 whip, pops on stamps, a sub hit on "today" (paradise) and on the open tomb,
            thuds on the rolling stones, a riser into "Three days later", the Silence Rule before "But", wind on Golgotha */}
        <SoundEngine preset="cinematic" cues={{
          cuts, whips: [f(CUT2)],
          pops: [2.3, T.dying, T.today1, T.paul + 0.05, T.three, T.he + 0.05, T.the + 0.05].map(f),
          impacts: [f(T.three + 1.05), f(T.coming)],
          reveals: [f(T.today2 - 0.08), f(T.later)],
          twists: [f(T.three)],
          gestures: [f(T.remember), f(T.walked - 0.2), f(T.with2 - 0.4)],
          extra: [{frame: f(T.away), sfx: 'parchment', db: -20}, {frame: f(T.moment2 - 0.1), sfx: 'chime', db: -24}],
          ambience: [{from: 0, to: f(T.not1 + 1.04), sfx: 'ambient-wind', db: -28}, {from: f(T.but), to: f(T.three), sfx: 'ambient-wind', db: -26}],
          silences: [f(T.but)],
        }} />
        {/* the score composed to this voiceover (ElevenLabs Music, unresolved ending), −20 dB copy, ducks under the voice */}
        <MusicBed src={staticFile('sfx/music_moment.mp3')} fileDb={-20} words={wordsJson} silences={[f(T.but)]} />
        {/* stone rolls (heavy, slow start, zero-bounce thud handled by the impact) */}
        <Sequence from={f(T.three + 0.1)} durationInFrames={f(1.1)}><Audio src={staticFile('sfx/rumble.wav')} volume={0.18} /></Sequence>
        <Sequence from={f(T.leave)} durationInFrames={f(2.2)}><Audio src={staticFile('sfx/rumble.wav')} volume={0.12} /></Sequence>
      </AbsoluteFill>
    </CharacterStyleContext.Provider>
  );
};
