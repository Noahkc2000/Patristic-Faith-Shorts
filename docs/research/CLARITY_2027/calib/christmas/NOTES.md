# christmas: v3 (unclear) against v4 (fixed)

**The complaint:** "add the lines and make it 10/10" (the owner). The gap was named by the maker and the owner said yes: "the step viewers
would find strangest gets its WHY in one spoken line AND an example picture" (CORRECTIONS_LOG.md:141). The owner did not call v3 unclear.

**Sources:** v3 `git show 58c6f83:voiceover/scripts/christmas.txt`; v4 `voiceover/scripts/christmas.txt` (numbers as digits; the
spoken file differs only in "three fifty-four" and "two hundred").

**Where the text differs:** v3 "And many believed He was conceived on that same day." v4 "Many believed the righteous die on the day
their life began. So His life began on that same day."
## How the sheet was written (before any score)

- Written from the fixed version, one sheet for every side. Before the first score only the PLACE of each event was looked up
  (which sentence holds the `event_ideas` on each side), never whether the reason is found.
- Not blind: the writer had read the code of `tools/qa_clarity.py` first (the reason must stand within two sentences of the event)
  and knew which side was called unclear. The counted scores are therefore a weaker test than the strangers' answers.
- S4 is the changed step. Its question names the belief (both sides state it) and not the reason.

## Prediction (written before the first score)

- Criterion 3: v3 fails S4 (one gate); v4 passes it. About +0.6 point, and "So" adds a joining word.
- Criterion 4: v4 may lose 1 point for "righteous", a hard word with no explanation.
- Total: v4 higher by 0 to 3 of 100. The clear sign is the GATE, not the number.

## After the first score

- Changes: No idea group, step, name or term was changed after the first score. Question wording only (no effect on the counted score; done before any stranger read), because one question gave away the answer of another: S5 no longer says "nine"; S6 no longer names the cross.
- Result: v3 77, v4 76. The GATE is right (NO-WHY on "conceived on that same day" in v3, gone in v4); the NUMBER goes the wrong way by 1.
- Why: the new reason earns 0.6 point and its word "righteous" costs 1 point (no explanation near it).
- Both sides fail the gate "the answer is the last line": the script answers at "It was the cross." and then ends on a second turn.
