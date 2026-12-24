# 01 HAND-OVER: PHONE TRUTH (task 1 of 5)

**FINAL TABLE 2026-12-24 09:13 PST.** Version 4. It replaces version 3 (commit `41652c8`) and answers the independent
check `merge/01_verify.md`. The table is `tools/phone/geometry.py` (`TABLE_FINAL`); the same words stand in
`tools/phone/cover_zones.json` (`table_final`). Research: `01_PHONE_TRUTH_RESEARCH.md`.

**The numbers a NEW video is built to.** One function gives them (`build_to()`), and
`python tools/phone_view.py --card` prints them and says whether the phone card still agrees.

| | Build to | The same in code (patch 3, `PHONE_SAFE`) |
|---|---|---|
| each side | words between x 90 and x 990 | `left: 90`, `rightAbove: 990` |
| top | nothing to read above y 170 | `clock: 170` |
| the app's top row | every word at the top starts at y 260 or lower, on either side | `top: 260` |
| the buttons | left of x 870 from y 640 down | `right: 870`, `buttonsFrom: 640` |
| bottom | nothing important below y 1490 | `bottom: 1490` |
| caption band | y 1190 to 1382; a caption line 760 px wide at most | `captionWidth: 760` |

Against what was installed this morning two numbers change: the bottom line (y 1492 becomes y 1490) and the top row
("a full-width line from y 255; nothing right of x 793 above y 253" becomes "every word from y 260, on either side").

## FOR THE OWNER

(25 lines. Two short paragraphs for him follow: the one screenshot, and what his three newest videos lose.)

1. I found out, with sources, how your video really sits on an iPhone in the YouTube app. I built a check that
   measures it on every draft. No finished video was changed or rendered again.
2. **Tall phones cut the sides off.** About 50 pixels fall off each side on iPhones. Two people measured it in the
   app this October. Our rule let words come within 44 pixels of the edge. New videos keep words 90 pixels in.
3. **The app draws icons across the top:** search and a menu at the right, and a back arrow at the left when your
   Short is opened from a page. No rule of ours covered them. New videos start their top words a little lower.
4. **The buttons at the right reach further in than our rule said.** There are six now. New captions are a little
   narrower, so their last word stays clear.
5. **Right all along:** the bottom 22 % and the caption band. Letter sizes too, except the two smallest kinds.
6. **Your three newest videos** each end their opening question under the search icon, and have a few more words
   under an icon or a button. It is one letter or part of one each time. They are not rebuilt. The list is below.
7. **One of our older checks never ran.** It printed "skip" and was counted as a pass. It runs now.
8. **Your files carry the wrong colour labels**, so YouTube has to guess. One command writes a copy with the right
   ones and no visible change. Upload that copy. It is about twice the size of the file you have now.
9. **Film grain does not reach the phone.** After a stream like YouTube's the picture is the same with and without
   it. I recommend leaving it out of new videos.
10. **A second pair of eyes checked my work and found three faults in it.** I had drawn the block with your channel
    name too low. My check failed videos for an old iPhone that nobody has measured. I had said a corner label is
    safer at the left, where the back arrow sits. All three are fixed.
11. **Not proven:** the measurements are from other people's 6.3 inch iPhones, not yours. Other sizes are worked
    out. Nothing here is shown to raise views. It makes sure that what you drew can be seen and read.

**Decided for you (you need answer nothing):** old videos stay as they are. New videos follow the one-page phone card.
- In YouTube Studio on a computer: Settings, Channel, Advanced settings: untick the two "enhance" options, Save.
- One picture to look at: `out/phone/owner/opening_question_on_iphone.png` (your three opening questions in an iPhone).

### The one screenshot (optional, about five minutes)

You can skip this. One screenshot from your own iPhone makes every number exact for your phone.
1. Ask Claude for the ruler video. Claude runs `python tools/phone_view.py --ruler`. The file is `out/phone/ruler.mp4`:
   ten seconds of a numbered grid.
2. Upload it as a Short and set it to PRIVATE.
3. On the iPhone open the YouTube app. Tap You, then Your videos, then Shorts, then the ruler video.
4. While it plays, take ONE screenshot (press the side button and volume up together).
5. Get the picture to the PC at full size if you can (mail it to yourself as "actual size", or use iCloud Photos).
   Save it anywhere and tell Claude where it is, and which iPhone you have (for example "iPhone 15").
6. Claude runs `python tools/phone_view.py --calibrate <the picture> --device <your phone> --save`, then
   `python tools/phone_view.py --card`.

From that one picture the tools read four things: how much is cut at each side, where the top icons and the back
arrow sit, where the buttons start, and how tall the block with your channel name and title is. After that every
check uses your phone's numbers. You can delete the ruler video afterwards.
One thing it cannot show: you see your own Short with two rows that viewers do not get, so a viewer's block is a
little shorter than yours. If you want that too, take one screenshot of any other channel's Short. That is all.

### What the three newest videos lose, and on which iPhones

A row of the check means: half a letter or more is under an icon or a button, or off the glass, for a third of a
second or more. In every row below it is one letter or part of one. The rest of the word is there.

- **Nicholas v5** (10 rows). The opening question: the end of "WHY DOES SANTA" is under the search icon for the first
  2.5 seconds, on every iPhone size. Eight small words at the top are under the same icons: FOR THE SURPRISE?, SAINT
  NICHOLAS, THREE DAUGHTERS and NIGHT 1, 2, 3 on every size; SANTA CLAUS and SINTERKLAAS on the 5.4 and 6.1 inch
  iPhones. One caption word, TO of "KNOW WHO TO" at 23.6 s, is under the buttons for half a second on the 5.4, 6.1
  and 6.3 inch iPhones.
- **Furnace v4** (2 rows). The opening question: the end of "WHAT DID THE" is under the search icon for 1.5 seconds, on
  every size. The caption word BOW of "WOULD NOT BOW" at 12.7 s is under the buttons for 0.8 seconds, on every size.
- **Goliath hook 7** (7 rows). The opening question: the end of "HOW DID ONE STONE" is under the search icon for 2.4
  seconds, on every size. Two caption lines end under the buttons on every size ("AM I A DOG, THAT YOU" at 28.2 s
  for 2.4 seconds; "IS THE LORD'S" at 48.6 s for 1.5 seconds). Two labels end under the buttons on the smaller
  iPhones (A WEAPON OF WAR at 31.5 s on the 5.4 and 6.1 inch; EXCEPT HERE at 38.7 s on the 5.4, 6.1 and 6.3 inch).
  Two labels start off the left edge of the glass (GOLIATH'S GEAR for 4.2 seconds from 6.9 s, on the 6.1 inch
  iPhones and larger; 1 SAMUEL 17:40 at 25.2 s, on the 6.9 inch only).

