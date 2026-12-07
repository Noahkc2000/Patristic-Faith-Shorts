/* Exterior beats of BA5390 — the nose in profile (nose LEFT, so we see the captain's side), the captain bent back over the
   roof out of his windscreen with arms, tie and shirt streaming toward the tail (the airflow at ~300 kt goes nose → tail),
   clouds far below rushing past (we are 17,000 ft up: deep blue zenith, hazy pale horizon, cloud tops well below).
   Physics: everything loose trails BACK (right); the body is pinned flat against the fuselage by the airflow, never
   flapping in slow motion; buffeting = small fast shakes. */
import React from 'react';
import {CloudBank} from '../../../fx/Sky';
import {Mitten, LIMB, snapK, type Pt} from '../../Stick';
import {BentCaptain, lerpPose, type BodyPose} from '../Body';
import {CameraRig} from '../../engine/CameraRig';
import {OneEleven} from '../Aircraft';
import type {BeatProps} from '../../timeline';

const K = 230, DX = -430, OX = 160 + DX + (32.6 - 16) * K, OY = 1808; // nose tip off-screen left (x −270); main-gear origin far off-screen right
/** the exterior close-up frame: px per metre and where the aircraft origin (ground under the mid-fuselage) sits */
export const EXT = {K, OX, OY};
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

/** The captain outside, in profile (nose LEFT, airflow left → right). Poses are curves of his torso (waist W → neck N):
    ROOF  = folded back over the top of the windscreen frame, waist ON the frame, back along the roof, head toward the tail
            (just clear of the skin — the rig's head is bigger than its torso is thick), arms trailing aft;
    SIDE  = later, slid down the left side: the crew saw his head and torso through the left side (DV) window (AAIB 1/92);
    IN    = still in his seat behind the windscreen (fully clipped away = inside).
    His legs are INSIDE the cockpit (knees caught on the controls) — everything below the windscreen line is clipped. */
const CS = 1.05;
export const POSE_IN: BodyPose = {W: [300, 1010], K: [305, 905], N: [318, 800]};
export const POSE_ROOF: BodyPose = {W: [412, 862], K: [470, 760], N: [585, 715]};
export const POSE_SIDE: BodyPose = {W: [420, 875], K: [520, 905], N: [470, 960]};
export const CaptainOut: React.FC<{t: number; pose: BodyPose; limp?: boolean; expr?: 'scared' | 'shocked' | 'tired'; id: string; grip?: boolean}> = ({t, pose, limp = false, expr = 'scared', id, grip = true}) => {
  const j = (k: number) => Math.sin(t * 43 + k) * (limp ? 5 : 10);
  const side = pose.N[1] > 900;
  const hands: [Pt, Pt] = side
    ? [[660 + j(1), 990 + j(2)], [650 + j(3), 1040 + j(4)]]
    : [[800 + j(1), 700 + j(2)], [792 + j(3), 772 + j(4) * 0.5]];
  return (
    <g>
      <defs><clipPath id={`${id}cc`}><path d={CLIP} transform={`translate(${DX} 0)`} /></clipPath></defs>
      {/* clip away what is still INSIDE (behind the windscreen line); once he has slid down the side he is all outside */}
      <g clipPath={side ? undefined : `url(#${id}cc)`}>
        <BentCaptain t={t} pose={pose} s={CS} id={`${id}b`} expr={expr} limp={limp} hands={hands} away={-1} armsBehind stub={side ? 12 : 60} />
      </g>
      {grip && <GripHands t={t} at={pose.W} strain={limp ? 0.4 : 1} />}
    </g>
  );
};

/** the crew's fists on his waistband at the frame, forearms coming up from inside (rig mittens) */
export const GripHands: React.FC<{t: number; at: Pt; strain?: number}> = ({t, at, strain = 1}) => (
  <g>
    {[[-22, 18, -50], [18, 10, -62]].map(([dx, dy, a], i) => {
      const W: Pt = [at[0] + dx + Math.sin(t * 19 + i) * 2 * strain, at[1] + dy];
      const ang = (a * Math.PI) / 180;
      const from: Pt = [W[0] - Math.cos(ang) * 70, W[1] - Math.sin(ang) * 70];
      return (
        <g key={i}>
          <path d={`M ${from[0]} ${from[1]} L ${W[0]} ${W[1]}`} stroke={LIMB} strokeWidth={14} strokeLinecap="round" />
          <Mitten W={W} ang={ang} shape="fist" s={1.25} up={-1} />
        </g>
      );
    })}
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
    moves={[{kind: 'punch', t: w('captain'), to: [620, 800], z: 1.15}, {kind: 'shake', t: 0, amp: 10, dur: 0.4}, {kind: 'shake', t: 0.7, amp: 7, dur: 0.5}]}>
    <AltitudeSky t={t} />
    <Nose t={t} id="b01n" />
    <CaptainOut t={t} pose={POSE_ROOF} id="c01" />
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
  const out = snapK(t - k0 - 0.05, {mass: 0.6, stiffness: 120, damping: 12}); // overshoots a little: slammed back onto the roof
  const pose = out < 0.5 ? lerpPose(POSE_IN, {W: [380, 900], K: [370, 780], N: [420, 680]}, out / 0.5) : lerpPose({W: [380, 900], K: [370, 780], N: [420, 680]}, POSE_ROOF, Math.min(1.08, (out - 0.5) / 0.5));
  return (
    <CameraRig t={t} base={{x: 560, y: 1000, z: 1.05}} drift={1.8}
      moves={[{kind: 'shake', t: k0, amp: 20, dur: 0.4}, {kind: 'punch', t: w('headfirst', beat.start), to: [600, 800], z: 1.12}, {kind: 'shake', t: k0 + 0.3, amp: 6, dur: 0.17}]}>
      <AltitudeSky t={t} />
      <Nose t={t} id="b14n" />
      <CaptainOut t={t} pose={pose} expr="shocked" id="c14" grip={t > k0 + 0.25} />
      <Streaks t={t} o={0.85} />
    </CameraRig>
  );
};

/** b20 — "By their own accounts, they think he may be dead." Near-monochrome; he hangs limp; slow push toward the face. */
export const B20Limp: React.FC<BeatProps> = ({t, beat}) => (
  // v3: the side-window pose read as a muddy upside-down blob at phone size → he stays folded back over the roof
  // (the documented position for most of the 20 min), limp, eyes shut; the camera creeps onto his face.
  <CameraRig t={t} base={{x: 600, y: 900, z: 1.1}} moves={[{kind: 'push', t0: beat.start, t1: beat.end, z0: 1.1, z1: 1.32, to: [600, 800]}]}>
    <g style={{filter: 'saturate(0.45) brightness(0.95)'}}>
      <AltitudeSky t={t} />
      <Nose t={t} id="b20n" />
      <CaptainOut t={t} pose={POSE_ROOF} limp expr="tired" id="c20" />
      <Streaks t={t} o={0.5} />
    </g>
  </CameraRig>
);
