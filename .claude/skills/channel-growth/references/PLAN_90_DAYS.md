# 90-day plan — 17 Dec 2026 → 16 Mar 2027

Goal for the 90 days: a steady rhythm the owner can keep, 7 named series live, a recognisable sound, every upload fully
packaged, the first long video out, and ONE measured change per video so we learn what this audience wants.
Targets (honest, not promises): "chose to view" ≥ 65 % on most Shorts (best so far 70.3 %), average % viewed ≥ 80 %,
subscribers per 1,000 views measured for every video (Studio → the video → Audience).

Rhythm: **3 Shorts a week** (Mon / Wed / Fri, same hour — pick it from Studio "when your viewers are on YouTube"), **1 Post a
week**, comments answered in the first hour. If a week is short of time: 2 good Shorts beat 3 rushed ones. Never filler.

## Weeks 1–2 (17–31 Dec) — set the foundations, ride Christmas
- [Owner] Studio checks: tick "Altered or synthetic content" on every past upload that lacks it (qa_package A1 found 7 packs
  without the line); set upload defaults (GROWTH_PLAYBOOK 2.5).
- [Owner] Create the 7 series playlists (SERIES_FORMATS.md) and sort the existing videos into them; featured rows.
- [Claude] Build the signature: `make_sting.py` → owner picks a set by ear → `--install` → copy to the private repo.
- [Claude] `prep_sfx_variants.py`; next video uses `<SoundKit>` + `music_carve.py` (SOUND_UPGRADE §9).
- Christmas window (people search before the day): Wise Men + Christmas are live; add 1 more Christmas-week Short
  (Myth Check: "Was Jesus Born in a Stable?") by 22 Dec, Epiphany/Orthodox Christmas angle by 3 Jan
  ("Why Do Some Christians Celebrate Christmas on January 7?" — Both Sides, fair to both calendars).
- Every upload: `make_srt.py` captions + `qa_package.py` clean.

## Weeks 3–4 (1–14 Jan) — series rotation starts
- Rotation for 6 uploads: Hidden in the Bible → Hard Questions → Verses Quoted Wrong → Bible Mysteries → Both Sides → Myth Check.
- First Shorts SEASON set up when the series feature shows in Studio (Season 1 = existing + new episodes).
- Posts: a poll "Which do you want next?" offering 3 episode titles of one series; say "you voted for this" on that episode's
  description (not in the hook).
- Measure: log stayed %, avg viewed, subs/1K views for each video in variation_log.md (diagnose_retention.py on the curve).

## Weeks 5–6 (15–28 Jan) — first long video in production
- Pick the long video from the numbers: the best Short by stayed % + subs/1K (likely Joseph or Forgive). 6–10 min, chapters,
  re-hooks every 60–90 s, `sting-full` on chapter cards only, carved score.
- Keep 3 Shorts/week; two of them tease the long video's topic (their related-video link points to it when it's live).
- Channel trailer: the best-retaining Short (until the trailer cut is made).

## Weeks 7–8 (29 Jan–11 Feb) — Lent begins (Ash Wednesday 10 Feb 2027)
- Publish the long video by ~5 Feb. Point every Short's related video at it for two weeks.
- Lent Shorts 1–3 weeks early: "Why 40 Days?" (Hidden in the Bible), "Did Jesus Really Fast 40 Days?" (Bible Mysteries).
- Collab outreach: 3 messages (GROWTH_PLAYBOOK Part 9) to channels 1–5× our size — offer an animated clip of THEIR topic.

## Weeks 9–10 (12–25 Feb) — learn and tighten
- Review 20+ uploads: which series has the best subs/1K views? Give it 2 of every 6 slots for the next month.
- Review the sound: any `[SoundKit]` warnings left? Is the verse tone still pleasant after 15 videos (ask 2 people)?
- Start the Holy Week tentpole (Short + long, ready by 14 Mar).

## Weeks 11–13 (26 Feb–16 Mar) — Easter run-up
- Easter is 28 Mar 2027 (Western) and Pascha 2 May 2027 (Orthodox): Holy Week Shorts from 8 Mar ("What Happened on Holy
  Saturday?", "Why Do Christians Celebrate Easter on Different Days?" — Both Sides).
- Orthodox Lent begins 15 Mar 2027 (Clean Monday): same topics said for every Christian, never labelled.
- 90-day review (16 Mar): the numbers by series, the best opener families, the posting hour, subs gained; write the
  next 90-day plan from them. Change a rule only when 3 videos agree.

## Weekly routine (all 13 weeks)
| Day | Owner | Claude |
|---|---|---|
| Mon / Wed / Fri | upload with the pack; online for the first hour of comments | the upload pack (titles, description, pinned comment, SRT, related video, series) + qa_package |
| Tue | send last week's numbers (stayed %, avg viewed, biggest drop, subs) | diagnose_retention + ONE change for the next video, log it |
| Thu | one Post (poll / card / behind-the-scenes) | write + render the Post image |
| Sat | rest (or a long-video session) | next week's 3 scripts through retention-script + scholar-script |
