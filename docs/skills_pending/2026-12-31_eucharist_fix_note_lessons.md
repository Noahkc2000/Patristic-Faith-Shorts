# ADDED 2026-12-31 (the owner's yes: "Yes, add them"): lessons from his fix note on the Eucharist video

Both texts below are now in their skill files, word for word. This page is kept as the record.
The same lessons are already in `docs/rules/CORRECTIONS_LOG.md` (four lines dated 2026-12-31).

The sentence to send: **"Yes. Add the Eucharist fix-note lessons to .claude/skills/apostolic-shorts/LESSONS.md and .claude/skills/real-hands/SKILL.md."**

## 1. Add at the end of `.claude/skills/apostolic-shorts/LESSONS.md`

```
- THE EUCHARIST FIX NOTE (the owner, 2026-12-31: "have his hand lined up with the line he is writing on"; "receiving it
  into their hand not ... balanced on their crossed arms"; "it just kind of looks like it has mistakes or wasn't
  finished"). (1) A hand that writes, draws, cuts or pours: measure where the tool's TIP lands in the picture, set the
  wrist from that, and uncover what appears with a clip that ends at the tip. The other hand never lies over it.
  (2) Whoever is given something reaches for it: the waiting pose is held until the giving hand arrives, then one hand
  goes out, cupped, and the thing lies IN it. Nothing is ever balanced on crossed arms or on the wrists. (3) A prop
  seen close for a second gets its parts, the shot's outline weight and one look at full size: things in a box stand
  INSIDE it, behind its front wall. (4) A hand larger than its sleeve reads as a stump laid on the sleeve: draw the
  sleeve's end over the wrist (the rig's `extra` draws over the arms; `sleeveEnd` in src/eucharist/EuchShotsC.tsx is a
  model; keep it SHORT, about 17 units, or its corner stands out past the arm as a loose flap). (5) A hand that lies across the chest hides its own sleeve behind the other arm and leaves a dark cuff alone:
  keep it on its own side. (6) A veil's hanging end cuts a hand that stops behind it: end the reach past it.
  (7) A hand added to the hand gate by hand gets a box as big as the HAND (a close hand is 400 px or more): a 100 px box
  showed two reviewers one thumbnail and nothing else. (8) A pose the owner asked for that the people check fails
  (arms crossed on the chest) is told to the check: `node tools/qa_rig.mjs <probe> --meant "FOREARM-CROSS@81.0-82.6=why"`.
```

## 2. Add at the end of section 10 of `.claude/skills/real-hands/SKILL.md`

```
- A HAND LARGER THAN ITS SLEEVE READS AS A STUMP (2026-12-31, two blind reviewers at high sureness on the reader's
  fists). When `size` is above about 1.15 on a hand that grips, draw the end of the sleeve OVER the wrist: the rig's
  `extra` is drawn after the arms and gets the solved hand points (`sleeveEnd` in `src/eucharist/EuchShotsC.tsx`).
- A GIVEN THING IS TAKEN IN A HAND HELD OUT (the owner, 2026-12-31). Arms stay crossed until the giving hand arrives;
  then one cupped hand goes out and the thing lies in its hollow (hold at about `translate(-15 -11)` for a cupped
  right hand), the giver's hand aimed at that hollow. Never a thing laid on crossed arms or sitting up on the wrists:
  a cloth with bread lies IN the hollow of the two cupped hands (the hold's origin is the WRIST: with the fingers
  toward us the thing goes about 30 units down from it: at 44 it hid the fingers), the heels of the hands above it and
  the fingers, with their lines, below.
- THE PEN'S POINT IS MEASURED, NOT AIMED (the owner, 2026-12-31). The drawn point of a hand-drawn pen hand was 74 px
  above and 48 px beside the place the code aimed at. Measure it on two frames, then set the wrist from the point.
```
