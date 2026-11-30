import React from 'react';
import {random} from 'remotion';
import {C} from '../theme';

/* Background detail: layered hills, trees, rocks, bushes, birds, sand ripples, rain splashes, dust motes.
   All crisp vector shapes (no blur haze). Background pieces use thinner outlines than characters, so the
   characters stand out. */
const INK = C.ink;
const BG_LINE = 4; // background outline weight (characters use ~8)

/** A layer of rolling hills. `dx` lets the camera move far layers less than near ones (parallax). */
export const Hills: React.FC<{y: number; amp: number; color: string; shade?: string; seed?: number; dx?: number; outline?: boolean}> = ({y, amp, color, shade, seed = 1, dx = 0, outline = false}) => {
  const pts: string[] = [];
  for (let x = -300; x <= 1380; x += 40) {
    const k = x / 1080;
    const h = Math.sin(k * 5.1 + seed) * amp * 0.6 + Math.sin(k * 11.3 + seed * 2) * amp * 0.25 + Math.sin(k * 2.3 + seed * 3) * amp * 0.5;
    pts.push(`${x} ${(y - Math.abs(h)).toFixed(1)}`);
  }
  const d = `M -300 2400 L ${pts.join(' L ')} L 1380 2400 Z`;
  return (
    <g transform={`translate(${dx} 0)`}>
      <path d={d} fill={color} stroke={outline ? INK : 'none'} strokeOpacity={0.35} strokeWidth={BG_LINE} />
      {shade && <path d={`M -300 2400 L ${pts.map((p) => {
        const [px, py] = p.split(' ').map(Number);
        return `${px} ${py + amp * 0.35}`;
      }).join(' L ')} L 1380 2400 Z`} fill={shade} opacity={0.35} />}
    </g>
  );
};

/** Date palm, gently swaying. */
export const PalmTree: React.FC<{x: number; y: number; s?: number; t: number; seed?: number}> = ({x, y, s = 1, t, seed = 0}) => {
  const sw = Math.sin(t * 0.9 + seed) * 3;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={2} rx={70} ry={12} fill="#1B1208" opacity={0.14} />
      <path d={`M -14 0 Q -4 -200 ${10 + sw} -420 L ${30 + sw} -420 Q 18 -200 14 0 Z`} fill="#8A6A44" stroke={INK} strokeWidth={BG_LINE} strokeLinejoin="round" />
      {Array.from({length: 9}).map((_, i) => <path key={i} d={`M ${-8 + i * 0.8} ${-40 - i * 42} q 14 -6 26 0`} fill="none" stroke="#6E5236" strokeWidth={4} />)}
      <g transform={`translate(${20 + sw} -425) rotate(${sw * 0.8})`}>
        {[-160, -120, -60, -20, 20, 60, 120, 160].map((a, i) => (
          <path key={a} d={`M 0 0 Q ${Math.cos(((a - 90) * Math.PI) / 180) * 90} ${Math.sin(((a - 90) * Math.PI) / 180) * 90 - 30} ${Math.cos(((a - 90) * Math.PI) / 180) * 170} ${Math.sin(((a - 90) * Math.PI) / 180) * 170 + 30}`}
            fill="none" stroke={i % 2 ? '#4E7B3A' : '#5E8E46'} strokeWidth={26} strokeLinecap="round" />
        ))}
        <circle cx={0} cy={6} r={16} fill="#8A5A2B" />
        <circle cx={-14} cy={14} r={9} fill="#B0692A" /><circle cx={12} cy={16} r={9} fill="#B0692A" />
      </g>
    </g>
  );
};

