import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {FPS} from '../theme';
import {Captions} from '../components/Captions';
import {HookHeadline} from '../engine/HookHeadline';
import {CharacterStyleContext} from '../characters/Person';
import {CAPTION_LOCK} from '../engine/ViewerFocus';
import {LoopWhip} from '../engine/LoopBack';
import {MusicBed, SoundEngine, cutsFromStarts} from '../engine/SoundEngine';
import * as S from './SantaScenes';
import {ShotProps, T, SANTA_TOTAL, tlS, wordsS} from './santaTimes';

/* "Santa Claus was a real man" — Michael the Archimandrite, Life of Nicholas 10–18 (c. 830) · Matthew 6:3–4 · LJMU Face Lab
   (2014) · OED "Santa Claus". Opener: hidden-detail (Santa → the bishop on "real"). Payoff = the last line; whip into frame 0. */
export const santaDuration = Math.round(SANTA_TOTAL * FPS);
type Shot = {s: number; C: React.FC<ShotProps>; name: string};
const CUT1 = T.bones - 0.15;
export const SHOTS_SANTA: Shot[] = [
  {s: 0, C: S.S1, name: 'S1 hook: Santa by the fire — a gold sweep on "real" turns him into the 4th-c. bishop'},
  {s: CUT1, C: S.S2, name: 'S2 the crypt of San Nicola, Bari — BARI, ITALY · HIS TOMB SINCE 1087'},
  {s: T.scientists - 0.1, C: S.S3, name: 'S3 the skull, measured → the face — FACE REBUILT FROM HIS SKULL'},
  {s: T.name - 0.1, C: S.S4, name: 'S4 Nicholas at Myra at dusk — NICHOLAS · BISHOP OF MYRA · c. AD 300'},
  {s: T.bishop - 0.1, C: S.S4b, name: 'S4b close on the bishop — c. AD 300'},
  {s: T.but1 - 0.1, C: S.S5, name: 'S5 the sleigh crossed out — NO SLEIGH → a pouch of gold drops — JUST GOLD'},
  {s: T.poor - 0.1, C: S.S6, name: 'S6 the poor father, three daughters, the empty purse — NO DOWRY = NO WEDDING'},
  {s: T.three - 0.1, C: S.S6b, name: 'S6b the three daughters, closer'},
  {s: T.sell - 0.1, C: S.S7, name: 'S7 close on the father'},
  {s: T.night1 - 0.1, C: S.S8, name: 'S8 NIGHT 1: a cloaked man throws a pouch in at the window; it lands inside'},
  {s: T.night2 - 0.1, C: S.S9, name: 'S9 NIGHT 2: more gold — the daughters stare'},
  {s: T.third - 0.1, C: S.S10, name: 'S10 NIGHT 3 (re-hook): the father hides in the doorway — and catches him'},
  {s: T.itwas - 0.1, C: S.S11, name: 'S11 the hood falls: IT WAS NICHOLAS — finger to lips, "TELL NO ONE."'},
  {s: T.jesus - 0.1, C: S.S12, name: 'S12 MATTHEW 6:3–4 on the page, "in secret" lit — the three pouches below'},
  {s: T.how - 0.1, C: S.S13, name: 'S13 Nicholas in the apse — ?'},
  {s: T.dutch - 0.1, C: S.S14, name: 'S14 SINT NIKOLAAS → SINTERKLAAS → SANTA CLAUS (sweep back to Santa)'},
  {s: T.gave - 0.1, C: S.S15, name: 'S15 he walks away into the dark → windows light across the world → whip into frame 0'},
];
const CAPTIONS = {
  maxWords: 3, maxChars: 12, emphasis: ['secret.', 'does.'], emphasisAt: [T.secret, T.does],
  keep: ['in a church', 'in Italy.', 'his skull.', 'Nicholas.', 'seventeen hundred', 'no sleigh.', 'Just gold.', 'three daughters\'', 'sell them.', 'tell no one.', 'in secret.', 'Sinterklaas.', 'Santa Claus.', 'the whole world'],
  // the words are already on screen as labels there (never the same words twice)
  hide: [['Scientists', 'skull.'], ['His name', 'Nicholas.'], ['It was', 'Nicholas.'], ['tell', 'one.'], ['The Dutch', 'Claus.']] as [string, string][],
};
const HOOK_END = CUT1;
const HOOK_LINE_END = T.man + 0.45;
/** custom recordings (ElevenLabs sound generation, public/sfx_lib/santa — git-ignored) */
const FX: [string, number, number][] = [
  ['gold_bag_1', T.just + 0.2, 0.32],          // S5 the pouch drops into frame
  ['shutter', T.night1 - 0.05, 0.22],          // S8 night street: a shutter creaks
  ['gold_bag_2', T.window + 0.1, 0.36],        // S8 lands inside
  ['gold_bag_1', T.more + 0.03, 0.34],         // S9 second night
  ['run_cloth', T.caught - 0.2, 0.3],          // S10 the father lunges and catches the cloak
  ['bell_shimmer', T.santa2 - 0.05, 0.22],     // S14 SANTA CLAUS
];

