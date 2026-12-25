/* LifeStage2Clip (stage 2, how alive the people are, 2026-12-25): the PROOF CLIPS.
   The same seven shots, the way people are animated TODAY against the NEW way. Nothing here is used by a video.

   props  shot 1 TALK · 2 WAIT · 3 GROUP · 4 WALK · 5 CLOTH · 6 HOLY · 7 BACK
          side 'today' | 'new' | 'auto' | 'both' (auto = the TODAY side, word for word, inside <LampstandStyle life="own">; both = today in the top half, new in the bottom half, the same staging at the same size)
          label  TODAY / NEW (and A, B, C in shot 4)
          variant  shot 4: 'bare' = a short tunic, bare legs · shot 5: 'wind' = one wind on both sides
          row  shot 4 only: draw one row large, with a camera that travels with the man (to look at the legs)
               0 | 1 | 2 = the step trial A, B, C (no knee, as it was drawn for the pick) · 'before' | 'now' = one half of the pair below
   shot 4, side 'both', no row = THE DECISION: TODAY (the word as it was: no knee, step 150) over NEW (the word now: the knee from the
          bundle, step LAMP_STEP_2027). Any other side without a row = the three trial rows A, B, C.
   TODAY and AUTO are held at the word as it was on the morning of 2026-12-25 (`WORD` below), because the bundle has gained
   `life` and `legs` since. NEW takes the bundle as it is.

   HOW A SHOT IS BUILT: one component of (t, side). The places, sizes, clothes and camera are shared; only the block marked
   NEW LIFE may differ between the two sides. TODAY = how the two newest finished videos write a bystander: one constant
   `acting` cue (or two), a fixed turn, pitch and aim, the bundle of TODAY below, a typed move = one eased value, and people
   who react do it on the same frame. */
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {LAMP_STEP_2027, LampRig, LampstandStyle, lampLook, type LampRigProps} from '../../engine/Lampstand';
import type {Look} from '../../characters/Person';
import {castPerson, castRig2027, type CastSpec} from '../../characters/Casting';
import {PROPORTIONS, figureFit} from '../../characters/Proportions';
import {CHRIST} from '../../characters/cast';
import {Lit, atOfPx, viewFromFigure} from '../../engine/light/LightKit';
import {lightPlan} from '../../engine/light/LightPlan';
import {locoRig, planRoute, routeAt} from '../../engine/motion/Locomotion';
import {WIND_PRESETS, makeWind} from '../../engine/secondary/WindField';
import type {PersonLife} from '../../engine/life';
import {KitProp} from '../../props/kit/PropKit';
import {BACK_TURN, GROUP_AT, GROUP_TURN, HOLY_AT, HOLY_HAND, HOLY_LOOK, LINE_HOLY, LINE_TALK, STAGE2_LIFE as LIFE, TALK_AT, WAIT_AT, type GK, type Line} from './LifeStage2Specs';
export {BACK_TURN, GROUP_AT, GROUP_TURN, HOLY_AT, HOLY_HAND, HOLY_LOOK, LINE_HOLY, LINE_TALK, TALK_AT, WAIT_AT, wordsInClip} from './LifeStage2Specs';
import {HillsLake, Wall, type BackProps} from './LifeStage2Backs';

export type LifeSide = 'today' | 'new' | 'auto';
export type LifeClipProps = {shot: 1 | 2 | 3 | 4 | 5 | 6 | 7; side: LifeSide | 'both'; label: boolean; variant?: 'plain' | 'bare' | 'wind'; row?: 0 | 1 | 2 | 'before' | 'now'};
type ShotP = {t: number; side: LifeSide; uid: string; variant: 'plain' | 'bare' | 'wind'};

