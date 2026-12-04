import React from 'react';
import {ThumbFrame, ThumbText, ThumbVignette} from '../components/ThumbKit';
import * as M from './MangerSets';

/* manger thumbnail — the paradox in one image: a newborn in a stone manger, lit warm and looking at the viewer, under the whole
   night sky (Milky Way, a galaxy, the Bethlehem star), with gold threads running from Him out to the stars.
   Text adds to the title ("If Jesus Was God, Who Ran the Universe When He Was a Baby?"): WHO HELD THE / STARS? */
const t = 1.3;
const SKY = M.makeStars('thm', 260, -40, 0, 1160, 1300);
export const MangerThumb: React.FC = () => (
  <ThumbFrame text={<ThumbText lead="WHO HELD THE" keyWord="STARS?" />}>
    <M.NightSky y0={0} y1={1920} warm={0.2} />
    <M.MilkyWay t={t} cx={560} cy={760} len={2600} ang={-62} />
    <M.Stars stars={SKY} t={t} glintMin={3.6} />
    <M.Galaxy x={850} y={820} r={230} t={0} rot={30} />
    <M.BethlehemStar x={250} y={790} s={0.75} t={t} ray={{x: 420, y: 1180}} rayO={0.6} />
    {/* dark cave rock framing the manger */}
    <path d="M -40 1920 L -40 1180 Q 40 1080 120 1130 Q 150 1300 110 1520 Q 80 1700 160 1920 Z" fill="#100C14" />
    <path d="M 1120 1920 L 1120 1120 Q 1030 1060 960 1120 Q 930 1320 980 1540 Q 1010 1720 930 1920 Z" fill="#100C14" />
    <M.Bloom x={520} y={1280} r={620} o={0.85} />
    <M.GoldThreads x={470} y={1250} grow={1} t={0} o={0.8} n={18} len={1150} />
    <M.Manger x={760} y={1430} s={2.25} t={t} />
    <M.Infant x={790} y={1330} s={2.9} rot={-2} t={0.2} eyes={1} lookX={0} lookY={0} hand={1} grip={0.35} glow={0.7} wide={1} />
    <ThumbVignette cy={0.66} k={0.6} />
  </ThumbFrame>
);
