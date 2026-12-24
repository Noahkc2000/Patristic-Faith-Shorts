---
name: stickman-videos
description: PAUSED 2026-12-13 (replaced by the Jobs channel) — use only when the owner explicitly names Stickman. Make, fix or plan a video for the owner's former second channel, "Stickman videos" — narrated twist-story Shorts with 2D round-head stick characters ("Doodle Folk", our own original cast) inside soft 3D-rendered rooms and places. Use only when the owner says "Stickman videos", "stickman", "Told by Noah", or names this skill; NOT for the Christian channel (that is apostolic-shorts). Holds the full reverse-engineering of the reference videos, the story formula, the character bible, the 3D-set pipeline and every lesson so far.
---

# Stickman videos — how to make a video

> **PAUSED (owner, 2026-12-13):** the owner replaced this channel with the Jobs channel (`.claude/skills/jobs-channel/`),
> so he now runs two channels: Christian + Jobs. Everything here is kept as it was. Use this skill ONLY when the owner
> explicitly names Stickman / "Told by Noah"; "the other channel" now means the Jobs channel.

The owner is a beginner: explain in plain, simple sentences. This is a **different channel** from the Christian one.

## 0. Switching channels (read first)
- (2026-12-24: "the other channel" means JOBS since 2026-12-13; this skill is ON only when the owner names Stickman)
- **This skill ON** when the owner says "Stickman videos" / "stickman" / "the other channel" / `/stickman-videos`.
  Then the Christian-channel rules in CLAUDE.md (reverence, Orthodox visuals, Scripture on screen, CHANNEL_DIRECTION.md,
  Marcus voice, the story score, the Person rig, the Christian thumbnail standard) **do not apply**.
- **Still shared with the Christian channel:** plain-language explanations; save work to `main` (pull --rebase, push);
  never commit raw SFX libraries, owner clips or `.mp4` files; the automated QA habit; hard cuts (no crossfades);
  loudness −14 LUFS / TP ≤ −1 dBTP; send deliverables with SendUserFile; log every owner correction in `LESSONS.md` here.
- **Shared background tools:** both channels use the background kit `src/fx/` (Sky, Water, Weather, Architecture, noise). Share TOOLS, never RULES or LOOK. A shared tool may gain NEW options, but its default output must never change (add a setting instead), so no video on either channel changes on re-render. When the owner changes a background rule or setting, he names the video(s) or channel: apply it ONLY there, and log it in that channel's LESSONS.md. Check `docs/FX_KIT.md` before drawing a new sky, sea, weather or stone.
- **Switch back** when the owner talks about the Christian channel, saints, Bible, the Church → use `apostolic-shorts`.
- Code for this channel lives ONLY in `src/stickman/`, `blender_scripts/stickman_*`, `public/stickman/`, `tools/*stick*`,
  `voiceover/scripts/stick_*`. Never change `src/characters/Person.tsx` for this channel (that is the Christian rig).

## 0b. Channel name and branding (owner, 2026-12-06 — APPROVED)
- Name: **"Told by Noah"** (owner liked it; replaces "Noah's Crazy Stories" — "crazy" contradicts the calm voice).
  Handle to claim: @ToldByNoah. Tagline: "True stories that sound made up." (banner) Never say the name at the end of a video (loop endings).
- Narrator = the owner's own cloned voice ("ME", ElevenLabs IVC, Stability ≈ 50) — the name only works if Noah narrates.
  2026-12-06: the owner made a PROFESSIONAL clone "Told By Noah-Me" (`QL4JVxFmA4c3DWYXrqsd`, ~40 min of audio, verified,
  training). Use it on **Eleven v4** once `fine_tuning.state.eleven_v4 == "fine_tuned"` (check: GET /v1/voices/<id>);
  until then the instant clone "ME" (`52sdw2SSyLzd7zFwyCm6`). The owner records the VO himself from the clean voice text.
