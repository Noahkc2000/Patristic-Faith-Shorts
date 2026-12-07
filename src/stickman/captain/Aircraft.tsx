/* BA Flight 5390 — the aircraft and its parts, drawn to REAL proportions (WORLD_PHYSICS §1, physics.ts SIZE.bac111_500):
   BAC One-Eleven Series 500: 32.61 m long, 28.5 m span, 7.47 m tall, fuselage ≈ 3.4 m wide; T-tail; two Rolls-Royce Spey
   engines on the REAR fuselage; low swept wing; five-abreast cabin. Livery: British Airways 1984–97 "Landor" scheme —
   pearl-grey upper fuselage, midnight-blue belly, a thin red stripe between, dark-blue "BRITISH AIRWAYS" titles, a
   midnight-blue fin with a quartered flag patch. Every exterior shot flies RIGHT→LEFT (nose left) so screen direction stays
   the same from the first shot to the landing; the CAPTAIN's (left) seat is on the side we see. */
import React from 'react';
import {INK} from '../Stick';

export const GREY = '#C9CED6', GREY_D = '#9EA5AF', BLUE = '#1E2B4F', RED = '#C8102E', GLASS = '#2E4560';

/** side view, nose LEFT (dir -1) or RIGHT (dir 1). Origin = main-gear tyre contact point. k = px per metre.
    pitch (deg, nose-up +), gear 0..1 (1 down), blown = the captain's windscreen missing. */
