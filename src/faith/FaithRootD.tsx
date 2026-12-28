import React from 'react';
import {AbsoluteFill, Composition, useCurrentFrame} from 'remotion';
import {FaithShotsD} from './FaithShotsD';
import {FAITH_FRAMES, FPS} from './faithTimes';
/* The test composition of group D of "faith" (shots 15, 16, 23, 24, 26): the whole length, black outside the group's own frames. Included once from src/Root.tsx. */
const FaithD: React.FC = () => <AbsoluteFill style={{background: '#000'}}><FaithShotsD t={useCurrentFrame() / FPS} /></AbsoluteFill>;
export const FaithCompsD: React.FC = () => <Composition id="FaithD" component={FaithD} durationInFrames={FAITH_FRAMES} fps={FPS} width={1080} height={1920} />;
