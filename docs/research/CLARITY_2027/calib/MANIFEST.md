# Calibration, script stage: what is ready to run

Made 2026-12-28. Seven videos, sixteen sides, nothing skipped. No stranger has read anything yet, so every score is the COUNTED
part only (provisional). All paths are from the project folder. `calib/` = `docs/research/CLARITY_2027/calib/`.

- Each side has three prompts: `prompt_twelve_listen.md`, `prompt_never_listen.md`, `prompt_church_listen.md`. That is 48 prompts.
- Score a side again after its strangers have answered: `python tools/qa_clarity.py script <video> --script calib/<video>/<side>.txt --sheet
  calib/<video>/clarity.json --words none --answers calib/<video>/<side> --no-guard` (with the full `docs/research/CLARITY_2027/calib/` path).
- The prediction, the complaint and every later change are in `calib/<video>/NOTES.md`.

| Video | Side | Which | Text | Counted | Gates | Weakest point | Prompts | Answers folder |
|---|---|---|---|---|---|---|---|---|
| fig | v3 | unclear | `calib/fig/v3.txt` | 77 | 2 no WHY | comparisons and examples (4.0 of 7): a comparison has no link sentence | `out/clarity/fig/script_v3/prompt_twelve_listen.md` · `out/clarity/fig/script_v3/prompt_never_listen.md` · `out/clarity/fig/script_v3/prompt_church_listen.md` | `calib/fig/v3/` |
| fig | v4 | fixed | `calib/fig/v4.txt` | 91 | length inside its kind | plain, exact words (7.0 of 10): 3 word flags (see the map) | `out/clarity/fig/script_v4/prompt_twelve_listen.md` · `out/clarity/fig/script_v4/prompt_never_listen.md` · `out/clarity/fig/script_v4/prompt_church_listen.md` | `calib/fig/v4/` |
| unforgivable | v1 | unclear (1st) | `calib/unforgivable/v1.txt` | 78 | 2 no WHY; the answer is the last line | the chain: every why, no gap (3.2 of 6): 4 of 6 steps have no reason beside them | `out/clarity/unforgivable/script_v1/prompt_twelve_listen.md` · `out/clarity/unforgivable/script_v1/prompt_never_listen.md` · `out/clarity/unforgivable/script_v1/prompt_church_listen.md` | `calib/unforgivable/v1/` |
| unforgivable | v2 | unclear (2nd) | `calib/unforgivable/v2.txt` | 69 | 2 no WHY; the answer is the last line | plain, exact words (5.5 of 10): 5 word flags (see the map) | `out/clarity/unforgivable/script_v2/prompt_twelve_listen.md` · `out/clarity/unforgivable/script_v2/prompt_never_listen.md` · `out/clarity/unforgivable/script_v2/prompt_church_listen.md` | `calib/unforgivable/v2/` |
| unforgivable | v3 | unclear (3rd) | `calib/unforgivable/v3.txt` | 74 | 2 no WHY | plain, exact words (5.5 of 10): 5 word flags (see the map) | `out/clarity/unforgivable/script_v3/prompt_twelve_listen.md` · `out/clarity/unforgivable/script_v3/prompt_never_listen.md` · `out/clarity/unforgivable/script_v3/prompt_church_listen.md` | `calib/unforgivable/v3/` |
| unforgivable | v4 | fixed | `calib/unforgivable/v4.txt` | 76 | 1 no WHY | plain, exact words (5.5 of 10): 5 word flags (see the map) | `out/clarity/unforgivable/script_v4/prompt_twelve_listen.md` · `out/clarity/unforgivable/script_v4/prompt_never_listen.md` · `out/clarity/unforgivable/script_v4/prompt_church_listen.md` | `calib/unforgivable/v4/` |
| hell | v2 | unclear | `calib/hell/v2.txt` | 73 | the answer is the last line | question and answer (2.0 of 4): the last line does not hold the whole answer | `out/clarity/hell/script_v2/prompt_twelve_listen.md` · `out/clarity/hell/script_v2/prompt_never_listen.md` · `out/clarity/hell/script_v2/prompt_church_listen.md` | `calib/hell/v2/` |
| hell | v3 | fixed | `calib/hell/v3.txt` | 73 | the answer is the last line | question and answer (2.0 of 4): the last line does not hold the whole answer | `out/clarity/hell/script_v3/prompt_twelve_listen.md` · `out/clarity/hell/script_v3/prompt_never_listen.md` · `out/clarity/hell/script_v3/prompt_church_listen.md` | `calib/hell/v3/` |
| christmas | v3 | unclear | `calib/christmas/v3.txt` | 77 | 1 no WHY; the answer is the last line | question and answer (2.0 of 4): the last line does not hold the whole answer | `out/clarity/christmas/script_v3/prompt_twelve_listen.md` · `out/clarity/christmas/script_v3/prompt_never_listen.md` · `out/clarity/christmas/script_v3/prompt_church_listen.md` | `calib/christmas/v3/` |
| christmas | v4 | fixed | `calib/christmas/v4.txt` | 76 | the answer is the last line | question and answer (2.0 of 4): the last line does not hold the whole answer | `out/clarity/christmas/script_v4/prompt_twelve_listen.md` · `out/clarity/christmas/script_v4/prompt_never_listen.md` · `out/clarity/christmas/script_v4/prompt_church_listen.md` | `calib/christmas/v4/` |
| goliath | before | unclear | `calib/goliath/before.txt` | 87 | 1 no WHY | one message (4.0 of 5): no sentence says the whole message (67 % of its ideas is the most) | `out/clarity/goliath/script_before/prompt_twelve_listen.md` · `out/clarity/goliath/script_before/prompt_never_listen.md` · `out/clarity/goliath/script_before/prompt_church_listen.md` | `calib/goliath/before/` |
| goliath | after | fixed | `calib/goliath/after.txt` | 87 | 1 no WHY | one message (4.0 of 5): no sentence says the whole message (67 % of its ideas is the most) | `out/clarity/goliath/script_after/prompt_twelve_listen.md` · `out/clarity/goliath/script_after/prompt_never_listen.md` · `out/clarity/goliath/script_after/prompt_church_listen.md` | `calib/goliath/after/` |
| nicholas | v1 | unclear | `calib/nicholas/v1.txt` | 79 | 2 no WHY | plain, exact words (7.0 of 10): 3 word flags (see the map) | `out/clarity/nicholas/script_v1/prompt_twelve_listen.md` · `out/clarity/nicholas/script_v1/prompt_never_listen.md` · `out/clarity/nicholas/script_v1/prompt_church_listen.md` | `calib/nicholas/v1/` |
| nicholas | v11a | fixed | `calib/nicholas/v11a.txt` | 92 | none | one message (4.0 of 5): no sentence says the whole message (67 % of its ideas is the most) | `out/clarity/nicholas/script_v11a/prompt_twelve_listen.md` · `out/clarity/nicholas/script_v11a/prompt_never_listen.md` · `out/clarity/nicholas/script_v11a/prompt_church_listen.md` | `calib/nicholas/v11a/` |
| cana | v1 | unclear (mild) | `calib/cana/v1.txt` | 74 | 1 no WHY | plain, exact words (5.0 of 10): 5 word flags (see the map) | `out/clarity/cana/script_v1/prompt_twelve_listen.md` · `out/clarity/cana/script_v1/prompt_never_listen.md` · `out/clarity/cana/script_v1/prompt_church_listen.md` | `calib/cana/v1/` |
| cana | final | fixed | `calib/cana/final.txt` | 89 | none | plain, exact words (7.0 of 10): 3 word flags (see the map) | `out/clarity/cana/script_final/prompt_twelve_listen.md` · `out/clarity/cana/script_final/prompt_never_listen.md` · `out/clarity/cana/script_final/prompt_church_listen.md` | `calib/cana/final/` |