export const OneEleven: React.FC<{k: number; dir?: 1 | -1; pitch?: number; gear?: number; t?: number; titles?: boolean; id: string; blown?: boolean}> = ({k, dir = -1, pitch = 0, gear = 1, t = 0, titles = true, id, blown = false}) => {
  // metres: x from the tail (0) to the nose (32.6); y up from the fuselage centreline; ground at −2.6 with gear down
  const P = (xm: number, ym: number) => `${(((xm - 16) * k) * (dir === 1 ? 1 : -1)).toFixed(1)},${(-(ym + 2.6) * k).toFixed(1)}`;
  const fus = `M ${P(0.2, 0.75)} C ${P(1.5, 1.4)} ${P(3, 1.7)} ${P(5, 1.7)} L ${P(27.6, 1.7)} Q ${P(29.0, 1.7)} ${P(29.6, 1.42)} L ${P(30.7, 0.55)} Q ${P(32.6, 0.1)} ${P(32.6, -0.45)} Q ${P(32.5, -1.25)} ${P(31.0, -1.55)} L ${P(9, -1.7)} Q ${P(4, -1.6)} ${P(0.2, 0.45)} Z`;
  const fin = `M ${P(8.2, 1.6)} L ${P(4.6, 4.75)} L ${P(1.1, 4.75)} L ${P(0.8, 1.2)} Z`;
  const stab = `M ${P(5.4, 4.86)} Q ${P(3, 5.12)} ${P(-0.3, 4.98)} L ${P(-0.3, 4.82)} Q ${P(3, 4.66)} ${P(5.4, 4.86)} Z`;
  const wing = `M ${P(20.2, -1.15)} L ${P(13.6, -1.2)} L ${P(9.6, -1.5)} L ${P(10.4, -1.68)} L ${P(19.4, -1.58)} Z`;
  const sw = Math.max(1.5, k * 0.045);
  const g = Math.max(0, Math.min(1, gear));
  const wheel = (xm: number, r: number, strut: number) => {
    const up = (1 - g) * (strut + r); // retracts straight up into the belly
    return (
      <g opacity={g > 0.02 ? 1 : 0}>
        <path d={`M ${P(xm, -1.45)} L ${P(xm, -2.6 + r - 0.02 + up)}`} stroke="#5A5F68" strokeWidth={Math.max(2, k * 0.12)} />
        <circle cx={Number(P(xm, 0).split(',')[0])} cy={-(-2.6 + r + up + 2.6) * k} r={r * k} fill="#1A1A1E" stroke={INK} strokeWidth={sw} />
        <circle cx={Number(P(xm, 0).split(',')[0])} cy={-(-2.6 + r + up + 2.6) * k} r={r * k * 0.45} fill="#7A7F88" />
      </g>
    );
  };
  const winX = Array.from({length: 33}, (_, i) => 9.6 + i * 0.52);
  const nx = (xm: number) => Number(P(xm, 0).split(',')[0]);
  const ny = (ym: number) => -(ym + 2.6) * k;
  return (
    <g transform={`rotate(${-pitch * dir})`}>
      <defs>
        <clipPath id={`${id}fc`}><path d={fus} /></clipPath>
        <linearGradient id={`${id}fg`} x1="0" y1={ny(1.7)} x2="0" y2={ny(-1.7)} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#E4E8EE" />
          <stop offset="0.45" stopColor={GREY} />
          <stop offset="0.5" stopColor={BLUE} />
          <stop offset="1" stopColor="#141D38" />
        </linearGradient>
      </defs>
      {/* far wing tip peeks under the belly */}
      <path d={wing} fill={GREY_D} stroke={INK} strokeWidth={sw} strokeLinejoin="round" transform={`translate(${dir * -k * 0.6} ${-k * 0.12})`} opacity={0.75} />
      {wheel(16, 0.42, 0.7)}
      {wheel(29.2, 0.3, 0.6)}
      <path d={fin} fill={BLUE} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
      {/* quartered flag patch on the fin (simplified, no coat of arms) */}
      <g clipPath={`url(#${id}fn)`}>
        <clipPath id={`${id}fn`}><path d={fin} /></clipPath>
        <path d={`M ${P(4.6, 4.75)} L ${P(1.1, 4.75)} L ${P(1.0, 3.2)} L ${P(5.9, 3.2)} Z`} fill={RED} opacity={0.9} />
        <path d={`M ${P(3.0, 4.75)} L ${P(3.4, 3.2)}`} stroke={GREY} strokeWidth={k * 0.22} />
        <path d={`M ${P(1.0, 3.95)} L ${P(5.3, 3.95)}`} stroke={GREY} strokeWidth={k * 0.18} />
      </g>
      <path d={stab} fill={GREY_D} stroke={INK} strokeWidth={sw} />
      <path d={fus} fill={`url(#${id}fg)`} stroke={INK} strokeWidth={sw * 1.2} strokeLinejoin="round" />
      <g clipPath={`url(#${id}fc)`}>
        <path d={`M ${P(-1, -0.2)} L ${P(34, -0.2)}`} stroke={RED} strokeWidth={k * 0.09} />
        <path d={`M ${P(-1, 1.55)} L ${P(34, 1.55)}`} stroke="#FFFFFF" strokeWidth={k * 0.12} opacity={0.35} />
        {winX.map((x) => <rect key={x} x={nx(x) - k * 0.13} y={ny(0.68)} width={k * 0.26} height={k * 0.36} rx={k * 0.1} fill={GLASS} />)}
        {/* front passenger door */}
        <rect x={Math.min(nx(27.0), nx(27.9))} y={ny(1.38)} width={Math.abs(nx(27.9) - nx(27.0))} height={k * 2.35} rx={k * 0.12} fill="none" stroke={GREY_D} strokeWidth={sw} />
        {/* flight-deck side windows */}
        <path d={`M ${P(28.5, 0.62)} L ${P(28.6, 1.25)} L ${P(29.35, 1.3)} L ${P(29.4, 0.6)} Z M ${P(29.55, 0.6)} L ${P(29.55, 1.3)} L ${P(30.15, 1.08)} L ${P(30.35, 0.6)} Z`} fill={GLASS} stroke={INK} strokeWidth={sw * 0.7} />
        {/* the windscreen (front, raked) */}
        <path d={`M ${P(29.62, 1.4)} L ${P(30.66, 0.58)} L ${P(30.4, 0.52)} L ${P(29.5, 1.32)} Z`} fill={blown ? '#0B0F18' : GLASS} stroke={INK} strokeWidth={sw * 0.7} />
      </g>
      {/* engine nacelle on the rear fuselage + pylon */}
      <path d={`M ${P(8.6, 1.0)} L ${P(10.6, 1.0)} L ${P(10.2, 1.6)} L ${P(8.8, 1.6)} Z`} fill={GREY_D} />
      <path d={`M ${P(6.5, 1.65)} Q ${P(6.2, 1.15)} ${P(6.5, 0.65)} L ${P(11.4, 0.55)} Q ${P(11.7, 1.15)} ${P(11.4, 1.75)} Z`} fill="#D5D9DF" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
      <path d={`M ${P(11.4, 1.75)} Q ${P(11.75, 1.15)} ${P(11.4, 0.55)}`} stroke="#22262E" strokeWidth={k * 0.14} fill="none" />
      <path d={`M ${P(6.5, 1.65)} Q ${P(6.2, 1.15)} ${P(6.5, 0.65)}`} stroke="#5A5F68" strokeWidth={k * 0.1} fill="none" />
      <path d={wing} fill="#D5D9DF" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
      {titles && k > 12 && (
        <text x={(nx(14) + nx(25)) / 2} y={ny(1.03)} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={k * 0.62} letterSpacing={k * 0.08} fill={BLUE}>BRITISH AIRWAYS</text>
      )}
      {/* red anti-collision beacon (flashes ~1 Hz) */}
      <circle cx={nx(17)} cy={ny(-1.72)} r={Math.max(2, k * 0.12)} fill={RED} opacity={Math.sin(t * Math.PI * 2) > 0.6 ? 1 : 0.25} />
    </g>
  );
};

