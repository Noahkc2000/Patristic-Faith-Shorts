# 14b · Acting: story poses and one hero moment per video (what was built)

Ultra Upgrade task T14, 2026-12-19. Research: `14_ACTING_RESEARCH.md` (135 sources). Everything here is OPT-IN. No finished
video changed (golden frames: 69 identical).

## 1. What this is, in plain words

Two things were missing.

1. **Poses that tell the story.** The rig could gesture, walk and touch things, but there was no shelf of the big story
   actions (a father's open arms, falling to the knees, pointing in accusation, lifting a child). Each video invented them
   again, and nobody checked whether they could be read as a plain black shape.
2. **One moment that gets film-level care.** Every video had its key action played at the same level as everything else.
   Now there is a written recipe for one "hero moment" per video, with a check, and a worked example.

## 2. The story pose library

`src/engine/acting/StoryPoses.ts`: **38 poses, 27 of them with a version for holy figures.**

| Group | Poses |
|---|---|
| Meeting | welcomeArms, embraceHold, accuse, beckon, kneelBeforeFather, blessChild, layHands, doubtReach, giftKneel |
| Shock and grief | fallToKnees, lookBack, recoil, shieldEyes, tearGarment, weep, coverMouth, struckDown, riseHealed, beatBreast |
| Joy and prayer | danceJoy, orans, handsLifted, eyesLifted, kneelPray, headBowed, prostrate |
| Wonder | commandStill, sinking, dropStone |
| Work and care | washFeet, anoint, carryBeam, breakBread, liftChild, lambOnShoulders, sowSeed, castNet, drawWater |

Every pose is one THOUGHT ("He is home!", "I am not worthy.") and has:

- a **wind-up** key (the small move the opposite way), the **extreme** key, and a **timing** (wind-up, go, overshoot, hold, back);
- which part **leads** (eyes, chest, hips, hands);
- a face for the wind-up and a face for the extreme (only names the rig really has; the self-test checks);
- a **holy version**: the same, slower and smaller (`'same'`), a calmer key of its own, another pose to use instead
  (`{use: 'orans'}`), or `false` (never on a holy figure: recoil, tearing a garment, beating the breast, being struck down);
- flags: `symmetric` (both hands alike on purpose), `handsOnBody`, `quiet` (see section 4), `partner`, things it needs,
  `unseen` (a hand out of sight on purpose), `armsOver` (hands grip something drawn in front of the body).

### How to use a pose in a scene

```tsx
import {poseById, poseHit} from '../engine/acting/StoryPoses';
import {StoryScene} from '../engine/acting/StoryStage';

const P = poseById('welcomeArms');
// the EXTREME lands poseHit(P) seconds after the pose starts: start it that long before the word
<StoryScene pose={P} t={t - (T.home - poseHit(P))} x={540} groundY={1500} k={0.9} look={lampLook(FATHER)} hold={2.4} />
// a holy figure: add `holy` (the calmer version is picked by itself; a pose with holy: false draws nothing new)
```

For a scene with its own set and cast, use the numbers directly: `storyAt(pose, t, {holy, hold})` gives the body state,
hand shapes and face for that moment; feed it to `BodyActor poseAdd` (as `StoryStage.tsx` does).

Sheets: comp `StoryPoseSheet` (`page`, `holy`, `at: 'play' | 'extreme' | 'windup'`, `sil` for black shapes, `only` for
one pose big). Finished pictures: `out/ultra/t14/final/`.

## 3. The checks

| Check | Command | What it looks at | Result today |
|---|---|---|---|
| Pose self-test | `npx tsx tools/qa_poses.ts` | reach, a hand on the face, holy rules, wind-up 2-22 frames, hold of 14+ frames, overshoot, pops, face names, twins (two hands mirrored within 30 units), at least one hand clear of the body, a quiet pose names a face | PASS, 0 fail, 0 warn |
| Silhouette test | `python tools/qa_silhouette.py --render` (add `--holy`) | renders every pose as a black shape on the SAME person and measures how different it is from standing at rest, from every other pose and from its own mirror | PASS, 0 fail, 6 warn (ordinary); PASS, 0 fail, 6 warn (holy) |
| Proof the silhouette test bites | `python tools/qa_silhouette.py --strict` | ignores the "quiet" marks | FAIL, 8 (as it should) |
| Rig audit | probe + `qa_rig.mjs` on each sheet page | elbows, crossed arms, things over faces | 0 FAIL on 5 pages |
| Finger counter | `qa_fingers.mjs` on each sheet page | covered hands, mittens | 0 FAIL, 3 WARN |
| Hero plan | `npx tsx tools/qa_poses.ts --hero` | the worked hero moment against the recipe; and the published version of the same shot, which must fail | PASS (the published shot: 6 FAIL) |

Two checkers were improved on the way:

- **Rig audit**: a body that bends at the hips is drawn as three parts in one place. The audit took the parts for "another
  person standing in front of the face" and failed every kneel. It now knows they are one person (`tools/qa_rig.mjs`).
- **Finger counter**: it failed hands that are out of sight ON PURPOSE. A hand the rig puts behind the body now says so
  itself, and a scene can declare one with an `unseen` mark (round a back, under water, inside a bag). Findings now carry
  their position in the picture (`at 485,472`) so they can be found on a sheet of many figures.

## 4. What the silhouette test taught (rules)

1. **This figure is a big head on a column.** In black, only what stands well clear of the body reads. A hand in front of
   the chest or the face is invisible. Plain area overlap is useless (head and trunk swamp it), so thin parts (arms, held
   things) count six times.
2. **Raised hands go wide**: at least 165 units from the centre line, or they merge with the head.
3. **Some poses can only be read from the face.** They are marked `quiet`: looking back, tearing a garment, a hand over the
   mouth, beating the breast, eyes lifted, head bowed, quiet weeping. Rule: **a quiet pose is framed medium close-up or
   closer, never in a wide shot.** The sheet prints this under each one.
4. **Twins are the default mistake.** Two hands doing the same thing mirror each other unless one is moved on purpose.
   The self-test fails any pair within 30 units that is not marked `symmetric`.
5. **A kneel seen from the front only looks short.** Turn the figure (side or three-quarter) so the drop reads, and give
   the hands something to do away from the body on the way down.
6. **Compare poses on one person.** Different robes and beards change the black shape more than the pose does.

## 5. The hero moment recipe

`src/engine/acting/HeroMoment.ts` holds it as data and a check (`checkHero`), the sound build (`heroSound`) and the camera
keys (`heroCamera`). One per video. Pick the single action the story turns on.

**Shape (75 to 150 frames, 6 to 12 % of the video):**

| Part | Share | What happens |
|---|---|---|
| Set-up and wind-up | 30-40 % | the person SEES (eyes first, the head 2-4 frames later; holy figures 4-6), a held breath, a small move the opposite way |
| Action | 10-25 % (a slow reverent action may take up to 32 %) | the move itself, on an arc, the hips leading the big moves |
| Settle | 8-15 % | parts arrive one after another (body, head, hands, cloth), never on the same frame |
| Held result | 22-40 %, at least 24 frames | the picture the viewer takes away; it keeps breathing |

**Steps to build one:**

1. **Read the text for the order of events.** (Matthew 2:11: they fell down, THEN they opened the gifts.)
2. **Reference.** For a body action you can act yourself, film it on a phone and run `/act-it-out`
   (`tools/ref_motion.py`): it gives real timing and arcs. Otherwise take the timing from the pose card in
   `14_ACTING_RESEARCH.md` section 4.
3. **Keys first, in black.** Wind-up, extreme, settled. If the extreme does not read as a black shape, restage before animating.
4. **Breakdowns.** At least four keys or breakdowns a second through the action. Each breakdown decides which part leads.
5. **Arcs and overlap.** No straight hand paths. Hips, then chest, then head, then hands, then cloth, 2 to 4 frames apart.
6. **A second person never moves with the first.** At least 6 frames later and a different way (the first kneels, the
   second bows). A witness reacts 6 to 10 frames after the contact.
7. **Camera.** Cut into the shot at least 14 frames before the action. Creep in 2-4 % during the wind-up. ARRIVE 2 to 4
   frames before the extreme, then only breathe. No cut for 20 frames after.
8. **Sound.** 8 to 16 frames of near-silence before the action (ambience and score down 10 dB or more, room tone kept).
   The action's own sound starts ON the contact frame, never early (1 frame late at most; a tail of 3). No bass hit on
   this channel: a real recording of what is seen.
9. **Check.** Write the plan as a `HeroPlan` and run `checkHero`. Then render and look.

## 6. The worked example (the before/after clip)

Scene: the wise men enter the house (wise men video, shot S5, Matthew 2:11). Same set, same cast, same Mary and Child.
Comp `HeroMomentTest`. Clip: `out/ultra/t14/clips/hero_before_after.mp4`.

| | Before (as published) | After |
|---|---|---|
| Length | 85 frames | 150 frames |
| What they do | step in, stop, tip their heads | he SEES the Child (eyes, then head), breathes in and draws the gift to his chest, sinks to his knees, bows; then lifts his eyes, opens the lid and offers it |
| The second man | nods on the same frame | sees 4 frames later, bows 24 frames later, a different way |
| The Child | no reaction | looks down at the gift 8 frames after the knees land |
| Staging | the two men overlap; gifts in front of their own bodies | the hero is nearest the Child with clear floor in front; the gift ends in clear space between them; three heads at three heights |
| Camera | punch-in that is still travelling at the nod | slow push that arrives 3 frames before the knees land, then breathes |
| Order in the text | gift shown before any bow | falls down first, THEN opens the gift |
| `checkHero` | 6 FAIL | PASS |

The published video is NOT changed. The longer version needs 2 more seconds of narration room; in a real video the hero
moment is planned at script time (a pause or a slow line is written for it).

Checks on the clip: rig audit 0 FAIL (1 WARN: the second man's face is partly behind the hero's cap, by design); no
one-frame jumps; motion check PASS (its two warnings are inside the published half).

## 7. Sample for the owner: bodies "on twos"

`out/ultra/t14/clips/stepped_AB.mp4`: the same hero moment twice, side by side. Left: smooth (every frame new). Right:
each body drawing held for two frames while the camera stays smooth (the hand-drawn film look). This is a LOOK change.
It is OFF and stays off until the owner picks.

## 8. Limits (honest list)

- **Front-drawn figures.** The big story actions that read best in profile (prostration, falling to the knees, an embrace)
  are drawn in the rig's side-ish view. True profile needs the turned views (T05, waiting for the owner's yes).
