import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import wordsJson from '../data/moral_words.json';
import {Timeline, Word} from '../lib/timing';
import {FPS} from '../theme';
import {Captions} from '../components/Captions';
import {CharacterStyleContext} from '../characters/Person';
import {S1, S2, S3, S4, S5, S6a, S6b, S7, S8, S9, S10, S11, S12, S14, S16, S17, S18, SHARDS, ShotProps, Times, Triptych} from './MoralScenes';

/* "If There's No God, Who Decides What's Evil?" — every shot is keyed to the voiceover's word times. Hard cuts on the beat,
   whip pans, a freeze-and-shatter, a dive into the page, light flashes (no crossfades). */
export const tl = new Timeline(wordsJson as Word[], FPS);
const A = (p: string, after = 0) => tl.at(p, after);
const T: Times = {};
T.evil1 = A('evil');
T.you = A('You');
T.opinion = A('opinion');
T.society = A('Society');
T.good = A('good', T.society);
T.vote = A('vote');
T.evolution = A('Evolution');
T.cruelty = A('cruelty');
T.survival = A('survival');
T.but = A('But');
T.know = A('know');
T.everywhere = A('Everywhere');
T.always = A('Always');
T.so = A('So where');
T.answer = A('answer');
T.noone = A('no one decides');
T.because = A('because');
T.isnt = A("isn't a thing");
T.thing = A('thing');
T.basil = A('St. Basil');
T.evilHas = A('evil has');
T.lack0 = A("It's a lack");
T.darkness = A('darkness');
T.absence = A('absence');
T.light = A('light');
T.and2 = A('And the Good');
T.rulebook = A('rulebook');
T.made = A('made up');
T.christ1 = A('Christ said');
T.no = A('No one is good');
T.godAlone = A('God alone');
T.alone = A('alone');
T.goodness = A('Goodness');
T.is3 = A('is', A('who He'));
T.chrys = A('St. John');
T.planted = A('planted');
T.thats = A("That's your");
T.conscience = A('conscience');
T.so2 = A('So every');
T.measuring = A('measuring');
T.someone = A('Someone');
T.real = A('The real');
T.exists = A('exists');
T.whether2 = A("It's whether");
T.good3 = A('Good', T.whether2);
T.freeze = T.but - 0.5;
export const MORAL_TOTAL = tl.end('Good', T.whether2) + 1.65;
T.end = MORAL_TOTAL;
export const moralDuration = Math.round(MORAL_TOTAL * FPS);

type Shot = {s: number; C: React.FC<ShotProps>; whip?: boolean};
const SHOTS: Shot[] = [
  {s: 0, C: S1}, {s: T.you, C: S2}, {s: T.society, C: S3, whip: true}, {s: T.evolution, C: S4, whip: true},
  {s: T.freeze, C: () => <Triptych T={T} />}, {s: T.but, C: S5}, {s: T.everywhere, C: S6a}, {s: T.always, C: S6b},
  {s: T.so, C: S7}, {s: T.answer, C: S8}, {s: T.basil, C: S9}, {s: T.lack0, C: S10}, {s: T.and2, C: S11},
  {s: T.christ1, C: S12}, {s: T.chrys, C: S14}, {s: T.so2, C: S16}, {s: T.real, C: S17}, {s: T.whether2, C: S18},
];
const WHIP = 4 / FPS; // half of an 8-frame whip pan