/** The view used for the cockpit beats: standing OUTSIDE in front of the nose, looking in through the windscreen.
    The captain's (left) seat appears on the VIEWER'S RIGHT; the first officer on the viewer's left.
    Layers: children = everything inside (rear wall, door, people) → this skin with window holes → glass. */
export const WIN = {
  L: [[150, 640], [524, 600], [524, 1250], [196, 1272]] as [number, number][],
  R: [[556, 600], [930, 640], [884, 1272], [556, 1250]] as [number, number][],
  SL: [[24, 700], [132, 648], [178, 1268], [56, 1238]] as [number, number][],
  SR: [[948, 648], [1056, 700], [1024, 1238], [902, 1268]] as [number, number][],
};
const poly = (p: [number, number][]) => `M ${p.map((q) => q.join(' ')).join(' L ')} Z`;

export const CockpitInterior: React.FC<{t: number; door?: number; fog?: number}> = ({t, door = 0.6, fog = 0}) => (
  <g>
    <rect x={-100} y={300} width={1280} height={1400} fill="#3B4250" />
    {/* rear bulkhead + overhead panels + the flight-deck door (open = warm cabin light) */}
    <rect x={-100} y={300} width={1280} height={330} fill="#2C323D" />
    {Array.from({length: 9}, (_, i) => <rect key={i} x={120 + i * 96} y={360} width={70} height={36} rx={4} fill="#1E232B" stroke="#4A5260" strokeWidth={2} />)}
    {Array.from({length: 14}, (_, i) => <circle key={i} cx={140 + i * 62} cy={430 + (i % 2) * 26} r={7} fill={i % 5 === 0 ? '#E8B84A' : '#9AA3B0'} opacity={0.85} />)}
    <rect x={430} y={560} width={220} height={600} fill="#F3D9A8" opacity={door} />
    <rect x={430} y={560} width={220} height={600} fill="none" stroke="#1A1E26" strokeWidth={8} />
    <rect x={432} y={560} width={60} height={600} fill="#4A5260" opacity={1 - door * 0.6} />
    {/* seats: high backs with headrests */}
    {[300, 780].map((x) => (
      <g key={x}>
        <rect x={x - 120} y={820} width={240} height={520} rx={40} fill="#2A2F38" stroke="#14171C" strokeWidth={6} />
        <rect x={x - 80} y={790} width={160} height={90} rx={26} fill="#30363F" stroke="#14171C" strokeWidth={5} />
      </g>
    ))}
    {fog > 0 && <rect x={-100} y={300} width={1280} height={1400} fill="#EEF2F6" opacity={fog} />}
    <g opacity={0.25 + 0.05 * Math.sin(t * 2)}><rect x={-100} y={300} width={1280} height={1400} fill="url(#ckVig)" /></g>
    <defs>
      <radialGradient id="ckVig" cx="0.5" cy="0.55" r="0.6"><stop offset="0.5" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.8} /></radialGradient>
    </defs>
  </g>
);

