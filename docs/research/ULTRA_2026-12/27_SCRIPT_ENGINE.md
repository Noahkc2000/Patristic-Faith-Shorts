# T27 · The script engine, round two: what was built and how to use it

Date: 2026-12-20 · Christian channel · tools only (no video is changed)

## 1. The idea, in plain words

A script can pass every structure rule and still lose people, for two reasons the old checker could not see:

1. **The writer already knows the answer.** A line like "Me first. Then You." is clear to whoever wrote it.
2. **The rules were never tested against our own viewers.** We now have two real retention curves with the word
   timings of the same voice. That is enough to look, sentence by sentence, at where people left.

So this task adds four tools beside `tools/qa_script.py`, and two new rules inside it.

| Tool | What it answers |
|---|---|
| `tools/script_curve.py` | Which SENTENCES lost viewers, measured against the video's own falling trend? |
| `tools/qa_script.py` S18, S19 | Does the script close its question too early? Does it restart in the middle? |
| `tools/cold_reader.py` | Does a stranger who hears it ONCE get the message, the answer and every why? |
| `tools/picture_board.py` | Is there one clear picture for every line, of more than one kind? |
| `tools/script_gate.py` | The four aims and the clarity pass, in one block, each with its evidence |
| `tools/qa_script_engine.py` | Self-test of all of the above: 40 checks |

## 2. The script against the real curve

`python tools/script_curve.py src/data/<name>_words.json docs/<video>/retention_curve_<date>.csv`

Viewers leave fastest at the start and ever more slowly after it, whatever is said. So a sentence is not judged against
one flat rate. A smooth falling trend is fitted to the video's own curve after the hook (7 s), and a sentence is
**costly** when it loses 1.4 times what the trend expects at that moment, and **holds** at 0.6 times or less.

**The reading error (added 2026-12-20, task 29).** Both curves were read off a graph, and a graph moves in steps:
Joseph's in steps of 0.7 points, Forgive's in steps of 0.3. A sentence whose loss differs from the trend by less than
about one and a half steps proves nothing. The tool now marks those with a question mark (`costly?`, `holds?`).
Three of the first findings from Joseph fell inside that error and were withdrawn; they are struck out below.

### Joseph (41.18 s, script score 100 on the written script)

After the hook (7 s) it loses **1.12 %** of its viewers a second and keeps **62 %** of them to the end.

| # | Time | Lost | Rate, % a second | Expected then | Times expected | Words | Picture words | Line |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.1-5.5 | 29.7 % | 5.18 | 4.15 | 1.2 hook | 14 | 4 | The man who raised Jesus never speaks, not one sentence anywhere in the Bible. |
| 2 | 5.9-8.9 | 12.5 % | 3.71 | 3.94 | 0.9 hook | 7 | 1 | Joseph's bride-to-be is pregnant, not by him. |
| 3 | 9.2-11.1 | 5.5 % | 2.51 | 3.06 | 0.8  | 7 | 2 | He plans to quietly call it off. |
| 4 | 11.4-14.2 | 7.0 % | 2.21 | 2.41 | 0.9  | 8 | 6 | An angel says, "Take Mary as your wife." |
| 5 | 14.6-16.1 | 2.8 % | 1.49 | 1.94 | 0.8  | 6 | 2 | He wakes up and does it. |
| 6 | 16.5-18.0 | 2.1 % | 1.34 | 1.68 | 0.8  | 5 | 2 | Herod wants the child dead. |
| 7 | 18.0-19.4 | 3.6 % | 2.10 | 1.47 | 1.4 costly? | 3 | 3 | "Flee to Egypt." |
| 8 | 19.8-21.3 | 3.7 % | 1.98 | 1.28 | 1.5 **COSTLY** | 6 | 3 | He gets up that same night. |
| 9 | 21.6-22.4 | 1.0 % | 1.33 | 1.16 | 1.1  | 2 | 1 | Herod dies. |
| 10 | 22.4-23.4 | 1.4 % | 1.07 | 1.08 | 1.0  | 2 | 2 | "Go home." |
| 11 | 23.7-24.4 | 0.2 % | 0.25 | 0.99 | 0.3 holds? | 3 | 2 | He gets up. |
| 12 | 24.7-28.6 | 4.4 % | 1.06 | 0.83 | 1.3  | 10 | 4 | Three times Matthew writes the same words, "He got up." |
| 13 | 28.9-32.5 | 1.9 % | 0.48 | 0.66 | 0.7  | 11 | 6 | Even when Jesus goes missing at 12, it's Mary who speaks. |
| 14 | 32.9-35.9 | 2.9 % | 0.87 | 0.55 | 1.6 costly? | 10 | 3 | He doesn't say what he believes, he just gets up. |
| 15 | 36.2-41.2 | 1.2 % | 0.24 | 0.47 | 0.5 holds? | 15 | 6 | But the Bible does give him one word, the name he gave the boy, Jesus. |

