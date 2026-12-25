/* David vs Goliath v3 — the 24 beats of docs/goliath/camera_plan_v3.md, filmed in the 3D Valley of Elah.
   Scale-contrast grammar: Goliath from a boy's eye height (1.5 m), looking up, with a normal man (his shield-bearer) beside him
   for scale; David level and close; THE FLIP at the fall (Goliath from above and far). Israel / David screen-LEFT, the
   Philistines / Goliath screen-RIGHT; the stone always flies left → right. ONE shake (the hit, on Goliath). David's reverence
   guard: no worm's-eye, dutch, punch-in, whip, dolly-zoom or shake on him. No gore: the fall is told by dust, helmet, spear.
   Cameras are placed like a real operator's: a body at a real height (`bodyAt`), a lens in mm, and where the subject sits on
   screen (`lookCam`); every move eases (film / sine), never linear. Picture heights never go under ~2 m on Goliath and ~1.1 m on
   David, so the rig's ink line stays ≤ ~4 px per rig unit (a true ECU of a 2D rig only fattens the lines). */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {type Char3, type V3} from '../../engine/Stylized3DEnvironment';
import {type Cam3, projectPoint, aimRotate} from '../../engine/camera/Lens';
import {stageFocus} from '../../engine/camera/Rigs';
import {dustPlume, impactSpec, topple, toppleDuration} from '../../engine/secondary/ImpactKit';
import {GAIT_STYLES, personWalk, rigGait} from '../../engine/motion/Gait';
import {plantedStride} from '../../engine/PhysicsEngine';
import {Look} from '../../characters/Person';
import {jarHold, rigProps} from '../../engine/hands/TwoHands';
import {BreadBundle, GiantSpear, HangingSling, HelmetProp, Ledger, RoundShield, Sling, Staff, Stone} from '../GoliathSets';
import {BEARER, DAVID, DAVID_ARMED, GOLIATH, SAUL, SOLDIERS} from '../GoliathCast';
import {FONT, GOLD_L, Label, SERIF, Stamp} from '../../joseph/JosephScenes';
import {PovHand} from '../../war/WarScenes';
import {BEARER_AT, DAV, DAV_LIFE, Frame3D, GOL, GOL_LIFE, H_BEARER, H_DAV, H_GOL, H_SAUL, H_SOLDIER, P2, Rig3, SAUL_LIFE, SAUL_LIFE_R, DAV_LIFE_R, SOLD_LIFE, SUN, T, WIND,
  armyChars, placedMen, at3, bodyAt, clamp, distFor, easeIn, easeOut, eyeM, filmEase, frameFig, hero, lerp, lookCam, mannFor, on, sineEase, smooth, golLook, GOL_TRUE} from './GoliathKitV3';
import {CampGround, brookX, h01} from './ElahSet3D';
import {ShotProps, TR} from '../goliathTimes';

export const CUT1 = 1.8;
type Acting = React.ComponentProps<typeof Rig3>['acting'];
/** a camera shake (the ONE impact of the video, on Goliath; never on David) */
const shake = (cam: Cam3, t: number, at: number, px: number, frames = 5): Cam3 => {
  const u = (t - at) * 30;
  if (u < 0 || u > frames) return cam;
  const a = (px / 1920) * (cam.fov * Math.PI / 180) * Math.exp(-u / (frames * 0.45));
  return aimRotate(cam, a * Math.sin(u * 2.7) * 0.6, a * Math.cos(u * 3.3));
};
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>{children}</svg>
);
/** a 3D point → screen + px per metre there */
const scr = (cam: Cam3, p: V3) => { const a = projectPoint(cam, p), b = projectPoint(cam, [p[0], p[1] + 1, p[2]]); return {x: a.x, y: a.y, ppm: Math.max(0.01, a.y - b.y), depth: a.depth}; };
/** a figure's feet on screen + its rig scale (the same numbers `hero` uses) */
const figAt = (cam: Cam3, X: number, Z: number, H: number) => {
  const f = at3(X, Z), a = projectPoint(cam, f), b = projectPoint(cam, [f[0], f[1] + H, f[2]]);
  return {x: a.x, y: a.y, s: Math.max(0.001, (a.y - b.y) / 700)};
};
/** a sling stone at a 3D point (≈ 5 cm across, 1 Sam 17:40), with an optional speed streak back to `streak` */
const Stone3: React.FC<{cam: Cam3; p: V3; rot: number; streak?: V3}> = ({cam, p, rot, streak}) => {
  const q = scr(cam, p);
  if (q.depth < 0.15) return null;
  const s = Math.max(1.1, Math.min(9, (0.055 * q.ppm) / 32));
  const tail = streak ? scr(cam, streak) : null;
  return (
    <g>
      {tail && <path d={`M ${q.x} ${q.y} L ${tail.x} ${tail.y}`} stroke="#FFFFFF" strokeWidth={Math.max(4, 22 * s)} strokeLinecap="round" opacity={0.45} />}
      <Stone x={q.x} y={q.y} s={s} rot={rot} />
    </g>
  );
};

/* ============================== positions + walks ============================== */
const GOL_C = {X: 4.0, Z: 16.2};             // the confrontation (B11 onward): he has stepped in toward David
const BEAR_C = {X: 2.6, Z: 15.4};            // the shield-bearer goes before him (17:7, 41)
const CAMP = {X: -27.5, Z: 24};              // Israel's camp, Saul's tent
const BROOK_Z = 13;                           // where David chooses the stones
const FORE_U = -630;                          // the forehead in rig units (v2's FORE_Y)
const forehead3 = (p: {X: number; Z: number}): V3 => on(p, H_GOL * 0.9);
type PW = ReturnType<typeof personWalk>;
/** Goliath: ~57 kg of bronze on him — slower, heavier steps, a bigger hip bob, a small forward lean; the spear hand carries */
const W_GOL = personWalk(rigGait({...GAIT_STYLES.normal, speed: 1.0, cadence: 96, arm: 0.8, lean: 3, bob: 1.25, lift: 0.8}), {load: 0.5});
const W_D = personWalk(rigGait('normal'), {load: 0.4});
/** world speed (m/s) of a walker: the rig moves walkSpeed rig units per second, 700 units = his height */
const mps = (W: PW, H: number) => W.walkSpeed * H / 700;
const walkLife = (W: PW, k = 1) => ({stepsPerSec: W.stepsPerSec, stride: {...W.stride, k}});
/** an explicit hand target that still rides the walk: the arm swings opposite its own leg (×k: 1 free … 0.3 loaded) */
const walkHands = (t: number, W: PW, seed: number, base: {l: P2; r: P2}, k: {l: number; r: number}, amt = 1) => {
  const st = plantedStride(t, {speed: W.walkSpeed, stepsPerSec: W.stepsPerSec, seed, duty: W.stride.duty, liftH: W.stride.liftH});
  const a = W.stride.arm * amt;
  return {l: [base.l[0] + st.armL * a * k.l, base.l[1] - Math.abs(st.armL * a * k.l) * 0.25] as P2,
    r: [base.r[0] + st.armR * a * k.r, base.r[1] - Math.abs(st.armR * a * k.r) * 0.25] as P2};
};

/* ============================== Goliath + his shield-bearer ============================== */
const PLANT = 1.1;
/** the spear hand: carried → driven down into the ground on PLANT (accelerating), a small rebound, rest */
const plantHand = (t: number): P2 => {
  const y = t < PLANT - 0.35 ? -420 : t < PLANT ? lerp(-420, -330, easeIn((t - (PLANT - 0.35)) / 0.35)) : -330 - 8 * Math.exp(-(t - PLANT) * 9) * Math.cos((t - PLANT) * 20);
  return [128, y];
};
/* RE-CUT (owner 2026-12-21, the double check: "find anything that looks wrong"): the rig audit measured Goliath's spear elbow
   51 units INSIDE his body and called the other arm a hand on the hip; his bearer's forearm lay folded up across his chest.
   In the re-cut (GOL_TRUE.gear) the free hand hangs by his thigh, the spear fist is out beside him, and the arms are solved
   with the rig's NATURAL rule (elbows at the sides). The published video keeps the old numbers. */
const REST_SPEAR = {get l(): P2 { return GOL_TRUE.gear ? [-106, -216] : [-112, -250]; }, get r(): P2 { return GOL_TRUE.gear ? [140, -326] : [128, -330]; }};
const NAT = (): {armSolve?: 'natural'} => (GOL_TRUE.gear ? {armSolve: 'natural'} : {});
/** the bearer's hands: published = both folded in toward the shield; re-cut = the shield on a bent forearm, the other arm hanging */
const BEAR_HANDS = {get l(): P2 { return GOL_TRUE.gear ? [-104, -216] : [60, -330]; }, get r(): P2 { return GOL_TRUE.gear ? [112, -300] : [92, -318]; }};
/** dust that rolls out along the ground where something strikes it, then lifts and thins, drifting with the wind */
export const Plume: React.FC<{t: number; at: number; x: number; y: number; seed: number; power?: number; scale?: number; count?: number; life?: number}> = ({t, at, x, y, seed, power = 1, scale = 1, count = 16, life = 1.8}) => {
  const puffs = dustPlume({seed, tSince: t - at, x, groundY: y, count, power, scale, life, dir: 0, drift: WIND.drift(t, [x, y])[0]});
  return <g>{puffs.map((p, i) => <ellipse key={i} cx={p.x} cy={p.y} rx={p.r * 1.5} ry={p.r} fill="#D8C8A4" opacity={p.alpha} style={{filter: 'blur(4px)'}} />)}</g>;
};
const PLANT_HIT = impactSpec({massKg: 10, speed: 3, material: 'wood'});
type RigX = Partial<React.ComponentProps<typeof Rig3>>;
type GolOpts = {hands?: {l: P2; r: P2}; turn?: number; spearGlow?: number; extra?: (x: number, y: number, s: number) => React.ReactNode;
  wrap?: (n: React.ReactNode, x: number, y: number, s: number) => React.ReactNode; noFace?: boolean; rigX?: RigX};
/** Goliath (2.9 m) facing screen-left, the spear in his right hand, his left hand at his belt */
export const goliathChar = (cam: Cam3, t: number, p: {X: number; Z: number} = GOL, o: GolOpts = {}): Char3 => hero('goliath', p.X, p.Z, H_GOL, (x, y, s) => {
  const body = (
    <Rig3 x={x} y={y} scale={s} t={t} seed={41} flip pose="spear" hands={o.hands ?? REST_SPEAR} {...(o.noFace ? {} : {fl: GOL_LIFE})} hemAt={x}
      turn={o.turn ?? 0.25} turnMode="threeQuarter" hold={{r: <GiantSpear up={760} down={300} glow={o.spearGlow ?? 0} />}} handShape={{l: 'relaxed'}}
      light={SUN} formLight bounce="#D8C49A" lightWrap="#CFE0EE" {...NAT()} {...(o.rigX ?? {})} look={golLook((o.rigX?.look as Look | undefined) ?? GOLIATH)} />
  );
  return <g>{o.wrap ? o.wrap(body, x, y, s) : body}{o.extra?.(x, y, s)}</g>;
}, {cam});
const BEARER_MANN = mannFor(52, 0, 60, {persona: ['calm'], situation: 'waiting', exclude: ['handsBehindBack', 'touchChin', 'beardStroke', 'adjustMantle']});
/** the shield-bearer: the REFERENCE man (1.72 m) — the big round shield on his arm */
export const bearerChar = (cam: Cam3, t: number, p: {X: number; Z: number} = BEARER_AT, o: {turn?: number; rigX?: RigX} = {}): Char3 => hero('bearer', p.X, p.Z, H_BEARER, (x, y, s) => (
  <Rig3 look={BEARER} x={x} y={y} scale={s} t={t} seed={52} flip hands={{l: BEAR_HANDS.l, r: BEAR_HANDS.r}} hemAt={x} turn={o.turn ?? 0.3} turnMode="threeQuarter" {...NAT()}
    hold={{r: <g transform={GOL_TRUE.gear ? 'translate(20 -28)' : 'translate(40 -10)'}><RoundShield r={150} /></g>}} holdOver={{r: true}} handShape={{l: GOL_TRUE.gear ? 'relaxed' : 'grip', r: 'grip'}} aim={[-0.3, 0.05]} light={SUN} formLight mann={BEARER_MANN} {...(o.rigX ?? {})} />
), {cam});

/* ============================== B1 HOOK (0 → 1.8): Goliath from a boy's eye height (1.5 m), 24 mm; the spear plants on "hundred" ============================== */
export const b1Cam = (t: number): Cam3 => {
  const k = sineEase(t / CUT1);
  const c = frameFig(GOL, H_GOL, -28, 1.5, 24, lerp(1150, 1260, k), lerp(470, 440, k), 0.55);
  return shake(c, t, PLANT, PLANT_HIT.shakePx, 4);
};
const B1_BEARER = {X: 6.0, Z: 15.75};
export const B1Picture: React.FC<{t: number}> = ({t}) => {
  const cam = b1Cam(t);
  const h = plantHand(t);
  const chars: Char3[] = [
    goliathChar(cam, t, GOL, {hands: {l: REST_SPEAR.l, r: h}, extra: (x, y, s) => {
      const butt: P2 = [x - h[0] * s, y + (h[1] + 300) * s];
      return <Plume t={t} at={PLANT} x={butt[0]} y={Math.min(butt[1], y + 20 * s)} seed={1} power={1.1} scale={s * 1.6} />;
    }}),
    bearerChar(cam, t, B1_BEARER, {turn: 0.45}),
    ...armyChars(cam, t, {israel: false}),
  ];
  return <Frame3D cam={cam} t={t} chars={chars} seed="v3b1" />;
};
export const B1: React.FC<ShotProps> = ({t}) => <B1Picture t={t} />;

/* ============================== B2 (1.8 → 4.19): the same giant, closer — truck across the bronze scale coat; the proof ============================== */
export const B2: React.FC<ShotProps> = ({t}) => {
  const k = sineEase((t - CUT1) / (T.one1 - CUT1));
  const cam = frameFig(GOL, H_GOL, lerp(-36, -20, k), 1.5, 85, 1900, -700, lerp(0.6, 0.46, k));
  return (
    <Frame3D cam={cam} t={t} chars={[goliathChar(cam, t), ...armyChars(cam, t, {israel: false})]} seed="v3b2" particles={null}
      focus={{back: 3.4, chars: (_d, id) => (id === 'goliath' ? 0 : 3)}}>
      <Svg>
        <Label x={540} y={760} text="5,000 SHEKELS" size={104} color="#FFD93B" t={t} at={T.bronze1 - 0.05} />
        <Label x={540} y={870} text="≈ 125 LB OF BRONZE" size={62} color="#FFFFFF" t={t} at={T.bronze1 + 0.2} />
        <Stamp text="1 SAMUEL 17:5" t={t} at={T.armor1} y={960} />
      </Svg>
    </Frame3D>
  );
};

/* ============================== B3a (4.19 → 5.40): from the sling — one stone flies through the depth at him ============================== */
const SLING_POV: V3 = at3(DAV.X - 0.3, DAV.Z - 0.3, 1.3);
const stoneFrom: V3 = at3(DAV.X + 0.15, DAV.Z - 0.15, 1.36);
export const B3a: React.FC<ShotProps> = ({t}) => {
  const cam = lookCam(SLING_POV, on(GOL, 1.9), 24, [0.55, 0.4]);
  const t0 = T.one1 - 0.02, u = clamp((t - t0) / 1.4);
  const to = forehead3(GOL);
  const at = (v: number): V3 => [lerp(stoneFrom[0], to[0], v), lerp(stoneFrom[1], to[1], v) + Math.sin(v * Math.PI) * 0.5, lerp(stoneFrom[2], to[2], v)];
  const fly = easeOut(u) * 0.8;
  const pouch = smooth((t - t0 - 0.2) / 0.35);
  return (
    <Frame3D cam={cam} t={t} chars={[goliathChar(cam, t), bearerChar(cam, t, B1_BEARER), ...armyChars(cam, t, {israel: false})]} seed="v3b3a">
      <Svg>
        {t > t0 && <Stone3 cam={cam} p={at(fly)} rot={t * 900} streak={at(Math.max(0, fly - 0.05))} />}
        {/* the sling's pouch just opened at the lens (out of focus, lower left), whipping away */}
        <g style={{filter: 'blur(10px)'}} opacity={1 - pouch} transform={`translate(${-260 * pouch} ${200 * pouch})`}>
          <path d="M -40 1700 Q 160 1560 330 1640 Q 300 1820 120 1900 Z" fill="#8A6A42" stroke="#16110C" strokeWidth={14} />
          <path d="M 330 1640 Q 420 1400 520 1250" stroke="#5A3E22" strokeWidth={18} fill="none" />
        </g>
      </Svg>
    </Frame3D>
  );
};

/* ============================== B3b (5.40 → 6.65): the stone FREEZES a hand's width from the bare forehead ("1 STONE"), then rewinds ============================== */
export const B3b: React.FC<ShotProps> = ({t}) => {
  const S = forehead3(GOL);
  const cam = frameFig(GOL, H_GOL, -34, 1.6, 100, 1800, 120, 0.56);
  const tf = T.spot1, rw = T.missed + 0.22;
  const freeze = t >= tf && t <= rw;
  const tt = freeze ? tf : t;
  const from: V3 = [S[0] - 1.5, S[1] - 0.05, S[2] - 0.35];
  let u = clamp((tt - (tf - 0.45)) / 0.45) * 0.93;
  if (t > rw) u = Math.max(0, 0.93 - easeIn((t - rw) / 0.25) * 0.93);
  const p: V3 = [lerp(from[0], S[0], u), lerp(from[1], S[1], u), lerp(from[2], S[2], u)];
  const tail: V3 = [p[0] - 0.22, p[1], p[2] - 0.05];
  return (
    <Frame3D cam={cam} t={tt} chars={[goliathChar(cam, tt)]} seed="v3b3b" particles={null} focus={{back: 4, chars: (_d, id) => (id === 'goliath' ? 0 : 4)}}>
      <Svg>
        {u > 0.01 && <Stone3 cam={cam} p={p} rot={tt * 900} streak={freeze ? undefined : tail} />}
        {freeze && <rect x={0} y={0} width={1080} height={1920} fill="#0A1420" opacity={0.16} />}
        {freeze && <Label x={540} y={1060} text="1 STONE" size={110} color="#FFD93B" t={t} at={tf} />}
      </Svg>
    </Frame3D>
  );
};

