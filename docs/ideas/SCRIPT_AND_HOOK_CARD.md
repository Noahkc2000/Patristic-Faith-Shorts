# THE SCRIPT AND HOOK CARD (Christian channel)

One page for the common path, from an idea to a recorded script and a built opening. Made 2026-12-24 (top-tier task 3).
For an ordinary video you need this card, the beat sheet format
(`.claude/skills/christian-storytelling-master/references/BEAT_SHEET.md`) and the claim ledger. Open a long skill only when
a row in section 4 sends you there. Where an older file disagrees with this card, the card wins (the record of every line
that lost: `docs/research/TOPTIER_2026-12/03_AUDIT.md`).
What is proven, what is only borrowed and the one thing to test next, in plain words: `docs/ideas/WHAT_WE_KNOW.md`.

## 1. The path (ten steps, in this order)

| # | Step | Run | Bar |
|---|---|---|---|
| 1 | SCORE THE IDEA before any script | `python tools/idea_score.py --one --title ".." --hook ".." --last ".." --frame0 ".."` | 80 = make it · 65 to 79 = fix the weakest row · under 65 = another idea |
| 2 | LAST LINE FIRST: the answer, 10 words or fewer, a fact | (write it) | it is really in the text or the record |
| 3 | THE QUESTION: one question, the viewer's guess, the proof that cracks it, two small questions on the way | `python tools/qa_question.py --template <video>` then `<video> --add` | 85, no FAIL |
| 4 | THE SHAPE: structure, hook length, opener family, first-2-second device | `python tools/plan_variation.py --type <t> --suggest --dur <s>` then `--check` · `python tools/pick_opener.py --type <t>` and `--devices` | no FAIL |
| 5 | THE BEAT SHEET `docs/<video>/beats.md`: the spine, then 9 to 13 beats, the last beat written first | `python tools/qa_story.py --template <video>` then `<video>` | 85, no FAIL, then the eight tests by eye |
| 6 | THE NARRATION comes out of the sheet; claims; clarity | `python tools/qa_story.py <video> --vo --out voiceover/scripts/<name>.txt` · `python tools/qa_script.py <script> --answer ".."` · `python tools/qa_claims.py <script> docs/<video>/claims.md --sources` · the clarity pass | 85 · 100 · a stranger gets it |
| 7 | FIVE FIRST FRAMES, one pick; the hook plan; THE FIRST CUT ON THE PLAN | `python tools/hook_lab.py --template <video>` then `<video>` · `python tools/hook_scorecard.py --script .. --plan docs/<video>/hook_plan.json` · as soon as the animatic exists: `python tools/qa_firstcut.py docs/<video>/animatic.json`, then `docs/<video>/shots.json` | the pick has a reason · 85 · FIRST CUT ON THE PLAN: PASS (a wrong first cut costs nothing to fix here) |
| 8 | LOG THE PREDICTION and the ONE change this video tests | `python tools/predict_log.py add <video> --lo .. --hi .. --why ".." --change ".." --idea-score .. --hook-score .. --factor idea=.. --factor question=..` | logged BEFORE upload; never edited after |
| 9 | ONE MESSAGE to the owner: the hook audit, THE STORY IN ONE BLOCK, the clarity and accuracy checks, the prediction, the plain script | `python tools/script_gate.py <video> --answer ".."` | every aim has its evidence |
| 10 | AFTER RECORDING and ON THE DRAFT | `python tools/voice_sheet.py` · `python tools/take_picker.py` · `python tools/qa_opening.py <mp4> --name <video>` · `python tools/qa_firstcut.py out/qa/<Comp>_probe.json --words src/data/<name>_words.json --plan docs/<video>/shots.json` · `python tools/qa_retention.py` | VERY ENGAGING · no FAIL · 85 |

When the numbers come: `python tools/predict_log.py result <video> --stayed .. --avg-viewed .. --shown ..`, then `page`.

## 2. The numbers that win

