/* Assessment 2026-12-09: the final shot of "What happens the moment you die?" rebuilt with NatureKit v2 (opt-in `v2`), for a
   before/after. Composition MomentV2Test: frames 0–89 = the v1 shot (38.4 s → 41.4 s), 90–179 = the same shot with v2. */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {S16} from './MomentScenes';
import {T} from './momentTimes';

export const MomentV2Test: React.FC = () => {
  const f = useCurrentFrame();
  const t = 38.4 + (f % 90) / 30;
  return <AbsoluteFill><S16 t={t} T={T} v2={f >= 90} /></AbsoluteFill>;
};
