/* =====================================================================================================================
   faceMath — tiny shared helpers for the FACE UPGRADE modules in src/engine/face/ (2026-12-18, track T2 "faces").
   Everything is a PURE function: the same inputs always give the same output, so a frame renders the same every time.
   No unseeded random numbers (seeded hashes instead), no linear easing on anything a viewer sees move.
   Plain words for the owner: these are the "rulers and dice" the face modules share — easing curves, a seeded dice that
   always rolls the same number for the same name, and a smooth wobble (noise) for tiny living movements.
   ===================================================================================================================== */

export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/* ---------------- easing (never linear on faces) ---------------- */
export const easeOutCubic = (u: number) => 1 - Math.pow(1 - clamp(u), 3);
export const easeInQuad = (u: number) => clamp(u) * clamp(u);
export const easeInCubic = (u: number) => Math.pow(clamp(u), 3);
export const easeInOutSine = (u: number) => -(Math.cos(Math.PI * clamp(u)) - 1) / 2;
export const smoothstep = (u: number) => { const k = clamp(u); return k * k * (3 - 2 * k); };
/** a saccade's position profile: velocity peaks early (≈ 40 % of the move) and tails off — eyes accelerate harder than
 *  they brake. Skewed smoothstep: fast start, soft landing. */
export const saccadeProfile = (u: number) => { const k = clamp(u); return 1 - Math.pow(1 - smoothstep(k), 1.6); };

/** One whole move, 0 → 1 over u 0..1, with a small wind-up the other way first (`antic`, a share of the move) and a small
 *  carry past the end that settles back (`over`). Minimum-jerk in the middle, speed 0 at both ends. antic 0 and over 0 = a
 *  plain minimum-jerk move. (Life engine 2026-12-25; used only when a plan gives a `headStyle` or a `flow`.) */
export const flowCurve = (u0: number, antic = 0, over = 0) => {
  const u = clamp(u0), a = antic > 0 ? 0.09 : 0, b = over > 0 ? 0.78 : 1;
  const x = clamp((u - a) / (b - a)), main = x * x * x * (x * (6 * x - 15) + 10);
  const bump = (v: number) => (v <= 0 || v >= 1 ? 0 : Math.sin(Math.PI * v) ** 2);
  return main - antic * bump(u / 0.28) + over * bump((u - 0.62) / 0.38);
};

/* ---------------- seeded randomness (deterministic) ---------------- */
/** string/number → 32-bit hash (FNV-1a) */
const hash32 = (s: string) => {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  // final avalanche (murmur3 fmix)
  h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16;
  return h >>> 0;
};
/** seeded uniform number in [0, 1) — the same key always gives the same number */
export const rand01 = (...key: (string | number)[]) => hash32(key.join('|')) / 4294967296;
/** seeded standard normal (Box–Muller) */
export const randNorm = (...key: (string | number)[]) => {
  const u1 = Math.max(1e-9, rand01(...key, 'n1')), u2 = rand01(...key, 'n2');
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
};
/** seeded LOG-NORMAL draw with a given mean and coefficient of variation (sd / mean). Human intervals (blinks, fixations,
 *  glances) are right-skewed like this: many short ones, a few long ones — never evenly spaced like a metronome. */
export const randLogNormal = (mean: number, cv: number, ...key: (string | number)[]) => {
  const s2 = Math.log(1 + cv * cv), mu = Math.log(mean) - s2 / 2;
  return Math.exp(mu + Math.sqrt(s2) * randNorm(...key));
};

/** smooth 1-D value noise in [-1, 1] (seeded) — for drifts and tremors */
export const noise1 = (x: number, ...key: (string | number)[]) => {
  const i = Math.floor(x), f = x - i;
  const a = rand01(...key, i) * 2 - 1, b = rand01(...key, i + 1) * 2 - 1;
  return lerp(a, b, smoothstep(f));
};

/** attack · hold · release envelope in frames (ease-out up, ease-in-out down) */
export const envelope = (f: number, attack: number, hold: number, release: number) =>
  f < 0 ? 0 : f < attack ? easeOutCubic(f / Math.max(1e-6, attack)) : f < attack + hold ? 1
    : f < attack + hold + release ? 1 - easeInOutSine((f - attack - hold) / Math.max(1e-6, release)) : 0;

/** word timing as produced by tools/stt.py (src/data/<name>_words.json) */
export type Word = {word: string; start: number; end: number};
/** a Rhubarb mouth cue (src/data/<name>_mouth.json → mouthCues) */
export type MouthCue = {start: number; end: number; value: string};

/** Split word timings into PHRASES (breath groups): a new phrase starts after a gap ≥ `gap` s or after . ? ! ; : */
export function phrasesOf(words: Word[], gap = 0.3): {start: number; end: number; words: Word[]; last: string}[] {
  const out: {start: number; end: number; words: Word[]; last: string}[] = [];
  let cur: Word[] = [];
  const flush = () => { if (cur.length) out.push({start: cur[0].start, end: cur[cur.length - 1].end, words: cur, last: cur[cur.length - 1].word}); cur = []; };
  words.forEach((w, i) => {
    if (cur.length && (w.start - cur[cur.length - 1].end >= gap)) flush();
    cur.push(w);
    if (/[.?!;:]["'”’)]*$/.test(w.word) && i < words.length - 1) flush();
  });
  flush();
  return out;
}
