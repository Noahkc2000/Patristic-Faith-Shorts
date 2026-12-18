/* Dump the rig's hand paths for one gesture stroke and one reach as JSON (rig units, 120 samples/s), so
   tools/mocap_curves.py compare can plot them against CMU motion capture.
   npx tsx tools/rig_motion_curves.ts > out/mastery/rig_curves.json   (mastery workstream 2, 2026-12-17) */
import {gesturePlan, gestureAt} from '../src/engine/motion/Gesture';
import {reachAt} from '../src/engine/motion/BodyTiming';

const fps = 120;
const sample = (f: (t: number) => [number, number], t0: number, t1: number) => {
  const out: [number, number][] = [];
  for (let i = 0; i <= Math.round((t1 - t0) * fps); i++) out.push(f(t0 + i / fps));
  return out;
};
const plan = gesturePlan([{kind: 'offer', at: 1.0}]);
const planV2 = gesturePlan([{kind: 'offer', at: 1.0}], {fluid: true});
const res = {
  fps,
  gesture: sample((t) => gestureAt(plan, t).hands.r, 0.4, 1.3),
  gestureV2: sample((t) => gestureAt(planV2, t).hands.r, 0.4, 1.3),
  reach: sample((t) => reachAt(t, 0.2, [104, -218], [190, -330]).hand, 0, 1.2),
};
process.stdout.write(JSON.stringify(res));
