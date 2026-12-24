# PIPELINE: what happens to the picture of a Short, from our file to an iPhone

How to read this file

- Built 2026-12-24 from `docs/research/TOPTIER_2026-12/01_raw_B_picture_pipeline.md` plus our own measurements of the same day. Nothing here was tested by a real upload.
- `[P7]` = source 7 in the list at the end (link, page date where known, date read). `[ours]` = measured or decided by us on 2026-12-24.
- Confidence words: **certain**, **strong**, **debated**, **weak**, **our guess**. One per fact.
- `[summary]` = only a search result's text was read, not the page. Such a fact is never more than **weak** here, even when the study behind it is good.
- Folklore = tips pages with no measurement behind them.
- Nothing here says that a change raises views or retention. It says what survives in the picture.

---

## 1. What to do

1. **Upload master (tested; quote it exactly, notes in section 3):**
   `ffmpeg -i final.mp4 -vf "scale=out_color_matrix=bt709:out_range=tv:flags=bicubic+accurate_rnd+full_chroma_int+full_chroma_inp,format=yuv420p,setparams=colorspace=bt709:color_primaries=bt709:color_trc=bt709:range=tv" -c:v libx264 -preset slow -crf 14 -profile:v high -bf 2 -g 15 -x264-params colorprim=bt709:transfer=bt709:colormatrix=bt709:range=tv -movflags +faststart -c:a copy final_upload.mp4`
2. **Check it** with ffprobe: yuv420p, tv, bt709, bt709, bt709, 1080, 1920, 30/1.
   **The upload copy is about twice the size of the final**: Furnace v4 grew from 36 MB to 66 MB (video 5.7 to 10.7
   Mbit/s), because it is a second encode at a finer setting (CRF 14 over a CRF 18 file). That is far inside
   YouTube's limits and costs only upload time. It adds no detail: its job is the colour labels. [ours, measured]
3. **Size and frame rate:** 1080x1920 at 30 fps. Never below 1080x1920.
4. **Grain:** it does not reach the phone (section 4.1: measured on a stand-in, three scenes). Grain 0 on new Shorts is the candidate. Its only measured effect is on our own file: 1.7 to 2.1 times bigger.
5. **Dark gradients:** no wide vignette over a dark, plain wall. Put texture or a pool of light there. Carry the story with light against dark, never with blue against brown.
6. **Thin lines:** 4 px or more for anything that must be seen. Nothing at 1 to 2 px: it fades and shimmers.
7. **Reds:** no thin red text or red lines on dark. Red needs an area 8 px wide or more, or a light edge.
8. **After a cut:** hold a key word or key face for at least 6 frames (our guess).
9. **Studio:** on a computer, Settings > Channel > Advanced settings, untick the options that let YouTube enhance visual quality and audio, then Save. It covers future uploads only.
10. **Timing:** upload a few hours before publishing, so the better versions exist (the hours are our guess).
11. **Do not bother with:** 60 fps, HDR, 4:4:4, 10-bit, "magic" exact bitrates, uploading again because the first hour looks soft, or 4K upscaling as a habit (debated, section 7).

---

## 2. The path of a Short

upload > low quality versions first > higher versions later > the app picks one, often before the swipe > the phone enlarges it to its screen

### 2.1 Measured format tables

