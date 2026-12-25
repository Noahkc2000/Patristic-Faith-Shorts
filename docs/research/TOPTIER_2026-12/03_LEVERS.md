# What to work on, and what to stop working on (task 3, 2026-12-24)

This page ranks the things most likely to raise "stayed to watch" and "average percentage viewed" for THIS channel.
It is a ranking of bets. It is not a promise, and no number here is a forecast.
The short version in plain words (what is proven, what is borrowed, the one thing to test next): `docs/ideas/WHAT_WE_KNOW.md`.

**How the rank was made.** How sure we are, times how much it could matter, times how cheap it is to do.
A thing our own curves showed ranks above a thing only studies showed. A thing only big channels do ranks below both.

**The words in the tables.**
- OURS 3 = three of our own measured videos showed it. OUTSIDE = published studies. YOUTUBE = YouTube's own Help pages.
- Confidence is one word: certain, strong, debated, weak, our guess. "Strong outside" means good studies agree. It does not
  mean anyone tested it on Shorts: almost nothing has been.
- We have six measured videos. That is a direction, not a law.

The sources for every line are in `03_HOLD_VIEWER_RESEARCH.md` (short) and `03_sources/` (full).

---

## 1. The dozen, in order

| # | The lever | Why we believe it | Confidence | Do we do it now? | Is it measured? |
|---|---|---|---|---|---|
| 1 | **The answer is the last line. Then the video stops.** | OURS 2: Canon answered at 3.7 s and lost 25.8 % of the people watching in the next seconds (15 to 18 % in our other three curves); Forgive answered 4 s before its end and its last line lost twice its trend. Prayer was counted here before and does not belong: its loss is in the final second. OUTSIDE: people judge an experience by its peak and its END, hardly by its length (r = 0.58 across 174 effects). | weak for us, strong outside | Yes, since 2026-12-20. Furnace and Nicholas are built this way. No upload has tested it yet. | Yes: `qa_story.py` (pillar 6), `qa_script.py` (S9, S12, S13, S18) |
| 2 | **The first cut keeps the person we opened on.** No cut to a new place with new people on a set-up line. | HOUSE. Our four curves do not show it: from 2 to 7 s Prayer and Joseph (kept the person) lost 18.6 and 21.5 % of the people watching, Forgive and Canon (left them) 20.6 and 24.0 %. Set-up jumps are mixed: Forgive lost, Canon is unclear, Prayer held. OUTSIDE: a cut makes the viewer find their place again. | weak | A rule since 2026-12-16, but nothing ever looked at the picture. | **New:** `qa_firstcut.py` reads the PLAN (the animatic, then the shot table) before anything is drawn, and the finished picture afterwards |
| 3 | **One second to know what this is.** Frame 0 shows the person line 1 is about, someone already known, in a simple picture. | OURS 1 pair: Forgive went from 50 % (a stranger in a dim room) to 59.1 % (Jesus on the cross). OUTSIDE: a still picture is judged in a twentieth of a second, and simple and familiar wins (measured on web pages). | weak for us, strong outside | Yes. | Partly: `hook_scorecard.py` S1 to S3 read the plan, not the pixels. `idea_score.py` row K |
| 4 | **Pick the idea before the script: a known story with ONE concrete surprise you can check.** | Our best video is a known story with a concrete detail (Joseph, 70.3 %). Our weakest is a question of doctrine (Forgive, 59.1 and 50 %). OUTSIDE: 8 in 10 US adults know the famous stories by name; 2 to 3 in 10 know doctrine words. | our guess | **New:** every idea is scored before a script exists. | Scored by `idea_score.py`. Honest note: on our six videos the score did NOT rank them the way viewers did. It is a checklist until the ledger proves it. |
| 5 | **Every beat happens because of the one before** ("but", "therefore", never "and then"). | OUTSIDE: events tied by cause are remembered better (r = 0.29), and a scrambled order costs about d = 0.44. Never tested on staying. About 9 of our 25 older scripts read as lists. | strong for memory, our guess for staying | Yes, since 2026-12-22 (the beat sheet). | Yes: `qa_story.py` (pillar 2) |
| 6 | **Small answers on the way**, so the wait for the big one never gets long. | OUTSIDE: a long wait turns curiosity into annoyance. A question asked first helps people take in ITS answer, and little else. | weak | Yes (the staircase). | Yes: `qa_story.py` (pillar 5), `qa_question.py` (Q8) |
| 7 | **New information at every turn.** No line that only announces what is coming. | OURS mixed: a turn that brought something new held in Forgive, not in Prayer. A line that only announces a story lost more viewers than its trend (Forgive, 1 curve). | weak | Partly. | Yes: `qa_script.py` (S19), the `adds:` field of the beat sheet |
| 8 | **Say it when you show it. Label the thing itself. Never put the same sentence on screen and in the voice.** | OUTSIDE: showing a thing as it is said (g = 0.78), a label on the thing (g = 0.63). The same sentence heard and shown at once does nothing or harms. All measured on learning. | strong for understanding | Yes (the words kit, the picture board). | Yes: `qa_text_size.py`, `picture_board.py`, the ECHO mark in `qa_story.py` |
| 9 | **An open gap by 2 seconds that is not a yes/no question.** | Curiosity is real but small. Question headlines test mixed to negative. Our two question openings (both yes/no) held 64.0 and 59.1 %; our best opened with a claim. | debated: UNDER TEST | Yes (the house standard). A claim that opens a gap is as good as a question. | Yes: gate G1 in `hook_scorecard.py`, `qa_question.py`. Log `question=on` or `off` with every prediction. |
| 10 | **The shortest length that lands.** | Forgive lost viewers in the seconds that ran on after the answer. YOUTUBE: there is no ideal length. | weak | Yes (30 to 55 s, chosen per idea). | Partly: the word budget in `qa_script.py`; the retention sheet after upload |
| 11 | **One subject area, and a series name in the title**, so the feed can learn who the channel is for. | YOUTUBE: videos are recommended viewer by viewer. Observed: one strong history channel names its series in every title. | our guess | Partly (series are planned). | No. Log `series=yes` or `no` with every prediction. |
| 12 | **Honest measuring.** Write down "Shown in feed". Predict before every upload. Change ONE thing per upload. | Arithmetic: our videos differ by about 4 points anyway. With 1,000 people shown, chance alone moves the number by about 3 points. | certain | **New.** | Yes: `predict_log.py` (score, baseline, plan, effects) |

