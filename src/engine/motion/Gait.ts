/* =====================================================================================================================
   Gait — walking and running from REAL numbers, with feet that can NEVER slide. Body-motion upgrade T1, 2026-12-18. OPT-IN.

   PLAIN WORDS (for the owner): a walk looks real when (1) the steps are the right length for the legs, (2) the rhythm is right
   (about two steps a second), (3) a foot on the ground stays EXACTLY still while the body passes over it, and (4) the body
   bobs, sways and swings its arms the way a real body does. Our old walk had (3) only while the speed never changed, and its
   steps were very short (see the audit). This module:
   • converts real gait research into our cartoon proportions (Froude scaling = the physics rule that says how fast a body
     with legs this long "should" walk),
   • DISTANCE-MATCHES the stride: the step cycle is driven by how far the body has travelled, not by the clock, so speeding
     up, slowing down and stopping never make the feet skate (the technique Epic used in Paragon — "distance matching"),
   • plans a walk from A to B that STARTS and ENDS with the feet side by side (the step length is snapped so the last step
     lands exactly),
   • gives every joint angle of a normal gait cycle (hip, knee, ankle, toe, pelvis, arms, centre-of-mass bob and sway) for any
     rig that can draw legs (Stickman, the Jobs rig, a short-tunic soldier, a future leg patch for <Person>).

   NUMBERS (sources in docs/research/2026-12-18_UPGRADE/01_BODY_MOTION.md):
   • cadence: self-selected 100–120 steps/min (1.7–2.0 Hz); treadmill 1.5 Hz slow → 2.4 Hz fast (MacDougall & Moore 2005)
   • step length ≈ 0.41 × height ≈ 0.75–0.85 × leg length (0.68–0.85 m at a fast walk)
   • Froude number Fr = v²/(g·L): preferred walk ≈ 0.25, walk→run ≈ 0.5, walking impossible > 1 (Alexander; Kram 1997)
   • centre of mass ≈ 5 cm peak-to-peak vertically AND sideways (≈ 2.8 % of height): lowest at double support, highest at
     mid-stance in a walk; the opposite in a run
   • sagittal joint angles (Perry / AAPMR tables): hip +30° flex at contact → −10° ext at ~50 %; knee 15–18° at loading,
     ~0–5° mid-stance, ~40° at toe-off, ~60° peak in swing; ankle 0° → −6° (plantar, loading) → +10° dorsi (terminal
     stance) → −15…−20° at toe-off (≈ 60 %)
   • arms: shoulder flexion–extension range 20–25°, elbow 15–30°, bigger when faster; the arm is forward when the OPPOSITE
     heel strikes (Collins 2009: arm swing saves ~12 % energy — never freeze both arms in a normal walk)
   Rig units: <Person> (feet y 0, hips −236 ⇒ leg ≈ 236 u; ≈ 400 u per metre; body ≈ 740 u).
   ===================================================================================================================== */
import {solveIK2} from '../../utils/organicPhysics';

export type Vec2 = [number, number];
const TAU = Math.PI * 2;
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const fract = (x: number) => x - Math.floor(x);

/* ----------------------------------------------- 1. REAL-WORLD NORMS ----------------------------------------------- */
export const G = 9.81;
/** adult reference (≈ 1.75 m): metres, seconds */
export const GAIT_NORMS = {
  height: 1.75, leg: 0.9,
  walk: {speed: 1.3, cadence: 110, stepLen: 0.71, froude: 0.19, comBobPP: 0.05, comSwayPP: 0.05, duty: 0.6},
  fastWalk: {speed: 1.8, cadence: 120, stepLen: 0.9},
  walkRunFroude: 0.5,
  run: {speed: 3.5, cadence: 165, stepLen: 1.27, duty: 0.38, comBobPP: 0.08},
  armShoulderROM: 22, armElbowROM: 22,
} as const;

/** Froude number (dimensionless walking speed): v in m/s, leg in m */
export const froude = (v: number, leg: number) => (v * v) / (G * Math.max(1e-3, leg));
/** the speed a body with this leg length walks at the same Froude number */
export const speedAtFroude = (fr: number, leg: number) => Math.sqrt(fr * G * leg);

