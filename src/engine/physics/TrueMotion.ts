/* =====================================================================================================================
   TrueMotion — small, pure helpers for the moves our scenes keep writing BY HAND (stage 3, physics, 2026-12-25). OPT-IN.

   WHY (measured: docs/research/CHARACTERS_2026-12/03_MOUTH_PHYSICS_DIAGNOSIS.md). In the 13 finished videos I found 109
   physical events and 65 with a fault. The engine was not the cause: no finished video calls its fall, bounce or bake.
   The falls are typed in the scene, and the same four mistakes come back:
     1. the TIME is typed instead of worked out from the height        (a crown that jumps 332 px in one frame)
     2. an EASE curve stands in for force                               (a 350 kg slab that starts at full speed)
     3. a thing lands and SNAPS to its rest pose in one frame           (a bag that turns 110 degrees between two frames)
     4. people go up and down like a lift, in the same time at any age  (a man of 80 kneels in 12 frames)
   With these helpers you give the PLACES and the WEIGHT, and the time comes out. Test: npx tsx src/engine/physics/qa_truemotion.ts

   400 rig units = 1 m. Screen y grows DOWNWARD. Everything is a pure function of t (seconds since the move began):
   no state, no Math.random, the same frame gives the same picture on every render.

     dropAt(t, {from, floorY})                     a thing let go: falls by gravity, bounces by its material, rocks to rest FLAT
     tossAt(t, {from, to, apex})                   a thing thrown from one place to another: a true arc, the time comes out
     heavyAt(t, {dist, mass})                      a heavy thing pushed, dragged or rolled: strain, creep, cruise, grind to rest
     bodyMoveAt(t, {travel, kind, age})            a person sits, kneels, sinks or gets up: lean first, then the move, then settle
     kneelFramesFor(age)                           frames a kneel takes at this age (per shot: <LampRig pose="kneel" kneelFrames={...}>)
     jetAt(u, {from, speed, angle})                a poured stream: a curve, never a ruler line; `tailAt` = the last of it falls away
     physicsTime(height)                           frames a fall from this height takes (for a quick look-up)

   The check that reads a DRAFT and fails these mistakes: python tools/qa_truemotion.py <probe.json>. A thing is seen by the check
   when the scene marks it: <PhysMark id="crown" kind="falls" at={[x, y]} floorY={...} /> (src/engine/physics/PhysMark.tsx).
   ===================================================================================================================== */

export const U_PER_M = 400;
export const G_MS2 = 9.81;
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const smooth = (u: number) => { const x = clamp(u); return x * x * (3 - 2 * x); };
/** smootherstep: zero speed AND zero acceleration at both ends (a force that builds, never a kick) */
const smoother = (u: number) => { const x = clamp(u); return x * x * x * (x * (x * 6 - 15) + 10); };

/** how a material answers the ground: e = how much speed comes back up (the height of a bounce is e squared),
 *  grip = how much sideways speed is left after a hit, rock = how long it rocks before it lies still (s) */
export const DROP_MATS = {
  metal: {e: 0.35, grip: 0.55, rock: 0.55},       // a crown, a helmet, a cup: rings, two or three small hops
  clay: {e: 0.2, grip: 0.45, rock: 0.4},          // a jar that does not break
  stone: {e: 0.3, grip: 0.5, rock: 0.45},         // a rock on soil 0.3 (measured values 0.2 to 0.4)
  wood: {e: 0.4, grip: 0.6, rock: 0.5},
  sack: {e: 0.06, grip: 0.2, rock: 0.3},          // a bag of coins, a full wineskin: it slumps, it does not bounce
  cloth: {e: 0, grip: 0.1, rock: 0.2},
  body: {e: 0.05, grip: 0.25, rock: 0.25},
} as const;
export type DropMat = keyof typeof DROP_MATS;

/** frames a fall from `heightUnits` takes at this scale (1 m = 13.5 frames at 30 fps, 1.8 m = 18.2) */
export const physicsTime = (heightUnits: number, fps = 30, unitsPerM = U_PER_M): number => Math.sqrt((2 * Math.max(0, heightUnits)) / (G_MS2 * unitsPerM)) * fps;