/** The nose skin with window openings + the glare shield. blownR = the captain's pane (viewer's right) gone. */
export const CockpitSkin: React.FC<{t: number; blownR?: number; sun?: number}> = ({t, blownR = 0, sun = 0.6}) => {
  const holes = [WIN.L, WIN.R, WIN.SL, WIN.SR].map(poly).join(' ');
  return (
    <g>
      {/* glare shield across the bottom of the panes (instruments face the pilots, away from us) */}
      <path d="M 60 1236 Q 540 1206 1020 1236 L 1040 1330 L 40 1330 Z" fill="#1C1F25" />
      <path d={`M -120 -60 H 1200 V 2000 H -120 Z ${holes}`} fill="url(#skinG)" fillRule="evenodd" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <defs>
        <linearGradient id="skinG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#B8BEC7" />
          <stop offset="0.35" stopColor="#D3D8DF" />
          <stop offset="0.72" stopColor={GREY} />
          <stop offset="0.75" stopColor={RED} />
          <stop offset="0.765" stopColor={BLUE} />
          <stop offset="1" stopColor="#121A33" />
        </linearGradient>
      </defs>
      {/* frame rivets + the centre post */}
      {[WIN.L, WIN.R, WIN.SL, WIN.SR].map((p, i) => <path key={i} d={poly(p)} fill="none" stroke="#7E8692" strokeWidth={14} strokeLinejoin="round" opacity={0.8} />)}
      <rect x={524} y={590} width={32} height={680} fill="#A9B0BA" stroke={INK} strokeWidth={5} />
      {/* glass: tint + sky reflection streaks (none where the pane is gone) */}
      {[WIN.L, WIN.SL, WIN.SR].map((p, i) => (
        <g key={i}>
          <path d={poly(p)} fill="#9CC4E4" opacity={0.12} />
          <path d={poly(p)} fill="url(#glint)" opacity={sun} />
        </g>
      ))}
      {blownR < 1 && <g opacity={1 - blownR}><path d={poly(WIN.R)} fill="#9CC4E4" opacity={0.12} /><path d={poly(WIN.R)} fill="url(#glint)" opacity={sun} /></g>}
      {blownR > 0 && WIN.R.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={6} fill="#5A616C" />)}
      <defs>
        <linearGradient id="glint" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0.25" stopColor="#FFFFFF" stopOpacity={0} />
          <stop offset="0.32" stopColor="#FFFFFF" stopOpacity={0.35} />
          <stop offset="0.36" stopColor="#FFFFFF" stopOpacity={0} />
          <stop offset="0.55" stopColor="#FFFFFF" stopOpacity={0} />
          <stop offset="0.58" stopColor="#FFFFFF" stopOpacity={0.18} />
          <stop offset="0.6" stopColor="#FFFFFF" stopOpacity={0} />
        </linearGradient>
      </defs>
      {/* wiper arms parked at the bottom of each front pane */}
      <path d="M 210 1262 L 470 1232 M 870 1262 L 610 1232" stroke="#24282F" strokeWidth={9} strokeLinecap="round" />
      <circle cx={540} cy={1500} r={10} fill="#8A929E" opacity={0.6 + 0.4 * Math.sin(t * 6)} />
    </g>
  );
};

