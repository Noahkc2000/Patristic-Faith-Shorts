// Hard to Fathom mascot — "the open-minded kid" from the owner's pencil sketch (2026-12-17):
// chest-up, round bowl-shaped head with the top sliced off flat, a pink brain bulging out of the cut,
// big round eyes with swirl pupils looking UP at the ideas, a small amazed "o" mouth, short neck, T-shirt.
// Pure function of t (0..1 = one loop) so every animation loops seamlessly.
import React from 'react';

export const C = {
  bgTop: '#1B3241', bg: '#0E1A22', bgBot: '#070E13',
  orange: '#FF6A13', orangeDk: '#CF4E05', white: '#F2F0EB', grey: '#7F93A0', greyLt: '#A9B8C2',
  ink: '#0B1218', skin: '#F5C49C', skinDk: '#DE9F76', cyan: '#38BDF8', cyanLt: '#7FDBFF', cap: '#22C8F2',
  brain: '#F7A6BA', brainDk: '#E07D99', brainLn: '#B9506F', yellow: '#FFD23F', mouth: '#4A1520', tongue: '#E2596F',
};
export const TAU = Math.PI * 2;
const OL = 11; // outline width in mascot units (head = 400 wide)

export function spiralPath(cx: number, cy: number, R: number, turns: number, rot: number) {
  const end = turns * TAU; let d = '';
  for (let th = 0; th <= end + 1e-6; th += 0.12) {
    const r = (R * th) / end, x = cx + r * Math.cos(th + rot), y = cy + r * Math.sin(th + rot);
    d += (d ? ' L' : 'M') + x.toFixed(2) + ' ' + y.toFixed(2);
  }
  return d;
}

// Head outline: the top edge follows the FRONT of the cut ellipse (rx 200, ry 22), then a bowl down to the chin.
export const HEAD = 'M -220 0 Q 0 46 220 0 C 228 124 204 222 124 280 Q 0 334 -124 280 C -204 222 -228 124 -220 0 Z';

const LOBES: [number, number, number][] = [
  [-166, -36, 64], [-100, -104, 74], [-8, -132, 82], [92, -108, 76], [168, -38, 62],
  [-58, -52, 88], [62, -52, 88], [0, -40, 92],
];

export const Brain: React.FC<{t: number; idPrefix: string}> = ({t, idPrefix}) => {
  const pulse = 1 + 0.018 * Math.sin(t * TAU * 4);
  const clip = `${idPrefix}-brainclip`;
  return (
    <g transform={`translate(0 0) scale(${pulse}) `}>
      <defs>
        <clipPath id={clip}><rect x={-320} y={-320} width={640} height={326} /></clipPath>
        <clipPath id={`${clip}-in`}>{LOBES.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}</clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        {/* union outline: thick strokes first, fills on top */}
        {LOBES.map(([x, y, r], i) => <circle key={'o' + i} cx={x} cy={y} r={r} fill={C.ink} stroke={C.ink} strokeWidth={OL * 2} />)}
        {LOBES.map(([x, y, r], i) => <circle key={'f' + i} cx={x} cy={y} r={r} fill={C.brain} />)}
        <g clipPath={`url(#${clip}-in)`}>
          {/* form shade: lower right, light from upper left */}
          <ellipse cx={70} cy={10} rx={190} ry={70} fill={C.brainDk} opacity={0.75} />
          <ellipse cx={-70} cy={-150} rx={70} ry={34} fill="#FFD3DE" opacity={0.7} />
        </g>
        {/* folds */}
        <g fill="none" stroke={C.brainLn} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round">
          <path d="M 2 -208 C -16 -172 18 -140 -2 -104 C -18 -78 10 -52 0 -20" />
          <path d="M -150 -70 C -128 -92 -104 -64 -84 -86 C -66 -106 -44 -86 -40 -118" />
          <path d="M -170 -20 C -148 -30 -130 -6 -104 -22" />
          <path d="M -92 -160 C -74 -150 -66 -172 -46 -160" />
          <path d="M -80 -30 C -60 -48 -40 -24 -22 -40" />
          <path d="M 40 -160 C 58 -150 70 -170 88 -156" />
          <path d="M 150 -72 C 128 -92 106 -64 86 -84 C 70 -100 50 -84 44 -116" />
          <path d="M 172 -22 C 150 -32 132 -8 108 -24" />
          <path d="M 84 -30 C 64 -48 44 -24 26 -40" />
        </g>
      </g>
    </g>
  );
};

export const Eye: React.FC<{x: number; y: number; r: number; rot: number; lookY?: number; spiralColor?: string}> = ({x, y, r, rot, lookY = -0.3, spiralColor = C.ink}) => (
  <g>
    <circle cx={x} cy={y} r={r} fill="#FFFFFF" stroke={C.ink} strokeWidth={OL} />
    {/* soft lid shadow at the top of the eyeball */}
    <clipPath id={`eye${x}`}><circle cx={x} cy={y} r={r - OL / 2} /></clipPath>
    <g clipPath={`url(#eye${x})`}>
      <ellipse cx={x} cy={y - r * 0.95} rx={r} ry={r * 0.35} fill="#D7E2EA" />
      <path d={spiralPath(x, y + r * lookY, r * 0.56, 2.6, rot)} fill="none" stroke={spiralColor} strokeWidth={r * 0.115} strokeLinecap="round" />
      <circle cx={x} cy={y + r * lookY} r={r * 0.09} fill={spiralColor} />
    </g>
  </g>
);

