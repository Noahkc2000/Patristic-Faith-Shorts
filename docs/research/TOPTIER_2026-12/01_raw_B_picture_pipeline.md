# 01 raw B: what YouTube does to the picture of a Short, from our file to an iPhone

> POINTER, 2026-12-24: these are RAW NOTES. Where they assume that a phone shows the whole width of a 9:16 video, they are
> superseded: YouTube's player fills the height and cuts the sides (`01_PHONE_TRUTH_RESEARCH.md` section A1). The cleaned
> versions are `.claude/skills/phone-screen/references/PIPELINE.md` and `EYE.md`.

All pages read 2026-12-24 unless a line says otherwise. Page dates are given where the page shows one.
Confidence words: certain, strong, debated, weak, our guess. "Folklore" = tips pages with no measurement behind them.
"Our calculation" = arithmetic done for this file. No video was encoded, uploaded or downloaded, so nothing here was tested on our own videos.
"(snippet)" = only the search result text was read, not the page.

Our file, for reference: 1080x1920, 30 fps, H.264, yuvj420p, full range, matrix bt470bg (BT.601), transfer and primaries unknown.

---

## 1. What YouTube makes from an uploaded Short

### 1.1 Measured format tables (average video bitrate in kbit/s, itag in brackets)

**Short A**: 1080x1920, 30 fps, about 101 s, posted 29 Aug 2025. Source: https://forums.linuxmint.com/viewtopic.php?t=452117. One video, content not described. Confidence that these were the real numbers for that video: strong.

| Rung | H.264 (avc1) | VP9 | AV1 |
|---|---|---|---|
| 1080x1920 | 1903 (137) | 1726 (248) | 1214 (399) |
| 720x1280 | 932 (136) | 1364 (247) | 789 (398) |
| 608x1080, labelled "480p" | none | 434 (779), 793 (780) | 394 (788) |
| 480x854 | 500 (135) | none | 437 (397) |
| 360x640 | 275 (134) | 169 (243) | 265 (396) |
| 240x426 | 134 (133) | 92 (242) | 79 (395) |
| 144x256 | 67 (160) | none | none |

Audio of Short A: AAC 130 (140), Opus about 141 to 152 (251), 75 (250), 56 (249). Strong.

**Short B**: about 10 s, top rung 720x1280, posted 3 Feb 2026. Source: https://gist.github.com/MartinEesmaa/2f4b261cb90a47e9c41ba115a011a4aa (comment). Strong for that one video.

| Rung | H.264 | VP9 | AV1 |
|---|---|---|---|
| 720x1280 | 1771 (136) | 1480 (247) | 953 (398) |
| 608x1080 | none | 454 (779), 858 (780) | 389 (787), 586 (788) |
| 480x854 | 515 (135) | none | not noted |
| 360x640 | 353 (134) | 166 (243) | 309 (396) |
| 240x426 | 168 (133) | 97 (242) | 91 (395) |
| 144x256 | 75 (160) | none | none |

Short B also had muxed HLS versions for Apple-style players: 720p 2272 (95), 480p 723 (94), 360p 562 (93), 240p 242 (92), 144p 138 (91). Strong for that video.

**A 60 fps Short**, Oct 2023: 720x1280p60 H.264 2937 (298); 1080x1920p60 VP9 3743 (303). Source: https://github.com/yt-dlp/yt-dlp/issues/8377. Strong for that video, but old.

### 1.2 Comparison videos (landscape), to show the spread

| Content | Codec | 1080 | 720 | 480 | 360 | 240 | 144 | Source |
|---|---|---|---|---|---|---|---|---|
| Almost still picture, Oct 2025 | H.264 | 666 | 160 | 109 | 72 | 42 | 23 | https://github.com/yt-dlp/yt-dlp/issues/14636 |
| same | VP9 | 673 | 350 | 189 | 123 | 61 | 55 | same |
| same | AV1 | 366 | 236 | 141 | 93 | 55 | 34 | same |
| Busy film trailer, 2021 | H.264 | 5158 | 2409 | 435 | 264 | 137 | 63 | https://streaminglearningcenter.com/codecs/which-codec-does-youtube-use-part-iii.html |
| same | VP9 | 3576 | 1882 | 583 | 319 | 147 | 78 | same |
| same | AV1 | 2766 | 1397 | 463 | 256 | 124 | 67 | same |
| 4K upload no. 1, Mar 2025 | H.264 / VP9 | 1931 / 757 | 1013 / 412 | 517 / 230 | 244 / 139 | - | - | https://github.com/yt-dlp/yt-dlp/issues/12739 |
| 4K upload no. 2, Mar 2025 | H.264 / VP9 | 952 / 859 | 280 / 496 | 183 / 258 | 114 / 167 | - | - | same |

Above 1080 (VP9): 1440p 1663, 2308 and 11304; 2160p 4276, 6917 and 24751 (same sources). Strong per video.

### 1.3 The table to code from

| Rung (short side) | Shorts size | Codec: itag | Measured range, kbit/s | Notes | Confidence |
|---|---|---|---|---|---|
| 2160 | 2160x3840 | VP9 315, AV1 401 | 4276 to 24751 (landscape only) | only if uploaded that large | weak |
| 1440 | 1440x2560 | VP9 308, AV1 400 | 1663 to 11304 (landscape only) | only if uploaded that large | weak |
| 1080 | 1080x1920 | H.264 137, VP9 248, AV1 399 | 666 to 5158 / 673 to 3576 / 366 to 2766 | Short A sits near 1.9 / 1.7 / 1.2 Mbit/s | strong |
| 720 | 720x1280 | H.264 136, VP9 247, AV1 398 | 160 to 2409 / 350 to 1882 / 236 to 1397 | Shorts: 0.8 to 1.8 Mbit/s | strong |
| 608 | 608x1080 | VP9 779 (low), 780 (high), AV1 787, 788 | 434 to 454 / 793 to 858 / 389 to 586 | Shorts-type vertical rung, shown as "480p" | strong |
| 480 | 480x854 | H.264 135, AV1 397 (VP9 244 on landscape) | 109 to 517 / 141 to 463 | | strong |
| 360 | 360x640 | H.264 134, VP9 243, AV1 396 | 72 to 353 / 123 to 319 / 93 to 309 | | strong |
| 240 | 240x426 | H.264 133, VP9 242, AV1 395 | 42 to 168 / 61 to 147 / 55 to 124 | | strong |
| 144 | 144x256 | H.264 160, VP9 278, AV1 394 | 23 to 75 / 55 to 78 / 34 to 67 | | strong |

