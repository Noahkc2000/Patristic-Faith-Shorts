/* FRESNEL WATER — a lake/sea surface that gets its brightness right (VISUAL_RESEARCH.md §4).
   Real water reflects only ~2 % of the sky when you look straight down, but almost 100 % at grazing angles near the horizon
   (Fresnel; Schlick's approximation). So: far water = a bright mirror of the horizon sky; near water = mostly the water's own
   deep colour with a little sky; wave marks get bigger, thicker and farther apart toward the camera (perspective); a
   glitter column runs from the sun to the viewer and widens as it comes closer; highlights only on crests facing the light.
   For storms, harbours and boats use the Python nature engine (engine/water.py) — this is the quick Remotion version. */
import React from 'react';
import {fresnelWater, mixc, noise1, rnd} from './noise';
import {SKY, TimeOfDay} from './Sky';

export const FresnelWater: React.FC<{t: number; tod: TimeOfDay; yH: number; yN?: number; w?: number; sunX?: number; deep?: string; marks?: number; glitter?: number; seed?: string; focal?: number}> =
  ({t, tod, yH, yN = 1920, w = 1080, sunX = 760, deep = '#0E2A3E', marks = 140, glitter = 1, seed = 'fw', focal = 1300}) => {
  const P = SKY[tod];
  const rows: React.ReactNode[] = [];
  const N = 48;
  for (let i = 0; i < N; i++) {
    const a = i / N, b = (i + 1) / N;
    const y0 = yH + (yN - yH) * a ** 1.8, y1 = yH + (yN - yH) * b ** 1.8;
    const view = Math.atan((y0 - yH + 1) / focal) / (Math.PI / 2);   // 0 at the horizon … larger toward the camera
    const F = fresnelWater(1 - view);              // incidence from the normal = 90° − depression angle
    // a steeper view reflects sky that is higher up (darker blue), the horizon reflects the horizon sky
    const skyRef = mixc(P.horizon, P.mid, Math.min(1, view * 6));
    rows.push(<rect key={i} x={-60} y={y0} width={w + 120} height={y1 - y0 + 1} fill={mixc(deep, skyRef, F)} />);
  }
  // perspective wave marks: crests (lit) and troughs (dark) — rows packed near the horizon, spread near the camera
  const wm: React.ReactNode[] = [];
  for (let i = 0; i < marks; i++) {
    const r = rnd(`${seed}r${i}`);
    const p = r ** 1.9;                                                 // more marks far away (they are smaller)
    const y = yH + 3 + (yN - yH) * p;
    const s = 0.15 + 2.2 * p;
    const drift = t * (6 + 30 * p);
    const x = ((rnd(`${seed}x${i}`) * (w + 300) + drift) % (w + 300)) - 150;
    const len = (14 + 50 * rnd(`${seed}l${i}`)) * s;
    const lit = rnd(`${seed}c${i}`) > 0.45;
    const nearSun = Math.exp(-(((x - sunX) / (120 + 500 * p)) ** 2));
    const col = lit ? mixc(P.horizon, P.sun, 0.35 + 0.6 * nearSun) : mixc(deep, '#000000', 0.25);
    const bob = Math.sin(t * 1.6 + i) * 1.5 * s;
    wm.push(<path key={i} d={`M ${x - len / 2} ${y + bob} Q ${x} ${y + bob - 3 * s} ${x + len / 2} ${y + bob}`} stroke={col} strokeWidth={Math.max(0.8, 2.2 * s)} fill="none" strokeLinecap="round" opacity={lit ? 0.55 + 0.4 * nearSun : 0.35} />);
  }
  // sun glitter column (only when the sun is up)
  const gl: React.ReactNode[] = [];
  if (glitter > 0 && tod !== 'storm' && tod !== 'overcast') {
    for (let i = 0; i < 220 * glitter; i++) {
      const p = rnd(`${seed}gp${i}`) ** 1.4;
      const y = yH + 2 + (yN - yH) * p;
      const spreadW = 30 + 340 * p;
      const x = sunX + (noise1(i * 0.37, seed) * 0.7 + (rnd(`${seed}gx${i}`) - 0.5)) * spreadW;
      const on = Math.max(0, Math.sin(t * (5 + rnd(`${seed}gf${i}`) * 9) + i * 2.3));
      const L = (3 + 14 * p) * (0.5 + rnd(`${seed}gl${i}`));
      if (on < 0.35) continue;
      gl.push(<rect key={i} x={x - L / 2} y={y} width={L} height={Math.max(1, 2.4 * p + 0.6)} rx={1} fill={P.sun} opacity={on * (1 - p * 0.35)} />);
    }
  }
  return (
    <g>
      {rows}
      {wm}
      <g style={{mixBlendMode: 'screen'}}>{gl}</g>
      <line x1={-60} x2={w + 60} y1={yH} y2={yH} stroke={mixc(P.horizon, '#FFFFFF', 0.35)} strokeWidth={1.5} opacity={0.6} />
    </g>
  );
};

/** A mirrored, darker, wobbling copy of anything standing on the shore (pass the same elements as children). Use under
    FresnelWater's marks: draw FresnelWater, then <WaterReflection>, then boats IN the water. */
export const WaterReflection: React.FC<{mirrorY: number; t: number; children: React.ReactNode; y0: number; y1: number; o?: number; w?: number}> = ({mirrorY, t, children, y0, y1, o = 0.45, w = 1080}) => {
  const id = React.useId().replace(/:/g, '');
  const bf = 0.008 + 0.0015 * Math.sin(t * 1.3);
  return (
    <g opacity={o}>
      <defs>
        <clipPath id={`${id}c`}><rect x={-60} y={y0} width={w + 120} height={y1 - y0} /></clipPath>
        <filter id={`${id}w`} x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency={`${bf} ${bf * 7}`} numOctaves={2} seed={5} /><feDisplacementMap in="SourceGraphic" scale={10} xChannelSelector="R" yChannelSelector="G" /></filter>
      </defs>
      <g clipPath={`url(#${id}c)`}><g filter={`url(#${id}w)`} transform={`translate(0 ${2 * mirrorY}) scale(1 -1)`}>{children}</g></g>
    </g>
  );
};
