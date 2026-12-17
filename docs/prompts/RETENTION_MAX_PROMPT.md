# Prompt: max out the Christian channel's retention skills

How to use it:
1. Start a NEW Claude Code session on this repo (a fresh chat has room for the long research).
2. Pick the strongest model and set effort to **max** (or high).
3. Before you paste it, screenshot the YouTube Studio numbers listed in "MY DATA" and attach them to the message. Real data is the biggest thing you can give it.
4. Paste everything between the two lines.

---

This is for my CHRISTIAN channel (Lampstand). Do a `git pull` (fetch + merge origin/main) before anything else.

## THE GOAL
Make this channel's retention skills the best they can be. I want "stayed to watch" (viewed vs swiped) as close to 80 % or higher as is truly achievable, and average % viewed above 80 %. Work in this order of importance:
1. **Frames 0–60 (the first 2 seconds):** the swipe decision.
2. **Seconds 2–7 (the next 5 seconds):** where the hook must start paying off so people don't leave.
3. **Holding them to the last line**, and the loop back into frame 1.

Be honest: no source can promise 80 %. Find out what top channels in our niche actually get, what separates 60 % from 75 % from 85 %, and build the system that gives us the best real odds. Give every claim its evidence level. Never present a guess as a fact.

## WHO WATCHES (design for THIS audience, not a generic one)
My viewers are Christians of every tradition (Protestant, Catholic, Orthodox) plus seekers and skeptics. Many are adults aged 25–65+, not kids scrolling brainrot. They:
- know the Bible stories;
- care about truth and reverence;
- are put off by clickbait, shouting and fake shock;
- reward depth, a real "wait, what?" about something they thought they knew, and Scripture on screen.

Research what holds THIS audience specifically:
- what makes an older, faith-minded viewer stop in the Shorts feed;
- what makes them feel tricked and swipe or dislike;
- what earns comments, shares to family and church groups, saves and subscribes.

Every method must pass the channel's rules: honest hooks, reverence for holy figures, clarity first, no brainrot, and the CHANNEL_DIRECTION.md voice.

## READ FIRST (what we already have — build on it, don't repeat it)
- `CLAUDE.md`
- `docs/RULES_CURRENT.md`
- `docs/CHANNEL_DIRECTION.md` (§5 hidden endings, §8 retention engine)
- `HOOK_MASTER_SKILL.md`
- Skills:
  - `.claude/skills/swipe-stopper/` (SKILL.md, references/FIRST_2_SECONDS.md, OPENER_FAMILIES.md, AUDIENCE_FIT.md)
  - `.claude/skills/retention-script/`
  - `.claude/skills/variation-engine/` (incl. references/ENGAGEMENT_SIGNALS.md, YOUTUBE_RULES.md)
  - `.claude/skills/scholar-script/`
  - `.claude/skills/apostolic-shorts/` (+ references/HOOKS.md, CLARITY_PASS.md, LESSONS.md)
- Research:
  - `docs/research/FIRST_2_SECONDS_RESEARCH.md`
  - `docs/research/RETENTION_RESEARCH.md`
  - `docs/research/SCRIPT_RETENTION_RESEARCH.md`
  - `docs/research/TOP_TIER_ROADMAP.md`
- Our own results:
  - `docs/assessment/2026-12-14_WINNERS_ANALYSIS.md`
  - `docs/opener_log.md` (our real "stayed" numbers: Joseph 70.3 % best, Forgive v7 50 % worst)
  - `docs/engagement_log.md`
  - `docs/variation_log.md`
- Tools:
  - `tools/qa_first2s.py`
  - `tools/qa_retention.py`
  - `tools/qa_pacing.py`
  - `tools/qa_script.py`
  - `tools/diagnose_retention.py`
  - `tools/pick_opener.py`
  - `tools/plan_variation.py`

Before researching, write a short gap list: what the current skills already cover well, what is weak, what is untested, and what our own numbers already prove.

## MY DATA (attached screenshots — use them)
Retention graphs and "stayed to watch" for my videos. Compare the best (Joseph, 70 %) with the worst (Forgive v7, 50 %) frame by frame. Use the videos in the repo and `tools/diagnose_retention.py`. Find exactly which seconds lose people and why. Our own data outranks general advice.

