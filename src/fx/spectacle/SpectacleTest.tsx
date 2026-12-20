/* SpectacleTest (Ultra T26): three spectacle recipes proven in REAL shots (hero sets, the cast, the camera standard).
   page 0  LIGHT REVEAL     the open tomb before dawn: light comes out of the low door (Mark 16:2-4)
   page 1  TRANSFORMATION   the same garden, night becomes morning; the light comes down the rock face
   page 2  SCALE REVEAL     one man in the Temple court, then the whole mountain of the house
   Each page is 5 s. `plain: true` shows the same shot without the spectacle (to compare).
   Stills: npx remotion still SpectacleTest out.png --props='{"page":0}' --frame=80 --gl=angle */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {castPerson, castRig} from '../../characters/Casting';
import {LampRig, LampstandStyle} from '../../engine/Lampstand';
import type {Char3} from '../../engine/Stylized3DEnvironment';
import {projectPoint, type Cam3 as LensCam, type V3} from '../../engine/camera/Lens';
type Cam3 = LensCam & {far?: number};
import {HeroSetShot, angleCam, angleOf} from '../../engine/sets/HeroSet';
import {heroSet} from '../../engine/sets';
import {DOOR_Z, TOMBS} from '../../moment/MomentSets';
import {Label} from '../../engine/words/WordsKit';
import {LightReveal, Transformation} from './Spectacle';
import {SpectaclePlan, checkSpectacle, scaleRatio, scaleRevealCam, spectacleAt, spectacleTimes} from './SpectaclePlan';

const WOMAN = castPerson({era: 'herodianJudea', sex: 'f', age: 31, seed: 61}), MAN = castPerson({era: 'herodianJudea', sex: 'm', age: 38, seed: 62});
export const SPECTACLE_TEST_PLANS: SpectaclePlan[] = [
  {kind: 'lightReveal', at: 2.7, holy: true, why: 'very early, while it was still dark, the stone was rolled away and the tomb stood open (Mark 16:2-4, John 20:1)'},
  {kind: 'transformation', at: 2.9, holy: true, why: 'the night of the burial becomes the morning of the first day (Mark 16:2: when the sun had risen)'},
  {kind: 'scaleReveal', at: 3.3, turn: 2.4, why: 'one man stands in the court of the Temple, and the whole mountain of the house is seen round him'},
];
const person = (id: string, who: typeof WOMAN, pos: V3, t: number, o: {flip?: boolean; turn?: number; lookX?: number; holy?: boolean; acting?: [number, string][]; seed?: number} = {}): Char3 =>
  ({id, pos, render: (p) => <LampstandStyle><LampRig {...castRig(who)} {...p} t={t} seed={o.seed ?? 7} flip={o.flip} turn={o.turn} lookX={o.lookX} holy={o.holy} acting={o.acting as never} pose="idle" shadow={false} /></LampstandStyle>});
const Tag: React.FC<{text: string}> = ({text}) => <div style={{position: 'absolute', left: 48, top: 1560, fontFamily: 'Montserrat, sans-serif', fontWeight: 700, fontSize: 28, color: '#FFFFFF', opacity: 0.85, textShadow: '0 2px 0 #1B1611'}}>{text}</div>;

