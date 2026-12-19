/* ART FOR THE NET AND THE BOAT (Ultra T16): a fishing boat cut across (so its lean is seen), a net drawn along any
   path with its knots, floats and fish riding the NET (not the screen), the heap on the deck, the lake, the drips. */
import React from 'react';
import {V2, h01} from './Bake';
import {NetNow, NetPlan, Ruler, along, netAt, ruler} from './Net';

const INK = '#1B1611';
const WOODC = {cut: '#CFA76E', plank: '#8F6A3E', in: '#A27C4C', dark: '#5E4326', hold: '#2B2018'};
export const BOAT = {c: -206, railY: -246, deckY: 0, wl: 130};
const HALF: V2[] = [[478, -246], [492, -120], [486, 0], [462, 130], [400, 250], [270, 330], [90, 372], [0, 380]];   // right side: [from the middle, y]
const sideOf = (sgn: number, inset: number): V2[] => HALF.map(([x, y], i) => [BOAT.c + sgn * Math.max(0, x - inset * (i < 5 ? 1 : 0.6)), y - (i >= 5 ? inset * 0.9 : 0)] as V2);
const smoothD = (pts: V2[], close = false) => {
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length - 1; i++) { const m: V2 = [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2]; d += `Q${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`; }
  const l = pts[pts.length - 1]; return d + `L${l[0].toFixed(1)} ${l[1].toFixed(1)}` + (close ? 'Z' : '');
};
const outer = [...sideOf(-1, 0), ...sideOf(1, 0).reverse().slice(1)], inner = [...sideOf(-1, 22), ...sideOf(1, 22).reverse().slice(1)];
export const HULL_INNER_D = smoothD(inner) + 'Z';
const ringD = smoothD(outer) + `L${inner[inner.length - 1][0]} ${inner[inner.length - 1][1]}` + smoothD([...inner].reverse()).replace('M', 'L') + 'Z';

/** the boat cut across, seen from astern, in its OWN frame (the deck is y = 0). Rotate the group to lean it. */
export const BoatSection: React.FC = () => {
  const xl = BOAT.c - 458, xr = BOAT.c + 458;
  return (
    <g>
      {/* the inside of the hull beyond the cut: planking that runs away toward the bow */}
      <path d={HULL_INNER_D} fill={WOODC.in} />
      {[-170, -90, -30].map((y) => <path key={y} d={`M${xl + 6} ${y} H${xr - 6}`} stroke={WOODC.dark} strokeWidth={2.4} opacity={0.45} />)}
      {/* below the deck: the dark hold, with a few ballast stones */}
      <clipPath id="holdClip"><path d={HULL_INNER_D} /></clipPath>
      <g clipPath="url(#holdClip)">
        <rect x={xl - 40} y={12} width={1000} height={400} fill={WOODC.hold} />
        {Array.from({length: 9}, (_, i) => <ellipse key={i} cx={BOAT.c - 230 + i * 58 + 14 * h01(i)} cy={338 - 16 * h01(i * 3)} rx={30 + 10 * h01(i * 5)} ry={18} fill="#5B5346" stroke={INK} strokeWidth={2.5} />)}
        {[-300, -150, 0, 150, 300].map((x) => <rect key={x} x={BOAT.c + x - 7} y={14} width={14} height={380} fill={WOODC.dark} opacity={0.55} />)}
      </g>
      {/* the mast, forward of the cut */}
      <rect x={BOAT.c - 13} y={-1500} width={26} height={1500} fill={WOODC.plank} stroke={INK} strokeWidth={4} />
      <path d={`M${BOAT.c - 330} -1010 L${BOAT.c + 330} -1050`} stroke={INK} strokeWidth={22} strokeLinecap="round" />
      <path d={`M${BOAT.c - 330} -1010 L${BOAT.c + 330} -1050`} stroke={WOODC.plank} strokeWidth={14} strokeLinecap="round" />
      <path d={`M${BOAT.c - 300} -1000 Q${BOAT.c - 150} -940 ${BOAT.c} -1008 Q${BOAT.c + 160} -960 ${BOAT.c + 300} -1038 L${BOAT.c + 300} -1052 L${BOAT.c - 300} -1014 Z`} fill="#E6DBC2" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      {[-200, -60, 90, 220].map((x) => <path key={x} d={`M${BOAT.c + x} ${-1012 - x * 0.06} v46`} stroke="#8F6A3E" strokeWidth={5} />)}
      <path d={`M${BOAT.c} -1480 L${xl + 4} ${BOAT.railY + 6} M${BOAT.c} -1480 L${xr - 4} ${BOAT.railY + 6}`} stroke="#6E5B34" strokeWidth={4} fill="none" />
      {/* the deck he stands on */}
      <rect x={xl + 2} y={0} width={xr - xl - 4} height={15} fill={WOODC.plank} stroke={INK} strokeWidth={4} />
      {Array.from({length: 11}, (_, i) => <path key={i} d={`M${xl + 40 + i * 84} 1 v13`} stroke={INK} strokeWidth={1.6} opacity={0.6} />)}
      {/* the cut hull itself: the pale face of the sawn planks and frames */}
      <path d={ringD} fill={WOODC.cut} stroke={INK} strokeWidth={5} strokeLinejoin="round" fillRule="evenodd" />
      {HALF.slice(1, 7).map(([x, y], i) => [-1, 1].map((sg) => <path key={`${i}${sg}`} d={`M${BOAT.c + sg * x} ${y} l${-sg * 21} ${i >= 4 ? -12 : 0}`} stroke={INK} strokeWidth={1.8} opacity={0.55} />))}
      {/* rail caps */}
      {[-1, 1].map((sg) => <rect key={sg} x={BOAT.c + sg * 467 - 17} y={BOAT.railY - 8} width={34} height={14} rx={6} fill={WOODC.plank} stroke={INK} strokeWidth={4} />)}
      {/* the keel */}
      <rect x={BOAT.c - 16} y={372} width={32} height={34} rx={4} fill={WOODC.plank} stroke={INK} strokeWidth={4} />
    </g>
  );
};

