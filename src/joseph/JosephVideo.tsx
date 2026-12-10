import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {FPS} from '../theme';
import {Captions} from '../components/Captions';
import {HookHeadline} from '../engine/HookHeadline';
import {CharacterStyleContext} from '../characters/Person';
import {CAPTION_LOCK} from '../engine/ViewerFocus';
import {LoopWhip} from '../engine/LoopBack';
import {MusicBed, SoundEngine, cutsFromStarts} from '../engine/SoundEngine';
import * as S from './JosephScenes';
import * as I from './JosephInserts';
import {JOSEPH_TOTAL, ShotProps, T, tlJ} from './josephTimes';
import wordsJson from '../data/joseph_words.json';

/* "Joseph never says a single word in the Bible" — Matthew 1:18–25 · 2:13–23 · Luke 2:41–51.
   Opener family: cold-open (his eyes snap open in the night) · S1 mystery ("never speaks") → the three dreams, each answered
   by the same act (he GETS UP: Matthew's ἐγερθείς ×3) → re-hook "Three times…" at 60 % → the second turn "But the Bible does
   give him one word" → payoff = last word "Jesus." spoken by Joseph himself (his only "line": Matthew 1:25), cut 0.4 s
   after, whip back into frame 1 (his eyes opening: "The man who raised Jesus never speaks."). */
export const josephDuration = Math.round(JOSEPH_TOTAL * FPS);
type Shot = {s: number; C: React.FC<ShotProps>; name: string};
const CUT2 = 65 / FPS;   // Hook Master: the frame-65 angle change (ECU → wide)
export const SHOTS_JOSEPH: Shot[] = [
  {s: 0, C: S.S1, name: 'S1 hook ECU: his eyes snap open in the night; the lamp flares at 1.0 s'},
  {s: CUT2, C: S.S2, name: 'S2 WIDE high: the moonlit courtyard — he is already cinching the donkey\'s pack'},
  {s: 3.55, C: I.S3, name: 'S3 insert: WHO SPEAKS? the ledger — Mary, Zechariah, Elizabeth, the shepherds… JOSEPH: 0 WORDS'},
  {s: T.joseph, C: S.S4, name: 'S4 OTS at the bench: Mary by the door, her hand on her belly (JOSEPH · MATTHEW 1:18)'},
  {s: 8.15, C: S.S4b, name: 'S4b CU Joseph: "Not by him." — shock → grief'},
  {s: T.he1, C: S.S5, name: 'S5 night, by the lamp: "He plans to quietly call it off." — eyes close'},
  {s: T.an, C: S.S6, name: 'S6 the dream: the angel in broad light, palm up (MATTHEW 1:20)'},
  {s: T.he2, C: S.S7a, name: 'S7a CU dawn: eyes snap open (echo of the hook)'},
  {s: 15.6, C: S.S7b, name: 'S7b "…and does it.": he brings Mary home through the door'},
  {s: T.herod1, C: I.S8, name: 'S8 torches on the road to Bethlehem — HEROD (MATTHEW 2:13)'},
  {s: T.flee, C: I.S9, name: 'S9 the map: the route draws on to EGYPT'},
  {s: T.he3, C: S.S10, name: 'S10 night: out through the gate with the donkey, Mary carrying the child (MATTHEW 2:14)'},
  {s: T.herod2, C: I.S11, name: 'S11 the crown falls and rolls to a stop — HEROD DIES (MATTHEW 2:19)'},
  {s: T.go, C: S.S12, name: 'S12 Egypt, date palms: dream light — "Go home." — he gets up (rises in frame)'},
  {s: T.three, C: I.S13, name: 'S13 the Matthew page: ἐγερθεὶς — HE GOT UP ×3 (1:24 · 2:14 · 2:21), glowing on the quote'},
  {s: T.even, C: I.S14, name: 'S14 the Temple court: Mary speaks (LUKE 2:48 card); Joseph a step behind, silent'},
  {s: T.he6, C: S.S15a, name: 'S15a morning at the bench: he works the beam, says nothing'},
  {s: 34.7, C: S.S15b, name: 'S15b low angle, dawn: "He just gets up." — he rises'},
  {s: T.but, C: I.S16, name: 'S16 the manger by lamplight: Mary, the Child, Joseph leaning in (MATTHEW 1:25)'},
  {s: T.the, C: I.S17, name: 'S17 ECU Joseph: his lips form the only word — "Jesus." = "THE LORD SAVES" → whip into frame 1'},
];
const CAPTIONS = {
  maxWords: 3, maxChars: 12, emphasis: ['never', 'up."', 'Jesus.'], emphasisAt: [T.never, T.up3, T.jesus3],
  keep: ['The man', 'who raised', 'Jesus', 'never speaks,', 'not one', 'sentence', 'anywhere', 'in the Bible.', "Joseph's", 'bride-to-be', 'is pregnant,',
    'not by him.', 'He plans', 'to quietly', 'call it off.', 'An angel says,', '"Take Mary', 'as your wife."', 'He wakes up', 'and does it.', 'Herod wants',
    'the child dead.', '"Flee', 'to Egypt."', 'He gets up', 'that same', 'night.', 'Herod dies.', '"Go home."', 'He gets up.', 'Three times', 'Matthew writes',
    'the same words,', '"He got up."', 'Even when', 'Jesus', 'goes missing', 'at 12,', "it's Mary", 'who speaks.', "He doesn't say", 'what he', 'believes,',
    'he just', 'gets up.', 'But the Bible', 'does give him', 'one word,', 'the name', 'he gave', 'the boy,', 'Jesus.'],
  hide: [] as [string, string][],
};
const HOOK_CAP_END = CUT2;   // hook caption sits at 38–45 % (Hook Master) while line 1 plays, then the locked band (62–72 %)

