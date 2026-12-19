/* src/engine/motion/Turn.ts — HOW A PERSON TURNS (Ultra T05, 2026-12-18). Feeds the rig's true turnaround (`yaw`, `bodyYaw`).

   A turn is never one stiff block. Measured order (sources in docs/research/ULTRA_2026-12/07_TURNAROUND_RESEARCH.md §D and
   MASTERY_2026-12/02_ARMS_MANNERISMS_BODY.md):
     · the EYES go first (they land within about 0.1 s), and people blink on gaze shifts larger than about 33°
     · the HEAD follows: a quick 90° head turn takes about 0.32 s, an unhurried one about 0.5 s
     · the CHEST and HIPS start later and do less: for a LOOK they make about half of the head's turn (chest 52 %, hips 42 %),
       so the head ends up turned on the shoulders; for a WHOLE turn (the feet move) the body arrives last
     · a neck turns about 70° on the shoulders, not more

   Angles in degrees, + = the face turns toward the viewer's right, 0 = front, 90 = profile, 180 = back.
   Pure function of time: no state, safe for Remotion.

     const tr = turnAt([{at: 1.2, to: 70}, {at: 3, to: 0}], t);                 // a look over the shoulder and back
     <LampRig … yaw={tr.yaw} bodyYaw={tr.bodyYaw} lookX={tr.lookX} eyesClosed={tr.blink} />
     turnAt([{at: 2, to: 180, whole: true}], t)                                // he turns his back and stays that way      */

import {minJerk} from './Mannerisms';

export type TurnKey = {
  at: number;                       // s: when the eyes start to go
  to: number;                       // deg: where the FACE ends up
  whole?: boolean;                  // the feet turn too: the body ends at `to` (default: when the face goes past 100°)
  pace?: 'quick' | 'calm' | 'slow'; // quick = startled / called; calm = default; slow = thoughtful, old, heavy
  dur?: number;                     // s: override the head's duration
};
export type TurnOut = {
  yaw: number;                      // the head
  bodyYaw: number;                  // the chest, hips and feet
  lookX: number;                    // the eyes lead, then settle back to the middle of the turned face
  blink: number;                    // 0..1 lid closure during the fast part of a big turn, else 0 → pass as `eyesClosed` (it adds to the rig's own blinks)
  moving: number;                   // 0..1 speed of the head (for motion blur, hair and cloth lag)
};

const PACE = {quick: [0.12, 0.00217], calm: [0.2, 0.0034], slow: [0.34, 0.0058]} as const;   // dur = a + b·degrees
const NECK = 70;
const BODY_SHARE = 0.47;            // mean of the measured chest (0.52) and hips (0.42) shares of a look
const cl = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** How long the HEAD takes for a turn of `deg` degrees. Holy figures never hurry (× 1.25, and never `quick`). */
export function turnDuration(deg: number, pace: 'quick' | 'calm' | 'slow' = 'calm', holy = false): number {
  const p = PACE[holy && pace === 'quick' ? 'calm' : pace];
  return (p[0] + p[1] * Math.abs(deg)) * (holy ? 1.25 : 1);
}

export function turnAt(keys: TurnKey[], t: number, o: {from?: number; holy?: boolean} = {}): TurnOut {
  let head = o.from ?? 0, body = o.from ?? 0;
  let lookX = 0, blink = 0, moving = 0;
  const sorted = [...keys].sort((a, b) => a.at - b.at);
  for (const k of sorted) {
    if (t < k.at) break;
    const slow = o.holy ? 1.25 : 1;
    const dHead = k.to - head;
    const whole = k.whole ?? Math.abs(k.to) > 100;
    // where the body ends: all the way for a whole turn; about half of the head's turn for a look; and always close enough
    // that the neck is not twisted past its limit
    let bodyTo = whole ? k.to : body + BODY_SHARE * dHead;
    if (!whole && Math.abs(k.to) < 8) bodyTo = body * (Math.abs(body) < 60 ? 0 : 1);   // looking back to the front: the body squares up
    bodyTo = cl(bodyTo, k.to - NECK, k.to + NECK);
    const dBody = bodyTo - body;
    const dur = k.dur ?? turnDuration(dHead, k.pace, o.holy);
    const lagH = 0.05 * slow;                                   // the head starts just after the eyes
    const lagB = lagH + (whole ? 0.1 : 0.13) * slow;            // the body later still
    const durB = dur * (whole ? 1.45 : 1.1);                    // and it is heavier
    const uH = (t - k.at - lagH) / dur, uB = (t - k.at - lagB) / durB;
    const eH = minJerk(uH), eB = minJerk(uB);
    // the eyes jump ahead of the head, then the head catches up and they come back to the middle
    const eyesOut = minJerk((t - k.at) / (0.12 * slow));
    const lead = (eyesOut - eH) * Math.sign(dHead) * Math.min(1, Math.abs(dHead) / 45);
    if (Math.abs(lead) > Math.abs(lookX)) lookX = lead;
    if (uH > 0 && uH < 1) {
      moving = Math.max(moving, Math.sin(Math.PI * cl(uH, 0, 1)));
      // blink through the fastest part of a big turn (shut 2–3 frames, open 4–6: the lid closes faster than it opens)
      if (Math.abs(dHead) > 33 && !o.holy) {
        const c = (t - k.at - lagH) - dur * 0.42;
        const b = c < 0 ? 1 + c / 0.09 : 1 - c / 0.17;
        if (b > 0) blink = Math.max(blink, cl(b, 0, 1));
      }
    }
    head += dHead * eH;
    body += dBody * eB;
  }
  return {yaw: head, bodyYaw: cl(body, head - NECK, head + NECK), lookX: cl(lookX, -1, 1), blink, moving};
}
