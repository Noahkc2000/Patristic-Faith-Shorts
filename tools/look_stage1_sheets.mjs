// The sample sheets of the LOOK stage (2026-12-25): every page of the comp `LookStage1Sheet`, bundled ONCE.
//   GL=angle node tools/look_stage1_sheets.mjs [out folder] [which: all | 0,3,5 | blind]
// Hold the render lock while it runs (mkdir out/.render_lock). The bundle (a copy of public/) is deleted at the end.
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path';
import fs from 'fs';
const [outDir = 'out/characters/stage1/sheets', which = 'all'] = process.argv.slice(2);
fs.mkdirSync(outDir, {recursive: true});
const NAMES = ['nine_people', 'one_change_1', 'one_change_2', 'faces_close', 'christ', 'cast_together', 'hair_and_beards', 'black_shapes', 'crowd_of_eight', 'in_use_check'];
const jobs = [];
const want = (k) => which === 'all' || which.split(',').includes(String(k));
NAMES.forEach((n, page) => { if (want(page)) jobs.push({out: `p${page}_${n}.png`, props: {page}}); });
// the blind copies: no labels, the new look on the LEFT of some pairs (the key is in blind_key.txt)
const SWAP0 = 0b010110101, SWAP3 = 0b101001;
if (want('blind')) {
  jobs.push({out: 'blind_nine_people.png', props: {page: 0, blind: true, swap: SWAP0}});
  jobs.push({out: 'blind_faces_close.png', props: {page: 3, blind: true, swap: SWAP3}});
  jobs.push({out: 'blind_black_shapes.png', props: {page: 7, blind: true, swap: 1}});
  jobs.push({out: 'blind_crowd_of_eight.png', props: {page: 8, blind: true, swap: 0}});
  const key = (sw, n) => Array.from({length: n}, (_, i) => `${i + 1}: new look is ${(sw >> i) & 1 ? 'A (left)' : 'B (right)'}`).join('\n');
  fs.writeFileSync(path.join(outDir, 'blind_key.txt'), `blind_nine_people.png\n${key(SWAP0, 9)}\n\nblind_faces_close.png\n${key(SWAP3, 6)}\n\nblind_black_shapes.png\nnew look is the TOP block\n\nblind_crowd_of_eight.png\nnew look is the BOTTOM block\n`);
}
const chromiumOptions = process.env.GL ? {gl: process.env.GL} : {};
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), publicDir: path.resolve('public')});
try {
  for (const j of jobs) {
    const composition = await selectComposition({serveUrl, id: 'LookStage1Sheet', inputProps: j.props, chromiumOptions});
    const output = path.join(outDir, j.out);
    try { await renderStill({composition, serveUrl, frame: 10, output, inputProps: j.props, chromiumOptions}); console.log(output); }
    catch (e) { console.log(`FAILED ${j.out}: ${String(e.message ?? e).split('\n')[0]}`); }
  }
} finally {
  fs.rmSync(serveUrl, {recursive: true, force: true});
}
