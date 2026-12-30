/* A HAND CLOSE ON THE TABLE (shots 1, 2, 3, 6, 10, 12, 14, 17, 31), DRAWN for this size: at 700 px and more the rig's hand reads as a puppet
   (round button nails, sausage fingers). Two hands, both seen from the back, both placed by the TIP that touches the paper:
     <PointHand>  the INDEX finger points or slides, the others are folded, the thumb lies at its side
     <RestHand>   an open, resting hand: its THUMB tip holds a page or the edge of a sheet, the fingers lie beyond it
   The wrist, forearm, cuff and sleeve follow from the tip and the angle. */
import React from 'react';
import {INK, h1, mixHex, type Pt} from './FaithPaper';

/** the reader's skin (her face in FaithCast.tsx has the same two tones) */
export const READER_SKIN = '#D9A077', READER_SHADE = '#B9805A';
export const READER_KNIT = '#2F5140';
export type Sleeve = {kind: 'knit' | 'linen' | 'wool' | 'doublet'; color: string; /** how far behind the wrist the cuff starts, in arm lengths (0.13) */ from?: number};
export type CloseHandProps = {
  /** where the pad of the touching digit lies, px of the picture */ tip: Pt;
  /** the way the touching digit points (degrees: 0 right, -90 up, -180 left); the forearm comes from the other side */ ang: number;
  /** hand length, px (wrist to index fingertip); the finger is about 0.11 of it wide */ L: number;
  /** the person's right hand (default) or left */ hand?: 'r' | 'l';
  /** RestHand only, opt-in (the owner, 2026-12-29: "make the thumb actually a thumb"): a shorter, thicker thumb that leaves the side of the palm at a small angle. `b` its base, `n` its length, `a` degrees to the left of the fingers, `w` its width, all in hand units. Use it with `joined`. Without it the first cut's drawing is unchanged */ thumb?: {b: Pt; n: number; a: number; w: number; /** where its inner edge leaves the palm */ web: Pt};
  /** RestHand only, opt-in (faith2, 2026-12-29): the ball of the thumb is drawn with its ink line running into the thumb's outer edge. Use it where the ROOT of the thumb is in the frame; without it the first cut's drawing is unchanged */ joined?: boolean;
  skin?: string; shade?: string; sleeve?: Sleeve;
  /** degrees the forearm turns at the wrist */ bend?: number;
  /** 0 = the digit touches the paper, 1 = a hand's breadth above it (the shadow parts from the hand) */ lift?: number;
  /** seconds: the small life of the folded fingers */ t?: number;
  /** 0..1: the touching digit presses (it flattens a little, the nail pales) */ press?: number;
  /** where shadows fall in the picture */ down?: Pt;
  uid?: string; shadow?: boolean;
};
type Tone = {skin: string; shade: string; line: string; hi: string; nail: string; nailHi: string};
const tone = (skin: string, shade: string): Tone => ({skin, shade, line: mixHex(shade, '#4A1E10', 0.52), hi: mixHex(skin, '#FFF1DC', 0.4), nail: mixHex(skin, '#FFD9CC', 0.52), nailHi: '#FFF3EA'});
const N = (v: number) => v.toFixed(1);