/** a sheet of paper / chart fluttering on a straight-ish path (blown OUT through a hole: toward the camera + up) */
export const Paper: React.FC<{t: number; t0: number; x: number; y: number; vx: number; vy: number; spin?: number; s?: number}> = ({t, t0, x, y, vx, vy, spin = 720, s = 1}) => {
  const a = t - t0;
  if (a < 0 || a > 1.2) return null;
  const grow = 1 + a * 2.2; // coming toward the lens
  return (
    <g transform={`translate(${x + vx * a} ${y + vy * a}) rotate(${spin * a}) scale(${s * grow} ${s * grow * (0.4 + 0.6 * Math.abs(Math.cos(a * 9)))})`}>
      <rect x={-34} y={-44} width={68} height={88} fill="#F6F4EE" stroke={INK} strokeWidth={3} />
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M -24 ${-28 + i * 16} h 48`} stroke="#9AA0AA" strokeWidth={3} />)}
    </g>
  );
};

/** control column with a ram's-horn yoke, seen from the side (for the "knees catch on the controls" insert) */
export const ControlColumn: React.FC<{x: number; y: number; s?: number; shake?: number}> = ({x, y, s = 1, shake = 0}) => (
  <g transform={`translate(${x} ${y + shake}) scale(${s})`}>
    <rect x={-22} y={-40} width={44} height={560} rx={14} fill="#2A2E36" stroke={INK} strokeWidth={6} />
    <path d="M -150 -110 Q -170 -40 -110 -30 L 110 -30 Q 170 -40 150 -110" fill="none" stroke="#1E2128" strokeWidth={34} strokeLinecap="round" />
    <path d="M -150 -110 Q -170 -40 -110 -30 L 110 -30 Q 170 -40 150 -110" fill="none" stroke="#3A404A" strokeWidth={14} strokeLinecap="round" />
    <rect x={-40} y={-56} width={80} height={44} rx={8} fill="#3A404A" stroke={INK} strokeWidth={5} />
  </g>
);

/** simplified bolt, side view (head up). d = shank diameter px, len px */
/** A211-series windscreen bolt (v3, drawn from the real part): 100° COUNTERSUNK head with a CROSS RECESS, a short plain
 *  shank, then 10-32 / 8-32 UNF thread to a chamfered tip. Side view with the head's top face tipped a little toward us.
 *  (x, y) = centre of the head's top face; d = shank diameter px; len = total length under the head px. */
export const Bolt: React.FC<{x: number; y: number; d: number; len: number; col?: string; threads?: boolean; sw?: number}> = ({x, y, d, len, col = '#B8BEC6', threads = true, sw = 4}) => {
  const r = d / 2, hh = d * 0.62, plain = hh + len * 0.28, tip = len, pitch = Math.max(4, d * 0.34);
  const dark = '#6E747C', hi = '#EEF1F5';
  // thread outline: crests at ±r, roots at ±0.8r
  const side = (sg: 1 | -1) => {
    const pts: string[] = [`${sg * r} ${plain}`];
    for (let yy = plain; yy < tip - pitch; yy += pitch) pts.push(`${sg * r * 0.8} ${yy + pitch / 2}`, `${sg * r} ${yy + pitch}`);
    pts.push(`${sg * r * 0.7} ${tip}`);
    return pts;
  };
  const L = side(-1), R = side(1).reverse();
  const body = threads
    ? `M ${-r} ${hh} L ${L.join(' L ')} L ${R.join(' L ')} L ${r} ${hh} Z`
    : `M ${-r} ${hh} L ${-r} ${tip - r * 0.3} L ${-r * 0.7} ${tip} L ${r * 0.7} ${tip} L ${r} ${tip - r * 0.3} L ${r} ${hh} Z`;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={body} fill={col} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
      {threads && Array.from({length: Math.floor((tip - plain) / pitch)}, (_, i) => (
        <path key={i} d={`M ${-r * 0.85} ${plain + i * pitch + pitch * 0.2} L ${r * 0.85} ${plain + i * pitch + pitch * 0.75}`} stroke={dark} strokeWidth={Math.max(1.2, sw * 0.5)} />
      ))}
      <rect x={-r * 0.62} y={hh + 2} width={r * 0.38} height={tip - hh - 6} fill={hi} opacity={0.45} />
      <rect x={r * 0.45} y={hh + 2} width={r * 0.4} height={tip - hh - 6} fill={dark} opacity={0.35} />
      {/* countersunk cone */}
      <path d={`M ${-d} 0 L ${d} 0 L ${r} ${hh} L ${-r} ${hh} Z`} fill={col} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
      <path d={`M ${-d * 0.7} ${hh * 0.25} L ${-r * 0.9} ${hh * 0.85}`} stroke={hi} strokeWidth={Math.max(1.5, sw * 0.6)} opacity={0.7} />
      {/* the top face, tipped toward us, with the cross recess */}
      <ellipse cx={0} cy={0} rx={d} ry={d * 0.26} fill={shadeHex(col)} stroke={INK} strokeWidth={sw * 0.8} />
      <path d={`M ${-d * 0.42} 0 L ${d * 0.42} 0 M 0 ${-d * 0.13} L 0 ${d * 0.13}`} stroke={INK} strokeWidth={Math.max(1.5, d * 0.12)} strokeLinecap="round" />
    </g>
  );
};
/** the same bolt seen from straight above (as fitted, flush in the frame): countersunk disc + cross recess */
export const BoltHead: React.FC<{x: number; y: number; r: number; col?: string; sw?: number}> = ({x, y, r, col = '#C9CFD6', sw = 3}) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill={col} stroke={INK} strokeWidth={sw} />
    <circle r={r * 0.72} fill="none" stroke="#FFFFFF" strokeWidth={Math.max(1, r * 0.1)} opacity={0.5} />
    <path d={`M ${-r * 0.5} 0 H ${r * 0.5} M 0 ${-r * 0.5} V ${r * 0.5}`} stroke={INK} strokeWidth={Math.max(1.5, r * 0.2)} strokeLinecap="round" />
  </g>
);
const shadeHex = (c: string) => {
  const n = parseInt(c.slice(1), 16);
  const f = (v: number) => Math.min(255, Math.round(v * 1.08 + 10));
  return `rgb(${f((n >> 16) & 255)} ${f((n >> 8) & 255)} ${f(n & 255)})`;
};
