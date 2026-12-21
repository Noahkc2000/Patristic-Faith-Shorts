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
const jRot = (x: number, y: number, tilt: number, s: number): [number, number] => { const a = (tilt * Math.PI) / 180; return [(x * Math.cos(a) - y * Math.sin(a)) * s, (x * Math.sin(a) + y * Math.cos(a)) * s]; };
export const juglet = {
  lip: (tilt: number, s = 1): [number, number] => jRot(0, -88, tilt, s),
  /** the low edge of the mouth when it is tipped: the liquid leaves HERE (the side away from the handle) */
  pour: (tilt: number, s = 1): [number, number] => jRot(17, -90, tilt, s),
  /** the middle of its loop handle, from the base (a fist closes HERE: the juglet hangs from the hand, it is not pasted under it) */
  handle: (tilt: number, s = 1): [number, number] => jRot(-36, -50, tilt, s),
  /** the base, when the fist at (hx, hy) holds the handle */
  baseFor: (hx: number, hy: number, tilt: number, s = 1): [number, number] => { const h = jRot(-36, -50, tilt, s); return [hx - h[0], hy - h[1]]; },
};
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

/** the packed-earth floor of the courtyard seen from above, with the foot of a wall across the top (shots "to the brim" and
    "why so much"). `warm` = late sun; otherwise the cool light of the cloud. `shadeTo` = the wall's shadow reaches this far down. */
