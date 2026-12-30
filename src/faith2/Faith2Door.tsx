/* "faith", version 2: THE NEW SHOTS AT THE DOOR. All of them are drawn by the first cut's own door scenes (src/faith/FaithShotsC.tsx),
   so the house, the two men, their hands and the rain are the ones the viewer meets in the middle of the video.
     B01   THE OPENING. Three versions of the first-second event (the opening gate asks for three, judged by eye):
             1  the page: her thumb hides the small word in front of FAITH ALONE (the first cut's opening)
             2  from inside the house: the door swings shut on the wet, hungry man's face (James's own picture; it comes back at 1:10)
             3  inside, from the side: the man of the house pushes the door shut on him
           No door is heard under the hook sentence: the leaf meets its frame in the pause after "once."
     B24e  the fed man, nearer, the loaf in his hands; the light from above comes down on him
     B27a  the open door and the bread, wide: FAITH
     B28a  inside the shut door: the householder alone, the bread untouched, the lamp goes out */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FaithOpenShots, OpenHeadline} from '../faith/FaithOpen';
import {Shot19, Shot20, Shot27, Shot30, DOOR_SHUT} from '../faith/FaithShotsC';
import {atO, OC, S, at, endOf, endOfShot, oEnd, warp, type ShotId} from './faith2Times';

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => { const x = c01(v); return x * x * (3 - 2 * x); };
const sm = (a: number, b: number, t: number) => ease((t - a) / (b - a));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
type NewShot = React.FC<{t: number; open?: 1 | 2 | 3}>;

/** the second the leaf meets its frame in the opening: in the pause between "once." and "With" */
export const OPEN_SHUT = Math.round((endOf('once', 1.5) + 0.1) * 30) / 30;
/** the door's swing in the opening: it starts on frame 2, is half way at one second, and meets its frame at OPEN_SHUT */
const swingAt = (t: number) => { const u = c01((t - 2 / 30) / (OPEN_SHUT - 2 / 30)); return Math.pow(u, 1.55); };
/** opening 2, how far the door stands open (1.12 = wide, 0 = shut): it swings to the edge of his face in the first half second, WAITS there while his face falls, squeezes over one eye, and slams */
const OPEN_KEYS: [number, number][] = [[0, 1.12], [0.3, 0.99], [0.8, 0.93], [1.2, 0.87], [1.6, 0.82], [2.0, 0.76], [2.3, 0.66], [OPEN_SHUT - 0.1, 0.42], [OPEN_SHUT, 0]];
const openAt = (t: number) => { for (let i = 1; i < OPEN_KEYS.length; i++) { const [a, va] = OPEN_KEYS[i - 1], [b, vb] = OPEN_KEYS[i]; if (t <= b) { const u = c01((t - a) / (b - a)); return lerp(va, vb, i === OPEN_KEYS.length - 1 ? u * u : i === 1 ? 1 - (1 - u) * (1 - u) : u * u * (3 - 2 * u)); } } return 0; };

