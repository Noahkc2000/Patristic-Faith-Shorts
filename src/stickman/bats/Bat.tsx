/* Our own cute bat (Stickman script 021). Original design: round furry body, big pink-lined ears, Doodle Folk eyes
   (white + pupil + lid), a tiny snout. Modes: hang (upside down from its feet), fly (flapping), perch, sleep, groggy.
   Optional: a peanut-sized bomb on its chest with a ticking timer dial. Bats are never shown hurt. */
import React from 'react';
import {INK, shade} from '../Stick';

export const BAT_COL = {fur: '#6E5A74', furDk: '#4C3D53', belly: '#A992AE', wing: '#4F4058', bone: '#6F5F79', ear: '#E9A6B3'};

const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export type BatMode = 'hang' | 'fly' | 'perch' | 'sleep' | 'groggy';

/** Tiny incendiary capsule with a timer dial. dial = fuse left (0..1). alarm = flash the face red. Local origin = centre. */
export const MiniBomb: React.FC<{dial?: number; t: number; alarm?: boolean; s?: number; strap?: boolean}> = ({dial = 1, t, alarm = false, s = 1, strap = false}) => {
  const step = Math.floor(t * 2); // the hand ticks twice a second
  const ha = (step * 30) % 360;
  const flash = alarm && Math.floor(t * 6) % 2 === 0;
  const a0 = -Math.PI / 2, a1 = a0 + Math.PI * 2 * Math.max(0, Math.min(1, dial));
  const R = 8.5;
  const arc = dial >= 0.999 ? `M 0 ${-R} A ${R} ${R} 0 1 1 -0.01 ${-R}` :
    `M ${R * Math.cos(a0)} ${R * Math.sin(a0)} A ${R} ${R} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${R * Math.cos(a1)} ${R * Math.sin(a1)}`;
  return (
    <g transform={`scale(${s})`}>
      {strap && <path d="M -30 -16 Q 0 -26 30 -16" stroke="#3A2E2A" strokeWidth={4} fill="none" strokeLinecap="round" />}
      <rect x={-27} y={-10} width={54} height={20} rx={10} fill="#9AA3AC" stroke={INK} strokeWidth={4} />
      <rect x={-23} y={-7} width={46} height={5} rx={2.5} fill="#C9D0D6" opacity={0.8} />
      <rect x={12} y={-10} width={7} height={20} fill="#D93A2B" stroke={INK} strokeWidth={2.5} />
      <path d="M -27 0 L -33 -5 L -33 5 Z" fill="#6E767E" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
      {/* clip to the bat */}
      <path d="M -8 -10 L -6 -17 L 6 -17 L 8 -10" stroke="#3A2E2A" strokeWidth={3.5} fill="none" strokeLinejoin="round" />
      {/* the dial */}
      <circle cx={-6} cy={0} r={11} fill={flash ? '#FF5040' : '#FFF8EC'} stroke={INK} strokeWidth={3.5} />
      <g transform="translate(-6 0)">
        {dial > 0.001 && <path d={arc} stroke="#E0442E" strokeWidth={3.2} fill="none" strokeLinecap="round" />}
        <path d={`M 0 0 L ${Math.sin((ha * Math.PI) / 180) * 6.5} ${-Math.cos((ha * Math.PI) / 180) * 6.5}`} stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
        <circle r={1.8} fill={INK} />
      </g>
    </g>
  );
};

type BatProps = {
  x: number; y: number; s?: number; t: number; seed?: number;
  mode?: BatMode;
  flapRate?: number; // flaps per second (fly)
  rot?: number; // degrees (fly: bank / direction)
  wide?: number; // 0..1 eyes go wide (surprise)
  lookX?: number; lookY?: number;
  blinkAt?: number[]; // forced slow blinks at these times
  bomb?: {dial?: number; alarm?: boolean} | null;
  flip?: boolean;
  dim?: number; // 0..1 darken (inside shadows)
};

