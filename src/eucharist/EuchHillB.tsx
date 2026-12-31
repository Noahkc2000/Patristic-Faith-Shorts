/* S03 of the eucharist video (frames 120 to 241): the hillside the day before, five thousand people and five loaves.
   THE ONE SPECTACLE of the video. The picture follows the order of the words: the thousands first (the widest view, nearly at
   rest on "five thousand"), then ONE move down and in along the grass path between the groups, at rest before "five loaves"
   on a boy who holds a basket with five barley loaves and two fish. Nothing else moves the camera.
   Mark 6:35-40, Matthew 14:21, John 6:4-10. Christ and the Twelve are not drawn. Parts: EuchHillParts.tsx. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Over, Wrap} from '../joseph/JosephScenes';
import {LampRig, LampstandStyle, lampLook, type LampRigProps} from '../engine/Lampstand';
import {castPerson, castRig2027, type CastSpec} from '../characters/Casting';
import type {Look} from '../characters/Person';
import {PROPORTIONS, figureFit} from '../characters/Proportions';
import {Stylized3DEnvironment} from '../engine/Stylized3DEnvironment';
import {PAINTED_PRESETS, PaintedPreset, PaintedWorld, paintedRig} from '../engine/PaintedLight';
import {at3, lightPlan3} from '../engine/light/LightPlan3';
import {Lit} from '../engine/light/LightKit';
import {inReach, rigProps, type HandPlan} from '../engine/hands/TwoHands';
import {Label, WORD_COL} from '../engine/words/WordsKit';
import type {V3} from '../engine/camera/Lens';
import {S, at} from './euchTimes';
import {BreadPiece, type Pt, ease} from './EuchWorldC';
import {ArmsOver, Basket, CROWD, HillLake, HillLand, HillSeat, type SeatPose, TREES, TUFTS, cl, hillCam, hillY, mix, spot, spriteHtml, sstep, treeHtml, tuftHtml} from './EuchHillParts';

/* (the word list had "five thousand" as ONE word; the lead split it into two words in src/data/eucharist_words.json, 16:05) */
const T_5000 = at('five thousand', 5), T_LOAVES = at('five loaves', 6.5);
/** seconds without captions in this shot (big words on screen say the same) */
export const QUIET_HILL: [number, number][] = [[T_5000 - 0.15, S.S04]];

/* ------------------------------------------------------------------ the people */
type Body = ReturnType<typeof castRig2027>;
type RP = Omit<LampRigProps, 'look'>;
const judea = (spec: Omit<CastSpec, 'era' | 'people'>, over: Partial<Look> = {}): Body => {
  const r = castRig2027(castPerson({era: 'herodianJudea', people: 'israelite', ...spec})), hairStyle = r.look.hairStyle === 'long' ? 'bob' : r.look.hairStyle;
  return {...r, look: lampLook({...r.look, hairStyle, feet: '#6A4A2E', gammadia: undefined, ...over, face: {...r.look.face, ...(over.face ?? {})}} as Look)};
};
const Rig: React.FC<{b: Body} & RP> = ({b, ...p}) => <LampRig {...({...b, ...p} as LampRigProps)} look={b.look} />;
const BOY = judea({sex: 'm', age: 10, cls: 'common', seed: 6701}, {robe: '#B4573A', robeShade: '#8A3E28', sleeveColor: '#B4573A', head: 'none'});

type Job = 'lap' | 'eat' | 'give' | 'take' | 'knees' | 'lean' | 'none';
type Near = {id: string; x: number; z: number; pose: SeatPose; dir: 1 | -1; turned: number; job: Job; b: Body; veil: boolean; kid: number; seed: number; look?: number; /** seconds: when this pair's bread changes hands */ tp?: number};
const near = (n: number, x: number, z: number, pose: SeatPose, dir: 1 | -1, turned: number, job: Job, spec: Omit<CastSpec, 'era' | 'people' | 'seed'>, look = 0, tp?: number, over: Partial<Look> = {}): Near =>
  ({id: `hn${n}`, veil: spec.sex === 'f', x, z, pose, dir, turned, job, b: judea({...spec, seed: 6700 + n}, over), kid: spec.age < 16 ? (spec.age < 9 ? 0.66 : 0.76) : 1, seed: 700 + n, look, tp});
