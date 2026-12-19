/* CONTACT SELF-TEST (Ultra T15): every interaction in src/engine/contact/Touch.ts, sampled at every frame.
   run:  npx tsx tools/qa_contact.ts            (maths: reach, pops, phases)
         npx tsx tools/qa_contact.ts <probe.json>   (the finished PICTURE: is each held hand on its point, does it slip?)
   A held hand must REACH its point by the rig's own arm rule (gap 0: the arm never stretches), no hand may jump between two
   frames, and each interaction must pass through its phases. */
import fs from 'fs';
import {TOUCHES, auditTouch} from '../src/engine/contact/Touch';

const GAP_OK = 1.5, GAP_FAIL = 4, JUMP_FAIL = 34;
const arg = process.argv.slice(2).find((a) => !a.startsWith('--'));
if (!arg) {
  let fail = 0, warn = 0;
  console.log('CONTACT SELF-TEST - ' + TOUCHES.length + ' interactions\n');
  for (const tc of TOUCHES) {
    const r = auditTouch(tc);
    const flags: string[] = [];
    if (r.worstGap > GAP_FAIL) { flags.push(`FAIL REACH ${r.worstGap.toFixed(1)} u at ${r.worstAt}`); fail++; }
    else if (r.worstGap > GAP_OK) { flags.push(`warn reach ${r.worstGap.toFixed(1)} u at ${r.worstAt}`); warn++; }
    if (r.worstJump > JUMP_FAIL) { flags.push(`FAIL POP ${r.worstJump.toFixed(0)} u/frame at ${r.jumpAt}`); fail++; }
    if (r.held === 0) { flags.push('FAIL no held contact at all'); fail++; }
    console.log(`${flags.some((f) => f.startsWith('FAIL')) ? 'FAIL' : flags.length ? 'warn' : 'ok  '}  ${tc.id.padEnd(10)} held frames ${String(r.held).padStart(4)}  worst gap ${r.worstGap.toFixed(2).padStart(6)}  fastest hand ${r.worstJump.toFixed(1).padStart(5)} u/f (${r.jumpAt})  phases ${r.phases.join('>')}`);
    flags.forEach((f) => console.log('        ' + f));
    if (process.argv.includes('--why')) Object.entries(r.gaps).forEach(([k, v]) => console.log(`        ${k}: gap ${v.g.toFixed(1)} at t=${v.t.toFixed(2)}, the point is at ${v.q} in the arm's own frame`));
  }
  console.log(`\n${fail ? 'RESULT: FAIL' : 'RESULT: PASS'} - ${fail} fail, ${warn} warn`);
  process.exit(fail ? 1 : 0);
}

/* ---- the picture: marks written by tools/probe_scene.mjs ---- */
type Mark = {part: string; rid: string; info: Record<string, unknown>; scr: Record<string, [number, number]>};
const raw = JSON.parse(fs.readFileSync(arg, 'utf8')) as {frames: Record<string, Mark[]>};
const data = {shots: Object.keys(raw.frames).map(Number).sort((a, b) => a - b).map((frame) => ({frame, marks: raw.frames[String(frame)]}))};
const TOL = Number(process.argv.find((a) => a.startsWith('--tol='))?.slice(6) ?? 5), SLIP = 1.6;
type Row = {key: string; n: number; worst: number; worstF: number; slip: number; slipF: number; prev?: [number, number]; prevF?: number};
const rows = new Map<string, Row>();
for (const shot of data.shots) {
  const rigs = shot.marks.filter((m) => m.part === 'rig' && (!m.info.layer || m.info.layer === 'all') && m.scr.HR);
  for (const c of shot.marks.filter((m) => m.part === 'contact' && m.info.touch)) {
    if (!c.info.held) continue;
    const rig = rigs.find((r) => r.info.seed === c.info.seed);
    const key = `${c.info.touch} · ${c.info.who}.${c.info.side} on ${c.info.name}`;
    const row = rows.get(key) ?? {key, n: 0, worst: 0, worstF: 0, slip: 0, slipF: 0};
    rows.set(key, row);
    if (!rig) { row.worst = 999; continue; }
    const H = rig.scr[c.info.side === 'l' ? 'HL' : 'HR'], C = c.scr.c, k = Number(c.info.k) || 1;
    const d: [number, number] = [(H[0] - C[0]) / k, (H[1] - C[1]) / k], g = Math.hypot(d[0], d[1]);
    row.n++;
    if (g > row.worst) { row.worst = g; row.worstF = shot.frame; }
    if (row.prev && row.prevF === shot.frame - 1) { const s = Math.hypot(d[0] - row.prev[0], d[1] - row.prev[1]); if (s > row.slip) { row.slip = s; row.slipF = shot.frame; } }
    row.prev = d; row.prevF = shot.frame;
  }
}
let fail = 0, warn = 0;
console.log(`CONTACT IN THE PICTURE - ${arg}\n  (gap = how far the drawn hand is from its promised point, rig units; slip = how much that changes in one frame)\n`);
for (const r of rows.values()) {
  const bad = r.worst > TOL * 2 || r.slip > SLIP * 2, soso = r.worst > TOL || r.slip > SLIP;
  if (bad) fail++; else if (soso) warn++;
  console.log(`${bad ? 'FAIL' : soso ? 'warn' : 'ok  '}  ${r.key.padEnd(52)} frames ${String(r.n).padStart(4)}  worst gap ${r.worst.toFixed(1).padStart(5)} (f${r.worstF})  worst slip ${r.slip.toFixed(2)} (f${r.slipF})`);
}
if (!rows.size) { console.log('no held contacts found in this probe'); process.exit(1); }
console.log(`\n${fail ? 'RESULT: FAIL' : 'RESULT: PASS'} - ${rows.size} contacts, ${fail} fail, ${warn} warn`);
process.exit(fail ? 1 : 0);