60 fps versions use other itags: H.264 298 and 299, VP9 302, 303, 308, 315. The itag names come from the gist above (updated 24 Nov 2026) and a 10 Dec 2026 log (section 2). Strong.
The gist describes 779 as the lower-data phone version and 780 as the better one. Weak (community notes).
Premium-only 1080p versions exist (356 VP9; 712 and 721 AV1; 616 HLS). Same gist. Weak.

### 1.4 When VP9 and AV1 are made

- YouTube's own engineers wrote in 2021 that their encoding chips let them make VP9 and H.264 at upload time; before that VP9 was only for the most popular videos. Source: https://gwern.net/doc/cs/hardware/2021-ranganathan.pdf (ASPLOS 2021). Certain.
- Same paper: videos fall in three popularity groups, and a video can be processed again with better treatment if it becomes popular. Certain (as of 2021).
- An independent tester confirmed in a note dated 15 Mar 2022 that every video checked had VP9 as well as H.264, yet low-view videos were still being PLAYED in H.264. Source: https://streaminglearningcenter.com/codecs/which-codecs-does-youtube-use.html. Strong for 2022.
- Old view thresholds (VP9 from about 3,000 to 5,000 views, AV1 from millions) come from the same author's 2021 test, and the author now calls that data probably obsolete. Do not use them. Strong.
- AV1 in 2026: over 90 % of the catalogue, weighted by watch time, was available in AV1 on 19 Mar 2026. Sources: https://aomedia.org/press%20releases/AOMedia-Rapid-AV2-Adoption-Across-the-Video-Ecosystem/ and https://www.tvtechnology.com/platform/streaming/youtube-to-commence-av2-streaming-in-2027 (27 Oct 2026). Strong. "Available" does not mean "played".
- A Sept 2025 paper with YouTube co-authors gives over 75 % and says AV1 is made for long and short user videos. Source: https://engineering.fb.com/wp-content/uploads/2025/09/Meta-AV1-White-Paper-FINAL.pdf. Strong.
- The gist says AV1 is only for popular videos. That disagrees with the two lines above; I trust the YouTube figures for the catalogue as a whole. Whether a new Short from a SMALL channel gets AV1 on day one: debated.
- AV2 is announced for web streams in early 2027 (TV Tech link above). Strong. It does not affect iPhones yet: our guess.

### 1.5 Fitted to the content ("per-title")

- Still video got far fewer bits than busy video at the same size (table 1.2); yt-dlp's maintainers explain it the same way. Strong.
- The 2021 test found the highest bitrate at one size to be more than 4 times the lowest, on average, at 720p and above (part III link above). Strong.
- A 2020 paper from researchers who work on YouTube video predicts each chunk's quality curve and spreads bits over a whole library, saving 22 % at equal quality. Source: https://arxiv.org/abs/2008.12408. Strong as research; whether it runs in production is not stated.
- A measurement study of 10,000 Shorts found variable bitrate, larger segments for high motion, and early segments with MORE bits than later ones. Average 0.85 Mbit/s at 360p, from about 0.5 (how-to) to 1.3 (gaming), with film and animation about 0.74. Source: https://dl.ifip.org/db/conf/networking/networking2026/1571253758.pdf (IFIP Networking 2026). Strong for the pattern; weak for the category values (the table's rows were slightly misaligned in the text I extracted). These 360p numbers are much higher than table 1.1; probably the muxed 360p file with sound: our guess.

### 1.6 How long until the good versions exist

- YouTube says low quality appears first and higher ones later; a 60-minute 4K 30 fps video can take up to 4 hours. Source: https://support.google.com/youtube/answer/71674. Certain. No figure is given for Shorts.
- Scaled by length, a 50 s 1080p Short should need minutes: our guess.

---

## 2. Does a larger upload get a better stream?

- **What YouTube says**: the Shorts help page says "You can upload Short videos with a maximum resolution of 1080p." Source: https://support.google.com/youtube/answer/10059070?hl=en. Certain that the page says it.
- **What was observed**: a phone app log of 10 Dec 2026 for a 37 s Short lists 2160x3840 (315, 401), 1440x2560 (308, 400), 1080x1920 (299, 303, 399) and everything below. Source: https://github.com/MorpheApp/morphe-patches/issues/6184. A second report shows a Short with 4K VP9 (24 Oct 2026): https://github.com/trick77/peeq/pull/539. Strong that such Shorts exist.
- **The two disagree.** I trust the logs for what the system does. The help sentence may describe the phone app's upload path: our guess.
- **Shorts status**: square or vertical, up to 3 minutes, uploaded on or after 15 Oct 2024. No resolution rule on that page. Source: https://support.google.com/youtube/answer/15424877. Certain. So a 2160x3840 file should still be a Short: strong (the logs above show it).

**Does a 1440 or 2160 upload look better AT 1080?**

