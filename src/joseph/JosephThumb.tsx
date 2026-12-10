import React from 'react';
import {random} from 'remotion';
import {ThumbFrame, ThumbText, ThumbVignette} from '../components/ThumbKit';
import {Person} from '../characters/Person';
import {Glow} from '../god2/God2Scenes';
import {HerodianLamp, LampGlow} from '../props/Period1st';
import {JOSEPH, MARY, RomanPlane} from './JosephScenes';

/* Joseph thumbnail v1 (owner 2026-12-10: "give me one that's actually good"). THUMBNAILS.md standard.
   The paradox of the video in one picture + 3 words: the man who never speaks in the Bible (title) — yet "ONLY ONE WORD."
   (the video's payoff: the name he gave the boy, Jesus). Picture: Joseph, lamp-lit, close, eyes to the viewer, mouth closed,
   holding the sleeping Christ Child in his arms (cradle hold: His head in the crook of the elbow, the other hand over Him);
   Mary half in shadow behind, looking at the Child (makes it the Holy Family at a glance); his carpenter's bench in front
   with the plane and shavings (tells us who he is). No halo, no cross mark, hue-neutral vignette. */
const t = 1.1;
const JOSEPH_T = {...JOSEPH, face: {...JOSEPH.face, stache: 'thin', lines: false, smile: 0.35}} as typeof JOSEPH;
const INK = '#16110C';
const JX = 440, JY = 1930, JS = 1.6;                                 // Joseph's feet (off-frame) and scale

/** JOSEPH CRADLES THE CHILD — same anatomy as MaryCarry (S10) in his rig units: screen-left arm = the cradle (upper arm
 *  hanging, elbow bent ~90°, forearm across the waist, His head in the crook, the hand under His feet); screen-right arm
 *  supports (the forearm comes up, the open hand rests on His chest). Arms never cross into an X: one under Him, one over. */
