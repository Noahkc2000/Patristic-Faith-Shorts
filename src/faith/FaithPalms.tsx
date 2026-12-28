/* "faith", GROUP D: the DRAWN close hands of shots 15 and 16 (no rig), in the style of FaithHand.tsx, seen by the reader herself (her arms come in from the bottom).
     <PalmHand>  an open hand, palm up: five digits, the palm's own lines, no nails. The drawing is a LEFT hand (thumb on the left); hand="r" mirrors it
     <HoldHand>  the back of a hand that holds a rim: layer "under" goes before the thing, layer "thumb" after it, with the same props
     <Bundle>    the gift in its cloth; <BreadTray> a shallow basket with round flat loaves, seen from above */
import React from 'react';
import {INK, h1, mixHex, type Pt} from './FaithPaper';
import {READER_KNIT, READER_SHADE, READER_SKIN, RestHand, type CloseHandProps, type Sleeve} from './FaithHand';

const N = (v: number) => v.toFixed(1), D2 = Math.PI / 180;
const KNIT: Sleeve = {kind: 'knit', color: READER_KNIT};

/* ------------------------------------------------------------------------------------------------ forearm and sleeve */
/** the forearm behind a wrist at 0,0, running down (+y): the sleeve of FaithHand.tsx, long enough to leave the picture */
const Arm: React.FC<{sleeve: Sleeve; skin: string; shade: string; f: string; lit?: number}> = ({sleeve, skin, shade, f, lit = -1}) => {
  const A = 720, wr = 0.15 * A, cs = 0.13 * A, knit = sleeve.kind === 'knit', band = (knit ? 0.25 : 0.12) * A, end = 6 * A, hw0 = 0.188 * A, hw1 = 0.228 * A, hw2 = 0.34 * A, col = sleeve.color, dk = mixHex(col, '#000000', 0.34), hi = mixHex(col, '#FFFFFF', 0.16);
  return (
    <g transform="rotate(90)">
      <path d={`M ${-0.015 * A} ${-wr} L ${cs + 30} ${-wr * 1.05} L ${cs + 30} ${wr * 1.05} L ${-0.015 * A} ${wr} Z`} fill={skin} />
      <path d={`M 0 ${lit * wr * 0.44} Q ${cs} ${lit * wr * 0.3} ${cs + 30} ${lit * wr * 0.3} L ${cs + 30} ${lit * wr * 0.94} L 0 ${lit * wr * 0.94} Z`} fill={shade} opacity={0.6} filter={`url(#${f})`} />
      <path d={`M 0 ${-wr} L ${cs + 30} ${-wr * 1.05} M 0 ${wr} L ${cs + 30} ${wr * 1.05}`} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
      <path d={`M ${cs - 0.05 * A} ${-wr * 1.02} Q ${cs} 0 ${cs - 0.05 * A} ${wr * 1.02} L ${cs + 20} ${wr * 1.02} L ${cs + 20} ${-wr * 1.02} Z`} fill={shade} />
      <path d={`M ${cs + band * 0.94} ${-hw1 * 1.0} C ${cs + band * 1.7} ${-hw1 * 1.14}, ${A} ${-hw2 * 0.95}, ${3.4 * A} ${-hw2 * 1.25} L ${end} ${-hw2 * 1.6} L ${end} ${hw2 * 1.6} L ${3.4 * A} ${hw2 * 1.25} C ${A} ${hw2}, ${cs + band * 1.7} ${hw1 * 1.14}, ${cs + band * 0.94} ${hw1} Z`} fill={col} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d={`M ${cs + band} ${lit * hw1 * 0.42} C ${A * 0.9} ${lit * hw2 * 0.4}, ${1.8 * A} ${lit * hw2 * 0.5}, ${end} ${lit * hw2 * 0.7} L ${end} ${lit * hw2 * 1.57} L ${3.4 * A} ${lit * hw2 * 1.22} C ${A} ${lit * hw2 * 0.94}, ${cs + band * 1.6} ${lit * hw1 * 1.12}, ${cs + band} ${lit * hw1 * 0.98} Z`} fill={dk} opacity={0.55} />
      {[0.5, 0.92, 1.4].map((u, i) => <path key={i} d={`M ${cs + band + u * 0.55 * A} ${-lit * hw1 * (0.95 + 0.15 * u)} q ${0.07 * A} ${lit * hw1 * 0.5} ${(0.02 - 0.05 * h1(i, 3)) * A} ${lit * hw1 * (0.8 + 0.3 * h1(i, 4))}`} fill="none" stroke={dk} strokeWidth={8} strokeLinecap="round" opacity={0.75} />)}
      <path d={`M ${cs} ${-hw0} Q ${cs + 0.035 * A} 0 ${cs} ${hw0} Q ${cs + band * 0.6} ${hw0 * 1.12} ${cs + band} ${hw1 * 1.04} Q ${cs + band + 0.035 * A} 0 ${cs + band} ${-hw1 * 1.04} Q ${cs + band * 0.6} ${-hw0 * 1.12} ${cs} ${-hw0} Z`} fill={col} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      {knit && Array.from({length: 11}, (_, i) => { const u = -1 + (2 * (i + 0.5)) / 11, bow = 0.034 * A * (1 - u * u); return <g key={i} strokeLinecap="round" fill="none"><path d={`M ${cs + bow + 6} ${u * hw0 * 0.97} L ${cs + band + bow - 8} ${u * hw1}`} stroke={dk} strokeWidth={0.0125 * A} opacity={0.8} /><path d={`M ${cs + bow + 8} ${(u - lit * 0.075) * hw0 * 0.97} L ${cs + band + bow - 10} ${(u - lit * 0.075) * hw1}`} stroke={hi} strokeWidth={0.006 * A} opacity={0.75} /></g>; })}
      {knit && Array.from({length: 150}, (_, i) => { const x = cs + band + 0.07 * A + (i % 25) * 0.085 * A, y = (-0.95 + 0.36 * Math.floor(i / 25)) * hw1 + (i % 2) * 0.18 * hw1; return <path key={`s${i}`} d={`M ${x} ${y - 0.014 * A} l ${0.026 * A} ${0.014 * A} l ${-0.026 * A} ${0.014 * A}`} fill="none" stroke={dk} strokeWidth={4.6} strokeLinecap="round" strokeLinejoin="round" opacity={0.55} />; })}
    </g>
  );
};
/** the blurred dark copy of a drawing: its shadow on what lies below */
const Shadowed: React.FC<{id: string; dx: number; dy: number; blur: number; o: number; children: React.ReactNode}> = ({id, dx, dy, blur, o, children}) => (
  <g><defs><filter id={id} x="-30%" y="-30%" width="160%" height="160%" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0.05  0 0 0 0 0.03  0 0 0 0 0.02  0 0 0 1 0" /><feGaussianBlur stdDeviation={blur} /></filter></defs>
    <g filter={`url(#${id})`} opacity={o} transform={`translate(${N(dx)} ${N(dy)})`}>{children}</g></g>
);

