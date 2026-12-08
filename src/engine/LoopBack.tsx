/* SEAMLESS REWATCH LOOP (owner, 2026-12-08, skill `.claude/skills/viral-polish/`): the final 30 frames carry the viewer
   straight back into Frame 1. The last `whip` frames are a whip-pan (eased slide with horizontal motion blur) from the
   current shot into the EXACT frame-1 picture, so the replay starts where the cut lands. A whip, never a dissolve (plain
   crossfades stay banned). Hidden ending still applies: the payoff line ends before the whip; during the last 30 frames the
   characters ease back toward their frame-1 pose (use `loopK(frame)` to blend poses / camera back to the frame-1 values).

   USE: <LoopWhip firstFrame={<Shot1 t={0} … />}> …the whole video… </LoopWhip> */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';

export const LOOP_FRAMES = 30;
const easeInOutCubic = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
/** 0 before the last 30 frames → 1 on the last frame (eased): blend poses / camera keys back to their frame-1 values. */
export const loopK = (frame: number, durationInFrames: number, frames = LOOP_FRAMES) =>
  easeInOutCubic(Math.min(1, Math.max(0, (frame - (durationInFrames - frames)) / (frames - 1))));

export const LoopWhip: React.FC<{children: React.ReactNode; firstFrame: React.ReactNode; whip?: number; dir?: 1 | -1}> = ({children, firstFrame, whip = 9, dir = 1}) => {
  const frame = useCurrentFrame();
  const {durationInFrames, width} = useVideoConfig();
  const start = durationInFrames - whip;
  if (frame < start) return <>{children}</>;
  const k = easeInOutCubic((frame - start + 1) / whip); // reaches exactly 1 on the last frame
  const speed = Math.sin(Math.PI * k); // fastest mid-whip
  const blur = 26 * speed;
  // horizontal-only motion blur (a real whip smears sideways, not in every direction)
  const style = (x: number): React.CSSProperties => ({transform: `translateX(${x}px)`, filter: blur > 0.5 ? 'url(#loopWhipBlur)' : undefined});
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><filter id="loopWhipBlur" x="-10%" y="0" width="120%" height="100%"><feGaussianBlur stdDeviation={`${blur} 0`} /></filter></svg>
      <AbsoluteFill style={style(-dir * width * k)}>{children}</AbsoluteFill>
      <AbsoluteFill style={style(dir * width * (1 - k))}>{firstFrame}</AbsoluteFill>
    </AbsoluteFill>
  );
};
