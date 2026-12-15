import React from 'react';
import {AbsoluteFill} from 'remotion';
import {uidOf} from '../props/Nature';
import {BronzeStand, HeroFlame, HeroLamp} from './BrandProps';

/* PROFILE PICTURE (owner 2026-12-05, name "Lampstand"). 800x800; YouTube shows it as a CIRCLE, down to ~40 px.
   One simple idea that reads at any size: a lit clay lamp, warm against deep navy. No text, no cross (for every Christian).
   ProfileLamp      — the illustrated lamp seen from a little above (round body, spout, tall flame): reads best at 40 px.
   ProfileLampstand — the lamp on the bronze stand (matches the name, but too thin at small sizes: not recommended).
   (A flat gold outline emblem was also tried: it read as a bottle, so it was dropped.) */

const Back: React.FC<{gx: number; gy: number; r?: number}> = ({gx, gy, r = 380}) => {
  const id = uidOf();
  return (
    <g>
      <defs>
        <radialGradient id={`${id}n`} cx={400} cy={400} r={570} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#24305A" /><stop offset="0.55" stopColor="#141C3C" /><stop offset="1" stopColor="#080C1C" />
        </radialGradient>
        <radialGradient id={`${id}w`} cx={gx} cy={gy} r={r} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFC060" stopOpacity={0.6} /><stop offset="0.3" stopColor="#FFA040" stopOpacity={0.22} /><stop offset="0.7" stopColor="#FF9030" stopOpacity={0.05} /><stop offset="1" stopColor="#FF9030" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect width={800} height={800} fill={`url(#${id}n)`} />
      <circle cx={gx} cy={gy} r={r} fill={`url(#${id}w)`} style={{mixBlendMode: 'screen'}} />
    </g>
  );
};

/** Gold ring just inside YouTube's circle crop, so the icon has a clean edge in the feed. */
const Ring: React.FC = () => (
  <g>
    <circle cx={400} cy={400} r={386} fill="none" stroke="#080C1C" strokeWidth={14} />
    <circle cx={400} cy={400} r={377} fill="none" stroke="#C9A24A" strokeWidth={7} opacity={0.9} />
  </g>
);

/** Points around an ellipse from angle a0 to a1 (radians, 0 = right, PI/2 = front/down on screen). */
const arc = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n = 24) =>
  Array.from({length: n + 1}).map((_, i) => { const a = a0 + ((a1 - a0) * i) / n; return `${(cx + rx * Math.cos(a)).toFixed(1)} ${(cy + ry * Math.sin(a)).toFixed(1)}`; });

/** A Roman clay oil lamp seen from about 30° above: round body with a sunken discus and filling hole, a spout to the
    right with the wick and flame, a ring handle at the back. Body centre at (x, y). */
