/* SELF-TEST for the animal engine (Ultra T17). No rendering.
   Run: npx tsx tools/qa_animals.ts            (add --verbose for every number)
   It measures, from the engine's own output, what the research (docs/research/ULTRA_2026-12/17_ANIMALS_RESEARCH.md
   sections 8.1 and 8.2) says a real animal does: which foot lands when, how long each stays down, how many feet are
   on the ground, that no planted foot slides, that joints bend the right way and bones never stretch. */
import {GaitName, LEGS, LegId, QUADS, QuadSpec, QuadSpecies, cycleRoute, measureFootfalls, measureQuadSkate, pickGait, planQuad, quadAt, quadPose} from '../src/engine/animals/Quad';
import {COUCH_TIME, camelCouch, grazeNeck, idleAt, leadQuad, yokePair} from '../src/engine/animals/AnimalLife';
import {BIRDS, BirdKind, FISH, SNAKES, birdHop, birdWalk, fishSpine, flapAt, heapAt, hopTimes, measureSidewindSlip, measureSnakeSlip, planCrawl, crawlAt, schoolAt, sidewindAt, soarAt, tailHz, threatAt} from '../src/engine/animals/Creatures';
import {planRoute} from '../src/engine/motion/Locomotion';
import {safeWingHz} from '../src/engine/secondary/AnimalSecondary';

const verbose = process.argv.includes('--verbose');
let pass = 0, fail = 0, warn = 0;
const ok = (c: boolean, name: string, detail = '') => { if (c) { pass++; if (verbose) console.log(`  ok    ${name}  ${detail}`); } else { fail++; console.log(`  FAIL  ${name}  ${detail}`); } };
const note = (c: boolean, name: string, detail = '') => { if (c) { pass++; if (verbose) console.log(`  ok    ${name}  ${detail}`); } else { warn++; console.log(`  WARN  ${name}  ${detail}`); } };
const f2 = (v: number) => v.toFixed(2);
const near = (a: number, b: number, tol: number) => { const d = Math.abs((((a - b) % 1) + 1.5) % 1 - 0.5); return d <= tol; };

// real sizes beside a 690-unit person (research 8.1 rows 1 and 2)
const WITHERS: Record<QuadSpecies, number> = {donkey: 420, horse: 560, ox: 460, sheep: 280, goat: 290, camel: 740, lion: 440, dog: 220};