- **liftChild** is a one-hand lift at the child's side (the far hand cannot reach). **washFeet**: the hand is near the
  foot, not clearly around the ankle. **shieldEyes**: the hand sits beside the brow (the rig cannot reach the forehead).
  **riseHealed** reads as general joy.
- **A kneeling figure in an open mantle** shows a small step at the hips where the two body parts meet (the robe pools
  10 % wider below). Seen in the worked example at full size.
- **The holy sheet uses one model (Christ's look) for every pose.** "Holy" also means saints and angels: pick only the
  poses that fit the person and the text.
- **Silhouette limits are estimates** set against what could be read by eye on this rig, not published numbers.
- **Finger counter false alarm**: a cream-coloured jar on a palm is read as skin ("mitten") in the worked example.
- Not built: stoning poses, the kiss of greeting, reclining at table, carrying a body, a full dance cycle.
- No sound was mixed for the clip; the sound build is in `heroSound()` as a cue list for the mix.

## 9. Files

| File | What |
|---|---|
| `src/engine/acting/StoryPoses.ts` | the 38 poses, `storyAt`, `poseHit`, `keysOf`, `auditPoses` |
| `src/engine/acting/StoryStage.tsx` | `StoryScene`: draws a pose with its partner and things |
| `src/engine/acting/StoryPoseSheet.tsx` | comp `StoryPoseSheet` |
| `src/engine/acting/HeroMoment.ts` | the recipe: `HeroPlan`, `checkHero`, `heroBeats`, `heroSound`, `heroCamera`, `MAGI_HERO` |
| `src/engine/acting/HeroMomentTest.tsx` | comp `HeroMomentTest` (before / after / stepped sample) |
| `tools/qa_poses.ts` | pose self-test, `--hero`, `--list` |
| `tools/qa_silhouette.py` | the silhouette test |
| `tools/qa_rig.mjs`, `tools/qa_fingers.py`, `src/engine/qa/RigProbe.tsx`, `src/characters/Person.tsx` (probe info only) | the two checker fixes |
| `src/wisemen/WmScenes.tsx` | three names exported so the test can reuse the set and cast (no drawing change) |