const W = 1080, H = 1920;
/** what each side says beside people="2027": TODAY = the word without the two looks it gained later, AUTO = only the own life */
const WORD: Record<LifeSide, {life?: 'own' | false; legs?: false}> = {today: {life: false, legs: false}, auto: {life: 'own', legs: false}, new: {}};
/** the band of the full frame that every shot is staged in: a half window (1080 x 940) shows exactly this */
const BAND_Y = 420, BAND_H = 940;
const ease = (u: number) => { const x = Math.max(0, Math.min(1, u)); return x * x * (3 - 2 * x); };
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** one typed, eased move: from a to b, starting at t0, d seconds long */
const typed = (t: number, t0: number, d: number, a: number, b: number) => mix(a, b, ease((t - t0) / d));

/* ---------------------------------------------------------------- how a bystander is written today */
/** the bundle of the Nicholas shots; the rig's own blink stays ON */
const TODAY = {autoPose: false, darts: false, weight: false} as const;
/** the Baptism pattern for Christ */
const TODAY_HOLY = {holy: true, blinks: false, darts: false, weight: false, autoPose: false, life: {blink: 0}} as const;

/* ---------------------------------------------------------------- the people (new faces, none of an old video's cast) */
type Body = ReturnType<typeof castRig2027>;
const cast = (spec: Omit<CastSpec, 'era' | 'people'>, over: Partial<Look> = {}): Body => {
  const r = castRig2027(castPerson({era: 'herodianJudea', people: 'israelite', ...spec}));
  return {...r, look: {...r.look, feet: '#6A4A2E', ...over, face: {...r.look.face, ...(over.face ?? {})}}};
};
const LONG = {short: undefined, sleeves: 'normal', hairStyle: 'short', stripes: undefined} as const;
/** no mantle: then no mantle corners, so no tassels and no woven corner marks */
const NO_MANTLE = {himation: undefined, tassels: undefined, gammadia: undefined} as const;
const YOUTH = cast({sex: 'm', age: 22, role: 'craftsman', seed: 6101}, {...LONG, robe: '#4F7A78', robeShade: '#3A5C5B', sleeveColor: '#4F7A78', ...NO_MANTLE, head: 'none', beard: 'none'});
const OLD_MAN = cast({sex: 'm', age: 71, seed: 6102}, {...LONG, robe: '#B98A55', robeShade: '#94693A', sleeveColor: '#B98A55', himation: '#6B4A5C', head: 'none'});
const LISTENER_W = cast({sex: 'f', age: 41, seed: 6103}, {robe: '#8C4F43', robeShade: '#6B3930', sleeveColor: '#8C4F43', head: 'mantle', headColor: '#D8C49A', headShade: '#B59F73'});
const SERVANT = cast({sex: 'm', age: 27, role: 'servant', seed: 6204}, {...LONG, robe: '#A9A074', robeShade: '#857C53', sleeveColor: '#A9A074', ...NO_MANTLE, head: 'none', belt: '#5A3A22'});
const G1 = cast({sex: 'm', age: 44, role: 'farmer', seed: 6301}, {...LONG, robe: '#6E7F4E', robeShade: '#535F39', sleeveColor: '#6E7F4E', ...NO_MANTLE, head: 'none'});
const G2 = cast({sex: 'f', age: 30, seed: 6302}, {robe: '#3F6A86', robeShade: '#2F5067', sleeveColor: '#3F6A86', head: 'mantle', headColor: '#E3D3AE', headShade: '#BFAC82'});
const G_CHILD = cast({sex: 'f', age: 7, seed: 6303}, {robe: '#D08A4E', robeShade: '#AB6C36', sleeveColor: '#D08A4E'});
const G4 = cast({sex: 'm', age: 68, seed: 6304}, {...LONG, robe: '#D9CBAA', robeShade: '#B3A27C', sleeveColor: '#D9CBAA', himation: '#7A4B3A', head: 'none'});
const G5 = cast({sex: 'm', age: 19, role: 'shepherd', seed: 6305}, {...LONG, robe: '#9C5F3C', robeShade: '#784528', sleeveColor: '#9C5F3C', ...NO_MANTLE, head: 'none', beard: 'none'});
const G6 = cast({sex: 'f', age: 63, seed: 6306}, {robe: '#6A5A78', robeShade: '#50435C', sleeveColor: '#6A5A78', head: 'mantle', headColor: '#A98F86', headShade: '#866E66'});
const WALKER = cast({sex: 'm', age: 38, role: 'traveller', seed: 6401}, {...LONG, robe: '#5B7186', robeShade: '#435567', sleeveColor: '#5B7186', ...NO_MANTLE, head: 'none', belt: '#4A2E1A'});
const WALKER_BARE = cast({sex: 'm', age: 33, role: 'fisherman', seed: 6402}, {short: true, hairStyle: 'short', stripes: undefined, robe: '#B08A50', robeShade: '#8A6936', sleeveColor: '#B08A50', ...NO_MANTLE, head: 'none', belt: '#4A2E1A'});
const MANTLED = cast({sex: 'm', age: 52, role: 'merchant', seed: 6501}, {...LONG, robe: '#C9B27E', robeShade: '#A48D58', sleeveColor: '#C9B27E', himation: '#4E5F46', head: 'none', beard: 'long'});
const HEAR_L = cast({sex: 'm', age: 36, seed: 6601}, {...LONG, robe: '#7D6648', robeShade: '#5E4B33', sleeveColor: '#7D6648', ...NO_MANTLE, head: 'none'});
const HEAR_R = cast({sex: 'f', age: 33, seed: 6602}, {robe: '#4E6E72', robeShade: '#395255', sleeveColor: '#4E6E72', head: 'mantle', headColor: '#8D7898', headShade: '#695874'});
const LAKE_MAN = cast({sex: 'm', age: 47, role: 'fisherman', seed: 6701}, {...LONG, robe: '#8A5A4A', robeShade: '#684033', sleeveColor: '#8A5A4A', ...NO_MANTLE, head: 'none', beard: 'none'});
/** JESUS as in the newest video (src/baptism/BaptismCast.tsx): dark red tunic, blue cloak, no halo */
const JESUS: Look = lampLook({...CHRIST, feet: '#6A4A2E'} as Look);

