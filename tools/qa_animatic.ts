/* SELF-TEST of the animatic maker (Ultra T24).  npx tsx tools/qa_animatic.ts
   It builds a small clean plan, then plants one fault at a time and checks that the review names it, and that the clean
   plan does not. It also re-runs the review on the three versions of the Bury shot list (the worked example). */
import fs from 'node:fs';
import {AuthorPlan, AuthorShot, ANIM_SIZE, FIG, MURCH, Review, TRANSITIONS, diffPlans, inFrame, planShots, rescaleWords, resolvePlan, reviewAnimatic, subjScreen} from '../src/engine/animatic/AnimaticPlan';
import {projectPoint} from '../src/engine/camera/Lens';

let pass = 0, fail = 0;
const ok = (c: boolean, name: string, extra = '') => { if (c) pass++; else { fail++; console.log(`  FAIL  ${name} ${extra}`); } };
const throws = (f: () => unknown, part: string) => { try { f(); return false; } catch (e) { return (e as Error).message.includes(part); } };

const TEXT = 'A man asks for bread. The baker says no bread today. Why would he say that? Look at the oven behind him. It is cold and empty now. So the man lights the fire. Soon the baker has bread again. And the man eats with him.';
const WORDS = TEXT.split(' ').map((word, i) => ({word, start: +(0.1 + i * 0.4).toFixed(3), end: +(0.42 + i * 0.4).toFixed(3)}));
const mk = () => ({man: [0, 3.0, 180] as [number, number, number], baker: [0.3, -1.6, 0] as [number, number, number]});
const PPL = mk();
const base = (): AuthorPlan => ({
  video: 'selftest', version: 't', tail: 0.4,
  cast: {man: {name: 'the man', aliases: ['man']}, baker: {name: 'the baker', aliases: ['baker']}, saint: {name: 'the saint', holy: true, aliases: ['saint']}, c1: {name: 'child', child: true}},
  places: {shop: {label: 'a bakery', ground: '#998877', sky: '#CCDDEE'}, street: {label: 'a street', ground: '#887766', sky: '#CCDDEE'}},
  shots: [
    {id: 'open', place: 'shop', pov: 'man', subject: 'baker', move: 'pushIn', eyeY: 0.22, actors: mk(), shows: 'Through the man\'s eyes: the baker behind his empty counter', feel: 'a plain request', text: ['A MAN ASKS FOR BREAD'], beats: [{at: 1.0, what: 'the baker looks up'}], tags: ['hook'], intensity: 5},
    {id: 'no', from: 'The baker', place: 'shop', ots: 'man', subject: 'baker', size: 'MCU', move: 'pushIn', actors: mk(), shows: 'Over the man\'s shoulder: the baker shakes his head', feel: 'surprise', text: ['DAY 3'], tags: ['proof', 'dialogue'], intensity: 6},
    {id: 'why', from: 'Why would', place: 'shop', subject: 'man', size: 'CU', yaw: 215, move: 'drift', actors: mk(), shows: 'The man from the front, puzzled', feel: 'puzzled', tags: ['dialogue'], intensity: 6},
    {id: 'oven', from: 'the oven', kind: 'insert', shows: 'The oven mouth: black, no glow, cold ash', feel: 'oh', device: 'evidence', intensity: 7},
    {id: 'cold', from: 'It is cold', place: 'shop', at: [0.15, 1.45, 0.4], size: 'WS', yaw: 250, move: 'pushIn', actors: mk(), shows: 'Both of them in the cold shop, seen from the side', feel: 'the real problem', tags: ['dialogue', 'rehook'], device: 'example', intensity: 7},
    {id: 'fire', from: 'So the man', place: 'shop', subject: 'man', size: 'FS', yaw: 150, move: 'pushIn', actors: {man: [0, -0.9, 0]}, in: 'wipe', inNote: {by: 'the oven door swings across the lens'}, shows: 'The man kneels at the oven and lights it', feel: 'he acts', beats: [{at: 'lights', what: 'the flame catches'}], tags: ['answer'], device: 'metaphor', intensity: 8},
    {id: 'bread', from: 'has bread', kind: 'insert', shows: 'Loaves coming out of the glowing oven', feel: 'plenty', device: 'time', intensity: 8},
    {id: 'eat', from: 'And the man', place: 'shop', at: [-0.28, 1.45, -1.5], size: 'FS', yaw: 20, move: 'drift', actors: {man: [-0.85, -1.4, 20], baker: [0.3, -1.6, 0]}, shows: 'The man and the baker eat together at the counter', feel: 'warm', tags: ['payoff'], intensity: 9},
  ],
});
const R = (a: AuthorPlan): Review => reviewAnimatic(resolvePlan(a, WORDS, {estimated: true}));
const hit = (r: Review, shot: string, part: string, level?: string) => r.issues.some((i) => (shot === '' || i.shot === shot) && i.msg.includes(part) && (!level || i.level === level));
const mut = (f: (a: AuthorPlan, s: Record<string, AuthorShot>) => void): Review => { const a = base(); f(a, Object.fromEntries(a.shots.map((s) => [s.id, s]))); return R(a); };

