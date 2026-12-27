import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ThumbText} from '../components/ThumbKit';
import {HandShot} from './SinOpen';

/* The thumbnail of the sin video (the channel grid and search; the swipe feed shows frame 0). Title: "God Made Everything
   Good. So Who Made Sin?" The words ADD a question the title does not ask, in the video's own words (26 s: "A trap?"),
   and the picture is the video's first second: her hand an inch under the one fruit. Two words, no cross. */
export const SinThumb: React.FC<{v?: string}> = ({v = 'a'}) => (
  <AbsoluteFill style={{background: '#000'}}>
    <HandShot t={2.9} dist={v === 'b' ? 1.45 : 1.25} sy={v === 'b' ? 0.02 : 0.05} k={1} curl={0.55} lightK={1} seed="thumb" />
    <ThumbText lead="A" keyWord="TRAP?" leadSize={128} keySize={230} top={262} />
  </AbsoluteFill>
);
