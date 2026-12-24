# 01 HAND-OVER: PHONE TRUTH (task 1 of 5)

Version 3, 2026-12-24, after the second pass. It replaces version 2 (commits `8bc2dc7`, `882f488`).
Research: `01_PHONE_TRUTH_RESEARCH.md`. The three things the coordinator has to do by hand are in the box
"TO INSTALL" below.

## FOR THE OWNER

1. I found out, with sources, how your video really sits on an iPhone in the YouTube app, and built a check that
   measures it on every draft. No finished video was changed or rendered again.
2. **Tall phones cut the sides off.** About 50 pixels fall off each side on iPhones, 70 on tall Android phones. Two
   people measured it in the iPhone app this October (54 and 53 pixels). Our rule let words come within 44.
3. **Two small icons sit in the top right corner** (search and a menu). No rule of ours covered it. In all three videos
   I checked, the search icon is drawn on the last letters of the opening question. Nicholas has eight more labels there.
4. **The buttons on the right start higher and reach further in than our rule said.** There are six now (a Save button
   came this autumn). One caption line in five comes too near them; two lines of 203 lose half a letter under them.
5. **Right all along:** the bottom 22 % stays clear and the caption band stays where it is. Letter sizes too, except
   the two smallest kinds (I recommend notes at 26 pixels, not 22, and labels at 32, not 30).
6. **One of our checks never ran.** It printed "skip" and was shown as a pass on every draft. It runs now.
7. **Your files carry the wrong colour labels**, so YouTube has to guess. `python tools/phone_view.py <final.mp4> --upload`
   writes a copy with the right ones and no visible change. Upload that copy.
8. **Your captions stand out 12 to 17 to 1 from the real picture behind them** (the standard asks 4.5 to 1). The weakest
   words we draw are the thin red reference line on the verse card.
9. **Film grain does not reach the phone.** After a stream like YouTube's the picture is the same with and without it.
   It only doubles your file. I recommend leaving it out of new videos.
10. **Not proven:** the measurements are from other people's 6.3 inch iPhones, not yours; other sizes are worked out.
    Nothing here is shown to raise views. It makes sure that what you drew can be seen and read.

**Decided for you (you need answer nothing):** old videos are not rendered again; new videos follow the one-page phone
card, with shorter caption lines and the opening question a little lower; keep titles to one line.
- In YouTube Studio on a computer: Settings, Channel, Advanced settings: untick the two "enhance" options, Save.
- If you ever have five minutes with your iPhone: the ruler test at the end of this page makes the table exact for it.
- **One picture:** `out/phone/owner/opening_question_on_iphone.png`, your three opening questions inside an iPhone.

## WHAT CHANGED SINCE VERSION 2 (the second pass)

1. **The cover shapes are no longer only a model.** I searched for measurements of the real iPhone app and found two
   from October 2026 and a red-border test from 2025 (research report, A1). They confirm the side cut (54 and 53 px;
   the table says 52 for that phone) and the two icons. They CORRECT the button column: six buttons, not five, so it
   starts 43 points higher than my first table said. `tools/phone/geometry.py` now follows the measurements.
2. **My caption number was wrong.** Version 2 said "a centred line is 660 px wide at most". The caption block is centred
   on x 490, not 540 (`left: 50, right: 150` in `Captions.tsx`), so the limit is **760 px**. Measured at rest on 203
   caption lines of four finished videos: 41 are wider than 760 px, 12 touch the button column on the smallest
   iPhones, 2 lose half a letter ("WOULD NOT BOW", "KNOW WHO TO").
3. **Two more faults in my own check**, both found by measuring, not by its self-tests, both fixed and now self-tests:
   a caption word was thrown away when the same word stood in the caption before it (this hid "KNOW WHO TO"); and a
   still label could be a failed row in one run and a warning in the next, because the machine reader's box moves a
   few px. `tools/qa_text_size.py` had the first fault in an older form; it is fixed there too.
4. **The reader looks three times a second**, and looks again around a word it saw under a cover only once, so a word
   on screen for a third of a second gets the same verdict in every run.
5. **One picture can be checked** before any render: `python tools/qa_phone.py <frame0.png>`.
6. **ONE source of the cover boxes for other tools:** `tools/phone/cover_zones.json` (written by `python
   tools/phone_view.py --zones`). `tools/review_pack.py` already reads it.
7. **Five small changes to files I do not own are ready as tested diffs** (`01_patches/`): they are the difference
   between knowing the numbers and building to them.