/* ---------------- the net ---------------- */
const NETC = {cord: '#BFAE7E', dark: '#6E5B34', cork: '#8A5A33', lead: '#4A4A48'};
const Fish: React.FC<{p: V2; dir: V2; s?: number; flip?: boolean}> = ({p, dir, s = 1, flip}) => {
  const a = (Math.atan2(dir[1], dir[0]) * 180) / Math.PI + (flip ? 180 : 0);
  return (
    <g transform={`translate(${p[0]} ${p[1]}) rotate(${a}) scale(${s})`}>
      <path d="M-22 0 Q-8 -10 12 -4 L24 -10 L21 0 L24 10 L12 4 Q-8 10 -22 0 Z" fill="#C9D3D8" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M-14 -2 Q-2 -6 10 -2" stroke="#7F99A6" strokeWidth={2} fill="none" /><circle cx={-15} cy={-1} r={1.6} fill={INK} />
    </g>);
};
/** a gathered net along a path. `m0` = the net's own ruler reading at the path's first point, `dir` = +1 if the reading
 *  grows along the path, -1 if it falls: knots, floats and fish sit at fixed readings, so they travel with the net. */
export const NetBand: React.FC<{pts: V2[]; m0: number; dir: 1 | -1; w?: number; fish?: boolean; wet?: number}> = ({pts, m0, dir, w = 34, fish = true, wet = 0}) => {
  if (pts.length < 2) return null;
  const r: Ruler = ruler(pts), d = 'M' + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L');
  const at = (m: number) => { const a = (m - m0) * dir; return a >= 0 && a <= r.total ? along(r, a) : null; };
  const lo = Math.min(m0, m0 + dir * r.total), hi = Math.max(m0, m0 + dir * r.total);
  const marks: React.ReactNode[] = [], floats: React.ReactNode[] = [], fishes: React.ReactNode[] = [];
  for (let k = Math.ceil(lo / 15); k * 15 <= hi; k++) {
    const q = at(k * 15); if (!q) continue;
    const n: V2 = [-q.dir[1], q.dir[0]], h = w * 0.42;
    marks.push(<path key={k} d={`M${q.p[0] + n[0] * h - q.dir[0] * 7} ${q.p[1] + n[1] * h - q.dir[1] * 7} L${q.p[0] - n[0] * h + q.dir[0] * 7} ${q.p[1] - n[1] * h + q.dir[1] * 7} M${q.p[0] + n[0] * h + q.dir[0] * 7} ${q.p[1] + n[1] * h + q.dir[1] * 7} L${q.p[0] - n[0] * h - q.dir[0] * 7} ${q.p[1] - n[1] * h - q.dir[1] * 7}`} stroke={NETC.dark} strokeWidth={1.7} opacity={0.8} />);
  }
  for (let k = Math.ceil(lo / 118); k * 118 <= hi; k++) {
    const q = at(k * 118); if (!q) continue;
    const n: V2 = [-q.dir[1], q.dir[0]], a = (Math.atan2(q.dir[1], q.dir[0]) * 180) / Math.PI, sg = dir;
    floats.push(<ellipse key={`f${k}`} cx={q.p[0] - sg * n[0] * w * 0.5} cy={q.p[1] - sg * n[1] * w * 0.5} rx={13} ry={8.5} fill={NETC.cork} stroke={INK} strokeWidth={2.6} transform={`rotate(${a} ${q.p[0] - sg * n[0] * w * 0.5} ${q.p[1] - sg * n[1] * w * 0.5})`} />);
    const q2 = at(k * 118 + 59); if (q2) { const n2: V2 = [-q2.dir[1], q2.dir[0]]; floats.push(<circle key={`s${k}`} cx={q2.p[0] + sg * n2[0] * w * 0.5} cy={q2.p[1] + sg * n2[1] * w * 0.5} r={5.5} fill={NETC.lead} stroke={INK} strokeWidth={2} />); }
  }
  if (fish) for (let k = Math.ceil(lo / 96); k * 96 <= hi; k++) {
    if (h01(k * 7.7) < 0.3) continue;
    const q = at(k * 96 + 40); if (!q) continue;
    const n: V2 = [-q.dir[1], q.dir[0]], o = (h01(k * 3.1) - 0.5) * w * 0.5;
    fishes.push(<Fish key={`h${k}`} p={[q.p[0] + n[0] * o, q.p[1] + n[1] * o]} dir={q.dir} s={0.8 + 0.35 * h01(k * 5.3)} flip={h01(k * 9.1) > 0.5} />);
  }
  return (
    <g>
      <path d={d} fill="none" stroke={INK} strokeWidth={w + 6} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={NETC.cord} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
      {wet > 0 && <path d={d} fill="none" stroke="#3E6C80" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={0.22 * wet} />}
      {marks}{fishes}{floats}
    </g>
  );
};
/** the heap of net on the deck: it grows as the net comes in */
export const NetPile: React.FC<{at: V2; hauled: number}> = ({at, hauled}) => {
  const w = 150 + 0.14 * hauled, h = 26 + 0.085 * hauled, x = at[0], y = at[1];
  return (
    <g>
      <path d={`M${x - w / 2} ${y} Q${x - w * 0.42} ${y - h * 0.9} ${x - w * 0.12} ${y - h} Q${x + w * 0.1} ${y - h * 1.16} ${x + w * 0.3} ${y - h * 0.72} Q${x + w * 0.52} ${y - h * 0.3} ${x + w / 2} ${y} Z`} fill={NETC.cord} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <clipPath id="pileClip"><path d={`M${x - w / 2} ${y} Q${x - w * 0.42} ${y - h * 0.9} ${x - w * 0.12} ${y - h} Q${x + w * 0.1} ${y - h * 1.16} ${x + w * 0.3} ${y - h * 0.72} Q${x + w * 0.52} ${y - h * 0.3} ${x + w / 2} ${y} Z`} /></clipPath>
      <g clipPath="url(#pileClip)">
        {Array.from({length: 26}, (_, i) => { const px = x - w / 2 + w * h01(i * 3.3), py = y - h * 1.1 * h01(i * 5.7), a = h01(i) * 3.14; return <path key={i} d={`M${px - 9 * Math.cos(a)} ${py - 9 * Math.sin(a)} L${px + 9 * Math.cos(a)} ${py + 9 * Math.sin(a)} M${px + 9 * Math.sin(a)} ${py - 9 * Math.cos(a)} L${px - 9 * Math.sin(a)} ${py + 9 * Math.cos(a)}`} stroke={NETC.dark} strokeWidth={1.7} opacity={0.8} />; })}
        {Array.from({length: 4}, (_, i) => <path key={`c${i}`} d={`M${x - w / 2} ${y - h * (0.25 + 0.2 * i)} q${w * 0.25} ${-14 - 6 * i} ${w * 0.5} 0 t${w * 0.5} 0`} stroke={NETC.dark} strokeWidth={2.4} fill="none" opacity={0.5} />)}
      </g>
      {hauled > 180 && <ellipse cx={x - w * 0.2} cy={y - h * 0.62} rx={13} ry={8.5} fill={NETC.cork} stroke={INK} strokeWidth={2.6} />}
      {hauled > 420 && <ellipse cx={x + w * 0.2} cy={y - h * 0.5} rx={13} ry={8.5} fill={NETC.cork} stroke={INK} strokeWidth={2.6} transform={`rotate(30 ${x + w * 0.2} ${y - h * 0.5})`} />}
      {hauled > 300 && <Fish p={[x - w * 0.02, y - h * 0.84]} dir={[1, 0.2]} />}
      {hauled > 560 && <Fish p={[x + w * 0.3, y - h * 0.22]} dir={[-1, 0.1]} s={0.9} />}
    </g>
  );
};

