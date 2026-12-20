/* Drawing helpers for the period prop kit (Ultra T19). Every drawing is in RIG UNITS (400 = 1 m), its base centre at (0, 0),
   up = minus y, light from the upper LEFT (one soft shadow tone on the right, as on the characters). Pure functions. */
import React from 'react';

export type P = [number, number];
export const INK = '#1B1611';
export const K = {
  clay: '#B8683A', clayD: '#8E4E2A', clayL: '#D99468', buff: '#CDAE82', buffD: '#A5875C', buffL: '#E6CDA4', cook: '#7E4630', cookD: '#55301F',
  soot: '#221A15', chalk: '#E2DCCB', chalkD: '#B9B09B', wood: '#8A5A2B', woodD: '#6B4320', woodL: '#B08552', grey: '#8D8474', greyD: '#6A6254',
  reed: '#CDB67A', reedD: '#A08A52', reedL: '#E4D29C', rope: '#B79B66', ropeD: '#8C7446', leather: '#7A5236', leatherD: '#553722', leatherL: '#9C7150',
  iron: '#7E848B', ironD: '#565B62', ironL: '#AEB4BA', bronze: '#B08A3C', bronzeD: '#7C5E22', bronzeL: '#E0C26A', silver: '#C9CDD2', silverD: '#8D949C',
  gold: '#D9B13B', goldD: '#A47E1E', goldL: '#F4DC82', stone: '#A29E92', stoneD: '#76726A', lime: '#D9CFB6', limeD: '#B0A68C', basalt: '#57524F', basaltD: '#3A3634', basaltL: '#77716C',
  linen: '#E4D9BE', linenD: '#BFB08C', sack: '#5E4A3A', sackD: '#43342A', sackL: '#7A6450', parch: '#D9BE8C', parchD: '#B39862', papyrus: '#E3D2A0',
  glass: '#9CC6B8', glassD: '#6FA092', wax: '#3A2A22', bread: '#D9B578', breadD: '#B38A4C', fish: '#9FAAB0', fishD: '#6E7C84', flame: '#FFC24A', flameC: '#FFF2B8', red: '#8E2B22', blue: '#2F4A7A',
};
export const f = (n: number) => Math.round(n * 10) / 10;
/** a smooth curve through the points (the pen is already at pts[0]) */
export const cr = (pts: P[]): string => pts.slice(0, -1).map((p1, i) => {
  const p0 = pts[i - 1] ?? p1, p2 = pts[i + 1], p3 = pts[i + 2] ?? p2;
  return `C ${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
}).join(' ');
/** line weight by the size of the object (a coin gets a thin line, a loom a thick one) */
export const lw = (W: number, H: number) => Math.max(2.2, Math.min(5, 1.7 + Math.max(W, H) / 70));
/** a seeded 0..1 number (no Math.random anywhere) */
export const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/* ------------------------------------------------------------------ pots: one profile, turned */
export type Pot = {
  /** [radius as a fraction of half the width, height as a fraction of the height], from the base up to the rim */
  prof: P[];
  fill?: string; dark?: string; light?: string; mouth?: string;
  /** heights (0..1) of turned rib or band lines */
  ribs?: number[];
  /** blackened by fire up to this height (0..1) */
  soot?: number;
  /** loop handles: from height y0 to y1, standing `out` (fraction of half width) clear of the wall; side 0 = both sides */
  handles?: {y0: number; y1: number; out: number; w?: number; side?: 1 | -1 | 0}[];
  /** a lid instead of an open mouth: 'bowl' (an upturned bowl), 'flat' (a stone disc) */
  lid?: 'bowl' | 'flat';
  /** no dark mouth (a solid thing turned like a pot) */
  solid?: boolean;
};
export const rAt = (prof: P[], y: number): number => {
  for (let i = 0; i < prof.length - 1; i++) { const a = prof[i], b = prof[i + 1]; if (y >= a[1] && y <= b[1]) { const k = (y - a[1]) / Math.max(1e-6, b[1] - a[1]); return a[0] + (b[0] - a[0]) * k; } }
  return prof[y <= prof[0][1] ? 0 : prof.length - 1][0];
};
export const PotArt: React.FC<{W: number; H: number; s: Pot}> = ({W, H, s}) => {
  const h = W / 2, sw = lw(W, H), fill = s.fill ?? K.clay, dark = s.dark ?? K.clayD, light = s.light ?? K.clayL;
  const R: P[] = s.prof.map(([r, y]) => [r * h, -y * H]), L: P[] = [...R].reverse().map(([x, y]) => [-x, y]);
  const top = R[R.length - 1], body = `M ${f(-R[0][0])} ${f(R[0][1])} L ${f(R[0][0])} ${f(R[0][1])} ${cr(R)} L ${f(-top[0])} ${f(top[1])} ${cr(L)} Z`;
  const inner: P[] = [...R].reverse().map(([x, y]) => [x * 0.42, y]);
  const shade = `M ${f(R[0][0])} ${f(R[0][1])} ${cr(R)} L ${f(inner[0][0])} ${f(inner[0][1])} ${cr(inner)} Z`;
  const sootPts: P[] = s.soot ? [...s.prof.filter((p) => p[1] < s.soot!), [rAt(s.prof, s.soot), s.soot] as P].map(([r, y]) => [r * h, -y * H] as P) : [];
  const rx = top[0], ry = Math.max(2, Math.min(rx * 0.22, H * 0.09 + rx * 0.1));
  return (
    <g>
      {(s.handles ?? []).flatMap((hd, i) => (hd.side === 0 || hd.side === undefined ? [1, -1] : [hd.side]).map((sd) => {
        const xa = rAt(s.prof, hd.y0) * h * sd, xb = rAt(s.prof, hd.y1) * h * sd, o = hd.out * h * sd, w = hd.w ?? Math.max(3.5, W * 0.045);
        const d = `M ${f(xa)} ${f(-hd.y0 * H)} C ${f(xa + o)} ${f(-hd.y0 * H)} ${f(xb + o)} ${f(-hd.y1 * H)} ${f(xb)} ${f(-hd.y1 * H)}`;
        return <g key={`${i}${sd}`}><path d={d} fill="none" stroke={INK} strokeWidth={w + sw * 1.5} strokeLinecap="round" /><path d={d} fill="none" stroke={sd > 0 ? dark : fill} strokeWidth={w} strokeLinecap="round" /></g>;
      }))}
      <path d={body} fill={fill} />
      <path d={shade} fill={dark} opacity={0.62} />
      {sootPts.length > 1 && <path d={`M ${f(-sootPts[0][0])} ${f(sootPts[0][1])} L ${f(sootPts[0][0])} ${f(sootPts[0][1])} ${cr(sootPts)} L ${f(-sootPts[sootPts.length - 1][0])} ${f(sootPts[sootPts.length - 1][1])} ${cr([...sootPts].reverse().map(([x, y]) => [-x, y] as P))} Z`} fill={K.soot} opacity={0.6} />}
      {(s.ribs ?? []).map((y, i) => { const r = rAt(s.prof, y) * h; return <path key={i} d={`M ${f(-r * 0.96)} ${f(-y * H)} Q 0 ${f(-y * H + Math.max(1.5, r * 0.1))} ${f(r * 0.96)} ${f(-y * H)}`} fill="none" stroke={dark} strokeWidth={Math.max(1.2, sw * 0.5)} opacity={0.75} />; })}
      {(() => { const y0 = 0.3, y1 = 0.74; const a: P[] = [y0, (y0 + y1) / 2, y1].map((y) => [-rAt(s.prof, y) * h * 0.62, -y * H] as P); return <path d={`M ${f(a[0][0])} ${f(a[0][1])} ${cr(a)}`} fill="none" stroke={light} strokeWidth={Math.max(2, W * 0.05)} strokeLinecap="round" opacity={0.7} />; })()}
      <path d={body} fill="none" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
      {s.lid === 'bowl' ? (
        <g><path d={`M ${f(-rx * 1.12)} ${f(top[1] + ry * 0.6)} Q ${f(-rx * 1.0)} ${f(top[1] - H * 0.1)} 0 ${f(top[1] - H * 0.1)} Q ${f(rx * 1.0)} ${f(top[1] - H * 0.1)} ${f(rx * 1.12)} ${f(top[1] + ry * 0.6)} Q 0 ${f(top[1] + ry * 2.2)} ${f(-rx * 1.12)} ${f(top[1] + ry * 0.6)} Z`} fill={fill} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
          <path d={`M ${f(rx * 0.3)} ${f(top[1] - H * 0.085)} Q ${f(rx * 0.9)} ${f(top[1] - H * 0.06)} ${f(rx * 1.02)} ${f(top[1] + ry * 0.4)}`} fill="none" stroke={dark} strokeWidth={sw} opacity={0.6} /></g>
      ) : s.lid === 'flat' ? (
        <g><ellipse cx={0} cy={f(top[1])} rx={f(rx * 1.1)} ry={f(ry * 1.2)} fill={fill} stroke={INK} strokeWidth={sw} /><ellipse cx={0} cy={f(top[1] - ry * 0.8)} rx={f(rx * 1.1)} ry={f(ry * 1.2)} fill={light} stroke={INK} strokeWidth={sw} /></g>
      ) : !s.solid ? (
        <ellipse cx={0} cy={f(top[1])} rx={f(rx)} ry={f(ry)} fill={s.mouth ?? '#3A2018'} stroke={INK} strokeWidth={Math.max(2, sw * 0.85)} />
      ) : null}
    </g>
  );
};

/* ------------------------------------------------------------------ sticks, ropes, weaving */
/** a straight stick from a to b with an ink edge */
export const Stick: React.FC<{a: P; b: P; w: number; fill?: string; sw?: number; cap?: 'round' | 'butt'}> = ({a, b, w, fill = K.wood, sw = 3, cap = 'round'}) => (
  <g><path d={`M ${f(a[0])} ${f(a[1])} L ${f(b[0])} ${f(b[1])}`} stroke={INK} strokeWidth={w + sw * 1.6} strokeLinecap={cap} /><path d={`M ${f(a[0])} ${f(a[1])} L ${f(b[0])} ${f(b[1])}`} stroke={fill} strokeWidth={w} strokeLinecap={cap} /></g>
);
/** a curved cord through points */
export const Cord: React.FC<{pts: P[]; w?: number; fill?: string; sw?: number}> = ({pts, w = 4, fill = K.rope, sw = 2.4}) => {
  const d = `M ${f(pts[0][0])} ${f(pts[0][1])} ${cr(pts)}`;
  return <g><path d={d} fill="none" stroke={INK} strokeWidth={w + sw * 1.5} strokeLinecap="round" /><path d={d} fill="none" stroke={fill} strokeWidth={w} strokeLinecap="round" /></g>;
};
/** a closed shape with an ink edge */
export const Blob: React.FC<{d: string; fill: string; sw?: number; o?: number}> = ({d, fill, sw = 3.4, o = 1}) => <path d={d} fill={fill} stroke={INK} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round" opacity={o} />;
/** thin inside lines (grain, weave, folds): never ink black */
export const Lines: React.FC<{d: string; c: string; w?: number; o?: number}> = ({d, c, w = 1.8, o = 0.8}) => <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" opacity={o} />;
/** a small flame that leans and flickers (flame at the WICK, never in the middle of a lamp) */
export const Flame: React.FC<{x: number; y: number; s?: number; t?: number; seed?: number; lean?: number}> = ({x, y, s = 1, t = 0, seed = 0, lean = 0}) => {
  const fl = 1 + Math.sin(t * 17 + seed) * 0.08 + Math.sin(t * 29 + seed * 2) * 0.05, sw = Math.sin(t * 7 + seed) * 1.6 + lean;
  return (
    <g transform={`translate(${f(x)} ${f(y)})`}>
      <path d={`M ${-5 * s} 0 Q ${-7 * s} ${-9 * s * fl} ${f(sw * s)} ${f(-20 * s * fl)} Q ${7 * s} ${-9 * s * fl} ${5 * s} 0 Q 0 ${3 * s} ${-5 * s} 0 Z`} fill={K.flame} stroke="#C8741C" strokeWidth={1.4} />
      <path d={`M ${-2.4 * s} ${-1 * s} Q ${-3 * s} ${-6 * s * fl} ${f(sw * 0.5 * s)} ${f(-11 * s * fl)} Q ${3 * s} ${-6 * s * fl} ${2.4 * s} ${-1 * s} Z`} fill={K.flameC} />
    </g>
  );
};
