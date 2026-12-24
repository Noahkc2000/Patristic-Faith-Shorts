/* LIGHT KIT — the drawing side of the light plan (Ultra Upgrade T21, 2026-12-19).

     const plan = lightPlan({view, when: {season: 'passover', sunHour: 9}});
     <FloorShadows plan={plan} figures={[{X: -0.5, Z: 3.2}, {X: 0.6, Z: 3.6}]} />       // all shadows first
     <Lit plan={plan} at={{X: -0.5, Z: 3.2}} shadow={false}>
       <LampRig look={...} x={p.x} y={p.y} scale={p.k / 400} ... />                     // p = litPlace(plan, at)
     </Lit>

   <Lit> hands the plan's settings to every rig inside it (key side, shadow side, rim, bounce, wrap, contact shadow),
   dims the figure by its distance from a flame (brightness only: skin keeps its hue) and draws its floor shadow.
   <FloorShadow> draws one figure's cast shadow in true perspective: every point of a simple standing shape is thrown
   onto the floor by the light and then seen through the camera, so a far shadow is small and a shadow that runs
   toward the camera grows.
   <DepthLayer> blurs a layer by the lens (focal length, f-stop, focus distance), <AirLayer> lays the air between
   two depths. All opt-in. */
import React from 'react';
import {LitContext, RoomDimContext} from './LitContext';
import {figureLight, floorPx, levelFilter, type LightPlan, type FigureLight, type LightView} from './LightPlan';
import {dofBlurPx, type DofOpts} from '../camera/Lens';
import {hazeAmount, airFor, type Air, type AirName} from '../nature/Air';

const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const SHADOW_INK = '#0A0705';      // hue-neutral: a shadow never tints what it falls on

export type FigureAt = {X: number; Z: number; /** feet height in the plan's frame (3D sets: from `at3`) */ Y?: number; /** height, m */ h?: number; /** body width, m */ w?: number; /** feet off the ground, m (a jump, a step) */ lift?: number};

/** Where a figure at a floor spot goes in the picture: feet x, y, pixels per metre, and the rig `scale` (400 rig units = 1 m). */
export const litPlace = (plan: LightPlan, at: {X: number; Z: number}) => { const p = floorPx(plan.view, at.X, at.Z); return {...p, scale: p.k / 400}; };

/** The floor under a shot that was NOT laid out in metres: from one figure's feet (x, y) and rig scale, the view whose
    floor puts that figure there. Then `atOfPx(view, x, y)` gives any other figure's floor spot. */
export const viewFromFigure = (x: number, y: number, scale: number, o: {camH?: number; f?: number; cx?: number; heading?: number} = {}): Required<LightView> => {
  const f = o.f ?? 1883, camH = o.camH ?? 1.6, k = scale * 400;
  return {f, horizon: y - camH * k, cx: o.cx ?? 540, camH, heading: o.heading ?? 0, W: 1080, H: 1920};
};
export const atOfPx = (view: LightView, x: number, y: number) => { const f = view.f ?? 1883, hz = view.horizon ?? 900, camH = view.camH ?? 1.6, Z = (f * camH) / Math.max(1, y - hz); return {X: ((x - (view.cx ?? 540)) * Z) / f, Z}; };

/** A standing figure as a simple shape, in units of its own height: [across, up]. The big storybook head included. */
const OUTLINE: [number, number][] = (() => { const pts: [number, number][] = [[-0.17, 0], [-0.165, 0.2], [-0.15, 0.42], [-0.16, 0.56], [-0.1, 0.6]];
  for (let i = 0; i <= 10; i++) { const a = Math.PI * (1.18 - (1.36 * i) / 10); pts.push([0.2 * Math.cos(a), 0.775 + 0.2 * Math.sin(a)]); }
  pts.push([0.1, 0.6], [0.16, 0.56], [0.15, 0.42], [0.165, 0.2], [0.17, 0]); return pts; })();

