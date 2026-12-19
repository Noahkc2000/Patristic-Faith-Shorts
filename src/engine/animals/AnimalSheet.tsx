/* QA sheets for the animals (Ultra T17). AnimalSheet: pages 0-1 = the eight four-legged animals, side and turned view, beside a
   person-high mark; AnimalWalkTest: one animal walking with its footfall bars measured live from the engine. */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {GaitName, LEGS, LegId, QUADS, QuadRoute, QuadSpecies, V2, cycleRoute, measureFootfalls, planQuad, quadAt, quadPose, sized, young} from './Quad';
import {QuadAnimal, QuadView, quadScreen} from './QuadRig';
import {camelCouch, idleAt, leadQuad, ropePath, yokePair} from './AnimalLife';
import {OxYoke, QuadRider, depthView} from './AnimalTack';
import {BIRDS, FISH, SNAKES, birdCross, birdHop, birdWalk, crawlAt, heapAt, hopTimes, perchAt, planCrawl, schoolAt, sidewindAt, soarAt, threatAt} from './Creatures';
import {BirdArt, BirdSoarArt, FishArt, GROUND_K, HeapArt, SchoolArt, SnakeArt} from './CreatureArt';
import {LampstandStyle, LampRig, lampLook} from '../Lampstand';
import {FISHERMAN, GALILEAN_WOMAN, PETER_GOSPEL} from '../../lore/loreCast';
import {planRoute, routeAt, locoRig, type Route} from '../motion/Locomotion';

const BG = '#EFE3C8', INK = '#1B1611';
const Label: React.FC<{x: number; y: number; children: React.ReactNode; size?: number; bold?: boolean; color?: string}> = ({x, y, children, size = 26, bold, color = INK}) =>
  <text x={x} y={y} fontFamily="Montserrat, Arial, sans-serif" fontSize={size} fontWeight={bold ? 800 : 500} fill={color}>{children}</text>;
/** a plain person-high mark (690 units = 1.72 m) so sizes can be judged */
const PersonMark: React.FC<{x: number; groundY: number; k: number}> = ({x, groundY, k}) => (
  <g opacity={0.28}>
    <rect x={x - 62 * k} y={groundY - 520 * k} width={124 * k} height={520 * k} rx={30 * k} fill="#5A4A3A" />
    <circle cx={x} cy={groundY - 600 * k} r={90 * k} fill="#5A4A3A" />
  </g>
);
const PAGES: QuadSpecies[][] = [['donkey', 'horse', 'ox', 'camel'], ['sheep', 'goat', 'dog', 'lion']];
const Ground: React.FC<{gy: number}> = ({gy}) => <g><rect x={0} y={gy} width={1080} height={54} fill="#C9B48A" /><rect x={0} y={gy} width={1080} height={4} fill="#8A7450" /></g>;
/** a person walking a planned route, front-on, with one hand held where a rope ends */
const Leader: React.FC<{route: Route; t: number; look: any; s: number; gy: number; hold?: boolean; seed?: number}> = ({route, t, look, s, gy, hold, seed = 3}) => {
  const f = routeAt(route, t, {sideYaw: 68}), r = locoRig(f, {scale: s, groundY: gy, front: true});
  return <LampRig look={look} t={t} seed={seed} pose="idle" autoPose={false} weight={false} {...r} {...(hold ? {hands: {l: [-126, -246] as [number, number], r: [104, -218] as [number, number]}} : {})} />;
};
const handOf = (route: Route, t: number, s: number, gy: number): V2 => { const f = routeAt(route, t, {sideYaw: 68}); return [f.x * s - 126 * s, gy - 246 * s + f.hipBob * s]; };

