/* SELF-TEST of the words standard (Ultra T25).   npx tsx tools/qa_words.ts [--say]
   Pure maths and every narration in src/data: sizes on a phone, the safe part of the frame, which verse words light and
   when, a long verse cut to fit, names and set phrases that captions must not split (checked against the real caption
   cutter on every voiceover the project has), the two-fresh-things rule, and the checker's own numbers. */
import fs from 'fs';
import path from 'path';
import {buildChunks} from '../src/components/Captions';
import {Timeline, Word} from '../src/lib/timing';
import {CAP_RATIO, LIVE_MAX, MIN_CAP, MIN_CAP_PHONE, PHONE, PHONE_2026, PHONE_SAFE, TEXT_SAFE, inPhoneSafe, VERSE, autoKeep, capOf, capOnPhone, fontFor, inTextSafe, itemStrength, liveItems, readTime, splitNames, verseExcerpt, verseLighting, verseSize, wordTimes} from '../src/engine/words/WordsStd';

const say = process.argv.includes('--say');
let pass = 0, fail = 0; const fails: string[] = [], warns: string[] = [];
const ok = (c: boolean, what: string) => { if (c) pass++; else { fail++; fails.push(what); } };
const W = (text: string, t0 = 0, per = 0.3): Word[] => text.split(/\s+/).map((word, i) => ({word, start: t0 + i * per, end: t0 + i * per + per * 0.8}) as Word);

/* 1. sizes */
ok(Math.abs(PHONE.mmPerPx * 1080 - 65) < 1e-9, 'a phone picture is 65 mm wide');
for (const role of Object.keys(MIN_CAP) as (keyof typeof MIN_CAP)[]) for (const font of Object.keys(CAP_RATIO)) ok(capOf(fontFor(role, font), font) >= MIN_CAP[role] - 1e-6, `fontFor(${role}, ${font}) reaches the smallest cap height`);
ok(MIN_CAP.caption >= MIN_CAP.headline && MIN_CAP.headline > MIN_CAP.verse && MIN_CAP.verse > MIN_CAP.label && MIN_CAP.label > MIN_CAP.ref && MIN_CAP.ref > MIN_CAP.note, 'the smallest sizes are ordered by job');
ok(capOnPhone(MIN_CAP.verse).mm >= 2.0, `a verse's capitals are at least 2 mm tall on a phone (${capOnPhone(MIN_CAP.verse).mm.toFixed(2)})`);
ok(capOnPhone(MIN_CAP.note).mm >= 1.3, `the smallest note is at least 1.3 mm (${capOnPhone(MIN_CAP.note).mm.toFixed(2)})`);
ok(capOnPhone(MIN_CAP.label).deg * 60 >= 20, `a label's capitals are at least 20 minutes of arc at 30 cm (${(capOnPhone(MIN_CAP.label).deg * 60).toFixed(0)})`);
for (const [n, s] of VERSE.sizes) ok(capOf(s, 'garamond') >= MIN_CAP.verse, `verse size ${s} for up to ${n} letters is readable`);
ok(verseSize('x'.repeat(40)) > verseSize('x'.repeat(200)), 'a short verse is set bigger than a long one');
// a verse at its size fits its card: letters a line x lines
for (const [n, s] of VERSE.sizes) { const perLine = Math.floor((VERSE.width - 2 * VERSE.pad) / (s * 0.43)), lines = Math.ceil(n / perLine), h = lines * s * 1.22 + 190; ok(h <= 0.58 * 1920 - 0.14 * 1920, `a ${n}-letter verse at ${s} px fits the action band (${lines} lines, ${Math.round(h)} px)`); }

/* 2. the safe part of the frame */
ok(inTextSafe({x: 100, y: 300, w: 700, h: 100}).ok, 'a box in the upper middle is safe');
ok(!inTextSafe({x: 100, y: 1560, w: 300, h: 60}).ok, 'a box in the bottom 22 % is not safe');
ok(!inTextSafe({x: 700, y: 1000, w: 300, h: 60}).ok, 'a box under the buttons is not safe');
ok(inTextSafe({x: 700, y: 400, w: 320, h: 60}).ok, 'the right edge above the buttons is free');
ok(!inTextSafe({x: 100, y: 60, w: 300, h: 60}).ok, 'a box under the top bar is not safe');
ok(!inTextSafe({x: -20, y: 400, w: 300, h: 60}).ok, 'a box cut by the left edge is not safe');
ok(TEXT_SAFE.bottom <= 0.78 * 1920 + 1e-6 && TEXT_SAFE.right <= 0.85 * 1080 + 1e-6, 'the safe box keeps the channel rule (bottom 22 %, right 15 %)');

