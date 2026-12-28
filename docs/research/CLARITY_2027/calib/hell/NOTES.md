# hell: v2 (unclear) against v3 (fixed)

**The complaint, the owner's words:** "check the pacing, speed of the words ... clarity ... our goal really is making it clear" (LESSONS.md:946).
The exact gap was named by the maker: "Same Greek word." left "does it burn forever?" for the viewer to work out (LESSONS.md:947-949;
CORRECTIONS_LOG.md:136).

**Sources:** v2 `git show a6939a8:voiceover/scripts/hell.txt`; v3 `voiceover/scripts/hell.txt`.

**Where the text differs:** ONE added line in v3, after "Same Greek word.": "Whatever 'eternal' means for the life... it means for the
punishment."
## How the sheet was written (before any score)

- Written from the fixed version, one sheet for every side. Before the first score only the PLACE of each event was looked up
  (which sentence holds the `event_ideas` on each side), never whether the reason is found.
- Not blind: the writer had read the code of `tools/qa_clarity.py` first (the reason must stand within two sentences of the event)
  and knew which side was called unclear. The counted scores are therefore a weaker test than the strangers' answers.
- S1 (fire AND darkness) is the one open question, so strangers get it only in the five questions.
- S2: "same" counts as a word of the reason, because "the same word is used for both" is a right answer from either side.

## Prediction (written before the first score)

- The counted score will NOT see this fix: v2 already has "life", "same" and "punishment" beside the question. Difference 0 to 1.
- No gate on either side. Any real difference must come from the strangers, in S2 and question 3.

## After the first score

- One repair of an idea group: S4, third group, "divides" added beside "divide". The tool's stemmer turns "divides" into "divid" and "divide" into
  "divide", so the group matched neither version. First score 72 and 72, after the repair 73 and 73.
- Question wording only (no effect on the counted score; done before any stranger read), because one question gave away the answer of another: S4 no longer says "light for some and dark for others".
- Result: v2 73, v3 73. The prediction held: the counted score does not see this fix. S2 passes on v2, because "life", "same" and
  "punishment" stand beside the question although nobody says what follows from them.
- Both sides fail the gate "the answer is the last line": the video answers its opening question at 0:35 and ends on a second turn.
