// Word timings from the voiceover -> scene start times
export type Word = {word: string; start: number; end: number};

export const norm = (s: string) =>
  s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]/g, '');

export class Timeline {
  words: Word[];
  spoken: (Word & {i: number})[];
  constructor(words: Word[], public fps: number) {
    this.words = words;
    this.spoken = words.map((w, i) => ({...w, i})).filter((w) => norm(w.word) !== '');
  }
  private find(phrase: string, after: number) {
    const toks = phrase.split(/\s+/).map(norm).filter(Boolean);
    for (let i = 0; i <= this.spoken.length - toks.length; i++) {
      if (this.spoken[i].start < after - 0.001) continue;
      if (toks.every((t, k) => norm(this.spoken[i + k].word) === t)) return [i, i + toks.length - 1];
    }
    throw new Error(`Phrase not found in voiceover: "${phrase}"`);
  }
  /** Seconds when `phrase` starts being spoken (first match at/after `after`). */
  at(phrase: string, after = 0) {
    return this.spoken[this.find(phrase, after)[0]].start;
  }
  /** Seconds when `phrase` finishes being spoken. */
  end(phrase: string, after = 0) {
    return this.spoken[this.find(phrase, after)[1]].end;
  }
  /** Index range (into spoken[]) of a phrase. */
  range(phrase: string, after = 0) {
    return this.find(phrase, after);
  }
  /** Is the narrator speaking at time t (seconds)? Used to move mouths. */
  speaking(t: number) {
    return this.spoken.some((w) => t >= w.start - 0.03 && t <= w.end + 0.03);
  }
  get duration() {
    return this.words.length ? this.words[this.words.length - 1].end : 0;
  }
  f(sec: number) {
    return Math.round(sec * this.fps);
  }
}