## THE RESEARCH (do it properly — use subagents in parallel; this is a deep-research job)
Use the deep-research approach. Run several subagents at once on separate areas, and read sources in full, not just search snippets. Areas:
1. **The Shorts feed itself:** what YouTube officially says about viewed vs swiped, engaged views, satisfaction surveys, how a Short is tested on small audiences and then widened, and how loops and rewatches count (YouTube Help, Creator Insider, YouTube Liaison, the official blog, Studio docs).
2. **Attention science for the first 2 s and next 5 s:** how fast people judge a video, faces and eye contact, motion and sound onset, text-on-screen reading speed (especially for older viewers), the curiosity gap, prediction error, open loops, and cognitive load. Use peer-reviewed papers where they exist. Say where the science is thin.
3. **Creator and industry data:** retention benchmarks by niche and length, the published A/B tests and case studies that are credible (say who ran them and on how many videos), and what retention experts publicly teach (e.g. Paddy Galloway, Jenny Hoyos, MrBeast's leaked production guide, Retention Rabbit-style reports, vidIQ/TubeBuddy studies). Separate measured results from opinion.
4. **Teardown of the best faith and history Shorts:** find 15–25 top-performing Christian, Bible, church-history, apologetics and history Shorts channels (and a few top non-faith storytelling Shorts for contrast). For their most-viewed Shorts, note:
   - frame 0;
   - the first spoken words and the on-screen text;
   - when the first cut happens;
   - what is promised and when it's paid;
   - the structure;
   - the length;
   - the ending and loop;
   - the comment themes.

   Make a table. Find patterns that work for a faith audience that generic advice misses.
5. **Holding to the end:** re-hooks, the but/therefore chain, pacing for adults (fast is not the same as frantic), music and silence, captions, the loop ending, and which lengths retain best for story and explainer Shorts. Also: what makes people swipe at 3–7 s even after a good hook — the promise mismatch, the coherence drop, and the "is this AI slop?" judgement.
6. **Christian-audience specifics:**
   - reverence vs drama;
   - what reads as clickbait to believers;
   - Scripture-on-screen hooks;
   - controversy that is fair;
   - denominational sensitivity;
   - what makes believers comment and share;
   - AI-voice and AI-art perception among Christians.

For every finding, record: the claim, the source with its link, the source type (official / peer-reviewed / large-sample data / case study / expert opinion), the sample size if any, the confidence (high / medium / low), and how it applies to us. Prefer 2026 information. Flag anything older than 2024 that may have changed.

If a website is blocked by the network, try other sources. At the end, list the hosts that blocked you so I can allow them. Don't stop or ask me mid-way.

## WHAT TO BUILD (turn the research into the skills and tools I actually use)
1. `docs/research/RETENTION_MAX_RESEARCH.md`: the full report with all sources, the evidence table, the channel teardown table, and the analysis of our own data.
2. **Upgrade the skills.** Edit swipe-stopper, retention-script, variation-engine, HOOK_MASTER_SKILL.md and the apostolic-shorts HOOKS.md. Give them:
   - a second-by-second **0–7 s playbook** for our audience (frame 0, 0.0–0.3 s, 0.3–1 s, 1–2 s, 2–3 s, 3–5 s, 5–7 s): what must be on screen, said, heard and changing in each window, plus what must never happen there;
   - a **"promise → paid by" rule** with exact timing;
   - **retention rules for 7 s to the end** (re-hook spacing, a payoff map, loop);
   - **new or improved opener families**, if the research supports them;
   - a **"Christian audience" section**: what works for believers and what backfires.

   Update the `[3-SECOND HOOK AUDIT]` so it includes the 2–7 s window and the new checks. Keep the rule format the skills already use. Where a new rule beats an old one, update `docs/RULES_CURRENT.md`, and don't leave contradictions.
3. **Upgrade the tools.** Improve `tools/qa_first2s.py` and `tools/qa_retention.py` (and `qa_script.py` if needed) so they measure the new 0–7 s rules on a real draft and score them, with PASS/WARN/FAIL. Test them on Joseph (good) and Forgive v7 (bad). The tools must rank Joseph above Forgive, or the scoring is wrong: fix it until they agree with reality.
4. **A pre-recording scorecard:** one short checklist, scored out of 100, that I run on every script and every draft. Anything below the bar gets rewritten before it's animated.
5. **A testing plan:** how to test hooks honestly (one change per video, what to log in `docs/opener_log.md`, when a result counts), so the skills keep improving from my real numbers. Add the right `diagnose_retention.py` steps.
6. **Proof on a real video:** re-plan the first 7 seconds of my next video (or the Christmas video) with the new playbook. Show the old and new side by side, with the predicted effect and why.

## RULES WHILE YOU WORK
- Defaults of shared tools must not change for the Jobs or Hard to Fathom (3D) channels. This is Christian-channel only.
- Old videos must still render the same.
- Explain in plain, simple sentences (I'm a beginner).
- Don't ask me permission questions: install what you need (legal only), and keep going until everything above is done.
- When finished:
  - Commit and push to `main` (pull first) and to your branch.
  - Give me a one-page summary covering:
    - the 10 biggest changes;
    - the evidence behind each;
    - what you expect it to do to "stayed to watch";
    - what is still unproven;
    - the hosts that blocked you.

---