8. The tools warn when the table is 240 days old, and the skill has a section "When the app changes".

## FILES

New in the second pass:
- `tools/phone/cover_zones.json` the six bare cover boxes every iPhone shares, as fractions and as pixels, with the
  worst case beside them.
- `docs/research/TOPTIER_2026-12/01_raw_A_app_fit.md` raw notes of the search for measurements of the real app.
- `docs/research/TOPTIER_2026-12/01_skill_text/phone-screen/` the corrected skill as whole files: `SKILL.md`,
  `PHONE_CARD.md`, `references/GEOMETRY.md`, `references/geometry.svg`, `references/PIPELINE.md`, `references/EYE.md`.
- `docs/research/TOPTIER_2026-12/01_patches/` five diffs and `APPLY.md`.

Changed in the second pass:
- `tools/phone/geometry.py` the table set from the measurements (six buttons, the cast icon and the back arrow in the
  worst case), its date, the zone file.
- `tools/phone/checks.py` the second look, captions judged caption by caption, a text that comes back bigger in
  another place judged as two, a still text read by the machine judged on its middle box, the one-picture run.
- `tools/phone/mock.py` six buttons in the drawing; the diagram's notes no longer run off its edge.
- `tools/phone_view.py` `--zones`, the warning for an old table, self-test **43** checks.
- `tools/qa_phone.py` the one-picture run, self-test **53** checks.
- `tools/qa_ui_zone.py` reads three times a second.
- `tools/qa_text_size.py` SIZE, SAFE and PHONE are judged every time a word is on screen, not once for the video.
- `01_PHONE_TRUTH_RESEARCH.md`, this file.

From the first pass (unchanged unless listed above): `tools/phone/eye.py`, `media.py`, `ocr.py`, `ytsim.py`, the
installed skill `.claude/skills/phone-screen/` (now OUT OF DATE, see TO INSTALL), the raw notes
`01_raw_B_picture_pipeline.md` and `01_raw_C_eye.md`.

Commits (on `main`, nothing pushed): `cededa7`, `52f7f3b`, `8bc2dc7`, `882f488` (the first pass); `c3744df` (the second
pass: tools, the zone file, the staged skill text, the patch pack) and the commit that carries this file (its hash is
in the session's last message).

## FOR THE COORDINATOR (exact text, ready to paste)

### TO INSTALL (three things I could not do myself)

**1. Copy the corrected skill over the installed one.** The installed `.claude/skills/phone-screen/` still holds
version 2 (five buttons, y 755, x 798, 660 px). Auto mode refused my write there once in this pass, and by your rule
I did not try again in any form. The whole corrected files are staged:

```
cp -r docs/research/TOPTIER_2026-12/01_skill_text/phone-screen/. .claude/skills/phone-screen/
diff -r docs/research/TOPTIER_2026-12/01_skill_text/phone-screen .claude/skills/phone-screen     # prints nothing
```

Your planned line (e) for `references/PIPELINE.md` (the older JPEG 95 / CRF 18 numbers) is already in the staged copy.

**2. Three installed lines that carry my old, wrong caption number or my old wording.**

- `docs/RULES_CURRENT.md`, row "Caption band 62 to 72 %". Now: `**stays, but a centred line is 660 px wide at most**`.
  Should be:
  ```
  **stays; a caption line ends at x 870, which is 760 px wide** (the caption block is centred on x 490). New videos: `maxChars={8}` on `LampCaptions`; `maxChars={9} fitWidth={760}` once patch 2 is in
  ```
- `docs/proposals/CLAUDE_BLOCK_2026-12-24.md`, block (3). Now: `a centred caption line 660 px wide at most;`. Should be:
  ```
  a caption line 760 px wide at most (it ends at x 870: `maxChars={8}`);
  ```
- `tools/checklist.py`, step E3P, its note (then `python tools/checklist.py --write-md`). Now: `the shapes are a model of
  the app;`. Should be:
  ```
  the shapes are set from two published measurements of the app on a 6.3 inch iPhone (October 2026), other sizes are worked out;
  ```
  The comment above the `phone` row in `tools/qa_all.py` says "a model of the app" too.

Everything else you installed from version 2 is still right: x 90 to 990, clear above y 170, words at the top from
y 260, left of x 870 from y 640 down, nothing below y 1492, label 32 and note 26, the `_upload.mp4`, steps E3P and
F2U, the `phone` row in `qa_all.py`.

**3. The patch pack** `docs/research/TOPTIER_2026-12/01_patches/` (how to apply and what was tested: `APPLY.md` there).
All five pass `git apply --check` on today's tree; none touches a finished video's folder or changes a default.

| Patch | File | What it does | Tested | Not tested |
|---|---|---|---|---|
| 1 | `src/engine/HookHeadline.tsx` | the opening question reports to the probe like a kit text (role `headline`), so the checks SEE the most important words of a video; its comment says a full-width line starts at y 255 | type check: no new error | no render (I run none): one probe run of any comp that uses it should list `headline` texts in frames 0 to 60 |
| 2 | `src/components/Captions.tsx`, `src/engine/words/WordsKit.tsx` | `fitWidth` on `LampCaptions` (opt-in; default 860 as today), so a video can keep caption lines inside 760 px | type check; the size table below | no render |
| 3 | `src/engine/words/WordsStd.ts`, `tools/qa_words.ts` | ADDS `PHONE_SAFE`, `inPhoneSafe()`, `MIN_CAP_PHONE` (label 32, note 26), `PHONE_2026`; changes no existing number | `npx tsx tools/qa_words.ts`: 130 checks pass (118 before) | nothing uses the new names yet |
| 4 | `tools/qa_opening.py`, `tools/hook_lab.py` | both read `tools/phone/cover_zones.json` instead of the old three boxes | both self-tests pass as before (19 and 24); the three saved opening verdicts stay "in frame" | a new draft |
| 5 | `tools/master_polish.sh`, `tools/finish_video.sh` | the master carries the right colour labels (one encode saved), and both call `python` when `python3` is the Store stub | six seconds of Nicholas: labels `tv, bt709, bt709, bt709`, colours moved 0.56 of 255 at most, -14.0 LUFS, the audio check passes | a whole video |

`tools/master_polish.sh` cannot run on this PC as it stands: `python3` is the Store stub (exit 49), the loudness
measurement comes back empty, and ffmpeg stops with `Unable to parse "measured_I" option value ""`. I ran the
unpatched script into a scratch folder to be sure. Patch 5 fixes that too.

Caption settings, by the component's own width estimate over all 44 voiceovers (real lines are 0.87 of the estimate
on average and 1.05 at most):

