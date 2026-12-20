/* SELF-TEST of the automatic foley (Ultra T30).   npx tsx tools/qa_foley.ts [--say]
   Every sound is compared with the picture event that causes it, on real engine data: a planned walk with stairs, a
   led donkey, a jar handed over, a jar dropped (the baked physics scene), a pour, a door, a body that starts and stops. */
import fs from 'fs';
import path from 'path';
import {planRoute, routeAt, stairs} from '../src/engine/motion/Locomotion';
import {planQuad, quadAt, QUADS} from '../src/engine/animals/Quad';
import {giveJar, giveCup, openDoor, pullRope, embrace} from '../src/engine/contact/Touch';
import type {Bake} from '../src/engine/physics/Bake';
import {stepsFromRoute, hoofsFromQuad, actionsFromTouch, actionsFromBake, actionsFromPour, actionsFromDoor, clothFromMotion, foleyActions, surfaceOnRoute, syncError, FOLEY_DENY, HAND_SLOT} from '../src/engine/sound/Foley';
import {planSound, type SoundSceneInput} from '../src/engine/sound/planSound';
import {SLOTS} from '../src/engine/sound/WorldSounds';

const say = process.argv.includes('--say');
let pass = 0; const fails: string[] = [];
const ok = (c: boolean, what: string) => { if (c) pass++; else fails.push(what); };
const ROOT = path.resolve(__dirname, '..');

// ---- 1. feet: a sound for every landing, and none between ----
const route = planRoute({t0: 1, x0: -600, legs: [{to: 200, pause: 0.8}, {to: 700}]});
const steps = stepsFromRoute(route);
const truth: number[] = []; { let pl = routeAt(route, route.t0).l.planted, pr = routeAt(route, route.t0).r.planted;
  for (let f = Math.round(route.t0 * 240) + 1; f <= Math.round((route.tEnd + 0.5) * 240); f++) { const t = f / 240, q = routeAt(route, t); if (q.l.planted && !pl) truth.push(t); if (q.r.planted && !pr) truth.push(t); pl = q.l.planted; pr = q.r.planted; } }
ok(steps.length === truth.length && steps.length >= 8, `one step sound for every landing (${steps.length} sounds, ${truth.length} landings)`);
ok(Math.max(...syncError(truth, steps)) <= 1 / 60 + 1e-6, `every step sound within one sixtieth of a second of its landing (worst ${(Math.max(...syncError(truth, steps)) * 1000).toFixed(1)} ms)`);
const gaps = steps.slice(1).map((t, i) => t - steps[i]);
ok(Math.max(...gaps) >= 0.8, `the pause in the walk is a pause in the steps (longest gap ${Math.max(...gaps).toFixed(2)} s)`);
ok(steps.every((t) => t >= route.t0 && t <= route.tEnd + 0.5), 'no step before the walk starts or after it ends');
ok(stepsFromRoute(planRoute({t0: 0, x0: 0, legs: [{to: 0, pause: 2}]})).length === 0, 'a person who stands still makes no step sound');
const sr = planRoute({t0: 0, x0: -300, legs: [{to: 500}], ground: stairs({x0: 0, n: 3, tread: 140, riser: 60})});
const mid = sr.t0 + (sr.tEnd - sr.t0) * 0.6;
ok(surfaceOnRoute(sr, mid, 'dirt') === 'stone' && surfaceOnRoute(sr, sr.t0 + 0.05, 'dirt') === 'dirt', 'steps on stairs sound like stone, the ground before them like the ground');

// ---- 2. hooves ----
const q = planQuad({spec: QUADS.donkey, t0: 0, x0: -800, legs: [{to: 400}]});
const hoofs = hoofsFromQuad(q);
const dur = q.tEnd - q.t0, perS = hoofs.length / dur;
ok(hoofs.length >= 8 && perS > 2 && perS < 9, `a walking donkey: ${hoofs.length} hoof falls in ${dur.toFixed(1)} s (${perS.toFixed(1)} a second)`);
const hg = hoofs.slice(1).map((t, i) => t - hoofs[i]).filter((g) => g > 0.02);
ok(Math.max(...hg.slice(2, -2)) / Math.min(...hg.slice(2, -2)) < 4, 'a walk is four separate beats (no two hooves land together, none far apart)');
ok(Math.abs(quadAt(q, q.tEnd + 1).x - 400) < 30 && hoofsFromQuad(q, {from: q.tEnd + 0.6, to: q.tEnd + 3}).length === 0, 'a standing animal makes no hoof sound');

