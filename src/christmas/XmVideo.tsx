import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {FPS} from '../theme';
import {Captions} from '../components/Captions';
import {HookHeadline} from '../engine/HookHeadline';
import {CharacterStyleContext} from '../characters/Person';
import {CAPTION_LOCK} from '../engine/ViewerFocus';
import {LoopWhip} from '../engine/LoopBack';
import {MusicBed, SoundEngine, cutsFromStarts} from '../engine/SoundEngine';
import * as S from './XmScenes';
import {ShotProps, T, XM_TOTAL, tlX, wordsX} from './xmTimes';

/* "Was Christmas stolen from pagans?" — Chronograph of 354 · Tertullian, Against the Jews 8 · Augustine, On the Trinity 4.5 ·
   Luke 2:11. Opener: wrong-answer (the claim, then the calendar). Payoff = the last line at the manger; whip into frame 0. */
export const xmDuration = Math.round(XM_TOTAL * FPS);
type Shot = {s: number; C: React.FC<ShotProps>; name: string};
const CUT2 = T.saturnalia1 - 0.35;   // owner 2026-12-16: never cut inside "pagans." — the line and its pause land first
export const SHOTS_XM: Shot[] = [
  {s: 0, C: S.S1, name: 'S1 hook: the living room — Dan points at the tree, Maya doubts; the lights switch on, the cat swats a bauble'},
  {s: CUT2, C: S.S2, name: 'S2 Rome: a Saturnalia dinner in felt caps — SATURNALIA'},
  {s: T.sun1 - 0.1, C: S.S3, name: 'S3 the bronze statue of Sol, low angle — SOL · THE SUN GOD'},
  {s: T.dec1 - 0.1, C: S.S4, name: 'S4 the December calendar: 25 circled red + ?'},
  {s: T.check - 0.12, C: S.S5, name: 'S5 FACT CHECK stamp on the calendar'},
  {s: T.saturnalia2 - 0.1, C: S.S5, name: 'S5-2 close: 17–23 fill red — SATURNALIA ENDS on the 23rd; pan to 25 (?)'},
  {s: T.feast1 - 0.1, C: S.S6, name: 'S6 CU Sol\'s radiate crown: ?'},
  {s: T.first - 0.15, C: S.S7, name: 'S7 the codex: N·INVICTI lit — AD 354'},
  {s: T.roman - 0.1, C: S.S8, name: 'S8 same codex, other page — SAME BOOK'},
  {s: T.christs - 0.1, C: S.S8, name: 'S8-2 close: NATUS CHRISTUS lit — CHRIST BORN · 25 DEC'},
  {s: T.but1 - 0.1, C: S.S9, name: 'S9 RE-HOOK: the marker slides back from AD 354 to AD 200 — 150 YEARS EARLIER'},
  {s: T.around - 0.1, C: S.S10, name: 'S10 Tertullian writing in Carthage, c. AD 200'},
  {s: T.tertullian - 0.1, C: S.S10, name: 'S10-2 medium close on Tertullian'},
  {s: T.dated - 0.15, C: S.S10c, name: 'S10c his page, in English: "…ON THE 8TH DAY BEFORE THE KALENDS OF APRIL" = 25 MARCH'},
  {s: T.march + 0.35, C: S.S10b, name: 'S10b the cross at dusk — HIS DEATH · 25 MARCH'},
  {s: T.many - 0.1, C: S.S10d, name: 'S10d Moses on Nebo — AN OLD JEWISH TRADITION · MOSES DIED ON HIS BIRTHDAY'},
  {s: T.so2 - 0.1, C: S.S11, name: 'S11 Mary at Nazareth | the cross slides in — CONCEIVED / DIED · 25 MARCH · SAME DAY'},
  {s: T.count - 0.15, C: S.S12, name: 'S12 count along: March → December, 1…9 — CHRISTMAS'},
  {s: T.oldest - 0.15, C: S.S13, name: 'S13 WHY 25 DECEMBER? — Sol fades grey and slides out — THEIR OWN REASON:'},
  {s: T.it - 0.1, C: S.S14, name: 'S14 dawn behind the empty cross — THE CROSS'},
  {s: T.but2 - 0.1, C: S.S15, name: 'S15 the living room: gifts, phone — STILL PAGAN?'},
  {s: T.forget - 0.9, C: S.S15, name: 'S15-2 close: a gift box is set down over the nativity set on "forget"'},
  {s: T.unto - 0.1, C: S.S16, name: 'S16 PAYOFF: the manger at Bethlehem, shepherds kneeling — LUKE 2:11 → whip into frame 0'},
];
const CAPTIONS = {
  maxWords: 3, maxChars: 12, emphasis: ['cross.', 'Saviour."'], emphasisAt: [T.cross, T.saviour],
  keep: ['December', 'twenty-fifth.', 'twenty-third.', 'Saturnalia', 'Tertullian', 'the year 354.', 'the year 200,', 'March', 'pagan feast.', 'It was', 'the cross.', 'a Saviour."'],
  hide: [] as [string, string][],
};
const HOOK_END = CUT2;
const HOOK_LINE_END = T.pagans + 0.62;   // end of "pagans." — room tone fills the pause after it (the take is digital zero there)

