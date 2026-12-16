// SplitCompare — two pictures side by side so the DIFFERENCE (or the sameness) is the point.
//
// Research: comparison is one of the strongest teaching moves (Gentner's structure mapping; the SPATIAL ALIGNMENT
// principle — comparison is faster and more accurate when the two things are placed in direct, aligned positions). So:
// the two panels use the SAME framing, the same scale and the same layout; only the thing being compared changes.
//
//   mode "split":  <SplitCompare at={T.a} bAt={T.b} labels={['ETERNAL LIFE', 'ETERNAL PUNISHMENT']} verdict="="
//                    renderA={({w, h, t}) => <…/>} renderB={({w, h, t}) => <…/>} />
//   mode "wipe":   the SAME frame before/after — a bright line sweeps across and the "after" is revealed behind it
//                  (CLAUDE.md Forgive v9: a before/after must be the IDENTICAL frame so the one change reads).
//
// orientation "stack" (top/bottom, each panel full width) reads best on a vertical phone; "side" for tall subjects.
import React from 'react';
import {INK, OFFWHITE, YELLOW, cue, easeOut, easeOutBack, easeOutExpo, outlined, smooth, useT} from './core';

export type PanelRender = (p: {w: number; h: number; t: number}) => React.ReactNode;

export type SplitCompareProps = {
  renderA: PanelRender;
  renderB: PanelRender;
  /** seconds: panel A (and the divider) arrive */
  at: number;
  /** seconds: panel B arrives (default at + 0.35) — key it to the word that names B */
  bAt?: number;
  mode?: 'split' | 'wipe';
  orientation?: 'stack' | 'side';
  labels?: [string, string];
  labelColors?: [string, string];
  /** a sign between the panels: '=', '≠', 'VS', '→', '?' */
  verdict?: string;
  verdictAt?: number;
  /** dim one panel from `focusAt` (signalling: "this one") */
  focus?: 'a' | 'b';
  focusAt?: number;
  /** wipe mode: when the sweep starts and how long it takes */
  wipeAt?: number;
  wipeDur?: number;
  /** the box the compare fills (default: the action zone, y 300–1170) */
  box?: {x: number; y: number; w: number; h: number};
  gap?: number;
  t?: number;
};

const Label: React.FC<{text: string; color: string; k: number; x: number; y: number; align?: 'left' | 'center'}> = ({text, color, k, x, y, align = 'center'}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: `translate(${align === 'center' ? '-50%' : '0'}, 0) scale(${0.9 + 0.1 * k})`, transformOrigin: align === 'center' ? '50% 50%' : '0% 50%', opacity: Math.min(1, k * 1.5), ...outlined(50, color)}}>
    {text}
  </div>
);

