/* Writes .claude/skills/face-acting/references/EXPRESSION_CATALOGUE.md from src/engine/FacePerformance.tsx
   (so the catalogue never drifts from the code). Run: npx tsx tools/face_catalogue.ts */
import {writeFileSync} from 'fs';
import {PERF, PERF_NAMES, BEATS, BEAT_LEN, SEQ, TEMPO} from '../src/engine/FacePerformance';
const fam: Record<string, string> = {hope: 'Hope · love · joy · peace', thought: 'Thought · discovery', resolve: 'Resolve · anger', pride: 'Pride · scorn', sorrow: 'Sorrow · guilt', fear: 'Fear · worry', will: 'Will · temptation · plea'};
const xs = (x: Record<string, number | undefined>) => Object.entries(x).filter(([, v]) => v !== undefined && v !== 0).map(([k, v]) => `${k} ${v}`).join(', ') || '—';
let out = `# Expression catalogue (generated from src/engine/FacePerformance.tsx — do not edit by hand)\n\n`;
out += `Run \`npx tsx tools/face_catalogue.ts\` after changing a preset. ${PERF_NAMES.length} presets. Columns: tempo (how fast it arrives), anticipation (what happens 2–6 frames before), holy (what Christ / the Theotokos / saints / angels show instead: **ok** = same face through the reverence guard, **zeal** = the owner-approved holy-anger brows), FaceX extras (the new FACS controls), recipe (FACS action units + body).\n\n`;
out += `Tempo frames: ${Object.entries(TEMPO).map(([k, v]: any) => `${k} ${v.attack ?? v.a ?? JSON.stringify(v)}`).join(' · ')}\n\n`;
for (const f of Object.keys(fam)) {
  const names = PERF_NAMES.filter((n) => PERF[n].family === f);
  if (!names.length) continue;
  out += `## ${fam[f]}\n\n| preset | tempo | antic. | holy | FaceX extras | recipe |\n|---|---|---|---|---|---|\n`;
  for (const n of names) { const p: any = PERF[n]; out += `| \`${n}\` | ${p.tempo} | ${p.antic} | ${p.holy} | ${xs(p.x)} | ${p.recipe.replace(/\|/g, '/')}${p.idle ? ` · idle: ${xs(p.idle)}` : ''} |\n`; }
  out += `\n`;
}
out += `## Beats (one-shot actions layered on top of any state)\n\n| beat | length (frames) |\n|---|---|\n`;
for (const b of Object.keys(BEATS)) out += `| \`${b}\` | ${(BEAT_LEN as any)[b] ?? ''} |\n`;
out += `\n## Sequence macros (\`...SEQ.name(startSec)\`)\n\n`;
for (const s of Object.keys(SEQ)) out += `- \`${s}\`: ${(SEQ as any)[s](0).map((c: any) => `${c[0].toFixed(2)} s ${c[1]}`).join(' → ')}\n`;
writeFileSync('.claude/skills/face-acting/references/EXPRESSION_CATALOGUE.md', out);
console.log('wrote', PERF_NAMES.length, 'presets');
