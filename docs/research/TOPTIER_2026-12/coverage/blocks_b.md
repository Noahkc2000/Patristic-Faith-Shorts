# CLAUDE.md coverage, part B: lines 657 to 1337 and 1534 to 1696

Checked 2026-12-24 against `docs/RULES_CURRENT.md`, `.claude/skills/**`, `.claude/commands/**`, `docs/**`, `src/lore/**`,
`HOOK_MASTER_SKILL.md` and `BLENDER_PRO_PIPELINE.md`. Lines 1338 to 1533 (the Corrections log) belong to another reader.
Nothing but this file was changed.

## Summary

| What | Count |
|---|---|
| Sections and blocks checked | 74 |
| CURRENT | 20 |
| SUPERSEDED | 13 |
| MIXED (part current, part superseded) | 33 |
| OTHER CHANNEL (Jobs 1, 3D 1, Stickman 3) | 5 |
| MACHINE / SETUP NOTE | 3 |
| Current rules not written in full outside CLAUDE.md, Stickman left out | 59 |
| - of those **[N]**: written nowhere else | 19 |
| - of those **[C]**: only in code, a tool or a one-off prompt | 21 |
| - of those **[P]**: partly written elsewhere, or the other file only points back here | 19 |
| The Stickman specification (lines 1656 to 1696) | one whole block, only full copy is here (4 examples quoted) |

**Answer to the question "is it safe to shorten?" for this part: not yet, but nearly.** Most rules are safe in skills. Do
these five things first:

1. **Keep the reverence rules (section 11, lines 1052 to 1068) in the short CLAUDE.md or in one named file.** LESSONS.md
   holds nearly all of them, but 18 files say "see CLAUDE.md section 11" and would point at nothing.
2. **Keep the git rules (lines 722 to 727) in the short CLAUDE.md.** They hold for every session. Outside CLAUDE.md
   only the unapproved proposal has them for this channel.
3. **Move the Stickman specification (lines 1645 to 1696) word for word** into `.claude/skills/stickman-videos/references/`.
4. **Move the Blender rendering rules (lines 1626 to 1642)** into `BLENDER_PRO_PIPELINE.md` and its copy in the skill, and
   settle the aperture conflict (f/1.8 to 4.0 here, f/2.8 to 8 in REALISM_STANDARD.md).
5. **Copy the list of Church Fathers (lines 1229 to 1245)** into `src/lore/01_biblical_figures_and_attire.md`, whose line 274
   sends the reader here.

### The special points I was asked to watch

| Topic | Safe outside CLAUDE.md? |
|---|---|
| Narrator voice id and model | Yes: apostolic-shorts SKILL, LESSONS, CHANNEL_OVERVIEW, RULES_CURRENT |
| Pronunciations | Yes: LESSONS, SIGNATURE_VOICE, `voiceover/pronunciations.json`. One pointer back must be changed (SIGNATURE_VOICE line 40) |
| Channel direction, never labelled Orthodox | Yes: CHANNEL_DIRECTION.md, but that file still holds three beaten numbers (15 words, 145 to 175 words a minute, answer at 60 to 75 %) |
| No halos; how Christ and His mother are drawn | Yes: LESSONS, STAKES_AND_REVERENCE, lore 01 and 04 |
| How the other saints are drawn | Basil and Chrysostom yes. Seven others only in code |
| Commit and push rules | **No** |
| Two-accounts note | Partly: NEW_ACCOUNT_SETUP.md has "not the same video in both accounts"; the save-to-main rule is not there |
| API key notes | Yes for ElevenLabs and the Google key (set-up guide). **No** for "AI backgrounds are not used" and the billing warning |
| Render flags | Yes: `--gl=angle` / `--gl=swangle`, `--concurrency=4` |
| Loudness | Yes: -14 LUFS, true peak at most -1 dBTP, in many files |
| Samples waived | Yes: LESSONS, ENGAGEMENT_PLAYBOOK, /engage, RULES_CURRENT |
| Description length | Yes. SKILL.md contradicts itself: line 116 says 3 to 5 hashtags, line 285 says 3 (3 wins) |
| Thumbnail rules | Yes: THUMBNAILS.md |

### Older lines still standing in skills and guides (found on the way, not changed)

- apostolic-shorts SKILL.md lines 378, 404 and 415 still allow sub-bass hits; line 267 and RULES_CURRENT forbid them.
- LESSONS.md line 39 says hands are 1/3 of the head width; RULES_CURRENT sizes them to the forearm.
- LESSONS.md line 56 says Old Testament wording follows the Septuagint; CHANNEL_DIRECTION lines 51 to 52 and
  STAKES_AND_REVERENCE point 10 say the narration uses the wording most viewers know.
- painted-light SKILL.md lines 195 and 209 light people by hand; the light plan won on 2026-12-20.
- REALISM_STANDARD.md line 15 says Blender plates by default; stylized toon 3D won on 2026-12-08.
- /engage, PROMPT_LIBRARY and the Top 50 page stop after the script for a yes; "samples waived" and "decide, don't ask"
  pull the other way. RULES_CURRENT line 16 says deliver without stopping, but not whether a script still waits.

### Faults in `docs/proposals/CLAUDE_SHORT_PROPOSAL.md` for this part

- Line 28 says the stickman-videos skill "already holds" the Stickman specification. It does not; it points back here.
- Line 145 lists the light plan as OFF. The owner said yes on 2026-12-20.
- It is older than the story rule of 2026-12-22, and does not have it.
- Its lines 161 to 162 do carry the save-to-main and never-force-push rules. What it leaves out: the reason (two accounts
  share this repository), no work left on a side branch, that a hook will flag the owner's own commits as "Unverified" and
  they are to be left alone, the PC render session's commits, and the decision on AI backgrounds and billing.

### How the check was done, and its limits

Every section was read in full. Each rule was then searched for by its key words and numbers (about 370 searches), and
doubtful hits were opened. Every quote below was matched against CLAUDE.md by a script, which also gave the line numbers.
A rule written elsewhere in quite different words could have been missed, so an [N] means "not found", not "proven absent".
Faults listed only as history (section 13) were not counted one by one.

## The sections, one by one

### 1. Frame critic (lines 657 to 660)

1. **Status:** CURRENT.
2. **Also written in:** `.claude/skills/frame-critic/`; nature kit v2 also in .claude/skills/apostolic-shorts/SKILL.md.
3. **Current rules only in CLAUDE.md:** none found.
4. **A short CLAUDE.md must say:** One pointer to frame-critic.

### 2. Channel line and "the owner is a beginner" (lines 662 to 663)

1. **Status:** MIXED. 662 is superseded: "the Orthodox Christian faith" as the subject lost to docs/CHANNEL_DIRECTION.md (2026-12-05: for every Christian, never labelled Orthodox). 663 is current.
2. **Also written in:** Beginner line: .claude/skills/apostolic-shorts/SKILL.md line 8 and at least four other skills.
3. **Current rules only in CLAUDE.md:** none found.
4. **A short CLAUDE.md must say:** Keep one line: the owner is a beginner, use plain simple sentences. Replace the subject line with "for every Christian".

### 3. Skill pointer: apostolic-shorts (lines 666 to 668)

1. **Status:** CURRENT.
2. **Also written in:** The skill itself. Note: its lines 8 to 9, 117 and 277 send the reader back to CLAUDE.md.
3. **Current rules only in CLAUDE.md:** none found.
4. **A short CLAUDE.md must say:** One pointer, plus: new owner corrections go in LESSONS.md.

### 4. Second channel: Jobs (lines 670 to 682)

1. **Status:** OTHER CHANNEL. Jobs. Still the right routing.
2. **Also written in:** jobs-channel, master-director, human-biomechanics-physics, wardrobe-and-environments, occupations-database, animation-commands; stage map in docs/VIDEO_PIPELINE.md; the skill router. Fourteen Jobs commands and master-director name "CLAUDE.md" as the place of this routing.
3. **Current rules only in CLAUDE.md:** none found.
4. **A short CLAUDE.md must say:** One routing line: Jobs channel -> jobs-channel, and its rules only.

### 5. Third channel: Hard to Fathom (was Linchpin) (lines 683 to 694)

1. **Status:** OTHER CHANNEL. 3D explainer. Still the right routing.
2. **Also written in:** zack-style-3d and viral-idea-hunter (all the names are in the skill description); the "new channel alone is ambiguous" rule is in .claude/hooks/skill_router.py.
3. **Current rules only in CLAUDE.md:** none found.
4. **A short CLAUDE.md must say:** One routing line with the names: 3D channel, Hard to Fathom, Linchpin.

