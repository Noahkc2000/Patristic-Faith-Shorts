/* "What happens the moment you die?" v3 — the sky over Golgotha (owner 2026-12-10: "make the sky around Jesus and the man next
   to him more detailed and better … accurate to what the actual crucifixion is documented to look like").
   ACCURACY: Mark 15:25 — crucified at the third hour (≈ 9 am); Luke 23:44–45 — "it was now about the sixth hour (noon), and
   there was darkness over the whole land until the ninth hour (3 pm), while the sun's light failed". Luke tells the thief's
   request and Jesus' promise just BEFORE that verse, so the scene is MIDDAY with the light failing: a heavy, low storm deck
   rolling in over Jerusalem, the sun a pale dimming disc high in the sky behind thin cloud, a last band of daylight on the far
   horizon. NOT night: no moon, no stars, no halo ring.
   Built as layered cumulus billows (big → medium → small, odd counts, uneven sizes — skill scene-detail §4): each cloud is a
   dark base mass + a lighter top-lit mass shifted toward the sun + a brighter crown on the billows nearest the sun; flat-ish undersides; far
   rows smaller, lower contrast and hazier (aerial perspective). Deterministic (seeded), slow drift. */
import React from 'react';

const rnd = (i: number, k: number) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
type Row = {y: number; n: number; size: number; dark: string; lit: string; haze: number; speed: number; seed: number};

/** `dim` 0 = the light only starting to fail … 1 = deep darkness (the ninth hour). `sun` = screen position of the sun. */
export const DarkeningSky: React.FC<{t: number; dim?: number; sunX?: number; sunY?: number; sunO?: number; horizon?: number}> = ({
  t, dim = 0.4, sunX = 820, sunY = 380, sunO = 1, horizon = 1150}) => {
  const k = Math.max(0, Math.min(1, dim));
  const top = mixHex('#3A3631', '#211E1B', k), mid = mixHex('#5C554C', '#3A342E', k), low = mixHex('#8E806A', '#5E5244', k);
  const band = mixHex('#C9B38A', '#8A7658', k);
  // rows from the far horizon (small, hazy, light) to overhead (huge, dark)
  const rows: Row[] = [
    {y: horizon - 70, n: 9, size: 70, dark: '#6E6558', lit: '#9C9078', haze: 0.55, speed: 3, seed: 1},
    {y: horizon - 210, n: 7, size: 120, dark: '#5A5248', lit: '#8A7E6C', haze: 0.35, speed: 5, seed: 2},
    {y: horizon - 420, n: 5, size: 190, dark: '#47413A', lit: '#776D60', haze: 0.18, speed: 7, seed: 3},
    {y: horizon - 700, n: 5, size: 260, dark: '#38332E', lit: '#645B50', haze: 0.08, speed: 9, seed: 4},
    {y: horizon - 1000, n: 3, size: 340, dark: '#2C2825', lit: '#544C43', haze: 0, speed: 11, seed: 5},
  ];
  const sunVis = sunO * (1 - 0.75 * k);
  return (
    <g>
      <defs>
        <linearGradient id="dsG" x1="0" y1="0" x2="0" y2="1920" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={top} /><stop offset={String((horizon - 500) / 1920)} stopColor={mid} />
          <stop offset={String((horizon - 60) / 1920)} stopColor={low} /><stop offset={String(horizon / 1920)} stopColor={band} />
          <stop offset="1" stopColor={low} />
        </linearGradient>
        <radialGradient id="dsSun" cx={sunX} cy={sunY} r={420} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#F2E2C0" stopOpacity={0.55 * sunVis} /><stop offset="0.35" stopColor="#C8B494" stopOpacity={0.22 * sunVis} />
          <stop offset="1" stopColor="#C8B494" stopOpacity={0} />
        </radialGradient>
        <filter id="dsSoft" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="3" /></filter>
        <filter id="dsLit" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="9" /></filter>
        <filter id="dsSunB" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14" /></filter>
      </defs>
      <rect width={1080} height={1920} fill="url(#dsG)" />
      {/* the failing sun: a pale disc behind thin cloud (no ring, no halo) + the broad glow it still throws on the cloud deck */}
      <rect width={1080} height={1920} fill="url(#dsSun)" />
      <circle cx={sunX} cy={sunY} r={44} fill="#F4E8CC" opacity={0.75 * sunVis} filter="url(#dsSunB)" />
      {rows.map((r) => <CloudRow key={r.seed} row={r} t={t} sunX={sunX} sunY={sunY} sunVis={sunVis} k={k} />)}
      {/* a few thin dark scud streaks under the deck (wind before the storm) */}
      {[0, 1, 2, 3].map((i) => {
        const x = ((rnd(i, 7) * 1500 + t * (24 + i * 6)) % 1700) - 300, y = horizon - 300 - i * 170 - rnd(i, 8) * 60;
        return <ellipse key={i} cx={x} cy={y} rx={240 + rnd(i, 9) * 160} ry={14 + rnd(i, 3) * 10} fill="#2A2622" opacity={0.35} filter="url(#dsLit)" />;
      })}
      {/* the last daylight on the far horizon (the land beyond still lit) */}
      <rect x={0} y={horizon - 40} width={1080} height={70} fill={band} opacity={0.35 * (1 - k * 0.6)} filter="url(#dsLit)" />
    </g>
  );
};