const Body: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  let idx = 0;
  for (let i = 0; i < SHOTS_XM.length; i++) if (t >= SHOTS_XM[i].s - 1e-6) idx = i;
  const Cur = SHOTS_XM[idx].C;
  return <AbsoluteFill style={{background: '#000'}}><Cur t={t} T={T} /></AbsoluteFill>;
};

export const XmVideo: React.FC<{hideCaptions?: boolean; noMusic?: boolean}> = ({hideCaptions, noMusic}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const f = (s: number) => Math.round(s * FPS);
  const cuts = cutsFromStarts(SHOTS_XM.map((s) => s.s), FPS).filter((c) => c !== f(CUT2));
  return (
    <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1], eyeTurn: 'physical'}}>
      <AbsoluteFill style={{background: '#000'}}>
        <LoopWhip firstFrame={<S.S1Picture t={0} />} dir={-1}>
          <Body />
        </LoopWhip>
        {!hideCaptions && (t < HOOK_END
          ? <HookHeadline tl={tlX} lines={['STOLEN FROM', 'PAGANS?']} keyWords={['STOLEN', 'PAGANS?']} until={HOOK_END} top={300} size={110} />
          : <Captions tl={tlX} options={CAPTIONS} top={CAPTION_LOCK.top} size={CAPTION_LOCK.size} highlight="#FFD93B" base="#FFFFFF" scrim={() => 0} />)}
        <Audio src={staticFile('christmas/voice.mp3')} />
        <SoundEngine preset="cinematic" cues={{
          cuts, whips: [],
          pops: [T.saturnalia1, T.sun1, T.dec1, T.check, T.dec23, T.y354, T.birth, T.before, T.y200, T.tertullian, T.march, T.same, T.dec25, T.cross, T.unto].map(f),
          impacts: [], reveals: [], twists: [],   // Christian channel: no thuds, no sub-bass, no risers
          gestures: [f(T.forget - 0.2)],
          ambience: [{from: f(HOOK_LINE_END), to: f(T.sun1 - 0.1), sfx: 'roomtone', db: -30},   // nothing but the voice under the hook sentence
            {from: f(T.sun1 - 0.1), to: f(T.around - 0.1), sfx: 'roomtone', db: -32},
            {from: f(T.around - 0.1), to: f(T.oldest - 0.15), sfx: 'roomtone', db: -30},
            {from: f(T.oldest - 0.15), to: f(T.but2 - 0.1), sfx: 'ambient-wind', db: -36},
            {from: f(T.but2 - 0.1), to: f(XM_TOTAL), sfx: 'roomtone', db: -30}],
          silences: [f(T.it - 0.3)],
        }} />
        {!noMusic && <MusicBed src={staticFile('sfx/music_christmas.mp3')} from={f(HOOK_END)} fileDb={-20} words={wordsX} silences={[f(T.it - 0.3)]} />}
      </AbsoluteFill>
    </CharacterStyleContext.Provider>
  );
};