const Body: React.FC<{hookV3?: boolean}> = ({hookV3}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  let idx = 0;
  for (let i = 0; i < SHOTS_JOSEPH.length; i++) if (t >= SHOTS_JOSEPH[i].s) idx = i;
  const Cur = hookV3 && idx === 0 ? ({t: tt}: {t: number}) => <S.S1HookV3Picture t={tt} /> : SHOTS_JOSEPH[idx].C;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Cur t={t} T={T} />
    </AbsoluteFill>
  );
};

/** hookV3 (2026-12-10): the FIRST_2_SECONDS opening — eyes open into the lens on frame 0, brighter key, push-in, and the
 *  whole hook as a HookHeadline from frame 0 (word captions off until the cut). Default off: v2 renders unchanged. */
export const JosephVideo: React.FC<{hideCaptions?: boolean; noMusic?: boolean; hookV3?: boolean}> = ({hideCaptions, noMusic, hookV3}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const f = (s: number) => Math.round(s * FPS);
  const cuts = cutsFromStarts(SHOTS_JOSEPH.map((s) => s.s), FPS).filter((c) => c !== f(CUT2) && c !== f(T.but));
  return (
    <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1]}}>
      <AbsoluteFill style={{background: '#000'}}>
        <LoopWhip firstFrame={hookV3 ? <S.S1HookV3Picture t={0} /> : <S.S1Picture t={0} />} dir={-1}>
          <Body hookV3={hookV3} />
        </LoopWhip>
        {!hideCaptions && (t < HOOK_CAP_END && hookV3
          ? <HookHeadline tl={tlJ} lines={['THE MAN WHO', 'RAISED JESUS', 'NEVER SPEAKS.']} keyWords={['NEVER']} until={HOOK_CAP_END} top={330} size={100} />
          : t < HOOK_CAP_END
          ? <Captions tl={tlJ} options={CAPTIONS} top={770} size={112} highlight="#FFD93B" base="#FFFFFF" scrim={() => 0} />
          : <Captions tl={tlJ} options={CAPTIONS} top={CAPTION_LOCK.top} size={CAPTION_LOCK.size} highlight="#FFD93B" base="#FFFFFF" scrim={() => 0} />)}
        <Audio src={staticFile('joseph/voice.mp3')} />
        {/* foley: whoosh before cuts, the frame-65 whip, pops on stamps/labels, the "0 WORDS" stamp thud, the crown's landing,
            a sub on the angel's light and on the last word, a riser into "Three times", the Silence Rule before "But the Bible",
            night wind in the yard, lamp crackle in the lamp-lit shots */}
        <SoundEngine preset="cinematic" cues={{
          cuts, whips: [f(CUT2)],
          pops: [T.joseph + 0.05, T.angel, T.herod1, T.he3 + 0.1, T.dies, T.times, T.matthew, T.writes, T.missing, T.mary2 - 0.05, T.one].map(f),
          impacts: [f(T.bible1), f(T.herod2 + 0.18)],
          reveals: [f(T.an), f(T.go), f(T.jesus3)],
          twists: [f(T.three)],
          gestures: [f(T.take - 0.2), f(T.gets2), f(T.gets3)],
          extra: [{frame: f(3.6), sfx: 'parchment', db: -20}, {frame: f(T.three + 0.05), sfx: 'parchment', db: -20}, {frame: f(T.egypt - 0.2), sfx: 'parchment', db: -24}],
          ambience: [{from: 0, to: f(3.55), sfx: 'ambient-wind', db: -32}, {from: f(T.he1), to: f(T.he2), sfx: 'ambient-fire', db: -32},
            {from: f(T.herod1), to: f(T.herod2), sfx: 'ambient-wind', db: -30}, {from: f(T.go), to: f(T.three), sfx: 'ambient-wind', db: -32},
            {from: f(T.but), to: f(JOSEPH_TOTAL), sfx: 'ambient-fire', db: -30}],
          silences: [f(T.but)],
        }} />
        {!noMusic && <MusicBed src={staticFile('sfx/music_joseph.mp3')} fileDb={-20} words={wordsJson} silences={[f(T.but)]} />}
      </AbsoluteFill>
    </CharacterStyleContext.Provider>
  );
};
