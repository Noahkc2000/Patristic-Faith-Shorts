import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import wordsJson from '../data/moral_words.json';
import {Timeline, Word} from '../lib/timing';
import {FPS} from '../theme';
import {Captions} from '../components/Captions';
import {CharacterStyleContext} from '../characters/Person';
import {S1, S2, S3, S4, S5, S6a, S6b, S7, S8, S9, S10, S11, S12, S14, S16, S17, S18, SHARDS, ShotProps, Times, Triptych} from './MoralV2Scenes';

/* "Who Decides What's Evil?" v2 — hard cuts, whip pans (both shots always in frame), a freeze-and-shatter that clears to black,
   a fast page dive; no crossfades anywhere. */
export const tl2 = new Timeline(wordsJson as Word[], FPS);
const A = (p: string, after = 0) => tl2.at(p, after);
export const T: Times = {};
Object.assign(T, {
  who: A('who decides'), evil1: A('evil'), you: A('You'), your: A('your opinion'), opinion: A('opinion'), society: A('Society'),
  slavery: A('slavery'), vote: A('vote'), evolution: A('Evolution'), cruelty: A('cruelty'), survival: A('survival'), but: A('But you'),
  know: A('know'), everywhere: A('Everywhere'), always: A('Always'), so: A('So where'), answer: A('answer'), noone: A('no one decides'),
  because: A('because'), isnt: A("isn't a thing"), thing: A('thing'), basil: A('St. Basil'), taught: A('taught'), evilHas: A('evil has'),
  lack0: A("It's a lack"), darkness: A('darkness'), absence: A('absence'), light: A('light'), and2: A('And the Good'), rulebook: A('rulebook'),
  made: A('made up'), christ1: A('Christ said'), no: A('No one is good'), godAlone: A('God alone'), goodness: A('Goodness'), chrys: A('St. John'),
  planted: A('planted'), thats: A("That's your"), conscience: A('conscience'), so2: A('So every'), callEvil: A('something evil', 50), measuring: A('measuring'), someone: A('Someone'),
  real: A('The real'), exists: A('exists'), whether2: A("It's whether"),
});
T.good = A('good', T.society);
T.is3 = A('is', A('who He'));
T.said = A('said', T.chrys);
T.aloneEnd = tl2.end('alone');
T.good3 = A('Good', T.whether2);
T.freeze = T.but - 0.5;
T.shatterEnd = T.but + 0.5;
export const MORAL2_TOTAL = tl2.end('Good', T.whether2) + 1.6;
T.end = MORAL2_TOTAL;
export const moral2Duration = Math.round(MORAL2_TOTAL * FPS);

type Shot = {s: number; C: React.FC<ShotProps>; whip?: boolean; name: string};
export const SHOTS2: Shot[] = [
  {s: 0, C: S1, name: 'S1 hook: lampada + monk'}, {s: T.you, C: S2, name: 'S2 you'}, {s: T.society, C: S3, whip: true, name: 'S3 society'},
  {s: T.evolution, C: S4, whip: true, name: 'S4 evolution'}, {s: T.freeze, C: () => <Triptych T={T} />, name: 'freeze'},
  {s: T.but, C: S5, name: 'shatter (the monk shows through the gaps)'}, {s: T.shatterEnd, C: S5, name: 'S5 monk: you know it'},
  {s: T.everywhere, C: S6a, name: 'S6a globe'}, {s: T.always, C: S6b, name: 'S6b tablet'}, {s: T.so, C: S7, name: 'S7 overhead book'},
  {s: T.answer, C: S8, name: 'S8 one candle'}, {s: T.basil, C: S9, name: 'S9 Basil'}, {s: T.lack0, C: S10, name: 'S10 darkness and light'},
  {s: T.and2, C: S11, name: 'S11 rulebook'}, {s: T.christ1, C: S12, name: 'S12 Christ'}, {s: T.chrys, C: S14, name: 'S14 Chrysostom + conscience'},
  {s: T.so2, C: S16, name: 'S16 plumb line'}, {s: T.real, C: S17, name: 'S17 book closes'}, {s: T.whether2, C: S18, name: 'S18 the door'},
];
const WHIP = 4 / FPS;
const easeIO = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);

