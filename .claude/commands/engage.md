---
description: Turn a video idea or script into the most engaging honest Short — choose hooks, structure and visual methods from the channel's engagement toolbox
argument-hint: <video idea, topic, or a script>
---

> The whole path on one page: `docs/ideas/SCRIPT_AND_HOOK_CARD.md`. Every number that wins is there, with why we believe it (2026-12-24).

The owner wants a new Short for Apostolic Faith Animated. His idea or script:

$ARGUMENTS

Do this before writing any scene code. Explain everything in plain, simple sentences (he is a beginner).

0. Read `docs/CHANNEL_DIRECTION.md` (THE NEW NORMAL, 2026-12-05: for every Christian, never presented as Orthodox, wording
   table, Scripture on screen, political guardrails, HIDDEN ENDING checklist). If the idea is from `docs/VIDEO_IDEAS.md`, start
   from its hook, last line and sources (verify them).
1. Read `docs/ideas/SCRIPT_AND_HOOK_CARD.md` first (one page: the path and every number that wins).
   `.claude/skills/apostolic-shorts/references/ENGAGEMENT_TOOLBOX.md` is a menu of script and picture devices to dip into;
   `.claude/skills/apostolic-shorts/references/ENGAGEMENT_PLAYBOOK.md` is the older process (2026-12-03): where it differs
   from this command or the card, they win. [changed 2026-12-24: was "read the toolbox and the playbook first"; audit row 20]
   Then read `.claude/skills/apostolic-shorts/LESSONS.md` and `docs/engagement_log.md` (what earlier videos used — don't repeat the last video's hook type, structure or signature
   device unless three or more measured videos show it works best [changed 2026-12-24: was "unless the numbers show it works
   best"; audit W19]). CLAUDE.md rules (reverence, honesty, the quiet STORY SCORE (no other music), no crossfades; samples are waived unless the owner asks — docs/RULES_CURRENT.md)
   always win.
2. Research the topic (primary sources first) and note every source.
3. DIAGNOSE the idea: surprise core, the viewer's question, the peak emotion (aim for awe/wonder, not outrage), the ending
   feeling, what can be SHOWN, where a viewer might get bored or confused, and what kind of video it is
   (story / explanation / argument / portrait / Bible story / practice / myth-bust / icon).

3b. **Score the idea BEFORE any script (2026-12-24).** `python tools/idea_score.py --one --title "<working title>" --hook "<line 1>" --ask "<the question on screen>" --guess "<what most people would answer>" --last "<the last line>"` (or `python tools/idea_score.py --top 10` to rank the two idea lists). 80 or more: make it. 65 to 79: fix the weakest row first. Under 65: put it on the bench and take the next idea. Show the owner the eight rows. The score is a checklist of what we believe, not a predictor: on our six measured videos it did not rank them the way viewers did.
4. CHOOSE only what this script needs. The opener family and the first-2-second device come from step 4c, the structure from
   step 4d, and the ending is always the hidden ending (the answer is the last line). From the toolbox choose only the script
   devices (4 to 8) and visual devices (8 to 15) that fit THIS script. [changed 2026-12-24: the hook type, structure and ending
   were chosen twice, here and in steps 4c and 4d; audit row 20] For each choice give a one-line reason tied to this script. Also list 2–3 strong methods you chose
   NOT to use, and why (so the owner can ask for them).
4b. LENGTH EXAMINATION (owner 2026-12-05, CHANNEL_DIRECTION.md §9): list the beats this idea needs, pick 30–55 s (owner 2026-12-06; the
   shortest that delivers the payoff credibly), explain why in plain words, and set the word budget: seconds x 2.6
   (157 words a minute, measured on our narrator). [changed 2026-12-24: was "seconds × 2.5"; audit W17]
4c. OPENER FAMILY: load `.claude/skills/swipe-stopper/SKILL.md`, run `python tools/pick_opener.py --type <type>`, choose the
   family (say why + the last two used), and meet the swipe-stop contract. Then pick the first-2-second
   device (the same command with `--devices --family <family>`). The openings themselves are five first frames, written and
   ranked in the hook lab (step 5f). [changed 2026-12-24: was "The 3 hook options below come from that family"; audit row 20]
   Add the row to `docs/opener_log.md` when the video ships.
4d. VARIATION PROFILE (owner 2026-12-14): load `.claude/skills/variation-engine/SKILL.md`, run
   `python tools/plan_variation.py --type <type> --suggest --dur <s>` (add `--fix "opener=<family from 4c>"`), keep what the
   story wants, swap the rest, then `--check "<profile>"` → no FAIL. Write the script to its TIMING MAP (when H0–H4 happen).
   Show a short "Variation" block (what is new vs the last 3 videos) + the ONE extra signal this video is built for
   (comment / share / save / rewatch / subscribe). Add the row to `docs/variation_log.md` when the video ships.
4e. THE INSTANT QUESTION (owner 2026-12-20): load `.claude/skills/instant-question/SKILL.md`. Find the ONE question this
   video plants in the first two seconds (run the question hunt; pick the door and the form; write the GUESS most viewers
   will make, the proof that cracks it by 7 s, two stairs and the last line). `python tools/qa_question.py --template <video>`,
   fill it, `python tools/qa_question.py <video> --say` (85 or more, no FAIL), then `--add`. Show the owner a short
   "The question" block. The hooks in step 5 are ways to SHOW this question; the script follows the six moves.
5. WRITE the LAST LINE FIRST (the hidden-ending payoff), then five first frames, written and ranked in the
   hook lab (step 5f), each built as a HOOK STACK (picture + line 1 + on-screen text point at the same tension; line 1: 8 words
   or fewer is the aim, 11 is the limit; the question is on screen from frame 0, 5 words or fewer is the aim and 7 the limit,
   in words that are NOT line 1 again; it reads without sound; CHANNEL_DIRECTION.md §8A) [changed 2026-12-24: was "3 hook
   options", "line 1 ≤ 15 words", "readable on mute by ~1 s"; audit row 20, W1, W4] — say which you'd pick and why, the script with real spellings at the CHOSEN LENGTH (step 4b), and the
   ElevenLabs version (years as words, respellings, "…" pauses, no break tags). Check the script against the wording table
   and the hidden-ending checklist (no wrap-up words in the last 10 s; payoff = last sentence; loop into line 1).
5a0. THE SCRIPT RULE (owner 2026-12-26, every channel; it comes BEFORE 5a and 5a2): load
   `.claude/skills/human-retention-scriptwriter/SKILL.md`. Unless the owner wrote FULL DRAFT, the answer to an idea is ONLY
   the one-sentence ending payoff, three hooks under 12 words (paradox, high-stakes action, secret or mistake) and the
   BUT / THEREFORE skeleton with Chekhov's prop and the human mirror; the steps below run after he picks a hook. The script
   is three lines a beat (`docs/<video>/script_human.md`), 155 spoken words a minute (45 to 60 s), draft and destroy, and
   `python tools/qa_human_script.py docs/<video>/script_human.md` must print `RESULT: PASS`. The beat sheet of 5a2 is made
   FROM it, with the line `script rule: human`. Where a number below differs (line length, pace, length), that skill wins.
5a. Load `.claude/skills/retention-script/` (last line first, but/therefore chain, retention map) and write the script AS a
   shot table (narration · picture · camera · on-screen · sound · device). Score it: `python tools/qa_script.py
   voiceover/scripts/<name>.txt --answer "<phrase that answers the hook>"` → ≥ 85, no FAIL, before the owner records.
5a2. THE STORY LAYER (owner 2026-12-22; Christian channel; do this BEFORE the shot table of 5a, the narration comes out of it):
   load `.claude/skills/christian-storytelling-master/` and write the story as ONE BEAT SHEET `docs/<video>/beats.md`
   (`python tools/qa_story.py --template <video>`): THE SPINE (the question, the kind of tension, the answer, who, want,
   stake, struggle, what is in the text and what is ours), then every beat in four fields: `[TIME / BEAT]` with its link
   (BUT or THEREFORE and the reason; never "and then"), `[VOICEOVER]` (11 words or fewer a sentence, and what the voice
   ADDS to the picture), `[2D VISUAL & CHARACTER ACTING]` (shot, what is seen, each face and each pair of hands, a
   contrast), `[SFX & PACING]` (FAST / STEADY / HOLD, the sounds of what is seen, the silence before the reveal). Write
   the last beat first, then the hook, then read only the link lines aloud: they must be a story. `python tools/qa_story.py
   <video>` → 85 or more, no FAIL. The tool reads what the sheet SAYS (a list of facts with BUT typed before each line can
   pass), so do the skill's eight tests by eye whatever the score (CHAIN, DELETE, SWAP, COVER, MUTE, BREATH, FAIR, LOOP).
   Then `python tools/qa_story.py <video> --vo --out voiceover/scripts/<name>.txt` writes
   the narration file and 5a's `qa_script.py` runs on it as before. Show the owner THE STORY IN ONE BLOCK that the tool
   prints. Worked example: `docs/furnace/beats.md`.
5b. RETENTION PASS on the script (§8B): delete every sentence that doesn't earn its place; mark the small
   answers on the way (one at most every 15 s: a working number, untested), the TURN at about 60 to 75 % (a planning default)
   and the one deliberate pause; the answer itself is the LAST line [changed 2026-12-24: was "the re-hook (~40–50%), the second
   twist (60–75%)"; audit W2, W15]; no 3 long sentences in a row; one honest COMMENT QUESTION for the pinned
   comment (§8D). After the voiceover: `tools/tighten_vo.py` then `tools/qa_pacing.py` — fix every FAIL before building scenes.
5c. CLARITY PASS (owner 2026-12-08 — THE MOST IMPORTANT CHECK: "people need to get the message"): read
   `.claude/skills/apostolic-shorts/references/CLARITY_PASS.md` and test the script as a stranger who sees it once, on mute,
   with no Bible knowledge: the ONE message in ≤ 15 words said plainly; the WHY of every event/judgment shown; every parallel
   or symbol NAMED in a plain line (and shown with a match cut); every name/place/date tagged; the argument as a numbered chain
   with no skipped step; the payoff understood, not just felt. Fix gaps with short plain lines (cut setup to make room) and
   include the "Clarity check" block in the message to the owner. Clarity wins over a clever line.
   **Clarity is scored (2026-12-28).** Load skill `clarity-master`. `python tools/qa_clarity.py template <video>`, fill
   `docs/<video>/clarity.json` BEFORE any reader sees the script, then `python tools/qa_clarity.py script <video>`, fix the
   map, `python tools/qa_clarity.py pack script <video>`, three fresh readers, and the score again with `--log`. 85 or
   more and no hard gate before the owner records. Its three listening strangers are the cold read. Show the owner the
   line `--say` prints.
5d. ACCURACY (owner 2026-12-14): load `.claude/skills/scholar-script/SKILL.md` — research brief, COMMON_TRAPS pass, the
   claim ledger `docs/<video>/claims.md` and `python tools/qa_claims.py <script.txt> docs/<video>/claims.md --sources`
   → 100/100 (wording as strong as the evidence: debated = hedged, tradition = labelled), the fact-illustration plan
   (verse cards, word cards, number basis, layer labels), the SIGNATURE_VOICE "one of a kind" test. Show an "Accuracy
   check" block (claims · tiers · anything debated and how it is worded).
5e. COLD READER + PICTURE BOARD + THE GATE (Ultra T27, 2026-12-20; the writer already knows the answer, a stranger does not):
   (1) BEFORE the test write `docs/<video>/intent.json` (`python tools/cold_reader.py template <script.txt>`: the one message,
   the answer to the opening question, the WHY of each step, as groups of words); (2) `python tools/cold_reader.py prompt
   <script.txt>` and give that text, and nothing else, to a FRESH subagent (a small model; tell it to hand its JSON back with
   its hand-back tool); save its answer as `docs/<video>/cold_read_1.json`; (3) `python tools/cold_reader.py score
   docs/<video>/intent.json docs/<video>/cold_read_1.json --say`. Fix every line the reader was LOST at (one plain word is
   often enough: who is speaking, which "it", which "dead"), then read again with a NEW reader (`cold_read_2.json`). One reader
   is noisy: a line that two readers lose is a real fault; never change the intent to make a confused reader pass.
   (4) The picture board: the animatic's shot list is the board (`device` = the rung of the ladder, `shows` = the picture):
   `python tools/picture_board.py check docs/<video>/animatic.json` (or `template` -> `docs/<video>/board.json` before an
   animatic exists). (5) ONE BLOCK for the owner: `python tools/script_gate.py <video> --answer "..."` runs the structure,
   claims, cold-reader and picture checks and prints THE FOUR AIMS with their evidence; a missing file prints NOT DONE.
   The script checker also warns on S18 (the opening question closed in its own words before the last line) and S19 (a short
   "restart" line in the middle); both come from our own curves (`python tools/script_curve.py <words.json> <curve.csv>`).
5f. HOOK LAB (Ultra T28, 2026-12-20): never build the first opening idea. Write FIVE first frames, three thumbnails, the titles
   and the one change this video tests in `docs/<video>/hook_lab.json` (`python tools/hook_lab.py --template <video>`), draw the
   five as rough frames with the animatic tool, then `python tools/hook_lab.py <video> --log`. Build the pick; show the owner
   `docs/<video>/hook_lab.md` (the ranking, the reason, the prediction, and any higher-scoring opening that needs a script change).
5g. PERFORMANCE SHEET (Ultra T31, 2026-12-20): with the approved script, `python tools/voice_sheet.py voiceover/scripts/<name>.txt
   --name <video>` and give the owner `docs/<video>/performance_sheet.md` WITH the plain script (how each line is read, the one
   planned pause, the text to send). Ask for three takes; when they come back: `tools/stt.py` on each, then `tools/take_picker.py`
   (docs/research/ULTRA_2026-12/31_NARRATOR.md).

5h. **Log the prediction BEFORE the video is built (2026-12-24).** `python tools/predict_log.py add <video> --lo <low> --hi <high> --why "<the reasons>" --change "<the ONE thing this video changes>" --factor idea=<story-surprise|hard-question> --factor question=<on|off>`. The plain guess for any video of ours is 57 to 70 % stayed to watch (`python tools/predict_log.py baseline`); a narrower band needs a reason you can name. Put the band and the one change in the hook audit (line PREDICTION). When the owner sends the real number: `python tools/predict_log.py result <video> --stayed <percent> --shown <number shown in feed>`, then `python tools/predict_log.py score`.

6. PLAN THE PICTURE (Christian channel, 2026-12-22: the beat sheet of step 5a2 IS this map, already checked by
   `tools/qa_story.py`; the animatic then turns each beat into one to three shots): a beat map in ~3-second windows — words · what appears/changes on screen · camera · face/gesture ·
   sound · which toolbox device. Flag any window where nothing changes or a named thing isn't shown, and fix it. Mark the frame-1 action and the
   first cut: it comes when the chosen hook length says (step 4d: snap, standard 2.0 to 2.8 s, held, double) and it keeps the
   person the video opened on (`python tools/qa_firstcut.py`) [changed 2026-12-24: was "the cut by ~1.5 s"; audit W11]. Mark the
   on-screen labels for names/dates/verses (mute viewers), and check every device against the brainrot table (§8E).
7. Title + thumbnail pair (the thumbnail adds to the title), keywords, hashtags, pinned-comment question.
8. Show the owner all of this in one message and WAIT for his OK before the voiceover, shot list or code.
   After the video ships, add a row to `docs/engagement_log.md`.
