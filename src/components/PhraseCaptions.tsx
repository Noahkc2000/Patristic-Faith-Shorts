import React from 'react';
import {Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT} from '../theme';
import {norm, Timeline, Word} from '../lib/timing';
import type {CaptionOptions} from './Captions';

/*
  Hand-lettered phrase captions (like the owner's reference screenshots): one short phrase at a time
  in the upper part of the screen, dark ink with a cream outline so it reads over any scene.
  The word being spoken turns red. A big marker-style red heading is used for the key line
  and for emphasis words. Quick 3-frame pop; nothing bouncy.
*/

type Phrase = {words: (Word & {i: number})[]; start: number; end: number; heading?: string[]};
const ABBR = /^(st|sts|mt|dr)\.$/i;
const endsSentence = (w: string) => !ABBR.test(w) && /[.!?…]["”]?$/.test(w);
const endsClause = (w: string) => /[,;:—]["”]?$/.test(w);
const show = (w: string) => w.replace(/^[“"]+/, '').replace(/[”"]+$/, '');

export function buildPhrases(tl: Timeline, opt: CaptionOptions, maxChars = 36, maxWords = 7): Phrase[] {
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
  const out: Phrase[] = [];
  let cur: Phrase['words'] = [];
  const flush = (heading?: string[]) => {
    if (!cur.length) return;
    out.push({words: cur, start: cur[0].start - 0.05, end: cur[cur.length - 1].end, heading});
    cur = [];
  };
  for (let k = 0; k < sp.length; k++) {
    if (hidden.has(k)) { flush(); continue; }
    if (titleAt.has(k)) {
      flush();
      const t = titleAt.get(k)!;
      cur = sp.slice(k, k + t.len);
      flush(t.lines);
      k += t.len - 1;
      continue;
    }
    const w = sp[k];
    const prev = cur[cur.length - 1];
    if (prev && w.start - prev.end > 0.55) flush();
    cur.push(w);
    const chars = cur.reduce((n, x) => n + x.word.length + 1, 0);
    if (endsSentence(w.word) || (endsClause(w.word) && cur.length >= 3) || cur.length >= maxWords || chars > maxChars) flush();
  }
  flush();
  for (let i = 0; i < out.length; i++) {
    const next = out[i + 1];
    out[i].end = next && next.start - out[i].end < 0.9 ? next.start : out[i].end + (out[i].heading ? 1.0 : 0.45);
  }
  return out;
}

const inkStyle = (size: number, color: string, font = FONT.hand): React.CSSProperties => ({
  fontFamily: font,
  fontSize: size,
  lineHeight: 1.12,
  color,
  WebkitTextStroke: `${Math.round(size * 0.17)}px ${C.parchment}`,
  paintOrder: 'stroke fill',
  textShadow: '0 4px 14px rgba(40,25,10,0.35)',
});

export const PhraseCaptions: React.FC<{tl: Timeline; options: CaptionOptions; top?: number; size?: number; maxChars?: number; maxWords?: number}> = ({tl, options, top = 350, size = 100, maxChars = 36, maxWords = 7}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const phrases = React.useMemo(() => buildPhrases(tl, options, maxChars, maxWords), [tl, options, maxChars, maxWords]);
  const emph = React.useMemo(() => new Set((options.emphasis ?? []).map(norm)), [options]);
  const p = phrases.find((x) => t >= x.start && t < x.end);
  if (!p) return null;
  const since = (t - p.start) * fps;
  const pop = interpolate(since, [0, 3.5], [0.9, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.quad)});
  const opacity = interpolate(since, [0, 2], [0, 1], {extrapolateRight: 'clamp'});
  const box: React.CSSProperties = {
    position: 'absolute', left: 60, right: 140, top, display: 'flex', flexDirection: 'column', alignItems: 'center',
    textAlign: 'center', transform: `scale(${pop})`, transformOrigin: '50% 40%', opacity,
  };

  if (p.heading) {
    let wi = 0;
    return (
      <div style={box}>
        {p.heading.map((line, li) => (
          <div key={li} style={{display: 'flex', gap: 22, justifyContent: 'center'}}>
            {line.split(' ').map((word) => {
              const w = p.words[wi++];
              const on = w ? t >= w.start - 0.03 : true;
              return (
                <span key={word} style={{...inkStyle(li === 1 ? 112 : 92, C.red, FONT.marker), opacity: on ? 1 : 0, whiteSpace: 'nowrap'}}>{word}</span>
              );
            })}
          </div>
        ))}
      </div>
    );
  }

  const active = (() => {
    let a = 0;
    p.words.forEach((w, k) => { if (t >= w.start - 0.02) a = k; });
    return a;
  })();
  return (
    <div style={box}>
      <div style={{...inkStyle(size, C.ink), display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 22}}>
        {p.words.map((w, k) => {
          const big = emph.has(norm(w.word));
          return (
            <span
              key={w.i}
              style={big ? {...inkStyle(112, C.red, FONT.marker), textTransform: 'uppercase'} : {color: k === active ? C.red : C.ink}}
            >
              {show(w.word)}
            </span>
          );
        })}
      </div>
    </div>
  );
};