/* ---- 1. resolving ---- */
{
  const p = resolvePlan(base(), WORDS, {estimated: true});
  ok(p.shots[0].t0 === 0, 'shot 1 starts at 0');
  ok(p.shots.every((s, i) => i === 0 || Math.abs(s.t0 - p.shots[i - 1].t1) < 1e-9), 'shots are back to back');
  ok(p.shots.every((s) => Math.abs(s.t0 * 30 - Math.round(s.t0 * 30)) < 1e-6), 'every cut is on a whole frame');
  ok(Math.abs(p.shots[p.shots.length - 1].t1 - p.dur) < 1e-9 && Math.abs(p.dur - (WORDS[WORDS.length - 1].end + 0.4)) < 0.04, 'the last shot ends with the video');
  ok(Math.abs(p.shots[1].t0 - (WORDS[5].start - 0.02)) < 0.035, 'a cut lands just before its word', `${p.shots[1].t0} vs ${WORDS[5].start}`);
  ok(p.shots.reduce((n, s) => n + s.nWords, 0) === WORDS.length, 'every word belongs to exactly one shot');
  ok(throws(() => resolvePlan({...base(), shots: [...base().shots, {id: 'x', from: 'no such phrase here', shows: 'nothing at all here'}]}, WORDS), ''), 'a phrase that is not in the narration is refused');
  const bad = base(); bad.shots[3].from = 1.0;
  ok(throws(() => resolvePlan(bad, WORDS), 'not after'), 'a shot that starts before the one before it is refused');
  const bad2 = base(); (bad2.shots[1].actors as Record<string, [number, number]>).nobody = [0, 0];
  ok(throws(() => resolvePlan(bad2, WORDS), 'not in the cast'), 'a person who is not in the cast is refused');
  const two = base(); two.shots = [two.shots[0], {id: 'b1', from: 'bread#2', shows: 'the second time bread is said', kind: 'card'}];
  ok(Math.abs(resolvePlan(two, WORDS).shots[1].t0 - (WORDS[9].start - 0.02)) < 0.035, '"phrase#2" finds the second time it is said');
  const off = base(); off.shots[1].from = 'The baker@+0.5';
  ok(Math.abs(resolvePlan(off, WORDS).shots[1].t0 - (WORDS[5].start + 0.5)) < 0.035, '"phrase@+0.5" shifts the cut');
  const rs = rescaleWords(WORDS, 157); ok(Math.abs((rs.length / rs[rs.length - 1].end) * 60 - 157) < 0.5, 'estimated timings rescale to the narrator\'s pace');
  const pa = base(); pa.pauses = [{after: 'no bread today', add: 0.5}];
  const pp = resolvePlan(pa, WORDS, {estimated: true});
  ok(Math.abs(pp.dur - p.dur - 0.5) < 0.04 && pp.notes.some((n) => n.includes('ASK THE NARRATOR')), 'a pause asked of the narrator is played and listed');
  ok(resolvePlan(pa, WORDS, {estimated: false}).dur === resolvePlan(base(), WORDS, {estimated: false}).dur, 'a real recording is never stretched for a wanted pause');

  /* ---- 2. cameras ---- */
  for (const s of p.shots.filter((x) => x.kind === 'scene' && !x.pov && !x.ots)) {
    const e = projectPoint(s.cam, s.p0), want = (s.eyeY ?? ANIM_SIZE[s.size ?? 'MS'].eyeY) * 1920;
    ok(Math.abs(e.y - want) < 14 && e.depth > 0, `"${s.id}": the subject sits where the size puts it`, `y ${e.y.toFixed(0)} want ${want.toFixed(0)}`);
  }
  const pov = p.shots[0], man = pov.actors.find((x) => x.id === 'man')!;
  ok(Math.hypot(pov.cam.pos[0] - man.pos[0], pov.cam.pos[2] - man.pos[2]) < 1e-6 && Math.abs(pov.cam.pos[1] - FIG.eye) < 1e-6, 'a point-of-view camera is the person\'s eyes');
  ok(Math.abs(projectPoint(pov.cam, pov.p0).y - 0.22 * 1920) < 14, 'a point-of-view shot still puts the face where eyeY says');
  const ots = p.shots[1], bk = ots.actors.find((x) => x.id === 'baker')!;
  const dCam = Math.hypot(ots.cam.pos[0] - bk.pos[0], ots.cam.pos[2] - bk.pos[2]), dMan = Math.hypot(man.pos[0] - bk.pos[0], man.pos[2] - bk.pos[2]);
  ok(dCam > dMan + 2.5, 'an over-the-shoulder camera stands about 3 m behind the near person', `${dCam.toFixed(1)} vs ${dMan.toFixed(1)}`);
  ok(inFrame(ots, 'baker'), 'the far person is in the frame of an over-the-shoulder shot');
  const push = p.shots[5]; ok(Math.hypot(...push.camEnd.pos.map((v, i) => v - push.p1[i])) < Math.hypot(...push.cam.pos.map((v, i) => v - push.p0[i])), 'a push-in ends nearer than it starts');
  const A = subjScreen(p.shots[2]); ok(A.a[0] > 0.3 && A.a[0] < 0.7, 'the subject of a plain shot is near the middle');
  const walk = base(); walk.shots[0].to = {size: 'MCU'}; walk.shots[0].actors = {man: [0, 7, 180], baker: [0.3, -1.6, 0]};
  const w0 = resolvePlan(walk, WORDS).shots[0], dEnd = Math.hypot(w0.camEnd.pos[0] - 0.3, w0.camEnd.pos[2] + 1.6);
  ok(Math.abs(dEnd - ANIM_SIZE.MCU.H / (2 * Math.tan((42 * Math.PI) / 360))) < 0.25, 'a point-of-view walk ends at the size asked for', dEnd.toFixed(2));
  ok(ANIM_SIZE.CU.H * 0.5625 > FIG.headR * 2 && ANIM_SIZE.ECU.H * 0.5625 < FIG.headR * 2, 'CU holds the whole head, ECU does not (this figure\'s head is 0.86 m wide)');

  /* ---- 3. the clean plan ---- */
  const r = reviewAnimatic(p);
  ok(!r.issues.some((i) => i.level === 'FAIL'), 'the clean plan has no FAIL', r.issues.filter((i) => i.level === 'FAIL').map((i) => `[${i.shot}] ${i.msg}`).join(' | '));
  ok(r.issues.filter((i) => i.level === 'WARN').length === 0, 'the clean plan has no WARN', r.issues.filter((i) => i.level === 'WARN').map((i) => `[${i.shot}] ${i.msg}`).join(' | '));
  ok(r.cuts.length === p.shots.length - 1 && r.cuts.every((c) => c.score === 100), 'every cut of the clean plan scores 100');
  ok(Object.values(MURCH).reduce((a, b) => a + b, 0) === 100, 'Murch\'s six weights add up to 100');

  /* ---- 6. out and diff ---- */
  const sh = planShots(p);
  ok(sh.length === p.shots.length && sh.every((s) => s.cam.pos.every(Number.isFinite) && s.t1 > s.t0), 'the shot table has every shot with a real camera');
  ok(sh[0].tags!.includes('pov') && sh[1].tags!.includes('ots') && sh[3].tags!.includes('insert') && !sh[0].actors.some((x) => x.id === 'man'), 'the shot table carries pov, ots and insert tags');
  ok(diffPlans(p, p).length === 0, 'a plan compared with itself has no changes');
  const ch = base(); ch.shots[2].size = 'MCU'; ch.shots.splice(3, 1); ch.shots[5 - 1].actors = {man: [1.2, -0.9, 0]};
  const d = diffPlans(p, resolvePlan(ch, WORDS, {estimated: true}));
  ok(d.some((x) => x.startsWith('REMOVED') && x.includes('"oven"')) && d.some((x) => x.includes('"why"') && x.includes('size CU -> MCU')) && d.some((x) => x.includes('restaged: the man')), 'the change list names a removed shot, a new size and a restaging', d.join(' | '));
}

