/* SELF-TEST OF THE CAMERA RECIPES (stage 5, 2026-12-25).   npx tsx src/engine/camera/qa_recipes.ts [--say]

   No rendering: numbers only. Each recipe is built once the right way (it must pass its own check) and once or more the
   wrong way (the check must name the fault). `--say` prints every recipe's own report lines. */
import {V3, dist, projectPoint} from './Lens';
import {CAM_SPEED, frameExact} from './CameraStd';
import {Recipe, Subject, WallBox, arcSmall, namesHoly, checkRecipes, craneUp, crossesBox, enterByDoor, followWalker, lockOff, panWith, pullOut, pushIn, rackBetween, tiltUp, wallBox, RECIPE_MENU} from './Recipes';

let pass = 0, fail = 0;
const t = (name: string, ok: boolean, why = '') => { if (ok) pass++; else { fail++; console.log(`  FAIL  ${name}${why ? `   (${why})` : ''}`); } };
const say = process.argv.includes('--say');
const has = (r: {issues: {level: string; what: string}[]}, level: 'FAIL' | 'WARN', word: string) => r.issues.some((q) => q.level === level && q.what.includes(word));
const show = (r: Recipe, rep: {lines: string[]}) => { if (say) console.log(rep.lines.join('\n')); };

/* a hall 3 m wide and 28 m long along -z, a wall on each side, an end wall with a door 1.2 m wide */
const WALLS: WallBox[] = [wallBox([-1.75, 6], [-1.75, -22], 3.4, 0.5, 'the left wall'), wallBox([1.75, 6], [1.75, -22], 3.4, 0.5, 'the right wall'),
  wallBox([-2, -22.25], [-0.6, -22.25], 3.4, 0.5, 'the end wall'), wallBox([0.6, -22.25], [2, -22.25], 3.4, 0.5, 'the end wall')];
const NEAR: V3 = [-1.5, 1.4, -4], FAR: V3 = [0, 1.4, -22];
/* a walker: starts at z = 0, walks 9 m toward -z at 1.3 m/s with an eased start and stop, arrives at second 7.6 */
const ease = (u: number) => { const x = Math.max(0, Math.min(1, u)); return x * x * (3 - 2 * x); };
const T_ARR = 7.6, walk = (tt: number): V3 => [0, 0, -9 * ease((tt - 0.4) / (T_ARR - 0.4))];
const WALKER: Subject = {feet: walk, name: 'the walker'};
const HOLY_WALKER: Subject = {...WALKER, holy: true, name: 'the holy walker'};
const STAND: Subject = {feet: () => [0, 0, -9], name: 'the man'}, HOLY_STAND: Subject = {...STAND, holy: true, name: 'the holy figure'};
const WHY = 'we go with him and do not know what waits behind the door';

