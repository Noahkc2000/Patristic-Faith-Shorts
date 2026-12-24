# GEOMETRY: what an iPhone in the YouTube app does to a 1080 x 1920 Short

Read 2026-12-24. Platform facts go stale: the tools print `WARN  TABLE` after 240 days; SKILL.md section 10 says what
to do then. The picture of this page: `references/geometry.svg` (a text file; make it again with
`python tools/phone_view.py --svg .claude/skills/phone-screen/references/geometry.svg`).
The numbers live in ONE place, `tools/phone/geometry.py`. Never type them by hand: ask the tool
(`python tools/phone_view.py --table`, `--mm`, `--diagram`, `--zones`).

## 1. What to do (the short form)

1. Words stay between **x 90 and x 990**. Tall phones cut the sides off.
2. From **y 640 down, words stay left of x 870**. That is the button column in the worst case (on today's tall
   iPhones the six buttons start at y 1024 to 1139; on a 16:9 iPhone SE, worked out, at y 828).
3. Nothing to read above **y 170** (clock, Dynamic Island).
4. In the app's top row nothing to read **right of x 793 above y 253** (the search icon and the three dots). A line
   that runs the full width starts at **y 255** or lower.
5. Nothing important below **y 1492**. The old "bottom 22 %" line (y 1498) was right.
6. The caption band (62 to 72 % down, y 1190 to 1382) is clear on every iPhone. It stays. A caption line ends at
   x 870 or less: 760 px wide, because our caption block is centred on x 490.
7. Give the Short a title that fits ONE line. A two-line title plus a label row lifts the title block to y 1337 on
   an old 16:9 iPhone and covers the lower part of a two-line caption.
8. Faces and key props follow the same shapes. A face may sit in the dimmed strip above the title block; it may not
   sit under the title block or the buttons.

## 2. How the video is fitted (the one fact everything else follows from)

The player area is the full width of the screen and the height from the top of the screen down to the tab bar.
A 9:16 video is scaled until it FILLS that area. What sticks out is cut off.

- On a tall phone (19.5:9, every iPhone since the iPhone X) the area is taller than 9:16, so the video fills the
  HEIGHT and the two SIDES are cut: 46 to 56 of our pixels on each side.
- On a 16:9 iPhone (SE 2 and 3, iPhone 8) the area is shorter than 9:16, so the video fills the WIDTH and the top and
  bottom are cut: about 70 of our pixels each. [worked out from the same rule; nobody has published a measurement]

Evidence, read 2026-12-24:
- **A screenshot fitted to its source frame** (GitHub, astrojams1/skills, pull request 80, merged 2026-10-21): an
  untouched iPhone 16 Pro screenshot (1206 x 2622) of the owner's own Short, matched by computer to the 1080 x 1920
  frame it was made from: scale 1.238, match 0.997. 2,377 of the 2,622 rows hold video (the bottom bar is 81.7
  points). **54 px of the frame are cut off each side.** Top band above y 245 (status bar to y 108, then back,
  search and menu at y 177 to 245); the column of buttons right of x 898 from y 1061 ("like, comment, save, share,
  remix, then the sound thumbnail"); the bottom stack below y 1534 (an owner's view, with extra rows).
  https://github.com/astrojams1/skills/pull/80 [strong: one phone, method shown, numbers reproducible]
- **A second measurement** (fooh.com, "Measured by FOOH on iPhone 17 Pro, October 2026"): 234 px top, 366 px bottom,
  **53 px left**, 174 px right. Its drawing is in iPhone points (402 x 874): tab bar from 793; search glyph at x 315
  to 333, the three dots at x 372, a third icon (cast) at x 266 to 287, all ending 96 points down; six buttons one
  every 60 points, the top glyph at 442 points, the sound tile at 739 to 773; the title stack from 678 points.
  https://fooh.com/tools/safe-zones/youtube-shorts [strong for the numbers that agree with the first; weak for the
  cast icon, which only this drawing has]
