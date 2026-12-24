/* A BURIAL WALKS OUT OF THE GATE (top-tier task 4, second round, 2026-12-24): the PEOPLE side of the next video's funeral,
   as a worked example to copy. The plan of Bury has "a village funeral going out of the gate, sons carrying the wrapped
   body on an open bier, veiled mourners" seen wide from high up, the camera rising.

   What is on the page, ten seconds:
     four bearers       `carryParty` (src/engine/motion/CarryParty.ts): one planned walk each, the same pace to the last
                        digit, so they keep ONE beat (78 steps a minute here), neighbours on opposite feet; style
                        `procession` under a shared load. Sons and kin, so they wear the signs of mourning
                        (`mourning(look, {head: false})`: the carrying shoulder is left free)
     the bier           drawn THROUGH the four carrying shoulders (`shoulderAt`), so it lies on them whatever the camera
                        does. It is a plain stand-in: the prop kit has no bier yet (hand-over, proposal 14)
     three mourners     `castPerson({role: 'mourner'})`, each on a walk of their own behind the bier (`followRoute`): the
                        woman walks `grief`, the old man `procession`, the young man `sad`. They keep the bier's speed
                        with their own step, so their beat differs from the bearers' (72 to 78 steps a minute)
     every foot         planted on its own floor point, in depth too: `locoRig(f, {place: routePlace3(cam, lane)})`
     the camera         9.0 m up rising to 9.8 m, travelling with the bier

   THE ORDER OF DRAWING (the part to copy):
     1  the far pole                                  (so it passes BEHIND the far bearers' heads)
     2  the far BACK bearer                           (he is the farthest: the bier is in front of his body)
     3  the bed, the wrapped body, the near pole
     4  the far FRONT bearer, then the two near ones  (every pole behind a head, every hand over its pole)
   All of it is one entry of `characters` (it sorts as one thing); four more entries that draw nothing give the bearers
   their floor shadows. Everybody carries on the LEADING shoulder as the picture shows it (`leadSide`): each head then
   sits behind its pole point, and the pole ahead of each man runs clear of his own body.
   The far back bearer's carrying hand is hidden behind the wrapped head: he reads as the man who walks at the head end
   with the bier on his far shoulder. On the third try his arm was drawn once more OVER the bier (`layer="arms"`): it lay
   on the white wrapping like an arm coming out of it, so that was taken out. A hidden hand is the smaller fault.

   SIZES. The wrapped body is one of these people lying down: as long as a bearer is tall, with a head as big as theirs.
   The bed is a head wide. The first try had a bier of true size (0.55 m) and a body of real proportions: it was a toy
   stretcher between the heads, and the far bearer seemed to hold a white bundle in his arms.

   THE LAYOUT was searched in numbers before building, and it is narrow. Nothing may cover a face, the wrapped body must
   be seen, the party must fit the tall frame: that needs the way at about 45 degrees to the camera and a camera about 9 m
   up. From 5 m the wrapped head and the far back bearer's head lie on top of each other, and the near front bearer's
   head hides the rest of the body (seen on the second try). Straighter at the camera the back pair hides behind the
   front pair; more across the picture the party is too wide.

   What the sources say, and what is our choice. An open bier carried on the shoulders, no coffin, out of the town gate to
   tombs outside (Luke 7:12-14; certain). The body wrapped in linen, the face bound with its own cloth (John 11:44; certain).
   Mourners: a torn neckline, bare feet, a covered head, dust (see `mourning` in src/characters/Casting.ts). Our choices:
   four bearers; the feet lead; a wall and gate of plain stone. A flute player belongs here too (Matt 9:23) and is left out:
   there is no double pipe in the prop kit yet.

   Not on this page: the light plan. In a video every figure is wrapped in `<Lit plan at>` as always.

   WHAT A WALK AT 45 DEGREES LOOKS LIKE ON THIS FIGURE. The feet follow the way, the drawn hips face the camera. So the
   bare legs open wide on one step (the far foot leads) and cross on the next (the near foot leads). That is the true
   picture of a walk seen at an angle, drawn with a body that cannot turn. Where they cross, the rig draws the leg whose
   foot is farther from the camera first, so the near leg lies over the far foot (Person.tsx, only for feet planted in
   depth; this page found the fault: a far foot drawn half-way up the near shin).

   Checks:  GL=angle node tools/probe_scene.mjs BierProcessionTest --every 1
            npx tsx tools/qa_walk.ts out/qa/BierProcessionTest_probe.json
   Measured 2026-12-24: seven walkers, 300 frames, every planted foot 0.00 px a frame; PASS with one note (SLOW-MO on the
   young mourner, 72 steps a minute: he keeps the bier's speed, 0.42 m a second, and that is right behind a load). */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Stylized3DEnvironment, InkBox, type Cam3, type V3, type Char3} from '../../../engine/Stylized3DEnvironment';
