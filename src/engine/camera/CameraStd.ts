/* CAMERA STANDARD (Ultra T23, camera round two, 2026-12-20). OPT-IN: nothing here changes a finished video.

   PLAIN WORDS: the camera kit had many good parts, but every video picked its own spring numbers, its own shake recipe
   and its own way to blur and to frame. This file is the ONE place a new scene takes them from:

     1. ONE SPRING      camSpring (follow a keyed or tracked camera), springMove (one move that settles on a word)
     2. ONE SHAKE       camShake(cam, t, mood): six named moods, each built from the shake library; holy shots stay calm
     3. EXACT FRAMING   frameExact puts a point at an exact place on the screen for ANY angle (the old frameOn is only
                        right for a level camera); frameBoth frames two people
     4. LENS BLUR       lensDof(cam, {fStop, focusAt}): how soft a thing is at any distance, from the lens's own numbers
     5. DEPTH PLANES    planeAt: a flat painted layer placed by the SAME 3D camera, so layers slide past each other truly;
                        checkParallax measures whether a move really shows depth
     6. MOTION BLUR     moveBlur: streaks only when the picture really moves fast (40 px a frame and up)
     7. LONG TAKES      longTake: one unbroken move through a set, on time at every stop; checkLongTake walks it
     8. REVEALS         doorReveal, panReveal, pullBackReveal + revealCheck (hidden at the start, framed at the end)
     9. A MOVE NEEDS A REASON   checkMoves: every move says why; no move is the same as the one before

   Everything is a pure function of time. The drawing helpers are in CameraStdKit.tsx. */
import {ASPECT, Cam3, Cam3Key, DofOpts, FRAME_H, FRAME_W, V3, add, basisOf, clamp, clamp01, dist, dofBlurPx, dofLimits, dot, frameAt, frameHeightAt, len, lerp, lerpV, mmFromFov, mul, norm, projectPoint, sub} from './Lens';
import {omegaFor, smoothCam} from './CameraOperator';
import {ShakeHit, ShakeLayer, applyShake3, shake3} from './Shake';

const D2R = Math.PI / 180;
type CamAt = (t: number) => Cam3;

/* ------------------------------------------------------------------ 1. one spring ------------------------------------------------------------------ */
/** THE camera spring: critically damped (no bounce), 90 % of the way in 0.45 s. A heavy camera on a good head. */
export const CAM_SPRING = {seconds: 0.45, zeta: 1} as const;
/** follow a keyed or tracked camera with THE spring (takes the corners and one-frame jumps out of it) */
export const camSpring = (t: number, t0: number, raw: CamAt, seconds: number = CAM_SPRING.seconds): Cam3 => smoothCam(t, t0, raw, seconds);
/** how far a critically damped move has come, 0..1, `tau` seconds after it started (exact) */
export const springK = (tau: number, seconds: number = CAM_SPRING.seconds) => { if (tau <= 0) return 0; const w = omegaFor(seconds) * tau; return 1 - (1 + w) * Math.exp(-w); };
/** when to START a spring move so that it has settled (97 %) ON the word: about 1.4 times its 90 % time before it */
export const springLead = (seconds: number = CAM_SPRING.seconds) => seconds * 1.42;
/** ONE move from camera A to camera B that starts at `t0` and settles like a spring (use `t0 = word - springLead()`) */
export const springMove = (t: number, t0: number, A: Cam3, B: Cam3, seconds: number = CAM_SPRING.seconds): Cam3 => {
  const k = springK(t - t0, seconds);
  return {...B, pos: lerpV(A.pos, B.pos, k), target: lerpV(A.target, B.target, k), fov: lerp(A.fov, B.fov, k)};
};

/* ------------------------------------------------------------------ 2. one shake ------------------------------------------------------------------ */
export type ShakeMood = 'locked' | 'calm' | 'handheld' | 'walk' | 'boat' | 'cart';
export const SHAKE_MOODS: Record<ShakeMood, string> = {
  locked: 'no shake at all: a verse card, a diagram, a map',
  calm: 'a slow breath only: the default for every shot, and the only one for a holy figure in close-up',
  handheld: 'a moment caught: unease, a crowd, an argument (breath + the operator\'s slow sway)',
  walk: 'the camera walks WITH someone (give the steps a second)',
  boat: 'the camera is on the water',
  cart: 'the camera rides a cart or an animal',
};
export type ShakeOpts = {/** heavy things that land near the camera (seconds; at most two real impacts a video) */ hits?: ShakeHit[]; /** footfalls of something very heavy */ steps?: ShakeHit[];
  /** steps a second for 'walk' (1.8 normal, 2.4 hurried) */ cadence?: number; /** strength, 1 = the standard */ amp?: number; /** the subject is Christ, the Theotokos, a saint or an angel */ reverent?: boolean; seed?: string};
