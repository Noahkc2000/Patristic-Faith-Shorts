// Stills for SHEETS THAT USE NO FILE from public/: a small entry point and an empty public folder, so one bundle takes
// seconds, not minutes (tools/stills_multi.mjs copies all of public/ for every bundle). Stage 7, 2026-12-26.
//   GL=angle node tools/stills_lite.mjs <entry.tsx> <outDir> <scale> 'Comp:0,30:{"who":"man"}:name' ...
// A job is Comp:frames[:props json[:file name]]. The props may hold colons; the name is whatever follows the LAST "}:".
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path';
import fs from 'fs';
import os from 'os';
const [entry, outDir = 'out/stills', scale = '1', ...jobs] = process.argv.slice(2);
if (!entry) { console.log('usage: node tools/stills_lite.mjs <entry> <outDir> <scale> Comp:frames[:props[:name]] ...'); process.exit(2); }
fs.mkdirSync(outDir, {recursive: true});
const chromiumOptions = process.env.GL ? {gl: process.env.GL} : {};
const emptyPublic = fs.mkdtempSync(path.join(os.tmpdir(), 'lite-public-'));
const serveUrl = await bundle({entryPoint: path.resolve(entry), publicDir: emptyPublic});
let failed = 0;
try {
  for (const job of jobs.flatMap((j) => (fs.existsSync(j) ? fs.readFileSync(j, 'utf8').split(/\r?\n/).filter((l) => l.trim() && !l.startsWith('#')) : [j]))) {
    const i = job.indexOf(':');
    const comp = i < 0 ? job : job.slice(0, i);
    const rest = i < 0 ? '0' : job.slice(i + 1);
    const j = rest.indexOf(':');
    const frames = j < 0 ? rest : rest.slice(0, j);
    let propsText = j < 0 ? '{}' : rest.slice(j + 1), name = comp;
    const k = propsText.lastIndexOf('}:');
    if (k >= 0) { name = propsText.slice(k + 2); propsText = propsText.slice(0, k + 1); }
    const inputProps = JSON.parse(propsText);
    let composition;
    try { composition = await selectComposition({serveUrl, id: comp, inputProps, chromiumOptions}); }
    catch (e) { console.log(`FAILED ${comp}: ${String(e.message ?? e).split('\n')[0]}`); failed++; continue; }
    const list = frames.split(',').map(Number);
    for (const f of list) {
      const output = path.join(outDir, list.length > 1 ? `${name}-${String(f).padStart(4, '0')}.png` : `${name}.png`);
      try {
        await renderStill({composition, serveUrl, frame: Math.min(f, composition.durationInFrames - 1), output, scale: Number(scale), inputProps, chromiumOptions});
        console.log(output);
      } catch (e) { console.log(`FAILED ${comp} frame ${f}: ${String(e.message ?? e).split('\n')[0]}`); failed++; }
    }
  }
} finally {
  fs.rmSync(serveUrl, {recursive: true, force: true});
  fs.rmSync(emptyPublic, {recursive: true, force: true});
}
console.log(failed ? `DONE with ${failed} failed` : 'DONE');