/** Named gaits in REAL units (m/s, steps/min) + style modifiers. Elders, the grieving, a procession and a man carrying a beam
 *  have their own numbers (older adults: slower, shorter steps, cadence ~100–115; antalgic limp: short stance on the bad leg). */
export type GaitStyle = {
  /** m/s for a 1.75 m adult */ speed: number;
  /** steps per minute */ cadence: number;
  /** fraction of the cycle each foot is down (walk 0.6, run 0.35–0.4) */ duty: number;
  /** foot clearance multiplier (1 = normal ≈ 1–2 cm toe clearance plus heel rise) */ lift: number;
  /** arm swing multiplier */ arm: number;
  /** forward trunk lean (deg) */ lean: number;
  /** knee bent through stance (deg extra, crouched/sneaking/burdened) */ crouch: number;
  /** head pitch down (0..1) */ headDown: number;
  /** COM bob multiplier */ bob: number;
  /** 0..1 limp on the left leg */ limp: number;
  /** a run (flight phase) */ run?: boolean;
};
export const GAIT_STYLES = {
  normal:     {speed: 1.3, cadence: 110, duty: 0.6, lift: 1, arm: 1, lean: 2, crouch: 0, headDown: 0, bob: 1, limp: 0},
  brisk:      {speed: 1.75, cadence: 122, duty: 0.58, lift: 1.1, arm: 1.4, lean: 4, crouch: 0, headDown: 0, bob: 1.1, limp: 0},
  stroll:     {speed: 0.95, cadence: 98, duty: 0.63, lift: 0.85, arm: 0.7, lean: 1, crouch: 0, headDown: 0.05, bob: 0.8, limp: 0},
  elder:      {speed: 0.85, cadence: 104, duty: 0.66, lift: 0.6, arm: 0.5, lean: 6, crouch: 6, headDown: 0.12, bob: 0.6, limp: 0},
  weary:      {speed: 0.8, cadence: 92, duty: 0.66, lift: 0.55, arm: 0.35, lean: 4, crouch: 5, headDown: 0.3, bob: 0.7, limp: 0},
  grief:      {speed: 0.7, cadence: 86, duty: 0.67, lift: 0.5, arm: 0.15, lean: 5, crouch: 6, headDown: 0.45, bob: 0.6, limp: 0},
  procession: {speed: 0.75, cadence: 84, duty: 0.66, lift: 0.8, arm: 0, lean: 0.5, crouch: 0, headDown: 0.08, bob: 0.7, limp: 0},
  sneak:      {speed: 0.6, cadence: 70, duty: 0.72, lift: 1.4, arm: 0.3, lean: 6, crouch: 18, headDown: 0, bob: 0.4, limp: 0},
  burdened:   {speed: 0.8, cadence: 96, duty: 0.7, lift: 0.5, arm: 0, lean: 8, crouch: 10, headDown: 0.15, bob: 0.6, limp: 0},
  limp:       {speed: 0.8, cadence: 100, duty: 0.62, lift: 0.7, arm: 0.6, lean: 3, crouch: 3, headDown: 0.06, bob: 1.2, limp: 0.85},
  jog:        {speed: 2.8, cadence: 160, duty: 0.4, lift: 2.2, arm: 1.8, lean: 6, crouch: 6, headDown: 0, bob: 1, limp: 0, run: true},
  run:        {speed: 4.2, cadence: 172, duty: 0.36, lift: 3, arm: 2.2, lean: 10, crouch: 8, headDown: 0, bob: 1, limp: 0, run: true},
} satisfies Record<string, GaitStyle>;
export type GaitName = keyof typeof GAIT_STYLES;

/* ------------------------------------------- 2. SCALE TO OUR CARTOON RIG ------------------------------------------- */
export type RigGait = {
  /** root speed (rig units/s) */ speed: number;
  /** steps per second */ sps: number;
  /** step length (rig units) */ stepLen: number;
  duty: number; liftH: number; arm: number; lean: number; crouch: number; headDown: number; bob: number; limp: number; run: boolean;
  /** QA numbers */ froude: number; bodyHeightsPerSec: number; stepOverLeg: number;
};
/** Turn a real gait into rig numbers. `match`:
 *  • 'froude' (default for legs-visible rigs): same Froude number for our leg → speed scales with √(leg), cadence with
 *    1/√(leg) (a short-legged body takes quicker, shorter steps, like a child — physically right, a bit "toddler" for adults);
 *  • 'look' (default for robed figures): keeps the human CADENCE (≈ 1.8 steps/s reads "adult") and the human step/leg ratio,
 *    capped by `maxStep` (a robe hem only lets the feet go so far: default 150 u for <Person>'s rigid robe).
 *  legU = leg length in rig units (Person 236), uPerM = rig units per metre (400). */