| Setting | Captions | Drawn smaller | Capitals under 60 px | Lines over 760 px |
|---|---|---|---|---|
| today: `maxChars={11}`, fit 860 | 3,039 | 31.0 % | 12 (0.4 %) | 20 % of real lines (measured) |
| now, no code change: `maxChars={8}`, fit 860 | 3,950 | 3.3 % | 12 (0.3 %) | 6.1 % by estimate: single long words and kept names |
| **with patch 2: `maxChars={9} fitWidth={760}`** | 3,597 | 20.8 % | 35 (1.0 %) | none by estimate; a line of the widest letters ends at x 889, short of every button column (x 894 and more) |

Recommended for new videos: the last row once patch 2 is in; `maxChars={8}` until then.

### (a) Block for `CLAUDE.md` (12 lines; it replaces the block of version 2)

```
# ★★ PHONE TRUTH: HOW A SHORT REALLY SITS ON AN iPHONE (Top Tier task 1, 2026-12-24, both channels): load
#   `.claude/skills/phone-screen/` before sizing or placing ANY word, face or key prop; its one-page PHONE_CARD.md is the
#   working sheet. FACTS (measured in the app by two people on 6.3 inch iPhones, October 2026; other sizes worked out):
#   tall phones FILL the height and CUT 46 to 56 px off each side (70 on tall Androids); the search and menu icons cover
#   the top right corner; the button column has SIX buttons and starts higher and further in than the old "right 15 %".
#   So: words between x 90 and 990, below y 170, above y 1492; left of x 870 from y 640 down; nothing right of x 793
#   above y 253 (a full-width opening question starts at y 255: three finished videos end theirs under the search icon);
#   a caption line ends at x 870 = 760 px wide (the block is centred on x 490): `maxChars={8}` on LampCaptions. The bottom
#   22 % and the caption band (62 to 72 %) were right and stay. One frame pixel is 0.054 mm (SE) to 0.075 mm (Pro Max).
#   Floors for capitals: caption 48 px (keep the kit's 60), label 32, note 26; a face that must be read is a head 110 px
#   wide; ink lines 4 px. EVERY DRAFT: `python tools/qa_phone.py <mp4> --probe out/qa/<Comp>_probe.json --name <video>`
#   and LOOK at its crops. BEFORE UPLOAD: `python tools/phone_view.py <final.mp4> --upload`. Not shown to raise views.
```