**What the top three have in common:** each one came out of a curve INSIDE one of our own videos, where we could see the
second viewers left. That is the best evidence we have. Rows 4 to 11 are good reasons to try something, then measure.

---

## 2. Do not spend time here

Each line is something we have spent hours on, or that advice pages push. None of it is shown to hold viewers.

| Do not spend time on | Why |
|---|---|
| Making the first-second movement bigger | Our best video was nearly still (Joseph, 70.3 %). The one that moved most held 59.1 %. No study shows it either. The opening gate stays as the owner's bar for craft: an opening must be seen, alive and judged hard. It is not a dial to turn up. |
| A brighter first frame, past the floor | Joseph and Forgive had the same brightness numbers. Keep the floor (55 mean, 120 range) and stop there. |
| Getting the key word in before 2 seconds | An earlier key word did not go with a better number on our videos. |
| Eye contact on frame 0 | The studies that found it used photographs. Drawn faces showed no such effect. A drawn face's gaze is still useful as a pointer. |
| A camera push-in as "the hook" | The idea that things coming toward the viewer grab attention was taken back by its own authors. A push-in is camera craft. |
| A sound hit on frame 0 | No evidence, and the owner's rule is the voice alone under the hook sentence. |
| Rotating the opener family to raise the number | Three families have one measured video each: 63.3, 64.0 and 64.5 %. Keep rotating for variety and for YouTube's repetitive-content policy. |
| The exact time of the first cut | No study tests a pacing rule on vertical short video. WHO is on screen after the cut is what our curve showed. |
| Posting hour, weekday, posting more often | YOUTUBE: "publish time is not known to impact a video's long-term performance", and quality before frequency. |
| Tags, more than 3 hashtags, #Shorts | YOUTUBE does not list them as signals. |
| A "right" video length | YOUTUBE: there is no universal ideal length. |
| Asking for subscribes, likes or comments in the voice | The subscribe signal is weak, and none of the strong channels we looked at asks. |
| Replying to comments in the first hour | No source for a first-hour effect. Reply because it builds regular viewers. |
| Chasing loops and replays | A replay adds a view and watch time. YouTube has not said it lifts reach. Keep the loop because it is good for the viewer. |
| Outside "benchmarks" such as "70 % is the floor" | One consultant's 2023 sample of large channels. No independent benchmark exists. Our ordinary range is 57 to 70 %. |
| Pushing the hook score past 85 | The score is a checklist. Scored once against a real number, it missed by 13 points. |
| Polishing videos that are already finished | One change per upload teaches us something. A fifth pass on an old video teaches nothing. |

