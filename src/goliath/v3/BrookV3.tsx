/* David vs Goliath v3 — B10 rebuilt (owner 2026-12-18): "When David is choosing [the stones] I would like to see this part better,
   like a stream of water with all the stones that he is grabbing … the stone … inside his hand with it slightly revealed … as he
   moves each stone to the bag that is slightly facing him … make this shot with the background of the river (dirt and all that
   and whatever else) more enhanced and better."
   1 Sam 17:40: "he chose five smooth stones out of the brook, and put them in a shepherd's bag which he had."
   POV of David crouched on the gravel bar of the wadi: a shallow clear stream (right → left) over rounded limestone, chert and
   flint pebbles, caustic light on the bed, flow streaks, sun glints, riffles round three emergent rocks, a damp cut bank with
   grass, reeds and spring flowers on the far side, the valley soft beyond it. His LEFT hand holds a leather shepherd's bag open
   (mouth tipped toward him); his RIGHT hand dips, closes round a stone (the stone shows between thumb and index finger),
   carries it dripping to the bag and lets it drop in. Five times, counted. Pure function of time; seeded; no Math.random. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {GOLD_L, Label, Wrap, clamp, lerp, smooth} from '../../joseph/JosephScenes';
import {TRUE_HANDS, blendPose, drawTrueHand, prep, type HandPose3, type TrueHandKind} from '../../characters/HandModel';
import {ShotProps, T} from '../goliathTimes';
import {RecutLook} from './GoliathKitV3';

type P2 = [number, number];
const W = 1080;
const INK = '#1B1611';
const SKIN = '#DDA47A', SKIN_SH = '#BE865C', SKIN_HI = '#EDBE96';
const SUN = {color: '#FFE2B0', angle: 135, strength: 0.75};

/* ---------------- seeded helpers ---------------- */
const rnd = (i: number, s = 0) => { const h = Math.sin(i * 127.1 + s * 311.7 + 17.13) * 43758.5453; return h - Math.floor(h); };
const ease3 = (u: number) => { const k = clamp(u); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const easeOut = (u: number) => 1 - Math.pow(1 - clamp(u), 3);
const add = (a: P2, b: P2): P2 => [a[0] + b[0], a[1] + b[1]];
const sub = (a: P2, b: P2): P2 => [a[0] - b[0], a[1] - b[1]];
const mulv = (a: P2, k: number): P2 => [a[0] * k, a[1] * k];
const len = (a: P2) => Math.hypot(a[0], a[1]);
const rot = (v: P2, deg: number): P2 => { const r = (deg * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c]; };
const lerp2 = (a: P2, b: P2, k: number): P2 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
/** quadratic arc a → b lifted by `h` px (screen up) at the middle */
const arc = (a: P2, b: P2, k: number, h: number): P2 => { const p = lerp2(a, b, k); return [p[0], p[1] - h * 4 * k * (1 - k)]; };

/* ---------------- the stream's two edges (screen space, before the camera) ---------------- */
const yFar = (x: number) => 560 + 18 * Math.sin(x * 0.006 + 1) + 10 * Math.sin(x * 0.017 + 0.4);
const yNear = (x: number) => 1066 + 24 * Math.sin(x * 0.005 + 2) + 9 * Math.sin(x * 0.021 + 1);
const edgePath = (f: (x: number) => number, x0 = -80, x1 = W + 80, step = 20) => {
  let d = '';
  const n = Math.round(Math.abs(x1 - x0) / Math.abs(step)), dir = x1 >= x0 ? 1 : -1;
  for (let j = 0; j <= n; j++) { const x = x0 + dir * j * Math.abs(step); d += `${d ? 'L' : 'M'} ${x} ${f(x).toFixed(1)} `; }
  return d;
};
const WATER_D = (() => {
  let d = edgePath(yFar);
  for (let x = W + 80; x >= -80; x -= 20) d += `L ${x} ${yNear(x).toFixed(1)} `;
  return `${d}Z`;
})();
const inWater = (p: P2, pad = 0) => p[1] > yFar(p[0]) + pad && p[1] < yNear(p[0]) - pad;

/* ---------------- stones: bed (under water), gravel bar (dry/damp), far bank ---------------- */
const BED_COL = ['#D3CAB2', '#BDB197', '#A59B86', '#8E877B', '#C9B596', '#7C786E', '#DCD3BE', '#A9875F', '#B7AC9A', '#6E6A62'];
const DRY_COL = ['#E2D9C4', '#D4C9AF', '#C6BBA0', '#B8AE98', '#E8E0CC', '#CDBE9C', '#A8A090', '#D9CDB0'];
type Peb = {x: number; y: number; rx: number; ry: number; a: number; c: string; i: number};
const scatter = (x0: number, x1: number, y0: number, y1: number, step: number, rMin: number, rMax: number, cols: string[], seed: number, keep: (p: P2) => boolean): Peb[] => {
  const out: Peb[] = [];
  let i = 0;
  for (let y = y0; y < y1; y += step * 0.82) for (let x = x0; x < x1; x += step) {
    i++;
    const px = x + (rnd(i, seed) - 0.5) * step * 0.9 + ((Math.round((y - y0) / step) % 2) * step) / 2, py = y + (rnd(i, seed + 1) - 0.5) * step * 0.7;
    if (!keep([px, py])) continue;
    // perspective: pebbles a little larger toward the bottom of frame (nearer the eye)
    const persp = 0.75 + 0.5 * clamp((py - 400) / 1400);
    const r = (rMin + (rMax - rMin) * Math.pow(rnd(i, seed + 2), 1.6)) * persp;
    out.push({x: px, y: py, rx: r, ry: r * (0.55 + 0.25 * rnd(i, seed + 3)), a: (rnd(i, seed + 4) - 0.5) * 70, c: cols[Math.floor(rnd(i, seed + 5) * cols.length)], i});
  }
  return out;
};
const BED = scatter(-60, W + 60, 548, 1090, 64, 14, 46, BED_COL, 3, (p) => inWater(p, -6));
const GRAVEL = scatter(-60, W + 60, 1040, 1990, 58, 12, 40, DRY_COL, 7, (p) => p[1] > yNear(p[0]) - 4);
const FAR_PEB = scatter(-40, W + 40, 380, 600, 54, 8, 22, DRY_COL, 11, (p) => p[1] < yFar(p[0]) + 2 && p[1] > yFar(p[0]) - 170);

const Pebble: React.FC<{p: Peb; wet?: number; ink?: number}> = ({p, wet = 0, ink = 2.4}) => (
  <g transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.a.toFixed(1)})`}>
    <ellipse rx={p.rx} ry={p.ry} fill={p.c} stroke="#2E2A24" strokeWidth={ink} strokeOpacity={0.75} />
    {wet > 0 && <ellipse rx={p.rx} ry={p.ry} fill="#3A3428" opacity={0.28 * wet} />}
    <path d={`M ${-p.rx * 0.9} ${p.ry * 0.15} Q ${0} ${p.ry * 1.15} ${p.rx * 0.9} ${p.ry * 0.15} Q 0 ${p.ry * 0.62} ${-p.rx * 0.9} ${p.ry * 0.15} Z`} fill="#000" opacity={0.16} />
    <ellipse cx={-p.rx * 0.32} cy={-p.ry * 0.36} rx={p.rx * (0.22 + 0.12 * wet)} ry={p.ry * 0.2} fill="#FFFFFF" opacity={0.22 + 0.45 * wet} />
  </g>
);

/* ---------------- the five chosen stones (smooth, egg-sized, ~5 cm ≈ 96 px here) ---------------- */
const STONE_COL = ['#C9C0AC', '#B4AB98', '#D4CCB8', '#A9A292', '#BFB49C'];
const STONE_R = 47;
export const SmoothStone: React.FC<{r?: number; c: string; wet?: number; rotDeg?: number}> = ({r = STONE_R, c, wet = 1, rotDeg = 0}) => (
  <g transform={`rotate(${rotDeg})`}>
    <ellipse rx={r} ry={r * 0.8} fill={c} stroke={INK} strokeWidth={4} />
    <ellipse cx={r * 0.16} cy={r * 0.2} rx={r * 0.74} ry={r * 0.52} fill="#2A241C" opacity={0.2} />
    <ellipse cx={r * 0.02} cy={-r * 0.06} rx={r * 0.6} ry={r * 0.42} fill="#FFFFFF" opacity={0.08} />
    <ellipse cx={-r * 0.36} cy={-r * 0.32} rx={r * 0.26} ry={r * 0.12} fill="#FFFFFF" opacity={0.3 + 0.5 * wet} transform={`rotate(-24 ${-r * 0.36} ${-r * 0.32})`} />
    {wet > 0.3 && <circle cx={r * 0.3} cy={-r * 0.42} r={r * 0.06} fill="#FFFFFF" opacity={0.7 * wet} />}
  </g>
);

/* ---------------- timing (owner's narration: "He chose a sling and five smooth stones.") ---------------- */
export const B10V3_AT = 22.45;                                   // cut in after the helmet is lowered (B9 now ends here)
const DROP = [22.72, 23.36, 24.0, 24.64, 25.28];                 // each stone lands in the bag → the counter ticks
const REL = DROP.map((d) => d - 0.12);                           // the fingers open over the mouth
// where the next stone lies on the bed (screen), within an arm's easy reach of the bag
const TARGET: P2[] = [[560, 905], [702, 958], [820, 896], [646, 1010], [760, 1018]];
// inside the bag: where each stone comes to rest (relative to the mouth centre)
const PILE: P2[] = [[-38, 18], [22, 24], [-6, 8], [46, 12], [-58, 6]];
const MOUTH: P2 = [300, 1004];
const HOVER: P2 = [318, 958];                                    // the stone's spot over the mouth before letting go
type Phase = {H: P2; roll: number; dip: number; held: number; stone: number};

/** where the stone-holding point of the right hand is, its roll, how deep it is in the water, which stone it holds */
function rightHand(t: number): Phase {
  // stone 0 was picked just before the cut: it comes from the water side toward the bag
  if (t < REL[0]) {
    const k = ease3((t - (B10V3_AT - 0.22)) / (REL[0] - 0.05 - (B10V3_AT - 0.22)));
    return {H: arc([560, 880], HOVER, k, 60), roll: 100, dip: 0, held: 1, stone: 0};
  }
  for (let i = 1; i <= 5; i++) {
    const c0 = REL[i - 1], end = i < 5 ? REL[i] : B10V3_AT + 10;
    if (t >= end) continue;
    const u = t - c0;
    if (i === 5) {
      // the fifth is in: the hand withdraws, relaxed, down and out of frame to the right
      const k = ease3((u - 0.1) / 0.55);
      return {H: arc(HOVER, [1010, 1560], k, -40), roll: lerp(55, 30, k), dip: 0, held: 0, stone: -1};
    }
    const tgt = TARGET[i];
    const hold = 0.06, reach = 0.16, wet = 0.12, carry = 0.24;
    const above: P2 = [tgt[0] + 16, tgt[1] - 40];
    if (u < hold) return {H: HOVER, roll: 55, dip: 0, held: 0, stone: -1};
    if (u < hold + reach) { const k = ease3((u - hold) / reach); return {H: arc(HOVER, above, k, 70), roll: lerp(55, 12, k), dip: 0, held: 0, stone: -1}; }
    if (u < hold + reach + wet) {
      const k = (u - hold - reach) / wet;
      const dip = Math.sin(clamp(k) * Math.PI);                  // down into the water and back up
      return {H: lerp2(above, [tgt[0], tgt[1] - 6], Math.min(1, k * 1.6)), roll: lerp(12, 40, k), dip, held: k > 0.45 ? 1 : 0, stone: k > 0.45 ? i : -1};
    }
    const k = ease3((u - hold - reach - wet) / carry);
    return {H: arc([tgt[0], tgt[1] - 6], HOVER, k, 110), roll: lerp(40, 100, smooth(k * 1.4)), dip: 0, held: 1, stone: i};
  }
  return {H: [1010, 1560], roll: 30, dip: 0, held: 0, stone: -1};
}
/** finger plan for the right hand: grip while holding, open to let go, close again in the water */
const RIGHT_PLAN: [number, TrueHandKind][] = (() => {
  const p: [number, TrueHandKind][] = [[0, 'grip']];
  REL.forEach((r, i) => {
    p.push([r, 'cup']);   // review 2026-12-18: a full 'open' fan read as a wave — letting a stone go only loosens the fingers
    if (i < 4) { p.push([r + 0.09, 'relaxed']); p.push([r + 0.06 + 0.16 + 0.03, 'grip']); }
  });
  p.push([REL[4] + 0.25, 'relaxed']);
  return p;
})();
const FAST = {fps: 30, dur: 3, step: 1, thumbClose: 2};
const L_R = 300;                                                // hand length (wrist → middle fingertip) in px at the water (~18 cm)
const GRIP_D = 0.27;                                            // grip channel ≈ 4.9 cm; the stone (5.6 cm) bulges between thumb and index
const STOCK = 1.12;
const handPose = (plan: [number, TrueHandKind][], t: number, roll: number, gripD = GRIP_D): HandPose3 => {
  const build = (k: TrueHandKind) => prep({...TRUE_HANDS[k], stock: STOCK, slender: true, roll, prepared: false}, gripD);
  let i = 0;
  for (let j = 0; j < plan.length; j++) if (plan[j][0] <= t) i = j;
  const p = i === 0 ? build(plan[0][1]) : blendPose(build(plan[i - 1][1]), build(plan[i][1]), t - plan[i][0], FAST);
  // reaching into the water the fingertips point away from the eye: foreshorten them (pitch −), a touch of wrist flexion
  const reach = clamp((70 - roll) / 50);
  return {...p, roll, pitch: -34 * reach, flex: p.flex + 10 * reach};
};
/** the grip point in hand-drawing coordinates at a roll (used to place the wrist so the STONE lands on its target) */
const anchorAt = (roll: number): P2 => {
  const d = drawTrueHand(prep({...TRUE_HANDS.grip, stock: STOCK, slender: true, roll, prepared: false}, GRIP_D), {skin: SKIN, shade: SKIN_SH, ink: INK, L: L_R, uid: 'a'}, true, 'a');
  return d.anchor as P2;
};

/* ---------------- arm: 2-bone IK from an off-screen shoulder (POV) ---------------- */
function elbowOf(S: P2, Wr: P2, l1: number, l2: number, bend: 1 | -1): P2 {
  const d = sub(Wr, S), D = Math.min(len(d), l1 + l2 - 1);
  const a = Math.acos(clamp((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1));
  const base = Math.atan2(d[1], d[0]) + bend * a;
  return [S[0] + l1 * Math.cos(base), S[1] + l1 * Math.sin(base)];
}
/** a tapered limb A → B (widths wa, wb) with a soft muscle swell, shade on the side away from the sun (upper left) */
const Limb: React.FC<{A: P2; B: P2; wa: number; wb: number; swell?: number; fill: string; shade: string; hi?: string}> = ({A, B, wa, wb, swell = 0.12, fill, shade, hi}) => {
  const d = sub(B, A), l = len(d) || 1, u: P2 = [d[0] / l, d[1] / l], n: P2 = [-u[1], u[0]];
  const pts = (side: number, k: number) => {
    const out: P2[] = [];
    for (let j = 0; j <= 10; j++) {
      const s = j / 10, w = (wa + (wb - wa) * s) / 2 * (1 + swell * Math.sin(Math.min(1, s * 1.6) * Math.PI)) * k;
      out.push(add(add(A, mulv(d, s)), mulv(n, side * w)));
    }
    return out;
  };
  const L1 = pts(1, 1), L2 = pts(-1, 1).reverse();
  const poly = (p: P2[]) => p.map((q, j) => `${j ? 'L' : 'M'} ${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(' ');
  // which side faces away from the light (light comes from the upper left = (-1, -1))
  const away = n[0] * 1 + n[1] * 1 > 0 ? 1 : -1;
  const S1 = pts(away, 1), S2 = pts(away, 0.35).reverse();
  const H1 = pts(-away, 0.78), H2 = pts(-away, 0.45).reverse();
  return (
    <g>
      <path d={`${poly([...L1, ...L2])} Z`} fill={fill} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d={`${poly([...S1, ...S2])} Z`} fill={shade} opacity={0.75} />
      {hi && <path d={`${poly([...H1, ...H2])} Z`} fill={hi} opacity={0.5} />}
    </g>
  );
};

