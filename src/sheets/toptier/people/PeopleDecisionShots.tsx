/* PEOPLE DECISION SHOTS (top-tier people upgrade, 2026-12-24). A QA composition, never part of a video.

   The owner has to say yes or no to switches that are built and OFF. A test sheet does not answer "what would MY video look
   like", so this composition plays ONE FROZEN FRAME OF A FINISHED VIDEO per composition frame, first exactly as published and
   then with one switch turned on from outside. Nothing in the finished videos is edited: the switch reaches their people
   through LampstandPreviewContext (src/engine/Lampstand.tsx), which <LampstandStyle> and <LampRig> read.

   The list of stills is in decisionShots.ts. Render them all in one run (under the render lock):
     GL=angle node tools/stills.mjs PeopleDecisionShots out/toptier/people/shots <0,1,2,...> 1
   then build the owner's sheets:  python docs/decisions/make_decision_sheets.py

   HONEST LIMITS of a preview from outside: (1) a switch that needs the scene to be WRITTEN for it shows only part of itself
   here (cloth needs movement given as functions of time; a longer step needs the walk planned again; a turned body needs
   hands placed for the turned view); (2) `rest` only acts on arms the scene left free, so the preview frees arms that the
   scene had parked at the sides by hand; (3) the picture is the same frozen moment, so nothing here shows motion. */
import React from 'react';
import {AbsoluteFill, Freeze, useCurrentFrame} from 'remotion';
import {type Look} from '../../../characters/Person';
import {adultFace, childFace} from '../../../characters/Proportions';
import {LampstandPreviewContext, LAMPSTAND_PEOPLE2, type LampPreview, type LampRigProps} from '../../../engine/Lampstand';
import {ProLook, type ProLookProps} from '../../../engine/ProLook';
import {makeWind, WIND_PRESETS} from '../../../engine/secondary/WindField';
import {LocomotionTest} from '../../../engine/motion/LocomotionTest';
import {FurnaceVideo} from '../../../furnace/FurnaceVideo';
import {NicholasVideo} from '../../../nicholas/NicholasVideo';
import {CanaVideo} from '../../../cana/CanaVideo';
import {DECISION_SHOTS} from './decisionShots';

type Rp = LampRigProps;
type Pt = [number, number];
const FPS = 30;

/* arms the scene parked at the sides by hand (both hands near the rest place, both relaxed, nothing held): the rest
   attitudes may take them over. Any other hand target is the scene acting, and is never touched. */
const parked = (h: Pt | undefined, x0: number) => !!h && Math.abs(h[0] - x0) <= 16 && h[1] <= -208 && h[1] >= -242;
const restLike = (p: Rp) => !!p.hands && !p.hold && !p.poses && (p.pose === undefined || p.pose === 'idle') && parked(p.hands.l, -104) && parked(p.hands.r, 104)
  && (p.handShape?.l ?? 'relaxed') === 'relaxed' && (p.handShape?.r ?? 'relaxed') === 'relaxed';
const freeRest = (p: Rp): Rp => (restLike(p) ? {...p, hands: undefined, handShape: undefined} : p);

const WIND = makeWind({...WIND_PRESETS.desert, dir: 0, seed: 5});
const xOf = (p: Rp) => (typeof p.x === 'number' ? p.x : 540);
/** people left of the middle turn one way, people right of it the other (a = degrees; the sign is tried both ways) */
const yawBy = (a: number) => (p: Rp): Rp => ({...p, yaw: xOf(p) < 470 ? a : xOf(p) > 610 ? -a : 0});
/** the same, with the second pass for a body that STANDS turned (`yawStyle="clean"`: the far arm behind the body's own outline) */
const yawClean = (a: number) => (p: Rp): Rp => ({...yawBy(a)(p), yawStyle: 'clean'});
const withFace = (l: Look, add: Record<string, unknown>): Look => ({...l, face: {...l.face, ...add}} as Look);
const grownUp = (p: Rp): Rp => (p.look ? {...p, look: adultFace(p.look)} : p);

const DAUGHTER_SKIN = ['#DDB088', '#D4A47A', '#E2B890'];   // src/nicholas/NicholasCast.tsx: eldest, second, youngest (about 13)
const castMap = (p: Rp): Rp => {
  const l = p.look;
  if (!l || !DAUGHTER_SKIN.includes(l.skin ?? '')) return p;
  const lashed = withFace(l, {lashes: 0.75});
  return l.skin === '#E2B890' ? {...p, age: 13, look: childFace(lashed, 13, {girl: true})} : {...p, look: lashed};
};
/** age lines by age + this person's teeth: on anyone the cast pack gave an age of 40 or more, and on the old official */
const ageMap = (p: Rp): Rp => {
  const l = p.look;
  if (!l) return p;
  const yrs = p.age && p.age >= 40 ? p.age + 3 : l.robe === '#B8862E' ? 64 : 0;
  return yrs ? {...p, look: withFace(l, {age: yrs, teeth: {shade: '#EDE4D0'}})} : p;
};

