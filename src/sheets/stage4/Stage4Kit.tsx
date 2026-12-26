/* Stage4Kit (stage 4, picture ideas, 2026-12-25): the shared pieces of the DRAWN PROOF. Nothing here is used by a video.
   People: new, varied, each from the cast kit with its own seed, all inside <LampstandStyle people="2027"> (set by the comp).
   Light: one lightPlan a shot, each figure in <Lit>. Things: the prop kit, at the size of the people beside them.
   The painted backdrops are plain on purpose (no 3D set): the test is whether the PICTURE IDEA reads, not the scenery. */
import React from 'react';
import {LampRig, lampLook, type LampRigProps} from '../../engine/Lampstand';
import type {Look} from '../../characters/Person';
import {castPerson, castRig2027, type CastSpec} from '../../characters/Casting';
import {CHRIST} from '../../characters/cast';
import {Lit, atOfPx, viewFromFigure} from '../../engine/light/LightKit';
import {lightPlan, type LightPlan} from '../../engine/light/LightPlan';
import {KitHeld} from '../../props/kit/PropKit';

export const W = 1080, H = 1920, INK = '#1B1611';
export type Body = ReturnType<typeof castRig2027>;
type Over = Partial<Look>;
/** a new person from the cast kit (2027 body), with our own cloth colours */
export const cast = (spec: Omit<CastSpec, 'era' | 'people'> & Partial<Pick<CastSpec, 'era' | 'people'>>, over: Over = {}): Body => {
  const r = castRig2027(castPerson({era: 'herodianJudea', people: 'israelite', ...spec}));
  return {...r, look: {...r.look, feet: '#6A4A2E', ...over, face: {...r.look.face, ...(over.face ?? {})}}};
};
export const LONG = {short: undefined, sleeves: 'normal', hairStyle: 'short', stripes: undefined} as const;
export const NO_MANTLE = {himation: undefined, tassels: undefined, gammadia: undefined} as const;
/** JESUS as in the newest video (src/baptism/BaptismCast.tsx): dark red tunic, blue cloak, no halo */
export const JESUS: Look = lampLook({...CHRIST, feet: '#6A4A2E'} as Look);

/* ---------------------------------------------------------------- light: the sun high on the left, or a lamp in a night room */
export const FLOOR_Y = 1300;
export const VIEW = viewFromFigure(540, FLOOR_Y, 1);
export const SUN = lightPlan({view: VIEW, from: {az: -128, height: 52, kind: 'sun'}, floor: '#D9BE8C'});
export const LOW_SUN = lightPlan({view: VIEW, from: {az: -110, height: 24, kind: 'sun'}, floor: '#D9BE8C'});
export const MOON = lightPlan({view: VIEW, from: {az: -120, height: 46, kind: 'moon'}, floor: '#5A6078'});
export const lampAt = (X: number, Y: number, Z: number) => lightPlan({view: VIEW, near: {kind: 'lamp', at: [X, Y, Z], n: 2}, floor: '#7A6248'});

export type FigP = LampRigProps & {id: string; plan?: LightPlan; cast?: boolean; dim?: boolean | number};
/** a person on the floor at (x, y), in the shot's one light */
export const Fig: React.FC<FigP> = ({id, plan = SUN, cast: sh = true, dim = false, ...p}) => (
  <Lit plan={plan} at={atOfPx(VIEW, p.x ?? 0, Math.min(1880, Math.max(960, p.y ?? FLOOR_Y)))} id={id} dim={dim} edge={2} shadow={sh}><LampRig pose="idle" {...p} /></Lit>
);
/** hands that hang at rest: thumbs toward the body (stage 2 values) */
export const HANG = {hands: {l: [-104, -232] as [number, number], r: [103, -228] as [number, number]}, trueHand: {l: {kind: 'relaxed' as const, roll: 30}, r: {kind: 'relaxed' as const, roll: 30}}};
export const STILL = {autoPose: false, darts: false, weight: false} as const;
/** the same from behind: we see the backs of the hands, so each is drawn as the other hand of the body (thumbs stay toward the body) */
export const HANG_BACK = {hands: {l: [-104, -232] as [number, number], r: [103, -228] as [number, number]}, trueHand: {l: {kind: 'relaxed' as const, roll: 30, mirror: true}, r: {kind: 'relaxed' as const, roll: 30, mirror: true}}};
/** a person who holds a kit object (the hand plan and the drawing come from the prop kit), in the shot's one light */
export const Held: React.FC<Omit<FigP, 'look'> & {kit: string; body: Body; at?: [number, number]; tilt?: number; side?: 'l' | 'r'}> = ({id, plan = SUN, cast: sh = true, dim = false, kit, body, x = 0, y = FLOOR_Y, scale = 1, t, seed, ...p}) => (
  <Lit plan={plan} at={atOfPx(VIEW, x, Math.min(1880, Math.max(960, y)))} id={id} dim={dim} edge={2} shadow={sh}>
    <KitHeld id={kit} look={body.look} age={body.age} heightK={body.heightK} headW={body.headW} t={t} seed={seed} x={x} y={y} scale={scale} {...p} />
  </Lit>
);

