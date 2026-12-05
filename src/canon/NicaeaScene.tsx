import React from 'react';
import {random} from 'remotion';
import {TexPath, TexRect} from '../components/Tex';
import {uidOf} from '../props/Nature';

/* NICAEA, AD 325 — establishing shot (owner 2026-12-05: "more effort on the detail… give the scene more feel for Nicaea").
   Seen from a hillside to the south-east, late morning: Lake Ascania (İznik) behind the city with the Bithynian hills beyond,
   the city's famous walls (stone with BRICK BANDS, a tower every ~70 m), a grid of tiled roofs, the imperial palace hall where
   the council met, and a grassy olive-and-cypress hillside in front. Light from the upper right (sun just out of frame).
   Layers far → near: sky + clouds, far hills, near hills, lake (glitter, reflections, floating boats), right hills with groves,
   city, foreground hillside. Everything moves a little (clouds, glitter, boats on springs, smoke, birds, grass in gusts). */

const INK = '#1B1611';
const R = (k: string) => random(`nic-${k}`);
const mixC = (a: string, b: string, k: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return '#' + pa.map((v, i) => Math.round(v + (pb[i] - v) * k).toString(16).padStart(2, '0')).join('');
};

/** A ridge line from summed octaves (fBm-like), sampled every `step` px. */
const ridge = (seed: string, x0: number, x1: number, base: number, amp: number, step = 12): [number, number][] => {
  const ph = [R(seed + 'a') * 6, R(seed + 'b') * 6, R(seed + 'c') * 6, R(seed + 'd') * 6];
  const pts: [number, number][] = [];
  for (let x = x0; x <= x1; x += step) {
    const n = Math.sin(x / 230 + ph[0]) * 0.5 + Math.sin(x / 97 + ph[1]) * 0.3 + (1 - Math.abs(Math.sin(x / 61 + ph[2]))) * 0.25 - 0.1 + Math.sin(x / 23 + ph[3]) * 0.05;
    pts.push([x, base - amp * (0.5 + 0.5 * n)]);
  }
  return pts;
};
const toPath = (pts: [number, number][], bottom: number) => `M ${pts[0][0]} ${bottom} L ${pts.map((p) => `${p[0]} ${p[1].toFixed(1)}`).join(' L ')} L ${pts[pts.length - 1][0]} ${bottom} Z`;

