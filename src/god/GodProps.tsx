import React from 'react';
import {random} from 'remotion';
import {C} from '../theme';
import {uidOf, LightRays} from '../props/Nature';
import {Look} from '../characters/Person';
import {CHRIST} from '../characters/cast';

const INK = C.ink;
export const GOLD_LIGHT = '#FFD98A';

/* ---------- looks ---------- */
/** Christ on the cross, as in the Crucifixion icon: linen loincloth, bare arms, inclined head (set with `tilt`), barefoot. */
export const CHRIST_CROSS: Look = {...CHRIST, kilt: true, loincloth: true, sleeves: 'bare', himation: undefined, feet: CHRIST.skin};
/** The Theotokos: deep red maphorion (veil) over a deep blue dress. */
export const THEOTOKOS: Look = {skin: '#E2B184', skinShade: '#C79466', robe: '#1F3A5F', robeShade: '#132A47', sleeves: 'normal', sleeveColor: '#1F3A5F',
  head: 'mantle', headColor: '#7A1F1F', headShade: '#5A1616', beard: 'none'};
/** St. John the Theologian (young, beardless, at the cross): blue tunic with a red himation. */
export const JOHN_APOSTLE: Look = {skin: '#E6BC95', skinShade: '#C99A73', robe: '#2F5A8A', robeShade: '#1F3A5F', sleeves: 'normal', sleeveColor: '#2F5A8A',
  hair: '#6A4A2A', hairStyle: 'short', beard: 'none', himation: '#9E2B22'};
/** St. John of Damascus: monk-priest in a dark brown habit with the white Syrian head-wrap of his icons, grey beard. */
export const JOHN_DAMASCENE: Look = {skin: '#D9A97E', skinShade: '#BC8A5E', robe: '#4A3626', robeShade: '#33251A', sleeves: 'wide',
  beard: 'long', beardColor: '#B8B0A6', hairStyle: 'none', head: 'headcloth', headColor: '#EDE6D6', headShade: '#C9C0AE', prayerRope: true};
/** The three angels of the Trinity icon (after St. Andrei Rublev), no halos. */
const angel = (robe: string, shade: string, him: string): Look => ({skin: '#ECC8A2', skinShade: '#D4A882', robe, robeShade: shade, sleeves: 'normal', sleeveColor: robe,
  hair: '#7A5A3A', hairStyle: 'bob', beard: 'none', himation: him});
export const ANGEL_L = angel('#5A6E9A', '#44567A', '#C9A86A');
export const ANGEL_C = angel('#8C3A2A', '#6A2A1E', '#2F5A8A');
export const ANGEL_R = angel('#5A7A9A', '#44607A', '#7A9A5A');
export const PRIEST: Look = {skin: '#D8A47A', skinShade: '#BD8A60', robe: '#D9B45A', robeShade: '#B8943A', sleeves: 'normal', sleeveColor: '#F2EAD8',
  hair: '#3A2A1E', hairStyle: 'short', beard: 'long', beardColor: '#3A2A1E'};

/* ---------- Christ's divinity: one consistent gold light, used in every scene of Him ---------- */
export const DivineLight: React.FC<{x: number; y: number; s?: number; o?: number; t: number; rays?: boolean}> = ({x, y, s = 1, o = 1, t, rays = true}) => {
  const id = uidOf();
  if (o <= 0.01) return null;
  return (
    <g opacity={o} style={{mixBlendMode: 'screen'}}>
      <defs><radialGradient id={`${id}g`}><stop offset="0" stopColor="#FFF4CC" stopOpacity={0.9} /><stop offset="0.45" stopColor={GOLD_LIGHT} stopOpacity={0.45} /><stop offset="1" stopColor={GOLD_LIGHT} stopOpacity={0} /></radialGradient></defs>
      <ellipse cx={x} cy={y} rx={420 * s * (1 + 0.03 * Math.sin(t * 1.6))} ry={560 * s * (1 + 0.03 * Math.sin(t * 1.6))} fill={`url(#${id}g)`} />
      {rays && Array.from({length: 12}).map((_, i) => {
        const a = (i / 12) * Math.PI * 2 + t * 0.08;
        return <path key={i} d={`M ${x} ${y} L ${x + Math.cos(a - 0.05) * 700 * s} ${y + Math.sin(a - 0.05) * 700 * s} L ${x + Math.cos(a + 0.05) * 700 * s} ${y + Math.sin(a + 0.05) * 700 * s} Z`} fill={GOLD_LIGHT} opacity={0.1} />;
      })}
    </g>
  );
};

