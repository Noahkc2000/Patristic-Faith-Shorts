/* b01–b10: the worst second (a horse doing sums in front of baffled experts) → the rewind to Berlin 1904 → von Osten's
   questions (calendar, fractions, the time) → the New York Times. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CameraRig} from '../../engine/CameraRig';
import {Motes} from '../../engine/DepthStage';
import {INK, Mitten} from '../../Stick';
import type {BeatProps} from '../../timeline';
import {OSTEN, PROF, OFFICER, CIRCUS, ZOO} from '../cast';
import {Easel, CalendarSlate, PocketWatch, Newspaper, Magnifier} from '../Props';
import {SEG, T, w} from '../HorseHUD';
import {H, S, Yard, Vig, clamp, easeOut, glassGrip} from './common';

/** b01 — frame 1: the hoof slams down (dust + click), the slate says 3 + 2, three experts lean in; punch onto Hans on "maths" */
export const B01Hook: React.FC<BeatProps> = ({t, beat}) => {
  const last = SEG.hook.taps[4];
  return (
    <>
      <CameraRig t={t} cine base={{x: 560, y: 1010, z: 1.08}} moves={[
        {kind: 'impact', t: SEG.hook.taps[0], amp: 9, flash: 0},
        {kind: 'punch', t: T.maths - 0.06, z: 1.22, to: [430, 900], hold: 0.6},
        {kind: 'impact', t: last, amp: 6, flash: 0},
      ]}>
        <Yard t={t} wallBase={1060} react={t > last ? 0.6 : 0} />
        <Easel x={250} y={620} s={0.82} t={t} lines={['3 + 2 = ?']} answer="5" answerT={last + 0.04} tick={last + 0.12} fs={92} />
        <H x={620} y={1520} pm={262} t={t} id="b01" ears={0.9} lookX={-0.7} lookY={0.3} />
        {/* the experts crowd in from the right foreground, bent toward the hoof */}
        {/* the officer stands behind; the professor in front, reaching toward the hoof with his magnifier */}
        <S look={OFFICER} x={980} y={1760} scale={0.92} t={t} lean={-6} expression="curious" expressions={[[last + 0.08, 'shocked']]} lookX={-0.9} lookY={0.5} turn={-0.5} />
        <S look={PROF} x={800} y={1840} scale={1.02} t={t} lean={-10} expression="skeptical" expressions={[[last + 0.1, 'shocked']]} lookX={-0.8} lookY={0.4} turn={-0.6} pose="pointL" hands={{l: [-160, -250]}} {...glassGrip('l', 'b01m', -35)} />
      </CameraRig>
      <Vig />
    </>
  );
};

/** b02 — "and the experts can't find the trick": they inspect hoof, ear and belly; on "can't" they turn out and shrug */
export const B02Inspect: React.FC<BeatProps> = ({t, w: ww}) => {
  const cant = ww("can't", 2), trick = ww('trick', 3);
  const shrugT = cant + 0.1;
  return (
    <>
      <CameraRig t={t} cine base={{x: 540, y: 1000, z: 1.0}} moves={[{kind: 'push', t0: 1.84, t1: 3.96, z0: 1.0, z1: 1.07, to: [540, 1020]}]}>
        <Yard t={t} wallBase={980} />
        <H x={560} y={1470} pm={236} t={t} id="b02" ears={t < shrugT ? 0.2 : 0.8} lookX={0.6} lookY={0.2} dust={false} />
        {/* zoo director at the head, looking in an ear */}
        <S look={ZOO} x={170} y={1450} scale={0.64} t={t} expression="thinking" expressions={[[shrugT, 'confused']]} pose="reach" poses={[[shrugT, 'shrug']]} turn={0.6} lookX={0.8} lookY={-0.3} />
        {/* the professor with the magnifier at the hoof */}
        <S look={PROF} x={330} y={1640} scale={0.7} t={t} lean={t < shrugT ? -14 : 0} expression="skeptical" expressions={[[shrugT, 'confused']]} pose="point" poses={[[shrugT, 'shrug']]} turn={0.4} lookX={0.4} lookY={0.8} {...(t < shrugT ? {...glassGrip('r', 'b02m', 35), hands: {r: [165, -250] as [number, number]}} : {})} />
        {/* officer peering under the belly from the far side (head showing under the barrel) */}
        <S look={OFFICER} x={720} y={1640} scale={0.7} t={t} expression="curious" expressions={[[shrugT, 'confused']]} pose="idle" poses={[[shrugT, 'shrug']]} turn={-0.3} lookY={-0.4} />
        {/* circus manager at the tail */}
        <S look={CIRCUS} x={960} y={1660} scale={0.72} t={t} expression="skeptical" expressions={[[shrugT, 'confused']]} pose="pointL" poses={[[shrugT, 'shrug']]} turn={-0.6} lookX={-0.7} />
      </CameraRig>
      <Vig />
    </>
  );
};

