/* Sheets for the words kit (Ultra T25).
   WordsKitSheet  pages 0-6: the verse card (all words spoken / part of the verse spoken), ledger, family tree, comparison,
                  time line, map callouts. Page 7 has PLANTED FAULTS (too small, under the title, on a face, three fresh
                  things): tools/qa_text_size.py must fail it.
   WordsMuteTest  a 22 s test video with no sound at all (the middle of the Bury script): it must be understood muted. */
import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import buryWords from '../../data/bury_words.json';
import {castPerson, castRig} from '../../characters/Casting';
import {Timeline, Word} from '../../lib/timing';
import {LampRig, LampstandStyle} from '../Lampstand';
import {rescaleWords} from '../animatic/AnimaticPlan';
import {Compare, FamilyTree, KeyWord, Label, LampCaptions, Ledger, MapCallout, TimeLine, VerseCard, WORD_COL} from './WordsKit';

const WORDS: Word[] = rescaleWords((Array.isArray(buryWords) ? buryWords : (buryWords as {words: Word[]}).words) as Word[], 157);
const TL = new Timeline(WORDS, 30);
const SON = castPerson({era: 'herodianJudea', sex: 'm', age: 27, role: 'fisherman', seed: 41});
const FATHER = castPerson({era: 'herodianJudea', sex: 'm', age: 71, role: 'fisherman', seed: 42});
const at = (phrase: string, after = 0) => TL.at(phrase, after);
const T = {listen: at('Listen'), lord: at('Lord'), first: at('First.', at('father', at('Lord')) + 0.1), alive: at('His father may'), bury2: at('Bury my father', at('alive')), years: at('That could'), me: at('Me first', at('That could')), then: at('Then You'),
  but: at('But Jesus already'), seek: at('Seek first'), isnt: at("He isn't"), hes: at("He's against"), later: at('later', at("He's against")), end: at('And', at("He's against"))};
const HIDE: [string, string][] = [['Lord', 'father'], ['Seek', 'God']];
/** the key words say these words themselves: no caption under them (a second copy adds nothing) */
const QUIET: [number, number][] = [[T.first - 0.05, T.alive - 0.05], [T.me - 0.05, T.but - 0.05], [T.later - 0.05, T.end - 0.05]];

/* ---- three plain places, so the words have a world behind them ---- */
const Shore: React.FC = () => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    <defs><linearGradient id="wSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8FB6CE" /><stop offset="1" stopColor="#D9E6E6" /></linearGradient>
      <linearGradient id="wSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7FA8BE" /><stop offset="1" stopColor="#3E6F8C" /></linearGradient></defs>
    <rect width={1080} height={900} fill="url(#wSky)" />
    <path d="M0 830 C 200 790 380 815 560 800 C 760 782 900 812 1080 796 V 900 H 0 Z" fill="#8C9AA0" opacity={0.8} />
    <rect y={880} width={1080} height={330} fill="url(#wSea)" />
    <path d="M0 1190 C 260 1150 620 1178 1080 1140 V 1920 H 0 Z" fill="#6E665C" />
    <path d="M0 1190 C 260 1150 620 1178 1080 1140" stroke="#E9F1EE" strokeWidth={10} fill="none" opacity={0.7} />
  </svg>
);
const Doorway: React.FC = () => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    <rect width={1080} height={1920} fill="#6B6157" />
    {Array.from({length: 9}, (_, i) => <line key={i} x1={0} y1={160 + i * 150} x2={1080} y2={160 + i * 150} stroke="#5A5148" strokeWidth={8} />)}
    <path d="M610 1460 V 760 A 150 150 0 0 1 910 760 V 1460 Z" fill="#2B241E" />
    <rect x={0} y={1440} width={1080} height={480} fill="#8A7C68" />
    <rect x={90} y={1330} width={470} height={120} rx={12} fill="#93846E" stroke="#1B1611" strokeWidth={8} />
  </svg>
);
const Hill: React.FC = () => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    <rect width={1080} height={1920} fill="#C6DCEB" />
    <path d="M0 1040 C 300 880 700 900 1080 1010 V 1920 H 0 Z" fill="#9DB07A" />
    <path d="M0 1260 C 360 1140 760 1180 1080 1240 V 1920 H 0 Z" fill="#8FA36B" />
  </svg>
);
const MapBack: React.FC = () => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    <rect width={1080} height={1920} fill="#D9C9A3" />
    <path d="M0 0 H 250 C 300 400 210 760 260 1120 C 290 1380 220 1650 250 1920 H 0 Z" fill="#7FA8BE" />
    <path d="M520 470 C 560 440 610 470 600 540 C 596 590 540 610 520 560 Z" fill="#5C93C4" stroke="#1B1611" strokeWidth={6} />
    <path d="M560 606 C 540 760 600 900 570 1090" stroke="#5C93C4" strokeWidth={12} fill="none" />
    <path d="M540 1090 C 580 1080 610 1130 600 1230 C 590 1300 550 1300 544 1230 Z" fill="#5C93C4" stroke="#1B1611" strokeWidth={6} />
  </svg>
);
const Man: React.FC<{who: typeof SON; x: number; y?: number; scale?: number; seed: number; turn?: number; alive?: boolean}> = ({who, x, y = 1480, scale = 0.78, seed, turn = 0, alive}) => {
  const f = useCurrentFrame(), {fps} = useVideoConfig();
  return <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}><LampstandStyle><LampRig {...castRig(who)} x={x} y={y} scale={scale} t={f / fps} seed={seed} turn={turn} life={alive ? undefined : {blink: 0}} /></LampstandStyle></svg>;
};
/** shift the clock, so a page can start anywhere in the narration and every kit piece still reads the real time */
const From: React.FC<{t0: number; children: React.ReactNode}> = ({t0, children}) => <Sequence from={-Math.round(t0 * 30)} layout="none">{children}</Sequence>;
const Name: React.FC<{text: string}> = ({text}) => <div style={{position: 'absolute', left: 48, top: 1560, fontFamily: 'Montserrat, sans-serif', fontWeight: 700, fontSize: 30, color: '#FFFFFF', opacity: 0.85, textShadow: '0 2px 0 #1B1611'}}>{text}</div>;

