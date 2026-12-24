---
name: phone-screen
description: BOTH channels, every video, every thumbnail-free surface of the PLAYER. How a 1080 x 1920 Short really sits on an iPhone in the YouTube app, with numbers: what the app covers and what tall phones cut off, how many millimetres a pixel is, the smallest word, face, prop and ink line that can be seen at arm's length, what contrast survives a bright room, how fast words may move, what YouTube's re-encode takes away, and the right upload file. Load it before sizing or placing ANY word, face, key prop or caption, before choosing a text colour, when planning a dark scene, when a draft is checked, and before every upload. Triggers: phone, iPhone, on a phone, Shorts screen, safe zone, safe area, cut off, cropped, covered, under the buttons, behind the title, too small, hard to read, hard to see, readable, legible, contrast, text size, caption size, how big, millimetres, too dark, washed out, blurry, pixelated, compression, bitrate, upload settings, export settings, colour looks different, grain. Tools: tools/phone_view.py (sheet, mock, youtube, mm, table, diagram, upload, ruler, calibrate), tools/qa_phone.py (the check for every draft), tools/qa_ui_zone.py, tools/qa_text_size.py. Not for thumbnails and the feed tiles (tools/thumb_lab.py owns those).
---

# PHONE SCREEN: how a Short really sits on an iPhone in the YouTube app

Owner, 2026-12-24: "understand and know in and out how the videos will look on the iPhone on youtube shorts to know how
to size it properly and how to animate and put text in the video while keeping in mind what and what wont make it hard
to see those things."

## What to do (ten lines)

1. Open `PHONE_CARD.md` while you plan or build a scene. It is one page: where, how big, contrast, motion, dark, stream.
2. Place words between x 90 and x 990, below y 170, above y 1492; left of x 870 from y 755 down; out of the top right
   corner (right of x 798 above y 248: a full-width opening question starts at y 250). Faces and key props too.
3. Size by the eye, not by the monitor: caption 48 px capitals or more, label 32, note 26; a face that must be read is a
   head 110 px wide or more; ink lines 4 px or more. `python tools/phone_view.py --mm <px>` gives millimetres.
4. Letters stand out 4.5 : 1 or more from what touches them, and one of the two colours is light.
5. Words are read at rest. Dark scenes keep their brightest parts over sRGB 56.
6. On every draft: `python tools/qa_phone.py <mp4> --probe out/qa/<Comp>_probe.json`. Fix every failed row. Then LOOK at
   `qa_phone_crops.jpg` (the tool prints its path): a row is real only when you have seen it.
7. On every draft: `python tools/phone_view.py <mp4> --sheet` and `--mock --at <hook second>`: the true cover shapes
   over one frame a second, and the frame inside three phones.
8. Before upload: `python tools/phone_view.py <final.mp4> --upload` writes the file with the colour labels YouTube asks for.
9. A check that could not run prints `WARN  NOT RUN`. That is never a pass: install the reader or make the probe file.
10. Say what is measured and what is craft. Nothing in this skill is shown to raise views.

Files: `PHONE_CARD.md` (one page) · `references/GEOMETRY.md` + `references/geometry.svg` (the cover table and its
picture) · `references/PIPELINE.md` (YouTube's re-encode, colour, upload) · `references/EYE.md` (size, contrast, motion,
time, with every source). Research report: `docs/research/TOPTIER_2026-12/01_PHONE_TRUTH_RESEARCH.md`.

---

## 1. The one fact: the app FILLS the screen and cuts what sticks out

The player area is the full width of the screen, from the top of the screen down to the tab bar. A 9:16 video is scaled
to FILL it.

- Every iPhone since the iPhone X is taller than 9:16 even after the tab bar is taken off. The video fills the HEIGHT and
  **46 to 56 of our pixels are cut from each side** (70 on a tall Android).
- An old 16:9 iPhone (SE 2 and 3, iPhone 8) is shorter. The video fills the WIDTH and about 70 px are cut top and bottom.

So one frame pixel is not one size. On a 6.1 inch iPhone it is 0.066 mm, on an SE 0.054 mm, on a Pro Max 0.075 mm.
The old line "a phone shows 1080 px as 65 mm" is true for one phone class only, and that phone shows 982 of the 1080.

