# Waiting text for `.claude/skills/apostolic-shorts/LESSONS.md` (the app blocks writes under `.claude/`)

**DONE 2026-12-29.** The owner said yes and this section is at the end of the lessons file. The hand rules are also, in short form, in `.claude/skills/real-hands/SKILL.md` section 5. Kept as the record.

Add this section at the end of the lessons file when the owner says yes. The same four rules are already in
`docs/rules/CORRECTIONS_LOG.md` (2026-12-29), so they are in force now.

## 2026-12-29: faith2 (the second version of the faith video), what the build taught

- A SLOW PUSH-IN IS CHECKED AT ALL FOUR EDGES, FIRST AND LAST FRAME (faith2, the blind review of draft 10). Two faults were my own
  transform: a card slid off the left edge because the push-in turned about the right edge of the picture, and a flat dark strip stood at the
  top of a night shot because the picture was enlarged about a point above it. Three of five reviewers saw the first, two the second. The rule:
  whenever a finished shot is scaled or moved as a whole, look at its first and last frame at full size, at every edge, before the render.
- THE ANSWER'S OWN WORDS ARE CLEAR OF THE PHONE'S BUTTONS (faith2). In the last picture the word "alone." of "not by faith alone."
  lay under the like button, and the full check said so only in a long list. The rule: the words of the LAST picture and of the question at
  frame 0 are measured against the phone numbers by hand (x 90 to 870 from y 640 down) before the first full draft, as the hook's words are.
- A LABEL WAITS FOR THE ACTION IT WOULD COVER, AND NEVER SITS ON HAIR (faith2). A tag stood over the gift while it fell, a quote
  mark touched the reader's hair, and a card stood on a preacher's head. The rule: a label comes in after the moving thing has passed its
  place, and every label is looked at against every head in its shot at full size; on a holy figure there is clear wall between the two.
- WHEN A PICTURE'S MOMENT MOVES, ITS SOUND MOVES WITH IT (faith2). The red strike-through was brought forward a third of a second;
  its scratch sound was still on the old word. The rule: after any change to WHEN something is seen, open the sound plan for that thing in
  the same edit, export it again and mix again.
- THE SKIN ENDS WHERE THE INK LINE ENDS (faith2; found by the two blind hand reviewers, not by Claude). On the open palms a sliver of skin colour
  lay outside the black line at the ball of the thumb: an earlier fix had moved the ink line and left the coloured shape under it where it
  was. Both reviewers saw it; Claude had looked at the same sheets and passed it. The rule: when a hand's outline is redrawn, its fill is
  redrawn from the SAME curve in the same edit, and the edge is looked at enlarged three times against a dark and a light ground.
- A MOVING HAND NEVER PASSES UNDER ITS OWN ELBOW (faith2; both blind hand reviewers). When the hungry man's hand left the door, its straight path
  to his chest ran right under the elbow: for four frames the forearm had no length and the hand seemed to hang from the sleeve. The rule:
  a hand that travels is given an arc, the frames in the MIDDLE of the move are looked at as stills, and the forearm is as long there as
  at both ends.
- THE ROOT OF A CLOSE-UP HAND IS LOOKED AT WHEREVER IT COMES INTO THE FRAME (faith2; one blind reviewer). The thumb that lays a picture on
  the table had a short stretch with no ink line at its root. In four of five shots the root was out of the frame; in the fifth it was in.
  The rule: a drawn hand that is reused is checked in EVERY shot at the edge of the frame where it enters, not only at its working tip.
- AN OLD PRINT SHOWN AS PROOF IS A PICTURE, AND THE PHONE CHECK IS TOLD SO (faith2). The phone check failed on the tiny side notes of
  the 1522 page (8 to 14 px under the buttons on small iPhones). Two things were done. The page was made smaller and moved left, so its
  main text is clear on every iPhone. And the check gained an opt-in list, `docs/<video>/phone_prints.json`: words read inside a named old
  print are reported as a row to look at, with the reason, and no longer as a failure. No list, no change. The English beside the print is
  still checked like every other word.
- A LABEL'S BOX IS AS WIDE AS ITS WORDS (faith2). The phone check measured the name under the portrait by its box, which was the full
  width of the picture, and failed it under the buttons although the letters were 300 px away. The rule: a centred label gets `x` and `w`
  that fit its words, so the measured box is the box the viewer sees.
- THE SIX PROOFS ARE RUN BEFORE THE HAND GATE, NOT AFTER (faith2). The six proofs were first run on draft 15, after two blind hand
  reviewers had finished. Row 5 failed on three small things (a two-line caption whose box ended 5 px too low, one long word 2 px under
  the caption floor of 60, card headings tagged as key words at 40 px). Fixing them made a new file, and the hand gate is tied to the file,
  so it had to be built again. The rule: on every draft the cheap picture checks (six proofs, phone, text size, stray frames) run and
  pass FIRST; the hand gate and its two reviewers come last, on the file that will be delivered.
