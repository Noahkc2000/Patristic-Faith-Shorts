/* SKY KIT — time-of-day skies, sun/moon, stars, layered clouds lit from the sun side, and landscape ridges with automatic
   atmospheric perspective. Research: docs/research/VISUAL_RESEARCH.md §1–§3.
   Rules baked in: the sky is darkest + most saturated at the zenith and palest at the horizon; a warm forward-scatter glow
   surrounds the sun and spreads along the horizon on the sun's side; far ridges fade toward the HORIZON sky colour (less
   contrast, less saturation, less detail); the side of a peak facing the sun is lit, the other side is in shade; cloud tops
   facing the sun catch light, their bases are flat and darker. */
import React from 'react';
import {uidOf} from '../props/Nature';
import {atmos, fbm1, mixc, ridged1, rnd, shadec} from './noise';

export type TimeOfDay = 'night' | 'blueHour' | 'dawn' | 'golden' | 'day' | 'sunset' | 'storm' | 'overcast';
export type SkyPal = {zenith: string; mid: string; horizon: string; sun: string; glow: string; haze: string; ground: string; cloudLit: string; cloudShade: string; star: number};

/** Palettes measured from reference photos / the owner's background sheets (zenith → horizon; haze = distant land colour). */
export const SKY: Record<TimeOfDay, SkyPal> = {
  night:    {zenith: '#060A1C', mid: '#0F1736', horizon: '#26305A', sun: '#E8ECF6', glow: '#4A5A8A', haze: '#2A3460', ground: '#0C1022', cloudLit: '#3A4670', cloudShade: '#141A34', star: 1},
  blueHour: {zenith: '#121C46', mid: '#2E3C78', horizon: '#C88A8A', sun: '#FFD9B0', glow: '#E8A08A', haze: '#5A5E8A', ground: '#1E2238', cloudLit: '#B88A9A', cloudShade: '#2E3460', star: 0.45},
  dawn:     {zenith: '#2B3A67', mid: '#7A6F9A', horizon: '#F2B48A', sun: '#FFF0C8', glow: '#FFC48A', haze: '#A898B0', ground: '#3A3448', cloudLit: '#FFD0A8', cloudShade: '#6A5E86', star: 0.08},
  golden:   {zenith: '#4A78B8', mid: '#9AB4D0', horizon: '#FBE2B0', sun: '#FFF4D6', glow: '#FFD08A', haze: '#C8B49A', ground: '#6A5236', cloudLit: '#FFE6BE', cloudShade: '#9A8AA0', star: 0},
  day:      {zenith: '#3A7CC8', mid: '#7AB2E2', horizon: '#E6F2FA', sun: '#FFFFFF', glow: '#FFF6DA', haze: '#B8C8D4', ground: '#5E6E3E', cloudLit: '#FFFFFF', cloudShade: '#B4C2D2', star: 0},
  sunset:   {zenith: '#2E2E62', mid: '#B0587A', horizon: '#FFB070', sun: '#FFE2A0', glow: '#FF9A50', haze: '#A06A7A', ground: '#2A1E2E', cloudLit: '#FFA870', cloudShade: '#5A3460', star: 0.05},
  storm:    {zenith: '#1A222C', mid: '#3A4652', horizon: '#6E7A82', sun: '#C8D0D6', glow: '#8A969E', haze: '#56626A', ground: '#141B22', cloudLit: '#6A7680', cloudShade: '#242C36', star: 0},
  overcast: {zenith: '#7A8590', mid: '#9AA4AC', horizon: '#C8CED2', sun: '#F2F2EE', glow: '#E0E2DE', haze: '#A8B0B4', ground: '#4E5648', cloudLit: '#D4D8DA', cloudShade: '#8A949C', star: 0},
};

/** The sky behind everything. `horizon` = screen y of the horizon (eye height). Sun at (sunX, sunY); below the horizon only
    its glow shows. Stars twinkle (night / blue hour). */
