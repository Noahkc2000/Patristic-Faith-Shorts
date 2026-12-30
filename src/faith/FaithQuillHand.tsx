/* LUTHER'S RIGHT HAND WITH THE QUILL, close (shots 10, 11 and 25), DRAWN for this size like the hands of FaithHand.tsx: the writer's grip seen from the
   left and above. The first finger lies over the shaft, the thumb presses it from our side, the middle finger carries it from below, the last two are
   curled and rest on the paper; behind them the back of the hand, the wrist, the shirt edge and the dark doublet cuff.
   Everything is placed by the NIB. `lag` = where the hand itself is, seen from the nib: while he writes, the fingertips and the pen follow every stroke and
   the back of the hand follows late and less, as in life. Hand units: a finger is about 100 wide; `k` = px per unit. Pure functions of the props. */
import React from 'react';
import {WoolFibres} from './FaithHand';
import {useV2} from './FaithV2';
import {INK, INK_WET, h1, lerp, mixHex, type Pt} from './FaithPaper';

export const LUTHER_SKIN = '#E2B38C', LUTHER_SHADE = '#C08F68', DOUBLET = '#4A4644';
type P3 = [number, number, number]; // x, y, half width
const f1 = (v: number) => v.toFixed(1);
const cr = (a: number, b: number, c: number, d: number, u: number) => 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u);
type Samp = {x: number; y: number; w: number; nx: number; ny: number; a: number};
/** the middle line of a digit through its joints, sampled */
const spine = (j: P3[]): Samp[] => {
  const n = 14, q: Samp[] = [];
  for (let i = 0; i < j.length - 1; i++) { const a = j[Math.max(0, i - 1)], b = j[i], c = j[i + 1], d = j[Math.min(j.length - 1, i + 2)]; for (let u = i ? 1 : 0; u <= n; u++) { const v = u / n; q.push({x: cr(a[0], b[0], c[0], d[0], v), y: cr(a[1], b[1], c[1], d[1], v), w: cr(a[2], b[2], c[2], d[2], v), nx: 0, ny: 0, a: 0}); } }
  q.forEach((p, i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(q.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1; p.a = Math.atan2(b.y - a.y, b.x - a.x); p.nx = -(b.y - a.y) / l; p.ny = (b.x - a.x) / l; });
  return q;
};
/** the outline: up one side, round the tip, down the other (open at the base) */
const outline = (q: Samp[]) => {
  const e = q[q.length - 1], A = q.map((p) => `${f1(p.x + p.nx * p.w)} ${f1(p.y + p.ny * p.w)}`), B = q.map((p) => `${f1(p.x - p.nx * p.w)} ${f1(p.y - p.ny * p.w)}`), T: string[] = [];
  for (let i = 1; i < 12; i++) { const b = e.a + Math.PI / 2 - (Math.PI * i) / 12, r = e.w * (1 + 0.1 * Math.sin((Math.PI * i) / 12)); T.push(`${f1(e.x + Math.cos(b) * r)} ${f1(e.y + Math.sin(b) * r)}`); }
  return `M ${A.join(' L ')} L ${T.join(' L ')} L ${B.reverse().join(' L ')}`;
};
const band = (q: Samp[], from: number, to: number) => `M ${q.map((p) => `${f1(p.x + p.nx * p.w * from)} ${f1(p.y + p.ny * p.w * from)}`).join(' L ')} L ${q.slice().reverse().map((p) => `${f1(p.x + p.nx * p.w * to)} ${f1(p.y + p.ny * p.w * to)}`).join(' L ')} Z`;
type Tone = {skin: string; shade: string; line: string; hi: string; nail: string};
const toneOf = (skin: string, shade: string): Tone => ({skin, shade, line: mixHex(shade, '#4A1E10', 0.52), hi: mixHex(skin, '#FFF1DC', 0.42), nail: mixHex(skin, '#FFD9CC', 0.52)});
/** ONE DIGIT as one soft piece of skin: no joint lines, a shadow side (`dark` 1 or -1), a light side, creases at the joints named in `folds` */
const Digit: React.FC<{id: string; j: P3[]; c: Tone; dark: 1 | -1; folds?: number[]; deep?: number; nail?: {u: number; off: number; w: number; h: number}}> = ({id, j, c, dark, folds = [], deep = 0.62, nail}) => {
  const q = spine(j), d = outline(q), n = q.length - 1;
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <clipPath id={id}><path d={`${d} Z`} /></clipPath>
      <path d={`${d} Z`} fill={c.skin} />
      <g clipPath={`url(#${id})`}>
        <path d={band(q, dark * 0.22, dark * 1.3)} fill={c.shade} opacity={deep} filter="url(#qhF)" />
        <path d={`M ${q.slice(Math.floor(n * 0.2), Math.floor(n * 0.9)).map((p) => `${f1(p.x - dark * p.nx * p.w * 0.5)} ${f1(p.y - dark * p.ny * p.w * 0.5)}`).join(' L ')}`} fill="none" stroke={c.hi} strokeWidth={15} opacity={0.5} filter="url(#qhF)" />
      </g>
      {folds.map((u, i) => { const p = q[Math.round(u * n)], s = (k: number, a: number, b: number) => { const ox = Math.cos(p.a) * k, oy = Math.sin(p.a) * k; return `M ${f1(p.x + ox + p.nx * p.w * a)} ${f1(p.y + oy + p.ny * p.w * a)} Q ${f1(p.x + ox * 1.6)} ${f1(p.y + oy * 1.6)} ${f1(p.x + ox + p.nx * p.w * b)} ${f1(p.y + oy + p.ny * p.w * b)}`; }; return <path key={i} d={`${s(-11, -0.5, 0.42)} ${s(3, -0.62, 0.56)} ${s(15, -0.44, 0.4)}`} fill="none" stroke={c.line} strokeWidth={4.2} opacity={0.5} />; })}
      <path d={d} fill="none" stroke={INK} strokeWidth={8.5} />
      {nail && (() => { const p = q[Math.round(nail.u * n)], w = nail.w, h = nail.h; return (
        <g transform={`translate(${f1(p.x + p.nx * p.w * nail.off)} ${f1(p.y + p.ny * p.w * nail.off)}) rotate(${f1((p.a * 180) / Math.PI + 90)})`}>
          <path d={`M ${f1(-w * 0.5)} ${f1(h * 0.04)} C ${f1(-w * 0.48)} ${f1(h * 0.2)}, ${f1(w * 0.48)} ${f1(h * 0.2)}, ${f1(w * 0.5)} ${f1(h * 0.04)}`} fill="none" stroke={c.shade} strokeWidth={w * 0.14} opacity={0.75} />
          <path d={`M ${f1(-w * 0.46)} 0 C ${f1(-w * 0.52)} ${f1(-h * 0.5)}, ${f1(-w * 0.46)} ${f1(-h)}, 0 ${f1(-h)} C ${f1(w * 0.46)} ${f1(-h)}, ${f1(w * 0.52)} ${f1(-h * 0.5)}, ${f1(w * 0.46)} 0 C ${f1(w * 0.36)} ${f1(h * 0.14)}, ${f1(-w * 0.36)} ${f1(h * 0.14)}, ${f1(-w * 0.46)} 0 Z`} fill={c.nail} stroke={c.line} strokeWidth={3.4} />
          <path d={`M ${f1(-w * 0.42)} ${f1(-h * 0.76)} C ${f1(-w * 0.3)} ${f1(-h * 1.02)}, ${f1(w * 0.3)} ${f1(-h * 1.02)}, ${f1(w * 0.42)} ${f1(-h * 0.76)} C ${f1(w * 0.24)} ${f1(-h * 0.9)}, ${f1(-w * 0.24)} ${f1(-h * 0.9)}, ${f1(-w * 0.42)} ${f1(-h * 0.76)} Z`} fill="#FFF3EA" opacity={0.85} />
          <path d={`M ${f1(-w * 0.24)} ${f1(-h * 0.14)} Q ${f1(-w * 0.32)} ${f1(-h * 0.42)} ${f1(-w * 0.2)} ${f1(-h * 0.66)}`} fill="none" stroke="#FFF3EA" strokeWidth={w * 0.09} opacity={0.6} />
        </g>); })()}
    </g>
  );
};

