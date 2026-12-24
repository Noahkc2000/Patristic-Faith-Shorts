# 02 THUMBNAIL RESEARCH (task 2 of 5)

VERSION 1, 2026-12-24. Part C is finished. Parts A and B are being researched again (the first try was cut off);
what stands under them here comes from part C's sources only.

Every claim has one confidence word: certain, strong, debated, weak, our guess.
The raw reports hold every link and every tool: `02_raw_A_surfaces.md`, `02_raw_B_taps.md`, `02_raw_C_tools.md`.

## THE SHORT ANSWER

1. No tool watches a Short and then proposes or scores a tall (9:16) thumbnail. (strong)
2. YouTube's own thumbnail test and its new Dynamic Thumbnails both leave Shorts out. (certain)
3. Every outside product that "watches your video" then makes a NEW AI picture, mostly wide (16:9). That would redraw our characters and the holy figures. None is worth an account today. (strong)
4. In the Shorts swipe feed no thumbnail is shown: the video plays. The thumbnail is seen in search, on hashtag and sound pages, on the channel, on Home and in Subscriptions. (strong)
5. So the first frame of the video stays the bigger lever, and no one can honestly say a thumbnail raises a Short's views. (our guess, from 4; the share of views is NOT YET sourced)
6. What is worth using is free and is YouTube's own: upload our drawn 9:16 picture; look at Studio's three suggested frames as a second opinion.

## PART C: OUTSIDE GENERATORS AND ANALYSERS (pages read 2026-12-24)

### C1. YouTube's own

| Feature | What it does | Shorts? | Verdict | Confidence |
|---|---|---|---|---|
| Custom thumbnail for a Short | Upload your own picture. Studio on a computer; since late Nov 2026 also the Studio phone app. Help page: 2160 x 3840 recommended, 9:16, at least 640 px high, JPG or PNG, up to 50 MB, a daily limit. | YES | USE | strong (the size rule is certain; "every creator" is a press report of a CEO post of 2026-11-23) |
| Three suggested frames | YouTube reads the uploaded Short and offers three frames. No score. | yes (computer) | USE as a cross-check | strong |
| Frame picker in the phone app | Pick any frame by hand; text and filters can be added; an edit cannot be undone. | yes | fallback only | certain |
| A/B test of titles and thumbnails | Up to 3 versions shown to real viewers; the winner is chosen by WATCH TIME, not clicks. | NO ("not available for Shorts") | later, for long videos | certain |
| Dynamic Thumbnails (from 2026-12-09) | Up to three thumbnails stay live; YouTube picks one per viewer. | NO | later, for long videos | certain |
| Ask Studio | A chat helper that GENERATES a new AI thumbnail. | not stated | SKIP as a maker | strong |
| Video A/B test (up to 3 cuts) | Announced; reported for 2027 and for Shorts. It tests the VIDEO, so frame 0. | reported yes | watch for it | weak (not live) |

One piece of advice from YouTube matters for our check: keep faces and words inside "the middle 2:3" of the picture, because grids and rows trim it (Creator Insider 2026-11-27, as reported by the press). On 1080 x 1920 our reading is the centre 1080 x 1620, so about 150 px (7.8 %) may be lost at the top and at the bottom. (strong for the advice; the exact meaning is being checked in part A)

### C2. Outside products (about 30 looked at)