/** A hill range with lit faces (sloping toward the sun, right) and shadowed faces, plus atmospheric haze. */
const Range: React.FC<{seed: string; base: number; amp: number; col: string; lit: string; shade: string; bottom: number; haze?: number; hazeCol?: string; dx?: number}> = ({seed, base, amp, col, lit, shade, bottom, haze = 0, hazeCol = '#CFE0EA', dx = 0}) => {
  const id = uidOf();
  const pts = ridge(seed, -260, 1340, base, amp).map(([x, y]) => [x + dx, y] as [number, number]);
  const d = toPath(pts, bottom);
  // faces: from every peak, the slope toward the sun (right) is lit and the slope away from it (left) is in shade
  const faces: React.ReactNode[] = [];
  const isMax = (i: number) => i > 0 && i < pts.length - 1 && pts[i][1] < pts[i - 1][1] && pts[i][1] <= pts[i + 1][1];
  const isMin = (i: number) => i === 0 || i === pts.length - 1 || (pts[i][1] > pts[i - 1][1] && pts[i][1] >= pts[i + 1][1]);
  for (let p = 1; p < pts.length - 1; p++) {
    if (!isMax(p)) continue;
    let m = p - 1; while (!isMin(m)) m--;
    let n = p + 1; while (!isMin(n)) n++;
    const pk = pts[p];
    const foot = Math.min(bottom, pk[1] + amp * 1.2);
    const left = pts.slice(m, p + 1).map((q) => `${q[0]} ${q[1]}`).join(' L ');
    const right = pts.slice(p, n + 1).map((q) => `${q[0]} ${q[1]}`).join(' L ');
    faces.push(<path key={`s${p}`} d={`M ${left} L ${pk[0] - amp * 0.5} ${foot} L ${pts[m][0] - amp * 0.4} ${foot} Z`} fill={shade} opacity={0.55} />);
    faces.push(<path key={`l${p}`} d={`M ${right} L ${pts[n][0] - amp * 0.4} ${foot} L ${pk[0] - amp * 0.4} ${foot} Z`} fill={lit} opacity={0.4} />);
    // a couple of gullies running down from the peak
    faces.push(<path key={`g${p}`} d={`M ${pk[0]} ${pk[1] + 3} Q ${pk[0] - 6} ${pk[1] + amp * 0.4} ${pk[0] - 16} ${foot}`} fill="none" stroke={shade} strokeWidth={3} opacity={0.45} />);
  }
  return (
    <g>
      <defs>
        <clipPath id={`${id}c`}><path d={d} /></clipPath>
        <linearGradient id={`${id}h`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={hazeCol} stopOpacity={0} /><stop offset="1" stopColor={hazeCol} stopOpacity={haze} /></linearGradient>
        <filter id={`${id}b`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={9} /></filter>
      </defs>
      <path d={d} fill={col} />
      <g clipPath={`url(#${id}c)`}>
        <g filter={`url(#${id}b)`}>{faces}</g>
        <rect x={-300} y={base - amp} width={1700} height={bottom - base + amp} fill={`url(#${id}h)`} />
      </g>
    </g>
  );
};

/** One small fishing boat floating IN the water: bobbing on a spring, a third of the hull under the surface, wobbling reflection. */
const Boat: React.FC<{x: number; y: number; s: number; t: number; seed: number; water: string; sail?: boolean; drift?: number}> = ({x, y, s, t, seed, water, sail = true, drift = 0}) => {
  const bob = Math.sin(t * 1.7 + seed) * 1.6 + Math.sin(t * 2.9 + seed * 2) * 0.7;
  const rock = Math.sin(t * 1.3 + seed * 3) * 3;
  const xx = x + drift * t;
  const hull = 'M -60 -8 Q -50 14 -30 18 L 34 18 Q 56 12 66 -10 Q 30 -2 0 -2 Q -30 -2 -60 -8 Z';
  return (
    <g transform={`translate(${xx} ${y}) scale(${s})`}>
      {/* reflection (flipped, darker, broken into wobbling slices) */}
      <g opacity={0.32}>
        {[0, 1, 2, 3].map((k) => (
          <g key={k} transform={`translate(${Math.sin(t * 3 + k * 1.7 + seed) * 3} ${16 + k * 9})`}>
            <rect x={-60} y={0} width={126} height={6} fill="#2A2018" />
            {sail && k < 3 && <rect x={-14 + k * 6} y={0} width={34 - k * 9} height={6} fill="#C8C0A8" opacity={0.6} transform={`translate(0 ${10 + k * 4})`} />}
          </g>
        ))}
      </g>
      {/* wake: soft ripple ellipses spreading */}
      {[0, 1].map((k) => {
        const p = (t * 0.6 + k * 0.5 + seed) % 1;
        return <ellipse key={k} cx={0} cy={14} rx={70 + p * 60} ry={6 + p * 5} fill="none" stroke="#E8F2F4" strokeWidth={2} opacity={0.35 * (1 - p)} />;
      })}
      <g transform={`translate(0 ${bob}) rotate(${rock})`}>
        {sail && (
          <g>
            <line x1={4} y1={4} x2={4} y2={-92} stroke="#3A2A1C" strokeWidth={4} />
            {/* lateen-style sail on a long yard, lit from the right */}
            <line x1={-46} y1={-30} x2={40} y2={-100} stroke="#3A2A1C" strokeWidth={3} />
            <path d="M -44 -30 L 40 -98 Q 34 -50 30 -8 Q -6 -14 -44 -30 Z" fill="#EDE4CC" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
            <path d="M -44 -30 Q -6 -14 30 -8 Q 10 -22 -44 -30 Z" fill="#B9AE92" opacity={0.7} />
            <path d="M 40 -98 Q 34 -50 30 -8 L 22 -12 Q 26 -54 32 -90 Z" fill="#FFF8E6" opacity={0.7} />
          </g>
        )}
        <path d={hull} fill="#5A3E26" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
        <path d="M -56 -5 Q 0 2 62 -7" fill="none" stroke="#8A6440" strokeWidth={3} />
        {!sail && <g><circle cx={-10} cy={-14} r={7} fill="#3A2A1C" /><rect x={-16} y={-10} width={12} height={10} fill="#7A5A3A" /><line x1={-6} y1={-6} x2={40} y2={10} stroke="#3A2A1C" strokeWidth={3} /></g>}
      </g>
      {/* water over the lower third of the hull (the boat sits IN the lake) + a bright contact line */}
      <path d={`M -80 ${8 + bob * 0.4} Q 0 ${4 + bob * 0.4} 80 ${8 + bob * 0.4} L 80 24 L -80 24 Z`} fill={water} opacity={0.85} />
      <path d={`M -66 ${7 + bob * 0.4} Q 0 ${3 + bob * 0.4} 70 ${7 + bob * 0.4}`} fill="none" stroke="#F2F8F8" strokeWidth={2.5} opacity={0.75} />
    </g>
  );
};

/** Lake Ascania: perspective gradient, summed-wave texture lines spaced by distance, sun glitter column, reflections. */
const Lake: React.FC<{t: number; top: number; bottom: number; sunX: number}> = ({t, top, bottom, sunX}) => {
  const id = uidOf();
  const rows = 26;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}w`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#C6DCE2" />
          <stop offset="0.25" stopColor="#8EB8C8" />
          <stop offset="1" stopColor="#3F7896" />
        </linearGradient>
        <radialGradient id={`${id}g`} cx="0.5" cy="0" r="0.5" fx="0.5" fy="0">
          <stop offset="0" stopColor="#FFF6D8" stopOpacity={0.75} />
          <stop offset="1" stopColor="#FFF6D8" stopOpacity={0} />
        </radialGradient>
        <filter id={`${id}r`}><feGaussianBlur stdDeviation={3} /></filter>
        <filter id={`${id}p`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={14} /></filter>
        <clipPath id={`${id}c`}><rect x={-300} y={top} width={1700} height={bottom - top} /></clipPath>
      </defs>
      <g clipPath={`url(#${id}c)`}>
      <rect x={-300} y={top} width={1700} height={bottom - top} fill={`url(#${id}w)`} />
      {/* cat's paws: darker wind-ruffled patches drifting across the surface */}
      {Array.from({length: 9}).map((_, k) => {
        const d = Math.pow(R(`cp${k}`), 1.2);
        const y = top + 10 + d * (bottom - top - 20);
        return <ellipse key={k} cx={-200 + ((R(`cq${k}`) * 1500 + t * (10 + d * 20)) % 1500)} cy={y} rx={60 + d * 220} ry={3 + d * 16} fill="#2E6482" opacity={0.22} filter={`url(#${id}p)`} />;
      })}
      {/* soft reflection of the far hills just under the far shore */}
      <g opacity={0.28} filter={`url(#${id}r)`}>
        <path d={toPath(ridge('far', -260, 1340, 0, 70).map(([x, y]) => [x, top - y * 0.55 + 4] as [number, number]), top)} fill="#6D86A2" />
      </g>
      {/* broad warm sheen under the sun */}
      <ellipse cx={sunX} cy={top} rx={360} ry={(bottom - top) * 1.1} fill={`url(#${id}g)`} style={{mixBlendMode: 'screen'}} />
      {/* wave rows: each a sum of three directional sines, amplitude and spacing growing toward the viewer */}
      {Array.from({length: rows}).map((_, i) => {
        const d = i / (rows - 1);
        const y = top + 6 + Math.pow(d, 1.6) * (bottom - top - 6);
        const amp = 0.6 + d * 3.2;
        const pts: string[] = [];
        for (let x = -260; x <= 1340; x += 16) {
          const yy = y + amp * (Math.sin(x / (40 + d * 70) + t * (1.1 + d) + i * 1.3) * 0.6 + Math.sin(x / (17 + d * 30) - t * (1.7 + d * 0.6) + i * 0.7) * 0.3 + Math.sin(x / (9 + d * 14) + t * 2.6 + i * 2.1) * 0.1);
          pts.push(`${x} ${yy.toFixed(1)}`);
        }
        // break each row into irregular wave patches (not ruled lines): short segments with random lengths, drifting slowly
        const segs: React.ReactNode[] = [];
        const nSeg = 7 + Math.round(d * 4);
        for (let q = 0; q < nSeg; q++) {
          const len = (8 + R(`sl${i}${q}`) * 10) * (0.5 + d);
          const start = Math.floor(((R(`ss${i}${q}`) * 100 + t * (0.5 + d) * (i % 2 ? 1 : -1)) % 100 + 100) % 100);
          const part = pts.slice(start, start + Math.max(2, Math.round(len)));
          if (part.length < 2) continue;
          segs.push(<path key={`d${q}`} d={`M ${part.join(' L ')}`} fill="none" stroke="#2C5E7C" strokeWidth={0.8 + d * 2.6} strokeLinecap="round" opacity={0.22 + d * 0.14} />);
          segs.push(<path key={`h${q}`} d={`M ${part.join(' L ')}`} fill="none" stroke="#E6F3F6" strokeWidth={0.6 + d * 1.4} strokeLinecap="round" opacity={0.16 + d * 0.1} transform={`translate(${len * 3} ${-1 - d * 2})`} />);
        }
        return <g key={i}>{segs}</g>;
      })}
      {/* sun glitter: short bright streaks that twinkle, dense in a column under the sun, sparse elsewhere */}
      {Array.from({length: 220}).map((_, k) => {
        const d = Math.pow(R(`gy${k}`), 1.3);
        const y = top + 4 + d * (bottom - top - 8);
        const spread = 60 + d * 260;
        const inCol = k < 170;
        const x = inCol ? sunX + (R(`gx${k}`) - 0.5) * 2 * spread : -200 + R(`gx${k}`) * 1500;
        const tw = Math.max(0, Math.sin(t * (5 + R(`gs${k}`) * 6) + R(`gp${k}`) * 20));
        const o = Math.pow(tw, 3) * (inCol ? 0.95 * (1 - Math.abs(x - sunX) / (spread * 1.2)) : 0.4);
        if (o < 0.03) return null;
        return <ellipse key={k} cx={x} cy={y} rx={3 + d * 12} ry={0.8 + d * 1.8} fill="#FFFBEA" opacity={o} />;
      })}
      </g>
    </g>
  );
};

/** An olive tree: twisted grey trunk, silvery-green crown in clumps lit from the right, swaying on a spring. */
const Olive: React.FC<{x: number; y: number; s: number; t: number; seed: number}> = ({x, y, s, t, seed}) => {
  const sw = Math.sin(t * 1.1 + seed) * 1.5 + Math.sin(t * 2.3 + seed * 2) * 0.6;
  const clumps = Array.from({length: 9}).map((_, i) => ({
    cx: (R(`ox${seed}${i}`) - 0.5) * 150,
    cy: -120 - R(`oy${seed}${i}`) * 80,
    r: 34 + R(`or${seed}${i}`) * 26,
  }));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={-14} cy={4} rx={95} ry={14} fill="#1B1208" opacity={0.22} />
      <path d="M -16 2 Q -4 -40 -26 -80 Q -36 -104 -54 -118 M -16 2 Q 2 -50 10 -86 Q 18 -110 44 -124 M 6 2 Q 10 -40 6 -70" fill="none" stroke={INK} strokeWidth={17} strokeLinecap="round" />
      <path d="M -16 2 Q -4 -40 -26 -80 Q -36 -104 -54 -118 M -16 2 Q 2 -50 10 -86 Q 18 -110 44 -124 M 6 2 Q 10 -40 6 -70" fill="none" stroke="#7A6E5E" strokeWidth={10} strokeLinecap="round" />
      <path d="M -12 -6 Q -2 -40 -20 -76" fill="none" stroke="#A89A84" strokeWidth={3} strokeLinecap="round" />
      <g transform={`rotate(${sw} 0 -90)`}>
        {clumps.map((c, i) => <circle key={`o${i}`} cx={c.cx} cy={c.cy} r={c.r + 4} fill={INK} opacity={0.55} />)}
        {clumps.map((c, i) => <circle key={`f${i}`} cx={c.cx} cy={c.cy} r={c.r} fill="#6F8A5C" />)}
        {clumps.map((c, i) => <circle key={`h${i}`} cx={c.cx + c.r * 0.28} cy={c.cy - c.r * 0.3} r={c.r * 0.62} fill="#97AE82" />)}
        {clumps.map((c, i) => <circle key={`s${i}`} cx={c.cx - c.r * 0.3} cy={c.cy + c.r * 0.35} r={c.r * 0.5} fill="#4E6644" opacity={0.6} />)}
        {Array.from({length: 26}).map((_, i) => (
          <ellipse key={`l${i}`} cx={(R(`lx${seed}${i}`) - 0.4) * 170} cy={-200 + R(`ly${seed}${i}`) * 120} rx={6} ry={2.4} fill="#C9D8B6" opacity={0.75}
            transform={`rotate(${R(`lr${seed}${i}`) * 70 - 35} ${(R(`lx${seed}${i}`) - 0.4) * 170} ${-200 + R(`ly${seed}${i}`) * 120})`} />
        ))}
      </g>
    </g>
  );
};