export type DropOpts = {
  /** where its CENTRE is when it is let go */ from: [number, number];
  /** the y of the ground under it */ floorY: number;
  /** how high its centre sits above the ground when it lies at rest (half its height). Default 0 */
  rest?: number;
  /** half its WIDTH, in units. With it a thing that is tilted while it hops or rocks is carried on its low corner, so the
   *  corner never dips under the floor (a wide flat thing, a crown or a dish, needs this). Default: not used */
  half?: number;
  /** speed at the moment it is let go, in units a second: sideways, and downward (+) or upward (-) */
  vx?: number; vy?: number;
  mat?: DropMat;
  /** degrees it is turned when let go, and how fast it turns in the air (degrees a second) */
  rot0?: number; spin?: number;
  /** the angles at which it can lie (degrees). A crown or a cup: [0]. A coin bag: [0]. A box: [0, 90, 180, 270]. Default [0] */
  restAngles?: number[];
  unitsPerM?: number;
};
export type DropNow = {
  x: number; y: number; rot: number;
  /** true while it is in the air */ air: boolean;
  /** 0..1 squash at a hit (a sack: use it to flatten the bag; hard things: leave it) */ squash: number;
  /** the moments it hits the ground (seconds), the first is the landing */ hits: number[];
  /** the moment it lies still */ still: number;
  /** speed at the first hit, m/s (for the sound and the dust) */ hitSpeed: number;
};
/** A thing let go. The fall time comes from the height; it bounces as its material does; it rocks down onto a face it can
 *  lie on and is still. Before t = 0 it hangs where it is let go. */
export function dropAt(t0: number, o: DropOpts): DropNow {
  const t = Math.max(0, t0);
  const U = o.unitsPerM ?? U_PER_M, g = G_MS2 * U, M = DROP_MATS[o.mat ?? 'stone'];
  const y0 = o.from[1], yF = o.floorY - (o.rest ?? 0), h = Math.max(0, yF - y0);
  const vy0 = o.vy ?? 0, vx0 = o.vx ?? 0;
  // time to the first hit: h = vy0 t + g t^2 / 2
  const tHit = (-vy0 + Math.sqrt(vy0 * vy0 + 2 * g * h)) / g;
  const vHit = vy0 + g * tHit;
  const hits: number[] = [tHit];
  const hops: {t0: number; v: number; vx: number; x0: number}[] = [];
  let v = vHit * M.e, vx = vx0 * M.grip, tt = tHit, xx = o.from[0] + vx0 * tHit;
  // a hop under 1 cm is not seen: the thing is down
  while (hops.length < 5 && (v * v) / (2 * g) > 0.01 * U) {
    hops.push({t0: tt, v, vx, x0: xx});
    const d = (2 * v) / g;
    tt += d; xx += vx * d; hits.push(tt);
    v *= M.e; vx *= M.grip;
  }
  const tDown = tt, xDown = xx;
  // after the last hit: it slides a little on what speed is left, and rocks onto a face
  const slideT = 0.25, still = tDown + Math.max(slideT, M.rock);
  const spin = o.spin ?? 0, rot0 = o.rot0 ?? 0;
  // rotation in the air; each hit takes most of the spin away
  const rotAir = (time: number): number => {
    let r = rot0 + spin * Math.min(time, tHit), s = spin;
    for (let i = 0; i < hops.length; i++) {
      s *= 0.45;
      const a = hops[i].t0, b = hits[i + 1];
      if (time > a) r += s * (Math.min(time, b) - a);
    }
    return r;
  };
  const rDown = rotAir(tDown);
  const faces = o.restAngles ?? [0];
  let target = faces[0], best = 1e9;
  for (const f of faces) for (let k = -3; k <= 3; k++) { const c = f + 360 * k; if (Math.abs(c - rDown) < best) { best = Math.abs(c - rDown); target = c; } }
  if (t <= tHit) {
    const y = y0 + vy0 * t + 0.5 * g * t * t;
    return {x: o.from[0] + vx0 * t, y: Math.min(y, yF), rot: rotAir(t), air: true, squash: 0, hits, still, hitSpeed: vHit / U};
  }
  const sq = (since: number, strength: number) => strength * Math.exp(-since / 0.07) * (M.e < 0.1 ? 1 : 0.35);
  // how high the centre must be so that the low corner of the tilted thing just touches the floor
  const cornerLift = (rot: number) => { if (!o.half) return 0; const a = (Math.abs(rot - target) * Math.PI) / 180; return Math.max(0, o.half * Math.abs(Math.sin(a)) - (o.rest ?? 0) * (1 - Math.abs(Math.cos(a)))); };
  for (let i = 0; i < hops.length; i++) {
    const a = hops[i].t0, b = hits[i + 1];
    if (t <= b) {
      const s = t - a;
      const r = rotAir(t);
      return {x: hops[i].x0 + hops[i].vx * s, y: yF - Math.max(hops[i].v * s - 0.5 * g * s * s, cornerLift(r)), rot: r, air: true, squash: sq(s, i === 0 ? 1 : 0.4), hits, still, hitSpeed: vHit / U};
    }
  }
  const s = t - tDown;
  // the slide: what sideways speed is left dies away; the rock: a damped swing about the face it will lie on, the faster
  // the smaller the thing (about 3 swings a second), gone by `rock` seconds
  const slide = vx * slideT * (1 - Math.exp((-3 * s) / slideT)) / 3;
  const k = Math.exp((-4.6 * s) / M.rock);
  const rot = target + (rDown - target) * k * Math.cos(2 * Math.PI * 3.1 * s);
  // while it rocks on an edge its centre is lifted a little: it never sinks into the floor
  const liftK = Math.abs(Math.sin(((rot - target) * Math.PI) / 180));
  return {x: xDown + slide, y: yF - Math.max((o.rest ?? 0) * 0.4 * liftK, s >= M.rock ? 0 : cornerLift(rot)), rot: s >= M.rock ? target : rot, air: false, squash: sq(s, hops.length ? 0.2 : 1), hits, still, hitSpeed: vHit / U};
}

