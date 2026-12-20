/* qa_camera.ts — self-test of the camera standard (Ultra T23). Pure maths, no rendering.

   npx tsx tools/qa_camera.ts [--say]

   It proves, with numbers: the one spring settles on time and never overshoots; the one shake stays small, is the same on
   every run and goes calm for holy subjects; exact framing really is exact (and how far the old frameOn is off); the lens
   blur follows the lens; depth planes agree with the 3D camera; the parallax check tells a zoom from a travelling move;
   motion blur only comes on for fast moves; a long take is on time at every stop with no jump in speed; the three reveal
   moves hide the thing at the start and frame it at the end; and the six-shot test's moves pass the "reason" check. */
import {Cam3, V3, dist, fovFromMM, projectPoint} from '../src/engine/camera/Lens';
import {CAM_SPRING, MOVE_BLUR, TakeStop, camShake, camSpring, checkLongTake, checkMoves, checkParallax, checkSpeed, depthOf, doorReveal, focusPull, frameBoth, frameErrorPx, frameExact, lensDof, longTake, moveBlur, panReveal, planeAt, pullBackReveal, revealCheck, springK, springLead, springMove} from '../src/engine/camera/CameraStd';
import {frameAt} from '../src/engine/camera/Lens';
import {SIX_SHOTS, sixCam, sixNotes, SIX_TAKE, SIX_BLOCKS} from '../src/engine/camera/SixShotPlan';

const say = process.argv.includes('--say');
let pass = 0, fail = 0, warn = 0;
const ok = (c: boolean, what: string, detail = '') => { if (c) { pass++; if (say) console.log(`  ok   ${what}${detail ? '  (' + detail + ')' : ''}`); } else { fail++; console.log(`  FAIL ${what}${detail ? '  (' + detail + ')' : ''}`); } };
const note = (what: string) => { warn++; console.log(`  WARN ${what}`); };
const head = (s: string) => say && console.log(`\n${s}`);

/* the old frameOn, copied here so this tool needs no three.js: it moves the aim along the world's up */
const frameOnOld = (h: V3, H: number, faceY: number, yaw: number, elev: number, fov = 34): Cam3 => {
  const d = H / (2 * Math.tan((fov * Math.PI) / 360)), y = (yaw * Math.PI) / 180, e = (elev * Math.PI) / 180;
  const tg: V3 = [h[0], h[1] + ((faceY - 960) / 1920) * H, h[2]];
  return {pos: [tg[0] + d * Math.sin(y) * Math.cos(e), tg[1] + d * Math.sin(e), tg[2] + d * Math.cos(y) * Math.cos(e)], target: tg, fov};
};

/* ---------------- 1. one spring ---------------- */
head('1. one spring');
ok(Math.abs(springK(CAM_SPRING.seconds) - 0.9) < 0.005, 'the spring is 90 % of the way after its own time', springK(CAM_SPRING.seconds).toFixed(3));
ok(springK(springLead()) > 0.965, 'started springLead() early, a move has settled (97 %) on the word', springK(springLead()).toFixed(3));
{ let mono = true, prev = 0; for (let i = 0; i <= 200; i++) { const k = springK(i / 60); if (k < prev - 1e-9 || k > 1) mono = false; prev = k; } ok(mono, 'the spring never overshoots and never goes back'); }
{ const A: Cam3 = {pos: [0, 1.5, 6], target: [0, 1.4, 0], fov: 34}, B: Cam3 = {pos: [1, 1.6, 3], target: [0.2, 1.5, 0], fov: 30};
  ok(dist(springMove(0, 0, A, B).pos, A.pos) < 1e-9 && dist(springMove(3, 0, A, B).pos, B.pos) < 0.002, 'springMove starts at A and ends at B');
  let maxStep = 0; for (let f = 1; f <= 60; f++) maxStep = Math.max(maxStep, dist(springMove(f / 30, 0, A, B).pos, springMove((f - 1) / 30, 0, A, B).pos));
  ok(maxStep < 0.45, 'springMove has no one-frame lurch', `largest step ${maxStep.toFixed(3)} m`);
  // camSpring takes a hard corner out of a keyed path
  const raw = (t: number): Cam3 => (t < 1 ? A : B); let worst = 0;
  for (let f = 1; f <= 90; f++) worst = Math.max(worst, dist(camSpring(f / 30, 0, raw).pos, camSpring((f - 1) / 30, 0, raw).pos));
  ok(worst < 0.5 && dist(raw(1.01).pos, raw(0.99).pos) > 3, 'camSpring turns a 3 m jump cut in a path into a smooth move', `largest step ${worst.toFixed(2)} m`); }

