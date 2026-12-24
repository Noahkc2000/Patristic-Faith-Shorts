/* WORLDS DECISION SHOTS (top-tier worlds, second pass, 2026-12-24). A QA composition, never part of a video.

   The owner says yes or no to looks that are built and OFF. This plays ONE FROZEN FRAME OF A FINISHED VIDEO per composition
   frame: first exactly as published, then with one world switch thrown from OUTSIDE (<WorldSwitches>, which both 3D stages
   read). Nothing in the finished videos is edited.

     GL=angle node tools/stills.mjs WorldsDecisionShots out/toptier/worlds/shots 0,1,2,3 1      (under the render lock)

   HONEST LIMITS of a switch thrown from outside:
   (1) every entry of a scene's people list that is not marked gets the shadow of a STANDING person. A finished scene never
       marked its kneeling people, its tools or its fire layers, so only frames where everyone stands are fair pictures;
   (2) a shaped shadow is drawn by the set's own shadow map, which reaches 14 m round the middle of the set unless the scene
       says otherwise. The furnace's plain at 13.5 s and the whole Goliath valley put their people farther out than that,
       so those frames do not change at all (tried 2026-12-24: identical pictures; the furnace at 0.5 s has its floor
       behind the fire). A new scene on a big set gives
       `light.extent`, or uses a hero set's angle, which carries its own;
   (3) deeper air from outside only fades far people by the haze the scene already has. The three newest videos have almost
       none where their people stand (fog from 26 to 30 m on), so there is nothing to show from them: its pictures are on
       the test sheet (WorldsUpgradeSheet pages 4 to 9). */
import React from 'react';
import {AbsoluteFill, Freeze, useCurrentFrame} from 'remotion';
import {FurnaceVideo} from '../../../furnace/FurnaceVideo';
import {NicholasVideo} from '../../../nicholas/NicholasVideo';
import {WorldSwitches, type WorldSwitchValue} from '../../../engine/light/WorldSwitches';

export type WorldShot = {key: string; video: 'furnace' | 'nicholas'; /** the second of that video */ t: number; sw?: WorldSwitchValue};
const pair = (k: string, video: WorldShot['video'], t: number): WorldShot[] => [{key: `${k}_before`, video, t}, {key: `${k}_shadows`, video, t, sw: {shapeShadows: true}}];
export const WORLD_DECISION_SHOTS: WorldShot[] = [
  ...pair('A', 'nicholas', 17.0),   // Nicholas in the lane at night, from behind: one figure, moonlight, open paving
  ...pair('B', 'nicholas', 18.5),   // the father and his three daughters at the door, by day: a shadow up the house wall
];
/** longer than the latest frame that is frozen: Remotion clamps the time inside <Freeze> to the composition's own length */
export const WORLD_DECISION_DURATION = 1800;
const FPS = 30;

const Vid: React.FC<{video: WorldShot['video']; f: number}> = ({video, f}) => (
  <Freeze frame={f}>
    {video === 'furnace' ? <FurnaceVideo captions={false} sound={false} /> : <NicholasVideo captions={false} sound={false} open="tiptoe" />}
  </Freeze>
);

export const WorldsDecisionShots: React.FC = () => {
  const frame = useCurrentFrame(), s = WORLD_DECISION_SHOTS[Math.max(0, Math.min(WORLD_DECISION_SHOTS.length - 1, frame))];
  const body = <Vid video={s.video} f={Math.round(s.t * FPS)} />;
  return <AbsoluteFill style={{background: '#000'}}>{s.sw ? <WorldSwitches {...s.sw}>{body}</WorldSwitches> : body}</AbsoluteFill>;
};
