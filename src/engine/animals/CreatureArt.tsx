/* DRAWINGS FOR BIRDS, FISH AND SNAKES (Ultra T17, 2026-12-19; opt-in). The motion comes from Creatures.ts; this file only
   draws a pose. Same ink and flat-colour look as the four-legged animals. Real-animal tells (research 2.3-2.5):
   rock dove = two black wing bars, a small bill with a pale cere, side eyes, red-pink legs; turtle dove = striped neck patch;
   raven = heavy straight bill, wedge tail; eagle and griffon = fingered wing tips, hooked bill; tilapia = deep body, one long
   back fin, round tail; bleak = slim, forked tail; barbel = long, whiskers; Palestine viper = stout, wide head, zig-zag;
   horned viper = a horn over each eye. */
import React from 'react';
import {BirdPose, BirdSpec, FishSpec, HeapFish, FISH, SchoolFish, SnakeFrame, SnakeSpec, V2, fishSpine, soarAt} from './Creatures';
import {hash1} from '../secondary/SimCore';

const INK = '#1B1611';
const D = Math.PI / 180;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const f1 = (n: number) => n.toFixed(1);
/** a smooth closed outline through points */
const blob = (p: V2[], tn = 0.5): string => {
  const n = p.length; let d = `M${f1(p[0][0])} ${f1(p[0][1])}`;
  for (let i = 0; i < n; i++) { const p0 = p[(i - 1 + n) % n], p1 = p[i], p2 = p[(i + 1) % n], p3 = p[(i + 2) % n];
    d += `C${f1(p1[0] + ((p2[0] - p0[0]) * tn) / 3)} ${f1(p1[1] + ((p2[1] - p0[1]) * tn) / 3)} ${f1(p2[0] - ((p3[0] - p1[0]) * tn) / 3)} ${f1(p2[1] - ((p3[1] - p1[1]) * tn) / 3)} ${f1(p2[0])} ${f1(p2[1])}`; }
  return d + 'Z';
};
const poly = (p: V2[], close = true) => p.map((q, i) => `${i ? 'L' : 'M'}${f1(q[0])} ${f1(q[1])}`).join('') + (close ? 'Z' : '');
const rot = (p: V2, deg: number): V2 => { const c = Math.cos(deg * D), s = Math.sin(deg * D); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };

