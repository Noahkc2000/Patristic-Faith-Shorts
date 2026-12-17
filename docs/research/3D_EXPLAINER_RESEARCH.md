# 3D explainer Shorts — research (2026-12-14)

The owner's brief (docs `New_channel_code` + `New_channel_prompt_skill`) asks for a 3D animated Shorts pipeline with "the
visual crispness, tactile 3D look, camera choreography, pacing and narrative precision" of the genre Zack D. Films made famous.
This file is what research found, how sure we are, and what the pipeline does about each point.

**Evidence levels:** ✅ primary or several independent sources · 🟡 secondary / vendor / reverse-engineered · 🔧 craft
knowledge (standard animation/3D practice, stated as such).
**Network note:** the cloud container can SEARCH the web but cannot open most pages (blocked hosts), so findings come from search
summaries. Re-open the links on the PC when a detail matters.

## 1. How the reference channel is made
- ✅ Made in **Blender** by contract 3D artists (job posts: "Blender proficiency is a major plus"; a freelancer who made 100+ of
  the Shorts calls Blender his main tool and describes **templates for everything** — base 3D file, compositing, editing — plus an
  automated render farm on Flamenco). Clips are **20–45 s**; artists do character animation, camera, lookdev, shader FX, sims.
- 🟡 Supporting tools named by guides: Cascadeur (physics-assisted character animation), BlenderKit (assets), After Effects
  (compositing), EmberGen (smoke/fire/water). No evidence of AI video generation.
- 🟡 ~29 M subscribers, billions of views per month; mostly Shorts.
- **What we copy:** the CRAFT (templates, a fixed studio look, physics-driven motion, tight scripts). **What we never copy:** their
  characters, faces, thumbnails, titles, logo, music or specific videos. Our look must be recognisably OUR channel's (YouTube
  "inauthentic content" policy judges the whole channel; imitation of another creator's identity is also a copyright/brand risk).

## 2. The look ("tactile plasticity") 🟡/🔧
- Semi-realistic humans with smooth, clean, slightly glossy skin (no pores), simple clothes, clear readable colours.
- High-key studio light: soft key with grounded contact shadows, a cool rim that separates the subject from the backdrop,
  a seamless backdrop with no horizon line (an "infinity curve" — floor curving into the wall).
- Anatomy and machines are shown as **clean cutaways** (cross-section caps in a bright solid colour, glass casings), never gore.
- Uncanny-valley research (meta-analysis cited by Simply Psychology): mismatch between realism levels and stiff motion is the main
  trigger → keep ONE consistent level of stylisation and spend effort on motion (blinks, eye darts, weight shift, overshoot).
- Colour transform: Blender **AgX** has smooth highlight roll-off; **Khronos PBR Neutral** keeps base colours truest (good for
  product/brand colours, can clip metal highlights). **Tested 2026-12-14:** AgX turned the saturated glow core and the red cut
  caps pastel/white, so the house DEFAULT is **PBR Neutral** (Medium High Contrast); AgX on request
  (`build_stage(color_mode="agx")`).

## 3. Script & retention
- 🟡 Reverse-engineered templates agree: open MID-ACTION or on a visceral question (no set-up), a pivot line ("Now…",
  "But here's the thing") around 15–20 %, plain cause→effect explanation, and an ending that **loops** into line 1.
- 🟡 Shorts benchmarks (vidIQ-cited, ~73 % average viewed; 50–60 % of drop-off in the first 3 s; loops can push viewed past
  100 %). Treat numbers as rough; the owner's own Studio data wins (tools/diagnose_retention.py).
- 🟡 Pace: creator heuristic 160–180 wpm for Shorts; no study sets an optimum; density matters more than speed. Our rule: the
  brief's 165–180 wpm, but each sentence carries ONE idea and ONE picture; measure real wpm after recording.
- ✅ (repo research, docs/research/FIRST_2_SECONDS_RESEARCH.md) the first frame must already show the subject + motion + sound and
  the words of the hook on screen by ~0.2 s.

## 4. Captions & safe zones 🟡
- No official YouTube spec. Third-party guides: keep text out of the bottom band (description, audio bar) and the right column
  (buttons); a ~900×1400 px central area is safe everywhere. Brief: captions centred at **y 72 %** (≈ 1382 px) — inside the safe
  area, below the subject (subject lives in the upper 20–62 %).

## 5. Sound 🔧
- Whoosh 2 frames before every whip/cut, crisp pop on each HUD label, a low thud/sub-drop on impacts, risers into the reveal,
  a quiet tension bed (brief: −26 dB) ducking under the voice. Real recordings first (FilmCow + the private Sonniss library).

## 6. Policy (keep the channel monetisable) ✅
- July 2025: YouTube renamed "repetitious" to **"inauthentic content"** = mass-produced / one template with minimal variation /
  low educational value, judged across the WHOLE channel. July 2026 clarification adds "unsatisfying" content and AI personas on
  sensitive topics. → the brief's rotation (5 narrative architectures × 4 layout modes, never the same twice in a row) is also
  policy protection; every video needs its own researched story, original script and real sources.
