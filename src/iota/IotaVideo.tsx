import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import wordsJson from '../data/iota_words.json';
import {Timeline, Word} from '../lib/timing';
import {FPS} from '../theme';
import {Captions} from '../components/Captions';
import {CharacterStyleContext} from '../characters/Person';
import * as S from './IotaScenes';

/* "One Letter" (homoousios vs homoiousios) — the owner's Mark voiceover. Hard cuts on the words, punch-ins on key words,
   a white flash on "Wrong", no crossfades. Colour script: warm parchment → Alexandrian daylight → dark diagram (gold above /
   blue below) → Nicaea → cold map → Jerome's lamp → grey world → dawn behind Athanasius → dark pit → gold light → church. */
export const tlI = new Timeline(wordsJson as Word[], FPS);
const A = (p: string, after = 0) => tlI.at(p, after);
export const T: S.Times = {};
Object.assign(T, {
  and1: A('and it almost'), smallest: A('smallest'), changed: A('changed'), jesus: A('Jesus'), listen: A('Listen'), homo1: A('homoousios'),
  homoi1: A('homoiousios'), hear: A('Hear'), diff: A('difference'), tiny: A('tiny'), in300: A('In the 300s'), priest: A('priest'), arius: A('Arius'),
  taught: A('taught'), created: A('created'), glorious: A('glorious'), notGod: A('but not God'), in325: A('In 325'), church: A('the Church answered'),
  oneWord: A('with one word'), same: A('the same essence as'), fully: A('fully God'), then: A('Then compromise'), compromise: A('compromise'),
  spread: A('spread'), notSame: A('not the same'), similar: A('just similar'), extra: A('One extra'), harmless: A('Harmless'), wrong: A('Wrong'),
  similar2: A('Similar leaves'), isnt: A("isn't"), quite: A('quite'), while1: A('And for a while'), winning: A('winning'), jerome: A('St. Jerome'),
  whole: A('the whole world'), groaned: A('groaned'), arian: A('Arian'), bishop: A('One bishop'), bend: A('bend'), athan: A('St. Athanasius'),
  exiled: A('exiled'), against: A('Athanasius against'), why: A('Why fight'), because: A('Because'), creature: A('creature'), save: A('save'),
  only: A('Only God'), unite: A('unite'), andIf: A('And if Christ'), truly: A('truly'), became: A('God became'), soThat: A('so that man'),
  become: A('could become'), grace: A('by grace'), every: A('Every Sunday'), ofOne: A('of one essence'),
});
T.i = A('I', T.tiny);
T.homo2 = A('homoousios', T.in325);
T.essence = A('essence', T.same);
T.father = A('Father', T.same);
T.homoi2 = A('homoiousios', T.then);
T.oneEnd = A('One letter', T.every);
export const IOTA_TOTAL = tlI.end('letter', T.oneEnd) + 1.6;
T.end = IOTA_TOTAL;
export const iotaDuration = Math.round(IOTA_TOTAL * FPS);

type Shot = {s: number; C: React.FC<S.ShotProps>; flash?: boolean; name: string};
export const SHOTS_I: Shot[] = [
  {s: 0, C: S.S1, name: 'hook: the golden iota'}, {s: T.and1, C: S.S1b, name: 'crack through the icon stops'},
  {s: T.listen, C: S.S2, name: 'monk: listen'}, {s: T.homo1, C: S.S3, name: 'the two words'}, {s: T.hear, C: S.S4, name: 'the extra iota'},
  {s: T.in300, C: S.S5, name: 'Alexandria'}, {s: T.priest, C: S.S6, name: 'Arius teaching'}, {s: T.taught, C: S.S7, name: 'line: Son below'},
  {s: T.in325, C: S.S8, name: 'Nicaea'}, {s: T.church, C: S.S9, name: 'the Council'}, {s: T.homo2, C: S.S10, name: 'homoousios'},
  {s: T.same, C: S.S11, name: 'light from light'}, {s: T.fully, C: S.S12, flash: true, name: 'line: Son above'},
  {s: T.then, C: S.S13, name: 'compromise creeds spread'}, {s: T.homoi2, C: S.S14, name: 'homoiousios'}, {s: T.notSame, C: S.S15, name: 'coins'},
  {s: T.extra, C: S.S16, name: 'the hopping iota'}, {s: T.harmless, C: S.S17, name: 'monk shrug'}, {s: T.wrong, C: S.S18, flash: true, name: 'monk: Wrong'},
  {s: T.similar2, C: S.S19, name: 'line: not quite'}, {s: T.while1, C: S.S20, name: 'map goes grey'}, {s: T.jerome, C: S.S21, name: 'Jerome'},
  {s: T.groaned, C: S.S22, name: 'the grey world'}, {s: T.bishop, C: S.S23, name: 'he would not bend'}, {s: T.athan, C: S.S24, name: 'Athanasius'},
  {s: T.exiled, C: S.S25, name: 'five exiles'}, {s: T.against, C: S.S26, name: 'contra mundum'}, {s: T.why, C: S.S27, name: 'monk: why'},
  {s: T.because, C: S.S28, name: 'the pit'}, {s: T.only, C: S.S29, name: 'Christ lifts him'}, {s: T.andIf, C: S.S30, name: 'Christ truly God'},
  {s: T.became, C: S.S31, name: 'Nativity'}, {s: T.soThat, C: S.S32, name: 'by grace'}, {s: T.every, C: S.S33, name: 'Sunday Creed'},
  {s: T.oneEnd, C: S.S34, name: 'end: the iota'},
];