### 6. Stickman channel is paused (lines 695 to 697)

1. **Status:** OTHER CHANNEL. Stickman. The pause is current.
2. **Also written in:** stickman-videos (description and top note), jobs-channel.
3. **Current rules only in CLAUDE.md:** none found.
4. **A short CLAUDE.md must say:** One line: paused, only when the owner names it; "the other channel" = Jobs.

### 7. Stickman block: scripts, pacing, camera, animation standard; shared background tools (lines 698 to 719)

1. **Status:** OTHER CHANNEL. Stickman. Lines 716 to 719 (shared tools) are a rule for ALL channels and are current. Line 713 points to the Stickman specification at the end of CLAUDE.md (see section 1645).
2. **Also written in:** stickman-videos and its references, original-shorts-storyteller. Shared-tools rule: .claude/skills/apostolic-shorts/SKILL.md lines 27 to 28 and stickman-videos section 0.
3. **Current rules only in CLAUDE.md:** none found.
4. **A short CLAUDE.md must say:** One line: share tools, never rules or look; a shared tool's default output never changes.

### 8. New account, save to main, unverified commits (lines 720 to 727)

1. **Status:** MACHINE / SETUP NOTE. Current. These are standing git rules, not only set-up.
2. **Also written in:** docs/NEW_ACCOUNT_SETUP.md and .claude/commands/setup-account.md hold the account steps and "do not work on the same video in both accounts at the same time". .claude/skills/apostolic-shorts/SKILL.md says only "commit + push". "Push to main" is written only for Jobs and Stickman.
3. **Current rules not written in full anywhere else:**
   - **[P]** lines 722 to 723: "Every session commits and pushes its finished work to `main` (pull --rebase first) so the other account sees it" (written for Jobs and Stickman only; nothing says it for the Christian channel or for every session)
   - **[N]** lines 723 to 724: "if a session started on a `claude/...` branch, merge it into main and push main. Never leave rules, lessons or video code only on a side branch."
   - **[C]** line 726: "LEAVE THEM — never rewrite/re-sign the owner's commits or force-push main for it." (only in a one-off prompt, docs/prompts/ULTRA_UPGRADE_PROMPT_2026-12-18.md lines 63 to 64)
   - **[N]** line 727: "Same for the PC render session's unsigned STATUS commits (author "PC render session", 2026-12-08): leave them."
4. **A short CLAUDE.md must say:** All four rules, in full, in about four lines. This is the most important block of my part to keep.

### 9. Channel direction: for every Christian (lines 729 to 739)

1. **Status:** MIXED. Current: the audience, the wording, no topics about the Orthodox Church, Scripture on screen, Fathers as witnesses, controversial questions wanted and fair, hidden endings, church on screen stays Orthodox. Superseded: line 1 of 15 words or fewer (now 8 words aim, 11 the limit), and docs/VIDEO_IDEAS.md as THE idea bank (now the Top 50 and Questions 50 lists).
2. **Also written in:** docs/CHANNEL_DIRECTION.md (whole file), docs/RULES_CURRENT.md, .claude/skills/apostolic-shorts/SKILL.md. Warning: CHANNEL_DIRECTION.md itself still says 15 words, 145 to 175 words a minute and "answer around 60 to 75 %"; docs/RULES_CURRENT.md wins on all three.
3. **Current rules only in CLAUDE.md:** none found.
4. **A short CLAUDE.md must say:** Two lines: for every Christian, never presented as Orthodox (Orthodox in substance, never labelled); then the pointer.

### 10. Animation physics master class (lines 740 to 745)

1. **Status:** CURRENT.
2. **Also written in:** `.claude/skills/animation-physics/`.
3. **Current rules only in CLAUDE.md:** none found.
4. **A short CLAUDE.md must say:** One pointer.

### 11. Biomechanical acting (lines 746 to 752)

1. **Status:** MIXED. Superseded: the 24-frame walk (a calm walk is now 16 to 19 frames a step, planned with Locomotion.ts). The rest is current.
2. **Also written in:** `.claude/skills/biomechanical-acting/SKILL.md` (docs/RULES_CURRENT.md has the walk winner).
3. **Current rules only in CLAUDE.md:** none found.
4. **A short CLAUDE.md must say:** Nothing beyond the pointer to animation-physics.

### 12. Swipe-stopper (lines 753 to 758)

1. **Status:** MIXED. Superseded: "14 rotating families" (now 16) and sound on frame 0 beside the voice (now nothing but the voice under the hook sentence). The contract, rotation and log are current.
2. **Also written in:** swipe-stopper, HOOK_MASTER_SKILL.md, docs/opener_log.md.
3. **Current rules only in CLAUDE.md:** none found.
4. **A short CLAUDE.md must say:** One pointer, together with the opening gate.

### 13. Painted light (lines 759 to 770)

1. **Status:** MIXED. Superseded: lighting characters by hand with `light` / `formLight` / `paintedCharLight`; the light plan (approved 2026-12-20) does it. Value structure, passes, layer stack and the kit are current.
2. **Also written in:** `.claude/skills/painted-light/SKILL.md` (its section on characters, lines 195 and 209, still teaches the superseded way).
3. **Current rules only in CLAUDE.md:** none found.
4. **A short CLAUDE.md must say:** One pointer.

### 14. Cinematic animation and polish (lines 771 to 779)

1. **Status:** MIXED. Superseded: the sub-bass hit on a reveal (no thuds or sub hits on this channel since 2026-12-12) and `<CharacterRig>` as the way to draw people (now LampstandStyle + LampRig). SceneWrapper, 3.5 % grain, 18 % vignette, Silence Rule and the -20 dB music copy are current.
2. **Also written in:** .claude/skills/apostolic-shorts/SKILL.md "Cinematic Animation & Polish Standards"; LESSONS lines 529 to 532; docs/RULES_CURRENT.md. The skill section still allows sub hits (lines 378, 404 and 415).
3. **Current rules only in CLAUDE.md:** none found.
4. **A short CLAUDE.md must say:** One pointer, plus "no deep thuds or sub-bass hits".

### 15. Viral polish (lines 780 to 793)

1. **Status:** MIXED. Superseded on this channel: the deep thud on impacts and the riser at twists; the whoosh "before every cut" is softened. Current: safe zones, caption band, muted sets and vivid focus, vignette, music -28 dropping to -38 dB, loop.
2. **Also written in:** `.claude/skills/viral-polish/SKILL.md`; winners in docs/RULES_CURRENT.md.
3. **Current rules only in CLAUDE.md:** none found.
4. **A short CLAUDE.md must say:** The safe zones in one line, and the pointer.

### 16. Motion and realistic sets reference (lines 794 to 796)

1. **Status:** MIXED. The movement half is current. The realistic Blender sets half lost to stylized toon 3D (2026-12-08) for normal shots.
2. **Also written in:** .claude/skills/apostolic-shorts/references/MOTION_PHYSICS_AND_REALISTIC_SETS.md. It sends the reader back to CLAUDE.md in eight places.
3. **Current rules only in CLAUDE.md:** none found.
4. **A short CLAUDE.md must say:** Nothing: .claude/skills/apostolic-shorts/SKILL.md points to it.

### 17. Visual and historical knowledge base (lines 797 to 804)

1. **Status:** CURRENT.
2. **Also written in:** src/lore/README.md and files 01 to 09.
3. **Current rules only in CLAUDE.md:** none found.
4. **A short CLAUDE.md must say:** One pointer to src/lore/README.md.

### 18. Facial acting and physics engine (lines 805 to 830)

1. **Status:** MIXED. Superseded in how it is built: ActingPerson (now LampRig), PhysicsEngine walk and bounce curves (now planned walks, baked physics, animals, contact), hand-typed impact shake of 3 to 6 px (now camShake hits). Current: the reverence guard, reactions on the word, no Math.random, no linear motion.
2. **Also written in:** animation-physics 02 (guard, REACTION_FOR, springs), STAKES_AND_REVERENCE.md, face-acting, the code check hook.
3. **Current rules only in CLAUDE.md:** none found.
4. **A short CLAUDE.md must say:** The reverence guard in one line; the rest by pointer.

### 19. Fluid physics and organic movement (lines 831 to 836)

1. **Status:** CURRENT.
2. **Also written in:** .claude/skills/apostolic-shorts/SKILL.md section of the same name.
3. **Current rules only in CLAUDE.md:** none found.
4. **A short CLAUDE.md must say:** Nothing beyond the pointer to the skill.

