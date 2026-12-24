# Coverage check, part A: `CLAUDE.md` lines 9 to 656

Made 2026-12-24. Question asked of every block: is what it says also written somewhere else, so that `CLAUDE.md` could become a short page of pointers? Nothing but this file was written.

## Summary

- **Blocks checked: 50** (19 main blocks, 31 sub-blocks under ONE SWITCH).
- **FULLY IN ITS HOME: 46.** In 14 of these, one or more rules sit in a neighbouring file, not in the one the block names; each is listed with its place.
- **Blocks with rules only in `CLAUDE.md`: 4, holding 6 rules.**
- **HOME MISSING: 0.** Every named home exists. One path is written too short (HANDS THAT HOLD).
- **The real risk is not lost text, it is text nobody is sent to.** 10 blocks have rules whose only full copy, outside `CLAUDE.md`, is a report under `docs/`, and no skill or command gives the path of that report (next table; checked by search, 0 hits for all ten). The router and `BUILD_CHECKLIST.md` name the code pieces (`heroSet`, `KitProp`, `LandscapeShot`, `planCrowd`), not the guides. Delete the blocks today and a chat would know the name of the kit and none of its rules.

### Before the long file is replaced: guides that need a pointer in a skill

| Guide | Put the pointer in |
|---|---|
| 18b_HERO_SETS_BUILD | scene-detail, staging-logic |
| 19b_PROPS_BUILD | object-truth, tool-handling |
| 20b_NATURE_BUILD | scene-detail, painted-light |
| 21b_LIGHT_COLOUR_BUILD | painted-light, pro-look |
| 22b_LIVING_WORLD_R2_BUILD | living-world |
| 23b_CAMERA_R2_BUILD | shot-design (it names `CameraStd.ts`, not the guide) |
| 24_ANIMATIC_BUILD | shot-design, `/engage` |
| 25_WORDS_BUILD | creative-visuals |
| 34_PROOF section 7 | shot-design |
| `docs/assessment/2026-12-16_PRO_CHANNEL_AUDIT.md` section 3 | apostolic-shorts (no skill names the audit or carries its 8 rules as one list) |

### Things that disagree (found on the way, not changed)

1. **Over-the-shoulder distance.** shot-design line 115 says the camera is "back 0.6–0.9 m"; the newer camera standard says 3 m back ("an over-the-shoulder camera stands 3 m back" (line 460 to 461)). The newer one is only in 23b and `CLAUDE.md`.
2. **Label size.** creative-visuals `CHECKLIST.md` line 24 and scholar-script `FACT_ILLUSTRATION.md` line 8 ask for 46 px capitals; the words standard allows labels at 30 px.
3. **Posting hour.** `docs/channel/UPLOAD_CHECKLIST.md` line 40 still says to schedule for "the hour your viewers are on"; block THE SIX PROOFS and channel-growth lines 68 to 72 say the hour is not a lever.
4. **Two upload lists.** `BUILD_CHECKLIST.md` F3 sends you to the list in variation-engine; `CLAUDE.md` sends you to `docs/channel/UPLOAD_CHECKLIST.md`.
5. **Step count.** `CLAUDE.md` says 40 steps, 33_SKILLS_RULES says 39, the checklist page now has 45.
6. **Skills lean on `CLAUDE.md` too.** A search found 114 mentions of it in skills, commands, hooks and rule pages (for example "CLAUDE.md §7" for skin colour, "§11" for Orthodox rules, "§8", "MASTER STICKMAN SPEC (CLAUDE.md end)"). Those sections are outside lines 9 to 656, but if they move, these pointers break.

How it was checked: each home was read, then each rule was searched for in the skills, commands and `docs/`. A script compared all 1,207 sentence pieces of these lines with the other files, and the weak matches were looked at by hand. Every quote below was matched to `CLAUDE.md` by script. Judging whether two differently worded sentences say the same thing was done by reading, so a small shade of meaning can still have been missed.

## The blocks

### 1. CONFLICTS RESOLVED

1. **Lines:** 9 to 10.
2. **Home:** `docs/RULES_CURRENT.md`. Exists.
3. **Rules only in `CLAUDE.md`:** none.
   In another file than the named home, or worth knowing where:
   - "Check it first." (line 10): `docs/VIDEO_PIPELINE.md` row C0.
4. **Verdict:** `FULLY IN ITS HOME` (with the neighbours above).
5. **A short `CLAUDE.md` must still say:** Before any video work read `docs/RULES_CURRENT.md`: it says which rule wins.