export const TimeSky: React.FC<{tod: TimeOfDay; t?: number; w?: number; h?: number; horizon?: number; sunX?: number; sunY?: number; sunR?: number; moon?: boolean; seed?: string}> =
  ({tod, t = 0, w = 1080, h = 1920, horizon = 1100, sunX = 760, sunY = 900, sunR = 46, moon = false, seed = 'sky'}) => {
  const P = SKY[tod];
  const id = uidOf();
  const showSun = sunY < horizon + sunR && tod !== 'storm' && tod !== 'overcast' && tod !== 'night';
  return (
    <g>
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2={horizon} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={P.zenith} /><stop offset="0.55" stopColor={P.mid} /><stop offset="1" stopColor={P.horizon} />
        </linearGradient>
        <radialGradient id={`${id}m`} cx={sunX} cy={sunY} r={h * 0.55} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={P.glow} stopOpacity={0.85} /><stop offset="0.18" stopColor={P.glow} stopOpacity={0.4} /><stop offset="0.6" stopColor={P.glow} stopOpacity={0.08} /><stop offset="1" stopColor={P.glow} stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${id}b`} cx={sunX} cy={horizon} r={w * 1.1} gradientUnits="userSpaceOnUse" gradientTransform={`translate(0 ${horizon * 0.82}) scale(1 0.18)`}>
          <stop offset="0" stopColor={P.glow} stopOpacity={0.55} /><stop offset="1" stopColor={P.glow} stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${id}d`}><stop offset="0" stopColor={P.sun} /><stop offset="0.7" stopColor={P.sun} /><stop offset="1" stopColor={P.sun} stopOpacity={0} /></radialGradient>
      </defs>
      <rect x={-200} y={-200} width={w + 400} height={horizon + 400} fill={`url(#${id}s)`} />
      {P.star > 0 && Array.from({length: 160}).map((_, i) => {
        const y = rnd(`${seed}sy${i}`) ** 1.6 * horizon * 0.85;
        const tw = 0.55 + 0.45 * Math.sin(t * (1.5 + rnd(`${seed}st${i}`) * 3) + i);
        const r = 0.8 + rnd(`${seed}sr${i}`) ** 3 * 2.4;
        return <circle key={i} cx={rnd(`${seed}sx${i}`) * w} cy={y} r={r} fill="#F4F2FF" opacity={P.star * tw * (1 - y / horizon) * 0.95} />;
      })}
      <rect x={-200} y={-200} width={w + 400} height={horizon + 400} fill={`url(#${id}m)`} style={{mixBlendMode: 'screen'}} />
      <rect x={-200} y={horizon - h * 0.25} width={w + 400} height={h * 0.3} fill={`url(#${id}b)`} style={{mixBlendMode: 'screen'}} />
      {showSun && <circle cx={sunX} cy={sunY} r={sunR * 1.25} fill={`url(#${id}d)`} />}
      {moon && <g>
        <circle cx={sunX} cy={sunY} r={sunR * 2.6} fill="#9AA8D0" opacity={0.12} />
        <circle cx={sunX} cy={sunY} r={sunR} fill="#EEF0F6" />
        {[[-0.3, -0.2, 0.22], [0.25, 0.15, 0.16], [-0.05, 0.35, 0.12]].map(([dx, dy, r], i) => <circle key={i} cx={sunX + dx * sunR} cy={sunY + dy * sunR} r={r * sunR} fill="#C8CCDA" opacity={0.6} />)}
      </g>}
    </g>
  );
};

/** A bank of cumulus clouds: FLAT bases (clouds form at one condensation height), puffy tops lit on the sun side, the
    underside a darker tone, farther clouds smaller and hazier. Storm/overcast clouds are drawn soft (blurred, low contrast).
    Drifts slowly with `wind` (px/s; farther layers move slower = parallax). */
