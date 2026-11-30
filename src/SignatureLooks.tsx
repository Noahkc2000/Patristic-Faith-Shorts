import React from 'react';
import {AbsoluteFill, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT} from './theme';
import {Person} from './characters/Person';
import {BASIL, WOMAN_4C} from './characters/cast';
import {Lamp} from './props/Objects';

/* Concept sheet: six signature directions for the channel, each with the same two characters. */
const PW = 515, PH = 580;
const panels = [
  {x: 20, y: 120}, {x: 545, y: 120}, {x: 20, y: 720}, {x: 545, y: 720}, {x: 20, y: 1320}, {x: 545, y: 1320},
];
const Title: React.FC<{x: number; y: number; a: string; b: string; light?: boolean}> = ({x, y, a, b, light}) => (
  <g>
    <rect x={x + 10} y={y + 10} width={PW - 20} height={66} rx={10} fill={light ? 'rgba(255,250,235,0.92)' : 'rgba(27,22,17,0.78)'} />
    <text x={x + PW / 2} y={y + 40} textAnchor="middle" fontFamily={FONT.title} fontWeight={700} fontSize={26} fill={light ? C.ink : '#F6E7B8'}>{a}</text>
    <text x={x + PW / 2} y={y + 66} textAnchor="middle" fontFamily={FONT.quote} fontStyle="italic" fontSize={21} fill={light ? '#6A5A44' : '#E9DFC8'}>{b}</text>
  </g>
);