/* ---------------- the leather shepherd's bag (kelî hā-rō'îm, 17:40), standing on the gravel, mouth tipped toward him ---------------- */
const MRX = 150, MRY = 64, MROT = -8;
const mouthPt = (deg: number, k = 1): P2 => add(MOUTH, rot([Math.cos((deg * Math.PI) / 180) * MRX * k, Math.sin((deg * Math.PI) / 180) * MRY * k], MROT));
const BagBody: React.FC<{jig: number}> = ({jig}) => {
  const sx = 1 + 0.015 * jig, sy = 1 - 0.03 * jig;
  return (
    <g transform={`translate(${MOUTH[0]} ${MOUTH[1] + 40}) scale(${sx} ${sy}) translate(${-MOUTH[0]} ${-MOUTH[1] - 40})`}>
      {/* contact shadow on the gravel (sun from the upper left → shadow falls lower right) */}
      <ellipse cx={MOUTH[0] + 60} cy={MOUTH[1] + 270} rx={210} ry={52} fill="#2A2218" opacity={0.3} style={{filter: 'blur(10px)'}} />
      {/* the sack: soft goatskin, bulging with a sag, a side seam with stitches, creases */}
      <path d={`M ${MOUTH[0] - 158} ${MOUTH[1] + 6} C ${MOUTH[0] - 200} ${MOUTH[1] + 110}, ${MOUTH[0] - 170} ${MOUTH[1] + 250}, ${MOUTH[0] - 40} ${MOUTH[1] + 272}
        C ${MOUTH[0] + 70} ${MOUTH[1] + 290}, ${MOUTH[0] + 190} ${MOUTH[1] + 236}, ${MOUTH[0] + 184} ${MOUTH[1] + 110} C ${MOUTH[0] + 180} ${MOUTH[1] + 50}, ${MOUTH[0] + 160} ${MOUTH[1] + 10}, ${MOUTH[0] + 150} ${MOUTH[1] - 18} Z`}
        fill="#7E5836" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d={`M ${MOUTH[0] + 60} ${MOUTH[1] + 40} C ${MOUTH[0] + 140} ${MOUTH[1] + 70}, ${MOUTH[0] + 160} ${MOUTH[1] + 170}, ${MOUTH[0] + 100} ${MOUTH[1] + 250} C ${MOUTH[0] + 150} ${MOUTH[1] + 220}, ${MOUTH[0] + 186} ${MOUTH[1] + 150}, ${MOUTH[0] + 178} ${MOUTH[1] + 70} Z`} fill="#5C3E24" opacity={0.7} />
      <path d={`M ${MOUTH[0] - 140} ${MOUTH[1] + 60} C ${MOUTH[0] - 150} ${MOUTH[1] + 120}, ${MOUTH[0] - 130} ${MOUTH[1] + 190}, ${MOUTH[0] - 80} ${MOUTH[1] + 230}`} stroke="#A07A50" strokeWidth={14} fill="none" opacity={0.55} strokeLinecap="round" />
      {/* creases from the gathered mouth */}
      {[-90, -40, 10, 60, 110].map((dx, i) => <path key={i} d={`M ${MOUTH[0] + dx} ${MOUTH[1] + 48} q ${6 - i * 3} 46 ${-4 + i * 2} ${80 + (i % 2) * 24}`} stroke="#4E3420" strokeWidth={4} fill="none" opacity={0.55} strokeLinecap="round" />)}
      {/* the side seam with stitches */}
      <path d={`M ${MOUTH[0] - 150} ${MOUTH[1] + 40} C ${MOUTH[0] - 176} ${MOUTH[1] + 130}, ${MOUTH[0] - 150} ${MOUTH[1] + 214}, ${MOUTH[0] - 92} ${MOUTH[1] + 252}`} stroke="#3E2A18" strokeWidth={3} fill="none" />
      {Array.from({length: 9}).map((_, i) => { const k = i / 8, x = MOUTH[0] - 150 - 26 * Math.sin(k * Math.PI) + 58 * k * k, y = MOUTH[1] + 46 + 206 * k;
        return <path key={`st${i}`} d={`M ${x - 7} ${y - 4} l 14 6`} stroke="#D9BE8E" strokeWidth={3} strokeLinecap="round" />; })}
    </g>
  );
};
/** the inside of the mouth (dark), the back wall catching a little light */
const BagInside: React.FC = () => (
  <g>
    <defs>
      <radialGradient id="b10in" cx="0.55" cy="0.7" r="0.7">
        <stop offset="0" stopColor="#1A120A" />
        <stop offset="0.7" stopColor="#2A1C10" />
        <stop offset="1" stopColor="#5A3E24" />
      </radialGradient>
    </defs>
    <ellipse cx={MOUTH[0]} cy={MOUTH[1]} rx={MRX} ry={MRY} transform={`rotate(${MROT} ${MOUTH[0]} ${MOUTH[1]})`} fill="url(#b10in)" />
    <path d={`M ${mouthPt(190, 0.94).join(' ')} A ${MRX * 0.94} ${MRY * 0.94} ${MROT} 0 1 ${mouthPt(350, 0.94).join(' ')} Q ${MOUTH[0] + 40} ${MOUTH[1] - 10} ${mouthPt(190, 0.94).join(' ')} Z`} fill="#6E4C2C" opacity={0.5} />
  </g>
);
/** the near half of the rolled lip + drawstring (drawn over a stone falling in) */
const BagLipFront: React.FC = () => {
  const a = mouthPt(178), b = mouthPt(2);
  return (
    <g>
      <path d={`M ${a.join(' ')} A ${MRX} ${MRY} ${MROT} 0 0 ${b.join(' ')}`} stroke={INK} strokeWidth={28} fill="none" strokeLinecap="round" />
      <path d={`M ${a.join(' ')} A ${MRX} ${MRY} ${MROT} 0 0 ${b.join(' ')}`} stroke="#9C744A" strokeWidth={17} fill="none" strokeLinecap="round" />
      <path d={`M ${mouthPt(176, 1.0).join(' ')} A ${MRX} ${MRY} ${MROT} 0 0 ${mouthPt(4, 1.0).join(' ')}`} stroke="#C49A68" strokeWidth={4} fill="none" opacity={0.7} transform="translate(0 -4)" />
      {/* the drawstring threaded through slits, its two ends knotted and hanging at the front */}
      {[200, 230, 260, 290, 320, 350].map((d) => { const q = mouthPt(d - 180 + (d > 270 ? 0 : 0)); return <rect key={d} x={q[0] - 5} y={q[1] - 3} width={10} height={6} rx={2} fill="#2A1A0E" />; })}
      {(() => { const k = mouthPt(80, 1.02); return (
        <g>
          <path d={`M ${k[0]} ${k[1]} q -14 40 -6 88 M ${k[0] + 6} ${k[1]} q 12 46 26 80`} stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />
          <path d={`M ${k[0]} ${k[1]} q -14 40 -6 88 M ${k[0] + 6} ${k[1]} q 12 46 26 80`} stroke="#3E2A16" strokeWidth={5} fill="none" strokeLinecap="round" />
          <circle cx={k[0] + 3} cy={k[1]} r={9} fill="#3E2A16" stroke={INK} strokeWidth={3} />
        </g>
      ); })()}
    </g>
  );
};
const BagLipBack: React.FC = () => {
  const a = mouthPt(182), b = mouthPt(358);
  return (
    <g>
      <path d={`M ${a.join(' ')} A ${MRX} ${MRY} ${MROT} 0 1 ${b.join(' ')}`} stroke={INK} strokeWidth={24} fill="none" strokeLinecap="round" />
      <path d={`M ${a.join(' ')} A ${MRX} ${MRY} ${MROT} 0 1 ${b.join(' ')}`} stroke="#8A6440" strokeWidth={14} fill="none" strokeLinecap="round" />
    </g>
  );
};

