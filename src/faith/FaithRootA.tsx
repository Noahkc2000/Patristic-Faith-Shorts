import React from 'react';
import {AbsoluteFill, Composition, useCurrentFrame} from 'remotion';
import {FAITH_FRAMES, FPS} from './faithTimes';
import {FaithShotsA} from './FaithShotsA';
/* The test composition of group A of "faith" (shots 4, 5, 6, 12 + 13, 14, 17): the whole length, black outside the group's own frames. Included once from src/Root.tsx. */
const FaithA: React.FC = () => <AbsoluteFill style={{background: '#000'}}><FaithShotsA t={useCurrentFrame() / FPS} /></AbsoluteFill>;
export const FaithCompsA: React.FC = () => <Composition id="FaithA" component={FaithA} durationInFrames={FAITH_FRAMES} fps={FPS} width={1080} height={1920} />;
