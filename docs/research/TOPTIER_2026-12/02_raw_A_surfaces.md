# 02 RAW A: where a Short's thumbnail is seen, how it is cropped and covered, and how big a lever it is

Research task A. Read and measured 24 December 2026, signed out, light theme, in a test browser on a computer.
Confidence words: **certain** (a primary source says it, or measured here) / **strong** (primary source reported by good press, or two good
independent sources) / **debated** / **weak** (one secondary source, a tool seller's blog, or older than 2025) / **our guess**.
"Measured" = read off the live page's own layout numbers, in CSS px (points on a phone). Where only a search engine's summary was read, it says so.

## SHORT ANSWER

1. In the swipe feed no thumbnail is shown; the video itself starts. (strong)
2. Everywhere else I could measure on the web, a Short is a still upright tile, and most tiles are 2:3, not 9:16. (certain, web only)
3. A 2:3 tile keeps the full width and cuts a 9:16 picture evenly: 7.8 % off the top, 7.8 % off the bottom (150 of 1920 px each). (certain, web)
4. The worst crop found: the big one-column card in phone web search cuts 13.9 % top and 13.9 % bottom (267 of 1920 each). (certain, web)
5. Two web places do NOT crop it: the Shorts row on a channel's Home tab on the phone web, and the 16:9 list row in computer search. (certain)
6. On the phone the title, views and menu lie ON the picture in search and on the channel's Home tab; on the computer they sit under it. (certain, web)
7. YouTube's "2x3 sweet spot": CENTRED, full width. Their own drawing darkens about 12.5 % at each end, more than a true 2:3 crop loses. (certain)
8. So the safe area we suggest: nothing important in the top 14 % or bottom 32 % of the 9:16 picture, or in the right quarter above 21 %. (our guess, from 3, 4, 6)
9. No public, Shorts-only split of views by source was found. The best numbers mix Shorts with long videos. (NOT FOUND)
10. A thumbnail can probably be seen on roughly 10 to 30 % of a Short's views; outer range 0.1 % to about 40 %. (our guess)
11. A custom picture is uploaded in YouTube Studio (computer, and the Studio phone app since late November 2026), also for a published Short. (certain)
12. NOT measured: the phone apps, any signed-in page (Home, Subscriptions), TV, notifications, Google. The tool must mark those as unknown.

## A1. WHAT IS SHOWN WHERE

| Surface | What is shown | Source and date | Confidence |
|---|---|---|---|
| Swipe feed (Shorts player) | the video, no thumbnail | Search Engine Journal 2024-09-04, searchenginejournal.com/youtube-rolls-out-new-shorts-thumbnail-editing-features/526162/ ; vidiq.com/blog/post/youtube-shorts-custom-thumbnails/ (updated 2026-06-05) | strong |
| Shorts row on Home, phone | thumbnail, 2:3 | gridstats.io/guides/youtube-shorts-thumbnail/ (upd. 2026-12-09); thumbnailpeak.com/blog/youtube-shorts-thumbnail (2026-10-22). Signed-out Home is empty, so not measured here | weak each, agree |
| Shorts row on Home, computer | a thumbnail is shown; shape not measured | Search Engine Journal 2024-09-04 (home feed) | weak |
| Channel, Shorts tab and Home tab, phone web + computer | thumbnail | measured | certain |
| Search, phone web + computer, also with the Shorts filter | thumbnail; the filter shows the same tile sizes | measured | certain |
| Subscriptions | thumbnail (which tile: unknown) | Search Engine Journal 2024-09-04; vidIQ 2026-06-05 | weak each, agree |
| Suggested beside a long video, computer | thumbnail in a small Shorts row | measured | certain |
| Hashtag page | thumbnail | measured | certain |
| Sound page | Search Engine Journal 2024-09-04 says a thumbnail. The one page opened here (phone web, an original sound) showed only a small upright header picture and a list of sounds, no Shorts tiles | m.youtube.com/source/(id)/shorts, read 2026-12-24 | weak |
| TV | Shorts sit in horizontal rows on Home, in search and on channel pages; which picture and crop: NOT FOUND | ppc.land 2026-06-07, ppc.land/youtube-shorts-hits-2-billion-monthly-tv-hours-and-its-just-getting-started/ | weak |
| Notifications | NOT FOUND | | |
| Link shared outside | the page offers the CUSTOM picture, uncropped 9:16, 405 x 720 (without a custom one, an automatic frame); each app then crops it its own way | measured in the page source (og:image, twitter:image) of two Shorts | certain for the page, unknown per app |
| Same link through oEmbed (some sites and tools) | an AUTOMATIC frame (hq2.jpg, 480 x 360), even when a custom picture exists | measured, one Short | certain for that one |
| Google Search and Discover | NOT FOUND | | |

**Does the tile move?** In the phone app the "inline player" plays videos on mute while you scroll Home and search; switch: Settings > General >
Playback in feeds (support.google.com/youtube/answer/7640367, read 2026-12-24, certain). That page does not say whether Shorts tiles do it. On phone
web search a muted upright video (360 x 640) had played about 5.5 s by itself on the results page (measured, certain that it ran; WHICH tile it ran in
was not seen). Holding the mouse on a tile for 4 to 5 s on the computer started nothing here, but the test window was hidden, so that proves nothing.

## A2. SIZE, CROP, OVERLAYS, AND "THE MIDDLE 2:3"

All tile sizes are in part M. How the crop works on the web: the picture fills the tile and is centred (object-fit cover, position 50 % 50 %). Measured, certain.

**What YouTube means by the middle 2:3 (primary source, watched and measured).** youtube.com/watch?v=D-FBTLrVsTM, YouTube's own creator news video,
published 2026-11-27, chapter "Framing tips and safe zones for Shorts thumbnails", 0:34 to 0:46. The advice: keep everything important inside the
"2x3 sweet spot" so that grids and shelves do not cut it (wording from the automatic captions and ppc.land 2026-11-28).
- While he says it, the video darkens the top and bottom of an upright picture. Measured on the video's own pixels at five moments (43.5 to 46.5 s,
  identical): card 540 px high; dark band at the top 67 px = 12.4 %, at the bottom 68 px = 12.6 %. Sides untouched. (certain)