/* 1. follow */
for (const mode of ['behind', 'lead'] as const) {
  const r = followWalker({mode, walker: WALKER, t0: 0, t1: 9, word: T_ARR, why: WHY}), rep = r.check({walls: WALLS, near: NEAR, far: FAR}); show(r, rep);
  t(`follow ${mode}: passes its own check in the hall`, rep.ok, rep.issues.map((q) => q.what).join(' | '));
  t(`follow ${mode}: the camera is carried no faster than a person walks`, rep.stats.top <= CAM_SPEED.foot, String(rep.stats.top));
  t(`follow ${mode}: the move shows depth`, rep.stats.parallax?.verdict === 'depth', rep.stats.parallax?.note);
  // the walker stays near his chosen place while he walks, and returns to it exactly when he stands
  const end = projectPoint(r.camAt(9), [0, 1.5, -9]);
  t(`follow ${mode}: when he has arrived his eyes are back on their place (540, 680)`, Math.hypot(end.x - 540, end.y - 680) < 3, `${end.x.toFixed(1)}, ${end.y.toFixed(1)}`);
  const mid = projectPoint(r.camAt(4), [walk(4)[0], 1.5, walk(4)[2]]);
  t(`follow ${mode}: while he walks he is within 90 px of that place (the soft lag)`, Math.hypot(mid.x - 540, mid.y - 680) < 90, `${mid.x.toFixed(1)}, ${mid.y.toFixed(1)}`);
  t(`follow ${mode}: the note carries the reason`, r.note.why === WHY && r.note.move === `follow ${mode}`);
}
{
  // beside: the camera must stand outside a hall this narrow, so its line of sight crosses the wall: the check must say so
  const r = followWalker({mode: 'beside', walker: WALKER, t0: 0, t1: 9, word: T_ARR, why: WHY}), rep = r.check({walls: WALLS});
  t('follow beside in a hall with two walls: FAILS (a wall is between the lens and the walker, or the lens is in it)', !rep.ok && (has(rep, 'FAIL', 'stands between') || has(rep, 'FAIL', 'passes through')), rep.issues.map((q) => q.what).join(' | '));
  // with the right wall taken away (an open arcade) it passes
  const rep2 = r.check({walls: WALLS.filter((w) => w.name !== 'the right wall'), near: [1.6, 1.4, -4], far: [-1.5, 1.4, -4]}); show(r, rep2);
  t('follow beside along an open side: passes', rep2.ok, rep2.issues.map((q) => q.what).join(' | '));
  t('follow beside: the near pillar swings past faster than the far wall', rep2.stats.parallax?.verdict === 'depth', rep2.stats.parallax?.note);
  const c = r.camAt(4), q = projectPoint(c, [walk(4)[0], 1.5, walk(4)[2]]);
  t('follow beside: he has room ahead of him in the picture (not in the middle)', Math.abs(q.x - 540) > 60, q.x.toFixed(0));
}
{
  const r = followWalker({mode: 'behind', walker: WALKER, t0: 0, t1: 9, word: T_ARR, why: WHY, lag: 3.5, anticipate: 0}), rep = r.check({walls: WALLS});
  t('a follow with a lag of 3.5 s: the camera has not settled after the word (FAIL)', has(rep, 'FAIL', 'does not settle'), rep.issues.map((q) => q.what).join(' | '));
  const r2 = followWalker({mode: 'behind', walker: WALKER, t0: 0, t1: 9, word: T_ARR, why: 'x'}), rep2 = r2.check();
  t('a follow with no reason FAILS', has(rep2, 'FAIL', 'has no reason'));
  const r3 = followWalker({mode: 'behind', walker: WALKER, t0: 0, t1: 9, word: T_ARR, why: WHY, off: 30}), rep3 = r3.check();
  t('a follow 30 degrees off the back view FAILS (flat people)', has(rep3, 'FAIL', 'degrees off'));
  const r4 = followWalker({mode: 'behind', walker: WALKER, t0: 0, t1: 9, word: T_ARR, why: WHY, H: 3.9, eyeY: 1250}), rep4 = r4.check();
  t('a follow that puts his eyes in the caption band FAILS', has(rep4, 'FAIL', 'caption band') || has(rep4, 'FAIL', 'cut by the frame'), rep4.issues.map((q) => q.what).join(' | '));
  const r5 = followWalker({mode: 'behind', walker: {feet: (tt) => [1.9 * ease(tt / 6), 0, -9 * ease(tt / 6)], name: 'a man who walks into the wall'}, dir: [0, 0, -1], t0: 0, t1: 7, why: WHY}), rep5 = r5.check({walls: WALLS});
  t('a follow whose path leaves the hall FAILS (the lens is in the wall, or the wall hides him)', !rep5.ok && (has(rep5, 'FAIL', 'passes through') || has(rep5, 'FAIL', 'stands between')), rep5.issues.map((q) => q.what).join(' | '));
  const r6 = followWalker({mode: 'lead', walker: HOLY_WALKER, t0: 0, t1: 9, word: T_ARR, why: WHY, elev: 20}), rep6 = r6.check();
  t('leading a HOLY walker from 20 degrees above FAILS (looking down)', has(rep6, 'FAIL', 'looks DOWN on a holy figure'));
  const fast: Subject = {feet: (tt) => [0, 0, -2.6 * tt], name: 'a runner'}, r7 = followWalker({mode: 'behind', walker: fast, t0: 0, t1: 5, why: WHY}), rep7 = r7.check();
  t('following a runner at 2.6 m/s is over the limit for a camera on foot (FAIL)', has(rep7, 'FAIL', 'm/s; the limit is 2.2'));
  const r8 = followWalker({mode: 'behind', walker: {...fast, feet: (tt) => [0, 0, -2.1 * tt], holy: true}, t0: 0, t1: 5, why: WHY}), rep8 = r8.check();
  t('a holy walker: the limit is CAM_SPEED.holy (2.0), also when the flag is not given beside subject.holy', r8.holy && has(rep8, 'FAIL', 'the limit is 2 for a holy figure'), rep8.issues.map((q) => q.what).join(' | '));
}

