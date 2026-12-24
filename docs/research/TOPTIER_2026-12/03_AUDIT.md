# The audit: where our script and hook rules disagreed, and what wins (task 3, 2026-12-24)

**What was audited.** The seven script and hook skills, `HOOK_MASTER_SKILL.md`, four reference files of the main skill,
the `/engage` command and 24 tools: 31 text files and 24 tools. Each was read for five kinds of fault: two rules that
contradict each other, a step done twice, a rule with no evidence, a rule our own numbers contradict, and a stale fact
about YouTube.

**Where the fixes stand.**

| Part | Status |
|---|---|
| 24 tools | **Fixed and committed.** Section 3 lists each change. Every self-test passes. |
| `HOOK_MASTER_SKILL.md` | **Fixed and committed.** Section 4. The owner's own words are unchanged; a dated list at the top says which lines lost. |
| 30 skill, reference and command files under `.claude/` | **2026-12-24, second pass: 282 of the 285 were APPLIED by the coordinator session on the owner's request (commit `8948fc6`), after an independent check. Four were held back and three reworded (`03_skill_fixes/HELD_BACK.txt`, `merge/03_verify.md`). A second small file of 38 changes is prepared and NOT applied: `03_skill_fixes/README.md`.** As first written: Prepared, NOT applied: 285 exact changes. The app's auto mode refused every change this session tried to make under `.claude/` (skills and commands are instructions for Claude, and this session was started by another session, not by the owner). So each fix was written as an exact replacement and checked against the file. Section 5 lists all of them. |

**To apply a prepared fix file** the owner asks for skill changes in his own words. Then:
`python tools/apply_skill_fixes.py --check` (reads only; it says which changes are to apply, which are already in place and
which do not fit) and `python tools/apply_skill_fixes.py --apply <the fix file>`.
The tool can only touch the files of task 3. It writes nothing if a single change does not fit, it never puts a change in
twice, and a bare `--apply` is refused.

---

## 1. The five kinds of fault, counted

| Kind of fault | Rows | Prepared changes |
|---|---|---|
| Two rules contradict each other | W1, W3, W4, W5, W9, W11, W20 | 71 |
| A step done twice | 20 | 4 |
| A rule or "fact" with no evidence | W12, W13, W15, W23, W24 | 32 |
| A rule our own numbers contradict or cannot support | W2, W6, W7, W8, W10, W14, W19, W21 | 71 |
| A stale fact (YouTube, or our own house facts) | W16, W17, W18, W22, PY | 89 |
| Added, not changed: ten lines of "what to do" and the honest limits for each of the seven skills; two new steps in `/engage`; one pointer | TOP, LIMITS, NEW, CARD, SHORT | 18 |

---

## 2. What wins, row by row

Each row names the losing wording, the winner, and the reason. "OURS" = our own measured videos.

| Row | The losing wording | What wins | Why |
|---|---|---|---|
| W1 | Line 1 "≤ 15 words", "12 to 15", "8 to 12 is the sweet spot" | 8 words or fewer is the aim, 11 the limit | Four files gave four numbers. The owner's own file says 11. People read about 4 words a second. |
| W2 | The ANSWER at 55 to 90 % of the video, with a "second turn" after it | The TURN sits at about 60 to 75 % (a planning default). The ANSWER is the last line. Small answers are paid on the way. | OURS 3: Canon, Prayer and Forgive each lost viewers right after an early answer. People judge an experience by its end (r = 0.58). No data exists for any position. |
| W3 | Last line "25 words or fewer", "≤ 12 words" | 10 words or fewer, said as what IS | Three numbers in three files. The newest rule (story layer) says 10, and `qa_story.py` checks it. |
| W4 | "The WHOLE hook on screen" (line 1 shown as text), "2 to 4 words", "3 to 7 words" | The QUESTION on screen: 5 words the aim, 7 the limit, not line 1 again | The same sentence heard and shown at once does nothing or harms. A face and words compete for the eye. |
| W5 | "A sound hit on frame 0", "sub-bass thud", "whoosh on the first cut" (Christian channel) | The narrator's first word is the frame-0 sound. Nothing else under the hook sentence, except at most one soft real sound of something seen. | The owner's own later rules (2026-12-12 no deep thuds; 2026-12-14 nothing but the voice under the hook sentence). Older files still said the opposite. |
| W6 | Frame-0 brightness "≥ 75", range "≥ 150" | Floors only: 55 and 120 | OURS: Joseph (70.3 %) and Forgive (50, 59.1 %) had the same picture numbers. |
| W7 | "Eye contact by frame 3 to 6" | Optional. A drawn face's gaze is a pointer. | The paper our own file cited shows NO capture effect for drawn faces. |
| W8 | "The camera pushes IN from frame 0" as a hook | A push-in is camera craft, not an event and not a hook | The finding it rested on (things coming toward us grab attention) was taken back by its authors. |
| W9 | First word by other numbers | Heard by 0.2 s (the aim), 0.3 s at most | Two files, two numbers. |
| W10 | "Key word heard by 1.0 to 1.2 s" | A gap word by 2.0 s, or the question on screen | OURS: an earlier key word did not go with a better number. |
| W11 | "Cut by 1.5 s", "a cut every 0.8 to 1.5 s", "2.0 to 2.8 s" for every video | The first cut comes when the chosen hook length says. WHO is on screen after it is what matters. | Three files, three numbers, none with a source. OURS 1 curve: the loss was at cuts to new people. |
| W12 | "Never still for more than 1.0 s" | Something changes every 1.5 to 3 s, no shot unchanged past 4 s, one hold-then-snap | No study tests a pacing rule on vertical short video. The newer rule says a slow drift on every shot was never meant. |
| W13 | Numbers with no source: "69 % watch muted", "1 in 3 decide in the first second", "150 ms", "the brain re-checks at one second", "Zeigarnik", "statistically proven", "target 80 %", "70 % is the floor", "a start near 150 % is good" | Softened to what the evidence supports, or removed | Each was traced. None has a primary source. See section 6 of `03_HOLD_VIEWER_RESEARCH.md`. |
| W14 | "The hook is the first 3 seconds" | The opening is judged over 0 to 7 s | YouTube does not say how many seconds "stayed to watch" covers. Views split into fast skips and finishers. |
| W15 | "Re-hook every 10 to 15 s", "re-hook at 35 to 60 %" as proven | Working numbers only: a BUT or THEREFORE at most every 8 s, a small answer at most every 15 s | No data exists for any clock. What is supported is cause between beats, and not making the viewer wait too long. |
| W16 | "3 Shorts a week, same days and hour", "answer comments in the first hour" | Post when the video is ready. Reply to build regular viewers. | YouTube's own Help: publish time is not known to matter; quality before frequency. No source for a first-hour effect. |
| W17 | 133 to 150 words a minute; the narrator monk on screen; a cross on thumbnails; 3 to 5 hashtags; no music; samples first; titles ≤ 50 characters | 157 words a minute (measured); narrator not on screen by default; no cross; 3 hashtags; a score per video; samples waived; title limit 100 characters | Older house facts that later owner decisions replaced, still standing in the first process file. |
| W18 | "14 opener families" | 16 | `tools/pick_opener.py` has 16. |
| W19 | "Prefers families that measured ≥ 70 %", "BEST", "proven elements" | An option is ranked by results only with three or more measured videos | One video cannot rank anything: our videos differ by 4 points by themselves. |
| W20 | "End on a short question to the viewer", "a held final image", a fade | The hidden ending: the answer is the last line, cut 0.3 to 0.6 s after it | The owner's rule of 2026-12-05. The first process file still listed the older endings. |
| W21 | A hook score of X "predicts" Y % stayed | The score is a checklist, not a forecast | Scored once against a real number, it missed by 13 points (Goliath v3). |
| W22 | "Chose to view", "viewed vs swiped away"; "#Shorts first"; "custom thumbnails where offered"; "Altered or synthetic content"; loops as a reach lever | "Stayed to watch"; 3 hashtags; custom Shorts thumbnails for everyone since 23 Nov 2026; the box is now "AI use"; a replay adds a view, not reach | YouTube's Help pages as read on 2026-12-24 (`03_sources/C_platform_2026.md`). |
| W23 | "Open with a question" as proven | A question on screen is the house style UNDER TEST. A claim that opens a gap is as good. Never a bare yes/no. | Question headlines test mixed to negative. OURS: two yes/no question openings held 64.0 and 59.1 %. |
| W24 | "But / therefore is proven to hold viewers" | Well supported for memory and understanding. Never tested on staying. | The studies measured recall, not watching. |
| PY | `python3 tools/...` in a command | `python tools/...` | On this PC `python3` is the Microsoft Store stub and prints "Python was not found". |
| 20 | The hook type, structure and ending chosen in `/engage` step 4 AND in steps 4c and 4d; "3 hook options" beside the hook lab's five | Chosen once: opener in 4c, structure in 4d, the ending is fixed, five first frames in the hook lab | A step done twice gives two answers. |

---

## 3. The tools: what was wrong, what they do now (applied and committed)

| Tool | What was wrong | Now |
|---|---|---|
| `qa_script.py` | S11 asked for "a second turn" after the answer. S13 warned only over 12 words. S9's message said only "canon lost ~30 points doing this". | S11 asks for the TURN and says the answer is the last line. S13 warns over 10 words. S9 says what Canon showed: answered at 3.9 s, about 30 points lost between 4 and 8 s (read off the owner's recording, 2026-12-09). |
| `plan_variation.py` | The timing map put "the answer" at 55 to 75 % and a "second turn" after it; frame 0 was "motion + sound + the whole hook on screen"; "key word ≤ 1.2 s"; one measured video could rank an option. | The map shows the TURN and the answer as the last line; the voice alone; a gap word by 2.0 s; ranking needs three measured videos. |
| `pick_opener.py` | Printed BEST for a family or device with one measured video at 70 % or more. | Needs three. A single result prints "(n=1: not ranked)". |
| `diagnose_retention.py` | Advised "move the answer to 60 to 75 %" and "a re-hook at 35 to 60 %"; quoted the "70 % floor" with no caveat. | Advises the answer as the last line and a small answer on the way; says where the 70 % figure comes from and gives our own band. |
| `qa_pacing.py` | Passed a hook line of up to 15 words. | Passes up to 11 (8 the aim), warns to 15. |
| `hook_lab.py` | Printed a predicted band from a straight line through four videos as if it were a forecast. | Prints the plain guess beside it, and that the line missed once. |
| `hook_scorecard.py`, `qa_first2s.py` | "Sound on frame 0" measured only the first 100 ms. A correct opening (the voice alone, starting at 0.2 s) could fail it. The score read as a forecast. | Sound by 0.3 s (the first 100 ms or the first 500 ms). A line under the score says it is a checklist. |
| `qa_question.py` | Its template said the last line is "25 words or fewer". | Says 10 in the finished script; a draft at idea time may run to 25. |
| nine tools | 23 help lines said `python3`. | `python`. |
| **new** `predict_log.py` | Nothing logged a prediction before an upload, or scored one after. | The ledger: baseline, add, result, score, plan, effects. Second pass: every row carries the `docs/<folder>/` of its video (`folders`, `has <video> --scored`). Self-test 26 checks. |
| **new** `qa_firstcut.py` | Nothing checked WHO is on screen after the first cut. | Reads the finished picture's probe file. Second pass: it also reads the PLAN (an `animatic.json`, names only; a shot table `shots*.json`, every head through the shot's own camera), so a wrong first cut is found before anything is drawn. Self-test 42 checks. |
| **new** `idea_score.py` | Every check began at the script. Nothing judged the idea. | Eight rows, 100 points, before any script. Self-test 18 checks. |
| **new** `apply_skill_fixes.py` | (see the top of this page) | Checks and applies the prepared fixes. Second pass: it knows a change that is ALREADY IN PLACE. Self-test 20 checks. |
| `plan_variation.py` (second pass) | Its timing map put the TURN at thirteen positions from 55 to 88 %, nine of them outside the 60 to 75 % every rule page gives. A bonus of 1.5 for "proven" elements (two videos) outweighed the rotation. | One band, 60 to 75 %, for every structure. The bonus is a tie-breaker (0.3) and no longer covers two structures. |
| `hook_scorecard.py` (second pass) | Row M6 scored every first cut against 1.8 to 3.2 s, so a snap or a held hook lost points for following its own plan. | The window follows the plan's `hook_len` (snap 1.0 to 2.0 s, held 3.2 to 5.4 s). No field = standard, scored exactly as before. |

