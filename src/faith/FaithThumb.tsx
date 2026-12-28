import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ThumbText} from '../components/ThumbKit';
import {OpenPicture, ShotTwo} from './FaithOpen';
import {CUT} from './faithTimes';

/* The thumbnail of the faith video (the channel grid and search; the swipe feed shows frame 0). Title: "The Bible Says
   'Faith Alone' Only Once". The words ADD a question the title does not ask (which word?), and the picture is the video's
   own opening: her thumb over one word before "by faith alone", a red letter showing at its edge. Three words, no cross.
   Frame 0 is the close view, frame 1 the wide view of the same moment (two options to compare). */
export const FaithThumb: React.FC<{v?: string}> = () => {
  const wide = useCurrentFrame() >= 1;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {wide ? <OpenPicture t={0.3} version={1} /> : <ShotTwo t={CUT[2] + 0.02} />}
      <ThumbText lead="ONE HIDDEN" keyWord="WORD" leadSize={118} keySize={236} top={262} />
    </AbsoluteFill>
  );
};
