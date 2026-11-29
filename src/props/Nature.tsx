import React, {useId} from 'react';
import {random} from 'remotion';
import {C} from '../theme';

const INK = C.ink;
export const uidOf = () => useId().replace(/:/g, '');

/** Soft painted sky: vertical gradient + glow near the horizon. */
export const Sky: React.FC<{top: string; mid: string; bottom: string; horizon?: number; glow?: string; glowX?: number}> = ({top, mid, bottom, horizon = 900, glow, glowX = 540}) => {
  const id = uidOf();
  return (
    <g>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset={horizon / 1920 * 0.7} stopColor={mid} />
          <stop offset={horizon / 1920} stopColor={bottom} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
        <radialGradient id={`${id}r`} cx={glowX / 1080} cy={horizon / 1920} r="0.6">
          <stop offset="0" stopColor={glow ?? bottom} stopOpacity={glow ? 0.85 : 0} />
          <stop offset="1" stopColor={glow ?? bottom} stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={-200} y={-400} width={1480} height={2720} fill={`url(#${id}g)`} />
      {glow && <rect x={-200} y={-400} width={1480} height={2720} fill={`url(#${id}r)`} />}
    </g>
  );
};

/** Painted cloud bank: overlapping soft blobs with a lighter top edge. */
export const Cloud: React.FC<{x: number; y: number; s?: number; color: string; light: string; seed?: number; drift?: number; opacity?: number}> = ({x, y, s = 1, color, light, seed = 1, drift = 0, opacity = 1}) => {
  const id = uidOf();
  const puffs = Array.from({length: 7}).map((_, i) => ({
    cx: (i - 3) * 70 + (random(`c${seed}${i}`) - 0.5) * 40,
    cy: -Math.sin((i / 6) * Math.PI) * 50 + (random(`d${seed}${i}`) - 0.5) * 20,
    r: 60 + random(`r${seed}${i}`) * 50,
  }));
  return (
    <g transform={`translate(${x + drift} ${y}) scale(${s})`} opacity={opacity}>
      <defs>
        <filter id={`${id}b`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={6} />
        </filter>
      </defs>
      <g filter={`url(#${id}b)`}>
        {puffs.map((p, i) => (
          <circle key={i} cx={p.cx} cy={p.cy + 18} r={p.r} fill="#BCD0E8" />
        ))}
        {puffs.map((p, i) => (
          <circle key={`l${i}`} cx={p.cx - 8} cy={p.cy - 14} r={p.r * 0.82} fill="#FFFFFF" opacity={0.92} />
        ))}
      </g>
    </g>
  );
};

/** Rays of light breaking through clouds. */
export const LightRays: React.FC<{x: number; y: number; opacity: number; t: number; color?: string; spread?: number}> = ({x, y, opacity, t, color = '#FFE9A8', spread = 1}) => {
  const id = uidOf();
  return (
    <g opacity={opacity} style={{mixBlendMode: 'screen'}}>
      <defs>
        <linearGradient id={`${id}l`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity={0.9} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </linearGradient>
        <filter id={`${id}f`}>
          <feGaussianBlur stdDeviation={10} />
        </filter>
      </defs>
      <g filter={`url(#${id}f)`}>
        {[-34, -20, -8, 4, 16, 30].map((a, i) => (
          <path
            key={i}
            d={`M ${x} ${y} L ${x + Math.tan(((a - 3) * spread * Math.PI) / 180) * 1600} ${y + 1600} L ${x + Math.tan(((a + 3 + (i % 2) * 2) * spread * Math.PI) / 180) * 1600} ${y + 1600} Z`}
            fill={`url(#${id}l)`}
            opacity={0.35 + 0.25 * Math.sin(t * 0.8 + i * 1.7)}
          />
        ))}
      </g>
    </g>
  );
};

/** A crested wave line: sharp crests (1 - |sin|), used for sea bands. */
export function waveLine(y: number, amp: number, len: number, phase: number, x0 = -200, x1 = 1280, step = 12) {
  const pts: string[] = [];
  for (let x = x0; x <= x1; x += step) {
    const k = (x / len) * Math.PI + phase;
    const yy = y - amp * Math.pow(1 - Math.abs(Math.sin(k)), 1.6) + amp * 0.3 * Math.sin(k * 0.37 + phase * 0.5);
    pts.push(`${x.toFixed(1)} ${yy.toFixed(1)}`);
  }
  return pts;
}

/** One vertical wall of water (inner face) seen from inside the corridor. */
const bx0 = (a: number, b: number, u: number) => (b - a) * u;
export const WaterWall: React.FC<{poly: [number, number][]; t: number; side: -1 | 1; topEdge: [[number, number], [number, number]]; surge?: number}> = ({poly, t, side, topEdge, surge = 0}) => {
  const id = uidOf();
  const d = `M ${poly.map((p) => p.join(' ')).join(' L ')} Z`;
  const [[ax, ay], [bx, by]] = topEdge;
  const foamPts: string[] = [];
  for (let i = 0; i <= 40; i++) {
    const u = i / 40;
    const x = ax + (bx - ax) * u;
    const y = ay + (by - ay) * u + Math.sin(u * 22 + t * 3 * side) * (6 + 14 * (1 - u)) - surge * 40 * (1 - u);
    foamPts.push(`${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return (
    <g>
      <defs>
        <linearGradient id={`${id}w`} x1={side < 0 ? '0' : '1'} y1="0" x2={side < 0 ? '1' : '0'} y2="1">
          <stop offset="0" stopColor="#5CC8DE" />
          <stop offset="0.45" stopColor="#1C86B4" />
          <stop offset="1" stopColor="#0A3A64" />
        </linearGradient>
        <clipPath id={`${id}c`}>
          <path d={d} />
        </clipPath>
        <filter id={`${id}b`}>
          <feGaussianBlur stdDeviation={8} />
        </filter>
      </defs>
      <path d={d} fill={`url(#${id}w)`} />
      <g clipPath={`url(#${id}c)`}>
        {/* light caustics drifting through the water */}
        <g filter={`url(#${id}b)`} opacity={0.5}>
          {Array.from({length: 9}).map((_, i) => {
            const x = ax + ((i + 0.5) / 9) * (bx - ax);
            const off = ((t * 40 + i * 140) % 1400) - 300;
            return <path key={i} d={`M ${x - 30} ${off} Q ${x + 30 * side} ${off + 300} ${x - 10} ${off + 650}`} stroke="#C8F5F8" strokeWidth={18 + (i % 3) * 8} fill="none" />;
          })}
        </g>
        {/* faint fish shapes */}
        {Array.from({length: 4}).map((_, i) => {
          const fx = ax + (bx - ax) * (0.2 + i * 0.18) + Math.sin(t * 0.6 + i) * 30;
          const fy = 700 + i * 260 + Math.sin(t * 0.9 + i * 2) * 20;
          return (
            <g key={`f${i}`} transform={`translate(${fx} ${fy}) scale(${side * (i % 2 ? -1 : 1)} 1)`} opacity={0.18}>
              <path d="M -40 0 Q 0 -22 34 0 Q 0 22 -40 0 Z M 34 0 L 56 -16 L 56 16 Z" fill={C.blueNight} />
            </g>
          );
        })}
        {/* bubbles rising inside the wall */}
        {Array.from({length: 16}).map((_, i) => {
          const life = (t * 0.35 + random(`wb${side}${i}`)) % 1;
          const bxx = ax + bx0(ax, bx, random(`wx${side}${i}`));
          return <circle key={`b${i}`} cx={bxx + Math.sin(t * 2 + i) * 6} cy={1500 - life * 1100} r={3 + random(`wr${side}${i}`) * 7} fill="none" stroke="#E6FBFD" strokeWidth={2.5} opacity={0.5 * Math.sin(life * Math.PI)} />;
        })}
        {/* inner face shading towards the far end */}
        <path d={d} fill={C.blueNight} opacity={0.15} />
      </g>
      <path d={d} fill="none" stroke={INK} strokeOpacity={0.35} strokeWidth={4} />
      {/* foam crest along the top */}
      <path d={`M ${foamPts.join(' L ')}`} fill="none" stroke={C.foam} strokeWidth={22} strokeLinecap="round" opacity={0.9} />
      <path d={`M ${foamPts.join(' L ')}`} fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" strokeDasharray="60 40" strokeDashoffset={t * 60} />
      {Array.from({length: 14}).map((_, i) => {
        const u = random(`sp${side}${i}`);
        const life = ((t * 0.7 + random(`spl${side}${i}`)) % 1);
        const x = ax + (bx - ax) * u + side * life * 30;
        const y = ay + (by - ay) * u - life * 80 * (1 - u);
        return <circle key={`s${i}`} cx={x} cy={y} r={(1 - life) * (10 * (1 - u) + 3)} fill="#fff" opacity={0.8 * (1 - life)} />;
      })}
    </g>
  );
};

/** Giant towering wave curling over (scene 1). p = how far the lip has curled (0..1). y shifts it vertically. */
export const GiantWave: React.FC<{t: number; p: number; y?: number}> = ({t, p, y = 0}) => {
  const id = uidOf();
  const sw = Math.sin(t * 0.9) * 10;
  const lx = p * 60; // lip pushes forward
  const ly = p * 160; // and falls
  const Y = (v: number) => v + y;
  const crest = `M -200 ${Y(420)} C 0 ${Y(200)}, 300 ${Y(-40 + sw)}, 620 ${Y(-60)} C 900 ${Y(-70)}, ${1090 + lx} ${Y(120 + ly * 0.5)}, ${1060 + lx} ${Y(330 + ly)} C ${1040 + lx} ${Y(450 + ly)}, ${940 + lx} ${Y(470 + ly)}, ${900 + lx} ${Y(400 + ly)}`;
  const body = `${crest} C ${870 + lx} ${Y(340 + ly)}, 920 ${Y(260)}, 860 ${Y(230)} C 760 ${Y(200)}, 640 ${Y(320)}, 640 ${Y(520)} C 640 ${Y(800)}, 900 ${Y(1100)}, 1300 ${Y(1200)} L 1300 ${Y(1700)} L -200 ${Y(1700)} Z`;
  const barrel = `M 860 ${Y(230)} C 760 ${Y(200)}, 640 ${Y(320)}, 640 ${Y(520)} C 640 ${Y(800)}, 900 ${Y(1100)}, 1300 ${Y(1200)} L 1300 ${Y(300)} C 1150 ${Y(260)}, 1000 ${Y(250)}, 860 ${Y(230)} Z`;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}gw`} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor="#8DE6E8" />
          <stop offset="0.28" stopColor="#2A9CC8" />
          <stop offset="0.7" stopColor="#12629A" />
          <stop offset="1" stopColor="#0A3560" />
        </linearGradient>
        <filter id={`${id}b`}>
          <feGaussianBlur stdDeviation={9} />
        </filter>
        <clipPath id={`${id}c`}>
          <path d={body} />
        </clipPath>
      </defs>
      <path d={body} fill={`url(#${id}gw)`} stroke={INK} strokeOpacity={0.45} strokeWidth={6} />
      <g clipPath={`url(#${id}c)`}>
        <path d={barrel} fill={C.blueNight} opacity={0.55} />
        {/* soft flowing light following the wave face */}
        <g filter={`url(#${id}b)`} opacity={0.35}>
          {Array.from({length: 7}).map((_, i) => (
            <path key={i} d={`M -200 ${Y(560 + i * 140)} C 100 ${Y(300 + i * 140)}, 400 ${Y(80 + i * 150)}, 640 ${Y(70 + i * 160)}`} stroke="#A8DAF3" strokeWidth={22 - i * 2} fill="none" strokeDasharray="220 160" strokeDashoffset={-t * 70 - i * 40} />
          ))}
        </g>
      </g>
      {/* sunlight glowing through the thin lip */}
      <path d={crest} fill="none" stroke="#B8F4F0" strokeWidth={84} strokeLinecap="round" opacity={0.45} />
      {/* thick foam crest + curling lip */}
      <path d={crest} fill="none" stroke={C.foam} strokeWidth={46} strokeLinecap="round" />
      <path d={crest} fill="none" stroke="#fff" strokeWidth={14} strokeLinecap="round" strokeDasharray="80 60" strokeDashoffset={t * 90} />
      {Array.from({length: 70}).map((_, i) => {
        const u = random(`gw${i}`);
        const life = (t * 0.55 + random(`gwl${i}`)) % 1;
        const bx = -150 + u * 1150;
        const by = Y(u < 0.55 ? 420 - u * 860 : -60 + (u - 0.55) * 500);
        return <circle key={i} cx={bx + life * 40} cy={by - life * 110} r={(1 - life) * 18 + 3} fill="#fff" opacity={0.85 * (1 - life)} />;
      })}
    </g>
  );
};

/** Sandy dry sea-bed / shore floor in perspective. */
export const SeaBed: React.FC<{poly: [number, number][]; vx: number; vy: number}> = ({poly, vx, vy}) => {
  const id = uidOf();
  const d = `M ${poly.map((p) => p.join(' ')).join(' L ')} Z`;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}sb`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8E7650" />
          <stop offset="0.4" stopColor={C.sandShade} />
          <stop offset="1" stopColor={C.sand} />
        </linearGradient>
        <clipPath id={`${id}c`}>
          <path d={d} />
        </clipPath>
      </defs>
      <path d={d} fill={`url(#${id}sb)`} />
      <g clipPath={`url(#${id}c)`} stroke="#7d6544" strokeOpacity={0.35} strokeWidth={5} fill="none">
        {Array.from({length: 12}).map((_, i) => {
          const yy = vy + Math.pow((i + 1) / 12, 2) * (1920 - vy);
          return <path key={i} d={`M -100 ${yy} Q ${vx} ${yy - 14 - i * 2} 1180 ${yy}`} />;
        })}
        {Array.from({length: 18}).map((_, i) => {
          const u = random(`pb${i}`);
          const v = 0.2 + random(`pv${i}`) * 0.8;
          const yy = vy + v * v * (1920 - vy);
          const xx = vx + (u - 0.5) * 1200 * v;
          return <ellipse key={`p${i}`} cx={xx} cy={yy} rx={6 + v * 18} ry={3 + v * 8} fill="#6F5A3C" stroke="none" opacity={0.5} />;
        })}
        {/* wet puddles reflecting the sky */}
        {[0.35, 0.6, 0.85].map((v, i) => {
          const yy = vy + v * v * (1920 - vy);
          return <ellipse key={`w${i}`} cx={vx + (i - 1) * 180 * v} cy={yy} rx={50 + v * 90} ry={8 + v * 16} fill="#7FA8C8" opacity={0.35} stroke="none" />;
        })}
      </g>
    </g>
  );
};

export function mix(a: string, b: string, p: number) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => [(s >> 16) & 255, (s >> 8) & 255, s & 255];
  const [r1, g1, b1] = ch(pa);
  const [r2, g2, b2] = ch(pb);
  const q = Math.min(Math.max(p, 0), 1);
  const h = (x: number) => Math.round(x).toString(16).padStart(2, '0');
  return `#${h(r1 + (r2 - r1) * q)}${h(g1 + (g2 - g1) * q)}${h(b1 + (b2 - b1) * q)}`;
}
