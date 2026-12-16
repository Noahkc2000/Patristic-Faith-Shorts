import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {FPS} from '../theme';
import {Captions} from '../components/Captions';
import {HookHeadline} from '../engine/HookHeadline';
import {CharacterStyleContext} from '../characters/Person';
import {CAPTION_LOCK} from '../engine/ViewerFocus';
import {LoopWhip} from '../engine/LoopBack';
import {MusicBed, SoundEngine, cutsFromStarts} from '../engine/SoundEngine';
import * as S from './WmScenes';
import {ShotProps, T, WM_TOTAL, tlW, wordsW} from './wmTimes';

/* "The Bible never says there were three wise men" — Matthew 2:1–16 · John 19:39 · Irenaeus, Against Heresies 3.9.2.
   Opener family: wrong-answer — frame 0 IS the Christmas card (a crowned king offering gold at a stable); Matthew's text then
   removes the number, the crowns and the stable; the hook promise ("one gift belonged in a tomb") is held to 65 % and paid by
   the myrrh → Nicodemus → Irenaeus; payoff = last line "…myrrh for His grave." on the jar before the Child; whip into frame 0. */
export const wmDuration = Math.round(WM_TOTAL * FPS);
type Shot = {s: number; C: React.FC<ShotProps>; name: string};
const CUT2 = 2.45;
export const SHOTS_WM: Shot[] = [
  {s: 0, C: S.S1, name: 'S1 hook CU: the old king offers gold at the stable; the lid opens on "gold"'},
  {s: CUT2, C: S.S1b, name: 'S1b WIDE card: 1-2-3 ✕ · crowns lift away · the stable vanishes (MATTHEW 2:1–12)'},
  {s: T.kings2 - 0.12, C: S.S1b, name: 'S1b-2 closer on the crowns as they lift away'},
  {s: T.stable2 - 0.1, C: S.S1b, name: 'S1b-3 wide again: the stable vanishes'},
  {s: 6.45, C: S.S2, name: 'S2 the three gifts → slide to the myrrh jar → match cut: the jar at a tomb door on "tomb"'},
  {s: 9.0, C: S.S3, name: 'S3 the magi (Persian caps) walk west under the star: MAGI · STAR-WATCHERS · FROM THE EAST'},
  {s: T.stars - 0.35, C: S.S3, name: 'S3-2 low and closer: their faces turned up to the stars'},
  {s: 13.45, C: S.S4, name: 'S4 the card manger, empty ✕'},
  {s: 15.6, C: S.S5, name: 'S5 two magi step into a HOUSE; Mary with the toddler (MATTHEW 2:11); punch-in on "child"'},
  {s: 18.45, C: S.S6, name: 'S6 Herod\'s order unrolls: "every boy … two years old and under" lit (MATTHEW 2:16)'},
  {s: 21.15, C: S.S6b, name: 'S6b timeline STAR SEEN → MAGI ARRIVE: UP TO 2 YEARS'},
  {s: 22.8, C: S.S7, name: 'S7 RE-HOOK low on the card kings: 3?'},
  {s: 24.95, C: S.S8, name: 'S8 3 GIFTS: gold · frankincense · myrrh light one by one'},
  {s: T.gold2 - 0.08, C: S.S8, name: 'S8-2 CU gold'},
  {s: T.frank - 0.08, C: S.S8, name: 'S8-3 CU frankincense'},
  {s: T.myrrh1 - 0.08, C: S.S8, name: 'S8-4 CU myrrh'},
  {s: 28.7, C: S.S9, name: 'S9 tomb bench: linen + myrrh: BURIAL SPICE'},
  {s: 30.8, C: S.S10, name: 'S10 dusk: Nicodemus carries a jar of myrrh to the tomb (JOHN 19:39)'},
  {s: T.nicodemus - 0.1, C: S.S10, name: 'S10-2 medium on Nicodemus and the heavy jar'},
  {s: 35.45, C: S.S11, name: 'S11 Irenaeus writing in Lyon, looks up on "read the gifts like this" (c. AD 180)'},
  {s: T.irenaeus - 0.1, C: S.S11, name: 'S11-2 medium close on Irenaeus'},
  {s: 40.45, C: S.S12, name: 'S12 PAYOFF: the gifts before the Child — KING · GOD · GRAVE → whip into frame 0'},
];
const CAPTIONS = {
  maxWords: 3, maxChars: 12, emphasis: ['tomb.', 'grave.'], emphasisAt: [T.tomb, T.grave],
  keep: ['Matthew', 'never says', 'three.', 'Or kings.', 'Or stable.', 'And one of', 'their gifts', 'belonged', 'in a tomb.', 'He calls', 'them magi...',
    'men who', 'studied', 'the stars,', 'from the east.', "They don't", 'find a baby', 'in a manger.', 'They walk', 'into a house', 'and see', 'the child.',
    "Herod's order,", 'every boy', 'two and under,', 'says time', 'had passed.', 'So where', 'did "three"', 'come from?', 'Probably', 'their gifts.',
    'Gold.', 'Frankincense.', 'Myrrh.', 'Myrrh was', 'used to wrap', 'the dead.', 'But years', 'later,', 'when Jesus', 'was buried,', 'Nicodemus', 'carried in', 'myrrh.',
    'Around 180,', 'a bishop', 'named', 'Irenaeus', 'read the gifts', 'like this.', 'Gold for', 'a King,', 'incense', 'for God,', 'myrrh for', 'His grave.'],
  hide: [] as [string, string][],
};
const HOOK_END = CUT2;