const Body: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  let idx = 0;
  for (let i = 0; i < SHOTS_SANTA.length; i++) if (t >= SHOTS_SANTA[i].s - 1e-6) idx = i;
  const Cur = SHOTS_SANTA[idx].C;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Cur t={t} T={T} />
      <S.LegendTag t={t} />
    </AbsoluteFill>
  );
};

export const SantaVideo: React.FC<{hideCaptions?: boolean; noMusic?: boolean}> = ({hideCaptions, noMusic}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const f = (s: number) => Math.round(s * FPS);
  const cuts = cutsFromStarts(SHOTS_SANTA.map((s) => s.s), FPS).filter((c) => c !== f(CUT1));
  return (
    <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1], eyeTurn: 'physical'}}>
      <AbsoluteFill style={{background: '#000'}}>
        <LoopWhip firstFrame={<S.S1Picture t={0} />} dir={-1}>
          <Body />
        </LoopWhip>
        {!hideCaptions && (t < HOOK_END
          ? <HookHeadline tl={tlS} lines={['SANTA WAS', 'REAL?']} keyWords={['REAL?']} until={HOOK_END} top={300} size={120} />
          : <Captions tl={tlS} options={CAPTIONS} top={CAPTION_LOCK.top} size={CAPTION_LOCK.size} highlight="#FFD93B" base="#FFFFFF" scrim={() => 0} />)}
        <Audio src={staticFile('santa/voice.mp3')} />
        {FX.map(([name, at, vol], i) => (
          <Sequence key={i} from={f(at)} durationInFrames={f(3)}><Audio src={staticFile(`sfx_lib/santa/${name}.mp3`)} volume={vol} /></Sequence>
        ))}
        <Sequence from={f(HOOK_LINE_END)} durationInFrames={f(CUT1 - HOOK_LINE_END + 0.3)}><Audio src={staticFile('sfx_lib/santa/hearth.mp3')} volume={0.18} /></Sequence>
        <SoundEngine preset="cinematic" cues={{
          cuts, whips: [],
          pops: [T.italy, T.face1, T.nicholas1, T.years, T.sleigh, T.three, T.night1, T.night2, T.third, T.nicholas2, T.give, T.become, T.dutch, T.sinter].map(f),
          impacts: [], reveals: [], twists: [],   // Christian channel: no thuds, no sub-bass, no risers
          gestures: [f(T.tell - 0.25)],
          ambience: [{from: f(CUT1), to: f(T.scientists - 0.1), sfx: 'roomtone', db: -30},
            {from: f(T.scientists - 0.1), to: f(T.but1 - 0.1), sfx: 'ambient-wind', db: -38},
            {from: f(T.but1 - 0.1), to: f(T.gave - 0.1), sfx: 'roomtone', db: -30},
            {from: f(T.gave - 0.1), to: f(SANTA_TOTAL), sfx: 'ambient-wind', db: -36}],
          silences: [f(T.itwas - 0.3)],
        }} />
        {!noMusic && <MusicBed src={staticFile('sfx/music_santa.mp3')} from={f(HOOK_END)} fileDb={-20} words={wordsS} silences={[f(T.itwas - 0.3)]} />}
      </AbsoluteFill>
    </CharacterStyleContext.Provider>
  );
};
