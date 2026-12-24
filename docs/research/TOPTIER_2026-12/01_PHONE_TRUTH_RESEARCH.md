# 01 PHONE TRUTH: how our Short really looks on an iPhone in the YouTube app

Task 1 of 5 of the top-tier upgrade. Written 2026-12-24; sections A1 to A3 and A5 were written again the same day
after a second pass that found measurements of the real app. Every platform fact carries the day it was read, because
these facts go stale. Each claim has ONE confidence word in square brackets:
**certain** (measured by us or stated by the maker), **strong** (several good sources agree), **debated** (good sources
disagree), **weak** (one thin source, or seen only in a search summary), **our guess** (our own reasoning from the rest).

The long tables live in the skill: `.claude/skills/phone-screen/references/GEOMETRY.md`, `PIPELINE.md`, `EYE.md`
(the corrected copies of the second pass are in `01_skill_text/phone-screen/` until they are installed).
The raw notes with every quote are beside this file: `01_raw_A_app_fit.md`, `01_raw_B_picture_pipeline.md`,
`01_raw_C_eye.md`.

## The ten findings that change what we do

1. **Tall phones cut the sides off the video.** The player fills the screen's height and 46 to 56 of our 1080 pixels fall
   off each side on iPhones, 70 on a tall Android. Our words were allowed within 44 px of the edge. [strong: measured in
   the iPhone app by two other people in October 2026 (54 and 53 px on a 6.3 inch iPhone; this table says 52); certain
   for YouTube's web player; not yet seen on the owner's own iPhone]
2. **Two icons sit in the top right corner** (search, three dots) at about x 805 to 1024, y 157 to 241. No rule of ours
   covered that corner, and in all three finished videos we checked the first line of the OPENING QUESTION ends under the
   search icon ("WHY DOES SANTA", "HOW DID ONE STONE", "WHAT DID THE"); Nicholas has eight more labels there. [strong
   for the icons: both measurements; certain for where our words are]
3. **The button column reaches further in than we said**: x 894 to 907 (not 918). With SIX buttons (a Save button
   joined between June and October 2026) it starts at y 985 to 1139 on the notch and Dynamic Island iPhones, which is
   LOWER than our rule (y 864). Only the worst case starts higher: y 828 worked out for a 16:9 iPhone SE that nobody
   has measured, y 649 with one more button. A caption line wider than 760 px ends right of x 870: our
   caption block is centred on x 490, not 540. Measured at rest on four finished videos, 203 caption lines: 41 are
   wider than 760 px, 12 end right of x 894, 2 lose half a letter under the column. [strong on a 6.3 inch iPhone;
   worked out for the other sizes; certain for our own lines]
4. **The bottom 22 % rule was right**, and the caption band is clear on every iPhone. [strong]
5. **One frame pixel is 0.054 to 0.075 mm, not one size.** The old "1080 px = 65 mm" holds for one phone class. [certain]
6. **Our size floors mostly hold.** By the reading standard, captions need capitals of 48 px (we use 60). Two floors
   are a little low: label 30 would be 32, note 22 would be 26. Both rest on an ASSUMED viewing distance of 30 to
   36 cm, so they are a small step in the safe direction and not a measured need. [strong for the standard: least 16
   minutes of arc, characters should be 22 to 30; our guess for the distance and for the two middle values we chose]
7. **One of our checks never ran.** The check for words under YouTube's buttons needed a program that is not on this PC;
   it printed "skip" and was shown as a pass on every draft. [certain: `out/furnace/qa_all_final.log` line 8]
8. **Our finished files carry the wrong colour labels**: full range, BT.601, two labels missing. YouTube asks for limited
   range BT.709 with all four. If YouTube guesses wrong, colours move by 3 to 9 levels of 255. Whether it does guess
   wrong is not known. The fix is tested. [certain for the files and the fix; not known for YouTube's guess]
9. **Nothing proves word-by-word captions hold viewers, and no trustworthy share of muted Shorts viewers exists.** Both
   are craft choices. [strong that the evidence is missing]
10. **Contrast of words against the real picture behind them was never measured.** It is now. Captions measure about
    17 : 1 (weakest 12). The weakest words we draw are on the verse card: its reference line (2.8 : 1 once the picture
    is softened as a small stream softens it), its quiet words and its note (about 4 : 1). One small italic label in
    Goliath holds under 2 : 1. [certain as measurements; the estimate behind them is ours]

None of these is shown to raise views. They make sure a thing we drew can be seen and read.

---

## A. The player's geometry

### A1. How a 9:16 video is fitted

- **Measured in the iPhone app by others** (read 2026-12-24):
  (a) GitHub, astrojams1/skills, pull request 80 (merged 2026-10-21): an untouched iPhone 16 Pro screenshot
  (1206 x 2622) of the author's own Short, matched by computer to the 1080 x 1920 frame it came from (scale 1.238,
  match 0.997). 2,377 of 2,622 rows hold video; the bottom bar is 81.7 points; **54 px of the frame are cut off each
  side.** https://github.com/astrojams1/skills/pull/80 [strong: one phone, the method is shown]
  (b) fooh.com, "Measured by FOOH on iPhone 17 Pro, October 2026": **53 px left**, 234 px top, 366 px bottom, 174 px
  right. https://fooh.com/tools/safe-zones/youtube-shorts [strong where it agrees with (a)]
  (c) a test picture with a red border on an iPhone 14, August 2025 (note.com/ichiro2077): both side bands gone, top
  and bottom kept; on a 9:16 screen the opposite. [strong for the direction]
  Raw notes of the search: `01_raw_A_app_fit.md`.
