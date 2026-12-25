---
name: phone-screen
description: BOTH channels, every video, every thumbnail-free surface of the PLAYER. How a 1080 x 1920 Short really sits on an iPhone in the YouTube app, with numbers: what the app covers and what tall phones cut off, how many millimetres a pixel is, the smallest word, face, prop and ink line that can be seen at arm's length, what contrast survives a bright room, how fast words may move, what YouTube's re-encode takes away, and the right upload file. Load it before sizing or placing ANY word, face, key prop or caption, before choosing a text colour, when planning a dark scene, when a draft is checked, and before every upload. Triggers: phone, iPhone, on a phone, Shorts screen, safe zone, safe area, cut off, cropped, covered, under the buttons, behind the title, too small, hard to read, hard to see, readable, legible, contrast, text size, caption size, how big, millimetres, too dark, washed out, blurry, pixelated, compression, bitrate, upload settings, export settings, colour looks different, grain. Tools: tools/phone_view.py (sheet, mock, youtube, mm, table, card, diagram, upload, ruler, calibrate), tools/qa_phone.py (the check for every draft), tools/qa_ui_zone.py, tools/qa_text_size.py. Not for thumbnails and the feed tiles (tools/thumb_lab.py owns those).
---

# PHONE SCREEN: how a Short really sits on an iPhone in the YouTube app

Owner, 2026-12-24: "understand and know in and out how the videos will look on the iPhone on youtube shorts to know how
to size it properly and how to animate and put text in the video while keeping in mind what and what wont make it hard
to see those things."

## What to do (ten lines)

1. Open `PHONE_CARD.md` while you plan or build a scene. It is one page: where, how big, contrast, motion, dark, stream.
2. Place words between x 90 and x 990, below y 170, above y 1490; left of x 870 from y 640 down; out of the app's top
   row (every word at the top starts at y 260 or lower, on EITHER side). Faces and key props too.