How sure: measured on YouTube's mobile web player (certain); the same on the app by YouTube's own pictures (strong);
not yet seen on a real iPhone with our own video. If the app does NOT cut the sides, every cover is smaller than we
allow for: the model is the safe case. `references/GEOMETRY.md` section 6 holds the five-minute test that settles it.

## 2. What is drawn over the picture

Seven things, top to bottom (table with every phone class: `references/GEOMETRY.md` section 3):

| Cover | Where (every iPhone, bare shape) | Worst case |
|---|---|---|
| clock, notch or Dynamic Island | y < 158 | the same |
| search icon and three dots | x > 810 and y < 236 | plus a back arrow, x < 152 and y < 236 |
| left and right edge of the glass | 56 px each side | 70 px |
| button column: heart, comments, share, Remix, sound tile | x > 886 from y 951 | x > 882 from y 767 |
| channel name, Subscribe, title, sound row | below y 1504 | below y 1337 (two-line title and a label row on a 16:9 iPhone) |
| progress line | the last 8 px above the tab bar | the same |
| two dark gradients | above about y 330 and below about y 1470 (y 1330 on a 16:9 iPhone), weak at their inner edge | the same |

Build to the shapes plus a little air (12 px; 20 px at the glass edge): the numbers of "What to do" line 2.

Three levels, used by every tool:
- `modern`: tall iPhones since 2020 with a one-line title. What most viewers see.
- `iphones`: every iPhone class with a one-line title. **Half a letter inside a bare shape of this level is a failed row.**
- `worst`: every phone in the table with the busiest interface. A warning.

What follows for building:
- **The caption band stays** (62 to 72 % down). It is clear on every iPhone. Its usable width is x 90 to 870: a caption
  line wider than 780 px, or wider than 660 px when centred on x 540, reaches the heart button. Six caption words of the
  Nicholas video came within 12 px of the column or into it.
- **Top corner labels go left.** The old rule had no top right zone, so finished videos put labels and the ends of
  headlines there. In Nicholas, Furnace and Goliath the first line of the OPENING QUESTION ends under the search icon
  ("WHY DOES SANTA", "WHAT DID THE", "HOW DID ONE STONE": each runs to about x 900 at y 188 to 264), and Nicholas has
  eight more labels there, among them the last letters of SAINT NICHOLAS for 2.4 s.
- **A full-width headline starts at y 250 or lower**, or ends left of x 798.
- **One-line titles.** With a two-line title and a label row the title block climbs to y 1337 on a 16:9 iPhone and covers
  the lower part of a two-line caption.
- A face may sit in the dimmed strip above the title block. It may not sit under the block or under the buttons.
- The viewer can clear the screen (Clear Screen, June 2026). Never count on it.
- Auto captions: on the web player they sit at the TOP. In the app their place is not known, and whether a viewer sees
  them is the viewer's own setting. Our captions are burnt in: do not plan around the app's.

## 3. How big a thing must be

The eye resolves angle, not pixels. Minutes of arc = `3438 x size in mm / distance in mm`. People hold a phone about 30
to 36 cm away to read (measured means 29 to 37 cm; nobody has measured video watching).

Floors for capital height (ANSI/HFES 100: 16 minutes of arc is the least for text that is read with time, 20 to 22 is
comfortable; text read at a glance needs about 30):

| Kind of text | Angle | 6.1 inch at 30 cm | 6.1 inch at 36 cm | SE at 30 cm | Failed row under | Build to |
|---|---|---|---|---|---|---|
| note, reference | 16 | 21.0 px | 25.3 px | 25.8 px | 21 | 26 px |
| label, verse | 20 | 26.3 px | 31.6 px | 32.3 px | 26 | 32 px |
| caption, headline, key word | 30 | 39.5 px | 47.4 px | 48.4 px | 40 | 48 px (the kit asks 54 to 60: keep the kit's) |

The kit's own floors (`src/engine/words/WordsStd.ts`: caption 60, headline 54, key 60, verse 34, label 30, ref 26, note
22) hold except two: label 30 should be 32 and note 22 should be 26. Until the words standard changes, `qa_phone.py`
gives a warning between the two numbers.

Faces (studies of photographed faces, applied to our big-headed figure whose face is about half its head width):