/* ------------------------------------------------------------------------------------------------ the quill */
/** a goose quill in hand units, its nib at 0,0, running along +x: a cut nib with a slit, the bare barrel, a feather that is mostly stripped. `len` long */
export const Quill: React.FC<{len?: number; inked?: number; /** where the feather starts, as a share of the length */ vane?: number; /** how wide the feather is */ wide?: number}> = ({len = 1180, inked = 1, vane = 0.46, wide = 1}) => {
  const v0 = len * vane, bow = (s: number) => -34 * Math.pow(s / len, 2) * 2.2, up: string[] = [], lo: string[] = [];
  for (let i = 0; i <= 22; i++) { const u = i / 22, s = lerp(v0, len, u), y = bow(s), w = Math.pow(Math.sin(Math.PI * Math.min(1, 0.06 + 0.94 * u) ** 0.8), 0.7); up.push(`${f1(s + 30 * w)} ${f1(y - wide * (30 + 26 * w) * w * (1 - 0.12 * h1(i, 3)))}`); lo.push(`${f1(s + 44 * w)} ${f1(y + wide * (58 + 44 * w) * w * (1 - 0.14 * h1(i, 4)))}`); }
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d={`M ${f1(v0)} ${f1(bow(v0))} L ${lo.join(' L ')} L ${f1(len + 26)} ${f1(bow(len))} L ${up.slice().reverse().join(' L ')} Z`} fill="#FBF8F0" stroke={INK} strokeWidth={8} />
      {Array.from({length: 17}, (_, i) => { const u = (i + 0.7) / 18, s = lerp(v0, len, u), y = bow(s), w = Math.pow(Math.sin(Math.PI * Math.min(1, 0.06 + 0.94 * u) ** 0.8), 0.7); return <path key={i} d={`M ${f1(s)} ${f1(y + 8)} Q ${f1(s + 24)} ${f1(y + 40 * w * wide)} ${f1(s + 50)} ${f1(y + 84 * w * wide)} M ${f1(s)} ${f1(y - 6)} Q ${f1(s + 18)} ${f1(y - 22 * w * wide)} ${f1(s + 36)} ${f1(y - 44 * w * wide)}`} fill="none" stroke="#A79D88" strokeWidth={3.4} opacity={0.75} />; })}
      {/* the barrel */}
      <path d={`M 96 -13 C 300 -17, ${f1(v0)} ${f1(bow(v0) - 13)}, ${f1(len)} ${f1(bow(len) - 3)} L ${f1(len)} ${f1(bow(len) + 3)} C ${f1(v0)} ${f1(bow(v0) + 13)}, 300 17, 96 14 Z`} fill="#D9C08C" stroke={INK} strokeWidth={7} />
      <path d={`M 120 -5 C 300 -8, ${f1(v0 * 0.8)} ${f1(bow(v0 * 0.8) - 5)}, ${f1(v0)} ${f1(bow(v0) - 5)}`} fill="none" stroke="#FFF2CC" strokeWidth={5} opacity={0.8} />
      {/* the cut nib: scooped, slit, wet with ink */}
      <path d="M 0 0 C 26 -7, 56 -10, 100 -14 C 108 -4, 108 6, 100 15 C 78 14, 60 6, 40 5 C 24 4, 10 3, 0 0 Z" fill="#C9AC74" stroke={INK} strokeWidth={6} />
      <path d="M 0 0 C 18 -6, 40 -8, 58 -9 C 62 -2, 58 4, 44 5 C 28 4, 12 3, 0 0 Z" fill={INK_WET} opacity={inked} />
      <path d="M 10 -1 L 74 -3" stroke={INK} strokeWidth={2.6} />
    </g>
  );
};

