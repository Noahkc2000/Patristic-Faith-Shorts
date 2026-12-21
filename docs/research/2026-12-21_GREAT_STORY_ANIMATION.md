# What makes a story animation great, and where we stand (2026-12-21)

Owner, 2026-12-21: "gather info that's crucial on what works and what makes a story animation great in every aspect",
then "work on these skills for hours ... implement all changes into my skills".

This page is the evidence. The standard it produced is `.claude/skills/apostolic-shorts/references/SIX_PROOFS.md`.

How it was made:
- three research passes on the open web (story and retention; picture, motion and sound; the large channels in and near
  our niche), each asked for sources and a confidence word;
- frame sheets of our two newest videos (Cana v5, the Goliath re-cut), read by eye;
- two new measuring tools run on our own videos (`tools/qa_event.py`, `tools/qa_acting.py`);
- a search of our own skills for each practice, to see what we already had written down.

Confidence words used below: **strong** (official statement or controlled study), **consensus** (many practitioners agree,
no study), **single** (one source), **ours** (measured on our own videos).

---

## 1. The short answer

1. **We are not missing knowledge.** Of fifteen craft practices the research returned, fourteen were already written in our
   skills (section 5). What was missing is that almost none of them was MEASURED, so they were skipped under time pressure.
2. **Nobody outside can tell us our first-second rule.** YouTube does not say how many seconds "stayed to watch" covers, and
   every "you have 1 second / 3 seconds" figure we found is a creator's or a vendor's claim (section 2).
3. **Our own six measured videos do not show that a bigger movement in the first second holds more viewers** (section 6).
   Our best opening (Joseph, 70.3 %) is as still as our worst. What the outside evidence does support is a question about
   something the viewer already half knows. That is the Instant Question, which we already have.
4. **The clearest picture faults are dull ones, not wrong ones:** in Cana v5 the main person's hands do nothing for 62 % of
   the screen time and are clasped at the waist in four shots. Nothing checked for that. Now something does.
5. **The large channels' edge is mostly outside the single video:** named series, long videos beside Shorts, a steady
   rhythm, visible scholarship, funding from the audience (section 4).

---

## 2. Story and retention: what is known

| Practice | Source | Strength | Do we have it? |
|---|---|---|---|
| "Stayed to watch" = viewers who stayed "past the initial seconds". YouTube does not say how many seconds, and it changes. | YouTube Help "Understand your content performance"; Todd Sherman (YouTube Shorts) via TechCrunch 2023-08-25 | strong | yes, we log it; we must stop quoting a number of seconds as fact |
| A new Short is shown to a small first audience; it spreads if they respond. No length gets a bonus. Posting time and how often you post are not levers. Deleting and re-posting is treated as spam. | same TechCrunch report | strong (staff, second hand) | partly: "never delete and re-upload" yes; our advice to schedule by hour has no support |
| Satisfaction counts, not only watch time: surveys, shares, likes. | YouTube blog "On YouTube's recommendation system" | strong (all of YouTube, not Shorts only) | yes (ENGAGEMENT_SIGNALS.md) |
| Views now count from the first frame, replays included; analytics and Partner Program still use engaged views. A loop raises the view count, not retention. | YouTube blog 2026-08-19 "Engaged views" | strong | new: the loop matters less than we treated it |
| Curiosity is a gap between what you know and want to know, and it needs prior knowledge: nobody is curious about a thing they know nothing about. | Loewenstein 1994; Kang et al. 2009 | strong (lab, not Shorts) | yes: the Instant Question ("a thing the viewer already knows + one question") |
| Link every beat with "but" or "therefore", never "and then". Events with more cause-and-effect links are remembered better. | Parker and Stone (NYU talk); Trabasso and van den Broek 1985 | consensus + strong | yes (retention-script, qa_script S7) |
| Choose the ending first. Simplify, combine, hop over detours. | Pixar story rules 7, 5, 22 (Emma Coats) | consensus | yes ("last line first") |
| Someone WANTS something, and something is at STAKE if they fail. Stack the odds against them. | Pixar rules 16, 6, 19 | consensus | **no**: our script skill never asks for a want or a stake. Added 2026-12-21 |
| One idea, said in one sentence, built from what the viewer knows; test it on a newcomer. | TED-Ed | consensus | yes (clarity pass, cold reader) |
| People absorbed in a story shift their beliefs toward it more than people given an argument. | Green and Brock 2000 | strong (not Shorts) | supports story over lecture; we often explain instead of tell |
| Research first, experts check, a source sheet per video. | Kurzgesagt; BibleProject | consensus | yes (claim ledger, pinned sources) |
| In one TikTok study, length was the strongest predictor of whether a video was finished. | Coimbra Vieira et al., WebSci 2026 | strong, one study | yes: length chosen per idea, 30 to 55 s |