### (b) Words that should make the skill router suggest `phone-screen`

phone, iPhone, on a phone, phone screen, Shorts screen, how it looks on YouTube, safe zone, safe area, cut off, cropped,
covered, under the buttons, behind the title, too small, hard to read, hard to see, can't read, readable, legible,
contrast, text size, font size, caption size, caption width, how big, millimetres, too dark, washed out, blurry,
pixelated, compression, bitrate, upload settings, export settings, quality on YouTube, colour looks different, grain.
Stages: plan the picture, build, check and finish, package (upload), for both channels.

### (c) Steps for the build checklist

Installed already as `E3P` (the phone check, the sheet, the mock) and `F2U` (the upload copy): both are right. Two
additions, as words for existing steps, not as new steps:

| Step | Add to its note | Why |
|---|---|---|
| `D0` (the opening gate) | `python tools/qa_phone.py <the opening still>.png` on the frame-0 still: the opening question clear of the top right icons (a full-width line starts at y 255) | all three finished videos checked end their question under the search icon; a still is checked in seconds, before any render |
| `E3P` | after a range was rendered again: `python tools/qa_phone.py <mp4> --probe ... --from <s> --to <s>` (the times in its rows count from the start of the range) | a re-check of only the changed seconds |

DONE test for E3P as installed (`docs/<video>/phone_check.md` starts a line with `PASSED`) is right.

### (d) Rows for `qa_all.py`

The `phone` row is installed (`--quick`, FULL and FINAL). Three notes:

| Row | Note |
|---|---|
| `phone` | exit 1 and lines starting `FAIL` = half a letter under a cover or off the screen on an iPhone, a kit text under its size floor, a text whose box holds no contrast of 3 : 1, a text moving two stroke widths a frame, a second of near black. `WARN  NOT RUN` is never a pass |
| `UI zones` | keep it for now. It reads the whole picture three times a second, so it sees words the kit did not draw (the opening question, a word painted in a prop) that `phone --quick` reads only every two seconds after the first three seconds. It can go once patch 1 is in and every word comes from the kit |
| `text size` | it now judges every time a word is on screen. So it FAILS a draft with one caption line past the old right limit, where it passed before: Furnace v4 (`BOW`) and Nicholas v5 (`TO`) fail it now, one row each. That is the check working; the `phone` row reports the same two words |

### (e) Number changes for files I do not own, each with its evidence

Patches 1 to 5 above carry the ones that can be made without a render. The rest, and the evidence for all:

1. **Words 90 px from each side** (`PHONE_SAFE.left: 90`, `rightAbove: 990`; patch 3). Evidence: the app fills the
   height; 54 and 53 px were measured cut at each side on 6.3 inch iPhones (research A1); the same rule gives 46 to 56
   on every iPhone and 70 on a 20:9 Android; 90 = 70 + 20 px of air. Strong.
2. **Left of x 870 from y 640 down** (`PHONE_SAFE.right: 870`, `buttonsFrom: 640`; patch 3). Evidence: both
   measurements put the column at x 898 and 906 from y 1061 and 1071 on a 6.3 inch iPhone, six buttons, one every 60
   points. Worked out for the other sizes: x 894 (mini) to 907; y 1024 to 1139 on today's iPhones, y 828 on the 16:9
   SE, y 649 with a seventh button on a tall Android. Strong on one size, worked out for the rest.
3. **Nothing right of x 793 above y 253** (`cornerX`, `cornerY`; patch 3); as a simpler rule for builders, yours:
   every word at the top starts at y 260. Evidence: the search icon and the dots end at y 245 and y 232 in the two
   measurements (the table: 241); eight texts of Nicholas v5, two labels of Cana v5 and four of Daniel sit under them.
4. **Label 32 px, note 26 px** (`MIN_CAP_PHONE`; patch 3). Evidence: ANSI/HFES 100-2007 asks 16 minutes of arc at least
   and 20 to 22 for comfort; at 36 cm on a 6.1 inch iPhone and at 30 cm on an iPhone SE that is 25.3 to 25.8 px
   (note) and 31.6 to 32.3 px (label). The other floors stand.