/* ------------------------------------------------------------------------------------------------ the hand */
export type QuillHandProps = {/** the point of the nib, px of the picture */ nib: Pt; /** px per hand unit */ k: number; /** px: the hand is this far from where the nib alone would put it */ lag?: Pt; /** degrees the whole hand and pen are turned */ rot?: number;
  /** 0 = the nib and the hand touch the paper, 1 = a hand's breadth over it */ lift?: number; /** 0..1 the fingers tighten on the pen */ grip?: number; t?: number; skin?: string; shade?: string; pen?: number; /** length of the quill, hand units */ len?: number; uid?: string};
/* 2026-12-27, second drawing the same evening (the owner: "that hand isnt right at all look at how many fingers are ther as well as the position").
   The desk is seen from ABOVE, so the hand is too: we look down on the BACK of a right hand that rests on its little-finger side.
   Order across the hand, from the writer's side to the far side: THUMB, the pen, FIRST FINGER, MIDDLE FINGER, then the ring and little fingers
   curled under, of which only the first joint shows. Five digits, never more: count them in every still.
   In these hand units the fingers point to -x and the forearm leaves to +x; the thumb side is +y. The pen runs from the nib back between the thumb
   and the first finger and over the web of the hand, as in Holbein's studies of Erasmus's writing hand (1523, out/refs/quill-hand R03 and R04). */