**Worth ONE honest test later, not now:** word-by-word captions against short phrases (one small study says single words
pull the eyes off the picture more) · the narrator saying the viewer's guess for them · a series name on frame 0.

---

## 3. How we learn fastest from the next uploads

**The problem.** Our six videos held 59 to 70 % (average 63.5, spread about 4 points). So if the next video holds 5 points
more, that alone proves nothing: videos differ that much by themselves. One video cannot settle a question. A pattern can.

**The habit (every upload, two minutes).**
1. Before the script: `python tools/idea_score.py` (the idea's eight rows).
2. Before the build: `python tools/predict_log.py add <video> --lo .. --hi .. --why ".." --change "the ONE change"`.
   The plain guess for any video is 57 to 70 %. A narrower guess needs a reason you can name.
3. After the upload, at the same point each time (for example day 7), the owner reads three numbers in YouTube Studio:
   **Shown in feed**, **Stayed to watch**, **Average percentage viewed**. Then:
   `python tools/predict_log.py result <video> --stayed <percent> --avg-viewed <percent> --shown <number>`.
4. `python tools/predict_log.py score` says whether our predictions beat the plain guess. After five scored predictions
   we will know whether any of our scores can forecast. So far: one scored, and the plain guess won.
5. If the owner sends the retention graph: `yt_stats.py` and `retention_sheet.py` as before. Read the curve in TWO parts:
   what was lost in the first 5 seconds (the opening), and how steeply it falls from 5 seconds to the end (the story).
   Note the percent still watching at 3, 5 and 9 seconds side by side.

**One change per upload, in a fixed order.** `python tools/predict_log.py plan` prints the order. With two things to test
it looks like this (one thing flips each time):

```
 1. idea = story-surprise · question = on
 2. idea = hard-question  · question = on     <- flips idea
 3. idea = hard-question  · question = off    <- flips question
 4. idea = story-surprise · question = off    <- flips idea
 5. idea = story-surprise · question = on     <- flips question
 ... and so on to 12
```

After twelve uploads each choice has six videos. That is enough to show a true difference of about 6 points or more.
A smaller difference cannot be learned from "stayed to watch" at this pace, and we should not pretend it can.

- **`idea`** needs no one's permission: every idea is already one kind or the other. We only have to write it down.
- **`question = off`** means a video with NO question on screen at frame 0 (a claim in the voice opens the gap instead).
  The owner's standard says every video plants its question on screen, so this half of the test waits for his yes.
  Without it, we test `idea` alone and every video keeps its question.

**When a belief becomes a rule.** After three videos agree. An option (an opener family, a structure) is ranked by its
results only when three or more measured videos used it. `pick_opener.py` and `plan_variation.py` now follow this.

**What ten or twelve uploads cannot tell us.** Differences under about 6 points. Anything about two things changed at once.
Whether a result was the season or the topic. For those, the curve inside each video is the better teacher.

**What only the owner can do** (one minute each, in YouTube Studio or on his phone): the six checks listed in section 3 of
`03_HOLD_VIEWER_RESEARCH.md`, and writing down "Shown in feed" with every number he sends.

---

## 4. Honest limits of this page

- The ranking is judgement. Only rows 1, 2, 3 and 7 rest on our own curves, and those are one to three videos each (the list with its evidence: `docs/what_holds_rules.md`).
- "Strong" evidence about memory or learning is not evidence about swiping.
- Nobody has published what holds viewers of Christian Shorts. Our own uploads are the only real test.
- The idea score and the hook score are checklists of what we believe. Neither has predicted a real number yet.
