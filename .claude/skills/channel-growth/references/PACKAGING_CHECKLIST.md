# Packaging checklist — everything a viewer sees before and around the video (2026-12-16)

Run `python3 tools/qa_package.py docs/<video>/youtube.md` on every upload pack (FAIL = fix first). The full upload steps are
in docs/GROWTH_PLAYBOOK.md Part 3; this page is the QUALITY bar for each piece. Honest packaging only: the video must pay off
exactly what the title, thumbnail and frame 0 promise (YouTube's misleading-metadata rule; CHANNEL_DIRECTION §3).

## 1. Frame 0 (the real "thumbnail" in the Shorts feed)
The feed shows frame 0, not the custom thumbnail. Follow swipe-stopper `references/FIRST_2_SECONDS.md`: one bright close
subject, eyes open on the viewer, the whole hook as `<HookHeadline>` from frame 0, peak emotion already happening, key word
heard by ~1.0–1.2 s, a sound on frame 0 (voice only under the hook sentence). Series signature (SERIES_FORMATS.md) as a cue,
never a title card. `tools/qa_first2s.py` checks it.

## 2. Title (search + Shorts shelf + series page)
- ≤ 50 characters (Shorts shelves cut longer titles); the topic word people type within the first ~4 words.
- Prefer the QUESTION or the plain claim the video answers: "Was Christmas Stolen From Pagans?", "Who Were the Nephilim?".
- Say the same tension as line 1 and frame 0 (hook stack), in different words — never a different promise.
- No ALL-CAPS words, no "!!", no emoji, no clickbait words (shocking, exposed, you won't believe, banned, proof…).
- Write 3 options: (a) the search phrase, (b) the curiosity version, (c) the series pattern. Pick (a) unless the curiosity
  version still contains the search phrase.
- Long videos: use Test & Compare (3 titles/thumbnails); Shorts can't, so learn from the search terms report.

## 3. Captions file (one minute, real reach)
`python3 tools/make_srt.py src/data/NAME_words.json out/NAME.en.srt --fix "Nissa=Nyssa"` → Studio → Subtitles → English →
Upload file → With timing. Search reads it; auto-dubbing starts from correct text; deaf viewers can use it.

## 4. Custom thumbnail / cover (channel page, search, subscriptions, Shorts series)
THUMBNAILS.md (apostolic-shorts) is the standard: one warm-lit face readable at 180 px, ≤ 3 words that ADD a question the
title doesn't ask, no arrows/circles/shock faces, no Orthodox cross. For a Short, pick the cover in the app from the best
frame, or upload the ThumbKit image where custom Shorts thumbnails are offered. `qa_package.py` K1 warns when the
thumbnail words only repeat the title (example found: Hell — "FIRE. / OR DARKNESS?" repeats "Is Hell Fire or Darkness?").

## 5. Description (house rule 2026-12-05)
1–2 plain sentences (the question and the answer's direction), ONE sources line, 3 hashtags with #Shorts first
(#Shorts #Bible #<topic>). Detailed sources go in the pinned comment. `qa_package.py` D1.

## 6. Pinned comment
The full sources + ONE honest question people answer from their own life (ENGAGEMENT_SIGNALS §1). Post and pin it within
a minute of publishing; reply to the first comments in the first hour; a day later, pin a great viewer answer instead.

## 7. Related video, playlist, series
- Related video (under every Short): the best long video on the topic, else the best Short of the same series.
- Playlist + Shorts series: every upload goes into its series (SERIES_FORMATS.md). `qa_package.py` S1/R1 warn.

## 8. Disclosure and settings (non-negotiable)
- "Altered or synthetic content: Yes" whenever the Marcus AI voice or an AI score is used (`qa_package.py` A1 = FAIL).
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