### 20. Stylized toon 3D environments (lines 837 to 861)

1. **Status:** CURRENT. Two later additions: people through LampRig, and hero sets first (heroSet).
2. **Also written in:** .claude/skills/apostolic-shorts/LESSONS.md, .claude/skills/apostolic-shorts/SKILL.md, scene-detail, painted-light, docs/RULES_CURRENT.md. The render flag is in LESSONS and the build notes.
3. **Current rules not written in full anywhere else:**
   - **[C]** lines 848 to 849: "`<Edges threshold={15} color="#181512" />` on every building, arch, column, prop and terrain piece" (the numbers are only in src/engine/Stylized3DEnvironment.tsx)
   - **[C]** lines 846 to 847: "smooth MeshStandardMaterial roughness 0.85, metalness 0.05" (only in the same code file)
   - **[C]** line 853: "`<fog attach="fog" args={['#1a1715', 12, 35]} />`" (only in code (demo and engine))
   - **[N]** line 860: "Characters never stand inside a 3D object; check feet on the floor and occlusion order." (the set and crowd guides cover parts of it)
4. **A short CLAUDE.md must say:** Two lines: stylized toon 3D, never photoreal; WebGL renders need `--gl=angle` on this PC, `--gl=swangle` in the cloud. Move the numbers to scene-detail.

### 21. Realism standard (lines 862 to 867)

1. **Status:** MIXED. Superseded: a Blender plate for every place, scan textures, Bullet simulation as the default. Current: measured ground, parallax, planted walks, varied trees, research first, holy anger visible.
2. **Also written in:** .claude/skills/apostolic-shorts/references/REALISM_STANDARD.md (it still says "Blender plates by default"); docs/RULES_CURRENT.md.
3. **Current rules only in CLAUDE.md:** none found.
4. **A short CLAUDE.md must say:** Nothing: superseded as a default.

### 22. High-intrigue idea standards and idea files (lines 868 to 873)

1. **Status:** CURRENT. Used now for choosing swaps; the working lists come first.
2. **Also written in:** .claude/skills/apostolic-shorts/SKILL.md (end) and LESSONS name docs/VIDEO_IDEAS_HIGH_INTRIGUE.md.
3. **Current rules not written in full anywhere else:**
   - **[N]** lines 872 to 873: "Ideas 131–224 (big questions, verses quoted wrong, both-sides debates, Bible mysteries, strange stories, early Church, angels/end times + a top-12 for views): `docs/VIDEO_IDEAS_131_224.md` (2026-12-09)." (no skill, command or index page names that file; without this line it is lost)
4. **A short CLAUDE.md must say:** Nothing in CLAUDE.md, if the pointer to VIDEO_IDEAS_131_224.md is added to the skill.

### 23. The instant question (lines 874 to 886)

1. **Status:** CURRENT.
2. **Also written in:** `.claude/skills/instant-question/`, /engage step 4e, checklist step A1Q, tools/qa_question.py.
3. **Current rules only in CLAUDE.md:** none found.
4. **A short CLAUDE.md must say:** One pointer.

### 24. The working lists (Questions 50, Top 50) (lines 887 to 895)

1. **Status:** CURRENT.
2. **Also written in:** docs/VIDEO_IDEAS_QUESTIONS_50.md and docs/VIDEO_IDEAS_TOP50_2027.md ("Go in order if you can"; a skipped one is swapped from the bench). instant-question says "change the data, never the page" for the Questions list only.
3. **Current rules not written in full anywhere else:**
   - **[P]** lines 894 to 895: "Take the next video from THIS list, in order; change the data file, never the page." (the order is on the page as advice; "data file, never the page" is not written for the Top 50 list, and no skill points to docs/ideas/make_top50.py)
   - **[N]** line 895: "The owner's online copy is a Claude doc (he wants online docs, not Word files)." (held only in the private memory folder)
4. **A short CLAUDE.md must say:** Two lines: the next video comes from the Top 50 list, in order; documents for the owner are online docs, never Word files.

### 25. Channel overview pointer (line 896)

1. **Status:** CURRENT.
2. **Also written in:** docs/CHANNEL_OVERVIEW.md.
3. **Current rules only in CLAUDE.md:** none found.
4. **A short CLAUDE.md must say:** One pointer.

### 26. Engagement: /engage (lines 898 to 902)

1. **Status:** MIXED. Current: run /engage for every new idea, rotate, explain choices. In tension: "get the owner's OK before any shot list or code" against "samples waived" (2026-12-05) and the owner's "decide, don't ask". PROMPT_LIBRARY 1 and the Top 50 page still stop after the script.
2. **Also written in:** .claude/commands/engage.md, ENGAGEMENT_TOOLBOX.md, ENGAGEMENT_PLAYBOOK.md.
3. **Current rules only in CLAUDE.md:** none found.
4. **A short CLAUDE.md must say:** One pointer, with one clear sentence on when to stop for a yes (script only, or never). The coordinator must settle that: docs/RULES_CURRENT.md line 16 says deliver without stopping, but not whether a SCRIPT still waits.

### 27. Clarity pass (lines 904 to 908)

1. **Status:** CURRENT.
2. **Also written in:** .claude/skills/apostolic-shorts/references/CLARITY_PASS.md.
3. **Current rules only in CLAUDE.md:** none found.
4. **A short CLAUDE.md must say:** One pointer.

### 28. What every script is for (four aims) (lines 909 to 915)

1. **Status:** CURRENT. One phrase changed: the "one plain message line" is now the last line, said as what is (2026-12-22).
2. **Also written in:** .claude/skills/apostolic-shorts/SKILL.md, tools/script_gate.py (prints the four aims).
3. **Current rules only in CLAUDE.md:** none found.
4. **A short CLAUDE.md must say:** The four aims in one line.

### 29. Hooks, retention scorecard, FX kit (lines 916 to 923)

1. **Status:** MIXED. The score target of 85 and the kit are current. The retention check now needs `--plan` and CAP_BAND=auto; hook timing numbers now come from the 0 to 7 second playbook.
2. **Also written in:** HOOKS.md, docs/FX_KIT.md, retention research files, .claude/skills/apostolic-shorts/SKILL.md.
3. **Current rules only in CLAUDE.md:** none found.
4. **A short CLAUDE.md must say:** Nothing beyond the skill pointer.

### 30. 3D standard, Blender version, this computer, Blender link, library (lines 925 to 951)

1. **Status:** MACHINE / SETUP NOTE. Superseded: EEVEE as the main renderer (now Cycles + AgX + HDRI for Blender work, and most sets are Three.js). Current: Blender 5.2 LTS pin, the computer's limits, the Blender link notes, the benchmark approval.
2. **Also written in:** BLENDER_PRO_PIPELINE.md (the 3D standard); setup files; LESSONS (Blender link: extension, Store app, relay); docs/figtree_v2_pc_render.md (computer); docs/lookdev/2026-12-02/REVIEW.md (approval). BLENDER_PRO_PIPELINE.md line 13 tells Claude to record the version in CLAUDE.md, and setup-account.md line 16 looks for "3D STANDARD" there.
3. **Current rules not written in full anywhere else:**
   - **[N]** line 945: "`look` mode=viewport can return a blank image if Blender is behind other windows — use mode=angles/camera instead."
   - **[N]** line 947: "Shader cost switches (master_materials.py): AFA_AO_SAMPLES (6), AFA_BEVEL_SAMPLES (4), AFA_EDGE_NORMAL (0 = off)." (only the code reads them; no guide lists them)
   - **[P]** line 936: "Update the NVIDIA driver (installed one is from 2023-03) before GPU renders." (docs/pc_render/STATUS.md only notes the old driver)
   - **[P]** line 946: "Owner currently has Blender 5.3.0 installed (not the pinned 5.2 LTS) — recommend adding 5.2 LTS side by side." (docs/figtree_v2_pc_render.md line 30 only says the 5.3 app is not used)
4. **A short CLAUDE.md must say:** One pointer to BLENDER_PRO_PIPELINE.md. Move the machine notes to setup/BLENDERMCP.md.

### 31. Read in full before interiors, 3D, water, wind (lines 953 to 959)

1. **Status:** MIXED. For new scenes the hero sets, the nature engine and the baked physics come first; the two guides stay the reference for sizes and layouts.
2. **Also written in:** .claude/skills/apostolic-shorts/SKILL.md section 6b; the files in references/pack2/.
3. **Current rules only in CLAUDE.md:** none found.
4. **A short CLAUDE.md must say:** Nothing: the skill says it.

