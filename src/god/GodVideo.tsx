import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import wordsJson from '../data/god_words.json';
import {Timeline, Word} from '../lib/timing';
import {FPS} from '../theme';
import {Captions} from '../components/Captions';
import {CharacterStyleContext} from '../characters/Person';
import {G1, G1b, G2, G3, G4, G5, G6, G7, G8, G9, G10, G11, G12, G13, G14, G15, ShotProps, Times} from './GodScenes';

/* "Can God Die?" — every shot keyed to the voiceover's word times; hard cuts, a smash cut, light flashes, no crossfades. */
export const tl = new Timeline(wordsJson as Word[], FPS);
const A = (p: string, after = 0) => tl.at(p, after);
const T: Times = {};
T.sing = A('sing');
T.shocking = A('shocking');
T.that = A('that Christ');
T.holy = A('Holy');
T.trinity = A('Trinity');
T.crucified = A('crucified');
T.so1 = A('So can');
T.die1 = A('die', T.so1);
T.if1 = A('If God');
T.held = A('held');
T.together = A('together');
T.three = A('three days');
T.but1 = A('But if');
T.how = A('how could');
T.save = A('save');
T.christ2 = A('Christ is one');
T.eternal = A('eternal');
T.two = A('two natures');
T.fullyGod = A('fully God');
T.fullyMan = A('fully man');
T.united = A('united');
T.never1 = A('never mixed');
T.so2 = A('So who');
T.truly = A('truly');
T.but2 = A('But what');
T.not = A('Not His');
T.god3 = A('God cannot');
T.he = A('He died in');
T.stJohn = A('St. John');
T.chop = A('Chop');
T.sun = A('sun shines');
T.falls = A('falls');
T.sunlight = A('sunlight');
T.cut = A('cut');
T.and3 = A('And when');
T.soul = A('soul');
T.left = A('left');
T.divinity2 = A('His divinity never');
T.as1 = A('As the Church');
T.inThe = A('In the tomb');
T.tomb = A('tomb');
T.hades = A('Hades');
T.throne = A('throne');
T.all = A('all at once');
T.death1 = A('Death swallowed');
T.swallowed = A('swallowed');
T.body = A('body', T.swallowed);
T.found = A('found');
T.inside = A('inside');
T.thats = A("That's why");
T.trampled = A('trampled');
T.death2 = A('death', A('by death'));
export const GOD_TOTAL = tl.end('death', A('by death')) + 1.7;
T.end = GOD_TOTAL;
export const godDuration = Math.round(GOD_TOTAL * FPS);

type Shot = {s: number; C: React.FC<ShotProps>; flash?: boolean; black?: boolean};
const SHOTS: Shot[] = [
  {s: 0, C: G1}, {s: T.sing, C: G1b}, {s: T.that, C: G2}, {s: T.crucified, C: G3, black: true}, {s: T.so1, C: G4},
  {s: T.if1, C: G5}, {s: T.but1, C: G6}, {s: T.christ2, C: G7, flash: true}, {s: T.so2, C: G8}, {s: T.but2, C: G9},
  {s: T.stJohn, C: G10}, {s: T.and3, C: G11}, {s: T.as1, C: G12}, {s: T.inThe, C: G13}, {s: T.death1, C: G14},
  {s: T.thats, C: G15, flash: true},
];

export const GodVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const talk = tl.speaking(t);
  let idx = 0;
  for (let i = 0; i < SHOTS.length; i++) if (t >= SHOTS[i].s) idx = i;
  const cur = SHOTS[idx];
  const since = t - cur.s;
  return (
    <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1]}}>
      <AbsoluteFill style={{background: '#000'}}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <cur.C t={t} T={T} talk={talk} />
          {/* light flash (gold, 3 frames) / smash to black (5 frames) on the cut */}
          {cur.flash && since < 0.1 && <rect x={0} y={0} width={1080} height={1920} fill="#FFF4D0" opacity={1 - since / 0.1} />}
          {cur.black && since < 0.17 && <rect x={0} y={0} width={1080} height={1920} fill="#000" />}
        </svg>
        <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse 80% 65% at 50% 48%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.34) 100%)'}} />
        <Captions tl={tl} options={CAPTIONS} top={430} size={112} highlight="#FFD93B" base="#FFFFFF" />
        <Audio src={staticFile('god/voice.mp3')} />
      </AbsoluteFill>
    </CharacterStyleContext.Provider>
  );
};

const CAPTIONS = {maxWords: 3, maxChars: 12, emphasis: ['shocking', 'crucified', 'inside', 'trampled'],
  keep: ['St. John of Damascus', 'Holy Trinity', 'Son of God', 'fully God', 'fully man', 'never mixed']};
