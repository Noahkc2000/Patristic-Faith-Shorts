/* ARCHITECTURE KIT — period-correct stone, columns, arches and roofs with proper light (VISUAL_RESEARCH.md §5).
   - AshlarWall 'herodian': Herod's Temple-Mount style (1st c. BC–AD 70) — pale meleke limestone blocks laid in courses,
     each with a flat raised BOSS framed by a narrow recessed DRAFTED MARGIN (~8 cm wide, ~2 cm deep): the margin catches a
     thin highlight on the edge facing the light and a thin shadow on the other. 'roman' = plain ashlar with tight joints;
     'rubble' = rough uneven stones in mortar (houses, field walls). Grime gathers at the foot, a few chips and cracks.
   - Column: shaft with ENTASIS (a slight swelling ~1/3 up, tapering to ~0.85 at the top), fluting that crowds together
     toward the edges (it wraps a cylinder), cylinder shading (lit side → core shadow → a little reflected light), base,
     and a Doric / Ionic / Corinthian capital.
   - Arch: wedge-shaped voussoirs radiating from the centre, a bigger keystone, imposts, a shaded soffit.
   - RoofTiles: Roman tegulae (flat pans) + imbrices (half-round cover tiles) in rows, each row overlapping the one below.
   Light comes from `light` ('left' | 'right'); keep ONE light direction per scene. Outlines thinner than characters (2–4). */
import React from 'react';
import {uidOf} from '../props/Nature';
import {TexRect} from '../components/Tex';
import {mixc, rnd, shadec} from './noise';

type Side = 'left' | 'right';
const INK = '#2A2018';

