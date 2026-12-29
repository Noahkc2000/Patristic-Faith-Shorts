# faith, second cut ("faith2"): the build brief (2026-12-28)

The owner asked for the faith video to reach 85 to 90 and up for clarity, a VERY ENGAGING opening, the new camera
plan, real photos where they make it clearer, and every hand right. The first cut (`out/faith/faith_final.mp4`, v19)
stays as it is until this one is finished. It was not uploaded.

## What is done (before any recording)
- Script v2: `docs/faith2/script_human.md` (303 words, about 1:57). Script rule: PASS. Claims: 100/100 (43 rows).
- Clarity on the script, four trios of strangers who only heard it (`docs/faith2/clarity/r1` ... and the last round
  beside it): 85 with a wall, 91 with a wall, 94, 90. The last number is on the exact words to record. No wall.
- The older script scorer (`qa_script.py --christian --length 118`): 72 of 100, one row failing (S8: lines 2 and 8 name
  no picture in the voice). Named, not fixed: line 2 is the hook he picked, line 8 is the question the video turns on,
  and the script rule forbids the voice to describe its own picture. Both lines have a picture in the plan.

## Order of the build once the voice is here
1. `tools/stt.py` -> `tools/tighten_vo.py` -> `tools/qa_pacing.py`; new word file; every scene starts from a spoken phrase.
2. THE OPENING FIRST (seconds 0 to 2.5). Three versions of the first-second event, strips side by side, honest verdict.
   The first cut's opening was judged GOOD five times, never VERY ENGAGING: "the push is small, and the question on
   screen already says faith alone is not enough, so the hidden word surprises less than it could."
   Ideas to draw: (a) a THUMB covers one word of the line; the page reads "...AND BY FAITH ALONE"; at 1 s the thumb
   slides and NOT is under it (the hidden word is the event, and the last shot is the same thumb: the loop);
   (b) the page is being TORN along the line between NOT and BY FAITH ALONE, and the tear stops; (c) a pen is already
   writing ALONE into a printed line, wet ink, at frame 0, and a second hand lays the Greek line over it with a gap.
   The question on screen must not give the answer away: try WHO ADDED "ALONE"? and WHAT'S UNDER THE THUMB?
   against WHY ISN'T FAITH ALONE ENOUGH? (the instant-question check decides).
3. New or changed shots (the rest is re-timed only):
   - the gloss beat: notes RIGHT WITH GOD and WHAT WE DO unfold beside the two words (one thing to read at a time);
   - Luther's fear, one line; "another Bible writer": Paul named on the scroll;
   - "Paul wrote in Greek": the Greek line with an empty dashed box where the word would stand; the 1522 page beside it;
   - Luther's face close, his own words on a card, and under it HIS REASON: IT GIVES THE SENSE;
   - the two cards EARNED BY GOOD WORKS (struck through) / GIVEN SO WE DO GOOD over the open hands and the bread;
   - the ribbon of years to ABOUT 390, 1,100 YEARS BEFORE LUTHER, landing on Chrysostom already speaking;
   - Luther's desk again, the same hand and quill, tag LUTHER: REAL FAITH DOES GOOD, his own words on the card;
   - NEW: the hungry man close as his hands close round the bread, his face lifts into light from above (no figure);
   - the last shot: the thumb slides off NOT. Hard cut into frame 0.
4. Camera: `python tools/camera_pick.py plan faith2`, corrected by eye, `python tools/qa_cine.py plan faith2` 80 or more.
   The first cut stood or crept 92 % of the time and had one close face. Wanted here: three heights, two close faces
   (Luther, the hungry man), one named sequence at the door (knock / wish / shut), the fast camera only on the witness.
5. Plan clarity: `docs/faith2/clarity_plan.json`, `python tools/qa_clarity.py plan faith2` 85 or more, before scene code.
6. Draft, then: the hand gate (below), six strangers on the draft (85 or more, no wall), one blind review, master.

## Rows of the first cut that still failed, to fix in this build
- Six things to read at 0:30 (two at most). - Warm-only colour, one family 68 to 71 % (three looks, none over 60 %).
- The first cut leaves the opening's subject. - Change cadence 84 of 100.

## Hands: what the first run of the hand gate found on v19 (115 hands, two blind reviewers)
Both reviewers named these. Each is opened at full size and fixed in the rebuild; the gate must PASS on the new draft.
- 0:09, the man in the red jumper behind the reader: his hand sits on his chest with no forearm (reads as a hand
  growing from the elbow).
- 0:00 to 0:11, the reader's big hand on the Bible: the gaps between the fingers end in square cuts, a nick at the
  first knuckle. This is the opening: it is redrawn there anyway, against a real photo of a hand on a book.
- 0:52, the hungry man's hanging fist: a lumpy block, no fingers to count.
- 0:58, a square flap of cloak cuts across a hand and cuff.
- 1:21, the householder's hanging hand: no thumb to be seen.
- 1:08 and 1:21, the thumb on the bread looks stuck on (open line ends at its root).
- Not a fault, answered: the small hanging hands of the people seen from behind at 1:04 and 1:15 have the thumb toward
  the body. That is the owner's rule for a hanging hand, and at 45 px no palm or back is drawn.
