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

/* "The unforgivable sin" v3 (clearer script: blind, mute, possessed → driven out; the sin = calling God's work evil; payoff: they were certain Jesus was evil) (Matthew 12:22–32 · Mark 3:22–30). Opener family: overheard-line — Jesus' own warning on frame 0,
   Jesus turning from the accusers to YOU. v2 (owner review 2026-12-14): the sin is NAMED on screen ("BLASPHEMY AGAINST THE HOLY
   SPIRIT"), the WHY is said and shown (Mark 3:30 + God's work called the devil's work, in front of them), the early-Christian
   explanation (call the Healer evil → you won't come to be healed), then Peter and Paul forgiven, payoff: they were certain.
   HOOK AUDIO: nothing under the first line — no whoosh/cloth on frame 0, ambience and music begin after "forgive." so every
   word of the hook is clear. Cut 0.4 s after the last word, whip into frame 0. */
export const unforgivableDuration = Math.round(UNFORGIVABLE_TOTAL * FPS);
type Shot = {s: number; C: React.FC<ShotProps>; name: string};
const CUT2 = 65 / FPS;   // the frame-65 angle change — still on Jesus
const HOOK_END = T.forgive1 + 0.45;   // the first line has finished: ambience + music may start
export const SHOTS_UNFORGIVABLE: Shot[] = [
  {s: 0, C: S.S1, name: 'S1 hook: CU Jesus in the crowded house turns from the accusers to you; one finger rises on "one"'},
  {s: CUT2, C: S.S2, name: 'S2 LOW wider: Jesus faces the accusers at the gate, the crowd between'},
  {s: T.many - 0.1, C: S.S3, name: 'S3 TODAY: a church, one believer in a pew, head down, afraid'},
  {s: T.curse - 0.3, C: S.S4, name: 'S4 two framings: ONE CURSE? / ONE LIE? (troubled, hands clenched)'},
  {s: T.man1 - 0.1, C: S.S5, name: 'S5 WIDE: the friend leads the blind man in, his hand on the friend\'s shoulder (MATTHEW 12:22)'},
  {s: T.blind - 0.05, C: S.S6, name: 'S6 MCU the man: BLIND / MUTE / DEMON-POSSESSED'},
  {s: T.heals - 0.06, C: S.S7, name: 'S7 OTS: Jesus steps in, lifts His hand → reverse: the shadow tears out of the man on "out"'},
  {s: T.sees - 0.5, C: S.S8, name: 'S8 CU the man: eyes open, he sees his own hands; first word on "speaks"; arms up, palms forward'},
  {s: T.but1 - 0.06, C: S.S9, name: 'S9 LOW: PHARISEES & SCRIBES FROM JERUSALEM in the gateway'},
  {s: T.quote1 - 0.08, C: S.S10, name: 'S10 the lead scribe: "He does this by Satan\'s power" (pointing)'},
  {s: 19.2, C: S.S11, name: 'S11 OTS from the scribe: Jesus answers — EVERY SIN CAN BE FORGIVEN (MARK 3:28)'},
  {s: T.even - 0.06, C: S.S12, name: 'S12 MCU Jesus, low other side: WORDS AGAINST JESUS ✓ FORGIVABLE (MATTHEW 12:32)'},
  {s: T.but2 - 0.04, C: S.S13, name: 'S13 Jesus\' eyes: BLASPHEMY AGAINST THE HOLY SPIRIT — NEVER FORGIVEN (MATTHEW 12:31)'},
  {s: T.why - 0.06, C: S.S14, name: 'S14 WHY? → the verse card MARK 3:30, the quote lights up'},
  {s: T.they - 0.1, C: S.S15, name: 'S15 WIDE: the freed man celebrating, arms up — the accusers watching in the gate'},
  {s: T.called - 0.18, C: S.S16, name: 'S16 LOW CU the scribe pointing: GOD\'S WORK → "THE DEVIL\'S WORK"'},
  {s: T.thats - 0.06, C: S.S17, name: 'S17 HIGH wide THAT\'S THE SIN: → low two-shot: CALLING GOD\'S WORK — EVIL'},
  {s: T.its - 0.06, C: S.S18, name: 'S18 NOT ONE BAD WORD → CALL THE HEALER EVIL: Jesus offers His hand; the accusers turn their faces away'},
  {s: T.peter - 0.06, C: S.S19, name: 'S19 night courtyard: the girl points, Peter denies, palms out, head shaking (MARK 14:71) LIED / CURSED'},
  {s: T.forgiven2 - 0.08, C: S.S20, name: 'S20 dawn, the Galilee shore, fish on the coals: FORGIVEN (JOHN 21:17)'},
  {s: T.paul - 0.06, C: S.S21, name: 'S21 Paul writes it himself: "I WAS A BLASPHEMER" FORGIVEN (1 TIMOTHY 1:13)'},
  {s: T.afraid0 - 0.1, C: S.S22, name: 'S22 the believer looks up, afraid → THEN YOU HAVEN\'T: relief'},
  {s: T.men - 0.06, C: S.S23, name: 'S23 the accusers, calm and sure, turn and walk out'},
  {s: T.certain0 - 0.08, C: S.S24, name: 'S24 CU the lead scribe, settled, eyes to Jesus: "certain Jesus was evil." → whip into frame 0'},
];
const CAPTIONS = {
  maxWords: 3, maxChars: 12, emphasis: ['never.', 'evil.'], emphasisAt: [T.never2, T.evilE],
  keep: ['Jesus named', 'one sin', 'God will', 'never forgive.', 'Many Christians', 'fear', "they've done it.", 'One curse?', 'One lie?',
    'A man', 'is brought', 'to Jesus,', 'blind,', 'mute,', 'possessed', 'by a demon.', 'Jesus drives', 'the demon out.', 'The man sees,', 'he speaks,',
    'but the', 'Pharisees say,', 'He does this', "by Satan's", 'power.', 'Every sin', 'can be', 'forgiven,', 'Jesus says,', 'even words', 'against him.',
    'But blasphemy', 'against the', 'Holy Spirit,', 'never.', 'Why?', 'Because', 'they said,', 'He has', 'an unclean', 'spirit.',
    'They saw', "God's spirit", 'free a man', 'and called it', "the devil's.", "That's the sin,", 'calling', "God's work", 'evil.',
    "It's not", 'one bad word.', 'Call the', 'healer evil,', "and you'll", 'never come', 'to be healed.',
    'Peter lied', 'and cursed,', 'forgiven.', 'Paul', 'blasphemed,', 'forgiven.',
    'Afraid', "you've done it?", 'Then', "you haven't.", 'The men', 'Jesus warned', "weren't afraid.", 'They were', 'certain', 'Jesus', 'was evil.'],
  hide: [['Why?', 'Why?'], ['He has', 'spirit.']] as [string, string][],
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
  const cuts = cutsFromStarts(SHOTS_UNFORGIVABLE.map((s) => s.s), FPS).filter((c) => c !== f(CUT2) && c >= f(HOOK_END));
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
        {/* HOOK AUDIO (owner 2026-12-14: "named" was buried): NO effect, ambience or music under the first line. The rig's own
            turn is silent; the room comes in after "forgive." */}
        <SoundEngine preset="cinematic" cues={{
          cuts, whips: [],
          pops: [T.many, T.curse, T.lie, T.man1 + 0.1, T.blind, T.mute, T.demon, T.pharisees, T.every1, T.forgiven1, T.even, T.him, T.blasphemy, T.holy, T.why, T.gods, T.freed, T.devils,
            T.thats, T.workG, T.evilW, T.its + 0.15, T.call, T.wont, T.peter + 0.1, T.lied, T.curses, T.forgiven2, T.paul, T.blasphemer, T.forgiven3, T.then].map(f),
          impacts: [], reveals: [], twists: [],   // Christian channel: no thuds, no sub-bass, no risers
          gestures: [f(T.heals - 0.2), f(T.drives - 0.15), f(T.out - 0.05), f(T.sees + 0.1), f(T.speaks + 0.3), f(T.satan - 0.2), f(T.call - 0.3), f(T.lied - 0.1)],
          ambience: [{from: f(HOOK_END), to: f(T.many - 0.1), sfx: 'ambient-wind', db: -34}, {from: f(T.many - 0.1), to: f(T.man1 - 0.1), sfx: 'roomtone', db: -30},
            {from: f(T.man1 - 0.1), to: f(T.why - 0.06), sfx: 'ambient-wind', db: -34}, {from: f(T.why - 0.06), to: f(T.they - 0.1), sfx: 'roomtone', db: -32},
            {from: f(T.they - 0.1), to: f(T.peter - 0.06), sfx: 'ambient-wind', db: -34}, {from: f(T.peter - 0.06), to: f(T.forgiven2 - 0.08), sfx: 'ambient-fire', db: -30},
            {from: f(T.forgiven2 - 0.08), to: f(T.paul - 0.06), sfx: 'ambient-wind', db: -34}, {from: f(T.paul - 0.06), to: f(T.afraid0 - 0.1), sfx: 'ambient-fire', db: -34},
            {from: f(T.afraid0 - 0.1), to: f(T.men - 0.06), sfx: 'roomtone', db: -30}, {from: f(T.men - 0.06), to: f(UNFORGIVABLE_TOTAL), sfx: 'ambient-wind', db: -32}],
          silences: [f(T.never2 - 0.05)],
        }} />
        {!noMusic && <MusicBed src={staticFile('sfx/music_unforgivable.mp3')} from={f(HOOK_END)} fileDb={-20} words={wordsJson} silences={[f(T.never2 - 0.05)]} />}
      </AbsoluteFill>
    </CharacterStyleContext.Provider>
  );
};