## What the counted part says before any stranger

| Video | Unclear to fixed | Right way? |
|---|---|---|
| fig | 77 to 91 | yes, and both NO-WHY gates go away |
| nicholas | 79 to 92 | yes, and both NO-WHY gates go away |
| cana | 74 to 89 | yes, and the NO-WHY gate goes away |
| unforgivable | 78, 69, 74, 76 (v1 to v4) | v2 to v4 yes; v1 is far too high |
| hell | 73 to 73 | not seen |
| christmas | 77 to 76 | the number no, the gate yes |
| goliath | 87 to 87 | not seen (as expected: a picture fault) |

- **Not a blind test.** One writer made each sheet with the code of the tool read and the fixed side known. Weigh the strangers' answers more.
- One sheet repair after the first score (hell, S4). Fifteen questions were reworded so that no question gives away another's answer; the counted
  scores stayed the same. Both are in the NOTES.
- `tools/qa_clarity.py` was changed by another session during this work (saving, logging, picture sheets). All sixteen counted files were made
  again with the version on disk after that change, with the same numbers.

## Tool faults (no crash; nothing in the tool was edited)

1. **The closing quotation mark is lost.** `split_sentences` drops the `"` after `.`, `?` or `!` when another sentence follows, so `quoted()` says
   False and a quoted sentence is treated as our own words. Two LONG-SENTENCE false alarms: fig, `In the middle, Jesus overturns the Temple tables: "My
   house shall be called ..."` (26 words, both sides) and cana v1, `The servants drew out wine ... "You have kept the good wine until now."` (20 words).
