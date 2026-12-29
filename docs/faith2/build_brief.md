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
Wanted, NOT downloaded (each needs the owner's yes with file name, source and size):
- Luther's own letter of 1530 where he says the word is not in the Greek: Wikimedia Commons has 13 scans,
  "File:Sendbrief vom Dolmetschen, Martin Luther, 01.jpg" to "13.jpg" (public domain, 3508 x 2479, 0.83 to 1.45 MB
  each). Scan 01 is 0.87 MB and is probably the title page (not yet seen). Which scan holds the sentence is not yet known. Use: an evidence card behind Luther's face, his sentence in
  plain English in front.
- A Greek copy of Paul's own line: Papyrus 40 (Heidelberg, P. Heid. Inv. G 645), 3rd century, the side holding Romans
  3:26 to 4:8. Commons: "File:Heidelberg, Universität Heidelberg, Institut für Papyrologie Ms P. Heid. Inv. G 645
  (Papyrus 40) Plate 1 — Fragments a & b verso Romans 3, 26–4, 8.jpg", public domain, 2664 x 2143, 3.42 MB. It is a
  fragment: LOOK before claiming which words are on it. Label it A COPY OF PAUL'S LETTER, FROM THE 200s; the readable
  proof stays the typeset Greek line with the empty box. Never call it "the oldest".