| Head width | What survives | Use |
|---|---|---|
| under 55 px | no expression; in the 608 stream the face is under 20 samples across | a figure in a crowd |
| 55 to 110 px | happy, surprised, neutral can be told; sad, afraid and angry are confused | background acting |
| 110 px and more | every expression, in sample terms | any face the line is about |
| 300 px and more | brow and lid changes read at a glance | the beat a face carries |

Cartoon faces with strong outlines are read faster than photographs at short glimpses (strong), the mouth carries joy
and the brows carry sadness (strong). So at small sizes act with the MOUTH and the whole head, at big sizes with brows.
Pupils alone are invisible below about 5 minutes of arc (about 7 px on a 6.1 inch iPhone): show a look with the head.

Things and lines:
- A prop that must be recognised at a glance: 41 minutes of arc at least (54 px on a 6.1 inch iPhone, 66 on an SE), 85
  comfortable (112 px). Sources are for road-vehicle symbols; our reading.
- Ink lines 4 px or more. A line thinner than about 1 minute of arc (1.3 px on a 6.1 inch iPhone) looks FAINTER, not
  thinner. Detail inside a shape 5 px or more. Two line weights at least 1.5 times apart or they read as one.

## 4. Contrast

- WCAG: 4.5 : 1 for body text, 3 : 1 for large text. Our captions are large by that standard; labels and notes are not.
- The picture is watched in rooms, by windows and outdoors. The glass throws back about 4.5 % of the light that falls on
  it. In open shade that veil is about 0.14 of the screen's white, so a pair of DARK colours that measure 5 : 1 on the PC
  fall under 2 : 1 outdoors. A light colour against a dark one survives. Rule: one of the two colours is light.
- An outline is part of the letter only when it is 4 px or more wide (it must survive the stream). Captions use 8 px.
- Small words need WEIGHT, not only colour. Thin strokes go grey as soon as the picture is softened: the verse card's
  reference line (dark red serif capitals, 26 px) measures 2.8 : 1 softened, though its two colours are 6 : 1 apart.
- `qa_phone.py` measures two numbers for each text, on the picture softened as a small stream softens it: the strongest
  contrast anywhere in its box (a text nobody can read has under 3 : 1 here: the only failed row), and an estimate for
  the letters: the box is cut into cells along the word, in every cell the strongest letter-shaped edge counts (an
  outlined word is carried by its outline), and the weakest cells give the number. The estimate only warns, each with
  a crop. Measured on two finished videos with probe files: captions typically 17 : 1 (weakest 12), key words 11 to 12
  (weakest 8), labels 10 to 13 (weakest 6), the verse card's lit words 11, its quiet words about 4, its note 4.2, its
  reference line 2.8.
- Colour: never plain red on dark. Yellow against white is carried by hue alone and fails for everyone in bright light.
- At 70 a viewer needs about twice the contrast for fine detail (three times in dim light). 4.5 : 1 is a floor, not a
  target: captions measure about 17 : 1 and should stay there.

## 5. Motion, time, and how much at once

- A 30 fps picture is held for 33 ms on every phone, whatever its refresh rate. A thing that moves N px per frame is
  smeared N px wide in the eye that follows it (certain). So a word that must be READ stands still, or creeps: under one
  stroke width per frame (capital height / 7). `qa_phone.py`: warning above one stroke width for 0.3 s, failed row above
  two (the thresholds are our judgement).
- The eye starts to follow a new movement after about 0.15 s and regathers about a third of a second after a cut. A word
  that starts on a cut is first looked at 0.2 to 0.35 s later: its reading time starts then.
- Time on screen: 0.4 s plus 0.2 s a word (the words standard), and never under 0.8 s (subtitle practice: 5/6 s).
- One word at a time made a video HARDER to follow than phrases in the one close study (deaf and hard-of-hearing viewers,
  no sound). Nobody has tested it on Shorts with sound. Our 1 to 3 word captions are a craft choice; "word-by-word
  captions raise retention" is unproven.
- About four things can be held at once, with nothing else to do. "Two fresh things besides the caption" is a sensible
  craft number, not a measured one.
- A viewer looks where the middle of the picture is. A label far from its thing is noticed but not read: keep it within
  about 250 px.
- Flashes: never more than three in a second over a quarter of the screen; no saturated red flash (broadcast rule).
- Pans: sharp edges judder above roughly 13 px a frame at 30 fps (a guess from judder studies). Track the subject (it
  stays still in the frame) or whip (blurred, for travel only).
