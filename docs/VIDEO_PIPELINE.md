# VIDEO PIPELINE — which skill, command and tool is used at which stage (owner 2026-12-10)

Owner: "i want to make sure all things within all the skills are being used when needed in all my videos."
This is the one map. The router hook (`.claude/hooks/skill_router.py`, runs on every owner message) shows Claude the rows
for the channel + stage it detects, and the AUTO-QA hooks run the checks. A stage is finished only when its EVIDENCE exists.
Channel rules never cross: a skill marked ✝ is Christian-only, ✦ Stickman-only, ⇄ both.

## Christian channel (Apostolic / Patristic Faith Animated)

**Since 2026-12-20 the step-by-step list for this channel is `docs/BUILD_CHECKLIST.md`** (`python tools/checklist.py <video> --comp <Comp>`
prints what is done, missing and next). The table below stays as the map of which skill belongs to which stage; where the two
differ, the checklist is newer and wins.

**Since 2026-12-28 clarity is scored three times** (skill `clarity-master`, `python tools/qa_clarity.py script|plan|draft <video>`):
on the script before the voice (checklist A5C, inside C1), on the plan before scene code (B2C, between C2 and the build), on
the draft before delivery (E4C, inside C9). 85 or more, no hard gate, three strangers. `docs/RULES_CURRENT.md`, "Added
2026-12-28: clarity is scored".

**Since 2026-12-28 the camera is planned for every new video** (skill `shot-design`): `python tools/camera_pick.py plan <video>` drafts
the whole `docs/<video>/camera_plan.json` from the beat sheet (sizes, heights, moves, the energy map, one named sequence or more);
`python tools/qa_cine.py plan <video>` scores it out of 100 before scene code, and `python tools/qa_cine.py draft <video> --mp4 <draft>`
measures what the picture really does. Rules: `docs/RULES_CURRENT.md`, "Added 2026-12-28: the camera is planned for every new video".

