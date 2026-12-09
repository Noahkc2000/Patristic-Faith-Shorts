/* QA comps for the BIOMECHANICAL ACTING layer (owner 2026-12-09; .claude/skills/biomechanical-acting/SKILL.md,
   src/hooks/useBiomechanics.ts, wired into <CharacterRig> via `emotion` + the biomechanical poses).

   BioBodyTest (6 s): Peter points at 1.0 s (hips pre-shift, torso leads, upper arm +2, forearm +4, wrist +6 turns into a
   point, cloth +8, curved arc, anticipation + overshoot) · the fisherman flinches at 2.0 s (4-frame hunch, chin tuck,
   elbows in, eyes shut) · John kneels at 1.5 s (12-frame descent, forward hinge, robe pools) · the woman walks the 24-frame
   cycle · Christ stands in contrapposto (holy: softer, no flinch).
   BioFaceTest (6 s): three big faces — skeptical → resolve, grief → awe (asymmetric brows, brow–lid coupling, FACS
   attack/release, 2/5-frame blinks, saccades), and Christ (holy guard) neutral → awe → grief with a quick head turn at 3 s
   (blink at its frame 2). */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {CharacterStyleContext} from '../characters/Person';
import {CHRIST} from '../characters/cast';
import {GALILEAN_WOMAN, PETER_ICON, FISHERMAN, JOHN_ELDER, ANDREW} from '../lore/loreCast';
import {CharacterRig} from './CharacterRig';

const STYLE = {faceStyle: 'storybook' as const, headScale: 1.12, headStretch: [0.9, 1.1] as [number, number]};
const Label: React.FC<{x: number; y: number; children: React.ReactNode}> = ({x, y, children}) => (
  <text x={x} y={y} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={30} fill="#2A2018">{children}</text>
);

export const BioBodyTest: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const walkX = 1150 - Math.max(0, t) * 110 * 0.38;
  return (
    <AbsoluteFill style={{background: '#D9CBB0'}}>
      <CharacterStyleContext.Provider value={STYLE}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
          <rect x={0} y={900} width={1080} height={1020} fill="#C9B793" />
          <rect x={0} y={1700} width={1080} height={220} fill="#BCA984" />
          <CharacterRig look={PETER_ICON} x={230} y={880} scale={0.5} t={t} seed={204} pose="gesturePoint" actionAt={1.0}
            emotion={[[-1, 'neutral'], [1.0, 'resolve']]} />
          <CharacterRig look={FISHERMAN} x={800} y={880} scale={0.5} t={t} seed={31} flip pose="flinch" actionAt={2.0}
            emotion={[[-1, 'neutral'], [2.0, 'shock']]} />
          <CharacterRig look={JOHN_ELDER} x={250} y={1640} scale={0.46} t={t} seed={77} pose="kneel" actionAt={1.5}
            emotion={[[-1, 'neutral'], [1.5, 'grief']]} />
          <CharacterRig look={CHRIST} holy x={560} y={1640} scale={0.46} t={t} seed={61} pose="contraposto" emotion="awe" />
          <CharacterRig look={GALILEAN_WOMAN} flip t={t} seed={7} pose="walk" walkSpeed={110} motion={() => [walkX, 1880]} scale={0.38}
            emotion="resolve" />
          <Label x={230} y={940}>gesturePoint 1.0 s</Label>
          <Label x={800} y={940}>flinch 2.0 s</Label>
          <Label x={250} y={1690}>kneel 1.5 s</Label>
          <Label x={560} y={1690}>contraposto (holy)</Label>
        </svg>
      </CharacterStyleContext.Provider>
    </AbsoluteFill>
  );
};

export const BioFaceTest: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  return (
    <AbsoluteFill style={{background: '#D9CBB0'}}>
      <CharacterStyleContext.Provider value={STYLE}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
          <CharacterRig look={ANDREW} x={270} y={1180} scale={0.95} t={t} seed={12} pose="contraposto"
            emotion={[[-1, 'skeptical'], [2.0, 'resolve']]} lines={[2.0]} />
          <CharacterRig look={PETER_ICON} x={810} y={1180} scale={0.95} t={t} seed={204} pose="contraposto"
            emotion={[[-1, 'grief'], [2.5, 'awe']]} />
          <CharacterRig look={CHRIST} holy x={540} y={2050} scale={0.95} t={t} seed={61} pose="contraposto"
            emotion={[[-1, 'neutral'], [1.5, 'awe'], [3.5, 'grief']]} turns={[3.0]} />
          <Label x={270} y={1230}>skeptical → resolve 2.0</Label>
          <Label x={810} y={1230}>grief → awe 2.5</Label>
          <Label x={540} y={1300}>Christ: neutral → awe 1.5 → grief 3.5 (holy)</Label>
        </svg>
      </CharacterStyleContext.Provider>
    </AbsoluteFill>
  );
};
