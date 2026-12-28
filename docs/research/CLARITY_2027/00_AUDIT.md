# Clarity audit (stage A0), 2026-12-28

What this is: every moment on record where someone could not follow one of our videos, sorted by KIND, with the stage
at which it could have been found. Then the holes in today's checks. The two full tables (every row, with the words that
were said and the file they come from) are in `raw/A0_owner_words.md` (129 rows: the corrections log, the lessons file,
the owner's notes) and `raw/A0_strangers_and_curves.md` (189 rows: 48 stranger reads of scripts, the blind reviews of
drafts, the retention sheets). Two helpers read the sources; the sorting below is Claude's.

## 1. The short answer

- **318 recorded misses** (88 of them borderline). Some are counted in both files, so read the numbers as weights, not as
  an exact count.
- **Four in ten are about the PICTURE, not the words** (rows 6, 7, 13, 14, 15 below: 120 of 318). The single largest kind is
  "the picture goes against the words".
- **Five in six could have been found before any scene code**: 137 in the script, 128 on the plan, 53 only in the draft.
  They were mostly found late: of the owner's 129, 80 came after delivery or upload.
- **The plan is the hole.** All 25 picture-against-words misses that reviewers found were found on finished drafts; 17 of
  them could be read off the plan, and faith's worst one stood in its own script's `[VISUAL]` line.
- **Almost none of this comes from real viewers**: 8 rows from retention curves, 0 from comments. The record shows what the
  owner, the maker and model readers could not follow. That is a limit on everything built from it.

## 2. The kinds, counted (the brief's twelve, corrected to sixteen)

| # | Kind | What the viewer says | Owner's words file | Strangers and curves file | Together | Earliest stage (mostly) |
|---|---|---|---|---|---|---|
| 7 | The picture against the words | "that is not what he said" | 20 | 25 | **45** | plan |
| 3 | A stranger with no tag | "who is that?" | 11 | 25 | **36** | script |
| 6 | An insider picture | "what is this?" | 9 | 22 | **31** | plan / draft |
| 2 | A word that points at nothing | "certain of WHAT?" | 5 | 25 | **30** | script |
| 13 | NEW. The named thing cannot be seen (hidden, tiny, cut off, behind a head or a caption) | "where is it?" | 17 | 5 | **22** | plan |
| 1 | No WHY | "why did that happen?" | 5 | 17 | **22** | script |
| 8 | A jump in time or place with no device | "when is this? where are we?" | 10 | 11 | **21** | script / plan |
| 4 | A skipped step | "how did we get here?" | 5 | 15 | **20** | script |
| 11 | A link never named | "what has this to do with that?" | 10 | 8 | **18** | script |
| 5 | The obvious next question left open | "then why not this?" | 4 | 11 | **15** | script |
| 14 | NEW. The picture reads as something else | "is that a ...?" | 14 | 0 | **14** | draft / plan |
| 9 | A break in who has what | "where did that come from?" | 3 | 9 | **12** | plan |
| 10 | Too much at once | "slow down" | 7 | 4 | **11** | script / plan |
| 15 | NEW. The words on screen make another sentence with the sound off | (reads SIN / GOD, SO GOD LEFT) | 0 | 8 | **8** | plan |
| 12 | A comparison that does not carry | "I do not see how that is like this" | 2 | 3 | **5** | script |
| 16 | NEW. The point comes out backwards | (takes away the opposite) | 4 | 0 | **4** | script / plan |
| | Small: fancy or stacked wording 2, a word that cannot be heard 1, an ending heard as broken 1 | | 3 | 1 | 4 | script |
| | **All** | | **129** | **189** | **318** | script 137 · plan 128 · draft 53 |

What changed in the list, and why:
- **13, 14 and 15 are new.** The brief's twelve had one picture row for meaning (7) and one for insider pictures (6). The
  record shows three more ways a picture fails: the thing is there but cannot be SEEN; it is seen but READS as another
  thing; and the words on screen, read alone, say something the video does not mean.
- **16 is new** and small, but it is the worst outcome: the viewer leaves with the opposite message.
- **12 (comparisons) is rare in the record** (5 rows). That is not proof they are safe: we have used few. The owner asked
  for comparisons by name, and one false comparison about God does more harm than ten unclear pictures. Its weight stays.

Two things stay off the list (the brief, section 4): the one open question the video is built on, and a hard idea said in
exact words with its picture.

## 3. Patterns that matter for the skill and the score

1. **Words are found by ear, pictures only by eye.** The stranger who HEARS the script found 91 misses, all in kinds 1 to 5
   and 11. It found none of kinds 6, 7, 9, 13, 14, 15. The reviewers who SEE the draft found all of those. So one stranger
   test cannot do both jobs: the score needs a listening pack and a looking pack.
2. **A picture fix often does not hold when the words are the cause.** Goliath's armour took three notes and ended only
   when the sentence changed. Forgive at 0:43 took three pictures. In sin, three shots were marked FIXED after the first
   review and found again by the second: the drawing had changed, what the shot SAID had not.
3. **One clarity fix uncovers the next gap.** Unforgivable was called unclear in v1, v2 and v3, each time at a new place.
   After any fix the whole script is read again by a fresh stranger.
