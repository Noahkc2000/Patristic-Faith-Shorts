# 01 HAND-OVER: PHONE TRUTH (task 1 of 5)

Final version, 2026-12-24. It replaces version 1 (commit `cededa7`). Research: `01_PHONE_TRUTH_RESEARCH.md`.

## FOR THE OWNER

1. I found out, with sources, how your video really sits on an iPhone in the YouTube app, and built a check that
   measures it on every draft. No finished video was changed or rendered again.
2. **Tall phones cut the sides off.** About 50 pixels fall off each side on iPhones, 70 on tall Android phones. Our
   rule let words come within 44 pixels of the edge.
3. **Two small icons sit in the top right corner** (search and a menu). No rule of ours covered it. In all three videos
   I checked, the search icon is drawn on the last letters of the opening question. Nicholas has eight more labels there.
4. **The buttons on the right reach further in than our rule said.** A caption line wider than 660 pixels reaches them.
5. **Right all along:** keep the bottom 22 % clear, and the height of the caption band. Letter sizes too, except the two
   smallest kinds (I recommend note 22 to 26 pixels, label 30 to 32).
6. **One of our checks never ran.** It printed "skip" and was shown as a pass on every draft. It runs now.
7. **Your files carry the wrong colour labels**, so YouTube has to guess. `python tools/phone_view.py <final.mp4> --upload`
   writes a copy with the right ones and no visible change. Upload that copy.
8. **Your captions stand out about 17 to 1 from the real picture behind them** (the standard asks 4.5 to 1). The weakest
   words we draw are the thin red reference line on the verse card.
9. **Film grain does not reach the phone.** After a stream like YouTube's the picture is the same with it and without
   it. It only doubles your file. I recommend leaving it out of new videos.
10. **Not proven:** the buttons' exact place comes from YouTube's own pictures, not from your phone. And nothing here is
    shown to raise views. It makes sure that what you drew can be seen and read.

**What I recommend (already the defaults I built to; you need answer nothing):**
- Do not render old videos again. New videos follow the one-page phone card. Keep titles to one line.
- In YouTube Studio on a computer: Settings, Channel, Advanced settings: untick the two "enhance" options, Save.
- When you have five spare minutes with your iPhone: the ruler test at the end of this page makes my model exact.
- **One picture:** `out/phone/owner/opening_question_on_iphone.png`, your three opening questions inside an iPhone. The
  whole map: `.claude/skills/phone-screen/references/geometry.svg` in a browser (blue = our old rule, red = every iPhone).

## FILES

New:
- `tools/phone_view.py` the preview tool: `--sheet`, `--mock` (`--clip`), `--youtube`, `--mm`, `--table`, `--diagram`,
  `--svg`, `--grain`, `--upload`, `--ruler`, `--calibrate`, `--self-test` (38 checks).
- `tools/qa_phone.py` the check for every draft: `--probe`, `--name`, `--quick`, `--from` / `--to` (only some seconds, for
  a range that was rendered again), `--prove`, `--self-test` (41 checks).
- `tools/phone/geometry.py` the phone table: ten device classes, the app's furniture in points, the fit, every cover
  as a rectangle in our frame, three levels (`modern`, `iphones`, `worst`), millimetres per pixel, visual angle.
- `tools/phone/eye.py` contrast (WCAG and APCA), contrast under room light, shade and sun, the size floors.
- `tools/phone/media.py` frames and file facts through ffmpeg; the tested colour chain (`TO_709`, `X264_709`).
- `tools/phone/ocr.py` reads words off a finished frame (RapidOCR; tesseract if present; says NOT RUN if neither).
- `tools/phone/ytsim.py` YouTube-like streams (sizes and rates from measured Shorts), detail kept, the grain measure.
- `tools/phone/mock.py` the drawings: the phone with the app's furniture, the cover diagram, the SVG.
- `tools/phone/checks.py` the engine of the three checks.
- `.claude/skills/phone-screen/SKILL.md`, `PHONE_CARD.md`, `references/GEOMETRY.md`, `references/geometry.svg`,
  `references/PIPELINE.md`, `references/EYE.md`.
