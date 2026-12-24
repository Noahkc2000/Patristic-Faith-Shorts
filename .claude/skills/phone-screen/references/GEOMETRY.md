# GEOMETRY: what an iPhone in the YouTube app does to a 1080 x 1920 Short

Read 2026-12-24. Platform facts go stale: when the YouTube app changes its player, redo section 6.
The picture of this page: `references/geometry.svg` (a text file; make it again with
`python tools/phone_view.py --svg .claude/skills/phone-screen/references/geometry.svg`).
The numbers live in ONE place, `tools/phone/geometry.py`. Never type them by hand: ask the tool
(`python tools/phone_view.py --table`, `--mm`, `--diagram`).

## 1. What to do (the short form)

1. Words stay between **x 90 and x 990**. Tall phones cut the sides off.
2. From **y 755 down, words stay left of x 870**. That is the button column in the worst case
   (on today's tall iPhones the buttons start near y 1130, on an old 16:9 iPhone at y 951).
3. Nothing to read above **y 170** (clock, Dynamic Island).
4. In the top right corner nothing to read **right of x 798 above y 248** (the search icon and the three dots).
5. Nothing important below **y 1492**. The old "bottom 22 %" line (y 1498) was right.
6. The caption band (62 to 72 % down, y 1190 to 1382) is clear on every iPhone. It stays.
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
  bottom are cut: about 70 of our pixels each.

Evidence, 2026-12-24:
- YouTube's mobile web Shorts player, measured in a browser at 393 x 852: the video element has `object-fit: cover`, and a
  9:16 video got the box x from -43 to 436 in a 393 wide page. [certain, for the web player]
- YouTube's own pictures of the redesigned player (blog, 25 June 2026) and the App Store listing pictures of the iOS app
  show the video running from the very top of the screen down to the tab bar, with no bars at the sides. [strong]
- No screenshot of OUR video on a real iPhone exists yet. The app could in principle show the whole picture with thin bars.
  If it does, every cover in this page is SMALLER than we allow for, so the model is the safe case. [our guess, safe side]

Scale for one phone: `s = (screen height - 49 - home indicator) / 1920` points per frame pixel (when the height is
filled). iPhone 15: (852 - 49 - 34) / 1920 = 0.4005; 1080 x 0.4005 = 432.5 points of picture on a 393 point screen, so
(432.5 - 393) / 2 / 0.4005 = 49 px are cut from each side.

## 3. The table (frame pixels; y grows downward)

| Phone class | Points | Screen width | 1 frame px | Cut each side | Cut top and bottom | Clock strip to y | Top right icons | Buttons from (x, y) | Buttons, worst y | Title block from y | Title block, worst y |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `se` 4.7 in, 16:9 (iPhone SE 2 and 3, iPhone 8) | 375 x 667 | 58.4 mm | 0.0541 mm | 0 | 70 | 128 | x > 835, y < 226 | 919, 951 | 767 | 1504 | 1337 |
| `mini` 5.4 in (12 mini, 13 mini) | 375 x 812 | 57.6 mm | 0.0584 mm | 46 | 0 | 132 | x > 810, y < 221 | 886, 1098 | 930 | 1604 | 1451 |
| `n61` 6.1 in notch (12, 13, 14, 16e) | 390 x 844 | 64.6 mm | 0.0657 mm | 48 | 0 | 119 | x > 818, y < 204 | 891, 1133 | 971 | 1617 | 1471 |
| `di61` 6.1 in Dynamic Island (14 Pro, 15, 15 Pro, 16) | 393 x 852 | 65.1 mm | 0.0663 mm | 49 | 0 | 147 | x > 818, y < 232 | 891, 1141 | 981 | 1620 | 1476 |
| `di63` 6.3 in (16 Pro, 17, 17 Pro, 18 Pro) | 402 x 874 | 66.6 mm | 0.0682 mm | 52 | 0 | 150 | x > 822, y < 233 | 892, 1163 | 1007 | 1629 | 1488 |
| `air` 6.5 in (iPhone Air) | 420 x 912 | 69.6 mm | 0.0715 mm | 54 | 0 | 158 | x > 830, y < 236 | 897, 1197 | 1049 | 1642 | 1508 |
| `n67` 6.7 in notch (12 / 13 Pro Max, 14 Plus) | 428 x 926 | 71.2 mm | 0.0730 mm | 53 | 0 | 107 | x > 834, y < 184 | 900, 1209 | 1064 | 1647 | 1515 |
| `di67` 6.7 in Dynamic Island (14 Pro Max, 15 Plus / Pro Max, 16 Plus) | 430 x 932 | 71.2 mm | 0.0732 mm | 54 | 0 | 133 | x > 834, y < 210 | 900, 1214 | 1070 | 1649 | 1518 |
| `di69` 6.9 in (16 Pro Max, 17 Pro Max, 18 Pro Max) | 440 x 956 | 72.9 mm | 0.0753 mm | 56 | 0 | 136 | x > 837, y < 211 | 901, 1234 | 1093 | 1656 | 1528 |
| `a20x9` Android 20:9, 6.2 to 6.7 in (Pixel 8 / 9 class) | 412 x 915 | 64.1 mm | 0.0682 mm | 70 | 0 | 91 | x > 816, y < 169 | 882, 1209 | 1063 | 1646 | 1514 |

"Worst y" = the busiest interface: one more button in the column, a two-line title, one more row under it
("Includes paid promotion", "Altered or synthetic content", a link, a tag row), a back arrow at the top left.

## 4. The three levels the checks use

| Level | What it is | Sides | Clock strip | Top right icons | Buttons | Title block |
|---|---|---|---|---|---|---|
| `modern` | every tall iPhone since 2020, one-line title | 56 | y < 158 | x > 818, y < 236 | x > 891 from y 1133 | from y 1617 |
| `iphones` | EVERY iPhone class incl. the 16:9 SE and the mini, one-line title | 56 | y < 158 | x > 810, y < 236 | x > 886 from y 951 | from y 1504 |
| `worst` | every phone in the table, the busiest interface | 70 | y < 158 | x > 810, y < 236 | x > 882 from y 767 | from y 1337 |

The keep-out a builder works to adds air (12 px; 20 px at the glass edge):

| Level | Left | Right | Top | Corner | Buttons | Bottom |
|---|---|---|---|---|---|---|
| `iphones` | x < 76 | x > 1004 | y < 170 | x > 798 and y < 248 | x > 874 from y 939 | y > 1492 |
| `worst` | x < 90 | x > 990 | y < 170 | x > 798 and y < 248 (and a back arrow: x < 164, y < 248) | x > 870 from y 755 | y > 1325 |

How `tools/qa_phone.py` grades a text:
- **failed row**: half a letter or more (`max(8 px, 0.35 x capital height)`) lies inside a BARE `iphones` shape, for 0.3 s or more.
- **warning**: less than half a letter inside; or only inside the air; or inside a `worst` shape.
- Captions under the `worst` title block are counted, not listed (the fix is a one-line title, not a new caption band).

## 5. Every element: size, source, how sure

Sizes in points (1 point = 1/163 inch on every iPhone; frame pixels = points / s).

| Element | Size and place | Source | How sure |
|---|---|---|---|
| Tab bar (Home, Shorts, +, Subscriptions, You) | 49 points + the home indicator (34 on tall iPhones, 0 on a 16:9 one); the video does not run under it | Apple's standard bar height; YouTube's blog pictures: the bar is 8.0 % of the screen height | strong |
| Progress line | 3 points, on the top edge of the tab bar | measured on the web player | strong (web), our guess (app) |
| Button column (heart, comments, share, Remix, sound tile) | 56 points wide at the right edge; item pitch about 62 points; top of the column 312 points above the tab bar, 376 with one more button; bottom 10 points above it | measured on the App Store listing picture of the app (6.5 inch) and the blog pictures | strong (order and width), our guess (exact top) |
| Channel row, Subscribe, title, sound row | from the left edge to 64 points short of the right edge; 120 points tall with a one-line title, 142 with two lines, 178 with one more row | same pictures; the web player's block is 108 px tall at 393 wide | strong (typical), our guess (worst) |
| Dark gradient behind the title | starts about 1.5 x the block's height above the tab bar and darkens downward | the pictures | our guess |
| Clock strip | the status bar: 20 points (16:9), 47 to 62 points (tall phones; Dynamic Island 54 to 62) | Apple's device sizes | certain |
| Search icon and three dots | two glyphs 24 points tall, centred 22 points under the clock strip; the search glyph starts 85 points from the right edge, the dots end 13 points from it | App Store picture, blog pictures | strong |
| Back arrow | top left, same row, only when the Short was opened from a page (search, a channel) | the pictures | weak |
| Dark gradient behind the top icons | about 1.3 x the height of the strip and the icon row | the pictures | our guess |
| Auto captions | on the WEB player they sit at the TOP of the picture; in the app their place is not known | measured (web) | certain (web), not known (app) |
| Pause and mute | the June 2026 layout changed what a tap does (pause first, mute as a second step); a paused Short shows a play glyph in the middle of the picture | YouTube's blog, 25 June 2026 | strong (the change), weak (the glyph's size) |
| Clear Screen, 2x speed, heart instead of like, no dislike button | part of the June 2026 redesign; Clear Screen takes the covers off the picture when the viewer asks for it | YouTube's blog, 25 June 2026 | certain (exists), not known (how many viewers use it) |
| Long title | cut to one or two lines with "...more"; the full text opens only on a tap | Help pages, the pictures | strong |
| Paid promotion and altered-content labels | one more row in the title block | YouTube Help (answers 154235 and 14328491) | strong (exists), our guess (height) |
| Comment sheet | covers roughly the lower 60 to 70 % of the screen while open; the viewer chose to open it | general knowledge of the app | weak |