/* ---------------------------------------------------------------- one light for everyone: the sun high on the left, a little behind the camera */
const FLOOR_Y = 1300;
const VIEW = viewFromFigure(540, FLOOR_Y, 1);
const PLAN = lightPlan({view: VIEW, from: {az: -128, height: 52, kind: 'sun'}, floor: '#D9BE8C'});
type FigP = LampRigProps & {id: string; at?: [number, number]; /** the cast shadow on the floor (off where the floor is a thin strip) */ cast?: boolean};
/** a person on the floor at (x, y), in the shot's one light */
const Fig: React.FC<FigP> = ({id, at, cast = true, ...p}) => (
  <Lit plan={PLAN} at={atOfPx(VIEW, at?.[0] ?? p.x ?? 0, at?.[1] ?? p.y ?? FLOOR_Y)} id={id} dim={false} edge={2} shadow={cast}><LampRig pose="idle" {...p} /></Lit>
);
type Live = Partial<LampRigProps>;
/** a person's life from the engine, with the SAME seed as in the spec (the rest attitude and the small habits must agree) */
const own = (L: PersonLife): Live => ({alive: L, seed: L.seed});

/* ---------------------------------------------------------------- the voices: the narrator's own takes (LifeStage2Specs.ts), with the mouth cues made for them */
const lipOf = (l: Line) => (t: number) => { const a = t - l.at + l.from; if (a < l.from - 0.04 || a > l.to + 0.04) return 'X'; return l.cues.find((c) => a >= c.start && a < c.end)?.value ?? 'X'; };
const lineEnd = (l: Line) => l.at + l.to - l.from;
const Voice: React.FC<{l: Line}> = ({l}) => {
  const {fps} = useVideoConfig(), pre = 0.08, a = Math.round((l.at - pre) * fps), n = Math.round((l.to - l.from + pre + 0.16) * fps);
  return <Sequence from={a} durationInFrames={n}><Audio src={staticFile(l.src)} startFrom={Math.round((l.from - pre) * fps)} volume={(f) => Math.min(1, (f + 1) / 2, (n - f) / 4)} /></Sequence>;
};

