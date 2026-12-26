/* STAGE 7 (turned views): the self-test of the turn model. Numbers only, no picture:   npx tsx src/characters/qa_turn.ts
   It asks four things of the solid turn (SolidTurn.ts) and of the two ways to ask for it (locoRig, turnedFor):
     MIRROR   a person turned to the left is the mirror picture of the same person turned to the right
     NO JUMP  from 0 to 180 degrees, in steps of half a degree, no number that places a line moves by more than a small
              step (a drawing that swaps, or a part that jumps, shows here as one big step)
     SHOWN    eyes and ears are shown and hidden at the angles the model says (two eyes in front, one from the side,
              none from behind; the far ear gone from 40 to 150 degrees)
     FEET     both feet point the way the body faces; from behind we see heels
   The pictures themselves are checked by tools/qa_turn_frames.py (frame against frame of a rendered turn). */
import {solidView, bodySecs, secAt, secEdges, solidArm, solidFoot, headWide, headForward, facingDeg, solidFrontHair, profileBeard, solidHairFall, solidHeadLife, eyeShown, FOOT_SPLAY, EYE_LEAVES, type P2} from './SolidTurn';
import {yawFrame, yawEye, yawEars} from './Turnaround';
import {locoRig, placeLine2, planRoute, routeAt} from '../engine/motion/Locomotion';
import {turnedFor} from '../engine/camera/Recipes';