/* ============================== B4 (6.65 → 11.04): the ledger — from the helmet up the spear; push onto the iron head on "fifteen" ============================== */
export const B4: React.FC<ShotProps> = ({t}) => {
  const helm = on(GOL, H_GOL * 0.93);
  const tip = at3(GOL.X - 0.5, GOL.Z, 5.0);                        // the iron point: hand at 330 rig units + 760 of shaft ≈ 4.5 m up
  const a = smooth((t - (T.iron - 0.15)) / (T.spear + 0.35 - T.iron));
  const push = filmEase((t - (T.fifteen - 0.75)) / 0.75);
  // tilt helmet → tip while widening so tip AND face both read; the push on "fifteen" stops while his face is still above the caption band
  const Hs = lerp(lerp(4.9, 7.8, a), 6.3, push);
  const from = bodyAt(on(GOL, 2.2), -24, distFor(Hs, 35), 1.5);
  const aim: V3 = [lerp(helm[0], tip[0], a), lerp(helm[1], tip[1], a), lerp(helm[2], tip[2], a)];
  const cam = lookCam(from, aim, 35, [lerp(0.71, 0.68, a), lerp(0.34, 0.09, a)]);
  const glow = smooth((t - T.spear) / 0.2) * (1 - smooth((t - T.forty + 0.3) / 0.3));
  return (
    <Frame3D cam={cam} t={t} chars={[goliathChar(cam, t, GOL, {spearGlow: glow, extra: (x, y, s) => {
      const k = smooth((t - T.helmetW + 0.1) / 0.15) * (1 - smooth((t - T.iron) / 0.3));
      return k > 0.01 ? <ellipse cx={x - 10 * s} cy={y - 655 * s} rx={150 * s} ry={70 * s} fill="none" stroke="#FFD93B" strokeWidth={10} opacity={k} /> : null;
    }}), bearerChar(cam, t, B1_BEARER, {turn: 0.4}), ...armyChars(cam, t, {israel: false})]} seed="v3b4">
      <Svg>
        {/* the re-cut (hook 8): every word starts right of x 90, the left edge of the glass on tall phones */}
        <Ledger t={t} {...(GOL_TRUE.gear ? {x: 80, w: 476, titleSize: 43, pad: 24} : {x: 36, w: 520})} y={690} title="GOLIATH'S GEAR" at={T.helmet - 0.12} source="1 Samuel 17:5–7" solid={1}
          rows={[{label: 'COAT', value: '125 LB', at: T.helmet - 0.05, hot: true}, {label: 'HELMET', value: 'BRONZE', at: T.helmetW}, {label: 'SPEAR TIP', value: '15 LB', at: T.fifteen, hot: true}]} />
      </Svg>
    </Frame3D>
  );
};

/* ============================== B5 (11.04 → 14.95): forty days — a jib rises over the backs of Israel's front line ============================== */
const FRONT = [{X: -19.6, Z: 13.6, i: 0}, {X: -20.4, Z: 15.9, i: 1}, {X: -19.4, Z: 18.3, i: 2}, {X: -21.2, Z: 11.4, i: 3}, {X: -20.8, Z: 20.4, i: 0}];
const FRONT_MANN = FRONT.map((_m, k) => mannFor(300 + k, 10, 20, {persona: ['nervous'], situation: 'waiting', exclude: ['handsBehindBack', 'beardStroke', 'touchChin', 'scratchHead', 'handOnHip', 'thumbsInBelt', 'holdWrist', 'claspFront', 'handOnChest', 'rubHands', 'wringHands', 'smoothRobe', 'adjustMantle']}));
export const B5: React.FC<ShotProps> = ({t}) => {
  const dayAt = (tt: number) => Math.max(1, Math.min(40, Math.round(1 + 39 * easeIn((tt - T.forty) / (T.nobody - 0.4 - T.forty)))));
  const day = dayAt(t);
  // RE-CUT: each slow tick ROLLS over three frames (the old number rides up and thins, the new one comes up under it), like a
  // counter, instead of swapping in one frame (the motion check read every slow tick as a snap)
  const age = dayAt(t - 1 / 30) !== day ? 0 : dayAt(t - 2 / 30) !== day ? 1 : dayAt(t - 3 / 30) !== day ? 2 : 3;
  const was = dayAt(t - (age + 1) / 30), slowTick = dayAt(t - (age + 3) / 30) === was;   // only a number that stood for a few frames rolls
  const roll = GOL_TRUE.gear && age < 3 && was !== day && slowTick ? (age + 1) / 4 : 1;
  const k = filmEase((t - (T.forty - 0.1)) / (T.nobody - T.forty));
  const base = at3(-23.6, 15.6, 0);
  const from: V3 = [base[0] - 1.2 * k, base[1] + lerp(1.8, 6.8, k), base[2]];
  const aim = at3(GOL.X - 2, GOL.Z, lerp(2.0, 0.6, k));
  const cam = lookCam(from, aim, 24, [0.5, lerp(0.44, 0.5, k)]);
  // he walks out along his line, morning and evening (17:16): heavy constant-speed steps, the bearer before him.
  // From behind Israel (looking +X) the valley's Z runs across the screen; he faces screen-left, so he walks toward +Z.
  const v = mps(W_GOL, H_GOL), t0 = T.forty - 0.1;
  const gZ = GOL.Z - 2.2 + v * (t - t0);
  const W_B = {...W_GOL, walkSpeed: v * 700 / H_BEARER, stepsPerSec: W_GOL.stepsPerSec * 1.12, stride: {...W_GOL.stride, arm: W_GOL.stride.arm * 0.6}};
  const men: Char3[] = FRONT.map((m, j) => hero(`front${j}`, m.X, m.Z, H_SOLDIER, (x, y, s) => (
    <Rig3 look={SOLDIERS[m.i]} x={x} y={y} scale={s} t={t + j * 1.3} seed={300 + j} back pose="spear" hold={{r: <GiantSpear up={330} down={200} />}} hands={{l: [-100, -208], r: REST_SPEAR.r}} handShape={{l: 'relaxed', r: 'grip'}} elbowsAtSides {...NAT()} hemAt={x}
      light={SUN} mann={FRONT_MANN[j]} />
  ), {cam}));
  return (
    <Frame3D cam={cam} t={t} seed="v3b5" chars={[...men,
      goliathChar(cam, t, {X: GOL.X + 1.5, Z: gZ}, {noFace: true, hands: walkHands(t, W_GOL, 41, REST_SPEAR, {l: 1, r: 0.3}),
        rigX: {walking: true, walkSpeed: W_GOL.walkSpeed, life: walkLife(W_GOL), acting: [[-1, 'contempt', 0.6]] as Acting}}),
      bearerChar(cam, t, {X: GOL.X + 0.4, Z: gZ + 1.6}, {rigX: {walking: true, walkSpeed: W_B.walkSpeed, life: walkLife(W_B), mann: undefined,
        hands: walkHands(t, W_B, 52, BEAR_HANDS, GOL_TRUE.gear ? {l: 1, r: 0.2} : {l: 0.25, r: 0.25})}}),
      ...armyChars(cam, t, {skip: (m) => FRONT.some((f) => Math.hypot(f.X - m.X, f.Z - m.Z) < 1.2) || (m.X < -21 && m.X > -26 && Math.abs(m.Z - 15.6) < 3)})]}>
      <Svg>
        {roll < 1 && <g opacity={1 - roll}><Label x={540} y={420 - 44 * roll} text={`DAY ${was}`} size={120} color="#FFD93B" t={t} at={T.forty - 0.05} /></g>}
        <g opacity={0.3 + 0.7 * roll}><Label x={540} y={420 + 44 * (1 - roll)} text={`DAY ${day}`} size={120} color="#FFD93B" t={t} at={T.forty - 0.05} /></g>
        <Label x={540} y={530} text="MORNING AND EVENING" size={50} color="#FFFFFF" t={t} at={T.days} />
        <Stamp text="1 SAMUEL 17:16" t={t} at={T.days + 0.3} y={620} />
      </Svg>
    </Frame3D>
  );
};

/* ============================== B6 (14.95 → 16.11): "Nobody went." — three men in depth; their eyes drop; the camera refuses to move ============================== */
const B6_MEN = [{X: -22.2, Z: 18.1, i: 1, turn: 0.35}, {X: -23.1, Z: 19.6, i: 2, turn: 0.5}, {X: -24.1, Z: 21.2, i: 3, turn: 0.25}];
const B6_S = {X: -22.6, Z: 17.6};
export const B6: React.FC<ShotProps> = ({t}) => {
  const S = on(B6_S, eyeM(H_SOLDIER));
  const cam = lookCam(bodyAt(S, 62, distFor(1.9, 50), 1.75), on({X: -23, Z: 19.2}, 1.35), 50, [0.5, 0.36]);
  const chars = B6_MEN.map((m, j) => hero(`b6${j}`, m.X, m.Z, H_SOLDIER, (x, y, s) => (
    <Rig3 look={SOLDIERS[m.i]} x={x} y={y} scale={s} t={t} seed={60 + j} turn={m.turn} turnMode="threeQuarter" pose="spear" hold={{r: <GiantSpear up={330} down={200} />}}
      fl={SOLD_LIFE[j]} hemAt={x} light={SUN} formLight />
  ), {cam}));
  return <Frame3D cam={cam} t={t} seed="v3b6" grade="exile" chars={[...chars, ...armyChars(cam, t, {phil: false, skip: (m) => m.X < -19 && m.X > -27 && m.Z > 15 && m.Z < 24})]}
    focus={stageFocus({mm: 50, fStop: 4, focus: distFor(2.7, 50), backDepth: 40, strength: 0.5, maxPx: 4})} />;
};

/* ============================== B7 (16.11 → 19.08): David walks screen-right into the camp; a spear rack passes the lens ============================== */
const SpearRack: React.FC = () => (
  <group position={at3(-25.2, 20.0, 0)}>
    {[-0.5, 0.5].map((x) => <mesh key={x} position={[x, 0.9, 0]} rotation={[0, 0, x * 0.12]}><cylinderGeometry args={[0.04, 0.05, 1.8, 6]} /><meshToonMaterial color="#5A4230" /></mesh>)}
    <mesh position={[0, 1.5, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.035, 0.035, 1.3, 6]} /><meshToonMaterial color="#6A4A2E" /></mesh>
    {[-0.35, -0.12, 0.1, 0.32].map((x, i) => (
      <group key={i} position={[x, 1.3, 0.06]} rotation={[0.12, 0, (i - 1.5) * 0.06]}>
        <mesh><cylinderGeometry args={[0.022, 0.022, 2.6, 5]} /><meshToonMaterial color="#7A5634" /></mesh>
        <mesh position={[0, 1.42, 0]}><coneGeometry args={[0.05, 0.24, 6]} /><meshToonMaterial color="#5E6266" /></mesh>
      </group>
    ))}
  </group>
);
export const B7_Z = 22.6;
const B7_END = -26.6;
/** David's X while he walks in: constant speed, then a smooth stop (feet planted, never a slide) */
export const davB7X = (t: number) => {
  const tS = T.king - 0.5, D = 0.45, v = mps(W_D, H_DAV), u = clamp((t - (tS - D)) / D);
  return t <= tS - D ? B7_END - v * D / 2 - v * (tS - D - t) : B7_END - v * D / 2 + v * D * (u - u * u / 2);
};
/** the food for his brothers (17:17–18: parched grain, ten loaves, ten cheeses) tied up in a linen cloth and carried by the knot:
 *  the ears of the knot stand above the fist, the bundle hangs BELOW the hand and swings a little behind the walk (never a hand
 *  lying on top of the loaves) */
const ClothBundle: React.FC<{t: number}> = ({t}) => {
  const sw = 5 * Math.sin(t * 2 * Math.PI * 0.9 - 0.6);
  return (
    <g transform={`rotate(${sw})`}>
      {/* the cloth body: gathered at a twisted neck under the fist; folds RADIATE down from the gather (owner review: the old arcs
          + loaf bumps read as a face, the upright corners as a V hand sign) */}
      <path d="M -14 16 Q -72 44 -76 112 Q -76 178 0 182 Q 76 178 74 110 Q 70 44 14 16 Z" fill="#E4D6B4" stroke="#1B1611" strokeWidth={5} strokeLinejoin="round" />
      <path d="M 14 16 Q 70 44 74 110 Q 76 178 0 182 Q 40 160 46 108 Q 46 54 14 16 Z" fill="#C9B88E" opacity={0.55} />
      <path d="M -6 22 Q -44 60 -56 124 M 4 22 Q 30 70 36 138 M -1 24 Q -8 90 -4 160 M -10 20 Q -64 52 -70 96" stroke="#B29E74" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.85} />
      {/* a woven red stripe running round the cloth near its hem */}
      <path d="M -72 140 Q -36 166 0 168 Q 38 166 70 140" stroke="#9E3A2A" strokeWidth={7} fill="none" opacity={0.75} />
      <path d="M -66 154 Q -32 176 0 177 Q 34 176 64 154" stroke="#9E3A2A" strokeWidth={3.5} fill="none" opacity={0.6} />
      {/* the twisted neck and the corners flopping out to the sides */}
      <path d="M -14 16 Q -8 4 -10 -6 L 10 -6 Q 8 4 14 16 Z" fill="#DCCDA8" stroke="#1B1611" strokeWidth={4} strokeLinejoin="round" />
      <path d="M -6 -2 Q -30 -10 -40 8 Q -24 6 -8 4 Z M 6 -2 Q 30 -8 38 10 Q 22 6 8 4 Z" fill="#E8DCC0" stroke="#1B1611" strokeWidth={3.5} strokeLinejoin="round" />
      <path d="M -8 2 L 8 -4 M -8 9 L 8 3" stroke="#A8946A" strokeWidth={2.5} />
    </g>
  );
};
export const B7: React.FC<ShotProps> = ({t}) => {
  // a real walk that STOPS: constant speed, then a slow-down over the last 0.45 s while the stride shrinks to feet-together
  const tS = T.king - 0.5, D = 0.45;
  const u = clamp((t - (tS - D)) / D);
  const X = davB7X(t);
  const kk = t <= tS - D ? 1 : 1 - smooth(u);
  const S = on({X, Z: B7_Z}, eyeM(H_DAV));
  // the operator walks with him (a follow, not a pan): same speed, a little behind and to the near side
  const cam = lookCam(bodyAt(S, 18, distFor(2.9, 35), 1.5), S, 35, [0.34, 0.3]);
  const hands = walkHands(t, W_D, 71, {l: [-104, -250], r: [132, -330]}, {l: 0.45, r: 0.6}, kk);
  const dav = hero('david', X, B7_Z, H_DAV, (x, y, s) => (
    <Rig3 look={DAVID} x={x} y={y} scale={s} t={t} seed={71} holy turn={0.5} turnMode="threeQuarter" walking={t < tS} walkSpeed={W_D.walkSpeed} life={walkLife(W_D, kk)} pose="staff"
      hold={{r: <Staff up={330} down={360} />, l: <ClothBundle t={t} />}} hands={hands} handShape={{l: 'grip', r: 'grip'}} fl={DAV_LIFE} hemAt={x}
      light={SUN} formLight bounce="#D8C49A" />
  ), {cam});
  return (
    <Frame3D cam={cam} t={t} seed="v3b7" chars={[dav, ...armyChars(cam, t, {phil: false, skip: (m) => Math.abs(m.Z - B7_Z) < 1.6 && Math.abs(m.X - X) < 3})]} mids={[{z: 20.0, node: <SpearRack />}]}>
      <Svg>
        <Label x={540} y={1060} text="DAVID" size={130} color="#FFD93B" t={t} at={T.david1 - 0.05} />
        <Label x={540} y={1160} text="A SHEPHERD" size={56} color="#FFFFFF" t={t} at={T.david1 + 0.2} />
      </Svg>
    </Frame3D>
  );
};

