// JOBS CHANNEL compositions — kept in their own file so the channel stays separate (registered once from src/Root.tsx).
import React from 'react';
import {Composition} from 'remotion';
import {CoalThumb} from './coal_miner/CoalThumb';
import {JOBS_MOTION_FRAMES, JobsMotionTest} from './tests/JobsMotionTest';
import {JOBS_COMMANDS_FRAMES, JobsCommandsTest, JobsCommandSheet} from './tests/JobsCommandsTest';
import {CoalRigTest} from './coal_miner/CoalRigTest';
import {COAL_FRAMES, CoalMinerVideo} from './coal_miner/CoalMinerVideo';
import {OddJobsAvatar, OddJobsBanner} from './brand/OddJobsBrand';
import {JobsAnimals, JobsCastSheet, JobsExpressions, JobsHands, JobsTurnaround} from './sheets/JobsSheets';

const FPS = 30, W = 1080, H = 1920;
export const JobsCompositions: React.FC = () => (
  <>
    <Composition id="JobsCastSheet" component={JobsCastSheet} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="JobsTurnaround" component={JobsTurnaround as React.FC<any>} durationInFrames={1} fps={FPS} width={W} height={H} defaultProps={{who: 'Tomo'}} />
    <Composition id="JobsExpressions" component={JobsExpressions as React.FC<any>} durationInFrames={1} fps={FPS} width={W} height={H} defaultProps={{who: 'Tomo'}} />
    <Composition id="JobsHands" component={JobsHands} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="JobsAnimals" component={JobsAnimals} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="JobsMotionTest" component={JobsMotionTest} durationInFrames={JOBS_MOTION_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="JobsCommandsTest" component={JobsCommandsTest} durationInFrames={JOBS_COMMANDS_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="CoalThumbA" component={CoalThumb as React.FC<any>} durationInFrames={1} fps={FPS} width={W} height={H} defaultProps={{v: 'A'}} />
    <Composition id="CoalThumbB" component={CoalThumb as React.FC<any>} durationInFrames={1} fps={FPS} width={W} height={H} defaultProps={{v: 'B'}} />
    <Composition id="CoalRigTest" component={CoalRigTest} durationInFrames={90} fps={FPS} width={W} height={H} />
    <Composition id="CoalMinerVideo" component={CoalMinerVideo} durationInFrames={COAL_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="OddJobsAvatar" component={OddJobsAvatar} durationInFrames={1} fps={FPS} width={800} height={800} />
    <Composition id="OddJobsBanner" component={OddJobsBanner as React.FC<any>} durationInFrames={1} fps={FPS} width={2560} height={1440} defaultProps={{guide: false}} />
    <Composition id="JobsCommandSheet" component={JobsCommandSheet} durationInFrames={1} fps={FPS} width={W} height={H} />
  </>
);