/* ---------- the church today ---------- */
const IconPanel: React.FC<{x: number; y: number; w: number; h: number; robe: string; mantle?: string; child?: boolean}> = ({x, y, w, h, robe, mantle, child}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#D9B04A" stroke="#7A5A22" strokeWidth={5} />
    <path d={`M ${-w * 0.3} ${h / 2} Q ${-w * 0.32} ${-h * 0.05} 0 ${-h * 0.1} Q ${w * 0.32} ${-h * 0.05} ${w * 0.3} ${h / 2} Z`} fill={robe} />
    {mantle && <path d={`M ${-w * 0.3} ${h / 2} Q ${-w * 0.34} ${-h * 0.2} 0 ${-h * 0.36} Q ${w * 0.34} ${-h * 0.2} ${w * 0.3} ${h / 2} L ${w * 0.16} ${h / 2} Q ${w * 0.14} 0 0 ${-h * 0.16} Q ${-w * 0.14} 0 ${-w * 0.16} ${h / 2} Z`} fill={mantle} />}
    <circle cx={0} cy={-h * 0.22} r={w * 0.13} fill="#E8BC90" />
    {child && <circle cx={w * 0.08} cy={h * 0.02} r={w * 0.08} fill="#E8BC90" />}
  </g>
);
/** Iconostasis: gold screen with icons, royal doors in the centre, hanging lampadas, a candle stand. */
export const Iconostasis: React.FC<{t: number; open?: number}> = ({t, open = 0}) => (
  <g>
    <rect x={-200} y={300} width={1480} height={1250} fill="#B8862E" stroke={INK} strokeWidth={8} />
    {Array.from({length: 9}).map((_, i) => <IconPanel key={`f${i}`} x={-130 + i * 170} y={430} w={120} h={150} robe={['#7A1F1F', '#1F3A5F', '#2F5A3A'][i % 3]} mantle={i % 2 ? '#9E2B22' : undefined} />)}
    <rect x={-200} y={530} width={1480} height={20} fill="#8A5A1E" />
    {/* main tier: Theotokos and Christ either side of the royal doors */}
    <IconPanel x={250} y={900} w={220} h={330} robe="#1F3A5F" mantle="#7A1F1F" child />
    <IconPanel x={830} y={900} w={220} h={330} robe="#8C2A24" mantle="#1F3A5F" />
    <IconPanel x={20} y={920} w={180} h={290} robe="#3A5A3A" />
    <IconPanel x={1060} y={920} w={180} h={290} robe="#5A3A6A" />
    {/* royal doors */}
    <path d="M 390 1550 L 390 870 Q 390 700 540 700 Q 690 700 690 870 L 690 1550 Z" fill="#3A2210" stroke={INK} strokeWidth={8} />
    {[-1, 1].map((sd) => (
      <g key={sd} transform={`translate(540 0) scale(${sd * (1 - open * 0.9)} 1)`}>
        <path d="M 0 1550 L 0 710 Q 140 716 146 870 L 146 1550 Z" fill="#D9B04A" stroke={INK} strokeWidth={6} />
        {[900, 1080, 1260, 1420].map((yy) => <circle key={yy} cx={74} cy={yy} r={40} fill="none" stroke="#8A5A1E" strokeWidth={8} />)}
      </g>
    ))}
    {/* hanging oil lamps (lampadas) */}
    {[250, 540, 830].map((lx, i) => (
      <g key={lx}>
        <line x1={lx} y1={-200} x2={lx} y2={640} stroke="#5A3A1E" strokeWidth={4} />
        <path d={`M ${lx - 26} 640 Q ${lx} 700 ${lx + 26} 640 Z`} fill="#B8322A" stroke={INK} strokeWidth={4} />
        <circle cx={lx} cy={636} r={8 + Math.sin(t * 9 + i) * 1.5} fill="#FFE08A" />
        <circle cx={lx} cy={636} r={60} fill="#FFD27A" opacity={0.15} />
      </g>
    ))}
    {/* floor */}
    <rect x={-200} y={1550} width={1480} height={700} fill="#5A3A22" />
    {Array.from({length: 8}).map((_, i) => <line key={i} x1={-200} y1={1560 + i * 50} x2={1280} y2={1560 + i * 50} stroke="#4A2E1A" strokeWidth={3} />)}
  </g>
);
/** Brass candle stand full of thin beeswax candles. */
export const CandleStand: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-14} y={-300} width={28} height={300} fill="#B08A3A" stroke={INK} strokeWidth={6} />
    <ellipse cx={0} cy={-300} rx={150} ry={30} fill="#C9A24A" stroke={INK} strokeWidth={6} />
    <ellipse cx={0} cy={0} rx={70} ry={14} fill="#8A6A2A" stroke={INK} strokeWidth={6} />
    {Array.from({length: 11}).map((_, i) => {
      const cx = -120 + i * 24, h = 70 + (i % 3) * 22;
      const f = 1 + 0.15 * Math.sin(t * 12 + i * 2);
      return (
        <g key={i}>
          <rect x={cx - 4} y={-300 - h} width={8} height={h} fill="#E8D49A" stroke={INK} strokeWidth={2} />
          <ellipse cx={cx} cy={-306 - h - 8 * f} rx={5} ry={10 * f} fill="#FFC14D" />
          <circle cx={cx} cy={-306 - h - 8} r={22} fill="#FFD27A" opacity={0.2} />
        </g>
      );
    })}
  </g>
);

