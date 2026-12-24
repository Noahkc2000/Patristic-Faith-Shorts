---
name: channel-growth
description: Christian channel (Lampstand) — everything OUTSIDE the drawing that makes the channel feel and grow like a top channel. Premium sound (round-robin foley variants, a voice pocket carved in the score, act-by-act scores, the Lampstand signature sound on Scripture cards and the loop seam, phone-speaker mixing), series formats with Shorts seasons, packaging (frame 0, titles, captions file, thumbnails, descriptions, pinned comments, related video, channel page, trailer, Posts), posting rhythm, the 90-day plan. Load it when planning a video's sound or series, when mixing, before EVERY upload, and whenever the owner says growth, subscribers, sound, music, series, title, thumbnail, packaging, brand or "top channel". Not for the Jobs, Hard to Fathom (3D) or Stickman channels.
---

## WHAT TO DO (ten lines, added 2026-12-24)

1. Reach comes from what viewers do: they stay, they finish, they are satisfied (surveys, "not interested"), they share. Nothing else is a known lever.
2. NOT levers, in YouTube's own words: posting hour, posting more often, video length, tags, the AI label. Post when the video is ready.
3. Keep to one subject area, so the feed can learn who the channel is for.
4. Series: put the series name in the title of every part. That is a test, not a proven lever: log it.
5. Titles: name the known thing early. 3 to 10 words is what strong channels do (observed). YouTube's limit is 100 characters.
6. Never ask for a subscribe or a comment in the voice. One honest question goes in the pinned comment.
7. The swipe feed shows frame 0, not the thumbnail. The custom thumbnail shows on the channel page and in search (measured); subscriptions: not known.
8. Tick "AI use" for the score. Audience is "not made for kids": a video YouTube judges child-directed loses comments and saves, and YouTube can override the setting.
9. With every upload write down "Shown in feed", "Stayed to watch" and "Average viewed": `python tools/predict_log.py result <video> --stayed .. --shown ..`.
10. Shorts ads will not pay a small channel: the first long video is planned in `docs/research/ULTRA_2026-12/35_CHANNEL_PLAN.md`. The script path on one page: `docs/ideas/SCRIPT_AND_HOOK_CARD.md`.


# Channel growth — Lampstand (2026-12-16)

The drawing makes people stay; this skill is everything around it that makes a channel FEEL like a top channel and helps
YouTube find people for it. It builds on — never repeats — `docs/GROWTH_PLAYBOOK.md` (step-by-step: channel page, upload
steps, Posts, comments, long-form, collabs, calendar, money, account safety). Explain everything to the owner in plain words.
House rules still win: CHANNEL_DIRECTION (for every Christian, never labelled), honest hooks, reverence, hidden endings,
no thuds/sub hits, nothing under the hook sentence but the voice.

## The five moves (in order of value)
1. **Series, not one-offs.** 7 named series = 7 playlists = 7 Shorts seasons (references/SERIES_FORMATS.md). Same keys as
   the variation engine. Never the same series 3 in a row.
2. **Package every upload fully.** Title, captions file, description, pinned comment, related video, series, AI disclosure —
   `tools/qa_package.py docs/<video>/youtube.md` must have no FAIL (references/PACKAGING_CHECKLIST.md).
3. **Premium sound.** Variants instead of repeats, a carved voice pocket instead of pumping music, scores whose phrases turn
   on the act boundaries (references/SOUND_UPGRADE.md — exact levels).
4. **A brand you hear, not an intro you sit through.** The Lampstand signature: the verse tone on every Scripture card, the
   match-strike sting in the loop seam. Never at the start of a Short.
