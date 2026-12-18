import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {FPS} from '../theme';
import {Captions} from '../components/Captions';
import {HookHeadline} from '../engine/HookHeadline';
import {CharacterStyleContext} from '../characters/Person';
import {CAPTION_LOCK} from '../engine/ViewerFocus';
import {LoopWhip} from '../engine/LoopBack';
import {MusicBed, SoundEngine, cutsFromStarts} from '../engine/SoundEngine';
import * as S from './GoliathScenes';
import {ShotProps, T, GOLIATH_TOTAL, tlG, wordsG} from './goliathTimes';

/* "David vs Goliath — the spot the armor missed" (1 Samuel 17; Judges 20:16). Opener: flash-forward. Payoff = the verse
   1 Sam 17:47 on the last line; the sling's whirl bridges the whip back into frame 0. */
export const goliathDuration = Math.round(GOLIATH_TOTAL * FPS);
type Shot = {s: number; C: React.FC<ShotProps>; name: string};
const CUT1 = S.CUT1;
export const SHOTS_GOLIATH: Shot[] = [
  {s: 0, C: S.S1, name: 'S1 hook: Goliath, low angle, 125 lb of bronze — plants his spear on "hundred"'},
  {s: CUT1, C: S.S1b, name: 'S1b closer: the scale coat — 5,000 SHEKELS ≈ 125 LB · 1 SAMUEL 17:5'},
  {s: T.one1 - 0.05, C: S.S2, name: 'S2 flash-forward: one stone flies at him — freeze — rewind'},
  {s: T.helmet - 0.1, C: S.S3, name: 'S3 the tale of the tape: COAT 125 LB · HELMET · SPEAR TIP 15 LB'},
  {s: T.forty - 0.1, C: S.S4, name: 'S4 the Valley of Elah, both camps — DAY 1 → 40'},
  {s: T.nobody - 0.1, C: S.S5, name: 'S5 Israel\'s men step back'},
  {s: T.then - 0.1, C: S.S6, name: 'S6 David walks in with bread and staff — DAVID · A SHEPHERD'},
  {s: T.king - 0.1, C: S.S7, name: 'S7 Saul sets his own helmet on him — 1 SAMUEL 17:38'},
  {s: T.took - 0.1, C: S.S7b, name: 'S7b David lifts it off and sets it down'},
  {s: T.chose - 0.1, C: S.S8, name: 'S8 POV at the brook: five smooth stones, counted 1–5'},
  {s: T.scoffed - 0.1, C: S.S9, name: 'S9 over David\'s shoulder up at Goliath — "AM I A DOG…?" 1 SAMUEL 17:43'},
  {s: T.but1 - 0.1, C: S.S10, name: 'S10 re-hook: the sling whirls — A WEAPON OF WAR'},
  {s: T.best - 0.1, C: S.S11, name: 'S11 JUDGES 20:16 — "at a hair and not miss" + a stone past a hair'},
  {s: T.all - 0.1, C: S.S12, name: 'S12 the answer: a scan over the bronze — EXCEPT HERE, the forehead'},
  {s: T.sank - 0.1, C: S.S13, name: 'S13 the stone strikes (no wound)'},
  {s: T.giant - 0.1, C: S.S13b, name: 'S13b the giant falls face-down, dust, the helmet rolls free'},
  {s: T.never - 0.1, C: S.S14, name: 'S14 David lets the sling fall, eyes up'},
  {s: T.already - 0.1, C: S.S15, name: 'S15 before the throw he had already told him — David steps forward, points up'},
  {s: T.battle - 0.12, C: S.S16, name: 'S16 closer: THE BATTLE IS THE LORD\'S · 1 SAMUEL 17:47 → whip into frame 0'},
];
const CAPTIONS = {
  maxWords: 3, maxChars: 12, emphasis: ['forehead.', 'Lord\'s."'], emphasisAt: [T.foreheadW, T.lords],
  keep: ['bronze armor.', 'One stone', 'iron spear tip,', 'forty days,', 'Nobody went.', 'young shepherd', 'took it off.', 'five smooth stones.', 'no stick.', 'a hair', 'not miss.', 'his forehead.', 'sank in.', 'on his face.', 'thanked the sling.'],
  // the words are already on screen as labels / cards there (never the same words twice)
  hide: [['"Am', 'sticks?"'], ["Israel's", 'miss.'], ['"The battle', 'Lord\'s."']] as [string, string][],
};
const HOOK_END = CUT1;
/** custom recordings (ElevenLabs sound generation, public/sfx_lib/goliath — git-ignored) */
const FX: [string, number, number][] = [
  ['bronze_step', 0.0, 0.5],                   // frame 0: armour clinks as he shifts — sound on frame 0 (under the voice)
  ['spear_plant', 0.92, 0.55],                 // the spear butt hits the ground on "hundred"
  ['stone_whiz', T.one1 + 0.12, 0.5],          // S2 flash-forward: the stone flies
  ['rewind', T.missed + 0.2, 0.4],             // S2 rewind
  ['bronze_step', T.forty + 0.4, 0.3],
  ['bronze_step', T.dared, 0.3],
  ['army_murmur', T.nobody - 0.15, 0.28],      // S5 the men murmur and step back
  ['cloth', T.then + 0.1, 0.3],
  ['helmet_off', T.armorS + 0.2, 0.35],        // S7 the helmet goes on
  ['helmet_off', T.chose - 0.3, 0.4],          // S7b set down
  ['pebble', T.chose + 0.12, 0.5], ['pebble', T.sling1 + 0.17, 0.5], ['pebble', T.five + 0.02, 0.5], ['pebble', T.five + 0.52, 0.5], ['pebble', T.stones + 0.12, 0.5],
  ['sling_whirl', T.but1 - 0.1, 0.45],         // S10 re-hook
  ['stone_whiz', T.hair - 0.25, 0.45],         // S11 past the hair
  ['stone_whiz', T.sankW - 0.4, 0.45],         // S13
  ['stone_hit', T.sankW - 0.06, 0.5],
  ['giant_fall', T.fell - 0.05, 0.5],           // S13b the fall (armour crash, dust — no bass boom)
  ['cloth', T.thanked + 0.05, 0.25],
  ['sling_whirl', T.end - 0.75, 0.3],          // loop bridge: the whirl carries into frame 0
];

