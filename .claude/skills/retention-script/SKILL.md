---
name: retention-script
description: Write (or rewrite) the SCRIPT of any Short on either channel for high engagement and long watch time, designed together with the animation — load it for every new script, hook, rewrite or re-record, inside /engage (Christian) and original-shorts-storyteller (Stickman), and whenever the owner says script, watch time, retention, engagement, "people swipe", "drop-off". Gives the evidence-based rules (curiosity gap at the half-known sweet spot, but/therefore causal chains, one picture per sentence, refrains the viewer predicts, nothing ending-shaped before the payoff), the second-by-second retention map from the owner's own curves, the script-as-shot-table format, the pre-recording scorer tools/qa_script.py, and the post-upload learning loop. Channel skills still decide VOICE and RULES; this skill decides STRUCTURE.
---

## WHAT TO DO (ten lines, added 2026-12-24)

1. Christian channel: the script is written as ONE beat sheet (skill christian-storytelling-master). This skill is the craft behind it.
2. Pick a familiar story with one hidden, checkable detail. Score the idea before writing: `python tools/idea_score.py`.
3. Write the last line first: the answer, 10 words or fewer, what IS.
4. Line 1 is 8 words or fewer (11 at most). It opens a gap. It does not label the subject.
5. Every beat happens BECAUSE of the one before: "but" or "therefore", never "and then".
6. One picture per sentence. Say a thing when you show it. Never put the same sentence on screen and in the voice.
7. Pay a small answer on the way, at most every 15 s. Put the TURN at about 60 to 75 %.
8. Christian channel: the answer is the LAST line. Nothing ending-shaped comes before it, and nothing comes after it.
9. Check: `python tools/qa_script.py <script> --answer "..."` (85 or more, no FAIL). Budget 157 words a minute (seconds x 2.6).
10. The whole path, with every number that wins: `docs/ideas/SCRIPT_AND_HOOK_CARD.md`.

**Since 2026-12-26 the script rule comes first** (skill human-retention-scriptwriter: the owner's nine hard rules, every
channel). The script is written there, three lines a beat, and passes `python tools/qa_human_script.py`. Score the narration
with `python tools/qa_script.py <script> --wpm 155 --answer "..."`.
Where this page and that skill differ, that skill wins: sentence lengths swing between 12 to 16 words and 1 to 5 words
(not "all under 12"; none over 16); a reversal, a number shock or a reveal every 7 to 9 s (not every 15 s); the word
budget is counted at 155 words a minute (not 157); a Short is 45 to 60 s, never padded. Everything else here still holds.


# Retention Script — know before recording whether people will stay

Owner (2026-12-10): *"write scripts to go along with your animated skills of engagement … knowing ahead of time what would
create very high engagement and long watch time for every video."* Evidence and sources: `docs/research/SCRIPT_RETENTION_RESEARCH.md`
([R] research · [O] our own retention curves · [C] consistent craft). The owner is a beginner: explain choices in plain words.

**Channel split.** Christian channel: voice, wording and honesty from `docs/CHANNEL_DIRECTION.md`, the CLARITY PASS and the
four aims (`apostolic-shorts`); Stickman: the "Calm Voice, Loud Picture" house style (`original-shorts-storyteller`). This skill
is only the STRUCTURE both share. Reverence and truth beat every retention rule.

## 1. The seven laws (why people stay)
1. **Half-known beats unknown** [R: Kang 2009, replicated]. Curiosity peaks when viewers partly know the answer. Best topic =
   a story they know + a detail they never noticed. Test: can a viewer say "I know this story" AND "wait, I never saw that"?
2. **A gap they can feel closing** [R: Loewenstein, curiosity about a half-known thing; unfinished tasks are NOT remembered better, 2025 meta-analysis] [changed 2026-12-24: was "[R: Loewenstein; Ovsiankina]"; audit W13]. One question is open at every second — never zero (they leave)
   and never more than 2–3 at once (they get lost). The gap widens first (line 2), then narrows in steps, and closes on the last line.