/* 3. reading time */
ok(readTime('FIRST') >= 0.6 && readTime('THE THIRD DAY') > readTime('FIRST'), 'more words need more time');
ok(readTime('one two three four five six seven eight', 'verse') >= 2.4, 'a verse is read slower than a label');

/* 4. verse lighting */
{ const verse = '"Lord, let me first go and bury my father."', sp = W('Listen: "Lord, let me first go and bury my father." First.', 10);
  const lit = verseLighting(verse, sp, 10, 14);
  ok(lit.length === 9 && lit.every((x) => x.at !== null), 'every word of a verse that is read in full lights');
  ok(lit.every((x, i) => i === 0 || x.at! > lit[i - 1].at!), 'the words light in order');
  ok(Math.abs(lit[0].at! - 10.3) < 1e-6, 'the first word lights when it is spoken, not when the sentence starts');
  ok(lit[3].word === 'first' && Math.abs(lit[3].at! - 11.2) < 1e-6, '"first" lights on the first "first", not on the later one'); }
{ const verse = 'But seek first the kingdom of God and his righteousness, and all these things will be added to you.', sp = W('Jesus already said: "Seek first the kingdom of God." He is not against fathers.', 5);
  const lit = verseLighting(verse, sp, 5, 9);
  ok(lit[0].at === null, 'a word of the verse that is not spoken stays quiet ("But")');
  ok(lit.slice(1, 7).every((x) => x.at !== null) && lit.slice(7).every((x) => x.at === null), 'only the quoted part of a longer verse lights');
  ok(verseLighting(verse, sp, 100, 110).every((x) => x.at === null), 'nothing lights outside the time window'); }
{ const sp = W('and God said let there be light', 0); const lit = verseLighting('And God said, "Let there be light," and there was light.', sp, 0, 5);
  ok(lit.filter((x) => x.at !== null).length === 7, 'punctuation and capitals do not stop a match');
  ok(lit[lit.length - 1].at === null, 'the second "light" (not spoken) stays quiet'); }
{ const long = ('In the beginning was the Word, and the Word was with God, and the Word was God. He was in the beginning with God. All things were made through him, and without him was not any thing made that was made. In him was life, and the life was the light of men. The light shines in the darkness, and the darkness has not overcome it.');
  const sp = W('In him was life, and the life was the light of men.', 3), lit = verseLighting(long, sp, 3, 8), cut = verseExcerpt(long, lit);
  ok(long.length > VERSE.maxChars && cut.length <= VERSE.maxChars + 4, `a long verse is cut to fit one card (${long.length} -> ${cut.length} letters)`);
  ok(cut.includes('In him was life, and the life was the light of men.'), 'the cut keeps the words that are spoken');
  ok(cut.startsWith('… ') && !cut.endsWith('…'), 'a cut verse shows where text was left out (here: the start), and not where none was');
  ok(/^… [A-Z]/.test(cut) && /[.?!]$/.test(cut), `a cut verse starts and ends on whole sentences ("${cut.slice(0, 26)} ... ${cut.slice(-22)}")`);
  { const sp2 = W('In the beginning was the Word', 3), c2 = verseExcerpt(long, verseLighting(long, sp2, 3, 6)); ok(!c2.startsWith('…') && c2.endsWith(' …') && c2.length <= VERSE.maxChars + 4, 'a verse cut at its end says so'); }
  ok(verseExcerpt('Jesus wept.', [{at: 1}, {at: 2}]) === 'Jesus wept.', 'a short verse is not touched');
  ok(verseLighting(cut, sp, 3, 8).filter((x) => x.at !== null).length === 12, 'the cut verse still lights all its spoken words'); }