export function rigGait(style: GaitName | GaitStyle, o: {legU?: number; uPerM?: number; bodyU?: number; match?: 'froude' | 'look'; maxStep?: number} = {}): RigGait {
  const s: GaitStyle = typeof style === 'string' ? GAIT_STYLES[style] : style;
  const legU = o.legU ?? 236, uPerM = o.uPerM ?? 400, bodyU = o.bodyU ?? 740;
  const legM = legU / uPerM;
  const realStep = s.speed / (s.cadence / 60);                      // m
  const relStep = realStep / GAIT_NORMS.leg;                        // step / leg (dimensionless; ≈ 0.79 normal walk)
  let sps: number, stepLen: number;
  if ((o.match ?? 'look') === 'froude') {
    const v = Math.sqrt(froude(s.speed, GAIT_NORMS.leg) * G * legM);   // m/s for our leg
    stepLen = relStep * legU; sps = (v * uPerM) / stepLen;
  } else {
    sps = s.cadence / 60;
    stepLen = Math.min(o.maxStep ?? 150, relStep * legU);
  }
  const speed = stepLen * sps;
  const vM = speed / uPerM;
  return {
    speed, sps, stepLen, duty: s.duty, liftH: 12 * s.lift, arm: s.arm, lean: s.lean, crouch: s.crouch, headDown: s.headDown, bob: s.bob,
    limp: s.limp, run: !!s.run,
    froude: froude(vM, legM), bodyHeightsPerSec: speed / bodyU, stepOverLeg: stepLen / legU,
  };
}

/** <Person>'s built-in walk swings a free hand only ±18 rig units (≈ ±5° at the shoulder for its ~220-unit arm), but real
 *  arm swing in a normal walk is ≈ 25° in total (±12°: pendulum study, 24.6 ± 2.4°; it grows with speed) — the rig's arms read
 *  stiff. PERSON_ARM_K scales `life.stride.arm` so a style's arm = 1 gives the measured ±12° (audit 2026-12-18). A hand-held
 *  load (spear, shield, jar) REDUCES swing and trunk rotation and shortens the stride (unilateral-load treadmill studies) —
 *  pass `load` 0..1. */
export const PERSON_ARM_K = 2.4;
/** Feed a rig gait to <Person>/<CharacterRig>: walkSpeed + life.stepsPerSec + life.stride (arm calibrated, load-reduced). */
export function personWalk(rg: RigGait, o: {k?: number; load?: number} = {}) {
  const load = clamp(o.load ?? 0);
  return {walkSpeed: rg.speed * (1 - 0.12 * load), stepsPerSec: rg.sps,
    stride: {k: o.k ?? 1, liftH: rg.liftH, duty: rg.duty, limp: rg.limp, arm: rg.arm * PERSON_ARM_K * (1 - 0.6 * load), lean: rg.lean}};
}

/** WALK AUDIT — flags the classic walk mistakes from a scene's numbers (speed in rig units/s, steps/s). */
export function auditWalk(speed: number, sps: number, o: {legU?: number; uPerM?: number; bodyU?: number; robed?: boolean} = {}) {
  const legU = o.legU ?? 236, bodyU = o.bodyU ?? 740, uPerM = o.uPerM ?? 400;
  const step = speed / Math.max(1e-3, sps), rel = step / legU, bhs = speed / bodyU, fr = froude(speed / uPerM, legU / uPerM);
  const warn: string[] = [];
  if (rel < 0.4) warn.push(`SHUFFLE: step = ${rel.toFixed(2)} × leg (a normal adult step ≈ 0.75–0.85 × leg; robed figures ≥ 0.45)`);
  if (rel > 1.1) warn.push(`OVERSTRIDE: step = ${rel.toFixed(2)} × leg`);
  if (sps < 1.3 && rel < 0.6) warn.push(`SLOW-MO: ${(sps * 60).toFixed(0)} steps/min with short steps reads as slow motion (procession ≥ 84)`);
  if (sps > 2.3 && fr < 0.3) warn.push(`PITTER-PATTER: ${(sps * 60).toFixed(0)} steps/min at walking speed (adults 100–120)`);
  if (fr > 0.55) warn.push(`SHOULD BE RUNNING: Froude ${fr.toFixed(2)} > 0.5 (walk→run transition)`);
  if (bhs < 0.2) warn.push(`GLIDE: ${bhs.toFixed(2)} body-heights/s (a normal adult ≈ 0.75; a calm walk on screen ≥ 0.3)`);
  return {stepLen: step, stepOverLeg: rel, bodyHeightsPerSec: bhs, froude: fr, warnings: warn};
}