### 32. Animation standards v2: opening lines (lines 961 to 965)

1. **Status:** MIXED. Current: 1080x1920, 30 fps, 30 to 55 s per idea, no fades on captions, never split a name, 2 to 4 emphasis words, words match the voice. Superseded: the caption place of the 2026-12-01 rule (now 62 to 72 % of the height).
2. **Also written in:** .claude/skills/apostolic-shorts/SKILL.md section 7, docs/RULES_CURRENT.md, src/engine/words. The older channel name there is one of the open questions.
3. **Current rules only in CLAUDE.md:** none found.
4. **A short CLAUDE.md must say:** One line: 1080x1920, 30 fps, 30 to 55 seconds.

### 33. v2 section 1: workflow (lines 967 to 974)

1. **Status:** MIXED. `shotlist.yaml` lost to beats.md and animatic.json. The rest is current.
2. **Also written in:** .claude/skills/apostolic-shorts/SKILL.md (stt first, naming, old versions kept, loudness), docs/BUILD_CHECKLIST.md.
3. **Current rules only in CLAUDE.md:** none found.
4. **A short CLAUDE.md must say:** One line: -14 LUFS, true peak at most -1 dBTP; and the pointer to the checklist.

### 34. v2 section 2: camera (lines 976 to 982)

1. **Status:** MIXED. The virtual 2D camera numbers now come from CameraStd.ts and the camera skills. "Never fully static" is current.
2. **Also written in:** .claude/skills/apostolic-shorts/SKILL.md, motion-lab (40 px a frame), shot-design, docs/RULES_CURRENT.md.
3. **Current rules not written in full anywhere else:**
   - **[N]** line 982: "Parallax 3–5 layers (≈0.2/0.5/1.0/1.4)" (only for flat painted layers; real sets get parallax from the camera)
4. **A short CLAUDE.md must say:** Nothing: shot-design.

### 35. v2 section 3: shot grammar and pacing (lines 984 to 994)

1. **Status:** MIXED. Superseded: sound on frame 1 beside the voice, "hook = first 1.5 s". Current: change every 1.5 to 3 s, three angles and four sizes, angle by meaning, hidden ending, no identical shot twice.
2. **Also written in:** .claude/skills/apostolic-shorts/SKILL.md, shot-design, SIX_PROOFS.md, docs/CHANNEL_DIRECTION.md section 5. LESSONS has "never panned out during His own quote" for Christ only.
3. **Current rules not written in full anywhere else:**
   - **[P]** line 989: "The speaker stays on screen while their words play; cut-aways return within 2 s; never pan a speaker out mid-quote." (LESSONS line 52 says it only for Christ; the 2 second limit is nowhere)
4. **A short CLAUDE.md must say:** Nothing, once that line is added to shot-design.

### 36. v2 section 4: transitions (lines 996 to 998)

1. **Status:** CURRENT. The animatic rules add budgets (special ones at most 30 % of cuts).
2. **Also written in:** .claude/skills/apostolic-shorts/SKILL.md, docs/RULES_CURRENT.md, ENGAGEMENT_TOOLBOX.md (dream or memory exception).
3. **Current rules only in CLAUDE.md:** none found.
4. **A short CLAUDE.md must say:** One line: no crossfades; hard cut by default.

### 37. v2 section 5: character rig and acting (lines 1000 to 1025)

1. **Status:** MIXED. Superseded: the hand library and "hands about 1/3 of the head width" (now true hands with the flesh look, sized to the forearm), named poses for holding (now the hand planner), 12-frame blends. Current: joint limits, no chicken wings, unique faces, props held, mouth only on own words, idle life, beat gestures.
2. **Also written in:** animation-physics 01, 04, 06; real-hands; body-language; LESSONS; .claude/skills/apostolic-shorts/SKILL.md; ENGAGEMENT_TOOLBOX line 198 (eyes to camera on key lines). LESSONS line 39 still says 1/3 of the head width.
3. **Current rules not written in full anywhere else:**
   - **[C]** line 1019: "Never use the generic `talking` flapping." (LESSONS says whose mouth moves, but only code comments name the banned `talking` setting)
   - **[N]** line 1016: "(a frozen mouth on a quoted speaker is a bug)" (the opposite fault is covered everywhere, this one is not)
4. **A short CLAUDE.md must say:** One line: only the person whose own words are heard moves the mouth.

### 38. v2 section 6: expressions (lines 1027 to 1030)

1. **Status:** MIXED. The 4 to 6 frame blend and the short list lost to the timed face engine. Current: Christ never goofy, toothy or grinning; inner brows never below level for good people.
2. **Also written in:** .claude/skills/apostolic-shorts/SKILL.md 2.1, animation-physics 02, face-acting.
3. **Current rules only in CLAUDE.md:** none found.
4. **A short CLAUDE.md must say:** Covered by the reverence line.

### 39. v2 section 7: backgrounds, depth, light (lines 1032 to 1036)

1. **Status:** MIXED. One light per scene is now one light PLAN per shot. Skin-hue protection is current.
2. **Also written in:** MOTION_PHYSICS line 44 repeats the numbers (5 degrees, 10 %); LESSONS; painted-light and tools/qa_skin_grade.py point back to "CLAUDE.md section 7".
3. **Current rules only in CLAUDE.md:** none found.
4. **A short CLAUDE.md must say:** One line: light never changes skin colour (hue within 5 degrees, saturation within 10 %).

### 40. v2 section 8: colour script (lines 1038 to 1040)

1. **Status:** SUPERSEDED. By the colour script with acts and a check (T21) and the rotating colour arc (variation-engine).
2. **Also written in:** pro-vfx keeps a short form of the old arc and points back here.
3. **Current rules only in CLAUDE.md:** none found.
4. **A short CLAUDE.md must say:** Nothing: it is superseded.

### 41. v2 section 9: captions (line 1042)

1. **Status:** SUPERSEDED. A pointer only; the band is y 62 to 72 %, 3 words / 12 letters, yellow spoken word.
2. **Also written in:** docs/RULES_CURRENT.md, viral-polish, src/engine/words.
3. **Current rules only in CLAUDE.md:** none found.
4. **A short CLAUDE.md must say:** One line with the caption standard, or the pointer to docs/RULES_CURRENT.md.

### 42. v2 section 10: audio (lines 1044 to 1050)

1. **Status:** MIXED. Superseded: stock piano and strings with a sweet spot at -20 dB (now each video its own small ensemble, -28 dropping to -38), the moral pipeline (now sound_premix and sound_mix_master or master_polish), sounds typed as times (now Foley.ts). Current: real recordings first, never commit them, never digital silence, no booms, -14 LUFS and -1 dBTP, 0.25 s micro-fade.
2. **Also written in:** docs/SFX_LIBRARY.md, LESSONS, LICENSES.md, sound-design, .claude/skills/apostolic-shorts/SKILL.md, docs/RULES_CURRENT.md.
3. **Current rules only in CLAUDE.md:** none found.
4. **A short CLAUDE.md must say:** One line: loudness, no thuds, never commit sound libraries (private repo).

### 43. v2 section 11: Orthodox visual rules (lines 1052 to 1068)

1. **Status:** CURRENT. Two notes. The three-bar cross on domes is an OPEN question (docs/RULES_CURRENT.md, docs/CHANNEL_DIRECTION.md). LESSONS line 56 "OT wording follows the Septuagint" contradicts line 1065 (narration uses the wording most viewers know); 1065 wins.
2. **Also written in:** LESSONS lines 33 and 48 to 57 hold almost all of it in short form; STAKES_AND_REVERENCE.md; lore 01, 02, 04. BUT about eighteen files say "see CLAUDE.md section 11" instead of stating the rule. This section must live somewhere before CLAUDE.md is cut.
3. **Current rules not written in full anywhere else:**
   - **[P]** line 1054: "Radiant white/gold allowed at Resurrection." (lore 04 line 329 says it and names CLAUDE.md as its source)
   - **[P]** line 1065: "(sea creatures may be an awe-inspiring ketos)" (CHANNEL_DIRECTION line 52 only says those rules "stay", meaning the ones here)
   - **[P]** lines 1063 to 1064: "Pascha: midnight procession, Paschal vestments, flame passed candle to candle, "Christ is risen!" → "Truly He is risen!"" (only the candle picture is in METAPHOR_BANK)
