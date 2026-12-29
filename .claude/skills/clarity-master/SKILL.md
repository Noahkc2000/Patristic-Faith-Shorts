---
name: clarity-master
description: BOTH channels, every script, plan and draft. How to make a video UNDERSTOOD THE FIRST TIME by a stranger (a twelve-year-old, an adult who never opened a Bible) without making it flat, and how to prove it with a score out of 100. Load it whenever a script, a beat sheet, a shot plan or a draft is written, checked or fixed, and whenever the owner says clear, clarity, unclear, confusing, confused, understand, make sense, explain, explanation, description, describe, depict, comparison, analogy, metaphor, example, "I don't get", "what is this", "who is that", lost, follow, "does it make sense". Holds the fifteen clarity laws with their tests, the sixteen kinds of clarity miss, the three checks (script, plan, draft) and the score tool tools/qa_clarity.py with its three strangers, the comparison card and the never-use list for comparisons about God, how to bring in a name, a term, a date and a number, which pictures read in one second, what must be on screen when a word is said, the repair ladder (the smallest fix first) and the quality guard (a clarity edit never flattens the video). It adds to scholar-script, human-retention-scriptwriter, christian-storytelling-master, instant-question and fresh-eyes and replaces none of them; the older hand check CLARITY_PASS.md stays as the writer's first read.
---

# Clarity master: understood the first time, and never flat

## What to do (ten lines)

1. Write the MEANING SHEET before you judge anything: `python tools/qa_clarity.py template <video>`, then fill
   `docs/<video>/clarity.json` (the message in 15 words, the answer, every step with its WHY, names and their tags, hard
   words, comparisons, five questions with their right answers, the lines to keep).
2. **Script.** `python tools/qa_clarity.py script <video>`. Fix every flag in the map. BEFORE the voice is recorded.
3. Send three strangers who only HEAR it: `python tools/qa_clarity.py pack script <video>`, one fresh subagent a
   prompt, then the score again. Never tell a stranger what the video is about.
4. **Plan.** Fill `docs/<video>/clarity_plan.json`: for every line what it SAYS beside what its picture SHOWS. Then
   `python tools/qa_clarity.py plan <video>`, and the plan strangers. BEFORE any scene code.
5. **Draft.** `python tools/qa_clarity.py pack draft <video> --mp4 <draft.mp4>`, the strangers (mute, full, sound only),
   then `python tools/qa_clarity.py draft <video> --probe out/qa/<Comp>_probe.json`.
6. Pass = 85 or more and no hard gate. 92 or more = CLEAR TO ANYONE. With no strangers the score is PROVISIONAL.
   **Never settle under 85 (the owner, 2026-12-28).** No video is delivered and no script is given to him to record
   under 85. Aim for about 90. Give him the script only at 88 or more with no wall (three strangers swing about 3
   points). Under the mark: rewrite, then NEW strangers, as many rounds as it takes (faith: 85, 91, 94, 90). A draft
   under 85 means new words (he re-records those lines) or new pictures. The bar is never lowered.
7. Fix with the REPAIR LADDER (section 5): the smallest rung that works. A beat that confused twice: change the words.
8. After any fix, read the QUALITY GUARD under the score. A line to keep that vanished, or a story, script or hook
   check that dropped, undoes the fix.
9. After any fix, NEW strangers on the whole thing. One fix uncovers the next gap.
10. Delivery carries one line: `CLARITY: 91/100. Weakest point: ...` (`--say` prints it). Log it in `docs/clarity_log.md`.

The aim in one sentence: **clear about what is happening, open about the answer.**

## 1. What a clarity miss is (and what it is not)

A clarity miss is a moment where a first-time viewer cannot say what is happening, who this is, why it happened, or
what a picture or a word means. Our record holds 318 of them (`docs/research/CLARITY_2027/00_AUDIT.md`). Four in ten
were PICTURE faults. Five in six could have been found before any scene code.

Sixteen kinds. The number is what the score tool prints beside a flag.

