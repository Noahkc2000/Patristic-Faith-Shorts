/* David and Goliath — "the spot the armor missed" (docs/goliath/script.md; 1 Samuel 17).
   Opener family: flash-forward (frame 0 = Goliath in his bronze; the first cut = the same giant, closer, the proof; then a
   glimpse of the end — one stone flying at his helmet — and a rewind). Structure: ledger-count (the tale of the tape fills in;
   the viewer counts the five stones). Re-hook at 60 %: "But a sling is no stick." Answer at 73 %: "his forehead". Second
   turn: David never credited the sling. Payoff = the verse "The battle is the Lord's" (1 Sam 17:47).
   No gore anywhere: no wound, no beheading (17:51 is not narrated); the fall is told by the dust, the helmet and the spear. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Cam} from '../components/Cam';
import {CharacterRig} from '../engine/CharacterRig';
import {Look} from '../characters/Person';
import {FONT, Label, SERIF, Stamp, Wrap, clamp, lerp, smooth} from '../joseph/JosephScenes';
import {PovHand} from '../war/WarScenes';
import {BEARER, DAVID, DAVID_ARMED, GOLIATH, SAUL, SOLDIERS} from './GoliathCast';
import {BreadBundle, Elah, GiantSpear, HangingSling, HelmetProp, Lift, Ledger, RockLump, RoundShield, Sling, Staff, Stone, Terebinth, keyed, rnd} from './GoliathSets';
import {GOLIATH_TOTAL, ShotProps, T} from './goliathTimes';
import {makeFaceLife} from '../engine/face/FaceLife';
import {WIND_PRESETS, makeWind} from '../engine/secondary/WindField';
import {dustPlume, impactSpec, topple, toppleDuration} from '../engine/secondary/ImpactKit';
import {GAIT_STYLES, personWalk, rigGait} from '../engine/motion/Gait';
import {crowdAt} from '../engine/motion/Crowd';
import {plantedStride} from '../engine/PhysicsEngine';

const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>{children}</svg>
);
type Acting = React.ComponentProps<typeof CharacterRig>['acting'];
type P2 = [number, number];

/* ---------------- v2 (2026-12-18 pro-animation remake): shared life for every figure ----------------
   • poseBlend 'inertial' on every rig (a new pose blends from where the arms/face ARE — no pops)
   • ONE wind for the valley (a breeze off the coastal plain = from the Philistine side, screen-right → left): every tunic hem
     trails it by the same gusts, the grass and reeds bend with it (WindField)
   • FaceLife on every face that is close enough to read: blinks by state (Goliath's slow contemptuous lids, David's focus before
     the throw), eye jumps with the head following 1 frame later, breathing, emotions by name (scorn, determination, humility) */
type FL = ReturnType<typeof makeFaceLife>;
type RigP = React.ComponentProps<typeof CharacterRig>;
const WIND = makeWind({...WIND_PRESETS.breeze, dir: 180, seed: 17});
/** tunic-hem trail (deg) in the shared wind at screen x */
const hem = (t: number, x: number) => -1.3 * WIND.speed(t, x);
const Rig: React.FC<RigP & {fl?: FL; hemAt?: number}> = ({fl, hemAt, ...p}) => {
  const f = fl?.at(p.t);
  const life = {poseBlend: 'inertial' as const, ...(hemAt !== undefined ? {hemLag: hem(p.t, hemAt)} : {}), ...(f?.life ?? {}), ...(p.life ?? {})};
  if (!f || !fl) return <CharacterRig {...p} life={life} />;
  return <CharacterRig {...p} {...fl.rigFlags} acting={[[-1, 'neutral', 0.3]] as Acting} aim={f.aim} turn={(p.turn ?? 0) + f.turn}
    pitch={(p.pitch ?? 0) + f.pitch} tilt={(p.tilt ?? 0) + f.tilt} headAdd={f.headAdd} facePost={f.facePost} life={life} />;
};

const SUN = {color: '#FFE2B0', angle: 135, strength: 0.75};   // late-morning sun from the upper left
const WARM = {color: '#FFC98A', angle: 130, strength: 0.8};
const easeIn = (u: number) => clamp(u) ** 3;
const easeOut = (u: number) => 1 - (1 - clamp(u)) ** 3;
/** forehead of a rig standing at (x, y) with scale s (rig units: the bare strip under the bronze brim) */
const FORE_Y = -630;
const forehead = (x: number, y: number, s: number): P2 => [x, y + FORE_Y * s];
/** an impact shake 3–6 px decaying over 5 frames (as a Cam shake event) */
const hit = (at: number, px = 5): [number, number, number] => [at, px, 5];

/* ============================== S1 HOOK (0 → CUT1): Goliath in 125 lb of bronze, low angle, plants his spear on "hundred" ============================== */
export const CUT1 = 1.8;    // SNAP hook (variation: the last 3 videos used 'standard')

/* ---- face lives (pro-animation STEP 4). Targets are each shot's own eyeline; the engine adds the real eye jumps, holds and blinks */
const UNTIL = GOLIATH_TOTAL + 1;
const GOL_LIFE = makeFaceLife({
  facing: 1,
  gaze: {seed: 'goliath', headShare: 0.35, until: UNTIL,
    targets: {you: [0, 0.02], coat: [0.1, 0.04], s2: [0.25, 0], s3: [0.2, 0.02], s4: [-0.4, 0], s9: [-0.5, 0.45], s12: [0.1, 0.08], s13: [0.3, 0]},
    segments: [[-1, 'stare', {target: 'you'}], [CUT1, 'attend', {target: 'coat'}], [T.one1 - 0.05, 'attend', {target: 's2'}], [T.helmet - 0.1, 'attend', {target: 's3'}],
      [T.forty - 0.1, 'attend', {target: 's4'}], [T.scoffed - 0.1, 'attend', {target: 's9'}], [T.all - 0.1, 'stare', {target: 's12'}], [T.sank - 0.1, 'stare', {target: 's13'}]]},
  blink: {seed: 'goliath', modes: [[-1, 'contempt']], until: UNTIL},
  breath: {seed: 'goliath', modes: [[-1, 'calm']], until: UNTIL},
  emotion: {keys: [[-1, 'scorn', 0.75], [CUT1, 'scorn', 0.6], [T.dog - 0.1, 'scorn', 1], [T.but1, 'scorn', 0.65]]},
});
const DAV_LIFE = makeFaceLife({
  facing: 1, holy: true,
  gaze: {seed: 'david', holy: true, headShare: 0.6, until: UNTIL,
    targets: {s6: [0.4, -0.05], s7: [0.05, -0.12], helm: [0.05, 0.35], s10: [0.6, -0.05], s14: [0.25, 0], up: [0.1, -0.45], up2: [0.15, -0.55]},
    segments: [[-1, 'attend', {target: 's6'}], [T.king - 0.1, 'attend', {target: 's7'}], [T.off + 0.25, 'attend', {target: 'helm'}],
      [T.but1 - 0.1, 'stare', {target: 's10'}], [T.never - 0.1, 'attend', {target: 's14'}], [T.thanked + 0.2, 'stare', {target: 'up'}], [T.already - 0.1, 'attend', {target: 'up2'}]]},
  blink: {seed: 'david', modes: [[-1, 'rest'], [T.but1 - 0.1, 'focus'], [T.never - 0.1, 'peace']], until: UNTIL},
  breath: {seed: 'david', modes: [[-1, 'calm']], until: UNTIL},
  emotion: {keys: [[-1, 'hope', 0.45], [T.david1, 'determination', 0.45], [T.king, 'confusion', 0.4], [T.off, 'determination', 0.55],
    [T.but1, 'determination', 0.75], [T.thanked, 'humility', 0.7], [T.battle, 'determination', 0.8]]},
});
const SAUL_LIFE = makeFaceLife({
  facing: 1,
  gaze: {seed: 'saul', headShare: 0.5, until: UNTIL, targets: {d: [0, 0.4]}, segments: [[-1, 'attend', {target: 'd'}]]},
  blink: {seed: 'saul', modes: [[-1, 'rest']], until: UNTIL},
  breath: {seed: 'saul', modes: [[-1, 'calm']], until: UNTIL},
  emotion: {keys: [[-1, 'hope', 0.45]]},
});
const PLANT = 1.0;
/** the spear hand: raised (carried) → driven down into the ground on PLANT (accelerating), a small rebound, rest */
const plantHand = (t: number): P2 => {
  const y = t < PLANT - 0.35 ? -420 : t < PLANT ? lerp(-420, -330, easeIn((t - (PLANT - 0.35)) / 0.35)) : -330 - 8 * Math.exp(-(t - PLANT) * 9) * Math.cos((t - PLANT) * 20);
  return [128, y];
};
const GOL_S1 = {x: 560, y: 1930, s: 1.3};
const DustBurst: React.FC<{t: number; at: number; x: number; y: number; s?: number; n?: number}> = ({t, at, x, y, s = 1, n = 9}) => {
  const u = t - at;
  if (u < 0 || u > 1.4) return null;
  const k = easeOut(u / 1.1);
  return (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const a = -Math.PI * (0.08 + 0.84 * (i / (n - 1)));
        const d = (40 + rnd(i) * 70) * k * s;
        return <ellipse key={i} cx={x + Math.cos(a) * d * 1.6} cy={y + Math.sin(a) * d * 0.55 - 10 * k * s} rx={(24 + 40 * k) * s} ry={(14 + 22 * k) * s} fill="#D8C8A4" opacity={0.6 * (1 - u / 1.4)} style={{filter: 'blur(5px)'}} />;
      })}
    </g>
  );
};
/** a ~10 kg spear (7 kg iron head + a beam shaft) driven ~3 m/s into packed dirt: impactSpec sizes the shake (≈ 3 px) */
const PLANT_HIT = impactSpec({massKg: 10, speed: 3, material: 'wood'});
/** ground dust that ROLLS OUT low along the ground first (a gravity current), then lifts, grows and thins (ImpactKit.dustPlume),
 *  drifting with the shared wind */
