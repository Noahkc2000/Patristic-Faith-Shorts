/* =====================================================================================================================
   MotionLibrary — named, physically-timed BODY ACTIONS for the 2D rig (body-motion session, 2026-12-16).
   Owner: "almost all physics and movements known that exist for a person … to look amazing and realistic enough for any scene".

   PLAIN WORDS: a scene lists what a character DOES and WHEN, like stage directions:
       const plan: Plan = [
         {at: 0,   do: 'walk', style: 'elder'},          // walks in (stops by itself when the next action starts)
         {at: 2.4, do: 'kneelDown'},                     // anticipation → hips sink → robe pools → settle
         {at: 4.0, do: 'prostrate'},                     // forehead to the floor, hands flat in front
         {at: 6.5, do: 'standFromKneel'},
       ];
   `bodyAt(t, plan, opts)` returns the whole body for that frame (root position, lean, hip hinge, how far the hips have
   sunk, legs mode, hand targets and shapes, head pitch/tilt/turn, eyes, walk style, squash). It is a PURE function of time
   (no Math.random, no state), so every frame renders the same on every machine. <BodyActor> (src/engine/BodyActions.tsx)
   draws it with the normal <CharacterRig>, so every look, face and life detail stays exactly as it was.

   EVERY ACTION HAS: anticipation (a small move the other way, 3–6 f) → the action on an ARC with a slow-in/fast-out spacing
   chosen for its weight → overshoot 2–8 % → settle 6–10 f; body parts never start or stop on the same frame (torso leads,
   head +3 f, arms +4 f, hands +6 f, cloth +8 f). Holy figures (`holy`): half the anticipation, no overshoot, no squash, no
   flailing; stumble/joyJump/fearRecoil/despairCollapse become their dignified versions (see HOLY_SAFE).

   COORDINATES: rig units of <Person> (feet at y 0, hips −236, shoulders −405, head centre −545; 1 rig unit = `scale` px),
   +x = the side the character FACES (the actor mirrors it when flipped). Hand targets are in the UPPER-BODY frame (they ride
   the hip hinge with the torso) — use `toUpper()` to turn a point in the world (e.g. the floor, another person's head) into
   a hand target. Every hand target the library makes was checked with the rig's own IK (tools/qa_motion_library.ts).

   RESEARCH + NUMBERS: .claude/skills/animation-physics/references/08_MOTION_LIBRARY.md (catalogue, frame timings, sources).
   ===================================================================================================================== */

export type P = [number, number];
export type LegMode = 'stand' | 'kneel' | 'sit';
export type HandKindName = 'relaxed' | 'open' | 'point' | 'fist' | 'grip' | 'pinch' | 'bless' | 'pray' | 'cup' | 'palmUp';

export type WalkStyle = {
  /** rig units per second (screen px/s = speed × scale) */
  speed: number;
  /** steps per second (cadence) */
  sps: number;
  /** foot lift (rig units) */
  liftH: number;
  /** planted fraction of the stride: 0.62 walk · 0.35 run */
  duty: number;
  /** 0..1 limp on the left leg */
  limp: number;
  /** arm swing multiplier */
  arm: number;
  /** forward lean (deg) */
  lean: number;
  /** extra crouch (rig units the hips sink: sneaking, burdened) */
  crouch: number;
  /** head pitch while walking (−1 up … 1 down) */
  pitch: number;
};

export type BodyState = {
  /** root offset (rig units, +x = toward the facing side; +y = down). Feet stay planted relative to this. */
  dx: number; dy: number;
  /** whole-body rotation about the feet (deg, + = toward the facing side) */
  lean: number;
  /** upper-body bend at the hips (deg, + = forward toward the facing side). The actor shows it as a rotation in a 3/4 view
   *  and as a lowered, pitched torso in a front view (see BodyActor). */
  hinge: number;
  /** how far the hips have sunk (rig units): kneel ≈ 104, sit ≈ 84, crouch ≈ 30–50 */
  drop: number;
  legs: LegMode;
  /** feet above the ground (rig units) — jumps */
  lift: number;
  /** squash/stretch about the feet (1 = none; NEVER on holy figures) */
  sx: number; sy: number;
  /** explicit hand targets in the UPPER-BODY frame (undefined = the rig's own pose / rest) */
  hands?: {l: P; r: P};
  handShape?: {l?: HandKindName; r?: HandKindName};
  palmOut?: {l?: boolean; r?: boolean};
  /** head offset (rig units), pitch (−1 up … 1 down), roll tilt (deg), face turn (−1..1; + = toward the facing side) */
  headX: number; headY: number; pitch: number; tilt: number; turn: number;
  lookX: number; lookY: number;
  eyesClosed: number;
  /** turnaround helpers: body width multiplier (0.8–1) and the mirrored/back-view switches */
  widthK: number; flip: boolean; back: boolean;
  /** walk: undefined = standing still. k (0..1) ramps the stride in and out so feet never snap */
  walk?: WalkStyle & {k: number};
  /** extra follow-through for the robe hem / beard / veil (deg), added on top of the rig's own */
  hem: number; beard: number;
  /** optional prop/world points the action wants the scene to draw (e.g. a handed-over cup, a dove) in WORLD rig units */
  prop?: P;
  /** what the action reports about its object: 'holding' | 'released' | 'placed' | 'broken' … */
  tag?: string;
  /** QA: how far (rig units) the final reach clamp had to move a hand target (0 = the action's own target was reachable) */
  clamp?: number;
};

export const HIP = -236;
export const SHOULDER_Y = -405;
export const SHOULDER_X = 80;              // ±94 with roundShoulders
export const ARM_REACH = 189;              // L1 98 + L2 92 − 1 (Person.tsx)
export const ARM_MIN = 97;                 // the closest a hand gets to its own shoulder (elbow fully bent, Person.ik minD 95)
export const KNEEL_DROP = 104;             // = src/prayer/PrayerProps KNEEL_DROP (hips on the heels)
export const SIT_DROP = 84;                // bench / stone seat ≈ knee height
export const CROUCH_DROP = 42;
export const REST: {l: P; r: P} = {l: [-92, -217], r: [92, -217]};
export const FPS = 30;
const f = (n: number) => n / FPS;          // frames → seconds

export const NEUTRAL: BodyState = {
  dx: 0, dy: 0, lean: 0, hinge: 0, drop: 0, legs: 'stand', lift: 0, sx: 1, sy: 1,
  headX: 0, headY: 0, pitch: 0, tilt: 0, turn: 0, lookX: 0, lookY: 0, eyesClosed: 0,
  widthK: 1, flip: false, back: false, hem: 0, beard: 0,
};

/* ================================================ 1. CURVES (never linear) ================================================ */
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const lerpP = (a: P, b: P, u: number): P => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
export const ease = {
  inOut: (u: number) => { const x = clamp(u); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; },
  out: (u: number) => 1 - Math.pow(1 - clamp(u), 3),
  outQuad: (u: number) => 1 - (1 - clamp(u)) ** 2,
  in: (u: number) => clamp(u) ** 2,
  in3: (u: number) => clamp(u) ** 3,
  sine: (u: number) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(u)),
};
/** Anticipation → action → overshoot → settle in one 0..1 curve (generalises Person.snapCurve).
 *  ant = size of the counter-move (fraction), antEnd = when it peaks, over = overshoot fraction, settle = when it starts.
 *  heavy: the action phase eases IN harder (slow out of the start, fast arrival = weight). */
export function act(u: number, o: {ant?: number; antEnd?: number; over?: number; settle?: number; heavy?: boolean; snappy?: boolean} = {}): number {
  const a = o.ant ?? 0.08, ae = o.antEnd ?? 0.18, ov = o.over ?? 0.05, st = o.settle ?? 0.82;
  if (u <= 0) return 0;
  if (u >= 1) return 1;
  if (u < ae) return -a * ease.sine(u / ae);
  if (u < st) {
    const k = (u - ae) / (st - ae);
    const e = o.heavy ? (k < 0.6 ? 0.45 * ease.in(k / 0.6) : 0.45 + 0.55 * ease.out((k - 0.6) / 0.4)) : o.snappy ? ease.inOut(k) : smoother(k);
    return -a + (1 + ov + a) * e;
  }
  return 1 + ov - ov * ease.sine((u - st) / (1 - st));
}
/** smootherstep (peak speed 1.875× the average — a natural limb move; cubic in-out peaks at 3×) */
export const smoother = (u: number) => { const x = clamp(u); return x * x * x * (x * (x * 6 - 15) + 10); };
/** a big arm move needs time: seconds for a hand to travel `dist` rig units (hand speeds 1–2 m/s ≈ 400–750 u/s at our scale,
 *  minus the ease peaks) — 0.4 s minimum, 1.0 s for the biggest sweeps */
export const moveTime = (dist: number, holy?: boolean) => clamp(0.25 + dist / 640, 0.3, 1.0) * (holy ? 1.2 : 1);
/** the act() window that gives a hand move of `dist` its moveTime: act() spends 64 % of its window on the main move (18 % wind-up,
 *  18 % settle) and lagU() trims `lag` frames off the front */
export const actWindow = (dist: number, lag = 0, holy?: boolean) => moveTime(dist, holy) / 0.64 + lag / 30;
/** holy-aware option set: holy figures get half the anticipation and no visible overshoot (dignified, never jerky) */
const actO = (holy: boolean | undefined, o: Parameters<typeof act>[1] = {}) =>
  holy ? {...o, ant: (o.ant ?? 0.08) * 0.5, over: Math.min(0.01, o.over ?? 0.05)} : o;
/** a channel delayed by `frames` (the follow-through cascade) and re-normalised to its own window */
const lagU = (sec: number, dur: number, frames: number) => clamp((sec - f(frames)) / Math.max(1e-3, dur - f(frames)));
/** point on an arc from a to b (bulge = fraction of the chord the path bows out, toward `side` (+1 left of travel, −1 right)) */
export function arc(a: P, b: P, u: number, bulge = 0.18, side = 1): P {
  const m = lerpP(a, b, u), dx = b[0] - a[0], dy = b[1] - a[1];
  const h = Math.sin(Math.PI * clamp(u)) * bulge * side;
  return [m[0] - dy * h, m[1] + dx * h];
}
/** a hand path that bows AWAY from its own shoulder: the bow goes to whichever side of the chord keeps the hand farther from
 *  the shoulder (rising past it → out to the side; reaching across the body → down in front of the chest), and grows (up to 0.6
 *  of the chord) until the whole path stays outside the elbow-bend limit (ARM_MIN), so the hand never has to pop round the
 *  shoulder. Pure function of (a, b, body): the same path every frame. body: -1 left hand, 1 right hand */
export function arcOut(a: P, b: P, u: number, bulge = 0.18, body: 1 | -1 = 1, sx = SHOULDER_X): P {
  return arc(a, b, u, ...pathBow(a, b, bulge, body, sx));
}
const pathBow = (a: P, b: P, bulge: number, body: 1 | -1, sx: number): [number, number] => {
  const S: P = [body * sx, SHOULDER_Y];
  const minDist = (bg: number, sg: number) => { let m = 1e9; for (let i = 1; i < 12; i++) { const q = arc(a, b, i / 12, bg, sg); m = Math.min(m, Math.hypot(q[0] - S[0], q[1] - S[1])); } return m; };
  const mid = (sg: number) => arc(a, b, 0.5, Math.abs(bulge), sg);
  const sg = Math.hypot(mid(1)[0] - S[0], mid(1)[1] - S[1]) + (mid(1)[1] - mid(-1)[1]) * 0.05 >= Math.hypot(mid(-1)[0] - S[0], mid(-1)[1] - S[1]) ? 1 : -1;
  let bg = Math.abs(bulge);
  const ends = Math.min(Math.hypot(a[0] - S[0], a[1] - S[1]), Math.hypot(b[0] - S[0], b[1] - S[1]));
  while (bg < 0.6 && minDist(bg, sg) < Math.min(ARM_MIN + 3, ends)) bg += 0.04;
  return [bg, sg];
};
/** quadratic Bézier a → b pulled toward ctrl (for hand paths that must go round something, e.g. up the chest to the face) */
export function bez(a: P, ctrl: P, b: P, u: number): P {
  const x = clamp(u), m = 1 - x;
  return [m * m * a[0] + 2 * m * x * ctrl[0] + x * x * b[0], m * m * a[1] + 2 * m * x * ctrl[1] + x * x * b[1]];
}
/** a hand coming up IN FRONT of the chest to the face/chest (weeping, hand to the mouth, to the heart): the path stays ≥ 97 u from
 *  its own shoulder (the elbow-bend limit) by bowing toward the middle of the chest. body: -1 left hand, 1 right hand */