- Sound: no trustworthy share of muted Shorts viewers exists. The famous "85 %" and "95 %" are about other products.
  Design the first two seconds and the main point to work with no sound; that is craft, not a measured need.
- Hands: nobody has measured what a thumb hides while watching. Nothing that must be seen sits in the two lower corners.

## 6. What YouTube's re-encode takes away

Every upload is re-encoded into a ladder (1080 x 1920, 720 x 1280, a Shorts-only 608 x 1080 rung shown as "480p", 360).
The app picks a rung by connection and data settings; which rung a viewer gets is not published. Build so the 608
rung still reads. Measured rates and sources: `references/PIPELINE.md`.

| Thing | What happens | Rule |
|---|---|---|
| thin lines | a 1 px line keeps 37 to 56 % of its contrast in the 608 rung, 2 px 69 to 89 %, 4 px survives | ink 4 px or more |
| film grain | gone: a stream shows the same 0.2 to 0.4 levels of flicker with our grain and without it (stand-in, three scenes), while in OUR file 3.5 % grain costs 1.7 to 2.1 times the size | grain 0 on new Shorts is the candidate (PIPELINE.md 4.1); measure with `--grain` |
| fine even stipple or texture far away | averaged away, or turned to blocks | draw far texture as shapes, not as noise |
| soft dark gradients, vignettes | banding | gentle vignette, real shapes in dark walls |
| saturated red detail | colour is stored at half resolution | red shapes 8 px or more, or a light edge |
| fast motion, the frames after a cut | blocks for a few frames | nothing that must be read lives only there |
| colour labels | our finals are full range BT.601 with two labels missing; YouTube must guess | `--upload` |