/* ---------------- 2. one shake ---------------- */
head('2. one shake');
{ const cam: Cam3 = {pos: [0, 1.6, 5], target: [0, 1.5, 0], fov: 34}, face: V3 = [0, 1.6, 0];
  const wob = (mood: Parameters<typeof camShake>[2], o = {}) => { let m = 0; for (let f = 0; f < 300; f++) { const q = projectPoint(camShake(cam, f / 30, mood, o), face), q0 = projectPoint(cam, face); m = Math.max(m, Math.hypot(q.x - q0.x, q.y - q0.y)); } return m; };
  const locked = wob('locked'), calm = wob('calm'), hand = wob('handheld'), holy = wob('handheld', {reverent: true}), boat = wob('boat');
  ok(locked < 1e-6, 'locked: the picture does not move at all');
  ok(calm > 0.3 && calm < 14, 'calm: a breath you feel but cannot name', `${calm.toFixed(1)} px at most`);
  ok(hand > calm && hand < 60, 'handheld is livelier than calm and still small', `${hand.toFixed(1)} px`);
  ok(holy <= hand * 0.8, 'a holy subject calms the handheld shake', `${holy.toFixed(1)} px against ${hand.toFixed(1)}`);
  ok(boat > hand, 'a boat rolls more than a hand-held camera', `${boat.toFixed(1)} px`);
  const a = camShake(cam, 2.345, 'handheld'), b = camShake(cam, 2.345, 'handheld');
  ok(dist(a.pos, b.pos) === 0 && a.roll === b.roll, 'the shake is the same on every run (no random numbers)');
  let jit = 0; for (let f = 1; f < 300; f++) { const p = projectPoint(camShake(cam, f / 30, 'handheld'), face), q = projectPoint(camShake(cam, (f - 1) / 30, 'handheld'), face); jit = Math.max(jit, Math.hypot(p.x - q.x, p.y - q.y)); }
  ok(jit < 6, 'handheld never jumps from one frame to the next', `${jit.toFixed(2)} px a frame at most`);
  const hit = camShake(cam, 4.05, 'calm', {hits: [{at: 4, trauma: 0.7}]}), before = camShake(cam, 3.9, 'calm', {hits: [{at: 4, trauma: 0.7}]}), plain = camShake(cam, 3.9, 'calm');
  ok(dist(before.target, plain.target) < 1e-9, 'an impact shake is never early') ; ok(dist(hit.target, camShake(cam, 4.05, 'calm').target) > 0.002, 'an impact shakes the camera right after the hit'); }

/* ---------------- 3. exact framing ---------------- */
head('3. exact framing');
{ const h: V3 = [0.4, 1.62, -1.2]; let worstNew = 0, worstOld = 0, oldAt = '';
  for (const elev of [-30, -15, 0, 12, 25, 40, 60]) for (const yaw of [0, 35, -70, 150]) for (const faceY of [520, 640, 760]) for (const H of [0.7, 1.6, 4]) {
    const e1 = frameErrorPx(frameExact(0, h, H, faceY, yaw, elev), h, faceY), e0 = frameErrorPx(frameOnOld(h, H, faceY, yaw, elev), h, faceY);
    worstNew = Math.max(worstNew, e1); if (e0 > worstOld) { worstOld = e0; oldAt = `elev ${elev}, faceY ${faceY}`; }
  }
  ok(worstNew < 0.01, 'frameExact puts the point where it was asked, at every angle', `worst ${worstNew.toFixed(4)} px over 252 cases`);
  ok(worstOld > 20, 'the old frameOn is measurably off when the camera tilts', `worst ${worstOld.toFixed(0)} px at ${oldAt}`);
  ok(frameErrorPx(frameOnOld(h, 1.6, 640, 30, 0), h, 640) < 0.01, 'the old frameOn is exact for a level camera (so finished videos were not wrong there)');
  const off = frameAt(0, h, 1.6, 640, 20, 10, 34, 360); ok(frameErrorPx(off, h, 640, 360) < 0.01, 'a subject can be put off-centre (rule of thirds) exactly');
  const a: V3 = [-0.6, 1.6, 0], b: V3 = [0.7, 1.55, -0.4];
  for (const yawOff of [0, 25, -30]) { const c = frameBoth(0, a, b, {fill: 0.5, yawOff}); const pa = projectPoint(c, a), pb = projectPoint(c, b);
    ok(pa.x > 120 && pa.x < 960 && pb.x > 120 && pb.x < 960 && Math.abs(Math.abs(pa.x - pb.x) - 540) < 60, `frameBoth keeps two people in view, half a frame apart (turned ${yawOff})`, `x ${pa.x.toFixed(0)} and ${pb.x.toFixed(0)}`); }
  const c1 = frameBoth(0, a, b, {side: 1}), c2 = frameBoth(0, a, b, {side: -1});
  ok((projectPoint(c1, a).x < projectPoint(c1, b).x) !== (projectPoint(c2, a).x < projectPoint(c2, b).x), 'the two sides of the line swap who is on the left (so a pair must keep one side)'); }

