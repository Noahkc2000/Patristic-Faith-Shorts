/* THE HERO MOMENT (Ultra T14, 2026-12-19) - one per video: the single action that gets feature-film care.
   Research: docs/research/ULTRA_2026-12/14_ACTING_RESEARCH.md section 5.  Guide: 14b_ACTING_BUILD.md.

   This file is the RECIPE as data and checks (no drawing):
     heroBeats(len)        the four parts of a hero moment and how many frames each gets
     checkHero(plan)       is this plan a hero moment? (length, shape, holds, eyes lead, camera, sound not early)
     heroSound(contact)    the sound build around the contact frame (pre-silence, the action's sound never early)
     heroCamera(...)       camera keys that arrive just before the extreme and then hold

   Worked example: src/engine/acting/HeroMomentTest.tsx (the wise men kneel, Matthew 2:11). */

export const FPS = 30;
const f = (sec: number) => Math.round(sec * FPS);

/** the four parts, as shares of the whole (research 5b): the audience must SEE it coming and must be given time to take it in */
export const HERO_SHAPE = {setup: [0.30, 0.40], action: [0.10, 0.32], settle: [0.08, 0.15], held: [0.22, 0.40]} as const;
/** a hero moment is 2.5 to 5 s on screen; in a 30-55 s Short that is 6 to 12 % of the running time */
export const HERO_FRAMES: [number, number] = [75, 150];

export type HeroPlan = {
  /** all times in seconds from the cut into the shot */
  len: number;
  /** the eyes find the subject (the cause of everything that follows) */
  see: number;
  /** the head starts to follow the eyes, then the chest (eyes lead: 2-4 frames; holy figures 4-6) */
  head: number;
  /** the wind-up starts (a breath in, a small move the opposite way) */
  windup: number;
  /** the action starts */
  go: number;
  /** the contact / the extreme (knees on the floor, the net leaves the hand, the cloth tears): the sound goes HERE */
  contact: number;
  /** the body has settled */
  settled: number;
  /** when the second person's version of the action starts (never the same frame: 6+ frames apart, a different way) */
  second?: number;
  /** when a witness reacts (6-10 frames after the contact) */
  witness?: number;
  /** camera: when the push starts, when it arrives, and the next cut */
  camStart: number; camArrive: number; nextCut: number;
  /** sound events: [time, name] - the action's own sound must not be early */
  sounds?: [number, string, {own?: boolean}?][];
  holy?: boolean;
};

export type HeroFinding = {lvl: 'FAIL' | 'WARN'; what: string};

/** the four parts of a plan in frames */
export const heroBeats = (p: HeroPlan) => {
  const L = f(p.len);
  return {len: L, setup: f(p.go), action: f(p.contact - p.go), settle: f(p.settled - p.contact), held: L - f(p.settled)};
};

/** Check a hero plan against the recipe (research 14, checklist 6c + the timing rows that matter most). */
export function checkHero(p: HeroPlan): HeroFinding[] {
  const out: HeroFinding[] = [], b = heroBeats(p), L = b.len;
  const push = (lvl: 'FAIL' | 'WARN', what: string) => out.push({lvl, what});
  if (L < HERO_FRAMES[0] || L > HERO_FRAMES[1] + 30) push(L < HERO_FRAMES[0] ? 'FAIL' : 'WARN', `the moment is ${L} frames: a hero moment needs ${HERO_FRAMES[0]} to ${HERO_FRAMES[1]}`);
  const share = (n: number) => n / L;
  if (share(b.setup) < HERO_SHAPE.setup[0] - 0.05) push('FAIL', `the set-up is ${(share(b.setup) * 100).toFixed(0)} % of the moment: the audience has no time to see it coming (30-40 %)`);
  if (share(b.setup) > HERO_SHAPE.setup[1] + 0.08) push('WARN', `the set-up is ${(share(b.setup) * 100).toFixed(0)} %: it drags (30-40 %)`);
  if (share(b.held) < HERO_SHAPE.held[0]) push('FAIL', `the result is held for ${(share(b.held) * 100).toFixed(0)} % of the moment (${b.held} frames): too short to take in (22-40 %, and at least 24 frames)`);
  if (b.held < 24) push('FAIL', `the hero pose is held ${b.held} frames: 24 or more (good: 30-45)`);
  if (share(b.action) > HERO_SHAPE.action[1] + 0.05) push('WARN', `the action is ${(share(b.action) * 100).toFixed(0)} % of the moment: it may feel slow`);
  if (b.settle < 6) push('WARN', `the settle is ${b.settle} frames: 6 to 12 (heavy: 10 to 16)`);
  // thought before action: eyes, then head, then the body
  const lead = f(p.head - p.see), need: [number, number] = p.holy ? [4, 6] : [2, 4];
  if (lead < need[0]) push('FAIL', `the head starts ${lead} frames after the eyes: the eyes must lead by ${need[0]} to ${need[1]} frames`);
  if (p.windup < p.head) push('FAIL', 'the body winds up before the head has turned to look: there is no visible thought before the action');
  const think = f(p.go - p.see);
  if (think < 14) push('FAIL', `only ${think} frames between seeing and acting: the thought cannot be read (14 or more)`);
  const ant = f(p.go - p.windup);
  if (ant < 8) push('WARN', `the wind-up is ${ant} frames: a big action needs 8 to 24`);
  if (ant > 26) push('WARN', `the wind-up is ${ant} frames: over 24 reads as hesitation`);
  // twins and reactions
  if (p.second !== undefined && Math.abs(f(p.second - p.go)) < 6) push('FAIL', 'the second person starts within 6 frames of the first: they will move as twins');
  if (p.witness !== undefined) { const w = f(p.witness - p.contact); if (w < 5 || w > 12) push('WARN', `the witness reacts ${w} frames after the contact: 6 to 10 reads as a real reaction`); }
  // camera: arrive before the extreme, then hold
  if (f(p.go) < 14) push('FAIL', 'the cut into the shot is less than 14 frames before the action starts: the eye has not arrived yet');
  const arr = f(p.contact - p.camArrive);
  if (arr < 0) push('FAIL', 'the camera is still travelling when the extreme lands: arrive 2 to 4 frames before it (or exactly on it with the sound)');
  if (f(p.nextCut - p.contact) < 20) push('FAIL', `the next cut comes ${f(p.nextCut - p.contact)} frames after the extreme: hold for 20 or more`);
  // sound: the action's own sound is never early, and trails by at most 3 frames (ITU-R BT.1359: 45 ms early is noticed, 125 ms late)
  for (const [at, name, o] of p.sounds ?? []) if (o?.own) {
    const d = f(at - p.contact);
    if (d < 0) push('FAIL', `"${name}" starts ${-d} frame(s) BEFORE the contact: a sound that leads the picture is noticed at once`);
    else if (d > 3) push('WARN', `"${name}" trails the contact by ${d} frames: 0 to 1 is right, 3 at most`);
  }
  return out;
}

