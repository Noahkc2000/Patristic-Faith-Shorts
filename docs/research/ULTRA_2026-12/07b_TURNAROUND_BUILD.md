# 07b — True turnaround: what was built (Ultra T05, part 1)

Date: 2026-12-18/19. Research behind it: `07_TURNAROUND_RESEARCH.md`. Status: **built, opt-in, waiting for the owner's yes.**
Nothing changes in any finished video (see "Proof" below).

## 1. What it is, in plain words

Until now a character could only face the camera, turn the face a little (the "three-quarter" head), or show the plain back.
There was no side view, and no way to get from front to back without a jump.

Now there is ONE number, `yaw`, in degrees:

| yaw | what you see |
|---|---|
| 0 | front (exactly the old drawing) |
| 30 | three-quarter |
| 60 | nearly side-on: the far eye is gone, the nose starts to break the outline |
| 90 | true profile: one eye, nose, lips and chin on the outline, the ear in the middle of the head |
| 135 | three-quarter from behind: only the cheek and brow edge, the ear, the back of the hair or cloth |
| 180 | back (the old back drawing) |

Negative numbers turn the other way. Every angle in between works, so a person can turn smoothly.

A second number, `bodyYaw`, lets the body turn less than the head. That is how real people look at something: the head
goes most of the way and the chest follows about half. If you leave it out the body turns with the head.

```tsx
<LampRig … yaw={90} />                       // stands in profile
<LampRig … yaw={70} bodyYaw={30} />          // looks over the shoulder
const tr = turnAt([{at: 1.2, to: 70}, {at: 3, to: 0}], t);          // src/engine/motion/Turn.ts
<LampRig … yaw={tr.yaw} bodyYaw={tr.bodyYaw} lookX={tr.lookX} eyesClosed={tr.blink} />
```

## 2. How it works (for the next session)

It is NOT a set of separate drawings that swap. The research (§C) says professional cut-out rigs swap drawings at 60° and
at 90–135° and hide the swap in a blink. Our head is a ball, so one continuous model was possible and has no swap frame.

Files: `src/characters/Turnaround.ts` (all the geometry, pure functions) and the `yaw` branches in `src/characters/Person.tsx`.

**Head**
- The face (eyes, brows, nose, mouth, beard) is one group that slides toward the front edge and narrows (`faceTx`, `faceGx`).
- Each eye sits 30° round the ball from the nose, so its width is `cos(yaw ± 30°)`: the far eye is gone at 60°, the near
  eye is half width at 90° and gone at 120° (`yawEye`).
- The profile line (brow ridge, nose, lips, chin) GROWS out of the ball's own edge between 40° and 80° and sinks back
  between 100° and 136° (`profilePath`, 18 points blended from "ball" to "profile"). The front-view nose fades out as the
  outline nose grows.
- Hair and cloth: the back-view art is laid over the head and cut along the HAIRLINE, a line that travels across the ball
  as it turns (`hairCut`; short hair 84° round from the nose, long hair 76°, a headcloth 62°). The front-view hair is cut
  away on the far side and above the forehead (`frontHair`).
- Ears ride on the ball 100° round from the nose (`yawEars`): the near ear comes out from behind the head, sits in the
  middle of the head in profile and ends at the edge in the back view.
- Beard: slides and narrows with the face, the chin window closes in profile, gone by 132°.

**Body**
- Width: a chest is about 0.6 as deep as it is wide (research G1), so the body is drawn at `sqrt(cos² + 0.62²·sin²)` of
  its width: 1.00 / 0.93 / 0.73 / 0.62 at 0 / 30 / 60 / 90°.
- Arms: each solved arm is turned in 3D with the body. The missing depth is worked out from how much the bone is
  foreshortened in the front view (`yawArm`). In profile the arms hang at the middle of the body, and the far arm is drawn
  behind the body.
- Feet: closer together and longer toward the face side.
- Past 90° the body uses the back-view art (same as the old `back`).

**Timing** (`src/engine/motion/Turn.ts`, `turnAt`): eyes go first, the head 0.05 s later, the body later and slower; a
quick 90° head turn takes 0.32 s and a calm one 0.5 s (measured, research §D); the body makes about half of a look and all of
a "whole" turn; a blink covers the fast part of any turn over 33°; holy figures are 1.25× slower and do not blink-snap.

## 3. Proof