export const AshlarWall: React.FC<{x: number; y: number; w: number; h: number; style?: 'herodian' | 'roman' | 'rubble'; course?: number; col?: string; light?: Side; seed?: string; grime?: number; outline?: number; tex?: boolean}> =
  ({x, y, w, h, style = 'herodian', course = 70, col = '#D8C8A4', light = 'left', seed = 'ash', grime = 0.35, outline = 2, tex = true}) => {
  const id = uidOf();
  const out: React.ReactNode[] = [];
  const lx = light === 'left' ? -1 : 1;
  const hi = mixc(col, '#FFF8E8', 0.55), sh = shadec(col, 0.62), joint = shadec(col, 0.45);
  if (style === 'rubble') {
    let yy = y; let r = 0;
    while (yy < y + h) {
      const ch = course * (0.5 + rnd(`${seed}rh${r}`) * 0.4);
      let xx = x - rnd(`${seed}ro${r}`) * 30; let k = 0;
      while (xx < x + w) {
        const sw = course * (0.6 + rnd(`${seed}rw${r}${k}`) * 0.9);
        const j = (n: number) => (rnd(`${seed}j${r}${k}${n}`) - 0.5) * 7;
        const tone = mixc(col, shadec(col, 0.8), rnd(`${seed}t${r}${k}`));
        const d = `M ${xx + 3 + j(1)} ${yy + 3 + j(2)} Q ${xx + sw / 2} ${yy + j(3)} ${xx + sw - 3 + j(4)} ${yy + 4 + j(5)} Q ${xx + sw + j(6)} ${yy + ch / 2} ${xx + sw - 4 + j(7)} ${yy + ch - 3 + j(8)} Q ${xx + sw / 2} ${yy + ch + j(9)} ${xx + 4 + j(10)} ${yy + ch - 3} Q ${xx + j(11)} ${yy + ch / 2} ${xx + 3 + j(1)} ${yy + 3 + j(2)} Z`;
        out.push(<path key={`s${r}_${k}`} d={d} fill={tone} stroke={INK} strokeWidth={outline * 0.8} strokeLinejoin="round" />);
        out.push(<path key={`h${r}_${k}`} d={`M ${xx + 6} ${yy + 6} Q ${xx + sw / 2} ${yy + 2} ${xx + sw - 6} ${yy + 7}`} stroke={hi} strokeWidth={2.5} fill="none" opacity={0.6} />);
        xx += sw; k++;
      }
      yy += ch; r++;
    }
  } else {
    const rows = Math.ceil(h / course);
    for (let r = 0; r < rows; r++) {
      const yy = y + r * course, ch = Math.min(course, y + h - yy);
      let xx = x - (r % 2 ? course * 0.9 : course * 0.25) - rnd(`${seed}o${r}`) * 20; let k = 0;
      while (xx < x + w) {
        const bw = course * (style === 'herodian' ? 1.8 + rnd(`${seed}w${r}${k}`) * 2.2 : 1.4 + rnd(`${seed}w${r}${k}`) * 1.0);
        const tv = rnd(`${seed}t${r}${k}`);
        const tone = tv < 0.5 ? mixc(col, shadec(col, 0.84), tv * 1.6) : mixc(col, mixc(col, '#F4E8CC', 0.5), (tv - 0.5) * 1.4);   // every stone a little different
        const x0 = Math.max(x, xx), x1 = Math.min(x + w, xx + bw);
        if (x1 - x0 > 4) {
          out.push(<rect key={`b${r}_${k}`} x={x0} y={yy} width={x1 - x0} height={ch} fill={tone} />);
          if (style === 'herodian') {
            const m = Math.max(5, course * 0.11);                     // drafted margin width
            const bx0 = xx + m, bx1 = xx + bw - m, by0 = yy + m, by1 = yy + ch - m;
            // margin band = slightly darker, tooled (fine vertical chisel lines)
            out.push(<rect key={`m${r}_${k}`} x={x0} y={yy} width={x1 - x0} height={ch} fill={shadec(tone, 0.9)} />);
            for (let c = x0 + 3; c < x1; c += 4) out.push(<line key={`c${r}_${k}_${c}`} x1={c} x2={c} y1={yy + 1} y2={yy + m - 1} stroke={shadec(tone, 0.78)} strokeWidth={0.8} opacity={0.5} />);
            // the raised boss
            const cx0 = Math.max(x0, bx0), cx1 = Math.min(x1, bx1);
            if (cx1 - cx0 > 4) {
              out.push(<rect key={`p${r}_${k}`} x={cx0} y={by0} width={cx1 - cx0} height={by1 - by0} fill={tone} />);
              out.push(<line key={`ht${r}_${k}`} x1={cx0} x2={cx1} y1={by0} y2={by0} stroke={hi} strokeWidth={2.6} opacity={0.85} />);
              out.push(<line key={`hs${r}_${k}`} x1={cx0} x2={cx1} y1={by1} y2={by1} stroke={sh} strokeWidth={3.6} opacity={0.8} />);
              const litX = lx < 0 ? cx0 : cx1, shX = lx < 0 ? cx1 : cx0;
              if (litX === bx0 || litX === bx1) out.push(<line key={`hl${r}_${k}`} x1={litX} x2={litX} y1={by0} y2={by1} stroke={hi} strokeWidth={2} opacity={0.75} />);
              if (shX === bx0 || shX === bx1) out.push(<line key={`sl${r}_${k}`} x1={shX} x2={shX} y1={by0} y2={by1} stroke={sh} strokeWidth={3.4} opacity={0.8} />);
              // weathering pits on the boss
              for (let q = 0; q < 3; q++) out.push(<circle key={`pt${r}_${k}_${q}`} cx={cx0 + rnd(`${seed}px${r}${k}${q}`) * (cx1 - cx0)} cy={by0 + rnd(`${seed}py${r}${k}${q}`) * (by1 - by0)} r={1 + rnd(`${seed}pr${r}${k}${q}`) * 1.6} fill={sh} opacity={0.35} />);
            }
          } else {
            out.push(<line key={`rt${r}_${k}`} x1={x0} x2={x1} y1={yy + 2} y2={yy + 2} stroke={hi} strokeWidth={1.6} opacity={0.5} />);
          }
          if (xx + bw < x + w) out.push(<line key={`v${r}_${k}`} x1={xx + bw} x2={xx + bw} y1={yy} y2={yy + ch} stroke={joint} strokeWidth={outline} />);
          if (rnd(`${seed}chip${r}${k}`) > 0.86) {
            const cx = x0 + rnd(`${seed}cx${r}${k}`) * (x1 - x0), cy = yy + (rnd(`${seed}cy${r}${k}`) > 0.5 ? 2 : ch - 10);
            out.push(<path key={`ch${r}_${k}`} d={`M ${cx} ${cy} l 12 2 l -4 8 l -10 -1 Z`} fill={sh} opacity={0.7} />);
          }
        }
        xx += bw; k++;
      }
      out.push(<line key={`r${r}`} x1={x} x2={x + w} y1={yy} y2={yy} stroke={joint} strokeWidth={outline} />);
    }
  }
  return (
    <g>
      <defs>
        <clipPath id={`${id}c`}><rect x={x} y={y} width={w} height={h} /></clipPath>
        <linearGradient id={`${id}g`} x1="0" y1={y} x2="0" y2={y + h} gradientUnits="userSpaceOnUse"><stop offset="0.55" stopColor="#2A2012" stopOpacity={0} /><stop offset="1" stopColor="#2A2012" stopOpacity={grime} /></linearGradient>
        <linearGradient id={`${id}l`} x1={x} y1="0" x2={x + w} y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#000" stopOpacity={light === 'left' ? 0 : 0.22} /><stop offset="1" stopColor="#000" stopOpacity={light === 'left' ? 0.22 : 0} /></linearGradient>
      </defs>
      <g clipPath={`url(#${id}c)`}>{out}{tex && <TexRect x={x} y={y} w={w} h={h} name="plaster" s={0.7} blend="multiply" o={0.45} />}{tex && <TexRect x={x} y={y} w={w} h={h} name="grime" s={0.9} blend="multiply" o={grime * 0.6} />}<rect x={x} y={y} width={w} height={h} fill={`url(#${id}g)`} /><rect x={x} y={y} width={w} height={h} fill={`url(#${id}l)`} /></g>
      <rect x={x} y={y} width={w} height={h} fill="none" stroke={INK} strokeWidth={outline + 1} />
    </g>
  );
};

