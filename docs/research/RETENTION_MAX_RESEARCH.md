# RETENTION MAX — research report (Christian channel / Lampstand, 2026-12-16)

Owner's brief: get "stayed to watch" as close to 80 % as is truly achievable and average % viewed above 80 %, in this order:
(1) frames 0–60, the swipe decision; (2) seconds 2–7, the hook pays off; (3) holding to the last line + the loop.
Audience: Christians of every tradition plus seekers and skeptics, adults 25–65+.

**Honest headline.** No source can promise 80 %. YouTube publishes no benchmark and no threshold. The only large measured
swipe dataset (Galloway 2023, 5,400 Shorts) says winners usually sit at 70–90 % and under 60 % rarely performs. One top creator
(Jenny Hoyos) says the average is about 70 %, hers sit at 80+ and her viral ones at about 85 %. So: **70 % is the floor to hold
every time, 75–80 % is a strong channel, 85 % is a rare outlier.** Our best is 70.3 % (Joseph); our worst is 50 % (Forgive v7).

**What our own data says (it outranks everything else here).** Joseph (70.3 %) and Forgive (50 % / 59.1 %) are almost the same
on every PICTURE number: motion in second one, a visible event by 1.3 s, the first cut at 2.17 s, the first word by 0.12 s.
Forgive was even brighter and had the headline. They differ on MEANING: is the frame-0 subject the subject of line 1, is it
someone a Christian already knows, does the first cut keep it, is the hook a concrete checkable fact about a known story,
and does the first proof arrive by ~7 s. Our old tools scored the picture only, so they ranked Forgive v7 ABOVE Joseph
(86 vs 73), the opposite of reality. The new 0–7 s scorecard (`tools/hook_scorecard.py`) ranks them correctly.

Evidence tags (same as FIRST_2_SECONDS_RESEARCH): **[Y]** YouTube/Google official · **[S]** peer-reviewed study ·
**[D]** large-sample data (creator/vendor) · **[C]** creator consensus / first-person claim · **[O]** our own measurement ·
**[I]** inference (reasoned, not measured) · **[F]** folklore — do not use. Pre-2024 sources are marked *(pre-2024)*.

---

## 1. Gap list (written before the research, from what the repo already had)