/* 5. names, references, numbers, set phrases */
{ const k = autoKeep(W('Then Mary Magdalene went to the tomb. John the Baptist was in prison for three days. St. Paul wrote First Corinthians 15 about the kingdom of God. In Matthew 8:22 Jesus says it. Gregory of Nyssa agreed. The Holy Spirit came after 40 years.'));
  for (const p of ['Mary Magdalene', 'John the Baptist', 'three days', 'St. Paul', 'First Corinthians 15', 'kingdom of God', 'Matthew 8:22', 'Gregory of Nyssa', 'Holy Spirit', '40 years']) ok(k.includes(p), `kept together: "${p}"`);
  ok(!k.some((p) => /^Then\b/.test(p)), 'the first word of a sentence does not start a name ("Then Mary")');
  ok(!k.some((p) => /tomb\. John/.test(p)), 'a name never runs over the end of a sentence');
  ok(autoKeep(W('He went. Jesus says go.')).length === 0, 'a single name needs no keeping');
  ok(autoKeep(W('the third day'), ['third day']).includes('third day'), "a video's own phrase is kept");
  ok(splitNames([['THEN', 'MARY'], ['MAGDALENE', 'WENT']], ['Mary Magdalene']).length === 1 && splitNames([['THEN'], ['MARY', 'MAGDALENE'], ['WENT']], ['Mary Magdalene']).length === 0, 'the split detector sees a split name and passes a whole one'); }

/* 5b. every voiceover the project has: the real caption cutter never splits a kept phrase */
{ const dir = 'src/data'; let files = 0, kept = 0, chunksN = 0; const lost: string[] = [];
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('_words.json')).sort()) {
    let raw: unknown; try { raw = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); } catch { continue; }
    const words = (Array.isArray(raw) ? raw : (raw as {words?: Word[]}).words) as Word[] | undefined;
    if (!words || !words.length || typeof words[0]?.word !== 'string' || typeof words[0]?.start !== 'number') continue;
    const tl = new Timeline(words, 30), keep = autoKeep(tl.spoken).filter((p) => p.replace(/\s/g, '').length <= 22);
    const chunks = buildChunks(tl, {maxWords: 3, maxChars: 12, keep}).map((c) => c.words.map((w) => w.word));
    files++; kept += keep.length; chunksN += chunks.length;
    const bad = splitNames(chunks, keep); if (bad.length) lost.push(`${f}: ${bad.join(' | ')}`);
    const loose = splitNames(buildChunks(tl, {maxWords: 3, maxChars: 12}).map((c) => c.words.map((w) => w.word)), keep);
    if (say && keep.length) console.log(`  ${f.padEnd(34)} ${String(keep.length).padStart(2)} kept, ${loose.length} would be split without it: ${keep.slice(0, 6).join(' · ')}`);
    (globalThis as {__loose?: number}).__loose = ((globalThis as {__loose?: number}).__loose ?? 0) + loose.length;
  }
  ok(files >= 20, `voiceovers read: ${files}`);
  ok(lost.length === 0, `no kept phrase is split in any voiceover (${lost.slice(0, 4).join('; ')})`);
  console.log(`captions: ${files} voiceovers, ${chunksN} captions, ${kept} names and set phrases kept whole (${(globalThis as {__loose?: number}).__loose} of them were split by the plain cutter)`); }

/* 6. at most two fresh things */
{ const ats = [0, 1, 2, 3, 4];
  for (const t of [0.5, 1.5, 2.5, 3.5, 4.5, 9]) { const l = liveItems(ats, t); ok(l.live.filter(Boolean).length <= LIVE_MAX, `at ${t} s at most ${LIVE_MAX} labels are fresh`); ok(l.shown.filter(Boolean).length === ats.filter((a) => a <= t).length, `at ${t} s every label that has appeared is still shown`); }
  ok(itemStrength(ats, 0, 0.5) === 1 && itemStrength(ats, 0, 1.5) === 1, 'a label is at full strength until two newer ones have come');
  ok(itemStrength(ats, 0, 2.5) < 0.5 && itemStrength(ats, 0, 2.5) > 0.3, 'an old label goes quiet but stays readable');
  ok(itemStrength(ats, 3, 2.9) === 0, 'a label is not there before its time');
  ok(itemStrength(ats, 4, 99) === 1 && itemStrength(ats, 3, 99) === 1, 'the two newest stay fresh for good');
  let jump = 0; for (let t = 0; t < 5; t += 1 / 30) jump = Math.max(jump, Math.abs(itemStrength(ats, 0, t + 1 / 30) - itemStrength(ats, 0, t)));
  ok(jump < 0.2, `going quiet is eased, never a one-frame jump (${jump.toFixed(2)})`); }

/* 7. key words from the narration */
{ const tl = new Timeline(W('"Lord, let me first go." First. Me first. Seek first the kingdom.', 2), 30);
  ok(wordTimes(tl, 'first').length === 4, 'every time a key word is spoken is found');
  ok(wordTimes(tl, 'First.', 2).length === 1 && Math.abs(wordTimes(tl, 'first', 2)[0] - 3.5) < 1e-6, 'the nth time can be asked for');
  ok(wordTimes(tl, 'first', 9).length === 0, 'a time that does not exist gives nothing, not a wrong one'); }

