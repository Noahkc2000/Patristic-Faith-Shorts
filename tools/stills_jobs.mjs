// Render many stills (different comps / frames / props) from ONE bundle:
//   node tools/stills_jobs.mjs out/dir '[{"comp":"HandMasteryShapes","frames":[0],"props":{"view":"roll"},"name":"roll"}]' [scale]
// Each job writes <outDir>/<name or comp>-<frame>.png. Faster than tools/stills.mjs when iterating on several sheets.
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path';
import fs from 'fs';
const [outDir = 'out/stills_jobs', jobsJson = '[]', scale = '1'] = process.argv.slice(2);
const jobs = JSON.parse(fs.existsSync(jobsJson) ? fs.readFileSync(jobsJson, 'utf8') : jobsJson);
fs.mkdirSync(outDir, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), publicDir: path.resolve('public')});
const chromiumOptions = process.env.GL ? {gl: process.env.GL} : {};
try {
  for (const j of jobs) {
    const inputProps = j.props ?? {};
    const composition = await selectComposition({serveUrl, id: j.comp, inputProps, chromiumOptions});
    for (const f of j.frames ?? [0]) {
      const output = path.join(outDir, `${j.name ?? j.comp}-${String(f).padStart(4, '0')}.png`);
      try {
        await renderStill({composition, serveUrl, frame: f, output, scale: Number(j.scale ?? scale), inputProps, chromiumOptions});
        console.log(output);
      } catch (e) {
        console.log(`FAILED ${j.comp} frame ${f}: ${String(e.message ?? e).split('\n')[0]}`);
      }
    }
  }
} finally {
  fs.rmSync(serveUrl, {recursive: true, force: true});
}
