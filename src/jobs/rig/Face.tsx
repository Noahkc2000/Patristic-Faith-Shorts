// Jobs rig head + face: per-character head shapes, physical eye turn (far eye narrows), lidded vertical-oval eyes, thick
// 3-point brows, noses that break the outline only in profile, 9 mouth shapes (Rhubarb A–H + X), ears, glasses, moustache.
// Head-local coordinates: centre (0,0), half-width W, half-height H, turn θ in degrees (0 front, ±90 profile, 180 back).
import React from 'react';
import {Part} from './Ink';
import {INK, PAL, shadowOf} from './style';
import {P, clamp, ellipsePath, lerp, smoothClosed, smoothOpen} from './geom';

const D2R = Math.PI / 180;
export type HeadShape = 'egg' | 'pear' | 'square' | 'round' | 'long';
export type Nose = 'button' | 'hook' | 'bulb' | 'straight';

export type Expr = {
  browIn: number; browMid: number; browOut: number; browAsym?: number; // raises (+ up); asym lifts the screen-right brow
  lidTop: number; lidTilt?: number; lidBot: number; pupil?: number;
  curve: number; open: number; width: number; round?: number; skew?: number; teeth?: boolean;
  lookX?: number; lookY?: number;
};
export const EXPR: Record<string, Expr> = {
  content: {browIn: 0, browMid: 0.12, browOut: 0, lidTop: 0.16, lidBot: 0.08, curve: 0.38, open: 0, width: 1},
  joy: {browIn: 0.35, browMid: 0.45, browOut: 0.2, lidTop: 0.04, lidBot: 0.4, curve: 1, open: 0.5, width: 1.18, teeth: true},
  worried: {browIn: 0.75, browMid: 0.35, browOut: -0.15, lidTop: 0.02, lidTilt: -12, lidBot: 0, curve: -0.35, open: 0.08, width: 0.75},
  afraid: {browIn: 0.95, browMid: 0.85, browOut: 0.35, lidTop: 0, lidBot: 0, pupil: 0.72, curve: -0.45, open: 0.42, width: 0.85, round: 0.25},
  angry: {browIn: -0.8, browMid: -0.2, browOut: 0.25, lidTop: 0.3, lidTilt: 16, lidBot: 0.1, curve: -0.5, open: 0, width: 0.9},
  sad: {browIn: 0.6, browMid: 0.2, browOut: -0.4, lidTop: 0.36, lidTilt: -14, lidBot: 0.05, curve: -0.65, open: 0, width: 0.8, lookY: 0.4},
  surprised: {browIn: 0.95, browMid: 1.05, browOut: 0.8, lidTop: 0, lidBot: 0, pupil: 0.85, curve: 0, open: 0.75, width: 0.7, round: 0.8},
  smug: {browIn: 0, browMid: 0.05, browOut: 0, browAsym: 0.7, lidTop: 0.42, lidBot: 0.12, curve: 0.45, skew: 0.7, open: 0, width: 0.95},
  thinking: {browIn: 0.25, browMid: 0.35, browOut: 0.05, browAsym: -0.45, lidTop: 0.22, lidBot: 0.05, curve: -0.05, skew: -0.45, open: 0, width: 0.7, lookX: 0.7, lookY: -0.6},
  tired: {browIn: 0.05, browMid: -0.1, browOut: -0.3, lidTop: 0.55, lidBot: 0.12, curve: -0.15, open: 0, width: 0.85, lookY: 0.3},
  determined: {browIn: -0.45, browMid: -0.1, browOut: 0.1, lidTop: 0.2, lidTilt: 8, lidBot: 0.12, curve: -0.08, open: 0, width: 0.95},
};
export type ExprName = keyof typeof EXPR;
const KEYS: (keyof Expr)[] = ['browIn', 'browMid', 'browOut', 'browAsym', 'lidTop', 'lidTilt', 'lidBot', 'pupil', 'curve', 'open', 'width', 'round', 'skew', 'lookX', 'lookY'];
const DEF: Partial<Expr> = {browAsym: 0, lidTilt: 0, pupil: 1, round: 0, skew: 0, lookX: 0, lookY: 0};
export function blendExpr(a: Expr, b: Expr, t: number): Expr {
  const o: any = {};
  for (const k of KEYS) o[k] = lerp((a[k] as number) ?? (DEF[k] as number) ?? 0, (b[k] as number) ?? (DEF[k] as number) ?? 0, t);
  o.teeth = t < 0.5 ? a.teeth : b.teeth;
  return o as Expr;
}
/** Rhubarb visemes → mouth overrides (open, width, round, teeth). X = the expression's own resting mouth. */
export const VISEME: Record<string, {open: number; width: number; round: number; teeth: boolean} | null> = {
  X: null, A: {open: 0, width: 0.9, round: 0, teeth: false}, B: {open: 0.24, width: 1, round: 0, teeth: true},
  C: {open: 0.45, width: 1.05, round: 0.05, teeth: true}, D: {open: 0.72, width: 1.1, round: 0.1, teeth: true},
  E: {open: 0.45, width: 0.8, round: 0.5, teeth: false}, F: {open: 0.26, width: 0.55, round: 0.9, teeth: false},
  G: {open: 0.18, width: 0.95, round: 0, teeth: true}, H: {open: 0.34, width: 0.95, round: 0.1, teeth: true},
};

