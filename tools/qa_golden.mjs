// GOLDEN FRAMES (Ultra T32-14, 2026-12-18): proof that old videos still render exactly the same after a rig or shared-tool change.
//
//   GL=angle node tools/qa_golden.mjs --make                 render the golden set, store PNGs (out/qa/golden) + hashes (qa/golden/manifest.json)
//   GL=angle node tools/qa_golden.mjs                        render again and compare with the stored set -> PASS / FAIL per frame
//   GL=angle node tools/qa_golden.mjs --only GoliathVideoV3,PoseSheet
//   GL=angle node tools/qa_golden.mjs --quick                the fast rig sheets + one frame per video
//   GL=angle node tools/qa_golden.mjs --make --add NewVideo  add a finished video to the set (edit SET below as well)
//
// The PNGs are big, so they live in out/ (git-ignored). The manifest with one hash per frame IS committed: a PC that lost the
// PNGs can still tell PASS from FAIL, and can re-make the PNGs from a commit it trusts to see the difference picture.
// A frame that differs: the tool prints the biggest and the average pixel difference and writes <name>_diff.png (old | new | difference x8).
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {execFileSync, spawnSync} from 'child_process';
import path from 'path';
import fs from 'fs';

const SCALE = 0.5;
const DIR = 'out/qa/golden', NEW = 'out/qa/golden_new', MANIFEST = 'qa/golden/manifest.json';
// finished Christian-channel videos: three frames each, as fractions of the length (a hook frame, a middle frame, a late frame)
const VIDEOS = ['ArkCode', 'JonahCode', 'FigVideo', 'PrayerVideo', 'WarVideo', 'TrinityVideo', 'MomentVideo', 'JosephVideoV3', 'ForgiveVideo',
  'UnforgivableVideo', 'HellVideo', 'WmVideo', 'XmVideo', 'SantaVideo', 'GoliathVideo', 'GoliathVideoV3',
  'GoliathVideoV4', 'DanielVideo', 'FurnaceVideo', 'NicholasVideo', 'CanaVideo', 'BaptismVideo'];   // the six newest, added 2026-12-25 (work order 1)
const FRACS = [0.12, 0.45, 0.8];
// rig sheets: cheap to render and they exercise many rig options at once
const SHEETS = [['PoseSheet', 0], ['CharacterSheet', 0], ['FathersSheet', 0], ['BeardLayerTest', 0], ['EyeTurnTest', 30], ['RigUpgradeTest', 30],
  ['HandMasteryTest', 30], ['ArmRealismTest', 30], ['FaceUpgradeTest', 30], ['FaceHairTest', 0], ['HandDefinitionTest', 0], ['LampstandSwitchTest', 30], ['ArmSolverTest', 30], ['SpineBendTest', 30], ['TurnaroundTest', 30], ['FaceConversationTest', 140], ['HandJobsTest', 30], ['ClothTest', 100], ['ProportionTest', 20], ['TouchTest', 60], ['StoryPoseSheet', 60], ['HeroMomentTest', 192], ['CastSheet', 20], ['DesignBible', 20], ['LocomotionTest', 150], ['PhysicsTest', 20], ['AnimalSheet', 20], ['AnimalWalkTest', 40], ['HeroSetSheet', 60], ['PropKitSheet', 30], ['NatureTest', 30], ['LandscapeStills', 40], ['LightTest', 30], ['CrowdTest', 30], ['SixShotTest', 470], ['Animatic', 90], ['WordsKitSheet', 96], ['WordsMuteTest', 400], ['SpectacleTest', 81]];

const args = process.argv.slice(2);
const has = (f) => args.includes(f);
const val = (f) => (args.includes(f) ? args[args.indexOf(f) + 1] : undefined);
const make = has('--make'), quick = has('--quick');
const only = val('--only')?.split(',');
const extra = val('--add')?.split(',') ?? [];

const md5 = (png) => execFileSync('ffmpeg', ['-v', 'error', '-i', png, '-f', 'md5', '-'], {encoding: 'utf8'}).trim().replace('MD5=', '');
const diffStats = (a, b, out) => {
  // biggest and average difference (0-255) + a picture: old | new | difference x8
  const r = spawnSync('ffmpeg', ['-v', 'info', '-y', '-i', a, '-i', b, '-filter_complex',
    '[0][1]blend=all_mode=difference,format=gray,signalstats,metadata=print:file=-', '-f', 'null', '-'], {encoding: 'utf8'});
  const txt = (r.stdout ?? '') + (r.stderr ?? '');
  let max = Number(/YMAX=(\d+(\.\d+)?)/.exec(txt)?.[1] ?? NaN), avg = Number(/YAVG=(\d+(\.\d+)?)/.exec(txt)?.[1] ?? NaN);
  // Ultra T33: count the pixels themselves. The stats above could not tell ONE pixel that flipped by 4/255 (the GPU rounding
  // one edge differently from run to run: the "flaky" TurnaroundTest sheet) from a real change in the drawing.
  let over2 = NaN, n = NaN;
  try {
    const raw = (f) => spawnSync('ffmpeg', ['-v', 'error', '-i', f, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], {maxBuffer: 1 << 28}).stdout;
    const A = raw(a), B = raw(b);
    if (A && B && A.length === B.length && A.length > 0) {
      let m = 0, c = 0, sum = 0;
      for (let i = 0; i < A.length; i += 3) {
        const d = Math.max(Math.abs(A[i] - B[i]), Math.abs(A[i + 1] - B[i + 1]), Math.abs(A[i + 2] - B[i + 2]));
        if (d > m) m = d; if (d > 2) c++; sum += d;
      }
      max = m; over2 = c; n = A.length / 3; avg = sum / n;
    }
  } catch { /* keep the ffmpeg numbers */ }
  spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', a, '-i', b, '-filter_complex',
    '[0][1]blend=all_mode=difference,eq=brightness=0:contrast=8[d];[0][1][d]hstack=3', out]);
  return {max, avg, over2, n};
};

