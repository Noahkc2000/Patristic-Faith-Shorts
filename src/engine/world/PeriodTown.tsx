/* PERIOD TOWN (2D, opt-in) — 1st-century Judean / Galilean houses that stay CORRECTLY FASHIONED at every distance
   (living-world kit, 2026-12-18; owner: "whatever is in the background to be detailed and correctly fashioned as it would look
   similar in real life … put a bit of effort into making background objects detailed like the ones more in the foreground").

   Object card (src/lore/02 §1–2): courtyard houses of fieldstone (Judea: cream limestone; Capernaum: charcoal basalt; Jordan valley:
   plastered mud brick) · rooms 3–4 m wide (beam length), walls 2.2–3 m high, 0.6–0.8 m thick · FLAT roofs of beams + brushwood +
   rolled clay, with a PARAPET (Deut 22:8) 0.5–1 m high · BEAM ENDS showing under the roof line · small HIGH windows with wooden
   shutters, no glass · LOW doors (≈ 0.8 × 1.6 m) with a stone lintel and threshold · an OUTSIDE STAIR or ladder to the roof · some
   with an UPPER ROOM (aliyah) on the roof · roofs used: drying flax/figs, jars, laundry, sleeping mats · terraces held by dry-stone
   retaining walls down the hillside · Jerusalem: houses climb the slopes in tiers, stepped lanes.
   Banned: tiled pitched roofs on Jewish village houses, glass windows, chimneys, domes, Western half-timbering.

   Built through the Ground2D camera, so a house is a real box: every corner projected — you see its top only when it stands below
   your eye level, its left or right side according to where it is, and it gets smaller, paler and thinner-inked with distance.
   DETAIL BY DISTANCE (front width in px): ≥ 140 full · 50–140 doors/windows/beam ends/parapet/stair · 18–50 door + one window +
   parapet line · < 18 lit/shade silhouette + a door accent. */
import React from 'react';
import {type Ground2D, toScreen, hazeAt, mixHex, h01} from './Ground2D';
import {WindowGlow, Laundry, SmokePlume} from './BackgroundLife';
import {makeWind} from '../secondary/WindField';
import {TexPath} from '../../components/Tex';

const INK = '#1B1611';
export type Region = 'judea' | 'galilee' | 'jordan';
export const WALLS: Record<Region, {wall: string; dark: string; roof: string; stone: string}> = {
  judea: {wall: '#DCCBA6', dark: '#A89272', roof: '#B8A584', stone: '#C9B48E'},
  galilee: {wall: '#6E6A66', dark: '#4A4644', roof: '#8C7A62', stone: '#5A5652'},
  jordan: {wall: '#C8AA84', dark: '#9A7E5E', roof: '#A88E6A', stone: '#B09470'},
};

export type HouseSpec = {
  X: number; Z: number; w: number; d: number; h: number; region: Region; seed: number;
  upper?: boolean; stair?: 'left' | 'right' | null; laundry?: boolean; awning?: boolean; jars?: boolean; smoke?: boolean;
  /** ground height (m) under the house (a hillside terrace) */
  y0?: number;
};

export type TownLight = {
  /** where the key light comes FROM on screen: −1 = left, +1 = right */
  side: -1 | 1;
  /** 0 day … 1 dusk (windows light up, shade colours cool) */
  dusk?: number;
  haze?: string;
  shadeTint?: string;
  /** distance (m) at which the haze reaches its maximum (default 260; smaller = stronger aerial perspective) */
  hazeFar?: number;
  /** draw the house's cast shadow on the ground (key light from `side`, a little from the front) */
  castShadow?: boolean;
};

type Pt = [number, number];
const P = (g: Ground2D, X: number, Z: number, Y: number): Pt => { const s = toScreen(g, X, Z, Y); return [s.x, s.y]; };
const poly = (pts: Pt[]) => 'M ' + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L ') + ' Z';