/** A Mediterranean cypress: tall dark flame shape with lit right edge and texture strokes, swaying from the base. */
const Cyp: React.FC<{x: number; y: number; h: number; t: number; seed: number}> = ({x, y, h, t, seed}) => {
  const sw = Math.sin(t * 1.4 + seed) * (h / 60) + Math.sin(t * 2.7 + seed) * (h / 160);
  const w = h * 0.13;
  const d = `M 0 ${-h} Q ${w * 0.9 + sw} ${-h * 0.7} ${w} ${-h * 0.3} Q ${w * 1.05} -6 0 -4 Q ${-w * 1.05} -6 ${-w} ${-h * 0.3} Q ${-w * 0.9 + sw} ${-h * 0.7} 0 ${-h} Z`;
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={-w * 0.6} cy={0} rx={w * 1.6} ry={w * 0.3} fill="#1B1208" opacity={0.25} />
      <path d={d} fill="#1F3426" stroke={INK} strokeWidth={Math.max(2, h / 70)} />
      <path d={`M ${w * 0.15} ${-h * 0.92} Q ${w * 0.75 + sw} ${-h * 0.65} ${w * 0.8} ${-h * 0.3} Q ${w * 0.8} -14 ${w * 0.25} -8`} fill="none" stroke="#3E5E44" strokeWidth={w * 0.35} strokeLinecap="round" opacity={0.85} />
      {Array.from({length: 7}).map((_, i) => {
        const yy = -h * (0.15 + i * 0.11);
        return <path key={i} d={`M ${-w * 0.5} ${yy} Q 0 ${yy - w * 0.35} ${w * 0.55} ${yy}`} fill="none" stroke="#142219" strokeWidth={Math.max(1.5, w * 0.12)} opacity={0.6} />;
      })}
    </g>
  );
};