/* ================================================================================================ 1. TALK */
const talkLip = lipOf(LINE_TALK), TALK_END = lineEnd(LINE_TALK);
const Talk: React.FC<ShotP> = ({t, side, uid}) => {
  const today: Record<'youth' | 'old' | 'woman', Live> = {
    youth: {...TODAY, acting: [[-1, 'gentle']], turn: 0.5, pitch: 0.02, aim: [0.7, 0.05], hands: {l: [-104, -232], r: [119, -292]}, elbows: {r: [122, -330]}, trueHand: {l: {kind: 'relaxed', roll: 30}, r: {kind: 'open', point: 60, palm: [180, 74]}}},
    old: {...TODAY, acting: [[-1, 'sad', 0.6], [TALK_END, 'gentle', 0.5]], turn: -0.5, pitch: 0.08, aim: [-0.7, 0.05]},
    woman: {...TODAY, acting: [[-1, 'concern', 0.6], [TALK_END, 'gentle', 0.5]], turn: -0.3, pitch: 0.05, aim: [-0.5, 0.1], hands: {l: [-104, -230], r: [101, -234]}, trueHand: {l: {kind: 'relaxed', roll: 30}, r: {kind: 'relaxed', roll: 30}}},
  };
  // ---------------- NEW LIFE (shot 1): who speaks, who looks where: the spec TALK in LifeStage2Specs.ts. The typed hand of TODAY is gone here: the engine's talking hand does it
  const live: Record<'youth' | 'old' | 'woman', Live> = side !== 'new' ? today : {youth: {turn: 0.25, viseme: undefined, ...own(LIFE.talk.youth)}, old: {turn: -0.25, ...own(LIFE.talk.old)}, woman: {turn: 0, ...own(LIFE.talk.woman)}};
  // ----------------------------------------------------
  const A = TALK_AT;
  return (
    <>
      <Wall uid={uid} />
      <Fig id={`${uid}w`} {...LISTENER_W} t={t} seed={13} x={A.woman[0]} y={A.woman[1]} scale={0.84} {...live.woman} />
      <Fig id={`${uid}o`} {...OLD_MAN} t={t} seed={12} x={A.old[0]} y={A.old[1]} scale={0.95} {...live.old} />
      <Fig id={`${uid}y`} {...YOUTH} t={t} seed={11} x={A.youth[0]} y={A.youth[1]} scale={0.98} viseme={talkLip(t)} {...live.youth} />
    </>
  );
};

/* ================================================================================================ 2. WAIT */
const Wait: React.FC<ShotP> = ({t, side, uid}) => {
  const today: Live = {...TODAY, acting: [[-1, 'neutral']], turn: 0.2, pitch: 0.06, aim: [0.3, 0.1]};
  // ---------------- NEW LIFE (shot 2): the spec WAIT
  const live: Live = side !== 'new' ? today : {turn: -0.08, ...own(LIFE.wait.servant)};
  // ----------------------------------------------------
  return (
    <>
      <Wall uid={uid} door />
      <KitProp id="stoneJar" x={800} groundY={1286} k={1.14} exact />
      <Fig id={`${uid}s`} {...SERVANT} t={t} seed={21} x={WAIT_AT.servant[0]} y={WAIT_AT.servant[1]} scale={1.12} {...live} />
    </>
  );
};

