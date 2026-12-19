/* WOMEN'S AND GIRLS' HAIR (Ultra T08, 2026-12-19) — opt-in hair styles for the cast pack. Old looks never use them.

   Drawn in the head's own coordinates (round head: centre (0, −545), radius 125; the rig stretches and scales the group).
   Three styles, each with a front piece (on the head), a piece behind the head, and a view from behind:
     'womanLong'  centre parting, hair falling behind the shoulders (Eve, Rebekah with a fillet, girls, Mary Magdalene)
     'braid'      centre parting, hair drawn back, ONE braid over a shoulder (girls and young women at home; lore 01, 06)
     'bun'        centre parting with soft waves, drawn back to a knot (Greek and Roman women; add head 'band' for a fillet)
   Under a mantle only the front piece shows, as a narrow band of parted hair inside the face opening. */
import React from 'react';

const HY = -545, HR = 125;
type Style = 'womanLong' | 'braid' | 'bun';

function mix(a: string, b: string, p: number) {
  const h = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const A = h(a), B = h(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * p).toString(16).padStart(2, '0')).join('');
}

/** the parted hair on the head: two wings from the centre parting down past the temples */
export const WomanHairFront: React.FC<{hc: string; ink: string; style: Style; under?: boolean}> = ({hc, ink, style, under}) => {
  const hi = mix(hc, '#FFFFFF', 0.3), lo = mix(hc, '#000000', 0.32);
  // under a mantle: a band of parted hair low on the forehead, inside the cloth's face opening (the cloth covers the rest)
  if (under) return (
    <g>
      <path d="M -108 -556 C -96 -592, -52 -608, -5 -612 L 0 -621 L 5 -612 C 52 -608, 96 -592, 108 -556 C 116 -612, 70 -662, 0 -664 C -70 -662, -116 -612, -108 -556 Z" fill={hc} />
      <path d="M -108 -556 C -96 -592, -52 -608, -5 -612 L 0 -621 L 5 -612 C 52 -608, 96 -592, 108 -556" fill="none" stroke={ink} strokeWidth={5.5} strokeLinejoin="round" strokeLinecap="round" />
      <path d="M -84 -596 Q -50 -610 -22 -615 M 84 -596 Q 50 -610 22 -615" fill="none" stroke={lo} strokeOpacity={0.5} strokeWidth={3.5} strokeLinecap="round" />
    </g>
  );
  const long = style === 'womanLong';
  const wing = (sd: number) => {
    const X = (x: number) => sd * x;
    return long
      ? `M ${X(4)} -676 C ${X(72)} -684, ${X(134)} -650, ${X(137)} -574 C ${X(140)} -528, ${X(137)} -486, ${X(131)} -450 C ${X(128)} -434, ${X(116)} -428, ${X(108)} -438 C ${X(114)} -484, ${X(112)} -532, ${X(100)} -568 C ${X(86)} -608, ${X(48)} -636, ${X(6)} -646 Z`
      : `M ${X(4)} -676 C ${X(72)} -684, ${X(132)} -650, ${X(135)} -580 C ${X(137)} -548, ${X(134)} -520, ${X(128)} -500 C ${X(122)} -490, ${X(112)} -492, ${X(108)} -504 C ${X(110)} -536, ${X(106)} -560, ${X(98)} -576 C ${X(84)} -610, ${X(46)} -636, ${X(6)} -646 Z`;
  };
  return (
    <g>
      {[-1, 1].map((sd) => (
        <g key={sd}>
          <path d={wing(sd)} fill={hc} stroke={ink} strokeWidth={8} strokeLinejoin="round" />
          <path d={`M ${sd * 26} -664 C ${sd * 82} -664, ${sd * 118} -626, ${sd * 122} -566`} fill="none" stroke={hi} strokeOpacity={0.3} strokeWidth={6} strokeLinecap="round" />
          <path d={`M ${sd * 58} -650 C ${sd * 96} -636, ${sd * 114} -604, ${sd * 117} -560`} fill="none" stroke={lo} strokeOpacity={0.55} strokeWidth={4} strokeLinecap="round" />
          {!long && <path d={`M ${sd * 86} -628 C ${sd * 110} -606, ${sd * 122} -566, ${sd * 122} -520`} fill="none" stroke={lo} strokeOpacity={0.45} strokeWidth={4} strokeLinecap="round" />}
        </g>
      ))}
    </g>
  );
};

