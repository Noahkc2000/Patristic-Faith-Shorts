/* CAMERA STANDARD, the drawing helpers (Ultra T23, 2026-12-20). OPT-IN. The maths is in CameraStd.ts.

   dofChars      people on a 3D floor get the lens's own blur by their distance (the one in focus stays sharp)
   Plane         a flat painted layer placed by the 3D camera (true parallax against the set and the people)
   MoveBlur      the streak of a fast move, along x and y
   StdShot       one wrapper for a whole shot: the standard shake's roll and the fast-move streak together */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {Char3} from '../Stylized3DEnvironment';
import type {Cam3, V3} from './Lens';
import {LensDofOpts, lensDof, planeAt} from './CameraStd';
import {rollCover} from './Shake';

/** Each person is blurred by the lens for their own distance. Under half a pixel nothing is added (the picture is unchanged). */
export const dofChars = (chars: Char3[], cam: Cam3, o: LensDofOpts): Char3[] => {
  const L = lensDof(cam, o);
  return chars.map((c) => {
    const h = c.height ?? 1.75, b = L.blurAt([c.pos[0], c.pos[1] + h * 0.6, c.pos[2]]);
    if (b < 0.5) return c;
    return {...c, render: (p) => <g style={{filter: `blur(${b.toFixed(2)}px)`}}>{c.render(p)}</g>};
  });
};

/** A flat layer drawn at `pxPerM` px for a metre with its (0, 0) at the world point `anchor`, placed by the camera. */
export const Plane: React.FC<{cam: Cam3; anchor: V3; pxPerM?: number; blur?: number; children: React.ReactNode}> = ({cam, anchor, pxPerM = 100, blur = 0, children}) => {
  const p = planeAt(cam, anchor, pxPerM);
  if (!p.visible) return null;
  return <g transform={`translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) scale(${p.scale.toFixed(5)})`} style={blur >= 0.5 ? {filter: `blur(${(blur / p.scale).toFixed(2)}px)`} : undefined}>{children}</g>;
};

/** The streak of a fast move. x and y in px, from moveBlur(). Under half a pixel it draws its children untouched. */
export const MoveBlur: React.FC<{x?: number; y?: number; id?: string; children: React.ReactNode}> = ({x = 0, y = 0, id = 'moveblur', children}) => {
  if (x < 0.5 && y < 0.5) return <AbsoluteFill>{children}</AbsoluteFill>;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><filter id={id} x="-8%" y="-8%" width="116%" height="116%"><feGaussianBlur stdDeviation={`${x.toFixed(2)} ${y.toFixed(2)}`} /></filter></svg>
      <AbsoluteFill style={{filter: `url(#${id})`}}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

/** One wrapper for a whole shot (set + people + foreground): the shake's roll, scaled so no edge shows, and the streak. */
export const StdShot: React.FC<{roll?: number; blur?: {x: number; y: number}; id?: string; children: React.ReactNode}> = ({roll = 0, blur, id = 'stdshot', children}) => {
  const active = Math.abs(roll) > 1e-3, s = active ? rollCover(roll, 0) : 1;
  return (
    <MoveBlur x={blur?.x} y={blur?.y} id={`${id}Blur`}>
      <AbsoluteFill style={{transform: active ? `rotate(${roll.toFixed(3)}deg) scale(${s.toFixed(4)})` : undefined, transformOrigin: '50% 50%'}}>{children}</AbsoluteFill>
    </MoveBlur>
  );
};