/* ============================== B8 (19.08 → 21.39): King Saul — a head taller than anyone (1 Sam 9:2) — sets his own helmet on him ============================== */
const HELM_Y = -700, HELM_W = 128;
const HELM_LIFT = 70;   // the rig lifts headwear 220 units at headLift 1 — hands and helmet use the SAME lift (they floated apart before)
const SAUL_BACK = 0.8;   // review 2026-12-18: at 0.55 m the raised helmet hid his face and left his beard floating over David's head
const DAV_CAMP = {X: CAMP.X, Z: CAMP.Z};
export const B8: React.FC<ShotProps> = ({t}) => {
  const S = on(DAV_CAMP, eyeM(H_DAV) + 0.2);
  // camera high (3.3 m, looking down): Saul is 0.55 m behind and 0.4 m taller, so from up here his FACE clears the helmet in David's hands
  // (from eye height it hid behind it) — and the high angle makes the boy small inside the king's armour
  const cam = lookCam(bodyAt(S, -20, distFor(2.9, 50), 3.3), S, 50, [0.48, 0.36]);
  // Saul stands right BEHIND David on the camera's line (as v2): his arms come down OUTSIDE David's head, never across his face
  const dx = DAV_CAMP.X - cam.pos[0], dz = DAV_CAMP.Z + cam.pos[2], dl = Math.hypot(dx, dz) || 1;
  const SAUL_AT = {X: DAV_CAMP.X + dx / dl * SAUL_BACK, Z: DAV_CAMP.Z + dz / dl * SAUL_BACK};
  const land = T.armorS + 0.2;
  const k = 1 - smooth((t - (T.king - 0.1)) / (land - T.king + 0.1));      // 1 = held up above his head, 0 = on
  const rel = smooth((t - land - 0.05) / 0.42);   // done (arms down at his sides) by 21.22, before the cut at 21.39                              // Saul lets go and steps back a little
  const Sf = figAt(cam, SAUL_AT.X, SAUL_AT.Z, H_SAUL), Df = figAt(cam, DAV_CAMP.X, DAV_CAMP.Z, H_DAV);
  const hw: P2 = [Df.x, Df.y + (HELM_Y - HELM_LIFT * k) * Df.s];   // held just above his hair: Saul's eyes stay visible over the bowl
  const toS = (w: P2): P2 => [(w[0] - Sf.x) / Sf.s, (w[1] - Sf.y) / Sf.s];
  // the hands lie ON the sides of the bowl; letting go they open and swing OUT past it, then down — never across David's face
  const L = toS([hw[0] - HELM_W * 0.9 * Df.s, hw[1] + 30 * Df.s]), R = toS([hw[0] + HELM_W * 0.9 * Df.s, hw[1] + 30 * Df.s]);
  const out = Math.sin(rel * Math.PI) * 38;
  const hands = {l: [lerp(L[0], -104, rel) - out, lerp(L[1], -232, rel)] as P2, r: [lerp(R[0], 104, rel) + out, lerp(R[1], -232, rel)] as P2};
  const eK = smooth(clamp(rel / 0.9));
  const holdE = {l: [L[0] - 46, L[1] + 118] as P2, r: [R[0] + 46, R[1] + 118] as P2};
  const sElb = {l: [lerp(holdE.l[0], -100, eK), lerp(holdE.l[1], -318, eK)] as P2, r: [lerp(holdE.r[0], 100, eK), lerp(holdE.r[1], -318, eK)] as P2};
  const shape = {l: rel > 0.5 ? 'relaxed' : 'grip', r: rel > 0.5 ? 'relaxed' : 'grip'} as const;
  // ONE Char3 for the pair: while he holds the helmet, Saul's arms are drawn OVER David + the helmet
  const pair: Char3 = {id: 'pair', pos: at3(DAV_CAMP.X, DAV_CAMP.Z), render: () => (
    <g>
      <Rig3 look={SAUL} x={Sf.x} y={Sf.y - rel * 10 * Sf.s} scale={Sf.s} t={t} seed={81} hands={hands} elbows={sElb} handShape={shape} fl={SAUL_LIFE} hemAt={Sf.x} light={SUN} formLight
        {...(rel < 0.5 ? {layer: 'body' as const} : {})} />
      <Rig3 look={{...DAVID_ARMED, headLift: k * HELM_LIFT / 220} as Look} x={Df.x} y={Df.y} scale={Df.s} t={t} seed={71} holy fl={DAV_LIFE} hemAt={Df.x} pitch={-0.15 * k} light={SUN} formLight />
      {rel < 0.5 && <Rig3 look={SAUL} x={Sf.x} y={Sf.y - rel * 10 * Sf.s} scale={Sf.s} t={t} seed={81} hands={hands} elbows={sElb} handShape={shape} fl={SAUL_LIFE} light={SUN} formLight layer="arms" feetHidden shadow={false} />}
    </g>
  )};
  const saulShadow: Char3 = {id: 'saulsh', pos: at3(SAUL_AT.X, SAUL_AT.Z), render: () => null};
  return (
    <Frame3D cam={cam} t={t} seed="v3b8" chars={[saulShadow, pair, ...armyChars(cam, t, {phil: false, skip: (m) => Math.hypot(m.X - CAMP.X, m.Z - CAMP.Z) < 3.5})]}
      focus={{back: 2.2, chars: (_d, id) => (id === 'pair' || id === 'saulsh' ? 0 : 2.2)}}>
      <Svg>
        <Label x={540} y={1060} text="KING SAUL'S OWN" size={80} color="#FFD93B" t={t} at={T.king - 0.05} />
        <Stamp text="1 SAMUEL 17:38" t={t} at={T.armorS} y={1150} />
      </Svg>
    </Frame3D>
  );
};

/* ============================== B9 (21.39 → 22.72): he lifts it off — "I cannot go with these" (17:39); the push lands on "off" ============================== */
export const B9: React.FC<ShotProps> = ({t}) => {
  const k = filmEase((t - (T.took - 0.1)) / (T.off - T.took + 0.1));
  const cam = frameFig(DAV_CAMP, H_DAV, 22, 1.45, 65, lerp(1700, 1950, k), lerp(380, 330, k), 0.48);
  const a0 = T.took - 0.1, a1 = T.took + 0.35, a2 = T.off + 0.05, a3 = T.off + 0.3;   // lowered by the cut to the brook (22.45)
  const reach = smooth((t - a0) / (a1 - a0)), lift = smooth((t - a1) / (a2 - a1)), down = smooth((t - a2) / (a3 - a2));
  const brimY = -598, held = lift > 0.02;
  const hy = brimY - 18 * lift + (-330 - brimY + 18) * down, hw = HELM_W + 10 * down;
  const rest: P2 = [-104, -232];
  const hands = {l: [lerp(rest[0], -hw, reach), lerp(rest[1], hy + 8, reach)] as P2, r: [lerp(-rest[0], hw, reach), lerp(rest[1], hy + 8, reach)] as P2};
  const dav = hero('david', DAV_CAMP.X, DAV_CAMP.Z, H_DAV, (x, y, s) => (
    <g>
      <Rig3 look={{...DAVID_ARMED, helm: held ? undefined : 'bronze'} as Look} x={x} y={y} scale={s} t={t} seed={71} holy pose="armsUp" hands={hands}
        handShape={{l: reach > 0.6 ? 'grip' : 'relaxed', r: reach > 0.6 ? 'grip' : 'relaxed'}} fl={DAV_LIFE} hemAt={x} light={SUN} formLight />
      {held && <HelmetProp x={x} y={y + (hy + 10) * s} s={s} sy={1.2} rot={-6 * down} />}
    </g>
  ), {cam});
  return <Frame3D cam={cam} t={t} seed="v3b9" close chars={[dav, ...armyChars(cam, t, {phil: false, skip: (m) => Math.hypot(m.X - CAMP.X, m.Z - CAMP.Z) < 3.5})]}
    focus={{back: 3, chars: (_d, id) => (id === 'david' ? 0 : 3)}} />;
};

/* ============================== B10 (22.72 → 25.82): his eyes at the brook — five smooth stones into the bag, counted ============================== */
export const B10: React.FC<ShotProps> = ({t}) => {
  const bx = brookX(BROOK_Z);
  const look = at3(bx + 0.1, BROOK_Z + 0.45, -0.2);
  const from = at3(bx + 0.95, BROOK_Z - 0.25, 1.2);
  const rk = smooth((t - (T.five - 0.4)) / 0.5);
  const cam = lookCam(from, look, 35, [0.5, 0.5]);
  const drops = [T.chose + 0.1, T.sling1 + 0.15, T.five, T.five + 0.5, T.stones + 0.1];
  const bag: P2 = [300, 1330];
  let wrist: P2 = [720, 1560]; let curl = 0.7;
  for (let i = 0; i < drops.length; i++) {
    const d = drops[i], prev = i ? drops[i - 1] : T.chose - 0.5;
    if (t >= prev && t < d) {
      const u = (t - prev) / (d - prev);
      const pick: P2 = [600 + i * 55, 1500 - (i % 2) * 40];
      wrist = u < 0.45 ? [lerp(bag[0] - 30, pick[0], smooth(u / 0.45)), lerp(bag[1] - 40, pick[1], smooth(u / 0.45))]
        : [lerp(pick[0], bag[0] - 30, smooth((u - 0.45) / 0.55)), lerp(pick[1], bag[1] - 40, smooth((u - 0.45) / 0.55)) - Math.sin(smooth((u - 0.45) / 0.55) * Math.PI) * 80];
      curl = u < 0.4 ? 0.2 : 0.8;
    }
  }
  if (t >= drops[4]) { const u = smooth((t - drops[4]) / 0.5); wrist = [lerp(bag[0] - 30, 860, u), lerp(bag[1] - 40, 1750, u)]; curl = 0.3; }
  const count = drops.filter((d) => t >= d).length;
  return (
    <Frame3D cam={cam} t={t} chars={[]} seed="v3b10" particles={null} birds={false} close drift={0.4} focus={{back: lerp(0, 2.2, rk)}}>
      <Svg>
        <g transform={`translate(${bag[0]} ${bag[1]}) scale(1.25)`}>
          <ellipse cx={20} cy={70} rx={150} ry={22} fill="#2A2416" opacity={0.3} />
          <path d="M 60 -6 Q 160 -50 170 20 Q 176 74 100 82 Q 20 90 -40 70 Q -84 50 -80 10 Q -76 -30 -20 -34 Q 20 -36 60 -6 Z" fill="#7A5634" stroke="#16110C" strokeWidth={6} strokeLinejoin="round" />
          <path d="M 70 4 Q 140 -24 152 24 Q 152 60 96 68" stroke="#5E4026" strokeWidth={10} fill="none" opacity={0.6} />
          <path d="M -10 -20 Q 40 -24 80 6" stroke="#9A7650" strokeWidth={6} fill="none" opacity={0.7} />
          <ellipse cx={-62} cy={16} rx={46} ry={56} fill="#3A2614" stroke="#16110C" strokeWidth={5} />
          {[-30, -10, 10, 30].map((y, i) => <path key={i} d={`M -96 ${y} q -10 4 -16 0`} stroke="#5A3E22" strokeWidth={4} fill="none" />)}
          {Array.from({length: count}).map((_, i) => <Stone key={i} x={-64 + (i % 2) * 18 - 8} y={-14 + i * 14} s={1.25} rot={i * 40} />)}
          <path d="M -96 -20 Q -150 -40 -190 -10 Q -220 20 -200 60" stroke="#5A3E22" strokeWidth={7} fill="none" strokeLinecap="round" />
          <path d="M 160 0 Q 240 -40 300 10 Q 340 60 280 110" stroke="#16110C" strokeWidth={16} fill="none" strokeLinecap="round" />
          <path d="M 160 0 Q 240 -40 300 10 Q 340 60 280 110" stroke="#8A6234" strokeWidth={9} fill="none" strokeLinecap="round" />
        </g>
        <g transform="translate(90 1290) rotate(-12)"><Sling p={[200, 40]} stone={false} loose /></g>
        {/* his own forearm from the bottom of frame (POV): a young shepherd's bare forearm */}
        <PovHand arm={{entry: [wrist[0] + 300, 2420], wrist}} side={1} palm="down" s={1.15} skin="#DDA47A" shade="#BE865C" sleeve="#DDA47A" sleeveShade="#BE865C" curl={curl} />
        {t < drops[4] && curl > 0.5 && <Stone x={wrist[0] - 40} y={wrist[1] - 130} s={1.4} />}
        <Label x={540} y={430} text={`${Math.max(1, count)}`} size={190} color="#FFD93B" t={t} at={drops[0]} />
        <Label x={540} y={560} text="SMOOTH STONES" size={54} color="#FFFFFF" t={t} at={T.five} />
        <Stamp text="1 SAMUEL 17:40" t={t} at={T.stones - 0.2} y={650} />
      </Svg>
    </Frame3D>
  );
};

/* ============================== B11 (25.82 → 27.28): over David's shoulder, up at the giant stepping in behind his shield-bearer ============================== */
/** David from behind: the free arm hangs relaxed at his side, the sling hand low by his hip (owner 2026-12-18: no bent-out elbow) */
const DAV_BACK_L: P2 = [-100, -206], DAV_BACK_R: P2 = [106, -214];
/** David from the front: a free arm hangs relaxed by his thigh (owner 2026-12-18: no zigzag elbow, no hand jammed on the hip) */
const DAV_HANG_L: P2 = [-100, -208], DAV_HANG_R: P2 = [104, -212];
const B11_CAM = at3(DAV.X - 1.3, DAV.Z - 0.55, 1.35);
const davBack = (cam: Cam3, t: number): Char3 => hero('davback', DAV.X, DAV.Z, H_DAV, (x, y, s) => (
  <Rig3 look={DAVID} x={x} y={y} scale={s} t={t} seed={71} back holy shadow={false} hands={{l: DAV_BACK_L, r: DAV_BACK_R}} handShape={{l: 'relaxed', r: 'fist'}} elbowsAtSides aim={[0.4, -0.3]}
    acting={[[-1, 'neutral', 0.4]] as Acting} light={SUN} />
), {cam});
/** thumbnail only (not in the video): low over David's shoulder, 24 mm — the whole bronze giant towering over a boy with a sling */
export const ThumbOTS: React.FC<{t: number}> = ({t}) => {
  const G2 = {X: DAV.X + 1.9, Z: DAV.Z + 0.35};     // thumbnail staging: the giant has walked right up to him
  // from ~6 m back on a 50 mm the two are at nearly the same distance, so their TRUE sizes show (2.9 m vs 1.6 m); low (1.0 m)
  const cam = lookCam(at3(DAV.X - 5.6, DAV.Z - 2.3, 1.0), on(G2, H_GOL * 0.5), 50, [0.6, 0.62]);
  const dav = hero('davback', DAV.X, DAV.Z, H_DAV, (x, y, s) => (
    <g>
      <Rig3 look={DAVID} x={x} y={y} scale={s} t={t} seed={71} back holy shadow={false} hands={{l: DAV_BACK_L, r: DAV_BACK_R}} handShape={{l: 'relaxed', r: 'fist'}} elbowsAtSides aim={[0.4, -0.3]}
        acting={[[-1, 'neutral', 0.4]] as Acting} light={SUN} />
      <HangingSling id="thumbots" t={t} t0={t - 3} s={s} stone anchor={() => [x + DAV_BACK_R[0] * s, y + DAV_BACK_R[1] * s] as P2} />
    </g>
  ), {cam});
  return (
    <Frame3D cam={cam} t={t} seed="v3thumb2" grade="trial" particles={null} chars={[dav, goliathChar(cam, t, G2, {turn: 0.2}), ...armyChars(cam, t, {israel: false})]}
      focus={{back: 1.4, chars: (_d, id) => (id === 'davback' ? 3 : id === 'goliath' ? 0 : 1.4)}} />
  );
};
export const B11: React.FC<ShotProps> = ({t}) => {
  // RE-CUT: the rig audit measured David's head in front of 76 % of Goliath's face for the whole shot (the over-the-shoulder
  // camera stood almost in line with the two of them). It stands farther back and farther to the side now: the boy's head and
  // shoulder fill the lower left, the giant and his bearer are whole and clear on the right.
  const cam = GOL_TRUE.gear ? lookCam(at3(DAV.X - 2.1, DAV.Z - 1.25, 1.45), on(GOL_C, eyeM(H_GOL)), 46, [0.64, 0.27]) : lookCam(B11_CAM, on(GOL_C, eyeM(H_GOL)), 35, [0.62, 0.3]);
  // the last strides of his slow heavy walk in, then planted
  // RE-CUT: he is already planted when the shot opens. From this camera he walked almost straight at the lens, and this rig
  // carries a front walker's feet along with the body (the walk check measured the slide); he scoffs with a lift of the chin.
  const stop = GOL_TRUE.gear ? -1 : T.scoffed + 0.55, v = mps(W_GOL, H_GOL);
  const chin = smooth((t - (T.scoffed - 0.08)) / 0.22) * (1 - 0.5 * smooth((t - (T.scoffed + 0.5)) / 0.4));
  const gX = GOL_C.X + (t < stop ? v * (stop - t) : 0);
  const bX = BEAR_C.X + (t < stop - 0.2 ? v * (stop - 0.2 - t) : 0);
  return (
    <Frame3D cam={cam} t={t} seed="v3b11" grade="trial" chars={[davBack(cam, t),
      goliathChar(cam, t, {X: gX, Z: GOL_C.Z}, t < stop ? {hands: walkHands(t, W_GOL, 41, REST_SPEAR, {l: 1, r: 0.3}), rigX: {walking: true, walkSpeed: W_GOL.walkSpeed, life: walkLife(W_GOL)}} : (GOL_TRUE.gear ? {rigX: {pitch: -0.2 * chin}} : {})),
      bearerChar(cam, t, {X: bX, Z: BEAR_C.Z}, {turn: 0.15}), ...armyChars(cam, t, {israel: false})]}
      focus={{back: 1.6, chars: (_d, id) => (id === 'davback' ? 5 : id === 'goliath' || id === 'bearer' ? 0 : 1.6)}} />
  );
};

/* ============================== B12 (27.28 → 30.32): "Am I a dog…?" — closer and lower on the sneer; the spear jabs on "sticks" ============================== */
export const B12: React.FC<ShotProps> = ({t}) => {
  const k = filmEase((t - (T.dog - 0.1)) / (T.but1 - T.dog));
  const cam = frameFig(GOL_C, H_GOL, -40, 1.5, 50, lerp(1700, 1850, k), lerp(300, 280, k), 0.58);
  // the jab: the spear hand draws back, then drives forward toward David on "sticks" and recovers
  const j = T.sticks - 0.05;
  const back = smooth((t - (j - 0.4)) / 0.3) * (1 - smooth((t - j) / 0.06));
  const thrust = t > j ? Math.exp(-(t - j) * 3.2) * Math.sin(Math.min(Math.PI / 2, (t - j) * 14)) : 0;
  // he faces screen-left (flip): +x in the rig moves the shaft AWAY from his face, toward David — never across the face
  const hand: P2 = [150 - 12 * back + 80 * thrust, -330 + 10 * back - 30 * thrust];
  const q = smooth((t - 27.47) / 0.2);   // the card arrives as the "scoffed:" caption clears (27.12 + 0.35 hold), on "Am"
  return (
    <Frame3D cam={cam} t={t} seed="v3b12" grade="trial" chars={[goliathChar(cam, t, GOL_C, {hands: {l: REST_SPEAR.l, r: hand}, turn: 0.35}), ...armyChars(cam, t, {israel: false})]}
      focus={{back: 2.2, chars: (_d, id) => (id === 'goliath' ? 0 : 2.2)}}>
      {q > 0.01 && (
        <div style={{position: 'absolute', ...(GOL_TRUE.gear ? {left: 90, width: 780} : {left: 80, width: 920}) /* hook 8: ends at x 870, clear of the button column */, top: 1130, opacity: q, transform: `translateY(${(1 - q) * 30}px)`, textAlign: 'center'}}>
          <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 70, lineHeight: '84px', color: '#FFFFFF', textShadow: '0 5px 0 #16110C, 4px 0 0 #16110C, -4px 0 0 #16110C, 0 -4px 0 #16110C, 0 8px 14px rgba(0,0,0,0.5)'}}>
            “AM I A <span style={{color: '#FFD93B'}}>DOG</span>, THAT YOU COME AT ME WITH <span style={{color: '#FFD93B'}}>STICKS</span>?”</div>
          <div style={{marginTop: 12, fontFamily: SERIF, fontStyle: 'italic', fontSize: 40, color: '#FFE9B0', textShadow: '0 3px 6px #000'}}>Goliath · 1 Samuel 17:43</div>
        </div>)}
    </Frame3D>
  );
};