### Popular claims with no good evidence
- "You have 1 second" or "3 seconds." Creator statements. The often quoted "47 % in 3 seconds" is a 2015 advertising recall study.
- "Half of the viewers who leave do so in the first 3 seconds", "90 % retention is excellent." Vendor blogs.
- "Viewed versus swiped directly drives ranking." YouTube does not say so.
- "Open loops work because of the Zeigarnik effect." A 2025 meta-analysis found no memory advantage for unfinished tasks.
- "15 to 30 seconds is the sweet spot." YouTube says there is no ideal length.

---

## 3. Picture, motion and sound: what is known

Almost all of this is craft knowledge from working animators, not controlled studies, and none of it was tested on vertical Shorts.

| Practice (each can be checked on a still or a clip) | Source | Strength | Do we have it? |
|---|---|---|---|
| Silhouette test: fill a key pose black; the action and the gaps between limbs and body must still read. | Walt Stanchfield, *Drawn to Life* | consensus | yes (`qa_silhouette.py`, story poses) |
| Line of action: one clear curve from hips to head. A straight upright figure reads as soft. | animation course readings | consensus | written; the rig stands straight until "bodies that bend" is approved |
| No twinning: the two sides must not mirror each other. | Animator Island | consensus | written and checked (TWIN-ARMS), but only for RAISED arms. Clasped or hanging pairs were not counted. Now they are (`qa_acting.py` A2) |
| Pose to pose with holds that stay alive (breath, eyes), never a frozen frame. | AnimSchool; Richard Williams (second hand) | consensus | yes |
| Timing contrast: fast moves against long holds. "Animation is too fast; I wanted to slow things down." | Genndy Tartakovsky (Cartoon Brew; Animation Obsessive) | consensus | written, but our rule "something changes every 1.5 to 3 s" pushes toward constant gentle drift. See section 7 |
| Rank every cut: emotion, story, rhythm, eye trace, screen plane, space. Give up the lower ones first. | Walter Murch | consensus | yes (animatic cut score) |
| Colour script: one small picture per key scene, planned before building. | Pixar (Lou Romano, Ralph Eggleston) | consensus | yes, and it is the one check our newest video still FAILS (61 % one colour family) |
| Squint test: light, mid and dark as a simple pattern with one family leading. | painting teachers | consensus | yes (`qa_values.py`) |
| Light the figure INTO the set: light colour from the set, a rim on the light side, shade on the far side, a contact shadow, one grade over all. Otherwise it floats. | Blender Studio "Wing It"; Fusion breakdown | consensus | yes (light plan, approved 2026-12-20; Pro Look shading still waits for the owner) |
| Mix the voice first, move the music around the phrases, measure on the encoded file, listen on a phone. About -14 LUFS is unofficial. | Joseph Nilo | consensus | yes; nobody has listened to the newest two videos |