export type TossOpts = {
  from: [number, number]; to: [number, number];
  /** how far ABOVE the higher of the two places the arc rises, in units (default: a fifth of the distance, 40 at least) */
  apex?: number;
  unitsPerM?: number;
};
export type TossNow = {x: number; y: number; /** direction of travel, degrees (0 = right, 90 = down) */ heading: number; /** units a second */ speed: number;
  /** seconds from the hand to the landing: READ it, never type it */ T: number; /** 0..1 of the flight */ u: number; landed: boolean; vx: number; vy: number};
/** A thing thrown from one place to another. Gravity is real, so the height of the arc decides the time. */
export function tossAt(t: number, o: TossOpts): TossNow {
  const U = o.unitsPerM ?? U_PER_M, g = G_MS2 * U;
  const [x0, y0] = o.from, [x1, y1] = o.to;
  const top = Math.min(y0, y1) - Math.max(1, o.apex ?? Math.max(40, Math.abs(x1 - x0) / 5));   // at least 1 unit: no arc = no time
  const up = y0 - top, down = y1 - top;
  const vy0 = -Math.sqrt(2 * g * up), T = Math.sqrt((2 * up) / g) + Math.sqrt((2 * down) / g), vx = (x1 - x0) / T;
  const s = clamp(t, 0, T), vy = vy0 + g * s;
  return {x: x0 + vx * s, y: y0 + vy0 * s + 0.5 * g * s * s, heading: (Math.atan2(vy, vx) * 180) / Math.PI, speed: Math.hypot(vx, vy), T, u: s / T, landed: t >= T, vx, vy};
}

