// Quick check of the SoundKit's pure functions (run: npx tsx tools/test_soundkit.ts). Not part of any render.
import {kitEvents, foleyBudget} from '../src/engine/SoundKit';
const cuts = [60, 120, 150, 210, 300, 330, 420, 480, 540, 600, 660, 720, 780, 840, 900, 960, 1020, 1080, 1140, 1200];
const {events, notes} = kitEvents({cuts, pops: [100, 400], verses: [402], impacts: [500], reveals: [700], twists: [800, 1000], loopSting: true},
  30, 1440, {preset: 'cinematic', has: () => true});
const wh = events.filter((e) => e.name === 'whoosh').map((e) => e.file.replace('sfx/', ''));
console.log('whoosh files:', wh.join(' '));
let repeats = 0; for (let i = 1; i < wh.length; i++) if (wh[i] === wh[i - 1]) repeats++;
console.log('back-to-back repeats:', repeats);
console.log('names:', [...new Set(events.map((e) => e.name))].join(', '));
console.log('pop at 400 dropped (verse at 402):', !events.some((e) => e.name === 'pop' && e.frame === 400));
console.log('loop sting frame:', events.find((e) => e.name === 'sting-loop')?.frame, '(expect 1440-9-3 = 1428)');
console.log('notes:', notes);
console.log('budget:', JSON.stringify(foleyBudget(events, 1440, 30)));
const missing = kitEvents({cuts}, 30, 1440, {has: () => false}).events;
console.log('fallback when variants missing:', missing[0].file);
