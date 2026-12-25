/* CROWD 3D — draws a planned crowd (Crowd.ts) on the floor of a 3D set (Ultra T22, 2026-12-19, opt-in).

     const plan = useMemo(() => planCrowd({...}), []);
     <HeroSetShot ... characters={(cam) => [...heroes, ...crowdChars3(plan, t, cam)]} />

   Each person is a `Char3`: projected through the shot's camera, sorted by depth with the story's own people, with a floor
   shadow from the set's light. Near people are full Lampstand rigs (cast looks, planned walks, loads in the hand, talking
   gestures, small mannerisms); people drawn smaller than `lodPx` become simple far figures, which is what the eye sees at
   that size anyway. The small stories are drawn here too: a boat crossing, a child after a goat, a woman drawing water,
   a led animal, doves on the paving.

   Rules this file keeps: nobody is drawn looking at the lens (the plan gives the turn); a hand that carries comes from the
   hand planner (prop kit `heldKit`); a walker's feet follow the planned footprints, shortened by how much of the walk lies
   across the picture; extras are a little less colourful than the story's people, and paler with distance. */
/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import type {Char3, V3} from '../Stylized3DEnvironment';
import {LampRig, LampstandStyle, lampLook, lampMannerisms, useGrownPeople} from '../Lampstand';
import {type Look, type Pose} from '../../characters/Person';
import {castRig, castRig2027} from '../../characters/Casting';
import {figureFit} from '../../characters/Proportions';
import {PHARISEE, SCRIBE, TEMPLE_PRIEST, LEVITE} from '../../lore/loreCast';
import {locoRig, planRoute, routeAt, type Route, type RouteLeg} from '../motion/Locomotion';
import {heldKit, KitProp, propChar3} from '../../props/kit/PropKit';
import {rigProps} from '../hands/TwoHands';
import {FarPerson, GalileeBoat} from './BackgroundLife';
import {castExtras} from './Extras';
import {floatAt} from '../physics/Float';
import {FloorActor} from '../motion/Transitions';
import {QUADS, planQuad, quadAt, quadPose, young, type QuadRoute} from '../animals/Quad';
import {QuadAnimal, quadScreen, type QuadView} from '../animals/QuadRig';
import {idleAt, leadQuad, ropePath} from '../animals/AnimalLife';
import {BIRDS, birdWalk} from '../animals/Creatures';
import {BirdArt} from '../animals/CreatureArt';
import {h01} from './Ground2D';
import {drawnHeight} from '../light/ShapedShadow';
import {crowdAt, crowdProject, camFloor, floorY, gazeFor, wellStand, type CrowdCam, type CrowdPerson, type CrowdPlan, type LoreKind, type P2, type PersonNow, type Story, type Carry} from './Crowd';

const INK = '#1B1611', U = 400;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const smooth = (x: number) => { const c = clamp(x); return c * c * (3 - 2 * c); };
const LORE: Record<LoreKind, Look> = {pharisee: PHARISEE, scribe: SCRIBE, priest: TEMPLE_PRIEST, levite: LEVITE};
const REST = {l: [-104, -218] as [number, number], r: [104, -218] as [number, number]};

/* ------------------------------------------------ what a person looks like (made once per person) ------------------------------------------------ */
type RigOf = {look: Look; build: number; age: number; heightK: number; headW: number; fit: number};
const rigCache = new WeakMap<CrowdPerson['body'], RigOf>(), rigCache2027 = new WeakMap<CrowdPerson['body'], RigOf>();
/** `grown` (the people of 2027, 2026-12-25): each man his own hairline, beard outline and width (`castRig2027`). His HEIGHT stays the
 *  one the crowd was planned with: the walks and the feet are laid out for it. */