Google publishes one official safe-area picture, for vertical ADS ("Universal Video Ad Safe Zones"): safe x 48 to 888,
y 288 to 1248 on 1080 x 1920. It is stricter than this page because ads carry more buttons (a call-to-action card).
Nothing official exists for ordinary Shorts. Use the ad box only for a sponsor's own material. [certain, measured from the PNG]

## 6. What is NOT known, and the one test that settles it

Only a screenshot from a real iPhone can settle: (1) whether the app cuts the sides exactly as the web player does;
(2) the exact top of the button column and of the title block; (3) where auto captions sit; (4) how strong the two dark
gradients are; (5) what the app does to our colours.

The test, about five minutes, optional:
1. `python tools/phone_view.py --ruler` writes `out/phone/ruler.mp4`: a 10 second picture with a numbered grid, markers,
   grey steps, colour patches, line widths and letter sizes.
2. Upload it as a PRIVATE Short. Open it in the YouTube app on the iPhone.
3. Screenshots (side button + volume up): playing with nothing touched; paused; with captions on; with the comments
   open; and any other Short that has a long title and a "paid promotion" or "altered content" label.
4. `python tools/phone_view.py --calibrate <screenshot> --device <class> --save` reads the fit, the cut, every cover
   box and a colour verdict off the grid and stores them in `tools/phone/calibration.json`. Every tool then uses the
   measured numbers for that phone class.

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
| top 8 % clear (y < 154) | right for the clock strip, but misses the two icons | y < 170 everywhere; y < 248 right of x 798 |
| bottom 22 % clear (y > 1498) | right | y > 1492 (every iPhone, one-line title) |
| right 15 % clear below 45 % (x > 918 from y 864) | the column reaches 30 to 40 px further in | x > 870, from y 755 in the worst case |
| words 44 px from each side | cut off on every tall phone (46 to 70 px are off the screen) | 90 px |
| caption band 62 to 72 % | clear on every iPhone | unchanged |
| "a phone shows 1080 px as 65 mm" | true only for a 6.1 inch iPhone, and it shows 982 of our 1080 px | 0.054 to 0.075 mm per frame px: ask `--mm` |

## 9. Sources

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
- Outside "safe zone" templates (creator blogs) were read only as a cross-check: folklore.
