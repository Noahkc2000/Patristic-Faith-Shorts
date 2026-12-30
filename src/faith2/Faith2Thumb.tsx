import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ThumbText} from '../components/ThumbKit';
import {FaithV2} from '../faith/FaithV2';
import {Shot12b} from '../faith/FaithShotsB';
import {DoorOpening} from './Faith2Door';
import {OC} from './faith2Times';

/* The thumbnails of version 2 (the owner, 2026-12-29: "what kind of thumbnail can you make me that would get people to click
   and it says Faith alone? or something of that sort"). Title: "The Bible Says 'Faith Alone' Only Once". Three options to
   compare, each the video's own people drawn again without captions, the head half the width, the words above the hair:
     frame 0  WHO ADDED / ALONE?   Luther at his desk, the pen in his hand (the video shows him add the word to Romans 3:28)
     frame 1  IS FAITH / ENOUGH?   the hungry man at the door that is closing on him (the video's first second)
     frame 2  FAITH / ALONE?       the same picture with the owner's own words (they repeat the title: the check says so)
   Three words at most, no cross, no arrow, no ring. The older ONE HIDDEN WORD thumbnail (src/faith/FaithThumb.tsx) still fits. */
const Place: React.FC<{s: number; hx: number; hy: number; x?: number; y?: number; bg: string; children: React.ReactNode}> = ({s, hx, hy, x = 540, y = 1100, bg, children}) => (
  <AbsoluteFill style={{background: bg}}>
    <AbsoluteFill style={{transformOrigin: '0 0', transform: `translate(${(x - s * hx).toFixed(1)}px, ${(y - s * hy).toFixed(1)}px) scale(${s})`}}>{children}</AbsoluteFill>
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${bg} 0px, ${bg} ${Math.max(0, y - s * hy).toFixed(0)}px, rgba(0,0,0,0) ${(Math.max(0, y - s * hy) + 260).toFixed(0)}px)`}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 78% 60% at 50% 58%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.5) 100%)'}} />
  </AbsoluteFill>
);
export const Faith2Thumb: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <FaithV2.Provider value={true}>
      <AbsoluteFill style={{background: '#000'}}>
        {f === 0 ? (
          <Place s={1.08} hx={596} hy={847} x={560} y={1050} bg="#150D08"><AbsoluteFill style={{filter: 'brightness(1.22) saturate(1.06)'}}><Shot12b t={OC[12] + 2.6} v2={{up: 1, push: 0.5}} /></AbsoluteFill></Place>
        ) : (
          <Place s={1.149} hx={535} hy={845} bg="#0E1420"><DoorOpening t={0.1} bare /></Place>
        )}
        {f === 0 ? <ThumbText lead="WHO ADDED" keyWord="ALONE?" leadSize={124} keySize={236} top={258} />
          : f === 1 ? <ThumbText lead="IS FAITH" keyWord="ENOUGH?" leadSize={150} keySize={186} top={262} />
          : <ThumbText lead="FAITH" keyWord="ALONE?" leadSize={170} keySize={228} top={254} />}
      </AbsoluteFill>
    </FaithV2.Provider>
  );
};