export const WordsKitSheet: React.FC<{page?: number}> = ({page = 0}) => (
  <AbsoluteFill style={{background: '#3A3128'}}>
    {page === 0 && <><Shore /><From t0={T.listen - 0.3}><Man who={SON} x={330} seed={3} turn={0.25} />
      <VerseCard refText="Matthew 8:21" text={'"Lord, let me first go and bury my father."'} words={WORDS} from={T.lord - 0.1} to={T.first - 0.05} until={T.first - 0.04} y={470} />
      <KeyWord text="First" at={T.first} y={560} /><LampCaptions tl={TL} hide={HIDE} quiet={QUIET} /></From><Name text="0 · verse card: every word is spoken · then a key word" /></>}
    {page === 1 && <><Hill /><From t0={T.but - 0.2}>
      <VerseCard refText="Matthew 6:33" note="World English Bible" text={'"But seek first God\'s Kingdom and his righteousness; and all these things will be given to you as well."'} words={WORDS} from={T.seek - 0.1} to={T.isnt - 0.05} y={600} />
      <LampCaptions tl={TL} hide={HIDE} /></From><Name text="1 · verse card: part of the verse is spoken, the rest stays quiet" /></>}
    {page === 2 && <><Doorway /><Ledger title="What he owed" at={0.2} y={400} rows={[{label: 'TO THE KING', amount: '10,000 TALENTS', at: 0.7, strikeAt: 3.4}, {label: 'OWED TO HIM', amount: '100 DENARII', at: 1.9}]} total={{label: 'FORGIVEN', amount: 'ALL OF IT', at: 3.6}} /><Name text="2 · ledger" /></>}
    {page === 3 && <><Hill /><FamilyTree y={380} nodes={[{id: 'a', name: 'Abraham', at: 0.2}, {id: 'i', name: 'Isaac', parent: 'a', at: 0.9}, {id: 'j', name: 'Jacob', parent: 'i', at: 1.6}, {id: 'ju', name: 'Judah', parent: 'j', at: 2.3, key: true}, {id: 'jo', name: 'Joseph', parent: 'j', at: 2.9}, {id: 'b', name: 'Benjamin', parent: 'j', at: 3.5}]} /><Name text="3 · family tree" /></>}
    {page === 4 && <><Shore /><Compare y={400} a={{head: 'Me first', lines: ['then You'], verdict: 'no', at: 0.3, verdictAt: 2.3}} b={{head: 'Seek first', lines: ['the kingdom'], verdict: 'yes', at: 1.3, verdictAt: 3.2}} /><Name text="4 · comparison" /></>}
    {page === 5 && <><Hill /><TimeLine at={0.2} y={640} marks={[{label: 'AD 30', x: 0.08, at: 0.7}, {label: 'AD 70', x: 0.92, at: 1.8, key: true}]} span={{from: 0.08, to: 0.92, label: '40 years', at: 2.8}} /><Name text="5 · time line" /></>}
    {page === 6 && <><MapBack /><MapCallout x={560} y={520} name="Capernaum" sub="Sea of Galilee" at={0.4} /><MapCallout x={470} y={1010} name="Jerusalem" at={2.0} side="right" /><Name text="6 · map callouts" /></>}
    {page === 7 && <><Shore /><Man who={SON} x={330} seed={3} />
      <KeyWord text="First" at={0.1} x={330} y={985} size={110} />
      <Label text="TOO SMALL TO READ" at={0.1} x={520} y={520} size={30} />
      <Label text="UNDER THE TITLE" at={0.1} x={470} y={1640} />
      <Label text="A THIRD THING" at={0.1} x={470} y={380} />
      <Name text="7 · PLANTED FAULTS: the checker must fail this page" /></>}
  </AbsoluteFill>
);