/** A house in the city grid: plastered walls, small dark windows, a hipped terracotta roof lit from the right. */
const House: React.FC<{x: number; y: number; w: number; h: number; s: number; seed: number}> = ({x, y, w, h, s, seed}) => {
  const wall = ['#E8DCC2', '#DCCCAA', '#EFE6D2', '#D8C29C'][seed % 4];
  const roofH = h * 0.55;
  const ww = w * s, hh = h * s, rh = roofH * s;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-ww / 2} y={-hh} width={ww} height={hh} fill={wall} stroke={INK} strokeWidth={1.4} />
      <rect x={ww * 0.18} y={-hh} width={ww * 0.32} height={hh} fill="#B09A78" opacity={0.35} />
      {ww > 16 && [0, 1].map((k) => <rect key={k} x={-ww / 2 + ww * (0.2 + k * 0.4)} y={-hh * 0.7} width={Math.max(2, ww * 0.12)} height={Math.max(2, hh * 0.22)} fill="#3A2A1E" />)}
      <path d={`M ${-ww / 2 - 2} ${-hh} L ${-ww * 0.2} ${-hh - rh} L ${ww * 0.2} ${-hh - rh} L ${ww / 2 + 2} ${-hh} Z`} fill="#B5603A" stroke={INK} strokeWidth={1.4} strokeLinejoin="round" />
      <path d={`M ${ww * 0.2} ${-hh - rh} L ${ww / 2 + 2} ${-hh} L ${ww * 0.05} ${-hh} Z`} fill="#D9845A" opacity={0.8} />
      <path d={`M ${-ww * 0.2} ${-hh - rh} L ${-ww / 2 - 2} ${-hh} L ${-ww * 0.25} ${-hh} Z`} fill="#7E3A22" opacity={0.6} />
    </g>
  );
};

/** One wall tower: square, ashlar with brick bands, crenellated top, slit windows; lit right face. */
const Tower: React.FC<{x: number; y: number; w: number; h: number}> = ({x, y, w, h}) => {
  const d = `M ${x - w / 2} ${y} L ${x - w / 2} ${y - h} L ${x + w / 2} ${y - h} L ${x + w / 2} ${y} Z`;
  const m = w / 5;
  return (
    <g>
      <path d={d} fill="#CDB892" stroke={INK} strokeWidth={Math.max(1.5, w / 22)} />
      <TexPath d={d} name="stone_ashlar" s={w / 260} o={0.85} />
      {[0.3, 0.55, 0.8].map((k) => <rect key={k} x={x - w / 2} y={y - h * k} width={w} height={Math.max(2, h * 0.05)} fill="#A4583A" opacity={0.85} />)}
      <rect x={x + w * 0.1} y={y - h} width={w * 0.4} height={h} fill="#FFF4D8" opacity={0.18} />
      <rect x={x - w / 2} y={y - h} width={w * 0.22} height={h} fill="#2A1C12" opacity={0.18} />
      {[0, 1, 2].map((k) => <rect key={k} x={x - w / 2 + m * (k * 2)} y={y - h - m * 0.9} width={m} height={m * 0.9} fill="#C2AC86" stroke={INK} strokeWidth={Math.max(1, w / 30)} />)}
      <rect x={x - w * 0.07} y={y - h * 0.68} width={w * 0.14} height={h * 0.16} fill="#2A1C12" />
    </g>
  );
};