### Forgive (the live cut) (48.98 s, script score 84 (92 before this task))

After the hook (7 s) it loses **1.10 %** of its viewers a second and keeps **54 %** of them to the end.

| # | Time | Lost | Rate, % a second | Expected then | Times expected | Words | Picture words | Line |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.1-1.6 | 14.2 % | 7.71 | 2.49 | 3.1 hook | 5 | 1 | Couldn't God just forgive us? |
| 2 | 1.9-2.7 | 3.6 % | 3.26 | 2.49 | 1.3 hook | 3 | 0 | Try it yourself. |
| 3 | 3.0-5.6 | 15.2 % | 5.40 | 2.49 | 2.2 hook | 9 | 2 | A man owes you a year's wages in silver. |
| 4 | 5.9-8.9 | 8.1 % | 2.42 | 2.30 | 1.1 hook | 10 | 2 | His hands are empty, so you wipe his tablet clean. |
| 5 | 9.2-12.2 | 4.3 % | 1.33 | 1.65 | 0.8  | 9 | 2 | He walks out free, but the silver didn't vanish. |
| 6 | 12.5-15.6 | 4.0 % | 1.15 | 1.44 | 0.8  | 8 | 1 | The debt moved off his tablet onto you. |
| 7 | 15.9-17.0 | 2.9 % | 1.98 | 1.38 | 1.4 **COSTLY** | 4 | 1 | Jesus told this story. |
| 8 | 17.3-23.7 | 11.6 % | 1.74 | 1.34 | 1.3  | 16 | 6 | A servant owes a king 10,000 talents, a mountain of silver, 60 million days of wages. |
| 9 | 24.0-27.6 | 2.8 % | 0.71 | 1.33 | 0.5 holds | 12 | 2 | The king forgives all of it and takes the whole loss himself. |
| 10 | 27.9-29.5 | 0.9 % | 0.48 | 1.33 | 0.4 holds | 5 | 1 | But our debt isn't silver. |
| 11 | 29.8-32.7 | 3.6 % | 1.11 | 1.33 | 0.8  | 7 | 1 | Paul says sin pays one wage, death. |
| 12 | 33.0-36.3 | 3.9 % | 1.11 | 1.33 | 0.8  | 9 | 1 | So forgiving us means someone has to take death. |
| 13 | 36.6-44.5 | 11.4 % | 1.39 | 1.33 | 1.0  | 26 | 7 | Jesus said he came to give his life as a ransom for many, but Hebrews says he went into death to break its power over us. |
| 14 | 44.8-46.3 | 3.1 % | 1.73 | 1.33 | 1.3  | 4 | 1 | God did just forgive. |
| 15 | 46.6-49.0 | 6.4 % | 2.70 | 1.33 | 2.0 **COSTLY** | 8 | 1 | The cross is what it costs to forgive. |

### What the 24 sentences after the hook say

- **Sentence length explains nothing** (r = -0.03). **The number of picture words explains nothing** (r = -0.03).
  Every one of these sentences had at least one picture word, so the data cannot say what a line with NO picture costs.
- **The costliest line of all is Forgive's last line** (2.0 times expected), and the line before it is "God did just
  forgive.": the opening question, answered in its own words, 4 seconds before the end. Viewers heard the ending and left.