/* ------------------------------------------------------------------------------------------------ the forearm */
/** short soft fibres on a wool sleeve that runs along +x from `from`, half width `hw` */
export const WoolFibres: React.FC<{A: number; from: number; hw: number; col: string}> = ({A, from, hw, col}) => <path d={Array.from({length: 90}, (_, i) => { const x = from + h1(i, 61) * 2 * A, y = (h1(i, 62) * 1.7 - 0.85) * hw * (1 + (0.35 * (x - from)) / A); return `M ${N(x)} ${N(y)} l ${N(14 + 12 * h1(i, 63))} ${N(-7 + 14 * h1(i, 64))}`; }).join(' ')} fill="none" stroke={col} strokeWidth={4} strokeLinecap="round" opacity={0.42} />;
/** the forearm and sleeve behind a wrist at 0,0; it runs down (+y). `A`: arm length unit (720 in hand units). `lit`: which side is lit (-1 left) */
const ArmArt: React.FC<{sleeve: Sleeve; c: Tone; f: string; A?: number; lit?: number}> = ({sleeve, c, f, A = 720, lit = -1}) => {
  const wr = 0.15 * A, cs = (sleeve.from ?? 0.13) * A, band = (sleeve.kind === 'knit' ? 0.25 : sleeve.kind === 'doublet' ? 0.13 : 0.09) * A, end = 3.4 * A, hw0 = 0.188 * A, hw1 = 0.228 * A, hw2 = 0.34 * A, ink = 8;
  const col = sleeve.color, dk = mixHex(col, '#000000', 0.34), hi = mixHex(col, '#FFFFFF', 0.16);
  return (
    <g transform="rotate(90)">
      <path d={`M ${-0.1 * A} ${-wr} L ${cs + 30} ${-wr * 1.05} L ${cs + 30} ${wr * 1.05} L ${-0.1 * A} ${wr} Z`} fill={c.skin} />
      <path d={`M ${-0.09 * A} ${lit * wr * 0.44} Q ${cs} ${lit * wr * 0.3} ${cs + 30} ${lit * wr * 0.3} L ${cs + 30} ${lit * wr * 0.94} L ${-0.09 * A} ${lit * wr * 0.94} Z`} fill={c.shade} opacity={0.6} filter={`url(#${f})`} />
      <path d={`M ${-0.02 * A} ${-wr} L ${cs + 30} ${-wr * 1.05} M ${-0.02 * A} ${wr} L ${cs + 30} ${wr * 1.05}`} stroke={INK} strokeWidth={ink} fill="none" strokeLinecap="round" />
      <path d={`M ${cs - 0.05 * A} ${-wr * 1.02} Q ${cs + 0.0 * A} 0 ${cs - 0.05 * A} ${wr * 1.02} L ${cs + 20} ${wr * 1.02} L ${cs + 20} ${-wr * 1.02} Z`} fill={c.shade} />
      <path d={`M ${cs + band * 0.7} ${-hw1} C ${cs + band * 1.5} ${-hw1 * 1.16}, ${A} ${-hw2 * 0.95}, ${end} ${-hw2 * 1.25} L ${end} ${hw2 * 1.25} C ${A} ${hw2}, ${cs + band * 1.6} ${hw1 * 1.2}, ${cs + band * 0.7} ${hw1} Z`} fill={col} stroke={INK} strokeWidth={ink} strokeLinejoin="round" />
      <path d={`M ${cs + band} ${lit * hw1 * 0.42} C ${A * 0.9} ${lit * hw2 * 0.4}, ${1.8 * A} ${lit * hw2 * 0.5}, ${end} ${lit * hw2 * 0.55} L ${end} ${lit * hw2 * 1.22} C ${A} ${lit * hw2 * 0.94}, ${cs + band * 1.6} ${lit * hw1 * 1.12}, ${cs + band} ${lit * hw1 * 0.98} Z`} fill={dk} opacity={sleeve.kind === 'doublet' ? 0.4 : 0.55} />
      {[0.5, 0.92, 1.4].map((u, i) => <path key={i} d={`M ${cs + band + u * 0.55 * A} ${-lit * hw1 * (0.95 + 0.15 * u)} q ${0.07 * A} ${lit * hw1 * 0.5} ${(0.02 - 0.05 * h1(i, 3)) * A} ${lit * hw1 * (0.8 + 0.3 * h1(i, 4))}`} fill="none" stroke={dk} strokeWidth={ink} strokeLinecap="round" opacity={0.75} />)}
      <path d={`M ${cs} ${-hw0} Q ${cs + 0.035 * A} 0 ${cs} ${hw0} Q ${cs + band * 0.6} ${hw0 * 1.12} ${cs + band} ${hw1 * 1.04} Q ${cs + band + 0.035 * A} 0 ${cs + band} ${-hw1 * 1.04} Q ${cs + band * 0.6} ${-hw0 * 1.12} ${cs} ${-hw0} Z`} fill={sleeve.kind === 'linen' ? hi : col} stroke={INK} strokeWidth={ink} strokeLinejoin="round" />
      {sleeve.kind === 'knit' && Array.from({length: 11}, (_, i) => { const u = -1 + (2 * (i + 0.5)) / 11, bow = 0.034 * A * (1 - u * u); return (
        <g key={i} strokeLinecap="round" fill="none"><path d={`M ${cs + bow + 6} ${u * hw0 * 0.97} L ${cs + band + bow - 8} ${u * hw1}`} stroke={dk} strokeWidth={0.0125 * A} opacity={0.8} /><path d={`M ${cs + bow + 8} ${(u - lit * 0.075) * hw0 * 0.97} L ${cs + band + bow - 10} ${(u - lit * 0.075) * hw1}`} stroke={hi} strokeWidth={0.006 * A} opacity={0.75} /></g>); })}
      {sleeve.kind === 'knit' && Array.from({length: 84}, (_, i) => { const x = cs + band + 0.07 * A + (i % 14) * 0.085 * A, y = (-0.95 + 0.36 * Math.floor(i / 14)) * hw1 + (i % 2) * 0.18 * hw1; return <path key={`s${i}`} d={`M ${x} ${y - 0.014 * A} l ${0.026 * A} ${0.014 * A} l ${-0.026 * A} ${0.014 * A}`} fill="none" stroke={dk} strokeWidth={4.6} strokeLinecap="round" strokeLinejoin="round" opacity={0.55} />; })}
      {/* Luther's doublet: the charcoal wool of the wide shots, a plain band, no shirt edge and no buttons; only a few short fibres in the cloth */}
      {sleeve.kind === 'doublet' && <WoolFibres A={A} from={cs + band * 1.25} hw={hw1} col={hi} />}
    </g>
  );
};
/** a fingernail seen from above: its bed, the pale free edge, the fold of skin round it, one soft light. Middle of its base at 0,0, it points up (-y) */
const Nail: React.FC<{w: number; h: number; c: Tone; press?: number}> = ({w, h, c, press = 0}) => (
  <g strokeLinecap="round" strokeLinejoin="round">
    <path d={`M ${N(-w * 0.52)} ${N(-h * 0.1)} C ${N(-w * 0.5)} ${N(h * 0.13)}, ${N(w * 0.5)} ${N(h * 0.13)}, ${N(w * 0.52)} ${N(-h * 0.1)}`} fill="none" stroke={c.shade} strokeWidth={w * 0.15} opacity={0.75} />
    <path d={`M ${N(-w * 0.46)} ${N(-h * 0.1)} C ${N(-w * 0.52)} ${N(-h * 0.5)}, ${N(-w * 0.48)} ${N(-h)}, 0 ${N(-h)} C ${N(w * 0.48)} ${N(-h)}, ${N(w * 0.52)} ${N(-h * 0.5)}, ${N(w * 0.46)} ${N(-h * 0.1)} C ${N(w * 0.4)} ${N(h * 0.05)}, ${N(-w * 0.4)} ${N(h * 0.05)}, ${N(-w * 0.46)} ${N(-h * 0.1)} Z`} fill={mixHex(c.nail, '#FFF0E6', press * 0.4)} stroke={c.line} strokeWidth={w * 0.05} />
    <path d={`M ${N(-w * 0.44)} ${N(-h * 0.74)} C ${N(-w * 0.36)} ${N(-h * 1.0)}, ${N(w * 0.36)} ${N(-h * 1.0)}, ${N(w * 0.44)} ${N(-h * 0.74)} C ${N(w * 0.26)} ${N(-h * 0.9)}, ${N(-w * 0.26)} ${N(-h * 0.9)}, ${N(-w * 0.44)} ${N(-h * 0.74)} Z`} fill={c.nailHi} opacity={0.9} />
    <path d={`M ${N(-w * 0.26)} ${N(-h * 0.2)} C ${N(-w * 0.31)} ${N(-h * 0.4)}, ${N(-w * 0.29)} ${N(-h * 0.58)}, ${N(-w * 0.2)} ${N(-h * 0.7)}`} fill="none" stroke={c.nailHi} strokeWidth={w * 0.09} opacity={0.6} />
  </g>
);
const wrinkle = (x: number, y: number, w: number, c: Tone, k = 1, key?: string) => (
  <g key={key} fill="none" stroke={c.line} strokeLinecap="round" opacity={0.62 * k}>
    <path d={`M ${N(x - w * 0.3)} ${N(y - 7)} Q ${N(x)} ${N(y - 15)} ${N(x + w * 0.28)} ${N(y - 8)}`} strokeWidth={3.4} />
    <path d={`M ${N(x - w * 0.36)} ${N(y + 4)} Q ${N(x)} ${N(y - 2)} ${N(x + w * 0.34)} ${N(y + 3)}`} strokeWidth={4.2} />
    <path d={`M ${N(x - w * 0.26)} ${N(y + 14)} Q ${N(x)} ${N(y + 19)} ${N(x + w * 0.26)} ${N(y + 13)}`} strokeWidth={3.2} />
  </g>
);
/** places, shades and shadows a hand drawn in hand units (950 = L) whose touching pad is 0,0 and whose digit points up */
const Placed: React.FC<{p: CloseHandProps; tip0: number; children: React.ReactNode}> = ({p, tip0, children}) => {
  const {tip, ang, L, hand = 'r', lift = 0, down = [0.42, 0.9], uid = 'clh', shadow = true} = p, k = L / 950, off = 0.012 + 0.075 * lift;
  const body = <g transform={`translate(${N(tip[0])} ${N(tip[1])}) rotate(${(ang + 90 - (hand === 'r' ? tip0 : -tip0)).toFixed(3)}) scale(${((hand === 'r' ? 1 : -1) * k).toFixed(4)} ${k.toFixed(4)})`}>{children}</g>;
  return (
    <g>
      {shadow && <>
        <defs><filter id={`${uid}sh`} x="-30%" y="-30%" width="160%" height="160%" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0.05  0 0 0 0 0.03  0 0 0 0 0.02  0 0 0 1 0" /><feGaussianBlur stdDeviation={L * (0.007 + 0.016 * lift)} /></filter></defs>
        <g filter={`url(#${uid}sh)`} opacity={0.5 - 0.16 * lift} transform={`translate(${N(down[0] * off * L * 1.3)} ${N(down[1] * off * L)})`}>{body}</g>
      </>}
      {body}
    </g>
  );
};
const KNIT: Sleeve = {kind: 'knit', color: READER_KNIT};