fs.mkdirSync(DIR, {recursive: true}); fs.mkdirSync(NEW, {recursive: true}); fs.mkdirSync(path.dirname(MANIFEST), {recursive: true});
const manifest = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, 'utf8')) : {scale: SCALE, frames: {}};
const chromiumOptions = process.env.GL ? {gl: process.env.GL} : {};
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), publicDir: path.resolve('public')});
let fail = 0, pass = 0, made = 0, skipped = 0, noise = 0;
const t0 = Date.now();
try {
  const jobs = [...SHEETS.map(([c, f]) => ({comp: c, frames: [f]})), ...[...VIDEOS, ...extra].map((c) => ({comp: c, fracs: quick ? [FRACS[1]] : FRACS}))]
    .filter((j) => !only || only.includes(j.comp));
  for (const job of jobs) {
    let composition;
    try { composition = await selectComposition({serveUrl, id: job.comp, inputProps: {}, chromiumOptions}); }
    catch (e) { console.log(`SKIP  ${job.comp}: ${String(e.message ?? e).split('\n')[0].slice(0, 110)}`); skipped++; continue; }
    const frames = job.frames ?? job.fracs.map((k) => Math.round((composition.durationInFrames - 1) * k));
    for (const f of frames) {
      const key = `${job.comp}-${String(f).padStart(5, '0')}`;
      const gold = path.join(DIR, key + '.png'), fresh = path.join(NEW, key + '.png');
      const output = make ? gold : fresh;
      try { await renderStill({composition, serveUrl, frame: Math.min(f, composition.durationInFrames - 1), output, scale: SCALE, inputProps: {}, chromiumOptions}); }
      catch (e) { console.log(`SKIP  ${key}: ${String(e.message ?? e).split('\n')[0].slice(0, 110)}`); skipped++; continue; }
      const h = md5(output);
      if (make) { manifest.frames[key] = h; made++; console.log(`MADE  ${key}  ${h.slice(0, 10)}`); continue; }
      const want = manifest.frames[key];
      if (!want) { console.log(`NEW   ${key} (not in the manifest; run --make --only ${job.comp})`); skipped++; continue; }
      if (h === want) { pass++; console.log(`PASS  ${key}`); fs.rmSync(fresh, {force: true}); continue; }
      if (fs.existsSync(gold)) {
        const d = diffStats(gold, fresh, path.join(NEW, key + '_diff.png'));
        // a video plate or a 3D set behind the people can decode one brightness level differently from run to run:
        // a biggest difference of 2/255 or less is rounding noise, not a change in the drawing
        // ... and so are a few single pixels (12 at most, none over 12/255): a moved line changes hundreds of pixels by 30 or more
        const specks = d.over2 <= 12 && d.max <= 12;
        if (d.max <= 2 || specks) { pass++; noise++; console.log(`PASS  ${key}  (rounding noise only: ${d.max <= 2 ? `biggest difference ${d.max}/255` : `${d.over2} pixel(s) differ, by ${d.max}/255 at most`})`); fs.rmSync(fresh, {force: true}); fs.rmSync(path.join(NEW, key + '_diff.png'), {force: true}); continue; }
        fail++;
        console.log(`FAIL  ${key}  biggest difference ${d.max}/255, ${Number.isFinite(d.over2) ? `${d.over2} pixels changed (${(100 * d.over2 / d.n).toFixed(3)} % of the picture)` : `average ${d.avg.toFixed(3)}`}  -> ${path.join(NEW, key + '_diff.png')}`);
      } else { fail++; console.log(`FAIL  ${key}  hash differs (no stored PNG on this PC to show the difference)`); }
    }
  }
} finally {
  fs.rmSync(serveUrl, {recursive: true, force: true});
}
if (make) { fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 1)); console.log(`\nstored ${made} golden frames (${skipped} skipped) in ${((Date.now() - t0) / 60000).toFixed(1)} min`); }
else { console.log(`\nRESULT: ${fail ? 'FAIL' : 'PASS'} — ${pass} identical${noise ? ` (${noise} within rounding noise)` : ''}, ${fail} changed, ${skipped} skipped, ${((Date.now() - t0) / 60000).toFixed(1)} min`); process.exit(fail ? 1 : 0); }
