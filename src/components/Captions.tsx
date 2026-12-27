import React from 'react';
import {Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT} from '../theme';
import {norm, Timeline, Word} from '../lib/timing';

// Caption rules (see CLAUDE.md): 1–3 words at a time, ALL CAPS Montserrat ExtraBold ~92px,
// spoken word in gold #E6C65C, others off-white, thick dark outline + small shadow,
// upper-middle (~1/3 down), 3-frame "pop" entrance, emphasis words used sparingly.

type Chunk = {words: (Word & {i: number})[]; start: number; end: number; emphasis: boolean; title?: boolean; cut?: number};

export type CaptionOptions = {
  emphasis?: string[]; // single words to emphasise (bigger + fully gold)
  emphasisAt?: number[]; // optional: only the occurrences of those words that start at these times (±0.1 s) are emphasised
  hide?: [string, string][]; // phrase ranges with no captions (e.g. a quote shown on screen)
  titles?: {phrase: string; lines: string[]}[]; // a phrase shown as a big stacked title block
  maxWords?: number; // words per caption (default 3)
  maxChars?: number; // characters per caption when it has 2+ words (default 15)
  keep?: string[]; // names / set phrases that must never be split across captions (shown together, on two lines if long)
  hideTrim?: boolean; // opt-in: the caption before a hidden range clears when that range starts (no overlap with the on-screen quote)
  /** opt-in (2026-12-21): picture cuts (seconds) at which a caption whose words are already SAID clears, so the last words about
   *  one place never hang over the next place */
  clearAt?: number[];
  /** opt-in (phone truth, 2026-12-24): the widest a caption line may be, in px (default 860 = the block less 20). The block is
   *  centred on x 490, so 760 ends every line at x 870, clear of YouTube's button column on every phone. Pair it with
   *  maxChars 9 or the longest lines shrink under 60 px capitals. Default unchanged: finished videos render as they did. */
  fitWidth?: number;
  /** opt-in (sin, 2026-12-27; default unchanged): a spoken question keeps its question mark in the caption ("AND DEATH?"), so a
   *  viewer with the sound off can tell a question from a statement */
  questionMarks?: boolean;
};

const ABBR = /^(st|sts|mt|dr)\.$/i;
const clean = (w: string) =>
  ABBR.test(w) ? w.toUpperCase() : w.replace(/^[“"'(]+/, '').replace(/[”".,;:!?…)—]+$/, '').replace(/’/g, "'").toUpperCase();