| # | Kind | The viewer says |
|---|---|---|
| 1 | No WHY | "why did that happen?" |
| 2 | A word that points at nothing | "certain of WHAT?" |
| 3 | A stranger with no tag | "who is that?" |
| 4 | A skipped step | "how did we get here?" |
| 5 | The next question left open | "then why not ...?" |
| 6 | An insider picture | "what is this?" |
| 7 | The picture against the words | "that is not what he said" |
| 8 | A jump in time or place with no device | "when is this? where are we?" |
| 9 | A break in who has what | "where did that come from?" |
| 10 | Too much at once | "slow down" |
| 11 | A link never named | "what has this to do with that?" |
| 12 | A comparison that does not carry | "I do not see how that is like this" |
| 13 | The named thing cannot be seen | "where is it?" |
| 14 | The picture reads as something else | "is that a ...?" |
| 15 | The words on screen say something else alone | (reads the stamps with the sound off) |
| 16 | The point comes out backwards | (leaves with the opposite message) |

NOT a miss: the ONE open question the video is built on (skill instant-question), and a hard idea said in exact words
with its picture. Unclear about the ANSWER is suspense. Unclear about WHAT IS HAPPENING is a swipe.

## 2. The fifteen laws, each with its test

The full text, the evidence and one of our own videos failing each: `docs/research/CLARITY_2027/02_LAWS.md`.

| # | The law | Its test |
|---|---|---|
| 1 | The frame comes first: who, where, what is going on. After is too late | a stranger stopped after the first sentence of a scene can say what is going on |
| 2 | The WHY sits beside the event: the same sentence, the one before, or the one after | `NO-WHY` (a hard gate), `WHY-FAR`; each stranger quotes the reason |
| 3 | Old first, then new. Who someone is comes before the name | `NO-TAG`, `PERSON-NOT-NAMED` |
| 4 | One new thing at a time, three unpaid at most. Silence goes where the load is | `TWO-NEW-IN-ONE`, `TOO-MANY-NEW`, `NO-GAP-AFTER`, `HARD-LINE-NO-HOLD` |
| 5 | Every word points at something. A hard word is swapped, not defined | `BARE-POINTER`, `HARD-WORD`, `TERM-NOT-EXPLAINED` |
| 6 | Answer the next question, or do not raise it | the strangers' "left with" questions: one shared by two is answered or its line cut |
| 7 | Concrete first, then the idea | every abstract noun of the message has a thing or an act on screen when it is said |
| 8 | The picture is OF THAT SENTENCE, on that word. Hardest on the answer line | `SAID-NOT-SHOWN`, `PICTURE-AGAINST`; a stranger's "opposite" is a hard gate |
| 9 | Seen when named: large, lit, uncovered, where the eye is | `CANNOT-BE-SEEN`, `SHOWN-LATE`; the phone check |
| 10 | The known picture beats the clever one | a mute stranger names each picture in a few words |
| 11 | The screen says the voice's key words, and reads right alone | `LABEL-OTHER-WORDS`, `TOO-MANY-TEXTS`, `TEXT-TOO-SHORT`, `READS-WRONG-ALONE` |
| 12 | Carry the viewer across every jump in time or place | `JUMP-NO-DEVICE`, `TWO-YEARS` |
| 13 | A comparison: one point, from their world, the link said aloud, both sides in one frame, its limit, and true if the limit is forgotten | the card (`references/COMPARISONS.md`); `NO-LINK-LINE`, `COMPARISON-UNTRUE` (a hard gate) |
| 14 | The maker never signs off "clear" | no pass without strangers; every answer has an anchor |
| 15 | A beat that confuses twice: change the words. And never flatten | the quality guard; the fix log |

How to write for the laws: words `references/EXPLANATIONS.md` · pictures `references/DEPICTION.md` · the two together
`references/WORDS_AND_PICTURES.md` · comparisons `references/COMPARISONS.md` · real before and after
`references/WORKED_EXAMPLES.md`.

## 3. The three checks, and what each produces

| When | Command | Reads | Finds (kinds) | Produces | Gate |
|---|---|---|---|---|---|
| The script exists, no voice yet | `script <video>` | the words, the meaning sheet, strangers who HEAR | 1 to 5, 10 to 12, 16 | the score, the map, the listening answers | before the recording |
| The pictures are planned, no scene code | `plan <video>` | + `clarity_plan.json`: says / shows, labels, people, place, when, device; strangers who see the plan | 6 to 9, 13 to 15 | the plan map: every line beside its picture | before scene code |
| A draft is rendered | `draft <video>` | + the probe's on-screen words; strangers on MUTE, with the words, and sound only | all sixteen | the final score for the delivery | before the owner sees it |

The plan check is the one that was missing: 128 of our 318 misses could be read off a plan, and none was. Even on
the fast path the script and plan checks are never skipped: they cost minutes.

How every point is earned: `references/CLARITY_SCORE.md`.

## 4. The strangers

