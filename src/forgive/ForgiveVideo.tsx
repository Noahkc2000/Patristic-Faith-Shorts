import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {FPS} from '../theme';
import {Captions} from '../components/Captions';
import {HookHeadline} from '../engine/HookHeadline';
import {CharacterStyleContext} from '../characters/Person';
import {CAPTION_LOCK} from '../engine/ViewerFocus';
import {LoopWhip} from '../engine/LoopBack';
import {MusicBed, SoundEngine, cutsFromStarts} from '../engine/SoundEngine';
import * as S from './ForgiveScenes';
import * as I from './ForgiveInserts';
import {FORGIVE_TOTAL, ShotProps, T, tlF} from './forgiveTimes';
import wordsJson from '../data/forgive_words.json';

/* "Why did Jesus have to die? Couldn't God just forgive?" — the owner's own voice. Opener family: direct-you (POV: YOU hold
   the debt tablet). S: you forgive a debt and see where it goes (onto you) → Jesus' own parable (Matthew 18: the king takes
   the loss) → re-hook "But our debt isn't silver" (Romans 6:23: death) → the answer (Mark 10:45 ransom) → the second turn
   (Hebrews 2:14–15: through death He broke death's power) → payoff "The cross is what it costs to forgive." over the empty
   cross with the wiped debt tablet nailed to it (Colossians 2:14), cut 0.4 s after, whip back into frame 1. */
export const forgiveDuration = Math.round(FORGIVE_TOTAL * FPS);
type Shot = {s: number; C: React.FC<ShotProps>; name: string};
const CUT2 = 65 / FPS;   // Hook Master: the frame-65 angle change (POV → over your shoulder)
export const SHOTS_FORGIVE: Shot[] = [
  {s: 0, C: S.S1Cross, name: 'S1 hook (v8): LOW CU of Jesus on the cross in late-morning light, eyes on you; punch-in on "forgive"'},
  {s: CUT2, C: S.S2, name: 'S2 OTS behind you: your silver on the table, he waits (OWES YOU: 1 YEAR\'S WAGES)'},
  {s: T.silver1 - 0.16, C: I.ISilver, name: 'ISilver insert: your silver stacks on the counting cloth, your hand slides one forward'},
  {s: T.his - 0.1, C: S.S3, name: 'S3 CU: "His hands are empty" — palms up'},
  {s: T.wipe - 0.28, C: I.I4, name: 'I4 insert: your spatula wipes his tablet clean (DEBT: WIPED)'},
  {s: T.walks - 0.16, C: S.S5, name: 'S5 he walks out the door into the sunlit street (FREE)'},
  {s: T.but1, C: I.I6, name: 'I6 insert: the writing lifts off his tablet and carves into yours; your silver goes (THE DEBT → YOU)'},
  {s: T.jesus1, C: S.S7, name: 'S7 Capernaum courtyard: Jesus tells the story, Peter and John listen (MATTHEW 18)'},
  {s: T.servant - 0.16, C: S.S8, name: 'S8 LOW behind the kneeling servant up to the king (10,000 TALENTS)'},
  {s: T.mountain - 0.2, C: S.S9, name: 'S9 CRANE up the mountain of silver'},
  {s: T.sixty, C: S.S10, name: 'S10 WIDE: the heap dwarfs the servant; the count runs to 60,000,000 DAYS\' WAGES'},
  {s: T.king2 - 0.14, C: S.S11, name: 'S11 LOW CU: the king forgives, one open hand lowers (MATTHEW 18:27)'},
  {s: T.takes - 0.16, C: S.S12, name: 'S12 the SAME wide: the heap is gone; he stands alone by the empty place'},
  {s: T.but2, C: I.I13, name: 'I13 cold insert: the tablet greys; the silver turns to ash (NOT SILVER)'},
  {s: T.paul, C: S.S14, name: 'S14 gloom: the sealed rock tomb, push into the doorway (ROMANS 6:23 · DEATH)'},
  {s: T.so, C: S.S15, name: 'S15 evening: the three crosses stand empty'},
  {s: T.jesus2, C: S.S16, name: 'S16 Christ walks the road toward the city, the knoll behind (MARK 10:45)'},
  {s: T.but3, C: S.S17, name: 'S17 dawn: light grows in the tomb; on "break" the stone rolls back; on "power" the risen Christ stands before the open tomb, a hand offered to us on "over us" (HEBREWS 2:14–15)'},
  {s: T.god2, C: S.S18, name: 'S18 the empty cross with the wiped tablet nailed to it, tilt up to the beam (COLOSSIANS 2:14)'},
];
const CAPTIONS = {
  maxWords: 3, maxChars: 12, emphasis: ['vanish.', 'death.', 'forgive.'], emphasisAt: [T.vanish, T.death1, T.forgive3],
  keep: ["Couldn't God", 'just forgive us?', 'Try it', 'yourself.', 'A man', 'owes you', "a year's wages", 'in silver.', 'His hands', 'are empty,',
    'so you wipe', 'his tablet', 'clean.', 'He walks', 'out free,', 'but the silver', "didn't", 'vanish.', 'The debt', 'moved off', 'his tablet', 'onto you.',
    'Jesus told', 'this story.', 'A servant', 'owes a king', '10,000', 'talents,', 'a mountain', 'of silver,', '60 million', 'days of', 'wages.',
    'The king', 'forgives', 'all of it', 'and takes', 'the whole loss', 'himself.', 'But our debt', "isn't silver.", 'Paul says', 'sin pays', 'one wage,', 'death.',
    'So forgiving us', 'means someone', 'has to take', 'death.', 'Jesus said', 'he came', 'to give', 'his life', 'as a ransom', 'for many,', 'but Hebrews', 'says he went',
    'into death', 'to break', 'its power', 'over us.', 'God did', 'just forgive.', 'The cross', 'is what', 'it costs', 'to forgive.'],
  hide: [] as [string, string][],
};