Our own measurement with a stand-in encoder (libvpx-vp9 at the measured rates, not YouTube's encoder): section A5 of the
research report. In three finished videos the words keep 87 to 91 % of their fine detail in the 720 rung and 80 to 83 %
in the 608 rung; the faces 90 to 95 % and 71 to 85 %.

`qa_phone.py` reports, for the smallest words, a caption, the biggest and a small face and the darkest scene, how much
fine detail (everything finer than about 5 px) is left in the 720 and the 608 rung. It WARNS only when three things are
true together:
- the text or face keeps under 60 % (the level of a 1 px line);
- the frame is CALM. Right after a cut or a caption swap the small stream is soft for a few frames whatever we draw (a
  68 px caption kept 59 % on its first frame and was sharp again at once): reported as a number only;
- the loss is at the thing's OWN scale. A big word is carried by its strokes and a big face by its features, not by
  the sharpness of their edges. So a word with strokes of 4 px or more is measured again at the scale of its strokes,
  and a head wider than 120 px at about a twentieth of the head. (A 700 px face in a dimmed scene kept 54 % of its
  finest detail and was perfectly readable: that row was a false alarm, found by looking at it.)

Upload: 30 fps as built; H.264 High; limited range BT.709 with all four labels; sound copied. One command:
`python tools/phone_view.py <final.mp4> --upload` (it checks the labels and that no colour moved). In YouTube Studio the
owner can switch off the automatic "enhancement" of uploads (Settings, Channel, Advanced settings; future uploads only).
A 4K upload of a Short is NOT shown to help (debated): do not do it on a guess.

## 7. The tools

`tools/phone_view.py` (everything is written under `out/phone/<name>/`, never committed):

| Command | Gives |
|---|---|
| `<video> --sheet` | one frame a second with the true cover shapes: red = every iPhone, orange dashes = worst case, hatched = cut off |
| `<video or picture> --mock --at 12.5 [--device se,di61,di69 or all] [--ui typical, long or worst] [--true]` | the frame inside the phone with the app's furniture at true scale; `--true` at the phone's real pixel count |
| `<video> --mock --clip --from 0 --dur 8` | the same as a moving clip |
| `<video> --youtube [--at 3,12,20]` | the source beside the 1080, 720 and 608 stand-in streams, with what is lost |
| `--mm 60 34 22` | millimetres and minutes of arc of a pixel height on every phone class |
| `--table [--md]`, `--diagram`, `--svg <path>` | the phone table; the old rule beside the true shapes |
| `<video> --grain [--at ...]` | how strong the moving grain is and what is left of it after each stream |
| `<final.mp4> --upload` | the file to upload, with its labels checked |
| `--ruler`, `--calibrate <screenshot> --device <class> [--save]` | the test clip for the owner's iPhone, and the reader of its screenshot |
| `--self-test` | 38 checks |

`tools/qa_phone.py <video> [--probe out/qa/<Comp>_probe.json] [--name <video>] [--quick] [--no-youtube] [--from S] [--to S]`

With the probe file (made by `GL=angle node tools/probe_scene.mjs <Comp> --every 3`) the check is exact: every kit text
gives its job, box and capital height, every rig its head. Without it the words are read off the picture by a machine
reader (RapidOCR): places are true, sizes are estimates, words the reader cannot read are not checked, and faces are not
checked. A probe file that does not match the picture is refused.

| Row | A failed row when | A warning when |
|---|---|---|
| COVER | half a letter or more of a text is under a bare `iphones` shape, or off the screen, for 0.3 s | it touches a shape, is inside the air, or is covered in the worst case; a readable face is a quarter under a shape |
| SIZE | a kit text's capitals are under the floor of section 3 | between the floor and the build-to size |
| CONTRAST | nothing in the text's box reaches 3 : 1 | the letters' estimate is under 4.5 : 1 (three or more texts of one kind make one row), or under 2 : 1 outdoors in shade |
| SPEED | a text moves more than two stroke widths a frame for 0.3 s | more than one |
| FACE | never | people are on screen for 4 s or more and no head is 110 px wide; a face a quarter under a cover for 0.5 s (a figure our own frame already cuts is left out) |
| DARK | the brightest parts are under 0.012 of white for 1 s | under 0.041 for 1 s; a face whose features do not stand out from its skin beside a window |
| YOUTUBE | never | a text or a face keeps under 60 % in the 608 rung, on a calm frame, at its own scale (section 6) |
| FILE | never | the colour labels are not `tv, bt709, bt709, bt709`; the frame rate is neither 30 nor 60; the picture is not 1080 x 1920 |
| NOT RUN | never | no probe and no reader, or no VP9 encoder: the part that did not run is named |

A row that ends "only on the smallest iPhones" is clear on a 6.1 inch iPhone and larger: weigh it so.
Words the kit did not draw (an opening question drawn by `HookHeadline`, a sign, writing on a prop) are not in the probe
file. The check reads them off the whole picture, twice a second in the first three seconds and once a second after,
and a deep cover seen twice is a failed row ("words in the picture that the words kit did not draw").
Words read off the picture only once (a word caught while it fades in) are placed but not sized or measured.

It prints `RESULT  PHONE CHECK: PASS` or the count to fix, and writes `qa_phone.json`, `phone_check.md`,
`qa_phone_evidence.jpg` (each finding on its frame with the cover shapes) and `qa_phone_crops.jpg` (each finding at full
size). Exit code 1 only for failed rows. `--self-test`: 41 checks. `--prove`: plants eight faults in a copy of the
video's first seconds and shows that each is caught. `--from S` / `--to S`: only those seconds are checked (a near
lossless cut is made and the probe's reports are moved to it); use it after a range was rendered again. The times in
its rows count from the start of the cut, and its report goes to its own folder under `out/phone/<video>/`.
`--quick` writes to the same folder as the full check: the last run of a video is the one on disk.

`tools/qa_ui_zone.py <video>`: the old words-under-buttons check. It RUNS now (it needed a program that is not on this
PC and printed SKIP, which was shown as a pass on every draft); it uses the true shapes; with no reader it prints
`WARN  NOT RUN`.
`tools/qa_text_size.py <probe.json>`: unchanged checks and exit codes, plus `PHONE` warning rows for texts that the old
zones pass and the true shapes cover, and sizes in millimetres per phone (`--say`). `PHONE_STRICT=1` turns those rows
into failed rows (for when the words standard takes the new numbers).

## 8. What to do about each row

| Row says | Do |
|---|---|
| under the search and menu icons | move the label to the left corner, start the headline at y 250, or shorten it |
| under the button column | narrow the line (x 90 to 870), or raise it above y 755 |
| cut off by the edge of the screen | bring it inside x 90 to 990 |
| under the channel name and title | lift it above y 1492; never put a key prop there |
| capitals N px, the least is M | set the size from section 3; if it no longer fits, cut words, do not shrink |
| nothing in its box stands out by more than N : 1 | change the colour, or give it a light plate or a 4 px outline; look at the crop first |
| moves N px a frame | let it land in 6 frames, then hold it still while it is read |
| no head is wider than 110 px | cut closer on the line that carries a feeling |
| a dark scene | lift the brightest parts (a lit face, a lamp, a window): do not grade the whole picture up |
| keeps N % in the 608 stream | thicken the strokes to 4 px, or enlarge the text |
| colour labels | `python tools/phone_view.py <final> --upload` |
| NOT RUN | `python -m pip install rapidocr-onnxruntime`, or make the probe file |

Then render only the changed frames, run the check again, and look at the new crops.

## 9. Where this skill meets older rules

| Older rule | Where | Which wins |
|---|---|---|
| "bottom 22 % and right 15 % are covered", "top 8 %" | CLAUDE.md, viral-polish section 3, `TEXT_SAFE` in WordsStd.ts | bottom 22 % stays. Right: x 870 from y 755. Top: y 170, and the corner right of x 798 above y 248. THIS skill, on evidence (GEOMETRY.md section 8) |
| words 44 px from each side | `TEXT_SAFE.left` | 90 px: tall phones cut 46 to 70 px off |
| "a phone shows 1080 px as 65 mm" | WORDS ON SCREEN block, `PHONE.mmPerPx` | a table per phone (0.054 to 0.075 mm); 0.066 when one number must do |
| label 30 px, note 22 px | `MIN_CAP` | 32 and 26 (section 3); the other floors stand |
| "safe zones: above y 1536 and left of x 940" | the older Format section of CLAUDE.md | the numbers above |
| film grain 3.5 % on every scene | SceneWrapper, the cinematic rules | it does not reach the phone (measured on a stand-in): grain 0 is the candidate for new Shorts after one render test (PIPELINE.md 4.1). Never a fault in a finished video |
| captions 62 to 72 % | viral-polish | stays; add the width limit x 90 to 870 |
| "the hook frame's luma is 55 or more" | swipe-stopper | agrees with the dark-scene level here (sRGB 56), now for every scene |

The words standard and CLAUDE.md belong to the coordinator: the numbers above are proposals there until they are taken
over. This skill's checks already use them, as warnings where the old standard still passes.

## 10. Honest limits

- The cover shapes are a MODEL: YouTube's published pictures of the June 2026 player, the App Store pictures, its web
  player measured in a browser, Apple's screen sizes. No screenshot of our own video on a real iPhone has been read yet.
  The ruler test turns the model into fact for one phone in five minutes.
- The YouTube streams are a stand-in: the same sizes and measured rates with a public encoder. YouTube's own encoder and
  its per-video choices are not public.
- Viewing distance comes from studies of READING on phones. Nobody has measured it for watching video.
- The face thresholds come from studies of photographed faces, turned into our figure's head widths by us.
- The contrast estimate for the letters is kind on purpose and can miss weak letters over a busy picture; only the
  "nothing in the box reaches 3 : 1" row is safe from false alarms.
- Without a probe file the check sees only words the machine reader can read, and no faces. It reads twice a second,
  so a word on screen for under half a second can be missed, a label that is up for one second can be a warning in
  one run and a failed row in another, and it cannot tell a word that is fading in.
- The opening question drawn by `HookHeadline` is not in any probe file, so the most important words of a video are
  always read off the picture. Until that component reports like a kit text, look at the first frames yourself.
- No finished video passes the whole check: Nicholas v5, Furnace v4 and Goliath hook 7 were built to the old rule
  (9, 2 and 4 rows to fix). They are not re-rendered. Clean stretches of them pass (34 s of Furnace, 16 s of Nicholas).
- Three faults in the check itself were found only by LOOKING at its crops (frames read 0.22 s late, a false
  "lines too thin" on a big face, an opening question missed). Its self-tests did not catch them. Expect more:
  the crops are part of the check, not decoration.
- The check sees kit text and rig heads. A word painted inside a prop, or a face drawn by hand, is seen only by the
  machine reader or not at all.
- None of this is shown to raise views or "stayed to watch". It removes reasons a viewer cannot SEE or READ something.