/* ------------------------------------------- 3. JOINT ANGLES OF A GAIT CYCLE ------------------------------------------- */
/** periodic monotone-ish Catmull-Rom through [percent, value] keys (0..100, the last key = the first + 100) */
function periodicCurve(keys: [number, number][]) {
  const k = keys.slice().sort((a, b) => a[0] - b[0]);
  return (pct: number) => {
    const p = fract(pct / 100) * 100;
    let i = 0;
    while (i < k.length - 1 && p >= k[i + 1][0]) i++;
    const n = k.length;
    const at = (j: number): [number, number] => {
      const w = Math.floor(j / n), r = ((j % n) + n) % n;
      return [k[r][0] + w * 100, k[r][1]];
    };
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    const u = (p - p1[0]) / Math.max(1e-6, p2[0] - p1[0]);
    // centripetal-ish tangents scaled by segment lengths (non-uniform keys)
    const m1 = ((p2[1] - p0[1]) / Math.max(1e-6, p2[0] - p0[0])) * (p2[0] - p1[0]);
    const m2 = ((p3[1] - p1[1]) / Math.max(1e-6, p3[0] - p1[0])) * (p2[0] - p1[0]);
    const u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * p1[1] + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * p2[1] + (u3 - u2) * m2;
  };
}
// Sagittal angles over one gait cycle of ONE leg (0 % = its heel strike). Degrees: hip + = flexion (thigh forward), knee + =
// flexion, ankle + = dorsiflexion (toes up), toe + = toe bent up at push-off. Walk: Perry / AAPMR normative curves (rounded).
const WALK = {
  hip: periodicCurve([[0, 30], [12, 26], [30, 8], [50, -10], [62, 0], [75, 22], [87, 34], [100, 30]]),
  knee: periodicCurve([[0, 3], [13, 17], [32, 4], [42, 4], [52, 12], [62, 38], [72, 60], [86, 30], [96, 4], [100, 3]]),
  ankle: periodicCurve([[0, 0], [7, -6], [28, 4], [48, 10], [56, 0], [62, -16], [72, -6], [85, 0], [100, 0]]),
  toe: periodicCurve([[0, 8], [8, 0], [40, 0], [50, 18], [58, 45], [64, 20], [72, 0], [92, 4], [100, 8]]),
};
// Run (≈ 3.5 m/s; toe-off ≈ 38 %): bigger knee bend in stance (~40°) and swing (~95°), more hip flexion forward.
const RUN = {
  hip: periodicCurve([[0, 32], [18, 18], [38, -10], [52, 5], [70, 40], [86, 44], [100, 32]]),
  knee: periodicCurve([[0, 18], [15, 40], [38, 18], [55, 70], [70, 95], [86, 45], [100, 18]]),
  ankle: periodicCurve([[0, 4], [18, 20], [38, -22], [55, -6], [80, 6], [100, 4]]),
  toe: periodicCurve([[0, 0], [25, 4], [34, 40], [42, 10], [60, 0], [100, 0]]),
};

export type GaitAngles = {
  /** per leg, degrees */
  hip: number; knee: number; ankle: number; toe: number;
  /** shoulder (+ forward) and elbow flexion of the arm on the SAME side (deg) */
  shoulder: number; elbow: number;
};
export type GaitBody = {
  l: GaitAngles; r: GaitAngles;
  /** centre-of-mass vertical offset (rig units, + = DOWN, screen convention) and sideways offset toward the stance foot */
  comY: number; comX: number;
  /** pelvis yaw (deg, + = left hip forward), pelvic obliquity (deg, + = right side lower), trunk counter-rotation (deg) */
  pelvisYaw: number; pelvisDrop: number; trunkYaw: number;
  /** head pitch bob (−1..1 units of Person.pitch, tiny) */
  headBob: number;
};

