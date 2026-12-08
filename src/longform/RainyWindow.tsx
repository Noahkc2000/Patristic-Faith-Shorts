// "The Man" (long-form story, not a channel Short): a rainy suburban street at night seen through Jack's bedroom window.
// A SEAMLESS loop: every moving thing repeats with a period that divides RAIN_LOOP_S, so the clip can be repeated
// end-to-end under a 30-minute narration without a visible jump.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {rnd} from '../fx/noise';

export const RAIN_LOOP_S = 20;
const FPS = 30;
const W = 1920, H = 1080, L = RAIN_LOOP_S;
const GX0 = 250, GX1 = 1670, GY0 = 70, GY1 = 925; // glass opening
const RAIL0 = 480, RAIL1 = 506;                    // meeting rail between the two sashes
const LAMP = {x: 1300, y: 262};
const TAU = Math.PI * 2;

const pick = (s: string, a: number, b: number) => a + rnd(s) * (b - a);
const ipick = (s: string, a: number, b: number) => Math.floor(pick(s, a, b + 0.999));
/** how much of the streetlight reaches a point on the glass (0..1) */
const lampLight = (x: number, y: number) => {
  const dx = (x - LAMP.x) / 380, dy = (y - (LAMP.y + 220)) / 460;
  return Math.exp(-(dx * dx + dy * dy));
};

// ---------- outside (drawn soft: the camera focuses on the glass) ----------
const Palm: React.FC<{x: number; top: number; t: number; seed: string}> = ({x, top, t, seed}) => {
  const sway = 1.6 * Math.sin(TAU * t / (L / 2) + pick(seed, 0, 6));
  const cx = x + 18, cy = top;
  return (
    <g>
      <path d={`M${x} 610 Q${x + 4} ${(610 + top) / 2} ${cx} ${cy}`} stroke="#05070b" strokeWidth={10} fill="none" />
      <g transform={`rotate(${sway} ${cx} ${cy})`}>
        {Array.from({length: 10}, (_, i) => {
          const a = (i / 10) * TAU + 0.3, len = pick(`${seed}f${i}`, 90, 135);
          const ex = cx + Math.cos(a) * len, ey = cy + Math.abs(Math.sin(a)) * len * 0.35 + 45;
          const mx = cx + Math.cos(a) * len * 0.55, my = cy + Math.sin(a) * len * 0.25 - 18;
          return <path key={i} d={`M${cx} ${cy} Q${mx} ${my} ${ex} ${ey}`} stroke="#05070b" strokeWidth={7} fill="none" strokeLinecap="round" />;
        })}
      </g>
    </g>
  );
};

const House: React.FC<{x0: number; x1: number; wall: number; peak: number; wins: Array<[number, number, number, number, string?, number?]>}> = ({x0, x1, wall, peak, wins}) => (
  <g>
    <polygon points={`${x0 - 18},${wall} ${(x0 + x1) / 2},${peak} ${x1 + 18},${wall}`} fill="#0e131c" />
    <rect x={x0} y={wall} width={x1 - x0} height={612 - wall} fill="#1b2231" />
    {wins.map(([x, y, w, h, col, o], i) => <rect key={i} x={x} y={y} width={w} height={h} fill={col ?? '#0a0d13'} opacity={o ?? 1} />)}
  </g>
);