5. **One pixel is 0.066 mm on a 6.1 inch iPhone, held at 33 cm** (`PHONE_2026`; patch 3; the kit's `PHONE` has 0.0602
   and 30 cm). The table: 0.054 SE, 0.058 mini, 0.066 6.1 inch, 0.068 6.3 inch, 0.075 6.9 inch. Reading studies: means
   of 29 to 37 cm.
6. **Captions 760 px wide** (patch 2 and the table above). Evidence: `Captions.tsx` centres the block on x 490; 203
   lines measured at rest: 41 wider than 760 px, 27 end right of x 882, 12 right of x 894, 2 lose half a letter.
7. **The opening question** (`HookHeadline`; patch 1). Its first line ends under the search icon in all three videos
   checked ("WHY DOES SANTA", "HOW DID ONE STONE", "WHAT DID THE", each to about x 900 at y 188 to 264 with
   `top={150}` or `{168}`). New videos pass `top={255}` or more, or break the line so it ends left of x 793.
8. **The verse card's reference line** (`VerseCard`, role `ref`): thin dark red capitals of 31 px measure 2.8 : 1 once
   the picture is softened as a small stream softens it (the colours themselves are 6 : 1). Bolder, or darker red.
   Not in a patch: it changes the look of a kit piece, so it wants a still and the owner's eye. Also: with the card
   centred at y 372 the two icons are drawn ON the parchment beside the reference. No letter is lost in Nicholas, Cana
   or Daniel; centring the card at y 505 or lower keeps it clear.