/** All the joint angles of a gait at cycle phase `ph` (0..1 = one stride, LEFT heel strike at 0). Scale with `speedK`
 *  (speed / the style's speed) so a slowing walk shrinks its angles. */
export function gaitAngles(ph: number, style: GaitName | GaitStyle = 'normal', o: {speedK?: number; legU?: number; bodyU?: number} = {}): GaitBody {
  const s: GaitStyle = typeof style === 'string' ? GAIT_STYLES[style] : style;
  const C = s.run ? RUN : WALK;
  const k = clamp(o.speedK ?? 1, 0, 1.5), bodyU = o.bodyU ?? 740;
  const lowEnergy = Math.min(1, s.speed / 1.3);                     // elders/grief: smaller ROM
  const rom = 0.55 + 0.45 * lowEnergy;
  const leg = (phLeg: number, limp: number): GaitAngles => {
    const pct = fract(phLeg) * 100;
    const armPh = fract(phLeg + 0.5 + 0.04);                         // forward when the opposite heel strikes, a touch late
    const armA = (s.run ? 28 : 11) * s.arm * k;
    return {
      hip: C.hip(pct) * k * rom + s.crouch * 0.6,
      knee: C.knee(pct) * (0.6 + 0.4 * k) * rom + s.crouch * (1 - limp * 0.3),
      ankle: C.ankle(pct) * k * rom,
      toe: C.toe(pct) * k * rom,
      shoulder: -2 + armA * -Math.cos(TAU * armPh) * 1,
      // elbow: mean ≈ 20° flexion, ≈ 15° range in a walk, bending more as the arm swings forward (GAIT_NORMS.armElbowROM;
      // audit 2026-12-18 — the first version used an 8° range, half the measured swing)
      elbow: (s.run ? 85 : 18) + (s.run ? 10 : 15) * k * Math.max(0, -Math.cos(TAU * armPh)),
    };
  };
  const p = fract(ph);
  const bobPP = (s.run ? GAIT_NORMS.run.comBobPP : GAIT_NORMS.walk.comBobPP) / GAIT_NORMS.height * bodyU * s.bob * k;
  // walk: lowest at double support (0, .5), highest at mid-stance (.25, .75); run: lowest mid-stance, highest in flight
  const comY = s.run ? (bobPP / 2) * Math.cos(TAU * 2 * (p - 0.15)) : (bobPP / 2) * Math.cos(TAU * 2 * p);
  const swayPP = GAIT_NORMS.walk.comSwayPP / GAIT_NORMS.height * bodyU * (s.run ? 0.4 : 1) * k;
  return {
    l: leg(p, s.limp), r: leg(p + 0.5, 0),
    comY, comX: (-swayPP / 2) * Math.sin(TAU * (p + 0.02)),        // over the LEFT foot during its stance (−x = left)
    pelvisYaw: 4 * k * Math.cos(TAU * p), pelvisDrop: 5 * k * Math.sin(TAU * p) * (s.run ? 0.6 : 1),
    trunkYaw: -2.5 * k * Math.cos(TAU * p),
    headBob: (comY / Math.max(1, bobPP)) * 0.02,
  };
}

/* ------------------------------------- 4. DISTANCE-MATCHED STRIDE (no skating, ever) ------------------------------------- */
export type FootState = {
  /** foot position along the walk relative to the ROOT (rig units, + = ahead), its lift (rig units, + = up), pitch (deg) */
  fwd: number; lift: number; pitch: number; planted: boolean;
  /** world position along the walk axis (rig units from the walk's start, + = travel direction) */
  world: number;
};
/** The stride at travelled distance `d` (rig units). Phase = d / (2·stepLen) — so a planted foot's WORLD position is constant
 *  by construction, whatever the speed does. `k` (0..1) scales lift/pitch (0 = standing: feet down). At d = 0 the feet are
 *  side by side (left at mid-stance, right at mid-swing with no lift). */
