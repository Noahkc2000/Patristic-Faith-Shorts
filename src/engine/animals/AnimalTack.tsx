/* PEOPLE ON AND BESIDE ANIMALS (Ultra T17, 2026-12-19; opt-in): a rider who sits ON the animal's back and moves with it, an
   ox yoke that rests on both necks, a pack, a lead rope. Everything is placed from the animal's own anchors (quadPose), so
   nothing floats and every strap starts and ends ON something. Period rules (research section 7): no stirrups, no nailed
   horseshoes, no horse collar; the yoke sits on the NECK in front of the withers; a donkey carries a cloth, not a saddle. */
import React from 'react';
import {BodyActor} from '../BodyActions';
import type {Look} from '../../characters/Person';
import {QuadFrame, V2, quadPose} from './Quad';
import {ANIMAL_INK, QuadLife, QuadView, quadScreen} from './QuadRig';

const SEATED_HIP = 152;        // the rig's hips sit 152 units above its feet when seated (Transitions.tsx)

/** Where a rider's hips go on this frame of the animal, on screen, with the back's tilt there. */
export function riderOn(f: QuadFrame, view: QuadView, o: {life?: QuadLife; seat?: 'seat' | 'seatBack'} = {}) {
  const P = quadPose(f, {neckDown: o.life?.neckDown, sink: o.life?.sink, fold: o.life?.fold});
  const a = (o.seat === 'seatBack' && P.anchors.seatBack) || P.anchors.seat, p = quadScreen(f, view, a, 0);
  return {x: p[0], y: p[1], rot: P.anchors.seatRot * f.facing, standY: view.groundY - f.spec.anchors.seat[1] * f.U * view.k};
}

/** A rider. The hips sit on the seat anchor and follow the back; the upper body follows a few frames late and moves less
 *  (so the head stays calm); it leans against any tilt (`lean`, degrees, + = back: a rising camel). Holy riders sit upright. */
export const QuadRider: React.FC<{at: (t: number) => QuadFrame; t: number; view: QuadView; look: Look; life?: QuadLife; lifeAt?: (t: number) => QuadLife;
  seed?: number; holy?: boolean; lean?: number; seat?: 'seat' | 'seatBack'; lagFrames?: number}> = ({at, t, view, look, life, lifeAt, seed = 2, holy, lean = 0, seat, lagFrames = 3}) => {
  const f = at(t), tl = t - lagFrames / 30, fl = at(tl), U = f.U;
  const now = riderOn(f, view, {life: lifeAt ? lifeAt(t) : life, seat}), late = riderOn(fl, view, {life: lifeAt ? lifeAt(tl) : life, seat});
  const seatH = ((seat === 'seatBack' && f.spec.anchors.seatBack) || f.spec.anchors.seat)[1] * U, amount = seatH - SEATED_HIP;
  const stand = view.groundY - seatH * view.k;
  // hips: all of the back's rise and fall; the rock side to side once a stride shows as a small turn about the seat
  const dy = now.y - stand, rock = f.moving ? Math.sin(2 * Math.PI * (f.phase - f.g.phase.LH)) * (holy ? 0.8 : 1.6) * f.k : 0;
  const tilt = (now.rot * 0.5 + late.rot * 0.2) * (holy ? 0.5 : 1) - lean * f.facing;
  return (
    <g transform={`translate(0 ${dy.toFixed(1)}) rotate(${(rock + tilt).toFixed(2)} ${now.x.toFixed(1)} ${stand.toFixed(1)})`}>
      <BodyActor look={look} x={now.x} y={view.groundY} scale={view.k} t={t} seed={seed} plan={[{at: -20, do: 'mount', amount}]} seat={false} shadow={false} inPlace
        turn={0.7} turnMode="threeQuarter" view="side" roundShoulders armSolve="natural" flip={f.facing < 0} holy={holy} acting={[[-1, holy ? 'peaceful' : 'neutral']]} />
      <RiderLeg x={now.x} y={stand} k={view.k} dir={f.facing} look={look} swing={f.moving ? Math.sin(2 * Math.PI * (f.phase - f.g.phase.LF)) * 3 : 0} />
    </g>
  );
};

/** The rider's near leg under a long robe: the thigh runs forward along the animal's back, the shin hangs down its side,
 *  the foot hangs loose with the toes a little down (there are no stirrups). Drawn over the seated lap. */