/* ---------- the Trinity icon (three angels at the table of Abraham) ---------- */
export const Wings: React.FC<{x: number; y: number; s: number; col?: string}> = ({x, y, s, col = '#C9A24A'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-1, 1].map((sd) => (
      <path key={sd} d={`M 0 -560 Q ${sd * 200} -660 ${sd * 260} -480 Q ${sd * 250} -300 ${sd * 160} -150 Q ${sd * 120} -300 0 -400 Z`} fill={col} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    ))}
    {[-1, 1].map((sd) => [0, 1, 2].map((k) => <path key={`${sd}${k}`} d={`M ${sd * 40} ${-470 + k * 60} Q ${sd * 150} ${-520 + k * 70} ${sd * 230} ${-430 + k * 70}`} stroke="#8A6A2A" strokeWidth={5} fill="none" />))}
  </g>
);
export const Chalice: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -50 -90 Q -46 -20 0 -14 Q 46 -20 50 -90 Z" fill="#E0BE4A" stroke={INK} strokeWidth={6} />
    <rect x={-8} y={-16} width={16} height={36} fill="#C9A24A" stroke={INK} strokeWidth={5} />
    <ellipse cx={0} cy={24} rx={36} ry={10} fill="#C9A24A" stroke={INK} strokeWidth={5} />
    <ellipse cx={0} cy={-88} rx={50} ry={10} fill="#7A1F1F" stroke={INK} strokeWidth={4} />
  </g>
);

/* ---------- cosmos ---------- */
export const Galaxy: React.FC<{x: number; y: number; s?: number; t: number; hold?: number}> = ({x, y, s = 1, t, hold = 0}) => {
  const pts: React.ReactNode[] = [];
  for (let i = 0; i < 520; i++) {
    const arm = i % 2;
    const r = 20 + (i / 520) * 560;
    const a = r * 0.012 + arm * Math.PI + t * 0.12 + (random(`gx${i}`) - 0.5) * 0.5;
    const px = x + Math.cos(a) * r * s, py = y + Math.sin(a) * r * s * 0.55;
    pts.push(<circle key={i} cx={px} cy={py} r={(2 + random(`gr${i}`) * 3.5) * s} fill={i % 7 ? '#E8EEFF' : '#FFE2A8'} opacity={0.6 + 0.4 * random(`go${i}`)} />);
  }
  // gold threads: the universe held together
  const threads = Array.from({length: 18}).map((_, i) => {
    const a = (i / 18) * Math.PI * 2 + t * 0.05;
    const r = 120 + random(`th${i}`) * 420;
    return <line key={`t${i}`} x1={x} y1={y} x2={x + Math.cos(a) * r * s} y2={y + Math.sin(a) * r * s * 0.55} stroke={GOLD_LIGHT} strokeWidth={4} opacity={0.75 * hold} />;
  });
  return <g><ellipse cx={x} cy={y} rx={480 * s} ry={260 * s} fill="#6A5AB0" opacity={0.18} /><ellipse cx={x} cy={y} rx={260 * s} ry={140 * s} fill="#B8A0E0" opacity={0.18} />{pts}<circle cx={x} cy={y} r={120 * s} fill="#FFF4CC" opacity={0.25} /><circle cx={x} cy={y} r={55 * s} fill="#FFF8E0" opacity={0.85} />{threads}</g>;
};