- A WORD'S ROLE IS WHAT IT DOES IN THE PICTURE (faith2). In version 2 the card headings LUTHER: and PAUL: and the note NO WORD HERE were
  tagged as key words, so the size check asked 60 px of them; they are labels on a card whose key words (ALONE, THROUGH FAITH, BY FAITH)
  stand large beside them. They are tagged as labels again, as in the first cut, at 40 px (the phone check asks 39 on the smallest
  iPhone). The rule: tag a word by its job (the one word the shot turns on is the key; the name on a card is a label), then size it to
  that job's floor; never tag upward to make a word count, never downward to pass a check.
- A HAND WHOSE OWNER IS OUT OF THE FRAME IS HIS NEAR HAND, THUMB TOWARD HIS OWN ARM (faith2, the first second). The hand that pushes the door in the opening was drawn as the householder's RIGHT hand reaching across his body: back of the hand, fingers up,
  thumb pointing away from the sleeve. It was possible for a real arm, and I passed it twice. Two blind hand reviewers, in two separate rounds, read
  it as a hand with the thumb on the wrong side, because the body it belongs to is not in the picture and the nearest face is another man's. It is
  now his LEFT hand (the one nearer the door): fingers along the line of the forearm, thumb up, sleeve behind it. The rule: when only an arm is in
  the frame, draw the hand a viewer would guess (the near hand, in line with its forearm, thumb on the side of its own arm). A hand that needs the
  unseen body to be explained is drawn wrong for the viewer, even when anatomy allows it. And: a hand two reviewers name in two rounds is changed,
  not explained a second time.
- A THUMB LAID OVER A THING RUNS OUT INTO THE HAND (faith2, the bread). The thumb on top of the loaf was a closed shape with two thick ink lines that stopped side by side in the middle of the hand. Both blind
  reviewers of draft 17 named it ("laid on top", "its lines stop dead"). In version 2 the root of that thumb fades into the hand's skin and each ink
  line thins to a point (ThumbSoft in src/faith/FaithDoor.tsx; the first cut keeps the old drawing). The rule: an ink line that ends inside a
  body ends in a point, never in a blunt round cap, and the part it belongs to has no hard edge where it joins.
- WHERE A FINGER MEETS THE PALM THE INK IS ONE LINE (faith2, the hand laid on the page). In the close hand the palm's skin shape covered half of the index finger's ink line for a short stretch below the finger's base, and the palm's
  own ink line began a little lower: a break of a few pixels and a small step, at the right edge of the picture. One blind reviewer saw it. With
  `joined` the palm's line now runs on up over the finger's line. The rule: where two outline paths meet, one of them overlaps the other by more
  than the line is wide, in the same direction. Check every such meeting place of a close-up hand at six times its size.
- THE WHOLE LIST OF THE TEXT CHECK IS READ, AND BEFORE THE HAND GATE (faith2). The six proofs print three text rows at a time. After three were fixed (draft 16), three others took their place; the full list
  (python tools/qa_text_size.py out/qa/<Comp>_probe.json) had eight. Fixed in draft 17: the two quote cards were 2 px under the floor for a verse
  and for its reference (now 49 px and 38 px type); the two answer cards on the table reached under the button column (now 740 px wide, 64 px type);
  and a verse with its own reference on ONE card is one thing to read, so both carry one group name (data-g), as the kit's cards already did. The
  rule: run the full text check on the first probe of a draft, fix every FAIL row in one pass, and only then cut the hand sheets.
- A NEW RENDER GETS NEW HAND REVIEWERS (faith2). Draft 15 passed the hand gate. Drafts 17 and 18 changed only words, and it was tempting to carry the two reviews over, since the hands were the
  same drawings. Fresh reviewers on draft 17 named three things the reviewers of draft 15 had passed (the door hand, the bread thumb, a break in an
  ink line). The rule: the reviews of the hand gate are never carried from one file to the next. Every delivered file has its own two blind
  reviewers, and what they name is opened at full size before any mark is written.
- TWO OLDER CHECKS LEARN WHAT THE NEWER ONES KNOW (faith2; the checks, not the video). (1) tools/qa_ui_zone.py failed on the words of Luther's 1522 page, which the phone check already treats as a picture shown as proof: it now takes
  --prints docs/<video>/phone_prints.json (tools/qa_all.py passes it when the file exists) and reports those words as one row to look at. No file:
  nothing changes; its self-test passes (9 of 9). (2) tools/qa_all.py ran the sound check without SCORE=1, so the people-made music failed the
  "sustained tones" row: docs/<video>/music.md now counts as a score, like score_prompt.txt. With it the sound check passes (-14.0 LUFS, true peak
  -1.9 dBTP, no digital silence).
