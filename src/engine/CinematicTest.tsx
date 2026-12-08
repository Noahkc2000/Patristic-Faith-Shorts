/* QA comp for the cinematic-polish base components (owner 2026-12-08). 6 s in Gethsemane at night:
   handheld drift + film grain + vignette + 'trial' grade + embers (SceneWrapper) · a blurred olive branch in the foreground ·
   Peter (CharacterRig: rim light, contact shadow, breathing, blinks, eye darts, weight shifts, robe/beard follow-through)
   points at 1.0 s (anticipation + overshoot + cloth rustle), is shocked at 2.0 s (3-frame double blink) · a woman walks in
   (footsteps on her foot plants) · the Silence Rule empties the bed before 3.0 s, a sub hit lands at 3.0 s and the focus
   racks from Peter to Christ. */
import React from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {CharacterStyleContext} from '../characters/Person';
import {CHRIST} from '../characters/cast';
import {GALILEAN_WOMAN, PETER_ICON} from '../lore/loreCast';
import {Cam, CamKey} from '../components/Cam';
import {Garden} from '../war/WarScenes';
import {SceneWrapper} from './SceneWrapper';
import {CharacterRig} from './CharacterRig';
import {footPlantTimes} from './CinematicLife';
import {MusicBed, SoundEngine} from './SoundEngine';

const WALK = {speed: 110, seed: 7, scale: 0.55, x0: 1150};
const WALK_STOP = 3.4;  // she stops walking here, short of Christ
const walkerX = (t: number) => WALK.x0 - Math.min(WALK_STOP, Math.max(0, t)) * WALK.speed * WALK.scale;

const OliveBranch: React.FC<{t: number}> = ({t}) => {
  const sway = Math.sin(t * 0.9) * 2;
  const leaves = Array.from({length: 16}, (_, i) => {
    const u = i / 15, x = 20 + u * 360, y = 120 + u * 170 + Math.sin(u * 7) * 18;
    const a = (i % 2 ? 1 : -1) * (35 + (i * 13) % 25) + sway * 3;
    return <ellipse key={i} cx={x} cy={y} rx={46} ry={11} transform={`rotate(${a} ${x} ${y})`} fill="#141B12" />;
  });
  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <g transform={`rotate(${sway} -40 60)`}>
        <path d="M -60 60 Q 160 150 400 300" stroke="#120F0B" strokeWidth={16} fill="none" strokeLinecap="round" />
        {leaves}
      </g>
    </svg>
  );
};

export const CinematicTest: React.FC<{day?: boolean}> = ({day}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const keys: CamKey[] = [{t: 0, x: 560, y: 1230, z: 1.04}, {t: 6, x: 600, y: 1210, z: 1.12, ease: 'film'}];
  const steps = footPlantTimes(0, WALK_STOP, {speed: WALK.speed, seed: WALK.seed}).map((s) => ({frame: Math.round(s * fps), surface: 'sand' as const}));
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1]}}>
        <SceneWrapper t={t} light="warm" grade="trial" particles="embers" focus={[[0, 1], [3.0, 2]]} foreground={<OliveBranch t={t} />}>
          <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
            <Cam t={t} keys={keys}>
              {day ? <rect x={-200} y={-200} width={1480} height={2400} fill="#D9CBB0" /> : <Garden t={t} />}
              <CharacterRig look={CHRIST} holy flip x={760} y={1440} scale={0.5} t={t} seed={61} plane={2}
                acting={[[-1, 'calm']]} aim={[0.2, 0]} />
              <CharacterRig look={GALILEAN_WOMAN} flip walking={t < WALK_STOP} walkSpeed={WALK.speed} motion={(tt) => [walkerX(tt), 1600]}
                scale={WALK.scale} t={t} seed={WALK.seed} plane={1} acting={[[-1, 'neutral'], [2.0, 'shock', 0.5]]} />
              <CharacterRig look={PETER_ICON} x={380} y={1580} scale={0.66} t={t} seed={204} plane={1}
                acting={[[-1, 'neutral'], [2.0, 'shock', 0.7], [3.4, 'awe', 0.7]]} aim={[0.5, -0.05]}
                poses={[[-1, 'idle'], [1.0, 'pointing']]} />
            </Cam>
          </svg>
        </SceneWrapper>
      </CharacterStyleContext.Provider>
      <SoundEngine preset="cinematic" cues={{
        ambience: [{from: 0, to: 180, sfx: 'ambient-fire'}],
        gestures: [30], steps, reveals: [90], silences: [90],
      }} />
      <MusicBed src={staticFile('sfx/music_prayer.mp3')} fileDb={-20} words={[]} silences={[90]} />
    </AbsoluteFill>
  );
};
