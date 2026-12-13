import words from '../../data/coal_miner_words.json';
export type Word = {word: string; start: number; end: number};
export const WORDS = words as Word[];
/** time of the n-th (0-based) occurrence of a word (punctuation ignored) — every cut/cue is keyed to a spoken word */
export function at(word: string, n = 0): number {
  const w = word.toLowerCase();
  const hits = WORDS.filter((x) => x.word.toLowerCase().replace(/[^a-z0-9']/g, '') === w);
  if (!hits[n]) throw new Error(`word not found: ${word} #${n}`);
  return hits[n].start;
}