let fails = 0, checks = 0;
const say = (ok: boolean, name: string, detail: string) => { checks++; if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}: ${detail}`); };
const near = (a: number, b: number, tol = 1e-6) => Math.abs(a - b) <= tol;

/* the arms the front view gives: one that hangs, one that gestures at chest height */
const SH: P2 = [118, -405], L1 = 98, L2 = 92;
const HANG = {E: [124, -309] as P2, H: [104, -222] as P2};
const GEST = {E: [150, -330] as P2, H: [170, -400] as P2};
const flipArm = (A: {E: P2; H: P2}) => ({E: [-A.E[0], A.E[1]] as P2, H: [-A.H[0], A.H[1]] as P2});
const HEIGHTS = [-420, -380, -300, -220, -120, -20];
const secs = bodySecs({});

/* ------------------------------------------------------------------ 1. MIRROR */
{
  let worst = 0, n = 0;
  for (let a = 0; a <= 180; a += 5) {
    const v = solidView(a), w = solidView(-a);
    for (const y of HEIGHTS) { const e = secEdges(secAt(secs, y), v), m = secEdges(secAt(secs, y), w); worst = Math.max(worst, Math.abs(e.L + m.R), Math.abs(e.R + m.L)); n += 2; }
    for (const A of [HANG, GEST]) {
      const p = solidArm(v, SH, A, L1, L2, {sideX: 142}), q = solidArm(w, [-SH[0], SH[1]], flipArm(A), L1, L2, {sideX: 142});
      worst = Math.max(worst, Math.abs(p.S[0] + q.S[0]), Math.abs(p.E[0] + q.E[0]), Math.abs(p.H[0] + q.H[0]), Math.abs(p.wipe - q.wipe), p.mirror === q.mirror ? 0 : 1, p.behind === q.behind ? 0 : 1); n += 6;
    }
    for (const sd of [-1, 1]) { const f = solidFoot(v, sd), g = solidFoot(w, -sd); worst = Math.max(worst, Math.abs(f.x + g.x), Math.abs(f.half - g.half), Math.abs(f.toe + g.toe) > 0 && f.half > 17 ? 1 : 0, Math.abs(f.heel - g.heel), Math.abs(f.dy - g.dy)); n += 5; }
    worst = Math.max(worst, Math.abs(headForward(v) + headForward(w)), Math.abs(headWide(v) - headWide(w))); n += 2;
  }
  say(worst < 1e-6, 'MIRROR', `${n} numbers at 37 angles, the largest difference between left and mirrored right is ${worst.toExponential(1)}`);
}

/* ------------------------------------------------------------------ 2. NO JUMP */
type Track = {name: string; f: (a: number) => number; limit: number};
const tracks: Track[] = [];
for (const y of HEIGHTS) {
  tracks.push({name: `body left edge at y ${y}`, f: (a) => secEdges(secAt(secs, y), solidView(a)).L, limit: 2.5});
  tracks.push({name: `body right edge at y ${y}`, f: (a) => secEdges(secAt(secs, y), solidView(a)).R, limit: 2.5});
}
for (const [nm, A] of [['hanging', HANG], ['gesturing', GEST]] as [string, {E: P2; H: P2}][]) for (const sd of [-1, 1]) {
  const S: P2 = [sd * SH[0], SH[1]], B = sd < 0 ? flipArm(A) : A, arm = (a: number) => solidArm(solidView(a), S, B, L1, L2, {sideX: 142});
  tracks.push({name: `${nm} arm ${sd < 0 ? 'l' : 'r'}: shoulder x`, f: (a) => arm(a).S[0], limit: 2.5});
  tracks.push({name: `${nm} arm ${sd < 0 ? 'l' : 'r'}: elbow x`, f: (a) => arm(a).E[0], limit: 3});
  tracks.push({name: `${nm} arm ${sd < 0 ? 'l' : 'r'}: hand x`, f: (a) => arm(a).H[0], limit: 3});
  tracks.push({name: `${nm} arm ${sd < 0 ? 'l' : 'r'}: how far it is wiped behind the body`, f: (a) => arm(a).wipe, limit: 0.07});
}
for (const sd of [-1, 1]) {
  const F = (a: number) => solidFoot(solidView(a), sd);
  tracks.push({name: `foot ${sd < 0 ? 'l' : 'r'}: where it stands`, f: (a) => F(a).x, limit: 1.5});
  tracks.push({name: `foot ${sd < 0 ? 'l' : 'r'}: the middle of the shoe`, f: (a) => { const q = F(a); return q.x + q.toe * (q.half - 16) * 0.6; }, limit: 2});
  tracks.push({name: `foot ${sd < 0 ? 'l' : 'r'}: the shoe's length`, f: (a) => F(a).half, limit: 1});
  tracks.push({name: `foot ${sd < 0 ? 'l' : 'r'}: how much heel`, f: (a) => F(a).heel, limit: 0.03});
}
tracks.push({name: 'head: width', f: (a) => headWide(solidView(a)), limit: 0.01});
tracks.push({name: 'head: forward of the body', f: (a) => headForward(solidView(a)), limit: 0.3});
tracks.push({name: 'front hair: wipe', f: (a) => solidFrontHair(a, 1).wipe, limit: 10});
tracks.push({name: 'front hair: back circle', f: (a) => solidFrontHair(a, 1).backR, limit: 12});
tracks.push({name: 'front hair: top circle', f: (a) => solidFrontHair(a, 1).topR, limit: 20});
// the side beard exists from 40 to 172 degrees; at both ends it must be out of sight, so coming and going is no jump
for (const len of [60, 190]) {
  const B = (a: number) => profileBeard(Math.min(172, Math.max(40, a)), len)!;
  tracks.push({name: `side beard ${len}: its front edge`, f: (a) => { const b = B(a); return b.ax + 119 * b.bx; }, limit: 2});
  tracks.push({name: `side beard ${len}: its back edge`, f: (a) => { const b = B(a); return b.ax - 4 * b.bx; }, limit: 2.5});
  tracks.push({name: `side beard ${len}: the edge that uncovers it`, f: (a) => B(a).reveal, limit: 14});
  tracks.push({name: `side beard ${len}: the edge that takes the front beard away`, f: (a) => B(a).oldKeep, limit: 18});
  tracks.push({name: `side beard ${len}: the edge that sends the hanging part behind the body`, f: (a) => B(a).topKeep, limit: 16});
}
{
  let bad = 0, worstName = '', worstK = 0, worstAt = 0;
  for (const tr of tracks) {
    let mx = 0, at = 0;
    for (let a = 0; a < 180; a += 0.5) { const d = Math.abs(tr.f(a + 0.5) - tr.f(a)); if (!(d <= mx)) { mx = d; at = a; } }
    const k = mx / tr.limit;
    if (!(k <= 1)) { bad++; console.log(`   too big a step: ${tr.name} moves ${mx.toFixed(2)} in half a degree at ${at} (allowed ${tr.limit})`); }
    if (k > worstK) { worstK = k; worstName = tr.name; worstAt = at; }
  }
  say(bad === 0, 'NO JUMP', `${tracks.length} numbers followed from 0 to 180 in half degrees; the nearest to its limit is "${worstName}" at ${worstAt} degrees (${(worstK * 100).toFixed(0)} % of the allowed step)`);
  const b40 = profileBeard(40, 190)!, b172 = profileBeard(172, 190)!;
  say(b40.reveal >= 125 && b172.reveal >= 125 && profileBeard(39.9, 190) === null && profileBeard(172.1, 190) === null, 'NO JUMP, the side beard comes and goes unseen',
    `at 40 degrees it is covered from x ${b40.reveal.toFixed(0)} (its front edge is at 119), at 172 from x ${b172.reveal.toFixed(0)}`);
  // which hand drawing an arm uses changes ONCE on the way round (the thumb stays toward the body); it is said here so it is known
  const flips = [-1, 1].map((sd) => { const S: P2 = [sd * SH[0], SH[1]], B = sd < 0 ? flipArm(HANG) : HANG; const out: number[] = []; let prev = solidArm(solidView(0), S, B, L1, L2).mirror;
    for (let a = 0.5; a <= 180; a += 0.5) { const m = solidArm(solidView(a), S, B, L1, L2).mirror; if (m !== prev) out.push(a); prev = m; } return out; });
  const at180 = [-1, 1].map((sd) => solidArm(solidView(180), [sd * SH[0], SH[1]], sd < 0 ? flipArm(HANG) : HANG, L1, L2).mirror), at0 = [-1, 1].map((sd) => solidArm(solidView(0), [sd * SH[0], SH[1]], sd < 0 ? flipArm(HANG) : HANG, L1, L2).mirror);
  say(flips.every((f) => f.length === 1) && at180.every(Boolean) && !at0.some(Boolean), 'KNOWN, one change of the hand drawing per arm', `a turn to the right: the far hand changes at ${flips[1].join(', ')} degrees, the near hand at ${flips[0].join(', ')} (a small shape, one frame); from the front both hands are drawn as they are, from behind both as the other hand (thumbs toward the body)`);
}