- **They watch the video, then draw a new AI picture:** vidIQ (file up to 200 MB; output 1280 x 720 only), Thumbmagic (the nearest to the owner's words; claims a 9:16 template; 3 free tries, then $29 a month), OpusClip, Vmake, Taja (weakest privacy terms). All need an account and receive the whole video. SKIP: an AI picture cannot be used for our characters or for a holy figure. (strong)
- **They score a picture you give them:** TubeBuddy (needs a channel link and a browser extension; no Shorts), Pikzels (a score with no published accuracy). SKIP. (strong)
- **They test on real viewers by swapping the live thumbnail:** ThumbnailTest.com ($29 a month and up; its own pages disagree about Shorts). SKIP now: few people see a Short's thumbnail, so a small channel gets slow, noisy numbers. (debated)
- **Attention heat-map sellers** (Attention Insight, EyeQuant, Neurons, 3M VAS, Expoze, Dragonfly): all need an account and an upload; all are built on photos, web pages and adverts; none shows proof on flat cartoon art. SKIP. (strong for what they are; weak for prices)
- **Makers from a typed prompt or a template** (Canva, VEED, Kapwing, Adobe Express, Descript, CapCut, Simplified, Subscribr, 1of10, Thumbnail.ai): none reads the video. SKIP. (strong)
- **Free previewers:** CollabPals shows a picture on a Shorts shelf card and says it never leaves the browser. USE once, to cross-check our own mock of the shelf tile. (strong for what the page says; not tested)
- **A general video-understanding model** (Google's Gemini API) really does watch a file, one frame a second plus sound. It is not a thumbnail tool and knows nothing about taps. On the unpaid tier Google may use and read what is sent. MAYBE, only as a second opinion and only for a video that is going public anyway. (strong)

### C3. Free programs that run on this PC

| What | Verdict | Why |
|---|---|---|
| ffmpeg filters already here (`thumbnail`, `scdet`, `select`, `blurdetect`) | USE (nothing to install) | A free baseline and a cut finder for a video with no probe file. `thumbnail` picks the most TYPICAL frame, not the most striking. |
| `rapidocr` (PyPI, 27 MB, models inside, runs on the onnxruntime already here) | WORTH INSTALLING (not installed yet) | It READS words in a frame. Our lettering finder only counts letters. It would also let two older checks run that now print SKIP. |
| `fastembed` with CLIP (606 MB of models from Hugging Face) | MAYBE, test first | One number for "does this frame show what the title asks". It cannot tell which of two near frames is the better thumbnail. |
| PySceneDetect | MAYBE | Only for a video with no probe. Install without its OpenCV, or a second OpenCV lands beside ours. |
| `pyiqa` (NIMA, MUSIQ, CLIP-IQA) | DO NOT INSTALL | Non-commercial licence. A channel that earns money is commercial use. |
| LAION aesthetic scorer, the saliency networks (DeepGaze, UNISAL, TranSalNet), anime face finders, Katna, Hecate, TransNetV2 | SKIP | Heavy, old, or trained on photographs. See the next paragraph. |

**Honesty about photo-trained models on our art.** A doctoral thesis (EPFL) states that current saliency models do not generalise to cartoons, sketches or comics. A 2026 audit found the LAION "nice picture" scorer favours realistic photographs. Cartoon face finding is called harder than finding real faces. We found NO published score for any such model on flat storybook art like ours. None of these models was trained on taps. So a "pretty" or "eye-catching" number from them could not be trusted here. (strong for the sources; "cannot be trusted here" is our guess)

**This PC:** the graphics card (GTX 1050 Ti) no longer gets ready-made PyTorch builds, so anything heavy would run on the processor. (strong)

### C4. What part C changes in our own tool

- The check uses YouTube's own size rule (2160 x 3840, 9:16, at least 640 px high, 50 MB) and its "safe middle" advice. Our stills were 1080 x 1920: from now on the still is rendered at double size.
- The owner's three free moves are in the hand-over: upload the drawn picture, look at Studio's three frames, try one free previewer once.
- No paid tool is recommended.

## PART A: HOW A SHORT'S THUMBNAIL IS SHOWN (so far, from part C's sources; the full research is NOT YET in)

- Swipe feed: no thumbnail; the video plays. (strong)
- Seen in: search, hashtag and sound pages, the channel, Home, Subscriptions. (strong; one press source of 2024)
- Sizes, crops and what the interface draws over the picture on each surface: NOT YET.
- The share of a Short's views that come from surfaces where a thumbnail is seen: NOT YET.

## PART B: WHAT MAKES A THUMBNAIL GET TAPPED

NOT YET.

## WHERE NEW EVIDENCE MEETS AN OLD RULE

- `THUMBNAILS.md` section 0 says a Short's thumbnail is set in the phone app. NEW: a picture can be uploaded in Studio on a computer and in the Studio phone app. The new fact wins; the phone app picker stays as the fallback.
- `THUMBNAILS.md` section 4 checks "at feed size 180 px". NEW: the size differs by surface, and YouTube trims the picture on some. The surface table in the tool wins.
- More after parts A and B.
