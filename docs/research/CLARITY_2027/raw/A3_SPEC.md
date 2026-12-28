# The clarity score: build spec for `tools/qa_clarity.py` (Claude's design, 2026-12-28)

Source of the criteria and weights: `docs/prompts/CLARITY_AND_CAMERA_UPGRADE_2026-12-28.md`, sections 5 (A3), 6 and 7.
Numbers marked RESEARCH are set from `02_LAWS.md` once the research is in; until then the default in brackets is used.

## 1. Files it reads (never writes into a video's source)

| File | Used for |
|---|---|
| `docs/<v>/script_human.md` (three-line beats) or, for an old video, `voiceover/scripts/<v>*.txt` | the spoken words, in order |
| `src/data/<v>_words.json` (`[{word,start,end}]`) when the voice is recorded | real times; else 155 words a minute |
| `docs/<v>/beats.md` | the beats, BUT / THEREFORE, the picture field of every beat |
| `docs/<v>/shots.json` or `docs/<v>/animatic.json` | the plan: each shot's `t0`, `t1`, `id`, `place`, `tags`, and the NEW fields below |
| `docs/<v>/intent.json` (the cold reader's file, extended) | what the video MEANS: message, answer, steps with their WHY, names and tags, terms, comparisons, the five questions, signature lines |
| `out/qa/<Comp>_probe.json` (`texts` per frame, people) | words on screen in the finished picture |
| `docs/<v>/clarity/answers_<stage>_<persona>_<pack>.json` | what each stranger said |

New fields in `intent.json` (all lists of idea groups, as `cold_reader.py` does it: any word of a group counts):
`message` (15 words or fewer) · `question` · `answer_ideas` · `steps: [{event, why_ideas, at}]` · `names: {name: tag}` ·
`known: [words every viewer knows]` · `terms: {term: how it is explained}` · `comparisons: [card]` (8 fields, COMPARISONS.md) ·
`five_questions: [{q, ideas}]` (who, what happened, why, what the comparison showed, the answer) · `signature_lines` (3 to 5) ·
`hard_lines` (the hardest one or two sentences) · `kind` (story / argument) and `length`.

New fields a PLAN row may carry (shots.json / animatic.json): `says` (the key things the line names, 1 to 3) ·
`shows` (what is in the picture, plain nouns) · `labels` (words on screen) · `new` (what is new in this shot) ·
`when` and `place` · `device` (how a jump in time or place is shown) · `hold` (true when the camera is held).

## 2. Three commands, one block each

- `python tools/qa_clarity.py script <video>`: criteria 1 to 6 counted from the words, plus the LISTENING strangers.
- `python tools/qa_clarity.py plan <video>`: adds criteria 7 to 9 from the plan (what the line SAYS beside what the shot SHOWS),
  plus the PLAN strangers (they get each line with the written picture and say: shows it / shows something else / shows the opposite).
- `python tools/qa_clarity.py draft <mp4> --name <video>`: all eleven, with the probe and the WATCHING strangers (mute, full).
- `python tools/qa_clarity.py pack <stage> <video>`: writes the strangers' packs and prompts to `out/clarity/<video>/<stage>/`.
  A python tool cannot start a subagent: the session starts them (smallest model that can do it), saves each JSON answer,
  and runs the score again. With no answers the stranger points are printed as NOT RUN and the result cannot be PASS.
- `--self-test`, `--json`, `--map` (the clarity map alone), `--template <video>` (an empty intent with the new fields).

Prints: the score, each criterion's points with one reason, the hard gates, the weakest criterion, the CLARITY MAP (one row a
beat: time, the line, the picture, flags, what the strangers said, the smallest fix by the repair ladder), then the QUALITY
GUARD. Exit 1 under 85 or on any gate. 92 or more prints CLEAR TO ANYONE.

## 3. How each criterion is counted