- YouTube's mobile web Shorts player, opened in a browser set to 393 x 852 (an iPhone 15) on 2026-12-24: the video
  element has `object-fit: cover`. A 9:16 video got the box x -43 to 436, y 0 to 852. So the video is scaled to fill the
  height, and 43 of 479 px are outside the screen on each side. The same at six other phone sizes. [certain, web player.
  It cuts about twice what the app cuts, because on the web the picture runs under the browser's own bars]
- YouTube's blog post on the new Shorts player (25 June 2026) shows the video running from the very top of the screen to
  the tab bar, with no bars at the sides.
  https://blog.youtube/news-and-events/youtube-shorts-experience-updates-features/ [strong]
- In the app the video stops at the tab bar (49 points plus the home indicator: 83; measured 81 and 81.7), so 46 to 56
  px are cut on iPhones. [strong for the 6.3 inch class; the other sizes are the same rule on another screen]
- A 16:9 iPhone (SE 2 and 3) is shorter than 9:16 once the tab bar is off. There the width is filled and about 70 px are
  cut top and bottom. [our guess, same rule; nobody has published a measurement]
- YouTube itself says nothing about the fit for ordinary Shorts. [certain]
- No change of the layout was found between October and December 2026. [weak: an absence]

### A2. What is drawn over the picture

Measured on the App Store's 6.5 inch picture of the app (points): the button column is centred 32 points from the right
edge, its items are about 62 points apart, its labels reach 51.5 points in, the sound tile ends 14 points above the tab
bar; the channel row starts 108 points above the tab bar; the two top icons are centred 22 points under the clock strip,
25 and 73 points from the right edge. [strong]
Measured on the web player at 393 wide: button column 56 px wide and 232 tall, text block 108 px tall starting 16 px
from the left, progress line 3 px, top bar 48 px; auto captions sit at the TOP of the picture. [certain, web player]
June 2026 redesign: a heart instead of the like button, no dislike button, Clear Screen, 2x speed, a new pause and mute
behaviour, an overflow menu. [certain, YouTube's blog]
Labels: "Includes paid promotion" and "Altered or synthetic content" are one more row in the text block.
https://support.google.com/youtube/answer/154235 , https://support.google.com/youtube/answer/14328491 [strong that they
exist; our guess for their height]

**The two October 2026 measurements of the app** (6.3 inch iPhones), in our frame's pixels and in points:
the column holds SIX buttons ("like, comment, save, share, remix, then the sound thumbnail"), one every 60 points, 49 to
53 points wide; it starts at x 898, y 1061 (a) and x 906, y 1071 (b), which is 351 to 356 points above the tab bar. The
search and menu icons end at y 245 (a) and y 232 (b); (b) draws a third icon, a cast icon, left of search, and no
back arrow; (a) names a back arrow at the top left. [strong]

**The text block at the bottom: the two readings differ, and why.** (a) measured the stack from y 1534 (159 points
above the tab bar). It is a Short seen by its OWNER, in its own words: "Channel row (with Subscribe, or Analytics for
the owner), the title, "Public · N views" and a "Share your video" button for the owner", and "The owner's own view
adds rows that viewers do not see." It lists as not measured: "A viewer's view (Subscribe instead of Analytics, no
owner rows)". (b) is a viewer's view: it keeps words above y 1554 (151 points) and DRAWS a stack of 115 points from
y 1642: channel picture, Subscribe, a one-line title and a related-video pill under it. Its safe line is 36 points
above its own drawing; the page does not say why. A plain viewer's block (no pill, no owner rows; about 80 points by
(b)'s drawing) has been measured by nobody. [strong for each reading; not known for the plain view]
**The table takes the tallest measured block, 159 points.** A mock and a check are then never kinder than the app; it
is the view the owner sees when he checks his own Short; and on a 5.4 inch iPhone it gives y 1501, three pixels from
the old "bottom 22 %" line, so nothing is given up that the old rule kept. [our choice]
So the first version of this table, built from YouTube's June 2026 pictures (five buttons, 312 points), put the top of
the column 43 points too low. A measurement beats a picture: the table now follows the two measurements. The cast icon
rests on one drawing and is counted in the worst case only. [weak]

The table built from these (`tools/phone/geometry.py`), in our frame's pixels:

| Phone class | 1 frame px | Cut off each side | Clock strip to y | Top right icons | Buttons from (x, y) | Buttons, worst y | Title block from y | Title block, worst y |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `se` 4.7 in, 16:9 (iPhone SE 2 and 3, iPhone 8) | 0.0541 mm | 0 px | 128 | x > 829, y < 231 | 927, 828 | 649 | 1392 | 1337 |
| `mini` 5.4 in (iPhone 12 mini, 13 mini) | 0.0584 mm | 46 px | 132 | x > 805, y < 226 | 894, 985 | 822 | 1501 | 1451 |
| `n61` 6.1 in notch (iPhone 12, 13, 14, 16e) | 0.0657 mm | 48 px | 119 | x > 812, y < 209 | 898, 1024 | 868 | 1519 | 1471 |
| `di61` 6.1 in Dynamic Island (iPhone 14 Pro, 15, 15 Pro, 16) | 0.0663 mm | 49 px | 147 | x > 813, y < 237 | 898, 1034 | 879 | 1523 | 1476 |
| `di63` 6.3 in (iPhone 16 Pro, 17, 17 Pro, 18 Pro) | 0.0682 mm | 52 px | 150 | x > 817, y < 238 | 899, 1058 | 908 | 1534 | 1488 |
| `air` 6.5 in (iPhone Air) | 0.0715 mm | 54 px | 158 | x > 825, y < 241 | 904, 1098 | 954 | 1552 | 1508 |
| `n67` 6.7 in notch (iPhone 12 / 13 Pro Max, 14 Plus) | 0.0730 mm | 53 px | 107 | x > 829, y < 189 | 907, 1112 | 970 | 1558 | 1515 |
| `di67` 6.7 in Dynamic Island (14 Pro Max, 15 Plus / Pro Max, 16 Plus) | 0.0732 mm | 54 px | 133 | x > 830, y < 215 | 906, 1117 | 977 | 1560 | 1518 |
| `di69` 6.9 in (iPhone 16 Pro Max, 17 Pro Max, 18 Pro Max) | 0.0753 mm | 56 px | 136 | x > 832, y < 216 | 907, 1139 | 1003 | 1570 | 1528 |
| `a20x9` Android 20:9, 6.2-6.7 in (Pixel 8 / 9 class) | 0.0682 mm | 70 px | 91 | x > 811, y < 173 | 889, 1110 | 969 | 1557 | 1514 |

Screen sizes and pixel counts are Apple's own [certain]. Only the 6.3 inch row has been measured on a phone, by others:
side cut 52 px (measured 54 and 53), buttons from x 899, y 1058 (898, 1061 and 906, 1071), icons to y 238 (245 and 232).
Every other row is the same layout in points on another screen: [strong] for where a thing is, [our guess] for its
last few pixels, and for the 16:9 SE [our guess] altogether: there three things are unsure at once (whether the app
fills or fits, its point sizes on a 375 x 667 point screen, its insets). "Title block" = the tallest measured text
block (159 points); "worst" = one more button (62 points), one more line of title (19 points).