export const Outside: React.FC<{t: number; suv?: boolean}> = ({t, suv = true}) => {
  const tv = 0.18 + 0.08 * Math.sin(TAU * 7 * t / L) + 0.05 * Math.sin(TAU * 13 * t / L + 1);
  const drift = 12 * Math.sin(TAU * t / L);
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0c1324" /><stop offset="0.5" stopColor="#1c2639" /><stop offset="0.8" stopColor="#352f2b" /><stop offset="1" stopColor="#40352a" />
        </linearGradient>
        <linearGradient id="road" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0d1117" /><stop offset="1" stopColor="#151b23" /></linearGradient>
        <radialGradient id="glow"><stop offset="0" stopColor="#ffb35c" stopOpacity="0.55" /><stop offset="0.35" stopColor="#ff9f45" stopOpacity="0.18" /><stop offset="1" stopColor="#ff9f45" stopOpacity="0" /></radialGradient>
        <linearGradient id="cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffbf73" stopOpacity="0.20" /><stop offset="1" stopColor="#ffbf73" stopOpacity="0.04" /></linearGradient>
        <linearGradient id="refl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffb867" stopOpacity="0.45" /><stop offset="1" stopColor="#ffb867" stopOpacity="0" /></linearGradient>
        <radialGradient id="pool"><stop offset="0" stopColor="#ffb35c" stopOpacity="0.35" /><stop offset="1" stopColor="#ffb35c" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#sky)" />
      {[[380, 150, 300, 40], [980, 110, 380, 50], [1560, 170, 320, 45], [700, 260, 260, 30]].map(([x, y, rx, ry], i) =>
        <ellipse key={i} cx={x + drift * (i % 2 ? -1 : 1)} cy={y} rx={rx} ry={ry} fill="#2a3346" opacity={0.5} />)}
      {/* houses across the street */}
      <House x0={40} x1={590} wall={385} peak={300} wins={[[90, 410, 70, 50], [230, 410, 70, 50], [380, 410, 70, 50, '#e3a457', 0.85], [490, 410, 70, 50], [350, 520, 70, 55, '#d99a50', 0.5], [450, 505, 125, 107, '#0e131c']]} />
      <House x0={660} x1={1060} wall={470} peak={412} wins={[[700, 505, 70, 50], [830, 520, 40, 92, '#0a0d13'], [905, 505, 120, 50], [843, 498, 14, 14, '#ffd59a', 0.95]]} />
      <House x0={1470} x1={1960} wall={372} peak={292} wins={[[1520, 400, 70, 52], [1660, 400, 70, 52], [1820, 400, 70, 52], [1540, 515, 110, 62, '#6f8fd0', tv], [1720, 505, 200, 107, '#0e131c']]} />
      <circle cx={850} cy={505} r={40} fill="url(#glow)" opacity={0.5} />
      <Palm x={620} top={150} t={t} seed="p1" />
      <Palm x={1150} top={205} t={t} seed="p2" />
      {/* lawns, sidewalk, curb, wet street */}
      <rect x={0} y={606} width={W} height={36} fill="#0a110d" />
      <rect x={0} y={640} width={W} height={16} fill="#171c23" />
      <rect x={0} y={655} width={W} height={8} fill="#20262e" />
      <rect x={0} y={662} width={W} height={H - 662} fill="url(#road)" />
      {/* the streetlight */}
      <path d={`M1365 652 L1365 300 Q1365 255 1320 258 L${LAMP.x} ${LAMP.y}`} stroke="#0a0d12" strokeWidth={9} fill="none" />
      <polygon points={`${LAMP.x - 16},${LAMP.y + 8} ${LAMP.x + 16},${LAMP.y + 8} 1560,662 1040,662`} fill="url(#cone)" />
      <ellipse cx={LAMP.x} cy={656} rx={330} ry={34} fill="url(#pool)" />
      {/* a dark SUV parked at the far curb */}
      {suv && <g>
        <path d="M1012 662 L1012 616 Q1014 606 1030 604 L1062 602 L1092 560 Q1098 553 1110 553 L1214 553 Q1226 553 1230 566 L1238 604 L1250 608 Q1256 612 1256 622 L1256 662 Z" fill="#05070a" />
        <path d="M1100 600 L1124 564 L1164 564 L1164 600 Z M1172 600 L1172 564 L1214 564 L1224 600 Z" fill="#111722" />
        <path d="M1110 553 L1214 553" stroke="#ffb867" strokeWidth={2.5} opacity={0.55} />
        <path d="M1062 602 L1238 604" stroke="#ffb867" strokeWidth={1.5} opacity={0.25} />
        <circle cx={1062} cy={662} r={21} fill="#030405" /><circle cx={1206} cy={662} r={21} fill="#030405" />
        <rect x={1248} y={616} width={6} height={14} fill="#5a1414" opacity={0.35} />
      </g>}
      {/* wet-road reflections of the lamp and the lit windows */}
      <rect x={LAMP.x - 34} y={670} width={68} height={300} fill="url(#refl)" />
      {Array.from({length: 9}, (_, i) => {
        const y = 690 + i * 30, w = 50 + 20 * Math.sin(TAU * (i + 1) * t / L + i);
        return <rect key={i} x={LAMP.x - w / 2} y={y} width={w} height={3} fill="#ffc27a" opacity={0.18 * (1 - i / 9)} />;
      })}
      <rect x={250} y={672} width={40} height={140} fill="url(#refl)" opacity={0.35} />
      <rect x={1580} y={672} width={60} height={110} fill="#6f8fd0" opacity={tv * 0.35} />
      <circle cx={LAMP.x} cy={LAMP.y + 8} r={300} fill="url(#glow)" />
      <ellipse cx={LAMP.x} cy={LAMP.y + 10} rx={20} ry={9} fill="#fff1d6" />
    </svg>
  );
};

