import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {C, FONT} from '../theme';
import {ramp, window01} from '../lib/anim';
import {Camera, Stage} from '../components/Look';
import {Cloud, SeaBands, Sky, mix, uidOf} from '../props/Nature';
import {SideChariot} from '../props/Chariot';
import {Expression, Person, Pose} from '../characters/Person';
import {GREGORY} from '../characters/cast';
import {Codex} from '../props/Objects';
import {NameCard, SceneProps, useT} from './common';

// 4. "Centuries later, St. Gregory of Nyssa…" — Gregory speaks; the chariots turn dark,
//    get labelled PRIDE, GREED, ANGER, and sink under the waves on "they don't come back up".

const HZ = 800;

const Label: React.FC<{x: number; y: number; text: string; p: number}> = ({x, y, text, p}) => {
  const s = 0.75 + 0.25 * Math.min(1, p * 1.4);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={Math.min(1, p * 2.5)}>
      <rect x={-150} y={-52} width={300} height={92} rx={14} fill={C.red} stroke={C.ink} strokeWidth={8} />
      <text x={0} y={18} textAnchor="middle" fontFamily={FONT.caption} fontWeight={800} fontSize={60} fill={C.offWhite} stroke={C.ink} strokeWidth={6} paintOrder="stroke" letterSpacing={2}>
        {text}
      </text>
    </g>
  );
};

export const Scene4: React.FC<SceneProps> = ({tl, from, start, end}) => {
  const t = useT(from);
  const id = uidOf();
  const tArmy = tl.at('The army chasing you');
  const tPride = tl.at('pride');
  const tGreed = tl.at('greed');
  const tAnger = tl.at('anger');
  const tUnder = tl.at('they go under');
  const tBack = tl.at("they don't come back up");
  const tUp = tl.end("they don't come back up");

  const appear = ramp(t, tArmy - 0.5, tArmy + 0.5);
  const dark = ramp(t, tArmy + 0.2, tArmy + 1.1);
  const sink = ramp(t, tUnder, tUp + 0.2, (x) => x * x * (3 - 2 * x));
  const calm = ramp(t, tUp, tUp + 1.0);
  const skyDark = dark * (1 - calm);

  const exprs: [number, Expression][] = [[start - 1, 'thinking'], [tArmy, 'serious'], [tUnder, 'neutral'], [tBack, 'smile']];
  const poses: [number, Pose][] = [[start - 1, 'talking'], [tArmy, 'pointing'], [tUnder, 'talking'], [tBack, 'blessing']];
  const pose: Pose = t >= tBack ? 'blessing' : 'talking';

  const chariots = [
    {x: 650, y: 905, s: 0.26, label: 'PRIDE', lt: tPride, lx: 560, ly: 760, seed: 1, delay: 0},
    {x: 840, y: 1035, s: 0.33, label: 'GREED', lt: tGreed, lx: 790, ly: 875, seed: 2, delay: 0.15},
    {x: 730, y: 1190, s: 0.42, label: 'ANGER', lt: tAnger, lx: 640, ly: 1000, seed: 3, delay: 0.3},
  ];

  return (
    <AbsoluteFill>
      <Camera p={(t - start) / (end - start)} zoom={[1.0, 1.07]} x={[0, -10]}>
        <Stage>
          <Sky top={mix('#355192', '#1A2448', skyDark)} mid={mix('#7489BC', '#3A4266', skyDark)} bottom={mix('#F2CB8C', '#8A7280', skyDark)} horizon={HZ} glow={mix('#F7D594', '#8A6A7A', skyDark)} glowX={760} />
          <Cloud x={300} y={260} s={1.5} color={mix('#7E89B4', '#2E3456', skyDark)} light={mix('#C9CEE3', '#5A5F80', skyDark)} seed={11} drift={t * 5} />
          <Cloud x={860} y={420} s={1.3} color={mix('#7E89B4', '#2E3456', skyDark)} light={mix('#C9CEE3', '#5A5F80', skyDark)} seed={12} drift={-t * 4} />
          <SeaBands t={t} horizon={HZ} rows={8} dark={skyDark * 0.8} calm={calm * 0.6} />
          {chariots.map((c) => {
            const ws = c.y - 70 * c.s; // waterline
            const rise = (1 - ramp(appear, c.delay * 0.8, Math.min(1, c.delay * 0.8 + 0.7))) * 500 * c.s; // rise up out of the waves
            const drop = ramp(sink, c.delay, Math.min(1, c.delay + 0.7)) * 800 * c.s + rise;
            if (appear <= 0 || sink >= 1) return null;
            return (
              <g key={c.seed} opacity={Math.min(1, appear * 1.5)}>
                <clipPath id={`${id}c${c.seed}`}>
                  <rect x={-200} y={-400} width={1480} height={ws + 400} />
                </clipPath>
                <g clipPath={`url(#${id}c${c.seed})`}>
                  <SideChariot t={t} x={c.x} y={c.y + drop + Math.sin(t * 2 + c.seed) * 4 * c.s} scale={c.s} flip speed={0.45} dark={dark} seed={c.seed} dust={false} />
                </g>
                {/* churn where the chariot meets the water */}
                <ellipse cx={c.x - 120 * c.s} cy={ws} rx={420 * c.s} ry={34 * c.s} fill={C.foam} opacity={0.75 * (1 - calm)} />
                {sink > c.delay &&
                  Array.from({length: 8}).map((_, i) => {
                    const life = ((t - tUnder) * 0.9 + random(`b${c.seed}${i}`)) % 1;
                    return <circle key={i} cx={c.x - 300 * c.s + random(`bx${c.seed}${i}`) * 500 * c.s} cy={ws - life * 60} r={(1 - life) * 14 * c.s * 2 + 2} fill="none" stroke={C.foam} strokeWidth={3} opacity={(1 - life) * (1 - calm * 0.8)} />;
                  })}
                <Label x={c.lx} y={c.ly - drop * 0.3} text={c.label} p={ramp(t, c.lt - 0.05, c.lt + 0.3) * (1 - ramp(sink, c.delay + 0.3, c.delay + 0.6))} />
              </g>
            );
          })}
          {/* rocky shore Gregory stands on */}
          <path d="M -200 1500 Q 150 1380 520 1460 Q 600 1500 620 1600 L 620 2200 L -200 2200 Z" fill="#6E6152" stroke={C.ink} strokeWidth={8} />
          <path d="M 300 1430 Q 470 1440 560 1520 L 600 1600 Q 460 1500 300 1470 Z" fill="#544A3E" />
          <Person look={GREGORY} x={300} y={1960} scale={1.12} t={t} seed={8} expressions={exprs} poses={poses} talking={tl.speaking(t)} lookX={0.6} lookY={-0.1}
            extra={({l}) => (pose === 'blessing' ? <Codex x={l[0] + 10} y={l[1] - 20} s={1.2} r={-8} /> : <Codex x={l[0]} y={l[1] - 30} s={1.2} r={-6} />)} />
          <NameCard title="ST. GREGORY OF NYSSA" sub="c. 335 – 395" o={window01(t, start + 0.2, tArmy + 0.2, 0.5)} />
        </Stage>
      </Camera>
    </AbsoluteFill>
  );
};
