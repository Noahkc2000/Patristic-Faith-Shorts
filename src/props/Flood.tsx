import React from 'react';
import {random} from 'remotion';
import {ramp} from '../lib/anim';
import {uidOf} from './Nature';
import {FrontChariot} from './Chariot';

/*
  The sea closing over Pharaoh's army, built from layers (research: water follows through and
  settles, foam clumps and thins, depth is shown by tint):
   1. walls collapse as falling SHEETS of water that burst into spray where they land
   2. a flooded SURFACE spreads between the walls with ripples and glitter
   3. a surging FRONT pushes forward with a foamy crest
   4. each chariot sinks behind a real WATERLINE: above it we see the chariot normally, below it
      the chariot is faint, blue-tinted and wobbling — then it is gone.
*/

export type Edges = {xL: (y: number) => number; xR: (y: number) => number};
export const WATER = {top: '#5CC8DE', mid: '#1C86B4', deep: '#0A3A64'};

export const FloodSurface: React.FC<{t: number; hz: number; front: number; edges: Edges; o: number}> = ({t, hz, front, edges, o}) => {
  const id = uidOf();
  if (o <= 0.01) return null;
  const pts: string[] = [];
  for (let i = 0; i <= 24; i++) {
    const u = i / 24;
    const x = edges.xL(front) - 12 + u * (edges.xR(front) - edges.xL(front) + 24);
    pts.push(`${x.toFixed(1)} ${(front + Math.sin(u * 13 - t * 5) * 7).toFixed(1)}`);
  }
  const d = `M ${edges.xL(hz) - 12} ${hz} L ${edges.xR(hz) + 12} ${hz} L ${pts.reverse().join(' L ')} Z`;
  return (
    <g opacity={o}>
      <defs>
        <linearGradient id={`${id}g`} gradientUnits="userSpaceOnUse" x1="0" y1={hz} x2="0" y2={front}>
          <stop offset="0" stopColor="#CFEFF3" />
          <stop offset="0.5" stopColor={WATER.top} />
          <stop offset="1" stopColor={WATER.mid} />
        </linearGradient>
      </defs>
      <path d={d} fill={`url(#${id}g)`} />
      {Array.from({length: 10}).map((_, k) => {
        const yk = hz + (front - hz) * Math.pow((k + 0.6) / 10, 1.3);
        const xl = edges.xL(yk);
        const xr = edges.xR(yk);
        return (
          <path key={k} d={`M ${xl} ${yk} Q ${(xl + xr) / 2} ${yk - 6 - 3 * k + Math.sin(t * 2 + k) * 4} ${xr} ${yk}`} fill="none" stroke="#EAFBFC" strokeWidth={2 + k * 0.5} opacity={0.55} />
        );
      })}
      {Array.from({length: 16}).map((_, n) => {
        const yy = hz + 10 + random(`fs${n}`) * (front - hz - 10);
        const xx = edges.xL(yy) + random(`fx${n}`) * (edges.xR(yy) - edges.xL(yy));
        const tw = Math.pow(Math.max(0, Math.sin(t * (2 + random(`ft${n}`) * 3) + n * 7)), 6);
        return <ellipse key={n} cx={xx} cy={yy} rx={5 + random(`fr${n}`) * 8} ry={1.6} fill="#fff" opacity={tw * 0.9} />;
      })}
    </g>
  );
};

/** The surging front of the flood: low wall of water with a foamy crest and flying spray. */
export const FloodFront: React.FC<{t: number; front: number; edges: Edges; o: number; s: number}> = ({t, front, edges, o, s}) => {
  const id = uidOf();
  if (o <= 0.01) return null;
  const H = 230 * s;
  const xl = edges.xL(front) - 14;
  const xr = edges.xR(front) + 14;
  const crest: [number, number][] = [];
  for (let i = 0; i <= 28; i++) {
    const u = i / 28;
    crest.push([xl + u * (xr - xl), front - H * (0.78 + 0.22 * Math.sin(u * Math.PI)) + Math.sin(u * 10 + t * 4) * H * 0.08]);
  }
  const top = crest.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L ');
  return (
    <g opacity={o}>
      <defs>
        <linearGradient id={`${id}g`} gradientUnits="userSpaceOnUse" x1="0" y1={front - H} x2="0" y2={front}>
          <stop offset="0" stopColor="#9BE8EE" />
          <stop offset="0.4" stopColor={WATER.top} />
          <stop offset="1" stopColor={WATER.mid} />
        </linearGradient>
      </defs>
      <path d={`M ${xl} ${front} L ${top} L ${xr} ${front} Z`} fill={`url(#${id}g)`} />
      {[0.2, 0.4, 0.6, 0.8].map((u) => (
        <line key={u} x1={xl + u * (xr - xl)} y1={front - H * 0.7} x2={xl + u * (xr - xl) + 8} y2={front} stroke="#D8F6F8" strokeWidth={4 + 6 * s} opacity={0.35} strokeDasharray="30 22" strokeDashoffset={-t * 120} />
      ))}
      <path d={`M ${top}`} fill="none" stroke="#fff" strokeWidth={10 + 36 * s} strokeLinecap="round" opacity={0.95} />
      <path d={`M ${xl} ${front} Q ${(xl + xr) / 2} ${front + 6 + Math.sin(t * 5) * 4} ${xr} ${front}`} fill="none" stroke="#fff" strokeWidth={6 + 24 * s} strokeLinecap="round" opacity={0.9} />
      {Array.from({length: 28}).map((_, i) => {
        const u = random(`ff${i}`);
        const life = (t * 1.1 + random(`fl${i}`)) % 1;
        const x = xl + u * (xr - xl) + (random(`fd${i}`) - 0.5) * 40 * life;
        const y = front - H * (0.78 + 0.22 * Math.sin(u * Math.PI)) - life * 130 * s * (0.6 + random(`fh${i}`));
        return <circle key={i} cx={x} cy={y} r={(1 - life) * (14 * s + 4) + 1.5} fill="#fff" opacity={0.9 * (1 - life)} />;
      })}
    </g>
  );
};