| # | Criterion (points) | Counted from the files | From the strangers |
|---|---|---|---|
| 1 | One message (10) | `message` has 15 words or fewer (2); one sentence of the script holds all its idea groups (3) | each teach-back holds it (5, shared over the strangers) |
| 2 | Question and answer (8) | the last sentence holds `answer_ideas` (2); no new question mark in the last 12 s (1); the question is on screen from frame 0 in the plan or probe (1) | each stranger gives the question and the answer with an anchor (4) |
| 3 | The chain (12) | every `steps[].event` has its `why_ideas` in the same beat or an earlier one (4); every beat after the first carries BUT or THEREFORE in `beats.md` (2) | strangers give the WHY of each step (4); nobody names a line where they were lost (2) |
| 4 | Plain, exact words (10) | flags, each costs 1 to 2: an uncommon word not in `terms` or `known` (the list: church words of `qa_question.py`, words of 4 syllables or more, words in capitals that are not names); a name with no tag within 6 words and not in `known`; a bare It / This / That / They / These at the start of a sentence that also starts a new shot or follows a sentence with two or more possible things; a number with no unit; a double negative; a sentence with two "that / which" clauses or over the script rule's 16 words | (none) |
| 5 | Load and pace (8) | new names, places and terms in every 10 s window stay at or under RESEARCH [3] (3); never two new terms in one sentence (2); each `hard_lines` sentence is slower than the script's median words a second (2) and has a gap of RESEARCH [0.35 s] or more after it (1) | (none) |
| 6 | Comparisons (12) | every comparison has a card with all 8 fields (3); its link sentence is in the script (3); one extended comparison at most (1); field 4 does not say it teaches something untrue (GATE) | strangers say what was compared and what it showed (5) |
| 7 | The picture shows the meaning (12) | plan: every `says` thing is in `shows` or `labels` of the shot that is on screen when it is said, within RESEARCH [0.5 s] (4); one `new` thing a shot (2); a `hard_lines` sentence has `hold` (1) | plan and mute strangers name what each picture is (3); nobody answers "the opposite" or "something else" (2) |
| 8 | Who, where, when (6) | every person in the plan is named (spoken or label) within 2 s of first sight (2); a change of `place` or `when` between neighbouring shots has a `device` (2); two different dates on screen within 3 s is a flag | strangers can say who is who (2) |
| 9 | Words on screen help the voice (6) | probe or plan: the caption and two other texts at most at one time (2); every text stays 0.4 s + 0.2 s a word (2); a text of 4 words or more shares half its words with what is heard within 2 s, or is a verse card being read (2) | (none) |
| 10 | Mute, and sound only (8) | (none) | mute strangers get the message and the chain (4); listening strangers get them (3); the two do not contradict (1) |
| 11 | The whole video, once (8) | (none) | share of the five questions answered right WITH an anchor, over three strangers (7); one line a stranger would repeat to a friend (1) |

The strangers: three lives (a twelve-year-old; an adult who never opened a Bible; a churchgoer who thinks they know the story).
Every answer carries an `anchor`: the words of the script it came from, or the id of the picture. The tool checks the anchor
is really in the pack (seven of ten of its words in one sentence, or a real picture id). An answer with no true anchor is
counted as NOT UNDERSTOOD, because a language model already knows the Bible.

Hard gates (section A3 of the brief): no stranger can say the message · none can say the answer · an event with no WHY ·
a comparison that teaches something untrue · a person, place or thing the argument needs is never shown or named ·
a quality-guard row failed after a clarity edit.

## 4. The quality guard (printed under every score)

Runs and reads: `qa_human_script.py` (PASS) · `qa_story.py` (85 or more) · `qa_claims.py` (100) · `qa_question.py` (85 or more) ·
length inside its kind · every `signature_lines` entry still in the script (eight of ten words) · the answer is the last line.

## 5. The self-test

A clear script and plan live inside the tool. Twelve faults or more are planted one at a time (a WHY removed, a bare "it", an
untagged name, a term never explained, a comparison with an unknown base, a label that contradicts the voice, a noun never
shown, two new things in one shot, a time jump with no device, a second question in the last 12 seconds, a text shown too
briefly, a picture that shows the opposite, two terms in one sentence, the hardest line the fastest). Each must lower the
score and print its own flag; eleven of the first twelve or more must be caught.

## 6. Honest limits (to print in the help text)

- The counted part reads what the plan SAYS is in the picture. A plan that lies passes. The strangers and the eye catch that.
- The strangers are language models reading stills and text. They do not see motion or hear the voice.
- The weights are a starting set. They change only with evidence from the calibration (`03_CALIBRATION.md`).
- A high score has not been shown to hold more viewers. Only uploads can show that.
