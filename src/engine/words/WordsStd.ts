/* WORDS AND GRAPHICS ON SCREEN: THE STANDARD (Ultra T25, 2026-12-20, Christian channel; opt-in).

   Pure numbers and maths for every word that is drawn in the picture: how big it must be to be read on a phone, where it
   may sit, how a verse card lights the words as they are spoken, which words a caption may never split, and how many
   things a diagram may ask the eye to read at once. Drawing: WordsKit.tsx. Check on a draft: tools/qa_text_size.py.
   Self-test: tools/qa_words.ts. Guide: docs/research/ULTRA_2026-12/25_WORDS_BUILD.md. */
import {Timeline, Word, norm} from '../../lib/timing';

/* ------------------------------------------------------------------ 1. size on a phone ------------------------------------------------------------------ */
/** A Short is watched on a phone held at about 30 cm. The 1080 px frame is about 65 mm wide there: 0.06 mm a pixel.
    Sizes below are CAP HEIGHT (the height of a capital letter) in pixels of the 1080 x 1920 frame. */
export const PHONE = {mmPerPx: 65 / 1080, viewCm: 30} as const;
/** cap height as a share of the font size, for the channel's fonts */
export const CAP_RATIO: Record<string, number> = {montserrat: 0.7, cinzel: 0.7, garamond: 0.65, patrick: 0.68, marker: 0.72};
export type TextRole = 'caption' | 'headline' | 'key' | 'verse' | 'label' | 'ref' | 'note';
/** The smallest cap height for each job a text has. `note` is the one role that may be small: a source line nobody
    has to read to follow the video (and it still may not go under 22). */
export const MIN_CAP: Record<TextRole, number> = {caption: 60, headline: 54, key: 60, verse: 34, label: 30, ref: 26, note: 22};
/** cap height in millimetres on the phone, and the angle it fills at reading distance (degrees) */
export const capOnPhone = (capPx: number) => { const mm = capPx * PHONE.mmPerPx; return {mm, deg: (Math.atan(mm / (PHONE.viewCm * 10)) * 180) / Math.PI}; };
export const capOf = (fontPx: number, font: keyof typeof CAP_RATIO | string) => fontPx * (CAP_RATIO[font] ?? 0.68);
/** the font size a role needs, in a font */
export const fontFor = (role: TextRole, font: keyof typeof CAP_RATIO | string) => Math.ceil(MIN_CAP[role] / (CAP_RATIO[font] ?? 0.68));

/* ------------------------------------------------------------------ 2. where words may sit ------------------------------------------------------------------ */
/** The part of the frame in-picture words may use: below the top bar, above the title, left of the buttons. */
export const TEXT_SAFE = {left: 44, top: 0.08 * 1920, right: 0.85 * 1080, bottom: 0.78 * 1920, /** above this line the right edge is free of buttons */ buttonsFrom: 0.45 * 1920, rightAbove: 1080 - 44} as const;
export type Box = {x: number; y: number; w: number; h: number};
export const inTextSafe = (b: Box): {ok: boolean; why?: string} => {
  if (b.x < 0 || b.y < 0 || b.x + b.w > 1080 || b.y + b.h > 1920) return {ok: false, why: 'cut off by the edge of the frame'};
  if (b.x < TEXT_SAFE.left - 1) return {ok: false, why: 'too close to the left edge'};
  if (b.y < TEXT_SAFE.top - 1) return {ok: false, why: 'under the top bar (top 8 %)'};
  if (b.y + b.h > TEXT_SAFE.bottom + 1) return {ok: false, why: 'under the title and channel name (bottom 22 %)'};
  const right = b.y + b.h > TEXT_SAFE.buttonsFrom ? TEXT_SAFE.right : TEXT_SAFE.rightAbove;
  if (b.x + b.w > right + 1) return {ok: false, why: b.y + b.h > TEXT_SAFE.buttonsFrom ? 'under the buttons (right 15 %)' : 'too close to the right edge'};
  return {ok: true};
};
/* PHONE TRUTH (2026-12-24, skill phone-screen). ADDITIONS ONLY: nothing above changes, so finished videos lay out and
   check as they did. The true cover shapes of the YouTube Shorts player, for NEW layouts and for a kit "phone mode".
   The numbers are worked out in tools/phone/geometry.py; `npx tsx tools/qa_words.ts` checks that the two agree. */
/** One frame pixel on the commonest iPhone (6.1 inch: 982 of our 1080 px are on the glass), and a middle viewing distance. */
export const PHONE_2026 = {mmPerPx: 0.0663, viewCm: 33, tableDate: '2026-12-24'} as const;
/** Where a WORD may sit on every phone in the table: 90 px from each side (tall phones cut the sides off), at y 260 or
    lower (the clock strip ends at y 170; the app's icon row ends by y 260: search and menu at the right, a back arrow at
    the left), left of the button column from y 640 down, above the text block. A caption line is 760 px wide at most
    (the caption block is centred on x 490). These ARE `build_to` in tools/phone/cover_zones.json (the final table of
    2026-12-24 09:13 PST); `python tools/phone_view.py --card` prints them. Faces and key props: `clock` is their top line. */