**Which phones a failed row may rest on** (changed 2026-12-24 after an independent check). The first version of the
check failed a video for words that only the worked-out SE covers (buttons from y 828, block from y 1504). Now a
failed row needs half a letter lost on at least ONE notch or Dynamic Island iPhone, 5.4 to 6.9 inch, where only one
thing is carried over from the measured phone (the furniture's size in points), and the row names the sizes. The SE
and a tall Android only warn, and the warning says which.

The worst-case union and the comparison with the rule we had:

| | Old rule | iPhones 5.4 to 6.9 inch, as measured (a failed row) | Every phone, busiest view (a warning) | Build to |
|---|---|---|---|---|
| each side | 44 px | 56 px | 70 px | x 90 to 990 |
| top | y < 154 (8 %) | y < 158 | y < 158 | nothing to read above y 170 |
| the app's top row | no rule | x > 805, y < 241 (measured: to y 245) | x > 676 (a cast icon), plus a back arrow at the top left (x < 152) | every word at the top from y 260, on either side |
| buttons | x > 918 from y 864 | x > 894 from y 985 (the 5.4 inch; y 1024 to 1139 from 6.1 inch up) | x > 889 from y 649 | left of x 870 from y 640 down |
| bottom | y > 1498 (22 %) | y > 1501 | y > 1337 | nothing important below y 1490 |
| caption band, y 1190 to 1382 | allowed | clear; a line ends at x 870 | its lowest 45 px are covered | a line 760 px wide at most |

The last column is printed by `python tools/phone_view.py --card` and is the key `build_to` in
`tools/phone/cover_zones.json`.

Google's one official safe-area picture is for vertical ADS: safe box x 48 to 888, y 288 to 1248, measured from its own
PNG on 2026-12-24 (https://support.google.com/google-ads/answer/13547298). It is stricter because ads carry more
buttons. Nothing official exists for ordinary Shorts. [certain]

### A3. What only the owner's iPhone can settle, and exactly which screenshots

Not settled by anything on the web: (1) the layout on the owner's own iPhone, and on any size but 6.3 inch: above
all the 16:9 SE, which therefore only warns; (1b) the height of a plain VIEWER'S text block; (2) how many viewers see
a cast icon, a back arrow or a seventh button; (3) where auto captions sit in the app; (4) how dark the two gradients are; (5) what the app
does to our colours; (6) whether the iPhone's silent switch mutes a Short (Apple's rule for video apps is that sound
keeps playing [certain]; that YouTube follows it is [our guess]); (7) whether "Zoom to fill screen" or a pinch changes a
Short [debated]; (8) the holding distance while WATCHING (general phone use: 32 to 37 cm) [weak].

The test (optional, about five minutes). ONE screenshot is enough. `python tools/phone_view.py --ruler` writes
`out/phone/ruler.mp4`, a ten second test picture with a numbered grid. Upload it as a PRIVATE Short. On the iPhone:
the YouTube app, You, Your videos, Shorts, tap the ruler, and take one screenshot while it plays. That is the OWNER'S
view opened from a page, so it shows the text block at its tallest, the back arrow, the six buttons and the side cut.
`python tools/phone_view.py --calibrate <screenshot> --device <class> --save` reads the fit, the cut, each cover box and
a colour verdict off the grid; the scale holds for that phone class and the measured sizes of the buttons, icons and
text block for every notch or Dynamic Island iPhone. A screenshot that a chat or mail app shrank is read too (in our
tests to about 2 px of our frame, down to a third of the size). Then `python tools/phone_view.py --card`.
Only if wanted: the same paused, with captions on, with the comments open; one screenshot of any OTHER channel's Short
in the Shorts tab (the plain viewer's view that nobody has published; read by eye against the ruler screenshot); and
for the silent switch, play any Short with the switch on silent and note whether sound plays.

### A4. Other screens

- Android: the same fit rule on a taller screen cuts about 70 px from each side. One phone is reported cut at the sides in
  the app, a Pixel 9 owner reports bars instead. [debated; our guess for the buttons]
- Tablets: the screen is wider than 9:16, so nothing is cut. Not modelled. [weak]
- TV: YouTube reports over 2 billion hours of Shorts a month on TVs (May 2026). The Short is shown whole with its text
  beside it. Small text is the risk there, not covers. [strong for the hours, weak for the layout]

### A5. What our own finished videos show

The check `tools/qa_phone.py` was run on three finished videos (2026-12-24, the code of the second pass). None passes as
a whole: all three were built to the old rule, and every failed row is a word under a shape the old rule did not have,
or past an edge it allowed. [certain as measurements against the table of A2; the table itself is strong on one phone
size and worked out for the rest]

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

To fix (each kind looked at, in the tool's crops or drawn inside the phone):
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

Planted faults (`--prove`: eight faults drawn into a copy of the first 11 seconds): Furnace 8 of 8 caught, Nicholas 8 of
8, Goliath 5 of 5 (three cannot be asked without a probe file). Self-tests: `qa_phone.py` 53 of 53, `phone_view.py` 43
of 43. [certain]

**Caption lines, measured at rest** (the probe files of Furnace, Nicholas, Cana and Daniel; 203 lines; all four use
`maxChars={11}`): 41 lines (20 %) are wider than 760 px, 27 end right of x 882, 12 end right of x 894 (the button
column on the smallest iPhone), 2 lose half a letter: "WOULD NOT BOW" (881 px, right end x 930) and "KNOW WHO TO"
(870 px, x 925). 62 lines were drawn smaller by the component's own fit. The fit works on an estimate (0.8 of the font
size a letter); real lines are 0.87 of it at the median, 0.98 at the 95th line in a hundred and 1.05 at most, and the
wide ones are lines of wide letters (W, K, M, O, H). So no letter count alone promises a width. A caption pops from
0.9 to full size over three frames, so a line's size at rest is its LARGEST sighting: my first count took the
smallest and was wrong (18 lines; widest 849 px). [certain]

What the numbers say about our habits: captions are strong everywhere (17 : 1 where the kit draws them); the smallest
kinds of text are the weak ones (the verse card's reference line and note, small italic labels); heads are big (24 to
28 mm on a 6.1 inch iPhone) for nine tenths of every video; nothing moves fast enough to blur; none of the three is too
dark for a lit room. So the faults are about WHERE words sit, not about how they are drawn. [certain for these three]

Five faults in the check itself were found by looking and measuring, not by its self-tests, and fixed:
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

### A6. Our own measurements of the files

- All three finished finals are H.264 High, 1080 x 1920, 30 fps, `yuvj420p`: FULL range, matrix BT.601 (`bt470bg`), and
  the transfer and primaries labels are empty. Rates 4.8, 5.7 and 10.5 Mbit/s. [certain, ffprobe]
- YouTube's upload advice asks for limited range BT.709 and says files with no label are taken as BT.709. So our bytes
  (BT.601, full range) can be read with the wrong matrix, the wrong range, or both. Read as limited range the picture is
  off by 7.8 levels of 255 on average; with the BT.709 matrix by 3.3; both by 8.8. [certain as arithmetic; whether
  YouTube reads them wrongly is not known]
- The fix, tested end to end on three seconds of a real final: the result is `yuv420p`, range `tv`, and `bt709` three
  times; no colour channel's mean moved by more than 0.7 of 255. `python tools/phone_view.py <final> --upload`. [certain]
- Two traps in this PC's ffmpeg 9.1, found by testing: the plain options `-color_primaries` and `-color_trc` are NOT
  written when a filter chain runs (`setparams` in the chain and `-x264-params` are); and the default fast colour
  conversion is off by 2 to 4 levels (three accuracy flags remove that). [certain]

---

## B. What YouTube does to the picture

**In one line:** YouTube never shows our file. It makes its own smaller copies, and the phone shows one of those.

**B1. Our finished files carry the wrong colour labels.**
- Our three finals use the old TV colour rule (BT.601) and the full brightness range, and two of the four labels are missing. Measured by us with ffprobe. [certain]
- YouTube asks for BT.709 colour for normal video, and says it converts full range to limited range. [YouTube upload advice](https://support.google.com/youtube/answer/1722171?hl=en) [certain]
- By YouTube's own rules our files should survive this fairly well. We worked that out from its page and did not test it. [our guess]
- If YouTube did read them wrongly, the average error would be 7.8 steps of 255 (wrong range), 3.3 (wrong colour rule) or 8.8 (both). Measured by us as arithmetic. [certain]
- Whether it does read them wrongly is not known.
- **What we do:** one tested command makes a clean upload copy with the right colours AND the right labels. The colours move by less than 0.7 of 255 on average. Measured by us on 3 seconds of a real final. [certain]
- The labels alone are not enough: a new label on old numbers creates the error. [Encoding guide](https://academysoftwarefoundation.github.io/EncodingGuidelines/ColorPreservation.html) [strong]
- The exact command is in `.claude/skills/phone-screen/references/PIPELINE.md`, section 3.

**B2. A Short is shown in several sizes, and the small ones are normal.**
- One 1080x1920 Short from August 2025 had copies at 1080, 720, 608, 480, 360, 240 and 144 pixels on the short side. [Format table](https://forums.linuxmint.com/viewtopic.php?t=452117) [strong]
- The 608x1080 copy gets only about 434 to 454 kbit/s in its lighter version. Two measured Shorts agree. [Second table](https://gist.github.com/MartinEesmaa/2f4b261cb90a47e9c41ba115a011a4aa) [strong]
- Which copy the iPhone app picks is not published. We plan for 720 and 608 as ordinary cases. [our guess]
- The app loads the next Short before the viewer swipes, so the size is often chosen before they see it. [Swipe Along study, 2022](https://par.nsf.gov/servlets/purl/10382657) [strong]
- **What we do:** every draft is squeezed through a stand-in for these copies and looked at. The stand-in is a different encoder from YouTube's. [our guess]
- What the stand-in kept of the fine detail in our words and faces is in section A5. Measured by us. [certain as a measurement of the stand-in; our guess as a picture of YouTube]

**B3. Our film grain does not reach the phone.**
- Grain is random, so an encoder cannot predict it. Taking it out saved up to half the data on very grainy film. [Norkin, 2018](https://norkin.org/pdf/DCC_2018_AV1_film_grain.pdf) [strong]
- What our finished files still hold: about 0.3 to 0.5 levels of 255 of moving grain where the picture is still (0.1 to 0.2 % of the range). Measured at fifteen moments in each of three finals. [certain, our measurement]
- An experiment without a render: the wrapper's grain worked out from its code, laid over real frames of three still scenes, encoded twice as our render and master do, then squeezed through the three stand-in streams. Put in at 3.5 %: 1.1 to 1.4 levels. Left after our two encodes: 0.7 to 0.9. Left in every stream: 0.2 to 0.4, **the same as with no grain at all**. [strong for the stand-in; our guess for YouTube's own encoder]
- What the grain costs: our own file is 1.7 to 2.1 times bigger (3.8 to 8.0, 4.1 to 7.7 and 6.9 to 11.4 Mbit/s). What it does not cost: the detail kept in words and faces and the likeness of the picture are the same to the second decimal. So "grain takes data from lines and faces" is not what we measured at these rates. [certain as a measurement of the stand-in]
- **What we do:** nothing in finished videos. For new Shorts grain 0 is the candidate: it is not seen on a phone, the files halve, one filter less on every frame. One render test first (one shot at grain 0 and at the default, `python tools/phone_view.py <clip> --grain`), because the strength of the real grain was worked out, not rendered. [our guess until that test]
- Not measured: bands in dark gradients. Since the grain does not survive the stream, it cannot hide bands there. The table is in `.claude/skills/phone-screen/references/PIPELINE.md` section 4.1.

**B4. Soft dark gradients break into bands.**
- Common video formats all make bands in smooth areas at low data rates, and a second encode sharpens the edges of the bands. [Study, 2020](https://arxiv.org/pdf/2002.11891) [strong]
- Our two darkest browns are only about 8 brightness steps apart. A wide soft dark edge over a dark wall has only 3 to 6 steps, so each band is 155 to 311 pixels wide. Arithmetic. [certain]
- **What we do:** no wide vignette over a dark plain wall. Put texture or a pool of light there.

**B5. Thin lines fade and shimmer.**
- A 1 pixel line keeps only 37 to 61 % of its contrast after the 720 and 608 copies, a 2 pixel line 69 to 96 %, a 4 pixel line all of it. Arithmetic, before any compression. [certain]
- The loss changes with the line's exact place, so a thin line flickers when the camera drifts. [strong]
- **What we do:** 4 pixels or more for anything that must be seen. Nothing at 1 to 2.

**B6. Thin red things lose their red.**
- Video stores colour at half size. A 1 pixel red stripe on dark brown keeps about two thirds of its red, an 8 pixel one nearly all. Arithmetic. [certain]
- In one measured picture, red text came out far worse than with full colour storage. [Test, 4 December 2026](https://dev.to/masonwritescode/fix-blurry-red-text-and-shifted-colors-in-ffmpeg-screen-recordings-2nlb) [strong]
- **What we do:** no thin red text or red lines on dark. Red needs an area 8 pixels wide, or a light edge.

**B7. Fast motion and hard cuts are softer for a moment.**
- Clips with a lot of movement scored lowest in a 2021 measurement. [Swipe Along](https://par.nsf.gov/servlets/purl/10382657) [strong]
- A hard cut needs a whole new picture, so the first frames after it are the softest. General knowledge about video; no YouTube measurement was found. [strong]
- The very first second is not at special risk: a study of 10,000 Shorts found MORE data in the early parts. [IFIP 2026](https://dl.ifip.org/db/conf/networking/networking2026/1571253758.pdf) [strong]
- **What we do:** hold a key word or key face for at least 6 frames after a cut. [our guess]

**B8. 30 frames a second is right.**
- YouTube asks for the speed the video was made in. [Upload advice](https://support.google.com/youtube/answer/1722171?hl=en) [certain]
- 60 frames get only about 1.7 times the data for twice the pictures. [Google's VP9 guide](https://developers.google.com/media/vp9/settings/vod) [certain]
- "Shorts prefer 60" is folklore: no statement and no measurement was found. [weak]
- **What we do:** stay at 30.

**B9. Uploading in 4K is not proven to help.**
- YouTube's help page says 1080p is the most for a Short. [Help page](https://support.google.com/youtube/answer/10059070?hl=en) [certain]
- App logs from late 2026 show Shorts with 4K copies, so the page and the system disagree. [Log, 10 December 2026](https://github.com/MorpheApp/morphe-patches/issues/6184) [strong]
- One wide video got a better format only when uploaded larger. [Test, 31 October 2026](https://www.365i.co.uk/news/2026/10/31/youtube-video-playing-in-240p-upload-fix/) [strong]
- But a plain 1080 Short already had that better format. [Format table](https://forums.linuxmint.com/viewtopic.php?t=452117) [strong]
- So whether a larger upload looks better on a phone is open. [debated]
- **What we do:** upload 1080x1920. One small private test could settle it.

**B10. YouTube may "improve" the picture by itself.**
- In August 2025 it confirmed a test on some Shorts that sharpened and smoothed them by machine. [Tubefilter](https://www.tubefilter.com/2025/08/25/youtube-machine-learning-generative-ai-upscaling-shorts/) [strong]
- Its help page says it may change brightness, colour, clarity and sound on some videos, and gives an opt-out. [Help page](https://support.google.com/youtube/answer/16619284) [certain]
- Whether this is on by default for Shorts is not known.
- **What we do:** in Studio on a computer, Settings, Channel, Advanced settings, untick the enhancement options. For ink outlines and flat colour, off is safer. [our guess]

**B11. The good copies come later.**
- Low quality appears first, higher quality after some time. [Help page](https://support.google.com/youtube/answer/71674) [certain]
- **What we do:** upload a few hours before publishing. The hours are ours. [our guess] Never upload again because the first hour looks soft.

**Not known:** which copy the Shorts feed picks, the default quality, how many plays are at 720 or below, whether Shorts are made equally loud, and the data rates of any drawn Short.

## C. The eye at arm's length

**In one line:** size, contrast and stillness decide what is seen on a phone.

**C1. How far away the phone is.**
- Young adults hold it about 36 cm away for messages and 32 cm for web pages. [Bababekova, 2011](https://pubmed.ncbi.nlm.nih.gov/21499163/) [strong]
- During an hour of reading it came down to about 28 to 29 cm. [Long, 2017](https://pubmed.ncbi.nlm.nih.gov/27716998/) [strong]
- People who need reading glasses hold it farther, about 39 cm. [Boccardo, 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8093538) [strong]
- Nobody has measured adults while they WATCH VIDEO on a phone. We use 30 cm and check at 36 cm. [our guess]
- On a 6.1 inch iPhone one pixel of our frame is 0.0663 mm. On a small iPhone SE it is 0.0541 mm. Measured by us from the phones' sizes, with the video filling the height. [certain]

**C2. How big words must be.**
- The American office standard asks for letters of at least 16 arcmin and prefers 22 to 30. An arcmin is a sixtieth of a degree. [ANSI/HFES 100-2007](https://cdn.shopify.com/s/files/1/1358/2307/files/ANSI_HFES_100-2007_27E2.pdf) [certain]
- When people only glance, letters a quarter smaller needed 26 to 62 % more time. [Dobres, 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC5213401) [strong]
- One in eight Americans over 50 sees poorly up close with the glasses they really use. [Zebardast, 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC5253305) [strong]
- No study gives the best caption size for a phone. Our sizes come from the standards. [our guess]

| Words (height of a capital) | Build to at least | The check fails under |
|---|---|---|
| Note, reference | 26 px | 21 px |
| Label, verse | 32 px | 26 px |
| Caption, headline, key word | 48 px | 39.5 px |

- **Where the table's numbers come from.** Note: 16 arcmin, the standard's least. Label and verse: 20 arcmin, OUR CHOICE (above the least, under the standard's "should be 22 to 30"). Caption, headline, key word: 30 arcmin, OUR CHOICE for words read at a glance (the top of that range). Every pixel number then ASSUMES a distance: "the check fails under" is the angle at 30 cm on a 6.1 inch iPhone, "build to" is the angle at 36 cm on it and at 30 cm on a 4.7 inch iPhone. Phone use in general was measured at 29 to 37 cm; nobody has measured watching Shorts. At 40 cm every number would be a ninth higher. [our guess for the distance]
- **What is proposed:** the label floor from 30 to 32 pixels and the note floor from 22 to 26. A small step in the safe direction, as sure as the assumed distance. Captions (60), headlines (54), key words (60), verses (34) and references (26) already pass.

**C3. Capitals, plain letters, bold.**
- Near the size limit capitals read better than small letters. At larger sizes the advantage is gone. [Arditi and Cho, 2007](https://pmc.ncbi.nlm.nih.gov/articles/PMC2016788) [strong]
- For full sentences captioners prefer normal mixed letters. [DCMP](https://dcmp.org/learn/601-captioning-key---presentation-rate) [certain]
- Letter strokes of about 10 to 15 % of the letter height read best. [FAA guidance](https://hfcc.dot.gov/publications/docs/GeneralGuidance/zz_FAA_GeneralGuidanceDoc_Chapter_03_Section_02.html) [certain]
- **What we do:** capitals for one to three words, mixed letters for verses.

**C4. Contrast.**
- The web standard asks 4.5 to 1 for text and 3 to 1 for large text. [W3C](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) [certain]
- That number is a sensible agreement built on an old office rule, not an experiment. [W3C](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) [certain]
- The glass of a phone throws back about 4 to 5 % of the light that falls on it. [Chen, 2017](https://api.creol.ucf.edu/Publications/12305.pdf) [strong]
- That light is added to every part of the picture, so dark tones drown first. [Chen, 2017](https://api.creol.ucf.edu/Publications/12305.pdf) [strong]
- In an office the reflection is about 7 nits, already brighter than our darkest brown at 4 nits. Arithmetic with typical values. [certain]
- **What we do:** words at least 4.5 to 1 against what touches them. An outline counts only from 4 pixels. Never two dark colours side by side when the story needs both.
- **Dark scenes:** the brightest parts should be over about 56 of 255 to survive beside a bright window, and over about 28 to be seen at all in a lit room. Worked out by us. [our guess]

**C5. Faces.**
- A photographed face made from 15x10 points can no longer be read reliably. At 30x20 joy and surprise still work, sadness mostly not. [Du and Martinez, 2011](https://pmc.ncbi.nlm.nih.gov/articles/PMC3702732) [strong]
- Simple drawn faces are read FASTER than photographs. [Kendall, 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC5256461) [strong]
- In drawn faces the mouth carries joy and the eyebrows carry sadness. [Zhang, 2021](https://www.frontiersin.org/articles/10.3389/fpsyg.2021.687974/full) [strong]
- Where a person is looking is clear up to a certain distance, then suddenly not at all. [Watt, 2007](https://dspace.stir.ac.uk/bitstream/1893/1679/1/Watt6.pdf) [strong]
- **What we do:** a head under 55 pixels wide carries no feeling on a small copy. From 55 to 110 only joy or surprise. For anything finer, 110 or more. [our guess]

**C6. Small things and lines.**
- For car screens, read at a glance, a symbol should be at least 41 arcmin, best 85. [FHWA](https://www.fhwa.dot.gov/publications/research/safety/03065/03.cfm) [weak] [summary]
- On real phones, with good eyes and no hurry, clear icons were still read at 0.7 mm. That is a floor, never a goal. [Ledermann, 2022](https://repositum.tuwien.at/handle/20.500.12708/139892) [strong]
- Two line weights must differ by at least 1.5 times to be told apart. [Ledermann, 2022](https://repositum.tuwien.at/handle/20.500.12708/139892) [strong]
- A very thin line does not look thin, it looks grey, so it goes first in sun or on a dim screen. [our guess]
- **What we do:** a prop the story needs is at least 54 pixels, better 112. Ink lines 4 pixels or more, detail inside a shape 5 or more.

**C7. Motion.**
- The eye needs about 155 thousandths of a second to start following something. [Tavassoli, 2009](https://pmc.ncbi.nlm.nih.gov/articles/PMC2928002) [strong]
- When it follows, the thing smears by the distance it moves in one frame. A faster phone does not repair a 30 frame video. [Johnson, 2015](https://escholarship.org/uc/item/7vc8b2tx) [strong]
- Camera pans at 30 frames show clear stepping, and it grows with speed and brightness. [Chapiro, 2019](https://iheartla.github.io/heartdown/CaseStudies/static/gallery_res/Judder/judder.html) [strong]
- After a cut, viewers' eyes come together again after about ten frames. [Loschky, 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC4659561) [strong]
- **What we do:** words are read at rest. We warn when a word moves more than one stroke width a frame for 0.3 seconds, and fail it above two. [our guess]

**C8. Flashes: a hard limit.**
- Never more than three flashes in one second over more than a quarter of the picture, and no flashing deep red. [ITU-R BT.1702](https://www.itu.int/rec/R-REC-BT.1702) [certain]
- One short white or gold flash of ours counts as one and is fine. [strong]

**C9. Time on screen.**
- Netflix keeps every subtitle at least five sixths of a second: 25 of our frames. [Netflix](https://partnerhelp.netflixstudios.com/hc/en-us/articles/215758617) [certain]
- The BBC plans about 0.33 to 0.375 seconds a word. [Quoted here](https://www.clevercast.com/bbc-subtitling-guidelines) [weak] [summary]
- The eye finds a new word about 0.2 to 0.35 seconds after a cut if it is looking elsewhere. [our guess]
- The kind of place in a picture is clear after about 0.1 seconds. [Greene and Oliva, 2009](https://pmc.ncbi.nlm.nih.gov/articles/PMC2742770) [certain]

**C10. One word at a time.**
- The closest study showed 1, 6 or 12 words at a time over a video. One word at a time made the video harder to follow and was liked least. [Glasser, 2021](https://par.nsf.gov/servlets/purl/10253921) [strong]
- Its viewers were deaf or hard of hearing and had no sound, so it is only a hint for hearing viewers.
- Nobody has tested this on Shorts with sound. It is our biggest gap.
- **What we do:** keep our 1 to 3 words, and when a line can hold a phrase that belongs together, show the phrase and not the single word. A direction, not a law: the study's viewers had no sound. [our guess]

**C11. How many things at once.**
- People hold about 3 to 5 things in mind, not seven. [Cowan, 2001](https://pubmed.ncbi.nlm.nih.gov/11515286/) [weak] [summary]
- While a subtitle is up, the eyes are on it for 40 to 67 % of its time in one film and 39 to 58 % in another. [Szarkowska, 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC6007935) [strong]
- In lessons, repeating the full spoken text on screen makes learning a little worse; two or three key words help. [Review, 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10192876/) [strong]
- **What we do:** at most two fresh things besides the caption. This is our craft choice, not a measured number. Hide the caption while a card shows the same words, and put words near where the eyes already are.

**C12. Hands.**
- Of 1,333 people watched in public places, about 41 % were not touching the screen at all. [Hoober, 2013](http://www.uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php) [strong]
- In the commonest student grip the thumb rests on the middle or the bottom of the screen. [Study, 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11265474) [strong]
- How much a hand hides during watching was never measured. The app's own buttons and title hide more. [strong]
- **What we do:** nothing important in the lower quarter, on either side. [our guess]

**C13. Sound off.**
- There is no trustworthy number for how many Shorts are watched without sound.
- The famous 85 % is about Facebook in 2016, when videos started muted. [Digiday](https://digiday.com/media/silent-world-facebook-video/) [weak]
- In Britain 30 % of adults, and 53 % aged 18 to 24, like subtitles on. [YouGov, October 2026](https://yougov.com/en-gb/articles/55819-most-young-people-now-watch-tv-and-movies-with-the-subtitles-on) [strong]
- **What we do:** the first two seconds and the main point must work with no sound.

**C14. Where people watch.**
- In one US survey 69 % mainly watch short video while relaxing, such as at home or before bed, and 81 % on a phone. [Media.net, 2025](https://www.media.net/press/consumers-short-form-video-study) [weak]
- 87 % of US adults sleep with the phone in the bedroom. [AASM, 2023](https://aasm.org/wp-content/uploads/2023/11/sleep-prioritization-survey-2023-phones-in-the-bedroom.pdf) [strong]
- **What we do:** test dark shots on a dimmed, warm screen in a dark room, not only on a bright one.

**Famous numbers that are folklore**
- "85 % watch without sound": Facebook in 2016, not Shorts.
- "80 % more likely to finish with captions": what people SAID, not what they did.
- "95 % of YouTube is watched with sound": that was about ads.
- "Word-by-word captions keep people watching": no controlled study was found.
- "The brain reads a picture in 13 thousandths of a second": plan with 100.
- "People can hold 7 things in mind": use 3 to 5.
- "Adults read 300 words a minute": the average is about 238.
- "The thumb zone": designers' drawings of where a thumb can tap, not of what a hand hides.
- "A face should fill X % of the frame": no source was found.
- "Special dyslexia fonts help": 15 studies together found no effect.

## D. Other things that change how we size, place, colour or animate

- **Television.** Over 2 billion hours of Shorts a month are watched on TVs. [TechCrunch, May 2026](https://techcrunch.com/2026/05/14/youtube-viewers-watch-2-billion-hours-of-shorts-on-tvs-each-month/) [strong] There the picture is large and bands in dark areas show more. [our guess] Shorts are still mostly a phone thing.
- **A dark room with a dimmed, warm screen** is a normal case. [strong] Apple's Night Shift makes the screen warmer. [Apple](https://support.apple.com/en-us/109351) [certain] At full strength it cut blue light by 80 % on one iPhone. [DisplayMate](https://www.displaymate.com/iPhoneX_ShootOut_1a.htm) [strong] So never tell the story with blue against brown. Use light against dark.
- **Low Power Mode** dims the screen. [Apple](https://support.apple.com/101604) [certain] How many people use it is not known.
- **The phone's own speaker.** Many people play clips aloud without headphones. [Ofcom, 2022](https://www.ofcom.org.uk/media-use-and-attitudes/media-habits-adults/loudcasting-headphone-free-listening-habits-revealed) [weak] [summary] Deep bass is lost there, so the voice must carry. [our guess]
- **The silent switch.** On an iPhone the app decides whether the switch mutes it. [Apple](https://developer.apple.com/library/ios/documentation/Audio/Conceptual/AudioSessionProgrammingGuide/AudioSessionCategoriesandModes/AudioSessionCategoriesandModes.html) [certain] What YouTube does is not stated anywhere we found. **Ten-second test:** put an iPhone on silent, open a Short, listen.
- **Loudness.** YouTube turns loud normal videos down and does not turn quiet ones up. [Production Advice](https://productionadvice.co.uk/stats-for-nerds/) [strong] For Shorts nobody has shown it. We stay at -14 LUFS.
- **Older viewers.** At 70 people need about twice the contrast of a 20-year-old for fine detail, and about three times in very dim light. [Owsley, 2011](https://pmc.ncbi.nlm.nih.gov/articles/PMC3049199) [strong]
- **Colour-blind viewers.** About 8 % of men of European descent have trouble with red and green. [Birch, 2012](https://pubmed.ncbi.nlm.nih.gov/22472762/) [weak] [summary] To some of them red looks 30 to 50 % darker, so red on black is the worst choice. [W3C notes](https://www.w3.org/WAI/GL/low-vision-a11y-tf/wiki/CVD) [strong]
- **A yellow word among white words** differs almost only in colour. On a dim warm screen the two move closer. Give it size, a pop or a box as well. [our guess]
- **Right and wrong marks:** the shapes (tick, cross) must do the work, not only green and red.
- **Dyslexia.** Special fonts do not help. [Review, 2026](https://strathprints.strath.ac.uk/id/eprint/97732) [certain] Plain letters with clear gaps are enough. [strong]
- **New iPhone glass.** The iPhone 17 may reflect only about 2 %, but 4.6 % again with an ordinary screen protector. [A protector maker's test](https://astropad.com/blog/iphone-17-fresh-coat-reflection-data/) [weak] [summary] Plan with the higher number.
- **Outdoor brightness** over 1,000 nits was reached only with automatic brightness on, on the one phone measured. [DisplayMate, 2022](https://displaymate.com/iPhone_14Pro_ShootOut_1P.htm) [strong]
- **Polarised sunglasses** can darken a screen. Nothing in the picture fixes that. [our guess]
- **Safe areas.** The old television margins protected against sets that hid the edges. A phone draws buttons ON TOP instead, mostly at the bottom and the right. [EBU R 95](https://tech.ebu.ch/docs/r/r095.pdf) [strong]
- **An official safe area for ordinary Shorts** was not found. Google has one for ads only. [Google](https://support.google.com/google-ads/answer/9128498?hl=en) [certain] Two people measured a real screenshot of the app in October 2026 (section A1); the owner's own phone would make a third.
- **HDR.** An HDR Short just before ours could make ours look dull. [our guess] There is no reason for us to upload HDR.
- **AI upscaling** is for uploads below 1080p. [9to5Google, October 2025](https://9to5google.com/2025/10/29/youtube-adds-ai-upscaled-super-resolution-for-low-quality-videos/) [strong] One more reason never to upload smaller.

## Where new evidence disagrees with a rule we have

**Our rules**

1. **Grain at 3.5 %.** Our own measurement wins over both the old rule and the textbook warning: on a stand-in of YouTube's streams the grain is simply gone, and it harms nothing but the size of our file (section B3). [strong for the stand-in] Grain 0 is the candidate for new Shorts, after one render test. [our guess until then]
2. **An 18 % vignette.** The arithmetic wins over a dark plain wall: only 3 to 6 brightness steps, so wide bands. [certain] There, use texture or a pool of light instead.
3. **Uploading the render as it is, full range and BT.601.** YouTube's page wins, because it asks for BT.709. [certain] The upload copy is now converted.
4. **CRF 18 for the final.** CRF 14 for the upload copy, because YouTube encodes it a second time. The number is ours. [our guess]
5. **Captions of a very few words at a time.** The one study with a video says single words make it harder to follow. [strong] Its viewers had no sound, so it is a direction, not a law, and our own measured videos decide. Nothing changes in the kit; prefer a phrase that belongs together over a single word when the line can hold it. [our guess]
6. **Label floor 30 and note floor 22.** 32 and 26 are proposed: the standard's least is 16 minutes of arc and it says characters should be 22 to 30; at an ASSUMED 30 to 36 cm a 32 px label is 20 to 24 and a 26 px note 16.5 to 20. As sure as that distance, which nobody has measured for Shorts. [our guess for the distance]
7. **"At most two fresh things besides the caption."** No disagreement with the evidence, but no proof either. Keep it as a craft choice. [our guess]
8. **A pop of 3 to 6 frames.** It is over before the eye arrives. [our guess] Keep it as a signal, but the word must then stand still long enough to be read.
9. **Red and yellow for key words.** Red on dark loses twice, in the video copy and for colour-blind viewers. Give red a light edge or a light card. [strong] Give yellow size as well as colour. [our guess]
10. **Safe area.** Section A wins over the old three boxes: the bottom 22 % stays, the sides go from 44 to 90 px, the right column from x 918 below y 864 to x 870 below y 640, and the app's top row is new (every word at the top starts at y 260 or lower, on either side: search and menu icons at the right, a back arrow at the left); the bottom line is y 1490. An outside guide gives 22 % at the bottom and 12 % at the right for Shorts. [AdManage](https://admanage.ai/youtube-shorts-safe-zone) [weak] [summary] Nothing is official, so a real screenshot beats all of it: two published ones do (section A1).
11. **The raw notes beside this file** assume in two places that a phone shows the whole width of a 9:16 video. Section A1 measured the opposite on YouTube's web player (the height is filled, the sides are cut). A1 wins; both raw files carry a pointer.
12. **This report's own first table of the button column** (five buttons, starting 312 points above the tab bar, from YouTube's June 2026 pictures). Two measurements of the app in October 2026 win: six buttons, 351 to 356 points. A measurement beats a picture, and a newer measurement will beat this table: the tools print a warning when the table is 240 days old. [strong]
13. **"A centred caption line 660 px wide at most"** (version 1 and 2 of this report and of the hand-over). Wrong by our own code: the caption block is centred on x 490, so the limit is 760 px. [certain]
13b. **This report's second table** (the text block from y 1629 on a 6.3 inch iPhone; the 16:9 SE in the level that fails: buttons from y 828, block from y 1504; "a corner label goes left"). An independent check on 2026-12-24 found three faults: the block was drawn lower than both published readings; videos were failed for a phone nobody measured; and the left corner is where the back arrow sits. The final table (2026-12-24 09:13 PST) takes the tallest measured block, fails only on the notch and Dynamic Island iPhones and names the sizes, and starts every top word at y 260. [strong]
14. **The text-size check judged a word once for the whole video**, at its commonest size, so one wide caption could hide behind the same word elsewhere. The picture wins: it now judges every time a word is on screen (`tools/qa_text_size.py`), and so does the phone check. [certain]

**Where the sources disagree with each other**

1. **Largest Short:** help page 1080p, app logs 4K. Trust the logs for what the system does.
2. **Does a larger upload help at 1080?** One test says yes, one Short shows no need. Trust neither until we test. [debated]
3. **AV1, the newest format, for small channels:** a community note says popular videos only, YouTube's figures say over 90 % of watch time. Trust YouTube for the whole; unknown for us. [debated]
4. **Data rate of the 360 copy:** 170 to 350 in the format tables, 850 in one study. Trust the tables, because the study probably counted picture and sound together. [our guess]
5. **How light an iPhone shows our dark scenes:** Mac reports say lighter, the measured screen says normal. Trust normal, not proven. [debated]
6. **Night Shift use:** 10 % in a study, 25 to 49 % in groups that chose themselves. Use 10 to 25 %. [debated]
7. **Contrast for older viewers:** a draft standard says nearly 3 times at 65, a review says about 2 in good light and 3 in very dim light. Trust the review: 2 indoors, 3 to be safe.
8. **Two ways to count contrast (WCAG 2 and APCA):** they differ most on dark backgrounds, and APCA has no published proof. Ask for 4.5 to 1 AND a decent APCA value, plus an outline.
9. **Smallest sign:** 7 to 15 arcmin on real phones without hurry, 41 to 85 in cars at a glance. A Short is a glance, so trust the car numbers.
10. **Subtitle speed:** 12, 15 or 20 letters a second. Trust the BBC's middle and use 20 as the ceiling, because our viewer also has a moving picture.
11. **Captions that repeat the voice:** one side says they cost learning, the other that they help everyone. Both are right for different people. Keep them, keep them short, never show the same words twice at once.
12. **13, 27 or 100 thousandths of a second for a picture:** trust the stricter tests: 100 for the gist, 500 and more for detail.
13. **How fast the eye can follow:** 90 degrees a second in a laboratory, about 20 in normal use. Trust 20 for "seen" and near zero for "read".
14. **What pulls the eye, movement or its start?** Not settled, and it hardly matters: a thing that starts to move does both. [debated]
15. **Space a letter needs at the edge of sight:** 0.4 to 0.7 of its distance from where we look. Use 0.5, and better, put words near the eyes.
16. **Four fixed places in the mind, or one shared store?** Not settled. Both sides say the number falls when the task is harder, so stay under four. [debated]
17. **How many watch without sound:** 25, 69 or 85 % on one side, 95 % of ads audible on the other. Different places, years and questions. Trust none of them for Shorts.
18. **How far away the phone is in bed:** the only study measured to the hand, not to the screen. Use the sitting numbers and treat bed as closer, but unknown.

