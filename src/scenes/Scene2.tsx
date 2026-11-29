import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {C, DAY_SKY} from '../theme';
import {lerp, ramp, track} from '../lib/anim';
import {Camera, Stage} from '../components/Look';
import {Cloud, SeaBed, Sky, WaterWall} from '../props/Nature';
import {Sun} from '../props/Sea';
import {Curtains, FloodFront, FloodSurface, FloodedChariot} from '../props/Flood';
import {Expression, Person} from '../characters/Person';
import {ISRAELITE_CHILD, ISRAELITE_ELDER, ISRAELITE_MAN, ISRAELITE_WOMAN, ISRAELITE_YOUTH} from '../characters/cast';
import {SceneProps, useT} from './common';

// 2. "You know the story…" — Israelites walk between two walls of water toward us,
//    Egypt's chariots chase behind, then the sea crashes shut on the army.

const HZ = 780; // horizon
const depth = (y: number) => (y - HZ) / (1920 - HZ); // 0 at horizon, 1 at bottom

export const Scene2: React.FC<SceneProps> = ({tl, from, start, end}) => {
  const t = useT(from);
  const tChar = tl.at("Egypt's chariots");
  const tSplit = tl.at('The sea splits');
  const tWalk = tl.at('Israel walks through');
  const tCrash = tl.at('crash down');
  const p = (t - start) / (end - start);

  const surge = ramp(t, tSplit - 0.2, tSplit + 0.8) - ramp(t, tSplit + 1.4, tSplit + 3);
  const pc = ramp(t, tCrash - 0.15, tCrash + 1.0);
  const charIn = ramp(t, tChar - 0.3, tChar + 0.6);
  const charZ = ramp(t, tChar - 0.3, tCrash - 0.4, (x) => x);

  // expression beats
  const exprs: [number, Expression][] = [[start - 1, 'serious'], [tChar, 'fear'], [tSplit, 'awe'], [tWalk + 0.3, 'relief'], [tCrash + 0.1, 'surprised'], [tCrash + 1.0, 'relief']];
  const [lx, ly] = track([[start - 1, [0, 0]], [tChar, [0.7, -0.1]], [tSplit, [0, -0.9]], [tWalk, [0, -0.2]], [tCrash, [0, -0.4]]], t, 1.0);
  const b = {lx, ly};

  const walker = (look: typeof ISRAELITE_MAN, x0: number, y0: number, y1: number, seed: number, extra?: Partial<React.ComponentProps<typeof Person>>, mul = 1) => {
    const y = lerp(y0, y1, p);
    const s = (0.1 + depth(y) * 0.92) * mul;
    return (
      <Person key={seed} look={look} x={x0 + (x0 - 540) * depth(y) * 0.15} y={y} scale={s} t={t} seed={seed} walking expressions={exprs} lookX={b.lx * (seed % 2 ? 1 : -1)} lookY={b.ly} {...extra} />
    );
  };

  // the sea closes: walls collapse as sheets of water, a flood spreads over the army, chariots sink
  const edges = {xL: (y: number) => 420 - 300 * (y - HZ) / (1920 - HZ), xR: (y: number) => 660 + 300 * (y - HZ) / (1920 - HZ)};
  const front = 975 + pc * 80;
  const topY = 520 - surge * 60 + pc * 60;
  const topL: [number, number] = [420 + pc * 40, topY];
  const topR: [number, number] = [660 - pc * 40, topY];
  const chariots = [
    {x: 430, z: 0.0, seed: 1},
    {x: 650, z: 0.12, seed: 2},
    {x: 540, z: 0.24, seed: 3},
  ];

  const focus = 1 + 0.32 * ramp(t, tChar - 0.2, tCrash + 0.3);
  const shake = t > tCrash && t < tCrash + 1.6 ? 3 * (1 - (t - tCrash) / 1.6) : 0;

  return (
    <AbsoluteFill>
      <Camera p={p} zoom={[1.0, 1.08]} y={[20, -30]} shake={shake} t={t}>
        <Stage>
          <g transform={`translate(540 1000) scale(${focus}) translate(-540 -1000)`}>
          <Sky {...DAY_SKY} horizon={HZ} glowX={540} />
          <Sun x={540} y={250} r={64} />
          <Cloud x={540} y={300} s={1.6} color="#fff" light="#fff" seed={7} drift={t * 4} />
          <Cloud x={180} y={180} s={1.3} color="#fff" light="#fff" seed={8} drift={t * 6} />
          <Cloud x={900} y={160} s={1.4} color="#fff" light="#fff" seed={9} drift={-t * 5} />
          {/* far (Egyptian) shore */}
          <path d="M 380 790 Q 460 700 540 730 Q 610 690 700 790 Z" fill="#8A7658" opacity={0.8} />
          <SeaBed poly={[[120, 1920], [960, 1920], [660, HZ], [420, HZ]]} vx={540} vy={HZ} />
          {/* the two walls of water */}
          <WaterWall poly={[[0, 1920], [120, 1920], [420, HZ], [topL[0], topL[1]], [0, 40 - surge * 120]]} topEdge={[[0, 40 - surge * 120], topL]} t={t} side={-1} surge={surge} />
          <WaterWall poly={[[1080, 1920], [960, 1920], [660, HZ], [topR[0], topR[1]], [1080, 40 - surge * 120]]} topEdge={[[1080, 40 - surge * 120], topR]} t={t} side={1} surge={surge} />
          {/* flood spreading over the army */}
          <FloodSurface t={t} hz={HZ} front={front} edges={edges} o={ramp(t, tCrash + 0.1, tCrash + 0.6)} />
          {/* army: chariots sink behind a waterline */}
          {chariots.map((c, i) => {
            const y = HZ + 30 + charZ * 150 + c.z * 260;
            const s = (0.16 + depth(y) * 1.2) * 1.55;
            return <FloodedChariot key={c.seed} t={t} x={c.x} y={y} scale={s} seed={c.seed} opacity={charIn} engulf={ramp(t, tCrash + 0.15 + i * 0.15, tCrash + 1.45 + i * 0.15)} />;
          })}
          <FloodFront t={t} front={front} edges={edges} o={ramp(t, tCrash + 0.05, tCrash + 0.35)} s={(0.1 + depth(front) * 1.1) * 1.5} />
          <Curtains t={t} pc={pc} front={front} topL={topL} topR={topR} edges={edges} />
          {/* distant Israelites far ahead of the chariots */}
          {Array.from({length: 4}).map((_, i) => {
            const y = 1110 + (i % 2) * 28 + p * 40;
            const s = 0.1 + depth(y) * 0.9;
            const looks = [ISRAELITE_MAN, ISRAELITE_WOMAN, ISRAELITE_YOUTH, ISRAELITE_ELDER];
            return <Person key={`d${i}`} look={looks[i % 4]} x={[330, 380, 700, 750][i] + random(`dx${i}`) * 20} y={y} scale={s} t={t} seed={i + 10} walking expressions={exprs} />;
          })}
          {/* foreground Israelites walking toward us */}
          {walker(ISRAELITE_YOUTH, 300, 1230, 1330, 21, {pose: 'carry', extra: ({r}) => <ellipse cx={r[0] + 20} cy={r[1] - 40} rx={70} ry={50} fill="#B08A5A" stroke={C.ink} strokeWidth={7} />})}
          {walker(ISRAELITE_ELDER, 200, 1580, 1670, 22, {pose: 'staff', extra: ({r}) => <line x1={r[0]} y1={r[1] - 330} x2={r[0] + 6} y2={r[1] + 360} stroke="#6B4A2B" strokeWidth={16} strokeLinecap="round" />})}
          {walker(ISRAELITE_CHILD, 900, 1650, 1730, 24, {}, 0.62)}
          {walker(ISRAELITE_WOMAN, 800, 1480, 1570, 23)}
          </g>
        </Stage>
      </Camera>
    </AbsoluteFill>
  );
};