const Body: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  let idx = 0;
  for (let i = 0; i < SHOTS_GOLIATH.length; i++) if (t >= SHOTS_GOLIATH[i].s - 1e-6) idx = i;
  const Cur = SHOTS_GOLIATH[idx].C;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Cur t={t} T={T} />
    </AbsoluteFill>
  );
};

export const GoliathVideo: React.FC<{hideCaptions?: boolean; noMusic?: boolean}> = ({hideCaptions, noMusic}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const f = (s: number) => Math.round(s * FPS);
  const cuts = cutsFromStarts(SHOTS_GOLIATH.map((s) => s.s), FPS).filter((c) => c !== f(CUT1));
  return (
    <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1], eyeTurn: 'physical', hands: 'defined'}}>
      <AbsoluteFill style={{background: '#000'}}>
        <LoopWhip firstFrame={<S.S1Picture t={0} />} dir={-1}>
          <Body />
        </LoopWhip>
        {!hideCaptions && (t < HOOK_END
          ? <HookHeadline tl={tlG} lines={['GOLIATH:', '125 LB OF BRONZE']} keyWords={['125', 'LB']} until={HOOK_END} top={240} size={112} />
          : <Captions tl={tlG} options={CAPTIONS} top={CAPTION_LOCK.top} size={CAPTION_LOCK.size} highlight="#FFD93B" base="#FFFFFF" scrim={() => 0} />)}
        <Audio src={staticFile('goliath/voice.mp3')} />
        {FX.map(([name, at, vol], i) => (
          <Sequence key={i} from={Math.max(0, f(at))} durationInFrames={f(5)}><Audio src={staticFile(`sfx_lib/goliath/${name}.mp3`)} volume={vol} /></Sequence>
        ))}
        <Sequence from={f(T.chose - 0.1)} durationInFrames={f(T.scoffed - T.chose)}><Audio src={staticFile('sfx_lib/goliath/brook.mp3')} volume={0.22} /></Sequence>
        <SoundEngine preset="cinematic" cues={{
          cuts, whips: [],
          pops: [T.bronze1, T.armor1, T.helmet, T.helmetW, T.fifteen, T.forty, T.david1, T.king, T.five, T.dog, T.nostick, T.best, T.bare, T.battle, T.lords].map(f),
          impacts: [], reveals: [], twists: [],   // Christian channel: no thuds, no sub-bass, no risers
          gestures: [f(T.took), f(T.thanked)],
          ambience: [{from: 0, to: f(T.chose - 0.1), sfx: 'ambient-wind', db: -36},
            {from: f(T.scoffed - 0.1), to: f(GOLIATH_TOTAL), sfx: 'ambient-wind', db: -36}],
          silences: [f(T.foreheadW - 0.3), f(T.battle - 0.3)],
        }} />
        {!noMusic && <MusicBed src={staticFile('sfx/music_goliath.mp3')} from={f(HOOK_END)} fileDb={-20} words={wordsG} silences={[f(T.foreheadW - 0.3), f(T.battle - 0.3)]} />}
      </AbsoluteFill>
    </CharacterStyleContext.Provider>
  );
};
