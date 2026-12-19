---
name: body-language
description: Christian channel (and any channel using the Person rig) — make people MOVE LIKE PEOPLE from the viewer's point of view - arms, shoulders, mannerisms and whole-body timing. Load it whenever a character stands, listens, waits, talks with their hands, reaches, points, blesses, turns to look, or stands in a group or crowd, and whenever the owner says arms, hands look awkward, stiff, robotic, "move how people move", mannerisms, body language, fidgeting, crowd looks frozen, or twins. Gives the measured numbers (CMU motion capture), the mannerism library and scheduler (src/engine/motion/Mannerisms.ts), real arms (`arms: 'real'` - shoulders that rise, rest hands at the sides, never mirror twins, `armsBehind`), fluid gestures (Gesture.ts `fluid/space/partial/asym/roll`), turn and reach timing (BodyTiming.ts), the QA pages ArmRealismTest + MannerismTest, and the rig-vs-mocap check. Works with animation-physics (physics), biomechanical-acting (timing rules) and face-acting (faces).
---

# Body language — people who move like people (mastery 2, 2026-12-17)

Research, numbers and the audit: `docs/research/MASTERY_2026-12/02_ARMS_MANNERISMS_BODY.md`.
Everything here is OPT-IN. Old videos render exactly as before.

## The five rules
1. **Nobody is ever a mirror image.** Two hands are never at the same height, doing the same thing, on the same frame.
   Two people near each other never do the same mannerism at the same time.
2. **Shoulders belong to the arm.** When a hand goes above the chest the shoulder rises with it; when a hand crosses the
   body the shoulder comes forward. (`arms: 'real'` does it.)
3. **Hands rest at the sides, not in front.** A relaxed standing person's hands hang beside the thighs, elbows a little
   bent, one hand a touch higher.
4. **Listeners are never statues.** Every person who is not speaking does a small self-touch or posture change every
   ~8–20 s, chosen by who they are (confident, nervous, thoughtful, humble, grieving …).
5. **One movement, not two.** Preparation flows into the stroke; a reach speeds up and slows down once (bell curve);
   a look turns eyes → head → chest → hips, each later and smaller.

## How to use it (code)
```tsx
// style for every new video
<CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1], eyeTurn: 'physical',
  hands: 'defined', handModel: 'true', handSize: 1.15 /* full-body shots */, arms: 'real'}}>

// a listener with mannerisms (same seed as the actor!)
const plan = mannerismPlan({seed: 23, to: 12, persona: ['thoughtful', 'elder'], situation: 'listening', beard: true,
  armsReal: true, roundShoulders: true, busy: [[4.2, 6.0]] /* when he gestures */});
<BodyActor plan={actions} seed={23} mannerisms={plan} roundShoulders look={ELDER} … />
// or by hand on a <Person>/<CharacterRig>:
const m = mannerismAt(t, plan);  // hands / handShape / palmOut / armsBehind / pitch / tilt / lookX / lookY / lean / dx
<CharacterRig … elbowsAtSides roundShoulders hands={m.hands} handShape={m.handShape} armsBehind={m.armsBehind} pitch={m.pitch} />

// a crowd: one call, nobody in sync
const plans = groupMannerisms(6, {seed: 4, to: 20, situation: 'listening', personas: [['calm'], ['nervous'], ['skeptical']]});
auditMannerisms(plans);   // [] = no chorus

// speaker gestures that match motion capture
const g = gesturePlan(cues, {fluid: true, asym: true, partial: true, space: 'open', roll: true});
const f = gestureAt(g, t);   // f.roll → trueHand={{r: {roll: f.roll.r}}}

// a look round / a reach
const lk = lookTurn(t, 2.0, 0.6);            // lk.lookX, lk.turn, lk.chest (52 %), lk.hips (42 %)
const r = reachAt(t, 3.1, [104, -218], [190, -330]);   // r.hand, minimum jerk, 0.5–0.9 s
```
Holy figures: pass `holy: true` to the plan — only handOnChest, claspFront, holdWrist, lookDownUp, shiftWeight, slower.