// ---- 3. hands on things ----
const hj = actionsFromTouch(giveJar, {t0: 10, thing: 'clay'});
const grasp = hj.filter((a) => a.id?.endsWith(':grasp')), load = hj.filter((a) => a.id?.endsWith(':load'));
ok(grasp.length >= 1 && grasp.every((a) => a.slot === 'pottery.clink'), `handing over a jar: the hand on clay is heard (${grasp.length})`);
let firstHeld = -1; for (let i = 0; i <= giveJar.dur * 240 && firstHeld < 0; i++) { const s = giveJar.at(i / 240); if (s.marks.some((m) => m.held)) firstHeld = i / 240; }
ok(firstHeld >= 0 && Math.min(...grasp.map((a) => Math.abs(a.t - 10 - firstHeld))) <= 1 / 60 + 1e-6, 'the first grasp sound is on the frame the hand closes');
ok(load.length <= 1 && hj.every((a) => a.t >= 10 && a.t <= 10 + giveJar.dur + 0.01), 'the weight moving over is one sound, and nothing falls outside the action');
ok(actionsFromTouch(embrace, {thing: 'person'}).every((a) => a.slot === 'cloth.move'), 'an embrace is cloth, never a knock');
ok(actionsFromTouch(giveCup, {thing: 'bread'}).length === 0 && HAND_SLOT.skin === null, 'bread and skin are silent');
const rope = actionsFromTouch(pullRope, {thing: 'rope', workEvery: 0.9});
ok(rope.some((a) => a.slot === 'rope.creak'), 'a hauled rope creaks');
ok(actionsFromTouch(openDoor, {thing: 'door'}).some((a) => a.slot === 'door.wood'), 'a hand on a door is a door sound');

// ---- 4. the baked physics scene: the jar that drops and breaks ----
const bake: Bake = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/engine/physics/baked/jarDrop.json'), 'utf8'));
const hits = actionsFromBake(bake, {t0: 20});
const brk = bake.events.filter((e) => e.kind === 'break'), bs = hits.filter((a) => a.slot === 'pottery.break');
ok(brk.length >= 1 && bs.length === brk.length, `the jar breaks ${brk.length} time(s) in the bake and is heard breaking ${bs.length} time(s)`);
ok(bs.every((a) => brk.some((e) => Math.abs(a.t - 20 - e.f / bake.fps) < 1e-3)), 'the break is heard on the exact frame the jar breaks');
const hard = hits.filter((a) => a.id?.endsWith(':hit'));
ok(hard.length >= 1 && hard.every((a) => (a.db ?? 0) <= 0 && (a.db ?? 0) >= -18), `the pieces are heard landing (${hard.length}), never louder than the reference`);
ok(hits.every((a) => !FOLEY_DENY.some((d) => a.slot.startsWith(d))), 'a falling jar never makes a deep thud');
const fast = bake.events.filter((e) => e.kind !== 'break' && e.v >= 0.8).length;
ok(hard.length <= fast, `a rattle of contacts is not a machine gun (${fast} contacts, ${hard.length} sounds)`);
const table: Bake = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/engine/physics/baked/tableFlip.json'), 'utf8'));
const th = actionsFromBake(table, {});
ok(th.length >= 2 && th.some((a) => a.slot === 'metal.coin'), `the coins off the flipped table are heard as coins (${th.length} sounds: ${[...new Set(th.map((a) => a.slot))].join(', ')})`);
const quiet = actionsFromBake(bake, {minV: 1e6}).filter((a) => a.id?.endsWith(':hit'));
ok(quiet.length === 0, 'contacts slower than the threshold are silent');

// ---- 5. water, a door, cloth ----
const flow = (t: number) => (t < 1 ? 0 : t < 1.4 ? (t - 1) / 0.4 : t < 3 ? 1 : t < 3.5 ? (3.5 - t) / 0.5 : 0);
const pour = actionsFromPour(flow, {from: 0, to: 5, into: 'water'});
ok(pour.length >= 3 && pour[0].t >= 1.25 && pour[0].t <= 1.45, `the water is heard when it LANDS, a quarter second after it leaves the lip (first at ${pour[0]?.t} s)`);
ok(pour.every((a) => a.t <= 3.5 + 0.25 + 0.02), 'no water after the pour ends');
const open = (t: number) => (t < 1 ? 0 : t < 2.2 ? (1 - Math.cos(Math.PI * (t - 1) / 1.2)) / 2 : 1);
const door = actionsFromDoor(open, {from: 0, to: 4});
ok(door.length === 2 && door[0].slot === 'door.wood' && door[1].slot === 'wood.knock' && door[0].t < 1.3 && Math.abs(door[1].t - 2.2) < 0.15, `a door creaks as it starts and knocks as it stops (${door.map((d) => d.t).join(', ')})`);
ok(actionsFromDoor(() => 0, {from: 0, to: 4}).length === 0, 'a door that does not move is silent');
const body = (t: number): [number, number] => [t < 1 ? 0 : t < 3 ? 300 * (t - 1) : 600, 0];
const cl = clothFromMotion(body, 0, 4.5);
ok(cl.length === 2 && Math.abs(cl[0].t - 1) < 0.3 && Math.abs(cl[1].t - 3) < 0.3, `cloth is heard at the start and the stop, not during the even walk (${cl.map((c) => c.t).join(', ')})`);
ok(clothFromMotion(() => [0, 0], 0, 4).length === 0, 'a still figure makes no cloth sound');

