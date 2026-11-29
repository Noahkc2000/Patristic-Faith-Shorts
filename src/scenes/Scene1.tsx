import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, DAY_SKY} from '../theme';
import {ramp} from '../lib/anim';
import {Camera, Stage} from '../components/Look';
import {Cloud, GiantWave, Sky} from '../props/Nature';
import {SeaBands, Sun} from '../props/Sea';
import {SideChariot} from '../props/Chariot';
import {RedSeaWaves, SceneProps, useT} from './common';

// 1. "The early Church said Pharaoh's army drowns again…"
//    Open on the stormy sea (loop point) → close-up of charging chariot wheels → a huge wave towers overhead.
export const Scene1: React.FC<SceneProps> = ({tl, from, start, end}) => {
  const t = useT(from);
  const tPh = tl.at("Pharaoh's");
  const tDrown = tl.at('drowns');
  const wheelIn = ramp(t, tPh - 0.45, tPh + 0.05);
  const rise = ramp(t, tPh + 0.5, tDrown + 1.1);
  const pan = ramp(t, tDrown - 0.5, tDrown + 1.3);
  const curl = ramp(t, tDrown + 0.6, end + 0.3);
  const waveY = 1500 - rise * 2350;
  return (
    <AbsoluteFill>
      <Camera p={(t - start) / Math.max(0.1, tPh - start)} zoom={[1, 1.05]}>
        <RedSeaWaves wt={t} />
      </Camera>
      <AbsoluteFill style={{opacity: wheelIn}}>
        <Camera p={ramp(t, tPh - 0.4, end)} zoom={[1.12, 1.0]} y={[0, 0]} shake={1.5 * (1 - pan)} t={t}>
          <AbsoluteFill style={{transform: `translateY(${pan * 1080}px)`}}>
            <Stage style={{overflow: 'visible'}}>
              <Sky {...DAY_SKY} horizon={1250} glowX={760} />
              <Sun x={760} y={430} r={64} />
              <Cloud x={300} y={700} s={1.5} color="#7E88B2" light="#C9CDE2" seed={4} drift={t * 10} />
              <Cloud x={900} y={560} s={1.7} color="#7882AE" light="#C3C8DF" seed={5} drift={-t * 8} />
              <SeaBands t={t} horizon={1250} rows={6} sunX={760} />
              <GiantWave t={t} p={curl} y={waveY} />
              {/* sandy shore the army is racing across */}
              <path d="M -200 1420 Q 540 1380 1280 1430 L 1280 2400 L -200 2400 Z" fill={C.sand} />
              <path d="M -200 1420 Q 540 1380 1280 1430 L 1280 1470 Q 540 1430 -200 1460 Z" fill={C.sandShade} />
              {Array.from({length: 10}).map((_, i) => {
                const x = 1280 - ((t * 1400 + i * 260) % 1700);
                return <line key={i} x1={x} y1={1560 + (i % 3) * 70} x2={x + 140} y2={1560 + (i % 3) * 70} stroke="#9C8058" strokeWidth={8} strokeLinecap="round" opacity={0.6} />;
              })}
              <SideChariot t={t} x={330} y={1700} scale={2.05} speed={1.4} seed={1} />
              {/* the wave's shadow falls over everything */}
              <rect x={-200} y={1380} width={1480} height={1200} fill="#0B3A5E" opacity={0.35 * rise} />
            </Stage>
          </AbsoluteFill>
        </Camera>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
