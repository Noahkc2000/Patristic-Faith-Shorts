/* LifeStage2Walk (stage 2, 2026-12-25): A BARE LEG WITH A KNEE. The proof sheet of `<LampstandStyle legs="jointed">`.
   Two rows, the same person on the same planned walk: TODAY (no switch) above, NEW (legs="jointed") below.
     view  'side' across the picture · 'front' toward the camera · 'threeQuarter' toward the camera at an angle
     who   'man' in a short tunic · 'soldier' with greaves · 'child' of eight
     still true = the other question: does the switch leave a person ALONE who is not walking? Ten people, each TODAY and, 480 px
           lower, the same drawing with the switch on (standing, kneeling, sitting, and standing on a planned walk that has not
           begun or is over). The crops are compared by number.
   Checks: GL=angle node tools/probe_scene.mjs LifeStage2Walk --every 1 --out out/qa/life/LifeStage2Walk_probe.json
           npx tsx tools/qa_walk.ts out/qa/life/LifeStage2Walk_probe.json */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {LampRig, LampstandStyle} from '../../engine/Lampstand';
import type {Look} from '../../characters/Person';
import {castPerson, castRig2027, type CastSpec} from '../../characters/Casting';
import {PROPORTIONS, figureFit} from '../../characters/Proportions';
import {Lit, atOfPx, viewFromFigure} from '../../engine/light/LightKit';
import {lightPlan} from '../../engine/light/LightPlan';
import {locoRig, placeLine2, planRoute, routeAt} from '../../engine/motion/Locomotion';
import {FloorActor} from '../../engine/motion/Transitions';

export type WalkView = 'side' | 'front' | 'threeQuarter';
export type WalkWho = 'man' | 'soldier' | 'child';
export type WalkSheetProps = {view: WalkView; who: WalkWho; label?: boolean; still?: boolean; /** with `still`: draw TODAY in both rows (what the picture engine alone changes between two places) */ control?: boolean};
const W = 1080, H = 1920, ROW = 960;
type Body = ReturnType<typeof castRig2027>;
const cast = (spec: Omit<CastSpec, 'era' | 'people'>, over: Partial<Look> = {}): Body => {
  const r = castRig2027(castPerson({era: 'herodianJudea', people: 'israelite', ...spec}));
  return {...r, look: {...r.look, feet: '#6A4A2E', ...over, face: {...r.look.face, ...(over.face ?? {})}}};
};
const PLAIN = {short: true, hairStyle: 'short', stripes: undefined, himation: undefined, tassels: undefined, gammadia: undefined, head: 'none', belt: '#4A2E1A'} as const;
/** the man of LifeStage2Clip, shot 4 (bare) */
const MAN = cast({sex: 'm', age: 33, role: 'fisherman', seed: 6402}, {...PLAIN, robe: '#B08A50', robeShade: '#8A6936', sleeveColor: '#B08A50'});
const SOLDIER = cast({sex: 'm', age: 30, role: 'traveller', seed: 6410}, {...PLAIN, robe: '#8A3B2E', robeShade: '#672A20', sleeveColor: '#8A3B2E', armor: 'scale', helm: 'bronze', greaves: '#B8833A'});
const CHILD = cast({sex: 'm', age: 8, seed: 6411}, {...PLAIN, robe: '#4F7A78', robeShade: '#3A5C5B', sleeveColor: '#4F7A78', beard: 'none'});
const WHO: Record<WalkWho, Body> = {man: MAN, soldier: SOLDIER, child: CHILD};
const planOf = (b: Body) => {
  const fit = figureFit({heightK: b.heightK, age: b.age}, b.age !== undefined && b.age < 16 ? undefined : PROPORTIONS.grown), legU = 236 * fit;
  return planRoute({t0: -2, x0: 0, legs: [{to: 9000, style: b.age !== undefined && b.age < 16 ? 'child8' : 'normal', maxStep: 172 * Math.min(1, fit)}], legU});
};
const ROUTES: Record<WalkWho, ReturnType<typeof planOf>> = {man: planOf(MAN), soldier: planOf(SOLDIER), child: planOf(CHILD)};

