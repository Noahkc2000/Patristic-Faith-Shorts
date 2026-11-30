// Render several still frames in one go: node tools/stills.mjs Episode1 out/stills 10,80,200 [scale]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path';
import fs from 'fs';
const [comp = 'Episode1', outDir = 'out/stills', frames = '0', scale = '0.5'] = process.argv.slice(2);
fs.mkdirSync(outDir, {recursive: true});
const cloud = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const browserExecutable = fs.existsSync(cloud) ? cloud : undefined; // on your own computer Remotion uses its own browser
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), publicDir: path.resolve('public')});
const composition = await selectComposition({serveUrl, id: comp, browserExecutable});
for (const f of frames.split(',').map(Number)) {
  const output = path.join(outDir, `${comp}-${String(f).padStart(4, '0')}.png`);
  await renderStill({composition, serveUrl, frame: f, output, scale: Number(scale), browserExecutable});
  console.log(output);
}