const RiderLeg: React.FC<{x: number; y: number; k: number; dir: number; look: Look; swing: number}> = ({x, y, k, dir, look, swing}) => {
  const P = (px: number, py: number) => `${(x + dir * px * k).toFixed(1)} ${(y + py * k).toFixed(1)}`, sw = swing;
  const cloth = `M${P(-74, -46)}L${P(52, -54)}Q${P(118, -44)} ${P(134, 2)}Q${P(140, 40)} ${P(124 + sw, 168)}Q${P(84 + sw, 186)} ${P(40 + sw, 176)}Q${P(40, 90)} ${P(22, 52)}Q${P(-30, 44)} ${P(-80, 14)}Z`;
  return (
    <g>
      <path d={`M${P(84 + sw, 170)}L${P(90 + sw, 214)}`} stroke={ANIMAL_INK} strokeWidth={30 * k} strokeLinecap="round" /><path d={`M${P(84 + sw, 170)}L${P(90 + sw, 214)}`} stroke={look.skin} strokeWidth={19 * k} strokeLinecap="round" />
      <ellipse cx={x + dir * (104 + sw) * k} cy={y + 226 * k} rx={34 * k} ry={14 * k} transform={`rotate(${(dir * 14).toFixed(1)} ${(x + dir * (104 + sw) * k).toFixed(1)} ${(y + 226 * k).toFixed(1)})`} fill={look.skin} stroke={ANIMAL_INK} strokeWidth={6 * k} />
      <path d={`M${P(92 + sw, 214)}L${P(118 + sw, 236)}`} stroke="#5A3E24" strokeWidth={5 * k} strokeLinecap="round" />
      <path d={cloth} fill={look.robe} stroke={ANIMAL_INK} strokeWidth={7 * k} strokeLinejoin="round" />
      <path d={`M${P(22, 52)}Q${P(-30, 44)} ${P(-80, 14)}L${P(-66, -4)}Q${P(-10, 24)} ${P(40, 30)}Z`} fill={look.robeShade} opacity={0.75} />
      <path d={`M${P(112, 8)}Q${P(104, 90)} ${P(96 + sw, 168)}M${P(72, 30)}Q${P(70, 100)} ${P(64 + sw, 172)}`} stroke={look.robeShade} strokeWidth={5 * k} fill="none" strokeLinecap="round" />
    </g>
  );
};

/** The yoke of a pair of oxen: a beam across both NECKS just in front of the withers, a bow under each neck, and the pole
 *  running back between them to the plough or cart. `a` and `b` are the two neck-yoke anchors on screen (near ox, far ox). */
export const OxYoke: React.FC<{a: V2; b: V2; k: number; poleTo?: V2; /** 'back' = the pole and the far bow (draw BEFORE the near ox); 'front' = the beam and the near bow (draw AFTER it) */ part?: 'back' | 'front'}> = ({a, b, k, poleTo, part}) => {
  const mid: V2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], w = 26 * k;
  // two pegs go down either side of each neck and a cord ties them under the throat (the neck yoke of the ancient Near East)
  const bow = (p: V2, key: string) => <g key={key}>
    <path d={`M${(p[0] - 30 * k).toFixed(1)} ${(p[1] + 96 * k).toFixed(1)}q${(30 * k).toFixed(1)} ${(34 * k).toFixed(1)} ${(60 * k).toFixed(1)} 0`} fill="none" stroke="#3A2A1C" strokeWidth={6 * k} strokeLinecap="round" />
    {[-30, 30].map((dx) => <g key={dx}><path d={`M${(p[0] + dx * k).toFixed(1)} ${(p[1] - 8 * k).toFixed(1)}v${(108 * k).toFixed(1)}`} stroke={ANIMAL_INK} strokeWidth={19 * k} strokeLinecap="round" /><path d={`M${(p[0] + dx * k).toFixed(1)} ${(p[1] - 8 * k).toFixed(1)}v${(108 * k).toFixed(1)}`} stroke="#5A3E24" strokeWidth={11 * k} strokeLinecap="round" /></g>)}
  </g>;
  return (
    <g>
      {part !== 'front' && poleTo && <path d={`M${mid[0].toFixed(1)} ${(mid[1] + 8 * k).toFixed(1)}L${poleTo[0].toFixed(1)} ${poleTo[1].toFixed(1)}`} stroke={ANIMAL_INK} strokeWidth={30 * k} strokeLinecap="round" />}
      {part !== 'front' && poleTo && <path d={`M${mid[0].toFixed(1)} ${(mid[1] + 8 * k).toFixed(1)}L${poleTo[0].toFixed(1)} ${poleTo[1].toFixed(1)}`} stroke="#8A6A44" strokeWidth={20 * k} strokeLinecap="round" />}
      {part !== 'front' && bow(b, 'bb')}{part !== 'back' && bow(a, 'ba')}
      {part !== 'back' && <path d={`M${(b[0] - 46 * k).toFixed(1)} ${b[1].toFixed(1)}L${(a[0] + 46 * k).toFixed(1)} ${a[1].toFixed(1)}`} stroke={ANIMAL_INK} strokeWidth={w + 8 * k} strokeLinecap="round" />}
      {part !== 'back' && <path d={`M${(b[0] - 46 * k).toFixed(1)} ${b[1].toFixed(1)}L${(a[0] + 46 * k).toFixed(1)} ${a[1].toFixed(1)}`} stroke="#7A5A38" strokeWidth={w} strokeLinecap="round" />}
    </g>
  );
};
/** the view of a second animal standing `z` rig units further from the camera than the first (a yoke-mate, a far sheep) */
export const depthView = (v: QuadView, z: number): QuadView => { const th = ((v.yaw ?? 0) * Math.PI) / 180; return {...v, x: v.x + z * Math.sin(th) * v.k, groundY: v.groundY - z * Math.cos(th) * 0.085 * v.k}; };
