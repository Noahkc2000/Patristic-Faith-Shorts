# Retention research for Shorts — what is proven, what is folklore, what we do (2026-12-06)

Owner request: "research hooks extremely well … what works statistically so it's proven". Honest summary first: **YouTube
publishes the metrics it uses but not their weights, and almost every "X % of viewers…" number online comes from creator
blogs that copy each other.** Below, every claim carries a confidence tag:
**[Y]** = YouTube itself says so · **[S]** = a real study/survey with a method · **[C]** = consistent creator/industry consensus
(several independent sources) · **[F]** = folklore (one source, unverified — we don't build on it).

## 1. How YouTube decides who sees a Short
- **[Y]** The Shorts feed watches whether people shown your Short **choose to view it or swipe away** — Studio shows it as
  "Shown in feed" and **"How many chose to view" (viewed vs. swiped away)**. Then: average view duration, average
  percentage viewed, likes, and post-watch satisfaction surveys, plus each viewer's own history. Recommendations are
  pulled per viewer ("we follow the audience"), not pushed to subscribers. → The first second decides distribution.
- **[Y]** Since 31 March 2025 a Short's public "views" count **every start and every replay**; the old metric (watched long
  enough) lives on as **"engaged views"** (Advanced mode) and still drives monetisation. → Compare videos on engaged
  views, not views. A loop that gets replayed raises views and average % viewed.
- **[Y]** "Inauthentic content" (renamed from "repetitious content", 15 July 2025): mass-produced, template, near-identical
  narrated videos are not monetised. AI tools are allowed; the creator's own insight and variety are what count. → Our
  original research, scripts and hand-built scenes are the protection; never ship two videos that look like the same template.
- **[Y]** Custom Shorts thumbnails exist now (Partner Program; desktop rollout during 2025) but **the swipe feed shows the
  video itself, not the thumbnail** → frame 1 is the real thumbnail in the feed; the custom one matters in search, the
  channel grid and subscriptions (THUMBNAILS.md).

## 2. The numbers worth aiming at (read them in Studio 48 h+ after upload, ≥ 1,000 feed impressions)
| Metric | "Healthy" | "Strong" | Confidence |
|---|---|---|---|
| Viewed vs. swiped away (chose to view) | 60–70 % | 70–80 %+ | [C] — no official benchmark; sites disagree because some quote the swipe % |
| Average % viewed, 30–60 s Short | 60–70 % | 75 %+ ; > 100 % = people replay | [C] (~73 % is a widely repeated platform average from single datasets) |
| Retention graph | no cliff in 0–3 s; smooth slope | flat or rising at the end (replays) | [C] |
- **[S]** Paddy Galloway's 2023 study (5,400 Shorts, 33 channels, 3.3 B views): longer Shorts that **held** viewers won; Shorts
  with average view duration > 50 s averaged ~4.1 M views; "make your first second really punchy"; ~17 subs per 10k views.
  → Length is only good if it's held: our per-idea length rule (30–60 s, shortest that delivers) is right.
- **[S]** Loops: replays push average % viewed above 100 % (one animator went 97 % → 187 % with seamless loops). Music
  that doesn't loop cleanly breaks the effect → our unresolved score + hidden ending + loop into frame 1 is right.

## 3. Hooks — what is actually supported
- **[S]** Curiosity is an *information gap*: people seek information to close a specific, felt gap (Golman & Loewenstein,
  5 experiments, N = 2,361). A gap must be **specific** ("who was the naked young man in Mark 14?") — vague teasers don't
  create it — and it must be **closed** in the video (unpaid gaps destroy trust). Curiosity peaks at *moderate* novelty:
  a little knowledge + a clear unknown.
- **[S]** Faces, especially close-ups, attract attention first; on-screen text **helps** short-video virality rather than
  hurting it (arXiv TikTok virality study). Facial expression predicted viewership better than text sentiment in a
  163k-video TikTok analysis. → A readable face + a few words on frame 1.
- **[C]** Three hooks at once (the "hook stack"): the **picture**, the **spoken line** and the **on-screen text** state the
  same tension within ~1 s; first word ≤ 0.3 s; line 1 ≤ 15 words; a visual change by ~1.5 s. (Our §8A already.)
- **[C]** Most swipes happen in the first 1–3 s; Meta has said ~65 % of people who watch 3 s watch 10 s (secondhand).
- **[F] — not used:** "71 % decide in 3 s", "2.5 s clips = 35 % higher completion", "15 % higher retention with a human
  presenter". Unverified single sources.

## 4. Pacing, cuts and "scannability"
- **[C]** High-performing Shorts change the picture about every **1.5–3 s** (20–40 visual changes a minute); vendor analyses
  disagree on exact figures, and none is peer-reviewed. "Change" = a cut, punch-in, new element or action onset — not noise.
- **[C]** Rhythm matters more than raw speed: vary beat lengths (long-short-short-long); slow down on the one key
  reveal, speed up through set-up. Constant identical cuts feel mechanical; random cuts feel frantic.