/** Walls collapsing into the corridor as sheets of falling water. */
export const Curtains: React.FC<{t: number; pc: number; front: number; topL: [number, number]; topR: [number, number]; edges: Edges}> = ({t, pc, front, topL, topR, edges}) => {
  const id = uidOf();
  if (pc <= 0.01) return null;
  const botY = front - 6;
  const o = Math.min(1, pc * 5);
  return (
    <g opacity={o}>
      <defs>
        <linearGradient id={`${id}c`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E8FBFC" />
          <stop offset="0.5" stopColor="#8FD9E6" />
          <stop offset="1" stopColor="#3FA7CC" />
        </linearGradient>
      </defs>
      {[-1, 1].map((side) => {
        const [wx, wy] = side < 0 ? topL : topR;
        const dir = side < 0 ? 1 : -1;
        const reach = dir * (30 + 150 * pc);
        const edgeBot = side < 0 ? edges.xL(botY) : edges.xR(botY);
        const lipX = wx + reach;
        const lipY = wy + 70 + 60 * pc;
        const shape = `M ${wx} ${wy} C ${wx + reach * 0.5} ${wy - 40 * (1 - pc)}, ${wx + reach} ${wy + 10}, ${lipX} ${lipY} L ${lipX + dir * -0.1 * reach} ${botY} L ${edgeBot} ${botY} Z`;
        return (
          <g key={side}>
            <path d={shape} fill={`url(#${id}c)`} opacity={0.5} />
            {Array.from({length: 8}).map((_, k) => {
              const u = (k + 0.5) / 8;
              const x = wx + (lipX - wx) * u;
              return <line key={k} x1={x} y1={lipY - 40 * (1 - u)} x2={x + dir * -6} y2={botY} stroke="#fff" strokeWidth={5 + (k % 3) * 2} strokeDasharray="60 40" strokeDashoffset={-t * 420 - k * 25} opacity={0.75} />;
            })}
            <path d={`M ${wx} ${wy} C ${wx + reach * 0.5} ${wy - 40 * (1 - pc)}, ${wx + reach} ${wy + 10}, ${lipX} ${lipY}`} fill="none" stroke="#fff" strokeWidth={30} strokeLinecap="round" />
            {/* spray where the sheet lands */}
            {Array.from({length: 18}).map((_, i) => {
              const life = (t * 1.3 + random(`sp${side}${i}`)) % 1;
              const x = lipX + (edgeBot - lipX) * random(`sx${side}${i}`) * 0.6 + (random(`sd${side}${i}`) - 0.5) * 40;
              return <circle key={i} cx={x} cy={botY - life * 120 * (0.5 + random(`sh${side}${i}`))} r={(1 - life) * 14 + 2} fill="#fff" opacity={0.9 * (1 - life)} />;
            })}
          </g>
        );
      })}
    </g>
  );
};

/** A chariot sinking behind a waterline. `engulf` 0→1. */
export const FloodedChariot: React.FC<{t: number; x: number; y: number; scale: number; seed: number; opacity: number; engulf: number}> = ({t, x, y, scale, seed, opacity, engulf}) => {
  const id = uidOf();
  const e = ramp(engulf, 0, 1);
  const depthU = 720 * e;
  const sink = e * 30 * scale;
  const wl = y + 12 * scale + sink - depthU * scale;
  const tilt = (seed % 2 ? 1 : -1) * 7 * e;
  const jolt = engulf > 0 && engulf < 0.3 ? Math.sin(t * 40) * 3 * scale : 0;
  const fade = e > 0.9 ? 1 - (e - 0.9) / 0.1 : 1;
  const body = (
    <g transform={`rotate(${tilt} ${x} ${y})`}>
      <FrontChariot t={t} x={x + jolt} y={y + sink} scale={scale} seed={seed} opacity={1} />
    </g>
  );
  const w = 420 * scale;
  return (
    <g opacity={opacity * fade}>
      <defs>
        <clipPath id={`${id}a`}>
          <rect x={-300} y={-600} width={1700} height={wl + 600} />
        </clipPath>
        <clipPath id={`${id}b`}>
          <rect x={-300} y={wl} width={1700} height={1200} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}a)`}>{body}</g>
      <g clipPath={`url(#${id}b)`}>
        <g opacity={0.5} transform={`translate(${Math.sin(t * 6 + seed) * 3} 0)`}>{body}</g>
        <rect x={x - 240 * scale} y={wl} width={480 * scale} height={Math.max(0, y + sink + 16 * scale - wl)} fill="#2A93BE" opacity={0.55} />
      </g>
      {engulf > 0.02 && (
        <g>
          <path d={`M ${x - w} ${wl} Q ${x} ${wl + 5 + Math.sin(t * 5 + seed) * 3} ${x + w} ${wl}`} fill="none" stroke="#fff" strokeWidth={4 + 10 * scale} strokeLinecap="round" opacity={0.9} />
          {Array.from({length: 8}).map((_, i) => {
            const life = (t * 1.5 + random(`cs${seed}${i}`)) % 1;
            return <circle key={i} cx={x + (random(`cx${seed}${i}`) - 0.5) * w * 1.6} cy={wl - life * 70 * scale * 2} r={(1 - life) * 9 * scale * 2 + 1.5} fill="#fff" opacity={0.9 * (1 - life)} />;
          })}
        </g>
      )}
    </g>
  );
};
