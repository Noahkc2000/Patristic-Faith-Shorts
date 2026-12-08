// Prints the horse video's tap segments, decisions, receipts and beat cuts as JSON (for tools/sfx_stick_horse.py),
// so the sound track uses exactly the same times as the picture. Run: npx --yes tsx tools/stick_horse_times.ts
import {SEG, T, DECISIONS, RECEIPTS} from '../src/stickman/horse/HorseHUD';
import {TIMELINE} from '../src/stickman/horse/timeline';
import {resolveTimeline} from '../src/stickman/timeline';
const beats = Object.fromEntries(resolveTimeline(TIMELINE).map((b) => [b.id, b.start]));
console.log(JSON.stringify({SEG, T, DECISIONS, RECEIPTS, beats}));