/* page 2: people and animals together */
const WithPeople: React.FC<{t: number}> = ({t}) => {
  const s = 0.42, T = 10, tt = t % T, don = QUADS.donkey;
  const R = React.useMemo(() => {
    const man = planRoute({t0: 0.6, x0: 900, legs: [{to: 2150, pause: 9}]});
    const ride = planQuad({spec: don, t0: 0.8, x0: 500, legs: [{to: 1900, pause: 9}]});
    const man3 = planRoute({t0: 0.6, x0: 1000, legs: [{to: 2200, pause: 9}]});
    return {man, led: leadQuad(man, don), ride, man3, led3: leadQuad(man3, don)};
  }, [don]);
  const row = (gy: number, title: string, note: string, body: React.ReactNode) => <g><Label x={40} y={gy - 470} size={30} bold>{title}</Label><Label x={40} y={gy - 436} size={21}>{note}</Label><Ground gy={gy} />{body}</g>;
  const rope = (route: Route, q: QuadRoute, gy: number, view: QuadView) => { const f = quadAt(q, tt), P = quadPose(f), a = quadScreen(f, view, P.anchors.halter), b = handOf(route, tt, s, gy); return <path d={ropePath(a, b, Math.hypot(a[0] - b[0], a[1] - b[1]) / 1 + 26 * s + (f.moving ? 0 : 40 * s))} stroke="#6A4E32" strokeWidth={5} fill="none" strokeLinecap="round" />; };
  const v1: QuadView = {x: 0, groundY: 620, k: s}, v2: QuadView = {x: 0, groundY: 1200, k: s}, v3: QuadView = {x: 0, groundY: 1780, k: s};
  return <g>
    <Label x={40} y={64} size={34} bold>Animals 3: with people</Label>
    <Label x={40} y={100} size={22}>the rope starts at the halter ring and ends in the hand</Label>
    {row(620, 'A man leads a donkey', 'one speed for both; the donkey starts and stops a moment after him', <g>
      <QuadAnimal frame={quadAt(R.led, tt)} view={v1} t={t} seed={2} tack={{halter: true}} life={idleAt(don, t, {seed: 2})} />
      {rope(R.man, R.led, 620, v1)}
      <Leader route={R.man} t={tt} look={lampLook(FISHERMAN)} s={s} gy={620} hold />
    </g>)}
    {row(1200, 'A rider', 'no stirrups, a riding cloth, sitting well back; hips follow the back, the head stays calm', <g>
      <QuadAnimal frame={quadAt(R.ride, tt)} view={v2} t={t} seed={4} tack={{halter: true, cloth: '#7A1F1F'}} life={idleAt(don, t, {seed: 4})} />
      <QuadRider at={(q) => quadAt(R.ride, q)} t={tt} view={v2} look={lampLook(PETER_GOSPEL)} seed={5} />
    </g>)}
    {row(1780, 'Led, with a rider', 'the journey shot: both people and the donkey share one plan', <g>
      <QuadAnimal frame={quadAt(R.led3, tt)} view={v3} t={t} seed={6} tack={{halter: true, cloth: '#1F3A5F'}} life={idleAt(don, t, {seed: 6})} />
      <QuadRider at={(q) => quadAt(R.led3, q)} t={tt} view={v3} look={lampLook(GALILEAN_WOMAN)} seed={7} />
      {rope(R.man3, R.led3, 1780, v3)}
      <Leader route={R.man3} t={tt} look={lampLook(PETER_GOSPEL)} s={s} gy={1780} hold seed={8} />
    </g>)}
  </g>;
};