export const SplitCompare: React.FC<SplitCompareProps> = ({
  renderA, renderB, at, bAt, mode = 'split', orientation = 'stack', labels, labelColors = [OFFWHITE, OFFWHITE], verdict, verdictAt,
  focus, focusAt, wipeAt, wipeDur = 0.7, box = {x: 0, y: 300, w: 1080, h: 870}, gap = 14, t: tp,
}) => {
  const t = useT(tp);
  const tb = bAt ?? at + 0.35;
  if (t < at) return null;

  /* ---------------- wipe: identical frame, before → after ---------------- */
  if (mode === 'wipe') {
    const ws = wipeAt ?? tb;
    const k = cue(t, ws, wipeDur, smooth);                     // 0 → 1 sweep
    const horizontal = orientation !== 'stack';               // 'side' = sweep left→right, 'stack' = top→bottom
    const pos = horizontal ? box.w * k : box.h * k;
    const clip = horizontal ? `inset(0 0 0 ${pos}px)` : `inset(${pos}px 0 0 0)`;
    const p = {w: box.w, h: box.h, t};
    return (
      <div style={{position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, overflow: 'hidden'}}>
        <div style={{position: 'absolute', inset: 0}}>{renderB(p)}</div>
        <div style={{position: 'absolute', inset: 0, clipPath: clip}}>{renderA(p)}</div>
        {k > 0 && k < 1 && (
          <div style={{position: 'absolute', background: OFFWHITE, boxShadow: `0 0 26px 8px rgba(255,240,200,0.75)`,
            ...(horizontal ? {left: pos - 4, top: 0, width: 8, height: box.h} : {top: pos - 4, left: 0, height: 8, width: box.w})}} />
        )}
        {labels && <Label text={k < 0.5 ? labels[0] : labels[1]} color={k < 0.5 ? labelColors[0] : labelColors[1]} k={k < 0.5 ? cue(t, at, 0.2, easeOutBack) : cue(t, ws + wipeDur * 0.5, 0.2, easeOutBack)} x={box.w / 2} y={24} />}
      </div>
    );
  }

  /* ---------------- split: two aligned panels ---------------- */
  const stack = orientation === 'stack';
  const pw = stack ? box.w : (box.w - gap) / 2;
  const ph = stack ? (box.h - gap) / 2 : box.h;
  const kA = cue(t, at, 0.32, easeOutExpo);
  const kB = cue(t, tb, 0.32, easeOutExpo);
  const line = cue(t, at, 0.25, easeOut);
  const dimA = focus === 'b' && focusAt !== undefined ? cue(t, focusAt, 0.3) : 0;
  const dimB = focus === 'a' && focusAt !== undefined ? cue(t, focusAt, 0.3) : 0;
  // panels slide in from their own side (A from the left/top, B from the right/bottom) — 18 % of a panel, not a full fly-in
  const offA = (1 - kA) * (stack ? -0.18 * ph : -0.18 * pw);
  const offB = (1 - kB) * (stack ? 0.18 * ph : 0.18 * pw);
  const panel = (which: 'a' | 'b', k: number, off: number, dim: number, r: PanelRender) => {
    const left = stack ? 0 : which === 'a' ? 0 : pw + gap;
    const top = stack ? (which === 'a' ? 0 : ph + gap) : 0;
    return (
      <div style={{position: 'absolute', left, top, width: pw, height: ph, overflow: 'hidden', borderRadius: 18,
        transform: stack ? `translateY(${off}px)` : `translateX(${off}px)`, opacity: Math.min(1, k * 1.6),
        boxShadow: '0 10px 30px rgba(0,0,0,0.45)', outline: `6px solid ${INK}`}}>
        {r({w: pw, h: ph, t})}
        {dim > 0 && <div style={{position: 'absolute', inset: 0, background: '#000', opacity: 0.55 * dim}} />}
      </div>
    );
  };
  const vk = verdict ? cue(t, verdictAt ?? tb + 0.4, 0.22, easeOutBack) : 0;
  return (
    <div style={{position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h}}>
      {panel('a', kA, offA, dimA, renderA)}
      {t >= tb && panel('b', kB, offB, dimB, renderB)}
      {/* the dividing line draws from the centre outwards */}
      <div style={{position: 'absolute', background: OFFWHITE, borderRadius: 4, boxShadow: '0 0 0 4px #1B1611',
        ...(stack ? {left: box.w / 2 - (box.w / 2) * line, width: box.w * line, top: ph + gap / 2 - 3, height: 6}
          : {top: box.h / 2 - (box.h / 2) * line, height: box.h * line, left: pw + gap / 2 - 3, width: 6})}} />
      {labels && (
        <>
          <Label text={labels[0]} color={labelColors[0]} k={cue(t, at + 0.1, 0.2, easeOutBack)} x={stack ? 34 : pw / 2} y={18} align={stack ? 'left' : 'center'} />
          {t >= tb && <Label text={labels[1]} color={labelColors[1]} k={cue(t, tb + 0.1, 0.2, easeOutBack)} x={stack ? 34 : pw + gap + pw / 2} y={stack ? ph + gap + 18 : 18} align={stack ? 'left' : 'center'} />}
        </>
      )}
      {verdict && vk > 0 && (
        <div style={{position: 'absolute', left: stack ? Math.min(box.w * 0.72, 760) : pw + gap / 2, top: stack ? ph + gap / 2 : box.h / 2,
          transform: `translate(-50%, -50%) scale(${vk})`, width: 128, height: 128, borderRadius: 64, background: YELLOW,
          border: `8px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(0,0,0,0.5)'}}>
          <span style={{fontFamily: "'Montserrat', sans-serif", fontWeight: 900, fontSize: verdict.length > 1 ? 50 : 84, color: INK, lineHeight: 1}}>{verdict}</span>
        </div>
      )}
    </div>
  );
};
