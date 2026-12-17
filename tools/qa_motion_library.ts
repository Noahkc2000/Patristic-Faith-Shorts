/* QA for src/engine/MotionLibrary.ts (body-motion 2026-12-16): run every action from a sensible start pose, sample it every
   3 frames, and check every hand target the way the rig solves it (same IK as tools/qa_arm_targets.ts):
     UNREACHED   the hand cannot reach its target (> 4 u short: the hand would float off what it should touch)
     ELBOW-IN    the elbow folds into the torso (|E.x| < 86) — BodyActor's elbowsAtSides pins it, but say so
     ELBOW-FLARE |E.x| > 150 outside the big gestures (wings)
     ELBOW-UP    the elbow above the shoulder outside the big gestures (chicken wing)
     JUMP        a hand target moves > 40 u in one frame (a pop), or the hips/hinge jump
   Usage: npx tsx tools/qa_motion_library.ts [action …]   (no args = all) */
import {ikLimited} from '../src/characters/Person';
import {bodyAt, actionNames, ActionName, Plan, defaultDur, NEUTRAL, BodyState} from '../src/engine/MotionLibrary';

const BIG = new Set<ActionName>(['raiseArms', 'orans', 'reachUp', 'joyJump', 'embrace', 'stumble', 'fearRecoil', 'aweStepBack', 'carryShoulder', 'carryHead', 'dig', 'bless', 'despairCollapse', 'weep', 'layOnHands', 'point', 'stopHand', 'haulNet', 'row', 'prostrate', 'washFeet', 'pickUp', 'putDown', 'falter', 'give', 'receive']);
/** start poses: actions that need one */
const PRE: Partial<Record<ActionName, Plan>> = {
  standFromKneel: [{at: 0, do: 'kneelDown'}], standFromSit: [{at: 0, do: 'sitDown'}], riseFromProstrate: [{at: 0, do: 'prostrate'}],
  rise: [{at: 0, do: 'crouch'}], turnToFront: [{at: 0, do: 'turnToBack'}], stop: [{at: 0, do: 'walk'}],
};
/** reflexes are fast on purpose (a trip, a startle: 60–140 ms latency, then the arms fly) — a higher pop limit, and BodyActor
 *  scenes should add <SubframeBlur> on those frames */
const REFLEX = new Set<ActionName>(['stumble', 'fearRecoil']);
const wanted = process.argv.slice(2) as ActionName[];
let fails = 0, warns = 0;
for (const name of (wanted.length ? wanted : actionNames())) {
  const pre = PRE[name] ?? [];
  const t0 = pre.length ? 3 : 0;
  const plan: Plan = [...pre, {at: t0, do: name, target: name === 'embrace' ? [200, -330] : name === 'layOnHands' ? [190, -470] : undefined}];
  const dur = Math.min(defaultDur(name), 3.5);
  const flags = new Map<string, number>();
  let prev: BodyState | undefined, vmax = 0, vAt = 0;
  for (let fr = 0; fr <= Math.round(dur * 30); fr += 1) {
    const t = t0 + fr / 30;
    const st = bodyAt(t, plan, {});
    if (prev) {
      if (Math.abs(st.drop - prev.drop) > 25 || Math.abs(st.hinge - prev.hinge) > 12 || Math.abs(st.dx - prev.dx) > 40) flags.set('JUMP body', (flags.get('JUMP body') ?? 0) + 1);
      if (st.hands && prev.hands) for (const sd of ['l', 'r'] as const) {
        const d = Math.hypot(st.hands[sd][0] - prev.hands[sd][0], st.hands[sd][1] - prev.hands[sd][1]);
        if (d > vmax) { vmax = d; vAt = fr; }
        if (d > (REFLEX.has(name) ? 55 : 40)) flags.set(`JUMP ${sd}`, (flags.get(`JUMP ${sd}`) ?? 0) + 1);
      }
    }
    prev = st;
    if (fr % 3 || !st.hands) continue;
    for (const [sd, side] of [['l', -1], ['r', 1]] as const) {
      const S: [number, number] = [80 * side, -405];
      const T = st.hands[sd];
      const A = ikLimited(S, T, side, true);
      const miss = Math.hypot(A.H[0] - T[0], A.H[1] - T[1]);
      const add = (k: string) => flags.set(`${k} ${sd}`, (flags.get(`${k} ${sd}`) ?? 0) + 1);
      if (miss > 4) add('UNREACHED');
      if (Math.abs(A.E[0]) < 86) add('ELBOW-IN');
      if (!BIG.has(name) && Math.abs(A.E[0]) > 150) add('ELBOW-FLARE');
      if (!BIG.has(name) && A.E[1] < S[1] - 4) add('ELBOW-UP');
    }
  }
  const bad = [...flags].filter(([k]) => k.startsWith('UNREACHED') || k.startsWith('JUMP') || k.startsWith('ELBOW-UP'));
  const soft = [...flags].filter(([k]) => !bad.find(([b]) => b === k));
  if (bad.length) fails++; else if (soft.length) warns++;
  console.log(`${bad.length ? 'FAIL' : soft.length ? 'warn' : ' ok '} ${name.padEnd(18)} vmax ${vmax.toFixed(0).padStart(3)} u/f @f${String(vAt).padEnd(3)} ${[...flags].map(([k, n]) => `${k}×${n}`).join('  ')}`);
}
console.log(`\n${fails} FAIL · ${warns} warn (ELBOW-IN is pinned by BodyActor's elbowsAtSides; check those at full size)`);