Sheets: `GL=angle node tools/stills_multi.mjs out/ultra/t05 1 'TurnaroundTest:30:{"page":0}' 'TurnaroundTest:31:{"page":1}'`
(page 0 = five people × six angles, page 1 = heads at twelve angles, page 2 = slow turn / quick look / two profile talkers,
page 3 = acted turns with `turnAt`).

| Check | Result (2026-12-19) |
|---|---|
| Finished videos unchanged (`GL=angle node tools/qa_golden.mjs`) | **PASS: 60 identical, 0 changed** (run after the last edit to Person.tsx) |
| Five people (Christ, bearded man, clean-shaven man, woman in a mantle, man in a headcloth) at 0/30/60/90/135/180° | looked at full size: each row reads as one person |
| Slow 180° turn, every frame (200 frames, 3 people): share of pixels that change frame to frame, looking for a frame more than 2× its neighbours | **0 pop frames** (first run found one: the far arm jumped behind the body at 142°; it now wipes behind gradually) |
| Acted turns (page 3, 200 frames, 4 people) | whole turn and holy turn: 0 pop frames; quick look: only the turn itself and its blink; look back over the shoulder: the fast frames of the turn (the face is covered by the mantle within about 10° near 130°) |
| Rig audit on the sheet (`probe_scene.mjs` + `qa_rig.mjs`) | PASS: 0 FAIL, 0 WARN (figures turned more than 25° are not judged for arms yet) |
| Profile speakers | the jaw, lower lip and beard move with speech and a dark gap opens between the lips; clear on a clean-shaven face, small on a bearded one |
| Type check | no errors |

"Caught and fixed" while building: hairline too far forward in profile (eye sat on it) · ear in the middle of the face at
30–48° · beard corner sticking out past the cheek · Christ's long hair hanging like a cape over the body in profile · far-side
hair and cloth staying on the face · a cloth end left as a sliver · the hair/cloth edge having no ink line · a notch in the
mantle under the chin near 130° · the far arm popping behind the body · eye width floor making the far eye pop off · the turn's
blink not reaching the rig.

## 4. What is still weak (honest list)

1. **The body's inside details flip at 90°.** The body art is the front drawing up to 90° and the back drawing after it,
   only made narrower. A sash or a mantle's edge jumps sides on that one frame. The outline does not jump. Fix needs
   per-garment side art (T07/T12, when the bodies are redrawn taller).
2. **A body in profile is a narrow front view**, not a drawn side view: no chest/back curve, no arm hanging in front of the
   hip line, a belt stays a straight band. It reads at Shorts size; it will not hold a close-up of a profile body.
3. **Walking in profile is not built.** The walk cycle still swings the legs for a front view. Do not use `yaw` near 90° on a
   walking figure yet (T13).
4. **Held props in turned views** are carried with the hand but are not turned themselves (a book stays flat to the camera).
5. **Hand thumb side** is not mirrored in the back view.
6. **Christ's forward lock of hair** is hidden past 150° rather than seen from behind.
7. **Crowns, turbans, helmets, the klobuk** turn only as far as their front and back art allows; check each on the sheet before use.
8. **`hang`, `layer="body"/"arms"`, kneeling and sitting** ignore `yaw` (the old front view is drawn).
9. The rig audit (`qa_rig.mjs`) skips the arm rules on figures turned more than 25°; turned arms are not judged yet.
10. **Lip sync in profile is small on bearded men** (the beard hides the jaw line; only the beard's drop and a small gap show).
11. **A full beard at 40–60°** ends in a pointed corner on the face side (the far half of the beard is cut along the jaw).
12. **A mantle or headcloth closes over the face within about 10° near 130°.** Smooth in a slow turn; in a fast turn it is 1–2 frames.
13. Gestures were only checked with resting arms and the `explain` pose. Check any other pose at the angle you use it.

## 5. Rules for using it now

- Conversations: two people at `yaw` ±50…70 facing each other reads far better than two front faces. True profile (±90)
  is for a deliberate two-shot or a walk-on, not for the speaker of a key line (the audience wants both eyes).
- Never hold a holy face in a back view while His words are spoken.
- A turn needs a reason and a word to land on (shot-design); use `turnAt` so the eyes lead.
- Keep `yaw` between about 75° and 105° off screen for medium close-ups until weakness 2 is fixed.
