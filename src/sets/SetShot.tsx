import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Img, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {Camera3D, CamJson} from '../lib/camera3d';

/* A Blender set shot (INTERIORS_AND_3D.md Path A) composited with 2D characters:
   bg layer (the room) → children (characters/props placed with the SAME camera) → fg layer (columns, candle stands…).
   Render the layers with:  xvfb-run -a blender -b -P blender/build_scene.py -- --set <set> --shot <shot> --frames N --fg
                            --out public/sets/<dir>   (see blender/README.md) */
const pad = (n: number) => String(n).padStart(4, '0');

export const useSetCamera = (dir: string) => {
  const [cam, setCam] = useState<CamJson | null>(null);
  const [handle] = useState(() => delayRender(`camera ${dir}`));
  useEffect(() => {
    fetch(staticFile(`sets/${dir}/camera.json`)).then((r) => r.json()).then((j) => { setCam(j); continueRender(handle); });
  }, [dir, handle]);
  return cam;
};

export const SetShot: React.FC<{dir: string; fg?: boolean; frameOffset?: number; children?: (cam: Camera3D, frame: number) => React.ReactNode}> = ({dir, fg = true, frameOffset = 0, children}) => {
  const frame = useCurrentFrame() + frameOffset;
  const cj = useSetCamera(dir);
  if (!cj) return null;
  const i = Math.min(cj.frames.length - 1, frame);
  const cam = Camera3D.fromBlender(cj, i);
  return (
    <AbsoluteFill>
      <Img src={staticFile(`sets/${dir}/bg/${pad(i + 1)}.png`)} style={{position: 'absolute', width: '100%', height: '100%'}} />
      {children && <svg viewBox={`0 0 ${cj.width} ${cj.height}`} width="100%" height="100%" style={{position: 'absolute', inset: 0}}>{children(cam, i)}</svg>}
      {fg && <Img src={staticFile(`sets/${dir}/fg/${pad(i + 1)}.png`)} style={{position: 'absolute', width: '100%', height: '100%'}} />}
    </AbsoluteFill>
  );
};