// ---------- rain falling outside (a little softer than the glass) ----------
export const OutsideRain: React.FC<{t: number}> = ({t}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    {Array.from({length: 360}, (_, i) => {
      const s = `r${i}`, k = ipick(`${s}k`, 9, 15), per = L / k;
      const x0 = pick(`${s}x`, GX0 - 80, GX1 + 120), near = rnd(`${s}n`);
      const len = 30 + near * 60, ph = rnd(`${s}p`);
      const y = ((t / per + ph) % 1) * (GY1 - GY0 + 260) + GY0 - 130;
      const x = x0 - (y - GY0) * 0.12;
      const ll = lampLight(x, y);
      const o = 0.05 + 0.08 * near + 0.6 * ll;
      return <line key={i} x1={x} y1={y} x2={x - len * 0.12} y2={y + len} stroke={ll > 0.25 ? '#ffd7a6' : '#c9d3df'} strokeWidth={0.8 + near * 1.2} opacity={o} strokeLinecap="round" />;
    })}
  </svg>
);

// ---------- water on the glass (sharp, in focus) ----------
const drops = Array.from({length: 950}, (_, i) => {
  const s = `d${i}`;
  return {x: pick(`${s}x`, GX0, GX1), y: pick(`${s}y`, GY0, GY1), r: 1.4 + Math.pow(rnd(`${s}r`), 2.5) * 7};
}).filter((d) => d.y < RAIL0 - 4 || d.y > RAIL1 + 4);

const runners = Array.from({length: 18}, (_, i) => {
  const s = `run${i}`, top = rnd(`${s}s`) < 0.5;
  return {x0: pick(`${s}x`, GX0 + 30, GX1 - 30), per: L / ipick(`${s}k`, 1, 3), ph: rnd(`${s}p`), r: pick(`${s}r`, 4.5, 8),
    ya: top ? GY0 - 20 : RAIL1 - 4, yb: top ? RAIL0 + 2 : GY1 + 20, w1: pick(`${s}a`, 0, 6), w2: pick(`${s}b`, 0, 6)};
});

