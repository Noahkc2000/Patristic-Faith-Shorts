/* THE CLOCK for the surgeon video: his fake navy ID card with a draining "COVER" bar (how close he is to being found out).
   Top-left, inside the safe zone, above the Decision tally (y 450). No percentages — just the bar, which flashes red when it
   drops and blinks red near the end. */
import React from 'react';
import {INK, Stick} from '../Stick';
import {DEMARA_NAVY} from './cast';

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export const CoverCard: React.FC<{t: number; cover: number; dropAge: number; grey?: number; alarm?: boolean}> = ({t, cover, dropAge, grey = 0, alarm = false}) => {
  const c = clamp(cover, 0, 1);
  const col = c > 0.6 ? '#3DA35D' : c > 0.3 ? '#E3A23C' : '#D93A2B';
  const flash = (dropAge < 0.5 && Math.floor(dropAge * 10) % 2 === 0) || (alarm && Math.floor(t * 5) % 2 === 0);
  const x0 = 34, y0 = 150, w = 278, h = 246;
  const bx = 50, by = 350, bw = 246, bh = 28;
  return (
    <g style={{filter: grey > 0 ? `saturate(${1 - grey})` : undefined}}>
      <defs><clipPath id="cvPhoto"><rect x={50} y={204} width={84} height={100} rx={6} /></clipPath></defs>
      <rect x={x0 + 6} y={y0 + 8} width={w} height={h} rx={16} fill="#120A14" opacity={0.3} />
      <rect x={x0} y={y0} width={w} height={h} rx={16} fill="#F4F1E6" stroke={INK} strokeWidth={5} />
      <path d={`M ${x0 + 2.5} ${y0 + 42} L ${x0 + 2.5} ${y0 + 16} Q ${x0 + 2.5} ${y0 + 2.5} ${x0 + 16} ${y0 + 2.5} L ${x0 + w - 16} ${y0 + 2.5} Q ${x0 + w - 2.5} ${y0 + 2.5} ${x0 + w - 2.5} ${y0 + 16} L ${x0 + w - 2.5} ${y0 + 42} Z`} fill="#1C2440" />
      <text x={x0 + w / 2} y={y0 + 30} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={17} letterSpacing={2.5} fill="#F7F5EE">ROYAL CANADIAN NAVY</text>
      {/* photo */}
      <rect x={50} y={204} width={84} height={100} rx={6} fill="#B9C2C8" />
      <g clipPath="url(#cvPhoto)">
        <Stick look={DEMARA_NAVY} x={92} y={392} scale={0.3} t={t} seed={41} expression={c < 0.2 ? 'worried' : 'neutral'} pose="idle" shadow={false} id="cvph" />
      </g>
      <rect x={50} y={204} width={84} height={100} rx={6} fill="none" stroke={INK} strokeWidth={3.5} />
      <text x={146} y={226} fontFamily="Montserrat" fontWeight={800} fontSize={16} letterSpacing={1} fill="#7A7076">SURG.-LT.</text>
      <text x={146} y={258} fontFamily="Montserrat" fontWeight={800} fontSize={27} fill="#241A28">J. C. CYR</text>
      <text x={146} y={284} fontFamily="Montserrat" fontWeight={800} fontSize={14} letterSpacing={1} fill="#7A7076">MEDICAL OFFICER</text>
      <path d="M 146 296 q 14 -14 28 0 q 14 14 30 -4 q 10 -8 22 2" stroke="#2F4E7A" strokeWidth={3} fill="none" strokeLinecap="round" />
      {/* the COVER bar */}
      <text x={bx} y={by - 10} fontFamily="Montserrat" fontWeight={800} fontSize={19} letterSpacing={3} fill={flash ? '#D93A2B' : '#241A28'}>COVER</text>
      <rect x={bx} y={by} width={bw} height={bh} rx={bh / 2} fill="#3A3036" stroke={flash ? '#D93A2B' : INK} strokeWidth={flash ? 5 : 3.5} />
      {c > 0.005 && <rect x={bx + 4} y={by + 4} width={Math.max(bh - 8, (bw - 8) * c)} height={bh - 8} rx={(bh - 8) / 2} fill={col} />}
      {c > 0.005 && <rect x={bx + 10} y={by + 7} width={Math.max(0, (bw - 8) * c - 14)} height={5} rx={2.5} fill="#FFFFFF" opacity={0.35} />}
    </g>
  );
};
