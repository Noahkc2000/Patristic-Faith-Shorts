/* QA: the places of the nicholas video, one view a frame (comp `NicholasSetTest`, frames 0..5). Not part of the video. */
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {LampRig} from '../engine/Lampstand';
import {frameExact} from '../engine/camera/CameraStd';
import type {Cam3} from '../engine/camera/Lens';
import {V3} from '../engine/Stylized3DEnvironment';
import {FATHER, NICHOLAS, NICHOLAS_HOODED, YOUNGEST, bride, ELDEST} from './NicholasCast';
import {LOW_H, Lane, NROOM, NickChest, NickRoom, PoorRoom, PoorTable, ROOM} from './NicholasWorld';
import {LYCIA_DAWN, LYCIA_MORNING, LYCIA_NIGHT, NICK_ROOM, NStage, P3, ROOM_LAMP, ROOM_MOON} from './NicholasArt';

type PP = {x: number; y: number; scale: number};
const rig = (id: string, pos: V3, look: typeof FATHER, extra: object = {}): P3 => ({id, pos, draw: (p: PP) => <LampRig {...p} look={look} t={0} seed={id.length} shadow={false} autoPose={false} life={{blink: 0}} {...extra} />});
export const NicholasSetTest: React.FC = () => {
  const f = useCurrentFrame(), t = 1;
  if (f === 0) {   // the lane, wide, night: both houses
    const cam: Cam3 = {pos: [-3.6, 3.0, 13.5], target: [-3.4, 1.9, 0], fov: 34};
    return <NStage t={t} cam={cam} seed="q0" preset={LYCIA_NIGHT} light="moon" people={[rig('nick', [-2.6, 0, 2.6], NICHOLAS_HOODED, {back: true})]} set={<Lane t={t} hour="night" />} />;
  }
  if (f === 1) {   // the low door, morning
    const cam = frameExact(0, [LOW_H.door.x, 1.5, 0.8], 3.4, 800, 12, 2, 34, 540) as Cam3;
    return <NStage t={t} cam={cam} seed="q1" preset={LYCIA_MORNING} people={[rig('bride', [LOW_H.door.x, 0, 0.8], bride(ELDEST)), rig('father', [LOW_H.door.x + 0.7, 0, 0.3], FATHER)]} set={<Lane t={t} hour="morning" lowDoor={1} />} />;
  }
  if (f === 2) {   // the lane at dawn, toward the small window
    const cam = frameExact(0, [LOW_H.win.x, 1.8, 0], 3.2, 800, 10, 0, 34, 540) as Cam3;
    return <NStage t={t} cam={cam} seed="q2" preset={LYCIA_DAWN} people={[]} set={<Lane t={t} hour="dawn" />} />;
  }
  if (f === 3) {   // the poor room from the east end, lamp
    const cam: Cam3 = {pos: [5.6, 1.7, -2.2], target: [-1.2, 1.0, -2.6], fov: 40};
    return <NStage t={t} cam={cam} seed="q3" preset={ROOM_LAMP} light="lamp" lamps={[{kind: 'lamp', at: ROOM.lamp, n: 1}]} lampsOnly people={[rig('father', ROOM.seat, FATHER)]} set={<PoorRoom t={t} lamp={0.6} />} front={<PoorTable t={t} lamp={0.6} />} />;
  }
  if (f === 4) {   // the poor room, low, toward the window wall, moon
    const cam: Cam3 = {pos: [-0.2, 0.55, -3.9], target: [-1.0, 1.15, -0.4], fov: 46};
    return <NStage t={t} cam={cam} seed="q4" preset={ROOM_MOON} light="moon" people={[rig('father', ROOM.watch, FATHER), rig('girl', [1.4, 0, -1.4], YOUNGEST)]} set={<PoorRoom t={t} lamp={0} moon={[-0.9, -1.7]} east />} />;
  }
  const cam = frameExact(0, [NROOM.stand[0], 1.5, NROOM.stand[2]], 2.5, 760, 8, 2, 34, 520) as Cam3;   // Nicholas's room
  return <NStage t={t} cam={cam} seed="q5" preset={NICK_ROOM} light="lamp" lamps={[{kind: 'lamp', at: [2.3, 1.5, -0.3], n: 2}]} lampsOnly people={[rig('nick', NROOM.stand, NICHOLAS, {holy: true})]} set={<NickRoom t={t} />} front={<NickChest />} />;
};