/* ---------------- 4. lens blur ---------------- */
head('4. depth of field from the lens');
{ const cam: Cam3 = {pos: [0, 1.6, 4], target: [0, 1.5, 0], fov: fovFromMM(85)}, subj: V3 = [0, 1.6, 0];
  const L = lensDof(cam, {fStop: 2, focusAt: subj});
  ok(Math.abs(L.mm - 85) < 0.5, 'the lens length comes from the camera itself', `${L.mm.toFixed(1)} mm`);
  ok(Math.abs(L.focus - depthOf(cam, subj)) < 1e-9 && L.blurAt(subj) < 0.01, 'the thing in focus is sharp');
  ok(L.blurAt(12) > L.blurAt(6) && L.blurAt(6) > L.blurAt(4.5), 'things get softer the farther they are behind the focus');
  ok(L.blurAt(1.2) > L.blurAt(3), 'things in front of the focus get soft too');
  ok(lensDof(cam, {fStop: 11, focusAt: subj}).blurAt(12) < L.blurAt(12) * 0.3, 'a small opening (f/11) keeps the background far sharper than f/2');
  const wide: Cam3 = {...cam, fov: fovFromMM(24)}; ok(lensDof(wide, {fStop: 2, focusAt: 4}).blurAt(12) < L.blurAt(12) * 0.3, 'a wide lens keeps more in focus than a long lens');
  ok(L.blurAt(400) <= 8, 'the blur is capped (the drawn look never turns to fog)');
  const f0 = focusPull(cam, 0, [[0, 2], [1, 8]]), f1 = focusPull(cam, 1 + 0.5, [[0, 2], [1, 8]]), f2 = focusPull(cam, 3, [[0, 2], [1, 8]]);
  ok(f0 === 2 && Math.abs(f1 - (2 + 6 * 0.9)) < 0.05 && Math.abs(f2 - 8) < 0.02, 'a focus pull starts on its key and settles like the spring'); }

/* ---------------- 5. planes and parallax ---------------- */
head('5. depth planes and parallax');
{ const cam: Cam3 = {pos: [1, 1.7, 6], target: [0, 1.3, 0], fov: 38}, anchor: V3 = [2, 0, -3];
  const p = planeAt(cam, anchor, 100), q = projectPoint(cam, [anchor[0], anchor[1] + 1, anchor[2]]);
  ok(Math.abs(p.y - p.scale * 100 - q.y) < 12, 'a metre on a plane is a metre in the 3D picture', `${(p.scale * 100).toFixed(0)} px against ${(p.y - q.y).toFixed(0)} px`);
  ok(planeAt(cam, [0, 0, 2], 100).scale > planeAt(cam, [0, 0, -8], 100).scale, 'a nearer plane is drawn bigger');
  ok(!planeAt(cam, [0, 0, 9], 100).visible, 'a plane behind the camera is not drawn');
  const near: V3 = [0.8, 1, 3], far: V3 = [-2, 1, -14];
  const zoom = (t: number): Cam3 => ({...cam, fov: 38 - 8 * t}), truck = (t: number): Cam3 => ({pos: [1 - 2 * t, 1.7, 6], target: [0 - 2 * t, 1.3, 0], fov: 38}), still = (): Cam3 => cam;
  const z = checkParallax(zoom, 0, 1, near, far), tr = checkParallax(truck, 0, 1, near, far), st = checkParallax(still, 0, 1, near, far);
  ok(z.verdict === 'flat', 'a zoom alone is called flat (near and far grow together)', z.note);
  const dolly = (t: number): Cam3 => ({pos: [1, 1.7, 6 - 3 * t], target: [0, 1.3, 0], fov: 38}), pan = (t: number): Cam3 => ({...cam, target: [3 * t, 1.3, 0]});
  ok(checkParallax(dolly, 0, 1, near, far).verdict === 'depth', 'a dolly toward the subject is called depth (the near thing grows faster)', checkParallax(dolly, 0, 1, near, far).note);
  ok(checkParallax(pan, 0, 1, near, far).verdict === 'flat', 'a pan alone is called flat');
  ok(tr.verdict === 'depth' && tr.ratio > 2, 'a move that travels is called depth', tr.note);
  ok(st.verdict === 'still', 'a camera that does not move is called still'); }

