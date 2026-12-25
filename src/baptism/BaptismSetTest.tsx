/* QA for "baptism" (comp `BaptismSetTest`, not part of the video): frames 0..3 = the empty river in its four lights, 4 = under
   the water, 5..7 = the cast, named, 8 = the river seen from the people's bank (the far side). */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {LampRig, LampstandStyle} from '../engine/Lampstand';
import {frameExact} from '../engine/camera/CameraStd';
import type {Cam3} from '../engine/camera/Lens';
import {projectPoint} from '../engine/camera/Lens';
import {Lit} from '../engine/light/LightKit';
import {lightPlan} from '../engine/light/LightPlan';
import {CHILD, FARMER, JESUS, JESUS_TUNIC, John, PHARISEE_1, POTTER, Soldier, TaxMan, WOMAN_OLD, WOMAN_YOUNG} from './BaptismCast';
import {LightShaft, Tear, UnderRiver, Wade, RiverHour} from './BaptismWorld';
import {BowedMan, RiverStage} from './BaptismOpen';

export const TEAR: Tear = {open: 1, az: 1, el: 12.5, len: 0.62, wid: 0.36, rot: -14};
const Cap: React.FC<{text: string}> = ({text}) => <div style={{position: 'absolute', left: 0, right: 0, bottom: 40, textAlign: 'center', color: '#fff', fontFamily: 'Montserrat, sans-serif', fontWeight: 800, fontSize: 46, WebkitTextStroke: '10px #17120E', paintOrder: 'stroke fill'}}>{text}</div>;
type Card = {name: string; w?: number; el: (p: {x: number; y: number; scale: number}) => React.ReactNode};
const st = {t: 0.4, blinks: false, shadow: false, autoPose: false, darts: false, weight: false, life: {blink: 0}} as const;
const wade = (id: string, p: {x: number; y: number; scale: number}, up: number, el: React.ReactNode, w = 116) => <Wade id={id} x={p.x} wl={p.y - up * p.scale} w={w * p.scale} s={p.scale} t={0.4}>{el}</Wade>;
const PAGES: Card[][] = [
  [{name: 'JESUS', el: (p) => <LampRig {...p} {...st} look={JESUS} seed={61} holy acting={[[-1, 'solemn', 0.9]]} turn={-0.2} trueHand={{l: {kind: 'relaxed', roll: 30}, r: {kind: 'relaxed', roll: 30}}} />},
    {name: 'JESUS IN THE WATER', el: (p) => wade('c1', p, 220, <LampRig {...p} {...st} look={JESUS_TUNIC} seed={61} holy feetHidden acting={[[-1, 'solemn', 0.9]]} turn={-0.2} trueHand={{l: {kind: 'relaxed', roll: 30}, r: {kind: 'relaxed', roll: 30}}} />)},
    {name: 'JOHN THE BAPTIST', el: (p) => wade('c2', p, 220, <John {...p} {...st} seed={33} holy feetHidden acting={[[-1, 'solemn']]} turn={0.3} trueHand={{l: {kind: 'relaxed', roll: 30}, r: {kind: 'relaxed', roll: 30}}} />)},
    {name: 'THE BOWED MAN', el: (p) => wade('c3', p, 220, <BowedMan x={p.x} y={p.y - 220 * p.scale} s={p.scale * 0.92} t={0.4} flow={0.4} id="c3b" />, 170)}],
  [{name: 'TAX COLLECTOR', el: (p) => <TaxMan {...p} {...st} seed={21} acting={[[-1, 'neutral']]} turn={-0.2} />}, {name: 'SOLDIER', el: (p) => <Soldier {...p} {...st} seed={22} acting={[[-1, 'neutral']]} turn={0.2} />},
    {name: 'OLDER WOMAN', el: (p) => <LampRig {...WOMAN_OLD} {...p} {...st} seed={23} acting={[[-1, 'solemn']]} />}, {name: 'YOUNGER WOMAN', el: (p) => <LampRig {...WOMAN_YOUNG} {...p} {...st} seed={26} acting={[[-1, 'neutral']]} />}],
  [{name: 'CHILD, 8', el: (p) => <LampRig {...CHILD} {...p} {...st} seed={24} acting={[[-1, 'curious', 0.6]]} />}, {name: 'FARMER', el: (p) => <LampRig {...FARMER} {...p} {...st} seed={25} acting={[[-1, 'solemn']]} />},
    {name: 'POTTER', el: (p) => <LampRig {...POTTER} {...p} {...st} seed={27} acting={[[-1, 'solemn']]} />}, {name: 'A PHARISEE', el: (p) => <LampRig {...p} {...st} look={PHARISEE_1} seed={41} acting={[[-1, 'neutral']]} />}]];
const VIEW = {f: 1883, horizon: 700, cx: 540, camH: 1.6, heading: 0};
export const BaptismSetTest: React.FC = () => {
  const f = useCurrentFrame(), t = 0.8;
  if (f >= 5 && f <= 7) {
    const plan = lightPlan({view: VIEW, from: {az: -30, height: 60, kind: 'overcast'}});
    return (
      <AbsoluteFill style={{background: 'linear-gradient(#B9BFBD, #A79F86)'}}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920}><LampstandStyle>
          {PAGES[f - 5].map((c, i) => { const p = {x: i % 2 ? 800 : 275, y: i < 2 ? 880 : 1790, scale: 1.04}; return <g key={i}><ellipse cx={p.x} cy={p.y} rx={150} ry={20} fill="#5A523E" opacity={0.35} /><Lit plan={plan} at={{X: i % 2 ? 0.7 : -0.7, Z: 6}} shadow={false} edge={2}>{c.el(p)}</Lit>
            <text x={p.x} y={p.y + 66} textAnchor="middle" fontFamily="Montserrat, sans-serif" fontWeight={800} fontSize={36} fill="#fff" stroke="#17120E" strokeWidth={9} paintOrder="stroke fill">{c.name}</text></g>; })}
        </LampstandStyle></svg>
      </AbsoluteFill>
    );
  }
  if (f === 4) return <AbsoluteFill><UnderRiver t={t} /><Cap text="UNDER THE WATER" /></AbsoluteFill>;
  if (f === 8) { const cam: Cam3 = {pos: [0.5, 2.4, -6.5], target: [0.2, 1.35, 6], fov: 42}; return <AbsoluteFill><RiverStage t={t} cam={cam} seed="t8" hour="opening" flow={-1} far people={[]} /><Cap text="FROM THE BANK" /></AbsoluteFill>; }
  const hour = (['grey', 'river', 'opening', 'warm'] as RiverHour[])[Math.min(3, f)], cam = frameExact(0, [0.6, 1.0, -3], f === 1 ? 6.2 : 9, f === 1 ? 800 : 1100, 4, f === 1 ? -2 : 2, 42, 540) as Cam3;
  void projectPoint;
  return <AbsoluteFill><RiverStage t={t} cam={cam} seed={`t${f}`} hour={hour} people={[]} tear={hour === 'opening' ? TEAR : undefined} pool={hour === 'opening' ? [0.4, 0.4, 1.7, 1] : undefined}
    over={hour === 'opening' ? <LightShaft cam={cam} tear={TEAR} to={[0.4, 0, 0.4]} k={0.85} /> : undefined} /><Cap text={['GREY MORNING', 'DOWN AT THE WATER', 'THE SKY OPENS', 'LOW SUN ON THE BANK'][f]} /></AbsoluteFill>;
};
