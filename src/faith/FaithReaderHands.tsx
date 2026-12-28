/* THE READER'S SWEATER SLEEVES, HANDS AND OPEN BIBLE on the street (shots 4 and 5b of "faith"), DRAWN for this one hold, and her hair from behind.
   The camera stands in front of her, so we see what a passer-by sees: the two dark covers and the spine, the cream edge of the pages over them, and on each cover the BACK of a
   hand: four fingers lie across the cover from its outer side, the index highest, the little finger lowest; the thumb goes round the outer edge and lies on the page, on her side.
   It is the same hold as in shot 5a, where we look through her own eyes and see the two thumbs on the pages.
   All in rig units (feet at 0,0, y up is negative); the caller places and scales the group. No hook, no randomness. */
import React from 'react';
import {FONT} from '../theme';
import {INK, h1, mixHex, type Pt} from './FaithPaper';
import {READER_KNIT, READER_SHADE, READER_SKIN} from './FaithHand';

const n = (v: number) => v.toFixed(2), D = Math.PI / 180;
const LINE = mixHex(READER_SHADE, '#4A1E10', 0.52), HI = mixHex(READER_SKIN, '#FFF1DC', 0.4), NAIL = mixHex(READER_SKIN, '#FFD9CC', 0.52);
const KD = mixHex(READER_KNIT, '#000000', 0.34), KH = mixHex(READER_KNIT, '#FFFFFF', 0.16);
const COVER = '#262C36', COVER_D = '#171B22', GOLD = '#D9B45A', EDGE = '#EADCB4', PAPER = '#F6EDD2';

/* ------------------------------------------------------------------------------------------------ one finger: a tapering bend, never a tube */
type Fin = {/** its knuckle */ b: Pt; /** direction of its first and last bone, degrees (0 right, -90 up) */ a0: number; a1: number; len: number; w: number};
const spine = (f: Fin) => Array.from({length: 17}, (_, i) => i / 16).reduce<{p: Pt; a: number; u: number}[]>((o, u, i) => {
  const a = f.a0 + (f.a1 - f.a0) * Math.min(1, Math.max(0, (u - 0.22) / 0.5)), q = o[i - 1]; return [...o, {p: q ? [q.p[0] + Math.cos(a * D) * f.len / 16, q.p[1] + Math.sin(a * D) * f.len / 16] : f.b, a, u}]; }, []);
const half = (f: Fin, u: number) => (f.w / 2) * (1 - 0.2 * u + 0.055 * Math.exp(-(((u - 0.42) / 0.09) ** 2)));
const finPath = (f: Fin, close = true) => {
  const s = spine(f).filter((q) => q.u <= 0.9), off = (g: number) => s.map((q) => { const r = half(f, q.u); return `${n(q.p[0] - g * Math.sin(q.a * D) * r)} ${n(q.p[1] + g * Math.cos(q.a * D) * r)}`; }), e = s[s.length - 1], r = half(f, e.u), c = Math.cos(e.a * D), si = Math.sin(e.a * D), at = (fw: number, sd: number) => `${n(e.p[0] + c * fw - si * sd)} ${n(e.p[1] + si * fw + c * sd)}`;
  const l = off(-1), rr = off(1).reverse();
  return `M ${l.join(' L ')} C ${at(r * 0.75, -r)}, ${at(r * 1.12, -r * 0.55)}, ${at(r * 1.12, 0)} C ${at(r * 1.12, r * 0.55)}, ${at(r * 0.75, r)}, ${rr.join(' L ')}${close ? ' Z' : ''}`;
};
const Finger: React.FC<{f: Fin; id: string; ink: number; down: Pt}> = ({f, id, ink, down}) => {
  const s = spine(f), d = finPath(f), tip = s[14], pip = s[7], dip = s[11], wr = (q: typeof tip, k: number) => { const c = Math.cos(q.a * D), si = Math.sin(q.a * D), r = half(f, q.u) * k; return [-1.1, 1.1].map((o) => `M ${n(q.p[0] + c * o + si * r)} ${n(q.p[1] + si * o - c * r)} Q ${n(q.p[0] + c * (o + 0.9))} ${n(q.p[1] + si * (o + 0.9))} ${n(q.p[0] + c * o - si * r)} ${n(q.p[1] + si * o + c * r)}`).join(' '); };
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <clipPath id={id}><path d={d} /></clipPath>
      <path d={d} fill={READER_SKIN} />
      <g clipPath={`url(#${id})`}><path d={d} fill="none" stroke={READER_SHADE} strokeWidth={f.w * 0.56} opacity={0.5} transform={`translate(${n(down[0] * f.w * 0.36)} ${n(down[1] * f.w * 0.36)})`} filter="url(#rhSoft)" />
        <path d={`M ${s.slice(2, 13).map((q) => `${n(q.p[0] - down[0] * f.w * 0.2)} ${n(q.p[1] - down[1] * f.w * 0.2)}`).join(' L ')}`} fill="none" stroke={HI} strokeWidth={f.w * 0.16} opacity={0.5} filter="url(#rhSoft)" /></g>
      <path d={d} fill="none" stroke={INK} strokeWidth={ink} />
      <path d={`${wr(pip, 0.5)} ${wr(dip, 0.38)}`} fill="none" stroke={LINE} strokeWidth={0.75} opacity={0.75} />
      <g transform={`translate(${n(tip.p[0])} ${n(tip.p[1])}) rotate(${n(tip.a + 90)})`}><path d={`M ${n(-f.w * 0.25)} ${n(f.w * 0.16)} C ${n(-f.w * 0.29)} ${n(-f.w * 0.3)}, ${n(-f.w * 0.2)} ${n(-f.w * 0.46)}, 0 ${n(-f.w * 0.46)} C ${n(f.w * 0.2)} ${n(-f.w * 0.46)}, ${n(f.w * 0.29)} ${n(-f.w * 0.3)}, ${n(f.w * 0.25)} ${n(f.w * 0.16)} Q 0 ${n(f.w * 0.32)} ${n(-f.w * 0.25)} ${n(f.w * 0.16)} Z`} fill={NAIL} stroke={LINE} strokeWidth={0.7} /></g>
    </g>
  );
};