const Plume: React.FC<{t: number; at: number; x: number; y: number; seed: number; power?: number; scale?: number; count?: number; life?: number; dir?: number}> = ({t, at, x, y, seed, power = 1, scale = 1, count = 16, life = 1.8, dir = 0}) => {
  const puffs = dustPlume({seed, tSince: t - at, x, groundY: y, count, power, scale, life, dir, drift: WIND.drift(t, [x, y])[0]});
  return <g>{puffs.map((p, i) => <ellipse key={i} cx={p.x} cy={p.y} rx={p.r * 1.5} ry={p.r} fill="#D8C8A4" opacity={p.alpha} style={{filter: 'blur(4px)'}} />)}</g>;
};
export const S1Picture: React.FC<{t: number}> = ({t}) => {
  const h = plantHand(t);
  const butt: P2 = [GOL_S1.x + (h[0] + 0) * GOL_S1.s, GOL_S1.y + (h[1] + 300) * GOL_S1.s];
  return (
    <Wrap t={t} seed="g1" grade="neutral" light={SUN} particles="dust">
      <Svg>
        <Cam t={t} keys={[{t: 0, x: 560, y: 1000, z: 1.3}, {t: CUT1, x: 556, y: 985, z: 1.42, ease: 'sine'}]} shake={[hit(PLANT, PLANT_HIT.shakePx)]}><Lift dy={190}>
          <Elah t={t} view="floor" armies={0.85} />
          <Rig look={GOLIATH} x={GOL_S1.x} y={GOL_S1.y} scale={GOL_S1.s} t={t} seed={41} pose="spear" hands={{l: [-112, -250], r: h}} fl={GOL_LIFE} hemAt={GOL_S1.x}
            hold={{r: <GiantSpear up={760} down={300} />}} light={SUN} formLight bounce="#D8C49A" lightWrap="#CFE0EE" />
          <Plume t={t} at={PLANT} x={butt[0]} y={Math.min(butt[1], GOL_S1.y + 20)} seed={1} power={1.1} scale={2.2} />   {/* rolls out along the ground where the butt strikes */}
        </Lift>
        </Cam>
      </Svg>
    </Wrap>
  );
};
export const S1: React.FC<ShotProps> = ({t}) => <S1Picture t={t} />;

/* ============================== S1b (CUT1 → T.one1): the same giant, closer — the coat of bronze scales, its weight ============================== */
export const S1b: React.FC<ShotProps> = ({t}) => (
  <Wrap t={t} seed="g1b" grade="neutral" light={SUN} particles="dust">
    <Svg>
      <Cam t={t} keys={[{t: CUT1, x: 560, y: 1440, z: 2.1}, {t: T.one1, x: 566, y: 1430, z: 2.22, ease: 'sine'}]}><Lift dy={200}>
        <Elah t={t} view="floor" armies={0.85} />
        <Rig look={GOLIATH} x={GOL_S1.x} y={GOL_S1.y} scale={GOL_S1.s} t={t} seed={41} pose="spear" hands={{l: [-112, -250], r: [128, -330]}} fl={GOL_LIFE} hemAt={GOL_S1.x}
          hold={{r: <GiantSpear up={760} down={300} />}} light={SUN} formLight bounce="#D8C49A" />
      </Lift>
        </Cam>
      <Label x={540} y={400} text="5,000 SHEKELS" size={104} color="#FFD93B" t={t} at={T.bronze1 - 0.05} />
      <Label x={540} y={520} text="≈ 125 LB OF BRONZE" size={62} color="#FFFFFF" t={t} at={T.bronze1 + 0.2} />
      <Stamp text="1 SAMUEL 17:5" t={t} at={T.armor1} y={630} />
    </Svg>
  </Wrap>
);

