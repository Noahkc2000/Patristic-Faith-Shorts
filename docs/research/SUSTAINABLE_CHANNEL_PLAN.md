# Sustainable Channel Plan — effort, originality, the "repetitive content" flag, and making a living

Research pass 4 (2026-12-11). Owner asked: how does YouTube reward effort, how do channels get flagged as repetitive or spam,
how do we stay unique every time, what do big animation channels do, and is this realistically a full-time living?
Sources at the end. "Official" = YouTube's own pages; everything else is labelled as an estimate or a third-party claim.

---

## 1. The short answer

1. **There is no hidden "effort bonus".** YouTube's recommendation system follows the *audience*, not the effort
   (Rene Ritchie, YouTube's creator liaison: "replace the word algorithm with the word audience"). Effort pays only when
   viewers can **feel** it: they keep watching, rewatch, like, share, comment, subscribe, and score the video highly in
   YouTube's satisfaction surveys ("valued watch time"). So effort has to be *visible on screen and in the story*.
2. **The real danger is not "spam", it is "inauthentic / mass-produced" content** (YouTube renamed "repetitious content"
   to "inauthentic content" on 15 July 2025). It is judged on the **whole channel**, not on one video.
3. **Our Christian channel is low risk.** Every video is a different, researched story or argument with its own script,
   scenes and sources. Reusing our own code, characters, rig and style is explicitly fine.
4. **The Stickman channel has one real risk:** the fixed "Calm Voice, Loud Picture" format (Clock + Decisions +
   Receipts + Fork in every video) could look like "a highly similar storyline template" if the stories start to feel
   the same. The fix is below (§4).
5. **Shorts alone will not pay a living.** Shorts ads pay roughly $0.03–0.07 per 1,000 views (third-party estimates),
   and from **1 Feb 2027 only channels with 10 million Shorts views in 90 days share in Shorts ad money at all**
   (official). A living needs **long-form videos + direct support (patrons/memberships) + sponsors + products**. That is
   how every sustainable animation channel we found does it (§6). It *is* realistic, but on a 2–4 year horizon, not months.

---

## 2. What YouTube officially says (YPP channel monetization policies, read in full)

Your content must:
- "Be your original creation."
- "Not be mass-produced, generic, repetitive, or manipulative. It should be made for the enjoyment or education of
  viewers, rather than for the sole purpose of getting views."

Reviewers look at the channel as a whole: **main theme, most viewed videos, newest videos, the biggest share of watch
time, metadata (titles, thumbnails, descriptions) and the About section.**

**Generic or repetitive content** = content that "looks like it's made with a template, or that may feel repetitive to
viewers after watching several videos in a row".

| ALLOWED (official examples) | NOT ALLOWED (official examples) |
|---|---|
| The same intro and outro, as long as the bulk of each video is different | Low educational value, minimal variation between videos |
| A series following the same characters, **if each video has a distinct storyline, focus or concept** | Characters "put in the same situation over and over again with the same outcome" (a storyline template) |
| Using AI or tools, if "the final product … demonstrate[s] your creative vision" and the narrative is unique and well researched | Image slideshows or scrolling text with little or no narrative |
| Reused clips **with significant commentary or changes** | AI content made from generic templates without the creator's own insight; emotionally manipulative templates; content with no narrative arc |

**Shorts originality (Oct 2025, YouTube via Search Engine Journal):** Shorts recommendations now prefer original Shorts
and cut the reach of reposts. NOT enough to count as original: "VO descriptions of what's happening on screen, minor
technical edits, or template-based bulk changes." — We never repost others' clips, so this mainly tells us: **never
mass-produce near-identical Shorts.**

**AI disclosure (official help page + May 2026 label update):**
- No disclosure needed for **non-realistic / animated** content, for **cloning your own voice** for voice-overs, or for
  minor edits.
- Disclosure IS listed for **"AI generated music"**. → **Our story score is made with ElevenLabs Music, so tick the
  "AI use / altered or synthetic" box in YouTube Studio for every video with the score.** For animated videos the label
  only shows in the expanded description, and YouTube says "a disclosure label alone does not change how a video is
  recommended or whether it's eligible to earn money." Cost: nothing. Risk of not ticking it: YouTube can auto-label
  and may penalise channels that repeatedly fail to disclose.
- The Marcus narrator (an ElevenLabs stock voice) is not your own clone. YouTube's list doesn't name narrator voices
  either way; since the box is ticked anyway for the music, that covers it. The Stickman channel narrator is the owner's
  own clone = no disclosure needed for the voice (still tick it if that video uses AI music).

---

## 3. How effort actually turns into reach (what the system measures)

From YouTube staff interviews (Ritchie, Beaupré, Sherman) — weights are not published:
- **Viewed vs swiped** (Shorts): did people choose to watch? → our first-2-seconds work.
- **Watch time + % viewed + rewatches** → retention-script, loops.
- **Satisfaction**: survey ratings (1–5 stars), likes, shares, comments, "not interested", subscribe-after-watching.
  YouTube: "We don't want to just assume that all time is valuable." A video people *feel good about having watched* is
  pushed further than one they were tricked into finishing. **This is where the reverent, honest, well-sourced style is
  an advantage, not a handicap.**
- **Fresh angles beat copies.** Ritchie: bring new formats and angles; cliffhangers and series are under-used.
- **Don't** delete and re-upload, chase a magic upload time, or post filler to hit a schedule ("quality over quantity").

So "effort the algorithm can see" = effort that shows up as: a stronger first frame, a clearer story, a payoff people
rewatch, a fact they share, a question they want to answer in the comments.

---

## 4. Staying unique every time (our anti-template rules)

The Christian channel already varies a lot. Make it deliberate and checkable:

**Christian channel — the "different every time" checklist (run at script stage):**
1. **Different question.** One video = one distinct question/story. Never two videos in a row on the same topic family
   (e.g. two "Why doesn't God…?" in a row). Check `docs/engagement_log.md`.
2. **Different opener family** (`tools/pick_opener.py` already enforces: never the last 2, ≤ 2 of the last 6).
3. **Different structure and ending device** (ENGAGEMENT_TOOLBOX; the /engage step already lists the last video's).
4. **Different place + palette.** A new set or a clearly different lighting/time of day from the previous video.
5. **A detail only research could find** — one fact, source or picture most viewers have never seen (the channel's
   signature). If the script could be written from a Wikipedia summary, it is not ready.
6. **The owner's perspective is said out loud** — the one plain message line in the owner's own conviction (Orthodox in
   substance, never labelled). This is the "creator's insight" YouTube's policy asks for.
7. **Sources shown** — Scripture on screen + the source list in the pinned comment (and description line).
8. **Same intro/outro/brand look is fine** — the *bulk* (story, scenes, argument) must be new.

**Stickman channel — keep the signatures, vary the story shape:**
- The five signatures are a *style*, not a plot. Each video must have a **distinct storyline and outcome** (policy).
- Rotate: the Clock type (time, money, fuel, distance…), the loop type, the metaphor, the number of decisions (3–5),
  the outcome type (survival / absurd failure / wrong person right / accidental success), the era and place.
- Never two videos in a row with the same outcome type or the same era. Log it (storyteller §11 already logs Clock,
  loop, metaphor, Fork — add **outcome type** and **era**).
- Every 4th–5th video, consider breaking one signature on purpose (no Receipts, or a Clock that runs *up*) so the
  channel never reads as a machine.

---

## 5. What the big, lasting animation channels do

| Channel | What they do that we can learn from | Numbers (source quality) |
|---|---|---|
| **Kurzgesagt** | Research is the product: a research team, outside experts on each video, a 15–50 page **source document linked in every description**; a fixed, instantly recognisable art style + colour system; one big question per video; long-form first; income from ads + Patreon + their own shop + licensing. | ~1,200 hours per video (their own 2020 video); team of ~70 (Forbes 2024) |
| **BibleProject** | Christian animation at the highest level: a consistent visual style, **themed series** (book overviews, word studies, themes) so viewers binge; everything free; funded entirely by supporters (nonprofit). Shows the donor model works for Christian animation. | ~$23M revenue 2023 (Wikipedia, from filings); most monthly gifts under $20 |
| **Coffee and Bible Time** | Mid-size Christian channel: sells sponsor integrations (incl. in Shorts) with faith-friendly brands. | ~380K subs |
| **Faith-app sponsors (e.g. Hallow)** | Actively sponsor Christian YouTubers. | ~180–200 tracked deals (SponsorRadar, third-party) |
| **Red Lamb Stories** (warning + model) | Lost YouTube monetization; survived through Patreon + Sunday-school / homeschool curriculum built on its episodes. Lesson: **never depend on YouTube ads alone.** | — |

What they share — the "1-million-subscriber look and feel":
1. **One recognisable look** you can identify from one frame with the sound off (we have it: storybook rig + painted
   3D sets; keep tightening it, never chase trends that break it).
2. **A promise the viewer can repeat in one sentence.** Ours: *"Hard questions about the faith, answered from Scripture
   and history — animated."* Put it on the banner, About section and channel trailer.
3. **Series, not one-offs.** Named, repeatable series with distinct episodes (allowed by policy; boosts binge-watching).
4. **Visible research** (source sheets) — builds trust and shares.
5. **Long-form as the home; Shorts as the front door.**
6. **Income from viewers who love the work** (patrons, members, products), with ads as a bonus.
7. **A steady, sustainable pace** — they publish what they can make *well*, not daily.

---

## 6. The money, honestly

| Income stream | Realistic for us | Notes |
|---|---|---|
| Shorts ads | **Small.** ~$0.03–0.07 per 1,000 views (estimates). 10M Shorts views ≈ a few hundred dollars. From 1 Feb 2027: zero unless ≥ 10M Shorts views in the last 90 days (official). | Shorts = discovery, not income |
| Long-form ads | ~$2–10+ per 1,000 views (estimates; faith/education often mid-range). 35–100× Shorts. | Needs long-form videos |
| YPP entry | Today: 1,000 subs + 4,000 watch hours, or 10M Shorts views in 90 days. **From 1 Feb 2027 (new applicants): 8,000 hours / 365 days or 20M Shorts views / 90 days.** | Fan-funding tools (memberships, Super Thanks) unlocked earlier: 500 subs + 3 uploads in 90 days + 3,000 hours or 3M Shorts views |
| Patreon / memberships | **The most reliable.** Christian viewers support mission-driven work (BibleProject, Red Lamb). | Offer: early access, source PDFs, behind-the-scenes, a name in credits, a monthly Q&A video |
| Sponsors | Faith apps (prayer/Bible apps), Bible publishers, Christian books/courses. Typically from ~10–50K engaged subs. | Only sponsors the owner would personally recommend; always disclosed |
| Products | Study guides / small-group sheets per video, church & homeschool licences, prints of scenes, kids' colouring pages of our characters. | We already have every asset; a sheet per video is cheap to make |
| Licensing | Churches, schools and ministries paying to show the animations. | Later, once there's a library |

**Is it sustainable?** Yes, but only as a **long-form + Shorts + direct-support** channel, and only over years:
- Shorts-only, ad-only: **not a living**, especially after Feb 2027.
- Shorts subscribers convert badly to long-form (research on 18,000 channels: Shorts-gained subs watch long-form far
  less), so the bridge has to be built on purpose: every Short links a related long video, a pinned comment points to
  it, and some Shorts are deliberately the "first chapter" of a long video.
- A realistic path: year 1 build the library + audience with Shorts and start monthly long-form; open Patreon early
  (small, honest tiers); sponsors once views are steady; products as they're easy to make. Full-time income usually
  takes 2–4 years of consistent quality — and many channels never get there. The ones that do have a clear promise,
  a recognisable look, depth, and income that doesn't depend on one thing.

---

## 7. What to start doing (the list)

**This week (cheap, no new tools):**
1. **Tick "AI use / altered or synthetic content"** in YouTube Studio on every upload that uses the ElevenLabs score.
2. Rewrite the channel **About + banner line** to the one-sentence promise (§5.2).
3. Every Short: **Related Video link** to the best matching long video/Short; pinned comment with the source list and
   the comment question (already our habit).
4. Make 2–3 **playlists = series** ("Hard Questions", "Verses Quoted Wrong", "Early Church Mysteries").

**This month:**
5. **First long-form video** (6–12 min): expand the best-performing Short into the full story/argument, same style.
   Then one long-form a month, each with 2–4 Shorts cut from or teasing it.
6. **Source sheet** for each long video (a short PDF/page: verses, Fathers, historians) linked in the description.
7. **Patreon** (or YouTube memberships once eligible): 2–3 honest tiers.

**Ongoing:**
8. Run the "different every time" checklist (§4) in /engage; Stickman logs outcome type + era.
9. One change per video, read the numbers with `tools/diagnose_retention.py` (pass 3).
10. Sponsors and study-guide products once views are steady.

**Never:** buy views/subs, delete and re-upload, post filler to hit a schedule, clickbait the hook, chase a trend that
breaks the style, or depend on Shorts ad money.

---

## Sources
- YouTube Help — YPP channel monetization policies: https://support.google.com/youtube/answer/1311392
- YouTube Help — Disclosing AI-generated content: https://support.google.com/youtube/answer/14328491
- YouTube Blog — Improving AI labels: https://blog.youtube/news-and-events/improving-ai-labels-viewers-creators/
- YouTube Blog — YPP updates for 2027: https://blog.youtube/news-and-events/youtube-partner-program-updates-2027-new-opportunities-earn/
- Tubefilter — 2027 Shorts ad eligibility: https://www.tubefilter.com/2026/08/10/youtube-partner-program-ad-eligibility-requirements-shorts/
- vidIQ — YPP changes 2027: https://vidiq.com/blog/post/youtube-partner-program-changes-2027/
- Cartoon Brew — Shorts monetization rule changes: https://cartoonbrew.com/shorts/youtube-shorts-monetization-rule-changes-265682.html
- Search Engine Journal — Original Shorts vs reposts: https://www.searchenginejournal.com/youtube-original-shorts-reposted-clips-reach/591774/
- Search Engine Journal — Ritchie on the algorithm: https://www.searchenginejournal.com/youtube-algorithm-insights-from-creator-liaison-renee-ritchie/493901/
- Tubefilter — Ritchie Shorts FAQs: https://www.tubefilter.com/2024/08/26/rene-ritchie-shorts-creator-faqs/
- PPC Land — subscribers skip most uploads (Sherman): https://ppc.land/subscribers-skip-90-of-uploads-in-their-feed-youtube-director-says/
- OutlierKit — satisfaction signals: https://outlierkit.com/resources/youtube-viewer-satisfaction-algorithm-2026/
- vidIQ — reused content guide: https://vidiq.com/blog/post/youtube-reused-content-policy-guide/
- ChannelTerminated — inauthentic content: https://channelterminated.com/demonetized/inauthentic-content/
- VidPal — Shorts RPM: https://www.vidpal.ai/blog/youtube-shorts-rpm-how-much-do-shorts-pay-2026
- Fluxnote — Shorts vs long-form RPM: https://fluxnote.io/guides/youtube-shorts-vs-long-form-rpm
- AIR — Shorts and long-form growth, 18,000 channels: https://air.io/en/audience-growth/do-youtube-shorts-help-your-long-form-videos-grow-data-from-18000-channels
- Kurzgesagt case study: https://becomeviral.com/blog/kurzgesagt-case-study
- "How to make a Kurzgesagt video in 1200 hours" (transcript): https://www.lingq.com/en/learn-english-online/courses/689474/how-to-make-a-kurzgesagt-video-in-120-4887128/
- BibleProject (Wikipedia): https://en.wikipedia.org/wiki/BibleProject · Give page: https://bibleproject.com/give/
- SponsorRadar — Hallow: https://sponsorradar.com/brands/hallow · Hallow partnership philosophy: https://hallow.com/blog/our-partnership-philosophy/
- Coffee and Bible Time — partner with us: https://coffeeandbibletime.com/partner-with-us/
- Red Lamb Stories (Patreon): https://www.patreon.com/redlambstories/about