function rigOf(body: CrowdPerson['body'], grown = false): RigOf {
  const cache = grown ? rigCache2027 : rigCache;
  let r = cache.get(body);
  if (!r) {
    const b = body.cast ? grown ? {...castRig2027(body.cast), heightK: castRig(body.cast).heightK} : castRig(body.cast) : {look: lampLook(LORE[body.lore as LoreKind]), build: 1, age: body.age, heightK: 1, headW: 1};
    r = {...b, fit: figureFit({age: b.age, heightK: b.heightK})};
    cache.set(body, r);
  }
  return r;
}
/** does the shot say `people="2027"`? (asked of what the outer style handed down: it reaches people inside a 3D set too) */
const useGrown = useGrownPeople;
/** a story person's rig, chosen by the shot's own word */
const WithRig: React.FC<{body: CrowdPerson['body']; children: (rg: RigOf) => React.ReactElement}> = ({body, children}) => children(rigOf(body, useGrown()));
/** the far figure's few colours, read from the same look */
const farSpec = (body: CrowdPerson['body'], look: Look) => ({
  heightM: body.heightM, female: body.sex === 'f', child: body.child, build: 1, carry: 'none', look,
  far: {skin: look.skin, tunic: look.robe, mantle: look.himation ?? look.headColor ?? look.robe,
    head: look.head === 'mantle' || look.head === 'headcloth' || look.head === 'turban' ? look.headColor ?? look.robe : null,
    headKind: look.head === 'mantle' ? 'mantle' : look.head === 'headcloth' ? 'headcloth' : look.head === 'turban' ? 'turban' : 'bare',
    hair: look.hair ?? '#2A1E16', beard: !!look.beard && look.beard !== 'none', short: !!look.short},
});
/** extras are a little less colourful than the story's people, and paler with distance (brightness and saturation only) */
const mute = (depth: number, o: DrawOpts) => {
  const h = clamp((depth - (o.hazeNear ?? 14)) / ((o.hazeFar ?? 70) - (o.hazeNear ?? 14))) * (o.hazeMax ?? 0.6), s = (o.mute ?? 0.84) * (1 - 0.45 * h);
  return {filter: `saturate(${s.toFixed(3)}) contrast(${(1 - 0.3 * h).toFixed(3)}) brightness(${(1 + 0.1 * h).toFixed(3)})`, haze: h};
};
export type DrawOpts = {
  /** people drawn smaller than this many px become simple far figures (default 84) */ lodPx?: number;
  /** extras' colour strength against the story's people (default 0.84) */ mute?: number;
  /** distance haze: metres where it starts and where it is full, how strong, and its colour for far figures */ hazeNear?: number; hazeFar?: number; hazeMax?: number; hazeColor?: string;
  /** how long the mannerisms are planned for (default the plan's own length + 4 s) */ planTo?: number;
};

/* ------------------------------------------------ things carried ------------------------------------------------ */
const KIT_OF: Partial<Record<Carry, string>> = {basket: 'basket', jug: 'jug', fishBasket: 'fishBasket', staff: 'staff'};
function carryProps(carry: Carry, t: number, seed: number, fit: number, back = false): Record<string, unknown> {
  if (carry === 'headJar') return {extra: () => <g transform={`translate(6 ${-694})`}><KitProp id="waterJar" x={0} groundY={0} k={1} shadow={false} /></g>};
  // a sack: hugged against the body from the front; seen from behind it rides on the back with both hands up at the shoulders. Never across the face.
  if (carry === 'sack') return back
    ? {hands: {l: [-96, -428] as [number, number], r: [96, -428] as [number, number]}, handShape: {l: 'grip', r: 'grip'}, extra: () => <g transform="translate(0 -300) rotate(-6)"><KitProp id="sack" x={0} groundY={0} k={0.74} shadow={false} /></g>}
    : {hands: {l: [-80, -262] as [number, number], r: [80, -262] as [number, number]}, handShape: {l: 'grip', r: 'grip'}, extra: () => <g transform="translate(0 -172)"><KitProp id="sack" x={0} groundY={0} k={0.6} shadow={false} /></g>};
  const id = KIT_OF[carry]; if (!id) return {};
  const h = heldKit(id, {t, seed, side: 'r'}); if (!h) return {};
  void fit;
  return {...rigProps(h.plan), hold: h.hold, holdOver: h.holdOver};
}