/* ---------------- water life ---------------- */
const Ripple: React.FC<{p: P2; t: number; at: number; big?: number}> = ({p, t, at, big = 1}) => {
  const u = (t - at) / 0.7;
  if (u < 0 || u > 1) return null;
  return (
    <g>
      {[0, 0.22].map((d, j) => {
        const v = u - d; if (v <= 0) return null;
        const r = (18 + 170 * easeOut(v)) * big;
        return <ellipse key={j} cx={p[0]} cy={p[1]} rx={r} ry={r * 0.42} fill="none" stroke="#F2FAFB" strokeWidth={4 - 2 * v} opacity={(1 - v) * 0.75} />;
      })}
    </g>
  );
};
/** a splash crown of droplets leaving the surface as the hand comes out */
const Splash: React.FC<{p: P2; t: number; at: number}> = ({p, t, at}) => {
  const u = t - at;
  if (u < 0 || u > 0.4) return null;
  return (
    <g>
      {Array.from({length: 9}).map((_, i) => {
        const a = -Math.PI * (0.1 + 0.8 * (i / 8)), v = 260 + 160 * rnd(i, 40);
        const x = p[0] + Math.cos(a) * v * u * 0.9, y = p[1] + Math.sin(a) * v * u * 0.55 + 900 * u * u;
        return <circle key={i} cx={x} cy={y} r={(4 + 3 * rnd(i, 41)) * (1 - u / 0.4)} fill="#F4FBFC" stroke="#5E8A90" strokeWidth={1.5} />;
      })}
    </g>
  );
};

/* ---------------- the shot ---------------- */
/** `thumb` (thumbnail only; the video never passes it): no labels, and an extra layer drawn into the water's reflection */
/** the FLESH hand look (re-cut): where shadows fall (down and right: the sun is upper left) in a hand's own frame */
const downIn = (angDeg: number, side: number): P2 => { const a = (angDeg * Math.PI) / 180; return [0.6 * Math.cos(a) + 0.8 * Math.sin(a), (-0.6 * Math.sin(a) + 0.8 * Math.cos(a)) * side]; };
/** the re-cut's far side (owner 2026-12-21: "unblur and make it a lot more clear the grass and sky"): the same valley drawn
 *  SHARP. Distance is shown the way a painter shows it, paler and lower in contrast, never by a blur: a sky with real cloud
 *  forms, the far ridge with a lit and a shaded face, terraces, the tents of the two camps with their shadow sides, oaks. */