export const viaChest = (a: P, b: P, u: number, body: 1 | -1): P => bez(a, [0, -300], b, u);   // both hands pass the chest centre at different moments — they never cross into an X (owner rule)
/** small seeded value noise (deterministic; for crowds and tremors) */
export function hash(n: number) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
export function vnoise(x: number, seed = 0) {
  const i = Math.floor(x), fr = x - i, s = fr * fr * (3 - 2 * fr);
  return lerp(hash(i + seed * 57.3), hash(i + 1 + seed * 57.3), s) * 2 - 1;
}

/* ================================================ 2. WALK STYLES ================================================
   Numbers from gait research (older adults walk slower with shorter steps, cadence ≈ 100–115 steps/min; normal adult
   ≈ 1.3 m/s, ~110 steps/min; antalgic gait shortens stance on the painful side) and Richard Williams' timings (12 f per
   step = brisk, 16 f = slow, 8 f = fast walk / run). 400 rig units ≈ 1 m (frame-critic), so 1.3 m/s ≈ 520 u/s at life size —
   our cartoon legs are short (hips at 236 u), so speeds are scaled to the leg: step length ≈ 0.75 × leg for a normal walk. */
export const WALKS = {
  normal:     {speed: 110, sps: 1.8, liftH: 12, duty: 0.62, limp: 0, arm: 1, lean: 2, crouch: 0, pitch: 0},
  brisk:      {speed: 170, sps: 2.3, liftH: 14, duty: 0.6, limp: 0, arm: 1.35, lean: 4, crouch: 0, pitch: 0},
  stroll:     {speed: 80, sps: 1.5, liftH: 10, duty: 0.64, limp: 0, arm: 0.7, lean: 1, crouch: 0, pitch: 0},
  elder:      {speed: 62, sps: 1.75, liftH: 6, duty: 0.68, limp: 0, arm: 0.45, lean: 5, crouch: 8, pitch: 0.12},
  weary:      {speed: 60, sps: 1.4, liftH: 6, duty: 0.66, limp: 0, arm: 0.35, lean: 3, crouch: 6, pitch: 0.3},
  grief:      {speed: 50, sps: 1.3, liftH: 5, duty: 0.66, limp: 0, arm: 0.2, lean: 4, crouch: 8, pitch: 0.42},
  procession: {speed: 55, sps: 1.3, liftH: 8, duty: 0.66, limp: 0, arm: 0, lean: 0.5, crouch: 0, pitch: 0.08},
  cautious:   {speed: 55, sps: 1.1, liftH: 18, duty: 0.7, limp: 0, arm: 0.3, lean: 3, crouch: 30, pitch: 0},
  limp:       {speed: 70, sps: 1.6, liftH: 8, duty: 0.62, limp: 0.85, arm: 0.6, lean: 3, crouch: 4, pitch: 0.06},
  burdened:   {speed: 58, sps: 1.5, liftH: 6, duty: 0.7, limp: 0, arm: 0, lean: 7, crouch: 14, pitch: 0.15},
  /** run: a flight phase (duty < 0.5), hips highest in the air, strong lean, high knees */
  run:        {speed: 360, sps: 3.2, liftH: 34, duty: 0.36, limp: 0, arm: 2, lean: 9, crouch: 10, pitch: 0},
  /** the Via Dolorosa: a heavy beam on the shoulder — slow, short, uneven */
  crossBearer:{speed: 45, sps: 1.3, liftH: 5, duty: 0.72, limp: 0.25, arm: 0, lean: 9, crouch: 18, pitch: 0.2},
} satisfies Record<string, WalkStyle>;
export type WalkName = keyof typeof WALKS;

/* ================================================ 3. THE ACTION LIST ================================================ */
export type Step = {
  /** start time (seconds, usually a word time from the timeline) */
  at: number;
  do: ActionName;
  /** seconds; every action has a researched default */
  dur?: number;
  /** walk: style name or a full style · run: same */
  style?: WalkName | WalkStyle;
  /** how big: bow depth (deg), jump height, gesture size (0..1.5) */
  amount?: number;
  /** a point in WORLD rig units of THIS actor (feet = [0,0], +x = facing side): what to point at / touch / embrace / give to */
  target?: P;
  /** which hand does it (default the facing-side hand 'r') */
  hand?: 'l' | 'r';
  /** cycles: how many repetitions per second (rowing, digging…) */
  rate?: number;
};

export type Ctx = {holy?: boolean; elder?: boolean; fps?: number; seed?: number; roundShoulders?: boolean; build?: number;
  /** how much of a forward bow is seen FROM THE FRONT (0 = side/3-4 view: the torso rotates; 1 = front view: it lowers and
   *  foreshortens). BodyActor sets it from its `view`. Actions use it so hands placed in the world (floor, a head) still land. */
  frontK?: number;
  /** mastery 2026-12-17 (opt-in, set by BodyActor from `arms: 'real'` / `armsReal`): arm paths as measured on real people —
   *  nearly straight hand paths (bow 6 % instead of 16 %, so a blessing hand rises in front of the body instead of swinging
   *  the elbow out), two-handed poses never mirror twins (the second hand a little lower and narrower), weeping hands come
   *  to the face from their own sides (no crossed-forearm X on the way). */
  realArms?: boolean};
/** +1 while the body still faces its original way, −1 after a turnaround (root moves are along the CURRENT facing) */
const fw = (s: BodyState) => (s.flip ? -1 : 1);
type Fn = (sec: number, dur: number, from: BodyState, s: Step, c: Ctx) => BodyState;

const shoulderX = (c: Ctx) => (c.roundShoulders ? 94 : SHOULDER_X) * (c.build ?? 1);
/** the rest hands of the current state (explicit or the rig rest) */
const handsOf = (s: BodyState): {l: P; r: P} => s.hands ?? REST;

/** turn a point given in the actor's WORLD rig frame (feet at the root) into the UPPER-BODY frame of a state (the frame hand
 *  targets live in): undo the root offset, the whole-body lean about the feet, the hip sink and the hip hinge. */
export function toUpper(w: P, s: Pick<BodyState, 'dx' | 'dy' | 'lean' | 'drop' | 'hinge'> & {flip?: boolean}, frontK = 0): P {
  // root + lean (lean rotates about the feet at the root); after a turnaround the body faces the other way
  let x = (w[0] - s.dx) * (s.flip ? -1 : 1), y = w[1] - s.dy;
  const lr = (-s.lean * Math.PI) / 180;
  [x, y] = [x * Math.cos(lr) - y * Math.sin(lr), x * Math.sin(lr) + y * Math.cos(lr)];
  // hips sink (the upper body moves down by drop + the front-view bow drop)
  const hr = s.hinge * (1 - frontK);
  y -= s.drop + bowDrop(s.hinge, frontK);
  // undo the hinge rotation about the hip
  const r = (-hr * Math.PI) / 180, px = x, py = y - HIP;
  return [px * Math.cos(r) - py * Math.sin(r), HIP + px * Math.sin(r) + py * Math.cos(r)];
}
/** the inverse: a point in the upper-body frame → world rig frame (for drawing what a hand holds) */
export function fromUpper(u: P, s: Pick<BodyState, 'dx' | 'dy' | 'lean' | 'drop' | 'hinge'> & {flip?: boolean}, frontK = 0): P {
  const hr = (s.hinge * (1 - frontK) * Math.PI) / 180, px = u[0], py = u[1] - HIP;
  let x = px * Math.cos(hr) - py * Math.sin(hr), y = HIP + px * Math.sin(hr) + py * Math.cos(hr);
  y += s.drop + bowDrop(s.hinge, frontK);
  const lr = (s.lean * Math.PI) / 180;
  [x, y] = [x * Math.cos(lr) - y * Math.sin(lr), x * Math.sin(lr) + y * Math.cos(lr)];
  return [x * (s.flip ? -1 : 1) + s.dx, y + s.dy];
}
/** in a FRONT view a forward bow comes toward the camera: the torso foreshortens, so the shoulders/head come DOWN by
 *  (1 − cos) of the torso length (≈ 310 u hip → head) instead of rotating sideways */
export const bowDrop = (hingeDeg: number, frontK: number) => frontK * 310 * (1 - Math.cos((Math.abs(hingeDeg) * Math.PI) / 180)) * 0.9;

/** clamp a hand target to what the arm can reach from its shoulder (keeps the hand ON its target line, never stretched) */
export function reach(tgt: P, side: -1 | 1, c: Ctx = {}): P {
  const S: P = [side * shoulderX(c), SHOULDER_Y], dx = tgt[0] - S[0], dy = tgt[1] - S[1], d = Math.hypot(dx, dy) || 1;
  // the elbow bends at most ~145° (Person.ik minD = 95): a hand can't come closer than ~97 u to its own shoulder either
  const max = ARM_REACH - 2, min = ARM_MIN;
  if (d > max) return [S[0] + (dx / d) * max, S[1] + (dy / d) * max];
  if (d >= min) return tgt;
  // too close: push straight out from the shoulder (continuous along any path that doesn't run through the shoulder itself —
  // route hand paths AROUND the shoulder with arcOut()/viaChest() so it never has to)
  return [S[0] + (dx / d) * min, S[1] + (dy / d) * min];
}

/** blend two states (numbers lerp; discrete fields switch at the midpoint) */
export function blend(a: BodyState, b: BodyState, u: number): BodyState {
  const k = clamp(u);
  const n = (x: number, y: number) => lerp(x, y, k);
  const ha = a.hands, hb = b.hands;
  return {
    ...(k < 0.5 ? a : b),
    dx: n(a.dx, b.dx), dy: n(a.dy, b.dy), lean: n(a.lean, b.lean), hinge: n(a.hinge, b.hinge), drop: n(a.drop, b.drop),
    lift: n(a.lift, b.lift), sx: n(a.sx, b.sx), sy: n(a.sy, b.sy),
    headX: n(a.headX, b.headX), headY: n(a.headY, b.headY), pitch: n(a.pitch, b.pitch), tilt: n(a.tilt, b.tilt), turn: n(a.turn, b.turn),
    lookX: n(a.lookX, b.lookX), lookY: n(a.lookY, b.lookY), eyesClosed: n(a.eyesClosed, b.eyesClosed), widthK: n(a.widthK, b.widthK),
    hem: n(a.hem, b.hem), beard: n(a.beard, b.beard),
    hands: ha || hb ? {l: lerpP((ha ?? REST).l, (hb ?? REST).l, k), r: lerpP((ha ?? REST).r, (hb ?? REST).r, k)} : undefined,
    legs: a.legs === b.legs ? a.legs : (a.drop > 1 ? a.legs : b.legs),
  };
}

/* ---------------- shared building blocks ---------------- */
/** STOP: any action that starts while the body is still walking first brings the walk to rest — the stride amplitude ramps
 *  to 0 over ~10 f while the root glides on with decaying speed (momentum), and the body pitches back 2–3° then settles. */
function settleWalk(from: BodyState, sec: number): BodyState {
  const w = from.walk;
  if (!w || w.k <= 0) return from;
  const T = f(12), k = clamp(sec / T);
  // distance covered while decelerating: v0·T·(1 − (1−k)²)/2 … eased (no skating: stride amplitude shrinks with the speed)
  const v0 = w.speed * w.k, glide = v0 * T * (k - k * k / 2);
  const back = Math.sin(Math.PI * clamp(sec / f(16))) * -2.5 * w.k;           // the stop: upper body pitches back, then settles
  return {...from, dx: from.dx + glide * fw(from), lean: from.lean * (1 - ease.out(k)) + back,
    walk: k >= 1 ? undefined : {...w, k: w.k * (1 - ease.out(k)), speed: w.speed * (1 - k)}, pitch: lerp(from.pitch, 0, ease.inOut(k) * 0.5)};
}

