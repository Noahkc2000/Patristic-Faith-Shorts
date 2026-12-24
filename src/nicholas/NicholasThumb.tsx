/* THE THUMBNAIL of "Why Santa Only Comes at Night": THREE OPTIONS for the owner to compare (THUMBNAILS.md: one big face
   with its eyes on the viewer, three words at most, words that ADD to the title, the picture intriguing with the words
   covered, no cross mark). Each is a moment of the video itself, framed lower so the words stand above the head.
     a · TELL / NO ONE   Santa, one finger at his lips (the recommended one: everyone knows him in a second)
     b · HE GOT / CAUGHT Santa stopped mid-step, seen from the child's pillow
     c · NOT TOYS. / GOLD.  young Nicholas at his lit window at night, a finger at his lips, a bag of gold on the sill
   One composition, three frames (frame 0 = a, 1 = b, 2 = c), so one bundle renders all three:
     GL=angle node tools/stills.mjs NicholasThumb out/nicholas/thumb/s1 0,1,2 1 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ThumbText, ThumbVignette} from '../components/ThumbKit';
import {frameExact} from '../engine/camera/CameraStd';
import type {Cam3} from '../engine/camera/Lens';
import {T} from './nicholasTimes';
import {EYES_AT, EYES_T, SantaCaught, SantaShh, YoungNicholas} from './NicholasOpen';
import {NICK_H} from './NicholasWorld';
import {Coin, Purse, scr} from './NicholasArt';
import type {V3} from '../engine/Stylized3DEnvironment';

const CAM_A = frameExact(0, EYES_T, 2.7, 1090, 4, -1, 32, 540) as Cam3;
const CAM_B = frameExact(0, EYES_AT, 3.5, 960, 6, -3, 55, 540) as Cam3;
const CAM_C = frameExact(0, [NICK_H.win.x, 1.5, -0.66] as V3, 2.6, 1190, 3, 0, 32, 540) as Cam3;

/** the gold on Nicholas's sill (its top is 0.9 m up and half a metre deep): a few coins lying loose, one leaning on the bag,
    and the tied bag. Drawn over the scene at its true place, so the gold keeps its own bright colour in the night. */
const SillGold: React.FC = () => {
  const W = NICK_H.win, b = scr(CAM_C, [W.x + 0.27, W.y, -0.2]), c = scr(CAM_C, [W.x + 0.03, W.y, -0.16]), s = c.ppm * 2.7, r = s * 0.017;
  const lie: [number, number, number][] = [[-r * 1.5, r * 0.2, -6], [r * 0.9, r * 0.3, 8], [-r * 0.2, -r * 0.3, 2]];
  return (
    <g>
      <ellipse cx={(b.x + c.x) / 2} cy={b.y + 4} rx={b.x - c.x + r * 2.2} ry={r * 0.5} fill="#0B1024" opacity={0.45} />
      {lie.map(([dx, dy, rot], i) => <Coin key={i} x={c.x + dx} y={c.y + dy} s={s} tilt={0.7} rot={rot} />)}
      <Coin x={b.x - b.ppm * 0.135} y={b.y - r * 0.86} s={s} tilt={0.22} rot={-14} />
      <Purse x={b.x} y={b.y} s={b.ppm * 1.5} rot={-4} glint={0.95} />
    </g>
  );
};

export const NicholasThumb: React.FC<{v?: 'a' | 'b' | 'c'}> = ({v}) => {
  const f = useCurrentFrame(), w = v ?? (['a', 'b', 'c'] as const)[Math.min(2, f)];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {w === 'a' && <SantaShh t={T.why + 0.9} cam={CAM_A} />}
      {w === 'b' && <SantaCaught t={1.08} cam={CAM_B} foot={2.8} />}
      {w === 'c' && <YoungNicholas t={5.2} cam={CAM_C} secret />}
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>{w === 'c' && <SillGold />}<ThumbVignette cy={0.58} k={0.62} /></svg>
      {w === 'a' && <ThumbText lead="TELL" keyWord="NO ONE" leadSize={128} keySize={222} top={150} />}
      {w === 'b' && <ThumbText lead="HE GOT" keyWord="CAUGHT" leadSize={124} keySize={206} top={150} />}
      {w === 'c' && <ThumbText lead="NOT TOYS." keyWord="GOLD." leadSize={120} keySize={250} top={150} />}
    </AbsoluteFill>
  );
};