### 2. DIRECTOR'S EYE + OBJECT TRUTH

1. **Lines:** 11 to 20.
2. **Home:** skills `shot-design` and `object-truth`. Both exist.
3. **Rules only in `CLAUDE.md`:** none.
   In another file than the named home, or worth knowing where:
   - "reed pen not quill" (line 18 to 19): object-truth `references/OBJECT_CARDS.md` C1.
4. **Verdict:** `FULLY IN ITS HOME` (with the neighbours above).
5. **A short `CLAUDE.md` must still say:** Planning or building any shot, or any object on screen: load shot-design + object-truth; `qa_shots.py` on every draft.

### 3. RETENTION SCRIPT

1. **Lines:** 21 to 26.
2. **Home:** skill `retention-script`. Exists.
3. **Rules only in `CLAUDE.md`:** none.
4. **Verdict:** `FULLY IN ITS HOME`.
5. **A short `CLAUDE.md` must still say:** Every script, both channels.

### 4. THE STORY LAYER

1. **Lines:** 27 to 61.
2. **Home:** skill `christian-storytelling-master` (+ its three references). Exists.
3. **Rules only in `CLAUDE.md`:** none.
4. **Verdict:** `FULLY IN ITS HOME`.
5. **A short `CLAUDE.md` must still say:** Every Christian script, rewrite, re-cut or beat map: one beat sheet, `qa_story.py` 85 or more BEFORE voice and code. (The mandatory rule at the top of the file already says this.)

### 5. VARIATION ENGINE + YOUTUBE RULES

1. **Lines:** 62 to 71.
2. **Home:** skill `variation-engine`. Exists.
3. **Rules only in `CLAUDE.md`:** none.
4. **Verdict:** `FULLY IN ITS HOME`.
5. **A short `CLAUDE.md` must still say:** Planning every video, and before every upload.

### 6. SCHOLAR SCRIPT

1. **Lines:** 72 to 79.
2. **Home:** skill `scholar-script`. Exists.
3. **Rules only in `CLAUDE.md`:** none.
4. **Verdict:** `FULLY IN ITS HOME`.
5. **A short `CLAUDE.md` must still say:** Every script; claim ledger at 100 before recording.

### 7. VIDEO PIPELINE MAP + SKILL ROUTER

1. **Lines:** 80 to 84.
2. **Home:** `docs/VIDEO_PIPELINE.md` and the hook `.claude/hooks/skill_router.py`. Both exist.
3. **Rules only in `CLAUDE.md`:** none.
   In another file than the named home, or worth knowing where:
   - "load them and say which" (line 83): the hook prints it with every video message (its first line), not in the map itself.
   - "never skip a row that applies" (line 83): the hook prints it (its last line), not in the map itself.
4. **Verdict:** `FULLY IN ITS HOME` (with the neighbours above).
5. **A short `CLAUDE.md` must still say:** Every message about a video: load what the router names, say which, skip nothing that applies.

### 8. AUTO-QA

1. **Lines:** 85 to 95.
2. **Home:** no skill is named; it names the hooks and `tools/qa_all.py`. All exist.
3. **Rules only in `CLAUDE.md`:** none.
   In another file than the named home, or worth knowing where:
   - "Never ask the owner about a fix that follows an existing rule" (line 94 to 95): `docs/BUILD_CHECKLIST.md`, rule 2 under "Three rules for the whole list"; owner-brief section 7.
   - "background renders use `bash tools/render_qa.sh" (line 91): `docs/BUILD_CHECKLIST.md` E1; apostolic-shorts SKILL.md line 112.
   - "With every delivery give him a short "Caught and fixed" list" (line 95): apostolic-shorts SKILL.md line 113; BUILD_CHECKLIST F4.
4. **Verdict:** `FULLY IN ITS HOME` (with the neighbours above).
5. **A short `CLAUDE.md` must still say:** Every scene edit, render and delivery: check, fix and re-check without asking; hand over a "Caught and fixed" list.

### 9. MOTION LAB

1. **Lines:** 96 to 104.
2. **Home:** skill `motion-lab`. Exists.
3. **Rules only in `CLAUDE.md`:** none.
4. **Verdict:** `FULLY IN ITS HOME`.
5. **A short `CLAUDE.md` must still say:** Key body actions, anything that hangs or trails, fast moves; `qa_motion.py` on every draft.