/* 2. pull out, push in */
{
  const DET: V3 = [0.25, 1.05, -9], r = pullOut({t0: 0, t1: 6, detail: DET, detailH: 0.5, whole: [0, 1.5, -9], wholeH: 5.2, subject: STAND, why: 'the hand holds a key: now we see the locked door he stands before'});
  const rep = r.check({walls: WALLS, near: [0.25, 1.05, -9], far: FAR}); show(r, rep);
  t('pull out: passes its own check', rep.ok, rep.issues.map((q) => q.what).join(' | '));
  t('pull out: the last 1.2 s are a held frame', dist(r.camAt(4.85).pos, r.camAt(6).pos) < 1e-6);
  t('pull out: the camera really travels back (not a zoom)', rep.stats.travel > 3 && rep.stats.parallax?.verdict === 'depth', `${rep.stats.travel}`);
  const r2 = pullOut({t0: 0, t1: 6, detail: DET, whole: [0, 1.5, -9], wholeH: 5.2, subject: HOLY_STAND, elev1: 30, why: 'the hand holds a key: now we see the door'}), rep2 = r2.check();
  t('pull out that ends looking DOWN on a holy figure FAILS', has(rep2, 'FAIL', 'looks DOWN on a holy figure'));
  const r3 = pullOut({t0: 0, t1: 1.6, detail: DET, whole: [0, 1.5, -9], wholeH: 5.2, why: 'the hand holds a key: now we see the door'}), rep3 = r3.check();
  t('a pull-out of 0.4 s FAILS (a snap)', has(rep3, 'FAIL', 'shorter than 1.2 s'));
  const r4 = pullOut({t0: 0, t1: 6, detail: [0.25, 1.05, -9], whole: [3.5, 1.5, -9], wholeH: 2.4, why: 'the hand holds a key: now we see the door'}), rep4 = r4.check();
  t('a pull-out whose end frame has lost the detail FAILS', has(rep4, 'FAIL', 'outside the end frame'), rep4.issues.map((q) => q.what).join(' | '));
}
{
  const r = pushIn({t0: 0, t1: 5, subject: STAND, H0: 2.6, H1: 2.0, word: 3.6, why: 'he understands what the letter means: the thought goes inward'}), rep = r.check({walls: WALLS, near: [0, 1.5, -9], far: FAR}); show(r, rep);
  t('push in: passes its own check', rep.ok, rep.issues.map((q) => q.what).join(' | '));
  const H = (tt: number) => 2 * projectPoint(r.camAt(tt), [0, 1.5, -9]).depth * Math.tan((r.camAt(tt).fov * Math.PI) / 360);
  t('push in: it has settled ON the word (97 % of the way)', Math.abs(H(3.6) - 2.0) < 0.03 * 0.6 + 0.01, H(3.6).toFixed(3));
  const r2 = pushIn({t0: 0, t1: 3, subject: HOLY_STAND, H0: 2.6, H1: 1.9, word: 1.0, seconds: 0.3, why: 'a fast push on the key word of the Lord'}), rep2 = r2.check();
  t('a punch-in on a holy figure FAILS', has(rep2, 'FAIL', 'punch-in on a holy figure') && has(rep2, 'FAIL', 'for a holy figure'), rep2.issues.map((q) => q.what).join(' | '));
  const r3 = pushIn({t0: 0, t1: 5, subject: HOLY_STAND, H0: 2.6, H1: 2.2, word: 3.6, seconds: 2.2, why: 'He speaks the promise: a slow push, level and calm'}), rep3 = r3.check(); show(r3, rep3);
  t('a slow push on a holy figure passes, from below the eyes by default', rep3.ok && rep3.stats.elev[1] < 0, rep3.issues.map((q) => q.what).join(' | '));
}

