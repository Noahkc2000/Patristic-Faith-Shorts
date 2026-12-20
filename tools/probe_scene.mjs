// RIG PROBE RUNNER (Ultra T09 / T32, 2026-12-18): render a composition in PROBE mode and collect what every <Person> reports
// (true screen positions of shoulders, elbows, hands, head; what is painted over each face). See src/engine/qa/RigProbe.tsx.
//
//   GL=angle node tools/probe_scene.mjs <Comp> [--every 3] [--from 0] [--to 1499] [--out out/qa/<Comp>_probe.json]
//                                              [--props '{"page":1}'] [--scale 0.12] [--conc 3] [--entry src/index.ts]
//
// The pictures themselves are thrown away (tiny, low quality): only the numbers are kept. Then:
//   node tools/qa_rig.mjs out/qa/<Comp>_probe.json
import {bundle} from '@remotion/bundler';
import {renderFrames, selectComposition} from '@remotion/renderer';
import path from 'path';
import fs from 'fs';
import os from 'os';

const args = process.argv.slice(2);
const comp = args[0];
if (!comp || comp.startsWith('--')) { console.log('usage: node tools/probe_scene.mjs <Comp> [--every 3] [--from a] [--to b] [--out file] [--props json]'); process.exit(2); }
const val = (f, d) => (args.includes(f) ? args[args.indexOf(f) + 1] : d);
const every = Number(val('--every', '3'));
const inputProps = JSON.parse(val('--props', '{}'));
const scale = Number(val('--scale', '0.12'));
const out = val('--out', `out/qa/${comp}_probe.json`);
const entry = val('--entry', 'src/index.ts');
const chromiumOptions = process.env.GL ? {gl: process.env.GL} : {};
const envVariables = {REMOTION_RIG_PROBE: '1'};

const t0 = Date.now();
const serveUrl = await bundle({entryPoint: path.resolve(entry), publicDir: path.resolve('public')});
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rigprobe-'));
const frames = {};   // frame -> {`${rid}:${part}`: report}
const texts = {};    // frame -> {vw, items} (Ultra T25: every words-kit text reports its job, box and cap height)
const cams = {};     // frame -> [{cam, chars}] (Ultra T23: every 3D set reports its camera; a frame may hold more than one set)
let viewport = null, lines = 0;
try {
  const composition = await selectComposition({serveUrl, id: comp, inputProps, chromiumOptions, envVariables});
  const from = Number(val('--from', '0')), to = Math.min(Number(val('--to', String(composition.durationInFrames - 1))), composition.durationInFrames - 1);
  let done = 0;
  await renderFrames({
    composition, serveUrl, inputProps, envVariables, chromiumOptions,
    frameRange: [from, to], everyNthFrame: every, scale, imageFormat: 'jpeg', jpegQuality: 20, outputDir: tmp,
    concurrency: Number(val('--conc', '3')),
    muted: true,   // the probe reads the rig and the camera, never the sound: a video whose sound files are not on this PC can still be probed
    timeoutInMilliseconds: 240000,
    onStart: () => undefined,
    onFrameUpdate: (n) => { if (n - done >= 50) { done = n; process.stdout.write(`  ${n} frames probed\r`); } },
    onBrowserLog: (log) => {
      const s = log.text ?? '';
      if (s.startsWith('CAMPROBE ')) { try { const r = JSON.parse(s.slice(9)); const k = JSON.stringify(r.cam); const a = (cams[r.f] ??= []); const i = a.findIndex((x) => x.key === k || x.chars.map((c) => c.id).join() === r.chars.map((c) => c.id).join()); const rec = {key: k, cam: r.cam, chars: r.chars}; if (i >= 0) a[i] = rec; else a.push(rec); } catch { /* a cut-off log line */ } return; }
      if (s.startsWith('TEXTPROBE ')) { try { const r = JSON.parse(s.slice(10)); texts[r.f] = {vw: r.vw, items: r.items}; } catch { /* a cut-off log line */ } return; }
      if (!s.startsWith('RIGPROBE ')) return;
      try {
        const r = JSON.parse(s.slice(9));
        lines++;
        if (!viewport) viewport = [r.vw, r.vh];
        delete r.vw; delete r.vh;
        const f = r.f; delete r.f;
        (frames[f] ??= {})[`${r.rid}:${r.part}`] = r;   // a frame can lay out more than once: the LAST report wins
      } catch { /* a cut-off log line */ }
    },
  });
  // the renderer numbers frames 0..N; in probe output keep the composition's own frame numbers
  const data = {comp, fps: composition.fps, width: composition.width, height: composition.height, every, from, to, viewport,
    frames: Object.fromEntries(Object.entries(frames).map(([f, v]) => [f, Object.values(v)])),
    cams: Object.fromEntries(Object.entries(cams).map(([f, a]) => [f, a.map(({cam, chars}) => ({cam, chars}))])), texts};
  fs.mkdirSync(path.dirname(out), {recursive: true});
  fs.writeFileSync(out, JSON.stringify(data));
  const nf = Object.keys(frames).length;
  console.log(`\nprobed ${comp}: ${nf} frames with people, ${lines} reports, ${((Date.now() - t0) / 60000).toFixed(1)} min -> ${out}`);
  console.log(`cameras: ${Object.keys(cams).length} frames with a 3D set`);
  if (Object.keys(texts).length) console.log(`on-screen text: ${Object.keys(texts).length} frames (check: python tools/qa_text_size.py ${out})`);
  if (!nf && !Object.keys(cams).length && !Object.keys(texts).length) console.log('NO REPORTS: either the composition draws no <Person>, or the probe setting did not reach the page.');
} finally {
  fs.rmSync(serveUrl, {recursive: true, force: true});
  fs.rmSync(tmp, {recursive: true, force: true});
}