- Three lives: a twelve-year-old; an adult who never opened a Bible; a churchgoer who thinks they know the story.
- Three packs: SOUND ONLY (the words with their times), MUTE (the pictures and the words on them), FULL.
- Fresh subagents, the smallest model that can do it, one prompt each, nothing else told. A stranger who saw an older
  draft is no longer a stranger.
- Every answer needs an ANCHOR: the words of the script that told them, or the id of the picture. The tool checks the
  anchor is really there. An answer with no true anchor counts as NOT UNDERSTOOD, because a model already knows the
  Bible. This is the main guard against a flattering score.
- Write the five questions and their right answers BEFORE the test. Never ask "was it clear?": viewers call the
  version that teaches them little "clear".
- A finding from ONE stranger is still opened. A finding from two is real until you have looked and can say why not.

## 5. The repair ladder: the smallest fix first

Try each rung in order. Go lower only when the rung above cannot do it. The map prints the rung beside each flag.

| Rung | Fix | Costs |
|---|---|---|
| 1 | Change the ORDER (the frame before the event, the reason beside the result) | nothing |
| 2 | Change the PICTURE so it shows this sentence | scene work, no words |
| 3 | Add or change a LABEL (the voice's own key words) | a little screen |
| 4 | Swap ONE WORD (a hard word for a plain one, a pointer for its noun) | a re-record of one line |
| 5 | Add ONE SHORT LINE (a reason, a tag, a link) | seconds |
| 6 | CUT a side idea that the ending does not need | a fact (it goes to the pinned comment) |
| 7 | Change or drop the COMPARISON | a favourite |
| 8 | Add SECONDS | length |

One exception, from our own record: **a beat that confused twice is fixed in the WORDS** (rung 4 or 5), whatever
the rung of the first try. Three pictures did not fix Forgive at 0:43, and three notes did not fix Goliath's armour.

The voice is the owner's recording. A rung that changes spoken words is listed for him with the exact new line; the
picture rungs are tried first.

## 6. The quality guard: clarity never costs the video

Printed under every score. After a clarity edit, each row must still pass:
the script rule (`qa_human_script.py`), the story check (`qa_story.py`), the claim ledger (`qa_claims.py`), the
instant question (`qa_question.py`), the length for its kind, the answer as the last line, and the SIGNATURE LINES
(three to five lines named in the meaning sheet that must survive every edit).

What a clarity edit must never do: slow the narrator, add wrap-up words, explain the joke, answer the opening question
early, turn a shown thing into a told thing, or add a label where a better picture was possible. A video that slides
past with no surprise is clear and empty. That is a failure too (law 15).

## 7. Beside the other skills

| Topic | Lives in | This skill adds |
|---|---|---|
| The writer's own first read (eight questions) | `.claude/skills/apostolic-shorts/references/CLARITY_PASS.md` | the score, the strangers, the plan check. The hand check is not proof |
| Truth of every claim, traps and myths | skill scholar-script | the NEVER list for comparisons |
| Voice, rhythm, three-line beats | skill human-retention-scriptwriter | the `[VISUAL]` line is checked against its `AUDIO` line |
| Want, stake, BUT / THEREFORE | skill christian-storytelling-master | the WHY of every step, quoted by a stranger |
| The one open question | skill instant-question | everything ELSE is clear |
| Five blind reviewers of a draft | skill fresh-eyes | the same idea two stages earlier, with questions that have right answers |
| Which picture for a line | skill creative-visuals (the picture ladder and bank) | which pictures READ in one second (`references/DEPICTION.md`) |
| Where the camera is | skill shot-design (`references/CAMERA_FOR_UNDERSTANDING.md`) | the hold on a hard line |

## 8. Honest limits (what is not proven)

- The strangers are language models reading text and stills. They do not see motion and do not hear the voice. A real
  twelve-year-old has never been asked.
- The counted part reads what the plan SAYS is in the picture. A plan that lies passes. The strangers and your eye
  catch that.
- Idea matching is by word stems against lists the writer wrote. A stranger who says it in other words can be
  marked wrong: read the map before you believe a low number.
- The weights are a starting set. The calibration (`docs/research/CLARITY_2027/03_CALIBRATION.md`) says how far the
  score agrees with our own history.
- No study and no number of ours ties this score to viewers staying. Only uploads can show that
  (`docs/clarity_log.md` keeps the score beside the stayed-to-watch number).
- Almost no research covers a 60-second story on a phone. Each law says how sure it is (A, B or C).
