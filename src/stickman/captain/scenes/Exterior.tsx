/* Exterior beats of BA5390 — the nose in profile (nose LEFT, so we see the captain's side), the captain bent back over the
   roof out of his windscreen with arms, tie and shirt streaming toward the tail (the airflow at ~300 kt goes nose → tail),
   clouds far below rushing past (we are 17,000 ft up: deep blue zenith, hazy pale horizon, cloud tops well below).
   Physics: everything loose trails BACK (right); the body is pinned flat against the fuselage by the airflow, never
   flapping in slow motion; buffeting = small fast shakes. */
import React from 'react';
import {CloudBank} from '../../../fx/Sky';
import {Stick, snapK} from '../../Stick';
import {CAPTAIN} from '../cast';
import {CameraRig} from '../../engine/CameraRig';
import {OneEleven} from '../Aircraft';
import type {BeatProps} from '../../timeline';

const K = 230, DX = -430, OX = 160 + DX + (32.6 - 16) * K, OY = 1808; // nose tip off-screen left (x −270); main-gear origin far off-screen right
// the windscreen line in screen coords (front-low → rear-high) and the roof: everything below them is INSIDE the cockpit
const CLIP = 'M -200 -200 L 1400 -200 L 1400 819 L 895 883 L 845 888 L 606 1077 L 597 1084 Q 300 1120 160 1188 L -200 1188 Z';

export const AltitudeSky: React.FC<{t: number; rush?: number; grey?: number}> = ({t, rush = 900, grey = 0}) => (
  <g style={{filter: grey ? `saturate(${1 - grey})` : undefined}}>
    <defs>
      <linearGradient id="altSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#173E86" />
        <stop offset="0.55" stopColor="#5C93D0" />
        <stop offset="0.8" stopColor="#CFE2F2" />
        <stop offset="1" stopColor="#EAF2F8" />
      </linearGradient>
    </defs>
    <rect x={-300} y={-300} width={1700} height={2600} fill="url(#altSky)" />
    {/* the cloud deck far below: far rows slow + small, near rows fast + big (parallax = speed) */}
    <CloudBank tod="day" t={t} y={1500} n={7} s={0.5} wind={rush * 0.25} depth={0.8} seed="ad1" />
    <CloudBank tod="day" t={t} y={1700} n={6} s={0.85} wind={rush * 0.55} depth={0.5} seed="ad2" />
    <CloudBank tod="day" t={t} y={1980} n={5} s={1.3} wind={rush} depth={0.2} seed="ad3" />
  </g>
);

/** airflow streaks rushing nose → tail */
export const Streaks: React.FC<{t: number; o?: number; y0?: number; y1?: number}> = ({t, o = 0.7, y0 = 300, y1 = 1500}) => (
  <g opacity={o}>
    {Array.from({length: 22}, (_, i) => {
      const r = (k: number) => {
        const v = Math.sin((i + 1) * 77.7 * k) * 43758.5;
        return v - Math.floor(v);
      };
      const y = y0 + r(1) * (y1 - y0), len = 140 + r(2) * 260, sp = 2600 + r(3) * 1600;
      const x = ((r(4) * 1800 + t * sp) % 1800) - 400;
      return <line key={i} x1={x} y1={y} x2={x + len} y2={y} stroke="#FFFFFF" strokeWidth={2 + r(5) * 3} strokeLinecap="round" opacity={0.5 + 0.5 * r(6)} />;
    })}
  </g>
);

/** the captain out of the window. out 0 = inside (hidden), 1 = bent back over the roof. limp = arms/face after the fact */
export const CaptainOut: React.FC<{t: number; out: number; limp?: boolean; expr?: 'scared' | 'shocked' | 'tired'}> = ({t, out, limp = false, expr = 'scared'}) => {
  const s = 1.12;
  // out 0: upright inside the cabin behind the (clipped) windscreen; out 1: his back flat on the roof, head toward the tail.
  // The roof rises ~7° toward the tail, so 'up' on his body points right and a little up (rotate 83°); the hip sits ON the
  // windscreen's top frame, lifted 30 px so his back rests on the skin instead of sinking into it.
  const hx = 460 - (1 - out) * 30, hy = 852 + (1 - out) * 260;
  const rot = 83 * out + Math.sin(t * 23) * 1.4 * out; // buffeting
  const flap = (k: number) => Math.sin(t * 38 + k) * (limp ? 4 : 8);
  return (
    <g clipPath="url(#capClip)">
      <defs><clipPath id="capClip"><path d={CLIP} transform={`translate(${DX} 0)`} /></clipPath></defs>
      <g transform={`translate(${hx} ${hy}) rotate(${rot})`}>
        {/* shirt tail + tie streaming toward the tail (screen right = toward his head after the rotation) */}
        <path d={`M -40 -170 Q -70 ${-240 + flap(1)} -30 -300 L 30 -300 Q 70 ${-240 + flap(2)} 40 -170 Z`} fill="#F4F6F8" opacity={0.9} stroke="#2A1F2E" strokeWidth={4} />
        <Stick look={CAPTAIN} x={0} y={176 * s} scale={s} t={t} seed={4} noLegs snap
          pose="armsUp" expression={expr} eyesClosed={limp} lookY={-0.6} />
      </g>
    </g>
  );
};