export function headOutline(shape: HeadShape, W: number, H: number, theta: number): P[] {
  const cfg = {
    egg: {top: 1.0, bot: 0.8, nT: 2.1, nB: 2.0}, pear: {top: 0.86, bot: 1.04, nT: 2.0, nB: 2.4},
    square: {top: 0.96, bot: 0.98, nT: 2.2, nB: 3.4}, round: {top: 1, bot: 0.96, nT: 2, nB: 2},
    long: {top: 0.97, bot: 0.86, nT: 2.1, nB: 2.3},
  }[shape];
  const s = Math.sin(theta * D2R);
  const pts: P[] = [];
  const N = 28;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2 - Math.PI / 2;
    const c = Math.cos(a), sn = Math.sin(a);
    const n = sn < 0 ? cfg.nT : cfg.nB;
    const yy = Math.sign(sn) * Math.pow(Math.abs(sn), 2 / n);
    const wm = lerp(cfg.top, cfg.bot, (yy + 1) / 2);
    let x = W * wm * Math.sign(c) * Math.pow(Math.abs(c), 2 / n);
    const y = H * yy;
    if (yy > 0) x += s * W * 0.1 * yy;                 // the jaw follows the face a little on a turn
    pts.push([x, y]);
  }
  return pts;
}

export type FaceLook = {
  W: number; H: number; shape: HeadShape; skin: string; iris: string; nose: Nose; eyeScale?: number; eyeY?: number;
  browColor: string; browThick?: number; glasses?: boolean; moustache?: string; blush?: number; kid?: boolean; lashes?: boolean;
};

/** Ear parts (behind or in front of the head depending on the turn). */
export function earParts(f: FaceLook, theta: number, front: boolean): Part[] {
  const out: Part[] = [];
  // from BEHIND the ears stick out at the sides over the hair edge (they were hidden under the hair cap)
  const backView = Math.cos(theta * D2R) < -0.5;
  for (const s of [-1, 1]) {
    const a = (s * 90 + theta) * D2R, depth = Math.cos(a);
    const x = f.W * (backView ? 1.02 : 0.97) * Math.sin(a);
    if (depth < -0.3) continue;
    if ((depth > 0.25 || backView) !== front) continue;
    const rx = f.W * (0.12 + 0.08 * Math.max(0, depth)), ry = f.W * 0.24;
    out.push({d: ellipsePath(x, (f.eyeY ?? 0.08) * f.H + f.H * 0.12, rx, ry), fill: f.skin, sh: rx * 0.35});
  }
  return out;
}

export function noseGeom(f: FaceLook, theta: number) {
  const s = Math.sin(theta * D2R), dir = Math.sign(s) || 1, as = Math.abs(s);
  const back = Math.cos(theta * D2R) < -0.2;
  const k = {button: [0.1, 0.08, 0.16], bulb: [0.15, 0.12, 0.2], hook: [0.1, 0.15, 0.3], straight: [0.085, 0.14, 0.24]}[f.nose];
  const W = f.W, eyeY = (f.eyeY ?? 0.08) * f.H;
  const ny = eyeY + f.H * (f.kid ? 0.22 : 0.3);
  const nx = W * (0.72 + 0.26 * as * as) * s;
  const profile = as > 0.7;
  const p = as * k[2] * W;
  // silhouette bump (profile): bridge → tip → under the tip back into the face
  const pts: P[] = [
    [nx - dir * k[0] * W * 0.6, ny - k[1] * W * 2.4],
    [nx + dir * (p * 0.6), ny - k[1] * W * 0.6],
    [nx + dir * (p + k[0] * W * 0.5), ny + (f.nose === 'hook' ? k[1] * W * 0.6 : k[1] * W * 0.2)],
    [nx + dir * p * 0.4, ny + k[1] * W * 0.9],
    [nx - dir * k[0] * W * 0.6, ny + k[1] * W * 0.7],
  ];
  const d = smoothClosed(pts, 0.85);
  // front / 3/4 stroke: the side of the nose facing away from the light + the tip
  const w = k[0] * W, h = k[1] * W;
  const stroke = as < 0.15
    ? `M${nx - w * 0.7} ${ny + h * 0.1}Q${nx - w * 0.9} ${ny + h * 0.95} ${nx} ${ny + h * 0.95}Q${nx + w * 0.9} ${ny + h * 0.95} ${nx + w * 0.7} ${ny + h * 0.1}`
    : `M${nx + dir * w * 0.2} ${ny - h * 1.6}Q${nx + dir * (w * 0.9 + p * 0.5)} ${ny + h * 0.2} ${nx + dir * (w * 0.6 + p * 0.3)} ${ny + h * 0.85}Q${nx} ${ny + h * 1.05} ${nx - dir * w * 0.7} ${ny + h * 0.6}`;
  const tip = {cx: nx + dir * p * 0.3, cy: ny + h * 0.35, rx: w * 0.85, ry: h * 0.7};
  return {d, stroke, tip, nx, ny, profile, hidden: back};
}

