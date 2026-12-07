/* STICKMAN VIDEOS — realistic GROUND (owner 2026-12-07: "grass and dirt looking more realistic in all ways").
   What makes ground read as real (WORLD_PHYSICS.md §Ground):
   · PERSPECTIVE — blades, pebbles and clumps shrink toward the horizon and pack tighter until they merge into tone;
   · VALUE + HUE VARIATION — never one flat green: sunlit patches yellower/lighter, clumps darker, bare/worn patches,
     the far field paler and bluer (atmospheric perspective);
   · LIGHT — blade tips catch the light (lighter), bases sit in shade (darker); a soft gradient darker toward the camera;
   · WIND — gusts TRAVEL across the field (phase = k·x − ω·t), tips move more than bases, nothing sways in sync;
   · DIRT — warm base, darker damp areas, pebbles with a lit top + a tiny contact shadow, clods, ruts/footprints that
     follow the perspective, grass tufts invading the edges. */
import React from 'react';

const rnd = (i: number, k: number, seed: number) => {
  const v = Math.sin((i + 1) * 12.9898 * k + seed * 78.233) * 43758.5453;
  return v - Math.floor(v);
};

export type GrassProps = {
  t: number; top: number; bottom?: number; w?: number; seed?: number;
  base?: string; light?: string; dark?: string; far?: string; // colours: mid, sunlit tips, shade, far haze
  wind?: number; // m/s — sway amplitude and gust speed
  density?: number; // blades per row multiplier
  lightFrom?: 'left' | 'right';
  /** ground SCROLL for a camera tracking a moving vehicle: px the ground has moved at depth `refY` (e.g. the runway);
   *  each row moves ∝ its depth (rows nearer than refY faster, farther slower) — perspective parallax. */
  scroll?: number; refY?: number; horizon?: number;
  /** ground speed in px/s at refY → horizontal motion blur per row (fast near rows smear into streaks) */
  speed?: number;
};

export const GrassField: React.FC<GrassProps> = ({t, top, bottom = 1980, w = 1080, seed = 1, base = '#6F8B3A', light = '#B9C766', dark = '#3E5A24', far = '#9DB07A', wind = 4, density = 1, lightFrom = 'right', scroll = 0, refY, horizon, speed = 0}) => {
  const id = `gf${seed}`;
  const hz = horizon ?? top - 120, ry = refY ?? top + 80;
  const par = (y: number) => Math.max(0.2, Math.min(4, (y - hz) / Math.max(1, ry - hz)));
  const wrap = (x: number) => ((((x + 40) % (w + 80)) + (w + 80)) % (w + 80)) - 40;
  const blurDefs: React.ReactNode[] = [];
  const H = bottom - top;
  const rows: React.ReactNode[] = [];
  // perspective rows: depth k 0 (far) → 1 (near); blade height ∝ k^1.4
  const nRows = 34;
  for (let r = 0; r < nRows; r++) {
    const k = Math.pow((r + 1) / nRows, 1.6);
    const y = top + H * k;
    const bh = 6 + 120 * Math.pow(k, 1.4);
    const n = Math.round((26 + 40 * (1 - k)) * density);
    const blades: string[] = [];
    const tips: string[] = [];
    for (let i = 0; i < n; i++) {
      const x = wrap((rnd(i, 1, seed + r) * (w + 80)) - 40 - scroll * par(y));
      const h = bh * (0.55 + 0.7 * rnd(i, 2, seed + r));
      // traveling gust: phase along x, slower big sway + fast flutter, tips bend most
      const gust = Math.sin(x * 0.006 - t * (0.8 + wind * 0.15) + r * 0.3) * 0.5 + 0.5;
      const bend = (wind * 2.2 + 6) * (0.35 + gust) * (h / 100) + Math.sin(t * 7 + i) * 1.2 * (h / 100);
      const lean = (rnd(i, 3, seed + r) - 0.5) * h * 0.35;
      const tipX = x + lean + bend, tipY = y - h;
      const wb = 2 + 7 * k;
      blades.push(`M ${(x - wb).toFixed(1)} ${y.toFixed(1)} Q ${(x + lean * 0.4).toFixed(1)} ${(y - h * 0.55).toFixed(1)} ${tipX.toFixed(1)} ${tipY.toFixed(1)} Q ${(x + lean * 0.4 + wb * 0.6).toFixed(1)} ${(y - h * 0.5).toFixed(1)} ${(x + wb).toFixed(1)} ${y.toFixed(1)} Z`);
      if (rnd(i, 4, seed + r) > 0.55) tips.push(`M ${(x + lean * 0.5 + bend * 0.5).toFixed(1)} ${(y - h * 0.6).toFixed(1)} Q ${(x + lean * 0.8 + bend * 0.8).toFixed(1)} ${(y - h * 0.85).toFixed(1)} ${tipX.toFixed(1)} ${tipY.toFixed(1)}`);
    }
    const shade = r % 3 === 0 ? dark : base;
    const mb = Math.min(70, (speed * par(y)) / 30 * 0.45); // px of smear per frame (shutter ≈ half a frame)
    if (mb > 1.5) blurDefs.push(<filter key={r} id={`${id}m${r}`} x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation={`${mb.toFixed(1)} 0`} /></filter>);
    rows.push(
      <g key={r} filter={mb > 1.5 ? `url(#${id}m${r})` : undefined}>
        <path d={blades.join(' ')} fill={shade} opacity={0.75 + 0.25 * k} />
        <path d={tips.join(' ')} stroke={light} strokeWidth={1 + 2.4 * k} fill="none" strokeLinecap="round" opacity={0.55 + 0.3 * k} />
      </g>,
    );
  }
  // clump/patch variation (soft, low-frequency)
  const patches = Array.from({length: 14}, (_, i) => {
    const k = rnd(i, 5, seed), y = top + H * Math.pow(k, 1.3);
    const s = 0.2 + k;
    return <ellipse key={i} cx={wrap(rnd(i, 6, seed) * w - scroll * par(y))} cy={y} rx={180 * s} ry={34 * s} fill={i % 3 ? dark : light} opacity={i % 3 ? 0.22 : 0.18} />;
  });
  return (
    <g>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1={top} x2="0" y2={bottom} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={far} />
          <stop offset="0.25" stopColor={base} />
          <stop offset="1" stopColor={dark} />
        </linearGradient>
        <linearGradient id={`${id}l`} x1={lightFrom === 'right' ? 1 : 0} y1="0" x2={lightFrom === 'right' ? 0 : 1} y2="0">
          <stop offset="0" stopColor={light} stopOpacity={0.22} />
          <stop offset="1" stopColor={light} stopOpacity={0} />
        </linearGradient>
        <filter id={`${id}b`}><feGaussianBlur stdDeviation={10} /></filter>
        {blurDefs}
      </defs>
      <rect x={-60} y={top} width={w + 120} height={H + 60} fill={`url(#${id}g)`} />
      <g filter={`url(#${id}b)`}>{patches}</g>
      {rows}
      <rect x={-60} y={top} width={w + 120} height={H + 60} fill={`url(#${id}l)`} />
      {/* far edge haze: the field melts into the air */}
      <rect x={-60} y={top - 8} width={w + 120} height={30} fill={far} opacity={0.55} style={{filter: 'blur(6px)'}} />
    </g>
  );
};

