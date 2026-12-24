# Packaging checklist — everything a viewer sees before and around the video (2026-12-16)

Run `python tools/qa_package.py docs/<video>/youtube.md` on every upload pack (FAIL = fix first). The full upload steps are
in docs/GROWTH_PLAYBOOK.md Part 3; this page is the QUALITY bar for each piece. Honest packaging only: the video must pay off
exactly what the title, thumbnail and frame 0 promise (YouTube's misleading-metadata rule; CHANNEL_DIRECTION §3).

## 1. Frame 0 (the real "thumbnail" in the Shorts feed)
The feed shows frame 0, not the custom thumbnail. Follow swipe-stopper `references/FIRST_2_SECONDS.md`: one bright close
subject, eyes open (eye contact optional), the question as `<HookHeadline>` from frame 0 (5 words or fewer is the aim, 7 the
limit, not line 1 again), peak emotion already happening. The narrator's first word is the frame-0 sound, with nothing else
under the hook sentence but at most one soft real recording of something seen. [changed 2026-12-24: was "the whole hook",
"eyes on the viewer", "key word by ~1.0–1.2 s"; audit W4, W5, W7, W10] Series signature (SERIES_FORMATS.md) as a cue,
never a title card. `tools/qa_first2s.py` checks it.

## 2. Title (search + Shorts shelf + series page)
- Name the known thing early: the topic word people type within the first ~4 words. 3 to 10 words is what strong channels do
  (observed, not proven). YouTube's limit is 100 characters and it publishes no visible length. [changed 2026-12-24: was
  "≤ 50 characters (Shorts shelves cut longer titles)"; audit W17]
- Prefer the QUESTION or the plain claim the video answers: "Was Christmas Stolen From Pagans?", "Who Were the Nephilim?".
- Say the same tension as line 1 and frame 0 (hook stack), in different words — never a different promise.
- No ALL-CAPS words, no "!!", no emoji, no clickbait words (shocking, exposed, you won't believe, banned, proof…).
- Write 3 options: (a) the search phrase, (b) the curiosity version, (c) the series pattern. Pick (a) unless the curiosity
  version still contains the search phrase.
- Long videos: use Test & Compare (3 titles/thumbnails); Shorts can't, so learn from the search terms report.

## 3. Captions file (one minute, for viewers and for dubbing)
`python tools/make_srt.py src/data/NAME_words.json out/NAME.en.srt --fix "Nissa=Nyssa"` → Studio → Subtitles → English →
Upload file → With timing. Auto-dubbing starts from correct text; deaf viewers can use it. No YouTube statement says search
reads it [changed 2026-12-24: was "Search reads it"; audit W22].

## 4. Custom thumbnail / cover (channel page, search, Shorts series; subscriptions: not known)
THUMBNAILS.md (apostolic-shorts) is the standard: one warm-lit face readable at 180 px, ≤ 3 words that ADD a question the
title doesn't ask, no arrows/circles/shock faces, no Orthodox cross. For a Short, upload our own ThumbKit
image: custom Shorts thumbnails are open to every creator since 23 Nov 2026 (9:16, 2160 × 3840). The swipe feed still shows
frame 0. [changed 2026-12-24: was "where custom Shorts thumbnails are offered"; audit W22] `qa_package.py` K1 warns when the
thumbnail words only repeat the title (example found: Hell — "FIRE. / OR DARKNESS?" repeats "Is Hell Fire or Darkness?").

## 5. Description (house rule 2026-12-05)
1–2 plain sentences (the question and the answer's direction), ONE sources line, 3 hashtags with #Shorts first
(#Shorts #Bible #<topic>). Detailed sources go in the pinned comment. `qa_package.py` D1.

## 6. Pinned comment
The full sources + ONE honest question people answer from their own life (ENGAGEMENT_SIGNALS §1). Post and pin it when
you publish. Answer comments because it builds regular viewers; no source exists for a first-hour effect [changed
2026-12-24: was "reply to the first comments in the first hour"; audit W16]. A day later, pin a great viewer answer instead.

## 7. Related video, playlist, series
- Related video (under every Short): the best long video on the topic, else the best Short of the same series.
- Playlist + Shorts series: every upload goes into its series (SERIES_FORMATS.md). `qa_package.py` S1/R1 warn.

## 8. Disclosure and settings (non-negotiable)
- "AI use: Yes" whenever the Marcus AI voice or an AI score is used [changed 2026-12-24: the box was called "Altered or
  synthetic content"; audit W22]. Keep the old name in the pack as well: `qa_package.py` A1 fails without it.
  2026-12-16 check: canon, moment, one_letter_3d, prayer, sack1204, war and wisemen packs never mention it — open those
  uploads in Studio and confirm the box is ticked.
- Not made for kids · Category Education · Language English (needed for auto-dubbing) · comments held for review on links.

## 9. Channel page (once, then each quarter)
- Name, handle, picture (the lamp, readable at 40 px), banner (phone-safe centre strip), the one-sentence promise in About:
  "Hard questions about the Christian faith, answered from Scripture and real history — animated. For every Christian."
- Trailer for non-subscribers: the best "stayed %" Short, or a 45 s cut: 3 hooks from different series (2–3 s each), the
  promise line, the verse tone, the loop sting → end. No "welcome to my channel".
- Featured rows = one per series (SERIES_FORMATS.md) after "Popular".

## 10. Posts (now recommended from the Shorts feed)
One image post a week minimum: a sourced "did you know" card in the verse-card style, a poll for the next episode of a
series, or a behind-the-scenes still (sketch → final) that shows the craft (our answer to AI-slop channels). Never
"comment Amen", never fake giveaways.