export function buildChunks(tl: Timeline, opt: CaptionOptions): Chunk[] {
  const sp = tl.spoken;
  const hidden = new Set<number>();
  for (const [a, b] of opt.hide ?? []) {
    const [i0] = tl.range(a);
    const [, i1] = tl.range(b, sp[i0].start);
    for (let i = i0; i <= i1; i++) hidden.add(i);
  }
  const titleAt = new Map<number, {len: number; lines: string[]}>();
  for (const t of opt.titles ?? []) {
    const [i0, i1] = tl.range(t.phrase);
    titleAt.set(i0, {len: i1 - i0 + 1, lines: t.lines});
  }
  const keepAt = new Map<number, number>();
  for (const ph of opt.keep ?? []) {
    let after = 0;
    for (;;) {
      try {
        const [i0, i1] = tl.range(ph, after);
        keepAt.set(i0, i1 - i0 + 1);
        after = sp[i1].end + 0.001;
      } catch {
        break;
      }
    }
  }
  const emphWords = new Set((opt.emphasis ?? []).map(norm));
  const isEmph = (w: Word) => emphWords.has(norm(w.word)) && (!opt.emphasisAt || opt.emphasisAt.some((a) => Math.abs(a - w.start) < 0.1));
  const chunks: Chunk[] = [];
  let cur: Chunk['words'] = [];
  const flush = (title = false) => {
    if (!cur.length) return;
    chunks.push({
      words: cur,
      start: cur[0].start - 0.04,
      end: cur[cur.length - 1].end,
      emphasis: cur.some((w) => isEmph(w)),
      title,
    });
    cur = [];
  };
  for (let k = 0; k < sp.length; k++) {
    if (hidden.has(k)) {
      flush();
      if (opt.hideTrim && !hidden.has(k - 1) && chunks.length) chunks[chunks.length - 1].cut = sp[k].start - 0.02;
      continue;
    }
    if (titleAt.has(k)) {
      flush();
      const {len} = titleAt.get(k)!;
      cur = sp.slice(k, k + len);
      flush(true);
      k += len - 1;
      continue;
    }
    if (keepAt.has(k)) {
      flush();
      const len = keepAt.get(k)!;
      cur = sp.slice(k, k + len);
      flush();
      k += len - 1;
      continue;
    }
    const w = sp[k];
    const prev = cur[cur.length - 1];
    const chars = cur.reduce((n, x) => n + clean(x.word).length, 0) + clean(w.word).length;
    const breakBefore =
      cur.length >= (opt.maxWords ?? 3) ||
      (cur.length >= (opt.maxChars ? 1 : 2) && chars > (opt.maxChars ?? 15)) ||
      (prev && !ABBR.test(prev.word) && /[.,;:!?…—"”]$/.test(prev.word)) ||
      (prev && w.start - prev.end > 0.35) ||
      isEmph(w) ||
      (prev && isEmph(prev));
    if (breakBefore) flush();
    cur.push(w);
  }
  flush();
  // each chunk stays until the next one starts (unless there is a long pause)
  for (let i = 0; i < chunks.length; i++) {
    const next = chunks[i + 1];
    const hold = chunks[i].title ? 0.9 : 0.35;
    chunks[i].end = next && next.start - chunks[i].end < 0.8 ? next.start : chunks[i].end + hold;
    if (chunks[i].cut !== undefined) chunks[i].end = Math.min(chunks[i].end, Math.max(chunks[i].cut!, chunks[i].words[chunks[i].words.length - 1].end));
    for (const c of opt.clearAt ?? []) { const said = chunks[i].words[chunks[i].words.length - 1].end; if (said <= c + 0.04 && chunks[i].end > c) chunks[i].end = c; }
  }
  return chunks;
}

const textStyle = (size: number, color: string): React.CSSProperties => ({
  fontFamily: FONT.caption,
  fontWeight: 800,
  fontSize: size,
  lineHeight: 1.08,
  letterSpacing: 1,
  color,
  WebkitTextStroke: `${Math.round(size * 0.16)}px ${C.ink}`,
  paintOrder: 'stroke fill',
  textShadow: `0 ${Math.round(size * 0.07)}px 0 rgba(27,22,17,0.6), 0 10px 24px rgba(0,0,0,0.35)`,
  whiteSpace: 'nowrap',
});

export const Captions: React.FC<{tl: Timeline; options: CaptionOptions; top?: number; size?: number; highlight?: string; base?: string; scrim?: (t: number) => number}> = ({tl, options, top = 560, size: baseSize = 92, highlight = C.goldBright, base = C.offWhite, scrim}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const chunks = React.useMemo(() => buildChunks(tl, options), [tl, options]);
  const chunk = chunks.find((c) => t >= c.start && t < c.end);
  if (!chunk) return null;
  const since = (t - chunk.start) * fps;
  // hard swap (no fade, no ghost text) with a quick 3-frame pop
  const pop = interpolate(since, [0, 3], [0.9, 1], {
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.quad),
  });
  const opacity = 1;
  const activeIdx = (() => {
    let a = 0;
    chunk.words.forEach((w, k) => {
      if (t >= w.start - 0.02) a = k;
    });
    return a;
  })();

  const container: React.CSSProperties = {
    position: 'absolute',
    left: 50,
    right: 150, // stay clear of YouTube's right-side buttons
    top,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    transform: `scale(${pop})`,
    transformOrigin: '50% 50%',
    opacity,
  };

  if (chunk.title) {
    // Big stacked title (e.g. PHARAOH'S ARMY / DROWNS AGAIN): words light up as spoken and stay
    const lines = options.titles!.find((x) => norm(x.phrase.split(' ')[0]) === norm(chunk.words[0].word))!.lines;
    let wi = 0;
    return (
      <div style={{...container, left: 30, right: 110, top: top - 60}}>
        {lines.map((line, li) => (
          <div key={li} style={{display: 'flex', gap: 26}}>
            {line.split(' ').map((word) => {
              const w = chunk.words[wi++];
              const shown = w ? t >= w.start - 0.03 : true;
              const isNow = w ? t >= w.start - 0.03 && (wi === chunk.words.length || t < chunk.words[wi].start) : false;
              const s = w ? interpolate((t - w.start) * fps, [0, 3.5], [0.7, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;
              return (
                <span
                  key={word}
                  style={{
                    ...textStyle(li === 1 ? 100 : 84, li === 1 || isNow ? C.goldBright : C.offWhite),
                    opacity: shown ? 1 : 0,
                    transform: `scale(${s})`,
                    display: 'inline-block',
                  }}
                >
                  {word}
                </span>
              );
            })}
          </div>
        ))}
      </div>
    );
  }

  // auto-fit: shrink the font if the caption would be wider than the safe area (so letters are never cut off)
  const qm = (w: string) => (options.questionMarks && /\?[”"')]*$/.test(w) ? '?' : '');
  const want = chunk.emphasis ? Math.round(baseSize * 1.2) : baseSize;
  const avail = options.fitWidth ?? 1080 - 50 - 150 - 20;
  const width = (ws: typeof chunk.words, sz: number) => ws.reduce((n, w) => n + clean(w.word).length + (qm(w.word) ? 1 : 0), 0) * sz * 0.8 + (ws.length - 1) * 22 + sz * 0.35;
  // long names go on two lines instead of shrinking too far
  let lines = [chunk.words];
  if (chunk.words.length > 1 && width(chunk.words, want) > avail * 1.25) {
    let best = 1, bestW = Infinity;
    for (let c = 1; c < chunk.words.length; c++) {
      const w = Math.max(width(chunk.words.slice(0, c), want), width(chunk.words.slice(c), want));
      if (w < bestW) { bestW = w; best = c; }
    }
    lines = [chunk.words.slice(0, best), chunk.words.slice(best)];
  }
  const widest = Math.max(...lines.map((l) => width(l, want)));
  const size = widest > avail ? Math.floor((want * avail) / widest) : want;
  const sc = scrim ? scrim(t) : 0;
  return (
    <div style={container}>
      {/* soft dark backing on bright frames so the words stay readable */}
      {sc > 0.01 && <div style={{position: 'absolute', left: '50%', top: '50%', width: Math.min(900, widest + 120), height: lines.length * size * 1.12 + 70, transform: 'translate(-50%, -50%)', borderRadius: 60, background: `rgba(10,8,6,${0.55 * sc})`, filter: 'blur(18px)'}} />}
      {lines.map((line, li) => (
        <div key={li} style={{display: 'flex', gap: 22, flexWrap: 'nowrap', position: 'relative'}}>
          {line.map((w) => {
            const k = chunk.words.indexOf(w);
            return (
              <span key={w.i} style={textStyle(size, chunk.emphasis || k === activeIdx ? highlight : base)}>
                {clean(w.word)}{qm(w.word)}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};