/* =========================================================== BIRDS =========================================================== */
/** A bird in side view. `pose.x, pose.y` is the point where its feet are (or would be); `k` = pixels per rig unit. */
export const BirdArt: React.FC<{spec: BirdSpec; pose: BirdPose; k: number; shadowY?: number; haze?: number}> = ({spec, pose, k, shadowY, haze = 0}) => {
  const L = spec.len, C = spec.colours, W = clamp(L * k * 0.03, 1.5, 5) / k, dk = spec.depth / 0.34;
  const legLen = L * 0.13 * (1 - 0.45 * pose.crouch), bodyC: V2 = [0, -(legLen + L * 0.14 * dk)];
  const B = (x: number, y: number): V2 => { const r = rot([x * L, y * L * dk], -pose.pitch); return [bodyC[0] + r[0], bodyC[1] + r[1]]; };
  const body: V2[] = [B(-0.3, -0.02), B(-0.08, -0.15), B(0.16, -0.15), B(0.31, -0.03), B(0.24, 0.12), B(0.02, 0.17), B(-0.2, 0.11), B(-0.32, 0.03)];
  // head: carried level whatever the body does; it slides along the body for the walking head-bob
  const hr = spec.head * L, neck = B(0.26, -0.1), hc: V2 = [neck[0] + hr * 0.55 + pose.headDx, neck[1] - hr * 0.75], turn = pose.headTurn;
  const billL = spec.bill * L * (1 - 0.45 * Math.abs(turn)), bx = hc[0] + hr * 0.9, by = hc[1] + hr * 0.12;
  const bill: V2[] = spec.hooked ? [[bx - hr * 0.2, by - hr * 0.3], [bx + billL * 0.7, by - hr * 0.22], [bx + billL, by + hr * 0.1], [bx + billL * 0.86, by + hr * 0.5], [bx + billL * 0.6, by + hr * 0.2], [bx - hr * 0.2, by + hr * 0.3]]
    : [[bx - hr * 0.25, by - hr * (spec.bill > 0.1 ? 0.4 : 0.22)], [bx + billL, by + hr * 0.05], [bx - hr * 0.25, by + hr * (spec.bill > 0.1 ? 0.36 : 0.22)]];
  // tail
  const tl = L * (spec.tail === 'short' ? 0.16 : 0.3), tw = L * lerp(0.05, spec.tail === 'short' ? 0.16 : 0.2, pose.tailFan), tr = B(-0.3, 0.0);
  const tdir = rot([-1, 0.12], -pose.pitch * 0.85), tn: V2 = [-tdir[1], tdir[0]];
  const tailP: V2[] = [[tr[0] - tn[0] * L * 0.045, tr[1] - tn[1] * L * 0.045], [tr[0] + tdir[0] * tl - tn[0] * tw, tr[1] + tdir[1] * tl - tn[1] * tw],
    ...(spec.tail === 'wedge' ? [[tr[0] + tdir[0] * tl * 1.14, tr[1] + tdir[1] * tl * 1.14] as V2] : []), [tr[0] + tdir[0] * tl + tn[0] * tw, tr[1] + tdir[1] * tl + tn[1] * tw], [tr[0] + tn[0] * L * 0.045, tr[1] + tn[1] * L * 0.045]];
  // wings
  const sh = B(0.1, -0.09), Lw = spec.span * 0.47, open = Math.pow(1 - pose.folded, 0.7), a = pose.wing * D;
  const wingShape = (near: boolean): {main: V2[]; tip: V2[]} => {
    const persp = (near ? 1 : -1) * 0.13 * Lw * Math.cos(a), reach = Lw * open * (1 - 0.4 * pose.tuck);
    const tipP: V2 = [sh[0] + (-0.3 + 0.55 * pose.fwd - 0.2 * pose.tuck) * reach, sh[1] - Math.sin(a) * reach * 0.92 + persp];
    const ax: V2 = [tipP[0] - sh[0], tipP[1] - sh[1]], al = Math.hypot(ax[0], ax[1]) || 1, ux: V2 = [ax[0] / al, ax[1] / al];
    let rn: V2 = [-ux[1], ux[0]]; if (rn[0] > 0) rn = [-rn[0], -rn[1]];                      // the trailing edge is on the tail side
    const at = (u: number, back: number): V2 => [sh[0] + ux[0] * al * u + rn[0] * back, sh[1] + ux[1] * al * u + rn[1] * back];
    const lead: V2[] = [0, 0.2, 0.45, 0.7, 0.9].map((u) => at(u, -L * (0.09 + 0.1 * Math.sin(Math.PI * Math.min(1, u * 1.25)) * (1 + pose.tuck))));
    const nF = spec.fingers ? 7 : 6, trail: V2[] = [];
    for (let i = 0; i <= nF; i++) { const u = 1 - i / nF, ch = L * (0.08 + 0.26 * (1 - u * u * 0.8)); trail.push(at(Math.min(1, u + 0.07), ch)); if (i < nF) trail.push(at(u - 0.02, ch * 0.86)); }
    const main: V2[] = [...lead, tipP, ...trail], cut = 0.62;
    return {main, tip: [at(cut, -L * 0.16), ...main.filter((q) => (q[0] - sh[0]) * ux[0] + (q[1] - sh[1]) * ux[1] > al * cut), at(cut, L * 0.2)]};
  };
  const nearW = wingShape(true), farW = wingShape(false);
  const fold: V2[] = [B(0.13, -0.11), B(-0.1, -0.13), B(-0.44, 0.0), B(-0.3, 0.06), B(0.02, 0.07), B(0.14, 0.0)];
  const hip = B(-0.02, 0.12), foot = (f?: {x: number; lift: number}, dx = 0): V2 => (f ? [(f.x - pose.x) * pose.facing, -f.lift] : [dx, 0]);
  const fl = foot(pose.feet?.l, -L * 0.03), fr = foot(pose.feet?.r, L * 0.04), legA = clamp(pose.legs);
  const legPath = (to: V2, key: string) => { const end: V2 = pose.airborne ? [hip[0] + lerp(-L * 0.1, L * 0.06, legA), hip[1] + lerp(L * 0.02, L * 0.12, legA)] : to; const knee: V2 = [lerp(hip[0], end[0], 0.5) - L * 0.03, lerp(hip[1], end[1], 0.5)];
    return <g key={key}><path d={poly([hip, knee, end], false)} stroke={C.leg} strokeWidth={Math.max(W * 0.9, L * 0.022)} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {!pose.airborne && <path d={`M${f1(end[0] - L * 0.03)} ${f1(end[1])}L${f1(end[0] + L * 0.07)} ${f1(end[1])}`} stroke={C.leg} strokeWidth={Math.max(W * 0.9, L * 0.022)} strokeLinecap="round" />}</g>; };
  const showLegs = !pose.airborne || legA > 0.12, st = {stroke: INK, strokeWidth: W, strokeLinejoin: 'round' as const};
  return (
    <g>
      {shadowY !== undefined && <ellipse cx={pose.x} cy={shadowY} rx={L * 0.3 * k * (pose.airborne ? 0.8 : 1)} ry={L * 0.045 * k} fill="#1B1611" opacity={pose.airborne ? clamp(0.16 - (shadowY - pose.y) / (L * k * 60)) : 0.22} />}
      <g transform={`translate(${f1(pose.x)} ${f1(pose.y)}) scale(${(pose.facing * k).toFixed(4)} ${k.toFixed(4)})`} opacity={1 - haze}>
        {open > 0.06 && <g><path d={poly(farW.main)} fill={C.tip} {...st} /></g>}
        <path d={poly(tailP)} fill={spec.kind === 'turtleDove' ? C.tip : C.body} {...st} />
        {C.tailBand && <path d={poly([lerp2(tailP[0], tailP[1], 0.78), tailP[1], ...(spec.tail === 'wedge' ? [tailP[2]] : []), tailP[tailP.length - 2], lerp2(tailP[tailP.length - 1], tailP[tailP.length - 2], 0.78)])} fill={C.tailBand} opacity={0.9} />}
        {showLegs && legPath(fl, 'l')}
        <path d={blob(body, 0.55)} fill={C.body} {...st} />
        <path d={blob([B(0.3, 0.0), B(0.22, 0.12), B(0.0, 0.16), B(-0.16, 0.1), B(0.02, 0.07), B(0.2, 0.03)], 0.5)} fill={C.belly} opacity={0.9} />
        {showLegs && legPath(fr, 'r')}
        {/* the neck and head, drawn level */}
        <path d={blob([B(0.18, -0.15), [hc[0] - hr * 0.7, hc[1] - hr * 0.5], [hc[0], hc[1] - hr], [hc[0] + hr, hc[1]], [hc[0] + hr * 0.4, hc[1] + hr * 0.9], B(0.31, 0.0), B(0.2, 0.02)], 0.55)} fill={C.head} {...st} />
        {C.neck && <path d={blob([B(0.22, -0.13), [hc[0] - hr * 0.5, hc[1] + hr * 0.2], [hc[0] + hr * 0.35, hc[1] + hr * 0.85], B(0.3, -0.03)], 0.5)} fill={C.neck} opacity={spec.kind === 'turtleDove' ? 0.95 : 0.6} />}
        {spec.kind === 'turtleDove' && [0, 1, 2].map((i) => <path key={i} d={`M${f1(hc[0] - hr * 0.3 + i * hr * 0.24)} ${f1(hc[1] + hr * 0.3)}l${f1(hr * 0.1)} ${f1(hr * 0.5)}`} stroke="#F2EEE6" strokeWidth={W * 0.8} />)}
        {spec.kind === 'griffon' && <ellipse cx={B(0.24, -0.12)[0]} cy={B(0.24, -0.12)[1]} rx={hr * 1.5} ry={hr * 0.75} fill="#F4EEE0" stroke={INK} strokeWidth={W * 0.8} />}
        {spec.kind === 'eagle' && <path d={blob([[hc[0] - hr * 0.9, hc[1] - hr * 0.2], [hc[0] - hr * 0.2, hc[1] - hr * 0.95], [hc[0] - hr * 0.1, hc[1] + hr * 0.6], B(0.2, -0.12)], 0.5)} fill="#C89A50" opacity={0.85} />}
        <path d={spec.hooked ? blob(bill, 0.35) : poly(bill)} fill={C.bill} {...st} />
        {(spec.kind === 'dove' || spec.kind === 'whiteDove') && <ellipse cx={bx} cy={by - hr * 0.16} rx={hr * 0.2} ry={hr * 0.14} fill="#E6E2DA" stroke={INK} strokeWidth={W * 0.5} />}
        <circle cx={hc[0] + hr * (0.28 + 0.2 * turn)} cy={hc[1] - hr * 0.12} r={hr * 0.2} fill={C.eye} stroke={INK} strokeWidth={W * 0.6} />
        <circle cx={hc[0] + hr * (0.3 + 0.2 * turn)} cy={hc[1] - hr * 0.12} r={hr * 0.09} fill="#141210" />
        {/* near wing: folded on the back, or open */}
        {pose.folded > 0.5 && <g opacity={clamp((pose.folded - 0.5) / 0.2)}><path d={blob(fold, 0.55)} fill={C.wing} {...st} />
          {C.bar && [0.42, 0.66].map((u) => <path key={u} d={poly([lerp2(fold[0], fold[2], u), lerp2(fold[5], fold[3], u)], false)} stroke={C.bar} strokeWidth={L * 0.035} strokeLinecap="round" />)}
          <path d={blob([lerp2(fold[0], fold[2], 0.78), fold[2], fold[3], lerp2(fold[5], fold[3], 0.8)], 0.5)} fill={C.tip} opacity={0.85} /></g>}
        {open > 0.06 && <g><path d={poly(nearW.main)} fill={C.wing} {...st} /><path d={poly(nearW.tip)} fill={C.tip} opacity={0.85} /><path d={poly(nearW.main)} fill="none" {...st} /></g>}
      </g>
    </g>
  );
};
const lerp2 = (a: V2, b: V2, k: number): V2 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

