/* SELF-TEST of the spectacle plan (Ultra T26).   npx tsx tools/qa_spectacle.ts [--say]
   Pure maths: every recipe is complete and fits its own time budget, the timing has the right shape (quiet beat, turn,
   peak on the word, held result), the curve never pops, the even pull-back really is even, and the check refuses what
   it must: two spectacles, no reason, too many layers, a wash-out, shake or a fast turn with a holy figure, a holy
   figure as the thing morphed, a result that runs past the end. */
import {SPECTACLE, SPECTACLE_BUDGET, SpectacleKind, SpectaclePlan, checkSpectacle, describeSpectacle, scaleRatio, scaleRevealCam, spectacleAt, spectacleCamera, spectacleSound, spectacleTimes, turnEase} from '../src/fx/spectacle/SpectaclePlan';

let pass = 0, fail = 0; const fails: string[] = [];
const ok = (c: boolean, what: string) => { if (c) pass++; else { fail++; fails.push(what); } };
const KINDS = Object.keys(SPECTACLE) as SpectacleKind[];
const has = (iss: {level: string; rule: string}[], rule: string, level = 'FAIL') => iss.some((i) => i.rule === rule && i.level === level);
const WHY = 'the stone is rolled away and the tomb is open';

/* 1. the recipes */
ok(KINDS.length === 5, 'five recipes');
for (const k of KINDS) {
  const R = SPECTACLE[k];
  ok(R.says.length > 20 && R.useWhen.length >= 3 && R.never.length >= 3, `${k}: says what it is, when to use it (3+) and when never (3+)`);
  ok(R.layers.length <= SPECTACLE_BUDGET.layers, `${k}: at most ${SPECTACLE_BUDGET.layers} layers at its peak`);
  ok(R.hold >= SPECTACLE_BUDGET.minHold, `${k}: the result is held 24 frames or more`);
  ok(R.turn[1] >= R.turn[0], `${k}: the reverent turn is not faster than the normal one`);
  ok(!/sub|boom|deep hit[^;]*yes/i.test(R.sound) || /no deep hit/i.test(R.sound), `${k}: its sound asks for no deep hit`);
  ok(R.camera.length > 20 && R.built.length > 10, `${k}: says what the camera does and where it is built`);
  for (const holy of [false, true]) {
    const p: SpectaclePlan = {kind: k, at: 20, why: WHY, holy}, T = spectacleTimes(p), len = T.end - T.t0, iss = checkSpectacle([p], {dur: 45});
    ok(len >= R.dur[0] - 1e-6 && len <= R.dur[1] + 1e-6, `${k}${holy ? ' (reverent)' : ''}: its own default timing fits its own budget (${len.toFixed(1)} s in ${R.dur[0]}-${R.dur[1]})`);
    ok(iss.filter((i) => i.level === 'FAIL').length === 0, `${k}${holy ? ' (reverent)' : ''}: the default plan passes the check (${iss.map((i) => i.rule).join(',')})`);
    ok(T.hush0 < T.turn0 && T.turn0 < T.peak && T.peak < T.held, `${k}: quiet beat, then the turn, then the peak, then the hold`);
    ok(Math.abs(T.peak - 20) < 1e-9, `${k}: the peak is ON the word`);
  }
}
ok(!SPECTACLE.morph.holySubject && !SPECTACLE.zoomThrough.holySubject && !SPECTACLE.transformation.holySubject, 'a holy figure is never morphed, zoomed through or transformed by an effect');