import {LampstandStyle, LampRig} from '../../../engine/Lampstand';
import {routeAt, locoRig, followRoute, type Route} from '../../../engine/motion/Locomotion';
import {routePlace3, lineAt} from '../../../engine/motion/WalkPlace3';
import {carryParty, leadSide, carried, shoulderAt, poleGrip, bierSpots} from '../../../engine/motion/CarryParty';
import {rigProps, oneHand, claspedHands} from '../../../engine/hands/TwoHands';
import {castPerson, castRig, mourning} from '../../../characters/Casting';
import {figureFit} from '../../../characters/Proportions';

const INK = '#1B1611';
const BIER_SPOTS = bierSpots(1080, 0.5);        // 2.7 m between the shoulders along the bier; under this camera a bed a head wide
export const BIER_PROCESSION_FRAMES = 300;

/* ---- the way on the floor: out of the gate, toward the camera and to its right, at 45 degrees ---- */
const TH = (45 * Math.PI) / 180;
const U: [number, number] = [Math.sin(TH), Math.cos(TH)];              // along the way (x, z)
const R: [number, number] = [-Math.cos(TH), Math.sin(TH)];             // to the RIGHT of the way they walk: here that is nearer the camera
const A0: V3 = [-2, 0, -12];                                            // where the way starts, two metres outside the gate
const lane = (across: number) => lineAt([A0[0] + R[0] * across, 0, A0[2] + R[1] * across], [A0[0] + R[0] * across + U[0] * 10, 0, A0[2] + R[1] * across + U[1] * 10]);
const MID = lane(0);
// the walk began three seconds before the page does, so everybody is in full stride on the first frame
const T0 = -3, X0 = 560, X1 = X0 + 2400;                                // the bier's middle, rig units along the way
const KEY: V3 = [0.3, 0.8, 0.55];                                       // the light: from the near right, so the wall's face is lit

/* ---- the camera: high, rising, travelling with the bier (it keeps its direction, so the wall and the floor slide by) ---- */
const camFor = (t: number, mid: number): Cam3 => {
  const e = Math.min(1, Math.max(0, t / 10)), k = e * e * (3 - 2 * e), g = MID(mid - 280);
  return {pos: [g[0] + 0.5, 9.0 + 0.8 * k, g[2] + 11.8], target: [g[0], 0.9, g[2]], fov: 46};
};

/* ---- the people ---- */
const bearerOf = (age: number, seed: number, role: 'farmer' | 'fisherman' | 'craftsman' | 'any', ashes: boolean) => {
  const r = castRig(castPerson({era: 'herodianJudea', sex: 'm', age, seed, role}));
  return {...r, look: mourning(r.look, {head: false, ashes})};
};
// in the order of BIER_SPOTS: front left, front right, back left, back right (left and right of the way)
const BEARERS = [bearerOf(31, 211, 'farmer', false), bearerOf(26, 223, 'any', true), bearerOf(38, 237, 'craftsman', true), bearerOf(22, 241, 'fisherman', false)];
const mournerOf = (sex: 'm' | 'f', age: number, seed: number) => castRig(castPerson({era: 'herodianJudea', sex, age, seed, role: 'mourner'}));
const MOURNERS = [mournerOf('f', 44, 347), mournerOf('m', 63, 331), mournerOf('m', 19, 358)];
const fitOf = (r: {age: number; heightK: number}) => figureFit({age: r.age, heightK: r.heightK});

