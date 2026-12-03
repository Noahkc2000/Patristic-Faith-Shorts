import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C} from '../theme';
import {Person, CharacterStyleContext} from '../characters/Person';
import {CHRIST} from '../characters/cast';
import {ATHAN} from './IotaScenes';

/* One Letter thumbnails — signature format (src/moral/MoralThumb.tsx): ONE big face lit by ONE warm light drawn BEHIND it
   (broad and off-centre: never a ring or disc at a holy head), eyes to the viewer, hue-neutral dark vignette, an honest
   question (line 1 white, key line yellow #FFD93B), small gold three-bar cross top-left. No arrows, circles or shock faces.
   v1 = Christ + "ONE LETTER / FROM HERESY?" · v2 = St. Athanasius + "ONE LETTER / WORTH EXILE?" · v3 = Christ + "WAS JESUS /
   CREATED?" (the question the video answers; pairs with the title "One Letter Almost Changed Who Jesus Is"). */
const INK = C.ink;
const TX: React.CSSProperties = {fontFamily: "'Montserrat', sans-serif", fontWeight: 800, textAlign: 'center', paintOrder: 'stroke fill',
  position: 'absolute', left: 20, right: 20, lineHeight: 0.98};

const Cross: React.FC = () => (
  <g transform="translate(92 150) scale(0.9)">
    <rect x={-8} y={-70} width={16} height={150} fill={C.gold} stroke={INK} strokeWidth={4} />
    <rect x={-26} y={-56} width={52} height={12} fill={C.gold} stroke={INK} strokeWidth={4} />
    <rect x={-44} y={-24} width={88} height={14} fill={C.gold} stroke={INK} strokeWidth={4} />
    <rect x={-32} y={34} width={64} height={12} fill={C.gold} stroke={INK} strokeWidth={4} transform="rotate(-18 0 40)" />
  </g>
);

export const IotaThumb: React.FC<{v?: 1 | 2 | 3; expr?: string; who?: string}> = ({v = 1, expr = 'solemn', who = 'JESUS'}) => {
  const saint = v === 2;
  const faceX = 540;
  const glowX = 0.66;        // warm light source to the right, behind the figure
  return (
    <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1]}}>
      <AbsoluteFill style={{background: '#000'}}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <defs>
            <linearGradient id="ibg" x1="0" y1="0" x2="1" y2="0.3">
              <stop offset="0" stopColor="#0C1422" /><stop offset="0.55" stopColor="#1C150F" /><stop offset="1" stopColor="#3A2612" />
            </linearGradient>
            <radialGradient id="igl" cx={glowX} cy="0.56" r="0.62">
              <stop offset="0" stopColor="#FFC56A" stopOpacity={0.7} /><stop offset="0.45" stopColor="#E8A54B" stopOpacity={0.28} />
              <stop offset="1" stopColor="#E8A54B" stopOpacity={0} />
            </radialGradient>
            <radialGradient id="idk" cx="0.52" cy="0.6" r="0.78">
              <stop offset="0.42" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.7} />
            </radialGradient>
            <linearGradient id="itop" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#000" stopOpacity={0.55} /><stop offset="1" stopColor="#000" stopOpacity={0} />
            </linearGradient>
          </defs>
          <rect width={1080} height={1920} fill="url(#ibg)" />
          {/* faint stone courses of a church wall, so it is not a void */}
          {Array.from({length: 16}).map((_, r) => (
            <line key={r} x1={0} y1={760 + r * 76} x2={1080} y2={760 + r * 76} stroke="#000" strokeWidth={3} opacity={0.22} />
          ))}
          {/* one warm light, broad and BEHIND the figure */}
          <rect width={1080} height={1920} fill="url(#igl)" />
          {/* the face: big, head-and-shoulders, eyes to the viewer */}
          <g transform={`translate(${faceX} 2700) scale(2.6) translate(-540 -1760)`}>
            {saint
              ? <Person look={ATHAN} x={540} y={1760} scale={1} t={1.3} seed={44} hideBelow beardOverArms expression="solemn" pose="idle" lookX={0} lookY={0} turn={-0.05} />
              : <Person look={CHRIST} x={540} y={1760} scale={1} t={1.3} seed={61} hideBelow beardOverArms expression={expr as never} pose="idle" lookX={0} lookY={0} turn={0} />}
          </g>
                    <rect width={1080} height={1920} fill="url(#idk)" />
          {/* darker band behind the words so they read on a phone */}
          <rect width={1080} height={720} fill="url(#itop)" />
          <Cross />
        </svg>
        <div style={{...TX, top: 250, fontSize: 138, color: '#FFFFFF', WebkitTextStroke: '18px #000'}}>{v === 3 ? `WAS ${who}` : 'ONE LETTER'}</div>
        {v === 1 && <div style={{...TX, top: 410, fontSize: 124, color: '#FFD93B', WebkitTextStroke: '20px #000', letterSpacing: -3}}>FROM HERESY?</div>}
        {v === 3 && <div style={{...TX, top: 405, fontSize: 168, color: '#FFD93B', WebkitTextStroke: '24px #000', letterSpacing: -4}}>CREATED?</div>}
        {v === 2 && <div style={{...TX, top: 410, fontSize: 124, color: '#FFD93B', WebkitTextStroke: '20px #000', letterSpacing: -3}}>WORTH EXILE?</div>}
      </AbsoluteFill>
    </CharacterStyleContext.Provider>
  );
};
export const IotaThumb1: React.FC = () => <IotaThumb v={1} />;
export const IotaThumb2: React.FC = () => <IotaThumb v={2} />;
export const IotaThumb3: React.FC<{expr?: string}> = (p) => <IotaThumb v={3} {...p} />;
export const IotaThumb4: React.FC = () => <IotaThumb v={3} who="CHRIST" />;
