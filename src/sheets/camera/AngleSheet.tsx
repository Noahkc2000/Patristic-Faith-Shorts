/* THE ANGLE SHEET FOR OUR RIG (camera upgrade, 2026-12-28). Stills only. Used by no video.

   One cell = ONE person in the open court of the stage 5 test place, filmed by a locked camera. It shows what our flat
   people look like from each size, height and side, so that a camera plan never asks for a view the rig cannot draw.

   How a person is put in the picture (src/engine/Stylized3DEnvironment.tsx): the stage projects the floor point and a
   point 1.75 m above it, and draws the flat figure upright on the screen at that size. So the figure ALWAYS faces the
   lens. It never shows as a thin card. What goes wrong is that he turns with the camera and stays upright on a floor
   that is seen from above. The yellow floor arrow marks the way he really faces: it is a mark on this sheet only.

     size    picture height at the person (SHEET_SIZE)
     elev    degrees the camera stands above (+) or below (-) his eyes (the same measure Recipes.ts checks)
     yaw     degrees the camera stands round to his side (0 = in front). He is still drawn from the front.
     redraw  with `yaw`: draw him turned as this camera would see him (`turnedFor`, stage 7)
     turned  the camera stays in front and the PERSON is turned
     ots     over the shoulder of a second person near the lens: 'engine' = `overShoulder()` as it is, 'aside' = the near person
             stands to one side and the speaker to the other */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {makeCamera, overShoulder, project, type Cam3, type Char3, type V3} from '../../engine/Stylized3DEnvironment';
import {LampRig, LampstandStyle} from '../../engine/Lampstand';
import {routePlace3} from '../../engine/motion/WalkPlace3';
import {HeroSetShot} from '../../engine/sets/HeroSet';
import {turnedFor} from '../../engine/camera/Recipes';
import {aimRotate, dirFromYawElev, frameAt} from '../../engine/camera/Lens';
import {STAGE5_HALL} from '../stage5/Stage5Hall';
import {STAGE5_PARTS} from '../stage5/CameraStage5';
import {turnPerson} from '../stage7/Stage7People';

export type SheetSize = 'EWS' | 'WS' | 'FS' | 'MS' | 'MCU' | 'CU' | 'ECU';
/** Metres of picture height for a person of 2027. CU to FS are the numbers measured on a 2027 figure in
    docs/ideas/camera_when.json; WS and EWS are ShotPresets.SIZE. (`RIG_H` in Rigs.ts is for the older, big-headed figure.) */
export const SHEET_SIZE: Record<SheetSize, {H: number; eyeY: number; fov: number}> = {
  EWS: {H: 24, eyeY: 0.45, fov: 60}, WS: {H: 7, eyeY: 0.36, fov: 46}, FS: {H: 3.4, eyeY: 0.26, fov: 46}, MS: {H: 2.2, eyeY: 0.33, fov: 40},
  MCU: {H: 1.65, eyeY: 0.34, fov: 34}, CU: {H: 1.35, eyeY: 0.36, fov: 28}, ECU: {H: 0.75, eyeY: 0.4, fov: 24},
};
/** his place: the open court, in the sun, clear of the wall's shadow; he faces +z */
const AT: V3 = [5.5, 0, -18], WAY: V3 = [0, 0, 1], EYE = 1.5, D2R = Math.PI / 180;

/** A camera that stands EXACTLY `elev` degrees above his eyes and holds the eyes at `eyeY` of the frame. A low camera may
    not go under the floor: then it comes nearer and the lens gets wider, so the size stays the same. */
export const sheetCam = (size: SheetSize, elev: number, yaw: number): Cam3 => {
  const S = SHEET_SIZE[size], eyeY = Math.abs(elev) >= 40 ? 0.4 : S.eyeY, eye: V3 = [AT[0], AT[1] + EYE, AT[2]], c = dirFromYawElev(yaw, elev);
  const up = (fov: number) => Math.atan((0.5 - eyeY) * 2 * Math.tan((fov * D2R) / 2));                 // how far the eyes sit above the middle of the lens
  const far = (fov: number) => S.H / (2 * Math.tan((fov * D2R) / 2) * Math.cos(up(fov)));
  let fov = S.fov;
  while (EYE + far(fov) * c[1] < 0.15 && fov < 100) fov += 0.5;
  const d = far(fov), pos: V3 = [eye[0] + c[0] * d, eye[1] + c[1] * d, eye[2] + c[2] * d];
  return {...aimRotate({pos, target: eye, fov}, 0, -up(fov)), fov};
};