/* ================================================================================================ 3. GROUP */
const GROUP_WHO: Record<GK, [Body, number]> = {father: [G1, 31], mother: [G2, 32], child: [G_CHILD, 33], elder: [G4, 34], youth: [G5, 35], widow: [G6, 36]};
const Group: React.FC<ShotP> = ({t, side, uid}) => {
  // today: all six turn head and eyes on the same frame with the same ease
  const k = ease((t - GROUP_TURN) / 0.45);
  const look = (turn: number, cue: string): Live => ({...TODAY, acting: [[-1, cue], [GROUP_TURN, 'wonder', 0.6]] as LampRigProps['acting'], turn: mix(turn, -0.5, k), pitch: 0.02, aim: [mix(0.75, -0.75, k), 0.05]});
  const today: Record<GK, Live> = {father: look(0.45, 'solemn'), mother: look(0.4, 'gentle'), child: look(0.5, 'gentle'), elder: look(0.45, 'solemn'), youth: look(0.5, 'neutral'), widow: look(0.4, 'concern')};
  // ---------------- NEW LIFE (shot 3): the spec GROUP
  const on = (k: GK): Live => ({turn: -0.12, ...own(LIFE.group[k])});
  const live: Record<GK, Live> = side !== 'new' ? today : {father: on('father'), mother: on('mother'), child: on('child'), elder: on('elder'), youth: on('youth'), widow: on('widow')};
  // ----------------------------------------------------
  return (
    <>
      <HillsLake uid={uid} lake={false} />
      {(Object.keys(GROUP_AT) as GK[]).map((n) => { const [x, y, s] = GROUP_AT[n], [body, seed] = GROUP_WHO[n]; return <Fig key={n} id={`${uid}${n}`} {...body} t={t} seed={seed} x={x} y={y} scale={s} {...live[n]} />; })}
    </>
  );
};

/* ================================================================================================ 4. WALK on the grown body */
/** step limits: A = today, B = longer, C = the full real step of the old body */
export const WALK_STEPS = [150, 172, 186] as const;
/** THE LEG. The rig's hip is 236 units up in the figure's OWN drawing units. The grown body is drawn `fit` times larger (its head is
 *  smaller, its standing height is kept), so in the units of the scene its leg is 236 x fit = 255. Routes are planned in the units of
 *  the scene (LampRig divides the feet by `fit` again), so the plan gets that leg. */
export const legOf = (b: Body) => 236 * figureFit({heightK: b.heightK, age: b.age}, PROPORTIONS.grown);
const SIDE_YAW = 78;
const walkOf = (b: Body, maxStep: number) => planRoute({t0: -2, x0: 0, legs: [{to: 6000, style: 'normal', maxStep}], legU: legOf(b)});
const WALK_ROUTES = {plain: WALK_STEPS.map((m) => walkOf(WALKER, m)), bare: WALK_STEPS.map((m) => walkOf(WALKER_BARE, m))};
const Rows: React.FC<{t: number; bare: boolean; label: boolean; row?: number}> = ({t, bare, label, row}) => {
  const body = bare ? WALKER_BARE : WALKER, routes = WALK_ROUTES[bare ? 'bare' : 'plain'], one = row !== undefined;
  const S = one ? 1.3 : 0.52;
  return (
    <>
      {WALK_STEPS.map((_, i) => {
        if (one && i !== row) return null;
        const route = routes[i], x0 = routeAt(route, 0).x, f = routeAt(route, t, {sideYaw: SIDE_YAW}), gy = one ? 1360 : 590 + i * 440;
        // three rows: the camera stands still and each man walks in from the left. One row: the camera travels with him at his mean speed
        const v = route.runs[0].gait.speed, ox = one ? 540 - (x0 + v * t) * S : 50 - x0 * S;
        const r = locoRig(f, {scale: S, groundY: gy, originX: ox, robeStride: true});
        return (
          <g key={i}>
            <rect x={0} y={gy - 14 * S} width={W} height={one ? 600 : 74} fill="#CDB07E" /><rect x={0} y={gy - 14 * S} width={W} height={5} fill="#A98B58" />
            {Array.from({length: 46}).map((_q, j) => { const px = ((j * 211 + (one ? ox : 0)) % 9706 + 9706) % 9706 - 60; return px < W + 40 ? <ellipse key={j} cx={px} cy={gy + 26 * S + ((j * 37) % 22) * S} rx={(9 + (j % 4) * 4) * S} ry={(4 + (j % 3)) * S} fill="#A98B58" /> : null; })}
            <Fig id={`w${i}`} {...body} t={t} seed={41} cast={false} {...TODAY} acting={[[-1, 'neutral']]} {...r} />
            {label && <text x={96} y={gy - 300} fontFamily="Montserrat, Arial, sans-serif" fontWeight={800} fontSize={44} fill="#1B1611">{'ABC'[i]}</text>}
          </g>
        );
      })}
    </>
  );
};

