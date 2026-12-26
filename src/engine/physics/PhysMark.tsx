/* PhysMark (stage 3, 2026-12-25): tells the motion check WHERE a thing is, frame by frame. OPT-IN, and invisible.

   WHY: the rig probe reports every person, so the checks can measure people. A crown, a bag, a jar or a stone was unseen:
   a crown that jumped 332 px in one frame passed every check we had. With a mark the check can measure the thing itself:
   does it fall in the time gravity needs, does it jump, does it snap round, does it start or stop dead, does it go
   through the floor.

   USE: put it beside the thing, in the same <g> (so it moves with the thing's own coordinates):
     <PhysMark id="crown" kind="falls" at={[x, y]} rot={deg} floorY={FLOOR} half={24} />
   kind   'falls'   let go, dropped, falling      -> must speed up as gravity does, land, never jump
          'thrown'  leaves a hand on an arc       -> the same, with a rise first
          'pushed'  a heavy thing moved by people -> never at full speed on its first frame, never stops dead (give `mass`)
          'rolls'   a round thing on the ground   -> as pushed; it must turn as far as it travels (give `radius`)
          'carried' in someone's hands            -> never jumps
          'swings'  hangs and swings              -> never jumps (the period is checked when `length` is given)
   unitsPerM  local units a metre where the mark sits (400 for the rig; a flat insert drawn bigger says its own scale)

   When the probe is off (every normal render) this draws NOTHING: no element, no attribute.
   Read by: python tools/qa_truemotion.py <probe.json>   (the probe: GL=angle node tools/probe_scene.mjs <Comp> --every 1) */
import React from 'react';
import {RigProbeMarks, probeOn} from '../qa/RigProbe';

export type PhysKind = 'falls' | 'thrown' | 'pushed' | 'rolls' | 'carried' | 'swings';
export type PhysMarkProps = {
  id: string; kind: PhysKind;
  /** the thing's centre, in the coordinates of the <g> the mark sits in */ at: [number, number];
  /** degrees it is turned (so the check can see a turn that snaps) */ rot?: number;
  /** the y of the ground under it; `half` = how far its centre is above the ground when it lies (half its height) */
  floorY?: number; half?: number;
  /** kg, for pushed and rolling things; the radius of a rolling thing in units; the cord length of a swinging thing */
  mass?: number; radius?: number; length?: number;
  unitsPerM?: number;
  /** false = the thing is not in the picture now (before it appears, after it is gone): the check does not join the frames */
  shown?: boolean;
};
export const PhysMark: React.FC<PhysMarkProps> = ({id, kind, at, rot = 0, floorY, half = 0, mass, radius, length, unitsPerM = 400, shown = true}) => {
  if (!probeOn() || !shown) return null;
  const a = (rot * Math.PI) / 180;
  return (
    <RigProbeMarks rid={`thing-${id}`} part="thing" info={{id, kind, rot, half, mass, radius, length, upm: unitsPerM}}
      pts={{c: at, m: [at[0] + unitsPerM, at[1]], up: [at[0] + Math.sin(a) * 100, at[1] - Math.cos(a) * 100], ...(floorY !== undefined ? {floor: [at[0], floorY] as [number, number]} : {})}} />
  );
};
