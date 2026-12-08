import React from 'react';
import {TimelineVideo} from '../engine/TimelineVideo';
import {TIMELINE} from './timeline';
import {timelineFrames} from '../timeline';
import {HorseHUD} from './HorseHUD';

export const HORSE_FRAMES = timelineFrames(TIMELINE);
export const HorseVideo: React.FC = () => (
  <TimelineVideo tl={TIMELINE} keys={['maths', 'trick', '11', 'correct', 'circus', 'reasonable', 'pfungst', 'total', '31', 'three', 'count', 'lifts', 'stops', 'faces']} overlay={(t) => <HorseHUD t={t} />} />
);
