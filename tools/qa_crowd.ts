/* qa_crowd.ts — self-test of the crowd planner (Ultra T22, living world round two).

   npx tsx tools/qa_crowd.ts            all checks
   npx tsx tools/qa_crowd.ts --say      also print who is in each crowd and what they do

   PLAIN WORDS: a background crowd is only believable when nobody is a copy of anybody, nobody walks in step, nobody looks
   at the camera, nobody stands in a pile or a row, nobody walks through anybody, and the story's own person is still the
   biggest and clearest thing in the picture. This file plans a market, a lake shore and a Temple court with many different
   seeds and measures all of that from the plan, frame by frame, before any picture is drawn. It also checks that the
   planner's QUIET answer really gives an empty place. */
import {planCrowd, crowdAt, checkCrowd, describeCrowd, crowdProject, crowdUnproject, walkSteps, inStepPairs, type CrowdSpec, type CrowdPlan, type CrowdCam, type CrowdFloor, type StorySpec, type P2} from '../src/engine/world/Crowd';
import {crowdChars3} from '../src/engine/world/Crowd3D';
import {MARKET_CAM, MARKET_FLOOR, MARKET_STORIES, SHORE_CAM, SHORE_FLOOR, SHORE_STORIES, COURT_CAM, COURT_FLOOR, COURT_STORIES} from '../src/engine/world/CrowdFloors';

let pass = 0, failN = 0, warnN = 0;
const fails: string[] = [], warns: string[] = [];
const ok = (cond: boolean, what: string) => { if (cond) pass++; else { failN++; fails.push(what); } };
const warn = (cond: boolean, what: string) => { if (cond) pass++; else { warnN++; warns.push(what); } };
const SAY = process.argv.includes('--say');

type Shot = {name: string; spec: Omit<CrowdSpec, 'seed' | 'dur'>};
const SHOTS: Shot[] = [
  {name: 'market', spec: {place: 'market', hour: 'morning', shot: 'WS', purpose: 'dialogue', floor: MARKET_FLOOR, cam: MARKET_CAM, stories: MARKET_STORIES}},
  {name: 'shore', spec: {place: 'shore', hour: 'afternoon', shot: 'EWS', purpose: 'establishing', floor: SHORE_FLOOR, cam: SHORE_CAM, stories: SHORE_STORIES}},
  {name: 'court', spec: {place: 'templeCourt', hour: 'afternoon', shot: 'WS', purpose: 'dialogue', floor: COURT_FLOOR, cam: COURT_CAM, stories: COURT_STORIES}},
];
const SEEDS = [7, 11, 23, 42, 101, 313];
const DUR = 10, FPS = 30, W = 1080;
const d2 = (a: P2, b: P2) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/* ---------------- 1. the camera maths: picture to floor and back ---------------- */
for (const [name, cam, fl] of [['market', MARKET_CAM, MARKET_FLOOR], ['shore', SHORE_CAM, SHORE_FLOOR], ['court', COURT_CAM, COURT_FLOOR]] as [string, CrowdCam, CrowdFloor][]) {
  // floor -> picture -> floor: every place a person can stand is found again from where it appears (within 3 px)
  let worst = 0, n = 0;
  const pts: P2[] = [...fl.spots.map((sp) => sp.at), ...fl.keep.map((k) => k.at), ...fl.lanes.flatMap((l) => [0.2, 0.4, 0.6, 0.8].map((k) => [l.a[0] + (l.b[0] - l.a[0]) * k, l.a[1] + (l.b[1] - l.a[1]) * k] as P2))];
  for (const p of pts) {
    const q = crowdProject(cam, [p[0], fl.y(p[0], p[1]), p[1]]); if (q.depth < 0.5 || q.x < 0 || q.x > W || q.y < 0 || q.y > 1920) continue;
    const back = crowdUnproject(cam, q.x, q.y, fl.y); if (!back) { worst = 99; continue; }
    const q2 = crowdProject(cam, [back[0], fl.y(back[0], back[1]), back[1]]);
    worst = Math.max(worst, Math.hypot(q2.x - q.x, q2.y - q.y)); n++;
  }
  ok(n >= 5, `${name}: fewer than 5 floor places are in the picture (${n})`);
  // 3 px: on a stepped street a place right at a step's edge can be found again on the next step (a few cm away)
  ok(worst < 3, `${name}: a floor place found again from the picture lands ${worst.toFixed(1)} px from where it was (limit 3 px)`);
  // further away is smaller
  const a = crowdUnproject(cam, 540, 1800, fl.y), b = crowdUnproject(cam, 540, 1300, fl.y);
  if (a && b) ok(crowdProject(cam, [a[0], fl.y(a[0], a[1]), a[1]]).ppm > crowdProject(cam, [b[0], fl.y(b[0], b[1]), b[1]]).ppm, `${name}: a person higher in the picture is not drawn smaller`);
}

