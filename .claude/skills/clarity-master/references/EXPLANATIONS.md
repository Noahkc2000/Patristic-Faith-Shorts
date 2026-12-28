# Explanations by ear: the chain, and how a name, a term, a date and a number come in

The ear cannot go back. Evidence: `docs/research/CLARITY_2027/raw/R1_learning_and_story.md` (parts Q1, Q2, Q4, Q5) and
`raw/R2_comparisons_and_definitions.md` (parts Q5, Q6). Voice and rhythm stay with skill human-retention-scriptwriter;
truth stays with scholar-script. This page is only about being FOLLOWED.

## What to do (ten lines)

1. Draw the chain: number the sentences; beside each write "caused by line __". A line with no cause and no effect is cut.
2. Put each reason in the same sentence as its event, the one before, or the one right after.
3. Open every scene with the frame: who, where, what is going on. Then the event.
4. Start a sentence with what they know and end it on the new thing. The last word is the strongest word.
5. One idea a sentence. One new name or hard word a sentence. Three new things unpaid at most.
6. Who someone is comes before the name. A name used once is dropped.
7. Swap a hard word for a plain one. Keep it only if the video is ABOUT that word, and then give its meaning the first time.
8. A number comes rounded, one a sentence, beside something they know.
9. Read every sentence that opens with It, This, That or They: can a stranger say WHAT? If not, put the noun back.
10. After each line ask: "What will they ask now?" Answer it in six words, or cut the line that raises it.

## 1. The chain

- A story is kept as a chain of causes. Lines ON the chain are the ones people remember (law 2).
- Join with BUT, SO, BECAUSE, THEREFORE. "And then" is a list, not a chain. The tool counts joining words: under 2 in
  100 words is a warning.
- A cause that sits more than two sentences before its result is said again in three or four words: "Because he was
  never sure, he ...".
- Never skip the middle step. If a coin is in a hand and then on a table, show it land or say it (kind 4).
- The ONE gap left open on purpose is the question on screen. Every other gap is a leak.

Our own miss: Fig tree v3 showed the Temple burning with no reason given. v4 put two lines before it: "The tree was a
warning", "trust the building instead of God, and it will fall."

## 2. The frame first

People who were told the situation BEFORE a strange passage understood it; told after, it helped no more than never.
- Scene one: who, where, what is going on, in the first sentence and the first picture.
- A new scene inside the video: the place by one clear landmark, then one person doing one thing.
- After a scene change, name again what still matters: "the same father", not "he".
- An explaining line two sentences late does not repair the loss.

## 3. A name

| Do | Not |
|---|---|
| "a tax collector named Zacchaeus" | "Zacchaeus was ..." cold |
| "the apostle Paul", "James, in the Bible" | "Paul's line", "James wrote" |
| a label ON the person, the same second: JOHN CHRYSOSTOM · PREACHER | a name in the caption only |
| drop a name that is used once: "a bishop from Antioch" | three names in ten seconds |

- Who is "known"? A twelve-year-old who never went to church knows: God, Jesus, the Bible, Christmas, Easter. Not
  Paul, James, Moses' brother, a Pharisee, the Temple. Do not count on the famous stories either.
- Two people of the same sex in two sentences: say the name again, never "he".
- The tool: `NO-TAG`, `PERSON-NOT-NAMED`, `NAME-NOT-IN-SHEET`.

## 4. A term

- A hard word costs understanding even when it is explained. So the first choice is to SWAP it: "made right with God"
  for "justified", "the first Greek Bible" for "the Septuagint".
- Keep the word only when the video is about that word, or when a quoted verse holds it. Then its meaning is there
  the FIRST time it is heard: in the same sentence, or on screen beside it.
- Meet the piece first, then watch it work: "a denarius, one day's pay", then the story. Never explain in the middle
  of the action.
- Never two hard words in one sentence, and never a hard word in the same sentence as a new name.
- The tool: `HARD-WORD`, `TERM-NOT-EXPLAINED`, `TWO-NEW-IN-ONE`. List in the meaning sheet under `terms` every hard word
  you keep, with the plain words that explain it.

Our own miss: Faith. "Justified" is heard at 5 s inside James's line and explained at 27 s ("right with God").

## 5. A date

- A date is said only when the viewer needs WHEN to follow the argument. Else: "long before", "four hundred years later".
- One date at a time. Two different years on screen within three seconds make the viewer ask which year they are in
  (the tool: `TWO-YEARS`).
- Say what the date is a date OF: "In 1522, a monk ... was translating", not "1522."
- A jump in time gets a device: a spoken "years later", a change of light, a label (law 12).

## 6. A number

- Round it. One number a sentence. Few numbers a video.
- Put a big or strange number beside a known thing: "nine feet tall: his head would touch your ceiling";
  "one day's pay"; "a walk of eleven days took forty years". This is the best-tested trick on the page.
- A number has its thing after it: "390" is nothing, "around the year 390" is a time.
- Every number is in the claim ledger, worded no stronger than its source.

## 7. Signposts

A signpost tells the listener where they are in the argument. In a Short it is two to four words, never a sentence:
"So where did it come from?", "Was Paul against James, then? No.", "James gives a picture."
- A question the video asks itself is a signpost only if the NEXT line answers it.
- No signpost in the last 12 seconds: the answer is the last line (skill instant-question).
- "Now", "but here is the thing", "it turns out" are filler, not signposts.

## 8. Checks

- `python tools/qa_clarity.py script <video>` prints every flag named here in the map.
- Three strangers who only hear it: the why of every step, with the words that told them; the lines where they were
  lost; the questions they were left with; the words they did not know.
- Read the last word of every sentence down the page. It should read like the story's strong words.

## 9. Honest limits

- The pointer and hard-word flags are rules of thumb. They miss a vague sentence that happens to be grammatical, and
  they flag a quote the script cannot change. The strangers decide.
- "Three new things" is planned from memory research on lists, not on stories.
- Leaving a name out is a newsroom habit; no experiment was opened on it.