const PEN = 9;
/** the whole drawing is turned this much, so that with the shots' own `rot` the forearm comes up from the lower right, as a writer's does */
const TURN = 16;
export const QuillHand: React.FC<QuillHandProps> = ({nib, k, lag = [0, 0], rot = 0, lift = 0, grip = 0.5, t = 0, skin = LUTHER_SKIN, shade = LUTHER_SHADE, pen = 0, len = 1180, uid = 'qh'}) => {
  const v2 = useV2();   // version 2 (the owner, 2026-12-29): the gap between the thumb and the first finger shows the PAPER, not a patch of skin (it read as a webbed hand)
  const c = toneOf(skin, shade), r = (-(rot + TURN) * Math.PI) / 180, lm = Math.hypot(lag[0], lag[1]), lq = 1 / (1 + lm / (70 * k)) /* a soft limit: a jump of the nib never pulls the hand out of shape */, lx = ((lag[0] * Math.cos(r) - lag[1] * Math.sin(r)) / k) * lq, ly = ((lag[0] * Math.sin(r) + lag[1] * Math.cos(r)) / k) * lq;
  // u: how much of the lag a joint takes (0 = a fingertip on the pen, 1 = the back of the hand)
  const p = (x: number, y: number, w: number, u: number): P3 => [x + lx * u, y + ly * u, w], life = (i: number) => 2.4 * Math.sin(t * (1.3 + 0.21 * i) + i * 2.2), g = grip * 6;
  // knuckle, middle joint, last joint, tip
  const index: P3[] = [p(500, -60, 62, 1), p(372, -58 - g, 53, 0.6), p(268, -28 - g * 0.5, 47, 0.28), p(192, -2, 43, 0)];
  const middle: P3[] = [p(520, -175, 60, 1), p(385, -178 - g * 0.5, 52, 0.7), p(296, -124, 46, 0.35), p(238, -62, 42, 0.1)];
  // the two curled fingers: the knuckle, the bent middle joint, and the start of the part that goes under
  const ring: P3[] = [p(542, -282, 56, 1), p(418, -296 + life(1), 50, 0.9), p(370, -240 + life(1), 44, 0.8)];
  const small: P3[] = [p(572, -378, 50, 1), p(470, -400 + life(2), 44, 1), p(424, -348 + life(2), 40, 0.9)];
  // the thumb: its knuckle, its one joint, its tip against the side of the shaft
  const thumb: P3[] = [p(500, 112, 56, 1), p(382, 98 + g * 0.4, 51, 0.5), p(268, 78, 46, 0)];
  const o = (x: number, y: number) => `${f1(x + lx)} ${f1(y + ly)}`;
  const topEdge = `M ${o(548, -436)} C ${o(690, -462)}, ${o(808, -402)}, ${o(900, -308)}`, lowEdge = `M ${o(912, -36)} C ${o(866, 18)}, ${o(760, 96)}, ${o(640, 128)} C ${o(590, 142)}, ${o(550, 168)}, ${o(498, 166)}`;
  const back = `M ${o(548, -436)} C ${o(690, -462)}, ${o(808, -402)}, ${o(900, -308)} L ${o(912, -36)} C ${o(866, 18)}, ${o(760, 96)}, ${o(640, 128)} C ${o(590, 142)}, ${o(550, 168)}, ${o(494, 166)} L ${o(462, 80)} Q ${o(524, 44)} ${o(480, -4)} L ${o(470, -175)} L ${o(490, -282)} L ${o(520, -392)} Z`;
  const web = `M ${o(462, 80)} Q ${o(524, 44)} ${o(480, -4)}`;
  const L = Math.max(len, 1900) /* a whole goose feather: the white vane starts behind the hand and runs on out of the frame */, mcp: [number, number][] = [[500, -60], [520, -175], [542, -282], [572, -378]];
  const A = 760, wr = 0.17 * A, ink = 8.5, col = DOUBLET, dk = '#191716', hi = mixHex(col, '#FFFFFF', 0.17), cs = 0.13 * A, bd = 0.13 * A, h0 = 0.21 * A, hw1 = 0.245 * A, hw2 = 0.36 * A, end = 3 * A;
  const arm = (
    <g transform={`translate(${o(880, -176)}) rotate(5)`} strokeLinejoin="round" strokeLinecap="round">
      <path d={`M -40 ${-wr} L ${cs + 30} ${-wr * 0.98} L ${cs + 30} ${wr * 0.98} L -40 ${wr} Z`} fill={c.skin} />
      <path d={`M -40 ${wr * 0.35} L ${cs + 30} ${wr * 0.3} L ${cs + 30} ${wr} L -40 ${wr} Z`} fill={c.shade} opacity={0.6} filter="url(#qhF)" />
      <path d={`M 0 ${-wr} L ${cs + 30} ${-wr * 0.98} M 0 ${wr} L ${cs + 30} ${wr * 0.98}`} stroke={INK} strokeWidth={ink} fill="none" />
      <path d={`M ${cs + bd * 0.7} ${-hw1} C ${cs + bd * 1.5} ${-hw1 * 1.16}, ${A} ${-hw2 * 0.95}, ${end} ${-hw2 * 1.25} L ${end} ${hw2 * 1.25} C ${A} ${hw2}, ${cs + bd * 1.6} ${hw1 * 1.2}, ${cs + bd * 0.7} ${hw1} Z`} fill={col} stroke={INK} strokeWidth={ink} />
      <path d={`M ${cs + bd} ${hw1 * 0.42} C ${A * 0.9} ${hw2 * 0.4}, ${1.8 * A} ${hw2 * 0.5}, ${end} ${hw2 * 0.55} L ${end} ${hw2 * 1.2} C ${A} ${hw2 * 0.94}, ${cs + bd * 1.6} ${hw1 * 1.12}, ${cs + bd} ${hw1 * 0.98} Z`} fill={dk} opacity={0.42} />
      <path d={`M ${cs + bd * 1.6} ${-hw1 * 0.8} C ${A * 0.8} ${-hw2 * 0.78}, ${1.4 * A} ${-hw2 * 0.9}, ${end} ${-hw2}`} fill="none" stroke={hi} strokeWidth={20} opacity={0.4} filter="url(#qhF)" />
      {[0.42, 0.8, 1.25].map((u, i) => <path key={i} d={`M ${cs + bd + u * 0.55 * A} ${-hw1 * (0.95 + 0.15 * u)} q ${0.07 * A} ${hw1 * 0.5} ${(0.02 - 0.05 * h1(i, 3)) * A} ${hw1 * (0.8 + 0.3 * h1(i, 4))}`} fill="none" stroke={dk} strokeWidth={ink} opacity={0.8} />)}
      <path d={`M ${cs} ${-h0} Q ${cs + 0.035 * A} 0 ${cs} ${h0} Q ${cs + bd * 0.6} ${h0 * 1.1} ${cs + bd} ${hw1 * 1.04} Q ${cs + bd + 0.035 * A} 0 ${cs + bd} ${-hw1 * 1.04} Q ${cs + bd * 0.6} ${-h0 * 1.1} ${cs} ${-h0} Z`} fill={col} stroke={INK} strokeWidth={ink} />
      {/* the plain band of the doublet: no shirt edge, no buttons (the sleeve of the wide shots) */}
      <WoolFibres A={A} from={cs + bd * 1.25} hw={hw1} col={hi} />
    </g>
  );
  const body = (
    <g transform={`translate(${f1(nib[0])} ${f1(nib[1])}) rotate(${(rot + TURN).toFixed(2)}) scale(${k.toFixed(4)})`}>
      {arm}
      <clipPath id={`${uid}b`}><path d={back} /></clipPath>
      <path d={back} fill={c.skin} />
      <g clipPath={`url(#${uid}b)`}>
        {/* the thumb side of the hand lies lower: in shade */}
        <path d={`M ${o(920, -30)} C ${o(860, 20)}, ${o(740, 96)}, ${o(520, 124)} L ${o(480, 310)} L ${o(920, 310)} Z`} fill={c.shade} opacity={0.55} filter="url(#qhF)" />
        {/* the sinews to the knuckles, very soft */}
        {mcp.map(([x, y], i) => <path key={i} d={`M ${o(x + 70, y + 6)} C ${o(x + 190, y + 26 - 8 * i)}, ${o(x + 300, y + 70 - 20 * i)}, ${o(842, -222 + 60 * (1.5 - i) * 0.6)}`} fill="none" stroke={c.shade} strokeWidth={12} opacity={0.3} filter="url(#qhF)" />)}
      </g>
      <path d={topEdge} fill="none" stroke={INK} strokeWidth={8.5} strokeLinecap="round" />
      <path d={lowEdge} fill="none" stroke={INK} strokeWidth={8.5} strokeLinecap="round" />
      {/* the hollow of the grip, seen between the thumb and the first finger: skin in deep shade, never the paper */}
      {!v2 && <path d={`M ${o(252, 26)} L ${o(372, -12)} L ${o(490, -6)} L ${o(522, 44)} L ${o(465, 82)} L ${o(390, 70)} L ${o(280, 50)} Z`} fill={mixHex(c.skin, c.shade, 0.9)} />}
      {/* the two curled fingers on the far side, then the middle finger, each over the one behind it */}
      <Digit id={`${uid}s`} j={small} c={c} dark={-1} deep={0.55} />
      <Digit id={`${uid}r`} j={ring} c={c} dark={-1} deep={0.55} />
      <Digit id={`${uid}m`} j={middle} c={c} dark={-1} folds={[0.42]} deep={0.55} />
      {/* the thumb: drawn before the pen, which lies on top of it and in the web; its tip meets the side of the shaft just behind the first finger's tip */}
      <Digit id={`${uid}t`} j={thumb} c={c} dark={-1} folds={[0.55]} deep={0.5} nail={{u: 0.9, off: -0.22, w: 56, h: 70}} />
      <g clipPath={`url(#${uid}b)`}><path d={`M ${o(512, 50)} C ${o(560, 48)}, ${o(610, 62)}, ${o(640, 84)} L ${o(628, 126)} L ${o(540, 164)} C ${o(512, 160)}, ${o(504, 100)}, ${o(512, 50)} Z`} fill={c.skin} filter="url(#qhF)" /></g>
      <path d={`M ${o(640, 128)} C ${o(590, 142)}, ${o(550, 168)}, ${o(498, 166)}`} fill="none" stroke={INK} strokeWidth={8.5} strokeLinecap="round" />
      {/* the web between the thumb and the first finger */}
      {/* version 2: the ink line starts on the pen's far side, so no end of it shows on the thumb under the pen (both blind reviewers of draft 19 saw a black tick there) */}
      <path d={v2 ? `M ${o(496, 45)} Q ${o(504, 22)} ${o(480, -4)}` : web} fill="none" stroke={v2 ? INK : c.line} strokeWidth={v2 ? 8.5 : 5.5} strokeLinecap="round" opacity={v2 ? 1 : 0.7} />
      {/* the pen: over the web and the middle finger, under the tip of the first finger */}
      <g clipPath={`url(#${uid}b)`} opacity={0.26}><path d={`M ${o(520, 104)} L ${o(L + 10, 104 + (L - 510) * 0.19)}`} stroke="#3A1E10" strokeWidth={34} strokeLinecap="round" filter="url(#qhF)" /></g>
      <g transform={`rotate(${PEN + pen})`}><Quill len={L} vane={0.36} wide={1.45} /></g>
      <Digit id={`${uid}i`} j={index} c={c} dark={-1} folds={[0.42, 0.72]} deep={0.5} nail={{u: 0.94, off: 0.04, w: 50, h: 60}} />
      {/* the knuckles: skin over the open bases of the four fingers, one piece with the back of the hand, and a soft mark on each */}
      {mcp.map(([x, y], i) => <ellipse key={`h${i}`} cx={x + 44 + lx} cy={y + ly} rx={62} ry={i < 2 ? 70 : 62} fill={c.skin} />)}
      {mcp.map(([x, y], i) => <ellipse key={i} cx={x + 26 + lx} cy={y + ly} rx={74} ry={i < 2 ? 76 : 66} fill={c.skin} filter="url(#qhF)" />)}
      {mcp.map(([x, y], i) => <g key={i}><ellipse cx={x + 26 + lx} cy={y - 8 + ly} rx={30} ry={20} fill={c.hi} opacity={0.5} filter="url(#qhF)" /><path d={`M ${o(x + 2, y - 26)} Q ${o(x + 22, y)} ${o(x + 4, y + 26)}`} fill="none" stroke={c.line} strokeWidth={4.5} strokeLinecap="round" opacity={0.42} /></g>)}
    </g>
  );
  return (
    <g>
      <defs>
        <filter id="qhF" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation={8} /></filter><filter id="qhG" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation={14} /></filter>
        {/* version 2: the hand's own shadow is held back in the gap between the thumb and the first finger, so the paper there keeps its colour */}
        {v2 && <mask id={`${uid}gm`} maskUnits="userSpaceOnUse" x={-3000} y={-3000} width={8000} height={8000}><rect x={-3000} y={-3000} width={8000} height={8000} fill="#fff" /><g transform={`translate(${f1(nib[0])} ${f1(nib[1])}) rotate(${(rot + TURN).toFixed(2)}) scale(${k.toFixed(4)})`}><path d={`M ${o(236, 30)} L ${o(372, -22)} L ${o(500, -14)} L ${o(534, 44)} L ${o(470, 92)} L ${o(390, 80)} L ${o(270, 60)} Z`} fill="#000" opacity={0.8} filter="url(#qhF)" /></g></mask>}
        <filter id={`${uid}sh`} filterUnits="userSpaceOnUse" x={-300} y={-300} width={1900} height={2600} colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0.05  0 0 0 0 0.03  0 0 0 0 0.02  0 0 0 1 0" /><feGaussianBlur stdDeviation={7 + 14 * lift} /></filter>
      </defs>
      {v2 ? <g mask={`url(#${uid}gm)`}><g filter={`url(#${uid}sh)`} opacity={0.5 - 0.16 * lift} transform={`translate(${f1(14 + 46 * lift)} ${f1(20 + 70 * lift)})`}>{body}</g></g>
        : <g filter={`url(#${uid}sh)`} opacity={0.5 - 0.16 * lift} transform={`translate(${f1(14 + 46 * lift)} ${f1(20 + 70 * lift)})`}>{body}</g>}
      {body}
    </g>
  );
};