- Host character `NOAH` (`src/stickman/Brand.tsx`) is a PLACEHOLDER look until the owner describes himself.
- ✅ PROFILE PICTURE (owner approved 2026-12-06): `TBNChairA` (`src/stickman/BrandV3.tsx`) — Noah in the 3D mid-century
  lounge chair at a slight angle, book open on his lap (hand wrapping its edge), coffee mug in the other hand, face
  **`warm`** (owner's pick "option 1"). Use `warm` as Noah's default friendly face everywhere. Final file 800×800:
  `npx remotion still TBNChairA out/brand_final/told_by_noah_profile_800.png`.
- ✅ BANNER (owner approved 2026-12-06): `TBNBannerFlat` (flat warm colour, no border) with the tagline
  "True stories that sound made up." Final 2560×1440 (< 6 MB): `npx remotion still TBNBannerFlat out/brand_final/told_by_noah_banner_2560x1440.png`.
- Banner: simple lettered logo `TBNLogo` ("Told by" in Caveat + chunky "NOAH" in Fredoka, red underline, small mug) on
  `TBNBannerFlat` / `TBNBannerRoom` / `TBNBannerDoodles`; keep everything inside the 1546×423 safe strip; no border
  (each device crops a different part, so a frame gets cut off).

## 1. Files in this skill
- **`../animation-physics/` — THE ANIMATION PHYSICS MASTER CLASS (owner, 2026-12-08), shared with the Christian channel:
  load it before animating any stick figure, animal or held prop. `references/04_HOLDING_AND_CARRYING.md` every time a mitten
  touches anything; `06_CHECKLIST.md` with the slip-up audit before every render. Stickman may exaggerate timing (SNAP springs,
  cartoon falls) but never break the physics: contact, weight, balance, joint limits, gravity.**
- **★★★ `references/PRE_RENDER_CHECKLIST.md` — THE DOUBLE-CHECK RULE (owner, 2026-12-07: "i know you can do these
  things first try … double check and create a rule around this"). Run it on every beat before the full render and on
  the final contact sheet: facts ledger per pose/injury/part, left/right for people facing camera, one rig scale per shot,
  numeric reach check for every hand, layer order = real depth, wind/ground speed, captions + HUD clear. No exceptions.**
- **★★ `references/CINEMATOGRAPHY.md` — THE CAMERA STANDARD (owner, 2026-12-08): MODE A (high-energy) by default —
  wide/medium/ECU never repeated back to back, angles by emotion (low/high/Dutch 5–15° only for unease), 3-plane parallax,
  rack focus, rim light + 15–25 % vignette, impact shake + flash, springs with overshoot, match cuts / whips / scale-throughs,
  J-cut audio, 0.3–0.5 s micro-stillness before a punchline, max 2 fast moves in a row. Engine: `CameraRig cine` + new moves.**
- **★★ `references/RETENTION_SPEC_RICKS.md` — THE PACING & CLARITY STANDARD (owner, 2026-12-07; WINS over older pacing
  notes): zero dead air (gaps > 0.7 s → 0.25 s with `tighten_vo.py --over 0.7 --to 0.25`), 1.8–2.5 s micro-beats
  (18–25 cuts per 45–60 s, nothing static > 3 s), "SHOW EVERY CLAUSE" (an action/prop/expression ON each key word),
  SNAP spring poses (mass 0.6 / stiffness 180 / damping 14, `snap` prop), 3 depth layers (`DepthStage`), a camera that
  never stops (`CameraRig`: push 1.0→1.12, whip, 1.25× punch), captions in the y 62–72 % band, faces above y ≈ 1150,
  and the MODULAR BEAT TIMELINE (`src/stickman/timeline.ts` + `src/stickman/<video>/timeline.ts` + `scenes/`, QA
  `tools/qa_stick_beats.ts`, one-beat re-render `tools/stick_render_beat.sh`). Template: `src/stickman/demo/`.**
- **★★ `references/WORLD_PHYSICS.md` — how real things look, move, break and cast shadows: the LEARN-IT protocol (every
  unknown moving thing → research 2 sources → write it here → helper in `src/stickman/engine/physics.ts`), scale table,
  SPEED in every way (energy ∝ v², stopping, g-forces, drag, what breaks at what speed, how speed is drawn), SHADOW
  physics (direction, length h/tan e, penumbra, contact, colour, surfaces only), water/ocean, ships, wind/Beaufort,
  skies/clouds, grass/dirt, aircraft, people/animals in motion. Engine: `src/stickman/engine/` (physics, CameraRig,
  DepthStage, Shadows, Speed, Sea, Terrain, TimelineVideo).**
- **★ `references/PEOPLE_AND_DRESS.md` — what every kind of person wears by job and era (business, sea, military by
  country/year, aviation, space, medicine, emergency, trades, sport, kids, everyday) with the 3 ★ identifiers each and
  the rig mapping.**
- **`../original-shorts-storyteller/SKILL.md` — THE SCRIPT STYLE for this channel (owner, 2026-12-06): "Calm Voice, Loud
  Picture" — true stories told as a deadpan thriller, with the Clock, numbered Decisions, Receipts, the Fork comment
  question and a loop ending. Load it for EVERY story/script. It is a separate skill folder only because Claude Code
  finds skills by folder; it belongs to this channel and is never used for the Christian one. Where it differs from
  `STORY_FORMULA.md` (e.g. no "You see," line, 35–60 s, the script table), the storyteller skill wins.**
- **`references/RIG_ENGINE_SPEC.md` — the owner's rig / physics / emotion build spec (2026-12-07): hierarchical SVG
  skeleton with IK, walk/run/sneak/sit/jump/fall/push cycles, 12 face+body emotion presets with blending, one-shot
  reactions (flinch, nod, point, facepalm) and a `StickmanSceneDemo`. Goes with the MASTER REMOTION 2D STICKMAN
  ANIMATION & ENGAGEMENT SPECIFICATION, now `references/MASTER_SPEC.md`, before 2026-12-24 at the end of CLAUDE.md (no linear motion, 12 principles, contact shadows, rim
  light, 4 depth planes, idle life, 2.5 s visual reset, CameraRig drift, PropPop). Follow both for every video.**
- `references/BREAKDOWN.md` — the reverse-engineering of the reference videos (owner's two screen recordings, 2026-12-06;
  LEFT = main reference): measured pacing, story structure, shot grammar, captions, sound, sets, how they are made, and the
  honest answer to "is it made with Fable?". Read it before the first video.
- `references/STORY_FORMULA.md` — the script engine: the three story templates, hook rules, the "You see," reveal, the loop
  ending, word budgets, checklists, original worked examples. **Every script goes through it.**
- `references/CHARACTERS.md` — the "Doodle Folk" design bible: what makes ours ORIGINAL (do-not-copy list), proportions,
  face kit, expressions, poses, visemes, cast, how to add a character. Rig = `src/stickman/Stick.tsx`, cast = `cast.ts`.
- `references/SETS.md` — 3D sets in Blender (stylised rooms/places → background + foreground plates + floor anchors),
  lighting/mood palettes, camera angles, text props (phones, bills, posters), inserts.
- `references/PRODUCTION.md` — the step-by-step pipeline with exact commands, QA, audio, posting.
- `LESSONS.md` — everything learned (add the owner's corrections here, dated).

## 2. Workflow (in order)
**Stage map (2026-12-10): `docs/VIDEO_PIPELINE.md` lists every skill/command/tool per stage with its evidence; the
skill_router hook shows the rows for each request — use every row that applies.**
1. **Idea → script** (the owner gives the idea; Claude writes the script ONLY when he asks for a script for that particular idea — never in advance or in batches; owner 2026-12-07) with the `original-shorts-storyteller` skill (house style, truth rules, script table, claim
   ledger). `STORY_FORMULA.md` stays as background on why the genre works (hook ≤ 15 words with a strange specific action + stakes; mocker/obstacle;
   escalation; "You see," reveal with a TRUE fact; payoff; loop ending). Length 45–75 s (≈ 130–220 words at the genre's
   fast pace). Fact-check every claim and list sources. Show the owner: 3 hooks, the script, the length reason. Wait for OK.
1b. **Script score** (owner, 2026-12-08) — `python3 tools/qa_script.py voiceover/scripts/stick_<name>.txt` + the judgement
   scorecard (`../original-shorts-storyteller/references/SCRIPT_SCORECARD.md`); ship ≥ 90; show the owner the table.
2. **Voice** — ElevenLabs. Sample narrator so far: Chris `iP95p4xoKVk53GoZ742B` (casual, warm, American). Let the owner
   audition 2–3 voices once (Chris / Liam `TX3LPaxmHKxFdv7VOQHJ` / Will `bIHbv24MWmeRgasZH58o`) and record the pick here.
   `python3 voiceover/make_voiceover.py voiceover/scripts/stick_<name>.txt --voice <id> --name stick_<name>`.
3. **Word timings + mouths** — `tools/stt.py`, `tools/lipsync.sh` (mouths move ONLY for quoted dialogue, never on narration).
4. **Shot list** — a new shot every 1.2–2 s (the reference averages 1.5 s), one idea per shot, text props for every key
   fact (phone screens, bills, signs), inserts with stick hands entering from the frame edge, light/weather = mood.
5. **Sets** — build/reuse a Blender set (`SETS.md`), render plates + `_fg` layers + anchors once per camera angle.
6. **Build** in `src/stickman/<Video>.tsx` (model: `StickSample.tsx`): plates → characters at floor anchors → foreground
   plate → props/arms → captions (`StickCaptions`) → audio.
7. **QA** (PRODUCTION.md §QA) → fix → render → master → send → commit/push → title, description, pinned comment.

## 3. The non-negotiables
- **Original characters only.** Never draw the reference channels' faces (white head + black bean eyes + no nose/ears +
  ball hands). Ours: skin-tone heads, white eyes with pupils + lids, brows, nose, ears, mitten hands, coloured shoes.
- **Story first, honest facts.** The "You see," fact must be true and checkable; say "about"/"often" when it varies.
- **Readable on mute:** one-word captions + text props carry the plot.
- **Hidden loop ending:** the last line returns to the first (either the same sentence restarted, cut mid-word, or a line
  that makes line 1 read as its continuation). No "thanks for watching", no recap, no fade.
- **Quality pace, never brainrot:** fast cuts but every shot SHOWS the line; no random flashing, no fake suspense.