/* ================================================ 4. ACTIONS ================================================ */
const A: Record<string, {dur: number; fn: Fn; holySafe?: string; about: string}> = {};
export type ActionName =
  | 'idle' | 'walk' | 'run' | 'stop'
  | 'kneelDown' | 'standFromKneel' | 'sitDown' | 'standFromSit' | 'crouch' | 'rise'
  | 'bowHead' | 'bowWaist' | 'prostrate' | 'riseFromProstrate'
  | 'turnAround' | 'turnToBack' | 'turnToFront' | 'lookBack'
  | 'stumble' | 'falter' | 'despairCollapse' | 'joyJump' | 'fearRecoil' | 'aweStepBack' | 'weep'
  | 'point' | 'beckon' | 'teach' | 'bless' | 'raiseArms' | 'orans' | 'reachUp' | 'handToHeart' | 'stopHand'
  | 'embrace' | 'give' | 'receive' | 'layOnHands' | 'breakBread' | 'washFeet' | 'pickUp' | 'putDown'
  | 'carryShoulder' | 'carryHead' | 'carryFront' | 'carryChild'
  | 'row' | 'haulNet' | 'dig' | 'sweep' | 'knead'
  | 'lieDown' | 'getUp' | 'mount' | 'dismount';

const def = (name: ActionName, dur: number, about: string, fn: Fn, holySafe?: ActionName) => { A[name] = {dur, fn, about, holySafe}; };

/* ---------- standing still / walking ---------- */
def('idle', 1, 'stand still: the stopping walk settles, the hands go back to rest (the rig keeps breathing, blinking, shifting weight)', (sec, dur, from) => {
  const base = settleWalk(from, sec);
  const k = ease.inOut(clamp(sec / f(14)));
  return {...base, hinge: lerp(from.hinge, 0, k), drop: from.legs === 'stand' ? lerp(from.drop, 0, k) : from.drop, pitch: lerp(base.pitch, 0, k),
    hands: from.hands ? {l: lerpP(from.hands.l, REST.l, k), r: lerpP(from.hands.r, REST.r, k)} : undefined, handShape: k > 0.6 ? undefined : from.handShape};
});
def('walk', 99, 'walk (style: normal brisk stroll elder weary grief procession cautious limp burdened crossBearer): the stride ramps in over 8 f with a forward weight shift first; feet stay planted (root speed = stride speed)', (sec, dur, from, s, c) => {
  const st: WalkStyle = typeof s.style === 'object' ? s.style : WALKS[(s.style as WalkName) ?? (c.elder ? 'elder' : 'normal')];
  const sty = c.holy ? {...st, arm: Math.min(st.arm, 0.8)} : st;
  // START: weight shifts forward onto the stance foot (anticipation, 4–6 f), then the stride amplitude grows over 8 f
  const start = from.walk ? 1 : clamp((sec - f(4)) / f(10));
  const k = ease.inOut(start);
  // travel = ∫ speed·k dt (so the root speed always equals the stride speed: no skating)
  const t0 = from.walk ? 0 : f(4), T = f(10);
  const travelled = sec <= t0 ? 0 : sec < t0 + T ? sty.speed * integEase(sec - t0, T) : sty.speed * (T / 2 + (sec - t0 - T));
  const preLean = from.walk ? 0 : Math.sin(Math.PI * clamp(sec / f(8))) * 1.5;
  const crouchK = ease.inOut(clamp(sec / f(10)));
  return {...from, dx: from.dx + travelled * fw(from), lean: lerp(from.lean, 0, crouchK) + preLean, drop: lerp(from.drop, sty.crouch, crouchK), legs: 'stand',
    hinge: lerp(from.hinge, 0, crouchK), pitch: lerp(from.pitch, sty.pitch, crouchK),
    hands: from.hands && sty.arm > 0 ? {l: lerpP(from.hands.l, REST.l, crouchK), r: lerpP(from.hands.r, REST.r, crouchK)} : from.hands,
    walk: {...sty, k}};
});
/** ∫₀^τ easeInOut(t/T) dt — distance covered while a speed ramps up with ease.inOut */
function integEase(tau: number, T: number) {
  const n = 12; let s = 0;
  for (let i = 0; i < n; i++) s += ease.inOut((tau * (i + 0.5)) / n / T);
  return (s / n) * tau;
}
def('run', 99, 'run: flight phase, high knees, strong lean, fast arm pump (holy figures never run)', (sec, dur, from, s, c) =>
  A.walk.fn(sec, dur, from, {...s, style: (s.style as WalkName) ?? 'run'}, c), 'walk');
def('stop', 0.6, 'stop walking: last step shortens, the body pitches back 2–3° and settles (momentum)', (sec, dur, from) => settleWalk(from, sec));

/* ---------- kneel / stand / sit ---------- */
def('kneelDown', 1.0, 'kneel (both knees): weight shifts + a small rise (4 f) → hips sink 104 u with the torso hinging 10–14° forward for balance, one hand reaching toward the knee → robe pools → torso straightens, small settle bounce', (sec, dur0, from0, s, c) => {
  const from = settleWalk(from0, sec);
  const dur = c.elder ? dur0 * 1.45 : dur0;
  const u = clamp(sec / dur);
  const d = act(u, actO(c.holy, {ant: 0.04, antEnd: 0.12, over: 0.035, settle: 0.86, heavy: true}));
  const hingeK = Math.sin(Math.PI * clamp(u / 0.85)) * (c.elder ? 16 : 11);
  const handU = lagU(sec, dur, 6);
  const knee: P = [74, -300 + 70 * ease.inOut(handU)];            // the facing-side hand slides toward the thigh/knee, then rests
  const hk = Math.sin(Math.PI * clamp(handU / 0.9));
  const h = handsOf(from);
  return {...from, drop: lerp(from.drop, KNEEL_DROP, d), legs: 'kneel', hinge: lerp(from.hinge, 0, u) + hingeK,
    pitch: lerp(from.pitch, 0.18, ease.inOut(lagU(sec, dur, 3))) - 0.05 * hk, hem: -3 * Math.sin(Math.PI * clamp(lagU(sec, dur, 8))),
    hands: {l: lerpP(h.l, [-88, -246], ease.inOut(handU)), r: lerpP(h.r, knee, hk * 0.7 + ease.inOut(handU) * 0.3) as P},
    handShape: {l: 'relaxed', r: hk > 0.4 ? 'open' : 'relaxed'}};
});
def('standFromKneel', 1.2, 'rise from kneeling: torso pitches forward (flexion momentum, 10 f) → hand pushes on the knee → legs extend (14 f) → torso comes up with a 2° overshoot back → settle', (sec, dur0, from, s, c) => {
  const dur = c.elder ? dur0 * 1.5 : dur0;
  const u = clamp(sec / dur);
  const flex = Math.sin(Math.PI * clamp(u / 0.7)) * (c.elder ? 24 : 17);
  const ext = act(clamp((u - 0.22) / 0.78), actO(c.holy, {ant: 0, over: 0.02, settle: 0.85}));
  const push = Math.sin(Math.PI * clamp((u - 0.05) / 0.6));
  const h = handsOf(from);
  return {...from, drop: lerp(from.drop, 0, ext), legs: ext >= 0.999 ? 'stand' : from.legs, hinge: lerp(from.hinge, 0, ease.inOut(u)) + flex - (c.holy ? 0 : 2 * Math.sin(Math.PI * clamp((u - 0.75) / 0.25))),
    pitch: lerp(from.pitch, 0, ease.inOut(lagU(sec, dur, 3))) + 0.12 * push,
    hands: {l: lerpP(h.l, REST.l, ease.inOut(u)), r: lerpP(lerpP(h.r, REST.r, ease.inOut(u)), [80, -262], push * 0.85)},
    handShape: {l: 'relaxed', r: push > 0.4 ? 'open' : 'relaxed'}, hem: 3 * Math.sin(Math.PI * clamp(lagU(sec, dur, 8)))};
});
def('sitDown', 1.0, 'sit on a bench/stone: glance down/back, torso hinges forward 20° (counterweight) → hips lower 84 u, slowing into the seat (eccentric) → small settle, torso back upright', (sec, dur0, from0, s, c) => {
  const from = settleWalk(from0, sec);
  const dur = c.elder ? dur0 * 1.4 : dur0;
  const u = clamp(sec / dur);
  const d = act(u, actO(c.holy, {ant: 0.02, antEnd: 0.1, over: 0.03, settle: 0.8}));
  const lean = Math.sin(Math.PI * clamp(u / 0.85)) * (c.elder ? 26 : 19);
  const hk = ease.inOut(lagU(sec, dur, 6));
  const h = handsOf(from);
  return {...from, drop: lerp(from.drop, SIT_DROP, d), legs: 'sit', hinge: lerp(from.hinge, 3, ease.inOut(u)) + lean,
    pitch: lerp(from.pitch, 0.05, hk) + 0.2 * Math.sin(Math.PI * clamp(u / 0.4)),
    hands: {l: lerpP(h.l, [-96, -238], hk), r: lerpP(h.r, [96, -240], hk)}, handShape: {l: 'relaxed', r: 'relaxed'}};
});
def('standFromSit', 1.4, 'sit-to-stand (Schenkman 4 phases): flexion momentum (trunk forward 28°, 12 f) → momentum transfer / seat-off → vertical extension (14 f) → stabilisation with a small back sway', (sec, dur0, from, s, c) => {
  const dur = c.elder ? dur0 * 1.5 : dur0;
  const u = clamp(sec / dur);
  const flex = Math.sin(Math.PI * clamp(u / 0.72)) * (c.elder ? 36 : 28);
  const ext = act(clamp((u - 0.28) / 0.72), actO(c.holy, {ant: 0, over: 0.02, settle: 0.84}));
  const push = c.elder ? Math.sin(Math.PI * clamp((u - 0.05) / 0.55)) : 0;      // elders push on their thighs
  const h = handsOf(from);
  return {...from, drop: lerp(from.drop, 0, ext), legs: ext >= 0.999 ? 'stand' : from.legs,
    hinge: lerp(from.hinge, 0, ease.inOut(u)) + flex - (c.holy ? 0 : 1.8 * Math.sin(Math.PI * clamp((u - 0.78) / 0.22))),
    pitch: lerp(from.pitch, 0, ease.inOut(u)) + 0.1 * Math.sin(Math.PI * clamp(u / 0.6)),
    hands: {l: lerpP(lerpP(h.l, REST.l, ease.inOut(u)), [-82, -258], push), r: lerpP(lerpP(h.r, REST.r, ease.inOut(u)), [82, -258], push)}};
});
def('crouch', 0.5, 'crouch / squat a little (to look closer, to hide): hips sink 42 u, torso forward 8°', (sec, dur, from0, s, c) => {
  const from = settleWalk(from0, sec);
  const d = act(clamp(sec / dur), actO(c.holy, {ant: 0.05, over: 0.05}));
  return {...from, drop: lerp(from.drop, (s.amount ?? 1) * CROUCH_DROP, d), legs: 'stand', hinge: lerp(from.hinge, 8, d)};
});
def('rise', 0.5, 'rise from a crouch', (sec, dur, from, s, c) => {
  const d = act(clamp(sec / dur), actO(c.holy, {ant: 0.06, over: 0.03}));
  return {...from, drop: lerp(from.drop, 0, d), hinge: lerp(from.hinge, 0, d)};
});

