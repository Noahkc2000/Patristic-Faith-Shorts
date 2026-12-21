/* The 2D pieces of "How much wine did Jesus make?" (cana): the pouring stream that changes from water to wine, the jar
   mouth seen from above as it fills to the brim, the wedding table of the viewer's guess, the count of bottles, the red
   cross. All flat drawings in picture pixels (1080 x 1920). Seeded, no Math.random. */
import React from 'react';
import {KitProp} from '../props/kit/PropKit';

const c01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const ease = (x: number) => { const k = c01(x); return k * k * k * (k * (k * 6 - 15) + 10); };
const outBack = (x: number, s = 1.7) => { const k = c01(x) - 1; return 1 + k * k * ((s + 1) * k + s); };
const f = (n: number) => n.toFixed(1);
const h01 = (i: number) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

export const WATER = {body: '#9CCADA', hi: '#EAF7FB', line: '#4E8396', deep: '#5E8FA0'};
export const WINE = {body: '#7A1424', hi: '#D2576A', line: '#3A0810', deep: '#4A0A16'};
const mixHex = (a: string, b: string, k: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * c01(k)).toString(16).padStart(2, '0')).join('');
};

/** A thin stream poured from a lip (x0, y0) that lands at (x1, y1). `redAt` = the second the liquid LEAVING the lip turns
    to wine: the change then travels down the stream (it takes `fall` seconds to fall), so for a moment the top is red and
    the bottom still water. `w` = width at the lip. A small splash ring where it lands, in the colour that is landing. */
export const Stream: React.FC<{t: number; x0: number; y0: number; x1: number; y1: number; w?: number; redAt?: number; fall?: number; on?: number; seed?: number}> =
({t, x0, y0, x1, y1, w = 14, redAt = Infinity, fall = 0.28, on = 1, seed = 1}) => {
  if (on <= 0.01) return null;
  const n = 18, segs: React.ReactNode[] = [];
  const ptAt = (s: number) => { const wob = Math.sin(t * 19 + s * 8 + seed) * 2.2 * s; return [x0 + (x1 - x0) * s * s * 0.15 + (x1 - x0) * s * 0.85 + wob, y0 + (y1 - y0) * s]; };
  for (let i = 0; i < n; i++) {
    const s0 = i / n, s1 = (i + 1) / n, [ax, ay] = ptAt(s0), [bx, by] = ptAt(s1);
    const left = t - s0 * fall, k = c01((left - redAt) / 0.06), col = mixHex(WATER.body, WINE.body, k), hi = mixHex(WATER.hi, WINE.hi, k);
    const ww = w * on * (1 - 0.45 * s0);
    segs.push(<g key={i}>
      <line x1={f(ax)} y1={f(ay)} x2={f(bx)} y2={f(by)} stroke={mixHex(WATER.line, WINE.line, k)} strokeWidth={f(ww + 5)} strokeLinecap="round" />
      <line x1={f(ax)} y1={f(ay)} x2={f(bx)} y2={f(by)} stroke={col} strokeWidth={f(ww)} strokeLinecap="round" />
      <line x1={f(ax - ww * 0.22)} y1={f(ay)} x2={f(bx - ww * 0.22)} y2={f(by)} stroke={hi} strokeWidth={f(Math.max(1.5, ww * 0.22))} strokeLinecap="round" opacity={0.8} />
    </g>);
  }
  const land = c01((t - fall - redAt) / 0.06), lc = mixHex(WATER.body, WINE.body, land);
  const drops = Array.from({length: 5}).map((_, i) => {
    const ph = (t * 2.3 + h01(seed * 9 + i)) % 1, a = -0.5 + h01(seed * 13 + i) * 1.0 + (i % 2 ? 0.6 : -0.6);
    return <circle key={i} cx={f(x1 + Math.sin(a) * 46 * ph)} cy={f(y1 - 34 * Math.sin(ph * Math.PI))} r={f(3.4 * (1 - ph) * on + 0.4)} fill={lc} stroke={mixHex(WATER.line, WINE.line, land)} strokeWidth={1.2} />;
  });
  return (
    <g>
      {segs}
      <ellipse cx={f(x1)} cy={f(y1)} rx={f(26 * on)} ry={f(7 * on)} fill="none" stroke={mixHex(WATER.hi, WINE.hi, land)} strokeWidth={3} opacity={0.85} />
      {drops}
    </g>
  );
};

/** a clay dipper-juglet (the kind used to draw from big jars) in its own frame: the base at (0, 0), the mouth up; tilted
    by `tilt` degrees about the base; `lip` gives where its mouth is in the same frame (for the stream) */