export const SignatureLooks: React.FC = () => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const pair = (x: number, y: number, props: Record<string, unknown> = {}) => (
    <>
      <Person look={BASIL} x={x + 165} y={y + 555} scale={0.42} t={t} seed={1} expression="peaceful" pose="idle" {...props} />
      <Person look={WOMAN_4C} x={x + 365} y={y + 560} scale={0.4} t={t} seed={7} expression="smile" pose="idle" {...props} />
    </>
  );
  const [A, B, Cc, D, E, F] = panels;
  return (
    <AbsoluteFill style={{background: '#F6EFE0'}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <defs>
          <clipPath id="sl-a"><rect x={A.x} y={A.y} width={PW} height={PH} rx={16} /></clipPath>
          <clipPath id="sl-b"><rect x={B.x} y={B.y} width={PW} height={PH} rx={16} /></clipPath>
          <clipPath id="sl-c"><rect x={Cc.x} y={Cc.y} width={PW} height={PH} rx={16} /></clipPath>
          <clipPath id="sl-d"><rect x={D.x} y={D.y} width={PW} height={PH} rx={16} /></clipPath>
          <clipPath id="sl-e"><rect x={E.x} y={E.y} width={PW} height={PH} rx={16} /></clipPath>
          <clipPath id="sl-f"><rect x={F.x} y={F.y} width={PW} height={PH} rx={16} /></clipPath>
          <linearGradient id="sl-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E8C75E" /><stop offset="1" stopColor="#B88A2A" /></linearGradient>
          <radialGradient id="sl-lamp" cx="0.1" cy="0.33" r="1.0"><stop offset="0" stopColor="#FFC870" stopOpacity={0.55} /><stop offset="0.45" stopColor="#B86A2A" stopOpacity={0.15} /><stop offset="1" stopColor="#120A05" stopOpacity={0.75} /></radialGradient>
          <linearGradient id="sl-dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3A2A5A" /><stop offset="0.55" stopColor="#D9744A" /><stop offset="1" stopColor="#F4C56A" /></linearGradient>
          <filter id="sl-paper" x="-20%" y="-20%" width="140%" height="140%">
            <feMorphology in="SourceAlpha" operator="dilate" radius={7} result="fat" />
            <feFlood floodColor="#FFFDF6" /><feComposite in2="fat" operator="in" result="edge" />
            <feMerge result="cut"><feMergeNode in="edge" /><feMergeNode in="SourceGraphic" /></feMerge>
            <feDropShadow in="cut" dx={8} dy={10} stdDeviation={6} floodColor="#3A2A14" floodOpacity={0.45} />
          </filter>
          <filter id="sl-silhouette" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0.10  0 0 0 0 0.07  0 0 0 0 0.05  0 0 0 1 0" /></filter>
          <pattern id="sl-mosaic" width="22" height="22" patternUnits="userSpaceOnUse">
            <rect width="22" height="22" fill="#D7B04A" /><rect x="1" y="1" width="9" height="9" fill="#DDB852" /><rect x="12" y="1" width="9" height="9" fill="#D3AA44" /><rect x="1" y="12" width="9" height="9" fill="#D0A642" /><rect x="12" y="12" width="9" height="9" fill="#DBB650" />
          </pattern>
        </defs>
        <text x={540} y={80} textAnchor="middle" fontFamily={FONT.title} fontWeight={900} fontSize={46} fill={C.blue}>SIGNATURE LOOK IDEAS</text>

        {/* A · Current Storybook (reference) */}
        <g clipPath="url(#sl-a)">
          <rect x={A.x} y={A.y} width={PW} height={PH} fill="#9CC7E8" />
          <rect x={A.x} y={A.y + 400} width={PW} height={180} fill="#D9B987" />
          {pair(A.x, A.y, {faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1]})}
          <Title x={A.x} y={A.y} a="A · STORYBOOK (current)" b="friendly, but generic" light />
        </g>

        {/* B · Living Icon */}
        <g clipPath="url(#sl-b)">
          <rect x={B.x} y={B.y} width={PW} height={PH} fill="url(#sl-mosaic)" />
          <rect x={B.x + 16} y={B.y + 90} width={PW - 32} height={PH - 106} fill="none" stroke="#9E2B22" strokeWidth={8} />
          <rect x={B.x + 28} y={B.y + 102} width={PW - 56} height={PH - 130} fill="none" stroke="#1B1611" strokeWidth={2} />
          <rect x={B.x} y={B.y + 470} width={PW} height={110} fill="#3E5A3A" />
          {pair(B.x, B.y, {faceStyle: 'almond', headScale: 1.0, headStretch: [0.86, 1.12]})}
          <text x={B.x + 165} y={B.y + 150} textAnchor="middle" fontFamily={FONT.title} fontWeight={700} fontSize={24} fill="#9E2B22">ST. BASIL</text>
          <Title x={B.x} y={B.y} a="B · LIVING ICON" b="icon faces, gold mosaic, red frame" light />
        </g>

        {/* C · Lamplight */}
        <g clipPath="url(#sl-c)">
          <rect x={Cc.x} y={Cc.y} width={PW} height={PH} fill="#4A3220" />
          {Array.from({length: 8}).map((_, i) => <line key={i} x1={Cc.x} y1={Cc.y + 100 + i * 60} x2={Cc.x + PW} y2={Cc.y + 100 + i * 60} stroke="#2E1E12" strokeWidth={4} opacity={0.6} />)}
          <rect x={Cc.x} y={Cc.y + 500} width={PW} height={80} fill="#2E1E12" />
          {pair(Cc.x, Cc.y, {faceStyle: 'storybook', headScale: 1.06, headStretch: [0.9, 1.1]})}
          <rect x={Cc.x} y={Cc.y} width={PW} height={PH} fill="url(#sl-lamp)" />
          <rect x={Cc.x} y={Cc.y + 300} width={90} height={18} fill="#2E1E12" /><Lamp x={Cc.x + 46} y={Cc.y + 300} t={t} s={1.1} />
          <Title x={Cc.x} y={Cc.y} a="C · LAMPLIGHT" b="one warm light, deep shadows" />
        </g>

        {/* D · Paper cut-out */}
        <g clipPath="url(#sl-d)">
          <rect x={D.x} y={D.y} width={PW} height={PH} fill="#E9DCBC" />
          {Array.from({length: 40}).map((_, i) => <circle key={i} cx={D.x + random(`pf${i}`) * PW} cy={D.y + random(`pg${i}`) * PH} r={1.5 + random(`ph${i}`) * 2} fill="#C8B48A" opacity={0.6} />)}
          <path d={`M ${D.x} ${D.y + 470} Q ${D.x + 140} ${D.y + 430} ${D.x + 260} ${D.y + 465} T ${D.x + PW} ${D.y + 455} L ${D.x + PW} ${D.y + PH} L ${D.x} ${D.y + PH} Z`} fill="#B79A62" filter="url(#sl-paper)" />
          <g filter="url(#sl-paper)">{pair(D.x, D.y, {faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1]})}</g>
          <Title x={D.x} y={D.y} a="D · PAPER CUT-OUT" b="white cut edges, soft shadows" light />
        </g>

        {/* E · Illuminated manuscript */}
        <g clipPath="url(#sl-e)">
          <rect x={E.x} y={E.y} width={PW} height={PH} fill="#F1E3BE" />
          <rect x={E.x + 18} y={E.y + 88} width={PW - 36} height={PH - 104} fill="none" stroke="#9E2B22" strokeWidth={5} />
          <rect x={E.x + 28} y={E.y + 98} width={PW - 56} height={PH - 124} fill="none" stroke="#1F3A93" strokeWidth={3} />
          {Array.from({length: 7}).map((_, i) => (
            <g key={i} transform={`translate(${E.x + 23} ${E.y + 120 + i * 62})`}>
              <path d="M 0 0 q 14 16 0 32 q -14 16 0 32" fill="none" stroke="#3E6B3A" strokeWidth={4} />
              <ellipse cx={8} cy={16} rx={7} ry={4} fill="#3E6B3A" transform="rotate(30 8 16)" />
            </g>
          ))}
          <path d={`M ${E.x + 70} ${E.y + 560} L ${E.x + 70} ${E.y + 250} Q ${E.x + 257} ${E.y + 120} ${E.x + 445} ${E.y + 250} L ${E.x + 445} ${E.y + 560} Z`} fill="#2D4A8A" stroke="#C9A227" strokeWidth={10} />
          {Array.from({length: 18}).map((_, i) => <circle key={i} cx={E.x + 90 + random(`ms${i}`) * 340} cy={E.y + 230 + random(`mt${i}`) * 140} r={2.5} fill="#F2D77A" />)}
          {pair(E.x, E.y, {faceStyle: 'storybook', headScale: 1.1, headStretch: [0.9, 1.1]})}
          <rect x={E.x + 40} y={E.y + 104} width={64} height={70} fill="#9E2B22" stroke="#C9A227" strokeWidth={4} />
          <text x={E.x + 72} y={E.y + 160} textAnchor="middle" fontFamily={FONT.title} fontWeight={900} fontSize={56} fill="#E8C75E">N</text>
          <Title x={E.x} y={E.y} a="E · ILLUMINATED PAGE" b="every story told on a manuscript" light />
        </g>

        {/* F · Shadow play */}
        <g clipPath="url(#sl-f)">
          <rect x={F.x} y={F.y} width={PW} height={PH} fill="url(#sl-dusk)" />
          <circle cx={F.x + 380} cy={F.y + 330} r={70} fill="#FFE8A8" opacity={0.9} />
          <path d={`M ${F.x} ${F.y + 500} Q ${F.x + 160} ${F.y + 455} ${F.x + 300} ${F.y + 490} T ${F.x + PW} ${F.y + 480} L ${F.x + PW} ${F.y + PH} L ${F.x} ${F.y + PH} Z`} fill="#1B1210" />
          <g filter="url(#sl-silhouette)">{pair(F.x, F.y, {faceStyle: 'storybook', headScale: 1.0, headStretch: [0.9, 1.1]})}</g>
          <Title x={F.x} y={F.y} a="F · SHADOW PLAY" b="silhouettes for dramatic moments" />
        </g>
        {panels.map((p, i) => <rect key={i} x={p.x} y={p.y} width={PW} height={PH} rx={16} fill="none" stroke="#C9B48A" strokeWidth={3} />)}
      </svg>
    </AbsoluteFill>
  );
};