const PAIR = 0.82;
/** the drawn people: along both sides of the path, and round the boy */
const NEAR: Near[] = [
  // left of the path, near to far
  near(2, -1.75, 9.5, 'back', 1, 168, 'none', {sex: 'm', age: 44, cls: 'common', role: 'farmer'}, 0, undefined, {robe: '#A48A62', robeShade: '#836C4A', sleeveColor: '#A48A62'}),
  near(3, -2.75, 9.0, 'side', 1, 84, 'none', {sex: 'f', age: 33, cls: 'common'}, 0, undefined, {robe: '#9A5A44', robeShade: '#784434', sleeveColor: '#9A5A44'}),
  near(4, -2.55, 6.9, 'cross', 1, 0, 'give', {sex: 'm', age: 52, cls: 'common', role: 'fisherman'}, 0.7, 4.75),
  near(5, -2.55 + PAIR, 6.9, 'cross', 1, 0, 'take', {sex: 'f', age: 27, cls: 'poor'}, -0.7, 4.75, {robe: '#A9704A', robeShade: '#865638', sleeveColor: '#A9704A'}),
  near(6, -1.6, 4.5, 'knees', 1, 0, 'knees', {sex: 'm', age: 22, cls: 'poor', role: 'fisherman'}, 0.5, undefined, {robe: '#B79E70', robeShade: '#947E56', sleeveColor: '#B79E70'}),
  near(7, -2.65, 4.3, 'lean', 1, 0, 'lean', {sex: 'm', age: 38, cls: 'common', role: 'craftsman'}, 0.6, undefined, {robe: '#5F6F86', robeShade: '#48566A', sleeveColor: '#5F6F86'}),
  // right of the path
  near(8, 1.65, 8.4, 'cross', 1, 0, 'eat', {sex: 'f', age: 60, cls: 'common', role: 'widow'}, 0.5, undefined, {robe: '#6B7A55', robeShade: '#525F40', sleeveColor: '#6B7A55'}),
  near(9, 2.45, 8.7, 'cross', 1, 0, 'lap', {sex: 'm', age: 7, cls: 'common'}, -0.6, undefined, {robe: '#C2A566', robeShade: '#9C834E', sleeveColor: '#C2A566'}),
  near(10, 3.2, 8.2, 'side', -1, -84, 'none', {sex: 'm', age: 31, cls: 'common', role: 'shepherd'}, 0, undefined, {robe: '#8A6444', robeShade: '#6A4C32', sleeveColor: '#8A6444'}),
  near(11, 1.7, 5.9, 'cross', 1, 0, 'give', {sex: 'm', age: 29, cls: 'common', role: 'farmer'}, 0.7, 5.35),
  near(12, 1.7 + PAIR, 5.9, 'cross', 1, 0, 'take', {sex: 'm', age: 63, cls: 'common', role: 'any'}, -0.7, 5.35, {robe: '#B08E5C', robeShade: '#8C7046', sleeveColor: '#B08E5C'}),
  near(13, 1.75, 3.3, 'back', -1, -166, 'none', {sex: 'f', age: 40, cls: 'common'}, 0, undefined, {robe: '#A65E46', robeShade: '#824834', sleeveColor: '#A65E46'}),
  near(14, 2.7, 3.6, 'lean', -1, 0, 'lean', {sex: 'm', age: 47, cls: 'wealthy', role: 'merchant'}, -0.6),
  // behind the boy: these are seen when the camera is at rest on him
  near(15, -0.97, -3.0, 'cross', 1, 0, 'lap', {sex: 'f', age: 36, cls: 'common'}, 0.7),
  near(16, 0.8, -3.2, 'cross', 1, 0, 'eat', {sex: 'm', age: 34, cls: 'common', role: 'craftsman'}, -0.7, undefined, {robe: '#C9B68E', robeShade: '#A5946E', sleeveColor: '#C9B68E'}),
  near(17, -1.95, -5.2, 'cross', 1, 0, 'lap', {sex: 'm', age: 57, cls: 'common', role: 'farmer'}, 0.2, undefined, {robe: '#75804F', robeShade: '#5A633B', sleeveColor: '#75804F'}),
  near(18, -2.5, -3.6, 'cross', 1, 0, 'lap', {sex: 'm', age: 25, cls: 'common', role: 'traveller'}, 0.6, undefined, {robe: '#D6CAAC', robeShade: '#B2A688', sleeveColor: '#D6CAAC'}),
  near(19, 2.0, -5.2, 'cross', 1, 0, 'lap', {sex: 'f', age: 24, cls: 'common'}, -0.3, undefined, {robe: '#5E7390', robeShade: '#485A72', sleeveColor: '#5E7390'}),
  near(20, 2.2, -3.7, 'cross', 1, 0, 'lap', {sex: 'm', age: 41, cls: 'poor', role: 'fisherman'}, -0.6, undefined, {robe: '#8C5A3E', robeShade: '#6C442E', sleeveColor: '#8C5A3E'}),
];
const LAP = {l: [-50, -262] as Pt, r: [46, -258] as Pt};
/** the ways a pair of hands rests in a lap (never two alike side by side): clasped, one on each knee, one on a knee and one open */
const LAPS = {
  clasp: {hands: {l: [-26, -262], r: [30, -270]}, trueHand: {l: {kind: 'rest', point: 20}, r: {kind: 'rest', point: 165}}},
  knees: {hands: {l: [-92, -256], r: [80, -262]}, trueHand: {l: {kind: 'rest', point: 102}, r: {kind: 'rest', point: 92}}},
  mixed: {hands: {l: [-86, -260], r: [34, -262]}, trueHand: {l: {kind: 'rest', point: 95}, r: {kind: 'cup', palm: [-90, 45]}}},
  apart: {hands: {l: [-52, -262], r: [38, -256]}, trueHand: {l: {kind: 'rest'}, r: {kind: 'rest', point: 150}}},
};
const LAP_OF: Record<string, keyof typeof LAPS> = {hn9: 'mixed', hn15: 'knees', hn17: 'clasp', hn18: 'apart', hn19: 'knees'};
const lapOf = (p: Near) => LAPS[LAP_OF[p.id] ?? 'knees'];
/** what a near person's hands do at time t (rig units; the seat is 212 units lower). Bread is held over the middle of the lap and
 *  passed in a low curve: there the forearm is 66 to 92 units long. At the waist beside the elbow, or raised to the chest, the
 *  sleeve folds up on itself (looked at, 2026-12-30). */
