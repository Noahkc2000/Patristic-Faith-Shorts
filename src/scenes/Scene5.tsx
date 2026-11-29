import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, FONT} from '../theme';
import {ramp, window01} from '../lib/anim';
import {Camera, Stage} from '../components/Look';
import {Baptistery, Font} from '../props/Objects';
import {NameCard, SceneProps, useT} from './common';

// 5. "St. Cyril of Jerusalem told his newly baptized…" — an ancient stone font with rippling water;
//    the quote appears in gold, word by word, as it is spoken.

const LINES = ['“The tyrant of old', 'was drowned in the sea;', 'and this present one', 'disappears in the water', 'of salvation.”'];

export const Scene5: React.FC<SceneProps> = ({tl, from, start, end}) => {
  const t = useT(from);
  const [q0, q1] = tl.range('The tyrant');
  const [, qEnd] = tl.range('salvation', tl.spoken[q0].start);
  const quoteWords = tl.spoken.slice(q0, qEnd + 1);
  const tQuote = quoteWords[0].start;
  void q1;

  let wi = 0;
  return (
    <AbsoluteFill>
      <Camera p={(t - start) / (end - start)} zoom={[1.0, 1.1]} y={[0, -40]}>
        <Stage>
          <Baptistery t={t} />
          <Font x={540} y={1330} t={t} rippleStart={start - 1} />
        </Stage>
      </Camera>
      <Stage>
        <NameCard title="ST. CYRIL OF JERUSALEM" sub="Mystagogical Catechesis 1.3" o={window01(t, start + 0.2, tQuote, 0.5)} />
        <rect x={40} y={420} width={940} height={500} rx={30} fill={C.ink} opacity={0.4 * ramp(t, tQuote - 0.4, tQuote)} />
        <g fontFamily={FONT.quote} fontStyle="italic" fontWeight={500} fontSize={76} textAnchor="middle">
          {LINES.map((line, li) => {
            const words = line.split(' ');
            const startWi = wi;
            wi += words.length;
            return (
              <text key={li} x={505} y={510 + li * 92}>
                {words.map((w, k) => {
                  const qw = quoteWords[startWi + k];
                  const a = qw ? qw.start : tQuote;
                  const o = ramp(t, a - 0.05, a + 0.25);
                  const now = qw && t >= qw.start && t < qw.end + 0.1;
                  return (
                    <tspan key={k} fill={now ? '#FFF0B5' : C.goldBright} opacity={o} stroke={C.ink} strokeWidth={7} paintOrder="stroke">
                      {w + (k < words.length - 1 ? ' ' : '')}
                    </tspan>
                  );
                })}
              </text>
            );
          })}
        </g>
      </Stage>
    </AbsoluteFill>
  );
};