type Variant = {preview?: LampPreview; /** true = Pro Look as first built; an object = its settings (the crisp versions) */ pro?: boolean | Partial<ProLookProps>};
const VARIANTS: Record<string, Variant> = {
  before: {},
  stance: {preview: {rig: (p) => ({...p, stance: 'idle'})}},
  grown: {preview: {proportion: 'grown', rig: grownUp}},
  adult: {preview: {proportion: 'adult', rig: grownUp}},
  tall: {preview: {proportion: 'tall', rig: grownUp}},
  wind: {preview: {rig: (p) => ({...p, wind: WIND})}},
  cloth: {preview: {rig: (p) => ({...p, wind: WIND, cloth: true})}},
  rest: {preview: {style: {restLook: 'natural'}, rig: freeRest}},
  shoes: {preview: {style: {shoeLook: 'formed'}}},
  limbs: {preview: {style: {limbLook: 'formed'}}},
  gaze: {preview: {style: {gazeLook: 'read'}}},
  all4: {preview: {style: LAMPSTAND_PEOPLE2, rig: freeRest}},
  yawA: {preview: {rig: yawBy(32)}},
  yawB: {preview: {rig: yawBy(-32)}},
  yawC: {preview: {rig: yawClean(32)}},
  yawD: {preview: {rig: yawClean(22)}},
  cast: {preview: {rig: castMap}},
  // the same cast with the lashes left off by the one switch (`<LampstandStyle lashes={false}>` sets this style field):
  // an independent eye found that the lashes make the bride look cross, so the owner is shown both
  castNoLash: {preview: {rig: castMap, style: {noLashes: true}}},
  age: {preview: {rig: ageMap}},
  pro: {pro: true},
  // Pro Look with the heavier outline left out, and as a crisp part of the line at two weights (ProInkOpts.crisp)
  proC0: {pro: {ink: false}},
  proC25: {pro: {ink: {silhouette: 2.5, crisp: true}}},
  proC4: {pro: {ink: {silhouette: 4, crisp: true}}},
  // the line ALONE; the line with a LIGHT shading for a figure the light plan already shades (no second shadow side, half the
  // darkening toward the feet, the soft shadow where one part lies on another kept); the crisp line at the first-built weight
  proI4: {pro: {ink: {silhouette: 4, crisp: true}, shade: false}},
  proL4: {pro: {ink: {silhouette: 4, crisp: true}, shade: {cel: 0, falloff: 0.06, occlusion: 0.22}}},
  proC6: {pro: {ink: {silhouette: 6, crisp: true}}},
};

const Vid: React.FC<{video: string; f: number}> = ({video, f}) => (
  <Freeze frame={f}>
    {video === 'furnace' ? <FurnaceVideo captions={false} sound={false} />
      : video === 'nicholas' ? <NicholasVideo captions={false} sound={false} open="tiptoe" />
        : video === 'cana' ? <CanaVideo captions={false} sound={false} />
          : <LocomotionTest page={9} />}
  </Freeze>
);

export const PEOPLE_DECISION_FRAMES = DECISION_SHOTS.length;
/** The composition must be LONGER than the latest frame it freezes: Remotion clamps the time inside <Freeze> to the
 *  composition's own length, so with 47 frames every still showed frame 46 of its video (found 2026-12-24 by comparing
 *  the stills with the published video at the same seconds). Only frames 0 to PEOPLE_DECISION_FRAMES - 1 are rendered. */
export const PEOPLE_DECISION_DURATION = 1800;

export const PeopleDecisionShots: React.FC = () => {
  const frame = useCurrentFrame();
  const s = DECISION_SHOTS[Math.max(0, Math.min(DECISION_SHOTS.length - 1, frame))];
  const v = VARIANTS[s.v] ?? {};
  let body: React.ReactNode = <Vid video={s.video} f={Math.round(s.t * FPS)} />;
  if (v.pro) body = <ProLook ink shade finish={false} {...(typeof v.pro === 'object' ? v.pro : {})}>{body}</ProLook>;
  if (v.preview) body = <LampstandPreviewContext.Provider value={v.preview}>{body}</LampstandPreviewContext.Provider>;
  return <AbsoluteFill style={{background: '#000'}}>{body}</AbsoluteFill>;
};