export const juglet = {lip: (tilt: number, s = 1): [number, number] => { const a = (tilt * Math.PI) / 180; return [Math.sin(a) * 88 * s, -Math.cos(a) * 88 * s]; }};
export const Juglet: React.FC<{x: number; y: number; tilt?: number; s?: number; wine?: number}> = ({x, y, tilt = 0, s = 1, wine = 0}) => (
  <g transform={`translate(${f(x)} ${f(y)}) rotate(${f(tilt)}) scale(${f(s)})`} strokeLinejoin="round">
    <path d="M -18 0 Q -40 -10 -40 -38 Q -40 -64 -14 -70 L -12 -84 Q -14 -90 -20 -92 L 20 -92 Q 14 -90 12 -84 L 14 -70 Q 40 -64 40 -38 Q 40 -10 18 0 Z" fill="#A8603A" stroke="#1B1611" strokeWidth={5} />
    <path d="M 14 -70 Q 40 -64 40 -38 Q 40 -10 18 0 L 8 0 Q 26 -14 26 -40 Q 26 -60 10 -68 Z" fill="#7A4226" opacity={0.7} />
    <path d="M -14 -70 Q -46 -60 -40 -30" fill="none" stroke="#1B1611" strokeWidth={10} strokeLinecap="round" />
    <path d="M -14 -70 Q -46 -60 -40 -30" fill="none" stroke="#9A5634" strokeWidth={5} strokeLinecap="round" />
    <ellipse cx={0} cy={-91} rx={19} ry={5} fill={mixHex(WATER.deep, WINE.deep, wine)} stroke="#1B1611" strokeWidth={3} />
    <path d="M -28 -46 Q -30 -30 -20 -16" fill="none" stroke="#E0A070" strokeWidth={4} strokeLinecap="round" opacity={0.6} />
  </g>
);

/** THE JAR SEEN FROM ABOVE (shot "to the brim"): the chalk rim of a stone jar filling most of the frame, the water climbing
    the last finger to the rim and trembling there, the jug's stream from the top right (the jug held by a servant just out
    of frame). `fill` 0..1 = how far below the rim (0 = 12 cm down, 1 = at the brim); `pour` 0..1 the stream. */
export const JarMouth: React.FC<{t: number; fill: number; pour: number; cx?: number; cy?: number; R?: number}> = ({t, fill, pour, cx = 540, cy = 1000, R = 420}) => {
  const ry = R * 0.62, inner = R * 0.8, iry = ry * 0.8;
  // the water surface: smaller and lower when deep (the jar narrows below the shoulder of the mouth), the full ellipse at the brim
  const k = c01(fill), wr = inner * (0.86 + 0.14 * k), wry = iry * (0.86 + 0.14 * k), wy = cy + (1 - k) * 46;
  const tremble = k > 0.96 ? Math.sin(t * 22) * 1.4 : 0;
  const rings = Array.from({length: 4}).map((_, i) => {
    const ph = ((t * 1.6 + i / 4) % 1);
    return <ellipse key={i} cx={f(cx + 120)} cy={f(wy - 40)} rx={f(20 + ph * 170)} ry={f((20 + ph * 170) * 0.6)} fill="none" stroke={WATER.hi} strokeWidth={f(3 * (1 - ph) * pour)} opacity={0.8 * (1 - ph)} />;
  });
  return (
    <g>
      {/* the stone body seen past the rim, dark ground around it */}
      <ellipse cx={cx} cy={cy + 120} rx={R * 1.18} ry={ry * 1.5} fill="#CFC6B2" stroke="#1B1611" strokeWidth={8} />
      <ellipse cx={cx + 60} cy={cy + 160} rx={R * 1.05} ry={ry * 1.25} fill="#B5AA94" opacity={0.6} />
      {/* turned band lines on the shoulder (a lathe-turned jar) */}
      {[1.08, 1.15].map((m, i) => <ellipse key={i} cx={cx} cy={cy + 70 + i * 40} rx={R * m} ry={ry * m} fill="none" stroke="#9A907C" strokeWidth={3} />)}
      {/* the rim: a thick chalk lip */}
      <ellipse cx={cx} cy={cy} rx={R} ry={ry} fill="#E8E1D0" stroke="#1B1611" strokeWidth={8} />
      {/* inside: dark wall going down */}
      <ellipse cx={cx} cy={cy + 6} rx={inner} ry={iry} fill="#3A3428" stroke="#1B1611" strokeWidth={5} />
      <ellipse cx={cx - 30} cy={cy + 2} rx={inner * 0.94} ry={iry * 0.86} fill="#5A5242" opacity={0.6} />
      {/* the water */}
      <ellipse cx={cx} cy={f(wy + tremble)} rx={f(wr)} ry={f(wry)} fill={WATER.deep} stroke={WATER.line} strokeWidth={4} />
      <ellipse cx={cx - 40} cy={f(wy - 10 + tremble)} rx={f(wr * 0.78)} ry={f(wry * 0.6)} fill={WATER.body} opacity={0.55} />
      {/* the sky and the rim mirrored in it */}
      <path d={`M ${f(cx - wr * 0.7)} ${f(wy - wry * 0.35)} Q ${f(cx - wr * 0.1)} ${f(wy - wry * 0.75)} ${f(cx + wr * 0.55)} ${f(wy - wry * 0.45)}`} fill="none" stroke={WATER.hi} strokeWidth={10} strokeLinecap="round" opacity={0.7} />
      {pour > 0.02 && rings}
      {/* the meniscus at the brim: a bright line along the rim once it is full */}
      {k > 0.9 && <ellipse cx={cx} cy={cy + 6} rx={inner} ry={iry} fill="none" stroke={WATER.hi} strokeWidth={f(5 * (k - 0.9) * 10)} opacity={0.9} />}
      {/* the pour from the top right: the jug's lip just inside the frame, the servant holding it is beyond the edge */}
      {pour > 0.02 && <g>
        <Stream t={t} x0={1010} y0={250} x1={cx + 120} y1={wy - 40} w={30} on={pour} seed={4} />
        <g transform="translate(1110 170) rotate(128)">
          <path d="M -70 -10 Q -92 -120 -40 -170 L 40 -170 Q 92 -120 70 -10 Q 60 30 0 34 Q -60 30 -70 -10 Z" fill="#B0683E" stroke="#1B1611" strokeWidth={7} />
          <path d="M -34 -170 L -30 -196 L 30 -196 L 34 -170 Z" fill="#9A5634" stroke="#1B1611" strokeWidth={6} />
        </g>
      </g>}
    </g>
  );
};