/* ---------- bows and prostration ---------- */
def('bowHead', 0.6, 'a respectful nod-bow: eyes lower first (2 f), head pitches down over 8 f, holds, lifts slower than it fell', (sec, dur, from0, s, c) => {
  const from = settleWalk(from0, sec);
  const down = act(clamp(sec / f(12)), actO(c.holy, {ant: 0.05, over: 0.04}));
  const up = sec > dur - f(14) ? ease.inOut((sec - (dur - f(14))) / f(14)) : 0;
  const k = down * (1 - up);
  return {...from, pitch: lerp(from.pitch, 0.55 * (s.amount ?? 1), k), headY: lerp(from.headY, 8, k), eyesClosed: 0.35 * k, lookY: lerp(from.lookY, 0.5, ease.out(clamp(sec / f(6))) * (1 - up))};
});
def('bowWaist', 1.8, 'a bow from the hips (depth = amount, default 35°): 3 f rise → down 16 f (head and hands follow, hands slide down the thighs) → hold → up 20 f (slower than down)', (sec, dur, from0, s, c) => {
  const from = settleWalk(from0, sec);
  const depth = s.amount ?? 35;
  const dn = act(clamp(sec / f(20)), actO(c.holy, {ant: 0.06, antEnd: 0.15, over: 0.04, settle: 0.8}));
  const upStart = dur - f(22);
  const up = sec > upStart ? ease.inOut((sec - upStart) / f(22)) : 0;
  const k = dn * (1 - up);
  const hk = ease.inOut(lagU(Math.min(sec, upStart), f(20), 4)) * (1 - ease.inOut(clamp((sec - upStart - f(3)) / f(19))));
  const h = handsOf(from);
  return {...from, hinge: lerp(from.hinge, depth, k), pitch: lerp(from.pitch, 0.35, ease.inOut(lagU(sec, f(20), 3)) * (1 - up)),
    lean: lerp(from.lean, -1.5, k),                    // hips go back a little so the weight stays over the feet
    hands: {l: lerpP(h.l, [-76, -222], hk), r: lerpP(h.r, [84, -222], hk)}, handShape: {l: 'relaxed', r: 'relaxed'},
    hem: -4 * Math.sin(Math.PI * clamp(lagU(sec, f(26), 8))) + 3 * Math.sin(Math.PI * clamp((sec - upStart - f(8)) / f(20)))};
});
def('prostrate', 2.4, 'full prostration (proskynesis / metania — Matt 2:11 "fell down and worshipped"): kneel (if standing) → hands go down to the floor in front → torso folds forward ~78° until the forehead nearly touches the floor → hold, breathing', (sec, dur, from0, s, c) => {
  const from = settleWalk(from0, sec);
  const kneelT = from.legs === 'kneel' && from.drop > KNEEL_DROP * 0.9 ? 0 : 0.9;
  let st = from;
  if (kneelT > 0) st = A.kneelDown.fn(Math.min(sec, kneelT), kneelT, from, s, c);
  const u = clamp((sec - kneelT * 0.75) / 1.1);
  const fold = act(u, actO(c.holy, {ant: 0.03, over: 0.02, settle: 0.85, heavy: false}));
  const depth = s.amount ?? 52;   // > 55° the far shoulder of our front-drawn torso lifts away from the floor (see 08 §4)
  const hinge = lerp(st.hinge, depth, fold);
  const nextBody = {...st, hinge, drop: st.drop};
  // the palms go to the floor ahead of the knees, shoulder-width apart, reached in the WORLD then converted to the hand frame
  const floorL: P = [150, -34], floorR: P = [232, -34];   // the WRIST target: the palm drawn past it rests on the floor
  const handU = ease.inOut(clamp((sec - kneelT * 0.75 - f(4)) / 0.9));
  const h = handsOf(st);
  const tl = toUpper(floorL, nextBody, c.frontK), tr = toUpper(floorR, nextBody, c.frontK);
  return {...nextBody, pitch: lerp(st.pitch, 0.6, fold), eyesClosed: 0.8 * fold,
    hands: {l: lerpP(h.l, reach(tl, -1, c), handU), r: lerpP(h.r, reach(tr, 1, c), handU)}, handShape: {l: handU > 0.6 ? 'open' : 'relaxed', r: handU > 0.6 ? 'open' : 'relaxed'},
    hem: -3 * Math.sin(Math.PI * clamp(u * 1.2))};
});
def('riseFromProstrate', 1.3, 'come up from a prostration to kneeling upright: push with the hands, torso unfolds (head last)', (sec, dur, from, s, c) => {
  const u = clamp(sec / dur);
  const k = act(u, actO(c.holy, {ant: 0.03, over: 0.02, settle: 0.82}));
  const h = handsOf(from);
  const handK = ease.inOut(clamp((u - 0.25) / 0.75));
  return {...from, hinge: lerp(from.hinge, 4, k), pitch: lerp(from.pitch, 0.12, ease.inOut(lagU(sec, dur, 4))), eyesClosed: lerp(from.eyesClosed, 0, ease.inOut(u)),
    hands: {l: lerpP(h.l, [-88, -246], handK), r: lerpP(h.r, [88, -246], handK)}, handShape: {l: 'relaxed', r: 'relaxed'}};
});

/* ---------- turning ---------- */
const turnFn = (toBack: boolean | 'front', mirror: boolean): Fn => (sec, dur, from0, s, c) => {
  const from = settleWalk(from0, sec);
  // EYES lead (0 f), HEAD (+2–3 f), BODY (+4 f): the body turns through the narrow side view, and swaps at the narrowest frame
  const eyeU = ease.out(clamp(sec / f(5)));
  const headU = act(lagU(sec, dur, 3), actO(c.holy, {ant: 0.06, over: 0.05}));
  const bodyU = ease.inOut(lagU(sec, dur, 5));
  const narrow = Math.sin(Math.PI * bodyU);
  const swapped = bodyU >= 0.5;
  const turnTarget = toBack === 'front' ? 0.3 : toBack ? 0 : -Math.abs(from.turn || 0.5);
  const turn = toBack === true ? lerp(from.turn, 0, headU) : lerp(from.turn, -turnTarget * (mirror ? -1 : 1), headU);
  return {...from, lookX: lerp(from.lookX, mirror ? 0.8 : 0, eyeU) * (1 - ease.inOut(clamp((sec - f(6)) / f(8)))),
    turn: swapped && mirror ? -turn : turn, widthK: 1 - (toBack === true || toBack === 'front' ? 0.2 : 0.12) * narrow,
    flip: mirror && swapped ? !from.flip : from.flip, back: toBack === true ? swapped : toBack === 'front' ? !swapped && from.back : from.back,
    hem: (swapped ? -1 : 1) * 5 * Math.sin(Math.PI * clamp(lagU(sec, dur, 8) * 1.4)), beard: 3 * Math.sin(Math.PI * clamp(lagU(sec, dur, 6) * 1.3)),
    tilt: from.tilt + 2 * narrow * (c.holy ? 0.5 : 1)};
};
def('turnAround', 0.6, 'turn to face the other way: eyes (0 f) → head (+3 f) → body (+5 f) through the narrow side-on view (width ×0.88), the mirror swap hidden at the narrowest frame, robe hem swings out and back, a blink on frame 2', turnFn(false, true));
def('turnToBack', 0.6, 'turn away from the camera (to walk off / look at something behind): the back view swaps in at the narrowest frame', turnFn(true, false));
def('turnToFront', 0.6, 'turn from the back view to face the camera', turnFn('front', false));
def('lookBack', 1.2, 'glance back over the shoulder (head + eyes, shoulders 30 % of it), then return', (sec, dur, from0, s, c) => {
  const from = settleWalk(from0, sec);
  const k = act(clamp(sec / f(9)), actO(c.holy, {ant: 0.08, over: 0.06})) * (1 - ease.inOut(clamp((sec - (dur - f(10))) / f(10))));
  return {...from, turn: lerp(from.turn, -0.85, k), lookX: lerp(from.lookX, -1, ease.out(clamp(sec / f(4))) * (1 - ease.inOut(clamp((sec - (dur - f(12))) / f(12))))), lean: from.lean - 1.5 * k, tilt: from.tilt - 3 * k};
});

/* ---------- loss of balance and strong emotions ---------- */
def('stumble', 1.1, 'trip + recovery (lowering strategy, the common one): foot catches → 3 f reflex delay → body pitches forward 16°, arms fly forward/out → a quick short recovery step → the torso rights itself with an overshoot back → settle (NEVER holy figures: they "falter")', (sec, dur, from, s, c) => {
  const pitchK = sec < f(3) ? 0.15 * ease.in(sec / f(3)) : sec < f(11) ? lerp(0.15, 1, ease.out((sec - f(3)) / f(8))) : 1 - act(clamp((sec - f(11)) / (dur - f(11))), {ant: 0, over: 0.18, settle: 0.7});
  const arms = sec < f(4) ? 0 : Math.sin(Math.PI * clamp((sec - f(4)) / f(20)));
  const step = ease.out(clamp((sec - f(6)) / f(7)));
  const w = from.walk;
  const glide = (w ? w.speed * w.k : 40) * Math.min(sec, f(10));
  return {...from, walk: w ? {...w, k: w.k * (1 - ease.out(clamp(sec / f(8))))} : undefined, dx: from.dx + (glide + 34 * step) * fw(from),
    lean: 16 * pitchK, hinge: 6 * pitchK, pitch: -0.3 * arms, lookY: -0.4 * arms,
    hands: {l: arcOut(REST.l, [60, -400], arms, 0.2, -1), r: arcOut(REST.r, [200, -360], arms, 0.2, 1)}, handShape: {l: arms > 0.4 ? 'open' : 'relaxed', r: arms > 0.4 ? 'open' : 'relaxed'},
    hem: -6 * arms, sy: 1, sx: 1};
}, 'falter');
def('falter', 1.4, 'the dignified stumble (Christ under the cross): the step gives, the body sinks to ONE knee with a hand to the ground, steady face, no flailing', (sec, dur, from0, s, c) => {
  const from = settleWalk(from0, sec);
  const st = A.kneelDown.fn(sec, 0.75, from, s, {...c, holy: true});
  const u = clamp((sec - 0.35) / 0.8);
  const hinge = st.hinge + 14 * ease.inOut(u);
  const ground = toUpper([120, -4], {...st, hinge}, c.frontK);
  return {...st, hinge, hands: {l: st.hands!.l, r: lerpP(st.hands!.r, reach(ground, 1, c), ease.inOut(u))}, handShape: {l: 'relaxed', r: u > 0.5 ? 'open' : 'relaxed'}, pitch: lerp(st.pitch, 0.3, u)};
});
def('despairCollapse', 1.2, 'grief collapse: the knees give (fast, 10 f, no anticipation — the strength leaves), drop to kneeling, torso slumps 28°, head drops, hands come to the face', (sec, dur, from0, s, c) => {
  const from = settleWalk(from0, sec);
  const drop = ease.in(clamp(sec / f(10)));                                   // constant acceleration = the knees simply give (gravity)
  const land = sec > f(10) ? Math.exp(-(sec - f(10)) * 14) * Math.sin((sec - f(10)) * 40) * 6 : 0;       // a soft bounce on the knees
  const slump = ease.inOut(clamp((sec - f(6)) / f(16)));
  const hands = smoother(clamp((sec - f(8)) / f(22)));
  return {...from, drop: KNEEL_DROP * drop - land, legs: 'kneel', hinge: lerp(from.hinge, 28, slump), pitch: lerp(from.pitch, 0.7, slump), eyesClosed: 0.7 * slump,
    hands: {l: viaChest(handsOf(from).l, [-6, -480], smoother(clamp((sec - f(10)) / f(22))), -1), r: viaChest(handsOf(from).r, [12, -486], hands, 1)}, handShape: {l: 'open', r: 'open'}, palmOut: {l: false, r: false}};
}, 'kneelDown');
def('joyJump', 0.9, 'a jump for joy (never holy): crouch 6 f (anticipation) → take-off with a stretch → in the air ≈ 0.35 s on a gravity arc (½gt²), arms up → land with a 3-frame squash → settle', (sec, dur, from0, s) => {
  const from = settleWalk(from0, sec);
  const h = s.amount ?? 70;                                                 // rig units of jump height
  const tUp = f(6), air = 2 * Math.sqrt(h / (0.5 * 2940 / 0.75));          // g ≈ 9.8 m/s² at 400 u/m scaled to the cartoon leg
  const crouch = sec < tUp ? Math.sin(Math.PI * sec / tUp) : 0;            // down and back up: the legs extend through take-off
  const ta = sec - tUp;
  const inAir = ta > 0 && ta < air;
  const y = inAir ? 4 * h * (ta / air) * (1 - ta / air) : 0;
  const tl = ta - air;
  const landSq = tl > 0 ? (tl / 0.13) * Math.exp(1 - tl / 0.13) : 0;      // the knees absorb the landing: peaks 4 f after touch-down, eases out
  const stretch = inAir ? Math.max(0, 1 - ta / (air * 0.35)) * 0.06 : 0;
  const arms = smoother(clamp(sec / f(20))) * (1 - smoother(clamp((sec - tUp - air - f(8)) / f(16))));   // up with the take-off, down after the landing
  return {...from, drop: 26 * crouch + 18 * Math.max(0, landSq), lift: y, sy: 1 - 0.05 * crouch + stretch - 0.08 * Math.max(0, landSq), sx: 1 + 0.03 * crouch - stretch * 0.5 + 0.05 * Math.max(0, landSq),
    hinge: 10 * crouch, hands: {l: arcOut(REST.l, [-175, -560], arms, 0.15, -1), r: arcOut(REST.r, [175, -560], arms, 0.15, 1)}, handShape: {l: 'open', r: 'open'}, palmOut: {l: true, r: true}, pitch: -0.3 * arms, hem: 6 * arms};
}, 'raiseArms');
def('fearRecoil', 0.8, 'startle/fear: 2 f reflex delay → the body snaps BACK (step back 40 u, lean back 7°), hands come up palms-out between self and the threat, shoulders hunch', (sec, dur, from0, s, c) => {
  const from = settleWalk(from0, sec);
  const k = act(clamp((sec - f(2)) / (dur - f(2))), {ant: 0, antEnd: 0.02, over: 0.1, settle: 0.6});
  const hk = act(lagU(sec - f(2), dur - f(2), 2), {ant: 0, antEnd: 0.02, over: 0.08, settle: 0.72});
  return {...from, dx: from.dx - 40 * k * fw(from), lean: from.lean - 7 * k, headX: -8 * k, headY: 6 * k, pitch: from.pitch + 0.15 * k,
    hands: {l: lerpP(handsOf(from).l, [30, -420], hk), r: lerpP(handsOf(from).r, [178, -440], hk)}, handShape: {l: 'open', r: 'open'}, palmOut: {l: true, r: true}};
}, 'aweStepBack');
def('aweStepBack', 0.9, 'holy fear / awe (a vision, an angel): a half step back, head lifts, hands open a little at the sides, palms forward — wonder, not panic', (sec, dur, from0, s, c) => {
  const from = settleWalk(from0, sec);
  const k = act(clamp(sec / dur), actO(c.holy, {ant: 0.05, over: 0.05}));
  const hk = act(lagU(sec, dur, 4), actO(c.holy, {ant: 0.04, over: 0.04}));
  return {...from, dx: from.dx - 18 * k * fw(from), lean: from.lean - 3 * k, pitch: from.pitch - 0.3 * k, lookY: -0.5 * k,
    hands: {l: lerpP(handsOf(from).l, [-150, -300], hk), r: lerpP(handsOf(from).r, [150, -300], hk)}, handShape: {l: 'open', r: 'open'}, palmOut: {l: true, r: true}};
});
def('weep', 1.0, 'weeping: shoulders round, head drops, one or both hands to the face, slow sob heaves (3 per 2 s)', (sec, dur, from0, s, c) => {
  const from = settleWalk(from0, sec);
  const k = smoother(clamp(sec / f(24)));
  const sob = Math.max(0, Math.sin(sec * Math.PI * 1.5)) ** 2 * k;
  if (c.realArms) {
    // each hand comes up from its own side (left first, the right 3 frames later) — never crossing on the way
    const kl = smoother(clamp((sec - f(2)) / f(22))), kr = smoother(clamp((sec - f(5)) / f(22)));
    return {...from, hinge: lerp(from.hinge, 10, k) + 2 * sob, pitch: lerp(from.pitch, 0.5, k), headY: 4 * sob, eyesClosed: 0.8 * k,
      hands: {l: arcOut(handsOf(from).l, [-30, -478], kl, 0.05, -1), r: arcOut(handsOf(from).r, [28, -482 + 4 * sob], kr, 0.05, 1)}, handShape: {l: 'open', r: 'open'}};
  }
  return {...from, hinge: lerp(from.hinge, 10, k) + 2 * sob, pitch: lerp(from.pitch, 0.5, k), headY: 4 * sob, eyesClosed: 0.8 * k,
    hands: {l: viaChest(handsOf(from).l, [-6, -480], smoother(clamp((sec - f(2)) / f(24))), -1), r: viaChest(handsOf(from).r, [12, -486 + 4 * sob], k, 1)}, handShape: {l: 'open', r: 'open'}};
});

