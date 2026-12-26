/* Prop kit, the pieces added by stage 6 (2026-12-26, opt-in, a new file): the round shield and the bronze cap of about
   1000 BC, and a drinking bowl wide enough to be seen in a hand. Same rules as the other art files: rig units (400 = 1 m),
   base centre at (0, 0), up = minus y, light from the upper left. Cards: PROP_CARDS_WORLD in PropCards.ts. */
import React from 'react';
import type {Art} from './ArtVessels';
import {Blob, INK, K, Lines, PotArt, f, lw} from './artKit';

/** a round hide shield, seen from the front: the bound rim, the stitched hide, a ring of bronze studs, a small boss over the grip */
const roundShield: Art = (W, H) => {
  const sw = lw(W, H), r = W / 2, cy = -H / 2;
  return (
    <g>
      <circle cx={0} cy={f(cy)} r={f(r)} fill={K.leatherD} stroke={INK} strokeWidth={sw} />
      <circle cx={0} cy={f(cy)} r={f(r - 10)} fill="#A8703E" stroke={INK} strokeWidth={sw * 0.6} />
      {/* the shade on the right half, one tone */}
      <path d={`M ${f(r * 0.16)} ${f(cy - (r - 10))} A ${f(r - 10)} ${f(r - 10)} 0 0 1 ${f(r * 0.16)} ${f(cy + (r - 10))} A ${f(r * 0.5)} ${f(r - 10)} 0 0 0 ${f(r * 0.16)} ${f(cy - (r - 10))} Z`} fill="#6E4420" opacity={0.5} />
      {/* the hide is stretched in gores: faint seams from the boss to the rim */}
      <Lines d={[20, 80, 140, 200, 260, 320].map((a) => { const c = Math.cos((a * Math.PI) / 180), s = Math.sin((a * Math.PI) / 180); return `M ${f(c * r * 0.22)} ${f(cy + s * r * 0.22)} L ${f(c * (r - 14))} ${f(cy + s * (r - 14))}`; }).join(' ')} c="#7A4E26" w={2.2} o={0.7} />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <circle key={a} cx={f(Math.cos((a * Math.PI) / 180) * r * 0.66)} cy={f(cy + Math.sin((a * Math.PI) / 180) * r * 0.66)} r={5.2} fill={K.bronzeL} stroke={INK} strokeWidth={2.2} />)}
      <circle cx={0} cy={f(cy)} r={f(r * 0.2)} fill={K.bronze} stroke={INK} strokeWidth={sw * 0.8} />
      <path d={`M ${f(-r * 0.1)} ${f(cy - r * 0.03)} Q ${f(-r * 0.07)} ${f(cy - r * 0.11)} ${f(r * 0.02)} ${f(cy - r * 0.12)}`} fill="none" stroke={K.bronzeL} strokeWidth={3.4} strokeLinecap="round" />
      <path d={`M ${f(-r * 0.74)} ${f(cy - r * 0.4)} Q ${f(-r * 0.6)} ${f(cy - r * 0.7)} ${f(-r * 0.28)} ${f(cy - r * 0.84)}`} fill="none" stroke="#D2A070" strokeWidth={5} strokeLinecap="round" opacity={0.55} />
    </g>
  );
};
/** a plain bronze cap: a bowl, a raised brow band, a small knob. NO cheek plates and no neck guard (those are Roman) */
const bronzeCap: Art = (W, H) => {
  const sw = lw(W, H);
  return (
    <g>
      <Blob d={`M ${f(-W * 0.5)} ${f(-H * 0.12)} Q ${f(-W * 0.52)} ${f(-H * 0.92)} 0 ${f(-H * 0.92)} Q ${f(W * 0.52)} ${f(-H * 0.92)} ${f(W * 0.5)} ${f(-H * 0.12)} Q 0 ${f(-H * 0.26)} ${f(-W * 0.5)} ${f(-H * 0.12)} Z`} fill={K.bronze} sw={sw} />
      <path d={`M ${f(W * 0.12)} ${f(-H * 0.2)} Q ${f(W * 0.36)} ${f(-H * 0.56)} ${f(W * 0.1)} ${f(-H * 0.9)} Q ${f(W * 0.5)} ${f(-H * 0.84)} ${f(W * 0.48)} ${f(-H * 0.16)} Z`} fill={K.bronzeD} opacity={0.6} />
      <path d={`M ${f(-W * 0.3)} ${f(-H * 0.5)} Q ${f(-W * 0.28)} ${f(-H * 0.76)} ${f(-W * 0.06)} ${f(-H * 0.84)}`} fill="none" stroke={K.bronzeL} strokeWidth={5} strokeLinecap="round" opacity={0.8} />
      <Blob d={`M ${f(-W * 0.52)} ${f(-H * 0.18)} Q 0 ${f(-H * 0.36)} ${f(W * 0.52)} ${f(-H * 0.18)} L ${f(W * 0.5)} 0 Q 0 ${f(-H * 0.16)} ${f(-W * 0.5)} 0 Z`} fill={K.bronzeD} sw={sw * 0.8} />
      {[-0.34, -0.17, 0, 0.17, 0.34].map((x) => <circle key={x} cx={f(x * W)} cy={f(-H * (0.1 + (1 - (x / 0.5) ** 2) * 0.13))} r={2.6} fill={K.bronzeL} />)}
      <Blob d={`M -5 ${f(-H * 0.91)} L 0 ${f(-H)} L 5 ${f(-H * 0.91)} Z`} fill={K.bronzeL} sw={sw * 0.8} />
    </g>
  );
};
/** a wide shallow clay bowl: the dark mouth is turned a little to the viewer and the rim is pale, so it reads against a robe */
const drinkingBowl: Art = (W, H) => (
  <g>
    <PotArt W={W} H={H} s={{prof: [[0.3, 0], [0.36, 0.1], [0.84, 0.66], [1, 1]], fill: K.clay, dark: K.clayD, light: K.clayL, mouth: '#4A1F1A'}} />
    {/* a pale rim line all the way round the mouth */}
    <ellipse cx={0} cy={f(-H)} rx={f(W / 2 - 1)} ry={f(Math.max(2, Math.min((W / 2) * 0.22, H * 0.09 + (W / 2) * 0.1)))} fill="none" stroke={K.clayL} strokeWidth={2.2} opacity={0.9} />
  </g>
);

export const ART_WORLD: Record<string, Art> = {roundShield, bronzeCap, drinkingBowl};
