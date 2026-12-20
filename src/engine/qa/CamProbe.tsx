/* CAMERA PROBE (Ultra T23, 2026-12-20). Same idea as the rig probe: when a render is started with REMOTION_RIG_PROBE=1
   (tools/probe_scene.mjs), every 3D set writes its camera and the floor places of its people to the browser log as
   `CAMPROBE {json}`, once a frame. tools/shots_from_probe.ts turns that into a shots.json (where the cuts are, the camera
   at the start and end of each shot, who is in it), so ANY video built on the 3D set can be put through the camera checks
   without writing its shot table by hand. With the setting off this component is never mounted: nothing changes. */
import React, {useLayoutEffect} from 'react';
import {useCurrentFrame} from 'remotion';

type V3 = [number, number, number];
const r3 = (v: V3): V3 => [Math.round(v[0] * 1000) / 1000, Math.round(v[1] * 1000) / 1000, Math.round(v[2] * 1000) / 1000];

export const CamProbe: React.FC<{camera: {pos: V3; target: V3; fov: number}; chars: {id: string; pos: V3; height?: number}[]}> = ({camera, chars}) => {
  const frame = useCurrentFrame();
  useLayoutEffect(() => {
    // eslint-disable-next-line no-console
    console.log('CAMPROBE ' + JSON.stringify({f: frame, cam: {pos: r3(camera.pos), target: r3(camera.target), fov: Math.round(camera.fov * 100) / 100},
      chars: chars.map((c) => ({id: c.id, pos: r3(c.pos), h: c.height ?? 1.75}))}));
  });
  return null;
};
