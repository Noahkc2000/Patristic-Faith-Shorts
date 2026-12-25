---
name: instant-question
description: Christian channel (Lampstand) — THE INSTANT QUESTION. Every Short plants ONE question in the viewer's head in the first two seconds and holds them with it to the last line. Load it FIRST when picking or pitching any video idea, writing any hook or script, inside /engage (step 4e), and whenever the owner says question, hook, intrigue, "draw them in", "keep them watching", newcomers, retention angle, storytelling, video ideas or prompts. Holds the master angle (a known thing + a question they cannot answer in their head + an answer that is really there), the eleven DOORS questions come from, the four FORMS a question takes in the first two seconds, the yes/no trap, the eight question tests (tools/qa_question.py), the HOLD (ask, guess, crack, staircase, turn, snap), the guide's voice (how the story is told), what makes it sustainable (rotation, the question log, the ask box), and the evidence with its limits. Works with swipe-stopper (the first frame), retention-script (the script), variation-engine (the shape) and scholar-script (the truth); it replaces none of them.
---

## WHAT TO DO (ten lines, added 2026-12-24)

1. Start from a thing the viewer already knows: a famous story, a verse, a custom.
2. Find ONE honest question about it that they never asked and cannot answer in their head. Never a bare yes/no question.
3. Write the LAST line first: the answer, 10 words or fewer, said as what IS.
4. Write the GUESS: what most people would answer. If the guess is the answer, there is no video.
5. Put the question on screen from frame 0: 5 words is the aim, 7 the limit, in words that are not line 1 again. The voice usually makes a CLAIM that opens it.
6. Crack the guess with a proof on screen by 7 s.
7. Pay two small answers on the way (the staircase), so the wait never gets long.
8. Put the TURN at about 60 to 75 % and the answer on the last line. Stop there.
9. Check: `python tools/qa_question.py <video>` (85 or more, no FAIL). Score the idea first: `python tools/idea_score.py`.
10. This is our house style UNDER TEST, not a proven law. Log every video with `--factor question=on` (or `off`) in `python tools/predict_log.py add`. The whole path on one page: `docs/ideas/SCRIPT_AND_HOOK_CARD.md`.


# The Instant Question

Owner (2026-12-20): *"a starting question that is instantly asked when someone watches the first 2 seconds of the video so
it draws them in … ones people would be genuinely interested in and would stay to watch since many who are newer or not as
familiar … remember to not mention orthodoxy … what retention angles, and ways of … telling a concept or story is the most
intriguing, entertaining, and engaging … most sustainable for a youtube channel like mine."*

The owner is a beginner: explain every choice in one plain sentence.

## 1. The angle, in one sentence

> **Take something the viewer already knows, and ask the one honest question about it that they never thought to ask and
> cannot answer in their head. The answer is in the text or the record, and it feels obvious the moment they hear it.**

Four parts, all needed:

| Part | Test | Why |
|---|---|---|
| **A known thing** | a 12-year-old who has never been to church has heard of it (Cain, the wedding wine, the word "Christ", a cross on a chain, "Amazing Grace") | curiosity is strongest about what people HALF know; a question about an unknown name gets a shrug |
| **A question they cannot close** | write the answer most viewers will give in their head; it must be wrong or not the whole story | a question the viewer can answer in half a second ("Is God real?") is a reason to swipe |
| **An answer that is really there** | chapter and verse, a dated document, a find; worded as strongly as the evidence and no more | honest, checkable, and that is why people send it to someone |
| **Obvious in hindsight** | after the last line the viewer thinks "of course", not "says who?" | surprise that makes sense is what satisfies; surprise that does not feels like a trick |

Nothing in the first two seconds may need church knowledge: no labels, no Greek or Hebrew, no theology words. The owner's
point of view is in what the video shows and is never named (docs/CHANNEL_DIRECTION.md).

## 2. What this adds to the skills we already had

We already had rules for the first FRAME (swipe-stopper), the SCRIPT (retention-script), the SHAPE (variation-engine) and the
TRUTH (scholar-script). None of them said how to find, build and test **the question itself**. That was the gap. New here:

1. A standard for the question (section 5) and a tool that checks it (`tools/qa_question.py`).
2. **Doors**: eleven places questions come from, so ideas never run dry and never feel like one trick (section 3).
3. **Forms**: four ways a question reaches the viewer in two seconds, so "open with a question" never means every video
   starts with a narrator asking something (section 4).