/* page 3: work and the flock */
const Ard: React.FC<{at: V2; s: number}> = ({at, s}) => {
  // a scratch plough (ard): the sole with its iron point in the soil, and one upright handle for the ploughman's hand
  const d = `M${at[0].toFixed(1)} ${at[1].toFixed(1)}l${(-70 * s).toFixed(1)} ${(-300 * s).toFixed(1)}M${at[0].toFixed(1)} ${at[1].toFixed(1)}l${(-26 * s).toFixed(1)} ${(170 * s).toFixed(1)}l${(190 * s).toFixed(1)} ${(40 * s).toFixed(1)}`;
  return <g><path d={d} stroke={INK} strokeWidth={34 * s} fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d={d} stroke="#8A6A44" strokeWidth={22 * s} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>;
};
const WorkAndFlock: React.FC<{t: number}> = ({t}) => {
  const s = 0.42, s2 = 0.34, T = 10, tt = t % T, ox = QUADS.ox, sheep = QUADS.sheep;
  const R = React.useMemo(() => {
    const pair = yokePair({spec: ox, t0: 0.6, x0: 500, legs: [{to: 2300, gait: 'ploughWalk', pause: 9}]});
    const man = planRoute({t0: 0.5, x0: 1700, legs: [{to: 2700, pause: 9, speedK: 0.8}]});
    const flock = [0, 1, 2, 3, 4, 5].map((i) => leadQuad(man, i === 0 ? QUADS.goat : i === 4 ? young(sheep, 0.6) : sized(sheep, 0.94 + 0.12 * ((i * 37) % 10) / 10), {gap: 300 + i * 255 + (i % 2) * 50, lag: 0.3 + i * 0.2, mirror: i % 2 === 1}));
    const dog = leadQuad(man, QUADS.dog, {gap: 300 + 6 * 255 + 110, lag: 1.5});
    return {pair, man, flock, dog};
  }, [ox, sheep]);
  const yaw = 30, v1: QuadView = {x: 60, groundY: 800, k: s, yaw}, vFar = depthView(v1, 350);
  const fn = quadAt(R.pair.near, tt), ff = quadAt(R.pair.far, tt), Pn = quadPose(fn), Pf = quadPose(ff);
  const a = quadScreen(fn, v1, Pn.anchors.neckYoke), b = quadScreen(ff, vFar, Pf.anchors.neckYoke);
  const hx = (quadScreen(fn, v1, Pn.croup)[0] + quadScreen(ff, vFar, Pf.croup)[0]) / 2;
  const plough: V2 = [hx - 330 * s, (v1.groundY + vFar.groundY) / 2 - 190 * s];
  const v2: QuadView = {x: 0, groundY: 1640, k: s2};
  return <g>
    <Label x={40} y={64} size={34} bold>Animals 4: work and the flock</Label>
    <Label x={40} y={100} size={22}>the yoke rests on both NECKS in front of the shoulders</Label>
    <Label x={40} y={130} size={22}>the shepherd walks in FRONT and the flock follows (John 10:4)</Label>
    <Label x={40} y={300} size={30} bold>Two oxen under one yoke</Label>
    <Label x={40} y={334} size={21}>one plan for both: the same slow plough walk, half a stride out of step</Label>
    <rect x={0} y={vFar.groundY - 6} width={1080} height={v1.groundY - vFar.groundY + 60} fill="#C9B48A" />
    <QuadAnimal frame={ff} view={vFar} t={t} seed={3} life={idleAt(ox, t, {seed: 3, cud: !ff.moving})} />
    <Ard at={plough} s={s} />
    <OxYoke a={a} b={b} k={s} poleTo={plough} part="back" />
    <QuadAnimal frame={fn} view={v1} t={t} seed={4} life={idleAt(ox, t, {seed: 4, cud: !fn.moving})} />
    <OxYoke a={a} b={b} k={s} part="front" />
    <Label x={40} y={1180} size={30} bold>A flock follows its shepherd</Label>
    <Label x={40} y={1214} size={21}>a goat right behind him, the sheep one after another, a lamb,</Label>
    <Label x={40} y={1242} size={21}>the dog at the rear guarding (it never herds from behind)</Label>
    <Ground gy={1640} />
    <QuadAnimal frame={quadAt(R.dog, tt)} view={v2} t={t} seed={19} />
    {R.flock.map((q, i) => i).reverse().map((i) => { const q = R.flock[i], f = quadAt(q, tt); return <QuadAnimal key={i} frame={f} view={v2} t={t + i} seed={10 + i} life={idleAt(q.spec, t + i * 1.3, {seed: 10 + i, graze: !f.moving && i % 2 === 1})} />; })}
    <Leader route={R.man} t={tt} look={lampLook(FISHERMAN)} s={s2} gy={1640} seed={9} />
  </g>;
};