- So: the area is CENTRED and FULL WIDTH. That was the open question; ppc.land wrote that YouTube does not say. (certain)
- But words and drawing differ. A true 2:3 crop loses 7.8 % at each end and keeps 84.4 % of the height. The drawing keeps 75 % (about 3:4). (certain, own sums)
- Our reading: treat 7.8 % as what the 2:3 tiles really cut, 12.5 % as YouTube's drawn margin, and 14 % as safe on every web tile measured. (our guess)
- YouTube's help page on thumbnails (answer/72431) gives no safe area at all. (certain, read 2026-12-24)

**Which surfaces trim a 9:16 picture (web, measured):**
- 7.8 % + 7.8 %: channel Shorts tab (phone, computer), channel Home row (computer), search tiles (phone, computer), hashtag page (both), row beside a long video.
- 13.9 % + 13.9 %: the big one-column search card on the phone web.
- 0 %: channel Home row on the phone web (true 9:16 tile); computer search list row (whole picture in the middle of a 16:9 box, blurred copy at the sides).

**Where the safe area comes from** (own sums from part M, as shares of the full 9:16 picture): the phone search title starts at 69 % of the picture height;
on the phone channel Home row at 73 %; the menu button covers the right 21 to 27 % down to 21 % of the height; the big card cuts 14 % at each end.
Clear of everything on every web tile measured: x 5 to 73 %, y 14 to 68 %; full width (5 to 95 %) from y 22 to 68 %.
Seen on a real example: a big public channel's designed headline touched the top edge of the 2:3 tile. (certain)

**A 16:9 picture on a vertical video** is replaced by an automatic 4:5 one on Home, Explore and Subscriptions (answer/72431, read as a search summary; repeated by gridstats). (strong)

## A3. HOW IT IS SET AND CHANGED

- File: 2160 x 3840, 9:16, at least 640 px high, up to 50 MB; needs a verified account; a daily limit that depends on country and channel history,
  no number given. support.google.com/youtube/answer/72431, read 2026-12-24. (certain)
- Computer: YouTube Studio, also for a Short that is already published (Content > Shorts > edit). Same page. (certain)
- Phone: Studio app: Content > the Short > Edit > Edit thumbnail > Upload. Same page, phone version. (certain)
- Who: Partner Program channels first (blog.youtube/news-and-events/youtube-studio-custom-thumbnail-updates/, 2026-07-24, certain); then "every creator" on
  computer and phone, 2026-11-23 (a CEO post, reported by Tubefilter 2026-11-25, strong). One seller's blog (uppbeat.io, seen as a search summary) says worldwide only in 2027. So: debated.