### Lesser known, used by professionals
- **Mixed stepping:** smooth motion for confident or fast action, held drawings for awkward ones (Spider-Verse). Single source for the effect on character. Ours: "bodies on twos" waits for the owner.
- **Blink in the middle of a fast head turn.** Consensus. Ours: built in.
- **Hold the place** instead of panning past it, and stage silence before a threat (Tartakovsky). Single practitioner. Ours: the Silence Rule exists for sound; nothing like it for the picture.
- **Banned default colours:** "no green grass, no blue sky" (Samurai Jack). Single. Ours: the Goliath valley is exactly green grass and blue sky in every shot.
- **Three planes and no tangents** (edges that just touch). Consensus. Ours: written.
- **Cheat to the camera:** a 2D figure can turn about 20 to 30 degrees before the cheat shows. Single. Ours: matches what we see on the rig.
- **Cut during the action.** Consensus. Ours: written (`action` transition).
- **J-cuts and L-cuts:** the next scene's sound starts under the outgoing picture. Consensus. Ours: written in sound-design; not checked.
- **Score written after the picture is locked, per video.** Studio practice (Kurzgesagt, Primal). Ours: a rule since Forgive v5; Cana used a re-used sample.

What we could NOT confirm from a primary page: that "eyes lead the head" and that "people standing and facing the camera look cheap" are documented anywhere. Both are common teaching. We keep them as craft rules.

---

## 4. The large channels beside ours

Sizes are third-party tracker estimates from 2026-12-21. The research could not watch the videos, so how they OPEN is inferred from titles.

| Channel | Size | Style | Voice | Series | Uploads in 28 days |
|---|---|---|---|---|---|
| BibleProject | 5.5 M | flat 2D motion design | two human teachers | book overviews, themes, word studies | 5 (4 long, 1 Short) |
| Superbook | 4.3 M | 3D children's series | full cast | recurring characters | 67 (46 Shorts) |
| Bible Animations | 0.8 M | drawn explainers | not checked | none found | about 22 |
| Simple History | 5.1 M | flat 2D | one narrator | none | 21 (14 Shorts) |
| Zack D. Films | 30 M | 3D | one narrator | none | 135 Shorts, 1 long |

What they share that a small channel can adopt:
1. **Named, repeating series** (well documented). We have series on paper (variation engine); the uploads do not show their series name.
2. **Long videos beside Shorts**, with each Short linking to one long video ("related video"), whose first 5 to 10 seconds deliver the Short's promise (well documented). We have no long video yet.
3. **Titles that promise a hidden detail** ("... is FAR worse than I thought") and **the passage in the title** ("(John 4)") (seen on a few videos). Easy to adopt.
4. **Behind-the-scenes Shorts with the maker in them** are among the biggest on two channels (seen on a few videos). Worth one test: "how I drew the six jars".
5. **A steady rhythm**, whatever it is.
6. **Money from the audience, not ads:** BibleProject says it is fully crowd-funded (well documented).
7. **Translations** as separate channels (well documented).
8. **Visible scholarship** (well documented). We do this well: the claim ledger and the pinned sources.

Risks of this niche:
- **"AI slop."** NPR reported theologians' criticism of an AI-made Bible series for turning Scripture into an action film and treating debated topics as settled. YouTube's "inauthentic content" rules (renamed July 2025, split into three kinds July 2026) can remove channels made mainly of generic or repetitive content from the Partner Program. A large Jesus-Shorts channel lost 100,000 subscribers in one month (one tracker; cause not confirmed).
  Our position: the pictures are drawn in code by design, every video has its own story, sources are public. The AI voice and AI music are the parts a critic could point at. No published complaint about AI VOICES in Bible content was found; the criticism is about AI pictures.
- **How people are drawn.** A 1990s animated New Testament was criticised for drawing Jewish characters as caricatures. Our rule (Pharisees serious and devout, never villain faces) is the right one.
- **Details beyond the text** get called distortion. Our "accurate place, time and people" rule covers it.

---

## 5. What we already had (and why it still went wrong)

A search of the Christian skills for fifteen of the practices above found fourteen already written: stakes of the cut, silhouette, twinning, moving holds, line of action, tangents, squint test, J-cuts, related video, behind-the-scenes, seed audience, cold reader, ending first, timing contrast. Only "a want and a stake" was missing from the script skill.

So the fault is not ignorance. It is this:
- a rule that is only written is skipped when a render is waiting;
- a check that looks for WRONG things (an elbow inside the body) passes a DULL thing (hands that do nothing);
- CLAUDE.md is about 1,600 lines; a new rule added there is one line among hundreds.

The answer taken: **few rules, each with a number and a picture as proof.** That is the Six Proofs standard.

---