export const SpectacleTest: React.FC<{page?: number; plain?: boolean}> = ({page = 0, plain = false}) => {
  const t = useCurrentFrame() / 30, plan = SPECTACLE_TEST_PLANS[Math.max(0, Math.min(2, page))], T = spectacleTimes(plan), s = spectacleAt(T, t);
  const tomb = heroSet('gardenTomb'), temple = heroSet('templeCourts');
  if (page === 0) {
    // the set's own gentle move, plus a slow push toward the doorway that keeps going through the hold (a held result is never a frozen frame)
    const a = angleOf(tomb, 'door'), c0 = angleCam(a, t), push = 0.12 * (1 - Math.exp(-t / 3.2)), cam: Cam3 = {...c0, pos: [c0.pos[0] + (c0.target[0] - c0.pos[0]) * push, c0.pos[1] + (c0.target[1] - c0.pos[1]) * push, c0.pos[2] + (c0.target[2] - c0.pos[2]) * push]}, fy = a.cam.target[1] - 0.85, src = projectPoint(cam, [TOMBS[0].x, fy + 0.62, DOOR_Z]), who = person('w', WOMAN, a.subject, t, {turn: -0.5, lookX: -0.75, holy: true, acting: [[-1, 'concern'], [T.peak - 0.2, 'awe']]});
    // John 20:1: still dark, and the stone already taken away. The set's own glow inside the door rises with the light.
    const shot = (k: number) => <HeroSetShot def={tomb} angle="door" hour="night" t={t} camera={cam} characters={[who]} opts={{stone: 'open', glow: plain ? 0 : 0.9 * k}} />;
    return <AbsoluteFill>{plain ? shot(0) : <LightReveal t={t} times={T} source={[src.x, src.y]} size={[128, 162]} angle={72} spread={84}>{shot}</LightReveal>}<Tag text={plain ? '0 · the same shot with no spectacle' : '0 · LIGHT REVEAL (reverent): quiet beat, the light arrives, held'} /></AbsoluteFill>;
  }
  if (page === 1) {
    const a = angleOf(tomb, 'garden'), c0 = angleCam(a, t), rise = 0.35 * (1 - Math.exp(-t / 3.5)), cam: Cam3 = {...c0, pos: [c0.pos[0], c0.pos[1] + rise, c0.pos[2] - rise * 0.8]}, who = (tt: number) => [person('w', WOMAN, a.subject, tt, {flip: true, turn: 0.3, holy: true})];
    const night = <HeroSetShot def={tomb} angle="garden" hour="night" t={t} camera={cam} characters={who(t)} />, dawn = <HeroSetShot def={tomb} angle="garden" hour="dawn" t={t} camera={cam} characters={who(t)} />;
    return <AbsoluteFill>{plain ? night : <Transformation t={t} times={T} a={night} b={dawn} dir="down" soft={230} />}<Tag text={plain ? '1 · the same shot with no spectacle' : '1 · TRANSFORMATION: night becomes morning; the light comes down the rock'} /></AbsoluteFill>;
  }
  const a = angleOf(temple, 'pinnacle'), feet = a.subject, keep: V3 = [feet[0], feet[1] + 1.4, feet[2]];
  const wide: Cam3 = {...a.cam, far: a.far}, dx = wide.pos[0] - keep[0], dz = wide.pos[2] - keep[2], dl = Math.hypot(dx, dz);
  const detail: Cam3 = {pos: [keep[0] + (dx / dl) * 4.6, keep[1] + 0.5, keep[2] + (dz / dl) * 4.6], target: [keep[0], keep[1] + 0.1, keep[2]], fov: 34, far: a.far};
  const cam = plain ? wide : scaleRevealCam(t, {t0: T.turn0, t1: T.peak, detail, wide, keep, drift: 0.03});
  const man = person('m', MAN, feet, t, {turn: 0.2, seed: 9}), o = a.origin ?? [0, 0, 0], sp = projectPoint({...cam, pos: [cam.pos[0] - o[0], cam.pos[1], cam.pos[2] - o[2]], target: [cam.target[0] - o[0], cam.target[1], cam.target[2] - o[2]]}, [keep[0] - o[0], keep[1] + 0.9, keep[2] - o[2]]);
  return (
    <AbsoluteFill>
      <HeroSetShot def={temple} angle="pinnacle" hour="golden" t={t} camera={cam} characters={[man]} />
      {!plain && s.k > 0.985 && <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}><path d={`M ${sp.x} ${sp.y - 16} v -70`} stroke="#1B1611" strokeWidth={9} strokeLinecap="round" /><path d={`M ${sp.x} ${sp.y - 16} v -70`} stroke="#FFD93B" strokeWidth={4} strokeLinecap="round" /></svg>}
      {!plain && <Label text="ONE MAN" at={T.peak + 0.05} x={Math.min(780, Math.max(200, sp.x))} y={sp.y - 122} color="#FFD93B" />}
      <Tag text={plain ? '2 · the wide view alone' : `2 · SCALE REVEAL: the wide view shows ${Math.round(scaleRatio(detail, wide, keep))} times more than the close one`} />
    </AbsoluteFill>
  );
};
export const SPECTACLE_TEST_ISSUES = SPECTACLE_TEST_PLANS.map((p) => checkSpectacle([p], {dur: 5.2}));