/* ------------------------------------------------------------------------------------------------ the two hands */
/** a hand seen from its back; it is drawn as her RIGHT hand (at the left of the picture), its wrist at 0,0. `v` 0 / 1: the two hands are never twins */
const FINGERS = (v: number, life: (i: number) => number): Fin[] => [
  {b: [17, -43], a0: -44 + life(0), a1: -23 - 2 * v + life(0), len: 47 + v, w: 17.4},
  {b: [28, -34], a0: -35 + life(1), a1: -19 - 2 * v + life(1), len: 53 - v, w: 17.6},
  {b: [36, -22.5], a0: -27 + life(2), a1: -14 + life(2), len: 49, w: 16.6},
  {b: [39.5, -10], a0: -20 + life(3), a1: -9 - 3 * v + life(3), len: 39 + v, w: 14.4},
];
const BACK = 'M -13 9 C -14 -4, -11 -14, -7 -24 C -3 -36, 2 -45, 9.5 -49.4 C 18 -50, 26 -45, 30 -39 C 37 -36, 41 -30, 41 -24.5 C 46 -19, 46.4 -11, 42.6 -3.6 C 38 4, 28 8, 17 11 Z';
/** what is BEHIND the book: the thumb, from the heel of the hand round the outer edge onto the page */
const ThumbBehind: React.FC<{ink: number}> = ({ink}) => { const d = 'M -11 6 C -17 -4, -20 -15, -18.5 -27 C -17 -39, -8 -51, 4 -57 L 14 -46 L 12 -10 Z'; return <g strokeLinejoin="round"><path d={d} fill={READER_SKIN} stroke={INK} strokeWidth={ink} /><path d="M -13 0 C -15.5 -8, -16.5 -19, -14 -29" fill="none" stroke={HI} strokeWidth={2.4} opacity={0.5} strokeLinecap="round" filter="url(#rhSoft)" /><path d="M -5 -6 C -10 -16, -9 -30, -2 -44 L 8 -34 L 8 -6 Z" fill={READER_SHADE} opacity={0.6} filter="url(#rhSoft)" /></g>; };
const HandFront: React.FC<{uid: string; v: number; ink: number; t: number; down: Pt}> = ({uid, v, ink, t, down}) => {
  const life = (i: number) => 0.5 * Math.sin(t * (0.9 + 0.21 * i) + i * 2.1 + v * 3), F = FINGERS(v, life);
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      {/* the fingers press on the cover: a thin dark touch under them */}
      <g transform={`translate(${n(down[0] * 3)} ${n(down[1] * 3)})`} opacity={0.42} filter="url(#rhSoft)">{F.map((f, i) => <path key={i} d={finPath(f)} fill="#06080B" />)}</g>
      {[3, 2, 1, 0].map((i) => <Finger key={i} f={F[i]} id={`${uid}f${i}`} ink={ink} down={down} />)}
      <clipPath id={`${uid}b`}><path d={BACK} /></clipPath>
      <path d={BACK} fill={READER_SKIN} />
      <g clipPath={`url(#${uid}b)`}><path d="M 50 -8 C 38 2, 24 4, 8 6 L -14 4 L -10 16 L 60 16 Z" fill={READER_SHADE} opacity={0.7} filter="url(#rhSoft)" />
        {F.map((f, i) => <g key={i}><ellipse cx={f.b[0] + 0.8} cy={f.b[1] + 2.4} rx={5.4} ry={3.8} fill={READER_SHADE} opacity={0.45} filter="url(#rhSoft)" /><ellipse cx={f.b[0] - 1} cy={f.b[1] - 1} rx={3.4} ry={2.5} fill={HI} opacity={0.6} filter="url(#rhSoft)" /></g>)}
        <path d="M 13 -37 C 8 -28, 4 -18, 1 -8 M 24 -29 C 17 -21, 10 -12, 5 -4 M 31 -18 C 23 -13, 14 -6, 8 0" fill="none" stroke={READER_SHADE} strokeWidth={1.7} opacity={0.22} filter="url(#rhSoft)" /></g>
      {/* the partings stop at the knuckles: a line that runs on into the hand reads as one more finger. Only the outside of the hand is ink; between the fingers it is a short line of dark skin */}
      <path d="M -13 9 C -14 -4, -11 -14, -7 -24 C -3 -36, 2 -45, 9.5 -49.4" fill="none" stroke={INK} strokeWidth={ink} /><path d="M 43 -3.6 C 38 4, 28 8, 17 11 L 8 12.5" fill="none" stroke={INK} strokeWidth={ink} />
      <path d="M 28.6 -42 L 27 -39.8 M 38 -31 L 35.8 -29.4 M 43.4 -17.6 L 40.8 -16.8" fill="none" stroke={LINE} strokeWidth={1.3} opacity={0.9} />
    </g>
  );
};

/* ------------------------------------------------------------------------------------------------ the Bible from in front */
/** half a book: the cover that leans away to the outer side, the pages over it. `g` -1 the left of the picture */
const BW = 94;
const Bible: React.FC<{ink: number}> = ({ink}) => {
  const top = (g: number) => `M 0 -58 L ${g * 6} -59 C ${g * 34} -62, ${g * 64} -66, ${g * BW} -72`, cover = (g: number) => `${top(g)} C ${g * (BW + 3)} -34, ${g * (BW + 2)} 14, ${g * (BW - 2)} 48 C ${g * 62} 56, ${g * 32} 61, ${g * 6} 64 L 0 65 Z`;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {[-1, 1].map((g) => <g key={g}>
        {/* the pages: a soft arch from the fold to the outer edge, seen a little from above */}
        <path d={`M 0 -56 C ${g * 8} -76, ${g * 26} -83, ${g * 48} -83 C ${g * 66} -83, ${g * 80} -81, ${g * (BW - 6)} -78 L ${g * (BW - 5)} -64 L 0 -50 Z`} fill={PAPER} stroke={INK} strokeWidth={ink * 0.7} />
        <path d={`M 0 -54 C ${g * 10} -70, ${g * 28} -76, ${g * 50} -76.5 C ${g * 66} -76.5, ${g * 80} -75, ${g * (BW - 6)} -73 L ${g * (BW - 6)} -64 L 0 -50 Z`} fill={EDGE} />
        {[0, 1, 2].map((i) => <path key={i} d={`M ${g * (3 + i)} ${-56 + i * 0.6} C ${g * 14} ${-68 + i * 3.4}, ${g * 32} ${-73.4 + i * 3.6}, ${g * 52} ${-73.6 + i * 3.4} C ${g * 68} ${-73.4 + i * 3.1}, ${g * 80} ${-72.6 + i * 2.7}, ${g * (BW - 7)} ${-71 + i * 2.4}`} fill="none" stroke="#A9915E" strokeWidth={0.9} opacity={0.75} />)}
        <path d={cover(g)} fill={COVER} stroke={INK} strokeWidth={ink} />
        <path d={`M ${g * 7} -52 C ${g * 34} -55, ${g * 62} -59, ${g * (BW - 6)} -64 C ${g * (BW - 4)} -30, ${g * (BW - 4)} 10, ${g * (BW - 8)} 42 C ${g * 62} 49, ${g * 32} 54, ${g * 8} 57`} fill="none" stroke={mixHex(COVER, '#FFFFFF', 0.16)} strokeWidth={1.6} opacity={0.8} />
        {g > 0 ? <path d={`M 10 -57 L ${BW - 2} -70 L ${BW - 2} 47 L 58 55 C 74 20, 76 -24, 66 -62 Z`} fill={COVER_D} opacity={0.5} filter="url(#rhSoft)" /> : <path d="M -88 -66 C -60 -60, -40 -60, -20 -58 L -34 -10 C -60 -14, -80 -16, -92 -18 Z" fill="#FFFFFF" opacity={0.07} filter="url(#rhSoft)" />}
      </g>)}
      {/* the round back of the book, nearest to us */}
      <path d="M -7.5 -58.5 Q 0 -55 7.5 -58.5 L 8 63.5 Q 0 68.5 -8 63.5 Z" fill={mixHex(COVER, '#FFFFFF', 0.06)} stroke={INK} strokeWidth={ink * 0.8} /><path d="M -5 -44 Q 0 -42 5 -44 M -5 -39 Q 0 -37 5 -39 M -5 46 Q 0 49 5 46 M -5 51 Q 0 54 5 51" fill="none" stroke={GOLD} strokeWidth={1.7} />
      {/* its front cover is the half at the right of the picture (she holds it open: her left) */}
      <g transform="matrix(0.94 -0.08 0 1 49 -30)" fontFamily={FONT.caption} fontWeight={800} fill={GOLD} textAnchor="middle"><text x={0} y={-12} fontSize={18.5} letterSpacing={0.6}>HOLY</text><text x={0} y={8} fontSize={20.5} letterSpacing={0.4}>BIBLE</text></g>
    </g>
  );
};

/* ------------------------------------------------------------------------------------------------ the sleeves */
/** one sleeve of the jumper: round at the shoulder, the upper arm hangs a little out, the elbow stands low and wide, and the FOREARM comes in, up and toward us over it: one clear piece of sleeve between the
    elbow and the cuff (it was hidden before: the cuff sat at the elbow). Drawn for the left of the picture */