const BREAD_HAND = {kind: 'ball', gripD: 38, palm: [-90, 38]} as Record<string, unknown>;
/** passing: the bread lies on the open palm (with the ball grip a fingertip of the stretched arm pointed at the camera and read as a blob) */
const PASS_HAND = {kind: 'platform', palm: [-90, 42]} as Record<string, unknown>;
const loafIn = (k: number) => <g transform="translate(0 -4)"><BreadPiece s={k} /></g>;
const KNEE = {l: [-90, -258] as Pt, r: [80, -262] as Pt}, KNEE_L = {kind: 'rest', point: 100}, KNEE_R = {kind: 'rest', point: 92};
const handsOf = (p: Near, t: number): Partial<RP> => {
  const w = Math.sin(t * 1.3 + p.seed) * 1.6;
  if (p.job === 'none') return {};
  if (p.job === 'knees') return {hands: {l: [-90, -262 + w * 0.3], r: [80, -266 + w * 0.3]}, trueHand: {l: {kind: 'rest', point: 100}, r: {kind: 'rest', point: 90}}} as unknown as Partial<RP>;
  if (p.job === 'lean') { const k = p.dir; return {hands: k > 0 ? {l: [-158, -238], r: [58, -268 + w]} : {l: [-58, -268 + w], r: [158, -238]}, trueHand: {l: {kind: 'rest'}, r: {kind: 'rest'}}} as unknown as Partial<RP>; }
  if (p.job === 'eat') { const u = 0.5 - 0.5 * Math.cos(t * 1.5 + p.seed); return {hands: {l: KNEE.l, r: [14, -292 - 8 * u]}, trueHand: {l: KNEE_L, r: BREAD_HAND}, hold: {r: loafIn(1.5)}} as unknown as Partial<RP>; }
  if (p.job === 'give' || p.job === 'take') {
    const tp = p.tp ?? 5, give = p.job === 'give', sd = give ? 1 : -1, go = ease((t - tp + 0.55) / 0.5) * (1 - ease((t - tp - 0.12) / 0.6)), has = give ? t < tp : t >= tp;
    const H: Pt = [sd * mix(give ? 14 : 18, give ? 152 : 148, go), mix(give ? -294 : -290, give ? -258 : -254, go) + 34 * Math.sin(Math.PI * go) + w * 0.5], bread = loafIn(1.5);
    return {hands: give ? {l: KNEE.l, r: H} : {l: H, r: KNEE.r}, trueHand: give ? {l: KNEE_L, r: go < 0.4 ? BREAD_HAND : PASS_HAND} : {l: has && go < 0.4 ? BREAD_HAND : PASS_HAND, r: KNEE_R}, ...(has ? {hold: give ? {r: bread} : {l: bread}} : {})} as unknown as Partial<RP>;
  }
  return lapOf(p) as unknown as Partial<RP>;
};
const NearPerson: React.FC<{p: Near; x: number; y: number; scale: number; t: number; over?: Partial<RP>}> = ({p, x, y, scale, t, over}) => {
  const solid = Math.abs(p.turned) > 40, glance = Math.sin(t * 0.8 + p.seed) * 0.12;
  const own = {t, seed: p.seed, alive: 'breath', expression: 'peaceful', feetHidden: true, ...(solid ? {turned: p.turned} : {turn: (p.look ?? 0) * 0.55 + glance * 0.5, lookX: (p.look ?? 0) * 0.8, pitch: 0.12, tilt: Math.sin(t * 0.9 + p.seed * 1.7) * 1.4}), ...(over ?? handsOf(p, t))} as unknown as RP;
  return <HillSeat id={p.id} x={x} y={y} scale={scale} robe={p.b.look.robe} shade={p.b.look.robeShade ?? p.b.look.robe} feet={p.b.look.feet} pose={p.pose} dir={p.dir} kid={p.kid} drop={212 * p.kid} veil={p.veil}
    rig={(rx, ry, rs, layer) => <Rig b={p.b} x={rx} y={ry} scale={rs} {...own} {...(layer ? {layer} : {})} />} />;
};