const Body: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  let idx = 0;
  for (let i = 0; i < SHOTS_FORGIVE.length; i++) if (t >= SHOTS_FORGIVE[i].s) idx = i;
  const Cur = SHOTS_FORGIVE[idx].C;
  return <AbsoluteFill style={{background: '#000'}}><Cur t={t} T={T} /></AbsoluteFill>;
};

export const ForgiveVideo: React.FC<{hideCaptions?: boolean; noMusic?: boolean}> = ({hideCaptions, noMusic}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const f = (s: number) => Math.round(s * FPS);
  const cuts = cutsFromStarts(SHOTS_FORGIVE.map((s) => s.s), FPS).filter((c) => c !== f(CUT2) && c !== f(T.but2) && c !== f(T.paul));
  return (
    <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1], eyeTurn: 'physical'}}>
      <AbsoluteFill style={{background: '#000'}}>
        <LoopWhip firstFrame={<S.S1CrossPicture t={0} />} dir={-1}>
          <Body />
        </LoopWhip>
        {!hideCaptions && (t < CUT2
          ? <HookHeadline tl={tlF} lines={["COULDN'T GOD JUST", 'FORGIVE US?']} keyWords={['FORGIVE']} until={CUT2} top={300} size={108} />
          : <Captions tl={tlF} options={CAPTIONS} top={CAPTION_LOCK.top} size={CAPTION_LOCK.size} highlight="#FFD93B" base="#FFFFFF" scrim={() => 0} />)}
        <Audio src={staticFile('forgive/voice.mp3')} />
        {/* foley: a low hit on frame 0, whoosh before cuts, the frame-65 whip, pops on labels, a real wax scrape under the
            wipe (FilmCow, tools/prep_sfx_forgive.sh), the Silence Rule before "But our debt", a low hit on "death", the
            stone's real grinding roll + sub on "break", lamp fire / hall room tone / wind on Golgotha */}
        {/* v8: frame 0 = a wind gust across Golgotha (whoosh + his hip cloth stirring + wind) (no knock: the tablet is no longer in the opening; no bass hit), easing
            down under the voice by 1.2 s */}
        <Sequence from={0} durationInFrames={19}><Audio src={staticFile('sfx/whoosh.mp3')} volume={0.34} /></Sequence>
        <Sequence from={0} durationInFrames={25}><Audio src={staticFile('sfx/cloth.mp3')} volume={0.3} /></Sequence>
        <Sequence from={0} durationInFrames={45}><Audio src={staticFile('sfx/ambient-wind.mp3')} volume={(fr) => 0.9 - 0.5 * Math.min(1, fr / 36) * Math.min(1, fr / 36) * (3 - 2 * Math.min(1, fr / 36))} /></Sequence>
        <Sequence from={f(T.wipe - 0.05)} durationInFrames={30}><Audio src={staticFile('sfx_lib/forgive/wax_wipe.wav')} volume={0.16} /></Sequence>
        <Sequence from={f(T.break - 0.03)} durationInFrames={45}><Audio src={staticFile('sfx_lib/forgive/stone_roll.wav')} volume={0.2} /></Sequence>
        <SoundEngine preset="cinematic" cues={{
          cuts, whips: [f(CUT2), f(T.but1)],
          pops: [T.wages1, T.clean, T.free, T.onto, T.story, T.talents, T.sixty, T.forgives, T.loss, T.silver4, T.paul, T.give, T.hebrews, T.cross].map(f),
          // v7 (owner 2026-12-12: the "bass boost" on the zooms doesn't fit this kind of video): NO thuds, NO sub-bass hits.
          // Frame 0 still has sound (cloth as your hand lifts the tablet + the lamp's fire); "break" keeps the real stone roll.
          impacts: [],
          reveals: [],
          twists: [],   // owner v4: no risers ("that little rising noise"); every other sound stays
          gestures: [f(0.02), f(T.hands - 0.1), f(T.forgives - 0.2), f(T.over - 0.18)],
          ambience: [{from: 0, to: f(CUT2), sfx: 'ambient-wind', db: -30}, {from: f(CUT2), to: f(T.jesus1), sfx: 'ambient-fire', db: -32}, {from: f(T.jesus1), to: f(T.servant), sfx: 'ambient-wind', db: -34},
            {from: f(T.servant), to: f(T.but2), sfx: 'roomtone', db: -30}, {from: f(T.paul), to: f(FORGIVE_TOTAL), sfx: 'ambient-wind', db: -30}],
          silences: [f(T.but2)],
        }} />
        {!noMusic && <MusicBed src={staticFile('sfx/music_forgive.mp3')} fileDb={-20} words={wordsJson} silences={[f(T.but2)]} />}
      </AbsoluteFill>
    </CharacterStyleContext.Provider>
  );
};
