/* STAGE 7: every stage 7 comp in one list, so src/Root.tsx and the small entry point register the same things. */
import React from 'react';
import type {Composition as CompositionT} from 'remotion';
import {TurnRow, ROW_W, ROW_H, HEAD_H} from './TurnRows';
import {AWAY_SECONDS, HOLD_SECONDS, SIDE_SECONDS, Stage7Crowd, Stage7Hall, Stage7Hold, Stage7SideWalk, Stage7Talk, Stage7Turn, Stage7WalkAway, TALK_SECONDS, TURN_SECONDS, hallSeconds, type S7Hall} from './TurnClips';

type Any = React.FC<Record<string, unknown>>;
const fr = (s: number) => Math.round(s * 30);
export const Stage7Comps = (Composition: typeof CompositionT): React.ReactNode => (
  <>
    <Composition id="Stage7Row" component={TurnRow as Any} durationInFrames={30} fps={30} width={ROW_W} height={ROW_H} defaultProps={{who: 'man', style: 'was'}} />
    <Composition id="Stage7Heads" component={TurnRow as Any} durationInFrames={30} fps={30} width={ROW_W} height={HEAD_H} defaultProps={{who: 'man', style: 'was', zoom: 'head'}} />
    <Composition id="Stage7Turn" component={Stage7Turn as Any} durationInFrames={fr(TURN_SECONDS)} fps={30} width={1080} height={1920} defaultProps={{style: 'now'}} />
    <Composition id="Stage7SideWalk" component={Stage7SideWalk as Any} durationInFrames={fr(SIDE_SECONDS)} fps={30} width={1080} height={1920} defaultProps={{style: 'now'}} />
    <Composition id="Stage7WalkAway" component={Stage7WalkAway as Any} durationInFrames={fr(AWAY_SECONDS)} fps={30} width={1080} height={1920} defaultProps={{style: 'now'}} />
    <Composition id="Stage7Talk" component={Stage7Talk as Any} durationInFrames={fr(TALK_SECONDS)} fps={30} width={1080} height={1920} defaultProps={{style: 'now'}} />
    <Composition id="Stage7Hold" component={Stage7Hold as Any} durationInFrames={fr(HOLD_SECONDS)} fps={30} width={1080} height={1920} defaultProps={{style: 'now'}} />
    <Composition id="Stage7Crowd" component={Stage7Crowd as Any} durationInFrames={30} fps={30} width={1080} height={1920} defaultProps={{style: 'now'}} />
    {(['behind', 'beside', 'quarter'] as S7Hall[]).map((clip) => (
      <Composition key={clip} id={`Stage7Hall${clip[0].toUpperCase()}${clip.slice(1)}`} component={Stage7Hall as Any} durationInFrames={fr(hallSeconds(clip))} fps={30} width={1080} height={1920} defaultProps={{clip}} />
    ))}
  </>
);