/** behind the head: the long fall, the nape, or the knot */
export const WomanHairBack: React.FC<{hc: string; ink: string; style: Style; len?: number}> = ({hc, ink, style, len = 1}) => {
  const lo = mix(hc, '#000000', 0.2), hi = mix(hc, '#FFFFFF', 0.26);
  if (style === 'womanLong') {
    const b = -430 + 110 * len;                                   // bottom of the fall (shoulders are at −405)
    return (
      <g>
        <path d={`M -126 -610 C -148 -540, -150 -470, -142 ${b - 30} Q -118 ${b + 6} -92 ${b - 8} Q -48 ${b + 14} 0 ${b} Q 48 ${b + 14} 92 ${b - 8} Q 118 ${b + 6} 142 ${b - 30} C 150 -470, 148 -540, 126 -610 Z`}
          fill={lo} stroke={ink} strokeWidth={8} strokeLinejoin="round" />
        <path d={`M -132 -500 Q -138 -440 -128 ${b - 26} M 132 -500 Q 138 -440 128 ${b - 26}`} fill="none" stroke={hi} strokeOpacity={0.22} strokeWidth={5} strokeLinecap="round" />
      </g>
    );
  }
  return (
    <g>
      <path d="M -116 -540 C -124 -486, -108 -440, -76 -420 L 76 -420 C 108 -440, 124 -486, 116 -540 Z" fill={lo} stroke={ink} strokeWidth={8} strokeLinejoin="round" />
      {style === 'bun' && (
        <g>
          <ellipse cx={0} cy={-690} rx={52} ry={36} fill={hc} stroke={ink} strokeWidth={8} />
          <path d="M -30 -702 Q 0 -722 30 -702 M -38 -686 Q 0 -704 38 -686" fill="none" stroke={mix(hc, '#000000', 0.34)} strokeOpacity={0.6} strokeWidth={4} strokeLinecap="round" />
          <path d="M -24 -710 Q 0 -722 18 -712" fill="none" stroke={hi} strokeOpacity={0.3} strokeWidth={5} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};

/** one braid over the shoulder, drawn in FRONT of the robe. `sd` = which side (1 = the viewer's right), `len` 1 = to the chest. */
export const WomanBraid: React.FC<{hc: string; ink: string; sd?: number; len?: number; tie?: string}> = ({hc, ink, sd = 1, len = 1, tie = '#9E2B22'}) => {
  const lo = mix(hc, '#000000', 0.34), hi = mix(hc, '#FFFFFF', 0.28);
  const y0 = -486, L = 176 * len, n = Math.max(3, Math.round(L / 30));
  const cx = (u: number) => sd * (112 - 16 * u + 10 * Math.sin(u * Math.PI)), w = (u: number) => 17 - 6 * u;
  const pts = Array.from({length: n + 1}, (_, i) => i / n);
  const left = pts.map((u) => `${(cx(u) - w(u)).toFixed(1)} ${(y0 + L * u).toFixed(1)}`), right = pts.map((u) => `${(cx(u) + w(u)).toFixed(1)} ${(y0 + L * u).toFixed(1)}`).reverse();
  const yE = y0 + L;
  return (
    <g>
      <path d={`M ${left.join(' L ')} L ${right.join(' L ')} Z`} fill={hc} stroke={ink} strokeWidth={7} strokeLinejoin="round" />
      {pts.slice(0, -1).map((u, i) => {
        const um = u + 0.5 / n, y = y0 + L * um, c = cx(um), ww = w(um);
        return <path key={i} d={`M ${(c - ww).toFixed(1)} ${(y - 9).toFixed(1)} L ${c.toFixed(1)} ${(y + 7).toFixed(1)} L ${(c + ww).toFixed(1)} ${(y - 9).toFixed(1)}`} fill="none" stroke={lo} strokeOpacity={0.75} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />;
      })}
      <path d={`M ${(cx(0.08) - sd * 6).toFixed(1)} ${y0 + 12} Q ${(cx(0.4) - sd * 8).toFixed(1)} ${(y0 + L * 0.4).toFixed(1)} ${(cx(0.8) - sd * 5).toFixed(1)} ${(y0 + L * 0.8).toFixed(1)}`} fill="none" stroke={hi} strokeOpacity={0.28} strokeWidth={4} strokeLinecap="round" />
      <rect x={cx(1) - 13} y={yE - 8} width={26} height={12} rx={4} fill={tie} stroke={ink} strokeWidth={4} />
      <path d={`M ${cx(1) - 10} ${yE + 4} Q ${cx(1) - 14} ${yE + 22} ${cx(1) - 5} ${yE + 30} L ${cx(1) + 2} ${yE + 18} L ${cx(1) + 8} ${yE + 30} Q ${cx(1) + 14} ${yE + 20} ${cx(1) + 10} ${yE + 4} Z`} fill={hc} stroke={ink} strokeWidth={5} strokeLinejoin="round" />
    </g>
  );
};

/** seen from BEHIND (the `back` view) */
export const WomanHairRear: React.FC<{hc: string; ink: string; out: number; style: Style; len?: number}> = ({hc, ink, out, style, len = 1}) => {
  const hi = '#fff', lo = mix(hc, '#000000', 0.34);
  if (style === 'womanLong') {
    const b = HY + 150 + 110 * len;
    return (
      <g>
        <path d={`M ${-HR - 6} ${HY} A ${HR + 6} ${HR + 6} 0 0 1 ${HR + 6} ${HY} C ${HR + 16} ${HY + 90}, ${HR + 10} ${HY + 170}, ${HR} ${b - 20} Q 70 ${b + 10} 36 ${b - 6} Q 0 ${b + 14} -36 ${b - 6} Q -70 ${b + 10} ${-HR} ${b - 20} C ${-HR - 10} ${HY + 170}, ${-HR - 16} ${HY + 90}, ${-HR - 6} ${HY} Z`}
          fill={hc} stroke={ink} strokeWidth={out} strokeLinejoin="round" />
        <path d={`M 0 ${HY - 124} L 0 ${HY - 20} M -56 ${HY + 10} Q -46 ${HY + 120} -60 ${b - 30} M 52 ${HY + 6} Q 64 ${HY + 120} 54 ${b - 30} M -4 ${HY + 40} Q 6 ${HY + 140} -2 ${b - 18}`} fill="none" stroke={lo} strokeOpacity={0.55} strokeWidth={4} strokeLinecap="round" />
        <path d={`M -44 ${HY - 92} Q 0 ${HY - 108} 44 ${HY - 92}`} fill="none" stroke={hi} strokeOpacity={0.18} strokeWidth={8} strokeLinecap="round" />
      </g>
    );
  }
  const cap = `M ${-HR} ${HY} A ${HR} ${HR} 0 0 1 ${HR} ${HY} L ${HR - 6} ${HY + 40} C ${HR - 30} ${HY + 84}, 44 ${HY + 100}, 0 ${HY + 104} C -44 ${HY + 100}, ${-HR + 30} ${HY + 84}, ${-HR + 6} ${HY + 40} Z`;
  return (
    <g>
      <path d={cap} fill={hc} stroke={ink} strokeWidth={out} strokeLinejoin="round" />
      <path d={`M 0 ${HY - 124} L 0 ${HY - 30} M -70 ${HY - 60} Q -40 ${HY + 20} -10 ${HY + 70} M 70 ${HY - 60} Q 40 ${HY + 20} 10 ${HY + 70}`} fill="none" stroke={lo} strokeOpacity={0.5} strokeWidth={4} strokeLinecap="round" />
      <path d={`M -44 ${HY - 92} Q 0 ${HY - 108} 44 ${HY - 92}`} fill="none" stroke={hi} strokeOpacity={0.18} strokeWidth={8} strokeLinecap="round" />
      {style === 'bun' ? (
        <g>
          <ellipse cx={0} cy={HY + 70} rx={46} ry={36} fill={hc} stroke={ink} strokeWidth={out} />
          <path d={`M -26 ${HY + 58} Q 0 ${HY + 40} 26 ${HY + 58} M -30 ${HY + 78} Q 0 ${HY + 96} 30 ${HY + 78}`} fill="none" stroke={lo} strokeOpacity={0.6} strokeWidth={4} strokeLinecap="round" />
        </g>
      ) : (
        <g transform={`translate(-112 ${HY + 80 + 486})`}><WomanBraid hc={hc} ink={ink} sd={1} len={len * 1.1} /></g>
      )}
    </g>
  );
};