/* ------------------------------------------------------------------ the boy */
type Hold = {cy: number; R: number; h: Pt; point: number; deep?: number};
/** The boy's two hands come round the sides of the basket and carry it: the fingers under and along its near wall, the thumbs up
 *  at the rim. The basket sits high enough that no arm covers a loaf. The two hands are not mirror copies. */
const HOLD: Hold = {cy: -320, R: 92, h: [78, -266], point: 30, deep: 0.52};
const basketPlan = (dy: number, o: Hold = HOLD): HandPlan => {
  const notes: string[] = [], l = inReach([-o.h[0], o.h[1] + dy], -1, notes, 'l'), r = inReach([o.h[0] - 3, o.h[1] + 3 + dy], 1, notes, 'r');
  return {hands: {l, r}, trueHand: {l: {kind: 'rest', point: o.point}, r: {kind: 'rest', point: 180 - o.point + 8}}, obj: {c: [0, o.cy + dy]}, contacts: [], notes} as unknown as HandPlan;
};
const Boy: React.FC<{x: number; y: number; scale: number; t: number; o?: Hold}> = ({x, y, scale, t, o = HOLD}) => {
  const dy = Math.sin(t * 1.9) * 1.2, plan = basketPlan(dy, o), up = ease((t - T_LOAVES + 0.1) / 0.5);
  const own = {...(rigProps(plan) as Partial<RP>), t, seed: 701, alive: 'breath', expression: 'peaceful', pitch: mix(0.34, 0.08, up), lookY: mix(0.8, 0, up)} as unknown as RP;
  const basket = <g transform={`translate(0 ${o.cy + dy})`}><Basket R={o.R} deep={o.deep} /></g>;
  const u = scale * figureFit({age: 10, heightK: (BOY as {heightK?: number}).heightK});
  return <g><Rig b={BOY} x={x} y={y} scale={scale} {...own} /><g transform={`translate(${x} ${y}) scale(${u})`}>{basket}</g><ArmsOver id="boy" x={x} y={y} u={u}><Rig b={BOY} x={x} y={y} scale={scale} {...own} layer="arms" feetHidden /></ArmsOver></g>;
};

/* ------------------------------------------------------------------ light, air, sky */
const KEY: V3 = [0.72, 0.42, 0.5];
const HILL: PaintedPreset = {...PAINTED_PRESETS.golden, keyDir: KEY, keyColor: '#FFD493', litTint: [1.2, 1.06, 0.74], shadowTint: [0.74, 0.86, 1.02], shadowVal: 0.56, termAmt: 0.25,
  fog: ['#C9CB92', '#D6D2A2', '#E6DDB4'], fogNear: 40, fogFar: 330, fogAmt: 0.5, clouds: 0.2, bg: '#EAD9A8'};