/** A big bird soaring, seen from the ground: wings spread and still, tip "fingers" separate and flexing. */
export const BirdSoarArt: React.FC<{spec: BirdSpec; s: ReturnType<typeof soarAt>; k: number}> = ({spec, s, k}) => {
  const h = spec.span / 2, L = spec.len, C = spec.colours, n = Math.max(3, spec.fingers), ch = L * 0.46, kk = k * s.scale, W = clamp(L * kk * 0.02, 1.2, 4) / kk;
  // nose toward +x; the wings run along +-y
  const wing = (sg: 1 | -1): V2[] => {
    const pts: V2[] = [[ch * 0.5, sg * L * 0.08], [ch * 0.78, sg * h * 0.4], [ch * 0.36, sg * h * 0.86]];
    for (let i = 0; i < n; i++) { const u = i / (n - 1), fx = lerp(ch * 0.34, -ch * 0.62, u), flex = (s.tipFlex - 0.5) * L * 0.04; pts.push([fx + L * 0.03, sg * (h * (1 - 0.035 * Math.abs(u - 0.3) * 4) + flex)]); if (i < n - 1) pts.push([fx - (ch * 0.96) / (n - 1) / 2, sg * h * 0.88]); }
    pts.push([-ch * 0.62, sg * h * 0.6], [-ch * 0.5, sg * L * 0.1]);
    return pts;
  };
  const tail: V2[] = spec.tail === 'short' ? [[-L * 0.3, -L * 0.1], [-L * 0.52, -L * 0.15], [-L * 0.55, 0], [-L * 0.52, L * 0.15], [-L * 0.3, L * 0.1]] : [[-L * 0.3, -L * 0.08], [-L * 0.68, -L * 0.2], [-L * 0.72, 0], [-L * 0.68, L * 0.2], [-L * 0.3, L * 0.08]];
  const st = {stroke: INK, strokeWidth: W, strokeLinejoin: 'round' as const};
  return (
    <g transform={`translate(${f1(s.x)} ${f1(s.y)}) scale(${kk.toFixed(4)} ${(kk * 0.72).toFixed(4)}) rotate(${f1(s.course)})`}>
      <path d={poly(tail)} fill={C.tip} {...st} />
      {([1, -1] as const).map((sg) => <g key={sg}><path d={poly(wing(sg))} fill={C.tip} {...st} /><path d={poly([[ch * 0.5, sg * L * 0.08], [ch * 0.78, sg * h * 0.4], [ch * 0.36, sg * h * 0.84], [-ch * 0.1, sg * h * 0.8], [-ch * 0.05, sg * L * 0.1]])} fill={C.wing} /></g>)}
      <path d={blob([[L * 0.34, 0], [L * 0.1, -L * 0.1], [-L * 0.32, -L * 0.07], [-L * 0.36, 0], [-L * 0.32, L * 0.07], [L * 0.1, L * 0.1]], 0.5)} fill={C.belly} {...st} />
      <circle cx={L * 0.36} cy={s.headLook * L * 0.02} r={spec.head * L * 0.9} fill={C.head} {...st} />
      <path d={poly([[L * 0.36 + spec.head * L * 0.7, -L * 0.02], [L * 0.36 + spec.head * L * 0.9 + spec.bill * L * 0.8, s.headLook * L * 0.02], [L * 0.36 + spec.head * L * 0.7, L * 0.02]])} fill={C.bill} stroke={INK} strokeWidth={W * 0.7} />
    </g>
  );
};