export type HeavyOpts = {
  /** how far it has to go, in units (+ or -) */ dist: number;
  /** kg. A water jar 40 to 60 full, a slab over a pit 350, a tomb's rolling stone 800 to 1300 */ mass: number;
  /** how many people push or pull (default 1) */ people?: number;
  /** 'roll' = a round stone on its track, a cart; 'drag' = a slab, a chest, a full net over the ground */
  how?: 'roll' | 'drag';
  /** the radius of a rolling thing, in units: gives its turn (it never slips) */ radius?: number;
  unitsPerM?: number;
};
export type HeavyNow = {
  /** units travelled so far */ x: number; /** units a second */ v: number;
  /** degrees a rolling thing has turned (with `radius`) */ turn: number;
  /** 0..1 how hard the people work: 1 in the strain and the start, less at cruise, 0 when it lies. Drive their LEAN with it:
   *  20 degrees at 1 is a push of about a third of the body's weight */
  effort: number;
  /** the phase, for the sound: 'strain' (nothing moves yet), 'start', 'cruise', 'stop', 'rest' */ phase: 'strain' | 'start' | 'cruise' | 'stop' | 'rest';
  /** seconds for the whole move: READ it, never type it */ T: number;
};
/** A heavy thing moved by people. It strains before it moves, starts slowly, travels in HEAVES (people push in surges, so
 *  the speed swells and sinks about once a second and is never even), and grinds to rest with a small rock back. It never
 *  starts or stops at full speed. Numbers: craft, from the research table (0.2 to 0.4 m/s under men's hands for a tomb
 *  stone, a little more at the top of a heave; 10 to 20 frames of strain first). */
export function heavyAt(t: number, o: HeavyOpts): HeavyNow {
  const U = o.unitsPerM ?? U_PER_M, n = Math.max(1, o.people ?? 1), sign = o.dist < 0 ? -1 : 1, D = Math.abs(o.dist);
  if (D < 1e-6) return {x: 0, v: 0, turn: 0, effort: 0, phase: 'rest', T: 0};      // nowhere to go
  const load = o.mass / n;                                        // kg a person
  // the speed people can hold: about 1 m/s with 30 kg each, 0.3 m/s with 400 kg each
  const cruise = clamp(1.15 - 0.33 * Math.log10(Math.max(10, load)), 0.2, 1.0) * (o.how === 'drag' ? 0.8 : 1) * U;
  const strain = clamp(0.12 + load / 900, 0.15, 0.7);             // s with nothing moving
  const tUp = clamp(0.35 + load / 350, 0.4, 2.0);                 // s to reach the cruise speed
  const tDn = o.how === 'drag' ? clamp(tUp * 0.35, 0.2, 0.6) : clamp(tUp * 0.9, 0.4, 1.6);   // a dragged thing stops short; a rolling one runs on
  // distances of the start and the stop under a smooth force (smootherstep speed): half the time at cruise speed
  let vc = cruise, dUp = 0.5 * vc * tUp, dDn = 0.5 * vc * tDn;
  if (dUp + dDn > D) { vc = cruise * (D / (dUp + dDn)); dUp = 0.5 * vc * tUp; dDn = 0.5 * vc * tDn; }
  const tC = (D - dUp - dDn) / vc, Tm = tUp + tC + tDn, T0 = strain + Tm, rock = o.how === 'drag' ? 0 : 0.7, T = T0 + rock;
  const turnOf = (x: number) => (o.radius ? (x / o.radius) * (180 / Math.PI) : 0);
  // the heaves: a whole number of surges over the move. The time of the smooth plan is bent, so the distance, the start
  // from rest and the stop stay exactly as planned, and the speed swings by `h` around it (never backwards).
  const nH = Math.max(1, Math.round(Tm / clamp(0.7 + load / 900, 0.8, 1.3))), h = clamp(0.08 + load / 900, 0.1, 0.35);
  const tau = clamp((t - strain) / Tm), ph = 2 * Math.PI * nH * tau;
  const warp = t - strain >= Tm ? 1 : 1 - h * Math.cos(ph);       // how fast the plan's clock runs now
  const s = t - strain >= Tm ? t - strain : Tm * (tau - (h / (2 * Math.PI * nH)) * Math.sin(ph));
  // the integral of smootherstep: u^4 (u^2 - 3u + 2.5)
  const I = (u: number) => { const x = clamp(u); return x * x * x * x * (x * x - 3 * x + 2.5); };
  let x = 0, v = 0, effort = 0, phase: HeavyNow['phase'] = 'strain';
  if (t < 0) { effort = 0; }
  else if (t < strain) { effort = smooth(t / Math.max(0.05, strain * 0.6)); }
  else if (s < tUp) { x = vc * tUp * I(s / tUp); v = vc * smoother(s / tUp) * warp; effort = 1; phase = 'start'; }
  // the push comes a quarter of a heave BEFORE the speed it makes: the people lean in, then the thing answers
  else if (s < tUp + tC) { x = dUp + vc * (s - tUp); v = vc * warp; effort = clamp(0.72 + 0.28 * Math.sin(ph)); phase = 'cruise'; }
  else if (s < tUp + tC + tDn) { const u = (s - tUp - tC) / tDn; x = dUp + vc * tC + vc * tDn * (u - I(u)); v = vc * (1 - smoother(u)) * warp; effort = 0.7 * (1 - u); phase = 'stop'; }
  else {
    // at rest; a rolling stone rocks back a little (about 2 cm, seen at full size) and settles into its seat
    const q = s - tUp - tC - tDn;
    x = D - (rock ? Math.min(0.022 * U, 0.05 * D) * Math.exp(-q / 0.22) * Math.sin((2 * Math.PI * q) / 0.56) : 0);
    phase = q < rock ? 'stop' : 'rest';
  }
  return {x: sign * x, v: sign * v, turn: sign * turnOf(x), effort, phase, T};
}