Average video bitrate in kbit/s, itag (YouTube's own number for a stream) in brackets.

**Short A**: 1080x1920, 30 fps, about 101 s, posted 29 Aug 2025 [P1]. One video, content not described. Real numbers for that video: **strong**.

| Rung | H.264 (avc1) | VP9 | AV1 |
|---|---|---|---|
| 1080x1920 | 1903 (137) | 1726 (248) | 1214 (399) |
| 720x1280 | 932 (136) | 1364 (247) | 789 (398) |
| 608x1080, labelled "480p" | none | 434 (779), 793 (780) | 394 (788) |
| 480x854 | 500 (135) | none | 437 (397) |
| 360x640 | 275 (134) | 169 (243) | 265 (396) |
| 240x426 | 134 (133) | 92 (242) | 79 (395) |
| 144x256 | 67 (160) | none | none |

Sound of Short A: AAC 130 (140), Opus about 141 to 152 (251), 75 (250), 56 (249) [P1]. **Strong.**

**Short B**: about 10 s, top rung 720x1280, posted 3 Feb 2026 [P2]. **Strong** for that one video.

| Rung | H.264 | VP9 | AV1 |
|---|---|---|---|
| 720x1280 | 1771 (136) | 1480 (247) | 953 (398) |
| 608x1080 | none | 454 (779), 858 (780) | 389 (787), 586 (788) |
| 480x854 | 515 (135) | none | not noted |
| 360x640 | 353 (134) | 166 (243) | 309 (396) |
| 240x426 | 168 (133) | 97 (242) | 91 (395) |
| 144x256 | 75 (160) | none | none |

Short B also had muxed HLS versions for Apple-style players: 720p 2272 (95), 480p 723 (94), 360p 562 (93), 240p 242 (92), 144p 138 (91) [P2]. **Strong** for that video.

**A 60 fps Short**, Oct 2023: 720x1280p60 H.264 2937 (298); 1080x1920p60 VP9 3743 (303) [P3]. **Strong** for that video, but old.

**Landscape videos, to show the spread** (**strong** per video)

| Content | Codec | 1080 | 720 | 480 | 360 | 240 | 144 | Source |
|---|---|---|---|---|---|---|---|---|
| Almost still picture, Oct 2025 | H.264 | 666 | 160 | 109 | 72 | 42 | 23 | [P4] |
| same | VP9 | 673 | 350 | 189 | 123 | 61 | 55 | [P4] |
| same | AV1 | 366 | 236 | 141 | 93 | 55 | 34 | [P4] |
| Busy film trailer, 2021 | H.264 | 5158 | 2409 | 435 | 264 | 137 | 63 | [P5] |
| same | VP9 | 3576 | 1882 | 583 | 319 | 147 | 78 | [P5] |
| same | AV1 | 2766 | 1397 | 463 | 256 | 124 | 67 | [P5] |
| 4K upload no. 1, Mar 2025 | H.264 / VP9 | 1931 / 757 | 1013 / 412 | 517 / 230 | 244 / 139 | none noted | none noted | [P6] |
| 4K upload no. 2, Mar 2025 | H.264 / VP9 | 952 / 859 | 280 / 496 | 183 / 258 | 114 / 167 | none noted | none noted | [P6] |

Above 1080 (VP9): 1440p 1663, 2308 and 11304; 2160p 4276, 6917 and 24751 (same sources). **Strong** per video.

### 2.2 The ladder in one table

| Short side | Shorts size | Codec: itag | Measured range, kbit/s | Notes | Confidence |
|---|---|---|---|---|---|
| 2160 | 2160x3840 | VP9 315, AV1 401 | 4276 to 24751 (landscape only) | only if uploaded that large | weak |
| 1440 | 1440x2560 | VP9 308, AV1 400 | 1663 to 11304 (landscape only) | only if uploaded that large | weak |
| 1080 | 1080x1920 | H.264 137, VP9 248, AV1 399 | 666 to 5158 / 673 to 3576 / 366 to 2766 | Short A near 1.9 / 1.7 / 1.2 Mbit/s | strong |
| 720 | 720x1280 | H.264 136, VP9 247, AV1 398 | 160 to 2409 / 350 to 1882 / 236 to 1397 | Shorts: 0.8 to 1.8 Mbit/s | strong |
| 608 | 608x1080 | VP9 779 (low), 780 (high), AV1 787, 788 | 434 to 454 / 793 to 858 / 389 to 586 | a Shorts-type vertical rung, shown as "480p" | strong |
| 480 | 480x854 | H.264 135, AV1 397 (VP9 244 on landscape) | 109 to 517 / 141 to 463 | | strong |
| 360 | 360x640 | H.264 134, VP9 243, AV1 396 | 72 to 353 / 123 to 319 / 93 to 309 | | strong |
| 240 | 240x426 | H.264 133, VP9 242, AV1 395 | 42 to 168 / 61 to 147 / 55 to 124 | | strong |
| 144 | 144x256 | H.264 160, VP9 278, AV1 394 | 23 to 75 / 55 to 78 / 34 to 67 | | strong |

- 60 fps versions use other itags: H.264 298 and 299, VP9 302, 303, 308, 315. Itag names from [P2] (updated 24 Nov 2026) and [P16] (10 Dec 2026). **Strong.**
- 779 is described as the lower-data phone version, 780 as the better one [P2]. **Weak** (community notes).
- Premium-only 1080p versions exist (356 VP9; 712 and 721 AV1; 616 HLS) [P2]. **Weak.**

### 2.3 Codecs by time and channel size

- YouTube's engineers wrote in 2021 that their encoding chips let them make VP9 and H.264 at upload time; before that VP9 was only for the most popular videos [P7]. **Certain.**
- Same paper: videos fall in three popularity groups, and a video can be processed again with better treatment if it becomes popular [P7]. **Certain** (as of 2021).
- A tester's note of 15 Mar 2022: every video checked had VP9 as well as H.264, yet low-view videos were still being PLAYED in H.264 [P8]. **Strong** for 2022.
- Old view thresholds (VP9 from about 3,000 to 5,000 views, AV1 from millions) come from the same author's 2021 test; the author now calls that data probably obsolete. Do not use them. **Strong.**
- Over 90 % of the catalogue, weighted by watch time, was available in AV1 on 19 Mar 2026 [P9, P10]. **Strong.** "Available" does not mean "played".
- A Sept 2025 paper with YouTube co-authors gives over 75 % and says AV1 is made for long and short user videos [P11]. **Strong.**
- The community gist says AV1 is only for popular videos [P2]. The YouTube figures are the better guide for the catalogue as a whole. Whether a new Short from a SMALL channel gets AV1 on day one: **debated.**
- AV2 is announced for web streams in early 2027 [P10]. **Strong.** That it does not affect iPhones yet: **our guess.**

### 2.4 Bits are fitted to the content

- Still video got far fewer bits than busy video at the same size (tables above); yt-dlp's maintainers explain it the same way [P4]. **Strong.**
- The 2021 test found the highest bitrate at one size to be more than 4 times the lowest, on average, at 720p and above [P5]. **Strong.**
- A 2020 paper by researchers who work on YouTube video predicts each chunk's quality curve and spreads bits over a whole library, saving 22 % at equal quality [P12]. **Strong** as research; whether it runs in production is not stated.
- A study of 10,000 Shorts found variable bitrate, larger segments for high motion, and early segments with MORE bits than later ones [P13]. **Strong** for the pattern.
- Same study: average 0.85 Mbit/s at 360p, from about 0.5 (how-to) to 1.3 (gaming), film and animation about 0.74 [P13]. **Weak** (the table's rows were misaligned in the text we extracted). These are much higher than the 360p numbers in 2.1; probably the muxed 360p file with sound: **our guess.** Trust the format tables for the separate video streams.

### 2.5 How long until the good versions exist

- YouTube says low quality appears first and higher ones later; a 60-minute 4K 30 fps video can take up to 4 hours [P14]. **Certain.** No figure is given for Shorts.
- Scaled by length, a 50 s 1080p Short should need minutes: **our guess.**

### 2.6 What the iPhone app plays

| iPhone | AV1 hardware | Source | Confidence |
|---|---|---|---|
| 11, SE 3, 13, 15 | not on Apple's list | [P25, P26, P27, P28] | certain |
| 15 Pro and Pro Max | yes (A17 Pro) | [P11, P31] | strong |
| 16 | yes | [P29] | certain |
| 16e | yes | [P30] [summary] | weak |
| 17 family | yes | [P11] | strong |
| 18 Pro | yes | [P23] | certain |

- Software AV1 decoding on phones began in 2024. The white paper says "Android and iOS" in one place and mainly Android, growing to more iPhones, in another [P11]. **Debated.**
- VP9: YouTube's app has used an Apple hardware path since iOS 14 through a private permission other apps do not get [P32, P33] [summary]. **Weak** by how we saw it. Which chip it starts at (A10, A13 or A14) is debated too.
- Likely codec: AV1 on 15 Pro, 16 and newer, VP9 on older phones, H.264 as the fallback. **Our guess**: no page states what the Shorts feed picks.
- In a 2021 measurement of four unnamed services, the one matching YouTube Shorts (60 s limit, 608x1080 rung, up to 8 sizes) used VP9 for 98.3 % of videos [P24]. **Strong** for 2021; that it is YouTube is our guess, though a very likely one.

Quality choice

- Settings > Video quality preferences has separate choices for Wi-Fi and mobile: Auto, Higher picture quality, Data saver, Advanced. The page does not state the defaults and does not mention Shorts [P34]. **Certain.**
- The Shorts player got its own quality choice (Auto, Higher picture quality, Data saver) in May 2024; it lasts until changed or until the viewer leaves the Shorts player [P35]. **Strong** for 2024.
- YouTube's post on the redesigned Shorts player (25 June 2026) does not mention quality [P36]. **Certain.** Whether the menu item is still there is not known.

Does the feed start low and step up?

- The app loads the next Short before you swipe: one video ahead, about 20 s on iOS [P24]. The first 2 to 3 segments arrive within 2 s [P13]. **Strong.** So the first second normally plays from memory, at the size chosen BEFORE the swipe.
- That study measured quality of about VMAF 60 on Wi-Fi and 48 on mobile data (VMAF is a 0 to 100 picture score), the lowest of the four services. Data saver cut data by more than half and quality by about a third [P24]. **Strong** for 2021.
- Nothing found, for or against, on a visible step up inside a Short. Not known.
- The share of Shorts plays at 720p or below is not published. Plan for 720 and 608 as normal cases: **our guess.**

### 2.7 Frame rate

- YouTube asks for the frame rate the video was made in, and accepts 30 and 60 [P37]. **Certain.** 30 fps uploads are served on the ordinary itags and 60 fps on their own, so 30 stays 30. **Strong.**
- 60 fps gets more bits, not twice as many. Google's VP9 guide asks 1800 against 3000 kbit/s at 1080p, and 1024 against 1800 at 720p [P64]. **Certain** for the guide. That is 1.67 and 1.76 times the bits for 2 times the frames.
- 30 divides evenly into 60 Hz and 120 Hz, so there is no uneven stutter on any iPhone. **Certain** as arithmetic. A fast pan at 30 can still look steppy: **strong.**
- "Shorts prefer 60 fps" is **folklore**. No YouTube statement and no measurement was found; a page promising tests has none [P65].

### 2.8 Other things YouTube may do to the picture or sound

- **Automatic enhancement.** In Aug 2025 YouTube confirmed a test on some Shorts that sharpened and denoised with machine learning, and promised an opt-out [P66]. **Strong.** The help page now says YouTube may change brightness, colour, clarity, resolution and sound on some videos [P67]. **Certain.** The Studio opt-out in section 1 covers future uploads only. **Certain.** The page does not say whether Shorts are included or whether it is on by default. For ink outlines and flat colour, off is safer: **our guess.**
- **Super Resolution** (AI upscaling, 29 Oct 2025) is for uploads below 1080p [P68]. **Strong.** Another reason never to upload below 1080x1920.
- **Stable Volume** is on by default, not on every video, and off for music [P69]. **Certain.** Shorts are not mentioned.
- **Loudness.** No official YouTube page that states -14 LUFS was found. The figure comes from reading the player's statistics panel; loud videos are turned down, quiet ones are not turned up [P38]. **Strong** for normal videos. For Shorts: not known. Keep -14 LUFS.
- **HDR neighbours.** An HDR video can use the screen's 1200 to 1600 nits while our SDR white stays at the normal level, so an HDR Short just before ours could make it look dull. **Our guess.** A 2023 guide said iPhones did not play Shorts in HDR at all [P70] [summary]. **Weak** and old. YouTube makes an SDR copy of every HDR upload [P71] [summary]. **Weak** by how we saw it. No reason for us to upload HDR.
- **Phone app or Studio?** The phone app is said to have an "Upload quality" setting that can shrink the file; only tips pages and a forum post say so. **Folklore.** Uploading from a computer avoids the question.
- **Thumbnail.** The help page says a Short's thumbnail is a chosen frame [P72] [summary]; a Nov 2026 report says a custom image can now be added in the Studio phone app [P73] [summary]. The two disagree. **Weak** both.
- **Television.** Over 2 billion hours of Shorts a month are watched on TVs, with comments beside the video [P74]. **Strong.** There the 1080 rung is seen large, so banding matters more: **our guess.**

---

## 3. Colour

### 3.1 What our files are

- Our three finished finals: H.264 High, 1080x1920, 30 fps, pixel format yuvj420p, FULL range (pc), matrix bt470bg (BT.601), transfer and primaries untagged, 4.8 to 10.5 Mbit/s. [ours, ffprobe] **Certain.**
- Remotion's `--color-space` takes `default`, `bt601`, `bt709`, `bt2020-ncl`. `bt601` equals `default` since 4.0.424. Since 4.0.83 it really converts, not only tags. The default becomes `bt709` in version 5 [P39]. **Certain.** The docs also recommend PNG frames for the truest colour [P40]. **Certain.** We are on 4.0.547 with JPEG frames at quality 95 and no colour setting.
- A pull request in another project (5 Dec 2026) reports that 4.0.548 already writes limited-range BT.709-tagged files [P41]. **Weak.** Check with ffprobe after any Remotion update.

### 3.2 What YouTube does with tags

From the colour part of its upload page [P37]. **Certain** that it says this.

- Transfer not specified: treated as BT.709.
- Matrix and primaries both not specified: BT.709.
- Only one of the two missing: copied from the other.
- BT.601 and BT.709 pass through unchanged (both 601 kinds are merged into the NTSC kind). Others are converted to BT.709.
- Full range is converted to limited range.

Applied to our old finals: primaries copied from the matrix, the video served as BT.601, the range converted properly. **Our guess**, by applying their rules; not tested. A player that respects the tag would then show only the small shift in column 3 of table 3.5; a player that assumes BT.709 shows column 1.

### 3.3 The tested command and its four notes

```
ffmpeg -i final.mp4 -vf "scale=out_color_matrix=bt709:out_range=tv:flags=bicubic+accurate_rnd+full_chroma_int+full_chroma_inp,format=yuv420p,setparams=colorspace=bt709:color_primaries=bt709:color_trc=bt709:range=tv" -c:v libx264 -preset slow -crf 14 -profile:v high -bf 2 -g 15 -x264-params colorprim=bt709:transfer=bt709:colormatrix=bt709:range=tv -movflags +faststart -c:a copy final_upload.mp4
```

Result, tested end to end on 3 s of a real final with ffmpeg 9.1 on this PC: yuv420p, range tv, matrix, transfer and primaries all bt709; mean colour shift under 0.7 of 255 per channel. [ours] **Certain.** The same chain is in the code as `TO_709` and `X264_709` in `tools/phone/media.py`.

(a) On ffmpeg 9.1 the plain output options `-color_primaries` and `-color_trc` are NOT written when a filter chain runs; `setparams` and `-x264-params` are. [ours] **Certain.** (The raw notes' untested draft relied on the plain options. This replaces it.)
(b) swscale's default fast path shifts colours by 2 to 4 levels; the three accuracy flags remove that. [ours] **Certain.**
(c) `-c:a copy` because the final's sound is already AAC 48 kHz; encoding it again adds a generation and no quality. [ours] **Certain.**
(d) `-crf 14` and `-g 15` are our choice, not YouTube's rule (YouTube asks for a closed GOP of half the frame rate and suggests 8 Mbit/s for 1080p30). The colour part is the tested part. **Our guess** for the two values. What CRF 14 costs, measured on Furnace v4: the upload copy is 1.83 times the final (65.6 MB against 35.8 MB; video 10.7 against 5.7 Mbit/s). A coarser setting would make a smaller file and lose a little more in the second encode; nobody has measured whether YouTube's own encode then looks different.
(e) The older numbers (2026-11-30): frames render at JPEG quality 95 (`remotion.config.ts`); final encode at CRF 18. The 95 still stands. For the file you upload, the command above wins.

Check command:

```
ffprobe -v error -select_streams v:0 -show_entries stream=pix_fmt,color_range,color_space,color_transfer,color_primaries,width,height,r_frame_rate,bit_rate -of default=nw=1 final_upload.mp4
```

- **Tags alone change nothing in the picture data.** Adding BT.709 labels to 601 numbers without converting CREATES the error in column 1. **Certain.**
- `scale` labels only matrix and range, so `setparams` is needed for the other two; the old `colormatrix` filter is less exact than `zscale` or `scale` [P43]. **Strong.** Option names: [P42]. **Certain.**
- That guide labels computer graphics with the sRGB transfer. For YouTube use bt709, because YouTube's page asks for it [P37, P43]. **Strong.**
- The raw notes also suggest `-aq-mode 3` (more care for dark areas, [P62], **strong**) and `-flags +cgop`. Neither is in the tested command. Add them only with a new test.
- Better still, put these settings in the ONE mastering step we already have, so the picture is not encoded an extra time: **our guess.** Or render from Remotion with `--color-space=bt709` and PNG frames, and then make sure the colours are not converted twice: **strong.**

### 3.4 How big a wrong reading would be

If YouTube reads our PRESENT bytes wrongly [ours, by simulation]. **Certain** as arithmetic; whether YouTube misreads is not known.

| Wrong reading | Mean error, levels of 255 |
|---|---|
| read as limited range | 7.8 |
| read with the 709 matrix | 3.3 |
| both wrong | 8.8 |

### 3.5 The same, colour by colour

Calculation in the raw notes, 8-bit; colour difference dE76 in brackets. **Certain** as arithmetic; which case happens on a phone is not known.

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

- A matrix mistake moves reds by about 5 to 6 (visible side by side, easy to miss alone) and never moves greys. A range mistake is worse for us, because it hits the dark scenes.
- A small independent test found 17 to 19 levels of error on saturated red and green for an untagged file, against 3 when converted and tagged (Chromium, one still picture, 4 Dec 2026) [P44]. **Strong** for that case.

### 3.6 Gamma and the iPhone screen

- iPhones have wide-colour (P3) screens with True Tone (Apple pages in section 6). **Certain.** Colours inside normal video range are mapped, not stretched, IF the app manages colour: **strong** for Apple's own players. For the YouTube app no primary source was found.
- On Macs, Apple's colour system shows BT.709 video with a gamma of about 1.96, lighter than 2.2 or 2.4 [P45, P46] (a commenter on [P46] disagrees for some Macs). **Strong** for Mac. For iPhone: **debated**; nothing from Apple was found.
- If it did happen on iPhone, mid grey would go from about 96 to 108 (one developer's figures, 11 Dec 2026) [P47]. **Weak.** Dark scenes would look a little lighter, not darker.
- The iPhone 14 Pro Max screen itself measured gamma 2.22 [P48]. **Strong.**
- For a simulator: 2.2 as the normal case, 1.96 as a "lighter blacks" variant. **Our guess.**

---

## 4. What the stream damages, in order of risk for us

### 4.0 Our stand-in and what it keeps

- The stand-in used by our tools (`tools/phone/ytsim.py` PRESETS): VP9 1080x1920 at 1700 kbit/s, 720x1280 at 1100, 608x1080 at 440. The rates come from the tables in section 2; the encoder is libvpx-vp9, not YouTube's. [ours] **Our guess** as a model. Note: both measured Shorts had MORE than 1100 at 720 (1364 and 1480), so our 720 case is on the harsh side.
- In three finished videos (Nicholas v5, Furnace v4, Goliath hook 7) the stand-in keeps, of the fine detail in the WORDS (edges finer than about 5 px), 87 to 91 % in the 720 stream and 80 to 83 % in the 608 stream; of the fine detail in the FACES, 90 to 95 % and 71 to 85 % (middle values of each video). [ours, final proof run 2026-12-24] **Certain** as a measurement of the stand-in; **our guess** as a picture of YouTube.
- A reading under 60 % means something only on a calm frame and at the thing's own scale. Right after a cut or a caption swap the small stream is soft for a few frames whatever is drawn (a 68 px caption read 59 % on its first frame). And a big face in a dimmed scene read 54 % of its FINEST detail while it was perfectly readable: a head 700 px wide is carried by detail about a twentieth of its width, not by the sharpness of its edges. `qa_phone.py` warns only when all three hold. [ours] **Certain** as observations; the 60 % line is our judgement.
- No measured DRAWN Short was found, so all drawn-cartoon rates are estimates:

| Rung | Size | Codec | Drawn cartoon Short, kbit/s | Busy live-action Short, kbit/s | Confidence |
|---|---|---|---|---|---|
| 1080 | 1080x1920 | VP9 | 1700 (range 700 to 1900) | 3600 | weak |
| 1080 | 1080x1920 | AV1 | 1200 (400 to 1300) | 2800 | weak |
| 1080 | 1080x1920 | H.264 | 1900 (700 to 2200) | 5200 | weak |
| 720 | 720x1280 | VP9 | 1100 (400 to 1500) | 1900 | weak |
| 720 | 720x1280 | AV1 | 800 (250 to 950) | 1400 | weak |
| 720 | 720x1280 | H.264 | 950 (200 to 1800) | 2400 | weak |
| 608 | 608x1080 | VP9 low / high | 440 / 820 | up to 1000 / 1500 (weak) | strong |
| 608 | 608x1080 | AV1 | 390 to 590 | no data | weak |
| 480 | 480x854 | H.264 | 500 (110 to 520) | 435 to 580 | weak |
| 480 | 480x854 | AV1 | 440 (140 to 440) | 460 | weak |
| 360 | 360x640 | VP9 | 170 (120 to 170) | 320 | strong |
| 360 | 360x640 | H.264 | 300 (70 to 350) | 265 to 400 | weak |

Google's published VP9 settings for normal video, 30 fps, two passes, `-quality good` [P64]. **Certain** as Google's guide; that YouTube uses the same numbers is **our guess**, though 1800 is close to Short A's 1726.

| Height in the guide | Target | Min | Max | CRF | Speed, 2nd pass |
|---|---|---|---|---|---|
| 1080 | 1800 | 900 | 2610 | 31 | 2 |
| 720 | 1024 | 512 | 1485 | 32 | 2 |
| 480 (medium) | 750 | 375 | 1088 | 33 | 1 |
| 480 (low) | 512 | 256 | 742 | 34 | 1 |
| 360 | 276 | 138 | 400 | 36 | 1 |
| 240 | 150 | 75 | 218 | 37 | 1 |

- Keyframe spacing: 150 frames (5 s) is the example chunk of YouTube's engineers, who call chunks closed GOPs [P7]; 240 frames (8 s) is in Google's VP9 guide [P64]. **Weak** as YouTube's real setting, both. We use 150. No measured spacing for a Short was found.
- YouTube's encoding chips are not libvpx, so match the BITRATE, not the CRF. **Strong.** Simulate the upload first (our real H.264 file), then the second encode; the damage adds up. **Strong.**
- Resize: Lanczos down, bicubic or bilinear up. **Our guess.** Output 8-bit 4:2:0, limited range, BT.709. **Certain** for 8-bit SDR.
- Screen variants: gamma 2.2 and 1.96; Night Shift = blue x 0.4 and green x 0.6 ([P55] gives -60 % and -40 %; **weak**); office glare = add 7 nits to a 500-nit screen.

### 4.1 Grain

- Grain is random, so the encoder cannot predict it. Removing it and re-creating it at playback saved up to 50 % of the bits on heavily grained film (2018, one author from Google) [P58]. **Strong.**
- Netflix's average saving was 36 % at 1080p and up, but only about 10 % below that, because shrinking the picture already removes most grain [P59] [summary]. **Weak** by how we saw it.
- No sign that YouTube re-creates grain on ordinary uploads. Not known.
- **What our own files hold** (`python tools/phone_view.py <video> --grain`; fifteen moments a video, the parts of the picture that are still): Nicholas v5 0.20 to 0.45 levels of 255 (middle 0.33), Furnace v4 0.04 to 0.49 (0.37), Goliath hook 7 0.39 to 1.80 (0.47). So about 0.3 to 0.5 levels, 0.1 to 0.2 % of the range. [ours, 2026-12-24] **Certain** as a measurement.
- **The experiment** (2026-12-24, no render: the wrapper's grain worked out from its code, laid over two seconds of real frames of three still scenes, saved as JPEG 95, encoded twice with x264 CRF 18 as our render and master do, then squeezed through the three stand-in streams):

| | no added grain | 1.5 % | 3.5 % (our default) |
|---|---|---|---|
| moving grain put in, levels of 255 | 0.33 to 0.39 (what the final already held) | 0.64 to 0.73 | 1.12 to 1.39 |
| left after our two encodes | 0.31 to 0.37 | 0.43 to 0.50 | 0.69 to 0.91 |
| left in the 1080 stream | 0.18 to 0.29 | 0.20 to 0.31 | 0.24 to 0.30 |
| left in the 720 stream | 0.18 to 0.28 | 0.22 to 0.33 | 0.19 to 0.34 |
| left in the 608 stream | 0.20 to 0.36 | 0.24 to 0.37 | 0.21 to 0.36 |
| our own file, Mbit/s (three scenes) | 3.8 / 4.1 / 6.9 | 5.1 / 5.0 / 7.6 | 8.0 / 7.7 / 11.4 |
| fine detail kept in the 608 stream | 0.79 / 0.80 / 0.78 | 0.79 / 0.80 / 0.78 | 0.80 / 0.81 / 0.78 |

- **What it shows.** (1) Every stream shows the same faint flicker with our grain and without it: the stream throws the grain away and adds a little flicker of its own. (2) In OUR file 3.5 % grain costs 1.7 to 2.1 times the size, 1.5 % costs 10 to 36 %. (3) The rest of the picture is not hurt: detail kept and likeness are the same to the second decimal. So the earlier line of this file, that grain "takes bits from lines and faces", is NOT what we measured at these rates. [ours] **Strong** for the stand-in; **our guess** for YouTube's own encoder.
- Our finished files hold no more grain than the 1.5 % column, so the real grain is no stronger than the one modelled here.
- Not measured: bands in dark gradients. Since the grain does not survive the stream, it cannot hide bands there.
- **Rule:** grain is not a fault and not a help on a phone: it is not there. For new Shorts grain 0 is the candidate (less to render, files half the size). Before the default changes, render ONE shot with `grain={0}` and with the default and compare them with `--grain` and `--youtube`: that confirms the strength of the real grain. A finished video is never touched for it.

### 4.2 Dark gradients and vignette banding

- H.264, VP9 and HEVC all make bands in smooth areas at low and middle bitrates, and a second encode sharpens the band edges (2020, Google co-authors) [P60]. **Strong.**
- VP9's built-in filters do not remove it [P61] [summary]. **Weak** by how we saw it.
- #1E140C is code 34.5 in limited range and #2B1D12 is 42.8, so the two darkest palette colours are only about 8 steps apart. **Certain** as arithmetic. An 18 % vignette over 960 px has few steps (**certain** as arithmetic):

| Brightness under the vignette (0 to 255) | Steps | Average band width |
|---|---|---|
| 20 | 3 | 311 px |
| 40 | 6 | 155 px |
| 80 | 12 | 78 px |
| 160 | 25 | 39 px |

- **Rule:** no wide vignette over a dark, plain wall. Put texture or a light pool there. Against banding, keep dark story areas above about code 45, which is about 34 on the 0 to 255 scale. **Our guess** for the limit. (EYE.md section 4 gives higher values for being SEEN in a lit room or beside a window. That is a different question; the brightest parts of a scene must meet those.)
- `aq-mode=3` gives more bits to dark areas [P62]. **Strong.** In one test, turning adaptive quantisation off cost about 2.7 dB in flat areas at equal size (12 Dec 2026) [P63]. **Strong** for that clip.

### 4.3 Thin lines and small text

A dark line (24) on a light ground (200), shrunk and enlarged back to 1080, NO compression. Percent of contrast left, worst to best position. **Certain** as arithmetic; YouTube's own resize filter is not known.

| Line in the 1080 picture | 720 rung | 608 rung | 480 rung | 360 rung |
|---|---|---|---|---|
| 1 px | 40 to 61 | 37 to 56 | 29 to 44 | 23 to 34 |
| 2 px | 78 to 96 | 69 to 89 | 57 to 77 | 45 to 61 |
| 3 px | 96 to 100+ | 93 to 100+ | 78 to 100+ | 64 to 88 |
| 4 px | 100+ | 100+ | 98 to 100+ | 82 to 100+ |
| 6 px and up | 100+ | 100+ | 100+ | 100+ |

- "100+" = the resize overshoots by up to 14 %, which shows as a faint light edge beside the ink.
- The gap between worst and best position is why a 1 to 2 px line SHIMMERS under a slow camera drift. **Strong.**
- **Rule:** 4 px or more for anything that must be seen, 3 px at the least, nothing at 1 to 2 px. Our 4 to 8 px outlines are safe down to 480. Compression adds ringing and "mosquito" noise around them; no measurement of how much was found.

### 4.4 Saturated reds (4:2:0)

Colour is stored at half size each way, so thin red things lose their colour. A #9E2B22 stripe (158,43,34) on dark brown, before any compression. **Certain** as arithmetic.

| Width | What is left |
|---|---|
| 1 px | 106,57,49 |
| 2 px | 117 to 137, 54 to 49, 46 to 40 |
| 4 px | 137 to 148, 49 to 46, 40 to 37 |
| 8 px | 148 to 153, 46 to 44, 37 to 35 |

- At the 720 rung a 4 px line is only 2.7 px, so read one row higher.
- In a measured case, red text scored 27 dB in 4:2:0 and 38 dB in 4:4:4, and enlarging twice before encoding gave 42 dB [P44]. **Strong** for that picture.
- **Rule:** no thin red text or red lines on dark. Red needs an area of 8 px or more, or a light edge.

### 4.5 Fast motion, particles, fine texture

- Clips with high motion fell below VMAF 50 in the 2021 study [P24]. **Strong.**
- **Rule:** a few large particles, not many tiny ones; no fine dense texture on a surface while the camera moves. **Our guess.**
- A slow camera drift is cheap to encode on smooth areas and dear on noisy ones, because grain does not move with the picture. **Our guess.**

### 4.6 The first second, and the first frames after a cut

- Shorts get MORE bits in early segments [P13]. **Strong.** So frame 0 is not at special risk.
- A hard cut needs a whole new picture, so the first frames after a cut are the softest. **Strong** as general codec behaviour; no YouTube measurement was found.
- **Rule:** hold a key word or a key face for at least 6 frames after a cut. **Our guess.**

---

## 5. Upload settings: YouTube's advice and ours

YouTube's column: [P37], no date shown. **Certain** that this is the advice. That page has no Shorts-specific encoding advice. **Certain.**

| Item | YouTube's advice | What we do |
|---|---|---|
| Container | MP4, no edit lists, index at the front (fast start) | MP4, `+faststart` |
| Video codec | H.264, High profile, progressive, CABAC, 2 consecutive B-frames | H.264 High, `-bf 2`, preset slow |
| GOP | closed, half the frame rate (15 at 30 fps) | `-g 15` (our choice to follow it) |
| Bitrate | variable, no limit required; 8 Mbit/s suggested for 1080p at 24 to 30 fps | `-crf 14`, no target |
| Colour sampling | 4:2:0 | yuv420p |
| Colour | BT.709 for SDR | converted AND labelled BT.709, limited range |
| Frame rate | the one it was made in: 24, 25, 30, 48, 50, 60 | 30 |
| Sound | AAC-LC (also Opus, Eclipsa), 48 kHz, stereo 384 kbit/s | the final's own AAC 48 kHz, copied |
| Size | see section 7 | 1080x1920 |

| SDR upload bitrate, Mbit/s | 24 to 30 fps | 48 to 60 fps |
|---|---|---|
| 2160p | 35 to 45 | 53 to 68 |
| 1440p | 16 | 24 |
| 1080p | 8 | 12 |
| 720p | 5 | 7.5 |

- Our finals at 4.8 to 10.5 Mbit/s fall partly below the 8 advised. CRF chooses by need, so an easy video at the low end is not automatically poor. But grain and dark gradients are what CRF 18 (our finals' setting) thins first, and the upload is then encoded again. A lower CRF is cheap insurance: **our guess.**
- Upload from a computer, in Studio: **weak** as a need, harmless as a habit.

---

## 6. The phone's own screen

| iPhone | Panel | Normal max, nits | HDR peak | Outdoor peak | Source | Confidence |
|---|---|---|---|---|---|---|
| 11 | LCD, 1400:1 | 625 | not given | not given | [P25] | certain |
| SE (3rd) | LCD, 1400:1 | 625 | not given | not given | [P26] | certain |
| 12 / 12 Pro | OLED | 625 / 800 | not given | not given | [P49] | strong |
| 13 | OLED, 2,000,000:1 | 800 | 1200 | not given | [P27] | certain |
| 14 Pro Max | OLED | 827 to 840 measured by hand setting | not given | 2307 measured on a tiny area | [P48] | strong |
| 15 | OLED | 1000 | 1600 | 2000 | [P28] | certain |
| 16 | OLED | 1000 | 1600 | 2000 | [P29] | certain |
| 16e | OLED | 800 | 1200 | not given | [P50] [summary] | weak |
| 17 | OLED, up to 120 Hz | 1000 (min 1) | 1600 | 3000 | [P51] | certain |
| 18 Pro | OLED, up to 120 Hz | 1000 (min 1) | 1600 | 3000 | [P23] | certain |

| Setting | Effect | Default | Source | Confidence |
|---|---|---|---|---|
| Auto-brightness | lowers the screen in the dark, raises it in light | on | [P52] | certain |
| True Tone | shifts colour and strength to match the room | on | [P52] | certain |
| Night Shift | warmer colours by schedule | page does not say | [P52] | certain |
| Overheating | the screen may dim until it cools | automatic | [P52] | certain |
| Low Power Mode | lower brightness, 60 Hz limit | off until the user or a low battery starts it | [P53] | certain |
| Reduce White Point | dims bright colours | only a forum thread found | none | weak |
| Dark mode | changes menus, not the video | not looked up | none | our guess |

- Night Shift at maximum cut blue light by 80 % on an iPhone X [P54]. **Strong.** It goes down to about 2,700 K on the 14 Pro Max [P48]. **Strong.**
- How many people use Night Shift is **debated**: about 25 % of iPhone visitors at the nightly peak on one site [P55]; 49 % at night in a tech-site poll (Android Authority, no link kept); about 10 % regularly in a 2024 study [P56] [summary]. The first two are self-selected groups. Use "10 to 25 %".
- Reflection: about 4.5 to 4.8 % on the phones DisplayMate measured, X to 14 Pro Max [P48, P54]. **Strong.** iPhone 17: a company that sells an anti-reflective protector gives about 2 % bare and 4.6 % again with an ordinary protector on it [P57, P75] [summary]. **Weak.** (PhoneArena, quoted second-hand, gave 4.6 % for the 17 Pro Max.) Plan with the higher value.

**What that does to a dark, warm video.** Reflected light = lux x reflectance / 3.14 (the formula of [P76]). **Certain** as arithmetic; the lux and screen values are typical examples we chose.

| Place | Reflected light at 4.6 % | Dark brown #1E140C | Robe #7A1F1F | White |
|---|---|---|---|---|
| Office, 500 lux, screen at 500 nits | 7 nits | 4 nits | 26 nits | 500 nits |
| Outdoor shade, 10,000 lux, screen at 1000 nits | 146 nits | 8 nits | 52 nits | 1000 nits |

- In an office the reflection is already brighter than our darkest brown, so everything near it merges. In outdoor shade even the robe red disappears; only captions and faces survive.
- At night with Night Shift the blues go first: blue against brown is lost while light against dark stays. **Our guess.**
- **Rule:** carry the story with light against dark, never with blue against brown.
- Size on the screen: 1206 pixels at 460 per inch is 66.6 mm wide. A 1080 Short filling the WIDTH is enlarged 1.12 times, a 720 one 1.68 times, a 608 one 1.98 times. **Certain** as arithmetic. CAUTION: our size tables in EYE.md assume the video fills the HEIGHT of the player area instead, which enlarges a little more and crops the sides on tall phones. Use the EYE.md figures for sizes.

---

## 7. Higher-resolution uploads (the 4K question)

**Is it allowed?**

- YouTube's Shorts help page: "You can upload Short videos with a maximum resolution of 1080p." [P15] **Certain** that the page says it.
- A phone app log of 10 Dec 2026 for a 37 s Short lists 2160x3840 (315, 401), 1440x2560 (308, 400), 1080x1920 (299, 303, 399) and everything below [P16]. A second report shows a Short with 4K VP9 (24 Oct 2026) [P17]. **Strong** that such Shorts exist.
- The two disagree. Trust the logs for what the system does. The help sentence may describe the phone app's upload path: **our guess.**
- Shorts status: square or vertical, up to 3 minutes, uploaded on or after 15 Oct 2024; no resolution rule on that page [P18]. **Certain.** So a 2160x3840 file should still be a Short: **strong.**

**Does a 1440 or 2160 upload look better AT 1080?**

| Evidence | Result | Confidence |
|---|---|---|
| Landscape test, 31 Oct 2026 [P19] | 1080p upload had VP9 only at 360p; the 1440p version had VP9 on every rung | strong (for that one video) |
| Same page, a 2019 case [P19] | a 1440p upload stayed H.264, so it is not a guarantee | weak |
| Test of 6 Jan 2026 [P20] | VMAF 97.3 for a 1080p upload, 99.95 for 1440p, 99.92 for 4K, each measured at its own top size | strong (for that clip; does not answer "at 1080") |
| Test of 2020 [P21] | 1080 H.264 about 68, 2160 VP9 about 92 | weak (old; compares different rungs) |
| Paper, Nov 2025, live only [P22] | input of 1440p or more gets VP9 regardless of popularity | strong (for live, not for Shorts) |
| Short A [P1] | a plain 1080x1920 upload ALREADY had VP9 and AV1 at 1080 and 720 | strong (for that video) |

- **Debated:** the old reason to upload larger was to be given VP9. Short A had it anyway. Only our own test can settle it.
- **Folklore:** "Always upload Shorts in 4K".
- An iPhone 17 or 18 Pro screen is 1206 pixels wide [P23], so 1440 could show slightly more than 1080. A 2022 study found no quality-score gain above 720p on phone screens [P24]. The gain on a phone is small: **strong.** Which rung the app picks: not known.
- An upscaled 1080 render is not a 4K picture. Any gain would come from extra bits, not detail. **Our guess.**
- The one solid argument for a 2160 upload is thin red text (section 4.4), and only for viewers served the larger rung. **Strong** for that picture.
- Decision for now: 1080x1920.

---

## 8. Not known, and how it could be settled

**Not known at all**

- which rung and codec the iPhone Shorts feed picks
- the default quality on Wi-Fi and on mobile data
- the share of plays at 720 or below
- YouTube's real keyframe spacing and resize filter
- whether Shorts are loudness-normalised
- whether enhancement is on by default for Shorts
- how the YouTube iPhone app handles BT.601 labels, and which gamma it shows
- whether grain is re-created on normal uploads
- whether a new Short from a small channel gets AV1 on day one
- the bitrates of any DRAWN Short

**Where sources disagree**

| Question | Side 1 | Side 2 | Trust |
|---|---|---|---|
| Maximum size of a Short | help page: 1080p | app logs of Oct and Dec 2026: 2160x3840 | the logs |
| Does a larger upload help at 1080? | Oct 2026 landscape test: yes, it brings VP9 | Short A: VP9 and AV1 without it | neither; test |
| AV1 for small channels | community gist: popular videos only | YouTube: over 90 % of watch time | YouTube for the whole; unknown for us |
| 360p bitrate of Shorts | 170 to 350 (format tables) | 850 average (IFIP study) | the tables, for the separate video streams |
| Gamma on iPhone | 1.96 (Mac reports) | 2.2 (screen measured) | 2.2, unproven |
| Night Shift use | 10 % (study) | 25 to 49 % (self-selected) | 10 to 25 % |
| iPhone 17 reflection | 2.0 % (bare) | 4.6 % (with an ordinary protector, or the 17 Pro Max second-hand) | plan with the higher |

**Test uploads that would settle the main ones** (all Private or Unlisted; the owner uploads, then reads "Stats for nerds" where the player offers it)

1. **Size.** The same 15 s clip (dark scene, red robe, captions, drift) at 1080x1920, 1440x2560 and 2160x3840. Wait 24 hours. Compare codec and resolution, and photograph the same frame on the iPhone at the same brightness.
2. **Colour.** A still chart with the nine colours of table 3.5, twice: once as our old file, once through the command above. If the reds differ on the iPhone, the labels matter there.
3. **Grain.** One shot rendered with grain 0 and with the default, both through `python tools/phone_view.py <clip> --grain`; then, if wanted, both uploaded as private Shorts and looked at on the phone (our stand-in says no difference will be seen).
4. **Lines.** A card of 1, 2, 3, 4 and 6 px lines, black on cream and red on brown, under our normal slow drift.
5. **Speed.** Note the best quality offered at 5, 15, 30, 60 and 180 minutes after upload.
6. **Enhancement.** The same clip with the Studio option on, then off.

**Pages that could not be read, or only in part:** the ACM copy of [P24] (403; the free NSF copy was used); the full text of [P61]; https://trac.ffmpeg.org/wiki/Encode/AV1 (robot check, not used); YouTube's own post on Super Resolution and its staff member's original statement on enhancement (press reports used); Netflix's own grain article; any Apple page on gamma for video in iPhone apps; Apple pages for the iPhone 12, 14, 15 Pro and 17 Pro (not opened).

---

## 9. Sources

All read 2026-12-24. The date in brackets is the page's own or the event's date, where the notes give one. "[summary]" = search result text only.

| Key | Link | Date and note |
|---|---|---|
| P1 | https://forums.linuxmint.com/viewtopic.php?t=452117 | 29 Aug 2025 |
| P2 | https://gist.github.com/MartinEesmaa/2f4b261cb90a47e9c41ba115a011a4aa | comment 3 Feb 2026; gist updated 24 Nov 2026 |
| P3 | https://github.com/yt-dlp/yt-dlp/issues/8377 | Oct 2023 |
| P4 | https://github.com/yt-dlp/yt-dlp/issues/14636 | Oct 2025 |
| P5 | https://streaminglearningcenter.com/codecs/which-codec-does-youtube-use-part-iii.html | 2021 |
| P6 | https://github.com/yt-dlp/yt-dlp/issues/12739 | Mar 2025 |
| P7 | https://gwern.net/doc/cs/hardware/2021-ranganathan.pdf | ASPLOS 2021 |
| P8 | https://streaminglearningcenter.com/codecs/which-codecs-does-youtube-use.html | note of 15 Mar 2022 |
| P9 | https://aomedia.org/press%20releases/AOMedia-Rapid-AV2-Adoption-Across-the-Video-Ecosystem/ | figure as of 19 Mar 2026 |
| P10 | https://www.tvtechnology.com/platform/streaming/youtube-to-commence-av2-streaming-in-2027 | 27 Oct 2026 |
| P11 | https://engineering.fb.com/wp-content/uploads/2025/09/Meta-AV1-White-Paper-FINAL.pdf | Sept 2025 |
| P12 | https://arxiv.org/abs/2008.12408 | 2020 |
| P13 | https://dl.ifip.org/db/conf/networking/networking2026/1571253758.pdf | IFIP Networking 2026 |
| P14 | https://support.google.com/youtube/answer/71674 | no date |
| P15 | https://support.google.com/youtube/answer/10059070?hl=en | no date |
| P16 | https://github.com/MorpheApp/morphe-patches/issues/6184 | 10 Dec 2026 |
| P17 | https://github.com/trick77/peeq/pull/539 | 24 Oct 2026 |
| P18 | https://support.google.com/youtube/answer/15424877 | no date |
| P19 | https://www.365i.co.uk/news/2026/10/31/youtube-video-playing-in-240p-upload-fix/ | 31 Oct 2026 |
| P20 | https://www.zebgardner.com/photo-and-video-editing/2026-update-best-upload-settings-for-youtube | 6 Jan 2026 |
| P21 | https://andsobegins.com/article/2020/09/22/VMAF-comparisons-for-2160-upscaled-Content-on-YouTube.html | 22 Sept 2020 |
| P22 | arXiv 2511.18686 (the notes give the number, not a link) | Nov 2025 |
| P23 | https://www.apple.com/iphone-18-pro/specs/ | no date |
| P24 | https://par.nsf.gov/servlets/purl/10382657 | "Swipe Along", MMSys, June 2022; measured 2021 |
| P25 | https://support.apple.com/en-us/111865 | iPhone 11 |
| P26 | https://support.apple.com/en-us/111866 | iPhone SE (3rd) |
| P27 | https://support.apple.com/en-us/111872 | iPhone 13 |
| P28 | https://support.apple.com/en-us/111831 | iPhone 15 |
| P29 | https://support.apple.com/en-us/121029 | iPhone 16 |
| P30 | https://www.apple.com/mt/iphone-16e/specs | [summary] |
| P31 | https://bitmovin.com/blog/apple-av1-support/ | no date noted |
| P32 | https://developer.apple.com/forums/thread/664770 | [summary] |
| P33 | https://github.com/PoomSmart/YTUHD | [summary] |
| P34 | https://support.google.com/youtube/answer/91449?co=GENIE.Platform%3DiOS&hl=en | no date |
| P35 | https://www.socialmediatoday.com/news/youtube-adds-video-quality-settings-for-shorts-new-minecraft-effect/716924/ | 22 May 2024 |
| P36 | https://blog.youtube/news-and-events/youtube-shorts-experience-updates-features/ | 25 June 2026 |
| P37 | https://support.google.com/youtube/answer/1722171?hl=en | no date shown |
| P38 | https://productionadvice.co.uk/stats-for-nerds/ | no date noted |
| P39 | https://www.remotion.dev/docs/options/color-space | no date |
| P40 | https://www.remotion.dev/docs/quality | no date |
| P41 | https://github.com/Ducksss/LifeHack-2026/pull/5 | 5 Dec 2026 |
| P42 | https://ffmpeg.org/ffmpeg-filters.html | no date |
| P43 | https://academysoftwarefoundation.github.io/EncodingGuidelines/ColorPreservation.html | no date |
| P44 | https://dev.to/masonwritescode/fix-blurry-red-text-and-shifted-colors-in-ffmpeg-screen-recordings-2nlb | 4 Dec 2026 |
| P45 | https://www.cined.com/quicktime-gamma-shift-bug-what-is-it-and-how-to-combat-it/ | no date noted |
| P46 | https://community.adobe.com/t5/premiere-pro-discussions/faq-viewing-gamma-choices-explained/m-p/15110693 | no date noted |
| P47 | https://github.com/choiruladamm/macsnap/pull/125 | 11 Dec 2026 |
| P48 | https://displaymate.com/iPhone_14Pro_ShootOut_1P.htm | 2022 |
| P49 | https://www.dxomark.com/Apple-iPhone-12-display-review | no date noted |
| P50 | https://support.apple.com/122208 | [summary] |
| P51 | https://www.apple.com/ug/iphone-17/specs/ | no date |
| P52 | https://support.apple.com/en-us/109351 | no date |
| P53 | https://support.apple.com/101604 | no date |
| P54 | https://www.displaymate.com/iPhoneX_ShootOut_1a.htm | iPhone X |
| P55 | https://www.neuroai.science/p/blue-light-filters-dont-work | no date noted |
| P56 | https://www.tandfonline.com/doi/abs/10.1080/15368378.2024.2327432 | 2024 [summary] |
| P57 | https://astropad.com/blog/iphone-17-fresh-coat-reflection-data/ | a company that sells a protector; one of our two readers saw only a [summary] |
| P58 | https://norkin.org/pdf/DCC_2018_AV1_film_grain.pdf | 2018 |
| P59 | https://www.ibc.org/content-management/news/netflix-rolls-out-av1-film-grain-synthesis-for-classic-movies/22018 | [summary] |
| P60 | https://arxiv.org/pdf/2002.11891 | 2020 |
| P61 | https://arxiv.org/pdf/2009.10804 | no date noted, [summary] |
| P62 | https://silentaperture.gitlab.io/mdbook-guide/encoding/x264.html | no date |
| P63 | https://dev.to/aivideogt/x264-aq-mode-measured-turning-aq-off-won-vmaf-by-12-points-and-lost-27-db-in-the-flat-areas-23fp | 12 Dec 2026 |
| P64 | https://developers.google.com/media/vp9/settings/vod | no date |
| P65 | https://vadayverse.com/blog/youtube-60fps-shorts/ | updated 11 Dec 2026 |
| P66 | https://www.tubefilter.com/2025/08/25/youtube-machine-learning-generative-ai-upscaling-shorts/ | 25 Aug 2025 |
| P67 | https://support.google.com/youtube/answer/16619284 | no date |
| P68 | https://9to5google.com/2025/10/29/youtube-adds-ai-upscaled-super-resolution-for-low-quality-videos/ | 29 Oct 2025 |
| P69 | https://support.google.com/youtube/answer/14106294 | no date |
| P70 | https://gadgetstouse.com/blog/2023/09/20/upload-extra-bright-hdr-youtube-shorts/ | 20 Sept 2023 [summary] |
| P71 | https://support.google.com/youtube/answer/7126552 | [summary] |
| P72 | https://support.google.com/youtube/answer/72431 | [summary] |
| P73 | https://ppc.land/youtube-lets-creators-add-shorts-thumbnails-from-their-phones/ | Nov 2026 [summary] |
| P74 | https://techcrunch.com/2026/05/14/youtube-viewers-watch-2-billion-hours-of-shorts-on-tvs-each-month/ | 14 May 2026 |
| P75 | https://www.macrumors.com/2025/12/04/iphone-17-screen-protector-anti-reflective-issue/ | 4 Dec 2025 [summary] |
| P76 | https://api.creol.ucf.edu/Publications/12305.pdf | Chen, Tan, Wu, Optics Express 2017 |