### 10. SCENE DETAIL

1. **Lines:** 105 to 108.
2. **Home:** skill `scene-detail`. Exists.
3. **Rules only in `CLAUDE.md`:** none.
4. **Verdict:** `FULLY IN ITS HOME`.
5. **A short `CLAUDE.md` must still say:** Before building or fixing any set, sky, tree, tomb or city.

### 11. PRO CHANNEL UPGRADE

1. **Lines:** 109 to 119.
2. **Home:** `docs/assessment/2026-12-16_PRO_CHANNEL_AUDIT.md` section 3, and six skills (creative-visuals, pro-vfx, face-acting, animation-physics 08, pro-look, channel-growth). All exist.
3. **Rules only in `CLAUDE.md`:** none.
   Rules that no skill holds (examples; the full set is in the home above):
   - "no rows, every arm has a job, colour script per section, fill the bottom third" (line 111)
4. **Verdict:** `FULLY IN ITS HOME`.
5. **A short `CLAUDE.md` must still say:** Planning any new video: the 8 rules. No skill repeats the 8 as one list, so point at the audit or move the list into apostolic-shorts.

### 12. RETENTION MAX, THE 0 TO 7 s STANDARD

1. **Lines:** 120 to 130.
2. **Home:** skill `swipe-stopper` (PLAYBOOK_0_7S, SCORECARD, TESTING_PLAN). Exists.
3. **Rules only in `CLAUDE.md`:** none.
4. **Verdict:** `FULLY IN ITS HOME`.
5. **A short `CLAUDE.md` must still say:** Every opening: `hook_plan.json`, `hook_scorecard.py` 85 or more on the script and on every draft.

### 13. PRIORITY ONE: THE OPENING GATE

1. **Lines:** 131 to 149.
2. **Home:** swipe-stopper `references/OPENING_GATE.md`. Exists.
3. **Rules only in `CLAUDE.md`:** none.
4. **Verdict:** `FULLY IN ITS HOME`.
5. **A short `CLAUDE.md` must still say:** Every video: build seconds 0 to 2.5 first; never deliver without OPENING GATE: PASS.

### 14. THE SIX PROOFS

1. **Lines:** 150 to 174.
2. **Home:** apostolic-shorts `references/SIX_PROOFS.md`. Exists.
3. **Rules only in `CLAUDE.md`:** none.
   In another file than the named home, or worth knowing where:
   - "never hold a video back for an hour" (line 173 to 174): channel-growth SKILL.md lines 68 to 72.
   - "never quote "1 second" or "3 seconds" as a fact" (line 174): `docs/research/2026-12-21_GREAT_STORY_ANIMATION.md` line 40 ("we must stop quoting a number of seconds"); no skill says it.
   - "STOP polishing finished videos: one change per upload" (line 174): apostolic-shorts LESSONS.md line 1281.
4. **Verdict:** `FULLY IN ITS HOME` (with the neighbours above).
5. **A short `CLAUDE.md` must still say:** Every new video: plan the six at script time; paste the `qa_six.py` block in the delivery message.

### 15. REAL HANDS

1. **Lines:** 175 to 201.
2. **Home:** skill `real-hands`. Exists.
3. **Rules only in `CLAUDE.md`:** none.
4. **Verdict:** `FULLY IN ITS HOME`.
5. **A short `CLAUDE.md` must still say:** Any hand 40 px or bigger, any bare limb, any body in an unusual position.

### 16. THE FIRST 2 SECONDS: GAP + EVENT + DEVICE

1. **Lines:** 202 to 215.
2. **Home:** swipe-stopper `references/FIRST_2_DEVICES.md`. Exists.
3. **Rules only in `CLAUDE.md`:** none.
4. **Verdict:** `FULLY IN ITS HOME`.
5. **A short `CLAUDE.md` must still say:** Every opening.

### 17. PRO ANIMATION UPGRADE

1. **Lines:** 216 to 224.
2. **Home:** `/pro-animation` = `docs/research/2026-12-18_UPGRADE/MASTER_PROMPT.md`. Exists.
3. **Rules only in `CLAUDE.md`:** none.
4. **Verdict:** `FULLY IN ITS HOME`.
5. **A short `CLAUDE.md` must still say:** A new scene with people: era card first, then `/pro-animation`.

### 18. MASTERY UPGRADE, "STEP INTO THE VIDEO"