export const DirtGround: React.FC<{top: number; bottom?: number; w?: number; seed?: number; base?: string; dark?: string; light?: string; ruts?: boolean; tufts?: boolean; wet?: number}> = ({top, bottom = 1980, w = 1080, seed = 1, base = '#8A6A47', dark = '#5E452C', light = '#B8956A', ruts = false, tufts = true, wet = 0}) => {
  const H = bottom - top;
  const id = `dg${seed}`;
  const pebbles = Array.from({length: 120}, (_, i) => {
    const k = Math.pow(rnd(i, 1, seed), 0.8), y = top + H * k, x = rnd(i, 2, seed) * w;
    const s = (2 + 12 * k) * (0.5 + rnd(i, 3, seed));
    return (
      <g key={i}>
        <ellipse cx={x + s * 0.25} cy={y + s * 0.35} rx={s * 1.1} ry={s * 0.35} fill="#2E2218" opacity={0.35} />
        <ellipse cx={x} cy={y} rx={s} ry={s * 0.62} fill={rnd(i, 4, seed) > 0.5 ? '#9C8E7C' : '#7A6B58'} />
        <ellipse cx={x - s * 0.25} cy={y - s * 0.25} rx={s * 0.5} ry={s * 0.22} fill="#D8CDBB" opacity={0.6} />
      </g>
    );
  });
  const clods = Array.from({length: 18}, (_, i) => {
    const k = rnd(i, 5, seed), y = top + H * k;
    return <ellipse key={i} cx={rnd(i, 6, seed) * w} cy={y} rx={(60 + 160 * k) * (0.5 + rnd(i, 7, seed))} ry={(10 + 26 * k)} fill={i % 2 ? dark : light} opacity={0.28} />;
  });
  return (
    <g>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1={top} x2="0" y2={bottom} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={light} />
          <stop offset="0.35" stopColor={base} />
          <stop offset="1" stopColor={dark} />
        </linearGradient>
        <filter id={`${id}b`}><feGaussianBlur stdDeviation={9} /></filter>
      </defs>
      <rect x={-60} y={top} width={w + 120} height={H + 60} fill={`url(#${id}g)`} />
      <g filter={`url(#${id}b)`}>{clods}</g>
      {wet > 0 && <g filter={`url(#${id}b)`} opacity={wet}>{[0, 1, 2].map((i) => <ellipse key={i} cx={200 + i * 330} cy={top + H * (0.5 + 0.15 * i)} rx={200} ry={40 + 20 * i} fill="#3B2C1E" />)}</g>}
      {ruts && [-1, 1].map((sg) => (
        <path key={sg} d={`M ${540 + sg * 40} ${top} L ${540 + sg * 260} ${bottom} L ${540 + sg * 330} ${bottom} L ${540 + sg * 52} ${top} Z`} fill={dark} opacity={0.35} />
      ))}
      {pebbles}
      {tufts && Array.from({length: 22}, (_, i) => {
        const k = rnd(i, 8, seed), y = top + H * k, x = rnd(i, 9, seed) * w, s = 0.3 + k;
        return <path key={i} d={`M ${x - 14 * s} ${y} Q ${x - 18 * s} ${y - 30 * s} ${x - 26 * s} ${y - 44 * s} M ${x} ${y} Q ${x + 2 * s} ${y - 36 * s} ${x - 4 * s} ${y - 56 * s} M ${x + 12 * s} ${y} Q ${x + 18 * s} ${y - 28 * s} ${x + 30 * s} ${y - 40 * s}`} stroke="#5D7330" strokeWidth={3 * s + 1} fill="none" strokeLinecap="round" />;
      })}
    </g>
  );
};
