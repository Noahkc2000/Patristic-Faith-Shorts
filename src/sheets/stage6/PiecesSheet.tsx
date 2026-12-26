/* THE NEW PIECES OF STAGE 6, ON ONE SHEET (2026-12-26). A test comp, used by no video.
   Three headdresses (new values of `Look.head`), each from the front and turned, and the three new kit cards at the same scale
   as the people above them. Every person is a new 2027 person with a seed of its own. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {LampRig, LampstandStyle} from '../../engine/Lampstand';
import type {Look} from '../../characters/Person';
import {castPerson, castRig2027, type CastSpec} from '../../characters/Casting';
import {KitProp} from '../../props/kit/PropKit';

type Body = ReturnType<typeof castRig2027>;
const cast = (spec: CastSpec, over: Partial<Look> = {}): Body => {
  const r = castRig2027(castPerson(spec));
  return {...r, look: {...r.look, ...over, face: {...r.look.face, ...(over.face ?? {})}}};
};
const PLAIN = {stripes: undefined, himation: undefined, tassels: undefined, gammadia: undefined, short: undefined} as const;
const WHO: {name: string; note: string; body: Body; seed: number}[] = [
  {name: "head: 'babylonCap'", note: 'a king of Babylon, about 600 BC', seed: 8611,
    body: cast({era: 'babylonExile', people: 'mesopotamian', sex: 'm', age: 45, cls: 'elite', seed: 8611}, {...PLAIN, sleeves: 'normal', head: 'babylonCap', headBand: '#A98A4E', beard: 'full', beardColor: '#241A14', robe: '#7A2E3A', robeShade: '#5A1E2A', sleeveColor: '#7A2E3A', belt: '#C9A227'})},
  {name: "head: 'persianCrown'", note: 'a king of Persia, about 500 BC', seed: 8612,
    body: cast({era: 'persian', people: 'persian', sex: 'm', age: 47, cls: 'elite', seed: 8612}, {...PLAIN, sleeves: 'normal', head: 'persianCrown', headColor: '#D8A83A', robe: '#2E4A7A', robeShade: '#1E3458', sleeveColor: '#2E4A7A', belt: '#C9A227'})},
  {name: "head: 'featherBand'", note: 'a Philistine, about 1000 BC', seed: 8613,
    body: cast({era: 'unitedMonarchy', people: 'greek', sex: 'm', age: 31, seed: 8613}, {...PLAIN, short: true, sleeves: 'bare', head: 'featherBand', beard: 'none', hairStyle: 'short', robe: '#8A5A34', robeShade: '#684224', sleeveColor: '#8A5A34', belt: '#3A2618'})},
];
const HANG = {hands: {l: [-104, -232] as [number, number], r: [103, -228] as [number, number]}, trueHand: {l: {kind: 'relaxed' as const, roll: 30}, r: {kind: 'relaxed' as const, roll: 30}}};
const K = 0.6, XS = [190, 540, 890];
const CARDS: [string, string, string][] = [['roundShield', 'roundShield', '60 cm'], ['bronzeCap', 'bronzeCap', '24 x 17 cm'], ['drinkingBowl', 'drinkingBowl', '12 x 6 cm']];

export const PiecesStage6: React.FC = () => (
  <AbsoluteFill style={{background: '#EFE6D2'}}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <text x={540} y={64} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={700} fontSize={40} fill="#2A2018">Stage 6: the new pieces (opt-in)</text>
      {[0, 1].map((row) => WHO.map((w, i) => (
        <g key={`${row}-${i}`}>
          <LampstandStyle people="2027">
            <LampRig {...w.body} x={XS[i]} y={row ? 1290 : 640} scale={K} t={0.6} seed={w.seed} pose="idle" autoPose={false} weight={false} shadow={false} turn={row ? 0.6 : 0} hands={HANG.hands} trueHand={HANG.trueHand as never} life={{groundShadow: false}} />
          </LampstandStyle>
          {row === 0 && <text x={XS[i]} y={686} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={700} fontSize={28} fill="#2A2018">{w.name}</text>}
          {row === 0 && <text x={XS[i]} y={718} textAnchor="middle" fontFamily="Arial, sans-serif" fontSize={21} fill="#5A4A38">{w.note}</text>}
        </g>
      )))}
      <text x={540} y={1332} textAnchor="middle" fontFamily="Arial, sans-serif" fontSize={26} fill="#5A4A38">the same three, turned</text>
      <line x1={40} y1={1356} x2={1040} y2={1356} stroke="#B8A886" strokeWidth={3} />
      <text x={540} y={1404} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={700} fontSize={32} fill="#2A2018">New kit cards, at the scale of the people above</text>
      {CARDS.map(([id, name, size], i) => (
        <g key={id}>
          <KitProp id={id} x={XS[i]} groundY={1700} k={K} exact />
          <text x={XS[i]} y={1760} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={700} fontSize={30} fill="#2A2018">{name}</text>
          <text x={XS[i]} y={1798} textAnchor="middle" fontFamily="Arial, sans-serif" fontSize={26} fill="#5A4A38">{size}</text>
        </g>
      ))}
      <text x={540} y={1850} textAnchor="middle" fontFamily="Arial, sans-serif" fontSize={24} fill="#5A4A38">Heads: shapes from real reliefs. All sizes and colours are our choice.</text>
      <text x={540} y={1884} textAnchor="middle" fontFamily="Arial, sans-serif" fontSize={24} fill="#5A4A38">Grades: 06_verify.md. No fresh viewer has seen this sheet.</text>
    </svg>
  </AbsoluteFill>
);
