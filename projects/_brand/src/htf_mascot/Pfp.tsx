// Three profile-picture options (800x800, shown by YouTube as a circle down to ~48 px).
//  mascot  — the banner kid's face: open head, pink brain, swirl eyes, "o" mouth.
//  eye     — one giant swirl eye: the "hard to fathom" feeling in a single bold shape.
//  poptop  — flat poster version: the top of the head pops off like a lid and a lightning-bolt idea jumps out.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import '@fontsource/montserrat/900.css';
import {C, TAU, Mascot, Eye, spiralPath} from './Mascot';
import {Background, LOOP} from './Banner';
import {Bolt, Spark} from './Things';

const Ink = C.ink;

const MascotPfp: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill>
    <Background t={t} w={800} h={800} rays={{x: 400, y: 250}} />
    <svg width={800} height={800} style={{position: 'absolute'}}>
      <g transform="translate(400 292) scale(1.13)"><Mascot t={t} id="pfpA" eyeRot={-t * TAU * 3 + 0.6} /></g>
      <g transform="translate(640 120)"><Spark r={26} color={C.yellow} /></g>
      <g transform="translate(160 150)"><Spark r={18} /></g>
    </svg>
  </AbsoluteFill>
);

const EyePfp: React.FC<{t: number}> = ({t}) => {
  const rot = -t * TAU * 3 + 0.4, cx = 400, cy = 400, R = 290;
  return (
    <AbsoluteFill>
      <Background t={t} w={800} h={800} rays={{x: 400, y: 400}} />
      <svg width={800} height={800} style={{position: 'absolute'}}>
        <circle cx={cx} cy={cy} r={R} fill="#FFFFFF" stroke={Ink} strokeWidth={30} />
        <clipPath id="ball"><circle cx={cx} cy={cy} r={R - 15} /></clipPath>
        <g clipPath="url(#ball)">
          <ellipse cx={cx} cy={cy - R * 0.98} rx={R * 1.05} ry={R * 0.36} fill="#D7E2EA" />
          <circle cx={cx} cy={cy + 10} r={R * 0.66} fill={C.orange} stroke={Ink} strokeWidth={22} />
          <path d={spiralPath(cx, cy + 10, R * 0.5, 2.3, rot)} fill="none" stroke={Ink} strokeWidth={30} strokeLinecap="round" />
          <circle cx={cx} cy={cy + 10} r={22} fill={Ink} />
          <ellipse cx={cx - R * 0.42} cy={cy - R * 0.4} rx={R * 0.13} ry={R * 0.09} fill="#FFFFFF" opacity={0.95} transform={`rotate(-35 ${cx - R * 0.42} ${cy - R * 0.4})`} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// Lid = the cut-off top of the skull (a dome sitting on the same ellipse as the cut).
const LID = 'M -220 0 C -220 -160 220 -160 220 0 Q 0 46 -220 0 Z';
const PopTopPfp: React.FC<{t: number}> = ({t}) => {
  const hop = 10 * Math.sin(t * TAU * 2);
  return (
    <AbsoluteFill style={{background: C.orange}}>
      <svg width={800} height={800} style={{position: 'absolute'}}>
        <defs>
          <radialGradient id="og" cx="0.5" cy="0.42" r="0.6"><stop offset="0" stopColor="#FF8A3D" /><stop offset="1" stopColor="#E85A08" /></radialGradient>
        </defs>
        <rect width={800} height={800} fill="url(#og)" />
        {/* burst lines from the opening */}
        <g stroke={C.white} strokeWidth={14} strokeLinecap="round" opacity={0.9}>
          <line x1={600} y1={300} x2={662} y2={262} /><line x1={560} y1={226} x2={604} y2={168} /><line x1={198} y1={330} x2={140} y2={318} />
        </g>
        <g transform="translate(400 372) scale(0.98)">
          <Mascot t={t} id="pfpC" brain={false} shirt={C.bg} shirtDk="#06101A" eyeRot={-t * TAU * 3 + 0.6} />
          {/* inside of the head: dark opening over the cyan cut face */}
          <ellipse cx={0} cy={0} rx={196} ry={16} fill="#0B3D52" />
        </g>
        {/* the idea jumping out */}
        <g transform={`translate(402 ${286 + hop}) scale(1.45)`}><Bolt t={t} /></g>
        {/* the lid, popped up and tilted */}
        <g transform={`translate(352 ${196 - hop * 1.4}) rotate(-19) scale(0.84)`}>
          <ellipse cx={0} cy={0} rx={220} ry={23} fill={C.cap} stroke={Ink} strokeWidth={11} />
          <path d={LID} fill={C.skin} stroke={Ink} strokeWidth={11} strokeLinejoin="round" />
          <path d="M 60 -96 C 150 -80 196 -40 196 -4 Q 120 18 60 14 Z" fill={C.skinDk} opacity={0.6} />
          <path d="M -120 -84 C -90 -100 -50 -108 -16 -108" fill="none" stroke="#FFE3CF" strokeWidth={12} strokeLinecap="round" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export const Pfp: React.FC<{v: string}> = ({v}) => {
  const t = (useCurrentFrame() % LOOP) / LOOP;
  if (v === 'eye') return <EyePfp t={t} />;
  if (v === 'poptop') return <PopTopPfp t={t} />;
  return <MascotPfp t={t} />;
};