// the leading shoulder: read off the picture (the way does not turn, so it holds for the shot)
const CAM0 = camFor(0, X0 + 400);
const SIDE = leadSide(routePlace3(CAM0, MID)(X0).x, routePlace3(CAM0, MID)(X0 + 800).x);
const PARTY = carryParty({t0: T0, x0: X0, to: X1, side: SIDE, spots: BIER_SPOTS, seed: 4});
// the mourners walk behind the front pair: how far back (rig units), across (metres), and how
const BEHIND: {gap: number; across: number; style: 'grief' | 'procession' | 'sad'; lag: number}[] = [
  {gap: 1400, across: 0.8, style: 'grief', lag: 0.35}, {gap: 1640, across: -0.9, style: 'procession', lag: 0.6}, {gap: 1840, across: 0.9, style: 'sad', lag: 0.2}];
const FOLLOW: Route[] = BEHIND.map((b, i) => followRoute(PARTY.men[1].plan, {gap: b.gap, lag: b.lag, style: b.style, seed: 60 + i}));
// here the far side is the left of the way: far pole = back left to front left, near pole = back right to front right
const FAR = {back: 2, front: 0}, NEAR = {back: 3, front: 1};
/* The mourners' hands. Their dress says who they are; the grief is ACTED, with the hands too. In the order of MOURNERS:
   the woman holds a fist to her breast (women "bewailed" him, in the Greek "beat themselves": Luke 23:27; also 8:52, 23:48;
   Nahum 2:7; certain as text); the old man's arms are still (one still figure beside two who act); the young man walks
   with his hands clasped at the chest (our choice: no verse names it). All three are plans of the hand planner at chest
   height, where a hand comes out of the mantle by itself. NOT drawn: a hand laid on the head (2 Sam 13:19; Jer 2:37).
   This figure's arm does not reach the top of its own head, and a raised arm goes under the mantle over the head.
   The fist is at y -356, on the breast: at -330 (the shelf's own `beatBreast`, made for a close shot) it sat at her belt in
   this wide picture and the rig audit read it as a hand on the hip (FREE-ARM). */
const MOURNER_HANDS = [rigProps(oneHand('r', [40, -356], {kind: 'fist', palm: [90, -72]})), {}, rigProps(claspedHands([0, -338], 'l'))];

