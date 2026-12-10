# The first 2 seconds — why ~1 in 3 viewers swipe, and what to change (research, 2026-12-10)

Owner: *"on my past 4 posts my stayed to watch percentage was around 55–65 percent … find everything to add and everything to
avoid for the first 2 seconds … look at everything (visual, physical, depth, lighting, colours, script)."*
Confidence tags as in RETENTION_RESEARCH.md: **[Y]** YouTube/Google itself · **[S]** a study with a method · **[C]** consistent
creator/industry consensus · **[O]** our own measurements · **[F]** folklore (not built on).
Some primary pages (YouTube Help, Google's ABCD PDFs, YouTube blog, several vendor blogs) could not be opened from this cloud
session (network allowlist); their content is taken from search-result excerpts and other sites quoting them, marked as such.

---

## Part A — What our own videos show (measured, `tools/qa_first2s.py`, 2026-12-10)

Frame 0 (and 0.5 s / 1 s / 2 s) of the last seven Christian Shorts, rendered or extracted at full size:

| Video | Stayed % | Text on frame 0 | Frame-0 brightness (luma, 0–255) | What frame 0 shows |
|---|---|---|---|---|
| Canon | 64.0 | ✔ "CONSTANTINE CHOSE THE BIBLE?" (low, at ~68 %) + a 2nd caption block | 90 | small, frontal, centred emperor, neutral face, busy hall |
| Prayer | 63.3 | ✘ none | **54** (FAIL) | Christ small at a rock, moonlit night blue, calm face |
| War | 64.5 | ✘ none | 63 | four people in a night group shot; the sword stroke is hard to read |
| Trinity | – | ✘ none | 156 | Christ's face at the bottom edge of a washed-out pale sky, low contrast |
| Moment | – | ✘ none | 55 | the thief's neutral face against a dark city |
| Joseph | – | ✘ none | 73 | Joseph's face, **eyes closed**, dim brown, cut off at the forehead |

What the stills say, in plain words:
1. **On 6 of 7, nothing tells the viewer the hook in the moment they decide.** Captions are word-by-word, so during the first
   second the screen shows fragments: "PROBABLY" · "HEARD" · "WHO RAISED" · "NO" · "MAN'S EAR" · "IS GOD". The full line
   (the actual curiosity gap) is only readable at ~2–3 s — after most swipers are gone.
2. **Dark or washed frames.** Three of the openings are night-blue murk (luma 54–63); one is a pale sky with little contrast.
3. **The "storybook default" frame:** eye level, frontal, centred, calm/neutral face, flat even light, often a resting pose
   or eyes closed. It is calm and pretty, but it says "nothing is happening" and can read as a children's Bible cartoon.
4. **Late key words.** The word that creates the gap lands late: Joseph "never speaks" at 1.8–2.6 s; Trinity "who's talking
   to Him" at 1.8–3 s; Canon's key word "Constantine" at 1.2–2.0 s after "You've probably heard".
5. **The opener FAMILY changed every video (cold open, myth smash, shocking claim, overheard line…) but the number didn't:
   63.3 · 64.0 · 64.5.** So the loss comes from something every video shares — the execution of frame 0 and the first second —
   not from the type of hook. That is what this research targets.

---

## Part B — What the evidence says

### B1. The decision is made in well under 2 seconds, mostly from the picture
- **[Y via quotes]** YouTube's metric "How many chose to view" = the % of feed showings where the viewer viewed instead of
  swiping away (YouTube Help 9314415, quoted by several analytics sites). The feed shows the video itself, not the
  thumbnail, so **frame 1 is the thumbnail** in the feed.
- **[C, data]** Paddy Galloway's 3.3 B-view Shorts study: Shorts **under 60 % "viewed vs swiped" rarely performed well**;
  the best sat around 70–90 % (the 70–90 band is second-hand). His advice: *"make your first second really punchy… treat
  your intro like a thumbnail."* → Our 55–65 % sits right at his "rarely performs" line.
- **[Y quote]** Jenny Hoyos (YouTube blog interview with the Shorts product lead): *"you have one second to hook someone,
  especially on Shorts"*; her openings must make the premise understood **with the sound off**.
- **[S]** People judge a picture's appeal in 17–50 ms, and those snap judgments match their slower ones (Lindgaard 2006;
  Tuch et al. 2012, Google Research). **Low visual complexity and a familiar, "prototypical" layout win at that speed.**
- **[S]** Facebook IQ / Fors Marsh: 0.25 s of exposure is enough for significant recall of mobile feed content; people spend
  ~1.7 s per item in a mobile feed.
- **[S]** Micro-video recommendation research (AAAI 2025, skip behaviours) finds skips cluster in the first seconds; the
  feed treats quick skips as a strong negative signal.