9. **`readTime` floor 0.8 s** in the words standard (Netflix's shortest subtitle is 5/6 s). A suggestion.
10. **The master's colour labels** (patch 5). Evidence: ffprobe on all three finals reports `yuvj420p`, range `pc`,
    matrix `bt470bg`, transfer and primaries unknown; YouTube's upload page asks for BT.709.
11. **Remotion `--color-space=bt709`** on the render would make the frames right at the source. NOT tested (this task
    runs no renders). One test by whoever renders next: `python tools/phone_view.py <render.mp4> --upload` saying
    "already carries the right labels" is the pass.
12. **`qa_opening.py` and `hook_lab.py`** (patch 4): one source of the cover boxes.
13. **Film grain** (`SceneWrapper grain`, default 0.035). Measured on a stand-in, three still scenes: 1.1 to 1.4 levels
    of 255 put in, 0.2 to 0.4 left in every YouTube-like stream, **the same as with no grain**; our file 1.7 to 2.1
    times bigger. Candidate: new Shorts pass `grain={0}` (the default stays). First ONE render test, because the real
    grain's strength was worked out from the code: one shot at `grain={0}` and at the default, then
    `python tools/phone_view.py <clip> --grain`.
14. **A kit "phone mode"** (the kit's own layouts move to `PHONE_SAFE`): not done. It moves every label, card and
    diagram of new videos, so it needs renders and the golden check. Patch 3 only makes the numbers available.

## RULES THAT LOSE (mark the old line with a pointer to the skill; change nothing silently)

- `CLAUDE.md`, older Format section: "Safe zones: faces, captions and important things above y=1536 (bottom 20%) and left
  of x≈940." -> the phone card (bottom 22 % stays; left of x 870 beside the buttons).
- `CLAUDE.md` VIRAL POLISH block and `.claude/skills/viral-polish/SKILL.md` section 3: "nothing important in the bottom
  22 % or right 15 %" -> the bottom 22 % stays; "right 15 %" becomes "left of x 870 from y 640 down", plus the top
  right corner (nothing right of x 793 above y 253), plus 90 px at each side for words.
- `CLAUDE.md` WORDS ON SCREEN block: "a phone shows 1080 px as 65 mm", "44 px from the sides", "the top 8 %" -> a 6.1 inch
  iPhone shows 982 of the 1080 px across 65 mm (one px = 0.066 mm); 90 px; y 170 and the corner.
- `CLAUDE.md` Cana v5 note (1): "YouTube's cover zones drawn on (top 8 %, bottom 22 %, the right 15 % below mid-height)"
  -> `python tools/phone_view.py <mp4> --sheet` draws the true shapes.
- `CLAUDE.md` THE FIRST 2 SECONDS and OPENING GATE blocks: "clear of YouTube's cover zones" -> the zones are
  `tools/phone/cover_zones.json` (patch 4 makes the gate read it).
- `tools/qa_ui_zone.py`: "SKIP UI-zone check: tesseract is not installed" (exit 0, shown as a pass) -> `WARN  NOT RUN`.
- `docs/research/ULTRA_2026-12/25_WORDS_BUILD.md` section 7, limit "contrast is not measured" -> measured by
  `tools/qa_phone.py` against the real picture.
- The cinematic rule "3.5 % grain on every scene" (`CLAUDE.md` CINEMATIC block, `SceneWrapper`) -> it does not reach
  the phone; see (e) 13. Not a fault in any finished video.
- **My own version 1 and 2:** "five buttons, the column starts 312 points above the tab bar" -> six buttons, 351 to
  356 points (measured). "A centred caption line is 660 px wide at most" -> 760 px. "Left of x 870 from y 755 down" ->
  from y 640. "Nothing right of x 798 above y 248" -> x 793, y 253. "The buttons' place is a model" -> set from two
  measurements on one phone size.
- Two lines of my own raw notes assumed that a phone shows the whole width of a 9:16 video. Both files carry a pointer
  to section A1 of the research report.

## DOWNLOADS

Nothing was downloaded or installed in the second pass. From the first pass:

| What | Version | From | Size | Why |
|---|---|---|---|---|
| `rapidocr-onnxruntime` (Python package) | 1.2.3 | PyPI: `python -m pip install rapidocr-onnxruntime` | about 15 MB, its three text models inside | to read the words in a finished frame: the old check needed `tesseract`, which is not on this PC |
| pulled in by it: `opencv-python` 5.1.0.95, `Shapely` 2.2.0, `pyclipper` 1.4.0, `six` 1.17.0 | as listed | PyPI | about 45 MB together | needed by the package above |

Nothing was signed up for and no setting of the PC was changed. Web pages read as evidence in the second pass (a
GitHub pull request, a safe-zone page, a blog post with a test picture) were read, not saved; none is in the project
or in git. All test output is under `out/phone/` (never committed).

## PROOF

All of it ran on this PC (Windows) on 2026-12-24 with the code of the second pass. Logs: `out/phone/logs5/` (not in git).

**Self-tests.** `python tools/qa_phone.py --self-test`: **53 of 53** checks pass. `python tools/phone_view.py --self-test`:
**43 of 43**.

**The three finished videos, whole.** None passes. All three were built to the old rule, and every failed row is a word
under a shape the old rule did not have, or past an edge it allowed.

| | Nicholas v5 | Furnace v4 | Goliath hook 7 |
|---|---|---|---|
| words taken from | the probe file | the probe file | the picture (its probe holds no kit text) |
| result | 10 to fix, 13 to look at | 2 to fix, 15 to look at | 7 to fix, 26 to look at |
| the same in version 2 (old table, reader twice a second) | 9 and 11 | 2 and 14 | 4 and 21 |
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

To fix. Each kind was looked at, in the crops the tool writes or drawn inside the phone with `--mock`; each shows the
word where the tool says it is:
- **All three:** the first line of the opening question ends under the search icon: "WHY DOES SANTA" (60 px deep, 2.5 s),
  "WHAT DID THE" (53 px, 1.5 s), "HOW DID ONE STONE" (58 px, 2.4 s). Half a letter is about 20 px.
- **Nicholas:** eight more texts under the same two icons: FOR THE SURPRISE? 0.9 s, SANTA CLAUS 0.6 s, SINTERKLAAS 0.4 s,
  SAINT NICHOLAS 2.4 s, THREE DAUGHTERS 1.1 s, NIGHT 1, 2 and 3 for 0.6, 1.1 and 2.7 s. And one caption: the word TO of
  "KNOW WHO TO", 31 px under the button column for 0.5 s (half a letter is 25 px). This row is new: the check used to
  throw that word away.
- **Furnace:** the caption word BOW of "WOULD NOT BOW", 36 px under the button column for 0.8 s.
- **Goliath** (words read off the picture): the label GOLIATH'S GEAR, 20 px off the left edge for 4.2 s; the label
  1 SAMUEL 17:40, 14 px off the left edge for 0.9 s; two caption lines 68 and 56 px under the button column (2.4 s and
  1.5 s); the labels A WEAPON OF WAR (70 px, 0.9 s) and EXCEPT HERE (40 px, 1.2 s) under the button column. Three of
  these seven are new: they are on screen for about a second, and reading twice a second saw them only once.

**Clean stretches of the same videos pass** (`--from` / `--to` check only some seconds). Furnace from 13.8 s to its end
(34 of 48 s): **PASS**, 0 to fix, 12 to look at. Nicholas from 29.7 s to its end (16 s): **PASS**, 0 to fix, 7 to look at.
Goliath 8.8 to 28.2 s: 2 to fix, the same two labels as in the whole run (GOLIATH'S GEAR and 1 SAMUEL 17:40). In
version 2 the whole run and this stretch DISAGREED about 1 SAMUEL 17:40 (a warning in one, a failed row in the other).
They agree now: that was the fault of the reader's moving box, fixed in this pass.

**Planted faults** (`--prove`: eight faults drawn into a copy of the first 11 seconds; each must add a row that the
untouched copy does not have). Furnace **8 of 8**, Nicholas **8 of 8**, Goliath **5 of 5** (its words are read off the
picture; three of the eight faults cannot be asked without a probe file, and the tool says so).

**The two older checks.** `qa_ui_zone.py`, which printed SKIP on every draft before the first pass: Goliath FAIL, 7 to
fix, the same seven rows as `qa_phone.py`; Furnace FAIL, 2 to fix (the opening question, and the caption line
"WOULD NOT BOW", which it now sees because it reads three times a second). `qa_text_size.py`: Furnace **FAIL** (1 fail,
1 warn) and Nicholas **FAIL** (1 fail, 11 warn), each on one caption word under the buttons by its OLD rule (`BOW`,
`TO`); both passed before this pass, when a word was judged once for the whole video. Cana and Daniel: unchanged (1
fail each, as before). The words kit's own sheet of planted faults: FAIL 4 of 4, exactly as before.

**The five patches** (tested in a scratch copy of the tree, which is deleted; nothing under `src/` was changed):
type check with and without the patches: the same four errors, all from the copy itself (files it did not hold), so
the patches add none. `npx tsx tools/qa_words.ts`: 130 checks pass (118 before patch 3). `python tools/qa_opening.py
--self-test`: 19 pass before and after patch 4; `python tools/qa_hook_lab.py`: 24 before and after. Patch 5 on a
six-second cut of Nicholas v5: labels `tv, bt709, bt709, bt709` (they were `pc, bt470bg, unknown, unknown`), each
colour channel moved 0.56 of 255 at most, -14.0 LUFS, true peak -2.3, the audio check passes. All five pass
`git apply --check` on the tree of 2026-12-24.

**A planning animatic through the check** (`out/animatic/bury_v3.mp4`, half size, words read off the picture):
FAIL, 354 to fix, 149 to look at, after nine minutes. That is not a finding about the plan: an animatic carries its own
working notes in the picture (shot numbers, "feel:" lines, timings), and a reader cannot tell them from the words the
video will show. So the whole-video check is NOT a plan-stage tool, and I propose no such step. At plan time use the
phone card, and the one-picture run on the opening still.

**The upload copy** (first pass, unchanged code). `--upload` on Furnace v4. Before: `yuvj420p`, range `pc`, matrix
`bt470bg`, two labels missing. After: `yuv420p`, `tv`, `bt709` three times, the same length, each colour channel
moved 0.58 of 255 at most. `RESULT  upload file: PASS`.

**Grain** (first pass). Three still scenes with 0, 1.5 and 3.5 % grain added by the same recipe as `SceneWrapper`: 0.2
to 0.4 levels of 255 of moving grain are left in every stream whatever was put in; our own file is 1.7 to 2.1 times
bigger at 3.5 %. The grain row of the table above is a sample of four or five still moments: another set of moments
gave 0.46 for Furnace.

**Found by looking and measuring, not by the self-tests.** Five faults in my own check. All are fixed. Faults 1, 3, 4
and 5 have a self-test now; fault 2 has none, because it needs a real dim scene:
1. Frames read at two a second were 0.22 s later than their label (ffmpeg's `fps` filter hands back the LAST frame of
   each slot), so boxes and contrast readings landed on the wrong frame. Fixed in `tools/phone/media.py`.
2. A big, perfectly readable face (head 700 px wide, in a dimmed scene) got a "lines too thin" warning, because the
   measure counted only detail finer than 5 px. The warning now needs the loss at the thing's own scale as well.
3. The scan for words the kit did not draw looked only near the buttons, once a second, and missed the opening question
   two times out of three. It now reads the whole frame. That is how the opening-question finding was made.
4. (second pass) A caption word was thrown away when the same word stood in the caption before it: "TO" of
   "FATHER HAS TO" and "TO" of "KNOW WHO TO" were taken for one text, and only its commoner place was judged. Found
   by measuring all 203 caption lines by hand and missing one in the check's rows. Captions are now judged caption by
   caption. `tools/qa_text_size.py` had the same fault in an older form (one verdict for a word for the whole video).
5. (second pass) The machine reader's box moves a few px from frame to frame, and its size estimate with it (30 to
   35 px for one still label). The check kept only the sightings of the commonest size, so the same still label was
   a failed row in one run and "seen once" in another. Found by comparing a whole run with a run of some seconds.
   A still text read by the machine is now judged on its middle box, from all its sightings.

## THE RULER TEST (optional, about five minutes; it makes the table exact for the owner's own phone)

`python tools/phone_view.py --ruler` writes `out/phone/ruler.mp4`, ten seconds of a numbered grid. Upload it as a
PRIVATE Short, open it in the YouTube app on the iPhone, and take five screenshots (side button and volume up):
1. the Short playing, nothing touched; 2. the same, paused; 3. the same with captions switched on; 4. the same with
the comments open; 5. any other Short that has a long title and a "paid promotion" or "altered content" label.
Then `python tools/phone_view.py --calibrate <screenshot> --device <class> --save` reads the fit, the cut and every
cover off the grid, and every tool uses the measured numbers. One more ten-second test: put the iPhone on silent, open
any Short, and note whether sound plays (nobody has published what the app does).

## HONEST LIMITS, AND WHAT I WOULD DO NEXT

- The cover shapes rest on two published measurements of the app on ONE phone size (6.3 inch, October 2026), plus
  YouTube's pictures, the App Store pictures, its web player measured in a browser and Apple's screen sizes. Every other
  size is the same layout worked out for another screen. The 16:9 iPhone SE, which sets the level the checks fail on
  for the button column (y 828), is one of those: a row that fails only on the SE and mini says so in its own words.
- No screenshot of our own video on the owner's iPhone has been read. The ruler test does that.
- The table was wrong once already (five buttons from YouTube's June pictures; the app had six by October). It will be
  wrong again when the app changes. The tools print a warning from 240 days after the table's date; skill section 10
  says how to bring a new measurement in.
- One of the two measurements draws a cast icon in the top row, the other has none. It is counted in the worst case only.
- The YouTube streams are a stand-in: real stream sizes and rates of measured Shorts, a public encoder. The 720 stand-in
  (1100 kbit/s) is below the two measured Shorts (1364 and 1480), so that rung is judged a little harshly.
- No finished video passes the whole check, because all were built to the old rule. The pass side of the proof is the
  self-test's clean clip and clean stretches of real videos.
- Five faults in my own check were found by looking and measuring, not by its self-tests (PROOF, last part). So the
  crops are part of the check: read them on every draft, and expect that more such faults exist.
- Without a probe file the words are read off the picture: places are true, sizes are estimates, faces are not
  checked, and a word on screen for less than a third of a second can be missed. Goliath hook 7 could only be checked
  that way. The opening question (`HookHeadline`) is read that way in every video until patch 1 is in.
- The five patches are tested as far as I may test them: types, self-tests, one six-second master. None has been
  through a render, a probe run or the golden check, because this task runs none.
- The installed skill is out of date until the staged files are copied over it (TO INSTALL, 1).
- The contrast estimate for the letters is kind on purpose. Only the row "nothing in its box reaches 3 : 1" is a
  failed row. Weak letters over a busy picture can be missed.
- Viewing distance comes from reading studies; nobody has measured it for watching video. The face sizes come from
  studies of photographed faces.
- The whole-video check is of no use on a planning animatic: it reads the animatic's own working notes as words of
  the video (PROOF). At plan time the tools are the phone card and the one-picture run.
- A run of only some seconds (`--from` / `--to`) prints times that count from the start of those seconds. It says
  so in its first line; it is easy to misread.
- Not done, because it would not change a video today: tablets, the TV app's layout, a real upload (the ruler test,
  the grain test, the 4K question).
- Next, in order: (1) copy the skill and correct the three lines; (2) patches 1, 2 and 3, then one probe run to see the
  headline reported; (3) the next new video built with `top={255}` and `maxChars={9} fitWidth={760}`; (4) one render
  test for `--color-space=bt709` and for grain 0; (5) the ruler test whenever the owner has his phone to hand.