export const PHONE_SAFE = {left: 90, rightAbove: 990, clock: 170, top: 260, right: 870, buttonsFrom: 640, bottom: 1490, captionWidth: 760} as const;
export const inPhoneSafe = (b: Box): {ok: boolean; why?: string} => {
  const S = PHONE_SAFE;
  if (b.x < 0 || b.y < 0 || b.x + b.w > 1080 || b.y + b.h > 1920) return {ok: false, why: 'cut off by the edge of the frame'};
  if (b.x < S.left - 1) return {ok: false, why: 'cut off at the left on tall phones (keep 90 px)'};
  if (b.x + b.w > S.rightAbove + 1) return {ok: false, why: 'cut off at the right on tall phones (keep 90 px)'};
  if (b.y < S.clock - 1) return {ok: false, why: 'under the clock strip (above y 170)'};
  if (b.y < S.top - 1) return {ok: false, why: "in the app's top row: search and menu icons at the right, a back arrow at the left (words start at y 260 or lower)"};
  if (b.y + b.h > S.buttonsFrom + 1 && b.x + b.w > S.right + 1) return {ok: false, why: "under YouTube's button column (right of x 870 from y 640 down)"};
  if (b.y + b.h > S.bottom + 1) return {ok: false, why: 'under the channel name and title (below y 1490)'};
  return {ok: true};
};
/** Capital heights to BUILD to, for an eye 30 to 36 cm from the phone. That distance is ASSUMED (measured for reading on
    phones, not for Shorts: skill phone-screen, EYE.md), so these are as sure as it is. Only label and note differ from MIN_CAP. */
export const MIN_CAP_PHONE: Record<TextRole, number> = {...MIN_CAP, label: 32, note: 26};
export const overlap = (a: Box, b: Box) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

/* ------------------------------------------------------------------ 3. how long words need ------------------------------------------------------------------ */
/** Seconds a text needs on screen to be read once: 0.4 s to find it and 0.2 s a word (0.25 for a verse, which is read
    more carefully). Words that are being SPOKEN as they light need no extra time. */
export const readTime = (text: string, role: TextRole = 'label') => { const n = text.split(/\s+/).filter(Boolean).length; return 0.4 + n * (role === 'verse' ? 0.25 : 0.2); };

/* ------------------------------------------------------------------ 4. the verse card ------------------------------------------------------------------ */
/** The longest text one verse card may hold, and the font size for a length (EB Garamond; never under the size that
    gives a 34 px cap height). A longer verse is cut to the part that is quoted (verseExcerpt). */
export const VERSE = {maxChars: 230, width: 900, pad: 58, sizes: [[60, 78], [105, 68], [160, 60], [230, 54]] as [number, number][]} as const;
export const verseSize = (text: string) => { for (const [n, s] of VERSE.sizes) if (text.length <= n) return s; return VERSE.sizes[VERSE.sizes.length - 1][1]; };
const tok = (s: string) => s.split(/\s+/).filter(Boolean);
/** Which words of a verse light, and when. The card's words are lined up, in order, with the words the narrator says
    between `from` and `to` (seconds); a card word that is spoken lights at the moment its word starts. Words of the
    verse that are not spoken stay as quiet text. */