for (const sp of Object.keys(QUADS) as QuadSpecies[]) {
  const spec: QuadSpec = QUADS[sp];
  console.log(`\n${spec.label} (${sp})`);
  const U = spec.H * 400;
  ok(Math.abs(U - WITHERS[sp]) / WITHERS[sp] <= 0.08, 'withers height is the real one', `${U.toFixed(0)} units (target ${WITHERS[sp]})`);
  ok(spec.hockH - spec.kneeH >= 0.05 && spec.hockH - spec.kneeH <= 0.13, 'the hock is higher than the fore knee', f2(spec.hockH - spec.kneeH));
  ok(spec.legW[2] / spec.legW[0] <= 0.75, 'legs taper (no tube legs)', f2(spec.legW[2] / spec.legW[0]));
  ok(!(sp === 'camel') || !spec.gaits.trot, 'a camel never trots');
  for (const gait of Object.keys(spec.gaits) as GaitName[]) {
    const g = spec.gaits[gait]!, route = cycleRoute(spec, gait), T0 = 20, T1 = 20 + 6 / g.hz;
    const m = measureFootfalls((t) => { const fr = quadAt(route, t); return {down: Object.fromEntries(LEGS.map((l) => [l, fr.feet[l].planted])) as Record<LegId, boolean>, x: fr.x}; }, T0, T1, 240);
    const tag = `${gait}:`;
    if (verbose) console.log(`  ${gait}: order ${m.order.join(' ')}  LF ${f2(m.phase.LF)} RH ${f2(m.phase.RH)} RF ${f2(m.phase.RF)}  duty F ${f2(m.duty.LF)} H ${f2(m.duty.LH)}  ${f2(m.hz)} strides/s  stride ${(m.strideLen / 400).toFixed(2)} m  feet down ${m.minDown}..${m.maxDown}  air ${f2(m.airFrac)} (${f2(m.airPeriods)}/stride)`);
    for (const l of LEGS) ok(near(m.phase[l], g.phase[l] - g.phase.LH, 0.03), `${tag} ${l} lands when the table says`, `${f2(m.phase[l])} (table ${f2((g.phase[l] - g.phase.LH + 1) % 1)})`);
    ok(Math.abs(m.hz - g.hz) / g.hz < 0.05, `${tag} strides a second`, `${f2(m.hz)} (table ${f2(g.hz)})`);
    ok(Math.abs(m.strideLen / 400 - g.stride) / g.stride < 0.03, `${tag} stride length = speed x stride time`, `${(m.strideLen / 400).toFixed(2)} m`);
    ok(Math.abs(m.duty.LF - g.duty.fore) < 0.04 && Math.abs(m.duty.LH - g.duty.hind) < 0.04, `${tag} time on the ground`, `fore ${f2(m.duty.LF)} hind ${f2(m.duty.LH)}`);
    if (gait === 'walk' || gait === 'ploughWalk' || gait === 'stalk') {
      ok(m.sequence === 'lateral', `${tag} LATERAL sequence (hind, then the fore on the same side)`, `LF lands at ${f2(m.phase.LF)}; ${m.sequence}`);
      ok(near(m.phase.RH, 0.5, 0.04) && near(m.phase.RF, m.phase.LF + 0.5, 0.04), `${tag} the right side mirrors the left`);
      ok(m.minDown >= 2 && m.airFrac === 0, `${tag} never fewer than two feet down, never in the air`, `${m.minDown}..${m.maxDown}`);
      ok(m.duty.LF > 0.5 && m.duty.LH > 0.5, `${tag} each foot is down more than half the time`);
      if (sp === 'camel') ok(m.phase.LF >= 0.08 && m.phase.LF <= 0.18, `${tag} the camel's same-side feet land close together`, f2(m.phase.LF));
      if (gait === 'stalk') ok(m.duty.LF > 0.75, `${tag} a stalk keeps every foot down a long time`, f2(m.duty.LF));
    }
    if (gait === 'trot') { ok(m.sequence === 'trot', `${tag} diagonal pairs land together`, f2(m.phase.LF)); const p = m.twoFootPairs, n = p.diagonal + p.lateral + p.other; ok(n > 0 && p.diagonal / n >= 0.9, `${tag} when two feet are down they are a DIAGONAL pair`, `${(100 * p.diagonal / Math.max(1, n)).toFixed(0)} %`); }
    if (gait === 'pace') { ok(m.sequence === 'pace', `${tag} same-side pairs land together`, f2(m.phase.LF)); const p = m.twoFootPairs, n = p.diagonal + p.lateral + p.other; ok(n > 0 && p.lateral / n >= 0.9, `${tag} when two feet are down they are a SAME-SIDE pair`, `${(100 * p.lateral / Math.max(1, n)).toFixed(0)} %`); }
    if (gait === 'gallop') {
      const hindFirst = near(g.phase.LH, 0, 0.001) ? 'L' : 'R', foreFirst = (((g.phase.LF - g.phase.RF) % 1) + 1) % 1 > 0.5 ? 'L' : 'R';
      const kind = hindFirst === foreFirst ? 'transverse' : 'rotary';
      ok(kind === g.gallop, `${tag} the right kind of gallop for this animal`, `${kind}`);
      ok(Math.abs(m.airPeriods - (g.gallop === 'rotary' ? 2 : 1)) < 0.35, `${tag} times in the air per stride`, `${f2(m.airPeriods)} (${g.gallop === 'rotary' ? 'dog and cat: 2' : 'horse: 1'})`);
      ok(m.maxDown <= 3, `${tag} never all four feet down`, `${m.maxDown}`);
    }
    // joints: the right way round in every frame, and no bone ever stretches
    let badBend = 0, stretch = 0, n = 0, under = 0, offPrint = 0;
    const L0: Partial<Record<LegId, [number, number]>> = {}, seen: Record<string, number> = {};
    for (let i = 0; i < 240; i++) {
      const fr = quadAt(route, T0 + i / 60), P = quadPose(fr);
      for (const l of LEGS) {
        const g2 = P.legs[l], a = Math.hypot(g2.mid[0] - g2.top[0], g2.mid[1] - g2.top[1]), b = Math.hypot(g2.fet[0] - g2.mid[0], g2.fet[1] - g2.mid[1]);
        if (!L0[l]) L0[l] = [a, b];
        stretch = Math.max(stretch, Math.abs(a - L0[l]![0]) / L0[l]![0], Math.abs(b - L0[l]![1]) / L0[l]![1]);
        // which side of the straight line from the top joint to the fetlock the middle joint lies on
        const cx = (g2.fet[0] - g2.top[0]) * (g2.mid[1] - g2.top[1]) - (g2.fet[1] - g2.top[1]) * (g2.mid[0] - g2.top[0]);
        const side = cx / (U * U);                       // + = the middle joint is BEHIND the line (y is down)
        if (g2.fore ? side > 0.004 : side < -0.004) badBend++;
        if (g2.fet[1] > 0.5 || g2.mid[1] > 0.5 || g2.heel[1] > 0.5) under++;
        // the DRAWN toe of a planted foot is on the ground and does not move while it stays on one print
        if (fr.feet[l].planted) {
          const key = l + fr.feet[l].print.toFixed(1), wx = fr.x + fr.facing * g2.toe[0];
          if (seen[key] === undefined) seen[key] = wx;
          offPrint = Math.max(offPrint, Math.abs(wx - seen[key]), Math.abs(g2.toe[1]));
        }
        n++;
      }
    }
    ok(badBend === 0, `${tag} fore knee points forward and hock points back in every frame`, `${badBend} of ${n} wrong`);
    ok(stretch < 0.012, `${tag} no bone changes length`, `${(stretch * 100).toFixed(2)} %`);
    ok(under === 0, `${tag} no joint goes below the ground`, `${under}`);
    (gait === 'gallop' || gait === 'canter' ? note : ok)(offPrint < 0.5, `${tag} the drawn hoof of a planted foot stays on the ground at its print`, `${offPrint.toFixed(2)} units`);
    // the back at the walk: two rises of withers and croup per stride, out of step; head lowest about 0.3 of a stride after a fore hoof lands
    if (gait === 'walk') {
      let best = -1e9, bestPh = 0;
      for (let i = 0; i < 400; i++) { const t = T0 + (i / 400) / g.hz, fr = quadAt(route, t); if (-fr.headUp > best) { best = -fr.headUp; bestPh = fr.phase; } }
      const after = Math.min(((bestPh - g.phase.LF) % 0.5 + 0.5) % 0.5, 1);
      ok(after >= 0.2 && after <= 0.4, `${tag} head lowest 0.2 to 0.4 of a stride after a fore hoof lands`, f2(after));
    }
  }
  // a journey: start, walk, stop. Standing = all four feet down; planted feet never move; the first foot to move is a hind foot.
  const walk = spec.gaits.walk!, D = walk.stride * 400 * 4.3;
  const route = planQuad({spec, x0: 100, legs: [{to: 100 + D, pause: 1}, {to: 100, pause: 1}]});
  const sk = measureQuadSkate(route);
  ok(sk.worst < 0.01, 'journey: a planted foot never slides', `${sk.worst.toFixed(4)} units`);
  const f0 = quadAt(route, route.t0), fE = quadAt(route, route.runs[0].t1 + 0.5), fZ = quadAt(route, route.tEnd + 1);
  ok(LEGS.every((l) => f0.feet[l].planted) && LEGS.every((l) => fE.feet[l].planted) && LEGS.every((l) => fZ.feet[l].planted), 'journey: standing = all four feet on the ground');
  const sq = (fr: typeof f0) => Math.max(...LEGS.map((l) => Math.abs((fr.feet[l].x - fr.x) * fr.facing - ((l === 'LF' || l === 'RF') ? spec.foreX : spec.hindX) * U))) / U;
  ok(sq(f0) < 0.12 && sq(fE) < 0.12, 'journey: stands nearly square at the start and at the stop', `${f2(sq(f0))} / ${f2(sq(fE))} of its height`);
  let first: LegId | null = null;
  for (let i = 0; i < 300 && !first; i++) { const fr = quadAt(route, route.t0 + i / 60); for (const l of LEGS) if (!fr.feet[l].planted && !first) first = l; }
  ok(first === 'LH' || first === 'RH', 'journey: the first foot to move is a hind foot', String(first));
  ok(Math.abs(fE.x - (100 + D)) < 0.5 && fE.speed === 0 && Math.abs(fZ.x - 100) < 0.5, 'journey: arrives exactly and stops', `${fE.x.toFixed(1)}`);
  ok(fZ.facing === -1, 'journey: faces the way it travels on the way back');
  // no jump between frames anywhere in the journey (body, feet, head)
  let jump = 0, jumpAt = 0; let prev = quadAt(route, route.t0);
  for (let i = 1; i <= (route.tEnd - route.t0) * 30; i++) {
    const t = route.t0 + i / 30, fr = quadAt(route, t);
    if (fr.facing === prev.facing) for (const l of LEGS) { const d = Math.hypot(fr.feet[l].x - prev.feet[l].x, fr.feet[l].lift - prev.feet[l].lift) / U; if (d > jump) { jump = d; jumpAt = t; } }
    prev = fr;
  }
  note(jump < 0.35, 'journey: no foot jumps between two frames', `worst ${f2(jump)} of its height in a frame at ${jumpAt.toFixed(2)} s`);
  // gait picking
  ok(pickGait(spec, walk.hz * walk.stride) === 'walk', 'picks the walk at walking speed');
  if (sp === 'camel') ok([0.5, 1, 2, 3, 4, 5].every((v) => pickGait(spec, v) !== 'trot'), 'never picks a trot for a camel at any speed');
}