/* 3. pan, tilt, crane, arc */
{
  const across: Subject = {feet: (tt) => [-3 + 6 * ease(tt / 5), 0, -9], name: 'a man who crosses'}, r = panWith({t0: 0, t1: 5, mover: across, pos: [0, 1.5, -2.5], why: 'the watcher stays at his door and turns his head after him'});
  const rep = r.check({near: [0.5, 1, -5], far: [0, 1.4, -22]}); show(r, rep);
  t('pan with a mover: passes; it shows no depth and that is not a fault of a pan', rep.ok && rep.stats.parallax?.verdict !== 'depth', rep.issues.map((q) => q.what).join(' | '));
  t('pan with a mover: the camera does not travel', rep.stats.travel < 1e-6);
  const r2 = tiltUp({t0: 0, t1: 4, pos: [0, 1.2, -3], from: [0, 0.6, -12], to: [0, 14, -12], why: 'the wall of the Temple goes up and up: how small he is'}), rep2 = r2.check(); show(r2, rep2);
  t('tilt up: passes; the top was out of the picture at the start', rep2.ok, rep2.issues.map((q) => q.what).join(' | '));
  const r3 = tiltUp({t0: 0, t1: 4, pos: [0, 1.2, 8], from: [0, 0.6, -12], to: [0, 3, -12], why: 'the wall of the Temple goes up and up: how small he is'}), rep3 = r3.check();
  t('a tilt whose top is in view from the start FAILS', has(rep3, 'FAIL', 'already in the picture'));
  const r4 = craneUp({t0: 0, t1: 5, subject: STAND, why: 'the scene is over: he is one small man in a long empty hall'}), rep4 = r4.check({near: [0, 1.5, -9], far: FAR}); show(r4, rep4);
  t('crane up on an ordinary man: passes', rep4.ok, rep4.issues.map((q) => q.what).join(' | '));
  const r5 = craneUp({t0: 0, t1: 5, subject: HOLY_STAND, elev1: 30, why: 'the scene is over: He is alone in the hall'}), rep5 = r5.check();
  t('crane up over a holy figure FAILS (the camera looks down on Him)', has(rep5, 'FAIL', 'looks DOWN on a holy figure'), rep5.issues.map((q) => q.what).join(' | '));
  const r5b = craneUp({t0: 0, t1: 5, subject: HOLY_STAND, why: 'the scene is over: He is alone in the long hall'}), rep5b = r5b.check();
  t('a crane up over a holy figure FAILS at any angle, also when none is given', has(rep5b, 'FAIL', 'never used over a holy figure'), rep5b.issues.map((q) => q.what).join(' | '));
  const r6 = arcSmall({t0: 0, t1: 4, subject: STAND, H: 2.6, yaw0: -6, sweep: 12, why: 'a new side of the same moment: the door behind him comes into view'}), rep6 = r6.check({near: [0, 1.5, -9], far: FAR}); show(r6, rep6);
  t('an arc of 12 degrees: passes', rep6.ok, rep6.issues.map((q) => q.what).join(' | '));
  const r7 = arcSmall({t0: 0, t1: 4, subject: STAND, H: 2.6, yaw0: 0, sweep: 40, why: 'a new side of the same moment: the door comes into view'}), rep7 = r7.check();
  t('an arc of 40 degrees round flat people FAILS', has(rep7, 'FAIL', 'the card shows'));
  const r8 = arcSmall({t0: 0, t1: 4, subject: STAND, H: 2.6, yaw0: 0, sweep: 20, why: 'a new side of the same moment: the door comes into view'}), rep8 = r8.check();
  t('an arc of 20 degrees WARNS', rep8.ok && has(rep8, 'WARN', 'over 15'));
}

