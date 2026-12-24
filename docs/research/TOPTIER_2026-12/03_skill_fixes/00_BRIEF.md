# Brief for the three fix-list writers (task 3, 2026-12-24)

You PREPARE a list of exact text replacements for some Markdown skill files of a Christian YouTube Shorts channel. You do
NOT edit those files: this session may not change anything under `.claude/`. Another session did the research and decided
which rules WIN (the table below). Your job is exact and mechanical: find every line in YOUR files that states a LOSING
rule, and write the replacement into ONE fix file. The owner applies the list later with one command.

## Hard limits

- NEVER edit, create, move or delete any file except your ONE output file (its path is in your task message). Do not use
  Edit or Write on anything under `.claude/`, and do not change `HOOK_MASTER_SKILL.md`. Reading is fine.
- No git commands that change anything. No renders, no npm or npx, no web access. Use `python`, never `python3`.
- Do not run `python tools/apply_skill_fixes.py --apply`. Only `--check`.
- Work fast: you have about 35 minutes. A shorter list that PASSES the check beats a long one that does not. Write your
  file after the first 15 minutes of reading at the latest, check it, then add to it.

## Your output: one fix file

Plain text, this exact format (read the top of `tools/apply_skill_fixes.py` for the full rules):

```
### replace | <file, path from the repo root> | <row id from the table, e.g. W1>
<<<<<<< OLD
the exact old text, copied from the file: part of a line, a line, or several lines. It must occur exactly ONCE in the file.
======= NEW
the text that takes its place
>>>>>>> END
```

- Copy OLD text exactly (same spaces, same punctuation, same dashes). Do not include the line numbers the Read tool shows.
  Pick 25 characters or more with the words around the losing number, so it is unique in the file.
- Keep each change small: replace the losing sentence or table cell, not the paragraph around it.
- When a file is done, run `python tools/apply_skill_fixes.py --check <your file>`. Fix every FAIL line (the old text
  occurs 0 times = you did not copy it exactly; 2 or more times = include more of the words around it). Finish only when it
  prints PASS.
- Also allowed: `### insert_after | file | row` with `<<<<<<< ANCHOR` / `======= TEXT` / `>>>>>>> END` (text goes on the
  lines after the line that holds the anchor), and `### write | file | row` with `<<<<<<< TEXT` / `>>>>>>> END` (a whole
  new file; only where your task message says so).

## How to word the NEW text (never change a rule silently)

1. State the WINNING rule in plain short words, then a note in square brackets:
   `[changed 2026-12-24: was "<the old words, 12 at most>"; audit <row id>]`.
2. A whole paragraph or section of losing lines: replace it with one to three lines that state the winning rule, plus the
   same note naming what the section said.
3. A statement of fact with no source (row W13): soften it to what the evidence supports, or remove the number, with
   `[changed 2026-12-24: no primary source; audit W13]`.
4. `python3 ` in a command becomes `python ` (row PY, no note needed).
5. Text that is the OWNER'S OWN WORDS (inside quotation marks and attributed to the owner, or in a section that says it is
   the owner's words unchanged) is never rewritten: use `insert_after` to put a pointer line after it.
6. Lines that are clearly about another channel (Jobs, Stickman, the 3D channel) are left alone.
7. No em dashes or en dashes in text you write: use a colon, a comma or "to". Short sentences.
8. Do not change positions or sizes of text on screen (percent of height, pixels): another task owns those numbers.
9. When unsure whether a line loses, do NOT change it: list it at the end of your final message under "LOOK AT THESE".

## The winners table