/* ============================== B13a/B13b (30.32 → 32.40): "But a sling is no stick." — the whirl, then an arc round David ============================== */
const whirl = (t: number, w0: number) => {
  const spin = Math.max(0, t - w0);
  const turns = spin * Math.min(2.4, 0.9 + spin * 1.6);
  const th = Math.PI / 2 + turns * 2 * Math.PI;
  const R = 215, FX = 0.3;
  return {th, R, FX, hand: [205 + Math.cos(th) * 12 * FX, -430 + Math.sin(th) * 12] as P2, pouch: [Math.cos(th) * R * FX, Math.sin(th) * R] as P2, near: 1 + 0.14 * Math.cos(th), blur: clamp(spin * 1.5)};
};
/** David whirling the sling: the loop is edge-on BESIDE him (never across his face) */
const DavidSlinger: React.FC<{x: number; y: number; s: number; t: number; w0: number}> = ({x, y, s, t, w0}) => {
  const W = whirl(t, w0);
  const hw: P2 = [x + W.hand[0] * s, y + W.hand[1] * s];
  return (
    <g>
      <ellipse cx={hw[0]} cy={hw[1]} rx={W.R * W.FX * s} ry={W.R * s} fill="none" stroke="#FFFFFF" strokeWidth={8} opacity={0.2 * W.blur} />
      <Rig3 look={DAVID} x={x} y={y} scale={s} t={t} seed={71} holy pose="armsUp" hands={{l: DAV_HANG_L, r: W.hand}} handShape={{r: 'fist', l: 'relaxed'}} fl={DAV_LIFE} hemAt={x} light={SUN} formLight bounce="#D8C49A" />
      <g transform={`translate(${hw[0]} ${hw[1]}) scale(${s})`}>
        <SlingCords th={W.th} R={W.R} FX={W.FX} w={1.25 * W.near} blur={W.blur} />
        <path d={`M ${Math.cos(W.th - 1.1) * W.R * W.FX} ${Math.sin(W.th - 1.1) * W.R} A ${W.R * W.FX} ${W.R} 0 0 1 ${W.pouch[0]} ${W.pouch[1]}`} fill="none" stroke="#FFFFFF" strokeWidth={20} opacity={0.42 * W.blur} strokeLinecap="round" />
      </g>
    </g>
  );
};
/** a REAL sling in a whirl (review 2026-12-18: the old one read as a Y-shaped slingshot): two thin braided cords that start
 *  together IN the fist and run almost side by side (≈ 55 cm) to a small woven pouch cradling the stone; a soft motion fan behind
 *  the cords while it spins. Drawn in the hand's frame (0,0 = the fist). */
const SlingCords: React.FC<{th: number; R: number; FX: number; w: number; blur: number; stone?: boolean}> = ({th, R, FX, w, blur, stone = true}) => {
  const P = (a: number): P2 => [Math.cos(a) * R * FX, Math.sin(a) * R];
  const p = P(th), L = Math.hypot(p[0], p[1]) || 1, u: P2 = [p[0] / L, p[1] / L], n: P2 = [-u[1], u[0]];
  const half = 11 * w;                                     // the pouch ends ≈ 5 cm apart → a very narrow V
  const A: P2 = [p[0] + n[0] * half, p[1] + n[1] * half], B: P2 = [p[0] - n[0] * half, p[1] - n[1] * half];
  const trail = Array.from({length: 7}).map((_, j) => P(th - (j / 6) * 0.9 * blur));
  const cord = (q: P2, c: string) => (<g>
    <path d={`M 0 0 L ${q[0]} ${q[1]}`} stroke="#16110C" strokeWidth={6 * w} strokeLinecap="round" />
    <path d={`M 0 0 L ${q[0]} ${q[1]}`} stroke={c} strokeWidth={3 * w} strokeLinecap="round" />
  </g>);
  return (
    <g>
      {blur > 0.05 && <path d={`M 0 0 ${trail.map((q) => `L ${q[0]} ${q[1]}`).join(' ')} Z`} fill="#F2E6CC" opacity={0.22 * blur} />}
      {cord(A, '#7A5A36')}
      {cord(B, '#6A4A2A')}
      <g transform={`translate(${p[0] + u[0] * 6 * w} ${p[1] + u[1] * 6 * w}) rotate(${(Math.atan2(u[1], u[0]) * 180) / Math.PI})`}>
        {stone && <ellipse cx={4 * w} cy={0} rx={12 * w} ry={10 * w} fill="#A49C8C" stroke="#16110C" strokeWidth={3 * w} />}
        <path d={`M ${-6 * w} ${-half - 2 * w} Q ${16 * w} ${-half * 1.2} ${18 * w} 0 Q ${16 * w} ${half * 1.2} ${-6 * w} ${half + 2 * w} Q ${4 * w} 0 ${-6 * w} ${-half - 2 * w} Z`}
          fill="#8A6A42" stroke="#16110C" strokeWidth={3 * w} strokeLinejoin="round" />
        <path d={`M ${2 * w} ${-half * 0.7} L ${10 * w} ${half * 0.7} M ${10 * w} ${-half * 0.7} L ${2 * w} ${half * 0.7}`} stroke="#5E4426" strokeWidth={1.6 * w} />
      </g>
    </g>
  );
};
const W0 = T.but1 - 0.1;
export const B13a: React.FC<ShotProps> = ({t}) => {
  // tight on the sling hand from just below his shoulder: the pouch whips round past the lens
  const cam = frameFig(DAV, H_DAV, 28, 1.25, 50, 1800, -50, 0.28);
  const dav = hero('david', DAV.X, DAV.Z, H_DAV, (x, y, s) => <DavidSlinger x={x} y={y} s={s} t={t} w0={W0} />, {cam});
  return <Frame3D cam={cam} t={t} seed="v3b13a" grade="revelation" close particles={null} chars={[dav, ...armyChars(cam, t)]} focus={{back: 3.5, chars: (_d, id) => (id === 'david' ? 0 : 3.5)}} />;
};
export const B13b: React.FC<ShotProps> = ({t}) => {
  const S = on(DAV, eyeM(H_DAV));
  const k = sineEase((t - 31.4) / (T.best - 31.4));
  const cam = lookCam(bodyAt(S, lerp(30, 20, k), distFor(2.6, 50), 1.35), S, 50, [0.42, 0.3]);
  const dav = hero('david', DAV.X, DAV.Z, H_DAV, (x, y, s) => <DavidSlinger x={x} y={y} s={s} t={t} w0={W0} />, {cam});
  return (
    <Frame3D cam={cam} t={t} seed="v3b13b" grade="revelation" chars={[dav, ...armyChars(cam, t)]} focus={{back: 2, chars: (_d, id) => (id === 'david' ? 0 : 2)}}>
      <Svg>
        {/* hook 8: two lines on his tunic at the same size, clear of the sling and of YouTube's button column */}
        {GOL_TRUE.gear
          ? <><Label x={454} y={985} text="A WEAPON" size={86} color="#FFD93B" t={t} at={T.nostick - 0.05} /><Label x={454} y={1080} text="OF WAR" size={86} color="#FFD93B" t={t} at={T.nostick + 0.12} /></>
          : <Label x={540} y={1060} text="A WEAPON OF WAR" size={86} color="#FFD93B" t={t} at={T.nostick - 0.05} />}
      </Svg>
    </Frame3D>
  );
};

/* ============================== B14 (32.40 → 34.45): Judges 20:16 — read it ============================== */
const VERSE_J: [string, boolean?][] = [['Every'], ['one'], ['could'], ['sling'], ['a'], ['stone'], ['at', true], ['a', true], ['hair', true], ['and', true], ['not', true], ['miss.', true]];
export const B15_AT = 34.15;   // the cut card → hair (moved earlier so the hair is seen whole before the stone reaches it on "hair")
export const B14: React.FC<ShotProps> = ({t}) => {
  // the card over a SHARP slice of the valley (review 2026-12-18: not an empty blur): Israel's slope → the brook → the Philistine ridge,
  // with a slow drift so the frame is never dead while the verse is read
  const dk = sineEase((t - (T.best - 0.1)) / (B15_AT - T.best + 0.1));
  const cam = lookCam(at3(-5.2 + 0.3 * dk, 1.5 + 0.8 * dk, 3.2), at3(-4.6, 30, 0.2), lerp(28, 30, dk), [0.5, 0.56]);   // down the valley: the brook runs away between the two camps
  const page = smooth((t - (T.best - 0.1)) / 0.3);
  const hi = smooth((t - (33.54 - 0.1)) / 0.4);   // the key words light up on "slingers" (the card leaves before "hair")
  return (
    <Frame3D cam={cam} t={t} chars={armyChars(cam, t)} seed="v3b14" focus={{back: 0.6, chars: () => 0.6}} particles={null}>
      <div style={{position: 'absolute', left: 90, top: 300, width: 900, transform: `translateY(${(1 - page) * 60}px) rotate(-1deg)`, opacity: page,
        background: 'linear-gradient(170deg, #F1E3BE 0%, #E2CC9A 100%)', borderRadius: 14, border: '3px solid #8A6E48', boxShadow: '0 22px 40px rgba(0,0,0,0.55)', padding: '30px 50px 36px'}}>
        <div style={{textAlign: 'center', fontFamily: SERIF, fontWeight: 700, fontSize: 50, letterSpacing: 6, color: '#7A2A1E'}}>JUDGES 20:16</div>
        <div style={{textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontSize: 26, color: '#8A6E48', marginBottom: 14}}>Israel's slingers</div>
        <div style={{fontFamily: SERIF, fontSize: 64, lineHeight: '82px', color: '#33251A', textAlign: 'center'}}>
          {VERSE_J.map(([w, key], i) => (
            <React.Fragment key={i}>
              <span style={key ? {fontWeight: 700, color: hi > 0.3 ? '#9A2A1A' : '#33251A', backgroundImage: 'linear-gradient(#F2C84A, #F2C84A)', backgroundRepeat: 'no-repeat',
                backgroundSize: `${hi * 100}% 40%`, backgroundPosition: '0 85%'} : undefined}>{w}</span>{' '}
            </React.Fragment>
          ))}
        </div>
      </div>
    </Frame3D>
  );
};

/* ============================== B15 (34.15 → 36.34): ONE HAIR — a crisp insert. A single dark hair hangs from a terebinth twig in the
   sun; a sling stone flies in nose-first on a true gravity arc and cuts it on "hair"; the top end swings on the twig, the bottom
   piece flutters down. The valley behind is softly out of focus; the twig, hair and stone are sharp. ============================== */
const HAIR_X = 560, HAIR_TOP = 520, HAIR_CUT = 805, HAIR_BOT = 1010;     // y 27 % → 53 %
const ST0 = {x: -120, y: 905}, ST_T0 = B15_AT, ST_HIT = T.hair, ST_G = 1800;  // px, s, px/s²
const ST_VX = (HAIR_X - ST0.x) / (ST_HIT - ST_T0);
const ST_VY = (HAIR_CUT - ST0.y - 0.5 * ST_G * (ST_HIT - ST_T0) ** 2) / (ST_HIT - ST_T0);
const stoneAt = (tt: number) => { const u = tt - ST_T0; return {x: ST0.x + ST_VX * u, y: ST0.y + ST_VY * u + 0.5 * ST_G * u * u, a: Math.atan2(ST_VY + ST_G * u, ST_VX) * 180 / Math.PI}; };
export const B15: React.FC<ShotProps> = ({t}) => {
  const dk = sineEase((t - B15_AT) / (T.all - 0.1 - B15_AT));
  const cam = lookCam(at3(-15 + 0.35 * dk, 14, 2.3), at3(0, 34, 1), lerp(100, 106, dk), [0.5, 0.5]);
  const cut = t >= ST_HIT, u = Math.max(0, t - ST_HIT);
  // before the cut: the hair stirs in the breeze (bottom end leads, a few px)
  const idle = Math.sin(t * 2.3) * 5 + Math.sin(t * 3.7 + 1) * 2;
  // the top piece: a damped swing pushed right by the stone (light, so it swings wide and settles fast)
  const swTop = cut ? 0.42 * Math.exp(-u * 1.7) * Math.sin(u * 8.5) : 0;
  const L1 = HAIR_CUT - HAIR_TOP;
  const topEnd: P2 = cut ? [HAIR_X + Math.sin(swTop) * L1, HAIR_TOP + Math.cos(swTop) * L1] : [HAIR_X + idle * 0.6, HAIR_CUT];
  // the bottom piece: carried right by the stone's wake, falling with heavy air drag (a hair drifts, it never drops like a stone)
  const vT = 260, k = 3.2;                       // terminal speed px/s, drag rate
  const fx = cut ? (220 / k) * (1 - Math.exp(-k * u)) : 0;
  const fy = cut ? vT * u - (vT / k) * (1 - Math.exp(-k * u)) : 0;
  const L2 = HAIR_BOT - HAIR_CUT, sw2 = cut ? 0.5 * Math.exp(-u * 1.2) * Math.sin(u * 6.5 + 0.4) + 0.25 * (1 - Math.exp(-u * 2)) : 0;
  const b0: P2 = cut ? [HAIR_X + fx, HAIR_CUT + fy] : topEnd;
  const b1: P2 = cut ? [b0[0] + Math.sin(sw2) * L2, b0[1] + Math.cos(sw2) * L2] : [HAIR_X + idle, HAIR_BOT];
  const hairPath = (a: P2, b: P2, bend: number) => `M ${a[0]} ${a[1]} Q ${(a[0] + b[0]) / 2 + bend} ${(a[1] + b[1]) / 2} ${b[0]} ${b[1]}`;
  const flying = t >= ST_T0 && t < ST_HIT + 0.42;
  const st = stoneAt(t);
  const trail = flying ? Array.from({length: 7}, (_, i) => stoneAt(t - i * 0.012)) : [];
  const glint = cut ? Math.exp(-u * 14) : 0;
  return (
    <Frame3D cam={cam} t={t} chars={armyChars(cam, t)} seed="v3b15" focus={{back: 6, chars: () => 6}} particles={null} close>
      <Svg>
        {/* sunlight caught behind the hair (out-of-focus bright field): the eye lands on the hair first */}
        <defs><radialGradient id="v3b15sun"><stop offset="0" stopColor="#FFF1C4" stopOpacity={0.75} /><stop offset="0.55" stopColor="#FFE3A0" stopOpacity={0.3} /><stop offset="1" stopColor="#FFE3A0" stopOpacity={0} /></radialGradient></defs>
        <ellipse cx={HAIR_X} cy={770} rx={330} ry={380} fill="url(#v3b15sun)" />
        {/* the twig: a real terebinth branch with bark, a side shoot and leaflets on stalks — sharp, large, across the top of the frame */}
        <g>
          <path d="M -40 470 Q 300 430 520 505 Q 640 540 800 500 Q 940 470 1120 420" stroke="#16110C" strokeWidth={46} fill="none" strokeLinecap="round" />
          <path d="M -40 470 Q 300 430 520 505 Q 640 540 800 500 Q 940 470 1120 420" stroke="#6E5238" strokeWidth={34} fill="none" strokeLinecap="round" />
          <path d="M -40 460 Q 300 420 520 495 Q 640 530 800 490 Q 940 460 1120 410" stroke="#A3825C" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.8} />
          {[[120, 452, 34], [260, 445, 28], [410, 476, 30], [700, 516, 26], [880, 478, 30], [1000, 452, 24]].map(([x, y, w], i) => (
            <path key={i} d={`M ${x} ${y - 6} q ${w * 0.4} 5 ${w} 2`} stroke="#3E2C1C" strokeWidth={3.5} fill="none" strokeLinecap="round" />
          ))}
          {[[180, 450, -25], [330, 452, 18], [60, 462, -38], [700, 512, 22], [430, 478, -14]].map(([x, y, r], i) => (
            <g key={i} transform={`translate(${x} ${y}) rotate(${r + WIND.speed(t, x) * 3})`}>
              <path d="M 0 0 L 0 -16" stroke="#4A3A24" strokeWidth={5} />
              <path d="M 0 -14 Q 30 -48 0 -96 Q -30 -48 0 -14 Z" fill="#5E7E3C" stroke="#16110C" strokeWidth={5} />
              <path d="M 0 -20 L 0 -86" stroke="#3E5A26" strokeWidth={2.5} />
            </g>
          ))}
          {/* where the hair is caught: a small knot round the twig */}
          <ellipse cx={HAIR_X} cy={HAIR_TOP - 4} rx={9} ry={6} fill="#2A1C10" />
        </g>
        {/* the hair: dark, with a thin sunlit edge (so it reads against the bright field) */}
        <path d={hairPath([HAIR_X, HAIR_TOP], topEnd, cut ? -swTop * 40 : idle * 0.5)} stroke="#21160C" strokeWidth={9} fill="none" strokeLinecap="round" />
        <path d={hairPath([HAIR_X - 1.5, HAIR_TOP], [topEnd[0] - 1.5, topEnd[1]], cut ? -swTop * 40 : idle * 0.5)} stroke="#FFE2A0" strokeWidth={1.8} fill="none" strokeLinecap="round" opacity={0.75} />
        {cut && <path d={hairPath(b0, b1, -sw2 * 50 + 12)} stroke="#21160C" strokeWidth={9} fill="none" strokeLinecap="round" />}
        {cut && <path d={hairPath([b0[0] - 1.5, b0[1]], [b1[0] - 1.5, b1[1]], -sw2 * 50 + 12)} stroke="#FFE2A0" strokeWidth={1.8} fill="none" strokeLinecap="round" opacity={0.75} />}
        {!cut && <path d={hairPath(topEnd, b1, idle * 0.6)} stroke="#21160C" strokeWidth={9} fill="none" strokeLinecap="round" />}
        {!cut && <path d={hairPath([topEnd[0] - 1.5, topEnd[1]], [b1[0] - 1.5, b1[1]], idle * 0.6)} stroke="#FFE2A0" strokeWidth={1.8} fill="none" strokeLinecap="round" opacity={0.75} />}
        {/* the cut: a tiny glint at the point of contact (2–3 frames) */}
        {glint > 0.02 && <g opacity={glint}><circle cx={HAIR_X} cy={HAIR_CUT} r={26} fill="#FFF4C8" style={{filter: 'blur(6px)'}} />
          <path d={`M ${HAIR_X - 30} ${HAIR_CUT} L ${HAIR_X + 30} ${HAIR_CUT} M ${HAIR_X} ${HAIR_CUT - 22} L ${HAIR_X} ${HAIR_CUT + 22}`} stroke="#FFFFFF" strokeWidth={4} /></g>}
        {/* the stone: an oval sling stone, long axis along its path (nose-first), with a sub-frame streak behind it */}
        {flying && <g>
          <path d={`M ${trail.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L ')}`} stroke="#FFFFFF" strokeWidth={22} opacity={0.3} fill="none" strokeLinecap="round" />
          <g transform={`translate(${st.x} ${st.y}) rotate(${st.a})`}>
            <ellipse rx={34} ry={23} fill="#A49C8C" stroke="#16110C" strokeWidth={5} />
            <ellipse cx={5} cy={6} rx={22} ry={12} fill="#8E8676" opacity={0.8} />
            <ellipse cx={-6} cy={-8} rx={13} ry={6} fill="#EEE8DA" />
          </g>
        </g>}
        <Label x={300} y={690} text="1 HAIR" size={84} color="#FFFFFF" t={t} at={T.hair - 0.05} />
        {/* the near terebinth, out of focus, framing the bottom corners (depth + darks; nothing important sits there) */}
        <g style={{filter: 'blur(9px)'}}>
          <path d="M -60 1980 Q 120 1700 330 1610" stroke="#2A2014" strokeWidth={40} fill="none" />
          <path d="M 1140 1900 Q 980 1760 820 1730" stroke="#2A2014" strokeWidth={34} fill="none" />
          {[[60, 1820, -30], [170, 1700, 10], [290, 1640, 40], [20, 1650, -60], [230, 1800, -10], [1010, 1800, 20], [900, 1745, -20], [1060, 1690, 50], [840, 1820, 0]].map(([x, y, r], i) => (
            <path key={i} transform={`translate(${x} ${y}) rotate(${r + WIND.speed(t, x) * 4}) scale(2.2)`} d="M 0 0 Q 32 -50 0 -104 Q -32 -50 0 0 Z" fill={i % 3 ? '#2F5A1C' : '#3E6E24'} />
          ))}
        </g>
      </Svg>
    </Frame3D>
  );
};