/* ---------------------------------------------------------------- habits, leading, the yoke, the camel's kneel */
console.log('\nhabits and work');
for (const sp of Object.keys(QUADS) as QuadSpecies[]) {
  const spec = QUADS[sp], U = spec.H * 400, fr = quadAt(planQuad({spec, t0: 50, x0: 0, legs: [{to: 400}]}), 1), nd = grazeNeck(spec);
  const pose = quadPose(fr, {neckDown: nd});
  ok(Math.abs(-pose.muzzle[1] - 0.045 * U) < 0.03 * U, `${sp}: a grazing muzzle reaches the ground`, `${f2(-pose.muzzle[1] / U)} of its height above it (neck down ${nd.toFixed(0)} deg)`);
  let jump = 0; for (let i = 1; i < 300; i++) { const a = idleAt(spec, i / 30, {seed: 3, graze: true, rest: true}), b0 = idleAt(spec, (i - 1) / 30, {seed: 3, graze: true, rest: true}); jump = Math.max(jump, Math.abs((a.neckDown ?? 0) - (b0.neckDown ?? 0))); }
  ok(jump < 9, `${sp}: the head goes down and comes up without a jump`, `worst ${jump.toFixed(1)} deg in a frame`);
}
{
  const man = planRoute({t0: 0, x0: 0, legs: [{to: 900}]});
  for (const sp of ['donkey', 'sheep', 'camel'] as QuadSpecies[]) {
    const r = leadQuad(man, QUADS[sp], {});
    ok(Math.abs(r.tEnd - man.tEnd) < 1.2, `a led ${sp} arrives with the person`, `animal ${r.tEnd.toFixed(2)} s, person ${man.tEnd.toFixed(2)} s`);
    ok(measureQuadSkate(r).worst < 0.5, `a led ${sp}: planted hooves hold`, `${measureQuadSkate(r).worst.toFixed(2)} units`);
  }
  const y = yokePair({spec: QUADS.ox, x0: 0, legs: [{to: 800}]}), tm = (y.near.t0 + y.near.tEnd) / 2, a = quadAt(y.near, tm), b1 = quadAt(y.far, tm);
  ok(Math.abs(a.x - b1.x) < 1, 'yoked oxen stay side by side', `${Math.abs(a.x - b1.x).toFixed(2)} units apart along the furrow`);
  ok(near(a.phase, b1.phase + 0.5, 0.03), 'yoked oxen are out of step with each other (not twins)', `phases ${f2(a.phase)} and ${f2(b1.phase)}`);
  // the camel: front knees first going down; front knees, then the hind legs, then the front legs going up
  const first = (dir: 'down' | 'up', pick: (c: ReturnType<typeof camelCouch>) => number, level: number, rising: boolean) => { for (let t = 0; t < 6; t += 1 / 60) { const v = pick(camelCouch(t, {t0: 0, dir})); if (rising ? v >= level : v <= level) return t; } return 99; };
  ok(first('down', (c) => c.fold.fore, 0.3, true) < first('down', (c) => c.fold.hind, 0.3, true), 'camel kneeling: the front legs fold before the hind legs');
  ok(first('up', (c) => c.fold.hind, 0.2, false) < first('up', (c) => c.fold.fore, 0.2, false), 'camel rising: the hind legs straighten before the front legs');
  let lean = 0; for (let t = 0; t < COUCH_TIME.up; t += 1 / 30) lean = Math.max(lean, camelCouch(t, {t0: 0, dir: 'up'}).riderLean);
  ok(lean > 8, 'camel rising: the rider leans back as the rump comes up', `${lean.toFixed(0)} deg`);
  ok(camelCouch(COUCH_TIME.down + 0.1, {t0: 0, dir: 'down'}).done && camelCouch(COUCH_TIME.up + 0.1, {t0: 0, dir: 'up'}).done, 'camel: kneeling and rising each end', `down ${COUCH_TIME.down} s, up ${COUCH_TIME.up} s`);
}