| Row | The losing wording you will meet | What wins |
|---|---|---|
| W1 | Line 1 "≤ 15 words", "12–15 words", "8–12 words is the sweet spot; 15 is the ceiling" | Line 1: 8 words or fewer is the aim, 11 is the limit |
| W2 | THE ANSWER (or the payoff, the reveal of the answer) placed at 55 to 90 % of the video with more content after it ("answer at 60–75 %", "answer it at 70–90 %", "(55–85 %)", a column "Answer at"); "a second turn / second twist after the answer"; "why it matters to YOU" after the answer | The TURN (the step that changes the story) sits at about 60 to 75 %: a planning default, not a measured law. The ANSWER to the opening question is the LAST line. Small answers to small questions are paid on the way. A column named "Answer at" becomes "Turn at" |
| W3 | Last line "25 words or fewer", "≤ 12 words", "one line of meaning", a closing moral | The last line: 10 words or fewer, said as what IS, never what you SHOULD |
| W4 | The frame-0 words as "2-to-4-word", "2–5 words", "3–7 bold words", or "the WHOLE hook on screen" meaning line 1 shown as text | On screen from frame 0: the question, 5 words or fewer is the aim and 7 the limit (people read about 4 words a second), in words that are NOT line 1 again |
| W5 | Christian channel, under the hook sentence: "sound hit on frame 0", "frame-0 hit", "sub-bass thud", "whoosh on the first cut", "a pop", "riser" | The narrator's first word is the frame-0 sound. Under the hook sentence there is nothing else, except at most one soft real recording of something SEEN. No thud, riser, bell or whoosh. Ambience, music and effects start after the hook sentence |
| W6 | Frame-0 brightness "≥ 75/255", range "≥ 150" as rules | Floors only: mean brightness 55 or more, range 120 or more. Brighter than the floor did not hold more viewers on our videos |
| W7 | "eye contact by frame 3–6" as a rule; eye contact called one of the strongest attention grabbers | Eye contact is optional. Direct-gaze capture was found with photographs, not with drawn faces. A drawn character's gaze works as a POINTER to what matters |
| W8 | "the camera pushes IN from frame 0" as a rule or a hook; "push in, never pull back" | A push-in is camera craft, not an event and not a hook. The idea that things coming toward the viewer grab more attention was taken back by its authors |
| W9 | First word heard by any other number than this one | The first word is heard by 0.2 s (the aim), 0.3 s at most |
| W10 | "the key word heard by ~1.0–1.2 s" | A gap word (never, only, missed, wrong) is heard by 2.0 s, or the question is on screen from frame 0. Earlier was not better on our videos |
| W11 | "cut by ~1.5 s", "≤ 1.5 s", "a cut every 0.8–1.5 s"; "cut at 2.0–2.8 s" given as the rule for EVERY video | The first cut comes when the chosen hook length says (snap, standard 2.0 to 2.8 s, held, double: variation engine). What matters is WHO is on screen after it: the first cut keeps the person the video opened on (`python tools/qa_firstcut.py`) |
| W12 | "never sits still for more than 1.0 second", "something changes at least every 1.0 s" | Something changes every 1.5 to 3 s, no shot unchanged past 4 s, one hold-then-snap per video. House style: no study tests a pacing rule on vertical short video |
| W13 | Facts with no primary source: "69 % watch with the sound off", "85 % watched without sound", "most people watch the first second on mute", "viewers decide in 0.3–1 s", "1 in 3 decide in the first second", "1.7 seconds", "3 seconds to hook", "8-second attention span", "locks on in ~150 ms", "the brain re-checks at one second", "resets attention for 3 seconds", "Zeigarnik", "statistically proven", "scientifically proven", "target 80 %+", "70 % is the floor", "a start near 150 % is good", "captions make 80 % more people finish", "captions add 12 % watch time", "left to right = toward God or progress", "threat faces pop out", any creator anecdote given as a number | Soften or remove. What is true: YouTube does not say how many seconds "stayed to watch" covers. Some viewers watch muted, so the opening must read without sound (no reliable percent exists). The Zeigarnik memory effect did not hold up (2025 meta-analysis). No outside benchmark for "stayed to watch" exists (the 70 % figure is one consultant's 2023 sample); our ordinary band is 57 to 70 %. Captions clearly help second-language and noisy viewing; no test shows they raise watch time |
| W14 | "the hook is ≤ 3 s" as the whole hook | The opening is judged over 0 to 7 s (views split into fast skips and finishers; judge the first 5 to 9 seconds, not one second) |
| W15 | "re-hook every 10–15 s", "micro-loops every 8–12 s", "a turn every 8–12 s", "re-hook at 35–60 %" given as proven | Working numbers of the story sheet: a BUT or THEREFORE at most every 8 s (12 fails), a small answer at most every 15 s (20 fails). The clocks are untested. What is supported: every beat is CAUSED by the one before, and a small answer comes before the wait gets long. A re-hook at a fixed percent is optional |
| W16 | "3 Shorts a week, the same days and hour", "Mon / Wed / Fri", "best posting hour", "answer comments in the first hour", "reply to the first 20 comments in the first hour" | YouTube's own Help (page 16533387, read 2026-12-24): publish time is not known to affect a video's long-term performance; quality before frequency; a break is not penalised. Post when the video is ready. Answer comments because it builds regular viewers; no source exists for a first-hour effect |
| W17 | "133–150 words per minute", "seconds × 2.5"; "12–20 shots in 60 s"; the narrator monk on screen as a default; "gold three-bar cross" on thumbnails; "3–5 hashtags"; "no music by default"; "samples first"; titles "≤ 50 characters (Shorts shelves cut longer titles)" | 157 words a minute measured on our narrator (seconds x 2.6), a taste and not a limit, never time-stretch · 9 to 13 beats in 45 s · the narrator is not on screen by default · no cross mark on thumbnails · 3 hashtags · every video has its own small score · samples are waived · YouTube's title limit is 100 characters and it publishes no visible length: name the known thing early, 3 to 10 words is what strong channels do (observed, not proven) |
| W18 | "14 families", "14 ROTATING opener families" | 16 families (count them in `tools/pick_opener.py`; if the tool has another number, use the tool's and say so) |
| W19 | "prefers families that measured ≥ 70 % stayed", a "BEST" or "proven" family or structure from one or two videos | An option is ranked by results only when three or more measured videos used it. Until then rotation is for variety (and YouTube's repetitive-content policy), not a retention lever |
| W20 | "end on a short honest question" to the viewer, "a held final image 1–1.5 s", a closing moral, a fade out | The hidden ending: the payoff is the last line; cut 0.3 to 0.6 s after it with the camera still moving; no wrap-up; no question to the viewer in the voice (the one honest question goes in the pinned comment); loop into frame 0 |
| W21 | Any line that says a hook score of X means or predicts Y % stayed | The hook score is a checklist of practices, not a forecast. Scored once against a real number, it missed (Goliath: predicted 70 to 76 %, real 60 %). The plain guess for any video is 57 to 70 %. Log every prediction: `python tools/predict_log.py` |
| W22 | Platform lines: "chose to view" / "viewed vs swiped away" as the Studio name; "average percentage viewed" with no note; "#Shorts first"; "custom Shorts thumbnails where offered"; inauthentic-content groups "reported by third-party sites only"; "Altered or synthetic content" as the box's name; loops or rewatches as a reach lever; asking for a subscribe | The Help name is "Stayed to watch" (the percentage of times viewers stayed past the initial seconds; the seconds are not published) · average viewed counts ONLY viewers who stayed, so read it with "stayed to watch" · 3 hashtags; no YouTube page asks for #Shorts (harmless) · custom Shorts thumbnails: every creator since 23 Nov 2026; the swipe feed still shows frame 0 · the three inauthentic-content groups are now on YouTube's own policy page · the box is now called "AI use" · a replay raises the view count and watch time, not engaged views or Partner Program progress, and YouTube has not said loops lift reach · the subscribe signal is weak: never spend seconds of a Short asking for it. Source for all: `docs/research/TOPTIER_2026-12/03_sources/C_platform_2026.md` |
| W23 | "open with a question" or "a curiosity gap" given as proven or as always winning | A question on screen is our house style UNDER TEST, not a finding: question headlines test mixed to negative in field data, and our two measured question openings (both yes/no) held 64 % and 59 %. A CLAIM that opens a gap is as good as a question. Never a bare yes/no question |
| W24 | "but/therefore is proven to hold viewers" and the like | Well supported for memory and understanding (events tied by cause are recalled better). Never tested on staying |
| PY | `python3 ` in a command | `python ` |

Where an older line is ALREADY marked as superseded or already states the winning rule, leave it.

## Your final message (25 lines at most)

The path of your fix file; how many changes per file; the `--check` result line; then "LOOK AT THESE": lines that
contradict the table but that you did not change, with file and first words.