/* ------------------------------------------------------------------ 3. SHOWN: eyes and ears */
{
  // (the solid turn does not draw an eye that is a scratch: the far eye goes out of sight at about 40 degrees, the near one at about 106)
  const eyes = (a: number) => [-1, 1].filter((sd) => { const e = yawEye(yawFrame(a), sd); return e.vis && eyeShown(e.w, yawEye(yawFrame(a), -sd).w); }).length;
  const two = [0, 10, 30, 38].every((a) => eyes(a) === 2), one = [42, 65, 90, 100, 104].every((a) => eyes(a) === 1), none = [108, 125, 150, 180].every((a) => eyes(a) === 0);
  say(two && one && none, 'SHOWN, eyes', `two eyes up to 38 degrees (${[0, 30, 38].map(eyes).join(', ')}), one from 42 to 104 (${[42, 65, 90, 100, 104].map(eyes).join(', ')}), none from 108 (${[108, 125, 150, 180].map(eyes).join(', ')})`);
  let eyeStep = 0; for (let a = 0; a < 180; a += 0.5) for (const sd of [-1, 1]) eyeStep = Math.max(eyeStep, Math.abs(yawEye(yawFrame(a + 0.5), sd).w - yawEye(yawFrame(a), sd).w));
  say(eyeStep < 0.02, 'SHOWN, an eye narrows smoothly', `the width of an eye changes by ${eyeStep.toFixed(3)} at most in half a degree`);
  // the head's own small life (3 degrees at most) never carries an eye in or out of sight, and it is the same thing mirrored
  let cross = 0, far = 0, mirror = 0, free = 0, cases = 0;
  for (let a = 0; a <= 180; a += 0.25) for (let u = -0.17; u <= 0.171; u += 0.017) {
    const y = solidHeadLife(a, undefined, u).yaw;
    cases++;
    if (eyes(Math.abs(y)) !== eyes(a)) cross++;
    far = Math.max(far, Math.abs(y - a));
    if (Math.abs(solidHeadLife(-a, undefined, -u).yaw + y) > 1e-9) mirror++;
    if (EYE_LEAVES.every((T) => Math.abs(a - T) > 4) && a < 110 && Math.abs(y - (a + u * 18)) > 1e-9) free++;
  }
  say(cross === 0 && mirror === 0 && free === 0 && far < 3.2, 'SHOWN, the head\'s own life', `the small life of a turned head (${far.toFixed(1)} degrees at most) never carries an eye in or out of sight (the eyes leave at ${EYE_LEAVES.map((T) => T.toFixed(1)).join(' and ')} degrees): ${cross} crossings in ${cases} cases; away from those angles it is not changed`);
  const E = (a: number) => yawEars(yawFrame(a));
  const farGone = [40, 60, 90, 120, 150].every((a) => E(a).far.k < 0.02), nearOn = [20, 45, 90, 135, 180].every((a) => E(a).near.k > 0.9), both = E(180).far.k > 0.98 && E(172).far.k > 0.8;
  say(farGone && nearOn && both, 'SHOWN, ears', `the near ear is drawn from 20 degrees on; the far ear is gone from 40 to 150 and back from behind (at 180: ${E(180).far.k.toFixed(2)})`);
  const mid = E(90).near.x, back = E(180);
  say(Math.abs(mid) < 30 && back.near.x * back.far.x < 0, 'SHOWN, where the ears are', `in profile the ear is ${mid.toFixed(0)} from the middle of the head; from behind one ear is on each side (${back.near.x.toFixed(0)}, ${back.far.x.toFixed(0)})`);
}