4. **The yes/no trap** (section 4).
5. **The guess beat**: say the answer most people would give, so the viewer commits before the proof (section 6).
6. A JOB for the proof by 7 s: it cracks the guess (section 6).
7. **The staircase**: small questions answered on the way, a small win about every 12 seconds (a working number, untested) (section 6).
8. The guide's voice: how the story is told (section 7).
9. **The ask box**: the viewers' own questions become the next videos (section 8).

Everything fixed in the other skills stays fixed: motion on frame 0 with the narrator's first word as its sound [changed 2026-12-24, second pass: was "motion and sound on frame 0"; audit W5], the first-frame subject is line 1's subject
and stays through the first cut, a familiar figure named by 1.5 s, proof by 7 s, no answer before 8 s, the answer is the
LAST line, no second question in the last 12 seconds, honesty, clarity, reverence.

## 3. The eleven doors (where the question comes from)

`python tools/qa_question.py --doors` prints them. Never the same door three times running.

| Door | The kind of question | Example |
|---|---|---|
| `kid` | what a child asks and adults stopped asking | Who made God? Who was Cain afraid of? |
| `missing` | what happened to it, where is it now, what happened next | Where is the Ark now? Where was Jesus on Saturday? |
| `motive` | why did He do that, when He did not have to | Why did Jesus touch the leper? Why did Jonah really run? |
| `count` | how many, how long, how much | How much wine did Jesus make? Why 40 years for 11 days? |
| `word` | a plain word heard a thousand times and never looked at | What was Jesus' last name? What does 666 mean? |
| `really` | is that really in the Bible, is that really true | When did Saul become Paul? Who rules hell? |
| `dilemma` | what would you have done | Two women, one baby, no witnesses: who is the mother? |
| `clash` | two things that cannot both be true | Why pray if God already knows? Why wear a cross? |
| `life` | what people carry at 2 in the morning | Whose fault was it? Can you be angry at God? |
| `proof` | how do we know | How much has the Bible changed? Who started Sunday church? |
| `notice` | hidden in plain sight in a story everyone knows | Where is God in Esther? Why is LORD in capitals? |

**The question hunt (do this on any passage or topic before pitching it).** Read it slowly and write down, without judging:
every number (and do the sum); every person with no name; every "then" that skips time; the last time each person is
mentioned; every word the reader has heard so often they stopped hearing it; every question someone IN the text asks;
anything a child would stop you at ("but who...?", "but why...?", "then where...?"); anything people "know" that is not on
the page. One of those is usually the video. Then check it against scholar-script COMMON_TRAPS before falling in love with it.

**Where demand is known.** The most searched faith questions are the big ones (Is there a God? Why suffering? Is the Bible
reliable? Who is Jesus?) and the most BASIC ones (What is the Bible? What is the gospel?). A list of ideas should always hold
some of each, each answered through ONE story or ONE object, never as a lecture.

## 4. The four forms (how the question arrives in two seconds)

The question is ALWAYS on screen from frame 0: one headline, 5 words or fewer is the aim, 7 is the limit (people read about 4 words a second) [changed 2026-12-24: was "7 words or fewer"; audit W4], 26 to 45 % height (`<HookHeadline>` /
WordsKit). It pops in whole by frame 6. What the VOICE does rotates:

[2026-12-24: a question on screen is our house style UNDER TEST, not a finding. Question headlines test mixed to negative
in field data, and our two measured question openings (both yes/no) held 64 % and 59 %. A CLAIM that opens a gap is as
good as a question. Never a bare yes/no question; audit W23]

| Form | The voice | Use it when | Share |
|---|---|---|---|
| `claim` | makes a short surprising CLAIM that opens the question on screen | almost always (the default) | about two in three |
| `spoken` | asks the question | only a concrete question that cannot be answered yes or no | 30 % at most, never twice running |
| `character` | quotes someone IN the story asking it | the text holds the question ("Where are the nine?") | when the text gives one |
| `you` | tells the viewer to guess, pick or look | a real choice can be SHOWN (three doors, a pair of scales, their own Bible) | never twice running |