3. Size by the eye, not by the monitor: captions and key words 60 px capitals (the kit's floor; the eye alone needs 48), headline 54, verse 34, label 32, note 26; a face that must be read is a
   head 110 px wide or more; ink lines 4 px or more. `python tools/phone_view.py --mm <px>` gives millimetres.
4. Letters stand out 4.5 : 1 or more from what touches them, and one of the two colours is light.
5. Words are read at rest. Dark scenes keep their brightest parts over sRGB 56.
6. Before ANY render (2026-12-24): `python tools/qa_phone_code.py src/<video>` reads the code: the headline's place, the
   caption width, every kit label with a fixed place, and words the probe will not be able to report. Then,
   on the opening still: `python tools/qa_phone.py <frame0.png>`. On every draft:
   `python tools/qa_phone.py <mp4> --probe out/qa/<Comp>_probe.json`. Fix every failed row. Then LOOK at
   `qa_phone_crops.jpg` (the tool prints its path): a row is real only when you have seen it.
7. On every draft: `python tools/phone_view.py <mp4> --sheet` and `--mock --at <hook second>`: the true cover shapes
   over one frame a second, and the frame inside three phones.
8. Before upload: `python tools/phone_view.py <final.mp4> --upload` writes the file with the colour labels YouTube asks for.
   After EVERY new final: move the old `_upload.mp4` away, then run `--upload` again. A re-cut that keeps the length and
   the sound can look "ready" to `--upload-check`, although the picture is the old one. `--upload-pages <video>` checks the
   file the upload page tells the owner to upload (2026-12-24).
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
- An old 16:9 iPhone (SE 2 and 3, iPhone 8) is shorter. The video fills the WIDTH and about 70 px are cut top and bottom
  (worked out from the same rule: nobody has published a measurement of the app on one).

So one frame pixel is not one size. On a 6.1 inch iPhone it is 0.066 mm, on an SE 0.054 mm, on a Pro Max 0.075 mm.
The old line "a phone shows 1080 px as 65 mm" is true for one phone class only, and that phone shows 982 of the 1080.

How sure: measured by us on YouTube's mobile web player (certain). Measured by others in the iPhone APP, three times
(strong): a screenshot of an iPhone 16 Pro matched by computer to its source frame, October 2026 (54 px cut off each
side; this table says 52); an iPhone 17 Pro, October 2026 (53 px); a test picture on an iPhone 14, August 2025 (both
side bands gone, top and bottom kept). The app cuts about HALF of what the mobile web player cuts, because in the app
the picture stops at the tab bar. Not yet seen on the owner's own iPhone, and YouTube itself says nothing about it.
`references/GEOMETRY.md` section 6 holds the five-minute test that settles it for his phone.

## 2. What is drawn over the picture

Seven things, top to bottom (table with every phone class: `references/GEOMETRY.md` section 3):

| Cover | Where (iPhones from 5.4 to 6.9 inch, bare shape) | Worst case |
|---|---|---|
| clock, notch or Dynamic Island | y < 158 | the same |
| search icon and three dots | x > 805 and y < 241 | plus a cast icon (the row then starts at x 676) and, at the LEFT, a back arrow (x < 152) |
| left and right edge of the glass | 56 px each side | 70 px (a tall Android) |
| button column: like, comments, save, share, Remix, sound tile | x > 894 from y 985 | x > 889 from y 649 (one more button; a 16:9 iPhone SE alone: y 828) |
| channel name, Subscribe, the title and the rows under it | below y 1501 | below y 1337 (a 16:9 iPhone SE with one more line of title; the SE alone: y 1392) |
| progress line | the last 8 px above the tab bar | the same |
| two dark gradients | above about y 330 and below about y 1470 (y 1330 on a 16:9 iPhone), weak at their inner edge | the same |

Build to the shapes plus a little air (12 px; 20 px at the glass edge), rounded to 10: the numbers of "What to do"
line 2. `python tools/phone_view.py --card` prints them from the table and says whether the card still agrees.

What is measured and what is worked out. Two people published readings of the real app on a 6.3 inch iPhone in October
2026 (GEOMETRY.md section 9). They agree with each other and with this table: the column holds SIX buttons (a Save
button joined the five of YouTube's June 2026 pictures), starts at y 1061 to 1071 of our frame (this table: 1058) and
at x 898 to 906 (899); the top icons end at y 232 to 245 (238); 53 to 54 px are cut off each side (52).

The text block at the bottom is the one place where the two readings differ, and the reason is known. Reading 1 is a
Short seen by its OWNER: its stack starts at y 1534, and its own page says "The owner's own view adds rows that
viewers do not see." Reading 2 is a viewer's view with a related-video pill: it keeps words above y 1554 and draws
its stack from y 1642. A plain viewer's block has been measured by nobody. **This table takes the tallest: y 1534 on
a 6.3 inch iPhone (159 points).** A mock and a check are then never kinder than the app, and it costs nothing: on the
5.4 inch iPhone that gives y 1501, three pixels from the old "bottom 22 %" line.

Every other notch or Dynamic Island iPhone is WORKED OUT from the 6.3 inch one. The app lays its furniture out in
points, so on a smaller screen it reaches higher up our frame: buttons from y 1034 on a 6.1 inch iPhone and y 985 on
a 5.4 inch; text block from y 1523 and y 1501. The 16:9 iPhone SE is worked out too, and there three things are
unsure at once (whether the app fills or fits, its point sizes, its insets). So it counts in the worst case only.

Two more things are each in ONE reading: a back arrow at the top left (reading 1; the app shows it when a Short is
opened from a page such as Home, search or a channel, and not in the Shorts tab) and a cast icon left of search
(reading 2's drawing). Both count in the worst case. The mock draws the back arrow in every view, and the build rule
treats it as there: every word at the top starts at y 260 or lower.

Three levels, used by every tool:
- `modern`: the iPhones from 6.1 inch up, the layout as measured. Drawn red on the sheets.
- `iphones`: every notch or Dynamic Island iPhone, 5.4 to 6.9 inch, the layout as measured. **Half a letter inside a
  bare shape on at least one of these sizes is a failed row, and the row names the sizes.**
- `worst`: every phone in the table (the 16:9 iPhone SE and a tall Android too) with the busiest view: one more line
  of title, one more button, a cast icon, the back arrow. A warning that says which of these it is.

What follows for building:
- **The caption band stays** (62 to 72 % down). It is clear on every iPhone. Its right end is x 870. Our caption block
  is centred on x 490, not 540 (`Captions.tsx`: left 50, right 150), so a line may be **760 px wide at most**.
  Measured at rest on four finished videos (Furnace, Nicholas, Cana, Daniel: 203 caption lines, `maxChars={11}`):
  41 lines (20 %) are wider than 760 px, 27 end right of x 882, 12 end right of x 894 and so reach the column on
  some iPhones, and 2 lose half a letter under it: "WOULD NOT BOW" (881 px wide, right end x 930) and "KNOW WHO TO"
  (870 px, x 925). So the band is right and one line in a hundred is too wide: a small fault, and now a failed row.
  WHY it happens: the component fits a line to 860 px by an ESTIMATE (0.8 of the font size a letter). Real lines are
  0.87 of the estimate on average, but lines of wide letters (W, K, M, O, H) are up to 1.05 of it.
  For a NEW video: `<LampCaptions maxChars={9} fitWidth={760} ... />` (the fit width is in the component since
  2026-12-24; every line ends by x 889; by the component's own estimate over all 44 voiceovers one caption in five is
  drawn a little smaller, 1 % get capitals under 60 px, the smallest is 46 px for one 14-letter word). Neither is the
  default, so that finished videos render as they did: `tools/qa_phone_code.py` warns when a video forgets them.
  No letter count alone can promise a width: "KNOW WHO TO" is nine letters.
- **Every word at the top starts at y 260 or lower**, on either side. The search icon and the three dots sit at the
  right (measured: they end at y 232 to 245). A back arrow sits at the left when the Short was opened from a page,
  so a corner label is NOT safer at the left. `HookHeadline`'s own default is `top={500}`; the videos that failed
  passed `top={150}` or `{168}`.
- **A verse card centred at y 372 has its top band in the app's top row** (the card spans about y 122 to 622; its
  reference line stands at y 163 to 220): the search icon and the dots are drawn ON the parchment at the right, and
  a back arrow at the left when the Short was opened from a page. In Nicholas, Cana and Daniel no letter is lost,
  because the reference starts at x 200, right of the arrow, and is short (read from the probe files and looked at
  with `--mock`), so the check gives no row. It is a craft point: the app's icons sit on the card. A reference of
  more than about 20 letters would run under the search icon (worked out from the Daniel card: 28 px a letter).
  For a NEW video centre the card at y 505 or lower: its first word then starts at about y 296, which is the rule
  above, and its top edge clears the icons. Below y 640 the card's lines can still reach x 912: that costs nothing on the
  5.4 to 6.9 inch iPhones, only in the worst case (an SE, one more button). Keep the lower lines short if you can.
- **One-line titles.** One more line of title lifts the block by 19 points: to y 1451 on a 5.4 inch iPhone and, worked
  out, to y 1337 on a 16:9 iPhone SE, where it covers the lower part of a two-line caption.
- A face may sit in the dimmed strip above the title block. It may not sit under the block or under the buttons.
- The viewer can clear the screen (Clear Screen, June 2026). Never count on it.
- Auto captions: on the web player they sit at the TOP. In the app their place is not known, and whether a viewer sees
  them is the viewer's own setting. Our captions are burnt in: do not plan around the app's.

## 3. How big a thing must be

The eye resolves angle, not pixels. Minutes of arc = `3438 x size in mm / distance in mm`. People hold a phone about 30
to 36 cm away to read (measured means 29 to 37 cm; nobody has measured video watching).

Floors for capital height. ANSI/HFES 100-2007 gives 16 minutes of arc as the least for text and says characters SHOULD
be 22 to 30. Ours: 16 for a note (read by those who pause), 20 for a label or a verse (OUR CHOICE: above the least,
just under the preferred range), 30 for words read at a glance while the picture moves (the top of that range).
**Every pixel number below rests on an ASSUMED distance**: 30 cm held close, 36 cm held far. Measured means for
phone use in general run from 29 to 37 cm; nobody has measured it for watching Shorts. At 40 cm every floor is a
ninth higher than at 36.

| Kind of text | Angle | 6.1 inch at 30 cm | 6.1 inch at 36 cm | SE at 30 cm | Failed row under | Build to |
|---|---|---|---|---|---|---|
| note, reference | 16 | 21.0 px | 25.3 px | 25.8 px | 21 | 26 px |
| label, verse | 20 | 26.3 px | 31.6 px | 32.3 px | 26 | 32 px |
| caption, headline, key word | 30 | 39.5 px | 47.4 px | 48.4 px | 40 | 48 px (the kit asks 54 to 60: keep the kit's) |

In other words: a 32 px label is 20 to 24 minutes of arc on a 6.1 inch iPhone held 36 to 30 cm away, the low end of
what the standard prefers; a 26 px note is 16.5 to 20.

The kit's own floors (`src/engine/words/WordsStd.ts`: caption 60, headline 54, key 60, verse 34, label 30, ref 26, note
22) hold except two: label 30 should be 32 and note 22 should be 26. Both proposals are as sure as the assumed
distance and no surer: a small step in the safe direction, not a measured need. Until the words standard changes,
`qa_phone.py` gives a warning between the two numbers.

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
| `<video> --sheet` | one frame a second with the true cover shapes: red = the iPhones from 6.1 inch up as measured, orange dashes = worst case, hatched = cut off |
| `<video or picture> --mock --at 12.5 [--device se,di61,di69 or all] [--ui typical, long or worst] [--true]` | the frame inside the phone with the app's furniture at true scale: the text block at its tallest measured size, the back arrow always drawn; `--true` at the phone's real pixel count |
| `<video> --mock --clip --from 0 --dur 8` | the same as a moving clip |
| `<video> --youtube [--at 3,12,20]` | the source beside the 1080, 720 and 608 stand-in streams, with what is lost |
| `--mm 60 34 22` | millimetres and minutes of arc of a pixel height on every phone class |
| `--table [--md]`, `--diagram`, `--svg <path>` | the phone table with the two published readings beside it; the old rule beside the true shapes |
| `--card` | the numbers a new video is built to, straight from the table, and whether `PHONE_CARD.md` still carries them |
| `<video> --grain [--at ...]` | how strong the moving grain is and what is left of it after each stream |
| `<final.mp4> --upload` | the file to upload, with its labels checked; nothing is written when it takes the one that is there for the same video, so move the old one away after a re-cut |
| `<final.mp4> --upload-check` | is there an upload file, are its labels right, has it this final's length and sound? The picture is compared at six moments only: a small re-cut is not seen there |
| `--upload-pages [video ...]` | the file each `docs/<video>/youtube.md` tells the owner to upload: are its labels right? A WARN means the named file is not there: that is not a pass |
| `--ruler`, `--calibrate <screenshot> [--device <class>] [--save]` | the test clip for the owner's iPhone, and the reader of its screenshot (a screenshot that a chat or mail app shrank is read too: then `--device` is needed) |
| `--zones` | writes `tools/phone/cover_zones.json` (the six bare `iphones` boxes and the build-to numbers) and prints them |
| `--self-test` | every part, with planted faults (69 checks on 2026-12-24) |

`tools/qa_phone.py <video> [--probe out/qa/<Comp>_probe.json] [--name <video>] [--quick] [--no-youtube] [--from S] [--to S]`
(`--from` / `--to` check only some seconds, for a range that was rendered again: each finding gives the time in that range
and, after it, the time in the whole video.)

With the probe file (made by `GL=angle node tools/probe_scene.mjs <Comp> --every 3`) the check is exact: every kit text
gives its job, box and capital height, every rig its head. Without it the words are read off the picture by a machine
reader (RapidOCR): places are true, sizes are measured on the letters (2026-12-24: about 95 % of the lines
come within 5 % of the true size, the worst within about 10 %; where the letters cannot be told apart the older, rougher estimate is used), words the
reader cannot read are not checked, and faces are not checked. A probe file that does not match the picture is refused.

| Row | A failed row when | A warning when |
|---|---|---|
| COVER | half a letter or more of a text is under a bare shape, or off the screen, on at least one iPhone size from 5.4 to 6.9 inch, for 0.3 s (the row names the sizes) | it touches a shape, is inside the air, or is covered in the worst case only (the row says which: a 16:9 iPhone SE, one more button or line of title, a cast icon, the back arrow, a tall Android); a readable face is a quarter under a shape |
| SIZE | a kit text's capitals are under the floor of section 3 | between the floor and the build-to size |
| CONTRAST | nothing in the text's box reaches 3 : 1 | the letters' estimate is under 4.5 : 1 (three or more texts of one kind make one row), or under 2 : 1 outdoors in shade |
| SPEED | a text moves more than two stroke widths a frame for 0.3 s | more than one |
| FACE | never | people are on screen for 4 s or more and no head is 110 px wide; a face a quarter under a cover for 0.5 s (a figure our own frame already cuts is left out) |
| DARK | the brightest parts are under 0.012 of white for 1 s | under 0.041 for 1 s; a face whose features do not stand out from its skin beside a window |
| YOUTUBE | never | a text or a face keeps under 60 % in the 608 rung, on a calm frame, at its own scale (section 6) |
| FILE | never | the colour labels are not `tv, bt709, bt709, bt709` and there is no right upload file beside the video (the row gives the command); the frame rate is neither 30 nor 60; the picture is not 1080 x 1920 |
| NOT RUN | never | no probe and no reader, or no VP9 encoder: the part that did not run is named |

A failed COVER row ends with WHO loses the half letter, and what the other sizes lose: "lost on every iPhone size,
5.4 to 6.9 inch"; or the sizes, "lost on the 5.4 and 6.1 inch iPhones, less than half a letter on the 6.3 inch, clear
on the 6.5, 6.7 and 6.9 inch"; or "lost only on the 5.4 inch iPhone mini, where the layout is worked out and not
measured". "Less than half a letter" = the cover touches the word there; "clear" = it does not. Sizes are screen
sizes: two phone classes share 6.1 inch and two share 6.7 inch, and a size is named when either class loses the
half letter. Weigh the row so: "every iPhone size" is a fault for every viewer on an iPhone, "only the 5.4 inch" is
a small phone that few viewers hold and nobody measured. A level's shape is the widest of all its phones, so a word
can be deep in the shape and deep on no single phone: that is a warning ("touches").
Words the kit did not draw (an opening question drawn by `HookHeadline`, a sign, writing on a prop) are not in the probe
file. The check reads them off the whole picture, twice a second in the first three seconds and once a second after,
and a deep cover that stays 0.3 s is a failed row ("words in the picture that the words kit did not draw").
A SECOND LOOK: words the reader sees under a cover in ONE sample are read again 0.1 and 0.2 s either side, in every
mode, so the verdict does not hang on where the samples fell (three sightings in a row = 0.3 s on screen).
Words read off the picture only once (a word caught while it fades in) are placed but not sized or measured.

It prints `RESULT  PHONE CHECK: PASS` or the count to fix, and writes `qa_phone.json`, `phone_check.md`,
`qa_phone_evidence.jpg` (each finding on its frame with the cover shapes) and `qa_phone_crops.jpg` (each finding at full
size). Exit code 1 only for failed rows. `--self-test`: 60 checks. `--prove`: plants eight faults in a copy of the
video's first seconds and shows that each is caught. `--from S` / `--to S`: only those seconds are checked (a near
lossless cut is made and the probe's reports are moved to it); use it after a range was rendered again. The times in
its rows count from the start of the cut, and its report goes to its own folder under `out/phone/<video>/`.
`--quick` writes to the same folder as the full check: the last run of a video is the one on disk.

`python tools/qa_phone.py <picture.png>`: the check on ONE picture (the opening still, a rough first frame from the
hook lab, a thumbnail-sized idea blown up to 1080 x 1920). Covers, sizes, contrast and darkness; nothing about
movement, the file or YouTube's streams. Run it BEFORE a render: a headline under the search icon costs one still to
find and a whole render to find later. A picture that is not 9:16 is refused.

`tools/qa_ui_zone.py <video>`: the old words-under-buttons check. It RUNS now (it needed a program that is not on this
PC and printed SKIP, which was shown as a pass on every draft); it uses the true shapes, reads three times a second
and takes the same second look; with no reader it prints `WARN  NOT RUN`. `--self-test`: 9 checks.
`tools/phone/cover_zones.json`: the bare `iphones` shapes as a small file (`python tools/phone_view.py --zones`
writes it; `--calibrate --save` writes it again). `tools/review_pack.py` reads it by itself, so the pictures the
independent reviewers get show the true shapes.
`tools/qa_text_size.py <probe.json>`: unchanged checks and exit codes, plus `PHONE` warning rows for texts that the old
zones pass and the true shapes cover (each names the iPhone sizes), and sizes in millimetres per phone (`--say`).
`PHONE_STRICT=1` turns those rows into failed rows (for when the words standard takes the new numbers).
`--self-test`: 12 checks.

`tools/qa_phone_code.py src/<video> [--say] [--probe <probe.json>]` (2026-12-24) needs no render: it reads the code. A
failed row: a `<HookHeadline>` line, a kit `<Label>` or a `<KeyWord>` whose place is under a cover on an iPhone, or whose
capitals are under the floor. A warning: captions without `maxChars={9} fitWidth={760}`, and words drawn OUTSIDE the
words kit. Labels and key words whose place is worked out while it runs are counted as NOT READ, never as a pass. Verse
cards, ledgers and the other diagrams are not looked at and not counted, and it cannot see the picture: the check on the
draft still decides. On Nicholas v5 it names, from the code alone, all six texts with a fixed
place that the check of the finished video fails. `--self-test`: 24 checks.
**Words drawn outside the kit tell the probe nothing.** Goliath draws its captions with the older `<Captions>` and its
labels with a `<Label>` of its own, so its words had to be read off the picture. In a new video: `LampCaptions`, `Label`,
`KeyWord`, `VerseCard`, `HookHeadline`; a text drawn by hand takes `data-txt="label" data-cap="0.7"` with a `<TextScan />`
beside it.

## 8. What to do about each row

| Row says | Do |
|---|---|
| under the search and menu icons | start it at y 260 or lower (a headline, a label), lower the verse card, or shorten the line. The left corner is no refuge |
| under the back arrow (a warning) | start it at y 260 or lower |
| under the button column | end the line at x 870 (a caption: 760 px wide), or raise it above y 640 |
| cut off by the edge of the screen | bring it inside x 90 to 990 |
| under the channel name and title | lift it above y 1490; never put a key prop there |
| in the worst case only (a warning) | read which case the row names. One more line of title: keep the Short's title to one line. A 16:9 iPhone SE or a tall Android: fix it in a NEW video when it costs nothing. Leave a finished video alone |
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
| "bottom 22 % and right 15 % are covered", "top 8 %" | CLAUDE.md, viral-polish section 3, `TEXT_SAFE` in WordsStd.ts | bottom 22 % stays (y 1490). Right: x 870 from y 640. Top: y 170, and every word at the top from y 260. THIS skill, on evidence (GEOMETRY.md section 8) |
| words 44 px from each side | `TEXT_SAFE.left` | 90 px: tall phones cut 46 to 70 px off |
| "a phone shows 1080 px as 65 mm" | WORDS ON SCREEN block, `PHONE.mmPerPx` | a table per phone (0.054 to 0.075 mm); 0.066 when one number must do |
| label 30 px, note 22 px | `MIN_CAP` | 32 and 26 (section 3): as sure as the assumed viewing distance; the other floors stand |
| "safe zones: above y 1536 and left of x 940" | the older Format section of CLAUDE.md | the numbers above |
| film grain 3.5 % on every scene | SceneWrapper, the cinematic rules | it does not reach the phone (measured on a stand-in): grain 0 is the candidate for new Shorts after one render test (PIPELINE.md 4.1). Never a fault in a finished video |
| captions 62 to 72 % | viral-polish | stays; add the limit: a line ends at x 870 (760 px wide) |
| "the hook frame's luma is 55 or more" | swipe-stopper | agrees with the dark-scene level here (sRGB 56), now for every scene |

The words standard and CLAUDE.md belong to the coordinator: the numbers above are proposals there until they are taken
over. This skill's checks already use them, as warnings where the old standard still passes.

The older skills that still teach the old zones (viral-polish, shot-design, creative-visuals, frame-critic,
swipe-stopper, apostolic-shorts and others) each get a dated pointer to this skill, the old words kept. The pointers
are a fix file, checked by its own tool: `docs/research/TOPTIER_2026-12/01_skill_fixes/`
(`python docs/research/TOPTIER_2026-12/01_skill_fixes/check_phone_fixes.py --check`).

## 10. When the app changes

The Shorts player is redesigned about once a year and small things change in between (a Save button joined the column
between June and October 2026). `tools/phone/geometry.py` holds the day its table was last checked (`TABLE_DATE`).
After 240 days every phone tool prints `WARN  TABLE`. Then, or whenever the owner says something is hidden:

1. The best fix is the owner's own screenshot: `python tools/phone_view.py --ruler`, upload it private, screenshot it
   playing, `--calibrate <screenshot> --device <class> --save` (GEOMETRY.md section 6). The scale and place are then
   measured for that phone class, and the measured sizes of the buttons, the icons and the text block are used for
   EVERY notch or Dynamic Island iPhone (the app lays them out in points). The zone file is written again by itself.
   Then `python tools/phone_view.py --card`: the numbers to build to, and whether the card still agrees.
2. Without it, look for a dated measurement that says HOW it was made (search: YouTube Shorts safe zone measured
   screenshot iPhone). A page that only repeats numbers is folklore. Compare its numbers for its phone with
   `python tools/phone_view.py --table` (row `di63` is the 6.3 inch iPhone both 2026 readings used).
3. Change `UI` in `tools/phone/geometry.py`, write the source and its date beside the number, set `TABLE_DATE`.
4. `python tools/phone_view.py --self-test`, `python tools/qa_phone.py --self-test`, `python tools/phone_view.py
   --zones` (the review pack reads that file), `--svg <references/geometry.svg>`, and `--table --md` for the tables of
   GEOMETRY.md. Change the numbers on the card until `--card` says IN STEP, and set `TABLE_FINAL` to the time.
5. Say in the hand-over which numbers moved and which finished videos would now get new rows. Never re-render a
   finished video for it.

## 11. Honest limits

- The cover shapes rest on two published measurements of the app on ONE phone size (6.3 inch, October 2026), on
  YouTube's pictures of the June 2026 player, the App Store pictures, its web player measured in a browser, and Apple's
  screen sizes. Every other phone size is worked out, not measured. The checks FAIL only on the notch and Dynamic
  Island iPhones (5.4 to 6.9 inch), where the measured layout is carried over in points. The 16:9 iPhone SE, where
  three things are unsure at once, only warns. No screenshot of our own video on the owner's iPhone has been read
  yet. The ruler test turns the table into fact for his phone in five minutes.
- The text block at the bottom is drawn and checked at the tallest size anybody has measured (159 points: a Short
  seen by its owner). A viewer's block is shorter, and nobody has published one without a related-video pill. Going
  by reading 2's drawing the bottom rule may be 45 to 80 points (about 100 to 210 px, by phone size) stricter than a plain viewer's
  screen needs. It equals the old bottom 22 % line, so no picture is given up that the old rule kept.
- The table was wrong twice already. First it was built from YouTube's June 2026 pictures (five buttons) and the app
  had six by October. Then it drew the text block lower than both readings and failed videos on a 16:9 iPhone SE
  that nobody has measured: an independent check found both. A measurement beats a picture; a newer measurement
  beats this table (section 10).
- A cast icon is in one reading's drawing and a back arrow in the other's text. Each is counted in the worst case
  only. How many viewers see either is not known.
- Every size floor assumes the phone is 30 to 36 cm from the eye. That comes from studies of reading and typing on
  phones; nobody has measured it for watching Shorts.
- The YouTube streams are a stand-in: the same sizes and measured rates with a public encoder. YouTube's own encoder and
  its per-video choices are not public.
- The face thresholds come from studies of photographed faces, turned into our figure's head widths by us.
- The contrast estimate for the letters is kind on purpose and can miss weak letters over a busy picture; only the
  "nothing in the box reaches 3 : 1" row is safe from false alarms.
- Without a probe file the check sees only words the machine reader can read, and no faces. It reads three times a
  second and looks again at a word seen once under a cover, so a word on screen for a third of a second or more gets
  the same verdict in every run. A word on screen for less can still be missed, and the reader cannot tell a word
  that is fading in.
- The opening question drawn by `HookHeadline` is not in any probe file, so the most important words of a video are
  always read off the picture. Until that component reports like a kit text, look at the first frames yourself.
- No finished video passes the whole check: Nicholas v5, Furnace v4 and Goliath hook 7 were built to the old rule
  (10, 2 and 7 rows to fix). They are not re-rendered. Clean stretches of them pass (34 s of Furnace, 16 s of Nicholas).
- Five faults in the check itself were found by LOOKING, not by its self-tests: frames read 0.22 s late; a false
  "lines too thin" on a big face; an opening question missed; a caption word thrown away because the same word stood
  in the caption before it ("FATHER HAS TO", then "KNOW WHO TO" 31 px under the buttons); a still label that was a
  failed row in one run and a warning in the next, because the machine reader's box moves a few px from frame to
  frame. All but the second are self-tests now. Expect more: the crops are part of the check, not decoration, and
  when a number surprises you, measure the thing itself before you trust the row.
- `tools/qa_text_size.py` had the same caption fault in an older form (it judged a word once for the whole video, at
  its commonest size). It now judges every time a word is on screen, so it can fail a draft that passed before.
- The check sees kit text and rig heads. A word painted inside a prop, or a face drawn by hand, is seen only by the
  machine reader or not at all.
- None of this is shown to raise views or "stayed to watch". It removes reasons a viewer cannot SEE or READ something.