const Shatter: React.FC<{t: number}> = ({t}) => {
  const k = Math.max(0, (t - T.but) / 0.5);
  if (k >= 1) return null;
  // a fast outward burst (ease-out) plus gravity, so every shard has left the frame by the end; the next shot shows in the gaps
  const eo = 1 - Math.pow(1 - k, 3), g = k * k;
  return (
    <g>
      <defs><g id="tripG2"><Triptych T={T} /></g></defs>
      {SHARDS.map((sh, i) => {
        const [cx, cy] = sh.c;
        const out = eo * 0.9 + g * 1.6;
        const dx = (cx - 540) * out, dy = (cy - 1270) * out + g * 1500;
        const rot = (i % 2 ? 1 : -1) * (eo * 10 + g * (24 + (i % 5) * 9));
        const sc = 1 + eo * 0.35 + g * (1.4 + (i % 3) * 0.5);
        return (
          <g key={i} transform={`translate(${cx + dx} ${cy + dy}) rotate(${rot}) scale(${sc}) translate(${-cx} ${-cy})`}>
            <defs><clipPath id={`shard2${i}`}><polygon points={sh.pts.map((p) => p.join(',')).join(' ')} /></clipPath></defs>
            <g clipPath={`url(#shard2${i})`}><use href="#tripG2" /></g>
            <polygon points={sh.pts.map((p) => p.join(',')).join(' ')} fill="#DDEFFF" opacity={0.1} stroke="#F4FBFF" strokeWidth={5} strokeOpacity={0.85} />
          </g>
        );
      })}
    </g>
  );
};
const Cracks: React.FC<{t: number}> = ({t}) => {
  const c = Math.min(1, Math.max(0, (t - (T.freeze + 0.15)) / 0.2));
  if (c <= 0) return null;
  return <g>{SHARDS.map((sh, i) => <polyline key={i} points={sh.pts.map((p) => p.join(',')).join(' ')} fill="none" stroke="#F4FBFF" strokeWidth={5} strokeOpacity={0.9} strokeDasharray={`${c * 1400} 4000`} />)}</g>;
};

/** Caption backing on bright frames (open glowing book, the scroll of light, the gold Christ scenes). */
const scrimAt = (t: number) => (t >= T.so + 1.2 && t < T.answer ? 1 : t >= T.made - 0.2 && t < T.chrys ? 1 : 0);

export const MoralV2Video: React.FC<{hideCaptions?: boolean}> = ({hideCaptions}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  let idx = 0;
  for (let i = 0; i < SHOTS2.length; i++) if (t >= SHOTS2[i].s) idx = i;
  const cur = SHOTS2[idx];
  const layers: React.ReactNode[] = [];
  const wi = SHOTS2.findIndex((sh, i) => i > 0 && sh.whip && Math.abs(t - sh.s) < WHIP);
  if (wi > 0) {
    const A0 = SHOTS2[wi - 1], B0 = SHOTS2[wi];
    const u = easeIO((t - (B0.s - WHIP)) / (2 * WHIP));
    layers.push(<g key="out" transform={`translate(${-1080 * u} 0)`} filter="url(#whipBlur2)"><A0.C t={Math.min(t, B0.s - 0.001)} T={T} /></g>);
    layers.push(<g key="in" transform={`translate(${1080 * (1 - u)} 0)`} filter="url(#whipBlur2)"><B0.C t={Math.max(t, B0.s)} T={T} /></g>);
  } else {
    layers.push(<cur.C key="cur" t={t} T={T} />);
  }
  return (
    <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1]}}>
      <AbsoluteFill style={{background: '#000'}}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <defs><filter id="whipBlur2" x="-20%" y="0" width="140%" height="100%"><feGaussianBlur stdDeviation="46 0" /></filter></defs>
          {layers}
          {t >= T.freeze && t < T.but && <Cracks t={t} />}
          {t >= T.freeze && t < T.freeze + 0.07 && <rect x={0} y={0} width={1080} height={1920} fill="#fff" opacity={1 - (t - T.freeze) / 0.07} />}
          {t >= T.but && t < T.shatterEnd && <Shatter t={t} />}
        </svg>
        <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse 80% 65% at 50% 48%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.36) 100%)'}} />
        {/* Scripture reference for Christ's words: legible Montserrat SemiBold with a backing, inside the safe zone */}
        {t > T.no - 0.1 && t < T.goodness && (
          <div style={{position: 'absolute', left: 0, right: 150, top: 690, display: 'flex', justifyContent: 'center'}}>
            <div style={{fontFamily: "'Montserrat', sans-serif", fontWeight: 600, fontSize: 44, color: '#FFF4DC', background: 'rgba(20,12,6,0.6)', padding: '8px 26px', borderRadius: 30}}>Mark 10:18</div>
          </div>
        )}
        {!hideCaptions && <Captions tl={tl2} options={CAPTIONS} top={430} size={112} highlight="#FFD93B" base="#FFFFFF" scrim={scrimAt} />}
        <Audio src={staticFile('moral/voice.mp3')} />
      </AbsoluteFill>
    </CharacterStyleContext.Provider>
  );
};
const CAPTIONS = {maxWords: 3, maxChars: 12, emphasis: ['know', 'always', 'conscience', 'someone'], keep: ['St. Basil the Great', 'St. John Chrysostom']};