/** THE DECISION, one man large, the camera travels with him at his own mean speed (the stones on the ground show how far he gets) */
const DECISION = {before: {plain: walkOf(WALKER, WALK_STEPS[0]), bare: walkOf(WALKER_BARE, WALK_STEPS[0])}, now: {plain: walkOf(WALKER, LAMP_STEP_2027), bare: walkOf(WALKER_BARE, LAMP_STEP_2027)}};
const WalkOne: React.FC<{t: number; bare: boolean; now: boolean}> = ({t, bare, now}) => {
  const route = DECISION[now ? 'now' : 'before'][bare ? 'bare' : 'plain'], f = routeAt(route, t, {sideYaw: SIDE_YAW}), S = 1.08, gy = 1286;
  const ox = 540 - (routeAt(route, 0).x + route.runs[0].gait.speed * t) * S;
  return (
    <>
      <rect x={0} y={gy - 16} width={W} height={H - gy + 16} fill="#CDB07E" /><rect x={0} y={gy - 16} width={W} height={5} fill="#A98B58" />
      {Array.from({length: 46}).map((_q, j) => { const px = ((j * 211 + ox) % 9706 + 9706) % 9706 - 60; return px < W + 40 ? <ellipse key={j} cx={px} cy={gy + 28 + ((j * 37) % 34)} rx={9 + (j % 4) * 4} ry={4 + (j % 3)} fill="#A98B58" /> : null; })}
      <Fig id={now ? 'wn' : 'wt'} {...(bare ? WALKER_BARE : WALKER)} t={t} seed={41} cast={false} {...TODAY} acting={[[-1, 'neutral']]} {...locoRig(f, {scale: S, groundY: gy, originX: ox, robeStride: true})} />
    </>
  );
};

/* ================================================================================================ 5. CLOTH */
const CL_S = 1.04, CL_Y = 1300, CL_STOP = 540;
const CL_LEG = legOf(MANTLED);
const CL_ROUTE = (() => {
  // the walk ends at the middle; it is under way at frame 0 (t0 is before the clip), so frame 0 is never the rest pose
  const plan = (t0: number) => planRoute({t0, x0: (-420) / CL_S, legs: [{to: CL_STOP / CL_S, style: 'normal', maxStep: 172}], legU: CL_LEG});
  const r0 = plan(0); return plan(1.75 - r0.tEnd);
})();
const CL_BACK = 2.3;
/** the head turns first, then the eyes go on over the shoulder; he stays there and settles */
const clothHead = (t: number) => ({turn: typed(t, CL_BACK, 0.62, 0.55, -0.72), tilt: typed(t, CL_BACK + 0.1, 0.7, 0, -4), look: typed(t, CL_BACK + 0.38, 0.4, 0.5, -0.85)});
const clothMotion = (t: number): [number, number] => { const f = routeAt(CL_ROUTE, t); return [f.x * CL_S, CL_Y]; };
const CL_WIND = makeWind({...WIND_PRESETS.breeze, mean: 1.8, dir: 0, seed: 5});
const Cloth: React.FC<ShotP> = ({t, side, uid, variant}) => {
  const f = routeAt(CL_ROUTE, t), r = locoRig(f, {scale: CL_S, groundY: CL_Y, front: true}), h = clothHead(t);
  const live: Live = {...TODAY, acting: [[-1, 'neutral'], [CL_BACK, 'concern', 0.5]], ...r, turn: h.turn, tilt: h.tilt, aim: [h.look, 0.05], ...(variant === 'wind' ? {wind: CL_WIND} : {})};
  // ---------------- NEW (shot 5): the SAME motion, with the cloth on. The cloth reads the history, so it gets the path, the feet and the head as functions of time
  // `feet` is NOT given: with a planned stride (foot 52 + 86 units out, the hem's corner at 138) the foot's circle passes the corner,
  // the solver throws the corner to the other side and the whole skirt buckles into a zigzag (seen 2026-12-25; src/engine/secondary/Garments.ts, `circles`)
  const on: Live = side === 'new' ? {motion: clothMotion, cloth: {fabric: 'wool', t0: -1.5, track: (tt) => { const hh = clothHead(tt); return {head: {rot: hh.tilt + hh.turn * 3}}; }}} : {};
  // ----------------------------------------------------
  return (
    <>
      <Wall uid={uid} />
      <Fig id={`${uid}c`} {...MANTLED} t={t} seed={51} {...live} {...on} />
    </>
  );
};

