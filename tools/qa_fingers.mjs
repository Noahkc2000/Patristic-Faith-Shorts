// THE FINGER COUNTER (Ultra T10, 2026-12-19) - looks at the RENDERED PICTURE of every hand, not at numbers typed in a scene.
//
// The rig (Person.tsx, true hands) reports for each hand where its wrist, its grip point and the visible part of each
// finger land on screen (RigProbe marks `handl` / `handr`, only when REMOTION_RIG_PROBE=1). This tool renders full-size
// stills in that mode, saves the marks beside the pictures, and hands them to tools/qa_fingers.py, which opens the pixels:
//   - is there skin where each finger should show (or did a prop / hair / a sleeve cover the hand)?
//   - is there a dark line between neighbouring fingers (or do they melt into a mitten)?
//   - is the hand where the plan promised (contact marks from src/engine/hands/TwoHands.ts)?
//   - do the fingers cross a held shaft, and is the grip lined up with it?
//
// Usage (same job syntax as tools/stills_multi.mjs):
//   GL=angle node tools/qa_fingers.mjs <name> [--scale 2] [--no-check] 'Comp:FRAME' 'Comp:F1,F2:{"page":1}' ...
//   GL=angle node tools/qa_fingers.mjs <name> --every 45 MyVideo        a whole video: one still every 45 frames
//   -> out/qa/fingers/<name>/shot_NN.png + marks.json, then the report + evidence sheets from qa_fingers.py
// Only TRUE hands report (handModel 'true', on in the Lampstand switch); older videos with the old hands show 0 hands.
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {spawnSync} from 'child_process';
import path from 'path';
import fs from 'fs';

const args = process.argv.slice(2);
const name = args.shift();
if (!name) { console.log("usage: GL=angle node tools/qa_fingers.mjs <name> [--scale 2] [--no-check] 'Comp:FRAME[:{props}]' ..."); process.exit(2); }
let scale = 2, check = true, every = 0;
const jobs = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--scale') scale = Number(args[++i]);
  else if (args[i] === '--no-check') check = false;
  else if (args[i] === '--every') every = Number(args[++i]);
  else jobs.push(args[i]);
}
const outDir = path.join('out', 'qa', 'fingers', name);
fs.rmSync(outDir, {recursive: true, force: true});
fs.mkdirSync(outDir, {recursive: true});
const chromiumOptions = process.env.GL ? {gl: process.env.GL} : {};
const envVariables = {REMOTION_RIG_PROBE: '1'};
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), publicDir: path.resolve('public')});
const shots = [];
try {
  for (const job of jobs) {
    const i = job.indexOf(':');
    const comp = i < 0 ? job : job.slice(0, i);
    const rest = i < 0 ? '0' : job.slice(i + 1);
    const j = rest.indexOf(':');
    const frames = j < 0 ? rest : rest.slice(0, j);
    const inputProps = j < 0 ? {} : JSON.parse(rest.slice(j + 1));
    let composition;
    try { composition = await selectComposition({serveUrl, id: comp, inputProps, chromiumOptions, envVariables}); }
    catch (e) { console.log(`FAILED ${comp}: ${String(e.message ?? e).split('\n')[0]}`); continue; }
    const list = i < 0 && every > 0 ? Array.from({length: Math.ceil(composition.durationInFrames / every)}, (_, n) => n * every) : frames.split(',').map(Number);
    for (const f of list) {
      const file = `shot_${String(shots.length).padStart(2, '0')}.png`;
      const marks = {};
      let viewport;
      try {
        await renderStill({
          composition, serveUrl, frame: Math.min(f, composition.durationInFrames - 1), output: path.join(outDir, file), scale, inputProps, chromiumOptions, envVariables,
          onBrowserLog: (log) => {
            const s = log.text ?? '';
            if (!s.startsWith('RIGPROBE ')) return;
            try {
              const r = JSON.parse(s.slice(9));
              if (!viewport) viewport = [r.vw, r.vh];
              delete r.vw; delete r.vh; delete r.f;
              // a frame can lay out more than once: the LAST report wins. Contact marks repeat in every cell of a QA sheet
              // with the same id, so they are also keyed by where they are.
              marks[`${r.rid}:${r.part}${r.part === 'contact' ? ':' + JSON.stringify(r.scr) : ''}`] = r;
            } catch { /* a cut-off log line */ }
          },
        });
        shots.push({file, comp, frame: f, props: inputProps, width: composition.width, height: composition.height, viewport, marks: Object.values(marks)});
        console.log(`${file}  ${comp} frame ${f} ${JSON.stringify(inputProps)}  ${Object.keys(marks).length} marks`);
      } catch (e) { console.log(`FAILED ${comp} frame ${f}: ${String(e.message ?? e).split('\n')[0]}`); }
    }
  }
} finally {
  fs.rmSync(serveUrl, {recursive: true, force: true});
}
fs.writeFileSync(path.join(outDir, 'marks.json'), JSON.stringify({name, scale, shots}));
if (check) {
  const r = spawnSync('python', [path.join('tools', 'qa_fingers.py'), outDir], {stdio: 'inherit'});
  process.exit(r.status ?? 1);
}
