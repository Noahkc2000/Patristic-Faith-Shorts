import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, FONT} from '../theme';
import {lerp, ramp} from '../lib/anim';
import {Camera, Stage} from '../components/Look';
import {Person} from '../characters/Person';
import {PAUL} from '../characters/cast';
import {Codex, Scroll} from '../props/Objects';
import {uidOf} from '../props/Nature';
import {SceneProps, useT} from './common';

// 3. "But St. Paul saw something more…" — gold title card "St. Paul", then a scroll unrolls:
//    "baptized… in the cloud and in the sea" — 1 Cor 10:2.
export const Scene3: React.FC<SceneProps> = ({tl, from, start, end}) => {
  const t = useT(from);
  const id = uidOf();
  const tWrote = tl.at('He wrote');
  const tBapt = tl.at('baptized', start);
  const tCloud = tl.at('cloud', start);
  const tSea = tl.at('sea', tCloud);
  const card = ramp(t, start + 0.1, start + 0.7);
  const move = ramp(t, tWrote - 0.3, tWrote + 0.5);
  const unroll = ramp(t, tWrote - 0.1, tWrote + 1.0);
  const reveal = (a: number) => ramp(t, a - 0.05, a + 0.35);
  const titleO = card * (1 - move);
  const medY = lerp(1060, 860, move);
  const medS = lerp(1, 0.5, move);
  // ink drawing of cloud and waves, drawn on as they're spoken
  const drawOn = (a: number) => 1 - ramp(t, a, a + 0.8);

  return (
    <AbsoluteFill>
      <Camera p={(t - start) / (end - start)} zoom={[1.0, 1.05]}>
        <Stage>
          <defs>
            <radialGradient id={`${id}bg`} cx="0.5" cy="0.45" r="0.75">
              <stop offset="0" stopColor="#2B4BA8" />
              <stop offset="0.6" stopColor={C.blue} />
              <stop offset="1" stopColor={C.blueNight} />
            </radialGradient>
            <clipPath id={`${id}med`}>
              <circle cx={0} cy={0} r={262} />
            </clipPath>
          </defs>
          <rect x={-200} y={-200} width={1480} height={2400} fill={`url(#${id}bg)`} />
          {/* Byzantine gold frame */}
          <rect x={40} y={140} width={1000} height={1480} rx={30} fill="none" stroke={C.gold} strokeWidth={6} opacity={0.55} />
          <rect x={60} y={160} width={960} height={1440} rx={22} fill="none" stroke={C.gold} strokeWidth={2} opacity={0.45} />
          {/* title card: icon-like medallion of St. Paul */}
          <g transform={`translate(520 ${medY}) scale(${medS * (0.92 + 0.08 * card)})`} opacity={card}>
            <circle r={290} fill={C.gold} stroke={C.ink} strokeWidth={10} />
            <circle r={262} fill="#F3E3B3" />
            <g clipPath={`url(#${id}med)`}>
              <Person look={{...PAUL, halo: true}} x={0} y={400} scale={0.62} t={t} seed={5} expressions={[[start - 1, 'thinking'], [tWrote, 'smile']]} pose="book" lookY={-0.2}
                extra={({l, r}) => <Codex x={(l[0] + r[0]) / 2} y={(l[1] + r[1]) / 2 - 10} s={1.1} />} />
            </g>
            <circle r={262} fill="none" stroke={C.ink} strokeWidth={8} />
          </g>
          <g opacity={titleO} transform={`translate(520 ${1500 - 20 * (1 - card)})`}>
            <text textAnchor="middle" fontFamily={FONT.title} fontWeight={900} fontSize={120} fill={C.gold} stroke={C.ink} strokeWidth={8} paintOrder="stroke" letterSpacing={6}>
              ST. PAUL
            </text>
            <path d="M -300 40 L -60 40 M 60 40 L 300 40" stroke={C.gold} strokeWidth={4} />
            <path d="M 0 22 L 18 40 L 0 58 L -18 40 Z" fill={C.gold} />
          </g>
          {/* the scroll */}
          {unroll > 0 && (
            <Scroll x={520} y={1235} w={820} h={470} p={unroll}>
              <g fontFamily={FONT.quote} fontStyle="italic" fontWeight={500} textAnchor="middle" fill={C.ink}>
                <text x={0} y={-110} fontSize={84} opacity={reveal(tBapt)}>“baptized…</text>
                <text x={-30} y={0} fontSize={70} opacity={reveal(tCloud - 0.3)}>in the cloud</text>
                <text x={-10} y={95} fontSize={70} opacity={reveal(tSea - 0.25)}>and in the sea”</text>
              </g>
              {/* little ink cloud and waves */}
              <path d="M 240 -10 q 10 -40 50 -30 q 20 -36 60 -10 q 40 0 30 40 z" fill="none" stroke={C.blue} strokeWidth={6} strokeDasharray={400} strokeDashoffset={400 * drawOn(tCloud)} />
              <path d="M 230 90 q 20 -20 40 0 t 40 0 t 40 0 t 40 0" fill="none" stroke={C.blue} strokeWidth={6} strokeDasharray={300} strokeDashoffset={300 * drawOn(tSea)} />
              <text x={0} y={190} textAnchor="middle" fontFamily={FONT.title} fontWeight={700} fontSize={48} fill={C.red} opacity={reveal(tSea + 0.3)} letterSpacing={3}>
                1 COR 10:2
              </text>
            </Scroll>
          )}
        </Stage>
      </Camera>
    </AbsoluteFill>
  );
};