/* ------------------------------------------------------------------ 4. FEET */
{
  let ok = true; const notes: string[] = [];
  for (let a = FOOT_SPLAY + 2; a <= 180 - FOOT_SPLAY - 2; a += 4) for (const sd of [-1, 1]) { if (solidFoot(solidView(a), sd).toe !== 1) ok = false; if (solidFoot(solidView(-a), sd).toe !== -1) ok = false; }
  notes.push(`turned right (32 to 148 degrees) both shoes point right, turned left both point left`);
  const f0 = [-1, 1].map((sd) => solidFoot(solidView(0), sd)), f180 = [-1, 1].map((sd) => solidFoot(solidView(180), sd)), f90 = [-1, 1].map((sd) => solidFoot(solidView(90), sd));
  if (!(f0.every((f) => f.heel < 0.01) && f180.every((f) => f.heel > 0.99))) ok = false;
  notes.push(`from the front no heel (${f0.map((f) => f.heel.toFixed(2)).join(', ')}), from behind heels (${f180.map((f) => f.heel.toFixed(2)).join(', ')})`);
  if (!(f0[0].toe === -1 && f0[1].toe === 1 && f180[0].x > 0 && f180[0].toe === 1 && f180[1].x < 0 && f180[1].toe === -1)) ok = false;
  notes.push(`standing, the toes point a little outward, also from behind`);
  if (!(f90.every((f) => f.half > 34) && f0.every((f) => f.half < 32))) ok = false;
  notes.push(`a shoe from the side is long (${f90[0].half.toFixed(0)}), from the front short (${f0[0].half.toFixed(0)})`);
  say(ok, 'FEET', notes.join('; '));
}
{
  // THE HAIR ON THE BACK (long loose hair): narrower than the shoulders from behind, a narrow band from the side, and no jump
  const ball = (a: number) => { const v = solidView(a), hd = headWide(v); return {cx: v.s * 96 * (1 - hd) + headForward(v), cy: -545, rx: 131 * hd, ry: 131, rx0: 131}; };
  const wide = (a: number, y: number) => { const xs = [...solidHairFall(solidView(a), ball(a)).d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])]).filter((q) => Math.abs(q[1] - y) < 5).map((q) => q[0]); return xs.length ? Math.max(...xs) - Math.min(...xs) : 0; };
  const wBack = wide(180, -389), wSide = wide(90, -389), wFront = wide(0, -389);
  let jump = 0; for (let a = 0; a < 180; a += 0.5) jump = Math.max(jump, Math.abs(wide(a + 0.5, -389) - wide(a, -389)));
  const over = solidHairFall(solidView(120), ball(120)).over, under = !solidHairFall(solidView(60), ball(60)).over;
  say(wBack > 120 && wBack < 172 && wSide > 24 && wSide < 60 && jump < 4 && over && under, 'HAIR ON THE BACK',
    `at the shoulder blades it is ${wBack.toFixed(0)} wide from behind (the shoulders: 184), ${wSide.toFixed(0)} from the side, ${wFront.toFixed(0)} from the front (behind the body); its width changes by ${jump.toFixed(1)} at most in half a degree; behind the body up to the side view, on the back from there`);
}