/** the standard layers for a mood (the only place the recipe lives) */
export const camShakeLayers = (mood: ShakeMood, o: ShakeOpts = {}): ShakeLayer[] => {
  const a = o.amp ?? 1, seed = o.seed, L: ShakeLayer[] = [];
  if (mood === 'locked') return L;
  L.push({profile: 'breath', amp: a, seed});
  // a holy subject: the hand-held sway is cut to a third (the breath stays), so the frame is alive but never restless
  if (mood === 'handheld') L.push({profile: 'handheld', amp: (o.reverent ? 0.2 : 0.6) * a, seed});
  if (mood === 'walk') L.push({profile: 'walk', amp: a, cadence: o.cadence ?? 1.8, seed});
  if (mood === 'boat') L.push({profile: 'sea', amp: a, seed});
  if (mood === 'cart') L.push({profile: 'cart', amp: a, seed});
  if (o.hits?.length) L.push({profile: 'impact', hits: o.hits, amp: a, seed});
  if (o.steps?.length) L.push({profile: 'footstep', hits: o.steps, amp: a, seed});
  return L;
};
/** THE shake: the camera with the mood's shake on it, plus the roll to give to <CameraFrame roll> */
export const camShake = (cam: Cam3, t: number, mood: ShakeMood = 'calm', o: ShakeOpts = {}): Cam3 & {roll: number} => {
  const s = applyShake3(cam, shake3(t, camShakeLayers(mood, o), {reverent: o.reverent}));
  return {...cam, ...s};
};

/* ------------------------------------------------------------------ 3. exact framing ------------------------------------------------------------------ */
/** The point `h` lands EXACTLY at (screenX, faceY) px with `H` metres of picture height at its distance, from any yaw and
    elevation. (Stylized3DEnvironment.frameOn moves the aim along the world's up, which is only right for a level camera:
    at 25 degrees of tilt a face lands about 60 px away from where it was asked to be. New scenes use this one.) */
export const frameExact = frameAt;
/** how far (px) a point is from where it was meant to be on the screen */
export const frameErrorPx = (cam: Cam3, h: V3, faceY: number, screenX = FRAME_W / 2) => { const q = projectPoint(cam, h); return Math.hypot(q.x - screenX, q.y - faceY); };
/** Frame TWO heads: both on the screen, `fill` of the frame width apart, their middle at height `faceY`. `side` picks the
    side of the line between them the camera stands on (keep it the same for every shot of that pair: the 180 degree rule).
    `yawOff` turns the camera off the square-on view (20 to 35 degrees puts one person nearer: depth, never a row). */
export const frameBoth = (t: number, a: V3, b: V3, o: {fill?: number; faceY?: number; side?: 1 | -1; yawOff?: number; elev?: number; fov?: number} = {}): Cam3Key => {
  const mid: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], dx = b[0] - a[0], dz = b[2] - a[2], L = Math.hypot(dx, dz) || 1, side = o.side ?? 1;
  const n: [number, number] = [(-dz / L) * side, (dx / L) * side], yaw = Math.atan2(n[0], n[1]) / D2R + (o.yawOff ?? 0);
  // how wide the pair looks from this yaw (a turned camera sees them closer together)
  const c = Math.cos((o.yawOff ?? 0) * D2R), wide = Math.max(0.5, L * Math.abs(c)), W = wide / (o.fill ?? 0.5);
  return frameAt(t, mid, W / ASPECT, o.faceY ?? 640, yaw, o.elev ?? 0, o.fov ?? 34);
};

/* ------------------------------------------------------------------ 4. depth of field from the lens ------------------------------------------------------------------ */
export type LensDofOpts = {/** f-stop: 1.4 very shallow ... 16 everything sharp */ fStop: number; /** a point in the world, or a distance in metres */ focusAt: V3 | number;
  /** our drawn look tolerates less blur than a photograph (default 0.6) */ strength?: number; /** cap in px (default 8) */ maxPx?: number};
