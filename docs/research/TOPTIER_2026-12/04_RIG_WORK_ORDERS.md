# People area: work orders for the shared rig (written 2026-12-24, night)

Nothing here is built. The shared rig may not change while another session builds a video from this folder.
Each order is one sitting. Line numbers are those of tonight; the code words in quotes find the place if lines move.

**For every order**

1. Wait until no video is being built or rendered from this folder.
2. Before the change: `GL=angle node tools/qa_golden.mjs` must print PASS.
3. Build the change behind a NEW switch that is off by default. Say in the comment: opt-in, date, test comp.
4. Render the test comp and look at it at full size.
5. After the change: the golden check must print PASS again. Then `node tools/qa_rig.mjs --self-test`.
6. A change of LOOK goes on `LAMPSTAND_PENDING` (`src/engine/Lampstand.tsx` line 316) and waits for the owner's yes.

**In this order:** 1, 2, 3, 4 first. They repair faults or guard what is there. 5 to 9 wait for a video that needs them.

---

## Order 1. The golden check gets the newest videos and the waiting looks

- **Why.** The golden check holds no still of Goliath V4, Daniel, the furnace, Nicholas or Cana. It holds none of the waiting looks. A rig edit could change them unseen. So this comes before any other order.
- **File.** `tools/qa_golden.mjs`, the list `VIDEOS` and the list `SHEETS`. No rig file.
- **Change.** Add to `VIDEOS`: `'GoliathVideoV4', 'DanielVideo', 'FurnaceVideo', 'NicholasVideo', 'CanaVideo'`.
  Add to `SHEETS`: `['TurnedStandTest', 30], ['TurnedStandTest', 90], ['PeopleUpgradeSheet', 30], ['PeopleUpgradeSheet', 130], ['PeopleUpgradeSheet', 230], ['PeopleUpgradeSheet', 330]`
  (pages 0 to 3 of the sheet: eyes, rest, shoes, limbs; one page is 100 frames).
- **Switch.** None needed.
- **Golden step.** First the old set must print PASS. Then store only the new ones:
  `GL=angle node tools/qa_golden.mjs --make --only GoliathVideoV4,DanielVideo,FurnaceVideo,NicholasVideo,CanaVideo,TurnedStandTest,PeopleUpgradeSheet`
  Then run the whole check once more. The old hashes in `qa/golden/manifest.json` must not change (`git diff`).

## Order 2. A hand with nothing to do goes back to a resting shape (planned touches)

- **Why.** In the touch planner a hand keeps the shape `open` before it reaches and after it lets go. With `palmOut` the hanging hand then shows its palm to the viewer, thumb outward. That is the owner's Nicholas v5 note. The new row THUMB-OUT finds it on `TouchTest` pages 2 and 4 (four rows, up to 5.2 s long).
- **File.** `src/engine/contact/TouchStage.tsx` line 41, in `TouchActor`: `handShape={a.shape} palmOut={a.palmOut}`. The shapes themselves are in `src/engine/contact/Touch.ts` (for example lines 352, 490, 562).
- **Change.** For a hand with no target (`a.hand.l` or `a.hand.r` is undefined) pass the shape `relaxed` and `palmOut` false. Do it for each side by itself.
- **Look out for.** The shape would change in one frame when the hand leaves the side. Change it a little later, when the target has left the hanging place, or use the timed `plan` of the hand model.
- **Switch.** `restShape?: boolean` on `TouchScene` (line 268), handed to `TouchActor`. Off by default, because `PhysicsTest` and `TouchTest` use it.
- **Test comp.** `TouchTest`, pages 2 and 4, with the switch on by a prop.
- **Proof.** Probe both pages with `--every 1`. `tools/qa_rig.mjs` prints no THUMB-OUT row. `npx tsx tools/qa_contact.ts` still passes.

## Order 3. A back-view hand that changes over by itself

- **Why.** From behind, a hand that reaches needs `mirror`. A hand that hangs must not have it. Today a scene sets one value for the whole shot. That made both Nicholas v5 faults (31.0 s and 37.5 s).
- **File.** `src/characters/Person.tsx` line 2914, `const gs = o.mirror ? -side : side`. The type is at the `trueHand` prop (search `mirror?: boolean`, twice in one line). The probe's `mirL` / `mirR` at lines 3383 and 3629 read the same value: record what was DRAWN.
- **Change.** Accept `mirror?: boolean | 'auto'`. With `'auto'`, and only with `back`, use the mirrored drawing when the hand is not hanging. Use the check's own numbers, with S the shoulder, H the hand and w the distance between the shoulders: it hangs when `H.y - S.y >= 0.72 w` and `|H.x - S.x| <= 0.4 w`.
- **Look out for.** The drawing changes in one frame at the change-over. Try to make it where the hand is seen edge-on (`roll` near 90 or -90), because there a left and a right hand look most alike. Not tried. If it pops, the order fails: leave the value to the scene.
- **Switch.** `trueHand={{r: {mirror: 'auto'}}}`. `true` and `false` stay as they are, to the pixel.
- **Test comp.** A new page of `HandJobsTest`: a man from behind raises each hand from the side to a push, a catch and a point, and lowers it.
- **Proof.** No THUMB-OUT and no BACK-VIEW row on the probe of that page. `python tools/qa_motion.py` finds no one-frame snap. Look at the frame of the change and its two neighbours at full size.

## Order 4. The probe records the shoes and the name of the thing in the hand

- **Why.** The owner asked for the same shoes in every drawing of a person, and for things that do not vanish at a cut. The new LOOK lines can compare robe, head covering and beard. They cannot see shoes, and they know only THAT a hand holds something, not what.
- **File.** `src/characters/Person.tsx`, the two `part="rig"` marks (lines 3383 and 3629). Add to `info`: `shoe: look.feet`, `him: look.himation`, `short: !!look.short`.
  For the thing's name: an optional word beside `hold` (`holdName?: {l?: string; r?: string}`), recorded as `nameL` and `nameR`. The kit's `heldKit(id)` in `src/props/kit` can fill it in.