- The older way, choosing a frame of the video, is still in the YouTube phone app, before or after upload; that page says it cannot be done from Studio
  (support.google.com/youtube/answer/10343433, read 2026-12-24). (certain)
- How fast a change shows: only that it "may take time" (answer/72431). (certain that it gives no number)
- Whether changing it helps or hurts reach: no YouTube statement found. NOT FOUND.

## A4. A THUMBNAIL FRAME INSIDE THE VIDEO

Mostly skipped (low priority). vidIQ (updated 2026-06-05, read as a search summary) calls the inserted designed frame the old workaround, now optional because a picture can be
uploaded. (weak) No evidence was found on what such a frame costs in viewers. NOT FOUND.

## A5. HOW BIG THE LEVER IS

**What the sources are called.** Studio's "How viewers find your Shorts" lists Shorts feed, YouTube search, channel pages, browse features, external and others
(support.google.com/youtube/answer/12220281, read 2026-12-24, certain). In the Analytics API (developers.google.com/youtube/analytics/dimensions, read 2026-12-24, certain):
SHORTS = reached by swiping from the previous video in the Shorts player; SUBSCRIBER = homepage and subscription features; YT_SEARCH; YT_CHANNEL; RELATED_VIDEO;
HASHTAGS (includes Shorts hashtag pages); SOUND_PAGE; NOTIFICATION; EXT_URL (includes Google Search); SHORTS_CONTENT_LINKS (link inside the Shorts player).
Why it matters: by that definition a play started by TAPPING a tile is not counted as Shorts feed; the swipes after it are. So "1 minus the Shorts feed share" is a fair
ceiling for "views on which a thumbnail could be seen". (our guess, built on a certain definition)

**What a view is.** A view counts the moment the Short starts to play. For Shorts since 2025-03-31, for all formats since 2026-08-24 (9to5google.com 2026-08-17 and other press,
read as a search summary, strong; the present rule is also on answer/12220281, certain). "Engaged views" is the older, stricter count. "Stayed to watch" = the share who stayed past the
first seconds (same page, certain). It describes the FEED, where no thumbnail is shown. Whether Studio gives a click-through rate for a Short's thumbnail: NOT FOUND (the page does not say so).

**Numbers found**

| Number | Who, when | What it really measures | Confidence |
|---|---|---|---|
| Shorts feed 61.54 %, subscribers 11.31, search 8.80, related 5.77, playlist 5.05, channel page 3.12, hashtags 0.03 (adds to 95.6) | Metricool, metricool.com/youtube-shorts-algorithm/ 2026-08-05; 799,718 videos, 71,177 accounts, February 2025 against February 2026 | all videos, long AND short (press release 2026-07-28, metricool.com/press-release-youtube-study-2026/), so it most likely understates the feed for Shorts alone | weak for Shorts |
| 99.9 % from the Shorts feed | blog.youtube/creator-and-artist-stories/youtube-shorts-deep-dive/ 2025-01-28 | ONE guest creator, speaking from experience. Not a YouTube statistic; ppc.land credits it to YouTube's product lead, which is wrong | certain that it was said, weak as a number |
| "most thumbnails are never seen" | YouTube's Shorts product lead, techcrunch.com 2023-08-25 | an opinion with no number; they matter mostly on the Shorts shelf | weak (age) |
| 70 to 90 % from the feed | several tool sellers' guides, 2026 | no data shown | weak |
| 41 % feed, 46 % search | one creator's case | one channel | weak |
| channel pages 52.7 %, browse 28.4 % | one Short in a YouTube Community thread, seen in a search summary only | one Short | weak |

**The share of views on which a thumbnail can be SEEN**
- Metricool's table without feed and playlist: 11.31 + 8.80 + 5.77 + 3.12 + 0.03 = 29 %. Likely too high for Shorts, because long videos are in it.
- Sellers' 70 to 90 % feed leaves 10 to 30 %.
- **Working range: 10 to 30 %. Outer range: 0.1 % to about 40 %** (single Shorts can be higher). (our guess)
- These are views where a picture was on screen before the play, not views CAUSED by the picture.
- A tap also opens the swipe player, so one tap can start several feed views, mostly of other people's Shorts. (our guess)
- What would settle it: the channel's own Studio page "How viewers find your Shorts", read per video. Nobody has recorded it yet (part L).

