/* ProLookCompare — QA composition for the Pro Look (src/engine/ProLook.tsx): REAL frames from the newest videos,
   BEFORE (as published) and AFTER (the same frame inside <ProLook>). One case per frame of the composition.
     mode 'split'  (default) left half BEFORE | right half AFTER, with a divider
     mode 'before' / 'after'  the whole frame one way (for side-by-side sheets and qa_values)
   Stills:  node tools/stills.mjs ProLookCompare out/<dir> 0,1,2,3,4,5,6,7,8,9 1 '{"mode":"after"}'  */
import React from 'react';
import {AbsoluteFill, Freeze, useCurrentFrame} from 'remotion';
import {XmVideo} from '../christmas/XmVideo';
import {WmVideo} from '../wisemen/WmVideo';
import {HellVideo} from '../hell/HellVideo';
import {ProLook, ProLookProps} from './ProLook';

type Case = {video: 'xm' | 'wm' | 'hell'; frame: number; name: string; pro?: Omit<ProLookProps, 'children'>};
export const PRO_CASES: Case[] = [
  {video: 'xm', frame: 20, name: 'Christmas hook — living room'},
  {video: 'xm', frame: 760, name: 'Tertullian writing', pro: {grade: 'lamp'}},
  {video: 'xm', frame: 900, name: 'the cross at dusk', pro: {grade: 'dusk', focus: [0.5, 0.36]}},
  {video: 'wm', frame: 20, name: 'Wise men hook — the old king'},
  {video: 'wm', frame: 330, name: 'magi under the star', pro: {grade: 'night'}},
  {video: 'wm', frame: 960, name: 'Irenaeus in Lyon', pro: {grade: 'lamp'}},
  {video: 'wm', frame: 1250, name: 'Mary + the child, the gifts'},
  {video: 'hell', frame: 20, name: 'Hell hook — Jesus at dusk', pro: {grade: 'dusk'}},
  {video: 'hell', frame: 200, name: 'Peter by the Temple', pro: {grade: 'golden'}},
  {video: 'hell', frame: 1100, name: 'one flame, two men', pro: {grade: 'hellfire'}},
];
export const proCompareDuration = PRO_CASES.length;

const Video: React.FC<{c: Case}> = ({c}) => (
  <Freeze frame={c.frame}>
    {c.video === 'xm' ? <XmVideo noMusic /> : c.video === 'wm' ? <WmVideo noMusic /> : <HellVideo noMusic />}
  </Freeze>
);

const Chip: React.FC<{text: string; x: number; color: string}> = ({text, x, color}) => (
  <div style={{position: 'absolute', top: 36, left: x, transform: 'translateX(-50%)', fontFamily: 'Montserrat, sans-serif', fontWeight: 900,
    fontSize: 34, letterSpacing: 4, color, textShadow: '0 2px 0 #000, 0 0 12px #000'}}>{text}</div>
);

export const ProLookCompare: React.FC<{mode?: 'split' | 'before' | 'after'}> = ({mode = 'split'}) => {
  const frame = useCurrentFrame();
  const c = PRO_CASES[Math.min(PRO_CASES.length - 1, frame)];
  const after = <ProLook {...(c.pro ?? {})}><Video c={c} /></ProLook>;
  if (mode === 'before') return <AbsoluteFill><Video c={c} /></AbsoluteFill>;
  if (mode === 'after') return <AbsoluteFill>{after}</AbsoluteFill>;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{clipPath: 'inset(0 50% 0 0)'}}><Video c={c} /></AbsoluteFill>
      <AbsoluteFill style={{clipPath: 'inset(0 0 0 50%)'}}>{after}</AbsoluteFill>
      <div style={{position: 'absolute', left: 538, top: 0, width: 4, height: 1920, background: '#FFFFFFCC'}} />
      <Chip text="BEFORE" x={270} color="#FFFFFF" />
      <Chip text="PRO LOOK" x={810} color="#FFD93B" />
    </AbsoluteFill>
  );
};