1. **Lines:** 225 to 237.
2. **Home:** skill `channel-vision`, plus animation-physics 09, body-language, face-acting, living-world, sound-design, shot-design. All exist.
3. **Rules only in `CLAUDE.md`:**
   - "raw files in C:\Users\user\SFX_Library, never in OneDrive/git" (line 233 to 234): sound-design `LIBRARY.md` says "outside the repo" and "git-ignored"; only the "never in OneDrive" half is missing.
4. **Verdict:** `1 RULE ONLY IN CLAUDE.md`.
5. **A short `CLAUDE.md` must still say:** FIRST skill for every Christian scene.

### 19. ONE SWITCH + OWNER'S EYE

1. **Lines:** 238 to 244.
2. **Home:** `src/engine/Lampstand.tsx`; written up in `docs/research/ULTRA_2026-12/04_ONE_SWITCH.md` and channel-vision section 3; `OWNER_EYE_CHECKLIST.md`. All exist.
3. **Rules only in `CLAUDE.md`:** none.
4. **Verdict:** `FULLY IN ITS HOME`.
5. **A short `CLAUDE.md` must still say:** Every new video draws its people through `LampstandStyle` + `LampRig`; owner's-eye checklist on every draft.

### 20. RIG AUDIT + GOLDEN FRAMES

1. **Lines:** 245 to 250.
2. **Home:** frame-critic `references/RIG_AUDIT.md`. Exists.
3. **Rules only in `CLAUDE.md`:** none.
4. **Verdict:** `FULLY IN ITS HOME`.
5. **A short `CLAUDE.md` must still say:** Every Christian draft; and `qa_golden.mjs` after ANY edit to a shared rig or engine file.

### 21. NATURAL ARMS

1. **Lines:** 251 to 253.
2. **Home:** `docs/research/ULTRA_2026-12/05_RIG_AUDIT.md` section 6. Exists. Also animation-physics 07.
3. **Rules only in `CLAUDE.md`:** none.
4. **Verdict:** `FULLY IN ITS HOME`.
5. **A short `CLAUDE.md` must still say:** None needed: it is on in the one switch.

### 22. BODIES THAT BEND

1. **Lines:** 254 to 256.
2. **Home:** `docs/research/ULTRA_2026-12/06b_BODY_BEND_BUILD.md`. Exists; body-language points to it.
3. **Rules only in `CLAUDE.md`:** none.
4. **Verdict:** `FULLY IN ITS HOME`.
5. **A short `CLAUDE.md` must still say:** OFF until the owner says yes (RULES_CURRENT keeps the OFF list).

### 23. TRUE TURNAROUND

1. **Lines:** 257 to 260.
2. **Home:** `docs/research/ULTRA_2026-12/07b_TURNAROUND_BUILD.md`. Exists; shot-design points to it.
3. **Rules only in `CLAUDE.md`:** none.
4. **Verdict:** `FULLY IN ITS HOME`.
5. **A short `CLAUDE.md` must still say:** OFF until the owner says yes.

### 24. FACES IN A CONVERSATION + STORY BEATS

1. **Lines:** 261 to 267.
2. **Home:** face-acting `references/STORY_BEATS_AND_CONVERSATION.md`. Exists.
3. **Rules only in `CLAUDE.md`:** none.
   In another file than the named home, or worth knowing where:
   - "`face.age` + `face.teeth` wait for the owner's yes" (line 266): `docs/RULES_CURRENT.md`, the OFF list.
4. **Verdict:** `FULLY IN ITS HOME` (with the neighbours above).
5. **A short `CLAUDE.md` must still say:** Two people talk, or one face carries a turning point.

### 25. A FULL CAST

1. **Lines:** 268 to 274.
2. **Home:** `docs/research/ULTRA_2026-12/12_FULL_CAST.md`. Exists; object-truth `CASTING_PROTOCOL.md` points to it.
3. **Rules only in `CLAUDE.md`:** none.
4. **Verdict:** `FULLY IN ITS HOME`.
5. **A short `CLAUDE.md` must still say:** Anyone on screen who is not a named figure.

### 26. PROPORTIONS + ADULT FACE

1. **Lines:** 275 to 278.
2. **Home:** `docs/research/ULTRA_2026-12/11_PROPORTIONS_ADULT_FACE.md`. Exists. No skill points to it.
3. **Rules only in `CLAUDE.md`:** none.
   In another file than the named home, or worth knowing where:
   - "Use NEITHER until the owner has picked" (line 278): also `docs/RULES_CURRENT.md`, the OFF list.
