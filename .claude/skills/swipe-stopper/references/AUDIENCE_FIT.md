# AUDIENCE FIT — "Stayed to watch" also depends on WHO the feed shows the video to

Added 2026-12-10 (owner: improve stayed-to-watch; research second pass). Evidence + grades: `docs/research/FIRST_2_SECONDS_RESEARCH.md`
Part F. This file is about the TOPIC and the SIGNALS, not the picture. The picture rules are in `FIRST_2_SECONDS.md`.

**★ 2026-12-16:** the "familiar figure on frame 0" rule here is now measured and scored (swipe-stopper `PLAYBOOK_0_7S.md` rules
14–15, `tools/hook_scorecard.py` S1–S2): Forgive v7 → v10 changed only a stranger → Jesus and stayed rose 50 → 59.1 %.
Christian-audience evidence (Barna/Gloo 2026, ICWSM 2025, AI-slop survey): PLAYBOOK §4.

## 1. How the feed works (what is known)
- **"The audience is the algorithm"** (Todd Sherman, YouTube Shorts product lead, 2023). The feed doesn't judge a Short
  alone. It learns which viewers keep watching it.
- **Explore, then exploit** (described by YouTube; the details come from secondary sources). A new Short goes to a small
  test audience first. If they stay, it goes wider. A Short may get a few hundred or thousand views and stall "as the system
  looks for the right audience" (Sherman).
- **"Stayed to watch" is measured against whoever was shown the video.** A strong opening shown to people who don't care
  about the topic still gets swiped. So 55–65 % can mean a weak first second, a topic that doesn't land in the first
  second, or the feed testing the video on the wrong people. Usually it's a mix.

## 2. What we control (the rules)
1. **The topic is unmistakable by frame 0–1 s, in the PICTURE and the WORDS.** A Christian viewer must know "this is about
   Jesus / the Bible" before the first word ends. Put a recognisable figure (Christ by His look, Mary, Peter with the sword,
   a scroll with a verse) or a famous object (the cross, the manger, the ark) in frame 0. Put a recognisable name in the
   headline (JESUS, PETER, JOSEPH, THE BIBLE, GOD) whenever the hook allows. Vague hooks ("This changes everything") let the
   feed test the video on the wrong people.
2. **Familiar + hidden detail** (retention-script law 1). A familiar name is what makes the right viewer stop. The hidden
   detail is what makes them stay. Both must be in line 1 or the headline.
3. **Say the topic in the words people search and say:** "Jesus", "the Bible", "God", "pray", "heaven". Avoid insider words
   on frame 0 (synod, canon, Theotokos, Nicaea) unless the picture explains them.
4. **One channel lane, many hooks.** Viewers (and the feed) should be able to predict what our channel gives: "a Bible story
   or question you thought you knew, with a hidden detail, beautifully animated". Rotate opener families. Don't rotate
   topics far outside the lane (no general history, no politics without Scripture).
5. **Title, description and hashtags name the same topic as the hook.** Title = the hook's question in plain words; 2–3
   specific hashtags (#Shorts #Bible #Jesus). Never a long tag list, and never tags off-topic.
6. **Judge at the right time.** Read "Stayed to watch" after ≥ 1,000 "Shown in feed" impressions and 48 h, not from the
   first few hundred views (the feed is still exploring). Compare against our own recent videos, not internet benchmarks.
   Then run `python3 tools/diagnose_retention.py --stayed <%> --dur <s> --curve "t:%,…"` (or `retention_from_recording.py
   … --stayed <%>`): it says whether the HOOK, the 3–15 s COHERENCE, the middle or the end is the problem, so we fix only that.
   Change one thing per video and a rule only after 3 videos agree. Never delete and re-upload a Short to retest it.
7. **Don't chase non-Christian viewers with bait.** A hook that tricks a general audience gets higher swipes AND hurts
   trust. Our hooks may be controversial or surprising, but always clearly about the Bible or the faith.

## 3. Check before recording (add to the [3-SECOND HOOK AUDIT])
☐ With the sound off, would a Christian know the topic from frame 0 alone? (figure / object / name)
☐ Is a familiar name in the headline or line 1?
☐ No insider word on frame 0 that a casual believer wouldn't know?
☐ Does the title say the same thing as the hook, in plain words?
☐ Is it inside the channel lane?

## 4. Our own videos, checked this way (2026-12-10)
| Video | Topic clear on frame 0? | Familiar name early? | Note |
|---|---|---|---|
| Canon | partly (Constantine, scrolls) | "Constantine" at 1.2 s; "Bible" later | a casual believer may not know Constantine; lead with "THE BIBLE" |
| Prayer | yes (Christ praying) | "Jesus" in line 1 | the frame was too dark to read the figure (luma 54) |
| War | weak (a crowd at night) | "Peter", "Jesus" by 1.5 s | the crowd hid who was who |
| Trinity | yes (the Jordan, the sky) | "Jesus" in line 1 | washed-out frame |
| Moment | yes (the crosses) | "Jesus" first word | dark frame |
| Joseph | partly (a sleeping man) | "Jesus" at ~1.4 s | v3 hook adds the headline with JESUS on frame 0 |
