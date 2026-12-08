// "One Eye Open" profile picture options (800 x 800; YouTube shows them as a circle)
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Face, MonsterHand} from './OneEyeBanner';

const S = 800;
const Defs: React.FC = () => (
  <defs>
    {['soft1:1', 'soft2:2', 'soft3:3', 'soft4:4', 'soft6:6', 'soft14:14', 'blurHand:0.9'].map((k) => { const [id, v] = k.split(':');
      return <filter key={id} id={id} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={v} /></filter>; })}
    <filter id="skinTex"><feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" seed="3" /><feColorMatrix type="saturate" values="0" /></filter>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="8" /><feColorMatrix type="saturate" values="0" /></filter>
    <radialGradient id="pVig" cx="0.5" cy="0.5" r="0.55"><stop offset="0.35" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.92" /></radialGradient>
    <radialGradient id="moonPool" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#5d7193" stopOpacity="0.55" /><stop offset="1" stopColor="#5d7193" stopOpacity="0" /></radialGradient>
  </defs>
);
const Finish: React.FC = () => (
  <>
    <rect width={S} height={S} filter="url(#grain)" opacity={0.06} style={{mixBlendMode: 'overlay'}} />
    <rect width={S} height={S} fill="url(#pVig)" />
  </>
);
const Wrap: React.FC<{children: React.ReactNode}> = ({children}) => (
  <AbsoluteFill style={{background: '#04060a'}}>
    <svg width={S} height={S} style={{position: 'absolute'}}><Defs />{children}<Finish /></svg>
  </AbsoluteFill>
);

// A — the letters O E O: the first O is a shut eye, the last O is wide open
export const OEOPfpA: React.FC = () => (
  <Wrap>
    <circle cx={400} cy={400} r={330} fill="url(#moonPool)" />
    <g transform="translate(400 400) scale(1.16) translate(-400 -400)">
    {/* closed-eye O */}
    <path d="M118 402 Q188 452 258 402" stroke="#dfe4ec" strokeWidth={16} fill="none" strokeLinecap="round" />
    {[0, 1, 2, 3, 4].map((i) => { const x = 136 + i * 26, y = 418 + Math.sin(((i + 0.5) / 5) * Math.PI) * 14;
      return <path key={i} d={`M${x} ${y} l${(i - 2) * 4} 22`} stroke="#dfe4ec" strokeWidth={7} strokeLinecap="round" />; })}
    {/* E */}
    <text x={400} y={448} textAnchor="middle" fontFamily="Cinzel, serif" fontWeight={700} fontSize={150} fill="#dfe4ec">E</text>
    {/* open-eye O */}
    <circle cx={612} cy={400} r={74} fill="none" stroke="#dfe4ec" strokeWidth={16} />
    <circle cx={612} cy={400} r={50} fill="#e9edf2" />
    <circle cx={600} cy={408} r={30} fill="#5b3f2a" /><circle cx={600} cy={408} r={15} fill="#050403" />
    <circle cx={592} cy={398} r={6} fill="#fff" />
    <path d="M562 384 Q612 360 662 384" stroke="#9b2b23" strokeWidth={2} fill="none" opacity={0.4} />
    </g>
  </Wrap>
);

// B — simple OEO monogram in the banner's lettering, lit by moonlight
export const OEOPfpB: React.FC = () => (
  <Wrap>
    <circle cx={400} cy={400} r={330} fill="url(#moonPool)" />
    <text x={400} y={462} textAnchor="middle" fontFamily="Cinzel, serif" fontWeight={700} fontSize={190} letterSpacing={18} fill="#dfe4ec"
      style={{filter: 'drop-shadow(0 0 18px rgba(170,195,230,0.4))'}}>OEO</text>
    <rect x={238} y={500} width={324} height={3} fill="#dfe4ec" opacity={0.5} />
  </Wrap>
);

// C — no letters: his one open eye, close up, in a stripe of rainy moonlight
export const OEOPfpC: React.FC = () => (
  <Wrap>
    <defs>
      <mask id="eyeStripe" maskUnits="userSpaceOnUse" x={0} y={0} width={S} height={S}>
        <rect width={S} height={S} fill="#fff" />
        <path d="M-40 300 L840 330 L840 500 L-40 470 Z" fill="#000" filter="url(#soft14)" />
      </mask>
    </defs>
    <g transform="translate(400 400) scale(5.7) translate(52 -4)"><Face /></g>
    <rect width={S} height={S} fill="#03060b" opacity={0.9} mask="url(#eyeStripe)" />
    <rect width={S} height={S} fill="#1d3a66" opacity={0.2} style={{mixBlendMode: 'soft-light'}} />
  </Wrap>
);

// D — no letters: the long hand reaching down out of the dark
export const OEOPfpD: React.FC = () => (
  <Wrap>
    <circle cx={400} cy={470} r={300} fill="url(#moonPool)" />
    <defs><linearGradient id="fArm" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#8a9097" /><stop offset="1" stopColor="#0b0d10" /></linearGradient></defs>
    <path d="M378 -10 L470 -10 Q466 90 462 176 L360 176 Q366 90 378 -10 Z" fill="url(#fArm)" transform="rotate(12 412 176)" />
    <g transform="translate(412 170) rotate(12) scale(3.6)"><MonsterHand place={false} /></g>
  </Wrap>
);

export const OEO_PFPS = {OEOPfpA, OEOPfpB, OEOPfpC, OEOPfpD};
