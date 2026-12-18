/* CAMERA FRAME — the 2D part of a camera that Cam3 cannot express: ROLL (dutch angle, shake roll), 2D shake offsets and the
   horizontal motion blur of a whip pan. Wrap the WHOLE shot (3D set + SVG characters + foreground) in it so every layer
   rolls together (T4 camera upgrade 2026-12-18).
   USE: <CameraFrame roll={cam.roll} blur={whip.blur}> <Stylized3DEnvironment camera={cam} … /> </CameraFrame>
   It scales the frame up just enough that a roll never shows an edge (rollCover). Defaults = no change at all. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {rollCover} from './Shake';

export const CameraFrame: React.FC<{roll?: number; dx?: number; dy?: number; blur?: number; children: React.ReactNode; id?: string}> = ({roll = 0, dx = 0, dy = 0, blur = 0, children, id = 'camframe'}) => {
  const active = Math.abs(roll) > 1e-3 || Math.abs(dx) > 1e-3 || Math.abs(dy) > 1e-3;
  const fid = `${id}Blur`;
  const s = active ? rollCover(roll, Math.max(Math.abs(dx), Math.abs(dy))) : 1;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {blur > 0.5 && <svg width={0} height={0} style={{position: 'absolute'}}><filter id={fid} x="-10%" y="0" width="120%" height="100%"><feGaussianBlur stdDeviation={`${blur.toFixed(2)} 0`} /></filter></svg>}
      <AbsoluteFill style={{transform: active ? `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) rotate(${roll.toFixed(3)}deg) scale(${s.toFixed(4)})` : undefined, transformOrigin: '50% 50%', filter: blur > 0.5 ? `url(#${fid})` : undefined}}>
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