const ARM_OUT = 'M -58 -447 C -84 -446, -110 -433, -121 -406 C -132 -374, -140 -338, -147 -300 C -153 -270, -162 -244, -153 -227 C -146 -213, -131 -212, -119 -222 C -108 -232, -99 -246, -90 -264';
const SLEEVE = `${ARM_OUT} L -80 -308 C -92 -330, -91 -352, -88 -372 C -85 -388, -76 -402, -58 -410 Z`;
const FORE = 'M -98 -305 C -112 -295, -130 -280, -143 -261 C -152 -247, -158 -238, -153 -227 C -146 -213, -131 -212, -119 -222 C -108 -232, -99 -246, -90 -264 Z', FORE_TOP = 'M -98 -305 C -112 -295, -130 -280, -141 -263';
const Sleeve: React.FC<{uid: string; ink: number; lit: boolean}> = ({uid, ink, lit}) => { const knit = (n0: number, x0: number, y0: number) => Array.from({length: n0}, (_, i) => { const x = x0 + (i % 6) * 11 + (Math.floor(i / 6) % 2) * 5.5, y = y0 + Math.floor(i / 6) * 17; return <path key={i} d={`M ${x} ${y} l 2.4 3.2 l 2.4 -3.2`} fill="none" stroke={KD} strokeWidth={1.1} opacity={0.42} />; }); return (
  <g strokeLinecap="round" strokeLinejoin="round">
    <clipPath id={`${uid}s`}><path d={SLEEVE} /></clipPath><clipPath id={`${uid}a`}><path d={FORE} /></clipPath>
    <path d={SLEEVE} fill={READER_KNIT} />
    <g clipPath={`url(#${uid}s)`}>
      {lit ? <path d="M -99 -400 C -100 -360, -106 -330, -108 -306 L -76 -300 L -80 -400 Z" fill={KD} opacity={0.6} filter="url(#rhSoft3)" /> : <path d="M -128 -410 C -142 -360, -158 -310, -164 -270 L -150 -250 L -132 -280 C -128 -320, -116 -360, -106 -404 Z" fill={KD} opacity={0.6} filter="url(#rhSoft3)" />}
      {lit ? <path d="M -114 -400 C -126 -360, -138 -320, -145 -284" fill="none" stroke={KH} strokeWidth={8} opacity={0.42} filter="url(#rhSoft3)" /> : null}
      {knit(48, -146, -414)}
      {/* the forearm lies over the upper arm: its soft shade */}
      <path d={FORE_TOP} transform="translate(-4 -7)" fill="none" stroke={KD} strokeWidth={15} opacity={0.75} filter="url(#rhSoft3)" />
    </g>
    <path d={FORE} fill={READER_KNIT} /><g clipPath={`url(#${uid}a)`}>{knit(30, -152, -294)}<path d="M -160 -226 C -146 -209, -128 -209, -115 -222 L -88 -262" fill="none" stroke={KD} strokeWidth={20} opacity={0.6} filter="url(#rhSoft3)" /><path d="M -104 -292 C -118 -281, -130 -269, -138 -257" fill="none" stroke={KH} strokeWidth={7} opacity={0.4} filter="url(#rhSoft3)" /></g>
    {/* the outline: open where the sleeve grows out of the shoulder, so no ball and no flap */}
    <path d={ARM_OUT} fill="none" stroke={INK} strokeWidth={ink} /><path d={FORE_TOP} fill="none" stroke={INK} strokeWidth={ink * 0.8} />
    <path d="M -101 -304 C -96 -326, -91 -350, -88 -370" fill="none" stroke={INK} strokeWidth={ink * 0.8} />
    {/* cloth gathers at the bend of the elbow */}
    <path d="M -143 -258 C -137 -254, -133 -247, -132 -239 M -134 -266 C -127 -261, -123 -254, -121 -247" fill="none" stroke={KD} strokeWidth={2.6} opacity={0.9} />
    <path d="M -87 -370 C -86 -380, -83 -389, -78 -396" fill="none" stroke={KD} strokeWidth={2.8} opacity={0.75} />
  </g>
); };
/** the ribbed cuff round the wrist: it sits over the sleeve's end and the heel of the hand comes out of it. Wrist at 0,0, the hand goes to +x -y */
const Cuff: React.FC<{ink: number}> = ({ink}) => (
  <g strokeLinecap="round" strokeLinejoin="round">
    <path d="M -16 -20 C -9 -13, 10 6, 14 16 C 8 24, -2 29, -10 30 C -20 22, -34 6, -38 -8 C -32 -15, -24 -20, -16 -20 Z" fill={READER_KNIT} stroke={INK} strokeWidth={ink * 0.85} />
    {Array.from({length: 7}, (_, i) => { const u = (i + 0.6) / 7.2, x0 = -16 + 30 * u, y0 = -20 + 36 * u, x1 = -38 + 28 * u, y1 = -8 + 38 * u; return <g key={i}><path d={`M ${n(x0 - 2)} ${n(y0 + 1.2)} Q ${n((x0 + x1) / 2 - 1)} ${n((y0 + y1) / 2 - 2)} ${n(x1 + 2.4)} ${n(y1 - 1.6)}`} fill="none" stroke={KD} strokeWidth={2} opacity={0.85} /><path d={`M ${n(x0 - 1)} ${n(y0 + 3)} Q ${n((x0 + x1) / 2)} ${n((y0 + y1) / 2)} ${n(x1 + 3.4)} ${n(y1 + 0.4)}`} fill="none" stroke={KH} strokeWidth={0.9} opacity={0.6} /></g>; })}
  </g>
);

/** the lower half of the jumper over the hips, with its ribbed hem: the jeans go in under it */
const Hem: React.FC<{ink: number}> = ({ink}) => { const d = 'M -84 -300 C -86 -270, -91 -240, -96 -214 C -50 -204, 50 -204, 96 -214 C 91 -240, 86 -270, 84 -300 Z'; return (
  <g strokeLinecap="round" strokeLinejoin="round">
    <clipPath id="rhHem"><path d={d} /></clipPath><path d={d} fill={READER_KNIT} />
    <g clipPath="url(#rhHem)"><path d="M -100 -320 L -72 -320 C -70 -280, -74 -240, -80 -200 L -110 -200 Z M 40 -320 L 100 -320 L 110 -200 L 44 -200 C 48 -240, 46 -280, 40 -320 Z" fill={KD} opacity={0.5} filter="url(#rhSoft3)" />
      <path d="M -120 -232 C -50 -220, 50 -220, 120 -232 L 120 -190 L -120 -190 Z" fill={KD} opacity={0.3} />
      {Array.from({length: 27}, (_, i) => { const x = -91 + i * 7; return <path key={i} d={`M ${x} ${n(-226.5 + 5 * (x / 96) ** 2 * -1)} l ${n(x * 0.03)} 15`} stroke={KD} strokeWidth={2.1} opacity={0.75} />; })}</g>
    <path d="M -93.5 -231 C -50 -220, 50 -220, 93.5 -231" fill="none" stroke={KD} strokeWidth={2.4} />
    <path d="M -58 -262 C -48 -252, -30 -246, -14 -245 M 66 -268 C 60 -254, 46 -246, 32 -243" fill="none" stroke={KD} strokeWidth={2.6} opacity={0.7} />
    <path d="M -84 -300 C -86 -270, -91 -240, -96 -214 C -50 -204, 50 -204, 96 -214 C 91 -240, 86 -270, 84 -300" fill="none" stroke={INK} strokeWidth={ink} />
  </g>
); };
/** where the wrists lie, seen from the middle of the book */
const WR: {l: Pt; r: Pt} = {l: [-88, 50], r: [88, 55]};
const Soft: React.FC = () => <defs><filter id="rhSoft" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation={1.5} /></filter><filter id="rhSoft3" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation={4} /></filter></defs>;
/** the ribbed collar round the neck; her chin lies over it (the caller draws the head again on top) */
const Collar: React.FC<{ink: number}> = ({ink}) => (
  <g strokeLinecap="round" strokeLinejoin="round">
    <path d="M -64 -452 C -50 -426, -26 -417, 0 -417 C 26 -417, 50 -426, 64 -452 L 74 -440 C 56 -411, 28 -400, 0 -400 C -28 -400, -56 -411, -74 -440 Z" fill={READER_KNIT} stroke={INK} strokeWidth={ink * 0.8} />
    {Array.from({length: 17}, (_, i) => { const u = -1 + (2 * (i + 0.5)) / 17, x = 66 * u, y = -417 - 30 * Math.pow(Math.abs(u), 2.6); return <path key={i} d={`M ${n(x)} ${n(y + 3.4)} L ${n(x * 1.1)} ${n(y + 14)}`} stroke={KD} strokeWidth={1.9} opacity={0.75} fill="none" />; })}
  </g>
);
/** her jumper over the rig's plain one: the hips and hem, the two sleeves, the collar. Draw her head again over it */
export const ReaderJumper: React.FC<{ink?: number; uid?: string}> = ({ink = 6, uid = 'rj'}) => <g><Soft /><Hem ink={ink} /><Sleeve uid={`${uid}l`} ink={ink} lit={false} /><g transform="scale(-1 1)"><Sleeve uid={`${uid}r`} ink={ink} lit /></g><Collar ink={ink} /></g>;
/** SHE HOLDS THE BIBLE: the thumbs behind the book, the book, the hands on its covers, the cuffs. `book` = the middle of the book */
export const ReaderHold: React.FC<{t: number; book?: Pt; ink?: number; uid?: string}> = ({t, book = [6, -339], ink = 6, uid = 'rh'}) => {
  const hi = ink * 0.62, down: Pt = [0.5, 0.86], B = book, br = 0.9 * Math.sin(t * 1.5), W = (g: -1 | 1): Pt => [B[0] + (g < 0 ? WR.l[0] : WR.r[0]), B[1] + br + (g < 0 ? WR.l[1] : WR.r[1])];
  const side = (g: -1 | 1, el: React.ReactNode, w = W(g), rot = g < 0 ? 0 : 2) => <g transform={`translate(${n(w[0])} ${n(w[1])}) scale(${-g} 1) rotate(${rot})`}>{el}</g>;
  return (
    <g>
      <Soft />
      {/* the book's soft shade on her jumper */}
      <ellipse cx={B[0] + 4} cy={B[1] + 62} rx={84} ry={16} fill="#0C1712" opacity={0.42} filter="url(#rhSoft3)" />
      {side(-1, <ThumbBehind ink={hi} />)}{side(1, <ThumbBehind ink={hi} />)}
      <g transform={`translate(${n(B[0])} ${n(B[1] + br)})`}><Bible ink={ink * 0.8} /></g>
      {side(-1, <><HandFront uid={`${uid}hl`} v={0} ink={hi} t={t} down={down} /><Cuff ink={ink} /></>)}
      {side(1, <><HandFront uid={`${uid}hr`} v={1} ink={hi} t={t + 1.7} down={[-down[0], down[1]]} /><Cuff ink={ink} /></>)}
    </g>
  );
};

