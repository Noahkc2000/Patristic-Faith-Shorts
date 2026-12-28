import React from 'react';
import {AbsoluteFill, Composition, useCurrentFrame} from 'remotion';
import {FAITH_FRAMES, FPS} from './faithTimes';
import {FaithShotsB} from './FaithShotsB';
/* The test composition of group B of "faith" (shots 7 to 11, 25, 28, 29): the whole length, black outside the group's own frames. Included once from src/Root.tsx. */
const FaithB: React.FC = () => <AbsoluteFill style={{background: '#000'}}><FaithShotsB t={useCurrentFrame() / FPS} /></AbsoluteFill>;
export const FaithCompsB: React.FC = () => <Composition id="FaithB" component={FaithB} durationInFrames={FAITH_FRAMES} fps={FPS} width={1080} height={1920} />;