/* ---- the bier: a plain stand-in, drawn through the four carrying shoulders ---- */
type P2 = {x: number; y: number; scale: number};
type PoleLine = {b: P2; f: P2};
const mix = (a: P2, b: P2, k: number): P2 => ({x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, scale: a.scale + (b.scale - a.scale) * k});
const hull = (pts: [number, number][]) => {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o: number[], a: number[], b: number[]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: [number, number][] = [], up: [number, number][] = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of [...p].reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return [...lo.slice(0, -1), ...up.slice(0, -1)];
};
const dOf = (pts: [number, number][]) => `M ${pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L ')} Z`;
// a pole: from 100 rig units behind the back shoulder to 190 past the front one (the front man's hand is at 70)
const Pole: React.FC<{p: PoleLine; sw: number}> = ({p: {b, f}, sw}) => {
  const len = Math.hypot(f.x - b.x, f.y - b.y) || 1, p0 = mix(b, f, -(100 * b.scale) / len), p1 = mix(b, f, 1 + (190 * f.scale) / len);
  const nx = -(f.y - b.y) / len, ny = (f.x - b.x) / len, w0 = 15 * p0.scale, w1 = 15 * p1.scale;
  return <path d={dOf([[p0.x + nx * w0, p0.y + ny * w0], [p1.x + nx * w1, p1.y + ny * w1], [p1.x - nx * w1, p1.y - ny * w1], [p0.x - nx * w0, p0.y - ny * w0]])} fill="#8A6A45" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />;
};
// The piece of the pole that is IN a bearer's hand: the rig draws it over the palm and under the fingers (`hold`), so the
// fingers wrap the pole. Same thickness and colour as the pole, no end caps; `sw` = the pole's outline in his own units.
const PoleInHand: React.FC<{angle: number; sw: number}> = ({angle, sw}) => (
  <g transform={`rotate(${angle.toFixed(2)})`}>
    <rect x={-44} y={-15} width={88} height={30} fill="#8A6A45" />
    <path d="M -44 -15 L 44 -15 M -44 15 L 44 15" stroke={INK} strokeWidth={sw} fill="none" />
  </g>
);
// the bed and the body lie between these two fractions of the poles (0 = the back shoulders, 1 = the front ones)
const BED: [number, number] = [0.1, 0.9], BODY: [number, number] = [0.205, 0.853];
const Bed: React.FC<{far: PoleLine; near: PoleLine; sw: number}> = ({far, near, sw}) => {
  const F = (k: number) => mix(far.b, far.f, k), Nr = (k: number) => mix(near.b, near.f, k), c = [F(BED[0]), Nr(BED[0]), Nr(BED[1]), F(BED[1])];
  return (
    <g>
      <path d={dOf(c.map((p) => [p.x, p.y]))} fill="#6F5335" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
      {Array.from({length: 8}, (_, i) => BED[0] + ((i + 1) / 9) * (BED[1] - BED[0])).map((k) => { const a = F(k), b = Nr(k); return <path key={k} d={`M ${a.x.toFixed(1)} ${a.y.toFixed(1)} L ${b.x.toFixed(1)} ${b.y.toFixed(1)}`} stroke="#4A3622" strokeWidth={sw * 0.8} />; })}
    </g>
  );
};
// The wrapped body, one of these people lying on the back, the head at the back of the bier and the feet leading.
// Each station: [along the body 0..1, half width, height, how far its underside is off the bed], in rig units.
const FORM: [number, number, number, number][] = [
  [0.0, 55, 110, 70], [0.05, 105, 190, 30], [0.13, 135, 240, 5], [0.22, 140, 250, 0], [0.31, 130, 235, 0], [0.38, 100, 180, 0], [0.42, 78, 120, 0],   // the head
  [0.47, 104, 118, 0], [0.6, 100, 124, 0], [0.74, 86, 104, 0], [0.86, 70, 84, 0], [0.95, 60, 76, 0], [0.985, 56, 118, 0], [1.0, 46, 100, 0]];           // shoulders to the toes