| # | Stage | Load / run (in order) | Evidence it was done |
|---|---|---|---|
| C0 | Any video request | `HOOK_MASTER_SKILL.md` (mandatory) · `docs/RULES_CURRENT.md` · ✝ `apostolic-shorts` (+ its LESSONS.md) | `[3-SECOND HOOK AUDIT]` printed first |
| C1 | Idea → script | ★ `human-retention-scriptwriter` FIRST (2026-12-26, every channel: the payoff, three hooks and the skeleton, then three lines a beat; `python tools/qa_human_script.py` must print RESULT: PASS) · ✝ `christian-storytelling-master` (2026-12-22: ONE beat sheet `docs/<video>/beats.md` = the spine + four fields a beat; the narration file comes out of it) → `python tools/qa_story.py <video>` ≥ 85, no FAIL · ⇄ `retention-script` (last line first, chain, retention map) → `python3 tools/qa_script.py` ≥ 85 · ✝ `/engage` (CHANNEL_DIRECTION.md, ENGAGEMENT_TOOLBOX/PLAYBOOK, engagement_log) · ⇄ `swipe-stopper` → `python3 tools/pick_opener.py --type <t>` · ✝ `variation-engine` → `python3 tools/plan_variation.py --type <t> --suggest` / `--check` (timing map) · ✝ `scholar-script` → claim ledger + `python3 tools/qa_claims.py` = 100 · apostolic-shorts `references/CLARITY_PASS.md` · the High-Intrigue standards (SKILL.md end) · HOOKS.md | brief with hook stack, opener family, Variation block (+ the one extra signal), Accuracy check (docs/<video>/claims.md), length reason, script-as-shot-table, **the beat sheet + STORY SCORE**, qa_script score, "Clarity check" block, the four aims |
| C2 | Voice → timings | `tools/stt.py` · `tools/tighten_vo.py` · `tools/qa_pacing.py` · `python tools/mouth_track.py` (2026-12-25; `tools/lipsync.sh` cannot run on this PC) | words.json, phones.json, pacing PASS |
| C3 | Shot plan | ✝ `shot-design` (coverage, OTS both ways, angles by meaning, CU eyes y 30–38 %; picture ladder references/VISUAL_STORYTELLING.md) · ✝ `creative-visuals` (a creative-but-clear picture per line, one-second test, creativity budget; kit src/creative) · ✝ 2026-12-25, opt-in: THE PICTURE BANK, many ways to show one line: `python tools/picture_pick.py for "<the line>" --video <video>`, one line `PIC: <id>` (or `PIC: literal`) in each beat of `docs/<video>/beats.md`, then `python tools/picture_pick.py check docs/<video>/beats.md` (checklist step B2P; bank `docs/ideas/picture_bank/`) · ⇄ `swipe-stopper` frame 0–90 · ⇄ `viral-polish` safe zones · color script · ★ 2026-12-18: `src/engine/camera/` SHOT MENU + lens mm (docs/research/2026-12-18_UPGRADE/04_CAMERA.md) → `docs/<video>/shots.json` → `npx tsx tools/qa_continuity.ts` | shot list with framing/angle/move/reason per beat |
| C4 | Research the world | `src/lore/` (people, architecture, landscapes, 25 staged scenes) · ⇄ `staging-logic` (where people really are, facing, named speakers shown, bases, fill the frame, reused-component audit) · ⇄ `tool-handling` (TOOL_CARDS.md for every hand that uses something) · ⇄ `illustrated-maps` (any map/route) · ✝ `object-truth` (an OBJECT CARD per object ≥ 1 s / focal; a CASTING CARD per person, vague ones too: references/CASTING_PROTOCOL.md) · ⇄ `scene-detail` (place + hour, big–medium–small, right trees, mountains never pyramids) · ★ 2026-12-18: era first — `src/lore/eraPresets.ts` + lore 05–09 + object-truth `BIBLE_SCENE_ACCURACY_CHECKLIST.md` → docs/<video>/accuracy.md | object cards + research notes |
| C5 | Build sets / light | ⇄ `painted-light` (colour-key line per scene, value masses, 5 passes) · ⇄ `scene-detail` · Stylized 3D (`src/engine/Stylized3DEnvironment.tsx`, ink edges) · `BLENDER_PRO_PIPELINE.md` for any Blender · `docs/FX_KIT.md` (src/fx) · NatureKit | squint test `tools/qa_values.py` on key stills |
| C6 | Build characters / acting | ⇄ `animation-physics` (04 HOLDING every time a hand touches anything) · ⇄ `biomechanical-acting` · ✝ ActingPerson/`CharacterRig` (reverence guard `holy`) · REALISM_STANDARD / MOTION_PHYSICS refs · `turnMode="threeQuarter"`, `feetHidden`, `hang` where they apply · ★ 2026-12-18 (`/pro-animation`): `life.poseBlend:'inertial'`, `src/engine/motion/` (gesturePlan, planWalk/walkAt, crowdAt, reachCheck), `src/engine/face/` makeFaceLife + EmotionSpace | code_check hook silent; full-size face + hand crops |
| C7 | Secondary motion / key actions | ⇄ `motion-lab`: `/act-it-out` when the owner sends a phone clip · `chainAt` + HangingCenser/Lamp/PrayerRope for anything hanging · `SubframeBlur` on fast moves · PhysicsEngine for falls/water/cloth · ★ 2026-12-18: `src/engine/secondary/` (makeWind, robeHem, footLock, heldProp/handOff, ContactSolver, impactSpec) | no sine wobble on hanging things |
| C8 | Scene wrapper + sound | ✝ `<SceneWrapper>` + `<SoundEngine preset="cinematic">` (apostolic-shorts "Cinematic Animation & Polish") · ⇄ `viral-polish` (whoosh/pop/thud/riser, muted bg + vivid focal, FocusVignette, LoopWhip) · STORY SCORE (`tools/make_score.py`, `tools/add_score.py`) · ⇄ `channel-growth` references/SOUND_UPGRADE.md (opt-in: `<SoundKit>` variants + verse tone + loop sting, `tools/music_carve.py`, `tools/make_score_plan.py`) | mix stems in out/ |
| C9 | Draft QA (automatic) | AUTO-QA hook → `tools/qa_all.py` (add `--comp <Comp>` for the RIG AUDIT: probe_scene.mjs + qa_rig.mjs, frame-critic RIG_AUDIT.md) · `tools/qa_golden.mjs` after any shared rig/engine edit · ⇄ `frame-critic` 12-point review on full-size stills · ⇄ `/physics-audit` · animation-physics `06_CHECKLIST.md` · apostolic-shorts §2.4 director pass · CLARITY_PASS on the draft | qa_all PASS, "Caught and fixed" list |
| C10 | Master + deliver | `tools/master_polish.sh` → `python3 tools/qa_all.py final.mp4 --final --scenes …` · SendUserFile · title / 1–2-sentence description / pinned comment question · thumbnail = apostolic-shorts `references/THUMBNAILS.md` + ThumbKit · ✝ `channel-growth` PACKAGING_CHECKLIST.md → `python3 tools/make_srt.py` + `python3 tools/qa_package.py docs/<video>/youtube.md` (no FAIL; series + related video + AI disclosure) | final PASS (−14 LUFS, TP ≤ −1), qa_package no FAIL |
| C11 | Log | `docs/opener_log.md` row · `docs/engagement_log.md` row · after ≥ 1,000 shown in feed + 48 h: `python3 tools/diagnose_retention.py` (or `retention_from_recording.py --stayed`) → one row in retention-script §6 · LESSONS.md + CLAUDE.md Corrections log for every owner correction | rows committed to main |

