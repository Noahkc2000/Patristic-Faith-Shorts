/* Runway beats — the jet in profile, nose LEFT (same screen direction as every exterior shot).
   Physics (WORLD_PHYSICS.md §planes): the camera TRACKS the jet, so the runway marks stream past at the jet's ground
   speed (k px/m × m/s); it rotates about the MAIN GEAR (the drawing's origin) at a few degrees a second to ~10°, lifts
   off, then the gear folds up. Landing: ~4° nose-up flare, main wheels first, a puff of rubber smoke on contact, then the
   nose comes down. One sun, from the upper right (shadows fall left-down under the belly). */
import React from 'react';
import {TimeSky, CloudBank, Ridges} from '../../../fx/Sky';
import {INK} from '../../Stick';
import {CameraRig} from '../../engine/CameraRig';
import {GrassField} from '../../engine/Terrain';
import {OneEleven} from '../Aircraft';
import type {BeatProps} from '../../timeline';

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const K = 28; // px per metre (the jet is ~28.5 m → ~800 px)
const GROUND = 1420;

/** sky, far hills, the airfield (terminal + tower), grass, the runway strip with its marks scrolling at `pos` metres */
const Field: React.FC<{t: number; pos: number; tod?: 'day' | 'golden'; tower?: boolean; lift?: number}> = ({t, pos, tod = 'day', tower = true, lift = 0}) => {
  const px = pos * K;
  return (
    <g>
      <TimeSky tod={tod} t={t} horizon={1180 + lift} sunX={900} sunY={380} />
      <CloudBank tod={tod} t={t} y={520} n={5} s={0.9} wind={30} depth={0.5} seed="af1" />
      <g transform={`translate(${(px * 0.04) % 1080} ${lift})`}>
        <Ridges y={1180} near="#7F9A6A" haze="#BFD3DA" kind="hills" seed="af" dx={0} />
      </g>
      <g transform={`translate(${lift * 0} ${lift})`}>
        {/* far airfield buildings scroll slowly (parallax) */}
        {tower && (
          <g transform={`translate(${((px * 0.25) % 2400) - 600} 0)`}>
            {[0, 1200].map((o) => (
              <g key={o} transform={`translate(${o} 0)`}>
                <rect x={100} y={1250} width={420} height={110} fill="#B8BCC2" stroke={INK} strokeWidth={4} />
                <rect x={100} y={1250} width={420} height={30} fill="#8E949C" />
                {Array.from({length: 8}, (_, i) => <rect key={i} x={120 + i * 50} y={1292} width={34} height={26} fill="#5D7A94" />)}
                <rect x={640} y={1140} width={44} height={220} fill="#C8CCD2" stroke={INK} strokeWidth={4} />
                <path d="M 616 1140 L 708 1140 L 698 1094 L 626 1094 Z" fill="#4F6E8A" stroke={INK} strokeWidth={4} />
                <rect x={620} y={1086} width={84} height={10} fill="#8E949C" />
              </g>
            ))}
          </g>
        )}
        <GrassField t={t} top={1340} bottom={2400} seed={5} wind={5} />
        {/* runway: asphalt strip; centreline dashes + edge marks stream past at ground speed */}
        <rect x={-200} y={GROUND - 40} width={1500} height={110} fill="#4B4F55" />
        <rect x={-200} y={GROUND - 40} width={1500} height={8} fill="#DADDE0" />
        <rect x={-200} y={GROUND + 62} width={1500} height={8} fill="#DADDE0" />
        {Array.from({length: 12}, (_, i) => {
          const x = ((i * 220 + px) % 2640) - 400;
          return <rect key={i} x={x} y={GROUND + 10} width={120} height={10} fill="#F2F2F2" />;
        })}
        {Array.from({length: 8}, (_, i) => {
          const x = ((i * 330 + px * 1.6) % 2640) - 400; // nearer edge lights move faster (parallax)
          return <circle key={i} cx={x} cy={GROUND + 140} r={8} fill="#F6E6A0" stroke={INK} strokeWidth={3} />;
        })}
      </g>
    </g>
  );
};