/* page 4: the camel */
const CamelPage: React.FC<{t: number}> = ({t}) => {
  const s = 0.33, T = 12, tt = t % T, cam = QUADS.camel;
  const R = React.useMemo(() => ({stand: planQuad({spec: cam, x0: 0, legs: [{to: cam.gaits.walk!.stride * 1200}]}), walk: cycleRoute(cam, 'walk'), pace: cycleRoute(cam, 'pace')}), [cam]);
  const couch = (q: number) => { const u = ((q % T) + T) % T; return u < 5.6 ? camelCouch(u, {t0: 0.5, dir: 'down'}) : camelCouch(u, {t0: 6.2, dir: 'up', loaded: true}); };
  const c = couch(tt), fS = quadAt(R.stand, -1), v1: QuadView = {x: 540, groundY: 760, k: s};
  const fw = quadAt(R.walk, 40 + tt), fp = quadAt(R.pace, 40 + tt);
  const v2: QuadView = {x: 290 - fw.x * s, groundY: 1330, k: s}, v3: QuadView = {x: 800 - fp.x * s, groundY: 1330, k: s};
  return <g>
    <Label x={40} y={64} size={34} bold>Animals 5: the camel</Label>
    <Label x={40} y={100} size={22}>kneels front first, rises hind first; never trots</Label>
    <Label x={40} y={170} size={30} bold>{`Kneeling and rising: ${c.step}`}</Label>
    <Label x={40} y={204} size={21}>the rider leans against each tilt (back when the rump shoots up)</Label>
    <Ground gy={760} />
    <QuadAnimal frame={fS} view={v1} t={t} seed={2} life={{fold: c.fold}} tack={{halter: true, cloth: '#7A1F1F'}} />
    <QuadRider at={() => fS} t={tt} view={v1} look={lampLook(PETER_GOSPEL)} lifeAt={(q) => ({fold: couch(q).fold})} lean={c.riderLean} seed={3} />
    <Label x={40} y={880} size={30} bold>Caravan walk (left) and the pace (right)</Label>
    <Label x={40} y={914} size={21}>walk: same-side legs close together · pace: they move as one</Label>
    <Ground gy={1330} />
    <QuadAnimal frame={fw} view={v2} t={t} seed={5} tack={{halter: true}} />
    <QuadAnimal frame={fp} view={v3} t={t} seed={6} />
    <Label x={40} y={1450} size={30} bold>Turned toward us, walking</Label>
    <Ground gy={1850} />
    <QuadAnimal frame={fw} view={{x: 540 - fw.x * s * 0.92 * Math.cos((40 * Math.PI) / 180), groundY: 1850, k: s * 0.92, yaw: 40}} t={t} seed={7} tack={{halter: true, cloth: '#1F3A5F'}} />
  </g>;
};