4. **Verdict:** `FULLY IN ITS HOME` (with the neighbours above).
5. **A short `CLAUDE.md` must still say:** OFF until the owner picks.

### 27. CLOTH THAT BEHAVES

1. **Lines:** 279 to 284.
2. **Home:** `docs/research/ULTRA_2026-12/10_CLOTH_HAIR.md`. Exists; motion-lab points to it.
3. **Rules only in `CLAUDE.md`:** none.
4. **Verdict:** `FULLY IN ITS HOME`.
5. **A short `CLAUDE.md` must still say:** OFF until the owner says yes.

### 28. HANDS THAT HOLD

1. **Lines:** 285 to 293.
2. **Home:** animation-physics `09_HANDS_MASTERY.md` section 7 and `docs/research/ULTRA_2026-12/09_HANDS_ROUND2.md`. Both exist. The block writes only "09_HANDS_ROUND2.md", which reads as if it sat beside the skill file; it does not.
3. **Rules only in `CLAUDE.md`:** none.
4. **Verdict:** `FULLY IN ITS HOME`.
5. **A short `CLAUDE.md` must still say:** Any hand that holds, touches or meets something: a plan from `TwoHands.ts`; `qa_fingers.mjs` on every draft.

### 29. WALKS THAT ARE PLANNED

1. **Lines:** 294 to 306.
2. **Home:** `docs/research/ULTRA_2026-12/13b_LOCOMOTION_BUILD.md`. Exists; animation-physics points to it.
3. **Rules only in `CLAUDE.md`:** none.
   In another file than the named home, or worth knowing where:
   - "anyone who walks more than two steps is given a JOURNEY, not a slide" (line 294 to 295): biomechanical-acting SKILL.md line 45 (13b does not give the "two steps" limit).
4. **Verdict:** `FULLY IN ITS HOME` (with the neighbours above).
5. **A short `CLAUDE.md` must still say:** Anyone walking more than two steps: `planRoute`; `qa_walk.ts` on every draft with a walker.

### 30. HANDS THAT STAY ON THINGS

1. **Lines:** 307 to 315.
2. **Home:** `docs/research/ULTRA_2026-12/15b_CONTACT_BUILD.md`. Exists; tool-handling carries the rules.
3. **Rules only in `CLAUDE.md`:** none.
4. **Verdict:** `FULLY IN ITS HOME`.
5. **A short `CLAUDE.md` must still say:** A person touches a person or works a thing.

### 31. STORY POSES + ONE HERO MOMENT

1. **Lines:** 316 to 326.
2. **Home:** `docs/research/ULTRA_2026-12/14b_ACTING_BUILD.md`. Exists; body-language carries the rules.
3. **Rules only in `CLAUDE.md`:** none.
   In another file than the named home, or worth knowing where:
   - "it needs 2.5-5 s" (line 321): retention-script SKILL.md line 111 (14b gives no such range).
4. **Verdict:** `FULLY IN ITS HOME` (with the neighbours above).
5. **A short `CLAUDE.md` must still say:** Every video picks one hero moment at script time; big story actions come from the shelf.

### 32. PHYSICS THAT OBEYS THE WORLD

1. **Lines:** 327 to 339.
2. **Home:** `docs/research/ULTRA_2026-12/16b_PHYSICS_BUILD.md`. Exists; motion-lab carries the rules.
3. **Rules only in `CLAUDE.md`:** none.
4. **Verdict:** `FULLY IN ITS HOME`.
5. **A short `CLAUDE.md` must still say:** Solid things that fall, tip, break or roll; pours; nets; boats.

### 33. ANIMALS THAT MOVE LIKE ANIMALS

1. **Lines:** 340 to 354.
2. **Home:** `docs/research/ULTRA_2026-12/17b_ANIMALS_BUILD.md`. Exists; object-truth `ANIMAL_CARDS.md` points to it.
3. **Rules only in `CLAUDE.md`:** none.
4. **Verdict:** `FULLY IN ITS HOME`.
5. **A short `CLAUDE.md` must still say:** Any animal in a new scene.

### 34. NINE PLACES READY TO FILM IN