/* ------------------------------------------------ one person ------------------------------------------------ */
const mannCache = new WeakMap<CrowdPerson, ReturnType<typeof lampMannerisms>>(), mannCache2027 = new WeakMap<CrowdPerson, ReturnType<typeof lampMannerisms>>();
const poseCache = new WeakMap<CrowdPerson, [number, Pose][]>();
const Figure: React.FC<{p: CrowdPerson; n: PersonNow; x: number; y: number; scale: number; t: number; plan: CrowdPlan; o: DrawOpts}> = ({p, n, x, y, scale, t, plan, o}) => {
  const grown = useGrown(), R = rigOf(p.body, grown), Hpx = scale * 700 * (p.body.heightM / 1.7), m = mute(n.depth, o), b = p.business;
  if (Hpx < (o.lodPx ?? 84)) {
    const phase = n.loco && n.moving ? ((n.loco.d / 300) % 1 + 1) % 1 : 0;
    const face: 1 | -1 | 0 | 'away' = n.view === 'back' ? 'away' : Math.abs(n.across) > 0.45 ? (Math.sign(n.across) as 1 | -1) : 0;
    return <FarPerson x={x} y={y} H={Hpx} spec={farSpec(p.body, R.look) as never} phase={phase} k={n.moving ? 1 : 0} face={face} haze={m.haze} hazeColor={o.hazeColor ?? '#D8CDB8'} t={t} seed={p.seed % 97} />;
  }
  // a man mending a net sits on the ground by it (he sat down long before the shot began)
  if (b.kind === 'work' && b.work === 'mendNet') return <g style={{filter: m.filter}}><LampstandStyle figurePx={Hpx}><FloorActor act="sitDown" t={t} t0={-40} look={R.look} x={x} y={y} scale={scale} seed={p.seed % 997} age={R.age >= 60 ? 'old' : 'adult'} flip={n.turn < 0} /></LampstandStyle></g>;
  const base: Record<string, unknown> = {look: R.look, build: R.build, age: R.age, heightK: R.heightK, headW: R.headW, x, y, scale, t, seed: p.seed % 997, shadow: false,
    back: n.view === 'back', turn: n.turn, pitch: n.pitch, lookX: n.lookX, lookY: n.lookY, talking: n.talking && n.view !== 'back', autoPose: false, viewZoom: 1};
  let extra: Record<string, unknown> = {};
  if (b.kind === 'walk' && n.loco) {
    const f = n.loco, ac = Math.abs(n.across), S = ac >= 0.3 ? Math.sign(n.across) : 1, kf = Math.max(0.1, ac);
    const lr = locoRig(f, {scale, groundY: y, originX: 0, front: true});
    const ft = lr.life.feet, feet = {...ft, l: {...ft.l, fwd: ft.l.fwd * kf}, r: {...ft.r, fwd: ft.r.fwd * kf}, armL: ft.armL * Math.max(kf, 0.4), armR: ft.armR * Math.max(kf, 0.4), travel: S};
    extra = {...carryProps(b.carry, t, p.seed, R.fit, n.view === 'back'), pose: 'idle', weight: false, headAdd: [lr.headAdd[0] * S * kf, lr.headAdd[1]], pitch: Math.max(n.pitch, lr.pitch), life: {...lr.life, feet}};
  } else {
    const mCache = grown ? mannCache2027 : mannCache; let mann = mCache.get(p);
    if (!mann) {
      const says = b.kind === 'talk' || b.kind === 'trade' ? b.says : [];
      mann = lampMannerisms(p.seed % 997, -1, o.planTo ?? plan.dur + 4, {situation: b.kind === 'wait' ? 'waiting' : b.kind === 'pray' ? 'praying' : 'listening', busy: says.map(([a, c]) => [a - 0.3, c + 0.3] as [number, number]),
        beard: !!R.look.beard && R.look.beard !== 'none', build: R.build});
      mCache.set(p, mann);
    }
    if (b.kind === 'talk' || b.kind === 'trade') {
      let poses = poseCache.get(p);
      if (!poses) {
        // a speaker's hands come up a moment before the words and go down as they end; a buyer who listens may think it over
        const think = b.kind === 'trade' && b.part === 'buyer' && h01(p.seed, 31) < 0.5;
        poses = [[-99, think ? 'thinkChin' : 'idle']];
        b.says.forEach(([a, c], i) => { poses!.push([a - 0.25, h01(p.seed, 40 + i) < 0.22 ? 'handOnHeart' : 'explain'], [c - 0.1, think ? 'thinkChin' : 'idle']); });
        poseCache.set(p, poses);
      }
      extra = n.view === 'back' ? {} : {poses, mann};
    } else if (b.kind === 'wait') extra = {...carryProps(b.carry, t, p.seed, R.fit), ...(b.carry === 'none' || b.carry === 'headJar' ? {mann} : {})};
    else if (b.kind === 'pray') extra = {pose: 'idle'};
    else if (b.kind === 'work') {
      if (b.work === 'guard') extra = carryProps('staff', t, p.seed, R.fit);
      else if (b.work === 'sweep') { const h = heldKit('broom', {t, seed: p.seed}); const sw = Math.sin(t * 2.1 + p.seed) * 1.6; extra = h ? {...rigProps(h.plan), hold: h.hold, holdOver: h.holdOver, pitch: 0.16 + sw * 0.02} : {}; }
      else {
        // mending a net: one hand holds the mesh, the other draws the needle out and back (about one stitch every 1.7 s)
        const c = ((t / (1.5 + 0.4 * h01(p.seed, 33)) + h01(p.seed, 34)) % 1), pull = c < 0.55 ? smooth(c / 0.55) : 1 - smooth((c - 0.55) / 0.45);
        // seen from behind, the hands are up on the hanging net at the sides; from the front they work in front of the chest
        extra = n.view === 'back' ? {hands: {l: [-92, -338], r: [96 + 14 * pull, -352 - 22 * pull]}, handShape: {l: 'grip', r: 'grip'}}
          : {hands: {l: [-46, -268], r: [52 + 46 * pull, -282 - 26 * pull]}, handShape: {l: 'grip', r: 'pinch'}};
      }
    }
  }
  return <g style={{filter: m.filter}}><LampstandStyle figurePx={Hpx}><LampRig {...(base as any)} {...(extra as any)} /></LampstandStyle></g>;
};