/* ================================================================================================ 6. HOLY */
const holyLip = lipOf(LINE_HOLY);
const Holy: React.FC<ShotP> = ({t, side, uid}) => {
  const k = ease((t - HOLY_LOOK) / 1.0), up = ease((t - HOLY_HAND) / 0.9);
  // today: the look change and the hand are typed, one eased value each
  const today: Record<'jesus' | 'left' | 'right', Live> = {
    jesus: {...TODAY_HOLY, acting: [[-1, 'peaceful']], turn: mix(-0.34, 0.34, k), pitch: 0.12, aim: [mix(-0.5, 0.5, k), 0.35],
      hands: {l: [-106, -222], r: [mix(105, 150, up), mix(-218, -334, up)]}, elbows: {r: [mix(124, 130, up), mix(-330, -330, up)]},
      trueHand: {l: {kind: 'relaxed', roll: 30}, r: up > 0.35 ? {kind: 'open', point: 40, palm: [180, 74]} : {kind: 'relaxed', roll: 30}}},
    left: {...TODAY, acting: [[-1, 'neutral']], turn: 0.25, pitch: -0.1},
    right: {...TODAY, acting: [[-1, 'neutral']], turn: -0.25, pitch: -0.1},
  };
  // ---------------- NEW LIFE (shot 6): the spec HOLY
  const live: Record<'jesus' | 'left' | 'right', Live> = side !== 'new' ? today : {jesus: {holy: true, turn: 0, viseme: undefined, ...own(LIFE.holy.jesus)}, left: {turn: 0.15, ...own(LIFE.holy.left)}, right: {turn: -0.15, ...own(LIFE.holy.right)}};
  // ----------------------------------------------------
  const A = HOLY_AT;
  return (
    <>
      <HillsLake uid={uid} lake={false} low />
      <Fig id={`${uid}j`} look={JESUS} t={t} seed={61} x={A.jesus[0]} y={A.jesus[1]} scale={A.jesus[2]} viseme={holyLip(t)} {...live.jesus} />
      <Fig id={`${uid}l`} {...HEAR_L} back t={t} seed={62} x={A.left[0]} y={A.left[1]} scale={A.left[2]} {...live.left} />
      <Fig id={`${uid}r`} {...HEAR_R} back t={t} seed={63} x={A.right[0]} y={A.right[1]} scale={A.right[2]} {...live.right} />
    </>
  );
};

