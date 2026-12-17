// Hard to Fathom channel banner (2560x1440). Everything that matters sits inside YouTube's 1546x423 centre safe area
// (x 507-2053, y 508-931). One loop = 180 frames (6 s at 30 fps); all motion is periodic so the loop is seamless.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import '@fontsource/montserrat/600.css';
import '@fontsource/montserrat/800.css';
import '@fontsource/montserrat/900.css';
import {C, TAU, Mascot} from './Mascot';
import {Gears, Bolt, Rocket, Molecule, Ship, Heartbeat, Pill, Flame, Sounding, QMark, Spark} from './Things';

export const LOOP = 180;
const HX = 870, CUT = 652, S = 0.62; // kid: centre x, y of the cut line, scale
const BRAIN = {x: HX, y: CUT - 70};

type Item = {x: number; y: number; s: number; ph: number; el: (t: number) => React.ReactNode};
const ITEMS: Item[] = [
  // left arc
  {x: 718, y: 550, s: 0.7, ph: 0.1, el: (t) => <Bolt t={t} />},
  {x: 640, y: 606, s: 1.0, ph: 0.35, el: (t) => <Gears t={t} />},
  {x: 614, y: 742, s: 0.96, ph: 0.6, el: (t) => <Heartbeat t={t} />},
  {x: 628, y: 866, s: 0.82, ph: 0.85, el: (t) => <Pill t={t} />},
  // right arc
  {x: 1046, y: 554, s: 0.8, ph: 0.2, el: (t) => <Rocket t={t} />},
  {x: 1110, y: 628, s: 0.92, ph: 0.45, el: (t) => <Molecule t={t} />},
  {x: 1132, y: 768, s: 0.95, ph: 0.7, el: (t) => <Ship t={t} />},
  {x: 1168, y: 884, s: 0.74, ph: 0.95, el: (t) => <Flame t={t} />},
  // above the strip (seen on TVs only)
  {x: 960, y: 370, s: 1.0, ph: 0.5, el: (t) => <Sounding t={t} />},
  {x: 700, y: 410, s: 0.9, ph: 0.15, el: () => <QMark color={C.orange} />},
  {x: 1040, y: 400, s: 0.8, ph: 0.8, el: () => <QMark />},
];