- ~~Joseph's last line loses half of what is expected.~~ Inside Joseph's reading error: not a finding. (What the
  curve does show is that Joseph's last 40 % is almost flat.)
- **A short line that only announces a story costs** (Forgive, "Jesus told this story.", 1.4 times).
- ~~A summing-up line before the payoff costs (Joseph, 1.6 times).~~ Inside the reading error: not a finding.
- Joseph's one loss that stands is the second lap of its refrain ("He gets up that same night.", 1.5 times).
- **What holds:** a turn that brings new information (Forgive: "The king forgives all of it and takes the whole loss
  himself." 0.5 times; "But our debt isn't silver." 0.4 times). ~~The short third lap of Joseph's refrain (0.3
  times)~~ is inside the reading error.
- Both videos lose a little more than expected somewhere between 16 and 21 s. Two videos cannot say why.

This is 24 sentences from two videos. It is a direction to test, never a law. The tool prints that line itself.

## 3. Two new rules in the script checker

| Rule | It warns when | Evidence |
|---|---|---|
| S18 | a line in the last 30 % (not the last line, not a question) repeats two words of line 1, or one word in a line of 6 words or fewer. Names do not count. | Forgive's ending, above |
| S19 | a line of 7 words or fewer between 20 % and 75 % only announces what comes next ("X told this story", "Here's why", "Let me explain", "Picture this") | Forgive, 16 s |

### Every measured or recent script, re-scored

| Script | Before | Now | What we know from viewers |
|---|---|---|---|
| Joseph | 100 | **100** | 87.5 % average viewed; keeps 62 % of its viewers from 7 s to the end |
| Forgive (as recorded) | 92, pass | **84**, below the bar (S18, S19) | about 77 % average viewed; keeps 54 %; the known drop at the end |
| Santa | 92 | 92 | no numbers yet |
| Bury (next video) | 92 | 88 (S18) | not made yet |
| Christmas | 88 | 88 | "did poorly" (owner); its hook score had predicted a weak opening, which is not the script's doing |
| Hell | 84 | 80 (S18: the one-word line "Fire." 10 s before the end) | no numbers yet |
| Goliath | 76 | 76 | no numbers yet |
| Prayer | 76 | 76 | 63.3 % stayed (a measure of the opening, not of the script) |
| Canon | 64 | 60 (S18) | 64.0 % stayed (the opening) |
| War | 60 | 60 | 64.5 % stayed (the opening) |

**Does the tool's ranking match reality?** For the only two videos whose numbers measure the SCRIPT (what happens
after the hook), yes: Joseph above Forgive, and Forgive now falls below the pass line, where its curve says it
belongs. That is two videos. "Stayed to watch" for Canon, Prayer and War measures the first seconds, not the script,
so those three cannot test this tool. Every new curve the owner sends should be run through `script_curve.py`.

## 4. The cold-reader test

1. BEFORE the test, write what the script means to say: `python tools/cold_reader.py template <script.txt>` gives
   `docs/<video>/intent.json` to fill in (the one message, the answer to the opening question, the why of each step).
   Each idea is a list of ALTERNATIVE words; any one counts.
2. `python tools/cold_reader.py prompt <script.txt>` prints the text for the reader: the narration with the time of
   each sentence, to be heard once, and eight questions. Give it, and nothing else, to a FRESH subagent (a small model).
3. Save the answer as `docs/<video>/cold_read_<n>.json` and score it:
   `python tools/cold_reader.py score docs/<video>/intent.json docs/<video>/cold_read_1.json --say`

A missing message idea, no answer, a missing why and a line where the reader was LOST are failures. Leftover
questions, unknown words and the place the reader would swipe away are warnings. Pass = no failure and 80 or more.

### First real use: the Bury script (the next video), three readers

Bury scored 92 on structure and had passed four rounds of animatic review.

| Read | Script | Message said back | Whys said back | Lost at |
|---|---|---|---|---|
| 1 | as written | yes | 4 of 4 | "Me first." · "Then You." (who is speaking?) · "Likely the spiritually dead" · "Jesus sends you to wake them." Also: why does same-day burial matter; what does Luke add? |
| 2 | first revision | yes | 4 of 4 | "Then You." · the spiritually dead line · "wake them". The same-day link and the Luke line were now said back correctly. |
| 3 | second revision | yes | 4 of 4 | Nothing in the middle any more ("me first, Jesus second" said back correctly; "No, he is not heartless" as the answer). Four lines, all in the last 12 seconds. |

What the test found, and what was done:

- **Fixed in the proposed revision** (`voiceover/scripts/bury_v2.txt`; the original `bury.txt` is untouched):
  "So why is he here with Jesus, not at a grave?" became "If his father just died, why is he here with Jesus, not at
  the grave?" (the link is now said); "Me first. Then You." became "He means: me first. Jesus second." (who is
  speaking, and who "You" is); "Luke adds what we skip:" became "Luke gives the rest:". 141 words, about 54 s,
  structure 88, claims 100.