---

## 4. `HOOK_MASTER_SKILL.md` (applied and committed)

Sections 1 to 3 are the owner's words and were not touched. Added at the top: a dated list of ten lines that says which of
those lines lost and what wins (the 80 % target, the three seconds, the frame-0 thud, the caption words, the punch-in,
"statistically proven", "never still for more than 1.0 second", the 2.0 to 2.8 s cut for every video, "150 milliseconds").
In Claude's own sections: "14 families" is now 16; "changes at least every 1.0 s" is now 1.5 to 3 s; the frame-0 hit and the
whoosh are gone for the Christian channel; the 2026-12-10 paragraph carries a note that four of its parts lost.
The `[3-SECOND HOOK AUDIT]` block keeps every named line and gains two: `IDEA` (first) and `PREDICTION` (before `STORY`).

---

## 5. Every prepared change of the first pass, file by file (285 prepared; 282 applied, 4 held back, 3 reworded)

"After the fix" shows the first words of the new text. The full text of each change is in the fix files:
`03_skill_fixes/C_engage.fix.txt`, `E_engage.fix.txt`, `H_hooks.fix.txt`, `S_script.fix.txt`, `T_top_and_tail.fix.txt`.


### `.claude/skills/swipe-stopper/SKILL.md` (31)

| Row | The line's first words | The problem | After the fix |
|---|---|---|---|
| W13 | "stayed to watch" (target ≥ 70 %). | no evidence | "stayed to watch" (our ordinary band is 57 to 70 %; no outside benchmark exists) [changed 2026-12-24: was "target ≥ 70 %"; audit W13]. |
| W13 | **about 1 in 3 people decide to leave in the first second**. | no evidence | **about 1 in 3 people leave during the opening** (YouTube does not say how many seconds the number covers) [changed 2026-12-24: was "1 in 3 people decide to leave in the first second"; audi… |
| W13 | Goal: stayed ≥ 70 % every video (floor), 75–80 % strong, 85 % rare; APV > 80… | no evidence | Goal: hold as many people as an honest opening can. Our ordinary band is 57 to 70 % stayed, and no outside benchmark exists. No source can promise 80 %. Average viewed counts only the viewe… |
| PY | (`python3 tools/hook_scorecard.py`, bar 85; | stale command | (`python tools/hook_scorecard.py`, bar 85; |
| W5 | **Frame 0 is already moving, with a sound on it.** | contradiction | **Frame 0 is already moving.** Christian channel: the narrator's first word is its sound, with at most one soft real recording of something SEEN under the hook sentence [changed 2026-12-24:… |
| W4 | the whole hook, 3–7 bold words, 26–45 % height, each word lighting up as it i… | contradiction | 5 words or fewer is the aim, 7 the limit, in words that are NOT line 1 again, 26 to 45 % height; word-by-word captions OFF until the first cut [changed 2026-12-24: was "the whole hook, 3 to… |
| W13 | Most people watch the first second on mute, and decide in under a second. | no evidence | Some viewers watch muted, so the opening must read without sound. No reliable percent exists. [changed 2026-12-24: no primary source; audit W13] |
| W6 | Frame-0 brightness ≥ 75/255 and contrast (p95−p5) ≥ 150 (`tools/qa_first2s.py… | our numbers contradict | Floors only: mean brightness 55 or more, range (p95 minus p5) 120 or more (`tools/qa_first2s.py`); brighter than the floor did not hold more viewers on our videos [changed 2026-12-24: was "… |
| W13 | The eye must lock on in ~150 ms. | no evidence | The viewer must see at once who or what this is. [changed 2026-12-24: no primary source for "150 ms"; audit W13] |
| W13 | The brain re-checks at one second; an unfinished event is a reason to see the… | no evidence | An unfinished event is a reason to see the next second. [changed 2026-12-24: no primary source for "the brain re-checks at one second"; audit W13] |
| W11 | / 7 / **A cut or whip between 2.0 and 2.8 s** to a new angle. / Resets attent… | contradiction | / 7 / **The first cut KEEPS the person the video opened on** (closer, or a new side). Its time comes from the chosen hook length (snap, standard 2.0 to 2.8 s, held, double: variation engine… |
| W7 | / 12 / **Eye contact or an action-lock by frame 3–6, and the camera pushes IN… | evidence contradicts | / 12 / **Eye contact is optional.** A drawn character's gaze works as a POINTER: aim it at what matters. A push-in is camera craft, not an event and not a hook. [changed 2026-12-24: was "ey… |
| W10 | / 13 / **The KEY word of line 1 is heard by ~1.0–1.2 s** — front-load it ("Jo… | our numbers contradict | / 13 / **A gap word (never, only, missed, wrong) is heard by 2.0 s, or the question is on screen from frame 0.** [changed 2026-12-24: was "the KEY word of line 1 is heard by 1.0 to 1.2 s";… |
| PY | Measure every draft: `python3 tools/qa_first2s.py | stale command | Measure every draft: `python tools/qa_first2s.py |
| W19 | If two fit, pick the one with the better measured result; if neither has numb… | our numbers cannot support | If two fit, pick the one used least. Results decide only when three or more measured videos used that family. Rotation is for variety, not a retention lever. [changed 2026-12-24: was "pick… |
| PY | python3 tools/pick_opener.py --type story # types | stale command | python tools/pick_opener.py --type story # types |
| PY | python3 tools/pick_opener.py --type myth --show-log | stale command | python tools/pick_opener.py --type myth --show-log |
| PY | as any of the last 8: `python3 tools/pick_opener.py | stale command | as any of the last 8: `python tools/pick_opener.py |
| W19 | The picker then prefers families that keep ≥ 70 %. | our numbers cannot support | The picker may print BEST after one or two videos: read that as one result, not a proven family. A family counts as better only when three or more measured videos used it. [changed 2026-12-… |
| W11 | frame 30 change · 2.0–2.8 s cut · | contradiction | frame 30 change · the first cut (WHO is on screen after it; its time from the hook length) [changed 2026-12-24: was "2.0 to 2.8 s cut"; audit W11] · |
| W5 | `SoundEngine` frame-0 hit + whoosh on the cut, `muted` | contradiction | `SoundEngine` with nothing but the voice under the hook sentence on the Christian channel (at most one soft real recording of something SEEN; no hit, no whoosh on the first cut) [changed 20… |
| PY | `python3 tools/qa_values.py` on frame 0 | stale command | `python tools/qa_values.py` on frame 0 |
| PY | `python3 tools/qa_retention.py` (first word | stale command | `python tools/qa_retention.py` (first word |
| W14 | the hook is ≤ 3 s; by 3 s the video is moving forward. | our numbers contradict | the opening is judged over 0 to 7 s, and by 3 s the video is already moving toward its first proof (on screen by 7 s). [changed 2026-12-24: was "the hook is ≤ 3 s"; audit W14] |
| PY | Run `python3 tools/retention_from_recording.py | stale command | Run `python tools/retention_from_recording.py |
| W2 | - **Don't answer the hook before ~8 s.** Canon said | our numbers contradict | - **The answer to the opening question is the LAST line** (before 8 s is the worst place for it). [changed 2026-12-24: was "don't answer the hook before ~8 s"; audit W2] Canon said |
| W13 | - **A start near 150 % is good** — people replay the opening / the loop works… | no evidence | - **A start above 100 % means some people replayed the opening.** That adds watch time; YouTube has not said it lifts reach, and no number is a target. Keep the whip-pan loop. [changed 2026… |
| W23 | (after) At 2 to 4 s the video names the GUESS most viewers make; | no evidence | [2026-12-24, audit W23: a question on screen is our house style UNDER TEST, not a finding. Question headlines test mixed to negative in field data, and our two measured question openings (b… |
| W5 | (Christian channel: a soft pop, never a thud) | contradiction | (Christian channel: under the voice alone, no pop and no thud) [changed 2026-12-24: was "a soft pop, never a thud"; audit W5] |
| TOP | (at the top, after the header) | added: what to do | ## WHAT TO DO (ten lines, added 2026-12-24) 1. Frame 0 shows the person or thing line 1 is about: someone the viewer already knows, in a simple, familiar picture. 2. Something is already ha… |
| LIMITS | (at the end of the file) | added: honest limits | ## HONEST LIMITS (added 2026-12-24, after the research pass: `docs/research/TOPTIER_2026-12/03_HOLD_VIEWER_RESEARCH.md`) - YouTube does not say how many seconds "stayed to watch" covers. In… |

### `.claude/skills/swipe-stopper/references/FIRST_2_SECONDS.md` (28)

| Row | The line's first words | The problem | After the fix |
|---|---|---|---|
| PY | Measure: `python3 tools/qa_first2s.py final.mp4 | stale command | Measure: `python tools/qa_first2s.py final.mp4 |
| W13 | The viewer decides in ~0.3–1 s, mostly from the PICTURE + the WORDS ON SCREEN… | no evidence | This was our guess on 2026-12-10. YouTube does not say how many seconds "stayed to watch" covers; judge the opening over 0 to 7 s. [changed 2026-12-24: was "the viewer decides in 0.3 to 1 s… |
| W5 | The HEADLINE is already on screen. A sound hits on this frame. The camera is… | contradiction | The HEADLINE is already on screen. Christian channel: the narrator's first word is the sound, no hit. A push-in is allowed as craft, but it is not the hook. [changed 2026-12-24: was "a soun… |
| W7 | **Motion onset + eye contact:** eyes snap/turn INTO the lens (or lock on the… | evidence contradicts | **Motion onset:** the subject is already moving; the eyes point at what matters (eye contact is optional) [changed 2026-12-24: was "eyes snap/turn INTO the lens"; audit W7]; the first spoke… |
| W10 | The KEY word of the gap ("never", "no", "killed", the name, the number) is he… | our numbers contradict | A gap word ("never", "only", "missed", "wrong") is heard by **2.0 s**, or the question is on screen from frame 0. Earlier was not better on our videos. [changed 2026-12-24: was "the KEY wor… |
| W8 | a punch-in 8–12 %, a light flares, a prop lands, a head snaps | evidence contradicts | a light flares, a prop lands, a face changes (a punch-in alone does not count) [changed 2026-12-24: was "a punch-in 8 to 12 %, a light flares"; audit W8] |
| W11 | / **2.0–2.8 s** / 60–84 / **Cut / whip to a new angle** that ESCALATES (line… | contradiction | / **the first cut** (standard hook: 2.0 to 2.8 s) / from the hook length / **It KEEPS the person the video opened on** (closer, or a new side), and line 2 widens the gap. Snap, held and dou… |
| W7 | 2. **Eyes.** Open and either looking INTO the lens (direct gaze) or locked ha… | evidence contradicts | 2. **Eyes.** Open and locked on the action/object we must look at (a drawn gaze is a pointer). Looking into the lens is optional. [changed 2026-12-24: was "looking INTO the lens (direct gaz… |
| W6 | mean brightness ≥ 75/255; the subject is the brightest, most contrasted thing… | our numbers contradict | floors only: mean brightness 55 or more, range (p95 minus p5) 120 or more [changed 2026-12-24: was "≥ 75/255" and "≥ 150"; audit W6]; the subject is the brightest, most contrasted thing; a |
| W4 | - The WHOLE hook (line 1, or its 3–7-word core) is on screen from **frame 0**… | contradiction | - The QUESTION (5 words or fewer is the aim, 7 the limit; people read about 4 words a second), in words that are NOT line 1 again, is on screen from **frame 0** [changed 2026-12-24: was "th… |
| W4 | - **Karaoke-lit:** every word is visible from frame 0 (white); each turns cap… | contradiction | - **Every word is visible from frame 0.** The key word is bigger. The headline is not a copy of the voice: the same sentence seen and heard at once does nothing or harms. [changed 2026-12-2… |
| W11 | - It holds until the 2.0–2.8 s cut, then hands off | contradiction | - It holds until the first cut (its time comes from the hook length) [changed 2026-12-24: was "until the 2.0 to 2.8 s cut"; audit W11], then hands off |
| W4 | - Wording: the headline may be a tighter version of line 1 if line 1 is long… | contradiction | - Wording: the headline is about the same thing as line 1 but in other words (voice: the claim; screen: the question it opens). Honest: it must be true to what the voice says. [changed 2026… |
| W10 | - **Front-load:** the word that creates the gap is heard by ~1.0–1.2 s. Start… | our numbers contradict | - **Front-load:** a gap word is heard by 2.0 s, or the question is on screen from frame 0 [changed 2026-12-24: was "heard by 1.0 to 1.2 s"; audit W10]. Start ON the stake |
| W5 | - A real, short sound ON frame 0 (impact, page slam, breath + hit, sword ring… | contradiction | - Christian channel: the narrator's first word is the frame-0 sound (heard by 0.2 s, 0.3 s at most). Under the hook sentence there is nothing else, except at most one soft real recording of… |
| W7 | / eyes open, turning INTO the lens by frame 3 / | evidence contradicts | / eyes open or opening, pointed at what matters; eye contact optional [changed 2026-12-24: was "turning INTO the lens by frame 3"; audit W7] / |
| W6 | frame-0 luma < 75, frame 0 darker than the rest | our numbers contradict | frame-0 luma < 55 [changed 2026-12-24: was "< 75"; audit W6], frame 0 darker than the rest |
| W8 | / Pull-back / receding first camera move, static camera / – / push IN (loomin… | evidence contradicts | / A camera move standing in for an event / none / an EVENT in the world; the camera move is craft, in or out, with a reason [changed 2026-12-24: was "push IN (looming) from frame 0"; audit… |
| W10 | / Soft lead-in words; key word after 1.5 s / | our numbers contradict | / Soft lead-in words; no gap word by 2.0 s and no question on screen [changed 2026-12-24: was "key word after 1.5 s"; audit W10] / |
| W5 | / a hit on frame 0, voice by 0.2 s / | contradiction | / the voice by 0.2 s; it IS the frame-0 sound [changed 2026-12-24: was "a hit on frame 0"; audit W5] / |
| W8 | / Frame 0 on a decaying punch (a pull-OUT) / Forgive v5 / push IN from frame… | evidence contradicts | / Frame 0 on a decaying punch (a pull-OUT left over from an effect) / Forgive v5 / a settled camera or one planned move with a reason [changed 2026-12-24: was "push IN from frame 0"; audit… |
| W7 | - **direct-you / pov:** eye contact on frame 0 — this family gets the gaze ef… | evidence contradicts | - **direct-you / pov:** eye contact belongs to this family's idea, but no pull from it is proven for drawn faces: it still needs an event. [changed 2026-12-24: was "gets the gaze effect for… |
| W4 | ☐ headline on frame 0, 3–7 words, karaoke-lit, captions off until the cut | contradiction | ☐ the question on frame 0, 5 words or fewer (7 at most), NOT line 1 again, captions off until the first cut [changed 2026-12-24: was "3 to 7 words, karaoke-lit"; audit W4] |
| W7 | ☐ eyes open + eye contact/action-lock by frame 3; camera pushing in on frame 0 | evidence contradicts | ☐ the eyes point at what matters (eye contact optional); an event, not just a push-in [changed 2026-12-24: was "eye contact/action-lock by frame 3; camera pushing in"; audit W7, W8] |
| W10 | ☐ key word heard by ~1.0–1.2 s; first word ≤ 0.2 s | our numbers contradict | ☐ a gap word heard by 2.0 s, or the question on screen from frame 0; first word by 0.2 s (0.3 at most) [changed 2026-12-24: was "key word heard by 1.0 to 1.2 s"; audit W10] |
| W5 | ☐ sound hit on frame 0; a rise into the key word; no fade-up | contradiction | ☐ Christian channel: only the voice under the hook sentence (plus at most one soft real sound of something SEEN) [changed 2026-12-24: was "sound hit on frame 0; a rise into the key word"; a… |
| W11 | ☐ second beat at ~1.0 s on the same subject; cut to an escalating angle at 2.… | contradiction | ☐ second beat at ~1.0 s on the same subject; the first cut KEEPS that subject, at the time the hook length says [changed 2026-12-24: was "cut to an escalating angle at 2.0 to 2.8 s"; audit… |
| PY | ☐ `python3 tools/qa_first2s.py draft.mp4 | stale command | ☐ `python tools/qa_first2s.py draft.mp4 |

### `.claude/skills/apostolic-shorts/references/ENGAGEMENT_TOOLBOX.md` (27)

| Row | The line's first words | The problem | After the fix |
|---|---|---|---|
| W2 | (after) # ENGAGEMENT TOOLBOX — Apostolic Faith Animated (owner request, 2026-… | our numbers contradict | > **READ THIS FIRST (2026-12-24).** This file is from 2026-12-03, before the channel had any measured video. It is kept as a MENU of script and picture devices to dip into. The opener is no… |
| W19 | unless the owner's numbers show it clearly works best. Log what you chose aft… | our numbers cannot support | unless three or more measured videos show it works best [changed 2026-12-24: had no minimum; audit W19]. Log what you chose after the video ships. |
| W7 | L5 **Eyes follow eyes; faces hold attention** [R]. Viewers automatically foll… | evidence contradicts | L5 **Eyes follow eyes** [R]. Viewers follow where a character looks. → Use gaze as a POINTER to the important thing. Eye contact is optional: the direct-gaze effect was found with photograp… |
| W22 | L9 **The swipe is decided by frame 1 + line 1 together** [D]. Shorts are judg… | stale platform fact | L9 **Frame 1 and line 1 work together** [D]. YouTube's name for the number is "Stayed to watch"; it does not say how many seconds that covers, so judge the opening over 0 to 7 s. In the swi… |
| W22 | L10 **Rewatches count** [D]. Shorts replay automatically and replays count, s… | stale platform fact | L10 **A clean loop is good for the viewer** [D]. A replay raises the view count and watch time, not engaged views or Partner Program progress, and YouTube has not said loops lift reach. [ch… |
| W17 | / H11 / Direct address / the narrator looks up from his book at you (the monk… | stale house fact | / H11 / Direct address / the voice speaks to "you", or a character in the story looks at us (the narrator is not on screen by default) [changed 2026-12-24: was "the narrator looks up from h… |
| W1 | Rules: the hook is ≤ 12–15 words, a picture is in it, and the video delivers… | contradiction | Rules: line 1 is 8 words or fewer (the aim), 11 is the limit; a picture is in it, and the video delivers on it. A claim that opens a gap is as good as a question; never a bare yes/no questi… |
| W2 | / S12 / Countdown/three things / "three reasons/three moments" — use RARELY,… | our numbers contradict | / S12 / Countdown/three things / "three reasons/three moments" — use RARELY, only when content truly is a list / quick explainers / In EVERY structure the answer to the opening question is… |
| W2 | - **Open loop** [R/D] — plant a specific question early, answer it at 70–90%.… | our numbers contradict | - **Open loop** [R/D]: plant a specific question early and answer it in the LAST line. Nest smaller questions inside it and pay their small answers on the way (at most every 15 s, a working… |
| W15 | - **Re-hook at the likely drop point** [D] — around 40–60% of the video add a… | no evidence | - **Re-hook** [C], optional, no fixed percent: a turn that brings NEW information, never a line that only announces one. Max 2 per video, always true. [changed 2026-12-24: was "around 40–60… |
| W13 | - **Plain language** [D] — top Shorts read at a very low reading level; short… | no evidence | - **Plain language** [C]: short words, short sentences (11 words or fewer), one idea each. [changed 2026-12-24: was "top Shorts read at a very low reading level"; no primary source; audit W… |
| W2 | Best shape: SECOND TWIST — answer the hook at 60–75% (it sounds like it could… | our numbers contradict | Best shape: the TURN at about 60 to 75 % changes the story, and the answer to the opening question is the final words (10 words or fewer, what IS, never what you SHOULD). E4 (comment questi… |
| W3 | / E2 / Peak-end payoff — the most beautiful/awe image + one line of meaning / | contradiction | / E2 / Peak-end payoff: the most beautiful/awe image while the last line gives the answer [changed 2026-12-24: was "+ one line of meaning"; audit W3] / |
| W20 | / E4 / Honest comment question / the topic invites a personal answer ("Would… | contradiction | / E4 / Honest comment question: PINNED COMMENT ONLY, never the spoken ending [changed 2026-12-24; audit W20] / the topic invites a personal answer ("Would you have signed?") / / E5 / Invita… |
| W7 | - **Start here (2026-12-10):** the first-second execution rules — frame 0 = t… | evidence contradicts | - **Start here:** the numbers that win are on `docs/ideas/SCRIPT_AND_HOOK_CARD.md`; the first-second detail (frame 0 as the thumbnail test, the HookHeadline, the EVENT) is in the swipe-stop… |
| W5 | wave cresting), plus a sound on frame 1. | contradiction | wave cresting). The frame-1 sound is the narrator's first word, with at most one soft real recording of what is seen under it [changed 2026-12-24: was "plus a sound on frame 1"; audit W5]. |
| W17 | - **Face-to-camera opener** [R] (L5): the narrator monk or the hero looks str… | stale house fact | - **Face opener** [C] (L5): the hero of the story, close; looking at the viewer is optional. The narrator is not on screen by default. [changed 2026-12-24: was "the narrator monk or the her… |
| W20 | slow-motion impact → breathe on the payoff → held final image 1–1.5 s. | contradiction | slow-motion impact → one longer breath before the last line → cut 0.3 to 0.6 s after it with the camera still moving. [changed 2026-12-24: was "held final image 1–1.5 s"; audit W20] |
| W20 | / Locked + ambient motion / icon-like holiness, the final held image / | contradiction | / Locked + ambient motion / icon-like holiness (never the last shot: it is cut while the camera still moves; audit W20) / |
| W7 | - **Eye contact on punch lines** [R]: the narrator/hero looks into camera on… | evidence contradicts | - **Eye contact** [C], optional: the hero may look into camera on a key line. [changed 2026-12-24: was a [R] rule for the hook and the key line; audit W7] |
| W13 | - **Motion direction meaning** [C]: left→right = toward God/progress; right→l… | no evidence | - **Motion direction** [C]: keep one screen direction for one journey so the viewer is never lost. No direction carries a meaning by itself. [changed 2026-12-24: was "left→right = toward Go… |
| W5 | - **A visible-action sound on frame 1** [D]. | contradiction | - **The narrator's first word is the frame-1 sound.** Under the hook sentence nothing else but at most one soft real recording of something SEEN: no thud, riser, bell or whoosh. Ambience, m… |
| W4 | - **The hook is a HEADLINE, not captions (2026-12-10):** frames 0 → the 2–2.8… | contradiction | - **The hook is a HEADLINE, not captions:** from frame 0 to the first cut the QUESTION is on screen as one block (`<HookHeadline>`), 5 words or fewer (the aim, 7 the limit), in words that a… |
| W20 | / Saint portrait / H7 / H5 / S3 / close-ups + reaction shots, gaze steering,… | contradiction | / Saint portrait / H7 / H5 / S3 / close-ups + reaction shots, gaze steering, a recurring prop, a last shot that is still moving [changed 2026-12-24: was "held final portrait"; audit W20] /… |
| W2 | warm candlelight, second-twist hidden ending / | our numbers contradict | warm candlelight, hidden ending (the answer is the last line; audit W2) / |
| W22 | numbers (viewed vs swiped away, average % viewed, biggest drop + what was on… | stale platform fact | numbers ("stayed to watch", average % viewed, shown in feed, biggest drop + what was on screen there). Average viewed counts only the viewers who stayed. [changed 2026-12-24: was "viewed vs… |
| W22 | - YouTube Help: Shorts "Viewed (vs. swiped away)"; Paddy Galloway's | stale platform fact | - YouTube Help: Shorts "Stayed to watch" (the name on the page in 2026); Paddy Galloway's |

### `.claude/skills/apostolic-shorts/references/HOOKS.md` (21)

| Row | The line's first words | The problem | After the fix |
|---|---|---|---|
| W14 | (after) # HOOKS — the hook workshop (2026-12-06) | our numbers contradict | > **READ THIS FIRST (2026-12-24).** This file is from 2026-12-06, before the channel had six measured videos. The path a script and its opening follow, and every number that wins, is on ONE… |
| W14 | The swipe is decided in about one second ([RETENTION_RESEARCH.md](../../../..… | our numbers contradict | The opening is judged over 0 to 7 s; YouTube does not say how many seconds "stayed to watch" covers ([RETENTION_RESEARCH.md](../../../../docs/research/RETENTION_RESEARCH.md) §1, §3). [chang… |
| W5 | Something is MOVING. A REAL sound from a visible action. / | contradiction | Something is MOVING. The narrator's first word is the sound; under it at most one soft real recording of something SEEN. [changed 2026-12-24: was "a REAL sound from a visible action"; audit… |
| W9 | / **≤ 0.30 s** / The first spoken WORD. / | contradiction | / **0.2 s** (0.3 at most) / The first spoken WORD is heard. [changed 2026-12-24: was "≤ 0.30 s"; audit W9] / |
| W4 | / **≤ 1.0 s** / The on-screen text is readable. With the picture, it states t… | contradiction | / **frame 0** / The question is on screen and readable. With the picture, it states the tension on mute. [changed 2026-12-24: was "≤ 1.0 s"; audit W4] / Some viewers watch muted; no reliabl… |
| W11 | / **≤ 1.5 s** / The first cut, punch-in or new element. / A visible change re… | contradiction | / **~1.0 s**, then the first cut / An unfinished EVENT in the world by about 1 s. The first cut comes when the hook length says (snap, standard 2.0 to 2.8 s, held, double) and KEEPS the per… |
| W1 | Line 1 finishes (≤ 15 words). | contradiction | Line 1 finishes (8 words or fewer is the aim, 11 the limit). [changed 2026-12-24: was "≤ 15 words"; audit W1] |
| W13 | Many viewers decide again around 3–5 s. Give them a reason to commit. / | no evidence | The first proof is on screen by 7 s: give them a reason to commit. [changed 2026-12-24: was "many viewers decide again around 3 to 5 s"; no primary source; audit W13] / |
| W4 | **The three-way match:** picture = spoken line 1 = on-screen text. If any of… | contradiction | **The three-way match:** the picture, spoken line 1 and the on-screen text are about ONE thing, but the text is NOT line 1 again (voice: the claim; screen: the question it opens). [changed… |
| W1 | 7. **Keep it short**: 8–12 words is the sweet spot; 15 is the ceiling. Two sh… | contradiction | 7. **Keep it short**: 8 words or fewer is the aim, 11 is the limit. Two short sentences beat one long one. [changed 2026-12-24: was "8 to 12 words is the sweet spot; 15 is the ceiling"; aud… |
| W23 | "[Plain, deep question]?" (≤ 8 words) | no evidence | "[Plain, deep question]?" (≤ 8 words; never a bare yes/no question; a claim that opens a gap is as good) [changed 2026-12-24: limits added; audit W23] |
| W5 | - **R-E Number slam**: the digits land with a physical sound (a stone set dow… | contradiction | - **R-E Number slam**: the digits land under the voice alone, no thud or stamp hit under the hook sentence [changed 2026-12-24: was "land with a physical sound"; audit W5], with the counted… |
| W4 | - **The hook text is 2–5 words, at most 2 lines** | contradiction | - **The hook text is the question: 5 words or fewer is the aim, 7 the limit, NOT line 1 again, at most 2 lines** [changed 2026-12-24: was "2 to 5 words"; audit W4] |
| W4 | - **It appears on frame 1 or with the first word**, is readable by ~1 s and s… | contradiction | - **It is on screen and readable from frame 0** [changed 2026-12-24: was "on frame 1 or with the first word"; audit W4] and stays |
| W4 | - **The captions ARE the hook text** in most videos (bold standard). When a s… | contradiction | - **The question is its own headline**, and the word captions stay off while it is up. Never show the same words twice. [changed 2026-12-24: was "the captions ARE the hook text in most vide… |
| W15 | - **Micro-loops**: every 8–12 s, end a beat on a small open question that the… | no evidence | - **The chain**: every beat is CAUSED by the one before. A BUT or THEREFORE at most every 8 s (12 fails) and a small answer at most every 15 s (20 fails): working numbers, untested. Keep th… |
| W1 | - [ ] Line 1 ≤ 15 words, the strange noun | contradiction | - [ ] Line 1: 8 words or fewer is the aim, 11 the limit [changed 2026-12-24: was "≤ 15 words"; audit W1], the strange noun |
| W5 | with motion and a real sound at 0.0 s | contradiction | with motion; the narrator's first word is the sound, heard by 0.2 s [changed 2026-12-24: was "a real sound at 0.0 s"; audit W5] |
| W4 | - [ ] Hook text 2–5 words, readable by 1 s, verse | contradiction | - [ ] The question on screen from frame 0, 5 words or fewer (7 at most), NOT line 1 again [changed 2026-12-24: was "2 to 5 words, readable by 1 s"; audit W4]; verse |
| W11 | - [ ] First change by 1.5 s; beat 2 by 5–8 s - [ ] Micro-loops every 8–12 s,… | contradiction | - [ ] An unfinished event by about 1 s; the first cut KEEPS the opening person; first proof on screen by 7 s [changed 2026-12-24: was "first change by 1.5 s; beat 2 by 5 to 8 s"; audit W11,… |
| PY | After the render: `python3 tools/qa_retention.py | stale command | After the render: `python tools/qa_retention.py |

### `.claude/skills/retention-script/SKILL.md` (21)

| Row | The line's first words | The problem | After the fix |
|---|---|---|---|
| W13 | 2. **A gap they can feel closing** [R: Loewenstein; Ovsiankina]. | no evidence | 2. **A gap they can feel closing** [R: Loewenstein, curiosity about a half-known thing; unfinished tasks are NOT remembered better, 2025 meta-analysis] [changed 2026-12-24: was "[R: Loewens… |
| W24 | delete without breaking the chain gets deleted. | no evidence | delete without breaking the chain gets deleted. [2026-12-24: well supported for memory and understanding (events tied by cause are recalled better); never tested on whether viewers stay; au… |
| W13 | animator can't draw a sentence, rewrite it. One sentence ≈ one shot ≈ 1.5–3 s. | no evidence | animator can't draw a sentence, rewrite it. One sentence ≈ one shot ≈ 1.5–3 s. A rule for clarity and for the ear, not a proven way to hold viewers (long sentences, few picture words): [202… |
| W13 | / 1 in 3 decide in the first second / | no evidence | / the opening is where most viewers are lost; YouTube does not say how many seconds "stayed to watch" covers [changed 2026-12-24: was "1 in 3 decide in the first second"; no primary source;… |
| W2 | second instalment 12–18 s · answer 60–75 % · paid = last line. | our numbers contradict | second instalment 12–18 s · TURN at about 60 to 75 % · the ANSWER = the last line [changed 2026-12-24: was "answer 60-75 %"; audit W2]. |
| W13 | / vendor curves: ~60 % left at 15 s; Forgive v10 | no evidence | / a vendor figure with no method (about 60 % left at 15 s): do not plan by it [changed 2026-12-24: no primary source; audit W13]; our own: Forgive v10 |
| W15 | / 35–60 % / RE-HOOK: a new fact or question that reframes | no evidence | / 35 to 60 %, optional / RE-HOOK, only if the story needs one: no fixed percent is proven [changed 2026-12-24: was "35-60 % RE-HOOK" as a fixed step; audit W15]. A new fact or question that… |
| W2 | / 60–75 % / The ANSWER, in one plain line the viewer half-guessed / "I got it… | our numbers contradict | / about 60 to 75 % / **The TURN: the step that changes the story.** A planning default, not a measured law. The ANSWER to the opening question is the LAST line; small answers to small quest… |
| W17 | Marcus at 150–165 wpm with real 0.3–0.5 s pauses before key lines. | stale house fact | Marcus at about 157 words a minute (measured on our narrator; a taste, not a limit) with real 0.3–0.5 s pauses before key lines [changed 2026-12-24: was "150-165 wpm"; audit W17]. |
| PY | run `python3 tools/pick_opener.py` | stale command | run `python tools/pick_opener.py` |
| PY | `python3 tools/qa_script.py voiceover/scripts/ | stale command | `python tools/qa_script.py voiceover/scripts/ |
| W1 | - Line 1 ≤ 8 words, concrete (a name, a number or a picture) | contradiction | - Line 1: 8 words or fewer is the aim, 11 is the limit [changed 2026-12-24: was "Line 1 ≤ 8 words"; audit W1]; concrete (a name, a number or a picture) |
| W10 | - **Front-load line 1 (2026-12-10):** the word that opens the gap (never, no,… | our numbers contradict | - **Front-load line 1 (2026-12-10):** the word that opens the gap (never, only, missed, wrong) is heard by 2.0 s, or the question is on screen from frame 0. Earlier was not better on our vi… |
| W4 | The headline on frame 0 uses the same words (swipe-stopper references/FIRST_2… | contradiction | On screen from frame 0: the question, 5 words or fewer is the aim and 7 the limit, in words that are NOT line 1 again [changed 2026-12-24: was "The headline on frame 0 uses the same words";… |
| W21 | (after) ("expect the dip at the Luke line ~31 s"). | our numbers contradict | [2026-12-24: also log the "stayed to watch" guess with `python tools/predict_log.py`. A script or hook score is a checklist of practices, not a forecast; the plain guess for any video is 57… |
| PY | `python3 tools/retention_from_recording.py <rec.mp4> | stale command | `python tools/retention_from_recording.py <rec.mp4> |
| W13 | / first-second swipes are the main loss → swipe-stopper / | no evidence | / the main loss is at the opening (YouTube does not publish which seconds) → swipe-stopper [changed 2026-12-24: was "first-second swipes are the main loss"; audit W13] / |
| W2 | (after) twelve, Mary speaks → answer: he doesn't say, he gets up | our numbers contradict | [2026-12-24: read "answer" in this older example as the TURN. In a new script the answer to the opening question is the LAST line; audit W2] |
| W15 | about every 12 seconds), TURN (60 to 75 %, new information) | no evidence | about every 12 seconds (a working number, untested)), TURN (60 to 75 %, new information) |
| TOP | (at the top, after the header) | added: what to do | ## WHAT TO DO (ten lines, added 2026-12-24) 1. Christian channel: the script is written as ONE beat sheet (skill christian-storytelling-master). This skill is the craft behind it. 2. Pick a… |
| LIMITS | (at the end of the file) | added: honest limits | ## HONEST LIMITS (added 2026-12-24, after the research pass: `docs/research/TOPTIER_2026-12/03_HOLD_VIEWER_RESEARCH.md`) - "But / therefore" is well supported for memory and understanding:… |

### `.claude/commands/engage.md` (15)

| Row | The line's first words | The problem | After the fix |
|---|---|---|---|
| CARD | (after) argument-hint: <video idea, topic, or a script> --- | added: pointer | > The whole path on one page: `docs/ideas/SCRIPT_AND_HOOK_CARD.md`. Every number that wins is there, with why we believe it (2026-12-24). |
| 20 | 1. Read `.claude/skills/apostolic-shorts/references/ENGAGEMENT_TOOLBOX.md` (t… | a step done twice | 1. Read `docs/ideas/SCRIPT_AND_HOOK_CARD.md` first (one page: the path and every number that wins). `.claude/skills/apostolic-shorts/references/ENGAGEMENT_TOOLBOX.md` is a menu of script an… |
| W19 | device unless the numbers show it works best). CLAUDE.md rules | our numbers cannot support | device unless three or more measured videos show it works best [changed 2026-12-24: was "unless the numbers show it works best"; audit W19]). CLAUDE.md rules |
| NEW 3b | (after) (story / explanation / argument / portrait / Bible story / practice /… | added: the idea score step | 3b. **Score the idea BEFORE any script (2026-12-24).** `python tools/idea_score.py --one --title "<working title>" --hook "<line 1>" --ask "<the question on screen>" --guess "<what most peo… |
| 20 | 4. CHOOSE from the toolbox — only what this script needs: 1 hook type, 1 stru… | a step done twice | 4. CHOOSE only what this script needs. The opener family and the first-2-second device come from step 4c, the structure from step 4d, and the ending is always the hidden ending (the answer… |
| W17 | set the word budget (≈ seconds × 2.5). | stale house fact | set the word budget: seconds x 2.6 (157 words a minute, measured on our narrator). [changed 2026-12-24: was "seconds × 2.5"; audit W17] |
| PY | run `python3 tools/pick_opener.py --type <type>` | stale command | run `python tools/pick_opener.py --type <type>` |
| 20 | The 3 hook options below come from that family (or one each from the picker's… | a step done twice | Then pick the first-2-second device (the same command with `--devices --family <family>`). The openings themselves are five first frames, written and ranked in the hook lab (step 5f). [chan… |
| PY | `python3 tools/plan_variation.py --type <type> | stale command | `python tools/plan_variation.py --type <type> |
| 20, W1, W4 | then 3 hook options built as a HOOK STACK (picture + line 1 + on-screen text… | a step done twice | then five first frames, written and ranked in the hook lab (step 5f), each built as a HOOK STACK (picture + line 1 + on-screen text point at the same tension; line 1: 8 words or fewer is th… |
| PY | Score it: `python3 tools/qa_script.py | stale command | Score it: `python tools/qa_script.py |
| W2, W15 | mark the re-hook (~40–50%), the second twist (60–75%), the one deliberate pau… | our numbers contradict | mark the small answers on the way (one at most every 15 s: a working number, untested), the TURN at about 60 to 75 % (a planning default) and the one deliberate pause; the answer itself is… |
| PY | `python3 tools/qa_claims.py <script.txt> | stale command | `python tools/qa_claims.py <script.txt> |
| NEW 5h | (after) (docs/research/ULTRA_2026-12/31_NARRATOR.md). | added: the prediction step | 5h. **Log the prediction BEFORE the video is built (2026-12-24).** `python tools/predict_log.py add <video> --lo <low> --hi <high> --why "<the reasons>" --change "<the ONE thing this video… |
| W11 | Mark the frame-1 action and the cut by ~1.5 s, on-screen labels | contradiction | Mark the frame-1 action and the first cut: it comes when the chosen hook length says (step 4d: snap, standard 2.0 to 2.8 s, held, double) and it keeps the person the video opened on (`pytho… |

### `.claude/skills/swipe-stopper/references/PLAYBOOK_0_7S.md` (12)

| Row | The line's first words | The problem | After the fix |
|---|---|---|---|
| W13 | Goal: "stayed to watch" ≥ 70 % on every video (floor), 75–80 % strong, 85 % t… | no evidence | Goal: hold as many people as an honest opening can. Our ordinary band for "stayed to watch" is 57 to 70 %; no outside benchmark exists. Average viewed counts only the viewers who stayed. [c… |
| W4 | words on screen by 0.5 s: the `<HookHeadline>` (3–5 words; good default) OR t… | contradiction | words on screen by 0.5 s: the question in `<HookHeadline>` from frame 0 (5 words or fewer is the aim, 7 the limit, NOT line 1 again), or a gap word heard by 2.0 s [changed 2026-12-24: was "… |
| W9 | the first word starts by 0.12–0.3 s | contradiction | the first word is heard by 0.2 s (0.3 s at most) [changed 2026-12-24: was "by 0.12 to 0.3 s"; audit W9] |
| W8 | camera already pushing IN; the subject already mid-action / mid-emotion | evidence contradicts | the subject already mid-action / mid-emotion; a push-in is craft, not the event [changed 2026-12-24: was "camera already pushing IN"; audit W8] |
| W10 | heard by 2.0 s (ideally ≤ 1.5 s) | our numbers contradict | heard by 2.0 s, unless the question is on screen from frame 0 (earlier was not better on our videos) [changed 2026-12-24: was "ideally ≤ 1.5 s"; audit W10] |
| W11 | **FIRST CUT (1.8–3.2 s)** to a new ANGLE OF THE SAME SUBJECT | contradiction | **FIRST CUT** (its time comes from the hook length; standard 2.0 to 2.8 s; check `python tools/qa_firstcut.py`) [changed 2026-12-24: was "1.8 to 3.2 s"; audit W11] to a new ANGLE OF THE SAM… |
| W5 | / line 2 escalates / whoosh on the cut / | contradiction | / line 2 escalates / no whoosh on the first cut; ambience, music and effects start after the hook sentence [changed 2026-12-24: was "whoosh on the cut"; audit W5] / |
| W2 | answering the hook (answer ≥ 8 s; ideally 60–75 %); anything ending-shaped | our numbers contradict | answering the hook (the answer is the LAST line) [changed 2026-12-24: was "answer ≥ 8 s; ideally 60 to 75 %"; audit W2]; anything ending-shaped |
| W2 | Answer: never before 8 s; target 60–75 % of the length Paid in full: the last… | our numbers contradict | Turn (the step that changes the story): about 60 to 75 % of the length (a planning default, not a law) Answer, paid in full: the LAST line, 10 words or fewer; small answers are paid on the… |
| W15 | / 35–60 % / RE-HOOK: a NEW question | no evidence | / 35 to 60 % (optional) / RE-HOOK, only if the story needs one; a fixed percent is untested [changed 2026-12-24: was given as a rule; audit W15]: a NEW question |
| W2 | / 60–75 % / the ANSWER in one plain line the viewer half-guessed / craft + [O… | our numbers contradict | / about 60 to 75 % / the TURN: the step that changes the story. It does not answer the opening question [changed 2026-12-24: was "the ANSWER in one plain line"; audit W2] / planning default… |
| W20 | - Comment: end on ONE honest question that asks for a stance ("Which reason c… | contradiction | - Comment: ask ONE honest question that wants a stance ("Which reason convinces you?") in the PINNED COMMENT, never in the voice at the end, never as fight bait. [changed 2026-12-24: was "e… |

### `.claude/skills/variation-engine/SKILL.md` (12)

| Row | The line's first words | The problem | After the fix |
|---|---|---|---|
| W19 | (2) Viewers learn a format: once they can predict the shape, the curiosity ga… | our numbers cannot support | (2) Viewers may tire of one shape: our reasoning, not a measured effect [changed 2026-12-24: was "the curiosity gap closes early and they swipe"; audit W19]. (3) |
| W19 | Variety is protection AND retention — but only variety of the SHAPE. The qual… | our numbers cannot support | Variety is protection (YouTube's repetitive-content policy), not a retention lever [changed 2026-12-24: was "protection AND retention"; audit W19]. Only the SHAPE varies. The quality contra… |
| W5 | Swipe-stop contract: motion + sound on frame 0, whole hook on screen by frame… | contradiction | Swipe-stop contract: motion on frame 0, and the narrator's first word is the frame-0 sound (heard by 0.2 s, 0.3 s at most; nothing else under the hook sentence but at most one soft real rec… |
| W2 | Never answer the hook before ~8 s; the FIRST PROOF | our numbers contradict | The answer to the opening question is the LAST line; small answers are paid on the way [changed 2026-12-24: was "Never answer the hook before ~8 s"; audit W2]; the FIRST PROOF |
| W2 | Structure (13) and where its answer lands (55–85 %) | our numbers contradict | Structure (13) and where its TURN sits (about 60 to 75 %, a planning default; the answer itself is always the LAST line) [changed 2026-12-24: was "where its answer lands (55–85 %)"; audit W… |
| PY | 1. `python3 tools/plan_variation.py --type <story | stale command | 1. `python tools/plan_variation.py --type <story |
| PY | 3. `python3 tools/plan_variation.py --type <t> --check | stale command | 3. `python tools/plan_variation.py --type <t> --check |
| W19 | when the numbers come (the planner then favours options that measured well). | our numbers cannot support | when the numbers come. An option is ranked by results only when three or more measured videos used it; until then rotation is for variety [changed 2026-12-24: was "the planner then favours… |
| W19 | - Proven elements of the winners (object/refrain through-line, last-word/call… | our numbers cannot support | - Elements our better videos used (object/refrain through-line, last-word/callback payoff, whip/sentence loop, try-it / predict / count participation) get a small bonus in the tool. That is… |
| W22 | SUBSCRIBE (the series promise: "Hidden in the Bible, part 4"). Write which on… | stale platform fact | SUBSCRIBE (the series promise: "Hidden in the Bible, part 4"). Write which one in the brief. YouTube has not said that rewatches lift reach, and the subscribe signal is weak: never spend se… |
| TOP | (at the top, after the header) | added: what to do | ## WHAT TO DO (ten lines, added 2026-12-24) 1. The fixed contracts never vary: honesty, clarity, reverence, the hidden ending (the answer is the last line), the brand's voice and captions.… |
| LIMITS | (at the end of the file) | added: honest limits | ## HONEST LIMITS (added 2026-12-24, after the research pass: `docs/research/TOPTIER_2026-12/03_HOLD_VIEWER_RESEARCH.md`) - Three opener families have one measured video each: 63.3, 64.0 and… |

### `.claude/skills/instant-question/SKILL.md` (11)

| Row | The line's first words | The problem | After the fix |
|---|---|---|---|
| W15 | small questions answered on the way, a small win about every 12 seconds (sect… | no evidence | small questions answered on the way, a small win about every 12 seconds (a working number, untested) (section 6). |
| W4 | one headline, 7 words or fewer, 26 to 45 % height | contradiction | one headline, 5 words or fewer is the aim, 7 is the limit (people read about 4 words a second) [changed 2026-12-24: was "7 words or fewer"; audit W4], 26 to 45 % height |
| W23 | (after) WordsKit). It pops in whole by frame 6. What the VOICE does rotates: | no evidence | [2026-12-24: a question on screen is our house style UNDER TEST, not a finding. Question headlines test mixed to negative in field data, and our two measured question openings (both yes/no)… |
| W4 | / Q1 one breath / the question on screen is 7 words or fewer and ends with a… | contradiction | / Q1 one breath / the question on screen: 5 words or fewer is the aim, 7 is the limit (people read about 4 words a second); it ends with a question mark [changed 2026-12-24: was "7 words or… |
| W1 | / Q5 line 1 / 11 words or fewer, no banned opener / | contradiction | / Q5 line 1 / 8 words or fewer is the aim, 11 is the limit; no banned opener [changed 2026-12-24: was "11 words or fewer"; audit W1] / |
| W15 | / a small win about every 12 seconds; one picture a sentence; | no evidence | / a small win about every 12 seconds (a working number, untested); one picture a sentence; |
| W3 | the plain answer to the question on screen, 25 words or fewer / | contradiction | the plain answer to the question on screen, 10 words or fewer, said as what IS, never what you SHOULD [changed 2026-12-24: was "25 words or fewer"; audit W3] / |
| W23 | (after) only told things. With it, the viewer is being checked. | no evidence | [2026-12-24: the studies behind this found their effect when the VIEWER makes the guess. Where the pace allows, show the guess in the picture or leave half a second for it. Untested.] |
| W23 | / Question headlines out-click statements; "you" questions most / Lai & Farbr… | no evidence | / Question headlines against plain statements / worse in a large headline archive (Banerjee & Urminsky, 2021 draft); better in one small Twitter test (Lai & Farbrot 2014) / mixed to negativ… |
| TOP | (at the top, after the header) | added: what to do | ## WHAT TO DO (ten lines, added 2026-12-24) 1. Start from a thing the viewer already knows: a famous story, a verse, a custom. 2. Find ONE honest question about it that they never asked and… |
| LIMITS | (at the end of the file) | added: honest limits | ## HONEST LIMITS (added 2026-12-24, after the research pass: `docs/research/TOPTIER_2026-12/03_HOLD_VIEWER_RESEARCH.md`) - No study tests an opening question on Shorts. Field tests of quest… |

### `.claude/skills/swipe-stopper/references/OPENER_FAMILIES.md` (11)

| Row | The line's first words | The problem | After the fix |
|---|---|---|---|
| W5 | motion + sound on frame 0, words on screen by frame 6, one bright subject, fi… | contradiction | motion on frame 0, the question on screen from frame 0, one bright subject, first word by 0.2 s, line 1 ≤ 8 words, an unfinished event by 1.0 s, a first cut that keeps the subject, line 2 e… |
| W5 | - **Sound:** a book thud + paper flap. | contradiction | - **Sound:** the voice; at most a soft paper flap (Christian channel). [changed 2026-12-24: was "a book thud + paper flap"; audit W5] |
| W5 | - **Sound:** cloth swish + a soft hit as the eyes land. | contradiction | - **Sound:** the voice; at most a soft cloth sound (Christian channel). [changed 2026-12-24: was "cloth swish + a soft hit"; audit W5] |
| W5 | stamps onto a live scene with a thud and a camera shake (969 | contradiction | stamps onto a live scene (Christian channel: no thud) [changed 2026-12-24: was "with a thud and a camera shake"; audit W5] (969 |
| W5 | - **Sound:** a deep thud (−10 dB) + the scene's ambience. | contradiction | - **Sound:** the voice alone; the scene's ambience starts after the hook sentence (Christian channel). [changed 2026-12-24: was "a deep thud + the scene's ambience"; audit W5] |
| W5 | - **Sound:** a sharp slice/whoosh on the split. | contradiction | - **Sound:** the voice alone (Christian channel). [changed 2026-12-24: was "a sharp slice/whoosh on the split"; audit W5] |
| W5 | - **Sound:** an eerie low tone that stops dead on the first word. | contradiction | - **Sound:** the voice alone, first word by 0.2 s (Christian channel). [changed 2026-12-24: was "an eerie low tone"; audit W5] |
| W5 | - **Sound:** that moment's sound, then a tape-rewind whoosh at ~1.5 s. | contradiction | - **Sound:** the voice; at most that moment's own soft sound, no rewind whoosh (Christian channel). [changed 2026-12-24: was "then a tape-rewind whoosh"; audit W5] |
| W5 | - **Sound:** a stamp thud, then a buzzer-free sharp hit on the ✕ (no game-sho… | contradiction | - **Sound:** the voice alone; the ✕ lands without a hit (Christian channel; no game-show sounds anywhere). [changed 2026-12-24: was "a stamp thud, then a sharp hit"; audit W5] |
| W5 | - **Sound:** a stamp thud + the place's ambience (wind, crowd, construction). | contradiction | - **Sound:** the voice; the place's ambience starts after the hook sentence (Christian channel). [changed 2026-12-24: was "a stamp thud + the place's ambience"; audit W5] |
| W5 | (a cloud covering the moon with a low swell; a crack). | contradiction | only if it is soft and SEEN; no swell (Christian channel) [changed 2026-12-24: was "with a low swell; a crack"; audit W5]. |

### `.claude/skills/channel-growth/SKILL.md` (10)

| Row | The line's first words | The problem | After the fix |
|---|---|---|---|
| W16 | 5. **A rhythm you can keep + one change per video.** 3 Shorts/week, 1 Post/we… | stale platform fact | 5. **Post when the video is ready + one change per video.** YouTube's own Help: publish time is not known to affect a video's long-term performance, quality comes before frequency, and a br… |
| PY | / `python3 tools/make_sting.py` → | stale command | / `python tools/make_sting.py` → |
| PY | / `python3 tools/prep_sfx_variants.py` / | stale command | / `python tools/prep_sfx_variants.py` / |
| PY | / `python3 tools/music_carve.py score words out` / | stale command | / `python tools/music_carve.py score words out` / |
| PY | / `python3 tools/make_score_plan.py NAME | stale command | / `python tools/make_score_plan.py NAME |
| PY | / `python3 tools/make_srt.py words.json out.srt` / | stale command | / `python tools/make_srt.py words.json out.srt` / |
| PY | / `python3 tools/qa_package.py <pack> / --all` / | stale command | / `python tools/qa_package.py <pack> / --all` / |
| W22 | and YouTube's inauthentic-content rules were widened in July 2026. | stale platform fact | and YouTube's inauthentic-content policy page now names three groups (reported July 2026) [changed 2026-12-24: was "rules were widened"; audit W22]. |
| TOP | (at the top, after the header) | added: what to do | ## WHAT TO DO (ten lines, added 2026-12-24) 1. Reach comes from what viewers do: they stay, they finish, they are satisfied (surveys, "not interested"), they share. Nothing else is a known… |
| LIMITS | (at the end of the file) | added: honest limits | ## HONEST LIMITS (added 2026-12-24, after the research pass: `docs/research/TOPTIER_2026-12/03_HOLD_VIEWER_RESEARCH.md`) - No independent dataset on Shorts retention exists. Outside "benchm… |

### `.claude/skills/variation-engine/references/HOOK_TIMING.md` (10)

| Row | The line's first words | The problem | After the fix |
|---|---|---|---|
| PY | Print a map for any plan: `python3 tools/plan_variation.py | stale command | Print a map for any plan: `python tools/plan_variation.py |
| W15 | / H3 / Re-hook / 35–60 % / reframe: | no evidence | / H3 / Re-hook (optional: no fixed percent is proven; audit W15) / 35–60 % / reframe: |
| W2 | / H4 / Second turn / right after the answer / why it matters to YOU — gives t… | our numbers contradict | / H4 / The turn / about 60 to 75 % (a planning default) / the step that changes the story and leads to the last line, which is the answer [changed 2026-12-24: was "Second turn, right after… |
| W2 | Then the payoff = the last line, and the loop. | our numbers contradict | Then the payoff = the last line, and the loop. The last line IS the answer to the opening question; nothing comes after it. |
| W5 | **Rule for every length:** motion and sound on frame 0, the whole hook on scr… | contradiction | **Rule for every length:** motion on frame 0. The narrator's first word is the frame-0 sound, heard by 0.2 s (0.3 s at most), with nothing else under the hook sentence but at most one soft… |
| W2 | ## 3. Moving the answer (structure → answer position) The answer may land any… | our numbers contradict | ## 3. Moving the turn (structure → "Turn at") The TURN moves with the structure: about 60 to 75 % is the planning default, not a measured law. The later the turn, the more H2 and H3 must ca… |
| W2 | Never put a re-hook within 3 s of the answer — the two merge. | our numbers contradict | Never put a re-hook within 3 s of the turn: the two merge. [changed 2026-12-24: was "of the answer"; audit W2] |
| W2 | 47–55 s: re-hook + second turn, and only for stories | our numbers contradict | 47–55 s: a re-hook and a fuller turn, with nothing after the answer [changed 2026-12-24: was "re-hook + second turn"; audit W2], and only for stories |
| PY | - `python3 tools/qa_first2s.py draft.mp4` (frame 0–2 s) · `python3 tools/qa_s… | stale command | - `python tools/qa_first2s.py draft.mp4` (frame 0–2 s) · `python tools/qa_script.py script.txt |
| PY | `python3 tools/qa_pacing.py` (dead air) · after upload `python3 tools/diagnos… | stale command | `python tools/qa_pacing.py` (dead air) · after upload `python tools/diagnose_retention.py` |

### `.claude/skills/channel-growth/references/PACKAGING_CHECKLIST.md` (9)

| Row | The line's first words | The problem | After the fix |
|---|---|---|---|
| PY | Run `python3 tools/qa_package.py docs/<video>/youtube.md` | stale command | Run `python tools/qa_package.py docs/<video>/youtube.md` |
| W4 | one bright close subject, eyes open on the viewer, the whole hook as `<HookHe… | contradiction | one bright close subject, eyes open (eye contact optional), the question as `<HookHeadline>` from frame 0 (5 words or fewer is the aim, 7 the limit, not line 1 again), peak emotion already… |
| W17 | - ≤ 50 characters (Shorts shelves cut longer titles); the topic word people t… | stale house fact | - Name the known thing early: the topic word people type within the first ~4 words. 3 to 10 words is what strong channels do (observed, not proven). YouTube's limit is 100 characters and it… |
| W22 | ## 3. Captions file (one minute, real reach) `python3 tools/make_srt.py | stale platform fact | ## 3. Captions file (one minute, for viewers and for dubbing) `python tools/make_srt.py |
| W22 | Upload file → With timing. Search reads it; auto-dubbing starts from correct… | stale platform fact | Upload file → With timing. Auto-dubbing starts from correct text; deaf viewers can use it. No YouTube statement says search reads it [changed 2026-12-24: was "Search reads it"; audit W22]. |
| W22 | For a Short, pick the cover in the app from the best frame, or upload the Thu… | stale platform fact | For a Short, upload our own ThumbKit image: custom Shorts thumbnails are open to every creator since 23 Nov 2026 (9:16, 2160 × 3840). The swipe feed still shows frame 0. [changed 2026-12-24… |
| W22 | ONE sources line, 3 hashtags with #Shorts first (#Shorts #Bible #<topic>). | stale platform fact | ONE sources line, 3 hashtags about the story. Three show by the title; no YouTube page asks for #Shorts (harmless) [changed 2026-12-24: was "3 hashtags with #Shorts first"; audit W22]. |
| W16 | Post and pin it within a minute of publishing; reply to the first comments in… | stale platform fact | Post and pin it when you publish. Answer comments because it builds regular viewers; no source exists for a first-hour effect [changed 2026-12-24: was "reply to the first comments in the fi… |
| W22 | - "Altered or synthetic content: Yes" whenever the Marcus AI voice or an AI s… | stale platform fact | - "AI use: Yes" whenever the Marcus AI voice or an AI score is used [changed 2026-12-24: the box was called "Altered or synthetic content"; audit W22]. Keep the old name in the pack as well… |

### `.claude/skills/variation-engine/references/YOUTUBE_RULES.md` (9)

| Row | The line's first words | The problem | After the fix |
|---|---|---|---|
| W22 | - Mid-2026 restructuring into named categories ("generic or repetitive", "uns… | stale platform fact | - The policy page now has three named groups: "Generic or Repetitive Content", "Unsatisfying or Off-putting Content" and "AI Personas Related to Sensitive Topics" (health, legal, financial,… |
| W22 | template changes made only to look different are discouraged [press reports o… | stale platform fact | template changes made only to look different are discouraged [press reports of YouTube's announcement: 9to5Google, Search Engine Journal, Digital Music News]. Looked at again 2026-12-24: st… |
| W22 | ## 4. AI disclosure ("altered or synthetic content") | stale platform fact | ## 4. AI disclosure (the box is now called "AI use") [changed 2026-12-24: was "altered or synthetic content"; audit W22] |
| W22 | for animated content any disclosure shows only in the expanded description [o… | stale platform fact | for unrealistic, animated pictures the disclosure shows in the expanded description [official help page; YouTube blog, May 2026]. - "AI generated music" is on YouTube's list of what must be… |
| W22 | tick "altered or synthetic" on every video that uses the ElevenLabs score (AI… | stale platform fact | tick "AI use: Yes" on every video that uses the ElevenLabs score (AI music) and the ElevenLabs narrator (a stock AI narrator voice is not named either way by YouTube). YouTube: "Disclosing… |
| W22 | one line of sources + 3 hashtags (#Shorts first); no keyword lists. | stale platform fact | one line of sources + 3 hashtags; no keyword lists. No YouTube page asks for #Shorts (harmless) [changed 2026-12-24: was "3 hashtags (#Shorts first)"; audit W22]. |
| W22 | 6. ☐ "Altered or synthetic content": YES when the score or the ElevenLabs nar… | stale platform fact | 6. ☐ "AI use": YES when the score or the ElevenLabs narrator is used [changed 2026-12-24: the box was called "Altered or synthetic content"; audit W22]. Keep the old name in the upload pack… |
| W22 | the Short → Related video; not available through the API). | stale platform fact | the Short → Related video). Set in Studio on the web; needs advanced features [changed 2026-12-24: was "not available through the API", which nobody re-checked; audit W22]. |
| W22 | - [Disclosing use of altered or synthetic content](https | stale platform fact | - [Disclosing use of GenAI content (the page's title now)](https |

### `.claude/skills/channel-growth/references/PLAN_90_DAYS.md` (8)

| Row | The line's first words | The problem | After the fix |
|---|---|---|---|
| W22 | Targets (honest, not promises): "chose to view" ≥ 65 % on most Shorts (best s… | stale platform fact | What to expect (not promises): "stayed to watch" between 57 and 70 % is our ordinary band (best so far 70.3 %). Average % viewed counts only the viewers who stayed, so read the two together… |
| W16 | Rhythm: **3 Shorts a week** (Mon / Wed / Fri, same hour — pick it from Studio… | stale platform fact | Rhythm: post when the video is ready. YouTube's own Help (page 16533387, read 2026-12-24): publish time is not known to affect a video's long-term performance, quality before frequency, a b… |
| W22 | tick "Altered or synthetic content" on every past upload that lacks it | stale platform fact | tick "AI use" (once called "Altered or synthetic content") on every past upload that lacks it |
| W16 | - Keep 3 Shorts/week; two of them tease the long video's topic | stale platform fact | - Keep making Shorts, each posted when it is ready [changed 2026-12-24: was "3 Shorts/week"; audit W16]; two of them tease the long video's topic |
| W19 | which series has the best subs/1K views? Give it 2 of every 6 slots for the n… | our numbers cannot support | which series has the best subs/1K views? Compare only series with three or more measured videos, then give the best one 2 of every 6 slots for the next month [changed 2026-12-24: had no min… |
| W19 | the numbers by series, the best opener families, the posting hour, subs gaine… | our numbers cannot support | the numbers by series, opener families only where three or more measured videos used one, subs gained; write the next 90-day plan from them [changed 2026-12-24: was "the best opener familie… |
| W16 | / Mon / Wed / Fri / upload with the pack; online for the first hour of commen… | stale platform fact | / When a video is ready / upload with the pack; answer comments when you can [changed 2026-12-24: was "Mon / Wed / Fri", "first hour of comments"; audit W16] / |
| W16 | / next week's 3 scripts through retention-script + scholar-script / | stale platform fact | / the next scripts through retention-script + scholar-script [changed 2026-12-24: was "next week's 3 scripts"; audit W16] / |

### `.claude/skills/channel-growth/references/GROWTH_RESEARCH.md` (7)

| Row | The line's first words | The problem | After the fix |
|---|---|---|---|
| W22 | 1. **The swipe decision first.** Studio shows "chose to view" (viewed vs swip… | stale platform fact | 1. **The swipe decision first.** The Help name is "Stayed to watch": the percentage of times viewers stayed past the initial seconds of a Short (how many seconds is not published). Read the… |
| W22 | 6. **Loops and replays** push average % viewed above 100 %; one documented an… | stale platform fact | 6. **Loops and replays.** A replay raises the view count and watch time, not engaged views or Partner Program progress, and YouTube has not said loops lift reach. Keep the loop (LoopWhip +… |
| W16 | - Buffer (100K+ users, Jan 2025): CONSISTENT posting raised engagement per po… | stale platform fact | - Buffer (100K+ users, Jan 2025): CONSISTENT posting went with more engagement per post across networks [S-ish, a correlation]. - YouTube's own Help (page 16533387, read 2026-12-24) beats b… |
| W17 | the title must name the thing people type; keep it ~40–50 characters, topic e… | stale house fact | the title must name the thing people type, early, clear over clever [P: vidIQ Shorts titles; Search Engine Journal]. YouTube's limit is 100 characters and it publishes no visible length; 3… |
| W22 | the custom/cover thumbnail shows on the channel page, search, subscriptions a… | stale platform fact | the custom/cover thumbnail shows on the home page and the channel page tabs (reported) and in Shorts series [O]; for search and subscriptions there is no YouTube source. Every creator can u… |
| W22 | - Whether a series name on frame 0 raises or lowers "chose to view" for us | stale platform fact | - Whether a series name on frame 0 raises or lowers "stayed to watch" for us |
| W16 | - Best posting hour → Studio "when your viewers are on YouTube" after 10+ upl… | stale platform fact | - (Not a question any more: the posting hour. YouTube says publish time is not known to affect long-term performance. [changed 2026-12-24: was "Best posting hour" from Studio; audit W16]) |

### `.claude/skills/variation-engine/references/DIMENSIONS.md` (7)

| Row | The line's first words | The problem | After the fix |
|---|---|---|---|
| W18 | ## 2. `opener` — swipe-stopper's 14 families | stale count | ## 2. `opener`: swipe-stopper's 16 families [changed 2026-12-24: was "14 families"; audit W18] |
| W19 | `pick_opener.py` ranks them by measured "Stayed %". | our numbers cannot support | `pick_opener.py` rotates them. A family's "Stayed %" counts only when three or more measured videos used it; until then rotation is for variety [changed 2026-12-24: was "ranks them by measu… |
| W2 | ## 4. `structure` — the shape of the whole video (answer position in brackets) | our numbers contradict | ## 4. `structure`: the shape of the whole video (the position of its TURN in the third column) |
| W2 | / id / Shape / Answer at / Best for / Must deliver / | our numbers contradict | / id / Shape / Turn at / Best for / Must deliver / |
| W2 | / 68–80 % / questions, myths / each wrong answer fails for a reason you SHOW / | our numbers contradict | / 68–80 % / questions, myths / each wrong answer fails for a reason you SHOW / The answer itself is the LAST line in every structure. [changed 2026-12-24: was an "Answer at" position of 55… |
| W15 | ## 5. `rehook` + `rehook_slot` — the reframe in the middle (35–60 %) | no evidence | ## 5. `rehook` + `rehook_slot`: the reframe in the middle (35–60 %, optional) A re-hook at a fixed percent is optional; the clock is untested. What is supported: every beat is CAUSED by the… |
| W2 | / accelerate / 3 s shots tighten to 1.5 s toward the answer / the answer shot… | our numbers contradict | / accelerate / 3 s shots tighten to 1.5 s toward the turn / the turn shot is HELD 2 s after the acceleration [changed 2026-12-24: was "toward the answer"; audit W2] / |

### `.claude/skills/channel-growth/references/SOUND_UPGRADE.md` (6)

| Row | The line's first words | The problem | After the fix |
|---|---|---|---|
| PY | python3 tools/music_carve.py public/sfx_lib | stale command | python tools/music_carve.py public/sfx_lib |
| PY | python3 tools/prep_sfx_variants.py # | stale command | python tools/prep_sfx_variants.py # |
| PY | python3 tools/make_score_plan.py NAME --palette | stale command | python tools/make_score_plan.py NAME --palette |
| PY | python3 tools/make_score_plan.py NAME --compose | stale command | python tools/make_score_plan.py NAME --compose |
| PY | python3 tools/make_sting.py [--root D] → 3 candidate sets in public/sfx/signa… | stale command | python tools/make_sting.py [--root D] → 3 candidate sets in public/sfx/signature/ → listen → python tools/make_sting.py --install N |
| W2 | payoff = rising, UNRESOLVED, same key/texture as the opening (loop). | our numbers contradict | payoff = rising, UNRESOLVED, same key/texture as the opening (loop). - 2026-12-24 (audit W2): the answer to the opening question is the LAST line, so it is the `payoff` act. `answer=` is on… |

### `.claude/skills/swipe-stopper/references/SCORECARD.md` (5)

| Row | The line's first words | The problem | After the fix |
|---|---|---|---|
| PY | `python3 tools/hook_scorecard.py --script | stale command | `python tools/hook_scorecard.py --script |
| PY | `python3 tools/hook_scorecard.py --video | stale command | `python tools/hook_scorecard.py --video |
| W21 | (after) / rewrite the hook before anything is animated (the tool exits 1) / | our numbers contradict | **A score is not a forecast (2026-12-24, audit W21).** It is a checklist of practices. Scored once against a real number, it missed (Goliath: predicted 70 to 76 %, real 60 %). The plain gue… |
| W11 | (after) / M9 / 5 / key word heard by 2.0 s (half ≤ 3 s) / words / | contradiction | [2026-12-24, audit W11: row M6 is what the tool measures, not the rule for every video. The time of the first cut comes from the chosen hook length; a held hook may lose these points on pur… |
| W21 | (uploaded, no numbers yet = a prediction). The meaning rows (S, 55 pts) are w… | our numbers contradict | (uploaded, no numbers yet). The order fits on these three, but the rows were written from these same videos, so that proves nothing about the next one. [changed 2026-12-24: was "the meaning… |

### `.claude/skills/swipe-stopper/references/TESTING_PLAN.md` (4)

| Row | The line's first words | The problem | After the fix |
|---|---|---|---|
| W21 | (after) - Wait for **≥ 1,000 "Shown in feed"** and read at the same checkpoint | our numbers contradict | [2026-12-24: the prediction ledger now carries this: python tools/predict_log.py (baseline, margin, plan, effects). Our videos differ from each other by about 4 points anyway, so one change… |
| PY | 1. Run `python3 tools/diagnose_retention.py | stale command | 1. Run `python tools/diagnose_retention.py |
| PY | (`python3 tools/hook_scorecard.py` on each) | stale command | (`python tools/hook_scorecard.py` on each) |
| W21 | ## 6. Predictions on record (score → expected stayed %) | our numbers contradict | ## 6. Predictions on record A hook score does not predict "stayed to watch". The plain guess for any video is 57 to 70 %. New predictions go in `python tools/predict_log.py`. [changed 2026-… |

### `.claude/skills/variation-engine/references/ENGAGEMENT_SIGNALS.md` (4)

| Row | The line's first words | The problem | After the fix |
|---|---|---|---|
| W22 | What YouTube says it weighs (staff interviews, not published weights; SUSTAIN… | stale platform fact | What YouTube's own Help pages name as signals (read 2026-12-24; no weights are published): choosing to watch, how long and how much was watched, likes, shares, comments, survey responses, "… |
| W16 | Reply to the first 20 comments in the first hour; heart good answers; | stale platform fact | Answer comments because it builds regular viewers; no source exists for a first-hour effect [changed 2026-12-24: was "Reply to the first 20 comments in the first hour"; audit W16]; heart go… |
| W2 | it as a clean ledger/card for ≥ 1.5 s near the end of the second turn (not as… | our numbers contradict | it as a clean ledger/card for ≥ 1.5 s near the turn, before the last line, and never let it give the answer early [changed 2026-12-24: was "near the end of the second turn"; audit W2]. |
| W22 | - The loop (fixed contract) — the >100 % starts on canon and prayer show it w… | stale platform fact | - The loop (fixed contract), kept because it is good for the viewer. A replay raises the view count and watch time, not engaged views or Partner Program progress, and YouTube has not said l… |

### `.claude/skills/christian-storytelling-master/SKILL.md` (3)

| Row | The line's first words | The problem | After the fix |
|---|---|---|---|
| W11 | the first cut comes at 2.0 to 2.8 s and keeps the same subject; | contradiction | the first cut comes when the chosen hook length says (standard: 2.0 to 2.8 s) and keeps the person the video opened on (`python tools/qa_firstcut.py`) [changed 2026-12-24: was "at 2.0 to 2.… |
| TOP | (at the top, after the header) | added: what to do | ## WHAT TO DO (ten lines, added 2026-12-24) 1. One beat sheet per video: `docs/<video>/beats.md`. Start it with `python tools/qa_story.py --template <video>`. 2. Fill the spine first: the q… |
| LIMITS | (at the end of the file) | added: honest limits | ## HONEST LIMITS, ADDED 2026-12-24 (after the research pass: `docs/research/TOPTIER_2026-12/03_HOLD_VIEWER_RESEARCH.md`) - The causal chain (BUT, THEREFORE) is the best-supported pillar: ev… |

### `.claude/skills/scholar-script/SKILL.md` (3)

| Row | The line's first words | The problem | After the fix |
|---|---|---|---|
| PY | `python3 tools/qa_claims.py <script> docs/ | stale command | `python tools/qa_claims.py <script> docs/ |
| TOP | (at the top, after the header) | added: what to do | ## WHAT TO DO (ten lines, added 2026-12-24) 1. Truth ranks above reverence, reverence above clarity, clarity above engagement. A better hook never fixes a script that is not true. 2. Write… |
| LIMITS | (at the end of the file) | added: honest limits | ## HONEST LIMITS (added 2026-12-24, after the research pass: `docs/research/TOPTIER_2026-12/03_HOLD_VIEWER_RESEARCH.md`) - Nobody has tested whether Scripture on screen, named sources or a… |

### `.claude/skills/swipe-stopper/references/FIRST_2_DEVICES.md` (3)

| Row | The line's first words | The problem | After the fix |
|---|---|---|---|
| W4 | (7 words or fewer, ends with a question mark, about something the viewer alre… | contradiction | (5 words or fewer is the aim, 7 the limit; NOT line 1 again; never a bare yes/no question; ends with a question mark, about something the viewer already knows). [changed 2026-12-24: was "7… |
| W19 | marks the blocked ones and ranks the rest by how well their past uses held. | our numbers cannot support | marks the blocked ones and ranks the rest by past results. Trust that order only for a device that three or more measured videos used; until then rotate for variety. [changed 2026-12-24: wa… |
| W11 | 8. Does the first cut (2.0 to 2.8 s) KEEP the subject | contradiction | 8. Does the first cut (at the time the hook length says) [changed 2026-12-24: was "2.0 to 2.8 s"; audit W11] KEEP the subject |

### `.claude/skills/channel-growth/references/SERIES_FORMATS.md` (2)

| Row | The line's first words | The problem | After the fix |
|---|---|---|---|
| W19 | Both measured winners already fit a series: Joseph → Hidden in the Bible (70.… | our numbers cannot support | Two measured videos already fit a series: Joseph → Hidden in the Bible (70.3 % stayed), Forgive → Hard Questions (50 and 59.1 %). One video per series proves nothing about a series [changed… |
| W2 | - **Structure tendency:** refrain-pattern, clue-trail. Answer at 60–75 %, sec… | our numbers contradict | - **Structure tendency:** refrain-pattern, clue-trail. Turn at about 60 to 75 %; the answer is the LAST line [changed 2026-12-24: was "Answer at 60–75 %, second turn"; audit W2]. |

### `.claude/skills/swipe-stopper/references/AUDIENCE_FIT.md` (2)

| Row | The line's first words | The problem | After the fix |
|---|---|---|---|
| W22 | specific hashtags (#Shorts #Bible #Jesus). | stale platform fact | specific hashtags (3 at most: #Bible #Jesus; #Shorts is harmless but no YouTube page asks for it) [changed 2026-12-24: was "#Shorts #Bible #Jesus"; audit W22]. |
| PY | Then run `python3 tools/diagnose_retention.py | stale command | Then run `python tools/diagnose_retention.py |

### `.claude/skills/apostolic-shorts/references/ENGAGEMENT_PLAYBOOK.md` (1)

| Row | The line's first words | The problem | After the fix |
|---|---|---|---|
| SHORT | (the whole file) | old process file shortened | # ENGAGEMENT PLAYBOOK — Apostolic Faith Animated (owner request, 2026-12-03) Shortened on 2026-12-24. This was the channel's first process file (2026-12-03). The process now lives in the `/… |

### `.claude/skills/scholar-script/references/CLAIM_LEDGER.md` (1)

| Row | The line's first words | The problem | After the fix |
|---|---|---|---|
| PY | `python3 tools/qa_claims.py <script> <ledger> | stale command | `python tools/qa_claims.py <script> <ledger> |

### `.claude/skills/scholar-script/references/SIGNATURE_VOICE.md` (1)

| Row | The line's first words | The problem | After the fix |
|---|---|---|---|
| W17 | 6. Read aloud at 155 wpm: any line | stale house fact | 6. Read aloud at about 157 words a minute (our narrator, measured) [changed 2026-12-24: was "155 wpm"; audit W17]: any line |

### `.claude/skills/scholar-script/references/SPONSOR_READY.md` (1)

| Row | The line's first words | The problem | After the fix |
|---|---|---|---|
| W22 | / stayed %, average viewed %, comments, shares, saves | stale platform fact | / "stayed to watch" %, average viewed % (it counts ONLY viewers who stayed, so give both) [changed 2026-12-24: was "stayed %, average viewed %"; audit W22], comments, shares, saves |

---

## 6. Seen, and left alone on purpose

| File | The line | Why it was left |
|---|---|---|
| `swipe-stopper/references/OPENING_GATE.md` | The gate's thresholds (12 % and 15 % of the frame width) and "only VERY ENGAGING passes" | The owner's standard for craft. No evidence for or against the numbers; the file already says so. |
| `tools/hook_scorecard.py` | Gate G1 caps a plan at 80 with no gap by 2 s | The owner's standard. The research does not support a cap, so it is now logged as UNDER TEST (`question=on` or `off`). Removing it is the owner's call. |
| `swipe-stopper/SKILL.md` | The description line "Plan the first 3 seconds of EVERY Short" | It sits in the YAML header, where a change note could break the file. The new "what to do" block says 0 to 7 s. |
| `swipe-stopper/references/FIRST_2_SECONDS.md` | "Where they overlap, the stricter rule wins" | Harmless. The card says the card wins. |
| `swipe-stopper/references/FIRST_2_SECONDS.md` | Creators' claims about closed mouths on thumbnails | Folklore, and marked as creator sources. No rule rests on them. |
| `swipe-stopper/references/TESTING_PLAN.md` | Old predictions ("≥ 68 %", "≥ 70 %") and "re-weight after six videos" | Records of what was predicted then. One pointer to the ledger was added. |
| `apostolic-shorts/references/HOOKS.md` | The worked hooks (some over 11 words, some with a frame-0 sound effect) | Older examples. The new banner says so. |
| `retention-script/SKILL.md`, `scholar-script/references/SIGNATURE_VOICE.md` | "Max ~20 words a sentence", "sentences ≤ 16 words" | The beat sheet's 11 words (16 for Scripture) wins on Christian scripts and `qa_story.py` checks it. The file is shared with other channels. |
| `christian-storytelling-master/SKILL.md` | "A cut every 1 to 1.5 s" in the FAST row; "150 to 165 words a minute" | The first is only for conflict beats. 157 sits inside the second. |
| `channel-growth/references/SERIES_FORMATS.md` | "Eyes on the viewer" as a series signature; "an episode every 2 to 3 weeks" | A look and a planning pace, not rules about reach. |
| `apostolic-shorts/references/ENGAGEMENT_TOOLBOX.md` | The example hook "Was Christ created?" (a bare yes/no question) | An example in a menu. A warning was added to the rule line above it. |
| `variation-engine/references/DIMENSIONS.md` | Percentages kept under the new heading "Turn at" (some run past 75 %) | They are planning defaults for where the turn sits. The answer is the last line in every structure. |
| `tools/qa_question.py` | The idea-time check still warns only when a draft last line passes 30 words | 47 of the 50 listed ideas have a draft last line over 10 words. The 10-word rule is enforced on the real script by `qa_story.py`. |
| All captions | Word-by-word captions | One small study says single words pull the eyes off the picture more than phrases. Captions are a locked brand element owned by another task. Listed as one test for later in `03_LEVERS.md`. |

---

## 7. Faults in files task 3 does not own

These were found while reading. The exact text to change is in `03_HANDOVER.md`, section "For the coordinator" (e).

- `CLAUDE.md`: commands that say `python3`; "floor 70 %, strong 75 to 80 %"; "14 ROTATING opener families"; the T35 line on the 2027 Partner Program terms.
- `.claude/skills/apostolic-shorts/SKILL.md`: three pointers to sections of `ENGAGEMENT_PLAYBOOK.md`. (Second pass: that file was kept whole, so the pointers still land. They should name the card first and the playbook second.)
- `tools/qa_package.py` (thumbnail task): A1 fails a pack without the words "Altered or synthetic"; D1 wants `#Shorts` first; T2 warns over 50 characters.
- `tools/make_score_plan.py`: its default acts put `answer` at 62 % and a turn after it.
- `docs/CHANNEL_DIRECTION.md` section 8 (the owner's direction, never edited by a task): "Line 1 ≤ 15 words", a "second twist" after an answer at 60 to 75 %, "viewed vs swiped away", a 70 % target.
- `docs/research/FIRST_2_SECONDS_RESEARCH.md`, `docs/research/RETENTION_MAX_RESEARCH.md` and its area files: sixteen lines the new evidence contradicts or weakens. They are listed in `03_sources/A_first_two_seconds.md`.
- `docs/research/ULTRA_2026-12/35_CHANNEL_PLAN.md`: the same Partner Program wording as `CLAUDE.md`.
