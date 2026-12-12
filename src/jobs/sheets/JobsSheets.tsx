// Approval sheets for the Jobs channel cast (CHARACTER_BIBLE §6): cast line-up, turnarounds, expressions.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Human, Look} from '../rig/Human';
import {CAST, TOMO, NELL, GRAVES, ADA, JUN} from '../rig/cast';
import {EXPR} from '../rig/Face';
import {INK, PAL} from '../rig/style';

const BG: React.FC<{children: React.ReactNode; title: string}> = ({children, title}) => (
  <AbsoluteFill style={{background: '#EFE4CF'}}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <defs>
        <radialGradient id="jbg" cx="50%" cy="40%" r="75%"><stop offset="0" stopColor="#F6EEDD" /><stop offset="1" stopColor="#E2D3B6" /></radialGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#jbg)" />
      <text x={540} y={92} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={58} fill={INK}>{title}</text>
      {children}
    </svg>
  </AbsoluteFill>
);
const Label: React.FC<{x: number; y: number; t: string; size?: number}> = ({x, y, t, size = 34}) => (
  <text x={x} y={y} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={size} fill={INK}>{t}</text>
);

export const JobsCastSheet: React.FC = () => {
  const f = useCurrentFrame();
  const xs = [150, 400, 640, 830, 980];
  return (
    <BG title="JOBS CHANNEL — CAST (draft)">
      <line x1={40} x2={1040} y1={1180} y2={1180} stroke="#B9A88A" strokeWidth={4} />
      {CAST.map((L, i) => (
        <g key={L.name}>
          <Human look={L} id={`cast${i}`} x={xs[i]} y={1180} scale={L.kid ? 0.82 : 0.72} theta={i === 2 ? 10 : i === 4 ? -10 : 0} expr={i === 2 ? 'determined' : 'content'} blink={0} />
          <Label x={xs[i]} y={1250} t={L.name} size={L.kid ? 30 : 34} />
        </g>
      ))}
      {/* silhouette test row */}
      <Label x={540} y={1360} t="Silhouette test" size={36} />
      {CAST.map((L, i) => (
        <g key={`s${L.name}`} style={{filter: 'brightness(0)'}}>
          <Human look={L} id={`sil${i}`} x={xs[i]} y={1830} scale={(L.kid ? 0.82 : 0.72) * 0.75} shadow={false} theta={i === 2 ? 10 : i === 4 ? -10 : 0} />
        </g>
      ))}
      <text x={540} y={1890} textAnchor="middle" fontFamily="Fredoka" fontSize={22} fill={INK} opacity={0.6}>frame {f}</text>
    </BG>
  );
};

const VIEWS: {t: string; th: number}[] = [{t: 'front', th: 0}, {t: '3/4', th: 42}, {t: 'side', th: 88}, {t: 'back', th: 180}];
export const JobsTurnaround: React.FC<{who?: string}> = ({who = 'Tomo'}) => {
  const L = CAST.find((c) => c.name.startsWith(who)) ?? TOMO;
  // fit every character to the same on-sheet height (a short character is not drawn tiny)
  const fit = (px: number) => px / (L.heads * L.hh);
  return (
    <BG title={`${L.name.toUpperCase()} — TURNAROUND`}>
      <line x1={40} x2={1040} y1={1000} y2={1000} stroke="#B9A88A" strokeWidth={4} />
      {VIEWS.map((v, i) => (
        <g key={v.t}>
          <Human look={L} id={`ta${i}`} x={140 + i * 266} y={1000} scale={fit(520)} theta={v.th} expr="content" />
          <Label x={140 + i * 266} y={1060} t={v.t} />
        </g>
      ))}
      {/* big 3/4 hero */}
      <Human look={L} id="tahero" x={540} y={1840} scale={fit(640)} theta={-38} expr="joy" pose={{armR: {out: 0.35, down: 0.45, fwd: 0.45}, handR: 'palmUp', headTilt: 4}} />
    </BG>
  );
};

