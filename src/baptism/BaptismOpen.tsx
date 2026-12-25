/* THE OPENING of "baptism", 0 to 4.20 s (built FIRST). Beat sheet: docs/baptism/beats.md, B01.

   A · 0 - 2.20 s · "John baptizes sinners."  ·  HIS HANDS STOP.  At the water line. John, waist-deep and near the lens, pours the
     river out of his two cupped hands over the bowed head of a man in the water. At 0.9 s his eyes lift over the man to the
     line on the bank; his head follows and his whole body straightens and draws back from the pour; the water thins to drips. The
     next one in the line is Jesus, and He takes His first step toward the water: the cut lands inside that step.
     Three versions of the event were built and compared (prop `version`): 1 = side-on, everything whole · 2 = lower and closer,
     the hands and the falling water fill the near third · 3 = from the river side behind the bowed man, John three-quarter to us.
   B · 2.20 - 4.20 s · "Then Jesus gets in line,"  ·  closer on Jesus as He takes the last step down to the water's edge between
     John, seen from behind at the left edge, and the tax collector (fist shut on his bag) next in the line. */
import React from 'react';
import {LampRig} from '../engine/Lampstand';
import {frameExact} from '../engine/camera/CameraStd';
import type {Cam3} from '../engine/camera/Lens';
import {locoRig, planRoute, routeAt} from '../engine/motion/Locomotion';
import type {FaceParams} from '../characters/Person';
import type {V3} from '../engine/Stylized3DEnvironment';
import {INK, NStage, P3, c01, ease, mix, mixCam, scr} from '../nicholas/NicholasArt';
import {CUT} from './baptismTimes';
import {BOWED, CHILD, FARMER, FISHERMAN, JESUS, JOHN, John, POTTER, Soldier, TaxMan, WOMAN_OLD, WOMAN_YOUNG} from './BaptismCast';
import {HOURS, JordanRiver, Lift, RiverHour, Stir, Tear, Wade, groundH, presetAt} from './BaptismWorld';

export type PP = {x: number; y: number; scale: number};
export type OpenVersion = 1 | 2 | 3;
/** a spot on the bank: x, z (metres), standing on the ground */
export const on = (x: number, z: number): V3 => [x, groundH(x, z), z];
/** feet below the surface of someone standing in the river to the waist */
export const WAIST = -0.42;
/** lowers the upper lids by `a` (0..1): a person looking DOWN shows more lid; the pupils alone are not seen on a phone */
export const lids = (a: number) => (f: FaceParams): FaceParams => ({...f, lid: [Math.min(0.72, (f.lid[0] ?? 0) + a), f.lid[1] ?? 0, f.lid[2] ?? 0]});

/** the stage of every shot at the river: the place in one of its four lights, ONE light plan, the people */
export const RiverStage: React.FC<{t: number; cam: Cam3; seed: string; hour?: RiverHour; /** act 3: how far the opened light has reached, 0..1 */ lift?: number; people: P3[]; stirs?: Stir[]; flow?: 1 | -1; far?: boolean; tear?: Tear; pool?: [number, number, number, number]; close?: boolean; skip?: (x: number, d: number) => boolean; over?: React.ReactNode; top?: React.ReactNode}> =
  ({t, cam, seed, hour = 'grey', lift, people, stirs, flow, far, tear, pool, close, skip, over, top}) => (
    <Lift.Provider value={lift ?? 1}><NStage t={t} cam={{...cam, far: 420} as Cam3} seed={seed} preset={presetAt(hour, lift)} light={HOURS[hour].light} people={people} close={close} sky={false} over={over} top={top} dim={0.4}
      set={<JordanRiver t={t} hour={hour} lift={lift} stirs={stirs} flow={flow} far={far} tear={tear} pool={pool} skip={skip} />} /></Lift.Provider>
  );

/* ------------------------------------------------------------------------------------------------ the water from his hands */
const DROP = '#D6D6BE', DROP_D = '#8E9070', DROP_L = '#F1F2E4';
/** river water falling from (x0, y0) to (x1, y1). `flow(t)` 0..1 = how much leaves the hands at that moment; every part of the
    sheet shows what left the hands when IT left, so when the hands stop the sheet thins from the top and the last of it still
    falls. `s` = px per rig unit. */
