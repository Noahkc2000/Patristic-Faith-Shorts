---
name: jobs-channel
description: Make, plan, write, fix or QA anything for the owner's SECOND channel, the "Jobs channel" (it replaced the paused Stickman channel, owner 2026-12-13) — animated Shorts for all ages about historic and modern occupations ("what it was actually like to work as X"; owner 2026-12-12) and twist-fable Shorts (an animal or simple person with one blind spot, a twist, then a mirror to everyday life: work, home, friends, money). Use whenever the owner says "Jobs channel", "jobs", "the fable channel", "the new channel", "the other channel", "the second channel" or "the third channel". It is SEPARATE from the Christian channel and the Stickman channel — their rules (reverence, Orthodox visuals, Scripture, Doodle Folk, Calm Voice Loud Picture) do NOT apply here; only the shared engine TOOLS are borrowed, with the improvements listed in references/FROM_CHRISTIAN_CHANNEL.md.
---

# Jobs channel — twist fables for every age

The owner is a beginner: explain in plain, simple sentences. Everything for this channel lives in **`jobs_channel/`** (docs,
research, logs, ideas), **`src/jobs/`** (code, when built), **`public/jobs/`** (media, git-ignored) and this skill. Nothing
here changes the other two channels; nothing from their RULES comes here unless this skill says so.

Reference study: `jobs_channel/research/TWISTALE_ANALYSIS.md` (the "Twistale" channel, 9 Shorts measured). We learn the
machine, never copy the property: no copied characters, art, captions, layouts or scripts.

## ★ Topic + the job-video kit (owner 2026-12-12: "i want all of this specifically for this new channel the historic jobs one")
The channel's subject is **historic and modern occupations** — "what it was actually like to work as X". Five Jobs-only
skills do the heavy lifting; load them for every job video:
| Skill | What it gives |
|---|---|
| `master-director` | job-video story shape, first 3 s, an interrupt every 1.5–2.5 s, camera by meaning, worker·tool·hazard framing (9:16 + 16:9), SFX sync |
| `human-biomechanics-physics` | load classes (light → crushing), counter-balance, action → reaction phases, spring + bezier presets (`src/jobs/engine/presets.ts`) |
| `occupations-database` | 37 job cards: movements, tools (real sizes/weights/physics), wardrobe, environment + hazards, Commands line, period traps |
| `wardrobe-and-environments` | cloth secondary motion, 13 era lighting presets with hex values, particle library, grime over a shift |
| `animation-commands` | the trigger commands (/walk-heavy … /shift-progression) with real code in `src/jobs/engine/commands.ts`; beat-map protocol |
Routing: script or "animate a scene about [job]" → load the four rule skills → find the job card → `python3 tools/jobs_beatmap.py
<script.txt> --job "<Job>"` → map every beat to a command → only then write scene code. QA comps: `JobsCommandsTest`
(command demo) and `JobsCommandSheet` (pose sheet). **Open question for the owner:** keep the twist-fable shape below for
job videos (a worker with one blind spot → twist → mirror), switch fully to the master-director "shift" shape (hook /
clock-in / 3 tasks / re-hook / toll / payoff), or alternate. Until he answers, job videos use the master-director shape
and keep this skill's all-ages rules, look, crisp motion and QA.

## Files (open the one the step needs)
| File | Use it for |
|---|---|
| `references/STORY_FORMULA.md` | ideas, scripts, hooks, titles, the 5-part machine, all-ages rules, idea seeds |
| `references/CHARACTER_BIBLE.md` | our OWN character + animal designs, proportions, faces, hands, palettes, cast list |
| `references/CRISP_MOTION.md` | ★ THE BIG ONE: how characters talk, work, move and emote crisply (timing tables, springs, holds, checks) |
| `references/VISUAL_STYLE.md` | sets, light, shadows, depth, colour script, textures, the 2D / 3D choice |
| `references/CAMERA_AND_EDIT.md` | shot grammar, cut rate, inserts, mirror cuts, loop ending |
| `references/TEXT_AND_SOUND.md` | hook headline, captions, counters, labels, UI inserts, voice, music, SFX, mix |
| `references/FROM_CHRISTIAN_CHANNEL.md` | every tool/skill we borrow, how it is adapted, and what is NOT borrowed |
| `references/QA_CHECKLIST.md` | the pre-delivery checks (automated + by eye) |
| `LESSONS.md` | every owner correction for this channel (add a dated line each time) |

