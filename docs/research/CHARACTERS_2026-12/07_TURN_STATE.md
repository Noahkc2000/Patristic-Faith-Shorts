# Stage 7 (turned views): where the work stands

Kept current by the lead of stage 7 while working. Last update: 2026-12-26, after the SECOND repair round (the shoulder, then long hair from the side): finished and reported again.

## The owner's word

2026-12-26: "for this you have my yes to build or use turned views". Turned views may be built and used in NEW videos.
Finished videos never change.

## The one-line picture

A NEW opt-in way to draw a turned person is built: the "solid" turn. A person without the new word draws exactly as before.
You ask for it with `turned=` on `<LampRig>` (a word like `"right"` or an angle in degrees). NOT `facing`: that name was taken.

## Done

- Step 1, measured: the old turn of 7 people at 7 angles. Pictures: `out/characters/stage7/was/`.
- Step 2, research: `07_raw_turn_research.md` (long), `07_TURN_RESEARCH.md` (short, written).
- Step 3, built on the turned path only:
  - `src/characters/SolidTurn.ts` (new): the geometry. Body as cross-sections, arms, feet, head width, hairline, side beard, the words (`facingDeg`).
  - `src/characters/SolidBody.tsx` (new): draws the body, mantle, belt, legs and shoes. `solidCan(look)` says which clothes it can draw.
  - `src/characters/Person.tsx` (edited): everything behind `yawStyle === 'solid'`.
  - `src/engine/Lampstand.tsx` (edited): `turned`, `turnedHead` on `LampRig`; the head's own life under a turn.
- Step 4, movement (comps written, first clips rendered, NOT yet all looked at):
  - `src/sheets/stage7/TurnClips.tsx`: Stage7Turn, Stage7SideWalk, Stage7WalkAway, Stage7Talk, Stage7Hold, Stage7Crowd, Stage7Hall.
  - A depth walker's feet on the solid path (Person.tsx `solidFeet`, SolidTurn `solidFoot` with `sx`, `sy`).
  - Bare-legged walkers keep the knee legs of stage 2; their shoes now show a heel from behind (`solidShoe`).
- Step 5, easy asking:
  - `locoRig(f, {..., turned: true})` in `src/engine/motion/Locomotion.ts` (edited): the walker's angle from the way he goes.
  - `turnedFor(cam, place, facingDir)` and `followWalker({turned: true})` + `recipe.turnedAt(t)` in `src/engine/camera/Recipes.ts` (edited).
- Step 6, checks:
  - `src/characters/qa_turn.ts` (new): 15 checks, last run `RESULT: PASS (15 of 15 checks pass)`. It found a real fault: at exactly 180 degrees the hands were drawn with thumbs away from the body. Repaired.
  - `tools/qa_turn_frames.py` (new): finds a frame where a drawing jumps in a rendered clip. Self-test passes.

## Open right now

Last update: 2026-12-26, after the second repair round. **The stage is finished and reported.** Nothing is running. The
render lock is free. Nothing was committed or pushed.

The second repair round (allowed by the coordinator, two items only):
- ITEM 1, the shoulder of a turned person: the round cap is gone. Open shoulder, a mantle that hangs to a slanted hem,
  a short sleeve with no round end. Fresh eyes round 4: beside the old shoulder the new one was chosen in 18 of 21
  looks at 9 pairs; the old one was called the doll in 19 of 21; alone the new shoulder is still named in 4 of 5
  pictures, as a piece that is stuck on. One sheet: `out/characters/stage7/sheets/7_shoulder_was_now.png`.
- ITEM 2, long hair seen from the side: one mass with the head that lies on the nape and the back. Two fresh viewers
  still saw "a step" and "a slab".
- Last edit under `src/`: 08:57. After it: golden `RESULT: PASS — 103 identical (2 within rounding noise), 0 changed, 2 skipped, 11.8 min`;
  24 of 24 fast checks without an error; `qa_turn.ts` 17 of 17.
- Copies from before this round: `out/characters/stage7/work/before_round4/`. The stills of the round: `out/characters/stage7/r4/`.
- No third round: the stop rule.

