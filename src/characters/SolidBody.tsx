/* THE SOLID BODY: what `yawStyle="solid"` draws in place of the squeezed front view (stage 7, 2026-12-26).
   The numbers are in SolidTurn.ts. This file draws them: the robe or the short tunic as one outline at any angle, the neck
   that leans forward, the collar as a ring, the belt and the hem as curves, folds that travel round the body, the mantle's
   edge that runs the other way on the back, and the shade of the people of 2027 (the head's shadow, the belt's shadow, the
   hem that darkens). Legs and feet for a person who stands turned are at the end.

   Not every garment has a solid body yet: `solidCan(look)` says which. For the others (a bishop's vestments, armour, a kilt,
   present-day clothes) the rig keeps the first turned body. Nothing here runs unless `yawStyle="solid"` is passed. */
import React from 'react';
import type {Look} from './Person';
import {mixHex} from '../engine/world/Ground2D';
import {bodySecs, solidBody, solidBand, surfaceLine, solidMantle, mantleEdgeY, secAt, secEdges, seen, curveThrough, solidFoot, HEM_TILT, surf, FOOT_X,
  type SolidView, type P2, type Sec} from './SolidTurn';

/** does this look have a solid turned body? (a long robe or a short tunic, with or without belt, mantle, stripes, hem band) */
export const solidCan = (look: Look): boolean =>
  !look.modern && !look.kilt && !look.bishop && !look.armor && !look.priest && !look.chlamys && !look.melote && !look.phelonion && !look.chestCross && !look.chest && !look.backJavelin && !look.imperial && !look.robeCollar && !look.phalerae && !look.gammadia && !look.collar && !look.loincloth;

const tone = (hex: string): {col: string; k: number} => {
  const h = /^#[0-9a-fA-F]{6}$/.test(hex) ? hex : '#808080';
  const lum = (parseInt(h.slice(1, 3), 16) * 0.299 + parseInt(h.slice(3, 5), 16) * 0.587 + parseInt(h.slice(5, 7), 16) * 0.114) / 255;
  return lum > 0.62 ? {col: '#6B5027', k: 1.05} : {col: '#000', k: 1};
};
const sm = (x: number) => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };
const f1 = (n: number) => n.toFixed(1);
const pl = (pts: P2[]) => pts.map((p, i) => `${i ? 'L' : 'M'} ${f1(p[0])} ${f1(p[1])}`).join(' ');

/** folds below the belt: where round the body each one starts, how it drifts, where it starts, how wide it gets (degrees) */
const FOLDS: {psi: number; lean: number; y0: number; w: number; op: number}[] = [
  {psi: -24, lean: -11, y0: -238, w: 8, op: 0.7}, {psi: -3, lean: -5, y0: -214, w: 5.5, op: 0.5}, {psi: 15, lean: 3, y0: -234, w: 6, op: 0.5},
  {psi: 60, lean: 7, y0: -230, w: 7, op: 0.55}, {psi: 104, lean: -5, y0: -236, w: 7.5, op: 0.6}, {psi: 150, lean: 8, y0: -224, w: 7, op: 0.55},
  {psi: 183, lean: -3, y0: -238, w: 8.5, op: 0.7}, {psi: 214, lean: -8, y0: -226, w: 6, op: 0.5}, {psi: 258, lean: 6, y0: -234, w: 7.5, op: 0.6},
  {psi: 302, lean: -6, y0: -228, w: 6.5, op: 0.5},
];
/** fold lines on a mantle */
const MANTLE_FOLDS: {psi: number; lean: number; y0: number}[] = [
  {psi: -52, lean: 9, y0: -300}, {psi: -4, lean: 4, y0: -200}, {psi: 38, lean: 5, y0: -200}, {psi: 98, lean: -5, y0: -214},
  {psi: 146, lean: 7, y0: -238}, {psi: 186, lean: -4, y0: -292}, {psi: 226, lean: -7, y0: -340}, {psi: 268, lean: 6, y0: -392}, {psi: 312, lean: -5, y0: -330},
];