/* ------------------------------------------------------------------ 5. THE WORDS and the two ways to ask */
{
  const w = [facingDeg('front'), facingDeg('right'), facingDeg('away'), facingDeg('left'), facingDeg('threeQuarterRight'), facingDeg('awayLeft'), facingDeg(450), facingDeg(-270), facingDeg(180), facingDeg(-180)];
  say(w.join(',') === '0,90,180,-90,34,-138,90,90,180,-180', 'ASK, the words', `front 0, right 90, away 180, left -90, threeQuarterRight 34, awayLeft -138; numbers wrap (450 = ${w[6]}, -270 = ${w[7]}); 180 and -180 are the two mirror pictures of the back`);
  // a walker across the picture
  const route = planRoute({t0: 0, x0: 0, legs: [{to: 900}, {to: 0}], seed: 3});
  const mid1 = routeAt(route, 1.0, {sideYaw: 90}), lr1 = locoRig(mid1, {scale: 1, groundY: 1000, originX: 100, turned: true}) as {turned?: number; turnedHead?: number; yaw?: number};
  const back = routeAt(route, route.tEnd - 1.0, {sideYaw: 90}), lr2 = locoRig(back, {scale: 1, groundY: 1000, originX: 100, turned: true}) as {turned?: number};
  const plain = locoRig(mid1, {scale: 1, groundY: 1000, originX: 100}) as {turned?: number; yaw?: number; bodyYaw?: number};
  say(lr1.turned === 90 && lr2.turned === -90 && lr1.yaw === undefined && plain.turned === undefined && plain.bodyYaw === 90, 'ASK, a walker across the picture',
    `locoRig(..., {turned: true}) gives turned ${lr1.turned} going right and ${lr2.turned} coming back; without the word it gives what it gave before (no \`turned\`)`);
  let sweep = 0, prev: number | null = null;
  for (let t = 0; t <= route.tEnd; t += 1 / 60) { const y = routeAt(route, t, {sideYaw: 90}).yaw; if (prev !== null) sweep = Math.max(sweep, Math.abs(y - prev)); prev = y; }
  say(sweep < 6, 'ASK, the turn-round of a walker', `between two sixtieths of a second his angle changes by ${sweep.toFixed(1)} degrees at most`);
  // a walker in depth
  const away = planRoute({t0: 0, x0: 0, legs: [{to: 2000}], seed: 3}), fa = routeAt(away, 1.5);
  const pAway = placeLine2({x: 540, y: 1500, scale: 1}, {x: 540, y: 1000, scale: 0.45}, 2000), pCome = placeLine2({x: 540, y: 1000, scale: 0.45}, {x: 540, y: 1500, scale: 1}, 2000);
  const pSide = placeLine2({x: -260, y: 1400, scale: 0.8}, {x: 1340, y: 1400, scale: 0.8}, 2000), pDiag = placeLine2({x: 300, y: 1500, scale: 1}, {x: 800, y: 1100, scale: 0.55}, 2000);
  const tA = (locoRig(fa, {place: pAway, turned: true}) as {turned?: number}).turned!, tC = (locoRig(fa, {place: pCome, turned: true}) as {turned?: number}).turned!;
  const tS = (locoRig(fa, {place: pSide, turned: true}) as {turned?: number}).turned!, tD = (locoRig(fa, {place: pDiag, turned: true}) as {turned?: number}).turned!;
  say(Math.abs(Math.abs(tA) - 180) < 1 && Math.abs(tC) < 1 && Math.abs(tS - 90) < 1 && tD > 95 && tD < 175, 'ASK, a walker in depth',
    `going away ${tA.toFixed(0)}, coming ${tC.toFixed(0)}, across ${tS.toFixed(0)}, away and to the right ${tD.toFixed(0)} degrees`);
  const oldPlace = locoRig(fa, {place: pAway}) as {turned?: number; turn?: number};
  say(oldPlace.turned === undefined && typeof oldPlace.turn === 'number', 'ASK, nothing changes without the word', 'a depth walk without `turned: true` gives `turn` as before and no `turned`');
  // any person in a 3D set
  const cam = {pos: [0, 1.5, 5] as [number, number, number], target: [0, 1.5, 0] as [number, number, number], fov: 40};
  const at: [number, number, number] = [0, 0, 0];
  const a = [turnedFor(cam, at, [0, 0, 1]), turnedFor(cam, at, [1, 0, 0]), turnedFor(cam, at, [-1, 0, 0]), Math.abs(turnedFor(cam, at, [0, 0, -1])), turnedFor(cam, at, [1, 0, -1])];
  say(near(a[0], 0, 1e-6) && near(a[1], 90, 1e-6) && near(a[2], -90, 1e-6) && near(a[3], 180, 1e-6) && near(a[4], 135, 1e-6), 'ASK, a person in a 3D set',
    `turnedFor(camera, place, the way the person faces): toward the lens ${a[0].toFixed(0)}, to the picture's right ${a[1].toFixed(0)}, left ${a[2].toFixed(0)}, away ${a[3].toFixed(0)}, away and right ${a[4].toFixed(0)}`);
}

console.log(`\nRESULT: ${fails ? 'FAIL' : 'PASS'} (${checks - fails} of ${checks} checks pass)`);
if (fails) process.exit(1);
