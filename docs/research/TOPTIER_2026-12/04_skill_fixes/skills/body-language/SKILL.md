---
name: body-language
description: Christian channel (and any channel using the Person rig) — make people MOVE LIKE PEOPLE from the viewer's point of view - arms, shoulders, mannerisms and whole-body timing. Load it whenever a character stands, listens, waits, talks with their hands, reaches, points, blesses, turns to look, or stands in a group or crowd, and whenever the owner says arms, hands look awkward, stiff, robotic, "move how people move", mannerisms, body language, fidgeting, crowd looks frozen, or twins. Gives the measured numbers (CMU motion capture), the mannerism library and scheduler (src/engine/motion/Mannerisms.ts), real arms (`arms: 'real'` - shoulders that rise, rest hands at the sides, never mirror twins, `armsBehind`), fluid gestures (Gesture.ts `fluid/space/partial/asym/roll`), turn and reach timing (BodyTiming.ts), the QA pages ArmRealismTest + MannerismTest, and the rig-vs-mocap check. Works with animation-physics (physics), biomechanical-acting (timing rules) and face-acting (faces).
---

# Body language — people who move like people (mastery 2, 2026-12-17)

## WHAT TO DO (ten lines)
1. Switch on `arms: 'real'` with `elbowsAtSides` and `roundShoulders` (the one switch has them on). ("How to use it")
2. List who speaks, who listens, who waits. Nobody is a mirror image. (rule 1)
3. Give each listener a `mannerismPlan` with `busy` windows; `holy: true` where it applies. ("How to use it")
4. For a group use `groupMannerisms`, then `auditMannerisms` until it returns nothing. ("How to use it")
5. Plan the speaker's hands with `gesturePlan` (fluid, asym) on the stressed words. (references/GESTURE_TIMING.md)
6. A look that matters is a HEAD turn: `lookTurn`, so chest and hips follow by their measured share. ("Turning to look")
7. Reach with `reachAt` (0.5 to 0.9 s). ("How to use it")
8. A big story action comes from the pose shelf: `poseById`, started `poseHit` seconds early. (the 2026-12-19 section)
9. Plan one hero moment and pass `checkHero`. (the 2026-12-19 section)
10. Run `tools/qa_arm_targets.ts`, `tools/qa_silhouette.py`, `tools/qa_acting.py` and `tools/qa_motion.py`; look at full-size stills. ("Checks")

On every draft with a person, walk the one-page people card: `.claude/skills/animation-physics/references/PEOPLE_CARD.md`.
A rule written in several skills has ONE owner: `animation-physics/SKILL.md` "Who owns which rule (2026-12-24)".

Research, numbers and the audit: `docs/research/MASTERY_2026-12/02_ARMS_MANNERISMS_BODY.md`.
Everything here is OPT-IN. Old videos render exactly as before.

## The five rules
1. **Nobody is ever a mirror image.** Two hands are never at the same height, doing the same thing, on the same frame.
   Two people near each other never do the same mannerism at the same time.
2. **Shoulders belong to the arm.** When a hand goes above the chest the shoulder rises with it; when a hand crosses the
   body the shoulder comes forward. (`arms: 'real'` does it.)
3. SEE ALSO 2026-12-24 ("How people really stand, and rest attitudes" below: with the opt-in rest attitudes ONE hand may lie at the belt or in the fold of the mantle, never both and never floating in front): **Hands rest at the sides, not in front.** A relaxed standing person's hands hang beside the thighs, elbows a little
   bent, one hand a touch higher.
4. SEE ALSO 2026-12-24 ("How people really stand, and rest attitudes" below: a small self-touch every 8 to 20 s is right, but a real change of the supporting leg comes about every 30 s, so not inside a short shot): **Listeners are never statues.** Every person who is not speaking does a small self-touch or posture change every
   ~8–20 s, chosen by who they are (confident, nervous, thoughtful, humble, grieving …).
5. **One movement, not two.** Preparation flows into the stroke; a reach speeds up and slows down once (bell curve);
   a look turns eyes → head → chest → hips, each later and smaller.