## Workflow (in order)
1. **Idea** — pick from `jobs_channel/IDEAS.md` or the owner's idea; run the STORY_FORMULA idea test (one flaw, one twist,
   a mirror people will SEND to someone). Check `jobs_channel/opener_log.md` so no two Shorts in a row open the same way.
2. **Script** — written as a shot table (STORY_FORMULA §4), LAST LINE FIRST. Score it:
   `python3 tools/qa_script.py <script.txt> --answer "<the twist>"` (≥ 85, no FAIL; the tool is shared and neutral).
   Show the owner: hook stack, script, title + thumbnail idea, the mirror examples, and a clarity check. Wait for OK.
3. **Voice** — the owner records or picks the voice (none chosen yet; ask once, save it here). Then
   `tools/stt.py` → `tools/tighten_vo.py` (pauses > 0.35 s → 0.30 s, keep ONE pause before the last line) →
   `tools/qa_pacing.py`. Target 145–165 wpm, 45–70 s.
4. **Shot list** — one row per beat (CAMERA_AND_EDIT §2): picture of the MEANING of every line, a change every 1.8–2.6 s.
5. **Build** — characters from CHARACTER_BIBLE, acting from CRISP_MOTION (every action planned as poses + timing), sets
   from VISUAL_STYLE. Code in `src/jobs/<video>/`. Shared engine helpers are allowed (FROM_CHRISTIAN_CHANNEL lists them);
   never edit a shared tool's defaults — add an option.
6. **Check** — after each scene: full-size key stills, CRISP_MOTION §9 checks, `python3 tools/qa_motion.py draft.mp4`.
   Render with `bash tools/render_qa.sh <Comp> out/<video>.mp4` so the automatic QA rides along; fix, re-render only
   changed frames.
7. **Sound + master** — TEXT_AND_SOUND §3; −14 LUFS, true peak ≤ −1 dBTP.
8. **Deliver** — `/home/user/<video>_v<N>.mp4` via SendUserFile, a short "Caught and fixed" list, title, description,
   pinned comment question; log `jobs_channel/opener_log.md` + `jobs_channel/video_log.md`; commit + push to main.
9. **Learn** — when the owner sends numbers (stayed %, avg viewed, likes, shares), log them in `video_log.md`, and change
   ONE thing per video; a rule changes only after 3 videos agree.

## The non-negotiables (short version)
- **Crisp acting**: every move has anticipation → action → overshoot → settle; holds are alive (breath, blink, eye darts);
  feet never slide; hands really hold things; mouths move ONLY for the character whose quoted words play. (CRISP_MOTION)
- **Every line has its picture**: a viewer on mute understands each beat. Abstract lines get a visible comparison.
- **All ages**: danger and death are implied (a shadow, an empty bowl, a fallen bell), never gory; no blood on mouths,
  no bodies in pain; no mocking real groups; no politics by party; morals are kind and useful.
- **Our own look**: CHARACTER_BIBLE shapes and palettes; never a copy of the reference channel's characters.
- **Not puppets (line economy, CHARACTER_BIBLE §1b)**: lines only for the silhouette, real edges, overlaps and creases on
  BENT joints — never a seam where a limb, hand, finger, paw, neck or tail joins (use `Part.hide`); markings have no outline.
- **Honest hooks**: the spoiler-paradox headline must be true to the ending.
