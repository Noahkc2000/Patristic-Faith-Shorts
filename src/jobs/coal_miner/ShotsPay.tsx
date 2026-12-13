// Coal miner v2 — insert A (owner 2026-12-13: "add how miners were paid so it's clear"):
// "He wasn't paid by the hour, only for the weight of coal he sent up."
// Picture: the weigh-house clock (crossed out on "hour") → the camera slides to the scale: a full tram rolls on,
// the beam kicks, pennies drop into the pay tin on "coal". u = seconds from the start of the line.
import React from 'react';
import {Cam, handheld} from '../engine/commands';
import {keyed} from '../engine/presets';
import {INK} from '../rig/style';
import {Tram} from './Props';
import {PitHead, WeighMachine} from './Sets';
import {A_WORDS} from './insert';
import {ShotOut} from './ShotsMine';

const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const smooth = (x: number) => { const u = clamp(x); return u * u * (3 - 2 * u); };
const D = Math.PI / 180;
const GROUND = 1180, WX = 360, TRAM_STOP = 400;
/** start time of the n-th occurrence of a word inside the insert line */
export const aAt = (w: string, n = 0) => A_WORDS.filter((x) => x.word.toLowerCase().replace(/[^a-z']/g, '') === w)[n].start;

/** a plain pit-head clock on the weigh-house wall */
const WallClock: React.FC<{x: number; y: number; r: number; u: number}> = ({x, y, r, u}) => {
  const min = u * 1440, hr = u * 120;   // the hands race round: the hours that won't be paid
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r + 16} fill="#5A3E26" stroke={INK} strokeWidth={5} />
      <circle r={r} fill="#EFE7D2" stroke={INK} strokeWidth={4} />
      {Array.from({length: 12}, (_, i) => <path key={i} d={`M0 ${-r + 8}v${i % 3 ? 12 : 22}`} transform={`rotate(${i * 30})`} stroke={INK} strokeWidth={i % 3 ? 4 : 7} strokeLinecap="round" />)}
      <path d={`M0 0 L0 ${-r * 0.5}`} transform={`rotate(${hr + 300})`} stroke={INK} strokeWidth={10} strokeLinecap="round" />
      <path d={`M0 0 L0 ${-r * 0.78}`} transform={`rotate(${min})`} stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <circle r={9} fill={INK} />
    </g>
  );
};
const Penny: React.FC<{x: number; y: number; rot: number}> = ({x, y, rot}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(1 ${0.55 + 0.45 * Math.abs(Math.cos(rot * D * 3))})`}>
    <circle r={20} fill="#B8703A" stroke="#3A2414" strokeWidth={3} />
    <circle r={13} fill="none" stroke="#E0A060" strokeWidth={2.4} />
  </g>
);

export const CLOCK: [number, number] = [150, 470];
export function S2c(u: number): ShotOut {
  const tHour = aAt('hour'), tWeight = aAt('weight'), tCoal = aAt('coal');
  // the full tram rolls onto the scale while "only for the" plays and lands on "weight"
  const arrive = smooth((u - (tWeight - 0.75)) / 0.75);
  const tramX = TRAM_STOP + 640 * (1 - arrive) * (1 - arrive);
  const roll = -((tramX - TRAM_STOP) / 48) / D;
  const land = tWeight;
  const beam = u < land ? 0 : -12 * Math.exp(-(u - land) * 1.2) + 3 * Math.exp(-(u - land) * 3) * Math.sin((u - land) * 13);
  // three pennies drop into the tin on "coal"
  const tin: [number, number] = [985, GROUND - 4];
  // falling pennies are drawn over everything; landed ones sit IN the tin (drawn behind its body, tops peeking over the rim)
  const fallen: React.ReactNode[] = [], landed: React.ReactNode[] = [];
  [0, 1, 2].forEach((i) => {
    const t0 = tCoal - 0.05 + i * 0.16, k = u - t0;
    if (k < 0) return;
    const tf = Math.sqrt(560 / 1750);
    if (k < tf) fallen.push(<Penny key={i} x={tin[0] - 18 + i * 16} y={tin[1] - 620 + 1750 * k * k} rot={k * 900 + i * 40} />);
    else landed.push(<Penny key={i} x={tin[0] - 20 + i * 18} y={tin[1] - 78 - (i % 2) * 6} rot={8 + i * 25} />);
  });
  const node = (
    <g>
      <PitHead t={6.3 + u} wheel={(6.3 + u) * 120} />
      {/* the weigh-house wall with its clock */}
      <rect x={-140} y={200} width={420} height={GROUND - 200} fill="#7A5A3E" stroke={INK} strokeWidth={5} />
      {Array.from({length: 9}, (_, i) => <path key={i} d={`M-140 ${260 + i * 104}H280`} stroke="#5E4430" strokeWidth={3} />)}
      <path d="M-160 200 H300 L270 160 H-130Z" fill="#4A3A30" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <WallClock x={CLOCK[0]} y={CLOCK[1]} r={88} u={u} />
      <WeighMachine x={WX} y={GROUND} beam={beam} poise={0.62} />
      <Tram x={tramX} y={GROUND - 6} s={1} chalk="37" heap={1} seed="t37" grey={0.12} roll={roll} />
      {/* the pay tin on a crate */}
      {landed}
      <g>
        <rect x={tin[0] - 95} y={tin[1] + 2} width={190} height={30} fill="#6B4A2E" stroke={INK} strokeWidth={4} />
        <path d={`M${tin[0] - 60} ${tin[1] + 2} L${tin[0] - 52} ${tin[1] - 70} H${tin[0] + 52} L${tin[0] + 60} ${tin[1] + 2}Z`} fill="#8D8A84" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <path d={`M${tin[0] - 52} ${tin[1] - 70} Q${tin[0]} ${tin[1] - 60} ${tin[0] + 52} ${tin[1] - 70}`} stroke={INK} strokeWidth={3} fill="none" />
      </g>
      {fallen}
    </g>
  );
  // camera: tight on the clock, then a smooth slide to the scale as "only" starts (no handheld during the slide)
  const k = smooth((u - (tHour + 0.42)) / 0.7);
  const ease = k * k * (3 - 2 * k);
  const zoom = Math.exp(Math.log(1.9) * (1 - ease) + Math.log(1.25 + 0.06 * smooth((u - tCoal) / 1.0)) * ease);
  const x = CLOCK[0] + 130 + (700 - CLOCK[0] - 130) * ease, y = CLOCK[1] + 90 + (1000 - CLOCK[1] - 90) * ease;
  const h = handheld(u + 6.3, 'c2c', 0.6), still = 1 - Math.sin(Math.PI * clamp(k)) ;
  const cam: Cam = {x: x + (h.dx * still) / zoom, y: y + (h.dy * still) / zoom, zoom: zoom * keyed(u, [[0, 1], [tHour, 1], [tHour + 0.2, 1.06, 'punch'], [tHour + 0.42, 1.06]]), rot: h.dr * still};
  return {cam, node};
}

/** screen-space labels for insert A: "BY THE HOUR" with a red ✕, then "PAID BY WEIGHT" */
export const PayLabels: React.FC<{u: number}> = ({u}) => {
  const tHour = aAt('hour'), tWeight = aAt('weight');
  const FONT = 'Montserrat, sans-serif';
  const ol = (w: number) => ({paintOrder: 'stroke', stroke: INK, strokeWidth: w, strokeLinejoin: 'round'} as React.CSSProperties);
  const pop = (t0: number) => { const f = (u - t0) * 30; return f < 0 ? 0 : f < 3 ? 1.4 - 0.15 * f : f < 6 ? 0.95 + 0.0167 * (f - 3) : 1; };
  const out: React.ReactNode[] = [];
  if (u >= 0.3 && u < tHour + 1.1) {
    const s = pop(0.3);
    out.push(<g key="h" transform={`translate(540 330) scale(${s})`} fontFamily={FONT} fontWeight={800} textAnchor="middle">
      <text y={0} fontSize={96} fill="#F2EDE0" style={ol(18)}>BY THE HOUR?</text>
    </g>);
    if (u >= tHour) {
      const x = pop(tHour);
      out.push(<g key="x" transform={`translate(540 300) scale(${x}) rotate(-6)`}>
        <path d="M-330 -60 L330 60 M-330 60 L330 -60" stroke={INK} strokeWidth={42} strokeLinecap="round" />
        <path d="M-330 -60 L330 60 M-330 60 L330 -60" stroke="#E0453A" strokeWidth={26} strokeLinecap="round" />
      </g>);
    }
  }
  if (u >= tWeight) {
    const s = pop(tWeight);
    out.push(<g key="w" transform={`translate(540 330) scale(${s}) rotate(-3)`} fontFamily={FONT} fontWeight={800} textAnchor="middle">
      <rect x={-380} y={-92} width={760} height={150} rx={14} fill="none" stroke={INK} strokeWidth={22} />
      <rect x={-380} y={-92} width={760} height={150} rx={14} fill="none" stroke="#F2B544" strokeWidth={9} />
      <text y={14} fontSize={92} fill="#F2B544" style={ol(18)}>PAID BY WEIGHT</text>
    </g>);
  }
  return <>{out}</>;
};
