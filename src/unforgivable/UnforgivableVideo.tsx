import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {FPS} from '../theme';
import {Captions} from '../components/Captions';
import {HookHeadline} from '../engine/HookHeadline';
import {CharacterStyleContext} from '../characters/Person';
import {CAPTION_LOCK} from '../engine/ViewerFocus';
import {LoopWhip} from '../engine/LoopBack';
import {MusicBed, SoundEngine, cutsFromStarts} from '../engine/SoundEngine';
import * as S from './UnforgivableScenes';
import {UNFORGIVABLE_TOTAL, ShotProps, T, tlU} from './unforgivableTimes';
import wordsJson from '../data/unforgivable_words.json';

/* "The unforgivable sin" (Matthew 12:22–32 · Mark 3:22–30). Opener family: overheard-line — Jesus' own warning on frame 0,
   Jesus turning from the accusers to YOU. Test variable (2026-12-14 numbers): the hook's subject (Jesus) stays on screen
   through the first cut. Shape: hook → the fear today (a believer in a pew) → the story behind the saying (a man healed;
   scribes call it Satan's work) → the warning → Mark 3:30 says why → re-hook: God's work called evil → second turn: Peter
   and Paul cursed/blasphemed and were forgiven → payoff: the men He warned were certain. Cut 0.4 s after, whip into frame 0. */
export const unforgivableDuration = Math.round(UNFORGIVABLE_TOTAL * FPS);
type Shot = {s: number; C: React.FC<ShotProps>; name: string};
const CUT2 = 65 / FPS;   // the frame-65 angle change — still on Jesus
export const SHOTS_UNFORGIVABLE: Shot[] = [
  {s: 0, C: S.S1, name: 'S1 hook: CU Jesus in the crowded house turns from the scribes to you; one finger rises on "one"'},
  {s: CUT2, C: S.S2, name: 'S2 LOW wider: Jesus faces the scribes at the gate, the crowd between'},
  {s: T.many - 0.1, C: S.S3, name: 'S3 TODAY: an empty church, one believer in a pew, head down'},
  {s: T.curse - 0.3, C: S.S4, name: 'S4 three framings: ONE CURSE? / ONE LIE? / ONE DARK THOUGHT?'},
  {s: T.right - 0.1, C: S.S5, name: 'S5 WIDE: two men lead the man in through the gate to Jesus (MATTHEW 12:22)'},
  {s: T.demon - 0.02, C: S.S6, name: 'S6 MCU the man: DEMON-POSSESSED / BLIND / MUTE'},
  {s: T.heals - 0.5, C: S.S7, name: 'S7 OTS from the man: Jesus raises a hand toward him'},
  {s: T.sees - 0.18, C: S.S8, name: 'S8 CU the man: eyes open on "sees", first word on "speaks"'},
  {s: T.but1 - 0.06, C: S.S9, name: 'S9 LOW: the scribes from Jerusalem in the gateway (MARK 3:22)'},
  {s: T.quote1 - 0.08, C: S.S10, name: 'S10 CU lead scribe: "He does this by Satan\'s power" (pointing)'},
  {s: T.then - 0.04, C: S.S11, name: 'S11 OTS from the scribe: Jesus warns them (MARK 3:28)'},
  {s: T.even - 0.06, C: S.S12, name: 'S12 MCU Jesus, low other side: WORDS AGAINST JESUS ✓ FORGIVABLE (MATTHEW 12:32)'},
  {s: T.notThis - 0.04, C: S.S13, name: 'S13 hard cut: Jesus\' eyes — "but not this one"'},
  {s: T.mark - 0.04, C: S.S14, name: 'S14 the verse card MARK 3:30, the quote lights up word by word'},
  {s: T.watched - 0.18, C: S.S15, name: 'S15 the freed man in full light: GOD\'S WORK: A MAN SET FREE'},
  {s: T.called - 0.18, C: S.S16, name: 'S16 LOW CU the scribe pointing: GOD\'S WORK → "EVIL"'},
  {s: T.peter - 0.06, C: S.S17, name: 'S17 night, the charcoal fire: Peter denies three times (MARK 14:71) ✕✕✕'},
  {s: T.forgiven2 - 0.08, C: S.S18, name: 'S18 dawn: Jesus\' hand on Peter\'s shoulder — FORGIVEN (JOHN 21:17)'},
  {s: T.paul - 0.06, C: S.S19, name: 'S19 Saul in the gateway with the arrest letters (ACTS 9:1–2)'},
  {s: T.self - 0.2, C: S.S20, name: 'S20 Paul writes it himself by lamplight: "I WAS A BLASPHEMER" FORGIVEN (1 TIMOTHY 1:13)'},
  {s: T.men - 0.06, C: S.S21, name: 'S21 the scribes, calm and sure, turn and walk out'},
  {s: T.certain0 - 0.08, C: S.S22, name: 'S22 CU the lead scribe, settled: "They were certain." → whip into frame 0'},
];
const CAPTIONS = {
  maxWords: 3, maxChars: 12, emphasis: ['not', 'evil.', 'certain.'], emphasisAt: [T.not, T.evil, T.certain],
  keep: ['Jesus named', 'one sin', 'God will', 'never forgive.', 'Many Christians', 'quietly fear', "they've done it.", 'One curse?', 'One lie?', 'One dark thought', 'in church?',
    'Right before', 'he said it,', 'a man', 'is brought', 'to him,', 'demon-possessed,', 'blind,', 'mute.', 'Jesus heals him.', 'He sees,', 'he speaks.',
    'But religious', 'teachers', 'from Jerusalem', 'say,', '"He does this', "by Satan's", 'power."', 'Then Jesus', 'says it,', '"Every sin,', 'every', 'blasphemy', 'can be', 'forgiven,',
    'even words', 'against Jesus', 'himself,', 'but not', 'this one."', 'Mark tells', 'you why.', 'They were', 'saying,', '"He has', 'an unclean', 'spirit."',
    'They watched', "God's spirit", 'set a man free', 'and called', 'it evil.', 'Peter cursed', 'and denied him', 'three times,', 'forgiven.',
    'Paul hunted', 'Christians,', 'a self-confessed', 'blasphemer,', 'forgiven.', 'The men', 'Jesus warned', "weren't afraid", 'at all.', 'They were', 'certain.'],
  hide: [['"He has', 'spirit."']] as [string, string][],
};

