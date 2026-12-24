# 01 HAND-OVER: PHONE TRUTH (task 1 of 5)

VERSION 1, 2026-12-24, written EARLY so it survives a stop. Lines marked `[BUILDING]` are not finished yet; everything
else is measured or read and can be used now. The last version replaces this one.

## FOR THE OWNER

1. Until now we sized and placed everything for the phone from rules of thumb. I checked them against YouTube's own
   pictures of the Shorts player, Google's own ad template, YouTube's web player measured at seven phone sizes, Apple's
   screen sizes, and the standards for how big letters must be.
2. **New: tall phones cut the sides off your video.** A tall iPhone is narrower than your picture. The player zooms the
   video until it fills the height, and about 50 pixels on each side (about 5 % of the width) fall off the screen. On
   tall Android phones it is about 70 pixels. Our rule let words come within 44 pixels of the edge.
3. **New: the buttons on the right reach further in than our rule said** (to about 880 to 900 pixels from the left,
   our rule said 918), **and there are two icons in the top right corner** that no rule covered.
4. **Our rule for the bottom (keep the last 22 % clear) is right**, and on new iPhones it is even a little generous.
   Your caption band (62 to 72 % down) is clear on every phone I modelled. Nothing to change there.
5. **Our letter sizes mostly hold.** Captions, headlines and key words are well above what the reading standards ask.
   The smallest size we allow ("note", 22 pixels) is too small on a small iPhone. I recommend 26.
6. **One of our checks never ran.** The check that looks for words under YouTube's buttons needs a program that is not
   on this PC. It printed "skip" and was shown as a pass on every draft. It now reads the words itself and says so
   loudly when it cannot. `[BUILDING]`
7. **Your finished files carry the wrong colour labels** (an old TV standard, full range, half the labels empty).
   YouTube has to guess, and a wrong guess shifts reds and contrast a little. The fix is one line when the video is
   finished. `[BUILDING: the exact line is being confirmed]`
8. **What is proven and what is not.** Proven: Google's ad template, Apple's screen sizes, the letter-size standards,
   how YouTube's WEB player fits the video. Not proven: that the iPhone APP fits it the same way, and the exact size of
   its buttons. YouTube's own pictures agree with my model, but only a screenshot from a real iPhone settles it.
9. **None of this is shown to raise views.** It makes sure nothing you drew is cut off, covered or too small to read.
10. **What I recommend (no answer needed, these are the defaults I am building to):**
    - Keep words 80 pixels from each side edge (was 44), and out of the top right corner.
    - Raise the smallest allowed text from 22 to 26 pixels.
    - Fix the colour labels on every new video (one line, no visible change on your PC).
    - When you next have a spare five minutes with your iPhone: upload one test clip I made as a private Short and
      take five screenshots (list in "The one test" below). It turns my model into measured fact.

## FILES

New (mine):
- `tools/phone/geometry.py` the phone table: nine iPhone classes and one Android class, the app's bars and buttons in
  points, how the video is fitted, every cover as a rectangle in our 1080 x 1920 frame, the worst case, millimetres per
  pixel, visual angle.
- `tools/phone/eye.py` the eye's maths: WCAG contrast, APCA contrast, contrast under room light and sunlight, size
  floors. Self-test: `python tools/phone/eye.py` (9 checks, all pass).
- `tools/phone/media.py` reads frames and file facts through ffmpeg.
- `tools/phone/ocr.py` finds the words in a finished frame (RapidOCR; falls back to tesseract; says NOT RUN if neither).
- `tools/phone/ytsim.py` re-encodes a video like YouTube's Shorts streams and measures the fine detail that is lost.
- `tools/phone_view.py` `[BUILDING]` the preview tool (`--sheet`, `--mock`, `--youtube`, `--mm`, `--ruler`, `--calibrate`).
- `tools/qa_phone.py` `[BUILDING]` the check for every draft (`--self-test`).
- `.claude/skills/phone-screen/` `[BUILDING]` the skill, its three reference files and the one-page phone card.
- `docs/research/TOPTIER_2026-12/01_raw_C_eye.md` raw research notes, the eye (sections 1 to 4 done, 5 to 13 being added).
- `docs/research/TOPTIER_2026-12/01_raw_B_picture_pipeline.md` `[BUILDING]` raw research notes, YouTube's re-encode.
- `docs/research/TOPTIER_2026-12/01_PHONE_TRUTH_RESEARCH.md` `[BUILDING]` the research report.