/* ================================================================================================ 7. BACK */
const Back: React.FC<ShotP> = ({t, side, uid}) => {
  // today: a small typed turn of the head to the left and back. (`back` + `turn` draws no turn at all; the turned view does. -179.5 = from behind, toward screen left; +180 would flip sign on the way and throw the body round)
  const k = ease((t - BACK_TURN) / 0.6) - ease((t - BACK_TURN - 1.5) / 0.7);
  const today: Live = {...TODAY, yaw: -179.5 + 52 * k, bodyYaw: -179.5, acting: [[-1, 'neutral']], pitch: -0.05, hands: {l: [-104, -226], r: [103, -221]}, trueHand: {l: {kind: 'relaxed', roll: 30, mirror: true}, r: {kind: 'relaxed', roll: 30, mirror: true}}};
  // ---------------- NEW LIFE (shot 7): the spec BACK. The head turn is OUT (2026-12-25): in the turned view (`yaw`) the ear floats as a loose oval
  // in the hair, the far ear goes in one frame, and a weight shift slides the arms off the shoulders. So: the plain `back` view, which shows no turn
  const live: Live = side !== 'new' ? today : {back: true, turn: 0, ...own(LIFE.back.man)};
  // ----------------------------------------------------
  return (
    <>
      <HillsLake uid={uid} lake wall />
      <Fig id={`${uid}b`} {...LAKE_MAN} t={t} seed={71} x={520} y={1310} scale={1.08} {...live} />
    </>
  );
};

/* ================================================================================================ the clip */
const SHOTS: Record<number, React.FC<ShotP>> = {1: Talk, 2: Wait, 3: Group, 5: Cloth, 6: Holy, 7: Back};
const Tag: React.FC<{y: number; children: string}> = ({y, children}) => (
  <g><rect x={90} y={y} width={children.length * 30 + 38} height={54} rx={10} fill="#1B1611" opacity={0.82} />
    <text x={107} y={y + 40} fontFamily="Montserrat, Arial, sans-serif" fontWeight={800} fontSize={36} fill="#FBF3DF">{children}</text></g>
);
export const LifeStage2Clip: React.FC<LifeClipProps> = ({shot, side, label, variant = 'plain', row}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig(), t = frame / fps, C = SHOTS[shot];
  const rows = shot === 4 && (typeof row === 'number' || (row === undefined && side !== 'both')), bare = variant === 'bare';
  const one = (s: LifeSide) => (
    <LampstandStyle people="2027" close={shot === 6} {...WORD[s]}>{shot === 4 ? <WalkOne t={t} bare={bare} now={s === 'new'} /> : <C t={t} side={s} uid={s} variant={variant} />}</LampstandStyle>
  );
  return (
    <AbsoluteFill style={{background: '#EADBB8'}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        {rows ? <LampstandStyle people="2027" {...WORD.today}><Rows t={t} bare={bare} label={label} row={row as number | undefined} /></LampstandStyle>
          : row !== undefined && shot === 4 ? one(row === 'now' ? 'new' : 'today')
            : side !== 'both' ? one(side)
              : (['today', 'new'] as LifeSide[]).map((s, i) => { const y0 = i * (H - BAND_H); return (
                <g key={s}>
                  <clipPath id={`win${i}`}><rect x={0} y={y0} width={W} height={BAND_H} /></clipPath>
                  <g clipPath={`url(#win${i})`}><g transform={`translate(0 ${y0 - BAND_Y})`}>{one(s)}</g></g>
                  {label && <Tag y={y0 + 26}>{s === 'today' ? 'TODAY' : 'NEW'}</Tag>}
                </g>); })}
        {side === 'both' && !rows && row === undefined && <rect x={0} y={BAND_H} width={W} height={H - 2 * BAND_H} fill="#1B1611" />}
        {side !== 'both' && shot !== 4 && label && <Tag y={270}>{side.toUpperCase()}</Tag>}
      </svg>
      {shot === 1 && <Voice l={LINE_TALK} />}
      {shot === 6 && <Voice l={LINE_HOLY} />}
    </AbsoluteFill>
  );
};
export type {BackProps};