/* ---------------- 6. motion blur ---------------- */
head('6. motion blur on fast moves');
{ const ref: V3 = [0, 1.5, 0];
  const slow = (t: number): Cam3 => ({pos: [0.3 * t, 1.6, 5], target: [0.3 * t, 1.5, 0], fov: 34});
  const whip = (t: number): Cam3 => ({pos: [0, 1.6, 5], target: [Math.sin(t * 6) * 6, 1.5, 0], fov: 34});
  const s = moveBlur(slow, 1, ref), w = moveBlur(whip, 0.5, ref);
  ok(!s.on && s.x === 0, 'an ordinary move gets no blur at all', `${s.speed.toFixed(1)} px a frame`);
  ok(w.on && w.x > 6 && w.x <= MOVE_BLUR.maxPx, 'a whip gets a streak along its direction', `${w.speed.toFixed(0)} px a frame -> ${w.x.toFixed(1)} px`);
  ok(w.x > w.y * 4, 'the streak follows the direction of the move (sideways here)');
  let pop = 0, prev = 0; for (let i = 0; i <= 200; i++) { const sp = i; const cam = (t: number): Cam3 => ({pos: [0, 1.6, 5], target: [t * sp * 0.02, 1.5, 0], fov: 34}); const b = moveBlur(cam, 0, ref).x; pop = Math.max(pop, Math.abs(b - prev)); prev = b; }
  ok(pop < 1.2, 'the blur fades in as speed rises (it never pops on)', `largest step ${pop.toFixed(2)} px`); }

/* ---------------- 7. long takes ---------------- */
head('7. long takes');
{ const stops: TakeStop[] = [
    {pos: [0, 1.6, 9], look: [0, 1.4, 4], at: 0, hold: 0.4, fov: 40, shows: 'the gate'},
    {pos: [1.2, 1.6, 5], look: [2, 1.2, 1], at: 3, shows: 'the stall'},
    {pos: [0.4, 1.7, 1.5], look: [-1.5, 1.3, -2], at: 6, hold: 0.6, shows: 'the well'},
    {pos: [-0.8, 2.4, -1], look: [-1.5, 1.5, -5], at: 9.5, shows: 'the man'}];
  let onTime = true; for (const s of stops) if (dist(longTake(s.at, stops).pos, s.pos) > 1e-6) onTime = false;
  ok(onTime, 'the camera is at every stop exactly on that stop\'s second');
  ok(dist(longTake(6.3, stops).pos, stops[2].pos) < 1e-9, 'it rests at a stop that has a hold');
  const r = checkLongTake(stops);
  ok(r.issues.filter((i) => i.level === 'FAIL').length === 0, 'a sensible long take passes', `${r.stats.length.toFixed(1)} m in ${r.stats.dur.toFixed(1)} s, top speed ${r.stats.maxSpeed.toFixed(2)} m/s, turn ${r.stats.maxTurn.toFixed(0)} deg/s`);
  let jump = 0, pv = 0; for (let f = 1; f <= 285; f++) { const v = dist(longTake(f / 30, stops).pos, longTake((f - 1) / 30, stops).pos) * 30; jump = Math.max(jump, Math.abs(v - pv)); pv = v; }
  ok(jump < 0.25, 'speed never jumps from one frame to the next (no lurch at a stop it glides through)', `largest change ${jump.toFixed(3)} m/s in a frame`);
  const rush = stops.map((s, i) => ({...s, at: s.at * 0.2, hold: 0})); ok(checkLongTake(rush).issues.some((i) => i.level === 'FAIL'), 'the same path in a fifth of the time is refused (too fast)');
  ok(checkLongTake(stops, {blocks: [{at: [1.2, 1.6, 5], r: 0.5, name: 'a pillar'}]}).issues.some((i) => /pillar/.test(i.what)), 'a take that passes through something solid is refused');
  ok(checkLongTake([{...stops[0]}, {...stops[1], at: 0.2}]).issues.some((i) => i.level === 'FAIL'), 'a stop that arrives before the last one was left is refused'); }

