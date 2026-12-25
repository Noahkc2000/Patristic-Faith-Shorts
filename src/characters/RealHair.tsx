// REAL HAIR (opt-in `hairReal: true` on a Look; owner 2026-12-14, unforgivable v2: "i dont want the boxes as representations
// of hair ever on characters i want it more real looking").
// The old hair shapes were single smooth outlines: a helmet for 'bob', a smooth cap for 'short', flat side panels with square
// ends for 'nazarene'. Real hair reads as CLUMPS: a lumpy crown silhouette (each lump a lock group), locks that end in
// TAPERED points of different lengths, a few strand lines in a darker tone following the flow, and 2–3 soft highlights where the
// light hits the curve of the crown. Head coordinates as in Person.tsx: centre (0, −545), radius 125.
import React from 'react';

const HY = -545, HR = 125;
type P = [number, number];

function mix(a: string, b: string, p: number) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const c = (v: number) => [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  const [r1, g1, b1] = c(pa), [r2, g2, b2] = c(pb);
  const h = (x: number) => Math.round(x).toString(16).padStart(2, '0');
  return `#${h(r1 + (r2 - r1) * p)}${h(g1 + (g2 - g1) * p)}${h(b1 + (b2 - b1) * p)}`;
}
const f = (n: number) => Math.round(n * 10) / 10;
/** point on a circle around the head centre: a = degrees from straight up, clockwise (screen right = +90) */
const at = (a: number, r: number): P => [f(r * Math.sin((a * Math.PI) / 180)), f(HY - r * Math.cos((a * Math.PI) / 180))];
/** lumpy arc: lock groups bulge outward between the given angles */
function lumpyArc(a0: number, a1: number, n: number, r: number, bulge: number, jitter: number[] = []): string {
  let d = '';
  for (let i = 1; i <= n; i++) {
    const aa = a0 + ((a1 - a0) * (i - 1)) / n, ab = a0 + ((a1 - a0) * i) / n;
    const rr = r + (jitter[i % Math.max(1, jitter.length)] ?? 0);
    const c = at((aa + ab) / 2, rr + bulge);
    const e = at(ab, r + (jitter[(i + 1) % Math.max(1, jitter.length)] ?? 0) * 0.5);
    d += ` Q ${c[0]} ${c[1]} ${e[0]} ${e[1]}`;
  }
  return d;
}
/** a chain of quadratic curves through points; every control sits at the segment middle pushed sideways by `bow` */
function chain(pts: P[], bow: number | number[]): string {
  let d = '';
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
    const b = Array.isArray(bow) ? bow[(i - 1) % bow.length] : bow;
    const cx = (x0 + x1) / 2 + (-dy / L) * b, cy = (y0 + y1) / 2 + (dx / L) * b;
    d += ` Q ${f(cx)} ${f(cy)} ${f(x1)} ${f(y1)}`;
  }
  return d;
}
const mirror = (pts: P[]): P[] => pts.map(([x, y]) => [-x, y] as P).reverse();

type HairProps = {hc: string; ink: string; out: number};

const Strands: React.FC<{hc: string; lines: string[]; lights: string[]}> = ({hc, lines, lights}) => {
  const lo = mix(hc, '#000000', 0.42), hi = mix(hc, '#FFFFFF', 0.4);
  return (
    <g fill="none" strokeLinecap="round">
      {lines.map((d, i) => <path key={`s${i}`} d={d} stroke={lo} strokeOpacity={0.55} strokeWidth={3.4} />)}
      {lights.map((d, i) => <path key={`h${i}`} d={d} stroke={hi} strokeOpacity={0.26} strokeWidth={6} />)}
    </g>
  );
};

