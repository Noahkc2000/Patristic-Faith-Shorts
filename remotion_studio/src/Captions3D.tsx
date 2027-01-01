// Word-by-word captions for the 3D explainer channel: Montserrat Black, white with a thick black stroke and a drop
// shadow, centred at y = 72 %, 1–3 words at a time, the spoken word in the accent colour with a 1.08 pop.
import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {CAPTION_FONT} from './fonts';
import {backOut, clamp01} from './motion';
import type {Word} from './types';

export type CaptionOpts = {
  y?: number;          // centre line, fraction of height (house: 0.72)
  size?: number;       // px (auto-shrinks to fit 900 px)
  accent?: string;     // #FFE600 (yellow) or #00E5FF (cyan)
  maxWords?: number;   // 3
  maxChars?: number;   // 16
  gap?: number;        // a pause longer than this (s) starts a new group
  wordGap?: number;    // opt-in: space between words in em (default 0.28); set, the line also shrinks to fit and only ONE word is lit
};

type Group = {words: Word[]; start: number; end: number};

export const groupWords = (words: Word[], o: CaptionOpts = {}): Group[] => {
  const maxW = o.maxWords ?? 3;
  const maxC = o.maxChars ?? 16;
  const gap = o.gap ?? 0.35;
  const out: Group[] = [];
  let cur: Word[] = [];
  const flush = () => {
    if (cur.length) out.push({words: cur, start: cur[0].start, end: cur[cur.length - 1].end});
    cur = [];
  };
  words.forEach((w, i) => {
    const prev = words[i - 1];
    const chars = cur.reduce((n, x) => n + x.word.length + 1, 0) + w.word.length;
    if (cur.length && (cur.length >= maxW || chars > maxC || (prev && w.start - prev.end > gap) || /[.,!?;:—]$/.test(prev?.word ?? ''))) flush();
    cur.push(w);
  });
  flush();
  return out;
};

const clean = (w: string) => w.replace(/^[“"(]+|[”")]+$/g, '').replace(/[,;:]$/g, '').toUpperCase();

export const Captions3D: React.FC<{words: Word[]; opts?: CaptionOpts; hide?: (t: number) => boolean}> = ({words, opts = {}, hide}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const groups = React.useMemo(() => groupWords(words, opts), [words, opts]);
  if (hide?.(t)) return null;
  const gi = groups.findIndex((g, i) => {
    const next = groups[i + 1];
    const until = next ? Math.min(next.start, g.end + 0.7) : g.end + 0.5;
    return t >= g.start - 2 / fps && t < until;
  });
  if (gi < 0) return null;
  const g = groups[gi];
  const accent = opts.accent ?? '#FFE600';
  const base = opts.size ?? 96;
  const text = g.words.map((w) => clean(w.word)).join(' ');
  const ems = text.length * 0.66 + (opts.wordGap ? (g.words.length - 1) * opts.wordGap : 0);
  const size = Math.min(base, (900 / Math.max(1, ems)) * 1.0);   // Montserrat Black ≈ 0.66 em per cap
  const enterF = frame - Math.round((g.start - 2 / fps) * fps);
  const groupPop = 0.9 + 0.1 * backOut(clamp01(enterF / 3), 1.4);
  return (
    <div style={{position: 'absolute', left: 0, width, top: height * (opts.y ?? 0.72), transform: `translateY(-50%) scale(${groupPop})`,
      display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: `0 ${size * (opts.wordGap ?? 0.28)}px`, padding: '0 90px', boxSizing: 'border-box',
      fontFamily: CAPTION_FONT, fontWeight: 900, fontSize: size, lineHeight: 1.08, letterSpacing: '0.01em', textAlign: 'center'}}>
      {g.words.map((w, i) => {
        const nextStart = g.words[i + 1]?.start ?? Infinity;
        const active = t >= w.start - 1 / fps && t < Math.max(w.end, Math.min(nextStart, w.end + 0.25))
          && !(opts.wordGap && t >= nextStart - 1 / fps);
        const k = frame - Math.round((w.start - 1 / fps) * fps);
        const pop = active ? 1 + 0.08 * backOut(clamp01(k / 3), 2.2) : 1;
        return (
          <span key={i} style={{display: 'inline-block', color: active ? accent : '#FFFFFF', transform: `scale(${pop})`,
            WebkitTextStroke: `${Math.round(size * 0.17)}px #000`, paintOrder: 'stroke fill',
            textShadow: `0 ${size * 0.07}px 0 rgba(0,0,0,0.55), 0 ${size * 0.1}px ${size * 0.25}px rgba(0,0,0,0.45)`}}>
            {clean(w.word)}
          </span>
        );
      })}
    </div>
  );
};
