// Registers the 3D explainer channel's compositions (imported once from src/Root.tsx):
//   X3dVideo          generic — pass --props='{"video":"<name>"}'
//   X3d-<name>        one per synced video (every public/x3d/<name>/build.json found), for the Studio sidebar
import React from 'react';
import {Composition, Folder, getStaticFiles} from 'remotion';
import {X3dVideo, x3dMetadata} from './X3dVideo';

const synced = () => {
  try {
    return getStaticFiles()
      .map((f) => /^x3d\/([^/_][^/]*)\/build\.json$/.exec(f.name)?.[1])
      .filter((x): x is string => Boolean(x));
  } catch {
    return [];
  }
};

export const X3dCompositions: React.FC = () => (
  <Folder name="X3D-Explainer">
    <Composition id="X3dVideo" component={X3dVideo} calculateMetadata={x3dMetadata}
      durationInFrames={60} fps={30} width={1080} height={1920} defaultProps={{video: 'demo', build: null}} />
    {synced().map((v) => (
      <Composition key={v} id={`X3d-${v.replace(/[^a-zA-Z0-9-]/g, '-')}`} component={X3dVideo} calculateMetadata={x3dMetadata}
        durationInFrames={60} fps={30} width={1080} height={1920} defaultProps={{video: v, build: null}} />
    ))}
  </Folder>
);