const FarValleySharp: React.FC<{t: number}> = ({t}) => {
  const cloud = (cx: number, cy: number, s: number, k: number) => {
    const x = cx + ((t * 5 * k) % 1500);
    return (
      <g key={`${cx}`} transform={`translate(${x > 1300 ? x - 1500 : x} ${cy}) scale(${s})`}>
        <path d="M -150 20 Q -160 -12 -118 -18 Q -112 -58 -62 -52 Q -40 -92 14 -74 Q 46 -104 92 -70 Q 140 -72 146 -28 Q 176 -18 160 20 Z" fill="#FFFFFF" />
        <path d="M -150 20 Q -156 0 -128 -6 Q -80 8 -20 -2 Q 50 12 110 -4 Q 150 -6 160 20 Z" fill="#C9D6E2" />
        <path d="M -100 -22 Q -84 -44 -58 -40 M -24 -66 Q 6 -78 30 -62 M 70 -60 Q 100 -70 124 -44" stroke="#E4ECF2" strokeWidth={5} fill="none" strokeLinecap="round" />
      </g>
    );
  };
  return (
    <g>
      <defs>
        <linearGradient id="b10skyS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5E9ACD" /><stop offset="0.6" stopColor="#A9CCE6" /><stop offset="1" stopColor="#E6EEF0" /></linearGradient>
        <linearGradient id="b10ridge" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#C2BB92" /><stop offset="1" stopColor="#ACA676" /></linearGradient>
        <linearGradient id="b10slope" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#A9A572" /><stop offset="1" stopColor="#B2A76E" /></linearGradient>
      </defs>
      <rect x={-120} y={-160} width={1320} height={500} fill="url(#b10skyS)" />
      {cloud(140, 108, 0.5, 1)}{cloud(600, 84, 0.62, 0.7)}{cloud(1000, 112, 0.44, 1.2)}
      {/* the far ridge: a lit face and shaded folds, pale with distance */}
      <path d="M -120 250 Q 60 176 200 190 Q 330 150 520 196 Q 690 160 820 150 Q 1010 150 1200 190 L 1200 420 L -120 420 Z" fill="url(#b10ridge)" stroke="#8E8A62" strokeWidth={2.5} />
      {[[150, 196, 60, 70], [430, 180, 70, 90], [760, 160, 80, 100], [1010, 164, 60, 90]].map(([x, y, w, h], i) => (
        <path key={`fd${i}`} d={`M ${x} ${y} q ${w * 0.5} ${h * 0.5} ${w * 0.2} ${h} l ${w * 0.9} 0 q ${-w * 0.1} ${-h * 0.6} ${-w * 1.1} ${-h} Z`} fill="#9C9870" opacity={0.5} />
      ))}
      {Array.from({length: 5}).map((_, i) => <path key={`tc${i}`} d={`M -120 ${222 + i * 16} Q 300 ${196 + i * 15} 640 ${214 + i * 14} Q 900 ${198 + i * 15} 1200 ${220 + i * 14}`} stroke="#9A956A" strokeWidth={1.6} fill="none" opacity={0.55} />)}
      {/* the camps far up the slope: tents with a shadow side */}
      {Array.from({length: 14}).map((_, i) => { const x = 60 + i * 80 + rnd(i, 70) * 30, y = 238 + rnd(i, 71) * 20, s = 0.85 + rnd(i, 75) * 0.4;
        return <g key={`tn${i}`} transform={`translate(${x} ${y}) scale(${s})`}>
          <path d="M -15 0 L 0 -18 L 15 0 Z" fill="#F2ECDA" stroke="#6E6648" strokeWidth={1.6} strokeLinejoin="round" />
          <path d="M 0 -18 L 15 0 L 4 0 Z" fill="#C9C0A2" />
          <path d="M 0 -18 L 0 -23" stroke="#5A5238" strokeWidth={1.4} />
        </g>; })}
      {/* the nearer slope down to the brook */}
      <path d="M -120 300 Q 300 250 640 270 Q 900 255 1200 280 L 1200 420 L -120 420 Z" fill="url(#b10slope)" stroke="#8A8658" strokeWidth={2.5} />
      {Array.from({length: 46}).map((_, i) => { const x = -100 + rnd(i, 76) * 1280, y = 286 + rnd(i, 77) * 40;
        return <path key={`sg${i}`} d={`M ${x} ${y} q 3 -9 7 0 q 3 -8 7 0`} stroke="#8C8E50" strokeWidth={1.8} fill="none" strokeLinecap="round" />; })}
      {/* oaks and terebinths on the slope: a trunk, a canopy with a lit top and a shaded underside, a ground shadow */}
      {Array.from({length: 7}).map((_, i) => { const x = 40 + i * 170 + rnd(i, 72) * 60, y = 296 + rnd(i, 73) * 18, r = 24 + rnd(i, 74) * 12;
        return <g key={`tr${i}`}>
          <ellipse cx={x + r * 0.5} cy={y + r * 0.92} rx={r * 1.1} ry={r * 0.2} fill="#6E6E40" opacity={0.5} />
          <path d={`M ${x - 3} ${y + r * 0.9} L ${x - 2} ${y + r * 0.2} L ${x + 3} ${y + r * 0.2} L ${x + 4} ${y + r * 0.9} Z`} fill="#5A4630" stroke="#3A2E1E" strokeWidth={1.4} />
          <path d={`M ${x - r} ${y + r * 0.2} Q ${x - r * 1.15} ${y - r * 0.5} ${x - r * 0.45} ${y - r * 0.75} Q ${x} ${y - r * 1.15} ${x + r * 0.5} ${y - r * 0.72} Q ${x + r * 1.2} ${y - r * 0.4} ${x + r} ${y + r * 0.2} Q ${x} ${y + r * 0.45} ${x - r} ${y + r * 0.2} Z`} fill="#6F8040" stroke="#3E4A24" strokeWidth={2} strokeLinejoin="round" />
          <path d={`M ${x - r * 0.9} ${y + r * 0.14} Q ${x} ${y + r * 0.02} ${x + r * 0.95} ${y + r * 0.12} Q ${x} ${y + r * 0.42} ${x - r * 0.9} ${y + r * 0.14} Z`} fill="#55662E" />
          <path d={`M ${x - r * 0.5} ${y - r * 0.5} Q ${x - r * 0.1} ${y - r * 0.85} ${x + r * 0.3} ${y - r * 0.6}`} stroke="#93A455" strokeWidth={3.2} fill="none" strokeLinecap="round" />
        </g>; })}
    </g>
  );
};
export const B10V3: React.FC<ShotProps & {thumb?: {reflect?: React.ReactNode}}> = ({t, thumb}) => {
  const recut = React.useContext(RecutLook);
  const st = t - B10V3_AT;
  // camera: a slow push toward the water with a breath of handheld (he is crouched, so a little bob with his breathing)
  const z = 1 + 0.045 * ease3(st / 3.4);
  const hx = 3 * Math.sin(t * 1.3 + 0.4) + 1.5 * Math.sin(t * 2.9), hy = 3 * Math.sin(t * 1.1 + 1.7) + 2 * Math.sin(t * 0.7);
  const camT = `translate(${540 + hx} ${930 + hy}) scale(${z}) translate(-540 -930)`;
  const count = DROP.filter((d) => t >= d).length;
  const flow = t * 120;

  // ---- right hand: phase → pose → wrist from the stone point ----
  const ph = rightHand(t);
    const Ldip = L_R * (1 - 0.06 * ph.dip);
  const anc = mulv(anchorAt(ph.roll), Ldip / L_R);
  // POV: the forearm points AWAY from the eye, so it is strongly foreshortened — about two hand lengths show, widening toward
  // the elbow, which sits just under the bottom edge (never a long tube across the frame; owner rule 2026-12-02)
  // RE-CUT (the double check, 2026-12-21): the forearm came up from the bottom corner and three hand-lengths of it showed, a
  // long tube. It now comes in from the RIGHT edge, the elbow out to his side, and about a hand and a half of it shows.
  const PULL_R: P2 = recut ? [1560, 1700] : [1180, 2240];
  let ang = -118, Wr: P2 = ph.H, E: P2 = ph.H;
  for (let k = 0; k < 3; k++) {
    Wr = sub(ph.H, rot([anc[0], -anc[1]], ang));
    const dv = sub(PULL_R, Wr), dl = len(dv);
    E = add(Wr, mulv(dv, 1100 / dl));
    ang = (Math.atan2(Wr[1] - E[1], Wr[0] - E[0]) * 180) / Math.PI;
  }
  const pose = handPose(RIGHT_PLAN, t, ph.roll);
  const rh = drawTrueHand(pose, {skin: SKIN, shade: SKIN_SH, ink: INK, inkW: 6, innerW: 2.6, L: Ldip, uid: 'b10r',
    ...(recut ? {flesh: {down: downIn(ang, -1), wrist: {back: 0, w: Ldip * 0.17, ink: 6, at: [0, 0] as P2}}} : {})}, ph.held > 0, 'r');
  const stoneW: P2 = add(Wr, rot([rh.anchor[0], -rh.anchor[1]], ang));

  // ---- left hand: holds the near-left lip of the bag open; a small tug as each stone lands ----
  const jig = DROP.reduce((a, d) => { const u = (t - d) / 0.25; return a + (u > 0 && u < 1 ? Math.sin(u * Math.PI) * (1 - u) : 0); }, 0);
  const lipL = mouthPt(196);
  const PULL_L: P2 = recut ? [-640, 1880] : [-220, 2200];
  const angL = (recut ? -50 : -64) + 2 * Math.sin(t * 1.4);
  const poseL = prep({...TRUE_HANDS.hook, stock: STOCK, slender: true, roll: 18, flex: 8, prepared: false}, 0.07);
  const lh = drawTrueHand(poseL, {skin: SKIN, shade: SKIN_SH, ink: INK, inkW: 6, innerW: 2.6, L: 290, uid: 'b10l',
    ...(recut ? {flesh: {down: downIn(angL, 1), wrist: {back: 0, w: 49, ink: 6, at: [0, 0] as P2}}} : {})}, true, 'l');
  const WrL: P2 = sub(add(lipL, [6, 10 + 4 * jig]), rot([lh.anchor[0], lh.anchor[1]], angL));
  const EL: P2 = add(WrL, mulv(sub(PULL_L, WrL), 1100 / len(sub(PULL_L, WrL))));

  // ---- the falling stone: from the fingers at the release into its place in the pile ----
  const falling = REL.map((r, i) => {
    const u = (t - r) / (DROP[i] - r);
    if (u < 0 || u >= 1) return null;
    const from = add(HOVER, [0, 0]), to = add(MOUTH, PILE[i]);
    const k = u * u;
    return {p: lerp2(from, to, k), s: 1 - 0.3 * k, i};
  }).filter(Boolean) as {p: P2; s: number; i: number}[];

  // ---- water events (entry/exit rings, splash, drips) ----
  const events: {p: P2; at: number; kind: 'in' | 'out'}[] = [];
  for (let i = 1; i <= 4; i++) {
    const c = REL[i - 1] + 0.06 + 0.16;
    events.push({p: TARGET[i], at: c + 0.01, kind: 'in'}, {p: [TARGET[i][0], TARGET[i][1] - 6], at: c + 0.12, kind: 'out'});
  }
  // drips fall from the stone and the fingertips while it is carried (the first second after it leaves the water)
  const drips: {p: P2; r: number}[] = [];
  const lastOut = [...events].filter((e) => e.kind === 'out' && e.at <= t).pop();
  if (lastOut) {
    for (let j = 0; j < 6; j++) {
      const born = lastOut.at + j * 0.045, age = t - born;
      if (age < 0 || age > 0.16) continue;
      const from = add(stoneW, [(rnd(j, 60) - 0.5) * 40, 30]);
      drips.push({p: [from[0], from[1] + 40 * age + 2200 * age * age], r: 6 * (1 - age / 0.2)});
    }
  }

  // ---- the drifting leaf + a dragonfly working the reeds ----
  const leafX = W + 140 - ((t - 22.2) * 95) % (W + 300), leafY = 760 + 30 * Math.sin(leafX * 0.01) + 40;
  const DF_WP: P2[] = [[930, 250], [800, 330], [880, 205], [760, 270], [960, 320], [840, 230], [790, 360], [920, 270]];
  const DF_SEG = 0.95, DF_DART = 0.2, dfU = Math.max(0, t - 22.2) / DF_SEG, dfI = Math.floor(dfU), dfF = (dfU - dfI) * DF_SEG;
  const dfA = DF_WP[dfI % DF_WP.length], dfB = DF_WP[(dfI + 1) % DF_WP.length];
  const dfM = dfF < DF_SEG - DF_DART ? 0 : (() => { const u = (dfF - (DF_SEG - DF_DART)) / DF_DART; return u * u * (3 - 2 * u); })();
  const dfP: P2 = [dfA[0] + (dfB[0] - dfA[0]) * dfM + 3 * Math.sin(t * 13 + dfI), dfA[1] + (dfB[1] - dfA[1]) * dfM + 2.5 * Math.sin(t * 11.3 + dfI * 2)];
  const dfPrev = DF_WP[(dfI + DF_WP.length - 1) % DF_WP.length];
  const dfDir = dfM > 0.15 ? Math.atan2(dfB[1] - dfA[1], dfB[0] - dfA[0]) : Math.atan2(dfA[1] - dfPrev[1], dfA[0] - dfPrev[0]);
  const dfFlip = Math.cos(dfDir) < 0;   // draw it upright: mirror instead of flying upside-down
  const dfRot = ((dfFlip ? dfDir - Math.PI : dfDir) * 180) / Math.PI * 0.35;

  const ROLL_SHOW = clamp((ph.roll - 60) / 40);
  return (
    <Wrap t={t} seed="v3b10b" grade="neutral" light={SUN} particles={null}>
      <AbsoluteFill>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <defs>
            <linearGradient id="b10sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8FB8DC" /><stop offset="1" stopColor="#DCE7EC" /></linearGradient>
            <linearGradient id="b10bank" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#B2A76E" /><stop offset="0.55" stopColor="#A89262" /><stop offset="0.86" stopColor="#8A7450" /><stop offset="1" stopColor="#5E4E36" />
            </linearGradient>
            <linearGradient id="b10gravel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8E8070" /><stop offset="0.12" stopColor="#B9AC92" /><stop offset="1" stopColor="#CFC3A6" /></linearGradient>
            <linearGradient id="b10depth" gradientUnits="userSpaceOnUse" x1="0" y1="540" x2="0" y2="1090">
              <stop offset="0" stopColor="#5E7F72" stopOpacity="0.55" />
              <stop offset="0.12" stopColor="#4F7C80" stopOpacity="0.42" />
              <stop offset="0.45" stopColor="#3E6E78" stopOpacity="0.52" />
              <stop offset="0.8" stopColor="#5C8C8C" stopOpacity="0.3" />
              <stop offset="1" stopColor="#8FAFA0" stopOpacity="0.1" />
            </linearGradient>
            <linearGradient id="b10fres" gradientUnits="userSpaceOnUse" x1="0" y1="540" x2="0" y2="1090">
              <stop offset="0" stopColor="#E8F2F6" stopOpacity="0.32" /><stop offset="0.35" stopColor="#E8F2F6" stopOpacity="0.06" /><stop offset="1" stopColor="#E8F2F6" stopOpacity="0" />
            </linearGradient>
            <clipPath id="b10water"><path d={WATER_D} /></clipPath>
            {/* refraction: the bed wobbles under the moving surface */}
            <filter id="b10refr" x="-5%" y="-5%" width="110%" height="110%">
              <feTurbulence type="fractalNoise" baseFrequency="0.018 0.045" numOctaves={2} seed={7} result="n" />
              <feOffset in="n" dx={-(flow % 2000)} dy={0} result="m" />
              <feDisplacementMap in="SourceGraphic" in2="m" scale={9} xChannelSelector="R" yChannelSelector="G" />
            </filter>
            {/* caustics: the thin bright net of sunlight focused by the ripples onto the bed */}
            <filter id="b10caus" x="0" y="0" width="100%" height="100%">
              <feTurbulence type="fractalNoise" baseFrequency="0.012 0.022" numOctaves={2} seed={3} />
              <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 0.98  0 0 0 0 0.86  1 0 0 0 0" />
              <feComponentTransfer><feFuncA type="table" tableValues="0 0 0 0.05 0.85 0.05 0 0 0" /></feComponentTransfer>
            </filter>
            <filter id="b10soft"><feGaussianBlur stdDeviation="1.6" /></filter>
            <filter id="b10far"><feGaussianBlur stdDeviation="6" /></filter>
          </defs>
          <g transform={camT}>
            {/* ---- beyond the far bank: the valley, soft with distance (the camps far up the slopes) ---- */}
            {recut && <FarValleySharp t={t} />}
            <g filter="url(#b10far)" display={recut ? 'none' : undefined}>
              <rect x={-120} y={-120} width={1320} height={460} fill="url(#b10sky)" />
              <path d="M -120 250 Q 200 150 520 196 Q 820 150 1200 190 L 1200 420 L -120 420 Z" fill="#B7AE86" />
              <path d="M -120 300 Q 300 250 640 270 Q 900 255 1200 280 L 1200 420 L -120 420 Z" fill="#A7A070" />
              {Array.from({length: 14}).map((_, i) => <path key={i} d={`M ${60 + i * 80 + rnd(i, 70) * 30} ${222 + rnd(i, 71) * 20} l 14 -16 l 14 16 Z`} fill="#EDE6D2" opacity={0.85} />)}
              {Array.from({length: 7}).map((_, i) => <circle key={`tr${i}`} cx={40 + i * 170 + rnd(i, 72) * 60} cy={290 + rnd(i, 73) * 20} r={22 + rnd(i, 74) * 12} fill="#6E7A44" />)}
            </g>
            {/* ---- the far bank: dry grass on top, a damp cut face down to the water ---- */}
            <path d={`M -120 330 Q 300 300 600 322 Q 860 302 1200 330 L 1200 ${yFar(1200)} ${edgePath(yFar, W + 80, -80, -20).replace(/^M/, 'L')} Z`} fill="url(#b10bank)" />
            <g filter={recut ? undefined : 'url(#b10soft)'}>
              {FAR_PEB.map((p) => <Pebble key={`fp${p.i}`} p={p} ink={1.6} />)}
              {/* grass tufts: 5–7 tapered blades each (shadow tone behind, lit tone in front), green near the damp edge and
                  straw-dry higher up, a few wild-oat seed heads; the whole tuft bends from its base in the breeze */}
              {Array.from({length: 54}).map((_, i) => {
                const x = -40 + (i * 1160) / 54 + rnd(i, 80) * 22, y = 322 + rnd(i, 81) * 168, near = clamp((y - 330) / 160);
                const h = (38 + rnd(i, 82) * 46) * (0.8 + 0.4 * near), n = 5 + Math.floor(rnd(i, 84) * 3);
                const sw = 3.5 * Math.sin(t * 1.6 + x * 0.012) + 1.5 * Math.sin(t * 3.1 + i);
                const green = rnd(i, 83) < 0.35 + 0.5 * near;
                const dark = green ? '#5F6E2E' : '#9A8648', lit = green ? '#8FA046' : '#CDB878';
                const blade = (k: number, tone: string) => {
                  const a = (k / (n - 1) - 0.5) * 1.5 + (rnd(i * 7 + k, 85) - 0.5) * 0.3, L = h * (0.65 + 0.45 * rnd(i * 7 + k, 86));
                  const tx = x + Math.sin(a) * L + sw * (L / h) * 1.6, ty = y - Math.cos(a) * L * 0.95;
                  const mx = x + Math.sin(a) * L * 0.45 + sw * 0.4, my = y - Math.cos(a) * L * 0.55, w = 3.2;
                  return <path key={`${tone}${k}`} d={`M ${x - w} ${y} Q ${mx - w * 0.6} ${my} ${tx} ${ty} Q ${mx + w * 0.6} ${my} ${x + w} ${y} Z`} fill={tone} stroke="#3E3418" strokeWidth={0.8} strokeOpacity={0.5} />;
                };
                return (
                  <g key={`g${i}`}>
                    {Array.from({length: n}).map((_, k) => (k % 2 ? blade(k, dark) : null))}
                    {Array.from({length: n}).map((_, k) => (k % 2 ? null : blade(k, lit)))}
                    {rnd(i, 87) > 0.72 && (() => { const L = h * 1.25, tx = x + 4 + sw * 2, ty = y - L;
                      return <g><path d={`M ${x + 2} ${y} Q ${x + 4 + sw} ${y - L * 0.6} ${tx} ${ty}`} stroke="#B8A468" strokeWidth={2} fill="none" />
                        {[0, 1, 2, 3].map((q) => <ellipse key={q} cx={tx + (q % 2 ? 5 : -5)} cy={ty + 8 + q * 8} rx={2.6} ry={6} fill="#D8C68C" stroke="#6E5E30" strokeWidth={0.8} transform={`rotate(${q % 2 ? 25 : -25} ${tx + (q % 2 ? 5 : -5)} ${ty + 8 + q * 8})`} />)}</g>; })()}
                  </g>
                );
              })}
              {/* spring flowers on the bank: yellow crown daisies, a few red anemones */}
              {Array.from({length: 14}).map((_, i) => {
                const x = 40 + rnd(i, 90) * 1000, y = 340 + rnd(i, 91) * 140, red = rnd(i, 92) > 0.72;
                return <g key={`f${i}`}><circle cx={x} cy={y} r={red ? 9 : 8} fill={red ? '#C2402E' : '#F0C63C'} stroke="#3A2A10" strokeWidth={1.5} /><circle cx={x} cy={y} r={3} fill={red ? '#2A1A14' : '#B07A18'} /></g>;
              })}
              {/* exposed roots and a dark damp band where the bank meets the water */}
              <path d={`${edgePath((x) => yFar(x) - 26)}`} stroke="#4E3E28" strokeWidth={22} fill="none" opacity={0.55} />
              {Array.from({length: 10}).map((_, i) => { const x = 30 + i * 110 + rnd(i, 95) * 40, y = yFar(x) - 40;
                return <path key={`rt${i}`} d={`M ${x} ${y} q 10 18 4 36 M ${x + 8} ${y + 4} q 18 12 26 30`} stroke="#5A4630" strokeWidth={3} fill="none" opacity={0.8} />; })}
            </g>
            {/* reeds (Phragmites) standing in the edge of the water at the right, swaying — jointed stems (a node every ~20 % of the
                height), long tapered leaves that peel off at the nodes and droop, and last year's pale feathery plumes, which stand
                through winter into spring (review 2026-12-18: they were plain sticks with blunt tops) */}
            {Array.from({length: 13}).map((_, i) => {
              const bx = 880 + i * 17 + rnd(i, 100) * 14, by = yFar(bx) + 22, h = 330 + rnd(i, 101) * 210;
              const sw = 10 * Math.sin(t * 1.25 + i * 0.6) + 5 * Math.sin(t * 2.7 + i);
              const C: P2 = [bx - 8 + sw * 0.4, by - h * 0.55], E: P2 = [bx + sw - 6, by - h];
              const at = (u: number): P2 => [(1 - u) * (1 - u) * bx + 2 * (1 - u) * u * C[0] + u * u * E[0], (1 - u) * (1 - u) * by + 2 * (1 - u) * u * C[1] + u * u * E[1]];
              const stem = `M ${bx} ${by} Q ${C[0]} ${C[1]} ${E[0]} ${E[1]}`;
              const col = i % 3 ? '#7E8A44' : '#96A050', dry = rnd(i, 102) < 0.62;
              const leaves = [0.28, 0.47, 0.66].filter((_u, k) => rnd(i * 3 + k, 103) < 0.8);
              return (
                <g key={`rd${i}`}>
                  <path d={stem} stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />
                  <path d={stem} stroke={col} strokeWidth={5} fill="none" strokeLinecap="round" />
                  {[0.18, 0.38, 0.58, 0.76].map((u) => { const q = at(u); return <path key={`n${u}`} d={`M ${q[0] - 4} ${q[1]} l 8 -1.5`} stroke={INK} strokeWidth={2.4} strokeLinecap="round" opacity={0.75} />; })}
                  {/* leaves: a long blade from a node, rising then drooping with the wind, alternating sides */}
                  {leaves.map((u, k) => {
                    const q = at(u), side = (k + i) % 2 ? 1 : -1, L = 80 + rnd(i * 5 + k, 104) * 50, w = sw * (0.8 + 0.4 * u);
                    const tip: P2 = [q[0] + side * L + w, q[1] + 18 + rnd(i + k, 105) * 26];
                    const c1: P2 = [q[0] + side * L * 0.45 + w * 0.4, q[1] - 34];
                    return <path key={`lf${k}`} d={`M ${q[0]} ${q[1]} Q ${c1[0]} ${c1[1] - 5} ${tip[0]} ${tip[1]} Q ${c1[0] + side * 4} ${c1[1] + 5} ${q[0]} ${q[1] + 6} Z`}
                      fill={k % 2 ? '#6E7A3A' : '#7F8B44'} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />;
                  })}
                  {/* the plume: a soft drooping panicle leaning downwind, many fine branches */}
                  {dry && (() => {
                    const lean = 0.35 + sw * 0.02, n = 9;
                    return <g>
                      <path d={`M ${E[0]} ${E[1]} q ${18 + sw} ${30} ${30 + sw * 1.5} ${70}`} stroke="#A08E66" strokeWidth={3} fill="none" strokeLinecap="round" />
                      {Array.from({length: n}).map((_, j) => {
                        const v = j / (n - 1), ox = E[0] + (18 + sw) * v * 0.9, oy = E[1] + 70 * v;
                        const L = 42 - 22 * Math.abs(v - 0.35);
                        return <path key={`pl${j}`} d={`M ${ox} ${oy} q ${L * (0.4 + lean)} ${L * 0.15} ${L * (0.7 + lean)} ${L * 0.75}`}
                          stroke={j % 2 ? '#D4C29A' : '#BFA97E'} strokeWidth={4.5} fill="none" strokeLinecap="round" opacity={0.92} />;
                      })}
                    </g>;
                  })()}
                </g>
              );
            })}
            {/* ---- the stream ---- */}
            <g clipPath="url(#b10water)">
              <rect x={-100} y={500} width={1300} height={640} fill="#9C9480" />
              <g filter="url(#b10refr)">
                {BED.map((p) => <Pebble key={`bd${p.i}`} p={p} ink={2} />)}
                {/* the chosen stones still waiting on the bed (each vanishes the moment the hand closes on it) */}
                {TARGET.map((p, i) => (i > 0 && t < REL[i - 1] + 0.06 + 0.16 + 0.12 * 0.45)
                  ? <g key={`tg${i}`} transform={`translate(${p[0]} ${p[1]})`}><SmoothStone c={STONE_COL[i]} wet={0.4} rotDeg={i * 30} /></g> : null)}
              </g>
              {/* caustics: two layers drifting with the current */}
              <g style={{mixBlendMode: 'screen'}} opacity={0.55}>
                <rect x={-200} y={480} width={1600} height={700} filter="url(#b10caus)" transform={`translate(${-(flow * 0.6) % 400} 0)`} />
              </g>
              <g style={{mixBlendMode: 'screen'}} opacity={0.3}>
                <rect x={-200} y={480} width={1600} height={700} filter="url(#b10caus)" transform={`translate(${-(flow * 0.35) % 400 - 160} 40) scale(1.3)`} />
              </g>
              {/* depth colour, the far bank's reflection, the sky sheen (Fresnel) */}
              <rect x={-100} y={500} width={1300} height={640} fill="url(#b10depth)" />
              <path d={`${edgePath((x) => yFar(x) - 2)} ${edgePath((x) => yFar(x) + 46 + 10 * Math.sin(x * 0.03 + t * 3), W + 80, -80, -20).replace(/^M/, 'L')} Z`} fill="#3E3826" opacity={0.32} />
              {Array.from({length: 13}).map((_, i) => { const bx = 880 + i * 17 + rnd(i, 100) * 14, by = yFar(bx) + 24;
                return <path key={`rr${i}`} d={`M ${bx} ${by} q ${6 * Math.sin(t * 4 + i)} 60 ${-4 + 8 * Math.sin(t * 3 + i)} 150`} stroke="#4E5A30" strokeWidth={6} fill="none" opacity={0.3} />; })}
              {thumb?.reflect}
              <rect x={-100} y={500} width={1300} height={640} fill="url(#b10fres)" />
              {/* flow streaks: the surface sliding right → left, faster in the middle of the channel */}
              {Array.from({length: 34}).map((_, i) => {
                const yy = 590 + rnd(i, 110) * 450, mid = 1 - Math.abs((yy - 810) / 260);
                const v = 90 + 120 * clamp(mid);
                const L0 = 60 + rnd(i, 111) * 130;
                const x = ((rnd(i, 112) * 1500 - t * v) % 1500 + 1500) % 1500 - 200;
                const op = 0.18 + 0.32 * rnd(i, 113);
                return <path key={`fs${i}`} d={`M ${x} ${yy} q ${L0 * 0.5} ${-6 - 4 * rnd(i, 114)} ${L0} 0`} stroke="#EEF7F8" strokeWidth={2.5 + 2 * rnd(i, 115)} fill="none" opacity={op} strokeLinecap="round" />;
              })}
              {/* sun glints twinkling on the ripples */}
              {Array.from({length: 26}).map((_, i) => {
                const yy = 600 + rnd(i, 120) * 430, x = ((rnd(i, 121) * 1400 - t * 150) % 1400 + 1400) % 1400 - 160;
                const tw = Math.max(0, Math.sin(t * (6 + 5 * rnd(i, 122)) + i * 1.7));
                if (tw < 0.35) return null;
                const s = 5 + 9 * tw;
                return <path key={`gl${i}`} d={`M ${x - s} ${yy} L ${x} ${yy - s * 0.35} L ${x + s} ${yy} L ${x} ${yy + s * 0.35} Z`} fill="#FFFDF0" opacity={0.85 * tw} />;
              })}
            </g>
            {/* emergent rocks breaking the surface, with a foam cushion upstream and a V of riffles downstream */}
            {[[150, 700, 70], [470, 640, 48], [990, 980, 58]].map(([x, y, r], i) => (
              <g key={`er${i}`}>
                {Array.from({length: 4}).map((_, j) => { const ph2 = ((t * 1.6 + j * 0.25 + i * 0.3) % 1);
                  return <path key={j} d={`M ${x - r * 0.6 - ph2 * 90} ${y - r * 0.2 - ph2 * 34} q ${-20} ${6} ${-34} ${16} M ${x - r * 0.6 - ph2 * 90} ${y + r * 0.35 + ph2 * 34} q ${-20} ${-6} ${-34} ${-16}`} stroke="#F4FAFA" strokeWidth={4} fill="none" opacity={0.8 * (1 - ph2)} strokeLinecap="round" />; })}
                <ellipse cx={x + r * 0.5} cy={y + 2} rx={r * 0.62} ry={r * 0.36} fill="#F2F8F6" opacity={0.75} />
                {(() => { const pts = Array.from({length: 12}).map((_, j) => { const a = (j / 12) * Math.PI * 2, rr = r * (0.82 + 0.28 * rnd(j + i * 13, 140));
                  return [x + Math.cos(a) * rr * 1.15, y + Math.sin(a) * rr * 0.62] as P2; });
                  const d = pts.map((q, j) => { const nx = pts[(j + 1) % 12]; const m = [(q[0] + nx[0]) / 2, (q[1] + nx[1]) / 2]; return `${j ? '' : `M ${m[0]} ${m[1]} `}Q ${nx[0]} ${nx[1]} ${(nx[0] + pts[(j + 2) % 12][0]) / 2} ${(nx[1] + pts[(j + 2) % 12][1]) / 2}`; }).join(' ') + ' Z';
                  return (<g>
                    <path d={d} fill="#6E6656" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
                    <path d={d} fill="#B8AE96" transform={`translate(${-r * 0.08} ${-r * 0.2}) scale(0.82) translate(${x * 0.22} ${y * 0.22})`} />
                    <path d={`M ${x - r * 0.9} ${y - r * 0.05} q ${r * 0.5} ${-r * 0.32} ${r * 1.2} ${-r * 0.2}`} stroke="#E6DCC4" strokeWidth={5} fill="none" opacity={0.7} strokeLinecap="round" />
                    <path d={`M ${x - r * 1.05} ${y + r * 0.22} Q ${x} ${y + r * 0.75} ${x + r * 1.1} ${y + r * 0.2}`} stroke="#3E4A3A" strokeWidth={8} fill="none" opacity={0.45} />
                  </g>); })()}
                <ellipse cx={x + r * 0.62} cy={y - r * 0.05} rx={r * 0.32} ry={r * 0.32 * 0.5} fill="none" stroke="#F4FAFA" strokeWidth={4} opacity={0.8} />
              </g>
            ))}
            {/* the meniscus along both edges */}
            <path d={edgePath((x) => yFar(x) + 3 + 2 * Math.sin(x * 0.05 + t * 4))} stroke="#EEF6F4" strokeWidth={4} fill="none" opacity={0.6} />
            <path d={edgePath((x) => yNear(x) - 3 + 2 * Math.sin(x * 0.05 - t * 4))} stroke="#EEF6F4" strokeWidth={5} fill="none" opacity={0.7} />
            {/* the leaf riding the current */}
            <g transform={`translate(${leafX} ${leafY}) rotate(${-20 + 18 * Math.sin(t * 1.5)})`}>
              <path d="M -26 0 Q 0 -16 26 0 Q 0 16 -26 0 Z" fill="#8E9A3E" stroke={INK} strokeWidth={2.5} />
              <path d="M -24 0 L 22 0" stroke="#5E6A28" strokeWidth={2} />
            </g>
            {/* ---- the near gravel bar: damp at the water, dry and pale toward him ---- */}
            <path d={`${edgePath(yNear)} L ${W + 80} 2000 L -80 2000 Z`} fill="url(#b10gravel)" />
            {GRAVEL.map((p) => <Pebble key={`gv${p.i}`} p={p} wet={clamp(1 - (p.y - yNear(p.x)) / 90)} ink={2.4} />)}
            {Array.from({length: 7}).map((_, i) => { const x = 40 + rnd(i, 130) * 1000, y = 1500 + rnd(i, 131) * 380, sw = 3 * Math.sin(t * 1.5 + i);
              return <path key={`ng${i}`} d={`M ${x} ${y} q ${-10 + sw} -50 ${-22 + sw} -74 M ${x} ${y} q ${2 + sw} -60 ${sw} -86 M ${x} ${y} q ${12 + sw} -44 ${26 + sw} -62`} stroke="#8E8A48" strokeWidth={6} fill="none" strokeLinecap="round" />; })}
            {/* water events */}
            {events.map((e, i) => <Ripple key={`rp${i}`} p={e.p} t={t} at={e.at} big={e.kind === 'in' ? 1 : 0.8} />)}
            {events.filter((e) => e.kind === 'out').map((e, i) => <Splash key={`sp${i}`} p={e.p} t={t} at={e.at} />)}
            {/* the hand's soft shadow on the water / gravel (sun upper left → shadow lower right) */}
            <ellipse cx={stoneW[0] + 70 + 30 * ph.dip} cy={stoneW[1] + 110 - 60 * ph.dip} rx={120} ry={60} fill="#1E1A12" opacity={0.18 + 0.08 * ph.dip} style={{filter: 'blur(14px)'}} />
            {/* ---- the bag ---- */}
            <BagBody jig={jig} />
            <BagInside />
            <BagLipBack />
            {PILE.slice(0, count).map((q, i) => <g key={`pl${i}`} transform={`translate(${MOUTH[0] + q[0]} ${MOUTH[1] + q[1]}) scale(0.7)`}><SmoothStone c={STONE_COL[i]} wet={0.5} rotDeg={i * 40} /><ellipse rx={STONE_R} ry={STONE_R * 0.8} fill="#140C06" opacity={0.25 + 0.06 * (count - i)} /></g>)}
            {falling.map((f) => <g key={`fa${f.i}`} transform={`translate(${f.p[0]} ${f.p[1]}) scale(${f.s * 1.0})`}><SmoothStone c={STONE_COL[f.i]} wet={0.9} rotDeg={f.i * 30} /></g>)}
            <BagLipFront />
            {/* ---- his left arm and hand holding the lip open ---- */}
            <Limb A={EL} B={WrL} wa={260} wb={98} swell={0.05} fill={SKIN} shade={SKIN_SH} hi={SKIN_HI} />
            <g transform={`translate(${WrL[0]} ${WrL[1]}) rotate(${angL})`}>{lh.back}{lh.front}{recut && <rect x={-38} y={-40} width={66} height={80} rx={18} fill={SKIN} />}</g>
            {/* ---- his right arm and hand ---- */}
            <Limb A={E} B={Wr} wa={270} wb={Ldip * (recut ? 0.39 : 0.34)} swell={0.05} fill={SKIN} shade={SKIN_SH} hi={SKIN_HI} />
            <g transform={`translate(${Wr[0]} ${Wr[1]}) rotate(${ang}) scale(1 -1)`}>
              {rh.back}
              {ph.held > 0 && ph.stone >= 0 && (
                <g transform={`translate(${rh.anchor[0]} ${rh.anchor[1]}) scale(${Ldip / L_R})`}><SmoothStone r={STONE_R * 1.12} c={STONE_COL[ph.stone]} wet={1} rotDeg={ph.stone * 30} /></g>
              )}
              {rh.front}
              {/* one piece of skin: the hand's own heel line and the forearm's end line met in a dark line ACROSS the wrist (a
                  puppet's joint). A patch of plain skin lies over the joint, inside the outline, so no line crosses it. */}
              {recut && <rect x={-Ldip * 0.13} y={-Ldip * 0.165} width={Ldip * 0.24} height={Ldip * 0.33} rx={Ldip * 0.07} fill={SKIN} />}
            </g>
            {/* in the water: the fingers under a film of the stream, a meniscus ring round them */}
            {ph.dip > 0.02 && (
              <g opacity={ph.dip}>
                {/* only the fingers go under: a small film over them, the surface ring round the knuckles */}
                <ellipse cx={stoneW[0] + Math.cos((ang * Math.PI) / 180) * Ldip * 0.12} cy={stoneW[1] + Math.sin((ang * Math.PI) / 180) * Ldip * 0.12} rx={Ldip * 0.3} ry={Ldip * 0.17} fill="#4F7C80" opacity={0.32} transform={`rotate(${ang} ${stoneW[0]} ${stoneW[1]})`} />
                <ellipse cx={stoneW[0]} cy={stoneW[1]} rx={Ldip * 0.26} ry={Ldip * 0.12} fill="none" stroke="#F2FAFB" strokeWidth={3.5} opacity={0.8} />
              </g>
            )}
            {/* drips from the stone and fingertips */}
            {drips.map((d, i) => <ellipse key={`dr${i}`} cx={d.p[0]} cy={d.p[1]} rx={d.r * 0.8} ry={d.r * 1.2} fill="#EAF6F8" stroke="#4E7C82" strokeWidth={1.5} opacity={0.9} />)}
            {/* a wet sheen on the knuckles right after the hand leaves the water */}
            {lastOut && t - lastOut.at < 0.6 && ROLL_SHOW >= 0 && (
              <ellipse cx={stoneW[0] - 20} cy={stoneW[1] - 50} rx={40} ry={12} fill="#FFFFFF" opacity={0.25 * (1 - (t - lastOut.at) / 0.6)} transform={`rotate(${ang + 90} ${stoneW[0] - 20} ${stoneW[1] - 50})`} />
            )}
            {/* a scarlet darter (Crocothemis erythraea — common by Israel's streams) working the reeds: big eyes, thorax, a
                segmented red abdomen, four clear veined wings with dark pterostigma spots, shimmering on the beat */}
            <g transform={`translate(${dfP[0]} ${dfP[1]}) scale(${dfFlip ? -1 : 1} 1) rotate(${dfRot})`}>
              <ellipse cx={-6} cy={16} rx={44} ry={5} fill="#3A3020" opacity={0.08} />
              {[[0, -1], [0, 1], [1, -1], [1, 1]].map(([hind, sy], j) => {
                const flap = Math.sin(t * 2 * Math.PI * 9 + j * 1.3);
                const len = hind ? 38 : 40, wid = hind ? 10 : 7.5, bx = hind ? -4 : 6;
                const ang = sy * (hind ? 100 : 76) + sy * 8 * flap;
                return (
                  <g key={j} transform={`translate(${bx} 0) rotate(${ang})`} opacity={0.82 - 0.12 * Math.abs(flap)}>
                    <path d={`M 0 ${-wid * 0.4} C ${len * 0.3} ${-wid} ${len * 0.85} ${-wid * 0.8} ${len} ${-wid * 0.1} C ${len * 0.9} ${wid * 0.5} ${len * 0.3} ${wid * 0.7} 0 ${wid * 0.4} Z`}
                      fill="#EEF5F7" fillOpacity={0.38} stroke="#33424A" strokeWidth={1.1} />
                    <path d={`M 2 0 L ${len * 0.92} ${-wid * 0.15} M ${len * 0.3} ${-wid * 0.55} L ${len * 0.35} ${wid * 0.45} M ${len * 0.58} ${-wid * 0.6} L ${len * 0.6} ${wid * 0.4}`} stroke="#33424A" strokeWidth={0.6} opacity={0.55} />
                    <path d={`M ${len * 0.78} ${-wid * 0.62} l 6 0.4 l -0.5 2.6 l -6 -0.3 Z`} fill="#2A2018" />
                  </g>
                );
              })}
              {/* abdomen: ten short segments tapering to the tail, brightest red on top */}
              {Array.from({length: 9}).map((_, k) => (
                <ellipse key={k} cx={-10 - k * 6.2} cy={0} rx={4.2} ry={4.2 - k * 0.22} fill={k < 8 ? '#D23A22' : '#8E2414'} stroke="#3A120A" strokeWidth={1} />
              ))}
              <path d="M -10 -1.5 L -62 -1" stroke="#FF8A62" strokeWidth={1.2} opacity={0.7} strokeLinecap="round" />
              <path d="M -64 -2 l -7 -2 M -64 2 l -7 2" stroke="#3A120A" strokeWidth={1.4} strokeLinecap="round" />
              {/* thorax and head with the two big compound eyes */}
              <ellipse cx={4} cy={0} rx={10} ry={6.5} fill="#A0402A" stroke="#3A120A" strokeWidth={1.2} />
              <circle cx={16} cy={-4} r={5} fill="#B8503A" stroke="#3A120A" strokeWidth={1.1} />
              <circle cx={16} cy={4} r={5} fill="#B8503A" stroke="#3A120A" strokeWidth={1.1} />
              <circle cx={17.5} cy={-5.2} r={1.5} fill="#FFE6D6" opacity={0.85} />
            </g>
          </g>
          {!thumb && <Label x={540} y={430} text={`${Math.max(1, count)}`} size={190} color="#FFD93B" t={t} at={DROP[0]} />}
          {!thumb && <Label x={540} y={560} text="SMOOTH STONES" size={54} color="#FFFFFF" t={t} at={T.five} />}
          {/* hook 8: the re-cut's reference starts right of x 90, the left edge of the glass on the widest phones */}
          {!thumb && <Label x={recut ? 122 : 70} y={650} text="1 SAMUEL 17:40" size={40} color={GOLD_L} t={t} at={T.stones - 0.2} anchor="start" />}
        </svg>
      </AbsoluteFill>
    </Wrap>
  );
};