## A6. TESTING

Skipped beyond this: title and thumbnail A/B tests do not work for Shorts (support.google.com/youtube/answer/16391400, seen in a search summary, strong). Tests of up to three CUTS of a video were
announced 2026-09-23, said to begin with Shorts; one report says from 2027 (ppc.land and others, search summaries). Start date: debated.

## A7. WHAT CHANGED

2024-09: text and filters on a chosen frame (phone). 2025-03-31: a Shorts view counts from the first moment. 2026-07-24: picture upload in Studio on the computer, Partner Program first.
2026-08-24: the same view rule for all formats. 2026-11-23 to 27: phone upload, and the 2:3 framing advice. (sources above; strong) What comes in 2027 for Shorts thumbnails: NOT FOUND.

## M. MEASUREMENTS (2026-12-24, signed out, web only; all certain)

"Cut" = percent of the height of a 9:16 picture lost at top / bottom. Boxes are [x0, y0, x1, y1] in px inside the tile.

**Computer, window 1440 x 900**

| Surface | Tile w x h | Shape | Cut top / bottom | Corner | Drawn over the picture |
|---|---|---|---|---|---|
| Channel, Shorts tab | 207.6 x 311.4 | 2:3 | 7.8 / 7.8 | 8 | nothing (title, views, menu are below) |
| Channel, Home tab row | 132 x 198 | 2:3 | 7.8 / 7.8 | 8 | nothing |
| Search, Shorts row | 214.6 x 321.8 | 2:3 | 7.8 / 7.8 | 8 | "New" badge on new ones [5, 5, 37, 25] |
| Search with the Shorts filter | 214.6 x 321.8 (row), one 500 x 280.6 list row | 2:3 | 7.8 / 7.8 | 8 | as above |
| Search, list row | 500 x 280.6 | 16:9 box, whole 9:16 picture in the middle, x 171 to 329 | 0 / 0 | 12 | Shorts icon [472, 253, 492, 273]; two buttons top right on hover; all over the blurred sides |
| Hashtag page | 188.1 x 282.2 | 2:3 | 7.8 / 7.8 | 0 | dark fade over the bottom 36 px (60 % black to 0); views [8, 254, 180, 274] |
| Row beside a long video | 128 x 191.9 | 2:3 | 7.8 / 7.8 | 8 | nothing |

**Phone web (m.youtube.com), window 375 x 812**

| Surface | Tile w x h | Shape | Cut top / bottom | Corner | Drawn over the picture |
|---|---|---|---|---|---|
| Search, two-column tile (also with the Shorts filter) | 167.6 x 251.4 | 2:3 | 7.8 / 7.8 | 8 | dark fade over the bottom 30 % only (60 % black at the bottom edge to 0 at 30 % of the height up; read twice); title, 2 lines [8, 181, 160, 221]; views [8, 225, 160, 243]; menu button [128, 0, 168, 40] (dots about 24 px); "New" [5, 5, 37, 25] |
| Search, big one-column card | 375.2 x 482 | 0.78 (about 7:9) | 13.9 / 13.9 | 0 | Shorts icon [347, 454, 367, 474]; title below |
| Channel, Shorts tab | 187.1 x 280.6 | 2:3 | 7.8 / 7.8 | 8 | dark fade over the whole tile; views [8, 255, 62, 273]; menu [147, 0, 187, 40]; NO title |
| Channel, Home tab row | 148 x 263.4 | 9:16 | 0 / 0 | 8 | dark fade over the whole tile; title, 2 lines [8, 193, 140, 233]; views [8, 237, 140, 255]; menu [108, 0, 148, 40] |
| Hashtag page | 187.1 x 280.6 | 2:3 | 7.8 / 7.8 | 0 | dark fade over the whole tile; views [8, 255, 68, 273] |

**Other people's measurements** (weak each; where they overlap with mine they agree within a few px)

| Surface | Tile | Source |
|---|---|---|
| iPhone APP, search | 197 x 296 pt, 2:3, title over about the bottom 15 % | gridstats, upd. 2026-12-09; phone model not named |
| Phone web, Home row and search | 177 x 265 (393 wide), 186 x 279 (Pixel 7) | thumbnailpeak, 2026-10-22 |
| Phone web, channel Shorts tab | 195 x 292 and 204 x 306 | thumbnailpeak |
| Phone web, big search card | 393 x 504, about 270 of 1920 cut at each end | thumbnailpeak |
| Computer, search | 216.2 x 324.3 (window 1265); 158 x 237 (1920); 207 x 311 (1366) | gridstats 2026-11-24; thumbnailpeak |
| Computer, channel Shorts tab | 209 x 313 (1920); 208 x 311 (1366) | thumbnailpeak |