/** THE GUESS (and its return): a small wedding table with three clay jugs set down one after another, a cup and bread.
    `drop` = seconds each jug lands [three numbers]; `k` = the scale (1 = close). The table stands on (x, y) = its feet. */
export const GuessTable: React.FC<{t: number; x: number; y: number; k: number; drop: [number, number, number]; dim?: number}> = ({t, x, y, k, drop, dim = 0}) => {
  const jugs = [-140, 0, 140];
  return (
    <g>
      <KitProp id="lowTable" x={x} groundY={y} k={k} dim={dim} />
      {jugs.map((dx, i) => {
        const s = t - drop[i], show = s > -0.18;
        if (!show) return null;
        /* set down from a hand's height: it falls under gravity (no linear slide) and fades in over 3 frames, so it never pops */
        const fallY = s < 0 ? -60 * (s / -0.18) ** 2 : 0, hop = s > 0 && s < 0.2 ? -6 * Math.sin((s / 0.2) * Math.PI) : 0;
        return <g key={i} opacity={c01((s + 0.18) / 0.1)}><KitProp id="jug" x={x + dx * k} groundY={y - 112 * k + fallY * k + hop * k} k={k} shadow={s > 0} dim={dim} seed={i} /></g>;
      })}
      <KitProp id="cup" x={x - 250 * k} groundY={y - 112 * k} k={k} dim={dim} shadow={false} />
      <KitProp id="breadStack" x={x + 260 * k} groundY={y - 112 * k} k={k} dim={dim} shadow={false} />
    </g>
  );
};

/** a red pen cross that strikes through, drawn stroke by stroke from `at` */
export const RedCross: React.FC<{x: number; y: number; s?: number; at: number; t: number}> = ({x, y, s = 1, at, t}) => {
  const a = c01((t - at) / 0.12), b = c01((t - at - 0.12) / 0.12);
  if (a <= 0) return null;
  const L = 330 * s;
  return (
    <g strokeLinecap="round">
      <line x1={x - L / 2} y1={y - L / 2.6} x2={x - L / 2 + L * a} y2={y - L / 2.6 + (L / 1.3) * a} stroke="#FFF8EA" strokeWidth={46 * s} />
      {b > 0 && <line x1={x + L / 2} y1={y - L / 2.6} x2={x + L / 2 - L * b} y2={y - L / 2.6 + (L / 1.3) * b} stroke="#FFF8EA" strokeWidth={46 * s} />}
      <line x1={x - L / 2} y1={y - L / 2.6} x2={x - L / 2 + L * a} y2={y - L / 2.6 + (L / 1.3) * a} stroke="#C8261C" strokeWidth={28 * s} />
      {b > 0 && <line x1={x + L / 2} y1={y - L / 2.6} x2={x + L / 2 - L * b} y2={y - L / 2.6 + (L / 1.3) * b} stroke="#C8261C" strokeWidth={28 * s} />}
    </g>
  );
};