/* ------------------------------------------------ small stories ------------------------------------------------ */
type StoryRun = {child?: Route; goat?: QuadRoute; man?: Route; led?: QuadRoute; sign: 1 | -1; origin: P2; dir: P2};
const storyCache = new WeakMap<Story, StoryRun>();
function storyRun(st: Story, cam: CrowdCam): StoryRun {
  let r = storyCache.get(st);
  if (r) return r;
  const s = st.spec;
  if (s.kind === 'childChasesGoat') {
    const a = s.path[0], z = s.path[s.path.length - 1], L = Math.hypot(z[0] - a[0], z[1] - a[1]) || 1, dir: P2 = [(z[0] - a[0]) / L, (z[1] - a[1]) / L];
    const sign: 1 | -1 = gazeFor(cam, a, z, 1).across >= 0 ? 1 : -1, t0 = s.t0 ?? 0.6;
    // every stop of the goat, as a distance along the line (rig units, + = to screen right)
    const stops = s.path.slice(1).map((p) => sign * ((p[0] - a[0]) * dir[0] + (p[1] - a[1]) * dir[1]) * U);
    const body = st.bodies[0], fit = figureFit({age: body.age, heightK: body.cast?.heightK ?? 1}), legU = 236 * fit;
    const goatSpec = young(QUADS.goat, 0.72);
    // the goat trots off, stops and looks back; it darts again just before the child arrives (the child never quite catches it)
    const gLegs: {to: number; gait: 'trot'; pause: number}[] = [], cLegs: RouteLeg[] = [];
    let G = t0, gx = 0, C = t0 + 0.45, cx = -sign * 1.6 * U;
    stops.forEach((to, i) => {
      const gDur = planQuad({spec: goatSpec, t0: 0, x0: gx, legs: [{to, gait: 'trot'}]}).tEnd, cTo = to - Math.sign(to - gx) * 0.95 * U;
      const cDur = planRoute({t0: 0, x0: cx, legs: [{to: cTo, style: 'run', maxStep: 300 * fit, speedK: 1.5}], legU, seed: 5}).tEnd;
      const GA = G + gDur, CA = C + cDur, last = i === stops.length - 1, Gn = last ? CA + 30 : Math.max(GA + 0.7, CA - 0.25);
      gLegs.push({to, gait: 'trot', pause: Gn - GA});
      cLegs.push({to: cTo, style: 'run', maxStep: 300 * fit, speedK: 1.5, pause: last ? 30 : Math.max(0.2, Gn + 0.45 - CA)});
      G = Gn; C = Gn + 0.45; gx = to; cx = cTo;
    });
    r = {goat: planQuad({spec: goatSpec, t0, x0: 0, legs: gLegs}), child: planRoute({t0: t0 + 0.45, x0: -sign * 1.6 * U, legs: cLegs, legU, seed: st.seed % 97, facing0: sign}), sign, origin: a, dir};
  } else if (s.kind === 'ledAnimal') {
    const L = Math.hypot(s.to[0] - s.from[0], s.to[1] - s.from[1]) || 1, dir: P2 = [(s.to[0] - s.from[0]) / L, (s.to[1] - s.from[1]) / L], sign: 1 | -1 = gazeFor(cam, s.from, s.to, 1).across >= 0 ? 1 : -1;
    const man = planRoute({t0: s.t0 ?? 0, x0: 0, legs: [{to: sign * L * U, style: 'normal', pause: 60}], seed: st.seed % 97, facing0: sign});
    const spec = s.animal === 'sheep' ? QUADS.sheep : s.animal === 'goat' ? QUADS.goat : QUADS.donkey;
    r = {man, led: leadQuad(man, spec), sign, origin: s.from, dir};
  } else r = {sign: 1, origin: [0, 0], dir: [1, 0]};
  storyCache.set(st, r);
  return r;
}
/** a low stone kerb round a cistern mouth, seen from the shot's camera height */
const Kerb: React.FC<{ppm: number; tilt: number; layer: 'back' | 'front'; bucketUp?: number}> = ({ppm, tilt, layer, bucketUp = 0}) => {
  const rx = 0.6 * ppm, ry = rx * tilt, hgt = 0.5 * ppm, sw = Math.max(1.5, ppm * 0.022);
  if (layer === 'back') return <g>
    <ellipse cx={0} cy={-hgt} rx={rx} ry={ry} fill="#B9AA88" stroke={INK} strokeWidth={sw} />
    <ellipse cx={0} cy={-hgt} rx={rx * 0.7} ry={ry * 0.7} fill="#17120E" />
  </g>;
  return <g>
    {bucketUp > 0 && <g transform={`translate(0 ${(-hgt + ry * 0.2 - bucketUp * ppm).toFixed(1)})`}><KitProp id="wellBucket" x={0} groundY={0.32 * ppm} k={ppm / U} shadow={false} /></g>}
    <path d={`M ${-rx} ${-hgt} L ${-rx} 0 A ${rx} ${ry} 0 0 0 ${rx} 0 L ${rx} ${-hgt} A ${rx} ${ry} 0 0 1 ${-rx} ${-hgt} Z`} fill="#A39472" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
    {[0.36, 0.7].map((k) => <path key={k} d={`M ${-rx} ${-hgt * k} A ${rx} ${ry} 0 0 0 ${rx} ${-hgt * k}`} fill="none" stroke="#7E7054" strokeWidth={sw * 0.6} />)}
    {[-0.55, -0.1, 0.4, 0.78].map((k, i) => <line key={i} x1={rx * k} y1={-hgt * (i % 2 ? 0.36 : 0.7) + ry * Math.sqrt(1 - k * k)} x2={rx * k} y2={-hgt * (i % 2 ? 0 : 0.36) + ry * Math.sqrt(1 - k * k)} stroke="#7E7054" strokeWidth={sw * 0.6} />)}
    <path d={`M ${-rx} ${-hgt} A ${rx} ${ry} 0 0 0 ${rx} ${-hgt}`} fill="none" stroke={INK} strokeWidth={sw} />
  </g>;
};