So the computer tile width moves with the window (158 to 216 px in search). Phone tiles scale with the screen: search tile 44.7 % of its width, channel tab 49.9 %.

**Picture files** (measured): `https://i.ytimg.com/vi/<id>/<name>.jpg?sqp=...&rs=...`; tiles get 405 x 720 whatever their size on the page.

| Name | What it is | Size |
|---|---|---|
| sardefault.jpg | the custom upload (our reading: all five newest designed tiles of one channel used it) | 405 x 720 in tiles, 1073 x 1908 in full |
| oardefault, oar1, oar2, oar3 | automatic frames of the video | 405 x 720 in tiles, 1080 x 1920 in full |
| frame0.jpg | the first frame (black in both samples) | 268 x 480 |
| maxresdefault.jpg | 16:9 card: the custom picture whole in the middle (x 438 to 842), blurred copy at the sides | 1280 x 720 |
| hq720_2.jpg | the computer search list row | 720 x 404 |
| hqdefault, hq2 | old 4:3 frame | 480 x 360 |

## L. LOCAL SWEEPS

1. Our own traffic sources: NOTHING. Six stats files (canon, forgive, goliath, joseph, prayer, war) and docs/WHAT_HOLDS_OUR_VIEWERS.md hold no number by source.
   The lever cannot be sized for our own videos until somebody reads it off Studio.
2. Phone size and distance, already in the project (01_HANDOVER.md, tools/phone/geometry.py, 01_raw_C_eye.md): iPhone 6.1 in = 393 x 852 pt, 6.7 in = 430 x 932,
   Android class = 412 x 915; screens 58 to 73 mm wide; viewing distance 29 to 37 cm in the studies (36.8 measured in one, n = 233), 33 cm proposed as the one number;
   smallest readable text 16 arc minutes. Our sum: on a 6.1 in screen (about 65 mm wide) a phone search tile is about 29 mm wide and 43 mm high.

## TABLE FOR THE TOOL

Zones are shares of the TILE [x0, y0, x1, y1]. Phone widths are CSS px in a 375 px wide window: scale by screen width / 375. "Views it may carry" is from Metricool's mixed table (long and short videos),
most likely too HIGH for Shorts: weak, never show it as a fact. "?" = NOT FOUND: the tool must not draw it as if known.