1. **Lines:** 355 to 367.
2. **Home:** `docs/research/ULTRA_2026-12/18b_HERO_SETS_BUILD.md`. Exists. **No skill points to it.**
3. **Rules only in `CLAUDE.md`:**
   - "A new place is built from the shared kit" (line 362 to 363): 18b section 5 lists the kit but never says a new place must be built from it.
   - "registered in `src/engine/sets/index.ts`" (line 364): nothing says where a new place is registered.
   In another file than the named home, or worth knowing where:
   - "starts from its hero set, never from an empty file" (line 355 to 356): `docs/BUILD_CHECKLIST.md` D2 ("start from the shelf, never from an empty file"); the router.
   Rules that no skill holds (examples; the full set is in the home above):
   - "anything a person stands BEHIND goes in the set's `Front` piece" (line 360 to 361)
   - "keep the main person within about 14 degrees of the middle of the view" (line 361 to 362)
4. **Verdict:** `2 RULES ONLY IN CLAUDE.md`.
5. **A short `CLAUDE.md` must still say:** A scene in one of the nine places: start from `heroSet(...)` and read 18b.

### 35. A SHELF OF PERIOD OBJECTS

1. **Lines:** 368 to 384.
2. **Home:** `docs/research/ULTRA_2026-12/19b_PROPS_BUILD.md`. Exists. **No skill points to it** (object-truth and tool-handling do not name the kit).
3. **Rules only in `CLAUDE.md`:** none.
   In another file than the named home, or worth knowing where:
   - "comes from the prop kit, never drawn from nothing" (line 368 to 369): `docs/BUILD_CHECKLIST.md` D2; the router.
   Rules that no skill holds (examples; the full set is in the home above):
   - "card first, then draw" (line 380)
   - "a long thing held upright ends AT the ground" (line 381)
   - "keep the camera tilt under about 25 degrees" (line 383 to 384)
4. **Verdict:** `FULLY IN ITS HOME` (with the neighbours above).
5. **A short `CLAUDE.md` must still say:** An everyday first-century object: `KitProp` / `heldKit` / `propChar3`; read 19b.

### 36. LANDSCAPES FROM WHERE, WHEN AND WHICH WAY

1. **Lines:** 385 to 404.
2. **Home:** `docs/research/ULTRA_2026-12/20b_NATURE_BUILD.md`. Exists. **No skill points to it.**
3. **Rules only in `CLAUDE.md`:** none.
   Rules that no skill holds (examples; the full set is in the home above):
   - "change the hour or the heading, never the colours by eye" (line 400 to 401)
   - "a far village needs a long lens" (line 400)
   - "none in water or on the acting floor (`keep`)" (line 399 to 400)
4. **Verdict:** `FULLY IN ITS HOME`.
5. **A short `CLAUDE.md` must still say:** Any outdoor view in a new scene: `LandscapeShot`; read 20b.

### 37. ONE LIGHT + A COLOUR SCRIPT

1. **Lines:** 405 to 426.
2. **Home:** `docs/research/ULTRA_2026-12/21b_LIGHT_COLOUR_BUILD.md`. Exists. **No skill points to it**; the approval is in RULES_CURRENT and checklist D2L.
3. **Rules only in `CLAUDE.md`:** none.
   In another file than the named home, or worth knowing where:
   - "3-5 acts from `ACT_KITS`" (line 420): SIX_PROOFS section 4; BUILD_CHECKLIST B5.
   - "warm at most 75 %, one cool or neutral act" (line 421): `docs/research/ULTRA_2026-12/21_LIGHT_COLOUR_RESEARCH.md` line 596 and the checker itself; not in 21b or any skill.
   Rules that no skill holds (examples; the full set is in the home above):
   - "do NOT also pass `light` / `rim` / `formLight` by hand" (line 414)
   - "a rim only when the light is beside or behind the figure, never under overcast or dusk" (line 414 to 415)
   - "use `dim` 0.4-0.5 or far people look dirty, not dim" (line 419)
4. **Verdict:** `FULLY IN ITS HOME` (with the neighbours above).
5. **A short `CLAUDE.md` must still say:** Every new video: one light plan per shot, every figure inside `<Lit>`; a colour script before scene code.

### 38. CROWDS THAT ARE PEOPLE

1. **Lines:** 427 to 445.
2. **Home:** `docs/research/ULTRA_2026-12/22b_LIVING_WORLD_R2_BUILD.md`. Exists. **No skill points to it** (living-world does not name `planCrowd`).
3. **Rules only in `CLAUDE.md`:** none.
   Rules that no skill holds (examples; the full set is in the home above):
   - "film a crowd from ABOVE eye level (2.5 m or more)" (line 438)
   - "lay the floor out from the PICTURE" (line 439)
   - "Before any render: `checkCrowd(plan)` with no FAIL" (line 442)