/** Everything drawn ON the face (pass-2 decals): eyes, lids, brows, mouth, blush, glasses. */
export const FaceDecals: React.FC<{f: FaceLook; theta: number; e: Expr; viseme?: string; blink?: number; id: string}> = ({f, theta, e, viseme = 'X', blink = 0, id}) => {
  const c = Math.cos(theta * D2R), s = Math.sin(theta * D2R);
  if (c < -0.15) return null;                          // back view: no face
  const W = f.W, H = f.H, eyeY = (f.eyeY ?? 0.08) * H;
  const es = f.eyeScale ?? 1;
  const rx0 = W * 0.18 * es, ry = rx0 * 1.4;   // slightly bigger eyes = more appeal
  const phi = 0.46;
  const uid = id.replace(/[^a-zA-Z0-9_-]/g, '');
  const els: React.ReactNode[] = [];
  const lookX = clamp((e.lookX ?? 0) + s * 0.55, -1, 1), lookY = e.lookY ?? 0;
  const brows: React.ReactNode[] = [];
  for (const side of [-1, 1]) {
    const a = side * phi + theta * D2R;
    const vis = Math.cos(a) / Math.cos(phi);
    if (vis < 0.14) continue;
    const sc = clamp(vis, 0, 1.05);
    const ex = W * 0.84 * Math.sin(a), ey = eyeY;
    const rx = rx0 * sc;
    const cid = `${uid}-e${side}`;
    const lidT = clamp(Math.max(e.lidTop, blink), 0, 1);
    const tilt = Math.tan(((e.lidTilt ?? 0) * D2R)) * rx;
    const yTop = ey - ry + 2 * ry * lidT;
    // inner corner = toward the nose: for the screen-left eye that is +x
    const innerSign = -side;
    const lidEdge = (x: number) => yTop + tilt * ((x - ex) * innerSign) / rx;
    const lidPts: P[] = [[ex - rx * 1.4, ey - ry * 1.5], [ex + rx * 1.4, ey - ry * 1.5], [ex + rx * 1.4, lidEdge(ex + rx * 1.4)], [ex, lidEdge(ex) + ry * 0.18 * Math.sin(lidT * Math.PI)], [ex - rx * 1.4, lidEdge(ex - rx * 1.4)]];
    const lowY = ey + ry - 2 * ry * clamp(e.lidBot, 0, 0.7);
    const lowPts: P[] = [[ex - rx * 1.4, ey + ry * 1.5], [ex + rx * 1.4, ey + ry * 1.5], [ex + rx * 1.4, lowY + ry * 0.25], [ex, lowY - ry * 0.12], [ex - rx * 1.4, lowY + ry * 0.25]];
    const ir = Math.min(rx0, ry) * 0.8 * (e.pupil ?? 1) ** 0.3;
    const ix = ex + lookX * rx * 0.3, iy = ey + lookY * ry * 0.26 + ry * 0.1;
    els.push(
      <g key={`eye${side}`}>
        <defs><clipPath id={cid}><ellipse cx={ex} cy={ey} rx={rx} ry={ry} /></clipPath></defs>
        <ellipse cx={ex} cy={ey} rx={rx} ry={ry} fill={PAL.white} />
        <g clipPath={`url(#${cid})`}>
          <ellipse cx={ix} cy={iy} rx={ir * sc} ry={ir * 1.08} fill={f.iris} />
          <ellipse cx={ix} cy={iy} rx={ir * 0.56 * (e.pupil ?? 1) * sc} ry={ir * 0.62 * (e.pupil ?? 1)} fill={INK} />
          <circle cx={ix - ir * 0.36} cy={iy - ir * 0.42} r={ir * 0.3} fill="#FFFFFF" />
          <path d={smoothClosed(lowPts, 0.6)} fill={f.skin} />
          {e.lidBot > 0.15 ? <path d={smoothOpen([lowPts[4], lowPts[3], lowPts[2]], 0.8)} fill="none" stroke={INK} strokeWidth={2.4} opacity={0.75} /> : null}
          <path d={smoothClosed(lidPts, 0.5)} fill={f.skin} />
          <path d={smoothOpen([lidPts[4], lidPts[3], lidPts[2]], 0.8)} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        </g>
        {e.lidBot > 0.15 ? (
          // a raised cheek (joy/smile) covers the bottom of the eye: the eye outline must not show through it ("monocle")
          <defs><mask id={`${cid}m`} maskUnits="userSpaceOnUse" x={ex - rx * 3} y={ey - ry * 3} width={rx * 6} height={ry * 6}>
            <rect x={ex - rx * 3} y={ey - ry * 3} width={rx * 6} height={ry * 6} fill="#fff" />
            <path d={smoothClosed(lowPts.map(([x, y]) => [x, y + 1.5] as P), 0.6)} fill="#000" />
          </mask></defs>
        ) : null}
        {e.lidBot > 0.15 ? (
          // cover the anti-aliased rim of the eye white under the cheek (else a faint pale ring shows), then redraw the lid line
          <g>
            <defs><clipPath id={`${cid}b`}><ellipse cx={ex} cy={ey} rx={rx + 2.5} ry={ry + 2.5} /></clipPath></defs>
            <path d={smoothClosed(lowPts.map(([x, y]) => [x, y + 1.2] as P), 0.6)} fill={f.skin} clipPath={`url(#${cid}b)`} />
            <g clipPath={`url(#${cid})`}><path d={smoothOpen([lowPts[4], lowPts[3], lowPts[2]], 0.8)} fill="none" stroke={INK} strokeWidth={2.4} opacity={0.75} /></g>
          </g>
        ) : null}
        <ellipse cx={ex} cy={ey} rx={rx} ry={ry} fill="none" stroke={INK} strokeWidth={2.6} mask={e.lidBot > 0.15 ? `url(#${cid}m)` : undefined} />
        {f.lashes ? <path d={`M${ex - innerSign * rx * 0.95} ${lidEdge(ex - innerSign * rx) - 1}l${-innerSign * rx * 0.35} ${-ry * 0.22}`} stroke={INK} strokeWidth={3} strokeLinecap="round" /> : null}
      </g>,
    );
    // brow: inner / mid / outer control points, thick at the inner end
    const Rb = W * 0.1;
    const asym = side > 0 ? (e.browAsym ?? 0) : 0;
    const by = ey - ry - W * 0.11;
    const pIn: P = [ex + innerSign * rx * 0.85, by - (e.browIn + asym) * Rb];
    const pMid: P = [ex - innerSign * rx * 0.15, by - ry * 0.18 - (e.browMid + asym) * Rb];
    const pOut: P = [ex - innerSign * rx * 1.25, by + ry * 0.05 - (e.browOut + asym) * Rb];
    const t0 = (f.browThick ?? 1) * W * 0.085;
    const up = (p: P, t: number): P => [p[0], p[1] - t / 2];
    const dn = (p: P, t: number): P => [p[0], p[1] + t / 2];
    const bp = smoothClosed([up(pIn, t0), up(pMid, t0 * 1.05), up(pOut, t0 * 0.5), [pOut[0] - innerSign * t0 * 0.2, pOut[1]], dn(pOut, t0 * 0.5), dn(pMid, t0 * 1.05), dn(pIn, t0), [pIn[0] + innerSign * t0 * 0.35, pIn[1]]], 0.8);
    brows.push(<path key={`brow${side}`} d={bp} fill={f.browColor} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />);
    if (f.glasses) {
      els.push(<ellipse key={`gl${side}`} cx={ex} cy={ey + ry * 0.05} rx={ry * 1.18 * sc} ry={ry * 1.12} fill="rgba(230,240,255,0.18)" stroke={INK} strokeWidth={3} />);
    }
  }
  if (f.glasses && Math.abs(s) < 0.8) {
    const a1 = -phi + theta * D2R, a2 = phi + theta * D2R;
    const x1 = W * 0.9 * Math.sin(a1) + ry * 1.18 * clamp(Math.cos(a1) / Math.cos(phi), 0, 1.05);
    const x2 = W * 0.9 * Math.sin(a2) - ry * 1.18 * clamp(Math.cos(a2) / Math.cos(phi), 0, 1.05);
    els.push(<path key="bridge" d={`M${x1} ${eyeY - ry * 0.15}Q${(x1 + x2) / 2} ${eyeY - ry * 0.45} ${x2} ${eyeY - ry * 0.15}`} fill="none" stroke={INK} strokeWidth={2.8} />);
  }
  // blush
  if (f.blush) {
    for (const side of [-1, 1]) {
      const a = side * 0.62 + theta * D2R;
      if (Math.cos(a) < 0.2) continue;
      els.push(<ellipse key={`bl${side}`} cx={W * 0.86 * Math.sin(a)} cy={eyeY + H * 0.3} rx={W * 0.15 * Math.cos(a)} ry={W * 0.08} fill="#E07A6A" opacity={f.blush} />);
    }
  }
  // mouth
  const v = VISEME[viseme] ?? null;
  const open = v ? v.open : e.open, width = v ? lerp(e.width, v.width, 0.7) : e.width, round = v ? v.round : e.round ?? 0;
  const teeth = v ? v.teeth : !!e.teeth;
  const my = eyeY + H * (f.kid ? 0.42 : 0.5) + (f.moustache ? H * 0.02 : 0);
  const mx = W * (0.62 + 0.3 * Math.abs(s) ** 2) * s;
  const mw = W * 0.4 * width * (1 - 0.45 * round) * (0.55 + 0.45 * Math.abs(c));
  const curve = e.curve * (1 - 0.6 * clamp(open * 1.4)) * W * 0.07, skew = (e.skew ?? 0) * W * 0.05;
  const L: P = [mx - mw / 2, my - curve - skew], R: P = [mx + mw / 2, my - curve + skew];
  const midTop: P = [mx, my + curve * 0.5 - open * W * 0.03];
  if (open < 0.06) {
    els.push(<path key="mouth" d={`M${L[0]} ${L[1]}Q${midTop[0]} ${my + curve * 1.2} ${R[0]} ${R[1]}`} fill="none" stroke={INK} strokeWidth={3.4} strokeLinecap="round" />);
  } else {
    const oh = open * W * 0.32 * (1 + 0.3 * round);
    const bottom: P = [mx, my + curve * 0.6 + oh];
    const d = `M${L[0]} ${L[1]}Q${midTop[0]} ${midTop[1] + curve * 0.6} ${R[0]} ${R[1]}Q${R[0] + mw * 0.05 * (1 - round)} ${bottom[1] - oh * 0.2} ${bottom[0]} ${bottom[1]}Q${L[0] - mw * 0.05 * (1 - round)} ${bottom[1] - oh * 0.2} ${L[0]} ${L[1]}Z`;
    const cid = `${uid}-m`;
    els.push(
      <g key="mouth">
        <defs><clipPath id={cid}><path d={d} /></clipPath></defs>
        <path d={d} fill={PAL.mouth} />
        <g clipPath={`url(#${cid})`}>
          {teeth ? <rect x={mx - mw} y={Math.min(L[1], R[1], midTop[1]) - 4} width={mw * 2} height={oh * 0.32 + 4} fill={PAL.teeth} /> : null}
          <ellipse cx={mx} cy={bottom[1]} rx={mw * 0.32} ry={oh * 0.32} fill={PAL.tongueless} opacity={0.55} />
        </g>
        <path d={d} fill="none" stroke={INK} strokeWidth={2.8} strokeLinejoin="round" />
      </g>,
    );
  }
  return <g>{els}{brows}</g>;
};

/** Moustache as a silhouette Part (joins the outline). */
export function moustachePart(f: FaceLook, theta: number): Part | null {
  if (!f.moustache) return null;
  const c = Math.cos(theta * D2R), s = Math.sin(theta * D2R);
  if (c < -0.1) return null;
  const eyeY = (f.eyeY ?? 0.08) * f.H;
  const y = eyeY + f.H * 0.42, x = f.W * 0.92 * s, w = f.W * 0.27 * (0.5 + 0.5 * Math.abs(c));
  return {d: smoothClosed([[x - w, y + 3], [x - w * 0.5, y - 6], [x, y - 3], [x + w * 0.5, y - 6], [x + w, y + 3], [x + w * 0.4, y + 5], [x, y + 2], [x - w * 0.4, y + 5]], 0.8), fill: f.moustache, sh: 3};
}