| id | device | shown | tile width | shape | cut top / bottom % | covered zones | share of views | confidence |
|---|---|---|---|---|---|---|---|---|
| swipe_feed | phone | video, no thumbnail | full screen | 9:16 | n/a | n/a | about 60 to 90 % | strong (what is shown); weak (share) |
| search_tile_phone | phone web | thumbnail | 167.6 px (44.7 %) | 2:3 | 7.8 / 7.8 | fade [0, 0.70, 1, 1]; title [0.048, 0.722, 0.952, 0.881]; views [0.048, 0.897, 0.952, 0.968]; menu [0.761, 0, 1, 0.159]; New [0.030, 0.020, 0.220, 0.099] | all search: up to 9 % | certain |
| search_card_phone | phone web | thumbnail | 375.2 px (100 %) | 0.778 | 13.9 / 13.9 | icon [0.925, 0.942, 0.979, 0.983] | in search | certain |
| search_tile_iphone_app | iPhone app | thumbnail | 197 pt | 2:3 | 7.8 / 7.8 (from the shape) | title [0, 0.85, 1, 1] (about); menu top right, box ? | in search | weak |
| channel_shorts_phone | phone web | thumbnail | 187.1 px (49.9 %) | 2:3 | 7.8 / 7.8 | fade [0, 0, 1, 1]; views [0.043, 0.907, 0.333, 0.971]; menu [0.786, 0, 1, 0.143] | all channel pages: up to 3 % | certain |
| channel_home_phone | phone web | thumbnail | 148 px (39.5 %) | 9:16 | 0 / 0 | fade [0, 0, 1, 1]; title [0.054, 0.734, 0.946, 0.886]; views [0.054, 0.901, 0.946, 0.970]; menu [0.730, 0, 1, 0.152] | in channel pages | certain |
| home_shelf_phone | phone web | thumbnail | 177 px of 393 (45 %) | 2:3 | 7.8 / 7.8 (from the shape) | as search_tile_phone (our guess) | Home + Subscriptions: up to 11 % | weak |
| hashtag_phone | phone web | thumbnail | 187.1 px (49.9 %) | 2:3 | 7.8 / 7.8 | fade [0, 0, 1, 1]; views [0.043, 0.908, 0.363, 0.972] | 0.03 % | certain |
| channel_shorts_computer | computer | thumbnail | 207.6 px (window 1440) | 2:3 | 7.8 / 7.8 | none | in channel pages | certain |
| channel_home_computer | computer | thumbnail | 132 px | 2:3 | 7.8 / 7.8 | none | in channel pages | certain |
| search_shelf_computer | computer | thumbnail | 214.6 px (158 to 216 by window) | 2:3 | 7.8 / 7.8 | New [0.023, 0.016, 0.172, 0.078] | in search | certain |
| search_row_computer | computer | thumbnail, whole, in [0.342, 0, 0.658, 1] of a 16:9 box | 500 px (box), 158 px (picture) | 16:9 box | 0 / 0 | icon [0.944, 0.900, 0.984, 0.972], beside the picture | in search | certain |
| hashtag_computer | computer | thumbnail | 188.1 px | 2:3 | 7.8 / 7.8 | fade [0, 0.872, 1, 1]; views [0.043, 0.901, 0.957, 0.972] | 0.03 % | certain |
| beside_long_video_computer | computer | thumbnail | 128 px | 2:3 | 7.8 / 7.8 | none | up to 6 % | certain |
| link_preview | any app | custom picture, 405 x 720 | ? | 9:16 offered | 0 / 0 offered, then ? per app | ? | ? | certain (the file); ? (each app) |
| home_shelf_computer | computer | thumbnail | ? | ? | ? | ? | in Home | ? |
| subscriptions | phone, computer | thumbnail | ? | ? | ? | ? | in Home | weak that it is shown, rest ? |
| sound_page | phone | thumbnail (reported) | ? | ? | ? | ? | ? | weak |
| tv | TV | a tile in a row | ? | ? | ? | ? | ? | ? |
| notification | phone | ? | ? | ? | ? | ? | ? | ? |
| google_search_discover | phone | ? | ? | ? | ? | ? | ? | ? |

Notes for the tool: (1) views text boxes are as wide as the text box, the words fill less; (2) the dark fade darkens, it does not hide; (3) the phone rows are the mobile WEBSITE,
not the app: label them so; (4) light theme only.

## NOT FOUND

- Tiles inside the real phone apps (Home, channel, Subscriptions, Android anything); only one outside figure, for iPhone search.
- Subscriptions tile on any device; Home row on the computer (both need a sign-in or a watch history).
- TV: which picture, tile shape, crop. Notifications: whether a picture is shown, and which. Google Search and Discover: which picture and crop.
- Sound page tiles: size and overlays. Suggested Shorts beside a long video on the phone: not measured.
- Whether Shorts tiles play a preview in the apps, and which tile played on phone web search.
- How each chat or social app crops a shared Shorts link.
- A split of views by source for Shorts ONLY, from YouTube or anyone with a stated sample.
- Whether Studio shows impressions or click-through rate for a Short's thumbnail.
- Whether changing a Short's thumbnail affects its reach; how long a change takes to show; the daily upload limit as a number.
- Whether phone upload has reached every creator and country (sources disagree).
- What a designed frame inside the video costs in viewers (A4). What is planned for Shorts thumbnails in 2027 (A7).
- Our own videos' traffic sources.

## PAGES I COULD NOT OPEN

- milled.com, a newsletter of 2026-12-10 about Shorts covers: refused (403).
- phonearena.com id185191, a report on the new Home layout with four Shorts per section: refused (403).
- support.google.com/youtube/thread/480325691, a community thread: opened, but its text did not load.
- metricool.com, the full study: behind a form, not requested.
- Every signed-in page (Home with history, Subscriptions, Studio): not opened, by rule.
- Not opened, read only as search summaries: 9to5google.com 2026-08-17 (view counting), answer/16391400 (A/B tests), the reports on testing video cuts, an uppbeat.io page (rollout in 2027).