/** A stretch of wall between two points (perspective: top follows the line), with brick bands and merlons. */
const WallRun: React.FC<{a: [number, number]; b: [number, number]; h0: number; h1: number}> = ({a, b, h0, h1}) => {
  const d = `M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${b[0]} ${b[1] - h1} L ${a[0]} ${a[1] - h0} Z`;
  const n = Math.max(4, Math.round(Math.abs(b[0] - a[0]) / ((h0 + h1) * 0.22)));
  return (
    <g>
      <path d={d} fill="#C9B48E" stroke={INK} strokeWidth={Math.max(1.5, h0 / 30)} strokeLinejoin="round" />
      <TexPath d={d} name="stone_ashlar" s={(h0 + h1) / 520} o={0.85} />
      {[0.35, 0.7].map((k) => (
        <path key={k} d={`M ${a[0]} ${a[1] - h0 * k} L ${b[0]} ${b[1] - h1 * k} L ${b[0]} ${b[1] - h1 * (k + 0.07)} L ${a[0]} ${a[1] - h0 * (k + 0.07)} Z`} fill="#A4583A" opacity={0.8} />
      ))}
      {Array.from({length: n}).map((_, i) => {
        const k = (i + 0.25) / n;
        const x = a[0] + (b[0] - a[0]) * k;
        const y = a[1] + (b[1] - a[1]) * k - (h0 + (h1 - h0) * k);
        const m = (h0 + (h1 - h0) * k) * 0.14;
        return <rect key={i} x={x} y={y - m} width={m * 1.1} height={m} fill="#BFA982" stroke={INK} strokeWidth={Math.max(0.8, m / 8)} />;
      })}
      <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${b[0]} ${b[1] - h1 * 0.18} L ${a[0]} ${a[1] - h0 * 0.18} Z`} fill="#2A1C12" opacity={0.18} />
    </g>
  );
};

/** Swaying grass blades along a band (gusts travel left → right; base-to-tip bend), with wildflowers. */
/** Is (x, y) on the road to the gate? (grass and flowers don't grow on it) */
const onRoad = (x: number, y: number) => {
  if (y < 1490) return false;
  const cx = y < 1720 ? 540 - ((y - 1495) / 225) * 95 : 445 - ((y - 1720) / 380) * 30;
  return Math.abs(x - cx) < 24 + (y - 1495) * 0.33;
};
const GrassBand: React.FC<{t: number; y0: number; y1: number; n: number; seed: string; h: number}> = ({t, y0, y1, n, seed, h}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const x = -120 + R(`${seed}x${i}`) * 1320;
      const y = y0 + R(`${seed}y${i}`) * (y1 - y0);
      const k = (y - y0) / (y1 - y0 || 1);
      if (onRoad(x, y)) return null;
      const hh = h * (0.6 + R(`${seed}h${i}`) * 0.8) * (0.7 + k * 0.6);
      const gust = Math.max(0, Math.sin(t * 1.6 - x / 220)) ** 2;
      const bend = (Math.sin(t * 2.4 + i) * 0.25 + 0.35 + gust * 0.9) * hh * 0.35;
      const col = ['#5E7E3A', '#73944A', '#4C6A2E', '#8AA65A'][i % 4];
      return <path key={i} d={`M ${x} ${y} Q ${x + bend * 0.3} ${y - hh * 0.6} ${x + bend} ${y - hh}`} fill="none" stroke={col} strokeWidth={2 + k * 2.5} strokeLinecap="round" />;
    })}
    {Array.from({length: Math.round(n * 0.18)}).map((_, i) => {
      const x = -120 + R(`${seed}fx${i}`) * 1320;
      const y = y0 + R(`${seed}fy${i}`) * (y1 - y0);
      const k = (y - y0) / (y1 - y0 || 1);
      if (onRoad(x, y)) return null;
      const col = ['#C8352A', '#F2EAD2', '#E8C243', '#B05AA0'][i % 4];
      const r = 3 + k * 5;
      const nod = Math.sin(t * 2 + i) * 2;
      return (
        <g key={`f${i}`}>
          <line x1={x} y1={y} x2={x + nod} y2={y - r * 4} stroke="#4C6A2E" strokeWidth={1.5 + k} />
          <circle cx={x + nod} cy={y - r * 4} r={r} fill={col} stroke={INK} strokeWidth={0.8 + k} />
          <circle cx={x + nod} cy={y - r * 4} r={r * 0.35} fill="#3A2A12" opacity={col === '#C8352A' ? 0.9 : 0.3} />
        </g>
      );
    })}
  </g>
);

export const NicaeaExt: React.FC<{t: number}> = ({t}) => {
  const id = uidOf();
  const SUNX = 880;
  const LAKE_TOP = 1004;
  const LAKE_BOT = 1360;
  // city footprint (perspective trapezoid): front (east) wall near us, back (west) wall on the lake shore
  const FL: [number, number] = [70, 1500];
  const FR: [number, number] = [1010, 1490];
  const BL: [number, number] = [300, 1238];
  const BR: [number, number] = [800, 1230];
  const lerp = (a: [number, number], b: [number, number], k: number): [number, number] => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  // houses on the grid, far rows first (smaller), skipping the palace block and the main streets
  const houses: React.ReactNode[] = [];
  const ROWS = 9;
  for (let r = 0; r < ROWS; r++) {
    const k = r / (ROWS - 1);
    const kk = Math.pow(k, 1.25);
    const left = lerp(BL, FL, kk);
    const right = lerp(BR, FR, kk);
    const y = left[1] + 8;
    const s = 0.55 + kk * 0.75;
    const cols = 14;
    for (let c = 0; c < cols; c++) {
      const u = (c + 0.5 + (R(`hu${r}${c}`) - 0.5) * 0.35) / cols;
      const x = left[0] + (right[0] - left[0]) * u;
      const street = Math.abs(u - 0.5) < 0.035 || Math.abs(k - 0.5) < 0.06;
      const palace = u > 0.55 && u < 0.86 && k > 0.2 && k < 0.62;
      if (street || palace || r === ROWS - 1) continue;
      const yy = y + (R(`hj${r}${c}`) - 0.5) * 6 * s;
      if (R(`hg${r}${c}`) < 0.14) {
        // a garden courtyard with a tree instead of a house
        houses.push(<g key={`${r}-${c}`}><ellipse cx={x} cy={yy - 2} rx={14 * s} ry={5 * s} fill="#6E8A4A" opacity={0.6} /><circle cx={x} cy={yy - 12 * s} r={9 * s} fill="#4E6A3A" stroke={INK} strokeWidth={1} /><circle cx={x + 3 * s} cy={yy - 15 * s} r={5 * s} fill="#7E9A5A" /></g>);
        continue;
      }
      const tall = R(`ht${r}${c}`) < 0.2 ? 1.6 : 1;
      houses.push(<House key={`${r}-${c}`} x={x} y={yy} w={26 + R(`hw${r}${c}`) * 20} h={(16 + R(`hh${r}${c}`) * 10) * tall} s={s} seed={r * 7 + c} />);
    }
  }
  const smoke = (x: number, y: number, seed: number) => (
    <g key={seed} filter={`url(#${id}sb)`}>
      {[0, 1, 2, 3, 4].map((k) => {
        const p = (t * 0.25 + k * 0.2 + seed * 0.13) % 1;
        return <circle key={k} cx={x + p * 40 + Math.sin(p * 6 + seed) * 6} cy={y - p * 120} r={5 + p * 16} fill="#E8E4DC" opacity={0.45 * (1 - p)} />;
      })}
    </g>
  );
  const groves: React.ReactNode[] = [];
  for (let row = 0; row < 7; row++) {
    for (let c = 0; c < 16; c++) {
      const x = 860 + row * 24 + c * 30 + (R(`gv${row}${c}`) - 0.5) * 8;
      const hillTop = x < 1000 ? 1240 - (x - 820) * 0.9 : 1080 - (x - 1000) * 0.4;
      const y = hillTop + 24 + row * 22 + (R(`gw${row}${c}`) - 0.5) * 5;
      if (y > 1238 || R(`gk${row}${c}`) < 0.18) continue;
      const r = 3.5 + ((y - 1000) / 240) * 4;
      groves.push(<g key={`${row}-${c}`}><ellipse cx={x - r * 0.6} cy={y + r * 0.8} rx={r * 1.3} ry={r * 0.45} fill="#3A3A1E" opacity={0.45} /><circle cx={x} cy={y} r={r} fill="#4E6640" /><circle cx={x + r * 0.3} cy={y - r * 0.3} r={r * 0.55} fill="#7A9268" /></g>);
    }
  }
  return (
    <g>
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3C6EA2" />
          <stop offset="0.55" stopColor="#7FAFD4" />
          <stop offset="0.85" stopColor="#B9D4E4" />
          <stop offset="1" stopColor="#DCE8EC" />
        </linearGradient>
        <radialGradient id={`${id}sun`} cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#FFF6DA" stopOpacity={0.9} /><stop offset="1" stopColor="#FFF6DA" stopOpacity={0} /></radialGradient>
        <linearGradient id={`${id}fg`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7E9C54" /><stop offset="1" stopColor="#3E5A2A" /></linearGradient>
        <filter id={`${id}sb`} x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation={5} /></filter>
        <filter id={`${id}cb`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={10} /></filter>
      </defs>
      {/* sky; the sun sits just off the top-right so nothing bright is behind the captions/labels */}
      <rect x={-300} y={-300} width={1700} height={LAKE_TOP + 320} fill={`url(#${id}s)`} />
      <circle cx={1150} cy={150} r={520} fill={`url(#${id}sun)`} opacity={0.6} />
      {/* high clouds: soft layered puffs with lit tops and grey-blue bellies, drifting */}
      {[[120, 300, 1.0, 0], [620, 220, 1.3, 1], [980, 380, 0.8, 2], [400, 300, 0.55, 3]].map(([x, y, s, k]) => (
        <g key={k} transform={`translate(${x + t * (6 + k * 2)} ${y}) scale(${s})`} filter={`url(#${id}cb)`}>
          {Array.from({length: 7}).map((_, i) => <circle key={`b${i}`} cx={(i - 3) * 60 + (R(`cx${k}${i}`) - 0.5) * 30} cy={14 - Math.sin((i / 6) * Math.PI) * 40} r={44 + R(`cr${k}${i}`) * 34} fill="#A9C0D6" />)}
          {Array.from({length: 7}).map((_, i) => <circle key={`w${i}`} cx={(i - 3) * 60 + (R(`cx${k}${i}`) - 0.5) * 30 + 6} cy={-4 - Math.sin((i / 6) * Math.PI) * 40} r={(44 + R(`cr${k}${i}`) * 34) * 0.8} fill="#FBFDFF" opacity={0.95} />)}
        </g>
      ))}
      {/* thin haze streaks low over the hills */}
      {[0, 1, 2].map((k) => <ellipse key={k} cx={200 + k * 380 + t * 4} cy={905 + k * 22} rx={300} ry={10} fill="#E6EEF2" opacity={0.35} filter={`url(#${id}sb)`} />)}
      {/* far Bithynian hills across the lake, then nearer ridges */}
      <Range seed="olympus" base={960} amp={210} col="#A7B6CB" lit="#C9D4E2" shade="#8D9FB8" bottom={LAKE_TOP + 4} haze={0.6} dx={t * 1} />
      <Range seed="far" base={985} amp={120} col="#8A9FBA" lit="#B4C4D8" shade="#6E83A0" bottom={LAKE_TOP + 4} haze={0.55} dx={t * 2} />
      <Range seed="mid" base={1004} amp={60} col="#6F8C88" lit="#93AEA2" shade="#57726E" bottom={LAKE_TOP + 4} haze={0.35} dx={t * 3} />
      {/* far shore: a dark tree line with a pale village and a tiny church */}
      <path d={`M -300 ${LAKE_TOP + 4} ${Array.from({length: 60}).map((_, i) => `L ${-300 + i * 30} ${LAKE_TOP - 2 - R(`fs${i}`) * 6}`).join(' ')} L 1400 ${LAKE_TOP + 4} Z`} fill="#4E6656" />
      {[0, 1, 2, 3, 4, 5].map((k) => <rect key={k} x={120 + k * 9} y={LAKE_TOP - 9 - (k % 2) * 3} width={7} height={8 + (k % 2) * 3} fill="#E6DDC8" opacity={0.85} />)}
      <Lake t={t} top={LAKE_TOP + 3} bottom={LAKE_BOT} sunX={SUNX} />
      {/* boats floating IN the lake (far ones small), with lateen sails lit from the right */}
      <Boat x={470} y={1058} s={0.32} t={t} seed={1} water="#9CC2D0" drift={4} />
      <Boat x={150} y={1120} s={0.46} t={t} seed={2} water="#86B2C4" drift={-3} />
      <Boat x={690} y={1088} s={0.36} t={t} seed={3} water="#93BCCC" sail={false} />
      <Boat x={95} y={1250} s={0.7} t={t} seed={4} water="#5E92AC" drift={5} />
      {/* right-hand hills coming down to the lake: dry-grass terraces with olive groves and cypresses */}
      <path d="M 820 1240 Q 900 1150 1000 1080 Q 1100 1010 1400 960 L 1400 1500 L 820 1500 Z" fill="#9AA866" />
      <TexPath d="M 820 1240 Q 900 1150 1000 1080 Q 1100 1010 1400 960 L 1400 1500 L 820 1500 Z" name="grass_dry" s={0.35} blend="multiply" o={0.75} />
      {[0, 1, 2, 3].map((k) => <path key={k} d={`M ${860 + k * 40} ${1225 - k * 40} Q ${1050 + k * 20} ${1150 - k * 45} 1400 ${1080 - k * 40}`} fill="none" stroke="#6E7A40" strokeWidth={2} opacity={0.5} />)}
      {groves}
      {[[905, 1185, 46], [960, 1150, 54], [1080, 1090, 50], [1140, 1150, 64]].map(([x, y, h], i) => <Cyp key={i} x={x} y={y} h={h} t={t} seed={i + 10} />)}
      {/* left: lakeside land and the shore line (one smooth foam line riding the water's edge) */}
      <path d={`M -300 ${LAKE_BOT + 20} L -300 1330 Q -40 1335 120 1300 Q 220 1270 ${BL[0]} ${BL[1]} L ${FL[0]} ${FL[1]} L -300 ${FL[1]} Z`} fill="#7E9A56" />
      <TexPath d={`M -300 ${LAKE_BOT + 20} L -300 1330 Q -40 1335 120 1300 Q 220 1270 ${BL[0]} ${BL[1]} L ${FL[0]} ${FL[1]} L -300 ${FL[1]} Z`} name="grass" s={0.35} blend="multiply" o={0.7} />
      <path d={`M -300 ${1330 + Math.sin(t * 2) * 1.5} Q -40 ${1335 + Math.sin(t * 2.2) * 1.5} 120 1300 Q 220 1270 ${BL[0]} ${BL[1]}`} fill="none" stroke="#F4F8F6" strokeWidth={4} opacity={0.8} />
      <path d={`M -300 1340 Q -40 1345 120 1309 Q 220 1279 ${BL[0]} ${BL[1] + 8}`} fill="none" stroke="#C8B48A" strokeWidth={6} opacity={0.6} />
      {/* reeds at the water's edge */}
      {Array.from({length: 26}).map((_, i) => {
        const x = -80 + i * 9 + R(`rd${i}`) * 6;
        const y = 1328 - Math.max(0, x - 0) * 0.12;
        const sw = Math.sin(t * 1.8 + i * 0.5) * 3;
        return <path key={i} d={`M ${x} ${y} Q ${x + sw * 0.4} ${y - 14} ${x + sw} ${y - 26 - R(`rh${i}`) * 10}`} fill="none" stroke={i % 3 ? '#6E7A3A' : '#9A9A50'} strokeWidth={2.4} strokeLinecap="round" />;
      })}
      {/* ===== the city ===== */}
      {/* ground inside the walls */}
      <path d={`M ${BL[0]} ${BL[1]} L ${BR[0]} ${BR[1]} L ${FR[0]} ${FR[1]} L ${FL[0]} ${FL[1]} Z`} fill="#CDB892" />
      <TexPath d={`M ${BL[0]} ${BL[1]} L ${BR[0]} ${BR[1]} L ${FR[0]} ${FR[1]} L ${FL[0]} ${FL[1]} Z`} name="dirt" s={0.3} blend="multiply" o={0.55} />
      {/* back (lake) wall with its towers standing on the shore, and their reflections */}
      <g opacity={0.25} transform={`translate(0 ${2 * BL[1] + 6}) scale(1 -1)`}><WallRun a={BL} b={BR} h0={16} h1={16} /></g>
      <WallRun a={BL} b={BR} h0={16} h1={16} />
      {[0, 0.2, 0.4, 0.6, 0.8, 1].map((k) => { const p = lerp(BL, BR, k); return <Tower key={k} x={p[0]} y={p[1] + 2} w={16} h={26} />; })}
      {/* main streets: the colonnaded cardo and decumanus meeting at the centre (Nicaea's gates are visible from the middle) */}
      <path d={`M ${(BL[0] + BR[0]) / 2 - 5} ${BL[1]} L ${(BL[0] + BR[0]) / 2 + 5} ${BL[1]} L ${(FL[0] + FR[0]) / 2 + 22} ${FL[1]} L ${(FL[0] + FR[0]) / 2 - 22} ${FL[1]} Z`} fill="#E2D2AE" />
      {(() => { const a = lerp(BL, FL, 0.42); const b = lerp(BR, FR, 0.42); return <path d={`M ${a[0]} ${a[1] + 2} L ${b[0]} ${b[1] + 2} L ${b[0] + 8} ${b[1] + 14} L ${a[0] - 8} ${a[1] + 14} Z`} fill="#E2D2AE" />; })()}
      {houses.slice(0, Math.floor(houses.length * 0.45))}
      {/* the imperial palace hall where the bishops met: marble walls, columned porch, long tiled roof, a courtyard */}
      {(() => {
        const cx = 690, by = 1385, w = 220, h = 70;
        return (
          <g>
            <path d={`M ${cx - w / 2 - 30} ${by + 12} L ${cx + w / 2 + 30} ${by + 12} L ${cx + w / 2 + 10} ${by - 40} L ${cx - w / 2 - 10} ${by - 40} Z`} fill="#D8CBB0" stroke={INK} strokeWidth={2} />
            <TexPath d={`M ${cx - w / 2 - 30} ${by + 12} L ${cx + w / 2 + 30} ${by + 12} L ${cx + w / 2 + 10} ${by - 40} L ${cx - w / 2 - 10} ${by - 40} Z`} name="flagstone" s={0.12} blend="multiply" o={0.5} />
            <rect x={cx - w / 2} y={by - h} width={w} height={h} fill="#EDE6D8" stroke={INK} strokeWidth={2.5} />
            <TexRect x={cx - w / 2} y={by - h} w={w} h={h} name="marble_white" s={0.18} o={0.9} />
            <rect x={cx + w * 0.15} y={by - h} width={w * 0.35} height={h} fill="#FFF8E8" opacity={0.25} />
            {Array.from({length: 11}).map((_, i) => <rect key={i} x={cx - w / 2 + 8 + i * ((w - 22) / 10)} y={by - h + 14} width={6} height={h - 16} fill="#FAF6EE" stroke={INK} strokeWidth={1.2} />)}
            {Array.from({length: 10}).map((_, i) => <rect key={`d${i}`} x={cx - w / 2 + 14 + i * ((w - 22) / 10)} y={by - h + 22} width={(w - 22) / 10 - 8} height={h - 24} fill="#5A4636" opacity={0.55} />)}
            <path d={`M ${cx - w / 2 - 8} ${by - h} L ${cx - w / 2 + 30} ${by - h - 38} L ${cx + w / 2 - 30} ${by - h - 38} L ${cx + w / 2 + 8} ${by - h} Z`} fill="#B5603A" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
            <TexPath d={`M ${cx - w / 2 - 8} ${by - h} L ${cx - w / 2 + 30} ${by - h - 38} L ${cx + w / 2 - 30} ${by - h - 38} L ${cx + w / 2 + 8} ${by - h} Z`} name="roof" s={0.12} o={0.8} />
            <path d={`M ${cx + w / 2 - 30} ${by - h - 38} L ${cx + w / 2 + 8} ${by - h} L ${cx + w / 2 - 40} ${by - h} Z`} fill="#E08C5E" opacity={0.6} />
            <path d={`M ${cx - w / 2 - 8} ${by - h} L ${cx + w / 2 + 8} ${by - h}`} stroke="#FAF0DC" strokeWidth={3} />
            {/* a dome and drum behind (the city's great church), and an imperial banner */}
            <rect x={cx - 150} y={by - h - 34} width={46} height={28} fill="#E4DAC4" stroke={INK} strokeWidth={2} />
            <path d={`M ${cx - 154} ${by - h - 34} Q ${cx - 127} ${by - h - 74} ${cx - 100} ${by - h - 34} Z`} fill="#9AA4A8" stroke={INK} strokeWidth={2} />
            <path d={`M ${cx - 127} ${by - h - 58} Q ${cx - 110} ${by - h - 52} ${cx - 104} ${by - h - 36}`} fill="none" stroke="#D8E0E2" strokeWidth={3} />
            <line x1={cx + 60} y1={by - h - 38} x2={cx + 60} y2={by - h - 78} stroke="#3A2A1C" strokeWidth={2.5} />
            <path d={`M ${cx + 60} ${by - h - 78} Q ${cx + 76 + Math.sin(t * 4) * 3} ${by - h - 74} ${cx + 88} ${by - h - 70 + Math.sin(t * 5) * 2} L ${cx + 88} ${by - h - 58} Q ${cx + 74} ${by - h - 62} ${cx + 60} ${by - h - 64} Z`} fill="#7A1F5A" stroke={INK} strokeWidth={1.5} />
          </g>
        );
      })()}
      {houses.slice(Math.floor(houses.length * 0.45))}
      {smoke(420, 1330, 1)}
      {smoke(250, 1420, 2)}
      {smoke(860, 1440, 3)}
      {/* the ground outside the walls (a grassy berm and the old ditch), so the wall stands on the earth */}
      <path d={`M -300 ${FL[1] - 30} L ${FL[0]} ${FL[1] - 4} L ${FR[0]} ${FR[1] - 4} L 1400 ${FR[1] - 30} L 1400 1640 L -300 1640 Z`} fill="#6E8C48" />
      <TexPath d={`M -300 ${FL[1] - 30} L ${FL[0]} ${FL[1] - 4} L ${FR[0]} ${FR[1] - 4} L 1400 ${FR[1] - 30} L 1400 1640 L -300 1640 Z`} name="grass" s={0.4} blend="multiply" o={0.7} />
      <path d={`M ${FL[0] - 30} ${FL[1] + 22} L ${FR[0] + 30} ${FR[1] + 22}`} stroke="#4E6A34" strokeWidth={10} opacity={0.55} />
      {/* side walls receding toward the lake */}
      <WallRun a={BL} b={FL} h0={16} h1={34} />
      {[0.25, 0.5, 0.75].map((k) => { const p = lerp(BL, FL, k); return <Tower key={k} x={p[0]} y={p[1] + 2} w={16 + k * 18} h={28 + k * 28} />; })}
      <WallRun a={FR} b={BR} h0={34} h1={16} />
      {[0.25, 0.5, 0.75].map((k) => { const p = lerp(FR, BR, k); return <Tower key={k} x={p[0]} y={p[1] + 2} w={34 - k * 18} h={56 - k * 28} />; })}
      {/* front (east) wall nearest us: tall, banded, a tower every ~110 px and the double-towered gate in the middle */}
      <WallRun a={FL} b={FR} h0={40} h1={40} />
      {[0, 0.12, 0.24, 0.36, 0.64, 0.76, 0.88, 1].map((k) => { const p = lerp(FL, FR, k); return <Tower key={k} x={p[0]} y={p[1] + 4} w={40} h={68} />; })}
      {(() => {
        const g = lerp(FL, FR, 0.5);
        return (
          <g>
            <Tower x={g[0] - 46} y={g[1] + 4} w={46} h={84} />
            <Tower x={g[0] + 46} y={g[1] + 4} w={46} h={84} />
            <rect x={g[0] - 24} y={g[1] - 52} width={48} height={56} fill="#C9B48E" stroke={INK} strokeWidth={2.5} />
            <path d={`M ${g[0] - 16} ${g[1] + 4} L ${g[0] - 16} ${g[1] - 22} Q ${g[0]} ${g[1] - 42} ${g[0] + 16} ${g[1] - 22} L ${g[0] + 16} ${g[1] + 4} Z`} fill="#2A1C12" stroke={INK} strokeWidth={2} />
            <path d={`M ${g[0] - 20} ${g[1] - 24} Q ${g[0]} ${g[1] - 48} ${g[0] + 20} ${g[1] - 24}`} fill="none" stroke="#EDE2C8" strokeWidth={3} />
          </g>
        );
      })()}
      {/* ===== foreground hillside ===== */}
      <path d="M -300 1560 Q 100 1505 420 1528 Q 700 1546 1000 1515 Q 1200 1500 1400 1520 L 1400 2300 L -300 2300 Z" fill={`url(#${id}fg)`} />
      <TexPath d="M -300 1560 Q 100 1505 420 1528 Q 700 1546 1000 1515 Q 1200 1500 1400 1520 L 1400 2300 L -300 2300 Z" name="grass" s={0.55} blend="multiply" o={0.8} />
      <path d="M -300 1560 Q 100 1505 420 1528 Q 700 1546 1000 1515 Q 1200 1500 1400 1520" fill="none" stroke="#A6BE72" strokeWidth={5} opacity={0.6} />
      {/* the road up to the gate: worn dirt with wheel ruts and edge stones */}
      {(() => {
        const g = lerp(FL, FR, 0.5);
        const d = `M ${g[0] - 18} ${g[1] + 6} Q ${g[0] - 30} 1600 ${g[0] - 120} 1720 Q ${g[0] - 230} 1860 ${g[0] - 200} 2100 L ${g[0] + 60} 2100 Q ${g[0] + 10} 1880 ${g[0] + 60} 1740 Q ${g[0] + 30} 1600 ${g[0] + 18} ${g[1] + 6} Z`;
        return (
          <g>
            <path d={d} fill="#BFA478" stroke="#6E5634" strokeWidth={3} />
            <TexPath d={d} name="dirt" s={0.4} blend="multiply" o={0.8} />
            <path d={`M ${g[0] - 4} ${g[1] + 10} Q ${g[0] - 20} 1640 ${g[0] - 80} 1740 Q ${g[0] - 150} 1880 ${g[0] - 120} 2100`} fill="none" stroke="#8E7450" strokeWidth={5} opacity={0.6} />
            <path d={`M ${g[0] + 6} ${g[1] + 10} Q ${g[0] + 4} 1640 ${g[0] - 10} 1740 Q ${g[0] - 60} 1880 ${g[0] - 20} 2100`} fill="none" stroke="#8E7450" strokeWidth={5} opacity={0.6} />
          </g>
        );
      })()}
      {/* a low dry-stone field wall and scattered rocks */}
      <path d="M -300 1640 Q -100 1625 120 1640 Q 220 1648 300 1660" fill="none" stroke={INK} strokeWidth={22} strokeLinecap="round" />
      <path d="M -300 1640 Q -100 1625 120 1640 Q 220 1648 300 1660" fill="none" stroke="#A8987C" strokeWidth={16} strokeLinecap="round" />
      {Array.from({length: 18}).map((_, i) => <ellipse key={i} cx={-280 + i * 32} cy={1636 + (i > 12 ? (i - 12) * 4 : 0) + (i % 2) * 3} rx={13} ry={7} fill={i % 3 ? '#B8A88A' : '#968668'} stroke={INK} strokeWidth={2} />)}
      {[[760, 1700, 1], [880, 1640, 0.7], [200, 1780, 0.9]].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
          <ellipse cx={-6} cy={10} rx={46} ry={9} fill="#1B1208" opacity={0.25} />
          <path d="M -40 8 Q -44 -16 -18 -26 Q 10 -34 34 -18 Q 46 -2 40 10 Z" fill="#A49478" stroke={INK} strokeWidth={4} />
          <path d="M 4 -30 Q 30 -26 38 -8 L 18 -8 Z" fill="#C8BA9E" opacity={0.8} />
        </g>
      ))}
      <GrassBand t={t} y0={1530} y1={1640} n={140} seed="g1" h={16} />
      {/* olive trees and cypresses framing the shot */}
      <Olive x={930} y={1620} s={0.95} t={t} seed={1} />
      <Olive x={-10} y={1700} s={1.2} t={t} seed={2} />
      <Olive x={330} y={1590} s={0.6} t={t} seed={3} />
      <Cyp x={1040} y={1640} h={300} t={t} seed={4} />
      <Cyp x={140} y={1610} h={230} t={t} seed={5} />
      <Cyp x={180} y={1640} h={180} t={t} seed={6} />
      <GrassBand t={t} y0={1660} y1={2000} n={260} seed="g2" h={34} />
      {/* birds gliding over the lake, below the labels */}
      {[0, 1, 2, 3, 4].map((k) => {
        const x = 120 + k * 42 + t * 28;
        const y = 1150 - k * 9 + Math.sin(t * 2 + k) * 4;
        const f = Math.sin(t * 9 + k * 1.3) * 5;
        return <path key={k} d={`M ${x - 9} ${y - f * 0.4} Q ${x - 4} ${y - 5 - f} ${x} ${y} Q ${x + 4} ${y - 5 - f} ${x + 9} ${y - f * 0.4}`} fill="none" stroke="#2A2A30" strokeWidth={2.2} strokeLinecap="round" />;
      })}
    </g>
  );
};