/* page 6: birds */
const BirdPage: React.FC<{t: number}> = ({t}) => {
  const T = 10, tt = t % T, dove = BIRDS.dove, k = 0.95;
  const wall: V2 = [190, 470], branch: V2 = [850, 360];
  const h1 = {t0: 0.8, from: wall, to: branch, seed: 3}, h2 = {t0: 5.6, from: branch, to: wall, seed: 3};
  const flyer = tt < 5.2 ? birdHop(dove, tt, h1) : birdHop(dove, tt, h2);
  const w1 = birdWalk(dove, tt, {t0: 0.6, x0: 330, x1: 600, y: 640, seed: 5, peck: true}), w2 = birdWalk(BIRDS.turtleDove, tt, {t0: 2.2, x0: 780, x1: 620, y: 640, seed: 8, peck: true});
  const rav = birdCross(BIRDS.raven, tt, {t0: 0.3, from: [-160, 1000], to: [1240, 940], speed: 190, seed: 2});
  const wd = {t0: 1.2, from: [760, 900] as V2, to: [420, 1132] as V2, seed: 6, arc: 10};
  const eg = soarAt(BIRDS.eagle, t, {centre: [320, 1580], radius: 170, period: 16, seed: 1}), gr = soarAt(BIRDS.griffon, t, {centre: [760, 1600], radius: 210, period: 22, seed: 2, dir: -1});
  return <g>
    <Label x={40} y={64} size={34} bold>Animals 7: birds</Label>
    <Label x={40} y={100} size={22}>a dove flaps fast and walks with a head-bob; big birds soar and barely flap</Label>
    <Label x={40} y={170} size={30} bold>{`Rock dove, perch to perch: ${flyer.step}`}</Label>
    <Label x={40} y={204} size={21}>crouch, jump, climb, level, glide in a V, brake with the tail spread, touch, fold</Label>
    <rect x={110} y={wall[1]} width={170} height={170} fill="#B8A684" stroke={INK} strokeWidth={4} /><path d="M110 520h170M110 580h170M170 470v50M230 520v60M150 580v60" stroke="#8A7A5C" strokeWidth={3} />
    <path d={`M1080 ${branch[1] + 30}Q950 ${branch[1] + 26} ${branch[0] - 90} ${branch[1] + 6}`} stroke={INK} strokeWidth={22} fill="none" strokeLinecap="round" /><path d={`M1080 ${branch[1] + 30}Q950 ${branch[1] + 26} ${branch[0] - 90} ${branch[1] + 6}`} stroke="#6E5438" strokeWidth={14} fill="none" strokeLinecap="round" />
    <Ground gy={640} />
    <BirdArt spec={dove} pose={flyer} k={k} shadowY={flyer.airborne ? 640 : undefined} />
    <BirdArt spec={dove} pose={w1} k={k} shadowY={640} />
    <BirdArt spec={BIRDS.turtleDove} pose={w2} k={k} shadowY={640} />
    <Label x={300} y={720} size={19}>walking: the head holds still, then shoots forward, once a step</Label>
    <Label x={40} y={800} size={30} bold>Raven (slow rowing beats) and a white dove coming down</Label>
    <Label x={40} y={834} size={21}>a white dove is for the Holy Spirit; wild flocks are blue-grey</Label>
    <BirdArt spec={BIRDS.raven} pose={rav} k={0.55} />
    <path d="M330 1150q90 -34 180 0l40 60h-260z" fill="#A89878" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    {tt > 1.0 && <BirdArt spec={BIRDS.whiteDove} pose={birdHop(BIRDS.whiteDove, tt, wd)} k={k} />}
    <BirdArt spec={BIRDS.turtleDove} pose={perchAt(BIRDS.turtleDove, t, {at: [880, 1160], facing: -1, seed: 4})} k={k} />
    <BirdArt spec={BIRDS.turtleDove} pose={perchAt(BIRDS.turtleDove, t, {at: [960, 1160], facing: -1, seed: 9})} k={k} />
    <path d="M800 1166h280" stroke={INK} strokeWidth={16} strokeLinecap="round" /><path d="M800 1166h280" stroke="#6E5438" strokeWidth={9} strokeLinecap="round" />
    <Label x={840} y={1210} size={19}>turtle doves</Label>
    <Label x={40} y={1300} size={30} bold>Golden eagle and griffon vulture, soaring</Label>
    <Label x={40} y={1334} size={21}>wings still, tip "fingers" spread; one slow circle takes about 20 seconds</Label>
    <BirdSoarArt spec={BIRDS.eagle} s={eg} k={0.3} />
    <BirdSoarArt spec={BIRDS.griffon} s={gr} k={0.3} />
    <Label x={40} y={1880} size={19}>{`dove hop: ${hopTimes(dove, h1).fly.toFixed(2)} s in the air`}</Label>
  </g>;
};