- **Not fixed, and the owner's call:** all three readers stumbled in the last 12 seconds. The main question is answered
  at about 38 s ("He isn't against fathers. He's against later."). The script then opens a second one (who are "the
  dead"? and "wake them") with 12 seconds left. Readers called the last line "a slogan" and "abrupt". This agrees
  with rule S18 on the same script and with Forgive's curve. Two honest choices: end on Luke's line right after
  "later" and drop the second question (about 45 s, one idea), or keep it and set "the dead" up earlier.

### What this test is and is not

- The reader HEARS only. The video also shows pictures, labels and verse cards, which answer some of what a listener
  misses ("who is Luke" is a label). So the test is stricter than a viewer. That is the right side to err on.
- One reader is noisy. Read 3 was lost at a line read 2 passed. Trust a fault that two readers share.
- A reader asked for "every question" will always find some. Questions are warnings; answer the ones about who, what
  and why, and send sources to the pinned comment.
- Never change the intent file to make a confused reader pass.

## 5. The picture board

`python tools/picture_board.py check docs/<video>/animatic.json` (an animatic's shot list is already a board: each
shot's `device` is its rung of the ladder and `shows` is its picture), or `template <script.txt>` to make
`docs/<video>/board.json` before an animatic exists.

It checks: a picture for every line; the picture can be said in a few words (the one-second test); a person or thing
named in the line is in the picture; four rungs of the ladder or more; three pictures or more that are not literal;
no rung over 60 %; no two neighbours the same; a proof picture inside 7 s; a metaphor or symbol never stands in for a
holy person; an unfamiliar symbol is explained.

Bury's four animatic versions: 82 (fail), 94, 94, 94 (pass: 23 pictures, seven rungs, 16 not literal).

## 6. The gate: the four aims in one block

`python tools/script_gate.py <video> --answer "phrase that answers the hook"` runs the structure, claims, cold-reader
and picture checks that have their files and prints:

```
THE FOUR AIMS
  1 the viewer works it out      message said back by a stranger · no answer before 8 s
  2 entertained                  structure score · a turn in the middle · nothing ending-shaped before the last line · pictures
  3 educated, clearly            every why said back · lost nowhere · claims
  4 the owner's perspective      (for the owner to read) the intended message, and what the stranger said
```

A missing file prints NOT DONE, never a pass. Aim 4 cannot be measured, so the block prints the two sentences side by
side for the owner. On Bury today the gate says NOT YET, for one reason: the stranger is still lost in the ending.

It is step 5e of `/engage`.

## 7. Honest limits

1. **Two curves.** Every claim in section 2 rests on 24 sentences from two videos. S18 and S19 are warnings (4 points
   each), not failures, for that reason.
2. **A curve has one number a second.** A viewer who leaves at 14 s decided a second or two before. Losses are counted
   from a sentence's first word to the next sentence's first word, which is a guess at that delay.
3. **The curve cannot tell words from pictures.** A costly sentence may be a dull shot. Look at what was on screen.
4. **Picture-word and length rules (S4, S5, S8) are neither proven nor disproven** by our data. They stay as they were.
5. **The cold reader is a language model, not a person.** It reads more carefully than a thumb on a phone, and it does
   not get bored. It finds unclear lines well. It cannot tell you whether the video is interesting.
6. **Each cold read costs a fresh helper** (a small model, about 15 seconds). Three reads were run for this task.
7. **Word matching is crude.** A reader may say the idea in words the intent file did not list. The tool prints the
   reader's own sentences (`--say`) so a person can judge.
8. **The picture board reads descriptions, not pictures.** It cannot see whether the picture is good.
9. **No research pass was run for this task** (to save usage). The structure rules still rest on
   `docs/research/SCRIPT_RETENTION_RESEARCH.md` from 2026-12-10.
10. **The Bury revision is a proposal.** The animatic, the claims ledger wording and the shot list were made for the
    original script. If the owner takes the revision, the animatic's `from` phrases need a pass.