Why we believe each line: **OURS n** = seen in n of our own measured videos · **OUTSIDE** = studies, with their confidence
word · **YOUTUBE** = YouTube's own pages · **HOUSE** = the owner's rule · **GUESS** = a working number nobody has tested.

| What | The rule | Why we believe it |
|---|---|---|
| The idea | A thing the viewer already knows, plus ONE concrete surprise that can be checked (a count, a "never", a thing you can draw) | OURS 1 pair (the same video opened on a stranger: 50 %; on Jesus on the cross: 59 %) · GUESS for the rest |
| Frame 0 | The person or thing line 1 is about; someone already known, in a scene already known; low clutter; ONE clear change against a calm frame | OUTSIDE strong (a still frame is judged within 50 ms: simple and familiar wins; measured on web pages and ads) · OURS 1 pair |
| Words on screen | By 0.5 s: the question, 5 words or fewer is the aim and 7 the limit, close to the face, in words that are NOT line 1 again | HOUSE · OUTSIDE strong (people read about 4 words a second; faces and words are the two strongest eye magnets and they compete; the same sentence on screen and in the voice does nothing or harms) |
| The gap | By 2.0 s: the question on screen, or a gap word heard (never, only, missed, wrong). A CLAIM is as good as a question. Never a bare yes/no question | HOUSE, under test · OUTSIDE debated · OURS: no support yet |
| Line 1 | 8 words or fewer is the aim, 11 is the limit. First word heard by 0.2 s (0.3 at most) | HOUSE |
| Sound under the hook | The narrator's first word is the frame-0 sound. Nothing else under the hook sentence but one soft real recording of something seen. No thud, riser, bell or whoosh | HOUSE (owner 2026-12-12, 2026-12-14) |
| The first cut | It KEEPS the person the video opened on (closer, or a new side). Its time comes from the hook length (snap, standard 2.0 to 2.8 s, held, double); write that length in the hook plan as `hook_len` and the hook score uses its window | HOUSE · OUTSIDE strong for memory (a change of place and people is where viewers lose the thread) · OURS: four curves do not separate on it |
| New place, new people | Never on a set-up line. Bring a new place in on a line that pays something | OURS mixed: Forgive lost viewers on such a jump, Canon is unclear, Prayer held |
| First proof | On screen by 7 s | HOUSE. It helps clarity. It did not protect "stayed" (Goliath: proof at 3.0 s, 60 %) |
| The chain | Every beat is CAUSED by the one before: BUT or THEREFORE at most every 8 s (12 fails). Judge the tie by eye | OUTSIDE strong for memory and understanding, untested for staying · GUESS for the clock |
| Want and stake | Known by 8 s, in the picture if not in the voice | GUESS for the clock |
| Small answers | A reversal, a number shock or a reveal every 7 to 9 s (the script rule, 2026-12-26, skill human-retention-scriptwriter; before: a small question answered at most every 15 s, 20 fails). Each turn brings NEW information; no line only announces | OUTSIDE weak (long waits turn curiosity into annoyance) · OURS mixed for "new information holds": it held in Forgive, not in Prayer |
| The turn | At about 60 to 75 %, in every structure | GUESS (no data for any position) |
| The answer | It is the LAST line. Nothing answers the opening question before it, and nothing ending-shaped comes before it | OURS 2 (Canon answered at 3.7 s, Forgive 4 s before its end: each then lost more than usual) · for "ending-shaped": HOUSE |
| The last line | 10 words or fewer; what IS, never what you SHOULD; cut 0.3 to 0.6 s after it; loop into frame 0; no question or "subscribe" in the voice | OURS 1 (Forgive) · OUTSIDE strong (what people remember of an experience is its strongest and its last moment) |
| Sentences | 11 words or fewer (Scripture's own words to 16); plain words | HOUSE · OUTSIDE weak |
| Pace | The word budget is counted at 155 words a minute (the script rule, 2026-12-26: 45 to 50 s = 115 to 130 words, 60 s = 145 to 155 words). Our narrator measures about 157. Never time-stretch. ONE planned pause, before the last line | HOUSE · a taste, not a limit |
| Length | 45 to 60 s (the script rule, 2026-12-26; before: 30 to 55 s). Never padded: a smaller idea is told shorter and the owner is told | HOUSE · YOUTUBE: "There's no universal 'ideal' length" |
| Rate of change | Something changes every 1.5 to 3 s; no shot unchanged past 4 s; one hold-then-snap | HOUSE |

## 3. What every video logs (this is how the next uploads teach us)

- BEFORE: the idea score, the hook score, the predicted band with its reason, the ONE change, and its factors
  (`idea = story-surprise | hard-question`, `question = on | off`).
- AFTER: stayed to watch, average viewed AND shown in feed. "Average viewed" counts only the viewers who stayed, so read
  the two together. Without "shown in feed" nobody can tell luck from a real change.
- The plain guess for any video is **57 to 70 %** (our six measured videos). A result inside that band is ordinary. A
  method is trusted only when five scored predictions beat the plain guess: `python tools/predict_log.py`.
- One change per upload, in the order `python tools/predict_log.py plan --factor "idea:story-surprise|hard-question"
  --factor "question:on|off"` prints. Twelve uploads can show a true difference of about 6 points. Smaller effects cannot
  be learned from "stayed to watch" at this pace: look at the curve (`tools/retention_sheet.py`, `tools/script_curve.py`).

## 4. When to open a long skill

| When | Open |
|---|---|
| You cannot find the question, or it is a yes/no question | skill `instant-question` (the eleven doors, the four forms) |
| The first second is not "very engaging" by eye | `.claude/skills/swipe-stopper/references/OPENING_GATE.md`, `FIRST_2_DEVICES.md` |
| The sheet fails a pillar; a holy figure needs a want or a struggle | `.claude/skills/christian-storytelling-master/references/BEAT_SHEET.md`, `STAKES_AND_REVERENCE.md` |
| A claim is debated, a number needs its basis, a Greek or Hebrew word | skill `scholar-script` |
| The shape repeats the last videos | skill `variation-engine` |
| A stranger would not get a line | `.claude/skills/apostolic-shorts/references/CLARITY_PASS.md` |
| Titles, series, the upload boxes | skill `channel-growth` |
| The owner sent numbers | `tools/yt_stats.py`, `tools/retention_sheet.py`, `tools/predict_log.py result` |

## 5. Do not spend time here

None of these went with a better "stayed to watch" on our videos, or YouTube itself says it is not a lever:
making the first-second movement bigger · brightness above the floor (55 mean, 120 range) · the key word earlier than
2 s · eye contact · a push-in · a sound hit on frame 0 · which opener family (rotate for variety only) · the exact time of
the first cut · posting hour, weekday or frequency · tags and many hashtags · a "right" length · asking for a subscribe ·
replying "in the first hour" · chasing loops for the numbers · outside "benchmarks" · polishing a finished video.

## 6. Honest limits

- Six measured videos, none with "shown in feed" written down. Every line marked OURS is a direction, not a law.
- No outside study measures staying on a short faith video. The OUTSIDE lines are about memory, understanding, clicks or
  remembered liking. Each is a prediction to test.
- The idea score and the hook score are checklists. On our six videos the idea score did not rank them as the viewers
  did, and the hook score's one scored prediction missed (Goliath: 70 to 76 % predicted, 60 % real).
- YouTube does not say how many seconds "stayed to watch" covers, and publishes no weights and no benchmark. In real feed
  logs views split into fast skips and finishers, so judge an opening on its first 5 to 9 seconds, never on one second.
- Reverence, honesty and clarity rank above every line on this card.
- Sources: `docs/research/TOPTIER_2026-12/03_HOLD_VIEWER_RESEARCH.md`; the ranked levers: `03_LEVERS.md`.