export const LampTop: React.FC<{x: number; y: number; s?: number; t: number; flame?: number}> = ({x, y, s = 1, t, flame = 1.7}) => {
  const id = uidOf();
  const RX = 150, RY = 62, D = 46;                      // top ellipse radii and wall height
  const ink = '#1B1208';
  const wall = `M ${arc(0, D, RX, RY, 0, Math.PI).join(' L ')} L ${-RX} 0 L ${arc(0, 0, RX, RY, Math.PI, 0).join(' L ')} Z`;
  const top = `M ${arc(0, 0, RX, RY, 0, Math.PI * 2, 48).join(' L ')} Z`;
  // spout: top face tapering to a round tip at (206, -6); side face under it
  const nozTop = `M 96 -46 C 140 -40 176 -34 204 -30 C 232 -27 236 16 206 18 C 176 20 140 26 104 44 Z`;
  const nozSide = `M 104 44 C 140 26 176 20 206 18 C 222 17 230 26 224 40 C 218 52 206 56 194 56 C 160 58 136 70 112 84 Z`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <linearGradient id={`${id}w`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#4A2210" /><stop offset="0.55" stopColor="#9A4E28" /><stop offset="1" stopColor="#D88850" /></linearGradient>
        <linearGradient id={`${id}t`} x1="0" y1="0" x2="1" y2="0.3"><stop offset="0" stopColor="#A85A30" /><stop offset="0.6" stopColor="#D88A55" /><stop offset="1" stopColor="#F2B07A" /></linearGradient>
        <radialGradient id={`${id}d`} cx="0.55" cy="0.4" r="0.7"><stop offset="0" stopColor="#B86434" /><stop offset="1" stopColor="#7A3A1A" /></radialGradient>
        <filter id={`${id}b`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={8} /></filter>
      </defs>
      {/* contact shadow */}
      <ellipse cx={30} cy={D + 50} rx={210} ry={26} fill="#000" opacity={0.5} filter={`url(#${id}b)`} />
      {/* ring handle at the back left */}
      <path d="M -132 -34 C -200 -60 -214 6 -146 18" fill="none" stroke={ink} strokeWidth={30} strokeLinecap="round" />
      <path d="M -132 -34 C -200 -60 -214 6 -146 18" fill="none" stroke="#8A4422" strokeWidth={17} strokeLinecap="round" />
      <path d="M -150 -44 C -184 -52 -196 -26 -192 -12" fill="none" stroke="#E0A070" strokeWidth={5} strokeLinecap="round" opacity={0.7} />
      {/* body wall and spout; the spout top is drawn first so the body's top hides its joining edge */}
      <path d={wall} fill={`url(#${id}w)`} stroke={ink} strokeWidth={8} strokeLinejoin="round" />
      <path d={nozSide} fill="#B8683A" />
      <path d={nozSide.replace(' Z', '')} fill="none" stroke={ink} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
      <path d={nozTop} fill={`url(#${id}t)`} stroke={ink} strokeWidth={8} strokeLinejoin="round" />
      <path d={top} fill={`url(#${id}t)`} />
      {/* the body's rim outline, broken where the spout grows out of it */}
      <path d={`M ${arc(0, 0, RX, RY, 0.805, Math.PI * 2 - 0.876, 40).join(' L ')}`} fill="none" stroke={ink} strokeWidth={8} strokeLinecap="round" />
      <path d={`M ${arc(0, 0, RX, RY, -0.876, 0.805, 10).join(' L ')}`} fill="none" stroke="#7A3A1A" strokeWidth={3} opacity={0.5} />
      {/* sunken discus with a moulded ring and the filling hole */}
      <ellipse cx={-6} cy={-2} rx={104} ry={40} fill={`url(#${id}d)`} stroke="#5A2810" strokeWidth={5} />
      <ellipse cx={-6} cy={1} rx={104} ry={40} fill="none" stroke="#F4BC88" strokeWidth={3} opacity={0.5} strokeDasharray="0 0" />
      <ellipse cx={-10} cy={2} rx={74} ry={27} fill="none" stroke="#6A3014" strokeWidth={3} opacity={0.7} />
      <ellipse cx={-14} cy={4} rx={18} ry={8} fill="#2A0E04" stroke={ink} strokeWidth={4} />
      {/* channel from the discus to the wick */}
      <path d="M 96 -4 C 130 -6 160 -6 186 -6" stroke="#6A3014" strokeWidth={5} fill="none" opacity={0.65} strokeLinecap="round" />
      {/* the flame lights the near rim and the spout */}
      <path d={`M ${arc(0, 0, RX, RY, -1.35, -0.95, 10).join(' L ')}`} fill="none" stroke="#FFD8A0" strokeWidth={5} opacity={0.7} strokeLinecap="round" />
      <path d="M 110 -40 C 150 -34 180 -30 204 -27" fill="none" stroke="#FFE2B0" strokeWidth={4} opacity={0.75} strokeLinecap="round" />
      {/* wick hole and flame */}
      <ellipse cx={204} cy={-6} rx={15} ry={8} fill="#1A0804" stroke={ink} strokeWidth={3} />
      <HeroFlame x={204} y={-8} s={flame} t={t} bloom={0.42} />
    </g>
  );
};

export const ProfileLamp: React.FC = () => (
  <AbsoluteFill style={{background: '#080C1C'}}>
    <svg viewBox="0 0 800 800" width={800} height={800}>
      <Back gx={608} gy={330} r={330} />
      <LampTop x={372} y={446} s={1.18} t={0.55} flame={1.75} />
      <Ring />
    </svg>
  </AbsoluteFill>
);

export const ProfileLampstand: React.FC = () => (
  <AbsoluteFill style={{background: '#080C1C'}}>
    <svg viewBox="0 0 800 800" width={800} height={800}>
      <Back gx={470} gy={260} r={380} />
      <BronzeStand x={400} y={690} h={330} s={1.15} dim={0.35} />
      <HeroLamp x={386} y={690 - 330 * 1.15 - 4} s={1.55} t={0.55} bloom={0.5} flameScale={1.4} />
      <Ring />
    </svg>
  </AbsoluteFill>
);

/** PROFILE PICTURE v2 (owner 2026-12-15: "make it even more professional"). Same idea (a lit clay lamp on deep navy) with:
    a bigger lamp centred as a whole (lamp + flame) so it fills the circle at 40 px; the flame's warm light lying on a dark
    surface under the lamp (it sits ON something, never floats); a soft warm aura so the flame is the brightest point; a
    clean double ring (thin gold line + fine bright inner line); fine grain so the navy gradient never bands. */
export const ProfileLamp2: React.FC = () => {
  const id = 'pf2';
  return (
    <AbsoluteFill style={{background: '#070B1A'}}>
      <svg viewBox="0 0 800 800" width={800} height={800}>
        <defs>
          <radialGradient id={`${id}n`} cx={430} cy={330} r={600} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#263462" /><stop offset="0.5" stopColor="#152046" /><stop offset="1" stopColor="#070B1A" />
          </radialGradient>
          <radialGradient id={`${id}a`} cx={598} cy={300} r={300} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#FFC870" stopOpacity={0.55} /><stop offset="0.35" stopColor="#FFA048" stopOpacity={0.2} /><stop offset="1" stopColor="#FF9030" stopOpacity={0} />
          </radialGradient>
          <radialGradient id={`${id}p`} cx={520} cy={600} r={340} gradientUnits="userSpaceOnUse" gradientTransform="translate(0 420) scale(1 0.3)">
            <stop offset="0" stopColor="#FFB860" stopOpacity={0.6} /><stop offset="0.6" stopColor="#C87838" stopOpacity={0.12} /><stop offset="1" stopColor="#000" stopOpacity={0} />
          </radialGradient>
          <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1A1626" /><stop offset="1" stopColor="#06070E" /></linearGradient>
          <filter id={`${id}g`}><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={4} /><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.05 0" /></filter>
          <clipPath id={`${id}c`}><circle cx={400} cy={400} r={372} /></clipPath>
        </defs>
        <rect width={800} height={800} fill={`url(#${id}n)`} />
        <g clipPath={`url(#${id}c)`}>
          {/* a dark surface the lamp stands on: its far edge is a soft horizon, lit warm where the flame reaches */}
          <path d="M 0 560 Q 400 540 800 560 L 800 800 L 0 800 Z" fill={`url(#${id}s)`} />
          <path d="M 0 560 Q 400 540 800 560" fill="none" stroke="#3A3046" strokeWidth={2} opacity={0.6} />
          <rect width={800} height={800} fill={`url(#${id}p)`} style={{mixBlendMode: 'screen'}} />
          <circle cx={598} cy={300} r={300} fill={`url(#${id}a)`} style={{mixBlendMode: 'screen'}} />
        </g>
        <LampTop x={372} y={482} s={1.22} t={0.55} flame={1.75} />
        <rect width={800} height={800} filter={`url(#${id}g)`} opacity={0.9} />
        <circle cx={400} cy={400} r={388} fill="none" stroke="#070B1A" strokeWidth={14} />
        <circle cx={400} cy={400} r={379} fill="none" stroke="#C9A24A" strokeWidth={6} />
        <circle cx={400} cy={400} r={370} fill="none" stroke="#F2D58A" strokeWidth={1.5} opacity={0.55} />
      </svg>
    </AbsoluteFill>
  );
};
