/* Pacing + "show every clause" QA for a Stickman beat timeline (owner 2026-12-07, Rick's-Clips spec).
   npx tsx tools/qa_stick_beats.ts src/stickman/<video>/timeline.ts
   Prints the director's table (beat · time · length · key word · action · camera · emotion) and FAIL/WARN lines:
   beats 1.8–2.5 s (warn), > 3.0 s (fail), no action (fail), key word outside its beat (fail), average > 2.5 s (fail). */
import path from 'path';
import {checkBeats, type Timeline} from '../src/stickman/timeline';

(async () => {
  const file = process.argv[2];
  if (!file) { console.error('usage: npx tsx tools/qa_stick_beats.ts <timeline.ts>'); process.exit(2); }
  const mod = await import(path.resolve(file));
  const tl: Timeline = mod.TIMELINE;
  const {issues, beats, perMin, avg} = checkBeats(tl);
  console.log(`\n${tl.name}: ${beats.length} beats over ${beats[beats.length - 1].end.toFixed(2)} s · avg ${avg.toFixed(2)} s · ${perMin.toFixed(1)} cuts/min`);
  for (const b of beats) {
    const d = b.end - b.start;
    const flag = issues.find((i) => i.id === b.id && i.level === 'FAIL') ? 'FAIL' : issues.find((i) => i.id === b.id) ? 'warn' : ' ok ';
    console.log(`${flag} ${b.id}  ${b.start.toFixed(2).padStart(6)}–${b.end.toFixed(2).padEnd(6)} ${d.toFixed(2)} s  key "${b.key ?? b.word}"@${b.keyT.toFixed(2)}  ${b.action}${b.camera ? '  [' + b.camera + ']' : ''}${b.emotion ? '  {' + b.emotion + '}' : ''}`);
  }
  for (const i of issues) console.log(`${i.level}: ${i.id} — ${i.msg}`);
  const fails = issues.filter((i) => i.level === 'FAIL').length;
  console.log(fails ? `\n${fails} FAIL(s)` : '\nPASS (no FAIL)');
  process.exit(fails ? 1 : 0);
})();
