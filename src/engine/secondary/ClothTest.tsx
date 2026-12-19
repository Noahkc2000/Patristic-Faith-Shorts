/* ClothTest (Ultra T12, 2026-12-19) — QA sheet for cloth, hair and beards that behave (LampRig `cloth`).
   page 0  WALK, THEN STOP: today (top) against cloth on (bottom), the same three people on the same path
   page 1  A TURN and A KNEEL
   page 2  ONE GUST, FOUR FABRICS (+ a mantle, long hair, a soaked robe, wide sleeves)
   page 3  CLOSE: one striped robe, large, to check that stripes, folds and the hem band stay in one piece
   Everything is a pure function of the frame. */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {LampstandStyle, LampRig, lampLook} from '../Lampstand';
import type {Look} from '../../characters/Person';
import {CHRIST, MONK} from '../../characters/cast';
import {GALILEAN_WOMAN, SAMARITAN, JOHN_ELDER, PHARISEE, PHARISEE_PRAYING, FISHERMAN, LEVITE} from '../../lore/loreCast';
import {personWalk, rigGait} from '../motion/Gait';
import {turnAt} from '../motion/Turn';
import {makeWind, gustOnly, WIND_PRESETS} from './WindField';
import type {GarmentFabric} from './Garments';

const INK = '#1B1611', W = 1080, H = 1920;
const L_ = (l: Look) => lampLook(l);
const MAN = L_(SAMARITAN), WOMAN = L_(GALILEAN_WOMAN), JESUS = L_(CHRIST), ELDER = L_(JOHN_ELDER), STRIPED = L_(PHARISEE), PRAYING = L_(PHARISEE_PRAYING),
  FISHER = L_(FISHERMAN), MONK_L = L_(MONK), LEV = L_(LEVITE);

const Label: React.FC<{x: number; y: number; s?: number; children?: React.ReactNode; a?: 'start' | 'middle'; col?: string}> = ({x, y, s = 30, children, a = 'middle', col = INK}) => (
  <text x={x} y={y} fontSize={s} fontFamily="Montserrat, Arial, sans-serif" fontWeight={800} fill={col} textAnchor={a}>{children}</text>
);
const Ground: React.FC<{y: number}> = ({y}) => <g><rect x={0} y={y} width={W} height={26} fill="#CDBB96" /><line x1={0} y1={y} x2={W} y2={y} stroke="#8E7B58" strokeWidth={3} /></g>;

/* a walk that starts and stops: distance for a speed that ramps up at `a` (over d1) and down at `b` (over d2) */
const ramp = (t: number, s: number, d: number) => { const u = (t - s) / d; return u <= 0 ? 0 : u >= 1 ? d / 2 + (t - s - d) : d * (u * u * u - (u * u * u * u) / 2); };
const rampK = (t: number, s: number, d: number) => { const u = Math.max(0, Math.min(1, (t - s) / d)); return u * u * (3 - 2 * u); };
const WK = personWalk(rigGait('normal'));
const walker = (x0: number, y: number, sc: number, a = 0.5, b = 3.0) => {
  const v = WK.walkSpeed * sc;
  const path = (t: number): [number, number] => [x0 + v * (ramp(t, a, 0.4) - ramp(t, b, 0.45)), y];
  const k = (t: number) => rampK(t, a, 0.4) - rampK(t, b, 0.45);
  return {path, k};
};
const Walk: React.FC<{look: Look; t: number; x0: number; y: number; sc?: number; seed: number; cloth?: React.ComponentProps<typeof LampRig>['cloth']; holy?: boolean}> = ({look, t, x0, y, sc = 0.56, seed, cloth, holy}) => {
  const w = React.useMemo(() => walker(x0, y, sc), [x0, y, sc]);
  const k = w.k(t), [x] = w.path(t);
  return <LampRig look={look} t={t} seed={seed} x={x} y={y} scale={sc} pose="idle" holy={holy} motion={w.path} cloth={cloth}
    walking={k > 0.02} walkSpeed={WK.walkSpeed} life={{stepsPerSec: WK.stepsPerSec, stride: {...WK.stride, k}}} rim={false} darts={false} />;
};

const TURN = [{at: 0.8, to: 80, whole: true}, {at: 2.6, to: 0, whole: true}];
const Turner: React.FC<{look: Look; t: number; x: number; y: number; seed: number; cloth?: boolean; holy?: boolean}> = ({look, t, x, y, seed, cloth, holy}) => {
  const tr = turnAt(TURN, t, {holy});
  return <LampRig look={look} t={t} seed={seed} x={x} y={y} scale={0.56} pose="idle" holy={holy} yaw={tr.yaw} bodyYaw={tr.bodyYaw} rim={false} darts={false} weight={false}
    cloth={cloth ? {track: (tt: number) => ({yaw: turnAt(TURN, tt, {holy}).bodyYaw})} : undefined} />;
};

const GUST = gustOnly(makeWind({...WIND_PRESETS.squall, dir: 0, seed: 7, turbulence: 0.3}), 1.0, 2.5);
const BREEZE = makeWind({...WIND_PRESETS.breeze, dir: 0, seed: 3});