/** distance of a point along the camera's line of sight, metres */
export const depthOf = (cam: Cam3, p: V3) => dot(sub(p, cam.pos), basisOf(cam.pos, cam.target).f);
/** The lens's own blur: focal length from the camera's field of view, focus distance from a point, blur from the f-stop. */
export const lensDof = (cam: Cam3, o: LensDofOpts) => {
  const mm = mmFromFov(cam.fov), focus = Math.max(0.2, typeof o.focusAt === 'number' ? o.focusAt : depthOf(cam, o.focusAt));
  const opts: DofOpts = {mm, fStop: o.fStop, focus, strength: o.strength, maxPx: o.maxPx};
  return {mm, focus, limits: dofLimits(mm, o.fStop, focus), opts,
    /** blur in px for a point or a distance */ blurAt: (p: V3 | number) => dofBlurPx(Math.max(0.05, typeof p === 'number' ? p : depthOf(cam, p)), opts)};
};
/** a focus pull: the focus distance at time t for keys [time, point or distance] (settles like THE spring on each key) */
export const focusPull = (cam: Cam3, t: number, keys: [number, V3 | number][], seconds = 0.5): number => {
  const d = (k: V3 | number) => (typeof k === 'number' ? k : depthOf(cam, k));
  let f = d(keys[0][1]);
  for (let i = 1; i < keys.length; i++) f = lerp(f, d(keys[i][1]), springK(t - keys[i][0], seconds));
  return f;
};

/* ------------------------------------------------------------------ 5. depth planes and parallax ------------------------------------------------------------------ */
/** Where a FLAT layer goes for this camera. The layer's art is drawn at `pxPerM` px for a metre, with its own (0, 0) at
    the world point `anchor`. Nearer layers come out bigger and slide faster when the camera moves: true parallax. */
export const planeAt = (cam: Cam3, anchor: V3, pxPerM = 100) => {
  const q = projectPoint(cam, anchor), ppm = q.depth > 0.05 ? FRAME_H / frameHeightAt(q.depth, cam.fov) : 0;
  return {x: q.x, y: q.y, scale: ppm / pxPerM, depth: q.depth, ppm, visible: q.depth > 0.1};
};
/** how far (px) a world point slides on the screen between two times */
export const slidePx = (camAt: CamAt, t0: number, t1: number, p: V3) => { const a = projectPoint(camAt(t0), p), b = projectPoint(camAt(t1), p); return Math.hypot(b.x - a.x, b.y - a.y); };
export type ParallaxReport = {travelM: number; zoom: number; /** how far (px, end lens) the near and the far thing swing across the view because the camera TRAVELLED */ nearPx: number; farPx: number;
  /** near swing / far swing */ ratio: number; /** how much more the near thing grew than the far thing (1 = the same: a zoom) */ grow: number; verdict: 'depth' | 'flat' | 'still'; note: string};
/** Does this move SHOW depth? Give a near and a far thing that are both in the shot. Turning and zooming change every
    thing in the picture alike: that reads flat. Only TRAVEL makes a near thing swing across the view faster than a far
    one (truck, arc, crane) or grow faster than a far one (dolly in or out). The measure ignores pan, tilt and zoom. */