const PL = paintedRig(HILL);
const Sky: React.FC<{hz: number; t: number; f: number}> = ({hz, t, f}) => {
  const k = f / 1844;
  return (
    <g>
      <defs><linearGradient id="hlSky" x1="0" y1={hz - 900 * k} x2="0" y2={hz} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#74B4E2" /><stop offset="0.62" stopColor="#D3E2D0" /><stop offset="1" stopColor="#FFDD94" /></linearGradient></defs>
      <rect x={0} y={0} width={1080} height={1920} fill="url(#hlSky)" />
      {[[150, 210, 210], [560, 150, 260], [930, 240, 190], [380, 330, 150]].map(([x, y, w], i) => <g key={i} transform={`translate(${x + t * 3} ${hz - y * k})`}><path d={`M ${-w} 12 Q ${-w * 0.9} -10 ${-w * 0.55} -10 Q ${-w * 0.4} -40 ${-w * 0.05} -32 Q ${w * 0.2} -54 ${w * 0.45} -22 Q ${w * 0.9} -22 ${w} 12 Z`} fill="#FFF6E0" opacity={0.85} /><path d={`M ${-w} 12 Q ${-w * 0.4} 0 0 2 Q ${w * 0.6} 0 ${w} 12 Z`} fill="#D9C9B0" opacity={0.6} /></g>)}
      {/* the hills on the far side of the lake: long, even, flat-topped */}
      <path d={`M -10 ${hz + 24} L -10 ${hz - 44 * k} Q 140 ${hz - 60 * k} 300 ${hz - 52 * k} Q 420 ${hz - 70 * k} 560 ${hz - 66 * k} Q 700 ${hz - 74 * k} 800 ${hz - 52 * k} Q 950 ${hz - 62 * k} 1090 ${hz - 46 * k} L 1090 ${hz + 24} Z`} fill="#B4B79A" />
      <path d={`M -10 ${hz + 24} L -10 ${hz - 14 * k} Q 260 ${hz - 34 * k} 520 ${hz - 18 * k} Q 760 ${hz - 40 * k} 1090 ${hz - 16 * k} L 1090 ${hz + 24} Z`} fill="#A2A987" />
    </g>
  );
};

/* ------------------------------------------------------------------ the camera: one move */
const LOOK: V3 = [0, hillY(0, 0) + 0.78, 0];
const T0 = T_5000 + 0.04, T1 = T_LOAVES - 0.06;
export const hillView = (t: number) => {
  const u = cl((t - S.S03) / (T0 - S.S03)), drift = 1 - Math.pow(1 - u, 1.8), m = sstep((t - T0) / (T1 - T0));
  const ppm = Math.exp(mix(mix(Math.log(70), Math.log(75), drift), Math.log(700), m)), f = mix(1844, 2500, m);
  return {f, m, cam: hillCam(LOOK, f, f / ppm, mix(-9, 2, m), mix(26, 9, m), 540, mix(1130, 892, m))};
};

