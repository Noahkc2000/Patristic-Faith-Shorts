/* QA sheet for the 2026-12-10 opt-in rig + light upgrades (moment v3.1 analysis): true 3/4 heads (turnMode 'threeQuarter'),
   the hanging crucifixion body (hang / hangStyle / hangHeave + perizoma), darkness at noon (DarkeningSky breakAt +
   darkNoonPreset rim), the Herodian lamp + reed pen, and the over-the-shoulder foreground. Composition `RigUpgradeTest`. */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {CharacterStyleContext, Look, Person} from '../characters/Person';
import {CHRIST_CROSS} from '../god/GodProps';
import {DarkeningSky} from './DarkNoon';
import {HerodianLamp, ReedPenHeld} from '../props/Period1st';
import {OtsShoulder} from './OtsShoulder';

const THIEF: Look = {...CHRIST_CROSS, skin: '#C9946A', skinShade: '#A9764E', feet: '#C9946A', hair: '#2A1E16', hairStyle: 'short', hairVariant: undefined,
  beard: 'short', beardColor: '#2A1E16', perizoma: true,
  face: {eyeGap: 42, eyeScale: 0.95, eyeShape: 'deep', nose: 'hook', stache: 'thin', hollow: true, hollowSoft: true, smile: 0.1, blush: 0}} as Look;
const CHRIST_P: Look = {...CHRIST_CROSS, perizoma: true} as Look;
const PAUL: Look = {...THIEF, kilt: false, loincloth: false, perizoma: false, sleeves: 'normal', robe: '#6A4A36', robeShade: '#54392A', sleeveColor: '#6A4A36',
  hair: '#3A2E26', hairStyle: 'baldSides', beard: 'pointed', beardColor: '#3A2E26', skin: '#D2A07A', skinShade: '#B4805A'} as Look;

const Cross: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  // feet at (x, y); beam centre at rig y −440 → screen y − 440·s
  <g>
    <rect x={x - 22 * s} y={y - 760 * s} width={44 * s} height={800 * s} fill="#5A3E28" stroke="#16110C" strokeWidth={6} />
    <rect x={x - 330 * s} y={y - 462 * s} width={660 * s} height={42 * s} fill="#6A4A30" stroke="#16110C" strokeWidth={6} />
  </g>
);

const Panel: React.FC<{x: number; y: number; w: number; h: number; label: string; children: React.ReactNode; bg?: string}> = ({x, y, w, h, label, children, bg = '#D9CDB4'}) => (
  <g>
    <clipPath id={`p${x}_${y}`}><rect x={x} y={y} width={w} height={h} /></clipPath>
    <rect x={x} y={y} width={w} height={h} fill={bg} />
    <g clipPath={`url(#p${x}_${y})`}>{children}</g>
    <rect x={x} y={y} width={w} height={h} fill="none" stroke="#16110C" strokeWidth={3} />
    <text x={x + 12} y={y + 34} fontFamily="Montserrat, Arial" fontWeight={800} fontSize={26} fill="#16110C">{label}</text>
  </g>
);

export const RigUpgradeTest: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const turns = [0, 0.35, -0.6, 0.9];
  return (
    <AbsoluteFill style={{background: '#EFE6D2'}}>
      <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1]}}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
          {/* ROW 1: 3/4 heads — top = old 'slide', bottom = 'threeQuarter' */}
          <Panel x={0} y={0} w={1080} h={720} label="turn 0 / .35 / −.6 / .9 — slide (top) vs threeQuarter (bottom)">
            {turns.map((tn, i) => (
              <g key={i}>
                <Person look={PAUL} x={135 + i * 270} y={390} scale={0.48} t={t} seed={3} turn={tn} hideBelow />
                <Person look={PAUL} x={135 + i * 270} y={715} scale={0.48} t={t} seed={3} turn={tn} turnMode="threeQuarter" hideBelow />
              </g>
            ))}
          </Panel>
          {/* ROW 2: hanging */}
          <Panel x={0} y={720} w={1080} h={620} label="hang: thief (alive, heave) · icon (Christ, dead)" bg="#8C8070">
            <Cross x={290} y={1320} s={0.62} />
            <Person look={THIEF} x={290} y={1320} scale={0.62} t={t} seed={71} pose="cross" hang={1} turn={0.3} turnMode="threeQuarter"
              expression="anguish" handShape={{l: 'relaxed', r: 'relaxed'}} />
            <Cross x={790} y={1320} s={0.62} />
            <Person look={CHRIST_P} x={790} y={1320} scale={0.62} t={t} seed={61} pose="cross" hang={1} hangStyle="icon" hangHeave={false}
              expression="repose" eyesClosed={1} handShape={{l: 'relaxed', r: 'relaxed'}} />
          </Panel>
          {/* ROW 3: darkness at noon + lamp/pen + OTS */}
          <Panel x={0} y={1340} w={540} h={580} label="darkness at noon + break">
            <svg x={0} y={1340} width={540} height={580} viewBox="0 380 1080 1320" preserveAspectRatio="xMidYMid slice">
              <DarkeningSky t={t} dim={0.55} sunX={860} sunY={500} breakAt={{x: 420, y: 1160, w: 560}} />
              <path d="M 0 1300 Q 300 1240 600 1290 Q 850 1320 1080 1270 L 1080 1700 L 0 1700 Z" fill="#2A2420" />
              <g transform="translate(540 1300)">
                <rect x={-14} y={-620} width={28} height={640} fill="#18130F" />
                <rect x={-230} y={-470} width={460} height={28} fill="#18130F" />
              </g>
            </svg>
          </Panel>
          <Panel x={540} y={1340} w={540} h={290} label="Herodian lamp + reed pen" bg="#3A2A1E">
            <HerodianLamp x={640} y={1580} s={11} t={t} />
            <g transform="translate(900 1520) scale(1.6)"><ReedPenHeld /></g>
          </Panel>
          <Panel x={540} y={1630} w={540} h={290} label="OTS shoulder (left)" bg="#9A8C78">
            <svg x={540} y={1630} width={540} height={290} viewBox="0 900 1080 1020" preserveAspectRatio="xMidYMid slice">
              <rect x={0} y={900} width={1080} height={1020} fill="#9A8C78" />
              <Person look={PAUL} x={700} y={1900} scale={0.9} t={t} seed={3} turn={-0.45} turnMode="threeQuarter" hideBelow />
              <OtsShoulder look={{...THIEF, kilt: false, loincloth: false, sleeves: 'normal', robe: '#D8CFBA', robeShade: '#BDB39C', sleeveColor: '#D8CFBA'} as Look} t={t} side="left" />
            </svg>
          </Panel>
        </svg>
      </CharacterStyleContext.Provider>
    </AbsoluteFill>
  );
};