const Shatter: React.FC<{t: number}> = ({t}) => {
  // cracks spread over the frozen images, then the glass flies toward the camera
  const crack = Math.min(1, Math.max(0, (t - (T.freeze + 0.18)) / 0.2));
  const k = Math.max(0, (t - T.but) / 0.55);
  if (k >= 1) return null;
  const e = k * k;
  return (
    <g>
      <defs><g id="tripG"><Triptych T={T} /></g></defs>
      {SHARDS.map((sh, i) => {
        const [cx, cy] = sh.c;
        const dx = (cx - 540) * e * 1.6, dy = (cy - 980) * e * 1.6 + e * 300;
        const rot = (i % 2 ? 1 : -1) * e * (20 + (i % 5) * 9);
        const sc = 1 + e * (1.4 + (i % 3) * 0.5);
        return (
          <g key={i} transform={`translate(${cx + dx} ${cy + dy}) rotate(${rot}) scale(${sc}) translate(${-cx} ${-cy})`} opacity={1 - Math.max(0, k - 0.6) / 0.4}>
            <defs><clipPath id={`shard${i}`}><polygon points={sh.pts.map((p) => p.join(',')).join(' ')} /></clipPath></defs>
            <g clipPath={`url(#shard${i})`}><use href="#tripG" /></g>
            <polygon points={sh.pts.map((p) => p.join(',')).join(' ')} fill="#DDEFFF" opacity={0.12} stroke="#F4FBFF" strokeWidth={crack * 5} strokeOpacity={0.85} />
          </g>
        );
      })}
    </g>
  );
};

const Cracks: React.FC<{t: number}> = ({t}) => {
  const crack = Math.min(1, Math.max(0, (t - (T.freeze + 0.18)) / 0.2));
  if (crack <= 0) return null;
  return (
    <g>
      {SHARDS.map((sh, i) => (
        <polyline key={i} points={sh.pts.map((p) => p.join(',')).join(' ')} fill="none" stroke="#F4FBFF" strokeWidth={5} strokeOpacity={0.9} strokeDasharray={`${crack * 1400} 4000`} />
      ))}
      <circle cx={540} cy={980} r={30 + 30 * crack} fill="#fff" opacity={0.6 * crack} />
    </g>
  );
};

export const MoralVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const talk = tl.speaking(t);
  let idx = 0;
  for (let i = 0; i < SHOTS.length; i++) if (t >= SHOTS[i].s) idx = i;
  const cur = SHOTS[idx];
  const layers: React.ReactNode[] = [];
  const easeIO = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
  // whip pan: the old and new shots slide together, edge to edge, so the frame is never empty
  const wi = SHOTS.findIndex((sh, i) => i > 0 && sh.whip && Math.abs(t - sh.s) < WHIP);
  if (wi > 0) {
    const A0 = SHOTS[wi - 1], B0 = SHOTS[wi];
    const u = easeIO((t - (B0.s - WHIP)) / (2 * WHIP));
    layers.push(<g key="out" transform={`translate(${-1080 * u} 0)`} filter="url(#whipBlur)"><A0.C t={Math.min(t, B0.s - 0.001)} T={T} talk={talk} /></g>);
    layers.push(<g key="in" transform={`translate(${1080 * (1 - u)} 0)`} filter="url(#whipBlur)"><B0.C t={Math.max(t, B0.s)} T={T} talk={talk} /></g>);
  } else {
    layers.push(<cur.C key="cur" t={t} T={T} talk={talk} />);
  }
  const dark = ['S1', 'S5', 'S8', 'S9', 'S10', 'S17', 'S18'].length; void dark;
  return (
    <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1]}}>
      <AbsoluteFill style={{background: '#000'}}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <defs><filter id="whipBlur" x="-20%" y="0" width="140%" height="100%"><feGaussianBlur stdDeviation="46 0" /></filter></defs>
          {layers}
          {t >= T.freeze && t < T.but && <Cracks t={t} />}
          {t >= T.freeze && t < T.freeze + 0.07 && <rect x={0} y={0} width={1080} height={1920} fill="#fff" opacity={1 - (t - T.freeze) / 0.07} />}
          {t >= T.but && t < T.but + 0.6 && <Shatter t={t} />}
        </svg>
        <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse 80% 65% at 50% 48%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.38) 100%)'}} />
        <Captions tl={tl} options={CAPTIONS} top={430} size={112} highlight="#FFD93B" base="#FFFFFF" />
        <Audio src={staticFile('moral/voice.mp3')} />
      </AbsoluteFill>
    </CharacterStyleContext.Provider>
  );
};

const CAPTIONS = {maxWords: 3, maxChars: 12, emphasis: ['know', 'always', 'conscience', 'someone'], keep: ['St. Basil the Great', 'St. John Chrysostom']};