export const checkParallax = (camAt: CamAt, t0: number, t1: number, near: V3, far: V3): ParallaxReport => {
  const A = camAt(t0), B = camAt(t1), travelM = dist(A.pos, B.pos), zoom = Math.tan((A.fov * D2R) / 2) / Math.tan((B.fov * D2R) / 2);
  const swing = (p: V3) => (Math.acos(clamp(dot(norm(sub(p, A.pos)), norm(sub(p, B.pos))), -1, 1)) / D2R) * (FRAME_H / B.fov);
  const nearPx = swing(near), farPx = swing(far), ratio = nearPx / Math.max(1, farPx);
  const grow = (dist(A.pos, near) / Math.max(1e-6, dist(B.pos, near))) / (dist(A.pos, far) / Math.max(1e-6, dist(B.pos, far)));
  const turned = len(sub(norm(sub(A.target, A.pos)), norm(sub(B.target, B.pos)))) > 0.01;
  const still = travelM < 0.03 && Math.abs(zoom - 1) < 0.01 && !turned;
  const across = nearPx - farPx >= 40 && ratio >= 1.5, along = Math.abs(grow - 1) >= 0.12;
  const verdict = still ? 'still' : travelM >= 0.15 && (across || along) ? 'depth' : 'flat';
  return {travelM, zoom, nearPx, farPx, ratio, grow, verdict,
    note: verdict === 'depth' ? `the camera travels ${travelM.toFixed(2)} m; ${across ? `the near thing swings ${nearPx.toFixed(0)} px across the view, the far one ${farPx.toFixed(0)} px` : `the near thing grows ${grow >= 1 ? grow.toFixed(2) : (1 / grow).toFixed(2)} times as much as the far one`}`
      : verdict === 'still' ? 'the camera does not move' : travelM < 0.15 ? 'the camera only turns or zooms: near and far change together (add travel: truck, dolly or rise)' : 'near and far change almost together: put something nearer the lens, or travel farther'};
};

/* ------------------------------------------------------------------ 6. motion blur on fast moves ------------------------------------------------------------------ */
/** how fast (px a frame) a world point crosses the screen at time t */
export const screenVel = (camAt: CamAt, t: number, p: V3, fps = 30): [number, number] => {
  const a = projectPoint(camAt(t - 0.5 / fps), p), b = projectPoint(camAt(t + 0.5 / fps), p);
  return [b.x - a.x, b.y - a.y];
};
/** blur starts near 40 px a frame (the channel's rule), a 180 degree shutter, never more than 60 px of blur */
export const MOVE_BLUR = {threshold: 40, shutter: 0.5, maxPx: 60} as const;
/** The streak a fast camera move leaves: blur along x and y in px (0, 0 for an ordinary move). `ref` is a point the shot
    looks at (the blur is measured there). A streak of length L looks like a soft blur of about 0.29 L. */
export const moveBlur = (camAt: CamAt, t: number, ref: V3, fps = 30, o: {threshold?: number; shutter?: number; maxPx?: number} = {}) => {
  const [vx, vy] = screenVel(camAt, t, ref, fps), speed = Math.hypot(vx, vy), th = o.threshold ?? MOVE_BLUR.threshold;
  // fade in from 60 % to 120 % of the threshold so the blur never pops on
  const k0 = clamp01((speed - th * 0.6) / (th * 0.6)), k = k0 * k0 * (3 - 2 * k0), g = k * (o.shutter ?? MOVE_BLUR.shutter) * 0.29, cap = o.maxPx ?? MOVE_BLUR.maxPx;
  return {x: Math.min(cap, Math.abs(vx) * g), y: Math.min(cap, Math.abs(vy) * g), speed, on: k > 0.02};
};

/* ------------------------------------------------------------------ 7. long takes ------------------------------------------------------------------ */
export type TakeStop = {/** where the camera is */ pos: V3; /** what it looks at */ look: V3; /** the second it ARRIVES here (put it on a word) */ at: number;
  /** seconds it rests here before moving on (0 = it passes through without stopping) */ hold?: number; fov?: number; /** what this stop shows, in plain words (a long take earns its length by showing new things) */ shows?: string};
const herm = (p0: number, v0: number, p1: number, v1: number, u: number, T: number) => {
  const u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * p0 + (u3 - 2 * u2 + u) * T * v0 + (-2 * u3 + 3 * u2) * p1 + (u3 - u2) * T * v1;
};
/** ONE unbroken camera move through a set. It is at every stop exactly on that stop's second, it glides through stops
    that have no `hold` (speed never jumps) and rests at stops that have one. Before the first stop and after the last it
    stands still. */
