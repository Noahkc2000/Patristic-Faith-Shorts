import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {FPS} from '../theme';
import {Captions} from '../components/Captions';
import {HookHeadline} from '../engine/HookHeadline';
import {CharacterStyleContext} from '../characters/Person';
import {CAPTION_LOCK} from '../engine/ViewerFocus';
import {LoopWhip} from '../engine/LoopBack';
import {MusicBed, SoundEngine, cutsFromStarts} from '../engine/SoundEngine';
import * as S from './HellScenes';
import {HELL_TOTAL, ShotProps, T, tlH} from './hellTimes';
import wordsJson from '../data/hell_words.json';

/* "Is hell everlasting fire?" v1 (Matthew 25:30/41/46 · Daniel 7:10 · Hebrews 12:29 · Basil on Psalm 29:7 · Matthew 25:34).
   Opener family: impossible-image — Jesus on the Mount of Olives at dusk; behind Him a fire beyond the ridge and black night
   beside it; on "darkness" the fire's LIGHT goes out while it keeps burning. HOOK AUDIO: nothing under the first line;
   ambience and the score start after "darkness." Cut 0.4 s after the last word, whip into frame 0. */
export const hellDuration = Math.round(HELL_TOTAL * FPS);
type Shot = {s: number; C: React.FC<ShotProps>; name: string};
const CUT2 = 2.35;
const HOOK_END = T.dark1 + 0.55;
export const SHOTS_HELL: Shot[] = [
  {s: 0, C: S.S1, name: 'S1 hook: low MCU Jesus at dusk; fire beyond the ridge / black night; the fire surges, then its light goes out'},
  {s: CUT2, C: S.S1b, name: 'S1b closer, the other side: still Jesus, "…and darkness."'},
  {s: 3.15, C: S.S2, name: 'S2 the Matthew 25 page: 25:30 OUTER DARKNESS → down 11 verses → 25:41 ETERNAL FIRE'},
  {s: 5.95, C: S.S3, name: 'S3 Peter lit by a Herodian lamp: FIRE GIVES LIGHT'},
  {s: 7.62, C: S.S4, name: 'S4 split: FLAMES? / BLACK NIGHT?'},
  {s: 9.98, C: S.S5, name: 'S5 hourglass that never empties before the fire: FOREVER?'},
  {s: 11.42, C: S.S6, name: 'S6 OTS from John: Jesus says "eternal punishment… eternal life" (MATTHEW 25:46)'},
  {s: 14.92, C: S.S7, name: 'S7 word card: αἰώνιον = αἰώνιον — SAME GREEK WORD'},
  {s: 16.08, C: S.S8, name: 'S8 RE-HOOK: one spark rises into the night — WHERE DOES IT COME FROM?'},
  {s: 17.84, C: S.S9, name: 'S9 burst: Daniel wakes in Babylon → his eyes → the throne of light → the river of fire (DANIEL 7:10)'},
  {s: 20.92, C: S.S10, name: 'S10 papyrus: HEBREWS 12:29 OUR GOD IS A CONSUMING FIRE'},
  {s: 24.32, C: S.S11, name: 'S11 LOW: Basil preaching in a 4th-c. basilica (IN THE 300s · ON PSALM 29:7)'},
  {s: 28.76, C: S.S12, name: 'S12 one flame: IT SHINES (lights the stones) / IT BURNS (a dry leaf curls)'},
  {s: 30.9, C: S.S13, name: 'S13 the flame splits: LIGHT FOR THE SAVED → truck → BURNING, NO LIGHT'},
  {s: 37.52, C: S.S15, name: 'S15 CALLBACK: the frame-0 picture from high 3/4 — FIRE + DARKNESS'},
  {s: 39.34, C: S.S16, name: 'S16 page 25:41: PREPARED FOR WHO?'},
  {s: 41.18, C: S.S17, name: 'S17 shadow shapes drawing into the dark fire: THE DEVIL & HIS ANGELS'},
  {s: 42.98, C: S.S18, name: 'S18 25:41 / 25:34 side by side: PREPARED FOR YOU'},
  {s: 45.55, C: S.S19, name: 'S19 MCU Jesus, eyes on you, one palm-up hand offered: "That fire wasn\'t made for you." → whip into frame 0'},
];
const CAPTIONS = {
  maxWords: 3, maxChars: 12, emphasis: ['darkness.', 'you.'], emphasisAt: [T.dark3, T.youL],
  keep: ['Matthew 25,', '11 verses', 'apart.', 'But fire', 'gives light.', 'So, flames', 'or black', 'night?', 'And does it', 'burn forever?',
    'Jesus says,', 'Eternal', 'punishment,', 'eternal life.', 'Same Greek', 'word.', 'Where does', 'that fire', 'come from?',
    'Daniel sees', 'a river', 'of fire', 'flowing', 'from God.', 'Hebrews says,', 'Our God is', 'a consuming', 'fire.',
    'But in', 'the 300s,', 'a bishop', 'named Basil', "saw fire's", 'two powers:', 'it shines', 'and it burns.',
    'God divides', 'them,', 'he said,', 'the light', 'for the saved,', 'the burning', 'with no light', 'for the lost.',
    'Fire and', 'darkness.', 'Who was', 'that fire', 'prepared for?', 'The devil', 'and his', 'angels.', "God's kingdom?", 'Prepared', 'for you.',
    'That fire', "wasn't made", 'for you.'],
  hide: [] as [string, string][],
};