/* ---------------- the lake ---------------- */
const waveY = (wl: number, x: number, t: number) => wl + 4 * Math.sin(x / 90 + t * 1.4) + 2.5 * Math.sin(x / 37 - t * 2.1);
export const LakeBack: React.FC<{wl: number; x0?: number; x1?: number}> = ({wl, x0 = -1100, x1 = 1100}) => (
  <g>
    <rect x={x0} y={-2000} width={x1 - x0} height={2000 - 300} fill="#CFE2E8" />
    <path d={`M${x0} -300 V-352 C${x0 + 300} -398 ${x0 + 520} -360 ${x0 + 800} -384 S${x0 + 1300} -430 ${x0 + 1600} -372 S${x1 - 100} -350 ${x1} -366 V-300 Z`} fill="#A9B9A6" />
    <rect x={x0} y={-300} width={x1 - x0} height={wl + 300 + 20} fill="#6FA3B8" />
    {Array.from({length: 12}, (_, i) => <path key={i} d={`M${x0 + (x1 - x0) * h01(i * 2.3)} ${-280 + (wl + 250) * (i / 12) ** 1.3} h${60 + 80 * (i / 12)}`} stroke="#DDEFF3" strokeWidth={2 + 2 * (i / 12)} opacity={0.55} strokeLinecap="round" />)}
  </g>
);
/** the water in FRONT of the cut (it hides what is under the surface, faintly), with the inside of the hull kept dry */
export const LakeFront: React.FC<{wl: number; t: number; hullTransform: string; x0?: number; x1?: number; uid?: string; rings?: {x: number; age: number; r?: number}[]}> = ({wl, t, hullTransform, x0 = -1100, x1 = 1100, uid = 'lk', rings = []}) => {
  const pts: string[] = []; for (let x = x0; x <= x1; x += 24) pts.push(`${x} ${waveY(wl, x, t).toFixed(1)}`);
  return (
    <g>
      <mask id={`${uid}m`}><rect x={x0} y={-200} width={x1 - x0} height={1700} fill="#FFF" /><g transform={hullTransform}><path d={HULL_INNER_D} fill="#000" /></g></mask>
      <g mask={`url(#${uid}m)`}>
        <defs><linearGradient id={`${uid}g`} x1="0" y1="0" x2="0" y2="1" gradientUnits="userSpaceOnUse" gradientTransform={`translate(0 ${wl}) scale(1 700)`}>
          <stop offset="0" stopColor="#4C8CA6" stopOpacity={0.6} /><stop offset="0.5" stopColor="#35708A" stopOpacity={0.86} /><stop offset="1" stopColor="#2A5E77" stopOpacity={0.98} /></linearGradient></defs>
        <path d={`M${pts.join('L')}L${x1} 1400L${x0} 1400Z`} fill={`url(#${uid}g)`} />
        <path d={`M${pts.join('L')}`} fill="none" stroke="#EAF6F8" strokeWidth={4} strokeLinejoin="round" />
        {rings.map((g, i) => { const r = (g.r ?? 8) + 104 * g.age, a = Math.max(0, 1 - g.age / 1.3); return <ellipse key={i} cx={g.x} cy={waveY(wl, g.x, t) + 2} rx={r} ry={r * 0.16} fill="none" stroke="#EAF6F8" strokeWidth={2.6} opacity={0.7 * a} />; })}
      </g>
    </g>
  );
};
export const lakeY = waveY;

