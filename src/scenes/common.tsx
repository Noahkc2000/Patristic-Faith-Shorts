import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {C, DAY_SKY, FONT} from '../theme';
import {Timeline} from '../lib/timing';
import {Cloud, Sky} from '../props/Nature';
import {SeaBands, Sun} from '../props/Sea';
import {Stage} from '../components/Look';

export type SceneProps = {tl: Timeline; from: number; start: number; end: number};

/** Absolute time in seconds (frame within the whole episode). */
export const useT = (from: number) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (frame + from) / fps;
};

/** Cinzel name card (e.g. ST. GREGORY OF NYSSA), gold on a dark plaque near the top. */
export const NameCard: React.FC<{title: string; sub?: string; o: number; y?: number}> = ({title, sub, o, y = 300}) => (
  <g opacity={o} transform={`translate(500 ${y + (1 - o) * 14})`}>
    <rect x={-400} y={-70} width={800} height={sub ? 150 : 110} rx={18} fill={C.ink} opacity={0.72} />
    <rect x={-388} y={-58} width={776} height={sub ? 126 : 86} rx={12} fill="none" stroke={C.gold} strokeWidth={3} />
    <text x={0} y={2} textAnchor="middle" fontFamily={FONT.title} fontWeight={700} fontSize={50} fill={C.goldBright} letterSpacing={2}>
      {title}
    </text>
    {sub && (
      <text x={0} y={56} textAnchor="middle" fontFamily={FONT.quote} fontStyle="italic" fontSize={36} fill={C.parchment}>
        {sub}
      </text>
    )}
  </g>
);

/** The stormy Red Sea establishing shot — used at the very start and the very end so the Short loops. */
export const RedSeaWaves: React.FC<{wt: number}> = ({wt}) => (
  <Stage>
    <Sky {...DAY_SKY} horizon={880} glowX={700} />
    <Sun x={700} y={320} r={70} />
    <Cloud x={200} y={330} s={1.6} color="#6E7AA8" light="#BEC4DC" seed={1} drift={wt * 6} />
    <Cloud x={820} y={240} s={1.9} color="#6A75A4" light="#B8BFD9" seed={2} drift={-wt * 5} />
    <Cloud x={560} y={560} s={1.2} color="#8A8FB4" light="#D8D6E4" seed={3} drift={wt * 4} opacity={0.85} />
    <SeaBands t={wt} horizon={880} rows={12} sunX={700} />
  </Stage>
);
