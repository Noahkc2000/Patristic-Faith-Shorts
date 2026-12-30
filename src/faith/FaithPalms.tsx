/* "faith", GROUP D: the DRAWN close hands of shots 15 and 16 (no rig), in the style of FaithHand.tsx, seen by the reader herself (her arms come in from the bottom).
     <PalmHand>  an open hand, palm up: five digits, the palm's own lines, no nails. The drawing is a LEFT hand (thumb on the left); hand="r" mirrors it
     <Gift>      THE GIFT: loaves in a linen cloth knotted in its own corners. `loose` slackens the knot, `open` lets the four corners fall; the loaves lie on the same cloth to the end of shot 16
     <TakeHand>  the back of a hand that takes a loaf: layer "thumb" goes before the loaf, layer "hand" after it, with the same props */
import React from 'react';
import {Loaf2} from './FaithDoor';
import {INK, h1, mixHex, type Pt} from './FaithPaper';
import {READER_KNIT, READER_SHADE, READER_SKIN, type Sleeve} from './FaithHand';
import {useV2} from './FaithV2';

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
export type PalmProps = {/** the wrist, px */ wrist: Pt; /** the way the fingers point (degrees, -90 = up) */ ang: number; /** hand length, px */ L: number; hand?: 'l' | 'r'; skin?: string; shade?: string; sleeve?: Sleeve; /** degrees the forearm turns at the wrist */ bend?: number; /** 0 flat .. 1 the fingers close a little round what lies in the hand */ curl?: number; /** 0 the fingers spread .. 1 they lie side by side */ close?: number; t?: number; uid: string; /** the thumb against the middle finger, degrees (- = away from the hand, + = in over the palm). Default -41 */ thumb?: number; /** 'thumb' = only the thumb, for a second copy in front of what lies in the hand; 'shade' = the same without its root, for the shadow it throws */ layer?: 'all' | 'thumb' | 'shade'};
export const PalmHand: React.FC<PalmProps> = ({wrist, ang, L, hand = 'l', skin = READER_SKIN, shade = READER_SHADE, sleeve = KNIT, bend = 0, curl = 0, close = 0, t = 0, uid: uid0, thumb: ta, layer = 'all'}) => {
  const v2 = useV2();
  const uid = layer === 'thumb' ? `${uid0}T` : layer === 'shade' ? `${uid0}S` : uid0, thumbEl = (): React.ReactNode => finger(5, -122, -222, 350, 122, ta ?? -41 + 9 * curl, true);
  const k = L / 950, g = hand === 'l' ? 1 : -1, line = mixHex(shade, '#4A1E10', 0.5), hi = mixHex(skin, '#FFF1DC', 0.42), f = `${uid}f`, s = `${uid}s`, life = (i: number) => 0.8 * Math.sin(t * (1.1 + i * 0.23) + i * 2.1);
  const finger = (i: number, x: number, y: number, n0: number, w: number, a: number, thumb = false) => {
    const n = n0 * (1 - (thumb ? 0.05 : 0.27) * curl), d = fingerPath(n, w), J = thumb ? [0.5] : [0.4, 0.69];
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
  // version 2 (2026-12-29): the skin of the palm ends at the SAME curve as its ink line at the ball of the thumb (the first cut's fill bulged past the line there)
  const palmV2 = (() => { const ar = (ta ?? -41 + 9 * curl) * D2, cs = Math.cos(ar), sn = Math.sin(ar), P: Pt = [-122 - 61 * cs - 2 * sn, -222 - 61 * sn + 2 * cs], c2: Pt = [P[0] - 62 * sn, P[1] + 62 * cs]; return `M -108 0 C -112 -50, ${N(c2[0])} ${N(c2[1])}, ${N(P[0])} ${N(P[1])} L -98 -276 C -130 -330,`; })();
  const PALM = (v2 ? palmV2 : 'M -108 0 C -112 -50, -134 -96, -176 -158 C -190 -184, -150 -262, -98 -276 C -130 -330,') + ' -148 -400, -148 -478 C -110 -514, -60 -524, -40 -514 C -10 -538, 30 -534, 46 -510 C 80 -524, 120 -506, 138 -476 C 176 -474, 206 -446, 208 -410 C 210 -270, 146 -110, 108 0 Z';
  const art = (
    <g transform={`translate(${N(wrist[0])} ${N(wrist[1])}) rotate(${(ang + 90).toFixed(3)}) scale(${(g * k).toFixed(4)} ${k.toFixed(4)})`}>
      <g transform={`translate(0 -6) rotate(${bend})`}><Arm sleeve={sleeve} skin={skin} shade={shade} f={f} /></g>
      {/* the side of the wrist that opens when the hand bends back keeps its skin and its line */}
      {bend !== 0 && (() => { const a = bend * D2, q = Math.sign(bend) * 108, x = q * Math.cos(a), y = q * Math.sin(a) - 6; return <g><path d={`M 0 -30 L ${q} -8 Q ${q * 1.01} ${N(y * 0.45)} ${N(x)} ${N(y + 4)} L 0 30 Z`} fill={skin} /><path d={`M ${q} -6 Q ${q * 1.01} ${N(y * 0.45)} ${N(x)} ${N(y + 3)}`} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" /></g>; })()}
      {finger(4, 166, -414, 306, 84, (13 - 7 * curl) * (1 - 0.75 * close))}{finger(3, 90, -478, 384, 98, (6 - 4 * curl) * (1 - 0.75 * close))}{finger(2, -4, -500, 418, 104, 0)}{finger(1, -98, -474, 374, 100, (-7 + 4 * curl) * (1 - 0.5 * close))}{thumbEl()}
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
      {v2 ? (() => { // version 2: the ball's line runs INTO the thumb's outer edge (the first cut left a small hook where the two missed each other)
        const ar = (ta ?? -41 + 9 * curl) * D2, cs = Math.cos(ar), sn = Math.sin(ar), on = (x: number, y: number): Pt => [-122 + x * cs - y * sn, -222 + x * sn + y * cs], P = on(-61, 2), Q = on(-63, -64), c2: Pt = [P[0] - 62 * sn, P[1] + 62 * cs];
        return <path d={`M -108 -4 C -112 -50, ${N(c2[0])} ${N(c2[1])}, ${N(P[0])} ${N(P[1])} L ${N(Q[0])} ${N(Q[1])} M -104 -288 C -130 -336, -146 -396, -148 -456 M 209 -420 C 210 -270, 146 -110, 108 -2`} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />;
      })() : <path d="M -108 -4 C -112 -50, -134 -96, -176 -158 C -180 -167, -181 -176, -179 -186 M -104 -288 C -130 -336, -146 -396, -148 -456 M 209 -420 C 210 -270, 146 -110, 108 -2" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />}
      <path d="M -49 -516 L -50 -490 M 44 -510 L 43 -484 M 135 -474 L 132 -448" fill="none" stroke={line} strokeWidth={6} strokeLinecap="round" />
    </g>
  );
  const front = <g transform={`translate(${N(wrist[0])} ${N(wrist[1])}) rotate(${(ang + 90).toFixed(3)}) scale(${(g * k).toFixed(4)} ${k.toFixed(4)})`}>
    {/* its root melts into the ball of the thumb that is drawn under it */}
    <defs><linearGradient id={`${uid}mg`} gradientUnits="userSpaceOnUse" x1={0} y1={layer === 'shade' ? -70 : 30} x2={0} y2={layer === 'shade' ? -150 : mix(4, -34, c1(((ta ?? -41) + 37) / 46))}><stop offset="0" stopColor="#000" /><stop offset="1" stopColor="#fff" /></linearGradient><mask id={`${uid}m`} maskUnits="userSpaceOnUse" x={-700} y={-900} width={1200} height={1100}><rect x={-600} y={-700} width={1200} height={740} fill={`url(#${uid}mg)`} transform={`translate(-122 -222) rotate(${ta ?? -41 + 9 * curl})`} /></mask></defs>{/* the web of the left thumb lies over the edge of the cloth, and its line runs down to that edge */}
    {layer === 'thumb' && hand === 'l' && <g transform={`translate(-122 -222) rotate(${ta ?? -41 + 9 * curl})`} fill="none" strokeLinecap="round" opacity={1 - c1(((ta ?? -41) + 31) / 10)}><path d="M -26 -8 L 33 21" stroke={skin} strokeWidth={30} /><path d={v2 ? 'M 61 -6 Q 60 14 50 27' : 'M 61 -6 Q 60 24 34 45'} stroke={INK} strokeWidth={8} /></g>}<g mask={`url(#${uid}m)`}>{thumbEl()}</g></g>;
  return <g><defs><filter id={f} x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation={7} /></filter><filter id={s} x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation={13} /></filter></defs>{layer === 'all' ? art : front}</g>;
};

/* ------------------------------------------------------------------------------------------------ a hand that takes a loaf */
export type TakeProps = {/** the middle of the loaf it takes, px */ at: Pt; /** the way the fingers point (degrees: 0 right, 180 left) */ ang: number; /** hand length, px */ L: number; /** the person's right or left hand */ hand: 'r' | 'l'; skin: string; shade: string; sleeve: Sleeve; /** 0 open, a finger's breadth clear of the loaf .. 1 closed on it */ grip: number; /** an old hand: a few lines more */ old?: boolean; t?: number; uid: string};
/** Seen from above: the back of the hand, four fingers bent over the top of the loaf, the thumb along its near side. Drawn as a RIGHT hand (thumb on the left, fingers up); hand="l" mirrors it */
export const TakeHand: React.FC<TakeProps & {layer: 'thumb' | 'hand'}> = ({at, ang, L, hand, skin, shade, sleeve, grip, old, t = 0, uid, layer}) => {
  const k = L / 950, big = L > 260, g = hand === 'r' ? 1 : -1, id = `${uid}${layer}`, line = mixHex(shade, '#3A160C', 0.5), hi = mixHex(skin, '#FFF1DC', 0.4), nail = mixHex(skin, '#FFD9CC', 0.5), o = 1 - grip, lf = (i: number) => 0.6 * Math.sin(t * (1.2 + i * 0.21) + i * 2);
  const m = `translate(${N(at[0])} ${N(at[1])}) rotate(${(ang + 90).toFixed(2)}) scale(${(g * k).toFixed(4)} ${k.toFixed(4)}) translate(${big ? 58 : 26} ${N((big ? 668 : 724) + 70 * o)})`;
  const digit = (i: number, x: number, y: number, n: number, w: number, a: number, thumb = false) => { const d = fingerPath(n, w), kn = thumb ? [0.46] : [0.36, 0.66], nh = w * 0.62; return (
    <g key={i} transform={`translate(${x} ${y}) rotate(${(a + lf(i)).toFixed(2)})`}>
      <clipPath id={`${id}c${i}`}><path d={d} /></clipPath><path d={d} fill={skin} />
      <g clipPath={`url(#${id}c${i})`}>
        <path d={`M ${w * 0.16} ${-n - 9} C ${w * 0.3} ${-n * 0.7}, ${w * 0.18} ${-n * 0.4}, ${w * 0.24} 40 L ${w} 40 L ${w} ${-n - 9} Z`} fill={shade} opacity={0.72} filter={`url(#${id}f)`} />
        {/* the finger bends at its middle joint: light on the joint, the last part turns down over the loaf */}
        <ellipse cx={-w * 0.06} cy={-n * kn[kn.length - 1] + 12} rx={w * 0.3} ry={n * 0.1} fill={hi} opacity={0.6} filter={`url(#${id}f)`} /><path d={`M ${-w} ${-n * 0.72} L ${w} ${-n * 0.72} L ${w} ${-n - 12} L ${-w} ${-n - 12} Z`} fill={shade} opacity={0.34} filter={`url(#${id}f)`} />
      </g>
      <path d={d} fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <path d={`M ${N(-w * 0.27)} ${N(-n + nh * 1.12)} C ${N(-w * 0.31)} ${N(-n + nh * 0.42)}, ${N(-w * 0.2)} ${N(-n + nh * 0.2)}, 0 ${N(-n + nh * 0.18)} C ${N(w * 0.2)} ${N(-n + nh * 0.2)}, ${N(w * 0.31)} ${N(-n + nh * 0.42)}, ${N(w * 0.27)} ${N(-n + nh * 1.12)} Q 0 ${N(-n + nh * 1.3)} ${N(-w * 0.27)} ${N(-n + nh * 1.12)} Z`} fill={nail} stroke={line} strokeWidth={4} />
      {kn.map((q) => <path key={q} d={`M ${N(-w * 0.3)} ${N(-n * q - 5)} Q 0 ${N(-n * q - 13)} ${N(w * 0.28)} ${N(-n * q - 6)} M ${N(-w * 0.32)} ${N(-n * q + 7)} Q 0 ${N(-n * q + 2)} ${N(w * 0.3)} ${N(-n * q + 6)}`} fill="none" stroke={line} strokeWidth={old ? 5 : 4} strokeLinecap="round" opacity={0.6} />)}
    </g>); };
  const BACK = 'M -108 20 C -112 -44, -130 -96, -156 -158 C -172 -196, -146 -262, -118 -290 C -132 -340, -148 -400, -148 -478 C -110 -520, -60 -530, -40 -520 C -10 -545, 30 -540, 46 -516 C 80 -530, 120 -512, 138 -482 C 176 -480, 206 -450, 208 -410 C 204 -260, 134 -120, 108 20 Z', defs = <defs><filter id={`${id}f`} x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation={8} /></filter><filter id={`${id}s`} x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation={14} /></filter></defs>;
  if (layer === 'thumb') return <g>{defs}<g transform={m}>{digit(5, -122, -232, 366, 136, (big ? -29 : -31) - 14 * o, true)}</g></g>;
  return (
    <g>{defs}<g transform={m}>
      <g transform="translate(0 -6)"><Arm sleeve={sleeve} skin={skin} shade={shade} f={`${id}f`} /></g>
      {digit(4, 160, -424, 262 + 30 * o, 86, 7 + 9 * o)}{digit(3, 90, -486, 330 + 34 * o, 99, 3 + 5 * o)}{digit(2, -4, -508, 356 + 36 * o, 105, -1)}{digit(1, -98, -480, 322 + 32 * o, 101, -5 - 6 * o)}
      <clipPath id={`${id}p`}><path d={BACK} /></clipPath><path d={BACK} fill={skin} />
      <g clipPath={`url(#${id}p)`}>
        <path d="M 212 -430 C 204 -260, 134 -120, 108 30 L 44 30 C 60 -120, 130 -250, 150 -430 Z" fill={shade} opacity={0.66} filter={`url(#${id}f)`} />
        {[[-98, -470, 40], [-2, -496, 42], [92, -474, 38], [164, -412, 32]].map(([x, y, r], i) => <g key={i}><ellipse cx={x + 8} cy={y + 26} rx={r} ry={r * 0.72} fill={shade} opacity={0.5} filter={`url(#${id}s)`} /><ellipse cx={x - 4} cy={y} rx={r * 0.62} ry={r * 0.46} fill={hi} opacity={0.6} filter={`url(#${id}s)`} /></g>)}
        <path d="M -84 -410 C -66 -310, -46 -230, -30 -150 M 0 -430 C 2 -330, 0 -240, 2 -150 M 82 -410 C 66 -310, 48 -230, 34 -150" fill="none" stroke={old ? line : shade} strokeWidth={old ? 9 : 11} strokeLinecap="round" opacity={old ? 0.42 : 0.4} filter={`url(#${id}f)`} />
        {/* the web between the index finger and the thumb goes down to the thumb, under the loaf */}
        <path d="M -190 -150 C -150 -190, -140 -260, -120 -330 L -200 -330 Z" fill={shade} opacity={0.5} filter={`url(#${id}f)`} />
      </g>
      <path d="M -108 20 C -112 -44, -130 -96, -152 -148 M -126 -304 C -138 -350, -147 -400, -148 -458 M 210 -424 C 206 -260, 134 -120, 108 20" fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <path d="M -49 -520 L -50 -488 M 44 -514 L 43 -482 M 135 -478 L 132 -448" fill="none" stroke={line} strokeWidth={6} strokeLinecap="round" />
    </g></g>
  );
};

/* ------------------------------------------------------------------------------------------------ THE GIFT: loaves in a tied cloth */
const mix = (a: number, b: number, u: number) => a + (b - a) * u, c1 = (v: number) => Math.max(0, Math.min(1, v));
/** the loaves on the cloth, back to front: the two in front lie free, so a hand can take them. `r`: half width. The middle of the pile is 0,0 */
export const LOAVES: {x: number; y: number; r: number; a: number}[] = [{x: -86, y: -72, r: 110, a: -4}, {x: 92, y: -76, r: 111, a: 5}, {x: 4, y: -18, r: 120, a: 1}, {x: -124, y: 42, r: 113, a: 3}, {x: 128, y: 40, r: 114, a: -4}];
/** the same flat round bread as in the door shots (FaithDoor.Loaf2) */
export const OneLoaf: React.FC<{i: number; uid: string}> = ({i}) => <Loaf2 x={0} y={0} r={LOAVES[i].r} rot={LOAVES[i].a} flat={1.14} />;
/** one corner of the cloth, tied up (first list) and lying open (second list): base, two handles, TIP, two handles, base; then how far its foot bows down */
type Corner = {shut: number[]; out: number[]; /** how the tip swings on its way */ arc: Pt; at: [number, number]};
const CORNERS: Record<'back' | 'left' | 'right' | 'front', Corner> = {
  back: {shut: [-150, 20, -190, -90, -60, -150, 14, -196, 70, -150, 190, -90, 150, 20], out: [-214, -40, -176, -134, -74, -196, 20, -236, 96, -192, 178, -132, 216, -44], arc: [0, 10], at: [0.1, 0.85]},
  left: {shut: [-140, -112, -150, -128, -166, -134, -178, -124, -110, -110, -90, -10, -196, 66], out: [-160, -118, -222, -98, -270, -36, -304, 46, -272, 78, -232, 106, -176, 116], arc: [-40, -60], at: [0.12, 0.88]},
  right: {shut: [196, 66, 96, -10, 112, -108, 180, -130, 168, -136, 152, -128, 142, -112], out: [178, 116, 236, 104, 276, 72, 306, 36, 268, -44, 222, -100, 160, -120], arc: [44, -54], at: [0.2, 1]},
  front: {shut: [-188, 66, -214, -60, -96, -124, -2, -146, 96, -124, 214, -60, 188, 66], out: [-226, 44, -172, 134, -84, 204, -16, 238, 62, 206, 170, 134, 226, 42], arc: [10, 30], at: [0, 0.74]},
};
const settle = (u: number) => { const v = c1(u); return v < 0.72 ? 1.04 * Math.pow(Math.sin((Math.PI / 2) * (v / 0.72)), 1.7) : 1 + 0.04 * Math.pow(1 - (v - 0.72) / 0.28, 2); };
const cornerAt = (c: Corner, open: number) => { const u = settle((open - c.at[0]) / (c.at[1] - c.at[0])), q = c.shut.map((v, i) => mix(v, c.out[i], u) + (i === 6 ? c.arc[0] : i === 7 ? c.arc[1] : i === 4 || i === 8 ? c.arc[0] * 0.6 : i === 5 || i === 9 ? c.arc[1] * 0.6 : 0) * Math.sin(Math.PI * c1(u))); return {u, q}; };
/** the gift: something wrapped in plain linen, the cloth knotted in its own two corners (no cord). Its foot at 0,0; about 350 px wide and 270 high */
const Bundle: React.FC<{uid: string; /** 0 tied .. 1 the knot has given way */ loose?: number}> = ({uid, loose = 0}) => {
  const C = '#EADDBF', D = '#C2AC82', W = '#FFF8E4', l = (a: number, b2: number) => N(mix(a, b2, loose)), y0 = mix(0, 12, loose);
  const body = 'M -150 -20 C -190 -52, -184 -112, -134 -140 C -98 -160, -60 -154, -30 -168 L 30 -168 C 62 -156, 100 -160, 136 -138 C 186 -108, 190 -52, 150 -18 C 104 10, -104 12, -150 -20 Z';
  // the two ends of the knot, and the two short corners tucked in behind it
  const eL = `M -10 -186 C ${l(-34, -46)} ${l(-226, -204)}, ${l(-84, -112)} ${l(-262, -214)}, ${l(-124, -164)} ${l(-250, -186)} C ${l(-128, -158)} ${l(-222, -160)}, ${l(-88, -104)} ${l(-182, -150)}, -8 -164 Z`, eR = `M 10 -186 C ${l(30, 44)} ${l(-232, -206)}, ${l(76, 108)} ${l(-272, -218)}, ${l(116, 160)} ${l(-264, -194)} C ${l(126, 160)} ${l(-236, -166)}, ${l(90, 104)} ${l(-190, -152)}, 8 -164 Z`, back = `M -30 -170 C -44 -204, -40 -226, ${l(-22, -30)} ${l(-240, -214)} C -6 -222, 4 -210, 8 -204 C 18 -218, 30 -228, ${l(42, 50)} ${l(-230, -208)} C 48 -208, 42 -188, 30 -168 Z`;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <defs><filter id={`${uid}f`} x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation={9} /></filter><clipPath id={`${uid}b`}><path d={body} /></clipPath></defs>
      <path d={back} fill={mixHex(C, D, 0.55)} stroke={INK} strokeWidth={5} />
      <path d={body} fill={C} />
      <g clipPath={`url(#${uid}b)`}>
        <path d="M 60 -226 C 126 -160, 126 -80, 74 20 L 210 20 L 210 -230 Z" fill={D} opacity={0.62} filter={`url(#${uid}f)`} /><path d="M -176 -30 C -90 2, 90 4, 176 -28 L 176 30 L -176 30 Z" fill={D} opacity={0.8} filter={`url(#${uid}f)`} />
        <path d="M -30 -150 C -96 -138, -140 -112, -146 -64 C -120 -98, -76 -128, -18 -146 Z" fill={W} opacity={0.85} filter={`url(#${uid}f)`} />
        {/* folds that run from the knot over what is inside; the round things in it press through */}
        <path d="M -20 -160 C -76 -146, -128 -114, -150 -70 M -14 -156 C -52 -128, -88 -90, -96 -34 M -4 -154 C -18 -118, -30 -80, -30 -26 M 8 -154 C 28 -120, 46 -80, 46 -28 M 18 -158 C 66 -132, 98 -92, 108 -40 M 24 -160 C 84 -146, 134 -116, 154 -76" fill="none" stroke={D} strokeWidth={6} />
        <path d="M -128 -44 Q -74 -10 -16 -26 M 6 -24 Q 68 -8 126 -42" fill="none" stroke={D} strokeWidth={5} opacity={0.8} />
      </g>
      <path d={body} fill="none" stroke={INK} strokeWidth={6} />
      <path d={eL} fill={C} stroke={INK} strokeWidth={5.5} /><path d={eR} fill={mixHex(C, D, 0.25)} stroke={INK} strokeWidth={5.5} />
      <path d={`M -16 -178 C ${l(-48, -58)} ${l(-206, -184)}, ${l(-82, -108)} ${l(-230, -194)}, ${l(-108, -144)} ${l(-236, -182)} M 16 -178 C ${l(42, 56)} ${l(-208, -186)}, ${l(76, 104)} ${l(-238, -198)}, ${l(102, 140)} ${l(-248, -188)}`} fill="none" stroke={D} strokeWidth={5} />
      {/* the knot itself: one end wound once round the other */}
      <g transform={`translate(0 ${N(y0)}) translate(0 -174) scale(${N(1)} ${(1 - 0.35 * loose).toFixed(3)}) translate(0 174)`}><path d="M -30 -182 C -30 -200, -14 -204, 2 -203 C 22 -203, 33 -194, 32 -178 C 32 -158, 18 -148, -2 -149 C -22 -150, -31 -162, -30 -182 Z" fill={C} stroke={INK} strokeWidth={5.5} /><path d="M -20 -190 C -6 -176, 8 -164, 24 -160 M -6 -196 C 6 -186, 16 -178, 28 -176" fill="none" stroke={D} strokeWidth={4.5} /></g>
    </g>
  );
};

/** THE GIFT, the middle of its loaves at 0,0. `loose` 0..1: the knot gives way; `open` 0..1: the four corners of the cloth fall. `gone`: loaves that a hand has taken (the shot draws them) */
export const Gift: React.FC<{uid: string; loose?: number; open?: number; gone?: boolean[]; t?: number}> = ({uid, loose = 0, open = 0, gone = [], t = 0}) => {
  const C = '#EADDBF', D = '#C2AC82', W = '#FFF8E4', f = `${uid}f`;
  const tied = <g transform="translate(0 96) scale(1.14)" ><Bundle uid={`${uid}B`} loose={loose} /></g>;
  if (open <= 0) return tied;
  const spread = mix(0.5, 1, settle((open - 0.08) / 0.8)), part = (key: keyof typeof CORNERS, ink?: 'under' | 'none') => {
    const {u, q} = cornerAt(CORNERS[key], open), P = (i: number) => `${N(q[i])} ${N(q[i + 1])}`, foot = key === 'front' ? 58 * (1 - u) : key === 'back' ? 60 : 0, d = `M ${P(0)} C ${P(2)}, ${P(4)}, ${P(6)} C ${P(8)}, ${P(10)}, ${P(12)} ${foot ? `Q ${N((q[0] + q[12]) / 2)} ${N((q[1] + q[13]) / 2 + foot)} ${P(0)}` : ''} Z`, bx = (q[0] + q[12]) / 2, by = (q[1] + q[13]) / 2, id = `${uid}${key}`;
    // folds run from the foot to the tip; a hem runs along the two free edges
    const fold = (s: number, a: number, b: number) => { const x0 = mix(bx, s < 0 ? q[0] : q[12], Math.abs(s)), y0 = mix(by, s < 0 ? q[1] : q[13], Math.abs(s)); return `M ${N(mix(x0, q[6], a))} ${N(mix(y0, q[7], a))} Q ${N(mix(x0, q[6], (a + b) / 2) + s * 16)} ${N(mix(y0, q[7], (a + b) / 2))} ${N(mix(x0, q[6], b))} ${N(mix(y0, q[7], b))}`; };
    const hem = (h: number) => { const v = (i: number, ax: number) => mix(q[i + ax], ax ? by : bx, h); return `M ${N(v(0, 0))} ${N(v(0, 1))} C ${N(v(2, 0))} ${N(v(2, 1))}, ${N(v(4, 0))} ${N(v(4, 1))}, ${N(v(6, 0))} ${N(v(6, 1))} C ${N(v(8, 0))} ${N(v(8, 1))}, ${N(v(10, 0))} ${N(v(10, 1))}, ${N(v(12, 0))} ${N(v(12, 1))}`; };
    if (ink === 'under') return <path key={`${key}u`} d={d} fill="none" stroke={INK} strokeWidth={12} strokeLinejoin="round" />;
    return <g key={key} strokeLinejoin="round" strokeLinecap="round"><clipPath id={id}><path d={d} /></clipPath><path d={d} fill={C} />
      <g clipPath={`url(#${id})`}><path d={`M ${N(bx)} ${N(by)} L ${N(q[6])} ${N(q[7])} L ${N(q[8] + 60)} ${N(q[9])} L ${N(q[12] + 60)} ${N(q[13] + 30)} Z`} fill={D} opacity={0.5} filter={`url(#${f})`} />{key !== 'front' || u > 0.5 ? null : <path d="M -170 -30 C -160 -110, -110 -160, -50 -180 C -90 -120, -120 -60, -124 10 Z" fill={W} opacity={0.8} filter={`url(#${f})`} />}
        <path d={`${fold(-0.6, 0.1, 0.72)} ${fold(-0.2, 0.3, 0.84)} ${fold(0.24, 0.24, 0.9)} ${fold(0.66, 0.08, 0.7)}`} fill="none" stroke={D} strokeWidth={6} opacity={0.9} /><path d={hem(0.11)} fill="none" stroke={mixHex(D, '#6A4A24', 0.3)} strokeWidth={3.4} strokeDasharray="10 7" /></g>
      {ink !== 'none' && <path d={d} fill="none" stroke={INK} strokeWidth={6} />}</g>; };
  const up = (key: keyof typeof CORNERS) => { const {q} = cornerAt(CORNERS[key], open); return key === 'front' ? q[7] < (q[1] + q[13]) / 2 : key === 'left' ? q[6] > (q[0] + q[12]) / 2 : key === 'right' ? q[6] < (q[0] + q[12]) / 2 : false; };
  const down = (['back', 'left', 'right', 'front'] as const).filter((k) => !up(k));
  return (
    <g>
      <defs><filter id={f} x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation={11} /></filter></defs>
      {/* one piece of cloth: the ink only round its outer edge, no line where two corners meet */}
      {down.map((k) => part(k, 'under'))}{down.map((k) => part(k, 'none'))}
      {/* the cloth under the loaves, and the loaves' shadow on it */}
      <path d={`M ${N(-218 * spread)} -34 C ${N(-200 * spread)} -150, ${N(200 * spread)} -150, ${N(220 * spread)} -36 C ${N(238 * spread)} 60, ${N(150 * spread)} 128, 0 130 C ${N(-150 * spread)} 128, ${N(-236 * spread)} 60, ${N(-218 * spread)} -34 Z`} fill={C} transform="scale(0.93)" filter={`url(#${f})`} /><ellipse cx={8} cy={26} rx={238 * spread} ry={108} fill="#6A4A24" opacity={0.55} filter={`url(#${f})`} />
      {LOAVES.map((l, i) => gone[i] ? null : <g key={i} transform={`translate(${N(l.x * spread)} ${N(l.y * spread)})`}><OneLoaf i={i} uid={uid} /></g>)}
      {up('left') && part('left')}{up('right') && part('right')}{up('front') && part('front')}
      {open < 0.05 && tied}
      {/* warm from the oven */}
      <g fill="none" stroke="#FFF1D2" strokeWidth={13} strokeLinecap="round" opacity={0.3 * c1((open - 0.8) / 0.2) * (gone.some(Boolean) ? 0.6 : 1)} filter={`url(#${f})`}>{[-96, 8, 112].map((x, i) => { const w = (k: number) => 16 * Math.sin(t * 1.9 + i * 2 + k), y = -132 - 10 * i; return <path key={x} d={`M ${N(x + w(0) * 0.4)} ${y} C ${N(x + w(1))} ${y - 36}, ${N(x - w(2))} ${y - 66}, ${N(x + w(3))} ${y - 104}`} />; })}</g>
    </g>
  );
};
export {Shadowed};