### B2. The picture on frame 0
- **Tight framing [Y + S].** Google's ABCDs (built from Google/Kantar/Ipsos ad testing) put **tight framing** first under
  "Attract", and Google's open-source ABCD detector defines it for 9:16 as a **subject filling ≥ 60 % of the frame**
  (close-up 60–80 %, ECU > 80 %, medium 30–59 %); its general rule credits a face or key object covering **≥ 30 %** of the
  screen, and gives a bonus when the tight framing is **in the first 3 s**. Faces in the first 5 s are a scored feature.
- **Faces and direct gaze [S].** A face that **suddenly makes eye contact** captures attention faster (Böckler et al. 2014),
  and the effect is strongest when eye contact comes **with a sudden movement of the face**. Direct-gaze faces reach
  awareness faster than averted gaze. The ABCD detector gives a bonus for direct address **in the first 2 s**. TikTok virality
  research: close-up faces with little text are among the virality indicators (arXiv 2111.02452). Caveat: effect sizes vary
  by task; cartoon faces are less studied than photos — a clear, readable face is what matters.
- **Emotion, not neutrality [S, mixed].** Emotional faces are found a little faster than neutral ones on average, but which
  emotion wins is mixed (a meta-analysis finds only modest effects). Use: a visible, readable emotion that fits the line —
  never a blank resting face. (Holy figures: the reverence guard decides which emotion.)
- **Motion onset, toward the viewer [S].** New motion and **looming** (growing, approaching) capture attention; receding
  motion did not in Franconeri & Simons 2003 (later work: onset is what matters most). → Frame 0 already moving, camera
  **pushing in**, never a pull-back reveal as the first move.
- **Surprise [S].** Gaze goes to what is *surprising* — 72 % of gaze shifts in TV/video went to locations more surprising
  than average (Itti & Baldi, Bayesian surprise). One thing on frame 0 should break expectation (an impossible image, an
  odd detail, an action mid-way).
- **Low complexity [S].** One subject, one light, one idea. Crowds, wide sets and busy halls fail the 50 ms test.
- **Brightness and colour [S, mixed → our measure].** Studies disagree on brightness/saturation for likes (some find mid-range
  best, some find too bright/saturated hurts); luminance that is too low reduces likes. What is robust for a 0.25 s glance is
  **value contrast between the subject and its surroundings** and a frame that is not dark overall. Our own frames: the
  three lowest-luma openings are all night scenes. → rule of thumb: frame-0 mean luma ≥ 75, focal subject the brightest
  thing, one vivid colour on the subject, muted surroundings.
- **[C]** Kallaway: a hook has a **visual hook, a text hook and a spoken hook** (plus sound), all on ONE topic and ONE question;
  hook text **3–5 words**; viewers process *picture → sound → picture* to confirm. Visual hooks dominate.

### B3. Words on screen in the first second
- **[S]** 69 % of people watch with sound off in public (Verizon/Publicis 2019); YouTube says most of its audience watches
  with sound on (2016) — both groups exist. The mute viewer must get the hook from the picture + text alone.
- **[Y]** Google's 5-second test: "use title cards that work with the sound off"; ABCD scores text that **matches what is
  said**.
- **[C]** Hook text 3–5 (max 7) words, shown as ONE readable unit while the decision is made; reading speed on a phone
  ≈ 3–4 words/s. Word-by-word captions are good AFTER the hook, but alone they show fragments in second one.
- → Our fix: a **Headline** — the whole hook (or its 3–7-word core) on screen from frame 0, with each word lighting up as it is
  spoken (sound and text match), then handing off to normal captions at the 2–2.8 s cut.

### B4. The first sound and the first words
- **[S]** Abrupt sound onsets and rising (looming) sounds pull attention; rising-intensity cues hold attention longer than
  steady or falling ones (Neuhoff; Bach et al.). → a real sound ON frame 0, no fade-up; a short rise INTO the first word works.
- **[Y]** ABCD detector: speech that starts in the first 3 s gets a bonus; clarity is scored.
- **[S]** Negative/tension words raise clicks in randomized headline tests (Robertson et al. 2023, 105k Upworthy headlines;
  sadness words raise it, fear words lower it). → honest tension words ("never", "no", "killed", "didn't", "wrong") early in
  line 1 — never fake fear.
- **[S]** Curiosity is an information gap that must be **specific** and closable (Loewenstein; Golman & Loewenstein); peaks
  when the viewer half-knows the topic (Kang 2009). → the *key word* of the gap should be heard by ~1.0–1.2 s.
- **[S, mixed]** Confident voices vary pitch and volume and speak a bit faster; raw speed alone is mixed. → line 1 delivered
  with energy (a lift on the key word), not a soft audiobook start.

### B5. What is NOT established (don't build on it)
- **[F]** "71 % decide in 3 s", "63 % of top TikTok ads hook in 3 s", "text + speech doubles watch time", any single magic %.
- No official YouTube benchmark for "viewed vs swiped"; YouTube's Test & Compare does not cover Shorts, so **our own
  before/after log is the only proof** for this channel (Part D).

---