/** Olive tree: twisted trunk, silvery-green crown. */
export const OliveTree: React.FC<{x: number; y: number; s?: number; t: number; seed?: number}> = ({x, y, s = 1, t, seed = 0}) => {
  const sw = Math.sin(t * 0.7 + seed) * 2;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={130} ry={18} fill="#1B1208" opacity={0.15} />
      <path d="M -30 0 Q -10 -80 -40 -150 Q -20 -170 0 -140 Q 10 -200 40 -170 Q 20 -90 30 0 Z" fill="#6E5A44" stroke={INK} strokeWidth={BG_LINE} strokeLinejoin="round" />
      <g transform={`translate(${sw} 0)`}>
        {[[-90, -210, 80], [0, -260, 95], [90, -215, 80], [-40, -170, 70], [50, -175, 70]].map(([cx, cy, r], i) => (
          <circle key={i} cx={cx} cy={cy} r={r} fill={i % 2 ? '#7E9A6A' : '#8EAA78'} stroke={INK} strokeOpacity={0.4} strokeWidth={BG_LINE} />
        ))}
        {Array.from({length: 14}).map((_, i) => <ellipse key={i} cx={-120 + random(`ol${seed}${i}`) * 240} cy={-300 + random(`om${seed}${i}`) * 170} rx={9} ry={4} fill="#B8C9A0" opacity={0.8} transform={`rotate(${random(`on${i}`) * 80 - 40})`} />)}
      </g>
    </g>
  );
};

export const Rock: React.FC<{x: number; y: number; s?: number; color?: string}> = ({x, y, s = 1, color = '#A08A6A'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={70} ry={10} fill="#1B1208" opacity={0.16} />
    <path d="M -60 0 Q -64 -40 -30 -58 Q 10 -76 44 -50 Q 70 -30 62 0 Z" fill={color} stroke={INK} strokeWidth={BG_LINE} strokeLinejoin="round" />
    <path d="M 10 -60 Q 40 -40 50 0 L 62 0 Q 70 -30 44 -50 Z" fill="#000" opacity={0.15} />
    <path d="M -30 -30 l 14 -8 M -10 -22 l 10 6" stroke={INK} strokeOpacity={0.35} strokeWidth={3} strokeLinecap="round" />
  </g>
);

/** Desert scrub bush that sways in the breeze. */
export const Bush: React.FC<{x: number; y: number; s?: number; t: number; seed?: number; color?: string}> = ({x, y, s = 1, t, seed = 0, color = '#7E8A4A'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={3} rx={50} ry={8} fill="#1B1208" opacity={0.15} />
    {Array.from({length: 9}).map((_, i) => {
      const a = -70 + i * 17;
      const sw = Math.sin(t * 1.6 + seed + i) * 4;
      const r = (a * Math.PI) / 180;
      return <path key={i} d={`M 0 0 Q ${Math.sin(r) * 30 + sw} ${-30} ${Math.sin(r) * 50 + sw * 1.5} ${-Math.cos(r) * 55}`} fill="none" stroke={i % 2 ? color : '#6A7640'} strokeWidth={7} strokeLinecap="round" />;
    })}
  </g>
);

/** A few birds gliding across the sky with slow wing beats. */
export const Birds: React.FC<{t: number; y: number; n?: number; dir?: 1 | -1; s?: number; seed?: number}> = ({t, y, n = 4, dir = 1, s = 1, seed = 0}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const sp = 40 + random(`bs${seed}${i}`) * 30;
      const x = dir > 0 ? -100 + ((t * sp + random(`bx${seed}${i}`) * 1300) % 1400) : 1180 - ((t * sp + random(`bx${seed}${i}`) * 1300) % 1400);
      const yy = y + random(`by${seed}${i}`) * 160 + Math.sin(t * 0.8 + i) * 10;
      const flap = Math.sin(t * 6 + i * 1.7) * 9;
      const sc = s * (0.7 + random(`bz${seed}${i}`) * 0.5);
      return <path key={i} d={`M ${-22 * sc} ${-flap * sc} Q ${-10 * sc} ${-6 * sc} 0 0 Q ${10 * sc} ${-6 * sc} ${22 * sc} ${-flap * sc}`} transform={`translate(${x} ${yy})`} fill="none" stroke="#3A3028" strokeWidth={4} strokeLinecap="round" />;
    })}
  </g>
);

