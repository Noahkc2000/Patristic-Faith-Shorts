// HookHeadline — the whole hook on screen from FRAME 0 (swipe-stopper rule 2, 2026-12-10).
//
// Why: in the swipe feed people decide in well under a second, mostly on mute. Word-by-word captions only show a
// fragment ("PROBABLY", "WHO RAISED") at that moment, so the viewer can't read the question yet. The headline shows the
// WHOLE line 1 (3–7 words) as one block from frame 0; each word turns yellow as the voice says it (text = voice), and the
// key word is bigger. Use it ONLY for the hook (until the 2–2.8 s cut) and switch the normal captions OFF while it is up.
//
//   <HookHeadline tl={tlJ} lines={['JOSEPH NEVER', 'SAYS A WORD.']} keyWords={['NEVER']} until={CUT2} />
//
// Words are matched IN ORDER to the voiceover words (from `from` seconds). A headline word that the voice doesn't say
// (a tightened wording) lights together with the word before it. Opt-in: nothing else changes.
//
// PHONE (2026-12-24, skill phone-screen): the YouTube app's search and menu icons cover the top right corner of the
// picture down to about y 241 (measured on an iPhone: y 232 to 245), a back arrow can sit in the top left corner, and
// the clock strip covers everything above y 157. So the first line starts at `top={260}` or lower. `top={150}` and
// `{168}` put the first line of three finished openings under the search icon. The words now report to the probe like kit text
// (job "headline", one thing to read), so tools/qa_text_size.py and tools/qa_phone.py measure them exactly.
import React from 'react';
import {Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT} from '../theme';
import {norm, Timeline} from '../lib/timing';
import {TextScan} from './words/WordsKit';
import {CAP_RATIO} from './words/WordsStd';

export type HookHeadlineProps = {
  tl: Timeline;
  /** 1–3 lines of the headline, in reading order (ALL CAPS is applied). 3–7 words in total. */
  lines: string[];
  /** Words drawn bigger and always yellow-outlined (1–2 per headline). */
  keyWords?: string[];
  /** Seconds when the headline disappears (hard cut — at the 2.0–2.8 s camera cut). */
  until: number;
  /** Seconds to start matching voice words from (default 0). */
  from?: number;
  /** Top of the block in px (default 500 ≈ 26 %; keep 26–45 % and off the eyes; never under 260: see PHONE above). */
  top?: number;
  /** Base font size (default 104; auto-shrinks per line so nothing is cut off). */
  size?: number;
  highlight?: string;
  base?: string;
  /** Horizontal alignment of the block (default centre). */
  align?: 'center' | 'left';
};

const INK = '#141110';

export const HookHeadline: React.FC<HookHeadlineProps> = ({
  tl, lines, keyWords = [], until, from = 0, top = 500, size = 104, highlight = '#FFD93B', base = '#FFFFFF', align = 'center',
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  // match headline words to spoken words, in order
  const timed = React.useMemo(() => {
    const sp = tl.spoken.filter((w) => w.start >= from - 0.001);
    let k = 0;
    let last = sp.length ? sp[0].start : 0;
    return lines.map((line) =>
      line.split(/\s+/).filter(Boolean).map((word) => {
        const n = norm(word);
        let at = last;
        for (let j = k; j < Math.min(sp.length, k + 6); j++) {
          if (norm(sp[j].word) === n) {
            at = sp[j].start;
            k = j + 1;
            break;
          }
        }
        last = at;
        return {word: word.toUpperCase(), at, key: keyWords.some((kw) => norm(kw) === n)};
      }),
    );
  }, [tl, lines, keyWords, from]);

  if (t >= until) return null;

  // the block is fully readable on frame 0; a 3-frame settle (0.96 → 1) only
  const settle = interpolate(frame, [0, 3], [0.96, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const avail = 1080 - 60 - 160;

  return (
    <div
      style={{
        position: 'absolute', left: 60, right: 160, top,
        display: 'flex', flexDirection: 'column', alignItems: align === 'center' ? 'center' : 'flex-start', gap: 4,
        transform: `scale(${settle})`, transformOrigin: '50% 0%', pointerEvents: 'none',
      }}
    >
      <TextScan />
      {timed.map((line, li) => {
        const est = (sz: number) => line.reduce((n, w) => n + w.word.length * (w.key ? 1.22 : 1), 0) * sz * 0.78 + (line.length - 1) * 24;
        const fit = Math.min(1, avail / Math.max(1, est(size)));
        return (
          <div key={li} style={{display: 'flex', gap: 24, alignItems: 'baseline'}}>
            {line.map((w, wi) => {
              const sz = Math.round(size * fit * (w.key ? 1.22 : 1));
              const lit = t >= w.at - 0.03;
              const pop = lit ? interpolate((t - w.at) * fps, [0, 2, 5], [1, 1.1, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.quad)}) : 1;
              return (
                <span
                  key={wi}
                  data-txt="headline" data-cap={String(CAP_RATIO.montserrat)} data-g="hook" data-live="1"
                  style={{
                    fontFamily: FONT.caption, fontWeight: 900, fontSize: sz, lineHeight: 1.05, letterSpacing: 1,
                    color: lit || w.key ? highlight : base,
                    opacity: lit || w.key ? 1 : 0.96,
                    WebkitTextStroke: `${Math.round(sz * 0.17)}px ${INK}`, paintOrder: 'stroke fill',
                    textShadow: `0 ${Math.round(sz * 0.08)}px 0 rgba(20,17,16,0.75), 0 12px 30px rgba(0,0,0,0.45)`,
                    whiteSpace: 'nowrap', display: 'inline-block', transform: `scale(${pop})`, transformOrigin: '50% 70%',
                  }}
                >
                  {w.word}
                </span>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};