/* ---------- gestures ---------- */
const gesture = (to0: {l?: P; r?: P}, shape: {l?: HandKindName; r?: HandKindName}, o: {palm?: {l?: boolean; r?: boolean}; pitch?: number; hold?: boolean; beat?: number} = {}): Fn => (sec, dur, from0, s, c) => {
  const from = settleWalk(from0, sec);
  let to = to0;
  const back = o.hold === false ? ease.inOut(clamp((sec - (dur - f(12))) / f(12))) : 0;
  const h = handsOf(from);
  const tgt = (side: 'l' | 'r', p?: P): P => (p ? reach([p[0] * (s.amount ?? 1) + (side === 'r' ? REST.r[0] : REST.l[0]) * (1 - (s.amount ?? 1)), p[1]], side === 'r' ? 1 : -1, c) : h[side]);
  const mt = (side: 'l' | 'r') => actWindow(Math.hypot(tgt(side, to[side])[0] - h[side][0], tgt(side, to[side])[1] - h[side][1]), side === 'r' ? 4 : 6, c.holy);
  const k = (side: 'l' | 'r') => act(lagU(sec, Math.min(dur, mt(side)), side === 'r' ? 4 : 6), actO(c.holy, {ant: 0.1, over: 0.06})) * (1 - back);
  const beat = o.beat ? Math.sin(sec * Math.PI * 2 * o.beat) * 6 * clamp(sec / f(16)) * (1 - back) : 0;
  const bulge = c.realArms ? 0.06 : 0.16;
  if (c.realArms && to.l && to.r) to = {l: to.l, r: [to.r[0] - 8, to.r[1] + 12]};
  return {...from, pitch: lerp(from.pitch, o.pitch ?? from.pitch, ease.inOut(clamp(sec / f(10))) * (1 - back)),
    hands: {l: arcOut(h.l, tgt('l', to.l), k('l'), bulge, -1), r: [arcOut(h.r, tgt('r', to.r), k('r'), bulge, 1)[0], arcOut(h.r, tgt('r', to.r), k('r'), bulge, 1)[1] + beat] as P},
    handShape: {l: to.l && k('l') > 0.35 ? shape.l : from.handShape?.l, r: to.r && k('r') > 0.35 ? shape.r : from.handShape?.r},
    palmOut: o.palm ? {l: !!o.palm.l && k('l') > 0.35, r: !!o.palm.r && k('r') > 0.35} : from.palmOut};
};
def('point', 1.2, 'point at `target` (world rig units) or ahead: eyes → head → torso turns toward it → the arm rises on an arc, index finger leads, holds', (sec, dur, from, s, c) => {
  const tgt = s.target ? toUpper(s.target, from, c.frontK) : [230, -380] as P;
  // aim the hand along the line from the shoulder to the target, at 95 % reach
  const S: P = [shoulderX(c), SHOULDER_Y], d = Math.hypot(tgt[0] - S[0], tgt[1] - S[1]) || 1;
  const hand: P = [S[0] + ((tgt[0] - S[0]) / d) * ARM_REACH * 0.92, S[1] + ((tgt[1] - S[1]) / d) * ARM_REACH * 0.92];
  const st = gesture({r: hand}, {r: 'point'}, {})(sec, dur, from, {...s, amount: 1}, c);
  return {...st, lookX: lerp(from.lookX, 0.6, ease.out(clamp(sec / f(5)))), turn: lerp(from.turn, Math.max(from.turn, 0.35), ease.inOut(lagU(sec, f(14), 3)))};
});
def('beckon', 1.4, '"come": palm up, hand at chest height, fingers curl in twice (4 f each), head tilts in', (sec, dur, from, s, c) => {
  const st = gesture({r: [150, -330]}, {r: 'palmUp'})(sec, dur, from, s, c);
  const curl = Math.max(0, Math.sin(clamp((sec - f(14)) / f(16)) * Math.PI * 2 * 2));
  return {...st, handShape: {...st.handShape, r: sec > f(14) && curl > 0.5 ? 'cup' : st.handShape?.r}, tilt: from.tilt + 4 * ease.inOut(clamp(sec / f(12))), hands: st.hands && {l: st.hands.l, r: [st.hands.r[0] - 10 * curl, st.hands.r[1] - 6 * curl]}};
});
def('teach', 2.0, 'teaching: one open palm-up hand out at chest height, small beats on the stressed words (≈ 1.2 Hz), the other hand relaxed', gesture({r: [170, -322]}, {r: 'palmUp'}, {beat: 1.2}));
def('bless', 1.6, 'blessing (icon gesture, the figure\'s RIGHT hand — screen-left on a front view): the hand rises on an arc beside the shoulder, fingers in the blessing shape, held', gesture({l: [-165, -470]}, {l: 'bless'}, {pitch: 0}));
def('raiseArms', 1.4, 'worship with both arms raised: a small dip (4 f) → chest lifts, arms rise on outward arcs to a high V, palms forward, head and eyes up', (sec, dur, from, s, c) => {
  const st = gesture({l: [-175, -560], r: [175, -560]}, {l: 'open', r: 'open'}, {palm: {l: true, r: true}, pitch: -0.4})(sec, dur, from, s, c);
  const dip = Math.sin(Math.PI * clamp(sec / f(8))) * 6;
  return {...st, drop: from.drop + dip, lookY: lerp(from.lookY, -0.7, ease.inOut(clamp(sec / f(10)))), lean: from.lean - 1.5 * ease.inOut(clamp(sec / f(16)))};
});
def('orans', 1.4, 'orans (early-Christian prayer): elbows bent, hands at shoulder height out to the sides, palms forward/up', gesture({l: [-205, -505], r: [205, -505]}, {l: 'open', r: 'open'}, {palm: {l: true, r: true}, pitch: -0.15}));
def('reachUp', 1.2, 'reach up toward something above (a light, a hand from heaven): one arm extends on an arc, the body rises onto the toes a little', (sec, dur, from, s, c) => {
  const st = gesture({r: [165, -565]}, {r: 'open'}, {pitch: -0.45})(sec, dur, from, s, c);
  return {...st, lift: 6 * ease.inOut(lagU(sec, dur, 4)), lookY: -0.7 * ease.inOut(clamp(sec / f(8)))};
});
def('handToHeart', 1.2, 'hand to the heart (sincerity, "me", contrition): the facing-side hand comes in flat to the chest, head bows a touch', (sec, dur, from, s, c) => {
  const st = gesture({r: [-10, -352]}, {r: 'open'}, {pitch: 0.15})(sec, dur, from, s, c);
  return st;
});
def('stopHand', 0.8, '"Stop!" / "wait": the hand comes up palm-out toward the other person, elbow bent, a small push at the end', gesture({r: [185, -410]}, {r: 'open'}, {palm: {r: true}}));