/* ============================== S2 (T.one1 → T.helmet): flash-forward — one stone flies at his head … freeze … rewind ============================== */
const GOL_CU = {x: 540, y: 1960, s: 1.55};
/** the stone's path in the close-up: from off the right edge toward the bare forehead */
const stonePath = (u: number, to: P2): P2 => [lerp(-160, to[0] - 6, u), lerp(1250, to[1], u) - Math.sin(u * Math.PI) * 26];
export const S2: React.FC<ShotProps> = ({t}) => {
  const fh = forehead(GOL_CU.x, GOL_CU.y, GOL_CU.s);
  const t0 = T.one1 + 0.15, tf = T.spot1;          // fly, then freeze a hand's width away
  const rw = T.missed + 0.25;                       // rewind
  let u = t < t0 ? 0 : t < tf ? easeOut((t - t0) / (tf - t0)) * 0.55 : 0.55 + Math.sin((t - tf) * 18) * 0.003;
  if (t > rw) u = Math.max(0, 0.55 - easeIn((t - rw) / 0.22) * 0.55);
  const p = stonePath(u, fh);
  const flying = (t > t0 && t < tf) || t > rw;
  const freeze = t >= tf && t <= rw;
  return (
    <Wrap t={t} seed="g2" grade="neutral" light={SUN} particles={null}>
      <Svg>
        <Cam t={t} keys={[{t: T.one1 - 0.1, x: 500, y: fh[1] + 90, z: 1.26}, {t: T.helmet, x: 488, y: fh[1] + 70, z: 1.33, ease: 'sine'}]}>
          <Elah t={freeze ? tf : t} view="floor" armies={0.85} />
          <Rig look={GOLIATH} x={GOL_CU.x} y={GOL_CU.y} scale={GOL_CU.s} t={freeze ? tf : t} seed={41} pose="spear" hands={{l: [-112, -250], r: [128, -330]}} fl={GOL_LIFE} hemAt={GOL_CU.x}
            hold={{r: <GiantSpear up={760} down={300} />}} light={SUN} formLight />
          {(flying || freeze) && <path d={`M ${p[0]} ${p[1]} L ${p[0] - 230} ${p[1] + 30}`} stroke="#FFFFFF" strokeWidth={22} strokeLinecap="round" opacity={0.5} />}
          {t > t0 && u > 0.001 && <Stone x={p[0]} y={p[1]} s={2.3} rot={freeze ? tf * 900 : t * 900} />}
        </Cam>
        {freeze && <rect x={0} y={0} width={1080} height={1920} fill="#0A1420" opacity={0.18} />}
        {freeze && <Label x={540} y={430} text="1 STONE" size={110} color="#FFD93B" t={t} at={tf} />}
      </Svg>
      {t > rw && <AbsoluteFill style={{background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(2px)'}} />}
    </Wrap>
  );
};

/* ============================== S3 (T.helmet → T.forty): the tale of the tape fills in ============================== */
const GOL_S3 = {x: 430, y: 1830, s: 0.92};
export const S3: React.FC<ShotProps> = ({t}) => (
  <Wrap t={t} seed="g3" grade="neutral" light={SUN} particles="dust">
    <Svg>
      <Cam t={t} keys={[{t: T.helmet - 0.1, x: 560, y: 1160, z: 1.04}, {t: T.forty, x: 540, y: 1180, z: 1.1, ease: 'sine'}]}>
        <Elah t={t} view="floor" armies={0.85} />
        <Rig look={GOLIATH} x={GOL_S3.x} y={GOL_S3.y} scale={GOL_S3.s} t={t} seed={41} pose="spear" hands={{l: [-112, -250], r: [128, -330]}}
          hold={{r: <GiantSpear up={760} down={300} glow={smooth((t - T.spear) / 0.2) * (1 - smooth((t - T.forty + 0.3) / 0.3))} />}}
          fl={GOL_LIFE} hemAt={GOL_S3.x} light={SUN} formLight bounce="#D8C49A" />
        {/* helmet glints when it is named */}
        {(() => { const k = smooth((t - T.helmetW + 0.1) / 0.15) * (1 - smooth((t - T.iron) / 0.3)); const hy = GOL_S3.y - 690 * GOL_S3.s;
          return k > 0.01 ? <ellipse cx={GOL_S3.x} cy={hy} rx={150 * GOL_S3.s} ry={80 * GOL_S3.s} fill="none" stroke="#FFD93B" strokeWidth={10} opacity={k} /> : null; })()}
      </Cam>
      <Ledger t={t} x={70} y={250} w={940} title="GOLIATH'S GEAR" at={T.helmet - 0.12} source="1 Samuel 17:5–7"
        rows={[{label: 'COAT · BRONZE', value: '125 LB', at: T.helmet - 0.05, hot: true}, {label: 'HELMET', value: 'BRONZE', at: T.helmetW}, {label: 'SPEAR TIP · IRON', value: '15 LB', at: T.fifteen, hot: true}]} />
    </Svg>
  </Wrap>
);

/* ---- walks (pro-animation STEP 3 + the 2026-12-18 audit): real cadence and step, arms that swing ≈ ±12° (PERSON_ARM_K),
   reduced by what the hand carries; the figure moves at EXACTLY walkSpeed·scale px/s so planted feet never slide ---- */
type PW = ReturnType<typeof personWalk>;
/** Goliath: ~57 kg of bronze on him — slower, heavier steps, a bigger hip bob, a small forward lean; the spear hand carries */
const W_GOL = personWalk(rigGait({...GAIT_STYLES.normal, speed: 1.0, cadence: 96, arm: 0.8, lean: 3, bob: 1.25, lift: 0.8}), {load: 0.5});
/** an explicit hand target that still rides the walk: the arm swings opposite its own leg (×k: 1 free … 0.3 loaded) */
const walkHands = (t: number, W: PW, seed: number, base: {l: P2; r: P2}, k: {l: number; r: number}, amt = 1) => {
  const st = plantedStride(t, {speed: W.walkSpeed, stepsPerSec: W.stepsPerSec, seed, duty: W.stride.duty, liftH: W.stride.liftH});
  const a = W.stride.arm * amt;
  return {l: [base.l[0] + st.armL * a * k.l, base.l[1] - Math.abs(st.armL * a * k.l) * 0.25] as P2,
    r: [base.r[0] + st.armR * a * k.r, base.r[1] - Math.abs(st.armR * a * k.r) * 0.25] as P2};
};
const walkLife = (W: PW, k = 1) => ({stepsPerSec: W.stepsPerSec, stride: {...W.stride, k}});

/* ============================== S4 (T.forty → T.nobody): the valley — forty days he walks out and dares Israel ============================== */
export const S4: React.FC<ShotProps> = ({t}) => {
  const day = Math.max(1, Math.min(40, Math.round(1 + 39 * easeIn((t - T.forty) / (T.nobody - 0.4 - T.forty)))));
  // constant speed: Goliath's screen speed = walkSpeed × scale (≈ 1 m/s for a 2.9 m man — the old shot slid 0.35 m/s: a glide)
  const G_S = 0.52, B_S = 0.4, v = W_GOL.walkSpeed * G_S, t0 = T.forty - 0.1;
  const gx = 1010 - v * (t - t0);
  // the bearer keeps the same ground speed with his own shorter legs (more steps per second)
  const W_B = {...W_GOL, walkSpeed: W_GOL.walkSpeed * G_S / B_S, stepsPerSec: W_GOL.stepsPerSec * 1.12, stride: {...W_GOL.stride, arm: W_GOL.stride.arm * 0.6}};
  return (
    <Wrap t={t} seed="g4" grade="neutral" light={SUN} particles="dust">
      <Svg>
        <Cam t={t} keys={[{t: T.forty - 0.1, x: 700, y: 1150, z: 1.02}, {t: T.nobody, x: 540, y: 1180, z: 1.12, ease: 'sine'}]}><Lift dy={430}>
          <Elah t={t} view="wide" />
          {/* the shield-bearer goes before him (17:7, 41) */}
          <Rig look={BEARER} x={gx - 150} y={1640} scale={B_S} t={t} seed={52} flip walking walkSpeed={W_B.walkSpeed} life={walkLife(W_B)} hemAt={gx - 150}
            hands={walkHands(t, W_B, 52, {l: [60, -330], r: [90, -320]}, {l: 0.25, r: 0.25})}
            hold={{r: <g transform="translate(40 -10)"><RoundShield r={150} /></g>}} aim={[-0.3, 0]} acting={[[-1, 'neutral', 0.4]] as Acting} light={SUN} />
          <Rig look={GOLIATH} x={gx} y={1660} scale={G_S} t={t} seed={41} flip walking walkSpeed={W_GOL.walkSpeed} life={walkLife(W_GOL)} pose="spear"
            hands={walkHands(t, W_GOL, 41, {l: [-112, -250], r: [128, -330]}, {l: 1, r: 0.3})} fl={GOL_LIFE} hemAt={gx}
            hold={{r: <GiantSpear up={760} down={300} />}} light={SUN} />
        </Lift>
        </Cam>
        <Label x={540} y={420} text={`DAY ${day}`} size={120} color="#FFD93B" t={t} at={T.forty - 0.05} />
        <Label x={540} y={530} text="MORNING AND EVENING" size={50} color="#FFFFFF" t={t} at={T.days} />
        <Stamp text="1 SAMUEL 17:16" t={t} at={T.days + 0.3} y={620} />
      </Svg>
    </Wrap>
  );
};

/* ============================== S5 (T.nobody → T.then): Israel's men step back ============================== */
export const S5: React.FC<ShotProps> = ({t}) => {
  // they don't slide backwards (that would skate the feet): each man RECOILS — weight back onto the rear foot, a lean away,
  // eyes on the giant — at his own reaction time (crowdAt: 0.15–0.3 s latency + spread; nobody in sync)
  const react = [{at: T.went - 0.25, kind: 'recoil' as const, origin: [1400, 1300] as P2, strength: 1}];
  return (
    <Wrap t={t} seed="g5" grade="exile" light={SUN} particles="dust">
      <Svg>
        <Cam t={t} keys={[{t: T.nobody - 0.1, x: 540, y: 1240, z: 1.45}, {t: T.then, x: 520, y: 1250, z: 1.52, ease: 'sine'}]}><Lift dy={200}>
          <Elah t={t} view="israel" armies={0.6} />
          {/* the giant, far across the valley: what they are looking at */}
          <Rig look={GOLIATH} x={860} y={1330} scale={0.16} t={t} seed={41} flip pose="spear" hold={{r: <GiantSpear up={760} down={300} />}} aim={[-0.4, 0]} acting={[[-1, 'contempt', 0.6]] as Acting} light={SUN} shadow={false} />
          {[2, 0, 3, 1].map((i) => {
            const l = SOLDIERS[i];
            const x0 = [250, 470, 690, 860][i];
            const y = [1520, 1640, 1545, 1690][i];
            const sc = [0.42, 0.56, 0.43, 0.6][i];
            const c = crowdAt(i, t, {seed: 5, pos: [x0, y], speakerLook: 0.5, reactions: react});
            const x = x0 + c.dx * 2.2 * sc;
            return <g key={i} transform={`rotate(${c.lean * 0.6} ${x} ${y})`}>
              <Rig look={l} x={x} y={y} scale={sc} t={t} seed={60 + i} turn={0.35} turnMode="threeQuarter" pose="spear" hemAt={x}
                hold={{r: <GiantSpear up={330} down={200} />}} aim={[0.5, 0.12 + c.lookY * 0.2]} tilt={c.tilt * 0.5}
                acting={[[-1, 'concern', 0.5], [T.went - 0.25 + 0.15 + (i * 0.618) % 0.3, 'fear', 0.55]] as Acting} light={SUN} formLight /></g>;
          })}
        </Lift>
        </Cam>
      </Svg>
    </Wrap>
  );
};

/* ============================== S6 (T.then → T.king): a young shepherd named David shows up ============================== */
export const S6: React.FC<ShotProps> = ({t}) => {
  // a real walk that STOPS: constant speed, then a linear slow-down over the last 0.45 s while the stride shrinks to feet-together
  const W_D = personWalk(rigGait('normal'), {load: 0.4}), S_D = 0.62, v = W_D.walkSpeed * S_D;
  const tS = T.king - 0.5, D = 0.45, xEnd = 560;
  const u = clamp((t - (tS - D)) / D);
  const x = t <= tS - D ? xEnd - v * D / 2 - v * (tS - D - t) : xEnd - v * D / 2 + v * D * (u - u * u / 2);
  const k = t <= tS - D ? 1 : 1 - smooth(u);
  // the staff (right hand) goes forward with the LEFT foot, like a walking stick; the bread hand swings less (it carries)
  const hands = walkHands(t, W_D, 71, {l: [-104, -250], r: [132, -330]}, {l: 0.45, r: 0.6}, k);
  return (
    <Wrap t={t} seed="g6" grade="neutral" light={SUN} particles="dust">
      <Svg>
        <Cam t={t} keys={[{t: T.then - 0.1, x: 480, y: 1260, z: 1.45}, {t: T.king, x: 600, y: 1250, z: 1.52, ease: 'sine'}]}>
          <Elah t={t} view="israel" armies={0.7} />
          <Terebinth x={880} y={1600} s={1.0} t={t} seed={4} />
          <Rig look={DAVID} x={x} y={1680} scale={S_D} t={t} seed={71} holy walking={t < tS} walkSpeed={W_D.walkSpeed} life={walkLife(W_D, k)} pose="staff"
            hold={{r: <Staff up={330} down={360} />, l: <g transform="translate(0 40)"><BreadBundle /></g>}} hands={hands} fl={DAV_LIFE} hemAt={x}
            light={SUN} formLight bounce="#D8C49A" />
        </Cam>
        <Label x={540} y={420} text="DAVID" size={130} color="#FFD93B" t={t} at={T.david1 - 0.05} />
        <Label x={540} y={530} text="A SHEPHERD" size={56} color="#FFFFFF" t={t} at={T.david1 + 0.2} />
      </Svg>
    </Wrap>
  );
};

/* ============================== S7 (T.king → T.took): King Saul — a head taller than anyone (1 Sam 9:2) — sets his own helmet on him ============================== */
/** rig units: the bronze helmet's brim centre above a head (Person coords → CharacterRig scale), and its half-width */
const HELM_Y = -700, HELM_W = 128;
export const S7: React.FC<ShotProps> = ({t}) => {
  const D = {x: 540, y: 1700, s: 0.82}, S = {x: 540, y: 1470, s: 1.05};
  const land = T.armorS + 0.2;
  const k = 1 - smooth((t - (T.king - 0.1)) / (land - T.king + 0.1));      // 1 = held up above his head, 0 = on
  const rel = smooth((t - land - 0.25) / 0.45);                              // Saul lets go and steps back a little
  const hw: P2 = [D.x, D.y + (HELM_Y - 220 * k) * D.s];
  const toS = (w: P2): P2 => [(w[0] - S.x) / S.s, (w[1] - S.y) / S.s];
  // the wrist sits just inside the brim edge and a little below it, so the hand (which extends ~60 units along the forearm)
  // lies ON the sides of the bowl, holding it — never a fist floating beside or above the helmet
  const L = toS([hw[0] - HELM_W * 0.9 * D.s, hw[1] + 30 * D.s]), R = toS([hw[0] + HELM_W * 0.9 * D.s, hw[1] + 30 * D.s]);
  // letting go: the hands open and swing OUT past the helmet first, then down to his sides — never down across David's face
  const out = Math.sin(rel * Math.PI) * 70;
  const hands = {l: [lerp(L[0], -104, rel) - out, lerp(L[1], -232, rel)] as P2, r: [lerp(R[0], 104, rel) + out, lerp(R[1], -232, rel)] as P2};
  // seen from the front his hands are almost level with his own shoulders (in life they are ~40 cm IN FRONT of him), so the
  // plain IK can't fold the arm that tight and shoves the hand aside: explicit elbows, down and a little out, both bones
  // foreshortened toward the camera — how anyone holds a thing up in front of the face
  // (letting go, the elbows ease back to a relaxed hang — explicit all the way, so the arm never jumps between two solvers)
  const eK = smooth(clamp(rel / 0.9));
  const holdE = {l: [L[0] - 46, L[1] + 118] as P2, r: [R[0] + 46, R[1] + 118] as P2};
  const sElb = {l: [lerp(holdE.l[0], -100, eK), lerp(holdE.l[1], -318, eK)] as P2, r: [lerp(holdE.r[0], 100, eK), lerp(holdE.r[1], -318, eK)] as P2};
  return (
    <Wrap t={t} seed="g7" grade="neutral" light={SUN} particles="dust">
      <Svg>
        <Cam t={t} keys={[{t: T.king - 0.1, x: 540, y: 1150, z: 1.2}, {t: T.took, x: 548, y: 1170, z: 1.26, ease: 'sine'}]}>
          <Elah t={t} view="israel" armies={0.5} />
          {/* while he holds it, Saul's hands wrap the SIDES of the bowl, in front of it: his arms are drawn over David + the
              helmet (layer "arms"); once they are back at his sides he is drawn whole again, behind David */}
          <Rig look={SAUL} x={S.x} y={S.y - rel * 10} scale={S.s} t={t} seed={81} hands={hands} elbows={sElb} handShape={{l: rel > 0.5 ? 'relaxed' : 'grip', r: rel > 0.5 ? 'relaxed' : 'grip'}}
            fl={SAUL_LIFE} hemAt={S.x} light={SUN} formLight {...(rel < 0.5 ? {layer: 'body' as const} : {})} />
          <Rig look={{...DAVID_ARMED, headLift: k} as Look} x={D.x} y={D.y} scale={D.s} t={t} seed={71} holy
            fl={DAV_LIFE} hemAt={D.x} pitch={-0.15 * k} light={SUN} formLight />
          {rel < 0.5 && <Rig look={SAUL} x={S.x} y={S.y - rel * 10} scale={S.s} t={t} seed={81} hands={hands} elbows={sElb} handShape={{l: rel > 0.5 ? 'relaxed' : 'grip', r: rel > 0.5 ? 'relaxed' : 'grip'}}
            fl={SAUL_LIFE} light={SUN} formLight layer="arms" feetHidden shadow={false} />}
        </Cam>
        <Label x={540} y={250} text="KING SAUL'S OWN" size={80} color="#FFD93B" t={t} at={T.king - 0.05} />
        <Stamp text="1 SAMUEL 17:38" t={t} at={T.armorS} y={1470} />
      </Svg>
    </Wrap>
  );
};

/* ============================== S7b (T.took → T.chose): David lifts it off — "I cannot go with these" (17:39) ============================== */
export const S7b: React.FC<ShotProps> = ({t}) => {
  const D = {x: 540, y: 1840, s: 1.0};
  // 1) hands rise to the brim (the rig's short cartoon arms reach the brim with the elbows out); 2) a small lift;
  // 3) the helmet comes down and forward and he holds it in front of his chest, looking at it — "I cannot go with these" (17:39)
  const a0 = T.took - 0.1, a1 = T.took + 0.35, a2 = T.off + 0.05, a3 = T.off + 0.6;
  const reach = smooth((t - a0) / (a1 - a0));
  const lift = smooth((t - a1) / (a2 - a1));
  const down = smooth((t - a2) / (a3 - a2));
  const brimY = -598;                               // the helmet's brim (rig units) while it sits on his head
  const held = lift > 0.02;
  const hy = brimY - 18 * lift + (-330 - brimY + 18) * down;   // brim height of the carried helmet
  const hx = 0;
  const hw = HELM_W + 10 * down;
  const rest: P2 = [-104, -232];
  const hands = {l: [lerp(rest[0], hx - hw, reach), lerp(rest[1], hy + 8, reach)] as P2, r: [lerp(-rest[0], hx + hw, reach), lerp(rest[1], hy + 8, reach)] as P2};
  return (
    <Wrap t={t} seed="g7b" grade="neutral" light={SUN} particles="dust">
      <Svg>
        <Cam t={t} keys={[{t: T.took - 0.1, x: 560, y: 1300, z: 1.5}, {t: T.chose, x: 552, y: 1280, z: 1.56, ease: 'sine'}]}>
          <Elah t={t} view="israel" armies={0.5} />
          <Rig look={{...DAVID_ARMED, helm: held ? undefined : 'bronze'} as Look} x={D.x} y={D.y} scale={D.s} t={t} seed={71} holy pose="armsUp"
            hands={hands} handShape={{l: reach > 0.6 ? 'grip' : 'relaxed', r: reach > 0.6 ? 'grip' : 'relaxed'}} fl={DAV_LIFE} hemAt={D.x}
            light={SUN} formLight />
          {held && <HelmetProp x={D.x + hx * D.s} y={D.y + (hy + 10) * D.s} s={D.s} sy={1.2} rot={-6 * down} />}
        </Cam>
      </Svg>
    </Wrap>
  );
};

/* ============================== S8 (T.chose → T.scoffed): five smooth stones from the brook — count along ============================== */
export const S8: React.FC<ShotProps> = ({t}) => {
  const drops = [T.chose + 0.1, T.sling1 + 0.15, T.five, T.five + 0.5, T.stones + 0.1];
  const bag: P2 = [330, 1520];
  // the hand cycles: water (pick) → over the bag (drop)
  let wrist: P2 = [720, 1750]; let curl = 0.7;
  for (let i = 0; i < drops.length; i++) {
    const d = drops[i], prev = i ? drops[i - 1] : T.chose - 0.5;
    if (t >= prev && t < d) {
      const u = (t - prev) / (d - prev);
      const pick: P2 = [600 + i * 55, 1800 - (i % 2) * 40];
      wrist = u < 0.45 ? [lerp(bag[0] - 30, pick[0], smooth(u / 0.45)), lerp(bag[1] - 40, pick[1], smooth(u / 0.45))]
        : [lerp(pick[0], bag[0] - 30, smooth((u - 0.45) / 0.55)), lerp(pick[1], bag[1] - 40, smooth((u - 0.45) / 0.55)) - Math.sin(smooth((u - 0.45) / 0.55) * Math.PI) * 80];
      curl = u < 0.4 ? 0.2 : 0.8;
    }
  }
  if (t >= drops[4]) { const u = smooth((t - drops[4]) / 0.5); wrist = [lerp(bag[0] - 30, 860, u), lerp(bag[1] - 40, 1900, u)]; curl = 0.3; }
  const count = drops.filter((d) => t >= d).length;
  return (
    <Wrap t={t} seed="g8" grade="neutral" light={SUN} particles={null}>
      <Svg>
        <Cam t={t} keys={[{t: T.chose - 0.1, x: 540, y: 960, z: 1.0}, {t: T.scoffed, x: 540, y: 960, z: 1.03, ease: 'sine'}]}><Lift dy={470}>
          {/* looking down into the brook: clear shallow water over smooth stones */}
          <rect x={-400} y={-400} width={1880} height={3200} fill="#B8AE94" />
          <path d="M -200 1300 Q 540 1240 1280 1320 L 1280 2700 L -200 2700 Z" fill="#7FA8B4" opacity={0.85} />
          {Array.from({length: 80}).map((_, i) => {
            const x = -150 + (i % 10) * 150 + rnd(i) * 80, y = 1330 + Math.floor(i / 10) * 140 + rnd(i + 9) * 70;
            return <ellipse key={i} cx={x} cy={y} rx={34 + rnd(i + 2) * 26} ry={22 + rnd(i + 3) * 14} fill={rnd(i + 4) > 0.5 ? '#D8D0BE' : '#B4AC98'} stroke="#3A4A50" strokeWidth={2.5} opacity={0.9} />;
          })}
          {Array.from({length: 12}).map((_, i) => <path key={`w${i}`} d={`M ${-100 + (i % 8) * 170} ${1360 + (i % 6) * 170} q 40 -14 80 0 t 80 0`} stroke="#E8F4F8" strokeWidth={4} fill="none" opacity={0.6} transform={`translate(${((t * 50 + i * 37) % 200) - 100} 0)`} />)}
          {/* the bank: dry earth, pebbles, grass and reeds; the shepherd's leather bag lies open on it, the sling beside it */}
          {Array.from({length: 30}).map((_, i) => <ellipse key={`b${i}`} cx={-150 + (i % 10) * 150 + rnd(i + 30) * 70} cy={700 + Math.floor(i / 10) * 190 + rnd(i + 31) * 90} rx={22 + rnd(i + 32) * 22} ry={11 + rnd(i + 33) * 9} fill={rnd(i + 34) > 0.5 ? '#C8BCA2' : '#A89C7E'} stroke={INK_SOFT} strokeWidth={2} />)}
          {Array.from({length: 12}).map((_, i) => { const x = -120 + i * 120 + rnd(i + 50) * 50, y = 760 + rnd(i + 51) * 480;
            return <path key={`gr${i}`} d={`M ${x} ${y} q -8 -40 -20 -56 M ${x} ${y} q 2 -46 0 -64 M ${x} ${y} q 10 -38 22 -52`} stroke="#7A7A40" strokeWidth={5} fill="none" strokeLinecap="round" transform={`rotate(${Math.sin(t * 1.3 + i) * 3} ${x} ${y})`} />; })}
          {[880, 950, 1010].map((x, i) => <path key={`rd${i}`} d={`M ${x} 1320 Q ${x - 10 + Math.sin(t + i) * 6} 1080 ${x + 8 + Math.sin(t * 1.2 + i) * 10} 880`} stroke="#6E7A3E" strokeWidth={9} fill="none" strokeLinecap="round" />)}
          <g transform={`translate(${bag[0]} ${bag[1]}) scale(1.25)`}>
            {/* a soft leather bag lying on its side: lumpy body, gathered mouth with a drawstring, a shoulder strap */}
            <ellipse cx={20} cy={70} rx={150} ry={22} fill="#2A2416" opacity={0.25} />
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
          <g transform="translate(110 1480) rotate(-12)"><Sling p={[200, 40]} stone={false} loose /></g>
          {/* David's own forearm from the bottom of frame (POV) */}
          <PovHand arm={{entry: [wrist[0] + 300, 2520], wrist}} side={1} palm="down" s={1.15} skin="#DDA47A" shade="#BE865C" sleeve="#DDA47A" sleeveShade="#BE865C" curl={curl} />
          {t < drops[4] && curl > 0.5 && <Stone x={wrist[0] - 40} y={wrist[1] - 130} s={1.4} />}
        </Lift>
        </Cam>
        <Label x={540} y={430} text={`${Math.max(1, count)}`} size={190} color="#FFD93B" t={t} at={drops[0]} />
        <Label x={540} y={560} text="SMOOTH STONES" size={54} color="#FFFFFF" t={t} at={T.five} />
        <Stamp text="1 SAMUEL 17:40" t={t} at={T.stones - 0.2} y={650} />
      </Svg>
    </Wrap>
  );
};
const INK_SOFT = '#4A4030';

/* ============================== S9 (T.scoffed → T.but1): "Am I a dog?" — over David's shoulder, up at the giant ============================== */
export const S9: React.FC<ShotProps> = ({t}) => {
  const speak = t >= T.dog - 0.05 && t <= T.sticks + 0.35;
  return (
    <Wrap t={t} seed="g9" grade="trial" light={SUN} particles="dust">
      <Svg>
        <Cam t={t} keys={[{t: T.scoffed - 0.1, x: 560, y: 1180, z: 1.12}, {t: T.but1, x: 600, y: 1150, z: 1.22, ease: 'sine'}]}><Lift dy={260}>
          <Elah t={t} view="floor" armies={0.8} />
          <Rig look={BEARER} x={430} y={1560} scale={0.42} t={t} seed={52} flip hands={{l: [60, -330], r: [90, -320]}} hemAt={430}
            hold={{r: <g transform="translate(40 -10)"><RoundShield r={150} /></g>}} aim={[-0.4, 0.1]} acting={[[-1, 'neutral', 0.4]] as Acting} light={SUN} />
          <Rig look={GOLIATH} x={700} y={1600} scale={0.78} t={t} seed={41} flip pose="spear" hold={{r: <GiantSpear up={760} down={300} />}}
            speaking={speak} fl={GOL_LIFE} hemAt={700} light={SUN} formLight />
          {/* David from behind, near the lens (low): only head and shoulders */}
          <Rig look={DAVID} x={150} y={2170} scale={1.25} t={t} seed={71} back holy shadow={false} hands={{l: [-104, -240], r: [104, -240]}} aim={[0.4, -0.3]} acting={[[-1, 'neutral', 0.4]] as Acting} light={SUN} />
        </Lift>
        </Cam>
      </Svg>
      {(() => { const k = smooth((t - (T.dog - 0.1)) / 0.25); return k > 0.01 && (
        <div style={{position: 'absolute', left: 80, top: 250, width: 920, opacity: k, transform: `translateY(${(1 - k) * 30}px)`, textAlign: 'center'}}>
          <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 78, lineHeight: '92px', color: '#FFFFFF', WebkitTextStroke: '0px', textShadow: '0 0 0 #000, 0 5px 0 #16110C, 4px 0 0 #16110C, -4px 0 0 #16110C, 0 -4px 0 #16110C, 0 8px 14px rgba(0,0,0,0.5)'}}>
            “AM I A <span style={{color: '#FFD93B'}}>DOG</span>, THAT YOU COME AT ME WITH <span style={{color: '#FFD93B'}}>STICKS</span>?”</div>
          <div style={{marginTop: 18, fontFamily: SERIF, fontStyle: 'italic', fontSize: 40, color: '#FFE9B0', textShadow: '0 3px 6px #000'}}>Goliath · 1 Samuel 17:43</div>
        </div>); })()}
    </Wrap>
  );
};

/* ============================== S10 (T.but1 → T.best): "But a sling is no stick." — the sling whirls ============================== */
export const S10: React.FC<ShotProps> = ({t}) => {
  const D = {x: 400, y: 1850, s: 0.95};
  const w0 = T.but1 - 0.1;
  const spin = Math.max(0, t - w0);
  const turns = spin * Math.min(2.4, 0.9 + spin * 1.6);                 // spins up to ~2.4 turns/s
  const th = Math.PI / 2 + turns * 2 * Math.PI;                          // a vertical circle beside him (side-arm sling)
  // the side-arm whirl turns in a plane BESIDE the body (front ↔ back), so from the front the circle is seen nearly edge-on:
  // a tall narrow ellipse at his side that never crosses his face; the pouch grows a little as it swings toward the camera
  const R = 215, FX = 0.3;
  const hand: P2 = [205 + Math.cos(th) * 12 * FX, -430 + Math.sin(th) * 12];
  const pouch: P2 = [Math.cos(th) * R * FX, Math.sin(th) * R];
  const near = 1 + 0.14 * Math.cos(th);
  const blur = clamp(spin * 1.5);
  const hw: P2 = [D.x + hand[0] * D.s, D.y + hand[1] * D.s];
  return (
    <Wrap t={t} seed="g10" grade="revelation" light={SUN} particles="dust">
      <Svg>
        <Cam t={t} keys={[{t: w0, x: 520, y: 1300, z: 1.42}, {t: T.best, x: 540, y: 1270, z: 1.56, ease: 'sine'}]}>
          <Elah t={t} view="floor" armies={0.8} />
          <ellipse cx={hw[0]} cy={hw[1]} rx={R * FX * D.s} ry={R * D.s} fill="none" stroke="#FFFFFF" strokeWidth={8} opacity={0.2 * blur} />
          <Rig look={DAVID} x={D.x} y={D.y} scale={D.s} t={t} seed={71} holy pose="armsUp" hands={{l: [-120, -255], r: hand}}
            handShape={{r: 'fist'}} fl={DAV_LIFE} hemAt={D.x} light={SUN} formLight bounce="#D8C49A" />
          <g transform={`translate(${hw[0]} ${hw[1]}) scale(${D.s})`}>
            <g transform="translate(0 -40)"><Sling p={[pouch[0], pouch[1] + 40]} w={1.3 * near} /></g>
            <path d={`M ${Math.cos(th - 1.1) * R * FX} ${Math.sin(th - 1.1) * R} A ${R * FX} ${R} 0 0 1 ${pouch[0]} ${pouch[1]}`} fill="none" stroke="#FFFFFF" strokeWidth={20} opacity={0.42 * blur} strokeLinecap="round" />
          </g>
        </Cam>
        <Label x={540} y={430} text="A WEAPON OF WAR" size={86} color="#FFD93B" t={t} at={T.nostick - 0.05} />
      </Svg>
    </Wrap>
  );
};

/* ============================== S11 (T.best → T.all): Judges 20:16 — "at a hair and not miss" ============================== */
const VERSE_J: [string, boolean?][] = [['Every'], ['one'], ['could'], ['sling'], ['a'], ['stone'], ['at', true], ['a', true], ['hair', true], ['and', true], ['not', true], ['miss.', true]];
export const S11: React.FC<ShotProps> = ({t}) => {
  const page = smooth((t - (T.best - 0.1)) / 0.3);
  const hi = smooth((t - (T.hair - 0.1)) / 0.4);
  return (
    <Wrap t={t} seed="g11" grade="neutral" light={SUN} particles={null}>
      <Svg>
        <Cam t={t} keys={[{t: T.best - 0.1, x: 540, y: 1300, z: 1.3}, {t: T.all, x: 540, y: 1280, z: 1.36, ease: 'sine'}]}>
          <Elah t={t} view="floor" armies={0} />
        </Cam>
        {/* a terebinth twig with one long hair hanging from it; the stone grazes it and the hair swings */}
        {(() => {
          const pass = T.hair - 0.05;
          const sw = t > pass ? Math.exp(-(t - pass) * 2.2) * Math.sin((t - pass) * 11) * 16 : Math.sin(t * 2.2) * 2;
          return (
            <g transform="translate(540 1110)">
              <path d="M -420 -40 Q -160 -70 60 -48 Q 200 -36 330 -70" stroke="#16110C" strokeWidth={26} fill="none" strokeLinecap="round" />
              <path d="M -420 -40 Q -160 -70 60 -48 Q 200 -36 330 -70" stroke="#6A5038" strokeWidth={16} fill="none" strokeLinecap="round" />
              <path d="M 140 -44 Q 190 -110 240 -130" stroke="#16110C" strokeWidth={14} fill="none" strokeLinecap="round" />
              <path d="M 140 -44 Q 190 -110 240 -130" stroke="#6A5038" strokeWidth={7} fill="none" strokeLinecap="round" />
              {[[-300, -60, -30], [-200, -66, 20], [250, -132, -10], [300, -78, 30], [-60, -60, -40]].map(([x, y, r], i) => (
                <g key={i} transform={`translate(${x} ${y}) rotate(${r + Math.sin(t * 1.5 + i) * 4})`}>
                  <path d="M 0 0 Q 22 -26 0 -60 Q -22 -26 0 0 Z" fill="#5E7E3C" stroke="#16110C" strokeWidth={4} />
                </g>
              ))}
              <path d={`M 0 -48 Q ${sw * 0.4} 60 ${sw} 190`} stroke="#2A1C10" strokeWidth={7} fill="none" strokeLinecap="round" />
              <path d="M -22 -48 Q -6 -40 0 -48" stroke="#2A1C10" strokeWidth={4} fill="none" />
            </g>
          );
        })()}
        <Label x={760} y={1330} text="1 HAIR" size={48} color="#FFFFFF" t={t} at={T.best + 0.2} />
        {t > T.hair - 0.3 && t < T.hair + 0.15 && <g><path d={`M ${lerp(1250, -250, clamp((t - (T.hair - 0.3)) / 0.4))} 1225 l 170 4`} stroke="#FFFFFF" strokeWidth={12} opacity={0.5} strokeLinecap="round" /><Stone x={lerp(1250, -250, clamp((t - (T.hair - 0.3)) / 0.4))} y={1225} s={1.8} rot={t * 900} /></g>}
      </Svg>
      <div style={{position: 'absolute', left: 90, top: 260, width: 900, transform: `translateY(${(1 - page) * 60}px) rotate(-1deg)`, opacity: page,
        background: 'linear-gradient(170deg, #F1E3BE 0%, #E2CC9A 100%)', borderRadius: 14, border: '3px solid #8A6E48', boxShadow: '0 22px 40px rgba(0,0,0,0.55)', padding: '30px 50px 36px'}}>
        <div style={{textAlign: 'center', fontFamily: SERIF, fontWeight: 700, fontSize: 50, letterSpacing: 6, color: '#7A2A1E'}}>JUDGES 20:16</div>
        <div style={{textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontSize: 24, color: '#8A6E48', marginBottom: 14}}>Israel's slingers · English Standard Version</div>
        <div style={{fontFamily: SERIF, fontSize: 50, lineHeight: '66px', color: '#33251A', textAlign: 'center'}}>
          {VERSE_J.map(([w, key], i) => (
            <React.Fragment key={i}>
              <span style={key ? {fontWeight: 700, color: hi > 0.3 ? '#9A2A1A' : '#33251A', backgroundImage: 'linear-gradient(#F2C84A, #F2C84A)', backgroundRepeat: 'no-repeat',
                backgroundSize: `${hi * 100}% 40%`, backgroundPosition: '0 85%'} : undefined}>{w}</span>{' '}
            </React.Fragment>
          ))}
        </div>
      </div>
    </Wrap>
  );
};

/* ============================== S12 (T.all → T.sank): the answer — all that bronze, and one bare spot ============================== */
export const S12: React.FC<ShotProps> = ({t}) => {
  const G = {x: 540, y: 2050, s: 1.7};
  const fh = forehead(G.x, G.y, G.s);
  const scan = clamp((t - (T.all - 0.05)) / 1.4);                       // a gold scan line rises over the armour
  const scanY = lerp(G.y - 140 * G.s, G.y - 800 * G.s, scan);
  const ring = smooth((t - (T.bare - 0.1)) / 0.25);
  const dim = smooth((t - (T.bare - 0.05)) / 0.3) * 0.45;
  return (
    <Wrap t={t} seed="g12" grade="trial" light={SUN} particles={null}>
      <Svg>
        <Cam t={t} keys={[{t: T.all - 0.1, x: 540, y: fh[1] + 220, z: 1.45}, {t: T.foreheadW, x: 540, y: fh[1] + 80, z: 2.0, ease: 'cubic'}, {t: T.sank, x: 540, y: fh[1] + 70, z: 2.06, ease: 'sine'}]}><Lift dy={80}>
          <Elah t={t} view="floor" armies={0.8} />
          <Rig look={GOLIATH} x={G.x} y={G.y} scale={G.s} t={t} seed={41} pose="spear" hands={{l: [-112, -250], r: [128, -330]}}
            hold={{r: <GiantSpear up={760} down={300} />}} fl={GOL_LIFE} hemAt={G.x} light={SUN} formLight />
          {/* the scan: everything it passes over glows bronze-gold = covered */}
          {scan > 0 && scan < 1 && <rect x={G.x - 330 * G.s} y={scanY - 5} width={660 * G.s} height={10} fill="#FFD93B" opacity={0.85} />}
          {scan > 0 && <rect x={G.x - 330 * G.s} y={scanY} width={660 * G.s} height={G.y - 140 * G.s - scanY} fill="#FFD93B" opacity={0.12 * (1 - dim * 2)} />}
          {/* dim everything but the bare strip of forehead */}
          {dim > 0 && (
            <g>
              <defs><mask id="g12m"><rect x={-500} y={-500} width={2100} height={3000} fill="#fff" /><ellipse cx={fh[0]} cy={fh[1]} rx={120 * G.s * 0.6} ry={34 * G.s * 0.6} fill="#000" /></mask></defs>
              <rect x={-500} y={-500} width={2100} height={3000} fill="#05080C" opacity={dim} mask="url(#g12m)" />
            </g>
          )}
          {ring > 0.01 && <ellipse cx={fh[0]} cy={fh[1]} rx={(70 + 20 * (1 - ring)) * G.s * 0.6 * 1.6} ry={(26 + 8 * (1 - ring)) * G.s * 0.6 * 1.6} fill="none" stroke="#FF4D4D" strokeWidth={9} opacity={ring} />}
        </Lift>
        </Cam>
        <Label x={540} y={430} text="ALL BRONZE…" size={88} color="#FFFFFF" t={t} at={T.all + 0.1} until={T.bare - 0.1} />
        <Label x={540} y={430} text="EXCEPT HERE" size={104} color="#FFD93B" t={t} at={T.bare} />
      </Svg>
    </Wrap>
  );
};

/* ---- the knock-out, ONE model shared by S13 and S13b (audit 2026-12-18, knockout video research: tone is lost within tens of
   ms of the hit — no stunned sway, no stagger). The head snaps back from the hit for ~3 frames, then the legs give at once and
   the hips drop in near free fall onto the knees (≈ 0.3 s); limp on his knees, the trunk tips forward from the knees under
   gravity alone (ImpactKit.topple: slow at first, then faster) and lands on "face" (1 Sam 17:49). The arms never catch him. */
const KO_IMP = T.sankW - 0.06;                 // the stone strikes
const KO_SNAP = 0.1;                           // head snaps back
const KO_DROP = 0.3;                           // free fall onto the knees: √(2·0.45 m / 9.8) ≈ 0.30 s
const KO_KNEES = KO_IMP + KO_SNAP + KO_DROP;
const KO_FACE = T.fell + 0.05;                 // the trunk hits the ground on "fell" (a limp body never balances long on its knees); the dust is up by "face"
const KO_TRUNK_PX = 560, KO_PPM = 400 * 0.8 * 1.12;   // knees → crown at S13b's scale; px per metre there
/** the small forward lean the trunk has as the knees land, solved so a pure-gravity topple lands exactly on KO_FACE */
const KO_THETA0 = (() => {
  let lo = 0.2, hi = 30;
  for (let i = 0; i < 24; i++) {
    const m = (lo + hi) / 2;
    if (toppleDuration(KO_TRUNK_PX, {pxPerM: KO_PPM, theta0: m, landDeg: 86}) > KO_FACE - KO_KNEES) lo = m; else hi = m;
  }
  return (lo + hi) / 2;
})();
/** hips drop 0..1 (free fall: ½gt²) and the trunk's forward angle (deg) at time t */
const koState = (t: number) => {
  const u = clamp((t - KO_IMP - KO_SNAP) / KO_DROP);
  const tip = t < KO_KNEES ? KO_THETA0 * u * u : topple(t, {t0: KO_KNEES, lengthPx: KO_TRUNK_PX, pxPerM: KO_PPM, theta0: KO_THETA0, landDeg: 86, e: 0.08}).angle;
  return {drop: u * u, tip, snap: t > KO_IMP ? Math.sin(clamp((t - KO_IMP) / KO_SNAP) * Math.PI / 2) * (1 - clamp((t - KO_IMP - KO_SNAP) / 0.25)) : 0};
};
const KO_HIT = impactSpec({massKg: 150, speed: 4.5, material: 'body'});

/* ============================== S13 (T.sank → T.giant): the hit (no wound shown) ============================== */
/** `lift` = the content lift (165 in the video so captions clear the face; the thumbnail frames it with 0) */
export const S13: React.FC<ShotProps & {lift?: number}> = ({t, lift = 165}) => {
  const fh = forehead(GOL_CU.x, GOL_CU.y, GOL_CU.s);
  const imp = T.sankW - 0.06;
  const t0 = imp - 0.32;
  const u = t < t0 ? 0 : easeIn((t - t0) / (imp - t0)) * 0.97 + 0.03 * clamp((t - t0) / (imp - t0));
  const p = stonePath(Math.min(1, u), fh);
  const after = t - imp;
  const ko = koState(t);
  const recoil = ko.snap * 18;                                  // the head snaps back from the hit…
  const sink = ko.drop * 0.45 * 400 * GOL_CU.s * 1.12;           // …then the whole body drops out of the frame (legs gone)
  return (
    <Wrap t={t} seed="g13" grade="trial" light={SUN} particles={null}>
      <Svg>
        <Cam t={t} keys={[{t: T.sank - 0.1, x: 500, y: fh[1] + 40, z: 2.05}, {t: T.giant, x: 510, y: fh[1] + 60, z: 2.15, ease: 'sine'}]} shake={[hit(imp, 5)]}><Lift dy={lift}>
          {/* the operator tilts down after him a beat late (the face never drops into the caption band) */}
          <g transform={`translate(0 ${-sink})`}><Elah t={t} view="floor" armies={0.85} /></g>
          <g transform={`translate(${recoil * 0.5} ${-recoil * 0.3}) rotate(${recoil * 0.25 - ko.tip * 0.6} ${GOL_CU.x} ${GOL_CU.y + 400})`}>
            <Rig look={GOLIATH} x={GOL_CU.x} y={GOL_CU.y} scale={GOL_CU.s} t={t} seed={41} pose="spear" hands={{l: [-112, -250 + 30 * ko.drop], r: [128, -330 + 60 * ko.drop]}}
              hold={{r: <GiantSpear up={760} down={300} />}} {...(after > 0 ? {aim: [0.25, 0.3] as P2, acting: [[-1, 'prayerful', 1]] as Acting, blinks: false, breathe: false} : {fl: GOL_LIFE})}
              hemAt={GOL_CU.x} light={SUN} formLight />
          </g>
          {after < 0 && t > t0 && <path d={`M ${p[0]} ${p[1]} L ${p[0] - 150} ${p[1] + 22}`} stroke="#FFFFFF" strokeWidth={14} strokeLinecap="round" opacity={0.5} />}
          {after < 0 && t > t0 && <Stone x={p[0]} y={p[1]} s={1.7} rot={t * 900} />}
          {after >= 0 && after < 0.2 && <Stone x={fh[0] - 40 - after * 1400} y={fh[1] - after * 200 + 0.5 * 4000 * after * after} s={1.7} rot={after * 900} />}   {/* glances off, out of frame left — never across the face */}
        </Lift>
        </Cam>
        {after >= 0 && after < 0.08 && <rect x={0} y={0} width={1080} height={1920} fill="#FFFFFF" opacity={0.55 * (1 - after / 0.08)} />}
      </Svg>
    </Wrap>
  );
};

/* ============================== S13b (T.giant → T.never): the giant topples forward … the helmet rolls free in the dust ============================== */
export const S13b: React.FC<ShotProps> = ({t}) => {
  // continues S13's knock-out (koState): on his knees, limp, tipping forward from the knees; the arms do not break the fall;
  // the head lags and lands last; dust; then stillness. 1 Sam 17:49 "he fell on his face to the ground". The dust hides the face.
  const fallT = KO_FACE;
  const G = {x: 760, y: 1650, s: 0.8};
  const ko = koState(t);
  const after = t - fallT;
  const ang = -ko.tip;
  const pivot: P2 = [G.x, G.y - 24 * G.s];                                   // the knees on the ground
  const u = clamp(ko.tip / 86);
  const headLag = t < fallT ? 7 * u * u : 7 * Math.exp(-after * 6);         // the head trails the trunk, then settles
  const roll = after > 0 ? 1 - Math.exp(-after * 3) : 0;
  const head: P2 = [pivot[0] - 640 * G.s, G.y - 30];
  const hx = head[0] - 40 - 230 * roll, hy = 1650;
  return (
    <Wrap t={t} seed="g13b" grade="trial" light={SUN} particles="dust">
      <Svg>
        <Cam t={t} keys={[{t: T.giant - 0.1, x: 500, y: 1150, z: 1.25}, {t: T.never, x: 470, y: 1150, z: 1.32, ease: 'sine'}]} shake={[hit(fallT, KO_HIT.shakePx)]}><Lift dy={400}>
          <Elah t={t} view="floor" armies={0.85} />
          <g>
            <Rig look={{...GOLIATH, helm: after > 0 ? undefined : 'bronze'} as Look} x={G.x} y={G.y} scale={G.s} t={t} seed={41} flip shadow={false}
              pose="kneel" kneelLegs kneelTip={ang} actionAt={KO_IMP + KO_SNAP} hands={{l: [-92, -222], r: [92, -222]}} aim={[-0.3, 0.4 + headLag * 0.05]}
              acting={[[-1, 'prayerful', 1]] as Acting} light={SUN} blinks={false} breathe={false} />
          </g>
          {/* the spear drops from his hand: lands on its butt end, then slaps flat (long things: 03 Part H) */}
          {(() => {
            const t0s = KO_IMP + 0.05, k = clamp((t - t0s) / 0.75);      // let go at the hit: it lands on its butt end, then slaps flat
            const a2 = -90 * k * k;
            return <g transform={`translate(${G.x + 120} ${G.y + 6}) rotate(${a2 + 8 * Math.exp(-Math.max(0, t - t0s - 0.75) * 8) * Math.sin(Math.max(0, t - t0s - 0.75) * 25)})`}>
              <rect x={-11} y={-640} width={22} height={640} rx={8} fill="#7A5634" stroke="#16110C" strokeWidth={5} />
              <path d="M 0 -800 Q 30 -720 12 -650 L -12 -650 Q -30 -720 0 -800 Z" fill="#5E6266" stroke="#16110C" strokeWidth={5} />
            </g>;
          })()}
          {after > 0 && <ellipse cx={pivot[0] - 300} cy={G.y + 8} rx={380} ry={26} fill="#2A2416" opacity={0.25} />}
          {/* soft dust puffs over the head and shoulders on impact (the face is never shown on the ground); they rise, spread, thin */}
          <defs><radialGradient id="g13dust"><stop offset="0" stopColor="#E2D4B0" stopOpacity={0.85} /><stop offset="0.6" stopColor="#D8C8A4" stopOpacity={0.45} /><stop offset="1" stopColor="#D8C8A4" stopOpacity={0} /></radialGradient></defs>
          {after > -0.1 && Array.from({length: 16}).map((_, i) => {
            const v = Math.max(0, after + 0.1);
            const k = 1 - Math.exp(-v * 3.5);
            const cx = head[0] + 60 + (rnd(i) - 0.35) * 360 * (0.5 + k), cy = G.y - 20 - rnd(i + 5) * 150 * k;
            const r = (50 + rnd(i + 2) * 50) * (0.7 + 1.1 * k);
            return <ellipse key={i} cx={cx} cy={cy} rx={r * 1.35} ry={r} fill="url(#g13dust)" opacity={1 - smooth((v - 1.0) / 1.4)} />;
          })}
          {after > 0 && <HelmetProp x={hx} y={hy} s={0.62} rot={-90 + roll * 260} />}
        </Lift>
        </Cam>
      </Svg>
    </Wrap>
  );
};
/* ============================== S14 (T.never → T.already): David lets the sling go ============================== */
export const S14: React.FC<ShotProps> = ({t}) => {
  const D = {x: 520, y: 1880, s: 1.08};
  const open = smooth((t - (T.thanked - 0.05)) / 0.2);
  const drop = Math.max(0, t - (T.thanked + 0.1));
  return (
    <Wrap t={t} seed="g14" grade="revelation" light={WARM} particles="dust">
      <Svg>
        <Cam t={t} keys={[{t: T.never - 0.1, x: 540, y: 1260, z: 1.55}, {t: T.already, x: 540, y: 1210, z: 1.68, ease: 'sine'}]}><Lift dy={170}>
          <Elah t={t} view="floor" armies={0.8} />
          <Rig look={DAVID} x={D.x} y={D.y} scale={D.s} t={t} seed={71} holy hands={{l: [-104, -240], r: [lerp(125, 100, smooth((t - T.thanked - 0.15) / 0.5)), lerp(-390, -236, smooth((t - T.thanked - 0.15) / 0.5))]}} handShape={{r: open > 0.5 ? 'relaxed' : 'fist'}}
            fl={DAV_LIFE} hemAt={D.x} light={WARM} formLight bounce="#E0C08A" />
          {/* before: the sling hangs from his fist and swings (simulated); after: it drops free (gravity) */}
          {open < 0.5 && <HangingSling id="s14" t={t} t0={T.never - 0.1} s={D.s} anchor={() => [D.x + 128 * D.s, D.y - 384 * D.s]} />}
          {open >= 0.5 && drop < 0.7 && (
            <g transform={`translate(0 ${0.5 * 9.8 * 400 * D.s * drop * drop})`}>
              <HangingSling id="s14" t={T.thanked - 0.05} t0={T.never - 0.1} s={D.s} anchor={() => [D.x + 128 * D.s, D.y - 384 * D.s]} />
            </g>
          )}
        </Lift>
        </Cam>
      </Svg>
    </Wrap>
  );
};

/* ============================== S15 (T.already → end): before he threw, he shouted it — "The battle is the Lord's." ============================== */
const S15Body: React.FC<{t: number; close?: boolean}> = ({t, close}) => {
  const D = {x: 520, y: 1940, s: 1.15};
  const speak = t >= T.battle - 0.05 && t <= T.lastWord;
  const step = smooth((t - (T.already - 0.1)) / 1.2);
  return (
    <Wrap t={t} seed="g15" grade="revelation" light={WARM} particles="dust">
      <Svg>
        <Cam t={t} keys={close
          // S16: the closer, slower push (a holy figure: never a punch) that lands on "Lord's", then keeps drifting into the loop whip
          ? [{t: T.battle - 0.12, x: 520, y: 1060, z: 1.95}, {t: T.lords + 0.1, x: 515, y: 1040, z: 2.08, ease: 'sine'}, {t: T.end, x: 512, y: 1032, z: 2.12, ease: 'sine'}]
          : [{t: T.already - 0.1, x: 540, y: 1180, z: 1.38}, {t: T.battle - 0.12, x: 552, y: 1150, z: 1.48, ease: 'sine'}]}><Lift dy={170}>
          <Elah t={t} view="floor" armies={0.85} />
          {/* the giant far off across the valley (this is BEFORE the throw) */}
          <Rig look={GOLIATH} x={840} y={1440} scale={0.28} t={t} seed={41} flip pose="spear" hold={{r: <GiantSpear up={760} down={300} />}} aim={[-0.4, 0]} acting={[[-1, 'contempt', 0.6]] as Acting} light={WARM} />
          <Rig look={DAVID} x={D.x - 20 * step} y={D.y} scale={D.s} t={t} seed={71} holy pose="pointing" hands={{l: [-104, -250], r: [lerp(190, 150, step), lerp(-420, -575, step)]}} handShape={{r: 'point'}}
            speaking={speak} fl={DAV_LIFE} hemAt={D.x} light={WARM} formLight bounce="#E0C08A" />
          <HangingSling id="s15" t={t} t0={T.already - 0.1} s={D.s} stone anchor={(tt) => [D.x - 20 * smooth((tt - (T.already - 0.1)) / 1.2) - 104 * D.s, D.y - 244 * D.s]} />
        </Lift>
        </Cam>
        <Label x={540} y={230} text="THE BATTLE" size={112} color="#FFFFFF" t={t} at={T.battle - 0.05} />
        <Label x={540} y={350} text="IS THE LORD'S" size={112} color="#FFD93B" t={t} at={T.lords - 0.25} />
        <Stamp text="1 SAMUEL 17:47" t={t} at={T.lords} y={450} />
      </Svg>
    </Wrap>
  );
};
export const S15: React.FC<ShotProps> = ({t}) => <S15Body t={t} />;
/* ============================== S16 (T.battle → end): closer on David as he says it — lands on "Lord's", whips into frame 0 ============================== */
export const S16: React.FC<ShotProps> = ({t}) => <S15Body t={t} close />;