/* page 7: fish and snakes */
const FishSnakePage: React.FC<{t: number}> = ({t}) => {
  const T = 12, tt = t % T;
  const school = schoolAt(t, {n: 26, L: 56, seed: 3, centre: (q) => [540 + Math.cos(q * 0.42) * 300, 380 + Math.sin(q * 0.42) * 50], heading: (q) => (Math.atan2(Math.cos(q * 0.42) * 50, -Math.sin(q * 0.42) * 300) * 180) / Math.PI, spacing: 1.05});
  const heap = heapAt(tt, {n: 30, seed: 4, width: 520, t0: 0});
  const vip = React.useMemo(() => planCrawl(SNAKES.palestineViper, {t0: 0.5, from: [-330, 0], heading: 0, dist: 700, seed: 2}), []);
  const fv = crawlAt(vip, tt), sw = sidewindAt(SNAKES.hornedViper, tt % 5, {t0: 0.3, from: [-120, -250], heading: 70, speed: 100, seed: 1});
  const th = threatAt(SNAKES.palestineViper, t, {at: [0, 0], aim: 200, raise: clamp01((tt - 1) / 1.2), seed: 3});
  const kS = 0.9;
  return <g>
    <Label x={40} y={64} size={34} bold>Animals 8: fish and snakes</Label>
    <Label x={40} y={100} size={22}>fish swim with a wave that grows toward the tail; a snake follows its own head</Label>
    <rect x={0} y={210} width={1080} height={400} fill="#5E94A0" /><rect x={0} y={210} width={1080} height={400} fill="#2E5E70" opacity={0.35} />
    <Label x={40} y={180} size={30} bold>From above: a school of bleak turns as a wave</Label>
    <clipPath id="t17water"><rect x={0} y={210} width={1080} height={400} /></clipPath>
    <g clipPath="url(#t17water)">
      <SchoolArt spec={FISH.bleak} fish={school} t={t} k={1.25} speedBL={2} />
      <FishArt spec={FISH.tilapia} t={t} x={210} y={520} k={1.15} heading={-12} view="top" speedBL={0.2} seed={7} />
      <FishArt spec={FISH.tilapia} t={t} x={330} y={560} k={1.15} heading={8} view="top" speedBL={0.2} seed={9} />
      <FishArt spec={FISH.barbel} t={t} x={1150 - ((t * 60) % 1300)} y={565} k={0.8} heading={180} view="top" speedBL={1} seed={4} />
    </g>
    <Label x={40} y={680} size={30} bold>From the side</Label>
    <FishArt spec={FISH.tilapia} t={t} x={300} y={780} k={1.7} heading={0} speedBL={0.2} seed={1} /><Label x={70} y={880} size={19}>tilapia: hovers, fanning its side fins</Label>
    <FishArt spec={FISH.bleak} t={t} x={620} y={770} k={1.7} heading={0} speedBL={2} seed={2} /><Label x={480} y={880} size={19}>bleak: tail all the time</Label>
    <FishArt spec={FISH.barbel} t={t} x={1040} y={790} k={1.2} heading={0} speedBL={1} seed={3} /><Label x={760} y={880} size={19}>barbel: long, with whiskers</Label>
    <Label x={40} y={960} size={30} bold>The catch on the boat floor</Label>
    <Label x={40} y={994} size={21}>each lies on its side; only a few flap at once, in bursts, and they tire</Label>
    <path d="M150 1190q390 70 780 0l-40 -150h-700z" fill="#8A6A44" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><path d="M190 1040h700" stroke="#5A4630" strokeWidth={4} />
    <HeapArt fish={heap} t={tt} x={540} y={1150} k={1.0} />
    <Label x={40} y={1290} size={30} bold>{`Palestine viper: ${tt < 5.5 ? 'the S-crawl' : 'threat posture (never a strike)'}`}</Label>
    <rect x={0} y={1320} width={1080} height={600} fill="#D8C49A" />
    {tt < 5.8 ? <SnakeArt spec={SNAKES.palestineViper} f={fv} x={540} y={1440} k={kS} /> : <SnakeArt spec={SNAKES.palestineViper} f={th} x={520} y={1460} k={1.3} />}
    <Label x={40} y={1580} size={30} bold>Horned viper: sidewinding</Label>
    <Label x={40} y={1614} size={21}>the stretches on the sand hold still; it leaves separate slanted tracks</Label>
    <SnakeArt spec={SNAKES.hornedViper} f={sw} x={560} y={1790} k={1.1} />
    <g opacity={0}>{GROUND_K}</g>
  </g>;
};
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/* page 5: idle life */
const IdlePage: React.FC<{t: number}> = ({t}) => {
  const cells: {sp: QuadSpecies; title: string; note: string; o: Parameters<typeof idleAt>[2]; k: number}[] = [
    {sp: 'sheep', title: 'Sheep grazing', note: 'bites with a small jerk; head comes up to look and chew', o: {graze: true}, k: 0.62},
    {sp: 'ox', title: 'Ox chewing cud', note: 'jaw swings sideways 65 times a minute', o: {cud: true}, k: 0.42},
    {sp: 'donkey', title: 'Donkey: rests a hind leg, then brays', note: 'one hind hoof on its toe; neck out, ears back, mouth open', o: {rest: true, bray: [3.5]}, k: 0.46},
    {sp: 'goat', title: 'Goat grazing', note: 'quick, head up often', o: {graze: true}, k: 0.62},
    {sp: 'horse', title: 'Horse standing', note: 'ears flick one at a time; tail swishes', o: {rest: true}, k: 0.36},
    {sp: 'camel', title: 'Camel chewing cud', note: '68 chews a minute, most visible of all', o: {cud: true}, k: 0.3},
  ];
  return <g>
    <Label x={40} y={64} size={34} bold>Animals 6: standing is not being stuffed</Label>
    <Label x={40} y={100} size={22}>each animal keeps two or three true habits while it stands</Label>
    {cells.map((c, i) => { const spec = QUADS[c.sp], col = i % 2, rowi = Math.floor(i / 2), gy = 620 + rowi * 590, x = 250 + col * 540;
      const fr = quadAt(planQuad({spec, x0: 0, legs: [{to: spec.gaits.walk!.stride * 1200}]}), -1);
      return <g key={i}><Label x={40 + col * 540} y={gy - 420} size={26} bold>{c.title}</Label><Label x={40 + col * 540} y={gy - 390} size={17}>{c.note}</Label>
        <rect x={col * 540} y={gy} width={540} height={40} fill="#C9B48A" />
        <QuadAnimal frame={fr} view={{x, groundY: gy, k: c.k}} t={t} seed={i + 2} life={idleAt(spec, t, {seed: i + 2, ...c.o})} /></g>; })}
  </g>;
};