export const CloudBank: React.FC<{tod: TimeOfDay; t?: number; y: number; n?: number; s?: number; sunX?: number; sunY?: number; w?: number; wind?: number; depth?: number; seed?: string; o?: number; soft?: boolean}> =
  ({tod, t = 0, y, n = 5, s = 1, sunX = 760, sunY = 300, w = 1080, wind = 6, depth = 0.4, seed = 'cb', o = 1, soft}) => {
  const P = SKY[tod];
  const id = uidOf();
  const isSoft = soft ?? (tod === 'storm' || tod === 'overcast');
  const lit = atmos(P.cloudLit, P.horizon, depth * 0.6), shade = atmos(P.cloudShade, P.horizon, depth * 0.7);
  const mid = mixc(lit, shade, 0.45);
  return (
    <g opacity={o} filter={isSoft ? `url(#${id}b)` : undefined}>
      <defs><filter id={`${id}b`} x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation={10 * s} /></filter></defs>
      {Array.from({length: n}).map((_, i) => {
        const span = w + 900;
        const cx = ((rnd(`${seed}x${i}`) * span + t * wind * (1 - depth * 0.7)) % span) - 450;
        const base = y + (rnd(`${seed}y${i}`) - 0.5) * 70 * s;
        const sc = s * (0.65 + rnd(`${seed}s${i}`) * 0.7);
        const W = 230 * sc;
        const k = 9;
        const puffs = Array.from({length: k}).map((__, j) => {
          const u = j / (k - 1) - 0.5;                                    // −0.5 … 0.5 across the cloud
          const tall = Math.cos(u * Math.PI) ** 0.8;                      // tallest in the middle
          const r = (34 + 70 * tall + rnd(`${seed}p${i}${j}`) * 26) * sc;
          return {x: cx + u * W * 2 + (rnd(`${seed}q${i}${j}`) - 0.5) * 20 * sc, y: base - r * (0.35 + 0.5 * tall), r};
        });
        // a second row of smaller puffs on top for a cauliflower crown
        const crown = puffs.filter((_, j) => j > 1 && j < k - 2 && rnd(`${seed}c${i}${j}`) > 0.35).map((p, j) => ({x: p.x + (rnd(`${seed}d${i}${j}`) - 0.5) * 30 * sc, y: p.y - p.r * 0.75, r: p.r * 0.62}));
        const all = [...puffs, ...crown];
        const toward = Math.sign(sunX - cx) || 1;
        const above = sunY < base;
        const cid = `${id}c${i}`;
        return (
          <g key={i}>
            <defs><clipPath id={cid}><rect x={cx - W * 2} y={base - 900 * sc} width={W * 4} height={900 * sc} /></clipPath>
              <clipPath id={`${cid}u`}>{all.map((p, j) => <circle key={j} cx={p.x} cy={p.y} r={p.r} />)}</clipPath></defs>
            <g clipPath={`url(#${cid})`}>
              {all.map((p, j) => <circle key={j} cx={p.x} cy={p.y} r={p.r} fill={shade} />)}
              {all.map((p, j) => <circle key={`m${j}`} cx={p.x + toward * p.r * 0.1} cy={p.y - p.r * (above ? 0.14 : 0.04)} r={p.r * 0.9} fill={mid} />)}
              {all.map((p, j) => <circle key={`l${j}`} cx={p.x + toward * p.r * 0.22} cy={p.y - p.r * (above ? 0.3 : 0.12)} r={p.r * 0.7} fill={lit} />)}
              <rect x={cx - W * 2} y={base - 26 * sc} width={W * 4} height={26 * sc} fill={shade} opacity={0.55} clipPath={`url(#${cid}u)`} />
            </g>
          </g>
        );
      })}
    </g>
  );
};

/** Mountain / hill ranges with real atmospheric perspective. Layer 0 = farthest (tallest, palest), the last = nearest
    (lowest, darkest, most contrast). Mountains = a broad smooth envelope + ridged detail (sharp crests, never a comb);
    hills = smooth fBm. Faces turned away from the sun are shaded (soft gradient down the slope), the sun-facing crest gets a
    thin rim light, snow sits only on the high far ranges above `snowLine` (fraction from the peak down). */