const CloudRow: React.FC<{row: Row; t: number; sunX: number; sunY: number; sunVis: number; k: number}> = ({row, t, sunX, sunY, sunVis, k}) => {
  const span = 1080 + row.size * 4;
  return (
    <g>
      {Array.from({length: row.n}).map((_, i) => {
        const w = row.size * (1.6 + rnd(row.seed * 13 + i, 1) * 1.6);         // uneven cloud sizes
        const x0 = ((i / row.n) * span + rnd(row.seed, i) * row.size + t * row.speed) % span - row.size * 2;
        const y0 = row.y + (rnd(row.seed + 5, i) - 0.5) * row.size * 0.5;
        const nb = 5 + Math.floor(rnd(row.seed + 9, i) * 4) * 2 - 1;            // odd billow counts
        const billows = Array.from({length: nb}).map((__, b) => {
          const u = b / (nb - 1);
          const peak = Math.sin(Math.PI * u) ** 0.7;                            // tallest billows in the middle, off-centre a bit
          const r = row.size * (0.35 + 0.55 * peak * (0.7 + rnd(row.seed * 31 + i, b) * 0.6));
          return {x: x0 + (u - 0.5) * w + (rnd(i, b + 40) - 0.5) * row.size * 0.25, y: y0 - r * 0.55 + (rnd(i, b + 70) - 0.5) * row.size * 0.12, r};
        });
        const flat = y0 + row.size * 0.28;                                       // flat-ish underside
        const dxs = Math.sign(sunX - x0) * row.size * 0.12, dys = -row.size * 0.14;
        const near = Math.max(0, 1 - Math.hypot(x0 - sunX, y0 - sunY) / 700) * sunVis;
        const id = `cr${row.seed}_${i}`;
        return (
          <g key={i} opacity={1 - row.haze * 0.5}>
            <defs><clipPath id={id}><rect x={x0 - w} y={-2000} width={w * 2} height={flat + 2000} /></clipPath></defs>
            <g clipPath={`url(#${id})`}>
              <g filter="url(#dsSoft)">
                {billows.map((b, j) => <circle key={j} cx={b.x} cy={b.y} r={b.r} fill={mixHex(row.dark, '#1E1B18', k * 0.5)} />)}
                <ellipse cx={x0} cy={flat - row.size * 0.12} rx={w * 0.55} ry={row.size * 0.22} fill={mixHex(row.dark, '#1E1B18', k * 0.5)} />
              </g>
              {/* top-lit side (toward the dim sun) */}
              <g filter="url(#dsLit)" opacity={0.85 - k * 0.35}>
                {billows.map((b, j) => <circle key={j} cx={b.x + dxs} cy={b.y + dys} r={b.r * 0.78} fill={row.lit} />)}
              </g>
              {/* a brighter lit crown on the billows nearest the sun (soft, no outlines) */}
              {near > 0.05 && (
                <g filter="url(#dsLit)" opacity={near * 0.55}>
                  {billows.map((b, j) => <circle key={j} cx={b.x + dxs * 1.6} cy={b.y + dys * 1.6} r={b.r * 0.55} fill="#D8CCB0" />)}
                </g>
              )}
            </g>
            {row.haze > 0 && <rect x={x0 - w} y={y0 - row.size * 1.2} width={w * 2} height={row.size * 1.6} fill="#8A7E6A" opacity={row.haze * 0.35} filter="url(#dsLit)" />}
          </g>
        );
      })}
    </g>
  );
};

/* tiny hex mixer */
function mixHex(a: string, b: string, k: number) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((pa >> s) & 255) * (1 - k) + ((pb >> s) & 255) * k);
  return `#${((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1)}`;
}
