# THE SIX PROOFS: what every new Christian video shows before it is delivered (2026-12-21)

Owner, 2026-12-21: "add the prompt above you made for my next video into my christian channel skills and don't make it for a
specific video, but gather necessary skills from that prompt and give me the ones I need."

**Why this page exists.** On 2026-12-21 the two newest videos were read frame by frame and measured. Almost every fault in
them was already forbidden by a rule in some skill. The rules were written, not measured, so they were skipped. The
research (`docs/research/2026-12-21_GREAT_STORY_ANIMATION.md`) found the same: of fifteen craft practices that top studios
name, we already had fourteen in writing.

So this page adds no new theory. It picks the six things that most separate a directed animation from a cheap one, gives
each ONE number or ONE picture as proof, and puts all six in one block:

```
python tools/qa_six.py out/<video>_final.mp4 --name <video> --comp <Comp>
```

Paste that block into the delivery message. A proof that is not met is either fixed, or named with the reason it is right
for this story. Never silent.

**What these are and are not.** Proof 1 is about viewers staying. Proofs 2 to 6 are about the video LOOKING directed.
None of the six is proven on our channel to raise "stayed to watch" (six measured videos cannot prove anything). They are
the craft standard; the upload is the test. That is why most rows are WARN and not FAIL.

---

## 1. THE OPENING IS AN EVENT (not a label on a pose)

**The rule.** By 2 s a question is on screen or a gap word has been heard, and by 1 s something is happening in the world
that is not finished. A zoom, a label, a glint or a thing that only hangs there is not an event.

**Build it with.** `instant-question` (the question) · `swipe-stopper` `references/FIRST_2_DEVICES.md` (the gap, the event,
the 18 devices and their rotation) and `references/OPENING_GATE.md` (the gate) · the hook lab (five first frames, one pick).

**The proof.**
- `python tools/qa_opening.py <video> --name <video>`: the claim about what moves is checked against the pixels, and the
  strip of the first two seconds is judged by eye. Only the verdict VERY ENGAGING passes.
- `python tools/qa_event.py <video> --map out/qa/<video>_event_map.png`: the share of the frame the WORLD moves through by
  1 s and by 2 s, with the camera and the words taken out, and a picture of what moved. **Write the two numbers in the
  opener log beside the prediction.** They are a record, not a gate.

**Honest note.** On our six measured videos the size of the first-second movement does not go with viewers staying:
Joseph (70.3 %) swept 1.6 % of the frame, Forgive (59.1 %) swept 13.0 %. A close face whose eyes open is small in pixels
and large in meaning. So do not chase a bigger number. Chase an event a stranger can NAME with a verb, and log the number
so that after three more uploads we know.

**A WARN is fine when** the event is a face changing in close-up (small area by nature) and the by-eye verdict passes.

---

## 2. HANDS HAVE A JOB (nobody just stands)

**The rule.** In every shot the main person's hands do something the line is about: hold, point, reach, count, offer, work
the thing. The two arms never do the same thing. Hands clasped at the waist appear in ONE shot at most per video. A solemn
holy figure may be still; then the stillness is chosen and said, and another person or thing in the shot moves.

**Build it with.** `body-language` (mannerisms, `arms: 'real'`) · `tool-handling` and the hand planner
(`src/engine/hands/TwoHands.ts`: every hand that holds or touches comes from a plan) · the story-pose shelf
(`poseById`, 38 poses) · `face-acting` for what the face does while the hands rest.

**The proof.** `python tools/qa_acting.py out/qa/<Comp>_probe.json --say`
- **A1 idle hands:** the share of screen time in which the main person's hands hold nothing and hardly move. WARN over 40 %.
- **A2 clasped:** shots with both hands together at the waist. WARN over 1.
- Measured 2026-12-21: Cana v5 62 % and 4 shots (the frame sheet agreed). Goliath re-cut 24 % and 0.

**Write at script time:** in the shot table, one column "hands": what the main person's hands do in this shot. An empty
cell is a shot where somebody just stands.

---

## 3. NOT A SCHOOL PHOTO (shots differ in KIND)

**The rule.** At most a third of the shots are one person, centred, facing the lens, at eye level. The rest are a low or
a high angle chosen for its meaning, an over-the-shoulder, a close insert of hands or an object, or two people staged in
depth. Four shot sizes and three angles per video (the old rule, now counted).

**Build it with.** `shot-design` (coverage per beat, the camera language card) · the animatic (it already fails a plan
with fewer than four sizes and three angles) · hero sets (five saved angles per place) · `CameraStd.ts`.

**The proof.** `tools/qa_acting.py` **A3 school-photo shots** (WARN over a third) and **A4 front-on share** (info), plus
the camera plan row of `qa_all.py --comp`.

