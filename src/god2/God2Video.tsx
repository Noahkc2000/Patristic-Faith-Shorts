import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import wordsJson from '../data/god2_words.json';
import {Timeline, Word} from '../lib/timing';
import {FPS} from '../theme';
import {Captions} from '../components/Captions';
import {CharacterStyleContext} from '../characters/Person';
import {G2, G5, G6, G7, G13, G14, G15} from '../god/GodScenes';
import {S1, S2a, S2c, S3, S6, S8, S10, S11, S12a, S14b, ShotProps, Times} from './God2Scenes';

/* "Can God Die?" v5 (owner's Mark voiceover). Hard cuts on the beat, a smash to black on "crucified", gold light flashes
   on the revelations; no crossfades. Colour script: church gold → storm grey → cold cosmos → icon gold → storm + steady
   gold light → morning sun → dark tomb with gold → red Hades → Paschal gold → candlelit church. */
export const tl5 = new Timeline(wordsJson as Word[], FPS);
const A = (p: string, after = 0) => tl5.at(p, after);
export const T: Times = {};
Object.assign(T, {
  sing: A('sing'), shocking: A('shocking'), that: A('that Christ'), one: A('one of'), holy: A('Holy'), trinity: A('Trinity'), was: A('was crucified'),
  crucified: A('crucified'), so1: A('So can'), if1: A('If God'), held: A('held'), together: A('together'), three: A('three days'),
  but1: A('But if'), how: A('how could'), save: A('save'), christ2: A('Christ is one'), eternal: A('eternal'), two: A('two natures'),
  fullyGod: A('fully God'), fullyMan: A('fully man'), united: A('united'), never1: A('never mixed'), so2: A('So who'), truly: A('truly'),
  but2: A('But what'), not: A('Not His'), god3: A('God cannot'), he: A('He died in'), stJohn: A('St. John'), chop: A('Chop'),
  sun: A('sun shines'), falls: A('falls'), sunlight: A('sunlight'), cut: A('cut'), and3: A('And when'), soul: A('soul'), left: A('left'),
  divinity2: A('His divinity never'), as1: A('As the Church'), inThe: A('In the tomb'), tomb: A('tomb'), hades: A('Hades'), throne: A('throne'),
  all: A('all at once'), death1: A('Death swallowed'), swallowed: A('swallowed'), found: A('found'), inside: A('inside'), thats: A("That's why"),
  trampled: A('trampled'), by: A('by death'),
});
T.die1 = A('die', T.so1);
T.body = A('body', T.swallowed);
T.death2 = A('death', T.by);
export const GOD5_TOTAL = tl5.end('death', T.by) + 1.7;
T.end = GOD5_TOTAL;
export const god5Duration = Math.round(GOD5_TOTAL * FPS);

type Shot = {s: number; C: React.FC<ShotProps>; flash?: boolean; black?: boolean; name: string};
const old = (C: React.FC<{t: number; T: Times; talk: boolean}>): React.FC<ShotProps> => ({t, T: TT}) => <C t={t} T={TT} talk={false} />;
const G6late: React.FC<ShotProps> = ({t, T: TT}) => <G6 t={t} T={{...TT, but1: TT.but1 - 0.0}} talk={false} />;
export const SHOTS5: Shot[] = [
  {s: 0, C: S1, name: 'S1 hook: crane down from the dome'},
  {s: T.that, C: S2a, name: 'S2a Golgotha shadow play'},
  {s: T.one, C: old(G2), name: 'S2b one of the Holy Trinity'},
  {s: T.was, C: S2c, black: true, name: 'S2c crucified (smash cut, lightning)'},
  {s: T.so1, C: S3, name: 'S3 monk asks'},
  {s: T.if1, C: old(G5), name: 'S4 universe / three days'},
  {s: T.but1, C: G6late, name: 'S5 one man, the whole world'},
  {s: T.christ2, C: S6, flash: true, name: 'S6 Christ one person'},
  {s: T.united, C: old(G7), name: 'S7 iron in the fire'},
  {s: T.so2, C: S8, name: 'S8-9 the Cross, storm, steady light'},
  {s: T.stJohn, C: S10, name: 'S10 Damascene: the tree and the sun'},
  {s: T.and3, C: S11, name: 'S11 tomb: body and soul'},
  {s: T.as1, C: S12a, name: 'S12a as the Church sings'},
  {s: T.inThe, C: old(G13), name: 'S12b tomb / Hades / throne'},
  {s: T.death1, C: old(G14), name: 'S13 death swallowed'},
  {s: T.thats, C: old(G15), flash: true, name: 'S14a Anastasis'},
  {s: T.by, C: S14b, name: 'S14b Pascha candles (ending)'},
];

/** Caption backing on bright frames (gold Christ, Anastasis, the throne panel, the sunny hillside). */
const scrimAt = (t: number) => (t >= T.christ2 && t < T.united ? 0.8 : t >= T.stJohn && t < T.and3 ? 0.7 : t >= T.thats && t < T.by ? 0.8 : 0);

export const God5Video: React.FC<{hideCaptions?: boolean}> = ({hideCaptions}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  let idx = 0;
  for (let i = 0; i < SHOTS5.length; i++) if (t >= SHOTS5[i].s) idx = i;
  const cur = SHOTS5[idx];
  const since = t - cur.s;
  return (
    <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1]}}>
      <AbsoluteFill style={{background: '#000'}}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <cur.C t={t} T={T} />
          {cur.flash && since < 0.1 && <rect x={0} y={0} width={1080} height={1920} fill="#FFF4D0" opacity={1 - since / 0.1} />}
          {cur.black && since < 0.17 && <rect x={0} y={0} width={1080} height={1920} fill="#000" />}
        </svg>
        <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse 80% 65% at 50% 48%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.34) 100%)'}} />
        {!hideCaptions && <Captions tl={tl5} options={CAPTIONS} top={430} size={112} highlight="#FFD93B" base="#FFFFFF" scrim={scrimAt} />}
        <Audio src={staticFile('god2/voice.mp3')} />
      </AbsoluteFill>
    </CharacterStyleContext.Provider>
  );
};

const CAPTIONS = {maxWords: 3, maxChars: 12, emphasis: ['shocking', 'crucified', 'inside', 'trampled'],
  keep: ['St. John of Damascus', 'Holy Trinity', 'Son of God', 'fully God', 'fully man', 'never mixed']};