/* ---------------- 2. every place, many seeds ---------------- */
const firstPlans: Record<string, CrowdPlan> = {};
for (const sh of SHOTS) for (const seed of SEEDS) {
  const tag = `${sh.name} seed ${seed}`;
  const plan = planCrowd({...sh.spec, seed, dur: DUR});
  if (seed === SEEDS[0]) firstPlans[sh.name] = plan;
  const cam = sh.spec.cam, fl = sh.spec.floor, D = plan.density;
  const chk = checkCrowd(plan, {fps: FPS});
  chk.issues.filter((i) => i.level === 'FAIL').forEach((i) => ok(false, `${tag}: ${i.what}`));
  chk.issues.filter((i) => i.level === 'WARN').forEach((i) => warn(false, `${tag}: ${i.what}`));
  ok(chk.issues.every((i) => i.level !== 'FAIL'), `${tag}: the planner's own check fails`);

  // the planner's density is honoured: never more people than it asked for, and a place that should be lived in is not empty
  const want = D.extras.near + D.extras.mid + D.extras.far;
  ok(plan.people.length <= want, `${tag}: ${plan.people.length} people, the planner asked for ${want}`);
  ok(plan.people.length >= Math.ceil(want * 0.6), `${tag}: only ${plan.people.length} of ${want} planned people have a place`);
  ok(!plan.quiet, `${tag}: the planner said QUIET for a busy place`);

  // same spec and seed: the same crowd (a video must render the same twice)
  const again = planCrowd({...sh.spec, seed, dur: DUR});
  ok(JSON.stringify(again.people.map((p) => [p.id, p.seed, p.role, p.at, p.business.kind])) === JSON.stringify(plan.people.map((p) => [p.id, p.seed, p.role, p.at, p.business.kind])), `${tag}: planning twice gives two different crowds`);

  // who walks with whom
  const byId = new Map(plan.people.map((p) => [p.id, p]));
  const clergy = (r: string) => r === 'priest' || r === 'levite' || r === 'pharisee' || r === 'scribe';
  for (const p of plan.people) {
    const b = p.business;
    if (b.kind !== 'walk') continue;
    if (p.body.child) ok(!!b.partner && !byId.get(b.partner)!.body.child, `${tag}: child ${p.id} walks without an adult`);
    if (b.partner) { const o = byId.get(b.partner)!; ok(!(clergy(p.role) && (o.body.sex === 'f' || o.role === 'vendor')), `${tag}: a ${p.role} walks paired with a ${o.role === 'vendor' ? 'trader' : 'woman'}`); }
  }
  // every stall: one seller behind the goods, buyers in front of them
  const stalls = new Map<string, typeof plan.people>();
  plan.people.forEach((p) => { if (p.business.kind === 'trade') { const k = p.business.spot; stalls.set(k, [...(stalls.get(k) ?? []), p]); } });
  for (const [k, ps] of stalls) {
    const v = ps.filter((p) => p.business.kind === 'trade' && p.business.part === 'vendor'), bu = ps.filter((p) => p.business.kind === 'trade' && p.business.part === 'buyer');
    ok(v.length === 1 && bu.length >= 1, `${tag}: stall ${k} has ${v.length} seller(s) and ${bu.length} buyer(s)`);
    if (v.length === 1 && bu.length) { const g = (v[0].business as {goods: P2}).goods; ok(bu.every((b) => d2(b.at, v[0].at) > d2(b.at, g) && d2(v[0].at, g) < 1.2), `${tag}: at stall ${k} the goods are not between the seller and the buyers`); }
  }

  // frame by frame
  const subj = fl.keep.map((k) => crowdProject(cam, [k.at[0], fl.y(k.at[0], k.at[1]), k.at[1]]));
  const subjH = subj.length ? Math.max(...subj.map((s) => 1.75 * s.ppm)) : 9999;
  const last = new Map<string, [number, number]>();
  let brush = 0, jump = 0, big = 0, cut = 0, speakClash = 0, frames = 0, flip = 0, headSnap = 0;
  const lastView = new Map<string, string>(), lastTurn = new Map<string, number>();
  const speakT = new Map<string, number>();
  for (let fI = 0; fI <= DUR * FPS; fI++) {
    const t = fI / FPS, now = crowdAt(plan, t, cam); frames++;
    const talkBy = new Map<string, number>();
    // a walker never brushes past a standing person (the two would swap which is in front in one frame)
    const act = now.filter((n) => n.active), walkersNow = act.filter((n) => byId.get(n.id)!.business.kind === 'walk'), standNow = act.filter((n) => byId.get(n.id)!.business.kind !== 'walk');
    for (const a of walkersNow) for (const b of standNow) if (Math.hypot(a.pos[0] - b.pos[0], a.pos[2] - b.pos[2]) < 0.7) brush++;
    for (const n of now) {
      const p = byId.get(n.id)!;
      if (!n.active) { last.delete(n.id); lastView.delete(n.id); lastTurn.delete(n.id); continue; }
      // a standing body never flips between front and back; a head never snaps to a new look in one frame
      const wasV = lastView.get(n.id), wasT = lastTurn.get(n.id);
      if (p.business.kind !== 'walk' && wasV && wasV !== n.view) flip++;
      if (wasV === n.view && wasT !== undefined && Math.abs(n.turn - wasT) > 0.25) headSnap++;   // the widest sweep (far left to far right) takes half a second: 0.225 a frame at its fastest
      lastView.set(n.id, n.view); lastTurn.set(n.id, n.turn);
      const was = last.get(n.id);
      if (was && Math.hypot(n.pos[0] - was[0], n.pos[2] - was[1]) > 0.16) jump++;
      last.set(n.id, [n.pos[0], n.pos[2]]);
      const hPx = 1.75 * n.ppm, wPx = 0.33 * n.ppm, inView = n.depth > 0.5 && n.sx + wPx > 0 && n.sx - wPx < W;
      if (p.business.kind === 'walk' && inView && n.sx > 0 && n.sx < W && hPx > 1.2 * subjH) big++;
      if (p.business.kind !== 'walk' && inView && (n.sx - wPx < 0 || n.sx + wPx > W)) cut++;
      if (n.talking && (p.business.kind === 'talk' || p.business.kind === 'trade')) { const g = p.business.spot; talkBy.set(g, (talkBy.get(g) ?? 0) + 1); speakT.set(g, (speakT.get(g) ?? 0) + 1); }
    }
    for (const c of talkBy.values()) if (c > 1) speakClash++;
  }
  ok(jump === 0, `${tag}: a person jumps more than 16 cm in one frame, ${jump} time(s)`);
  ok(brush === 0, `${tag}: a walker passes closer than 0.7 m to a standing person on ${brush} frame(s)`);
  ok(flip === 0, `${tag}: a standing person flips between front and back view ${flip} time(s)`);
  ok(headSnap === 0, `${tag}: a head snaps to a new look in one frame ${headSnap} time(s)`);
  ok(big === 0, `${tag}: a walker is drawn more than 1.2 times the subject's size on ${big} frame(s)`);
  ok(cut === 0, `${tag}: a standing person is cut by the side of the frame on ${cut} person-frame(s)`);
  ok(speakClash === 0, `${tag}: two people of one group speak at once on ${speakClash} frame(s)`);
  const groupsN = new Set(plan.people.filter((p) => p.business.kind === 'talk' || p.business.kind === 'trade').map((p) => (p.business as {spot: string}).spot));
  for (const g of groupsN) { const share = (speakT.get(g) ?? 0) / frames; ok(share > 0.25 && share < 0.98, `${tag}: at "${g}" somebody speaks ${(share * 100).toFixed(0)} % of the time (a talk has turns and pauses)`); }

  // nobody in step (measured again here, independent of the planner's own fix)
  ok(inStepPairs(walkSteps(plan, cam, FPS), FPS).length === 0, `${tag}: two walkers are in step`);

  // the small stories behave
  const pos = (id: string, t: number) => crowdChars3(plan, t, cam).find((c) => c.id.endsWith(id))?.pos;
  for (const st of plan.stories) {
    const s = st.spec as StorySpec;
    if (s.kind === 'boatCrossing') {
      let back = 0, prev: number[] | undefined; const L = d2(s.from, s.to), ux = (s.to[0] - s.from[0]) / L, uz = (s.to[1] - s.from[1]) / L;
      for (let t = 0; t <= DUR; t += 0.25) { const p = pos(st.id, t); if (p && prev && (p[0] - prev[0]) * ux + (p[2] - prev[2]) * uz < -0.01) back++; prev = p; }
      ok(back === 0, `${tag}: the boat moves backwards`);
    }
    if (s.kind === 'childChasesGoat') {
      let caught = 0, lead = 0, n = 0;
      for (let t = 0; t <= DUR; t += 1 / 15) { const g = pos('_goat', t), c = pos('_child', t); if (!g || !c) continue; n++; const d = Math.hypot(g[0] - c[0], g[2] - c[2]); if (d < 0.45) caught++; const along = (g[0] - c[0]) * (s.path[s.path.length - 1][0] - s.path[0][0]) + (g[2] - c[2]) * (s.path[s.path.length - 1][1] - s.path[0][1]); if (along > 0) lead++; }
      ok(n > 0 && caught === 0, `${tag}: the child catches the goat (closer than 0.45 m on ${caught} samples); the goat always gets away`);
      ok(lead === n, `${tag}: the goat is not ahead of the child the whole time`);
    }
    if (s.kind === 'ledAnimal') {
      let bad = 0;
      for (let t = 0; t <= DUR; t += 0.2) { const a = pos('_animal', t), m = pos('_man', t); if (!a || !m) continue; const d = Math.hypot(a[0] - m[0], a[2] - m[2]); if (d < 0.6 || d > 2.6) bad++; }
      ok(bad === 0, `${tag}: the led animal is not 0.6 to 2.6 m behind the man on ${bad} sample(s)`);
    }
    if (s.kind === 'doves') {
      let inKeep = 0, far = 0;
      for (let t = 0; t <= DUR; t += 0.5) for (const c of crowdChars3(plan, t, cam).filter((c) => c.id.startsWith(st.id))) { const p: P2 = [c.pos[0], c.pos[2]]; if (fl.keep.some((k) => d2(p, k.at) < 0.7)) inKeep++; if (d2(p, s.at) > (s.spread ?? 1.2) + 1.3) far++; }
      ok(inKeep === 0, `${tag}: a dove walks under the subject's feet`);
      ok(far === 0, `${tag}: a dove wanders off`);
    }
  }
}

