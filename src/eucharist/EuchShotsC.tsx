/* GROUP C of "eucharist" (docs/eucharist/build_brief.md): frames 1717 to 1923 and 2014 to 2614.
     S17  S17b  S18  S18b   the upper room at night. S18b is the video's ONE hero moment: the loaf breaks in His two hands.
     S20  S20b              Ignatius at the ship's rail, chained, about AD 110; his line on the sheet.
     S21  S21b  S22  S22b  S22c   a Sunday in a house in Rome, about AD 155.
     S23  S23b              the helper carries a piece to an old woman; the linen opens in her hands.
   Every time comes from a spoken word (euchTimes.ts). The places and things are in EuchWorldC.tsx. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {LampRig, LampstandStyle, type LampRigProps} from '../engine/Lampstand';
import type {V3} from '../engine/Stylized3DEnvironment';
import {HeroSetShot, presetFor, setLampPlans} from '../engine/sets/HeroSet';
import {frameExact} from '../engine/camera/CameraStd';
import type {Cam3} from '../engine/camera/Lens';
import {Over, Wrap} from '../joseph/JosephScenes';
import {lightPlan} from '../engine/light/LightPlan';
import {Lit} from '../engine/light/LightKit';
import {armFor, claspedHands, cuppedHands, handOnChest, oneHand, rigProps, scrollOpen, shaftHold} from '../engine/hands/TwoHands';
import {bothHands, OpenScroll, Shaft, SpearHead} from '../engine/hands/HeldProps';
import {HerodianLamp, ReedPenHeld} from '../props/Period1st';
import {Label, VerseCard} from '../engine/words/WordsKit';
import {APOSTLE_BODIES, Apostle, HELPER, IGNATIUS, Jesus, JESUS, OLD_WOMAN, PETER_L, PRESIDER, Peter, READER, SAYS, SOLDIER_1, SOLDIER_2, romePerson} from './EuchCast';
import {FPS, S, at, endOf, fr, wordsE} from './euchTimes';
import {BreadPiece, CStage, Chain, CloseHand, Crumbs, CupFlat, DishFlat, FIT, HarbourBack, INK, LinenFold, LoafHalf, type P3, type Pt, RM, ROME, ROME_MORNING, ROOM_C, RomeRoom, RomeTable, RomeTableThings, ScrollCase, Seat, Sheet, ShipBehind, TABLE_LAMPS,
  ShipRail, StairWallBack, StairWallFront, TABLE_THINGS, WaxSeal, WristIron, ease, h1, litPeople, place} from './EuchWorldC';

type RP = Omit<LampRigProps, 'look'>;
type Body = Partial<LampRigProps> & {look: LampRigProps['look']};
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
/** 0..1, eased, from `a` seconds over `d` seconds */
const go = (t: number, a: number, d: number) => ease((t - a) / d);
/** a camera move that is already under way at the cut and settles */
const settle = (x: number) => 1 - Math.pow(1 - cl(x), 1.7);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const Rig: React.FC<{b: Body} & RP> = ({b, ...p}) => <LampRig {...({...b, ...p} as LampRigProps)} look={b.look} />;

/** seconds without captions: a verse card or big words on screen say the same words */
export const QUIET_C: [number, number][] = [
  [S.S18b, S.S19],                         // LUKE 22:19 "This is my body."
  [at('the flesh', 69.5) - 0.1, S.S21],    // "THE FLESH OF OUR SAVIOUR"
  [S.S22, S.S22b],                         // READINGS
  [S.S22c, S.S23],                         // EVERYONE RECEIVES
  [S.S23b, S.S24],                         // FIRST APOLOGY 66 "not as common bread"
];

/** a camera at `pos` that puts the point `look` at the screen height `yPx` (and at `xPx` across) */
export const aimCam = (pos: V3, look: V3, yPx: number, fov: number, xPx = 540): Cam3 => {
  const f = 960 / Math.tan((fov * Math.PI) / 360), dx = look[0] - pos[0], dz = look[2] - pos[2], d = Math.hypot(dx, dz);
  const yaw = Math.atan2(dx, -dz) - Math.atan((xPx - 540) / f), pitch = Math.atan2(look[1] - pos[1], d) - Math.atan((960 - yPx) / f);
  const dir: V3 = [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)];
  return {pos, target: [pos[0] + dir[0] * 10, pos[1] + dir[1] * 10, pos[2] + dir[2] * 10], fov};
};

/* ================================================================================================ the upper room
   Thirteen sit on mats round ONE long low table, seen from its door end. He is at the far end, in the middle, John and Peter
   beside Him and one more at each far corner; three sit down each side, each nearer one a little lower in the picture; two
   at the near end have their backs to us and frame the table. The camera is near and no higher than it must be for His
   face to stand clear above every head in front (about 8 degrees above His eye line, never a look down on Him). */
type SeatDef = {id: string; i: number; pos: V3; turned: number; behind?: boolean; seed: number};
const SEATS: SeatDef[] = [
  {id: 'john', i: 1, pos: [-0.72, 0, -3.2], turned: 20, behind: true, seed: 311},
  {id: 'peter', i: -1, pos: [0.72, 0, -3.2], turned: -20, behind: true, seed: 312},
  {id: 'a2', i: 2, pos: [-1.38, 0, -2.78], turned: 38, seed: 313},
  {id: 'andrew', i: 0, pos: [1.38, 0, -2.78], turned: -38, seed: 314},
  {id: 'a3', i: 3, pos: [-1.62, 0, -2.05], turned: 72, seed: 315},
  {id: 'a4', i: 4, pos: [1.62, 0, -2.05], turned: -72, seed: 316},
  {id: 'a9', i: 9, pos: [-0.98, 0, -0.3], turned: 98, seed: 321},
  {id: 'a10', i: 10, pos: [0.98, 0, -0.38], turned: -98, seed: 322},
  {id: 'a5', i: 5, pos: [-1.06, 0, 0.45], turned: 125, seed: 319},
  {id: 'a6', i: 6, pos: [1.06, 0, 0.4], turned: -125, seed: 320},
  {id: 'a7', i: 7, pos: [-0.74, 0, 1.2], turned: 168, seed: 317},
  {id: 'a8', i: 8, pos: [0.74, 0, 1.24], turned: -168, seed: 318},
];
const ROOM_KEY = presetFor(ROOM_C, 'lamp').keyDir as V3;
const HIS_SEAT: V3 = [0, 0, RM.zJ], HIS_EYES: V3 = [0, 1.0, RM.zJ];
/** the one flat round loaf in His two hands: its width (rig units), where each hand holds it (from its middle), the size of the
    hands in the near views (they are held toward us), the hand shape: at the two sides, the thumb on top, the fingers under */
export const LOAF = {d: 192, g: 88, gy: 2, hand: 1.7};
export type LoafGrip = {kind: string; g: number; gy: number; l: object; r: object};
/* THE HERO HOLD (2026-12-30, after the first drawing read as two ovals on the loaf): each hand grips the near edge of the loaf,
   the four fingers curled over its rim toward us, the thumb under the loaf where a real thumb would be. The forearms go back
   and down to His elbows, so they are behind the fists and behind the table: the arms layer is cut at the table's far edge
   (Seat overCutY) and no forearm is drawn in front. Keep the hands between y -318 and -340: lower and the arm turns the
   fist on its side, higher and the sleeve lines cross. */
/* the thumb of each hand lies on the top of the loaf (drawn with the loaf, under the fingers the rig draws over its rim): with only
   the four fingers seen, two blind hand reviewers read the hero hold as loose finger blocks with no thumb, three rounds running */
const LOAF_THUMB = {skin: JESUS.skin as string, shade: (JESUS as {skinShade?: string}).skinShade ?? '#CC9C6E', base: [80, 2] as Pt, tip: [44, -20] as Pt, w: 20};
/* round 6: the WHOLE holding hand is drawn by hand with the loaf (thumb on the top, fingers under the near rim); the rig's own hand is a
   small resting hand under the loaf (`holdOver`). Two blind hand reviewers read the rig's fingers over the rim as a fist stuck on the front. */
const LOAF_HAND = {skin: JESUS.skin as string, shade: (JESUS as {skinShade?: string}).skinShade ?? '#CC9C6E', sleeve: JESUS.robe as string};
const LOAF_REST: LoafGrip = {kind: 'rest', g: LOAF.g, gy: LOAF.gy, l: {point: -90}, r: {point: -90}} as LoafGrip;
export const LOAF_GRIP: LoafGrip = {kind: 'lateral', g: LOAF.g, gy: LOAF.gy, l: {roll: 0, pitch: 25, point: -70}, r: {roll: 0, pitch: 25, point: -110, curl: [0, 4, 6, 8]}};
export const loafHands = (y: number, gap: number, grip: LoafGrip = LOAF_GRIP, size = LOAF.hand) => ({hands: {l: [-grip.g - gap / 2, y] as Pt, r: [grip.g + gap / 2, y] as Pt},
  trueHand: {l: {kind: grip.kind, size, ...grip.l}, r: {kind: grip.kind, size, ...grip.r}}});