4. **Verdict:** `FULLY IN ITS HOME`.
5. **A short `CLAUDE.md` must still say:** Background people in a 3D set: `planCrowd`, `checkCrowd` with no FAIL before any render.

### 39. ONE CAMERA STANDARD

1. **Lines:** 446 to 472.
2. **Home:** `docs/research/ULTRA_2026-12/23b_CAMERA_R2_BUILD.md`. Exists. shot-design names `CameraStd.ts` but not this guide.
3. **Rules only in `CLAUDE.md`:** none.
   Rules that no skill holds (examples; the full set is in the home above):
   - "an over-the-shoulder camera stands 3 m back" (line 460 to 461)
   - "a camera carried on foot travels at most 2.2 m/s, a crane 3.5, and a push on a holy figure 2.0" (line 461 to 462)
   - "never the same move twice in a row" (line 458)
   - "a person is revealed by the frame edge or by a flat layer" (line 463 to 464)
4. **Verdict:** `FULLY IN ITS HOME`.
5. **A short `CLAUDE.md` must still say:** Every new scene takes its camera numbers from `CameraStd.ts`; read 23b.

### 40. ANIMATIC FIRST, THEN BUILD

1. **Lines:** 473 to 498.
2. **Home:** `docs/research/ULTRA_2026-12/24_ANIMATIC_BUILD.md`. Exists. Skills say "animatic" but none points to the guide.
3. **Rules only in `CLAUDE.md`:** none.
   In another file than the named home, or worth knowing where:
   - "NO scene code for a new video until its ANIMATIC has been made" (line 473 to 474): `docs/BUILD_CHECKLIST.md`, rule 1 under "Three rules for the whole list"; the router.
   Rules that no skill holds (examples; the full set is in the home above):
   - "Type the script's shot table in exactly as written first" (line 488)
   - "raise `version` and keep the old file at every change" (line 489)
4. **Verdict:** `FULLY IN ITS HOME` (with the neighbours above).
5. **A short `CLAUDE.md` must still say:** NO scene code for a new video before its animatic is made, looked at, changed and written up.

### 41. WORDS ON SCREEN

1. **Lines:** 499 to 520.
2. **Home:** `docs/research/ULTRA_2026-12/25_WORDS_BUILD.md`. Exists. **No skill points to it.**
3. **Rules only in `CLAUDE.md`:** none.
   Rules that no skill holds (examples; the full set is in the home above):
   - "caption 60 px or more, headline 54, key word 60, verse text 34, label 30, reference 26, note 22" (line 501 to 502)
   - "it pops in over 6 frames and leaves on a cut, never a fade" (line 506)
   - "give `tl.at(phrase, after)` its `after`" (line 512)
4. **Verdict:** `FULLY IN ITS HOME`.
5. **A short `CLAUDE.md` must still say:** Every word drawn in the picture comes from `WordsKit.tsx`; `qa_text_size.py` on every draft.

### 42. THE ONE SPECTACLE BEAT

1. **Lines:** 521 to 540.
2. **Home:** `docs/research/ULTRA_2026-12/26_SPECTACLE_BUILD.md`. Exists; pro-vfx section 3b carries the rules.
3. **Rules only in `CLAUDE.md`:** none.
4. **Verdict:** `FULLY IN ITS HOME`.
5. **A short `CLAUDE.md` must still say:** One spectacle per video, planned at script time.

### 43. THE SCRIPT ENGINE, ROUND TWO

1. **Lines:** 541 to 558.
2. **Home:** `docs/research/ULTRA_2026-12/27_SCRIPT_ENGINE.md`. Exists; retention-script and `/engage` 5e carry the rules.
3. **Rules only in `CLAUDE.md`:** none.
   In another file than the named home, or worth knowing where:
   - "a new reader for every re-read" (line 546): `docs/BUILD_CHECKLIST.md`, the cold reader step.
4. **Verdict:** `FULLY IN ITS HOME` (with the neighbours above).
5. **A short `CLAUDE.md` must still say:** Before any recording: cold reader, picture board, script gate.

### 44. HOOK LAB