/* ---------- the Crucifixion (icon composition) ---------- */
/** Orthodox cross: title board, crossbeam, and the slanted footrest (raised on Christ's right = viewer's left). */
export const OrthodoxCross: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-26} y={-1290} width={52} height={1290} fill="#6A4426" stroke={INK} strokeWidth={8} />
    <rect x={-420} y={-822} width={840} height={48} fill="#6A4426" stroke={INK} strokeWidth={8} />
    <rect x={-110} y={-1240} width={220} height={56} fill="#EFE3C8" stroke={INK} strokeWidth={6} />
    <text x={0} y={-1200} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={700} fontSize={34} fill="#7A1F1F">ΙΣ · ΧΣ</text>
    <g transform="translate(0 -232) rotate(-16)"><rect x={-110} y={-18} width={220} height={36} fill="#6A4426" stroke={INK} strokeWidth={7} /></g>
    {[-1, 1].map((sd) => <line key={sd} x1={sd * 14} y1={-1270} x2={sd * 10} y2={0} stroke="#4A2E18" strokeWidth={4} opacity={0.6} />)}
  </g>
);
/** Golgotha at the darkened hour: dark red-brown sky, the walls of Jerusalem, the hill and its small cave. */
export const Golgotha: React.FC<{t: number; dark?: number; sun?: boolean}> = ({t, dark = 1, sun = false}) => {
  const id = uidOf();
  return (
    <g>
      <defs><linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={sun ? '#5A6A8A' : '#1E1418'} /><stop offset="0.6" stopColor={sun ? '#D9A86A' : '#5A2A1E'} /><stop offset="1" stopColor={sun ? '#E8C08A' : '#7A4A2A'} />
      </linearGradient></defs>
      <rect x={-200} y={-200} width={1480} height={2400} fill={`url(#${id}s)`} />
      {/* walls of Jerusalem */}
      <path d={`M -200 1420 L -200 1180 ${Array.from({length: 18}).map((_, i) => { const x = -200 + i * 90; return `L ${x} ${i % 4 === 0 ? 1100 : 1180} L ${x + 40} ${i % 4 === 0 ? 1100 : 1180} L ${x + 40} ${i % 4 === 0 ? 1100 : 1160} L ${x + 60} 1160 L ${x + 60} 1180`; }).join(' ')} L 1420 1180 L 1420 1420 Z`} fill={sun ? '#B89A72' : '#5A3E30'} stroke={INK} strokeWidth={4} opacity={0.85} />
      <path d="M 120 1180 L 120 1040 Q 180 990 240 1040 L 240 1180 Z M 860 1180 L 860 1060 Q 910 1020 960 1060 L 960 1180 Z" fill={sun ? '#A88A62' : '#4A3428'} stroke={INK} strokeWidth={4} />
      {/* the hill of Golgotha */}
      <path d="M -200 1700 Q 200 1360 540 1330 Q 880 1360 1280 1700 L 1280 2300 L -200 2300 Z" fill={sun ? '#9A8A6A' : '#4A3A2E'} stroke={INK} strokeWidth={6} />
      <path d="M 490 1560 Q 540 1500 590 1560 Z" fill="#14100C" />
      <rect x={-200} y={-200} width={1480} height={2400} fill="#000" opacity={0.15 * dark * (sun ? 0 : 1)} />
    </g>
  );
};