/** One house. Returns nothing if entirely off-screen. */
export const House2D: React.FC<{g: Ground2D; h: HouseSpec; t: number; light: TownLight; lod?: number}> = ({g, h, t, light, lod = 1}) => {
  const C = WALLS[h.region], y0 = h.y0 ?? 0;
  const X0 = h.X - h.w / 2, X1 = h.X + h.w / 2, Z0 = h.Z, Z1 = h.Z + h.d, H = h.h, par = 0.7;
  const fz = toScreen(g, h.X, Z0, y0 + H);
  const ppm = fz.ppm, wpx = h.w * ppm;
  if (fz.x + wpx < -60 || fz.x - wpx > 1140) return null;
  const hz = hazeAt(Z0, {near: 10, far: light.hazeFar ?? 260, max: 0.78});
  const haze = light.haze ?? '#C9D2D8';
  const dusk = light.dusk ?? 0;
  const tint = (c: string) => mixHex(c, haze, hz);
  const shadeCol = mixHex(mixHex(C.wall, light.shadeTint ?? '#5A6A86', 0.32), '#2A2430', 0.18 + dusk * 0.2);
  const litCol = mixHex(C.wall, '#FFF0D0', 0.18 - dusk * 0.1);
  const frontCol = mixHex(C.wall, '#8A7E7A', 0.1 + dusk * 0.25);
  const ink = tint(INK), sw = Math.max(0.5, Math.min(3.4, ppm * 0.028));
  // which side face shows: the one facing the camera's X
  const showRight = g.camX > X1, showLeft = g.camX < X0;
  const top = y0 + H, topP = top + par;
  const fl = P(g, X0, Z0, y0), fr = P(g, X1, Z0, y0), ftl = P(g, X0, Z0, topP), ftr = P(g, X1, Z0, topP);
  const bl = P(g, X0, Z1, y0), br = P(g, X1, Z1, y0), btl = P(g, X0, Z1, topP), btr = P(g, X1, Z1, topP);
  const roofVisible = topP < g.camH;
  const sideFace = showRight ? [fr, br, btr, ftr] : showLeft ? [bl, fl, ftl, btl] : null;
  const sideLit = showRight ? light.side > 0 : light.side < 0;
  const level = wpx >= 140 * lod ? 3 : wpx >= 50 * lod ? 2 : wpx >= 18 * lod ? 1 : 0;
  const items: React.ReactNode[] = [];
  // cast shadow on the ground: the key comes from `side` and a little from the front, so the shadow falls to the other side and back
  if (light.castShadow && y0 === 0) {
    const sx = -light.side, L = H * 0.55;
    const edge = sx > 0 ? X1 : X0;
    const sh = [P(g, edge, Z0, 0), P(g, edge + sx * L, Z0 + L * 0.5, 0), P(g, edge + sx * L, Z1 + L * 0.5, 0), P(g, edge, Z1, 0)];
    items.push(<path key="cast" d={poly(sh as Pt[])} fill={mixHex('#3A3850', haze, hz)} opacity={0.3} />);
  }
  // roof surface (seen from above) + the inner face of the far parapet
  if (roofVisible) {
    const rt = [P(g, X0, Z0, top), P(g, X1, Z0, top), P(g, X1, Z1, top), P(g, X0, Z1, top)];
    items.push(<path key="roof" d={poly(rt as Pt[])} fill={tint(mixHex(C.roof, '#FFF0D0', 0.12))} stroke={ink} strokeWidth={sw * 0.6} />);
    items.push(<path key="parB" d={poly([P(g, X0, Z1, top), P(g, X1, Z1, top), btr, btl])} fill={tint(mixHex(C.wall, '#8A7E7A', 0.2))} stroke={ink} strokeWidth={sw * 0.6} />);
    if (level >= 2 && h.jars) {
      const jp = toScreen(g, X0 + h.w * 0.25, Z0 + h.d * 0.55, top);
      items.push(<g key="jars">{[0, 1].map((i) => <ellipse key={i} cx={jp.x + i * 0.45 * jp.ppm} cy={jp.y - 0.3 * jp.ppm} rx={0.2 * jp.ppm} ry={0.32 * jp.ppm} fill={tint('#B06A44')} stroke={ink} strokeWidth={sw * 0.6} />)}</g>);
    }
    if (level >= 2 && (h.seed % 3 === 0)) {   // figs/flax drying on a mat
      const mp = [P(g, X0 + h.w * 0.5, Z0 + h.d * 0.3, top), P(g, X1 - h.w * 0.1, Z0 + h.d * 0.3, top), P(g, X1 - h.w * 0.1, Z0 + h.d * 0.6, top), P(g, X0 + h.w * 0.5, Z0 + h.d * 0.6, top)];
      items.push(<path key="mat" d={poly(mp as Pt[])} fill={tint('#C8B060')} opacity={0.85} />);
    }
  }
  // side face
  if (sideFace) items.push(<path key="side" d={poly(sideFace as Pt[])} fill={tint(sideLit ? litCol : shadeCol)} stroke={ink} strokeWidth={sw} strokeLinejoin="round" />);
  if (sideFace && level >= 3) items.push(<TexPath key="sideTex" d={poly(sideFace as Pt[])} name="plaster" s={ppm / 90} o={0.4 * (1 - hz)} blend="multiply" />);
  // front face (incl. parapet)
  items.push(<path key="front" d={poly([fl, fr, ftr, ftl])} fill={tint(frontCol)} stroke={ink} strokeWidth={sw} strokeLinejoin="round" />);
  if (level >= 3) {
    const fd = poly([fl, fr, ftr, ftl]);
    items.push(<TexPath key="frontTex" d={fd} name="plaster" s={ppm / 90} o={0.45 * (1 - hz)} blend="multiply" />);
    // the key light rakes across the front from one side: a soft gradient, brighter toward the light
    items.push(<path key="frontGrad" d={fd} fill={`url(#hg${h.seed})`} />);
    items.push(<defs key="hgd"><linearGradient id={`hg${h.seed}`} x1={light.side < 0 ? fl[0] : fr[0]} y1={0} x2={light.side < 0 ? fr[0] : fl[0]} y2={0} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#FFF0D0" stopOpacity={0.16 * (1 - hz)} /><stop offset="1" stopColor="#3A3850" stopOpacity={0.1 * (1 - hz)} /></linearGradient></defs>);
  }
  // the roof line: parapet coping
  const pl = P(g, X0, Z0, top), pr = P(g, X1, Z0, top);
  if (level >= 1) items.push(<line key="cope" x1={ftl[0]} y1={ftl[1] + sw} x2={ftr[0]} y2={ftr[1] + sw} stroke={tint(mixHex(C.wall, '#FFF4DC', 0.35))} strokeWidth={Math.max(0.8, 0.08 * ppm)} />);
  if (level >= 2) {
    // beam ends under the roof line (every ~0.6 m)
    const n = Math.max(2, Math.floor(h.w / 0.6));
    for (let i = 1; i < n; i++) {
      const bx = pl[0] + ((pr[0] - pl[0]) * i) / n, by = pl[1] + 0.08 * ppm;
      if (level >= 3) items.push(<rect key={`bes${i}`} x={bx - 0.07 * ppm + light.side * -0.05 * ppm} y={by + 0.05 * ppm} width={0.14 * ppm} height={0.14 * ppm} fill={tint('#3A3448')} opacity={0.25} />);
      items.push(<rect key={`be${i}`} x={bx - 0.07 * ppm} y={by} width={0.14 * ppm} height={0.12 * ppm} fill={tint('#4A3424')} stroke={level >= 3 ? ink : 'none'} strokeWidth={sw * 0.4} />);
    }
    if (level >= 3) {
      // LEVEL 3 (≥ 140 px wide): a dressed-stone SOCLE (the lower ~1 m in full ashlar courses with staggered joints, Judea) under
      // lime plaster; the plaster has SPALLED in patches showing the courses beneath; corner QUOINS; an eave shadow band
      const socH = Math.min(1.1, H * 0.3), rowH = 0.32, rows = Math.round(socH / rowH);
      const stoneCol = tint(mixHex(C.wall, '#B8A47E', 0.45)), joint = tint(mixHex(C.wall, '#5A4A36', 0.55));
      items.push(<path key="soc" d={poly([fl, fr, P(g, X1, Z0, y0 + socH), P(g, X0, Z0, y0 + socH)])} fill={stoneCol} stroke={ink} strokeWidth={sw * 0.6} />);
      for (let r = 0; r <= rows; r++) {
        const yy = y0 + r * rowH, a = P(g, X0, Z0, yy), b = P(g, X1, Z0, yy);
        items.push(<line key={`sc${r}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={joint} strokeWidth={Math.max(0.6, sw * 0.45)} />);
        if (r === rows) break;
        const bw = 0.7 + 0.3 * h01(h.seed, 300 + r);
        for (let X = X0 + (r % 2) * bw * 0.5 + bw; X < X1 - 0.1; X += bw * (0.85 + 0.3 * h01(h.seed, 320 + r * 9 + Math.round(X * 3)))) {
          const p = P(g, X, Z0, yy), q = P(g, X, Z0, yy + rowH);
          items.push(<line key={`sj${r}_${X.toFixed(2)}`} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={joint} strokeWidth={Math.max(0.6, sw * 0.4)} />);
        }
      }
      // spalled plaster patches: an irregular hole in the plaster with two or three courses showing, a lit lower lip
      for (let i = 0; i < 2 + (h.seed % 2); i++) {
        const u = 0.12 + 0.76 * h01(h.seed, 400 + i), v = socH + 0.4 + (H - socH - 1.2) * h01(h.seed, 410 + i);
        const c = P(g, X0 + h.w * u, Z0, y0 + v), rw = (0.5 + 0.4 * h01(h.seed, 420 + i)) * ppm, rh = rw * 0.45;
        const d = smoothBlob(c[0], c[1], rw, rh, h.seed * 13 + i, 9, 0.45);
        const cid = `spc${h.seed}_${i}`;
        items.push(<defs key={`spd${i}`}><clipPath id={cid}><path d={d} /></clipPath></defs>);
        items.push(<path key={`sp${i}`} d={d} fill={tint(mixHex(C.wall, '#9A8666', 0.5))} stroke={tint(mixHex(C.wall, '#6A5A44', 0.5))} strokeWidth={Math.max(0.6, sw * 0.45)} />);
        // the courses behind the plaster, clipped to the hole: two bed joints and staggered head joints
        items.push(<g key={`spg${i}`} clipPath={`url(#${cid})`}>
          {[-0.55, 0.05, 0.65].map((v, j) => <line key={j} x1={c[0] - rw} y1={c[1] + v * rh} x2={c[0] + rw} y2={c[1] + v * rh} stroke={joint} strokeWidth={Math.max(0.6, sw * 0.45)} />)}
          {[[-0.5, -0.25], [0.3, -0.25], [-0.1, 0.35], [0.7, 0.35]].map(([u, v], j) => <line key={`h${j}`} x1={c[0] + u * rw} y1={c[1] + (v - 0.3) * rh} x2={c[0] + u * rw} y2={c[1] + (v + 0.3) * rh} stroke={joint} strokeWidth={Math.max(0.6, sw * 0.4)} />)}
          {/* the plaster's broken edge casts a thin shadow into the hole on the side away from the light */}
          <path d={d} fill="none" stroke="#2A2430" strokeWidth={Math.max(1, 0.08 * ppm)} opacity={0.25} transform={`translate(${-light.side * 0.03 * ppm} ${0.03 * ppm})`} />
        </g>);
      }
      // quoins: long-and-short corner stones up the corner nearest the light
      const qX = light.side < 0 ? X0 : X1, qd = light.side < 0 ? 1 : -1;
      for (let y = socH; y < H - 0.4; y += 0.36) {
        const long = Math.round(y / 0.36) % 2 === 0, a = P(g, qX, Z0, y0 + y), b = P(g, qX + qd * (long ? 0.62 : 0.36), Z0, y0 + y + 0.32);
        items.push(<rect key={`q${y.toFixed(2)}`} x={Math.min(a[0], b[0])} y={b[1]} width={Math.abs(b[0] - a[0])} height={a[1] - b[1]} fill={stoneCol} stroke={joint} strokeWidth={Math.max(0.5, sw * 0.4)} />);
      }
      // the eave shadow: the parapet coping and beam ends shade a band of wall under them
      items.push(<path key="eave" d={poly([P(g, X0, Z0, top), P(g, X1, Z0, top), P(g, X1, Z0, top - 0.32), P(g, X0, Z0, top - 0.32)])} fill={tint('#3A3448')} opacity={0.16} />);
    }
    // stone texture: a few short course lines (limestone) or rough blocks (basalt), denser near the base
    const k = level >= 3 ? 0 : Math.round(h.w * 2.4);
    for (let i = 0; i < k; i++) {
      const u = h01(h.seed, i), v = h01(h.seed, 50 + i);
      const sx = fl[0] + (fr[0] - fl[0]) * u, sy = fl[1] + (ftl[1] - fl[1]) * (0.08 + v * 0.8);
      const ll = (0.35 + h01(h.seed, 100 + i) * 0.5) * ppm;
      items.push(h.region === 'galilee'
        ? <path key={`st${i}`} d={`M ${sx} ${sy} l ${ll * 0.4} ${-0.06 * ppm} l ${ll * 0.5} ${0.04 * ppm} l ${-0.05 * ppm} ${0.2 * ppm} l ${-ll * 0.8} ${0.02 * ppm} Z`} fill={tint(mixHex(C.wall, '#000', 0.12))} stroke={ink} strokeWidth={sw * 0.4} opacity={0.7} />
        : <line key={`st${i}`} x1={sx} y1={sy} x2={sx + ll} y2={sy} stroke={tint(mixHex(C.wall, '#6A5A44', 0.45))} strokeWidth={Math.max(0.9, sw * 0.5)} opacity={0.7} />);
    }
    // weathering: soft rain streaks under the parapet and a few plaster patches (never noise)
    for (let i = 0; i < 3; i++) {
      const u = 0.15 + 0.7 * h01(h.seed, 200 + i), sx = ftl[0] + (ftr[0] - ftl[0]) * u, sy = ftl[1] + 0.3 * ppm;
      items.push(<path key={`rs${i}`} d={`M ${sx} ${sy} q ${0.05 * ppm} ${0.6 * ppm} ${-0.02 * ppm} ${(0.8 + h01(h.seed, 210 + i)) * ppm}`} stroke={tint(mixHex(C.wall, '#5A4A3A', 0.5))} strokeWidth={0.18 * ppm} opacity={0.12} strokeLinecap="round" fill="none" />);
    }
    // damp/soil line at the base
    items.push(<path key="base" d={poly([fl, fr, P(g, X1, Z0, y0 + 0.35), P(g, X0, Z0, y0 + 0.35)])} fill={tint('#6A5A44')} opacity={0.22} />);
  }
  // door: low, dark, lintel + threshold
  const doorU = 0.2 + h01(h.seed, 7) * 0.5;
  const dX = X0 + h.w * doorU, dw = 0.85, dh = 1.65;
  const d0 = P(g, dX, Z0, y0), d1 = P(g, dX + dw, Z0, y0 + dh);
  if (level >= 1) {
    items.push(<rect key="door" x={d0[0]} y={d1[1]} width={d1[0] - d0[0]} height={d0[1] - d1[1]} fill={tint('#2A1E16')} />);
    if (level >= 2) {
      items.push(<rect key="lint" x={d0[0] - 0.12 * ppm} y={d1[1] - 0.2 * ppm} width={d1[0] - d0[0] + 0.24 * ppm} height={0.2 * ppm} fill={tint(mixHex(C.wall, '#FFF0D0', 0.25))} stroke={ink} strokeWidth={sw * 0.6} />);
      items.push(<rect key="leaf" x={d0[0] + (d1[0] - d0[0]) * 0.55} y={d1[1]} width={(d1[0] - d0[0]) * 0.45} height={d0[1] - d1[1]} fill={tint('#6A4A2E')} stroke={ink} strokeWidth={sw * 0.5} />);
      if (level >= 3) {
        const dwp = d1[0] - d0[0], dhp = d0[1] - d1[1];
        // plank lines on the door leaf, dressed stone jambs, a raised threshold step, and the shadow of the lintel inside
        [0.66, 0.78, 0.9].forEach((u, i) => items.push(<line key={`pl${i}`} x1={d0[0] + dwp * u} y1={d1[1] + 2} x2={d0[0] + dwp * u} y2={d0[1] - 2} stroke={tint('#4A3020')} strokeWidth={Math.max(0.5, sw * 0.35)} />));
        items.push(<rect key="lintSh" x={d0[0]} y={d1[1]} width={dwp * 0.55} height={dhp * 0.18} fill="#000" opacity={0.25} />);
        [d0[0] - 0.12 * ppm, d1[0]].forEach((x, i) => items.push(<rect key={`jb${i}`} x={x} y={d1[1]} width={0.12 * ppm} height={dhp} fill={tint(mixHex(C.wall, '#B8A47E', 0.4))} stroke={ink} strokeWidth={sw * 0.5} />));
        items.push(<rect key="thr" x={d0[0] - 0.18 * ppm} y={d0[1] - 0.1 * ppm} width={dwp + 0.36 * ppm} height={0.14 * ppm} fill={tint(mixHex(C.wall, '#FFF0D0', 0.2))} stroke={ink} strokeWidth={sw * 0.5} />);
      }
    }
    if (dusk > 0.3 && level >= 1 && h.seed % 2 === 0) items.push(<WindowGlow key="dglow" x={d0[0] + 1} y={d1[1] + 1} w={(d1[0] - d0[0]) * 0.5} h={d0[1] - d1[1] - 2} t={t} seed={h.seed} on={(dusk - 0.3) / 0.7} />);
  } else {
    items.push(<rect key="door0" x={d0[0]} y={d1[1]} width={Math.max(1, d1[0] - d0[0])} height={Math.max(1.5, d0[1] - d1[1])} fill={tint('#3A2C22')} />);
  }
  // small high windows with shutters
  if (level >= 1) {
    const nw = level >= 2 ? (h.w > 6 ? 2 : 1) : 1;
    for (let i = 0; i < nw; i++) {
      const wu = nw === 1 ? (doorU > 0.45 ? 0.15 : 0.72) : [0.12, 0.8][i];
      const wX = X0 + h.w * wu, wy = y0 + H * (H > 4 ? 0.72 : 0.62);
      const w0 = P(g, wX, Z0, wy), w1 = P(g, wX + 0.45, Z0, wy + 0.5);
      const ww = w1[0] - w0[0], wh = w0[1] - w1[1];
      items.push(<rect key={`w${i}`} x={w0[0]} y={w1[1]} width={ww} height={wh} fill={tint('#2A1E16')} />);
      if (level >= 3) {
        items.push(<rect key={`wl${i}`} x={w0[0] - 0.1 * ppm} y={w1[1] - 0.14 * ppm} width={ww + 0.2 * ppm} height={0.14 * ppm} fill={tint(mixHex(C.wall, '#B8A47E', 0.4))} stroke={ink} strokeWidth={sw * 0.45} />);
        items.push(<rect key={`ws${i}`} x={w0[0] - 0.06 * ppm} y={w0[1]} width={ww + 0.12 * ppm} height={0.08 * ppm} fill={tint(mixHex(C.wall, '#FFF0D0', 0.2))} stroke={ink} strokeWidth={sw * 0.4} />);
        items.push(<rect key={`wsh${i}`} x={w0[0]} y={w1[1]} width={ww} height={wh * 0.3} fill="#000" opacity={0.3} />);
        items.push(<line key={`wbar${i}`} x1={w0[0] + ww / 2} y1={w1[1]} x2={w0[0] + ww / 2} y2={w0[1]} stroke={tint('#5A4030')} strokeWidth={Math.max(0.6, 0.04 * ppm)} />);
      }
      if (level >= 2) items.push(<rect key={`sh${i}`} x={w0[0] - ww * 0.55} y={w1[1]} width={ww * 0.5} height={wh} fill={tint('#7A5A3A')} stroke={ink} strokeWidth={sw * 0.4} />);
      if (dusk > 0.35 && (h.seed + i) % 3 !== 0) items.push(<WindowGlow key={`wg${i}`} x={w0[0]} y={w1[1]} w={ww} h={wh} t={t} seed={h.seed * 3 + i} on={(dusk - 0.35) / 0.65} />);
    }
  }
  // outside stair along the front wall up to the roof
  if (level >= 2 && h.stair) {
    const sL = h.stair === 'left', sx0 = sL ? X0 + 0.1 : X1 - 0.1, run = Math.min(h.w * 0.6, H * 1.1), dir = sL ? 1 : -1;
    const a = P(g, sx0, Z0 - 0.05, y0), b = P(g, sx0 + dir * run, Z0 - 0.05, top), c = P(g, sx0 + dir * run, Z0 - 0.05, top - 0.35), d = P(g, sx0 + dir * 0.6, Z0 - 0.05, y0);
    if (level >= 3) {
      // a built stair: a solid stone mass against the wall, its top a SAW-TOOTH of treads and risers, a shadow on the wall under it
      const ns = Math.max(4, Math.round((top - y0) / 0.24));
      const pts: Pt[] = [P(g, sx0, Z0 - 0.05, y0)];
      for (let i = 0; i < ns; i++) {
        const x0 = sx0 + dir * 0.6 + dir * (run - 0.6) * (i / ns), x1 = sx0 + dir * 0.6 + dir * (run - 0.6) * ((i + 1) / ns), yy = y0 + (top - y0) * ((i + 1) / ns);
        pts.push(P(g, x0, Z0 - 0.05, yy), P(g, x1, Z0 - 0.05, yy));
      }
      pts.push(P(g, sx0 + dir * run, Z0 - 0.05, top - 0.35), P(g, sx0 + dir * 0.6, Z0 - 0.05, y0));
      items.push(<path key="stairSh" d={poly([P(g, sx0 + dir * 0.6, Z0 - 0.02, y0), P(g, sx0 + dir * run, Z0 - 0.02, top - 0.35), P(g, sx0 + dir * (run + 0.5), Z0 - 0.02, top - 0.8), P(g, sx0 + dir * 1.2, Z0 - 0.02, y0)])} fill={tint('#3A3448')} opacity={0.2} />);
      items.push(<path key="stair" d={poly(pts)} fill={tint(mixHex(C.wall, '#B8A47E', 0.35))} stroke={ink} strokeWidth={sw * 0.8} strokeLinejoin="round" />);
      items.push(<TexPath key="stairTex" d={poly(pts)} name="stone_ashlar" s={ppm / 110} o={0.35} blend="multiply" />);
      for (let i = 0; i < ns; i++) {
        const x0 = sx0 + dir * 0.6 + dir * (run - 0.6) * (i / ns), x1 = sx0 + dir * 0.6 + dir * (run - 0.6) * ((i + 1) / ns), yy = y0 + (top - y0) * ((i + 1) / ns);
        const p = P(g, x0, Z0 - 0.05, yy), q = P(g, x1, Z0 - 0.05, yy);
        items.push(<line key={`tread${i}`} x1={p[0]} y1={p[1] + sw} x2={q[0]} y2={q[1] + sw} stroke={tint('#FFF0D0')} strokeWidth={Math.max(0.6, 0.05 * ppm)} opacity={0.6} />);
      }
    } else items.push(<path key="stair" d={poly([a, b, c, d])} fill={tint(mixHex(C.wall, '#FFF0D0', 0.1))} stroke={ink} strokeWidth={sw * 0.8} strokeLinejoin="round" />);
    const ns = level >= 3 ? 0 : Math.round(H / 0.22);
    for (let i = 1; i < ns; i += 2) {
      const u = i / ns, p = P(g, sx0 + dir * run * u, Z0 - 0.05, y0 + (top - y0) * u);
      items.push(<line key={`tr${i}`} x1={p[0]} y1={p[1]} x2={p[0] + dir * 0.28 * ppm} y2={p[1]} stroke={ink} strokeWidth={sw * 0.5} />);
    }
  }
  // the upper room (aliyah) set back on the roof
  if (h.upper) {
    const uw = h.w * 0.5, ux0 = h.X + (h01(h.seed, 9) < 0.5 ? -h.w / 2 + 0.3 : h.w / 2 - 0.3 - uw), uz = Z0 + h.d * 0.45, ud = h.d * 0.45, uh = 2.4;
    const u = (X: number, Z: number, Y: number) => P(g, X, Z, Y);
    const ufl = u(ux0, uz, top), ufr = u(ux0 + uw, uz, top), uftl = u(ux0, uz, top + uh + par * 0.6), uftr = u(ux0 + uw, uz, top + uh + par * 0.6);
    const sideR = g.camX > ux0 + uw;
    const us = sideR ? [ufr, u(ux0 + uw, uz + ud, top), u(ux0 + uw, uz + ud, top + uh + par * 0.6), uftr] : [u(ux0, uz + ud, top), ufl, uftl, u(ux0, uz + ud, top + uh + par * 0.6)];
    items.push(<path key="us" d={poly(us)} fill={tint(sideR === light.side > 0 ? litCol : shadeCol)} stroke={ink} strokeWidth={sw} />);
    items.push(<path key="uf" d={poly([ufl, ufr, uftr, uftl])} fill={tint(frontCol)} stroke={ink} strokeWidth={sw} />);
    if (level >= 1) {
      const w0 = u(ux0 + uw * 0.4, uz, top + 1.1), w1 = u(ux0 + uw * 0.4 + 0.45, uz, top + 1.7);
      items.push(<rect key="uw" x={w0[0]} y={w1[1]} width={w1[0] - w0[0]} height={w0[1] - w1[1]} fill={tint('#2A1E16')} />);
      if (dusk > 0.35) items.push(<WindowGlow key="uwg" x={w0[0]} y={w1[1]} w={w1[0] - w0[0]} h={w0[1] - w1[1]} t={t} seed={h.seed + 77} on={(dusk - 0.35) / 0.65} />);
    }
  }
  // laundry on the roof between two poles, an awning over the door
  if (level >= 2 && h.laundry) {
    const la = P(g, X0 + h.w * 0.15, Z0 + h.d * 0.3, top + 1.5), lb = P(g, X0 + h.w * 0.85, Z0 + h.d * 0.3, top + 1.5);
    const lp = toScreen(g, h.X, Z0 + h.d * 0.3, top).ppm;
    items.push(<g key="ldry">{[la, lb].map((p, i) => <line key={i} x1={p[0]} y1={p[1]} x2={p[0]} y2={p[1] + 1.5 * lp} stroke={ink} strokeWidth={Math.max(0.8, 0.05 * lp)} />)}
      <Laundry a={la} b={lb} ppm={lp} t={t} seed={h.seed} n={Math.max(2, Math.round(h.w / 1.8))} wind={makeWind({mean: 1.1, seed: 3})} /></g>);
  }
  if (h.smoke) {
    const s = toScreen(g, X0 + h.w * 0.7, Z1 + 1.2, top - 0.5);
    items.push(<SmokePlume key="smoke" x={s.x} y={s.y} ppm={s.ppm} t={t} seed={`h${h.seed}`} strength={0.85} />);
  }
  return <g>{items}</g>;
};

/* ------------------------------------------------ a terraced hillside town ------------------------------------------------ */
export type TownPlan = {houses: HouseSpec[]; terraces: {Z: number; y: number; X0: number; X1: number; drop: number}[]};

/** Houses climbing a hill in terrace rows (Jerusalem, Nazareth, Capernaum by the shore with `rise` 0). Deterministic. */
export function planTown(o: {seed: number; region: Region; X0: number; X1: number; Z0: number; Z1: number; rows?: number; rise?: number; density?: number; upperShare?: number; dusk?: number}): TownPlan {
  const rows = o.rows ?? 5, rise = o.rise ?? 0, houses: HouseSpec[] = [], terraces: TownPlan['terraces'] = [];
  for (let r = 0; r < rows; r++) {
    const fr = r / Math.max(1, rows - 1);
    const Z = o.Z0 + (o.Z1 - o.Z0) * fr, y0 = rise * fr;
    terraces.push({Z: Z - 0.5, y: y0, X0: o.X0, X1: o.X1, drop: rows > 1 ? rise / (rows - 1) : 0});
    let X = o.X0 + h01(o.seed, r) * 3;
    let i = 0;
    while (X < o.X1 && i < 60) {
      const w = 4 + h01(o.seed + r, i) * 5.5, d = 4 + h01(o.seed + r, 30 + i) * 3.5;
      const two = h01(o.seed + r, 60 + i) < 0.3;
      const gap = h01(o.seed + r, 90 + i) < (o.density ?? 0.7) ? 0.15 : 2.5 + h01(o.seed + r, 120 + i) * 3;
      const s = Math.round(o.seed * 100 + r * 13 + i);
      houses.push({X: X + w / 2, Z: Z + (h01(o.seed, 150 + i + r * 7) - 0.5) * 1.6, w, d, h: two ? 4.8 + h01(s, 1) * 0.8 : 2.6 + h01(s, 2) * 0.7, region: o.region, seed: s, y0,
        upper: !two && h01(s, 3) < (o.upperShare ?? 0.25), stair: h01(s, 4) < 0.45 ? (h01(s, 5) < 0.5 ? 'left' : 'right') : null,
        laundry: h01(s, 6) < 0.22, jars: h01(s, 7) < 0.4, smoke: h01(s, 8) < (o.dusk ? 0.3 : 0.12)});
      X += w + gap; i++;
    }
  }
  houses.sort((a, b) => b.Z - a.Z);
  return {houses, terraces};
}

/** Draw a planned town (far rows first), with dry-stone terrace walls between the rows. */
export const PeriodTown: React.FC<{g: Ground2D; plan: TownPlan; t: number; light: TownLight; lod?: number}> = ({g, plan, t, light, lod}) => {
  const rows = [...new Set(plan.houses.map((h) => h.y0 ?? 0))].sort((a, b) => b - a);
  const C = WALLS[plan.houses[0]?.region ?? 'judea'];
  return (
    <g>
      {rows.map((y0) => {
        const T = plan.terraces.find((tt) => Math.abs(tt.y - y0) < 1e-6);
        const hs = plan.houses.filter((h) => (h.y0 ?? 0) === y0);
        const hz = T ? hazeAt(T.Z, {near: 10, far: 260, max: 0.78}) : 0;
        const tint = (c: string) => mixHex(c, light.haze ?? '#C9D2D8', hz);
        let wall: React.ReactNode = null;
        if (T && T.drop > 0) {
          const a = toScreen(g, T.X0, T.Z, y0), b = toScreen(g, T.X1, T.Z, y0), c = toScreen(g, T.X1, T.Z, y0 - T.drop), d = toScreen(g, T.X0, T.Z, y0 - T.drop);
          const sw = Math.max(0.5, Math.min(2.5, a.ppm * 0.025));
          wall = (
            <g>
              <path d={`M ${a.x} ${a.y} L ${b.x} ${b.y} L ${c.x} ${c.y} L ${d.x} ${d.y} Z`} fill={tint(mixHex(C.stone, '#5A5048', 0.25))} stroke={tint(INK)} strokeWidth={sw} />
              {a.ppm > 6 && Array.from({length: Math.round((T.X1 - T.X0) / 1.5)}, (_, i) => {
                const u = h01(y0 * 10 + 3, i), v = h01(y0 * 10 + 4, i);
                return <line key={i} x1={d.x + (c.x - d.x) * u} y1={a.y + (d.y - a.y) * (0.25 + v * 0.6)} x2={d.x + (c.x - d.x) * u + 0.5 * a.ppm} y2={a.y + (d.y - a.y) * (0.25 + v * 0.6)} stroke={tint(INK)} strokeWidth={sw * 0.5} opacity={0.5} />;
              })}
              <path d={`M ${a.x} ${a.y} L ${b.x} ${b.y}`} stroke={tint('#7A8A54')} strokeWidth={Math.max(1, a.ppm * 0.18)} strokeLinecap="round" opacity={0.7} />
            </g>
          );
        }
        return <g key={y0}>{hs.map((h) => <House2D key={h.seed} g={g} h={h} t={t} light={light} lod={lod} />)}{wall}</g>;
      })}
    </g>
  );
};

/* ------------------------------------------------ trees that are not broccoli ------------------------------------------------ */
/** smooth closed blob through jittered points (midpoint quadratic curves — round, never faceted) */
export function smoothBlob(cx: number, cy: number, rx: number, ry: number, seed: number, n = 9, jit = 0.28) {
  const p: [number, number][] = [];
  for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2, r = 1 - jit / 2 + jit * h01(seed, k); p.push([cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]); }
  const m = (a: [number, number], b: [number, number]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let d = `M ${m(p[0], p[1]).join(' ')}`;
  for (let k = 1; k <= n; k++) { const a = p[k % n], b = p[(k + 1) % n]; d += ` Q ${a[0]} ${a[1]} ${m(a, b).join(' ')}`; }
  return d + ' Z';
}

/** An olive tree (2D): a short, twisted, often split grey trunk (2–3 stems from a swollen base), an OPEN silver-green crown of
 *  rounded leaf masses on the branch ends with sky gaps between them (never one broccoli ball), light tops / darker undersides,
 *  silvery leaf glints; the crown sways from the top with the shared wind. Real size 4–7 m tall, crown 4–6 m wide. */
export const Olive2D: React.FC<{x: number; y: number; ppm: number; t: number; seed?: number; h?: number; haze?: number; hazeColor?: string}> = ({x, y, ppm, t, seed = 1, h = 5, haze = 0, hazeColor = '#C9D2D8'}) => {
  const hz = (c: string) => mixHex(c, hazeColor, haze);
  const W = makeWind({mean: 1.0, seed});
  const bend = W.bend(t, x, 1, 3);
  const ink = hz(INK), sw = Math.max(0.6, Math.min(3, ppm * 0.03));
  const H = h * ppm, split = H * 0.34;
  // stems: from the base, out and up to branch ends; each carries 1–2 leaf masses
  const stems = [-1, 0.15, 1].map((s, i) => {
    const ang = s * (0.45 + 0.2 * h01(seed, i)) + (h01(seed, 5 + i) - 0.5) * 0.2;
    const len = H * (0.5 + 0.18 * h01(seed, 9 + i));
    const ex = Math.sin(ang) * len * 0.8, ey = -split - Math.cos(ang) * len * 0.62;
    return {s, ex, ey, w: H * (0.07 - 0.015 * Math.abs(s)), i};
  });
  const masses = stems.flatMap((st) => [0, 1, 2].map((j) => ({
    cx: st.ex + [-st.s * H * 0.08, st.s * H * 0.13, st.s * H * 0.02][j] + (h01(seed, 20 + st.i * 3 + j) - 0.5) * H * 0.1,
    cy: st.ey + [-H * 0.09, H * 0.05, -H * 0.2][j] * (0.8 + 0.4 * h01(seed, 50 + st.i * 3 + j)),
    rx: H * (0.12 + 0.06 * h01(seed, 30 + st.i * 3 + j)), ry: H * (0.1 + 0.04 * h01(seed, 40 + st.i * 3 + j)), k: st.i * 3 + j,
  }))).sort((a, b) => a.cy - b.cy).reverse();
  const tw = H * 0.05;
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={0} rx={H * 0.45} ry={H * 0.05} fill="#1A120A" opacity={0.16 * (1 - haze)} />
      {/* trunk: swollen gnarled base, splitting into stems */}
      <path d={`M ${-tw * 1.5} 0 Q ${-tw * 0.6} ${-split * 0.4} ${-tw * 1.1} ${-split} L ${tw * 0.9} ${-split} Q ${tw * 0.5} ${-split * 0.5} ${tw * 1.6} 0 Z`} fill={hz('#7E7468')} stroke={ink} strokeWidth={sw} strokeLinejoin="round" />
      <path d={`M ${-tw * 0.2} ${-split * 0.1} Q ${tw * 0.25} ${-split * 0.5} ${-tw * 0.15} ${-split * 0.95}`} stroke={hz('#4E463E')} strokeWidth={Math.max(0.6, tw * 0.22)} fill="none" strokeLinecap="round" />
      <g transform={`rotate(${bend * 0.35} 0 ${-split})`}>
        {stems.map((st) => (
          <g key={st.i}>
            <path d={`M ${st.s * tw * 0.6 - st.w / 2} ${-split + 2} Q ${st.ex * 0.35 - st.s * H * 0.05} ${(st.ey - split) / 2} ${st.ex} ${st.ey} Q ${st.ex * 0.4 + st.s * H * 0.02} ${(st.ey - split) / 2 + H * 0.02} ${st.s * tw * 0.6 + st.w / 2} ${-split + 2} Z`}
              fill={hz('#776C60')} stroke={ink} strokeWidth={sw * 0.9} strokeLinejoin="round" />
          </g>
        ))}
        <g transform={`rotate(${bend * 0.5} 0 ${-split})`}>
          {masses.map((m) => (
            <g key={m.k}>
              <path d={smoothBlob(m.cx, m.cy, m.rx, m.ry, seed * 10 + m.k, 12, 0.45)} fill={hz('#66704E')} stroke={ink} strokeWidth={sw * 0.85} strokeLinejoin="round" />
              <path d={smoothBlob(m.cx - m.rx * 0.12, m.cy - m.ry * 0.22, m.rx * 0.78, m.ry * 0.62, seed * 10 + m.k + 5, 11, 0.45)} fill={hz('#8E9872')} />
              <path d={smoothBlob(m.cx - m.rx * 0.22, m.cy - m.ry * 0.38, m.rx * 0.45, m.ry * 0.32, seed * 10 + m.k + 9, 9, 0.5)} fill={hz('#B0B894')} opacity={0.9} />
              {ppm > 6 && Array.from({length: 7}, (_, k) => {
                const lx = m.cx + (h01(seed + m.k, k) - 0.5) * m.rx * 1.5, ly = m.cy + (h01(seed + m.k, 9 + k) - 0.55) * m.ry * 1.3;
                return <path key={k} d={`M ${lx} ${ly} l ${0.1 * ppm} ${-0.035 * ppm}`} stroke={hz('#D4DABE')} strokeWidth={Math.max(0.7, 0.035 * ppm)} strokeLinecap="round" opacity={0.85} />;
              })}
            </g>
          ))}
        </g>
      </g>
    </g>
  );
};

/** A Mediterranean cypress: a tall narrow dark flame with a soft lit edge; tip sways a little. 8–15 m. */
export const Cypress2D: React.FC<{x: number; y: number; ppm: number; t: number; seed?: number; h?: number; haze?: number; hazeColor?: string}> = ({x, y, ppm, t, seed = 2, h = 10, haze = 0, hazeColor = '#C9D2D8'}) => {
  const hz = (c: string) => mixHex(c, hazeColor, haze);
  const sway = Math.sin(t * 0.8 + seed) * 0.15 * ppm;
  const H = h * ppm, W = h * 0.13 * ppm;
  let d = `M 0 0`;
  for (let i = 0; i <= 10; i++) { const u = i / 10; d += ` L ${W * Math.sin(Math.PI * Math.pow(u, 0.7)) * (0.9 + 0.2 * h01(seed, i)) + sway * u * u} ${-H * u}`; }
  for (let i = 10; i >= 0; i--) { const u = i / 10; d += ` L ${-W * Math.sin(Math.PI * Math.pow(u, 0.7)) * (0.9 + 0.2 * h01(seed, 20 + i)) + sway * u * u} ${-H * u}`; }
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={d + ' Z'} fill={hz('#3A4A30')} stroke={hz(INK)} strokeWidth={Math.max(0.6, Math.min(2.6, ppm * 0.025))} strokeLinejoin="round" />
      <path d={`M ${-W * 0.5} ${-H * 0.15} Q ${-W * 0.9} ${-H * 0.5} ${-W * 0.2 + sway * 0.5} ${-H * 0.9}`} stroke={hz('#5E7044')} strokeWidth={W * 0.35} fill="none" opacity={0.6} strokeLinecap="round" />
    </g>
  );
};

/** A market stall: a wooden table on trestles with goods (baskets of figs/olives/grain, jars, a balance) — drawn at depth Z. */
export const Stall2D: React.FC<{g: Ground2D; X: number; Z: number; w?: number; goods?: ('figs' | 'olives' | 'grain' | 'jars' | 'cloth' | 'fish' | 'bread')[]; seed?: number; haze?: string}> =
  ({g, X, Z, w = 2.4, goods = ['figs', 'olives', 'grain'], seed = 1, haze = '#C9D2D8'}) => {
  const hk = hazeAt(Z, {near: 10, far: 260, max: 0.78});
  const tint = (c: string) => mixHex(c, haze, hk);
  const s = toScreen(g, X, Z, 0.85), b = toScreen(g, X, Z, 0);
  const ppm = s.ppm, W = w * ppm, sw = Math.max(0.6, Math.min(3, ppm * 0.03)), ink = tint(INK);
  const COL: Record<string, [string, string]> = {figs: ['#6A3A4A', '#8A5A6A'], olives: ['#4A5A2A', '#6A7A3A'], grain: ['#D8B868', '#C8A050'], jars: ['#B06A44', '#C88A5E'], cloth: ['#5E6E82', '#9A4A34'], fish: ['#9AA4AA', '#C8D0D4'], bread: ['#C8925A', '#E0B07A']};
  return (
    <g>
      <ellipse cx={b.x} cy={b.y} rx={W * 0.55} ry={W * 0.06} fill="#1A120A" opacity={0.22 * (1 - hk)} />
      {[-0.42, 0.42].map((u) => <path key={u} d={`M ${s.x + u * W} ${s.y} L ${s.x + u * W - 0.12 * ppm} ${b.y} M ${s.x + u * W} ${s.y} L ${s.x + u * W + 0.12 * ppm} ${b.y}`} stroke={tint('#5A3E26')} strokeWidth={Math.max(1, 0.06 * ppm)} />)}
      <rect x={s.x - W / 2} y={s.y - 0.08 * ppm} width={W} height={0.1 * ppm} fill={tint('#8A6844')} stroke={ink} strokeWidth={sw} />
      {goods.map((k, i) => {
        const gx = s.x - W / 2 + (W * (i + 0.5)) / goods.length, [c1, c2] = COL[k];
        if (k === 'jars') return <g key={i}>{[-1, 1].map((j) => <path key={j} d={`M ${gx + j * 0.15 * ppm - 0.1 * ppm} ${s.y - 0.08 * ppm} Q ${gx + j * 0.15 * ppm - 0.16 * ppm} ${s.y - 0.36 * ppm} ${gx + j * 0.15 * ppm} ${s.y - 0.44 * ppm} Q ${gx + j * 0.15 * ppm + 0.16 * ppm} ${s.y - 0.36 * ppm} ${gx + j * 0.15 * ppm + 0.1 * ppm} ${s.y - 0.08 * ppm} Z`} fill={tint(c1)} stroke={ink} strokeWidth={sw * 0.7} />)}</g>;
        if (k === 'cloth') return <g key={i}><rect x={gx - 0.3 * ppm} y={s.y - 0.22 * ppm} width={0.6 * ppm} height={0.14 * ppm} rx={0.05 * ppm} fill={tint(c1)} stroke={ink} strokeWidth={sw * 0.6} /><rect x={gx - 0.26 * ppm} y={s.y - 0.34 * ppm} width={0.52 * ppm} height={0.12 * ppm} rx={0.05 * ppm} fill={tint(c2)} stroke={ink} strokeWidth={sw * 0.6} /></g>;
        return (
          <g key={i}>
            <path d={`M ${gx - 0.3 * ppm} ${s.y - 0.24 * ppm} L ${gx + 0.3 * ppm} ${s.y - 0.24 * ppm} L ${gx + 0.24 * ppm} ${s.y - 0.08 * ppm} L ${gx - 0.24 * ppm} ${s.y - 0.08 * ppm} Z`} fill={tint('#B8925A')} stroke={ink} strokeWidth={sw * 0.7} />
            <ellipse cx={gx} cy={s.y - 0.25 * ppm} rx={0.28 * ppm} ry={0.08 * ppm} fill={tint(c1)} />
            {ppm > 10 && Array.from({length: 7}, (_, k2) => <circle key={k2} cx={gx + (h01(seed + i, k2) - 0.5) * 0.46 * ppm} cy={s.y - 0.27 * ppm - h01(seed + i, 9 + k2) * 0.05 * ppm} r={0.035 * ppm} fill={tint(c2)} />)}
          </g>
        );
      })}
    </g>
  );
};

/* ------------------------------------------------ rock-cut tomb in a hillside ------------------------------------------------ */
/** A 1st-century rock-cut tomb (object card: src/lore/02 + owner 2026-12-10 "in the mountain, no walls"): an irregular LIMESTONE
 *  outcrop (never a wall), a smoothed facade cut back into it (a shallow recess with its own shadow), a LOW doorway (≈ 0.9 × 1.05 m —
 *  John 20:5 "stooping down"), a stone threshold, and the rolling stone — a thick disc (≈ 1.3–1.5 m, ≈ 0.35 m thick) running in a
 *  cut channel along the facade (`stone`: 'closed' over the door, 'rolled' aside, or 'none' for a square blocking stone leaning by
 *  the door). Strata cracks, a few vertical joints, soil and bushes on top, fallen blocks at the foot, a darker damp base (AO).
 *  Light from `side` (−1 left / +1 right). World units through the Ground2D camera. */
export const RockTomb2D: React.FC<{g: Ground2D; X: number; Z: number; w?: number; h?: number; door?: number; seed?: number; stone?: 'closed' | 'rolled' | 'none';
  side?: -1 | 1; rock?: string; warm?: number; haze?: number; hazeColor?: string}> =
  ({g, X, Z, w = 22, h = 4.6, door = 0, seed = 8, stone = 'rolled', side = -1, rock = '#CDBB98', warm = 0, haze = 0, hazeColor = '#C9D2D8'}) => {
  const tint = (c: string) => mixHex(c, hazeColor, haze);
  const S = (x: number, z: number, y = 0): Pt => P(g, x, z, y);
  const ppm = toScreen(g, X, Z).ppm, ink = tint(INK), sw = Math.max(0.8, Math.min(3, ppm * 0.028));
  const X0 = X - w / 2, X1 = X + w / 2, N = 34;
  const top = (u: number) => h * (0.62 + 0.3 * u + 0.16 * Math.sin(u * 9.3 + seed) + 0.1 * Math.sin(u * 23 + seed * 3) * h01(seed, Math.floor(u * 14)) + 0.06 * Math.sin(u * 2.3 + seed * 2)) * (u < 0.06 ? 0.55 + u * 7.5 : u > 0.94 ? 0.55 + (1 - u) * 7.5 : 1);
  const topPts: Pt[] = Array.from({length: N + 1}, (_, i) => S(X0 + (w * i) / N, Z, top(i / N)));
  const backPts: Pt[] = Array.from({length: N + 1}, (_, i) => S(X0 + (w * i) / N + 0.4, Z + 3.5, top(i / N) + 0.6 + 0.4 * h01(seed, 60 + i)));
  const base0 = S(X0, Z), base1 = S(X1, Z);
  const face = `M ${base0[0]} ${base0[1]} ` + topPts.map((p) => `L ${p[0]} ${p[1]}`).join(' ') + ` L ${base1[0]} ${base1[1]} Z`;
  const topSurf = 'M ' + topPts.map((p) => `${p[0]} ${p[1]}`).join(' L ') + ' ' + backPts.slice().reverse().map((p) => `L ${p[0]} ${p[1]}`).join(' ') + ' Z';
  const lit = tint(mixHex(rock, '#FFE2B8', 0.15 + warm * 0.25)), mid = tint(rock), dark = tint(mixHex(rock, '#5A4A44', 0.35));
  const id = React.useId().replace(/:/g, '');
  // facade (door) position along the face
  const fX0 = X + door - 2.1, fX1 = X + door + 2.1, fH = Math.min(3.3, h * 0.72);
  const fa = S(fX0, Z - 0.02), fb = S(fX1, Z - 0.02, fH);
  const rec = 0.26 * ppm;                                 // recess shadow width
  const dX0 = X + door - 0.45, dX1 = X + door + 0.45;
  const da = S(dX0, Z - 0.03), db = S(dX1, Z - 0.03, 1.05);
  const R = 0.7, thick = 0.35;
  const sX = stone === 'closed' ? X + door : X + door - 1.55;
  const sc = S(sX, Z - 0.25, R - 0.08), sr = R * toScreen(g, sX, Z - 0.25).ppm;
  const ch0 = S(X + door - 2.5, Z - 0.25), ch1 = S(X + door + 0.9, Z - 0.25, 0.15);
  return (
    <g>
      <defs>
        <linearGradient id={`rf${id}`} x1="0" y1={topPts[0][1] - 40} x2="0" y2={base0[1]} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={lit} /><stop offset="0.6" stopColor={mid} /><stop offset="1" stopColor={dark} />
        </linearGradient>
        <linearGradient id={`dr${id}`} x1="0" y1={db[1]} x2="0" y2={da[1]} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#0E0A08" /><stop offset="1" stopColor="#2A1E16" /></linearGradient>
      </defs>
      {/* top surface of the hill (soil + scrub) behind the face */}
      <path d={topSurf} fill={tint(mixHex('#8A8A5E', '#B8A27E', 0.3))} stroke={ink} strokeWidth={sw * 0.8} strokeLinejoin="round" />
      {backPts.filter((_, i) => i % 3 === 1).map((p, i) => <path key={`b${i}`} d={smoothBlob(p[0], p[1] - 0.25 * ppm, (0.5 + 0.3 * h01(seed, 80 + i)) * ppm, 0.32 * ppm, seed + i, 8, 0.3)} fill={tint('#5E6A44')} stroke={ink} strokeWidth={sw * 0.7} />)}
      {/* the rock face */}
      <path d={face} fill={`url(#rf${id})`} stroke={ink} strokeWidth={sw} strokeLinejoin="round" />
      {/* lit top lip */}
      <path d={'M ' + topPts.map((p) => `${p[0]} ${p[1] + sw}`).join(' L ')} stroke={tint(mixHex(rock, '#FFF2DA', 0.5 + warm * 0.2))} strokeWidth={0.08 * ppm} fill="none" opacity={0.8} strokeLinejoin="round" />
      {/* shadow under the top lip (the rock overhangs a little) and darker weathered patches */}
      <path d={'M ' + topPts.map((p) => `${p[0]} ${p[1] + 0.12 * ppm}`).join(' L ') + ' ' + topPts.slice().reverse().map((p) => `L ${p[0]} ${p[1] + 0.42 * ppm}`).join(' ')} fill={dark} opacity={0.35} />
      {Array.from({length: 7}, (_, i) => {
        const u = h01(seed, 400 + i), p = S(X0 + w * u, Z - 0.01, top(u) * (0.35 + 0.4 * h01(seed, 410 + i)));
        return <path key={`pt${i}`} d={smoothBlob(p[0], p[1], (0.6 + h01(seed, 420 + i)) * ppm, (0.35 + 0.4 * h01(seed, 430 + i)) * ppm, seed + 440 + i, 9, 0.45)} fill={dark} opacity={0.16} />;
      })}
      {topPts.filter((_, i) => i % 4 === 2).map((p, i) => <path key={`tb${i}`} d={smoothBlob(p[0] + (h01(seed, 450 + i) - 0.5) * 0.6 * ppm, p[1] - 0.1 * ppm, (0.5 + 0.5 * h01(seed, 460 + i)) * ppm, (0.3 + 0.2 * h01(seed, 470 + i)) * ppm, seed + 480 + i, 9, 0.35)} fill={lit} stroke={ink} strokeWidth={sw * 0.8} />)}
      {/* strata: irregular horizontal cracks; vertical joints */}
      {Array.from({length: 7}, (_, i) => {
        const yM = 0.6 + i * 0.55, u0 = h01(seed, 100 + i) * 0.5, u1 = u0 + 0.2 + h01(seed, 110 + i) * 0.4;
        const pts = Array.from({length: 7}, (_, k) => { const u = u0 + ((u1 - u0) * k) / 6; return S(X0 + w * u, Z - 0.01, Math.min(yM + 0.08 * Math.sin(k * 1.7 + i), top(u) - 0.25)); });
        return <path key={`s${i}`} d={'M ' + pts.map((p) => `${p[0]} ${p[1]}`).join(' L ')} stroke={tint(mixHex(rock, '#4A3A30', 0.45))} strokeWidth={Math.max(0.8, sw * 0.55)} fill="none" opacity={0.55} />;
      })}
      {Array.from({length: 6}, (_, i) => {
        const u = 0.08 + h01(seed, 130 + i) * 0.84, y0 = 0.3 + h01(seed, 140 + i) * 1.4;
        const a = S(X0 + w * u, Z - 0.01, y0), b = S(X0 + w * u + 0.1, Z - 0.01, Math.min(top(u) - 0.2, y0 + 1 + h01(seed, 150 + i) * 1.4));
        return <path key={`j${i}`} d={`M ${a[0]} ${a[1]} Q ${a[0] + 0.08 * ppm} ${(a[1] + b[1]) / 2} ${b[0]} ${b[1]}`} stroke={tint(mixHex(rock, '#4A3A30', 0.5))} strokeWidth={Math.max(0.7, sw * 0.45)} fill="none" opacity={0.5} />;
      })}
      {/* the cut facade: a dressed, slightly lighter panel set back into the rock, its recess in shadow */}
      <rect x={fa[0]} y={fb[1]} width={fb[0] - fa[0]} height={fa[1] - fb[1]} fill={tint(mixHex(rock, '#FFF4E0', 0.08 + warm * 0.08))} stroke={ink} strokeWidth={sw} />
      <path d={`M ${fa[0] - 0.15 * ppm} ${fb[1]} Q ${(fa[0] + fb[0]) / 2} ${fb[1] - 0.25 * ppm} ${fb[0] + 0.15 * ppm} ${fb[1]}`} stroke={ink} strokeWidth={sw} fill={tint(mixHex(rock, '#FFE8C8', 0.1))} />
      <path d={`M ${fa[0]} ${fa[1]} L ${fa[0]} ${fb[1]} L ${fb[0]} ${fb[1]} L ${fb[0] - rec * 0.6} ${fb[1] + rec * 0.6} L ${fa[0] + rec} ${fb[1] + rec * 0.6} L ${fa[0] + rec} ${fa[1]} Z`}
        fill={tint(mixHex(rock, '#3A2E2A', 0.4))} opacity={side < 0 ? 0.55 : 0.3} />
      {Array.from({length: 4}, (_, i) => { const yy = fb[1] + ((fa[1] - fb[1]) * (i + 1)) / 5; return <line key={`ch${i}`} x1={fa[0] + rec * 1.2} y1={yy} x2={fb[0] - rec} y2={yy + (h01(seed, 170 + i) - 0.5) * 2} stroke={tint(mixHex(rock, '#8A7A60', 0.4))} strokeWidth={Math.max(0.6, sw * 0.35)} opacity={0.5} />; })}
      {/* the stone's channel along the facade foot */}
      {stone !== 'none' && <rect x={ch0[0]} y={ch1[1]} width={ch1[0] - ch0[0]} height={ch0[1] - ch1[1] + 0.06 * ppm} fill={tint(mixHex(rock, '#4A3A30', 0.45))} stroke={ink} strokeWidth={sw * 0.7} />}
      {/* low doorway with threshold */}
      <rect x={da[0]} y={db[1]} width={db[0] - da[0]} height={da[1] - db[1]} fill={`url(#dr${id})`} stroke={ink} strokeWidth={sw} />
      <rect x={da[0] - 0.08 * ppm} y={da[1] - 0.08 * ppm} width={db[0] - da[0] + 0.16 * ppm} height={0.1 * ppm} fill={tint(mixHex(rock, '#FFF4E0', 0.2))} stroke={ink} strokeWidth={sw * 0.6} />
      {/* the rolling stone: rim (thickness) on the side away from the light, then the face */}
      {stone !== 'none' ? (
        <g>
          <ellipse cx={sc[0] - side * thick * 0.32 * ppm} cy={sc[1]} rx={sr * 0.97} ry={sr} fill={tint(mixHex(rock, '#4A3A30', 0.4))} stroke={ink} strokeWidth={sw} />
          <rect x={Math.min(sc[0], sc[0] - side * thick * 0.32 * ppm)} y={sc[1] - sr} width={Math.abs(side * thick * 0.32 * ppm)} height={sr * 2} fill={tint(mixHex(rock, '#4A3A30', 0.4))} />
          <ellipse cx={sc[0]} cy={sc[1]} rx={sr * 0.97} ry={sr} fill={tint(mixHex(rock, '#FFF0D8', 0.12))} stroke={ink} strokeWidth={sw} />
          <path d={`M ${sc[0] - sr * 0.55} ${sc[1] - sr * 0.3} Q ${sc[0] - sr * 0.2} ${sc[1] - sr * 0.62} ${sc[0] + sr * 0.3} ${sc[1] - sr * 0.55}`} stroke={tint(mixHex(rock, '#FFFFFF', 0.4))} strokeWidth={Math.max(0.8, sw * 0.6)} fill="none" opacity={0.7} />
          <path d={`M ${sc[0] + sr * 0.15} ${sc[1] + sr * 0.2} l ${sr * 0.25} ${sr * 0.18}`} stroke={tint(mixHex(rock, '#4A3A30', 0.5))} strokeWidth={Math.max(0.7, sw * 0.45)} opacity={0.6} />
        </g>
      ) : (() => { const b0 = S(X + door - 1.6, Z - 0.3), b1 = S(X + door - 0.7, Z - 0.3, 1.2); return <path d={`M ${b0[0]} ${b0[1]} L ${b0[0] + 0.1 * ppm} ${b1[1]} L ${b1[0]} ${b1[1] + 0.06 * ppm} L ${b1[0] + 0.05 * ppm} ${b0[1]} Z`} fill={tint(mixHex(rock, '#FFF0D8', 0.1))} stroke={ink} strokeWidth={sw} />; })()}
      {/* fallen blocks and soil at the foot (contact) */}
      <path d={`M ${base0[0]} ${base0[1]} L ${base1[0]} ${base1[1]} L ${base1[0]} ${base1[1] - 0.18 * ppm} L ${base0[0]} ${base0[1] - 0.18 * ppm} Z`} fill={tint('#4A3A2A')} opacity={0.25} />
      {Array.from({length: 9}, (_, i) => {
        const u = h01(seed, 190 + i); const xw = X0 + w * u; if (Math.abs(xw - (X + door)) < 2.6) return null;
        const p = S(xw, Z - 0.3 - h01(seed, 200 + i) * 0.8), rr = (0.18 + 0.3 * h01(seed, 210 + i)) * p[1] / p[1] * toScreen(g, xw, Z).ppm;
        return <path key={`r${i}`} d={smoothBlob(p[0], p[1] - rr * 0.45, rr, rr * 0.55, seed + 300 + i, 7, 0.35)} fill={tint(mixHex(rock, '#6A5A4A', 0.2))} stroke={ink} strokeWidth={sw * 0.7} />;
      })}
    </g>
  );
};
