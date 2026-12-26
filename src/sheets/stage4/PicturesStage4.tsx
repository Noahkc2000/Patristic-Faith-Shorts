/* PicturesStage4 (stage 4, picture ideas, 2026-12-25): the DRAWN PROOF. Nothing here is used by a video.

   Six lines from finished videos. For each, three OTHER pictures taken from the picture bank (docs/ideas/picture_bank),
   drawn as stills with the kits and the people of 2027. And one action ("a servant fills a stone jar") in twelve VIEWS.
   No words are drawn: each still is shown alone to a fresh reader who is asked what the picture says.

   props  shot  'L1A' ... 'L6C' (line 1 to 6, option A to C) · 'V01' ... 'V12' (the twelve views) · 'seq' = frame n draws shot n
   Render: npx remotion still PicturesStage4 out.png --props='{"shot":"L4A"}' --gl=angle */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {LampstandStyle} from '../../engine/Lampstand';
import {LINE_SHOTS} from './Stage4Lines';
import {VIEW_SHOTS} from './Stage4Views';
import {H, W} from './Stage4Kit';

export const STAGE4_SHOTS: Record<string, React.FC> = {...LINE_SHOTS, ...VIEW_SHOTS};
export const STAGE4_IDS = Object.keys(STAGE4_SHOTS);
export type PicturesStage4Props = {shot: string};

export const PicturesStage4: React.FC<PicturesStage4Props> = ({shot}) => {
  const frame = useCurrentFrame();
  const id = shot === 'seq' ? STAGE4_IDS[Math.min(STAGE4_IDS.length - 1, frame)] : shot;
  const C = STAGE4_SHOTS[id];
  if (!C) throw new Error(`PicturesStage4: no shot "${shot}" (have ${STAGE4_IDS.join(', ')})`);
  return (
    <AbsoluteFill style={{background: '#17120E'}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <LampstandStyle people="2027"><C /></LampstandStyle>
      </svg>
    </AbsoluteFill>
  );
};
