/* 1st-CENTURY OBJECTS drawn TRUE (object-truth skill, cards C1 reed pen + C4 Herodian lamp; moment v3.1 analysis 2026-12-10:
   "feather quill in Paul's hand", "the lamp flame in the middle of the lamp", "the lamp glow is a hard-edged circle").
   Opt-in new props; nothing older changes.

   ReedPenHeld — the calamus (3 John 13 "pen and ink": kalamos). A thin reed ~20 cm long, ~8 mm thick, cut on a slant to a
     split nib, one node (joint) ring, pale straw colour, ink-dark at the tip. Pass it in `hold` (it is drawn in HAND space,
     true size: 400 rig units = 1 m, so ~80 units long). Use handShape 'pinch'. Never a feather quill before ~the 6th century.
   HerodianLamp — the wheel-made "Herodian" lamp of 1st-century Judea (Herodian = 1st c. BC–AD 70): a plain round body with a
     filling hole, and a flared, SPATULATE nozzle; the wick lies in the nozzle, so the FLAME BURNS AT THE NOZZLE TIP. Drawn in
     screen space with `s` = px per cm (body ~8 cm). Its glow is a radial gradient that fades to 0 inside its own box (no hard
     circle), warm, screen-blended, flickering with the flame.
   LampGlow — the glow alone (for a lamp that is part of a 3D set: project the nozzle tip and draw this there). */
import React from 'react';

const INK = '#16110C';

export const ReedPenHeld: React.FC<{s?: number; ink?: number}> = ({s = 1, ink = 1}) => (
  <g transform={`rotate(28) scale(${s})`}>
    {/* shaft: from the nib (y +26) up to the cut top end (y −58) */}
    <path d="M -3.2 -58 L 3.6 -58 L 3.8 6 L 1.2 26 L -1.4 26 L -3.6 6 Z" fill="#D8C08A" stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
    {/* grain lines + the node ring (reeds have joints) */}
    <path d="M -1 -54 L -1.2 2 M 1.6 -54 L 1.6 2" stroke="#B89E66" strokeWidth={1} opacity={0.8} />
    <path d="M -3.7 -30 Q 0 -27.6 3.7 -30" fill="none" stroke="#9C8250" strokeWidth={2.2} strokeLinecap="round" />
    {/* the slanted cut and split nib, dark with ink */}
    <path d="M 3.8 6 L 1.2 26 L -1.4 26 L -0.6 14 Z" fill="#2A1C12" opacity={0.9 * ink} />
    <path d="M -0.1 16 L -0.1 25" stroke="#D8C08A" strokeWidth={0.8} opacity={0.7} />
  </g>
);

export const LampGlow: React.FC<{x: number; y: number; r: number; t: number; seed?: number; o?: number; color?: string}> = ({x, y, r, t, seed = 0, o = 0.32, color = '#FFB060'}) => {
  const fl = 0.9 + Math.sin(t * 17 + seed) * 0.05 + Math.sin(t * 31 + seed * 2) * 0.04;
  const id = `lg${Math.round(x)}_${Math.round(y)}_${seed}`;
  return (
    <g style={{mixBlendMode: 'screen'}}>
      <defs>
        <radialGradient id={id} cx={x} cy={y} r={r * fl} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={color} stopOpacity={o} />
          <stop offset="0.25" stopColor={color} stopOpacity={o * 0.55} />
          <stop offset="0.6" stopColor={color} stopOpacity={o * 0.15} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={x - r * 1.1} y={y - r * 1.1} width={r * 2.2} height={r * 2.2} fill={`url(#${id})`} />
    </g>
  );
};

/** Side view, nozzle toward +x (flip with `dir` −1). (x, y) = where the lamp's base sits on the surface. */
export const HerodianLamp: React.FC<{x: number; y: number; s: number; t: number; lit?: boolean; dir?: 1 | -1; seed?: number; glowR?: number; clay?: string}> = ({
  x, y, s, t, lit = true, dir = 1, seed = 0, glowR, clay = '#A8643C'}) => {
  const fl = 0.86 + Math.sin(t * 17 + seed) * 0.08 + Math.sin(t * 31 + seed * 1.7) * 0.05;
  const lean = Math.sin(t * 2.3 + seed) * 4;                      // the flame leans a little in moving air
  // nozzle tip in lamp space (cm): the flame stands ON it
  const tip = {x: 7.6, y: -2.3};
  return (
    <g>
      <g transform={`translate(${x} ${y}) scale(${dir * s} ${s})`}>
        {/* contact shadow on the surface */}
        <ellipse cx={1.2} cy={0.15} rx={5.2} ry={0.6} fill="#000" opacity={0.35} />
        {/* the round body (wheel-made, ~8 cm), a low ring base, a filling hole on top */}
        <path d="M -4.2 -1.6 Q -4.4 -3.6 0 -3.9 Q 4.4 -3.6 4.2 -1.6 Q 4 -0.1 0 0 Q -4 -0.1 -4.2 -1.6 Z" fill={clay} stroke={INK} strokeWidth={0.32} strokeLinejoin="round" />
        {/* the knife-pared, flared (spatulate) nozzle */}
        <path d="M 3.4 -3.2 Q 5.6 -2.9 6.8 -3.1 Q 8.2 -3.0 8.1 -2.1 Q 8.0 -1.1 6.7 -1.2 Q 5.4 -1.1 3.6 -0.8 Z" fill={clay} stroke={INK} strokeWidth={0.3} strokeLinejoin="round" />
        <path d="M 4.4 -2.6 Q 6 -2.3 7.4 -2.4" fill="none" stroke="#7A4022" strokeWidth={0.22} strokeLinecap="round" opacity={0.8} />
        <ellipse cx={-0.3} cy={-3.75} rx={1.5} ry={0.38} fill="#4A2412" stroke={INK} strokeWidth={0.18} />
        <path d="M -3.6 -1.2 Q 0 -0.4 3.4 -1.2" fill="none" stroke="#7A4022" strokeWidth={0.25} opacity={0.6} />
        {/* soot on the nozzle where the flame burns */}
        <ellipse cx={7.4} cy={-2.6} rx={0.7} ry={0.35} fill="#2A1A10" opacity={0.7} />
        {/* the wick end */}
        <path d={`M ${tip.x - 0.3} ${tip.y + 0.2} L ${tip.x + 0.1} ${tip.y - 0.4}`} stroke="#1A1008" strokeWidth={0.35} strokeLinecap="round" />
        {lit && (
          <g transform={`translate(${tip.x} ${tip.y}) rotate(${lean}) scale(${fl})`}>
            <path d="M -0.75 0 Q -0.9 -1.6 0 -3.4 Q 0.9 -1.6 0.75 0 Q 0 0.5 -0.75 0 Z" fill="#FFB347" />
            <path d="M -0.45 -0.1 Q -0.5 -1.2 0 -2.4 Q 0.5 -1.2 0.45 -0.1 Q 0 0.25 -0.45 -0.1 Z" fill="#FFF1C2" />
            <ellipse cx={0} cy={-0.1} rx={0.32} ry={0.22} fill="#6AA0E0" opacity={0.7} />
          </g>
        )}
      </g>
      {lit && <LampGlow x={x + dir * tip.x * s} y={y + (tip.y - 1.4) * s} r={glowR ?? 42 * s} t={t} seed={seed} />}
    </g>
  );
};
