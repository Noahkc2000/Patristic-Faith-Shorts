// The Watching Owl — the channel's hidden mascot (a rewatch easter egg in every fable). It never speaks; it blinks slowly
// and turns its head (owls turn the HEAD, not the eyes).
import React from 'react';
import {Part, InkParts} from './Ink';
import {INK, PAL} from './style';
import {ellipsePath, smoothClosed} from './geom';

export const Owl: React.FC<{id: string; x?: number; y?: number; scale?: number; headTurn?: number; blink?: number}> = ({id, x = 0, y = 0, scale = 1, headTurn = 0, blink = 0}) => {
  const body = '#8A6A4A', belly = '#E8D6B4', face = '#F1E3C6';
  const hx = headTurn * 14;
  const parts: Part[] = [
    {d: smoothClosed([[-34, -20], [-30, -70], [30, -70], [34, -20], [24, 26], [0, 34], [-24, 26]], 0.9), fill: body, sh: 6},
    {jsx: <path d={smoothClosed([[-20, -40], [20, -40], [22, 10], [0, 26], [-22, 10]], 0.9)} fill={belly} />},
    {jsx: <g stroke={INK} strokeWidth={2} fill="none" opacity={0.55}>{[-22, -8, 6].map((yy) => <path key={yy} d={`M${-12} ${yy}q4 5 8 0 q4 5 8 0 q4 5 8 0`} />)}</g>},
    // head with ear tufts
    {d: smoothClosed([[-42 + hx, -78], [-48 + hx, -118], [-24 + hx, -108], [0 + hx, -112], [24 + hx, -108], [48 + hx, -118], [42 + hx, -78], [0 + hx, -60]], 0.7), fill: body, sh: 5},
    {jsx: <g>
      {[-1, 1].map((s) => {
        const cx = hx + s * 17, cy = -88, r = 15;
        const lid = Math.max(0.12, blink);
        return (
          <g key={s}>
            <circle cx={cx} cy={cy} r={r + 3} fill={face} />
            <circle cx={cx} cy={cy} r={r * 0.78} fill={PAL.honey} stroke={INK} strokeWidth={2.4} />
            <circle cx={cx + headTurn * 2} cy={cy} r={r * 0.4} fill={INK} />
            <circle cx={cx - 3} cy={cy - 4} r={2.6} fill="#FFFFFF" />
            <path d={`M${cx - r} ${cy - r}h${r * 2}v${r * 2 * lid}h${-r * 2}Z`} fill={body} />
            <path d={`M${cx - r * 0.95} ${cy - r + r * 2 * lid}h${r * 1.9}`} stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
          </g>
        );
      })}
      <path d={`M${hx - 5} ${-80}L${hx + 5} ${-80}L${hx} ${-68}Z`} fill={PAL.honey} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
    </g>},
    {d: ellipsePath(-10, 36, 7, 4), fill: PAL.honey, inner: 2},
    {d: ellipsePath(10, 36, 7, 4), fill: PAL.honey, inner: 2},
  ];
  return <g transform={`translate(${x} ${y}) scale(${scale})`}><InkParts parts={parts} id={id} ls={Math.pow(scale, 0.45)} /></g>;
};