Changed (mine): `tools/qa_ui_zone.py` `[BUILDING]`, `tools/qa_text_size.py` `[BUILDING]`.

Commits: listed at the top of the last version.

## FOR THE COORDINATOR (exact text; DRAFT until the last version)

### (a) Block for `CLAUDE.md` (12 lines at most)

```
# ★★ PHONE TRUTH: HOW A SHORT REALLY SITS ON AN iPHONE (Top Tier task 1, 2026-12-24, Christian channel; the tools serve
#   both channels): load `.claude/skills/phone-screen/` before sizing or placing ANY word, face or key prop, and read its
#   one-page PHONE CARD while building a scene. WHAT IS NEW: (1) tall phones FILL the height and CUT THE SIDES: about
#   50 px each side on iPhones, 70 px on tall Androids (measured on YouTube's web player; the iOS app is our best
#   model until the owner's screenshots): words stay 80 px from each side; (2) the button column starts at x 882 to
#   900 (not 918) from y about 1130 down (worst case 770); (3) the search and menu icons cover x over 784, y under 269;
#   (4) the bottom 22 % and the caption band 62 to 72 % were right and stay; (5) one frame pixel is 0.054 mm (16:9 SE)
#   to 0.075 mm (Pro Max): `python tools/phone_view.py --mm 60`. On EVERY draft: `python tools/qa_phone.py <mp4>
#   --probe out/qa/<Comp>_probe.json` (cover, size in mm and minutes of arc, contrast of every text against what is
#   really behind it, detail lost after a YouTube-like re-encode, dark scenes, text speed; self-test `--self-test`) and
#   `python tools/phone_view.py <mp4> --sheet` (the 1-fps sheet with the TRUE cover shapes). HONEST LIMITS: the app's
#   exact button sizes are modelled from YouTube's published pictures, not measured on a phone; nothing here is shown
#   to raise views. Research: docs/research/TOPTIER_2026-12/01_PHONE_TRUTH_RESEARCH.md.
```

### (b) Words that should make the skill router suggest `phone-screen`

phone, iPhone, on a phone, phone screen, how it looks on YouTube, Shorts screen, safe zone, safe area, cut off, cropped,
covered, under the buttons, behind the title, too small, hard to read, hard to see, can't read, readable, legible,
contrast, text size, font size, caption size, how big, millimetres, too dark, washed out, blurry, pixelated, compression,
upload settings, export settings, bitrate, quality on YouTube, colour looks different, grain.
Stage: every "build", "draft" and "check" stage of the Christian channel, and "upload".

### (c) Steps for the build checklist

| Stage | Step | Run | Leaves |
|---|---|---|---|
| plan the picture | P-PHONE: read the phone card; place words and faces inside the true zones | read `.claude/skills/phone-screen/PHONE_CARD.md` | nothing (the animatic review names it) |
| check and finish | E-PHONE-1: the phone check | `python tools/qa_phone.py out/<video>/<draft>.mp4 --probe out/qa/<Comp>_probe.json --name <video>` | `out/phone/<video>/qa_phone.json`, `docs/<video>/phone_check.md` |
| check and finish | E-PHONE-2: look at the sheet with the true cover shapes | `python tools/phone_view.py out/<video>/<draft>.mp4 --sheet` | `out/phone/<video>/sheet.jpg` |
| check and finish | E-PHONE-3: look at the video inside the phone | `python tools/phone_view.py out/<video>/<draft>.mp4 --mock --at <hook second>` | `out/phone/<video>/mock_*.png` |
| package | F-PHONE: master with the right colour labels | the line in section (e) 5 | the final file reports `bt709`, `tv` |

### (d) Rows for `qa_all.py`

| Label | Command | When | Result |
|---|---|---|---|
| `phone` | `python tools/qa_phone.py <video> --probe out/qa/<Comp>_probe.json --quick` (drop `--probe` when there is no probe file) | FULL and FINAL | FAIL = a word cut off by the screen edge or under a button for 0.3 s or more, a word under the size floor, a caption with too little contrast; everything else WARN |
| `UI zones` (exists) | `python tools/qa_ui_zone.py <video>` | FULL and FINAL (unchanged) | now really runs; prints `WARN  NOT RUN` (never a pass) when no text reader is installed |
| `text size` (exists) | `python tools/qa_text_size.py out/qa/<Comp>_probe.json` | unchanged | unchanged exit codes; new WARN rows for the true cover shapes |

Note for `qa_all.py`: call `python`, never `python3`, in anything printed for a person (the tool already swaps it).

### (e) Number changes proposed for files I do not own

1. `src/engine/words/WordsStd.ts` `TEXT_SAFE.left: 44` and `rightAbove: 1080 - 44` -> **80** and **1080 - 80**.
   Evidence: `object-fit: cover` on YouTube's web Shorts player crops 43 of 479 CSS px each side at 393 x 852 (= 97 of
   1080 frame px without a tab bar; 49 px with the app's 83-point bottom bar); the same model gives 46 to 56 px on
   iPhones and 70 px on a 412 x 915 Android. 80 = the worst crop plus 10 px of air. Confidence: strong (web), our guess (iOS app).
2. `TEXT_SAFE.right: 0.85 * 1080` (918) -> **870** below `buttonsFrom`; `buttonsFrom: 0.45 * 1920` (864) may stay (the
   modelled column starts at y 951 on a 16:9 phone and 1098 to 1234 on tall phones; worst case with one more button 767).
   Evidence: the button column is 56 points wide; on a 393-point screen that is x 891 in our frame, 882 on the Android class.
3. New keep-out: **x over 772, y under 281** (the search and menu icons, with 12 px of air). Evidence: YouTube's June 2026
   blog pictures and the App Store picture (icons centred 22 points under the status bar, 25 and 73 points from the right).
4. `MIN_CAP.note: 22` -> **26**. Evidence: ANSI/HFES 100-2007 section 7.2.6.1 ("minimum character height shall be 16
   arc minutes"); measured phone reading distance 36.8 cm (Boccardo 2021, n = 233); on a 6.1 inch iPhone 16 minutes of
   arc at 36 cm is 25.3 frame px. All other floors hold on a 6.1 inch phone (caption 60, headline 54, key 60, verse 34,
   label 30, ref 26).
5. `PHONE.mmPerPx: 65 / 1080` (0.0602) -> a table: **0.054 (16:9 SE), 0.058 (mini), 0.066 (6.1 inch), 0.068 (6.3 inch),
   0.075 (6.9 inch)**; the single number to keep when only one fits: **0.066**. `PHONE.viewCm: 30` -> **33** (measured
   means run 29 to 37 cm for reading; nobody has measured video watching).
6. Mastering scripts (`tools/master_polish.sh` line 12, `tools/finish_video.sh` line 10, whoever owns them): add colour
   labels and limited range. `[BUILDING: the exact flags are being confirmed against YouTube's own page]`. Evidence:
   ffprobe on all three proof finals reports `yuvj420p`, `color_range=pc`, `color_space=bt470bg`, transfer and primaries `unknown`.
7. `tools/qa_opening.py` line 123 `ZONES` and `tools/hook_lab.py` line 88 (task 3's files) hold the old three boxes:
   swap them for `geometry.keepout('worst')` from `tools/phone/geometry.py` (one import), so there is ONE table.

## RULES THAT LOSE (old lines to mark with a pointer to the skill)

- `CLAUDE.md`, "Safe zones: faces, captions and important things above y=1536 (bottom 20%) and left of x≈940." (the
  older Format section) -> loses to the phone card (left of x 870 beside the buttons; bottom 22 % stays).
- `CLAUDE.md` VIRAL POLISH block and `.claude/skills/viral-polish/SKILL.md` section 3, "nothing important in the bottom
  22 % or right 15 %" -> the bottom 22 % stays; "right 15 %" becomes "right of x 870 below y 770" plus the top right corner
  plus 80 px at each side for words.
- `CLAUDE.md` WORDS ON SCREEN block, "a phone shows 1080 px as 65 mm" and "44 px from the sides" -> 58 to 73 mm of
  screen showing 968 to 1080 of our pixels; 80 px.
- `tools/qa_ui_zone.py` "SKIP UI-zone check: tesseract is not installed" (exit 0) -> a loud `WARN  NOT RUN`.
- `docs/research/ULTRA_2026-12/25_WORDS_BUILD.md` limit 3 "Contrast against the background is not measured" -> measured
  by `tools/qa_phone.py`. `[BUILDING]`

## DOWNLOADS

| What | Version | From | Size | Why |
|---|---|---|---|---|
| `rapidocr-onnxruntime` (Python package) | 1.2.3 | PyPI (`python -m pip install rapidocr-onnxruntime`) | about 15 MB with its three text models inside | to find the words in a finished frame: the old check needed `tesseract`, which is not on this PC |
| pulled in by it: `opencv-python` 5.1.0.95, `Shapely` 2.2.0, `pyclipper` 1.4.0, `six` 1.17.0 | as listed | PyPI | about 45 MB together | needed by the package above |

Nothing else was installed. Web pictures used as evidence (Google's ad template, YouTube's blog pictures) are in the
session's scratch folder, not in the project and not in git.

## PROOF

- `python tools/phone/eye.py`: 9 of 9 pass (WCAG black on white = 21.0; APCA black on white = Lc 106.04; 16 minutes of arc
  at 30 cm = 1.396 mm).
- `python tools/phone/geometry.py` prints the table (10 device classes). Spot check by hand: iPhone 15, 393 x 852 points,
  bottom bar 83 points -> scale 769 / 1920 = 0.4005 points per pixel -> 49.4 px cropped each side. Matches.
- The text reader read real frames: Goliath at 12 s "DAY 2", "MORNING AND EVENING", "FORTY DAYS"; Nicholas at 20 s "A SECOND BAG".
- First re-encode of `out/nicholas/nicholas_v5_final.mp4` (one frame at 20 s): fine detail kept 98 % at 1080, 81 % at 720,
  62 % at 480 high. Preliminary: the bitrates are still being confirmed.
- `[BUILDING]` the self-tests of both tools and the three-video proof.

## THE ONE TEST THAT TURNS THE MODEL INTO FACT (optional, about five minutes)

`python tools/phone_view.py --ruler` makes `out/phone/ruler.mp4`, a 10-second test picture with a numbered grid. Upload
it as a PRIVATE Short, open it in the YouTube app on the iPhone, and take these screenshots (side button + volume up):
1. the Short playing, nothing touched;
2. the same, paused (tap once);
3. the same with captions switched on (three dots, Captions);
4. the same with the comments open;
5. any OTHER Short that has a long title and a "Includes paid promotion" or "Altered or synthetic content" label.
Send them with the iPhone model. Then `python tools/phone_view.py --calibrate <screenshot> --device <class>` reads the
numbers off the grid and every tool uses them.

## HONEST LIMITS AND WHAT I WOULD DO NEXT

- The iOS app's fit and button sizes are a MODEL (YouTube's published pictures + the web player + point sizes). The side
  crop is the most important guess; the model is the safe case (if the app shows the whole picture instead, every cover
  is smaller than we allow for).
- The re-encode is a stand-in: YouTube's encoder settings are not public.
- Nobody has measured how far away people hold a phone to watch video; the distances are from reading studies.
- `[BUILDING]` the rest.