/* 2. the shape in time */
for (const k of KINDS) for (const holy of [false, true]) {
  const T = spectacleTimes({kind: k, at: 10, why: WHY, holy});
  let maxStep = 0, maxGlowStep = 0, prev = spectacleAt(T, T.t0 - 0.5), mono = true, maxHushDuringHold = 0;
  for (let f = 0; f <= (T.end - T.t0 + 1.5) * 30; f++) { const t = T.t0 - 0.5 + f / 30, s = spectacleAt(T, t);
    maxStep = Math.max(maxStep, Math.abs(s.k - prev.k)); maxGlowStep = Math.max(maxGlowStep, Math.abs(s.glow - prev.glow)); if (s.k < prev.k - 1e-9) mono = false;
    if (t >= T.peak) maxHushDuringHold = Math.max(maxHushDuringHold, s.hush); prev = s; }
  ok(spectacleAt(T, T.t0 - 0.2).k === 0 && spectacleAt(T, T.peak).k === 1 && spectacleAt(T, T.held + 2).k === 1, `${k}: nothing before, complete at the peak, stays complete`);
  ok(mono, `${k}: the change never runs backwards`);
  ok(maxStep < 0.13, `${k}${holy ? ' (reverent)' : ''}: the change never pops (largest step in one frame ${(maxStep * 100).toFixed(1)} %; a half-second morph is the quickest at 12.5 %)`);
  if (k !== 'morph') ok(maxStep < 0.075, `${k}${holy ? ' (reverent)' : ''}: every recipe but the morph changes under 7.5 % a frame (${(maxStep * 100).toFixed(1)} %)`);
  ok(maxGlowStep < (holy ? 0.2 : 0.3), `${k}${holy ? ' (reverent)' : ''}: the light pulse has no one-frame jump (${(maxGlowStep * 100).toFixed(0)} %)`);
  ok(spectacleAt(T, T.turn0).hush > 0.95 && maxHushDuringHold < 0.05, `${k}: the quiet beat is deepest as the turn starts and gone by the peak`);
  ok(spectacleAt(T, T.peak).glow > 0.95 && spectacleAt(T, T.peak + 1.2).glow < 0.05, `${k}: the pulse peaks on the word and is gone 1.2 s later`);
  ok(spectacleAt(T, T.turn0 + 0.03).k < 0.01 && 1 - spectacleAt(T, T.peak - 0.03).k < 0.01, `${k}: the turn starts and ends slowly`);
}
ok(turnEase(0) === 0 && turnEase(1) === 1 && Math.abs(turnEase(0.5) - 0.5) < 1e-9, 'the turn curve is symmetric');

/* 3. the even pull-back */
{ const keep: [number, number, number] = [0, 1.4, 0], detail = {pos: [0, 1.9, 4.6] as [number, number, number], target: [0, 1.5, 0] as [number, number, number], fov: 34}, wide = {pos: [-26, 37, 57] as [number, number, number], target: [57, -12, -96] as [number, number, number], fov: 54};
  const a = {t0: 1, t1: 3.4, detail, wide, keep}, d = (t: number) => { const c = scaleRevealCam(t, a); return Math.hypot(c.pos[0] - keep[0], c.pos[1] - keep[1], c.pos[2] - keep[2]); };
  ok(Math.abs(d(1) - d(0)) < 1e-9 && Math.abs(d(1) - Math.hypot(0, 0.5, 4.6)) < 1e-6, 'the pull-back starts exactly on the close view');
  const e = scaleRevealCam(3.4, a); ok(Math.hypot(e.pos[0] - wide.pos[0], e.pos[1] - wide.pos[1], e.pos[2] - wide.pos[2]) < 1e-6 && Math.abs(e.fov - 54) < 1e-9, 'and ends exactly on the wide view');
  let mono = true; for (let t = 1; t < 3.4; t += 0.05) if (d(t + 0.05) < d(t) - 1e-9) mono = false; ok(mono, 'the camera only moves away');
  // even in RATIO: the middle of the move is at the geometric middle of the two distances, not the arithmetic one
  const mid = d(2.2), geo = Math.sqrt(d(1) * d(3.4)), ari = (d(1) + d(3.4)) / 2;
  ok(Math.abs(mid - geo) / geo < 0.02 && mid < ari * 0.6, `half-way through, the camera is at the geometric middle (${mid.toFixed(1)} m; ${geo.toFixed(1)} m; a plain move would be at ${ari.toFixed(1)} m)`);
  ok(scaleRatio(detail, wide, keep) > 20, `the wide view shows many times more than the close one (${scaleRatio(detail, wide, keep).toFixed(0)} x)`);
  let jump = 0; for (let f = 0; f < 72; f++) { const c0 = scaleRevealCam(1 + f / 30, a), c1 = scaleRevealCam(1 + (f + 1) / 30, a); jump = Math.max(jump, Math.hypot(c1.pos[0] - c0.pos[0], c1.pos[1] - c0.pos[1], c1.pos[2] - c0.pos[2]) / d(1 + (f + 0.5) / 30)); }
  ok(jump < 0.12, `no frame moves the camera by more than 12 % of its distance (${(jump * 100).toFixed(1)} %)`); }