/* =========================================================== FISH =========================================================== */
const prof = (x: number) => Math.max(0.2, Math.pow(Math.sin(Math.PI * Math.pow(clamp(x / 0.9), 0.78)), 0.72));
/** A fish. `view='side'`: the flat side toward us (a fish held up, a heap in the boat, an underwater side shot).
 *  `view='top'`: seen from above through the water (a school beside the boat): the swimming wave shows in full.
 *  `curv` bends the whole body into a C (a landed fish flapping). The nose is at the origin and it faces `heading`. */
export const FishArt: React.FC<{spec: FishSpec; t: number; x: number; y: number; k: number; heading?: number; view?: 'side' | 'top'; speedBL?: number; seed?: number; turn?: number; curv?: number;
  size?: number; gill?: number; opacity?: number; flipY?: boolean}> = ({spec, t, x, y, k, heading = 0, view = 'side', speedBL = 1, seed = 1, turn = 0, curv, size = 1, gill = 0, opacity = 1, flipY}) => {
  const L = spec.L, C = spec.colours, landed = curv !== undefined, sp = fishSpine(spec, t, {speedBL: landed ? 0 : speedBL, seed, turn, n: 14}), n = sp.pts.length - 1;
  const top = view === 'top', W = clamp(L * k * size * 0.03, 1.2, 4.5) / (k * size), half = (i: number) => (top ? Math.max(0.2, spec.depth * 0.5) : spec.depth) * 0.5 * L * prof(i / n) * (i / n > 0.9 ? 0.55 : 1);
  // the midline as drawn. Top view: the wave lies in the picture. Side view: the wave swings toward and away from us, so the
  // body only shortens a little and shows a trace of the bend; a landed fish bends in the picture into a C.
  const mid: V2[] = []; let cx = 0;
  for (let i = 0; i <= n; i++) {
    const p = sp.pts[i], u = i / n, lat = landed ? (curv ?? 0) * u * u * 0.45 * L : p[1];
    if (i) { const dl = lat - (landed ? (curv ?? 0) * Math.pow((i - 1) / n, 2) * 0.45 * L : sp.pts[i - 1][1]), seg = L / n; cx += top || landed ? Math.sqrt(Math.max(0, seg * seg - dl * dl)) : seg * Math.cos(Math.atan2(dl, seg) * 0.9); }
    mid.push([-cx, top || landed ? lat : lat * 0.16]);
  }
  const bodyEnd = Math.round(n * 0.9), up: V2[] = [], dn: V2[] = [];
  for (let i = 0; i <= bodyEnd; i++) { const a = mid[Math.max(0, i - 1)], b = mid[Math.min(n, i + 1)], dl = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / dl, ny = -(b[0] - a[0]) / dl, h = i === 0 ? half(0) * 0.5 : half(i);
    up.push([mid[i][0] - nx * h, mid[i][1] - ny * h]); dn.push([mid[i][0] + nx * h, mid[i][1] + ny * h]); }
  const pe = mid[bodyEnd], te = mid[n], td: V2 = [te[0] - pe[0], te[1] - pe[1]], tl = Math.hypot(td[0], td[1]) || 1, tx: V2 = [td[0] / tl, td[1] / tl], ty: V2 = [tx[1], -tx[0]];
  const tailK = top ? 0.07 : landed ? 1 : Math.max(0.3, Math.abs(Math.cos(sp.tailDeg * 2.4 * D))), th = top ? L * 0.028 : spec.depth * L * (spec.tail === 'fork' ? 0.62 : 0.4), tlen = L * (top ? 0.15 : 0.2 * tailK);
  const tail: V2[] = spec.tail === 'fork' && !top ? [pe, [pe[0] + tx[0] * tlen - ty[0] * th, pe[1] + tx[1] * tlen - ty[1] * th], [pe[0] + tx[0] * tlen * 0.5, pe[1] + tx[1] * tlen * 0.5], [pe[0] + tx[0] * tlen + ty[0] * th, pe[1] + tx[1] * tlen + ty[1] * th]]
    : [pe, [pe[0] + tx[0] * tlen * 0.55 - ty[0] * th * 0.9, pe[1] + tx[1] * tlen * 0.55 - ty[1] * th * 0.9], [pe[0] + tx[0] * tlen * 0.95 - ty[0] * th * 0.7, pe[1] + tx[1] * tlen * 0.95 - ty[1] * th * 0.7], [pe[0] + tx[0] * tlen * 1.05, pe[1] + tx[1] * tlen * 1.05],
      [pe[0] + tx[0] * tlen * 0.95 + ty[0] * th * 0.7, pe[1] + tx[1] * tlen * 0.95 + ty[1] * th * 0.7], [pe[0] + tx[0] * tlen * 0.55 + ty[0] * th * 0.9, pe[1] + tx[1] * tlen * 0.55 + ty[1] * th * 0.9]];
  const face = top || Math.cos(heading * D) >= 0 ? 1 : -1;
  const outline = [...up, ...dn.slice().reverse()], st = {stroke: INK, strokeWidth: W, strokeLinejoin: 'round' as const};
  const at = (u: number, v: number): V2 => { const i = clamp(u) * bodyEnd, i0 = Math.floor(i), i1 = Math.min(bodyEnd, i0 + 1), f = i - i0, a = lerp2(up[i0], up[i1], f), b = lerp2(dn[i0], dn[i1], f); return lerp2(a, b, v); };
  const fan = Math.sin(t * 9 + seed) * 0.5 + 0.5;
  return (
    <g transform={`translate(${f1(x)} ${f1(y)}) rotate(${f1(face > 0 ? heading : heading - 180)}) scale(${(face * k * size).toFixed(4)} ${((flipY ? -1 : 1) * k * size).toFixed(4)})`} opacity={opacity}>
      {!top && <path d={poly(spec.kind === 'tilapia' ? [at(0.22, 0), ...[0.28, 0.36, 0.44, 0.52].flatMap((u) => [addV(at(u, 0), [0, -L * 0.075]), addV(at(u + 0.03, 0), [0, -L * 0.045])]), addV(at(0.72, 0), [0, -L * 0.085]), at(0.84, 0)] : [at(0.4, 0), addV(at(0.46, 0), [0, -L * 0.08]), at(0.62, 0)])} fill={C.fin} {...st} />}
      {!top && <path d={poly([at(0.6, 1), addV(at(0.7, 1), [0, L * 0.06]), at(0.8, 1)])} fill={C.fin} {...st} />}
      <path d={spec.tail === 'fork' && !top ? poly(tail) : blob(tail, 0.5)} fill={C.fin} {...st} />
      {top && spec.kind !== 'bleak' && ([0, 1] as const).map((v) => <path key={v} d={poly([at(0.24, v), addV(at(0.36, v), [0, (v ? 1 : -1) * L * (0.035 + 0.05 * (sp.hover ? fan : 0.2))]), at(0.36, v)])} fill={C.fin} stroke={INK} strokeWidth={W * 0.7} strokeLinejoin="round" />)}
      <path d={blob(outline, 0.45)} fill={top ? C.back : C.side} {...st} />
      {!top && <path d={blob([...up.slice(1), ...up.slice(1).map((_, j, arr) => at((arr.length - j) / bodyEnd, 0.3)).filter((_, j) => j % 2 === 0)], 0.4)} fill={C.back} opacity={0.75} />}
      {!top && <path d={blob([...dn.slice(1, -1), ...dn.slice(1, -1).map((_, j, arr) => at((arr.length - j) / bodyEnd, 0.76)).filter((_, j) => j % 2 === 0)], 0.4)} fill={C.belly} opacity={0.8} />}
      {top && <path d={poly([at(0.12, 0.5), at(0.85, 0.5)], false)} stroke={C.side} strokeWidth={half(4) * 0.5} strokeLinecap="round" opacity={0.5} />}
      {!top && <path d={`M${f1(at(0.2 + 0.012 * gill, 0.12)[0])} ${f1(at(0.2, 0.12)[1])}Q${f1(at(0.245 + 0.02 * gill, 0.5)[0])} ${f1(at(0.24, 0.5)[1])} ${f1(at(0.2 + 0.012 * gill, 0.86)[0])} ${f1(at(0.2, 0.86)[1])}`} stroke={INK} strokeWidth={W * 0.8} fill="none" />}
      {!top && <path d={poly([at(0.27, 0.56), addV(at(0.36, 0.62), [0, L * 0.02 * (sp.hover ? fan * 2 : 1)]), at(0.3, 0.72)])} fill={C.fin} stroke={INK} strokeWidth={W * 0.7} strokeLinejoin="round" />}
      {!top && <path d={poly([at(0.3, 0.2), at(0.7, 0.24)], false)} stroke="#FFFFFF" strokeWidth={W * 1.1} strokeLinecap="round" opacity={0.45} />}
      {top ? ([0.18, 0.82] as const).map((v) => <circle key={v} cx={at(0.09, v)[0]} cy={at(0.09, v)[1]} r={L * 0.012} fill="#141210" />)
        : <g><circle cx={at(0.1, 0.36)[0]} cy={at(0.1, 0.36)[1]} r={L * (spec.kind === 'bleak' ? 0.03 : 0.024)} fill="#F2EEDC" stroke={INK} strokeWidth={W * 0.6} /><circle cx={at(0.1, 0.36)[0]} cy={at(0.1, 0.36)[1]} r={L * 0.012} fill="#141210" />
          <path d={poly([at(0.0, 0.62), at(0.045, 0.66)], false)} stroke={INK} strokeWidth={W * 0.8} strokeLinecap="round" /></g>}
      {spec.barbels && !top && [0.03, 0.06].map((u) => <path key={u} d={`M${f1(at(u, 0.8)[0])} ${f1(at(u, 0.8)[1])}q${f1(-L * 0.01)} ${f1(L * 0.035)} ${f1(-L * 0.03)} ${f1(L * 0.04)}`} stroke={INK} strokeWidth={W * 0.7} fill="none" strokeLinecap="round" />)}
    </g>
  );
};
const addV = (a: V2, b: V2): V2 => [a[0] + b[0], a[1] + b[1]];
/** a school seen from above (give it schoolAt's list). Deeper fish are fainter and smaller. */
export const SchoolArt: React.FC<{spec: FishSpec; fish: SchoolFish[]; t: number; k: number; speedBL?: number}> = ({spec, fish, t, k, speedBL = 2}) => (
  <g>{fish.slice().sort((a, b) => b.depth - a.depth).map((f) => <FishArt key={f.seed} spec={spec} t={t} x={f.x} y={f.y} k={k} heading={f.heading} view="top" speedBL={speedBL} seed={f.seed} turn={f.turn} size={f.size * (1 - 0.15 * f.depth)} opacity={1 - 0.4 * f.depth} />)}</g>
);
/** a heap of landed fish (give it heapAt's list); `x, y` = the middle of the heap's base */
export const HeapArt: React.FC<{fish: HeapFish[]; t: number; x: number; y: number; k: number}> = ({fish, t, x, y, k}) => (
  <g>{fish.map((f) => <FishArt key={f.seed} spec={FISH[f.kind]} t={t} x={x + f.x * k + (f.flip ? -1 : 1) * FISH[f.kind].L * 0.5 * k * f.size} y={y + f.y * k - f.hop * k} k={k} size={f.size} heading={f.flip ? 180 - f.rot : f.rot}
    curv={f.curv} gill={f.gill} seed={f.seed} flipY={hash1(f.seed) < 0.3} />)}</g>
);