export function strideAtDistance(d: number, o: {stepLen: number; duty?: number; liftH?: number; k?: number; limp?: number}) {
  const L = Math.max(5, o.stepLen), duty = o.duty ?? 0.6, H = L * duty, k = clamp(o.k ?? 1);
  const p0 = duty / 2;                                               // feet together at d = 0
  let ph = p0 + d / (2 * L);
  const limp = clamp(o.limp ?? 0);
  if (limp > 0) ph = ph + (limp * 0.3) * (1 - Math.cos(TAU * (ph - 0.05))) / TAU;   // short stance on the left leg
  const foot = (off: number): FootState => {
    const p = fract(ph + off);
    if (p < duty) {
      const q = p / duty;
      return {fwd: H * (1 - 2 * q), lift: 0, pitch: (q < 0.12 ? -12 * (1 - q / 0.12) : q > 0.8 ? 18 * ((q - 0.8) / 0.2) : 0) * k, planted: true, world: d + H * (1 - 2 * q)};
    }
    const q = (p - duty) / (1 - duty), e = 0.5 - 0.5 * Math.cos(Math.PI * q);
    const fwd = H * (-1 + 2 * e);
    return {fwd, lift: Math.sin(Math.PI * q) * (o.liftH ?? 12) * k, pitch: 10 * Math.sin(Math.PI * q) * k, planted: false, world: d + fwd};
  };
  return {phase: ph, l: foot(0), r: foot(0.5), stepLen: L};
}

/* ---------------------------------------------- 5. PLANNED WALK A → B ---------------------------------------------- */
export type WalkPlan = {
  t0: number; x0: number; x1: number; dir: 1 | -1; speed: number; accel: number; decel: number;
  /** the snapped step length so the last step lands with the feet side by side */
  stepLen: number; steps: number;
  tCruise: number; tEnd: number; style: GaitStyle; gait: RigGait;
};
/** Plan a walk from x0 to x1 (rig units along the walk; for screen px divide by scale) starting at t0. Humans reach their
 *  walking speed in ~2–3 steps (≈ 1 s) and stop within 1–2 steps (≈ 0.6–0.8 s). The step length is adjusted (≤ ±15 %) to a
 *  whole number of steps so the walk ends with the feet together — no last-frame foot snap. */
export function planWalk(o: {t0: number; x0: number; x1: number; style?: GaitName | GaitStyle; accel?: number; decel?: number;
  legU?: number; maxStep?: number; match?: 'froude' | 'look'; speed?: number}): WalkPlan {
  const style: GaitStyle = typeof o.style === 'object' ? o.style : GAIT_STYLES[o.style ?? 'normal'];
  const gait = rigGait(style, {legU: o.legU, maxStep: o.maxStep, match: o.match});
  const D = Math.abs(o.x1 - o.x0), dir = (o.x1 >= o.x0 ? 1 : -1) as 1 | -1;
  const steps = Math.max(1, Math.round(D / gait.stepLen));
  const stepLen = D / steps;
  let speed = o.speed ?? (stepLen * gait.sps);
  let ta = o.accel ?? Math.min(1.0, 2.2 / gait.sps), td = o.decel ?? Math.min(0.75, 1.5 / gait.sps);
  // short walks: no cruise; shrink the ramps and the top speed so the distance fits
  let tc = D / Math.max(1e-3, speed) - (ta + td) / 2;
  if (tc < 0) { const k = Math.sqrt(D / Math.max(1e-3, speed * (ta + td) / 2)); ta *= k; td *= k; tc = 0; speed = D / ((ta + td) / 2); }
  return {t0: o.t0, x0: o.x0, x1: o.x1, dir, speed, accel: ta, decel: td, stepLen, steps, tCruise: tc, tEnd: o.t0 + ta + tc + td, style, gait};
}
const smoother = (u: number) => { const x = clamp(u); return x * x * x * (x * (x * 6 - 15) + 10); };
const smootherInt = (u: number) => { const x = clamp(u); return x ** 6 - 3 * x ** 5 + 2.5 * x ** 4; };   // ∫₀ᵘ smootherstep

