import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {C, FONT} from '../theme';
import {Look, Person, Pose} from '../characters/Person';
import {uidOf} from '../props/Nature';

/* ---------- Signature look pieces: Lamplight, Living Icon card, Illuminated Page frame ---------- */

/** Lamplight: darkens the scene except where real light sources are (a lamp, a window). Place last inside a Stage. */
export const Lamplit: React.FC<{lights: {x: number; y: number; r: number}[]; darkness?: number; warmth?: number}> = ({lights, darkness = 0.45, warmth = 0.25}) => {
  const id = uidOf();
  return (
    <g style={{pointerEvents: 'none'}}>
      <defs>
        <radialGradient id={`${id}hole`}><stop offset="0" stopColor="#000" /><stop offset="0.55" stopColor="#000" stopOpacity={0.75} /><stop offset="1" stopColor="#000" stopOpacity={0} /></radialGradient>
        <radialGradient id={`${id}warm`}><stop offset="0" stopColor="#FFC56A" stopOpacity={0.9} /><stop offset="1" stopColor="#FFC56A" stopOpacity={0} /></radialGradient>
        <mask id={`${id}m`}>
          <rect x={-300} y={-300} width={1680} height={2520} fill="#fff" />
          {lights.map((l, i) => <circle key={i} cx={l.x} cy={l.y} r={l.r} fill={`url(#${id}hole)`} />)}
        </mask>
      </defs>
      <rect x={-300} y={-300} width={1680} height={2520} fill="#160C05" opacity={darkness} mask={`url(#${id}m)`} />
      {lights.map((l, i) => <circle key={`w${i}`} cx={l.x} cy={l.y} r={l.r * 0.8} fill={`url(#${id}warm)`} opacity={warmth} style={{mixBlendMode: 'screen'}} />)}
    </g>
  );
};