/** ONE plait: lobes that lie over each other, left and right by turns, along a line `at(u)`; `w(u)` its half width */
const Plait: React.FC<{hc: string; ink: number; N: number; at: (u: number) => Pt; w: (u: number) => number}> = ({hc, ink, N, at, w}) => {
  const hi = mixHex(hc, '#C79A6C', 0.34);
  const P = (u: number, side: number, along: number) => { const a = at(u), q = at(u + 0.02), l = Math.hypot(q[0] - a[0], q[1] - a[1]) || 1, dx = (q[0] - a[0]) / l, dy = (q[1] - a[1]) / l; return `${n(a[0] + dy * side + dx * along)} ${n(a[1] - dx * side + dy * along)}`; };
  return <g strokeLinejoin="round" strokeLinecap="round">{Array.from({length: N}, (_, i) => { const g = i % 2 ? 1 : -1, u = i / N, v = Math.min(1, (i + 1.7) / N), r = w(u), q = w(v); return <g key={i}>
    <path d={`M ${P(u, g * r * 0.25, -5)} C ${P(u, g * r * 1.15, -2)}, ${P(u, g * r * 1.25, 13)}, ${P(v, g * q * 0.7, -8)} C ${P(v, g * q * 0.2, 1)}, ${P(v, -g * q * 0.55, -1)}, ${P(v, -g * q * 0.66, -7)} C ${P(u, -g * r * 0.3, 16)}, ${P(u, -g * r * 0.42, 6)}, ${P(u, g * r * 0.25, -5)} Z`} fill={hc} stroke={INK} strokeWidth={ink * 0.62} />
    <path d={`M ${P(u, g * r * 0.62, 3)} Q ${P(u, g * r * 0.75, 10)} ${P(u, g * r * 0.42, 16)}`} fill="none" stroke={hi} strokeWidth={ink * 0.36} opacity={0.5} /></g>; })}</g>;
};
/* ------------------------------------------------------------------------------------------------ her hair from in front */
/** the hair stands a little off the skull: half width and half height of its outline, round 0,-605 (the caller's clip for the head uses them too) */
export const HAIR_R: Pt = [111, 148];
/** her head turned to the right of the picture (turn 0.3 to 0.8): a parting, the hair drawn back over the skull and round the top of the ear into the plait, which begins at her nape
    and hangs down behind the near shoulder. Nothing crosses the face. Units of the head group. <ReaderNapeBehind> goes before the body, <ReaderFront> after it */
export const ReaderNapeBehind: React.FC<{hc: string; ink: number}> = ({hc, ink}) => (
  <g strokeLinejoin="round"><path d="M -48 -520 L 52 -520 L 62 -448 L 40 -420 L -52 -420 L -62 -448 Z" fill={READER_SHADE} stroke={INK} strokeWidth={ink * 0.8} />
    <path d="M -104 -600 C -114 -560, -112 -520, -98 -498 C -92 -480, -76 -452, -50 -446 L -40 -600 Z" fill={mixHex(hc, '#000000', 0.16)} stroke={INK} strokeWidth={ink} />
    <Plait hc={hc} ink={ink * 1.3} N={5} at={(u) => [-88 - 16 * Math.sin(u * 1.5), -498 + 104 * u]} w={() => 19} /></g>
);
export const ReaderFront: React.FC<{hc: string; ink: number; turn: number}> = ({hc, ink, turn}) => {
  const lo = mixHex(hc, '#000000', 0.36), hi = mixHex(hc, '#C79A6C', 0.4), X = (x: number) => x + 58 * (turn - 0.6) * (1 - Math.min(1, (x / 108) ** 2)), arc = (a0: number, a1: number) => Array.from({length: 25}, (_, i) => { const a = ((a0 + ((a1 - a0) * i) / 24) * Math.PI) / 180; return `${n(HAIR_R[0] * Math.sin(a))} ${n(-605 - HAIR_R[1] * Math.cos(a))}`; }).join(' L ');
  const px = X(30), at0 = (Math.asin(px / HAIR_R[0]) * 180) / Math.PI, top = -605 - HAIR_R[1] * Math.cos((at0 * Math.PI) / 180), ex = X(-76);
  const near = `M ${n(px)} ${n(top)} L ${arc(at0, -118)} C -92 -528, -90 -548, ${n(ex - 11)} -574 C ${n(ex - 16)} -596, ${n(ex - 12)} -622, ${n(ex + 6)} -630 C ${n(X(-60))} -634, ${n(X(-56))} -644, ${n(X(-52))} -654 C ${n(X(-42))} -682, ${n(X(-14))} -704, ${n(X(8))} -711 C ${n(X(16))} -714, ${n(X(25))} -717, ${n(px)} -722 Z`;
  const far = `M ${n(px)} ${n(top)} L ${arc(at0, 102)} C 104 -566, 102 -560, 97 -556 C 99 -590, 98 -622, 91 -648 C 84 -674, 66 -700, ${n(px)} -722 Z`;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d={far} fill={hc} stroke={INK} strokeWidth={ink} />
      <path d={near} fill={hc} stroke={INK} strokeWidth={ink} />
      <path d={`M ${n(px)} -724 L ${n(px)} ${n(top + 7)}`} stroke={mixHex(READER_SHADE, hc, 0.25)} strokeWidth={ink * 0.6} />
      {/* combed back from the parting to the nape */}
      <path d={`M ${n(X(12))} -722 C ${n(X(-34))} -712, ${n(X(-66))} -684, ${n(X(-72))} -642 M ${n(X(8))} -732 C ${n(X(-44))} -724, -82 -686, -94 -606 M ${n(X(2))} -741 C -52 -734, -96 -684, -101 -590 M ${n(X(48))} -734 C ${n(X(70))} -716, 88 -684, 96 -640`} fill="none" stroke={lo} strokeWidth={ink * 0.5} opacity={0.75} />
      <path d={`M ${n(X(-18))} -729 C -58 -712, -86 -676, -95 -630`} fill="none" stroke={hi} strokeWidth={ink * 0.95} opacity={0.42} /><path d={`M ${n(X(54))} -730 C ${n(X(72))} -719, 86 -698, 93 -676`} fill="none" stroke={hi} strokeWidth={ink * 0.75} opacity={0.38} />
      {/* the near ear, whole, with a small stud */}
      <path d={`M ${n(ex + 12)} -606 C ${n(ex + 9)} -624, ${n(ex - 13)} -626, ${n(ex - 13)} -600 C ${n(ex - 13)} -582, ${n(ex - 6)} -563, ${n(ex + 4)} -563 C ${n(ex + 11)} -563, ${n(ex + 11)} -575, ${n(ex + 13)} -586 L ${n(ex + 16)} -598 Z`} fill={READER_SKIN} /><path d={`M ${n(ex + 12)} -606 C ${n(ex + 9)} -624, ${n(ex - 13)} -626, ${n(ex - 13)} -600 C ${n(ex - 13)} -582, ${n(ex - 6)} -563, ${n(ex + 4)} -563 C ${n(ex + 11)} -563, ${n(ex + 11)} -575, ${n(ex + 13)} -586`} fill="none" stroke={INK} strokeWidth={ink * 0.74} />
      <path d={`M ${n(ex + 5)} -611 C ${n(ex - 6)} -616, ${n(ex - 9)} -598, ${n(ex - 3)} -584 M ${n(ex + 5)} -600 C ${n(ex)} -597, ${n(ex + 1)} -588, ${n(ex + 5)} -584`} fill="none" stroke={READER_SHADE} strokeWidth={ink * 0.6} /><circle cx={ex + 3} cy={-569.5} r={2.6} fill={GOLD} stroke={INK} strokeWidth={ink * 0.25} />
      {/* a soft lock that came loose at the temple */}
      <path d={`M ${n(X(-53))} -655 C ${n(X(-42))} -636, ${n(X(-43))} -612, ${n(X(-53))} -590 C ${n(X(-50))} -610, ${n(X(-51))} -628, ${n(X(-61))} -641 Z`} fill={hc} stroke={INK} strokeWidth={ink * 0.3} />
    </g>
  );
};

