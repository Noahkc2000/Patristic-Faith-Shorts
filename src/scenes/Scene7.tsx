import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C} from '../theme';
import {ramp} from '../lib/anim';
import {Camera, Stage} from '../components/Look';
import {Baptistery, Font} from '../props/Objects';
import {Person} from '../characters/Person';
import {BISHOP, NEOPHYTE} from '../characters/cast';
import {RedSeaWaves, SceneProps, useT} from './common';

// 7. "That's why, for the Fathers, every baptism is a Red Sea." — a 4th-century baptism by immersion
//    that dissolves back into the Red Sea waves from the opening, so the Short loops.
export const Scene7: React.FC<SceneProps> = ({tl, from, start, end}) => {
  const t = useT(from);
  const tBapt = tl.at('baptism', start);
  const tRed = tl.at('Red Sea', start);
  const dipAt = tBapt - 0.6;
  const dip = ramp(t, dipAt, dipAt + 0.55) - ramp(t, dipAt + 0.9, dipAt + 1.5);
  const risen = t > dipAt + 1.2;
  const dissolve = ramp(t, tRed - 0.1, end - 0.35);
  // water surface of the font (scene coordinates)
  const WL = 1330; // waterline
  const oct = Array.from({length: 8}).map((_, i) => {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    return `${540 + Math.cos(a) * 330},${WL + Math.sin(a) * 150}`;
  });
  const under = ramp(t, dipAt + 0.25, dipAt + 0.5) - ramp(t, dipAt + 0.95, dipAt + 1.2); // fully submerged amount
  return (
    <AbsoluteFill>
      <Camera p={(t - start) / (end - start)} zoom={[1.04, 1.12]} y={[0, -30]}>
        <Stage>
          <Baptistery t={t} light={risen ? 1.4 : 1} />
          <Font x={540} y={1330} t={t} rippleStart={dipAt + 0.5} />
          <defs>
            <clipPath id="s7above"><rect x={0} y={-200} width={1080} height={WL + 200} /></clipPath>
            <clipPath id="s7water"><polygon points={oct.join(' ')} /><rect x={210} y={WL - 2} width={660} height={160} /></clipPath>
          </defs>
          {/* above the surface: seen normally */}
          <g clipPath="url(#s7above)">
            <Person look={NEOPHYTE} x={610} y={1480 + dip * 335} scale={0.62} t={t} seed={41} expressions={[[start - 1, 'neutral'], [dipAt + 1.3, 'smile']]} pose="praying" hideBelow lookY={risen ? -0.5 : 0} />
          </g>
          {/* below the surface: faint, blue-tinted and wobbling, then a layer of water over him */}
          <g clipPath="url(#s7water)">
            <g opacity={0.35} transform={`translate(${Math.sin(t * 5) * 4} 0)`}>
              <Person look={NEOPHYTE} x={610} y={1480 + dip * 335} scale={0.62} t={t} seed={41} expressions={[[start - 1, 'neutral'], [dipAt + 1.3, 'smile']]} pose="praying" hideBelow />
            </g>
            <polygon points={oct.join(' ')} fill="#2E6E99" opacity={0.72} />
            <polygon points={oct.join(' ')} fill="#173E66" opacity={0.25 * under} />
          </g>
          {/* surface line, splash and bubbles */}
          <path d={`M 230 ${WL + 2} Q 540 ${WL + 10 + Math.sin(t * 3) * 6} 850 ${WL + 2}`} stroke="#E6F6FB" strokeWidth={6} fill="none" opacity={0.6} />
          {dip > 0.05 && <ellipse cx={610} cy={WL + 6} rx={110 + dip * 60} ry={18 + dip * 8} fill="none" stroke="#fff" strokeWidth={8} opacity={0.8 * dip} />}
          {under > 0.05 && Array.from({length: 7}).map((_, i) => {
            const life = (t * 1.4 + i / 7) % 1;
            return <circle key={i} cx={590 + ((i * 37) % 60)} cy={WL + 60 - life * 60} r={5 + (i % 3) * 3} fill="none" stroke="#E6F6FB" strokeWidth={3} opacity={(1 - life) * under} />;
          })}
          <Person look={BISHOP} x={360} y={1570} scale={0.78} t={t} seed={42} expressions={[[start - 1, 'neutral'], [dipAt + 1.3, 'smile']]} pose="baptize" lookX={0.6} lookY={0.1} />
          {risen && <circle cx={610} cy={1100} r={180} fill="#FFF1C2" opacity={0.18 * (1 - dissolve)} style={{mixBlendMode: 'screen'}} />}
        </Stage>
      </Camera>
      {/* dissolve back into the opening Red Sea waves (loop point) */}
      <AbsoluteFill style={{opacity: dissolve}}>
        <RedSeaWaves wt={t - end} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