/** Bat. For mode 'hang' the (x, y) point is where its feet grip; otherwise (x, y) is the body centre. */
export const Bat: React.FC<BatProps> = ({x, y, s = 1, t, seed = 1, mode = 'perch', flapRate = 5, rot = 0, wide = 0, lookX = 0, lookY = 0, blinkAt = [], bomb = null, flip = false, dim = 0}) => {
  const C = dim > 0 ? Object.fromEntries(Object.entries(BAT_COL).map(([k, v]) => [k, shade(v, -dim)])) as typeof BAT_COL : BAT_COL;
  const sleeping = mode === 'sleep';
  const groggy = mode === 'groggy';
  const flying = mode === 'fly';
  // blink: natural + forced slow blinks
  const per = 2.4 + hash(seed) * 2;
  const bt = (t + hash(seed * 7) * 4) % per;
  let lid = bt < 0.07 ? bt / 0.07 : bt < 0.15 ? 1 - (bt - 0.07) / 0.08 : 0;
  for (const b of blinkAt) {
    const d = t - b;
    if (d >= 0 && d < 0.5) lid = Math.max(lid, d < 0.18 ? d / 0.18 : d < 0.3 ? 1 : 1 - (d - 0.3) / 0.2);
  }
  if (groggy) lid = Math.max(lid, 0.52 + Math.sin(t * 1.7 + seed) * 0.08);
  if (sleeping) lid = 1;
  const breath = Math.sin((t + seed) * 2 * Math.PI / (sleeping ? 2.6 : 1.6)) * 0.5 + 0.5;
  const sway = mode === 'hang' ? Math.sin((t + seed * 0.3) * 1.9) * 4 : groggy ? Math.sin(t * 1.3 + seed) * 6 : 0;
  const flap = flying ? Math.sin((t + hash(seed) * 3) * Math.PI * 2 * flapRate) : 0;
  const eyeS = 1 + wide * 0.38;
  const pr = 6.4 * (1 - wide * 0.35);

  const wingOpen = (sg: number) => {
    const wy = flap * 58;
    const sq = 1 - Math.abs(flap) * 0.16;
    const wr = [92 * sq, -44 + wy * 0.62];
    const t1 = [160 * sq, -30 + wy];
    const t2 = [150 * sq, 28 + wy * 0.82];
    const t3 = [98 * sq, 56 + wy * 0.46];
    const d = `M 20 -18 Q ${56 * sq} ${-38 + wy * 0.3} ${wr[0]} ${wr[1]} L ${t1[0]} ${t1[1]} Q ${(t1[0] + t2[0]) / 2 - 24} ${(t1[1] + t2[1]) / 2 + 2} ${t2[0]} ${t2[1]} Q ${(t2[0] + t3[0]) / 2 - 14} ${(t2[1] + t3[1]) / 2 - 8} ${t3[0]} ${t3[1]} Q ${58 * sq} ${36 + wy * 0.25} 18 26 Z`;
    return (
      <g transform={`scale(${sg} 1)`}>
        <path d={d} fill={C.wing} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
        <path d={`M ${wr[0]} ${wr[1]} L ${t1[0] - 6} ${t1[1] + 2} M ${wr[0]} ${wr[1]} L ${t2[0] - 8} ${t2[1] - 2} M ${wr[0]} ${wr[1]} L ${t3[0] - 4} ${t3[1] - 6}`} stroke={C.bone} strokeWidth={3.5} strokeLinecap="round" />
        <circle cx={wr[0]} cy={wr[1]} r={4} fill={C.furDk} />
      </g>
    );
  };
  const wingFolded = (sg: number) => (
    <g transform={`scale(${sg} 1)`}>
      <path d="M 18 -24 Q 50 -22 50 6 Q 52 34 40 52 Q 34 44 28 54 Q 22 46 14 52 Q 24 20 18 -24 Z" fill={C.wing} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
      <path d="M 36 -10 Q 42 16 36 40" stroke={C.bone} strokeWidth={3} fill="none" strokeLinecap="round" />
    </g>
  );
  const eye = (sg: number) => {
    const cx = sg * 15, cy = -58;
    const rx = 11 * eyeS, ry = 13 * eyeS;
    if (lid > 0.95) return <path key={sg} d={`M ${cx - 10} ${cy + 1} Q ${cx} ${cy + 8} ${cx + 10} ${cy + 1}`} stroke={INK} strokeWidth={4.2} fill="none" strokeLinecap="round" />;
    const cid = `bat${seed}-${sg}-${Math.round(x)}-${Math.round(y)}`;
    return (
      <g key={sg}>
        <defs><clipPath id={cid}><ellipse cx={cx} cy={cy} rx={rx} ry={ry} /></clipPath></defs>
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#FFFFFF" />
        <g clipPath={`url(#${cid})`}>
          <circle cx={cx + lookX * 4} cy={cy + lookY * 4 + 1} r={pr} fill="#231A26" />
          <circle cx={cx + lookX * 4 - 2.2} cy={cy + lookY * 4 - 1.6} r={2.2} fill="#FFFFFF" />
          {lid > 0.01 && <rect x={cx - rx - 2} y={cy - ry - 2} width={rx * 2 + 4} height={(ry * 2 + 2) * lid} fill={C.fur} />}
          {lid > 0.01 && <path d={`M ${cx - rx} ${cy - ry + (ry * 2) * lid} L ${cx + rx} ${cy - ry + (ry * 2) * lid}`} stroke={INK} strokeWidth={3.5} />}
        </g>
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={INK} strokeWidth={3.6} />
      </g>
    );
  };
  const body = (
    <g>
      {flying ? <>{wingOpen(-1)}{wingOpen(1)}</> : null}
      {/* feet */}
      {!flying && [-1, 1].map((sg) => <path key={sg} d={`M ${sg * 10} 40 L ${sg * 12} 54 M ${sg * 12} 54 l ${sg * 5} 3 M ${sg * 12} 54 l ${-sg * 3} 5`} stroke={INK} strokeWidth={4} strokeLinecap="round" />)}
      <g transform={`scale(${1 + breath * 0.02} ${1 + breath * 0.03})`}>
        <ellipse cx={0} cy={2} rx={34} ry={42} fill={C.fur} stroke={INK} strokeWidth={5} />
        <ellipse cx={0} cy={10} rx={21} ry={27} fill={C.belly} />
        <path d="M -12 -6 l 4 6 M 0 -2 l 3 6 M 10 6 l 4 5" stroke={shade(C.belly, -0.12)} strokeWidth={2.5} strokeLinecap="round" />
      </g>
      {!flying && <>{wingFolded(-1)}{wingFolded(1)}</>}
      {/* head */}
      {[-1, 1].map((sg) => (
        <g key={sg}>
          <path d={`M ${sg * 12} -82 L ${sg * 34} -124 L ${sg * 40} -72 Z`} fill={C.fur} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
          <path d={`M ${sg * 19} -84 L ${sg * 32} -110 L ${sg * 34} -80 Z`} fill={C.ear} />
        </g>
      ))}
      <ellipse cx={0} cy={-56} rx={38} ry={35} fill={C.fur} stroke={INK} strokeWidth={5} />
      <path d="M -22 -82 Q -30 -70 -28 -60" stroke={shade(C.fur, 0.22)} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.6} />
      {eye(-1)}{eye(1)}
      <ellipse cx={0} cy={-40} rx={8} ry={5.5} fill={shade(C.fur, -0.25)} />
      <ellipse cx={-2} cy={-41.5} rx={2.4} ry={1.5} fill="#FFFFFF" opacity={0.6} />
      {sleeping
        ? <ellipse cx={0} cy={-30} rx={4} ry={3 + breath * 1.5} fill="#45182A" />
        : wide > 0.5
          ? <ellipse cx={0} cy={-28} rx={5} ry={6} fill="#45182A" stroke={INK} strokeWidth={2.5} />
          : <path d="M -8 -31 Q 0 -25 8 -31" stroke={INK} strokeWidth={3.2} fill="none" strokeLinecap="round" />}
      {!sleeping && wide <= 0.5 && <path d="M 4 -29 L 6 -24 L 8 -29.5" fill="#FFFFFF" stroke={INK} strokeWidth={1.6} strokeLinejoin="round" />}
      {bomb && <g transform="translate(0 14)"><MiniBomb dial={bomb.dial} alarm={bomb.alarm} t={t} /></g>}
    </g>
  );
  if (mode === 'hang') {
    return <g transform={`translate(${x} ${y}) rotate(${180 + sway}) scale(${s * (flip ? -1 : 1)} ${s}) translate(0 -56)`}>{body}</g>;
  }
  return <g transform={`translate(${x} ${y + (groggy ? 0 : 0)}) rotate(${rot + sway}) scale(${s * (flip ? -1 : 1)} ${s})`}>{body}</g>;
};

/** Floating "z z z" for sleeping bats. */
export const Zzz: React.FC<{x: number; y: number; s?: number; t: number; seed?: number}> = ({x, y, s = 1, t, seed = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[0, 1, 2].map((k) => {
      const q = (t * 0.55 + k / 3 + hash(seed) * 0.3) % 1;
      return (
        <text key={k} x={q * 26} y={-q * 70} fontFamily="Fredoka" fontWeight={700} fontSize={16 + q * 14} fill="#EAF6FF" stroke={INK} strokeWidth={3}
          paintOrder="stroke" opacity={q < 0.15 ? q / 0.15 : q > 0.8 ? (1 - q) / 0.2 : 1}>z</text>
      );
    })}
  </g>
);