/* ---------- two people / objects ---------- */
def('embrace', 1.6, 'embrace someone at `target` (their chest, world rig units): step in (if needed), arms open (anticipation) then wrap around their back, lean in 4°, a squeeze, breathing together; layer the far arm BEHIND the partner', (sec, dur, from0, s, c) => {
  const from = settleWalk(from0, sec);
  const tgt = s.target ?? [210, -330];
  const stepIn = ease.inOut(clamp(sec / f(14)));
  const gap = Math.max(0, tgt[0] - 170);
  const body = {...from, dx: from.dx + gap * stepIn * fw(from), lean: from.lean + 4 * ease.inOut(clamp((sec - f(8)) / f(14)))};
  const open = smoother(clamp(sec / f(12)));
  const wrap = act(clamp((sec - f(8)) / actWindow(260, 0, c.holy)), actO(c.holy, {ant: 0, over: 0.05}));
  const squeeze = Math.sin(Math.PI * clamp((sec - f(26)) / f(18))) * 6;
  // the hands meet behind the partner's back: near hand at their shoulder blade, far hand lower on the back
  const backR = toUpper([tgt[0] + 40, tgt[1] - 30], body, c.frontK), backL = toUpper([tgt[0] + 26, tgt[1] + 20], body, c.frontK);
  const h = handsOf(from);
  const openR: P = [190, -380], openL: P = [-150, -330];
  const oR = lerpP(h.r, openR, open), oL = lerpP(h.l, openL, open);       // arms open (the anticipation) …
  const r = arcOut(oR, reach([backR[0] + squeeze, backR[1]], 1, c), wrap, 0.1, 1, shoulderX(c));   // … then wrap round the partner
  const l = arcOut(oL, reach([backL[0] + squeeze, backL[1]], -1, c), wrap, 0.1, -1, shoulderX(c));
  return {...body, hands: {l, r}, handShape: {l: 'open', r: 'open'}, pitch: lerp(from.pitch, 0.1, wrap), eyesClosed: 0.5 * wrap, tilt: from.tilt + 6 * wrap};
});
def('give', 1.2, 'hand something over to `target` (where the other person\'s hand will be): reach out on an arc with the object in both/one hand, HOLD still at the hand-off (6 f, the receiver grips), release, draw back. prop = where to draw the object', (sec, dur, from0, s, c) => {
  const from = settleWalk(from0, sec);
  const tgt = toUpper(s.target ?? [200, -300], from, c.frontK);
  const out = act(clamp(sec / f(16)), actO(c.holy, {ant: 0.08, over: 0.03}));
  const release = sec > f(22);
  const back = ease.inOut(clamp((sec - f(24)) / f(12)));
  const start: P = [40, -320];
  const r = release ? lerpP(reach(tgt, 1, c), REST.r, back) : arcOut(handsOf(from).r === REST.r ? start : handsOf(from).r, reach(tgt, 1, c), out, 0.12, 1);
  return {...from, lean: from.lean + 3 * out * (1 - back), hands: {l: handsOf(from).l, r}, handShape: {l: from.handShape?.l, r: release && back > 0.2 ? 'relaxed' : 'grip'},
    prop: release ? undefined : fromUpper(r, from, c.frontK), tag: release ? 'released' : 'holding'};
});
def('receive', 1.2, 'receive something: the open hand (palm up) comes out to meet it, grips on contact, the arm draws it in toward the body, the eyes go to the object', (sec, dur, from0, s, c) => {
  const from = settleWalk(from0, sec);
  const tgt = toUpper(s.target ?? [180, -300], from, c.frontK);
  const out = act(clamp((sec - f(4)) / f(14)), actO(c.holy, {ant: 0.05, over: 0.03}));
  const pull = ease.inOut(clamp((sec - f(24)) / f(12)));
  const r = lerpP(lerpP(handsOf(from).r, reach(tgt, 1, c), out), [40, -300], pull);
  return {...from, hands: {l: handsOf(from).l, r}, handShape: {l: from.handShape?.l, r: sec > f(20) ? 'grip' : 'palmUp'}, lookY: 0.3 * out * (1 - pull), pitch: lerp(from.pitch, 0.15, out * (1 - pull)),
    prop: sec > f(20) ? fromUpper(r, from, c.frontK) : undefined, tag: sec > f(20) ? 'holding' : 'waiting'};
});
def('layOnHands', 1.6, 'lay hands on someone (blessing, healing): `target` = the top of their head. Both hands rise on slow arcs and come to rest flat, palms down, on the head; the body leans in, eyes close or look up', (sec, dur, from0, s, c) => {
  const from = settleWalk(from0, sec);
  const head = s.target ?? [150, -460];
  const lean = ease.inOut(clamp(sec / f(20)));
  const body = {...from, lean: from.lean + 4 * lean, hinge: from.hinge + 6 * lean};
  const r = reach(toUpper([head[0] + 18, head[1] - 6], body, c.frontK), 1, c), l = reach(toUpper([head[0] - 30, head[1] - 2], body, c.frontK), -1, c);
  const hl = handsOf(from);
  const k = act(clamp((sec - f(4)) / actWindow(Math.max(Math.hypot(l[0] - hl.l[0], l[1] - hl.l[1]), Math.hypot(r[0] - hl.r[0], r[1] - hl.r[1])) * 1.15, 0, true)), actO(c.holy, {ant: 0.04, over: 0.02, settle: 0.8}));
  return {...body, hands: {l: arcOut(handsOf(from).l, l, k, 0.14, -1), r: arcOut(handsOf(from).r, r, k, 0.14, 1)}, handShape: {l: 'open', r: 'open'}, pitch: lerp(from.pitch, 0.25, k), eyesClosed: 0.6 * k};
});
def('breakBread', 1.4, 'break bread (Luke 24:30): both hands hold the round loaf at chest height, a small lift (thanks), then the hands twist apart along arcs (the break, 6 f), held up a moment', (sec, dur, from0, s, c) => {
  const from = settleWalk(from0, sec);
  const come = ease.inOut(clamp(sec / f(14)));
  const lift = Math.sin(Math.PI * clamp((sec - f(14)) / f(14))) * 14;
  const brk = act(clamp((sec - f(28)) / f(10)), actO(c.holy, {ant: 0.12, over: 0.06}));
  const l: P = [-6 - 64 * brk, -318 - lift + 18 * brk], r: P = [6 + 64 * brk, -318 - lift + 18 * brk];
  return {...from, hands: {l: lerpP(handsOf(from).l, l, come), r: lerpP(handsOf(from).r, r, come)}, handShape: {l: 'grip', r: 'grip'}, pitch: lerp(from.pitch, 0.25 - 0.4 * clamp(lift / 14), come),
    tag: brk > 0.5 ? 'broken' : 'whole', prop: fromUpper([0, -318 - lift], from, c.frontK)};
});
def('washFeet', 3.0, 'wash feet (John 13): kneel low, bow over the basin, both hands scoop and pour in a slow cycle (≈ 0.8 Hz)', (sec, dur, from0, s, c) => {
  const from = settleWalk(from0, sec);
  const st = from.legs === 'kneel' && from.drop > 90 ? from : A.kneelDown.fn(Math.min(sec, 1), 1, from, s, c);
  const bowK = ease.inOut(clamp((sec - 0.6) / 0.7));
  const body = {...st, hinge: lerp(st.hinge, 42, bowK)};
  const ph = Math.max(0, sec - 1.2) * (s.rate ?? 0.8) * 2 * Math.PI;
  const scoop: P = [150 + 18 * Math.sin(ph), -20 - 26 * Math.max(0, Math.sin(ph + 1.2))];
  const hk = ease.inOut(clamp((sec - 0.9) / 0.6));
  const r = reach(toUpper(scoop, body, c.frontK), 1, c), l = reach(toUpper([scoop[0] - 50, scoop[1] + 6], body, c.frontK), -1, c);
  return {...body, pitch: lerp(st.pitch, 0.5, bowK), hands: {l: lerpP(handsOf(st).l, l, hk), r: lerpP(handsOf(st).r, r, hk)}, handShape: {l: 'cup', r: 'cup'}};
});
def('pickUp', 1.4, 'pick up something from the floor at `target`: eyes to it → bend (hips back, knees bend = crouch + hinge 40°) → reach → GRIP (hold 3 f) → lift with the legs, object close to the body', (sec, dur, from0, s, c) => {
  const from = settleWalk(from0, sec);
  const obj = s.target ?? [120, -10];
  const down = act(clamp(sec / f(16)), actO(c.holy, {ant: 0.05, over: 0.02, heavy: false}));
  const up = ease.inOut(clamp((sec - f(22)) / f(18)));
  const k = down * (1 - up);
  const body = {...from, drop: lerp(from.drop, 38, k), hinge: lerp(from.hinge, 42, k), lean: from.lean - 2 * k};
  const grab = reach(toUpper(obj, body, c.frontK), 1, c);
  const carry: P = [46, -320];
  const r = sec < f(22) ? arcOut(handsOf(from).r, grab, ease.inOut(lagU(sec, f(18), 3)), 0.12, 1) : lerpP(grab, carry, up);
  return {...body, hands: {l: handsOf(from).l, r}, handShape: {l: from.handShape?.l, r: sec > f(17) ? 'grip' : 'open'}, pitch: lerp(from.pitch, 0.45, k), lookY: 0.6 * k,
    prop: sec > f(19) ? fromUpper(r, body, c.frontK) : obj, tag: sec > f(19) ? 'holding' : 'onFloor'};
});
def('putDown', 1.3, 'set something down at `target` (floor or table): bend, lower it the last bit SLOWLY (no drop), release (fingers open 2 f after contact), rise', (sec, dur, from0, s, c) => {
  const from = settleWalk(from0, sec);
  const obj = s.target ?? [120, -10];
  const down = act(clamp(sec / f(18)), actO(c.holy, {ant: 0.04, over: 0, heavy: false}));
  const up = ease.inOut(clamp((sec - f(24)) / f(15)));
  const k = down * (1 - up);
  const body = {...from, drop: lerp(from.drop, obj[1] > -150 ? 38 : 0, k), hinge: lerp(from.hinge, obj[1] > -150 ? 40 : 14, k)};
  const place = reach(toUpper([obj[0], obj[1] - 8], body, c.frontK), 1, c);
  const r = sec < f(22) ? arcOut(handsOf(from).r, place, ease.inOut(sec / f(20)), 0.1, 1) : lerpP(place, REST.r, up);
  return {...body, hands: {l: handsOf(from).l, r}, handShape: {l: from.handShape?.l, r: sec < f(22) ? 'grip' : 'open'}, pitch: lerp(from.pitch, 0.4, k),
    prop: sec < f(20) ? fromUpper(r, body, c.frontK) : obj, tag: sec < f(20) ? 'holding' : 'placed'};
});

/* ---------- carrying (combine with walk: the carry state persists while a following walk step keeps the hands) ---------- */
const carry = (hands: {l: P; r: P}, shape: {l?: HandKindName; r?: HandKindName}, o: {lean?: number; hinge?: number; crouch?: number; pitch?: number; tilt?: number; prop?: P; bulge?: number}): Fn => (sec, dur, from0, s, c) => {
  const from = from0.walk ? from0 : settleWalk(from0, sec);
  const h = handsOf(from), tl = reach(hands.l, -1, c), tr = reach(hands.r, 1, c);
  const k = act(clamp(sec / actWindow(Math.max(Math.hypot(tl[0] - h.l[0], tl[1] - h.l[1]), Math.hypot(tr[0] - h.r[0], tr[1] - h.r[1])), 0, c.holy)), actO(c.holy, {ant: 0.06, over: 0.03}));
  return {...from, lean: lerp(from.lean, o.lean ?? 0, k), hinge: lerp(from.hinge, o.hinge ?? 0, k), drop: lerp(from.drop, o.crouch ?? from.drop, k), pitch: lerp(from.pitch, o.pitch ?? from.pitch, k), tilt: lerp(from.tilt, o.tilt ?? from.tilt, k),
    hands: {l: arcOut(h.l, tl, k, o.bulge ?? 0.12, -1), r: arcOut(h.r, tr, k, o.bulge ?? 0.12, 1)}, handShape: k > 0.5 ? shape : from.handShape,
    walk: from.walk ? {...from.walk, arm: 0} : undefined, prop: o.prop, tag: 'carrying'};
};
def('carryShoulder', 0.6, 'a beam / jar / net on the facing-side shoulder: that hand up steadying it at the shoulder, the body leans AWAY from the load (counterweight) 4°, the free arm out a little for balance', carry({l: [-112, -236], r: [120, -500]}, {l: 'relaxed', r: 'grip'}, {lean: -2, tilt: -4, crouch: 10, prop: [96, -440], bulge: 0.32}));
def('carryHead', 0.6, 'a water jar balanced on the head (Gen 24:15): very upright spine, chin level, the hands FREE at the sides (practised carriers balance it; our cartoon arms cannot reach above the big head anyway), the walk glides', carry({l: [-98, -224], r: [98, -224]}, {l: 'relaxed', r: 'relaxed'}, {lean: 0, pitch: -0.05, prop: [0, -705]}));
def('carryFront', 0.6, 'a basket / box held in front at the waist with both hands: the body leans BACK 3° against the load, elbows bent at the sides', carry({l: [-60, -290], r: [60, -290]}, {l: 'grip', r: 'grip'}, {lean: -3, crouch: 6, prop: [0, -300]}));
def('carryChild', 0.6, 'a small child on the arm (cradle hold): the far arm under the child\'s seat, the near hand on its back, the hip pushed out to the child\'s side', carry({l: [-14, -290], r: [24, -318]}, {l: 'cup', r: 'open'}, {lean: -1.5, tilt: 3, prop: [6, -318]}));