/** Wind ripples across sand. */
export const SandRipples: React.FC<{y0: number; y1: number; seed?: number}> = ({y0, y1, seed = 0}) => (
  <g stroke="#B08E5E" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.55}>
    {Array.from({length: 22}).map((_, i) => {
      const x = random(`sr${seed}${i}`) * 1180 - 50;
      const y = y0 + random(`sy${seed}${i}`) * (y1 - y0);
      const w = 40 + random(`sw${seed}${i}`) * 70;
      return <path key={i} d={`M ${x} ${y} q ${w / 2} -8 ${w} 0`} />;
    })}
  </g>
);

/** Rain hitting the sea: small expanding rings. */
export const RainSplashes: React.FC<{t: number; y0: number; y1: number; n?: number; o?: number}> = ({t, y0, y1, n = 26, o = 1}) => (
  <g opacity={o}>
    {Array.from({length: n}).map((_, i) => {
      const life = (t * (1.4 + random(`rp${i}`)) + random(`rq${i}`)) % 1;
      const y = y0 + random(`ry${i}`) * (y1 - y0);
      const d = (y - y0) / (y1 - y0);
      return <ellipse key={i} cx={random(`rx${i}`) * 1080} cy={y} rx={(4 + life * 26) * (0.5 + d)} ry={(1.5 + life * 7) * (0.5 + d)} fill="none" stroke="#DCEBF2" strokeWidth={2.5} opacity={(1 - life) * 0.8} />;
    })}
  </g>
);

/** Dust drifting in a beam of light (crisp specks, no blur). */
export const DustMotes: React.FC<{t: number; x0: number; x1: number; y0: number; y1: number; n?: number; o?: number}> = ({t, x0, x1, y0, y1, n = 26, o = 1}) => (
  <g opacity={o}>
    {Array.from({length: n}).map((_, i) => {
      const ph = random(`dm${i}`) * Math.PI * 2;
      const x = x0 + random(`dx${i}`) * (x1 - x0) + Math.sin(t * 0.4 + ph) * 18;
      const y = y0 + ((random(`dy${i}`) * (y1 - y0) + t * 12) % (y1 - y0));
      return <circle key={i} cx={x} cy={y} r={1.6 + random(`dr${i}`) * 2.2} fill="#FFF2CC" opacity={0.35 + 0.35 * Math.sin(t * 1.3 + ph)} />;
    })}
  </g>
);

/** Fine cracks for stone surfaces. */
export const StoneCracks: React.FC<{x: number; y: number; w: number; h: number; seed?: number; n?: number}> = ({x, y, w, h, seed = 0, n = 10}) => (
  <g stroke={INK} strokeOpacity={0.22} strokeWidth={2.5} fill="none" strokeLinecap="round">
    {Array.from({length: n}).map((_, i) => {
      const cx = x + random(`ck${seed}${i}`) * w;
      const cy = y + random(`cl${seed}${i}`) * h;
      return <path key={i} d={`M ${cx} ${cy} l ${8 + random(`cm${i}`) * 10} ${6 + random(`cn${i}`) * 8} l ${-4} ${10}`} />;
    })}
  </g>
);

/** Wood grain lines for planks (draw inside a clip). */
export const WoodGrain: React.FC<{x0: number; x1: number; y0: number; y1: number; seed?: number}> = ({x0, x1, y0, y1, seed = 0}) => (
  <g stroke="#5A3A1E" strokeOpacity={0.35} strokeWidth={2.5} fill="none">
    {Array.from({length: 26}).map((_, i) => {
      const y = y0 + random(`wg${seed}${i}`) * (y1 - y0);
      const x = x0 + random(`wh${seed}${i}`) * (x1 - x0);
      const len = 60 + random(`wl${seed}${i}`) * 120;
      return <path key={i} d={`M ${x} ${y} q ${len / 2} ${-6 + random(`wm${i}`) * 12} ${len} 0`} />;
    })}
  </g>
);