- `docs/research/TOPTIER_2026-12/01_PHONE_TRUTH_RESEARCH.md`, this file, and the two raw note files
  `01_raw_B_picture_pipeline.md`, `01_raw_C_eye.md`.

Changed (assigned to this task by the plan):
- `tools/qa_ui_zone.py` rewritten: the same command line, the true cover shapes, a reader that needs no install, and
  `WARN  NOT RUN` instead of a silent skip.
- `tools/qa_text_size.py` every old check and exit code kept; new `PHONE` warning rows (a text the old zones pass and the
  true shapes cover; texts between the kit floor and the phone floor); `--say` prints millimetres on two phones;
  `PHONE_STRICT=1` turns the new rows into failed rows.

Commits (on `main`, nothing pushed): `cededa7` the first hand-over, the phone table, the eye maths, the re-encode
stand-in · `52f7f3b` the two tools, the engine of the checks, the two older checks, the skill, the research report ·
and the commit that carries this file (its hash is in the session's last message).

## FOR THE COORDINATOR (exact text, ready to paste)

### (a) Block for `CLAUDE.md` (12 lines)

```
# ★★ PHONE TRUTH: HOW A SHORT REALLY SITS ON AN iPHONE (Top Tier task 1, 2026-12-24, both channels): load
#   `.claude/skills/phone-screen/` before sizing or placing ANY word, face or key prop; its one-page PHONE_CARD.md is the
#   working sheet. NEW FACTS: tall phones FILL the height and CUT 46 to 56 px off each side (70 on tall Androids); the
#   search and menu icons cover the top right corner; the button column starts at x 882 to 900, not 918. So: words between
#   x 90 and 990, below y 170, above y 1492; left of x 870 from y 755 down; nothing right of x 798 above y 248 (a
#   full-width hook headline starts at y 250: three finished videos end their opening question under the search icon);
#   a centred caption line 660 px wide at most. The bottom 22 % and the caption band (62 to 72 %) were right and stay.
#   One frame pixel is 0.054 mm (SE) to 0.075 mm (Pro Max). Floors for capitals: caption 48 px (keep the kit's 60),
#   label 32, note 26; a face that must be read is a head 110 px wide or more; ink lines 4 px. EVERY DRAFT: `python
#   tools/qa_phone.py <mp4> --probe out/qa/<Comp>_probe.json --name <video>` (LOOK at the crops it writes) and `python
#   tools/phone_view.py <mp4> --sheet`. BEFORE UPLOAD: `python tools/phone_view.py <final.mp4> --upload`. LIMITS: the
#   app's buttons are modelled from YouTube's own pictures, not measured on a phone; nothing here is shown to raise views.
```

### (b) Words that should make the skill router suggest `phone-screen`

phone, iPhone, on a phone, phone screen, Shorts screen, how it looks on YouTube, safe zone, safe area, cut off, cropped,
covered, under the buttons, behind the title, too small, hard to read, hard to see, can't read, readable, legible,
contrast, text size, font size, caption size, how big, millimetres, too dark, washed out, blurry, pixelated,
compression, bitrate, upload settings, export settings, quality on YouTube, colour looks different, grain.
Stages: plan the picture, build, check and finish, package (upload), for both channels.

### (c) Steps for the build checklist

| Stage | Step | Run | Leaves |
|---|---|---|---|
| plan the picture | PH0: place words, faces and key props by the phone card | read `.claude/skills/phone-screen/PHONE_CARD.md` | nothing (LOOK) |
| check and finish | PH1: the phone check, then look at its crops | `python tools/qa_phone.py out/<video>/<draft>.mp4 --probe out/qa/<Comp>_probe.json --name <video>` | `docs/<video>/phone_check.md`, `out/phone/<draft>/qa_phone.json`, `qa_phone_crops.jpg` |
| check and finish | PH2: the sheet with the true cover shapes, and the frame inside three phones | `python tools/phone_view.py out/<video>/<draft>.mp4 --sheet` and `--mock --at <hook second>` | `out/phone/<draft>/sheet.jpg`, `mock_*.png` (LOOK) |
| package | PH3: the upload copy | `python tools/phone_view.py out/<video>/<final>.mp4 --upload` | `<final>_upload.mp4`; the tool prints `RESULT  upload file: PASS` |

DONE test for PH1: `docs/<video>/phone_check.md` exists and the line under `## Result` starts with `PASSED` (a draft with
rows to fix says `NOT PASSED: N to fix`). For PH3: the `_upload.mp4` exists. After a range was rendered again:
`python tools/qa_phone.py <mp4> --probe ... --from <s> --to <s>` checks only those seconds.

