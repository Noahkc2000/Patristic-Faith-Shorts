/* b11–b18: the commission marches in (13 experts, Sept 1904), the circus manager hunts for tricks, strangers ask and Hans
   still gets it right, the verdict "no trick" ("Reasonable."), then the student Oskar Pfungst changes one thing. */
import React from 'react';
import {CameraRig} from '../../engine/CameraRig';
import {Motes} from '../../engine/DepthStage';
import {INK, noSkateSpeed} from '../../Stick';
import type {BeatProps} from '../../timeline';
import {PROF, OFFICER, CIRCUS, ZOO, LADY, WORKMAN, PFUNGST} from '../cast';
import {Easel, Report, Magnifier} from '../Props';
import {SEG, T} from '../HorseHUD';
import {H, S, Yard, Vig, clamp, easeOut, HeldGlass} from './common';

const COMMISSION = [PROF, OFFICER, ZOO, CIRCUS];

/** b11 — "So Germany sends experts," — WIDE: the commission walks in through the carriage arch in a line */
export const B11Experts: React.FC<BeatProps> = ({t, beat}) => {
  const lt = t - beat.start;
  return (
    <>
      <CameraRig t={t} cine base={{x: 560, y: 980, z: 1.0}} moves={[{kind: 'push', t0: beat.start, t1: beat.end, z0: 1.0, z1: 1.06, to: [480, 980]}]}>
        <Yard t={t} wallBase={1180} arch={260} crowd={false} />
        {COMMISSION.map((L, i) => {
          // each walks out of the arch toward the camera-right at ~1.3 m/s (≈ 300 px/s at this scale), staggered
          const st = lt - i * 0.28;
          const sc = 0.52 + i * 0.03;
          const x = 260 + Math.max(0, st) * noSkateSpeed(1.7, 34, sc) + i * 10; // feet planted: travel = stride × cadence
          const y = 1300 + i * 70;
          return <S key={i} look={L} x={x} y={y} scale={sc} t={t} walk={st > 0 ? 1.7 : 0} stride={34} pose="walkArms" expression="determined" turn={0.6} lookX={0.8} seed={i + 3} />;
        })}
        <H x={880} y={1700} pm={230} t={t} id="b11" ears={-0.2} lookX={-1} noTaps />
      </CameraRig>
      <Vig />
    </>
  );
};

/** b12 — "even a circus manager, to spot the tricks." He steps in, raises the magnifier to his eye on "spot" */
export const B12Circus: React.FC<BeatProps> = ({t, beat, w: ww}) => {
  const spot = ww('spot', 21);
  const up = easeOut((t - spot + 0.15) / 0.25);
  return (
    <>
      <CameraRig t={t} cine base={{x: 520, y: 1000, z: 1.06}} moves={[{kind: 'punch', t: T.circus - 0.04, z: 1.1, to: [420, 980], hold: 1.2}, {kind: 'push', t0: beat.start, t1: beat.end, z0: 1.06, z1: 1.1, to: [480, 960]}]}>
        <Yard t={t} wallBase={1040} />
        <H x={820} y={1560} pm={250} t={t} id="b12" ears={0.6} lookX={-1} lookY={0.2} noTaps />
        <S look={CIRCUS} x={330} y={1620} scale={0.86} t={t} lean={-up * 6} pose="explain" poses={[[spot - 0.15, 'reach']]} expression="skeptical" expressions={[[spot, 'determined']]} turn={0.7} lookX={0.9} hold={{r: <HeldGlass id="b12m" />}} />
      </CameraRig>
      <Vig />
    </>
  );
};

/** b13 — "Strangers ask." A woman from the crowd holds the slate; a workman beside her; von Osten nowhere in shot */
export const B13Strangers: React.FC<BeatProps> = ({t, beat}) => (
  <>
    <CameraRig t={t} cine base={{x: 540, y: 1000, z: 1.0}} moves={[{kind: 'push', t0: beat.start, t1: beat.end, z0: 1.0, z1: 1.08, to: [400, 960]}]}>
      <Yard t={t} wallBase={1020} />
      <Easel x={250} y={640} s={0.7} t={t} lines={['5 + 2 = ?']} fs={92} />
      <S look={LADY} x={230} y={1580} scale={0.74} t={t} pose="point" expression="curious" turn={0.7} lookX={0.9} />
      <S look={WORKMAN} x={470} y={1660} scale={0.76} t={t} pose="hips" expression="skeptical" turn={0.5} lookX={0.9} />
      <H x={900} y={1600} pm={250} t={t} id="b13" ears={1} lookX={-1} noTaps />
    </CameraRig>
    <Vig />
  </>
);

/** b14 — "Hans still gets it right." Low angle: 7 taps, the tick lands on "right", the commission behind goes wide-eyed */
export const B14Right: React.FC<BeatProps> = ({t, beat}) => {
  const r = T.right1;
  return (
    <>
      <CameraRig t={t} cine base={{x: 540, y: 1080, z: 1.1}} moves={[{kind: 'punch', t: r - 0.04, z: 1.12, to: [600, 980], hold: 0.8}]}>
        <Yard t={t} wallBase={1000} react={t > r ? 0.8 : 0.1} />
        {COMMISSION.map((L, i) => <S key={i} look={L} x={560 + i * 150} y={1180 + (i % 2) * 30} scale={0.42} t={t} expression="skeptical" expressions={[[r + 0.05 + i * 0.05, 'shocked']]} hatOff={t > r + 0.1 && i === 3 ? clamp((t - r - 0.1) / 0.3, 0, 1) * 0.6 : 0} turn={-0.3} lookX={-0.6} seed={i + 9} />)}
        <Easel x={230} y={600} s={0.66} t={t} lines={['5 + 2 = ?']} answer="7" answerT={r - 0.02} tick={r + 0.04} fs={92} />
        <H x={600} y={1700} pm={300} t={t} id="b14" ears={1} lookX={-0.9} lookY={0.2} />
      </CameraRig>
      <Vig />
    </>
  );
};

