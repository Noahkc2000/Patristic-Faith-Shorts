import React from 'react';
import {random} from 'remotion';
import {mix, uidOf} from './Nature';

/*
  Daylight sea, built from what stylised-water research recommends:
  - depth gradient: hazy/light at the horizon, deeper and clearer near the camera
  - several wave "rhythms" of different size and speed added together (not one repeating zig-zag)
  - foam only where the wave peaks, as clumps of bubbles that thin out behind the crest
  - a lit face on each wave + a shadowed trough, so the water has form
  - sun glitter that twinkles in a column under the sun
*/

const smoothstep = (a: number, b: number, x: number) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

/** The afternoon sun: bright disc with a soft glow (screen-blended). */
export const Sun: React.FC<{x: number; y: number; r?: number; o?: number}> = ({x, y, r = 80, o = 1}) => {
  const id = uidOf();
  return (
    <g opacity={o} style={{mixBlendMode: 'screen'}}>
      <defs>
        <radialGradient id={`${id}g`}>
          <stop offset="0" stopColor="#FFFBE6" stopOpacity={0.95} />
          <stop offset="0.22" stopColor="#FFF1B8" stopOpacity={0.55} />
          <stop offset="1" stopColor="#FFE9A0" stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={x} cy={y} r={r * 4} fill={`url(#${id}g)`} />
      <circle cx={x} cy={y} r={r} fill="#FFFDF2" />
    </g>
  );
};

export const SeaBands: React.FC<{
  t: number;
  horizon: number;
  rows?: number;
  dark?: number;
  calm?: number;
  colors?: [string, string];
  sunX?: number;
  glitter?: number;
}> = ({t, horizon, rows = 11, dark = 0, calm = 0, colors = ['#86CFE0', '#0B5A8E'], sunX = 640, glitter = 1}) => {
  const id = uidOf();
  const [far, near] = colors;
  const mid = mix(far, near, 0.5);
  const bottom = 1990;
  const sunk = (c: string) => (dark > 0 ? mix(c, '#0B2A44', dark * 0.6) : c);

  return (
    <g>
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sunk(far)} />
          <stop offset="0.3" stopColor={sunk(mid)} />
          <stop offset="1" stopColor={sunk(near)} />
        </linearGradient>
        <linearGradient id={`${id}h`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F4FBFC" stopOpacity={0.9} />
          <stop offset="1" stopColor="#F4FBFC" stopOpacity={0} />
        </linearGradient>
        <filter id={`${id}b`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={34} />
        </filter>
      </defs>
      <rect x={-200} y={horizon} width={1480} height={bottom - horizon + 450} fill={`url(#${id}s)`} />
      <rect x={-200} y={horizon - 4} width={1480} height={110} fill={`url(#${id}h)`} opacity={0.6} />
      {/* warm sun reflection column */}
      <ellipse cx={sunX} cy={horizon + 420} rx={170} ry={430} fill="#FFF2C0" opacity={0.2 * glitter} filter={`url(#${id}b)`} style={{mixBlendMode: 'screen'}} />

      {Array.from({length: rows}).map((_, i) => {
        const d = i / (rows - 1);
        const y = horizon + 14 + Math.pow(d, 1.75) * (bottom - horizon);
        const amp = (7 + d * 78) * (1 - calm * 0.75);
        const L1 = 70 + d * 300;
        const L2 = 40 + d * 170;
        const L3 = 23 + d * 90;
        const sgn = i % 2 ? 1 : -0.85;
        const p1 = t * (0.45 + d * 0.9) * sgn + i * 1.9;
        const p2 = t * (0.7 + d * 0.5) * -sgn + i * 0.7;
        const p3 = t * (1.1 + d * 0.4) * sgn + i * 2.9;
        const pts: [number, number, number][] = [];
        for (let x = -200; x <= 1280; x += 14) {
          const crest = Math.pow(1 - Math.abs(Math.sin((x / L1) * Math.PI + p1)), 2.4);
          const sw = Math.sin((x / L2) * Math.PI + p2) * 0.5 + Math.sin((x / L3) * Math.PI + p3) * 0.25;
          pts.push([x, y - amp * (0.62 * crest + 0.22 * sw), crest]);
        }
        const line = pts.map((p) => `${p[0]} ${p[1].toFixed(1)}`).join(' L ');
        const fill = sunk(mix(far, near, 0.1 + d * 0.85 + (i % 2 ? 0.05 : -0.03)));
        const lit = mix(fill, '#D7F6F8', 0.6);
        const shade = mix(fill, '#06243E', 0.5);
        return (
          <g key={i}>
            <path d={`M ${line} L 1280 2500 L -200 2500 Z`} fill={fill} opacity={0.92} />
            {/* shadowed trough just below the crest line */}
            <path d={`M ${pts.map((p) => `${p[0]} ${(p[1] + amp * 0.45 + 4).toFixed(1)}`).join(' L ')}`} fill="none" stroke={shade} strokeWidth={5 + d * 20} opacity={0.22} />
            {/* lit face of the wave */}
            <path d={`M ${line}`} fill="none" stroke={lit} strokeWidth={2 + d * 9} opacity={0.75} />
            {/* foam only where the wave peaks: clumps of bubbles that thin out behind the crest */}
            {pts.map(([x, yy, crest], j) => {
              const f = smoothstep(0.78, 0.97, crest);
              if (f < 0.02) return null;
              const n = 3;
              return (
                <g key={j}>
                  <ellipse cx={x} cy={yy} rx={9 + d * 18} ry={2 + d * 5} fill="#fff" opacity={0.85 * f} />
                  {Array.from({length: n}).map((_, k) => {
                    const r1 = random(`fo${i}-${j}-${k}`);
                    const r2 = random(`fp${i}-${j}-${k}`);
                    return (
                      <circle
                        key={k}
                        cx={x + (r1 - 0.5) * 24 * (1 + d * 2)}
                        cy={yy + 4 + r2 * (10 + d * 30)}
                        r={(1.2 + d * 5) * (0.5 + r1)}
                        fill="#fff"
                        opacity={0.7 * f * (1 - r2 * 0.6)}
                      />
                    );
                  })}
                </g>
              );
            })}
          </g>
        );
      })}

      {/* sun glitter */}
      {Array.from({length: Math.round(60 * glitter)}).map((_, n) => {
        const rr = random(`g1${n}`);
        const yy = horizon + 20 + Math.pow(rr, 1.6) * (bottom - horizon - 60);
        const dd = (yy - horizon) / (bottom - horizon);
        const spread = 90 + dd * 560;
        const xx = sunX + (random(`g2${n}`) - 0.5) * spread * (0.5 + random(`g3${n}`));
        const tw = Math.pow(Math.max(0, Math.sin(t * (2.2 + random(`g4${n}`) * 3.2) + random(`g5${n}`) * 40)), 7);
        return <ellipse key={n} cx={xx} cy={yy} rx={3 + dd * 20} ry={1 + dd * 3.4} fill="#FFFDF0" opacity={tw * 0.95 * glitter} />;
      })}
    </g>
  );
};