/* ---------------------------------------------------------------- painted backdrops */
type B = {uid: string};
/** a sunlit plaster wall and beaten earth (a courtyard) */
export const Yard: React.FC<B & {wall?: string; wall2?: string; ground?: string; floorY?: number}> = ({uid, wall = '#F0E0BC', wall2 = '#CDB284', ground = '#C6A672', floorY = 1062}) => (
  <g>
    <defs>
      <linearGradient id={`${uid}w`} x1="0" y1="0" x2="1" y2="0.55"><stop offset="0" stopColor={wall} /><stop offset="1" stopColor={wall2} /></linearGradient>
      <linearGradient id={`${uid}g`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={ground} /><stop offset="1" stopColor="#A98654" /></linearGradient>
    </defs>
    <rect x={0} y={0} width={W} height={floorY} fill={`url(#${uid}w)`} />
    {[[150, 560, 120, 40], [880, 470, 150, 46], [640, 760, 110, 34], [330, 880, 160, 38], [520, 300, 170, 50]].map(([x, y, a, b], i) => <ellipse key={i} cx={x} cy={y} rx={a} ry={b} fill={i % 2 ? '#FFFFFF' : '#000000'} opacity={0.06} />)}
    <rect x={0} y={floorY - 52} width={W} height={56} fill="#00000018" /><rect x={0} y={floorY - 52} width={W} height={6} fill="#FFFFFF30" />
    <rect x={0} y={floorY} width={W} height={H - floorY} fill={`url(#${uid}g)`} />
    <rect x={0} y={floorY} width={W} height={14} fill="#000" opacity={0.14} />
    {[[90, 78, 30], [610, 43, 22], [980, 118, 34], [420, 328, 40], [830, 388, 46], [180, 498, 50]].map(([x, y, a], i) => <ellipse key={i} cx={x} cy={floorY + y} rx={a} ry={a * 0.22} fill="#000" opacity={0.07} />)}
  </g>
);
/** a room at night: dark plaster, a stone floor, a warm pool where the lamp is */
export const NightRoom: React.FC<B & {pool?: [number, number, number]; floorY?: number; wall?: string}> = ({uid, pool, floorY = 1100, wall = '#4B4238'}) => (
  <g>
    <defs>
      <linearGradient id={`${uid}nw`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2E2924" /><stop offset="1" stopColor={wall} /></linearGradient>
      <linearGradient id={`${uid}nf`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5C5044" /><stop offset="1" stopColor="#3A322A" /></linearGradient>
      {pool && <radialGradient id={`${uid}np`} cx={pool[0]} cy={pool[1]} r={pool[2]} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#FFC977" stopOpacity={0.5} /><stop offset="1" stopColor="#FFC977" stopOpacity={0} /></radialGradient>}
    </defs>
    <rect x={0} y={0} width={W} height={floorY} fill={`url(#${uid}nw)`} />
    <rect x={0} y={floorY} width={W} height={H - floorY} fill={`url(#${uid}nf)`} />
    <rect x={0} y={floorY} width={W} height={10} fill="#000" opacity={0.3} />
    {[0, 1, 2, 3].map((r) => <path key={r} d={`M 0 ${floorY + 90 + r * 170} H ${W}`} stroke="#000" strokeWidth={3} opacity={0.16} />)}
    {pool && <rect x={0} y={0} width={W} height={H} fill={`url(#${uid}np)`} />}
  </g>
);
/** open country by day: sky, far hills, a pale field */
export const Hills: React.FC<B & {horizon?: number; field?: string}> = ({uid, horizon = 960, field = '#C9B67E'}) => (
  <g>
    <defs>
      <linearGradient id={`${uid}hs`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8FBBD6" /><stop offset="0.7" stopColor="#CFE0DC" /><stop offset="1" stopColor="#F6E6C2" /></linearGradient>
      <linearGradient id={`${uid}hf`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={field} /><stop offset="1" stopColor="#B39560" /></linearGradient>
    </defs>
    <rect x={0} y={0} width={W} height={horizon + 60} fill={`url(#${uid}hs)`} />
    {[[250, 0.42, 190], [860, 0.55, 150], [640, 0.26, 210]].map(([x, k, a], i) => <g key={i} fill="#FFF8E6" opacity={0.55}><ellipse cx={x} cy={horizon * k} rx={a} ry={a * 0.13} /><ellipse cx={x - a * 0.2} cy={horizon * k - a * 0.08} rx={a * 0.5} ry={a * 0.14} /></g>)}
    <path d={`M 0 ${horizon - 70} C 160 ${horizon - 150}, 300 ${horizon - 130}, 420 ${horizon - 86} C 560 ${horizon - 170}, 720 ${horizon - 190}, 860 ${horizon - 120} C 960 ${horizon - 140}, 1030 ${horizon - 130}, 1080 ${horizon - 110} V ${horizon + 40} H 0 Z`} fill="#9DB2AE" />
    <path d={`M 0 ${horizon - 30} C 200 ${horizon - 76}, 330 ${horizon - 36}, 520 ${horizon - 48} C 700 ${horizon - 66}, 900 ${horizon - 92}, 1080 ${horizon - 40} V ${horizon + 40} H 0 Z`} fill="#93A07C" />
    <rect x={0} y={horizon} width={W} height={H - horizon} fill={`url(#${uid}hf)`} />
    {[[120, 90, 44], [700, 60, 30], [930, 170, 52], [360, 300, 60], [800, 430, 70], [200, 560, 80]].map(([x, y, a], i) => <ellipse key={i} cx={x} cy={horizon + y} rx={a} ry={a * 0.2} fill="#000" opacity={0.06} />)}
  </g>
);
/** a frame inside the frame: everything outside the opening is near-black (a doorway, a window, the mouth of a jar) */
export const Mask: React.FC<{d: string; fill?: string; opacity?: number; edge?: string}> = ({d, fill = '#17120E', opacity = 1, edge}) => (
  <g><path d={`M 0 0 H ${W} V ${H} H 0 Z ${d}`} fill={fill} fillRule="evenodd" opacity={opacity} />{edge && <path d={d} fill="none" stroke={edge} strokeWidth={14} strokeLinejoin="round" />}</g>
);
export const Soft: React.FC<{x: number; y: number; rx: number; ry: number; o?: number}> = ({x, y, rx, ry, o = 0.28}) => <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#000" opacity={o} />;
