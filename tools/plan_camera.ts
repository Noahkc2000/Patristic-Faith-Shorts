/* plan_camera.ts — the CAMERA LANGUAGE planner + checker (Mastery 6/7 cinematography, 2026-12-18;
   code src/engine/camera/CameraLanguage.ts; rules .claude/skills/shot-design/references/CAMERA_LANGUAGE_CARD.md).

   USAGE
     npx tsx tools/plan_camera.ts --grammars                      list the grammars (scale-contrast, witness, investigation, …)
     npx tsx tools/plan_camera.ts docs/<video>/camera_card.json   plan every beat → shot table + findings + intensity graph
     npx tsx tools/plan_camera.ts docs/<video>/camera_card.json --audit docs/<video>/shots.json
                                                                  check an EXISTING shot list (Continuity format) against the card
     add --md to print the shot table as markdown (paste into docs/<video>/camera_plan.md)

   camera_card.json = {"card": CameraLanguageCard, "beats": Beat[]}  (types in CameraLanguage.ts).
   Exit code 1 on any FAIL. */
import * as fs from 'fs';
import {Beat, CameraLanguageCard, GRAMMARS, PlannedShot, checkCameraPlan, fromShotEntries, intensityGraph, planShots} from '../src/engine/camera/CameraLanguage';
import type {ShotEntry} from '../src/engine/camera/Continuity';

const argv = process.argv.slice(2);
const opt = (k: string) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : undefined; };
const flag = (k: string) => argv.includes(k);

if (flag('--grammars')) {
  for (const g of Object.values(GRAMMARS)) {
    console.log(`\n■ ${g.id} — ${g.name}\n  ${g.idea}\n  progression: ${g.progression}\n  lenses: ${g.lensSet.join('/')} mm · Block axes: ${g.axes.join(', ')}`);
    for (const [r, rule] of Object.entries(g.roles)) console.log(`  ${r.padEnd(9)} sizes ${rule!.sizes.join('/')} · elev ${rule!.elev.join('…')}° · ${rule!.mm.join('–')} mm${rule!.camHeightM ? ` · cam ${rule!.camHeightM.join('–')} m` : ''} · moves ${rule!.moves.join(', ')}${rule!.never ? ` · never ${rule!.never.join(', ')}` : ''}`);
    console.log(`  signature: ${g.signature.join(' · ')}\n  refs: ${g.refs.join(' · ')}`);
  }
  process.exit(0);
}
const cardPath = argv.find((a) => a.endsWith('.json') && a !== opt('--audit'));
if (!cardPath) { console.log('usage: npx tsx tools/plan_camera.ts card.json [--audit shots.json] [--md] | --grammars'); process.exit(2); }
const J = JSON.parse(fs.readFileSync(cardPath, 'utf8')) as {card: CameraLanguageCard; beats?: Beat[]};
const card = J.card;
let shots: PlannedShot[];
if (opt('--audit')) shots = fromShotEntries(JSON.parse(fs.readFileSync(opt('--audit')!, 'utf8')) as ShotEntry[], card);
else shots = planShots(card, J.beats ?? []);

const pad = (s: string | number, n: number) => String(s).padEnd(n).slice(0, n);
console.log(`CAMERA LANGUAGE — ${card.video} · grammar ${card.grammar}${opt('--audit') ? ` · AUDIT of ${opt('--audit')}` : ''}`);
console.log(`idea: ${card.idea}\n`);
if (flag('--md')) {
  console.log('| # | time | subject (role) | size | lens | elev / yaw | cam h | move | why | eye x,y | I |');
  console.log('|---|---|---|---|---|---|---|---|---|---|---|');
  shots.forEach((s, i) => console.log(`| ${i + 1} | ${s.t0.toFixed(2)}–${s.t1.toFixed(2)} | ${s.subject} (${s.role}${s.holy ? ', reverent' : ''}) | ${s.size} | ${s.mm} mm | ${s.elev}° / ${s.yaw}° | ${s.camHeightM ?? '–'} | ${s.move} | ${s.why} | ${s.eye.x.toFixed(2)}, ${s.eye.y.toFixed(2)} | ${s.intensity} |`));
} else {
  console.log(`${pad('#', 3)}${pad('time', 12)}${pad('beat', 24)}${pad('subject', 14)}${pad('size', 7)}${pad('lens', 7)}${pad('elev', 6)}${pad('yaw', 6)}${pad('move', 11)}${pad('I', 3)}eye`);
  shots.forEach((s, i) => console.log(`${pad(i + 1, 3)}${pad(`${s.t0.toFixed(1)}–${s.t1.toFixed(1)}`, 12)}${pad(s.beat, 24)}${pad(s.subject + (s.holy ? '*' : ''), 14)}${pad(s.size, 7)}${pad(s.mm + 'mm', 7)}${pad(s.elev, 6)}${pad(s.yaw, 6)}${pad(s.move, 11)}${pad(s.intensity, 3)}${s.eye.x.toFixed(2)},${s.eye.y.toFixed(2)}`));
  console.log('  (* = reverence guard)');
}
const res = checkCameraPlan(card, shots);
console.log('\nMOVES: ' + Object.entries(res.moveCount).map(([m, c]) => `${m} ${c}`).join(' · '));
console.log('SECTIONS (story intensity → measured camera contrast): ' + res.sections.map((x) => `${x.label} ${x.intensity}→${x.camera}`).join(' · ') + `   ρ = ${res.rho.toFixed(2)}`);
console.log('\n' + intensityGraph(card, shots));
console.log('\nRESULT');
let fails = 0;
for (const f of res.findings) {
  if (f.level === 'FAIL') fails++;
  console.log(`  ${f.level.padEnd(4)} ${f.code.padEnd(14)} ${f.shot === '*' ? '' : `[${f.shot}] `}${f.msg}${f.level !== 'INFO' ? ` → ${f.fix}` : ''}`);
}
const warns = res.findings.filter((f) => f.level === 'WARN').length;
console.log(`  ${fails ? 'FAIL' : 'PASS'} — ${fails} FAIL, ${warns} WARN`);
process.exit(fails ? 1 : 0);