| Area | Status before this pass | What this pass changed |
|---|---|---|
| Frame 0 picture (light, contrast, subject size, motion, sound) | **Covered well** (FIRST_2_SECONDS §1–§2, qa_first2s F1–F12) | Kept, but measured as NOT what separated our winner from our loser → demoted to floors (§4) |
| Headline on screen from frame 0 | Covered, required | **Weakened by our data**: Joseph had none and won; Forgive had one and lost → words by 0.5 s is enough (captions count) |
| Eye contact by frame 3–6 | Covered, required | **Contested evidence** for cartoon faces (area 2 #11–12) → kept as a choice, not a rule |
| Subject continuity (frame 0 → line 1 → first cut) | **Weak** (AUDIENCE_FIT had "familiar figure"; LESSONS Forgive v8 had "keep Jesus through the cut") | **Now measured and scored** (S1–S3) |
| Promise → first proof timing | **Weak**: retention-script said "first instalment by ~12–18 s" | **Moved to ≤ 7 s** (Joseph's ledger at 2.9–5 s; Forgive's first insight at 12.5 s) |
| Concrete vs abstract hook | Untested | Scored (S4): n = 3, hypothesis |
| 7 s → end (re-hooks, payoff, loop) | Covered as craft (retention-script §2) | **No study supports exact re-hook spacing**; kept as craft, cleaned of Zeigarnik |
| Older viewers (pace, reading, captions) | **Untested** | New evidence: speech pace (S, n ≈ 330/arm), reading speed (S, 190 studies), contrast (S) |
| Christian-audience specifics | **Weak** (CHANNEL_DIRECTION voice rules only) | New: Barna/Gloo 2026 AI-and-Scripture fears, ICWSM 2025 comment study, AI-slop survey |
| Proven by our numbers | 4 videos with stayed %, 2 curves | Re-analysed frame by frame (§2) |

---

## 2. Our data — frame by frame (Joseph vs Forgive v7 vs Forgive v10)

Videos analysed: `joseph_v2.mp4` (the live upload, 41.6 s), `forgive_v7.mp4` (48.6 s), `forgive_v10.mp4` (49.4 s, live), plus the
curves `docs/joseph/retention_curve_2026-12-14.csv` and `docs/forgive/retention_curve_2026-12-14.csv`. No screenshots were
attached to the brief, so these files from the repo and the owner's Downloads folder were used.

### 2a. The headline numbers [O]
| | Joseph | Forgive v10 | Forgive v7 |
|---|---|---|---|
| Stayed to watch | **70.3 %** | 59.1 % | 50 % |
| Average view duration | 87.5 % | ≈ 77 % | — |
| Curve: start → 12 s → end | 167 → 95 → 69 | 145 → 89 → 52 | — |
| diagnose_retention.py | WORKING opening · loop/rewatch | HOOK is the constraint · mid-clip cliff −9 at 16–20 s · slow bleed −0.97/s · early bump −16 at 4–6 s | (HOOK, 50 %) |

### 2b. The first 7 seconds, side by side [O]
| Second | Joseph (70.3 %) | Forgive v7 (50 %) | Forgive v10 (59.1 %) |
|---|---|---|---|
| Frame 0 | Joseph's face (the hook's subject), dim, eyes closed | a **stranger** (the debtor) holding a DEBT tablet, under "COULDN'T GOD JUST FORGIVE US?" | **Jesus on the cross** (familiar, = the question's subject), bright, same headline |
| 0–1 s | "The man who raised **Jesus**" — eyes **snap open** at ~0.5 s (a visible event) | "Couldn't God just forgive us?" — picture nearly frozen | same line — darkness starts rolling in at 0.8 s |
| 1–2 s | "**never** speaks" (key word 1.82 s) | "Try it yourself." | "Try it yourself." |
| First cut | 2.17 s — **Joseph** walking with the donkey ("NOT ONE") | 2.17 s — over-the-shoulder POV ("YOURSELF") | 2.17 s → the **stranger** ("A MAN") |
| 3–5 s | "not one sentence anywhere in the Bible" + a **WHO SPEAKS? ledger**: Mary ✓, Zechariah ✓, Elizabeth ✓, shepherds ✓, JOSEPH — = the first **proof** at 2.9 s | "A man owes you a year's wages in silver." (a role-play SET-UP) | same set-up |
| 5–7 s | Mary, "JOSEPH'S BRIDE-TO-BE" — the story starts, same world | "His hands are empty, so you wipe his tablet clean." | same |
| First real insight | 2.9 s | 12.6 s ("The debt moved") | 12.5 s |
| Curve 4–6 s | −9 (130 → 121 → 115) | — | **−16** (116 → 100) |

### 2c. Measured picture numbers (text masked out so captions don't count as motion) [O]
| | Joseph | Forgive v7 | Forgive v10 |
|---|---|---|---|
| Motion, second 0–1 | 2.37 | 1.52 | 2.75 |
| Biggest change 0.15–1.3 s | 8.8 | 7.8 | 10.2 |
| First cut | 2.17 s | 2.17 s | 2.17 s |
| Motion, 2–7 s | 2.55 | 2.76 | 2.82 |
| Frame-0 luma / range | 73 / 146 | 99 / 163 | 130 / 189 |
| Headline on frame 0 | no (word captions) | yes | yes |
| First word | 0.12 s | 0.10 s | 0.08 s |

**Reading it.** On every picture number Forgive equals or beats Joseph. Forgive v10 was the brightest, most colourful, most
moving and had the headline, yet it lost 11 points of "stayed" to Joseph. The differences are all in meaning:
1. **Subject match** — frame 0 shows the person line 1 is about (Joseph ✔; v7 ✘ a stranger stands in for "God"; v10 ✔).
2. **Familiar figure** — a figure Christians already know (Joseph ✔, Jesus ✔, a stranger ✘). v7 → v10 changed ONLY this
   (stranger → Jesus) and stayed rose **+9 points** (50 → 59.1).
3. **The first cut keeps the subject** — Joseph ✔; v10 cut from Jesus to the stranger → the **−16 bump at 4–6 s** (the
   steepest 2 s in the curve).
4. **Concrete, checkable hook about a known story** ("never speaks — not one sentence") vs an abstract doctrine question.
5. **First proof by ~3–5 s** (the ledger) vs a 10-second role-play set-up before any insight.

These are hypotheses from **n = 3 videos**. They agree with everything the outside research says (§3), but they are not yet
proven. The testing plan (swipe-stopper `references/TESTING_PLAN.md`) is how they become rules or get dropped.

### 2d. The tools before and after [O]
| Tool | Joseph | Forgive v10 | Forgive v7 | Ranks like reality? |
|---|---|---|---|---|
| qa_first2s (old) | **FAIL** (no headline) | WARN | WARN | ✘ |
| qa_retention (old) | 73 | 86 | 86 | ✘ (its caption band missed the y 62–72 % captions: Joseph 34 %, Forgive 12 % "mute coverage", both wrong) |
| **hook_scorecard (new, 0–7 s)** | **100** | **75** | **65** | ✔ |
| **qa_retention --plan, CAP_BAND=auto (new)** | **94** | **84** | **80** | ✔ |
| Christmas v4 (uploaded 2026-12-16, no numbers yet) | — | — | — | hook score **62** = PREDICTION: stayed ≤ ~60 % |

---

## 3. Evidence table (the findings that changed or confirmed a rule)

### 3a. The Shorts feed (official)
| # | Claim | Source | Type | Sample | Conf. | How it applies |
|---|---|---|---|---|---|---|
| Y1 | "Stayed to watch" = share of plays past "the initial seconds"; the number of seconds is not published | support.google.com/youtube/answer/12220281 | [Y] | — | high | Treat the first ~2–3 s as the exam; never optimise to a made-up second count |
| Y2 | Engaged views exclude loops; average view duration and average % viewed are computed ONLY on stayers | same | [Y] | — | high | A loop never raises "stayed". APV hides swipes — always read it beside stayed % |
| Y3 | Views count "from the first frame" (Shorts 2025-03-31, all formats 2026-08-24); "no change to recommendations" | blog.youtube/inside-youtube/engaged-views-youtube-explained (2026-08-19) | [Y] | — | high | The public view count is not a quality signal |
| Y4 | Recommendation signals = appeal, engagement, satisfaction (surveys); opening seconds "matter most" for Shorts | answer/16559650; SEJ on Todd Beaupré 2025 | [Y] | — | high / medium | Three checks: stop the swipe, hold, leave them glad. An over-promising hook can win the swipe and lose satisfaction |
| Y5 | New Shorts are tested on a small audience, then widened by response ("the audience is the algorithm") | Todd Sherman via TechCrunch / OutlierKit *(pre-2024, secondhand)* | [Y] | — | medium | Judge a video on stayed % after ≥ 1,000 shown in feed, not day-1 views |
| Y6 | "Inauthentic content": repetitive, templated, mass-produced videos lose monetisation; a consistent intro/outro and a series with a distinct storyline per video are allowed | answer/1311392 (2025-07) | [Y] | — | high | Variation-engine stays; sameness, not AI, is the policy risk |
| Y7 | AI label does not change recommendations; non-realistic animation needs no label | answer/14328491; blog 2026-05-27 | [Y] | — | high | Ticking the box for the AI narrator costs nothing in reach |
| Y8 | Don't delete and re-upload a Short (can be seen as spam) | Sherman 2023 *(pre-2024)* | [Y] | — | medium | Never re-upload to "retest" a hook |

### 3b. Benchmarks — what separates 60 / 75 / 85 %
| # | Claim | Source | Type | Sample | Conf. | How it applies |
|---|---|---|---|---|---|---|
| D1 | Best Shorts usually 70–90 % viewed-vs-swiped; < 60 % rarely performs; 60–70 % unclear | Galloway, threadreaderapp.com/thread/1646898356419981315 *(pre-2024)* | [D] | 5,400 Shorts, 33 channels, 3.3 B views | medium-high | Our 50–70 % = trouble zone to edge. 70 % = floor |
| D2 | Average swipe ratio ≈ 70 %; "mine sit at 80+"; "I aim for 85 % because all of my viral videos are in that range"; swipe ratio matters more than retention | Jenny Hoyos, news.trykarat.com (2024-11) | [C] | one top creator | medium | 75–80 % solid, 85 % stretch |
| D3 | Longer Shorts that hold did better; AVD matters more than length | Galloway *(pre-2024)* | [D] | as D1 | medium | 30–55 s is no penalty when it holds |
| D4 | Median view-through of Shorts ≈ 45 %, top 10 % ≈ 91 % (all lengths) | quso.ai (2026-06) | [D] | Shorts N undisclosed | low-medium | Our APV 77–88 % is already top-tier for 40–50 s |
| D5 | Median views by length peak at 11–20 s; 31–45 s: 347; 46–60 s: 188 | quso.ai/research/youtube-shorts-length (2026-06) | [D] | 108,138 Shorts | medium (views, not retention; confounded) | Length must be earned by structure: shortest length that lands |
| D6 | No public benchmark of retention by length or for faith / history / education Shorts | area 3 search | gap | — | — | Our own last-10 is the only valid baseline |
| D7 | "71 % decide in 3 s", "1.7 s", "52 → 71 % after a hook change" | blogs, Telegram, a thesis | [F] | none | — | Never quote |

### 3c. Attention science — 0–2 s and 2–7 s
| # | Claim | Source | Type | Sample | Conf. | How it applies |
|---|---|---|---|---|---|---|
| S1 | In short-video feed logs most skips happen in the first ~5 s | arXiv 2504.03107 (2025) | [S]/[D] | 12.7k + 27k users | medium-high | The 0–5 s window is where the loss is |
| S2 | Swipe timing is video-specific; good videos lose people late, not early | Dashlet, arXiv 2204.12954 *(pre-2024)* | [S] | TikTok traces | low-medium | A single curve shape isn't universal: read ours |
| S3 | Abrupt onsets and approaching motion capture attention; looming specifically is contested | Yantis & Jonides 1984; Franconeri & Simons 2003 vs Abrams & Christ 2005 *(pre-2024)* | [S] | lab | medium / low | Something already moving on frame 0; push in, never pull back — a tie-breaker, not a guarantee |
| S4 | Surprising change pulls gaze (Bayesian surprise beats contrast: AUC 0.70 vs 0.60) | Itti & Baldi 2009, PMC2860069 *(pre-2024)* | [S] | 16 viewers, 50 clips | medium | A visible EVENT by ~1 s (eyes snapping open, a shadow arriving) — Joseph had one |
| S5 | Direct-gaze capture is mixed, weakest for schematic/cartoon faces | PMC8794969 review | [S] | small labs | low-medium | Eye contact is a choice, not a rule; a familiar figure + an event is the safer anchor |
| S6 | Adults read ≈ 238 wpm (≈ 4 words/s); older adults slower | Brysbaert 2019 (190 studies, 18,573 people) | [S] | large | high | Hook text 3–5 words; ≤ 4 words for the 60+ share |
| S7 | Older adults (65–79) are hurt more by low-contrast text | Warrington 2018, PMC6233613 | [S] | 16 per group | medium | Thick outline, high contrast — already our caption style |
| S8 | Curiosity tracks a half-known answer; the picture on screen while the question is open is remembered better | Kang 2009; Gruber 2014, PMC4252494 *(pre-2024)* | [S] | ≈ 19–27 | medium-low | Ask about a story they half-know; keep the key picture up while the question is open |
| S9 | **Zeigarnik (unfinished = remembered) failed to replicate** | Ghibellini & Meier 2025 meta-analysis | [S] | meta | high | Stop citing it; "open loop" works through curiosity, not memory |
| S10 | Older adults scored lower at ~2× speech (~314–332 wpm); 157–166 wpm was fine | Murphy, Hoover & Castel 2023, PMC10330257 | [S] | ≈ 330 per arm × 3 | medium-high | Keep Marcus at 150–165 wpm; never speed or compress lines (matches "never time-stretch") |
| S11 | Older listeners gain more from inserted pauses; time-compressed speech hurts them most | review PMC6377055 *(pre-2024)* | [S] | various | medium | 0.3–0.5 s pauses before key lines are a feature, not dead air |
| S12 | Intact causal order raises narrative transportation (d = .44) | PMC5954649 | [S] | 82 | medium | But/therefore order; never scramble cause and effect |
| S13 | Interesting-but-irrelevant details cost comprehension (seductive details) | Sundar & Adesope 2020, 58 studies | [S] | > 7,500 | high (learning, not retention) | Fill the frame only with what serves the current line |
| S14 | Faster edits raised arousal + memory (young adults); no study isolates edit rate × age | Lang et al. 2000 *(pre-2024, abstract)* | [S] | — | medium | Cuts are fine when motivated by a word; keep them related |
| S15 | Promise mismatch at 3–7 s | — | **no study found** | — | — | Rests on our own curve (−16 at 4–6 s) + practitioner logic. Mark it as such |

### 3d. Holding to the end and the loop
| # | Claim | Source | Type | Conf. | How it applies |
|---|---|---|---|---|---|
| H1 | No peer-reviewed study of re-hook spacing, story-vs-explainer drop-off or loop endings | area 5 search | gap | — | Re-hook at 35–60 % and answer at 60–75 % stay as CRAFT to test on our curves |
| H2 | Re-engagement points (~min 3 and ~6 in long-form); "if they survive the first half they usually finish"; abrupt endings; don't signal the end | MrBeast production memo (2024 leak, authenticity unconfirmed) | [C] | low for Shorts | Matches our hidden ending; the numbers don't transfer |
| H3 | A loop raises total watch time and APV (can pass 100 %) but never "stayed" or engaged views | [Y] Y2 + vidIQ case *(pre-2024)* | [Y]/[D] | high / low | Loop = a bonus at the end, never a fix for the swipe |
| H4 | Captions help comprehension mostly for non-native viewers; no word-by-word vs phrase data; no 60+ data | Montero Perez 2013 *(pre-2024)* | [S] | medium | Keep captions for mute viewers; test phrase vs word pops later |
| H5 | Music/sounds added to narration reduced learning (coherence) | Moreno & Mayer 2000 *(pre-2024)*; 2023 meta-analysis blocked | [S] | medium | Keep the score low and let it drop on fact lines (already −28/−38 dB) |
| H6 | Listeners spot ElevenLabs clones unreliably | Barrington et al. 2025, PMC11958761 (604 listeners) | [S] | high | The "AI" swipe is a whole-package judgement (stiff motion, flat tone, generic picture), not the voice alone |

### 3e. Christian-audience specifics
| # | Claim | Source | Type | Sample | Conf. | How it applies |
|---|---|---|---|---|---|---|
| A1 | 20 % of US adults watch religion videos online (45 % of highly religious); age makes little difference among watchers | Pew 2023 *(pre-2024)* | [D] | large | medium-high | Plan for 40–65+ viewers too: pace, text size, contrast |
| A2 | 83 % of practicing Christians worry AI will misinterpret Scripture; 60 % say AI advice is not as trustworthy as a pastor | Barna/Gloo (fielded Nov 2025, pub. 2026) | [D] | n = 1,514 adults, 442 pastors | high | Scripture text + reference on screen, sources pinned; the voice is a storyteller citing sources, never an authority |
| A3 | Christian comments: 60 % stance-taking, 52 % agreement, doctrine the top topic; awe the top emotion (33 %), anger 7.5 % | ICWSM 2025, arXiv 2509.10957 | [S] | 1,100 videos, 1.92 M comments | medium | A fair doctrinal question invites comments; aim for awe, not outrage |
| A4 | > 80 % say AI video pulls them out of the story; evangelical/non-denominational the most negative (58 % detractors), Orthodox least (35 %) | Story Radius survey via Christian Today (2025) | [D] (company survey) | n = 512 | medium-low | Our core audience is the most allergic to "AI slop": visible craft (acting, physics, real Scripture text) in the first seconds matters |
| A5 | AI Bible videos split viewers: "blasphemy" / "trivialises" vs "brings the Bible to life" if faithful | Crosswalk 2025, NPR 2025 | news | anecdotal | medium-low | Reverence + accuracy are the condition of approval; never "action-movie" Scripture |
| A6 | Objection to AI imagery that copies icons (Catholic commentary, Pope Leo XIV on AI art) | NCR 2025; news | opinion | — | low-medium | Stay clearly illustration, never AI-icon style |
| A7 | Forwarding a video implies endorsing it | WhatsApp motive studies (not faith-specific) | [S] | various | low-medium | [I] A Short gets shared to family/church chats only when it is safe to forward: accurate, reverent, not embarrassing |
| A8 | Top faith Shorts: the title/frame states the whole promise on mute; a familiar story/slogan + one hidden or wrong detail; fair both-sides controversy; personal topics (prayer, marriage, 3 AM, grief); calm voice; no greeting; generic devotional text-over-nature stays at 1–10 k | teardown (§5) | [D] titles/views + [I] | 19 channels | medium-low | Supports subject match, familiar figure, concrete hidden detail, no generic devotional |
| A9 | Series part 2s decay (135 k → 26.6 k); a "comment AMEN" CTA does not rescue a generic Short | teardown | [D] | 1–2 channels | low | Don't plan on sequels or CTAs to fix weak topics |

---

## 4. What this means for the rules (summary; full rules in swipe-stopper `references/PLAYBOOK_0_7S.md`)

1. **Meaning beats polish in 0–7 s** [O, n = 3 + teardown A8]: frame-0 subject = line-1 subject = a figure Christians know,
   kept through the first cut; the hook is a concrete, checkable fact about a known story; the first piece of PROOF lands by
   ~5 s (≤ 7 s). These are 55 of the 100 scorecard points.
2. **The picture rules become floors** [O]: motion + an event by ~1.3 s, sound on frame 0, words on screen by 0.5 s
   (captions count — the headline is a good default but no longer a FAIL), first cut 1.8–3.2 s, light floor luma ≥ 55 /
   range ≥ 120 (was 75/150: Joseph won at 73/146).
3. **Eye contact is optional** [S5 contested for cartoon faces]; a visible EVENT on the subject by ~1 s is the stronger bet [S4, O].
4. **Promise → paid**: first proof ≤ 7 s, no answer before 8 s, re-hook 35–60 %, answer 60–75 %, payoff = last line [O + craft].
5. **Pace for 25–65+**: Marcus at 150–165 wpm, real pauses before key lines, hook text ≤ 5 words, thick high-contrast text [S6, S7, S10, S11].
6. **Christian trust layer**: Scripture text + reference on screen, sources pinned, no AI-icon look, awe over outrage, safe to forward [A2–A7].
7. **Loop** is a bonus for APV, never a fix for "stayed" [Y2, H3].

## 5. Teardown table (19 channels; vidIQ metadata, titles; frame 0 / first words could NOT be observed)

YouTube pages and transcript sites would not load for the research agent, so frame 0, first words, first cut and comments are
**inferred from titles and format [I]** or unknown [U]. Views are vidIQ lifetime views of each channel's ~48 latest uploads.

| Channel | Top Short (title) | Views | Len | Promise on mute / structure [I] | Lesson |
|---|---|---|---|---|---|
| JesusBYS (5.45 M subs) | "Jesus Heals the Dying Sun and Saves the Sea" | 24.08 M | 0:32 | title = the whole premise; animated parable; ends on resolution | familiar figure + an impossible problem; reach ≠ our lane (fantasy) |
| JesusBYS | "Jesus Rebuilds the Broken Soldier From Clay" | 7.06 M | 0:33 | same template | same |
| Bible Truths Animated (36 k) | "What happens when you keep praying: never prays vs prayed once vs never stopped" | 135 k | 0:25 | three-way comparison stated in the title | **three-way** family; 1 hit of 45 (topic > template) |
| Bible Truths Animated | "He made his cross lighter every day. The other carried all of it." | 16 k | 0:28 | two-person contrast | contrast works on personal topics |
| Bible Truths Animated | "Wide awake at 3 AM again?" | 10 k | 0:29 | "you" + time stamp | personal topics |
| Fr Mike / Ascension | "Glory to You, O Lord." | 125 k | 0:21 | known person, liturgical moment | known face + calm |
| Fr Mike / Ascension | "Fr. Mike sums up Christianity in one question" | 54 k | 1:02 | one-question promise | concrete promise |
| BibleProject | "Explore Psalms 1 and 2" | 61 k | 1:08 | Scripture-named, animated | Shorts ≈ 10–25 % of their long-form |
| Wes Huff | "Jesus IS NOT your example" | 745 k | 1:50 | familiar slogan + "wait, what?" | **myth-smash on a known phrase** |
| Wes Huff | "Ancient Christian hymn hidden in a letter" | 285 k | 2:32 | hidden detail inside a known text | **hidden-detail** family |
| Wes Huff | "What John Lennox thinks of Wes Huff" | 353 k | 0:21 | named authority | borrowed authority |
| Mike Winger | "Can you pass this quick Bible test?" | 298 k | 0:34 | participation quiz | viewer participation |
| Mike Winger | "Hit her so that the mark remains" | 307 k | 0:26 | shock quote → correction | not our lane (shock) |
| Gavin Ortlund | "The Early Church Was OBVIOUSLY..." | 116 k | 2:18 | truncated sentence = gap | fair controversy |
| Gavin Ortlund | "Praying to Saints Is Very Concerning" / "Can Women Be Pastors?" | 96 k / 77 k | 2:52 / 1:32 | denominational question answered fairly | both sides, named |
| Bishop Barron | "…brief stint as a dishwasher." | 108 k | 0:49 | personal, warm humour | warmth travels |
| Bishop Barron | "what's the criterion by which Christ the King will judge" | 84 k | 0:36 | question + Matthew 25 | Scripture-anchored question |
| Inspiring Philosophy | "Jesus is Yahweh @bartdehrman" | 76 k | 1:42 | debate clip + famous name | debate lane |
| Ruslan KD | "Christian gets ARRESTED IN CAMPUS for THIS" | 65 k | 2:23 | all-caps outrage | not our lane |
| Deep Bible Stories (435 k) | "Don't be quick to judge." | 4.1 k | 0:23 | generic devotional | **generic comfort doesn't travel** |
| Follow Jesus Christ (226 k) | "She came looking for ordinary water…" | 9.8 k | 0:35 | Scripture story + prayer | generic = low |
| "The AI Bible" | "If Moses had an iPhone" | ≈ 30 M | ~0:45 | modern gag, "Hey everyone, Daniel here" | huge reach, split reaction ("blasphemy") — not our lane |
| Zack D. Films (contrast) | "The Chipotle Bowl Ordering Hack" | 30.5 M | 1:00 | "How/Why [familiar thing] works" | familiar thing + hidden mechanism |
| Zack D. Films | "Why We Stay When We Should Leave" | 7.9 M | 0:44 | emotional "why" | — |
| Kings and Generals | "10,000 Nubian Archers Destroyed an Entire Arab Army" | 588 k | 2:50 | number + surprising outcome | big-number |
| Johnny Harris | "Three hours to get gas in Myanmar" | 769 k | 0:34 | concrete human detail | concrete beats abstract |

**Patterns.** (1) The promise is readable on mute from the title/first frame. (2) A familiar figure, story or slogan plus ONE
hidden or wrong detail is the teaching hook that reaches furthest (Huff 745 k / 285 k; Zack D. "how X works"). (3) Contrast
structures (A vs B vs C) on personal topics. (4) Calm voices; no greetings or intros. (5) Generic devotional Shorts stay at
1–10 k even on big channels. **Gap:** none of these frames could be measured. Next step (owner, 10 minutes): screen-record the
top 6 Shorts above and run `tools/qa_first2s.py` + `tools/hook_scorecard.py` on them.

## 6. What is still unproven (be honest with the owner)
- The five meaning checks rest on **3 of our videos** + title-level teardown + practitioner logic. No controlled test exists.
- No public data gives the stayed % of faith Shorts, or what separates 75 % from 85 % (only Hoyos's own channel).
- No study measures promise mismatch at 3–7 s, re-hook spacing, loop endings or word-by-word vs phrase captions.
- Older-viewer rules come from speech, reading and contrast studies, not from Shorts.
- "AI-generated content was the strongest predictor of viewer reactions" (ICWSM 2025): the **direction** was not read.
- Benchmarks (Galloway 2023) predate the March 2025 view-count change.

## 7. Blocked hosts / unreadable sources
- youtube.com (watch pages, channel Shorts tabs): only footer text → frame 0 / first words of other channels not observed.
- Transcript sites: unreachable. invidious.cleberg.net: DNS failure. chaindesk.ai: 404.
- journals.sagepub.com: HTTP 403 (2023 background-music meta-analysis).
- pubmed.ncbi.nlm.nih.gov: cookie wall. nature.com: login redirect. visualcognition.psych.northwestern.edu: timeout.
- Baptist Press (2026 State of the Bible): 403. scripture-engagement.org: SSL error. npr.org: timeout. Morning Consult: redirect.
- eMarketer (APV by industry chart): login wall. Metricool full report: form-gated. Galloway's X thread: used the Thread Reader copy.
- support.google.com/youtube/answer/12942618: 404. The 2026-10-01 "original content on Shorts" community post: body truncated.
- Binary PDFs (ddd.uab.cat JEMR, Gernsbacher): unreadable via fetch; Brysbaert 2019 was converted locally and read.

## 8. Files built from this report
- `tools/hook_scorecard.py` — the 0–7 s score (script stage + draft stage); `docs/<video>/hook_plan.json` per video.
- `tools/qa_first2s.py --plan`, `tools/qa_retention.py --plan` + `CAP_BAND=auto`, `tools/qa_all.py` (Christian videos only).
- `.claude/skills/swipe-stopper/references/PLAYBOOK_0_7S.md` (second by second), `SCORECARD.md`, `TESTING_PLAN.md`.
- Proof: `docs/christmas/HOOK_REPLAN_0_7S.md` (old 62 → new 100 on the script check).
- Raw research reports (6 areas, every URL, sample size and confidence): `docs/research/retention_max_sources/area1…area6`.
