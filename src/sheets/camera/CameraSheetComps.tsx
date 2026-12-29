/* The angle sheet's comp (camera upgrade, 2026-12-28), registered in src/Root.tsx. Used by no video.
   One cell a still: many live 3D cells in one comp would need one WebGL canvas each. `out/camera_sheet/make_sheet.py`
   writes the job list for out/sin/tools/shoot.mjs and joins the cells into sheets. */
import React from 'react';
import type {Composition as CompositionT} from 'remotion';
import {CameraAngleCell} from './AngleSheet';

type Any = React.FC<Record<string, unknown>>;
export const CameraSheetComps = (Composition: typeof CompositionT): React.ReactNode => (
  <Composition id="CameraAngleCell" component={CameraAngleCell as Any} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{size: 'FS', elev: 0, yaw: 0, who: 'man'}} />
);