/* ------------------------------------------------------------------------------------------------ her hair from behind */
/** from behind the rig draws a round ball at the top of each sleeve: here the cloth runs over the shoulder in one piece and the seam begins under the arm. Body units */
export const ReaderShoulders: React.FC<{ink: number}> = ({ink}) => <g strokeLinecap="round" fill="none">{[-1, 1].map((g) => <g key={g} transform={`scale(${g} 1)`}><path d="M 36 -426 C 52 -430, 74 -428, 86 -418 C 92 -404, 90 -384, 80 -362 L 50 -362 C 38 -376, 34 -404, 36 -426 Z" fill={READER_KNIT} /><path d="M 56 -362 C 53 -372, 53 -382, 56 -392" stroke={KD} strokeWidth={ink * 0.5} opacity={0.8} /></g>)}
  {/* over the rig's own neckline */}<path d="M -46 -436 L 46 -436 L 46 -412 Q 0 -402 -46 -412 Z" fill={READER_KNIT} />
  <path d="M -54 -441 C -34 -430, 34 -430, 54 -441 L 60 -429 C 36 -417, -36 -417, -60 -429 Z" fill={READER_KNIT} stroke={INK} strokeWidth={ink * 0.7} strokeLinejoin="round" />{Array.from({length: 13}, (_, i) => { const x = -48 + i * 8; return <path key={i} d={`M ${x} ${n(-431.5 - 6 * (x / 54) ** 2)} l ${n(x * 0.05)} 6`} stroke={KD} strokeWidth={1.8} opacity={0.75} />; })}</g>;
/** the nape, drawn before the collar */
export const ReaderNapeSkin: React.FC<{ink: number}> = ({ink}) => <path d="M -44 -516 L 44 -516 L 42 -472 Q 42 -470 43 -468 L 40 -467 L -40 -467 L -43 -468 Q -42 -470 -42 -472 Z" fill={READER_SHADE} stroke={INK} strokeWidth={ink * 0.7} strokeLinejoin="round" />;
/** ONE clean shape: the hair lies smooth over the skull, is drawn back over the nape and goes into one plait down the middle of the back. Units of the head group (skull: middle
    0,-605, half width 104, half height 139) */
export const ReaderRear: React.FC<{hc: string; ink: number; t?: number}> = ({hc, ink, t = 0}) => {
  const lo = mixHex(hc, '#000000', 0.38), hi = mixHex(hc, '#C79A6C', 0.34), top = Array.from({length: 49}, (_, i) => { const a = ((-98 + (i * 196) / 48) * Math.PI) / 180; return `${n(109 * Math.sin(a))} ${n(-605 - 145 * Math.cos(a))}`; }).join(' L ');
  const N = 9, y0 = -478, L = 196, sway = (u: number) => 3.4 * u * u * Math.sin(t * 1.1 + 0.6), w = (u: number) => 17.5 - 6.5 * u, cx = (u: number) => 1.5 + sway(u), Y = (u: number) => y0 + L * u, e = 1;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d={`M ${top} C 107 -554, 99 -518, 76 -494 C 58 -477, 32 -472, 20 -460 L -17 -460 C -29 -472, -55 -477, -73 -494 C -97 -518, -107 -554, -107 -585 Z`} fill={hc} stroke={INK} strokeWidth={ink} />
      {/* the hair runs from the crown to the nape */}
      <path d={[-86, -64, -40, -14, 14, 40, 64, 86].map((x) => `M ${n(x * 0.62)} ${n(-606 - 118 * Math.sqrt(1 - (x / 104) ** 2))} C ${n(x * 1.08)} -650, ${n(x * 1.02)} -566, ${n(x * 0.16 + 1)} ${n(-486 - Math.abs(x) * 0.1)}`).join(' ')} fill="none" stroke={lo} strokeWidth={ink * 0.5} opacity={0.6} />
      <path d="M -52 -688 C -22 -706, 24 -706, 54 -688" fill="none" stroke={hi} strokeWidth={ink * 1.5} opacity={0.4} /><path d="M -78 -606 C -76 -572, -60 -544, -38 -522 M 80 -600 C 76 -570, 62 -546, 42 -524" fill="none" stroke={hi} strokeWidth={ink * 0.5} opacity={0.35} />
      <Plait hc={hc} ink={ink} N={N} at={(u) => [cx(u), Y(u)]} w={w} />
      <path d={`M ${n(cx(e) - 9)} ${n(Y(e) - 2)} C ${n(cx(e) - 14)} ${n(Y(e) + 16)}, ${n(cx(e) - 7)} ${n(Y(e) + 30)}, ${n(cx(e) + 1)} ${n(Y(e) + 38)} C ${n(cx(e) + 9)} ${n(Y(e) + 28)}, ${n(cx(e) + 13)} ${n(Y(e) + 14)}, ${n(cx(e) + 9)} ${n(Y(e) - 2)} Z`} fill={hc} stroke={INK} strokeWidth={ink * 0.62} />
      <path d={`M ${n(cx(e) - 10)} ${n(Y(e) - 5)} Q ${n(cx(e))} ${n(Y(e))} ${n(cx(e) + 10)} ${n(Y(e) - 5)} L ${n(cx(e) + 9.4)} ${n(Y(e) + 4)} Q ${n(cx(e))} ${n(Y(e) + 9)} ${n(cx(e) - 9.4)} ${n(Y(e) + 4)} Z`} fill="#7E3A30" stroke={INK} strokeWidth={ink * 0.55} />
    </g>
  );
};
/* ------------------------------------------------------------------------------------------------ a PINCH seen close, from above (shot 17; the holding hands of shot 5a) */
/** ONE hand in one skin: the thumb lies on the sheet, the index and the middle finger arch over and go in under its edge (the ring and the little finger are behind them, out of sight).
    What the camera sees: the thumb's side of the hand and its back. Count: a thumb and two fingers, no more. In the hand units of FaithHand (950 = L, wrist at 0,0, fingers up, drawn as a
    right hand with the thumb at the left), so it sits exactly on RestHand's wrist and sleeve. `part` 'under' goes before the sheet, 'thumb' after it: the same thumb, drawn twice in the same place */
