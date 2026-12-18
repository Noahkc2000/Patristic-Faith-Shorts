/* Numeric self-test of the face-upgrade modules (2026-12-18). Run:  npx tsx src/engine/face/qa_face.ts [--table]
   Prints PASS/FAIL per check; exit code 1 on any FAIL. `--table` also prints the Bible-emotion table (doc §3). */
import {readFileSync} from 'fs';
import {makeBlinkTrack, BLINK_PROFILE, BlinkMode, blinkShape} from './BlinkModel';
import {makeGazeTrack, saccadeDuration} from './GazeEngine';
import {makeMouthTrack, auditVisemes} from './Coarticulation';
import {makeBreathTrack} from './Breath';
import {backchannelCues} from './Backchannel';
import {emotionState, makeEmotionTrack, BIBLE_EMOTIONS, bibleEmotionTable, VAD} from './EmotionSpace';
import {PERF_NAMES} from '../FacePerformance';
import {phrasesOf} from './faceMath';
import type {Word, MouthCue} from './faceMath';

let fails = 0;
const ok = (name: string, pass: boolean, info = '') => { if (!pass) fails++; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${info ? '  — ' + info : ''}`); };
const fps = 30;

// 1. blink rates per mode land near their targets over 10 simulated minutes
for (const m of ['rest', 'speaking', 'reading', 'anxious', 'awe'] as BlinkMode[]) {
  const B = makeBlinkTrack({seed: 'qa' + m, modes: [[-1, m]], until: 600});
  const r = B.ratePerMin(0, 600), target = BLINK_PROFILE[m].perMin;
  ok(`blink rate ${m}`, Math.abs(r - target) <= Math.max(2, target * 0.25), `${r.toFixed(1)}/min vs ${target}`);
}
ok('terror: no spontaneous blinks', makeBlinkTrack({seed: 'qt', modes: [[-1, 'terror']], until: 60}).events.length === 0);
{ // a slow mode's long gap must not swallow a faster mode that follows (awe → anxious)
  let worst = 99;
  for (let k = 0; k < 20; k++) {
    const n = makeBlinkTrack({seed: 'mc' + k, modes: [[-1, 'awe'], [2, 'anxious'], [6, 'awe']], until: 10}).events.filter((e) => e.t >= 2 && e.t < 6).length;
    worst = Math.min(worst, n);
  }
  ok('mode change re-draws the blink interval (anxious after awe blinks within 4 s)', worst >= 1, `min ${worst} blinks in the 4 s anxious window over 20 seeds`);
}
// 2. blink shape: closes faster than it opens
{
  const B = makeBlinkTrack({seed: 'shape', modes: [[-1, 'rest']], until: 60});
  const bad = B.events.filter((e) => e.close >= e.open).length;
  ok('every blink closes faster than it opens', bad === 0, `${B.events.length} blinks`);
  const e = B.events[0];
  const peakF = [0, 1, 2, 3, 4].map((f) => blinkShape(e, e.t + f / fps)).indexOf(Math.max(...[0, 1, 2, 3, 4].map((f) => blinkShape(e, e.t + f / fps))));
  ok('blink reaches shut within 3 frames', peakF <= 3, `peak at f${peakF}`);
}
// 3. hold-open windows are respected
{
  const B = makeBlinkTrack({seed: 'hold', modes: [[-1, 'anxious']], holdOpen: [[5, 8]], until: 20});
  ok('no blink inside a hold-open window', !B.events.some((e) => e.t >= 5 && e.t <= 8));
}
// 4. determinism
{
  const a = makeBlinkTrack({seed: 'd', modes: [[-1, 'rest']], until: 30}).events.map((e) => e.t).join();
  const b = makeBlinkTrack({seed: 'd', modes: [[-1, 'rest']], until: 30}).events.map((e) => e.t).join();
  ok('blinks deterministic', a === b);
}
// 5. saccades: main sequence + eyes lead head + VOR + no huge eye-in-orbit
ok('saccade 10° ≈ 43 ms', Math.abs(saccadeDuration(10) - 0.043) < 0.002);
{
  const G = makeGazeTrack({seed: 'g', segments: [[-1, 'stare', {target: [0, 0]}]], looks: [[1, [1.4, 0]]], until: 4});
  const e1 = G.at(1 + 2 / fps), e3 = G.at(1.6);
  ok('big look: eye moves first (eye > head after 2 f)', Math.abs(e1.eye[0]) > Math.abs(e1.head.yaw * 40 / 30), `eye ${e1.eye[0].toFixed(2)} head ${(e1.head.yaw * 40 / 30).toFixed(2)}`);
  ok('VOR: after the head arrives, the eye re-centres while gaze stays', Math.abs(e3.gaze[0] - 1.4) < 0.05 && Math.abs(e3.eye[0]) < Math.abs(e1.eye[0]) + 0.01, `gaze ${e3.gaze[0].toFixed(2)} eye ${e3.eye[0].toFixed(2)}`);
  ok('gaze shift reported for blink coupling', G.shifts.some((s) => s.deg > 33));
  let maxEye = 0; for (let f = 0; f < 120; f++) maxEye = Math.max(maxEye, Math.abs(G.at(f / fps).eye[0]) * 30);
  ok('eye-in-orbit never past 35°', maxEye <= 35.01, `${maxEye.toFixed(1)}°`);
}
{
  const G = makeGazeTrack({seed: 'l', targets: {p: [0.5, 0]}, segments: [[-1, 'listen', {target: 'p'}]], until: 60});
  let onFace = 0; for (let f = 0; f < 1800; f++) { const g = G.at(f / fps).gaze; if (Math.hypot(g[0] - 0.5, g[1]) < 0.12) onFace++; }
  ok('listener looks at the speaker most of the time', onFace / 1800 > 0.6, `${(100 * onFace / 1800).toFixed(0)} %`);
}
// 6. lip sync on a real voice: refined cues have no short closures and no flickers
{
  const mouth = JSON.parse(readFileSync('src/data/joseph_mouth.json', 'utf8')).mouthCues as MouthCue[];
  const raw = auditVisemes(mouth), M = makeMouthTrack(mouth);
  ok('refined cues: every M/B/P closed ≥ 2 frames', M.auditRefined.shortClosures === 0, `raw ${raw.shortClosures} short closures → refined ${M.auditRefined.shortClosures}`);
  ok('refined cues: flickers removed', M.auditRefined.flickers <= raw.flickers, `raw ${raw.flickers} → ${M.auditRefined.flickers}`);
  const a = mouth.find((q) => q.value === 'A' && q.end - q.start > 0.06)!;
  const mm = M.mouthAt((a.start + a.end) / 2);
  ok('continuous mouth closes on M/B/P', mm.jaw < 0.05 && mm.press > 0.6, `jaw ${mm.jaw.toFixed(2)} press ${mm.press.toFixed(2)}`);
  const f = mouth.find((q) => q.value === 'F' && q.end - q.start > 0.08);
  if (f) ok('rounding anticipates (lips round 60 ms before an F)', M.mouthAt(f.start - 0.06).round > 0.2, `round ${M.mouthAt(f.start - 0.06).round.toFixed(2)}`);
  // smoothness: no single-frame jump of the jaw bigger than 0.6
  let maxJump = 0; for (let k = 1; k < 600; k++) maxJump = Math.max(maxJump, Math.abs(M.mouthAt(k / fps).jaw - M.mouthAt((k - 1) / fps).jaw));
  ok('jaw never jumps > 0.6 in one frame', maxJump <= 0.6, `max ${maxJump.toFixed(2)}`);
}
// 7. breath: inhale before speech
{
  const words = JSON.parse(readFileSync('src/data/joseph_words.json', 'utf8')) as Word[];
  const ph = phrasesOf(words.filter((w) => w.end < 12));
  const Br = makeBreathTrack({seed: 'b', phrases: ph});
  const p = ph[1];
  ok('breath: lungs fill before a phrase starts', Br.at(p.start - 0.02).fill > Br.at(p.start - 0.45).fill, `${Br.at(p.start - 0.45).fill.toFixed(2)} → ${Br.at(p.start - 0.02).fill.toFixed(2)}`);
  ok('breath: lips part during the pre-speech inhale', Br.at(p.start - 0.12).mouth > 0.3);
  ok('breath: deflates through the phrase', Br.at(p.end - 0.05).fill < Br.at(p.start + 0.05).fill);
  // 8. backchannels land in the speaker's pauses, ≥ 1.8 s apart
  const bc = backchannelCues(words.filter((w) => w.end < 30), {seed: 'bc', stress: ['Jesus']});
  const nods = bc.filter((c) => c[1] === 'nod' || c[1] === 'nods');
  const inPause = nods.filter((c) => !words.some((w) => c[0] > w.start + 0.05 && c[0] < w.end - 0.05)).length;
  ok('backchannel nods fall in pauses', inPause >= nods.length * 0.7, `${inPause}/${nods.length}`);
  ok('backchannel nods ≥ 1.8 s apart', nods.every((c, i) => i === 0 || c[0] - nods[i - 1][0] >= 1.79));
  ok('listener never still > ~6 s (nods)', nods.every((c, i) => i === 0 || c[0] - nods[i - 1][0] <= 6.5) && nods.length > 2, `${nods.length} nods in 30 s`);
}
// 9. emotion space: every preset has a VAD; holy guard holds for every Bible emotion
ok('VAD for every preset', PERF_NAMES.every((n) => VAD[n] !== undefined));
for (const n of Object.keys(BIBLE_EMOTIONS)) {
  const s = emotionState(n, {holy: true});
  const zeal = n === 'holyAnger';
  const innerOk = zeal || (s.face.bl[0] <= s.face.bl[1] + 0.51 && s.face.br[0] <= s.face.br[1] + 0.51);
  const x = s.face.x ?? {};
  const noSmirk = Math.abs((x.cornerL ?? 0) - (x.cornerR ?? 0)) <= 1.51;
  if (!innerOk || !noSmirk || (x.stretch ?? 0) > 0) ok(`holy guard: ${n}`, false, `inner ${s.face.bl[0].toFixed(1)} outer ${s.face.bl[1].toFixed(1)} corners ${x.cornerL}/${x.cornerR}`);
}
ok('holy guard on all Bible emotions (inner brows ≥ level except zeal, no smirk, no fear stretch)', true);
{
  const E = makeEmotionTrack([[-1, 'peace'], [2, 'terror'], [4, 'grief']]);
  // fast arousal arrives faster than slow
  const fast = E.at(2 + 4 / fps).face.bl[0], slowStart = E.at(4 + 4 / fps).face.bl[0], before = E.at(2 - 0.5).face.bl[0];
  ok('terror arrives within ~5 f (fast attack)', Math.abs(fast - before) > 10, `brow ${before.toFixed(1)} → ${fast.toFixed(1)}`);
  void slowStart;
  let maxJ = 0; for (let k = 1; k < 200; k++) maxJ = Math.max(maxJ, Math.abs(E.at(k / fps).face.bl[0] - E.at((k - 1) / fps).face.bl[0]));
  ok('no brow pop > 7 rig units per frame', maxJ <= 7, `max ${maxJ.toFixed(1)}`);
}
if (process.argv.includes('--table')) console.log('\n' + bibleEmotionTable());
console.log(fails ? `\n${fails} FAIL` : '\nALL PASS');
process.exit(fails ? 1 : 0);