/* ============================== B16a (36.02 → 38.35): all that bronze — a gold scan runs DOWN the armour from the helmet ============================== */
export const B16a: React.FC<ShotProps> = ({t}) => {
  const k = sineEase((t - (T.all - 0.1)) / (T.bare - T.all));
  const cam = lookCam(bodyAt(on(GOL_C, 1.6), -26, distFor(4.6, 35), 1.5), on(GOL_C, lerp(2.2, 1.5, k)), 35, [0.56, 0.42]);
  const scan = clamp((t - (T.all - 0.05)) / 1.6);
  return (
    <Frame3D cam={cam} t={t} seed="v3b16a" grade="trial" chars={[goliathChar(cam, t, GOL_C, {extra: (x, y, s) => {
      const top = y - 720 * s, bot = y - 40 * s, sy = lerp(top, bot, scan);
      return (
        // a THIN bright line sweeping down the bronze (no filled panel — owner: no boxes); the ends fade so it never reads as a frame edge
        <g opacity={Math.sin(Math.PI * scan)}>
          <defs><linearGradient id="v3b16scan" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#FFE680" stopOpacity={0} /><stop offset="0.25" stopColor="#FFE680" stopOpacity={1} />
            <stop offset="0.75" stopColor="#FFE680" stopOpacity={1} /><stop offset="1" stopColor="#FFE680" stopOpacity={0} /></linearGradient></defs>
          {scan > 0 && scan < 1 && <rect x={x - 260 * s} y={sy - 6} width={520 * s} height={12} fill="url(#v3b16scan)" opacity={0.35} style={{filter: 'blur(4px)'}} />}
          {scan > 0 && scan < 1 && <rect x={x - 260 * s} y={sy - 1.5} width={520 * s} height={3} fill="url(#v3b16scan)" />}
        </g>
      );
    }}), bearerChar(cam, t, BEAR_C, {turn: 0.2}), ...armyChars(cam, t, {israel: false})]}>
      <Svg><Label x={540} y={1060} text="ALL BRONZE…" size={88} color="#FFFFFF" t={t} at={T.all + 0.1} /></Svg>
    </Frame3D>
  );
};

/* ============================== B16b (38.35 → 40.02): "bare: his forehead." — push into the one bare spot; the rest goes dim ============================== */
export const B16b: React.FC<ShotProps> = ({t}) => {
  const k = filmEase((t - 38.35) / (T.forehead - 38.35));
  const cam = frameFig(GOL_C, H_GOL, -58, 0.95, 85, lerp(1700, 2000, k), lerp(280, 190, k), 0.55);
  const G = figAt(cam, GOL_C.X, GOL_C.Z, H_GOL);
  const fh: P2 = [G.x - 8 * G.s, G.y + FORE_U * G.s];
  const ring = smooth((t - (T.bare - 0.1)) / 0.25), dim = smooth((t - (T.bare - 0.05)) / 0.3) * 0.5;
  const rx = 72 * G.s, ry = 22 * G.s;
  return (
    <Frame3D cam={cam} t={t} chars={[goliathChar(cam, t, GOL_C)]} seed="v3b16b" grade="trial" particles={null} focus={{back: 3.5}}>
      <Svg>
        {dim > 0 && (
          <g>
            <defs><mask id="v3b16m"><rect x={0} y={0} width={1080} height={1920} fill="#fff" /><ellipse cx={fh[0]} cy={fh[1]} rx={rx} ry={ry} fill="#000" /></mask></defs>
            <rect x={0} y={0} width={1080} height={1920} fill="#05080C" opacity={dim} mask="url(#v3b16m)" />
          </g>
        )}
        {ring > 0.01 && <ellipse cx={fh[0]} cy={fh[1]} rx={rx * (1.5 + 0.3 * (1 - ring))} ry={ry * (1.7 + 0.3 * (1 - ring))} fill="none" stroke="#FF4D4D" strokeWidth={9} opacity={ring} />}
        <Label x={GOL_TRUE.gear ? 480 : 540} y={1080} text="EXCEPT HERE" size={GOL_TRUE.gear ? 98 : 104} color="#FFD93B" t={t} at={T.bare} />
      </Svg>
    </Frame3D>
  );
};

/* ---- the knock-out (v2 model, kept): the head snaps back ~3 frames, the legs give at once (near free fall onto the knees, ≈ 0.3 s),
   limp on his knees the trunk tips forward under gravity alone (ImpactKit.topple) and lands on "fell"; the arms never catch him */
const KO_IMP = T.sankW - 0.06, KO_SNAP = 0.1, KO_DROP = 0.3, KO_KNEES = KO_IMP + KO_SNAP + KO_DROP, KO_FACE = T.fell + 0.05;
const KO_TRUNK_PX = 560, KO_PPM = 400 * 0.8 * 1.12;
const KO_THETA0 = (() => { let lo = 0.2, hi = 30; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (toppleDuration(KO_TRUNK_PX, {pxPerM: KO_PPM, theta0: m, landDeg: 86}) > KO_FACE - KO_KNEES) lo = m; else hi = m; } return (lo + hi) / 2; })();
const koState = (t: number) => {
  const u = clamp((t - KO_IMP - KO_SNAP) / KO_DROP);
  const tip = t < KO_KNEES ? KO_THETA0 * u * u : topple(t, {t0: KO_KNEES, lengthPx: KO_TRUNK_PX, pxPerM: KO_PPM, theta0: KO_THETA0, landDeg: 86, e: 0.08}).angle;
  return {drop: u * u, tip, snap: t > KO_IMP ? Math.sin(clamp((t - KO_IMP) / KO_SNAP) * Math.PI / 2) * (1 - clamp((t - KO_IMP - KO_SNAP) / 0.25)) : 0};
};

/* ============================== B17 (40.02 → 41.61): the stone sinks in — the ONE shake of the video, on him only ============================== */
/** `thumb` (thumbnail only; the video never passes it): frame the head lower, under the words, and ring the bare strip */
export const B17: React.FC<ShotProps & {thumb?: {crownY: number; figPx: number; alarm?: boolean; stoneDx?: number}}> = ({t, thumb}) => {
  const ko = koState(t);
  const follow = smooth((t - KO_IMP - 0.25) / 0.6);              // the operator tilts after him a beat late
  // RE-CUT (the double check, 2026-12-21): the caption "SANK IN" lay across his nose and cheek (the rig audit: 29 % of the
  // face). He is framed a little smaller and higher, so his chin ends above the caption band when the stone lands, and the
  // camera lets him sink less far down the frame.
  let cam = thumb ? frameFig(GOL_C, H_GOL, -24, 2.2, 65, thumb.figPx, thumb.crownY, 0.56)
    : GOL_TRUE.gear ? frameFig(GOL_C, H_GOL, -24, 2.2, 65, 1540, lerp(140, 300, follow), 0.58) : frameFig(GOL_C, H_GOL, -24, 2.2, 65, 1700, lerp(260, 640, follow), 0.58);
  cam = shake(cam, t, KO_IMP, 4, 5);
  const G = figAt(cam, GOL_C.X, GOL_C.Z, H_GOL);
  const fh: P2 = [G.x - 8 * G.s, G.y + FORE_U * G.s];
  const t0 = KO_IMP - 0.3, u = clamp((t - t0) / 0.3);
  const after = t - KO_IMP;
  const p: P2 = [lerp(-120, fh[0] - 10, easeIn(u)), lerp(fh[1] + 30, fh[1], u) - Math.sin(u * Math.PI) * 20];
  const recoil = ko.snap * 18, sinkPx = ko.drop * 0.45 * 700 * G.s / H_GOL;
  return (
    <Frame3D cam={cam} t={t} seed="v3b17" grade="trial" particles={null} focus={{back: 2.5}} chars={[goliathChar(cam, t, GOL_C, {turn: 0.35,
      hands: {l: [-112, -250 + 30 * ko.drop], r: [128, -330 + 60 * ko.drop]},
      wrap: (n, x, y, s) => <g transform={`translate(${recoil * 0.5 * s} ${-recoil * 0.3 * s + sinkPx}) rotate(${recoil * 0.25 - ko.tip * 0.6} ${x} ${y})`}>{n}</g>,
      ...(after > 0 ? {noFace: true, rigX: {aim: [-0.25, 0.3] as P2, acting: [[-1, 'prayerful', 1]] as Acting, blinks: false, breathe: false}}
        : thumb?.alarm ? {noFace: true, rigX: {look: {...GOLIATH, face: {...GOLIATH.face!, lids: 0, eyeScale: 0.98}}, aim: [-0.75, -0.05] as P2, acting: [[-1, 'shock', 0.8]] as Acting, blinks: false, sweat: 0} as RigX} : {})})]}>
      <Svg>
        {thumb && <ellipse cx={fh[0]} cy={fh[1]} rx={78 * G.s} ry={26 * G.s} fill="none" stroke="#E0302A" strokeWidth={10} />}
        {thumb && (() => { const dx = thumb.stoneDx ?? 325; return <g><path d={`M ${fh[0] - dx - 25} ${fh[1] + 22} L ${fh[0] - dx - 375} ${fh[1] + 66}`} stroke="#FFFFFF" strokeWidth={34} strokeLinecap="round" opacity={0.45} />
          <path d={`M ${fh[0] - dx - 25} ${fh[1] + 22} L ${fh[0] - dx - 215} ${fh[1] + 46}`} stroke="#FFFFFF" strokeWidth={14} strokeLinecap="round" opacity={0.85} />
          <Stone x={fh[0] - dx} y={fh[1] + 20} s={3.6} rot={-8} /></g>; })()}
        {!thumb && after < 0 && t > t0 && <g><path d={`M ${p[0]} ${p[1]} L ${p[0] - 150} ${p[1] + 14}`} stroke="#FFFFFF" strokeWidth={14} strokeLinecap="round" opacity={0.5} /><Stone x={p[0]} y={p[1]} s={1.6} rot={t * 900} /></g>}
      </Svg>
      {after >= 0 && after < 0.067 && <AbsoluteFill style={{background: '#FFFFFF', opacity: 0.5}} />}
    </Frame3D>
  );
};

/* ============================== B18 (41.61 → 43.62): THE FLIP — from above and far: he falls on his face toward David; dust; the helmet rolls ============================== */
export const B18: React.FC<ShotProps> = ({t}) => {
  const G0 = at3(GOL_C.X, GOL_C.Z);
  const k = sineEase((t - 41.61) / 2.0);
  // high and far from the near side (Israel still screen-LEFT): the giant goes down in the foreground right,
  // the boy stands small but upright at the left — the scale flips in one picture (camera_card_v3 "the flip")
  void G0;
  // tightened (review 2026-12-18: at phone size the fallen giant was tiny): a medium-high camera 7 m from the giant, craning DOWN a little
  // as he falls, so the body on the ground reads in one second; David stays small and upright at frame left (13 m away) — the flip
  const cam = lookCam(at3(9 - 0.3 * k, 9, 5.0 - 0.6 * k), at3(1.0, 15.8, 0.6), 28, [0.45, 0.42]);
  const ko = koState(t);
  const after = t - KO_FACE;
  const roll = after > 0 ? 1 - Math.exp(-after * 3) : 0;
  const gol: Char3 = hero('goliath', GOL_C.X, GOL_C.Z, H_GOL, (x, y, s) => {
    const headX = x - 640 * s;
    return (
      <g>
        <Rig3 look={golLook({...GOLIATH, helm: after > 0 ? undefined : 'bronze'} as Look)} x={x} y={y} scale={s} t={t} seed={41} flip shadow={false} back={after > -0.02}
          pose="kneel" kneelLegs kneelTip={-ko.tip} actionAt={KO_IMP + KO_SNAP} hands={{l: [-92, -222], r: [92, -222]}} aim={[-0.3, 0.4]}
          acting={[[-1, 'prayerful', 1]] as Acting} light={SUN} blinks={false} breathe={false} />
        {(() => {
          const t0s = KO_IMP + 0.05, kk = clamp((t - t0s) / 0.75), a2 = -90 * kk * kk;
          return <g transform={`translate(${x + 120 * s} ${y + (6 + 105 * kk) * s}) scale(${s}) rotate(${a2 + 8 * Math.exp(-Math.max(0, t - t0s - 0.75) * 8) * Math.sin(Math.max(0, t - t0s - 0.75) * 25)})`}>
            <rect x={-11} y={-640} width={22} height={640} rx={8} fill="#7A5634" stroke="#16110C" strokeWidth={5} />
            <path d="M 0 -800 Q 30 -720 12 -650 L -12 -650 Q -30 -720 0 -800 Z" fill="#5E6266" stroke="#16110C" strokeWidth={5} />
          </g>;
        })()}
        {after > 0 && <ellipse cx={x - 300 * s} cy={y + 8 * s} rx={380 * s} ry={30 * s} fill="#2A2416" opacity={0.25} />}
        {/* the dust: kicked out LOW and wide along the ground from the whole body (review: 16 puffs on the head stacked into one
            solid grey ball that hid his head) — flat puffs, rolling outward, thin enough that the body always reads through */}
        {after > -0.1 && Array.from({length: 18}).map((_, i) => {
          const v = Math.max(0, after + 0.1), kk = 1 - Math.exp(-v * 3.2);
          const along = (h01(i, 1) - 0.5) * 2;                              // -1 head … +1 feet
          const bx = headX + 60 * s + (along + 1) * 0.5 * 560 * s, dir = Math.sign(along || 1);
          const cx = bx + dir * (40 + 160 * h01(i, 3)) * s * kk, cy = y + (h01(i, 4) - 0.6) * 40 * s - h01(i, 5) * 55 * s * kk;
          const r = (34 + h01(i, 2) * 34) * (0.7 + 1.2 * kk) * s;
          const op = (0.3 * (1 - smooth((v - 0.35) / 1.1)) + 0.12 * Math.exp(-v * 6)) * (0.7 + 0.3 * h01(i, 6));
          return <ellipse key={i} cx={cx} cy={cy} rx={r * 1.5} ry={r * 0.55} fill="#D8C79F" opacity={op} style={{filter: 'blur(5px)'}} />;
        })}
        {after > 0 && <HelmetProp x={headX - 40 * s - 230 * s * roll} y={y} s={0.62 * s} rot={-90 + roll * 260} />}
      </g>
    );
  }, {cam, noShadow: true});
  const dav = hero('david', DAV.X, DAV.Z, H_DAV, (x, y, s) => (
    <g>
      <Rig3 look={DAVID} x={x} y={y} scale={s} t={t} seed={71} holy hands={{l: DAV_HANG_L, r: [125, -390]}} handShape={{r: 'fist', l: 'relaxed'}} elbowsAtSides
        fl={DAV_LIFE} hemAt={x} light={SUN} formLight bounce="#E0C08A" turn={0.35} turnMode="threeQuarter" />
      <HangingSling id="v3s18" t={t} t0={T.giant - 0.1} s={s} anchor={() => [x + 128 * s, y - 384 * s] as P2} />
    </g>
  ), {cam});
  return <Frame3D cam={cam} t={t} seed="v3b18" grade="trial" chars={[gol, dav, bearerChar(cam, t, {X: BEAR_C.X + 3.2, Z: BEAR_C.Z + 2.6}, {turn: 0.2}), ...armyChars(cam, t)]} />;
};

/* ---- B18x (re-cut, owner 2026-12-21: "anything else you would edit, enhance or change about goliath's fall then go ahead"):
   the same fall, NEARER and HEAVIER. The published picture was a high wide shot: the giant was the size of a thumb, he tipped
   like a statue with his hands on his lap, nothing marked where his knees met the ground, and he ended as a dark shape under
   a blurred cloud. Here the camera stands 5 m from him (he is about twice as large; David is still in the picture, small and
   upright, far left). The physics is the published knock-out (limp on his knees, the trunk tips under gravity alone and lands
   on "fell"), with what a limp body does added to it:
   - the arms HANG: they swing to wherever down is as the trunk tips, a few frames late, and flop forward on the ground after;
   - a contact shadow under the knees and, as he comes down, under the whole body (he never floats);
   - his LOWER LEGS AND FEET: seen lying out behind him as he goes over, flicking up once when the chest lands;
   - the helmet STAYS ON (seen from behind it is still plainly Goliath; a bare dark head read as a black ball) and the
     ground takes one short shake on the landing;
   - the dust is kicked out low along the ground in crisp flat puffs beside him, never a blur over him. */