/** WHERE THE HAIR STARTS (look stage 1, 2026-12-25, opt-in `look.hairLine`). The first short hair has ONE fringe, down to the
 *  brows, on every man: it reads as a boy's cut and makes every head the same. Each of these is the same crown with another
 *  front edge (points right to left, as the fringe below) and its own bows:
 *  high = an even hairline well above the brows, the forehead showing (a grown man);
 *  receding = gone back at both temples with a tuft left in the middle (past forty; an elder);
 *  part = swept across the brow from a parting on the figure's left (it reads as a MODERN haircut: for the later periods and
 *  today, never on a man of Bible times). */
const HAIRLINES: Record<'high' | 'receding' | 'part', {pts: P[]; bow: number[]}> = {
  high: {pts: [[100, -598], [96, -620], [80, -638], [56, -646], [30, -650], [4, -646], [-22, -651], [-50, -646], [-76, -637], [-94, -620], [-98, -604]], bow: [-2, -4, 2, -3, 2, -3, 2, -3, -4, -2]},
  receding: {pts: [[100, -598], [98, -622], [86, -647], [64, -660], [44, -654], [22, -645], [-2, -643], [-26, -646], [-48, -655], [-68, -661], [-86, -648], [-97, -622], [-98, -604]], bow: [-2, -4, -5, 2, 2, -2, -2, 2, 2, -5, -4, -2]},
  part: {pts: [[100, -598], [98, -622], [84, -646], [64, -654], [50, -640], [18, -634], [-18, -626], [-52, -616], [-80, -606], [-98, -604]], bow: [-2, -4, -3, 3, -4, -3, -3, -3, -2]},
};
/** short hair: lumpy crown, a fringe of uneven locks, side locks tapering to points above the ears */
export const RealShortFront: React.FC<HairProps & {line?: 'high' | 'receding' | 'part'}> = ({hc, ink, out, line}) => {
  const L: P = [-121, -552], R: P = [121, -552];
  // fringe, right to left (a slight sweep to screen-left: the locks lean that way)
  const fringe: P[] = line ? HAIRLINES[line].pts : [[100, -598], [92, -614], [80, -608], [62, -628], [44, -610], [26, -630], [6, -614], [-14, -634], [-34, -612], [-52, -630], [-70, -612], [-86, -626], [-98, -604]];
  const d = `M ${L[0]} ${L[1]}${lumpyArc(-104, 104, 9, HR + 9, 9, [0, 3, -2, 2, 0, -3, 2, 1])}`
    + ` L ${R[0]} ${R[1]} Q 108 -566 104 -584 L 100 -598${chain(fringe, line ? HAIRLINES[line].bow : [-6, 2, -6, 2, -6, 2, -6, 2, -6, 2, -6, 2])}`
    + ` Q -106 -582 ${L[0]} ${L[1]} Z`;
  // with a higher hairline the strand lines stay on the crown (the first set would run down onto the forehead)
  const lines = line ? [
    'M -30 -676 Q -25 -667 -22 -660', 'M 18 -680 Q 22 -670 23 -661', 'M 56 -672 Q 60 -666 61 -660',
    'M -62 -667 Q -58 -661 -56 -656', 'M 96 -640 Q 100 -620 101 -602', 'M -96 -638 Q -101 -618 -104 -592',
  ] : [
    'M -30 -676 Q -22 -650 -14 -640', 'M 18 -680 Q 24 -654 26 -636', 'M 58 -670 Q 64 -648 62 -632',
    'M -64 -664 Q -58 -646 -52 -634', 'M 92 -646 Q 98 -620 100 -600', 'M -94 -640 Q -100 -616 -104 -590',
  ];
  const lights = line ? ['M -34 -669 Q -8 -677 18 -673', 'M 62 -666 Q 86 -656 98 -638'] : ['M -50 -660 Q -16 -672 20 -668', 'M 46 -662 Q 72 -652 88 -634'];
  return (
    <g>
      <path d={d} fill={hc} stroke={ink} strokeWidth={out} strokeLinejoin="round" />
      <Strands hc={hc} lines={lines} lights={lights} />
    </g>
  );
};