- 35 to 39 pictures showed no hand at the centre (hidden behind bodies). The tool now lets a reviewer say "not seen",
  and such a hand must be marked HIDDEN with what hides it.

## Real images
Have (public domain, `docs/faith/images.md`): Luther by Cranach, 1528; the 1522 page with "alleyn".
Downloaded 2026-12-28 on his yes, looked at, recorded in `docs/faith2/images.md`:
- Papyrus 40 (3rd century, a Greek copy of Romans; this side Romans 3:26 to 4:8): `public/faith2/real/papyrus40_rom3_26.jpg`.
  Shot: on "But Paul wrote in Greek" the torn papyrus slides in on a dark card, tag A COPY OF PAUL'S LETTER, FROM THE
  200s; then our typeset Greek line rises in front of it with the empty dashed box. Two things to read at most.
- Scan 01 of Luther's 1530 letter turned out to be the plain cover: not used. The title page is scan 02 (0.99 MB):
  it needs his yes. Shot, if yes: the title page behind Luther's close face on "Luther admitted it", tag LUTHER'S OWN
  LETTER, 1530, his sentence in plain English in front.


## Added 2026-12-28, late: the plan stage is done on paper (before any scene code)

- `docs/faith2/camera_plan.json`: 42 shots, written by hand from the beat sheet. `python tools/camera_pick.py check faith2`: PASS. `python tools/qa_cine.py plan faith2`: 93/100 (a plan from words; it has seen no picture). Do NOT run `camera_pick.py plan faith2 --force`.
- `docs/faith2/clarity_plan.json`: 34 pictures, one for every line (some lines have two). The LABELS in it are the newest: where this brief or an older note says another label, the clarity plan wins.
- `docs/faith2/cards.md`: WHEN / WHERE / WHO, with a table of everything that is new in v2.
- Real papers lie on the READER'S TABLE (today), laid there by her hand: never on a wall, never in Luther's room.
- The ending changed after the plan test: see cards.md, "The ending". The word ALONE no longer lifts off Luther's page.
- Paul's verse card (B07) keeps the whole verse, with "justified by faith" large and lit and the rest small: one stranger stumbled on "works of the law", and it stays for fairness to Paul and to Luther.

## Added 2026-12-28, night: what the plan test changed (six rounds of strangers), and the scores

**Scores, all before any scene code.** Script by ear: 93/100, no wall. Picture plan with the voice: 96/100, no wall. Picture plan with the
sound-off trio counted in: 92/100, and ONE wall that is named, not hidden: with the sound off, all three strangers stop for about a second
when Luther comes back ("whose side is he on?"). Every one of them ends with the right meaning. Four different pictures and labels were
tried for that moment; with the voice only 1 of 3 still pauses there. It is tested again on the draft, where the rule stays: 85 or more and no wall.
Camera plan: 94/100. Story 88, ledger 100, question 100, script rule PASS.

**The spoken script changed in ONE place (he has not recorded yet).** Old: "Long before Luther, the preacher John Chrysostom said faith
alone isn't 'sufficient to salvation'." New, two lines: "That warning is old." and "Long before Luther, a famous preacher said faith alone
isn't 'sufficient to salvation'." Why: five strangers of six needed a second to see why the video went back to an old preacher, and a child
could not hold a fourth hard name. His name stays on screen. 306 words, about 119 s. The paste file is `voiceover/scripts/faith2.txt`.

**Picture changes from the test (all in `clarity_plan.json`, `camera_plan.json`, `beats.md`, `cards.md`):**
1. The ending. Three of three said the old ending showed the OPPOSITE of its line. Now: the warm table (the fed man breathes, FAITH over
   them), then the shut door of the first night with FAITH ALONE on it and the window going dark, then a split frame: the breathing table
   beside the same table frozen and grey, under FAITH THAT DOES NOTHING. The word no longer lifts off Luther's page.
2. Luther's fear: scales in his shadow that never come level, NEVER ENOUGH, and a shaft of light he keeps out of. The tag is LUTHER, 1522 (not "in hiding").
3. Paul's card shows only the three words the voice reads: "...justified by faith...".
4. Under Luther's admission: HIS REASON: IT MADE THE MEANING CLEAR: NOBODY EARNS IT (ledger row 17, read again in his letter).
5. The papyrus has big plain words beside it: PAUL WROTE IN GREEK.
6. JAMES AGREES: a hand lays James's letter on Paul's, one stack.
7. EVEN THE DEMONS BELIEVE stands with JAMES 2:19.
8. The jump back in time: a ribbon of years from Luther's small portrait to a church door, with FAITH ALONE: NOT ENOUGH sliding back along it.
9. Luther's return: his first sheet is kept, not crossed out; a clean sheet beside it; the line LUTHER'S 'ALONE' NEVER MEANT 'DOES NOTHING'.
   In the edit, 0.4 to 0.5 s of room tone goes in after "And Luther?" while his face is held.
10. The bread given: the card reads JESUS: "...you did it to me." · MATTHEW 25:40.

The builders of the two plan files are not in the repo (they were scratch scripts): edit the JSON files directly from here on.