type Bez = [Pt, Pt, Pt, Pt];
const ribbon = (b: Bez, w: (u: number) => number) => {
  const s = Array.from({length: 25}, (_, i) => { const u = i / 24, v = 1 - u, q = (j: 0 | 1) => v * v * v * b[0][j] + 3 * v * v * u * b[1][j] + 3 * v * u * u * b[2][j] + u * u * u * b[3][j], d = (j: 0 | 1) => v * v * (b[1][j] - b[0][j]) + 2 * v * u * (b[2][j] - b[1][j]) + u * u * (b[3][j] - b[2][j]), l = Math.hypot(d(0), d(1)) || 1, r = w(u) / 2; return {l: `${n(q(0) + (d(1) / l) * r)} ${n(q(1) - (d(0) / l) * r)}`, r: `${n(q(0) - (d(1) / l) * r)} ${n(q(1) + (d(0) / l) * r)}`}; });
  return {all: `M ${s.map((q) => q.l).join(' L ')} L ${s.map((q) => q.r).reverse().join(' L ')} Z`, back: `M ${s.slice(5).map((q) => q.r).join(' L ')}`, front: `M ${s.map((q) => q.l).join(' L ')}`, at: (i: number) => s[i]};
};
/** the outer line from the wrist round the thumb to the web, then the back of the hand */
const P_PALM = 'M -108 88 C -106 -30, -128 -92, -158 -140 C -178 -172, -196 -198, -218 -222 C -246 -248, -274 -266, -304 -290 C -338 -316, -372 -332, -404 -360';
const P_TIP = 'C -440 -390, -458 -424, -440 -450 C -422 -474, -386 -472, -350 -448', P_WEB = 'C -318 -424, -286 -402, -250 -378 C -216 -354, -190 -336, -168 -338 C -140 -341, -126 -378,';
/** the same hand flat under a book (shot 5a): the web lies further back, at the cover's edge, and the four fingers are bent down under the cover, out of sight */
const G_WEB = 'C -318 -424, -276 -398, -230 -368 C -190 -342, -158 -316, -122 -306 C -98 -300, -92 -340, -100 -400', G_BACK = 'L -130 -470 C -70 -548, 66 -556, 146 -478 C 196 -420, 186 -290, 160 -190 C 138 -112, 106 -40, 108 88 Z', G_TOP = 'M -130 -470 C -70 -548, 66 -556, 146 -478 C 196 -420, 186 -290, 160 -190 C 138 -112, 106 -40, 108 88';
const P_BACK = 'L 10 -520 C 66 -524, 112 -492, 140 -440 C 172 -370, 172 -280, 152 -190 C 134 -112, 106 -40, 108 88 Z';
export const PinchHand: React.FC<{tip: Pt; ang: number; L: number; hand?: 'l' | 'r'; t?: number; lift?: number; uid: string; part: 'under' | 'thumb'; /** no arching fingers: the flat hold under a book */ flat?: boolean; /** the sleeve and wrist of the shared hand, clipped here to below the wrist */ arm?: React.ReactNode}> = ({tip, ang, L, hand = 'r', t = 0, lift = 0, uid, part, flat, arm}) => {
  const a = -56 * D, tx = -128 + 320 * Math.sin(a), ty = -236 - 320 * Math.cos(a), k = L / 950, r = hand === 'r', pre = `translate(${n(tip[0])} ${n(tip[1])}) rotate(${n(ang + (r ? 146 : 34))}) scale(${(r ? k : -k).toFixed(4)} ${k.toFixed(4)}) translate(${n(-tx)} ${n(-ty)})`;
  const y = 3 * Math.sin(t * 1.3), w = (w0: number) => (u: number) => w0 * (1.06 - 0.2 * u + 0.07 * Math.exp(-(((u - 0.46) / 0.12) ** 2)));
  const mid = ribbon([[56, -430], [-40, -618 + y], [-240, -596 + y], [-480, -494]], w(94)), idx = ribbon([[-10, -400], [-90, -546 + y], [-250, -536 + y], [-486, -446]], w(106));
  const e = idx.at(7), web = flat ? G_WEB : `${P_WEB} ${e.l}`, body = `${P_PALM} ${P_TIP} ${web} ${flat ? G_BACK : `L ${idx.at(4).r} ${P_BACK}`}`, off = 0.012 + 0.075 * lift, f1 = `url(#${uid}s1)`, f2 = `url(#${uid}s2)`;
  const crease = (x: number, yy: number, rot: number, h: number) => <g transform={`translate(${x} ${yy}) rotate(${rot})`} fill="none" stroke={LINE} strokeLinecap="round" opacity={0.55}><path d={`M -7 ${-h} Q -13 0 -7 ${h}`} strokeWidth={4} /><path d={`M 6 ${-h * 0.8} Q 11 0 6 ${h * 0.8}`} strokeWidth={3.4} /></g>;
  const thumb = <g strokeLinecap="round" strokeLinejoin="round">
    <path d={`${P_PALM} ${P_TIP} ${web}`} fill="none" stroke={INK} strokeWidth={16} />
    <clipPath id={`${uid}b`}><path d={body} /></clipPath><path d={body} fill={READER_SKIN} />
    <g clipPath={`url(#${uid}b)`}>
      <path d={flat ? `M -350 -448 ${G_WEB}` : `M -330 -452 C -270 -404, -214 -352, -168 -338 C -140 -341, -126 -378, ${e.l} L ${[8, 9, 10, 11].map((i) => idx.at(i).l).join(' L ')}`} fill="none" stroke={READER_SHADE} strokeWidth={42} opacity={0.62} filter={f2} />
      <path d="M 176 -400 C 186 -280, 150 -120, 122 90" fill="none" stroke={READER_SHADE} strokeWidth={70} opacity={0.62} filter={f2} />
      <path d="M -388 -372 C -330 -326, -270 -280, -214 -234" fill="none" stroke={HI} strokeWidth={15} opacity={0.5} filter={f1} />
      <path d="M -34 -424 C -26 -330, -14 -240, -6 -160 M 46 -420 C 46 -330, 38 -240, 26 -170" fill="none" stroke={READER_SHADE} strokeWidth={11} opacity={0.24} filter={f1} />
      <ellipse cx={-14} cy={-452} rx={36} ry={26} fill={HI} opacity={0.42} filter={f2} /><ellipse cx={74} cy={-458} rx={30} ry={24} fill={HI} opacity={0.36} filter={f2} />
    </g>
    {crease(-292, -346, 34, 26)}
    <g transform="translate(-368 -400) rotate(-56)">
      <path d="M -36 -7 C -34 10, 34 10, 36 -7" fill="none" stroke={READER_SHADE} strokeWidth={10} opacity={0.75} />
      <path d="M -31 -8 C -36 -42, -32 -76, 0 -76 C 32 -76, 36 -42, 31 -8 C 27 4, -27 4, -31 -8 Z" fill={mixHex(NAIL, '#FFF0E6', 0.35)} stroke={LINE} strokeWidth={3.6} />
      <path d="M -30 -56 C -24 -77, 24 -77, 30 -56 C 18 -69, -18 -69, -30 -56 Z" fill="#FFF4EC" opacity={0.9} /><path d="M -18 -16 C -22 -32, -20 -46, -14 -54" fill="none" stroke="#FFF4EC" strokeWidth={6} opacity={0.6} />
    </g>
  </g>;
  const defs = <defs><filter id={`${uid}s1`} x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation={7} /></filter><filter id={`${uid}s2`} x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation={13} /></filter></defs>;
  if (part === 'thumb') return <g>{defs}<mask id={`${uid}t`} maskUnits="userSpaceOnUse" x={-1000} y={-1000} width={4000} height={5000}><path transform={pre} d={flat ? 'M -580 -300 L -500 -600 L -320 -540 L -190 -420 L -84 -330 L -88 -170 L -150 -90 L -250 -180 Z' : 'M -560 -300 L -500 -580 L -330 -540 L -236 -400 L -276 -236 Z'} fill="#fff" filter={f2} /></mask>
    <g mask={`url(#${uid}t)`}><g transform={`translate(${n(0.42 * off * L * 0.8)} ${n(0.9 * off * L * 0.8)})`} opacity={0.32}><path transform={pre} d={body} fill="#0D0805" filter={f2} /></g><g transform={pre}>{thumb}</g></g></g>;
  return (
    <g>{defs}
      <g transform={`translate(${n(0.42 * off * L * 1.3)} ${n(0.9 * off * L)})`} opacity={0.5 - 0.16 * lift}><g transform={pre}><path d={`${body} ${flat ? '' : `${mid.all} ${idx.all}`} M -100 0 L 100 0 L 164 274 L 306 2448 L -306 2448 L -164 274 Z`} fill="#0D0805" filter={f2} /></g></g>
      <g transform={pre} strokeLinecap="round" strokeLinejoin="round">
        {flat ? <path d={G_TOP} fill="none" stroke={INK} strokeWidth={16} /> : <>
        <path d={`${mid.all} ${idx.all}`} fill={INK} stroke={INK} strokeWidth={16} /><path d="M 10 -520 C 66 -524, 112 -492, 140 -440 C 172 -370, 172 -280, 152 -190 C 134 -112, 106 -40, 108 88" fill="none" stroke={INK} strokeWidth={16} />
        <path d={mid.all} fill={READER_SKIN} /><path d={idx.back} fill="none" stroke={READER_SHADE} strokeWidth={44} opacity={0.45} filter={f1} clipPath={`url(#${uid}m)`} /><clipPath id={`${uid}m`}><path d={mid.all} /></clipPath>
        {/* the parting between the two fingers stops at the knuckle */}
        <path d={idx.back} fill="none" stroke={INK} strokeWidth={15} /><path d={idx.all} fill={READER_SKIN} />
        <clipPath id={`${uid}i`}><path d={idx.all} /></clipPath><g clipPath={`url(#${uid}i)`}><path d={idx.front} fill="none" stroke={READER_SHADE} strokeWidth={58} opacity={0.62} filter={f1} /></g>
        {crease(-196, -520 + y * 0.75, 6, 30)}
        </>}
        {thumb}
      </g>
      {/* the wrist melts into the shared wrist and sleeve */}
      <linearGradient id={`${uid}g`} gradientUnits="userSpaceOnUse" x1={0} y1={26} x2={0} y2={62}><stop offset="0" stopColor="#000" /><stop offset="1" stopColor="#fff" /></linearGradient>
      <mask id={`${uid}w`} maskUnits="userSpaceOnUse" x={-2000} y={-2000} width={5000} height={6000}><path transform={pre} d="M -900 20 L 900 20 L 900 4000 L -900 4000 Z" fill={`url(#${uid}g)`} /></mask><g mask={`url(#${uid}w)`}>{arm}</g>
    </g>
  );
};

