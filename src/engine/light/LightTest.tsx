/* LightTest — proof sheets for the light plan (Ultra T21). Pages:
   0 the sun from eight directions · 1 the sun at six heights · 2 every light type · 3 round an oil lamp (distance)
   Stills: npx remotion still LightTest out.png --props='{"page":0}' --gl=angle */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {LampstandStyle, LampRig} from '../Lampstand';
import {castPerson, castRig} from '../../characters/Casting';
import {lightPlan, figureLight, describeLight, LIGHT_TYPES, type LightPlan, type LightKind, type LightSpec} from './LightPlan';
import {Lit, FloorShadow, FlamePool, litPlace, DepthLayer, AirLayer, lensBlurTable} from './LightKit';

const W = 1080, H = 1920;
const T: React.FC<{x: number; y: number; s?: number; col?: string; anchor?: 'start' | 'middle' | 'end'; w?: number; children: React.ReactNode}> = ({x, y, s = 22, col = '#1B1611', anchor = 'middle', w = 700, children}) => (
  <text x={x} y={y} fontSize={s} fontFamily="Montserrat, Arial, sans-serif" fontWeight={w} fill={col} textAnchor={anchor}>{children}</text>
);
const PEOPLE = [
  castPerson({era: 'herodianJudea', sex: 'm', age: 34, seed: 11}), castPerson({era: 'herodianJudea', sex: 'f', age: 28, seed: 12}), castPerson({era: 'herodianJudea', sex: 'm', age: 58, seed: 13}),
  castPerson({era: 'herodianJudea', sex: 'm', age: 22, seed: 14}), castPerson({era: 'herodianJudea', sex: 'f', age: 47, seed: 15}), castPerson({era: 'herodianJudea', sex: 'm', age: 41, seed: 16}),
];

type Cell = {title: string; sub?: string; spec: Omit<LightSpec, 'view'>; ground: string; back: string; back2?: string; Z?: number; X?: number};