**Why the voice usually claims.** On our own videos the spoken-question opening was the weakest when the question was
abstract ("Couldn't God just forgive us?" held 50 %). The hook lab also found that a headline which only repeats line 1 is a
wasted headline. So the screen asks, and the voice gives the fact that makes the question bite. Screen: WHEN DID SAUL BECOME
PAUL? Voice: "You were told God renamed Saul. He never did."

**The yes/no trap.** A question that starts with IS, ARE, DO, DOES, DID, CAN, WILL, WOULD is answered in the viewer's head
before line 1 ends. Then there is nothing to stay for. Three ways out:
1. Ask WHO, WHAT, WHY, WHERE or HOW about the same thing ("Do people become angels?" stays only with a twist; "Who rules
   hell?" needs none).
2. Make it an either/or where both answers feel wrong ("Is Halloween pagan or Christian?").
3. Keep it and write the `twist`: why NEITHER easy answer is right. The video must then pay the twist ("Did Moses ever get
   in?": he dies outside it, and is later seen standing in it).

**Banned in line 1** (as before): "Have you ever wondered", "Did you know", "In this video", "What if I told you", greetings.

**A label is not a question (2026-12-21).** "GOLIATH: 125 LB OF BRONZE" over a standing giant names the subject and gives a
fact; it asks nothing. That opening scored 100 on the hook scorecard and held about 60 %. The scorecard now has a gate for
it (G1: a question on screen, or a gap word heard by 2 s, or the score is capped at 80). When you catch yourself writing a
headline with a colon and a fact, turn it into the question the fact raises: HOW DID ONE STONE BEAT GOLIATH?

**When the voice is already recorded** (a re-cut): the form is `claim`. Keep the voice, and put on screen the question its
first line raises; the last line of the video must answer that question in its own words. Check that the first PICTURE
shows the question too (the stone and the giant in one frame), not only the words.

**The question needs a picture that is happening.** The words ask; the first second must also show something unfinished
(the device: `.claude/skills/swipe-stopper/references/FIRST_2_DEVICES.md`). A question over a still pose is a poster.

## 5. The eight tests (tools/qa_question.py)

Write `docs/<video>/question.json` (`python tools/qa_question.py --template <video>`), then `python tools/qa_question.py
<video> --say`. 85 or more and no FAIL, then `--add` logs it in `docs/question_log.md` and checks the rotation.

| Test | Pass |
|---|---|
| Q1 one breath | the question on screen: 5 words or fewer is the aim, 7 is the limit (people read about 4 words a second); it ends with a question mark [changed 2026-12-24: was "7 words or fewer"; audit W4] |
| Q2 plain words | no church terms, no labels, no Greek or Hebrew in the first two seconds |
| Q3 cannot be answered in the head | the viewer's GUESS is written; a yes/no question has a `twist` |
| Q4 a real answer | the last line is written first and is not the guess |
| Q5 line 1 | 8 words or fewer is the aim, 11 is the limit; no banned opener [changed 2026-12-24: was "11 words or fewer"; audit W1] |
| Q6 the form is kept | a `spoken` line asks; a `claim` line does not; a `character` line shows who asks; a `you` line speaks to the viewer |
| Q7 same subject | the screen and the voice are about the same thing, and are not the same words |
| Q8 the staircase | two or more small questions planned, and the proof that cracks the guess |

Two more that only a person can judge: **a stake** (a loved story, or a part of their own life) and **frame 0 asks it on
mute** (cover the words: does the picture still raise the question?). The hook lab and the hook scorecard judge the frame.

## 6. The hold: ask, guess, crack, staircase, turn, snap

A good question earns two seconds. This is the plan for the other forty. The six moves are fixed; what fills them rotates.

| When (of a 30 to 55 s video) | Move | What it does | Rule |
|---|---|---|---|
| 0 to 2 s | **ASK** | the question is on screen; motion on frame 0, the narrator's first word is its sound | section 4 |
| 2 to 4 s | **GUESS** | the video says the answer most people would give | spoken, or stamped in 3 words or fewer; honest ("most people say" only when it is true, else "you might guess") |
| by 7 s | **CRACK** | ONE proof on screen that the guess is wrong or not the whole story | a verse card, a count, a date, an object; never set-up |
| 7 s to about 60 % | **STAIRCASE** | two (at most three) small questions; each is ANSWERED, and its answer opens the next with "but" or "so" | a small win about every 12 seconds (a working number, untested); one picture a sentence; each step could go two ways |
| 60 to 75 % | **TURN** | the piece that changes how everything before it looks | new information, never a recap |
| the last line | **SNAP** | the plain answer to the question on screen, 10 words or fewer, said as what IS, never what you SHOULD [changed 2026-12-24: was "25 words or fewer"; audit W3] | nothing after it; no second question in the last 12 s; loop into frame 1 |

Why each move is there:
- **GUESS.** People who commit to an answer want the real one more, and feel the surprise more. Without it the viewer is
  only told things. With it, the viewer is being checked.
  [2026-12-24: the studies behind this found their effect when the VIEWER makes the guess. Where the pace allows, show the guess in the picture or leave half a second for it. Untested.]
- **CRACK.** The proof by 7 s used to be a rule with no job. Its job is to break the guess, so the viewer now KNOWS they
  do not know.
- **STAIRCASE.** One question held for 40 seconds feels like being made to wait. Small answers on the way prove that
  staying pays. A step holds best when the viewer can picture two different ways it could go.
- **TURN, then SNAP.** The turn gives the missing piece; the snap says the answer in one line. Our own curve says: do not
  close the opening question in its own words before the last line (docs/what_holds_rules.md).
- **The loop.** After the answer, the question in frame 1 reads differently. That is the rewatch.

A staircase from this list ("How much wine did Jesus make?"): guess "a few jugs" → crack: SIX STONE JARS (John 2:6) → how
big is one jar? twenty to thirty gallons → so how much is that? the bottle counter runs → but why so much, for a wedding
that was nearly over? → turn: "you have kept the best until now" → snap: "His first sign was not 'enough'. It was too much."

## 7. How it is told (the guide's voice)

1. **Beside the viewer, never above.** "You", "we", "look at this". A guide who found something, not a teacher with a lesson.
2. **Plain talk.** Short sentences, everyday words, the way you would tell a friend at a table.
3. **Stories in the present tense.** "He walks in. Nobody moves."
4. **One story, one object or one person per video.** A big question is answered THROUGH it, never by listing arguments.
5. **Say what we do not know.** "Mark never says why." "Nobody knows where it is." Honesty is part of the pull, and it is
   what makes a channel trusted for years.
6. **Fair to everyone who disagrees.** Each side at full strength, nobody mocked, no church named. Viewers stay for a guide
   who is not trying to beat them.
7. **End on wonder or warmth, never outrage.** Awe is what people share. Outrage brings comments and loses the channel.

Five tellings rotate (they map to variation-engine's structure and narration): the **detective** (clue trail, mystery box),
the **storyteller** (real time, cold open), the **friend at the table** (second person, thought experiment), the **witness**
(a first-person reading of a real document), the **fair judge** (both witnesses). Never the same telling three times running.

## 8. Keeping it sustainable for years

- **A fixed frame, a moving inside.** YouTube's rule against repetitive channels is about videos that feel the same. The
  six moves, the look and the honesty are the frame. The door, the form, the opener family, the structure, the telling,
  the cast, the place and the length all move, and each is logged: `docs/question_log.md` (door, form),
  `docs/variation_log.md` (the shape), `docs/opener_log.md` (the first frame).
- **The ask box.** Every pinned comment asks ONE honest question back. Read the replies for QUESTIONS, not just opinions.
  About every fifth video answers one a viewer asked, and opens with it in the viewer's own words ("Someone asked: ...";
  never a name or a handle). Questions from real viewers pass the "would anyone ask this?" test by definition, and people
  come back to a channel that answers them.
- **Three kinds of question in every month:** a big one people search (God, suffering, the Bible, Jesus), a basic one a
  newcomer needs (a word, a name, a "what is"), and a hidden one that makes a regular viewer feel they noticed something.
- **Tie some to the calendar** (Christmas, Easter, Halloween week, Thanksgiving), because people search the question that week.
- **Proof before rule.** This method rests on research about curiosity and on five measured videos. Log the prediction,
  read the curve (the analytics loop), change ONE thing per video. It becomes a fixed rule when three videos agree.

## 9. The evidence, and how sure it is

| Claim | Evidence | Confidence |
|---|---|---|
| Curiosity peaks for what people half know | Kang et al. 2009; Gruber et al. 2014 | fairly strong |
| Guessing first raises curiosity and surprise | Brod & Breitwieser 2019 | fairly strong (classroom, not video) |
| An unknown name or term gives no curiosity | Dubey & Griffiths 2020 | moderate (abstract only was read) |
| Question headlines against plain statements | worse in a large headline archive (Banerjee & Urminsky, 2021 draft); better in one small Twitter test (Lai & Farbrot 2014) | mixed to negative; clicks, not watching [changed 2026-12-24: was "Question headlines out-click statements"; audit W23] |
| A held-back referent pulls, and is punished when the payoff is thin | Blom & Hansen 2015 | moderate |
| Suspense = the next moment could go two ways | Ely, Frankel & Kamenica 2015 | theory, untested on video |
| Opening a lesson with a mystery holds attention | Cialdini | a teacher's account, not a trial |
| A conversational voice beats a formal one | Mayer; Ginns 2013 | strong, for learning |
| Awe is what gets shared | Berger & Milkman 2012 | strong, for news articles |
| Spoken abstract questions were our weakest opener | our own five videos | small sample |
| Do not close the opening question before the last line | our own curves (Canon at 3.7 s, Forgive at 45 s) | a direction, two videos, in two different places |

**Not supported by anything found:** any target for "stayed to watch"; "questions always beat statements"; yes/no against
why/how (that rule is reasoning from the rows above); exact timings for pattern interrupts. Full notes and links:
`docs/research/2026-12-20_INSTANT_QUESTION.md`.

## 10. Where it sits in the work

- **Ideas.** Run the question hunt (section 3). A list of ideas is checked for rotation the way `docs/ideas/make_question50.py`
  does it (door, form, first word of the question, plus the variation rules). The working list for July to December 2027 is
  `docs/VIDEO_IDEAS_QUESTIONS_50.md` (data: `docs/ideas/question50_data.py`; change the data, never the page).
- **/engage step 4e**, before the hooks are written: fill `docs/<video>/question.json`, pass `tools/qa_question.py`, show the
  owner a short "The question" block (on screen, line 1, door, form, their guess, the crack, the two stairs, the last line).
- **Checklist step A1Q** looks for the file and the log row.
- **Then** swipe-stopper (the first frame + the hook lab: the five first frames are five ways to SHOW this one question),
  variation-engine (the shape), retention-script (the script follows the six moves; qa_script.py), scholar-script (claims).
- The `[3-SECOND HOOK AUDIT]` gains one line: `QUESTION: "<on screen>" · door · form · their guess`.
- **Since 2026-12-21** the hook scorecard enforces it: `hook_plan.json` carries the same `question`, and a plan with no
  question on screen and no gap word heard by 2 s is capped at 80 (gate G1). The audit also names the DEVICE.

## 11. Limits

- The tool reads a PLAN. It cannot tell whether a question is interesting; the stranger test and the cold reader do that.
- The guess is our belief about what viewers think. When the comments show a different guess, change the next video.
- No study has tested this on Shorts. Only uploads can.
- A question that needs a both-sides answer (tattoos, Halloween, "Bible alone") cannot end on a verdict. Its last line must
  still answer the question on screen honestly: what is known, and what is the viewer's to weigh.

## HONEST LIMITS (added 2026-12-24, after the research pass: `docs/research/TOPTIER_2026-12/03_HOLD_VIEWER_RESEARCH.md`)

- No study tests an opening question on Shorts. Field tests of question headlines (on clicks, not on watching) are mixed to negative.
- Our two measured question openings were both yes/no questions. They held 64.0 % (Canon) and 59.1 % (Forgive). Our best video (Joseph, 70.3 %) opened with a claim. Two videos prove nothing either way.
- Curiosity is real but small, and it is strongest when the viewer already knows half. A long wait turns it into annoyance (weak evidence). That is why the staircase matters more than the one big question.
- A question asked first helps people remember ITS answer and does little for the rest. It works far better when the person makes a guess of their own than when they only read the question.
- Our GUESS move, where the narrator says the guess for the viewer, is our own extension. Nothing tests it.
- The rule becomes fixed only when three of our own videos agree. Until then every video logs `question=on` or `off`, and the owner's yes is needed before a video is made without the question on screen.