- Disclose synthetic voice/music in Studio when realistic (same as the other channels).

## Sources
- How it's made: [townrule.com guide](https://townrule.com/guides/how-zack-d-films-makes-his-videos/) ·
  [brainrotify.me](https://www.brainrotify.me/blog/how-zack-d-films-videos-are-made) ·
  [autoclips.app](https://www.autoclips.app/guides/what-does-zack-d-films-use-to-animate) ·
  [freelancer portfolio](https://supersets.chrisreillyportfolio.com/zackdfilms.php) ·
  [ivideonow.com](https://ivideonow.com/blog/why-zack-d-films-dominates-youtube-shorts-with-unsettling-3d-animation-content-en)
- Stats: [vidIQ](https://vidiq.com/youtube-stats/channel/@zackdfilms/) · [Modash](https://www.modash.io/find-influencers/youtube/zackdfilms) ·
  [Substack breakdown](https://danielrusnok.substack.com/p/how-a-faceless-channel-engineered)
- Script templates (reverse-engineered, unofficial): [Anil-matcha skill](https://github.com/Anil-matcha/zack-d-films-ai-video-generator) ·
  [meris01 creator](https://github.com/meris01/zackdfilms-creator) · [taletok.io](https://taletok.io/blog/how-to-make-zack-d-films-style-videos-with-ai/)
- Retention: [gofaceless.ai](https://www.gofaceless.ai/en/blog/youtube-shorts-retention-rate-benchmarks) ·
  [1of10](https://1of10.com/blog/youtube-shorts-analytics/) · [virvid.ai](https://virvid.ai/blog/how-to-get-views-youtube-shorts-2026-algorithm-secrets) ·
  [hashtagnetwork](https://www.hashtagnetwork.net/youtube-seo/shorts-seo)
- Pace: [gofaceless.ai](https://www.gofaceless.ai/en/blog/speed-up-voiceover-or-shorten-script) · [flowshorts](https://flowshorts.app/blog/words-per-minute-speaking)
- Uncanny valley: [Simply Psychology](https://www.simplypsychology.org/uncanny-valley.html) · [LA Film](https://www.lafilm.edu/blog/the-uncanny-valley/)
- Colour: [Blender manual — Color Management](https://docs.blender.org/manual/en/4.5/render/color_management.html) ·
  [devtalk PBR Neutral](https://devtalk.blender.org/t/adding-pbr-neutral-tone-mapper/33602/17)
- Backdrops/lighting: [Set The Scene docs](https://superhivemarket.com/products/set-the-scene/docs) ·
  [Creative Bloq key/fill/rim](https://www.creativebloq.com/3d/how-to-use-key-fill-and-rim-lighting-in-3d-art)
- Safe zones: [Kapwing](https://www.kapwing.com/video-editor/youtube-shorts/safe-zone) · [reap.video](https://reap.video/blog/short-form-video-safe-zones)
- Policy: [YouTube help 1311392](https://support.google.com/youtube/answer/1311392) ·
  [TechCrunch 2025-07-09](https://techcrunch.com/2025/07/09/youtube-prepares-crackdown-on-mass-produced-and-repetitive-videos-as-concern-over-ai-slop-grows) ·
  [Tubefilter 2026-07-13](https://www.tubefilter.com/2026/07/13/youtube-inauthentic-content-monetization-policy-update/) ·
  [TechCrunch 2026-07-20](https://techcrunch.com/2026/07/20/youtube-clarifies-policies-around-ai-slop-and-upsetting-videos/)
- Blender 5.2 API facts (Principled BSDF socket names, AgX, DOF, interpolation modes) were read directly from the installed
  `bpy` 5.2.5, not from the web.

## R2 — retention pass (2026-12-17, for the Bolts rewrite)
What other analysts say about the genre leader's Shorts (third-party analyses, NOT measured data — treat as hypotheses):
- 30–45 s, sweet spot ≈ 35 s; ≈ 160 wpm; one question per video; content starts immediately and ends abruptly → rewatch.
- Five phases: visceral hook (0–5 s) → contextual pivot ("You see…", "Now…") → mechanical escalation → twist → closing
  line that feeds back into the opening.
- Every noun and verb is shown literally (1:1 sync); calm, steady narration over intense visuals; no intro, no call to
  action at the start; the channel's mark lives inside the 3D scene.
- Benchmarks for "viewed vs swiped" from marketing blogs (unconfirmed by YouTube): ≥ 70 % strong, < 50 % = hook problem.
Sources: github.com/meris01/zackdfilms-creator (SKILL.md), vehamarket.us (Zack D Films 35-second Shorts), ivideonow.com
(why Zack D Films dominates), everpop.app (viewed vs swiped benchmarks), vidiq.com (Shorts algorithm).
Applied as rules: zack-style-3d/references/SCRIPT.md §9.