/** medium hair to the jaw: lumpy crown, a side-swept fringe, side masses ending in tapered locks of different lengths */
export const RealBobFront: React.FC<HairProps> = ({hc, ink, out}) => {
  // left side, from the inner cheek edge down to the tips and out to the outer edge (mirrored for the right)
  const leftTips: P[] = [[-108, -520], [-104, -484], [-116, -500], [-120, -470], [-130, -494], [-140, -478], [-138, -520]];
  const fringe: P[] = [[104, -588], [92, -612], [70, -604], [52, -630], [28, -608], [8, -638], [-14, -612], [-36, -636], [-58, -614], [-78, -632], [-96, -606]];
  const d = `M ${leftTips[leftTips.length - 1][0]} ${leftTips[leftTips.length - 1][1]}`
    + ` Q -146 -560 ${at(-100, HR + 15)[0]} ${at(-100, HR + 15)[1]}`
    + lumpyArc(-100, 100, 9, HR + 15, 10, [0, 3, -2, 2, 0, -3, 2, 1])
    + ` Q 146 -560 ${mirror(leftTips)[0][0]} ${mirror(leftTips)[0][1]}`
    + chain(mirror(leftTips), [-3, 4, -3, 4, -3, 4])
    + ` Q 112 -556 104 -588${chain(fringe, [-5, 3, -5, 3, -5, 3, -5, 3, -5, 3])}`
    + ` Q -112 -560 ${leftTips[0][0]} ${leftTips[0][1]}${chain(leftTips, [-3, 4, -3, 4, -3, 4])} Z`;
  const lines = [
    'M -24 -680 Q -18 -652 -14 -614', 'M 22 -682 Q 26 -654 28 -610', 'M 62 -672 Q 66 -650 68 -606',
    'M -66 -666 Q -62 -646 -58 -616', 'M -128 -580 Q -126 -536 -120 -474', 'M -116 -560 Q -114 -526 -106 -486',
    'M 128 -580 Q 126 -536 120 -474', 'M 116 -560 Q 114 -526 106 -486',
  ];
  const lights = ['M -56 -668 Q -18 -682 24 -678', 'M 54 -668 Q 86 -654 104 -628', 'M -130 -560 Q -132 -530 -128 -506'];
  return (
    <g>
      <path d={d} fill={hc} stroke={ink} strokeWidth={out} strokeLinejoin="round" />
      <Strands hc={hc} lines={lines} lights={lights} />
    </g>
  );
};

/** the hair mass seen BEHIND a front-facing head (gives the bob volume at the nape): wavy hem of tapered locks */
export const RealBobBehind: React.FC<HairProps> = ({hc, ink, out}) => {
  const lo = mix(hc, '#000000', 0.2);
  const hem: P[] = [[142, -500], [134, -456], [120, -474], [100, -448], [80, -470], [56, -450], [30, -466], [0, -446], [-30, -466], [-56, -450], [-80, -470], [-100, -448], [-120, -474], [-134, -456], [-142, -500]];
  const d = `M -142 -500 Q -150 -560 ${at(-96, HR + 18)[0]} ${at(-96, HR + 18)[1]}${lumpyArc(-96, 96, 8, HR + 18, 8)} Q 150 -560 142 -500${chain(hem.slice(1), [-3, 4, -3, 4, -3, 4, -3, 4, -3, 4, -3, 4, -3, 4])} Z`;
  return <path d={d} fill={lo} stroke={ink} strokeWidth={out} strokeLinejoin="round" />;
};