const Body: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  let idx = 0;
  for (let i = 0; i < SHOTS_UNFORGIVABLE.length; i++) if (t >= SHOTS_UNFORGIVABLE[i].s) idx = i;
  const Cur = SHOTS_UNFORGIVABLE[idx].C;
  return <AbsoluteFill style={{background: '#000'}}><Cur t={t} T={T} /></AbsoluteFill>;
};

export const UnforgivableVideo: React.FC<{hideCaptions?: boolean; noMusic?: boolean}> = ({hideCaptions, noMusic}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const f = (s: number) => Math.round(s * FPS);
  const cuts = cutsFromStarts(SHOTS_UNFORGIVABLE.map((s) => s.s), FPS).filter((c) => c !== f(CUT2) && c !== f(T.notThis - 0.04));
  return (
    <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1], eyeTurn: 'physical'}}>
      <AbsoluteFill style={{background: '#000'}}>
        <LoopWhip firstFrame={<S.S1Picture t={0} />} dir={-1}>
          <Body />
        </LoopWhip>
        {!hideCaptions && (t < CUT2
          ? <HookHeadline tl={tlU} lines={['ONE SIN GOD WILL', 'NEVER FORGIVE']} keyWords={['NEVER']} until={CUT2} top={300} size={104} />
          : <Captions tl={tlU} options={CAPTIONS} top={CAPTION_LOCK.top} size={CAPTION_LOCK.size} highlight="#FFD93B" base="#FFFFFF" scrim={() => 0} />)}
        <Audio src={staticFile('unforgivable/voice.mp3')} />
        {/* frame 0: cloth as He turns + the courtyard's crowd murmur/wind, easing under the voice (no bass hit — Christian channel) */}
        <Sequence from={0} durationInFrames={19}><Audio src={staticFile('sfx/whoosh.mp3')} volume={0.3} /></Sequence>
        <Sequence from={0} durationInFrames={25}><Audio src={staticFile('sfx/cloth.mp3')} volume={0.34} /></Sequence>
        <SoundEngine preset="cinematic" cues={{
          cuts, whips: [f(CUT2)],
          pops: [T.many, T.curse, T.lie, T.dark, T.right + 0.1, T.demon, T.blind, T.mute, T.teachers, T.every1, T.forgiven1, T.even, T.himself, T.gods, T.free, T.evil,
            T.peter + 0.1, T.three, T.forgiven2, T.paul + 0.05, T.self, T.forgiven3].map(f),
          impacts: [], reveals: [], twists: [],   // Christian channel: no thuds, no sub-bass, no risers
          gestures: [f(0.02), f(0.86), f(T.heals - 0.35), f(T.cursed - 0.1)],
          ambience: [{from: 0, to: f(T.many - 0.1), sfx: 'ambient-wind', db: -32}, {from: f(T.many - 0.1), to: f(T.right - 0.1), sfx: 'roomtone', db: -30},
            {from: f(T.right - 0.1), to: f(T.peter - 0.06), sfx: 'ambient-wind', db: -34}, {from: f(T.peter - 0.06), to: f(T.forgiven2), sfx: 'ambient-fire', db: -30},
            {from: f(T.forgiven2), to: f(T.self - 0.2), sfx: 'ambient-wind', db: -34}, {from: f(T.self - 0.2), to: f(T.men), sfx: 'ambient-fire', db: -34},
            {from: f(T.men), to: f(UNFORGIVABLE_TOTAL), sfx: 'ambient-wind', db: -32}],
          silences: [f(T.notThis)],
        }} />
        {!noMusic && <MusicBed src={staticFile('sfx/music_unforgivable.mp3')} fileDb={-20} words={wordsJson} silences={[f(T.notThis)]} />}
      </AbsoluteFill>
    </CharacterStyleContext.Provider>
  );
};