/** b15 — "Their verdict? No trick." The commission's report; the NO TRICK stamp slams on "no" */
export const B15Verdict: React.FC<BeatProps> = ({t, beat}) => (
  <>
    <CameraRig t={t} cine base={{x: 540, y: 940, z: 1.0}} moves={[{kind: 'impact', t: T.noTrick + 0.1, amp: 7, flash: 1}, {kind: 'push', t0: beat.start, t1: beat.end, z0: 1.0, z1: 1.08, to: [540, 900]}]}>
      <rect x={-300} y={-300} width={1700} height={2600} fill="#6A4E3A" />
      {Array.from({length: 10}, (_, i) => <path key={i} d={`M -300 ${i * 220} Q 540 ${i * 220 + 30} 1400 ${i * 220}`} stroke="#5A4030" strokeWidth={10} fill="none" />)}
      <Report x={540} y={940} s={1.25} t={t} tVerdict={T.noTrick + 0.08} />
      {/* a fountain pen resting beside it */}
      <g transform="translate(940 1400) rotate(-35)"><rect x={-14} y={-160} width={28} height={300} rx={12} fill="#1E1C22" stroke={INK} strokeWidth={5} /><path d="M -14 140 L 0 190 L 14 140 Z" fill="#C9A23A" stroke={INK} strokeWidth={4} /></g>
    </CameraRig>
    <Vig s={0.26} />
  </>
);

/** b16 — "Reasonable." Micro-stillness, then the professor nods once, deadpan, straight to camera */
export const B16Reasonable: React.FC<BeatProps> = ({t, beat}) => {
  const nod = t > beat.start + 0.3 ? Math.sin(clamp((t - beat.start - 0.3) / 0.35, 0, 1) * Math.PI) * 8 : 0;
  return (
    <>
      <CameraRig t={t} cine base={{x: 540, y: 820, z: 1.0}} moves={[{kind: 'still', t0: beat.start, t1: beat.start + 0.3}, {kind: 'punch', t: beat.start + 0.3, z: 1.12, to: [540, 760]}]}>
        <Yard t={t} wallBase={1100} crowd={false} />
        <S look={OFFICER} x={180} y={1560} scale={0.8} t={t} expression="content" turn={0.4} />
        <S look={ZOO} x={900} y={1560} scale={0.8} t={t} expression="content" turn={-0.4} />
        <g transform={`translate(0 ${nod})`}>
          <S look={PROF} x={540} y={1700} scale={1.25} t={t} expression="content" pose="hips" eyesClosed={nod > 4} />
        </g>
      </CameraRig>
      <Vig />
    </>
  );
};

/** b17 — "Then a student, Oskar Pfungst," — he walks in with a notebook, past the crowd at the rope */
export const B17Pfungst: React.FC<BeatProps> = ({t, beat}) => {
  const lt = t - beat.start;
  const x = 80 + Math.min(lt, 1.2) * noSkateSpeed(1.6, 34, 0.82);
  const walking = lt < 1.2;
  return (
    <>
      <CameraRig t={t} cine base={{x: 540, y: 1000, z: 1.04}} moves={[{kind: 'push', t0: beat.start, t1: beat.end, z0: 1.04, z1: 1.1, to: [460, 960]}]}>
        <Yard t={t} wallBase={1020} />
        <H x={900} y={1600} pm={240} t={t} id="b17" ears={0.8} lookX={-1} noTaps />
        <S look={PFUNGST} x={x} y={1640} scale={0.82} t={t} walk={walking ? 1.6 : 0} stride={34} pose="holdFront" expression="curious" expressions={[[T.pfungst, 'thinking']]} turn={0.6} lookX={0.9} hold={{r: <Notebook />}} />
      </CameraRig>
      <Vig />
    </>
  );
};
export const Notebook: React.FC = () => (
  <g transform="translate(0 -10)">
    <rect x={-40} y={-50} width={80} height={100} rx={6} fill="#3A4A5A" stroke={INK} strokeWidth={5} />
    <rect x={-32} y={-42} width={64} height={84} fill="#F2EEE0" />
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M -24 ${-28 + i * 18} H 24`} stroke="#9A9AA6" strokeWidth={3} />)}
  </g>
);

/** b18 — "changes one thing." ECU: Pfungst raises ONE finger */
export const B18One: React.FC<BeatProps> = ({t, beat, w: ww}) => {
  const one = ww('one', 31);
  return (
    <>
      <CameraRig t={t} cine base={{x: 540, y: 820, z: 1.0}} moves={[{kind: 'punch', t: one - 0.04, z: 1.14, to: [560, 760], hold: 0.7}]}>
        <Yard t={t} wallBase={1200} crowd={false} />
        <S look={PFUNGST} x={540} y={1760} scale={1.3} t={t} pose="idle" poses={[[one - 0.12, 'pointUp']]} expression="thinking" expressions={[[one, 'determined']]} lookX={0.2} />
        <Motes t={t} n={12} o={0.4} />
      </CameraRig>
      <Vig />
    </>
  );
};

export const Act2 = {B11Experts, B12Circus, B13Strangers, B14Right, B15Verdict, B16Reasonable, B17Pfungst, B18One};
export {SEG};