/** two pairs of hands gripping his waistband through the hole (the crew inside) */
export const GripHands: React.FC<{t: number; strain?: number}> = ({t, strain = 1}) => (
  <g>
    {[[392, 918, -40], [432, 900, -52]].map(([x, y, r], i) => (
      <g key={i} transform={`translate(${x + Math.sin(t * 19 + i) * 2 * strain} ${y}) rotate(${r})`}>
        <rect x={-70} y={-12} width={70} height={26} rx={10} fill="#F4F6F8" stroke="#2A1F2E" strokeWidth={4} />
        <ellipse cx={8} cy={0} rx={22} ry={18} fill="#F0C7A6" stroke="#2A1F2E" strokeWidth={4} />
        <path d="M 0 -10 q 12 4 18 0 M 0 0 q 12 4 18 0 M 0 10 q 12 4 18 0" stroke="#B88A6A" strokeWidth={2.5} fill="none" />
      </g>
    ))}
  </g>
);

const Nose: React.FC<{t: number; id: string}> = ({t, id}) => (
  <g transform={`translate(${OX} ${OY})`}>
    <OneEleven k={K} dir={-1} t={t} id={id} gear={0} blown titles={false} />
  </g>
);

/** b01 — frame 1: the whole paradox in one image. Motion + wind from frame 1, punch-in onto his face on "captain". */
export const B01Hook: React.FC<BeatProps> = ({t, w}) => (
  <CameraRig t={t} base={{x: 560, y: 980, z: 1.12}} drift={1.6}
    moves={[{kind: 'punch', t: w('captain'), to: [700, 880], z: 1.15}, {kind: 'shake', t: 0, amp: 10, dur: 0.4}, {kind: 'shake', t: 0.7, amp: 7, dur: 0.5}]}>
    <AltitudeSky t={t} />
    <Nose t={t} id="b01n" />
    <CaptainOut t={t} out={1} />
    <GripHands t={t} />
    <Streaks t={t} />
  </CameraRig>
);

/** b03 — "at seventeen thousand feet": pull way out — a small jet over the cloud deck, still nose-left. */
export const B03Altitude: React.FC<BeatProps> = ({t, beat, w}) => (
  <CameraRig t={t} base={{x: 540, y: 960, z: 1.25}} moves={[{kind: 'pull', t0: beat.start, t1: w('feet') + 0.3, z0: 1.25, z1: 1.0}]}>
    <AltitudeSky t={t} rush={160} />
    <g transform={`translate(${600 - (t - beat.start) * 18} 1000)`}>
      <OneEleven k={11} dir={-1} t={t} id="b03j" gear={0} titles={false} blown />
    </g>
    {/* a thin vapour trail from the windscreen — the cabin air escaping (fog) */}
    <path d={`M ${430 - (t - beat.start) * 18} 950 q 60 -6 160 -2`} stroke="#FFFFFF" strokeWidth={3} opacity={0.5} />
  </CameraRig>
);

/** b14 — "Out goes the captain, head first": he is pulled OUT through the hole (spring snap: violent, fast). */
export const B14PulledOut: React.FC<BeatProps> = ({t, beat, w}) => {
  const k0 = w('out', beat.start);
  const out = Math.min(1, snapK(t - k0 - 0.05, {mass: 0.6, stiffness: 120, damping: 12}));
  return (
    <CameraRig t={t} base={{x: 560, y: 1000, z: 1.05}} drift={1.8}
      moves={[{kind: 'shake', t: k0, amp: 20, dur: 0.4}, {kind: 'punch', t: w('headfirst', beat.start), to: [700, 860], z: 1.12}]}>
      <AltitudeSky t={t} />
      <Nose t={t} id="b14n" />
      <CaptainOut t={t} out={out} expr="shocked" />
      {t > k0 + 0.25 && <GripHands t={t} />}
      <Streaks t={t} o={0.85} />
    </CameraRig>
  );
};

/** b20 — "By their own accounts, they think he may be dead." Near-monochrome; he hangs limp; slow push toward the face. */
export const B20Limp: React.FC<BeatProps> = ({t, beat}) => (
  <CameraRig t={t} base={{x: 600, y: 960, z: 1.1}} moves={[{kind: 'push', t0: beat.start, t1: beat.end, z0: 1.1, z1: 1.3, to: [720, 860]}]}>
    <g style={{filter: 'saturate(0.25) brightness(0.92)'}}>
      <AltitudeSky t={t} />
      <Nose t={t} id="b20n" />
      <CaptainOut t={t} out={1} limp expr="tired" />
      <GripHands t={t} strain={0.4} />
      <Streaks t={t} o={0.5} />
    </g>
  </CameraRig>
);
