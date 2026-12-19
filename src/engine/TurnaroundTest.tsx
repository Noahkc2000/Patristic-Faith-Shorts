/* QA sheet for the TRUE TURNAROUND (`yaw` on Person; Ultra T05, 2026-12-18).
   page 0 = five people at 0°, 30°, 60°, 90°, 135°, 180°: each row must read as ONE person.
   page 1 = heads close up at the in-between angles, to see that nothing jumps where one drawing hands over to the next.
   page 2 = motion: a slow half turn and back, a quick look over the shoulder, and a profile speaker (lip sync).
   page 3 = ACTED turns (motion/Turn.ts): eyes first, then the head, then the body; a look, a whole turn, a holy figure.
   Stills:  GL=angle node tools/stills_multi.mjs out/ultra/t05 1 'TurnaroundTest:30:{"page":0}' 'TurnaroundTest:31:{"page":1}' */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import type {Look, Pose} from '../characters/Person';
import {CHRIST} from '../characters/cast';
import {PETER_GOSPEL, GALILEAN_WOMAN, PILATE, ZEALOT} from '../lore/loreCast';
import {LampstandStyle, LampRig, lampLook} from './Lampstand';
import {turnAt} from './motion/Turn';

const INK = '#1B1611';
const ROWS: {name: string; look: Look; holy?: boolean}[] = [
  {name: 'Christ', look: CHRIST, holy: true},
  {name: 'bearded man', look: PETER_GOSPEL},
  {name: 'clean-shaven man', look: PILATE},
  {name: 'woman, mantle', look: GALILEAN_WOMAN},
  {name: 'man, headcloth', look: ZEALOT},
];
const ANGLES = [0, 30, 60, 90, 135, 180];
const FONT = 'Montserrat, sans-serif';

const Sheet: React.FC = () => {
  const t = useCurrentFrame() / 30 + 2;
  return (
    <AbsoluteFill style={{backgroundColor: '#EDE3CC'}}>
      <svg width={1080} height={1920}>
        <text x={540} y={50} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} fill={INK}>TURNAROUND · one angle turns head and body</text>
        {ANGLES.map((a, c) => <text key={a} x={120 + c * 172} y={96} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={22} fill={INK}>{a}°</text>)}
        <LampstandStyle>
          {ROWS.map((r, i) => ANGLES.map((a, c) => (
            <LampRig key={`${i}-${a}`} x={120 + c * 172} y={440 + i * 362} scale={0.42} t={t} seed={i * 3 + 2} look={lampLook(r.look)} holy={r.holy} yaw={a} weight={false} rim={false} />
          )))}
        </LampstandStyle>
        {ROWS.map((r, i) => <text key={r.name} x={1066} y={150 + i * 362} textAnchor="end" transform={`rotate(-90 1066 ${150 + i * 362})`} fontFamily={FONT} fontWeight={700} fontSize={18} fill={INK}>{r.name}</text>)}
      </svg>
    </AbsoluteFill>
  );
};

const HEAD_ANGLES = [0, 40, 48, 60, 75, 90, 105, 120, 135, 150, 165, 180];
const Heads: React.FC = () => {
  const t = useCurrentFrame() / 30 + 2;
  const rows = [ROWS[0], ROWS[1], ROWS[2], ROWS[3], ROWS[4]];
  return (
    <AbsoluteFill style={{backgroundColor: '#EDE3CC'}}>
      <svg width={1080} height={1920}>
        <text x={540} y={46} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={28} fill={INK}>TURNAROUND · heads at the in-between angles</text>
        <LampstandStyle close>
          {rows.map((r, i) => HEAD_ANGLES.map((a, c) => {
            const col = c % 6, half = Math.floor(c / 6);
            const cx = 96 + col * 178, fy = 330 + i * 372 + half * 182;
            return (
              <g key={`${i}-${a}`}>
                <clipPath id={`hc${i}-${c}`}><rect x={cx - 88} y={fy - 262} width={176} height={176} /></clipPath>
                <g clipPath={`url(#hc${i}-${c})`}>
                  <LampRig x={cx} y={fy} scale={0.4} t={t} seed={i * 3 + 2} look={lampLook(r.look)} holy={r.holy} yaw={a} weight={false} rim={false} />
                </g>
                <text x={cx - 80} y={fy - 246} fontFamily={FONT} fontWeight={700} fontSize={14} fill={INK}>{a}°</text>
              </g>
            );
          }))}
        </LampstandStyle>
      </svg>
    </AbsoluteFill>
  );
};