/* ---------------- 8. reveals ---------------- */
head('8. reveals');
{ const subject: V3 = [0, 1.5, -2.35], door: V3 = [2.4, 1.5, 2.45];
  const dr = (t: number) => doorReveal(t, {t0: 0, t1: 3, door, subject, back: 2.6, past: 1.0});
  const inside = (c: Cam3) => { const d = [subject[0] - door[0], subject[2] - door[2]], v = [c.pos[0] - door[0], c.pos[2] - door[2]]; return d[0] * v[0] + d[1] * v[1] > 0; };
  ok(!inside(dr(0)) && inside(dr(3)), 'the doorway move starts outside and ends inside');
  ok(dist(dr(1.5).target, subject) < 1e-9, 'it looks at what it will find the whole way');
  const pan = (t: number) => panReveal(t, {t0: 0, t1: 2, pos: [0, 1.6, 6], from: [-5, 1.5, 0], to: [3, 1.5, -1]});
  const rc = revealCheck(pan, 0, 2, [3, 1.5, -1]);
  ok(rc.ok, 'a pan that finds something: not seen at the start, framed at the end', rc.note);
  ok(!revealCheck(pan, 0, 2, [-5, 1.5, 0]).ok, 'the thing the pan starts on is not counted as revealed');
  let maxTurn = 0; for (let f = 1; f <= 60; f++) { const a = pan(f / 30), b = pan((f - 1) / 30); const da = [a.target[0] - a.pos[0], a.target[2] - a.pos[2]], db = [b.target[0] - b.pos[0], b.target[2] - b.pos[2]]; const cs = (da[0] * db[0] + da[1] * db[1]) / (Math.hypot(da[0], da[1]) * Math.hypot(db[0], db[1])); maxTurn = Math.max(maxTurn, Math.acos(Math.max(-1, Math.min(1, cs))) * 30 * 180 / Math.PI); }
  ok(maxTurn < 140, 'the pan turns smoothly', `${maxTurn.toFixed(0)} degrees a second at its fastest`);
  const detail: Cam3 = {pos: [0.3, 0.9, 0.9], target: [0.3, 0.75, 0], fov: 22}, wideC: Cam3 = {pos: [0, 2.2, 7], target: [0, 1.2, 0], fov: 40};
  const pb = (t: number) => pullBackReveal(t, {t0: 0, t1: 3, detail, wide: wideC});
  ok(revealCheck(pb, 0, 3, [-1.0, 1.5, -1]).ok, 'a pull-back reveals what was outside the close view'); }

