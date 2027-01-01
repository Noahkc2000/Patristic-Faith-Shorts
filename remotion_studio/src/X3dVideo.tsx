// The ONE composition every 3D explainer video uses. It reads public/x3d/<video>/build.json (made by
// tools/x3d_sync.py) and stacks: 3D shots + transitions → HUD → captions → sound.
//   Studio:  npm run studio → "X3d-<video>"
//   Render:  npx remotion render X3d-<video> projects/<video>/out/<video>_v1.mp4
//        or: npx remotion render X3dVideo out.mp4 --props='{"video":"<video>"}'
import React from 'react';
import {AbsoluteFill, CalculateMetadataFunction, staticFile, useCurrentFrame} from 'remotion';
import './fonts';
import {CAPTION_FONT} from './fonts';
import {Captions3D} from './Captions3D';
import {ShotStack} from './ShotStack';
import {SoundLayer} from './SoundLayer';
import type {Build} from './types';

export type X3dProps = {video: string; build?: Build | null; captions?: boolean; accent?: string};

export const x3dMetadata: CalculateMetadataFunction<X3dProps> = async ({props}) => {
  try {
    const res = await fetch(staticFile(`x3d/${props.video}/build.json`));
    const build = (await res.json()) as Build;
    return {durationInFrames: Math.max(1, build.duration), fps: build.fps, width: build.width, height: build.height, props: {...props, build}};
  } catch {
    return {durationInFrames: 60, fps: 30, width: 1080, height: 1920, props: {...props, build: null}};
  }
};

/** captions sit at y 72 %; on a telemetry shot (panels fill 62–75 %) they move up onto the picture (y 55.5 %) */
const CaptionTrack: React.FC<{b: Build}> = ({b}) => {
  const frame = useCurrentFrame();
  const cur = b.shots.find((s) => frame >= s.start && frame < s.end);
  const y = cur?.layout === 'telemetry' ? 0.555 : 0.72;
  return <Captions3D words={b.words} opts={{accent: b.accent, y, ...b.captions}} />;
};

export const X3dVideo: React.FC<X3dProps> = ({video, build, captions = true, accent}) => {
  if (!build) {
    return (
      <AbsoluteFill style={{background: '#14171F', color: '#fff', fontFamily: CAPTION_FONT, fontWeight: 900, fontSize: 48,
        justifyContent: 'center', alignItems: 'center', textAlign: 'center', padding: 80}}>
        No build for “{video}”. Run: python3 tools/x3d_sync.py {video}
      </AbsoluteFill>
    );
  }
  const b = accent ? {...build, accent} : build;
  return (
    <AbsoluteFill style={{backgroundColor: '#0B0D11'}}>
      <ShotStack b={b} />
      {captions && b.words.length > 0 && <CaptionTrack b={b} />}
      <SoundLayer b={b} />
    </AbsoluteFill>
  );
};