/** A classical column standing at (x, yBase), height h, lower diameter d. */
export const Column: React.FC<{x: number; yBase: number; h: number; d: number; order?: 'doric' | 'ionic' | 'corinthian'; col?: string; light?: Side; flutes?: number; outline?: number}> =
  ({x, yBase, h, d, order = 'corinthian', col = '#E4D8C0', light = 'left', flutes = 9, outline = 3}) => {
  const id = uidOf();
  const lx = light === 'left' ? -1 : 1;
  const baseH = order === 'doric' ? 0 : d * 0.5, capH = order === 'doric' ? d * 0.55 : order === 'ionic' ? d * 0.6 : d * 1.15;
  const y0 = yBase - baseH, y1 = yBase - h + capH;                  // shaft bottom / top
  const r0 = d / 2, rTop = r0 * 0.85;
  const radius = (p: number) => { const bulge = Math.sin(Math.min(1, p / 0.33) * Math.PI / 2) * 0.025 * r0; return r0 + (rTop - r0) * Math.max(0, (p - 0.33) / 0.67) + bulge; };
  const N = 24;
  const L: string[] = [], R: string[] = [];
  for (let i = 0; i <= N; i++) { const p = i / N, yy = y0 + (y1 - y0) * p, r = radius(p); L.push(`${(x - r).toFixed(1)} ${yy.toFixed(1)}`); R.push(`${(x + r).toFixed(1)} ${yy.toFixed(1)}`); }
  const shaft = `M ${L.join(' L ')} L ${R.reverse().join(' L ')} Z`;
  const hi = mixc(col, '#FFFFFF', 0.45), sh = shadec(col, 0.6), core = shadec(col, 0.5);
  const fl: React.ReactNode[] = [];
  for (let f = 1; f < flutes * 2; f++) {
    const a = (f / (flutes * 2)) * Math.PI;                          // around the visible half of the cylinder
    const u = -Math.cos(a);                                           // −1 … 1 across the shaft (crowds at the edges)
    const pts = Array.from({length: N + 1}).map((_, i) => { const p = i / N; return `${(x + u * radius(p) * 0.94).toFixed(1)} ${(y0 + (y1 - y0) * p).toFixed(1)}`; });
    const facing = u * lx;                                            // > 0 = turned toward the light
    fl.push(<path key={f} d={`M ${pts.join(' L ')}`} stroke={facing > 0.2 ? shadec(col, 0.82) : shadec(col, 0.55)} strokeWidth={Math.max(1, 2.6 * Math.sin(a))} fill="none" opacity={0.55} />);
  }
  const capTop = yBase - h;
  let capital: React.ReactNode;
  if (order === 'doric') {
    capital = <g>
      <path d={`M ${x - rTop} ${y1} Q ${x - rTop * 1.25} ${y1 - capH * 0.45} ${x - r0 * 1.25} ${y1 - capH * 0.55} L ${x + r0 * 1.25} ${y1 - capH * 0.55} Q ${x + rTop * 1.25} ${y1 - capH * 0.45} ${x + rTop} ${y1} Z`} fill={`url(#${id}c)`} stroke={INK} strokeWidth={outline} />
      <rect x={x - r0 * 1.32} y={capTop} width={r0 * 2.64} height={capH * 0.45} fill={`url(#${id}c)`} stroke={INK} strokeWidth={outline} />
    </g>;
  } else if (order === 'ionic') {
    const vr = capH * 0.38;
    capital = <g>
      <rect x={x - r0 * 1.45} y={capTop + capH * 0.18} width={r0 * 2.9} height={capH * 0.45} rx={capH * 0.2} fill={`url(#${id}c)`} stroke={INK} strokeWidth={outline} />
      {[-1, 1].map((s) => <g key={s}><circle cx={x + s * r0 * 1.28} cy={capTop + capH * 0.48} r={vr} fill={`url(#${id}c)`} stroke={INK} strokeWidth={outline} />
        <path d={`M ${x + s * r0 * 1.28} ${capTop + capH * 0.48} m ${-vr * 0.6} 0 a ${vr * 0.6} ${vr * 0.6} 0 1 1 ${vr * 0.6} ${vr * 0.6} a ${vr * 0.35} ${vr * 0.35} 0 1 1 ${-vr * 0.3} ${-vr * 0.5}`} stroke={sh} strokeWidth={2.4} fill="none" /></g>)}
      <rect x={x - r0 * 1.2} y={capTop} width={r0 * 2.4} height={capH * 0.18} fill={`url(#${id}c)`} stroke={INK} strokeWidth={outline} />
    </g>;
  } else {
    // Corinthian: a bell wrapped in two rows of acanthus leaves, corner volutes, concave abacus
    const bellTop = capTop + capH * 0.16;
    const leaves = (row: number) => Array.from({length: 5}).map((_, i) => {
      const u = (i - 2) / 2.3, lxp = x + u * r0 * (1.05 + row * 0.12), yb = y1 - row * capH * 0.28, ht = capH * (0.42 + row * 0.12);
      const wv = r0 * 0.42;
      return <path key={`${row}${i}`} d={`M ${lxp - wv / 2} ${yb} C ${lxp - wv * 0.7} ${yb - ht * 0.5} ${lxp - wv * 0.25} ${yb - ht * 0.9} ${lxp + u * 6} ${yb - ht} C ${lxp + wv * 0.25} ${yb - ht * 0.9} ${lxp + wv * 0.7} ${yb - ht * 0.5} ${lxp + wv / 2} ${yb} Z`}
        fill={u * lx > 0 ? mixc(col, hi, 0.3) : shadec(col, 0.84)} stroke={INK} strokeWidth={outline * 0.7} strokeLinejoin="round" />;
    });
    capital = <g>
      <path d={`M ${x - rTop} ${y1} L ${x - r0 * 1.15} ${bellTop} L ${x + r0 * 1.15} ${bellTop} L ${x + rTop} ${y1} Z`} fill={`url(#${id}c)`} stroke={INK} strokeWidth={outline} />
      {leaves(1)}{leaves(0)}
      {[-1, 1].map((s) => <path key={s} d={`M ${x + s * r0 * 0.9} ${bellTop + capH * 0.3} Q ${x + s * r0 * 1.5} ${bellTop + capH * 0.1} ${x + s * r0 * 1.4} ${bellTop + capH * 0.02}`} stroke={INK} strokeWidth={outline} fill="none" />)}
      <path d={`M ${x - r0 * 1.55} ${capTop} Q ${x} ${capTop + capH * 0.08} ${x + r0 * 1.55} ${capTop} L ${x + r0 * 1.4} ${bellTop} Q ${x} ${bellTop - capH * 0.05} ${x - r0 * 1.4} ${bellTop} Z`} fill={`url(#${id}c)`} stroke={INK} strokeWidth={outline} />
      <circle cx={x} cy={bellTop + capH * 0.08} r={r0 * 0.12} fill={hi} stroke={INK} strokeWidth={outline * 0.6} />
    </g>;
  }
  return (
    <g>
      <defs>
        <linearGradient id={`${id}c`} x1={x - r0 * 1.5} y1="0" x2={x + r0 * 1.5} y2="0" gradientUnits="userSpaceOnUse">
          {light === 'left'
            ? <><stop offset="0" stopColor={shadec(col, 0.85)} /><stop offset="0.22" stopColor={hi} /><stop offset="0.5" stopColor={col} /><stop offset="0.8" stopColor={core} /><stop offset="1" stopColor={sh} /></>
            : <><stop offset="0" stopColor={sh} /><stop offset="0.2" stopColor={core} /><stop offset="0.5" stopColor={col} /><stop offset="0.78" stopColor={hi} /><stop offset="1" stopColor={shadec(col, 0.85)} /></>}
        </linearGradient>
      </defs>
      <ellipse cx={x} cy={yBase + 3} rx={r0 * 1.7} ry={r0 * 0.22} fill="#000" opacity={0.3} />
      {order !== 'doric' && <g>
        <rect x={x - r0 * 1.35} y={yBase - baseH * 0.32} width={r0 * 2.7} height={baseH * 0.32} fill={`url(#${id}c)`} stroke={INK} strokeWidth={outline} />
        <rect x={x - r0 * 1.2} y={yBase - baseH * 0.62} width={r0 * 2.4} height={baseH * 0.3} rx={baseH * 0.15} fill={`url(#${id}c)`} stroke={INK} strokeWidth={outline} />
        <rect x={x - r0 * 1.08} y={yBase - baseH} width={r0 * 2.16} height={baseH * 0.38} rx={baseH * 0.17} fill={`url(#${id}c)`} stroke={INK} strokeWidth={outline} />
      </g>}
      <path d={shaft} fill={`url(#${id}c)`} />
      {fl}
      <path d={shaft} fill="none" stroke={INK} strokeWidth={outline} strokeLinejoin="round" />
      {capital}
    </g>
  );
};

