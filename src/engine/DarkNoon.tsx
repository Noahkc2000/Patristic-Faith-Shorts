/* DARKNESS AT NOON — the reusable light for "the sun's light failed" (Luke 23:44–45; Matthew 27:45; Mark 15:33) and any
   daytime darkness (a storm deck, judgment, grief at midday). Built from the moment v3 sky (owner 2026-12-10) and promoted to
   the engine after the moment v3.1 analysis (docs/assessment/2026-12-10_moment_v3_1_REVIEW.md: "a backlit failing sun + rim
   light instead of a grey filter"). Everything is OPT-IN; `DarkeningSky` without the new props draws exactly what moment v3
   drew (src/moment/MomentSky.tsx re-exports it).

   THE LOOK (why it beats a grey filter): the darkness is a heavy, low storm deck with FORM (layered cumulus, top-lit toward the
   dim sun), the sun a pale disc high behind thin cloud, a last band of daylight on the far horizon — and the figures are
   BACKLIT: the key comes from behind them (`backlitKeyDir`), so faces sit in a soft dark value while a warm rim traces every
   silhouette (`darkNoonPreset` rim 0.7 + `darkNoonCharLight`). Optional `breakAt`: a bright horizontal break in the cloud low
   behind the cross with faint rays falling from it — a glow BAND, never a disc or ring behind a head (reverence rule).

   USE:
     const P = darkNoonPreset(cam3);                         // backlit for THIS camera (recompute per shot)
     const PL = paintedRig(P);  const cl = darkNoonCharLight(P, cam3);
     <svg><DarkeningSky t={t} dim={0.5} sunX={820} sunY={360} breakAt={{x: 540, y: 1080, w: 520}} /></svg>
     <Stylized3DEnvironment transparent light={PL.light} … characters: <CharacterRig light={cl} formLight … />
   Never put the sun disc or the break directly behind Christ's head (move sunX / breakAt.x so the head sits on cloud). */
import React from 'react';
import {PAINTED_PRESETS, PaintedPreset, paintedCharLight} from './PaintedLight';
import type {Cam3} from './Stylized3DEnvironment';

const rnd = (i: number, k: number) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
type Row = {y: number; n: number; size: number; dark: string; lit: string; haze: number; speed: number; seed: number};

