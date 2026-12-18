/* EDIT RHYTHM PLANNER — from the word timings to a cut plan with shot sizes, angles, moves and pattern interrupts
   (T4 camera upgrade 2026-12-18; CLI: npx tsx tools/qa_continuity.ts --rhythm src/data/<name>_words.json …;
   doc docs/research/2026-12-18_UPGRADE/04_CAMERA.md §Edit rhythm).

   Plain words: WHERE we cut matters as much as what we show. The best editors cut for emotion first, then story, then
   rhythm (Walter Murch's "rule of six"), and they cut on the natural breaks of the voice: the start of a sentence, after a
   pause, on "but" / "so". Shot lengths should vary like music (long-short-short-long), not tick like a metronome — film
   shot lengths follow a "1/f" pattern that matches how attention works (Cutting et al. 2010). This planner proposes the
   cuts for a video from its voice-over: the hook's first cut in the 1.8–3.2 s window, the variation-engine rhythm profile
   (steady / accelerate / breath-burst / pulse-hold), a size + angle progression per section, and an "inner change" for
   any shot that runs long. The SCRIPT and the director still decide — this is a strong first draft of the edit.

   Pure TS, no imports from React/remotion. */
import {ShotAngle, ShotSize} from './ShotPresets';

export type Word = {word: string; start: number; end: number};
export type SectionType = 'hook' | 'proof' | 'story' | 'rehook' | 'answer' | 'turn' | 'payoff';
export type Section = {type: SectionType; from: number; to: number};
export type RhythmProfile = 'steady' | 'accelerate' | 'breath-burst' | 'pulse-hold';
export type PlannedCut = {
  t: number; wordIndex: number; word: string; section: SectionType;
  reason: string; size: ShotSize; angle: ShotAngle | 'ots'; move: string; forced?: boolean;
};
export type InnerChange = {t: number; inShotFrom: number; what: string};