## Weight on one leg (Ultra T06, 2026-12-18 — opt-in until the owner says yes)
Nobody stands square on both feet for long. `<LampRig stance="idle" …>` makes a person shift from foot to foot by
themself (listeners, anyone waiting); `stance={[{at: 2.4, side: 'l'}]}` shifts on a chosen moment (a beat before a line,
never on it). The hips slide and tilt first, the shoulders answer two frames later, the head stays level. For a reach or
a lean add `spine={spineAdd(contrapposto(0.7, 'l'), sideBend(10))}` (src/engine/motion/Spine.ts). Holy figures are
capped at a quiet shift. Not for crowds (each bending body is drawn eight times). Sheet: comp `SpineBendTest`.
Limits and what is still missing: docs/research/ULTRA_2026-12/06b_BODY_BEND_BUILD.md.

## Turning to look (Ultra T05, 2026-12-18 — opt-in until the owner says yes)
A person never turns as one stiff block. The eyes go first, the head follows about 0.05 s later, the chest and hips later
still and only about half as far (measured: chest 52 %, hips 42 % of the head's turn). A quick 90° head turn takes about
0.32 s, a calm one about 0.5 s; people blink on any turn over about 33°. `turnAt([{at, to, pace?, whole?}], t, {holy})`
(src/engine/motion/Turn.ts) returns `yaw`, `bodyYaw`, `lookX` and `blink` (pass it as `eyesClosed`) for the rig's true turnaround. `whole: true`
= the feet turn too (walking off, turning his back). Holy figures: 1.25× slower, no blink snap.

## Checks (every draft with people)
- `ArmRealismTest` pages 0–2 and `MannerismTest` pages 0–3 (`node tools/stills_jobs.mjs …`) when you change any of this.
- Full-size stills of every shot: shoulders lift on raised arms? hands at the sides at rest? no twins? no forearm X?
- `npx tsx tools/qa_arm_targets.ts` for new explicit targets (always with `elbowsAtSides`).
- `python tools/qa_motion.py draft.mp4` — no pops when a mannerism starts or ends.
- New motion idea? Measure it first: `python tools/mocap_curves.py report` / `reach` / `compare` (CMU data in
  `assets/mocap/cmu/`, git-ignored).

## References
- `references/MANNERISM_LIBRARY.md` — every mannerism: what it means, who does it, targets, durations, holy-safe.
- `references/GESTURE_TIMING.md` — gesture phases, timing, space, asymmetry, the measured numbers.
- `references/ARMS_FROM_THE_VIEWER.md` — shoulders, rest, elbows, foreshortening, arms behind the back, the blessing
  hand, hand size by framing, what the 2D rig cannot do (and the work-arounds).

## 2026-12-19 STORY POSES + THE HERO MOMENT (Ultra T14, opt-in)
- The big story actions (open arms, an embrace, pointing in accusation, falling to the knees, looking back, shielding the
  eyes, lifting a child, washing feet, anointing, carrying a beam, the prayer postures) are on a shelf:
  `src/engine/acting/StoryPoses.ts` (38 poses, 27 with a holy version). `poseById(id)` + `<StoryScene>` or `storyAt()`.
  Start a pose `poseHit(pose)` seconds before its word so the EXTREME lands on the word.
- Read every new pose as a BLACK SHAPE: `python tools/qa_silhouette.py --render`. On this big-headed figure only arms and
  things held well clear of the body read; raised hands go 165+ units wide; never two mirrored hands by accident.
- A `quiet` pose (read from the face) is framed MCU or closer.
- One HERO MOMENT per video, planned at script time: `src/engine/acting/HeroMoment.ts` (`checkHero`, `heroCamera`,
  `heroSound`). Film it on a phone and run `/act-it-out` when the action can be acted.
- Guide, rules and limits: `docs/research/ULTRA_2026-12/14b_ACTING_BUILD.md`; pose cards with timings:
  `docs/research/ULTRA_2026-12/14_ACTING_RESEARCH.md` section 4.