/* ------------------------------------------------------------------------------------------------ the pointing hand */
const INDEX_L = 'M -61 500 C -62 420, -57 345, -58 285 C -59 232, -51 196, -50 142 C -50 104, -49 62, -45 10 C -41 -34, -22 -52, 0 -52';
const INDEX_R = 'C 22 -52, 41 -34, 46 10 C 50 62, 51 104, 51 142 C 52 196, 61 232, 60 285 C 60 345, 63 400, 66 452';
const FOLD = {
  mid: 'M 64 520 C 62 420, 58 350, 60 312 C 62 268, 88 250, 115 251 C 146 253, 167 276, 168 316 C 169 370, 170 430, 168 520',
  ring: 'M 164 540 C 162 440, 160 382, 164 342 C 168 304, 192 290, 215 293 C 243 297, 258 320, 257 356 C 256 410, 254 460, 250 540',
  lit: 'M 250 570 C 247 480, 248 430, 254 400 C 260 370, 282 361, 303 367 C 327 375, 338 398, 336 430 C 335 470, 338 520, 340 570',
};
export const PointHand: React.FC<CloseHandProps> = (p) => {
  const {skin = READER_SKIN, shade = READER_SHADE, sleeve = KNIT, bend = 0, t = 0, press = 0, uid = 'clh'} = p, c = tone(skin, shade), id = `${uid}p`;
  const life = (i: number) => 3.2 * Math.sin(t * (1.5 + i * 0.27) + i * 1.9);   // the folded fingers are never quite still
  const fold = (key: 'mid' | 'ring' | 'lit', cx: number, top: number, w: number, i: number, len: number) => (
    <g key={key} transform={`translate(0 ${N(life(i))})`}>
      <clipPath id={`${id}${key}`}><path d={FOLD[key]} /></clipPath>
      <path d={FOLD[key]} fill={c.skin} />
      <g clipPath={`url(#${id}${key})`}>
        <path d={`M ${cx + w * 0.2} ${top - 20} C ${cx + w * 0.3} ${top + 70}, ${cx + w * 0.22} ${top + len * 0.6}, ${cx + w * 0.5} ${top + len} L ${cx + w} ${top + len} L ${cx + w} ${top - 20} Z`} fill={c.shade} opacity={0.8} filter={`url(#${id}f)`} />
        <path d={`M ${cx - w * 0.6} ${top + 26} C ${cx - w * 0.3} ${top + 2}, ${cx + w * 0.3} ${top + 2}, ${cx + w * 0.6} ${top + 30} L ${cx + w * 0.6} ${top - 20} L ${cx - w * 0.6} ${top - 20} Z`} fill={c.shade} opacity={0.6} filter={`url(#${id}f)`} />
        <ellipse cx={cx - w * 0.12} cy={top + 56} rx={w * 0.22} ry={20} fill={c.hi} opacity={0.5} filter={`url(#${id}g)`} />
      </g>
      {wrinkle(cx - 3, top + 44, w * 0.72, c, 0.8)}
      <path d={FOLD[key]} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
    </g>
  );
  return (
    <Placed p={p} tip0={0}>
      <defs>
        <filter id={`${id}f`} x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation={7} /></filter><filter id={`${id}g`} x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation={13} /></filter>
        <clipPath id={`${id}i`}><path d={`${INDEX_L} ${INDEX_R} L 66 520 Z`} /></clipPath>
        <clipPath id={`${id}t`}><path d="M 14 930 C -62 856, -112 764, -132 672 C -146 612, -164 566, -166 512 C -168 458, -150 412, -114 407 C -80 403, -64 438, -64 482 C -64 530, -58 570, -46 612 L 60 800 Z" /></clipPath>
        <clipPath id={`${id}b`}><path d="M -62 470 C -70 580, -50 660, 10 800 L 10 930 L 236 930 C 240 860, 304 770, 328 668 C 344 600, 348 560, 340 500 L 250 440 L 60 420 Z" /></clipPath>
      </defs>
      <g transform={`translate(122 912) rotate(${bend})`}><ArmArt sleeve={sleeve} c={c} f={`${id}f`} /></g>
      {/* the thumb lies beside the index finger, its nail turned to us */}
      <g transform={`rotate(${N(life(5) * 0.25)} -20 800)`}>
        <path d="M 14 930 C -62 856, -112 764, -132 672 C -146 612, -164 566, -166 512 C -168 458, -150 412, -114 407 C -80 403, -64 438, -64 482 C -64 530, -58 570, -46 612 L 60 800 L 60 930 Z" fill={c.skin} />
        <g clipPath={`url(#${id}t)`}><path d="M -96 400 C -92 500, -92 590, -60 680 C -40 740, 0 800, 40 860 L 80 700 L -40 400 Z" fill={c.shade} opacity={0.75} filter={`url(#${id}f)`} /><ellipse cx={-130} cy={600} rx={16} ry={56} fill={c.hi} opacity={0.45} filter={`url(#${id}g)`} /></g>
        <path d="M 14 930 C -62 856, -112 764, -132 672 C -146 612, -164 566, -166 512 C -168 458, -150 412, -114 407 C -80 403, -64 438, -64 482 C -64 530, -58 570, -46 612" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
        <g transform="translate(-122 492) rotate(-7)"><Nail w={52} h={68} c={c} /></g>
        {wrinkle(-116, 566, 66, c, 0.8)}
      </g>
      {fold('lit', 295, 367, 84, 3, 84)}{fold('ring', 211, 293, 92, 2, 120)}{fold('mid', 114, 251, 106, 1, 146)}
      {/* the back of the hand: one skin with the fingers, only soft knuckles and the faint lines of the tendons */}
      <path d="M -61 470 C -66 560, -52 640, -20 716 C 0 770, 12 840, 14 930 L 236 930 C 240 860, 304 770, 328 668 C 344 600, 348 560, 340 505 C 330 474, 296 462, 262 474 C 238 440, 196 424, 168 440 C 140 410, 92 402, 62 424 Z" fill={c.skin} />
      <g clipPath={`url(#${id}b)`}>
        <path d="M 350 520 C 300 560, 262 700, 200 790 C 176 840, 176 880, 176 940 L 360 940 Z" fill={c.shade} opacity={0.72} filter={`url(#${id}f)`} />
        {[[6, 474, 44], [116, 452, 42], [208, 478, 38], [292, 520, 34]].map(([x, y, r], i) => <g key={i}><ellipse cx={x + 10} cy={y + 20} rx={r} ry={r * 0.72} fill={c.shade} opacity={0.5} filter={`url(#${id}g)`} /><ellipse cx={x - 4} cy={y - 4} rx={r * 0.62} ry={r * 0.46} fill={c.hi} opacity={0.55} filter={`url(#${id}g)`} /></g>)}
        <path d="M 112 520 C 116 610, 120 690, 122 770 M 200 548 C 190 630, 172 700, 158 780 M 22 540 C 40 630, 62 710, 84 790" fill="none" stroke={c.shade} strokeWidth={11} strokeLinecap="round" opacity={0.42} filter={`url(#${id}f)`} />
      </g>
      <path d="M -46 612 C -38 660, -28 700, -14 736" fill="none" stroke={c.line} strokeWidth={5} strokeLinecap="round" opacity={0.8} />
      <path d="M 336 440 C 335.6 466, 337 496, 340 520 C 348 560, 344 600, 328 668 C 304 770, 240 860, 236 930" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      {/* the partings between the folded fingers run a little way into the hand */}
      <path d="M 165.3 428 L 173.3 428 C 173.4 444, 172.6 458, 171.6 470 A 2.6 2.6 0 0 1 166.4 470 C 166 456, 165.4 442, 165.3 428 Z M 250.6 450 L 258.6 450 C 258.4 466, 257 482, 255.4 494 A 2.6 2.6 0 0 1 250.2 494 C 250.4 480, 250.6 466, 250.6 450 Z" fill={INK} />
      {/* the index finger */}
      <path d={`${INDEX_L} ${INDEX_R} L 60 540 L -58 540 Z`} fill={c.skin} />
      <g clipPath={`url(#${id}i)`}>
        <path d="M 66 460 L 74 270 L 60 130 L 54 0 C 46 -40, 26 -56, 6 -56 C 26 -26, 25 40, 25 118 C 25 196, 36 236, 34 300 C 32 370, 40 420, 46 470 Z" fill={c.shade} opacity={0.8} filter={`url(#${id}f)`} />
        <path d="M -34 40 C -36 100, -34 160, -40 230 M -40 320 C -40 360, -40 400, -42 440" fill="none" stroke={c.hi} strokeWidth={15} strokeLinecap="round" opacity={0.55} filter={`url(#${id}f)`} />
      </g>
      <path d="M -22 470 Q 4 456 30 470" fill="none" stroke={c.shade} strokeWidth={6} strokeLinecap="round" opacity={0.8} />
      <path d={`${INDEX_L} ${INDEX_R}`} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M -61 496 C -66 560, -58 590, -48 612" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
      <g transform="translate(-1 40)"><Nail w={62} h={74} c={c} press={press} /></g>
      {wrinkle(0, 108, 74, c, 0.75)}{wrinkle(1, 274, 92, c)}
    </Placed>
  );
};

