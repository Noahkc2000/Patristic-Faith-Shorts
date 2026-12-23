// npx tsx tools/nicholas_foley.ts  ->  src/data/nicholas_foley.json (the planned walks' footfalls, for tools/sfx_nicholas.py)
import {writeFileSync} from 'fs';
import {nicholasFoley, nicholasWalks} from '../src/nicholas/nicholasSound';
const out = {lane: nicholasWalks.lane, bride: nicholasWalks.bride, kept: nicholasFoley.actions.map((a) => +a.t.toFixed(3)), report: nicholasFoley.report};
writeFileSync('src/data/nicholas_foley.json', JSON.stringify(out, null, 1));
console.log(JSON.stringify(out));