export const B18x: React.FC<ShotProps> = ({t}) => {
  const k = sineEase((t - 41.61) / 2.0);
  const ko = koState(t);
  const after = t - KO_FACE;
  const cam = shake(lookCam(at3(8.0 - 0.25 * k, 13.0, 3.7 - 0.5 * k), at3(1.5, 15.7, 0.75), 20.5, [0.5, 0.335]), t, KO_FACE, 5, 6);
  const tipNow = ko.tip, tipLate = koState(t - 0.08).tip;
  // limp arms: where "down" is in his own frame (he is drawn mirrored), a moment late; on the ground they flop forward
  const aL = (tipLate * Math.PI) / 180, LEN = 196 * lerp(1, 0.6, smooth(tipLate / 86)), SH = -418;   // the ground stops a hanging hand: the arm folds as he comes down
  const flop = smooth(after / 0.2);
  const hang = (sx: number, fx: number, fy: number): P2 => [lerp(sx + Math.sin(aL) * LEN * 0.92, fx, flop), lerp(SH + Math.cos(aL) * LEN, fy, flop)];
  // on the ground: the arm on the camera's side is flung out toward the lens; the FAR arm lies along the ground by his own
  // side, the hand near his hip (the double check, 2026-12-21: it was flung out to the far side, and from this low camera a hand
  // a metre out on the far ground is drawn a metre UP, so the dead man looked as if he waved)
  const hands = {l: hang(-92, -128, -246), r: hang(96, 196, -470)};
  // HIS LOWER LEGS AND FEET (owner 2026-12-21: "are the feet of goliath realistic when falling?" They were not drawn at all:
  // the kneeling rig shows two knee caps and hides the shins behind him, so the body that landed ended at the knees). The
  // knees stay where they are planted; as the trunk goes over, the shins and feet are seen lying out BEHIND him along the
  // ground; when the chest hits, the feet flick up off the ground once and drop (a real body does this: the thighs lever the
  // shins up about the knees), then lie still with the soles up and the toes turned out.
  const legs = (x: number, y: number, s: number) => {
    const a = (-tipNow * Math.PI) / 180, rev = smooth((tipNow - 6) / 60);
    const kick = after > 0 ? 17 * Math.exp(-after * 6.5) * Math.abs(Math.cos(after * 9.5)) : 0;
    const SK = GOLIATH.skin, GR = '#B8833A', LS = 156 * rev, FL = 86 * rev;
    const lying = after > -0.02, EX = lying ? 30 : 0;   // lying: the calf runs on over the end of the thigh, so the knee is a bend in ONE leg, never a ball joint
    return [1, -1].map((sd) => {
      // the bottom of this thigh in the rig, carried round the knees with the trunk (the rig is mirrored: local +x is screen-left)
      const vx = -sd * 57 * s, vy = -6 * s;
      const kx = x + (vx * Math.cos(a) - vy * Math.sin(a)), ky = y - 24 * s + (vx * Math.sin(a) + vy * Math.cos(a));
      const far = ky < y - 24 * s;
      return (
        <g key={sd}>
          {rev > 0.02 && <ellipse cx={kx + (LS * 0.6) * s} cy={ky + 38 * s} rx={(LS * 0.75 + 46) * s} ry={10 * s} fill="#1E180E" opacity={0.26 * rev} />}
          <g transform={`translate(${kx} ${ky}) rotate(${-kick * (far ? 0.8 : 1)}) scale(${s * (far ? 0.94 : 1)})`}>
            {rev > 0.02 && <g>
              {/* the foot: lying on its top, the sole up, toes turned a little outward */}
              <g transform={`translate(${LS} 0) rotate(${far ? -14 : 16})`} opacity={clamp((rev - 0.45) / 0.25)}>
                {/* a plain rounded shoe like everyone's in the video (not a detailed foot), seen lying on its side, with one
                    thong over the instep */}
                <ellipse cx={FL * 0.5 - 6} cy={0} rx={FL * 0.5 + 10} ry={19} fill="#4A2E1A" stroke="#16110C" strokeWidth={6} />
                <path d={`M ${FL * 0.3} -17 Q ${FL * 0.42} 0 ${FL * 0.32} 17`} stroke="#7A5634" strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.9} />
              </g>
              {/* the calf, with the edge of the bronze greave that wraps the front of the shin showing along the ground side */}
              {/* ONE leg of flesh (owner 2026-12-21: "never make body parts look mechanical or like they are dummy or puppet legs
                  and arms"): no bands across it, no ball at the knee. The calf muscle swells on the upper side and narrows to the
                  ankle; the under side lies almost straight on the ground; form comes from a soft shadow below and a soft light
                  above; the bronze greave that covers the front of the shin shows only as a rim along the ground side. */}
              <path d={`M ${-EX} -35 L -6 -35 Q ${LS * 0.45} -37 ${LS + 4} -24 L ${LS + 4} 24 Q ${LS * 0.45} 37 -4 35 L ${-EX} 35 ${lying ? '' : 'Q -16 0 -6 -35'} Z`} fill={SK} stroke="#16110C" strokeWidth={6} strokeLinejoin="round" />
              {lying && <rect x={-EX - 6} y={-31} width={12} height={62} fill={SK} />}
              <path d={`M ${-EX} 12 Q ${LS * 0.45} 16 ${LS + 2} 9 L ${LS + 2} 21 Q ${LS * 0.45} 34 -4 32 L ${-EX} 32 Z`} fill="#3A1A0A" opacity={0.2} />
              <path d={`M ${LS * 0.12} 24 Q ${LS * 0.5} 26 ${LS * 0.9} 16 L ${LS * 0.9} 21 Q ${LS * 0.5} 33 ${LS * 0.12} 32 Z`} fill={GR} />
            </g>}
            {/* the knee: its bronze cap, as the rig drew it while he knelt */}
            {rev < 0.98 && <g opacity={1 - rev}>
              <ellipse cx={0} cy={0} rx={38} ry={24} fill={GR} stroke="#16110C" strokeWidth={7} />
              <path d="M -22 -10 Q 0 -20 22 -10" fill="none" stroke="#E8C07A" strokeWidth={5} strokeLinecap="round" opacity={0.85} />
            </g>}
          </g>
        </g>
      );
    });
  };
  const gol: Char3 = hero('goliath', GOL_C.X, GOL_C.Z, H_GOL, (x, y, s) => {
    const headX = x - 640 * s;
    const down = clamp(tipNow / 86);
    return (
      <g>
        {/* contact: under the knees while he kneels, spreading under the body as it comes down */}
        <ellipse cx={x - 20 * s - 250 * s * down} cy={y + 6 * s} rx={(150 + 300 * down) * s} ry={(26 + 8 * down) * s} fill="#1E180E" opacity={0.3} />
        {after <= -0.02 && legs(x, y, s)}
        <Rig3 look={golLook(GOLIATH)} x={x} y={y} scale={s} t={t} seed={41} flip shadow={false} back={after > -0.02}
          pose="kneel" kneelLegs kneelCaps={false} kneelTip={-ko.tip} actionAt={KO_IMP + KO_SNAP} hands={hands} handShape={{l: 'relaxed', r: 'relaxed'}} aim={[-0.3, 0.4]}
          acting={[[-1, 'prayerful', 1]] as Acting} light={SUN} blinks={false} breathe={false} />
        {(() => {
          const t0s = KO_IMP + 0.05, kk = clamp((t - t0s) / 0.75), a2 = -90 * kk * kk;
          return <g transform={`translate(${x + 120 * s} ${y + (6 + 105 * kk) * s}) scale(${s}) rotate(${a2 + 8 * Math.exp(-Math.max(0, t - t0s - 0.75) * 8) * Math.sin(Math.max(0, t - t0s - 0.75) * 25)})`}>
            <rect x={-11} y={-640} width={22} height={640} rx={8} fill="#7A5634" stroke="#16110C" strokeWidth={5} />
            <path d="M 0 -800 Q 30 -720 12 -650 L -12 -650 Q -30 -720 0 -800 Z" fill="#5E6266" stroke="#16110C" strokeWidth={5} />
          </g>;
        })()}
        {after > -0.02 && legs(x, y, s)}
        {/* the dust: flat puffs thrown out along the ground from under him on the landing, each with a lit top; they roll outward,
            rise a little, thin and are gone in about a second. Beside the body, never over it. */}
        {after > -0.03 && Array.from({length: 14}).map((_, i) => {
          const v = Math.max(0, after + 0.03), kk = 1 - Math.exp(-v * 3.4);
          const along = i / 13;                                               // 0 head ... 1 knees
          const ahead = i < 4;                                                // four are thrown out AHEAD of his head; the rest leave on the camera's side
          const bx = headX + along * 620 * s;
          const cx = ahead ? headX - (70 + 60 * i + 150 * kk * (0.5 + h01(i, 3))) * s : bx + (h01(i, 3) - 0.5) * 60 * s - (1 - along) * 60 * s * kk;
          const cy = ahead ? y - (20 + 30 * h01(i, 4)) * s - 30 * s * kk * h01(i, 5) : y + (96 + 80 * kk * (0.6 + 0.4 * h01(i, 4))) * s - 16 * s * kk * h01(i, 5);
          const r = (26 + h01(i, 2) * 26) * (0.6 + 1.3 * kk) * s;
          const op = clamp(v / 0.05) * (0.5 * (1 - smooth((v - 0.25) / 0.9))) * (0.7 + 0.3 * h01(i, 6));
          if (op < 0.01) return null;
          return (
            <g key={i} opacity={op}>
              <ellipse cx={cx} cy={cy} rx={r * 1.5} ry={r * 0.6} fill="#CDBB8E" />
              <ellipse cx={cx - r * 0.2} cy={cy - r * 0.16} rx={r * 1.05} ry={r * 0.34} fill="#E9DCB6" />
            </g>
          );
        })}
      </g>
    );
  }, {cam, noShadow: true});
  const dav = hero('david', DAV.X, DAV.Z, H_DAV, (x, y, s) => (
    <g>
      <Rig3 look={DAVID} x={x} y={y} scale={s} t={t} seed={71} holy hands={{l: DAV_HANG_L, r: [125, -390]}} handShape={{r: 'fist', l: 'relaxed'}} elbowsAtSides
        fl={DAV_LIFE} hemAt={x} light={SUN} formLight bounce="#E0C08A" turn={0.35} turnMode="threeQuarter" />
      <HangingSling id="v4s18" t={t} t0={T.giant - 0.1} s={s} anchor={() => [x + 128 * s, y - 384 * s] as P2} />
    </g>
  ), {cam});
  return <Frame3D cam={cam} t={t} seed="v3b18" grade="trial" chars={[gol, dav, bearerChar(cam, t, {X: BEAR_C.X + 3.2, Z: BEAR_C.Z + 2.6}, {turn: 0.2}), ...armyChars(cam, t)]} />;
};

/* ============================== B19 (43.62 → 45.77): stillness — the sling slips from his fingers; he looks up ============================== */
export const B19: React.FC<ShotProps> = ({t}) => {
  const cam = frameFig(DAV, H_DAV, 24, 1.3, 65, 1650, 380, 0.46);
  const open = smooth((t - (T.thanked - 0.05)) / 0.2), drop = Math.max(0, t - (T.thanked + 0.1));
  const D = figAt(cam, DAV.X, DAV.Z, H_DAV);
  const anchor = () => [D.x + DAV_HANG_R[0] * D.s, D.y + DAV_HANG_R[1] * D.s] as P2;   // the sling hangs from the fist at his side
  const dav = hero('david', DAV.X, DAV.Z, H_DAV, (x, y, s) => (
    <g>
      <Rig3 look={DAVID} x={x} y={y} scale={s} t={t} seed={71} holy hands={{l: DAV_HANG_L, r: [lerp(DAV_HANG_R[0], 100, smooth((t - T.thanked - 0.15) / 0.5)), lerp(DAV_HANG_R[1], -204, smooth((t - T.thanked - 0.15) / 0.5))]}}
        handShape={{r: open > 0.5 ? 'relaxed' : 'fist', l: 'relaxed'}} elbowsAtSides fl={DAV_LIFE} hemAt={x} light={SUN} formLight bounce="#E0C08A" turn={0.2} turnMode="threeQuarter" />
      {open < 0.5 && <HangingSling id="v3s19" t={t} t0={T.never - 0.1} s={s} anchor={anchor} />}
      {open >= 0.5 && drop < 0.7 && <g transform={`translate(0 ${0.5 * 9.8 * (700 * s / H_DAV) * drop * drop})`}><HangingSling id="v3s19" t={T.thanked - 0.05} t0={T.never - 0.1} s={s} anchor={anchor} /></g>}
    </g>
  ), {cam});
  return <Frame3D cam={cam} t={t} seed="v3b19" grade="revelation" close chars={[dav, ...armyChars(cam, t)]} focus={{back: 2.6, chars: (_d, id) => (id === 'david' ? 0 : 2.6)}} />;
};

/* ============================== B20 (45.77 → 47.72): before the throw he had already said why — a hand raised to heaven; crane up ============================== */
const b20Cam = (t: number) => {
  const k = filmEase((t - (T.already - 0.1)) / (T.battle - T.already));
  return frameFig(DAV, H_DAV, 58, lerp(1.15, 1.7, k), 50, 1250, lerp(430, 470, k), 0.45);
};
// "toward heaven": an OPEN hand lifted beside his head — palm out, all four fingers + the thumb spread, elbow below the shoulder.
// Never a single raised finger in this video (at phone size a lone finger can be misread as a rude gesture).
export const RAISE_OPEN: P2 = [188, -468];
const DAV_UP = (t: number): P2 => { const k = smooth((t - (T.why - 0.45)) / 0.7); return [lerp(150, RAISE_OPEN[0], k), lerp(-300, RAISE_OPEN[1], k)]; };
const RAISE_PROPS = {handShape: {r: 'open', l: 'fist'}, palmOut: {r: true}} as const;   // the left fist keeps the sling (B20 → B21)
/** RE-CUT, the last shot: an open palm held up beside his head read as a wave. On "the battle is the LORD's" he points UP: one
 *  finger to heaven, the hand a little higher, his eyes following it (the picture now says whose battle it is). */
const POINT_UP = {handShape: {r: 'point' as const, l: 'fist' as const}, trueHand: {r: {kind: 'point' as const, point: -88, palm: [180, -85] as [number, number]}}};
export const B20: React.FC<ShotProps> = ({t}) => {
  const cam = b20Cam(t);
  const anchorAt = (tt: number): P2 => { const c = b20Cam(tt), f = figAt(c, DAV.X, DAV.Z, H_DAV); return [f.x + DAV_HANG_L[0] * f.s, f.y + DAV_HANG_L[1] * f.s]; };
  const dav = hero('david', DAV.X, DAV.Z, H_DAV, (x, y, s) => (
    <g>
      <Rig3 look={DAVID} x={x} y={y} scale={s} t={t} seed={71} holy hands={{l: DAV_HANG_L, r: DAV_UP(t)}} {...RAISE_PROPS} elbowsAtSides
        fl={DAV_LIFE} hemAt={x} light={SUN} formLight bounce="#E0C08A" turn={0.15} turnMode="threeQuarter" />
      <HangingSling id="v3s20" t={t} t0={T.already - 0.1} s={s} stone anchor={anchorAt} />
    </g>
  ), {cam});
  // the giant far off across the valley — this is BEFORE the throw
  return <Frame3D cam={cam} t={t} seed="v3b20" grade="revelation" chars={[dav, goliathChar(cam, t, {X: GOL_C.X + 6, Z: GOL_C.Z + 3}, {noFace: true, rigX: {acting: [[-1, 'contempt', 0.6]] as Acting}}), ...armyChars(cam, t)]}
    focus={{back: 2, chars: (_d, id) => (id === 'david' ? 0 : 2)}} />;
};

/* ============================== B21 (47.72 → end): "The battle is the Lord's." — a slow 3/4 push on David landing on "Lord's"; HARD cut to frame 0 ============================== */
const WARM = {color: '#FFC98A', angle: 130, strength: 0.85};
const b21Cam = (t: number) => {
  const k = sineEase((t - (T.battle - 0.12)) / (T.lords + 0.1 - T.battle + 0.12));
  const k2 = sineEase((t - T.lords - 0.1) / Math.max(0.1, T.end - T.lords));
  return frameFig(DAV, H_DAV, 22, 1.3, 85, lerp(1700, 1800, k) + 40 * k2, lerp(330, 310, k), 0.4);   // left of centre: the raised hand stays whole, out of the right UI band
};
export const B21: React.FC<ShotProps> = ({t}) => {
  const cam = b21Cam(t);
  const anchorAt = (tt: number): P2 => { const c = b21Cam(tt), f = figAt(c, DAV.X, DAV.Z, H_DAV); return [f.x + DAV_HANG_L[0] * f.s, f.y + DAV_HANG_L[1] * f.s]; };
  const up = smooth((t - (T.battle + 0.2)) / 0.6);   // his eyes and head rise toward heaven on "the battle is the LORD's"

  const dav = hero('david', DAV.X, DAV.Z, H_DAV, (x, y, s) => (
    <g>
      <Rig3 look={DAVID} x={x} y={y} scale={s} t={t} seed={71} holy hands={{l: DAV_HANG_L, r: GOL_TRUE.gear ? [lerp(RAISE_OPEN[0], 176, up), lerp(RAISE_OPEN[1], -498, up)] as P2 : RAISE_OPEN}}
        {...(GOL_TRUE.gear ? POINT_UP : RAISE_PROPS)} elbowsAtSides pitch={-0.5 * up} fl={DAV_LIFE} hemAt={x}
        light={WARM} formLight bounce="#E0C08A" turn={0.2} turnMode="threeQuarter" />
      {/* the sling stays in his hand from B20 (it vanished at the cut before) */}
      <HangingSling id="v3s21" t={t} t0={T.already - 0.1} s={s} stone anchor={anchorAt} />
    </g>
  ), {cam});
  return (
    <Frame3D cam={cam} t={t} seed="v3b21" grade="revelation" close light={WARM} chars={[dav, ...armyChars(cam, t)]} focus={{back: 3, chars: (_d, id) => (id === 'david' ? 0 : 3)}}>
      <Svg>
        {/* hook 8: both lines end left of x 870 (YouTube's button column), the reference starts right of x 90 */}
        <Label x={GOL_TRUE.gear ? 480 : 540} y={1230} text="THE BATTLE" size={GOL_TRUE.gear ? 98 : 104} color="#FFFFFF" t={t} at={T.battle + 0.03} />
        <Label x={GOL_TRUE.gear ? 480 : 540} y={1345} text="IS THE LORD'S" size={GOL_TRUE.gear ? 98 : 104} color="#FFD93B" t={t} at={T.lords - 0.25} />
        <Label x={GOL_TRUE.gear ? 106 : 70} y={1435} text="1 SAMUEL 17:47" size={40} color={GOLD_L} t={t} at={T.lords} anchor="start" />
      </Svg>
    </Frame3D>
  );
};


