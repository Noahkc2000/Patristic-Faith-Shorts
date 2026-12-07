import React from 'react';
import {TimelineVideo} from '../engine/TimelineVideo';
import {TIMELINE} from './timeline';
import {timelineFrames} from '../timeline';

export const DEMO_FRAMES = timelineFrames(TIMELINE);
export const StickDemoVideo: React.FC = () => <TimelineVideo tl={TIMELINE} keys={['2600', 'armed', 'one', 'pig', 'shoots']} />;