const FACES: (keyof typeof EXPR)[] = ['content', 'joy', 'worried', 'afraid', 'angry', 'sad', 'surprised', 'smug', 'thinking', 'tired'];
export const JobsExpressions: React.FC<{who?: string}> = ({who = 'Tomo'}) => {
  const L = CAST.find((c) => c.name.startsWith(who)) ?? TOMO;
  const k = L.kid ? 1.9 : 1.48;   // bust framing: head + shoulders (a head on a line looked cut off)
  return (
    <BG title={`${L.name.toUpperCase()} — EXPRESSIONS`}>
      {FACES.map((name, i) => {
        const col = i % 2, row = Math.floor(i / 2);
        const cx = 290 + col * 500, cy = 190 + row * 345;
        // frame the head: shift the body down so the head sits in the cell
        const total = L.heads * L.hh;
        return (
          <g key={name}>
            <clipPath id={`cell${i}`}><rect x={cx - 240} y={cy - 40} width={480} height={330} rx={26} /></clipPath>
            <rect x={cx - 240} y={cy - 40} width={480} height={330} rx={26} fill="#F7F0E2" stroke="#C9B794" strokeWidth={3} />
            <g clipPath={`url(#cell${i})`}>
              <Human look={L} id={`ex${i}`} x={cx} y={cy + 22 + total * k} scale={k} theta={i % 3 === 0 ? 0 : i % 3 === 1 ? 25 : -25} expr={name} shadow={false}
                pose={name === 'surprised' || name === 'afraid' ? {shrug: 0.6} : name === 'sad' || name === 'tired' ? {headNod: 5, shrug: -0.2} : {}} />
            </g>
            <Label x={cx - 160} y={cy + 4} t={name} size={30} />
          </g>
        );
      })}
    </BG>
  );
};

import {handParts, HAND} from '../rig/Hand';
import {InkParts} from '../rig/Ink';
import {SKIN} from '../rig/style';
export const JobsHands: React.FC = () => {
  const names = Object.keys(HAND);
  return (
    <BG title="HAND LIBRARY (4 fingers + thumb)">
      {names.map((n, i) => {
        const col = i % 2, row = Math.floor(i / 2);
        const cx = 300 + col * 480, cy = 330 + row * 390;
        return (
          <g key={n}>
            <rect x={cx - 210} y={cy - 170} width={420} height={330} rx={24} fill="#F7F0E2" stroke="#C9B794" strokeWidth={3} />
            <g transform={`translate(${cx - 120} ${cy}) scale(3.2)`}>
              <InkParts parts={[...handParts([0, 0], n === 'palmUp' ? -10 : n === 'point' ? 0 : 20, 60, n, {skin: SKIN.tan, thumbSide: 1}), {d: 'M-40 -9L2 -8.5L2 8.5L-40 9Z', fill: '#3E4A57', sh: 2}]} id={`h${i}`} ls={1.4} />
            </g>
            <Label x={cx} y={cy - 125} t={n} size={30} />
          </g>
        );
      })}
    </BG>
  );
};

import {ANIMALS, Quadruped, quadWalk, DOG, DONKEY, FOX} from '../rig/Quadruped';
import {Owl} from '../rig/Owl';
export const JobsAnimals: React.FC = () => {
  const ys = [560, 1070, 1500];
  return (
    <BG title="JOBS CHANNEL — ANIMALS (draft)">
      {ANIMALS.map((sp, i) => {
        const sc = sp === DONKEY ? 1.0 : sp === FOX ? 1.45 : 1.3;
        const w = quadWalk(0.35, sp);
        return (
          <g key={sp.name}>
            <line x1={40} x2={1040} y1={ys[i]} y2={ys[i]} stroke="#B9A88A" strokeWidth={3} />
            <Quadruped sp={sp} id={`an${i}`} x={290} y={ys[i]} scale={sc} expr={i === 2 ? 'sly' : 'content'} />
            <Quadruped sp={sp} id={`anw${i}`} x={790} y={ys[i]} scale={sc} legs={w} bob={w.bob} headNod={w.headNod} expr={i === 0 ? 'happy' : 'alert'} t={0.35} />
            <Label x={540} y={ys[i] + 50} t={`${sp.name} — stand · walk`} size={30} />
          </g>
        );
      })}
      <line x1={40} x2={1040} y1={1800} y2={1800} stroke="#B9A88A" strokeWidth={3} />
      <Owl id="owl" x={540} y={1760} scale={1.5} headTurn={0.4} />
      <Label x={760} y={1720} t="the Watching Owl" size={30} />
    </BG>
  );
};