/** Living Icon card: introduces a saint like an icon — gold mosaic, red frame, green ground, the name in red. */
export const IconCard: React.FC<{look: Look; name: string; t: number; o: number; pose?: Pose; sub?: string}> = ({look, name, t, o, pose = 'blessing', sub}) => {
  if (o <= 0.001) return null;
  const id = uidOf();
  return (
    <AbsoluteFill style={{opacity: o}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <defs>
          <pattern id={`${id}mo`} width="30" height="30" patternUnits="userSpaceOnUse">
            <rect width="30" height="30" fill="#D7B04A" /><rect x="1.5" y="1.5" width="12.5" height="12.5" fill="#DDB852" /><rect x="16" y="1.5" width="12.5" height="12.5" fill="#D3AA44" />
            <rect x="1.5" y="16" width="12.5" height="12.5" fill="#D0A642" /><rect x="16" y="16" width="12.5" height="12.5" fill="#DBB650" />
          </pattern>
          <radialGradient id={`${id}gl`} cx="0.5" cy="0.4" r="0.6"><stop offset="0" stopColor="#FFF4C8" stopOpacity={0.55} /><stop offset="1" stopColor="#FFF4C8" stopOpacity={0} /></radialGradient>
        </defs>
        <rect width={1080} height={1920} fill={`url(#${id}mo)`} />
        <rect width={1080} height={1920} fill={`url(#${id}gl)`} />
        <rect x={0} y={1440} width={1080} height={480} fill="#3E5A3A" />
        <rect x={0} y={1440} width={1080} height={14} fill="#2E4430" />
        <rect x={60} y={300} width={960} height={1500} fill="none" stroke="#9E2B22" strokeWidth={18} />
        <rect x={86} y={326} width={908} height={1448} fill="none" stroke={C.ink} strokeWidth={4} />
        <text x={540} y={560} textAnchor="middle" fontFamily={FONT.title} fontWeight={700} fontSize={84} fill="#9E2B22" letterSpacing={4}>{name}</text>
        {sub && <text x={540} y={630} textAnchor="middle" fontFamily={FONT.quote} fontStyle="italic" fontSize={46} fill="#5A3A1A">{sub}</text>}
        <Person look={look} x={540} y={1560} scale={1.15} t={t} seed={3} expression="peaceful" pose={pose} />
      </svg>
    </AbsoluteFill>
  );
};

/** Illuminated Page: the video opens inside a manuscript page, zooms in, and pulls back out at the end. */
export const ManuscriptFrame: React.FC<{children: React.ReactNode; inEnd: number; outStart: number; outEnd: number; title: [string, string]}> = ({children, inEnd, outStart, outEnd, title}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const ease = Easing.inOut(Easing.cubic);
  const zin = interpolate(t, [inEnd - 1.3, inEnd], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  const zout = interpolate(t, [outStart, outEnd], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  const FR = 0.58;
  const s = FR + (1 - FR) * zin - (1 - FR) * zout;
  const X0 = -460, Y0 = -760, PW = 2000, PH = 3520;
  return (
    <AbsoluteFill style={{transformOrigin: '0 0', transform: `translate(540px, 1000px) scale(${s}) translate(-540px, -1000px)`}}>
      {children}
      <svg viewBox={`${X0} ${Y0} ${PW} ${PH}`} style={{position: 'absolute', left: X0, top: Y0, width: PW, height: PH, overflow: 'visible'}}>
        <defs>
          <linearGradient id="mf-parch" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F3E6C4" /><stop offset="1" stopColor="#E7D3A6" /></linearGradient>
        </defs>
        {/* the page, with the picture window cut out */}
        <path fillRule="evenodd" fill="url(#mf-parch)" d={`M ${X0} ${Y0} H ${X0 + PW} V ${Y0 + PH} H ${X0} Z M 0 0 V 1920 H 1080 V 0 Z`} />
        {/* gold frame round the miniature, then red and blue rules */}
        <rect x={-16} y={-16} width={1112} height={1952} fill="none" stroke={C.gold} strokeWidth={22} />
        <rect x={-34} y={-34} width={1148} height={1988} fill="none" stroke={C.ink} strokeWidth={4} />
        <rect x={-150} y={-260} width={1380} height={2620} fill="none" stroke="#9E2B22" strokeWidth={14} />
        <rect x={-176} y={-286} width={1432} height={2672} fill="none" stroke="#1F3A93" strokeWidth={8} />
        {/* vine border down the left */}
        {Array.from({length: 24}).map((_, i) => (
          <g key={i} transform={`translate(-100 ${-200 + i * 106})`}>
            <path d="M 0 0 q 24 26 0 53 q -24 26 0 53" fill="none" stroke="#3E6B3A" strokeWidth={7} />
            <ellipse cx={14} cy={26} rx={13} ry={7} fill="#4E7B48" transform="rotate(30 14 26)" />
            {i % 3 === 0 && <circle cx={-12} cy={70} r={8} fill="#9E2B22" />}
          </g>
        ))}
        {/* corner rosettes */}
        {[[-150, -260], [1230, -260], [-150, 2360], [1230, 2360]].map(([cx, cy], i) => (
          <g key={i} transform={`translate(${cx} ${cy})`}>
            <circle r={34} fill={C.gold} stroke={C.ink} strokeWidth={4} />
            <circle r={16} fill="#9E2B22" />
          </g>
        ))}
        {/* top line and title with a gold initial */}
        <text x={540} y={-120} textAnchor="middle" fontFamily={FONT.title} fontWeight={700} fontSize={64} fill="#9E2B22" letterSpacing={10}>PATRISTIC FAITH ANIMATED</text>
        <rect x={-10} y={2010} width={190} height={210} fill="#9E2B22" stroke={C.gold} strokeWidth={10} />
        <text x={85} y={2178} textAnchor="middle" fontFamily={FONT.title} fontWeight={900} fontSize={170} fill="#E8C75E">{title[0]}</text>
        <text x={210} y={2170} fontFamily={FONT.title} fontWeight={700} fontSize={150} fill={C.ink}>{title[1]}</text>
      </svg>
    </AbsoluteFill>
  );
};
