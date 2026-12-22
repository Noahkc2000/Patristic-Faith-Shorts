/* "The fire burned one thing" (furnace, Daniel 3), 47.8 s. The shot list, the words on screen and the voice.
   Captions: the hook headline (the question) until the first cut, then the word captions in the locked band. */
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {HookHeadline} from '../engine/HookHeadline';
import {LampCaptions} from '../engine/words/WordsKit';
import {CUT, T, furnaceFrames, tlF} from './furnaceTimes';
import {OpenBurst, OpenInside, OpenRope, OpenWide, WalkOut} from './FurnaceOpen';
import * as A from './FurnaceShotsA';
import * as B from './FurnaceShotsB';
import * as F from './FurnaceFire';

export const furnaceDuration = furnaceFrames;
type Shot = {from: number; C: React.FC<{t: number}> | null; name: string};
export const SHOTS: Shot[] = [
  {from: CUT.s1, C: OpenInside, name: 'H1a thrown in'}, {from: CUT.s2, C: OpenBurst, name: 'H1b the flames come out'}, {from: CUT.s3, C: WalkOut, name: 'H2 walked out alive'},
  {from: CUT.s4, C: B.Nothing, name: 'H3 nothing?'}, {from: CUT.s5, C: B.KilledSoldiers, name: 'H4 it killed the soldiers'},
  {from: CUT.s6, C: A.Named, name: 'S5a the three named'}, {from: CUT.s7, C: A.Statue, name: 'S5b the statue'}, {from: CUT.s8, C: A.ToldHim, name: 'S6a they told him'}, {from: CUT.s9, C: A.EvenIf, name: 'S6b even if'},
  {from: CUT.s10, C: A.KingHears, name: 'S6c we will not bow'}, {from: CUT.s11, C: A.Furious, name: 'S7a furious'}, {from: CUT.s12, C: A.Hotter, name: 'S7b seven times hotter'}, {from: CUT.s13, C: A.JumpedUp, name: 'S8 he jumped up'},
  {from: CUT.s14, C: B.ThreeQ, name: 'S9a three?'}, {from: CUT.s15, C: F.Four, name: 'S9b four'}, {from: CUT.s16, C: F.Fourth, name: 'S9c the fourth'}, {from: CUT.s17, C: B.Angel, name: 'S10 an angel'},
  {from: CUT.s18, C: B.CameOut, name: 'S11a they came out'}, {from: CUT.s19, C: B.Hair, name: 'S11b hair'}, {from: CUT.s20, C: B.Clothes, name: 'S11c clothes'}, {from: CUT.s21, C: B.Smoke, name: 'S11d smoke'}, {from: CUT.s22, C: F.RopesBurn, name: 'S12 the ropes'},
];
/** seconds with no word caption: the hook headline is up, or a card / key word says the same words */
/** when the word captions are silent: the hook headline, the three name labels, and every key word that says the caption's own word */
/** (pass 2) every cut: a caption whose words are said is cleared there ("SINGED" hung over Abednego's face for three frames) */
const CUTS_ALL: number[] = Object.values(CUT).filter((c) => c > 0);
export const QUIET: [number, number][] = [[0, CUT.s2], [T.nothing - 0.02, CUT.s5], [CUT.s6, CUT.s7], A.EVEN_IF_KEY, A.SEVEN_KEY, [T.three2 - 0.02, CUT.s15], [T.four - 0.02, T.walking - 0.02], [CUT.s17, CUT.s18], [T.the9 - 0.05, CUT.end + 1]];

export const FurnaceVideo: React.FC<{captions?: boolean; sound?: boolean}> = ({captions = true, sound = true}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig(), t = frame / fps;
  let i = 0;
  for (let k = 0; k < SHOTS.length; k++) if (t >= SHOTS[k].from - 1e-6) i = k;
  const C = SHOTS[i].C;
  return (
    <AbsoluteFill style={{background: '#14100C'}}>
      {C ? <C t={t} /> : <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', color: '#6A5A44', fontSize: 54, fontFamily: 'sans-serif'}}>{i + 1} · {SHOTS[i].name}</AbsoluteFill>}
      {captions && t < CUT.s2 && <HookHeadline tl={tlF} lines={['WHAT DID THE', 'FIRE BURN?']} keyWords={['BURN?']} until={CUT.s2} top={168} size={108} />}
      {captions && <LampCaptions tl={tlF} quiet={QUIET} maxChars={11} clearAt={CUTS_ALL} />}
      {sound && <Audio src={staticFile('audio/furnace.mp3')} />}
    </AbsoluteFill>
  );
};

/** the two opening versions that were NOT chosen as frame 0, for the side-by-side comparison (docs/furnace/hook_lab.md) */
export const FurnaceOpenAlt: React.FC<{v?: 'rope' | 'wide'}> = ({v = 'rope'}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig(), t = frame / fps;
  return (
    <AbsoluteFill style={{background: '#14100C'}}>
      {v === 'rope' ? <OpenRope t={t} /> : <OpenWide t={t} />}
      <HookHeadline tl={tlF} lines={['WHAT DID THE', 'FIRE BURN?']} keyWords={['BURN?']} until={9} top={168} size={108} />
    </AbsoluteFill>
  );
};
