# Body motion — what was added and why (plain English, 2026-12-16)

## The short version
Our characters could stand, walk, blink, breathe and gesture, but they could not really **kneel, sit down, bow, fall on their
face, get back up, turn round, stumble, hug, hand something over or carry things**. Scenes faked those with a head tilt or by
sliding a standing person down. Now there is a **Motion Library**: about 50 named actions you can line up on the words of the
script, the way a director says "walk in… stop… kneel… bow to the ground".

```tsx
<BodyActor look={MAGUS} … plan={[{at: T.came, do: 'walk', style: 'procession'}, {at: T.came + 1.6, do: 'stop'},
                                    {at: T.knelt, do: 'kneelDown'}, {at: T.worshipped, do: 'prostrate'}]} />
```

Old videos are not changed: everything new is switched on only where a scene uses it (checked: an old walking frame renders
identically before and after).

## What I found in our recent videos (audit of Christmas, Wise Men, Hell)
1. **People mostly stand straight, face the camera and keep their arms at their sides.** No kneeling, sitting or bowing.
2. **The Wise Men "bow" on "they fell down and worshipped Him" is only a head tilt** — the verse says they fell to the ground.
3. **Feet slide** when the magi walk in (the body glides at a changing speed while the legs step at a fixed speed), and
   **the feet snap** on the last frame when walking switches off.
4. Groups stand in a row doing the same thing (the magi; the saved/lost figures in Hell).

## The top upgrades (in order of how much they will show)
1. **Real kneeling, bowing and prostration** — the body bends at the hips; the robe folds to the floor; hands go to the
   thighs or the ground. Made for Matthew 2:11, the publican, Gethsemane, the woman at Jesus' feet, prayer scenes.
2. **Walk styles** — normal, brisk, stroll, elder, weary, grief, procession, cautious, limp, burdened, run, and the
   cross-bearer's walk — plus a proper **stop** (no more sliding or snapping feet).
3. **Sitting down and standing up the way people really do** (lean forward first, then push up — slower for elders).
4. **Two-person actions** — embrace, give and receive (with a little pause where the object changes hands), laying hands on
   someone's head, breaking bread, washing feet.
5. **Strong emotions in the whole body** — collapse in grief (the knees simply give), weeping with hands to the face, a
   startled step back, awe, a jump for joy. Holy figures automatically get the dignified versions (no stumbling, no jumping,
   no squash; Christ "falters" to one knee instead of tripping).
6. **Carrying and work** — beam on the shoulder, jar on the head, basket in front, child on the arm; rowing, hauling a net,
   digging, sweeping, kneading.
7. **Crowds and animals** — reactions that ripple through a crowd, people walking in file, a donkey's 4-beat walk, a camel's
   pace (both legs on one side together), dove flight.

## Arms: the old problem, fixed at the source
The owner's biggest complaint has been arms bending the wrong way. The cause, measured: our cartoon arm can reach at most
189 units **and can't come closer than about 97 units to its own shoulder** (the elbow can only fold so far). Hands placed
inside that ring, or paths that cut straight past the shoulder, made the elbow flip or the hand jump. Every action now
keeps its hands inside the ring and moves them on curves that go round the shoulder, at speeds set by how far they travel.
A checker (`npx tsx tools/qa_motion_library.ts`) tests every action every frame: **0 failures**.

## How it was checked
- `tools/qa_motion_library.ts` — every hand reachable, no hand faster than 40 units a frame, no elbow above the shoulder.
- `MotionLibrarySheet` — every action at start / 25 / 50 / 75 / 100 %, looked at full size; fixes made: no arms crossing in
  an X while weeping (owner rule), raised arms clear the big head, a dig stroke beside the shoulder not in front of the face,
  small bows lean the whole body (no seam across Christ's himation), wrists above the floor when bowing to the ground.
- `MotionLibraryTest` clip → `tools/qa_motion.py`: PASS (no pops, no snaps, nothing frozen).

## Limits to know
- Our characters are drawn from the front, so bows read best in a 3/4 view (`turn` 0.6–0.8); in a deep 3/4 bow a small step
  can show at the back of the robe — check the still. Prostration stops at about 52°.
- With the big cartoon head, hands can't go above the head — "arms raised" ends beside it, in a V.
- Two-person actions need the partner placed where the `target` says (an embrace with nobody there looks like hugging oneself).

Details for building scenes: `.claude/skills/animation-physics/references/08_MOTION_LIBRARY.md`.