export const longTake = (t: number, stops: TakeStop[]): Cam3 => {
  const n = stops.length, S = stops.map((s) => ({...s, leave: s.at + (s.hold ?? 0), fov: s.fov ?? stops.find((q) => q.fov !== undefined)?.fov ?? 40}));
  const at = (s: (typeof S)[number]): Cam3 => ({pos: s.pos, target: s.look, fov: s.fov});
  if (n === 1 || t <= S[0].leave) return at(S[0]);
  if (t >= S[n - 1].at) return at(S[n - 1]);
  let i = 0; while (i < n - 2 && t >= S[i + 1].leave) i++;
  if (t >= S[i + 1].at) return at(S[i + 1]);                       // resting at the next stop
  const A = S[i], B = S[i + 1], T = Math.max(1e-3, B.at - A.leave), u = clamp01((t - A.leave) / T);
  // speed at a stop: zero where the camera rests (and at both ends); otherwise the average speed through its neighbours
  const vel = (k: number, get: (s: (typeof S)[number]) => number) => {
    if (k <= 0 || k >= n - 1 || (S[k].hold ?? 0) > 0) return 0;
    return (get(S[k + 1]) - get(S[k - 1])) / Math.max(1e-3, S[k + 1].at - S[k - 1].leave);
  };
  const ch = (get: (s: (typeof S)[number]) => number) => herm(get(A), vel(i, get), get(B), vel(i + 1, get), u, T);
  const v3 = (key: 'pos' | 'look'): V3 => [ch((s) => s[key][0]), ch((s) => s[key][1]), ch((s) => s[key][2])];
  return {pos: v3('pos'), target: v3('look'), fov: ch((s) => s.fov)};
};
export type TakeIssue = {level: 'FAIL' | 'WARN'; what: string};
/** Walk a long take frame by frame. Speeds for a camera carried by a person: up to about 2.2 m/s (a brisk walk); a crane or
    a flying shot may be given a higher `maxSpeed`. Turning faster than about 70 degrees a second smears the picture. */
export const checkLongTake = (stops: TakeStop[], o: {fps?: number; maxSpeed?: number; maxTurn?: number; /** round things the camera must not pass through: centre and radius (m) */ blocks?: {at: V3; r: number; name?: string}[];
  /** lowest and highest the lens may be (m) */ minY?: number; maxY?: number; /** shortest length that counts as a long take */ minDur?: number} = {}) => {
  const issues: TakeIssue[] = [], fps = o.fps ?? 30, fail = (what: string) => issues.push({level: 'FAIL', what}), warn = (what: string) => issues.push({level: 'WARN', what});
  const t0 = stops[0].at, t1 = stops[stops.length - 1].at, dur = t1 - t0;
  for (let i = 1; i < stops.length; i++) if (stops[i].at <= stops[i - 1].at + (stops[i - 1].hold ?? 0)) fail(`stop ${i + 1} arrives before the camera has left stop ${i}`);
  if (issues.length) return {issues, stats: {dur, length: 0, maxSpeed: 0, maxTurn: 0, maxJerk: 0}};
  if (dur < (o.minDur ?? 6)) warn(`the take lasts ${dur.toFixed(1)} s: under ${(o.minDur ?? 6)} s it is an ordinary move, not a long take`);
  if (stops.length < 3) warn('a long take needs three or more stops (it earns its length by showing new things)');
  if (stops.filter((s) => s.shows).length < Math.min(3, stops.length)) warn('say what each stop SHOWS (`shows`): a long take with nothing new at a stop should be a cut');
  let length = 0, maxSpeed = 0, maxTurn = 0, maxJerk = 0, prev = longTake(t0, stops), prevV = 0, hitBlock = '', lowHigh = false;
  const N = Math.round(dur * fps);
  for (let k = 1; k <= N; k++) {
    const c = longTake(t0 + k / fps, stops), step = dist(c.pos, prev.pos), v = step * fps;
    const a = norm(sub(prev.target, prev.pos)), b = norm(sub(c.target, c.pos)), turn = (Math.acos(clamp(dot(a, b), -1, 1)) / D2R) * fps;
    length += step; maxSpeed = Math.max(maxSpeed, v); maxTurn = Math.max(maxTurn, turn); maxJerk = Math.max(maxJerk, Math.abs(v - prevV) * fps);
    for (const bl of o.blocks ?? []) if (dist(c.pos, bl.at) < bl.r) hitBlock = bl.name ?? 'something solid';
    if (c.pos[1] < (o.minY ?? 0.25) || c.pos[1] > (o.maxY ?? 40)) lowHigh = true;
    prev = c; prevV = v;
  }
  if (maxSpeed > (o.maxSpeed ?? 2.2)) fail(`the camera reaches ${maxSpeed.toFixed(1)} m/s (limit ${(o.maxSpeed ?? 2.2)}): give the move more time or less distance`);
  if (maxTurn > (o.maxTurn ?? 70)) fail(`the camera turns ${maxTurn.toFixed(0)} degrees a second (limit ${(o.maxTurn ?? 70)}): the picture would smear`);
  if (maxJerk > 9) warn(`the camera's speed changes by ${maxJerk.toFixed(1)} m/s in a second somewhere: a lurch (spread the stops in time)`);
  if (hitBlock) fail(`the camera passes through ${hitBlock}`);
  if (lowHigh) fail('the lens goes under the floor or above the allowed height');
  return {issues, stats: {dur, length, maxSpeed, maxTurn, maxJerk}};
};