export const ClothTest: React.FC<{page?: number}> = ({page = 0}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig(), t = frame / fps;
  const titles = ['WALK, THEN STOP', 'A TURN  ·  A KNEEL', 'ONE GUST, FOUR FABRICS', 'CLOSE: STRIPES AND FOLDS STAY IN ONE PIECE'];
  return (
    <AbsoluteFill style={{background: '#EFE3C8'}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <Label x={W / 2} y={70} s={44}>{titles[page] ?? ''}</Label>
        <Label x={W / 2} y={112} s={24} col="#6B5A3C">{`t = ${t.toFixed(2)} s`}</Label>
        <LampstandStyle>
          {page === 0 && (<>
            <Label x={40} y={190} a="start" col="#9E2B22">TODAY (cloth off)</Label>
            <Ground y={880} />
            <Walk look={MAN} t={t} x0={300} y={880} seed={11} />
            <Walk look={WOMAN} t={t} x0={20} y={880} seed={12} />
            <Walk look={JESUS} t={t} x0={-260} y={880} seed={13} holy />
            <Label x={40} y={1050} a="start" col="#1F3A93">CLOTH ON — robe, beard, veil and hair arrive late, then settle</Label>
            <Ground y={1740} />
            <Walk look={MAN} t={t} x0={300} y={1740} seed={11} cloth />
            <Walk look={WOMAN} t={t} x0={20} y={1740} seed={12} cloth="linen" />
            <Walk look={JESUS} t={t} x0={-260} y={1740} seed={13} holy cloth />
            <Label x={W / 2} y={1830} s={24} col="#6B5A3C">they start at 0.5 s and stop at 3.0 s</Label>
          </>)}
          {page === 1 && (<>
            <Label x={40} y={190} a="start" col="#1F3A93">A TURN to the side at 0.8 s, and back at 2.6 s</Label>
            <Ground y={880} />
            <Turner look={ELDER} t={t} x={200} y={880} seed={21} cloth />
            <Turner look={WOMAN} t={t} x={540} y={880} seed={22} cloth />
            <Turner look={JESUS} t={t} x={880} y={880} seed={23} cloth holy />
            <Label x={40} y={1050} a="start" col="#1F3A93">A KNEEL at 1.0 s</Label>
            <Ground y={1740} />
            <LampRig look={PRAYING} t={t} seed={24} x={200} y={1740} scale={0.56} pose="kneel" actionAt={1.0} cloth rim={false} darts={false} />
            <LampRig look={MONK_L} t={t} seed={25} x={540} y={1740} scale={0.56} pose="kneel" actionAt={1.0} cloth rim={false} darts={false} />
            <LampRig look={ELDER} t={t} seed={26} x={880} y={1740} scale={0.56} pose="kneel" actionAt={1.0} cloth rim={false} darts={false} />
          </>)}
          {page === 2 && (<>
            <Label x={40} y={190} a="start" col="#1F3A93">one gust from the left, 1.0 s to 2.5 s</Label>
            <Ground y={880} />
            {(['linen', 'wool', 'heavyWool', 'sackcloth'] as GarmentFabric[]).map((f, i) => (
              <g key={f}>
                <LampRig look={i % 2 ? LEV : MAN} t={t} seed={31 + i} x={150 + i * 260} y={880} scale={0.5} pose="idle" wind={GUST} cloth={f} rim={false} darts={false} weight={false} />
                <Label x={150 + i * 260} y={940} s={26}>{['linen', 'wool', 'heavy wool', 'sackcloth'][i]}</Label>
              </g>
            ))}
            <Ground y={1740} />
            <LampRig look={WOMAN} t={t} seed={35} x={150} y={1740} scale={0.5} pose="idle" wind={GUST} cloth="linen" rim={false} darts={false} weight={false} />
            <Label x={150} y={1800} s={26}>mantle</Label>
            <LampRig look={JESUS} t={t} seed={36} x={410} y={1740} scale={0.5} pose="idle" wind={GUST} cloth holy rim={false} darts={false} weight={false} />
            <Label x={410} y={1800} s={26}>calm (holy)</Label>
            <LampRig look={MAN} t={t} seed={37} x={670} y={1740} scale={0.5} pose="idle" wind={GUST} cloth={{wet: 1}} rim={false} darts={false} weight={false} />
            <Label x={670} y={1800} s={26}>soaked</Label>
            <LampRig look={MONK_L} t={t} seed={38} x={930} y={1740} scale={0.5} pose="orans" wind={GUST} cloth rim={false} darts={false} weight={false} />
            <Label x={930} y={1800} s={26}>wide sleeves</Label>
          </>)}
          {page === 3 && (<>
            <Ground y={1700} />
            <Walk look={STRIPED} t={t} x0={-240} y={1700} sc={1.1} seed={41} cloth />
            <LampRig look={FISHER} t={t} seed={42} x={930} y={1700} scale={0.6} pose="idle" wind={BREEZE} cloth rim={false} darts={false} weight={false} />
            <Label x={900} y={1770} s={24}>short tunic, breeze</Label>
          </>)}
        </LampstandStyle>
      </svg>
    </AbsoluteFill>
  );
};