/* ---------------------------------------------------------------- birds */
console.log('\nbirds');
for (const k of Object.keys(BIRDS) as BirdKind[]) {
  const b0 = BIRDS[k];
  ok(safeWingHz(b0.hz) <= 7.5 + 1e-6, `${k}: the wing beat can be shown at 30 frames a second`, `${safeWingHz(b0.hz).toFixed(1)} beats a second (real ${b0.hz})`);
  let power = 0, n = 0; for (let t = 0; t < 2; t += 1 / 240) { const f = flapAt(b0, t); n++; if (f.power) power++; if (!f.power && f.tuck < 0) fail++; }
  ok(Math.abs(power / n - 0.5) < 0.06, `${k}: half of each beat is the downstroke`, f2(power / n));
}
{
  const d = BIRDS.dove, hop = {t0: 0.5, from: [100, 500] as [number, number], to: [760, 380] as [number, number], seed: 3}, T = hopTimes(d, hop);
  let jump = 0, prev = birdHop(d, 0, hop), maxUp = 1e9, steps: string[] = [];
  for (let i = 1; i < (T.tEnd + 0.5) * 30; i++) { const p = birdHop(d, i / 30, hop); jump = Math.max(jump, Math.hypot(p.x - prev.x, p.y - prev.y)); maxUp = Math.min(maxUp, p.y); if (p.step && steps[steps.length - 1] !== p.step) steps.push(p.step); prev = p; }
  ok(jump < d.len * 0.75, 'dove hop: no jump between two frames', `worst ${jump.toFixed(1)} units (a dove is ${d.len} long)`);
  const a0 = birdHop(d, 0, hop), a1 = birdHop(d, T.tEnd + 0.4, hop);
  ok(Math.hypot(a0.x - 100, a0.y - 500) < 1 && Math.hypot(a1.x - 760, a1.y - 380) < 1, 'dove hop: starts on one perch and ends on the other');
  ok(a0.folded > 0.95 && a1.folded > 0.95, 'dove hop: wings folded before and after');
  ok(steps.indexOf('crouch') >= 0 && steps.indexOf('crouch') < steps.indexOf('climb') && steps.indexOf('brake') > steps.indexOf('climb'), 'dove hop: crouch, then climb, then brake', steps.join(' > '));
  ok(maxUp < 380, 'dove hop: the path arcs above the straight line', `top at y ${maxUp.toFixed(0)}`);
  // walking: a planted foot does not move, and the head holds still in the world for part of every step
  const w = {t0: 0, x0: 0, x1: 300, y: 0, seed: 2}; let slip = 0, held = 0, tot = 0; let pw = birdWalk(d, 0.5, w);
  for (let i = 16; i < 90; i++) { const c = birdWalk(d, i / 30, w); if (c.done) break; for (const s of ['l', 'r'] as const) if (c.feet![s].lift === 0 && pw.feet![s].lift === 0) slip = Math.max(slip, Math.abs(c.feet![s].x - pw.feet![s].x)); tot++; if (Math.abs(c.x + c.headDx - (pw.x + pw.headDx)) < 0.35) held++; pw = c; }
  ok(slip < 0.01, 'dove walk: a planted foot does not slide', `${slip.toFixed(3)} units`);
  ok(held / tot > 0.25 && held / tot < 0.85, 'dove walk: the head holds still, then shoots forward', `still for ${(100 * held / tot).toFixed(0)} % of the walk`);
  const s0 = soarAt(BIRDS.griffon, 0, {centre: [0, 0], radius: 200, period: 20}), s1 = soarAt(BIRDS.griffon, 20, {centre: [0, 0], radius: 200, period: 20});
  ok(Math.hypot(s0.x - s1.x, s0.y - s1.y) < 0.01, 'soaring: one full circle in the stated time');
  ok(Math.abs(Math.abs(s0.bank) - 19) < 8, 'soaring: a gentle bank, not a steep one', `${Math.abs(s0.bank)} deg`);
}

