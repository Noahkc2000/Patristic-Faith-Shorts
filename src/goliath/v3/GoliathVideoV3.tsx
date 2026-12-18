/* David vs Goliath v3 — the composition. Same script, voice and word times as v2 (src/goliath/goliathTimes.ts); the picture is
   rebuilt in the 3D Valley of Elah with every mastery layer (docs/goliath/v3_notes.md). Sound is phase B: this file plays the
   voice only (placeholder), so the picture can be checked against the words.
   LOOP: a HARD cut from David's eyes on "Lord's" into frame 0 (Goliath's eyes at the same screen spot) — never a whip on David. */
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {FPS} from '../../theme';
import {Captions} from '../../components/Captions';
import {HookHeadline} from '../../engine/HookHeadline';
import {CAPTION_LOCK} from '../../engine/ViewerFocus';
import * as S from './GoliathScenesV3';
import {B10V3, B10V3_AT} from './BrookV3';
import {ShotProps, T, GOLIATH_TOTAL, tlG} from '../goliathTimes';

export const goliathV3Duration = Math.round(GOLIATH_TOTAL * FPS);
type Shot = {s: number; C: React.FC<ShotProps>; name: string};
const CUT1 = S.CUT1;
export const SHOTS_GOLIATH_V3: Shot[] = [
  {s: 0, C: S.B1, name: 'B1 hook: Goliath from a boy\'s eye height — the spear plants on "hundred"'},
  {s: CUT1, C: S.B2, name: 'B2 truck across the scale coat — 5,000 SHEKELS ≈ 125 LB · 1 SAMUEL 17:5'},
  {s: T.one1 - 0.1, C: S.B3a, name: 'B3a from the sling: one stone flies at him'},
  {s: 5.40, C: S.B3b, name: 'B3b the stone freezes a hand from the forehead, rewinds'},
  {s: T.helmet - 0.1, C: S.B4, name: 'B4 ledger: helmet → spear tip, push on "fifteen"'},
  {s: T.forty - 0.1, C: S.B5, name: 'B5 forty days: jib over Israel\'s backs'},
  {s: T.nobody - 0.1, C: S.B6, name: 'B6 "Nobody went." three men in depth'},
  {s: T.then - 0.1, C: S.B7, name: 'B7 David walks into the camp'},
  {s: T.king - 0.1, C: S.B8, name: 'B8 Saul sets his helmet on David'},
  {s: T.took - 0.1, C: S.B9, name: 'B9 David lifts it off'},
  {s: B10V3_AT, C: B10V3, name: 'B10 POV at the brook: five smooth stones, each carried in the hand to the open bag'},
  {s: T.scoffed - 0.1, C: S.B11, name: 'B11 OTS from David: the giant steps in'},
  {s: 27.28, C: S.B12, name: 'B12 "Am I a dog…?"'},
  {s: T.but1 - 0.1, C: S.B13a, name: 'B13a the sling whirl, tight'},
  {s: 31.40, C: S.B13b, name: 'B13b arc round David — A WEAPON OF WAR'},
  {s: T.best - 0.1, C: S.B14, name: 'B14 Judges 20:16'},
  {s: S.B15_AT, C: S.B15, name: 'B15 one hair, the stone cuts it'},
  {s: T.all - 0.1, C: S.B16a, name: 'B16a all that bronze: the scan'},
  {s: 38.35, C: S.B16b, name: 'B16b push into the forehead — EXCEPT HERE'},
  {s: T.sank - 0.1, C: S.B17, name: 'B17 the hit (the one shake)'},
  {s: T.giant - 0.1, C: S.B18, name: 'B18 THE FLIP: he falls on his face'},
  {s: T.never - 0.1, C: S.B19, name: 'B19 the sling slips'},
  {s: T.already - 0.1, C: S.B20, name: 'B20 he had already said why'},
  {s: T.battle - 0.12, C: S.B21, name: 'B21 "The battle is the Lord\'s." — hard cut to frame 0'},
];
const CAPTIONS = {
  maxWords: 3, maxChars: 12, emphasis: ['forehead.', 'Lord\'s."'], emphasisAt: [T.foreheadW, T.lords],
  keep: ['bronze armor.', 'One stone', 'iron spear tip,', 'forty days,', 'Nobody went.', 'young shepherd', 'took it off.', 'five smooth stones.', 'no stick.', 'a hair', 'not miss.', 'his forehead.', 'sank in.', 'on his face.', 'thanked the sling.'],
  hide: [['"Am', 'sticks?"'], ["Israel's", 'miss.'], ['"The battle', 'Lord\'s."']] as [string, string][],
  hideTrim: true,
};

const Body: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  let idx = 0;
  for (let i = 0; i < SHOTS_GOLIATH_V3.length; i++) if (t >= SHOTS_GOLIATH_V3[i].s - 1e-6) idx = i;
  const Cur = SHOTS_GOLIATH_V3[idx].C;
  return <Cur t={t} T={T} />;
};

export const GoliathVideoV3: React.FC<{hideCaptions?: boolean; noVoice?: boolean}> = ({hideCaptions, noVoice}) => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Body />
      {!hideCaptions && (t < CUT1
        ? <HookHeadline tl={tlG} lines={['GOLIATH:', '125 LB OF BRONZE']} keyWords={['125', 'LB']} until={CUT1} top={240} size={112} />
        : <Captions tl={tlG} options={CAPTIONS} top={CAPTION_LOCK.top} size={CAPTION_LOCK.size} highlight="#FFD93B" base="#FFFFFF" scrim={() => 0} />)}
      {!noVoice && <Audio src={staticFile('goliath/voice.mp3')} />}
    </AbsoluteFill>
  );
};