export type BodyMoveOpts = {
  /** rig units the body's middle travels (a stand from a seat: about 130; to the knees: 104; down to a crouch: 180) */
  travel: number;
  /** 'down' = sit, kneel, sink (the legs brake: slower); 'up' = get up (lean first, then push) */
  kind: 'up' | 'down';
  /** years. Under 45 = full speed; 60 about a quarter slower; 80 about two thirds slower */
  age?: number;
  /** 0.6 = in a hurry ("he jumped up"), 1 = plainly, 1.4 = solemn or tired */
  pace?: number;
  /** 'up' only: he SPRINGS up in alarm. A flinch of three frames, then the legs push at once: fastest just after the
   *  start, braked at the top, a small overshoot and a settle. (A plain rise starts gently and reads as calm; a blind
   *  reviewer asked for "an explosive start over about 8 to 10 frames, not 4".) */
  startled?: boolean;
};
export type BodyMoveNow = {
  /** units travelled so far, with a small settle at the end (never past the target by more than 3 %; startled: 4.5 %) */ dy: number;
  /** 0..1 of the way */ k: number;
  /** degrees the trunk leans FORWARD: it leans before it rises, and is upright again at the end */ lean: number;
  /** units of the small dip BEFORE a rise (the body gathers itself); 0 on the way down */ dip: number;
  /** seconds: the lean, the move itself, and all of it. READ them, never type them */ lead: number; T: number;
};
const ageSlow = (age?: number) => (age === undefined || age <= 45 ? 1 : 1 + (Math.min(age, 90) - 45) * 0.019);
/** A person goes down or gets up. Getting up: the trunk leans forward and the body dips a little, THEN the hips rise and
 *  the trunk straightens (a stand from a chair is half lean, half rise). Going down: the trunk hinges while the legs
 *  brake. Times: compressed from the measured ones (a stand 1.6 s, a kneel 1.5 to 2.5 s) to about half, for a Short. */
