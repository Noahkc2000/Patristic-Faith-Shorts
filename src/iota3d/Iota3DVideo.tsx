import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {FPS} from '../theme';
import {Captions} from '../components/Captions';
import {CharacterStyleContext} from '../characters/Person';
import * as S from '../iota/IotaScenes';
import {T, tlI, IOTA_TOTAL} from '../iota/IotaVideo';
import {C2, C5, C6, C8, C9, C10, C14, C17, C18, C23, C24, C25, C27, C33} from './Iota3DScenes';

/* "One Letter" — 3D rebuild (owner, 2026-12-02): the full script (77 s, the original Mark recording), 2D rig characters inside
   Blender 5.2 sets (council hall at Nicaea, Athanasius's exile cell, a present-day nave), the teaching graphics kept 2D.
   Hard cuts on words, punch-ins on key words, gold flashes on "fully God" / "Wrong", no crossfades. Shot list: shotlist.yaml. */
export const iota3dDuration = Math.round(IOTA_TOTAL * FPS);
type Shot = {s: number; C: React.FC<S.ShotProps>; flash?: boolean; name: string};
export const SHOTS_3D: Shot[] = [
  {s: 0, C: S.S1, name: 'S1 hook: the golden iota'}, {s: T.and1, C: S.S1b, name: 'S1b crack stops before Christ'},
  {s: T.listen, C: C2, name: 'S2 3D: candle on the exile desk'}, {s: T.homo1, C: S.S3, name: 'S3 the two words'}, {s: T.hear, C: S.S4, name: 'S4 the extra iota'},
  {s: T.in300, C: C5, name: 'S5 Alexandria harbour (engine water)'}, {s: T.priest, C: C6, name: 'S6 Arius on the quay'}, {s: T.taught, C: S.S7, name: 'S7 line: below'},
  {s: T.in325, C: C8, name: 'S8 3D: the hall at Nicaea'}, {s: T.church, C: C9, name: 'S9 3D: the confession raised'}, {s: T.homo2, C: C10, name: 'S10 homoousios on the raised scroll'},
  {s: T.same, C: S.S11, name: 'S11 light from light'}, {s: T.fully, C: S.S12, flash: true, name: 'S12 line: above'},
  {s: T.then, C: S.S13, name: 'S13 compromise creeds'}, {s: T.homoi2, C: C14, name: 'S14 homoiousios on a signed formula (3D insert)'}, {s: T.notSame, C: S.S15, name: 'S15 coins'},
  {s: T.extra, C: S.S16, name: 'S16 the hopping iota'}, {s: T.harmless, C: C17, name: 'S17 3D: a bishop shrugs'}, {s: T.wrong, C: C18, flash: true, name: 'S18 3D: Wrong'},
  {s: T.similar2, C: S.S19, name: 'S19 line: not quite'}, {s: T.while1, C: S.S20, name: 'S20 map greys'}, {s: T.jerome, C: S.S21, name: 'S21 Jerome'},
  {s: T.groaned, C: S.S22, name: 'S22 grey world'}, {s: T.bishop, C: C23, name: 'S23 3D: he would not bend'}, {s: T.athan, C: C24, name: 'S24 3D: Athanasius in exile'},
  {s: T.exiled, C: C25, name: 'S25 night departure + five exiles'}, {s: T.against, C: S.S26, name: 'S26 contra mundum'}, {s: T.why, C: C27, name: 'S27 3D: why fight'},
  {s: T.because, C: S.S28, name: 'S28 the pit'}, {s: T.only, C: S.S29, name: 'S29 Christ lifts him'}, {s: T.andIf, C: S.S30, name: 'S30 Christ truly God'},
  {s: T.became, C: S.S31, name: 'S31 Nativity'}, {s: T.soThat, C: S.S32, name: 'S32 by grace'}, {s: T.every, C: C33, name: 'S33 3D: Sunday Creed'},
  {s: T.oneEnd, C: S.S34, name: 'S34 end: the iota'},
];
const hideCaps = (t: number) => (t >= T.homo1 - 0.05 && t < T.in300) || (t >= T.homo2 && t < T.same) || (t >= T.homoi2 && t < T.notSame)
  || (t >= T.whole - 0.1 && t < T.bishop) || (t >= T.against + 0.3 && t < T.why) || (t >= T.ofOne - 0.1 && t < T.oneEnd);
const scrimAt = (_t: number) => 0;   // no box behind captions (owner: it read as a border); the thick outline carries them

export const Iota3DVideo: React.FC<{hideCaptions?: boolean}> = ({hideCaptions}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  let idx = 0;
  for (let i = 0; i < SHOTS_3D.length; i++) if (t >= SHOTS_3D[i].s) idx = i;
  const cur = SHOTS_3D[idx];
  const since = t - cur.s;
  const q = t >= T.whole - 0.1 && t < T.bishop ? Math.min(1, (t - (T.whole - 0.1)) / 0.12) : 0;
  return (
    <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1]}}>
      <AbsoluteFill style={{background: '#000'}}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <cur.C t={t} T={T} />
          {cur.flash && since < 0.1 && <rect x={0} y={0} width={1080} height={1920} fill="#FFF4D0" opacity={1 - since / 0.1} />}
          {q > 0 && (
            <g opacity={q} transform={`translate(0 ${(1 - q) * 20})`} style={{filter: 'drop-shadow(0 3px 8px rgba(0,0,0,0.9))'}}>
              <text x={540} y={540} textAnchor="middle" fontFamily="'EB Garamond', serif" fontStyle="italic" fontSize={58} fill="#FFF1C4" stroke="#1B1611" strokeWidth={7} paintOrder="stroke">“The whole world groaned,</text>
              <text x={540} y={612} textAnchor="middle" fontFamily="'EB Garamond', serif" fontStyle="italic" fontSize={58} fill="#FFF1C4" stroke="#1B1611" strokeWidth={7} paintOrder="stroke">and was astonished to find</text>
              <text x={540} y={684} textAnchor="middle" fontFamily="'EB Garamond', serif" fontStyle="italic" fontSize={58} fill="#FFF1C4" stroke="#1B1611" strokeWidth={7} paintOrder="stroke">itself Arian.”</text>
              <text x={540} y={740} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={700} fontSize={28} fill="#E8D8B0" stroke="#1B1611" strokeWidth={5} paintOrder="stroke">ST. JEROME · AGAINST THE LUCIFERIANS 19</text>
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
