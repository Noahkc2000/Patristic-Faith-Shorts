/* STICKMAN VIDEOS captions — one spoken word at a time (the genre standard), sentence case, white with a thick plum outline,
   lower-middle of the frame (y ≈ 1290, above YouTube's bottom UI), 3-frame pop, chosen key words in yellow.
   Words come straight from the STT timings, so captions always match the VO exactly. */
import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';

export type Word = {word: string; start: number; end: number};

export const StickCaptions: React.FC<{words: Word[]; y?: number; size?: number; keys?: string[]; hideFrom?: number[][]}> = ({words, y = 1290, size = 82, keys = [], hideFrom = []}) => {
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
  const age = (t - w.start) * fps;
  const pop = age < 3 ? 0.86 + 0.14 * (age / 3) : 1;
  const clean = w.word.replace(/[^\p{L}\p{N}']/gu, '').toLowerCase();
  const key = keys.includes(clean);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y - size, display: 'flex', justifyContent: 'center', pointerEvents: 'none'}}>
      <span style={{
        transform: `scale(${pop})`, display: 'inline-block',
        fontFamily: 'Montserrat', fontWeight: 800, fontSize: key ? size * 1.12 : size, letterSpacing: 0.5,
        color: key ? '#FFD93B' : '#FFFFFF',
        WebkitTextStroke: `${size * 0.16}px #241A28`, paintOrder: 'stroke fill',
        textShadow: '0 6px 0 rgba(20,10,24,0.55)',
      }}>{w.word}</span>
    </div>
  );
};
