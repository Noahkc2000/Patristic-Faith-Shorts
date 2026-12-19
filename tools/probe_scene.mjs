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
let viewport = null, lines = 0;
try {
  const composition = await selectComposition({serveUrl, id: comp, inputProps, chromiumOptions, envVariables});
  const from = Number(val('--from', '0')), to = Math.min(Number(val('--to', String(composition.durationInFrames - 1))), composition.durationInFrames - 1);
  let done = 0;
  await renderFrames({
    composition, serveUrl, inputProps, envVariables, chromiumOptions,
    frameRange: [from, to], everyNthFrame: every, scale, imageFormat: 'jpeg', jpegQuality: 20, outputDir: tmp,
    concurrency: Number(val('--conc', '3')),
    timeoutInMilliseconds: 240000,
    onStart: () => undefined,
    onFrameUpdate: (n) => { if (n - done >= 50) { done = n; process.stdout.write(`  ${n} frames probed\r`); } },
    onBrowserLog: (log) => {
      const s = log.text ?? '';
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
    frames: Object.fromEntries(Object.entries(frames).map(([f, v]) => [f, Object.values(v)]))};
  fs.mkdirSync(path.dirname(out), {recursive: true});
  fs.writeFileSync(out, JSON.stringify(data));
  const nf = Object.keys(frames).length;
  console.log(`\nprobed ${comp}: ${nf} frames with people, ${lines} reports, ${((Date.now() - t0) / 60000).toFixed(1)} min -> ${out}`);
  if (!nf) console.log('NO REPORTS: either the composition draws no <Person>, or the probe setting did not reach the page.');
} finally {
  fs.rmSync(serveUrl, {recursive: true, force: true});
  fs.rmSync(tmp, {recursive: true, force: true});
}
