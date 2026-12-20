/* MAKE AN ANIMATIC (Ultra T24). The whole video in rough form, in minutes, BEFORE any scene code.

   npx tsx tools/make_animatic.ts docs/<video>/animatic.json            review only (seconds)
        --render            also render out/animatic/<video>_<version>.mp4 (half size, a few minutes) and a contact sheet
        --diff <old.json>   what changed since an older version of the shot list, and what the review said then and now
        --words <file>      word timings (default src/data/<video>_words.json)
        --pace <wpm>        rescale ESTIMATED timings to the narrator's pace (default 157 when no voice file exists)
        --voice <file>      a voice file under public/ (default audio/<video>.mp3 when it exists)
        --say               print every cut with its score
        --no-shots          do not write docs/<video>/shots.json

   Writes: out/animatic/<video>_<version>_plan.json (the props), out/animatic/<video>_<version>_review.txt,
   docs/<video>/shots.json (the plan as a shot table for the camera checks). Exit 1 when the review has a FAIL. */
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {AuthorPlan, AnimPlan, Review, diffPlans, planShots, resolvePlan, reviewAnimatic} from '../src/engine/animatic/AnimaticPlan';

const argv = process.argv.slice(2), opt = (k: string) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : undefined; }, flag = (k: string) => argv.includes(k);
const file = argv.find((a) => a.endsWith('.json') && a !== opt('--diff') && a !== opt('--words'));
if (!file) { console.log('usage: npx tsx tools/make_animatic.ts docs/<video>/animatic.json [--render] [--diff old.json] [--words f] [--pace wpm] [--voice f] [--say]'); process.exit(2); }

const load = (f: string): AuthorPlan => JSON.parse(fs.readFileSync(f, 'utf8'));
const author = load(file), video = author.video;
const wordsFile = opt('--words') ?? `src/data/${video}_words.json`;
if (!fs.existsSync(wordsFile)) { console.log(`no word timings at ${wordsFile}. Make them first: python tools/estimate_timings.py voiceover/scripts/${video}.txt ${video} (or sync the real voiceover)`); process.exit(2); }
const raw = JSON.parse(fs.readFileSync(wordsFile, 'utf8')), words = Array.isArray(raw) ? raw : raw.words;
const voiceRel = opt('--voice') ?? `audio/${video}.mp3`, hasVoice = fs.existsSync(path.join('public', voiceRel));
const pace = opt('--pace') ? Number(opt('--pace')) : hasVoice ? undefined : 157;
const build = (a: AuthorPlan): AnimPlan => resolvePlan(a, words, {estimated: !hasVoice, wpm: pace, voice: hasVoice ? voiceRel : undefined});

let plan: AnimPlan;
try { plan = build(author); } catch (e) { console.log(`PLAN ERROR: ${(e as Error).message}`); process.exit(1); }
const rev = reviewAnimatic(plan);

const report = (p: AnimPlan, r: Review, say: boolean): string[] => {
  const L: string[] = [], st = r.stats, n = (lv: string) => r.issues.filter((i) => i.level === lv).length;
  L.push(`ANIMATIC REVIEW  ${p.video} ${p.version}  ${st.shots} shots, ${st.dur.toFixed(1)} s${p.estimated ? ` (ESTIMATED timings at ${Math.round(p.wpm)} words a minute)` : ''}`);
  L.push(`  shot length: mean ${st.mean.toFixed(2)} s, median ${st.median.toFixed(2)}, shortest ${st.min.toFixed(2)}, longest ${st.max.toFixed(2)}`);
  L.push(`  sizes: ${st.sizes.join(' ')} · angles: ${st.angles.join(' ')} · pictures: ${Object.entries(st.devices).map(([k, v]) => `${k} ${v}`).join(', ')}`);
  L.push(`  first cut ${st.firstCut.toFixed(2)} s · first proof ${st.proofAt === null ? 'none' : st.proofAt.toFixed(1) + ' s'} · answer ${st.answerAt === null ? 'none' : `${st.answerAt.toFixed(1)} s (${Math.round((st.answerAt / st.dur) * 100)} %)`} · special transitions ${st.fancy} of ${st.shots - 1} cuts · average cut score ${st.cutScore}/100`);
  for (const area of ['hook', 'clarity', 'rhythm', 'coverage', 'cut', 'transition'] as const) {
    const xs = r.issues.filter((i) => i.area === area); if (!xs.length) { L.push(`  ${area.toUpperCase().padEnd(10)} clean`); continue; }
    L.push(`  ${area.toUpperCase()}`);
    for (const i of xs) L.push(`    ${i.level.padEnd(4)} [${i.shot}] ${i.msg}\n           -> ${i.fix}`);
  }
  for (const x of p.notes) L.push(`  NOTE ${x}`);
  if (say) { L.push('  CUTS (Murch: emotion 51, story 23, rhythm 10, eye trace 7, screen direction 5, space 4)'); for (const c of r.cuts) L.push(`    ${c.at.toFixed(2).padStart(6)} s  ${String(c.score).padStart(3)}  ${c.transition.padEnd(11)} ${c.from} -> ${c.to}${c.lost.length ? '   lost: ' + c.lost.join('; ') : ''}`); }
  L.push(`RESULT: ${n('FAIL') ? 'FAIL' : 'PASS'}  ${n('FAIL')} fail, ${n('WARN')} warn, ${n('INFO')} notes`);
  return L;
};