/* ------------------------------------------------------------------------------------------------ the open palm */
/** one finger, base at 0,0, pointing up (the same outline as FaithHand.tsx) */
const fingerPath = (n: number, w: number) => `M ${N(-w * 0.5)} 30 C ${N(-w * 0.5)} ${N(-n * 0.2)}, ${N(-w * 0.54)} ${N(-n * 0.36)}, ${N(-w * 0.54)} ${N(-n * 0.45)} C ${N(-w * 0.54)} ${N(-n * 0.55)}, ${N(-w * 0.47)} ${N(-n * 0.62)}, ${N(-w * 0.47)} ${N(-n * 0.74)} C ${N(-w * 0.46)} ${N(-n * 0.92)}, ${N(-w * 0.28)} ${N(-n)}, 0 ${N(-n)} C ${N(w * 0.28)} ${N(-n)}, ${N(w * 0.46)} ${N(-n * 0.92)}, ${N(w * 0.47)} ${N(-n * 0.74)} C ${N(w * 0.47)} ${N(-n * 0.62)}, ${N(w * 0.54)} ${N(-n * 0.55)}, ${N(w * 0.54)} ${N(-n * 0.45)} C ${N(w * 0.54)} ${N(-n * 0.36)}, ${N(w * 0.5)} ${N(-n * 0.2)}, ${N(w * 0.5)} 30`;
export type PalmProps = {/** the wrist, px */ wrist: Pt; /** the way the fingers point (degrees, -90 = up) */ ang: number; /** hand length, px */ L: number; hand?: 'l' | 'r'; skin?: string; shade?: string; sleeve?: Sleeve; /** degrees the forearm turns at the wrist */ bend?: number; /** 0 flat .. 1 the fingers close a little round what lies in the hand */ curl?: number; /** 0 the fingers spread .. 1 they lie side by side */ close?: number; t?: number; uid: string};
export const PalmHand: React.FC<PalmProps> = ({wrist, ang, L, hand = 'l', skin = READER_SKIN, shade = READER_SHADE, sleeve = KNIT, bend = 0, curl = 0, close = 0, t = 0, uid}) => {
  const k = L / 950, g = hand === 'l' ? 1 : -1, line = mixHex(shade, '#4A1E10', 0.5), hi = mixHex(skin, '#FFF1DC', 0.42), f = `${uid}f`, s = `${uid}s`, life = (i: number) => 0.8 * Math.sin(t * (1.1 + i * 0.23) + i * 2.1);
  const finger = (i: number, x: number, y: number, n0: number, w: number, a: number, thumb = false) => {
    const n = n0 * (1 - (thumb ? 0.05 : 0.13) * curl), d = fingerPath(n, w), J = thumb ? [0.5] : [0.4, 0.69];
    return (
      <g key={i} transform={`translate(${x} ${y}) rotate(${(a + life(i)).toFixed(2)})`}>
        <clipPath id={`${uid}c${i}`}><path d={d} /></clipPath><path d={d} fill={skin} />
        <g clipPath={`url(#${uid}c${i})`}>
          <path d={`M ${w * 0.2} ${-n - 9} C ${w * 0.32} ${-n * 0.7}, ${w * 0.2} ${-n * 0.4}, ${w * 0.26} 40 L ${w} 40 L ${w} ${-n - 9} Z`} fill={shade} opacity={0.62} filter={`url(#${f})`} />
          {/* the soft pads between the joints; the tip turns up toward us */}
          {(thumb ? [0.26, 0.78] : [0.2, 0.55, 0.86]).map((q) => <ellipse key={q} cx={-w * 0.1} cy={-n * q} rx={w * 0.24} ry={n * 0.075 + 8} fill={hi} opacity={0.6} filter={`url(#${s})`} />)}
          <path d={`M ${-w * 0.5} ${-n * 0.95} C ${-w * 0.2} ${-n * 1.04}, ${w * 0.2} ${-n * 1.04}, ${w * 0.5} ${-n * 0.95} L ${w * 0.5} ${-n * 1.1} L ${-w * 0.5} ${-n * 1.1} Z`} fill={shade} opacity={0.35 + 0.4 * curl} filter={`url(#${f})`} />
        </g>
        <path d={d} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
        {J.map((q) => <g key={q} fill="none" stroke={line} strokeLinecap="round"><path d={`M ${N(-w * 0.38)} ${N(-n * q - 5)} Q 0 ${N(-n * q + 7)} ${N(w * 0.36)} ${N(-n * q - 6)}`} strokeWidth={4.6} opacity={0.72} /><path d={`M ${N(-w * 0.26)} ${N(-n * q + 10)} Q 0 ${N(-n * q + 19)} ${N(w * 0.26)} ${N(-n * q + 9)}`} strokeWidth={3.2} opacity={0.5} /></g>)}
      </g>
    );
  };
  const PALM = 'M -108 0 C -112 -50, -134 -96, -176 -158 C -190 -184, -150 -262, -98 -276 C -130 -330, -148 -400, -148 -478 C -110 -514, -60 -524, -40 -514 C -10 -538, 30 -534, 46 -510 C 80 -524, 120 -506, 138 -476 C 176 -474, 206 -446, 208 -410 C 210 -270, 146 -110, 108 0 Z';
  const art = (
    <g transform={`translate(${N(wrist[0])} ${N(wrist[1])}) rotate(${(ang + 90).toFixed(3)}) scale(${(g * k).toFixed(4)} ${k.toFixed(4)})`}>
      <g transform={`translate(0 -6) rotate(${bend})`}><Arm sleeve={sleeve} skin={skin} shade={shade} f={f} /></g>
      {/* the side of the wrist that opens when the hand bends back keeps its skin and its line */}
      {bend !== 0 && (() => { const a = bend * D2, q = Math.sign(bend) * 108, x = q * Math.cos(a), y = q * Math.sin(a) - 6; return <g><path d={`M 0 -30 L ${q} -8 Q ${q * 1.01} ${N(y * 0.45)} ${N(x)} ${N(y + 4)} L 0 30 Z`} fill={skin} /><path d={`M ${q} -6 Q ${q * 1.01} ${N(y * 0.45)} ${N(x)} ${N(y + 3)}`} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" /></g>; })()}
      {finger(4, 166, -414, 306, 84, (13 - 7 * curl) * (1 - 0.75 * close))}{finger(3, 90, -478, 384, 98, (6 - 4 * curl) * (1 - 0.75 * close))}{finger(2, -4, -500, 418, 104, 0)}{finger(1, -98, -474, 374, 100, (-7 + 4 * curl) * (1 - 0.5 * close))}{finger(5, -122, -222, 366, 122, -50 + 12 * curl, true)}
      <clipPath id={`${uid}p`}><path d={PALM} /></clipPath><path d={PALM} fill={skin} />
      <g clipPath={`url(#${uid}p)`}>
        <path d="M 216 -430 C 214 -270, 160 -120, 116 30 L 52 30 C 84 -110, 150 -250, 164 -430 Z" fill={shade} opacity={0.6} filter={`url(#${f})`} />
        {/* the hollow of the hand, the ball of the thumb, the heel, the pads under the fingers */}
        <ellipse cx={34} cy={-292} rx={84} ry={84} fill={shade} opacity={0.42} filter={`url(#${s})`} /><path d="M -40 -330 C 12 -270, 16 -170, -22 -60 L 26 -40 C 60 -160, 50 -280, -10 -350 Z" fill={shade} opacity={0.45} filter={`url(#${f})`} />
        <ellipse cx={-86} cy={-170} rx={50} ry={88} transform="rotate(-22 -86 -170)" fill={hi} opacity={0.62} filter={`url(#${s})`} /><ellipse cx={112} cy={-190} rx={36} ry={90} transform="rotate(16 112 -190)" fill={hi} opacity={0.34} filter={`url(#${s})`} />
        {[[-94, -446], [-2, -462], [88, -442], [158, -392]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx={32} ry={22} fill={hi} opacity={0.55} filter={`url(#${s})`} />)}
      </g>
      <g fill="none" stroke={line} strokeLinecap="round">
        <path d="M -122 -372 C -52 -366, 2 -290, -2 -190 C -4 -130, -22 -84, -36 -50" strokeWidth={6} opacity={0.72} /><path d="M -112 -376 C -40 -374, 52 -336, 116 -262" strokeWidth={5} opacity={0.62} /><path d="M 190 -356 C 130 -392, 50 -400, -34 -458" strokeWidth={5} opacity={0.62} />
        <path d="M -132 -494 Q -98 -480 -64 -492 M -42 -522 Q -2 -508 36 -520 M 56 -500 Q 92 -486 126 -494 M 138 -440 Q 168 -424 194 -428" strokeWidth={4.6} opacity={0.6} /><path d="M -78 -2 Q 0 14 78 -4" strokeWidth={4} opacity={0.5} />
      </g>
      <path d="M -108 -4 C -112 -50, -134 -96, -176 -158 C -180 -167, -181 -176, -179 -186 M -104 -288 C -130 -336, -146 -396, -148 -456 M 209 -420 C 210 -270, 146 -110, 108 -2" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <path d="M -49 -516 L -50 -490 M 44 -510 L 43 -484 M 135 -474 L 132 -448" fill="none" stroke={line} strokeWidth={6} strokeLinecap="round" />
    </g>
  );
  return <g><defs><filter id={f} x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation={7} /></filter><filter id={s} x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation={13} /></filter></defs>{art}</g>;
};

/* ------------------------------------------------------------------------------------------------ a hand that holds a rim */
export const TRAY = {rx: 290, ry: 165, wall: 40} as const;
/** the tray's whole outline: the rim at the back, the wall in front */
const trayShape = `M ${-TRAY.rx} 0 A ${TRAY.rx} ${TRAY.ry} 0 0 1 ${TRAY.rx} 0 C ${TRAY.rx - 6} ${TRAY.ry * 0.6 + TRAY.wall}, ${TRAY.rx * 0.58} ${TRAY.ry + TRAY.wall}, 0 ${TRAY.ry + TRAY.wall} C ${-TRAY.rx * 0.58} ${TRAY.ry + TRAY.wall}, ${-TRAY.rx + 6} ${TRAY.ry * 0.6 + TRAY.wall}, ${-TRAY.rx} 0 Z`;
/** the thumb of RestHand (the same three numbers as in FaithHand.tsx) */
const TH = {A: -56, B: [-128, -236] as Pt, N: 372};
const frameOf = (h: CloseHandProps) => { const a = TH.A * D2, r = h.hand !== 'l', k = h.L / 950, tx = TH.B[0] + (TH.N - 52) * Math.sin(a), ty = TH.B[1] - (TH.N - 52) * Math.cos(a); return `translate(${N(h.tip[0])} ${N(h.tip[1])}) rotate(${(h.ang + 90 - (r ? TH.A : -TH.A)).toFixed(3)}) scale(${((r ? 1 : -1) * k).toFixed(4)} ${k.toFixed(4)}) translate(${N(-tx)} ${N(-ty)})`; };
/** the back of the hand without its fingers (the outline of RestHand up to the knuckles), and the four knuckles, index first */
const BACK: Pt[] = [[-196, -158], [-196, -196], [-150, -250], [-98, -276], [-130, -340], [-150, -462], [-118, -494], [-40, -512], [46, -506], [134, -480], [186, -456], [212, -414], [250, -380], [250, 16], [-250, 16], [-250, -150]];
const KNUCKLE: Pt[] = [[-94, -440], [-6, -462], [86, -440], [158, -400]];
const inPicture = (h: CloseHandProps, [x, y]: Pt): Pt => { const a = TH.A * D2, g = h.hand !== 'l' ? 1 : -1, k = h.L / 950, tx = TH.B[0] + (TH.N - 52) * Math.sin(a), ty = TH.B[1] - (TH.N - 52) * Math.cos(a), b = (h.ang + 90 - g * TH.A) * D2, u = (x - tx) * k * g, v = (y - ty) * k; return [h.tip[0] + u * Math.cos(b) - v * Math.sin(b), h.tip[1] + u * Math.sin(b) + v * Math.cos(b)]; };
/** a finger that bends at its knuckle and goes in under the thing the hand carries */
const Bent: React.FC<{k: number; g: number; from: Pt; to: Pt; w: number; h: CloseHandProps; skin: string; shade: string}> = ({k, g, from, to, w, h, skin, shade}) => {
  const a = inPicture(h, from), up = inPicture(h, [from[0], from[1] - 120]), W = w * k, d = `M ${N(a[0])} ${N(a[1])} Q ${N(up[0])} ${N(up[1])} ${N(to[0])} ${N(to[1])}`;
  return <g fill="none" strokeLinecap="round"><path d={d} stroke={INK} strokeWidth={W + 16 * k} /><path d={d} stroke={skin} strokeWidth={W} /><path d={d} transform={`translate(${N(-g * W * 0.3)} ${N(-W * 0.06)})`} stroke={shade} strokeWidth={W * 0.26} opacity={0.5} /></g>;
};
export const HoldHand: React.FC<{h: CloseHandProps; layer: 'under' | 'thumb'; /** where the tray stands: the thumb's shadow falls on it only */ on?: Pt; /** layer under: where the four fingers end (index first), places the tray covers */ under?: Pt[]}> = ({h, layer, on = [0, 0], under = []}) => {
  const m = frameOf(h), id = `${h.uid}${layer}`, skin = h.skin ?? READER_SKIN, shade = h.shade ?? READER_SHADE;
  if (layer === 'under') return (
    <g><defs><filter id={`${id}f`} x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation={7} /></filter><clipPath id={`${id}c`} clipPathUnits="userSpaceOnUse"><path transform={m} d={`M ${BACK.map((q) => q.join(' ')).join(' L ')} Z`} /></clipPath></defs>
      <g transform={m}><g transform={`translate(0 -6) rotate(${h.bend ?? 0})`}><Arm sleeve={h.sleeve ?? KNIT} skin={skin} shade={shade} f={`${id}f`} /></g></g>
      <path transform={m} d={`M ${BACK.slice(5, 12).map((q) => q.join(' ')).join(' L ')}`} fill="none" stroke={INK} strokeWidth={16} strokeLinejoin="round" />
      {under.map((to, i) => <Bent key={i} k={h.L / 950} g={h.hand === 'l' ? 1 : -1} from={KNUCKLE[i]} to={to} w={[100, 104, 98, 86][i]} h={h} skin={skin} shade={shade} />)}
      <g clipPath={`url(#${id}c)`}><RestHand {...h} uid={id} shadow={false} /></g>
      <path transform={m} d="M -170 -152 C -179 -167, -179 -186, -171 -203" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" /></g>
  );
  // the thumb over the rim, with the root it grows from: over the wall it keeps its own ink, below the tray it melts into the same hand
  const T = `${m} translate(${TH.B[0]} ${TH.B[1]}) rotate(${TH.A})`, w = 62;
  const thumb = <g><clipPath id={`${id}c`} clipPathUnits="userSpaceOnUse"><path transform={T} d={`${fingerPath(TH.N + 4, 125)} L ${w} 150 L ${-w} 150 L ${-w} 20 Z`} /></clipPath><g clipPath={`url(#${id}c)`}><RestHand {...h} uid={id} shadow={false} /></g></g>;
  return <g><clipPath id={`${id}t`} clipPathUnits="userSpaceOnUse"><path transform={`translate(${N(on[0])} ${N(on[1])})`} d={trayShape} /></clipPath><g clipPath={`url(#${id}t)`}><Shadowed id={`${id}sh`} dx={h.L * 0.012} dy={h.L * 0.026} blur={h.L * 0.014} o={0.5}>{thumb}</Shadowed></g>{thumb}<g clipPath={`url(#${id}t)`}><path transform={T} d={`M ${w} -40 L ${w} 150`} stroke={INK} strokeWidth={8} fill="none" /></g></g>;
};

/* ------------------------------------------------------------------------------------------------ what the hands carry */
/** the gift: something wrapped in plain linen, gathered and tied with a red cord. Its foot at 0,0; about 350 px wide and 330 high */
export const Bundle: React.FC<{uid: string}> = ({uid}) => {
  const C = '#EADDBF', D = '#C2AC82', W = '#FFF8E4', body = 'M -146 -22 C -186 -66, -174 -146, -112 -184 C -74 -206, -42 -212, -25 -226 L 25 -226 C 42 -212, 78 -206, 116 -182 C 174 -146, 186 -66, 146 -20 C 104 8, -104 10, -146 -22 Z', tuft = 'M -24 -230 C -62 -256, -92 -288, -72 -314 C -54 -318, -46 -300, -36 -302 C -30 -318, -20 -336, -6 -330 C 2 -322, 4 -308, 12 -306 C 22 -318, 38 -332, 50 -320 C 54 -308, 52 -300, 60 -298 C 74 -304, 88 -298, 84 -282 C 74 -260, 48 -246, 24 -230 Z';
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <defs><filter id={`${uid}f`} x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation={9} /></filter><clipPath id={`${uid}b`}><path d={body} /></clipPath><clipPath id={`${uid}t`}><path d={tuft} /></clipPath></defs>
      <path d={tuft} fill={C} /><g clipPath={`url(#${uid}t)`}><path d="M 10 -226 L 24 -340 L 100 -340 L 90 -240 Z" fill={D} opacity={0.6} filter={`url(#${uid}f)`} /><path d="M -14 -234 C -26 -262, -40 -280, -50 -290 M -2 -236 C -2 -266, -4 -290, -8 -306 M 10 -234 C 20 -262, 30 -284, 36 -298 M 18 -234 C 36 -254, 52 -268, 64 -276" fill="none" stroke={D} strokeWidth={5} /></g><path d={tuft} fill="none" stroke={INK} strokeWidth={5.5} />
      <path d={body} fill={C} />
      <g clipPath={`url(#${uid}b)`}>
        <path d="M 60 -226 C 120 -170, 122 -80, 70 20 L 210 20 L 210 -230 Z" fill={D} opacity={0.62} filter={`url(#${uid}f)`} /><path d="M -170 -26 C -90 6, 90 8, 170 -24 L 170 30 L -170 30 Z" fill={D} opacity={0.75} filter={`url(#${uid}f)`} />
        <path d="M -30 -206 C -92 -176, -128 -130, -132 -76 C -112 -120, -76 -168, -22 -200 Z" fill={W} opacity={0.85} filter={`url(#${uid}f)`} />
        <path d="M -20 -218 C -70 -190, -112 -146, -124 -84 M -12 -216 C -40 -170, -66 -110, -66 -44 M -2 -216 C -8 -160, -6 -120, -14 -76 M 8 -216 C 30 -168, 52 -112, 48 -40 M 18 -218 C 66 -188, 104 -146, 118 -92" fill="none" stroke={D} strokeWidth={6} /><path d="M -84 -52 C -74 -30, -58 -14, -36 -6 M 96 -60 C 90 -36, 76 -18, 54 -8" fill="none" stroke={D} strokeWidth={5} opacity={0.8} />
      </g>
      <path d={body} fill="none" stroke={INK} strokeWidth={6} />
      {/* the cord: two turns, a small bow, two ends */}
      <path d="M -27 -222 Q 0 -211 27 -222 M -26 -233 Q 0 -222 26 -233" fill="none" stroke={INK} strokeWidth={13} /><path d="M -27 -222 Q 0 -211 27 -222 M -26 -233 Q 0 -222 26 -233" fill="none" stroke="#A8402E" strokeWidth={7.5} />
      {['M 4 -222 C -28 -204, -58 -206, -54 -188 C -48 -172, -14 -194, 4 -220', 'M 4 -222 C 36 -206, 66 -210, 64 -192 C 58 -174, 24 -194, 4 -220', 'M 2 -218 C -6 -190, -20 -170, -26 -148', 'M 6 -218 C 14 -192, 26 -176, 30 -152'].map((d) => <g key={d} fill="none"><path d={d} stroke={INK} strokeWidth={12} /><path d={d} stroke="#A8402E" strokeWidth={6.5} /></g>)}
      <ellipse cx={4} cy={-219} rx={9} ry={8} fill="#A8402E" stroke={INK} strokeWidth={3.5} />
    </g>
  );
};

/** a round, flat loaf seen from a little above, scored with a cross-cut, floury on top */
const Loaf: React.FC<{x: number; y: number; r: number; a: number; uid: string; s: number}> = ({x, y, r, a, uid, s}) => (
  <g transform={`translate(${x} ${y}) rotate(${a})`} strokeLinecap="round">
    <path d={`M ${-r} 4 C ${-r} ${r * 0.44}, ${-r * 0.5} ${r * 0.7}, 0 ${r * 0.7} C ${r * 0.5} ${r * 0.7}, ${r} ${r * 0.44}, ${r} 4 Z`} fill="#9A6330" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><ellipse rx={r} ry={r * 0.6} fill="#D19A55" stroke={INK} strokeWidth={5} />
    <clipPath id={`${uid}c`}><ellipse rx={r - 2} ry={r * 0.6 - 2} /></clipPath><g clipPath={`url(#${uid}c)`}><ellipse cx={-r * 0.2} cy={-r * 0.16} rx={r * 0.66} ry={r * 0.32} fill="#F0CD8E" opacity={0.85} filter={`url(#${uid}f)`} /><ellipse cx={r * 0.5} cy={r * 0.36} rx={r * 0.7} ry={r * 0.26} fill="#A56A32" opacity={0.6} filter={`url(#${uid}f)`} />
      {Array.from({length: 9}, (_, i) => <ellipse key={i} cx={(h1(i, s) - 0.5) * r * 1.5} cy={(h1(i, s + 4) - 0.5) * r * 0.8} rx={4 + 5 * h1(i, s + 7)} ry={2.4 + 2.4 * h1(i, s + 7)} fill="#8E5626" opacity={0.6} />)}</g>
    <path d={`M ${-r * 0.42} ${-r * 0.1} Q 0 ${r * 0.02} ${r * 0.44} ${-r * 0.06} M ${-r * 0.08} ${-r * 0.36} Q ${r * 0.06} 0 ${-r * 0.02} ${r * 0.32}`} fill="none" stroke="#7E4A20" strokeWidth={6} opacity={0.75} />
    <defs><filter id={`${uid}f`} x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation={9} /></filter></defs>
  </g>
);
/** a point on the rim, `dx` from the middle, on the near side, `inside` px toward the bread */
export const nearRim = (dx: number, inside = 0): Pt => [dx, TRAY.ry * Math.sqrt(1 - (dx / TRAY.rx) ** 2) - inside];
export const BreadTray: React.FC<{uid: string}> = ({uid}) => {
  const {rx, ry, wall} = TRAY, S = '#C79A5C', K = '#8A6232', H = '#E6C489', wallD = `M ${-rx} 0 C ${-rx + 6} ${ry * 0.6 + wall}, ${-rx * 0.58} ${ry + wall}, 0 ${ry + wall} C ${rx * 0.58} ${ry + wall}, ${rx - 6} ${ry * 0.6 + wall}, ${rx} 0 Z`;
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <defs><filter id={`${uid}f`} x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation={12} /></filter><clipPath id={`${uid}w`}><path d={wallD} /></clipPath><clipPath id={`${uid}i`}><path d={`M ${-rx + 24} 0 A ${rx - 24} ${ry - 20} 0 0 0 ${rx - 24} 0 L ${rx - 24} -400 L ${-rx + 24} -400 Z`} /></clipPath></defs>
      <path d={wallD} fill={S} /><g clipPath={`url(#${uid}w)`}>{[0.35, 0.62, 0.9].map((q) => <path key={q} d={`M ${-rx} ${wall * q} A ${rx} ${ry} 0 0 0 ${rx} ${wall * q}`} fill="none" stroke={K} strokeWidth={4} opacity={0.7} />)}{Array.from({length: 40}, (_, i) => { const a = (Math.PI * (i + 0.5)) / 40, x = rx * Math.cos(a), y = ry * Math.sin(a); return <path key={i} d={`M ${N(x)} ${N(y)} L ${N(x * 0.985)} ${N(y + wall + 6)}`} stroke={K} strokeWidth={5} opacity={0.5} />; })}<path d={`M 60 ${ry + 60} L ${rx + 20} ${ry + 60} L ${rx + 20} -20 L ${rx * 0.72} ${ry * 0.5} Z`} fill={K} opacity={0.5} filter={`url(#${uid}f)`} /></g><path d={wallD} fill="none" stroke={INK} strokeWidth={6} />
      <ellipse rx={rx} ry={ry} fill={S} stroke={INK} strokeWidth={6} /><ellipse rx={rx - 24} ry={ry - 20} fill="#5E3F20" stroke={INK} strokeWidth={4.5} />
      {/* the plaited rim */}
      {Array.from({length: 76}, (_, i) => { const a = (2 * Math.PI * i) / 76, b = a + 0.1; return <path key={i} d={`M ${N((rx - 4) * Math.cos(a))} ${N((ry - 4) * Math.sin(a))} L ${N((rx - 21) * Math.cos(b))} ${N((ry - 17) * Math.sin(b))}`} stroke={i % 2 ? K : H} strokeWidth={5} opacity={0.75} />; })}
      <g clipPath={`url(#${uid}i)`}><Loaf uid={`${uid}1`} s={1} x={-118} y={-52} r={112} a={-7} /><Loaf uid={`${uid}2`} s={2} x={112} y={-58} r={114} a={6} /><Loaf uid={`${uid}3`} s={3} x={-150} y={34} r={104} a={4} /><Loaf uid={`${uid}4`} s={4} x={152} y={31} r={106} a={-5} /><Loaf uid={`${uid}5`} s={5} x={0} y={20} r={126} a={2} /></g>
    </g>
  );
};
export {Shadowed};