function storyChars(plan: CrowdPlan, st: Story, t: number, cam: CrowdCam, o: DrawOpts): Char3[] {
  const fl = plan.spec.floor, s = st.spec, out: Char3[] = [];
  const at3 = (p: P2, along?: P2): V3 => [p[0], floorY(fl, p[0], p[1], along), p[1]];
  if (s.kind === 'boatCrossing') {
    const L = Math.hypot(s.to[0] - s.from[0], s.to[1] - s.from[1]) || 1, sp = s.speed ?? 2.2, T = L / sp, tl = (((t - (s.t0 ?? 0)) % (T + 6)) + T + 6) % (T + 6);
    if (tl > T) return out;
    const k = tl / T, p: P2 = [lerp(s.from[0], s.to[0], k), lerp(s.from[1], s.to[1], k)], g = gazeFor(cam, s.from, s.to, 1), pr = crowdProject(cam, [p[0], 0, p[1]]);
    const crew = castExtras(2, [['fisherman', 1]], st.seed, {region: 'galilee'}), m = mute(pr.depth, o), fm = floatAt({t, boat: {length: 8.3}, wind: 0.22, seed: st.seed % 17});
    out.push({id: st.id, pos: [p[0], 0, p[1]], noShadow: true, render: (q) => <GalileeBoat x={q.x} y={q.y} ppm={q.scale * U} t={t} X={p[0]} Z={pr.depth} camH={cam.pos[1]} speed={sp} flip={g.across < 0}
      sail={s.oars ? 'furled' : 'set'} oars={!!s.oars} crew={crew} seed={st.seed % 17} haze={m.haze} hazeColor={o.hazeColor ?? '#D8CDB8'} motion={{heave: fm.heave, pitch: fm.pitch}} />});
  } else if (s.kind === 'childChasesGoat') {
    const R = storyRun(st, cam), body = st.bodies[0], g = gazeFor(cam, s.path[0], s.path[s.path.length - 1], 1), ac = Math.abs(g.across);
    const yaw = (Math.acos(clamp(ac)) * 180) / Math.PI * (g.away * R.sign >= 0 ? 1 : -1);
    const world = (x: number): P2 => [R.origin[0] + R.dir[0] * ((R.sign * x) / U), R.origin[1] + R.dir[1] * ((R.sign * x) / U)];
    const gf = quadAt(R.goat!, t), gp = world(gf.x), cf = routeAt(R.child!, t), cp = world(cf.x);
    out.push({id: st.id + '_goat', pos: at3(gp, R.dir), noShadow: false, shadowPose: 'ellipse', render: (q) => {
      const view: QuadView = {x: q.x - gf.x * Math.cos((yaw * Math.PI) / 180) * q.scale, groundY: q.y, k: q.scale, yaw};
      return <g style={{filter: mute(crowdProject(cam, at3(gp)).depth, o).filter}}><QuadAnimal frame={gf} view={view} t={t} seed={st.seed % 31} shadow={false} life={idleAt(R.goat!.spec, t, {seed: st.seed % 31})} /></g>;
    }});
    out.push({id: st.id + '_child', pos: at3(cp, R.dir), shadowHeight: drawnHeight() * (body.heightM / 1.7), render: (q) => {
      const lr = locoRig(cf, {scale: q.scale, groundY: q.y, originX: 0, front: true}), ft = lr.life.feet;
      const feet = {...ft, l: {...ft.l, fwd: ft.l.fwd * ac}, r: {...ft.r, fwd: ft.r.fwd * ac}};
      return <g style={{filter: mute(crowdProject(cam, at3(cp)).depth, o).filter}}><LampstandStyle figurePx={q.scale * 500}>
        <WithRig body={body}>{(rg) => <LampRig look={{...rg.look, short: true}} build={rg.build} age={rg.age} heightK={rg.heightK} headW={rg.headW} t={t} seed={st.seed % 997} shadow={false} pose="idle" autoPose={false} weight={false}
          {...(lr as any)} x={q.x} y={q.y} turn={0.55 * cf.facing} life={{...lr.life, feet} as any} />}</WithRig></LampstandStyle></g>;
    }});
  } else if (s.kind === 'ledAnimal') {
    const R = storyRun(st, cam), body = st.bodies[0], g = gazeFor(cam, s.from, s.to, 1), ac = Math.abs(g.across);
    const yaw = (Math.acos(clamp(ac)) * 180) / Math.PI * (g.away * R.sign >= 0 ? 1 : -1);
    const world = (x: number): P2 => [R.origin[0] + R.dir[0] * ((R.sign * x) / U), R.origin[1] + R.dir[1] * ((R.sign * x) / U)];
    const mf = routeAt(R.man!, t), mp = world(mf.x), qf = quadAt(R.led!, t), qp = world(qf.x), mS = crowdProject(cam, at3(mp, R.dir));
    // the hand on the rope is the one on the animal's side: it stays down and a little back
    const hx = -mf.facing * 108, handScreen: [number, number] = [mS.x + hx * (mS.ppm / U), mS.y - 222 * (mS.ppm / U)];
    out.push({id: st.id + '_animal', pos: at3(qp, R.dir), shadowPose: 'ellipse', render: (q) => {
      const view: QuadView = {x: q.x - qf.x * Math.cos((yaw * Math.PI) / 180) * q.scale, groundY: q.y, k: q.scale, yaw}, P = quadPose(qf), a = quadScreen(qf, view, P.anchors.halter);
      const len = Math.hypot(a[0] - handScreen[0], a[1] - handScreen[1]) + (qf.moving ? 10 : 26) * q.scale;
      return <g style={{filter: mute(crowdProject(cam, at3(qp)).depth, o).filter}}>
        <QuadAnimal frame={qf} view={view} t={t} seed={st.seed % 31} shadow={false} tack={{halter: true}} life={idleAt(R.led!.spec, t, {seed: st.seed % 31})} />
        <path d={ropePath(a, handScreen, len)} stroke="#6A4E32" strokeWidth={Math.max(1.6, 5 * q.scale)} fill="none" strokeLinecap="round" /></g>;
    }});
    out.push({id: st.id + '_man', pos: at3(mp, R.dir), render: (q) => {
      const lr = locoRig(mf, {scale: q.scale, groundY: q.y, originX: 0, front: true}), ft = lr.life.feet;
      const feet = {...ft, l: {...ft.l, fwd: ft.l.fwd * ac}, r: {...ft.r, fwd: ft.r.fwd * ac}};
      const hands = mf.facing > 0 ? {l: [hx, -222] as [number, number], r: REST.r} : {l: REST.l, r: [hx, -222] as [number, number]};
      return <g style={{filter: mute(mS.depth, o).filter}}><LampstandStyle figurePx={q.scale * 700}>
        <WithRig body={body}>{(rg) => <LampRig look={rg.look} build={rg.build} age={rg.age} heightK={rg.heightK} headW={rg.headW} t={t} seed={st.seed % 997} shadow={false} pose="idle" autoPose={false} weight={false}
          {...(lr as any)} x={q.x} y={q.y} turn={0.55 * mf.facing} hands={hands} handShape={mf.facing > 0 ? {l: 'grip'} : {r: 'grip'}} life={{...lr.life, feet} as any} />}</WithRig></LampstandStyle></g>;
    }});
  } else if (s.kind === 'drawsWater') {
    const body = st.bodies[0], ws = wellStand(s, cam), stand = ws.at, sd = ws.side;
    const kS = crowdProject(cam, at3(s.at)), wS = crowdProject(cam, at3(stand)), tilt = clamp((cam.pos[1] - floorY(fl, s.at[0], s.at[1])) / Math.max(1, kS.depth), 0.12, 0.6);
    // hand over hand: each hand pulls down while the other goes up for the next hold (about 1.5 s a pair of pulls)
    const cyc = 1.5, c = (t / cyc) % 1, up = clamp((t * 0.16 - 0.75), -3, 0.42), done = up >= 0.42;
    const hand = (ph: number): number => { const q = ((c + ph) % 1), pull = q < 0.6 ? smooth(q / 0.6) : 1 - smooth((q - 0.6) / 0.4); return done ? -292 : -338 + 104 * pull; };
    const yl = hand(0), yr = hand(0.5), dip = done ? 0 : Math.sin(c * Math.PI * 2) * 0.6;
    // she stands beside the well and faces it; the hand nearer the well reaches out over the rim, the other stays at her own middle
    const hands = sd < 0 ? {l: [6, yl] as [number, number], r: [78, yr] as [number, number]} : {l: [-78, yl] as [number, number], r: [-6, yr] as [number, number]};
    out.push({id: st.id, pos: at3(s.at), shadowPose: 'ellipse', render: (q) => {
      const sc = q.scale * (wS.ppm / kS.ppm), wx = q.x + (wS.x - kS.x), wy = q.y + (wS.y - kS.y), hy = Math.min(yl, yr), hx = -sd * 44;
      return <g style={{filter: mute(kS.depth, o).filter}}>
        <g transform={`translate(${q.x.toFixed(1)} ${q.y.toFixed(1)})`}><Kerb ppm={q.scale * U} tilt={tilt} layer="back" /></g>
        <g transform={`translate(${q.x.toFixed(1)} ${q.y.toFixed(1)})`}><Kerb ppm={q.scale * U} tilt={tilt} layer="front" bucketUp={Math.max(0, up)} /></g>
        <LampstandStyle figurePx={sc * 700}><WithRig body={body}>{(rg) => <LampRig look={rg.look} build={rg.build} age={rg.age} heightK={rg.heightK} headW={rg.headW} x={wx} y={wy} scale={sc} t={t} seed={st.seed % 997} shadow={false} autoPose={false}
          turn={-sd * 0.56} pitch={0.26 + dip * 0.04} lookX={-sd * 0.5} lookY={0.5} hands={hands} handShape={{l: 'grip', r: 'grip'}} />}</WithRig></LampstandStyle>
        <line x1={wx + hx * sc} y1={wy + hy * sc - 18 * sc} x2={q.x} y2={q.y - 0.5 * q.scale * U} stroke="#6A4E32" strokeWidth={Math.max(1.6, 5 * sc)} strokeLinecap="round" />
      </g>;
    }});
  } else if (s.kind === 'doves') {
    const n = s.n ?? 4, spread = s.spread ?? 1.2, {right, away} = camFloor(cam);
    for (let i = 0; i < n; i++) {
      const sd = st.seed + i * 13, bx = (h01(sd, 1) - 0.5) * 2 * spread, bz = (h01(sd, 2) - 0.5) * spread, d = (0.35 + 0.6 * h01(sd, 3)) * U * (h01(sd, 4) < 0.5 ? 1 : -1), spec = i % 3 === 2 ? BIRDS.turtleDove : BIRDS.dove;
      const cyc = 6 + 4 * h01(sd, 5), tt = (((t + h01(sd, 6) * cyc) % cyc) + cyc) % cyc, half = cyc / 2;
      const pose = tt < half ? birdWalk(spec, tt, {t0: 0.3, x0: 0, x1: d, y: 0, seed: sd % 53, peck: true}) : birdWalk(spec, tt, {t0: half + 0.3, x0: d, x1: 0, y: 0, seed: (sd + 7) % 53, peck: true});
      const wx = bx + pose.x / U, p: P2 = [s.at[0] + right[0] * wx + away[0] * bz, s.at[1] + right[1] * wx + away[1] * bz];
      out.push({id: `${st.id}_${i}`, pos: at3(p), noShadow: true, render: (q) => <g transform={`translate(${(q.x - pose.x * q.scale).toFixed(1)} ${q.y.toFixed(1)}) scale(${q.scale.toFixed(4)})`}><BirdArt spec={spec} pose={pose} k={1} shadowY={0} /></g>});
    }
  }
  return out;
}