/** Captions step aside while the words / a quote are written on screen. */
const hideCaps = (t: number) => (t >= T.homo1 - 0.05 && t < T.in300) || (t >= T.homo2 && t < T.same) || (t >= T.homoi2 && t < T.notSame)
  || (t >= T.whole - 0.1 && t < T.bishop) || (t >= T.against + 0.3 && t < T.why) || (t >= T.ofOne - 0.1 && t < T.oneEnd);
const scrimAt = (t: number) => (t < T.listen || (t >= T.homo1 && t < T.in300) || (t >= T.extra && t < T.harmless) || t >= T.oneEnd ? 0.6 : (t >= T.in300 && t < T.taught) || (t >= T.in325 && t < T.church) ? 0.7 : 0);

export const IotaVideo: React.FC<{hideCaptions?: boolean}> = ({hideCaptions}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  let idx = 0;
  for (let i = 0; i < SHOTS_I.length; i++) if (t >= SHOTS_I[i].s) idx = i;
  const cur = SHOTS_I[idx];
  const since = t - cur.s;
  const q = t >= T.whole - 0.1 && t < T.bishop ? Math.min(1, (t - (T.whole - 0.1)) / 0.12) : 0;
  return (
    <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1]}}>
      <AbsoluteFill style={{background: '#000'}}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <cur.C t={t} T={T} />
          {cur.flash && since < 0.1 && <rect x={0} y={0} width={1080} height={1920} fill="#FFF4D0" opacity={1 - since / 0.1} />}
          {/* St. Jerome's words, as he wrote them (Dialogue against the Luciferians 19) */}
          {q > 0 && (
            <g opacity={q} transform={`translate(0 ${(1 - q) * 20})`}>
              <rect x={70} y={440} width={940} height={330} rx={22} fill="#1B1611" opacity={0.78} />
              <text x={540} y={540} textAnchor="middle" fontFamily="'EB Garamond', serif" fontStyle="italic" fontSize={58} fill="#FFF1C4">“The whole world groaned,</text>
              <text x={540} y={612} textAnchor="middle" fontFamily="'EB Garamond', serif" fontStyle="italic" fontSize={58} fill="#FFF1C4">and was astonished to find</text>
              <text x={540} y={684} textAnchor="middle" fontFamily="'EB Garamond', serif" fontStyle="italic" fontSize={58} fill="#FFF1C4">itself Arian.”</text>
              <text x={540} y={740} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={700} fontSize={28} fill="#C9B48A">ST. JEROME · AGAINST THE LUCIFERIANS 19</text>
            </g>
          )}
        </svg>
        <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse 80% 65% at 50% 48%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.32) 100%)'}} />
        {!hideCaptions && !hideCaps(t) && <Captions tl={tlI} options={CAPTIONS} top={430} size={112} highlight="#FFD93B" base="#FFFFFF" scrim={scrimAt} />}
        <Audio src={staticFile('iota/voice.mp3')} />
      </AbsoluteFill>
    </CharacterStyleContext.Provider>
  );
};
const CAPTIONS = {maxWords: 3, maxChars: 12, emphasis: ['tiny', 'wrong', 'grace'], keep: ['St. Jerome', 'St. Athanasius', 'one essence']};
