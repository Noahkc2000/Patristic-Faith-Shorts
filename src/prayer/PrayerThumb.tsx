import React from 'react';
import {ThumbFrame, ThumbText, ThumbVignette} from '../components/ThumbKit';
import {CHRIST} from '../characters/cast';
import {Glow} from '../god2/God2Scenes';
import {Cup, Kneeling, NightGarden, PrayerRock} from './PrayerProps';

/* "Why doesn't God answer some prayers?" thumbnail (THUMBNAILS.md): the paradox in one picture — Christ praying in
   Gethsemane, the cup still above Him, sorrowful eyes to the viewer; 3 words "GOD SAID / NO?" (the picture shows WHO was
   refused). Moonlit night (the video's colour script); a warm glow BEHIND Him only (skin colour never shifts). No cross mark. */
const t = 1.2;
export const PrayerThumb: React.FC = () => (
  <ThumbFrame text={<ThumbText lead="GOD SAID" keyWord="NO?" keySize={270} top={210} />}>
    <NightGarden t={t} H={1480} moon={{x: 880, y: 1000, r: 46}} cover={0} city={{x: 760, y: 1485, s: 0.5}} trees="none" />
    <Glow x={480} y={1220} r={520} o={0.5} col="#E8B070" />
    <Cup x={800} y={790} s={0.62} o={1} t={0} />
    {/* owner 2026-12-06: no hands-under-the-chin clasp — His clasped hands rest ON the rock (body behind it, arms over it) */}
    <Kneeling look={CHRIST} x={470} ground={1880} scale={1.62} t={t} seed={61} pose="idle" hands={{l: [-20, -304], r: [18, -308]}}
      handShape={{l: 'fist', r: 'grip'}} lookX={0} lookY={0} pitch={0} expression="anguish" part="body" />
    <PrayerRock x={450} y={1880 + 24 * 1.62} s={1.62 * 1.05} />
    <Kneeling look={CHRIST} x={470} ground={1880} scale={1.62} t={t} seed={61} pose="idle" hands={{l: [-20, -304], r: [18, -308]}}
      handShape={{l: 'fist', r: 'grip'}} lookX={0} lookY={0} pitch={0} expression="anguish" part="arms" />
    <ThumbVignette cx={0.45} cy={0.6} k={0.75} />
  </ThumbFrame>
);