1. **Lines:** 559 to 574.
2. **Home:** `docs/research/ULTRA_2026-12/28_HOOK_LAB.md`. Exists; swipe-stopper points to it.
3. **Rules only in `CLAUDE.md`:** none.
4. **Verdict:** `FULLY IN ITS HOME`.
5. **A short `CLAUDE.md` must still say:** At script time: five first frames, three thumbnails, one logged prediction.

### 45. THE ANALYTICS LOOP

1. **Lines:** 575 to 589.
2. **Home:** `docs/research/ULTRA_2026-12/29_ANALYTICS_LOOP.md`. Exists; retention-script points to it.
3. **Rules only in `CLAUDE.md`:** none.
4. **Verdict:** `FULLY IN ITS HOME`.
5. **A short `CLAUDE.md` must still say:** When the owner sends a video's numbers.

### 46. SOUND FROM THE PICTURE'S OWN DATA

1. **Lines:** 590 to 606.
2. **Home:** `docs/research/ULTRA_2026-12/30_SOUND_R2.md`. Exists; sound-design carries the rules.
3. **Rules only in `CLAUDE.md`:** none.
4. **Verdict:** `FULLY IN ITS HOME`.
5. **A short `CLAUDE.md` must still say:** Action sounds in any new scene; phone mix row in the final gate.

### 47. HOW THE NARRATOR READS IT

1. **Lines:** 607 to 621.
2. **Home:** `docs/research/ULTRA_2026-12/31_NARRATOR.md`. Exists; viral-polish `VOICE_EDITING.md` carries the rules.
3. **Rules only in `CLAUDE.md`:** none.
   In another file than the named home, or worth knowing where:
   - "It fails when a line has no clean take: voice that line again" (line 617): `tools/take_picker.py` prints it; 31 says only that the verdict fails.
4. **Verdict:** `FULLY IN ITS HOME` (with the neighbours above).
5. **A short `CLAUDE.md` must still say:** Before a script goes to the voice, and when takes come back.

### 48. ONE CHECKLIST FROM IDEA TO UPLOAD

1. **Lines:** 622 to 633.
2. **Home:** `docs/BUILD_CHECKLIST.md`, written up in `docs/research/ULTRA_2026-12/33_SKILLS_RULES.md`. Both exist.
3. **Rules only in `CLAUDE.md`:**
   - "run it at the start of every working session on a video" (line 625 to 626): 33 and the checklist say how to run it, not that every session starts with it.
   In another file than the named home, or worth knowing where:
   - "`--upto plan --strict` before any scene code" (line 626): `docs/research/ULTRA_2026-12/33_SKILLS_RULES.md` line 10; no skill, checklist row or hook repeats the flag.
4. **Verdict:** `1 RULE ONLY IN CLAUDE.md`.
5. **A short `CLAUDE.md` must still say:** Every working session on a video starts with `python tools/checklist.py <video> --comp <Comp>`.

### 49. THE CHANNEL PLAN

1. **Lines:** 634 to 643.
2. **Home:** `docs/research/ULTRA_2026-12/35_CHANNEL_PLAN.md` and three files in `docs/channel/`. All exist; channel-growth points to the plan.
3. **Rules only in `CLAUDE.md`:**
   - "With every upload pack use `docs/channel/UPLOAD_CHECKLIST.md`" (line 639 to 640): 35 only lists the file; BUILD_CHECKLIST F3 sends you to a DIFFERENT list, the one in variation-engine.
   - "`docs/channel/SOURCE_SHEET_STANDARD.md` (the pinned comment" (line 641): 35 only lists the file; BUILD_CHECKLIST F2 and the packaging checklist do not name it.
4. **Verdict:** `2 RULES ONLY IN CLAUDE.md`.
5. **A short `CLAUDE.md` must still say:** Choosing what to make next, and every upload pack.

### 50. THE PROOF, PART 1

1. **Lines:** 644 to 656.
2. **Home:** `docs/research/ULTRA_2026-12/34_PROOF.md` section 7. Exists. **No skill points to it.**
3. **Rules only in `CLAUDE.md`:** none.
   Rules that no skill holds (examples; the full set is in the home above):
   - "something huge is filmed from LOW down" (line 649 to 650)
   - "a walk TOWARD the lens is framed from the knees up" (line 650)
   - "read the camera path the probe recorded" (line 654 to 655)
4. **Verdict:** `FULLY IN ITS HOME`.
5. **A short `CLAUDE.md` must still say:** None as a trigger; its five filming rules should move into shot-design.

