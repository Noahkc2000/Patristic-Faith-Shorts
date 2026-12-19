# T15 — People touching people and things (build guide)

Date: 2026-12-19. Channel: Christian (Lampstand). Everything here is **opt-in**. Finished videos are not changed.

Research behind it: `15_CONTACT_RESEARCH.md` (72 sources; real timings for 14 kinds of contact).

## 1. What was wrong before

Hands were placed with numbers typed by eye. Nothing knew that a hand was *supposed* to be on a cup, a shoulder or a
rope. So when the body breathed, leaned or took a step, the hand drifted off its object, and nothing warned us.

## 2. The idea

**The thing is placed first. The hand is worked out from the thing.**

Each interaction is a small plan that says, for every moment: where each body is, where the thing is, and which hand
is ON which point. The rig then solves each arm to that point, through the body's own lean, bend, sink, breath and
acting. A hand that is "held" is on its point exactly, every frame.

When a point is too far, the plan does not stretch the arm. It moves the feet, bends the hips or leans the body.

## 3. The sixteen interactions (`src/engine/contact/Touch.ts`)

| Name | What it shows | Real timing used |
|---|---|---|
| `giveCup` | handing over a cup | giver carries 1.15 s, receiver reaches 0.95 s, both hold 0.5 s (measured) |
| `giveJar` | handing over a full jar | palm under the base, both hold about 1.1 s, receiver sinks (estimate) |
| `embrace` | the father and the son (Luke 15:20) | arms open before they meet, held 3 s (measured) |
| `leadBlind` | leading a blind man (Mark 8:23) | hand rides the guide's shoulder, half a step behind |
| `liftUp` | lifted by the right hand (Acts 3:7) | pull first, rise follows, hands stay locked until he stands |
| `support` | holding up a weak man | hand against his ribs, his hand on the helper's shoulder, in step |
| `carryTwo` | two men carrying a man on his mat (Mark 2:3) | arms straight, out of step |
| `pushBlock` | pushing a heavy block | the lean arrives before the block moves; short steps |
| `pullRope` | pulling a load by a rope | rope goes tight first, then he leans back and walks backward |
| `pour` | pouring water into a basin (John 13:5) | one hand lifts, one steers; tips back before it is full |
| `eatDrink` | drinking and eating | cup to mouth 1.15 s, set down slowly, fingers open after it stands |
| `write` | writing with a reed pen | board on the knee, pen dips for ink |
| `openDoor` | opening a door | door opens only as fast as he walks into it |
| `rollStone` | rolling the stone (Mark 16:3) | rocked loose, then rolled, hand over hand on the rim |
| `haulNet` | hauling a net (John 21:11) | rope moves only while a closed hand moves |
| `row` | rowing (Mark 6:48) | 24 strokes a minute: short hard drive, longer easy recovery |

Every one has the phases the task asked for: approach, contact, load transfer, release.

## 4. How to use one in a video

```tsx
import {giveCup} from '../engine/contact/Touch';
import {TouchScene} from '../engine/contact/TouchStage';

<TouchScene touch={giveCup} t={seconds} x={540} groundY={1500} k={0.9}
            looks={{giver: lampLook(MARTHA), receiver: lampLook(TRAVELLER)}}
            holy={{receiver: true}} />
```

`t` is seconds since the interaction starts. `k` is the size (1 = rig units are pixels). To build a NEW interaction,
copy the nearest one in `Touch.ts` and change the bodies, the thing's path and the hand points. Then run the two checks
in section 6 before you look at a picture.

Lower-level pieces, if a scene needs its own drawing: `<BodyActor poseAdd={…} handsAt={…} armsOnly>` (new props),
`life.handsGround` on Person, and `actorXf()` in `MotionLibrary.ts` (the same body maths the drawing uses).

## 5. Rules learned (the hard way)

1. **Each hand stays on its own side.** The leading hand reaches about 20 to 240 units ahead of the body's centre. The
   far hand reaches only to the centre line. Asking the far hand to go further was the cause of 11 of the first 16
   failures.
