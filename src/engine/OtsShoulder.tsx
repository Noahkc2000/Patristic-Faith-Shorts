/* OVER-THE-SHOULDER FOREGROUND (shot-design skill §1/§3; moment v3.1 analysis 2026-12-10: "no OTS, no foreground parallax").
   Pairs with `overShoulder()` in Stylized3DEnvironment: the camera sits behind the listener's shoulder, so the listener's
   head + shoulder must fill one lower corner of the frame — big, out of focus, darker than the speaker, seen from BEHIND.
   This draws exactly that: <Person back> (hair/headcloth from behind, no face), cropped by the frame edge, blurred like the
   foreground focus plane, value pulled down so the speaker stays the brightest face. Draw it LAST (over the 3D scene + the
   speaker), and keep it out of the caption band (y 62–72 %) — it sits in the lower corner under the captions or at the side.

   USE: <OtsShoulder look={THIEF_WHITE} side="left" t={t} />   // the listener's right shoulder in the lower-left corner
   Tip: let it drift a little against the camera move (parallax: `drift` px) so the frame feels deep. */
import React from 'react';
import {CharacterStyleContext, Look, Person} from '../characters/Person';

export const OtsShoulder: React.FC<{
  look: Look; t: number;
  /** which lower corner the shoulder fills */
  side?: 'left' | 'right';
  /** px of blur (foreground plane) */
  blur?: number;
  /** 0..1 how much darker than the scene (keeps the speaker brightest) */
  dim?: number;
  /** rig scale (2–3 = head + shoulder fill ~40 % of the width) */
  scale?: number;
  /** screen y of the FEET line (default 2900 at scale 2.4 → head centre ≈ y 1460, shoulders at the bottom edge) */
  y?: number;
  /** parallax drift in px over time (positive = moves toward the frame centre) */
  drift?: number;
  seed?: number;
}> = ({look, t, side = 'left', blur = 7, dim = 0.35, scale = 2.4, y = 2900, drift = 0, seed = 5}) => {
  const x = (side === 'left' ? 150 : 930) + (side === 'left' ? 1 : -1) * drift;
  const outerStyle = React.useContext(CharacterStyleContext); // opt-in eyeTurn passes through (defaults unchanged)
  return (
    <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1], eyeTurn: outerStyle.eyeTurn, hands: outerStyle.hands}}>
      <g style={{filter: `blur(${blur}px) brightness(${1 - dim})`}}>
        <Person look={look} back x={x} y={y} scale={scale} t={t} seed={seed} hideBelow flip={side === 'right'}
          life={{groundShadow: false}} />
      </g>
    </CharacterStyleContext.Provider>
  );
};
