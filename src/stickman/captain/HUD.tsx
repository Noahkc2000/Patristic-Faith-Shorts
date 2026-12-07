/* BA5390 — the CLOCK (an altimeter: 17,300 ft on frame 1 → ON THE GROUND on the rewind → climbs → 17,300 at the bang →
   down to 0 at Southampton) + the HOLDING ON stopwatch (from Ogden's grab to touchdown, time-lapsed: ~20 real minutes in
   ~15 s). Top-left safe zone, below YouTube's top bar; the Decision tally sits under them (BatsHUD Stamps, y 450). */
import React from 'react';
import {INK} from '../Stick';

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const fmt = (n: number) => Math.round(n).toLocaleString('en-US');

export const Altimeter: React.FC<{t: number; ft: number; flash?: number; grey?: number; ground?: boolean}> = ({t, ft, flash = 0, grey = 0, ground = false}) => {
  const ang = ((ft % 1000) / 1000) * 360; // long needle: hundreds (one turn per 1,000 ft, like a real altimeter)
  const ang2 = ((ft % 10000) / 10000) * 360; // short needle: thousands
  const red = flash > 0 ? 0.5 + 0.5 * Math.sin(t * 30) : 0;
  return (
    <g transform="translate(60 160)" style={{filter: grey > 0 ? `saturate(${1 - grey})` : undefined}}>
      <rect x={4} y={6} width={330} height={150} rx={22} fill="#0A0610" opacity={0.35} />
      <rect x={0} y={0} width={330} height={150} rx={22} fill="#15171D" stroke={red > 0.5 ? '#E8432F' : '#FFF8EC'} strokeWidth={5} />
      <circle cx={75} cy={75} r={56} fill="#0C0D11" stroke="#8A919C" strokeWidth={4} />
      {Array.from({length: 10}, (_, i) => {
        const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
        return <text key={i} x={75 + Math.cos(a) * 42} y={75 + Math.sin(a) * 42 + 6} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={15} fill="#E6E9EE">{i}</text>;
      })}
      <path d="M 75 75 L 75 40" stroke="#E6E9EE" strokeWidth={7} strokeLinecap="round" transform={`rotate(${ang2} 75 75)`} />
      <path d="M 75 75 L 75 24" stroke="#FFD93B" strokeWidth={4} strokeLinecap="round" transform={`rotate(${ang} 75 75)`} />
      <circle cx={75} cy={75} r={7} fill="#E6E9EE" />
      <text x={148} y={44} fontFamily="Montserrat" fontWeight={800} fontSize={20} letterSpacing={3} fill="#9AA1AC">ALTITUDE</text>
      {ground
        ? <text x={148} y={96} fontFamily="Montserrat" fontWeight={800} fontSize={30} fill="#FFF8EC">ON THE</text>
        : <text x={148} y={100} fontFamily="Montserrat" fontWeight={800} fontSize={46} fill={red > 0.5 ? '#FF5A44' : '#FFF8EC'}>{fmt(ft)}</text>}
      <text x={148} y={134} fontFamily="Montserrat" fontWeight={800} fontSize={ground ? 30 : 24} letterSpacing={2} fill={ground ? '#FFF8EC' : '#9AA1AC'}>{ground ? 'GROUND' : 'FEET'}</text>
    </g>
  );
};

export const HoldWatch: React.FC<{t: number; t0: number; t1: number; minutes: number; show: number}> = ({t, t0, t1, minutes, show}) => {
  if (show <= 0 || t < t0) return null;
  const m = clamp((t - t0) / (t1 - t0), 0, 1) * minutes;
  const mm = Math.floor(m), ss = Math.floor((m - mm) * 60);
  const pop = clamp((t - t0) / 0.12, 0, 1);
  return (
    <g transform={`translate(60 330) scale(${0.85 + 0.15 * pop})`} opacity={show}>
      <rect x={4} y={6} width={330} height={84} rx={18} fill="#0A0610" opacity={0.35} />
      <rect x={0} y={0} width={330} height={84} rx={18} fill="#C8352B" stroke="#FFF8EC" strokeWidth={4} />
      <circle cx={44} cy={44} r={24} fill="#FFF8EC" stroke={INK} strokeWidth={3} />
      <path d="M 44 44 L 44 26" stroke={INK} strokeWidth={4} strokeLinecap="round" transform={`rotate(${(m % 1) * 360} 44 44)`} />
      <text x={84} y={36} fontFamily="Montserrat" fontWeight={800} fontSize={20} letterSpacing={2.5} fill="#FFE2DC">HOLDING ON</text>
      <text x={84} y={72} fontFamily="Montserrat" fontWeight={800} fontSize={34} fill="#FFF8EC">{String(mm).padStart(2, '0')}:{String(ss).padStart(2, '0')} MIN</text>
    </g>
  );
};