3. **But / therefore, never "and then"** [C: Parker & Stone]. Every beat is caused by the last one or reverses it. A beat you can
   delete without breaking the chain gets deleted. [2026-12-24: well supported for memory and understanding (events tied
   by cause are recalled better); never tested on whether viewers stay; audit W24]
4. **A story carries the point** [R: narrative transportation]. A person, a place, a choice, a consequence. Explanation lines
   only between story beats, one at a time.
5. **Every sentence is a picture** [R: concreteness; C: say-it-see-it]. Nouns you can draw and verbs you can see. If the
   animator can't draw a sentence, rewrite it. One sentence ≈ one shot ≈ 1.5–3 s.
   A rule for clarity and for the ear, not a proven way to hold viewers (long sentences, few picture words):
   [2026-12-24: our own two curves (24 sentences) did not show this]
6. **Let them work it out** (the owner's first aim). Use a refrain or pattern the viewer can PREDICT ("He gets up." ×3), then
   confirm it with evidence ("Matthew writes the same words three times"). Discovery holds better than being told.
7. **Nothing ending-shaped before the end** [craft rule; our curves do not show it: Prayer stayed level through "It didn't."]. No line before the payoff that sounds final ("It didn't.",
   "And so…", "In the end…"). The payoff is the last line, short, and the cut comes 0.3–0.6 s after it.

## 2. The retention map (second by second, from the owner's own curves)
| Where | What the script must do | Measured reason |
|---|---|---|
| 0–3 s | Hook stack: the picture, line 1 (≤ 8 words) and the on-screen text say one tension (swipe-stopper family) | the opening is where most viewers are lost; YouTube does not say how many seconds "stayed to watch" covers [changed 2026-12-24: was "1 in 3 decide in the first second"; no primary source; audit W13] |
| 3–7 s | Line 2 WIDENS the gap; never answer the hook. **Christian channel (2026-12-16): the FIRST PROOF lands by ~5 s (≤ 7 s)** — a checkable fact ON SCREEN (a ledger, a verse card, a crossed-out date), never set-up or a role-play; the first cut keeps the hook's subject. Write the PROMISE NOTE in `docs/<video>/hook_plan.json`: promise · first proof ≤ 7 s · second instalment 12–18 s · TURN at about 60 to 75 % · the ANSWER = the last line [changed 2026-12-24: was "answer 60-75 %"; audit W2]. Score it: `tools/hook_scorecard.py` (≥ 85) — swipe-stopper `references/PLAYBOOK_0_7S.md` | Joseph's proof at 2.9 s → 70.3 % stayed; Forgive's first insight at 12.5 s → 50–59 %; canon answered at 3.9 s → −30 points 4–8 s |
| 4–20 s | Only action + a new visible fact every ~2 s; no context, maps, dates, document close-ups (unless they ARE the proof); every beat joined by but/therefore, in causal order (intact causal order raises transportation, d = .44) | the decision zone (prayer/canon curves) |
| ~12–18 s | (40–55 s videos) the SECOND instalment: a new concrete fact/picture that widens the gap again — the first wave of doubt arrives here (FIRST_2_SECONDS_RESEARCH E8) | a vendor figure with no method (about 60 % left at 15 s): do not plan by it [changed 2026-12-24: no primary source; audit W13]; our own: Forgive v10 −9 at 16–20 s |
| 35 to 60 %, optional | RE-HOOK, only if the story needs one: no fixed percent is proven [changed 2026-12-24: was "35-60 % RE-HOOK" as a fixed step; audit W15]. A new fact or question that reframes ("Three times, Matthew writes the same words") | the sag |
| about 60 to 75 % | **The TURN: the step that changes the story.** A planning default, not a measured law. The ANSWER to the opening question is the LAST line; small answers to small questions are paid on the way [changed 2026-12-24: was "60-75 % The ANSWER, in one plain line"; audit W2. Other channels may still answer here] | Forgive answered its question here and lost twice the expected viewers on its last line |
| 75–95 % | What the TURN sets off: a bigger step of the SAME story ("But the Bible does give him one word."). The opening question stays open; no new question in the last 12 s [changed 2026-12-24: was "SECOND TURN: a bigger reveal opened by the answer"; audit W2] | Forgive and three cold reads of Bury: a second question after the answer sounds like a slogan |
| last line | PAYOFF ≤ 10 words, echoes line 1 (loop seam), no wrap-up; the peak line and the payoff are ONE beat | prayer lost viewers before a late payoff |

**Pace (Christian channel, 2026-12-16):** Marcus at about 157 words a minute (measured on our narrator; a taste, not a limit) with real 0.3–0.5 s pauses before key lines [changed 2026-12-24: was "150-165 wpm"; audit W17]. Older adults
lose comprehension at fast speech (Murphy 2023, ≈ 330 per arm) and gain from pauses; never speed up or time-stretch a line.
Don't justify open loops with "Zeigarnik" (failed to replicate, 2025 meta-analysis) — they work through curiosity about a
half-known answer. Evidence: `docs/research/RETENTION_MAX_RESEARCH.md`.

## 3. Writing order (every script)
1. **Angle**: state the familiar story + the hidden detail in one line (law 1). If there is no hidden detail, find another idea.
2. **Last line first** (≤ 10 words; share a word or image with line 1 for the loop).
3. **Hook**: run `python tools/pick_opener.py`, write 3 options inside the family, pick one (HOOKS.md tests).
4. **The chain**: list the beats as `BUT …` / `THEREFORE …`. Under each beat, write the viewer's open question at that moment.
5. **Lines**: one picture each; vary lengths (short-short-long); present tense for story scenes; names tagged once; numbers concrete.
6. **Script-as-shot-table**: write every line WITH its picture · camera · on-screen text · sound · device (the table in
   `docs/joseph/script.md` is the model). No picture → rewrite the line, before any recording.
7. **Score it**: `python tools/qa_script.py voiceover/scripts/<name>.txt --answer "<phrase that answers the hook>"`
   (`--stickman` for that channel) → ≥ 85 and no FAIL. Then the Clarity check (Christian) or the storyteller self-check (Stickman).
8. **Read it aloud once, muted picture in mind**: does each sentence change what the viewer sees?
9. After the voice: `tools/tighten_vo.py` → `tools/qa_pacing.py` (real timings replace the estimate).

## 4. Line craft (quick list)
- Line 1: 8 words or fewer is the aim, 11 is the limit [changed 2026-12-24: was "Line 1 ≤ 8 words"; audit W1]; concrete (a name, a number or a picture), no banned opener; line 2 escalates.
- **Front-load line 1 (2026-12-10):** the word that opens the gap (never, only, missed, wrong) is heard by 2.0 s, or the
  question is on screen from frame 0. Earlier was not better on our videos [changed 2026-12-24: was "heard by ~1.0-1.2 s"; audit W10]. Start ON the stake, not a lead-in ("Joseph never says a word." not "The man who raised Jesus never
  speaks."; "Constantine picked your Bible. Or did he?" not "You've probably heard Constantine picked…"). On
  screen from frame 0: the question, 5 words or fewer is the aim and 7 the limit, in words that are NOT line 1 again
  [changed 2026-12-24: was "The headline on frame 0 uses the same words"; audit W4].
- Max ~20 words a sentence; never three sentences over 14 words in a row. Christian channel: 11 words or fewer a sentence,
  Scripture's own words to 16 (the beat sheet, `tools/qa_story.py`) [added 2026-12-24, second pass].
- Kill fog words (significance, concept, essentially, ultimately, profound, aspect, meaning).
- Use rhythm: three short beats, then a longer one; one deliberate pause (`...`) only right before the payoff word.
- Few voices: ≤ 2 sources besides Scripture (Christian); ≤ 3 new names per 10 s.
- A question the viewer can't answer yet = good; a question the video never answers = forbidden.
- Comment question: one honest, debatable question for the pinned comment (not spoken as a wrap-up).

## 5. Predict, then learn (the loop that makes this master-level over time)
1. Before recording: the qa_script score + the retention map. Write a one-line PREDICTION into the video's `docs/<video>/script.md` (copied into `docs/engagement_log.md` when it ships)
   ("expect the dip at the Luke line ~31 s").
   [2026-12-24: also log the "stayed to watch" guess with `python tools/predict_log.py`. A script or hook score is a
   checklist of practices, not a forecast; the plain guess for any video is 57 to 70 %; audit W21]
2. After upload (≥ 1,000 impressions): the owner's retention screen recording →
   `python tools/retention_from_recording.py <rec.mp4> src/data/<name>_words.json --dur <s> --stayed <%>` → which LINE each
   drop sits on + the diagnosis (hook / coherence / slow bleed / mid-clip cliff / end drop; `tools/diagnose_retention.py`
   works from typed numbers too).
3. Compare with the prediction; add one row to §6 and, if a checker rule missed it, add the rule to `tools/qa_script.py`.

## 6. Lessons from real numbers (add a row per measured video)
| Video | Stayed % | What the curve showed | Rule it created |
|---|---|---|---|
| Canon | 64.0 | steep loss 4–8 s after "He didn't." at 3.9 s | never answer the hook before ~8 s (qa_script S9) |
| Prayer | 63.3 | level from 48 to 51 s, through "It didn't."; 21.5 points gone in the FINAL SECOND, on the last two words; about 4 points on "Let this cup pass from me." at 45 s [corrected 2026-12-24: was "−23 points after It didn't."] | read the final second by itself; nothing ending-shaped before the payoff stays a craft rule (S12) |
| War | 64.5 | middle held (65–81 % viewed) | the main loss is at the opening (YouTube does not publish which seconds) → swipe-stopper [changed 2026-12-24: was "first-second swipes are the main loss"; audit W13] |
| Joseph | 70.3 | 167 % start (replays), 95 % at 12 s, last 40 % a slow fall (77 to 69 %, 0.48 points/s, about what its own trend expects), end 69 %; the predicted dip at the Luke line never came | a refrain the viewer predicts + a late promised reveal ("one word") may help the end (the curve cannot say); a late answer is fine when small pieces are paid all the way (watch rule, 1 video) |
| Forgive (v10) | 59.1 | −16 at 4–6 s when the first cut left Jesus for a stranger; knee 16–20 s when a second parable restarted with a number dump; −0.95 points/s over the last 40 % (four citations in 18 s); −5 in the last 4 s | keep the hook's SUBJECT on screen through the first cut; never restart the story after its point has landed; late lines must be new events or turns, not citations (watch rules, 1 video) |

**Watch rules from the 2026-12-14 numbers** (1 video each → warnings, hard rules once 3 videos agree):
- Keep the hook's subject on screen through the first cut (craft rule: from 2 to 7 s Prayer and Joseph kept the person and lost 18.6 and 21.5 % of those watching; Forgive and Canon left them and lost 20.6 and 24.0 %).
- Never restart the story after its point has landed; the bigger version is the next step of the SAME story (Forgive knee 16–20 s).
- After ~55 %, lines are new events or turns; at most one witness per point, the rest in the pinned comment (`qa_script.py` S17).
- A refrain the viewer predicts + a promised final reveal: Joseph fell only 0.48 points/s over its last 40 % (Forgive 0.94). That is about what Joseph's own trend expects, so it is a direction, not a finding.

## 7. Worked example — Joseph (2026-12-10, qa_script 100/100)
Angle: everyone knows Joseph from Christmas; nobody notices he never speaks. Last line first: "The name he gave the boy... Jesus."
(echoes "Jesus" in line 1). Chain: never speaks → BUT his bride is pregnant → THEREFORE he plans to leave → BUT an angel says
take her → he gets up → BUT Herod → he gets up → Herod dies → he gets up → re-hook: Matthew's same word three times → even at
twelve, Mary speaks → answer: he doesn't say, he gets up → second turn: one word → payoff: Jesus. Full table: `docs/joseph/script.md`.
[2026-12-24: read "answer" in this older example as the TURN. In a new script the answer to the opening question is the LAST line; audit W2]


## Christian scripts: `--christian` (2026-12-16)
Pass `--christian` to `tools/qa_script.py` for every Christian-channel script: it adds the channel's concrete nouns (bishop, manger, innkeeper, sleigh, daughters, sell…) to the picture-word list, so a story line with a clear picture is not flagged as abstract. Default scoring (Jobs, Hard to Fathom (3D)) is unchanged. Santa: 72 without, 92 with.

## 2026-12-19 LEAVE ROOM FOR ONE HERO MOMENT (Ultra T14)
Each Christian script names its ONE hero moment (the action the story turns on) in the shot table and leaves 2.5-5 s for
it: a short line, then a pause, or one slow line over the action. Follow the order of events in the text. Recipe:
`docs/research/ULTRA_2026-12/14b_ACTING_BUILD.md` section 5.

## 2026-12-20 THE SCRIPT ENGINE, ROUND TWO (Ultra T27)
Four tools join `qa_script.py`. Guide and numbers: docs/research/ULTRA_2026-12/27_SCRIPT_ENGINE.md.
- **`tools/script_curve.py <words.json> <curve.csv>`**: lines every SENTENCE up with the real retention curve and says
  which lost more than the video's own falling trend expects. Run it whenever the owner sends a curve. What our two
  curves say (Joseph, Forgive; 24 sentences, a direction, not a law): sentence length and picture-word count explain
  nothing; what costs is (a) a line that closes the opening question before the last line, and the line after it
  (Forgive: 2.0 times expected), (b) a short line that only announces a new story, over a new place with new people
  (Forgive "Jesus told this story.": 1.4 times, 9 points lost in 4 s). What holds: a turn that brings NEW information
  (Forgive, 0.4 to 0.5 times). The curves were read off a graph in steps (Joseph 0.7 points, Forgive 0.3): a mark with
  a ? is inside that reading error and proves nothing. Three early findings from Joseph were withdrawn for that reason.
- **S18 and S19 in `qa_script.py`** are (a) and (b) as checks. Forgive now scores 84 (it was 92 and passed); Joseph 100.
- **`tools/cold_reader.py`**: a stranger hears the script ONCE. Write the intent first. The reader is strict and noisy:
  fix the lines where it is LOST, read its questions, and trust a fault that two readers share.
- **`tools/picture_board.py`**: one picture a line, four rungs of the ladder or more, three or more not literal, a named
  thing in its picture. An animatic's shot list is already a board.
- **`tools/script_gate.py <video>`**: the four aims and the clarity pass in one block, each with its evidence.
- An ENDING lesson that all three sources agree on (the Forgive curve, S18, three cold reads of Bury): when the main
  question is answered and the script then opens a SECOND question in its last 12 seconds, viewers hear a slogan, not
  an answer. Either the second question is the payoff and is set up early, or it is cut.

## 2026-12-20 AFTER EVERY UPLOAD (Ultra T29)
Numbers go into `docs/<video>/stats.json` with `tools/yt_stats.py`; `tools/retention_sheet.py <video>` puts the curve beside what
was said and what was on screen; `--page` rebuilds `docs/WHAT_HOLDS_OUR_VIEWERS.md` (use that page, and its table of beliefs with
the number of videos behind each, in place of adding rows to section 6 above). One change for the next video per sheet.
Guide: docs/research/ULTRA_2026-12/29_ANALYTICS_LOOP.md.

## 2026-12-20 THE INSTANT QUESTION: the script follows six moves (Christian channel)

Load `.claude/skills/instant-question/` with this skill. A script is now written to six moves: ASK (0 to 2 s, the question
on screen), GUESS (2 to 4 s, the answer most people would give), CRACK (by 7 s, one proof that the guess is wrong or not the
whole story), STAIRCASE (two small questions, each ANSWERED, each answer opening the next with "but" or "so"; a small win
about every 12 seconds (a working number, untested)), TURN (60 to 75 %, new information), SNAP (the last line answers the question on screen). Law 2
("a gap they feel closing") is now planned, not hoped for: the two stairs are written in `docs/<video>/question.json`
before the script, and `python tools/qa_question.py <video>` must pass. The voice is the guide beside the viewer ("you",
"we", plain talk, present tense for stories, say what we do not know, end on wonder). Nothing here changes qa_script.py.

## 2026-12-21 A WANT AND A STAKE, and HOLD THEN SNAP (from the story research)

Research: `docs/research/2026-12-21_GREAT_STORY_ANIMATION.md` section 2. Of the story rules that working studios name, this
skill had all but one.

**A want and a stake.** A story is someone who WANTS something and what is LOST if they fail (Pixar's story rules 16, 6
and 19; craft consensus, not a study). Our scripts explain well and often have nobody who wants anything, so they play as
a lesson with pictures. Before the shot table, write two lines in `docs/<video>/intent.json` or the script file:

- `want`: who wants what, in one plain sentence ("The hosts have run out of wine and the feast is not over.")
- `stake`: what is lost if they fail ("Shame on the family for years, in a village that never forgets.")

The viewer should know both by about 8 s, in the picture or the words. Even a "how much / why / what really" video has one:
the person inside the famous story. The question on screen is what the VIEWER wants to know; the want is what the PERSON
in the story needs. A video with both holds twice. This is not a new section of the script and it must not delay the
question or the first proof: it is usually one clause ("...and the wine was gone") and one face.

Do not invent a want the text does not support. Where Scripture is silent, use the plain human one the scene implies and
say it is ours.

**Hold, then snap.** "Something changes every 1.5 to 3 s" does not mean every shot drifts gently. A change can be a HELD
picture that ends in a fast move, and fast next to slow reads stronger than two medium beats (Tartakovsky: "animation is
too fast; I wanted to slow things down"). Mark ONE hold-then-snap in the shot table, usually the beat before the turn:
0.6 to 1.0 s where only breath and eyes move and the sound thins, then the action on the word. It pairs with the
Silence Rule in the sound.

## HONEST LIMITS (added 2026-12-24, after the research pass: `docs/research/TOPTIER_2026-12/03_HOLD_VIEWER_RESEARCH.md`)

- "But / therefore" is well supported for memory and understanding: events tied by cause are recalled better (r = 0.29), and a scrambled order costs about d = 0.44. It has never been tested on whether viewers stay.
- No data exists for any position or clock: the turn at 60 to 75 %, a re-hook every 10 to 15 s, a want and a stake by 8 s. They are planning defaults.
- The ending rule rests on two of our own videos (Canon and Forgive lost viewers after an early answer) and on the peak-end finding: people judge an experience by its peak and its end (r = 0.58 across 174 effects), and hardly by its length.
- On our four curves (45 sentences) sentence length and the number of picture words explained none of the losses. Viewers were lost after an early answer (Canon, Forgive) and on a line that only announces a story over a new place (Forgive).
- The Zeigarnik effect (unfinished things are remembered better) did not hold up in a 2025 meta-analysis. The reason to keep a question open is curiosity about a half-known thing.
- Easier wording went with more finished articles in one large study (weak: articles, not video).
- Speech rate is taste: understanding holds up to about twice normal speed. We keep 157 words a minute because it is our narrator's measured pace, and we never time-stretch.