4. **A short CLAUDE.md must say:** The reverence rules in five or six lines, IN CLAUDE.md, because they must hold even when no skill is loaded: no halo, ring or disc; how Christ is drawn; no comic holy faces; God the Father never drawn; no graphic violence, no harm to children, no slavery imagery.

### 44. v2 section 12: QA checklist (lines 1070 to 1079)

1. **Status:** MIXED. Superseded as a hand-run list: qa_all.py (draft, --comp, --final), qa_six.py and the build checklist run these and more.
2. **Also written in:** .claude/skills/apostolic-shorts/SKILL.md, docs/BUILD_CHECKLIST.md, docs/VIDEO_PIPELINE.md.
3. **Current rules only in CLAUDE.md:** none found.
4. **A short CLAUDE.md must say:** One line: run tools/qa_all.py on every draft and with --final before delivery.

### 45. v2 section 13: lessons (Jonah v5, moral v1_1) (lines 1081 to 1098)

1. **Status:** CURRENT. A record of faults; every rule behind them is written elsewhere.
2. **Also written in:** .claude/skills/apostolic-shorts/LESSONS.md (top sections), OWNER_EYE_CHECKLIST.md. BLENDER_PRO_PIPELINE.md line 397 points to it.
3. **Current rules only in CLAUDE.md:** none found.
4. **A short CLAUDE.md must say:** Nothing: LESSONS holds it.

### 46. Format (lines 1100 to 1104)

1. **Status:** MIXED. Size and frame rate are current; `Episode1` commands are examples from the first video.
2. **Also written in:** .claude/skills/apostolic-shorts/SKILL.md (stills into a new folder, render ranges), zack-style-3d for the studio command.
3. **Current rules not written in full anywhere else:**
   - **[C]** line 1104: "Frame numbers for phrases: `node tools/key_frames.mjs "crash down@0.5"`" (the tool exists, no guide names it)
4. **A short CLAUDE.md must say:** One line: Remotion 4, 1080x1920, 30 fps.

### 47. Voice (ElevenLabs) (lines 1106 to 1112)

1. **Status:** CURRENT.
2. **Also written in:** Voice id and model: .claude/skills/apostolic-shorts/SKILL.md, LESSONS, docs/CHANNEL_OVERVIEW.md, docs/RULES_CURRENT.md, make_voiceover.py. Nyssa and Cyril: LESSONS line 87, SIGNATURE_VOICE.md line 40, voiceover/pronunciations.json (both marked proven). Permission: docs/NEW_ACCOUNT_SETUP.md. SIGNATURE_VOICE.md line 40 says "add new ones to CLAUDE.md Voice": it should say voiceover/pronunciations.json.
3. **Current rules not written in full anywhere else:**
   - **[C]** line 1107: "Old voices retired: `eVbXsk380msCd98VvvmQ` (Brady J), Mark – Natural Conversations" (the id is only in the notes of make_voiceover.py)
4. **A short CLAUDE.md must say:** One line: Marcus `C9fbwSpEaejywLWx722Z`, Eleven v4; names in voiceover/pronunciations.json; never ask for a key in chat.

### 48. "Make the voiceover" (lines 1114 to 1120)

1. **Status:** MIXED. The owner now records the takes himself; voice_sheet.py, stt.py and take_picker.py replace steps 1 to 3 for new videos. Estimated timings and `tl.at` are current.
2. **Also written in:** docs/BUILD_CHECKLIST.md, LESSONS (estimate_timings), creative-visuals (tl.at).
3. **Current rules not written in full anywhere else:**
   - **[C]** line 1117: "`python3 tools/sync_voiceover.py <episode>` → copies MP3 to `public/audio/` and timings to `src/data/`." (older path; only the tool itself documents it)
   - **[P]** line 1120: "Scenes start from phrases in the timings (`tl.at("You know the story")`), never from hard-coded seconds." (LESSONS and creative-visuals say it for shots and devices)
4. **A short CLAUDE.md must say:** Nothing: the checklist stages for the voice.

### 49. Style rules (Episode 1) (lines 1122 to 1134)