/* ------------------------------------------------------------------ 8. reveals ------------------------------------------------------------------ */
const film = (x: number) => { const u = clamp01(x); return u * u * u * (u * (u * 6 - 15) + 10); };
/** THROUGH A DOORWAY: the camera starts outside, with the opening framing the view, and goes through it toward the subject.
    `door` is the middle of the opening at lens height; `subject` is what is found inside. */
export const doorReveal = (t: number, a: {t0: number; t1: number; door: V3; subject: V3; back?: number; past?: number; fov?: number; lift?: number}): Cam3 => {
  const dir = norm([a.subject[0] - a.door[0], 0, a.subject[2] - a.door[2]]), k = film((t - a.t0) / (a.t1 - a.t0));
  const A = add(a.door, mul(dir, -(a.back ?? 2.6))), B = add(a.door, mul(dir, a.past ?? 0.9));
  const pos = lerpV(A, B, k); pos[1] += (a.lift ?? 0) * k;
  return {pos, target: a.subject, fov: a.fov ?? 40};
};
/** A PAN that finds something: the camera stays where it is and turns from one thing to another, settling on the second. */
export const panReveal = (t: number, a: {t0: number; t1: number; pos: V3; from: V3; to: V3; fov?: number}): Cam3 => {
  const k = film((t - a.t0) / (a.t1 - a.t0)), d0 = norm(sub(a.from, a.pos)), d1 = norm(sub(a.to, a.pos));
  // turn at an even rate along the arc between the two directions
  const w = Math.acos(clamp(dot(d0, d1), -1, 1)), s = Math.sin(w) || 1;
  const d: V3 = w < 1e-4 ? d1 : add(mul(d0, Math.sin((1 - k) * w) / s), mul(d1, Math.sin(k * w) / s));
  return {pos: a.pos, target: add(a.pos, mul(d, lerp(dist(a.pos, a.from), dist(a.pos, a.to), k))), fov: a.fov ?? 40};
};
/** FROM A DETAIL TO THE PLACE: start close on one small thing and pull back until the whole scene is in view. */
export const pullBackReveal = (t: number, a: {t0: number; t1: number; detail: Cam3; wide: Cam3}): Cam3 => {
  const k = film((t - a.t0) / (a.t1 - a.t0));
  return {pos: lerpV(a.detail.pos, a.wide.pos, k), target: lerpV(a.detail.target, a.wide.target, k), fov: lerp(a.detail.fov, a.wide.fov, k)};
};
const SAFE = {x0: 70, x1: 1010, y0: 300, y1: 1180};
/** on the screen and inside the part of the frame that is safe for the subject */
export const inSafe = (cam: Cam3, p: V3) => { const q = projectPoint(cam, p); return q.depth > 0.1 && q.x >= SAFE.x0 && q.x <= SAFE.x1 && q.y >= SAFE.y0 && q.y <= SAFE.y1; };
export const onScreen = (cam: Cam3, p: V3, pad = 0) => { const q = projectPoint(cam, p); return q.depth > 0.1 && q.x >= -pad && q.x <= FRAME_W + pad && q.y >= -pad && q.y <= FRAME_H + pad; };
/** A reveal is only a reveal if the thing is NOT seen at the start and IS framed at the end. `hiddenBy` may say that a
    wall hides it at the start although it is inside the frame (a doorway, a crane over a wall). */
