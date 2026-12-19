// Render stills from SEVERAL compositions with ONE bundle (tools/stills.mjs bundles once per composition, which copies
// public/ every time). Usage:
//   GL=angle node tools/stills_multi.mjs <outDir> <scale> Comp:10,80 OtherComp:0 "Third:5:{\"who\":\"christ\"}"
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path';
import fs from 'fs';
const [outDir = 'out/stills', scale = '0.5', ...jobs] = process.argv.slice(2);
fs.mkdirSync(outDir, {recursive: true});
const chromiumOptions = process.env.GL ? {gl: process.env.GL} : {};
const serveUrl = await bundle({entryPoint: path.resolve(process.env.STILLS_ENTRY ?? 'src/index.ts'), publicDir: path.resolve('public')});
try {
  for (const job of jobs) {
    const i = job.indexOf(':');
    const comp = i < 0 ? job : job.slice(0, i);
    const rest = i < 0 ? '0' : job.slice(i + 1);
    const j = rest.indexOf(':');
    const frames = j < 0 ? rest : rest.slice(0, j);
    const inputProps = j < 0 ? {} : JSON.parse(rest.slice(j + 1));
    let composition;
    try {
      composition = await selectComposition({serveUrl, id: comp, inputProps, chromiumOptions});
    } catch (e) {
      console.log(`FAILED ${comp}: ${String(e.message ?? e).split('\n')[0]}`);
      continue;
    }
    for (const f of frames.split(',').map(Number)) {
      const output = path.join(outDir, `${comp}-${String(f).padStart(4, '0')}.png`);
      try {
        await renderStill({composition, serveUrl, frame: Math.min(f, composition.durationInFrames - 1), output, scale: Number(scale), inputProps, chromiumOptions});
        console.log(output);
      } catch (e) {
        console.log(`FAILED ${comp} frame ${f}: ${String(e.message ?? e).split('\n')[0]}`);
      }
    }
  }
} finally {
  fs.rmSync(serveUrl, {recursive: true, force: true});
}