2. **The stemmer splits verbs that end in e.** divide / divides, shine / shines, come / comes, promise / promised, save / saved, believe / believed, refuse /
   refused do not match each other. This will mark right answers of strangers as wrong. It cost hell one false WHY-FAR.
3. **WHY-FAR adds up words from the whole script so far.** unforgivable v1 and v2: "They were certain." gets half credit for S4, because "evil"
   stands many sentences earlier. The gate then stays silent on the line the owner complained about. The words should stand near each other.
4. **A reason that comes later is called "no reason is said".** unforgivable v3 and v4, S1: the reason is the last line ("They were certain Jesus was
   evil."). The gate text is untrue there; "said too late" would be right.
5. **The same hard word is counted twice** in two forms: christmas, "pagans" and "pagan" (2 points instead of 1).
6. **Negative words vanish in idea lists.** "haven't" is read as "have", "wasn't" as "was", and a phrase made only of small words needs just those words. Lists
   with "not done" or "haven't" can match the opposite answer. The sheets avoid it where they could; unforgivable S5 still uses "haven't".
7. **An anchor of one or two words never counts** ("Forgiven.", "At night.", "He runs."), although it may be the whole sentence.

## False alarms (the flag, the sentence)

- NAME-NOT-IN-SHEET on "Jesus'" though Jesus is listed as known: christmas, "Tertullian dated Jesus' death" (the bare apostrophe is not removed).
- HARD-WORD on "everything": nicholas v11a, "a father next door to him has lost everything."
- BARE-POINTER on "They were certain Jesus was evil." (unforgivable v3, v4: "They" is the men just named) and on "It was the cross." (christmas: "It" is
  the reason just named).
- LATE-QUESTION on questions answered in the next breath: unforgivable v4, "Afraid you've done it?" ("Then you haven't."); hell, "Who was that fire prepared
  for?" ("The devil and his angels.").
- Length gate on fig v4: 62.7 s estimated, 53.1 s recorded. 155 words a minute is slower than this voice.
- "The answer is the last line" on hell and christmas: both answer the opening question earlier and end on a second turn. Decide if that is a fault.

## Real faults the tool did not flag

- nicholas v1: "he" is the father, then Nicholas, then the father ("But now he begs God", "He runs.", "He catches him."). Both readers were lost there.
- nicholas v1: "Once, he got caught." Both readers asked who was caught.
- hell v2: "Same Greek word." The listener must work out what follows from it.
- unforgivable v2: "They were certain." is flagged only for the word "They". The fault is "certain of WHAT?".
- unforgivable v1 to v3: words against Jesus are forgiven, yet calling His work evil is not. The next question is left open; no flag.
- goliath before: "King Saul put his own armor on him. David took it off." Two actions in one line; no flag.
- cana v1: "... on purpose." says there was a purpose and not which; caught only through the sheet's S4.
- christmas: "Tertullian" gets no NO-TAG, because the word "Christians" stands in the sentence before.