const Wrapped: React.FC<{far: PoleLine; near: PoleLine; sw: number}> = ({far, near, sw}) => {
  const ring = (u: number, hw: number, h: number, lift: number, n = 18): [number, number][] => {
    const k = BODY[0] + u * (BODY[1] - BODY[0]), a = mix(far.b, far.f, k), b = mix(near.b, near.f, k), sc = (a.scale + b.scale) / 2;
    const cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2, L = Math.hypot(b.x - a.x, b.y - a.y) || 1, ax = (b.x - a.x) / L, ay = (b.y - a.y) / L;
    return Array.from({length: n}, (_, i) => { const q = (i / n) * Math.PI * 2; return [cx + ax * hw * sc * Math.cos(q), cy + ay * hw * sc * Math.cos(q) - lift * sc - (h * sc / 2) * (1 + Math.sin(q))] as [number, number]; });
  };
  // a loft from ring to ring: every piece is the hull of two neighbours, so the neck and the ankles keep their dips
  const pieces = FORM.slice(0, -1).map((s, i) => dOf(hull([...ring(...s), ...ring(...FORM[i + 1])])));
  const band = (u: number, hw: number, h: number) => ring(u, hw, h, 0, 24).slice(0, 13).map((p, i) => `${i ? 'L' : 'M'} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
  const sc = (far.b.scale + near.f.scale) / 2;
  return (
    <g>
      {pieces.map((d, i) => <path key={`o${i}`} d={d} fill={INK} stroke={INK} strokeWidth={sw * 2} strokeLinejoin="round" />)}
      {pieces.map((d, i) => <path key={`s${i}`} d={d} fill="#C9BEA4" />)}
      <clipPath id="bierWrapped">{pieces.map((d, i) => <path key={i} d={d} />)}</clipPath>
      <g clipPath="url(#bierWrapped)"><g transform={`translate(${(-10 * sc).toFixed(1)} ${(-34 * sc).toFixed(1)})`}>{pieces.map((d, i) => <path key={`l${i}`} d={d} fill="#EAE1CD" stroke="#EAE1CD" strokeWidth={sw} />)}</g></g>
      {/* the bands of the wrapping, and the cloth bound about the face */}
      {([[0.53, 103, 121], [0.66, 94, 115], [0.79, 79, 95], [0.91, 64, 80]] as [number, number, number][]).map(([u, hw, h]) => <path key={u} d={band(u, hw, h)} fill="none" stroke="#A99A78" strokeWidth={sw * 0.75} strokeLinecap="round" />)}
      <path d={band(0.2, 139, 249)} fill="none" stroke="#A99A78" strokeWidth={sw * 0.75} strokeLinecap="round" />
      <path d={band(0.33, 124, 224)} fill="none" stroke="#A99A78" strokeWidth={sw * 0.75} strokeLinecap="round" />
    </g>
  );
};

/* ---- the place: a plain wall with a gate behind them, a sand floor, the bier's own shadow ---- */
const WALL = '#B9AA8C', WALL_D = '#9C8E73';
const Place: React.FC<{mid: number}> = ({mid}) => {
  // the wall stands square to the way, 2 m behind where the way starts; the gate is 3 m wide
  const g: V3 = [A0[0] - U[0] * 2, 0, A0[2] - U[1] * 2], rot: V3 = [0, -Math.atan2(R[1], R[0]), 0];
  const at = (k: number, y: number, back = 0): V3 => [g[0] + R[0] * k - U[0] * back, y, g[2] + R[1] * k - U[1] * back];
  // the bier's shadow: the bed is 1.08 m up, so its shadow lies that far divided by the light's slope, away from the light
  const flat = Math.hypot(KEY[0], KEY[2]), far = 1.08 / (KEY[1] / flat), s = MID(mid);
  return (
    <>
      <InkBox pos={[0, -0.1, -12]} size={[80, 0.2, 80]} color="#CDB98E" kind="matte" edge={0} shadow={false} />
      <InkBox pos={at(-9, 2.3)} rot={rot} size={[15, 4.6, 0.9]} color={WALL} kind="matte" />
      <InkBox pos={at(9, 2.3)} rot={rot} size={[15, 4.6, 0.9]} color={WALL} kind="matte" />
      <InkBox pos={at(0, 4.0)} rot={rot} size={[3.2, 1.2, 0.9]} color={WALL} kind="matte" />
      <InkBox pos={at(0, 1.7, 1.4)} rot={rot} size={[3.4, 3.4, 0.4]} color="#4A4034" kind="matte" edge={0} shadow={false} />
      <InkBox pos={at(-1.75, 1.7)} rot={rot} size={[0.5, 3.4, 1.1]} color={WALL_D} kind="matte" />
      <InkBox pos={at(1.75, 1.7)} rot={rot} size={[0.5, 3.4, 1.1]} color={WALL_D} kind="matte" />
      {/* a worn track from the gate: a mark every 1.3 m, so a foot that stays on its spot can be seen to stay */}
      {Array.from({length: 9}, (_, i) => <InkBox key={i} pos={[MID(i * 520 - 200)[0], 0.012, MID(i * 520 - 200)[2]]} rot={rot} size={[3.2, 0.024, 0.07]} color="#B9A478" kind="matte" edge={0} shadow={false} />)}
      <group position={[s[0] + 0.24 - (KEY[0] / flat) * far, 0.03, s[2] - (KEY[2] / flat) * far]} rotation={[0, TH, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}><planeGeometry args={[0.78, 2.3]} /><meshBasicMaterial color="#231A12" transparent opacity={0.12} depthWrite={false} /></mesh>
        <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}><planeGeometry args={[0.6, 2.1]} /><meshBasicMaterial color="#231A12" transparent opacity={0.12} depthWrite={false} /></mesh>
      </group>
    </>
  );
};

export const BierProcessionTest: React.FC = () => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig(), t = frame / fps;
  const fs = PARTY.men.map((m) => routeAt(m.route, t)), mid = fs[0].x - BIER_SPOTS[0].ahead;
  const cam = camFor(t, mid);
  // every bearer's place and numbers once: for his own drawing and for the bier that lies on his shoulder
  const men = PARTY.men.map((m, i) => {
    const at = lane(m.spot.across), f = fs[i], lr = locoRig(f, {place: routePlace3(cam, at)}), who = BEARERS[i];
    return {m, at, f, lr, who, sh: shoulderAt(lr, SIDE, {fit: fitOf(who), build: who.build, hipBob: f.hipBob})};
  });
  const far: PoleLine = {b: men[FAR.back].sh, f: men[FAR.front].sh}, near: PoleLine = {b: men[NEAR.back].sh, f: men[NEAR.front].sh};
  const sw = Math.max(2.5, 5.5 * ((far.b.scale + near.f.scale) / 2));
  const bearer = (i: number) => {
    const {m, f, lr, who} = men[i], pole = i === FAR.back || i === FAR.front ? far : near;
    // the carrying hand: from the hand planner, with the piece of pole it holds (the other arm hangs)
    const grip = poleGrip(SIDE, [pole.f.x - pole.b.x, pole.f.y - pole.b.y], {build: who.build, ahead: 72}), k = lr.scale * fitOf(who);
    return <LampRig key={i} {...lr} {...who} t={t} seed={m.seed} pose="idle" autoPose={false} weight={false} shadow={false} acting={[[-1, 'solemn']]}
      life={{...lr.life, feet: carried(lr.life.feet)}} {...rigProps(grip.plan)} hold={{[SIDE]: <PoleInHand angle={grip.angle} sw={sw / k} />} as {l?: React.ReactNode; r?: React.ReactNode}} />;
  };
  const chars: Char3[] = [
    // the bearers' floor shadows: four entries that draw nothing
    ...men.map(({at, f}, i): Char3 => ({id: `bearer${i}`, pos: at(f.x), keyDir: KEY, render: () => null})),
    {id: 'party', pos: MID(mid), noShadow: true, render: () => (
      <LampstandStyle>
        <Pole p={far} sw={sw} />
        {bearer(FAR.back)}
        <Bed far={far} near={near} sw={sw} />
        <Wrapped far={far} near={near} sw={sw} />
        <Pole p={near} sw={sw} />
        {bearer(FAR.front)}{bearer(NEAR.back)}{bearer(NEAR.front)}
      </LampstandStyle>
    )},
    ...FOLLOW.map((route, i): Char3 => {
      const at = lane(BEHIND[i].across), f = routeAt(route, t), who = MOURNERS[i];
      return {id: `mourner${i}`, pos: at(f.x), keyDir: KEY, render: () => { const lr = locoRig(f, {place: routePlace3(cam, at)});
        return <LampstandStyle><LampRig {...lr} {...who} t={t} seed={300 + i} pose="idle" autoPose={false} weight={false} shadow={false} acting={[[-1, 'sad']]} life={{...lr.life}} {...MOURNER_HANDS[i]} /></LampstandStyle>; }};
    }),
  ];
  return (
    <AbsoluteFill style={{background: '#D8C4A2'}}>
      <Stylized3DEnvironment t={t} camera={cam} set={<Place mid={mid} />} characters={chars} light={{bg: '#D8C4A2', fog: ['#D8C4A2', 26, 70], keyDir: KEY}} />
      <AbsoluteFill>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <text x={540} y={190} textAnchor="middle" fontFamily="Montserrat, Arial" fontWeight={800} fontSize={36} fill={INK} stroke="#F6EEDC" strokeWidth={7} paintOrder="stroke">A BURIAL WALKS OUT OF THE GATE</text>
          <text x={540} y={232} textAnchor="middle" fontFamily="Montserrat, Arial" fontWeight={600} fontSize={25} fill="#3E352B" stroke="#F6EEDC" strokeWidth={6} paintOrder="stroke">four bearers, one bier, mourners behind: no planted foot slides</text>
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
