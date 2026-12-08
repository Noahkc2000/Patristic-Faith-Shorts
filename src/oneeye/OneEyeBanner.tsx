// "One Eye Open" — YouTube channel banner (2560 x 1440; everything important inside the 1546 x 423 mobile-safe strip,
// x 507–2053, y 508–931).
// Scene: a man lies in bed pretending to sleep, one eye open, staring toward the rainy window at the foot of the bed.
// Behind him, on the far side of the bed, something tall leans over him — only its fingers reach into the moonlight.
import React from 'react';
import {AbsoluteFill} from 'remotion';

const W = 2560, H = 1440;

// seeded random so every render is identical
const rng = (seed: number) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};


// ---------- shape helpers: smooth tapered tubes (fingers, hair locks) ----------
type P = [number, number];
const chaikin = (pts: P[], ws: number[], it: number) => {
  let p = pts, w = ws;
  for (let k = 0; k < it; k++) {
    const np: P[] = [p[0]], nw = [w[0]];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i], b = p[i + 1];
      np.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
      nw.push(w[i] * 0.75 + w[i + 1] * 0.25, w[i] * 0.25 + w[i + 1] * 0.75);
    }
    np.push(p[p.length - 1]); nw.push(w[w.length - 1]);
    p = np; w = nw;
  }
  return {p, w};
};
const f1 = (q: P) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`;
// closed outline around a centreline; rounded tip (round) or pointed tip
const tube = (pts: P[], ws: number[], it = 2, round = true) => {
  const {p, w} = chaikin(pts, ws, it);
  const L: P[] = [], R: P[] = [];
  let dx = 0, dy = 0;
  for (let i = 0; i < p.length; i++) {
    const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)];
    dx = b[0] - a[0]; dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    L.push([p[i][0] - dy * w[i] / 2, p[i][1] + dx * w[i] / 2]); R.push([p[i][0] + dy * w[i] / 2, p[i][1] - dx * w[i] / 2]);
  }
  const n = p.length - 1, e = p[n];
  const tip: P = round ? [e[0] + dx * w[n] * 1.05, e[1] + dy * w[n] * 1.05] : [e[0] + dx * 2, e[1] + dy * 2];
  return `M${f1(L[0])} ` + L.slice(1).map((q) => 'L' + f1(q)).join(' ') + ` Q${f1(tip)} ${f1(R[n])} ` +
    R.slice(0, n).reverse().map((q) => 'L' + f1(q)).join(' ') + ' Z';
};
const polyline = (pts: P[], it = 2) => {
  const {p} = chaikin(pts, pts.map(() => 0), it);
  return 'M' + p.map(f1).join(' L');
};
// a finger from its knuckle: segment lengths, start angle (0 = straight down the hand), bend per joint
const fingerPts = (mcp: P, ang: number, lens: number[], bend: number): P[] => {
  const pts: P[] = [mcp]; let a = ang, x = mcp[0], y = mcp[1];
  lens.forEach((l) => { x += Math.sin(a) * l; y += Math.cos(a) * l; pts.push([x, y]); a += bend; });
  return pts;
};

// ---------- the moonlight that comes through the rainy window (shared by the mask and the beam) ----------
// light patch on the bed / face / pillow (frame coordinates)
const PATCH = 'M470 688 L1990 716 L1990 1075 L470 1010 Z';
const MULLIONS = [
  'M985 680 L1022 680 L1050 1030 L1012 1030 Z',          // vertical bar shadow on the blanket
  'M1762 700 L1790 700 L1812 1080 L1784 1080 Z',          // vertical bar shadow on the pillow / headboard
  'M470 868 L1990 892 L1990 912 L470 886 Z',              // the transom
];

const RainSpecks: React.FC<{fill: string; core?: string}> = ({fill, core}) => {
  const r = rng(11);
  const out: React.ReactNode[] = [];
  for (let i = 0; i < 260; i++) {
    const x = 480 + r() * 1500, y = 690 + r() * 380, s = 1.6 + r() * r() * 6.5;
    out.push(<ellipse key={'d' + i} cx={x} cy={y} rx={s} ry={s * (1 + r() * 0.5)} fill={fill} opacity={0.55 + r() * 0.4} />);
    if (core && s > 3.2) out.push(<circle key={'c' + i} cx={x - s * 0.15} cy={y + s * 0.2} r={s * 0.35} fill={core} opacity={0.7} />);
  }
  for (let i = 0; i < 46; i++) {
    const x = 480 + r() * 1500, y = 690 + r() * 330, l = 14 + r() * 46, w = 1.6 + r() * 2.4;
    out.push(<path key={'s' + i} d={`M${x} ${y} q${(r() - 0.5) * 6} ${l / 2} ${(r() - 0.5) * 4} ${l}`} stroke={fill} strokeWidth={w} strokeLinecap="round" fill="none" opacity={0.6} />);
    out.push(<ellipse key={'h' + i} cx={x} cy={y + l} rx={w * 1.6} ry={w * 2} fill={fill} opacity={0.7} />);
  }
  return <>{out}</>;
};

// ---------- the room ----------
const Room: React.FC = () => (
  <g>
    {/* far wall (old patterned wallpaper, barely there) */}
    <rect width={W} height={H} fill="#2a313d" />
    <rect width={W} height={H} fill="url(#wallPat)" opacity={0.35} />
    <rect x={0} y={0} width={W} height={140} fill="#232a35" />
    <path d="M0 140 L2560 140" stroke="#39414e" strokeWidth={6} />
    {/* crown moulding shadow and a small framed picture above the bed (seen only on TVs) */}
    <rect x={1010} y={250} width={190} height={240} fill="#1b1f26" transform="rotate(-3 1105 370)" />
    <rect x={1026} y={266} width={158} height={208} fill="#3a404a" transform="rotate(-3 1105 370)" />
    <path d="M1040 440 Q1080 360 1110 400 Q1140 330 1170 440 Z" fill="#2c3139" transform="rotate(-3 1105 370)" />
    {/* the left side wall in perspective with the window */}
    <path d="M0 0 L470 0 L470 1180 L0 1440 Z" fill="#232a35" />
    <path d="M470 0 L470 1180" stroke="#171c24" strokeWidth={8} />
    {/* floor (TV view) */}
    <path d="M0 1440 L470 1180 L2560 1180 L2560 1440 Z" fill="#2b2620" />
    {Array.from({length: 14}, (_, i) => {
      const x = 470 + i * 160;
      return <path key={i} d={`M${x} 1180 L${x + (x - 1280) * 0.55} 1440`} stroke="#1d1914" strokeWidth={3} />;
    })}
  </g>
);

const Outside: React.FC = () => {
  const r = rng(5);
  return (
    <g>
      <defs>
        <linearGradient id="night" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3c5378" /><stop offset="0.55" stopColor="#6b84a8" /><stop offset="1" stopColor="#2d3a4f" />
        </linearGradient>
        <radialGradient id="moonGlow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#f2f6ff" stopOpacity="1" /><stop offset="0.12" stopColor="#dfe8f8" stopOpacity="0.85" />
          <stop offset="0.45" stopColor="#a9bddb" stopOpacity="0.25" /><stop offset="1" stopColor="#a9bddb" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x={0} y={-120} width={420} height={820} fill="url(#night)" />
      <circle cx={260} cy={170} r={330} fill="url(#moonGlow)" />
      {/* drifting cloud bank over the moon */}
      <ellipse cx={170} cy={250} rx={240} ry={46} fill="#5d7192" opacity={0.7} />
      <ellipse cx={330} cy={300} rx={200} ry={38} fill="#4d5f7e" opacity={0.6} />
      {/* bare tree outside, swaying */}
      <path d="M60 700 L80 520 Q90 430 140 360 L150 300 M80 520 Q30 450 10 380 M110 430 Q190 400 260 330 M140 360 Q120 270 160 180 M190 395 Q250 410 330 380 M160 250 Q210 200 250 120 M230 350 Q280 300 300 230"
        stroke="#141a24" strokeWidth={9} fill="none" strokeLinecap="round" />
      <path d="M160 180 Q150 120 175 70 M250 120 Q280 90 300 40 M300 230 Q340 210 380 160 M10 380 Q-10 330 0 290 M330 380 Q370 370 410 340 M260 330 Q300 320 330 300"
        stroke="#141a24" strokeWidth={4} fill="none" strokeLinecap="round" />
      {/* roofline of the house next door */}
      <path d="M0 640 L120 560 L300 600 L420 590 L420 720 L0 720 Z" fill="#1a212d" />
      <rect x={210} y={620} width={38} height={30} fill="#d9a35b" opacity={0.55} />
      {/* rain outside */}
      {Array.from({length: 120}, (_, i) => {
        const x = r() * 430, y = -100 + r() * 800, l = 30 + r() * 50;
        return <path key={i} d={`M${x} ${y} l${-l * 0.08} ${l}`} stroke="#dbe6f5" strokeWidth={1.4} opacity={0.18 + r() * 0.2} />;
      })}
    </g>
  );
};

// the window on the side wall (perspective: near edge at x≈40, far edge at x≈410)
const WIN_CLIP = 'M44 -60 L412 160 L412 652 L44 640 Z';
const Window: React.FC = () => {
  const r = rng(9);
  return (
    <g>
      <defs><clipPath id="winClip"><path d={WIN_CLIP} /></clipPath></defs>
      <g clipPath="url(#winClip)" filter="url(#blurBg)">
        <Outside />
        {/* water drops and runs on the glass */}
        {Array.from({length: 240}, (_, i) => {
          const x = 44 + r() * 370, y = -60 + r() * 720, s = 1.2 + r() * r() * 5;
          return <g key={i}><circle cx={x} cy={y} r={s} fill="#20293a" opacity={0.45} /><circle cx={x - s * 0.3} cy={y - s * 0.3} r={s * 0.45} fill="#eef4ff" opacity={0.55} /></g>;
        })}
        {Array.from({length: 22}, (_, i) => {
          const x = 60 + r() * 340, y = -40 + r() * 500, l = 60 + r() * 160;
          return <path key={'r' + i} d={`M${x} ${y} q${(r() - 0.5) * 10} ${l * 0.5} ${(r() - 0.5) * 8} ${l}`} stroke="#e6eefb" strokeWidth={2.2} opacity={0.35} fill="none" />;
        })}
      </g>
      {/* frame, mullion, transom, sill */}
      <path d={WIN_CLIP} fill="none" stroke="#11151c" strokeWidth={22} />
      <path d="M228 50 L228 646" stroke="#11151c" strokeWidth={18} />
      <path d="M44 300 L412 380" stroke="#11151c" strokeWidth={14} />
      <path d="M20 640 L430 652 L430 672 L20 668 Z" fill="#1a1f27" />
      <path d="M20 640 L430 652" stroke="#8798b3" strokeWidth={2} opacity={0.5} />
      {/* thin curtain hanging at the near side */}
      <path d="M0 -40 Q40 200 20 400 Q10 560 30 720 L0 720 Z" fill="#1b2028" opacity={0.9} />
      <path d="M412 140 Q440 380 430 700 L470 700 L470 120 Z" fill="#161a21" />
    </g>
  );
};

// ---------- the thing behind him ----------
const Thing: React.FC = () => (
  <g>
    {/* tall thin body rising behind the bed, leaning over him */}
    <g filter="url(#blurMid)">
      <path d="M1880 1180 L1890 760 Q1900 600 1880 520 Q1870 430 1890 300 Q1905 160 1960 60 L2120 60 Q2080 200 2060 330 Q2040 470 2000 560 Q1980 700 1990 1180 Z" fill="#191b20" />
      {/* shoulders hunched forward */}
      <path d="M1700 560 Q1760 480 1880 470 Q1990 465 2040 520 Q2010 560 1950 560 Q1840 560 1760 600 Z" fill="#1c1e23" />
      {/* long neck bending forward and down */}
      <path d="M1856 494 Q1836 540 1826 580 L1858 600 Q1868 552 1894 506 Z" fill="#202227" />
      {/* far arm hanging down behind the headboard */}
      <path d="M1990 540 Q2030 700 2010 880 L2032 884 Q2052 700 2020 530 Z" fill="#17191d" />
    </g>
    {/* its arm: shoulder -> sharp elbow -> forearm down to the drooping wrist (mostly lost in the dark) */}
    <g filter="url(#blurMid)">
      <path d="M1772 508 Q1736 540 1712 588 L1730 602 Q1756 556 1796 524 Z" fill="#1c1e22" />
      <path d="M1712 586 Q1712 640 1722 684 L1750 682 Q1738 640 1732 598 Z" fill="#3a3e44" />
      <ellipse cx={1720} cy={594} rx={11} ry={9} fill="#2a2d32" />
    </g>
    <MonsterHand />
  </g>
);

// smooth closed curve through points (Catmull-Rom)
const spline = (pts: P[], closed = true): string => {
  const n = pts.length, g = (i: number) => pts[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  let d = `M${f1(pts[0])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    const c1: P = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: P = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${f1(c1)} ${f1(c2)} ${f1(p2)}`;
  }
  return d + (closed ? ' Z' : '');
};

// ---------- its hand: bony, long-fingered, hanging over his head (hand space: wrist 0,0, fingers toward +y) ----------
const FINGERS: {mcp: P; ang: number; lens: number[]; bend: number; ws: number[]}[] = [
  {mcp: [-17, 55], ang: -0.24, lens: [34, 23, 17], bend: -0.30, ws: [9.6, 9.0, 7.6, 5.6]},    // little finger
  {mcp: [-6, 63], ang: -0.09, lens: [43, 29, 21], bend: -0.22, ws: [10.6, 9.8, 8.2, 6.0]},     // ring
  {mcp: [5.5, 65], ang: 0.02, lens: [46, 31, 22], bend: -0.17, ws: [11.0, 10.2, 8.6, 6.2]},    // middle
  {mcp: [16.5, 59], ang: 0.15, lens: [42, 28, 20], bend: -0.11, ws: [10.6, 9.8, 8.2, 6.0]},    // index
];
export const MonsterHand: React.FC<{place?: boolean}> = ({place = true}) => {
  const r = rng(77);
  const thumb: P[] = [[15, 8], [26, 31], [30, 51], [29, 66]];
  const fingers = FINGERS.map((f) => {
    const pts = fingerPts(f.mcp, f.ang, f.lens, f.bend);
    const ws = [f.ws[0] + 0.6, f.ws[1] + 1.5, f.ws[2] + 1.0, f.ws[3]];
    return {f, pts, ws, d: tube(pts, ws, 2)};
  });
  // back of the hand, with the skin webbing running down between the finger roots
  const back = spline([[-14, -6], [-18, 16], [-21, 40], [-21.5, 58], [-11.5, 69], [-0.5, 74], [10.8, 72], [21, 62], [24, 42], [21, 16], [15, -6]]);
  const thumbD = tube(thumb, [15.5, 12.6, 10.2, 7.2]);
  const soft = (d: string, col: string, w: number, op: number, dx = 0, blur = 'url(#soft2)') =>
    <path d={d} stroke={col} strokeWidth={w} fill="none" opacity={op} strokeLinecap="round" transform={`translate(${dx} 0)`} filter={blur} />;
  return (
    <g transform={place ? 'translate(1736 680) rotate(24) scale(1.22)' : undefined} filter={place ? 'url(#blurHand)' : undefined}>
      <defs>
        <clipPath id="handClip"><path d={back} /><path d={thumbD} />{fingers.map((x, i) => <path key={i} d={x.d} />)}</clipPath>
        <linearGradient id="mBase" x1="0" y1="0" x2="1" y2="0.35">
          <stop offset="0" stopColor="#9aa0a7" /><stop offset="0.45" stopColor="#80868d" /><stop offset="1" stopColor="#50555b" />
        </linearGradient>
        <linearGradient id="mNail" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4c473f" /><stop offset="0.6" stopColor="#6e665a" /><stop offset="1" stopColor="#8a8070" />
        </linearGradient>
      </defs>
      <g clipPath="url(#handClip)">
        <rect x={-40} y={-20} width={100} height={200} fill="url(#mBase)" />
        {/* the wrist and the back of the hand sit a little deeper in shadow than the fingers */}
        <ellipse cx={0} cy={2} rx={34} ry={22} fill="#3d4147" opacity={0.55} filter="url(#soft6)" />
        {/* thumb: rounded, its far side in shadow */}
        {soft(polyline(thumb), '#3b3f45', 6, 0.55, 4)}
        {soft(polyline(thumb), '#c3c8ce', 3, 0.35, -3.5)}
        {/* tendons and bones under thin skin */}
        {FINGERS.map((f, i) => {
          const x0 = -4.5 + i * 3.2, d = `M${x0} 6 Q${(x0 + f.mcp[0]) / 2 + 1} 30 ${f.mcp[0]} ${f.mcp[1] - 4}`;
          return <g key={'t' + i}>{soft(d, '#3c4046', 3, 0.35, 2, 'url(#soft1)')}{soft(d, '#c1c6cb', 2.2, 0.32, -0.8, 'url(#soft1)')}</g>;
        })}
        {soft('M-12 8 Q-16 26 -9 40 Q-2 49 9 47 Q15 45 18 37', '#5d6a7a', 2.6, 0.32, 0, 'url(#soft1)')}
        {Array.from({length: 8}, (_, i) => <circle key={'s' + i} cx={-14 + r() * 32} cy={8 + r() * 48} r={0.8 + r() * 1.5} fill="#4f545a" opacity={0.35} filter="url(#soft1)" />)}
        {/* each finger: lit edge toward the window, shadow side, bony knuckles, skin folds over the joints */}
        {fingers.map(({f, pts, ws}, i) => {
          const [mcp, pip, dip, tip] = pts;
          const ang = (a: P, b: P) => Math.atan2(b[0] - a[0], b[1] - a[1]);
          const folds = (q: P, dir: number, w: number, n: number, k: string) => Array.from({length: n}, (_, j) => (
            <path key={k + j} d={`M${-w / 2} ${(j - (n - 1) / 2) * 2.2} q${w / 2} ${1.4 + j * 0.4} ${w} ${-0.3}`} stroke="#41464c" strokeWidth={0.75} fill="none" opacity={0.5}
              transform={`translate(${q[0]} ${q[1]}) rotate(${(-dir * 180) / Math.PI})`} />
          ));
          return <g key={'f' + i}>
            {soft(polyline(pts), '#30343a', ws[1] * 0.42, 0.6, ws[1] * 0.42)}
            {soft(polyline(pts), '#bfc5cb', ws[1] * 0.22, 0.38, -ws[1] * 0.26, 'url(#soft1)')}
            <ellipse cx={mcp[0] - 1} cy={mcp[1] - 3} rx={5.4} ry={4} fill="#c0c5ca" opacity={0.36} filter="url(#soft1)" />
            <ellipse cx={pip[0] - 1.2} cy={pip[1]} rx={3.8} ry={2.8} fill="#bfc4c9" opacity={0.32} filter="url(#soft1)" />
            {folds(pip, ang(mcp, pip), ws[1] * 0.7, 3, 'p')}{folds(dip, ang(pip, dip), ws[2] * 0.62, 2, 'd')}
            <ellipse cx={tip[0]} cy={tip[1]} rx={ws[3] * 0.5} ry={ws[3] * 0.7} fill="#2e3237" opacity={0.25} filter="url(#soft1)" />
          </g>;
        })}
      </g>
      {/* long, slightly curved, yellowed nails that follow each finger */}
      {fingers.map(({f, pts}, i) => {
        const [, , dip, tip] = pts;
        const dir = Math.atan2(tip[0] - dip[0], tip[1] - dip[1]) + f.bend * 0.6;
        const nb: P = [dip[0] + (tip[0] - dip[0]) * 0.42, dip[1] + (tip[1] - dip[1]) * 0.42];
        const ne: P = [tip[0] + Math.sin(dir) * 7.5, tip[1] + Math.cos(dir) * 7.5];
        const w = f.ws[3] * 0.8;
        return <g key={'n' + i}>
          <path d={tube([nb, tip, ne], [w, w * 0.98, w * 0.42], 1, true)} fill="url(#mNail)" />
          <path d={polyline([nb, tip, ne], 1)} stroke="#b0a796" strokeWidth={0.8} fill="none" opacity={0.45} transform={`translate(${-w * 0.28} 0)`} />
        </g>;
      })}
      {(() => {
        const [, , ip, tp] = thumb; const dir = Math.atan2(tp[0] - ip[0], tp[1] - ip[1]);
        const nb: P = [ip[0] + (tp[0] - ip[0]) * 0.45, ip[1] + (tp[1] - ip[1]) * 0.45];
        return <path d={tube([nb, tp, [tp[0] + Math.sin(dir) * 6.5, tp[1] + Math.cos(dir) * 6.5]], [5.6, 5.5, 2.4], 1, true)} fill="url(#mNail)" />;
      })()}
    </g>
  );
};

// ---------- its face: barely there — drawn after the darkness so its visibility can be set exactly ----------
export const ThingFace: React.FC<{place?: boolean}> = ({place = true}) => {
  const r = rng(303);
  const clumps: React.ReactNode[] = [];
  // long, thin, black hair hanging straight down from the top of its tilted head (picture space)
  const c = Math.cos(-24 * Math.PI / 180), sn = Math.sin(-24 * Math.PI / 180);
  for (let k = 0; k < 13; k++) {
    const t = Math.PI * (1.08 + (k / 12) * 0.9);                    // along the scalp, left temple -> top -> right side
    const hx = Math.cos(t) * 60, hy = Math.sin(t) * 100 - 4;
    const rx = hx * c - hy * sn, ry = hx * sn + hy * c;
    const len = 90 + r() * 110, tipX = rx + (r() - 0.5) * 16, tipY = ry + len;
    for (let j = 0; j < 12; j++) {
      const sx = rx + (r() - 0.5) * 12, sy = ry + (r() - 0.5) * 6;
      const ex = tipX + (r() - 0.5) * 7, ey = tipY - r() * 24;
      const wv = (r() - 0.5) * 10;
      const lit = r() < 0.12;
      clumps.push(<path key={k + '-' + j} d={`M${sx.toFixed(1)} ${sy.toFixed(1)} C${(sx + wv).toFixed(1)} ${(sy + (ey - sy) * 0.35).toFixed(1)} ${(ex - wv).toFixed(1)} ${(sy + (ey - sy) * 0.7).toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`}
        stroke={lit ? '#2a3038' : '#030304'} strokeWidth={0.6 + r() * 1.3} fill="none" opacity={0.65 + r() * 0.35} strokeLinecap="round" />);
    }
  }
  return (
    <g transform={place ? 'translate(1806 606)' : undefined} filter={place ? 'url(#blurFace)' : undefined} opacity={place ? 0.72 : 1}>
      <defs>
        <radialGradient id="tHead" cx="0.42" cy="0.48" r="0.6">
          <stop offset="0" stopColor="#1d2127" /><stop offset="0.55" stopColor="#111418" /><stop offset="0.85" stopColor="#0a0c0f" stopOpacity="0.7" /><stop offset="1" stopColor="#0a0c0f" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g transform="rotate(-24)">
        {/* the head and long jaw, fading into the dark at the edges */}
        <ellipse cx={0} cy={4} rx={62} ry={104} fill="url(#tHead)" />
        <g filter="url(#soft4)">
          {/* the little light there is comes from the window on the left */}
          <path d="M-46 -14 Q-40 6 -30 14" stroke="#3b424b" strokeWidth={7} fill="none" opacity={0.8} />
          <path d="M-36 -36 Q-22 -42 -6 -38" stroke="#2f353d" strokeWidth={6} fill="none" opacity={0.8} />
          <path d="M-40 30 Q-36 60 -18 84" stroke="#262b32" strokeWidth={6} fill="none" opacity={0.7} />
          <ellipse cx={-3} cy={24} rx={5} ry={4} fill="#3e454e" opacity={0.85} />
        </g>
        {/* sunken sockets, uneven */}
        <g filter="url(#soft3)">
          <ellipse cx={-21} cy={-16} rx={15} ry={13} fill="#000" />
          <ellipse cx={20} cy={-12} rx={16} ry={15} fill="#000" />
        </g>
        {/* pale eyes low in the sockets, looking down at him; one catches the light */}
        <path d="M-29 -11 Q-21 -15 -13 -11 Q-21 -8 -29 -11 Z" fill="#3c434c" opacity={0.75} />
        <circle cx={-23} cy={-11} r={1.9} fill="#000" />
        <circle cx={-21.6} cy={-12.4} r={0.9} fill="#e3eaf3" opacity={0.9} />
        <path d="M13 -6 Q20 -9 27 -6 Q20 -4 13 -6 Z" fill="#262b31" opacity={0.6} />
        {/* long nose */}
        <path d="M-6 -28 Q-8 0 -6 20" stroke="#2a3037" strokeWidth={2.2} fill="none" opacity={0.7} filter="url(#soft1)" />
        <ellipse cx={-7} cy={26} rx={2.2} ry={1.4} fill="#000" /><ellipse cx={3} cy={27} rx={2.2} ry={1.4} fill="#000" />
        {/* the jaw hangs open too far */}
        <path d={spline([[-15, 44], [-4, 41], [8, 43], [14, 54], [12, 72], [2, 84], [-10, 80], [-16, 64]])} fill="#000" filter="url(#soft1)" />
        {[[-12, 45], [-6, 43.5], [0, 43.4], [6, 44.6]].map(([x, y], i) => <path key={i} d={`M${x} ${y} l0.4 ${3 + (i % 2)}`} stroke="#323840" strokeWidth={1.6} opacity={0.6} />)}
        <path d="M-16 46 Q-19 62 -12 78" stroke="#2b3138" strokeWidth={1.6} fill="none" opacity={0.6} filter="url(#soft1)" />
      </g>
      {clumps}
    </g>
  );
};

// ---------- his hair (face space): one clean mass, clumps and strands that flow from the crown ----------
const HAIR_PTS: P[] = [[-128, -38], [-121, -80], [-97, -106], [-50, -121], [0, -125], [52, -121], [97, -106], [124, -82], [132, -44],
  [148, -20], [160, 8], [172, 22], [170, -2], [184, -30], [186, -60], [196, -96], [178, -118], [186, -142], [156, -166], [128, -188],
  [96, -198], [60, -214], [20, -218], [-18, -222], [-58, -208], [-92, -200], [-116, -176], [-136, -160], [-146, -126], [-156, -100],
  [-148, -70], [-140, -52]];
const HAIR_MASS = spline(HAIR_PTS);
const WHORL: P = [40, -265];                 // the crown is out of sight, behind the top of his head
// direction the hair grows at a point: out from the crown, swept toward his right side, the fringe falling forward
const hairDir = (x: number, y: number): P => {
  let dx = x - WHORL[0], dy = y - WHORL[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
  const sw = 0.55; let ux = dx * Math.cos(sw) - dy * Math.sin(sw), uy = dx * Math.sin(sw) + dy * Math.cos(sw);
  if (y > -150 && x < 110) { const k = Math.min(1, (y + 150) / 40); ux = ux * (1 - k) - 0.45 * k; uy = uy * (1 - k) + 0.9 * k; }
  if (x > 110) { const k = Math.min(1, (x - 110) / 40); ux = ux * (1 - k) + 0.75 * k; uy = uy * (1 - k) + 0.55 * k; }
  const m = Math.hypot(ux, uy) || 1; return [ux / m, uy / m];
};
const flow = (x: number, y: number, steps: number, step: number, wob: number, r: () => number): P[] => {
  const pts: P[] = [[x, y]];
  for (let i = 0; i < steps; i++) {
    const [ux, uy] = hairDir(x, y); const n = (r() - 0.5) * wob;
    x += (ux - uy * n) * step; y += (uy + ux * n) * step; pts.push([x, y]);
  }
  return pts;
};
export const Hair: React.FC = () => {
  const r = rng(404);
  const seeds = (n: number) => Array.from({length: n}, () => [-150 + r() * 330, -222 + r() * 120] as P);
  const clumps = seeds(34).map(([x, y], i) => {
    const pts = flow(x, y, 7 + Math.floor(r() * 5), 9, 0.2, r);
    const w = 13 + r() * 9;
    return <path key={'c' + i} d={tube(pts, pts.map((_, j) => w * (1 - (j / pts.length) * 0.85)), 2, false)} fill={['#1c150f', '#221a13', '#261d16'][i % 3]} />;
  });
  const strands = seeds(380).map(([x, y], i) => {
    const pts = flow(x, y, 8 + Math.floor(r() * 10), 7, 0.16, r);
    const e = pts[pts.length - 1];
    const lit = e[0] < -50 || (pts[0][0] < -30 && r() < 0.5);
    const col = r() < 0.12 ? '#0f0b08' : lit && r() < 0.55 ? '#55493f' : r() < 0.5 ? '#2e241c' : '#3a2e25';
    return <path key={'s' + i} d={polyline(pts, 1)} stroke={col} strokeWidth={0.7 + r() * 1.3} fill="none" strokeLinecap="round" opacity={0.75} />;
  });
  // the fringe: thin, clean locks lying on the forehead, plus fine short hairs along the hairline
  const fringe = [[-44, -150], [-26, -154], [-8, -156], [10, -156], [28, -154], [46, -150], [64, -146], [-60, -144]].map(([x, y], i) => {
    const pts = flow(x, y, 6, 7.5 + (i % 3), 0.06, r);
    return <g key={'f' + i}>
      <path d={tube(pts, pts.map((_, j) => 10 * (1 - j / pts.length) + 0.8), 2, false)} fill={i % 2 ? '#211912' : '#2a2018'} />
      <path d={polyline(pts, 1)} stroke="#4f4239" strokeWidth={0.8} fill="none" opacity={0.6} transform="translate(-1.5 0)" />
    </g>;
  });
  const fine = Array.from({length: 40}, (_, i) => {
    const u = i / 39, x = -122 + u * 250, y = -38 - Math.sin(u * Math.PI) * 86 + (r() - 0.5) * 4;
    const [ux, uy] = hairDir(x, y - 12);
    return <path key={'h' + i} d={`M${(x - ux * 4).toFixed(1)} ${(y - uy * 4 - 2).toFixed(1)} l${(ux * 7).toFixed(1)} ${(uy * 7).toFixed(1)}`} stroke="#3a2e26" strokeWidth={0.7} opacity={0.6} />;
  });
  // the slightly messy top: a few short tufts lifting off the upper side
  const tufts = Array.from({length: 9}, (_, i) => {
    const y = -170 + i * 15, x = -146 + Math.abs(i - 4) * 4 + (r() - 0.5) * 6;
    const len = 10 + r() * 18, a = Math.PI + (r() - 0.5) * 0.9;
    return <path key={'t' + i} d={`M${x + 8} ${y} q${Math.cos(a) * len * 0.5} ${Math.sin(a) * len * 0.5 - 3} ${Math.cos(a) * len} ${Math.sin(a) * len}`}
      stroke="#2a2019" strokeWidth={1 + r() * 1.4} fill="none" strokeLinecap="round" opacity={0.8} />;
  });
  return (
    <g>
      <defs>
        <clipPath id="hairClip"><path d={HAIR_MASS} /></clipPath>
        <linearGradient id="hairBase" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#1d1611" /><stop offset="1" stopColor="#0e0a07" /></linearGradient>
      </defs>
      <path d={HAIR_MASS} fill="url(#hairBase)" />
      <g clipPath="url(#hairClip)">
        {clumps}
        {strands}
        {/* moonlight sheen across the side toward the window */}
        <path d="M-150 -40 Q-142 -150 -40 -190 Q30 -206 96 -186" stroke="#8d97a5" strokeWidth={18} fill="none" opacity={0.13} filter="url(#soft4)" />
      </g>
      {fine}
      {fringe}
      {tufts}
    </g>
  );
};

// ---------- the man (face drawn upright, then turned so the crown points at the headboard) ----------
export const Face: React.FC = () => {
  const brow = (side: -1 | 1, raise: number) => {
    const out: React.ReactNode[] = [];
    for (let i = 0; i < 34; i++) {
      const u = i / 33;
      const x = side * (16 + u * 80);
      const y = -52 - raise * (1 - u) * 14 + u * 8 + Math.sin(u * Math.PI) * -6;
      const len = 9 + Math.sin(u * Math.PI) * 6;
      const ang = side * (0.35 + u * 0.4);
      out.push(<path key={i} d={`M${x} ${y + 4} l${Math.sin(ang) * len} ${-Math.cos(ang) * len * 0.55}`}
        stroke="#241b15" strokeWidth={2.1} strokeLinecap="round" opacity={0.85} />);
    }
    return out;
  };
  const lashes = (open: boolean) => {
    const out: React.ReactNode[] = [];
    for (let i = 0; i < 20; i++) {
      const u = i / 19;
      if (open) {
        const x = -22 - u * 58, y = 2 - Math.sin(u * Math.PI) * 21 - (u > 0.9 ? 2 : 0);
        out.push(<path key={i} d={`M${x} ${y} q${-4 - u * 6} -6 ${-6 - u * 8} -12`} stroke="#120d0a" strokeWidth={1.6} fill="none" strokeLinecap="round" />);
      } else {
        const x = 20 + u * 60, y = 3 + Math.sin(u * Math.PI) * 7;
        out.push(<path key={i} d={`M${x} ${y} q${3 + u * 4} 5 ${4 + u * 7} 9`} stroke="#120d0a" strokeWidth={1.6} fill="none" strokeLinecap="round" />);
      }
    }
    return out;
  };
  return (
    <g>
      <defs>
        <linearGradient id="skin" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#d2c4b9" /><stop offset="0.4" stopColor="#b8a79b" /><stop offset="0.75" stopColor="#8a7a70" /><stop offset="1" stopColor="#5b4d46" />
        </linearGradient>
        <clipPath id="headClip"><path d="M0 -178 C72 -178 124 -128 126 -58 C128 0 124 50 114 104 L80 190 L-80 190 L-114 104 C-124 50 -128 0 -126 -58 C-124 -128 -72 -178 0 -178 Z" /></clipPath>
        <clipPath id="openEyeClip"><path d="M-21 3 Q-36 -21 -54 -21 Q-72 -20 -82 -1 Q-70 15 -52 16 Q-32 15 -21 3 Z" /></clipPath>
        <radialGradient id="iris" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#1c140e" /><stop offset="0.42" stopColor="#4a3524" /><stop offset="0.8" stopColor="#6b5039" /><stop offset="1" stopColor="#1f1610" />
        </radialGradient>
        <linearGradient id="sclera" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8f9297" /><stop offset="0.35" stopColor="#d8dbe0" /><stop offset="1" stopColor="#c4c4c6" />
        </linearGradient>
      </defs>
      {/* head */}
      <g clipPath="url(#headClip)">
        <rect x={-140} y={-200} width={280} height={400} fill="url(#skin)" />
        {/* soft form shading: lit from lower-left (the window), dark toward the pillow side */}
        <g filter="url(#soft14)">
          <ellipse cx={95} cy={-20} rx={60} ry={150} fill="#3e322d" opacity={0.75} />
          <ellipse cx={-30} cy={-95} rx={70} ry={30} fill="#e0d6ce" opacity={0.35} />
          <ellipse cx={-52} cy={-14} rx={46} ry={30} fill="#6d5a52" opacity={0.7} />
          <ellipse cx={52} cy={-12} rx={44} ry={28} fill="#4a3a34" opacity={0.75} />
          <ellipse cx={-60} cy={38} rx={50} ry={20} fill="#dccfc5" opacity={0.45} />
          <ellipse cx={-6} cy={20} rx={14} ry={48} fill="#e3d9d1" opacity={0.4} />
          <ellipse cx={18} cy={22} rx={12} ry={46} fill="#5a4a43" opacity={0.55} />
          <ellipse cx={-50} cy={24} rx={40} ry={9} fill="#5c4a44" opacity={0.6} />
          <ellipse cx={50} cy={26} rx={40} ry={10} fill="#3d302b" opacity={0.6} />
        </g>
        {/* skin texture */}
        <rect x={-140} y={-200} width={280} height={400} filter="url(#skinTex)" opacity={0.18} />
        {/* forehead creases (fear lifts the inner brows) */}
        {[-92, -80, -69].map((y, i) => (
          <path key={i} d={`M${-58 + i * 6} ${y + 6} Q-10 ${y - 6} 0 ${y - 7} Q10 ${y - 6} ${58 - i * 6} ${y + 6}`} stroke="#5d4c44" strokeWidth={2.2} fill="none" opacity={0.42} filter="url(#soft1)" />
        ))}
        {/* sweat beads on the forehead */}
        {[[-44, -104, 3.2], [-20, -120, 2.4], [-70, -86, 2.6], [8, -112, 2]].map(([x, y, s], i) => (
          <g key={i}><ellipse cx={x} cy={y} rx={s} ry={s * 1.2} fill="#a8998f" /><circle cx={x - s * 0.3} cy={y + s * 0.3} r={s * 0.45} fill="#f4f7fb" /></g>
        ))}
        {/* soft shadow the fringe casts on the forehead */}
        <path d="M-128 -84 Q-96 -104 -50 -110 Q0 -114 50 -108 Q100 -98 128 -76" stroke="#2a201b" strokeWidth={16} fill="none" filter="url(#soft4)" opacity={0.75} />
        {/* the upper ear (half hidden by hair) */}
        <path d="M-124 -6 Q-140 -12 -142 12 Q-142 40 -126 52" stroke="#7a6a61" strokeWidth={6} fill="#a8978c" />
        {/* brows (inner ends raised) */}
        {brow(-1, 1.2)}{brow(1, 0.9)}
        {/* ---------- OPEN eye (his right, the upper one in the picture) ---------- */}
        <path d="M-14 -2 Q-34 -34 -58 -33 Q-84 -30 -92 -4" stroke="#6e5c53" strokeWidth={3} fill="none" opacity={0.7} filter="url(#soft1)" />
        <path d="M-16 4 Q-34 -26 -56 -27 Q-78 -26 -88 -2 Q-72 20 -52 22 Q-30 20 -16 4 Z" fill="#7f6c63" />
        <g clipPath="url(#openEyeClip)">
          <rect x={-90} y={-25} width={75} height={45} fill="url(#sclera)" />
          <ellipse cx={-26} cy={2} rx={7} ry={6} fill="#b07f78" opacity={0.7} />
          <circle cx={-57} cy={6} r={14.5} fill="url(#iris)" />
          {Array.from({length: 26}, (_, i) => {
            const a = (i / 26) * Math.PI * 2;
            return <path key={i} d={`M${-57 + Math.cos(a) * 6.5} ${6 + Math.sin(a) * 6.5} L${-57 + Math.cos(a) * 13.5} ${6 + Math.sin(a) * 13.5}`} stroke="#8a6a4c" strokeWidth={0.9} opacity={0.5} />;
          })}
          <circle cx={-57} cy={6} r={6.4} fill="#050403" />
          {/* lid shadow on the eyeball */}
          <path d="M-90 -25 L-15 -25 L-15 -10 Q-50 -16 -90 -8 Z" fill="#2b2420" opacity={0.55} filter="url(#soft2)" />
          {/* catchlight: the window, with its cross */}
          <rect x={-66} y={9} width={6} height={7} fill="#f4f8ff" />
          <path d="M-63 9 L-63 16 M-66 12.5 L-60 12.5" stroke="#4a5160" strokeWidth={0.9} />
          <circle cx={-48} cy={-1} r={1.6} fill="#ffffff" opacity={0.6} />
        </g>
        <path d="M-16 4 Q-34 -26 -56 -27 Q-78 -26 -88 -2" stroke="#1a120e" strokeWidth={3.6} fill="none" strokeLinecap="round" />
        <path d="M-88 -2 Q-72 20 -52 22 Q-30 20 -16 4" stroke="#6a5249" strokeWidth={1.6} fill="none" />
        <path d="M-84 2 Q-70 18 -52 19.5 Q-32 18 -20 5" stroke="#f0eef0" strokeWidth={1.1} fill="none" opacity={0.6} />
        {lashes(true)}
        {/* lower lid, tired bags */}
        <path d="M-90 8 Q-70 34 -48 34 Q-28 32 -16 16" stroke="#5c4840" strokeWidth={3} fill="none" opacity={0.5} filter="url(#soft2)" />
        {/* ---------- CLOSED eye (his left, pressed toward the pillow) ---------- */}
        <path d="M16 -4 Q36 -24 58 -24 Q80 -22 90 -6" stroke="#4d3d37" strokeWidth={3} fill="none" opacity={0.6} filter="url(#soft1)" />
        <path d="M18 2 Q40 -14 60 -13 Q78 -11 86 2 Q70 12 52 12 Q32 11 18 2 Z" fill="#6e5b53" />
        <path d="M18 3 Q38 12 54 12 Q72 11 86 3" stroke="#160f0b" strokeWidth={3.4} fill="none" strokeLinecap="round" />
        {lashes(false)}
        {[0, 1, 2].map((i) => <path key={i} d={`M${90 + i * 2} ${-2 + i * 7} q8 ${2 + i} 16 ${4 + i * 3}`} stroke="#3e302b" strokeWidth={1.6} fill="none" opacity={0.55} />)}
        <path d="M24 14 Q50 26 80 16" stroke="#3a2d28" strokeWidth={2.4} fill="none" opacity={0.45} filter="url(#soft2)" />
        {/* nose bridge highlight */}
        <path d="M-6 -24 Q-10 10 -12 62" stroke="#efe6de" strokeWidth={6} fill="none" opacity={0.35} filter="url(#soft3)" />
      </g>
      <Hair />
    </g>
  );
};

const Bed: React.FC<{front: boolean}> = ({front}) => front ? (
  <g>
    {/* pillow bulge in front of the lower side of his face */}
    <path d="M1440 1000 Q1450 930 1520 912 Q1600 900 1690 918 Q1780 930 1880 912 L1960 930 L1960 1010 Z" fill="url(#pillow)" />
    <path d="M1460 940 Q1540 906 1640 912" stroke="#f0f4f8" strokeWidth={4} fill="none" opacity={0.5} filter="url(#soft3)" />
    <path d="M1440 946 Q1420 900 1438 880 Q1452 896 1470 930 Z" fill="#6e7681" opacity={0.6} filter="url(#soft3)" />
    {/* the duvet: pulled up over his nose, over the shoulder, down the body to the window */}
    <path d="M0 760 Q80 724 150 736 Q260 754 340 734 Q420 716 500 732 Q600 750 700 740 Q820 728 900 716 Q1040 700 1180 706 Q1290 704 1340 694 Q1392 688 1410 720 Q1420 760 1396 800 Q1376 840 1386 880 Q1400 930 1450 960 L1460 1180 L0 1180 Z" fill="url(#duvet)" />
    {/* soft folds */}
    <g filter="url(#soft6)" opacity={0.85}>
      {[[620, 760, 860, 900], [880, 740, 1080, 860], [1120, 730, 1250, 840], [300, 770, 560, 860], [1240, 760, 1330, 900]].map(([x1, y1, x2, y2], i) => (
        <g key={i}>
          <path d={`M${x1} ${y1} Q${(x1 + x2) / 2 + 30} ${(y1 + y2) / 2 - 20} ${x2} ${y2}`} stroke="#2b323c" strokeWidth={18} fill="none" opacity={0.7} />
          <path d={`M${x1 - 14} ${y1 - 4} Q${(x1 + x2) / 2 + 16} ${(y1 + y2) / 2 - 26} ${x2 - 14} ${y2 - 6}`} stroke="#9aa7b8" strokeWidth={8} fill="none" opacity={0.45} />
        </g>
      ))}
    </g>
    {/* the rolled edge of the duvet at his face */}
    <path d="M1340 694 Q1392 688 1410 720 Q1420 760 1396 800 Q1376 840 1386 880 Q1400 930 1450 960" stroke="#323a45" strokeWidth={26} fill="none" filter="url(#soft2)" />
    <path d="M1342 690 Q1390 684 1404 716 Q1412 756 1390 796 Q1370 838 1380 878" stroke="#b6c2d2" strokeWidth={5} fill="none" opacity={0.65} filter="url(#soft1)" />
    {/* his fingers clutching the edge of the duvet near his face */}
    <g filter="url(#soft1)">
      {[0, 1, 2, 3].map((i) => {
        const y = 802 + i * 27;
        return <g key={i}>
          <path d={`M${1356 - i * 2} ${y} Q${1392 - i * 2} ${y - 4} ${1398 - i * 3} ${y + 12} Q${1396 - i * 3} ${y + 24} ${1376 - i * 2} ${y + 22}`} fill="#a08f84" stroke="#5a4a42" strokeWidth={1.4} />
          <path d={`M${1366 - i * 2} ${y + 2} Q${1386 - i * 2} ${y} ${1392 - i * 3} ${y + 9}`} stroke="#ddd2c9" strokeWidth={2.4} fill="none" opacity={0.7} />
          <ellipse cx={1392 - i * 3} cy={y + 16} rx={4} ry={5} fill="#c7b2a8" opacity={0.8} />
        </g>;
      })}
    </g>
    {/* front of the bed: duvet hanging over the side, the mattress under the pillow (TV view) */}
    <path d="M0 1180 L1460 1180 L1460 1240 Q1000 1262 600 1250 Q300 1240 0 1260 Z" fill="#232831" />
  </g>
) : (
  <g>
    {/* headboard */}
    <rect x={1940} y={540} width={86} height={680} fill="#2c241e" />
    <rect x={1934} y={530} width={98} height={22} rx={6} fill="#3b3028" />
    {/* nightstand + clock */}
    <rect x={2040} y={890} width={300} height={330} fill="#241e19" />
    <rect x={2030} y={878} width={320} height={18} fill="#30271f" />
    {/* mattress side under the pillow */}
    <rect x={1300} y={980} width={660} height={260} fill="#3a414b" />
    {/* the pillow */}
    <path d="M1300 990 Q1290 850 1360 800 Q1420 772 1560 770 Q1700 768 1820 786 Q1940 800 1950 880 Q1958 960 1940 1000 Z" fill="url(#pillow)" />
    <path d="M1620 790 Q1720 800 1800 830 M1700 940 Q1780 900 1880 905 M1560 780 Q1600 760 1700 772" stroke="#8b94a1" strokeWidth={7} fill="none" opacity={0.7} filter="url(#soft4)" />
  </g>
);

const Title: React.FC = () => (
  <div style={{position: 'absolute', left: 560, top: 548, width: 800, textAlign: 'left'}}>
    <div style={{fontFamily: "'Cinzel', serif", fontWeight: 700, fontSize: 78, letterSpacing: '0.16em', color: '#dfe4ec',
      lineHeight: 1, textShadow: '0 0 18px rgba(170,195,230,0.35), 0 3px 10px rgba(0,0,0,0.9)', whiteSpace: 'nowrap'}}>
      ONE EYE OPEN
    </div>
  </div>
);

const Scene: React.FC<{title: boolean}> = ({title}) => (
  <AbsoluteFill style={{background: '#000'}}>
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <defs>
        <filter id="blurBg" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="3.5" /></filter>
        <filter id="blurMid" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.6" /></filter>
        <filter id="blurHand" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="0.9" /></filter>
        <filter id="blurFace" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.5" /></filter>
        <filter id="blurNear" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.4" /></filter>
        <filter id="soft1" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1" /></filter>
        <filter id="soft2" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2" /></filter>
        <filter id="soft3" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3" /></filter>
        <filter id="soft4" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4" /></filter>
        <filter id="soft6" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6" /></filter>
        <filter id="soft14" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14" /></filter>
        <filter id="patchBlur" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="5" /></filter>
        <filter id="beamBlur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="22" /></filter>
        <filter id="skinTex"><feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" seed="3" /><feColorMatrix type="saturate" values="0" /></filter>
        <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="8" /><feColorMatrix type="saturate" values="0" /></filter>
        <pattern id="wallPat" width="90" height="120" patternUnits="userSpaceOnUse">
          <path d="M45 10 Q60 40 45 60 Q30 40 45 10 Z M0 70 Q15 100 0 120 M90 70 Q75 100 90 120" fill="none" stroke="#4a5363" strokeWidth={2} />
        </pattern>
        <linearGradient id="pillow" x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor="#d6dde6" /><stop offset="0.6" stopColor="#b3bcc8" /><stop offset="1" stopColor="#7d8693" />
        </linearGradient>
        <linearGradient id="duvet" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7f8b9b" /><stop offset="0.25" stopColor="#5f6a79" /><stop offset="1" stopColor="#353c47" />
        </linearGradient>
        <linearGradient id="thingSkin" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5d636c" /><stop offset="1" stopColor="#9aa3af" />
        </linearGradient>
        <linearGradient id="beam" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#c8d7ee" stopOpacity="0.22" /><stop offset="1" stopColor="#c8d7ee" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="vig" cx="0.55" cy="0.55" r="0.75">
          <stop offset="0.45" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.85" />
        </radialGradient>
        {/* where the moonlight does NOT fall (white = darkened) */}
        <mask id="shadowM" maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
          <rect width={W} height={H} fill="#fff" />
          <g filter="url(#patchBlur)">
            <path d={PATCH} fill="#000" />
            {MULLIONS.map((d, i) => <path key={i} d={d} fill="#fff" />)}
            <RainSpecks fill="#fff" core="#000" />
          </g>
        </mask>
      </defs>

      <Room />
      <Bed front={false} />
      <Thing />
      <g transform="translate(1430 815) rotate(90)"><Face /></g>
      <Bed front={true} />

      {/* darkness everywhere the moonlight doesn't reach (hue-neutral) */}
      <rect width={W} height={H} fill="#03060b" opacity={0.86} mask="url(#shadowM)" />
      {/* its face, barely there in the dark */}
      <ThingFace />
      {/* the window (it is the light source) and the beam of moonlight in the air */}
      <Window />
      <path d="M412 170 L412 650 L1400 1000 L1500 700 Z" fill="url(#beam)" filter="url(#beamBlur)" opacity={0.55} />
      {Array.from({length: 70}, (_, i) => {
        const r = rng(100 + i);
        const u = r(), v = r();
        const x = 430 + u * 1000, y = 200 + v * 500 + u * 300;
        return <circle key={i} cx={x} cy={y} r={0.8 + r() * 1.6} fill="#dde6f5" opacity={0.15 + r() * 0.3} />;
      })}
      {/* cold grade, grain, vignette */}
      <rect width={W} height={H} fill="#1d3a66" opacity={0.18} style={{mixBlendMode: 'soft-light'}} />
      <rect width={W} height={H} filter="url(#grain)" opacity={0.07} style={{mixBlendMode: 'overlay'}} />
      <rect width={W} height={H} fill="url(#vig)" />
    </svg>
    {title && <Title />}
  </AbsoluteFill>
);

// close-up sheet for checking the parts at large size
export const OneEyeParts: React.FC = () => (
  <AbsoluteFill style={{background: '#596270'}}>
    <svg width={2400} height={1200} style={{position: 'absolute'}}>
      <defs>
        {['soft1:1', 'soft2:2', 'soft3:3', 'soft4:4', 'soft6:6', 'soft14:14'].map((k) => { const [id, v] = k.split(':');
          return <filter key={id} id={id} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={v} /></filter>; })}
        <filter id="skinTex"><feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" seed="3" /><feColorMatrix type="saturate" values="0" /></filter>
      </defs>
      <g transform="translate(420 620) scale(2.2)"><Face /></g>
      <rect x={880} y={0} width={700} height={1200} fill="#c3cad3" />
      <g transform="translate(1180 120) scale(4.4)"><MonsterHand place={false} /></g>
      <rect x={1580} y={0} width={820} height={1200} fill="#05070a" />
      <g transform="translate(1990 520) scale(3.4)" style={{filter: 'brightness(3.2)'}}><ThingFace place={false} /></g>
    </svg>
  </AbsoluteFill>
);

export const OneEyeBanner: React.FC = () => <Scene title />;
export const OneEyeBannerNoText: React.FC = () => <Scene title={false} />;