/* 4. the check refuses what it must */
const good: SpectaclePlan = {kind: 'lightReveal', at: 30, why: WHY, holy: true};
ok(checkSpectacle([good], {dur: 48}).length === 0, 'a sound plan passes with nothing to say');
ok(has(checkSpectacle([], {dur: 48}), 'NONE', 'WARN'), 'no spectacle at all: a warning, not a failure');
ok(has(checkSpectacle([good, {kind: 'morph', at: 40, why: WHY}], {dur: 48}), 'RARE'), 'two spectacles in one video are refused');
ok(has(checkSpectacle([{...good, why: 'cool'}], {dur: 48}), 'WHY'), 'a spectacle with no reason is refused');
ok(has(checkSpectacle([{...good, layers: ['rays', 'bloom', 'lift', 'sparks']}], {dur: 48}), 'LAYERS'), 'four layers at the peak are refused');
ok(has(checkSpectacle([{...good, flash: 0.45}], {dur: 48}), 'REVERENCE') && !has(checkSpectacle([{...good, holy: false, flash: 0.45}], {dur: 48}), 'FLASH'), 'a 0.45 flash is refused with a holy figure and allowed without');
ok(has(checkSpectacle([{...good, holy: false, flash: 0.7}], {dur: 48}), 'FLASH'), 'a wash-out is refused for anyone');
ok(has(checkSpectacle([{...good, shake: 4}], {dur: 48}), 'REVERENCE'), 'shake with a holy figure is refused');
ok(has(checkSpectacle([{...good, turn: 0.5}], {dur: 48}), 'REVERENCE'), 'a fast turn with a holy figure is refused');
ok(has(checkSpectacle([{kind: 'morph', at: 30, why: WHY, holySubject: true}], {dur: 48}), 'REVERENCE') && has(checkSpectacle([{kind: 'zoomThrough', at: 30, why: WHY, holySubject: true}], {dur: 48}), 'REVERENCE'), 'a holy figure as the thing morphed or zoomed through is refused');
ok(!has(checkSpectacle([{kind: 'lightReveal', at: 30, why: WHY, holy: true, holySubject: true}], {dur: 48}), 'REVERENCE'), 'light revealing a holy figure is allowed');
ok(has(checkSpectacle([{...good, hold: 0.4}], {dur: 48}), 'HOLD'), 'a result held under 24 frames is refused');
ok(has(checkSpectacle([{...good, at: 47.5}], {dur: 48}), 'END'), 'a result that runs past the end is refused');
ok(has(checkSpectacle([{...good, at: 1.0}], {dur: 48}), 'TIME'), 'a spectacle that would start before the video is refused');
ok(has(checkSpectacle([{...good, at: 6}], {dur: 48}), 'HOOK', 'WARN'), 'a spectacle inside the hook is warned about');
ok(has(checkSpectacle([good], {dur: 48, hero: 33}), 'HERO', 'WARN') && !has(checkSpectacle([good], {dur: 48, hero: 30.2}), 'HERO', 'WARN') && !has(checkSpectacle([good], {dur: 48, hero: 12}), 'HERO', 'WARN'), 'the spectacle sits ON the hero moment or well away from it');
ok(has(checkSpectacle([good], {dur: 48, busy: [27]}), 'CALM', 'WARN') && !has(checkSpectacle([good], {dur: 48, busy: [20]}), 'CALM', 'WARN'), 'another strong effect in the two seconds before is warned about');
ok(has(checkSpectacle([{kind: 'morph', at: 30, why: WHY, turn: 0.1, hold: 0.8}], {dur: 48}), 'TIME'), 'a spectacle too short for its recipe is refused');

/* 5. sound and camera hand-offs */
{ const S = spectacleSound(good), C = spectacleCamera(good), T = spectacleTimes(good);
  ok(S.thinTo - S.thinFrom >= 0.5 && S.peak === T.peak, 'the sound thins for half a second or more before the turn and peaks on the word');
  ok(C.arriveBy < T.peak && T.peak - C.arriveBy <= 4 / 30 + 1e-9 && C.holdUntil - T.peak >= 20 / 30 - 1e-9, 'the camera arrives 2 to 4 frames before the peak and then holds 20 frames'); }

if (process.argv.includes('--say')) for (const l of describeSpectacle()) console.log('  ' + l);
for (const f of fails) console.log('FAIL  ' + f);
console.log(`SPECTACLE: ${fail ? 'FAIL' : 'PASS'}  ${pass + fail} checks, ${fail} failed`);
process.exit(fail ? 1 : 0);