const ease = (u: number) => { const x = Math.max(0, Math.min(1, u)); return x * x * (3 - 2 * x); };
const Motion: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  // slow half turn: 0 → 180 over 4 s, hold, back over 2 s
  const slow = t < 4 ? 180 * (t / 4) : t < 4.6 ? 180 : 180 * (1 - ease((t - 4.6) / 2));
  // a quick look over the shoulder: 0 → 75° in 0.4 s, hold, back
  const quick = 75 * (ease((t - 1) / 0.4) - ease((t - 3) / 0.5)) - 75 * (ease((t - 4.2) / 0.4) - ease((t - 6) / 0.5));
  const talkPose: Pose = 'explain';
  return (
    <AbsoluteFill style={{backgroundColor: '#EDE3CC'}}>
      <svg width={1080} height={1920}>
        <text x={540} y={60} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} fill={INK}>TURNAROUND · motion</text>
        <LampstandStyle>
          <LampRig x={200} y={880} scale={0.8} t={t + 2} seed={4} look={lampLook(PETER_GOSPEL)} yaw={slow} weight={false} rim={false} />
          <LampRig x={540} y={880} scale={0.8} t={t + 2} seed={7} look={lampLook(CHRIST)} holy yaw={slow} weight={false} rim={false} />
          <LampRig x={880} y={880} scale={0.8} t={t + 2} seed={9} look={lampLook(GALILEAN_WOMAN)} yaw={slow} weight={false} rim={false} />
          <LampRig x={200} y={1760} scale={0.8} t={t + 2} seed={11} look={lampLook(PILATE)} yaw={quick} weight={false} rim={false} />
          <LampRig x={540} y={1760} scale={0.8} t={t + 2} seed={12} look={lampLook(PETER_GOSPEL)} yaw={90} talking pose={talkPose} weight={false} rim={false} />
          <LampRig x={880} y={1760} scale={0.8} t={t + 2} seed={13} look={lampLook(ZEALOT)} yaw={-90} talking weight={false} rim={false} />
        </LampstandStyle>
        <text x={540} y={940} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={22} fill={INK}>slow half turn (0° → 180° in 4 s) and back · now {Math.round(slow)}°</text>
        <text x={200} y={1820} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={20} fill={INK}>quick look, both ways</text>
        <text x={710} y={1820} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={20} fill={INK}>two people talking in profile</text>
      </svg>
    </AbsoluteFill>
  );
};

/* page 3: the same turns ACTED with motion/Turn.ts, the way a scene would use them */
const Acted: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const look = turnAt([{at: 0.6, to: 72, pace: 'quick'}, {at: 2.6, to: 0}, {at: 4.2, to: -60}, {at: 6.2, to: 0}], t);
  const whole = turnAt([{at: 0.8, to: 180, whole: true}, {at: 4.4, to: 0, whole: true}], t);
  const over = turnAt([{at: 0.5, to: 150, whole: true}, {at: 3.0, to: 95}, {at: 5.4, to: 150}], t);          // walks off, looks back
  const holy = turnAt([{at: 0.8, to: 55}, {at: 3.6, to: -35}, {at: 6, to: 0}], t, {holy: true});
  const R = (x: number, y: number, seed: number, lk: Look, tr: ReturnType<typeof turnAt>, isHoly = false) => (
    <LampRig x={x} y={y} scale={0.8} t={t + 2} seed={seed} look={lampLook(lk)} holy={isHoly} yaw={tr.yaw} bodyYaw={tr.bodyYaw} lookX={tr.lookX} eyesClosed={tr.blink} weight={false} rim={false} />
  );
  return (
    <AbsoluteFill style={{backgroundColor: '#EDE3CC'}}>
      <svg width={1080} height={1920}>
        <text x={540} y={60} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} fill={INK}>TURNAROUND · acted turns (eyes, head, then body)</text>
        <LampstandStyle>
          {R(280, 880, 4, PILATE, look)}
          {R(800, 880, 7, PETER_GOSPEL, whole)}
          {R(280, 1760, 9, GALILEAN_WOMAN, over)}
          {R(800, 1760, 11, CHRIST, holy, true)}
        </LampstandStyle>
        <text x={280} y={940} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={20} fill={INK}>a quick look each way (body turns half as far)</text>
        <text x={800} y={940} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={20} fill={INK}>turns his back, then comes round again</text>
        <text x={280} y={1820} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={20} fill={INK}>turned away, looks back over her shoulder</text>
        <text x={800} y={1820} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={20} fill={INK}>holy figure: unhurried, no blink snap</text>
      </svg>
    </AbsoluteFill>
  );
};

export const TurnaroundTest: React.FC<{page?: number}> = ({page = 0}) => (page === 3 ? <Acted /> : page === 2 ? <Motion /> : page === 1 ? <Heads /> : <Sheet />);