/** 22 seconds with no sound. Pictures and words only. */
export const WordsMuteTest: React.FC = () => {
  const f = useCurrentFrame(), t = f / 30 + (T.listen - 0.3);
  const scene = t < T.alive - 0.02 ? 'shore' : t < T.but - 0.02 ? 'door' : t < T.isnt - 0.02 ? 'hill' : t < T.hes - 0.02 ? 'door' : 'shore';
  // the camera is never fully still: a slow drift on the world; the words stay where they are
  const drift = `scale(${(1.1 + 0.035 * Math.sin(t * 0.9)).toFixed(4)}) translate(${(26 * Math.sin(t * 0.7 + 1)).toFixed(2)}px, ${(12 * Math.sin(t * 0.53)).toFixed(2)}px)`;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <div style={{position: 'absolute', inset: 0, transform: drift, transformOrigin: '50% 55%'}}>
        {scene === 'shore' ? <Shore /> : scene === 'door' ? <Doorway /> : <Hill />}
        <From t0={T.listen - 0.3}>
          {scene === 'shore' && <Man who={SON} x={t < T.hes ? 330 : 420} seed={3} turn={0.25} alive />}
          {scene === 'door' && <Man who={FATHER} x={330} y={1470} seed={5} turn={0.2} alive />}
          {scene === 'door' && (t >= T.bury2 - 0.02) && <Man who={SON} x={690} y={1500} seed={3} turn={-0.3} alive />}
        </From>
      </div>
      <From t0={T.listen - 0.3}>
        <VerseCard refText="Matthew 8:21" text={'"Lord, let me first go and bury my father."'} words={WORDS} from={T.lord - 0.1} to={T.first - 0.05} until={T.first - 0.04} y={470} />
        <KeyWord text="First" at={T.first} until={T.alive - 0.02} y={560} />
        <Label text="ONE VIEW · DEBATED" at={T.alive + 0.3} until={T.bury2 - 0.02} x={470} y={420} />
        {scene === 'door' && <TimeLine at={T.years} until={T.me - 0.02} y={560} marks={[{label: 'Year 1', x: 0.1, at: T.years + 0.1}, {label: 'Year 2', x: 0.5, at: T.years + 0.4}, {label: 'Year 3', x: 0.9, at: T.years + 0.7, key: true}]} />}
        {t < T.but - 0.02 && <><KeyWord text="① Me" at={T.me} y={470} size={130} motion="stamp" /><KeyWord text="② Jesus" at={T.then} y={700} size={130} motion="stamp" color={WORD_COL.white} /></>}
        <VerseCard refText="Matthew 6:33" text={'"Seek first the kingdom of God."'} words={WORDS} from={T.seek - 0.1} to={T.isnt - 0.05} at={T.but + 0.25} until={T.isnt - 0.02} y={560} />
        <Label text="JOHN 19:26-27" at={T.isnt + 0.25} until={T.hes - 0.02} x={470} y={420} />
        <KeyWord text="Later" at={T.later} strikeAt={T.later + 0.3} y={560} />
        <LampCaptions tl={TL} hide={HIDE} quiet={QUIET} />
      </From>
    </AbsoluteFill>
  );
};
export const WORDS_MUTE_FRAMES = Math.round((T.end - (T.listen - 0.3)) * 30);