type Hands = {y: number; gap: number; tilt: number; crack: number; broken: number};
const UpperRoom: React.FC<{t: number; cam: Cam3; /** a near shot: only John and Peter are drawn beside Him */ close?: boolean; hands?: Hands; says?: boolean; pitch?: number; lookY?: number; /** a near shot: the table lamp stays only if it is farther than this z */ tableTo?: number; seats?: SeatDef[]; children?: React.ReactNode}> = ({t, cam, close, hands, says, pitch = 0.1, lookY = 0, tableTo, seats = SEATS, children}) => {
  const cutY = place(cam, [0, RM.tH, RM.tBack]).y;
  const lap = {hands: {l: [-48, -262] as Pt, r: [48, -262] as Pt}, trueHand: {l: {kind: 'rest' as const}, r: {kind: 'rest' as const}}};
  const christ: P3 = {id: 'christ', pos: HIS_SEAT, noShadow: true, draw: (p) => {
    const own = {t, seed: 301, alive: 'breath', expression: says ? 'solemn' : 'serene', pitch, lookY, ...(says ? {says: SAYS.body} : {}),
      ...(hands ? {...loafHands(hands.y, 0, LOAF_REST, 0.45), holdOver: {l: true, r: true}, hold: {
        l: <g><g transform={`translate(${-hands.gap / 2} 0) rotate(${-hands.tilt})`}><LoafHalf side={-1} d={LOAF.d} g={LOAF.g} gy={LOAF.gy} open={hands.broken} crack={hands.crack} uid="lfA" hand={LOAF_HAND} /></g></g>,
        r: <g><g transform={`translate(${hands.gap / 2} 0) rotate(${hands.tilt})`}><LoafHalf side={1} d={LOAF.d} g={LOAF.g} gy={LOAF.gy} open={hands.broken} crack={hands.crack} uid="lfB" hand={LOAF_HAND} /></g></g>}} : lap)} as unknown as RP;
    return <Seat id="cseat" x={p.x} y={p.y} scale={p.scale} robe={JESUS.robe} shade={JESUS.robeShade ?? JESUS.robe} cutY={cutY} overCutY={hands ? cutY + 3 : undefined}
      rig={(x, y, scale) => <Jesus x={x} y={y} scale={scale} {...own} {...(hands ? {layer: 'body'} : {})} />}
      over={hands ? (x, y, scale) => <Jesus x={x} y={y} scale={scale} {...own} layer="arms" feetHidden /> : undefined} />;
  }};
  const others: P3[] = seats.filter((s) => !close || s.behind).map((s) => {
    const look = s.i < 0 ? PETER_L : APOSTLE_BODIES[s.i].look, a = Math.abs(s.turned);
    return {id: s.id, pos: s.pos, noShadow: true, draw: (p) => (
      <Seat id={`st${s.id}`} x={p.x} y={p.y} scale={p.scale} robe={look.robe} shade={look.robeShade ?? look.robe} turned={s.turned} cutY={s.behind ? cutY : undefined} rig={(x, y, scale) => {
        const c = {x, y, scale, t, seed: s.seed, alive: 'breath', turned: s.turned, expression: 'peaceful', pitch: a < 40 ? (close ? 0.35 : 0.1) : 0, ...(a < 40 ? lap : {})} as unknown as RP;
        return s.i < 0 ? <Peter {...c} /> : <Apostle i={s.i} {...c} />;
      }} />
    )};
  });
  return (
    <HeroSetShot def={ROOM_C} angle="along" hour="lamp" t={t} camera={cam} opts={{loaf: hands ? 0 : 1, close: close ? tableTo ?? -9 : 0}} roomShade
      characters={(c) => litPeople([christ, ...others], c, setLampPlans(ROOM_C, 'along', 'lamp', c, t), ROOM_KEY, undefined, close)}>
      {/* a near shot: the plain cup, the dish and the rest of the meal, drawn flat and clean where they stand on the table */}
      {close && <Over>{TABLE_THINGS.filter((q) => cam.pos[2] - q.z > 0.8).map((q, i) => { const p = place(cam, [q.x, RM.tH, q.z]);
        return <g key={i} transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`}>{q.kind === 'cup' ? <CupFlat ppm={p.ppm * (q.his ? 1.3 : 1)} /> : <DishFlat ppm={p.ppm} />}</g>; })}
        {TABLE_LAMPS.filter((q) => cam.pos[2] - q[1] > 0.8).map((q, i) => { const p = place(cam, [q[0], RM.tH, q[1]]);
          return <HerodianLamp key={`l${i}`} x={p.x} y={p.y} s={p.ppm * 0.0125} t={t} dir={q[2]} seed={21 + i * 2} glowR={p.ppm * 0.22} />; })}</Over>}
      {/* the crumbs fall in front of Him and lie on the table by its far edge */}
      {hands && hands.broken > 0 && (() => { const q = place(cam, HIS_SEAT), u = q.scale * FIT, hy = q.y + 212 * q.scale + hands.y * u;
        return <Over><g transform={`translate(${q.x} ${hy}) scale(${u})`}><Crumbs s={t - T_BREAK - 0.08} n={11} floor={(cutY - hy) / u + 10} /></g></Over>; })()}
      {/* night: the room falls away into the dark round the lamplit table (a broad fall-off, centred on the table, not on a head) */}
      {close && <Over><defs><radialGradient id="c18night" cx="540" cy="1080" r="1180" gradientUnits="userSpaceOnUse"><stop offset="0.42" stopColor="#2A1608" stopOpacity={0} /><stop offset="1" stopColor="#2A1608" stopOpacity={0.72} /></radialGradient>
        <linearGradient id="c18top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2A1608" stopOpacity={0.55} /><stop offset="1" stopColor="#2A1608" stopOpacity={0} /></linearGradient></defs>
        <rect x={0} y={0} width={1080} height={1920} fill="url(#c18night)" /><rect x={0} y={0} width={1080} height={620} fill="url(#c18top)" /></Over>}
      {children}
    </HeroSetShot>
  );
};
/** the loaf breaks on the word "body" */
const T_BREAK = at('body', 62.5) - 0.06;

/** the wide of the supper: `v` = 0 the shot's own camera; 1 and 2 are trial cameras for the lab page */
export const S17: React.FC<{t: number; v?: number}> = ({t, v = 0}) => {
  const u = settle((t - S.S17) / (S.S17b - S.S17));
  const cam = v === 1 ? aimCam([0, 2.5, 4.9], HIS_EYES, 470, 52) : v === 2 ? aimCam([0, 1.9, 4.0], HIS_EYES, 520, 52) : aimCam([0, 1.5 - 0.03 * u, 4.6 - 0.4 * u], HIS_EYES, 600 + 6 * u, 52);   // (was 2.2 m high, His eyes at y 500: the camera looked DOWN on Him by 22 degrees; a holy figure is never looked down on. Now 13 degrees, under the rule's 15.)
  return (
    <AbsoluteFill>
      <UpperRoom t={t} cam={cam}>
        {/* the door end of the room is in the half dark: the lamps burn at the table */}
        <Over><defs><linearGradient id="c17dark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#120C08" stopOpacity={0} /><stop offset="1" stopColor="#120C08" stopOpacity={0.6} /></linearGradient></defs>
          <rect x={0} y={1400} width={1080} height={520} fill="url(#c17dark)" /></Over>
      </UpperRoom>
      <Label text="ABOUT A YEAR LATER" at={S.S17 + 0.2} until={S.S17b} x={540} y={300} size={58} anchor="middle" t={t} />
      <Label text="JERUSALEM" at={S.S17 + 0.45} until={S.S17b} x={540} y={372} size={50} anchor="middle" t={t} />
    </AbsoluteFill>
  );
};
/** the three near shots of Him, from the table and a little below His eyes: `s` = His size (rig scale), `eyeY` = where His eyes are */
const nearCam = (s: number, eyeY: number, camY = 0.8, fov = 50): Cam3 => aimCam([0, camY, RM.zJ + 960 / Math.tan((fov * Math.PI) / 360) / (400 * s)], HIS_EYES, eyeY, fov);
/** He holds the loaf before His chest and raises it a little; the hands keep one hold all through (lower than this the wrists
    cannot keep the palms up, and the rig turns the hands over) */
/* heights of the hands, shot by shot: each keeps the fists just above the table's far edge as THAT camera sees it */
const Y_TABLE = -337, Y_WIDE = -340, Y_CHEST = -322, Y_PRESS = -324, Y_UP = -330;
const liftAt = (t: number) => go(t, S.S18b - 0.25, 0.6);
const S17b: React.FC<{t: number}> = ({t}) => {
  const k = go(t, S.S17b + 0.25, 0.8);
  return <UpperRoom t={t} cam={nearCam(1.3, 662)} close hands={{y: mix(Y_TABLE, Y_WIDE, k), gap: 0, tilt: 0, crack: 0, broken: 0}} pitch={mix(0.82, 0.75, k)} lookY={0.8} />;
};
const S18: React.FC<{t: number}> = ({t}) => {
  const k = go(t, S.S18 + 0.1, 0.5);
  return <UpperRoom t={t} cam={nearCam(2.05, 587)} close hands={{y: mix(mix(Y_CHEST, Y_PRESS, k), Y_UP, liftAt(t)), gap: 0, tilt: 0, crack: go(t, S.S18 + 0.35, 0.4), broken: 0}} pitch={0.75} lookY={0.8} />;
};
const S18b: React.FC<{t: number}> = ({t}) => {
  const lift = liftAt(t), b = go(t, T_BREAK, 0.5), set = go(t, T_BREAK + 0.5, 0.6);
  const sayFrom = at('This is my body', 61.8);
  return (
    <AbsoluteFill>
      <UpperRoom t={t} cam={nearCam(1.45, 770)} close says
        hands={{y: mix(Y_PRESS, Y_UP, lift), gap: 38 * b - 4 * set, tilt: 14 * b - 3 * set, crack: 1, broken: b}} pitch={mix(0.75, 0.08, lift)} lookY={mix(0.8, 0, lift)} />
      <VerseCard refText="Luke 22:19" text={'"This is my body."'} words={wordsE} from={sayFrom - 0.05} to={endOf('my body', 61.8) + 0.1} at={S.S18b + 0.04} until={S.S19} y={392} t={t} />
    </AbsoluteFill>
  );
};

/* ================================================================================================ Ignatius at the ship's rail */
const SUN = lightPlan({view: {f: 1883, horizon: 640, cx: 540, camH: 1.53, heading: 0}, from: {az: -42, height: 46, kind: 'sun'}});
const L2 = (el: React.ReactNode, Z = 3, X = 0) => <Lit plan={SUN} at={{X, Z}} shadow={false} edge={2}>{el}</Lit>;
const IG = {x: 540, s: 1.4, feet: 1547, rail: 1080, railD: 124, hK: (IGNATIUS as {heightK?: number}).heightK ?? 1};
/** the hand that writes: the pen between the thumb and two fingers */
export const PEN_HAND: object = {kind: 'tripod', roll: 20};
const spear = shaftHold({through: [112, -372], angle: 86, d: 13, at: {r: 0}});
const S20: React.FC<{t: number}> = ({t}) => {
  const bob = Math.sin(t * 0.9) * 2.4, u = cl((t - S.S20) / (S.S20b - S.S20));
  // the pen hand (his right, on the picture's left) writes along the line; the other hand holds the sheet still
  const pen: Pt = [-60 + 13 * u + 1.2 * Math.sin(t * 13), -334 + 1.5 * Math.sin(t * 17 + 1)], hold: Pt = [66, -330];
  const write = oneHand('l', pen, PEN_HAND, {at: hold, th: {kind: 'rest', palm: [90, -70]}});
  const k = IG.s * FIT * IG.hK, scr = (p: Pt): Pt => [IG.x + p[0] * k, IG.feet + p[1] * k];
  // each iron is on the wrist: a little up the forearm from the hand, turned with the forearm
  const aL = armFor(write.hands.l, -1), aR = armFor(write.hands.r, 1), up = (a: {u: Pt}, h: Pt, d = 25): Pt => [h[0] - a.u[0] * d, h[1] - a.u[1] * d], dg = (a: {u: Pt}) => (Math.atan2(a.u[1], a.u[0]) * 180) / Math.PI;
  const wl = scr(up(aL, write.hands.l, 50)), wr = scr(up(aR, write.hands.r));   // the pen hand is placed by the pen's grip: its wrist is farther back
  const ig = (layer: 'body' | 'arms') => <Rig b={{...IGNATIUS, holy: true} as Body} x={IG.x} y={IG.feet} scale={IG.s} t={t} seed={401} layer={layer} {...(layer === 'arms' ? {feetHidden: true} : {})}
    {...(rigProps(write) as Partial<RP>)} hold={{l: <g transform="scale(-1 1) rotate(28) translate(0 30) rotate(-28)"><ReedPenHeld s={1.2} /></g>}} expression="serene" pitch={0.9} {...({lookY: 0.8} as object)} alive="breath" />;
  const R = IG.rail, sx = IG.x;
  return (
    <AbsoluteFill style={{background: '#9CC7EA'}}>
      <Wrap t={t} seed="euchC20" grade="neutral" particles={null}>
        <Over>
          <HarbourBack t={t} />
          <g transform={`translate(0 ${bob})`}>
            <ShipBehind t={t} />
            <LampstandStyle people="2027">
              {L2(<Rig b={SOLDIER_1 as Body} x={204} y={1366} scale={0.92} t={t} seed={402} {...(rigProps(spear) as Partial<RP>)} hold={{r: <Shaft angle={-86} d={13} a={-420} b={300} tip={<SpearHead />} />}} expression="neutral" pitch={0.16} tilt={-4} eyesClosed={0.3} />, 4.6, -0.9)}
              {L2(<Rig b={SOLDIER_2 as Body} x={884} y={1316} scale={0.9} t={t} seed={403} expression="neutral" turn={-0.25} pitch={-0.05} />, 4.8, 0.9)}
              {L2(ig('body'), 3, 0)}
              <ShipRail y={R} d={IG.railD} water={1476} t={t} />
              {/* the sheet on the rail, seen from in front and a little above, and a small ink pot */}
              <path d={`M ${sx - 150} ${R + 16} L ${sx + 150} ${R + 16} L ${sx + 176} ${R + 104} L ${sx - 176} ${R + 104} Z`} fill="#E9D9AE" stroke={INK} strokeWidth={3.4} strokeLinejoin="round" />
              {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${sx - 134 - i * 6} ${R + 30 + i * 17} L ${sx + (i < 3 ? 128 + i * 6 : -60 + 170 * u)} ${R + 30 + i * 17}`} stroke="#3A2A1C" strokeWidth={2.8} strokeDasharray="14 5 22 6 9 5" opacity={0.8} />)}
              <g transform={`translate(${sx + 236} ${R + 66})`}><path d="M -20 -22 Q -26 8 -16 12 L 16 12 Q 26 8 20 -22 Z" fill="#8A5A3C" stroke={INK} strokeWidth={3.4} strokeLinejoin="round" /><ellipse cx={0} cy={-22} rx={20} ry={6.5} fill="#1E1611" stroke={INK} strokeWidth={3} /></g>
              {L2(ig('arms'), 3, 0)}
              <Chain a={[wl[0] + 2, wl[1] + 14]} b={[wr[0] - 2, wr[1] + 14]} sag={74} link={15} t={t} seed={2} />
              <WristIron p={wl} w={31} ang={dg(aL)} />
              <WristIron p={wr} w={31} ang={dg(aR)} />
            </LampstandStyle>
          </g>
        </Over>
      </Wrap>
      <Label text="IGNATIUS" at={S.S20 + 0.15} until={S.S20b} x={96} y={292} size={62} anchor="start" t={t} />
      <Label text="A CHURCH LEADER" g="ign-who" at={S.S20 + 0.4} until={S.S20b} x={96} y={360} size={46} anchor="start" t={t} />
      <Label text="ARRESTED FOR HIS FAITH" g="ign-who" at={S.S20 + 0.4} until={S.S20b} x={96} y={416} size={46} anchor="start" t={t} />
      {/* (the year stood here too: the map one second earlier says ANTIOCH, AD 110, and two reviewers found four lines too many to read) */}
    </AbsoluteFill>
  );
};
/* the first finger's knuckle on the close pen hand: a patch of skin that joins the finger to the back of the hand [x, y, r] */
const KN = [154, -56, 17];
/* how far the drawn point of the reed pen is from where the wrist offset [180, 178] would put it, px (measured on two frames) */
const PEN_TIP: Pt = [48, 74];
/** his own view of the sheet: the line in English, the pen in his chained right hand */
const S20b: React.FC<{t: number}> = ({t}) => {
  const u = cl((t - S.S20b) / (S.S21 - S.S20b)), z = 1 + 0.045 * settle(u);
  const L1 = 'the flesh of', L2 = 'our Saviour', tw = at('the flesh', 69.5), wr = cl((t - (tw - 0.65)) / 2.2), down = go(t, S.S20b + 0.08, 0.3);
  // he writes the first line, the hand comes back, he writes the second. The pen's point is ON the line he is writing, at the
  // edge of the newest ink: the words are uncovered by the point itself (a clip that ends at the nib), so they grow left to
  // right exactly where the pen is. (The owner, 2026-12-31: the hand was a line too high and the words came by letter count.)
  const a = cl(wr / 0.42), ret = ease((wr - 0.42) / 0.14), b = cl((wr - 0.56) / 0.44);
  const X0 = 300, Y1 = 918, Y2 = 990, W1 = 306, W2 = 338;
  // each letter is a small down-and-up of the point; between the lines the point lifts and swings back to the margin
  const stroke = (k: number, n: number) => (k > 0 && k < 1 ? 5 * Math.abs(Math.sin(Math.PI * k * n)) : 0);
  const p1: Pt = [X0 + 5 + W1 * a, Y1 - 5 - stroke(a, L1.length)], p2: Pt = [X0 + 5 + W2 * b, Y2 - 5 - stroke(b, L2.length)];
  const nib: Pt = [mix(p1[0], p2[0], ret), mix(p1[1], p2[1], ret) - 30 * Math.sin(Math.PI * ret) - 16 * (1 - down)];
  const ink1 = X0 + W1 * a, ink2 = X0 + W2 * b;
  nib[1] += (540 - nib[0]) * 0.035;   // the sheet lies a little turned
  // the wrist is set so that the DRAWN point of the pen is at `nib` (measured in the picture: the point is 48 px left of
  // and 74 px above where the old offset put it). The left hand holds the sheet below the lines, clear of the words.
  const rw: Pt = [nib[0] + 180 + PEN_TIP[0], nib[1] + 178 + PEN_TIP[1]], lw: Pt = [118, 1322];
  const skin = IGNATIUS.look.skin, sk2 = (IGNATIUS.look as {skinShade?: string}).skinShade ?? '#B08460', sleeve = {color: '#D9CFB8', shade: '#B7AC93', from: 0.5};
  const FONT = {fontFamily: "Georgia, 'Times New Roman', serif", fontStyle: 'italic' as const, fontWeight: 700, fontSize: 52, fill: '#2E2016'};
  return (
    <AbsoluteFill style={{background: '#2F6E96'}}>
      <Wrap t={t} seed="euchC20b" grade="neutral" particles={null}>
        <Over>
          <g transform={`translate(540 920) scale(${z}) translate(-540 -920)`}>
            {/* beyond the rail: the harbour water */}
            <rect x={-60} y={-60} width={1200} height={660} fill="#3F7FA6" />
            {Array.from({length: 22}, (_, i) => <path key={i} d={`M ${((h1(i + 3) * 1300 + t * 26) % 1300) - 110} ${20 + h1(i + 9) * 520} q 40 -7 80 0`} fill="none" stroke="#DDF0F8" strokeWidth={3} strokeLinecap="round" opacity={0.4} />)}
            {/* the rail's top, seen from above: thick planks */}
            <rect x={-60} y={566} width={1200} height={1440} fill="#A47C4E" stroke={INK} strokeWidth={5} />
            <rect x={-60} y={566} width={1200} height={26} fill="#C9A06A" />
            {Array.from({length: 20}, (_, i) => <path key={i} d={`M ${-40 + h1(i + 40) * 900} ${630 + i * 64 + h1(i + 44) * 30} l ${160 + h1(i + 48) * 260} ${-3 + h1(i + 52) * 6}`} stroke="#86633C" strokeWidth={4} strokeLinecap="round" opacity={0.75} />)}
            <path d="M -60 1120 L 1140 1114 M -60 1610 L 1140 1606" stroke="#6E4E2E" strokeWidth={6} opacity={0.7} />
            {/* the sheet: lines already written above, then his two lines in English */}
            <g transform="translate(540 930)">
              <Sheet w={720} h={600} rot={-2} lines={[1, 1, 1]}>
                <defs>
                  <clipPath id="c20bInk1"><rect x={X0 - 540 - 12} y={Y1 - 930 - 62} width={Math.max(0, ink1 - X0 + 12)} height={84} /></clipPath>
                  <clipPath id="c20bInk2"><rect x={X0 - 540 - 12} y={Y2 - 930 - 62} width={Math.max(0, ink2 - X0 + 12)} height={84} /></clipPath>
                </defs>
                <text x={X0 - 540} y={Y1 - 930} textLength={W1} clipPath="url(#c20bInk1)" {...FONT}>{L1}</text>
                <text x={X0 - 540} y={Y2 - 930} textLength={W2} clipPath="url(#c20bInk2)" {...FONT}>{L2}</text>
              </Sheet>
            </g>
            <g transform="translate(900 668)"><path d="M -34 -30 Q -44 16 -28 24 L 28 24 Q 44 16 34 -30 Z" fill="#8A5A3C" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><ellipse cx={0} cy={-30} rx={34} ry={12} fill="#1E1611" stroke={INK} strokeWidth={5} /></g>
            {/* the chain lies on the wood between the two wrist irons */}
            <Chain a={[lw[0] + 10, lw[1] + 32]} b={[rw[0] - 1, rw[1] + 30]} sag={190} link={34} t={t} seed={5} />
            <CloseHand uid="igL" wrist={lw} ang={-62} side={1} kind="rest" L={320} skin={skin} shade={sk2} sleeve={sleeve} arm={3} iron ironAt={-0.19} ironW={0.22} t={t} seed={3} opts={{roll: 6}} />
            <CloseHand uid="igR" wrist={rw} ang={-122} side={-1} kind="tripod" L={360} skin={skin} shade={sk2} sleeve={sleeve} arm={4} iron ironAt={-0.19} ironW={0.22} t={t} seed={4} opts={{roll: 80}} over={<g><g transform={`scale(${360 / 230})`}><ellipse cx={59} cy={12.5} rx={21} ry={23.5} transform="rotate(3 59 12.5)" fill={skin} /></g><circle cx={KN[0]} cy={KN[1]} r={KN[2]} fill={skin} /></g>}
              held={<g transform="rotate(95) scale(3.4)"><ReedPenHeld s={1} /></g>} />
          </g>
        </Over>
      </Wrap>
      <Label text={'"THE FLESH OF'} g="flesh" at={tw - 0.1} until={S.S21} x={540} y={286} size={60} anchor="middle" t={t} />
      <Label text={'OUR SAVIOUR"'} g="flesh" at={tw + 0.5} until={S.S21} x={540} y={358} size={60} anchor="middle" t={t} />
      <Label text="IGNATIUS" g="flesh-src" at={tw + 0.9} until={S.S21} x={540} y={428} size={46} anchor="middle" t={t} />
      <Label text="TO THE SMYRNAEANS 7" g="flesh-src" at={tw + 0.9} until={S.S21} x={540} y={482} size={46} anchor="middle" t={t} />
    </AbsoluteFill>
  );
};

/* ================================================================================================ a Sunday in Rome */
type Stand = {id: string; b: Body; pos: V3; turned?: number; seed: number; extra?: Partial<RP>};
const PRES_POS: V3 = [0, 0, -3.15], READ_POS: V3 = [0.84, 0, -2.98], HELP_POS: V3 = [-1.0, 0, -2.9], GIRL_POS: V3 = [-0.55, 0, -3.0];
const CROWD: {k: number; pos: V3; turned: number}[] = [
  {k: 3, pos: [-1.95, 0, -2.3], turned: 95}, {k: 11, pos: [1.95, 0, -2.3], turned: -95},
  {k: 1, pos: [-1.32, 0, -1.35], turned: 160}, {k: 13, pos: [-1.9, 0, -1.25], turned: 150}, {k: 6, pos: [1.32, 0, -1.4], turned: -160}, {k: 7, pos: [1.9, 0, -1.3], turned: -150},
  {k: 4, pos: [-1.18, 0, -0.42], turned: 168}, {k: 0, pos: [-1.72, 0, -0.35], turned: 160}, {k: 2, pos: [-1.45, 0, 0.12], turned: 172}, {k: 15, pos: [1.18, 0, -0.5], turned: -168}, {k: 14, pos: [1.72, 0, -0.4], turned: -160},
  {k: 5, pos: [-1.05, 0, 0.55], turned: 174}, {k: 8, pos: [1.05, 0, 0.6], turned: -174},
  {k: 12, pos: [-0.86, 0, 1.5], turned: 176}, {k: 10, pos: [0.93, 0, 1.55], turned: -176},
];
const stand = (q: Stand, t: number): P3 => ({id: q.id, pos: q.pos, draw: (p) => <Rig b={q.b} x={p.x} y={p.y} scale={p.scale} t={t} seed={q.seed} {...(q.turned ? {turned: q.turned} : {})} {...(q.extra ?? {})} />});
const RomeShot: React.FC<{t: number; cam: Cam3; people: P3[]; table?: boolean | 'set'; seed: string; blur?: number; close?: boolean; preset?: typeof ROME_MORNING; over?: React.ReactNode; children?: React.ReactNode}> = ({t, cam, people, table = true, seed, blur, close, preset = ROME_MORNING, over, children}) => (
  <CStage t={t} cam={cam} preset={preset} light="window" seed={seed} dim={0.4} sky={false} close={close} setBlur={blur}
    set={<RomeRoom t={t} table={table === 'set'} />} front={table === true ? <group><RomeTable /><RomeTableThings /></group> : undefined} people={people} over={over}>{children}</CStage>
);
/** the eyes of a standing person of the cast, metres above the floor */
const eyesOf = (b: Body) => 1.53 * ((b as {heightK?: number}).heightK ?? 1);
const S21: React.FC<{t: number}> = ({t}) => {
  const u = settle((t - S.S21) / (S.S21b - S.S21));
  const cam: Cam3 = {pos: [0.25 - 0.05 * u, 2.62 - 0.08 * u, 5.5 - 0.6 * u], target: [0, 0.95, -2.6], fov: 50};
  const people: P3[] = [
    stand({id: 'pres', b: PRESIDER as Body, pos: PRES_POS, seed: 501, extra: {expression: 'peaceful'}}, t),
    stand({id: 'read', b: READER as Body, pos: READ_POS, turned: -24, seed: 502}, t),
    stand({id: 'help', b: HELPER as Body, pos: HELP_POS, turned: 24, seed: 503}, t),
    stand({id: 'girl', b: romePerson(9) as Body, pos: GIRL_POS, turned: 20, seed: 504}, t),
    ...CROWD.map((c, i) => stand({id: `c${c.k}`, b: romePerson(c.k) as Body, pos: c.pos, turned: c.turned, seed: 520 + i}, t)),
  ];
  return (
    <RomeShot t={t} cam={cam} people={people} seed="euchC21">
      <Label text="ROME · ABOUT AD 155" at={S.S21 + 0.2} until={S.S21b} x={540} y={300} size={56} anchor="middle" t={t} />
      <Label text="A SUNDAY" at={S.S21 + 0.55} until={S.S21b} x={540} y={370} size={52} anchor="middle" t={t} />
    </RomeShot>
  );
};
/** a hand lays his written sheet on the pile for the emperor; the room is soft behind */
const S21b: React.FC<{t: number}> = ({t}) => {
  const cam: Cam3 = {pos: [0.6, 1.35, 3.2], target: [-0.2, 1.2, -2.6], fov: 50};
  const k = go(t, S.S21b + 0.1, 0.75), lift = go(t, S.S21b + 1.5, 0.6);
  // the sheet comes down from the upper right in his hand, is laid on the pile, and the hand lifts away a little
  const sx = mix(770, 560, k), sy = mix(820, 1012, k), rot = mix(-15, -4, k);
  const wrist: Pt = [sx + 250 - 20 * lift, sy + 122 - 50 * lift];
  return (
    <RomeShot t={t} cam={cam} people={[]} table="set" seed="euchC21b" blur={9}
      over={<g>
        <rect x={0} y={0} width={1080} height={1920} fill="#2A2018" opacity={0.2} />
        {/* the writing table: dark wood, seen from above and in front */}
        <path d="M -20 1000 L 1100 960 L 1100 1930 L -20 1930 Z" fill="#6E4E32" stroke={INK} strokeWidth={5} />
        <path d="M -20 1000 L 1100 960 L 1100 990 L -20 1032 Z" fill="#8A6642" />
        {Array.from({length: 12}, (_, i) => <path key={i} d={`M ${h1(i + 70) * 800} ${1080 + i * 68} l ${200 + h1(i + 74) * 300} ${-6 + h1(i + 78) * 4}`} stroke="#573C26" strokeWidth={4} strokeLinecap="round" opacity={0.7} />)}
        {/* the scroll case */}
        <g transform="translate(232 1020)"><ScrollCase s={9.5} /></g>
        {/* his ink pot and reed pen, laid down; a roll not yet tied */}
        <g transform="translate(238 1420)"><ellipse cx={4} cy={30} rx={62} ry={16} fill="#00000030" /><path d="M -46 -40 Q -60 22 -38 32 L 38 32 Q 60 22 46 -40 Z" fill="#8A5A3C" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><ellipse cx={0} cy={-40} rx={46} ry={15} fill="#1E1611" stroke={INK} strokeWidth={5} /></g>
        <g transform="translate(420 1470) rotate(64) scale(3.6)"><ReedPenHeld s={1} /></g>
        <g transform="translate(800 1560) rotate(-8)"><rect x={-170} y={-30} width={340} height={60} rx={28} fill="#E9D9AE" stroke={INK} strokeWidth={5} /><ellipse cx={170} cy={0} rx={13} ry={30} fill="#D8C594" stroke={INK} strokeWidth={4} /><path d="M 170 -12 a 5 12 0 1 0 0.1 24" fill="none" stroke="#8A6A44" strokeWidth={3} /><path d="M -150 -10 L 120 -14 M -150 10 L 110 8" stroke="#CDBB8A" strokeWidth={3} opacity={0.7} /></g>
        {/* the pile addressed to the emperor: written sheets, tied, with a wax seal */}
        {[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${556 + (h1(i + 90) - 0.5) * 14} ${1052 - i * 10})`}><Sheet w={430} h={250} rot={-6 + (h1(i + 94) - 0.5) * 7} lines={i === 3 ? [1, 1, 1, 1, 1] : []} /></g>)}
        <g transform={`translate(${sx} ${sy})`}><Sheet w={430} h={250} rot={rot} lines={[1, 1, 1, 1, 1, 0.7]} /></g>
        <g transform="translate(404 1170)"><WaxSeal r={34} /></g>
        <path d="M 330 1150 Q 404 1132 470 1168" fill="none" stroke="#7A2A22" strokeWidth={7} strokeLinecap="round" />
        <CloseHand uid="jus" wrist={wrist} ang={-158 + 6 * lift} side={1} kind="rest" L={236} skin="#D2A47C" shade="#AE8260" sleeve={{color: '#6A5644', shade: '#4E3E30', from: 0.42}} t={t} seed={7} opts={{roll: 4}} />
      </g>}>
      <Label text="JUSTIN" at={S.S21b + 0.25} until={S.S22} x={540} y={300} size={62} anchor="middle" t={t} />
      <Label text="WRITING TO THE EMPEROR" at={S.S21b + 0.55} until={S.S22} x={540} y={372} size={46} anchor="middle" t={t} />
    </RomeShot>
  );
};
/** a sleeve end drawn over the wrist of a hand that holds something (figure units; `H` = where the hand is, `T` = its target, `side` -1 left, 1 right; drawn by the rig's `extra`, over the arms).
    The hand model's bare wrist is wider than the sleeve it comes out of, and two reviewers read it as a stump laid on the sleeve. */
export const sleeveEnd = (H: Pt, T: Pt, side: number, color: string, shade: string, o: {from?: number; to?: number; w?: number} = {}) => {
  const {u} = armFor(T, side), from = o.from ?? 46, to = o.to ?? 19, w = o.w ?? 17;
  const p = (d: number, k: number) => `${H[0] - u[0] * d - u[1] * k} ${H[1] - u[1] * d + u[0] * k}`;
  return <g>
    <path d={`M ${p(from, -w * 1.08)} L ${p(to, -w)} L ${p(to, w)} L ${p(from, w * 1.08)} Z`} fill={color} />
    <path d={`M ${p(from, -w * 1.08)} L ${p(to, -w)} L ${p(to, w)} L ${p(from, w * 1.08)}`} fill="none" stroke={INK} strokeWidth={3.2} strokeLinejoin="round" strokeLinecap="round" />
    <path d={`M ${p(to + 6, -w + 3)} L ${p(to + 6, w - 3)}`} stroke={shade} strokeWidth={2.4} strokeLinecap="round" />
  </g>;
};
/* the reader's hands (the owner, 2026-12-31: "curled", not holding it easily): each hand is lower on its rod, where a scroll is held,
   a third larger, and wrapped round the rod with the thumb laid up along it; the right hand a little higher than the left */
const scroll = (() => { const p = scrollOpen([0, -350], 112), g = {kind: 'grip', gripD: 11, aim: 90, thumbTo: -90, size: 1.3} as const;
  return {...p, hands: {l: [p.hands.l[0], p.hands.l[1] + 22] as Pt, r: [p.hands.r[0], p.hands.r[1] + 15] as Pt}, trueHand: {l: {...g}, r: {...g, curl: [0, 2, 4, 6] as [number, number, number, number]}}}; })();
const SLEEVE_END = {from: 43, to: 26, w: 19};   // short: a longer one stuck out past the arm as a loose square flap (both hand reviewers, round 14)
const READ_SLEEVE: [string, string] = (() => { const l = (READER as unknown as {look: {robe: string; robeShade?: string; sleeveColor?: string}}).look; return [l.sleeveColor ?? l.robe, l.robeShade ?? '#B9AE96'] as [string, string]; })();
const S22: React.FC<{t: number}> = ({t}) => {
  const cam = aimCam([0.5, 1.45, READ_POS[2] + 4.12], [READ_POS[0], eyesOf(READER as Body), READ_POS[2]], 660, 40, 730);
  const people: P3[] = [
    stand({id: 'read', b: READER as Body, pos: READ_POS, turned: 0, seed: 502, extra: {...(rigProps(scroll) as Partial<RP>), hold: bothHands(scroll.hands, <OpenScroll c={[0, -350]} w={112} />, 'c22scroll'), extra: (h: {l: Pt; r: Pt}) => <g>{sleeveEnd(h.l, scroll.hands.l, -1, READ_SLEEVE[0], READ_SLEEVE[1], SLEEVE_END)}{sleeveEnd(h.r, scroll.hands.r, 1, READ_SLEEVE[0], READ_SLEEVE[1], SLEEVE_END)}</g>, pitch: 1, expression: 'serene', ...({lookY: 0.8} as object)}}, t),
    stand({id: 'pres', b: PRESIDER as Body, pos: PRES_POS, turned: 30, seed: 501, extra: {expression: 'gentle', pitch: 0.3}}, t),
  ];
  return <RomeShot t={t} cam={cam} people={people} seed="euchC22" close><Label text="READINGS" at={S.S22 + 0.08} until={S.S22b} x={540} y={300} size={66} anchor="middle" t={t} /></RomeShot>;
};
/** the hands of the one who presides, held out over the loaf and the cup (k 0..1 = on their way up from the table's edge) */
export type OverHands = {kind: string; palm: [number, number]; point: [number, number]};
export const OVER_HANDS: OverHands = {kind: 'open', palm: [90, -55], point: [40, 140]};
export const overGifts = (k: number, h: OverHands = OVER_HANDS) => ({
  hands: {l: [mix(-98, -68, k), mix(-296, -356, k)] as Pt, r: [mix(98, 72, k), mix(-296, -349, k)] as Pt},
  elbows: {l: [mix(-116, -150, k), mix(-318, -400, k)] as Pt, r: [mix(116, 152, k), mix(-318, -396, k)] as Pt},
  trueHand: {l: {kind: h.kind, palm: h.palm, point: h.point[0]}, r: {kind: h.kind, palm: h.palm, point: h.point[1]}}}) as unknown as Partial<RP>;
const S22b: React.FC<{t: number}> = ({t}) => {
  const cam = aimCam([0, 1.3, PRES_POS[2] + 4.6], [0, eyesOf(PRESIDER as Body), PRES_POS[2]], 560, 40, 584);
  const k = 0.35 + 0.65 * go(t, S.S22b + 0.05, 0.8), bow = go(t, S.S22b + 0.3, 0.8);   // the hands start already clear of the table and the loaf
  // HE PRAYS AS THE FIRST CHRISTIANS DID: standing, both open hands lifted at his shoulders, the palms toward us, the elbows down
  // (the "orans" of the catacomb paintings). It was two hands held flat over the loaf with the elbows out wide, which read as wings.
  const over = {hands: {l: [mix(-98, -150, k), mix(-296, -440, k)] as Pt, r: [mix(98, 150, k), mix(-296, -436, k)] as Pt}, armSolve: 'natural',
    trueHand: {l: {kind: 'open', roll: 180, point: -100}, r: {kind: 'open', roll: 180, point: -80}}} as unknown as Partial<RP>;
  const people: P3[] = [
    stand({id: 'pres', b: PRESIDER as Body, pos: PRES_POS, seed: 501, extra: {...over, pitch: mix(0.1, 0.9, bow), eyesClosed: bow, expression: bow > 0.5 ? 'prayerful' : 'peaceful'}}, t),
    stand({id: 'read', b: READER as Body, pos: [0.94, 0, -3.3], turned: -20, seed: 502, extra: {pitch: mix(0.1, 0.9, bow), eyesClosed: bow, expression: 'peaceful'}}, t),
    stand({id: 'girl', b: romePerson(9) as Body, pos: [-0.91, 0, -3.0], turned: 30, seed: 504, extra: {pitch: -0.7, expression: 'wonder', ...({lookY: -0.6} as object)}}, t),
  ];
  return <RomeShot t={t} cam={cam} people={people} seed="euchC22b" close><Label text="A PRAYER" at={S.S22b + 0.1} until={S.S22c} x={540} y={300} size={66} anchor="middle" t={t} /></RomeShot>;
};
/** two open hands held out side by side, palms up (rig units; `y` about -360 = at the chest) */
export const openHands = (y: number, x = 0, g = 46) => ({hands: {l: [x - g, y] as Pt, r: [x + g, y] as Pt}, trueHand: {l: {kind: 'palmUp'}, r: {kind: 'palmUp'}}}) as unknown as Partial<RP>;
/** two open hands that receive: palms up, the right laid in the left, the piece is given into the upper one */
export const recvHands = (y: number) => ({hands: {l: [-14, y + 8] as Pt, r: [16, y] as Pt}, trueHand: {l: {kind: 'palmUp'}, r: {kind: 'palmUp'}}}) as unknown as Partial<RP>;
/** the same room seen from the table: the morning light now comes from behind us */
const ROME_BACK = {...ROME_MORNING, keyDir: [0.62, 0.62, -0.42] as V3};
/** open hands receive, one after another: the old man has his piece, the young mother is given hers, then the boy.
    `hy` = the hands' height (rig units), `k` = the body's own size against a grown one (a child's body is smaller) */
const RECV: {k: number; x: number; turned: number; seed: number; hy: number; body: number}[] = [
  {k: 1, x: 0.85, turned: 8, seed: 541, hy: -366, body: 0.94}, {k: 0, x: 0, turned: 0, seed: 542, hy: -366, body: 0.91}, {k: 2, x: -0.85, turned: -8, seed: 543, hy: -372, body: 0.72}];
const RECV_Z = -0.55;
/* (the owner, 2026-12-31) They wait with their arms crossed on the chest. When the piece comes, the right hand goes OUT,
   cupped, and the piece is laid in it; the left hand stays on the chest. Before, the piece lay on two crossed hands at the
   chest and read as balanced on crossed arms. `k` 0 = waiting, 1 = the hand is out. The old man, who already has his, holds it
   in his right hand resting in his left. */
const OUT: Pt = [34, 44];
const waitOrOut = (y: number, k: number) => ({
  // the left hand slides back to its own side of the chest as the right goes out: left across the body, its sleeve was hidden
  // behind the right arm and only its dark cuff showed, a black lump at the wrist (both hand reviewers)
  hands: {l: [mix(26, -24, k), y - 4 - 2 * k] as Pt, r: [mix(-26, OUT[0], k), mix(y + 8, y + OUT[1], k)] as Pt},
  trueHand: {l: {kind: 'rest', palm: [90, -74], point: mix(-52, -40, k)}, r: k < 0.45 ? {kind: 'rest', palm: [90, -74], point: -128} : {kind: 'cup', palm: [-90, 40], size: mix(1.15, 1.45, cl((k - 0.45) / 0.4))}}}) as unknown as Partial<RP>;
/* the old man has his piece already: in his LEFT hand, held out and cupped, the right hand on his chest (the other two use the right) */
const heldOut = (y: number) => ({hands: {l: [-OUT[0], y + OUT[1]] as Pt, r: [24, y - 6] as Pt},
  trueHand: {l: {kind: 'cup', palm: [-90, 40], size: 1.45}, r: {kind: 'rest', palm: [90, -74], point: -140}}}) as unknown as Partial<RP>;
/** the hand that gives: the piece between the thumb and the first fingers, seen from the side so that every finger shows */
export const GIVE: {kind: 'pinch' | 'tripod' | 'lateral'; side: 1 | -1; opts: object; over: boolean} = {kind: 'pinch', side: -1, opts: {roll: 40}, over: false};
const S22c: React.FC<{t: number}> = ({t}) => {
  const t0 = S.S22c, u = ease((t - t0 - 0.1) / (S.S23 - t0 - 0.2));
  // the camera goes along the row with the giving: it rests on the mother, then on the boy
  const cx = 0.42 - 0.37 * go(t, t0 + 0.05, 0.5) - 0.67 * go(t, t0 + 0.85, 0.6), cam = aimCam([cx, 1.0, RECV_Z - 2.94], [cx, 1.0, RECV_Z], 990 - 100 * go(t, t0 + 0.85, 0.6), 50);
  void u;
  const gives = [t0 - 1, t0 + 0.62, t0 + 1.5];
  const back: P3[] = [{k: 13, x: 0.62, z: 0.8, s: 561}, {k: 6, x: -0.62, z: 0.85, s: 562}, {k: 15, x: 1.9, z: 0.7, s: 563}, {k: 3, x: -1.9, z: 0.8, s: 564}, {k: 5, x: 1.55, z: 2.1, s: 565}, {k: 8, x: -1.5, z: 2.2, s: 566}, {k: 11, x: 0, z: 2.3, s: 567}]
    .map((q) => stand({id: `b${q.k}`, b: romePerson(q.k) as Body, pos: [q.x, 0, q.z], seed: q.s, extra: {pitch: 0.35, expression: 'peaceful'}}, t));
  const recv: P3[] = RECV.map((r, i) => {
    const has = t >= gives[i], b = romePerson(r.k) as Body, look = go(t, gives[i] - 0.3, 0.4), outK = go(t, gives[i] - 0.52, 0.34);
    const pose = i === 0 ? heldOut(r.hy - 6) : waitOrOut(r.hy - 6, outK);
    return stand({id: `r${r.k}`, b, pos: [r.x, 0, RECV_Z], ...(r.turned ? {turned: r.turned} : {}), seed: r.seed, extra: {...pose, pitch: mix(0.25, 0.85, look), ...({lookY: mix(0.2, 0.8, look)} as object), expression: i === 2 ? 'wonder' : 'gentle',
      ...(has ? (i === 0 ? {hold: {l: <g transform="translate(15 -11) scale(-1 1)"><BreadPiece s={1.6} /></g>}, holdOver: {l: true}} : {hold: {r: <g transform="translate(-15 -11)"><BreadPiece s={1.6} /></g>}, holdOver: {r: true}}) : {})}}, t);
  });
  // the helper's right arm comes in from the lower right corner: the sleeve at his upper arm, the elbow, the bare forearm, the wrist, the hand with the piece
  const hand = (() => {
    const i = t < gives[1] + 0.32 ? 1 : 2, tg = gives[i], r = RECV[i], q = place(cam, [r.x, 0, RECV_Z]), kk = q.scale * FIT * r.body;
    const target: Pt = [q.x + (OUT[0] - 15) * kk, q.y + (r.hy - 6 + OUT[1] - 11) * kk - 8];   // the hollow of the open hand, not its wrist
    const inn = go(t, tg - 0.42, 0.4), out = go(t, tg + 0.06, 0.3), k2 = inn * (1 - out);
    if (k2 <= 0.001) return null;
    const HL = 136, A = -108, ar = (A * Math.PI) / 180;
    const tip: Pt = [mix(target[0] + 150, target[0] + 8, k2), mix(target[1] + 330, target[1] - 4, k2)];
    const w: Pt = [tip[0] - Math.cos(ar) * HL * 0.86, tip[1] - Math.sin(ar) * HL * 0.86];
    // the elbow hangs below the line from the hand to the shoulder, so the arm is bent; the shoulder is out of the frame, low on the right
    const el: Pt = [w[0] + 72 + 18 * (1 - k2), w[1] + 214], sh: Pt = [el[0] + 560, el[1] + 290];
    const skin = HELPER.look.skin, sk2 = (HELPER.look as {skinShade?: string}).skinShade ?? '#A2764E';
    const seg = (a: Pt, b: Pt, wa: number, wb: number) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
      return `M ${a[0] + (nx * wa) / 2} ${a[1] + (ny * wa) / 2} L ${b[0] + (nx * wb) / 2} ${b[1] + (ny * wb) / 2} L ${b[0] - (nx * wb) / 2} ${b[1] - (ny * wb) / 2} L ${a[0] - (nx * wa) / 2} ${a[1] - (ny * wa) / 2} Z`; };
    const on = (a: Pt, b: Pt, k: number): Pt => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
    const fore = seg(el, [w[0] + Math.cos(ar) * 3, w[1] + Math.sin(ar) * 3], 80, HL * 0.36);   // the forearm ends as wide as the hand's own wrist, a little under it
    return <g>
      {/* the hand, its wrist and its forearm in the sleeve are ONE drawing (the same join as every close hand): the back of the hand is
          seen, the piece between thumb and first finger. The elbow and the upper sleeve are laid over the sleeve's far end. */}
      <CloseHand uid={`hl${i}`} wrist={w} ang={(Math.atan2(w[1] - el[1], w[0] - el[0]) * 180) / Math.PI} side={GIVE.side} kind={GIVE.kind} L={HL} arm={Math.hypot(w[0] - el[0], w[1] - el[1]) / HL} sleeve={{color: '#D8D0BC', shade: '#B6AD98', from: 0.32}} skin={skin} shade={sk2} t={t} seed={9} opts={GIVE.opts}
        held={t < tg ? <g transform="scale(2.6)"><BreadPiece /></g> : undefined} heldOver={GIVE.over} />
      {/* the arm is in its sleeve down to the wrist, like everyone's in this room: ink first, then the cloth over it, round at the elbow.
          (It was a bare forearm: long, thin and stiff across the frame.) */}
      {(() => { const SL = '#D8D0BC', SS = '#B6AD98', wr = on(el, w, 0.84), sl = seg(el, wr, 96, 66), upS = seg(el, on(el, sh, 1.6), 108, 210);
        const dx = w[0] - el[0], dy = w[1] - el[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, c1 = on(el, w, 0.76);
        return <g>
          <path d={upS} fill={INK} stroke={INK} strokeWidth={11} strokeLinejoin="round" /><circle cx={el[0]} cy={el[1]} r={55} fill={INK} />
          <path d={upS} fill={SL} /><circle cx={el[0]} cy={el[1]} r={49.5} fill={SL} />
          {/* the under side in shade, a fold inside the elbow, the hem band at the wrist */}
          <path d={`M ${el[0] - 34} ${el[1] - 22} Q ${el[0] - 8} ${el[1] - 4} ${el[0] - 6} ${el[1] + 30}`} fill="none" stroke={SS} strokeWidth={5} strokeLinecap="round" />
          <path d={`M ${el[0] + 120} ${el[1] + 10} Q ${el[0] + 210} ${el[1] + 90} ${el[0] + 310} ${el[1] + 110} M ${el[0] + 170} ${el[1] + 136} Q ${el[0] + 250} ${el[1] + 160} ${el[0] + 360} ${el[1] + 230}`} fill="none" stroke={SS} strokeWidth={5} strokeLinecap="round" />
        </g>; })()}
    </g>;
  })();
  return <RomeShot t={t} cam={cam} people={[...back, ...recv]} table={false} preset={ROME_BACK} seed="euchC22c" close over={hand}><Label text="EVERYONE RECEIVES" at={t0 + 0.2} until={S.S23} x={540} y={300} size={60} anchor="middle" t={t} /></RomeShot>;
};

/* ================================================================================================ the stair and the old woman */
export const MORN = lightPlan({view: {f: 1883, horizon: 700, cx: 540, camH: 1.5, heading: 0}, from: {az: -20, height: 38, kind: 'lowSun'}});
const LM = (el: React.ReactNode, X = 0) => <Lit plan={MORN} at={{X, Z: 3.4}} shadow={false} edge={2}>{el}</Lit>;
/** how the helper carries the folded linen: on both open hands, one beside and a little under the other */
const CARRY_HAND = {kind: 'cup', palm: [-90, 40]};
export type Carry = {l: Pt; r: Pt; trueHand: object; on: 'l' | 'r'; dx: number};
export const CARRY: Carry = {l: [0, 4], r: [30, 0], trueHand: {l: CARRY_HAND, r: CARRY_HAND}, on: 'l', dx: 44};
/* where the old woman's two cupped hands end, held out toward the one on the stair: past the hanging end of her veil and above the
   top of the stair wall. At [-66, -338] one hand was behind the veil's end with its fingers out beside it (a hand reviewer:
   "loose pieces of fingers"). */
const S23_OUT: Pt = [-125, -356];
const S23: React.FC<{t: number}> = ({t}) => {
  const t0 = S.S23;
  // two steps up: each a small rise that eases in and out
  const s1 = go(t, t0 + 0.05, 0.6), s2 = go(t, t0 + 0.72, 0.6), reach = go(t, t0 + 0.95, 0.6);
  const hx = 290 + 62 * s1 + 62 * s2, hy = 1420 - 44 * s1 - 44 * s2 - 7 * Math.sin(Math.PI * s1) - 7 * Math.sin(Math.PI * s2);
  const fwd = 70 + 78 * reach, hands = {l: [fwd + CARRY.l[0], -330 - 22 * reach + CARRY.l[1]] as Pt, r: [fwd + CARRY.r[0], -330 - 22 * reach + CARRY.r[1]] as Pt};
  const out = go(t, t0 + 0.45, 0.7), cup = cuppedHands([mix(-10, S23_OUT[0], out), mix(-300, S23_OUT[1], out)]);
  return (
    <AbsoluteFill style={{background: '#E9DCBC'}}>
      <Wrap t={t} seed="euchC23" grade="neutral" particles={null}>
        <Over>
          <StairWallBack t={t} />
          <LampstandStyle people="2027">
            {LM(<Rig b={OLD_WOMAN as Body} x={842} y={1292} scale={1.25} t={t} seed={601} turned={-28} {...(rigProps(cup) as Partial<RP>)} expression="gentle" pitch={0.1} alive="breath" formDepth={0.14} />, 0.6)}
            {LM(<Rig b={HELPER as Body} x={hx} y={hy} scale={1.25} t={t} seed={503} turned={80} hands={hands} trueHand={CARRY.trueHand as never}
              hold={{[CARRY.on]: <g transform={`translate(${CARRY.dx + 4} -9) scale(-1.15 1.15)`}><LinenFold s={1.05} /></g>}} holdOver={{[CARRY.on]: true}} expression="gentle" pitch={-0.08} formDepth={0.14} />, -0.4)}
          </LampstandStyle>
          <StairWallFront top={950} />
        </Over>
      </Wrap>
      {/* three strangers could not tell who she is or what is carried (clarity test, draft 3): Justin, First Apology 67 */}
      <Label text="CARRIED TO THOSE" at={t0 + 0.15} until={S.S23b} x={540} y={300} size={56} anchor="middle" t={t} />
      <Label text="WHO COULD NOT COME" at={t0 + 0.4} until={S.S23b} x={540} y={370} size={56} anchor="middle" t={t} />
    </AbsoluteFill>
  );
};
/** two cupped hands held out toward us (a little larger for it) */
export const bigCup = (at: Pt, size = 1.3) => { const p = cuppedHands(at); return {...p, trueHand: {l: {...p.trueHand.l, size}, r: {...p.trueHand.r, size}}}; };
/** how the old woman holds the linen: on two open hands, one laid in the other; the cloth lies in the upper one, the finger ends past its far edge */
export type InHands = {l: Pt; r: Pt; kind: string; opts: object; size: number; on: 'l' | 'r'; dx: number; dy: number; linen: number; piece?: number};
export const IN_HANDS: InHands = {l: [-14, 8], r: [16, 0], kind: 'platform', opts: {palm: [-90, 40]}, size: 1.5, on: 'r', dx: 0, dy: -8, linen: 1, piece: 1.3};
export const inHands = (y: number, open: number, h: InHands = IN_HANDS) => ({hands: {l: [h.l[0], y + h.l[1]] as Pt, r: [h.r[0], y + h.r[1]] as Pt},
  trueHand: {l: {kind: h.kind, size: h.size, ...h.opts}, r: {kind: h.kind, size: h.size, ...h.opts}},
  hold: {[h.on]: <g transform={`translate(${h.dx} ${h.dy})`}><LinenFold open={open} s={h.linen} piece={h.piece ?? 1.05} /></g>}, holdOver: {[h.on]: true}}) as unknown as Partial<RP>;
/** the folded linen held against her chest: one hand under it, the other laid flat over its top, every finger seen
    (two clasped hands on it read as one lump with no fingers: both blind hand reviewers, 2026-12-30) */
/*  The linen is the LEFT hand's: that hand is a flat palm under it with its fingers seen below the cloth, and the right hand,
    drawn after it, lies over the cloth. Before, both hands were above the bundle and nothing was seen to hold it up
    (both blind hand reviewers of the third round). */
const heldToChest = (y: number) => { const c = rigProps(handOnChest('r', [10, y])) as unknown as {hands: {r: Pt}; trueHand: {l?: object; r?: object}};
  return {...c, hands: {l: [-4, y + 40] as Pt, r: c.hands.r}, trueHand: {...c.trueHand, l: {kind: 'platform', size: 1.2, palm: [-90, 40]}}}; };
/* (the owner, 2026-12-31: the cloth lay on two crossed hands at her chest and read as balanced on crossed arms. Her hands are now held OUT, lower, cupped under the cloth: the open palm is seen beneath it.) */
/* (the final: four blind reviewers read the shut white bundle under her hand as a bandaged arm, and no bread was seen in the shot whose line is "not as common bread". The cloth now lies OPEN on her two open hands with the piece of bread in it.) */
const S23B_OPEN = true;
const S23b: React.FC<{t: number}> = ({t}) => {
  const t0 = S.S23b, open = go(t, t0 + 0.18, 0.95);
  const from = at('not as common', 85) - 0.05, to = endOf('common bread', 85) + 0.1;
  return (
    <AbsoluteFill style={{background: '#3A2C22'}}>
      <Wrap t={t} seed="euchC23b" grade="neutral" particles={null}>
        <Over>
          <g transform="translate(540 800) scale(2.35) translate(-805 -640)"><StairWallBack t={t} /></g>
          <LampstandStyle people="2027" close>
            {LM(<Rig b={OLD_WOMAN as Body} x={540} y={1752} scale={1.68} t={t} seed={601} {...(S23B_OPEN ? inHands(mix(-322, -330, open), 1, {...IN_HANDS, linen: 1.08, piece: 1.45, kind: 'cup', opts: {palm: [-90, 40], point: 90}, l: [-26, 0], r: [26, 0], size: 1.75, on: 'r', dx: -26, dy: 31}) : {...(heldToChest(mix(-342, -350, open)) as Partial<RP>), hold: {l: <g transform="translate(8 -22)"><LinenFold open={0} s={1.6} /></g>}})}
              expression="gentle" pitch={0.85} {...({lookY: 0.8} as object)} alive="breath" />, 0.2)}
          </LampstandStyle>
          <g transform="translate(0 470)"><StairWallFront top={950} /></g>
        </Over>
      </Wrap>
      <VerseCard refText="Justin, First Apology 66" text={'"not as common bread"'} words={wordsE} from={from} to={to} at={t0 + 0.04} until={S.S24} y={392} t={t} />
    </AbsoluteFill>
  );
};

/* ================================================================================================ the group's frames */
const SHOTS: [number, number, React.FC<{t: number}>][] = [
  [S.S17, S.S17b, S17], [S.S17b, S.S18, S17b], [S.S18, S.S18b, S18], [S.S18b, S.S19, S18b],
  [S.S20, S.S20b, S20], [S.S20b, S.S21, S20b], [S.S21, S.S21b, S21], [S.S21b, S.S22, S21b], [S.S22, S.S22b, S22], [S.S22b, S.S22c, S22b], [S.S22c, S.S23, S22c],
  [S.S23, S.S23b, S23], [S.S23b, S.S24, S23b],
];
export const EuchShotsC: React.FC<{frame: number}> = ({frame}) => {
  const hit = SHOTS.find(([a, b]) => frame >= fr(a) && frame < fr(b));
  if (!hit) return null;
  const Shot = hit[2];
  return <AbsoluteFill style={{backgroundColor: '#000'}}><Shot t={frame / FPS} /></AbsoluteFill>;
};
