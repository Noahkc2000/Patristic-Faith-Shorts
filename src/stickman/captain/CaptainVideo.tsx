import React from 'react';
import {TimelineVideo} from '../engine/TimelineVideo';
import {TIMELINE} from './timeline';
import {timelineFrames} from '../timeline';
import {CaptainHUD} from './CaptainHUD';

export const CAPTAIN_FRAMES = timelineFrames(TIMELINE);
export const CaptainVideo: React.FC = () => (
  <TimelineVideo tl={TIMELINE} keys={['17000', '17,000', 'eye', 'manual', '84', 'thin', 'millimetre', 'blows', 'headfirst', 'grabs', 'freeze', 'dead', 'anyway', 'alone', '20', 'alive', 'window']} overlay={(t) => <CaptainHUD t={t} />} />
);