5. **Post when the video is ready + one change per video.** YouTube's own Help: publish time is not known to affect a
   video's long-term performance, quality comes before frequency, and a break is not penalised (page 16533387, read
   2026-12-24). Reading the numbers every Tuesday stays (references/PLAN_90_DAYS.md). [changed 2026-12-24: was "3
   Shorts/week, 1 Post/week"; audit W16]

## Tools (all opt-in; existing videos render unchanged)
| Tool | What it does |
|---|---|
| `python tools/make_sting.py` → `--install N` | builds the signature sounds (3 candidate sets; the owner picks by ear): `sig-verse.mp3`, `sting-loop.mp3`, `sting-full.mp3` in public/sfx/ (git-ignored; keep the chosen set in ../afa-sfx-private/christian/signature/) |
| `python tools/prep_sfx_variants.py` | whoosh/whip/pop/cloth ×4 + chime ×2 from different FilmCow recordings |
| `<SoundKit>` (src/engine/SoundKit.tsx) | drop-in for `<SoundEngine>`: variants (never twice running, ±1.5 dB), `verses` + `loopSting`, Christian guard (drops thuds/sub hits, 1 riser), foley budget warnings in the render log. Test: `npx tsx tools/test_soundkit.ts` |
| `python tools/music_carve.py score words out` | −7 dB in 250 Hz–4 kHz under speech, lows/air kept → `MusicBed duck={-34}`; `--stems a:10 b:3` stem mixer |
| `python tools/make_score_plan.py NAME --palette … --acts …` | ElevenLabs composition plan: one chunk per act (hook/build/re-hook/answer/turn/payoff), last chunk unresolved; `--compose`, `--stems` |
| `python tools/make_srt.py words.json out.srt` | the upload captions file from the exact word timings |
| `python tools/qa_package.py <pack> / --all` | checks the upload pack: title, thumbnail words, description, pinned comment, AI disclosure, series, related video |

## Where it plugs into the pipeline (docs/VIDEO_PIPELINE.md)
- /engage step (idea): pick the SERIES first (SERIES_FORMATS), then the variation engine picks the shape.
- Script: the series promise must be paid in the last line; the comment question fits the series.
- Sound: SOUND_UPGRADE §9 adoption checklist (voice → score plan → carve → SoundKit → master → mono + phone check).
- Upload: PACKAGING_CHECKLIST + `make_srt.py` + `qa_package.py`; then GROWTH_PLAYBOOK Part 3 steps.
- Weekly: numbers → `diagnose_retention.py` → one change → variation_log / opener_log.

## References
- `references/GROWTH_RESEARCH.md` — the evidence with sources and confidence levels (YouTube 2026, comparable Christian
  channels, Shorts↔long-form, posting rhythm, packaging, brand/sonic logos, sound).
- `references/SOUND_UPGRADE.md` — cheap vs premium, the full level map, carving, variants, act scores, the signature, phone
  translation, silence, voice, adoption checklist.
- `references/SERIES_FORMATS.md` — 7 series: promise, title patterns, frame-0 signature, structure, comment question,
  5 episode titles each; seasonal tentpoles; YouTube set-up.
- `references/PACKAGING_CHECKLIST.md` — frame 0, title, captions, thumbnail, description, pinned comment, related video,
  disclosure, channel page, trailer, Posts.
- `references/PLAN_90_DAYS.md` — 17 Dec 2026 → 16 Mar 2027, week by week, plus the weekly routine.
- Owner summary (plain English): `docs/research/CHANNEL_GROWTH.md`.
- WORLD SOUND (2026-12-18): `.claude/skills/sound-design/` — place beds, walla, synced footsteps, pause-seeking animal
  calls, distance + reverb per space, the dynamic voice pocket, `tools/qa_phone_mix.py` (per-word consonant check on a phone
  model) and the indexed legal sound library (`tools/sfx_find.py`). SOUND_UPGRADE.md here stays the score/signature plan.

## Never
Intros, logos or title cards at the start of a Short · "like and subscribe" in the video · clickbait words · a red ✕ on
Scripture · buying views · deleting and re-uploading a Short · posting filler to keep a schedule · committing sound files
(FilmCow/Sonniss/ElevenLabs audio stays git-ignored or in the private repo).

## 2026-12-21 What the large channels do that we can adopt (and one correction)

From `docs/research/2026-12-21_GREAT_STORY_ANIMATION.md` section 4. Each is ONE test on ONE upload, never all at once.

- **CORRECTION, posting hour.** Older lines here and in `references/GROWTH_RESEARCH.md`, `PLAN_90_DAYS.md` and
  `docs/channel/UPLOAD_CHECKLIST.md` say to pick the upload hour from Studio's "when your viewers are on YouTube".
  YouTube's Shorts lead has said that posting time and posting frequency are NOT levers for Shorts, and that a Short is
  tested on a small first audience whenever it goes up. A regular slot is fine for the owner's own rhythm. It is not a
  retention or reach tool, and a video is never held back to wait for an hour.
- **The passage in the title**, in brackets at the end: "... (John 2)". Seen on The Chosen's uploads. It tells a searcher
  the video is about the text and it is honest.
- **The series name where a viewer can see it** (title end or first line of the description). We plan series in the
  variation engine and then upload without the name.
- **One behind-the-scenes Short** ("how I drew the six jars", the owner's hands or screen in it). Such Shorts are among
  the biggest on two large Bible channels, and they answer the "AI slop" suspicion by showing the work.
- **A long video for Shorts to point to.** Every large channel in the niche has long videos beside its Shorts, and the
  "related video" link sends Short viewers there. Plan: `docs/research/ULTRA_2026-12/35_CHANNEL_PLAN.md`.
- **Whose voice in the long videos** (owner, Style Bible): "Long-form (later — my own voice)". "Same style rules. Slower pacing is fine."
  Newer: Marcus narrates every video for now (2026-12-05). The owner's own voice is a plan that waits for his word (docs/research/LOOK_TOOLS_VOICE_PLAN.md, 2026-12-11).
- **Money from the audience before money from ads** (BibleProject is fully crowd-funded). Not before the channel has
  viewers who return.
- **The risk to watch:** channels of template Bible Shorts are being called "AI slop" and YouTube's inauthentic-content
  policy page now names three groups (reported July 2026) [changed 2026-12-24: was "rules were widened"; audit W22]. Our protection is what we already do: a different story and shape every video, public
  sources, pictures drawn by our own code. Say so on the channel page.

## HONEST LIMITS (added 2026-12-24, after the research pass: `docs/research/TOPTIER_2026-12/03_HOLD_VIEWER_RESEARCH.md`)

- No independent dataset on Shorts retention exists. Outside "benchmarks" are vendors' samples.
- A typical early Short gets about 1,300 views in 30 days, and a channel's first ten Shorts show no rise (vidIQ, July 2026: strong as a description, not as advice).
- No animated faith channel in our sample has strong Shorts reach. The faith channels with huge Short numbers post invented Jesus stories, which this channel will never do.
- Subscriber count does not predict Shorts reach, and posting more often does not line up with views per Short (observed on public pages, one day).
- Whether a series name in the title helps is seen on one history channel only (weak).
- YouTube has not said that loops or replays lift reach. A replay raises views and watch time, not engaged views.
- From 1 February 2027 new Partner Program applicants need 8,000 watch hours or 20 million Shorts views, and Shorts ad sharing needs 10 million Shorts views every 90 days. Read the current numbers in Studio before planning on them.