/** Christ's long centre-parted hair, front curtains: waved outer edge, ends split into tapered locks (no square ends) */
export const RealNazareneFront: React.FC<{hc: string; ink: string}> = ({hc, ink}) => {
  const hi = mix(hc, '#FFFFFF', 0.36), lo = mix(hc, '#000000', 0.34);
  const side = (sd: number) => {
    const X = (x: number) => sd * x;
    // parting → crown → waved outer edge → two tapered tips → inner edge back up along the temple
    return `M ${X(4)} -674 C ${X(60)} -682, ${X(118)} -656, ${X(130)} -600`
      + ` Q ${X(140)} -574 ${X(132)} -548 Q ${X(126)} -526 ${X(136)} -500 Q ${X(142)} -480 ${X(132)} -458`
      + ` L ${X(126)} -444 Q ${X(124)} -456 ${X(118)} -462 L ${X(112)} -446 Q ${X(106)} -470 ${X(108)} -488`
      + ` C ${X(114)} -520, ${X(110)} -554, ${X(100)} -580 C ${X(86)} -618, ${X(48)} -644, ${X(6)} -652 Z`;
  };
  return (
    <g>
      {[-1, 1].map((sd) => (
        <g key={sd}>
          <path d={side(sd)} fill={hc} stroke={ink} strokeWidth={8} strokeLinejoin="round" />
          <path d={`M ${sd * 26} -666 C ${sd * 80} -664, ${sd * 114} -626, ${sd * 120} -572 Q ${sd * 126} -540 ${sd * 120} -510 Q ${sd * 116} -488 ${sd * 122} -466`} fill="none" stroke={hi} strokeOpacity={0.3} strokeWidth={6} strokeLinecap="round" />
          <path d={`M ${sd * 58} -652 C ${sd * 96} -640, ${sd * 112} -604, ${sd * 112} -560 Q ${sd * 110} -520 ${sd * 116} -470`} fill="none" stroke={lo} strokeOpacity={0.6} strokeWidth={3.6} strokeLinecap="round" />
          <path d={`M ${sd * 90} -640 Q ${sd * 122} -610 ${sd * 126} -570`} fill="none" stroke={lo} strokeOpacity={0.45} strokeWidth={3} strokeLinecap="round" />
          <path d={`M ${sd * 14} -664 Q ${sd * 40} -662 ${sd * 66} -652`} fill="none" stroke={lo} strokeOpacity={0.4} strokeWidth={3} strokeLinecap="round" />
        </g>
      ))}
    </g>
  );
};

/** the even side mass (Christ 'even' variant) resting on the shoulder, ending in three tapered locks of different lengths */
export const RealNazEvenLock: React.FC<{hc: string; sd: number; ink: string}> = ({hc, sd, ink}) => {
  const X = (x: number) => sd * x;
  const hi = mix(hc, '#FFFFFF', 0.32), lo = mix(hc, '#000000', 0.34);
  const edges = `M ${X(137)} -548 Q ${X(146)} -516 ${X(142)} -492 Q ${X(138)} -470 ${X(150)} -446 Q ${X(160)} -424 ${X(156)} -402`
    + ` L ${X(152)} -372 Q ${X(146)} -388 ${X(140)} -392 L ${X(132)} -364 Q ${X(128)} -382 ${X(122)} -390 L ${X(112)} -374`
    + ` Q ${X(112)} -396 ${X(118)} -418 Q ${X(124)} -446 ${X(118)} -476 Q ${X(112)} -510 ${X(108)} -548`;
  return (
    <g>
      <path d={`${edges} Z`} fill={hc} />
      <path d={edges} fill="none" stroke={ink} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />
      <path d={`M ${X(124)} -530 Q ${X(132)} -480 ${X(136)} -440 Q ${X(140)} -410 ${X(144)} -390`} fill="none" stroke={hi} strokeOpacity={0.3} strokeWidth={5} strokeLinecap="round" />
      <path d={`M ${X(118)} -520 Q ${X(120)} -470 ${X(126)} -430 Q ${X(130)} -404 ${X(130)} -380`} fill="none" stroke={lo} strokeOpacity={0.55} strokeWidth={3.4} strokeLinecap="round" />
      <path d={`M ${X(134)} -500 Q ${X(142)} -460 ${X(148)} -420`} fill="none" stroke={lo} strokeOpacity={0.4} strokeWidth={3} strokeLinecap="round" />
    </g>
  );
};