type Item = {d: number; html?: string; el?: React.ReactNode};
export const EuchHillB: React.FC<{t: number}> = ({t}) => {
  const {cam, f, m} = hillView(t), plan = lightPlan3({cam, key: KEY, kind: 'sun', t});
  const pitch = Math.atan2(cam.pos[1] - cam.target[1], Math.hypot(cam.target[0] - cam.pos[0], cam.target[2] - cam.pos[2])), hz = 960 - f * Math.tan(pitch);
  const items: Item[] = [];
  const seen = (q: {x: number; y: number; k: number; d: number}, half: number, tall: number) => q.d > 1.5 && q.x > -half * q.k && q.x < 1080 + half * q.k && q.y > 0 && q.y - tall * q.k < 1920;
  for (const p of CROWD) { const q = spot(cam, f, p.x, p.z); if (seen(q, 0.9, 1.3)) items.push({d: q.d, html: spriteHtml(p, q.x, q.y, q.k, q.d, t)}); }
  for (const g of TUFTS) { const q = spot(cam, f, g.x, g.z); if (q.k > 40 && seen(q, 0.3, 0.4)) items.push({d: q.d, html: tuftHtml(g, q.x, q.y, q.k, q.d, t)}); }
  for (const g of TREES) { const q = spot(cam, f, g.x, g.z); if (seen(q, 3, 6)) items.push({d: q.d, html: treeHtml(g, q.x, q.y, q.k, q.d, t)}); }
  for (const p of NEAR) { const q = spot(cam, f, p.x, p.z); if (seen(q, 0.8, 1.3)) items.push({d: q.d, el: <Lit key={p.id} plan={plan} at={at3(cam, [p.x, hillY(p.x, p.z), p.z], 1.2)} shadow={false} dim={0.3} edge={2}><NearPerson p={p} x={q.x} y={q.y} scale={q.k / 400} t={t} /></Lit>}); }
  const b = spot(cam, f, 0, 0);
  items.push({d: b.d, el: <g key="boy"><ellipse cx={b.x - 0.16 * b.k} cy={b.y + 0.02 * b.k} rx={0.42 * b.k} ry={0.07 * b.k} fill="#1E2A10" opacity={0.4} /><Lit plan={plan} at={at3(cam, [0, hillY(0, 0), 0], 1.35)} shadow={false} dim={0.3} edge={2}><Boy x={b.x} y={b.y} scale={b.k / 400} t={t} /></Lit></g>});
  items.sort((p, q) => q.d - p.d);
  // far to near; neighbouring far shapes are written as one string. When the camera is at rest the far hill is a little soft.
  const soft = m > 0.5 ? (m - 0.5) * 5 : 0, groups: {far: boolean; nodes: React.ReactNode[]}[] = [];
  let run = '';
  const flush = (i: number) => { if (run) { groups[groups.length - 1].nodes.push(<g key={`r${i}`} dangerouslySetInnerHTML={{__html: run}} />); run = ''; } };
  items.forEach((it, i) => {
    const far = it.d > b.d + 5.4;
    if (!groups.length || groups[groups.length - 1].far !== far) { if (groups.length) flush(i); groups.push({far, nodes: []}); }
    if (it.html) run += it.html; else { flush(i); groups[groups.length - 1].nodes.push(it.el); }
  });
  flush(items.length);
  return (
    <AbsoluteFill>
      <Wrap t={t} seed="euchB03" grade="neutral" particles={null}>
        <AbsoluteFill style={{background: HILL.bg}}>
          <Over><Sky hz={hz} t={t} f={f} /></Over>
          <Stylized3DEnvironment t={t} camera={{...cam, far: 4000} as never} transparent light={{...PL.light, shadows: false}} setBlur={soft * 0.5} set={<PaintedWorld preset={HILL} t={t}><HillLake /><HillLand /></PaintedWorld>} />
          <LampstandStyle people="2027" close>
            <Over>{groups.map((g, i) => <g key={i} style={g.far && soft > 0.3 ? {filter: `blur(${soft.toFixed(2)}px)`} : undefined}>{g.nodes}</g>)}</Over>
          </LampstandStyle>
        </AbsoluteFill>
      </Wrap>
      <Label text="THE DAY BEFORE" at={S.S03} until={S.S03 + 1.5} x={540} y={306} size={76} anchor="middle" t={t} />
      <Label text="5,000 PEOPLE" at={T_5000} until={T1} x={540} y={312} size={100} anchor="middle" t={t} />
      <Label text="5 LOAVES" at={T_LOAVES} until={S.S04} x={540} y={306} size={108} color={WORD_COL.yellow} anchor="middle" t={t} />
    </AbsoluteFill>
  );
};

/** where every drawn hand is on the screen at time t (for cutting the hands out of a still and looking at them): name, side, x, y, px a rig unit */
export const hillHands = (t: number): {who: string; side: 'l' | 'r'; x: number; y: number; u: number}[] => {
  const {cam, f} = hillView(t), out: {who: string; side: 'l' | 'r'; x: number; y: number; u: number}[] = [];
  const add = (who: string, b: Body, hands: {l: Pt; r: Pt} | undefined, x: number, z: number, drop: number, lean = 0) => {
    const q = spot(cam, f, x, z); if (q.d < 1.5 || !hands) return;
    const s = q.k / 400, age = (b as {age?: number}).age, u = s * figureFit({age, heightK: (b as {heightK?: number}).heightK}, age !== undefined && age < 16 ? undefined : PROPORTIONS.grown);
    for (const side of ['l', 'r'] as const) { const [hx, hy] = hands[side], a = (lean * Math.PI) / 180, px = hx * u, py = drop * s + hy * u; out.push({who, side, x: q.x + px * Math.cos(a) - py * Math.sin(a), y: q.y + px * Math.sin(a) + py * Math.cos(a), u}); }
  };
  add('boy', BOY, basketPlan(0).hands as {l: Pt; r: Pt}, 0, 0, 0);
  for (const p of NEAR) add(p.id.replace('hn', 'p'), p.b, (handsOf(p, t) as {hands?: {l: Pt; r: Pt}}).hands, p.x, p.z, 212 * p.kid, p.pose === 'lean' ? -p.dir * 7 : 0);
  return out;
};