/** A semicircular stone arch: centre cx, springing line ySpring, inner span, ring thickness. Voussoirs radiate from the
    centre; the keystone is bigger and stands proud; the soffit (underside) is in shadow. */
export const Arch: React.FC<{cx: number; ySpring: number; span: number; thick?: number; n?: number; col?: string; light?: Side; outline?: number; seed?: string}> =
  ({cx, ySpring, span, thick = 70, n = 13, col = '#D4C4A0', light = 'left', outline = 3, seed = 'arch'}) => {
  const ri = span / 2, ro = ri + thick;
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const a0 = Math.PI + (i / n) * Math.PI, a1 = Math.PI + ((i + 1) / n) * Math.PI;
    const key = i === Math.floor(n / 2);
    const ro2 = key ? ro + thick * 0.18 : ro;
    const p = (a: number, r: number) => `${(cx + r * Math.cos(a)).toFixed(1)} ${(ySpring + r * Math.sin(a)).toFixed(1)}`;
    const mid = (a0 + a1) / 2;
    const facing = -Math.cos(mid) * (light === 'left' ? 1 : -1);    // stones on the light side are brighter
    const tone = mixc(shadec(col, 0.78), mixc(col, '#FFF6E2', 0.25), 0.5 + 0.5 * facing) ;
    out.push(<path key={i} d={`M ${p(a0, ri)} L ${p(a0, ro2)} A ${ro2} ${ro2} 0 0 1 ${p(a1, ro2)} L ${p(a1, ri)} A ${ri} ${ri} 0 0 0 ${p(a0, ri)} Z`} fill={mixc(tone, shadec(tone, 0.9), rnd(`${seed}${i}`))} stroke={INK} strokeWidth={outline} strokeLinejoin="round" />);
  }
  // soffit shadow just inside the intrados
  out.push(<path key="sof" d={`M ${cx - ri} ${ySpring} A ${ri} ${ri} 0 0 1 ${cx + ri} ${ySpring} L ${cx + ri - 14} ${ySpring} A ${ri - 14} ${ri - 14} 0 0 0 ${cx - ri + 14} ${ySpring} Z`} fill="#000" opacity={0.3} />);
  // imposts
  [-1, 1].forEach((s) => out.push(<rect key={`im${s}`} x={cx + s * (ri + thick / 2) - (thick * 0.75)} y={ySpring} width={thick * 1.5} height={thick * 0.28} fill={shadec(col, 0.9)} stroke={INK} strokeWidth={outline} />));
  return <g>{out}</g>;
};