/* ------------------------------------------------ the whole crowd as characters ------------------------------------------------ */
/** Every planned person, their goods and the small stories as `Char3` entries for <Stylized3DEnvironment characters> or
 *  <HeroSetShot characters>. Pass the SAME camera the shot uses (it decides who is seen from the front or the back). */
export function crowdChars3(plan: CrowdPlan, t: number, cam: CrowdCam = plan.spec.cam, o: DrawOpts = {}): Char3[] {
  if (plan.quiet) return [];
  const out: Char3[] = [], fl = plan.spec.floor, now = crowdAt(plan, t, cam), byId = new Map(plan.people.map((p) => [p.id, p]));
  for (const n of now) {
    if (!n.active) continue;
    const p = byId.get(n.id)!;
    out.push({id: `crowd_${p.id}`, pos: n.pos, shadowHeight: drawnHeight() * (p.body.heightM / 1.7), render: (q) => <Figure p={p} n={n} x={q.x} y={q.y} scale={q.scale} t={t} plan={plan} o={o} />});
  }
  // the goods at every stall that has a seller
  const used = new Set(plan.people.filter((p) => p.business.kind === 'trade').map((p) => (p.business as {spot: string}).spot));
  for (const s of fl.spots) {
    if (s.kind !== 'trade' || !used.has(s.id)) continue;
    const goods = s.goods ?? ['basket', 'sack', 'storageJar'], {right, away} = camFloor(cam);
    goods.forEach((id, i) => {
      const k = i - (goods.length - 1) / 2, dx = k * 0.52 + (h01(plan.seed + i, 7) - 0.5) * 0.12, dz = (h01(plan.seed + i, 8) - 0.5) * 0.34 + (i % 2) * 0.12;
      const x = s.at[0] + right[0] * dx + away[0] * dz, z = s.at[1] + right[1] * dx + away[1] * dz;
      out.push(propChar3(id, [x, fl.y(x, z), z], {key: `goods_${s.id}_${i}`, seed: i}));
    });
  }
  (fl.props ?? []).forEach((pr, i) => out.push(propChar3(pr.id, [pr.at[0], fl.y(pr.at[0], pr.at[1]), pr.at[1]], {key: `floorprop_${i}`, seed: i})));
  for (const st of plan.stories) out.push(...storyChars(plan, st, t, cam, o));
  return out;
}