/* ---------- sun and tree (St. John of Damascus) ---------- */
export const Tree: React.FC<{x: number; y: number; s?: number; fall: number; t: number}> = ({x, y, s = 1, fall, t}) => {
  const sw = Math.sin(t * 0.9) * 1.5 * (1 - fall);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g transform={`rotate(${fall * 84 + sw} 0 0)`}>
        <path d="M -40 0 Q -30 -260 -36 -520 L 36 -520 Q 30 -260 40 0 Z" fill="#6A4A2E" stroke={INK} strokeWidth={7} />
        {[[-120, -620, 130], [0, -720, 160], [120, -620, 130], [-60, -540, 110], [70, -540, 110]].map(([cx, cy, r], i) => (
          <circle key={i} cx={cx} cy={cy} r={r} fill={i % 2 ? '#5E8A46' : '#6E9A52'} stroke={INK} strokeWidth={6} />
        ))}
        <path d="M -30 -200 Q 0 -190 30 -210 M -24 -360 Q 4 -350 26 -366" stroke="#4A3220" strokeWidth={4} fill="none" />
      </g>
      <ellipse cx={0} cy={4} rx={80} ry={14} fill="#000" opacity={0.2} />
      <path d="M -44 0 L -40 -30 L 40 -30 L 44 0 Z" fill="#7A5A3A" stroke={INK} strokeWidth={6} opacity={fall > 0.05 ? 1 : 0} />
      <ellipse cx={0} cy={-30} rx={40} ry={8} fill="#D9B88A" stroke={INK} strokeWidth={4} opacity={fall > 0.05 ? 1 : 0} />
    </g>
  );
};
/** An axe, pivoting at the end of its handle (hx, hy); angle in degrees. */
export const Axe: React.FC<{x: number; y: number; a: number; s?: number}> = ({x, y, a, s = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
    <rect x={-10} y={-360} width={22} height={380} rx={8} fill="#8A5A30" stroke={INK} strokeWidth={6} />
    <path d="M -10 -360 L -110 -390 Q -140 -330 -110 -270 L -10 -300 Z" fill="#9AA0A8" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M -108 -386 Q -134 -330 -108 -274" stroke="#E8ECF0" strokeWidth={5} fill="none" />
  </g>
);
export const SunBeam: React.FC<{x0: number; y0: number; x1: number; y1: number; w: number; o?: number}> = ({x0, y0, x1, y1, w, o = 1}) => {
  const id = uidOf();
  const ang = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(ang), ny = Math.cos(ang);
  return (
    <g opacity={o} style={{mixBlendMode: 'screen'}}>
      <defs><linearGradient id={`${id}b`} x1={x0} y1={y0} x2={x1} y2={y1} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#FFF8D8" stopOpacity={0.85} /><stop offset="1" stopColor={GOLD_LIGHT} stopOpacity={0.35} /></linearGradient></defs>
      <path d={`M ${x0 + nx * w * 0.3} ${y0 + ny * w * 0.3} L ${x1 + nx * w} ${y1 + ny * w} L ${x1 - nx * w} ${y1 - ny * w} L ${x0 - nx * w * 0.3} ${y0 - ny * w * 0.3} Z`} fill={`url(#${id}b)`} />
    </g>
  );
};

/* ---------- red-hot iron in the fire (united but never mixed) ---------- */
export const Forge: React.FC<{t: number; heat: number}> = ({t, heat}) => (
  <g>
    <rect x={-200} y={-200} width={1480} height={2400} fill="#140C08" />
    <path d="M 60 1500 L 1020 1500 L 960 1720 L 120 1720 Z" fill="#3A2A20" stroke={INK} strokeWidth={8} />
    {Array.from({length: 40}).map((_, i) => <circle key={i} cx={130 + random(`co${i}`) * 820} cy={1440 + random(`cp${i}`) * 70} r={20 + random(`cq${i}`) * 26} fill={i % 3 ? '#E0501A' : '#FFA03A'} opacity={0.7 + 0.3 * Math.sin(t * 6 + i)} stroke="#3A1A0A" strokeWidth={3} />)}
    {Array.from({length: 9}).map((_, i) => {
      const fx = 180 + i * 90, f = 1 + 0.25 * Math.sin(t * 9 + i * 1.7);
      return <path key={`f${i}`} d={`M ${fx - 40} 1450 Q ${fx - 30 + Math.sin(t * 7 + i) * 10} ${1450 - 160 * f} ${fx + Math.sin(t * 5 + i) * 14} ${1450 - 260 * f} Q ${fx + 30} ${1450 - 140 * f} ${fx + 40} 1450 Z`} fill={i % 2 ? '#FF8A2A' : '#FFC04A'} opacity={0.85} />;
    })}
    {/* the blade: grey iron turning red-gold with the fire's heat, still clearly a blade */}
    <g transform="translate(540 1330) rotate(-8)">
      <path d="M -420 -22 L 330 -22 L 400 0 L 330 22 L -420 22 Z" fill={heat > 0.5 ? '#FF9A3A' : '#8A8E94'} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M -420 -22 L 330 -22 L 400 0 L 330 22 L -420 22 Z" fill="#FFE08A" opacity={heat * 0.6} />
      <rect x={-560} y={-46} width={30} height={92} fill="#5A4A3A" stroke={INK} strokeWidth={6} />
      <rect x={-760} y={-16} width={200} height={32} rx={10} fill="#6A4A2E" stroke={INK} strokeWidth={6} />
    </g>
    <circle cx={540} cy={1400} r={700} fill="#FF8A2A" opacity={0.12 + 0.05 * Math.sin(t * 8)} style={{mixBlendMode: 'screen'}} />
  </g>
);

/* ---------- the tomb, Hades, the throne ---------- */
export const WrappedBody: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -300 -40 Q -330 0 -300 40 L 260 34 Q 320 0 260 -34 Z" fill="#F4EFE4" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    {[-220, -140, -60, 20, 100, 180].map((bx) => <path key={bx} d={`M ${bx} -38 Q ${bx + 14} 0 ${bx} 38`} stroke="#C9BFA8" strokeWidth={6} fill="none" />)}
    <ellipse cx={-300} cy={0} rx={44} ry={40} fill="#ECE4D2" stroke={INK} strokeWidth={6} />
  </g>
);
/** The Prepared Throne (Hetoimasia): an empty Byzantine throne with a cushion and the Gospel, radiant light; no figure. */
export const PreparedThrone: React.FC<{x: number; y: number; s?: number; t: number; glow?: number}> = ({x, y, s = 1, t, glow = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx={0} cy={-300} r={520 + 20 * Math.sin(t * 1.5)} fill={GOLD_LIGHT} opacity={0.22 * glow} style={{mixBlendMode: 'screen'}} />
    {Array.from({length: 16}).map((_, i) => {
      const a = (i / 16) * Math.PI * 2 + t * 0.1;
      return <path key={i} d={`M 0 -300 L ${Math.cos(a - 0.06) * 800} ${-300 + Math.sin(a - 0.06) * 800} L ${Math.cos(a + 0.06) * 800} ${-300 + Math.sin(a + 0.06) * 800} Z`} fill="#FFF4CC" opacity={0.12 * glow} />;
    })}
    <path d="M -230 -560 L -230 0 L 230 0 L 230 -560 Q 230 -640 0 -650 Q -230 -640 -230 -560 Z" fill="#D9B04A" stroke={INK} strokeWidth={9} />
    {[-160, 0, 160].map((cx) => <circle key={cx} cx={cx} cy={-560} r={22} fill="#9E2B22" stroke={INK} strokeWidth={5} />)}
    <rect x={-270} y={-260} width={540} height={70} rx={14} fill="#B8862E" stroke={INK} strokeWidth={8} />
    <path d="M -250 -260 Q 0 -330 250 -260 L 250 -230 Q 0 -280 -250 -230 Z" fill="#2F5A8A" stroke={INK} strokeWidth={6} />
    <g transform="translate(0 -320)"><rect x={-60} y={-80} width={120} height={160} rx={8} fill="#7A1F1A" stroke={INK} strokeWidth={6} /><rect x={-48} y={-68} width={96} height={136} rx={4} fill={C.gold} /><rect x={-8} y={-50} width={16} height={100} fill="#7A1F1A" /><rect x={-34} y={-20} width={68} height={14} fill="#7A1F1A" /></g>
    {[-210, 210].map((lx) => <rect key={lx} x={lx - 20} y={-190} width={40} height={190} fill="#B8862E" stroke={INK} strokeWidth={6} />)}
    <rect x={-300} y={0} width={600} height={50} rx={8} fill="#8A6A2A" stroke={INK} strokeWidth={8} />
  </g>
);

/** Hades as a dark maw of stone that closes (close 0..1) and then cracks open with gold light (crack 0..1). */
export const Maw: React.FC<{t: number; close: number; crack: number; seep?: number}> = ({t, close, crack, seep = 0}) => {
  const gap = (1 - close) * 520 + 10 + crack * 700;
  const jaw = (top: boolean) => {
    const sgn = top ? -1 : 1;
    const base = 960 + sgn * gap / 2;
    const teeth = Array.from({length: 9}).map((_, i) => { const x = -100 + i * 160; return `L ${x} ${base} L ${x + 80} ${base - sgn * (70 + (i % 3) * 30)} L ${x + 160} ${base}`; }).join(' ');
    return <path d={`M -200 ${top ? -400 : 2400} L -200 ${base} ${teeth} L 1280 ${base} L 1280 ${top ? -400 : 2400} Z`} fill="#3A3036" stroke="#7A6A70" strokeWidth={10} strokeLinejoin="round" />;
  };
  return (
    <g>
      <rect x={-200} y={-200} width={1480} height={2400} fill={crack > 0 ? '#FFE7A8' : '#0A0405'} />
      {crack <= 0 && <ellipse cx={540} cy={960} rx={600} ry={260 * (1 - close) + 30} fill="#5A1A14" opacity={0.7} />}
      {crack > 0 && <circle cx={540} cy={960} r={300 + crack * 900} fill="#FFF8E0" opacity={0.8} />}
      {jaw(true)}
      {jaw(false)}
      {seep > 0 && crack <= 0 && (
        // God inside: gold light leaks out along the seam of the closed jaws, growing until they burst
        <g style={{mixBlendMode: 'screen'}}>
          <defs><radialGradient id="mawSeep"><stop offset="0" stopColor="#FFF4CC" stopOpacity={0.9} /><stop offset="0.5" stopColor={GOLD_LIGHT} stopOpacity={0.35} /><stop offset="1" stopColor={GOLD_LIGHT} stopOpacity={0} /></radialGradient></defs>
          <ellipse cx={540} cy={960} rx={260 + 560 * seep} ry={50 + 90 * seep} fill="url(#mawSeep)" opacity={seep} />
          <path d={`M -200 960 ${Array.from({length: 9}).map((_, i) => { const x = -100 + i * 160; return `L ${x} 960 L ${x + 80} ${960 - (i % 2 ? 1 : -1) * 22} L ${x + 160} 960`; }).join(' ')} L 1280 960`} fill="none" stroke="#FFF4CC" strokeWidth={4 + 8 * seep} opacity={seep} strokeLinejoin="round" />
        </g>
      )}
      {seep > 0 && crack <= 0 && Array.from({length: 9}).map((_, i) => <circle key={`sp${i}`} cx={-20 + i * 160} cy={960} r={14 + 10 * seep * (0.6 + 0.4 * Math.sin(t * 9 + i))} fill="#FFE7A8" opacity={seep} style={{mixBlendMode: 'screen'}} />)}
      {crack > 0 && Array.from({length: 10}).map((_, i) => {
        const a = (i / 10) * Math.PI * 2;
        const L = crack * 1200;
        return <path key={i} d={`M 540 960 L ${540 + Math.cos(a) * L * 0.4 + Math.sin(i) * 40} ${960 + Math.sin(a) * L * 0.4} L ${540 + Math.cos(a + 0.05) * L} ${960 + Math.sin(a + 0.05) * L}`} stroke="#FFE08A" strokeWidth={14 - i % 3 * 3} fill="none" strokeLinecap="round" />;
      })}
      <LightRays x={540} y={960} opacity={crack} t={t} color="#FFF1C2" spread={1.6} />
    </g>
  );
};