/* ---- 4. planted faults: the review must name each one ---- */
ok(hit(mut((a, s) => { s.why.shows = 'x'; }), 'why', 'does not say what the picture shows', 'FAIL'), 'a shot with no description');
ok(hit(mut((a, s) => { s.no.text = ['ONE', 'TWO', 'THREE']; }), 'no', '3 text items'), 'three text items');
ok(hit(mut((a, s) => { s.why.text = ['THIS IS A LONG LABEL THAT NOBODY CAN READ IN TIME AT ALL']; }), 'why', 'not readable'), 'text too long for its shot');
ok(hit(mut((a, s) => { s.no.text = ['NO BREAD TODAY']; }), 'no', 'repeat what the caption'), 'words on screen that repeat the caption');
ok(!hit(R(base()), 'open', 'repeat what the caption'), 'the hook headline may repeat line 1');
ok(hit(mut((a, s) => { s.fire.actors = {baker: [1.6, -1.8, 200], man: [0, -0.9, 0]}; s.fire.subject = 'baker'; s.fire.size = 'CU'; delete s.fire.device; }), 'fire', 'the line names the man'), 'a named person missing from a literal picture');
ok(hit(mut((a, s) => { s.eat.actors = {man: [-4.5, -1.4, 20], baker: [0.3, -1.6, 0]}; }), 'eat', 'outside the frame') || hit(mut((a, s) => { s.eat.actors = {man: [-4.5, -1.4, 20], baker: [0.3, -1.6, 0]}; }), 'eat', 'not in the picture'), 'a person the picture promises, outside the narrow frame');
ok(hit(mut((a, s) => { s.cold.at = [0, 1.45, 9]; }), 'cold', 'none of them in the picture'), 'a wide shot that looks the wrong way');
ok(hit(mut((a) => { a.shots.forEach((s) => { delete s.device; }); }), '*', 'not the literal thing'), 'fewer than three non-literal pictures');
ok(hit(mut((a, s) => { a.shots = [s.open, s.no, {...s.why, move: 'hold'}]; }), 'why', 'nothing changes', 'FAIL'), 'a long still shot');
ok(!hit(mut((a, s) => { a.shots = [s.open, s.no, {...s.why, move: 'hold', beats: [{at: 'oven', what: 'x'}, {at: 'cold', what: 'y'}, {at: 'lights', what: 'z'}, {at: 'Soon', what: 'q'}, {at: 'eats', what: 'r'}]}]; }), 'why', 'nothing changes'), 'events inside a long shot count as change');
ok(hit(mut((a, s) => { s.why.from = 2.9; s.oven.from = 3.1; }), 'why', 's shot'), 'a shot too short to read');
ok(hit(mut((a, s) => { s.why.from = 'Why would@+0.18'; }), 'why', 'lands inside the word'), 'a cut inside a word');
{
  const a = base(); a.shots = [a.shots[0], ...[2, 4, 6, 8, 10, 12].map((t, i) => ({id: `m${i}`, from: t, kind: 'card' as const, shows: `a card number ${i} with words`, feel: 'x'}))];
  ok(hit(R(a), '', 'a metronome'), 'four shots of one length');
}
ok(hit(mut((a, s) => { s.why.size = 'MCU'; s.why.yaw = 215; s.oven.kind = 'scene'; Object.assign(s.oven, {place: 'shop', subject: 'man', size: 'MCU', yaw: 215, actors: PPL}); }), 'oven', 'a jump cut'), 'a jump cut');
ok(hit(mut((a, s) => { for (const k of ['cold', 'fire', 'eat']) Object.assign(s[k], {subject: 'man', size: 'CU', yaw: 215, actors: mk(), at: undefined, to: undefined}); }), '', 'the same shot'), 'the same framing three times');
ok(hit(mut((a, s) => { s.why.yaw = 140; }), 'why', 'crosses the line', 'FAIL'), 'crossing the line between two people');
ok(!hit(mut((a, s) => { s.why.yaw = 140; s.why.tags = ['dialogue', 'crossline']; }), 'why', 'crosses the line'), 'a crossing that is wanted can be tagged');
ok(hit(mut((a, s) => { s.why.yaw = 180; s.why.size = 'MS'; }), 'why', 'between the camera and', 'FAIL') || hit(mut((a, s) => { s.why.yaw = 180; s.why.size = 'MS'; }), 'why', 'stands inside', 'FAIL'), 'somebody between the camera and the face');
ok(hit(mut((a, s) => { s.why.size = 'ECU'; }), 'why', 'wider than the frame'), 'a head wider than the frame');
ok(hit(mut((a, s) => { s.cold.angle = 'low'; }), 'cold', 'was flattened'), 'a low angle from so far away that the camera would be under the ground is flattened and named');
{ const a = base(); a.shots[4].angle = 'low'; const c = resolvePlan(a, WORDS).shots[4]; ok(c.cam.pos[1] >= 0.29 && c.camEnd.pos[1] >= 0.29 && c.elev > c.elevAsked, 'no camera ever stands under the ground', `${c.cam.pos[1].toFixed(2)} ${c.camEnd.pos[1].toFixed(2)}`); }
ok(hit(mut((a, s) => { s.cold.actors = {man: [-1.2, 0, 0], baker: [0, 0.1, 0], saint: [1.2, 0, 0]}; s.cold.at = [0, 1.45, 0]; s.cold.yaw = 0; }), 'cold', 'stand in a row'), 'three people in a row');
ok(hit(mut((a, s) => { delete s.cold.tags; s.cold.size = 'CU'; s.cold.subject = 'baker'; delete s.cold.at; s.cold.yaw = 300; }), '', 'no two-shot'), 'a conversation with no two-shot');
ok(hit(mut((a, s) => { s.open.kind = 'card'; }), 'open', 'opens on a card', 'FAIL'), 'a card as the first picture');
ok(hit(mut((a, s) => { s.open.move = 'hold'; }), 'open', 'still on frame 0'), 'a still camera on frame 0');
ok(hit(mut((a, s) => { delete s.open.text; }), 'open', 'no words on screen'), 'no headline in the first shot');
ok(hit(mut((a, s) => { s.open.beats = []; }), 'open', 'no event on the subject'), 'no event at one second');
ok(hit(mut((a, s) => { s.no.from = 3.6; }), 'no', 'the first cut is at'), 'a late first cut');
ok(hit(mut((a, s) => { s.no.ots = undefined; s.no.subject = 'man'; s.no.yaw = 215; s.no.size = 'CU'; }), 'no', 'drops the subject'), 'a first cut that drops the subject');
ok(hit(mut((a, s) => { s.open.eyeY = 0.4; }), 'open', 'headline sits on the face'), 'the headline on the face');
ok(hit(mut((a, s) => { s.no.tags = ['dialogue']; }), '*', 'no shot is tagged proof'), 'no proof in the hook');
ok(hit(mut((a, s) => { s.no.tags = ['dialogue']; s.cold.tags = ['dialogue', 'proof']; }), 'cold', 'the first proof arrives'), 'a late proof');
ok(hit(mut((a, s) => { s.why.tags = ['answer']; s.fire.tags = []; }), 'why', 'the answer is given', 'FAIL'), 'the answer before 8 s');
ok(hit(mut((a, s) => { s.fire.tags = []; s.eat.tags = ['answer', 'payoff']; }), 'eat', 'the answer lands at'), 'the answer too late');
ok(hit(mut((a, s) => { s.fire.tags = ['answer', 'payoff']; s.eat.tags = []; }), 'fire', 'after the payoff'), 'something after the payoff');
ok(hit(mut((a, s) => { delete s.why.feel; delete s.oven.feel; }), '', '') && mut((a, s) => { delete s.why.feel; delete s.oven.feel; }).cuts[2].score < 80, 'a cut where neither shot says what to feel loses the emotion points');
ok(hit(mut((a, s) => { s.cold.actors = {man: [3.5, 2.4, 180], baker: [0.3, -1.6, 0]}; s.cold.at = [1.9, 1.45, 0.4]; s.oven.kind = 'scene'; Object.assign(s.oven, {place: 'shop', subject: 'baker', size: 'MS', yaw: 300, actors: PPL}); }), 'cold', 'is somewhere else after a straight cut'), 'a person who teleports across a cut');
ok(hit(mut((a, s) => { s.why.eyeY = 0.08; }), 'oven', 'the eye must jump'), 'a cut that makes the eye jump across the frame');
/* transitions */
ok(hit(mut((a, s) => { s.fire.inNote = undefined; }), 'fire', 'does not say its "by"', 'FAIL'), 'a wipe that does not say what wipes');
ok(hit(mut((a, s) => { s.why.in = 'match'; }), 'why', 'does not say its "match"', 'FAIL'), 'a match cut that does not say what matches');
ok(hit(mut((a, s) => { s.why.in = 'crossfade'; }), 'why', 'a crossfade', 'FAIL'), 'a crossfade');
ok(hit(mut((a, s) => { s.why.in = 'loop'; }), 'why', 'only for the last cut', 'FAIL'), 'a loop whip in the middle');
ok(hit(mut((a, s) => { s.why.in = 'whip'; s.why.subject = 'saint'; s.why.actors = {man: PPL.man, baker: PPL.baker, saint: [0, 2.4, 180]}; }), 'why', 'holy figure', 'FAIL'), 'a whip pan into a close shot of a holy figure');
ok(hit(mut((a, s) => { s.why.in = 'morph'; s.why.inNote = {from: 'a loaf'}; s.cold.in = 'morph'; s.cold.inNote = {from: 'a stone'}; }), '*', 'morph used 2 times'), 'a morph used twice');
ok(hit(mut((a, s) => { s.why.in = 'whip'; s.oven.in = 'flash'; s.cold.in = 'whip'; }), 'cold', 'three fast transitions'), 'three fast transitions in a row');
ok(hit(mut((a, s) => { s.oven.in = 'zoomThrough'; s.oven.inNote = {through: 'the oven door'}; s.bread.from = 'again'; s.bread.in = 'whip'; s.eat.from = 'And the man@+0.2'; }), 'bread', 'between two short shots'), 'a special transition next to a shot too short for it');
ok(hit(mut((a, s) => { s.why.in = 'whip'; s.oven.in = 'flash'; s.bread.in = 'whip'; s.eat.in = 'flash'; }), '*', 'are special transitions'), 'too many special transitions');
ok(Object.values(TRANSITIONS).every((t) => t.fits.length > 20 && t.build.length > 5 && t.says.length > 5), 'every transition in the library says when it fits and where it is built');