/* =====================================================================================================================
   RE-CUT 2026-12-21 (comp GoliathVideoV4 only; every shot above is the published video and is not changed).
   Owner's review: soldiers drawn inside and on top of the tents at 0:16-0:19, a bare camp floor, David's two bent arms,
   the helmet hands, and no lead-up to the stone ("it just goes straight to that").
   ===================================================================================================================== */
/** the camp floor up close: dry grass in clumps and small stones, thinner on the walked line */
const B6X_SHIFT = [0, 0.2];
/* ---- B6x: the same shot; the men are NAMED (owner 2026-12-21: "is goliath sauls son? i dont get the story"): whose army is afraid ---- */
export const B6x: React.FC<ShotProps> = ({t}) => {
  const S = on(B6_S, eyeM(H_SOLDIER));
  const cam = lookCam(bodyAt(S, 62, distFor(1.9, 50), 1.75), on({X: -23, Z: 19.2}, 1.35), 50, [0.5, 0.36]);
  // the double check (2026-12-21): the second man's face stood behind the first man's spear and the third was hidden behind
  // the second (the rig audit: 81 % covered). The narrow frame holds two faces in depth, not three: the second man is moved
  // clear of the spear and the hidden third is left out.
  const MEN = B6_MEN.slice(0, 2).map((m, j) => ({...m, X: m.X + B6X_SHIFT[j] * 0.85, Z: m.Z + B6X_SHIFT[j] * 0.52}));
  const chars = MEN.map((m, j) => hero(`b6${j}`, m.X, m.Z, H_SOLDIER, (x, y, s) => (
    <Rig3 look={SOLDIERS[m.i]} x={x} y={y} scale={s} t={t} seed={60 + j} turn={m.turn} turnMode="threeQuarter" pose="spear" armSolve="natural" hold={{r: <GiantSpear up={330} down={200} />}}
      fl={SOLD_LIFE[j]} hemAt={x} light={SUN} formLight />
  ), {cam}));
  return (
    <Frame3D cam={cam} t={t} seed="v3b6" grade="exile" chars={[...chars, ...armyChars(cam, t, {phil: false, skip: (m) => m.X < -15 && m.X > -33 && m.Z > 11 && m.Z < 30})]}
      focus={stageFocus({mm: 50, fStop: 4, focus: distFor(2.7, 50), backDepth: 40, strength: 0.5, maxPx: 4})}>
      <Svg>
        {/* under his beard, above the caption: never on the face */}
        <Label x={540} y={1098} text="ISRAEL'S ARMY" size={78} color="#FFD93B" t={t} at={T.went - 0.6} />
        <Stamp text="1 SAMUEL 17:11" t={t} at={T.went - 0.4} y={1172} />
      </Svg>
    </Frame3D>
  );
};

const CAMP_FLOOR = <CampGround x0={-34} x1={-18} z0={17} z1={32} path={{Z: B7_Z, half: 0.5}} />;
const campArmy = (cam: Cam3, t: number, skip: (m: {X: number; Z: number}) => boolean, tentCams: Cam3[]) => armyChars(cam, t, {phil: false, skip, tentCams});

/* ---- B7x (16.11 -> 19.08): David walks into the camp. The bundle hangs from a STRAIGHT arm by his thigh (it hung from a hand
   jammed on his hip, elbow out); the staff hand is at his waist with the elbow at his side (the `staff` pose folded it in over
   his chest); no flag pole behind his head. */
export const B7x: React.FC<ShotProps> = ({t}) => {
  const tS = T.king - 0.5, D = 0.45;
  const u = clamp((t - (tS - D)) / D);
  const X = davB7X(t);
  const kk = t <= tS - D ? 1 : 1 - u;
  // THE STOP (the double check, 2026-12-21): shrinking the stride while a foot is planted pulls that foot along the ground (the
  // walk check measured it, 9 px a frame past the ground). The stride keeps its size; his STEP CLOCK slows with his speed
  // instead (tw = the time he has really walked), so a planted foot stays where it was put; then the rear foot comes up.
  const tw = t <= tS - D ? t : t <= tS ? tS - D + D * (u - u * u / 2) : t - D / 2;
  const S = on({X, Z: B7_Z}, eyeM(H_DAV));
  const camAt = (tt: number) => { const P = on({X: davB7X(tt), Z: B7_Z}, eyeM(H_DAV)); return lookCam(bodyAt(P, 18, distFor(2.9, 35), 1.5), P, 35, [0.34, 0.3]); };
  const cam = camAt(t);
  void S;
  const t0 = T.then - 0.1, t1 = T.king - 0.1;
  const shotCams = [0, 0.33, 0.66, 1].map((q) => camAt(lerp(t0, t1, q)));
  const hands = walkHands(tw, W_D, 71, {l: [-102, -214], r: [152, -316]}, {l: 0.3, r: 0.5}, kk);
  // two men of the camp in the open way between the tents, to the right of his head for the whole walk; they watch the boy come in
  const watchers = placedMen(cam, t, [{X: -27.5, Z: 36.0, seed: 17311, flip: true, turn: 0.45}, {X: -26.95, Z: 37.2, seed: 17342, flip: true, turn: 0.3}]);
  const dav = hero('david', X, B7_Z, H_DAV, (x, y, s) => (
    <Rig3 look={DAVID} x={x} y={y} scale={s} t={tw} seed={71} holy turn={0.5} turnMode="threeQuarter" walking={t < tS} walkSpeed={W_D.walkSpeed} life={walkLife(W_D, 1)}
      hold={{r: <Staff up={330} down={316} />, l: <g transform="scale(0.7)"><ClothBundle t={t} /></g>}} hands={hands} elbowsAtSides handShape={{l: 'grip', r: 'grip'}} fl={DAV_LIFE} hemAt={x}
      light={SUN} formLight bounce="#D8C49A" />
  ), {cam});
  return (
    <Frame3D cam={cam} t={t} seed="v3b7" standards={false} extraSet={CAMP_FLOOR} chars={[dav, ...watchers, ...campArmy(cam, t, (m) => (Math.abs(m.Z - B7_Z) < 1.6 && Math.abs(m.X - X) < 3) || (Math.abs(m.X + 27.3) < 1.6 && Math.abs(m.Z - 36.6) < 2), shotCams)]} mids={[{z: 20.0, node: <SpearRack />}]}>
      <Svg>
        <Label x={540} y={1034} text="DAVID" size={130} color="#FFD93B" t={t} at={T.david1 - 0.05} />
        <Label x={540} y={1130} text="HE'LL FIGHT GOLIATH" size={56} color="#FFFFFF" t={t} at={T.david1 + 0.15} />
      </Svg>
    </Frame3D>
  );
};

/* ---- B8x (19.08 -> 21.39): Saul sets his own helmet on him. He carries it between two OPEN hands on the sides of the bowl
   (fists on the brim, then arms that slid behind the boy and showed as two stumps); it lands, he presses it once, then the
   hands open away to the sides and stay in sight. His arms are drawn over David for the whole shot. */
/** how far the king's helmet sinks on David once it is on (rig units): to his eyebrows. Saul stood a head taller than
 *  anyone (1 Sam 9:2), so the helmet being too big is a fair picture of 17:39 ("I cannot go with these"). */
const HELM_SINK = 30;
/** which side of David his staff and bundle lie on in B8x (metres along the screen's own left-right on the ground) */
const THINGS_SIDE = 0.6;
export const B8x: React.FC<ShotProps> = ({t}) => {
  const S = on(DAV_CAMP, eyeM(H_DAV) + 0.2);
  const cam = lookCam(bodyAt(S, -20, distFor(2.9, 50), 3.3), S, 50, [0.48, 0.36]);
  const dx = DAV_CAMP.X - cam.pos[0], dz = DAV_CAMP.Z + cam.pos[2], dl = Math.hypot(dx, dz) || 1;
  const SAUL_AT = {X: DAV_CAMP.X + dx / dl * SAUL_BACK, Z: DAV_CAMP.Z + dz / dl * SAUL_BACK};
  const land = T.armorS + 0.2;
  const k = 1 - smooth((t - (T.king - 0.1)) / (land - T.king + 0.1));      // 1 = held up above his head, 0 = on
  const press = Math.sin(clamp((t - land) / 0.22) * Math.PI);              // one small push down as it seats
  const sunk = smooth((t - land) / 0.2);                                   // the king's helmet is too big for the boy: it sinks to his eyes
  const set = Math.max(0, t - land - 0.22);                                // then he straightens it: a small turn that dies away
  const tw = 3.2 * Math.exp(-set * 5) * Math.sin(set * 11) * clamp(set / 0.08);
  const Sf = figAt(cam, SAUL_AT.X, SAUL_AT.Z, H_SAUL), Df = figAt(cam, DAV_CAMP.X, DAV_CAMP.Z, H_DAV);
  const hw: P2 = [Df.x, Df.y + (HELM_Y - HELM_LIFT * k + 5 * press + HELM_SINK * sunk) * Df.s];
  const toS = (w: P2): P2 => [(w[0] - Sf.x) / Sf.s, (w[1] - Sf.y) / Sf.s];
  const side = HELM_W * 1.02, at = 24;
  const hl: P2 = [hw[0] - side * Df.s, hw[1] + (at + tw * 2.2) * Df.s], hr: P2 = [hw[0] + side * Df.s, hw[1] + (at - tw * 2.2) * Df.s];
  const L = toS(hl), R = toS(hr);
  const sElb = {l: [L[0] - 50, L[1] + 112] as P2, r: [R[0] + 50, R[1] + 112] as P2};
  const hands = {l: L, r: R};
  const shape = {l: 'fist', r: 'fist'} as const;
  // his fingers lie ON the bronze, pointing in from each side, one under the other (the thumbs are behind the bowl)
  const fingers = (h: P2, sgn: number) => (
    <g>
      {[0, 1, 2, 3].map((i) => {
        const fy = h[1] + (-30 + i * 14) * Df.s, len = (34 - Math.abs(i - 1.2) * 4) * Df.s, th = 12.5 * Df.s;
        const x0 = h[0] + sgn * 8 * Df.s, x1 = h[0] - sgn * len;
        return <rect key={i} x={Math.min(x0, x1)} y={fy} width={Math.abs(x1 - x0)} height={th} rx={th / 2} fill={SAUL.skin} stroke="#1B1611" strokeWidth={Math.max(1.6, 3.4 * Df.s)} />;
      })}
    </g>
  );
  const pair: Char3 = {id: 'pair', pos: at3(DAV_CAMP.X, DAV_CAMP.Z), render: () => (
    <g>
      <Rig3 look={SAUL} x={Sf.x} y={Sf.y} scale={Sf.s} t={t} seed={81} hands={hands} elbows={sElb} handShape={shape} fl={SAUL_LIFE} hemAt={Sf.x} light={SUN} formLight layer="body" />
      <Rig3 look={{...DAVID, helm: 'bronze', headLift: (k * HELM_LIFT - HELM_SINK * sunk) / 220} as Look} x={Df.x} y={Df.y + 3 * press * Df.s} scale={Df.s} t={t} seed={71} holy fl={DAV_LIFE} hemAt={Df.x} pitch={-0.15 * k + 0.05 * press}
        tilt={tw * 0.012} light={SUN} formLight />
      <Rig3 look={SAUL} x={Sf.x} y={Sf.y} scale={Sf.s} t={t} seed={81} hands={hands} elbows={sElb} handShape={shape} fl={SAUL_LIFE} light={SUN} formLight layer="arms" feetHidden shadow={false} />
      {fingers(hl, -1)}{fingers(hr, 1)}
    </g>
  )};
  // HIS THINGS (owner 2026-12-21: "make sure everything is consistent"): he walked in with a staff and a bundle one shot ago, so
  // they lie on the ground beside him here (he left what he carried before he went to the king, 1 Sam 17:22), not gone.
  const px = -dz / dl, pz = dx / dl;
  const gnd = (side: number, fwd: number) => scr(cam, at3(DAV_CAMP.X + px * side - dx / dl * fwd, DAV_CAMP.Z + pz * side - dz / dl * fwd));
  const things: Char3 = {id: 'things', pos: at3(DAV_CAMP.X + px * THINGS_SIDE - dx / dl * 0.3, DAV_CAMP.Z + pz * THINGS_SIDE - dz / dl * 0.3), render: () => {
    // the staff lies on the ground beside him, pointing away from the lens (laid across the picture it ran out of the frame);
    // the bundle is set down by its near end. Every point is a point ON the ground.
    const S = THINGS_SIDE, a = gnd(S * 0.5, 0.2), b = gnd(S * 1.3, -0.85), q = gnd(S * 1.4, -1.02), e = gnd(S * 1.12, -1.06), c = gnd(S * 1.05, 0.2);
    const w = Math.max(3, 0.045 * a.ppm), bs = (0.42 * c.ppm) / 182;
    const d = `M ${a.x} ${a.y} L ${b.x} ${b.y} Q ${q.x} ${q.y} ${e.x} ${e.y}`;
    return (
      <g>
        <path d={d} stroke="#000" strokeWidth={w * 2.6} fill="none" strokeLinecap="round" opacity={0.16} transform={`translate(${w * 0.5} ${w * 0.7})`} />
        <path d={d} stroke="#1B1611" strokeWidth={w * 1.8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={d} stroke="#8A6A44" strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <ellipse cx={c.x} cy={c.y + 2} rx={86 * bs} ry={20 * bs} fill="#000" opacity={0.24} />
        <g transform={`translate(${c.x} ${c.y - 180 * bs}) scale(${bs})`}><ClothBundle t={0.66} /></g>
      </g>
    );
  }};
  const saulShadow: Char3 = {id: 'saulsh', pos: at3(SAUL_AT.X, SAUL_AT.Z), render: () => null};
  return (
    <Frame3D cam={cam} t={t} seed="v3b8" standards={false} extraSet={CAMP_FLOOR} chars={[saulShadow, pair, ...(GOL_TRUE.gear ? [things] : []), ...campArmy(cam, t, (m) => Math.hypot(m.X - CAMP.X, m.Z - CAMP.Z) < 3.5, [cam])]}
      focus={{back: 2.2, chars: (_d, id) => (id === 'pair' || id === 'saulsh' || id === 'things' ? 0 : 2.2)}}>
      <Svg>
        <Label x={540} y={1060} text="ISRAEL'S KING" size={84} color="#FFD93B" t={t} at={T.king - 0.05} />
        <Stamp text="1 SAMUEL 17:38" t={t} at={T.armorS} y={1150} />
      </Svg>
    </Frame3D>
  );
};

/* ---- B9x (21.39 -> 22.45): he lifts it off. The hands rise OUTSIDE his head, open, close on the brim IN FRONT of the bronze
   (they went up as fists beside his cheeks and then hid behind the helmet), lift, and bring it down in front of his chest. */
export const B9x: React.FC<ShotProps> = ({t}) => {
  const k = filmEase((t - (T.took - 0.1)) / (T.off - T.took + 0.1));
  const cam = frameFig(DAV_CAMP, H_DAV, 22, 1.45, 65, lerp(1700, 1950, k), lerp(380, 330, k), 0.48);
  const a0 = T.took - 0.1, a1 = T.took + 0.35, a2 = T.off + 0.05, a3 = T.off + 0.3;
  const reach = smooth((t - a0) / (a1 - a0)), lift = smooth((t - a1) / (a2 - a1)), down = smooth((t - a2) / (a3 - a2));
  const brimY = -598 + HELM_SINK, held = lift > 0.02;
  const hy = brimY - (18 + HELM_SINK) * lift + (-330 - brimY + 18 + HELM_SINK) * down, hw = HELM_W + 10 * down;
  // THE REACH (re-cut 2): the old path let the arm solver fold the elbows into the chest (two frames of crossed arms) and
  // then swing the hands out wide ("hands up"). Now both the hand and the elbow follow a drawn path, as a person does it:
  // the forearms curl up in front of the body with the elbows at the sides, then the elbows lift as the hands pass outside
  // the cheeks and close on the brim. Coming down, the elbows are out while the helmet passes the face, then drop to the sides.
  const brim: P2 = [-(hw - 6), hy + 4];
  const reachEnd: P2 = [-(HELM_W - 6), brimY + 4];
  const S0: P2 = [-94, -410];
  const elbowOut = (h: P2): P2 => {                      // the outward elbow for a hand at h (left arm; true bone lengths)
    const dx = h[0] - S0[0], dy = h[1] - S0[1], d0 = Math.hypot(dx, dy) || 1, d = Math.min(d0, 188.5);
    const a = (98 * 98 - 92 * 92 + d * d) / (2 * d), hgt = Math.sqrt(Math.max(0, 98 * 98 - a * a));
    const ux = dx / d0, uy = dy / d0; let px = -uy, py = ux; if (px > 0) { px = -px; py = -py; }
    return [S0[0] + ux * a + px * hgt, S0[1] + uy * a + py * hgt];
  };
  const crom = (P: P2[], u: number): P2 => {
    const n = P.length - 1, xx = clamp(u) * n, i = Math.min(n - 1, Math.floor(xx)), f = xx - i;
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(n, i + 2)];
    const c = (a: number, b: number, c2: number, d: number) => 0.5 * (2 * b + (-a + c2) * f + (2 * a - 5 * b + 4 * c2 - d) * f * f + (-a + 3 * b - 3 * c2 + d) * f * f * f);
    return [c(p0[0], p1[0], p2[0], p3[0]), c(p0[1], p1[1], p2[1], p3[1])];
  };
  const HP: P2[] = [[-100, -226], [-74, -322], [-102, -404], [-166, -486], reachEnd];
  const EP: P2[] = [[-121, -318], [-120, -318], [-126, -330], [-176, -412], elbowOut(reachEnd)];
  const side: P2 = [-122, -317];
  const wd = smooth((down - 0.5) / 0.5);
  const hl: P2 = reach < 1 ? crom(HP, reach) : brim;
  const eo = elbowOut(brim);
  const el: P2 = reach < 1 ? crom(EP, reach) : [lerp(eo[0], side[0], wd), lerp(eo[1], side[1], wd)];
  const hands = {l: hl, r: [-hl[0], hl[1]] as P2};
  const elbows = {l: el, r: [-el[0], el[1]] as P2};
  const shape = {l: reach > 0.8 ? 'grip' : 'relaxed', r: reach > 0.8 ? 'grip' : 'relaxed'} as const;
  const dav = hero('david', DAV_CAMP.X, DAV_CAMP.Z, H_DAV, (x, y, s) => {
    const rig = {look: {...DAVID, ...(held ? {} : {helm: 'bronze', headLift: -HELM_SINK / 220})} as Look, x, y, scale: s, t, seed: 71, holy: true, hands, elbows, handShape: shape, fl: DAV_LIFE, light: SUN, formLight: true};
    return (
      <g>
        <Rig3 {...rig} hemAt={x} layer="body" />
        {held && <HelmetProp x={x} y={y + (hy + 10) * s} s={s} sy={1.2} rot={-6 * down} />}
        <Rig3 {...rig} layer="arms" feetHidden shadow={false} />
      </g>
    );
  }, {cam});
  return <Frame3D cam={cam} t={t} seed="v3b9" close standards={false} extraSet={CAMP_FLOOR} chars={[dav, ...campArmy(cam, t, (m) => Math.hypot(m.X - CAMP.X, m.Z - CAMP.Z) < 3.5, [cam])]}
    focus={{back: 3, chars: (_d, id) => (id === 'david' ? 0 : 3)}}>
    <Svg><Stamp text="1 SAMUEL 17:39" t={t} at={T.took} y={1150} /></Svg>
  </Frame3D>;
};