- **A test picture with a red border** on an iPhone 14, August 2025 (note.com/ichiro2077): both side bands gone, top
  and bottom kept; on a 9:16 screen the opposite. [strong for the direction, no numbers]
- YouTube's mobile WEB Shorts player, measured by us in a browser at seven phone sizes: `object-fit: cover`; a 9:16
  video got the box x from -43 to 436 in a 393 wide page. [certain, for the web player; it cuts about twice as much
  as the app, because on the web the picture runs under the browser's own bars]
- YouTube itself publishes nothing about this for ordinary Shorts. [certain]

This table against the two measurements on a 6.3 inch iPhone: side cut 52 px (measured 54 and 53); buttons from
x 899, y 1058 (898, 1061 and 906, 1071); top icons end at y 238 (245 and 232); title block from y 1629 (the drawn
stack starts at 1642; the owner's view with extra rows at 1534).

Scale for one phone: `s = (screen height - 49 - home indicator) / 1920` points per frame pixel (when the height is
filled). iPhone 15: (852 - 49 - 34) / 1920 = 0.4005; 1080 x 0.4005 = 432.5 points of picture on a 393 point screen, so
(432.5 - 393) / 2 / 0.4005 = 49 px are cut from each side.

## 3. The table (frame pixels; y grows downward)

| Phone class | Points | Screen width | 1 frame px | Cut off each side | Cut top and bottom | Clock strip to y | Top right icons | Buttons from (x, y) | Buttons, worst y | Title block from y | Title block, worst y |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `se` 4.7 in, 16:9 (iPhone SE 2 and 3, iPhone 8) | 375 x 667 | 58.4 mm | 0.0541 mm | 0 px | 70 px | 128 | x > 829, y < 231 | 927, 828 | 649 | 1504 | 1337 |
| `mini` 5.4 in (iPhone 12 mini, 13 mini) | 375 x 812 | 57.6 mm | 0.0584 mm | 46 px | 0 px | 132 | x > 805, y < 226 | 894, 985 | 822 | 1604 | 1451 |
| `n61` 6.1 in notch (iPhone 12, 13, 14, 16e) | 390 x 844 | 64.6 mm | 0.0657 mm | 48 px | 0 px | 119 | x > 812, y < 209 | 898, 1024 | 868 | 1617 | 1471 |
| `di61` 6.1 in Dynamic Island (iPhone 14 Pro, 15, 15 Pro, 16) | 393 x 852 | 65.1 mm | 0.0663 mm | 49 px | 0 px | 147 | x > 813, y < 237 | 898, 1034 | 879 | 1620 | 1476 |
| `di63` 6.3 in (iPhone 16 Pro, 17, 17 Pro, 18 Pro) | 402 x 874 | 66.6 mm | 0.0682 mm | 52 px | 0 px | 150 | x > 817, y < 238 | 899, 1058 | 908 | 1629 | 1488 |
| `air` 6.5 in (iPhone Air) | 420 x 912 | 69.6 mm | 0.0715 mm | 54 px | 0 px | 158 | x > 825, y < 241 | 904, 1098 | 954 | 1642 | 1508 |
| `n67` 6.7 in notch (iPhone 12 / 13 Pro Max, 14 Plus) | 428 x 926 | 71.2 mm | 0.0730 mm | 53 px | 0 px | 107 | x > 829, y < 189 | 907, 1112 | 970 | 1647 | 1515 |
| `di67` 6.7 in Dynamic Island (14 Pro Max, 15 Plus / Pro Max, 16 Plus) | 430 x 932 | 71.2 mm | 0.0732 mm | 54 px | 0 px | 133 | x > 830, y < 215 | 906, 1117 | 977 | 1649 | 1518 |
| `di69` 6.9 in (iPhone 16 Pro Max, 17 Pro Max, 18 Pro Max) | 440 x 956 | 72.9 mm | 0.0753 mm | 56 px | 0 px | 136 | x > 832, y < 216 | 907, 1139 | 1003 | 1656 | 1528 |
| `a20x9` Android 20:9, 6.2-6.7 in (Pixel 8 / 9 class) | 412 x 915 | 64.1 mm | 0.0682 mm | 70 px | 0 px | 91 | x > 811, y < 173 | 889, 1110 | 969 | 1646 | 1514 |

"Worst y" = the busiest interface: one more button in the column, a two-line title, one more row under it
("Includes paid promotion", "Altered or synthetic content", a link, a tag row), a back arrow at the top left and a
cast icon in the top row. Only the `di63` row has been measured on a real phone (by others); every other row is the
same layout in points on another screen size.

## 4. The three levels the checks use

| Level | What it is | Sides | Clock strip | Top right icons | Buttons | Title block |
|---|---|---|---|---|---|---|
| `modern` | every tall iPhone since 2020, one-line title | 56 | y < 158 | x > 812, y < 241 | x > 898 from y 1024 | from y 1617 |
| `iphones` | EVERY iPhone class incl. the 16:9 SE and the mini, one-line title | 56 | y < 158 | x > 805, y < 241 | x > 894 from y 828 | from y 1504 |
| `worst` | every phone in the table, the busiest interface | 70 | y < 158 | x > 676, y < 241; back arrow x < 152 | x > 889 from y 649 | from y 1337 |

The keep-out a builder works to adds air (12 px; 20 px at the glass edge):

| Level | Left | Right | Top | Corner | Buttons | Bottom |
|---|---|---|---|---|---|---|
| `modern` | x < 76 | x > 1004 | y < 170 | x > 800 and y < 253 | x > 886 from y 1012 | y > 1605 |
| `iphones` | x < 76 | x > 1004 | y < 170 | x > 793 and y < 253 | x > 882 from y 816 | y > 1492 |
| `worst` | x < 90 | x > 990 | y < 170 | x > 664 and y < 253 (and a back arrow: x < 164, y < 253) | x > 877 from y 637 | y > 1325 |

The card rounds these to one easy set: x 90 to 990; y 170; x 793 / y 253 (a full-width line from y 255); x 870 from
y 640; y 1492. The same six `iphones` boxes are written to `tools/phone/cover_zones.json` (`--zones`), which
`tools/review_pack.py` reads.

How `tools/qa_phone.py` grades a text:
- **failed row**: half a letter or more (`max(8 px, 0.35 x capital height)`) lies inside a BARE `iphones` shape, for 0.3 s or more.
  When the text is clear on the tall iPhones since 2020 and lost only on the SE or mini class, the row says so: there
  the layout is worked out, not measured.
- **warning**: less than half a letter inside; or only inside the air; or inside a `worst` shape.
- Captions under the `worst` title block are counted, not listed (the fix is a one-line title, not a new caption band).

## 5. Every element: size, source, how sure

Sizes in points (1 point = 1/163 inch on every iPhone; frame pixels = points / s).

| Element | Size and place | Source | How sure |
|---|---|---|---|
| Tab bar (Home, Shorts, +, Subscriptions, You) | 49 points + the home indicator (34 on tall iPhones, 0 on a 16:9 one) = 83; the video does not run under it | Apple's standard bar height; measured in the app: 81.7 and 81 points | strong |
| Progress line | 3 points, on the top edge of the tab bar | measured on the web player | strong (web), our guess (app) |
| Button column: like, comments, save, share, Remix, sound tile | SIX buttons, 53 points wide at the right edge, one every 60 points; top of the column 355 points above the tab bar, 417 with one more button; bottom 10 points above it | the two October 2026 measurements (351 and 356 points; 49 and 53 wide) | strong on a 6.3 inch iPhone; worked out elsewhere; our guess for a seventh button |
| Channel row, Subscribe, title, sound row | from the left edge to 64 points short of the right edge; 120 points tall with a one-line title, 142 with two lines, 178 with one more row | App Store pictures; one measurement draws the stack 115 points tall; the web player's block is 108 px at 393 wide | strong (one line), our guess (the longer forms) |
| Dark gradient behind the title | starts about 1.5 x the block's height above the tab bar and darkens downward | the pictures | our guess |
| Clock strip | the status bar: 20 points (16:9), 47 to 62 points (tall phones; Dynamic Island 54 to 62) | Apple's device sizes | certain |
| Search icon and three dots | a row 26 points tall, centred 23 points under the clock strip (it ends 96 to 101 points down the screen); the search glyph starts 87 points from the right edge, the dots end 11 points from it | the two measurements (y 177 to 245 and 186 to 232 of our frame; x from 816) | strong |
| Cast icon | a third glyph left of search: the row then starts 136 points from the right edge | one drawing only (fooh.com) | weak: counted in the `worst` level only |
| Back arrow | top left, same row, when the Short was opened from a page (search, a channel) | the first measurement names it; the pictures | strong (exists), our guess (36 points wide) |
| Dark gradient behind the top icons | about 1.3 x the height of the strip and the icon row | the pictures | our guess |
| Auto captions | on the WEB player they sit at the TOP of the picture; in the app their place is not known | measured (web) | certain (web), not known (app) |
| Pause and mute | the June 2026 layout changed what a tap does (pause first, mute as a second step); a paused Short shows a play glyph in the middle of the picture | YouTube's blog, 25 June 2026 | strong (the change), weak (the glyph's size) |
| Clear Screen, 2x speed, heart instead of like, no dislike button | part of the June 2026 redesign; Clear Screen takes the covers off the picture when the viewer asks for it | YouTube's blog, 25 June 2026 | certain (exists), not known (how many viewers use it) |
| Save button | a sixth button in the column: it is in both October 2026 measurements and not in YouTube's June 2026 pictures | the two measurements | strong |
| Long title | cut to one or two lines with "...more"; the full text opens only on a tap | Help pages, the pictures | strong |
| Paid promotion and altered-content labels | one more row in the title block | YouTube Help (answers 154235 and 14328491) | strong (exists), our guess (height) |
| Comment sheet | covers roughly the lower 60 to 70 % of the screen while open; the viewer chose to open it | general knowledge of the app | weak |

Google publishes one official safe-area picture, for vertical ADS ("Universal Video Ad Safe Zones"): safe x 48 to 888,
y 288 to 1248 on 1080 x 1920. It is stricter than this page because ads carry more buttons (a call-to-action card).
Nothing official exists for ordinary Shorts. Use the ad box only for a sponsor's own material. [certain, measured from the PNG]
The two measurers publish their own "safe boxes" (x 96 to 864, y 288 to 1440; and y 234 to 1554): each is one
rectangle, so each gives away picture that is in fact free (the whole right side above the buttons).

## 6. What is NOT known, and the one test that settles it

Not known on 2026-12-24: (1) the layout on the OWNER'S iPhone and on any size but 6.3 inch, above all the 16:9 SE,
whose worked-out button column (y 828) sets the level the checks fail on; (2) how many viewers see the cast icon or
a seventh button; (3) where auto captions sit in the app; (4) how strong the two dark gradients are; (5) what the app
does to our colours; (6) Android's numbers (one phone is reported cut at the sides, one with bars: debated); (7)
whether "Zoom to fill screen" or a pinch changes a Short (debated); (8) what the app plays on a silent iPhone (Apple's
rule for video apps is that sound keeps playing; that YouTube follows it is our guess).

The test, about five minutes, optional:
1. `python tools/phone_view.py --ruler` writes `out/phone/ruler.mp4`: a 10 second picture with a numbered grid, markers,
   grey steps, colour patches, line widths and letter sizes.
2. Upload it as a PRIVATE Short. Open it in the YouTube app on the iPhone.
3. Screenshots (side button + volume up): playing with nothing touched; paused; with captions on; with the comments
   open; and any other Short that has a long title and a "paid promotion" or "altered content" label.
4. `python tools/phone_view.py --calibrate <screenshot> --device <class> --save` reads the fit, the cut, every cover
   box and a colour verdict off the grid, stores them in `tools/phone/calibration.json` and writes the zone file
   again. Every tool then uses the measured numbers for that phone class.

## 7. Other screens (short)

- **Android**: tall phones are 20:9 or taller, so more is cut from the sides (about 70 px on a 412 x 915 phone). The
  `worst` level includes it. Buttons are in the same places. [strong for the cut (same fit rule), our guess for the buttons]
- **iPad and tablets**: the screen is wider than 9:16, so nothing is cut; the Short plays as a column with the buttons
  beside or over its right edge. Not modelled. [weak]
- **TV**: YouTube says Shorts are watched for over 2 billion hours a month on TVs (May 2026). On a TV the Short is shown
  whole in the middle with the title and buttons beside it, not over it. Nothing is covered; small text is the risk
  there (a far screen), which the size floors already cover. [strong for the hours, weak for the layout]
- **The Shorts shelf and search results** show a THUMBNAIL, not the player: that surface belongs to the thumbnail tools
  (`tools/thumb_lab.py`), not to this page.

## 8. Compared with the rule we had

| Old rule | Verdict | New number |
|---|---|---|
| top 8 % clear (y < 154) | right for the clock strip, but misses the app's top row | y < 170 everywhere; y < 253 right of x 793; a full-width line from y 255 |
| bottom 22 % clear (y > 1498) | right | y > 1492 (every iPhone, one-line title) |
| right 15 % clear below 45 % (x > 918 from y 864) | the column is 25 to 30 px further in, and with six buttons it starts higher | x > 870, from y 640 in the worst case |
| words 44 px from each side | cut off on every tall phone (46 to 70 px are off the screen) | 90 px |
| caption band 62 to 72 % | clear on every iPhone | unchanged; a line ends at x 870 (760 px wide) |
| "a phone shows 1080 px as 65 mm" | true only for a 6.1 inch iPhone, and it shows 982 of our 1080 px | 0.054 to 0.075 mm per frame px: ask `--mm` |
| this page's own first version (five buttons from y 951; corner x 798, y 248) | built from YouTube's June 2026 pictures; the app had six buttons by October | the numbers above |

## 9. Sources

- A screenshot fitted to its source frame, iPhone 16 Pro, October 2026: https://github.com/astrojams1/skills/pull/80
  (files `skills/youtube-shorts/assets/zones.json`, `references/safe-zone.md`; read 2026-12-24).
- A measurement on an iPhone 17 Pro, October 2026: https://fooh.com/tools/safe-zones/youtube-shorts (read 2026-12-24;
  the numbers and the drawing's coordinates).
- A red-border test on an iPhone 14, August 2025: note.com/ichiro2077 (found by the research helper; raw notes in
  `docs/research/TOPTIER_2026-12/01_raw_A_app_fit.md`).
- Google Ads Help, "About video ad specs": https://support.google.com/google-ads/answer/13547298 ; safe-zone files
  https://services.google.com/fh/files/helpcenter/ytadsafezones.pdf ,
  https://services.google.com/fh/files/misc/universalsafezones-youtube.pdf ,
  https://services.google.com/fh/files/misc/youtubesafezoneoverlay_vertical_final.png (read and measured 2026-12-24).
- YouTube blog, 25 June 2026, the new Shorts player: https://blog.youtube/news-and-events/youtube-shorts-experience-updates-features/
- Apple, App Store listing of the YouTube app (version 21.51.1, 21 December 2026): https://itunes.apple.com/lookup?id=544007664
- YouTube Help: altered or synthetic content https://support.google.com/youtube/answer/14328491 ; paid promotion
  https://support.google.com/youtube/answer/154235
- Apple's technical specifications for each iPhone (screen size, pixels, pixels per inch).
- YouTube's mobile web Shorts player, measured in a browser at seven phone sizes on 2026-12-24.
- Other "safe zone" templates (creator blogs) that give numbers without saying how they were got: folklore, not used.