const Pour: React.FC<{x0: number; y0: number; x1: number; y1: number; w: number; s: number; t: number; flow: (t: number) => number; from?: (t: number) => number}> = ({x0, y0, x1, y1, w, s, t, flow, from}) => {
  const ox = (te: number) => (from ? from(te) : x0);      // each part of the sheet falls from where the hands WERE when it left them
  const H = Math.max(10, y1 - y0), g = 9.81 * 400 * s, v0 = 0.55 * 400 * s, age = (d: number) => (-v0 + Math.sqrt(v0 * v0 + 2 * g * d)) / g, n = 16;
  const at = (u: number) => { const a = age(u * H), f = c01(flow(t - a)); return {a, f, x: mix(ox(t - a), x1, Math.pow(u, 0.8)), y: y0 + u * H}; };
  // five strands (one from each gap between the fingers) that wander, thicken and part, with a thin film between them
  const strands = [-0.9, -0.46, 0.02, 0.44, 0.88].map((k, j) => {
    const pts = Array.from({length: n + 1}).map((_, i) => { const u = i / n, q = at(u), f = q.f < 0.1 ? 0 : q.f, te = t - q.a; return {x: q.x + (w / 2) * k * (0.86 - 0.1 * u) + (Math.sin(te * 29 + k * 7) * 3.4 + Math.sin(te * 47 + k * 17) * 2) * s * (0.25 + u), y: q.y + (i === 0 ? Math.abs(k) * 5 * s : 0) + u * k * k * 16 * s, h: f <= 0 ? 0 : (6 + 4.4 * Math.sin(te * 23 + j * 2.1) + (j === 2 ? 4 : 0)) * s * Math.min(1, f * 1.25) * (i === 0 ? 0.55 : 1)}; }).filter((q) => q.h > 0.4);
    return pts;
  });
  const band = (p: {x: number; y: number; h: number}[], d = 0) => (p.length < 3 ? '' : `M ${p.map((q) => `${(q.x - q.h + d).toFixed(1)} ${q.y.toFixed(1)}`).join(' L ')} L ${[...p].reverse().map((q) => `${(q.x + q.h * (d ? 0.1 : 1) + d).toFixed(1)} ${q.y.toFixed(1)}`).join(' L ')} Z`);
  const film = strands[0].length > 2 && strands[4].length > 2 ? `M ${strands[0].map((q) => `${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join(' L ')} L ${[...strands[4]].reverse().map((q) => `${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join(' L ')} Z` : '';
  const drops = Array.from({length: 26}).map((_, i) => { const t0 = i * 0.085 + 0.02 * Math.sin(i * 7.1), a = t - t0; if (a < 0 || a > 0.6) return null; const f = flow(t0); if (f > 0.55 || f < 0.012) return null; const d = v0 * 0.2 * a + 0.5 * g * a * a; if (d > H) return null; return {x: mix(ox(t0), x1, Math.pow(d / H, 0.8)) + Math.sin(i * 12.9) * w * 0.13, y: y0 + d, r: (3.6 + 2 * Math.abs(Math.sin(i * 3.7))) * s}; });
  return (
    <g>
      {film && <path d={film} fill={DROP} opacity={0.5} />}
      {strands.map((p, j) => <g key={j}><path d={band(p)} fill={DROP} stroke={DROP_D} strokeWidth={3.4 * s} strokeLinejoin="round" /><path d={band(p, 1.6 * s)} fill={DROP_L} /></g>)}
      {drops.map((d, i) => d && <path key={i} d={`M ${d.x} ${d.y - d.r * 2.3} C ${d.x + d.r * 0.5} ${d.y - d.r}, ${d.x + d.r} ${d.y - d.r * 0.4}, ${d.x + d.r} ${d.y} A ${d.r} ${d.r} 0 1 1 ${d.x - d.r} ${d.y} C ${d.x - d.r} ${d.y - d.r * 0.4}, ${d.x - d.r * 0.5} ${d.y - d.r}, ${d.x} ${d.y - d.r * 2.3} Z`} fill={DROP_L} stroke={DROP_D} strokeWidth={2.6 * s} />)}
    </g>
  );
};

/* ------------------------------------------------------------------------------------------------ the bowed man */
/** THE BOWED MAN, seen from the side (the rig only bends from the front; a deep bow reads only from the side: the model is
    BowedFather in src/nicholas/NicholasBow.tsx, with his sizes: 400 units = 1 m, a head 264 x 300). He faces LEFT, deep in the river:
    origin = the water line under his neck. `flow` 0..1 = how much water is running over his head now; `drip` 0..1 after it stops. */
export const BowedMan: React.FC<{x: number; y: number; s: number; t: number; flow: number; bow?: number; look?: number; id?: string}> = ({x, y, s, t, flow, bow = 47, look = 0, id = 'bm'}) => {
  const L = BOWED, open = ease((look - 0.45) / 0.45), br = Math.sin(t * 1.9) * 2, C0: [number, number] = [-78, -100 - br * 0.6];
  // the water spreads over the crown as one thin sheet and runs down the hair in rills; a light slides down each rill
  const run = (d: string, w: number, o: number, k: number) => <g opacity={o * c01(flow * 1.4)}><path d={d} fill="none" stroke={DROP} strokeWidth={w} strokeLinecap="round" opacity={0.42} /><path d={d} fill="none" stroke={DROP_L} strokeWidth={w * 0.42} strokeLinecap="round" opacity={0.9} pathLength={100} strokeDasharray="34 9 18 39" strokeDashoffset={-((t * 210 + k * 23) % 100)} /></g>;
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(4)})`}>
      <defs><clipPath id={`${id}h`}><ellipse rx={132} ry={150} /></clipPath></defs>
      {/* the back, rounded, the wet tunic clinging */}
      <path d={`M -96 40 C -84 -6, -40 -42, 24 ${-74 + br} C 92 ${-108 + br}, 172 ${-92 + br}, 214 -40 C 236 -10, 244 24, 246 80 L -96 80 Z`} fill={L.robe} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M -92 60 C -60 14, -10 0, 52 4 C 120 8, 180 14, 240 34 L 244 80 L -96 80 Z" fill={L.robeShade} opacity={0.85} />
      <path d={`M 96 ${-92 + br} C 128 -62, 138 -20, 132 30 M 168 ${-82 + br} C 190 -52, 198 -14, 194 34 M 40 ${-72 + br} C 66 -44, 74 -10, 68 26`} fill="none" stroke={L.robeShade} strokeWidth={7} strokeLinecap="round" opacity={0.8} />
      {/* the near arm: the upper arm comes forward from the shoulder, the forearm folds up to the chest: both hands lie on his chest */}
      <path d="M 74 -48 C 62 -20, 58 12, 60 50" fill="none" stroke={L.robeShade} strokeWidth={9} strokeLinecap="round" opacity={0.9} />
      {/* the head */}
      <g transform={`translate(${C0[0]} ${C0[1]}) rotate(${-bow})`}>
        <path d="M 30 44 C 14 74, -36 106, -92 90 C -112 120, -104 168, -72 186 C -30 184, 18 138, 44 74 Z" fill={L.beard} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d="M -58 112 C -66 140, -66 160, -66 174 M -28 108 C -34 132, -34 146, -34 160 M 4 96 C 0 114, 0 124, 0 136" fill="none" stroke={L.beardLight} strokeWidth={5} strokeLinecap="round" opacity={0.7} />
        <ellipse rx={132} ry={150} fill={L.skin} />
        <g clipPath={`url(#${id}h)`}>
          <path d="M 60 150 C 20 120, 10 70, 30 30 L 140 30 L 140 160 Z" fill={L.skinShade} opacity={0.5} />
          <path d="M 24 -60 C 4 -36, -6 -4, -4 26 C -22 50, -48 62, -74 58 L -128 60 L -170 200 L 130 200 L 130 40 L 46 -20 Z" fill={L.beard} />
          <path d="M 30 66 C 32 92, 40 110, 50 124 M -14 74 C -18 102, -14 126, -6 144" fill="none" stroke={L.beardLight} strokeWidth={5} strokeLinecap="round" opacity={0.6} />
          {/* wet hair: one cap plastered to the skull, pointed locks stuck to the brow and the nape */}
          <path d="M -150 -40 L -124 -26 C -118 -44, -112 -52, -106 -58 C -102 -40, -96 -28, -86 -16 C -84 -40, -76 -56, -66 -66 C -58 -48, -50 -34, -38 -24 C -36 -46, -26 -60, -14 -68 C -8 -48, 4 -36, 18 -34 C 26 -14, 40 0, 62 6 C 64 40, 70 84, 96 124 L 170 130 L 160 -170 L -150 -170 Z" fill={L.hair} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <path d="M -96 -122 C -84 -96, -80 -76, -82 -52 M -52 -140 C -36 -108, -30 -84, -30 -58 M 0 -150 C 20 -112, 28 -76, 30 -44 M 52 -150 C 76 -100, 84 -50, 80 -2 M 98 -122 C 114 -72, 114 -14, 104 52" fill="none" stroke={L.hairLight} strokeWidth={6} strokeLinecap="round" opacity={0.85} />
          <path d="M -118 -84 C -84 -112, -36 -104, 8 -112 C 60 -116, 100 -84, 128 -40 L 150 -170 L -140 -170 Z" fill={DROP} opacity={0.5 * c01(flow * 1.5)} />
          {run('M 34 -150 C -20 -150, -74 -124, -108 -72 C -114 -62, -118 -52, -120 -40', 17, 0.95, 0)}{run('M 36 -146 C -6 -128, -34 -96, -42 -40', 13, 0.9, 3)}{run('M 44 -146 C 24 -110, 14 -84, 14 -40', 10, 0.8, 1)}{run('M 52 -146 C 62 -100, 68 -50, 70 0 C 74 50, 84 90, 100 126', 15, 0.9, 5)}{run('M 60 -140 C 92 -104, 108 -56, 110 0 C 112 40, 108 70, 106 100', 12, 0.85, 2)}
        </g>
        <path d="M -120.2 62 A 132 150 0 1 1 89.7 110" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
        <path d="M 24 -40 C 6 -26, -6 -4, -4 26 C -22 50, -48 62, -74 58" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        {/* `look` 0..1: his head turns to the bank, away from us: the ear comes forward and widens, the face slides to the edge */}
        <g transform={`translate(${(-34 * look).toFixed(1)} 0)`}>
        <ellipse cx={36} cy={20} rx={21 + 4 * look} ry={32} fill={L.skin} stroke={INK} strokeWidth={6.5} /><path d="M 32 4 C 46 10, 46 28, 34 36" fill="none" stroke={L.skinShade} strokeWidth={5} strokeLinecap="round" />
        </g>
        {/* his eyes shut, the brow drawn up at its inner end; as he lifts his head he blinks the water away and the eye opens */}
        <g transform={`translate(${(-20 * look).toFixed(1)} ${(-7 * open).toFixed(1)}) translate(-80 0) scale(${(1 - 0.32 * look).toFixed(3)} 1) translate(80 0)`}><path d="M -112 -14 C -94 -26, -70 -26, -48 -14" fill="none" stroke={INK} strokeWidth={12} strokeLinecap="round" /></g>
        <g transform={`translate(${(-20 * look).toFixed(1)} 0) translate(-86 0) scale(${(1 - 0.24 * look).toFixed(3)} 1) translate(86 0)`}>{open < 0.12 ? <path d="M -102 10 C -92 20, -74 21, -62 12" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" /> : <><ellipse cx={-86} cy={13} rx={12.5} ry={20 * open} fill="#1B1310" stroke={INK} strokeWidth={3} /><circle cx={-91} cy={13 - 8 * open} r={4.6 * open} fill="#fff" /><path d={`M -103 ${13 - 14 * open} C -94 ${13 - 26 * open}, -76 ${13 - 25 * open}, -68 ${13 - 12 * open}`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" /></>}</g>
        <path d="M -126 4 C -146 16, -160 38, -148 48 C -138 54, -126 50, -122 42" fill={L.skin} stroke={INK} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
        {/* the moustache hangs over the mouth and runs into the beard (a level one read as a pouting lip) */}
        <path d="M -139 53 C -120 44, -94 48, -76 62 C -66 78, -66 98, -76 118 C -86 100, -100 90, -116 90 C -126 90, -134 96, -140 104 C -148 88, -148 68, -139 53 Z" fill={L.beard} stroke={INK} strokeWidth={6} strokeLinejoin="round" /><path d="M -126 60 C -112 58, -96 64, -88 78" fill="none" stroke={L.beardLight} strokeWidth={5} strokeLinecap="round" opacity={0.7} />
      </g>
      {/* as the head comes up the water leaves the ends of his hair and beard in heavy drops */}
      {look > 0 && Array.from({length: 11}).map((_, i) => { const t0 = 1.06 + i * 0.105, a = t - t0; if (a < 0 || a > 0.42) return null; const X = [-196, -120, 66, 38, -160, 84, -90, -212, 52, -138, 20][i], Y = [-70, -10, -70, -40, -30, -96, 6, -96, -56, -16, -30][i], d = 60 * a + 0.5 * 3924 * 0.5 * a * a; return Y + d > 78 ? null : <ellipse key={`d${i}`} cx={X - 14 * a} cy={Y + d} rx={6} ry={11} fill={DROP_L} stroke={DROP_D} strokeWidth={2.4} />; })}
      {/* what runs off him into the river */}
      {[[-206, -92, 0], [-184, -66, 1], [-150, -30, 2], [40, -60, 3]].map(([dx, dy, i]) => { const fall = 80 - dy, k = ((t * (1.7 + i * 0.13) + i * 0.31) % 1), full = c01((flow - 0.25) * 2.2), y1 = dy + fall * Math.min(1, k * k * 1.6);
        return <g key={i}>{full > 0.02 && <path d={`M ${dx} ${dy} C ${dx - 5} ${dy + fall * 0.3}, ${dx + 2} ${dy + fall * 0.7}, ${dx - 3} ${dy + fall}`} fill="none" stroke={DROP} strokeWidth={[24, 13, 16, 12][i] * full} strokeLinecap="round" opacity={0.75} />}{full > 0.02 && <path d={`M ${dx - 3} ${dy + 6} L ${dx - 4} ${dy + fall}`} fill="none" stroke={DROP_L} strokeWidth={[8, 5, 6, 4][i] * full} strokeLinecap="round" strokeDasharray="40 12" strokeDashoffset={-((t * 700) % 520)} />}<ellipse cx={dx - 2} cy={y1} rx={4.4} ry={8} fill={DROP_L} stroke={DROP_D} strokeWidth={2} opacity={k < 0.9 ? 0.95 : 0} /></g>; })}
    </g>
  );
};

/* ------------------------------------------------------------------------------------------------ John, pouring */
/** when it happens (seconds) */
export const E = {look: 0.72, head: 0.79, stop: 0.76, still: 1.2, man: 1.0};
export const flowAt = (t: number) => (t < E.stop ? 0.86 + 0.14 * Math.sin(t * 9) : Math.max(0.05 * (1 - c01((t - 1.6) / 1.4)), 0.86 * (1 - ease((t - E.stop) / (E.still - E.stop)))));
type JohnP = {id: string; t: number; p: PP; wl: number; face: number; lean?: number; hour?: RiverHour; closeHands?: number};
/** HIS BODY TAKES PART: three frames of dip toward the bowed man, then he straightens and draws back from the pour as his head turns, passes
    his place by a little and settles. Degrees added to his lean (about the hips, at the water line) and px of rise per unit of scale. */
export const bodyAt = (t: number) => { const dip = ease((t - 0.62) / 0.15), back = ease((t - 0.755) / 0.42), set = ease((t - 1.15) / 0.5); return {deg: 2.4 * dip - 9.8 * back + 1 * set, up: -5 * dip + 25 * back - 3 * set, back}; };
/** the two cupped hands in the rig's own units: the outer one tips its water over its rim; at the stop both come level */
const cups = (t: number) => { const k = ease((t - E.stop) / (E.still - E.stop)), b = Math.sin(t * 2.3) * 2; const q = bodyAt(t).back; return {l: [88 + 12 * q, -444 + b - 6 * k + 40 * q] as [number, number], r: [170 + 14 * q, -452 + b - 10 * k + 44 * q] as [number, number], k}; };
export const pourFrom = (p: PP, t: number, lean: number) => { const c = cups(t), B = bodyAt(t), a = ((lean + B.deg) * Math.PI) / 180, px = c.r[0] + 44, py = c.r[1] + 14 + 220; return {x: p.x + (px * Math.cos(a) - py * Math.sin(a)) * p.scale, y: p.y - (220 + B.up) * p.scale + (px * Math.sin(a) + py * Math.cos(a)) * p.scale}; };
/** John's change of face, by hand and slowly (a holy figure): the lids open, the brows go up a little, the mouth stays closed. The
    acting engine's own cue is not used here: it dips the whole body for four frames first, and his hands left the water. */
const recognise = (lid: number, k: number) => (f: FaceParams): FaceParams => {
  const to = (a: number[], b: number[]) => a.map((v, i) => mix(v, b[i] ?? v, k));
  return lids(lid)({...f, bl: to(f.bl, [-13, -6, -11]), br: to(f.br, [-13, -6, -11]), m: to(f.m, [13, -6, 0, 0])});
};
const JohnPours: React.FC<JohnP> = ({id, t, p, wl, face, lean = 6, hour}) => {
  const B = bodyAt(t);
  const look = ease((t - E.look) / 0.18), head = ease((t - E.head) / 0.4), brow = ease((t - E.head) / 0.34), c = cups(t);
  const rig: React.ComponentProps<typeof John> = {...p, t, seed: 33, holy: true, blinks: false, shadow: false, feetHidden: true, autoPose: false, darts: false, weight: false, life: {blink: 0},
    acting: [[-1, 'solemn']], aim: [mix(0.35, 1, look), mix(0.75, -0.05, look)], pitch: mix(0.5, -0.06, head), turn: mix(face * 0.5, 0.8, head), tilt: mix(6, -2, head), facePost: recognise(mix(0.42, 0, look), brow),
    hands: {l: c.l, r: c.r}, elbows: {l: [2, -388], r: [106, -356]}, trueHand: {l: {kind: 'cup', point: mix(8, -6, c.k), palm: [-90, 40]}, r: {kind: 'cup', point: mix(12, -6, c.k), palm: [-90, 40]}}} as never;
  return (
    <Wade id={id} x={p.x} wl={wl} w={116 * p.scale} s={p.scale} t={t} hour={hour}>
      <g transform={`translate(0 ${(-B.up * p.scale).toFixed(2)}) rotate(${(lean + B.deg).toFixed(3)} ${p.x} ${p.y - 220 * p.scale})`}>
        <John {...rig} layer="body" /><John {...rig} layer="arms" />
      </g>
    </Wade>
  );
};

/* ------------------------------------------------------------------------------------------------ the line on the bank */
type LineSpot = {id: string; at: [number, number]; el: (p: PP, t: number) => React.ReactNode};
const still = {blinks: false, shadow: false, autoPose: false, darts: false} as const;
const down = (turn: number, pitch = 0.55) => ({turn, pitch, aim: [turn * 0.6, 0.7] as [number, number], facePost: lids(0.12), life: {blink: 0}});
export const LINE: LineSpot[] = [
  {id: 'taxc', at: [1.04, -4.1], el: (p, t) => <TaxMan {...p} t={t} seed={21} {...still} acting={[[-1, 'ashamed']]} {...down(-0.35)} />},
  {id: 'soldier', at: [-0.02, -4.7], el: (p, t) => <Soldier {...p} t={t} seed={22} {...still} acting={[[-1, 'sad', 0.7]]} {...down(0.3, 0.45)} />},
  {id: 'woman', at: [1.9, -5.9], el: (p, t) => <LampRig {...WOMAN_OLD} {...p} t={t} seed={23} {...still} acting={[[-1, 'sad', 0.8]]} {...down(-0.3)} />},
  {id: 'child', at: [1.42, -6.0], el: (p, t) => <LampRig {...CHILD} {...p} t={t} seed={24} {...still} acting={[[-1, 'curious', 0.6]]} turn={-0.35} aim={[-0.4, 0.2]} life={{blink: 0}} />},
  {id: 'farmer', at: [0.72, -6.9], el: (p, t) => <LampRig {...FARMER} {...p} t={t} seed={25} {...still} acting={[[-1, 'solemn']]} {...down(-0.25, 0.4)} />},
  {id: 'young', at: [2.55, -7.4], el: (p, t) => <LampRig {...WOMAN_YOUNG} {...p} t={t} seed={26} {...still} acting={[[-1, 'concern', 0.7]]} {...down(-0.4, 0.35)} />},
  {id: 'potter', at: [1.75, -8.6], el: (p, t) => <LampRig {...POTTER} {...p} t={t} seed={27} {...still} acting={[[-1, 'solemn']]} {...down(-0.3, 0.3)} />},
  {id: 'fisher', at: [0.35, -9.2], el: (p, t) => <LampRig {...FISHERMAN} {...p} t={t} seed={28} {...still} acting={[[-1, 'solemn']]} {...down(0.2, 0.3)} />},
];
export const line = (t: number, keep?: string[], move: Record<string, [number, number]> = {}): P3[] =>
  LINE.filter((q) => !keep || keep.includes(q.id)).map((q) => { const a = move[q.id] ?? q.at; return {id: q.id, pos: on(a[0], a[1]), draw: (p: PP) => q.el(p, t)}; });
/** Jesus in the line: upright, calm, His eyes on the water, His open hands at His sides */
export const jesusInLine = (t: number, at: [number, number], extra: object = {}): P3 => ({id: 'jesus', pos: on(at[0], at[1]),
  draw: (p: PP) => <LampRig {...p} look={JESUS} t={t} seed={61} holy blinks={false} shadow={false} autoPose={false} darts={false} weight={false} life={{blink: 0}} acting={[[-1, 'peaceful']]} turn={-0.3} pitch={0.16} aim={[-0.45, 0.6]} facePost={lids(0.05)}
    hands={{l: [-106, -220], r: [105, -216]}} trueHand={{l: {kind: 'relaxed', roll: 30}, r: {kind: 'relaxed', roll: 30}}} {...extra} />});

/* ------------------------------------------------------------------------------------------------ the walk */
/** HIS WALK to the water's edge is ONE planned walk over both pictures: the weight shift and the first step belong to picture A, the cut at
    CUT.b lands inside that step, picture B carries it on to the edge. In depth, toward the river; the footprints are laid first. */
const JB1: [number, number] = [0.3, -2.02], DIR: [number, number] = [-0.162, 0.987], STEP_LEN = 340;
const ROUTE = planRoute({t0: 1.24, x0: 0, legs: [{to: STEP_LEN, holy: true} as never], seed: 4});
const LINE_UP = (from: [number, number], u: number): [number, number] => [from[0] + (DIR[0] * u) / 400, from[1] + (DIR[1] * u) / 400];
const JB0 = LINE_UP(JB1, -STEP_LEN);
/** Jesus walking, standing at `from` when the walk begins; `extra` = where His head and eyes are */
const jesusWalks = (t: number, cam: Cam3, from: [number, number], extra: object): P3 => {
  const f = routeAt(ROUTE, t), place = (u: number, up = 0) => { const a = LINE_UP(from, u), q = scr(cam, on(a[0], a[1])); return {x: q.x, y: q.y - up * (q.ppm / 400), scale: q.ppm / 400}; };
  const lr = locoRig(f, {place, centerX: 540}) as {life?: object};
  return {id: 'jesus', pos: on(...LINE_UP(from, f.x)), draw: () => <LampRig {...lr} look={JESUS} t={t} seed={61} holy blinks={false} shadow={false} autoPose={false} darts={false} weight={false} life={{...lr.life, blink: 0}} trueHand={{l: {kind: 'relaxed', roll: 30}, r: {kind: 'relaxed', roll: 30}}} acting={[[-1, 'peaceful']]} {...extra} />};
};

/* ------------------------------------------------------------------------------------------------ picture A */
type VSpec = {john: [number, number]; jx: number; jy: number; H: number; elev: number; yaw: number; fov: number; man: [number, number]; manK: number; jesus: [number, number]; face: number; lean: number; drop?: string[]; move?: Record<string, [number, number]>};
export const VERSIONS: Record<OpenVersion, VSpec> = {
  1: {john: [-0.62, 0], jx: 270, jy: 1490, H: 3.25, elev: -4.6, yaw: 0, fov: 36, man: [0.21, 0.12], manK: 0.8, jesus: [0.78, -3.7], face: 0.5, lean: 7, drop: ['soldier', 'fisher', 'taxc', 'child', 'young', 'woman', 'farmer', 'potter'], move: {taxc: [0.38, -7.6]}},
  2: {john: [-0.62, 0], jx: 110, jy: 1535, H: 2.88, elev: -8, yaw: 0, fov: 36, man: [0.21, 0.12], manK: 0.8, jesus: [0.95, -3.9], face: 0.5, lean: 7, drop: ['soldier', 'fisher'], move: {taxc: [1.8, -5.0], woman: [2.6, -6.4], child: [2.2, -6.4], farmer: [1.9, -7.4]}},
  3: {john: [0.2, 0], jx: 290, jy: 1440, H: 3.2, elev: -3.6, yaw: 15, fov: 36, man: [1.05, 0.5], manK: 0.8, jesus: [0.74, -3.2], face: 0.4, lean: 5, drop: ['soldier', 'child'], move: {taxc: [1.12, -4.6], woman: [0.55, -6.6], farmer: [0.05, -7.2]}},
};
export const camA = (t: number, v: OpenVersion): Cam3 => {
  const q = VERSIONS[v], base = (yaw: number, H: number) => frameExact(0, [q.john[0], 0, q.john[1]], H, q.jy, yaw, q.elev, q.fov, q.jx) as Cam3;
  return mixCam(base(q.yaw, q.H), base(q.yaw - 1.8, q.H * 0.97), t / CUT.b);                       // a slow truck, so no frame is still
};
export const PictureA: React.FC<{t: number; version?: OpenVersion}> = ({t, version = 1}) => {
  const q = VERSIONS[version], cam = camA(t, version), J: V3 = [q.john[0], WAIST, q.john[1]], M: V3 = [q.man[0], 0, q.man[1]], jw = scr(cam, [J[0], 0, J[2]]).y, m = scr(cam, M), ms = (m.ppm / 400) * q.manK, jf = scr(cam, J), jp: PP = {x: jf.x, y: jf.y, scale: jf.ppm / 400};
  const from = pourFrom(jp, t, q.lean), headTop = {x: m.x - 74 * ms, y: m.y - 232 * ms};
  const people: P3[] = [
    ...line(t, LINE.map((z) => z.id).filter((z) => !q.drop?.includes(z)), q.move), ...(version === 1 ? [{id: 'taxc', pos: on(...(q.move!.taxc)), draw: (p: PP) => {
      // he had been watching Jesus; when the pouring stops he drops his eyes, then turns his head down and away (O2, O3)
      const a = ease((t - 1.05) / 0.2), b = ease((t - 1.12) / 0.6);
      return <TaxMan {...p} t={t} seed={21} {...still} acting={[[-1, 'ashamed']]} life={{blink: 0}} turn={mix(0.45, -0.75, b)} pitch={mix(0.12, 0.62, b)} tilt={mix(2, -6, b)} aim={[mix(0.7, -0.7, b), mix(0.1, 0.8, a)]} facePost={lids(mix(0, 0.16, a))} />; }}] : []), version === 1 ? jesusWalks(t, cam, q.jesus, {turn: -0.42, pitch: 0.3, aim: [-0.5, 0.65], facePost: lids(0.05)}) : jesusInLine(t, q.jesus),
    {id: 'john', pos: J, noShadow: true, draw: (p) => <JohnPours id="aj" t={t} p={p} wl={jw} face={q.face} lean={q.lean} />},
    {id: 'bowed', pos: M, noShadow: true, draw: () => <Wade id="am" x={m.x + 70 * ms} wl={m.y} w={178 * ms} s={ms} t={t + 0.4}><BowedMan x={m.x} y={m.y} s={ms} t={t} flow={flowAt(t - 0.17)} bow={47 - 40 * ease((t - E.man) / 0.95)} look={ease((t - E.man - 0.12) / 0.9)} /></Wade>},
    {id: 'pour', pos: [M[0], 0, M[2] + 0.06], raw: true, draw: () => <Pour x0={from.x} y0={from.y} x1={headTop.x} y1={headTop.y} w={112 * jp.scale} s={jp.scale} t={t} flow={flowAt} from={(te) => pourFrom(jp, te, q.lean).x} />},
  ];
  return <RiverStage t={t} cam={cam} seed="ba" people={people} stirs={[{x: J[0], z: J[2], k: 0.9}, {x: M[0] + 0.12, z: M[2], k: 1}]} />;
};

/* ------------------------------------------------------------------------------------------------ picture B */
const B0 = CUT.b;
export const camB = (t: number): Cam3 => {
  const at = (H: number, x: number): Cam3 => frameExact(0, [JB1[0], groundH(...JB1) + 1.5, JB1[1]], H, 870, -9, -1.5, 32, x) as Cam3;
  return mixCam(at(3.75, 588), at(3.52, 590), c01((t - B0) / 2.0));                                   // a slow creep toward Him
};
export const PictureB: React.FC<{t: number}> = ({t}) => {
  const cam = camB(t);
  // JOHN FROM BEHIND, near the lens at the left edge: the rough near-black hair and the bare shoulder of the man we just watched
  const js: V3 = [-0.72, WAIST, -0.8], jw = scr(cam, [js[0], 0, js[2]]).y;
  const people: P3[] = [
    ...line(t, ['taxc', 'soldier'], {taxc: [2.4, -7.8], soldier: [-0.17, -6.6]}),
    jesusWalks(t, cam, JB0, {turn: -0.5, pitch: 0.46, tilt: -2, aim: [-0.5, 0.8], facePost: lids(0.03)}),
    {id: 'john', pos: js, noShadow: true, draw: (p) => <Wade id="bbj" x={p.x} wl={jw} w={116 * p.scale} s={p.scale} t={t}>
      <John {...p} back t={t} seed={33} holy {...still} weight={false} life={{blink: 0}} feetHidden turn={0.34} tilt={2} pitch={0.04} acting={[[-1, 'solemn']]}
        hands={{l: [-112, -224], r: [112, -222]}} trueHand={{l: {kind: 'relaxed', roll: 30}, r: {kind: 'relaxed', roll: 30}}} /></Wade>},
  ];
  return <RiverStage t={t} cam={cam} seed="bb" people={people} stirs={[{x: js[0], z: js[2], k: 0.9}]} />;
};