### (d) Rows for `qa_all.py`

| Label | Command | When | Result |
|---|---|---|---|
| `phone` | `python tools/qa_phone.py <video> --probe out/qa/<Comp>_probe.json --quick` (leave `--probe` out when there is no probe file) | FULL and FINAL | exit 1 and lines starting `FAIL` = half a letter under a cover or off the screen on an iPhone, a kit text under its size floor, a text whose box holds no contrast of 3:1, a text moving two stroke widths a frame, a second of near black. Lines starting `WARN` = to look at. About 3 to 4 minutes with `--quick` |
| `UI zones` (exists) | `python tools/qa_ui_zone.py <video>` | unchanged | it really runs now. It will FAIL drafts built to the old rule: that is the check working. `WARN  NOT RUN` when no reader is installed |
| `text size` (exists) | `python tools/qa_text_size.py out/qa/<Comp>_probe.json` | unchanged | old exit codes; new `WARN  PHONE` rows |

The summary line of each tool starts with `RESULT`, so the word FAIL in it is not counted twice. A part that could not
run prints `WARN  NOT RUN ...` with exit 0: please show such a row as NOT RUN, never as a pass.
`qa_phone.py` already covers what `qa_ui_zone.py` checks, and more surely (it knows the kit's words from the probe file;
`qa_ui_zone.py` only reads the picture): when `phone` is in, `UI zones` can be dropped (one row less).

### (e) Number changes proposed for files I do not own

Picture for all of them: `.claude/skills/phone-screen/references/geometry.svg` (old rule in blue, true shapes in red and
orange). Before and after on a real frame: `python tools/phone_view.py out/nicholas/nicholas_v5_final.mp4 --mock --at 5.2`.

1. `src/engine/words/WordsStd.ts`, `TEXT_SAFE.left: 44` -> **90**, `rightAbove: 1080 - 44` -> **1080 - 90**.
   Evidence: YouTube's web player fits with `object-fit: cover` (measured at seven phone sizes); with the app's tab bar
   that cuts 46 to 56 px a side on iPhones and 70 px on a 20:9 Android; 90 = 70 + 20 px of air. Strong for the web
   player, our guess for the app (the careful case).
2. `TEXT_SAFE.right: 0.85 * 1080` (918) -> **870**; `buttonsFrom: 0.45 * 1920` (864) -> **755**.
   Evidence: the button column's labels reach 51.5 points in from the right edge (App Store picture of the app, 6.5
   inch): x 886 to 901 on iPhones, 882 on the Android class; 870 = 882 minus 12 px of air. 864 already clears every iPhone with
   the usual five buttons (they start at y 951 on a 16:9 iPhone); 755 also clears a sixth button.
3. NEW in `TEXT_SAFE`: a top right keep-out, **x over 798 and y under 248** (bare shape x 810, y 236).
   Evidence: the search and menu glyphs in YouTube's June 2026 player pictures and the App Store picture (centred 22
   points under the clock strip, 25 and 73 points from the right edge). Eight texts of Nicholas v5 are under it.
4. `MIN_CAP.note: 22` -> **26**, `MIN_CAP.label: 30` -> **32**.
   Evidence: ANSI/HFES 100-2007 asks 16 minutes of arc at least and 20 to 22 for comfort; at 36 cm on a 6.1 inch iPhone
   and at 30 cm on an iPhone SE that is 25.3 to 25.8 px (note) and 31.6 to 32.3 px (label). The other floors stand.
