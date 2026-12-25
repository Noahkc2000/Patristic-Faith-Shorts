/* OwnLifeBreakTest (the reviewer of stage 2, 2026-12-25): DOES OWN LIFE SPOIL A PERSON WHO MUST NOT MOVE?
   Twelve people inside people="2027", none with a life plan. It is its own entry file, so Root.tsx does not know it:
     npx remotion still src/sheets/stage2/OwnLifeBreakTest.tsx OwnLifeBreakTest out/x.png --frame=60 --gl=angle
     GL=angle node tools/probe_scene.mjs OwnLifeBreakTest --entry src/sheets/stage2/OwnLifeBreakTest.tsx --every 1 --out out/qa/life/OwnLifeBreakTest_probe.json
   Wanted: the standing one lives. The dead one and the statue do not move at all. The sleeper and the one with alive="breath" only
   breathe. "lies, not told" shows what happens when the scene forgets the word. */
import React from 'react';
import {AbsoluteFill, Composition, registerRoot, useCurrentFrame, useVideoConfig} from 'remotion';
import {LampRig, LampstandStyle} from '../../engine/Lampstand';
import {castPerson, castRig2027} from '../../characters/Casting';

const W = 1080, H = 1920;
const body = (seed: number, sex: 'm' | 'f' = 'm', age = 34) => castRig2027(castPerson({era: 'herodianJudea', people: 'israelite', sex, age, seed}));
type Extra = Partial<React.ComponentProps<typeof LampRig>>;
const PRAY: Extra = {hands: {l: [-14, -330], r: [14, -330]}, handShape: {l: 'relaxed', r: 'relaxed'}};
export const BREAK_CASES: {name: string; lie?: boolean; rig?: Extra}[] = [
  {name: 'stands', rig: {autoPose: false, darts: false, weight: false}},
  {name: 'lies, not told', lie: true},
  {name: 'lies, alive="breath"', lie: true, rig: {alive: 'breath'}},
  {name: 'dead: breathe={false}', lie: true, rig: {breathe: false, blinks: false, eyesClosed: 1}},
  {name: 'dead: alive={false}', lie: true, rig: {alive: false, eyesClosed: 1}},
  {name: 'sleeps: eyesClosed', lie: true, rig: {eyesClosed: 1}},
  {name: 'prays, hands up', rig: PRAY},
  {name: 'prays, eyes closed', rig: {...PRAY, eyesClosed: 1, pitch: 0.4}},
  {name: 'kneels', rig: {pose: 'kneel', kneelLegs: true, actionAt: -3}},
  {name: 'holds a staff', rig: {pose: 'staff'}},
  {name: 'statue: alive={false}', rig: {alive: false}},
  {name: 'holy', rig: {holy: true}},
];
export const OwnLifeBreakTest: React.FC = () => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  return (
    <AbsoluteFill style={{background: '#EADBB8'}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <LampstandStyle people="2027">
          {BREAK_CASES.map((c, i) => {
            const x = 180 + (i % 3) * 360, y = 420 + Math.floor(i / 3) * 470;
            const rig = <LampRig pose="idle" {...body(7100 + i, i % 4 === 1 ? 'f' : 'm')} seed={101 + i} t={t} x={0} y={0} scale={0.5} shadow={false} acting={[[-1, 'neutral']]} {...(c.rig ?? {})} />;
            return (
              <g key={i}>
                {c.lie ? <g transform={`translate(${x - 160} ${y - 60}) rotate(90)`}>{rig}</g> : <g transform={`translate(${x} ${y})`}>{rig}</g>}
                <text x={x} y={y + 36} textAnchor="middle" fontFamily="Montserrat, Arial, sans-serif" fontWeight={700} fontSize={22} fill="#1B1611">{c.name}</text>
              </g>);
          })}
        </LampstandStyle>
      </svg>
    </AbsoluteFill>
  );
};
const Root: React.FC = () => <Composition id="OwnLifeBreakTest" component={OwnLifeBreakTest} durationInFrames={240} fps={30} width={W} height={H} />;
registerRoot(Root);