/** One cell: its own little floor seen by its own camera, one figure, its shadow, and what the plan said. */
const CellView: React.FC<{c: Cell; x: number; y: number; w: number; h: number; i: number; t: number}> = ({c, x, y, w, h, i, t}) => {
  const Z = c.Z ?? (w > 500 ? 15.5 : 12.5), horizon = y + h * (w > 500 ? 0.17 : 0.2), view = {f: 1883, horizon, cx: x + w / 2, camH: 1.6, heading: 0};
  // a near light's place is written relative to the figure: [right, up, further away]
  const spec = c.spec.near ? {...c.spec, near: {...c.spec.near, at: [c.spec.near.at[0], c.spec.near.at[1], Z + c.spec.near.at[2]] as [number, number, number]}} : c.spec;
  const plan = lightPlan({...spec, view, floor: c.ground, t, seed: i + 1}), at = {X: c.X ?? 0, Z}, p = litPlace(plan, at), lit = figureLight(plan, at), who = PEOPLE[i % PEOPLE.length];
  return (
    <g>
      <clipPath id={`lc${i}`}><rect x={x + 3} y={y + 3} width={w - 6} height={h - 6} /></clipPath>
      <g clipPath={`url(#lc${i})`}>
        <defs><linearGradient id={`lb${i}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c.back2 ?? c.back} /><stop offset="1" stopColor={c.back} /></linearGradient></defs>
        <rect x={x} y={y} width={w} height={horizon - y} fill={`url(#lb${i})`} />
        <rect x={x} y={horizon} width={w} height={y + h - horizon} fill={c.ground} />
        <FlamePool plan={plan} id={`fp${i}`} />
        {plan.near && (() => { const L = plan.near, q = litPlace(plan, {X: L.at[0], Z: L.at[2]}); return <g><rect x={q.x - 0.04 * q.k} y={q.y - L.at[1] * q.k} width={0.08 * q.k} height={L.at[1] * q.k} fill="#3A2A1C" /><ellipse cx={q.x} cy={q.y - L.at[1] * q.k - 0.05 * q.k} rx={0.035 * q.k} ry={0.08 * q.k} fill="#FFE2A0" /></g>; })()}
        <Lit plan={plan} at={at} id={`s${i}`}>
          <LampRig {...castRig(who)} t={t} seed={i * 3 + 1} x={p.x} y={p.y} scale={p.scale} pose="idle" darts={false} weight={false} blinks={false} life={{blink: 0}} />
        </Lit>
      </g>
      <rect x={x + 3} y={y + 3} width={w - 6} height={h - 6} fill="none" stroke="#1B1611" strokeWidth={2} />
      <rect x={x + 3} y={y + h - 86} width={w - 6} height={83} fill="#EFE3C8" opacity={0.88} />
      <T x={x + w / 2} y={y + h - 60} s={w > 500 ? 21 : 18}>{c.title}</T>
      <T x={x + w / 2} y={y + h - 37} s={15} w={600} col="#3A2E1E">{c.sub ?? `${lit.side} light · shadow side ${(lit.rig.formDepth * 100).toFixed(0)} % darker`}</T>
      <T x={x + w / 2} y={y + h - 17} s={15} w={600} col="#3A2E1E">{`${lit.rig.rim ? `rim ${lit.rig.rimWidth.toFixed(1)} px` : 'no rim'} · ${lit.cast ? `shadow ${lit.cast.lengthK.toFixed(1)} x height` : 'no cast shadow'}${lit.level < 0.99 ? ` · ${(lit.level * 100).toFixed(0)} % bright` : ''}`}</T>
    </g>
  );
};

const DAY = {ground: '#CDBB96', back: '#E9DFC8', back2: '#A9C4E2'};
const REL: [number, string][] = [[-90, 'from the left'], [-45, 'ahead, left'], [0, 'straight ahead (back light)'], [45, 'ahead, right'], [90, 'from the right'], [135, 'behind the camera, right'], [180, 'behind the camera (front light)'], [-135, 'behind the camera, left']];
const PAGES: {title: string; note: string; cols: number; cells: Cell[]}[] = [
  {title: 'The sun from eight directions', note: 'sun 35° up; the camera looks north; only the sun moves round', cols: 2,
    cells: REL.map(([rel, name]) => ({title: `sun ${name}`, spec: {from: {az: rel, height: 35}}, ...DAY}))},
  {title: 'The sun at six heights', note: 'sun from the left and a little ahead of the camera', cols: 3,
    cells: [4, 12, 25, 45, 65, 85].map((el) => ({title: `sun ${el}° up`, spec: {from: {az: -70, height: el}}, ...DAY, ...(el < 14 ? {ground: '#C9AE8A', back: '#F2D2A0', back2: '#9FB4D8'} : {})}))},
  {title: 'Every kind of light', note: 'the same figure and floor; only the light changes', cols: 3,
    cells: ([['sun', DAY], ['lowSun', {ground: '#C9AE8A', back: '#F2D2A0', back2: '#9FB4D8'}], ['overcast', {ground: '#A9A294', back: '#C6C8CA', back2: '#9EA3A8'}], ['dusk', {ground: '#6E6C78', back: '#8E8CA8', back2: '#3E4668'}],
      ['moon', {ground: '#3B4258', back: '#2A3454', back2: '#141C36'}], ['lamp', {ground: '#5A4634', back: '#3A2C22', back2: '#241A14'}], ['torch', {ground: '#5A4634', back: '#33261E', back2: '#1E1612'}],
      ['fire', {ground: '#54402E', back: '#2E221C', back2: '#1A1310'}], ['window', {ground: '#8A7A66', back: '#6E6052', back2: '#544A40'}]] as [LightKind, {ground: string; back: string; back2: string}][])
      .map(([k, bg]) => ({title: LIGHT_TYPES[k].name, ...bg, spec: k === 'lamp' || k === 'candle' ? {near: {kind: k, at: [0.7, 1.05, -0.15] as [number, number, number]}} : k === 'torch' ? {near: {kind: k, at: [-1.3, 1.9, 0.5] as [number, number, number]}}
        : k === 'fire' ? {near: {kind: k, at: [1.1, 0.35, -0.5] as [number, number, number]}} : k === 'window' ? {near: {kind: k, at: [-2.2, 1.9, 0.3] as [number, number, number]}} : {from: {az: -65, height: k === 'lowSun' ? 8 : k === 'moon' ? 48 : 40, kind: k}}}))},
  {title: 'Round one oil lamp', note: 'one lamp on a stand 1.05 m high; six people stand 0.45, 0.8, 1.3, 2, 3 and 4.5 m from it', cols: 1, cells: []},
  {title: 'A lens and the air', note: 'three people 3.5, 7 and 16 m away; the middle one is in focus', cols: 1, cells: []},
];
export const LIGHT_TEST_PAGES = PAGES;

/** One lamp, six people at growing distances: brightness falls by the half-stops rule and every shadow runs away from the flame. */
const LampRow: React.FC<{t: number}> = ({t}) => {
  const view = {f: 1883, horizon: 560, cx: 540, camH: 1.6, heading: 0}, lampAt: [number, number, number] = [-3.1, 1.05, 12.5];
  const plan = lightPlan({view, near: {kind: 'lamp', at: lampAt}, floor: '#5A4634', t}), ds = [0.45, 0.8, 1.3, 2, 3, 4.5], q = litPlace(plan, {X: lampAt[0], Z: lampAt[2]});
  const figs = ds.map((d, i) => ({X: lampAt[0] + d, Z: lampAt[2] + (i % 2 ? 0.35 : -0.25)}));
  return (
    <g>
      <defs><linearGradient id="lrb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1E1612" /><stop offset="1" stopColor="#3A2C22" /></linearGradient></defs>
      <rect x={0} y={150} width={W} height={410} fill="url(#lrb)" /><rect x={0} y={560} width={W} height={H - 560} fill="#5A4634" />
      <FlamePool plan={plan} id="lrp" />
      {[...figs].sort((a, b) => b.Z - a.Z).map((f, i) => <FloorShadow key={i} plan={plan} at={f} id={`lr${i}`} />)}
      <rect x={q.x - 0.04 * q.k} y={q.y - lampAt[1] * q.k} width={0.08 * q.k} height={lampAt[1] * q.k} fill="#3A2A1C" /><ellipse cx={q.x} cy={q.y - lampAt[1] * q.k - 0.06 * q.k} rx={0.035 * q.k} ry={0.08 * q.k} fill="#FFE2A0" />
      {figs.map((f, i) => ({f, i})).sort((a, b) => b.f.Z - a.f.Z).map(({f, i}) => { const p = litPlace(plan, f), lit = figureLight(plan, f);
        return (
          <g key={i}>
            <Lit plan={plan} at={f} shadow={false}><LampRig {...castRig(PEOPLE[i % PEOPLE.length])} t={t} seed={i * 3 + 1} x={p.x} y={p.y} scale={p.scale} pose="idle" darts={false} weight={false} blinks={false} life={{blink: 0}} /></Lit>
            <T x={p.x} y={1010 + (i % 2) * 54} s={19} col="#F2E4C4">{`${ds[i]} m`}</T>
            <T x={p.x} y={1032 + (i % 2) * 54} s={15} w={600} col="#D8C8A4">{`${(lit.level * 100).toFixed(0)} % bright`}</T>
          </g>
        ); })}
      <T x={W / 2} y={1180} s={22} w={600} col="#F2E4C4">true light at 2 m from one candle = full-moon light (0.25 lux)</T>
      <T x={W / 2} y={1214} s={22} w={600} col="#F2E4C4">drawn with HALF the real fall so a phone can still show the far people</T>
    </g>
  );
};

/** The same three people twice: as today (everything equally sharp and clear), and through a real lens and real air. */
const LensRows: React.FC<{t: number}> = ({t}) => {
  const lens = {mm: 50, fStop: 2.8, focus: 7}, zs = [16, 7, 3.5], xs = [1.9, -0.2, -0.95], tab = lensBlurTable(lens, zs);
  const row = (y0: number, on: boolean, tag: string) => {
    const view = {f: 1883, horizon: y0 + 250, cx: 540, camH: 1.6, heading: 0}, plan = lightPlan({view, from: {az: 300, height: 32, kind: 'sun'}, floor: '#C9B88E', t}), hgt = 800;
    const fig = (i: number) => { const at = {X: xs[i], Z: zs[i]}, p = litPlace(plan, at); return <Lit key={i} plan={plan} at={at} id={`ln${y0}${i}`}><LampRig {...castRig(PEOPLE[i + 1])} t={t} seed={i * 5 + 2} x={p.x} y={p.y} scale={p.scale} pose="idle" darts={false} weight={false} blinks={false} life={{blink: 0}} /></Lit>; };
    const wrap = (i: number, el: React.ReactNode) => (on ? <DepthLayer key={i} z={zs[i]} lens={lens}>{el}</DepthLayer> : <g key={i}>{el}</g>);
    return (
      <g>
        <defs><clipPath id={`lnc${y0}`}><rect x={0} y={y0} width={W} height={hgt} /></clipPath><linearGradient id={`lns${y0}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#A9C2DE" /><stop offset="1" stopColor="#E4DCC8" /></linearGradient></defs>
        <g clipPath={`url(#lnc${y0})`}>
          {wrap(0, <g><rect x={0} y={y0} width={W} height={250} fill={`url(#lns${y0})`} /><rect x={0} y={y0 + 250} width={W} height={hgt} fill="#CDBB90" />
            {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={60 + i * 210} y={y0 + 250 - 46 - (i % 2) * 18} width={150} height={46 + (i % 2) * 18} fill="#B7A27A" stroke="#1B1611" strokeWidth={2} />)}{fig(0)}</g>)}
          {on && <AirLayer d={16} air="summerHaze" box={{x: 0, y: y0, w: W, h: 330}} />}
          {wrap(1, fig(1))}{wrap(2, fig(2))}
        </g>
        <rect x={0} y={y0 + hgt - 78} width={W} height={78} fill="#EFE3C8" opacity={0.9} />
        <T x={W / 2} y={y0 + hgt - 46} s={24}>{tag}</T>
        <T x={W / 2} y={y0 + hgt - 18} s={17} w={600} col="#3A2E1E">{on ? `blur: far ${tab[0].px.toFixed(1)} px, middle ${tab[1].px.toFixed(1)} px, near ${tab[2].px.toFixed(1)} px · summer haze over the far layer` : 'every layer equally sharp, no air between them'}</T>
      </g>
    ); };
  return <g>{row(160, false, 'TODAY: no lens, no air')}{row(1000, true, 'A 50 mm lens at f/2.8, focused at 7 m')}</g>;
};

export const LightTest: React.FC<{page?: number}> = ({page = 0}) => {
  const frame = useCurrentFrame(), t = frame / 30, P = PAGES[Math.max(0, Math.min(PAGES.length - 1, page))];
  const rows = Math.ceil(P.cells.length / P.cols), top = 150, cw = W / P.cols, ch = (H - top - 20) / rows;
  return (
    <AbsoluteFill style={{background: '#EFE3C8'}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <T x={W / 2} y={70} s={44} w={800}>{P.title}</T>
        <T x={W / 2} y={112} s={22} w={600} col="#4A3C28">{P.note}</T>
        <LampstandStyle>
          {P.cells.length === 0 && (P.title.startsWith('A lens') ? <LensRows t={t} /> : <LampRow t={t} />)}
          {P.cells.map((c, i) => <CellView key={i} c={c} i={i} t={t} x={(i % P.cols) * cw} y={top + Math.floor(i / P.cols) * ch} w={cw} h={ch} />)}
        </LampstandStyle>
      </svg>
    </AbsoluteFill>
  );
};
export const lightTestNotes = (plan: LightPlan) => [describeLight(plan), ...plan.notes];