const PUSH = [0.6, 1.5, -6, 1, 0.6, -0.8, -0.9, -30];
/** his open hand: it begs, comes up into the gap when the door moves, is pulled back at the second shove, and sinks to his chest. [second, x, y, roll] */
const FAR_KEYS: number[][] = [[0, -150, -345, -150], [0.2, -150, -345, -150], [0.55, -132, -392, -150], [1.3, -126, -380, -150], [2.1, -56, -278, -150]];
const farAt = (t: number, K: number[][] = FAR_KEYS): number[] => { let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++; const a = K[i], b = K[i + 1], u = sm(a[0], b[0], t); return [lerp(a[1], b[1], u), lerp(a[2], b[2], u), lerp(a[3], b[3], u)]; };
const Opening: React.FC<{t: number; open?: 1 | 2 | 3; bare?: boolean}> = ({t, open = 2, bare = false}) => {
  const pop = 0.55 + 0.45 * c01((t * 30) / 5);
  if (open === 1) return <FaithOpenShots t={warp([[0, 0], [S.B01b - 1 / 30, OC[2] - 1 / 60]], t)} version={1} />;
  if (open === 3) { const T0 = atO('well', 55.9) + 0.5; return <AbsoluteFill><Shot20 t={warp([[0, T0], [OPEN_SHUT, DOOR_SHUT], [S.B01b, DOOR_SHUT + (S.B01b - OPEN_SHUT)]], t)} /><OpenHeadline pop={pop} /></AbsoluteFill>; }
  const op = openAt(t), sw = 1 - op / 1.12;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{filter: 'brightness(1.22)'}}><Shot19 t={t + 40} o={{open: op, up: 1 - sm(1.3, 2.0, t), lit: 1 - 0.55 * sw, sad: 40 + 1.35, alarm: 40 + 0.2, mx: lerp(lerp(-0.12, -0.05, sm(0.3, 0.9, t)), 0.03, sm(1.2, 2.0, t)), cy: 890, far: farAt(t), push: [...PUSH.slice(0, 7), -6 - 12 * (Math.sin(Math.PI * sm(0.05, 0.4, t)) + Math.sin(Math.PI * sm(1.0, 1.45, t)) + sm(2.25, 2.5, t)), -46 * (Math.sin(Math.PI * sm(0.05, 0.4, t)) + Math.sin(Math.PI * sm(1.0, 1.45, t)) + sm(2.25, 2.5, t))], near: [72, -322, -4, -352]}} /></AbsoluteFill>
      {!bare && <OpenHeadline pop={pop} />}
    </AbsoluteFill>
  );
};
/** the opening's picture for the thumbnail: `bare` leaves the video's own headline out */
export {Opening as DoorOpening};

/** B24e: nearer to the fed man. The picture is the first cut's own (the bread is in his hands); the camera goes to him and the light from above comes down */
const FedMan: NewShot = ({t}) => {
  const u = sm(S.B24e, endOfShot('B24e'), t), k = lerp(1.17, 1.195, u), O = oEnd(27);
  return (
    <AbsoluteFill style={{background: '#0B0E18', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${k.toFixed(4)})`, transformOrigin: '90px -400px'}}>
        {/* the camera's step down leaves a strip above the first cut's picture: the same wall, turned over, fills it */}
        <AbsoluteFill style={{transform: 'scaleY(-1)', transformOrigin: '0px 0px'}}><Shot27 t={O - 0.05 + 0.25 * (t - S.B24e)} /></AbsoluteFill>
        <AbsoluteFill><Shot27 t={O - 0.05 + 0.25 * (t - S.B24e)} /></AbsoluteFill>
      </AbsoluteFill>
      {/* the night closes in softly at the top edge */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(9,11,20,0.94) 0px, rgba(9,11,20,0.6) 70px, rgba(9,11,20,0) 170px)'}} />
    </AbsoluteFill>
  );
};

/** B27a: the open door and the bread once more, wide and warm */
const OpenDoor: NewShot = ({t}) => <AbsoluteFill><Shot27 t={oEnd(27) + 0.9 + 0.25 * (t - S.B27a)} /></AbsoluteFill>;

/** B28a: inside the shut door. The lamp gutters on "a body that" and goes out on "doesn't", as in the first cut */
const Alone: NewShot = ({t}) => <AbsoluteFill style={{filter: `brightness(${(1 + 0.45 * sm(at('breathe', 115.2), at('breathe', 115.2) + 0.5, t)).toFixed(3)})`}}><Shot30 t={warp([[S.B28a, OC[30]], [at('nothing', 113), atO('nothing', 88)], [at('body', 114), atO('body', 89)], [at("doesn't", 114.6), atO("doesn't", 90)], [at('breathe', 115.2), atO('breathe', 90)], [S.B28b - 1 / 30, OC[31] - 1 / 60]], t)} /></AbsoluteFill>;

export const DOOR_SHOTS: Partial<Record<ShotId, NewShot>> = {B01: Opening, B24e: FedMan, B27a: OpenDoor, B28a: Alone};