export function bodyMoveAt(t: number, o: BodyMoveOpts): BodyMoveNow {
  const slow = ageSlow(o.age) * (o.pace ?? 1), size = clamp(Math.abs(o.travel) / 130, 0.5, 1.6);
  if (o.kind === 'up' && o.startled) {
    const lead = 0.1 * slow, move = 0.34 * slow * Math.sqrt(size), settle = 0.26, T = lead + move + settle;
    const a = clamp(t / lead), u = clamp((t - lead) / move), s = clamp((t - lead - move) / settle);
    // off the seat within two frames (never from rest to full speed in one), most of the way in eight, braked at the top
    const k = 1 - Math.pow(1 - smooth(Math.pow(u, 0.75)), 1.6);
    const lean = 8 * smooth(a) * (1 - smooth(u * 1.4));
    const dip = 0.05 * Math.abs(o.travel) * Math.sin(Math.PI * clamp(t / (lead * 1.6))) * (1 - k);
    const over = 0.045 * Math.sin(Math.PI * s) * Math.exp(-1.5 * s) * (u >= 1 ? 1 : 0);
    return {dy: o.travel * (k + over), k, lean, dip, lead, T};
  }
  if (o.kind === 'up') {
    const lead = 0.3 * slow, move = 0.42 * slow * Math.sqrt(size), settle = 0.18, T = lead + move + settle;
    const a = clamp(t / lead), u = clamp((t - lead) / move), s = clamp((t - lead - move) / settle);
    const k = smoother(u);
    const lean = 13 * (smooth(a) * (1 - smooth(u * 1.15)));
    const dip = 0.06 * Math.abs(o.travel) * Math.sin(Math.PI * clamp(t / (lead * 1.25))) * (1 - k);
    const over = 0.025 * Math.sin(Math.PI * s) * (u >= 1 ? 1 : 0);
    return {dy: o.travel * (k + over), k, lean, dip, lead, T};
  }
  const move = 0.62 * slow * Math.sqrt(size), settle = 0.2, T = move + settle;
  const u = clamp(t / move), s = clamp((t - move) / settle);
  // going down: slow off the top, quickest in the middle, braked at the bottom (the legs take the weight)
  const k = smoother(Math.pow(u, 0.9));
  return {dy: o.travel * (k + 0.02 * Math.sin(Math.PI * s) * (u >= 1 ? 1 : 0)), k, lean: 15 * Math.sin(Math.PI * Math.pow(u, 0.8)) * (1 - 0.3 * s), dip: 0, lead: 0, T};
}
/** frames for the rig's own kneel (pose="kneel") at this age, per shot: kneelFrames={kneelFramesFor(80)}. The old rig took 12 for everyone. Real people need 45 to 75;
 *  this is that time halved for a Short: 24 for an adult, 31 at sixty, 40 at eighty, 18 for a child. */
export const kneelFramesFor = (age?: number): number => (age !== undefined && age < 13 ? 18 : Math.round(24 * ageSlow(age)));

export type JetOpts = {
  /** the lip it leaves */ from: [number, number];
  /** units a second as it leaves the lip (a slow pour 120 to 250, a hard one 500) */ speed: number;
  /** degrees below the horizontal it leaves at (0 = straight out, 90 = straight down); + x is `dir` */ angle: number;
  dir?: 1 | -1;
  /** the y where it lands (the water in the jar, the floor) */ toY: number;
  unitsPerM?: number;
};
/** A poured stream as a list of points from the lip to where it lands: a parabola (never a straight slanted line).
 *  `since` = seconds since the pour STOPPED (undefined while it runs): the stream then leaves the lip and its tail falls
 *  away, so the last of it still lands. Width: it thins as it speeds up (pass `w0` and use `w` of each point). */
export function jetAt(o: JetOpts, n = 14, since?: number, w0 = 10): {pts: [number, number][]; w: number[]; fallT: number; gone: boolean} {
  const U = o.unitsPerM ?? U_PER_M, g = G_MS2 * U, a = (o.angle * Math.PI) / 180, d = o.dir ?? 1;
  const v0 = Math.max(1, o.speed), vx = Math.cos(a) * v0 * d, vy = Math.sin(a) * v0, h = Math.max(1, o.toY - o.from[1]);
  const fallT = (-vy + Math.sqrt(vy * vy + 2 * g * h)) / g;
  const t0 = Math.min(fallT, Math.max(0, since ?? 0));              // the oldest water still at the lip left `since` ago
  const pts: [number, number][] = [], w: number[] = [];
  for (let i = 0; i <= n; i++) {
    const s = t0 + ((fallT - t0) * i) / n;
    pts.push([o.from[0] + vx * s, o.from[1] + vy * s + 0.5 * g * s * s]);
    w.push(w0 * Math.sqrt(v0 / Math.hypot(vx, vy + g * s)));  // the same water through a faster stream is thinner
  }
  return {pts, w, fallT, gone: since !== undefined && since >= fallT};
}
