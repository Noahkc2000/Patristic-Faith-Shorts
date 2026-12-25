/* LifeEngineTest (stage 2, 2026-12-25): the life engine in one picture. A test only; no video uses it.
   Three people listen to eight seconds of narration (src/data/cana_words.json). Nothing here is animated by hand: every look,
   nod, breath, blink, habit and change of stance comes from `shotLife` and the cards.
   props: page 0 = three listeners (one holy) · page 1 = one of them speaks the line · page 2 = something big happens at 2 s (the startle) · `plain: true` = without people="2027" */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {LampRig, LampstandStyle, lampLook} from '../Lampstand';
import {castPerson, castRig2027} from '../../characters/Casting';
import {CHRIST} from '../../characters/cast';
import type {Look} from '../../characters/Person';
import type {Word} from '../face/faceMath';
import cana from '../../data/cana_words.json';
import {shotLife, type ShotLifeSpec} from './index';

const JESUS: Look = lampLook({...CHRIST, feet: '#6A4A2E'} as Look);
/** long robes, so that the stance can be seen */
const long = <R extends {look: Look}>(r: R): R => ({...r, look: {...r.look, short: undefined, sleeves: 'normal'} as Look});
const MAN = long(castRig2027(castPerson({sex: 'm', age: 42, role: 'farmer', seed: 7301, era: 'herodianJudea', people: 'israelite'})));
const LAD = long(castRig2027(castPerson({sex: 'm', age: 21, role: 'craftsman', seed: 7302, era: 'herodianJudea', people: 'israelite'})));
type Spot = {x: number; y: number; s: number};
type Places = Record<'jesus' | 'man' | 'lad', Spot>;
/** feet and size of each; the face sits about 590 units above the feet. Page 1 leaves room for the hand of the one who speaks. */
const PLACES: [Places, Places] = [
  {jesus: {x: 270, y: 1560, s: 1.08}, man: {x: 620, y: 1500, s: 1.0}, lad: {x: 890, y: 1590, s: 1.04}},
  {jesus: {x: 190, y: 1560, s: 0.98}, man: {x: 640, y: 1560, s: 0.98}, lad: {x: 930, y: 1470, s: 0.84}},
];
const face = (p: Spot): [number, number] => [p.x, p.y - 590 * p.s];
const WORDS = (cana as Word[]).filter((w) => w.start < 9);
const people = (P: Places): ShotLifeSpec['people'] => ({
  jesus: {seed: 61, holy: true, facing: 1, at: face(P.jesus)},
  man: {seed: 14, card: 'labourer', facing: -1, at: face(P.man)},
  lad: {seed: 27, card: 'youth', facing: -1, at: face(P.lad)},
});
const HEAR = shotLife({until: 8, people: people(PLACES[0]), narration: {words: WORDS, stress: ['first', 'six']}, focus: [[0, 'jesus'], [5.2, [440, 1640]]]});
const SPEAK = shotLife({until: 8, people: people(PLACES[1]), turns: [{who: 'man', words: WORDS.filter((w) => w.start > 0.9 && w.start < 8), cues: WORDS.filter((w) => w.start > 0.9 && w.start < 8).flatMap((w) => [
  {start: w.start, end: (w.start + w.end) / 2, value: 'C'}, {start: (w.start + w.end) / 2, end: w.end, value: 'B'}])} as NonNullable<ShotLifeSpec['turns']>[number]]});
const BIG = shotLife({until: 8, people: people(PLACES[0]), narration: {words: WORDS}, events: [{t: 2, at: [1040, 700], big: true}]});
export const LIFE_TEST = {HEAR, SPEAK, BIG};

export const LifeEngineTest: React.FC<{page?: 0 | 1 | 2; plain?: boolean}> = ({page = 0, plain = false}) => {
  const {fps} = useVideoConfig(), t = useCurrentFrame() / fps, L = page === 2 ? BIG : page === 1 ? SPEAK : HEAR, AT = PLACES[page === 1 ? 1 : 0];
  const lad = <LampRig {...LAD} t={t} seed={27} x={AT.lad.x} y={AT.lad.y} scale={AT.lad.s} flip turn={0.2} alive={L.lad} />;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#C9D6D2 0%, #E8DDC2 58%, #CDB78E 58.2%, #B99F72 100%)'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <LampstandStyle {...(plain ? {} : {people: '2027' as const})}>
          {page === 1 && lad}
          <LampRig {...MAN} t={t} seed={14} x={AT.man.x} y={AT.man.y} scale={AT.man.s} turn={-0.15} alive={L.man} />
          <LampRig look={JESUS} holy t={t} seed={61} x={AT.jesus.x} y={AT.jesus.y} scale={AT.jesus.s} turn={0.2} alive={L.jesus} />
          {page !== 1 && lad}
        </LampstandStyle>
      </svg>
    </AbsoluteFill>
  );
};
