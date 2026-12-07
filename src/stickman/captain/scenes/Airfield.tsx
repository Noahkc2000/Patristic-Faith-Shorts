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
import {EXT, POSE_ROOF, CaptainOut, Streaks} from './Exterior';
import type {Pt} from '../../Stick';
import type {BeatProps} from '../../timeline';

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const K = 28; // px per metre (the jet is ~28.5 m → ~800 px)
const GROUND = 1420;

const rn = (i: number, k = 1) => {
  const v = Math.sin((i + 1) * 91.17 * k + 13.7) * 43758.5453;
  return v - Math.floor(v);
};
const wrapX = (x: number, span: number) => ((((x + 300) % span) + span) % span) - 300;

/** the English countryside beyond the airfield: patchwork fields in perspective rows, hedgerows, tree clumps, a farm.
 *  Each row scrolls by its depth (far rows barely move). `px` = runway px travelled. */
const Countryside: React.FC<{px: number; y0: number; y1: number}> = ({px, y0, y1}) => {
  const rows = 4, cols = ['#9DB46E', '#B7BE6E', '#86A25A', '#C9C27A', '#7E9A58', '#A8B868'];
  return (
    <g>
      {Array.from({length: rows}, (_, r) => {
        const ya = y0 + (y1 - y0) * Math.pow(r / rows, 1.3), yb = y0 + (y1 - y0) * Math.pow((r + 1) / rows, 1.3);
        const f = 0.03 + 0.05 * r; // parallax
        const span = 1800;
        return (
          <g key={r}>
            {Array.from({length: 9}, (_, c) => {
              const w0 = 150 + 120 * rn(c + r * 9, 2);
              const x = wrapX(c * 200 - px * f, span);
              return <rect key={c} x={x} y={ya} width={w0} height={yb - ya + 1} fill={cols[(c + r * 2) % cols.length]} />;
            })}
            <path d={`M -300 ${yb} H 1500`} stroke="#4E6A3A" strokeWidth={2 + r * 1.5} />
            {Array.from({length: 7}, (_, c) => {
              const x = wrapX(c * 260 + 90 * r - px * f, span);
              const s = 0.6 + 0.3 * r;
              return (
                <g key={'t' + c}>
                  <ellipse cx={x} cy={yb - 6 * s} rx={22 * s} ry={14 * s} fill="#4A6B38" />
                  <ellipse cx={x + 14 * s} cy={yb - 9 * s} rx={16 * s} ry={12 * s} fill="#5C7E44" />
                </g>
              );
            })}
            {r === 1 && (
              <g transform={`translate(${wrapX(900 - px * f, span)} ${yb})`}>
                <rect x={-30} y={-22} width={46} height={22} fill="#D9CBB0" stroke="#5E5446" strokeWidth={2} />
                <path d="M -34 -22 L -7 -38 L 20 -22 Z" fill="#8A4E3A" />
                <rect x={22} y={-16} width={30} height={16} fill="#8E8A80" />
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
};

/** the airport across the grass (scrolls at 0.25 × the runway): hangars with curved roofs, the terminal with its glazed
 *  band, jet bridges and parked jets, the control tower, a turning radar, fuel tanks, a cargo shed, apron lights, a
 *  windsock (blowing nose → tail = the jet takes off INTO the wind), and the perimeter fence. `small` = Southampton. */
const AirportFar: React.FC<{t: number; px: number; small?: boolean; base?: number}> = ({t, px, small = false, base = 1345}) => {
  const span = 2400;
  const B = base;
  const tile = (
    <g>
      {/* hangar with a curved roof */}
      <path d={`M 40 ${B} V ${B - 75} Q 210 ${B - 130} 380 ${B - 75} V ${B} Z`} fill="#B9BEC5" stroke={INK} strokeWidth={3} />
      {Array.from({length: 8}, (_, i) => <path key={i} d={`M ${70 + i * 40} ${B} V ${B - 62}`} stroke="#8F959D" strokeWidth={3} />)}
      <rect x={160} y={B - 100} width={100} height={14} fill="#2F4F7A" />
      {!small && <path d={`M 400 ${B} V ${B - 60} Q 520 ${B - 100} 640 ${B - 60} V ${B} Z`} fill="#A9AFB7" stroke={INK} strokeWidth={3} />}
      {/* terminal */}
      <g transform={`translate(${small ? 520 : 700} 0)`}>
        <rect x={0} y={B - 60} width={small ? 300 : 560} height={60} fill="#D6D2C8" stroke={INK} strokeWidth={3} />
        <rect x={0} y={B - 54} width={small ? 300 : 560} height={20} fill="#5F86A8" />
        {Array.from({length: small ? 10 : 19}, (_, i) => <path key={i} d={`M ${i * 30} ${B - 54} v 20`} stroke="#3E5A74" strokeWidth={2} />)}
        <rect x={0} y={B - 24} width={small ? 300 : 560} height={12} fill="#6F8FAA" opacity={0.8} />
        <rect x={-6} y={B - 66} width={(small ? 300 : 560) + 12} height={8} fill="#9A968C" stroke={INK} strokeWidth={2} />
        {!small && [120, 300, 470].map((x) => (
          <g key={x}>
            {/* a parked jet behind its jet bridge: fuselage + tail fin */}
            <path d={`M ${x - 70} ${B - 12} Q ${x - 76} ${B - 26} ${x - 50} ${B - 28} L ${x + 60} ${B - 28} L ${x + 76} ${B - 52} L ${x + 88} ${B - 52} L ${x + 84} ${B - 22} L ${x + 60} ${B - 12} Z`} fill="#F2F3F5" stroke={INK} strokeWidth={2.5} />
            <path d={`M ${x + 74} ${B - 48} L ${x + 86} ${B - 48} L ${x + 85} ${B - 36} L ${x + 70} ${B - 36} Z`} fill={['#2F4F8A', '#B8392E', '#2F7A5A'][x % 3]} />
            <rect x={x - 40} y={B - 34} width={8} height={24} fill="#8E949C" stroke={INK} strokeWidth={2} />
            <path d={`M ${x - 36} ${B - 34} L ${x - 36} ${B - 46} L ${x - 4} ${B - 46}`} stroke="#9AA0A8" strokeWidth={6} fill="none" />
          </g>
        ))}
      </g>
      {/* control tower */}
      <g transform={`translate(${small ? 950 : 1400} 0)`}>
        <rect x={-14} y={B - (small ? 130 : 190)} width={28} height={small ? 130 : 190} fill="#C8CCD2" stroke={INK} strokeWidth={3} />
        <path d={`M -30 ${B - (small ? 130 : 190)} L 30 ${B - (small ? 130 : 190)} L 36 ${B - (small ? 160 : 222)} L -36 ${B - (small ? 160 : 222)} Z`} fill="#2E5A52" stroke={INK} strokeWidth={3} />
        <rect x={-38} y={B - (small ? 168 : 230)} width={76} height={8} fill="#8E949C" stroke={INK} strokeWidth={2} />
        <path d={`M -10 ${B - (small ? 168 : 230)} v -22 M 14 ${B - (small ? 168 : 230)} v -14`} stroke="#5E646C" strokeWidth={3} />
        <circle cx={-10} cy={B - (small ? 190 : 252)} r={3} fill="#E84A3A" opacity={0.5 + 0.5 * Math.sin(t * 6)} />
      </g>
      {/* radar on its mast (turning) */}
      <g transform={`translate(${small ? 1150 : 1560} 0)`}>
        <path d={`M 0 ${B} V ${B - 110}`} stroke="#6E747C" strokeWidth={5} />
        <path d={`M -10 ${B} L 0 ${B - 110} L 10 ${B}`} stroke="#6E747C" strokeWidth={2} fill="none" />
        <rect x={-28 * Math.abs(Math.cos(t * 2.6))} y={B - 124} width={56 * Math.abs(Math.cos(t * 2.6)) + 2} height={12} fill="#E9ECEF" stroke={INK} strokeWidth={2} />
      </g>
      {!small && (
        <g>
          {[1700, 1790].map((x) => (
            <g key={x}>
              <rect x={x} y={B - 40} width={70} height={40} fill="#EEF0F2" stroke={INK} strokeWidth={3} />
              <ellipse cx={x + 35} cy={B - 40} rx={35} ry={7} fill="#D6DADF" stroke={INK} strokeWidth={2} />
            </g>
          ))}
          <rect x={1900} y={B - 48} width={300} height={48} fill="#9EA7AE" stroke={INK} strokeWidth={3} />
          {Array.from({length: 4}, (_, i) => <rect key={i} x={1920 + i * 70} y={B - 34} width={50} height={34} fill="#7B848C" />)}
        </g>
      )}
      {/* apron light masts */}
      {[600, 1300, 2260].map((x) => (
        <g key={x}>
          <path d={`M ${x} ${B} V ${B - 120}`} stroke="#7E848C" strokeWidth={4} />
          <rect x={x - 12} y={B - 128} width={24} height={9} fill="#F4F1DC" stroke={INK} strokeWidth={2} />
        </g>
      ))}
    </g>
  );
  return (
    <g>
      <g transform={`translate(${wrapX(-px * 0.25, span) - 300} 0)`}>
        {tile}
        <g transform={`translate(${span} 0)`}>{tile}</g>
        <g transform={`translate(${-span} 0)`}>{tile}</g>
      </g>
      {/* windsock (nearer → faster): orange-and-white, blowing toward the tail (aft) */}
      {[0, 1].map((n) => {
        const x = wrapX(500 + n * 1200 - px * 0.32, 2400);
        const fl = Math.sin(t * 9 + n) * 3;
        return (
          <g key={n}>
            <path d={`M ${x} ${B + 2} V ${B - 70}`} stroke="#8E949C" strokeWidth={4} />
            {[0, 1, 2, 3, 4].map((i) => (
              <path key={i} d={`M ${x + i * 14} ${B - 70 + i * 1.6 + (i ? fl * (i / 4) : 0)} l 14 ${1.6 + fl * 0.25} v ${16 - (i + 1) * 2} l -14 ${-1.6 + 2} Z`} fill={i % 2 ? '#FFFFFF' : '#F07A2A'} stroke={INK} strokeWidth={1.5} />
            ))}
          </g>
        );
      })}
      {/* perimeter fence */}
      <g opacity={0.8}>
        <path d={`M -300 ${B - 4} H 1500 M -300 ${B - 18} H 1500`} stroke="#7E848C" strokeWidth={2} />
        {Array.from({length: 40}, (_, i) => <path key={i} d={`M ${wrapX(i * 45 - px * 0.34, 1800)} ${B + 2} V ${B - 22}`} stroke="#6E747C" strokeWidth={3} />)}
      </g>
    </g>
  );
};

/** sky, countryside, the airport, grass scrolling at ground speed, and the runway with its marks streaming past */
const Field: React.FC<{t: number; pos: number; v: number; tod?: 'day' | 'golden'; small?: boolean; lift?: number}> = ({t, pos, v, tod = 'day', small = false, lift = 0}) => {
  // the jet flies nose-LEFT and the camera tracks it, so the GROUND slides RIGHT (toward the tail) — px is negative
  // (v3.1 fix: v3 had it sliding left, which made the take-off and landing look like they ran backwards)
  const px = -pos * K;
  const sp = v * K; // px/s at the runway (a speed: always positive)
  return (
    <g>
      <TimeSky tod={tod} t={t} horizon={1180 + lift} sunX={900} sunY={380} />
      <CloudBank tod={tod} t={t} y={520} n={5} s={0.9} wind={30} depth={0.5} seed="af1" />
      <g transform={`translate(${-(px * 0.02) % 1080} ${lift})`}>
        <Ridges y={1180} near="#8FA67A" haze="#C6D6DC" kind="hills" seed="af" dx={0} />
      </g>
      <g transform={`translate(0 ${lift})`}>
        <Countryside px={px} y0={1180} y1={1300} />
        <AirportFar t={t} px={px} small={small} base={1345} />
        <GrassField t={t} top={1340} bottom={2400} seed={5} wind={5} scroll={px} refY={GROUND} horizon={1180} speed={sp} />
        {/* runway: asphalt strip; centreline dashes + edge marks stream past at ground speed (blurred when fast) */}
        <defs><filter id={`rwb${small ? 's' : ''}`} x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation={`${Math.min(40, sp / 30 * 0.45).toFixed(1)} 0`} /></filter></defs>
        <rect x={-200} y={GROUND - 40} width={1500} height={110} fill="#4B4F55" />
        <rect x={-200} y={GROUND - 40} width={1500} height={8} fill="#DADDE0" />
        <rect x={-200} y={GROUND + 62} width={1500} height={8} fill="#DADDE0" />
        <g filter={`url(#rwb${small ? 's' : ''})`}>
          {Array.from({length: 12}, (_, i) => {
            const x = ((((i * 220 - px) % 2640) + 2640) % 2640) - 400;
            return <rect key={i} x={x} y={GROUND + 10} width={120} height={10} fill="#F2F2F2" />;
          })}
          {Array.from({length: 10}, (_, i) => {
            const x = ((((i * 330 - px * 1.6) % 2640) + 2640) % 2640) - 400; // nearer edge lights move faster (parallax)
            return <circle key={i} cx={x} cy={GROUND + 140} r={8} fill="#F6E6A0" stroke={INK} strokeWidth={3} />;
          })}
          {/* a taxiway sign on the far side (yellow on black) */}
          {[0, 1].map((n) => {
            const x = ((((n * 1300 + 700 - px * 0.9) % 2600) + 2600) % 2600) - 400;
            return (
              <g key={n}>
                <rect x={x} y={GROUND - 66} width={44} height={20} fill="#111" stroke={INK} strokeWidth={2} />
                <text x={x + 22} y={GROUND - 50} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={15} fill="#F2C230">{n ? 'B' : 'A'}</text>
              </g>
            );
          })}
        </g>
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
  const v = v0 + acc * a;
  return (
    <CameraRig t={t} base={{x: 600, y: 1080, z: 1.15}} moves={[{kind: 'push', t0: beat.start, t1: beat.end, z0: 1.15, z1: 1.2, to: [600, 1080]}]}>
      <g transform="translate(0 -220)">
      <Field t={t} pos={pos} v={v} tod="day" />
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
  const v = 30 + 14 * a;
  const r = w('off', beat.start);
  const pitch = clamp((t - r) / 1.4, 0, 1) * 10;
  const lo = r + 0.35; // lift-off a third of a second into the rotation
  const climb = t > lo ? Math.pow(t - lo, 1.5) * 420 : 0; // px the jet rises (camera stays low → ground drops)
  const gear = t > lo + 0.4 ? clamp(1 - (t - lo - 0.4) / 0.5, 0, 1) : 1;
  return (
    <CameraRig t={t} base={{x: 400, y: 1190, z: 1.6}} moves={[{kind: 'pull', t0: r - 0.1, t1: beat.end + 0.2, z0: 1.6, z1: 1.05, to: [580, 980]}]}>
      <g transform="translate(0 -220)">
        <Field t={t} pos={pos} v={v} tod="day" />
        <Jet x={610} y={GROUND + 66 - climb} pitch={pitch} gear={gear} t={t} id="j11" />
      </g>
    </CameraRig>
  );
};

/** the close tracking shot at the nose on the runway (exterior scale, 230 px/m): the captain still folded back over the
 *  roof out of his window — in the same spot as every exterior shot (POSE_ROOF), limp, the crew's fists on his waistband;
 *  hair/shirt still trailing aft in the airflow; the ground a motion-blurred rush; the nose comes down onto its wheel. */
const LandClose: React.FC<{t: number; pos: number; v: number; pitch: number; jolt: number; puff: number}> = ({t, pos, v, pitch, jolt, puff}) => {
  const {K: EK, OX, OY} = EXT;
  const px = -pos * EK, sp = v * EK; // ground slides RIGHT past the nose-left jet (see Field)
  const nwX = OX - (29.6 - 16) * EK; // the nose wheel's contact point (unrotated)
  const pose = {W: [POSE_ROOF.W[0], POSE_ROOF.W[1] + jolt] as Pt, K: [POSE_ROOF.K[0], POSE_ROOF.K[1] + jolt * 1.4] as Pt, N: [POSE_ROOF.N[0], POSE_ROOF.N[1] + jolt * 1.8] as Pt};
  return (
    <g>
      <TimeSky tod="day" t={t} horizon={1250} sunX={900} sunY={300} />
      <CloudBank tod="day" t={t} y={500} n={5} s={1.2} wind={60} depth={0.4} seed="lc1" />
      <g transform={`translate(${-(px * 0.004) % 1080} 0)`}>
        <Ridges y={1250} near="#8FA67A" haze="#C6D6DC" kind="hills" seed="lc" dx={0} />
      </g>
      <g transform="translate(0 70) scale(1 0.9)"><Countryside px={px * 0.05} y0={1250} y1={1330} /></g>
      <g transform="translate(-200 0) scale(1.3)"><AirportFar t={t} px={px * 0.012} small base={1030} /></g>
      <GrassField t={t} top={1335} bottom={2300} seed={8} wind={5} scroll={px} refY={OY} horizon={1250} speed={sp} />
      {/* the runway: we look across it — far half behind the wheel, near half in front; marks smeared by speed */}
      <defs><filter id="lcrw" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation={`${Math.min(70, (sp / 30) * 0.45).toFixed(1)} 0`} /></filter></defs>
      <rect x={-200} y={1705} width={1500} height={210} fill="#4B4F55" />
      <g filter="url(#lcrw)">
        <rect x={-200} y={1705} width={1500} height={10} fill="#DADDE0" />
        {Array.from({length: 6}, (_, i) => <rect key={i} x={((((i * 600 - px) % 3600) + 3600) % 3600) - 600} y={1800} width={360} height={16} fill="#F2F2F2" />)}
        {Array.from({length: 14}, (_, i) => <rect key={'s' + i} x={((((i * 260 - px * 0.98) % 3640) + 3640) % 3640) - 600} y={1740 + (i % 4) * 40} width={160} height={5} fill="#3A3D42" opacity={0.6} />)}
      </g>
      {/* the jet's nose (gear down) and the captain, pitched together about the main gear */}
      {/* 0.8× about the nose-wheel contact so the whole nose, the captain AND the runway fit in one frame */}
      <g transform={`translate(${nwX} ${OY}) scale(0.8) translate(${-nwX} ${-OY})`}>
      <g transform={`rotate(${pitch} ${OX} ${OY})`}>
        <ellipse cx={nwX + 180} cy={OY + 4} rx={420} ry={14} fill="#1A1A1E" opacity={0.3} style={{filter: 'blur(6px)'}} />
        <g transform={`translate(${OX} ${OY})`}>
          <OneEleven k={EK} dir={-1} t={t} id="lcn" gear={1} blown titles={false} />
        </g>
        <CaptainOut t={t} pose={pose} limp expr="tired" id="lcc" />
      </g>
      </g>
      {/* a puff of rubber smoke as the nose wheel meets the runway, swept aft */}
      {puff > 0 && puff < 1 && [0, 1, 2].map((i) => (
        <circle key={i} cx={nwX + 40 + puff * 520 + i * 40} cy={OY - 20 - puff * 60 - i * 10} r={30 + puff * 110} fill="#E8E8E6" opacity={Math.max(0, 0.7 - puff * 0.75)} />
      ))}
      <Streaks t={t} o={0.3} y0={300} y1={1100} />
    </g>
  );
};

/** b25 — "they land. The captain?" Southampton: wide — flare, main wheels down on "land" (smoke, shake) → CUT to the close
 *  tracking shot on the nose: he is still out on the roof as the nose wheel comes down → punch onto his face on "captain?". */
export const B25Land: React.FC<BeatProps> = ({t, beat, w}) => {
  const td = w('land', beat.start) + 0.05;
  const a = t - td;
  const v = a < 0 ? 70 : Math.max(0, 70 - 2.5 * a); // ~135 kt, braking after touchdown
  const pos = 70 * (t - beat.start) - (t > td ? 0.5 * 2.5 * a * a : 0);
  const hgt = a < 0 ? Math.pow(-a, 1.3) * 160 : 0; // sink onto the runway
  const pitch = a < 0 ? 4 : Math.max(0, 4 - a * 6); // nose comes down ~0.7 s after the mains
  const q = w('captain', beat.start);
  const tc = td + 0.38; // the cut to the close shot
  if (t >= tc) {
    const nt = td + 4 / 6; // nose-wheel touchdown
    const b = t - nt;
    const jolt = b > 0 ? 16 * Math.exp(-b * 7) * Math.cos(b * 26) : 0; // limp body jolted by the nose-wheel thump
    return (
      <CameraRig t={t} base={{x: 540, y: 1180, z: 1.0}} drift={1.2}
        moves={[{kind: 'shake', t: nt, amp: 6, dur: 0.17}, {kind: 'punch', t: q, to: [590, 960], z: 1.35}]}>
        <LandClose t={t} pos={pos} v={v} pitch={pitch} jolt={jolt} puff={b > 0 ? b / 0.9 : 0} />
      </CameraRig>
    );
  }
  return (
    <CameraRig t={t} base={{x: 600, y: 1080, z: 1.15}} moves={[{kind: 'shake', t: td, amp: 6, dur: 0.17}]}>
      <g transform="translate(0 -220)">
      <Field t={t} pos={pos} v={v} tod="day" small />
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