/* ---------------- 9. the six-shot test ---------------- */
head('9. the six-shot test (comp SixShotTest)');
{ const notes = sixNotes(), m = checkMoves(notes);
  ok(SIX_SHOTS.length === 6, 'six shots');
  ok(m.kinds === 6, 'six different moves', notes.map((n) => n.move).join(', '));
  ok(m.issues.length === 0, 'every move has a reason, none repeats, no three fast moves in a row', m.issues.map((i) => i.what).join(' | '));
  ok(checkMoves([{id: 'x', move: 'pushIn', why: '', t0: 0, t1: 1}]).issues.some((i) => i.level === 'FAIL'), 'a move without a reason is refused');
  { const A: Cam3 = {pos: [0, 1.5, 6], target: [0, 1.5, 0], fov: 30}, B: Cam3 = {pos: [0, 1.5, 3.9], target: [0, 1.5, 0], fov: 30};
    const fast = checkSpeed((t) => springMove(t, 0, A, B, 0.55), 0, 2, 'holy'), slow = checkSpeed((t) => springMove(t, 0, A, B, 1.8), 0, 4, 'holy');
    ok(!fast.ok, 'a 2 m push in half a second on a holy figure is refused as a punch-in', fast.note); ok(slow.ok, 'the same push over 1.8 s is allowed', slow.note); }
  ok(checkMoves([{id: 'a', move: 'whip', why: 'a reason that is long enough', t0: 0, t1: 1, fast: true}, {id: 'b', move: 'crash', why: 'a reason that is long enough', t0: 1, t1: 2, fast: true}, {id: 'c', move: 'snap', why: 'a reason that is long enough', t0: 2, t1: 3, fast: true}]).issues.some((i) => i.level === 'FAIL'), 'a third fast move in a row is refused');
  // every shot: the camera never jumps inside the shot, the subject stays in frame, and the camera really moves
  for (const s of SIX_SHOTS) {
    let worst = 0, out = 0; const n = Math.round((s.t1 - s.t0) * 30);
    for (let f = 1; f < n; f++) { const a = sixCam(s.t0 + f / 30).cam, b = sixCam(s.t0 + (f - 1) / 30).cam; worst = Math.max(worst, dist(a.pos, b.pos)); }
    const from = s.settle !== undefined ? Math.round((s.settle - s.t0) * 30) : Math.round(n * 0.75);
    for (let f = from; f < n; f++) { const tt = s.t0 + f / 30, q = projectPoint(sixCam(tt).cam, s.subject(tt)); if (q.depth <= 0 || q.x < 60 || q.x > 1020 || q.y < 250 || q.y > 1250) out++; }
    ok(worst < 0.2, `${s.id}: no jump inside the shot`, `largest step ${worst.toFixed(3)} m`);
    if (s.move !== 'swishPan') { const sp = checkSpeed(s.raw, s.t0 + 0.02, s.t1 - 0.02, s.move === 'springIn' ? 'holy' : s.move === 'longTake' || s.move === 'lead' ? 'foot' : 'crane'); ok(sp.ok, `${s.id}: the camera travels no faster than its carrier can`, sp.note); }
    ok(out === 0, `${s.id}: its subject is in the safe part of the frame when the move has settled`, `${out} frames outside`);
    const A = sixCam(s.t0 + 0.02).cam, B = sixCam(s.t1 - 0.02).cam; ok(dist(A.pos, B.pos) > 0.05 || dist(A.target, B.target) > 0.05 || Math.abs(A.fov - B.fov) > 0.3, `${s.id}: the camera is never fully still`);
    if (s.depth) { const p = checkParallax((t) => sixCam(t).cam, s.t0 + 0.02, s.t1 - 0.02, s.depth.near, s.depth.far); ok(p.verdict === s.depth.want, `${s.id}: reads as "${s.depth.want}"`, p.note); }
    if (s.reveal) { const r = revealCheck((t) => sixCam(t).cam, s.t0 + 0.02, s.t1 - 0.02, s.reveal.thing, {hiddenBy: s.reveal.hiddenBy}); ok(r.ok, `${s.id}: a true reveal`, r.note); }
  }
  const lt = checkLongTake(SIX_TAKE, {blocks: SIX_BLOCKS, minDur: 5}); ok(!lt.issues.some((i) => i.level === 'FAIL'), 'the long take in shot 2 passes its walk-through', `${lt.stats.length.toFixed(1)} m, top speed ${lt.stats.maxSpeed.toFixed(2)} m/s, ${lt.issues.map((i) => i.what).join(' | ') || 'no notes'}`);
  if (lt.issues.some((i) => i.level === 'WARN')) note(`long take: ${lt.issues.filter((i) => i.level === 'WARN').map((i) => i.what).join(' | ')}`);
  for (let i = 1; i < SIX_SHOTS.length; i++) { const a = sixCam(SIX_SHOTS[i].t0 - 0.02).cam, b = sixCam(SIX_SHOTS[i].t0 + 0.02).cam; ok(dist(a.pos, b.pos) > 0.5 || Math.abs(a.fov - b.fov) > 4, `cut ${i}: a real change of view, not a small jump`); } }

console.log(`\nqa_camera: ${fail ? 'FAIL' : 'PASS'}  ${pass} checks passed, ${fail} failed, ${warn} warnings`);
process.exit(fail ? 1 : 0);