/* 4. focus, doorway, hold */
{
  const cam = {pos: [0.3, 1.3, -3] as V3, target: [0, 1.2, -9] as V3, fov: 24}, A: V3 = [0.15, 1.27, -4.2], B: V3 = [0, 1.5, -9];
  const r = rackBetween({t0: 0, t1: 4, cam, a: A, b: B, word: 2.4, why: 'from the key on the table to the man who lost it'}), rep = r.check(); show(r, rep);
  t('rack focus between a near and a far thing: passes', rep.ok, rep.issues.map((q) => q.what).join(' | '));
  t('rack focus: the focus is on the first thing at the start and on the second after the word', Math.abs(r.focusAt!(0) - 1.2) < 0.05 && Math.abs(r.focusAt!(3.4) - 6.0) < 0.15, `${r.focusAt!(0).toFixed(2)} ${r.focusAt!(3.4).toFixed(2)}`);
  const r2 = rackBetween({t0: 0, t1: 4, cam, a: [0.3, 1.4, -8.7], b: B, word: 2.4, why: 'from one man to the man beside him'}), rep2 = r2.check();
  t('a rack between two things at the same distance FAILS (nothing would change)', has(rep2, 'FAIL', 'too near each other in depth'));
  const r3 = enterByDoor({t0: 0, t1: 4.5, door: [0, 1.5, -22.25], doorW: 1.2, subject: [0, 1.4, -27], back: 3, past: 1.0, why: 'we are let into the room where they wait'}), rep3 = r3.check({walls: WALLS, near: [0.6, 1.5, -22.25], far: [0, 1.4, -27]}); show(r3, rep3);
  t('enter by the doorway: passes (the lens goes through the opening)', rep3.ok, rep3.issues.map((q) => q.what).join(' | '));
  const r4 = enterByDoor({t0: 0, t1: 4.5, door: [1.3, 1.5, -22.25], doorW: 1.2, subject: [1.3, 1.4, -27], back: 3, past: 1.0, why: 'we are let into the room where they wait'}), rep4 = r4.check({walls: WALLS});
  t('entering where there is no opening FAILS (through the wall)', has(rep4, 'FAIL', 'passes through the end wall'), rep4.issues.map((q) => q.what).join(' | '));
  const cam2 = {pos: [0, 1.25, -4.6] as V3, target: [0, 1.05, -9] as V3, fov: 34};
  const r5 = lockOff({t0: 0, t1: 4, cam: cam2, subject: HOLY_STAND, why: 'He speaks: nothing moves but His words, so the viewer listens'}), rep5 = r5.check({walls: WALLS}); show(r5, rep5);
  t('a held frame on a holy figure, level and a little low: passes', rep5.ok && rep5.stats.elev[1] < 5, rep5.issues.map((q) => q.what).join(' | '));
  const r6 = lockOff({t0: 0, t1: 4, cam: cam2, subject: STAND, why: 'it looks nice'}), rep6 = r6.check();
  t('a held frame without a real reason FAILS', has(rep6, 'FAIL', 'must say why stillness'));
}

