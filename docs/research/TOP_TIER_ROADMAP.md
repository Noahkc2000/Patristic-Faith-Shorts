# From "good" to top-tier: everything to learn, build, download and change (2026-12-14)

Part 2 of 4 of the owner's request ("pretend you need to keep developing the videos until they are nearly a top tier,
high quality, popular animation channel … don't miss any idea"). It builds on Part 1
(`docs/assessment/2026-12-14_WINNERS_ANALYSIS.md`), the 2026-12-09 assessment, `LOOK_TOOLS_VOICE_PLAN.md`,
`SUSTAINABLE_CHANNEL_PLAN.md` and the retention research. It does not repeat those; it lists what is still missing.

**How the best studios work (what we copy, at our scale)**
- **Kurzgesagt:** research from books and primary sources with experts, ending in a public source sheet. Script is the
  bottleneck. Scene-by-scene *visual metaphors* are agreed in a sketch phase BEFORE illustration. About 1,200 hours
  per video, including composed music ([kurzgesagt.org/youtube](https://kurzgesagt.org/youtube/),
  [kottke](https://kottke.org/20/02/how-to-make-a-kurzgesagt-video-in-just-1200-hours)).
- **BibleProject:** long writer conversations → condensed key points → artists plan from a blank slate → how characters
  move and how the camera flows → layered animation → sound design. Several videos run in parallel
  ([podcast: How we made the 10 Commandments series](https://bibleproject.com/podcasts/how-we-made-the-10-commandments-video-series/)).
- **TED-Ed:** the *style changes per lesson to fit the subject* — line drawing, rotoscope, printmaking look
  ([TED blog](https://www.ted.com/blog/10-adorable-animated-characters-from-the-first-year-of-ted-ed/),
  [making a TED-Ed lesson](https://ed.ted.com/lessons/making-a-ted-ed-lesson-creative-process)). That is a lesson for us:
  one rig and look, but a different *visual treatment* per video.
- **Zack D. Films–style Shorts:** a camera that is almost always moving, something always happening, zooms and shake on
  beats, a strong colour grade (third-party breakdowns only; the studio hasn't published its process).
- **What is being made in the Christian Shorts niche:** mostly AI-generated "cinematic" Bible clips (e.g. channels
  using MagicLight-type tools) and kids' story channels. *Hand-directed, accurate, question-driven animation for adults
  is an open lane* — that is this channel's moat. Don't drift toward AI slop; it is exactly what YouTube's
  "inauthentic content" policy targets (Part 3).

The plan is in 12 areas. Each item has an **impact** (★★★ big, ★★ medium, ★ small) and **effort** (S/M/L).
"Build" means code/skills in this repo; "Owner" means something only the owner can do.

---

## A. Story and script (the biggest lever — it's what made Joseph and Forgive win)
| # | What | Why | How | Impact | Effort |
|---|---|---|---|---|---|
| A1 | **Series ("franchise") structure** | Viewers subscribe to a *promise*; a series name tells them what the next video will be. Both winners fit one: "Hidden in the Bible" (Joseph) and "Hard Questions" (Forgive). | Name 3–4 series, each with its own frame-0 signature and title pattern. Rotate them. Playlists on YouTube. | ★★★ | S |
| A2 | **Visual-metaphor board before code** | Kurzgesagt and BibleProject agree the metaphor for every line before any art. Our weakest seconds were lines with no picture idea. | For every script line: the one picture that SHOWS it, the through-line object, and what changes on screen. Stored as a table in docs/<video>/; reviewed with `qa_script.py`. | ★★★ | S |
| A3 | **Calendar slate** | Joseph had Christmas behind it. | A 12-month list: Advent/Christmas, Epiphany, Lent, Holy Week, Pascha/Easter, Ascension, Pentecost, Transfiguration, All Saints, Reformation Day (fair to all), Thanksgiving. Publish 1–3 weeks before. | ★★ | S |
| A4 | **"Countable surprise" idea filter** | Both winners had a number or absence ("0 words", "60,000,000 days"). | Add to the idea test: is there a number, a count, an absence or a repeated word the viewer can check? | ★★ | S |
| A5 | **Steelman the sceptic** | Forgive's question was the sceptic's own. Fair objections make people comment and share. | Every hard-question script states the best version of the objection in the sceptic's words before answering. | ★★ | S |
| A6 | **Expert read** | Accuracy = trust = shares by pastors and teachers; also sponsor-ready (Part 4). | One reviewer per topic area (a seminary friend or priest) reads the claim ledger before recording. Owner arranges. | ★★ | M (Owner) |

## B. Characters (the largest *visual* gap)
| # | What | Why | How | Impact | Effort |
|---|---|---|---|---|---|
| B1 | **True turnaround views** | Professional 2D puppet rigs (Moho, Cartoon Animator) don't slide features across a front face. They swap between drawn views — front, 3/4, profile, 3/4 back, back — and morph only within each view ([Moho forum: head turns with switch layers / Smart Bones](https://www.lostmarble.com/forum/viewtopic.php?p=204767)). | Give `<Person>` a drawn 3/4 and profile head + torso for the main cast (Christ, Joseph, Mary, Peter, Paul, a generic man/woman), switched by `turn` and blended ±15°. Opt-in, old videos unchanged. | ★★★ | L |
| B2 | **Adult face option** | The rose-cheek storybook face reads childlike in serious beats (angel, Herod, crucifixion). | An opt-in `faceStyle: 'storybookAdult'`: smaller eyes (~0.85), no cheek blush, longer face, a lower brow line, defined jaw/nose shadow. Test on the cast sheet first. | ★★★ | M |
| B3 | **Bodies that act** | Most acting is in the face; top channels act with the whole body (weight shifts, big readable silhouettes, turning away, sitting, kneeling, walking with intent). | A pose library of 30 story poses (kneel, sit on a step, lean on a staff, carry a child, run, fall to knees, embrace, turn and look back) with silhouette tests. Use `RefMotion` (owner phone clips) for the 5 most-used actions. | ★★★ | M |
| B4 | **Lip sync on quoted speakers** | When a character speaks Scripture (Mary in Luke 2:48), mouths should move with real shapes. | Rhubarb is already wired (`tools/lipsync.sh`); add a full mouth chart (A–H, X) for the storybook face and use it on every quote. | ★★ | S |
| B5 | **A design bible per main character** | Consistency across 100 videos = brand. | One sheet per character: 5 views, 12 expressions, hands, colour codes, age at each Gospel scene (`object-truth §4b`). Rendered from code (`CharacterSheet`). | ★★ | M |
| B6 | **Crowds that live** | Rows of identical people look cheap. | A crowd generator: 6 body types × 8 outfits × seeded faces, staged in depth with idle life and reactions. | ★★ | M |

## C. Animation and motion
| # | What | Why | How | Impact | Effort |
|---|---|---|---|---|---|
| C1 | **One "hero animation" per video** | Every top Short has one moment people rewatch (a dramatic action done well). | Pick it in the shot table; give it reference video (motion-lab), anticipation → action → follow-through, motion blur, a sound hit. | ★★★ | M |
| C2 | **Motion blur on fast moves** | Remotion's `HtmlInCanvasMotionBlur` is now its recommended motion blur; the older `CameraMotionBlur`/`Trail` are not ([Remotion docs](https://www.remotion.dev/docs/motion-blur/)). | Test it on whips and hero actions (falls back to our `SubframeBlur`). | ★★ | S |
| C3 | **Secondary motion everywhere** | Hair, beards, sleeves, mantles, lamp flames, dust and tassels that move. | Already in the engine (`VerletChain`, `clothWave`); turn on by default for new videos. | ★★ | S |
| C4 | **Match cuts and transformation transitions** | Joseph's one match cut was its best visual moment. | Plan 2–3 per video: same shape across two scenes (eyes → lamp → moon, tablet → cross sign). | ★★ | S |

## D. Sets, light and colour
| # | What | Why | How | Impact | Effort |
|---|---|---|---|---|---|
| D1 | **Colour key by act** | Both winners sat in one brown range for 80 % of the video. | A 4-swatch colour script per video (hook, middle, turn, payoff), with a different dominant hue in each and a thumbnail strip QA (`qa_values.py` + a new hue-variety check). | ★★★ | S |
| D2 | **Fill the frame with belonging detail** | Empty walls behind faces. | `scene-detail` checklists + a kit of 40 period props (jars, baskets, looms, lamps, mats, olive presses, scrolls, sacks, tools) as reusable 3D/2D pieces, scattered by rule. | ★★★ | M |
| D3 | **Real key light + rim + cast shadow** | Flat light kills depth. | `painted-light` presets on by default for new videos; every figure gets a rim from the key and a contact + cast shadow. | ★★ | S |
| D4 | **Hero sets built once, reused** | The same places recur: Nazareth house, Bethlehem cave, Temple courts, Golgotha, garden tomb, upper room, Galilee shore, synagogue, Roman street. | Build 9 hero sets to a high standard (Blender-baked props + toon 3D), each with 5 saved camera angles. Reuse with a new angle and colour key each time. | ★★★ | L |
| D5 | **Atmosphere layers** | Depth and mood. | Haze, light shafts, dust in light, smoke, rain, heat shimmer — all in `src/fx`; at least one per scene. | ★ | S |

## E. Camera and editing
| # | What | Why | How | Impact | Effort |
|---|---|---|---|---|---|
| E1 | **Angle grammar on every shot** | Long runs of the same medium close-up of one face. | `shot-design` coverage + the repeat checker in `qa_shots.py` (already flags REPEAT); enforce ≤ 2 shots of the same size and angle in a row. | ★★★ | S |
| E2 | **Foreground layers passing the lens** | The cheapest way to look expensive. | One foreground pass per 2–3 shots (door frame, olive branch, crowd shoulder, lamp). | ★★ | S |
| E3 | **Variation of edit rhythm** | Same cut cadence every video = predictable. | Part 3's variation engine sets a rhythm profile per video. | ★★ | S |

## F. Sound and music
| # | What | Why | How | Impact | Effort |
|---|---|---|---|---|---|
| F1 | **Layered sound beds** | Top channels layer room, cloth, breath and distant life. Ours are thin. | 3–5 beds per scene, each ≤ −28 dB, crossfaded at cuts (`SoundEngine` already supports beds). | ★★ | S |
| F2 | **Download more real recordings** | FilmCow + the private pro library leave gaps (crowds, animals, period tools, fire, wind). | The free Sonniss GDC bundles (yearly since 2015; the 2026 bundle is 7.47 GB of WAVs) ([BPB](https://bedroomproducersblog.com/2026/03/16/sonniss-gdc-2026-bundle/)) — check each year's licence first (2024 added a no-AI-training clause). Freesound CC0 only. Keep them in the private repo, never in this public one. | ★★ | S (Owner downloads) |
| F3 | **A signature sound per video** + a channel sting | Memory and brand. | One recurring sound tied to the through-line object (Joseph: the breath on "he gets up"). A short 0.4 s channel sting hidden in the loop transition. | ★ | S |
| F4 | **Score per video** | Already the rule (own small ensemble per world). Keep it. | `make_score.py --prompt-file`. | ★ | — |

## G. Voice
| # | What | Why | How | Impact | Effort |
|---|---|---|---|---|---|
| G1 | **Pick ONE narrator and keep it** | Forgive v7 (owner's voice) vs v10 (Marcus) changed two things at once. | Decide after the next 3 videos' numbers (same voice for all 3). A consistent voice = brand. | ★★ | S (Owner) |
| G2 | **Performance direction** | Flat reads lose people in the middle. | Mark emphasis words and 1 deliberate pause in the script; generate 3 takes per line and choose the best (already done for repairs). | ★★ | S |

## H. Text and graphics
| # | What | Why | How | Impact | Effort |
|---|---|---|---|---|---|
| H1 | **In-picture text at phone size** | Ledgers, tablets and verse tags are too small. | A rule + check: any word drawn inside the picture ≥ 46 px cap height at 1080 wide (a new `qa_text_size.py`, or extend `qa_ui_zone.py`, which already reads the words on screen). | ★★★ | S |
| H2 | **A verse-card system** | Scripture on screen is a channel rule; make it beautiful and recognisable. | One designed card (reference + 1 short line) that animates the same way every time — a brand asset. | ★★ | S |
| H3 | **Diagrams and maps** | Maps already exist (`illustrated-maps`). Add simple diagrams (timelines, family trees, "who speaks" ledgers) as reusable components. | A `Ledger`, `Timeline`, `Tree` kit. | ★★ | M |

## I. Accuracy and research (detail in Part 4)
| # | What | Why | How | Impact | Effort |
|---|---|---|---|---|---|
| I1 | **Primary-source library** | Faster, deeper, checkable research. | Public-domain/open texts: World English Bible (public domain), Berean Standard Bible (public domain since 2023), SBLGNT Greek (free licence), the LXX (Swete, public domain), the Church Fathers (CCEL, public domain translations), STEP Bible data (CC BY), OpenBible.info geocoding (CC BY), Natural Earth (public domain) for maps, Met/Getty open-access art for period references. | ★★ | M |
| I2 | **A source sheet for every video** | Kurzgesagt publishes one. Trust → shares → sponsors. | `docs/<video>/sources.md` + a pinned-comment version. | ★★ | S |

## J. Measurement and learning loop
| # | What | Why | How | Impact | Effort |
|---|---|---|---|---|---|
| J1 | **Automatic analytics pull** | We are guessing without the numbers (Part 1). | YouTube Analytics API (owner signs in once): views, engaged views, average view %, likes, shares, subscribers, and the per-video **audience retention** curve. `engagedViews` is now in the API ([metrics](https://developers.google.com/youtube/analytics/metrics)). "Stayed to watch" is a Studio figure — the owner reads it in Studio. Build `tools/yt_stats.py` → `docs/stats/<date>.csv`. | ★★★ | M |
| J2 | **One change per video, a decision log** | Learn what works. | Already in `opener_log.md` / `diagnose_retention.py`. Add a column for the variation profile (Part 3). | ★★ | S |
| J3 | **Comment mining** | Viewers tell you the next video. | Weekly: copy the top 50 comments → cluster questions → idea bank. | ★★ | S |

## K. Pipeline and speed
| # | What | Why | How | Impact | Effort |
|---|---|---|---|---|---|
| K1 | **Templates per series** | Faster production with variety inside. | A series template = opener family pool + colour key pool + set pool + caption style + loop style. | ★★ | M |
| K2 | **Render on the owner's PC or in the cloud** | Cloud renders are slow (2 CPU). | The owner's PC GPU (already set up for Blender), or Remotion Lambda later if budget allows. | ★ | M |

## L. Channel and business
| # | What | Why | How | Impact | Effort |
|---|---|---|---|---|---|
| L1 | **Long-form from Shorts** | Shorts ads pay ~$0.03–0.07 / 1,000 views; long-form pays far more (SUSTAINABLE_CHANNEL_PLAN). | Every 6–8 Shorts in a series → one 8–12 min long video with new connecting narration. | ★★★ | M |
| L2 | **Sponsor-ready media kit** | Bible apps, publishers, seminaries and Christian education platforms sponsor clean, accurate content. | A one-page kit: audience, numbers, values, accuracy process, sample videos (Part 4). | ★★ | S |
| L3 | **Community** | Comments and shares are signals; a Patreon/membership pays. | Pinned question every video; reply to the first 20 comments within an hour; a monthly "you asked" video. | ★★ | S (Owner) |

---

## The order I would do it in
**Next 3 videos (fast wins, all S effort):** A1 series names · A2 metaphor board · A4 countable filter · D1 colour key by
act · E1 angle grammar · H1 text size check · F1 layered beds · C4 match cuts · G1 voice decision · J2 log.
**Next 10 videos (the big builds):** B2 adult face · B3 pose library · D2 period prop kit · H2 verse card ·
J1 analytics pull · B4 lip-sync chart · C1 hero animation each video.
**Next 30 videos:** B1 true turnaround views · D4 the 9 hero sets · B5 design bibles · B6 crowds · L1 long-form ·
L2 media kit.

## What the owner can do that I can't
- Send the Studio numbers (Part 1 §5) — or sign in once for the analytics tool (J1).
- Download the Sonniss bundles into the private repo (F2).
- Find one theology reviewer (A6) and decide the narrator (G1).
- Film 5 short phone clips of himself acting key actions (B3, motion-lab `/act-it-out`).
- Reply to comments in the first hour.
