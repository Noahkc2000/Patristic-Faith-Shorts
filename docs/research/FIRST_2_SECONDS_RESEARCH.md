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


## Part E — Sources read in full after the network was opened (2026-12-10, second pass)

The first pass worked from search excerpts because YouTube's blog, Google's help pages, Think with Google and three
vendor blogs were blocked. They were read in full on the second pass. **Nothing in them contradicts Parts A–D**; they add
the points below. Tags as before: [Y] = YouTube/Google first-party, [O] = practitioner opinion, [V] = vendor claim, no method.

| # | Finding | Source | Tag | What we do with it |
|---|---|---|---|---|
| E1 | "Stayed to watch" = "the percentage of times viewers stayed to watch past the **initial seconds** of a Short." Engaged views, average view duration and average % viewed are all computed **only from people who stayed** — so a swipe never lowers average % viewed, and a strong hook can make average % viewed look worse (more marginal viewers stay). YouTube doesn't publish how many seconds count. | YouTube Help 12220281 | Y | Judge the first 2 s by Stayed %, the body by average % viewed — never the body by Stayed %. |
| E2 | Google's Shorts ABCDs: "Announce yourself with audio", "**Be unavoidable**", "**Use tight framing** for ease of viewing", "**Focus on your main subject**", "Anchor with **supers**", "Coordinate how sight and sound represent [it]" (see & say). Core ABCDs: "**Jump in**: get to the heart of the story faster … tight framing to drop viewers in", "Audio and supers support the story … **Avoid competing elements**", "Keep visuals **bright and high-contrast**". | Google Shorts ABCDs + Core ABCDs one-sheeters | Y | Matches the thumbnail test (§2) and the one-text-system rule. "Avoid competing elements" = no second text block, no second subject in the first second. |
| E3 | ABCD tick list (Ipsos n = 5,000 ads; Kantar > 15,000 ads with facial coding): "Use tight framing on the subject", "**Aim for 2+ shots in the first 5 seconds**", "**If people appear in your video, open with them on screen** … have them **address your audience directly**" ("Faces attract immediate attention, heighten emotional motivation"), "Use stunning, delightful, **unexpected** … imagery" (links to longer view times), "**large-type supers, brightness and contrast** … visible on a small screen", 95 % of YouTube is watched sound-on. | Google "ABCD Complete" playbook | Y (ads, not organic Shorts) | Confirms: face on frame 0, eye contact, surprise, the 2.0–2.8 s cut (= 2+ shots in 5 s), big headline. Ads ≠ organic Shorts, so treat as strong support, not proof. |
| E4 | Jenny Hoyos with the Shorts product lead: "**I really do think you have one second to hook someone**"; her formula **shock → intrigue → satisfy**; Shorts are "bits" that tell one mini-story; thumbnails matter little for the feed ("99.9 % of the views are coming from the Shorts feed"). | YouTube Blog, Jan 2025 | Y/O | Frame 0 is the real thumbnail. Shock = the frame-0 image, intrigue = line 1–2 gap, satisfy = the payoff. |
| E5 | Creators' openers: "**I start in the middle of the action** so people want to follow all the way through" (Chewkz); start with a question, a surprising fact or a visually captivating moment; "make it clear what your video is about early on, so viewers aren't confused"; "a flashy intro … is not the star — let them see you, or your great content, first". | YouTube Blog (2011, 2014, 2022, 2025) | Y/O | Cold-open execution; no title/brand intro; the topic must be clear by ~2 s (the headline does this). |
| E6 | Captions/text: "Shorts are often watched without sound, so captions are essential. Use text overlays to highlight key points." | YouTube Blog, Apr 2025 | Y | Headline + captions. (Google says 95 % sound-on for YouTube overall; the feed's first second is still often muted — design for both.) |
| E7 | **Interactive stickers (2026):** Poll, **Quiz** ("Which of these is actually a total myth?"), Q&A and "Add Yours" stickers on Shorts — "keep them on your video a few seconds longer". | YouTube Blog, Jul 2026 | Y | NEW for us: a Quiz sticker fits myth-smash / wrong-answer videos (added to the engagement toolbox as an option; it is added in the YouTube app at upload, not in the render). |
| E8 | Typical Short curve: 100 % → ~75 % at 3 s → ~60 % at 15 s → ~45 % at 30 s; "20–35 % gone before second 3"; a second cliff near ~30 s "when the payoff looks too far away"; 40–60 s Shorts need "a double hook, one at second 0 and another near second 15"; every 0.3 s of dead pause costs; a clean loop turns replays into free watch time. | FalconVid blog | V | Our numbers fit (55–65 % stayed). We already have the re-hook at 35–60 %; ADD a small "second hook" near 12–18 s for 40–55 s videos (retention-script §2). |
| E9 | "Low Stayed to watch: the opening loses people. Start on the action, put words on screen in the first second, cut any lead-in. High Stayed to watch, low average % viewed: the hook works, the middle doesn't." Views now count from the first frame (Mar 2025 for Shorts; Aug 2026 for all formats); engaged views and earnings don't. | RipClip guide (Nov 2026) | O | Same diagnosis as Part A. Use engaged views, not public views, to judge a video. |

Still not reachable: `www.versely.studio` (only `versely.studio` was allowed) and two Think with Google pages that now
redirect to `business.google.com`. Their search excerpts are in Part B; nothing important depends on them.


## Part F — Audience fit and the first-frame look (second pass, 2026-12-10)

| # | Finding | Source | Tag | What we do with it |
|---|---|---|---|---|
| F1 | "The audience is the algorithm." Shorts are recommended by learning which viewers keep watching; a new Short may get a few hundred/thousand views then stall "as the system looks for the right audience"; there is no magic length; don't delete and re-post a Short to make it take off (can be treated as spam). | Todd Sherman (YouTube Shorts lead) via Search Engine Journal and TechCrunch, Aug 2023 | Y (reported) | Stayed % depends on who sees it → the topic must read on mute from frame 0 (`AUDIENCE_FIT.md`). Judge after ≥ 1,000 impressions. |
| F2 | Galloway (33 channels, 5,400 Shorts; Shorts with a longer average view duration got far more views): < 60 % viewed-vs-swiped rarely performs; 70–90 % = strong; "treat your intro like a thumbnail"; his own caveat: true for his sample, may not be for yours. | Galloway thread 2023 (secondary reports) | O | Target ≥ 68–70 %. Our own history is the baseline. |
| F3 | Seed-audience testing, "state your topic in the first seconds so the feed can match viewers", niche consistency (viewers predict what they'll get), a few specific hashtags. | vidIQ, Buffer, others (vendors, 2025–26) | V/O | Consistent across sources, unproven in detail → AUDIENCE_FIT rules 1–5. |
| F4 | In 500 outlier LONG-FORM thumbnails (videos ≥ 2 min — not Shorts), a human face was the most common trait (69 %, 80 % in the top 50), usually about a third of the frame with the text on the side opposite the face; exaggerated expressions only ~5 %. A 300 K-video analysis (1of10) found faces ≈ no advantage overall, better or worse by niche, multiple faces best. | vidIQ research 2026; Search Engine Journal | V (correlational) | Faces help in story niches; a clear GENUINE emotion, not cartoon shock (fits the reverence guard). |
| F5 | Webcam eye-tracking (n = 40): a CENTRED main subject held attention better than a moving/off-centre one. | RealEye 2025 | O (small study) | Centre is fine on frame 0 (x 35–60 %); get variety from angle, light and emotion. Corrects our "not centred" wording. |
| F6 | Eye-tracking of Gen-Z TikTok ads (n = 20): on-screen TEXT was more often the first fixation than human faces; a "critical three-second threshold". | Giuzio, MSc thesis, Univ. Twente 2025 | O (small) | The headline is usually read first → place it next to the face so the eye hops text → face. |
| F7 | Animation staging/appeal: an idea must be "clearly understood"; the silhouette test (fill the pose black — does it still read?); hard-to-read or complicated designs lack appeal; avoid perfect symmetry. | Lasseter 1987 / Thomas & Johnston via course notes | C | Silhouette test added to the frame-0 test (item 11); avoid flat symmetric poses on frame 0. |

Not found: any study that directly ties first-frame face SIZE to swipe rate. The "≥ 30 % of the frame" rule rests on
Google's tight-framing guidance (Part E E2–E3), not on a swipe experiment — our own before/after numbers will tell.

Sources (Part F):
- Search Engine Journal — YouTube explains how the Shorts algorithm works: https://www.searchenginejournal.com/youtube-explains-how-shorts-algorithm-works/494953/
- TechCrunch — YouTube demystifies the Shorts algorithm (2023): https://techcrunch.com/2023/08/25/youtube-demystifies-the-shorts-algorithm-views-and-answers-other-creator-questions/
- Digital Information World — Paddy Galloway decoded YouTube Shorts: https://www.digitalinformationworld.com/2023/04/paddy-galloway-decoded-youtube-shorts.html
- vidIQ — How the Shorts algorithm works: https://vidiq.com/blog/post/youtube-shorts-algorithm/
- vidIQ — Thumbnail study (2026): https://vidiq.com/vi/research/youtube-thumbnail-study/
- Search Engine Journal — Do faces help YouTube thumbnails: https://www.searchenginejournal.com/do-faces-help-youtube-thumbnails-heres-what-the-data-says/563944/
- RealEye — The gravity of the center: https://realeye.io/blog/post/the-gravity-of-the-center-what-grabs-attention-in-vertical-videos/
- Giuzio (2025) — Beyond the Scroll, Univ. Twente: https://essay.utwente.nl/essays/109005
- Staging / appeal notes: https://www.evl.uic.edu/ralph/508S99/staging.html · https://www.evl.uic.edu/ralph/508S99/appeal.html

## Part G — Pass 3: sources read in full once the last hosts were opened (2026-12-11)

| # | Finding | Source | Tag | What we do with it |
|---|---|---|---|---|
| G1 | **Two checkpoints, four diagnoses.** A = the swipe decision (Stayed to watch); B = retention among stayers at ~8–15 s. Low A + OK B = hook problem (change only frame 0). High A + low B = COHERENCE problem: the hook promised more than the next seconds paid — a stronger hook makes it worse. Both low = fix the hook first. A curve that cliffs early then runs flat = the body works; a slow constant bleed = information density; a cliff in the middle = one line (cut it). | Versely blog (practitioner, vendor) — "Hook-to-body coherence", "The first two seconds trim test" | V | Built `tools/diagnose_retention.py` (+ `retention_from_recording.py --stayed`). Our canon curve = early answer (B leak); prayer = late cliff before the payoff; war = A only. |
| G2 | **A hook is a promise note.** Write down what line 1 + frame 0 promise (a question → an answer; a claim → proof; a picture → the thing shown happening; a scale → evidence; a tone → that tone kept) and the second it is PAID. Pay a small instalment early, the full note at the payoff. | Versely (V); YouTube on thumbnails: "thumbnails that make a promise and videos that deliver on it" (Rene Ritchie, via SEJ) [Y] | V/Y | HOOK audit gets a "Promise / paid at" line; retention-script §2 row. Fits our honesty rule: never promise what the video won't deliver. |
| G3 | **A logo or anything ad-like first = the fastest swipe.** In 41 real TikTok ads seen by 20 viewers with eye-tracking, the two ads whose first fixation was a BRAND LOGO were watched 1.1–1.6 s (the shortest); the ads whose first fixation was TEXT or a PERSON were watched longest. Overly polished "outsider" look, obvious selling and "sensory overwhelm through aggressive high-intensity approaches" triggered resistance; text a little ABOVE the screen centre was read with the picture. | Giuzio 2025, MSc thesis, Univ. Twente (eye-tracking + interviews) | O (n = 20, small) | Confirms: no channel name/logo/title card on frame 0 (HOOK_MASTER already bans titles), headline in the upper-middle band, calm intensity (never brainrot). |
| G4 | **Mouth closed on the frame-0 face.** MrBeast: "I closed my mouth on all my thumbnails and the watch time went up on every video." Genuine expressions beat staged shock (vidIQ: ~5 % exaggerated). | MrBeast via Kapwing/Tubefilter (anecdote) + vidIQ 2026 | F/V | Frame-0 face: mouth closed or a SMALL "o" at most, never wide open (Joseph v3 = small "o", OK). Kapwing's "surprised/happy most common" is AI-tagged frequency, not performance — not used. |
| G5 | **Packaging = title + thumbnail + the opening as one unit.** The face/emotion in the cover should flow straight into frame 0; a mismatch hurts early retention. | YouTube product team, via SEJ (Dec 2025) | Y (reported) | Cover still = a frame from the first second (or the same picture); title says the same tension as the headline (AUDIENCE_FIT rule 5). |
| G6 | **How to test without fooling ourselves.** One variable per video; read the same metric at the same checkpoint every time; compare against our own median, never a blog; ≥ 3 videos pointing the same way before a rule changes; views are a lottery (seed size, time of day), Stayed % is the opening's own number. Shorts are not eligible for Test & Compare. | Versely (V) + YouTube (Sherman: seed audience; no delete-and-repost) [Y] | V/Y | Written into diagnose_retention.py and opener_log.md. |
| G7 | Google's ABCD pages (read in full): start in the middle of the action or with a close-up; sound, voice-over and music help attention; bright, strong colour and contrast; build for mobile = tighter framing, large-type text, colour contrast; focus the message, don't do too much; experiment by changing one variable (e.g. "the framing of your opening shot"). | Think with Google (Ipsos/Kantar/Nielsen ad studies) | Y (ads) | Already in the contract; confirms the one-variable rule. |

Not changed by pass 3: the 70 % target (Galloway), the HookHeadline from frame 0, eye contact by frame 3–6, key word by ~1.2 s.
One correction: F4's thumbnail numbers are long-form, so the "face ≥ 30 % of the frame" rule still rests on Google's tight-framing
guidance plus our own before/after numbers, not on a Shorts experiment.

Sources (Part G):
- Versely — Hook-to-body coherence: https://www.versely.studio/blog/hook-to-body-coherence-when-the-open-oversells
- Versely — The first two seconds trim test: https://www.versely.studio/blog/the-first-two-seconds-trim-test
- Versely — Hook rate is not CTR: https://www.versely.studio/blog/hook-rate-is-not-ctr
- Versely — Testing Shorts covers: https://www.versely.studio/blog/testing-shorts-covers-without-a-native-tool
- Giuzio (2025), Beyond the Scroll (PDF): https://essay.utwente.nl/fileshare/file/109005/Daphne_Giuzio_MSc_Thesis.pdf
- Kapwing — thumbnail faces: https://www.kapwing.com/resources/the-youtube-thumbnail-faces-that-attract-the-most-views/ · Tubefilter: https://www.tubefilter.com/2024/10/24/emotion-in-thumbnails-ai-study-kapwing/
- Search Engine Journal — Do faces help thumbnails: https://www.searchenginejournal.com/do-faces-help-youtube-thumbnails-heres-what-the-data-says/563944/
- Think with Google — ABCDs: https://business.google.com/en-all/think/future-of-marketing/youtube-video-ad-creative/ · best practices: https://business.google.com/en-all/think/future-of-marketing/creative-best-practices-youtube-ads/
- TechCrunch — YouTube demystifies the Shorts algorithm: https://techcrunch.com/2023/08/25/youtube-demystifies-the-shorts-algorithm-views-and-answers-other-creator-questions/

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
- YouTube Help — Understand your content reach and engagement: https://support.google.com/youtube/answer/12220281
- Google — YouTube Shorts ABCDs summary: https://services.google.com/fh/files/misc/formarketingshortsabcdsonesheeters.pdf
- Google — Core ABCDs summary: https://services.google.com/fh/files/misc/core_abcds_of_effective_creative.pdf
- Think with Google — ABCD Complete playbook: https://www.thinkwithgoogle.com/_qs/documents/8472/ABCD_Complete_V7b_HR_1.pdf
- Think with Google — ABCDs playbook (2022): https://www.thinkwithgoogle.com/_qs/documents/15987/ABCDs_PDFPlaybook_April2022_Final.pdf
- YouTube Blog — Shorts deep dive (Todd Sherman & Jenny Hoyos): https://blog.youtube/creator-and-artist-stories/youtube-shorts-deep-dive/
- YouTube Blog — UK creators' Shorts tips: https://blog.youtube/creator-and-artist-stories/fitwaffle-joelm-chewz-mrwhosetheboss-pro-tips-shorts/
- YouTube Blog — Four tips to hook your viewers: https://blog.youtube/creator-and-artist-stories/four-tips-to-hook-your-viewers-on/
- YouTube Blog — Creator Playbook: the first 15 seconds: https://blog.youtube/news-and-events/this-is-first-of-series-of-posts/
- YouTube Blog — Long-form to Shorts: https://blog.youtube/creator-and-artist-stories/transitioning-your-long-form-content-to-youtube-shorts/
- YouTube Blog — Interactive stickers on Shorts: https://blog.youtube/creator-and-artist-stories/grow-youtube-channel-interactive-shorts/
- RipClip — Shorts analytics explained: https://ripclip.org/youtube-shorts-analytics-explained
- FalconVid — Ideal Shorts length: https://falconvid.ai/blog/ideal-youtube-shorts-length-seconds
