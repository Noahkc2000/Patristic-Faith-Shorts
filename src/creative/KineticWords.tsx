// KineticWords — the KEY LINE as moving type, when the words themselves are the picture ("Not someday. Today.",
// "Same Greek word.", "First."). Each word lands ON its voice time; the key word is bigger and gold; a word can be STRUCK
// OUT and replaced (correcting a myth in one glance), DROP in with weight, GROW slowly (time, eternity) or TREMBLE (fear).
//
//   <KineticWords lines={[[{text: 'NOT', at: T.not}, {text: 'SOMEDAY.', at: T.someday, strikeAt: T.today, replace: 'TODAY.'}]]} />
//
// Research: animated text grabs attention fast, but the REDUNDANCY principle says don't print the whole narrated sentence
// on screen. So: 1–6 words, only for a line whose WORDING is the point; switch the normal word captions OFF while it is up
// (it replaces them, it doesn't stack on them); at most 2–3 kinetic lines per video. Sits in the action zone (y 20–58 %).
import React from 'react';
import {CRIMSON, INK, OFFWHITE, YELLOW, cue, easeOut, easeOutBack, outlined, smooth, useT} from './core';

export type KWord = {
  text: string;
  /** seconds the word is spoken */
  at: number;
  key?: boolean;
  motion?: 'pop' | 'drop' | 'grow' | 'tremble';
  /** strike this word out at this time … */
  strikeAt?: number;
  /** … and drop this word in above it */
  replace?: string;
  color?: string;
};

export type KineticWordsProps = {
  lines: KWord[][];
  /** top of the block, px (default 560 ≈ 29 %) */
  top?: number;
  size?: number;
  until?: number;
  /** optional small source line under the block ("MATTHEW 25:46") */
  source?: string;
  sourceAt?: number;
  t?: number;
};

export const KineticWords: React.FC<KineticWordsProps> = ({lines, top = 560, size: size0 = 112, until, source, sourceAt, t: tp}) => {
  const t = useT(tp);
  const first = Math.min(...lines.flat().map((w) => w.at));
  // auto-fit: the widest line must fit the safe width (x 60 … 920); Montserrat 900 caps ≈ 0.8 em per letter
  const est = (l: KWord[]) => l.reduce((n, w) => n + w.text.length * (w.key ? 1.25 : 1) * 0.8 * size0, 0) + (l.length - 1) * size0 * 0.26;
  const size = size0 * Math.min(1, 860 / Math.max(...lines.map(est)));
  if (t < first - 0.05 || (until !== undefined && t > until)) return null;
  return (
    <div style={{position: 'absolute', left: 60, right: 160, top, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: size * 0.28, pointerEvents: 'none'}}>
      {lines.map((line, li) => (
        <div key={li} style={{display: 'flex', gap: size * 0.26, alignItems: 'flex-end', justifyContent: 'center', flexWrap: 'nowrap'}}>
          {line.map((w, wi) => {
            if (t < w.at - 0.03) return <span key={wi} style={{...outlined(w.key ? size * 1.25 : size), visibility: 'hidden'}}>{w.text}</span>;
            const sz = w.key ? size * 1.25 : size;
            const u = t - w.at;
            let tf = '';
            const motion = w.motion ?? 'pop';
            if (motion === 'pop') tf = `scale(${u < 0.1 ? 0.9 + 0.2 * cue(t, w.at, 0.07, easeOut) - 0.1 * cue(t, w.at + 0.07, 0.06, smooth) : 1})`;
            if (motion === 'drop') {
              // falls from 0.6 of its height above with gravity, lands, squashes, settles (weight)
              const fall = cue(t, w.at, 0.16, (x) => x * x);
              const land = u > 0.16 ? Math.sin(Math.min(1, (u - 0.16) / 0.18) * Math.PI) : 0;
              tf = `translateY(${(1 - fall) * -sz * 0.9}px) scale(${1 + land * 0.08}, ${1 - land * 0.1})`;
            }
            if (motion === 'grow') tf = `scale(${0.82 + 0.28 * cue(t, w.at, 1.1, easeOut)})`;
            if (motion === 'tremble') {
              const a = 2.2 * Math.exp(-u * 0.4);
              tf = `translate(${Math.sin(u * 61) * a}px, ${Math.cos(u * 47) * a}px)`;
            }
            const struck = w.strikeAt !== undefined && t >= w.strikeAt;
            const sk = struck ? cue(t, w.strikeAt!, 0.18, easeOut) : 0;
            const rk = struck && w.replace ? cue(t, w.strikeAt! + 0.12, 0.28, easeOutBack) : 0;
            const color = w.color ?? (w.key ? YELLOW : OFFWHITE);
            return (
              <span key={wi} style={{position: 'relative', display: 'inline-block', transform: tf, transformOrigin: '50% 90%'}}>
                <span style={{...outlined(sz, struck ? '#BDB3A2' : color)}}>{w.text}</span>
                {struck && (
                  <svg style={{position: 'absolute', left: -12, top: 0, overflow: 'visible'}} width={10} height={10}>
                    <line x1={0} y1={sz * 0.62} x2={(w.text.length * sz * 0.72 + 24) * sk} y2={sz * 0.5} stroke={INK} strokeWidth={sz * 0.2} strokeLinecap="round" />
                    <line x1={0} y1={sz * 0.62} x2={(w.text.length * sz * 0.72 + 24) * sk} y2={sz * 0.5} stroke={CRIMSON} strokeWidth={sz * 0.1} strokeLinecap="round" />
                  </svg>
                )}
                {w.replace && rk > 0 && (
                  <span style={{position: 'absolute', left: '50%', bottom: '88%', transform: `translateX(-50%) scale(${rk}) rotate(-4deg)`, transformOrigin: '50% 100%', ...outlined(sz * 1.05, YELLOW)}}>{w.replace}</span>
                )}
              </span>
            );
          })}
        </div>
      ))}
      {source && t >= (sourceAt ?? first) && (
        <div style={{marginTop: 6, transform: `scale(${0.9 + 0.1 * cue(t, sourceAt ?? first, 0.2, easeOutBack)})`}}>
          <span style={{fontFamily: "'Cinzel', serif", fontWeight: 700, fontSize: 46, color: '#F3E3B8', WebkitTextStroke: `9px ${INK}`, paintOrder: 'stroke fill', letterSpacing: 3}}>{source}</span>
        </div>
      )}
    </div>
  );
};
