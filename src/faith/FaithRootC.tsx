import React from 'react';
import {AbsoluteFill, Composition, useCurrentFrame} from 'remotion';
import {FaithShotsC} from './FaithShotsC';
import {FAITH_FRAMES, FPS} from './faithTimes';
/* The composition of "faith" that belongs to group C (shots 18 to 22, 27, 30): the whole video's clock, black outside its shots. No captions, no sound.
   Included once from src/Root.tsx. */
const FaithC: React.FC = () => <AbsoluteFill style={{background: '#000'}}><FaithShotsC t={useCurrentFrame() / FPS} /></AbsoluteFill>;
export const FaithCompsC: React.FC = () => <Composition id="FaithC" component={FaithC} durationInFrames={FAITH_FRAMES} fps={FPS} width={1080} height={1920} />;