4. **The lines that carry the answer are the ones that clash.** Faith 88.9 s, sin 76.7 s and 79.5 s: the answer line played
   over a picture that showed the opposite. The check must be hardest on the last line and the turn.
5. **"No WHY" is rare in the owner's notes (5) but common for strangers (17)**: the maker and the owner both know the
   story. Every one of the 22 could be found in the script.
6. **Foreign letters as text to read** came back four times before the plain-English rule of 2026-12-27.
7. **How misses were fixed** (the owner's file): the picture changed 77 times, a label 11, one word 9, one short line 8,
   a side idea cut 6, the order 4, the comparison 2, the video made longer 1. The repair ladder's order (order, picture,
   label, word, line) matches what has worked, with one warning from pattern 2: when a beat confuses twice, go to the WORDS.

## 4. Are today's clarity pieces used? (the six newest videos)

| Piece | faith | sin | baptism | nicholas | furnace | goliath re-cut |
|---|---|---|---|---|---|---|
| Clarity pass by hand (a written block) | no | no | yes | yes | yes | yes |
| Stranger hears the script (`cold_reader.py`) | no | yes, AFTER the recording | no | yes (30 reads) | yes (4) | no |
| Five blind reviewers on the draft | yes | yes | no (the tool is newer) | no | no | no |
| Story check, beat sheet | yes | yes | yes | yes | yes, written afterwards | no |
| Script rule (three-line beats) | yes | yes | no (newer) | no | no | no |
| A picture for every line (board) | no | yes | yes | yes | no | no |
| Animatic | no | yes | yes | yes | no | no |
| Claim ledger, instant question | yes | yes | yes | yes | yes | yes |
| Camera plan file | no | no | no | no | no | no |
| Retention sheet | none of the six has numbers yet (the newest curve is from 2026-12-14) | | | | | |

Faith, the newest video, skipped the stranger read, the clarity pass, the picture board and the animatic (the fast path),
and its first outside look came two drafts in. The owner named three unclear places on draft 2 himself.

## 5. The holes in today's checks

| Hole | The proof |
|---|---|
| **Nothing checks the PLAN**, where the line and the picture first meet | 128 of 318 misses could be found there; 0 were found by a plan check, because there is none. The picture board gave sin 100 of 100 with NO HIDING over two hidden heads: it asks that a picture exists and varies, not that it agrees with the line |
| **The script format can PLAN a clash** | faith's answer line ("a body that doesn't breathe") was written in its own three-line beat over a man breathing and eating in a warm room, and it was built so. The script check passed it |
| **The stranger test's gate separates nothing** | 0 of 48 reads ever passed (best 64, pass mark 80): one lost line fails a script, a small stumble costs as much as not knowing the answer, and the prompt asks for "every question", so a careful reader always finds some |
| **The stranger test misses a missing WHY** | readers wrote "no reason given" on 217 of 455 steps; the tool failed 6, because the intent files list words of the EVENT, not of its reason |
| **The stranger test can come too late, or not at all** | sin: run after the recording, so no word could change, and four of the same holes came back in the blind review. Faith, baptism, goliath: not run |
| **The clarity pass is the writer answering the writer** | furnace's block says "still assumed: nothing essential" while three of four strangers asked which king it was and why anyone had to bow. No number, no file is required, nothing stops a script without it |
| **Nobody reads the screen with the sound off before the draft** | 8 rows: on-screen words that make a different sentence alone |
| **Nobody asks "what will they ask next?"** | 15 rows of kind 5; none of the eight questions of the clarity pass covers it |
| **The blind review closes only what is shared or marked "must"** | 105 of 249 finding groups have an empty verdict, 18 of them from the stranger lens |
| **Nothing checks that a fix held** | sin: seven fixes needed a second try |
| **No clarity number runs from script to final file** | the reason this work was ordered |
| **No real viewer is in the record** | 8 curve rows, all borderline (a curve cannot say why); no comment has ever been filed |

## 6. What this changes in the brief's plan

1. The skill and the score use **sixteen kinds**, not twelve.
2. The score's criterion 7 ("the picture shows the meaning", 12 points) covers kinds 6, 7, 13 and 14, which are 112 of 318
   rows. Proposal to test in stage A4, not decided here: 16 points for it, 10 for comparisons (was 12), 6 for load and
   pace (was 8). A weight changes only if the before / after pairs come out right with it.
3. The **plan check** is the most valuable new piece, and it needs the plan to SAY what each shot shows (`says`, `shows`,
   `labels`). The three-line script's `[VISUAL]` line is the first place to check, before a shot table exists.
4. The stranger test is rebuilt, not reused as it is: weights by how bad a miss is, a WHY question for every step, two
   packs (listening, looking), three strangers with shared misses counted, and anchors.
5. The fast path may not skip the script and plan clarity checks: they are the cheap ones.
6. After any clarity fix: a fresh stranger on the whole thing, and a check that the fix held.

## 7. Honest limits of this audit

- Kind, "borderline" and "earliest stage" are judgements by the two helpers and Claude. Another reader would move some rows.
- A video that was looked at more has more rows (sin 71, faith 36, baptism 0). The counts say what was FOUND, not which
  video is least clear.
- Model readers already know the Bible, so they under-report "who is that?" for famous names.
- No row says a miss cost viewers. Only the two curve cases (Forgive, Canon) tie a line to people leaving, and loosely.