const JosephCarry: React.FC = () => {
  const SLV = '#8A6A48', SLV_D = '#6C5034', SKIN = '#D2A07A', SKIN_D = '#B4825C', BABY = '#E9BE94';
  const limb = (a: [number, number], b: [number, number], w0: number, w1: number, fill: string, k: string) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    const d = `M ${a[0] + nx * w0} ${a[1] + ny * w0} L ${b[0] + nx * w1} ${b[1] + ny * w1} L ${b[0] - nx * w1} ${b[1] - ny * w1} L ${a[0] - nx * w0} ${a[1] - ny * w0} Z`;
    return <g key={k}><path d={d} fill={fill} stroke={INK} strokeWidth={6} strokeLinejoin="round" /><circle cx={a[0]} cy={a[1]} r={w0 - 1} fill={fill} /></g>;
  };
  const SL: [number, number] = [-82, -405], EL: [number, number] = [-118, -322], HL: [number, number] = [60, -302];
  const SR: [number, number] = [82, -405], ER: [number, number] = [128, -344], HR: [number, number] = [8, -364];
  return (
    <g transform={`translate(${JX} ${JY}) scale(${JS})`}>
      {limb(SL, EL, 26, 23, SLV, 'ul')}
      {limb(SR, ER, 26, 23, SLV, 'ur')}
      {/* the Child, swaddled, asleep, His head in the crook of Joseph's elbow */}
      <g transform="translate(-25 -357) scale(1.3) translate(25 325)">
        <path d="M -96 -326 C -94 -356 -40 -362 6 -356 C 40 -352 52 -336 50 -318 C 48 -298 20 -290 -20 -290 C -64 -290 -98 -300 -96 -326 Z" fill="#EFE7D6" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        {[-46, -16, 14].map((x, i) => <path key={i} d={`M ${x} -356 Q ${x + 10} -324 ${x + 2} -292`} stroke="#CFC2A6" strokeWidth={6} fill="none" strokeLinecap="round" />)}
        <ellipse cx={-86} cy={-334} rx={33} ry={31} fill="#E4D9C2" stroke={INK} strokeWidth={6} />
        <circle cx={-84} cy={-334} r={22} fill={BABY} stroke={INK} strokeWidth={4.5} />
        <path d="M -102 -348 Q -84 -360 -66 -348" stroke="#4A3022" strokeWidth={6} fill="none" strokeLinecap="round" />
        {/* closed, sleeping eyes (lids curve down), a tiny closed mouth, soft cheeks */}
        <path d="M -96 -335 q 5 4 10 0 M -80 -335 q 5 4 10 0" stroke={INK} strokeWidth={2.6} fill="none" strokeLinecap="round" />
        <path d="M -85 -324 q 3 1.5 6 0" stroke="#9A5A44" strokeWidth={2.4} fill="none" strokeLinecap="round" />
        <circle cx={-96} cy={-327} r={4} fill="#E48A7A" opacity={0.4} /><circle cx={-70} cy={-327} r={4} fill="#E48A7A" opacity={0.4} />
      </g>
      {/* cradle forearm under Him + his broad hand under the bundle's foot end */}
      {limb(EL, [HL[0] - 18, HL[1] + 1], 23, 19, SLV, 'fl')}
      <path d={`M ${HL[0] - 30} ${HL[1] - 19} L ${HL[0] - 14} ${HL[1] - 21} L ${HL[0] - 14} ${HL[1] + 21} L ${HL[0] - 30} ${HL[1] + 20} Z`} fill={SLV_D} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d={`M ${HL[0] - 14} ${HL[1] - 15} C ${HL[0] + 10} ${HL[1] - 17} ${HL[0] + 28} ${HL[1] - 24} ${HL[0] + 35} ${HL[1] - 39} C ${HL[0] + 42} ${HL[1] - 32} ${HL[0] + 37} ${HL[1] - 8} ${HL[0] + 24} ${HL[1] + 7} C ${HL[0] + 11} ${HL[1] + 18} ${HL[0] - 6} ${HL[1] + 18} ${HL[0] - 14} ${HL[1] + 15} Z`} fill={SKIN} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
      <path d={`M ${HL[0] + 19} ${HL[1] - 19} q 6 -8 7 -17`} stroke={SKIN_D} strokeWidth={3} fill="none" strokeLinecap="round" />
      {/* supporting forearm over Him, the open hand resting on His chest */}
      {limb(ER, [HR[0] + 18, HR[1] + 3], 23, 19, SLV, 'fr')}
      <path d={`M ${HR[0] + 14} ${HR[1] - 18} L ${HR[0] + 30} ${HR[1] - 16} L ${HR[0] + 30} ${HR[1] + 22} L ${HR[0] + 14} ${HR[1] + 20} Z`} fill={SLV_D} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      {/* his open hand lies on the Child's chest: a broad palm and four fingers resting across the swaddling toward His head,
          the thumb along the top — drawn outline-then-fill so no ink runs inside the hand */}
      {(() => {
        // each finger is its own outlined shape (drawn lowest first, so the ink between them shows four separate fingers),
        // long and slim, lying across the swaddling toward His head; the thumb lies along the top edge
        const fingers = [{dy: 16, a: 20, l: 30}, {dy: 7, a: 13, l: 38}, {dy: -2, a: 8, l: 41}, {dy: -11, a: 4, l: 37}];
        return <g strokeLinejoin="round">
          <ellipse cx={HR[0] + 6} cy={HR[1] + 3} rx={24} ry={19} fill={SKIN} stroke={INK} strokeWidth={4.5} />
          {fingers.map((f, i) => (
            <g key={i} transform={`rotate(${f.a} ${HR[0] - 8} ${HR[1] + f.dy})`}>
              <rect x={HR[0] - 8 - f.l} y={HR[1] + f.dy - 5.5} width={f.l + 16} height={11} rx={5.5} fill={SKIN} stroke={INK} strokeWidth={3.5} />
              <path d={`M ${HR[0] - 4 - f.l} ${HR[1] + f.dy - 3} q -2 3 0 6`} stroke="#E8C4A4" strokeWidth={2} fill="none" strokeLinecap="round" />
            </g>
          ))}
          {/* the palm in front of the finger roots, then the thumb */}
          <ellipse cx={HR[0] + 8} cy={HR[1] + 3} rx={19} ry={17} fill={SKIN} />
          <path d={`M ${HR[0] + 26} ${HR[1] - 12} Q ${HR[0] + 4} ${HR[1] - 24} ${HR[0] - 22} ${HR[1] - 22}`} stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" />
          <path d={`M ${HR[0] + 26} ${HR[1] - 12} Q ${HR[0] + 4} ${HR[1] - 24} ${HR[0] - 22} ${HR[1] - 22}`} stroke={SKIN} strokeWidth={7} fill="none" strokeLinecap="round" />
          <ellipse cx={HR[0] + 14} cy={HR[1] + 10} rx={11} ry={6} fill={SKIN_D} opacity={0.4} />
        </g>;
      })()}
    </g>
  );
};