| Evidence | Result | Confidence |
|---|---|---|
| Landscape test, 31 Oct 2026: https://www.365i.co.uk/news/2026/10/31/youtube-video-playing-in-240p-upload-fix/ | 1080p upload had VP9 only at 360p; the 1440p version had VP9 on every rung | strong for that one video |
| Same page, a 2019 case | a 1440p upload stayed H.264, so it is not a guarantee | weak |
| Test of 6 Jan 2026: https://www.zebgardner.com/photo-and-video-editing/2026-update-best-upload-settings-for-youtube | VMAF 97.3 for a 1080p upload, 99.95 for 1440p, 99.92 for 4K, each measured at its own top size | strong for that clip; does not answer "at 1080" |
| Test of 2020: https://andsobegins.com/article/2020/09/22/VMAF-comparisons-for-2160-upscaled-Content-on-YouTube.html | 1080 H.264 about 68, 2160 VP9 about 92 | weak (old; compares different rungs) |
| Paper, Nov 2025, live only: arXiv 2511.18686 | input of 1440p or more gets VP9 regardless of popularity | strong for live, not for Shorts |
| Short A (section 1.1) | a plain 1080x1920 upload ALREADY had VP9 and AV1 at 1080 and 720 | strong for that video |

Reading: the old reason to upload larger was to be given VP9. Short A had it anyway. So the benefit for a Short in 2026 is **debated**, and only our own test can settle it (last section). "Always upload Shorts in 4K" is folklore.