/* ---------- work cycles (rhythmic; every cycle has a power stroke and a slower recovery) ---------- */
const cycle = (pw: number, fn: (ph: number, power: number) => Partial<BodyState>, defRate: number): Fn => (sec, dur, from0, s, c) => {
  const from = settleWalk(from0, sec);
  const rate = s.rate ?? defRate;
  const ph = (sec * rate) % 1;
  // power stroke takes `pw` of the cycle (fast), recovery the rest (slow) — spacing gives the weight
  const power = ph < pw ? ease.inOut(ph / pw) : 1 - ease.inOut((ph - pw) / (1 - pw));
  const p = fn(ph, power);
  const st = {...from, ...p} as BodyState;
  const h0 = handsOf(from), first = fn(0, 0).hands;
  // ease into the rhythm over the time the hands need to get to the cycle (a big first move is not a pop)
  const inK = smoother(clamp(sec / (first ? actWindow(Math.max(Math.hypot(first.l[0] - h0.l[0], first.l[1] - h0.l[1]), Math.hypot(first.r[0] - h0.r[0], first.r[1] - h0.r[1]))) * 0.8 : f(12))));
  const b = blend(from, st, inK);
  return st.hands ? {...b, hands: {l: arcOut(h0.l, st.hands.l, inK, 0.12, -1, shoulderX(c)), r: arcOut(h0.r, st.hands.r, inK, 0.12, 1, shoulderX(c))}} : b;
};
def('row', 3, 'row a boat (seated): catch (lean forward 18°, arms long) → DRIVE (lean back 10°, hands pull to the chest, 40 % of the cycle) → recovery (60 %) — ≈ 0.45 strokes/s', cycle(0.4, (ph, p) => ({
  legs: 'sit', drop: SIT_DROP, hinge: lerp(18, -10, p), hands: {l: lerpP([70, -320], [-10, -312], p), r: lerpP([210, -330], [130, -318], p)}, handShape: {l: 'grip', r: 'grip'}}), 0.45));
def('haulNet', 3, 'haul a fishing net / rope hand over hand: lean back 8°, the hands alternate reaching forward and pulling to the hip, knees bent (≈ 0.7 pulls/s)', cycle(0.45, (ph, p) => {
  const a = (Math.sin(ph * 2 * Math.PI) + 1) / 2;
  return {drop: 24, lean: -6 - 3 * p, hands: {l: lerpP([90, -370], [-30, -280], a), r: lerpP([70, -290], [200, -360], a)}, handShape: {l: 'grip', r: 'grip'}};
}, 0.7));
def('dig', 3, 'dig with a mattock/hoe: raise over the shoulder (slow, 60 %) → strike down with the body (fast, 40 %, the hinge drives it) — ≈ 0.6 strokes/s; pair with tool-handling for the tool', cycle(0.4, (ph, p) => ({
  drop: 22, hinge: lerp(4, 34, p), hands: {l: arcOut([90, -430], [70, -300], p, 0.1, -1), r: arcOut([190, -470], [190, -320], p, 0.1, 1)}   /* raised to the facing shoulder, never in front of the face */, handShape: {l: 'grip', r: 'grip'}}), 0.6));
def('sweep', 3, 'sweep with a broom: both hands on the handle low on one side, short strokes across the body (≈ 1 Hz), hips follow', cycle(0.5, (ph, p) => ({
  hinge: 14, lean: lerp(-2, 2, p), hands: {l: lerpP([-10, -320], [60, -300], p), r: lerpP([40, -260], [150, -250], p)}, handShape: {l: 'grip', r: 'grip'}}), 1.0));
def('knead', 3, 'knead dough / work at a table: lean over 16°, both palms push forward and down (power 40 %), fold back (≈ 0.8 Hz)', cycle(0.4, (ph, p) => ({
  hinge: 16 + 4 * p, hands: {l: lerpP([-50, -270], [-30, -236], p), r: lerpP([60, -270], [96, -236], p)}, handShape: {l: 'open', r: 'open'}}), 0.8));

/* ================================================ 5. RESOLVING A PLAN ================================================ */
export type Plan = Step[];
/* ---------- down to the ground and up again; on and off a donkey (Ultra T13, 2026-12-19) ---------- */
// Timings from docs/research/ULTRA_2026-12/13_LOCOMOTION_RESEARCH.md §14-17: lying to standing takes a young adult about 4.2 s,
// a healthy older adult 6 s, a child 2.1-2.4 s (pass `dur`); lying DOWN has no measured study (estimate 3-5 s).
def('lieDown', 3.6, 'lie down on the ground (to sleep, 1 Sam 3; Gen 28:11): kneel → tip over the hip onto one elbow, the legs stretching out → the back goes down last → hands come to rest on the body. `amount` 1 = the eyes close (sleep)', (sec, dur0, from0, s, c) => {
  const from = settleWalk(from0, sec);
  const dur = c.elder ? dur0 * 1.7 : dur0;
  const tk = dur * 0.3;
  const kneeling = from.legs === 'kneel' && from.drop > KNEEL_DROP * 0.9;
  const st = kneeling ? from : A.kneelDown.fn(Math.min(sec, tk), tk, from, s, c);
  const u = clamp((sec - (kneeling ? 0 : tk * 0.9)) / Math.max(0.2, dur - (kneeling ? 0 : tk * 0.9)));
  const tip = smoother(clamp(u / 0.56));                 // over the hip, onto the elbow
  const low = smoother(clamp((u - 0.5) / 0.42));         // the back and the head go down last
  const stretch = smoother(clamp((u - 0.1) / 0.5));      // the legs slide out from under the body
  const h = handsOf(st);
  const propU = Math.sin(Math.PI * clamp(u / 0.8));      // the ground-side arm props the body, then lets it down
  const rest = ease.inOut(clamp((u - 0.7) / 0.3));
  const drop = lerp(st.drop, 0, stretch);
  return {...st, lean: lerp(st.lean, -90, tip), hinge: lerp(st.hinge, 0, tip) + 44 * tip * (1 - low), drop, legs: drop > 1.5 ? 'kneel' : 'stand',
    dy: lerp(st.dy, -96, tip), pitch: lerp(st.pitch, 0, ease.inOut(u)), eyesClosed: lerp(st.eyesClosed, clamp(s.amount ?? 0), low),
    hands: {l: lerpP(lerpP(h.l, [-158, -262], propU), [-46, -300], rest), r: lerpP(h.r, [44, -292], ease.inOut(clamp((u - 0.45) / 0.5)))},
    handShape: {l: propU > 0.3 && rest < 0.5 ? 'open' : 'relaxed', r: 'relaxed'}, hem: 0, tag: u >= 1 ? 'lying' : undefined};
});
def('getUp', 4.2, 'get up from lying on the ground: wake / open the eyes → push up onto one elbow → over the hip onto the knees → one foot forward and stand, a small steadying sway. A child pops up in about 2 s (`dur: 2.2`); an old person takes 6 s and more and pauses on the knees (`elder`)', (sec, dur0, from, s, c) => {
  const dur = c.elder ? dur0 * 1.5 : dur0;
  const tStand = dur * 0.34, tFloor = dur - tStand;
  const u = clamp(sec / tFloor);
  const up = smoother(clamp((u - 0.06) / 0.34));          // onto the elbow
  const tip = smoother(clamp((u - 0.32) / 0.5));          // over the hip onto the knees
  const fold = smoother(clamp((u - 0.38) / 0.5));         // the legs fold under
  const h = handsOf(from);
  const propU = Math.sin(Math.PI * clamp((u - 0.04) / 0.8));
  const drop = lerp(from.drop, KNEEL_DROP, fold);
  const floor: BodyState = {...from, lean: lerp(from.lean, 0, tip), hinge: 44 * up * (1 - tip) + 8 * tip, drop, legs: drop > 1.5 ? 'kneel' : 'stand',
    dy: lerp(from.dy, 0, tip), pitch: 0.1 * up, eyesClosed: lerp(from.eyesClosed, 0, ease.inOut(clamp(u / 0.12))),
    hands: {l: lerpP(lerpP(h.l, [-158, -262], propU), [-88, -246], ease.inOut(clamp((u - 0.7) / 0.3))), r: lerpP(h.r, [84, -256], ease.inOut(clamp(u / 0.6)))},
    handShape: {l: propU > 0.3 && u < 0.8 ? 'open' : 'relaxed', r: 'relaxed'}, tag: undefined};
  if (sec <= tFloor) return floor;
  const end: BodyState = {...floor, lean: 0, hinge: 8, drop: KNEEL_DROP, legs: 'kneel', dy: 0};
  return A.standFromKneel.fn(Math.min(sec - tFloor, tStand), c.elder ? tStand / 1.5 : tStand, end, s, c);
});
// A donkey's back is only about 1.0-1.1 m high and it carries a pad, never stirrups. `amount` = how far the figure is LIFTED
// when seated (rig units: the seat height minus the rig's own sitting hip height of 152). Draw the donkey first and the rider
// over it: the robe below the knees then hangs down the near flank.
def('mount', 2.0, 'get on a donkey from the ground: both hands on its back → a small dip (anticipation) → a hop up, the body leaning over the back → swing on and settle on the seat, sitting well back; hands come to rest', (sec, dur0, from0, s, c) => {
  const from = settleWalk(from0, sec);
  const dur = c.elder ? dur0 * 1.4 : dur0;
  const u = clamp(sec / dur), H = s.amount ?? 178;
  const reachU = ease.inOut(clamp(u / 0.24));
  const dip = Math.sin(Math.PI * clamp((u - 0.1) / 0.28)) * 32;                       // ends at 0.38 = lift-off
  const upK = act(clamp((u - 0.36) / 0.42), actO(c.holy, {ant: 0, over: 0.05, settle: 0.82}));
  const seat = smoother(clamp((u - 0.4) / 0.34));
  const over = Math.sin(Math.PI * clamp((u - 0.3) / 0.5));
  const settle = ease.inOut(clamp((u - 0.76) / 0.24));
  const h = handsOf(from);
  const onBack: {l: P; r: P} = {l: [52, -318], r: [118, -306]};
  return {...from, dy: -H * upK, drop: u < 0.38 ? dip : SIT_DROP * seat, legs: u < 0.38 ? 'stand' : 'sit', lean: 9 * over, hinge: 16 * over,
    pitch: 0.2 * Math.sin(Math.PI * clamp(u / 0.6)),
    hands: {l: lerpP(lerpP(h.l, onBack.l, reachU), [-70, -244], settle), r: lerpP(lerpP(h.r, onBack.r, reachU), [86, -262], settle)},
    handShape: {l: settle > 0.5 ? 'relaxed' : 'open', r: settle > 0.5 ? 'grip' : 'open'}, tag: u >= 1 ? 'riding' : undefined};
});
def('dismount', 1.7, 'get off a donkey: lean forward, hands on its back → the legs come straight and the body slides down the flank → land on bent knees (a 3-frame give) → straighten, hands leave last', (sec, dur0, from, s, c) => {
  const dur = c.elder ? dur0 * 1.5 : dur0;
  const u = clamp(sec / dur), H = s.amount ?? 178;
  const straight = smoother(clamp(u / 0.3));                                          // off the seat: legs hang straight
  const fall = ease.in(clamp((u - 0.26) / 0.3));                                      // slides down under its own weight
  const land = Math.sin(Math.PI * clamp((u - 0.56) / 0.36)) * 34;                     // the knees give, then straighten
  const over = Math.sin(Math.PI * clamp(u / 0.62));
  const h = handsOf(from);
  const onBack: {l: P; r: P} = {l: [52, -318], r: [118, -306]};
  const hold = ease.inOut(clamp(u / 0.34)), let_go = ease.inOut(clamp((u - 0.66) / 0.34));
  const seated = u < 0.3;
  return {...from, dy: -H * (1 - fall), drop: seated ? SIT_DROP * (1 - straight) : land, legs: seated ? 'sit' : 'stand', lean: 8 * over, hinge: 12 * over, pitch: 0.25 * over,
    hands: {l: lerpP(lerpP(h.l, onBack.l, hold), REST.l, let_go), r: lerpP(lerpP(h.r, onBack.r, hold), REST.r, let_go)},
    handShape: {l: let_go > 0.5 ? 'relaxed' : 'open', r: let_go > 0.5 ? 'relaxed' : 'open'}, tag: undefined};
});

/** actions that are never done by holy figures and what they become (reverence guard) */
export const HOLY_SAFE: Partial<Record<ActionName, ActionName>> = {stumble: 'falter', despairCollapse: 'kneelDown', joyJump: 'raiseArms', fearRecoil: 'aweStepBack', run: 'walk'};
export const actionNames = () => Object.keys(A) as ActionName[];
export const aboutAction = (n: ActionName) => A[n]?.about ?? '';
export const defaultDur = (n: ActionName) => A[n]?.dur ?? 1;

/** The body at time t for a plan of steps. Each step starts from where the previous one had got to at that moment
 *  (so a step can interrupt the one before), and holds its last pose until the next step. */