/** the workshop wall behind them in lamplight: plastered rubble stone, a peg rail with a frame saw and an adze, a shelf */
const Workshop: React.FC = () => (
  <g>
    <rect width={1080} height={1920} fill="#2A1E15" />
    {/* stone courses showing through worn plaster */}
    {Array.from({length: 14}).map((_, r) => Array.from({length: 7}).map((__, c) => {
      const w = 150 + random(`ws${r}_${c}`) * 60, x = c * 165 - (r % 2) * 80 + random(`wx${r}_${c}`) * 20, y = 520 + r * 92;
      return <rect key={`${r}_${c}`} x={x} y={y} width={w} height={84} rx={14} fill="#3A2A1E" opacity={0.35 + random(`wo${r}_${c}`) * 0.3} stroke="#1C140E" strokeWidth={3} />;
    }))}
    {/* peg rail */}
    <rect x={0} y={760} width={1080} height={26} fill="#4A3424" stroke={INK} strokeWidth={4} />
    {[120, 300, 820, 990].map((x, i) => <rect key={i} x={x - 7} y={778} width={14} height={30} rx={5} fill="#5A3E28" stroke={INK} strokeWidth={3} />)}
    {/* a frame saw hanging on the right (wooden H-frame, a twisted cord across the top, the blade below) */}
    <g transform="translate(890 806)">
      <path d="M -80 6 L -80 250 M 80 6 L 80 250" stroke="#6A4A30" strokeWidth={14} strokeLinecap="round" />
      <path d="M -80 130 L 80 130" stroke="#5A3E28" strokeWidth={12} />
      <path d="M -80 18 Q 0 8 80 18" stroke="#B89A6A" strokeWidth={5} fill="none" />
      <path d="M -80 238 L 80 238" stroke="#8E8A86" strokeWidth={6} />
      <path d="M -76 244 l 8 6 l 8 -6 l 8 6 l 8 -6 l 8 6 l 8 -6 l 8 6 l 8 -6 l 8 6 l 8 -6 l 8 6 l 8 -6 l 8 6 l 8 -6 l 8 6 l 8 -6 l 8 6 l 8 -6" stroke="#6E6A66" strokeWidth={3} fill="none" />
    </g>
    {/* an adze hanging on the left peg */}
    <g transform="translate(120 806) rotate(6)">
      <path d="M 0 0 L 0 230" stroke="#6A4A30" strokeWidth={13} strokeLinecap="round" />
      <path d="M -6 214 Q 30 220 52 252 L 40 258 Q 22 236 -6 232 Z" fill="#7E7A76" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    </g>
  </g>
);

/** the carpenter's bench across the bottom: a thick plank top (front edge showing its thickness), the plane resting on its
 *  sole, curled shavings, and the clay lamp standing on the bench (flame AT the nozzle) — the scene's one warm light */
const Bench: React.FC = () => (
  <g>
    <path d="M -20 1625 L 1100 1605 L 1100 1665 L -20 1687 Z" fill="#9A7650" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M -20 1687 L 1100 1665 L 1100 1940 L -20 1940 Z" fill="#5E4430" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    {[0, 1, 2].map((i) => <path key={i} d={`M -20 ${1641 + i * 14} L 1100 ${1620 + i * 14}`} stroke="#7A5A3A" strokeWidth={3} opacity={0.6} />)}
    {/* shavings */}
    {Array.from({length: 11}).map((_, i) => {
      // loose curls of different sizes and turns, lying on the bench top (never a row of identical spirals)
      const x = 50 + i * 44 + random(`sh${i}`) * 26, y = 1633 - i * 0.8 + random(`sy${i}`) * 6, k = 0.6 + random(`sk${i}`) * 0.7, a = -30 + random(`sa${i}`) * 60;
      return <path key={i} transform={`translate(${x} ${y}) rotate(${a}) scale(${k})`} d="M 0 0 c 14 -14 36 -10 30 6 c -4 10 -18 8 -14 -2" stroke={i % 3 ? '#E8C898' : '#D2AE78'} strokeWidth={6 / k} fill="none" strokeLinecap="round" />;
    })}
    {/* the Roman plane on the bench (sole on the top, toe to the right) */}
    <g transform="translate(590 1632) rotate(-1.1)"><RomanPlane L={230} curl={0} /></g>
    {/* the lamp at the right end of the bench */}
    <HerodianLamp x={940} y={1617} s={10} t={t} dir={-1} seed={3} glowR={300} />
  </g>
);

export const JosephThumb: React.FC = () => (
  <ThumbFrame text={<ThumbText lead="ONLY ONE" keyWord="WORD." top={180} leadSize={128} keySize={240} />}>
    <Workshop />
    {/* Mary behind, to the right, looking down at the Child — kept in shadow so Joseph's face leads */}
    <Person look={MARY} x={865} y={1950} scale={1.25} t={t} seed={92} hideBelow turn={-0.45} turnMode="threeQuarter" lookX={-0.7} lookY={0.55} pitch={0.45} expression="peaceful"
      hands={{l: [-96, -230], r: [92, -232]}} handShape={{l: 'relaxed', r: 'relaxed'}} />
    <rect width={1080} height={1920} fill="#0B0705" opacity={0.55} />
    {/* one warm light: the lamp low right, a broad bloom behind Joseph's whole upper body (never a disc at a head) */}
    <Glow x={560} y={1250} r={780} o={0.95} col="#FFC46A" />
    <Glow x={880} y={1560} r={420} o={0.55} col="#FFB060" />
    <Person look={JOSEPH_T} x={JX} y={JY} scale={JS} t={t} seed={91} hideBelow layer="body" turn={0.12} turnMode="threeQuarter" lookX={0.05} lookY={0} expression="gentle" />
    <JosephCarry />
    <Bench />
    <LampGlow x={860} y={1545} r={520} t={t} seed={3} o={0.22} />
    <rect x={0} y={0} width={1080} height={760} fill="url(#jtTop)" />
    <defs><linearGradient id="jtTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity={0.6} /><stop offset="1" stopColor="#000" stopOpacity={0} /></linearGradient></defs>
    <ThumbVignette cx={0.45} cy={0.6} k={0.75} />
  </ThumbFrame>
);