/* ---- 5. the worked example: the Bury shot list, three versions ---- */
{
  const wf = 'src/data/bury_words.json', files = ['docs/bury/animatic_v1.json', 'docs/bury/animatic_v2.json', 'docs/bury/animatic.json'];
  if (fs.existsSync(wf) && files.every((f) => fs.existsSync(f))) {
    const raw = JSON.parse(fs.readFileSync(wf, 'utf8')), words = Array.isArray(raw) ? raw : raw.words;
    const [r1, r2, r3] = files.map((f) => reviewAnimatic(resolvePlan(JSON.parse(fs.readFileSync(f, 'utf8')), words, {estimated: true, wpm: 157})));
    const n = (r: Review, lv: string) => r.issues.filter((i) => i.level === lv).length;
    ok(n(r1, 'FAIL') >= 3 && n(r1, 'WARN') >= 10, 'Bury version 1 (straight from the script table) fails the review', `${n(r1, 'FAIL')} fail ${n(r1, 'WARN')} warn`);
    ok(n(r2, 'FAIL') === 0 && n(r2, 'WARN') >= 1 && n(r2, 'WARN') < n(r1, 'WARN'), 'Bury version 2 has no FAIL and fewer warnings', `${n(r2, 'FAIL')} fail ${n(r2, 'WARN')} warn`);
    ok(n(r3, 'FAIL') === 0 && n(r3, 'WARN') === 0, 'the final Bury version is clean', `${n(r3, 'FAIL')} fail ${n(r3, 'WARN')} warn`);
    ok(r3.stats.dur <= 55 && r3.stats.firstCut >= 2.0 && r3.stats.firstCut <= 2.8 && (r3.stats.proofAt ?? 99) <= 7, 'the final Bury version: under 55 s, first cut 2.0-2.8 s, proof by 7 s');
    console.log(`  Bury: v1 ${n(r1, 'FAIL')} fail ${n(r1, 'WARN')} warn · v2 ${n(r2, 'FAIL')} fail ${n(r2, 'WARN')} warn · final ${n(r3, 'FAIL')} fail ${n(r3, 'WARN')} warn · cut score ${r1.stats.cutScore} -> ${r3.stats.cutScore}`);
  } else console.log('  (the Bury files are not here: worked-example checks skipped)');
}

console.log(`qa_animatic: ${fail ? 'FAIL' : 'PASS'}  ${pass + fail} checks, ${fail} failed`);
process.exit(fail ? 1 : 0);