/** distance covered along a plan at time t (rig units), and the current speed fraction (0..1) */
export function walkDistance(plan: WalkPlan, t: number): {d: number; k: number; v: number} {
  const {speed: v, accel: ta, decel: td, tCruise: tc} = plan;
  const s = t - plan.t0;
  if (s <= 0) return {d: 0, k: 0, v: 0};
  if (s < ta) return {d: v * ta * smootherInt(s / ta), k: smoother(s / ta), v: v * smoother(s / ta)};
  const dA = v * ta / 2;
  if (s < ta + tc) return {d: dA + v * (s - ta), k: 1, v};
  const sd = s - ta - tc;
  const D = Math.abs(plan.x1 - plan.x0);
  if (sd >= td) return {d: D, k: 0, v: 0};
  const u = sd / td;
  return {d: dA + v * tc + v * td * (u - smootherInt(u)), k: 1 - smoother(u), v: v * (1 - smoother(u))};
}

export type WalkFrame = {
  /** root position along the walk axis (rig units, same space as x0/x1) */
  x: number;
  /** feet: world positions along the axis + lift/pitch; fwd relative to the root (for <Person>-style feet) */
  l: FootState; r: FootState;
  /** 0..1 how much "walk" is happening (ramps with speed) — drives bob, arm swing, lean */
  k: number;
  /** hips down (+) per the COM bob, sideways toward the stance foot, forward lean (deg), head pitch */
  hipBob: number; hipSway: number; lean: number; headPitch: number;
  /** arm swing (rig units of hand travel along the walk axis, + = forward), per side */
  armL: number; armR: number;
  angles: GaitBody;
  walking: boolean;
};
/** Everything for one frame of a planned walk. Feet are distance-matched (planted feet do not move in the world, ever). */
export function walkAt(plan: WalkPlan, t: number, o: {bodyU?: number} = {}): WalkFrame {
  const {d, k, v} = walkDistance(plan, t);
  const g = plan.gait;
  const st = strideAtDistance(d, {stepLen: plan.stepLen, duty: g.duty, liftH: g.liftH, k: clamp(k * 1.6), limp: g.limp});
  const speedK = g.speed > 0 ? v / g.speed : 0;
  const ang = gaitAngles(st.phase - g.duty / 2, plan.style, {speedK: clamp(speedK), bodyU: o.bodyU});
  const toWorld = (f: FootState): FootState => ({...f, world: plan.x0 + plan.dir * f.world});
  return {
    x: plan.x0 + plan.dir * d, l: toWorld(st.l), r: toWorld(st.r), k,
    hipBob: ang.comY, hipSway: ang.comX, lean: g.lean * k,
    headPitch: g.headDown,
    // shoulder swing (deg) → hand travel: 11° of shoulder ≈ 18 rig units of hand travel for our 189-u arm (≈ the old rig's swing)
    armL: ((ang.l.shoulder + 2) / 11) * 18,
    armR: ((ang.r.shoulder + 2) / 11) * 18,
    angles: ang, walking: d > 0 && d < Math.abs(plan.x1 - plan.x0),
  };
}

/* ------------------------------------------------ 6. LEGS FOR RIGS THAT DRAW THEM ------------------------------------------------ */
/** A side-view leg from the hip to a LOCKED foot, solved with 2-bone IK (knee forward). Use the gait angles for the foot's
 *  pitch and the toe bend. Returns hip, knee, ankle, heel, toe points (rig units, +x = travel direction). */
export function legToFoot(hip: Vec2, ankle: Vec2, o: {thigh?: number; shank?: number; footLen?: number; footPitch?: number; toeBend?: number} = {}) {
  const thigh = o.thigh ?? 118, shank = o.shank ?? 110, fl = o.footLen ?? 62;
  const ik = solveIK2(hip, ankle, thigh, shank, {pole: [1, 0.15], maxBendDeg: 150, soft: 0.04});
  const a = ((o.footPitch ?? 0) * Math.PI) / 180;
  const heel: Vec2 = [ik.end[0] - 16 * Math.cos(a), ik.end[1] + 16 * Math.sin(a) + 10];
  const ball: Vec2 = [ik.end[0] + fl * 0.72 * Math.cos(a), ik.end[1] - fl * 0.72 * Math.sin(a) + 10];
  const tb = ((o.toeBend ?? 0) * Math.PI) / 180;
  const toe: Vec2 = [ball[0] + fl * 0.28 * Math.cos(a - tb), ball[1] - fl * 0.28 * Math.sin(a - tb)];
  return {hip, knee: ik.mid, ankle: ik.end, heel, ball, toe, kneeBend: ik.bendDeg, reached: ik.reached};
}