/** `dim` 0 = the light only starting to fail … 1 = deep darkness (the ninth hour). `sun` = screen position of the sun. */
export type CloudBreak = {x: number; y: number; w: number; o?: number};
export const DarkeningSky: React.FC<{t: number; dim?: number; sunX?: number; sunY?: number; sunO?: number; horizon?: number;
  /** opt-in: a bright horizontal break in the cloud deck (low, behind the subject) with faint rays falling from it */
  breakAt?: CloudBreak}> = ({
  t, dim = 0.4, sunX = 820, sunY = 380, sunO = 1, horizon = 1150, breakAt}) => {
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
      {breakAt && <CloudBreakGlow b={breakAt} t={t} k={k} />}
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

/** The break: a long soft slit of pale-gold light in the deck + 5 faint rays fanning DOWN from it (light falls, it never
    radiates around a head). Breathes very slowly (clouds moving across it). */
const CloudBreakGlow: React.FC<{b: CloudBreak; t: number; k: number}> = ({b, t, k}) => {
  const o = (b.o ?? 1) * (1 - 0.35 * k) * (0.9 + 0.1 * Math.sin(t * 0.6));
  return (
    <g style={{mixBlendMode: 'screen'}}>
      <defs>
        <filter id="dnBrk" x="-30%" y="-200%" width="160%" height="500%"><feGaussianBlur stdDeviation="16" /></filter>
        <filter id="dnRay" x="-50%" y="-20%" width="200%" height="140%"><feGaussianBlur stdDeviation="16" /></filter>
        <linearGradient id="dnRayG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F4DFB0" stopOpacity="0.55" /><stop offset="1" stopColor="#F4DFB0" stopOpacity="0" /></linearGradient>
      </defs>
      {/* the slit: several overlapping, uneven pieces (a torn edge in the deck, not one clean oval) */}
      {[[-0.32, 0.0, 0.34, 1.0], [0.05, -0.012, 0.42, 1.15], [0.36, 0.01, 0.22, 0.8], [-0.12, 0.022, 0.2, 0.7]].map(([dx, dy, rw, rh], i) => (
        <ellipse key={i} cx={b.x + dx * b.w} cy={b.y + dy * b.w} rx={b.w * rw} ry={Math.max(6, b.w * 0.03 * rh)} fill="#FFF0CC" opacity={0.7 * o} filter="url(#dnBrk)" />
      ))}
      <ellipse cx={b.x + 0.04 * b.w} cy={b.y - 0.004 * b.w} rx={b.w * 0.24} ry={Math.max(4, b.w * 0.012)} fill="#FFF8E6" opacity={0.85 * o} filter="url(#dnBrk)" />
      {/* light FALLS from it onto the land */}
      {[-2, -1, 0, 1, 2].map((i) => {
        const x0 = b.x + i * b.w * 0.16, spread = i * b.w * 0.3, len = 620 + Math.abs(i) * 80;
        return <path key={i} d={`M ${x0 - 22} ${b.y} L ${x0 + 22} ${b.y} L ${x0 + spread + 90} ${b.y + len} L ${x0 + spread - 90} ${b.y + len} Z`}
          fill="url(#dnRayG)" opacity={(0.55 - Math.abs(i) * 0.08) * o} filter="url(#dnRay)" />;
      })}
    </g>
  );
};

/** Key direction that BACKLIGHTS the subject for this camera: from behind the subject (opposite the view direction), high
    (elev 0..1 ≈ how much from above) and a little to one side (side −1 left / +1 right of the camera). */
export const backlitKeyDir = (cam: Cam3, elev = 0.55, side = 1): [number, number, number] => {
  const fx = cam.target[0] - cam.pos[0], fz = cam.target[2] - cam.pos[2], n = Math.hypot(fx, fz) || 1;
  const bx = fx / n, bz = fz / n;                     // from the camera toward the scene = the light comes FROM beyond the subject
  const rx = -bz, rz = bx;                            // camera right (horizontal)
  return [bx * 0.8 + rx * 0.3 * side, elev, bz * 0.8 + rz * 0.3 * side];
};

/** "Darkness at noon" PaintedPreset: a dim, slightly sickly warm key from BEHIND the subject, strong rim, deep cool shadows,
    murky brown-grey distance fog, the storm sky. Pass the shot's camera so the key backlights for that angle. */
export const darkNoonPreset = (cam?: Cam3, over: Partial<PaintedPreset> = {}): PaintedPreset => ({
  ...PAINTED_PRESETS.storm,
  keyDir: cam ? backlitKeyDir(cam) : [0.3, 0.55, -0.78], keyColor: '#E6CFA0', keyI: 1.7,
  hemiSky: '#6A625A', hemiGround: '#2E2822',
  litTint: [1.02, 0.94, 0.82], shadowTint: [0.62, 0.66, 0.8], shadowVal: 0.4, skyAmb: [0.86, 0.88, 0.98], groundBounce: [0.98, 0.9, 0.8],
  termTint: [1.25, 0.92, 0.72], termAmt: 0.3, rim: 0.7,
  fog: ['#4E4640', '#5E544A', '#7A6C58'], fogNear: 7, fogFar: 70, fogAmt: 0.92,
  clouds: 0.3, gobo: 0, sky: 'storm', bg: '#5E544A',
  ...over,
});

/** CharacterRig `light` for a darkness-at-noon shot: the rim sits on the edge facing the backlight, strong. */
export const darkNoonCharLight = (preset: PaintedPreset, cam: Cam3) => paintedCharLight(preset, cam, 1.0);