/* ============================================================================================================ hands with five digits a viewer can count */
/** a digit along a smooth centre line with a round end: `q` the centre points, `r` the half width at each */
const digit = (q: Pt[], r: number[]) => {
  const N = 40, m = q.length - 1, cr = (a: number, b: number, c: number, d: number, u: number) => 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u);
  const s = Array.from({length: N + 1}, (_, i) => { const v = (i / N) * m, k = Math.min(m - 1, Math.floor(v)), u = v - k, g = (j: number) => q[Math.max(0, Math.min(m, j))], x = [0, 1].map((c) => cr(g(k - 1)[c], g(k)[c], g(k + 1)[c], g(k + 2)[c], u)), e = u * u * (3 - 2 * u); return {p: x as unknown as Pt, r: r[k] + (r[k + 1] - r[k]) * e}; });
  const e = s.map((c, i) => { const a = s[Math.max(0, i - 1)].p, b = s[Math.min(N, i + 1)].p, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = (b[0] - a[0]) / l, y = (b[1] - a[1]) / l; return {l: `${n(c.p[0] + y * c.r)} ${n(c.p[1] - x * c.r)}`, r: `${n(c.p[0] - y * c.r)} ${n(c.p[1] + x * c.r)}`, a: Math.atan2(y, x)}; });
  const z = s[N], cap = Array.from({length: 13}, (_, i) => { const a = e[N].a - Math.PI / 2 + (i / 12) * Math.PI; return `${n(z.p[0] + Math.cos(a) * z.r)} ${n(z.p[1] + Math.sin(a) * z.r)}`; });
  return {all: `M ${e.map((c) => c.l).join(' L ')} L ${cap.join(' L ')} L ${e.map((c) => c.r).reverse().join(' L ')} Z`, l: `M ${e.map((c) => c.l).join(' L ')}`, r: `M ${e.map((c) => c.r).join(' L ')}`};
};
const Crease: React.FC<{at: Pt; rot: number; h: number}> = ({at, rot, h}) => <g transform={`translate(${at[0]} ${at[1]}) rotate(${rot})`} fill="none" stroke={LINE} strokeLinecap="round" opacity={0.55}><path d={`M ${-h} -6 Q 0 -12 ${h} -6`} strokeWidth={4} /><path d={`M ${-h * 0.8} 6 Q 0 11 ${h * 0.8} 6`} strokeWidth={3.4} /></g>;
/** a nail: its root at 0,0, the finger pointing up */
const NailAt: React.FC<{at: Pt; rot: number; w: number; h: number}> = ({at, rot, w, h}) => <g transform={`translate(${at[0]} ${at[1]}) rotate(${rot}) scale(${w / 33} ${h / 76})`}>
  <path d="M -36 1 C -34 18, 34 18, 36 1" fill="none" stroke={READER_SHADE} strokeWidth={9} opacity={0.7} /><path d="M -31 0 C -36 -34, -32 -68, 0 -68 C 32 -68, 36 -34, 31 0 C 27 12, -27 12, -31 0 Z" fill={mixHex(NAIL, '#FFF0E6', 0.35)} stroke={LINE} strokeWidth={3.6} />
  <path d="M -30 -48 C -24 -69, 24 -69, 30 -48 C 18 -61, -18 -61, -30 -48 Z" fill="#FFF4EC" opacity={0.9} /><path d="M -18 -8 C -22 -24, -20 -38, -14 -46" fill="none" stroke="#FFF4EC" strokeWidth={6} opacity={0.6} /></g>;
type HandAt = {tip: Pt; ang: number; L: number; hand?: 'l' | 'r'; t?: number; lift?: number; uid: string; /** the sleeve and wrist of the shared hand: shown below the wrist only */ arm?: React.ReactNode};
/** puts a drawing in hand units (wrist at 0,0, fingers up, 950 = L, a right hand with the thumb at the left) in the picture with the pad of the thumb of RestHand at `tip` */
const placed = ({tip, ang, L, hand = 'r'}: HandAt) => { const a = -56 * D, k = L / 950, r = hand === 'r'; return `translate(${n(tip[0])} ${n(tip[1])}) rotate(${n(ang + (r ? 146 : 34))}) scale(${(r ? k : -k).toFixed(4)} ${k.toFixed(4)}) translate(${n(128 - 320 * Math.sin(a))} ${n(236 + 320 * Math.cos(a))})`; };
const Blurs: React.FC<{uid: string}> = ({uid}) => <defs>{[7, 13].map((d, i) => <filter key={d} id={`${uid}s${i + 1}`} x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation={d} /></filter>)}</defs>;
/** the wrist melts into the shared wrist and sleeve */
const Wrist: React.FC<{uid: string; pre: string; arm?: React.ReactNode}> = ({uid, pre, arm}) => <><linearGradient id={`${uid}g`} gradientUnits="userSpaceOnUse" x1={0} y1={26} x2={0} y2={62}><stop offset="0" stopColor="#000" /><stop offset="1" stopColor="#fff" /></linearGradient>
  <mask id={`${uid}w`} maskUnits="userSpaceOnUse" x={-2000} y={-2000} width={5000} height={6000}><path transform={pre} d="M -900 20 L 900 20 L 900 4000 L -900 4000 Z" fill={`url(#${uid}g)`} /></mask><g mask={`url(#${uid}w)`}>{arm}</g>
  {/* the sleeve goes on past the end of the shared one, so that its end never shows when the hand is lifted */}
  {arm && <g transform={pre}><path d="M -302 2424 L 302 2424 L 330 3100 L -330 3100 Z" fill={READER_KNIT} /><path d="M 134 2424 L 298 2424 L 326 3100 L 146 3100 Z" fill={KD} opacity={0.55} /><path d="M -304 2424 L -332 3100 M 304 2424 L 332 3100" fill="none" stroke={INK} strokeWidth={8} /></g>}</>;
const ARM = 'M -100 0 L 100 0 L 164 274 L 306 2448 L -306 2448 L -164 274 Z';
/** four fingers, the first one LAST so that it lies on top; every parting ends where `palm` (filled after them) begins: at the knuckles */
const Fingers: React.FC<{uid: string; f: {all: string; l: string; r: string}[]}> = ({uid, f}) => <>{f.map((d, i) => ({d, i})).reverse().map(({d, i}) => <g key={i}>
  <path d={d.all} fill={READER_SKIN} stroke={INK} strokeWidth={16} /><path d={d.all} fill={READER_SKIN} /><clipPath id={`${uid}f${i}`}><path d={d.all} /></clipPath>
  <g clipPath={`url(#${uid}f${i})`} fill="none"><path d={d.r} stroke={READER_SHADE} strokeWidth={42} opacity={0.6} filter={`url(#${uid}s1)`} /><path d={d.l} stroke={HI} strokeWidth={26} opacity={0.4} filter={`url(#${uid}s1)`} /></g></g>)}</>;

/** THE PINCH (shot 17), seen from above = the back of the hand: the thumb on top of the sheet's end, the first finger bent under it (its middle joint shows beside the thumb), then middle, ring
    and little finger folded, three knuckles, each a step further from the sheet. `part` 'under' goes before the sheet, 'thumb' after it */
