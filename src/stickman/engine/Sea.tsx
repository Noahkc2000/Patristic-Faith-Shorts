/* STICKMAN VIDEOS — a physically driven sea (owner 2026-12-07: "oceans … how realistic it looks and acts physically").
   ONE input (wind speed m/s) sets everything, as in nature (physics.ts seaWaves / beaufort):
   · several Gerstner waves of different length + direction (sharp crests, wide troughs; never one sine);
   · deep-water dispersion — long waves travel faster (c = 1.56 T);
   · perspective: rows get closer together, smaller and paler toward the horizon (atmospheric haze), the horizon is a
     straight, slightly hazy line at the camera's eye height;
   · whitecaps only at Beaufort ≥ 3–4, more and bigger with wind; foam streaks at ≥ 7;
   · colour: deep blue-green straight down, sky-coloured near the horizon (Fresnel: water mirrors the sky at low angles),
     sun-glitter column under the sun.
   Boats/floaters use floatAt() so they ride the SAME surface: heave with the height, pitch with the slope, half the hull IN. */
import React from 'react';
import {gerstner, seaSlope, seaWaves, beaufort, type Wave} from './physics';

export type SeaProps = {
  t: number; wind: number; horizon: number; bottom?: number; w?: number; seed?: number;
  pxPerM?: number; // scale at the NEAR edge (bottom of frame)
  deep?: string; skyCol?: string; foam?: string; sunX?: number; glitter?: number;
};

const rowsFor = (horizon: number, bottom: number) => {
  // perspective rows: spacing grows geometrically toward the viewer
  const out: number[] = [];
  let y = horizon + 3, dy = 3;
  while (y < bottom + 40) { out.push(y); y += dy; dy *= 1.18; }
  return out;
};

export function floatAt(x: number, t: number, wind: number, pxPerM: number, seed = 1) {
  const waves = seaWaves(wind, 5, seed);
  const xm = x / pxPerM;
  const h = gerstner(xm, t, waves).y;
  // a boat averages the surface over its length → use a softened slope; heavy boats respond less (shipResponse)
  const slope = seaSlope(xm, t, waves, 2);
  return {dy: -h * pxPerM, rotDeg: (Math.atan(slope) * 180) / Math.PI * 0.8};
}

export const GerstnerSea: React.FC<SeaProps> = ({t, wind, horizon, bottom = 1920, w = 1080, seed = 1, pxPerM = 120, deep = '#0F3B52', skyCol = '#9CC3D8', foam = '#F4FAFB', sunX, glitter = 0.6}) => {
  const waves: Wave[] = seaWaves(wind, 5, seed);
  const bf = beaufort(wind);
  const rows = rowsFor(horizon, bottom);
  const capChance = bf.f < 3 ? 0 : Math.min(0.55, (bf.f - 2) * 0.08);
  const id = `sea${seed}`;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1={horizon} x2="0" y2={bottom} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={skyCol} />
          <stop offset="0.18" stopColor={deep} stopOpacity={0.85} />
          <stop offset="1" stopColor={deep} />
        </linearGradient>
        <linearGradient id={`${id}gl`} x1="0" y1={horizon} x2="0" y2={bottom} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFF6DA" stopOpacity={0.9} />
          <stop offset="1" stopColor="#FFF6DA" stopOpacity={0} />
        </linearGradient>
      </defs>
      <rect x={-50} y={horizon} width={w + 100} height={bottom - horizon + 60} fill={`url(#${id}g)`} />
      {rows.map((y, ri) => {
        const depthK = (y - horizon) / (bottom - horizon); // 0 far → 1 near
        const scale = pxPerM * (0.04 + 0.96 * depthK); // px per metre at this row
        const pts: string[] = [];
        const caps: React.ReactNode[] = [];
        const step = 18;
        for (let x = -40; x <= w + 40; x += step) {
          const xm = x / scale + ri * 7.3; // each row samples a different stretch of sea (no copy-paste rows)
          const s = gerstner(xm, t, waves);
          const yy = y - s.y * scale * 0.55;
          pts.push(`${x},${yy.toFixed(1)}`);
          // whitecap where the crest is near its top and steep; seeded so caps live and die with the crest
          const crest = s.y > 0.62 * waves[0].A * 1.4;
          const hsh = Math.sin(Math.floor(xm * 0.7) * 91.3 + ri * 17.1 + seed) * 43758.5;
          if (crest && hsh - Math.floor(hsh) < capChance) caps.push(<ellipse key={x} cx={x} cy={yy - 1} rx={(6 + depthK * 26) * (0.6 + bf.f * 0.08)} ry={1 + depthK * 4} fill={foam} opacity={0.55 + 0.35 * depthK} />);
        }
        const shade = 0.08 + 0.14 * (1 - depthK);
        return (
          <g key={ri}>
            <polyline points={pts.join(' ')} fill="none" stroke={ri % 2 ? '#FFFFFF' : '#06202E'} strokeOpacity={ri % 2 ? shade : 0.18 + 0.12 * depthK} strokeWidth={0.8 + depthK * 3.2} />
            {caps}
          </g>
        );
      })}
      {bf.f >= 7 && Array.from({length: 10}, (_, i) => <path key={i} d={`M ${(i * 131 + t * 40) % (w + 300) - 150} ${horizon + 120 + i * 140} q 120 -6 260 4`} stroke={foam} strokeWidth={3} opacity={0.35} fill="none" />)}
      {sunX != null && glitter > 0 && (
        <g opacity={glitter}>
          {Array.from({length: 70}, (_, i) => {
            const r = (k: number) => {
              const v = Math.sin((i + 1) * 71.3 * k + Math.floor(t * 8) * 0.37) * 43758.5;
              return v - Math.floor(v);
            };
            const yy = horizon + Math.pow(r(1), 1.6) * (bottom - horizon);
            const spread = 16 + (yy - horizon) * 0.22;
            return <rect key={i} x={sunX + (r(2) - 0.5) * spread * 2} y={yy} width={4 + (yy - horizon) * 0.03} height={1.5 + (yy - horizon) * 0.006} fill={`url(#${id}gl)`} opacity={r(3) > 0.45 ? 1 : 0} />;
          })}
        </g>
      )}
      {/* horizon haze */}
      <rect x={-50} y={horizon - 6} width={w + 100} height={22} fill={skyCol} opacity={0.5} style={{filter: 'blur(5px)'}} />
    </g>
  );
};