const FLOOR = 800;                                   // where the feet stand in a row
const VIEW = viewFromFigure(540, FLOOR, 1), PLAN = lightPlan({view: VIEW, from: {az: -128, height: 52, kind: 'sun'}, floor: '#D9BE8C'});
const Row: React.FC<{t: number; view: WalkView; who: WalkWho; now: boolean}> = ({t, view, who, now}) => {
  const body = WHO[who], route = ROUTES[who], x0 = routeAt(route, 0).x, S = who === 'child' ? 1.25 : 1.05;
  const v = route.runs[0].gait.speed;
  const side = view === 'side', ox = 540 - (x0 + v * t) * S;           // from the side the camera travels with him at his mean speed
  // toward the camera: from a far floor mark to a near one, 5 s of walking apart; the picture keeps the perspective
  const k = who === 'child' ? 1.3 : 1, len = v * 5;
  const far = view === 'front' ? {x: 560, y: 560, scale: 0.55 * k} : {x: 250, y: 560, scale: 0.55 * k};
  const near = view === 'front' ? {x: 520, y: 850, scale: 1.02 * k} : {x: 830, y: 850, scale: 1.02 * k};
  const place = placeLine2(far, near, len);
  const f = routeAt(route, t, {sideYaw: 78});
  const r = side ? locoRig(f, {scale: S, groundY: FLOOR, originX: ox}) : locoRig(f, {place: (x, up) => place(x - x0, up)});
  const at: [number, number] = [r.x, r.y];
  return (
    <LampstandStyle legs={now ? 'jointed' : false}>
      <rect x={0} y={side ? FLOOR - 16 : 540} width={W} height={ROW} fill="#CDB07E" /><rect x={0} y={side ? FLOOR - 16 : 540} width={W} height={5} fill="#A98B58" />
      {side && Array.from({length: 30}).map((_q, j) => { const px = ((j * 211 + ox) % 6330 + 6330) % 6330 - 60; return px < W + 40 ? <ellipse key={j} cx={px} cy={FLOOR + 30 + ((j * 37) % 40)} rx={9 + (j % 4) * 4} ry={4 + (j % 3)} fill="#A98B58" /> : null; })}
      <Lit plan={PLAN} at={atOfPx(VIEW, at[0], at[1])} id={now ? 'new' : 'today'} dim={false} edge={2} shadow={false}>
        <LampRig pose="idle" {...body} t={t} seed={41} autoPose={false} darts={false} weight={false} acting={[[-1, 'neutral']]} {...r} />
      </Lit>
    </LampstandStyle>
  );
};
/* ---- still: people who do NOT walk ---- */
// a walk that begins long after the picture, and one that was over long before it: both feet stand, but they are PLANNED feet
const waitRoute = (b: Body) => planRoute({t0: 60, x0: 0, legs: [{to: 900, style: 'normal'}], legU: 236 * figureFit({heightK: b.heightK, age: b.age}, PROPORTIONS.grown)});
const doneRoute = (b: Body) => planRoute({t0: -60, x0: -900, legs: [{to: 0, style: 'normal'}], legU: 236 * figureFit({heightK: b.heightK, age: b.age}, PROPORTIONS.grown)});
const WAIT = waitRoute(MAN), DONE = doneRoute(MAN), DONE_S = doneRoute(SOLDIER);
const SK = 0.5;
type RigPart = Partial<React.ComponentProps<typeof LampRig>>;
const onRoute = (r: ReturnType<typeof planRoute>, x: number, y: number, side: boolean, t: number): RigPart => {
  const f = routeAt(r, t, {sideYaw: 78});
  return locoRig(f, side ? {scale: SK, groundY: y, originX: x - f.x * SK} : {scale: SK, groundY: y, originX: x - f.x * SK, front: true});
};
const STILLS: {name: string; b: Body; rig?: (x: number, y: number, t: number) => RigPart; sit?: boolean}[] = [
  {name: 'front', b: MAN}, {name: 'side', b: MAN, rig: () => ({yaw: 78, bodyYaw: 78})}, {name: 'behind', b: MAN, rig: () => ({back: true})},
  {name: 'soldier', b: SOLDIER}, {name: 'child of 8', b: CHILD},
  {name: 'kneels', b: MAN, rig: () => ({pose: 'kneel', kneelLegs: true, actionAt: -3})}, {name: 'sits', b: MAN, sit: true},
  {name: 'walk not begun', b: MAN, rig: (x, y, t) => onRoute(WAIT, x, y, true, t)}, {name: 'walk over, side', b: SOLDIER, rig: (x, y, t) => onRoute(DONE_S, x, y, true, t)},
  {name: 'walk over, front', b: MAN, rig: (x, y, t) => onRoute(DONE, x, y, false, t)}];