const Body: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  let idx = 0;
  for (let i = 0; i < SHOTS_HELL.length; i++) if (t >= SHOTS_HELL[i].s) idx = i;
  const Cur = SHOTS_HELL[idx].C;
  return <AbsoluteFill style={{background: '#000'}}><Cur t={t} T={T} /></AbsoluteFill>;
};

export const HellVideo: React.FC<{hideCaptions?: boolean; noMusic?: boolean}> = ({hideCaptions, noMusic}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const f = (s: number) => Math.round(s * FPS);
  const cuts = cutsFromStarts(SHOTS_HELL.map((s) => s.s), FPS).filter((c) => c !== f(CUT2) && c >= f(HOOK_END));
  return (
    <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1], eyeTurn: 'physical'}}>
      <AbsoluteFill style={{background: '#000'}}>
        <LoopWhip firstFrame={<S.S1Picture t={0} />} dir={-1}>
          <Body />
        </LoopWhip>
        {!hideCaptions && (t < 3.15
          ? <HookHeadline tl={tlH} lines={['JESUS CALLED HELL', 'FIRE… AND DARKNESS']} keyWords={['FIRE…', 'DARKNESS']} until={3.15} top={300} size={100} />
          : <Captions tl={tlH} options={CAPTIONS} top={CAPTION_LOCK.top} size={CAPTION_LOCK.size} highlight="#FFD93B" base="#FFFFFF" scrim={() => 0} />)}
        <Audio src={staticFile('hell/voice.mp3')} />
        <SoundEngine preset="cinematic" cues={{
          cuts, whips: [],
          pops: [T.matthew, T.apart, T.light1, T.flames, T.black, T.forever, T.eternal1, T.same, T.where, T.daniel, T.river, T.hebrews, T.our,
            T.s300, T.basil, T.shines, T.burns, T.divides, T.lightS, T.noLight, T.fire3, T.dark3, T.prepared1, T.devil, T.kingdom, T.prepared2].map(f),
          impacts: [], reveals: [], twists: [],   // Christian channel: no thuds, no sub-bass, no risers
          gestures: [f(T.flowing - 0.1), f(T.burns - 0.2), f(T.divides), f(T.made - 0.6)],
          ambience: [{from: f(HOOK_END), to: f(5.95), sfx: 'ambient-fire', db: -34}, {from: f(5.95), to: f(11.42), sfx: 'ambient-fire', db: -32},
            {from: f(11.42), to: f(17.84), sfx: 'ambient-wind', db: -34}, {from: f(17.84), to: f(24.32), sfx: 'ambient-fire', db: -32},
            {from: f(24.32), to: f(28.76), sfx: 'roomtone', db: -30}, {from: f(28.76), to: f(37.52), sfx: 'ambient-fire', db: -32},
            {from: f(37.52), to: f(HELL_TOTAL), sfx: 'ambient-wind', db: -34}],
          silences: [f(T.that - 0.05)],
        }} />
        {!noMusic && <MusicBed src={staticFile('sfx/music_hell.mp3')} from={f(HOOK_END)} fileDb={-20} words={wordsJson} silences={[f(T.that - 0.05)]} />}
      </AbsoluteFill>
    </CharacterStyleContext.Provider>
  );
};
