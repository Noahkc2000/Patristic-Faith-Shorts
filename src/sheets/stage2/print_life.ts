/* npx tsx src/sheets/stage2/print_life.ts [talk wait group holy back]: the timetables of the proof clips, without a render */
import {STAGE2_LIFE} from './LifeStage2Specs';
const want = process.argv.slice(2);
Object.entries(STAGE2_LIFE).forEach(([k, L]) => { if (!want.length || want.includes(k)) { console.log(`\n===== ${k}`); console.log(L.$report()); console.log('CHECK', L.$check); } });