The answer in two lines: the flat look is better, not solved. Fresh viewers picked the new drawing in 12 of 12 pairs and
read every facing right, and they named a fault in every picture (0 of 12 clean, before and after the repair round).

What was done, in order:
- Measured the old turned view (seven people, seven angles): `07_TURN_DIAGNOSIS.md`.
- Research: `07_TURN_RESEARCH.md`.
- Built the solid turn on the turned path only, the words (`turned=`, `turnedHead=`), the walker and camera helpers, the
  checks (`qa_turn.ts` 17 checks, `qa_turn_frames.py`, WALK-WAY in `qa_rig.mjs`).
- Fresh eyes round 1 (12 stills, 7 pairs), ONE repair round, round 2 (12 stills, 4 pairs), then one repair of a fault of
  my own (the near eye was dropped at 100 degrees; it now stays to about 106) and round 3 for the two pictures that
  changed. All answers: `07_fresh_eyes.md`.
- Last edit under `src/`: 07:36. After it: golden `RESULT: PASS — 103 identical (2 within rounding noise), 0 changed, 2 skipped, 11.7 min`
  (`out/characters/stage7/work/golden_final.log`); 24 of 24 fast checks without an error (`fast_checks_final.log`);
  `tools/checklist.py` byte for byte as before.
- Written: the report `07_TURN_REPORT.md`, a new last section in `docs/RULES_CURRENT.md` (and a short note on five older
  lines), a new part in `docs/decisions/PENDING_SWITCHES.md`, the skill text `07_skill_fixes/turn.fix.txt` (six blocks,
  NOT installed).

Open for whoever comes next:
- The mantle over a shoulder reads as a stiff flap to a stranger; short sleeves from behind as caps that are stuck on.
  A lifted far arm shows its shoulder on the chest (not touched).
- Long hair seen from the side: a step where it leaves the skull.
- The neck: named in 5 of the 5 last single pictures. A change of look for every person: it needs the owner's yes.
- Install the skill text and change the twelve old lines (report, section 9). Until then the skills say "turned bodies
  are OFF".
- The frame check names frames in the talk clip and the side walk clip that the OLD drawing has too (the acting engine
  and the walk plan). Nobody has looked into the acting engine's move there.

## Known limits (to say in the report)

- Clothes outside `solidCan` (soldier's armour, kilt, bishop, priest, modern clothes and others) keep the old squeezed body.
- The swaying stance (own-life weight shift) is off under a turn. Breath, blink and the small head life work.
- A turn-round on a depth route (`place`) is not built.
- 105 to 135 degrees is weak for everybody: a strip of cheek with no eye; a long beard is a strip by the cheek.
- The shoulder is open since the second repair round; a mantle over it can read as a stiff flap, and a lifted far arm shows its shoulder on the chest.
- Long hair seen from the side lies on the back as one mass with the head; a step shows where it leaves the skull.
- 40 to 70 degrees is weak for everyone: the far side of the face, the far edge of a veil and the far corner of a beard.
- Not repaired, named by fresh eyes: the tassel (it floats in the front drawing too), no neck (the style), the small wisp on the bald head (the front drawing's own).
- A jar held in TWO hands does not follow the turn (the jar is drawn at its front-view place).

## Files edited that existed before (copies from before the first edit: `out/characters/stage7/work/before/`)

`src/characters/Person.tsx`, `src/engine/Lampstand.tsx`, `src/engine/motion/Locomotion.ts`, `src/engine/camera/Recipes.ts`,
`src/sheets/stage5/CameraStage5.tsx` (one export line added, nothing else), `src/Root.tsx` (the stage 7 comps registered),
`tools/qa_rig.mjs` (the warning WALK-WAY), `docs/RULES_CURRENT.md` (a new last section, a note on five older lines),
`docs/decisions/PENDING_SWITCHES.md` (look 3 and a new part).

## How to render

- Stills: `GL=angle node tools/stills_lite.mjs src/sheets/stage7/index7.tsx <outDir> 1 <jobs.txt>` under `out/.render_lock`.
- Clips: `bash out/characters/stage7/work/render_clips.sh [all|plain|hall]` (it takes and frees the lock itself).