/* 8. the checker (python) holds the same numbers */
// PHONE TRUTH additions (2026-12-24): the new numbers ARE the build-to numbers of tools/phone/cover_zones.json, and the old ones did not move
{ const Z = JSON.parse(fs.readFileSync('tools/phone/cover_zones.json', 'utf8')) as {build_to: Record<string, number>; table_final: string};
  const B = Z.build_to;
  ok(PHONE_SAFE.left === B.left && PHONE_SAFE.rightAbove === B.right, `phone safe: the sides are the table's (${B.left} / ${B.right}; the table of ${Z.table_final})`);
  ok(PHONE_SAFE.clock === B.top && PHONE_SAFE.top === B.top_row, `phone safe: the clock strip and the app's top row are the table's (${B.top} / ${B.top_row})`);
  ok(PHONE_SAFE.right === B.rail_x && PHONE_SAFE.buttonsFrom === B.rail_y, `phone safe: the button column is the table's (x ${B.rail_x} from y ${B.rail_y})`);
  ok(PHONE_SAFE.bottom === B.bottom, `phone safe: the text block is the table's (${B.bottom})`);
  ok(PHONE_SAFE.captionWidth === B.cap_w, `phone safe: the widest caption line is the table's (${B.cap_w})`);
  ok(inPhoneSafe({x: 110, y: 1190, w: 760, h: 96}).ok, 'phone safe: the caption band, 760 px wide and centred on x 490, is clear');
  ok(inPhoneSafe({x: 100, y: 262, w: 880, h: 90}).ok, 'phone safe: an opening question that starts at y 262 and runs the full width is clear');
  ok(!inPhoneSafe({x: 44, y: 900, w: 300, h: 60}).ok && inTextSafe({x: 44, y: 900, w: 300, h: 60}).ok, 'phone safe: a word 44 px from the left edge is cut off on tall phones (the old box passes it)');
  ok(!inPhoneSafe({x: 700, y: 180, w: 250, h: 60}).ok && inTextSafe({x: 700, y: 180, w: 250, h: 60}).ok, 'phone safe: a label in the top right corner is under the icons (the old box passes it)');
  ok(!inPhoneSafe({x: 100, y: 180, w: 250, h: 60}).ok && inTextSafe({x: 100, y: 180, w: 250, h: 60}).ok, 'phone safe: a label in the top LEFT corner is where the back arrow sits (the old box passes it)');
  ok(!inPhoneSafe({x: 560, y: 700, w: 340, h: 80}).ok && inTextSafe({x: 560, y: 700, w: 340, h: 80}).ok, 'phone safe: a word that ends at x 900 at y 700 to 780 is inside the button column of the worst case (the old box passes it)');
  ok(!inPhoneSafe({x: 300, y: 1440, w: 300, h: 56}).ok && inTextSafe({x: 300, y: 1440, w: 300, h: 56}).ok, 'phone safe: a word that ends at y 1496 is in the text block (the old box passes it by 2 px)');
  ok(MIN_CAP_PHONE.label === 32 && MIN_CAP_PHONE.note === 26 && (Object.keys(MIN_CAP) as (keyof typeof MIN_CAP)[]).every((r) => MIN_CAP_PHONE[r] >= MIN_CAP[r]), 'phone sizes: label 32, note 26, nothing smaller than the standard');
  ok(Math.abs(PHONE_2026.mmPerPx * 982 - 65.1) < 0.2, 'a 6.1 inch iPhone shows 982 of our 1080 px on 65 mm of glass'); }
{ const py = fs.readFileSync('tools/qa_text_size.py', 'utf8'), m = /MIN_CAP = \{([^}]+)\}/.exec(py);
  const got: Record<string, number> = {}; (m?.[1] ?? '').split(',').forEach((kv) => { const [k, v] = kv.split(':'); got[k.replace(/['\s]/g, '')] = Number(v); });
  for (const role of Object.keys(MIN_CAP) as (keyof typeof MIN_CAP)[]) ok(got[role] === MIN_CAP[role], `the checker's smallest ${role} size matches the standard (${got[role]} / ${MIN_CAP[role]})`); }

for (const f of fails) console.log('FAIL  ' + f);
for (const w of warns) console.log('WARN  ' + w);
console.log(`WORDS: ${fail ? 'FAIL' : 'PASS'}  ${pass + fail} checks, ${fail} failed, ${warns.length} warnings`);
process.exit(fail ? 1 : 0);