export const Glass: React.FC<{t: number}> = ({t}) => (
  <svg width={W} height={H} style={{position: 'absolute'}}>
    <defs>
      <linearGradient id="fog" x1="0" y1="0" x2="0" y2="1"><stop offset="0.7" stopColor="#b8c4d2" stopOpacity="0" /><stop offset="1" stopColor="#b8c4d2" stopOpacity="0.07" /></linearGradient>
    </defs>
    <rect x={GX0} y={GY0} width={GX1 - GX0} height={GY1 - GY0} fill="#16202e" opacity={0.18} />
    <rect x={GX0} y={GY0} width={GX1 - GX0} height={GY1 - GY0} fill="url(#fog)" />
    {drops.map((d, i) => {
      const ll = lampLight(d.x, d.y);
      return (
        <g key={i}>
          <circle cx={d.x} cy={d.y} r={d.r} fill="#000" opacity={0.3} />
          <circle cx={d.x - d.r * 0.12} cy={d.y + d.r * 0.28} r={d.r * 0.55} fill={ll > 0.2 ? '#ffcf8f' : '#9fb3cc'} opacity={0.16 + 0.6 * ll} />
          <circle cx={d.x + d.r * 0.35} cy={d.y - d.r * 0.38} r={Math.max(0.5, d.r * 0.2)} fill="#fff" opacity={0.28} />
        </g>
      );
    })}
    {runners.map((rn, i) => {
      const p = (t / rn.per + rn.ph) % 1;
      const f = p + 0.022 * Math.sin(6 * TAU * p); // stop-and-go, always moving down
      const yh = rn.ya + (rn.yb - rn.ya) * f;
      const xAt = (y: number) => rn.x0 + 2.5 * Math.sin(y / 61 + rn.w1) + 1.2 * Math.sin(y / 23 + rn.w2);
      const fade = p > 0.85 ? (1 - p) / 0.15 : 1;
      const pts: string[] = [];
      for (let y = rn.ya; y < yh; y += 8) pts.push(`${xAt(y).toFixed(1)},${y.toFixed(1)}`);
      pts.push(`${xAt(yh).toFixed(1)},${yh.toFixed(1)}`);
      const ll = lampLight(rn.x0, yh);
      const col = ll > 0.2 ? '#ffd29a' : '#b7c6d8';
      return (
        <g key={i} opacity={fade}>
          <polyline points={pts.join(' ')} fill="none" stroke="#000" strokeWidth={rn.r * 0.45} opacity={0.12} strokeLinecap="round" />
          <polyline points={pts.join(' ')} fill="none" stroke={col} strokeWidth={rn.r * 0.22} opacity={0.08 + 0.3 * ll} strokeLinecap="round" />
          {Array.from({length: Math.floor((yh - rn.ya) / 42)}, (_, j) => {
            const y = rn.ya + 20 + j * 42;
            return <circle key={j} cx={xAt(y) + 2} cy={y} r={1.4} fill={col} opacity={0.35} />;
          })}
          <ellipse cx={xAt(yh)} cy={yh} rx={rn.r * 0.85} ry={rn.r} fill="#000" opacity={0.3} />
          <ellipse cx={xAt(yh) - rn.r * 0.1} cy={yh + rn.r * 0.3} rx={rn.r * 0.5} ry={rn.r * 0.55} fill={col} opacity={0.3 + 0.55 * ll} />
          <circle cx={xAt(yh) + rn.r * 0.3} cy={yh - rn.r * 0.4} r={rn.r * 0.2} fill="#fff" opacity={0.45} />
        </g>
      );
    })}
  </svg>
);