## 6. What we measured on our own videos

### 6a. Does more movement in the first second hold more viewers? Not on our six.

`tools/qa_event.py` measures how much of the frame the WORLD moves through in the first second, with the camera, its sliding layers and the words on screen taken out. The first 3 seconds of each video were rendered from today's code (`out/hookstudy/`), which may differ a little from what was uploaded.

| Video | Stayed to watch | World motion by 1 s | by 2 s |
|---|---|---|---|
| Joseph (today's code, with headline) | **70.3 %** | 1.6 % | 12.0 % |
| Joseph (the older file `out/joseph_v2.mp4`: dark, no headline; it is not certain which was uploaded) | same video | 8.6 % | 10.7 % |
| War | 64.5 % | 1.6 % | 3.5 % |
| Canon | 64.0 % | 0.2 % | 12.7 % |
| Prayer | 63.3 % | 8.1 % | 35.8 % |
| Goliath v3 | 60.0 % | 0.8 % | 8.6 % |
| Forgive v10 | 59.1 % | **13.0 %** | 52.0 % |
| Moment | not sent | 2.8 % | 12.4 % |
| Unforgivable | not sent | 4.9 % | 19.7 % |
| Hell | not sent | 2.5 % | 34.3 % |
| Santa | not sent | 1.2 % | 69.6 % |
| Cana v5 (not uploaded) | | 0.1 % | 1.4 % |
| Goliath re-cut (not uploaded) | | 9.6 % | 14.8 % |

Reading: the video that moved most in its first second held the fewest viewers, and the one that held the most is a close face whose eyes open (1.6 % or 8.6 %, depending on which file was uploaded; the reading is the same either way). Six videos prove nothing either way, but they give no support to "a bigger event holds more". A face is small in area and large in meaning; pixels cannot see that.

So `qa_event.py` reports a NUMBER for every opening and goes in the opener log beside "stayed to watch". It is not a gate. After three more uploads we will know more than any guide can tell us.

### 6a-2. Does an earlier gap word or a question on screen hold more? Not on our six either.

| Video | Stayed | First gap word heard | Question on screen at frame 0 |
|---|---|---|---|
| Joseph | 70.3 % | "never" at 1.8 s | no (a claim) |
| War | 64.5 % | none in line 1 | no |
| Canon | 64.0 % | "didn't" at 3.9 s | yes: CONSTANTINE CHOSE THE BIBLE? |
| Prayer | 63.3 % | "no" at 0.9 s | no |
| Goliath v3 | 60.0 % | "missed" at 6.1 s | no (a label) |
| Forgive v10 | 59.1 % | "couldn't" at 0.1 s | yes: COULDN'T GOD JUST FORGIVE US? |

Reading: the two videos with a question on screen from frame 0 held 64.0 % and 59.1 %. The gap gate (a question on screen
or a gap word by 2 s) rests on two videos, Joseph against Goliath. It agrees with the outside theory (curiosity needs a gap)
and it is the right bet, but our own numbers do not prove it yet. One thing does fit the Instant Question rule: Forgive's
question can be answered "yes" or "no" in the viewer's head, which that rule forbids, and Canon's is the same kind.
The record now lives in `docs/WHAT_HOLDS_OUR_VIEWERS.md` section 1b (each video's `stats.json` has an `opening` block), so
every upload adds a row.

### 6b. Do our people act?

`tools/qa_acting.py` reads the scene probe.

| Video | Hands idle (share of screen time) | Shots with hands clasped at the waist | School-photo shots | Front-on share |
|---|---|---|---|---|
| Cana v5 | **62 %** | **4** | 2 of 11 | 48 % |
| Goliath re-cut | 24 % | 0 | 6 of 24 | 46 % |
| Goliath v3 | 22 % | 0 | 2 of 22 | |

Reading: Cana's stillness is real and measurable. The "every shot is a school photo" impression from the frame sheet was too strong: by the numbers it is a quarter of the shots or fewer. What the eye reads as sameness is that the BODY always faces the lens (the rig cannot turn the body until `yaw` is approved).

---

## 7. What changed because of this

1. **The Six Proofs standard** (`.claude/skills/apostolic-shorts/references/SIX_PROOFS.md`): six things every new Christian video shows with a number or a picture.
2. **Two new checks:** `tools/qa_event.py` (world motion in the first second, with a map of what moved) and `tools/qa_acting.py` (idle hands, clasped hands, school-photo shots). Both print WARN, never FAIL.
3. **A want and a stake** added to the script skill (retention-script).
4. **Timing contrast named as a rule beside "something changes every 1.5 to 3 s":** a change can be a HOLD that ends in a snap. A slow drift on every shot is not a change.

## 8. Two things said to the owner on 2026-12-21 that this research corrects

- "Don't publish at midnight; schedule it for when your viewers are on." YouTube's Shorts lead has said posting time is not a lever. Scheduling does no harm, but nothing supports it.
- "The first two seconds are almost a still picture; this is your swipe-away problem." The first half is true and measured. The second half is not supported: Joseph's opening is as still and held best.

## 9. Limits

- The research read pages; it did not watch the large channels' videos.
- Our own data is six videos, and "stayed to watch" between 63 % and 65 % for three of them is too close to tell apart.
- `qa_event.py` treats a face change as a small event because it is small in pixels. It forgives slides of up to about 64 px of the 1080 frame as "camera", so a slow creep of a real object is not counted.
- `qa_acting.py` only sees people drawn with the rig. It cannot see whether idle hands are RIGHT for the line (a solemn holy figure should be still). It reports a share, and a person decides.
- Nothing here was tested by an upload. Each change is one test (`TESTING_PLAN.md`).

## Sources (as returned by the research passes)

Story: support.google.com/youtube/answer/12220281 · techcrunch.com/2023/08/25/youtube-demystifies-the-shorts-algorithm-views-and-answers-other-creator-questions/ ·
blog.youtube/inside-youtube/on-youtubes-recommendation-system/ · blog.youtube/inside-youtube/engaged-views-youtube-explained/ · pubmed.ncbi.nlm.nih.gov/19619181/ ·
thewrap.com/south-park-creators-visit-nyu-class-lessons-storytelling-30806 · gizmodo.com/the-22-rules-of-storytelling-according-to-pixar-5916970 ·
ed.ted.com/lessons/the-best-way-to-explain-complex-ideas/digdeeper · kurzgesagt.org/youtube/ · Green and Brock 2000 (JPSP 79) · Trabasso and van den Broek 1985.

Picture and sound: oreilly.com/library/view/drawn-to-life/9780240810966/xhtml/18_chapter9.xhtml · courses.cs.washington.edu/courses/cse459/10wi/reading/posing.pdf ·
animatorisland.com/defining-the-art-twinning/ · blog.animschool.edu/tag/moving-holds/ · animationobsessive.substack.com/p/the-visual-world-of-samurai-jack ·
cartoonbrew.com/interviews/primal-creator-genndy-tartakovsky-animation-is-too-fast-i-wanted-to-slow-things-down-184158.html · studiobinder.com/blog/walter-murch-rule-of-six ·
moma.org/audio/playlist/192/2575 · studio.blender.org/blog/shading-and-rendering-of-wing-it · josephnilo.com/blog/dialogue-loudness-lufs-true-peak-video/ ·
cgspectrum.com/blog/spider-man-into-the-spider-verse-how-they-got-that-mind-blowing-look · learn.toonboom.com/modules/background-design/topic/composition-principles · epidemicsound.com/blog/j-cuts-and-l-cuts/.

Channels: bibleproject.com/about/ · blog.youtube/creator-and-artist-stories/youtube-related-videos-traffic-guide/ · vidiq.com (channel tracker pages) ·
ministrywatch.com/?p=8276 · npr.org/2025/09/07/nx-s1-5518263/ai-bible-christianity-content · techcrunch.com/2026/07/20/youtube-clarifies-policies-around-ai-slop-and-upsetting-videos/ ·
support.google.com/youtube/answer/14328491 · christianitytoday.com/news/2023/december/jesus-film-animated-cru-evangelism.html.

Pages the research could not open: animationmentor.com (blocked), the full Loewenstein paper, the full Kang paper.