export const Ridges: React.FC<{y: number; layers?: number; amp?: number; spacing?: number; near: string; haze: string; sunX?: number; kind?: 'mountains' | 'hills'; w?: number; seed?: string; snowLine?: number; dx?: number; scale?: number; rim?: string}> =
  ({y, layers = 4, amp = 260, spacing = 70, near, haze, sunX = 760, kind = 'hills', w = 1080, seed = 'rg', snowLine = 0, dx = 0, scale = 1, rim = '#FFF0D0'}) => {
  const id = uidOf();
  const out: React.ReactNode[] = [];
  for (let L = 0; L < layers; L++) {
    const depth = 1 - L / Math.max(1, layers - 1);            // 1 = far, 0 = near
    const base = y + L * spacing;
    const A = amp * (0.45 + 0.55 * depth) * scale;
    const par = dx * (0.2 + 0.8 * (1 - depth));               // parallax: near layers move more
    const pts: [number, number][] = [];
    const N = 140;
    for (let i = 0; i <= N; i++) {
      const x = -60 + ((w + 120) * i) / N;
      const u = (x + par) / w;
      let hgt: number;
      if (kind === 'mountains') {
        const env = 0.5 + 0.5 * fbm1(u * 1.6 + L * 3.1, `${seed}e${L}`, 3);          // 1–2 big massifs per screen
        const det = ridged1(u * 4.2 + L * 1.7, `${seed}${L}`, 4);                     // crests and gullies
        hgt = Math.max(0, env * 0.75 + det * 0.45 - 0.15);
      } else {
        hgt = 0.5 + 0.5 * fbm1(u * 2.2 + L * 2.3, `${seed}${L}`, 4);
      }
      pts.push([x, base - hgt * A]);
    }
    const col = atmos(near, haze, depth * 0.95);
    const shadeCol = atmos(shadec(near, 0.6), haze, depth * 0.95);
    const ridge = pts.map(([x, yy]) => `${x.toFixed(1)} ${yy.toFixed(1)}`).join(' L ');
    const fill = `M -60 2400 L ${ridge} L ${w + 60} 2400 Z`;
    out.push(<path key={`r${L}`} d={fill} fill={col} />);
    // shaded faces, painted the way a background artist does it: from every prominent peak, a facet runs down the side
    // turned away from the sun to the next valley; its inner edge drops diagonally from the peak (follows the gully)
    const drop = A * 0.75;
    const polys: string[] = [];
    for (let i = 2; i < N - 2; i++) {
      const [px, py] = pts[i];
      if (!(py <= pts[i - 1][1] && py <= pts[i + 1][1] && py < pts[i - 2][1] && py < pts[i + 2][1])) continue;
      const away = sunX > px ? -1 : 1;
      let j = i; while (j + away > 0 && j + away < N && pts[j + away][1] >= pts[j][1] - 0.5) j += away;
      const [vx, vy] = pts[j];
      if (vy - py < A * 0.06 || Math.abs(j - i) < 3) continue;                  // not a real peak
      const seg = away > 0 ? pts.slice(i, j + 1) : pts.slice(j, i + 1).reverse();
      const qx = px + (vx - px) * 0.18, qy = vy + (vy - py) * 0.9 + 20;
      const wob = (k: number) => fbm1(k * 0.9 + i, `${seed}w${L}`, 2) * 10;
      const inner = Array.from({length: 6}).map((_, k) => { const f = (k + 1) / 7; return [px + (qx - px) * f + wob(k), py + (qy - py) * f] as [number, number]; });
      polys.push('M ' + [...seg, [vx, qy] as [number, number], ...inner.reverse()].map(([a2, b2]) => `${a2.toFixed(1)} ${b2.toFixed(1)}`).join(' L ') + ' Z');
    }
    const gid = `${id}g${L}`;
    out.push(<defs key={`d${L}`}><linearGradient id={gid} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={shadeCol} stopOpacity={0.95} /><stop offset="0.55" stopColor={shadeCol} stopOpacity={0.6} /><stop offset="1" stopColor={shadeCol} stopOpacity={0} /></linearGradient>
      <clipPath id={`${gid}c`}><path d={fill} /></clipPath></defs>);
    out.push(<g key={`s${L}`} clipPath={`url(#${gid}c)`}>{polys.map((d, k) => <path key={k} d={d} fill={`url(#${gid})`} />)}</g>);
    if (snowLine > 0 && kind === 'mountains' && depth >= 0.45) {
      const top = Math.min(...pts.map((p) => p[1]));
      const line = top + (base - top) * snowLine;
      const snow = atmos('#F4F6FA', haze, depth * 0.75);
      const snowSh = atmos('#AEBCD4', haze, depth * 0.75);
      const sid = `${id}n${L}`;
      // snow edge is ragged: follows gullies rather than a ruler line
      const edge = Array.from({length: 60}).map((_, k) => { const x = -60 + ((w + 120) * k) / 59; return `${x.toFixed(1)} ${(line + fbm1(x / 40, `${seed}sn${L}`, 3) * 22).toFixed(1)}`; }).join(' L ');
      out.push(<defs key={`sd${L}`}><clipPath id={sid}><path d={`M -60 -400 L ${w + 60} -400 L ${w + 60} ${line} L ${edge.split(' L ').reverse().join(' L ')} Z`} /></clipPath></defs>);
      out.push(<g key={`sn${L}`} clipPath={`url(#${sid})`}><path d={fill} fill={snow} /><g clipPath={`url(#${gid}c)`}>{polys.map((d, k) => <path key={k} d={d} fill={snowSh} opacity={0.85} />)}</g></g>);
    }
    if (depth < 0.6) out.push(<path key={`e${L}`} d={`M ${ridge}`} fill="none" stroke={mixc(col, rim, 0.5)} strokeWidth={2} opacity={0.65} />);
    out.push(<defs key={`hd${L}`}><linearGradient id={`${gid}h`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={haze} stopOpacity={0} /><stop offset="1" stopColor={haze} stopOpacity={0.2 + 0.25 * depth} /></linearGradient></defs>);
    out.push(<rect key={`h${L}`} x={-60} y={base - A * 0.3} width={w + 120} height={A * 0.3 + spacing} fill={`url(#${gid}h)`} />);
  }
  return <g>{out}</g>;
};