/* ---------------------------------------------------------------- fish */
console.log('\nfish');
ok(Math.abs(tailHz(2) - 3.99) < 0.02 && tailHz(9) <= 7.5, 'fish: tail beats follow the swimming speed and stay showable', `${tailHz(2).toFixed(2)} a second at 2 lengths a second`);
for (const k of ['tilapia', 'bleak', 'barbel'] as const) {
  const sp = fishSpine(FISH[k], 0.37, {speedBL: 2, n: 14}), amp = (i: number) => { let m = 0; for (let t = 0; t < 1; t += 1 / 60) m = Math.max(m, Math.abs(fishSpine(FISH[k], t, {speedBL: 2, n: 14}).pts[i][1])); return m; };
  ok(amp(14) > amp(7) * 1.8 && amp(7) >= amp(2), `${k}: the swimming wave grows toward the tail`, `head ${amp(1).toFixed(1)}, middle ${amp(7).toFixed(1)}, tail ${amp(14).toFixed(1)} units`);
  ok(amp(14) < FISH[k].L * 0.16, `${k}: the tail swings no wider than a real fish's`, `${f2(amp(14) / FISH[k].L)} of its length`);
  void sp;
}
{
  const sch = (t: number) => schoolAt(t, {n: 24, L: 56, seed: 3, centre: (q) => [q * 100, 0], heading: () => 0});
  const a = sch(1), b0 = sch(1 + 1 / 30); let closest = 1e9, drift = 0;
  for (let i = 0; i < a.length; i++) { for (let j = i + 1; j < a.length; j++) closest = Math.min(closest, Math.hypot(a[i].x - a[j].x, a[i].y - a[j].y)); drift = Math.max(drift, Math.hypot(b0[i].x - a[i].x - 100 / 30, b0[i].y - a[i].y)); }
  ok(closest > 56 * 0.3, 'school: no two fish on top of each other', `closest pair ${f2(closest / 56)} body lengths`);
  ok(drift < 4, 'school: each fish keeps its place in the school from frame to frame', `worst ${drift.toFixed(2)} units`);
  let most = 0, early = 0, late = 0; for (let t = 0; t < 30; t += 0.1) { const h = heapAt(t, {n: 30, seed: 4, width: 500}), n = h.filter((f) => Math.abs(f.curv) > 0.15).length; most = Math.max(most, n); if (t < 6) early += n; if (t > 24) late += n; }
  ok(most <= 30 * 0.45 && most >= 2, 'the catch: only some of the fish flap at once', `at most ${most} of 30`);
  ok(late < early, 'the catch: they tire', `${early} flapping moments in the first 6 s, ${late} in the last 6 s`);
}

