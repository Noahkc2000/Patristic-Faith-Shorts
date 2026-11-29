import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {C} from '../theme';
import {lerp, ramp, track} from '../lib/anim';
import {Camera, Stage} from '../components/Look';
import {Cloud, SeaBed, Sky, WaterWall} from '../props/Nature';
import {FrontChariot} from '../props/Chariot';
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
  const charZ = ramp(t, tChar - 0.3, tCrash + 0.3, (x) => x);

  // expression beats
  const exprs: [number, Expression][] = [[start - 1, 'serious'], [tChar, 'fear'], [tSplit, 'awe'], [tWalk + 0.3, 'smile'], [tCrash + 0.2, 'surprised']];
  const [lx, ly] = track([[start - 1, [0, 0]], [tChar, [0.7, -0.1]], [tSplit, [0, -0.9]], [tWalk, [0, -0.2]], [tCrash, [0, -0.4]]], t, 1.0);
  const b = {lx, ly};

  const walker = (look: typeof ISRAELITE_MAN, x0: number, y0: number, y1: number, seed: number, extra?: Partial<React.ComponentProps<typeof Person>>, mul = 1) => {
    const y = lerp(y0, y1, p);
    const s = (0.1 + depth(y) * 0.92) * mul;
    return (
      <Person key={seed} look={look} x={x0 + (x0 - 540) * depth(y) * 0.15} y={y} scale={s} t={t} seed={seed} walking expressions={exprs} lookX={b.lx * (seed % 2 ? 1 : -1)} lookY={b.ly} {...extra} />
    );
  };

  // the sea closes: a mass of water rushes in between the walls, from the far end toward us
  const xL = (y: number) => 420 - 300 * (y - HZ) / (1920 - HZ);
  const xR = (y: number) => 660 + 300 * (y - HZ) / (1920 - HZ);
  const crashMass = () => {
    if (pc <= 0) return null;
    const front = HZ - 20 + pc * 360; // leading edge advances toward the camera
    const top = 380 + pc * 170; // crest falls from above the walls
    const crestPts: string[] = [];
    for (let i = 0; i <= 20; i++) {
      const u = i / 20;
      const x = 330 + u * 420;
      crestPts.push(`${x.toFixed(1)} ${(top + Math.sin(u * 9 + t * 4) * 18 - Math.sin(u * Math.PI) * 50 * (1 - pc)).toFixed(1)}`);
    }
    const frontPts: string[] = [];
    for (let i = 20; i >= 0; i--) {
      const u = i / 20;
      const x = xL(front) - 20 + u * (xR(front) - xL(front) + 40);
      frontPts.push(`${x.toFixed(1)} ${(front + Math.sin(u * 14 - t * 6) * 10).toFixed(1)}`);
    }
    const d = `M ${crestPts.join(' L ')} L ${xR(front) + 20} ${front} L ${frontPts.join(' L ')} Z`;
    return (
      <g opacity={Math.min(1, pc * 4)}>
        <path d={d} fill="#3C86C2" stroke={C.ink} strokeOpacity={0.5} strokeWidth={6} />
        {[0.3, 0.55, 0.8].map((k) => <path key={k} d={`M ${xL(front) + 10} ${top + (front - top) * k} Q 540 ${top + (front - top) * k - 30 + Math.sin(t * 3 + k * 9) * 12} ${xR(front) - 10} ${top + (front - top) * k}`} stroke="#CFEAF7" strokeWidth={10} fill="none" opacity={0.6} strokeLinecap="round" />)}
        <path d={`M ${crestPts.join(' L ')}`} fill="none" stroke={C.foam} strokeWidth={34} strokeLinecap="round" />
        <path d={`M ${frontPts.join(' L ')}`} fill="none" stroke={C.foam} strokeWidth={28} strokeLinecap="round" />
        {Array.from({length: 26}).map((_, i) => {
          const life = ((t - tCrash) * 0.9 + random(`cf${i}`)) % 1;
          const cx = xL(front) + random(`cx${i}`) * (xR(front) - xL(front));
          return <circle key={i} cx={cx} cy={front - life * 220} r={(1 - life) * 24 + 5} fill="#fff" opacity={(1 - life) * 0.9} />;
        })}
      </g>
    );
  };

  const shake = t > tCrash && t < tCrash + 1.6 ? 3 * (1 - (t - tCrash) / 1.6) : 0;

  return (
    <AbsoluteFill>
      <Camera p={p} zoom={[1.0, 1.08]} y={[20, -30]} shake={shake} t={t}>
        <Stage>
          <Sky top="#2E4683" mid="#6A7FB2" bottom="#F0C887" horizon={HZ} glow="#FBE0A8" />
          <Cloud x={540} y={300} s={1.6} color="#7883B0" light="#C5CAE0" seed={7} drift={t * 4} />
          <Cloud x={180} y={180} s={1.3} color="#727DAB" light="#C0C6DE" seed={8} drift={t * 6} />
          <Cloud x={900} y={160} s={1.4} color="#727DAB" light="#C0C6DE" seed={9} drift={-t * 5} />
          {/* far (Egyptian) shore */}
          <path d="M 380 790 Q 460 700 540 730 Q 610 690 700 790 Z" fill="#6D5A44" opacity={0.8} />
          <SeaBed poly={[[120, 1920], [960, 1920], [660, HZ], [420, HZ]]} vx={540} vy={HZ} />
          {/* army */}
          {pc < 0.7 &&
            [
              {x: 470, z: 0.0, seed: 1},
              {x: 600, z: 0.06, seed: 2},
              {x: 540, z: 0.13, seed: 3},
            ].map((c) => {
              const y = HZ + 30 + charZ * 150 + c.z * 260;
              const s = 0.16 + depth(y) * 1.2;
              return <FrontChariot key={c.seed} t={t} x={c.x} y={y} scale={s} seed={c.seed} opacity={charIn} />;
            })}
          {/* distant Israelites far ahead of the chariots */}
          {Array.from({length: 5}).map((_, i) => {
            const y = 1010 + i * 30 + p * 50;
            const s = 0.1 + depth(y) * 0.9;
            const looks = [ISRAELITE_MAN, ISRAELITE_WOMAN, ISRAELITE_YOUTH, ISRAELITE_ELDER];
            return <Person key={`d${i}`} look={looks[i % 4]} x={i % 2 ? 380 + random(`dx${i}`) * 60 : 640 + random(`dx${i}`) * 60} y={y} scale={s} t={t} seed={i + 10} walking expressions={exprs} />;
          })}
          {/* the two walls of water */}
          <WaterWall poly={[[0, 1920], [120, 1920], [420, HZ], [420 + pc * 40, 520 - surge * 60 + pc * 60], [0, 40 - surge * 120]]} topEdge={[[0, 40 - surge * 120], [420 + pc * 40, 520 - surge * 60 + pc * 60]]} t={t} side={-1} surge={surge} />
          <WaterWall poly={[[1080, 1920], [960, 1920], [660, HZ], [660 - pc * 40, 520 - surge * 60 + pc * 60], [1080, 40 - surge * 120]]} topEdge={[[1080, 40 - surge * 120], [660 - pc * 40, 520 - surge * 60 + pc * 60]]} t={t} side={1} surge={surge} />
          {/* the sea crashes shut on the army */}
          {crashMass()}
          {/* foreground Israelites walking toward us */}
          {walker(ISRAELITE_YOUTH, 470, 1150, 1290, 21, {pose: 'carry', extra: ({r}) => <ellipse cx={r[0] + 20} cy={r[1] - 40} rx={70} ry={50} fill="#B08A5A" stroke={C.ink} strokeWidth={7} />})}
          {walker(ISRAELITE_ELDER, 300, 1560, 1650, 22, {pose: 'staff', extra: ({r}) => <line x1={r[0]} y1={r[1] - 330} x2={r[0] + 6} y2={r[1] + 360} stroke="#6B4A2B" strokeWidth={16} strokeLinecap="round" />})}
          {walker(ISRAELITE_CHILD, 820, 1640, 1720, 24, {}, 0.62)}
          {walker(ISRAELITE_WOMAN, 690, 1520, 1610, 23)}
        </Stage>
      </Camera>
    </AbsoluteFill>
  );
};