/** QA overlay: the lanes, the spots and the subject's space drawn over the picture (use while laying out a floor) */
export const CrowdDebug: React.FC<{plan: CrowdPlan; cam?: CrowdCam}> = ({plan, cam = plan.spec.cam}) => {
  const fl = plan.spec.floor, P = (p: P2) => { const s = crowdProject(cam, [p[0], fl.y(p[0], p[1]), p[1]]); return s; };
  return <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    {fl.lanes.map((l) => { const pts: string[] = []; for (let i = 0; i <= 40; i++) { const s = P([lerp(l.a[0], l.b[0], i / 40), lerp(l.a[1], l.b[1], i / 40)]); if (s.depth > 0.5) pts.push(`${s.x.toFixed(0)},${s.y.toFixed(0)}`); } return <polyline key={l.id} points={pts.join(' ')} fill="none" stroke="#1E6BFF" strokeWidth={4} strokeDasharray="14 8" />; })}
    {fl.spots.map((s) => { const q = P(s.at); return q.depth > 0.5 ? <g key={s.id}><circle cx={q.x} cy={q.y} r={9} fill={s.kind === 'talk' ? '#22AA44' : s.kind === 'trade' ? '#D08A00' : s.kind === 'work' ? '#8A2BE2' : s.kind === 'pray' ? '#C02020' : '#555'} stroke="#fff" strokeWidth={2} /><text x={q.x + 12} y={q.y + 5} fontSize={20} fontFamily="Arial" fontWeight={700} fill="#fff" stroke="#000" strokeWidth={3} paintOrder="stroke">{s.id}</text></g> : null; })}
    {fl.keep.map((k, i) => { const q = P(k.at); return <ellipse key={i} cx={q.x} cy={q.y} rx={k.r * q.ppm} ry={k.r * q.ppm * 0.3} fill="none" stroke="#FF2020" strokeWidth={4} />; })}
  </svg>;
};
