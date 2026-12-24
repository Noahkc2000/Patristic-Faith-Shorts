// LOCOMOTION SELF-TEST (Ultra T13, 2026-12-19):  npx tsx tools/qa_locomotion.ts
// Pure maths, no rendering: every kind of journey the planner can make is checked for sliding feet, feet off the ground,
// broken rhythm, pops, and for the real-life facts it is meant to show (research file 13_LOCOMOTION_RESEARCH.md).
import {planRoute, routeAt, locoRig, measureRouteSkate, auditRoute, stairs, slope, roughGround, followRoute, crowdFlow, withLoad, MOOD_GAITS, gaitOf, placeLine2,
  type Route, type RouteLeg, type Ground} from '../src/engine/motion/Locomotion';
import {measureSkate} from '../src/engine/secondary/FootLock';
import {auditWalk, GAIT_STYLES} from '../src/engine/motion/Gait';
import {bodyAt, type Plan} from '../src/engine/MotionLibrary';
import {floorPlan, REAL_TIMES} from '../src/engine/motion/Transitions';

let pass = 0, fail = 0;
const ok = (name: string, cond: boolean, detail = '') => { if (cond) pass++; else fail++; console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${detail ? '  (' + detail + ')' : ''}`); };
const FPS = 30;
const walkSpeed = (r: Route, i = 0) => r.runs[i].gait.speed;
const mid = (r: Route, i = 0) => (r.runs[i].t0 + r.runs[i].tEnd) / 2;

/* ---- the journeys ---- */
const st5 = stairs({x0: 600, n: 5}), sd5 = stairs({x0: 600, n: 5, down: true, baseH: 330});
const J: Record<string, {legs: RouteLeg[]; ground?: Ground; x0?: number}> = {
  flat: {legs: [{to: 1600}]},
  realStep: {legs: [{to: 1800, maxStep: 186}]},
  thereAndBack: {legs: [{to: 900, pause: 0.4}, {to: 0}]},
  backAway: {legs: [{to: 700, pause: 0.5}, {to: 350, backward: true}]},
  stairsUp: {legs: [{to: st5.x1 + 500}], ground: st5},
  stairsDown: {legs: [{to: 1900}], ground: sd5},
  slopeUpDown: {legs: [{to: 1800, pause: 0.3}, {to: 0}], ground: slope({x0: 400, x1: 1400, deg: 12})},
  rough: {legs: [{to: 1800}], ground: roughGround({seed: 3})},
  headLoad: {legs: [{to: 1600, load: {kind: 'head', mass: 0.25}}]},
  beam: {legs: [{to: 1600, style: 'burdened', load: {kind: 'beam', mass: 0.5}}]},
  bucket: {legs: [{to: 1600, load: {kind: 'oneHand', mass: 0.2, side: 'r'}}]},
  run: {legs: [{to: 2400, style: 'run', maxStep: 330}]},
  ...Object.fromEntries(Object.keys(MOOD_GAITS).map((m) => [`mood:${m}`, {legs: [{to: 1500, style: m as keyof typeof MOOD_GAITS}]}])),
};
const R: Record<string, Route> = {};
for (const [k, j] of Object.entries(J)) R[k] = planRoute({t0: 0.2, x0: j.x0 ?? 0, legs: j.legs, ground: j.ground, seed: 2});

/* 1. no sliding feet, two ways: in the planner's own world, and as the rig will draw them (FootLock.measureSkate) */
let worstWorld = 0, worstName = '';
for (const [k, r] of Object.entries(R)) { const s = measureRouteSkate(r, {fps: FPS}); if (s.worst > worstWorld) { worstWorld = s.worst; worstName = k; } }
ok('planted feet never move in the world (all journeys)', worstWorld < 1e-6, `worst ${worstWorld.toExponential(1)} units in "${worstName}", ${Object.keys(R).length} journeys`);
let worstScr = 0, worstScrName = '';
for (const [k, r] of Object.entries(R)) {
  for (const yaw of [90, 68, 40]) {
    for (const run of r.runs) {
      const rig = (t: number) => locoRig(routeAt(r, t, {sideYaw: yaw}), {scale: 1, groundY: 0});
      const res = measureSkate({t0: run.t0, t1: run.tEnd, fps: FPS, rootX: (t) => rig(t).x, scale: 1, dir: 1,
        stride: (t) => { const g = rig(t).life.feet; return {footL: {fwd: g.travel * g.l.fwd, planted: !!g.l.planted}, footR: {fwd: g.travel * g.r.fwd, planted: !!g.r.planted}}; }});
      if (res.worstPxPerFrame > worstScr) { worstScr = res.worstPxPerFrame; worstScrName = `${k} yaw ${yaw}`; }
    }
  }
}
ok('measureSkate on the drawn feet: zero slide in side AND three-quarter views', worstScr < 0.01, `worst ${worstScr.toFixed(4)} px/frame at full size in "${worstScrName}"`);

/* 2. planted feet stand ON the ground (stairs, slopes, bumps) */
let worstGap = 0;
for (const [k, r] of Object.entries(R)) {
  for (let t = r.t0; t < r.tEnd; t += 1 / FPS) {
    const f = routeAt(r, t);
    for (const ft of [f.l, f.r]) if (ft.planted) worstGap = Math.max(worstGap, Math.abs(ft.groundH - r.ground.h(ft.world)), Math.abs(f.h + ft.lift - ft.groundH));
  }
  void k;
}
ok('every planted foot is exactly on the ground under it', worstGap < 0.6, `worst gap ${worstGap.toFixed(3)} units`);

/* 3. no pops: the body never jumps, speed starts and ends at rest */
let worstJump = 0, jn = '';
for (const [k, r] of Object.entries(R)) {
  let prev = routeAt(r, r.t0);
  const vmax = Math.max(...r.runs.map((q) => q.gait.speed)) * 1.5;
  for (let t = r.t0 + 1 / FPS; t < r.tEnd + 0.3; t += 1 / FPS) {
    const f = routeAt(r, t), d = Math.abs(f.x - prev.x) - vmax / FPS;
    if (d > worstJump) { worstJump = d; jn = k; }
    prev = f;
  }
}
ok('the body never jumps between two frames', worstJump <= 0, worstJump > 0 ? `${worstJump.toFixed(1)} units over the limit in "${jn}"` : '');
ok('a walk starts and ends at rest', routeAt(R.flat, R.flat.t0 + 0.02).v < 5 && routeAt(R.flat, R.flat.tEnd).v < 5);
{
  const r = R.flat, f1 = routeAt(r, r.t0 + 0.15), f2 = routeAt(r, r.t0 + 0.3);
  ok('starting: the weight shifts before the first foot leaves the ground', f1.phase === 'shift' && f1.l.planted && f1.r.planted && Math.abs(f2.hipSway) > 3, `sway ${f2.hipSway.toFixed(1)} units after 0.3 s`);
  const st = r.runs[0].steps;
  ok('the first step is shorter than a steady one, and so is the last', st[0].L < st[3].L * 0.85 && st[st.length - 1].L < st[3].L * 0.95, `first ${Math.round(st[0].L)}, steady ${Math.round(st[3].L)}, last ${Math.round(st[st.length - 1].L)}`);
  let alt = true; const pr = r.runs[0].prints.slice(2);
  for (let i = 1; i < pr.length - 1; i++) if (pr[i].foot === pr[i - 1].foot) alt = false;
  ok('left and right feet take turns', alt);
}

/* 4. real numbers */
{
  const g = R.flat.runs[0].gait, cad = g.sps * 60;
  ok('normal walk: about 110 steps a minute (16 frames a step)', cad > 100 && cad < 120, `${cad.toFixed(0)} a minute`);
  const real = R.realStep.runs[0].gait;
  ok('the real step option is 0.75-0.85 of the leg', real.stepLen / 236 > 0.74 && real.stepLen / 236 < 0.86, `${(real.stepLen / 236).toFixed(2)}`);
  ok('auditWalk passes the normal walk and the real-step walk', auditWalk(g.speed, g.sps, {robed: true}).warnings.length === 0 && auditWalk(real.speed, real.sps).warnings.length === 0);
  ok('auditRoute: no warnings on any test journey', Object.values(R).every((r) => auditRoute(r).warnings.length === 0), Object.entries(R).filter(([, r]) => auditRoute(r).warnings.length).map(([k, r]) => `${k}: ${auditRoute(r).warnings[0]}`).join('; '));
  const silly = planRoute({t0: 0, x0: 0, legs: [{to: 1500, style: {...GAIT_STYLES.normal, cadence: 200}}]});
  ok('auditRoute catches a pitter-patter walk', auditRoute(silly).warnings.some((w) => w.includes('PITTER')));
}
/* 5. moods read from speed, head and arms */
{
  const v = (m: string) => walkSpeed(R[`mood:${m}`]);
  ok('speed order: sad < humble < normal < joyful and angry < hurried', v('sad') < v('humble') && v('humble') < walkSpeed(R.flat) && walkSpeed(R.flat) <= v('joyful') && walkSpeed(R.flat) <= v('angry') && v('angry') <= v('hurried'),
    ['sad', 'humble', 'joyful', 'angry', 'hurried'].map((m) => `${m} ${Math.round(v(m))}`).join(', ') + `, normal ${Math.round(walkSpeed(R.flat))}`);
  const fr = (m: string) => routeAt(R[`mood:${m}`], mid(R[`mood:${m}`]));
  ok('sad: head down, arms nearly still, more side rock; proud and joyful: head up', fr('sad').headPitch > 0.3 && fr('proud').headPitch < 0 && fr('joyful').headPitch < 0 && MOOD_GAITS.sad.arm < 0.4 && MOOD_GAITS.sad.sway! > 1.4);
  // A PROCESSION (a burial, mourners behind a bier) walks the plain style `procession`. Measured here so that nobody adds a
  // slower one again: a mood `solemn` (66 steps a minute) was tried on 2026-12-24 and taken out, because in the picture the walk
  // audit called it SLOW-MO and GLIDE. The audit must stay clean for `procession`, and the arms must not swing.
  { const pr = planRoute({t0: 0, x0: 0, legs: [{to: 3000, style: 'procession'}]}), st = pr.runs[0].steps.slice(2, -2);
    const L = st.reduce((s, x) => s + x.L, 0) / st.length, sps = st.reduce((s, x) => s + x.sps, 0) / st.length, a = auditWalk(L * sps, sps, {legU: pr.legU, robed: true});
    const arms = Array.from({length: 60}, (_, i) => routeAt(pr, pr.t0 + ((pr.tEnd - pr.t0) * (i + 0.5)) / 60)).map((f) => Math.max(Math.abs(f.armL), Math.abs(f.armR)));
    const pf = routeAt(pr, mid(pr));
    ok('a procession: about half a metre a second on this figure, upright, the arms still, and the walk audit is clean (no SLOW-MO, no GLIDE)',
      a.warnings.length === 0 && L * sps / 400 > 0.45 && L * sps / 400 < 0.6 && L * sps < v('sad') * 1.05 && Math.max(...arms) < 1 && pf.headPitch < 0.2 && Math.abs(pf.lean) < 2 && measureRouteSkate(pr).worst === 0,
      `a step every ${(30 / sps).toFixed(1)} frames, ${(L * sps / 400).toFixed(2)} m a second, step ${(L / pr.legU).toFixed(2)} x leg; largest arm swing ${Math.max(...arms).toFixed(1)} units (a calm walk: ${(43 * GAIT_STYLES.normal.arm).toFixed(0)})${a.warnings.length ? '; ' + a.warnings.join('; ') : ''}`);
    ok('no walking mood is slower than the audit allows (a slower one reads as slow motion)', Object.keys(MOOD_GAITS).every((m) => MOOD_GAITS[m as keyof typeof MOOD_GAITS].cadence >= 78) && !('solemn' in MOOD_GAITS),
      `the slowest mood: ${Object.entries(MOOD_GAITS).sort((x, y) => x[1].cadence - y[1].cadence)[0][0]}, ${Math.min(...Object.values(MOOD_GAITS).map((g) => g.cadence))} steps a minute`); }
  ok('fearful: quick short steps, arms held in', MOOD_GAITS.fearful.cadence > 120 && MOOD_GAITS.fearful.arm < 0.3 && R['mood:fearful'].runs[0].gait.stepLen < R.flat.runs[0].gait.stepLen);
  const holy = planRoute({t0: 0, x0: 0, legs: [{to: 1200, style: 'sad', holy: true}]}), hf = routeAt(holy, mid(holy));
  ok('reverence guard: a holy figure in a sad walk stays upright (only pace and arms change)', Math.abs(hf.lean) <= 3.1 && hf.headPitch <= 0.11 && walkSpeed(holy) < walkSpeed(R.flat));
  ok('a child takes quicker steps than an adult, an old person shorter ones', gaitOf('child4').cadence > 140 && R['mood:aged'].runs[0].gait.stepLen <= R.flat.runs[0].gait.stepLen && MOOD_GAITS.aged.duty > GAIT_STYLES.normal.duty);
}
/* 6. turning and backing away */
{
  const r = R.thereAndBack, tn = r.turns[0];
  ok('a turn round on the spot takes 1.7 s or more and happens standing still', !!tn && tn.t1 - tn.t0 >= 1.69 && Math.abs(routeAt(r, tn.t0 + 0.5).v) < 1e-6);
  const m = routeAt(r, (tn.t0 + tn.t1) / 2 - 0.15, {sideYaw: 68});
  const lead = Math.abs(m.headYaw - m.yaw);
  ok('in a turn the head goes first, the body follows 10-45 degrees behind', lead >= 10 && lead <= 45, `head leads by ${lead.toFixed(0)} degrees`);
  let steps = 0, wl = true, wr = true;
  for (let t = tn.t0; t < tn.t1; t += 1 / 120) { const f = routeAt(r, t); if (!f.l.planted && wl) steps++; if (!f.r.planted && wr) steps++; wl = f.l.planted; wr = f.r.planted; }
  ok('a turn on the spot is three or four small steps, not a spin', steps >= 3 && steps <= 4, `${steps} steps`);
  const b = R.backAway, back = b.runs[1], bf = routeAt(b, (back.t0 + back.tEnd) / 2);
  ok('backing away: the figure keeps facing where it came from', back.backward && bf.facing === 1 && bf.dir === -1 && b.turns.length === 0);
  ok('backing away is slower with shorter steps (about 70 % of the speed)', back.gait.speed < b.runs[0].gait.speed * 0.8 && back.gait.stepLen < b.runs[0].gait.stepLen, `${Math.round((back.gait.speed / b.runs[0].gait.speed) * 100)} %`);
}
/* 7. stairs, slopes, rough ground */
{
  const r = R.stairsUp, run = r.runs[0];
  const onTreads = (st5.pins ?? []).every((p) => run.prints.some((q) => Math.abs(run.x0 + q.x - p) < 0.5));
  ok('stairs: one footprint in the middle of every tread', onTreads);
  const fUp = routeAt(r, run.tau[6]), flat = routeAt(R.flat, mid(R.flat));
  ok('stairs up: the body leans in more than on the flat; stairs down: eyes down', fUp.kind === 'stairsUp' && fUp.lean > flat.lean + 4 && routeAt(R.stairsDown, R.stairsDown.runs[0].tau[6]).headPitch > 0.2, `lean ${fUp.lean.toFixed(1)} vs ${flat.lean.toFixed(1)}`);
  ok('the body ends at the top of the stairs', Math.abs(routeAt(r, r.tEnd).h - st5.topH) < 0.5 && Math.abs(routeAt(R.stairsDown, R.stairsDown.tEnd).h) < 0.5);
  const sl = R.slopeUpDown, up = sl.runs[0], dn = sl.runs[1];
  const stepOn = (q: typeof up, kind: string) => { const s = q.steps.filter((x) => x.feel.kind === kind); return s.reduce((a, x) => a + x.L, 0) / Math.max(1, s.length); };
  ok('uphill and downhill steps are shorter than on the flat; lean into the hill going up', stepOn(up, 'uphill') < stepOn(up, 'flat') && stepOn(dn, 'downhill') < stepOn(dn, 'flat') && up.steps.some((x) => x.feel.kind === 'uphill' && x.lean > 6));
  const rs = R.rough.runs[0].steps.filter((x) => x.feel.kind === 'rough').map((x) => x.L);
  const mean = rs.reduce((a, x) => a + x, 0) / rs.length, sd = Math.sqrt(rs.reduce((a, x) => a + (x - mean) ** 2, 0) / rs.length);
  ok('rough ground: step lengths vary, feet lift higher, eyes down', sd / mean > 0.06 && R.rough.runs[0].steps[4].liftH > R.flat.runs[0].steps[4].liftH * 1.4 && R.rough.runs[0].steps[4].headDown > 0.2, `step spread ${(100 * sd / mean).toFixed(0)} %`);
}
/* 8. loads */
{
  const bobOf = (r: Route) => { let a = 1e9, b = -1e9; for (let t = mid(r) - 1; t < mid(r) + 1; t += 1 / 60) { const f = routeAt(r, t); a = Math.min(a, f.hipBob); b = Math.max(b, f.hipBob); } return b - a; };
  ok('a head load: the body glides (less bob), stays upright and goes slower', bobOf(R.headLoad) < bobOf(R.flat) * 0.6 && Math.abs(routeAt(R.headLoad, mid(R.headLoad)).lean) < 1 && walkSpeed(R.headLoad) < walkSpeed(R.flat) * 0.85, `${Math.round(100 * walkSpeed(R.headLoad) / walkSpeed(R.flat))} % of normal speed`);
  const bm = routeAt(R.beam, mid(R.beam));
  ok('a beam on the shoulder: bent forward, leaning away from it, much slower', bm.lean > 8 && Math.abs(bm.sideLean) > 1 && walkSpeed(R.beam) < walkSpeed(R.flat) * 0.7);
  const bk = withLoad('normal', {kind: 'oneHand', mass: 0.2, side: 'r'});
  ok('a bucket: the loaded arm is still, the free arm swings wider, the body leans away', bk.armR < 0.2 && bk.armL > 1.1 && bk.sideLean < 0);
  ok('arms in front carry no swing and the body leans back', withLoad('normal', {kind: 'front', mass: 0.25}).arm === 0 && withLoad('normal', {kind: 'front', mass: 0.25}).lean < GAIT_STYLES.normal.lean);
}
/* 9. walking together and crowds */
{
  const spec = {t0: 0.3, x0: 300, legs: [{to: 2600, style: 'stroll' as const, maxStep: 172}]};
  const lead = planRoute(spec), kid = followRoute(spec, {gap: 150, lag: 0.12, style: 'child8', legU: 150});
  let lo = 1e9, hi = -1e9;
  for (let t = lead.t0 + 2; t < lead.tEnd - 1.5; t += 0.1) { const d = routeAt(lead, t).x - routeAt(kid, t).x; lo = Math.min(lo, d); hi = Math.max(hi, d); }
  ok('a child led by the hand keeps up: the gap stays within one step', lo > 90 && hi < 260, `gap ${Math.round(lo)}-${Math.round(hi)} units`);
  const ratio = kid.runs[0].steps.length / lead.runs[0].steps.length;
  ok('the child takes about three steps to the adult\'s two', ratio > 1.3 && ratio < 1.9, `${ratio.toFixed(2)} x as many steps`);
  ok('the follower sets off after the leader', kid.runs[0].t0 > lead.runs[0].t0);
  const flow = crowdFlow({n: 14, x0: -300, x1: 2600, seed: 7, lanes: 3, twoWay: true, density: 0.4, prefill: 0.8});
  let closest = 1e9;
  for (let t = 0; t <= 14; t += 0.1) for (let i = 0; i < flow.length; i++) for (let j = i + 1; j < flow.length; j++) {
    if (flow[i].lane !== flow[j].lane) continue;
    closest = Math.min(closest, Math.abs(routeAt(flow[i].route, t).x - routeAt(flow[j].route, t).x));
  }
  ok('a street: nobody in the same lane comes closer than 0.5 m to the next person', closest > 200, `closest ${Math.round(closest)} units`);
  const sp = flow.map((w) => w.speed), mn = Math.min(...sp), mx = Math.max(...sp);
  ok('a street: people walk at different paces', mx / mn > 1.15, `${mn.toFixed(2)} to ${mx.toFixed(2)} of the free pace`);
  const again = crowdFlow({n: 14, x0: -300, x1: 2600, seed: 7, lanes: 3, twoWay: true, density: 0.4, prefill: 0.8});
  ok('the same seed gives the same street on every render', flow.every((w, i) => Math.abs(routeAt(w.route, 4.2).x - routeAt(again[i].route, 4.2).x) < 1e-9));
  ok('a denser street is slower', crowdFlow({n: 6, x0: 0, x1: 2000, seed: 3, density: 0.8})[0].speed < crowdFlow({n: 6, x0: 0, x1: 2000, seed: 3, density: 0.1})[0].speed);
}
/* 10. down to the ground and up again; the donkey */
{
  // limits per frame: 14 degrees of lean, 16 units of knee drop, 12 degrees of hinge; height 45 units = a body in free fall
  // from the donkey's back (0.7 m) lands at 3.7 m/s = 49 units a frame, so a slide down must stay under that
  const noPop = (plan: Plan, a: number, b: number, elder = false) => { let w = 0; let p = bodyAt(a, plan, {elder}); for (let t = a + 1 / FPS; t <= b; t += 1 / FPS) { const s = bodyAt(t, plan, {elder}); w = Math.max(w, Math.abs(s.lean - p.lean) / 14, Math.abs(s.drop - p.drop) / 16, Math.abs(s.dy - p.dy) / 45, Math.abs(s.hinge - p.hinge) / 12); p = s; } return w; };
  const lie = floorPlan('lieDown', 0.5, 7, {sleep: true});
  const down = bodyAt(6.5, lie), up = bodyAt(13, lie);
  ok('lie down: ends flat on the ground with the legs out and the eyes closed', Math.abs(down.lean + 90) < 0.5 && down.drop < 1 && down.legs === 'stand' && down.eyesClosed > 0.95 && Math.abs(down.hinge) < 1);
  ok('get up: ends standing upright with open eyes', Math.abs(up.lean) < 0.5 && up.drop < 1 && up.legs === 'stand' && up.eyesClosed < 0.05 && Math.abs(up.dy) < 0.5);
  ok('lie down and get up have no pops (adult and old)', noPop(lie, 0, 13) <= 1 && noPop(floorPlan('lieDown', 0.5, 8, {age: 'old'}), 0, 16, true) <= 1, `worst ${noPop(lie, 0, 13).toFixed(2)} of the limit`);
  ok('real times: getting up from lying takes a child ~2 s, an adult ~4 s, an old person ~6 s', REAL_TIMES.lieDown.child[1] <= 2.4 && Math.abs(REAL_TIMES.lieDown.adult[1] - 4.2) < 0.5 && REAL_TIMES.lieDown.old[1] >= 6);
  ok('real times: standing up from a seat takes 1.5-2 s, an old person about 2.6 s', REAL_TIMES.sitDown.adult[1] >= 1.5 && REAL_TIMES.sitDown.adult[1] <= 2 && Math.abs(REAL_TIMES.sitDown.old[1] - 2.6) < 0.2);
  const sit = floorPlan('sitDown', 0.5, 4), kn = floorPlan('kneelDown', 0.5, 4);
  ok('sit and kneel: down, then fully up again, no pops', bodyAt(3.5, sit).legs === 'sit' && bodyAt(8, sit).drop < 1 && bodyAt(3.5, kn).legs === 'kneel' && bodyAt(8, kn).drop < 1 && noPop(sit, 0, 8) <= 1 && noPop(kn, 0, 8) <= 1);
  const ride: Plan = [{at: 1, do: 'mount', amount: 278}, {at: 6, do: 'dismount', amount: 278}];
  const on = bodyAt(5, ride), off = bodyAt(9, ride);
  ok('mount: ends seated at the height of the donkey\'s back; dismount: ends standing on the ground', on.legs === 'sit' && Math.abs(on.dy + 278) < 2 && off.legs === 'stand' && Math.abs(off.dy) < 0.5 && off.drop < 1, `seated dy ${on.dy.toFixed(0)}`);
  ok('mount and dismount have no pops', noPop(ride, 0, 9) <= 1, `worst ${noPop(ride, 0, 9).toFixed(2)} of the limit`);
}
/* 11. the same plan twice is the same walk */
{
  const a = planRoute({t0: 0, x0: 0, legs: [{to: 1800}], ground: roughGround({seed: 5}), seed: 9}), b = planRoute({t0: 0, x0: 0, legs: [{to: 1800}], ground: roughGround({seed: 5}), seed: 9});
  ok('the same plan gives the same walk every time (no random numbers)', [1.1, 2.7, 4.4].every((t) => JSON.stringify(routeAt(a, t)) === JSON.stringify(routeAt(b, t))));
}
/* a walk seen in DEPTH (`locoRig`'s `place`, 2026-12-24) */
{
  // a camera 1.6 m up over a flat floor, looking level: a floor point Z metres away lies f * 1.6 / Z below the horizon and a
  // figure there is drawn f / Z / 400 px to the rig unit. The route runs from 12 m away to 4 m away, a little to the right.
  const F = 1500, HOR = 800, cam = (X: number, Y: number, Z: number) => ({x: 540 + (F * X) / Z, y: HOR + (F * (1.6 - Y)) / Z, scale: F / Z / 400});
  const worldOf = (x: number) => ({X: -0.4 + (x / 400) * 0.12, Z: 12 - (x / 400) * 0.99});
  const place = (x: number, up = 0) => { const w = worldOf(x); return cam(w.X, up / 400, w.Z); };
  const r = planRoute({t0: 0, x0: 0, legs: [{to: 3000, style: 'normal'}], seed: 5});
  let worst = 0, n = 0, lowNear = 0, both = 0, armMove = 0;
  let prev: {l?: [number, number]; r?: [number, number]} = {};
  for (let fr = 0; fr <= Math.ceil(r.tEnd * FPS) + 6; fr++) {
    const f = routeAt(r, fr / FPS), g = locoRig(f, {place}), ft = g.life.feet as {l: {fwd: number; dy?: number; planted?: boolean}; r: {fwd: number; dy?: number; planted?: boolean}; swing?: {l: [number, number]; r: [number, number]}};
    const cur: typeof prev = {};
    for (const k of ['l', 'r'] as const) {
      const q = ft[k];
      // the foot's pixel as the rig draws it: 52 units to its side of the body's ground point (less with the head turned),
      // plus its own offset, all at the BODY'S scale
      const sd = k === 'l' ? -1 : 1, half = 52 * (1 - 0.45 * Math.min(1, Math.abs((g as {turn: number}).turn)));
      const px: [number, number] = [g.x + (sd * half + q.fwd) * g.scale, g.y + (q.dy ?? 0) * g.scale];
      if (q.planted && f[k].planted) { cur[k] = px; const p0 = prev[k]; if (p0) { worst = Math.max(worst, Math.hypot(px[0] - p0[0], px[1] - p0[1])); n++; } }
      // against the truth: the camera's own picture of that foot's floor point, the foot standing to its side at ITS OWN size
      const tr = place(f[k].world); worst = Math.max(worst, Math.hypot(px[0] - (tr.x + sd * half * tr.scale), px[1] - tr.y));
    }
    if (f.phase === 'walk' && f.l.planted && f.r.planted) { both++; const near = f.l.world > f.r.world ? ft.l : ft.r, far = f.l.world > f.r.world ? ft.r : ft.l; if ((near.dy ?? 0) > (far.dy ?? 0)) lowNear++; }
    if (ft.swing) armMove = Math.max(armMove, Math.abs(ft.swing.l[1]), Math.abs(ft.swing.r[1]));
    prev = cur;
  }
  ok('a walk toward the lens with `place`: every planted foot stays on its floor point in the picture, and is drawn where the camera sees that point', worst < 0.01 && n > 100,
    `worst ${worst.toFixed(4)} px over ${n} planted frame pairs`);
  ok('...the foot nearer the camera is the lower one, and the arms swing toward and away from the camera (up and down in the picture)', both > 10 && lowNear === both && armMove > 2,
    `${lowNear} of ${both} double stances; the largest hand travel up or down ${armMove.toFixed(1)} units`);
  // the head turns by the sideways share of the walk ON THE FLOOR (here 0.12 of every metre), not by the drift in the picture
  { const fm = routeAt(r, r.tEnd / 2), gm = locoRig(fm, {place}) as {turn: number}, b0 = place(fm.x), b1 = place(fm.x + 40), drift = (b1.x - b0.x) / Math.hypot(b1.x - b0.x, b1.y - b0.y);
    ok('...the head turns by the walk\'s sideways share on the floor, not by its drift in the picture', Math.abs(gm.turn - 0.55 * 0.12) < 0.01 && Math.abs(drift) > 0.12,
      `turn ${gm.turn.toFixed(3)} (0.55 x 0.12 = 0.066); in the picture the same walk drifts sideways by ${drift.toFixed(2)} of its travel`); }
  // the same walk measured WITHOUT `place`, the way a finished video does it today: the body at the camera's point, the feet where the body is
  let carried = 0; let pb: number | null = null;
  for (let fr = 30; fr < 120; fr++) { const f = routeAt(r, fr / FPS), b = place(f.x); if (pb !== null) carried = Math.max(carried, Math.abs(b.y - pb)); pb = b.y; }
  ok('...and without it the same foot rides with the body (what the walk check calls CARRIED)', carried > 0.3, `${carried.toFixed(2)} px a frame at this distance`);
  // a route that runs straight ACROSS the picture, given as a `place`: the same feet as the old way, to the last digit
  const S = 0.5, GY = 900, flat = (x: number, up = 0) => ({x: 100 + x * S, y: GY - up * S, scale: S});
  let diff = 0, sw = 0;
  for (let fr = 0; fr <= Math.ceil(r.tEnd * FPS); fr += 3) {
    const f = routeAt(r, fr / FPS), a = locoRig(f, {scale: S, groundY: GY, originX: 100, front: true}), b = locoRig(f, {place: flat});
    const fa = a.life.feet, fb = b.life.feet as typeof fa & {l: {dy?: number}; r: {dy?: number}; swing?: {l: [number, number]; r: [number, number]}};
    diff = Math.max(diff, Math.abs(a.x - b.x), Math.abs(a.y - b.y), Math.abs(a.scale - b.scale), Math.abs(fa.l.fwd * fa.travel - fb.l.fwd), Math.abs(fa.r.fwd * fa.travel - fb.r.fwd),
      Math.abs(fb.l.dy ?? 0), Math.abs(fb.r.dy ?? 0), Math.abs((a as {turn?: number}).turn! - (b as {turn?: number}).turn!), Math.abs(fa.lean - fb.lean));
    if (fb.swing) sw = Math.max(sw, Math.abs(fb.swing.l[0] - fa.travel * fa.armL), Math.abs(fb.swing.l[1] + Math.abs(fa.armL) * 0.25));
  }
  ok('a route straight across the picture, given as a `place`: the same body, feet, lean, head turn and arm swing as the old way', diff < 1e-9 && sw < 1e-9, `largest difference ${diff.toExponential(1)}, arms ${sw.toExponential(1)}`);
  // without `place` nothing new is handed to the rig
  const plain = locoRig(routeAt(r, 2), {scale: S, groundY: GY, front: true}).life.feet as Record<string, unknown>;
  ok('without `place` the rig gets no new field (no `dy`, no `swing`)', !('swing' in plain) && !('dy' in (plain.l as object)) && !('dy' in (plain.r as object)));
  // the 2D helper keeps the perspective: half-way along the FLOOR is nearer the far mark in the picture, and the scale is the harmonic mean
  const A = {x: 200, y: 1500, scale: 0.9}, B = {x: 700, y: 1000, scale: 0.3}, P2 = placeLine2(A, B, 2000), m = P2(1000), e0 = P2(0), e1 = P2(2000);
  ok('placeLine2: the ends are the two marks; half-way along the floor the figure has the harmonic-mean scale and stands nearer the far mark', Math.hypot(e0.x - A.x, e0.y - A.y) < 1e-9 && Math.hypot(e1.x - B.x, e1.y - B.y) < 1e-9
    && Math.abs(m.scale - 2 / (1 / 0.9 + 1 / 0.3)) < 1e-9 && Math.abs(m.y - 1125) < 1e-6 && Math.abs(P2(1000, 100).y - (m.y - 100 * m.scale)) < 1e-9, `half-way: y ${m.y.toFixed(1)} (a straight mix would say 1250), scale ${m.scale.toFixed(3)}`);
}

console.log(`\n${fail ? 'FAIL' : 'ALL PASS'}: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