export const verseLighting = (text: string, spoken: Word[], from = 0, to = Infinity): {word: string; at: number | null}[] => {
  const card = tok(text), sp = spoken.filter((w) => w.start >= from - 0.05 && w.start <= to + 0.05), a = card.map(norm), b = sp.map((w) => norm(w.word));
  // longest common run of words in order (classic table), so "let me first go" inside a longer verse finds its place
  const n = a.length, m = b.length, L: number[][] = Array.from({length: n + 1}, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = a[i] && a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out = card.map((word) => ({word, at: null as number | null}));
  // keep the lit words TOGETHER: start as late as the full match allows (a verse often has an early "in", "the" or "and"
  // that also appears in the quoted part), then take every following word as early as possible
  let i0 = 0; while (i0 < n && L[i0 + 1][0] === L[0][0]) i0++;
  for (let i = i0, j = 0; i < n && j < m;) { if (a[i] && a[i] === b[j]) { out[i].at = sp[j].start; i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
  return out;
};
/** A verse too long for one card: keep the sentence(s) around the quoted words, with "…" where text was cut. */
export const verseExcerpt = (text: string, lit: {at: number | null}[], max = VERSE.maxChars): string => {
  if (text.length <= max) return text;
  const w = tok(text), first = lit.findIndex((x) => x.at !== null), last = lit.length - 1 - [...lit].reverse().findIndex((x) => x.at !== null);
  let a = first < 0 ? 0 : first, b = first < 0 ? 0 : last;
  const len = () => w.slice(a, b + 1).join(' ').length + (a > 0 ? 2 : 0) + (b < w.length - 1 ? 2 : 0);
  for (let grew = true; grew;) { grew = false; if (b < w.length - 1) { b++; if (len() > max) b--; else grew = true; } if (a > 0) { a--; if (len() > max) a++; else grew = true; } }
  // end on whole sentences where the window allows it: never "… beginning with God. All things were …"
  const ends = (k: number) => /[.?!]["”’')]?$/.test(w[k]);
  if (a > 0 && !ends(a - 1)) { for (let k = a; k < (first < 0 ? b : first); k++) if (ends(k)) { a = k + 1; break; } }
  if (b < w.length - 1 && !ends(b)) { for (let k = b; k >= (first < 0 ? a : last); k--) if (ends(k)) { b = k; break; } }
  return (a > 0 ? '… ' : '') + w.slice(a, b + 1).join(' ') + (b < w.length - 1 ? ' …' : '');
};

/* ------------------------------------------------------------------ 5. captions that never break a name ------------------------------------------------------------------ */
/** the small words that sit inside a name: John THE Baptist, Gregory OF Nyssa */
const SMALL = new Set(['the', 'of']);
/** capitalised words that are not names: sentence openers and the reverent capitals (He, His, You) */
const NOT_NAME = new Set(('the then but and so when after before in on at he she they it his her him their this that these those now yet or if as for to from with by did does do was is are were why what who whom how where take go let listen our my your you we i me us not no even only some many most all every each later still because while until once here there maybe likely others another one two three four five six seven eight nine ten first second third thou thy thee yes').split(' '));
const BOOKS = new Set(['genesis', 'exodus', 'leviticus', 'numbers', 'deuteronomy', 'joshua', 'judges', 'ruth', 'samuel', 'kings', 'chronicles', 'ezra', 'nehemiah', 'esther', 'job', 'psalm', 'psalms', 'proverbs', 'ecclesiastes', 'isaiah', 'jeremiah', 'lamentations', 'ezekiel', 'daniel', 'hosea', 'joel', 'amos', 'obadiah', 'jonah', 'micah', 'nahum', 'habakkuk', 'zephaniah', 'haggai', 'zechariah', 'malachi', 'matthew', 'mark', 'luke', 'john', 'acts', 'romans', 'corinthians', 'galatians', 'ephesians', 'philippians', 'colossians', 'thessalonians', 'timothy', 'titus', 'philemon', 'hebrews', 'james', 'peter', 'jude', 'revelation']);
const NUM = /^(\d[\d,.:–-]*|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirty|forty|fifty|seventy|hundred|thousand|first|second|third)$/i;
const UNIT = /^(days?|nights?|years?|months?|weeks?|hours?|men|people|talents?|denarii|pieces|loaves|fish|baskets?|tribes|disciples|apostles|commandments|percent|century|miles?|cubits?|times|bc|ad)$/i;
/** set phrases this channel says often; a caption never splits them (add a video's own with `extra`) */
export const SET_PHRASES = ['Holy Spirit', 'Son of God', 'Son of Man', 'kingdom of God', 'kingdom of heaven', 'Lamb of God', 'Word of God', 'Old Testament', 'New Testament', 'Dead Sea', 'Red Sea', 'Sea of Galilee', 'Mount of Olives', 'Last Supper', 'Church Fathers', 'Roman Empire', 'the third day', 'Most High', 'Good News', 'Jesus Christ', 'Christ Jesus', 'Lord Jesus'];
const stripL = (w: string) => w.replace(/^[“"'(\[]+/, ''), bare = (w: string) => stripL(w).replace(/[”"'.,;:!?…)\]—]+$/, '');
const endsThought = (w: string) => /[.?!…:;,—]["”')]?$/.test(w);
// a sentence opener with a contraction (It's, That's, He's, You'd) is not the first word of a name (2026-12-22: "It's Nicholas" was glued and shrunk under the caption floor)
const isCap = (w: string) => (/^[A-Z][a-z’']/.test(bare(w)) || /^[A-Z]{2,}$/.test(bare(w))) && !NOT_NAME.has(norm(w)) && !NOT_NAME.has(norm(bare(w).replace(/['’](s|re|ll|ve|d|m)$/i, '')));
const isAbbr = (w: string) => /^(st|sts|mt|dr)\.$/i.test(stripL(w));
/** Phrases in a narration that a caption must never split: names of two or more words ("John the Baptist", "Mary
    Magdalene", "St. Paul"), a number with its unit ("three days", "40 years"), a verse reference ("Matthew 8:22"),
    and the set phrases. Give the result to the caption component as `keep`. */
export const autoKeep = (words: Word[], extra: string[] = []): string[] => {
  const out = new Set<string>(), W = words.map((w) => w.word), has = (p: string) => { const t = tok(p).map(norm); return W.some((_, i) => t.every((x, k) => norm(W[i + k] ?? '') === x)); };
  for (const p of [...SET_PHRASES, ...extra]) if (has(p)) out.add(p);
  const phrase = (i: number, j: number) => W.slice(i, j + 1).map((w, k) => (k === j - i ? bare(w) : stripL(w))).join(' ');
  let skipTo = 0;
  for (let i = 0; i < W.length; i++) {
    // a name of two or more words: Mary Magdalene, John the Baptist, Gregory of Nyssa, St. Paul, King Herod.
    // It never runs over the end of a thought, and the small words inside it are only "the" and "of".
    if (i >= skipTo && isCap(W[i]) && (!endsThought(W[i]) || isAbbr(W[i]))) {
      let j = i; while (W[j + 1] && (!endsThought(W[j]) || isAbbr(W[j])) && (isCap(W[j + 1]) || (SMALL.has(norm(W[j + 1])) && W[j + 2] && isCap(W[j + 2]) && !endsThought(W[j + 1])))) j += isCap(W[j + 1]) ? 1 : 2;
      if (j > i && j - i <= 3) { out.add(phrase(i, j)); skipTo = j + 1; }
    }
    // a verse reference: Matthew 8:22, First Corinthians 15, Psalm 22
    if (BOOKS.has(norm(W[i])) && W[i + 1] && /^\d/.test(bare(W[i + 1])) && !endsThought(W[i])) out.add(phrase(i > 0 && /^(first|second|third|1|2|3)$/i.test(bare(W[i - 1])) ? i - 1 : i, i + 1));
    // a number and its unit: three days, 40 years, 30 pieces
    if (NUM.test(bare(W[i])) && W[i + 1] && UNIT.test(bare(W[i + 1])) && !endsThought(W[i])) out.add(phrase(i, i + 1));
  }
  return [...out];
};
/** Does a caption list split any of the kept phrases? `chunks` = the words of each caption, in order. */
export const splitNames = (chunks: string[][], keep: string[]): string[] => {
  const bad: string[] = [], flat: {w: string; c: number}[] = []; chunks.forEach((c, ci) => c.forEach((w) => flat.push({w: norm(w), c: ci})));
  for (const p of keep) { const t = tok(p).map(norm).filter(Boolean); for (let i = 0; i + t.length <= flat.length; i++) if (t.every((x, k) => flat[i + k].w === x) && flat[i].c !== flat[i + t.length - 1].c) bad.push(p); }
  return [...new Set(bad)];
};

/* ------------------------------------------------------------------ 6. diagrams: at most two things to read at once ------------------------------------------------------------------ */
/** A diagram shows its labels one after another. A label is LIVE (full strength) from the moment it appears until the
    second label after it appears; older labels fade to a quiet tone. So the eye never has more than two fresh things. */
export const LIVE_MAX = 2;
export const liveItems = (ats: number[], t: number): {shown: boolean[]; live: boolean[]} => {
  const order = ats.map((at, i) => ({at, i})).filter((x) => x.at <= t).sort((a, b) => a.at - b.at), liveSet = new Set(order.slice(-LIVE_MAX).map((x) => x.i));
  return {shown: ats.map((at) => at <= t), live: ats.map((_, i) => liveSet.has(i))};
};
/** strength of a label: 0 before it appears, 1 while live, `quiet` once two newer ones have come (eased over 0.25 s) */
export const itemStrength = (ats: number[], i: number, t: number, quiet = 0.42): number => {
  if (t < ats[i]) return 0;
  const later = ats.filter((a) => a > ats[i] || (a === ats[i] && ats.indexOf(a) > i)).sort((x, y) => x - y), out = later[LIVE_MAX - 1];
  if (out === undefined || t < out) return 1;
  const k = Math.min(1, (t - out) / 0.25); return 1 - (1 - quiet) * k * k * (3 - 2 * k);
};

/* ------------------------------------------------------------------ 7. key words from the narration ------------------------------------------------------------------ */
/** The times a key word is spoken (every time, or only the nth). For kinetic type that lands ON the word. */
export const wordTimes = (tl: Timeline, word: string, nth?: number): number[] => {
  const all = tl.spoken.filter((w) => norm(w.word) === norm(word)).map((w) => w.start);
  return nth === undefined ? all : all[nth - 1] === undefined ? [] : [all[nth - 1]];
};