**Honest note.** In a NEW video a body can turn with `turned=` (stage 7, 2026-12-26): people who talk face each other, a
walker faces the way he goes. In finished videos every BODY faces the lens and only heads turn. That is why about half of
their screen time reads front-on. Over-the-shoulder shots, back views, inserts, and people placed at different depths
still help in both.

---

## 4. THE COLOUR CHANGES (three looks or more)

**The rule.** A video has three to five acts that differ in hour, place, weather, light or costume. No colour family holds
more than 60 % of the colour. A grade alone does not count.

**Build it with.** `src/engine/light/ColourScript.ts` at SCRIPT time (`checkColourScript`, saved as
`docs/<video>/colour_script.json`) · `painted-light` · the landscape engine's hour and season · one "thought room" in a
cool colour when the story is all sunlit stone (Cana's guess room).

**The proof.** `python tools/qa_hue.py <video> --script docs/<video>/colour_script.json --strict --barcode out.png`.
It is already a FAIL row in `qa_all.py`. Look at the barcode: if it is one colour from end to end, so is the video.

**Why it matters more than it seems.** The channel's grid and the Shorts shelf show many of our frames side by side. Five
tan videos in a row read as one video.

---

## 5. FEW WORDS AT ONCE

**The rule.** Besides the caption, never more than two fresh things to read. A table, a ledger or a verse card is ONE
thing; a heading above it and a verse reference under it are two more. Text never lies on a face, and never under
YouTube's buttons.

**Build it with.** the words kit (`src/engine/words/WordsKit.tsx`): every label has its own `at` and goes quiet when two
newer ones have come.

**The proof.** `python tools/qa_text_size.py out/qa/<Comp>_probe.json` rows TWO, FACE, SAFE, SIZE. It only sees kit text:
a video that draws its own words is not checked, so use the kit.

---

## 6. THE PEOPLE BELONG IN THE PLACE

**The rule.** Every figure stands inside the shot's ONE light plan (`<Lit plan at>`), with a floor shadow, at a size that
agrees with everyone else on that floor. The set behind them is sharp enough to read. A face changes when the story
changes: each shot names its face cue.

**Build it with.** `src/engine/light` (approved 2026-12-20) · `face-acting` (`conversation()`, the 14 story beats, a
reaction 0.2 s after the word that causes it) · `staging-logic` · `scene-detail`.

**The proof.** `qa_six.py` counts light plans, `<Lit>` wrappers, hand-set lights (must be none) and face plans. Then by
eye on the 2-second sheet: a shadow under every figure, no head against a busy line, and the face is not the same in
every frame of the sheet.

---

## Also at script time (the story, not the picture)

Added from the same research. They live in `retention-script`; they are listed here so one page holds the whole standard.

- **A WANT AND A STAKE.** By about 8 s the viewer knows who wants what, and what is lost if they fail. Our scripts explain
  well and often have nobody who wants anything. Even an explainer has one: the hosts who have run out of wine, the father
  who cannot pay. (Pixar's story rules; craft consensus.)
- **HOLD, THEN SNAP.** "Something changes every 1.5 to 3 s" does not mean a slow drift on every shot. The change can be a
  held picture that ends in a fast move. One held beat and one fast beat next to each other read stronger than two
  medium ones. Plan at least one hold-then-snap per video, usually into the turn.

---

## The prompt (for the owner to paste; no video is named in it)

```
New Christian video: <idea>. Follow the build checklist (python tools/checklist.py <video>) and load instant-question,
swipe-stopper and channel-vision first. Do not build new tools or skills in this session.

This video shows the SIX PROOFS (.claude/skills/apostolic-shorts/references/SIX_PROOFS.md). Plan for them at script time:
give the shot table a "hands" column and a "face" column, write the colour script before any scene code, and write the
want and the stake in one line each.

When the draft is rendered run:  python tools/qa_six.py <draft.mp4> --name <video> --comp <Comp>
Fix what can be fixed. Then give me: the six-proofs block, the 2-second sheet with YouTube's cover zones drawn on, the
colour barcode, the scores, and a "Caught and fixed" list. Tell me plainly which of the six were not fully met and why.
Change ONE thing about the opening compared with the last video and log the prediction before you build.
```

---

## When NOT to improve

- A finished video is uploaded, not polished again. A re-cut that changes five things teaches nothing about any of them.
- A proof that is a WARN for a reason you can say in one sentence is done.
- When a video passes 70 % "stayed to watch", keep its opening device family for the next two videos and change something else.
- No new skill or tool is written inside a video session. Write the lesson into the matching skill after the upload.