// small things that keep rising out of the brain and fading (two per loop each)
const RISERS = Array.from({length: 12}, (_, i) => {
  const r = (k: number) => ((Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;
  const ang = (-90 + (r(1) - 0.5) * 150) * (Math.PI / 180);
  return {i, ang, dist: 210 + 120 * r(2), x0: (r(3) - 0.5) * 120, kind: i % 4, off: i / 12};
});

export const Background: React.FC<{t: number; w: number; h: number; rays?: {x: number; y: number}}> = ({t, w, h, rays}) => (
  <svg width={w} height={h} style={{position: 'absolute', inset: 0}}>
    <defs>
      <linearGradient id="bgG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={C.bgTop} /><stop offset="0.55" stopColor="#0F1E28" /><stop offset="1" stopColor={C.bgBot} />
      </linearGradient>
      <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor={C.cyan} stopOpacity={0.22} /><stop offset="1" stopColor={C.cyan} stopOpacity={0} />
      </radialGradient>
      <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" /><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.04 0" /></filter>
    </defs>
    <rect width={w} height={h} fill="url(#bgG)" />
    {rays && (
      <g transform={`rotate(${t * (360 / 14)} ${rays.x} ${rays.y})`}>
        {Array.from({length: 28}, (_, i) => {
          const a0 = (i / 28) * TAU, a1 = a0 + TAU / 56, R = 1600;
          return i % 2 ? null : <path key={i} d={`M ${rays.x} ${rays.y} L ${rays.x + R * Math.cos(a0)} ${rays.y + R * Math.sin(a0)} L ${rays.x + R * Math.cos(a1)} ${rays.y + R * Math.sin(a1)} Z`} fill="#9FC3D6" opacity={0.035} />;
        })}
      </g>
    )}
    {rays && <ellipse cx={rays.x} cy={rays.y + 60} rx={520} ry={520} fill="url(#glow)" />}
    <rect width={w} height={h} filter="url(#grain)" />
  </svg>
);

export const Banner: React.FC = () => {
  const f = useCurrentFrame();
  const t = (f % LOOP) / LOOP;
  const bob = 5 * Math.sin(t * TAU * 2), tilt = 1.3 * Math.sin(t * TAU);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Background t={t} w={2560} h={1440} rays={BRAIN} />
      <svg width={2560} height={1440} style={{position: 'absolute', inset: 0}}>
        {/* faint fathom soundings (same device as the first banner), kept to the far margins */}
        {Array.from({length: 14}, (_, i) => {
          const y = 140 + i * 92, o = 0.09 - i * 0.005;
          return (
            <g key={i}>
              <line x1={0} y1={y} x2={430} y2={y} stroke="#9FC3D6" strokeOpacity={o} strokeWidth={2} />
              <line x1={2130} y1={y} x2={2560} y2={y} stroke="#9FC3D6" strokeOpacity={o} strokeWidth={2} />
              {i % 2 === 0 && <text x={2380} y={y - 10} fontFamily="Montserrat" fontWeight={600} fontSize={22} fill="#9FC3D6" fillOpacity={o * 2.2}>{i * 5} fm</text>}
            </g>
          );
        })}
        {/* risers */}
        {RISERS.map((r) => {
          const p = (t * 2 + r.off) % 1, e = 1 - Math.pow(1 - p, 2);
          const x = BRAIN.x + r.x0 * 0.4 + Math.cos(r.ang) * r.dist * e;
          const y = BRAIN.y - 40 + Math.sin(r.ang) * r.dist * e;
          const o = Math.sin(Math.PI * p), s = 0.35 + 0.5 * e;
          return (
            <g key={r.i} transform={`translate(${x} ${y}) scale(${s})`} opacity={o * 0.9}>
              {r.kind === 0 ? <QMark size={60} /> : r.kind === 1 ? <Spark r={16} /> : r.kind === 2 ? <Spark r={12} color={C.yellow} /> : <circle r={9} fill="none" stroke={C.cyanLt} strokeWidth={4} />}
            </g>
          );
        })}
        {ITEMS.map((it, i) => {
          const dy = 9 * Math.sin((t + it.ph) * TAU), dx = 4 * Math.cos((t + it.ph) * TAU);
          return <g key={i} transform={`translate(${it.x + dx} ${it.y + dy}) scale(${it.s})`}>{it.el(t)}</g>;
        })}
        <g transform={`translate(${HX} ${CUT + bob}) rotate(${tilt} 0 300) scale(${S})`}>
          <Mascot t={t} id="ban" />
        </g>
        {/* the shirt sinks into the dark below the banner strip (only TVs show this part) */}
        <defs><linearGradient id="fadeBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.bgBot} stopOpacity={0} /><stop offset="1" stopColor={C.bgBot} stopOpacity={0.75} /></linearGradient></defs>
        <rect x={0} y={1000} width={2560} height={440} fill="url(#fadeBody)" />
        {/* wordmark */}
        <g transform="translate(1250 0)">
          <text x={0} y={574} fontFamily="Montserrat" fontWeight={600} fontSize={26} letterSpacing={4.5} fill={C.grey}>TRUE STORIES · HIDDEN SCIENCE · IN 3D</text>
          <text x={-6} y={704} fontFamily="Montserrat" fontWeight={900} fontSize={128} letterSpacing={2} fill={C.white}>HARD TO</text>
          <text x={-8} y={846} fontFamily="Montserrat" fontWeight={900} fontSize={156} letterSpacing={2} fill={C.orange}>FATHOM</text>
          <text x={0} y={912} fontFamily="Montserrat" fontWeight={600} fontSize={44} letterSpacing={1} fill={C.greyLt}>Hard to believe. Easy to see.</text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