// ---------- the dark bedroom: frame, sill, curtains ----------
export const Room: React.FC<{t: number}> = ({t}) => {
  const sway = 5 * Math.sin(TAU * t / (L / 2)) + 2 * Math.sin(TAU * 3 * t / L + 1);
  const curtain = (side: 1 | -1) => {
    const x0 = side === 1 ? 0 : W, inner = side === 1 ? 330 : W - 330;
    const bottomInner = inner + side * (-20) + side * sway;
    return (
      <g>
        <path d={`M${x0} 0 L${inner} 0 Q${inner + side * 14} 540 ${bottomInner} ${H} L${x0} ${H} Z`} fill={`url(#curt${side})`} />
        <path d={`M${inner} 0 Q${inner + side * 14} 540 ${bottomInner} ${H}`} stroke={side === 1 ? '#3a3a48' : '#5a4330'} strokeWidth={3} fill="none" opacity={0.45} />
      </g>
    );
  };
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <defs>
        {([1, -1] as const).map((s) => (
          <linearGradient key={s} id={`curt${s}`} x1={s === 1 ? '0' : '1'} y1="0" x2={s === 1 ? '1' : '0'} y2="0">
            <stop offset="0" stopColor="#060509" /><stop offset="0.25" stopColor="#100d14" /><stop offset="0.4" stopColor="#08070b" />
            <stop offset="0.6" stopColor="#141018" /><stop offset="0.78" stopColor="#09080c" /><stop offset="1" stopColor="#17131c" />
          </linearGradient>
        ))}
        <linearGradient id="sill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a221c" /><stop offset="1" stopColor="#120e0b" /></linearGradient>
        <radialGradient id="sillLight"><stop offset="0" stopColor="#ffb867" stopOpacity="0.22" /><stop offset="1" stopColor="#ffb867" stopOpacity="0" /></radialGradient>
        <radialGradient id="vig" cx="0.5" cy="0.48" r="0.75"><stop offset="0.55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.7" /></radialGradient>
      </defs>
      <path fillRule="evenodd" d={`M0 0H${W}V${H}H0Z M${GX0} ${GY0}V${GY1}H${GX1}V${GY0}Z`} fill="#070609" />
      {/* frame boards with their inner edges catching light from outside */}
      <path fillRule="evenodd" d={`M${GX0 - 46} ${GY0 - 40}H${GX1 + 46}V${GY1 + 4}H${GX0 - 46}Z M${GX0} ${GY0}V${GY1}H${GX1}V${GY0}Z`} fill="#16120f" />
      <rect x={GX0} y={GY0} width={GX1 - GX0} height={GY1 - GY0} fill="none" stroke="#3d3229" strokeWidth={2} opacity={0.7} />
      <rect x={GX0} y={RAIL0} width={GX1 - GX0} height={RAIL1 - RAIL0} fill="#18130f" />
      <line x1={GX0} y1={RAIL0} x2={GX1} y2={RAIL0} stroke="#4a3b2e" strokeWidth={2} opacity={0.8} />
      <line x1={GX0} y1={RAIL1} x2={GX1} y2={RAIL1} stroke="#000" strokeWidth={3} opacity={0.6} />
      <rect x={1180} y={RAIL0 + 6} width={60} height={9} rx={3} fill="#2b241e" />
      {/* sill */}
      <polygon points={`${GX0 - 70},${GY1 + 4} ${GX1 + 70},${GY1 + 4} ${GX1 + 90},${GY1 + 40} ${GX0 - 90},${GY1 + 40}`} fill="url(#sill)" />
      <ellipse cx={1250} cy={GY1 + 22} rx={360} ry={22} fill="url(#sillLight)" />
      <rect x={GX0 - 90} y={GY1 + 40} width={GX1 - GX0 + 180} height={34} fill="#0c0908" />
      <line x1={GX0 - 70} y1={GY1 + 4} x2={GX1 + 70} y2={GY1 + 4} stroke="#4a3a2c" strokeWidth={2} opacity={0.6} />
      {curtain(1)}
      {curtain(-1)}
      <rect width={W} height={H} fill="url(#vig)" />
    </svg>
  );
};

export const RainyWindowNight: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{filter: 'blur(6px)'}}><Outside t={t} /></AbsoluteFill>
      <AbsoluteFill style={{filter: 'blur(1.2px)'}}><OutsideRain t={t} /></AbsoluteFill>
      <Glass t={t} />
      <Room t={t} />
    </AbsoluteFill>
  );
};

export const RAIN_LOOP_FRAMES = RAIN_LOOP_S * FPS;