/* ------------------------------------------------------------------------------------------------ the resting hand */
/** one long finger, base at 0,0, pointing up: its outline as two open curves */
const longFinger = (n: number, w: number) => {
  const l = `M ${N(-w * 0.5)} 30 C ${N(-w * 0.5)} ${N(-n * 0.2)}, ${N(-w * 0.54)} ${N(-n * 0.36)}, ${N(-w * 0.54)} ${N(-n * 0.45)} C ${N(-w * 0.54)} ${N(-n * 0.55)}, ${N(-w * 0.47)} ${N(-n * 0.62)}, ${N(-w * 0.47)} ${N(-n * 0.74)} C ${N(-w * 0.46)} ${N(-n * 0.92)}, ${N(-w * 0.28)} ${N(-n)}, 0 ${N(-n)}`;
  return `${l} C ${N(w * 0.28)} ${N(-n)}, ${N(w * 0.46)} ${N(-n * 0.92)}, ${N(w * 0.47)} ${N(-n * 0.74)} C ${N(w * 0.47)} ${N(-n * 0.62)}, ${N(w * 0.54)} ${N(-n * 0.55)}, ${N(w * 0.54)} ${N(-n * 0.45)} C ${N(w * 0.54)} ${N(-n * 0.36)}, ${N(w * 0.5)} ${N(-n * 0.2)}, ${N(w * 0.5)} 30`;
};
const LongFinger: React.FC<{x: number; y: number; n: number; w: number; a: number; c: Tone; id: string; thumb?: boolean; press?: number}> = ({x, y, n, w, a, c, id, thumb, press}) => {
  const d = longFinger(n, w);
  return (
    <g transform={`translate(${N(x)} ${N(y)}) rotate(${a.toFixed(2)})`}>
      <clipPath id={id}><path d={d} /></clipPath>
      <path d={d} fill={c.skin} />
      <g clipPath={`url(#${id})`}><path d={`M ${w * 0.16} ${-n - 9} C ${w * 0.3} ${-n * 0.7}, ${w * 0.18} ${-n * 0.4}, ${w * 0.24} 40 L ${w} 40 L ${w} ${-n - 9} Z`} fill={c.shade} opacity={0.78} filter="url(#rhF)" /><path d={`M ${-w * 0.3} ${-n * 0.7} C ${-w * 0.34} ${-n * 0.5}, ${-w * 0.3} ${-n * 0.3}, ${-w * 0.32} ${-n * 0.15}`} fill="none" stroke={c.hi} strokeWidth={w * 0.15} strokeLinecap="round" opacity={0.5} filter="url(#rhF)" /></g>
      <path d={d} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <g transform={`translate(0 ${N(-n * (thumb ? 0.72 : 0.78))})`}><Nail w={w * 0.6} h={w * (thumb ? 0.78 : 0.72)} c={c} press={press} /></g>
      {wrinkle(0, thumb ? -n * 0.47 : -n * 0.68, w * 0.7, c, 0.7)}{!thumb && wrinkle(0, -n * 0.43, w * 0.85, c)}
    </g>
  );
};
/** the thumb in the resting hand: from its base to its pad, in hand units; it points THUMB_A degrees to the left of the fingers */
const THUMB_B0: Pt = [-128, -236], THUMB_N0 = 372, THUMB_A0 = -56;
export const RestHand: React.FC<CloseHandProps> = (p) => {
  const {skin = READER_SKIN, shade = READER_SHADE, sleeve = KNIT, bend = 0, t = 0, press = 0, uid = 'clh'} = p, c = tone(skin, shade), id = `${uid}r`;
  const TH = p.thumb, THUMB_B = TH ? TH.b : THUMB_B0, THUMB_N = TH ? TH.n : THUMB_N0, THUMB_A = TH ? TH.a : THUMB_A0, WEB: Pt = TH ? TH.web : [-98, -276], hw = TH ? TH.w / 2 : 58;
  const a = (THUMB_A * Math.PI) / 180, pad = THUMB_N - 52, tx = THUMB_B[0] + pad * Math.sin(a), ty = THUMB_B[1] - pad * Math.cos(a), lf = (i: number) => 0.7 * Math.sin(t * (1.1 + i * 0.23) + i * 2.1);
  const jP: Pt = [THUMB_B[0] - hw * Math.cos(a) - 2 * Math.sin(a), THUMB_B[1] - hw * Math.sin(a) + 2 * Math.cos(a)], jQ: Pt = [THUMB_B[0] - (hw + 2) * Math.cos(a) + 64 * Math.sin(a), THUMB_B[1] - (hw + 2) * Math.sin(a) - 64 * Math.cos(a)], jC: Pt = [jP[0] - 62 * Math.sin(a), jP[1] + 62 * Math.cos(a)];
  const ball = p.joined ? `C -112 -44, ${N(jC[0])} ${N(jC[1])}, ${N(jP[0])} ${N(jP[1])}` : '';
  return (
    <Placed p={p} tip0={THUMB_A}>{/* (THUMB_A: the first cut's -56, or the opt-in thumb's own angle) */}
      <defs><filter id="rhF" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation={7} /></filter><filter id="rhG" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation={13} /></filter></defs>
      <g transform={`translate(${N(-tx)} ${N(-ty)})`}>
        <g transform={`translate(0 -6) rotate(${bend})`}><ArmArt sleeve={sleeve} c={c} f="rhF" /></g>
        <LongFinger id={`${id}4`} x={166} y={-420} n={300} w={84} a={13 + lf(4)} c={c} />
        <LongFinger id={`${id}3`} x={90} y={-486} n={388} w={98} a={6 + lf(3)} c={c} />
        <LongFinger id={`${id}2`} x={-4} y={-508} n={424} w={104} a={0 + lf(2)} c={c} />
        <LongFinger id={`${id}1`} x={-98} y={-480} n={376} w={100} a={-7 + lf(1)} c={c} />
        <LongFinger id={`${id}5`} x={THUMB_B[0]} y={THUMB_B[1]} n={THUMB_N} w={TH ? TH.w : 116} a={THUMB_A} c={c} thumb press={press} />
        <path d={`M -108 20 ${p.joined ? `${ball} L ${N(WEB[0])} ${N(WEB[1])}` : 'C -112 -44, -134 -96, -176 -158 C -190 -184, -150 -262, -98 -276'} C -130 -330, -148 -400, -148 -478 C -110 -520, -60 -530, -40 -520 C -10 -545, 30 -540, 46 -516 C 80 -530, 120 -512, 138 -482 C 176 -480, 206 -450, 208 -410 C 204 -260, 134 -120, 108 20 Z`} fill={c.skin} />
        <path d="M 208 -410 C 204 -260, 134 -120, 108 20 L 44 20 C 60 -120, 130 -250, 150 -420 Z" fill={c.shade} opacity={0.66} filter="url(#rhF)" />
        {[[-98, -470, 40], [-2, -496, 42], [92, -474, 38], [164, -412, 32]].map(([x, y, r], i) => <g key={i}><ellipse cx={x + 8} cy={y + 24} rx={r} ry={r * 0.72} fill={c.shade} opacity={0.5} filter="url(#rhG)" /><ellipse cx={x - 4} cy={y} rx={r * 0.6} ry={r * 0.45} fill={c.hi} opacity={0.5} filter="url(#rhG)" /></g>)}
        <path d="M -84 -410 C -66 -310, -46 -230, -30 -150 M 0 -430 C 2 -330, 0 -240, 2 -150 M 82 -410 C 66 -310, 48 -230, 34 -150" fill="none" stroke={c.shade} strokeWidth={11} strokeLinecap="round" opacity={0.4} filter="url(#rhF)" />
        <path d={`M -108 20 ${p.joined ? `${ball} L ${N(jQ[0])} ${N(jQ[1])}` : 'C -112 -44, -134 -96, -170 -152'} M ${TH ? `${N(WEB[0] - 4)} ${N(WEB[1] - 8)}` : '-106 -292'} C -132 -340, -147 -400, -148 -458${p.joined ? ' L -150 -492' : ''} M 210 -424 C 206 -260, 134 -120, 108 20`} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M -49 -520 L -50 -488 M 44 -514 L 43 -482 M 135 -478 L 132 -448" fill="none" stroke={c.line} strokeWidth={6} strokeLinecap="round" />
      </g>
    </Placed>
  );
};