## Stickman channel ("Told by Noah") — PAUSED 2026-12-13 (replaced by the Jobs channel; kept for reference)

| # | Stage | Load / run (in order) | Evidence it was done |
|---|---|---|---|
| S0 | Any video request | `HOOK_MASTER_SKILL.md` · ✦ `stickman-videos` (+ LESSONS.md, PRE_RENDER_CHECKLIST.md) — Christian rules OFF | `[3-SECOND HOOK AUDIT]` printed first |
| S1 | Idea → script | ★ `human-retention-scriptwriter` FIRST (2026-12-26, every channel: the payoff, three hooks and the skeleton, then three lines a beat; `python tools/qa_human_script.py` must print RESULT: PASS) · ⇄ `retention-script` → `python3 tools/qa_script.py --stickman` ≥ 85 · ✦ `original-shorts-storyteller` (Calm Voice, Loud Picture; claim ledger, 2 sources each) · ⇄ `swipe-stopper` → `python3 tools/pick_opener.py --type story --log docs/opener_log_stickman.md` | script table, claim ledger, the Fork |
| S2 | Voice → timings | owner PVC voice · `tools/stt.py` · `tools/tighten_vo.py` · RETENTION_SPEC_RICKS (gaps > 0.7 s → 0.25 s) | words.json |
| S3 | Shot plan | stickman `references/CINEMATOGRAPHY.md` (MODE A) · RETENTION_SPEC_RICKS (1.8–2.5 s beats) · ⇄ `viral-polish` safe zones | beat timeline `src/stickman/<video>/timeline.ts` |
| S4 | World + sets | ⇄ `staging-logic` · ⇄ `tool-handling` · ⇄ `illustrated-maps` · stickman `SETS.md` · `WORLD_PHYSICS.md` (LEARN-IT protocol) · `PEOPLE_AND_DRESS.md` · ⇄ `scene-detail` · ⇄ `painted-light` (only what the owner set for this channel) · Blender rules in CLAUDE.md | plates + anchors |
| S5 | Characters / acting | ✦ `CHARACTERS.md` + `RIG_ENGINE_SPEC.md` + the MASTER STICKMAN SPEC (`references/MASTER_SPEC.md`; before 2026-12-24: CLAUDE.md end) · ⇄ `animation-physics` (04 HOLDING) · ⇄ `biomechanical-acting` · ⇄ `motion-lab` | code_check hook silent |
| S6 | Sound | ⇄ `viral-polish` SoundEngine · stickman SOUND RULE in LESSONS.md (no music/background noise unless asked) | mix stems |
| S7 | Draft QA (automatic) | AUTO-QA hook → `tools/qa_all.py` (Stickman mode) · ⇄ `frame-critic` · ⇄ `/physics-audit` · `PRE_RENDER_CHECKLIST.md` | "Caught and fixed" list |
| S8 | Master + deliver + log | `tools/master_stick.sh` / master_polish → `qa_all.py --final` · SendUserFile · title, Fork comment · `docs/opener_log_stickman.md` row · stickman LESSONS.md | final PASS |