// The whole kid. Origin = centre of the cut line at the top of the head. Units: head 400 wide.
export const Mascot: React.FC<{t: number; id: string; body?: boolean; brain?: boolean; eyeRot?: number; shirt?: string; shirtDk?: string}> = ({t, id, body = true, brain = true, eyeRot, shirt = C.orange, shirtDk = C.orangeDk}) => {
  const rot = eyeRot ?? -t * TAU * 3; // three swirls per loop
  return (
    <g>
      {body && (
        <g transform="translate(0 -30)">
          {/* T-shirt */}
          <path d="M -76 392 C -200 402 -360 430 -440 520 C -520 610 -580 900 -620 1600 L 620 1600 C 580 900 520 610 440 520 C 360 430 200 402 76 392 Z"
            fill={shirt} stroke={C.ink} strokeWidth={OL} strokeLinejoin="round" />
          <clipPath id={`${id}-shirt`}><path d="M -76 392 C -200 402 -360 430 -440 520 C -520 610 -580 900 -620 1600 L 620 1600 C 580 900 520 610 440 520 C 360 430 200 402 76 392 Z" /></clipPath>
          <g clipPath={`url(#${id}-shirt)`}>
            <path d="M 200 404 C 340 430 470 520 520 720 L 640 1600 L 380 1600 C 380 1000 340 700 200 404 Z" fill={shirtDk} opacity={0.5} />
            <path d="M -352 470 C -330 640 -330 900 -360 1600" fill="none" stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
            <path d="M 352 470 C 330 640 330 900 360 1600" fill="none" stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
            <path d="M -150 520 C -170 580 -176 640 -172 700" fill="none" stroke={shirtDk} strokeWidth={8} strokeLinecap="round" />
          </g>
          {/* neck */}
          <path d="M -64 290 L -66 404 Q 0 440 66 404 L 64 290 Z" fill={C.skin} stroke={C.ink} strokeWidth={OL} strokeLinejoin="round" />
          <path d="M -58 300 Q 0 360 58 300 L 58 340 Q 0 384 -58 340 Z" fill={C.skinDk} opacity={0.8} />
          {/* collar band */}
          <path d="M -84 392 Q 0 446 84 392" fill="none" stroke={C.ink} strokeWidth={OL} strokeLinecap="round" />
          <path d="M -74 404 Q 0 452 74 404" fill="none" stroke={shirtDk} strokeWidth={9} strokeLinecap="round" />
        </g>
      )}
      {/* cut face of the skull (cutaway cap) — the back half sits under the brain */}
      <ellipse cx={0} cy={0} rx={220} ry={23} fill={C.cap} stroke={C.ink} strokeWidth={OL} />
      {/* head */}
      <path d={HEAD} fill={C.skin} stroke={C.ink} strokeWidth={OL} strokeLinejoin="round" />
      <clipPath id={`${id}-head`}><path d={HEAD} /></clipPath>
      <g clipPath={`url(#${id}-head)`}>
        <path d="M 130 20 C 212 80 216 210 130 292 C 232 262 272 80 222 0 Z" fill={C.skinDk} opacity={0.7} />
        <ellipse cx={0} cy={32} rx={232} ry={22} fill={C.skinDk} opacity={0.55} />
      </g>
      <path d={HEAD} fill="none" stroke={C.ink} strokeWidth={OL} strokeLinejoin="round" />
      {/* cap rim seen in front (the cyan cut face crescent) */}
      <path d="M -214 4 Q 0 48 214 4 Q 0 31 -214 4 Z" fill={C.cap} />
      {brain && <Brain t={t} idPrefix={id} />}
      {/* front edge line of the cut, drawn over the brain base */}
      <path d="M -220 0 Q 0 46 220 0" fill="none" stroke={C.ink} strokeWidth={OL} strokeLinecap="round" />
      {/* cheeks */}
      <ellipse cx={-162} cy={188} rx={30} ry={18} fill="#F08C7C" opacity={0.35} />
      <ellipse cx={162} cy={188} rx={30} ry={18} fill="#F08C7C" opacity={0.35} />
      {/* eyes */}
      <Eye x={-104} y={118} r={64} rot={rot} />
      <Eye x={104} y={118} r={64} rot={rot + Math.PI} />
      {/* amazed "o" mouth */}
      <ellipse cx={0} cy={226} rx={37} ry={34} fill={C.mouth} stroke={C.ink} strokeWidth={OL} />
      <clipPath id={`${id}-mouth`}><ellipse cx={0} cy={226} rx={32} ry={29} /></clipPath>
      <ellipse cx={0} cy={259} rx={28} ry={17} fill={C.tongue} clipPath={`url(#${id}-mouth)`} />
    </g>
  );
};