const StillSheet: React.FC<{t: number; label: boolean; control: boolean}> = ({t, label, control}) => (
  <LampstandStyle people="2027">
    {[0, 1, 2, 3].map((band) => {
      const now = band % 2 === 1, y = 440;
      return (
        <g key={band} transform={`translate(0 ${band * 480})`}>
          <rect x={0} y={y - 8} width={W} height={48} fill="#CDB07E" />
          <LampstandStyle legs={now && !control ? 'jointed' : false}>
            {STILLS.slice(band < 2 ? 0 : 5, band < 2 ? 5 : 10).map((q, i) => {
              const x = 108 + i * 216;
              return (
                <Lit key={i} plan={PLAN} at={atOfPx(VIEW, x, FLOOR)} id={`s${band}${i}`} dim={false} edge={2} shadow={false}>
                  {q.sit ? <FloorActor act="sitDown" t={t} t0={-30} look={q.b.look} x={x} y={y} scale={SK} seed={41} />
                    : <LampRig pose="idle" {...q.b} t={t} seed={41 + i} x={x} y={y} scale={SK} autoPose={false} darts={false} weight={false} acting={[[-1, 'neutral']]} {...(q.rig?.(x, y, t) ?? {})} />}
                </Lit>);
            })}
          </LampstandStyle>
          {label && STILLS.slice(band < 2 ? 0 : 5, band < 2 ? 5 : 10).map((q, i) => <text key={i} x={108 + i * 216} y={470} textAnchor="middle" fontFamily="Montserrat, Arial, sans-serif" fontWeight={700} fontSize={19} fill="#1B1611">{q.name}</text>)}
          {label && <text x={14} y={34} fontFamily="Montserrat, Arial, sans-serif" fontWeight={800} fontSize={28} fill="#1B1611">{now ? 'NEW' : 'TODAY'}</text>}
        </g>);
    })}
  </LampstandStyle>
);
export const LifeStage2Walk: React.FC<WalkSheetProps> = ({view, who, label = true, still = false, control = false}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig(), t = frame / fps;
  if (still) return <AbsoluteFill style={{background: '#EADBB8'}}><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}><StillSheet t={t} label={label} control={control} /></svg></AbsoluteFill>;
  return (
    <AbsoluteFill style={{background: '#EADBB8'}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <LampstandStyle people="2027">
          {[false, true].map((now, i) => (
            <g key={i}>
              <clipPath id={`lw${i}`}><rect x={0} y={i * ROW} width={W} height={ROW} /></clipPath>
              <g clipPath={`url(#lw${i})`}><g transform={`translate(0 ${i * ROW})`}><Row t={t} view={view} who={who} now={now} />
                {label && <text x={90} y={90} fontFamily="Montserrat, Arial, sans-serif" fontWeight={800} fontSize={44} fill="#1B1611">{now ? 'NEW' : 'TODAY'}</text>}</g></g>
            </g>
          ))}
        </LampstandStyle>
      </svg>
    </AbsoluteFill>
  );
};

/* FROM BEHIND (LifeStage2Back): free arms that do not hang as twins. Top: one man, three seeds. Bottom: a short tunic, a woman in a
   mantle, a man in a himation. now=false = as before (no rest from behind), now=true = the calm hang of people="2027". */
const LONG = {...PLAIN, short: undefined, sleeves: 'normal'} as const;
const BACK_MAN = cast({sex: 'm', age: 36, seed: 6420}, {...LONG, robe: '#7D6648', robeShade: '#5E4B33', sleeveColor: '#7D6648'});
const BACK_W = cast({sex: 'f', age: 33, seed: 6421}, {robe: '#4E6E72', robeShade: '#395255', sleeveColor: '#4E6E72', head: 'mantle', headColor: '#C98F62', headShade: '#A37046'});
const BACK_H = cast({sex: 'm', age: 52, role: 'merchant', seed: 6422}, {...LONG, robe: '#C9B27E', robeShade: '#A48D58', sleeveColor: '#C9B27E', himation: '#4E5F46', beardRear: 'full'});
const BACKS: {b: Body; seed: number; x: number; y: number}[] = [
  {b: BACK_MAN, seed: 1, x: 200, y: 960}, {b: BACK_MAN, seed: 2, x: 540, y: 960}, {b: BACK_MAN, seed: 3, x: 880, y: 960},
  {b: MAN, seed: 4, x: 200, y: 1840}, {b: BACK_W, seed: 5, x: 540, y: 1840}, {b: BACK_H, seed: 6, x: 880, y: 1840}];
export const LifeStage2Back: React.FC<{now: boolean}> = ({now}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig(), t = frame / fps;
  return (
    <AbsoluteFill style={{background: '#EADBB8'}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <LampstandStyle people="2027">
          {BACKS.map(({b, seed, x, y}, i) => (
            <Lit key={i} plan={PLAN} at={atOfPx(VIEW, x, FLOOR)} id={`b${i}`} dim={false} edge={2} shadow={false}>
              <LampRig back pose="idle" {...b} t={t} seed={seed} x={x} y={y} scale={0.98} autoPose={false} darts={false} weight={false} acting={[[-1, 'neutral']]} {...(now ? {} : {rest: false as const})} />
            </Lit>))}
        </LampstandStyle>
      </svg>
    </AbsoluteFill>
  );
};