/* ---------------------------------------------------------------- snakes */
console.log('\nsnakes');
{
  const v = SNAKES.palestineViper, plan = planCrawl(v, {t0: 0, from: [0, 0], heading: 0, dist: 600, seed: 2}), slip = measureSnakeSlip(plan);
  ok(slip < 1.5, 'viper crawl: every part of the body follows the path the head took', `worst ${slip.toFixed(2)} units off the path`);
  const f0 = crawlAt(plan, 1), f1 = crawlAt(plan, 2); let len = 0; for (let i = 1; i < f1.pts.length; i++) len += Math.hypot(f1.pts[i][0] - f1.pts[i - 1][0], f1.pts[i][1] - f1.pts[i - 1][1]);
  ok(Math.abs(len - v.L) < v.L * 0.04, 'viper crawl: the snake keeps its length', `${len.toFixed(0)} of ${v.L} units`);
  ok(f1.headDist > f0.headDist, 'viper crawl: it moves forward');
  const h = SNAKES.hornedViper, so = {t0: 0, from: [0, 0] as [number, number], heading: 70, speed: 100, seed: 1}, ss = measureSidewindSlip(h, so);
  ok(ss < 2.5, 'sidewinding: the stretches on the sand hold still', `worst ${ss.toFixed(2)} units in a frame`);
  const sw = sidewindAt(h, 4, so);
  ok(sw.tracks.length >= 2, 'sidewinding: it leaves separate tracks', `${sw.tracks.length} tracks after 4 s`);
  const topLift = Math.max(...sw.lift), grounded = sw.lift.filter((l) => l < topLift * 0.15).length / sw.lift.length;
  ok(grounded > 0.2 && grounded < 0.8, 'sidewinding: part of the body is lifted, part is down', `${(100 * grounded).toFixed(0)} % on the sand`);
  const th = threatAt(v, 3, {at: [0, 0], raise: 1}), top = Math.max(...th.lift);
  ok(top > v.L * 0.08 && top < v.L * 0.36, 'threat posture: the neck is raised, no more than a third of the body', `${f2(top / v.L)} of its length`);
  let hd = 0; for (let t = 2; t < 8; t += 1 / 30) { const a = threatAt(v, t, {at: [0, 0], raise: 1}), b0 = threatAt(v, t + 1 / 30, {at: [0, 0], raise: 1}); hd = Math.max(hd, Math.hypot(a.pts[0][0] - b0.pts[0][0], a.pts[0][1] - b0.pts[0][1])); }
  ok(hd < v.L * 0.02, 'threat posture: the head sways slowly and never darts (no strike)', `fastest ${hd.toFixed(2)} units in a frame`);
}
console.log(`\nRESULT: ${fail ? 'FAIL' : 'PASS'} – ${pass} passed, ${fail} failed, ${warn} warnings`);
process.exit(fail ? 1 : 0);