export const TagHand: React.FC<HandAt & {part: 'under' | 'thumb'}> = ({part, ...h}) => {
  const {uid, L, lift = 0, t = 0} = h, pre = placed(h), y = 3 * Math.sin(t * 1.3), off = 0.012 + 0.075 * lift, f1 = `url(#${uid}s1)`, f2 = `url(#${uid}s2)`;
  const f = [digit([[-80, -350], [-174, -505], [-262, -636 + y], [-360, -606 + y], [-440, -505]], [54, 54, 53, 47, 41]), digit([[-14, -380], [-108, -560], [-190, -706 + y]], [52, 51, 48]), digit([[40, -390], [-36, -570], [-110, -712 + y]], [50, 49, 46]), digit([[80, -380], [26, -550], [-34, -678 + y]], [46, 45, 42])];
  const TH = 'M -108 88 C -106 -30, -128 -92, -158 -140 C -178 -172, -196 -198, -218 -222 C -246 -248, -274 -266, -304 -290 C -338 -316, -372 -332, -404 -360 C -440 -390, -458 -424, -440 -450 C -422 -474, -386 -472, -350 -448 C -318 -424, -294 -406, -266 -390 C -240 -376, -216 -376, -196 -396';
  const back = 'M 124 -424 C 136 -340, 136 -260, 128 -180 C 120 -100, 106 -30, 108 88', palm = `${TH} C -182 -414, -164 -434, -146 -454 C -118 -486, -94 -500, -70 -508 C -44 -516, -16 -520, 8 -516 C 40 -512, 70 -504, 94 -480 C 112 -462, 120 -440, 124 -424 ${back.slice(11)} Z`;
  const thumb = <g strokeLinecap="round" strokeLinejoin="round">
    <path d={TH.replace('-216 -376, -196 -396', '-226 -380, -211 -385')} fill="none" stroke={INK} strokeWidth={16} /><clipPath id={`${uid}b`}><path d={palm} /></clipPath><path d={palm} fill={READER_SKIN} />
    <g clipPath={`url(#${uid}b)`} fill="none">
      <path d="M -330 -452 C -290 -420, -236 -366, -196 -396 L -146 -454" stroke={READER_SHADE} strokeWidth={36} opacity={0.6} filter={f2} /><path d={back} stroke={READER_SHADE} strokeWidth={60} opacity={0.6} filter={f2} />
      <path d="M -388 -372 C -330 -326, -270 -280, -214 -234" stroke={HI} strokeWidth={15} opacity={0.5} filter={f1} />
      {([[-106, -434], [-32, -452], [36, -446], [88, -416]] as Pt[]).map((q) => <ellipse key={q[0]} cx={q[0]} cy={q[1]} rx={27} ry={22} fill={HI} stroke="none" opacity={0.5} filter={f1} />)}
    </g>
    <Crease at={[-292, -346]} rot={-52} h={24} /><NailAt at={[-368, -400]} rot={-56} w={33} h={76} />
  </g>;
  if (part === 'thumb') return <g><Blurs uid={uid} /><mask id={`${uid}t`} maskUnits="userSpaceOnUse" x={-1000} y={-1000} width={4000} height={5000}><path transform={pre} d="M -560 -300 L -500 -580 L -330 -540 L -236 -400 L -276 -236 Z" fill="#fff" filter={f2} /></mask>
    <g mask={`url(#${uid}t)`}><g transform={`translate(${n(0.42 * off * L * 0.8)} ${n(0.9 * off * L * 0.8)})`} opacity={0.32}><path transform={pre} d={palm} fill="#0D0805" filter={f2} /></g><g transform={pre}>{thumb}</g></g></g>;
  return <g><Blurs uid={uid} />
    <g transform={`translate(${n(0.42 * off * L * 1.3)} ${n(0.9 * off * L)})`} opacity={0.5 - 0.16 * lift}><path transform={pre} d={`${palm} ${f.map((d) => d.all).join(' ')} ${ARM}`} fill="#0D0805" filter={f2} /></g>
    <g transform={pre} strokeLinecap="round" strokeLinejoin="round"><path d={back} fill="none" stroke={INK} strokeWidth={16} /><Fingers uid={uid} f={f} />
      <Crease at={[-274, -634 + y]} rot={-66} h={24} /><Crease at={[-170, -670 + y]} rot={-29} h={24} /><Crease at={[-92, -676 + y]} rot={-27} h={23} /><Crease at={[-20, -646 + y]} rot={-24} h={21} />{thumb}</g>
    <Wrist uid={uid} pre={pre} arm={h.arm} /></g>;
};

/** THE OPEN HAND ON A PAGE (shot 6), seen from above = the back of the hand: four whole fingers a little apart, the thumb beside them at about 38 degrees from the first finger */
export const PageHand: React.FC<HandAt> = (h) => {
  const {uid, L, lift = 0} = h, pre = placed(h), off = 0.012 + 0.075 * lift, f1 = `url(#${uid}s1)`, f2 = `url(#${uid}s2)`;
  const f = [digit([[-92, -400], [-132, -560], [-158, -705], [-170, -838]], [51, 50, 48, 40]), digit([[-22, -430], [-36, -600], [-42, -760], [-40, -900]], [52, 51, 49, 41]), digit([[62, -420], [66, -580], [74, -730], [86, -862]], [50, 49, 47, 39]), digit([[122, -370], [146, -510], [172, -630], [196, -734]], [45, 44, 42, 35])];
  const th = 'M -108 88 C -108 -10, -122 -70, -150 -130 C -174 -180, -206 -226, -240 -276 C -274 -326, -306 -372, -330 -414 C -356 -462, -352 -498, -326 -510 C -298 -522, -268 -504, -246 -470 C -222 -432, -198 -396, -172 -376 C -158 -368, -148 -380, -143 -404';
  const back = 'M 168 -396 C 178 -320, 166 -240, 146 -170 C 126 -100, 106 -30, 108 88', palm = `${th} C -140 -430, -130 -470, -112 -486 C -92 -500, -78 -508, -64 -514 C -40 -524, -10 -528, 14 -522 C 40 -520, 70 -516, 98 -492 C 124 -474, 150 -456, 162 -430 L 168 -396 ${back.slice(11)} Z`;
  return <g><Blurs uid={uid} />
    <g transform={`translate(${n(0.42 * off * L * 1.3)} ${n(0.9 * off * L)})`} opacity={0.5 - 0.16 * lift}><path transform={pre} d={`${palm} ${f.map((d) => d.all).join(' ')} ${ARM}`} fill="#0D0805" filter={f2} /></g>
    <g transform={pre} strokeLinecap="round" strokeLinejoin="round"><path d={back} fill="none" stroke={INK} strokeWidth={16} /><path d={th} fill="none" stroke={INK} strokeWidth={16} /><Fingers uid={uid} f={f} />
      <clipPath id={`${uid}b`}><path d={palm} /></clipPath><path d={palm} fill={READER_SKIN} />
      <g clipPath={`url(#${uid}b)`} fill="none"><path d={back} stroke={READER_SHADE} strokeWidth={60} opacity={0.6} filter={f2} /><path d="M -246 -470 C -222 -432, -198 -396, -172 -376" stroke={READER_SHADE} strokeWidth={34} opacity={0.6} filter={f1} /><path d="M -318 -430 C -280 -360, -230 -280, -180 -200" stroke={HI} strokeWidth={16} opacity={0.5} filter={f1} />
        <path d="M -84 -420 C -70 -330, -50 -240, -34 -170 M -14 -430 C -12 -340, -6 -250, -4 -180 M 60 -424 C 54 -340, 40 -250, 28 -180" stroke={READER_SHADE} strokeWidth={11} opacity={0.24} filter={f1} />
        {([[-92, -440], [-20, -462], [58, -450], [122, -404]] as Pt[]).map((q) => <ellipse key={q[0]} cx={q[0]} cy={q[1]} rx={28} ry={22} fill={HI} stroke="none" opacity={0.5} filter={f1} />)}</g>
      {([[-140, -610, -13], [-162, -742, -7], [-37, -650, -4], [-41, -800, 0], [68, -628, 4], [80, -768, 6], [156, -556, 13], [180, -662, 13]] as number[][]).map(([x, y, r], i) => <Crease key={i} at={[x, y]} rot={r} h={i % 2 ? 19 : 24} />)}<Crease at={[-248, -374]} rot={-32} h={26} />
      <NailAt at={[-168, -808]} rot={-5} w={29} h={62} /><NailAt at={[-41, -870]} rot={1} w={30} h={64} /><NailAt at={[84, -834]} rot={6} w={28} h={60} /><NailAt at={[190, -710]} rot={13} w={25} h={52} /><NailAt at={[-296, -440]} rot={-32} w={33} h={66} />
    </g><Wrist uid={uid} pre={pre} arm={h.arm} /></g>;
};
void h1;
