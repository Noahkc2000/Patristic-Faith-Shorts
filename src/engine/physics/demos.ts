/* The set-ups of the two closed-form / simulated demo scenes (Ultra T16), kept apart from the drawing so the checks
   (tools/qa_physics.ts) measure exactly what the sheet shows. */
import {pour} from '../contact/Touch';
import {Basin, PourOpts, PourSrc, basinFill, basinSurface} from './Fluids';
import {NetPlan} from './Net';
import {NET, netHauled, netWork} from './PhysTouch';

/* ---- water poured into a basin: the jar and the hands come from the touch plan `pour` ---- */
export const POUR_BASIN: Basin = {cx: 150, rimY: -176, rx: 100, ry: 18, depth: 60};
export const POUR_STOP = 4.9;
const DRIPS = [5.02, 5.3, 5.72];                        // the last drops off the lip after the pour has stopped
/** a full-size water jar (the touch plan's own jar is a small pitcher that two hands hide): same middle, same tilt,
 *  1.4x the size, so the hands lie on its belly and shoulder and its mouth is clear of them */
export const POUR_JAR_K = 1.4;
const pourMemo = new Map<number, {lip: [number, number]; flow: number}>();
export const pourSrc: PourSrc = (t) => {
  const k = Math.round(Math.max(0, t) * 360); let v = pourMemo.get(k);
  if (!v) {
    const tt = k / 360, th = pour.at(Math.min(pour.dur, tt)).things as any, drip = DRIPS.some((d) => tt >= d && tt < d + 0.05) ? 0.02 : 0;
    v = {lip: [th.jar[0] + (th.lip[0] - th.jar[0]) * POUR_JAR_K, th.jar[1] + (th.lip[1] - th.jar[1]) * POUR_JAR_K], flow: Math.max(th.flow, drip)};
    pourMemo.set(k, v);
  }
  return v;
};
export const POUR_FILL = {litresPerSec: 0.42, litres: 1.45};
export const pourFill = (t: number) => basinFill('physPour', pourSrc, t, POUR_FILL);
export const pourOpts: PourOpts = {w0: 13, v0: 200, surfaceY: (t) => basinSurface(POUR_BASIN, pourFill(t)).y};

/* ---- a net hauled over the side ---- */
export const NET_PLAN: NetPlan = {key: 'physNet', dur: 9, hauledAt: netHauled, loadAt: netWork, rail: NET.rail, pivot: NET.pivot, water: NET.water, anchor: NET.anchor};
