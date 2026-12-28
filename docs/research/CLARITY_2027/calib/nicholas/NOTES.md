# nicholas: v1 (unclear) against v11a (final)

**The complaint, the readers' words** (`docs/nicholas/cold_read_1.json`, `cold_read_2.json`): both answered the opening question with "I could
not tell". Reader 1: "the switch from Nicholas to the young man came too fast, so I was not sure who did what." Reader 2: "I did not know
who 'he' is in this line."

**Sources:** v1 = the narration inside `out/qa/nicholas_cold_prompt.txt`; v11a = the narration inside
`out/qa/nicholas_cold_prompt_v11a.txt`, checked word for word equal to `voiceover/scripts/nicholas.txt`.

**Where the text differs:** almost everywhere. v1 never says that Santa IS Nicholas or that Nicholas throws the gold; "he" changes person;
the father's sleepless nights and his falling down have no reason. v11a says each of these.
## How the sheet was written (before any score)

- Written from the fixed version, one sheet for every side. Before the first score only the PLACE of each event was looked up
  (which sentence holds the `event_ideas` on each side), never whether the reason is found.
- Not blind: the writer had read the code of `tools/qa_clarity.py` first (the reason must stand within two sentences of the event)
  and knew which side was called unclear. The counted scores are therefore a weaker test than the strangers' answers.
- The message, its words and most of the "why" words come from `docs/nicholas/intent.json`, written before those reads.
- The questions say "someone" and "one man", so they do not tell a v1 reader who the giver is.

## Prediction (written before the first score)

- Criterion 3: v1 fails S4 (stays awake) and S5 (lifted to his feet), two gates; v11a passes all.
- Criterion 4: v1 loses 2 points more ("Nicholas" with no tag, "inheritance" with no explanation).
- Criterion 1: v1 a little lower. Total: v11a higher by about 10 of 100.
- The counted part cannot see the worst fault of v1, "he" changing person. The strangers should (question 1).

## After the first score

- Changes: No idea group, step, name or term was changed after the first score. Question wording only (no effect on the counted score; done before any stranger read), because one question gave away the answer of another: S3 and question 2 no longer say "safe" and what happened.
- Result: v1 79 (two gates: S4, S5), v11a 92 (no gate). The prediction held in size (+13), except that the message (criterion 1) came out equal.
- As predicted, nothing in the counted part flags "he" changing person in v1, which is where both readers got lost.