/* ---------------- 3. different seeds give different crowds ---------------- */
for (const sh of SHOTS) {
  const sig = SEEDS.map((seed) => planCrowd({...sh.spec, seed, dur: DUR}).people.map((p) => `${p.role}${p.body.age}${p.business.kind}`).join('|'));
  ok(new Set(sig).size === SEEDS.length, `${sh.name}: two seeds give the same crowd`);
}

/* ---------------- 4. QUIET is honoured, and close shots stay calm ---------------- */
{
  const q = planCrowd({place: 'shore', hour: 'night', shot: 'WS', purpose: 'prayer', solitary: true, floor: SHORE_FLOOR, cam: SHORE_CAM, stories: SHORE_STORIES, seed: 7, dur: DUR} as CrowdSpec);
  ok(q.quiet, 'a man alone at prayer on the shore before sunrise: the planner must say QUIET');
  ok(q.people.length === 0 && q.stories.length === 0, `QUIET plan has ${q.people.length} people and ${q.stories.length} stories`);
  ok(crowdChars3(q, 3, SHORE_CAM).length === 0, 'QUIET plan still draws something');
  ok(q.why.length > 0, 'QUIET plan does not say why');
  const cu = planCrowd({...SHOTS[0].spec, shot: 'CU', seed: 7, dur: DUR} as CrowdSpec), cuC = checkCrowd(cu);
  ok(cu.people.length <= 4, `a close-up has ${cu.people.length} people behind it (4 at most)`);
  ok(cuC.stats.maxMoving <= cu.density.maxMoving, `a close-up has ${cuC.stats.maxMoving} movers; the budget is ${cu.density.maxMoving}`);
  // a floor with nowhere to stand or walk must not crash and must say so
  const bare = planCrowd({...SHOTS[0].spec, floor: {y: () => 0, lanes: [], spots: [], keep: []}, stories: [], seed: 7, dur: DUR} as CrowdSpec);
  ok(bare.people.length === 0 && bare.notes.length > 0, 'an empty floor must give no people and a note saying why');
}

