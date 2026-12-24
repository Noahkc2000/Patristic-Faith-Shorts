<!-- 02 RAW C: the research agent's report on outside thumbnail tools, saved unchanged on 2026-12-24.
     The summary that the owner and the coordinator read is 02_THUMBNAIL_RESEARCH.md, part C. -->

# OUTSIDE THUMBNAIL TOOLS: HONEST REVIEW (all pages read 2026-12-24)

**What I did.** Public pages only. No sign-up, log-in, trial, extension, upload or install. Nothing in the project was changed (three small look-up scripts sit in `C:\Users\user\AppData\Local\Temp\claude\s\663972087496\scratchpad\pypi\`). Search terms were generic. Prices are US dollars unless marked, read 2026-12-24 unless a block gives another date. **All speeds in C4 are guesses: nothing was installed, so nothing was timed.**

**SHORT ANSWER**
- I found NO tool that watches a Short AND proposes or scores a thumbnail for the Shorts shelf tiles. (strong)
- YouTube's own thumbnail test and its new Dynamic Thumbnails both exclude Shorts. (certain)
- Every outside product that "watches your video" then makes a NEW AI PICTURE, mostly 16:9. That breaks the house rule (no generator redraws the characters or a holy figure). None is worth an account today. (strong)
- Worth using: YouTube Studio's own free 9:16 thumbnail upload plus its three suggested frames; one free browser previewer as a cross-check of our mocks; locally one text reader (`rapidocr`).
- In the Shorts swipe feed no thumbnail is shown, the video just plays. Custom thumbnails show in search, hashtag and audio pages, the channel, Home and Subscriptions (https://www.searchenginejournal.com/youtube-rolls-out-new-shorts-thumbnail-editing-features/526162/, 2024-09-04). So frame 0 stays the bigger lever.

---

## C1. YOUTUBE'S OWN

**C1.1 Custom thumbnail for a Short (upload your own 9:16 picture)**
1. Upload a picture you made. It watches and scores nothing.
2. Free.
3. Your own verified YouTube account, no third party. Studio on a computer (Content → Shorts → edit → Thumbnail → Upload file → Save); since late Nov 2026 also the Studio phone app (pencil icon on the Short). WHO: July 2026 = Partner Program creators first. Tubefilter (2026-11-25) quotes YouTube's CEO on 2026-11-23: "now every creator can use them on desktop and mobile!". Uppbeat (2026-12-01) says mobile eligibility was not confirmed. So: look for the button on one of his Shorts.
4. YES. Help page: recommended 2160 x 3840 for Shorts, 9:16, at least 640 px high, JPG or PNG, up to 50 MB, a daily upload limit (number not given). Creator Insider 2026-11-27 (as reported): keep faces and words inside the middle 2:3 of the picture, because grids and rows trim it. Our reading: on 1080 x 1920 that is the middle 1620 px of height, so about 150 px (7.8 %) can be lost at the top and at the bottom.
5. Adds: this is the door our redrawn picture goes through. It gives the official size (draw the still at double size) and a primary-source crop rule for the crop-survival check (the tile rows in `tools/thumb/surfaces.py` are marked "weak").
6. **USE.**
7. strong (the size rule is certain; "every creator" is a press report of a primary post).
URLs: https://support.google.com/youtube/answer/72431?hl=en · https://blog.youtube/news-and-events/making-thumbnails-easier-on-youtube/ · https://blog.youtube/news-and-events/youtube-studio-custom-thumbnail-updates/ · https://www.tubefilter.com/?p=195654 · https://uppbeat.io/blog/creator-news/you-can-now-add-custom-youtube-shorts-thumbnails-from-your-phone · https://ppc.land/youtube-lets-creators-add-shorts-thumbnails-from-their-phones/ (cites the video https://www.youtube.com/watch?v=D-FBTLrVsTM, which I did not watch)

**C1.2 The suggested frames ("three auto-generated choices")**
1. YouTube reads the uploaded video and offers frames. For Shorts: "three suggested thumbnail frames" in Studio on a computer (YouTube blog 2026-07-24). How it picks is not stated. No score.
2. Free. 3. Nothing extra; the video is already on YouTube. 4. YES (computer).
5. Adds: a free second opinion from the platform: do its three frames land on the moments our tool picked? They are raw frames with our captions baked in, so never the final picture.
6. **USE as a cross-check.** 7. strong (blog; not seen in his Studio).
URLs: the two YouTube blog posts above.

**C1.3 Frame picker in the YouTube phone app**
1. Pick any frame of the Short, before or after upload. Help page: "You can add text and apply filters to your thumbnail." · "you can only edit your thumbnail from the YouTube app and not from Studio." · "Once done with an edit, you cannot go back to previous edits". SEJ (2024-09-04) also lists emojis. By hand; nothing is proposed or scored.
2. Free. 3. The YouTube app. 4. Shorts only.
5. Adds nothing to the analysis. It is the fallback if the upload button is missing: our tool names the exact second, he scrubs to it.
6. **MAYBE (fallback only).** 7. certain.
URLs: https://support.google.com/youtube/answer/10343433?hl=en · SEJ link above.

**C1.4 A/B test titles & thumbnails ("Test & Compare")**
1. Up to 3 thumbnails and/or titles on one video, shown to real viewers; the winner is chosen by WATCH TIME, not clicks; up to two weeks.
2. Free. 3. "Advanced features" on the account; computer only.
4. **NO.** Help page: "A/B testing is not available for Shorts" and "You are not able to A/B test Shorts, Scheduled Lives, and Premiere videos at this time." Uppbeat (2026-12-01): still long videos only.
5. Adds the one thing no local tool has: real viewers. Not for Shorts. Useful when the long 16:9 videos start. Note: if one tested picture is under 720p, all are shown at 480p.
6. **SKIP for Shorts (not offered); USE later for long videos.** 7. certain.
URLs: https://support.google.com/youtube/answer/16391400?hl=en · https://support.google.com/youtube/answer/13861714?hl=en · https://www.searchenginejournal.com/youtube-rolls-out-thumbnail-a-b-testing-to-all-channels/519281/ · https://www.tubefilter.com/2026/07/24/youtube-shorts-custom-thumbnails-neal-mohan-feature-update/

**C1.5 Dynamic Thumbnails** (roll-out began 2026-12-09)
1. Up to three thumbnails (each may carry its own title) stay live; YouTube picks one per viewer for watch time; only on Home and Watch Next.
2. Free. 3. Advanced features; set up on a computer.
4. **NO:** "Shorts, ongoing live streams, Made for Kids videos, and age-restricted videos are not eligible."
5. Nothing for Shorts. 6. **SKIP for Shorts; later for long videos.** 7. certain.
URLs: https://support.google.com/youtube/answer/18997321?hl=en · https://blog.youtube/news-and-events/made-on-youtube-new-tools-power-creation-journey/ · https://ppc.land/one-video-three-faces-youtube-picks-each-viewers-thumbnail-for-watch-time/ · https://9to5google.com/2026/12/10/youtube-dynamic-thumbnails-rolling-out/

**C1.6 Ask Studio (AI thumbnails inside Studio)**
1. A chat helper. Add a video to the chat to "generate new thumbnail options"; up to 10 reference pictures. Reported to read the transcript and the channel's older content. It GENERATES a new AI picture. From 2026-12-12 it can also redraw thumbnails for old videos (computer, eligible channels). The YouTube blog describes it for long videos; Uppbeat says it can "suggest thumbnail concepts" beside the Shorts upload.
2. No cost stated. 3. Inside Studio. Help page: chats are collected to improve the product, people may review them, deleted after 30 days. Not for made-for-kids channels or under-18s.
4. Not stated.
5. Adds: a free list of concepts to compare with ours. Its pictures cannot be used (a generator would redraw the house characters and holy figures).
6. **SKIP as a maker.** 7. strong.
URLs: https://support.google.com/youtube/answer/16291691?hl=en · https://ppc.land/youtubes-ask-studio-now-redraws-thumbnails-for-a-channels-old-videos/

**C1.7 "Inspiration" tab** — DROPPED. Help page: "Starting August 2026, we are gradually deprecating the Inspiration tab" (use Ask Studio). certain. https://support.google.com/youtube/answer/15575509?hl=en

**C1.8 Video A/B testing (up to 3 cuts of one video)** — announced 2026-09-23 as "coming soon"; Uppbeat: worldwide in 2027, reported to cover Shorts. It tests the VIDEO (so frame 0 and the hook), not the thumbnail. For Shorts that is the test that matters most. **MAYBE when it arrives.** weak (not live). https://ppc.land/youtube-to-test-up-to-3-versions-of-one-video-on-real-viewers-shorts-too/

**C1.9 YouTube Create app / "Edit with AI" / Veo or Imagen thumbnails** — I found no page that describes a thumbnail maker in YouTube Create. Not verified. our guess.

---

## C2. ANALYSERS / PREVIEWERS / PREDICTORS

**vidIQ**
1. (a) AI thumbnail maker from text, a YouTube link, or an UPLOADED VIDEO (MP4/WebM/MOV up to 200 MB): it "scans your video for the highest click-pull moments", then GENERATES an AI picture (method not stated). (b) A free preview tool (Search, Suggested, phone feed, TV). No click predictor found.
2. Free $0 (150 credits a month; one thumbnail = 22 credits); Boost $16.58/mo billed yearly ($199); MAX $39/mo billed yearly ($468). https://vidiq.com/pricing
3. A few tries with no account, then a free sign-up. Video mode = the file goes to their servers; what they keep is not stated. Preview tool: "Your image stays in this browser and is not uploaded".
4. NO: output is 1280 x 720 PNG only; the preview has no Shorts tile.
5. Adds nothing usable: an AI picture in 16:9. It does not hand back the moments as times.
6. **SKIP.** 7. strong.
URLs: https://vidiq.com/youtube-thumbnail-maker/ · https://vidiq.com/features/thumbnail-generator · https://vidiq.com/youtube-thumbnail-preview/

**TubeBuddy**
1. Thumbnail Analyzer: an AI score per design, tips, "AI-generated heatmaps", a predicted score against the current thumbnail. Also rotation A/B tests (Legend plan), an AI generator, a free preview (search, suggested, channel). It scores a picture you give it; it does not watch the video.
2. Pro $12.00/mo billed yearly ($144); Legend $26.39/mo billed yearly ($316.68) or $32.99 monthly. Analyzer limits: 5 (free) / 10 per video (Pro) / 20 (Legend). https://www.tubebuddy.com/pricing
3. Google sign-in, channel connection and a Chrome extension. What they do with pictures: not found on the pages read.
4. Shorts not mentioned anywhere.
5. A second-opinion number with no published accuracy. Our tool measures the same things with known formulas.
6. **SKIP** (channel connection + extension, no Shorts). 7. strong.
URLs: https://www.tubebuddy.com/tools/thumbnail-analyzer · https://www.tubebuddy.com/thumbnail-preview

**ThumbnailTest.com**
1. Swaps the thumbnail or title on the LIVE video daily or hourly and reports clicks and views per version. Does not watch the video.
2. Basic $29/mo ($24 yearly); Pro $49 ($37); Business $99 ($75); 40 % off Basic under 10,000 subscribers; no free trial. https://thumbnailtest.com/pricing/
3. Account + channel connection with the right to change his videos.
4. CONFLICTING on its own site: its guide (updated 2025-06-23) says Shorts can be tested, its FAQ says no. https://thumbnailtest.com/guides/ab-test-youtube-shorts/
5. Real-viewer data. But most Shorts views come from the feed, where no thumbnail shows, so a small channel gets few thumbnail impressions: slow and noisy.
6. **SKIP now.** 7. debated.

**Thumblytics** — PAGE COULD NOT BE OPENED: home and pricing both answered "This deployment is temporarily paused" (HTTP 402). The site looks switched off. From older listings only (URLs not kept): real people vote on 2 to 5 versions; prices given differently ($12 / $29, or "from $19"). **SKIP.** weak.

**1of10**
1. Research (outlier videos, thumbnail search) + an AI generator from a typed title (4 credits). Does not watch the video. Free browser preview (home, search, suggested).
2. Free $0 (60 credits); Basic $19/mo or $15/mo billed $180 a year; Pro $89 or $69/mo billed $828; Ultra $4,999 a year. https://1of10.com/pricing
3. Account for the generator; the preview runs in the browser with no sign-up. 4. No Shorts view.
5. Idea research, not thumbnails. 6. **SKIP.** 7. strong. https://1of10.com/tools/youtube-thumbnail-preview

**Spotter Studio** — DROPPED: closed to the public on 22 Oct 2025 (secondary source https://outlierkit.com/blog/spotterstudio-review-features-alternatives); its pricing address now gives 404. weak.

**ViewStats** — research only (thumbnail search, a tracker of OTHER channels' A/B tests, outliers, alerts). No generator, does not watch your video. Own page shows a placeholder price; "Business starting at $249/mo"; Pro reported elsewhere as $49.99/mo (URL not kept). Account; no upload; Shorts not stated. **SKIP.** weak. https://www.viewstats.com/pro

**Free previewers**
- **CollabPals previewer** — shows your picture on Home, Search, Sidebar, Phone and a **Shorts shelf card** "cropped the way YouTube crops it". Free, no sign-up. Says: "It never leaves your browser and is never saved". Adds: an independent check of our own shelf mock. **USE once as a cross-check.** strong (for what the page says; not tested). https://www.collabpals.com/tools/youtube-thumbnail-previewer
- **Kontentino feed preview** — free, no log-in; includes a Shorts tab grid on a phone screen; what happens to the picture is not stated. **MAYBE.** strong. https://www.kontentino.com/free-tool/youtube-feed-preview-tool/
- **thumbsup.tv ("ThumbsUp")** — opened in the in-app browser: one box "Drop Thumbnail Image Here" and a title field; a Nebula logo; no account. No Shorts option visible before dropping a file (I dropped none). Upload behaviour not stated. **SKIP.** weak. https://thumbsup.tv/
- **ThumbPreviewer** — seen only on a product-listing site (URL not kept); claims a Shorts view. Not verified. weak.

**Attention-heatmap predictors** (all six: upload a picture to their servers; account needed; none mentions 9:16 thumbnails; all are built and checked on photos, web pages, ads and packaging, not cartoons; what they add = a learned attention map beside our simple one, with no proof it holds on flat cartoon art)
- **Attention Insight** — heatmap, share of attention per marked area, clarity and focus scores. Basic €29/mo (€23 yearly) 40 credits; Pro €119 (€95) 200; Hero €299; 14-day trial without a card; 1 credit a picture. **SKIP.** strong. https://attentioninsight.com/pricing/
- **EyeQuant** — page title "Plans from $79/month", plans say contact us. **SKIP.** weak. https://www.eyequant.com/pricing/
- **Neurons "Predict"** — quote only. **SKIP.** weak. https://www.neuronsinc.com/pricing
- **3M VAS** — claims 92 % "first glance" accuracy (its own claim). $49 a month or $588 a year per the search engine's summary of the official page; the page itself answered 403 to me. **SKIP.** weak. https://3m.com/3M/en_US/visual-attention-software-us/pricing-sign-up/
- **Expoze.io** (now under alpha.one) — "95 % accuracy" means 0.87 against 0.92 for real eye tracking on a photo benchmark. Prices not on the page read. **SKIP.** weak. https://www.alpha.one/products/expoze-io
- **Dragonfly AI** — no public price (pricing address 404). **SKIP.** weak.

---

## C3. GENERATORS THAT READ OR WATCH A VIDEO

Which really take the video or transcript in: **vidIQ** (above), **Thumbmagic**, **OpusClip**, **Vmake** (says so), **Taja** (unclear how). All the rest work from a typed prompt or a template.

**Thumbmagic** (nearest to the owner's words)
1. Takes a YouTube link, a VIDEO UPLOAD or a transcript; "extracts key moments and identifies visual hooks"; then GENERATES AI thumbnails with your face and style.
2. Free: 3 generations (6 pictures). Starter $29/mo ($17 yearly) 100; Pro $59 ($35) 500; Business $99 ($59). Source = its own blog page updated 2026-02-05; its pricing page gave 404 on 2026-12-24.
3. Account; the video goes to their servers; what they keep was not found.
4. Says templates in 16:9 and 9:16 for Shorts; the same page gives export as 1280 x 720 JPG. Conflicting.
5. Whether it shows the found moments as times we could reuse is not stated. The output is an AI picture.
6. **SKIP** for any picture; it would redraw the characters. 7. strong (function), weak (9:16).
URLs: https://www.thumbmagic.co/ · https://www.thumbmagic.co/blog/thumbmagic-vs-veed

**OpusClip Thumbnail**
1. Paste a link or upload a video; it "factors in the genre of your video and its contents"; GENERATES a new AI picture (its announcement names GPT-4o).
2. Free $0; Starter $15/mo; Pro $29/mo. The thumbnail tool is not listed on the pricing page. https://www.opus.pro/pricing
3. Account. Stored media expire after 3 days (free) or 29 days (Starter).
4. Size not stated. 5. Nothing usable. 6. **SKIP.** 7. strong. https://www.opus.pro/blog/announcing-opusclip-thumbnail (2025)

**Taja AI**
1. Titles, descriptions, tags, chapters and "Thumbnail Generation … with a click" from an upload or a YouTube source. Method and size not stated.
2. Starter $19.99/mo ($15.99 yearly); Professional $49.99 ($39.99); Teams $99.99 ($79.99); 7-day trial. https://www.taja.ai/pricing
3. Account. Its privacy page: Google sign-in gives ongoing access (channel name, email, video data, analytics, tokens); uploads may go to third-party AI models; data may be shared with advertisers; keeping time not stated. https://www.taja.ai/privacy-policy
4. Not stated. 5. Nothing. 6. **SKIP** (weakest privacy terms of the group). 7. strong.

**Vmake**
1. Upload a picture or a video; its page text says it "extracts keyframes automatically", then templates and AI text.
2. Plus (10 AI thumbnails a day) and Pro (50 a day); prices are not shown on the page. https://www.vmake.ai/pricing
3. Sign-up; upload; keeping time not stated. 4. "Choose aspect ratio"; 9:16 not named.
5. Frame picking is what our tool does, knowing far more. 6. **SKIP.** 7. weak. https://vmake.ai/video-thumbnail-generator

**Pikzels**
1. Prompt to AI thumbnail, "recreate" from a YouTube link, face swap, styles; a "Pikzels Score" out of 100. Does not say it reads the video.
2. Essential $39/mo ($27 yearly); Premium $59 ($41); Ultimate $119 ($83). https://pikzels.com/pricing
3. Account; pictures uploaded. 4. Not mentioned. 5. An opaque second-opinion score with no published accuracy. 6. **SKIP.** 7. strong.

**Thumbnail.ai** (plain fetch gave 403; read in the in-app browser)
1. Type the words and a description, optionally add photos or a reference style; 1 to 8 AI versions. No video reading.
2. No price on the home page; its /pricing address gives 404.
3. Account implied. 4. Yes on paper: "16:9 for video thumbnails, 9:16 for Shorts/Reels, and 1:1".
5. Nothing. 6. **SKIP.** 7. strong. https://thumbnail.ai/

**Canva** (plain fetch gave 403; read in the in-app browser)
1. Templates and an editor; "Upload from device"; Magic Media turns words into pictures; Magic Edit and others on Pro. Its FAQ gives 1280 x 720, 16:9, 2 MB. No video analysis.
2. Free $0; Pro $18 a month for one person; Business $25 a month per person; yearly "Save from 16%". https://www.canva.com/pricing/
3. Account. 4. Custom sizes exist; no Shorts thumbnail guidance on the page.
5. Nothing: our pictures are drawn from scene code. 6. **SKIP.** 7. strong. https://www.canva.com/create/youtube-thumbnails/

**VEED** — templates changed by a typed prompt, plus a generator from a description; no video analysis. Free €0 (50 credits, watermark); Creator €22/mo (€11 yearly); Pro €47 (€23.50). Account. **SKIP.** strong. https://www.veed.io/create/thumbnails · https://www.veed.io/pricing/plans.md

**Kapwing** — a manual freeze frame from an uploaded video plus an editor; nothing picks the frame. Free $0 (watermark, projects kept 3 days); Pro $16/mo; Business $50/mo. **SKIP** (ffmpeg does this at home). strong. https://www.kapwing.com/tools/make/youtube-thumbnail · https://www.kapwing.com/pricing

**Adobe Express** — templates, 1280 x 720 or a custom size, picture from a prompt; no video analysis; price not on the page read. **SKIP.** strong. https://www.adobe.com/express/create/thumbnail/youtube

**Descript** — "Generate a YouTube thumbnail": type the title, pick a style or a reference picture, optional reference frames, four results, uses AI credits, does not send to YouTube. Not said to use the transcript by itself. Price not on the help page. **SKIP.** strong. https://help.descript.com/generative-media/yt-thumbnail.md

**CapCut ("auto cover")** — only its own marketing guides found: a prompt-based design tool (1280 x 720) and a manual Cover tool (pick a frame or upload a picture). No confirmed automatic best-frame picker. **SKIP.** weak. https://www.capcut.com/resource/youtube-short-thumbnail

**Simplified** — text to picture and templates; sizes include 1080 x 1920; no video analysis. **SKIP.** strong. https://simplified.com/ai-thumbnail-maker

**Subscribr** — "AI Thumbnail Studio" (generate, edit, clone); Free $0 (no thumbnails); Growth $99/mo; Pro $249; Max $499. Not said to read the video. **SKIP.** strong. https://subscribr.ai/pricing

**Not thumbnail tools:** Castmagic (transcripts, notes, clips; https://www.castmagic.io/) · Pictory (video maker, from $25/mo billed yearly; https://pictory.ai/) · Hypotenuse (now product text for shops; its old thumbnail address gives 404; DROPPED). Glasp: not researched (from memory, unverified: a transcript summariser with no thumbnail tool).

---

## C4. OPEN-SOURCE / LOCAL

**This PC, checked today:** Python 3.13.17 · ffmpeg 9.1 · already installed: opencv-python-headless 5.1.0.95, onnxruntime 1.32.0 (CPU only), numpy 2.5.5, pillow 13.0.0, scipy 1.18.1, av, huggingface_hub, tokenizers, shapely, pyclipper · NOT installed: torch, any text reader, the `tesseract` program, scenedetect, mediapipe · C: has 33 GB free · `C:\Users\user\AFA_Tools\` does not exist yet.
**The graphics card will not help.** PyTorch's own notice (2026-09-04): "If you are on a Maxwell, Pascal, or Volta GPU, PyTorch 2.14 is the last release with a prebuilt wheel for you." The GTX 1050 Ti is Pascal. Today's torch on PyPI is 2.16.0 (Windows wheel 132.2 MB). Plan everything for the processor. https://dev-discuss.pytorch.org/t/notice-cuda-12-6-wheels-will-no-longer-be-published-from-pytorch-2-15-drops-maxwell-pascal-volta/3432
**One trap for every install:** this PC has `opencv-python-headless`. Packages that ask for `opencv-python` or `opencv-contrib-python` put a SECOND copy of OpenCV beside it (RapidOCR's own docs: "Don't install both"). That hits scenedetect, katna, video-kf, mediapipe.
**Checked on the installed OpenCV 5.1:** `cv2.CascadeClassifier` = missing, `cv2.saliency` = missing, `cv2.dnn` = present.

### Key frames and shots
- **ffmpeg `thumbnail` filter** — ALREADY INSTALLED, nothing to download. "Select the most representative frame in a given sequence of consecutive frames" (option `n`, default 100). Example: `ffmpeg -i in.mp4 -vf "thumbnail=n=90" -vsync vfr out_%03d.png`. It picks the most TYPICAL frame of each batch, not the most striking (how: from memory, unverified: nearest to the batch's average colour histogram). The same build also has `scdet`, `select` (scene score), `blurdetect`, `entropy`, `mpdecimate`, `freezedetect`. Faster than real time (our guess). Adds: a free baseline and a cut finder for videos with no probe. **USE.** certain.
- **PySceneDetect** — BSD-3-Clause · 0.7.4 (2026-12-05), pure Python wheel 0.2 MB, Python 3.10+ so 3.13 is fine · needs `opencv-python` (the trap above), so: `pip install platformdirs` then `pip install --no-deps scenedetect` · detectors: Content (colour change, threshold 27), Adaptive, Threshold (fades), Histogram, Hash · fast on a processor (our guess). Adds only a shot list when there is no probe; the probe already records cuts and ffmpeg's `scdet` does the same. **MAYBE.** strong. https://www.scenedetect.com/docs/latest/api/detectors.html
- **Katna** — MIT · `pip install katna` · 0.9.2 from 2021-04-28, not kept up; pulls scikit-learn, scikit-image and opencv-contrib-python (the trap). Recipe: frame differences, brightness filter, contrast filter, K-means on histograms, sharpest frame per group. Each step is a few lines of the OpenCV we already use. **SKIP (copy the recipe, not the package).** certain. https://github.com/keplerlab/katna
- **video-kf** — MIT · 0.0.4 from 2022 · needs opencv-python. **SKIP.** strong.
- **Yahoo Hecate** — Apache-2.0 · C++ with a Makefile, OpenCV 2.4/3, from 2016 · not on PyPI, no Windows build described. **SKIP.** strong. https://github.com/yahoo/hecate
- **TransNetV2** — MIT · shot finder by neural net · not on PyPI under its own name; a third-party `transnetv2-pytorch` 1.0.5 (wheel 32.7 MB) needs torch (132 MB). Our cuts are hard cuts and known. **SKIP.** strong. https://github.com/soCzech/TransNetV2

### "Is it a nice picture" scorers
- **LAION aesthetic predictor** — code Apache-2.0 · a small net on top of CLIP ViT-L/14 · needs torch plus CLIP-L (1.7 GB; a packaged copy is 1.2 GB) · about 1 s a picture on this processor (our guess) · the pip wrappers do not fit: `simple-aesthetics-predictor` pins old transformers, `aesthetic-predictor-v2-5` is AGPL. **SKIP.** strong. https://github.com/christophschuhmann/improved-aesthetic-predictor
- **NIMA, MUSIQ, CLIP-IQA through `pyiqa`** — licence is **PolyForm Noncommercial 1.0.0** (PyPI and its README). A channel that earns money is commercial use. Also heavy (torch, transformers, timm, datasets and more). NIMA is trained on a photo-contest set only. No cartoon metric. **SKIP: do not install.** certain. https://github.com/chaofengc/IQA-PyTorch
- **Q-Align** — not on PyPI; the version inside pyiqa runs on a language-vision model of 0.8 to 9 billion parameters. Not practical here. **SKIP.** strong.

### "Where do eyes go" models
- **OpenCV saliency module** (spectral residual, fine-grained) — lives in opencv-contrib (still in the 5.x source). Getting it means swapping the installed OpenCV for the contrib build (59 MB); whether the 5.1 Python wheel exposes it was not verified. The lab ALREADY has spectral residual in plain numpy (`tools/thumb/measure.py`, `tools/hook_lab.py`). **SKIP.** strong. https://github.com/opencv/opencv_contrib/tree/5.x/modules
- **U²-Net via `rembg`** — MIT · `pip install rembg` (2.0.97; needs pymatting; models fetched on first run, about 176 MB or a 4.7 MB small one: from memory, unverified) · 1 to 3 s a frame (our guess). It cuts out "the subject"; it does not say where eyes go. We already know every figure's box. **SKIP.** strong.
- **DeepGaze IIE / III** — PyTorch, from GitHub only (not on PyPI), licence not stated on the page read, needs a centre-bias file, trained on photo eye-tracking sets. A newer model in the same repo (MSDB) lists CAT2000 in its training data. **SKIP.** strong. https://github.com/matthias-k/DeepGaze
- **UNISAL** — Apache-2.0, repo archived ("no longer maintained"), PyTorch 1.0 era, trained on photo and film sets. **SKIP.** certain. https://github.com/rdroste/unisal
- **TranSalNet** — MIT, weights only on Google Drive / BaiduYun (not an allowed source), PyTorch 1.7 era. **SKIP.** certain. https://github.com/LJOVO/TranSalNet
- **pysaliency** — MIT, source-only package that must be compiled; a test bench, not a predictor. **SKIP.** strong.

### Picture-to-words matching (CLIP, SigLIP)
- **`fastembed`** — Apache-2.0 · `pip install fastembed` (0.10.0, 2026-12-14; wheel 0.2 MB; runs on the onnxruntime already here, NO torch; adds loguru, mmh3, py-rust-stemmers, whose Windows 3.13 wheels I did not check) · models download from Hugging Face on first use, no account: CLIP ViT-B/32 picture side 352 MB + text side 254 MB, both MIT · about 0.05 s a picture (our guess) · SigLIP is not offered. Adds: one number for "does this frame show what the title asks", and a meaning-based duplicate filter. LIMITS: it tells "a man kneeling at night" from "a furnace", not which of two near frames is the better thumbnail; it does not know the house characters; the lab already knows who is in each frame and which beat is spoken. **MAYBE: test first** (does its top 5 contain the owner's real pick on three finished videos?). strong. https://qdrant.github.io/fastembed/examples/Supported_Models/
- **`open_clip_torch`** — MIT · 4.3.0 · needs torch 132 MB + models (ViT-B/32 605 MB; SigLIP base 813 MB; SigLIP2 base 1.5 GB). Same limits, heavier. **SKIP.** strong.
- **`onnx-clip`** — pins numpy below 2, OpenCV below 5, pillow below 11. **SKIP.** certain.

### Reading the words baked into a frame
- **`rapidocr`** — Apache-2.0 · `pip install rapidocr` (3.10.1, 2026-12-08; wheel 27.3 MB WITH its three models inside, so no first-run download; uses the onnxruntime already here; adds omegaconf and colorlog) · Windows listed, Python 3.8 to below 4 · check with `rapidocr check` · 0.2 to 0.6 s a frame (our guess). Our captions are big bold capitals with a black outline, the easy case. Adds, and this is measurable: (a) the lab can READ the words on a frame (`tools/thumb/letters.py` only counts letters), so "do the thumbnail words repeat the title" and "is a caption still in the crop" become checks; (b) it can make two existing checks run on this PC (see FOLLOW-UPS). **USE.** strong. https://rapidai.github.io/RapidOCRDocs/main/install_usage/rapidocr/install/
  Do NOT take `rapidocr-onnxruntime` (needs Python below 3.13).
- **Tesseract** — Apache-2.0 · `winget install --id tesseract-ocr.tesseract -e` (5.5.6, publisher github.com/tesseract-ocr; its notes say the Windows installer is unsigned, so a SmartScreen warning may show) or `UB-Mannheim.TesseractOCR` (5.4.0, 2024). Size not shown by winget. `pytesseract` is only a wrapper and is not needed. Adds: the two skipped checks run with no code change, IF the program lands on PATH (it may not: from memory, unverified). Weaker than RapidOCR on outlined lettering over pictures (our guess). **MAYBE.** strong.
- **EasyOCR** — Apache-2.0, needs torch + torchvision, 1.7.2 from 2024. **SKIP.** strong.
- **PaddleOCR** — Apache-2.0, needs paddlepaddle (105 MB wheel). RapidOCR runs the same family of models without it. **SKIP.** strong.

### Cartoon and anime face finders
- **lbpcascade_animeface** — one XML file from GitHub for `cv2.CascadeClassifier`; licence not shown on the page; **cannot run here: the installed OpenCV 5.1 has no CascadeClassifier.** **SKIP.** certain. https://github.com/nagadomi/lbpcascade_animeface
- **`anime-face-detector`** — MIT · 0.1.0 (2026-07-05), Python 3.12+ · needs torch + torchvision · weights fetched from Hugging Face (size not stated) · README: "detects near-frontal anime faces". **SKIP.** strong. https://github.com/hysts/anime-face-detector
- **YOLO anime face model `deepghs/anime_face_detection`** — MIT on its model card · ONNX files 12.1 MB (small) or 44.6 MB · runs on the onnxruntime already here with about 40 lines of our own code · its helper package `dghs-imgutils` needs numpy below 2 (clashes) · trained on anime faces. **SKIP for now**; the only one cheap enough to test. strong. https://dghs-imgutils.deepghs.org/main/api_doc/detect/face.html
- **ultralytics** (AGPL-3.0) and **mediapipe** (photo faces; pulls opencv-contrib): **SKIP.**
- Would any add? No. With a probe the lab knows every head exactly. Without one, `tools/thumb/faces.py` finds the house eyes by their own drawing rule. The honest test, if ever needed: run the 12 MB model on 50 frames and count hits against the probe's head boxes.

### Honesty: photo-trained models on flat cartoon art (the evidence found)
- Saliency: an EPFL doctoral thesis states "Current saliency prediction approaches do not generalize to domains characterized by limited data, such as cartoons, sketches, or comics" (read through the search summary; my direct fetch failed). https://infoscience.epfl.ch/entities/publication/1de1a837-046a-4fdf-9568-7ca3fd2e005a
- Saliency on designed pictures: UMSI (UIST 2020) says earlier methods give "poor generalization on novel image classes". https://arxiv.org/abs/2008.02912
- Cartoon eye-tracking data does exist: CAT2000 has Cartoon, Sketch and Line drawing among its 20 classes (https://arxiv.org/pdf/1505.03581). I found NO published score for any model on flat storybook art like ours. Not known.
- Aesthetics: a 2026 audit of the LAION predictor found it "rates realistic images of landscapes, cityscapes, and portraits from western and Japanese artists most highly", with ratings "primarily coming from English-speaking photographers and western AI-enthusiasts" (https://arxiv.org/abs/2601.09896). A vendor report says the same predictor over-scores anime (https://arxiv.org/pdf/2605.25347, search summary only). Opposite directions, one lesson: off photographs the number cannot be trusted. Separate anime-only scorers exist (`skytnt/anime-aesthetic`, 112 MB), which is itself a sign.
- Faces: "Cartoon face detection is a more challenging task than human face detection" (https://arxiv.org/abs/2007.00899); a 60,000-picture cartoon set was built for it (https://arxiv.org/abs/1907.13394).
- CLIP copes with drawings far better than older classifiers (https://arxiv.org/abs/2103.00020; the figures 88.9 % against 37.7 % on the "renditions" test are from memory, unverified).
- None of these models was trained on clicks. "Pretty" or "eye-catching" is not "gets tapped". (our guess, from what they were trained on)

---

## C5. DOES ANYTHING TRULY WATCH A SHORT AND PROPOSE OR SCORE A 9:16 THUMBNAIL?

**No single tool does both.** (strong) The three nearest, and what each would see:
1. **YouTube Studio itself** — reads the Short he has uploaded anyway and offers three frames; takes his own 9:16 picture; Ask Studio can suggest concepts. No score, no test for Shorts. SEES: nothing new; Ask Studio chats are kept 30 days and may be read by reviewers. Free.
2. **Thumbmagic** — says it takes the video file or transcript, finds "key moments", and has a 9:16 template. SEES: the whole video file (or link, or transcript) plus any face or style pictures; keeping time not found. Output is an AI picture, so not usable for us. Free for 3 tries, then $29 a month.
3. **vidIQ thumbnail maker** — scans an uploaded video up to 200 MB for "click-pull moments". SEES: the whole file. Output is a 1280 x 720 AI picture: not Shorts, not usable.

Outside the "thumbnail tool" shelf there is one thing that really watches: **a general video-understanding model** (Google's Gemini API). It samples "1 frame per second" plus the sound and can name moments as MM:SS. It is not a thumbnail tool and knows nothing about clicks. SEES: the whole file. On the unpaid tier Google "uses the content you submit … to provide, improve, and develop" its products, "human reviewers may read, annotate, and process your API input and output", and it says "Do not submit sensitive, confidential, or personal information to the Unpaid Services" (terms effective 2026-03-23); the paid tier does not use content that way. The project's notes say billing is off, so this would be the unpaid tier. **MAYBE**, as a second opinion on which moments to try, only for a video that is going public anyway. https://aistudio.google.com/docs/video-understanding · https://aistudio.google.com/docs/terms
And one plain fact: the agent building the lab can already look at sampled frames on this PC, with nothing uploaded.

---

## TABLE

| TOOL | watches video? | makes or scores | Shorts 9:16? | account? | upload? | price (date) | verdict |
|---|---|---|---|---|---|---|---|
| YT custom Shorts thumbnail | no | takes your picture | YES (2160x3840) | own YouTube | to YouTube only | free (12-24) | USE |
| YT three suggested frames | yes | picks frames | yes (computer) | own | no | free | USE (cross-check) |
| YT phone frame picker + text | no | manual pick | yes | own | no | free | MAYBE (fallback) |
| YT A/B test titles & thumbnails | no | real-viewer test | NO | own | no | free | SKIP Shorts / USE long |
| YT Dynamic Thumbnails | no | per-viewer pick | NO | own | no | free | SKIP Shorts |
| YT Ask Studio | transcript (reported) | makes AI picture | not stated | own | no | free | SKIP |
| YT Inspiration tab | - | - | - | - | - | - | DROPPED |
| YT video A/B (3 cuts) | - | tests the video | reported yes | own | no | not live | MAYBE later |
| vidIQ maker | yes (≤200 MB) | makes AI picture | no (1280x720) | free sign-up | video | $0 / $16.58 / $39 mo | SKIP |
| vidIQ preview | no | preview | no | no | in browser | free | SKIP |
| TubeBuddy Analyzer | no | scores + heatmap | no | channel link + extension | picture | $12 / $26.39 mo yearly | SKIP |
| ThumbnailTest.com | no | live rotation test | conflicting | channel link | picture | $29 / $49 / $99 mo | SKIP |
| Thumblytics | no | people vote | ? | ? | ? | site paused (402) | SKIP |
| 1of10 | no | makes from title | no | yes | no | $0 / $19 / $89 mo | SKIP |
| Spotter Studio | - | - | - | - | - | closed Oct 2025 | DROPPED |
| ViewStats | no | research | ? | yes | no | Business from $249 mo | SKIP |
| CollabPals previewer | no | preview | YES (shelf card) | no | says in browser | free | USE (cross-check) |
| Kontentino preview | no | preview | yes (grid) | no | not stated | free | MAYBE |
| thumbsup.tv | no | preview | not seen | no | not stated | free | SKIP |
| Attention Insight | no | heatmap + scores | not stated | yes | picture | €29 / €119 mo | SKIP |
| EyeQuant | no | heatmap | not stated | yes | picture | "from $79 mo" | SKIP |
| Neurons Predict | no | heatmap | not stated | yes | picture | quote | SKIP |
| 3M VAS | no | heatmap | not stated | yes | picture | $49 mo (page 403) | SKIP |
| Expoze.io | no | heatmap | not stated | yes | picture | not on page | SKIP |
| Dragonfly AI | no | heatmap | not stated | yes | picture | no public price | SKIP |
| Thumbmagic | yes (file or transcript) | makes AI picture | claims yes | yes | video | free 3 / $29 mo (02-05) | SKIP |
| OpusClip Thumbnail | yes (says) | makes AI picture | not stated | yes | video | $0 / $15 / $29 mo | SKIP |
| Taja AI | unclear | makes | not stated | yes + Google | video | $19.99 / $49.99 mo | SKIP |
| Vmake | yes (says) | picks frame + template | unclear | yes | video | hidden | SKIP |
| Pikzels | no | makes + score | no | yes | picture | $39 / $59 / $119 mo | SKIP |
| Thumbnail.ai | no | makes AI picture | yes | implied | photos | not found | SKIP |
| Canva | no | templates + AI | custom size | yes | optional | $0 / $18 / $25 mo | SKIP |
| VEED | no | templates + AI | not stated | yes | optional | €0 / €22 / €47 mo | SKIP |
| Kapwing | no (manual frame) | editor | any | yes | video | $0 / $16 / $50 mo | SKIP |
| Adobe Express | no | templates + AI | custom size | yes | optional | not on page | SKIP |
| Descript | no | makes 4 AI options | not stated | yes | project | not on page | SKIP |
| CapCut | no (manual cover) | editor + AI | not verified | yes | project | not checked | SKIP |
| Simplified | no | makes | 1080x1920 | yes | no | free plan claimed | SKIP |
| Subscribr | no | makes | not stated | yes | no | $99 mo up | SKIP |
| Gemini API (general model) | YES (1 frame/s + sound) | answers in words | n/a | API key | video | unpaid tier exists | MAYBE |
| ffmpeg thumbnail / scdet | yes, at home | picks typical frame | any | no | no | installed | USE |
| rapidocr | reads frames at home | reads words | any | no | no | free, 27.3 MB | USE |
| Tesseract (winget) | same | reads words | any | no | no | free | MAYBE |
| fastembed CLIP | frames at home | frame-to-words match | any | no | no | free, 606 MB models | MAYBE (test) |
| PySceneDetect | at home | finds cuts | any | no | no | free, 0.2 MB | MAYBE |
| pyiqa / LAION aesthetic / saliency nets / anime face finders / Katna / Hecate / TransNetV2 | at home | scores | any | no | no | free | SKIP |

---

## TOP 3 FOR THE OWNER
1. **YouTube Studio's own Shorts thumbnail tools (free).** Upload our redrawn picture as the Short's thumbnail (2160 x 3840, key things in the middle 2:3). Look at Studio's three suggested frames as a free second opinion. First check that the upload button shows on his channel (reported open to every creator since 2026-11-23).
2. **One free browser previewer with a Shorts shelf card (CollabPals).** Two minutes, no account, says the picture stays in the browser. Use it to check that our own mock of the shelf tile is right.
3. **No paid tool.** Nothing that costs money does what he asked without making an AI picture. For real-viewer proof later, YouTube's free A/B test covers the long 16:9 videos, and the coming video A/B test (2027, reported to cover Shorts) will test frame 0, which matters more for Shorts than the thumbnail.
If he still wants to try one outside "watcher": Thumbmagic's 3 free tries are the nearest match to his words, as ideas only. It would receive the whole video, and it would redraw the characters, so never on a video with a holy figure.

## WORTH INSTALLING LOCALLY (PyPI / winget, no account)
1. **`pip install rapidocr`** — 27.3 MB wheel, models inside, plus omegaconf and colorlog (small). Then `rapidocr check`. Reads the words on a frame. **Yes.**
2. **Nothing to install: ffmpeg filters** already here — `thumbnail`, `scdet`, `select='gt(scene,0.3)'`, `blurdetect`, `entropy`, `mpdecimate`, `freezedetect`.
3. **Optional, test first: `pip install fastembed`** — 0.2 MB plus three small packages; first use downloads 352 MB + 254 MB from Hugging Face (not PyPI, no account; point its cache at `C:\Users\user\AFA_Tools\`). Keep only if its top 5 contains the owner's real pick on three finished videos.
4. **Optional: `pip install platformdirs` then `pip install --no-deps scenedetect`** — 0.2 MB. Only for videos with no probe.
5. **Optional instead of code changes: `winget install --id tesseract-ocr.tesseract -e`** — makes the two skipped checks run, if `tesseract` ends up on PATH.

**Do NOT install:** `pyiqa` (non-commercial licence) · `ultralytics`, `aesthetic-predictor-v2-5` (AGPL) · `katna`, `video-kf`, `mediapipe`, plain `pip install scenedetect` (second OpenCV) · `dghs-imgutils` (numpy below 2) · `rapidocr-onnxruntime` (Python below 3.13) · `onnx-clip` (old pins) · torch-based stacks (132 MB, processor only, no measured gain).
**npm:** I reviewed no npm package; none came up in the research.

## PAGES I COULD NOT OPEN
thumblytics.com (402 "deployment paused", home and pricing) · 3M VAS pricing page (403) · spotter.com/pricing (404) · thumbmagic.co/pricing (404) · thumbnail.ai/pricing (404) · dragonflyai.co/pricing (404) · hypotenuse.ai thumbnail page (404) · EPFL thesis record (connection reset; read through the search summary) · the Creator Insider video (not watched; read through press reports) · the CLIP paper's results figure (numbers not readable).

## FOLLOW-UPS SEEN (not touched; outside this task)
- `C:\Users\user\OneDrive\Documents\Desktop\ApostolicFaith3D\tools\qa_ui_zone.py` and the video-file mode of `C:\Users\user\OneDrive\Documents\Desktop\ApostolicFaith3D\tools\qa_text_size.py` print SKIP and pass on this PC, because the `tesseract` program is not installed (`where tesseract` finds nothing).
- `C:\Users\user\OneDrive\Documents\Desktop\ApostolicFaith3D\tools\ref_motion.py` imports mediapipe, which is not installed for Python 3.13 here.
- `C:\Users\user\OneDrive\Documents\Desktop\ApostolicFaith3D\tools\thumb\surfaces.py`: its shelf and grid rows are marked "weak". YouTube's own "middle 2:3" advice and the 2160 x 3840 size are primary sources that could firm them up.
- `C:\Users\user\OneDrive\Documents\Desktop\ApostolicFaith3D\tools\thumb_lab.py` does not exist yet (the modules in `tools\thumb\` do).
