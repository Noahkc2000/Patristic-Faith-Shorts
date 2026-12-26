/* Stage3BreakTest (the reviewer of stage 3, 2026-12-25): CAN `says` SPOIL A HOLY FACE OR A LISTENER, AND WHAT DOES A KNEEL DO?
   Its own entry file, so Root.tsx does not know it and no video uses it:
     npx remotion still src/sheets/stage3/Stage3BreakTest.tsx Stage3BreakTest out/x.png --frame=42 --gl=angle
     GL=angle node tools/probe_scene.mjs Stage3BreakTest --entry src/sheets/stage3/Stage3BreakTest.tsx --every 1 --out out/x.json
   Second 0 to 4. The mouths say the Cana steward's line from 0.6 s. Read the names under the people for what is wanted. */
import React from 'react';
import {AbsoluteFill, Composition, registerRoot, useCurrentFrame, useVideoConfig} from 'remotion';
import {LampRig, LampstandStyle} from '../../engine/Lampstand';
import {castPerson, castRig2027} from '../../characters/Casting';
import {CHRIST} from '../../characters/cast';
import {shotLife} from '../../engine/life';
import {makePhonemeMouth, type PhoneTrack} from '../../engine/face/PhonemeMouth';
import {kneelFramesFor} from '../../engine/physics/TrueMotion';
import canaPhones from './data/cana_phones.json';

const W = 1080, H = 1920, TR = canaPhones as unknown as PhoneTrack;
const LINE = {from: 25.9, to: 28.06, at: 0.6};
const plain = makePhonemeMouth(TR, LINE), shout = makePhonemeMouth(TR, {...LINE, style: 'strong', amount: 3, teeth: true});
const a = makePhonemeMouth(TR, {from: 25.9, to: 27.2, at: 0.6}), b = makePhonemeMouth(TR, {from: 26.6, to: 28.06, at: 1.3});   // two lines that overlap
const none = makePhonemeMouth(TR, {from: 25.55, to: 25.8, at: 0.6}), last = makePhonemeMouth(TR, {from: 25.9, to: 28.06, at: 2.0});   // still talking on the last frame
const words = [['You', 0.63, 0.8], ['have', 0.8, 1], ['kept', 1, 1.3], ['the', 1.3, 1.4], ['good', 1.4, 1.7], ['wine', 1.7, 2.1], ['until', 2.1, 2.4], ['now', 2.4, 2.8]].map(([w, s, e]) => ({word: w as string, start: s as number, end: e as number}));
const L = shotLife({from: 0, until: 4, people: {
  jesus: {seed: 61, holy: true, facing: 1, at: [300, 500], feel: [[0.5, 'joy', 1]]}, john: {seed: 27, card: 'youth', facing: -1, at: [700, 500]}, peter: {seed: 11, card: 'labourer', facing: -1, at: [900, 500]}},
  turns: [{who: 'jesus', words}] as never});
const body = (seed: number, age = 34, sex: 'm' | 'f' = 'm') => castRig2027(castPerson({era: 'herodianJudea', people: 'israelite', sex, age, seed}));
type Extra = Partial<React.ComponentProps<typeof LampRig>>;
const HOLY: Extra = {look: CHRIST, holy: true};
const K = (x: Extra): Extra => ({pose: 'kneel', actionAt: 0.5, ...x});
export const CASES: {name: string; who?: ReturnType<typeof body>; rig: Extra}[] = [
  {name: 'holy, plain plan', rig: {...HOLY, says: plain}},
  {name: 'holy, shout + teeth', rig: {...HOLY, says: shout}},
  {name: 'holy, shout, typed joy', rig: {...HOLY, says: shout, performance: [[0, 'joy', 1]] as never}},
  {name: 'holy, shout, life plan', rig: {...HOLY, says: shout, alive: L.jesus, seed: 61}},
  {name: 'listener, same plan', rig: {alive: L.john, seed: 27}},
  {name: 'says + viseme D + talking', rig: {says: plain, viseme: 'D' as never, talking: true}},
  {name: 'speaker, plain', rig: {says: plain}},
  {name: 'two lines overlap', rig: {says: [a, b]}},
  {name: 'line without sounds', rig: {says: none}},
  {name: 'talks on the last frame', rig: {says: last}},
  {name: 'kneel, the word only', rig: K({})},
  {name: 'kneel, 80, by age', who: body(7311, 80), rig: K({kneelFrames: kneelFramesFor(80)})},
  {name: 'kneel, child, by age', who: body(7312, 8), rig: K({kneelFrames: kneelFramesFor(8)})},
  {name: 'down at 0 (at -2), by age', who: body(7313, 80), rig: K({actionAt: -2, kneelFrames: kneelFramesFor(80)})},
  {name: 'kneel, alive={false}', rig: K({alive: false, kneelFrames: 24})},
  {name: 'kneel, alive="breath"', rig: K({alive: 'breath', kneelFrames: 24})},
];
export const Stage3BreakTest: React.FC = () => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  return (
    <AbsoluteFill style={{background: '#EADBB8'}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <LampstandStyle people="2027">
          {CASES.map((c, i) => {
            const x = 140 + (i % 4) * 265, y = 430 + Math.floor(i / 4) * 470;
            return (
              <g key={i}>
                <LampRig pose="idle" {...(c.who ?? body(7300 + i))} seed={101 + i} t={t} x={x} y={y} scale={0.5} shadow={false} {...c.rig} probeInfo={{caseNo: i}} />
                <text x={x} y={y + 34} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={700} fontSize={19} fill="#1B1611">{c.name}</text>
              </g>);
          })}
        </LampstandStyle>
      </svg>
    </AbsoluteFill>
  );
};
const Root: React.FC = () => <Composition id="Stage3BreakTest" component={Stage3BreakTest} durationInFrames={120} fps={30} width={W} height={H} />;
registerRoot(Root);