export function bodyAt(t: number, plan: Plan, c: Ctx = {}, raw = false): BodyState {
  const steps = [...plan].sort((a, b) => a.at - b.at);
  let state: BodyState = NEUTRAL;
  for (let i = 0; i < steps.length; i++) {
    const s = steps[i];
    if (s.at > t) break;
    const name = c.holy && HOLY_SAFE[s.do] ? HOLY_SAFE[s.do]! : s.do;
    const spec = A[name];
    if (!spec) continue;
    const dur = s.dur ?? spec.dur;
    const end = i + 1 < steps.length ? Math.min(steps[i + 1].at, t) : t;
    const sec = Math.max(0, Math.min(end - s.at, name === 'walk' || name === 'run' || spec.dur >= 3 ? 1e9 : dur));
    state = spec.fn(sec, dur, state, s, c);
  }
  if (state.hands && !raw) {
    // every hand target ends inside what the arm can do (never stretched past its reach, never folded past the elbow limit)
    const l = reach(state.hands.l, -1, c), r = reach(state.hands.r, 1, c);
    state = {...state, hands: {l, r}, clamp: Math.max(Math.hypot(l[0] - state.hands.l[0], l[1] - state.hands.l[1]), Math.hypot(r[0] - state.hands.r[0], r[1] - state.hands.r[1]))};
  }
  return state;
}

/** Root speed (rig units/s, along +x) at t — for the robe/beard follow-through and motion blur */
export const rootSpeed = (t: number, plan: Plan, c: Ctx = {}) => (bodyAt(t + 0.5 / FPS, plan, c).dx - bodyAt(t - 0.5 / FPS, plan, c).dx) * FPS;

/* ================================================ 6. GROUPS, ANIMALS, SECONDARY MOTION ================================================ */
/** CROWD RIPPLE: when something happens at `origin`, people react in order of distance — the sound/sight travels, and
 *  people react 150–250 ms after they perceive it. Returns the reaction start time for a person at `pos` (screen px). */
export function rippleAt(tEvent: number, origin: P, pos: P, o: {pxPerSec?: number; seed?: number; jitter?: number} = {}) {
  const d = Math.hypot(pos[0] - origin[0], pos[1] - origin[1]);
  return tEvent + d / (o.pxPerSec ?? 2400) + 0.15 + hash((o.seed ?? 0) + pos[0] * 0.013 + pos[1] * 0.007) * (o.jitter ?? 0.12);
}
/** PROCESSION / FOLLOWING: followers keep a spacing (≈ 1.0–1.3 m between people walking in file = 400–520 u at life size;
 *  use ~170–220 rig units for our short-legged cast) behind the leader along the same path, each a little out of step. */
export function followerX(leaderX: (t: number) => number, t: number, index: number, o: {spacing?: number; speed?: number; seed?: number} = {}) {
  const sp = o.spacing ?? 190, v = Math.max(1, o.speed ?? 55);
  const lag = (index * sp) / v + hash((o.seed ?? 3) + index) * 0.08;
  return leaderX(t - lag) ;
}
/** PERSONAL SPACE (Hall's proxemics, metres → rig units at 400 u/m): who stands how close */
export const PROXEMICS = {intimate: [0, 180], personal: [180, 480], social: [480, 1440], public: [1440, 3000]} as const;
/** Each person in a crowd gets their own phase/size so nobody moves in unison (seeded). */
export const crowdVariation = (i: number, seed = 0) => ({phase: hash(i * 3.1 + seed) * 10, speedMul: 0.85 + hash(i * 7.7 + seed) * 0.3, delay: hash(i * 1.3 + seed) * 0.25, scale: 0.94 + hash(i * 5.1 + seed) * 0.1});

/** ANIMAL GAITS beyond the horse (use with PhysicsEngine.quadrupedGait's numbers): footfall offsets, duty, strides/s.
 *  Donkey: 4-beat lateral walk, quicker shorter strides than a horse. Sheep: quick 4-beat walk, trot when hurried.
 *  CAMEL: the PACE — both legs of one side move together (2-beat lateral), giving the side-to-side roll riders feel. */
export const ANIMAL_GAITS = {
  donkeyWalk: {LH: 0, LF: 0.25, RH: 0.5, RF: 0.75, duty: 0.66, hz: 1.05, bobsPerStride: 2, flex: 0.08},
  sheepWalk: {LH: 0, LF: 0.25, RH: 0.5, RF: 0.75, duty: 0.6, hz: 1.4, bobsPerStride: 2, flex: 0.06},
  sheepTrot: {LH: 0, RF: 0, RH: 0.5, LF: 0.5, duty: 0.45, hz: 2.2, bobsPerStride: 2, flex: 0.12},
  camelPace: {LH: 0, LF: 0.04, RH: 0.5, RF: 0.54, duty: 0.6, hz: 0.75, bobsPerStride: 2, flex: 0.05},
} as const;
/** Camel / pacing animals roll side to side (the whole body swings toward the planted side): deg, ±3–5 */
export const paceRoll = (t: number, hz = 0.75, amp = 4) => Math.sin(t * hz * 2 * Math.PI) * amp;

/** DOVE / PIGEON: takeoff = fast, deep wingbeats with a near-vertical body (the first 3–4 beats are the strongest), cruise
 *  ≈ 5–7 beats/s with glides, landing = the stroke plane tilts up, tail fans, body near vertical (a braking "flare").
 *  Returns wing angle (deg, + up), body pitch (deg, + nose up), tail fan 0..1 and the body's vertical lift for this frame. */
export function doveFlight(t: number, o: {takeoffAt?: number; landAt?: number; seed?: number} = {}) {
  const t0 = o.takeoffAt ?? 0, tl = o.landAt ?? 1e9;
  const sinceUp = t - t0, toLand = tl - t;
  const takeoff = clamp(1 - sinceUp / 0.6);
  const landing = clamp(1 - toLand / 0.5);
  const hz = 6 + 3 * takeoff + 2 * landing;
  const glide = takeoff === 0 && landing === 0 ? clamp(Math.sin(t * 0.9 + (o.seed ?? 0)) * 2 - 1.2) : 0;
  const ph = (t * hz) % 1;
  const down = ph < 0.45;
  const amp = 60 + 25 * takeoff + 20 * landing;
  const wing = glide > 0 ? lerp(down ? amp * Math.cos((ph / 0.45) * Math.PI) : -amp * Math.cos(((ph - 0.45) / 0.55) * Math.PI), 8, glide)
    : down ? amp * Math.cos((ph / 0.45) * Math.PI) : -amp * Math.cos(((ph - 0.45) / 0.55) * Math.PI);
  return {wing, pitch: 55 * takeoff + 65 * landing + 4, tail: Math.max(takeoff, landing), bodyDy: down ? -4 * Math.sin((ph / 0.45) * Math.PI) : 2 * Math.sin(((ph - 0.45) / 0.55) * Math.PI)};
}

/** CLOTH / HAIR follow-through from the body's own motion: the hem trails the root acceleration and the hinge speed,
 *  the beard/veil trails the head. Spring 120/14 (≈ 0.25 s settle); light linen (amount 1.2) swings more than wool (0.8).
 *  Returns degrees for life.hemLag / life.beardLag. */
export function clothLag(t: number, plan: Plan, c: Ctx = {}, o: {fabric?: number; window?: number} = {}): {hem: number; beard: number} {
  const fab = o.fabric ?? 1, win = o.window ?? 1.2, n = Math.round(win * FPS), sub = 3, dt = 1 / FPS / sub;
  const drive = (tt: number) => { const s = bodyAt(tt, plan, c); return {h: s.dx * 0.06 + s.hinge * 0.35 + s.lean * 0.6, b: s.dx * 0.04 + s.hinge * 0.5 + s.lean * 0.4 - s.lift * 0.05}; };
  let xh = drive(t - win).h, vh = 0, xb = drive(t - win).b, vb = 0, prev = drive(t - win);
  for (let i = 1; i <= n; i++) {
    const nx = drive(t - win + i / FPS);
    for (let s = 1; s <= sub; s++) {
      const dh = lerp(prev.h, nx.h, s / sub), db = lerp(prev.b, nx.b, s / sub);
      vh += (120 * (dh - xh) - 14 * vh) * dt; xh += vh * dt;
      vb += (150 * (db - xb) - 12 * vb) * dt; xb += vb * dt;
    }
    prev = nx;
  }
  const now = drive(t);
  return {hem: clamp((xh - now.h) * 1.4 * fab, -8, 8), beard: clamp((xb - now.b) * 1.6 * fab, -9, 9)};
}

/** A cloak / veil edge in WIND + body motion: returns per-point offsets for a cloth edge sampled base (u 0) → tip (u 1).
 *  Tip moves most (base-to-tip hierarchy), gusts travel, the body's speed streams it backwards. */
export function clothEdge(u: number, t: number, o: {wind?: number; bodySpeed?: number; seed?: number; stiffness?: number} = {}): P {
  const w = (o.wind ?? 0.3) + Math.max(0, vnoise(t * 0.7, o.seed ?? 1)) * 0.5;
  const stream = -(o.bodySpeed ?? 0) * 0.08 * u;
  const st = o.stiffness ?? 1;
  const wave = Math.sin(t * 5.2 - u * 4 + (o.seed ?? 0)) * 10 * w * u * u / st;
  return [stream + wave * 0.6 + 18 * w * u * u, Math.cos(t * 4.1 - u * 3.3) * 4 * w * u];
}

/* ================================================ ACTOR GEOMETRY ================================================ */
/** THE ACTOR'S OWN GEOMETRY (Ultra T15): the exact drawing transforms of <BodyActor> (BodyActions.tsx), as numbers. `fwd` = a point of the
 *  upper body (a hand, a shoulder, the chest; rig units, +x = the figure's own left-to-right as drawn before the flip) →
 *  screen px; `inv` = the other way. Keep in step with the transform strings in BodyActor. */
export type ActorXf = {fwd: (q: P, upper?: boolean) => P; inv: (px: P, upper?: boolean) => P; dir: number; s: number; root: P};
export function actorXf(st: BodyState, o: {x: number; y: number; scale: number; flip?: boolean; frontK?: number; holy?: boolean; inPlace?: boolean}): ActorXf {
  const s = o.scale, X = o.x, Y = o.y, frontK = o.frontK ?? 0;
  const flip = !!o.flip !== st.flip, dir = flip ? -1 : 1, dir0 = o.flip ? -1 : 1;
  const rx = X + (o.inPlace ? 0 : st.dx) * s * dir0, ry = Y + st.dy * s, lift = st.lift * s;
  const sx = (o.holy ? 1 : st.sx) * st.widthK, sy = o.holy ? 1 : st.sy;
  const split = st.legs !== 'stand' || Math.abs(st.hinge) > 10 || st.drop > 6;
  const smallHinge = clamp(st.hinge, -10, 10) * 0.5 * (1 - frontK);
  const hingeRot = Math.sign(st.hinge) * Math.max(0, Math.abs(st.hinge) - 10) * (1 - frontK) * dir;
  const bd = bowDrop(st.hinge, frontK);
  const ra = ((st.lean + smallHinge) * dir * Math.PI) / 180, ha = (hingeRot * Math.PI) / 180;
  const tx = rx - X, ty = ry - Y - lift + (split ? 0 : st.drop * s);
  const hipY = Y + HIP * s;
  const rot = (px: number, py: number, cx: number, cy: number, a: number): P => { const x = px - cx, y = py - cy; return [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)]; };
  const fwd = (q: P, upper = true): P => {
    let p: P = [X + dir * q[0] * s, Y + q[1] * s];
    if (split && upper) { p = rot(p[0], p[1], X, hipY, ha); p = [p[0], p[1] + (st.drop + bd) * s]; }
    p = [X + (p[0] - X) * sx, Y + (p[1] - Y) * sy];
    p = rot(p[0], p[1], X, Y, ra);
    return [p[0] + tx, p[1] + ty];
  };
  const inv = (w: P, upper = true): P => {
    let p: P = [w[0] - tx, w[1] - ty];
    p = rot(p[0], p[1], X, Y, -ra);
    p = [X + (p[0] - X) / sx, Y + (p[1] - Y) / sy];
    if (split && upper) { p = [p[0], p[1] - (st.drop + bd) * s]; p = rot(p[0], p[1], X, hipY, -ha); }
    return [((p[0] - X) / s) * dir, (p[1] - Y) / s];
  };
  return {fwd, inv, dir, s, root: [rx, ry]};
}

/** The current body state (for scenes that want to attach things: a held torch's flame, the other person's reaction). */
export function useBodyState(plan: Plan, t: number, ctx: Ctx = {}) {
  return bodyAt(t, plan, ctx);
}