/** b03 — "Berlin, 1904." WHIP back: the whole yard from a window up high, crowd at the rope, Hans and von Osten small */
export const B03Berlin: React.FC<BeatProps> = ({t, beat}) => (
  <>
    <CameraRig t={t} cine base={{x: 540, y: 820, z: 1.0}} moves={[
      {kind: 'whip', t: beat.start, from: [540, 300], to: [540, 820], dur: 0.24, blur: 26},
      {kind: 'push', t0: beat.start + 0.24, t1: beat.end, z0: 1.0, z1: 1.06, to: [540, 900]},
    ]}>
      <g transform="translate(540 960) scale(0.62) translate(-540 -960)">
        <Yard t={t} wallBase={900} crowdS={1.2} />
        <Easel x={140} y={980} s={0.6} t={t} lines={['?']} fs={80} />
        <H x={640} y={1500} pm={210} t={t} id="b03" ears={0.4} noTaps />
        <S look={OSTEN} x={260} y={1530} scale={0.58} t={t} pose="present" turn={0.6} lookX={0.8} expression="content" />
        <RopeFront />
      </g>
      <Motes t={t} n={16} o={0.5} />
    </CameraRig>
    <Vig s={0.24} />
  </>
);
const RopeFront: React.FC = () => (
  <g>
    {[-200, 400, 1000, 1500].map((x) => <rect key={x} x={x - 9} y={1640} width={18} height={140} fill="#6A4A2E" stroke={INK} strokeWidth={4} />)}
    <path d="M -300 1660 Q 100 1700 400 1660 Q 700 1700 1000 1660 Q 1250 1700 1600 1660" stroke="#B8955A" strokeWidth={12} fill="none" />
  </g>
);

/** b04 — "A maths teacher tests his horse, Hans." Two-shot: von Osten points at the slate, Hans faces him */
export const B04Teacher: React.FC<BeatProps> = ({t, beat}) => (
  <>
    <CameraRig t={t} cine base={{x: 560, y: 1040, z: 1.0}} moves={[{kind: 'push', t0: beat.start, t1: beat.end, z0: 1.0, z1: 1.08, to: [520, 1000]}]}>
      <Yard t={t} wallBase={1010} />
      <Easel x={250} y={700} s={0.66} t={t} lines={['Hans!']} fs={96} />
      <S look={OSTEN} x={210} y={1560} scale={0.72} t={t} pose="present" poses={[[T.hans1 - 0.3, 'point']]} expression="proud" expressions={[[T.hans1, 'warm']]} turn={0.7} lookX={0.9} />
      <H x={720} y={1530} pm={250} t={t} id="b04" ears={0.9} lookX={-0.8} noTaps />
      {/* a HANS name tag pops by his head on "Hans" */}
      {t >= T.hans1 && (
        <g transform={`translate(560 ${930}) rotate(-5) scale(${Math.min(1, 0.8 + (t - T.hans1) * 6)})`}>
          <rect x={-90} y={-40} width={180} height={66} rx={12} fill="#C8352B" stroke="#FFF8EC" strokeWidth={4} />
          <text x={0} y={10} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={42} letterSpacing={3} fill="#FFF8EC">HANS</text>
        </g>
      )}
    </CameraRig>
    <Vig />
  </>
);