/* =========================================================== SNAKES =========================================================== */
/** how the ground is seen: a point `y` units away on the ground is drawn this much higher on the screen */
export const GROUND_K = 0.42;
/** A snake from a SnakeFrame. `x, y` = where ground point (0, 0) is drawn. Parts that are lifted cast a shadow where they were. */
export const SnakeArt: React.FC<{spec: SnakeSpec; f: SnakeFrame; x: number; y: number; k: number; showPath?: boolean}> = ({spec, f, x, y, k}) => {
  const L = spec.L, C = spec.colours, n = f.pts.length - 1, W = clamp(L * k * 0.012, 1.4, 4);
  const G = (p: V2, lift = 0): V2 => [x + p[0] * k, y + (p[1] * GROUND_K - lift) * k];
  const width = (s: number) => L * spec.girth * (s < 0.05 ? lerp(0.62, 0.5, s / 0.05) : Math.pow(Math.sin(Math.PI * Math.pow(clamp((s - 0.02) / 0.98), 0.62)), 0.6)) * k * (s > 0.9 ? Math.max(0.12, (1 - s) / 0.1) : 1);
  const P = f.pts.map((p, i) => G(p, f.lift[i])), S = f.pts.map((p) => G(p, 0));
  const ribbon = (i0: number, i1: number, pts: V2[], wk = 1): V2[] => { const a: V2[] = [], b: V2[] = [];
    for (let i = i0; i <= i1; i++) { const p0 = pts[Math.max(0, i - 1)], p1 = pts[Math.min(n, i + 1)], dl = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1, nx = -(p1[1] - p0[1]) / dl, ny = (p1[0] - p0[0]) / dl, h = width(i / n) * 0.5 * wk; a.push([pts[i][0] + nx * h, pts[i][1] + ny * h]); b.push([pts[i][0] - nx * h, pts[i][1] - ny * h]); }
    return [...a, ...b.reverse()]; };
  const parts: [number, number][] = f.split ? [[f.split - 1, n], [1, f.split]] : [[1, n]];
  // head: a wide spade, clearly broader than the neck
  const hd: V2 = [P[0][0] - P[2][0], P[0][1] - P[2][1]], hl = Math.hypot(hd[0], hd[1]) || 1, hx: V2 = [hd[0] / hl, hd[1] / hl], hy: V2 = [-hx[1], hx[0]], HL = L * 0.075 * k, HW = L * spec.headW * 0.5 * k;
  const H = (a: number, b: number): V2 => [P[1][0] + hx[0] * a * HL + hy[0] * b * HW, P[1][1] + hx[1] * a * HL + hy[1] * b * HW * 0.8];
  const head: V2[] = [H(-0.1, -0.5), H(0.25, -1), H(0.75, -0.72), H(1.12, 0), H(0.75, 0.72), H(0.25, 1), H(-0.1, 0.5)];
  const marks: {i: number; node: React.ReactNode}[] = [];
  for (let j = 0; j < 22; j++) { const s = 0.09 + j * 0.039, i = Math.round(s * n); if (i >= n - 1) break; const p0 = P[i - 1], p1 = P[i + 1], dl = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1, ux = (p1[0] - p0[0]) / dl, uy = (p1[1] - p0[1]) / dl, w = width(s) * 0.5, off = spec.horns ? 0 : (j % 2 ? 1 : -1) * w * 0.22, c: V2 = [P[i][0] - uy * off, P[i][1] + ux * off], a = L * 0.02 * k;
    marks.push({i, node: spec.horns ? <g key={j}>{[-1, 1].map((sg) => <ellipse key={sg} cx={c[0] - uy * w * 0.45 * sg} cy={c[1] + ux * w * 0.45 * sg} rx={a * 0.7} ry={w * 0.3} transform={`rotate(${f1(Math.atan2(uy, ux) / D)} ${f1(c[0] - uy * w * 0.45 * sg)} ${f1(c[1] + ux * w * 0.45 * sg)})`} fill={C.mark} opacity={0.75} />)}</g>
      : <path key={j} d={poly([[c[0] - ux * a, c[1] - uy * a], [c[0] - uy * w * 0.62, c[1] + ux * w * 0.62], [c[0] + ux * a, c[1] + uy * a], [c[0] + uy * w * 0.62, c[1] - ux * w * 0.62]])} fill={C.mark} opacity={0.9} />}); }
  const tip = H(1.12, 0), tg = f.tongue * L * 0.06 * k;
  return (
    <g>
      {f.tracks.map((tr, i) => <path key={`t${i}`} d={poly(tr.map((p) => G(p)), false)} stroke="#8A7450" strokeWidth={L * spec.girth * 0.55 * k} strokeLinecap="round" fill="none" opacity={0.42} />)}
      <path d={poly(ribbon(1, n, S, 0.9))} fill="#1B1611" opacity={0.2} />
      {parts.map(([a, b], pi) => <g key={pi}><path d={blob(ribbon(a, b, P), 0.35)} fill={C.body} stroke={INK} strokeWidth={W} strokeLinejoin="round" />
        {marks.filter((m) => (f.split ? (pi === 0 ? m.i >= f.split : m.i < f.split) : true)).map((m) => m.node)}</g>)}
      {tg > 0.5 && <path d={`M${f1(tip[0])} ${f1(tip[1])}l${f1(hx[0] * tg * 0.7)} ${f1(hx[1] * tg * 0.7)}l${f1(hx[0] * tg * 0.3 + hy[0] * tg * 0.18)} ${f1(hx[1] * tg * 0.3 + hy[1] * tg * 0.18)}M${f1(tip[0] + hx[0] * tg * 0.7)} ${f1(tip[1] + hx[1] * tg * 0.7)}l${f1(hx[0] * tg * 0.3 - hy[0] * tg * 0.18)} ${f1(hx[1] * tg * 0.3 - hy[1] * tg * 0.18)}`} stroke="#3A1A1A" strokeWidth={W * 0.7} fill="none" strokeLinecap="round" />}
      <path d={blob(head, 0.5)} fill={C.head} stroke={INK} strokeWidth={W} strokeLinejoin="round" />
      {[-1, 1].map((sg) => <g key={sg}><circle cx={H(0.62, 0.55 * sg)[0]} cy={H(0.62, 0.55 * sg)[1]} r={HW * 0.17} fill="#141210" />
        {spec.horns && <path d={poly([H(0.5, 0.5 * sg), H(0.42, 1.25 * sg), H(0.66, 0.62 * sg)])} fill={C.mark} stroke={INK} strokeWidth={W * 0.6} strokeLinejoin="round" />}</g>)}
    </g>
  );
};