// ---- 6. the rules ----
const mixed = foleyActions([hj, hits.map((h) => ({...h, t: h.t - 18.5})), [{t: 0.4, slot: 'cloth.move', id: 'early'}, {t: 0.0, slot: 'cloth.move', id: 'f0'}, {t: 30, slot: 'impact.thud', id: 'thud'}]], {hookEnd: 2.6, frame0: 'f0'});
ok(!mixed.actions.some((a) => a.id === 'early') && mixed.actions.some((a) => a.id === 'f0'), 'nothing before the end of the hook sentence except the one planned frame-0 sound');
ok(!mixed.actions.some((a) => a.id === 'thud') && mixed.dropped.some((d) => d.a.id === 'thud'), 'a deep thud is refused and listed');
const burst = foleyActions([Array.from({length: 9}, (_, i) => ({t: 5 + i * 0.1, slot: i % 2 ? 'pottery.clink' : 'wood.knock', db: -i, id: `b${i}`}))], {perSec: 4});
const worst = Math.max(...burst.actions.map((a) => burst.actions.filter((b) => b.t >= a.t && b.t < a.t + 1).length));
ok(worst <= 4 && burst.actions.some((a) => a.id === 'b0'), `never more than four action sounds in one second, and the loudest stay (${worst})`);
const twins = foleyActions([[{t: 7, slot: 'wood.knock'}, {t: 7.05, slot: 'wood.knock'}, {t: 7.3, slot: 'wood.knock'}]]);
ok(twins.actions.length === 2, 'the same sound is not heard twice inside 0.12 s');
const budget = foleyActions([Array.from({length: 20}, (_, i) => ({t: 3 + i * 1.3, slot: 'wood.knock', db: i === 7 ? 0 : -6 - (i % 5), id: `m${i}`}))], {perMin: 12, dur: 30});
ok(budget.actions.length === 6 && budget.actions.some((a) => a.id === 'm7'), `a budget of 12 a minute over 30 s keeps 6, the loudest among them (${budget.actions.length})`);
ok(mixed.report[0].startsWith('automatic foley:') && mixed.dropped.every((d) => d.why.length > 10), 'every dropped sound says why');

// ---- 7. it goes through the planner, and every slot it can ask for exists ----
const used = new Set([...Object.values(HAND_SLOT).filter(Boolean) as string[], 'pottery.break', 'water.pour', 'door.wood', 'wood.knock', 'cloth.move', 'metal.coin']);
ok([...used].every((s) => SLOTS[s]), `every slot the foley can ask for is in the slot table (${[...used].filter((s) => !SLOTS[s]).join(', ') || 'all there'})`);
const availP = path.join(ROOT, 'public/sfx_lib/world/available.json');
if (fs.existsSync(availP)) { const av = JSON.parse(fs.readFileSync(availP, 'utf8')); ok([...used].every((s) => (av[s] ?? 0) > 0), `a prepared recording exists on this PC for every such slot (${[...used].filter((s) => !(av[s] > 0)).join(', ') || 'all there'})`); }
const fl = foleyActions([actionsFromTouch(giveJar, {t0: 3, thing: 'clay', at: [0.5, 3]}), actionsFromBake(bake, {t0: 6, at: [0, 3]}), actionsFromPour(flow, {t0: 9, from: 0, to: 5, at: [0.4, 2.5]})], {hookEnd: 2.5});
const scene: SoundSceneInput = {id: 'foley', from: 0, to: 450, place: 'market', hour: 'morning', surface: 'stone', seed: 5,
  people: [{id: 'walker', at: (t) => [routeAt(route, t).x / 400, 4], steps, focus: true}],
  animals: [{id: 'donkey', kind: 'donkey', at: (t) => [quadAt(q, t).x / 400, 6], steps: hoofs}], actions: fl.actions, focus: [0, 3]};
const plan = planSound({fps: 30, scenes: [scene], hookEnd: 2.5});
const act = plan.cues.filter((c) => c.stream.startsWith('action:'));
ok(act.length === fl.actions.length, `the planner keeps every action sound (${act.length} of ${fl.actions.length})`);
ok(act.every((c) => fl.actions.some((a) => Math.abs(c.from / 30 - a.t) <= 1 / 30 + 1e-6)), 'each one starts on the frame of its action');
ok(plan.cues.filter((c) => c.kind === 'spot').every((c) => c.from >= Math.floor(2.5 * 30) - 1), 'no spot sound under the hook sentence');
ok(plan.cues.some((c) => c.slot.startsWith('step.')) && plan.cues.some((c) => c.slot.startsWith('hoof.')), 'the walker and the donkey are heard');

if (say) { console.log(mixed.report.join('\n')); console.log(fl.report.join('\n')); console.log(`steps ${steps.map((s) => s.toFixed(2)).join(' ')}`); console.log(`hooves ${hoofs.slice(0, 12).map((s) => s.toFixed(2)).join(' ')} ...`); for (const a of hits) console.log(`  ${a.t.toFixed(2)} s  ${a.slot}  ${a.db} dB  ${a.why}`); }
for (const f of fails) console.log('FAIL  ' + f);
console.log(`FOLEY: ${fails.length ? 'FAIL' : 'PASS'}  ${pass + fails.length} checks, ${fails.length} failed`);
process.exit(fails.length ? 1 : 0);
