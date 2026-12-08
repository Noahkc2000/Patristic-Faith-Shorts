/* STICKMAN VIDEOS — the BEAT TIMELINE engine (owner 2026-12-07, Rick's-Clips pacing spec §5).
   A video = a list of 1.8–2.5 s BEATS. Each beat:
     · starts on a spoken word (from the STT word timings — never a hard-coded second),
     · is drawn by ONE small scene component in that video's scenes/ folder,
     · names the ACTION that visibly happens on its key word (QA fails a beat with no action),
     · may carry the camera move and the emotion, for the director's table.
   Each video keeps its own   src/stickman/<video>/timeline.ts   (exports TIMELINE) and   src/stickman/<video>/scenes/*.tsx.
   Why per video (not one src/timeline.ts): src/scenes/ already holds the Christian channel's scenes, and the channel rule
   keeps Stickman code inside src/stickman/. Same idea, one folder per video.
   Tools:  npx tsx tools/qa_stick_beats.ts src/stickman/<video>/timeline.ts      (pacing + "show every clause" check)
           bash tools/stick_render_beat.sh <Comp> src/stickman/<video>/timeline.ts <beatId> <prev.mp4> <out.mp4>  (re-render ONE beat) */
import type React from 'react';

export type Word = {word: string; start: number; end: number};
export const FPS = 30;
export const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

/** props every beat scene receives */
export type BeatProps = {
  t: number; // global time (s) — use for word lookups and continuous motion that crosses cuts
  lt: number; // local time since the beat started (s)
  beat: ResolvedBeat;
  w: (word: string, after?: number) => number; // start time of a word (first match at/after `after`)
  we: (word: string, after?: number) => number; // end time of a word
};

export type Beat = {
  id: string; // 'b01', 'b02' … (stable: the render tool finds beats by id)
  word: string; // the word that starts the beat (cut lands ON its first frame)
  after?: number; // disambiguate repeated words: only match at/after this time (s) — or use the previous beat automatically
  lead?: number; // cut this many seconds BEFORE the word (default 0.03 = 1 frame, so the picture is ready as the word hits)
  key?: string; // the key word the action lands on (defaults to `word`)
  action: string; // what visibly changes on the key word ("pig pops in", "Douglas snaps to angry", "punch-in on the gauge")
  scene: React.FC<BeatProps>;
  camera?: string; // 'push' | 'punch' | 'whip' | 'drift' … (for the director's table; the scene does the move)
  emotion?: string;
  hold?: boolean; // deliberate long hold (the silence drop) — QA allows up to 3.0 s without a warning
};

export type Timeline = {
  name: string; // e.g. 'stick_pig'
  words: Word[];
  beats: Beat[];
  endPad?: number; // seconds after the last word before the cut (hidden ending: 0.3–0.5)
  audio?: string; // public/ path of the mastered/tightened voice
};

export type ResolvedBeat = Beat & {start: number; end: number; keyT: number; from: number; dur: number};

export function finder(words: Word[]) {
  const w = (word: string, after = 0) => words.find((x) => norm(x.word) === norm(word) && x.start >= after - 0.001)?.start ?? NaN;
  const we = (word: string, after = 0) => words.find((x) => norm(x.word) === norm(word) && x.start >= after - 0.001)?.end ?? NaN;
  return {w, we};
}

/** words → beat start/end seconds and frames. Each beat's word is searched AFTER the previous beat's start. */
export function resolveTimeline(tl: Timeline): ResolvedBeat[] {
  const {w} = finder(tl.words);
  const out: ResolvedBeat[] = [];
  let prev = 0;
  for (const b of tl.beats) {
    const ws = w(b.word, b.after ?? prev);
    if (Number.isNaN(ws)) throw new Error(`timeline ${tl.name}: beat ${b.id} — word "${b.word}" not found after ${prev.toFixed(2)} s`);
    const start = out.length === 0 ? 0 : Math.max(0, ws - (b.lead ?? 0.03));
    const keyT = b.key ? w(b.key, ws) : ws;
    if (Number.isNaN(keyT)) throw new Error(`timeline ${tl.name}: beat ${b.id} — key word "${b.key}" not found`);
    out.push({...b, start, end: 0, keyT, from: 0, dur: 0});
    prev = ws;
  }
  const last = tl.words[tl.words.length - 1].end + (tl.endPad ?? 0.4);
  out.forEach((b, i) => {
    b.end = i + 1 < out.length ? out[i + 1].start : last;
    b.from = Math.round(b.start * FPS);
    b.dur = Math.max(1, Math.round(b.end * FPS) - b.from);
  });
  return out;
}

export const timelineFrames = (tl: Timeline) => {
  const r = resolveTimeline(tl);
  const b = r[r.length - 1];
  return b.from + b.dur;
};

export type BeatIssue = {id: string; level: 'FAIL' | 'WARN'; msg: string};
/** the pacing contract: beats 1.8–2.5 s (warn outside), never > 3.0 s (fail), an action on every beat,
    18–25 cuts per 45–60 s (scaled: one cut per ≤ 2.5 s on average), the key word inside the beat. */
export function checkBeats(tl: Timeline): {issues: BeatIssue[]; beats: ResolvedBeat[]; perMin: number; avg: number} {
  const beats = resolveTimeline(tl);
  const issues: BeatIssue[] = [];
  for (const b of beats) {
    const d = b.end - b.start;
    if (d > 3.0 && !(b.hold && d <= 3.6)) issues.push({id: b.id, level: 'FAIL', msg: `${d.toFixed(2)} s on one beat (max 3.0) — split it`});
    else if (d > 2.5 && !b.hold) issues.push({id: b.id, level: 'WARN', msg: `${d.toFixed(2)} s (target 1.8–2.5)`});
    if (d < 1.0) issues.push({id: b.id, level: 'WARN', msg: `${d.toFixed(2)} s is very short — fine for a punch, not for a new idea`});
    if (!b.action || b.action.trim().length < 4) issues.push({id: b.id, level: 'FAIL', msg: 'no ACTION on the key word ("show every clause")'});
    if (b.keyT < b.start - 0.001 || b.keyT >= b.end) issues.push({id: b.id, level: 'FAIL', msg: `key word at ${b.keyT.toFixed(2)} s is outside the beat`});
  }
  // CINEMATOGRAPHY §7: never more than two whip pans / crash zooms / scale-throughs back to back (disorienting)
  const fast = (b: ResolvedBeat) => /whip|crash|through|punch/i.test(b.camera ?? '');
  for (let i = 2; i < beats.length; i++) {
    if (fast(beats[i]) && fast(beats[i - 1]) && fast(beats[i - 2])) issues.push({id: beats[i].id, level: 'WARN', msg: `3rd fast camera move in a row (${beats[i - 2].id}–${beats[i].id}) — max two whips/crash zooms back to back`});
  }
  const total = beats[beats.length - 1].end;
  const avg = total / beats.length;
  if (avg > 2.5) issues.push({id: '*', level: 'FAIL', msg: `average beat ${avg.toFixed(2)} s — needs more cuts (≤ 2.5 s average; 18–25 cuts per 45–60 s)`});
  return {issues, beats, perMin: (beats.length / total) * 60, avg};
}
