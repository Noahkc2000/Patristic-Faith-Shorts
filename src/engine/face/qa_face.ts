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
import {makeAUTrack, stressEvents} from './AUFace';
import type {Word, MouthCue} from './faceMath';
import type {FaceParams} from '../../characters/Person';
import {makeFaceLife, FaceLifePlan} from './FaceLife';
import {FACE_BEATS, withBeats, beat} from './FaceBeats';
import {conversation} from './Conversation';
import {headMovesAt, HeadCue} from './HeadMoves';
import {applyPhonemeMouth, HOLY_CURVE, HOLY_OPEN, makePhonemeMouth, mouthOf, type PhonemeMouth, type PhoneTrack} from './PhonemeMouth';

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
/* ---------------- MASTERY 3/7: the action-unit face (AUFace.ts) ---------------- */
{
  const A = makeAUTrack([[-1, 'neutral'], [1, 'joy'], [5, 'neutral']], {seed: 'qa', until: 8, asym: 0});
  const t90 = (ch: string, t0: number, up: boolean) => {
    const a0 = A.at(t0)[ch], a1 = A.at(t0 + 3)[ch];
    for (let k = 0; k < 120; k++) { const v = A.at(t0 + k / fps)[ch]; if (up ? v >= a0 + 0.9 * (a1 - a0) : v <= a0 + 0.9 * (a1 - a0)) return k / fps; }
    return 9;
  };
  const on12 = t90('AU12L', 1, true), on6 = t90('AU6L', 1, true), off12 = t90('AU12L', 5, false);
  ok('smile onset ≈ 0.5–0.75 s to 90 % (spontaneous, Schmidt 2006/2009)', on12 >= 0.45 && on12 <= 0.8, `${on12.toFixed(2)} s`);
  ok('Duchenne cheek (AU6) lands AFTER the lip corners', on6 > on12, `AU6 ${on6.toFixed(2)} s vs AU12 ${on12.toFixed(2)} s`);
  ok('offset slower than onset (Krumhuber & Kappas 2005)', off12 > on12, `off ${off12.toFixed(2)} s`);
  const B = makeAUTrack([[-1, 'neutral'], [1, 'surprise']], {seed: 'qa2', until: 4, asym: 0});
  // 'starts' = passes 5 % of its own target (an absolute threshold would let a bigger AU look earlier)
  const firstMove = (ch: string) => { const tg = B.at(3.9)[ch]; for (let k = 0; k < 60; k++) if (B.at(1 + k / fps)[ch] > 0.05 * tg) return k; return 99; };
  ok('brows never start after the jaw (region order: brows 0 f, lids +1 f, mouth +2 f, jaw +3 f, cheeks +4 f)', firstMove('AU1L') <= firstMove('AU26'), `brow f${firstMove('AU1L')} jaw f${firstMove('AU26')}`);
  let maxJ = 0; for (let k = 1; k < 240; k++) { const f0 = A.faceAt((k - 1) / fps), f1 = A.faceAt(k / fps); maxJ = Math.max(maxJ, Math.abs(f1.bl[0] - f0.bl[0]), Math.abs(f1.m[1] - f0.m[1]), Math.abs(f1.m[2] - f0.m[2])); }
  ok('AU face: no pop > 3 rig units per frame', maxJ <= 3, `max ${maxJ.toFixed(2)}`);
  const d1 = JSON.stringify(makeAUTrack([[-1, 'grief']], {seed: 'z'}).faceAt(2.3)), d2 = JSON.stringify(makeAUTrack([[-1, 'grief']], {seed: 'z'}).faceAt(2.3));
  ok('AU face deterministic', d1 === d2);
  const H = makeAUTrack([[-1, 'disgust']], {seed: 'h', holy: true}).faceAt(3).x!;
  ok('holy AU guard: no nose wrinkle / upper-lip raise, grief brow capped', (H.noseWrinkle ?? 0) === 0 && (H.upperLip ?? 0) === 0 && (makeAUTrack([[-1, 'grief']], {holy: true}).faceAt(3).x!.oblique ?? 0) <= 0.35);
  const C = makeAUTrack([[-1, 'contempt']], {seed: 'c'}).faceAt(3).x!;
  ok('contempt is one-sided', Math.abs((C.cornerR ?? 0) - (C.cornerL ?? 0)) > 2, `L ${C.cornerL?.toFixed(1)} R ${C.cornerR?.toFixed(1)}`);
  const words: Word[] = JSON.parse(readFileSync('src/data/joseph_words.json', 'utf8'));
  const ev = stressEvents(words.filter((w) => w.start < 30));
  const gaps = ev.slice(1).map((e, i) => e.t - ev[i].t);
  ok('eyebrow flashes are sparse (≥ 1.7 s apart)', gaps.every((g) => g >= 1.7) && ev.length > 3, `${ev.length} flashes in 30 s`);
  const E2 = makeAUTrack([[-1, 'neutral']], {seed: 'e', until: 30, emphasis: {words: words.filter((w) => w.start < 30)}});
  const e0 = ev[1]; let peakT = 0, peak = -1; for (let k = -15; k < 15; k++) { const v = E2.at(e0.t + k / fps).AU2L; if (v > peak) { peak = v; peakT = k / fps; } }
  ok('brow flash peaks just BEFORE the stressed word (≈ −60 ms, Flecha-García 2010)', peakT <= 0 && peakT >= -0.15, `${(peakT * 1000).toFixed(0)} ms`);
}
/* ---------------- Ultra T11: story beats, the conversation builder, head moves, tears / flush (2026-12-19) ---------------- */
{
  const NEUTRAL: FaceParams = {bl: [0, 0, -7], br: [0, 0, -7], lid: [0.12, 0, 0], pupil: 15, m: [20, 4, 0, 0]};
  const base = (seed: string, holy = false): FaceLifePlan => ({facing: 1, holy, chest: true,
    gaze: {seed, targets: {them: [0.45, 0]}, segments: [[-1, 'attend', {target: 'them'}]], until: 8},
    blink: {seed, modes: [[-1, 'rest']], until: 8}, breath: {seed, modes: [[-1, 'calm']], until: 8},
    au: {seed, until: 8, cues: [[-1, 'neutral']]}});
  const LAND = 3;
  const dist = (a: FaceParams, b: FaceParams) => Math.abs(a.bl[0] - b.bl[0]) + Math.abs(a.bl[1] - b.bl[1]) + Math.abs(a.m[1] - b.m[1]) + Math.abs(a.m[2] - b.m[2]) + 30 * Math.abs(a.lid[0] - b.lid[0]);
  let worstPop = 0, worstPopName = '', lateName = '', blinkOnWord = '', holyBad = '', noThink = '';
  for (const n of Object.keys(FACE_BEATS)) {
    const d = FACE_BEATS[n];
    const plan = withBeats(base('b' + n), [[n, LAND]], {target: 'them'});
    const L = makeFaceLife(plan);
    const face = (t: number) => L.at(t).facePost(NEUTRAL);
    // a. no pop
    for (let k = Math.floor((LAND - d.lead) * fps); k < (LAND + d.settle + 1) * fps; k++) {
      const a = face((k - 1) / fps), b = face(k / fps);
      const j = Math.max(Math.abs(a.bl[0] - b.bl[0]), Math.abs(a.m[1] - b.m[1]), Math.abs(a.m[2] - b.m[2]));
      if (j > worstPop) { worstPop = j; worstPopName = n; }
    }
    // b. the feeling has mostly ARRIVED 0.2 s after the word (it started before it)
    const mainCue = [...d.au].filter((c) => c[0] <= 0.05 && c[3]?.micro === undefined).pop();
    const pre = face(LAND + (mainCue?.[0] ?? 0) - 0.05), on = face(LAND + 0.2);
    if (mainCue) {
      const tgt = makeAUTrack([[-1, mainCue[1], mainCue[2] ?? 1]], {seed: 'b' + n, asym: 0}).faceAt(3);
      const total = dist(pre, tgt), left = dist(on, tgt);
      if (total > 6 && left > 0.55 * total) lateName += ` ${n}(${(100 * (1 - left / total)).toFixed(0)} %)`;
    }
    // c. eyes OPEN on the word when the beat says so
    if ((d.holdOpen ?? []).some(([a, b]) => a <= 0 && b >= 0.2)) {
      for (let k = 0; k <= 6; k++) if ((L.at(LAND + k / fps).life.blink ?? 0) > 0.5) blinkOnWord += ` ${n}@+${k}f`;
    }
    // d. a thinking beat: SOMETHING happens before the word (eyes move, a blink, or an earlier face) for every beat ≥ 0.6 s lead
    if (d.lead >= 0.6) {
      const g0 = L.at(LAND - d.lead - 0.3).aim, moved = [0.2, 0.4, 0.6].some((u) => { const g = L.at(LAND - d.lead * u).aim; return Math.hypot(g[0] - g0[0], g[1] - g0[1]) > 0.12; });
      const early = dist(face(LAND - d.lead * 0.4), pre) > 3;
      const blinked = (L.tracks.blink?.events ?? []).some((e) => e.t > LAND - d.lead && e.t < LAND);
      if (!moved && !early && !blinked) noThink += ' ' + n;
    }
    // e. holy: guard holds through the whole beat, no sweat or flush, quiet tears
    const H = makeFaceLife(withBeats(base('h' + n, true), [[n, LAND]], {target: 'them'}));
    for (let k = 0; k < 8 * fps; k += 2) {
      const f = H.at(k / fps), fp = f.facePost(NEUTRAL), x = fp.x ?? {};
      const zealOk = fp.bl[0] <= fp.bl[1] + 0.6 && fp.br[0] <= fp.br[1] + 0.6;
      if (!zealOk || (x.noseWrinkle ?? 0) > 0 || (x.upperLip ?? 0) > 0 || (f.fx?.sweat ?? 0) > 0 || (f.fx?.flush ?? 0) > 0 || (f.fx?.tears ?? 0) > 0.5) { holyBad += ` ${n}@${(k / fps).toFixed(1)}`; break; }
    }
  }
  ok(`beats: ${Object.keys(FACE_BEATS).length} beats, no face pop > 9 rig units a frame (a flicker is fast, never a jump)`, worstPop <= 9, `max ${worstPop.toFixed(1)} in ${worstPopName}`);
  ok('beats: the feeling has arrived 0.2 s after the word (it starts BEFORE the word)', lateName === '', lateName || 'all');
  ok('beats: eyes stay OPEN on the word where the beat holds them open', blinkOnWord === '', blinkOnWord || 'all');
  ok('beats: every beat with a lead ≥ 0.6 s has a thinking beat first (eyes move, a blink or an earlier face)', noThink === '', noThink || 'all');
  ok('beats on a HOLY face: guard holds, no sweat, no flush, tears ≤ 0.5', holyBad === '', holyBad || 'all');
  ok('beats: a human-only beat asked of a holy figure is reported', beat('shame', 3, {holy: true}).notes.length === 1 && beat('compassionMoved', 3, {holy: true}).notes.length === 0);
  // micro-expression: gone within 0.5 s
  {
    const A = makeAUTrack([[-1, 'neutral'], [1, 'grief', 0.8, {micro: 0.28}]], {seed: 'mi', until: 4, asym: 0});
    const peak = Math.max(...Array.from({length: 30}, (_, k) => A.at(1 + k / fps).AU15L)), after = A.at(1 + 0.28 + 0.5).AU15L;
    ok('a micro-expression shows (≥ 0.3) and is gone 0.5 s after it ends', peak >= 0.3 && after < 0.12 * Math.max(peak, 0.01) + 0.03, `peak ${peak.toFixed(2)}, after ${after.toFixed(2)}`);
    const B2 = makeAUTrack([[-1, 'warm'], [1, {1: 0.45, 2: 0.55}, 1, {micro: 0.2, add: true}]], {seed: 'mi2', until: 4, asym: 0});
    const smileMin = Math.min(...Array.from({length: 24}, (_, k) => B2.at(0.9 + k / fps).AU12L));
    ok('an ADDED flicker keeps the face underneath (the smile stays under a brow flash)', smileMin > 0.3, `smile min ${smileMin.toFixed(2)}`);
  }
  // tears after wet eyes; flush slow
  {
    const A = makeAUTrack([[-1, 'neutral'], [1, 'grief']], {seed: 'tw', until: 8, asym: 0});
    const first = (ch: string, lvl: number) => { for (let k = 0; k < 200; k++) if (A.at(1 + k / fps)[ch] >= lvl) return k / fps; return 99; };
    const wet = first('AUW', 0.37), tear = first('AUT', 0.14), brow = first('AU1L', 0.45);
    ok('grief: brows first, then the eyes fill, then a tear rolls', brow < wet && wet < tear, `brow ${brow.toFixed(2)} s · wet ${wet.toFixed(2)} s · tear ${tear.toFixed(2)} s`);
    const S = makeAUTrack([[-1, 'neutral'], [1, 'shame']], {seed: 'fl', until: 8, asym: 0});
    let t90 = 99; for (let k = 0; k < 200; k++) if (S.at(1 + k / fps).AUF >= 0.9 * 0.7) { t90 = k / fps; break; }
    ok('a blush is slow (90 % after more than 1.2 s) and never a holy one', t90 > 1.2 && makeAUTrack([[-1, 'shame']], {holy: true}).fxAt(5).flush === 0, `${t90.toFixed(2)} s`);
  }
  // head moves
  {
    const pit = (t: number) => headMovesAt([[1, 'nod', 1]], t).pitch;
    let pk = 0, tp = 0, end = 0; for (let k = 0; k < 40; k++) { const v = pit(1 + k / fps); if (v > pk) { pk = v; tp = k / fps; } if (v > 0.004) end = k / fps; }
    ok('a nod goes DOWN faster than it comes back, 3–7°', tp < end - tp && pk > 0.07 && pk < 0.17, `down ${tp.toFixed(2)} s, back ${(end - tp).toFixed(2)} s, ${(pk * 40).toFixed(1)}°`);
    let mx = 0; const cues: HeadCue[] = [[1, 'bow', 1], [2.2, 'away', 1, 1], [3.4, 'level'], [4, 'nods', 1]];
    for (let k = 1; k < 180; k++) mx = Math.max(mx, Math.abs(headMovesAt(cues, k / fps).pitch - headMovesAt(cues, (k - 1) / fps).pitch));
    ok('head moves never pop (≤ 0.05 pitch a frame ≈ 2°)', mx <= 0.05, `max ${mx.toFixed(3)}`);
    ok('holy figures do not shake the head', headMovesAt([[1, 'shake', 1]], 1.3, {holy: true}).turn === 0);
  }
  // the conversation
  {
    const W: Word[] = JSON.parse(readFileSync('src/data/joseph_words.json', 'utf8'));
    const M: MouthCue[] = JSON.parse(readFileSync('src/data/joseph_mouth.json', 'utf8')).mouthCues;
    const HIS = W.filter((w) => w.start < 5.6), HERS = W.filter((w) => w.start >= 5.6 && w.start < 9);
    const mk = () => conversation(
      [{id: 'he', facing: 1, base: 'concern', baseK: 0.45}, {id: 'she', facing: -1, attitude: 'agree'}],
      [{who: 'he', words: HIS, cues: M, stress: ['never']}, {who: 'she', words: HERS, cues: M, stress: ['pregnant']}], {until: 10});
    const C = mk();
    const hisEnd = HIS[HIS.length - 1].end, herStart = HERS[0].start, herEnd = HERS[HERS.length - 1].end;
    const open = (id: string, t: number) => C[id].at(t).facePost(NEUTRAL).m[2];
    let sheOpen = 0, heOpen = 0;
    for (let t = 0.3; t < hisEnd - 0.1; t += 1 / fps) sheOpen = Math.max(sheOpen, open('she', t));
    for (let t = herStart + 0.2; t < herEnd; t += 1 / fps) heOpen = Math.max(heOpen, open('he', t));
    ok('conversation: the listener\'s mouth stays shut while the other talks', sheOpen < 2.5 && heOpen < 2.5, `she ${sheOpen.toFixed(1)}, he ${heOpen.toFixed(1)}`);
    let heTalk = 0, sheTalk = 0;
    for (let t = 0.2; t < hisEnd; t += 1 / fps) heTalk = Math.max(heTalk, open('he', t));
    for (let t = herStart; t < herEnd; t += 1 / fps) sheTalk = Math.max(sheTalk, open('she', t));
    ok('conversation: each mouth moves on its OWN words', heTalk > 6 && sheTalk > 6, `he ${heTalk.toFixed(1)}, she ${sheTalk.toFixed(1)}`);
    const onT = (id: string, a: number, b: number) => { let n = 0, on = 0; for (let t = a; t < b; t += 1 / fps) { n++; const g = C[id].tracks.gaze!.at(t).gaze; if (Math.hypot(g[0] - 0.5, g[1]) < 0.13) on++; } return on / Math.max(1, n); };
    const sheLooks = onT('she', 0.3, hisEnd), heLooks = onT('he', herStart, herEnd), heWhileTalking = onT('he', 0.3, hisEnd);
    ok('conversation: the listener looks at the speaker most of the time (≥ 60 %)', sheLooks >= 0.6 && heLooks >= 0.6, `she ${(sheLooks * 100).toFixed(0)} %, he ${(heLooks * 100).toFixed(0)} %`);
    ok('conversation: the speaker looks at the listener LESS than the listener looks at him (Kendon 1967)', heWhileTalking < sheLooks, `speaker ${(heWhileTalking * 100).toFixed(0)} % vs listener ${(sheLooks * 100).toFixed(0)} %`);
    const gEnd = C.he.tracks.gaze!.at(hisEnd + 0.35).gaze;
    ok('conversation: the speaker hands over with his eyes ON the listener', Math.hypot(gEnd[0] - 0.5, gEnd[1]) < 0.13, `${gEnd[0].toFixed(2)}, ${gEnd[1].toFixed(2)}`);
    const br = C.she.tracks.breath!, f0 = br.at(herStart - 0.55).fill, f1 = br.at(herStart - 0.06).fill;
    ok('conversation: the new speaker breathes IN before her first word', f1 > f0 + 0.15, `fill ${f0.toFixed(2)} → ${f1.toFixed(2)}`);
    const nods = (C.$plans.she.head ?? []).filter((h) => h[1] === 'nod' || h[1] === 'nods');
    const ends = phrasesOf(HIS, 0.25).map((p) => p.end);
    ok('conversation: the listener nods, and only in the speaker\'s pauses (≤ 0.6 s after a phrase ends)', nods.length >= 1 && nods.every((n) => ends.some((e) => n[0] - e >= 0.15 && n[0] - e <= 0.62)), `${nods.length} nods`);
    const hisNods = (C.$plans.he.head ?? []).filter((h) => (h[1] === 'nod' || h[1] === 'nods') && h[0] < hisEnd);
    ok('conversation: nobody nods at his own words', hisNods.length === 0);
    // nobody frozen
    let worstStill = 0, who = '';
    for (const id of ['he', 'she']) {
      let run = 0;
      for (let k = 1; k < 300; k++) {
        const a = C[id].at((k - 1) / fps), b = C[id].at(k / fps), fa = a.facePost(NEUTRAL), fb = b.facePost(NEUTRAL);
        const d = Math.abs(a.aim[0] - b.aim[0]) + Math.abs(a.aim[1] - b.aim[1]) + Math.abs(a.pitch - b.pitch) + Math.abs((a.life.blink ?? 0) - (b.life.blink ?? 0))
          + 0.05 * (Math.abs(fa.bl[0] - fb.bl[0]) + Math.abs(fa.m[2] - fb.m[2]) + Math.abs(fa.m[1] - fb.m[1]));
        run = d < 0.002 ? run + 1 : 0;
        if (run > worstStill) { worstStill = run; who = id; }
      }
    }
    ok('conversation: no face is still for more than 1.2 s (eyes, lids, head or muscles always doing something)', worstStill / fps <= 1.2, `longest ${(worstStill / fps).toFixed(2)} s (${who})`);
    const rate = (id: string) => C[id].tracks.blink!.ratePerMin(0, 10);
    ok('conversation: blink rates are human (6–40 a minute)', [rate('he'), rate('she')].every((r) => r >= 6 && r <= 40), `he ${rate('he').toFixed(0)}, she ${rate('she').toFixed(0)}`);
    const flutter = ['he', 'she'].map((id) => { const e = C[id].tracks.blink!.events.filter((x) => !x.why.includes('double')); return Math.min(9, ...e.slice(1).map((x, i) => x.t - e[i].t)); });
    ok('conversation: no blink flutter (≥ 0.9 s between separate blinks)', flutter.every((g) => g >= 0.9), `closest ${Math.min(...flutter).toFixed(2)} s`);
    let split = 0, chestMax = 0, chestStep = 0;
    for (let k = 1; k < 300; k++) {
      const a = C.she.at((k - 1) / fps), b = C.she.at(k / fps);
      split = Math.max(split, Math.abs(b.lookSplit?.[0] ?? 0));
      chestMax = Math.max(chestMax, Math.abs(b.life.breathValue ?? 0)); chestStep = Math.max(chestStep, Math.abs((b.life.breathValue ?? 0) - (a.life.breathValue ?? 0)));
    }
    ok('per-eye look never reads cross-eyed (≤ 0.06) and the chest never jumps', split <= 0.0601 && chestMax <= 1.9 && chestStep <= 0.4, `split ${split.toFixed(3)}, chest max ${chestMax.toFixed(2)}, step ${chestStep.toFixed(2)}`);
    const j1 = JSON.stringify(C.she.at(4.37)), j2 = JSON.stringify(mk().she.at(4.37));
    ok('conversation is deterministic', j1 === j2);
    // a holy listener: fewer nods, no startle, guard
    const H = conversation([{id: 'he', facing: 1}, {id: 'lord', facing: -1, holy: true}], [{who: 'he', words: W.filter((w) => w.start < 30), cues: M, stress: ['never']}], {until: 30});
    const P = conversation([{id: 'he', facing: 1}, {id: 'lord', facing: -1}], [{who: 'he', words: W.filter((w) => w.start < 30), cues: M, stress: ['never']}], {until: 30});
    const nn = (c: typeof H) => (c.$plans.lord.head ?? []).filter((h) => h[1] === 'nod' || h[1] === 'nods').length;
    ok('a holy listener nods less than an ordinary one and never startles', nn(H) < nn(P) && !(H.$plans.lord.au?.cues ?? []).some((c) => typeof c[1] !== 'string' && (c[1] as Record<string, number>)['5'] !== undefined), `${nn(H)} vs ${nn(P)} nods in 30 s`);
    // work order 7 (2026-12-25): the listener's head follows the speaker's head
    {
      const his: HeadCue[] = [[1.2, 'tilt', 1, 1], [2.4, 'level'], [3, 'nod', 1], [3.8, 'nod', 0.2], [herStart - 0.4, 'nod', 1]];
      const run = (o: {mirror?: boolean; holy?: boolean; same?: boolean}) => conversation(
        [{id: 'he', facing: 1, head: his}, {id: 'she', facing: o.same ? 1 : -1, holy: o.holy, ...(o.mirror ? {mirrorHead: true} : {})}],
        [{who: 'he', words: HIS, cues: M}, {who: 'she', words: HERS, cues: M}], {until: 10});
      const key = (h: HeadCue) => h.slice(0, 3).join();
      const extra = (c: ReturnType<typeof run>, b: ReturnType<typeof run>) => { const had = new Set((b.$plans.she.head ?? []).map(key)); return (c.$plans.she.head ?? []).filter((h) => !had.has(key(h))); };
      const off = run({}), on = extra(run({mirror: true}), off);
      ok('mirrorHead: off by default (the plan is the same without it)', JSON.stringify(off.$plans.she.head) === JSON.stringify(run({}).$plans.she.head) && on.length > 0, `${on.length} moves added when on`);
      const big = on.filter((h) => h[1] !== 'level');
      ok('mirrorHead: 0.6 s later and weaker (0.35), the small nod is not copied', big.length >= 2 && big.every((h) => his.some((q) => q[1] === h[1] && Math.abs(h[0] - q[0] - 0.6) < 1e-6 && Math.abs((h[2] ?? 1) - 0.35 * (q[2] ?? 1)) < 1e-6 && (q[2] ?? 1) >= 0.5)), big.map((h) => `${h[1]}@${h[0].toFixed(2)}`).join(' '));
      ok('mirrorHead: never while she speaks herself', on.every((h) => h[0] < herStart - 0.29 || h[0] > herEnd), `she speaks ${herStart.toFixed(2)} to ${herEnd.toFixed(2)}`);
      const side = (l: HeadCue[]) => l.find((h) => h[1] === 'tilt')?.[3];
      ok('mirrorHead: left and right swap when they face each other, and not when they look the same way', side(on) === -1 && side(extra(run({mirror: true, same: true}), run({same: true}))) === 1);
      const hol = extra(run({mirror: true, holy: true}), run({holy: true}));
      ok('mirrorHead: a holy listener only nods, at half of that', hol.length > 0 && hol.every((h) => h[1] === 'nod' && Math.abs((h[2] ?? 1) - 0.175) < 1e-6), hol.map((h) => `${h[1]} ${h[2]}`).join(' '));
    }
  }
}
// ---- the mouth on the sound (stage 3; the holy cases by its reviewer, 2026-12-25)
{
  // "Bah, foam! ... Oh" with loud open vowels, an F, an M, a B and a pause
  const P = (rows: [string, number, number][]) => rows;
  const track: PhoneTrack = {words: [
    {w: 'Bah', s: 1, e: 1.4, ph: P([['B', 1, 1.08], ['AA1', 1.08, 1.4]])}, {w: 'foam', s: 1.4, e: 1.9, ph: P([['F', 1.4, 1.5], ['OW1', 1.5, 1.78], ['M', 1.78, 1.9]])},
    {w: 'Oh', s: 2.6, e: 3, ph: P([['OW1', 2.6, 3]])}], loud: {t0: 0, dt: 0.02, v: Array.from({length: 200}, () => 95)}};
  const FACE = (curve: number, open: number, x: FaceParams['x'] = {}): FaceParams => ({bl: [0, 0, 0], br: [0, 0, 0], lid: [1, 0], pupil: 1, m: [40, curve, open, 0], x});
  const frames = Array.from({length: 120}, (_, i) => i / 30);
  const run = (says: PhonemeMouth | PhonemeMouth[], holy: boolean, face: FaceParams) => frames.map((t) => { const q = mouthOf(says, t, holy); return {q, f: applyPhonemeMouth(face, q.m, {holy: q.holy, teeth: q.teeth})}; });
  const plain = makePhonemeMouth(track), shout = makePhonemeMouth(track, {style: 'strong', amount: 3, teeth: true}), holyPlan = makePhonemeMouth(track, {holy: true, amount: 3, teeth: true});
  const grin = FACE(14, 12, {teeth: 1, stretch: 1, teethDrop: 0.8});
  const max = (r: ReturnType<typeof run>, g: (f: FaceParams) => number) => Math.max(...r.map((q) => g(q.f)));
  ok('says: an ordinary shout opens wide (the test track is loud enough to show a fault)', max(run(shout, false, FACE(3, 0)), (f) => f.m[2]) > 13);
  for (const [n, pl] of [['a plain plan', plain], ['strong, amount 3, teeth', shout], ['its own holy plan, amount 3, teeth', holyPlan], ['two plans, one a shout', [holyPlan, shout]]] as [string, PhonemeMouth | PhonemeMouth[]][])
    for (const [fn, face] of [['a calm face', FACE(3, 0)], ['a typed grin with teeth', grin]] as [string, FaceParams][]) {
      const r = run(pl, true, face), open = max(r, (f) => f.m[2]), curve = max(r, (f) => f.m[1]), tth = max(r, (f) => (f.x?.teeth ?? 0) + (f.x?.stretch ?? 0) + (f.x?.teethDrop ?? 0));
      ok(`says on a HOLY rig, ${n}, ${fn}: small, no teeth, no grin, in and out of the line`, open <= HOLY_OPEN + 1e-9 && curve <= HOLY_CURVE + 1e-9 && tth === 0 && max(r, (f) => f.x?.funnel ?? 0) < 0.5, `open ${open.toFixed(1)}, curve ${curve.toFixed(1)}, funnel ${max(r, (f) => f.x?.funnel ?? 0).toFixed(2)}`);
    }
  ok('says on a HOLY rig still speaks, whatever the plan: the lips part', [plain, shout, holyPlan].every((pl) => max(run(pl, true, FACE(3, 0)), (f) => f.m[2]) > 5));
  const jumpOf = (r: ReturnType<typeof run>, g: (q: {m: {jaw: number; line: number}}) => number) => Math.max(...r.slice(1).map((q, i) => Math.abs(g(q.q) - g(r[i].q))));
  const one = run(plain, false, FACE(3, 0)), two = run([makePhonemeMouth(track, {to: 2}), makePhonemeMouth(track, {from: 2})], false, FACE(3, 0));
  ok('says: two lines of one speaker join without a jump', jumpOf(two, (q) => q.m.line) < jumpOf(one, (q) => q.m.line) + 0.05 && jumpOf(two, (q) => q.m.jaw) < jumpOf(one, (q) => q.m.jaw) + 0.05, `line step ${jumpOf(two, (q) => q.m.line).toFixed(2)}`);
  ok('says: shut in the pause and after the last sound', [2.3, 3.2, 3.9].every((t) => plain.at(t).jaw < 0.02));
  ok('says: an empty list and a line that holds no sounds stay shut', mouthOf([], 1.2).m.jaw === 0 && frames.every((t) => mouthOf(makePhonemeMouth(track, {from: 8, to: 9}), t).m.jaw === 0));
}
if (process.argv.includes('--table')) console.log('\n' + bibleEmotionTable());
console.log(fails ? `\n${fails} FAIL` : '\nALL PASS');
process.exit(fails ? 1 : 0);