export const revealCheck = (camAt: CamAt, t0: number, t1: number, thing: V3, o: {hiddenBy?: (cam: Cam3) => boolean} = {}) => {
  const A = camAt(t0), B = camAt(t1), hidden = !onScreen(A, thing) || !!o.hiddenBy?.(A), shown = inSafe(B, thing);
  // the moment it comes into view, as a share of the move
  let when = 1; for (let k = 0; k <= 40; k++) { const c = camAt(lerp(t0, t1, k / 40)); if (onScreen(c, thing) && !o.hiddenBy?.(c)) { when = k / 40; break; } }
  return {hidden, shown, when, ok: hidden && shown, note: !hidden ? 'the thing is already in view when the move starts: nothing is revealed' : !shown ? 'the move ends with the thing outside the safe part of the frame' : `it comes into view ${Math.round(when * 100)} % of the way through the move`};
};

/* ------------------------------------------------------------------ 8b. how fast the camera itself travels ------------------------------------------------------------------ */
/** Top speeds a camera body may reach, metres a second. `foot` = carried by a walking person; `crane` = on an arm or a
    track; `holy` = any move whose subject is a holy figure, MCU or closer (a slow push, never a punch-in). A whip pan
    turns and does not travel, so it is not limited here. */
export const CAM_SPEED = {foot: 2.2, crane: 3.5, holy: 2.0} as const;
/** The camera's top and average travel speed over a move, and its fastest turn (degrees a second). */
export const moveSpeed = (camAt: (t: number) => Cam3, t0: number, t1: number, fps = 30): {top: number; mean: number; turn: number} => {
  const n = Math.max(1, Math.round((t1 - t0) * fps)); let top = 0, len = 0, turn = 0;
  for (let i = 1; i <= n; i++) {
    const a = camAt(t0 + ((i - 1) / n) * (t1 - t0)), b = camAt(t0 + (i / n) * (t1 - t0)), dt = (t1 - t0) / n, st = dist(a.pos, b.pos);
    const da = norm(sub(a.target, a.pos)), db = norm(sub(b.target, b.pos));
    top = Math.max(top, st / dt); len += st; turn = Math.max(turn, (Math.acos(Math.max(-1, Math.min(1, dot(da, db)))) * 180) / Math.PI / dt);
  }
  return {top, mean: len / Math.max(1e-6, t1 - t0), turn};
};
/** Is this move slow enough for the way it is carried? Gives the plain reason when it is not. */
export const checkSpeed = (camAt: (t: number) => Cam3, t0: number, t1: number, kind: keyof typeof CAM_SPEED, fps = 30): {ok: boolean; top: number; note: string} => {
  const s = moveSpeed(camAt, t0, t1, fps), lim = CAM_SPEED[kind];
  return {ok: s.top <= lim, top: s.top, note: s.top <= lim ? `top speed ${s.top.toFixed(2)} m/s (limit ${lim} for ${kind})`
    : `top speed ${s.top.toFixed(2)} m/s is over the ${lim} m/s limit for ${kind}: ${kind === 'holy' ? 'this is a punch-in on a holy figure; give the move more time or less distance' : 'give the move more time, less distance, or a cut'}`};
};

/* ------------------------------------------------------------------ 9. a move needs a reason ------------------------------------------------------------------ */
export type MoveNote = {id: string; move: string; /** why the camera does this, in the story's own terms */ why: string; t0: number; t1: number; fast?: boolean};
/** The plain rules for a run of shots: every move says why, the same move is not used twice in a row, no more than two
    fast moves in a row, and no single move is more than 40 % of the shots (from four shots up). */
export const checkMoves = (shots: MoveNote[]) => {
  const issues: TakeIssue[] = [], fail = (what: string) => issues.push({level: 'FAIL', what}), warn = (what: string) => issues.push({level: 'WARN', what});
  shots.forEach((s, i) => {
    if (!s.why || s.why.trim().length < 12) fail(`${s.id}: the move "${s.move}" has no reason (say what it shows or why the feeling changes)`);
    if (i > 0 && shots[i - 1].move === s.move && s.move !== 'hold') warn(`${s.id}: the same move as the shot before ("${s.move}")`);
    if (i > 1 && s.fast && shots[i - 1].fast && shots[i - 2].fast) fail(`${s.id}: a third fast move in a row`);
  });
  const count = new Map<string, number>(); shots.forEach((s) => count.set(s.move, (count.get(s.move) ?? 0) + 1));
  if (shots.length >= 4) for (const [m, c] of count) if (c / shots.length > 0.4) warn(`"${m}" is ${Math.round((c / shots.length) * 100)} % of the shots: vary the grammar`);
  return {issues, kinds: count.size};
};