/** The sound build around the contact (seconds). Christian channel: no sub-bass hits; real recordings of what is seen. */
export const heroSound = (contact: number, o: {windup?: number; fast?: boolean; witness?: boolean} = {}): [number, string, {own?: boolean; db?: number}?][] => {
  const F = 1 / FPS, out: [number, string, {own?: boolean; db?: number}?][] = [
    [contact - 22 * F, 'score thins, ambience down 10-20 dB over 4-6 frames (room tone stays)', {db: -15}],
    [contact - 16 * F, 'near-silence for the held wind-up (0.3-0.55 s)'],
    [(o.windup ?? contact - 10 * F), 'cloth or breath of the wind-up (a real recording of what is seen)', {db: -20}],
  ];
  if (o.fast) out.push([contact - 4 * F, 'cloth-rush of the move', {db: -16}]);
  out.push([contact, 'THE SOUND OF THE ACTION, on the contact frame, never early', {own: true, db: -14}]);
  out.push([contact + 3 * F, 'tail: cloth settling, dust, drips (gravity-timed)', {db: -22}]);
  if (o.witness) out.push([contact + 8 * F, 'the witness: a breath in', {db: -22}]);
  out.push([contact + 26 * F, 'the score returns on a new colour, under the held result', {db: -28}]);
  return out;
};

/** WORKED EXAMPLE: the wise men kneel (Matthew 2:11), 150 frames. Drawn in HeroMomentTest.tsx. */
export const MAGI_HERO: HeroPlan = {
  len: 5.0,
  see: 0.95, head: 1.05, windup: 1.3, go: 1.75, contact: 3.05, settled: 3.45,
  second: 2.55, witness: 3.32,
  camStart: 0, camArrive: 2.95, nextCut: 5.0,
  sounds: heroSound(3.05, {windup: 1.35, witness: true}),
};
/** the same shot AS PUBLISHED (wise men v1, shot S5, 85 frames), read from its code: the magi stop at 1.4 s, their heads start
 *  to dip on the word "see" (1.78 s) for 0.5 s with the eyes already on the Child from the first frame, the camera's punch-in
 *  lands at 2.49 s, the cut comes at 2.85 s. It was never built as a hero moment; it is here to prove the check bites. */
export const MAGI_PUBLISHED: HeroPlan = {len: 2.85, see: 1.78, head: 1.78, windup: 1.78, go: 1.78, contact: 2.28, settled: 2.28, camStart: 1.78, camArrive: 2.49, nextCut: 2.85};

/** Camera keys for a hero shot: a slow push through the set-up that ARRIVES `early` frames before the extreme, then only drifts.
 *  `from` / `to` = [centre x, centre y, zoom]. Feed the result to <Cam keys>. */
export const heroCamera = (t0: number, p: HeroPlan, from: [number, number, number], to: [number, number, number], early = 3) => {
  const arrive = t0 + p.contact - early / FPS;
  const mid: [number, number, number] = [from[0] + (to[0] - from[0]) * 0.25, from[1] + (to[1] - from[1]) * 0.25, from[2] + (to[2] - from[2]) * 0.25];
  return [
    {t: t0, x: from[0], y: from[1], z: from[2]},
    {t: t0 + p.windup, x: mid[0], y: mid[1], z: mid[2], ease: 'sine' as const},          // a 2-4 % creep while the audience sees it coming
    {t: arrive, x: to[0], y: to[1], z: to[2], ease: 'cubic' as const},                    // lands just before the extreme
    {t: t0 + p.len, x: to[0] + 6, y: to[1] + 3, z: to[2] * 1.012, ease: 'sine' as const}, // then it only breathes
  ];
};