const Body: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  let idx = 0;
  for (let i = 0; i < SHOTS_WM.length; i++) if (t >= SHOTS_WM[i].s - 1e-6) idx = i;
  const Cur = SHOTS_WM[idx].C;
  return <AbsoluteFill style={{background: '#000'}}><Cur t={t} T={T} /></AbsoluteFill>;
};

export const WmVideo: React.FC<{hideCaptions?: boolean; noMusic?: boolean}> = ({hideCaptions, noMusic}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const f = (s: number) => Math.round(s * FPS);
  const cuts = cutsFromStarts(SHOTS_WM.map((s) => s.s), FPS).filter((c) => c !== f(CUT2));
  return (
    <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1], eyeTurn: 'physical'}}>
      <AbsoluteFill style={{background: '#000'}}>
        <LoopWhip firstFrame={<S.S1Picture t={0} />} dir={-1}>
          <Body />
        </LoopWhip>
        {!hideCaptions && (t < HOOK_END
          ? <HookHeadline tl={tlW} lines={['THREE KINGS', 'AT A STABLE?']} keyWords={['KINGS', 'STABLE?']} until={HOOK_END} top={300} size={104} />
          : <Captions tl={tlW} options={CAPTIONS} top={CAPTION_LOCK.top} size={CAPTION_LOCK.size} highlight="#FFD93B" base="#FFFFFF" scrim={() => 0} />)}
        <Audio src={staticFile('wisemen/voice.mp3')} />
        <SoundEngine preset="cinematic" cues={{
          cuts, whips: [],
          pops: [T.matthew, T.three1, T.magi, T.stars, T.east, T.manger, T.house, T.herod, T.two, T.passed, T.three2, T.gifts2,
            T.wrap, T.later, T.nicodemus, T.y180, T.irenaeus, T.king, T.god, T.grave].map(f),
          impacts: [], reveals: [], twists: [],   // Christian channel: no thuds, no sub-bass, no risers
          gestures: [f(T.kings2), f(T.stable2), f(T.see)],
          ambience: [{from: f(HOOK_END), to: f(6.45), sfx: 'roomtone', db: -30},   // nothing but the voice under the hook sentence (owner, Unforgivable v2)
            {from: f(6.45), to: f(9.0), sfx: 'roomtone', db: -30},
            {from: f(9.0), to: f(13.45), sfx: 'ambient-wind', db: -34}, {from: f(13.45), to: f(28.7), sfx: 'roomtone', db: -30},
            {from: f(28.7), to: f(35.45), sfx: 'ambient-wind', db: -36}, {from: f(35.45), to: f(WM_TOTAL), sfx: 'roomtone', db: -30}],
          silences: [f(T.this + 0.35)],
        }} />
        {!noMusic && <MusicBed src={staticFile('sfx/music_wisemen.mp3')} from={f(HOOK_END)} fileDb={-20} words={wordsW} silences={[f(T.this + 0.35)]} />}
      </AbsoluteFill>
    </CharacterStyleContext.Provider>
  );
};