- **[C]** The MrBeast production guide (leaked 2024; partly authenticated) treats the opening as the most important part:
  it must **prove the promise** of the title/thumbnail at once, and simple, exciting content goes early. Our Shorts version:
  show the subject + the stakes in the first second (sack1204 "show the city before the twist" rule).

## 5. Mute viewing and captions
- **[S]** Verizon Media / Publicis survey (2019, 5,616 US adults): **69 % watch video with sound off in public**, 25 % even
  in private; **80 % say they're more likely to watch to the end when captions are available**; 80 % of caption users
  aren't hard of hearing. (Often misquoted as "80 % more likely".)
- → Every word captioned (bold standard), names/dates/verses as short labels, and every idea SHOWN. qa_retention R7
  measures caption coverage during speech.
- **[C]** On-screen text must be readable in the time it's up: ~3–4 words per second of reading on a phone → a label of
  5 words needs ≥ 1.3 s; keep labels ≤ 5 words; one label at a time; big, high-contrast, out of the bottom 22 %.

## 6. Comments, likes, shares
- **[Y]** Likes and satisfaction surveys are named signals; comments are engagement the survey reflects.
- **[C]** One genuine, two-sided question in the pinned comment beats begging ("comment AMEN"); controversial questions
  bring comments by themselves if every side is stated fairly (our §8D). Reply to early comments in the first hour.

## 7. What this changes in our process (built 2026-12-06)
1. `tools/qa_retention.py final.mp4 words.json` — a 9-check scorecard (frame-1 motion and contrast, sound by 0.3 s,
   first change by 1.5 s, change cadence, rhythm variety, caption coverage during speech, hidden ending, loop
   similarity) with a 0–100 score. The canon video scored 97/100 (only the loop similarity was low).
2. `.claude/skills/apostolic-shorts/references/HOOKS.md` — the hook workshop: anatomy, banned openers, 4 tests, formulas,
   worked hooks for the next ideas, frame-1 recipes.
3. **The analytics loop (the only truly "proven for THIS channel" data):** 48–72 h after each upload, read viewed vs.
   swiped, average % viewed, engaged views and the retention graph's biggest drop, log them in docs/engagement_log.md,
   and change ONE thing next video. Ask the owner for these screenshots every time.

## Sources
- YouTube Help — Shorts analytics "Shown in feed" / "How many chose to view": https://support.google.com/youtube/answer/9314415
- YouTube view-count change (TechCrunch, 26 Mar 2025): https://techcrunch.com/2025/03/26/youtube-is-changing-how-youtube-shorts-views-are-counted
- Search Engine Journal on engaged views & monetisation: https://www.searchenginejournal.com/youtube-changes-shorts-view-counts-no-change-to-monetization/543005/
- YouTube monetisation policies (inauthentic content): https://support.google.com/youtube/answer/1311392
- Tubefilter on the 2026 inauthentic-content update: https://www.tubefilter.com/2026/07/13/youtube-inauthentic-content-monetization-policy-update/
- Custom Shorts thumbnails (YouTube blog): https://blog.youtube/news-and-events/making-thumbnails-easier-on-youtube/ · vidIQ guide: https://vidiq.com/blog/post/youtube-shorts-custom-thumbnails/
- Paddy Galloway, 3.3 B-view Shorts study (Apr 2023): https://x.com/PaddyG96/status/1646898356419981315
- vidIQ on looping Shorts: https://vidiq.com/blog/post/double-youtube-watch-time-looping-shorts
- Golman, Loewenstein et al. on information-gap curiosity (CMU): https://www.cmu.edu/dietrich/news/news-stories/2021/golman-click.html · paper: https://www.cmu.edu/dietrich/sds/docs/golman/the-demand-for__and-avoidance-of__information.pdf
- TikTok virality indicators (faces, text): https://arxiv.org/pdf/2111.02452
- Multimodal TikTok analysis (faces vs text): https://arxiv.org/abs/2601.15278
- Verizon Media / Publicis captions study: https://www.3playmedia.com/blog/verizon-media-and-publicis-media-find-viewers-want-captions/ · https://www.streamingmedia.com/Articles/News/Online-Video-News/80-of-Video-Caption-Users-Arent-Hearing-Impaired-Finds-Verizon-131860.aspx
- MrBeast production guide coverage: https://www.tubefilter.com/2024/09/17/mrbeast-internal-production-guide-leaked-key-points/ · https://simonwillison.net/2024/Sep/15/how-to-succeed-in-mrbeast-production/
- Benchmarks (creator consensus, treat as rough): https://1of10.com/blog/youtube-shorts-analytics/ · https://falconvid.ai/blog/youtube-shorts-viewed-vs-swiped-away · https://www.opus.pro/blog/ideal-youtube-shorts-length-format-retention · https://cutscore.io/blog/how-fast-should-i-cut-my-video