/** water running off the net between the surface and the rail: drops that leave the net and FALL (never fade in the air) */
export const NetDrips: React.FC<{plan: NetPlan; t: number; now: NetNow}> = ({plan, t}) => {
  const out: React.ReactNode[] = [], G = 9.8 * 400, step = 0.03;
  for (let k = Math.floor((t - 0.55) / step); k * step <= t; k++) {
    const te = k * step; if (te < 0) continue;
    const s = netAt(plan, te); if (h01(k * 3.7) > 0.3 + 0.7 * s.pull) continue;
    const above = s.pts.filter((p) => p[1] < plan.water - 6); if (above.length < 2) continue;
    const u = Math.pow(h01(k * 9.3), 0.7) * (above.length - 1), i = Math.floor(u), a = above[i], b = above[Math.min(above.length - 1, i + 1)], f = u - i;
    const x0 = a[0] + (b[0] - a[0]) * f + (h01(k * 5.1) - 0.5) * 26, y0 = a[1] + (b[1] - a[1]) * f + 10, age = t - te, y = y0 + 0.5 * G * age * age;
    if (y > plan.water) continue;
    const v = G * age, len = Math.min(16, 3 + v * 0.012);
    out.push(<path key={k} d={`M${x0} ${y - len} V${y}`} stroke="#DDEFF3" strokeWidth={2.6} strokeLinecap="round" />, <path key={`b${k}`} d={`M${x0} ${y - len} V${y}`} stroke="#4F8BA3" strokeWidth={1.2} strokeLinecap="round" />);
  }
  return <g>{out}</g>;
};