export const YardFloor: React.FC<{warm?: boolean; wallY?: number; shadeTo?: number; seed?: number}> = ({warm, wallY = 210, shadeTo = 0, seed = 3}) => {
  const C = warm ? {floor: '#B99A6E', dark: '#8F7450', lite: '#D0B284', wall: '#D8C29A', wallD: '#A88E66', shade: '#3A2A1C'} : {floor: '#8F8C82', dark: '#6E6C66', lite: '#A6A49A', wall: '#B4B2A8', wallD: '#86847C', shade: '#22262A'};
  const stones = Array.from({length: 46}).map((_, i) => { const x = h01(seed * 7 + i) * 1080, y = wallY + 40 + h01(seed * 11 + i) * (1920 - wallY - 40), r = 5 + h01(seed * 13 + i) * 9 * (0.5 + y / 1920);
    return <ellipse key={i} cx={f(x)} cy={f(y)} rx={f(r)} ry={f(r * 0.6)} fill={i % 3 ? C.dark : C.lite} opacity={0.45} />; });
  const joints = Array.from({length: 7}).map((_, i) => { const y = wallY + 150 + i * 250 + h01(seed + i) * 60, b = (h01(seed * 3 + i) - 0.5) * 70;
    return <path key={i} d={`M -20 ${f(y)} Q ${f(300 + b * 2)} ${f(y + b)} 560 ${f(y - b * 0.4)} T 1100 ${f(y + b * 0.6)}`} fill="none" stroke={C.dark} strokeWidth={f(3 + i * 0.5)} opacity={0.32} />; });
  return (
    <g>
      <defs><linearGradient id={`yf${seed}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.shade} stopOpacity={0.5} /><stop offset="1" stopColor={C.shade} stopOpacity={0} /></linearGradient></defs>
      <rect width={1080} height={1920} fill={C.floor} />
      {joints}{stones}
      {/* the foot of the wall: two courses of stone, a dark line where it meets the ground */}
      <rect width={1080} height={wallY} fill={C.wall} />
      {[0.36, 0.72].map((u, i) => <path key={i} d={`M 0 ${f(wallY * u)} H 1080`} stroke={C.wallD} strokeWidth={4} opacity={0.6} />)}
      {Array.from({length: 9}).map((_, i) => <path key={i} d={`M ${f(60 + i * 128 + (i % 2) * 50)} ${f(i % 2 ? wallY * 0.36 : wallY * 0.72)} v ${f(wallY * 0.3)}`} stroke={C.wallD} strokeWidth={4} opacity={0.5} />)}
      <rect y={wallY - 5} width={1080} height={10} fill="#1B1611" opacity={0.7} />
      <rect y={wallY} width={1080} height={Math.max(150, shadeTo - wallY)} fill={`url(#yf${seed})`} />
    </g>
  );
};

/** ONE STONE JAR SEEN FROM ABOVE at any size: the chalk rim, the dark inside, the liquid. `fill` 0..1 = how far below the
    rim (0 = a hand down, 1 = at the brim). `wine` = red wine instead of water. Everything is in parts of `R`. */
export const JarTop: React.FC<{t: number; cx: number; cy: number; R: number; fill?: number; wine?: boolean; seed?: number; shadow?: boolean}> = ({t, cx, cy, R, fill = 1, wine, seed = 0, shadow = true}) => {
  const u = R / 420, ry = R * 0.62, inner = R * 0.8, iry = ry * 0.8, L = wine ? WINE : WATER;
  // the surface: smaller and lower when deep (the jar narrows below the shoulder of the mouth), the full ellipse at the brim
  const k = c01(fill), wr = inner * (0.86 + 0.14 * k), wry = iry * (0.86 + 0.14 * k), wy = cy + (1 - k) * 46 * u;
  const tremble = k > 0.96 ? Math.sin(t * (wine ? 5 : 22) + seed * 1.7) * (wine ? 0.9 : 1.4) * u : 0, sw = Math.max(2.5, 8 * u);
  const glint = 0.5 + 0.5 * Math.sin(t * 1.3 + seed * 2.1);
  return (
    <g>
      {shadow && <ellipse cx={f(cx + 70 * u)} cy={f(cy + 300 * u)} rx={f(R * 1.3)} ry={f(ry * 1.25)} fill="#1B1611" opacity={0.26} />}
      {/* the stone body seen past the rim */}
      <ellipse cx={cx} cy={f(cy + 120 * u)} rx={f(R * 1.18)} ry={f(ry * 1.5)} fill="#CFC6B2" stroke="#1B1611" strokeWidth={f(sw)} />
      <ellipse cx={f(cx + 60 * u)} cy={f(cy + 160 * u)} rx={f(R * 1.05)} ry={f(ry * 1.25)} fill="#B5AA94" opacity={0.6} />
      {/* turned band lines on the shoulder (a lathe-turned jar) */}
      {[1.08, 1.15].map((m, i) => <ellipse key={i} cx={cx} cy={f(cy + (70 + i * 40) * u)} rx={f(R * m)} ry={f(ry * m)} fill="none" stroke="#9A907C" strokeWidth={f(Math.max(1.4, 3 * u))} />)}
      {/* the rim: a thick chalk lip */}
      <ellipse cx={cx} cy={cy} rx={R} ry={f(ry)} fill="#E8E1D0" stroke="#1B1611" strokeWidth={f(sw)} />
      {/* inside: dark wall going down */}
      <ellipse cx={cx} cy={f(cy + 6 * u)} rx={f(inner)} ry={f(iry)} fill="#3A3428" stroke="#1B1611" strokeWidth={f(Math.max(2, 5 * u))} />
      <ellipse cx={f(cx - 30 * u)} cy={f(cy + 2 * u)} rx={f(inner * 0.94)} ry={f(iry * 0.86)} fill="#5A5242" opacity={0.6} />
      {/* the liquid */}
      <ellipse cx={cx} cy={f(wy + tremble)} rx={f(wr)} ry={f(wry)} fill={L.deep} stroke={L.line} strokeWidth={f(Math.max(1.6, 4 * u))} />
      <ellipse cx={f(cx - 40 * u)} cy={f(wy - 10 * u + tremble)} rx={f(wr * 0.78)} ry={f(wry * 0.6)} fill={L.body} opacity={wine ? 0.8 : 0.55} />
      {/* the sky mirrored in it */}
      <path d={`M ${f(cx - wr * 0.7)} ${f(wy - wry * 0.35)} Q ${f(cx - wr * 0.1)} ${f(wy - wry * 0.75)} ${f(cx + wr * 0.55)} ${f(wy - wry * 0.45)}`} fill="none" stroke={L.hi} strokeWidth={f(Math.max(2, 10 * u))} strokeLinecap="round" opacity={wine ? 0.45 + 0.3 * glint : 0.7} />
      {/* the meniscus at the brim: a bright line along the rim once it is full */}
      {k > 0.9 && <ellipse cx={cx} cy={f(cy + 6 * u)} rx={f(inner)} ry={f(iry)} fill="none" stroke={L.hi} strokeWidth={f(Math.max(1.2, 5 * (k - 0.9) * 10 * u))} opacity={wine ? 0.6 : 0.9} />}
    </g>
  );
};

/** THE JAR SEEN FROM ABOVE (shot "to the brim"): the chalk rim of a stone jar filling most of the frame, the water climbing
    the last finger to the rim and trembling there. The water comes from a clay jug tipped at the top right: its mouth and
    half its body are in the picture (the servant holding its base is just past the corner), so the stream has a source. */
export const JarMouth: React.FC<{t: number; fill: number; pour: number; cx?: number; cy?: number; R?: number}> = ({t, fill, pour, cx = 540, cy = 1000, R = 420}) => {
  const k = c01(fill), wy = cy + (1 - k) * 46 * (R / 420), lx = cx + 120, ly = wy - 40;
  const rings = Array.from({length: 4}).map((_, i) => {
    const ph = ((t * 1.6 + i / 4) % 1);
    return <ellipse key={i} cx={f(lx)} cy={f(ly)} rx={f(20 + ph * 170)} ry={f((20 + ph * 170) * 0.6)} fill="none" stroke={WATER.hi} strokeWidth={f(3 * (1 - ph) * pour)} opacity={0.8 * (1 - ph)} />;
  });
  /* the jug: its base toward the top right corner, its mouth pointing down and left at the jar. It tips back up as the pour stops. */
  const rot = -128 + 26 * (1 - c01(pour)), a = (rot * Math.PI) / 180, bx = 1085, by = 125, mouth: [number, number] = [bx + Math.sin(a) * 200, by - Math.cos(a) * 200];
  return (
    <g>
      <JarTop t={t} cx={cx} cy={cy} R={R} fill={fill} />
      {pour > 0.02 && rings}
      {pour > 0.02 && <Stream t={t} x0={mouth[0]} y0={mouth[1]} x1={lx} y1={ly} w={30} on={pour} seed={4} />}
      <g transform={`translate(${bx} ${by}) rotate(${f(rot)})`} strokeLinejoin="round">
        <path d="M 56 -150 Q 130 -120 96 -40" fill="none" stroke="#1B1611" strokeWidth={30} strokeLinecap="round" />
        <path d="M 56 -150 Q 130 -120 96 -40" fill="none" stroke="#9A5634" strokeWidth={17} strokeLinecap="round" />
        <path d="M -70 -10 Q -92 -120 -40 -170 L 40 -170 Q 92 -120 70 -10 Q 60 30 0 34 Q -60 30 -70 -10 Z" fill="#B0683E" stroke="#1B1611" strokeWidth={7} />
        <path d="M 30 -168 Q 78 -118 60 -12 Q 54 22 10 32 Q 44 0 44 -60 Q 44 -130 16 -168 Z" fill="#7A4226" opacity={0.6} />
        <path d="M -34 -170 L -30 -200 L 30 -200 L 34 -170 Z" fill="#9A5634" stroke="#1B1611" strokeWidth={6} />
        <ellipse cx={0} cy={-200} rx={30} ry={8} fill="#3A2018" stroke="#1B1611" strokeWidth={5} />
        <path d="M -48 -110 Q -56 -60 -40 -20" fill="none" stroke="#E0A070" strokeWidth={7} strokeLinecap="round" opacity={0.55} />
      </g>
    </g>
  );
};

/** THE GUESS (and its return): a small wedding table with three clay jugs set down one after another, a cup and bread.
    `drop` = seconds each jug lands [three numbers]; `k` = the scale (1 = close). The table stands on (x, y) = its feet. */
export const GuessTable: React.FC<{t: number; x: number; y: number; k: number; drop: [number, number, number]; dim?: number}> = ({t, x, y, k, drop, dim = 0}) => {
  /* the kit's low table is 50 cm across (200 units) and 32 cm high (128 units); a jug is 13 cm across (52 units). The jugs
     stand on its TOP, inside its edge: the outer two toward the front, the middle one a little further back. */
  const jugs: [number, number][] = [[-60, -118], [0, -128], [60, -118]], order = [1, 0, 2];
  return (
    <g>
      <KitProp id="lowTable" x={x} groundY={y} k={k} dim={dim} />
      {order.map((i) => {
        const [dx, top] = jugs[i], s = t - drop[i], show = s > -0.18;
        if (!show) return null;
        /* set down from a hand's height: it falls under gravity (no linear slide) and fades in over 3 frames, so it never pops */
        const fallY = s < 0 ? -60 * (s / -0.18) ** 2 : 0, hop = s > 0 && s < 0.2 ? -6 * Math.sin((s / 0.2) * Math.PI) : 0;
        return <g key={i} opacity={c01((s + 0.18) / 0.1)}><KitProp id="jug" x={x + dx * k} groundY={y + top * k + fallY * k + hop * k} k={k} shadow={false} dim={dim} seed={i} /></g>;
      })}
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