/** b05 — "If the eighth is a Tuesday, what date is Friday?" Close on the calendar slate (the 8 circles on "8th", FRI lights up on "Friday") */
export const B05Calendar: React.FC<BeatProps> = ({t, beat, w: ww}) => {
  const t8 = ww('8th', 8), tFri = T.friday;
  return (
    <>
      <CameraRig t={t} cine base={{x: 540, y: 900, z: 1.0}} moves={[{kind: 'push', t0: beat.start, t1: beat.end, z0: 1.0, z1: 1.06, to: [540, 880]}, {kind: 'punch', t: tFri - 0.05, z: 1.14, to: [640, 900], hold: 0.5}]}>
        <rect x={-300} y={-300} width={1700} height={2600} fill="#D9C59E" />
        <CalendarSlate x={500} y={760} s={1.2} t={t} t8={t8} tFri={tFri} t11={99} />
      </CameraRig>
      <Vig />
    </>
  );
};

/** b06 — "Hans taps eleven times." Low angle on the hoof + Hans; tally of chalk strokes on the slate behind */
export const B06Taps: React.FC<BeatProps> = ({t, beat}) => {
  const taps = SEG.date.taps;
  const n = taps.filter((c) => c <= t).length;
  return (
    <>
      <CameraRig t={t} cine base={{x: 520, y: 1120, z: 1.12}} moves={taps.map((c) => ({kind: 'impact' as const, t: c, amp: 4, frames: 3, flash: 0}))}>
        <Yard t={t} wallBase={900} react={n >= 11 ? 0.5 : 0} />
        <Easel x={760} y={560} s={0.7} t={t} lines={['FRI = ?']} fs={90} legs={false} />
        {/* tally strokes chalked as he taps */}
        <g transform="translate(655 690) scale(0.62)">{Array.from({length: n}, (_, i) => <path key={i} d={`M ${(i % 5) * 26 + Math.floor(i / 5) * 160} 0 l ${i % 5 === 4 ? -110 : 0} ${i % 5 === 4 ? 50 : 60}`} stroke="#F2F0E6" strokeWidth={8} strokeLinecap="round" transform={i % 5 === 4 ? 'translate(110 5)' : undefined} />)}</g>
        <H x={720} y={1640} pm={290} t={t} id="b06" ears={1} lookX={-0.9} lookY={0.2} />
      </CameraRig>
      <Vig />
    </>
  );
};

/** b07 — "Correct." The 11 lands under FRI with a tick; von Osten gives Hans a piece of carrot (he rewarded him with bread/carrots) */
export const B07Correct: React.FC<BeatProps> = ({t, beat}) => {
  const c = T.correct;
  const give = easeOut((t - c - 0.1) / 0.3);
  return (
    <>
      <CameraRig t={t} cine base={{x: 540, y: 960, z: 1.0}} moves={[{kind: 'punch', t: c, z: 1.1, to: [540, 900], hold: 0.5}]}>
        <rect x={-300} y={-300} width={1700} height={2600} fill="#D9C59E" />
        <CalendarSlate x={540} y={560} s={1.05} t={t} t8={0} tFri={0} t11={c - 0.02} tick={c + 0.06} />
        <S look={OSTEN} x={320} y={1700} scale={0.95} t={t} pose="idle" poses={[[c + 0.05, 'reach']]} hold={{r: <Carrot />}} expression="proud" expressions={[[c + 0.2, 'beam']]} turn={0.7} lookX={1} />
        <H x={1180} y={1820} pm={320} t={t} id="b07" ears={1} lookX={-1} lookY={0.3} nod={6} noTaps shadow={false} />
      </CameraRig>
      <Vig />
    </>
  );
};