/** The outline of one figure's cast shadow in the picture (px), or null when this light throws none. */
export function shadowOutline(plan: LightPlan, at: FigureAt): {pts: [number, number][]; lit: FigureLight} | null {
  const lit = figureLight(plan, at); if (!lit.cast) return null;
  const h = at.h ?? 1.7, v = plan.view, pts: [number, number][] = [];
  // the direction the shadow runs on the floor, and the body's width across it (a body is round, not a flat card)
  let gx: number, gz: number;
  if (plan.far) { const hz = Math.hypot(plan.far.dir[0], plan.far.dir[2]) || 1; gx = -plan.far.dir[0] / hz; gz = -plan.far.dir[2] / hz; }
  else { const L = plan.near!; const g = Math.hypot(at.X - L.at[0], at.Z - L.at[2]) || 0.01; gx = (at.X - L.at[0]) / g; gz = (at.Z - L.at[2]) / g; }
  const ex = gz, ez = -gx, wK = (at.w ?? 0.5) / 0.34;
  for (const [a, b] of OUTLINE) {
    const bh = b * h + (at.lift ?? 0); let X = at.X + a * h * wK * ex, Z = at.Z + a * h * wK * ez, s: number;
    if (plan.far) s = bh * lit.cast.lengthK;
    else { const L = plan.near!, d = Math.hypot(X - L.at[0], Z - L.at[2]); s = L.at[1] > bh * 1.04 ? Math.min(6 * h, (d * bh) / (L.at[1] - bh)) : 6 * h; }
    if (plan.far) { X += gx * s; Z += gz * s; } else { const L = plan.near!, d = Math.hypot(X - L.at[0], Z - L.at[2]) || 0.01; X += ((X - L.at[0]) / d) * s; Z += ((Z - L.at[2]) / d) * s; }
    const p = floorPx(v, X, Math.max(0.6, Z)); pts.push([p.x, p.y]);
  }
  return {pts, lit};
}

/** One figure's cast shadow on the floor. Draw it BEFORE the figures (use <FloorShadows> for a group). */
export const FloorShadow: React.FC<{plan: LightPlan; at: FigureAt; id?: string; /** scale the darkness */ k?: number}> = ({plan, at, id = 'fs', k = 1}) => {
  const o = shadowOutline(plan, at); if (!o) return null;
  const c = o.lit.cast!, d = 'M ' + o.pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L ') + ' Z', uid = `${id}${Math.round(at.X * 100)}_${Math.round(at.Z * 100)}`;
  const op = c.opacity * k * (0.9 + 0.1 * plan.flick);
  return (
    <g>
      <defs>
        <linearGradient id={`${uid}g`} gradientUnits="userSpaceOnUse" x1={c.x0} y1={c.y0} x2={c.x1} y2={c.y1}>
          <stop offset="0" stopColor={SHADOW_INK} stopOpacity={op} /><stop offset="0.55" stopColor={SHADOW_INK} stopOpacity={op * 0.72} /><stop offset="1" stopColor={SHADOW_INK} stopOpacity={op * 0.38} />
        </linearGradient>
        <linearGradient id={`${uid}n`} gradientUnits="userSpaceOnUse" x1={c.x0} y1={c.y0} x2={c.x1} y2={c.y1}>
          <stop offset="0" stopColor={SHADOW_INK} stopOpacity={op * 0.55} /><stop offset="0.4" stopColor={SHADOW_INK} stopOpacity={0} />
        </linearGradient>
        <filter id={`${uid}a`} x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation={((c.blur0 + c.blur1) / 2).toFixed(2)} /></filter>
        <filter id={`${uid}b`} x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation={c.blur0.toFixed(2)} /></filter>
      </defs>
      <path d={d} fill={`url(#${uid}g)`} filter={`url(#${uid}a)`} />
      {/* the part nearest the feet is the sharpest and the darkest */}
      <path d={d} fill={`url(#${uid}n)`} filter={`url(#${uid}b)`} />
    </g>
  );
};

/** Every figure's cast shadow, far figures first. */
export const FloorShadows: React.FC<{plan: LightPlan; figures: FigureAt[]; id?: string; k?: number}> = ({plan, figures, id = 'fs', k}) => (
  <g>{[...figures].sort((a, b) => b.Z - a.Z).map((f, i) => <FloorShadow key={i} plan={plan} at={f} id={`${id}${i}`} k={k} />)}</g>
);

/** Light one figure from the plan. Every CharacterRig / LampRig inside takes its key side, shadow side, rim, bounce,
    wrap and contact shadow from the plan (a prop written on the rig still wins). `shadow={false}` when the floor
    shadows are drawn separately with <FloorShadows>, or on a 3D set that draws its own. */