/** small gold numbers popping over the jars as they are counted (part of the picture, not text to read) */
export const CountPop: React.FC<{x: number; y: number; n: number; at: number; t: number; s?: number}> = ({x, y, n, at, t, s = 1}) => {
  const k = t - at;
  if (k < 0) return null;
  const z = s * (k < 0.2 ? 0.4 + 0.6 * outBack(k / 0.2, 2.2) : 1);
  return (
    <g transform={`translate(${f(x)} ${f(y)}) scale(${f(z)})`}>
      <circle r={34} fill="#1B1611" opacity={0.75} />
      <circle r={30} fill="none" stroke="#E6C65C" strokeWidth={4} />
      <text y={14} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={40} fill="#FFE07A">{n}</text>
    </g>
  );
};

/** one modern 750 ml wine bottle, as the viewer's unit (a measure, not a first-century thing) */
const Bottle: React.FC<{x: number; y: number; s: number; pale?: boolean}> = ({x, y, s, pale}) => (
  <path transform={`translate(${f(x)} ${f(y)}) scale(${f(s)})`} d="M -3 -30 L 3 -30 L 3 -20 Q 8 -14 8 -6 L 8 12 Q 8 15 5 15 L -5 15 Q -8 15 -8 12 L -8 -6 Q -8 -14 -3 -20 Z"
    fill={pale ? '#C88A94' : '#6A1222'} stroke="#1B1611" strokeWidth={1.6} opacity={pale ? 0.7 : 1} />
);
/** the bottles stack up from the bottom of a box: `n` filled so far; the first 600 dark, 600-900 pale (the range) */
export const BottleWall: React.FC<{x: number; y: number; cols: number; n: number; s?: number; gap?: number}> = ({x, y, cols, n, s = 0.62, gap = 14}) => {
  const out: React.ReactNode[] = [];
  const shown = Math.min(900, Math.floor(n));
  for (let i = 0; i < shown; i++) {
    const c = i % cols, r = Math.floor(i / cols);
    out.push(<Bottle key={i} x={x + c * gap} y={y - r * gap * 2.0} s={s} pale={i >= 600} />);
  }
  return <g>{out}</g>;
};

/** the stone jar drawn in a cutaway: the white jar with its water/wine level showing as a band inside (shot "one jar") */
export const JarCutaway: React.FC<{x: number; y: number; k: number; level: number; wine?: number}> = ({x, y, k, level, wine = 0}) => {
  // the kit's jar is 72 cm tall; a window cut into its side shows the liquid up to `level` (0..1 of the inside height)
  const H = 288 * k, W = 184 * k, top = y - H, lv = c01(level);
  const inTop = top + H * 0.14, inBot = y - H * 0.1, ly = inBot - (inBot - inTop) * lv;
  return (
    <g>
      <KitProp id="stoneJar" x={x} groundY={y} k={k} />
      <clipPath id="jarwin"><path d={`M ${f(x - W * 0.32)} ${f(inTop)} Q ${f(x - W * 0.42)} ${f((inTop + inBot) / 2)} ${f(x - W * 0.26)} ${f(inBot)} L ${f(x + W * 0.26)} ${f(inBot)} Q ${f(x + W * 0.42)} ${f((inTop + inBot) / 2)} ${f(x + W * 0.32)} ${f(inTop)} Z`} /></clipPath>
      <g clipPath="url(#jarwin)">
        <rect x={x - W} y={inTop - 10} width={W * 2} height={inBot - inTop + 20} fill="#2E2A22" />
        <rect x={x - W} y={ly} width={W * 2} height={inBot - ly + 10} fill={mixHex(WATER.deep, WINE.deep, wine)} />
        <rect x={x - W} y={ly} width={W * 2} height={8} fill={mixHex(WATER.hi, WINE.hi, wine)} opacity={0.8} />
      </g>
      <path d={`M ${f(x - W * 0.32)} ${f(inTop)} Q ${f(x - W * 0.42)} ${f((inTop + inBot) / 2)} ${f(x - W * 0.26)} ${f(inBot)} L ${f(x + W * 0.26)} ${f(inBot)} Q ${f(x + W * 0.42)} ${f((inTop + inBot) / 2)} ${f(x + W * 0.32)} ${f(inTop)} Z`} fill="none" stroke="#1B1611" strokeWidth={5} />
    </g>
  );
};