/* ---- B8y (19.08 -> 22.47): THE ARMOUR IS OFFERED AND TURNED DOWN (owner 2026-12-21: "he walks up with no helmet then takes
   a helmet off after that which doesnt make sense"). One shot in place of B8x + B9x, on the re-voiced lines "King Saul gave him
   his own armor. David wouldn't wear it." The helmet never goes on David's head, so he is bare-headed from the walk-in on.
   They stand side by side, heads turned to each other. Saul carries his helmet between two hands on the sides of the bowl and
   holds it out on "gave him"; David's near hand comes up, palm out, before "wouldn't"; Saul draws the helmet back.
   The text has David try the armour first (17:38-39); the picture leaves that out and the words do not deny it. */
const SAUL_SIDE = 0.92, SAUL_DEPTH = 0.15;
export const B8y: React.FC<ShotProps> = ({t}) => {
  const S = on(DAV_CAMP, eyeM(H_DAV) + 0.2);
  const k0 = sineEase((t - (TR.king - 0.1)) / 3.5);
  const cam = lookCam(bodyAt(S, -20 + 2.5 * k0, distFor(lerp(3.92, 3.74, k0), 50), 3.3), S, 50, [0.375, 0.37]);
  const dx = DAV_CAMP.X - cam.pos[0], dz = DAV_CAMP.Z + cam.pos[2], dl = Math.hypot(dx, dz) || 1;
  const px = -dz / dl, pz = dx / dl;                                         // the screen's own left-right on the ground (+ = the viewer's left)
  const spot = (side: number, fwd: number) => ({X: DAV_CAMP.X + px * side - dx / dl * fwd, Z: DAV_CAMP.Z + pz * side - dz / dl * fwd});
  const SAUL_AT = spot(-SAUL_SIDE, -SAUL_DEPTH);
  const Sf = figAt(cam, SAUL_AT.X, SAUL_AT.Z, H_SAUL), Df = figAt(cam, DAV_CAMP.X, DAV_CAMP.Z, H_DAV);
  // the helmet, in Saul's own units (brim centre): at his belly -> held out toward the boy -> drawn back
  const offer = smooth((t - (TR.king + 0.3)) / 0.8), back = smooth((t - (TR.wouldnt + 0.12)) / 0.5);
  const o = offer * (1 - back);
  const hx = -4 - 50 * o, hy = -194 - 10 * o + 4 * back * offer, rot = -9 * o;
  // The helmet stays LOW, in front of his belt: raised to his chest, a bowl this wide has to cross his arms (it is wider than
  // his shoulders on this big-headed figure), which is the fault the owner named first. He offers it by carrying it ACROSS
  // toward the boy and leaning with it, not by lifting it.
  const hs = Df.s * 0.92, w = (138 * hs) / Sf.s;
  // owner 2026-12-21 (third look: "saul is gripping helmet unrealistic or weird"): the thumbs-only grip, with two sleeves
  // standing beside the bowl, is gone. He carries it the way anyone carries a bowl-shaped thing: the project's JAR HOLD
  // (src/engine/hands/TwoHands.ts), an open hand on each lower SIDE of the bowl, palms in, the fingers lying on the bronze
  // where they are seen. His arms hang from the shoulders with the elbows at his sides and come in low; the helmet sits in
  // front of his belt, so his chest and his coat of scales are in view. Order: body, helmet, arms and hands.
  const plan = jarHold([hx, hy - w * 0.52 - 14], w * 1.96);
  const sHold = rigProps(plan);
  // the elbows are drawn, not left to the solver: at rest the arms hang straight down beside the bowl; as he carries it across,
  // the arm on the boy's side lifts out a little so that it runs along the OUTSIDE of the bronze, never over it
  const sElb = {l: [lerp(-106, -146, o), lerp(-308, -322, o)] as P2, r: [lerp(106, 100, o), -308] as P2};
  const toScr = (p: P2): P2 => [Sf.x + p[0] * Sf.s, Sf.y + p[1] * Sf.s];
  // David's near hand: from his side, out and up to a raised open palm between him and the helmet; it is up before "wouldn't"
  const up = smooth((t - (TR.david - 0.18)) / 0.42);
  const no = Math.max(0, t - (TR.david + 0.24));
  const shake = 0.11 * Math.exp(-no * 2.2) * Math.sin(no * 10.5) * clamp(no / 0.1);   // one small "no" of the head that dies away
  const dHands = {l: [-104, -218] as P2, r: [lerp(104, 110, up) + 26 * Math.sin(up * Math.PI), lerp(-218, -412, up)] as P2};
  const pair: Char3 = {id: 'pair', pos: at3(DAV_CAMP.X, DAV_CAMP.Z), render: () => {
    // his belt alone: the studded strap apron of the mail shirt is Roman, a thousand years late (the same trap as Goliath's)
    const sRig = {look: {...SAUL, apron: 'none', armor: 'scale'} as Look, x: Sf.x - 14 * o * Sf.s, y: Sf.y, scale: Sf.s, t, seed: 81, ...sHold, elbows: sElb, fl: SAUL_LIFE_R, light: SUN, formLight: true,
      turn: -0.3, turnMode: 'threeQuarter' as const, tilt: -0.02 * o};
    const hc = toScr([hx - 14 * o, hy]);
    return (
      <g>
        <Rig3 {...sRig} hemAt={Sf.x} layer="body" />
        <HelmetProp x={hc[0]} y={hc[1]} s={hs} sy={1.16} rot={rot} />
        <Rig3 {...sRig} layer="arms" feetHidden shadow={false} />
        <Rig3 look={DAVID} x={Df.x} y={Df.y} scale={Df.s} t={t} seed={71} holy hands={dHands} elbowsAtSides handShape={{l: 'relaxed', r: up > 0.45 ? 'open' : 'relaxed'}} palmOut={{r: up > 0.45}}
          fl={DAV_LIFE_R} hemAt={Df.x} turn={0.3 + shake} turnMode="threeQuarter" light={SUN} formLight />
      </g>
    );
  }};
  // his staff and bundle lie beside him (he walked in with them one shot ago; 1 Sam 17:22), on the side away from the king
  const gnd = (side: number, fwd: number) => { const q = spot(side, fwd); return scr(cam, at3(q.X, q.Z)); };
  const TS = 0.46, TB = 0.55;                                               // TB: how far behind his feet they lie (clear of the caption band)
  const thingsAt = spot(TS, 0.3 - TB);
  const things: Char3 = {id: 'things', pos: at3(thingsAt.X, thingsAt.Z), render: () => {
    const a = gnd(TS * 0.5, 0.2 - TB), b = gnd(TS * 1.3, -0.85 - TB), q = gnd(TS * 1.4, -1.02 - TB), e = gnd(TS * 1.12, -1.06 - TB), c = gnd(TS * 1.05, 0.2 - TB);
    const wd = Math.max(3, 0.045 * a.ppm), bs = (0.42 * c.ppm) / 182;
    const d = `M ${a.x} ${a.y} L ${b.x} ${b.y} Q ${q.x} ${q.y} ${e.x} ${e.y}`;
    return (
      <g>
        <path d={d} stroke="#000" strokeWidth={wd * 2.6} fill="none" strokeLinecap="round" opacity={0.16} transform={`translate(${wd * 0.5} ${wd * 0.7})`} />
        <path d={d} stroke="#1B1611" strokeWidth={wd * 1.8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={d} stroke="#8A6A44" strokeWidth={wd} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <ellipse cx={c.x} cy={c.y + 2} rx={86 * bs} ry={20 * bs} fill="#000" opacity={0.24} />
        <g transform={`translate(${c.x} ${c.y - 180 * bs}) scale(${bs})`}><ClothBundle t={0.66} /></g>
      </g>
    );
  }};
  const saulShadow: Char3 = {id: 'saulsh', pos: at3(SAUL_AT.X, SAUL_AT.Z), render: () => null};
  const lx = Math.max(330, Math.min(700, Sf.x)), ly = Math.max(250, Sf.y - 808 * Sf.s);
  return (
    <Frame3D cam={cam} t={t} seed="v3b8" standards={false} extraSet={CAMP_FLOOR} chars={[saulShadow, pair, things, ...campArmy(cam, t, (m) => Math.hypot(m.X - CAMP.X, m.Z - CAMP.Z) < 3.5, [cam])]}
      focus={{back: 2.2, chars: (_d, id) => (id === 'pair' || id === 'saulsh' || id === 'things' ? 0 : 2.2)}}>
      <Svg>
        <Label x={lx} y={ly} text="ISRAEL'S KING" size={72} color="#FFD93B" t={t} at={TR.king - 0.05} />
        <Stamp text="1 SAMUEL 17:38-39" t={t} at={TR.armor} y={430} />
      </Svg>
    </Frame3D>
  );
};

/* ---- THE LEAD-UP (owner: "is there something to add just before, like David preparing to shoot ... it feels it goes straight
   to that"). The voice is not moved. Shooter and target are cut together: the armour (36.02) -> David, the sling turning, his
   eyes on the giant (37.29) -> the one bare spot (38.35) -> the cast (39.63, in the real pause after "forehead") -> the hit. */
export const CUT_B16C = 37.29, CUT_B16D = 39.63, CUT_B17X = 40.46;
/** the release: on "stone"; the stone then needs 0.44 s to cross the valley floor to KO_IMP */
const REL = 40.30;
const CAST_OPEN = 0.36;
/** David and his sling, before and after the release. Before: the loop turns edge-on beside him. For the cast his shoulders
 *  turn toward the giant, so the loop opens up, and the pouch comes up from BEHIND him over the top; it lets go at the top of
 *  the loop, where it travels straight at Goliath (screen-right). After: the arm follows through forward and down, the empty
 *  sling swings on round the fist, and the stone leaves along the tangent. */
const DavidCast: React.FC<{x: number; y: number; s: number; t: number}> = ({x, y, s, t}) => {
  const W = whirl(Math.min(t, REL), W0);
  const open = smooth((t - (REL - CAST_OPEN)) / (CAST_OPEN - 0.04));
  const thR = whirl(REL, W0).th, TAU = 2 * Math.PI;
  const dPhase = ((((-Math.PI / 2 - thR) % TAU) + TAU + Math.PI) % TAU) - Math.PI;   // bring the pouch to the top exactly on REL
  const a = Math.max(0, t - REL);
  const FX = lerp(W.FX, 0.9, open), R = W.R;
  const th = a > 0 ? -Math.PI / 2 + 2.5 * (1 - Math.exp(-a * 11)) : W.th + dPhase * open;
  const fol = easeOut(a / 0.16);
  const hand: P2 = [205 + 52 * fol, -430 + 118 * fol];
  const hw: P2 = [x + hand[0] * s, y + hand[1] * s];
  const behind = a === 0 && open > 0.05 && Math.cos(th) < 0.15;        // coming up behind his back: drawn under him
  const lean = 3.5 * open + 3 * fol;
  const pouch: P2 = [Math.cos(th) * R * FX, Math.sin(th) * R];
  const sling = (
    <g transform={`translate(${hw[0]} ${hw[1]}) scale(${s})`}>
      <SlingCords th={th} R={R} FX={FX} w={1.25} blur={a > 0 ? 0.5 * Math.exp(-a * 8) : W.blur} stone={a === 0} />
      {a === 0 && <path d={`M ${Math.cos(th - 1.1) * R * FX} ${Math.sin(th - 1.1) * R} A ${R * FX} ${R} 0 0 1 ${pouch[0]} ${pouch[1]}`} fill="none" stroke="#FFFFFF" strokeWidth={20} opacity={0.42 * W.blur} strokeLinecap="round" />}
    </g>
  );
  // the stone leaves from the top of the loop, level, toward the giant (drawn slower than life so the eye can follow it out)
  const sx = hw[0] + a * 2700, sy = hw[1] - R * s - a * 45;
  return (
    <g transform={`rotate(${lean} ${x} ${y})`}>
      {a === 0 && <ellipse cx={hw[0]} cy={hw[1]} rx={R * FX * s} ry={R * s} fill="none" stroke="#FFFFFF" strokeWidth={8} opacity={0.2 * W.blur * (1 - 0.6 * open)} />}
      {behind && sling}
      <Rig3 look={DAVID} x={x} y={y} scale={s} t={t} seed={71} holy pose="armsUp" hands={{l: DAV_HANG_L, r: hand}} handShape={{r: 'fist', l: 'relaxed'}} fl={DAV_LIFE} hemAt={x}
        turn={0.2 + 0.25 * open} turnMode="threeQuarter" light={SUN} formLight bounce="#D8C49A" />
      {!behind && sling}
      {a > 0 && sx < 1400 && (
        <g>
          <path d={`M ${sx} ${sy} L ${Math.max(hw[0], sx - 230)} ${sy + 3}`} stroke="#FFFFFF" strokeWidth={16} strokeLinecap="round" opacity={0.5} />
          <Stone x={sx} y={sy} s={2.2} rot={t * 900} />
        </g>
      )}
    </g>
  );
};
/* ---- B16ax (36.02 -> 37.29): all that bronze, the scan a little quicker so it is done before the cut to David ---- */
export const B16ax: React.FC<ShotProps> = ({t}) => {
  const k = sineEase((t - (T.all - 0.1)) / 1.45);
  const cam = lookCam(bodyAt(on(GOL_C, 1.6), -26, distFor(4.6, 35), 1.5), on(GOL_C, lerp(2.2, 1.6, k)), 35, [0.56, 0.42]);
  const scan = clamp((t - (T.all - 0.05)) / 1.2);
  return (
    <Frame3D cam={cam} t={t} seed="v3b16a" grade="trial" chars={[goliathChar(cam, t, GOL_C, {rigX: {life: {blink: 0}, blinks: false}, extra: (x, y, s) => {
      const top = y - 720 * s, bot = y - 40 * s, sy = lerp(top, bot, scan);
      return (
        <g opacity={Math.sin(Math.PI * scan)}>
          <defs><linearGradient id="v4b16scan" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#FFE680" stopOpacity={0} /><stop offset="0.25" stopColor="#FFE680" stopOpacity={1} />
            <stop offset="0.75" stopColor="#FFE680" stopOpacity={1} /><stop offset="1" stopColor="#FFE680" stopOpacity={0} /></linearGradient></defs>
          {scan > 0 && scan < 1 && <rect x={x - 260 * s} y={sy - 6} width={520 * s} height={12} fill="url(#v4b16scan)" opacity={0.35} style={{filter: 'blur(4px)'}} />}
          {scan > 0 && scan < 1 && <rect x={x - 260 * s} y={sy - 1.5} width={520 * s} height={3} fill="url(#v4b16scan)" />}
        </g>
      );
    }}), bearerChar(cam, t, BEAR_C, {turn: 0.2}), ...armyChars(cam, t, {israel: false})]}>
      <Svg><Label x={540} y={1060} text="ALL BRONZE…" size={88} color="#FFFFFF" t={t} at={T.all + 0.1} /></Svg>
    </Frame3D>
  );
};
/* ---- B16c (37.29 -> 38.35): David. The sling is already turning; his eyes are on the giant. A slow push, level with him. ---- */
export const B16c: React.FC<ShotProps> = ({t}) => {
  const k = sineEase((t - CUT_B16C) / (38.35 - CUT_B16C));
  const cam = frameFig(DAV, H_DAV, 34, 1.25, 50, lerp(1440, 1540, k), lerp(372, 352, k), 0.3);
  const dav = hero('david', DAV.X, DAV.Z, H_DAV, (x, y, s) => <DavidCast x={x} y={y} s={s} t={t} />, {cam});
  return <Frame3D cam={cam} t={t} seed="v4b16c" grade="revelation" chars={[dav, ...armyChars(cam, t)]} focus={{back: 2.2, chars: (_d, id) => (id === 'david' ? 0 : 2.2)}} />;
};
/* ---- B16d (39.63 -> 40.46): the cast. Closer, from the same side; the stone leaves on "stone" and is seen going. ---- */
export const B16d: React.FC<ShotProps> = ({t}) => {
  const k = sineEase((t - CUT_B16D) / (CUT_B17X - CUT_B16D));
  const cam = frameFig(DAV, H_DAV, 26, 1.3, 65, lerp(1240, 1290, k), lerp(430, 420, k), 0.19);
  const dav = hero('david', DAV.X, DAV.Z, H_DAV, (x, y, s) => <DavidCast x={x} y={y} s={s} t={t} />, {cam});
  return <Frame3D cam={cam} t={t} seed="v4b16d" grade="revelation" close particles={null} chars={[dav, ...armyChars(cam, t)]} focus={{back: 3, chars: (_d, id) => (id === 'david' ? 0 : 3)}} />;
};