/** b08 — "He does fractions." The slate: 2/5 + 1/2 = → he taps 9 (then 10): 9/10 */
export const B08Fractions: React.FC<BeatProps> = ({t, beat}) => {
  const last = SEG.frac.taps[SEG.frac.taps.length - 1];
  return (
    <>
      <CameraRig t={t} cine base={{x: 540, y: 980, z: 1.04}} moves={[{kind: 'push', t0: beat.start, t1: beat.end, z0: 1.04, z1: 1.12, to: [440, 900]}]}>
        <Yard t={t} wallBase={1000} />
        <Easel x={340} y={560} s={1.0} t={t} lines={['2/5 + 1/2 =']} answer="9/10" answerT={last + 0.03} tick={last + 0.1} fs={84} />
        <H x={880} y={1560} pm={260} t={t} id="b08" ears={1} lookX={-1} lookY={-0.5} nod={-4} />
      </CameraRig>
      <Vig />
    </>
  );
};

/** b09 — "He even tells the time." ECU: a pocket watch swings from von Osten's hand; Hans's eye locked on it */
export const B09Time: React.FC<BeatProps> = ({t, beat}) => {
  const sw = Math.sin((t - beat.start) * 3.2) * 7 * Math.exp(-(t - beat.start) * 1.2);
  return (
    <>
      <CameraRig t={t} cine base={{x: 540, y: 900, z: 1.0}} moves={[{kind: 'push', t0: beat.start, t1: beat.end, z0: 1.0, z1: 1.1, to: [520, 860]}]}>
        <rect x={-300} y={-300} width={1700} height={2600} fill="#CDB892" />
        <rect x={-300} y={1400} width={1700} height={1000} fill="#9C917F" />
        {/* von Osten's sleeve + hand from the top-left */}
        <path d="M -200 120 L 290 520" stroke={INK} strokeWidth={120} strokeLinecap="round" />
        <path d="M -200 120 L 290 520" stroke="#3E3B46" strokeWidth={104} strokeLinecap="round" />
        <Mitten W={[320, 540]} ang={60} shape="hold" s={2.4} color="#EFC9AA" />
        <PocketWatch x={340} y={880} s={2.1} h={3} m={0} swing={sw} />
        {/* Hans's head, big, from the right: eye follows the watch */}
        <H x={1450} y={1820} pm={460} t={t} id="b09" ears={1} lookX={-1} lookY={0.1 + sw * 0.03} nod={-10} noTaps shadow={false} />
      </CameraRig>
      <Vig />
    </>
  );
};

/** b10 — "New York papers write about him." The front page spins in and lands (paper slap) */
export const B10Paper: React.FC<BeatProps> = ({t, beat}) => {
  const k = easeOut((t - beat.start) / 0.35);
  return (
    <>
      <CameraRig t={t} cine base={{x: 540, y: 960, z: 1.0}} moves={[{kind: 'impact', t: beat.start + 0.35, amp: 6, flash: 0}, {kind: 'push', t0: beat.start + 0.35, t1: beat.end, z0: 1.0, z1: 1.07, to: [540, 900]}]}>
        <rect x={-300} y={-300} width={1700} height={2600} fill="#5A4A3E" />
        {Array.from({length: 14}, (_, i) => <rect key={i} x={-300} y={-300 + i * 180} width={1700} height={8} fill="#4A3C32" />)}
        {/* other papers underneath */}
        <g opacity={0.9}><Newspaper x={300} y={1300} s={0.8} r={-14} /></g>
        <Newspaper x={540} y={920} s={1.05 + (1 - k) * 1.2} r={(1 - k) * 340 + 4} />
      </CameraRig>
      <Vig s={0.26} />
    </>
  );
};

export const Act1 = {B01Hook, B02Inspect, B03Berlin, B04Teacher, B05Calendar, B06Taps, B07Correct, B08Fractions, B09Time, B10Paper};
export {AbsoluteFill, clamp, w};

/** a carrot held in the fist, pointing forward (body units) */
const Carrot: React.FC = () => (
  <g transform="rotate(-8)">
    <path d="M 0 -14 L 120 0 L 0 14 Z" fill="#E8862A" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M 2 -4 l -22 -16 M 2 0 l -26 0 M 2 4 l -22 16" stroke="#3E8A32" strokeWidth={6} strokeLinecap="round" />
  </g>
);
