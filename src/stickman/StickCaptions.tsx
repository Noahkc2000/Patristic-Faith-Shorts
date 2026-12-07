/* STICKMAN VIDEOS captions — bold kinetic words synced to the exact spoken word (STT timings), white with a thick dark
   outline + drop shadow, chosen key words in yellow, 3-frame pop. SAFE ZONE (owner 2026-12-07, Rick's-Clips spec):
   centre-lower band y 62–72 % of the frame (≈ 1190–1382 px) — the default baseline y = 1290 sits in the middle of it,
   clear of YouTube's right-side buttons and bottom title bar. `group` = 1 (one word at a time, the genre default) up to 3
   (a short phrase, the spoken word highlighted); groups never cross a sentence end or a comma. */
import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';

export type Word = {word: string; start: number; end: number};

const clean = (s: string) => s.replace(/[^\p{L}\p{N}']/gu, '').toLowerCase();

/** split words into caption groups of ≤ n words, breaking after punctuation */
export function captionGroups(words: Word[], n: number): number[][] {
  const out: number[][] = [];
  let cur: number[] = [];
  words.forEach((w, i) => {
    cur.push(i);
    const brk = /[.,!?;:]$/.test(w.word) || cur.length >= n || (words[i + 1] && words[i + 1].start - w.end > 0.35);
    if (brk) { out.push(cur); cur = []; }
  });
  if (cur.length) out.push(cur);
  return out;
}

export const StickCaptions: React.FC<{words: Word[]; y?: number; size?: number; keys?: string[]; hideFrom?: number[][]; group?: 1 | 2 | 3}> = ({words, y = 1290, size = 82, keys = [], hideFrom = [], group = 1}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  if (hideFrom.some(([a, b]) => t >= a && t < b)) return null;
  // the current word stays up until the next word starts (no flicker in short gaps), max 0.9 s after it ends
  let i = -1;
  for (let k = 0; k < words.length; k++) if (words[k].start <= t + 0.02) i = k;
  if (i < 0) return null;
  const w = words[i];
  const next = words[i + 1];
  if (t > w.end + 0.9 && (!next || t < next.start)) return null;
  const groups = group > 1 ? captionGroups(words, group) : [[i]];
  const g = groups.find((q) => q.includes(i)) ?? [i];
  const age = (t - words[g[0]].start) * fps;
  const pop = age < 3 ? 0.86 + 0.14 * (age / 3) : 1;
  const style = (key: boolean, spoken: boolean): React.CSSProperties => ({
    display: 'inline-block', margin: '0 0.16em',
    fontFamily: 'Montserrat', fontWeight: 800, fontSize: key ? size * 1.12 : size, letterSpacing: 0.5,
    color: key ? '#FFD93B' : spoken || group === 1 ? '#FFFFFF' : '#E8E2EC',
    transform: spoken && group > 1 ? `scale(${1 + 0.06 * Math.max(0, 1 - (t - words[i].start) * 8)})` : undefined,
    WebkitTextStroke: `${size * 0.16}px #241A28`, paintOrder: 'stroke fill',
    textShadow: '0 6px 0 rgba(20,10,24,0.55), 0 0 18px rgba(20,10,24,0.35)',
  });
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y - size, display: 'flex', justifyContent: 'center', pointerEvents: 'none'}}>
      <div style={{transform: `scale(${pop})`, textAlign: 'center', lineHeight: 1.05, maxWidth: 880}}>
        {g.map((k) => <span key={k} style={style(keys.includes(clean(words[k].word)), k === i)}>{words[k].word}</span>)}
      </div>
    </div>
  );
};