/** the jet + its soft shadow on the runway (shadow shrinks + fades with height) */
const Jet: React.FC<{x: number; y: number; pitch: number; gear: number; t: number; id: string; blown?: boolean; capOut?: boolean}> = ({x, y, pitch, gear, t, id, blown = false, capOut = false}) => {
  const h = (GROUND + 66 - y) / K; // height of the main wheels above the runway, m
  const so = clamp(1 - h / 40, 0, 1);
  return (
    <g>
      <ellipse cx={x - 40 - h * 2} cy={GROUND + 60} rx={330 * (0.6 + 0.4 * so)} ry={16} fill="#1A1A1E" opacity={0.35 * so} style={{filter: `blur(${4 + h * 0.4}px)`}} />
      <g transform={`translate(${x} ${y})`}>
        <OneEleven k={K} dir={-1} pitch={pitch} gear={gear} t={t} id={id} blown={blown} titles={false} />
        {capOut && (
          // the captain still out on the roof (tiny at this distance): white shirt along the top, head toward the tail
          <g transform={`rotate(${pitch})`}>
            <path d={`M ${-13.6 * K} ${-4.12 * K} L ${-12.1 * K} ${-4.5 * K} M ${-12.4 * K} ${-4.45 * K} L ${-11.4 * K} ${-4.75 * K} M ${-12.4 * K} ${-4.4 * K} L ${-11.3 * K} ${-4.55 * K}`} stroke={INK} strokeWidth={0.42 * K} strokeLinecap="round" />
            <path d={`M ${-13.6 * K} ${-4.12 * K} L ${-12.1 * K} ${-4.5 * K}`} stroke="#F4F6F8" strokeWidth={0.28 * K} strokeLinecap="round" />
            <circle cx={-11.75 * K} cy={-4.62 * K} r={0.3 * K} fill="#EDC2A0" stroke={INK} strokeWidth={3} />
          </g>
        )}
      </g>
    </g>
  );
};

/** b10 — "Sunday morning, Flight 5390": the take-off roll, the camera tracking alongside. */
export const B10Roll: React.FC<BeatProps> = ({t, beat}) => {
  const a = t - beat.start;
  const v0 = 30, acc = 14; // m/s, m/s² (≈1.4 g·0.1 — a jet's take-off acceleration)
  const pos = v0 * a + 0.5 * acc * a * a;
  return (
    <CameraRig t={t} base={{x: 600, y: 1080, z: 1.15}} moves={[{kind: 'push', t0: beat.start, t1: beat.end, z0: 1.15, z1: 1.2, to: [600, 1080]}]}>
      <g transform="translate(0 -220)">
      <Field t={t} pos={pos} tod="day" />
      <g transform={`translate(${Math.sin(t * 40) * 1.2} 0)`}>
        <Jet x={610} y={GROUND + 66} pitch={0} gear={1} t={t} id="j10" />
      </g>
      </g>
    </CameraRig>
  );
};

/** b11 — "takes off for Spain." Hard cut to a tight low frame on the nose wheel; rotate on "off" (about the main gear), lift off, gear up; the ground falls away. */
export const B11Takeoff: React.FC<BeatProps> = ({t, beat, w}) => {
  const a = t - (beat.start - 2.22); // continue b10's roll
  const pos = 30 * a + 0.5 * 14 * a * a;
  const r = w('off', beat.start);
  const pitch = clamp((t - r) / 1.4, 0, 1) * 10;
  const lo = r + 0.35; // lift-off a third of a second into the rotation
  const climb = t > lo ? Math.pow(t - lo, 1.5) * 420 : 0; // px the jet rises (camera stays low → ground drops)
  const gear = t > lo + 0.4 ? clamp(1 - (t - lo - 0.4) / 0.5, 0, 1) : 1;
  return (
    <CameraRig t={t} base={{x: 400, y: 1190, z: 1.6}} moves={[{kind: 'pull', t0: r - 0.1, t1: beat.end + 0.2, z0: 1.6, z1: 1.05, to: [580, 980]}]}>
      <g transform="translate(0 -220)">
        <Field t={t} pos={pos} tod="day" />
        <Jet x={610} y={GROUND + 66 - climb} pitch={pitch} gear={gear} t={t} id="j11" />
      </g>
    </CameraRig>
  );
};

/** b25 — "they land. The captain?" Southampton: flare, main wheels down on "land" (smoke), nose down → push to the nose. */
export const B25Land: React.FC<BeatProps> = ({t, beat, w}) => {
  const td = w('land', beat.start) + 0.05;
  const a = t - td;
  const pos = 70 * (t - beat.start) - (t > td ? 0.5 * 2.5 * a * a : 0); // ~135 kt, braking after touchdown
  const hgt = a < 0 ? Math.pow(-a, 1.3) * 160 : 0; // sink onto the runway
  const pitch = a < 0 ? 4 : Math.max(0, 4 - a * 6); // nose comes down ~0.7 s after the mains
  const q = w('captain', beat.start);
  return (
    <CameraRig t={t} base={{x: 600, y: 1080, z: 1.15}} moves={[{kind: 'shake', t: td, amp: 6, dur: 0.25}, {kind: 'punch', t: q, to: [300, 1110], z: 2.0}]}>
      <g transform="translate(0 -220)">
      <Field t={t} pos={pos} tod="day" tower={false} />
      <Jet x={610} y={GROUND + 66 - hgt} pitch={pitch} gear={1} t={t} id="j25" blown capOut />
      {/* rubber smoke from the main wheels on contact, drifting back (right) */}
      {a > 0 && a < 1.2 && [0, 1, 2, 3, 4].map((i) => {
        const g = a - i * 0.05;
        if (g < 0) return null;
        return <circle key={i} cx={610 + g * 260 + i * 12} cy={GROUND + 50 - g * 60} r={14 + g * 60} fill="#E8E8E6" opacity={clamp(0.75 - g * 0.65, 0, 1)} />;
      })}
      </g>
    </CameraRig>
  );
};