1. **Status:** SUPERSEDED. Heads 1.3x, paper grain overlay, 0.5 s crossfades, "calm" motion, safe zone y 1536: all lost (docs/RULES_CURRENT.md). The palette lives on in src/theme.ts.
2. **Also written in:** docs/RULES_CURRENT.md.
3. **Current rules not written in full anywhere else:**
   - **[P]** line 1127: "The other channel's thumbnails are inspiration for the general style only — never copy their characters." (said for Jobs and 3D ("copy the craft, never the characters") and in REFERENCE_LIBRARY.md, not for this channel's thumbnails)
4. **A short CLAUDE.md must say:** Nothing: it is superseded.

### 50. Captions (Episode 1) (lines 1136 to 1142)

1. **Status:** SUPERSEDED. Place, size, colour and count all changed. Line 1142 lives on: the words kit keeps "St." with the name and hides captions under a verse card.
2. **Also written in:** docs/RULES_CURRENT.md; docs/research/ULTRA_2026-12/25_WORDS_BUILD.md; HOOKS.md.
3. **Current rules only in CLAUDE.md:** none found.
4. **A short CLAUDE.md must say:** Nothing: it is superseded.

### 51. Historical accuracy (lines 1144 to 1149)

1. **Status:** CURRENT. One word is weaker than it looks: "phelonion (polystavrion)". Line 1574 says no reliable date was found; the plain phelonion is right for historical scenes.
2. **Also written in:** LESSONS lines 55 to 56; BIBLE_SCENE_ACCURACY_CHECKLIST.md; lore 02 and 04 (chariots, kilts, arches). Seven files point back to this section by name.
3. **Current rules only in CLAUDE.md:** none found.
4. **A short CLAUDE.md must say:** One line: no Gothic, no modern things; then src/lore.

### 52. Reusable pieces (lines 1151 to 1158)

1. **Status:** SUPERSEDED. By loreCast, castPerson, the prop kit, the hero sets and recorded sounds.
2. **Also written in:** .claude/skills/apostolic-shorts/SKILL.md toolkit list; docs/SFX_LIBRARY.md (make_assets.py as a last resort).
3. **Current rules only in CLAUDE.md:** none found.
4. **A short CLAUDE.md must say:** Nothing: it is superseded.

### 53. Corrections so far (Episode 1) (lines 1160 to 1177)

1. **Status:** MIXED. Superseded: head size, 0.9 s changes, old voice ids, the fade to deep blue at the end, the "still to do" note. Current: supporting things only while named, no tongues, relief not smiles at judgment, the flood never touches the Israelites, slight smiles. Line 1172 (a sunny afternoon at the Red Sea, set by the owner for Episode 1) disagrees with line 1166 and with lore 04 (the crossing at night, dawn after); Scripture's hour wins since the 2026-12-20 rule on place and time.
2. **Also written in:** LESSONS lines 16, 21 and 26 to 32; lore 04 section 5 (it cites the Corrections log).
3. **Current rules not written in full anywhere else:**
   - **[P]** lines 1170 to 1171: "the surging water, sheets and waterline stay at the far end behind them (front y ≤ ~1055), and the Israelites are drawn in front of it" (the rule is in LESSONS and lore 04; only the number is here)
4. **A short CLAUDE.md must say:** Nothing: LESSONS holds it.

### 54. Style Bible: opening and "UNRESOLVED" list (lines 1180 to 1193)

1. **Status:** SUPERSEDED. Every item in the list was settled later (docs/RULES_CURRENT.md). The line on samples lost to the samples waiver (2026-12-05). Leaving "ask the owner" here is harmful: it invites settled questions.
2. **Also written in:** docs/RULES_CURRENT.md.
3. **Current rules only in CLAUDE.md:** none found.
4. **A short CLAUDE.md must say:** Nothing: it is superseded. Delete it.

### 55. Style Bible 1: overall look (lines 1195 to 1206)

1. **Status:** SUPERSEDED. By the signature look, painted light, toon 3D and the light plan. Skin tones are current.
2. **Also written in:** lore 01 (skin tones), wardrobe and palettes in src/lore/historicalPalettes.ts.
3. **Current rules only in CLAUDE.md:** none found.
4. **A short CLAUDE.md must say:** Nothing.

### 56. Style Bible 2: reverence rules (lines 1208 to 1214)

1. **Status:** CURRENT.
2. **Also written in:** STAKES_AND_REVERENCE.md, creative-visuals SKILL.md, lore 04 (top), LESSONS, METAPHOR_BANK. These state the rules themselves.
3. **Current rules only in CLAUDE.md:** none found.
4. **A short CLAUDE.md must say:** Join it with the reverence lines of section 1052.

### 57. Style Bible 3: characters and recurring figures (lines 1216 to 1246)

1. **Status:** MIXED. Superseded: 7 heads tall, "halo" as part of the design, folders, "add new characters here" (now loreCast and the design sheets). Two limits on the current part: a person is drawn at the age of the scene, not the icon of old age (Peter, Nicholas), and Basil and Chrysostom follow line 1057. Current: the look of each saint, one design in every video.
2. **Also written in:** Christ, His mother, Basil and Chrysostom: LESSONS and lore 01. The others: only colours and beards in src/characters/cast.tsx. Lore 01 line 274 says "see CLAUDE.md Church Fathers list".
3. **Current rules not written in full anywhere else:**
   - **[C]** line 1230: "St. Gregory the Theologian: older, balding, full white bushy beard." (cast.tsx only)
   - **[C]** line 1232: "St. Athanasius: older, white beard, bishop's vestments." (cast.tsx only)
   - **[C]** line 1233: "St. Nicholas: bald on top, short rounded white beard, kind face." (cast.tsx only; the Nicholas video shows him young on purpose)
   - **[C]** line 1237: "St. Gregory of Nyssa — grey beard, white phelonion, blue inner robe." (cast.tsx only)
   - **[C]** line 1238: "St. Cyril of Jerusalem — darker beard, white phelonion." (cast.tsx only)
   - **[C]** line 1244: "St. Anthony the Great (monk) — black habit and hood, long white beard, prayer rope." (cast.tsx only)
   - **[C]** line 1245: "St. Ephrem the Syrian (monk-deacon) — dark habit, thin grey beard, prayer rope." (cast.tsx only)
4. **A short CLAUDE.md must say:** One pointer to lore 01, AFTER the list of Fathers is copied there.

### 58. Style Bible 4: faces and expressions (lines 1248 to 1261)

1. **Status:** SUPERSEDED. By the timed face engine and face-acting. What stays true (no twin blinks, eyes lead, mouth only on own words) is written there.
2. **Also written in:** animation-physics 01 and 02, .claude/skills/apostolic-shorts/SKILL.md, face-acting.
3. **Current rules only in CLAUDE.md:** none found.
4. **A short CLAUDE.md must say:** Nothing.

### 59. Style Bible 5: gestures (lines 1263 to 1273)

1. **Status:** MIXED. Superseded: "hands together at the chest" for prayer as a named pose (hands rest on something, or come from the hand planner). Current: holy figures slow and dignified, right hand blesses.
2. **Also written in:** .claude/skills/apostolic-shorts/SKILL.md, LESSONS, OWNER_EYE_CHECKLIST.md, body-language.
3. **Current rules only in CLAUDE.md:** none found.
4. **A short CLAUDE.md must say:** Nothing.

### 60. Style Bible 6: backgrounds and settings (lines 1275 to 1285)

1. **Status:** MIXED. Superseded by hero sets and the landscape engine as the way to build. The list of things that must not appear is current.
2. **Also written in:** lore 02 and 03, scene-detail, living-world, prop cards (glass bottle traps).
3. **Current rules not written in full anywhere else:**
   - **[P]** line 1284: "No anachronisms: no glass bottles, modern lamps, clocks, paper sheets, eyeglasses, or printed books in early scenes." (each trap is on a prop card or in lore; the short list is only here)
4. **A short CLAUDE.md must say:** Nothing.

### 61. Style Bible 7: objects and props (lines 1287 to 1293)

1. **Status:** CURRENT. Done now through the prop kit cards.
2. **Also written in:** object-truth, src/props/kit cards, MOTION_PHYSICS line 134 (lamp fits a palm, codex like a hardcover).
3. **Current rules only in CLAUDE.md:** none found.
4. **A short CLAUDE.md must say:** Nothing: object-truth.

### 62. Style Bible 8: camera, scenes, timing (lines 1295 to 1301)

1. **Status:** SUPERSEDED. No fast moves, crossfades by default, 3 second holds: all lost (docs/RULES_CURRENT.md).
2. **Also written in:** docs/RULES_CURRENT.md, shot-design.
3. **Current rules only in CLAUDE.md:** none found.
4. **A short CLAUDE.md must say:** Nothing: it is superseded.

### 63. Style Bible 9: formats (lines 1303 to 1315)

1. **Status:** MIXED. Shorts lines are superseded by newer numbers (30 to 55 s, bottom 22 %, right 15 %). The long-form lines are a plan for later.
2. **Also written in:** docs/research/ULTRA_2026-12/35_CHANNEL_PLAN.md (road to 16:9).
3. **Current rules not written in full anywhere else:**
   - **[P]** line 1312: "Long-form (later — my own voice)" (the plan says 16:9 videos come later; the owner's own voice for them is only here)
4. **A short CLAUDE.md must say:** Nothing now.

### 64. Style Bible 10: text and captions (lines 1317 to 1322)

1. **Status:** SUPERSEDED. By the words kit and VerseCard.
2. **Also written in:** docs/RULES_CURRENT.md.
3. **Current rules only in CLAUDE.md:** none found.
4. **A short CLAUDE.md must say:** Nothing: it is superseded.

### 65. Style Bible 11: audio (lines 1324 to 1328)

1. **Status:** MIXED. The music style lost to the own-ensemble score. The rights line is current.
2. **Also written in:** LICENSES.md, docs/SFX_LIBRARY.md, YOUTUBE_RULES.md (licensed libraries only).
3. **Current rules not written in full anywhere else:**
   - **[P]** line 1328: "Use only music and sound effects I have rights to use (royalty-free or licensed). Ask me if you're unsure of the source." (the first half is in YOUTUBE_RULES; "ask me if unsure" is only here)
4. **A short CLAUDE.md must say:** One line: only sounds and music with clear rights.

### 66. Style Bible 12: how to work with me (lines 1330 to 1336)

1. **Status:** SUPERSEDED. Scene list and still for approval lost to the samples waiver of 2026-12-05. A LOOK change still needs a sample sheet and a yes (docs/RULES_CURRENT.md). Folder names lost to src/<video>/.
2. **Also written in:** docs/RULES_CURRENT.md, docs/PROMPT_LIBRARY.md section 11.
3. **Current rules only in CLAUDE.md:** none found.
4. **A short CLAUDE.md must say:** One line: samples waived for videos; a change to how characters look needs a sample sheet and his yes.

### 67. Toolkit that worked well (Jonah) (lines 1534 to 1546)

1. **Status:** SUPERSEDED. As "reuse in every new video": boats, animals, water and jars now come from the engines and the prop kit. Useful only if Jonah is redone.
2. **Also written in:** LESSONS "Toolkit that worked", .claude/skills/apostolic-shorts/SKILL.md toolkit list.
3. **Current rules not written in full anywhere else:**
   - **[P]** line 1542: "Hades/cave recipe (J4): far + near rock layers moving at different speeds, rim light on the edges facing the light" (LESSONS and the skill only name the recipe; the recipe itself is here and in src/jonah)
4. **A short CLAUDE.md must say:** Nothing.

### 68. Standard production format (lines 1548 to 1561)

1. **Status:** SUPERSEDED. Six paragraphs, one scene each, hand-lettered PhraseCaptions, Google Flow clips, finish_video.sh, 3 to 5 hashtags: all lost (beats.md, shot rhythm, words kit, qa_all.py --final, exactly 3 hashtags with #Shorts first).
2. **Also written in:** docs/BUILD_CHECKLIST.md, .claude/skills/apostolic-shorts/SKILL.md section 8, docs/RULES_CURRENT.md. .claude/skills/apostolic-shorts/SKILL.md line 116 still says "3 to 5 hashtags".
3. **Current rules not written in full anywhere else:**
   - **[C]** line 1560: "NEVER send a video until this prints "OK ... is complete"." (the check for a complete file is only in tools/finish_video.sh, which new videos do not use; qa_all.py reads the length but I found no rule that a cut-short file fails)
4. **A short CLAUDE.md must say:** Nothing, but keep the idea: check that the final file is whole.

### 69. Picture-quality rules (lines 1563 to 1569)

1. **Status:** MIXED. Superseded: "only a very light vignette" (now 3.5 % grain and 18 %), code-made ambient music, hand-lettered captions, "keep the cartoon animals" (now the animal engine). Current: no wobble, no paper overlay, no sepia.
2. **Also written in:** LESSONS line 75, docs/RULES_CURRENT.md "picture texture".
3. **Current rules not written in full anywhere else:**
   - **[C]** line 1566: "Frames render at JPEG quality 95 (`remotion.config.ts`); final encode at CRF 18." (remotion.config.ts and master_polish.sh set them; no guide says to keep them)
4. **A short CLAUDE.md must say:** Nothing: the settings are in the code.

### 70. Period accuracy notes (lines 1572 to 1591)

1. **Status:** MIXED. Superseded: the rig notes and limits (1584 to 1589). "Arms never behind the back" now has an approved exception (`armsBehind`, body-language). Current: the dress and beard notes, marked by the owner's own file as general overviews to verify.
2. **Also written in:** lore 01, 05 and 09, eraPresets.ts, LESSONS (BISHOP_HIST), object-truth.
3. **Current rules not written in full anywhere else:**
   - **[C]** lines 1574 to 1575: "I found NO reliable date for the polystavrion (crossed-pattern phelonion) — it is an icon convention, probably later." (only a word in eraPresets.ts)
   - **[N]** line 1580: "Apostolic Constitutions (late 4th c.) forbids shaving."
   - **[C]** lines 1580 to 1581: "Constantine is often said to be clean-shaven (popular sources, uncertain)." (the canon video code draws him so "as on his coins")
   - **[C]** line 1583: "**Desert Fathers (Egypt):** sleeveless/short linen tunic, sheepskin melote on one shoulder, hood, belt, staff." (eraPresets.ts has a shorter form)
4. **A short CLAUDE.md must say:** Nothing, after the four notes are moved to lore 01.

### 71. Signature look (lines 1594 to 1609)

1. **Status:** MIXED. Current: storybook faces, headScale 1.12, headStretch [0.9, 1.1], build per person. Superseded: the manuscript page opening (borders dropped 2026-11-30, hook rules) and Lamplit (light plan). UNCLEAR: the full-screen icon card for each saint. No later rule names it, but one label per person and "never labelled Orthodox" make it unlikely; I would treat it as retired.
2. **Also written in:** docs/RULES_CURRENT.md and many skills hold the numbers. Shadow play: lore 04 line 308 points back here. The hidden lamb: ENGAGEMENT_PLAYBOOK line 239 points back here.
3. **Current rules not written in full anywhere else:**
   - **[P]** line 1602: "**Shadow play (F):** for dramatic moments (the cross, judgment, martyrdom): dark silhouettes against a warm sky." (lore 04 repeats most of it for the cross only)
   - **[C]** lines 1605 to 1606: "Background pieces use thinner outlines (4) than characters (~8)." (src/props/Scenery.tsx only; painted-light says "ink thinning with distance" without numbers)
4. **A short CLAUDE.md must say:** One line with the storybook values, or the pointer to LampstandStyle, which sets them.

### 72. Image generation (Google Gemini) (lines 1612 to 1623)

1. **Status:** MACHINE / SETUP NOTE. Current decision: NOT used. Line 1622 to 1623 is an old plan that lost to it.
2. **Also written in:** docs/NEW_ACCOUNT_SETUP.md and setup-account.md hold the key and host only, as "optional".
3. **Current rules not written in full anywhere else:**
   - **[N]** line 1618: "NOT USING AI BACKGROUNDS FOR NOW." (nobody reading the skills would know the decision)
   - **[N]** lines 1618 to 1619: "Enabling Gemini billing needs a $30 non-refundable prepay (credits expire after 1 year)"
   - **[N]** line 1620: "Don't ask the owner to enable billing again unless they bring it up."
   - **[N]** line 1621: "If the owner later says "billing is on": pay only "Prepay – AI Studio", never the Cloud "Postpay" box."
   - **[N]** line 1616: "Image models available: gemini-3.1-flash-image, gemini-3-pro-image, gemini-2.5-flash-image." (with the address in line 1615; needed only if the decision changes)
4. **A short CLAUDE.md must say:** Two lines: AI backgrounds are not used (owner, 2026-12-05); do not ask him to turn on billing.

### 73. Blender rendering rules (lines 1626 to 1642)

1. **Status:** CURRENT. For Blender work only; most sets are Three.js now. One conflict: aperture f/1.8 to 4.0 here, f/2.8 to 8 in REALISM_STANDARD.md.
2. **Also written in:** MOTION_PHYSICS line 121 to 123 gives a one-line summary and sends the reader back here. REALISM_STANDARD.md has the renderer, colour setting and lens range. docs/VIDEO_PIPELINE.md line 37 names this section.
3. **Current rules not written in full anywhere else:**
   - **[P]** line 1630: "if no GPU exists — e.g. the cloud workspace — fall back to CPU and SAY SO" (written for the 3D channel only)
   - **[N]** line 1632: "Samples: 64 for previews/tests, 128–256 for finals." (MOTION_PHYSICS gives other numbers (16 for previews, 64 for finals on the cloud))
   - **[N]** line 1634: "`ShaderNodeBackground` (strength 0.8–1.5)" (with the whole sky-picture chain of lines 1633 to 1635)
   - **[P]** line 1636: "MODELS: never build complex real-world objects (furniture, buildings, props, people, vehicles) from basic primitives" (MOTION_PHYSICS 7.2 says real objects are imported scans, but lets architecture be modelled)
   - **[N]** line 1640: "`aperture_fstop` 1.8–4.0" (conflicts with REALISM_STANDARD.md)
   - **[N]** line 1641: "every keyframe interpolation `BEZIER` (never linear/constant)" (for Blender keys; the general "never linear" rule is everywhere)
   - **[P]** line 1642: "render `test_frame.png` (64 samples) to ./public/ before any animation render; check it at full size" (MOTION_PHYSICS says "test frame first" and points here)
4. **A short CLAUDE.md must say:** One pointer, after the block is moved whole into BLENDER_PRO_PIPELINE.md (both copies).

### 74. Stickman master animation specification (lines 1645 to 1696)

1. **Status:** OTHER CHANNEL. Stickman (paused). CLAUDE.md is the ONLY full copy. stickman-videos SKILL.md lines 16 and 81 and RIG_ENGINE_SPEC.md line 4 all say "at the end of CLAUDE.md". The proposal for a short CLAUDE.md says the skill already holds it: that is NOT true.
2. **Also written in:** stickman-videos has a one-line summary (no linear motion, contact shadows, rim light, 4 planes, idle life, 2.5 s reset, drift, PropPop). MOTION_PHYSICS adapts parts for the Christian channel.
3. **Current rules not written in full anywhere else:**
   - **[P]** line 1686: "**The 2.5-Second Visual Reset Rule:** Viewer retention drops if a frame remains static." (named in the skill, explained only here)
   - **[N]** line 1669: "Every character container must accept a `lightColor` and `lightAngle` prop"
   - **[N]** line 1683: "Natural eye/brow micro-blinks every 90–140 frames." (the number is in MOTION_PHYSICS for the Christian channel, not in the Stickman skill)
   - **[N]** line 1670: "Separate every scene into at least 4 distinct Z-planes" (the skill says "4 depth planes"; what each holds is only here)
4. **A short CLAUDE.md must say:** Nothing, after the block is moved word for word to stickman-videos/references/. Do not cut before that.

## Appendix: files that point back to CLAUDE.md

These lines name CLAUDE.md. When it is shortened, each group needs a new address. Numbers after a file are line numbers, as
they stood on 2026-12-24. General mentions are in the last group, and so are some dated references to the Corrections log
("owner, 2026-12-03").

- **Historical accuracy (1144)** (4 in 4 files): `src/lore/01_biblical_figures_and_attire.md` 62; `src/lore/05_old_testament_eras.md` 16; `src/lore/07_new_testament_world_and_acts.md` 136; `src/lore/eraPresets.ts` 539.
- **Church Fathers list (1236)** (1 in 1 file): `src/lore/01_biblical_figures_and_attire.md` 274.
- **Signature look, shadow play, hidden lamb (1594)** (2 in 2 files): `.claude/skills/apostolic-shorts/references/ENGAGEMENT_PLAYBOOK.md` 239; `src/lore/04_iconic_bible_scenes_staging.md` 308.
- **Stickman specification (1645)** (5 in 5 files): `.claude/hooks/skill_router.py` 136; `.claude/skills/apostolic-shorts/references/MOTION_PHYSICS_AND_REALISTIC_SETS.md` 5; `.claude/skills/stickman-videos/SKILL.md` 81; `.claude/skills/stickman-videos/references/RIG_ENGINE_SPEC.md` 4; `docs/VIDEO_PIPELINE.md` 38.
- **Blender rendering rules (1626)** (2 in 2 files): `.claude/skills/apostolic-shorts/references/MOTION_PHYSICS_AND_REALISTIC_SETS.md` 122; `docs/figtree_v2_pc_render.md` 12.
- **3D standard (925)** (3 in 3 files): `.claude/commands/setup-account.md` 16; `.claude/skills/apostolic-shorts/references/BLENDER_PRO_PIPELINE.md` 13; `BLENDER_PRO_PIPELINE.md` 13.
- **Voice (1106)** (1 in 1 file): `.claude/skills/scholar-script/references/SIGNATURE_VOICE.md` 40.
- **Corrections log** (7 in 7 files): `.claude/skills/apostolic-shorts/LESSONS.md` 10; `.claude/skills/apostolic-shorts/SKILL.md` 117; `.claude/skills/frame-critic/references/OWNER_EYE_CHECKLIST.md` 3; `.claude/skills/object-truth/references/OBJECT_CARDS.md` 184; `docs/VIDEO_PIPELINE.md` 27; `src/lore/01_biblical_figures_and_attire.md` 8; `src/lore/05_old_testament_eras.md` 315.
- **Section 11, Orthodox visual rules (1052)** (24 in 18 files): `.claude/skills/animation-physics/references/03_LOCOMOTION_FALLS_LIFTING.md` 159; `.claude/skills/apostolic-shorts/SKILL.md` 277; `.claude/skills/apostolic-shorts/references/BLENDER_PRO_PIPELINE.md` 420; `.claude/skills/apostolic-shorts/references/MOTION_PHYSICS_AND_REALISTIC_SETS.md` 11; `.claude/skills/object-truth/SKILL.md` 121; `.claude/skills/object-truth/references/ANIMAL_CARDS.md` 74; `.claude/skills/object-truth/references/BIBLE_SCENE_ACCURACY_CHECKLIST.md` 67; `.claude/skills/scholar-script/references/COMMON_TRAPS.md` 51; `.claude/skills/variation-engine/references/YOUTUBE_RULES.md` 51; `BLENDER_PRO_PIPELINE.md` 420; `docs/CHANNEL_DIRECTION.md` 69, 107, 115; `src/lore/01_biblical_figures_and_attire.md` 195; `src/lore/02_architecture_and_cities.md` 149, 202; `src/lore/04_iconic_bible_scenes_staging.md` 318, 330; `src/lore/05_old_testament_eras.md` 128, 417; `src/lore/07_new_testament_world_and_acts.md` 33; `src/lore/09_casting_appearance.md` 96, 140; `src/lore/eraPresets.ts` 72.
- **Section 7, light and skin hue (1032)** (8 in 7 files): `.claude/skills/apostolic-shorts/references/MOTION_PHYSICS_AND_REALISTIC_SETS.md` 44; `.claude/skills/painted-light/SKILL.md` 21, 279; `.claude/skills/pro-look/SKILL.md` 48; `.claude/skills/pro-vfx/references/RESEARCH.md` 61; `docs/FX_KIT.md` 131; `src/lore/historicalPalettes.ts` 6; `tools/qa_skin_grade.py` 7.
- **Section 8, colour (1038)** (4 in 4 files): `.claude/skills/apostolic-shorts/references/ENGAGEMENT_PLAYBOOK.md` 46; `.claude/skills/apostolic-shorts/references/ENGAGEMENT_TOOLBOX.md` 243; `.claude/skills/painted-light/SKILL.md` 132; `.claude/skills/pro-vfx/SKILL.md` 76.
- **Other numbered sections** (15 in 10 files): `.claude/skills/apostolic-shorts/references/BLENDER_PRO_PIPELINE.md` 332, 397; `.claude/skills/apostolic-shorts/references/MOTION_PHYSICS_AND_REALISTIC_SETS.md` 65, 112, 176; `.claude/skills/object-truth/references/OBJECT_CARDS.md` 8; `.claude/skills/pro-vfx/SKILL.md` 73; `.claude/skills/staging-logic/SKILL.md` 39; `.claude/skills/variation-engine/SKILL.md` 79; `BLENDER_PRO_PIPELINE.md` 332, 397; `docs/SFX_LIBRARY.md` 76, 79; `tools/qa_shots.py` 10; `tools/sfx_pro_test.py` 5.
- **Jobs commands and skills (routing, 670)** (16 in 16 files): `.claude/commands/brace-impact.md` 7; `.claude/commands/cam-dolly-tension.md` 7; `.claude/commands/cam-macro-hands.md` 7; `.claude/commands/cam-pov-hazard.md` 7; `.claude/commands/cam-whip-cut.md` 7; `.claude/commands/climb-ladder.md` 7; `.claude/commands/crawl-tight.md` 7; `.claude/commands/exhausted-slump.md` 7; `.claude/commands/flinch-hazard.md` 7; `.claude/commands/haul-load.md` 7; `.claude/commands/operate-lever-valve.md` 7; `.claude/commands/pour-molten-liquid.md` 7; `.claude/commands/precision-craft.md` 7; `.claude/commands/shift-progression.md` 7; `.claude/commands/swing-heavy-tool.md` 7; `.claude/commands/walk-heavy.md` 7.
- **Other mentions** (71 in 45 files): `.claude/commands/engage.md` 18; `.claude/commands/setup-account.md` 35; `.claude/hooks/skill_router.py` 96; `.claude/skills/animation-commands/SKILL.md` 72; `.claude/skills/apostolic-shorts/LESSONS.md` 4, 370, 508, 518, 566, 1593; `.claude/skills/apostolic-shorts/SKILL.md` 8, 9; `.claude/skills/apostolic-shorts/references/ACTING_AND_ENVIRONMENTS.md` 3; `.claude/skills/apostolic-shorts/references/BLENDER_PRO_PIPELINE.md` 3, 202; `.claude/skills/apostolic-shorts/references/ENGAGEMENT_PLAYBOOK.md` 13, 175, 191; `.claude/skills/apostolic-shorts/references/ENGAGEMENT_TOOLBOX.md` 11, 159, 264; `.claude/skills/apostolic-shorts/references/MOTION_PHYSICS_AND_REALISTIC_SETS.md` 140; `.claude/skills/apostolic-shorts/references/pack2/INTERIORS_AND_3D.md` 3, 103; `.claude/skills/creative-visuals/references/METAPHOR_BANK.md` 26; `.claude/skills/master-director/SKILL.md` 12; `.claude/skills/object-truth/SKILL.md` 72; `.claude/skills/object-truth/references/OBJECT_CARDS.md` 168, 178; `.claude/skills/owner-brief/SKILL.md` 29; `.claude/skills/painted-light/SKILL.md` 18; `.claude/skills/painted-light/references/SOURCES.md` 32; `.claude/skills/scholar-script/references/FACT_ILLUSTRATION.md` 42; `.claude/skills/shot-design/references/VISUAL_STORYTELLING.md` 39, 49; `.claude/skills/stickman-videos/LESSONS.md` 307; `.claude/skills/stickman-videos/SKILL.md` 16; `.claude/skills/swipe-stopper/references/OPENER_FAMILIES.md` 102; `.claude/skills/variation-engine/references/YOUTUBE_RULES.md` 61; `.claude/skills/wardrobe-and-environments/SKILL.md` 12; `BLENDER_PRO_PIPELINE.md` 3, 202; `docs/CHANNEL_DIRECTION.md` 5; `docs/CHANNEL_OVERVIEW.md` 40; `docs/NEW_ACCOUNT_SETUP.md` 62; `docs/RULES_CURRENT.md` 1, 3, 4, 7, 80; `docs/VIDEO_PIPELINE.md` 37; `src/lore/01_biblical_figures_and_attire.md` 158; `src/lore/02_architecture_and_cities.md` 114, 208; `src/lore/03_levantine_landscapes_and_flora.md` 8, 77; `src/lore/04_iconic_bible_scenes_staging.md` 11, 74, 329; `src/lore/05_old_testament_eras.md` 65; `src/lore/06_everyday_life_customs.md` 42, 49; `src/lore/07_new_testament_world_and_acts.md` 57, 113; `src/lore/09_casting_appearance.md` 27, 45; `src/lore/README.md` 23; `src/lore/eraPresets.ts` 69; `src/lore/eras/README.md` 19; `tools/make_srt.py` 12; `tools/qa_all.py` 3.

Total: 163 lines in 80 files (BLENDER_PRO_PIPELINE.md exists twice and is counted twice).
