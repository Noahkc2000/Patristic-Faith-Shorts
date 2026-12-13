// Coal miner thumbnails (owner 2026-12-13: "do 2"). 1080×1920 (Shorts thumbnails show vertical in the channel grid).
// A — "ALL DAY. / £0": the stakes. His face at dusk, eyes on you; the tram's "37" chalked out behind him.
// B — "PAID FOR / THIS?": the rule. Lamp-lit dark, his black palm pushing one lump of coal at the lens, eyes on you.
// Both honest: the video shows a day's work paying nothing, and pay by the weight of coal.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Human, Pose, armTo, humanSkeleton} from '../rig/Human';
import {INK} from '../rig/style';
import {DAI} from './miner';
import {dirty} from './ShotsMine';
import {Tram, SafetyLamp} from './Props';
import {PitHead} from './Sets';
import {LampDark} from './Kit';

const D = Math.PI / 180;
const SD = humanSkeleton(DAI);
const FONT = "'Montserrat', 'Fredoka', sans-serif";
const CREAM = '#F6EEDC', HONEY = '#FFC93C';
const ol = (w: number): React.CSSProperties => ({paintOrder: 'stroke', stroke: '#120C08', strokeWidth: w, strokeLinejoin: 'round'});

const Words: React.FC<{a: string; b: string; bSize: number; ay?: number; by?: number}> = ({a, b, bSize, ay = 300, by = 520}) => (
  <g fontFamily={FONT} fontWeight={900} textAnchor="middle">
    <text x={540} y={ay} fontSize={132} fill={CREAM} style={ol(26)}>{a}</text>
    <text x={540} y={by} fontSize={bSize} fill={HONEY} style={ol(bSize * 0.15)}>{b}</text>
  </g>
);
const Vignette: React.FC<{k?: number}> = ({k = 0.75}) => (
  <>
    <defs><radialGradient id="tv" cx="0.5" cy="0.55" r="0.75"><stop offset="0.45" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={k} /></radialGradient></defs>
    <rect width={1080} height={1920} fill="url(#tv)" />
  </>
);
const Lump: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-34 4 L-22 -26 L6 -34 L30 -18 L36 8 L14 26 L-20 22Z" fill="#17151A" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    <path d="M-22 -26 L-4 -6 L6 -34 M-4 -6 L30 -18 M-4 -6 L-20 22" stroke="#2C2A32" strokeWidth={2.5} fill="none" />
    <path d="M-16 -20 L0 -28" stroke="#C6CEE0" strokeWidth={4} strokeLinecap="round" />
    <path d="M10 -24 L26 -14" stroke="#9AA3B8" strokeWidth={3} strokeLinecap="round" />
    <path d="M18 2 L30 -6" stroke="#9AA3B8" strokeWidth={2.5} strokeLinecap="round" />
  </g>
);

export const CoalThumb: React.FC<{v: 'A' | 'B'}> = ({v}) => {
  if (v === 'A') {
    const pose: Pose = {lean: 4, shrug: -0.1, headNod: -2, armL: {out: 0.05, down: 0.92, fwd: 0.08}, armR: {out: 0.06, down: 0.9, fwd: 0.06}};
    return (
      <AbsoluteFill style={{backgroundColor: '#1A1418'}}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <g transform="translate(-200 120) scale(1.25)"><PitHead t={47} dusk={1} wheel={0} /></g>
          {/* the stopped tram, its count chalked out */}
          <g transform="translate(560 1380) scale(1.25)"><Tram x={0} y={0} s={1} chalk="37" heap={1} seed="t37" grey={0.5} /></g>
          {/* a red strike over the chalked count so "this cart didn't count" reads at feed size (behind him) */}
          <path d="M660 1250 L860 1140" stroke="#120C08" strokeWidth={30} strokeLinecap="round" />
          <path d="M660 1250 L860 1140" stroke="#E0453A" strokeWidth={18} strokeLinecap="round" />
          <Human look={dirty(1, 1)} id="thA" x={330} y={3076} scale={3.8} theta={-14} pose={pose} expr="worried" lookX={0.05} lookY={-0.05} shadow={false} />
          <Vignette k={0.7} />
          <Words a="ALL DAY." b="£0" bSize={300} by={590} />
        </svg>
      </AbsoluteFill>
    );
  }
  // B
  const pose: Pose = {armR: armTo(DAI, 'r', [-SD.sw * 0.18, SD.shoulderY + 0.42 * SD.armLen, 0.62 * SD.armLen], -1.4), handR: 'palmUp',
    armL: {out: 0.05, down: 0.9, fwd: 0.1}, headNod: 4, headTurn: 4};
  let palm: [number, number] = [0, 0], hl = 60;
  return (
    <AbsoluteFill style={{backgroundColor: '#050407'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <rect width={1080} height={1920} fill="#2A2420" />
        {/* rough seam behind */}
        {Array.from({length: 7}, (_, i) => <path key={i} d={`M-20 ${700 + i * 170} Q300 ${680 + i * 170 + (i % 2 ? 30 : -20)} 1100 ${710 + i * 170}`} stroke="#151215" strokeWidth={34} fill="none" opacity={0.7} />)}
        <Human look={dirty(1, 1)} id="thB" x={560} y={3120} scale={3.6} theta={-6} pose={pose} expr="worried" lookX={0.0} lookY={-0.04} shadow={false}
          hold={{rOver: (h) => { palm = [h.x + Math.cos(h.angle * D) * h.handLen * 0.55, h.y + Math.sin(h.angle * D) * h.handLen * 0.55]; hl = h.handLen; return <Lump x={palm[0]} y={palm[1] - h.handLen * 0.32} s={h.handLen / 52} />; }}} />
        <SafetyLamp x={890} y={1060} s={1.6} t={1} />
        <LampDark id="thB" lights={[{x: 880, y: 1150, r: 1350}]} base={0.94} warm={0.35} />
        <Vignette k={0.55} />
        <Words a="PAID FOR" b="THIS?" bSize={250} by={560} />
      </svg>
    </AbsoluteFill>
  );
};