## How to use it (code)
```tsx
// REPLACED 2026-12-24 (see real-hands/SKILL.md "2. How to switch it on"; a new video draws its people through <LampstandStyle>, which also sets the flesh look): style for every new video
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

## How people really stand, and rest attitudes (2026-12-24; the rest attitudes are opt-in until the owner says yes)
**What was counted.** Of 1,810 people watched standing in streets and queues, 1,423 had their weight on ONE leg and 387 on
both. One standing attitude lasted about 30 s (15 to 85 s by person), and 93 % lasted under a minute. Between changes the
trunk and legs are almost still, while head, eyes and hands go on moving (J. W. Smith, "The Act of Standing", early 1950s;
certain, as counted then). So: four standing people in five stand on one leg, left and right mixed; inside one shot of 3 to
5 s nobody changes leg unless the story asks; a body that sways all the time is false. When `stance` is approved, use it
as a HELD stance (`stance={[{at: 0, side}]}`, sides mixed across the group), not as a loop.

**Rest attitudes** (`<LampstandStyle rest="natural">`, or `<LampRig rest>` on one person; OFF until the owner's yes).
Arms that the scene leaves free (no `hands`, `hold`, named pose, walk or back view) take one of three attitudes by the
person's `seed`: `hang` (one hand in front of the thigh, the other at the side), `gather` (one hand lies on the robe at the
belt, the other hangs), `sling` (one hand lies in the fold of the mantle at the chest; only for a person who wears a
mantle). The hand that lies on the body shows its BACK. An attitude is held 12 to 20 s and changes over 0.9 s. Holy
figures only ever hang their arms. A mannerism starts from the attitude and returns to it. Code:
`src/engine/motion/RestAttitudes.ts`. Sheet: comp `PeopleUpgradeSheet` page 1. LIMITS: no fold of cloth is drawn under the
resting hand; two neighbours can pick the same attitude (give them different seeds and look); in a finished shot most arms
are typed by the scene, so the switch does little there; it is no substitute for giving a hand a job.

**The measure.** `python tools/qa_acting.py out/qa/<Comp>_probe.json` prints A5 TWIN ARMS: the share of screen time in which
a person's two free arms are mirror images (WARN over 50 %). Measured: Goliath re-cut 6 %, Nicholas 36 %, Cana 55 %, the
furnace 73 %. It also prints A6 EYES ON THE LENS (WARN over 60 %; it needs a probe made on or after 2026-12-24).

## Turning to look (Ultra T05, 2026-12-18 — opt-in until the owner says yes)
A person never turns as one stiff block. The eyes go first, the head follows about 0.05 s later, the chest and hips later
still and only about half as far (measured: chest 52 %, hips 42 % of the head's turn). A quick 90° head turn takes about
0.32 s, a calm one about 0.5 s; REPLACED 2026-12-24 (see biomechanical-acting/SKILL.md "1. Facial Muscle Physics & Micro-Expressions (FACS Timing Rules)"; 33° is the figure for a jump of the GAZE, a HEAD turn over 20° brings a blink): people blink on any turn over about 33°. `turnAt([{at, to, pace?, whole?}], t, {holy})`
(src/engine/motion/Turn.ts) returns `yaw`, `bodyYaw`, `lookX` and `blink` (pass it as `eyesClosed`) for the rig's true turnaround. `whole: true`
= the feet turn too (walking off, turning his back). Holy figures: 1.25× slower, no blink snap.

**A body that STANDS turned (2026-12-24, still waiting for the owner's yes with `yaw`).** The first pass of the turnaround
was built for a turn that passes THROUGH the angles. A person who stands and talks is HELD at 20 to 35 degrees, and there
the first pass freezes a wipe half-way: the far arm, cuff and hand are sliced by a straight line, a turned beard ends in a
straight cut, and the far edge of a veil or head cloth lies over the far eye. So `yaw` is always given WITH
`yawStyle="clean"` (`<LampRig yaw={28} yawStyle="clean">`). What it does: a far arm that hangs comes out from BEHIND the
body's own outline; a far arm whose hand is over the body (at the chest, at the belt, on a thing held in front) stays whole
IN FRONT; the beard's cut is a drawn curve; the face opening of the cloth turns with the head.
- A hand held forward of the far shoulder shows BEYOND the far edge of the chest (when the body is turned, forward is
  toward the far side). Fingers that peek out past a turned chest are right.
- Use it from 12 up to about 30 degrees. Under 12 a far arm that hangs is still half-way behind the body, cut by a
  straight inked edge: a person who stands turned is given 12 degrees or more. Long loose hair (Christ, a woman with her
  hair down) only up to about 20: at 32 the far lock is a loose flap. Past about 40 every head gets weaker (the far
  cheek, the far end of a head cloth).
- A person who TURNS while we watch passes two places where a part changes quickly: the far arm slides behind the body
  between 2 and 12 degrees, and the back of a mantle or head cloth comes into view on the near side in one frame at 14
  degrees (the first pass does the same). Start the turn on a cut or let it be quick (half a second for 30 degrees), and
  watch it at full speed AND frame by frame. A slow turn that is held in a close shot shows both.
- Look at every turned person at full size, and search the still for one-pixel lines (a row that differs from the row
  above while the rows above and below are equal): an inked copy drawn through a filter can leave one under a hand or
  across a belt. `clean` takes out the ones that were found. Proof page: comp `TurnedStandTest`.

## Checks (every draft with people)
- `ArmRealismTest` pages 0–2 and `MannerismTest` pages 0–3 (`node tools/stills_jobs.mjs …`) when you change any of this.
- Full-size stills of every shot: shoulders lift on raised arms? hands at the sides at rest? no twins? no forearm X?
- `npx tsx tools/qa_arm_targets.ts` for new explicit targets (always with `elbowsAtSides`).
- `python tools/qa_motion.py draft.mp4` — no pops when a mannerism starts or ends.
- `python tools/qa_acting.py out/qa/<Comp>_probe.json`: idle hands, clasped hands, TWIN ARMS (A5), EYES ON THE LENS (A6).
- `node tools/qa_rig.mjs out/qa/<Comp>_probe.json --evidence 8`: besides the elbow rows it now warns BOARD-TILT (a body
  tipped 14 degrees or more as one straight piece for 0.4 s), KNEEL-BOX, EMPTY-GRIP and BACK-VIEW (2026-12-24). Look at
  each picture; a WARN can be right for the story.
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

## HONEST LIMITS
- Folded arms cannot be drawn: the forearm is too short for the chest. (references/ARMS_FROM_THE_VIEWER.md)
- The chest cannot turn by itself; use the head turn and a small body shift, until `yaw` is approved. When it is: `yaw`
  with `yawStyle="clean"`, from 12 up to about 30 degrees, long loose hair up to about 20 (section "Turning to look").
- In `embrace` the near arm crosses the chest; `point` has little body behind it.
- An arm cannot point at the camera unless you give the elbow.
- Correct hands look small from far away, because the head is big.
- `stance`, `turnAt` and the rest attitudes wait for the owner's yes; `stance` is too heavy for crowds.
- None of this is proven to hold viewers. It is how a drawn person reads, checked on stills and sheets.