"Size" is the screen size. Two kinds of iPhone share 6.1 inch and two share 6.7 inch; a size is named when either
kind loses the half letter. The older check that reads the words off the picture (`tools/qa_ui_zone.py`) names the
same words: 8 rows in Nicholas (it takes NIGHT 1, 2 and 3 for one label), 2 in Furnace, 7 in Goliath. Where a word is
near the limit the two checks can name different sizes, because one has the kit's own boxes and the other reads the
picture and is a few pixels off: for BOW the first says every size (only just, on the two largest), the second says
the 5.4 to 6.5 inch. Goliath has no kit boxes at all, so its sizes are the less exact ones.

## WHAT CHANGED SINCE VERSION 3 (the answer to the independent check)

The check's six points, in its order. For each: what I did, and what my own test of its claim showed.

1. **"The table moved and the texts have not followed. Make ONE final table."** Done. The table was made final at
   09:13 PST and every text was written again from it: the staged skill, its card, `GEOMETRY.md`, `EYE.md`,
   `PIPELINE.md`, the diagram, the research report, patches 1, 3 and 4 and this file. So that this cannot drift
   again, the build-to numbers now come from one function, and `python tools/phone_view.py --card` prints them and
   compares them with the card (staged card: IN STEP; installed card: OUT OF STEP until it is copied). Both
   self-tests were run again, the whole proof was run again, and the mocks, a sheet, the diagram and the owner's
   picture were drawn again and looked at.
2. **"The title block is drawn 75 to 95 px lower than both published readings."** True: the table had y 1629 on a
   6.3 inch iPhone, the readings y 1534 and y 1554. I read both pages again. Reading 1 is a Short seen by its OWNER,
   in its own words ("The owner's own view adds rows that viewers do not see"). Reading 2 is a viewer's screen with a
   related-video pill; it keeps words above y 1554 and DRAWS its stack from y 1642. Nobody has published a plain
   viewer's block. **The table now takes the tallest measured block (159 points, y 1534 on a 6.3 inch).** A mock or a
   check is then never kinder than the app, and it is the view the owner sees when he checks his own Short. The mock
   draws that block with the owner's two rows and says under each phone "bottom block: the tallest one measured".
   The card says that only the owner's screenshot settles it. Cost: on a 5.4 inch iPhone the block starts at y 1501,
   three pixels from the old bottom 22 % line, so nothing is given up that the old rule kept.