export const Lit: React.FC<{plan: LightPlan; at: FigureAt; close?: boolean; shadow?: boolean; /** this figure stands in a wall's or a tree's shade */ shade?: boolean; /** how much of the plan's dimming is drawn: true = all, false = none, a number = that share. In a 3D set whose walls are drawn evenly bright use 0.4 to 0.5, or the far people look dirty instead of dim. */ dim?: boolean | number; id?: string; /** opt-in (2026-12-21): a smooth edge on the shadow side instead of the stepped one (CharacterRig `formEdge`; 2 is a good value). Off = as before. */ edge?: number; children: React.ReactNode}> = ({plan, at, close, shadow = true, shade, dim: dimSaid, id, edge, children}) => {
  // said on the figure, else the room shade's own strength (inside a hero set that has it on), else all of it: as always
  const roomDim = React.useContext(RoomDimContext), dim = dimSaid ?? roomDim ?? true;
  const lit = figureLight(plan, at, {close, cast: shadow, shade}), dk = dim === true ? 1 : dim === false ? 0 : Math.max(0, Math.min(1, dim)), lv = 1 - (1 - lit.level) * dk, fl = lv < 0.995 ? levelFilter(lv) : undefined;
  return (
    <LitContext.Provider value={edge ? {...lit.rig, formEdge: edge} : lit.rig}>
      {shadow && !shade && <FloorShadow plan={plan} at={at} id={id} />}
      {fl ? <g style={{filter: fl}}>{children}</g> : children}
    </LitContext.Provider>
  );
};

/** Turn the plan off for something inside a <Lit> (a prop that must keep its own look). */
export const Unlit: React.FC<{children: React.ReactNode}> = ({children}) => <LitContext.Provider value={null}>{children}</LitContext.Provider>;

/** DEPTH OF FIELD FROM THE LENS: blur a layer by how far it is from the focus distance.
    <DepthLayer z={9} lens={{mm: 85, fStop: 2.8, focus: 3}}>…the far wall…</DepthLayer> */
export const DepthLayer: React.FC<{/** this layer's distance from the camera, m */ z: number; lens: DofOpts; children: React.ReactNode}> = ({z, lens, children}) => {
  const b = dofBlurPx(z, lens);
  return b < 0.35 ? <>{children}</> : <g style={{filter: `blur(${b.toFixed(2)}px)`}}>{children}</g>;
};
/** The blur each depth gets from a lens, as plain numbers (for a shot list, or to check a wide shot stays sharp). */
export const lensBlurTable = (lens: DofOpts, depths: number[]) => depths.map((z) => ({z, px: dofBlurPx(z, lens)}));

/** AIR BETWEEN TWO DEPTHS: a veil of the air's colour laid over everything further than `d` metres. Draw it AFTER the
    far layers and BEFORE the nearer ones. Indoors use `air={{V: 150, tint}}` (lamp smoke) to `{V: 400}` (a clean room). */
export const AirLayer: React.FC<{d: number; air: AirName | Air | number; tint?: string; W?: number; H?: number; /** only this box of the frame */ box?: {x: number; y: number; w: number; h: number}}> = ({d, air, tint, W = 1080, H = 1920, box}) => {
  const A = airFor(air, tint), k = clamp(hazeAmount(d, A), 0, 0.9);
  if (k < 0.01) return null;
  return <rect x={box?.x ?? 0} y={box?.y ?? 0} width={box?.w ?? W} height={box?.h ?? H} fill={A.tint} opacity={k} />;
};

/** A pool of light on the floor round a flame (painted on: the 2D floor has no real lighting). Radius = the distance
    at which the flame's light has fallen to a quarter of its fully-lit level. */
export const FlamePool: React.FC<{plan: LightPlan; id?: string; strength?: number}> = ({plan, id = 'fp', strength = 1}) => {
  if (!plan.near) return null;
  const L = plan.near, p = floorPx(plan.view, L.at[0], L.at[2]), r = Math.max(1, L.at[1] * 1.75, L.full * 1.2) * p.k, sq = clamp(plan.view.camH / Math.max(0.6, L.at[2]) * 1.15, 0.12, 0.7);
  return (
    <g style={{mixBlendMode: 'screen'}}>
      <defs><radialGradient id={`${id}g`}><stop offset="0" stopColor={plan.type.colour} stopOpacity={0.5 * strength * plan.flick} /><stop offset="0.45" stopColor={plan.type.colour} stopOpacity={0.16 * strength * plan.flick} /><stop offset="1" stopColor={plan.type.colour} stopOpacity="0" /></radialGradient></defs>
      <ellipse cx={p.x} cy={p.y} rx={r} ry={r * sq} fill={`url(#${id}g)`} />
    </g>
  );
};