const isEnd = (w: string) => /[.?!…]["')\]]*$/.test(w) || /—$/.test(w);
const isComma = (w: string) => /[,;:]["')\]]*$/.test(w);
const TURN_WORDS = new Set(['but', 'so', 'then', 'therefore', 'yet', 'until', 'because', 'and', 'instead', 'now', 'except', 'still']);

/** Default section map when none is given (CLAUDE.md retention max + HOOK_TIMING): hook ≤ 2.6 s · proof to 7 s · story ·
    re-hook at 45 % · answer at 65 % · turn at 78 % · payoff = the last sentence. */
export const defaultSections = (words: Word[]): Section[] => {
  const end = words.length ? words[words.length - 1].end : 40;
  let lastSentence = end - 2.5;
  for (let i = words.length - 2; i >= 0; i--) if (isEnd(words[i].word)) { lastSentence = words[i + 1].start; break; }
  const S = (type: SectionType, a: number, b: number): Section => ({type, from: a, to: b});
  return [S('hook', 0, 2.6), S('proof', 2.6, 7), S('story', 7, end * 0.45), S('rehook', end * 0.45, end * 0.52), S('story', end * 0.52, end * 0.65),
    S('answer', end * 0.65, end * 0.78), S('turn', end * 0.78, lastSentence), S('payoff', lastSentence, end + 1)];
};
const sectionAt = (secs: Section[], t: number) => secs.find((s) => t >= s.from && t < s.to)?.type ?? 'story';

/** Ideal shot length (s) by profile, section and position (0..1 through the video). */
export const idealLength = (profile: RhythmProfile, section: SectionType, pos: number): [number, number, number] => {
  // [min, ideal, max]
  if (section === 'hook') return [1.8, 2.3, 3.2];
  if (section === 'proof') return [1.2, 1.8, 2.6];
  if (section === 'payoff') return [1.6, 2.6, 4.0];
  switch (profile) {
    case 'steady': return [1.6, 2.4, 3.0];
    case 'accelerate': { const k = Math.min(1, pos / 0.65); const ideal = 3.0 - 1.4 * k; return section === 'answer' ? [1.8, 2.2, 3.2] : [ideal * 0.7, ideal, ideal * 1.25]; }
    case 'breath-burst': return section === 'rehook' ? [0.7, 0.95, 1.3] : [2.2, 2.9, 3.4];
    case 'pulse-hold': return section === 'turn' ? [2.4, 3.0, 3.6] : [1.3, 1.8, 2.4];
  }
};

/** Size/angle/move suggestion per section, cycling so no two neighbours repeat (shot-design §1 + E1 angle grammar). */
const PLAN: Record<SectionType, {size: ShotSize; angle: ShotAngle | 'ots'; move: string}[]> = {
  hook: [{size: 'CU', angle: 'low', move: 'push-in from frame 0, landing on the key word'}],
  proof: [{size: 'INSERT', angle: 'eye', move: 'hold + highlight builds item by item'}, {size: 'MCU', angle: 'low', move: 'same subject, new angle'}],
  story: [{size: 'WS', angle: 'high', move: 'establish in depth, crane/reveal'}, {size: 'MS', angle: 'eye', move: 'truck with a foreground pass'},
    {size: 'MCU', angle: 'ots', move: 'OTS hold, breathe'}, {size: 'CU', angle: 'low', move: 'slow push on the key word'}, {size: 'INSERT', angle: 'eye', move: 'hands / object, 0.6–1.2 s'},
    {size: 'FS', angle: 'eye', move: 'follow (CameraOperator) with lead room'}],
  rehook: [{size: 'ECU', angle: 'pov', move: 'POV or a new angle type — a visual surprise'}, {size: 'WS', angle: 'overhead', move: 'scale reveal / pull-out'}],
  answer: [{size: 'MCU', angle: 'low', move: 'strongest angle; slow push landing on the answer word'}, {size: 'CU', angle: 'eye', move: 'hearer\'s reaction, eyes first'}],
  turn: [{size: 'MS', angle: 'eye', move: 'arc 15–30° (a turn of thought)'}, {size: 'INSERT', angle: 'eye', move: 'the through-line object, new angle'}],
  payoff: [{size: 'CU', angle: 'low', move: 'push landing on the LAST word; cut 0.3–0.6 s after; LoopWhip into frame 0'}],
};

/** Plan the cuts. `firstCut` overrides the hook's target (snap 1.5 · standard 2.3 · held 4.2 — variation engine hook length). */
export const planCuts = (words: Word[], o: {profile?: RhythmProfile; sections?: Section[]; firstCut?: number} = {}) => {
  const profile = o.profile ?? 'steady';
  const secs = o.sections ?? defaultSections(words);
  const end = words.length ? words[words.length - 1].end : 0;
  // candidate cut points = word starts, scored by how natural a cut is there
  const cand = words.map((w, i) => {
    const prev = words[i - 1];
    const gap = prev ? w.start - prev.end : 0;
    let score = 0; const why: string[] = [];
    if (!prev || isEnd(prev.word)) { score += 3; why.push('new sentence'); }
    if (gap >= 0.3) { score += 2; why.push(`after a ${gap.toFixed(2)} s pause`); } else if (gap >= 0.15) { score += 1; why.push('small pause'); }
    if (TURN_WORDS.has(w.word.toLowerCase().replace(/[^a-z]/g, ''))) { score += 2; why.push(`on "${w.word}" (but/therefore)`); }
    if (prev && isComma(prev.word)) { score += 1; why.push('after a comma'); }
    // cut a hair BEFORE the word (2 frames) so the new picture is there when the word lands
    return {t: Math.max(0, w.start - 2 / 30), i, score, why: why.join(', ') || 'mid-phrase'};
  });
  const cuts: PlannedCut[] = [];
  const counters: Partial<Record<SectionType, number>> = {};
  const pick = (sec: SectionType) => { const L = PLAN[sec]; const k = counters[sec] ?? 0; counters[sec] = k + 1; return L[k % L.length]; };
  let last = 0;
  // the hook's first cut
  const hookT = o.firstCut ?? 2.3;
  const choose = (lo: number, ideal: number, hi: number) => {
    const inWin = cand.filter((c) => c.t >= lo && c.t <= hi);
    if (!inWin.length) {
      const near = cand.reduce((b, c) => (Math.abs(c.t - ideal) < Math.abs(b.t - ideal) ? c : b), cand[0]);
      return near ? {...near, forced: true} : null;
    }
    const best = inWin.reduce((b, c) => (c.score - Math.abs(c.t - ideal) * 1.5 > b.score - Math.abs(b.t - ideal) * 1.5 ? c : b));
    return {...best, forced: best.score === 0};
  };
  const first = choose(Math.max(1.5, hookT - 0.6), hookT, hookT + 0.9);
  if (first && first.t > 0.5) {
    const sec = sectionAt(secs, first.t + 0.1);
    cuts.push({t: +first.t.toFixed(3), wordIndex: first.i, word: words[first.i].word, section: sec, reason: `first cut (escalate, SAME subject) — ${first.why}`, ...pick(sec === 'hook' ? 'proof' : sec), forced: first.forced || undefined});
    last = first.t;
  }
  let guard = 0;
  while (last < end - 1.2 && guard++ < 200) {
    const sec = sectionAt(secs, last + 0.1);
    if (sec === 'payoff' && end - last < 4.5) break;              // the payoff is ONE shot unless the last line is long
    const [mn, ideal, mx] = idealLength(profile, sec, last / Math.max(1, end));
    const c = choose(last + mn, last + ideal, last + mx);
    if (!c || c.t <= last + 0.3) break;
    if (c.t > end - 0.9) break;                                   // nothing ending-shaped: the payoff shot carries the end
    const s2 = sectionAt(secs, c.t + 0.1);
    cuts.push({t: +c.t.toFixed(3), wordIndex: c.i, word: words[c.i].word, section: s2, reason: c.why, ...pick(s2), forced: c.forced || undefined});
    last = c.t;
  }
  // make sure the payoff gets its own shot on the last sentence
  const payoff = secs.find((s) => s.type === 'payoff');
  if (payoff && !cuts.some((c) => Math.abs(c.t - payoff.from) < 0.8)) {
    const c = cand.reduce((b, x) => (Math.abs(x.t - payoff.from) < Math.abs(b.t - payoff.from) ? x : b), cand[0]);
    if (c && c.t > (cuts[cuts.length - 1]?.t ?? 0) + 0.8) cuts.push({t: +c.t.toFixed(3), wordIndex: c.i, word: words[c.i].word, section: 'payoff', reason: 'the payoff line gets its own shot', ...PLAN.payoff[0]});
  }
  cuts.sort((a, b) => a.t - b.t);
  // inner changes for long shots (> 2.6 s): a push/rack/actor beat on the strongest word inside
  const bounds = [0, ...cuts.map((c) => c.t), end + 0.4];
  const inner: InnerChange[] = [];
  for (let k = 0; k < bounds.length - 1; k++) {
    const a = bounds[k], b = bounds[k + 1];
    if (b - a <= 2.6) continue;
    const mid = (a + b) / 2;
    const w = words.reduce((best, x, i) => (x.start > a + 0.8 && x.start < b - 0.6 && Math.abs(x.start - mid) < Math.abs((words[best]?.start ?? 1e9) - mid) ? i : best), -1);
    inner.push({t: w >= 0 ? words[w].start : mid, inShotFrom: a, what: `inner change on "${w >= 0 ? words[w].word : '—'}": the move lands / a rack / an actor beat (shot ${(b - a).toFixed(1)} s)`});
  }
  return {cuts, inner, stats: rhythmStats(bounds), sections: secs, profile};
};

/** Shot-length statistics: ASL, coefficient of variation (variety), longest, share over 3 s, and the "metronome" flag. */
export const rhythmStats = (bounds: number[]) => {
  const L: number[] = [];
  for (let i = 0; i < bounds.length - 1; i++) L.push(bounds[i + 1] - bounds[i]);
  const n = Math.max(1, L.length);
  const asl = L.reduce((a, b) => a + b, 0) / n;
  const sd = Math.sqrt(L.reduce((a, b) => a + (b - asl) ** 2, 0) / n);
  // lag-1 autocorrelation: Cutting's films show positive (slow swells of long and short runs), metronomes show ~0 or negative
  let ac = 0; for (let i = 1; i < L.length; i++) ac += (L[i] - asl) * (L[i - 1] - asl);
  ac = L.length > 2 && sd > 0 ? ac / ((L.length - 1) * sd * sd) : 0;
  return {shots: L.length, asl: +asl.toFixed(2), cv: +(sd / (asl || 1)).toFixed(2), longest: +Math.max(0, ...L).toFixed(2), over3s: +(L.filter((x) => x > 3).length / n).toFixed(2), lag1: +ac.toFixed(2), metronome: sd / (asl || 1) < 0.18};
};

/** Check an existing cut list (seconds) against the channel's rhythm contracts. */
export const checkRhythm = (cuts: number[], dur: number) => {
  const out: string[] = [];
  const c = [...cuts].sort((a, b) => a - b);
  if (!c.length || c[0] < 1.8 || c[0] > 3.2) out.push(`first cut at ${c[0]?.toFixed(2) ?? '—'} s (contract 1.8–3.2 s; snap hooks 1.2–1.8 s by choice)`);
  const st = rhythmStats([0, ...c, dur]);
  if (st.asl > 2.8) out.push(`average shot ${st.asl} s (> 2.8)`);
  if (st.longest > 3.5) out.push(`a ${st.longest} s shot — needs an inner change`);
  if (st.metronome) out.push(`shot lengths too even (CV ${st.cv}) — vary them`);
  const lastCut = c[c.length - 1] ?? 0;
  if (dur - lastCut < 1.2) out.push('a cut in the last 1.2 s — the payoff shot should carry the ending');
  return {issues: out, stats: st};
};