3. **Numbers and words not trusted.**
   - *Buttons on an iPhone SE from y 828.* Agreed. **The 16:9 SE has left the level that fails a video.** A failed
     row now needs half a letter lost on at least ONE notch or Dynamic Island iPhone (5.4 to 6.9 inch), and the row
     names the sizes. What only an SE or a tall Android covers is a warning that says so ("a 16:9 iPhone SE, whose
     layout is worked out and not measured").
   - *Label 32 and note 26 rest on an assumed distance.* Agreed. The numbers stay; the assumed 30 to 36 cm stands
     beside them on the card, in the skill, in `EYE.md`, in patch 3's comment and in the tools' own printout.
   - *"20 to 22 minutes of arc is comfortable."* Wrong, and corrected: the standard's least is 16, and it says a
     character's height should be 22 to 30. 20 (label, verse) and 30 (caption) are OUR CHOICE, and the texts say so.
   - *"A corner label goes LEFT."* Removed. The rule is now "every word at the top starts at y 260 or lower, on
     either side". The claim "both October readings show a back arrow" was NOT confirmed: reading 1 names one,
     reading 2's drawing has a cast icon, search and the dots and no arrow. One reading is enough for a worst
     case, and the arrow is there whenever a Short is opened from a page, so the rule changed anyway. The mock
     draws the arrow in every view.
   - *Confidence words disagree.* One set now, in the table file's own header and in every text: the side cut and
     the two icons are strong (measured twice on a 6.3 inch iPhone); six buttons are strong on that size and
     worked out for the other notch and Dynamic Island sizes; the 16:9 SE and Android are weak (worst case only);
     a plain viewer's text block is not known.
   - *The stale-table warning names a skill section that does not exist.* It exists in the staged skill (section
     10, "When the app changes"); only the installed version 2 lacks it. The copy fixes it.
4. **"No older rule carries a pointer."** Done: `01_skill_fixes/P_pointers.fix.txt`, 24 dated pointers in 13 files, in
   the format `tools/apply_skill_fixes.py` reads, with `check_phone_fixes.py --check` passing (TO INSTALL, 2).
5. **The paragraph for the owner about the one screenshot:** above.
6. **One line for each finished video:** above.

Also new in this version:
- A failed row ends with what the OTHER iPhone sizes lose ("less than half a letter on the 6.3 inch, clear on the
  6.5, 6.7 and 6.9 inch"), so a reader can weigh it. My first wording said "clear" for sizes that lose a little.
- `--calibrate` reads a screenshot that a chat or mail app has shrunk (to a third of the size in the self-test),
  finds the back arrow, and reads the height of the text block and the button column.
- `tools/qa_ui_zone.py` has a `--self-test`. `tools/qa_text_size.py` names the iPhone sizes in its phone rows.

## FILES

New in version 4:
- `docs/research/TOPTIER_2026-12/01_skill_fixes/P_pointers.fix.txt` 24 pointers for older lines that teach the old zones.
- `docs/research/TOPTIER_2026-12/01_skill_fixes/check_phone_fixes.py` their check (`--check`, `--list`, `--self-test`,
  `--apply`), which also compares the staged and the installed phone skill with the table.
- `docs/research/TOPTIER_2026-12/01_skill_fixes/00_README.md` what waits there and how to install it.

Changed in version 4:
- `tools/phone/geometry.py` the final table: the text block at the tallest measured size, the iPhone family 5.4 to
  6.9 inch as the level that fails, the 16:9 SE and Android in the worst case only, `build_to()`, `TABLE_FINAL`.
- `tools/phone/checks.py` a word is lost when ONE single phone of the family loses half a letter; the row says which
  sizes lose it and what the others lose; worst-case warnings name their case.
- `tools/phone/mock.py` the owner's rows in the bottom block, the back arrow in every view, the note under each phone.
- `tools/phone/eye.py` the basis of the size floors in its comments (the standard's own words, our two choices, the
  assumed distance).
- `tools/phone/cover_zones.json` the six boxes of the final table, `table_final`, `build_to`.
- `tools/phone_view.py` `--card`, `--table --md`, `--calibrate` for shrunk screenshots and the back arrow; self-test
  **61** checks.
- `tools/qa_phone.py` self-test **60** checks (who loses a word, the worst-case warnings, the y 260 headline).
- `tools/qa_text_size.py` its phone rows end with the iPhone sizes; `--self-test`, 12 checks.
- `tools/qa_ui_zone.py` `--self-test`, 9 checks; its help text says which phones a failed row rests on.
- The staged skill, whole files: `01_skill_text/phone-screen/SKILL.md`, `PHONE_CARD.md`, `references/GEOMETRY.md`,
  `references/EYE.md`, `references/PIPELINE.md`, `references/geometry.svg`.
- `01_patches/1_hook_headline_reports.diff`, `3_words_standard_phone.diff`, `4_opening_gate_and_hook_lab_zones.diff`,
  `APPLY.md` (patches 2 and 5 are unchanged).
- `01_PHONE_TRUTH_RESEARCH.md`, `01_raw_A_app_fit.md` (one corrected line, old words kept), this file.

Unchanged: `tools/phone/media.py`, `ocr.py`, `ytsim.py`, `01_raw_B_picture_pipeline.md`, `01_raw_C_eye.md`. The
installed skill `.claude/skills/phone-screen/` is OUT OF DATE until the staged files are copied over it.

Commits (on `main`, nothing pushed): `cededa7`, `52f7f3b`, `8bc2dc7`, `882f488` (first pass); `c3744df` (second pass);
`41652c8` (version 3); `f3736a7` (version 4: the nine tool files) and `e8a3e60` (version 4: this file, the staged skill,
the pointer fix folder, the patches, the reports). A last small commit only wrote these two hashes into this line.

## FOR THE COORDINATOR (exact text, ready to paste)

### TO INSTALL (four things I could not do myself)

**1. Copy the corrected skill over the installed one.** The app's auto mode refused my write under
`.claude/skills/phone-screen/` once, and by your rule I did not try again in any form. So the installed skill still
holds the first numbers. The whole corrected files are staged:

```
cp -r docs/research/TOPTIER_2026-12/01_skill_text/phone-screen/. .claude/skills/phone-screen/
python tools/phone_view.py --card                                   # both cards: IN STEP
```

**2. Put the pointers on the older rules.** 24 lines in 13 files still teach "top 8 %, bottom 22 %, right 15 %".
Each keeps every word and gets a dated pointer in front (`REPLACED 2026-12-24 for ...` or `SEE ALSO 2026-12-24 ...`).
No pointer carries a number: the numbers live on the phone card only, so a new table changes one page.

```
python docs/research/TOPTIER_2026-12/01_skill_fixes/check_phone_fixes.py --check     # PASS: 24 to apply, 0 do not fit
python docs/research/TOPTIER_2026-12/01_skill_fixes/check_phone_fixes.py --apply P_pointers.fix.txt
python docs/research/TOPTIER_2026-12/01_skill_fixes/check_phone_fixes.py --check     # 0 to apply, 24 in place; INSTALLED SKILL: IN STEP
```

The files: viral-polish `SKILL.md` (3); shot-design `VERTICAL_COMPOSITION.md`, `CAMERA_DOCTRINE.md`,
`VISUAL_STORYTELLING.md`; creative-visuals `SKILL.md`, `references/CHECKLIST.md`; frame-critic
`OWNER_EYE_CHECKLIST.md` (2); swipe-stopper `FIRST_2_DEVICES.md`; apostolic-shorts `SKILL.md` (2), `references/HOOKS.md`,
`LESSONS.md` (8); scholar-script `FACT_ILLUSTRATION.md`; `HOOK_MASTER_SKILL.md`. One of the eight in `LESSONS.md`
corrects a line written this morning from my first numbers ("the button column starts higher": on the iPhones as
measured it starts LOWER than the old rule said and reaches further in; only the worst case starts higher).

**3. Lines that were installed from my earlier numbers.** Now, and what each should be:

- `docs/RULES_CURRENT.md`, row "The bottom". Now: `**stays: nothing below y 1492.**` Should be:
  ```
  **stays: nothing important below y 1490** (the block with the channel name and title, at the tallest size anybody has measured).
  ```
- `docs/RULES_CURRENT.md`, row "Caption band 62 to 72 %". Now: `**stays, but a centred line is 660 px wide at most**`.
  Should be:
  ```
  **stays; a caption line is 760 px wide at most** (it ends at x 870: the caption block is centred on x 490). New videos: `maxChars={8}` on `LampCaptions`; `maxChars={9} fitWidth={760}` once patch 2 is in. A line centred on x 540 below y 640 is 660 px at most
  ```
- `docs/RULES_CURRENT.md`, row "Smallest words". Add at its end:
  ```
  They assume the phone is 30 to 36 cm from the eye; nobody has measured that for Shorts
  ```
- `docs/RULES_CURRENT.md`, the older row "Safe zones" (the table of 2026-12-09). Put in front of its winning cell:
  ```
  REPLACED 2026-12-24 for the right side, the top and the sides (rows "Words near the sides" to "Caption band" below; skill phone-screen):
  ```
- `docs/proposals/CLAUDE_BLOCK_2026-12-24.md`, block (3), three places. Now: `the button column reaches further in and
  starts higher than our old rule`. Should be: `the button column reaches further in than our old rule; a back arrow
  can sit at the top left`. Now: `nothing below y 1492; a centred caption line 660 px wide at most;`. Should be:
  `nothing important below y 1490; a caption line 760 px wide at most;`. And its HONEST LIMITS line. Now: `The phone
  shapes are a model, never checked on the owner's own phone.` Should be:
  ```
  The phone shapes are set from two published measurements of the app on a 6.3 inch iPhone (October 2026), other sizes are worked out; never checked on the owner's own phone.
  ```
- `tools/checklist.py`, step E3P, its note (then `python tools/checklist.py --write-md`). Now: `the shapes are a model of
  the app;`. Should be:
  ```
  the shapes are set from two published measurements of the app on a 6.3 inch iPhone (October 2026), other sizes are worked out; a failed row names the iPhone sizes that lose the word;
  ```
  The comment above the `phone` row in `tools/qa_all.py` says "a model of the YouTube app" too.
- The block for `CLAUDE.md` and the corrections-log line that `merge/01_verify.md` proposes carry y 1492, 660 px,
  "starts higher" and "the title block can be about 95 px taller than drawn". Use block (a) below, and this line:
  ```
  * [2026-12-24] PHONE TRUTH (owner: "understand and know in and out how the videos will look on the iPhone on youtube shorts to know how to size it properly"): our safe-zone rule was a rule of thumb, and the check for it had been skipping silently because its text reader was not installed. Learned: (1) tall iPhones cut about 50 px off each side, so 44 px of margin is off the glass; (2) the app draws a search icon and a menu at the top right and a back arrow at the top left, and Nicholas, Furnace and Goliath each end the first line of their opening question under the search icon: every word at the top now starts at y 260; (3) the button column reaches further in than we thought (x 894, not 918) and a caption line is 760 px wide at most; (4) a check that cannot run says NOT RUN, never pass; (5) a failed row must rest on a phone somebody measured and say which sizes lose the word; (6) the app changes (a Save button came this autumn), so the shapes live in ONE table (`tools/phone/geometry.py`), the build-to numbers come from it (`python tools/phone_view.py --card`), and both are read again from a real screenshot. Finished videos are not rebuilt for this. Skill phone-screen; docs/research/TOPTIER_2026-12/01_HANDOVER.md.
  ```

Everything else you installed is right as it stands: x 90 to 990, clear above y 170, words at the top from y 260,
left of x 870 from y 640 down, label 32 and note 26, the `_upload.mp4`, steps D5, E3P and F2U, the `phone` row.

**4. The patch pack** `docs/research/TOPTIER_2026-12/01_patches/` (how to apply and what was tested: `APPLY.md` there).
All five pass `git apply --check` on today's tree; none touches a finished video's folder or changes a default.
**Patch 3 is the `PHONE_SAFE` you asked for:** it ADDS, beside the old `TEXT_SAFE`,
`PHONE_SAFE = {left: 90, rightAbove: 990, clock: 170, top: 260, right: 870, buttonsFrom: 640, bottom: 1490, captionWidth: 760}`,
`inPhoneSafe(box)`, `MIN_CAP_PHONE` and `PHONE_2026`, and 14 checks in `tools/qa_words.ts` that fail if these ever
differ from `build_to` in `tools/phone/cover_zones.json`. If you write it by hand, these are the numbers.

| Patch | File | What it does | Tested | Not tested |
|---|---|---|---|---|
| 1 | `src/engine/HookHeadline.tsx` | the opening question reports to the probe like a kit text (role `headline`), so the checks SEE the most important words of a video; its comment says the first line starts at y 260 or lower | type check of a copy with patches 1 to 4 in: no error from the patches | no render (I run none): one probe run of any comp that uses it should list `headline` texts in frames 0 to 60 |
| 2 | `src/components/Captions.tsx`, `src/engine/words/WordsKit.tsx` | `fitWidth` on `LampCaptions` (opt-in; default 860 as today), so a video can keep caption lines inside 760 px | type check; the size table below | no render |
| 3 | `src/engine/words/WordsStd.ts`, `tools/qa_words.ts` | ADDS `PHONE_SAFE`, `inPhoneSafe()`, `MIN_CAP_PHONE` (label 32, note 26), `PHONE_2026`; changes no existing number | `npx tsx tools/qa_words.ts`: 132 checks pass (118 before) | nothing uses the new names yet |
| 4 | `tools/qa_opening.py`, `tools/hook_lab.py` | both read `tools/phone/cover_zones.json` instead of the old three boxes | both self-tests pass as before (19 and 24); the three saved opening verdicts stay "in frame" under the final boxes | a new draft |
| 5 | `tools/master_polish.sh`, `tools/finish_video.sh` | the master carries the right colour labels (one encode saved), and both call `python` when `python3` is the Store stub | six seconds of Nicholas: labels `tv, bt709, bt709, bt709`, colours moved 0.56 of 255 at most, -14.0 LUFS, the audio check passes | a whole video |

`tools/master_polish.sh` cannot run on this PC as it stands: `python3` is the Store stub (exit 49), the loudness
measurement comes back empty, and ffmpeg stops with `Unable to parse "measured_I" option value ""`. Patch 5 fixes that.

Caption settings, by the component's own width estimate over all 44 voiceovers (real lines are 0.87 of the estimate
on average and 1.05 at most):

| Setting | Captions | Drawn smaller | Capitals under 60 px | Lines over 760 px |
|---|---|---|---|---|
| today: `maxChars={11}`, fit 860 | 3,039 | 31.0 % | 12 (0.4 %) | 20 % of real lines (measured) |
| now, no code change: `maxChars={8}`, fit 860 | 3,950 | 3.3 % | 12 (0.3 %) | 6.1 % by estimate: single long words and kept names |
| **with patch 2: `maxChars={9} fitWidth={760}`** | 3,597 | 20.8 % | 35 (1.0 %) | none by estimate; a line of the widest letters ends at x 889, short of every button column (x 894 and more) |

Recommended for new videos: the last row once patch 2 is in; `maxChars={8}` until then.

### (a) Block for `CLAUDE.md` (12 lines)

```
# ★★ PHONE TRUTH: HOW A SHORT REALLY SITS ON AN iPHONE (Top Tier task 1, 2026-12-24, both channels): load
#   `.claude/skills/phone-screen/` before sizing or placing ANY word, face or key prop; its one-page PHONE_CARD.md is the
#   working sheet. FACTS (measured in the app by two people on 6.3 inch iPhones, October 2026; other sizes worked out):
#   tall phones FILL the height and CUT 46 to 56 px off each side; the app draws a search icon and a menu at the top
#   right and a back arrow at the top left; the button column has SIX buttons and reaches in to x 894. BUILD TO: words
#   between x 90 and 990; nothing to read above y 170; every word at the top starts at y 260 or lower, on either side;
#   left of x 870 from y 640 down; nothing important below y 1490 (the old bottom 22 % was right); the caption band
#   (62 to 72 %) stays, a caption line 760 px wide at most (the block is centred on x 490): `maxChars={8}`. Capitals:
#   caption 48 px (keep the kit's 60), label 32, note 26 (these assume the phone is 30 to 36 cm from the eye); a face
#   that must be read is a head 110 px wide; ink lines 4 px. EVERY DRAFT: `python tools/qa_phone.py <mp4> --probe
#   out/qa/<Comp>_probe.json --name <video>` and LOOK at its crops (a failed row names the iPhone sizes that lose the
#   word). BEFORE UPLOAD: `python tools/phone_view.py <final.mp4> --upload`. The numbers: `--card`. Not shown to raise views.
```

### (b) Words that should make the skill router suggest `phone-screen`

phone, iPhone, on a phone, phone screen, Shorts screen, how it looks on YouTube, safe zone, safe area, cut off, cropped,
covered, under the buttons, behind the title, under the search icon, too small, hard to read, hard to see, can't read,
readable, legible, contrast, text size, font size, caption size, caption width, how big, millimetres, too dark, washed
out, blurry, pixelated, compression, bitrate, upload settings, export settings, quality on YouTube, colour looks
different, grain, screenshot of my phone, ruler video.
Stages: plan the picture, build, check and finish, package (upload), for both channels.

### (c) Steps for the build checklist

Installed already as `D5` (place words by the phone card), `E3P` (the phone check, the sheet, the mock) and `F2U`
(the upload copy): all three are right. Two additions, as words for existing steps, not as new steps:

| Step | Add to its note | Why |
|---|---|---|
| `D0` (the opening gate) | `python tools/qa_phone.py <the opening still>.png` on the frame-0 still: the opening question clear of the app's top row (its first line starts at y 260 or lower: `HookHeadline top={260}`) | all three finished videos checked end their question under the search icon; a still is checked in seconds, before any render |
| `E3P` | after a range was rendered again: `python tools/qa_phone.py <mp4> --probe ... --from <s> --to <s>` (the times in its rows count from the start of the range) | a re-check of only the changed seconds |

DONE test for E3P as installed (`docs/<video>/phone_check.md` starts a line with `PASSED`) is right.

### (d) Rows for `qa_all.py`

The `phone` row is installed (`--quick`, FULL and FINAL). No new row. Three notes:

| Row | Note |
|---|---|
| `phone` | exit 1 and lines starting `FAIL` = half a letter under a cover or off the glass on at least one notch or Dynamic Island iPhone (the row names the sizes), a kit text under its size floor, a text whose box holds no contrast of 3 : 1, a text moving two stroke widths a frame, a second of near black. A warning that says "worst case only" names its case. `WARN  NOT RUN` is never a pass |
| `UI zones` | keep it for now. It reads the whole picture three times a second, so it sees words the kit did not draw (the opening question, a word painted in a prop) that `phone --quick` reads only every two seconds after the first three seconds. It can go once patch 1 is in and every word comes from the kit |
| `text size` | it judges every time a word is on screen. So it FAILS a draft with one caption line past the old right limit, where it passed before: Furnace v4 (`BOW`) and Nicholas v5 (`TO`) fail it, one row each. That is the check working; the `phone` row reports the same two words |

### (e) Number changes for files I do not own, each with its evidence

Patches 1 to 5 carry the ones that can be made without a render. The rest, and the evidence for all:

1. **Words 90 px from each side** (`PHONE_SAFE.left: 90`, `rightAbove: 990`). The app fills the height; 54 and 53 px
   were measured cut at each side on 6.3 inch iPhones (research A1); the same rule gives 46 to 56 on every notch and
   Dynamic Island iPhone and 70 on a 20:9 Android; 90 = 70 + 20 px of air. Strong.
2. **Left of x 870 from y 640 down** (`right: 870`, `buttonsFrom: 640`). Both measurements put the column at x 898 and
   906 from y 1061 and 1071 on a 6.3 inch iPhone: six buttons, one every 60 points. Worked out for the other sizes:
   x 894 (5.4 inch) to 907; from y 985 (5.4 inch) to y 1139 (6.9 inch). The worst case is y 649: a seventh button
   on a 16:9 SE. Strong on one size, worked out for the rest; y 640 is the worst case with air, so it is the safe line.
3. **Every word at the top starts at y 260 or lower, on either side** (`top: 260`). The search icon and the dots end
   at y 245 and y 232 in the two measurements (the table: 241, with air 253); a back arrow sits at the top left in
   one reading, a cast icon in the other's drawing. Eight texts of Nicholas v5 sit under the icons.
4. **Nothing important below y 1490** (`bottom: 1490`). The tallest measured text block is 159 points (reading 1, an
   owner's view): y 1501 on a 5.4 inch iPhone, y 1534 on a 6.3 inch, with air 1489. A viewer's block is shorter and
   not published, so this may be 45 to 80 points stricter than a viewer's screen needs. It is the old bottom 22 %.
5. **Label 32 px, note 26 px** (`MIN_CAP_PHONE`). The standard (ANSI/HFES 100-2007): at least 16 minutes of arc,
   should be 22 to 30. At an ASSUMED 30 to 36 cm on a 6.1 inch iPhone a 32 px label is 24 to 20 and a 26 px note is
   20 to 16.5. As sure as that distance: measured means for phone use run 29 to 37 cm, none for Shorts. A small step
   in the safe direction, not a measured need. The other floors stand.
6. **One pixel is 0.066 mm on a 6.1 inch iPhone** (`PHONE_2026`; the kit's `PHONE` has 0.0602 and 30 cm). The table:
   0.054 SE, 0.058 5.4 inch, 0.066 6.1 inch, 0.068 6.3 inch, 0.075 6.9 inch. Certain (Apple's screen sizes).
7. **Captions 760 px wide** (patch 2 and the table above). `Captions.tsx` centres the block on x 490; 203 lines
   measured at rest: 41 wider than 760 px, 27 end right of x 882, 12 right of x 894, 2 lose half a letter. Certain.
8. **The opening question** (`HookHeadline`; patch 1). Its first line ends under the search icon in all three videos
   checked (each to about x 900 at y 188 to 264 with `top={150}` or `{168}`). New videos pass `top={260}` or more.
9. **The verse card** (`VerseCard`). (i) Its reference line: thin dark red capitals of 31 px measure 2.8 : 1 once the
   picture is softened as a small stream softens it (the colours themselves are 6 : 1). Bolder, or darker red. (ii)
   Centred at y 372 its reference line stands at y 163 to 220, in the app's top row: the icons are drawn ON the
   parchment. No letter is lost in Nicholas, Cana or Daniel (the reference is short). For a new video centre it at
   y 505 or lower. Neither is in a patch: both change the look of a kit piece and want a still and the owner's eye.
10. **`readTime` floor 0.8 s** in the words standard (Netflix's shortest subtitle is 5/6 s). A suggestion.
11. **The master's colour labels** (patch 5). ffprobe on all three finals: `yuvj420p`, range `pc`, matrix `bt470bg`,
    transfer and primaries unknown; YouTube's upload page asks for BT.709.
12. **Remotion `--color-space=bt709`** on the render would make the frames right at the source. NOT tested (this task
    runs no renders). One test by whoever renders next: `python tools/phone_view.py <render.mp4> --upload` saying
    "already carries the right labels" is the pass.
13. **`qa_opening.py` and `hook_lab.py`** (patch 4): one source of the cover boxes.
14. **`<SafeZoneGuide/>` and `ZONE` in `src/engine/ViewerFocus.tsx`** still draw the old zones (bottom 22 %, right 15 %)
    on QA stills. Not in a patch. Recommended: leave the component as it is for finished videos and use
    `python tools/phone_view.py <mp4> --sheet` and `--mock` for the true shapes; a pointer on its comment is enough.
15. **Film grain** (`SceneWrapper grain`, default 0.035). Measured on a stand-in, three still scenes: 1.1 to 1.4 levels
    of 255 put in, 0.2 to 0.4 left in every YouTube-like stream, **the same as with no grain**; our file 1.7 to 2.1
    times bigger. Candidate: new Shorts pass `grain={0}` (the default stays). First ONE render test: one shot at
    `grain={0}` and at the default, then `python tools/phone_view.py <clip> --grain`.
16. **A kit "phone mode"** (the kit's own layouts move to `PHONE_SAFE`): not done. It moves every label, card and
    diagram of new videos, so it needs renders and the golden check. Patch 3 only makes the numbers available.

## RULES THAT LOSE (old lines keep their words and get a pointer; nothing changes silently)

In the skills and `HOOK_MASTER_SKILL.md`: the 24 pointers of TO INSTALL, 2. In the coordinator's own files, as text:

- `CLAUDE.md`, Style rules: "**Safe zones**: faces, captions and important things above y=1536 (bottom 20%) and left of
  x≈940." Pointer: `REPLACED 2026-12-24 (skill phone-screen, PHONE_CARD.md "1. WHERE"):`
- `CLAUDE.md`, VIRAL POLISH block: "(3) SAFE ZONES: ... nothing important in the bottom 22 % or right 15 %". Pointer:
  `REPLACED 2026-12-24 for the right side, the top and the sides (PHONE TRUTH block; the bottom 22 % stays):`
- `CLAUDE.md`, ANIMATION STANDARDS v2: "safe zone (not in bottom ~22%, right ~15%, top ~8%)". The same pointer.
- `CLAUDE.md`, WORDS ON SCREEN block: "a phone shows 1080 px as 65 mm", "out of the top 8 %, the bottom 22 %, the right
  15 % below mid-height and 44 px from the sides". Pointer: `REPLACED 2026-12-24 (PHONE TRUTH block): a pixel is 0.054 to
  0.075 mm; the zones are on the phone card:`
- `CLAUDE.md`, Cana v5 note (1): "YouTube's cover zones drawn on (top 8 %, bottom 22 %, the right 15 % below
  mid-height)". Pointer: `REPLACED 2026-12-24: python tools/phone_view.py <mp4> --sheet draws the true shapes:`
- `CLAUDE.md`, Goliath hook 2 note: "labels ... end left of x 918 below mid-height". The phone card's button line wins.
- `CLAUDE.md`, Nicholas build note (6): "a verse card is about 500 px tall: centre it at y 372 or lower". Pointer:
  `SEE ALSO 2026-12-24 (skill phone-screen, section 2): in a NEW video its words start below the app's top row:`
- `CLAUDE.md`, FIRST 2 SECONDS and OPENING GATE blocks: "clear of YouTube's cover zones" stays true; the zones are now
  `tools/phone/cover_zones.json` (patch 4 makes the gate read it).
- `CLAUDE.md`, CINEMATIC block: "3.5 % grain" on every scene: it does not reach the phone; see (e) 15. No finished
  video is at fault.
- `docs/RULES_CURRENT.md`: the rows of TO INSTALL, 3.
- `tools/qa_ui_zone.py`: "SKIP UI-zone check: tesseract is not installed" (exit 0, shown as a pass) became
  `WARN  NOT RUN` in the first pass.
- `docs/research/ULTRA_2026-12/25_WORDS_BUILD.md` section 7, limit "contrast is not measured": it is measured now by
  `tools/qa_phone.py` against the real picture.

**My own earlier versions** (each of these lines was in version 1, 2 or 3 of this file, the skill or the card):
- "Five buttons, the column starts 312 points above the tab bar" lost to six buttons, 351 to 356 points (measured).
- "A centred caption line is 660 px wide at most" lost to 760 px (the block is centred on x 490).
- "Left of x 870 from y 755 down" lost to y 640.
- "The text block starts at y 1629 on a 6.3 inch iPhone" lost to y 1534 (the tallest measured block).
- "Nothing below y 1492" lost to y 1490. "Nothing right of x 793 above y 253; a full-width question starts at y 255"
  lost to "every word at the top starts at y 260 or lower, on either side". "A corner label goes LEFT" is withdrawn.
- "The checks fail on every iPhone, the 16:9 SE included (buttons from y 828)" lost to: they fail on the notch and
  Dynamic Island iPhones, 5.4 to 6.9 inch, and name the sizes; the SE only warns.
- "20 to 22 minutes of arc is the comfortable range of the standard" lost to: least 16, should be 22 to 30; 20 is ours.
- "The button column starts higher than the old rule said" lost to: it reaches further in; on the iPhones as
  measured it starts lower (y 985 to 1139 against y 864); only the worst case starts higher.
- Two lines of my raw notes assumed that a phone shows the whole width of a 9:16 video; one said both readings
  show a back arrow. Each carries a dated correction with the old words kept.

## DOWNLOADS

Nothing was downloaded or installed for version 3 or 4. From the first pass:

| What | Version | From | Size | Why |
|---|---|---|---|---|
| `rapidocr-onnxruntime` (Python package) | 1.2.3 | PyPI: `python -m pip install rapidocr-onnxruntime` | about 15 MB, its three text models inside | to read the words in a finished frame: the old check needed `tesseract`, which is not on this PC |
| pulled in by it: `opencv-python` 5.1.0.95, `Shapely` 2.2.0, `pyclipper` 1.4.0, `six` 1.17.0 | as listed | PyPI | about 45 MB together | needed by the package above |

Nothing was signed up for and no setting of the PC was changed. Web pages read as evidence (a GitHub pull request, a
safe-zone page, a blog post with a test picture) were read, not saved; none is in the project or in git. All test
output is under `out/phone/` (never committed).

## PROOF

All of it ran on this PC (Windows) on 2026-12-24 with the final table. Logs: `out/phone/logs6/` (not in git).

**Self-tests.** `python tools/qa_phone.py --self-test`: **60 of 60** checks pass. `python tools/phone_view.py --self-test`:
**61 of 61**. `python tools/qa_text_size.py --self-test`: **12 of 12**. `python tools/qa_ui_zone.py --self-test`: **9 of 9**.
`check_phone_fixes.py --self-test`: **30 of 30**. All five were run after the last change to any tool file.
To be exact about the order: the runs on the finished videos below were made first. After them I changed two words
of the check's printout ("comfortable from" became "build to ... or more") and made the key under a sheet wrap. No
verdict depends on either. The five self-tests, and one more quick run of Furnace as `qa_all.py` calls it (2 to fix,
12 to look at: the same two rows), were made after that.

**The card against the table.** `python tools/phone_view.py --card`: the staged card is IN STEP; the installed card is
OUT OF STEP (it does not say y 260, y 640, y 1490, 760 px), as expected until the copy.

**The three finished videos, whole.** None passes. All three were built to the old rule, and every failed row is a word
under a shape the old rule did not have, or past an edge it allowed.

| | Nicholas v5 | Furnace v4 | Goliath hook 7 |
|---|---|---|---|
| words taken from | the probe file | the probe file | the picture (its probe holds no kit text) |
| result with the final table | 10 to fix, 11 to look at | 2 to fix, 12 to look at | 7 to fix, 26 to look at |
| the same in version 3 (SE in the failing level, block at y 1629) | 10 and 13 | 2 and 15 | 7 and 26 |
| rows lost on every iPhone size / on some sizes only | 7 / 3 | 2 / 0 | 3 / 4 |
| contrast against the real picture, typical (weakest): key words | 12.5 (9.5) | 11.4 (8.0) | 7.9 (4.4), two texts |
| captions | 16.7 (12.1) | 17.4 (11.9) | 12.4 (4.3) |
| labels | 9.6 (6.3) | 13.1 (6.9) | 11.7 (1.8) |
| verse card: text / reference line / note | 11.2 / 2.8 / 4.2 | 4.2 / 2.8 / 4.3 | none |
| smallest capitals: caption / label / note | 62 / 32 / 22 px | 62 / 36 / 22 px | about 44 / about 18 px / none |
| a head in the picture | 41.2 of 45.9 s, typically 415 px (28 mm) | 38.2 of 47.8 s, typically 363 px (24 mm) | 44.9 of 50.1 s, typically 425 px (28 mm) |
| seconds with no head over 110 px | 1.2 | 0.0 | 5.8 |
| bright parts of the picture (1 = white) | 0.29 | 0.57 | 0.48 |
| fine detail kept in the words, 720 / 608 stream | 87 % / 80 % | 87 % / 80 % | 94 % / 86 % |
| fine detail kept in the faces, 720 / 608 stream | 89 % / 71 % | 95 % / 85 % | 94 % / 83 % |
| fastest word while it is read | 0.4 px a frame | 2.0 px a frame | not measured (no probe) |
| moving grain in our file (levels of 255), at the still moments the run picked | 0.43 | 0.27 | 0.56 |
| our file | 4.8 Mbit/s | 5.7 Mbit/s | 10.5 Mbit/s |

The rows to fix are the ones listed for the owner above, in the tool's own words in `out/phone/logs6/`. Each kind was
looked at, in the crops the tool writes or drawn inside the phone with `--mock`; each shows the word where the tool
says it is. The same failed rows as in version 3: taking the SE out of the failing level removed no row from these
three videos, because every one of their rows is lost on a notch or Dynamic Island iPhone.

**Clean stretches of the same videos pass** (`--from` / `--to` check only some seconds). Furnace from 13.8 s to its end
(34 of 48 s): **PASS**, 0 to fix, 10 to look at. Nicholas from 29.7 s to its end (16 s): **PASS**, 0 to fix, 7 to look
at. Goliath 8.8 to 28.2 s: 2 to fix, the same two labels as in the whole run (GOLIATH'S GEAR and 1 SAMUEL 17:40).

**Planted faults** (`--prove`: eight faults drawn into a copy of the first 11 seconds; each must add a row that the
untouched copy does not have). Furnace **8 of 8**, Nicholas **8 of 8**, Goliath **5 of 5** (its words are read off the
picture; three of the eight faults cannot be asked without a probe file, and the tool says so).

**The two older checks.** `qa_ui_zone.py` (it printed SKIP on every draft before the first pass). Goliath: FAIL, 7 to
fix, 13 to look at, the same seven rows as `qa_phone.py`. Furnace: FAIL, 2 to fix, 6 to look at (the opening question
and the caption line "WOULD NOT BOW"). Nicholas: FAIL, 8 to fix, 10 to look at, the same words as `qa_phone.py` (it
reads the three NIGHT labels as one). Its lists of sizes differ from `qa_phone.py`'s in four rows that are near the
limit (BOW, SANTA CLAUS, SINTERKLAAS, TO): it reads the words off the picture, and its boxes are a few pixels off the
kit's own. `qa_text_size.py`: Furnace **FAIL** (1 fail, 1 warn) and Nicholas **FAIL** (1 fail, 11 warn), each on one
caption word under the buttons by its OLD rule (`BOW`, `TO`); its phone rows are warnings and name the iPhone sizes.
Cana **FAIL** (1 fail: the key "600-900 BOTTLES" under the buttons; 3 warn) and Daniel **FAIL** (1 fail: a caption on a
face; 6 warn): the same failed rows as before this task. The words kit's own sheet of planted faults: FAIL 4 of 4,
exactly as before.

**The pointers.** `python docs/research/TOPTIER_2026-12/01_skill_fixes/check_phone_fixes.py --check`: exit 0. `SKILL FIXES:
PASS 24 changes in 13 files: 24 to apply, 0 already in place; 0 do not fit`. `POINTERS: PASS` (each is the old line
with one insertion, dated, with no number in it). `STAGED SKILL, its card against the table: IN STEP`. `INSTALLED SKILL:
TO DO, 6 of 6 files are older than the staged text`. `--self-test`: **30 of 30**; among them the real pointers are
applied twice to a COPY of the live files in a temp folder, and nothing is put in twice and no old line is lost.
Nothing under `.claude/` was written.

**The five patches** (tested in a scratch copy of the tree, which is deleted; nothing under `src/` was changed). All
five pass `git apply --check` on the tree of 2026-12-24 (at `afaf4c7`). Type check of the copy with patches 1 to 4 in: no
error from the patches (the real tree: none; the copy: four "module not found" lines for files outside `src/` that
the copy did not hold). `npx tsx tools/qa_words.ts`: **132 of 132** (118 before patch 3; the 14 new ones compare
`PHONE_SAFE` with the table's `build_to`). `python tools/qa_opening.py --self-test`: 19 pass with patch 4;
`python tools/qa_hook_lab.py`: 24 pass. The gate's boxes read from the zone file are the six final boxes, and the saved
opening boxes of Furnace, Goliath and Nicholas are clear under the old and the new boxes. Patch 5 (unchanged since
version 3) on a six-second cut of Nicholas v5: labels `tv, bt709, bt709, bt709` (they were `pc, bt470bg, unknown,
unknown`), each colour channel moved 0.56 of 255 at most, -14.0 LUFS, true peak -2.3, the audio check passes.

**The upload copy.** `--upload` on Furnace v4. Before: `yuvj420p`, range `pc`, matrix `bt470bg`, two labels missing.
After: `yuv420p`, `tv`, `bt709` three times, the same length, each colour channel moved 0.58 of 255 at most.
`RESULT  upload file: PASS`. Measured for this version: the copy is 65.6 MB against 35.8 MB (video 10.7 against
5.7 Mbit/s), **1.8 times the size**. The skill's `PIPELINE.md` now says so.

**Pictures made again from the final table and looked at:** the three opening questions in a 6.1 inch iPhone (the
owner's picture); Nicholas at 1.2 s in a 5.4, 6.1 and 6.9 inch iPhone in the worst case (cast icon, a shop button, a
two-line title); the Furnace caption "WOULD NOT BOW" at 12.9 s in the same three phones (the W is under the like
button on the 5.4 inch and touches the count on the 6.1 inch); the diagram of the old rule beside the true shapes;
a sheet of Furnace v4 and one of Nicholas v5, one frame a second with the true shapes (the key under the sheet ran off
its right edge; it wraps to a second row now); and `geometry.svg`, opened in a browser.

**A planning animatic through the check** (version 3, not run again): FAIL, 354 to fix, after nine minutes. An
animatic carries its own working notes in the picture, and a reader cannot tell them from the words the video will
show. So the whole-video check is NOT a plan-stage tool. At plan time use the phone card, and the one-picture run
on the opening still.

**Grain** (first pass). Three still scenes with 0, 1.5 and 3.5 % grain added by the same recipe as `SceneWrapper`: 0.2
to 0.4 levels of 255 of moving grain are left in every stream whatever was put in; our own file is 1.7 to 2.1 times
bigger at 3.5 %.

**Faults in my own work, and who found each.** All are fixed. Found by me, by looking and measuring, not by the
self-tests (1 to 5 are in version 3; each but 2 is a self-test now):
1. Frames read at two a second were 0.22 s later than their label.
2. A big, readable face in a dim scene got a "lines too thin" warning.
3. The scan for words the kit did not draw missed the opening question two times out of three.
4. A caption word was thrown away when the same word stood in the caption before it (this hid "KNOW WHO TO").
5. A still label could be a failed row in one run and a warning in the next (the machine reader's box moves).
6. (version 4) A failed row said "clear on the 6.3 inch" for a size where a little of the word is covered. It now
   says "less than half a letter on the 6.3 inch" and keeps "clear" for sizes the cover does not touch.

Found by the independent check, not by me:
7. The text block was drawn 75 to 95 px lower than both published readings.
8. Videos could fail on a 16:9 iPhone SE that nobody has measured.
9. "A corner label goes LEFT", where a back arrow sits.
10. The size floors' basis was misquoted ("20 to 22 is comfortable") and the assumed distance was not beside them.
11. The texts had not followed the table, and no older rule pointed to the new one.

## HONEST LIMITS, AND WHAT I WOULD DO NEXT

- The cover shapes rest on two published measurements of the app on ONE phone size (6.3 inch, October 2026), plus
  YouTube's pictures, the App Store pictures, its web player measured in a browser and Apple's screen sizes. Every
  other size is the same layout in points on another screen. No screenshot of our own video on the owner's iPhone
  has been read. The one screenshot does that.
- **A failed row rests on notch and Dynamic Island iPhones only.** A word that only a 16:9 iPhone SE or a tall
  Android covers is a warning. That is a choice: it keeps a failed row to phones where one thing is carried over
  from the measured phone, and it accepts that a viewer on an SE may lose a word the check only warned about.
- **The bottom line may be stricter than a viewer's screen needs.** The block is the owner's view, the tallest
  measured. Going by reading 2's drawing a plain viewer's block is 45 to 80 points shorter (about 100 to 210 px, by phone size).
  Nobody has published one. It costs nothing against the old rule (the old bottom 22 % line is 8 px away).
- **A row "lost on every iPhone size" is by size, not by phone class.** Two classes share 6.1 inch and two share
  6.7 inch; a size is named when either class loses the half letter. A row can also fail on one size only (1 SAMUEL
  17:40 in Goliath: the 6.9 inch). The row says so; weigh it.
- The back arrow and the cast icon each stand in ONE reading. Each is a warning, never a failed row. How many
  viewers see either is not known. The build rule (y 260 on either side) does not depend on it.
- Every size floor assumes the phone is 30 to 36 cm from the eye. That comes from studies of phone use in general;
  nobody has measured it for watching Shorts. At 40 cm every floor would be a ninth higher.
- The table was wrong three times in one day: five buttons where the app had six; a text block lower than both
  readings; a failing level that rested on an unmeasured phone. Each was found by a measurement or a second
  reader, not by the tools' own self-tests. Expect a fourth. The tools print a warning from 240 days after the
  table's date, and skill section 10 says how to bring a new measurement in.
- The installed skill is out of date until the staged files are copied over it, and no older rule has its pointer
  until the fix file is applied (TO INSTALL, 1 and 2). I could do neither: this session may not write under `.claude/`.
- The words kit still builds to the old box (`TEXT_SAFE`) until patch 3 is in and a kit "phone mode" is built. Until
  then a new video is placed by hand from the card and judged by the check.
- No finished video passes the whole check, because all were built to the old rule. The pass side of the proof is the
  self-tests' clean clips and clean stretches of real videos.
- Without a probe file the words are read off the picture: places are true, sizes are estimates, faces are not
  checked, and a word on screen for less than a third of a second can be missed. Goliath hook 7 could only be
  checked that way. The opening question (`HookHeadline`) is read that way in every video until patch 1 is in.
- The five patches are tested as far as I may test them: types, self-tests, one six-second master. None has been
  through a render, a probe run or the golden check, because this task runs none.
- The YouTube streams are a stand-in: real stream sizes and rates of measured Shorts, a public encoder. The 720
  stand-in (1100 kbit/s) is below the two measured Shorts (1364 and 1480), so that rung is judged a little harshly.
- The contrast estimate for the letters is kind on purpose. Only "nothing in its box reaches 3 : 1" is a failed row.
- The face sizes come from studies of photographed faces, turned into our figure's head widths by me.
- A run of only some seconds (`--from` / `--to`) prints times that count from the start of those seconds.
- Not done, because it would not change a video today: tablets, the TV app's layout, a real upload (the ruler, the
  grain test, the 4K question).
- Next, in order: (1) copy the skill and apply the pointers; (2) the corrected lines of TO INSTALL, 3 and the block
  for `CLAUDE.md`; (3) patches 3, 1 and 2, then one probe run to see the headline reported; (4) the next new video
  built with `HookHeadline top={260}` and `maxChars={9} fitWidth={760}`; (5) one render test for
  `--color-space=bt709` and for grain 0; (6) the one screenshot whenever the owner has his phone to hand.