- **Switch.** None needed: the marks are drawn only while the probe is on.
- **Then.** In `tools/qa_rig.mjs`, list `worn`: add `shoe` and `him`. In `carried`: compare the names when both are known. Add two self-test cases each way.
- **Test comp.** Any finished video, for example `NicholasVideo` (the father and Nicholas change place, coat and hood).
- **Golden step.** A normal render has no marks, so all stills must be identical.

## Order 5. Turned bodies: the faults that are left (only after a yes to look 3)

- **Why.** The second reviewer found a dark wedge on the crown of both veils. Long loose hair is a torn flap at 32 degrees. The back of a mantle comes into view in one step at 14 degrees.
- **Files.** `src/characters/Turnaround.ts`: `hairCut` (line 128) and `frontHair` below it. `src/characters/Person.tsx`: `backDrape` (line 2822), where it is drawn for a turned figure (line 3630), the inked band `ycb` (line 3566), and `yDr`, which turns the face opening of a cloth (line 2759).
- **Change, one at a time.** (a) The wedge: draw the crown of the cloth once, under both parts, or let front and back meet behind the crown line. (b) Loose hair: the far lock goes behind the cheek before 20 degrees and is not cut by a straight line. (c) The step: let `off` in `hairCut` grow over 8 to 18 degrees. The first try left a dark line beside the near arm at 11 to 13 degrees, so look there.
- **Switch.** Inside `yawStyle="clean"` only. `yaw` without it stays as it is.
- **Test comp.** `TurnedStandTest`. Look at 12, 14, 22, 32 and 42 degrees, and watch the slow turn.
- **Golden step.** `TurnaroundTest` (first pass) identical. `TurnedStandTest` is meant to change: look, then store it again.

## Order 6. The mouth: no flicker, and it closes a little late

- **Why.** A shape shorter than three frames reads as a flicker. A mouth stays open two or three frames after a phrase.
- **What is there already.** `minHold` in `src/engine/face/Coarticulation.ts` (line 77) can be set to 3 from a scene: `mouth: {cues, minHold: 3}`. It works only for the stepped mouth. The smooth mouth (`mouthAt`, line 139) reads the raw cues, so there the setting does nothing.
- **Change.** (a) New option `steady?: boolean`: `mouthAt` uses a cleaned list with closures kept. Do not hand it `refined`: that list is already moved 1.5 frames forward, and the smooth mouth has its own lead. (b) New option `tail?: number` in frames: after the last word of a phrase the jaw eases to closed instead of stopping at `inSpeech` (line 83).
- **Limit.** The mouth must be shut before another person speaks. M, B and P still close.
- **Switch.** `steady` and `tail` in the mouth plan. Off by default.
- **Test comp.** `FaceConversationTest`. Add cases to `npx tsx src/engine/face/qa_face.ts`.
- **When.** With the first video where a person speaks his own words close to the camera.

## Order 7. The listener's head follows the speaker's head

- **What is there already.** The listener already takes over the speaker's FEELING, weaker and 0.3 to 0.6 s later (`src/engine/face/Backchannel.ts` line 82). Only the head move is missing.
- **File.** `src/engine/face/Conversation.ts`, after the loop over `bc` (it ends just before `(P.au ?? []).forEach`).
- **Change.** For each big head move of the person who has the floor (`q.head`), give this listener the same move 0.6 s later at 0.35 of its strength. Skip it while he speaks himself. Turn left and right round when the two face each other. For a holy listener: nods only, at half of that.
- **Switch.** `mirrorHead?: boolean` on the party. Off by default.
- **Test comp.** `FaceConversationTest`. Add cases to `qa_face.ts`: late enough, weaker, never while speaking, never for a holy listener beyond a nod.
- **When.** With the first video that uses the conversation planner.

## Order 8. A kneel with the rig's own pose, in the person's own cloth

- **Why.** `pose="kneel"` draws a plain cloth below the hips. Stripes, a hem band or an outer robe stop there.
- **What to do today.** Use the drawn lap: `kneelSoft="dressed"` on `BodyActor` or `TouchScene`. It carries them on. So this order is needed only for a figure that cannot use `BodyActor`.
- **File.** The lap to copy from is `KneelLap`, `src/engine/BodyActions.tsx` line 68 (the parts under `'dressed'`). Move it to a small file of its own and call it from both places.
- **Switch.** `kneelCloth="dressed"` on the figure. Off by default.
- **Test comp.** `PeopleUpgradeSheet`, page 7 (both kneels side by side).

## Order 9. Clothes of the later periods

- **Why.** Most men of 1500 to 1950 are stand-ins today. They must stay far from the camera.
- **Files.** The garments: `src/characters/Person.tsx`, one opt-in look field each. The rules that use them: `src/characters/CastingLate.ts` (search `standIn(` and `near(`).
- **One sitting each, in this order.** (1) `coat`: a coat front with a collar over the trousers figure. (2) `breeches`: knee breeches with a coloured lower leg. (3) `head: 'brimHat'` and a close cap. (4) `trousers: 'narrow'`. (5) `hairStyle: 'tonsure'`: a real ring of hair.
- **Each time.** Make an object card first, from the period card in `src/lore/eras`. A hat wraps the skull and turns with the head. Then change that rule in `CastingLate.ts` from stand-in to near or true.
- **Test comp.** `CastSheet`, the later-period pages. Check: `npx tsx tools/qa_cast.ts`.
- **When.** Before the first video of such a period, never before.