## Jobs channel (historic + modern occupations — "what it was actually like to work as X"; owner 2026-12-12)
| # | Stage | Load / run (in order) | Evidence it was done |
|---|---|---|---|
| J0 | Any Jobs request | ✦ `jobs-channel` (+ LESSONS.md) · ✦ `master-director` · ✦ `human-biomechanics-physics` · ✦ `wardrobe-and-environments` — Christian + Stickman rules OFF | skills named in the reply |
| J1 | Idea → script | ★ `human-retention-scriptwriter` FIRST (2026-12-26, every channel: the payoff, three hooks and the skeleton, then three lines a beat; `python tools/qa_human_script.py` must print RESULT: PASS) · ✦ `occupations-database` job card (period traps = hooks) · master-director §1 story shape · ⇄ `retention-script` → `python3 tools/qa_script.py` ≥ 85 · ⇄ `swipe-stopper` → `pick_opener.py --log jobs_channel/opener_log.md` | script table + sources.md |
| J2 | Voice → timings | `tools/stt.py` · `tools/tighten_vo.py` · `tools/qa_pacing.py` · jobs-channel TEXT_AND_SOUND §2 | words.json |
| J3 | Beat map | `python3 tools/jobs_beatmap.py <script.txt> --job "<Job>" --words <words.json>` · ✦ `animation-commands` (every beat → a command; interrupt every 1.5–2.5 s) | beat map table |
| J4 | Build | `src/jobs/engine/commands.ts` + `presets.ts` + `WorkProps.tsx` · Jobs rig `src/jobs/rig/` · jobs-channel CRISP_MOTION + CHARACTER_BIBLE + VISUAL_STYLE · ⇄ `animation-physics` (04 HOLDING) · ⇄ `tool-handling` · ⇄ `motion-lab` · ⇄ `staging-logic` · ⇄ `object-truth` · ⇄ `scene-detail` · ⇄ `painted-light` | code_check hook silent |
| J5 | Sound | master-director §5 sync rules (cues come from the commands' `cues`) · ⇄ `viral-polish` SoundEngine | mix stems |
| J6 | Draft QA | AUTO-QA → `tools/qa_all.py` · `qa_motion.py --shake <impact times>` · jobs-channel QA_CHECKLIST · ⇄ `frame-critic` · `/physics-audit` | "Caught and fixed" list |
| J7 | Master + deliver + log | `qa_all.py --final` · SendUserFile · `jobs_channel/opener_log.md` + `video_log.md` · jobs-channel LESSONS.md | final PASS |

## 3D explainer channel (tactile 3D "hidden mechanism" Shorts; owner 2026-12-14)
| # | Stage | Load / run (in order) | Evidence it was done |
|---|---|---|---|
| X0 | Any 3D-channel request | ✦ `zack-style-3d` (SKILL.md + COMMANDS.md + LESSONS.md) — Christian, Jobs + Stickman rules OFF | skills named in the reply |
| X1 | Idea | ✦ `viral-idea-hunter` (`/viral-idea-hunter`): anti-cliché sources, rubric ≥ 8/10, rotation, `tools/idea_hunter/idea_history.json` | 3 pitches + the verbatim question; the locked idea's production prompt |
| X2 | Script | ★ `human-retention-scriptwriter` FIRST (2026-12-26, every channel: the payoff, three hooks and the skeleton, then three lines a beat; `python tools/qa_human_script.py` must print RESULT: PASS) · zack-style-3d SCRIPT.md (architecture, chain, shot table) · `python3 tools/x3d_script_check.py <script.txt>` ≥ 85 | projects/<v>/script.txt + shots.md |
| X3 | Voice → timings | ElevenLabs → `x3d_sync.transcribe` → `tools/tighten_vo.py --max 0.30 --lead 0.05` | projects/<v>/words.json |
| X4 | Shots | one `projects/<v>/shots/sNN.py` per shot · CAMERA_MOTION + CHARACTERS + CUTAWAYS_PROPS + LOOK_SHADERS + STAGE_LIGHT · `blender_engine/render.py --still N` at full size, then all frames | renders/<shot>/<preset>/shot.json |
| X5 | Assemble | `projects/<v>/spec.json` · `python3 tools/x3d_sync.py <v>` (no WARN) · `npx remotion render X3d-<v> …` | public/x3d/<v>/build.json |
| X6 | Master + QA | `bash tools/x3d_master.sh … <v>` (x3d_qa PASS) · `qa_motion.py` · QA_CHECKLIST by eye | "Caught and fixed" list |
| X7 | Upload pack | COMMANDS.md §5 (title, description, pinned sources, AI disclosure) · zack-style-3d LESSONS.md updated | projects/<v>/youtube.md |

## Other commands
- `/setup-account` — a new Claude account or fresh cloud environment (tools, sound library, keys, proof render).
- Thumbnails / banners: Christian → THUMBNAILS.md + ThumbKit; Stickman → stickman SKILL.md §0b; Jobs → jobs-channel TEXT_AND_SOUND §1;
  3D explainer → zack-style-3d SKILL.md §1 (own look).
- `/viral-idea-hunter` — 3D explainer channel ideas (3 per round, researched + sourced + scored, never repeated).
- Jobs trigger commands: /walk-heavy /crawl-tight /climb-ladder /brace-impact /exhausted-slump /flinch-hazard /swing-heavy-tool
  /precision-craft /haul-load /operate-lever-valve /pour-molten-liquid /cam-macro-hands /cam-whip-cut /cam-dolly-tension
  /cam-pov-hazard /shift-progression (Jobs channel only).