const outDir = 'out/animatic'; fs.mkdirSync(outDir, {recursive: true});
const stem = `${outDir}/${video}_${plan.version}`;
const lines = report(plan, rev, flag('--say'));
console.log(lines.join('\n'));
fs.writeFileSync(`${stem}_plan.json`, JSON.stringify({plan}));
fs.writeFileSync(`${stem}_review.txt`, report(plan, rev, true).join('\n') + '\n');
if (!flag('--no-shots')) { fs.mkdirSync(`docs/${video}`, {recursive: true}); fs.writeFileSync(`docs/${video}/shots.json`, JSON.stringify(planShots(plan), null, 1)); console.log(`shot table: docs/${video}/shots.json`); }

if (opt('--diff')) {
  let old: AnimPlan | null = null;
  try { old = build(load(opt('--diff')!)); } catch (e) { console.log(`the older version cannot be resolved: ${(e as Error).message}`); }
  if (old) {
    const ro = reviewAnimatic(old), c = (r: Review, lv: string) => r.issues.filter((i) => i.level === lv).length, d = diffPlans(old, plan);
    const D = [`CHANGES  ${old.version} -> ${plan.version}  (${d.length})`, ...d.map((x) => '  ' + x),
      `REVIEW THEN: ${c(ro, 'FAIL')} fail, ${c(ro, 'WARN')} warn, cut score ${ro.stats.cutScore}, ${ro.stats.shots} shots, mean ${ro.stats.mean.toFixed(2)} s`,
      `REVIEW NOW:  ${c(rev, 'FAIL')} fail, ${c(rev, 'WARN')} warn, cut score ${rev.stats.cutScore}, ${rev.stats.shots} shots, mean ${rev.stats.mean.toFixed(2)} s`];
    console.log(D.join('\n')); fs.writeFileSync(`${stem}_changes.txt`, D.join('\n') + '\n');
  }
}

if (flag('--render')) {
  const mp4 = `${stem}.mp4`, t0 = Date.now();
  const r = spawnSync('npx', ['remotion', 'render', 'Animatic', mp4, `--props=${stem}_plan.json`, '--scale=0.5', '--concurrency=4', '--gl=angle', '--log=error'], {stdio: 'inherit', shell: true});
  if (r.status !== 0) { console.log('the render failed'); process.exit(1); }
  // a contact sheet: the middle frame of every shot
  const fr = plan.shots.map((s) => Math.round(((s.t0 + s.t1) / 2) * plan.fps)), cols = Math.min(8, Math.ceil(Math.sqrt(fr.length * 1.8))), rows = Math.ceil(fr.length / cols);
  spawnSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', mp4, '-vf', `select='${fr.map((f) => `eq(n\\,${f})`).join('+')}',scale=270:480,tile=${cols}x${rows}`, '-frames:v', '1', '-fps_mode', 'passthrough', `${stem}_sheet.jpg`], {stdio: 'inherit'});
  console.log(`animatic: ${mp4} (${((Date.now() - t0) / 60000).toFixed(1)} min) · contact sheet: ${stem}_sheet.jpg`);
}
process.exit(rev.issues.some((i) => i.level === 'FAIL') ? 1 : 0);