export type AngleCellProps = {size?: SheetSize; elev?: number; yaw?: number; who?: string; turned?: number; redraw?: boolean; ots?: 'engine' | 'aside'; /** the floor arrow (default: on in FS and wider) */ way?: boolean; label?: string};
export const CameraAngleCell: React.FC<AngleCellProps> = ({size = 'FS', elev = 0, yaw = 0, who = 'man', turned, redraw = false, ots, way, label}) => {
  const P = turnPerson(who), Q = turnPerson('cloth'), A = frameAt(0, [AT[0], EYE, AT[2]], 2.4, 640, 0, 4, 40, 730);
  const near: V3 = ots === 'aside' ? [A.pos[0] - 0.47, 0, A.pos[2] - 1.4] : [AT[0] - 0.1, 0, AT[2] + 1.5];
  const cam: Cam3 = ots === 'aside' ? {pos: A.pos, target: A.target, fov: A.fov} : ots ? overShoulder(0, [near[0], EYE + 0.05, near[2]], [AT[0], EYE - 0.25, AT[2]], 1, 1.25, 0.1, 40) : sheetCam(size, elev, yaw);
  const person = (p: typeof P, at: V3, turn?: number) => {
    const c = routePlace3(cam, () => at)(0);
    return <LampstandStyle people="2027">{STAGE5_PARTS.sunLight(cam, at, <LampRig {...p.rig} seed={p.seed} x={c.x} y={c.y} scale={c.scale} t={2} weight={false} rim={false} shadow={false} {...(turn === undefined ? {} : {turned: turn})} />)}</LampstandStyle>;
  };
  const chars: Char3[] = [{id: 'man', pos: AT, render: () => person(P, AT, turned ?? (redraw || ots ? turnedFor(cam, AT, WAY) : undefined))}];
  if (ots) chars.push({id: 'near', pos: near, render: () => person(Q, near, turnedFor(cam, near, [0, 0, -1]))});
  if (way ?? (!ots && (size === 'FS' || size === 'WS'))) {
    // the way he faces: turned with him when the PERSON is turned (to our right for a positive angle)
    const a = (turned ?? 0) * D2R, f: V3 = [Math.sin(a), 0, Math.cos(a)], r: V3 = [Math.cos(a), 0, -Math.sin(a)], C = makeCamera(cam);
    const pt = (along: number, side: number) => { const q = project(C, [AT[0] + f[0] * along + r[0] * side, 0.01, AT[2] + f[2] * along + r[2] * side]); return `${q.x.toFixed(1)},${q.y.toFixed(1)}`; };
    const shape = [[0.35, -0.05], [0.75, -0.05], [0.75, -0.16], [1.05, 0], [0.75, 0.16], [0.75, 0.05], [0.35, 0.05]].map(([x, y]) => pt(x, y)).join(' ');
    const away = dirFromYawElev(yaw, 0);
    chars.push({id: 'way', pos: [AT[0] - away[0] * 0.05, 0, AT[2] - away[2] * 0.05], noShadow: true, render: () => <polygon points={shape} fill="#FFC928" stroke="#1B1611" strokeWidth={4} strokeLinejoin="round" />});
  }
  return (
    <AbsoluteFill style={{background: '#15110D'}}>
      <HeroSetShot def={STAGE5_HALL} angle="along" hour="golden" t={2} camera={cam} characters={chars} shapeShadows />
      {label && <div style={{position: 'absolute', left: 60, top: 60, padding: '10px 24px', background: '#1B1611', color: '#FFFFFF', fontFamily: 'Montserrat, Arial, sans-serif', fontWeight: 800, fontSize: 54}}>{label}</div>}
    </AbsoluteFill>
  );
};
