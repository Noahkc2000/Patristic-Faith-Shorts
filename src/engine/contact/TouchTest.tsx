/* QA sheet (Ultra T15, 2026-12-19): PEOPLE TOUCHING PEOPLE AND THINGS. props: {page: 0..5, only?: id}
   Sixteen interactions from Touch.ts, three to a page, each playing once (they hold their last frame).
   page 0  handing over a cup · handing over a full jar · an embrace
   page 1  leading a blind man · lifted up by the right hand · holding up a weak man
   page 2  two men carrying a man on his mat · pushing a heavy block · pulling a load by a rope
   page 3  pouring water · drinking and eating · writing with a reed pen
   page 4  opening a door · rolling the stone · hauling a net
   page 5  rowing
   Every hand that is ON something reports its promised point in probe mode:
     GL=angle node tools/probe_scene.mjs TouchTest --every 1 --props '{"page":0}'  →  npx tsx tools/qa_contact.ts out/qa/TouchTest_probe.json */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Look} from '../../characters/Person';
import {LampstandStyle, lampLook} from '../Lampstand';
import {FISHERMAN, GALILEAN_WOMAN, SCRIBE, PETER_GOSPEL, ANDREW, ZEALOT, SAMARITAN, LEVITE, JOHN_ELDER, ESSENE} from '../../lore/loreCast';
import {DAVID} from '../../goliath/GoliathCast';
import {TOUCHES, Touch} from './Touch';
import {TouchScene} from './TouchStage';

const L_ = (l: Look) => lampLook(l);
const MAN = L_(DAVID), FISHER = L_(FISHERMAN), WOMAN = L_(GALILEAN_WOMAN), WRITER = L_(SCRIBE), PETER = L_(PETER_GOSPEL), BROTHER = L_(ANDREW), ROUGH = L_(ZEALOT),
  TRAVELLER = L_(SAMARITAN), SERVANT = L_(LEVITE), OLD = L_(JOHN_ELDER), PLAIN = L_(ESSENE);
const LOOKS: Record<string, Record<string, Look>> = {
  giveCup: {giver: WOMAN, receiver: TRAVELLER}, giveJar: {giver: SERVANT, receiver: FISHER}, embrace: {son: MAN, father: OLD},
  leadBlind: {guide: BROTHER, blind: PLAIN}, liftUp: {helper: PETER, lame: ROUGH}, support: {helper: TRAVELLER, weak: PLAIN},
  carryTwo: {back: FISHER, front: ROUGH}, pushBlock: {pusher: ROUGH}, pullRope: {puller: FISHER},
  pour: {pourer: SERVANT}, eatDrink: {eater: TRAVELLER}, write: {scribe: WRITER},
  openDoor: {man: BROTHER}, rollStone: {roller: ROUGH}, haulNet: {fisher: FISHER}, row: {rower: PETER},
};
const PER = 3, ROW_H = 590, TOP = 96, K = 0.54;

const Cell: React.FC<{touch: Touch; t: number; row: number}> = ({touch, t, row}) => {
  const y0 = TOP + row * ROW_H, gy = y0 + ROW_H - 70, [vx0, vx1] = touch.view, x = 540 - ((vx0 + vx1) / 2) * K;
  const shot = touch.at(Math.min(touch.dur, t));
  return (
    <g>
      <clipPath id={`tc${row}`}><rect x={0} y={y0} width={1080} height={ROW_H - 6} /></clipPath>
      <rect x={0} y={y0} width={1080} height={ROW_H - 6} fill="#EFE3C8" />
      <g clipPath={`url(#tc${row})`}><TouchScene touch={touch} t={t} x={x} groundY={gy} k={K} looks={LOOKS[touch.id]} /></g>
      <text x={22} y={y0 + 34} fontFamily="Montserrat, sans-serif" fontWeight={800} fontSize={26} fill="#1B1611">{touch.title}{touch.verse ? `  ·  ${touch.verse}` : ''}</text>
      <text x={22} y={y0 + 62} fontFamily="Montserrat, sans-serif" fontWeight={600} fontSize={18} fill="#5A4A36">{touch.note}</text>
      <text x={1058} y={y0 + 34} textAnchor="end" fontFamily="Montserrat, sans-serif" fontWeight={800} fontSize={20} fill={shot.phase === 'contact' || shot.phase === 'load' ? '#9E2B22' : '#7A6A54'}>{shot.phase.toUpperCase()}</text>
    </g>
  );
};

export const TouchTest: React.FC<{page?: number; only?: string}> = ({page = 0, only}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig(), t = frame / fps;
  const list = only ? TOUCHES.filter((x) => x.id === only) : TOUCHES.slice(page * PER, page * PER + PER);
  return (
    <AbsoluteFill style={{background: '#D9CBAA'}}>
      <LampstandStyle>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
          <text x={22} y={56} fontFamily="Montserrat, sans-serif" fontWeight={800} fontSize={32} fill="#1B1611">PEOPLE TOUCHING PEOPLE AND THINGS · page {page + 1} of 6</text>
          <text x={22} y={84} fontFamily="Montserrat, sans-serif" fontWeight={600} fontSize={18} fill="#5A4A36">the thing is placed first, the hand is solved onto it; when the reach runs out the feet move</text>
          {list.map((tc, i) => <Cell key={tc.id} touch={tc} t={t} row={i} />)}
        </svg>
      </LampstandStyle>
    </AbsoluteFill>
  );
};