2. **Right on the centre line the arm flips.** A hand point within about 20 units of the centre line made the arm jump
   for a few frames (the pusher's upper hand). Keep held points clearly on the hand's own side.
3. **Two people need about 380 to 440 units between their feet,** or one head covers the other face. Heads are wider
   than shoulders in this style. Use a small bow from the hips to close the gap, never long arms.
4. **A thing held in two hands in front of the body** only works when it overlaps the body. For a hand-over, each
   person shows one palm under the thing and the far arm goes round the far side (drawn behind the body).
5. **Lean arrives with the hands.** If the body leans in after the hands are already on the block, the chest travels
   over the hands and the points leave reach. Let the body fall onto its hands during the reach.
6. **A big acting slump eats reach.** The `exhaustion` face drops the whole body about 35 units. The maths test does not
   see acting; the picture check does. For a held contact use a face-only expression (`sad`, `concern`, `determined`).
7. **A supporting hand must stay in view.** A hand fully under the arm it holds reads as no hand at all. Put it on the
   ribs just below.
9. **Passing the numbers is not enough: look.** Pushing the block and rolling the stone passed every check with both
   palms on the stone, yet in the picture the palms sat on the man's own chest and he seemed to hug himself. A hand
   that works must be drawn clear of the body's outline (120 units or more ahead of the centre line).
8. **Pinned hands now follow the acting.** `life.handsGround` takes the hand back through breath, sway and the acting
   layer's rise, slump and lean, so the body can act while the hand stays put.

## 6. The checks

```
npx tsx tools/qa_contact.ts                      # maths: every held hand is within reach, no jumps (16 interactions)
GL=angle node tools/probe_scene.mjs TouchTest --every 1 --props '{"page":0}' --out out/qa/TouchTest_p0_probe.json
npx tsx tools/qa_contact.ts out/qa/TouchTest_p0_probe.json     # picture: gap and slip of every held hand
```

Name probe files `…_probe.json`. The rig audit writes its report beside the probe and will overwrite a file with any
other name.

Results on 2026-12-19:

| Check | Result |
|---|---|
| Maths self-test | PASS, 16 of 16, worst gap 1.1 units |
| Picture check, all 6 pages, every frame | PASS, 28 of 28 visible held contacts, worst gap 0.8 units, worst slip 0.41 units a frame |
| Finger counter (11 key frames, then 4 after the fixes) | PASS after two fixes (a hidden helper hand, a half-hidden hand in the hug) |
| Rig audit | 0 real FAIL. It reports a seated or kneeling figure as "another person in front of the face"; that is the audit misreading a body drawn in two halves, and the faces are clear in the pictures. The man who walks through the door is hidden by the wall on purpose. |
| Golden frames (finished videos) | PASS, 68 identical, on two full runs. A first run reported one changed frame and did not name it in the part of the log I kept; no code changed between that run and the two that passed. |
| Other self-tests | motion library 0 FAIL, locomotion 48 of 48, faces all pass |

## 7. Limits, said plainly

- **The figures are drawn from the front.** A true side view would make hand-overs, hugs and carrying read better, and
  would let two hands meet in front of the body. That needs the turned view (T05), which waits for the owner's yes.
- **The hug shows hands on the partner's chest side,** because we see each person's front. It reads as a hug, not as a
  correct back view.
- **Pushing and rolling show ONE palm.** The near palm is seen on the block or the rim; the far arm is drawn behind
  the body and is not checked. Rolling the stone is one man; stage a helper on the far side.
- **Rowing shows one oar and one visible hand.** The far hand is behind the body and is not checked.
- **The door is a storybook door** in a wall that faces us; the man passes behind the wall beside it.
- **Lowering a body, a cast net, reclining at table and a plug-shaped tomb stone** are in the research but not built.
- **The rig audit's false alarm** on two-part bodies (sitting, kneeling) is old and still there.
- Kneeling is still the both-knees sink from T13; the lame man kneels, he does not sit on the ground.
- The research says scribes wrote on the knee or a board, not at a desk. `write` follows that. The older desk layout in
  CLAUDE.md (2026-12-05) is left as it is.

## 8. Files

- `src/engine/contact/Touch.ts` — the interactions and the maths (`auditTouch`)
- `src/engine/contact/TouchStage.tsx` — `TouchScene`, `TouchActor`, the drawn things
- `src/engine/contact/TouchTest.tsx` — QA sheet `TouchTest` (pages 0–5)
- `tools/qa_contact.ts` — the two checks
- Small additions to shared files (defaults unchanged): `Person.tsx` (`life.handsGround`), `BodyActions.tsx`
  (`poseAdd`, `handsAt`, `armsOnly`), `MotionLibrary.ts` (`actorXf`), `FacialActingController.tsx` (pinned hands follow
  the acting), `tools/qa_fingers.py` (skips the new contact marks)