- **Would an iPhone play the larger rungs?** An iPhone 17 or 18 Pro screen is 1206 pixels wide (https://www.apple.com/iphone-18-pro/specs/), so 1440 could show slightly more than 1080. A 2022 study found no quality-score gain above 720p on phone screens (Swipe Along, section 3). The gain on a phone is small: strong. Which rung the app picks: not known.
- **An upscaled 1080 render is not a 4K picture.** Any gain would come from extra bits, not detail. Our guess.

---

## 3. What the iPhone app really plays

**Codec**

| iPhone | AV1 hardware | Source | Confidence |
|---|---|---|---|
| 11, SE 3, 13, 15 | not on Apple's list | https://support.apple.com/en-us/111865 , /111866 , /111872 , /111831 | certain |
| 15 Pro and Pro Max | yes (A17 Pro) | white paper in 1.4; https://bitmovin.com/blog/apple-av1-support/ | strong |
| 16 | yes | https://support.apple.com/en-us/121029 | certain |
| 16e | yes | https://www.apple.com/mt/iphone-16e/specs (snippet) | strong |
| 17 family | yes | white paper in 1.4 | strong |
| 18 Pro | yes | https://www.apple.com/iphone-18-pro/specs/ | certain |

- Software AV1 decoding on phones began in 2024. The white paper says "Android and iOS" in one place and mainly Android, growing to more iPhones, in another. Debated.
- VP9: YouTube's app has used an Apple hardware path since iOS 14 through a private permission that other apps do not get, so other developers' checks return "no". Source: https://developer.apple.com/forums/thread/664770 and https://github.com/PoomSmart/YTUHD (snippets). Strong that VP9 plays; which chip it starts at (A10, A13 or A14) is debated.
- So the likely codec is AV1 on 15 Pro, 16 and newer, and VP9 on older phones, with H.264 as the fallback. Our guess: no page states what the Shorts feed picks.
- In a 2021 measurement of four unnamed services, the one matching YouTube Shorts (60 s limit, 608x1080 rung, up to 8 sizes) used VP9 for 98.3 % of videos. Source: https://par.nsf.gov/servlets/purl/10382657 (MMSys, June 2022). Strong for 2021; that it is YouTube is our guess, though a very likely one.

**Quality choice**

- Settings > Video quality preferences has separate choices for Wi-Fi and mobile: Auto, Higher picture quality, Data saver, Advanced. The page does not state the defaults and does not mention Shorts. Source: https://support.google.com/youtube/answer/91449?co=GENIE.Platform%3DiOS&hl=en. Certain.
- The Shorts player got its own quality choice (Auto, Higher picture quality, Data saver) in May 2024; it lasts until changed or until the viewer leaves the Shorts player. Source: https://www.socialmediatoday.com/news/youtube-adds-video-quality-settings-for-shorts-new-minecraft-effect/716924/ (22 May 2024). Strong for 2024.
- YouTube's post on the redesigned Shorts player (25 June 2026) does not mention quality at all. Source: https://blog.youtube/news-and-events/youtube-shorts-experience-updates-features/. Certain. Whether the menu item is still there: not known.

**Does the feed start low and step up?**

- The app loads the next Short before you swipe: one video ahead, about 20 s on iOS (Swipe Along). The first 2 to 3 segments arrive within 2 s (IFIP paper). Strong. So the first second normally plays from memory, at the size chosen BEFORE the swipe.
- That study measured quality of about VMAF 60 on Wi-Fi and 48 on mobile data, the lowest of the four services. Data saver cut data by more than half and quality by about a third. Strong for 2021.
- I found nothing that shows a visible step up inside a Short, for or against. Not known.
- Share of Shorts plays at 720p or below: not published. Plan for 720 and 608 as normal cases: our guess.

---

## 4. YouTube's own upload advice

Source for the table: https://support.google.com/youtube/answer/1722171?hl=en (no date shown). Certain that this is the advice.

| Item | Advice |
|---|---|
| Container | MP4, no edit lists, index at the front (fast start) |
| Video codec | H.264, High profile, progressive, CABAC, 2 consecutive B-frames |
| GOP | closed, half the frame rate (15 frames at 30 fps) |
| Bitrate type | variable; no limit required |
| Colour sampling | 4:2:0 |
| Frame rate | the one it was made in: 24, 25, 30, 48, 50, 60 |
| Audio | AAC-LC (also Opus, Eclipsa), 48 kHz, stereo 384 kbit/s |
| Colour | BT.709 for SDR (section 5) |

| SDR upload bitrate, Mbit/s | 24 to 30 fps | 48 to 60 fps |
|---|---|---|
| 2160p | 35 to 45 | 53 to 68 |
| 1440p | 16 | 24 |
| 1080p | 8 | 12 |
| 720p | 5 | 7.5 |

- Our 4.7 to 10.5 Mbit/s falls partly below the 8 advised. CRF chooses by need, so an easy video at 4.7 is not automatically poor. But grain and dark gradients are what CRF 18 thins first, and the upload is then encoded again. Going lower on CRF is cheap insurance: our guess.
- No Shorts-specific encoding advice on that page. Certain.
- **Loudness**: I found no official YouTube page that states -14 LUFS. It comes from reading the player's statistics panel: https://productionadvice.co.uk/stats-for-nerds/. Loud videos are turned down, quiet ones are not turned up. Strong for normal videos; for Shorts, not known (no measurement found). Keep -14 LUFS.

---

## 5. Colour

### 5a. What YouTube does with our tags

From the colour part of the same upload page (certain that it says this):

- Transfer not specified: treated as BT.709.
- Matrix and primaries both not specified: BT.709.
- Only one of the two missing: copied from the other.
- BT.601 and BT.709 pass through unchanged (both 601 kinds are merged into the NTSC kind). Others are converted to BT.709.
- Full range is converted to limited range.

**For our file** (matrix bt470bg, primaries unknown, full range) that means: primaries are copied from the matrix, the video is served as BT.601, and the range is converted properly. Our guess, by applying their rules; not tested.
Expected effect: no grey, washed-out picture. A player that respects the tag shows a small red shift (column 3 below); a player that assumes BT.709 shows the larger matrix error (column 1).

### 5b. How to make the file right

**In Remotion** (https://www.remotion.dev/docs/options/color-space): `--color-space` takes `default`, `bt601`, `bt709`, `bt2020-ncl`. `bt601` equals `default` since 4.0.424. Since 4.0.83 it really converts, not only tags. The default becomes `bt709` in version 5. Certain. The docs also recommend PNG frames for the truest colour (https://www.remotion.dev/docs/quality). Certain. We are on 4.0.547, with JPEG frames at quality 95 and no colour setting.
A pull request in another project (5 Dec 2026, https://github.com/Ducksss/LifeHack-2026/pull/5) reports that 4.0.548 already writes limited-range BT.709-tagged files. Weak. Check with ffprobe after any Remotion update.

**In ffmpeg** two separate jobs are needed: convert the numbers, then write the labels.

```
-vf "scale=in_range=full:out_range=limited:in_color_matrix=bt601:out_color_matrix=bt709:flags=lanczos+accurate_rnd+full_chroma_int,format=yuv420p,setparams=range=limited:color_primaries=bt709:color_trc=bt709:colorspace=bt709"
-colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv
```

- Option names: https://ffmpeg.org/ffmpeg-filters.html. Certain. The installed ffmpeg 9.1 has the `scale`, `setparams` and `zscale` filters (checked); the command itself has not been run.
- `scale` labels only matrix and range, so `setparams` is needed for the other two. Source: https://academysoftwarefoundation.github.io/EncodingGuidelines/ColorPreservation.html. Strong.
- The old `colormatrix` filter is less exact than `zscale` or `scale` (same guide). Strong.
- **Tags alone change nothing in the picture data.** Adding BT.709 labels to our 601 numbers without converting CREATES the error in column 1. Certain.
- That guide labels computer graphics with the sRGB transfer (iec61966-2-1). For YouTube use bt709, because that is what YouTube's page asks for. Strong.

### 5c. How big the errors are (our calculation, 8-bit; colour difference dE76 in brackets)

| Colour | 1. Ours (601) read as 709 | 2. 709 read as 601 | 3. Primaries read as 601 NTSC | 4. Limited shown as full (washed) | 5. Full read as limited (crushed) |
|---|---|---|---|---|---|
| Robe red #7A1F1F (122,31,31) | 130,40,30 (5.4) | 114,21,32 (5.4) | 119,35,31 (2.9) | 122,42,42 (6.7) | 122,18,18 (7.3) |
| Red #9E2B22 | 168,54,32 (6.3) | 148,32,35 (6.3) | 154,48,33 (3.5) | 153,52,45 (7.6) | 163,32,22 (8.2) |
| Amber #E8A54B | 239,166,70 (4.1) | 225,164,79 (3.9) | 228,166,74 (2.0) | 216,158,78 (7.3) | 250,174,71 (8.1) |
| Skin #C68A5E | 204,141,91 (3.7) | 192,135,96 (3.5) | 195,139,93 (1.8) | 187,134,96 (5.0) | 211,142,92 (5.7) |
| Olive #5E7A3A | 92,116,56 (3.6) | 96,129,60 (4.0) | 95,121,57 (1.1) | 96,121,65 (4.4) | 91,123,50 (4.8) |
| Blue #1F3A5F | 28,58,97 (1.6) | 34,58,93 (1.5) | 34,58,95 (0.7) | 42,66,98 (4.8) | 18,49,91 (5.7) |
| Caption yellow #FFD93B | 255,211,52 (3.1) | 250,224,66 (5.3) | 252,216,56 (1.1) | 236,202,64 (9.1) | 255,234,54 (11.0) |
| Dark brown #1E140C | 31,20,12 (0.7) | 29,19,12 (0.7) | 29,20,12 (0.4) | 42,33,26 (6.4) | 16,5,0 (6.2) |
| Grey 128 | none | none | none | 126 (0.8) | 130 (0.9) |

Reading: a matrix mistake moves reds by about 5 to 6 (visible side by side, easy to miss alone) and never moves greys. A range mistake is worse for us, because it hits the dark scenes. Certain as arithmetic; which case happens on a phone is not known.
A small independent test found 17 to 19 levels of error on saturated red and green for an untagged file, against 3 when converted and tagged (Chromium, one still picture): https://dev.to/masonwritescode/fix-blurry-red-text-and-shifted-colors-in-ffmpeg-screen-recordings-2nlb (4 Dec 2026). Strong for that case.

### 5d. Gamma and the iPhone screen

- iPhones have wide-colour (P3) screens with True Tone (Apple pages in section 6). Certain. Colours inside normal video range are mapped, not stretched, IF the app manages colour: strong for Apple's own players; for the YouTube app I found no primary source.
- On Macs, Apple's colour system shows BT.709 video with a gamma of about 1.96, lighter than 2.2 or 2.4. Sources: https://www.cined.com/quicktime-gamma-shift-bug-what-is-it-and-how-to-combat-it/ and https://community.adobe.com/t5/premiere-pro-discussions/faq-viewing-gamma-choices-explained/m-p/15110693 (a commenter there disagrees for some Macs). Strong for Mac; **debated** for iPhone, where I found nothing from Apple.
- If it did happen on iPhone, mid grey would go from about 96 to 108 (one developer's figures, 11 Dec 2026: https://github.com/choiruladamm/macsnap/pull/125). Weak. Dark scenes would look a little lighter, not darker.
- The iPhone 14 Pro Max screen itself measured gamma 2.22: https://displaymate.com/iPhone_14Pro_ShootOut_1P.htm. Strong.
- For the simulator: use 2.2 as the normal case and 1.96 as a "lighter blacks" variant. Our guess.

---

## 6. The iPhone screen and its settings

| iPhone | Panel | Normal max, nits | HDR peak | Outdoor peak | Source |
|---|---|---|---|---|---|
| 11 | LCD, 1400:1 | 625 | - | - | https://support.apple.com/en-us/111865 |
| SE (3rd) | LCD, 1400:1 | 625 | - | - | https://support.apple.com/en-us/111866 |
| 12 / 12 Pro | OLED | 625 / 800 | - | - | https://www.dxomark.com/Apple-iPhone-12-display-review |
| 13 | OLED, 2,000,000:1 | 800 | 1200 | - | https://support.apple.com/en-us/111872 |
| 14 Pro Max | OLED | 827 to 840 measured by hand setting | - | 2307 measured on a tiny area | https://displaymate.com/iPhone_14Pro_ShootOut_1P.htm |
| 15 | OLED | 1000 | 1600 | 2000 | https://support.apple.com/en-us/111831 |
| 16 | OLED | 1000 | 1600 | 2000 | https://support.apple.com/en-us/121029 |
| 16e | OLED | 800 | 1200 | - | https://support.apple.com/122208 (snippet) |
| 17 | OLED, up to 120 Hz | 1000 (min 1) | 1600 | 3000 | https://www.apple.com/ug/iphone-17/specs/ |
| 18 Pro | OLED, up to 120 Hz | 1000 (min 1) | 1600 | 3000 | https://www.apple.com/iphone-18-pro/specs/ |

Apple rows: certain. DXOMARK and DisplayMate rows: strong.

**Settings** (Apple, https://support.apple.com/en-us/109351 unless noted)

| Setting | Effect | Default | Confidence |
|---|---|---|---|
| Auto-brightness | lowers the screen in the dark, raises it in light | on | certain |
| True Tone | shifts colour and strength to match the room | on | certain |
| Night Shift | warmer colours by schedule | page does not say | certain for the effect |
| Overheating | the screen may dim until it cools | automatic | certain |
| Low Power Mode | lower brightness, 60 Hz limit (https://support.apple.com/101604) | off until the user or low battery starts it | certain for the effect |
| Reduce White Point | dims bright colours | only a forum thread found | weak |
| Dark mode | changes menus, not the video | - | our guess |

- Night Shift strength: at maximum it cut blue light by 80 % on an iPhone X (https://www.displaymate.com/iPhoneX_ShootOut_1a.htm). Strong. It goes down to about 2,700 K on the 14 Pro Max. Strong.
- How many people use it is **debated**: about 25 % of iPhone visitors at the nightly peak on one site (https://www.neuroai.science/p/blue-light-filters-dont-work); 49 % at night in a tech-site poll (Android Authority); about 10 % regularly in a 2024 study (https://www.tandfonline.com/doi/abs/10.1080/15368378.2024.2327432, snippet). The first two are self-selected groups; I trust "10 to 25 %".
- Screen reflection: about 4.5 to 4.8 % on the phones DisplayMate measured (X to 14 Pro Max). Strong. For the iPhone 17 sources disagree: 2.0 % (https://astropad.com/blog/iphone-17-fresh-coat-reflection-data/) against 4.6 % for the 17 Pro Max (PhoneArena, quoted second-hand). Debated.

**What that does to a dark, warm video** (our calculation; reflected light = lux x reflectance / 3.14)

| Place | Reflected light at 4.6 % | Dark brown #1E140C | Robe #7A1F1F | White |
|---|---|---|---|---|
| Office, 500 lux, screen at 500 nits | 7 nits | 4 nits | 26 nits | 500 nits |
| Outdoor shade, 10,000 lux, screen at 1000 nits | 146 nits | 8 nits | 52 nits | 1000 nits |

- In an office the reflection is already brighter than our darkest brown, so everything near it merges. In outdoor shade even the robe red disappears; only captions and faces survive. Certain as arithmetic; the lux and screen values are typical examples we chose.
- At night with Night Shift the blues go first: blue-against-brown separation is lost while light-against-dark separation stays. Our guess.
- Rule: carry the story with light against dark, never with blue against brown.

---

## 7. What compression damages, in order of risk for us

**1. Grain (our 3.5 %)**
- Grain is random, so the encoder cannot predict it. Removing it and re-creating it at playback saved up to 50 % of the bits on heavily grained film: https://norkin.org/pdf/DCC_2018_AV1_film_grain.pdf (2018, one author from Google). Strong.
- Netflix's average saving was 36 % at 1080p and up, but only about 10 % below that, because shrinking the picture already removes most grain: https://www.ibc.org/content-management/news/netflix-rolls-out-av1-film-grain-synthesis-for-classic-movies/22018 (snippet). Strong.
- No sign that YouTube re-creates grain on ordinary uploads. Not known.
- Rule: at 1 to 2 Mbit/s grain is either wiped out or turned into blocky flicker, and takes bits from lines and faces. Use none, or 1 to 1.5 % at most. Our guess for the number; strong for the direction.
- The trade-off: a little fine noise also hides banding (next item), so test before removing all of it.

**2. Dark scenes and soft gradients (banding)**
- H.264, VP9 and HEVC all make bands in smooth areas at low and middle bitrates, and a second encode sharpens the band edges: https://arxiv.org/pdf/2002.11891 (2020, Google co-authors). Strong.
- VP9's built-in filters do not remove it: https://arxiv.org/pdf/2009.10804 (snippet). Strong.
- Our numbers (our calculation): #1E140C is code 34.5 in limited range and #2B1D12 is 42.8, so the two darkest palette colours are only about 8 steps apart. An 18 % vignette over 960 px has few steps:

| Brightness under the vignette (0 to 255) | Steps | Average band width |
|---|---|---|
| 20 | 3 | 311 px |
| 40 | 6 | 155 px |
| 80 | 12 | 78 px |
| 160 | 25 | 39 px |

- Rule: no wide vignette over a dark, plain wall. Put texture or a light pool there. Keep dark story areas above about code 45, which is about 34 on the 0 to 255 scale. Our guess for the limit.
- In our own encode `aq-mode=3` gives more bits to dark areas: https://silentaperture.gitlab.io/mdbook-guide/encoding/x264.html. Strong. In one test, turning adaptive quantisation off cost about 2.7 dB in flat areas at equal size (12 Dec 2026): https://dev.to/aivideogt/x264-aq-mode-measured-turning-aq-off-won-vmaf-by-12-points-and-lost-27-db-in-the-flat-areas-23fp. Strong for that clip.

**3. Thin lines and small text**

Our calculation: a dark line (24) on a light ground (200), shrunk and enlarged back to 1080, NO compression. Percent of contrast left, worst to best position:

| Line in the 1080 picture | 720 rung | 608 rung | 480 rung | 360 rung |
|---|---|---|---|---|
| 1 px | 40 to 61 | 37 to 56 | 29 to 44 | 23 to 34 |
| 2 px | 78 to 96 | 69 to 89 | 57 to 77 | 45 to 61 |
| 3 px | 96 to 100+ | 93 to 100+ | 78 to 100+ | 64 to 88 |
| 4 px | 100+ | 100+ | 98 to 100+ | 82 to 100+ |
| 6 px and up | 100+ | 100+ | 100+ | 100+ |

"100+" = the resize overshoots by up to 14 %, which shows as a faint light edge beside the ink. Certain as arithmetic; YouTube's own resize filter is not known.
- The gap between worst and best position is why a 1 to 2 px line SHIMMERS under a slow camera drift. Strong.
- Rule: 4 px or more for anything that must be seen, 3 px at the least, nothing at 1 to 2 px. Our 4 to 8 px outlines are safe down to 480. Compression adds ringing and "mosquito" noise around them; I found no measurement of how much.

**4. Saturated reds (4:2:0)**

Colour is stored at half size each way, so thin red things lose their colour. Our calculation for a #9E2B22 stripe (158,43,34) on dark brown, before any compression:

| Width | What is left |
|---|---|
| 1 px | 106,57,49 |
| 2 px | 117 to 137, 54 to 49, 46 to 40 |
| 4 px | 137 to 148, 49 to 46, 40 to 37 |
| 8 px | 148 to 153, 46 to 44, 37 to 35 |

- At the 720 rung a 4 px line is only 2.7 px, so read one row higher. Certain as arithmetic.
- In a measured case, red text scored 27 dB in 4:2:0 and 38 dB in 4:4:4, and enlarging twice before encoding gave 42 dB (dev.to link in 5c). Strong for that picture. This is the one solid argument for a 2160 upload, and only for viewers served the larger rung.
- Rule: no thin red text or red lines on dark. Red needs an area of 8 px or more, or a light edge.

**5. Fast motion, particles, fine texture**
- Clips with high motion fell below VMAF 50 in the 2021 study (section 3). Strong.
- Rule: a few large particles, not many tiny ones; no fine dense texture on a surface while the camera moves. Our guess.
- A slow camera drift is cheap to encode on smooth areas and dear on noisy ones, because grain does not move with the picture. Our guess.

**6. The first second and the frames after a cut**
- Shorts get MORE bits in early segments (IFIP paper). Strong. So frame 0 is not at special risk.
- A hard cut needs a whole new picture, so the first frames after a cut are the softest. Strong as general codec behaviour; I found no YouTube measurement.
- Rule: hold a key word or a key face for at least 6 frames after a cut. Our guess.

---

## 8. Frame rate

- YouTube asks for the frame rate the video was made in, and accepts 30 and 60 (section 4). Certain. The tables in section 1 show 30 fps uploads served on the ordinary itags and 60 fps on their own itags, so 30 stays 30. Strong.
- 60 fps gets more bits, not twice as many. Google's VP9 guide asks 1800 against 3000 kbit/s at 1080p, and 1024 against 1800 at 720p: https://developers.google.com/media/vp9/settings/vod (no date). Certain for the guide. That is 1.67 and 1.76 times the bits for 2 times the frames, so each frame gets a little less.
- 30 divides evenly into 60 Hz and 120 Hz, so there is no uneven stutter on any iPhone. Certain as arithmetic. A fast pan at 30 can still look steppy: strong, general knowledge.
- "Shorts prefer 60 fps" is folklore. I found no YouTube statement and no measurement (a page promising tests has none: https://vadayverse.com/blog/youtube-60fps-shorts/, updated 11 Dec 2026).
- Keep 30.

---

## 9. Anything else that changes the picture

- **Automatic enhancement.** In Aug 2025 YouTube confirmed a test on some Shorts that sharpened and denoised with machine learning, and promised an opt-out: https://www.tubefilter.com/2025/08/25/youtube-machine-learning-generative-ai-upscaling-shorts/. Strong. The help page now says YouTube may change brightness, colour, clarity, resolution and sound on some videos: https://support.google.com/youtube/answer/16619284. Certain.
  - Opt out in Studio on a computer: Settings > Channel > Advanced settings > untick the option that lets YouTube enhance visual quality (and the audio one) > Save. It covers future uploads only. Certain.
  - The page does not say whether Shorts are included or whether it is on by default. Not known. For ink outlines and flat colour, turning it off is safer: our guess.
- **Super Resolution** (AI upscaling, 29 Oct 2025) is for uploads below 1080p: https://9to5google.com/2025/10/29/youtube-adds-ai-upscaled-super-resolution-for-low-quality-videos/. Strong. Another reason never to upload below 1080x1920.
- **Stable Volume** is on by default, not on every video, and off for music: https://support.google.com/youtube/answer/14106294. Certain. Shorts are not mentioned.
- **HDR neighbours.** An HDR video can use the screen's 1200 to 1600 nits while our SDR white stays at the normal level, so an HDR Short just before ours could make it look dull. Our guess. A 2023 guide said iPhones did not play Shorts in HDR at all: https://gadgetstouse.com/blog/2023/09/20/upload-extra-bright-hdr-youtube-shorts/ (snippet). Weak and old. YouTube makes an SDR copy of every HDR upload: https://support.google.com/youtube/answer/7126552 (snippet). Strong. No reason for us to upload HDR.
- **Phone app or Studio?** The phone app is said to have an "Upload quality" setting that can shrink the file; only tips pages and a forum post say so. Folklore, weak. Uploading from a computer in Studio avoids the question.
- **Thumbnail.** The help page says a Short's thumbnail is a chosen frame, not an uploaded picture (https://support.google.com/youtube/answer/72431, snippet). A Nov 2026 report says a custom image can now be added in the Studio phone app (https://ppc.land/youtube-lets-creators-add-shorts-thumbnails-from-their-phones/, snippet). Debated.
- **Television.** Over 2 billion hours of Shorts a month are watched on TVs, with comments beside the video: https://techcrunch.com/2026/05/14/youtube-viewers-watch-2-billion-hours-of-shorts-on-tvs-each-month/ (14 May 2026). Strong. There the 1080 rung is seen large, so banding matters more: our guess.
- **Size on an iPhone**: 1206 pixels at 460 per inch is 66.6 mm wide. A 1080 Short filling the width is enlarged 1.12 times, a 720 one 1.68 times, a 608 one 1.98 times. Certain as arithmetic; that the Short fills the full width is assumed. Sizes in search results: not found.

---

## RECOMMENDED UPLOAD SETTINGS (draft)

**Not tested.** Nobody has run this command yet. Run it once, look at the reds and dark scenes beside the original, then check the labels with the second command.
It assumes the input is a direct Remotion render like ours (full range, BT.601). On a file that is already BT.709 it would damage the colours.

```
ffmpeg -i render.mp4 -vf "scale=in_range=full:out_range=limited:in_color_matrix=bt601:out_color_matrix=bt709:flags=lanczos+accurate_rnd+full_chroma_int,format=yuv420p,setparams=range=limited:color_primaries=bt709:color_trc=bt709:colorspace=bt709" -c:v libx264 -profile:v high -preset slow -crf 14 -aq-mode 3 -bf 2 -g 15 -flags +cgop -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 384k -ar 48000 -ac 2 -movflags +faststart upload.mp4
```

```
ffprobe -v error -select_streams v:0 -show_entries stream=pix_fmt,color_range,color_space,color_transfer,color_primaries,width,height,r_frame_rate,bit_rate -of default=nw=1 upload.mp4
```
Expected: yuv420p, tv, bt709, bt709, bt709, 1080, 1920, 30/1.

| Part | Plain meaning | Confidence |
|---|---|---|
| `scale=...` | recalculates the colours from the old TV standard to the HD one, and from full to normal range | strong |
| `format=yuv420p` | the pixel type YouTube asks for | certain |
| `setparams=...` | writes the right labels on every frame | strong |
| `-c:v libx264 -profile:v high` | the codec YouTube asks for | certain |
| `-preset slow` | takes longer, keeps more detail for the same size | strong |
| `-crf 14` | higher quality than our present 18, so YouTube starts from a cleaner picture | our guess |
| `-aq-mode 3` | gives dark areas more care | strong |
| `-bf 2 -g 15 -flags +cgop` | the frame pattern YouTube's page describes | certain that it is their advice; weak that it changes the result |
| `-colorspace ... -color_range tv` | the same labels on the file itself | strong |
| `-c:a aac -b:a 384k -ar 48000 -ac 2` | YouTube's sound advice | certain |
| `-movflags +faststart` | puts the index at the front | certain |

Better still, avoid encoding twice: put these settings in the ONE mastering step we already have, instead of adding a step after it. Our guess.
Alternative: render from Remotion with `--color-space=bt709` and PNG frames. Then drop the whole `scale=...,` part from the command, or the colours are converted twice. Strong.

**Also do**
- Upload 1080x1920 at 30 fps from a computer, in Studio. Strong for size and frame rate; weak for the computer part.
- Turn off "enhance visual quality" before the upload. Our guess.
- Upload a few hours before publishing, so the better versions exist. Strong for the direction; the hours are our guess.
- Cut the added grain to 1 to 1.5 % or none. Our guess.

**Do not bother with**
- 60 fps, HDR, 4:4:4, 10-bit: served as ordinary 8-bit 4:2:0 to most people, or brings new risk. Strong.
- 4K upscaling as a habit, until test 1 below shows a gain. Debated.
- "Magic" exact bitrates from tips pages. Folklore.
- Re-uploading because the first hour looks soft. Wait for processing. Strong.

---

## NUMBERS FOR THE SIMULATOR

Average video bitrate in kbit/s. "Drawn" leans on Shorts A and B (their content is not described) and the still-picture example; "busy" on the 2021 film trailer. **No measured drawn Short was found**, so the drawn column is an estimate.

| Rung | Size | Codec | Drawn cartoon Short | Busy live-action Short | Confidence |
|---|---|---|---|---|---|
| 1080 | 1080x1920 | VP9 | 1700 (range 700 to 1900) | 3600 | weak |
| 1080 | 1080x1920 | AV1 | 1200 (400 to 1300) | 2800 | weak |
| 1080 | 1080x1920 | H.264 | 1900 (700 to 2200) | 5200 | weak |
| 720 | 720x1280 | VP9 | 1100 (400 to 1500) | 1900 | weak |
| 720 | 720x1280 | AV1 | 800 (250 to 950) | 1400 | weak |
| 720 | 720x1280 | H.264 | 950 (200 to 1800) | 2400 | weak |
| 608 | 608x1080 | VP9 low / high | 440 / 820 | up to 1000 / 1500 | strong for drawn (two Shorts agree); weak for busy |
| 608 | 608x1080 | AV1 | 390 to 590 | no data | weak |
| 480 | 480x854 | H.264 | 500 (110 to 520) | 435 to 580 | weak |
| 480 | 480x854 | AV1 | 440 (140 to 440) | 460 | weak |
| 360 | 360x640 | VP9 | 170 (120 to 170) | 320 | strong |
| 360 | 360x640 | H.264 | 300 (70 to 350) | 265 to 400 | weak |

**Suggested default set**: VP9 at 1080 (1700), 720 (1100), 608 (440, the harsh case) and 360 (170, the worst case). Our guess.

**Encoder settings to imitate it.** Google's published VP9 settings for normal video (https://developers.google.com/media/vp9/settings/vod), 30 fps, two passes, `-quality good`. Certain as Google's guide; that YouTube uses the same numbers is our guess, though 1800 is close to Short A's 1726.

| Height in the guide | Target | Min | Max | CRF | Speed, 2nd pass |
|---|---|---|---|---|---|
| 1080 | 1800 | 900 | 2610 | 31 | 2 |
| 720 | 1024 | 512 | 1485 | 32 | 2 |
| 480 (medium) | 750 | 375 | 1088 | 33 | 1 |
| 480 (low) | 512 | 256 | 742 | 34 | 1 |
| 360 | 276 | 138 | 400 | 36 | 1 |
| 240 | 150 | 75 | 218 | 37 | 1 |

**Keyframe spacing**

| Value | Where from | Confidence |
|---|---|---|
| 150 frames (5 s) | YouTube's engineers use "150 frames, 5 seconds" as their example chunk, and call chunks closed GOPs (ASPLOS 2021 link in 1.4) | weak as YouTube's real setting; use this one |
| 240 frames (8 s) | Google's VP9 guide above | weak as YouTube's real setting |

I found no measured keyframe spacing for a Short.

**Other values**
- Resize: Lanczos down, bicubic or bilinear up to 1206 wide. Our guess.
- Output 8-bit 4:2:0, limited range, BT.709. Certain for 8-bit SDR.
- YouTube's encoding chips are not libvpx, so match the BITRATE, not the CRF. Strong.
- Simulate the upload first (our real H.264 file), then the second encode. The damage adds up. Strong.
- Screen variants: gamma 2.2 (normal) and 1.96 (lighter); Night Shift = blue x 0.4 and green x 0.6 (the site in section 6 gives -60 % and -40 %; weak); office glare = add 7 nits to a 500-nit screen.

---

## DISAGREEMENTS AND UNKNOWNS

| Question | Side 1 | Side 2 | I would trust |
|---|---|---|---|
| Maximum size of a Short | help page: 1080p | app logs of Oct and Dec 2026: 2160x3840 | the logs |
| Does a larger upload help at 1080? | Oct 2026 landscape test: yes, it brings VP9 | Short A: VP9 and AV1 without it | neither; test |
| AV1 for small channels | community gist: popular videos only | YouTube: over 90 % of watch time | YouTube for the whole; unknown for us |
| 360p bitrate of Shorts | 170 to 350 (format tables) | 850 average (IFIP study) | the tables, for the separate video streams |
| Gamma on iPhone | 1.96 (Mac reports) | 2.2 (screen measured) | 2.2, unproven |
| Night Shift use | 10 % (study) | 25 to 49 % (self-selected) | 10 to 25 % |
| iPhone 17 reflection | 2.0 % | 4.6 % | unknown |

**Not known at all**: which rung and codec the iPhone Shorts feed picks; the default quality on Wi-Fi and mobile; the share of plays at 720 or below; YouTube's real keyframe spacing and resize filter; whether Shorts are loudness-normalised; whether enhancement is on by default for Shorts; how the YouTube iPhone app handles BT.601 labels; whether grain is re-created on normal uploads.

**Test uploads that would settle the main ones** (all Private or Unlisted; the owner uploads, then reads "Stats for nerds" where the player offers it):

1. **Size.** The same 15 s clip (dark scene, red robe, captions, drift) three times: 1080x1920; 1440x2560; 2160x3840. Wait 24 hours. Compare codec and resolution, and photograph the same frame on the iPhone at the same brightness.
2. **Colour.** A still chart with the nine colours of table 5c, twice: once as our file is today, once through the command above. If the reds differ on the iPhone, the labels matter there.
3. **Grain.** The same dark clip with 0 %, 1.5 % and 3.5 % grain. Look for blocky flicker and for bands.
4. **Lines.** A card of 1, 2, 3, 4 and 6 px lines, black on cream and red on brown, under our normal slow drift.
5. **Speed.** Note the best quality offered at 5, 15, 30, 60 and 180 minutes after upload.
6. **Enhancement.** The same clip with the Studio option on, then off.

---

## Pages that could not be read, or only in part

- https://dl.acm.org/doi/pdf/10.1145/3524273.3528186 : refused (403); the free NSF copy was used.
- https://arxiv.org/pdf/2009.10804 : too large; snippet only.
- https://trac.ffmpeg.org/wiki/Encode/AV1 : blocked by a robot check; not used.
- YouTube's own post on Super Resolution and its staff member's original statement on enhancement: not found; press reports used.
- Netflix's own grain article: not found; a trade report's snippet used.
- An Apple page on gamma for video in iPhone apps: not found.
- Apple pages for the iPhone 12, 14, 15 Pro and 17 Pro: not opened; the table uses other sources or leaves them out.
- Any measurement of a DRAWN Short's bitrates, or of loudness on Shorts: not found.