export type SolidBodyProps = {
  look: Look; v: SolidView; uid: string; ink: string; out: number;
  build: number; breath: number;
  /** the look of 2027: the head's shadow, the belt's shadow, the darker hem, folds as wedges */
  contact: boolean;
  /** the neck: its length, and where the head stands against the body's middle (rig units) */
  neckLen: number; headX: number;
  /** a walker under a long robe: the front and back ankle at the ground */
  walk?: {front: number; back: number};
  short: boolean;
};

export const SolidBodyArt: React.FC<SolidBodyProps> = ({look, v, uid, ink, out, build, breath, contact, neckLen, headX, walk, short}) => {
  const hemY = short ? -122 : -8;
  const secs = bodySecs({build, breath, hemY});
  const G = solidBody(secs, v, {walk: short ? undefined : walk});
  const cid = `${uid}sb`;
  const robe = look.robe, shade = look.robeShade;
  const mantle = look.himation;
  const M = mantle ? solidMantle(secs, v) : null;
  const top = mantle ?? robe;
  const cs = tone(top);
  // the shadow side (the light comes from the upper left of the picture, whatever way the person faces)
  const shadeX = (y: number): number => { const e = secEdges(secAt(secs, y), v); return e.L + (e.R - e.L) * (0.69 + 0.035 * Math.sin(((y + 430) / 430) * Math.PI)); };
  const ys = secs.map((q) => q.y);
  const shadePath = `${pl(ys.map((y) => [shadeX(y), y] as P2))} L 900 ${hemY + 60} L 900 ${ys[0] - 40} L ${f1(shadeX(ys[0]))} ${ys[0] - 40} Z`;
  const turned = sm(v.a / 30) * sm((180 - v.a) / 30);                    // 0 at the front and back views, 1 between
  // wedge folds (the look of 2027) or plain fold lines
  const folds = FOLDS.map((F, i) => {
    const y0 = Math.max(F.y0, short ? -238 : F.y0), y1 = hemY - 2;
    if (y0 > y1 - 30) return null;
    const A = surfaceLine(secs, v, F.psi, y0, y1, F.lean), B = surfaceLine(secs, v, F.psi, y0, y1, F.lean + F.w);
    const on = Math.min(A.on, B.on);
    if (on < 0.03) return null;
    return contact
      ? <path key={i} d={`${curveThrough(A.pts)} ${curveThrough([...B.pts].reverse(), false)} Z`} fill={shade} opacity={F.op * on} />
      : <path key={i} d={curveThrough(A.pts)} fill="none" stroke={shade} strokeWidth={5.5} strokeLinecap="round" opacity={F.op * on} />;
  });
  const mFolds = mantle ? MANTLE_FOLDS.map((F, i) => {
    const y0 = Math.max(F.y0, mantleEdgeY(F.psi) + 26), y1 = hemY + 8;
    if (y0 > y1 - 40) return null;
    const A = surfaceLine(secs, v, F.psi, y0, y1, F.lean);
    return A.on < 0.03 ? null : <path key={i} d={curveThrough(A.pts)} fill="none" stroke="#000" strokeOpacity={0.2 * A.on} strokeWidth={6} strokeLinecap="round" />;
  }) : null;
  // the back: two soft lines from the shoulder blades toward the belt, so a back is not a blank wall
  const backLines = [158, 202].map((psi, i) => {
    const A = surfaceLine(secs, v, psi, -392, -286, i ? -5 : 5);
    return A.on < 0.03 ? null : <path key={i} d={curveThrough(A.pts)} fill="none" stroke={mantle ? '#000' : shade} strokeOpacity={(mantle ? 0.16 : 0.55) * A.on} strokeWidth={5} strokeLinecap="round" />;
  });
  // the two woven stripes (clavi) run down the front, a hand's width each side of the middle
  const stripes = look.stripes ? [-25, 25].map((psi, i) => {
    const A = surfaceLine(secs, v, psi - 3.6, secs[0].y - 4, hemY + 6, 0, 8), B = surfaceLine(secs, v, psi + 3.6, secs[0].y - 4, hemY + 6, 0, 8);
    const on = Math.min(A.on, B.on);
    return on < 0.03 ? null : <path key={i} d={`${pl(A.pts)} ${pl([...B.pts].reverse()).replace('M', 'L')} Z`} fill={look.stripes} opacity={on} />;
  }) : null;
  // the neck: it leans forward to the head; the collar's near half covers its base
  const nb = -5 * v.s, nw = 26 + 2 * Math.abs(v.s);
  const neck = `M ${f1(nb - nw)} -404 L ${f1(headX - 9 * v.s - nw)} ${f1(-448 - neckLen)} L ${f1(headX - 9 * v.s + nw)} ${f1(-448 - neckLen)} L ${f1(nb + nw)} -404 Z`;
  const beltTop = -262, beltBot = -240;
  const hk = 0.92, cw = (86 * hk) / Math.max(0.8, build) * build, cd = -386;
  const hx = headX * 0.7;
  return (
    <g>
      {neckLen > 0 && <path d={neck} fill={look.skinShade} stroke={ink} strokeWidth={7} strokeLinejoin="round" />}
      <clipPath id={cid}><path d={G.outline} /></clipPath>
      <path d={G.outline} fill={robe} stroke={ink} strokeWidth={out} strokeLinejoin="round" />
      <g clipPath={`url(#${cid})`}>
        {look.robePattern && Array.from({length: 9}).map((_, i) => {
          const y = -400 + i * 50, c = look.robePattern!.colors[i % look.robePattern!.colors.length];
          return look.robePattern!.kind === 'zigzag'
            ? <polyline key={i} points={Array.from({length: 17}).map((__, j) => `${-200 + j * 25},${y + (j % 2 ? 14 : -4)}`).join(' ')} fill="none" stroke={c} strokeWidth={9} strokeLinejoin="miter" opacity={0.9} />
            : <path key={i} d={solidBand(secs, v, y, y + (i % 3 === 0 ? 16 : 8))} fill={c} opacity={0.9} />;
        })}
        {stripes}
        {look.hemBand && !short && <>
          <path d={solidBand(secs, v, -34, 40, 0.06)} fill={look.hemBand} />
          <path d={solidBand(secs, v, -40, -35, 0.06)} fill={ink} opacity={0.35} />
        </>}
        <path d={shadePath} fill={shade} opacity={0.9} />
        {M && <>
          <path d={M.fill} fill={mantle} />
          <path d={shadePath} fill={mixHex(mantle as string, '#000000', 0.26)} opacity={0.6 * turned} />
          <path d={M.edge} fill="none" stroke="#000" strokeOpacity={0.25} strokeWidth={10} transform="translate(0 7)" />
          <path d={M.edge} fill="none" stroke={ink} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
          {mFolds}
        </>}
        {!mantle && folds}
        {backLines}
        {contact && <>
          <defs>
            <linearGradient id={`${uid}sbh`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={cs.col} stopOpacity={0} /><stop offset="1" stopColor={cs.col} stopOpacity={0.24 * cs.k} />
            </linearGradient>
          </defs>
          <path d={`M ${f1(hx - cw - 8)} -456 L ${f1(hx + cw + 8)} -456 L ${f1(hx + cw)} -428 Q ${f1(hx + cw * 0.56)} ${cd + 6} ${f1(hx)} ${cd} Q ${f1(hx - cw * 0.56)} ${cd + 6} ${f1(hx - cw)} -428 Z`} fill={cs.col} opacity={0.17 * cs.k} style={{filter: 'blur(2.5px)'}} />
          <rect x={-260} y={hemY - 170} width={520} height={260} fill={`url(#${uid}sbh)`} />
        </>}
        <path d={curveThrough(G.neckline)} fill="none" stroke={ink} strokeWidth={7} strokeLinecap="round" />
        {look.belt && <path d={solidBand(secs, v, beltTop, beltBot)} fill={look.belt} stroke={ink} strokeWidth={5} strokeLinejoin="round" />}
        {contact && look.belt && <path d={solidBand(secs, v, beltBot + 2, beltBot + 13)} fill={cs.col} opacity={0.16 * cs.k} />}
      </g>
      {look.tassels && [-90, 90].map((psi) => {
        // tzitzit at the mantle's corners: they hang at the person's sides, so each is in sight only while its side is
        const top = short ? hemY - 100 : -170, L = look.tasselLen ?? 70, q = secAt(secs, top + L * 0.4), on = seen(q, psi, v, 10);
        if (on < 0.5) return null;
        const x = surf(q, psi, v).x, sd = x < 0 ? -1 : 1;
        return (
          <g key={`tz${psi}`}>
            <path d={`M ${f1(x)} ${top} L ${f1(x + sd * 2)} ${f1(top + L * 0.45)}`} stroke={ink} strokeWidth={12} strokeLinecap="round" />
            <path d={`M ${f1(x)} ${top} L ${f1(x + sd * 2)} ${f1(top + L * 0.45)}`} stroke={look.tassels} strokeWidth={7} strokeLinecap="round" />
            {[0.12, 0.24, 0.36].map((k) => <circle key={k} cx={x + sd * 2 * k} cy={top + L * k} r={5.5} fill={look.tassels} stroke={ink} strokeWidth={2.5} />)}
            {[-6, -2, 2, 6].map((dx, j) => <path key={dx} d={`M ${f1(x + sd * 2)} ${f1(top + L * 0.45)} Q ${f1(x + dx * 0.6)} ${f1(top + L * 0.72)} ${f1(x + dx)} ${f1(top + L)}`} fill="none" stroke={j === 1 ? '#2E4E9A' : look.tassels} strokeWidth={3} strokeLinecap="round" />)}
          </g>
        );
      })}
    </g>
  );
};

/* ---------------- legs and feet of a person who stands turned ---------------- */
export type SolidLegsProps = {look: Look; v: SolidView; uid: string; ink: string; build: number; footK: number; formed: boolean; bare: boolean;
  /** the two feet as the walk has them: forward (+ = ahead of the body, the way it faces), lift, pitch in degrees */
  feet?: {l: SolidStep; r: SolidStep}};
/** one foot of a walker. `dy` set = a walk IN DEPTH (locoRig with `place`): then `fwd` is the foot's place in the PICTURE,
 *  sideways from the body's middle, and `dy` its place below (+) or above (-) the body's ground line */
export type SolidStep = {fwd: number; lift: number; pitch: number; dy?: number};

/** one shoe, seen at the angle the foot points. `half` = half its length in the picture, `toe` = which way it points,
 *  `heel` 0..1 = seen from behind (the heel block, no toe). The same plain shoe every person of 2027 wears. */
export const solidShoe = (cx: number, cy: number, f: {half: number; toe: number; heel: number}, col: string, ink: string, bareFoot: boolean, key: React.Key, rot?: string) => {
  const a = f.half, b = Math.max(12, f.half - 7), X = (q: number) => f1(cx + f.toe * q), Y = (q: number) => f1(cy + q);
  // the toe is lower and rounder, the heel end stands up straighter; from behind the top line is level (a heel, not a toe)
  const rise = 8 + 3 * f.heel;
  const d = `M ${X(-b)} ${Y(12)} L ${X(a - 10)} ${Y(15)} Q ${X(a + 1)} ${Y(15.5)} ${X(a)} ${Y(6)} Q ${X(a - 4 + 3 * f.heel)} ${Y(-4 - 5 * f.heel)} ${X(Math.min(9, a - 14) + f.heel * Math.max(0, a - 10 - Math.min(9, a - 14)))} ${Y(-rise)} Q ${X(-6)} ${Y(-12)} ${X(Math.max(-17, -b + 2))} ${Y(-10)} Q ${X(-b - 6)} ${Y(-7)} ${X(-b - 3)} ${Y(5)} Q ${X(-b - 3)} ${Y(12)} ${X(-b)} ${Y(12)} Z`;
  return (
    <g key={key} transform={rot}>
      <path d={d} fill={col} stroke={ink} strokeWidth={6} strokeLinejoin="round" />
      {!bareFoot && <path d={`M ${X(-b + 2)} ${Y(8)} L ${X(a - 9)} ${Y(10.6)}`} stroke="#000" strokeOpacity={0.3} strokeWidth={3} strokeLinecap="round" fill="none" />}
    </g>
  );
};

/** THE FEET UNDER A LONG ROBE, and THE LEGS UNDER A SHORT TUNIC, of a person who is turned. The far leg is drawn first and
 *  stands a little higher in the picture; each shoe points the way that foot points (toes forward in profile, heels from
 *  behind). One plain leg that narrows from the knee to the ankle, as on every person of 2027: no joint marks. */
export const SolidLegs: React.FC<SolidLegsProps> = ({look, v, uid, ink, build, footK, formed, bare, feet}) => {
  const bareFoot = !!look.barefoot, col = bareFoot ? look.skin : look.feet ?? '#5a3a22';
  const sides = [-1, 1].map((sd) => {
    const fo = feet ? (sd < 0 ? feet.l : feet.r) : null;
    const F = solidFoot(v, sd, fo && fo.dy !== undefined ? {sx: fo.fwd / footK, sy: fo.dy / footK} : {fwd: fo ? fo.fwd / footK : 0});
    return {sd, F, lift: fo ? fo.lift / footK : 0, pitch: fo ? fo.pitch : 0};
  }).sort((p, q) => p.F.d - q.F.d);                                    // the far one first
  return (
    <g transform={footK !== 1 ? `scale(${footK})` : undefined}>
      {sides.map(({sd, F, lift, pitch}) => {
        const cx = F.x + F.toe * (F.half - 16) * 0.6, cy = -4 + F.dy - lift;
        const rot = pitch ? `rotate(${(pitch * v.s).toFixed(2)} ${f1(cx)} ${f1(cy)})` : undefined;
        if (!bare) return formed ? solidShoe(cx, cy, F, col, ink, bareFoot, sd, rot) : <ellipse key={sd} cx={cx} cy={cy} rx={F.half} ry={15} fill={col} stroke={ink} strokeWidth={6} transform={rot} />;
        // a bare leg from under the tunic's hem down to the ankle
        const hipX = (sd * 34 * v.c * build) / footK, ax = hipX, ay = -132 / footK, bx = F.x, by = -14 + F.dy - lift;
        const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, nx = dy / L, ny = -dx / L;
        const P = (tt: number, w: number) => `${f1(ax + dx * tt + nx * w)} ${f1(ay + dy * tt + ny * w)}`;
        // from the side a calf has a little more to it at the back
        const calf = 2.5 * Math.abs(v.s) * -Math.sign(v.s || 1);
        const leg = `M ${P(0, 19)} Q ${P(0.4, 19 + Math.max(0, calf))} ${P(1, 13)} L ${P(1, -13)} Q ${P(0.4, -19 + Math.min(0, calf))} ${P(0, -19)} Z`;
        const cid = `${uid}sl${sd < 0 ? 'l' : 'r'}`;
        return (
          <g key={sd}>
            <defs><clipPath id={cid}><path d={leg} /></clipPath></defs>
            <path d={leg} fill={look.skin} stroke={ink} strokeWidth={6} strokeLinejoin="round" />
            <g clipPath={`url(#${cid})`}>
              <path d={`M ${P(0, 6)} L ${P(1, 4)} L ${P(1, 40)} L ${P(0, 40)} Z`} fill="#3A1A0A" opacity={0.2} />
              {!F.near && <path d={leg} fill="#3A1A0A" opacity={0.13 * Math.abs(v.s)} />}
            </g>
            {formed ? solidShoe(cx, cy, F, col, ink, bareFoot, `s${sd}`, rot) : <ellipse cx={cx} cy={cy} rx={F.half} ry={15} fill={col} stroke={ink} strokeWidth={6} transform={rot} />}
            {!bareFoot && <path d={`M ${f1(cx - F.toe * Math.min(21, F.half - 8))} ${f1(cy - 4)} Q ${f1(cx + F.toe * 2)} ${f1(cy - 11)} ${f1(cx + F.toe * Math.min(21, F.half - 8))} ${f1(cy + 1)}`} stroke={look.skinShade ?? '#A4744C'} strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.95 * (1 - 0.6 * F.heel)} />}
            {!bareFoot && <path d={`M ${P(0.84, -13.5)} Q ${f1(ax + dx * 0.9)} ${f1(ay + dy * 0.9 + 5)} ${P(0.84, 13.5)}`} stroke={col} strokeWidth={4} strokeLinecap="round" fill="none" />}
          </g>
        );
      })}
    </g>
  );
};

/** for checks: the outline's edges at one height (the picture's x of the left and right edge) */
export const solidEdgesAt = (v: SolidView, y: number, build = 1): {L: number; R: number} => { const e = secEdges(secAt(bodySecs({build}), y), v); return {L: e.L, R: e.R}; };
export type {Sec};
export {seen, surf};