## Part C — What changes (summary; the working rules are in `.claude/skills/swipe-stopper/references/FIRST_2_SECONDS.md`)
1. **Headline layer** from frame 0 (the whole hook, 3–7 words, upper-middle, karaoke-lit as spoken) → `src/engine/HookHeadline.tsx`.
2. **Frame 0 must pass the thumbnail test** (THUMBNAILS.md §4): one big lit subject, eyes to the lens or locked on the action,
   readable at 180 px wide, strong value contrast — plus the brightness/contrast floor.
3. **Eye contact + motion onset** in the first 3–6 frames (eyes already open; head turning INTO the lens; camera pushing in).
4. **Front-load the key word** of line 1 (heard by ~1.0–1.2 s); no soft starts ("You've probably heard…", "The man who…").
5. **No dark, washed, wide, crowded or resting frame 0**; night scenes get a strong motivated key on the subject.
6. **Measure every opening** with `tools/qa_first2s.py` (wired into `qa_all.py`), and log the frame-0 numbers next to the
   Stayed % so we learn which of these moves the number.

## Part D — The experiment (how we will know)
Baseline: 63.3 / 64.0 / 64.5 % (+ the owner's "55–65 %" on the last four). For the next 3–4 videos apply ALL of Part C at once
(the shared factor is what we're testing), log frame-0 metrics + Stayed % in `docs/opener_log.md`, read the number 48–72 h
after upload with ≥ 1,000 "shown in feed". If it rises above ~68 %, keep everything and start testing pieces one at a time;
if not, the next suspects are the topic framing and the art style read at 0.25 s (test a more cinematic frame 0 next).

## Sources
- Paddy Galloway Shorts study thread: https://threadreaderapp.com/thread/1646898356419981315.html · summary: https://vidiq.com/blog/post/get-more-views-youtube-shorts/
- YouTube Shorts deep dive (Todd Sherman + Jenny Hoyos): https://blog.youtube/creator-and-artist-stories/youtube-shorts-deep-dive/ (quoted via https://tinymedialab.com/jenny-hoyos-youtube-shorts-storytelling-case-study/)
- YouTube Help, Shorts analytics: https://support.google.com/youtube/answer/9314415 (quoted via https://www.tubeanalytics.net/blog/youtube-shorts-analytics-guide-2026)
- Google ABCD detector (feature definitions): https://github.com/google-marketing-solutions/abcds-detector · ABCD help: https://support.google.com/google-ads/answer/14783551 · playbook: https://www.thinkwithgoogle.com/_qs/documents/8472/ABCD_Complete_V7b_HR_1.pdf
- Lindgaard 2006 (Nature news): https://www.nature.com/news/2006/060109/full/news060109-13.html · Tuch et al. 2012: https://research.google/pubs/pub38315/
- Facebook IQ, feed attention: https://www.facebook.com/business/news/insights/capturing-attention-feed-video-creative
- Skip behaviours in micro-video (AAAI 2025): https://arxiv.org/html/2504.03107
- Böckler et al. 2014, catching eyes: https://www.psychologie.uni-wuerzburg.de/fileadmin/06020331/2018/Publikationen/Boeckler_etal_2014_PsychSci_CatchingEyes.pdf · direct gaze + motion: https://link.springer.com/10.3758/s13414-021-02382-2
- TikTok virality indicators (faces, text): https://arxiv.org/pdf/2111.02452
- Emotional faces in visual search: https://pmc.ncbi.nlm.nih.gov/articles/PMC8039508
- Franconeri & Simons 2003, looming: https://visualcognition.psych.northwestern.edu/publications/FranconeriSimons_Motion.pdf
- Itti & Baldi, Bayesian surprise: https://proceedings.neurips.cc/paper_files/paper/2005/file/0172d289da48c48de8c5ebf3de9f7ee1-Paper.pdf · https://pmc.ncbi.nlm.nih.gov/articles/PMC2860069
- Image colour/brightness and likes: https://www.fastcompany.com/90714262/want-more-instagram-likes-marketing-scholars-have-discovered-a-formula-for-the-perfect-image · https://doi.org/10.1080/17543266.2026.2708241
- Kallaway hook framework (summaries): https://recapio.com/digest/how-to-create-a-killer-hook-impossible-to-skip-by-kallaway · https://sozai.app/transcript/create-killer-hook-impossible-skip/
- Looming sounds and attention: https://pmc.ncbi.nlm.nih.gov/articles/PMC6345893 · https://link.springer.com/content/pdf/10.3758/s13414-016-1201-9.pdf
- Negativity in headlines (Robertson et al. 2023): https://www.nature.com/articles/s41562-023-01538-4
- Voice and persuasion: https://pubmed.ncbi.nlm.nih.gov/31192632/ · https://link.springer.com/article/10.1007/s10919-024-00477-6
- Mute viewing (Verizon/Publicis): https://www.3playmedia.com/blog/verizon-media-and-publicis-media-find-viewers-want-captions/