/* 5. a run of recipes, and the helpers */
{
  const a = followWalker({mode: 'behind', walker: WALKER, t0: 0, t1: 9, word: T_ARR, why: WHY}), b = followWalker({mode: 'behind', walker: WALKER, t0: 9, t1: 18, why: WHY, id: 'again'});
  const run = checkRecipes([{r: a, o: {walls: WALLS}}, {r: b}]);
  t('a run of recipes: the same move twice in a row is named', run.issues.some((q) => q.level === 'WARN' && q.what.includes('the same move as the shot before')));
  t('crossesBox: a line through a wall, and one through its door', crossesBox([0, 1.5, -20], [1.4, 1.5, -24], WALLS[3]) && !crossesBox([0, 1.5, -20], [0, 1.5, -24], WALLS[3]) && !crossesBox([0, 1.5, -20], [0, 1.5, -24], WALLS[2]));
  t('every recipe is on the menu with its use', ['followWalker', 'pullOut', 'pushIn', 'panWith', 'tiltUp', 'craneUp', 'arcSmall', 'rackBetween', 'enterByDoor', 'lockOff'].every((k) => (RECIPE_MENU[k] ?? '').length > 20));
}

/* 6. the reviewer's attacks (2026-12-25): every one of these passed, crashed or hung before the repair */
{
  const NAMED: Subject = {feet: () => [0, 0, 0], name: 'Jesus'}, FALSE_FLAG: Subject = {feet: () => [0, 0, 0], name: 'the man', holy: true}, UNSAID: Subject = {feet: () => [0, 0, 0]};
  const ABOVE = frameExact(0, [0, 1.5, 0], 3.6, 640, 0, 30, 34), W = 'He stands alone in the long hall and waits.', down = 'looks DOWN on a holy figure';
  t('NAMED holy, no flag: from above FAILS', has(lockOff({cam: ABOVE, subject: NAMED, t0: 0, t1: 3, why: W}).check(), 'FAIL', down));
  t('holy: false does not clear a holy subject', has(lockOff({cam: ABOVE, subject: FALSE_FLAG, holy: false, t0: 0, t1: 3, why: W}).check(), 'FAIL', down));
  t('only the REASON names Christ: from above FAILS', has(lockOff({cam: ABOVE, subject: {feet: () => [0, 0, 0], name: 'a man'}, t0: 0, t1: 3, why: 'We see how small Christ is in the crowd.'}).check(), 'FAIL', down));
  t('holy: true with no subject: from above FAILS', has(lockOff({cam: ABOVE, holy: true, t0: 0, t1: 3, why: W}).check(), 'FAIL', down));
  t('nobody said who he is: a WARN asks', has(lockOff({cam: frameExact(0, [0, 1.5, 0], 3.6, 640, 0, -4, 34), subject: UNSAID, t0: 0, t1: 3, why: W}).check(), 'WARN', 'nobody has said'));
  t('namesHoly: names, accents, titles; not everyday words', ['Jesus', 'JESUS', 'Jésus', 'St. Nicholas', 'the Lord', 'then the Teacher sat', 'disciples', 'the Son of Man'].every(namesHoly) && !['the servant', 'he made his mark', 'the eve of the feast', 'a teacher of boys', undefined].some(namesHoly));
  t('a pull-out that STARTS from above on a holy figure FAILS', has(pullOut({detail: [0, 1.5, 0], detailH: 0.5, whole: [0, 1.2, 0], wholeH: 4, elev0: 40, elev1: 2, subject: NAMED, t0: 0, t1: 7, why: W}).check(), 'FAIL', down));
  t('a tilt from a camera above a holy figure FAILS', has(tiltUp({pos: [0, 4, 4], from: [0, 0.5, 0], to: [0, 3, 0], subject: NAMED, t0: 0, t1: 3, why: W}).check(), 'FAIL', down));
  t('a holy push of 1.0 s FAILS (1.2 s or more)', has(pushIn({subject: NAMED, H0: 3.6, H1: 3.4, word: 2, seconds: 0.7, t0: 0, t1: 4, why: W}).check(), 'FAIL', 'punch-in on a holy figure'));
  t('a holy arc of 20 degrees FAILS, 15 passes', has(arcSmall({subject: NAMED, H: 3.6, yaw0: -10, sweep: 20, t0: 0, t1: 4, why: W}).check(), 'FAIL', 'round a holy figure') && arcSmall({subject: NAMED, H: 3.6, yaw0: -7, sweep: 15, t0: 0, t1: 4, why: W}).check().ok);
  const loud = console.warn; console.warn = () => undefined;      // the refusals below also speak in the console; here only the counts matter
  for (const [a, b] of [[2, 2], [4, 1], [NaN, 3], [0, NaN], [0, Infinity], [0, 900]] as [number, number][]) {
    const rs = [followWalker({mode: 'behind', walker: WALKER, t0: a, t1: b, why: W}), pushIn({subject: STAND, H0: 3.6, H1: 3.1, word: 2, t0: a, t1: b, why: W}), craneUp({subject: STAND, t0: a, t1: b, why: W}), lockOff({cam: ABOVE, t0: a, t1: b, why: W}), panWith({mover: WALKER, pos: [2, 1.5, -9], t0: a, t1: b, why: W}), enterByDoor({door: [0, 1.4, -12], doorW: 1.3, subject: STAND, t0: a, t1: b, why: W})];
    t(`times ${a} to ${b}: a plain FAIL and a still camera, no crash`, rs.every((r) => { const q = r.check(), c = r.camAt(1); return !q.ok && q.issues.some((i) => /real numbers|t1 must be later|not frames/.test(i.what)) && c.pos.every(Number.isFinite); }));
  }
  console.warn = loud;
  t('a size that is not a number FAILS in plain words', has(pushIn({subject: STAND, H0: NaN, H1: 3, word: 2, t0: 0, t1: 4, why: W}).check(), 'FAIL', 'not a number'));
  t('a follow of someone who stands still FAILS', has(followWalker({mode: 'behind', walker: STAND, t0: 0, t1: 4, why: W}).check(), 'FAIL', 'nobody walks'));
  t('behind a walker who comes TOWARD that camera FAILS', has(followWalker({mode: 'behind', walker: {feet: (x) => [0, 0, -1 * x], name: 'm', holy: false}, dir: [0, 0, 1], t0: 0, t1: 4, why: W}).check(), 'FAIL', 'wrong side'));
  t('a column on the line to him WARNS, and not when it is drawn in front', has(lockOff({cam: frameExact(0, [0, 1.5, 0], 3.6, 640, 0, 0, 34), subject: {...UNSAID, holy: false}, t0: 0, t1: 3, why: W}).check({blocks: [{at: [0, 1.4, 3], r: 0.3, name: 'a column'}]}), 'WARN', 'stands between') && !has(lockOff({cam: frameExact(0, [0, 1.5, 0], 3.6, 640, 0, 0, 34), subject: {...UNSAID, holy: false}, t0: 0, t1: 3, why: W}).check({blocks: [{at: [0, 1.4, 3], r: 0.3, name: 'a column', front: true}]}), 'WARN', 'stands between'));
  t('a pull-out that ends behind a wall FAILS', has(pullOut({detail: [0, 1.5, 0], whole: [0, 1.2, 0], wholeH: 5, t0: 0, t1: 8, subject: {...UNSAID, holy: false}, why: W}).check({walls: [wallBox([-3, 1.8], [3, 1.8], 3, 0.2, 'a wall')]}), 'FAIL', 'a wall'));
  t('no reason given at all: a plain FAIL, no crash', has(lockOff({cam: ABOVE, t0: 0, t1: 3, why: undefined as never}).check(), 'FAIL', 'has no reason'));
}

console.log(`qa_recipes: ${fail ? 'FAIL' : 'PASS'}: ${pass} checks passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