/* ---------------- later periods: the people of the six period cards after the year 500 (top-tier worlds, 2026-12-24) ---------------- */
{
  const carryOf = (p: CrowdPlan['people'][number]) => ('carry' in p.business ? p.business.carry : 'none');
  for (const [era, year] of [['byzantium', 600], ['medieval_west', 1350], ['reformation', 1630], ['c18_c19', 1816], ['c20', 1990], ['today', 2026]] as const) for (const sh of SHOTS) {
    const plan = planCrowd({...sh.spec, era, year, seed: 7, dur: DUR} as CrowdSpec), modern = era === 'c20' || era === 'today', who = `${era} ${sh.name}`;
    ok(plan.people.length > 0, `${who}: a later period must still give a crowd`);
    ok(plan.people.every((q) => !q.body.lore && q.body.cast?.spec.era === era), `${who}: everyone must be cast from the period's own card, with no Judean lore figure (found ${plan.people.filter((q) => q.body.lore).map((q) => q.body.lore).join(', ') || 'a wrong era'})`);
    ok(plan.people.every((q) => q.body.cast?.spec.year === year), `${who}: the year must reach the cast pack`);
    ok(plan.people.every((q) => carryOf(q) !== 'headJar'), `${who}: nobody may carry a jar on the head in a later period`);
    if (modern) ok(plan.people.every((q) => carryOf(q) !== 'jug' && (carryOf(q) !== 'staff' || q.role === 'elder')), `${who}: nobody may carry a clay jug or a traveller's staff in the last hundred years`);
    ok(plan.notes.some((n) => n.startsWith('PERIOD:')), `${who}: the notes must say that the business is that of the ancient world`);
    const bad = checkCrowd(plan).issues.filter((i) => i.level === 'FAIL'); ok(bad.length === 0, `${who}: the crowd must still pass its own check (${bad.slice(0, 2).map((i) => i.what).join(' | ')})`);
    ok(JSON.stringify(planCrowd({...sh.spec, era, year, seed: 7, dur: DUR} as CrowdSpec).people) === JSON.stringify(plan.people), `${who}: the same seed must give the same crowd`);
  }
  // an older era is cast exactly as before: its lore figures are still there where the place has them
  const old = planCrowd({...SHOTS[2].spec, seed: 7, dur: DUR} as CrowdSpec);
  ok(old.people.some((q) => !!q.body.lore) && !old.notes.some((n) => n.startsWith('PERIOD:')), 'the Temple court of Roman Judea must keep its lore figures and get no period note');
  const noYear = planCrowd({...SHOTS[0].spec, era: 'medieval_west', seed: 7, dur: DUR} as CrowdSpec);
  ok(noYear.people.length > 0 && noYear.people.every((q) => q.body.cast?.spec.era === 'medieval_west'), 'a later period with no year must still cast (the card\'s best-known phase)');
}

/* ---------------- report ---------------- */
if (SAY) for (const [name, plan] of Object.entries(firstPlans)) { console.log(`\n== ${name}`); console.log(describeCrowd(plan).join('\n')); console.log(JSON.stringify(checkCrowd(plan).stats)); }
console.log('');
fails.slice(0, 60).forEach((f) => console.log('FAIL  ' + f));
warns.slice(0, 30).forEach((w) => console.log('WARN  ' + w));
console.log(`\nqa_crowd: ${pass + failN + warnN} checks, ${failN} failed, ${warnN} warnings. ${failN ? 'FAIL' : 'PASS'}`);
process.exit(failN ? 1 : 0);
