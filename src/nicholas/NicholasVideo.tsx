/* "Why Santa comes at night" (nicholas), 45.9 s. The shot list, the words on screen and the voice.
   Words: the hook headline (the question) from frame 0, the guess (struck out), the name that rewrites itself, then the
   word captions in the locked band. Every label and card comes from the words kit. */
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {HookHeadline} from '../engine/HookHeadline';
import {KeyWord, Label, LampCaptions, VerseCard} from '../engine/words/WordsKit';
import {CUT, T, nicholasFrames, tlN, wordsN} from './nicholasTimes';
import {OpenV, SantaAgain, SantaCaught, SantaCaughtAlt, SantaShh, TellNoOne, YoungNicholas} from './NicholasOpen';
import * as A from './NicholasShotsA';
import * as B from './NicholasShotsB';

export const nicholasDuration = nicholasFrames;
type Shot = {from: number; C: React.FC<{t: number}> | null; name: string};
export const SHOTS: Shot[] = [
  {from: CUT.s1, C: SantaCaught, name: 'H1 caught'}, {from: CUT.s2, C: SantaShh, name: 'H2 shh'},
  {from: CUT.s3, C: YoungNicholas, name: 'S3 young Nicholas'}, {from: CUT.s4, C: A.NextDoor, name: 'S4 next door'}, {from: CUT.s5, C: A.BareRoom, name: 'S5 the bare room'}, {from: CUT.s6, C: A.Tablet, name: 'S6 the tablet'},
  {from: CUT.s7, C: A.Chest, name: 'S7 the chest'}, {from: CUT.s8, C: A.Throw, name: 'S8 the throw'}, {from: CUT.s9, C: A.Lands, name: 'S9 it lands'}, {from: CUT.s10, C: A.AtNight, name: 'S10 at night'},
  {from: CUT.s11, C: A.Gold, name: 'S11 the gold'}, {from: CUT.s12, C: A.Bride1, name: 'S12 the first bride'}, {from: CUT.s13, C: A.SecondBag, name: 'S13 the second bag'}, {from: CUT.s14, C: A.Bride2, name: 'S14 the second bride'},
  {from: CUT.s15, C: B.WhoWasIt, name: 'S15 who'}, {from: CUT.s16, C: B.ToThank, name: 'S16 to thank'}, {from: CUT.s17, C: B.Watch, name: 'S17 the watch'}, {from: CUT.s18, C: B.Runs, name: 'S18 he runs'},
  {from: CUT.s19, C: B.Feet, name: 'S19 bare feet'}, {from: CUT.s20, C: B.Ahead, name: 'S20 the cloak ahead'}, {from: CUT.s21, C: B.Caught, name: 'S21 caught'}, {from: CUT.s22, C: B.Hood, name: 'S22 the hood'},
  {from: CUT.s23, C: B.AtHisFeet, name: 'S23 at his feet'}, {from: CUT.s24, C: B.LiftsHim, name: 'S24 lifts him'}, {from: CUT.s25, C: TellNoOne, name: 'S25 tell no one'}, {from: CUT.s26, C: SantaAgain, name: 'S26 Santa again'},
];
/** the hook's words: the question (frame 0 to 3.2 s), the guess under it, then the name that rewrites itself */
const GUESS_UNTIL = 3.09, NAME_Y = 196;
export const HookWords: React.FC = () => {
  const t = useCurrentFrame() / 30, sk = Math.min(1, Math.max(0, (t - (T.why + 0.24)) / 0.16)), strike = 1 - Math.pow(1 - sk, 3);
  return (
  <>
    <HookHeadline tl={tlN} lines={['WHY DOES SANTA', 'COME AT NIGHT?']} keyWords={['NIGHT?']} until={CUT.s2} from={44} top={150} size={92} />
    {/* the guess most people would give: up at the cut, struck out as he hushes us */}
    <Label text="FOR THE SURPRISE?" at={CUT.s2 + 0.03} until={GUESS_UNTIL} x={540} y={NAME_Y + 6} anchor="middle" size={68} t={t} g="guess" />
    {/* our own strike: the kit's line is tilted from its left end, which lifts it off a phrase this long */}
    {strike > 0 && t < GUESS_UNTIL && <div style={{position: 'absolute', left: 118, top: NAME_Y + 6 + 1, width: 844 * strike, height: 13, background: '#D8262C', borderRadius: 7, boxShadow: '0 0 0 4px #17120E', transform: 'rotate(-1.2deg)', transformOrigin: '0 50%'}} />}
    <KeyWord text="SANTA CLAUS" at={3.1} until={3.9} y={NAME_Y} size={84} color="#FFFFFF" motion="grow" />
    <KeyWord text="SINTERKLAAS" at={3.9} until={4.5} y={NAME_Y} size={84} color="#FFFFFF" motion="grow" />
    <KeyWord text="SAINT NICHOLAS" at={4.5} until={CUT.s4} y={NAME_Y} size={84} motion="slam" />
    {/* the verse the story rests on: it comes up over Nicholas's head and stays over the match cut to Santa */}
    <VerseCard refText="Matthew 6:4" note="Jesus said" text="…your Father who sees in secret will reward you openly." words={wordsN as never} allLit at={CUT.s25 + 0.3} until={T.so2 - 0.04} y={372} />
  </>
  );
};
const CUTS_ALL: number[] = [...Object.values(CUT).filter((c) => c > 0), B.X23].sort((a, b) => a - b);   // the cut inside S23 too
/** seconds with no word caption: the hook's own words are up, or a key word says the caption's word */
export const QUIET: [number, number][] = [[0, T.legend - 0.04]];

export const NicholasVideo: React.FC<{captions?: boolean; sound?: boolean; open?: OpenV}> = ({captions = true, sound = true, open = 'tiptoe'}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig(), t = frame / fps;
  let i = 0;
  for (let k = 0; k < SHOTS.length; k++) if (t >= SHOTS[k].from - 1e-6) i = k;
  const C = SHOTS[i].C;
  return (
    <AbsoluteFill style={{background: '#14100C'}}>
      {i === 0 && open !== 'tiptoe' ? <SantaCaughtAlt t={t} v={open} /> : C ? <C t={t} /> : <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', color: '#6A5A44', fontSize: 54, fontFamily: 'sans-serif'}}>{i + 1} · {SHOTS[i].name}</AbsoluteFill>}
      {captions && <HookWords />}
      {captions && <LampCaptions tl={tlN} quiet={QUIET} maxChars={11} clearAt={CUTS_ALL} />}
      {sound && <Audio src={staticFile('audio/nicholas.mp3')} />}
    </AbsoluteFill>
  );
};