export const AnimalSheet: React.FC<{page?: number; yaw?: number}> = ({page = 0, yaw = 38}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig(), t = frame / fps;
  const list = PAGES[page] ?? PAGES[0], k = page === 0 ? 0.37 : 0.6, rowH = 440;
  if (page >= 2) return (
    <AbsoluteFill style={{background: BG}}>
      <LampstandStyle>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          {page === 2 ? <WithPeople t={t} /> : page === 3 ? <WorkAndFlock t={t} /> : page === 4 ? <CamelPage t={t} /> : page === 5 ? <IdlePage t={t} /> : page === 6 ? <BirdPage t={t} /> : <FishSnakePage t={t} />}
        </svg>
      </LampstandStyle>
    </AbsoluteFill>
  );
  return (
    <AbsoluteFill style={{background: BG}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <Label x={40} y={64} size={34} bold>{page === 0 ? 'Animals 1: the big ones' : 'Animals 2: the small ones and the lion'}</Label>
        <Label x={40} y={100} size={22}>left: side view · right: turned {yaw} degrees toward us · grey mark = a person (1.72 m)</Label>
        {list.map((sp, i) => {
          const spec = QUADS[sp], gy = 130 + rowH * (i + 1) - 40, U = spec.H * 400;
          const fr = quadAt(planQuad({spec, x0: 0, legs: [{to: spec.gaits.walk!.stride * 400 * 3}]}), -1);
          return (
            <g key={sp}>
              <rect x={0} y={gy} width={1080} height={8} fill="#B89A6A" opacity={0.6} />
              <Label x={40} y={gy - rowH + 90} size={28} bold>{spec.label}</Label>
              <Label x={40} y={gy - rowH + 122} size={20}>{`${spec.H.toFixed(2)} m at the shoulder · ${U.toFixed(0)} units`}</Label>
              <PersonMark x={1010} groundY={gy} k={k} />
              <QuadAnimal frame={fr} view={{x: 250, groundY: gy, k}} t={t} seed={i + 1} />
              <QuadAnimal frame={fr} view={{x: 700, groundY: gy, k, yaw}} t={t} seed={i + 1} />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

const BAR: Record<LegId, string> = {LH: '#7A1F1F', LF: '#C9A227', RH: '#1F3A5F', RF: '#4E7A86'};
export const AnimalWalkTest: React.FC<{animal?: QuadSpecies; gait?: GaitName; yaw?: number; slow?: number}> = ({animal = 'donkey', gait = 'walk', yaw = 0, slow = 1}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig(), t = frame / fps / slow;
  const spec = QUADS[animal], g = spec.gaits[gait] ?? spec.gaits.walk!, U = spec.H * 400;
  const k = Math.min(0.9, 330 / U), route = React.useMemo(() => cycleRoute(spec, gait), [spec, gait]);
  const T0 = 30, fr = quadAt(route, T0 + t), v = g.hz * g.stride * 400;
  // the camera travels with the animal; ground marks stream past so a sliding foot would show
  const camX = fr.x, sx = (wx: number) => 540 + (wx - camX) * k * Math.cos((yaw * Math.PI) / 180), gy = 1120;
  const m = React.useMemo(() => measureFootfalls((tt) => { const f = quadAt(route, tt); return {down: Object.fromEntries(LEGS.map((l) => [l, f.feet[l].planted])) as Record<LegId, boolean>, x: f.x}; }, T0, T0 + 6 / g.hz, 240), [route, g]);
  const marks: number[] = []; const step = 200; for (let x = Math.floor((camX - 900 / k) / step) * step; x < camX + 900 / k; x += step) marks.push(x);
  const barX = 90, barW = 900, stride = 1 / g.hz, ph = fr.phase;
  return (
    <AbsoluteFill style={{background: BG}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <Label x={40} y={70} size={36} bold>{`${spec.label}: ${gait}`}</Label>
        <Label x={40} y={108} size={22}>{`${(v / 400).toFixed(2)} m/s · ${g.hz.toFixed(2)} strides a second · stride ${g.stride.toFixed(2)} m · measured order: ${m.order.join(' → ')}`}</Label>
        <rect x={0} y={gy} width={1080} height={260} fill="#C9B48A" />
        {marks.map((x) => <g key={x}><rect x={sx(x) - 3} y={gy + 6} width={6} height={30} fill="#8A7450" /><ellipse cx={sx(x + 90)} cy={gy + 120 + (Math.abs(x) % 400 === 0 ? 30 : 0)} rx={26} ry={7} fill="#A8946C" /></g>)}
        {LEGS.map((l) => fr.feet[l].planted && <circle key={l} cx={sx(fr.feet[l].print)} cy={gy + 22} r={9} fill={BAR[l]} />)}
        <QuadAnimal frame={fr} view={{x: 540 - camX * k * Math.cos((yaw * Math.PI) / 180), groundY: gy, k, yaw}} t={T0 + t} seed={3} />
        {/* footfall bars: one stride, each foot's time on the ground, with a line at now */}
        <Label x={barX} y={1470} size={26} bold>Which feet are on the ground (one stride)</Label>
        {LEGS.map((l, i) => {
          const y = 1500 + i * 62, p = (g.phase[l] - g.phase.LH + 1) % 1, d = l[1] === 'F' ? g.duty.fore : g.duty.hind;
          const segs: [number, number][] = p + d <= 1 ? [[p, p + d]] : [[p, 1], [0, p + d - 1]];
          return <g key={l}>
            <Label x={barX - 60} y={y + 34} size={24} bold color={BAR[l]}>{l}</Label>
            <rect x={barX} y={y} width={barW} height={44} fill="#E0D2B0" />
            {segs.map(([a, b], j) => <rect key={j} x={barX + a * barW} y={y} width={(b - a) * barW} height={44} fill={BAR[l]} opacity={fr.feet[l].planted ? 1 : 0.55} />)}
          </g>;
        })}
        <rect x={barX + (((ph - g.phase.LH) % 1 + 1) % 1) * barW - 2} y={1490} width={4} height={264} fill={INK} />
        <Label x={barX} y={1800} size={22}>LH = left hind, LF = left fore, RH = right hind, RF = right fore. A real walk goes hind, then the fore on the SAME side.</Label>
        <Label x={barX} y={1834} size={22}>{`feet on the ground: ${m.minDown} to ${m.maxDown} · in the air ${(m.airFrac * 100).toFixed(0)} % of the stride · stride time ${stride.toFixed(2)} s`}</Label>
      </svg>
    </AbsoluteFill>
  );
};