/** Roman roof tiles over the box (x, y, w, h), rows running across, seen from the front-ish. Each row overlaps the one
    below; imbrices (round cover tiles) catch a highlight on the light side and cast a shadow on the other. */
export const RoofTiles: React.FC<{x: number; y: number; w: number; h: number; rows?: number; col?: string; light?: Side; pitch?: number; outline?: number; seed?: string}> =
  ({x, y, w, h, rows = 7, col = '#B4583A', light = 'left', pitch = 34, outline = 2, seed = 'roof'}) => {
  const id = uidOf();
  const rowH = h / rows;
  const out: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    const yy = y + r * rowH;
    const tone = mixc(col, shadec(col, 0.85), r / rows);
    out.push(<rect key={`p${r}`} x={x} y={yy} width={w} height={rowH + 2} fill={tone} />);
    out.push(<rect key={`e${r}`} x={x} y={yy + rowH - 5} width={w} height={5} fill={shadec(tone, 0.6)} opacity={0.6} />);
    for (let c = x + (r % 2 ? pitch / 2 : 0); c < x + w + pitch; c += pitch) {
      const hw = pitch * 0.28, jit = (rnd(`${seed}${r}${c}`) - 0.5) * 2;
      const lit = light === 'left' ? -1 : 1;
      out.push(<g key={`i${r}_${c}`}>
        <path d={`M ${c - hw + jit} ${yy + rowH + 2} L ${c - hw} ${yy} L ${c + hw} ${yy} L ${c + hw + jit} ${yy + rowH + 2} Z`} fill={shadec(tone, 0.5)} opacity={0.35} transform={`translate(${-lit * 4} 0)`} />
        <path d={`M ${c - hw + jit} ${yy + rowH + 2} L ${c - hw} ${yy} L ${c + hw} ${yy} L ${c + hw + jit} ${yy + rowH + 2} Z`} fill={mixc(tone, '#E89A70', 0.2)} stroke={INK} strokeWidth={outline * 0.6} />
        <line x1={c + lit * hw * 0.4} x2={c + lit * hw * 0.4 + jit} y1={yy + 2} y2={yy + rowH} stroke="#FFD2B0" strokeWidth={2} opacity={0.55} />
        <ellipse cx={c + jit} cy={yy + rowH + 1} rx={hw} ry={hw * 0.45} fill={shadec(tone, 0.55)} stroke={INK} strokeWidth={outline * 0.6} />
      </g>);
    }
  }
  return (
    <g>
      <defs><clipPath id={`${id}c`}><rect x={x} y={y} width={w} height={h} /></clipPath></defs>
      <g clipPath={`url(#${id}c)`}>{out}</g>
      <rect x={x} y={y} width={w} height={h} fill="none" stroke={INK} strokeWidth={outline + 1} />
    </g>
  );
};
