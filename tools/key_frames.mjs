// Print frame numbers for key moments (uses the same phrase lookup as the video)
import fs from 'fs';
const words = JSON.parse(fs.readFileSync(process.env.WORDS || 'src/data/episode1_words.json'));
const norm = (s) => s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]/g, '');
const sp = words.filter((w) => norm(w.word));
const at = (p) => { const t = p.split(' ').map(norm); for (let i = 0; i < sp.length; i++) if (t.every((x, k) => sp[i + k] && norm(sp[i + k].word) === x)) return sp[i].start; throw p; };
const list = process.argv.slice(2);
console.log(list.map((p) => { const [ph, off] = p.split('@'); return Math.round((at(ph) + Number(off || 0)) * 30); }).join(','));