5. `PHONE.mmPerPx: 65 / 1080` (0.0602) -> **0.066** (the 6.1 inch class), with the table in a comment: 0.054 SE, 0.058
   mini, 0.066 6.1 inch, 0.068 6.3 inch, 0.075 6.9 inch. `PHONE.viewCm: 30` -> **33** (reading studies: means 29 to 37 cm).
6. Captions (`LampCaptions`): a centred line is **660 px wide at most** (the clear band is x 90 to 870; a line centred
   on x 540 may reach 330 px to each side). Evidence: Furnace "BOW" 44 px under the column, Goliath two lines 62 px,
   Nicholas six caption words within 12 px of it. Alternative with the same effect: centre captions on x 480 and allow 780 px.
7. The verse card's reference line (`VerseCard`, role `ref`): thin dark red capitals of 26 px measure 2.8:1 once the
   picture is softened as a small stream softens it (the colours themselves are 6:1). Make it bolder, or 30 px.
8. `readTime` in the words standard: add a floor of **0.8 s** (Netflix's minimum for a subtitle is 5/6 s). A suggestion.
9. Mastering (`tools/master_polish.sh` line 12, and the same idea in `tools/finish_video.sh` line 10). Either add the
   package step PH3 (tested, nothing else changes), or fold the chain into the master and save one encode. Line 12 becomes:
   ```
     -vf "scale=out_color_matrix=bt709:out_range=tv:flags=bicubic+accurate_rnd+full_chroma_int+full_chroma_inp,format=yuv420p,setparams=colorspace=bt709:color_primaries=bt709:color_trc=bt709:range=tv" \
     -c:v libx264 -crf 18 -preset medium -x264-params colorprim=bt709:transfer=bt709:colormatrix=bt709:range=tv -c:a aac -b:a 192k -movflags +faststart "$OUT"
   ```
   Tested on three seconds of Nicholas v5: sound kept, labels `tv, bt709, bt709, bt709`, each colour channel moved
   0.6 of 255 at most. Evidence: ffprobe on all three finals reports `yuvj420p`, range `pc`, matrix `bt470bg`, transfer
   and primaries unknown; YouTube's upload page asks for BT.709. Both scripts also call `python3`, which is the Store
   stub on this PC (lines 9 and 14 of `master_polish.sh`, lines 7 and 9 of `finish_video.sh`).
10. Remotion: `--color-space=bt709` on the render would make the frames right at the source. NOT tested by me (this task
    runs no renders): worth one test by whoever renders next, with `python tools/phone_view.py <render.mp4> --upload`
    saying "already carries the right labels" as the pass.
11. `tools/qa_opening.py` (`ZONES`) and `tools/hook_lab.py` hold the old three boxes. One import gives them the table:
    `from phone import geometry as G; G.keepout('iphones')` (run from `tools/`). Then there is ONE source of the numbers.
12. `src/engine/HookHeadline.tsx` (the opening question of every recent video). Two things. (1) Its first line ends
    under the search icon in all three videos checked: "WHY DOES SANTA", "HOW DID ONE STONE" and "WHAT DID THE" each
    run to about x 900 at y 188 to 264 (`top={168}`); the icon box is x over 810, y under 236. Start the headline at
    **y 250**, or break the line so it ends left of x 798. (2) It sends no `TEXTPROBE` report, so the most important
    words of a video are invisible to `qa_text_size.py`, and `qa_phone.py` can only read them off the picture (the
    probe of Furnace holds no text in frames 0 to 9). Let it report like a kit text (role `headline`), or draw
    opening questions with the kit's own headline.
13. Film grain (`SceneWrapper grain`, default 0.035). Measured on a stand-in, three still scenes: 1.1 to 1.4 levels of
    255 put in, 0.7 to 0.9 left after our two encodes, 0.2 to 0.4 left in every YouTube-like stream, **the same as with
    no grain**; our file 1.7 to 2.1 times bigger; detail kept in words and faces unchanged. Candidate: new Shorts pass
    `grain={0}` (the default stays, finished videos are untouched). First ONE render test, because the real grain's
    strength was worked out from the code, not rendered: one shot at `grain={0}` and at the default, then
    `python tools/phone_view.py <clip> --grain`. Table: `.claude/skills/phone-screen/references/PIPELINE.md` 4.1.

## RULES THAT LOSE (mark the old line with a pointer to the skill; change nothing silently)

- `CLAUDE.md`, older Format section: "Safe zones: faces, captions and important things above y=1536 (bottom 20%) and left
  of x≈940." -> the phone card (bottom 22 % stays; left of x 870 beside the buttons).
- `CLAUDE.md` VIRAL POLISH block and `.claude/skills/viral-polish/SKILL.md` section 3: "nothing important in the bottom
  22 % or right 15 %" -> the bottom 22 % stays; "right 15 %" becomes "right of x 870 from y 755 down", plus the top
  right corner (x over 798, y under 248), plus 90 px at each side for words.
- `CLAUDE.md` WORDS ON SCREEN block: "a phone shows 1080 px as 65 mm", "44 px from the sides", "the top 8 %" -> a 6.1 inch
  iPhone shows 982 of the 1080 px across 65 mm (one px = 0.066 mm); 90 px; y 170 and the corner.
- `CLAUDE.md` Cana v5 note (1): "YouTube's cover zones drawn on (top 8 %, bottom 22 %, the right 15 % below mid-height)"
  -> `python tools/phone_view.py <mp4> --sheet` draws the true shapes.
- `tools/qa_ui_zone.py`: "SKIP UI-zone check: tesseract is not installed" (exit 0, shown as a pass) -> `WARN  NOT RUN`.
- `docs/research/ULTRA_2026-12/25_WORDS_BUILD.md` section 7, limit "contrast is not measured" -> measured by
  `tools/qa_phone.py` against the real picture.
- The cinematic rule "3.5 % grain on every scene" (`CLAUDE.md` CINEMATIC block, `SceneWrapper`) -> it does not reach
  the phone; see (e) 13. Not a fault in any finished video.
- Two lines of my own raw notes assumed that a phone shows the whole width of a 9:16 video. Both files carry a pointer
  to section A1 of the research report, which measured the opposite.

## DOWNLOADS

| What | Version | From | Size | Why |
|---|---|---|---|---|
| `rapidocr-onnxruntime` (Python package) | 1.2.3 | PyPI: `python -m pip install rapidocr-onnxruntime` | about 15 MB, its three text models inside | to read the words in a finished frame: the old check needed `tesseract`, which is not on this PC |
| pulled in by it: `opencv-python` 5.1.0.95, `Shapely` 2.2.0, `pyclipper` 1.4.0, `six` 1.17.0 | as listed | PyPI | about 45 MB together | needed by the package above |

Nothing else was installed, nothing was signed up for, no setting of the PC was changed. Web pictures used as evidence
(Google's ad template, YouTube's blog pictures, the App Store pictures) were read in the session's scratch folder; none
is in the project or in git. All test output is under `out/phone/` (never committed).

## PROOF

All of it ran on this PC (Windows) on 2026-12-24 with the committed code. Logs: `out/phone/logs3/` (not in git).

**Self-tests.** `python tools/qa_phone.py --self-test`: **41 of 41** checks pass. `python tools/phone_view.py --self-test`:
**38 of 38**.

**The three finished videos, whole.** None passes. All three were built to the old rule, and every failed row is a word
under a shape the old rule did not have, or past an edge it allowed.

| | Nicholas v5 | Furnace v4 | Goliath hook 7 |
|---|---|---|---|
| words taken from | the probe file | the probe file | the picture (its probe holds no kit text) |
| result | 9 to fix, 11 to look at | 2 to fix, 14 to look at | 4 to fix, 21 to look at |
| contrast against the real picture, typical (weakest): key words | 12.5 (9.5) | 11.4 (8.0) | 11.7 (one text) |
| captions | 16.7 (12.1) | 17.4 (11.9) | 12.7 (3.8) |
| labels | 9.6 (6.3) | 13.1 (6.9) | 11.6 (1.8) |
| verse card: text / reference line / note | 11.2 / 2.8 / 4.2 | 4.2 / 2.8 / 4.3 | none |
| smallest capitals: caption / label / note | 62 / 32 / 22 px | 62 / 36 / 22 px | about 46 / about 20 px / none |
| a head in the picture | 41.2 of 45.9 s, typically 415 px (28 mm) | 38.2 of 47.8 s, typically 363 px (24 mm) | 44.9 of 50.1 s, typically 425 px (28 mm) |
| seconds with no head over 110 px | 1.2 | 0.0 | 5.8 |
| bright parts of the picture (1 = white) | 0.29 | 0.57 | 0.48 |
| fine detail kept in the words, 720 / 608 stream | 87 % / 80 % | 88 % / 80 % | 91 % / 83 % |
| fine detail kept in the faces, 720 / 608 stream | 90 % / 71 % | 95 % / 85 % | 91 % / 80 % |
| fastest word while it is read | 0.4 px a frame | 2.0 px a frame | not measured (no probe) |
| moving grain in our file (levels of 255) | 0.43 | 0.46 | 0.55 |
| our file | 4.8 Mbit/s | 5.7 Mbit/s | 10.5 Mbit/s |

To fix. Each one was looked at in the crops the tool writes; each shows the word where the tool says it is:
- **All three:** the first line of the opening question ends under the search icon: "WHY DOES SANTA" (60 px deep, 2.5 s),
  "WHAT DID THE" (48 px, 1.5 s), "HOW DID ONE STONE" (56 px, 2.0 s). Half a letter is about 20 px.
- **Nicholas:** eight more texts under the same two icons: FOR THE SURPRISE? 0.9 s, SANTA CLAUS 0.6 s, SINTERKLAAS 0.4 s,
  SAINT NICHOLAS 2.4 s, THREE DAUGHTERS 1.1 s, NIGHT 1, 2 and 3 for 0.6, 1.1 and 2.7 s.
- **Furnace:** the caption word BOW, 44 px under the button column for 0.9 s.
- **Goliath:** two caption lines 64 px under the button column (1.5 s and 1.0 s), and the label GOLIATH'S GEAR 14 px off
  the left edge for 1.0 s.

**Clean stretches of the same videos pass** (`--from` / `--to` check only some seconds). Furnace from 13.8 s to its end
(34 of 48 s): **PASS**, 0 to fix, 13 to look at. Nicholas from 29.7 s to its end (16 s): **PASS**, 0 to fix, 7 to look at.
Goliath 8.8 to 28.2 s: 1 to fix, the label 1 SAMUEL 17:40, 14 px off the left edge (half a letter is 12). The whole-video
run saw that label once and gave a warning: without a probe file the reader looks twice a second, so a label that is up
for one second can fall either way.

**Planted faults** (`--prove`: eight faults drawn into a copy of the first 11 seconds; each must add a row that the
untouched copy does not have). Furnace **8 of 8**, Nicholas **8 of 8**, Goliath **5 of 5** (its words are read off the
picture; three of the eight faults cannot be asked without a probe file, and the tool says so).

**The two older checks.** `qa_ui_zone.py`, which printed SKIP on every draft before: Goliath FAIL (4 to fix), Furnace
FAIL (1 to fix, the opening question). `qa_text_size.py`: Furnace PASS (0 fail, 1 warn), Nicholas PASS (0 fail, 11 warn:
the new PHONE rows), the words kit's own sheet of planted faults FAIL 4 of 4, exactly as before my change.

**The upload copy.** `--upload` on Furnace v4. Before: `yuvj420p`, range `pc`, matrix `bt470bg`, two labels missing.
After: `yuv420p`, `tv`, `bt709` three times, the same length, each colour channel moved 0.58 of 255 at most.
`RESULT  upload file: PASS`. The proposed master line gives the same labels on three seconds of Nicholas.

**Grain.** Three still scenes with 0, 1.5 and 3.5 % grain added by the same recipe as `SceneWrapper`: 0.2 to 0.4 levels
of 255 of moving grain are left in every stream whatever was put in; our own file is 1.7 to 2.1 times bigger at 3.5 %.

**Found by looking at the crops, not by the self-tests.** Three faults in my own check. All are fixed:
1. Frames read at two a second were 0.22 s later than their label (ffmpeg's `fps` filter hands back the LAST frame of
   each slot), so boxes and contrast readings landed on the wrong frame. Fixed in `tools/phone/media.py`; a self-test
   now proves the frame is the one on show at its label.
2. A big, perfectly readable face (head 700 px wide, in a dimmed scene) got a "lines too thin" warning, because the
   measure counted only detail finer than 5 px. The warning now needs the loss at the thing's own scale as well.
3. The scan for words the kit did not draw looked only near the buttons, once a second, and missed the opening question
   two times out of three. It now reads the whole frame, twice a second in the first three seconds. That is how the
   opening-question finding was made.

## THE RULER TEST (optional, about five minutes; it turns the model into fact for one phone)

`python tools/phone_view.py --ruler` writes `out/phone/ruler.mp4`, ten seconds of a numbered grid. Upload it as a
PRIVATE Short, open it in the YouTube app on the iPhone, and take five screenshots (side button and volume up):
1. the Short playing, nothing touched; 2. the same, paused; 3. the same with captions switched on; 4. the same with
the comments open; 5. any other Short that has a long title and a "paid promotion" or "altered content" label.
Then `python tools/phone_view.py --calibrate <screenshot> --device <class> --save` reads the fit, the cut and every
cover off the grid, and every tool uses the measured numbers. One more ten-second test: put the iPhone on silent, open
any Short, and note whether sound plays (nobody has published what the app does).

## HONEST LIMITS, AND WHAT I WOULD DO NEXT

- The cover shapes are a model: YouTube's published pictures of the June 2026 player, the App Store pictures, its web
  player measured in a browser, Apple's screen sizes. The side cut is the most important guess, and it is the careful
  case: if the app shows the whole width, every cover is smaller than we allow for.
- The YouTube streams are a stand-in: real stream sizes and rates of measured Shorts, a public encoder. The 720 stand-in
  (1100 kbit/s) is below the two measured Shorts (1364 and 1480), so that rung is judged a little harshly.
- No finished video passes the whole check, because all three were built to the old rule. The pass side of the proof
  is the self-test's clean clip and two clean stretches of real videos (34 s of Furnace, 16 s of Nicholas).
- Three faults in my own check were found only by looking at its crops (PROOF, last part). The self-tests did not
  catch them. So the crops are part of the check: read them on every draft, and expect that more such faults exist.
- Without a probe file the words are read off the picture, twice a second: places are true, sizes are estimates,
  faces are not checked, and a label that is up for one second can be a warning in one run and a failed row in
  another. Goliath hook 7 could only be checked that way. The opening question (`HookHeadline`) is read that way in
  every video, because it sends no report to the probe: see (e) 12.
- The contrast estimate for the letters is kind on purpose. Only the row "nothing in its box reaches 3:1" is a failed
  row. Weak letters over a busy picture can be missed; the crops are there to be looked at.
- Viewing distance comes from reading studies; nobody has measured it for watching video. The face sizes come from
  studies of photographed faces.
- Not done: a real upload (the ruler test, the grain test, the 4K question), tablets, the TV app's layout.
- Next, in order: (1) the ruler test; (2) the words standard takes the numbers of (e) and `PHONE_STRICT=1` goes on;
  (3) one render test for `--color-space=bt709` and for grain 0; (4) `qa_opening.py` and `hook_lab.py` import the table.
