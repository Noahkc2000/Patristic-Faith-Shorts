# Gaps: what lived only in CLAUDE.md, and where it is now

Made 2026-12-24 from the three audits in `docs/research/TOPTIER_2026-12/coverage/`. Two parts: the rules (1), and the places
where two files disagree (2). Nothing is settled here. A person settles part 2.

## 1. Every rule the audits found only, or only partly, in CLAUDE.md

**85 rules:** 16 from `corrections.md`, 6 from `blocks_a.md`, 63 from `blocks_b.md` (59 + 4 examples from the Stickman
specification). A script found all 85 quotes, word for word, in the file named here. So no text is lost.

"Short file" says whether `CLAUDE.short.md` holds the rule too:
- **yes** (22): the short file says it.
- **pointer** (33): the short file does not say it, but its tables H or I send you to the right file for that job.
- **no** (30): it is only in the rules file. A chat meets it only by searching. The audits name the best skill for most of
  these; moving them there is the next job. Until then they are safe, but easy to miss.

"File" is in `rules/` now and in `docs/rules/` after the switch.

| # | Rule | File and line | Heading there | Short file |
|---|---|---|---|---|
| 1 | Staging: nobody walks through anyone, props large enough to read, no odd symbols | `CORRECTIONS_LOG.md` line 16 | 2026-11-30: Staging: characters never block the action | no |
| 2 | Icon cards: no red or black frame lines | `CORRECTIONS_LOG.md` line 18 | 2026-11-30: No borders: the manuscript-page frame at | no |
| 3 | Icon card saints: moderate adult smile, headScale 1.0, never kiddish | `CORRECTIONS_LOG.md` line 20 | 2026-11-30: Saints on icon cards: moderate, adult | no |
| 4 | Back views: mantle and headcloth as one piece of cloth; natural hairline | `CORRECTIONS_LOG.md` line 26 | 2026-12-01: Back views must be realistic: a | pointer |
| 5 | Front views of mantles and headcloths; two-turn cord | `CORRECTIONS_LOG.md` line 27 | 2026-12-01: Front views of mantles/headcloths match the | pointer |
| 6 | Jonah's ship parts; short hair above the ears; beards start on the cheeks | `CORRECTIONS_LOG.md` line 30 | 2026-12-01: Boats float IN the water: half | no |
| 7 | Icon scenes: smooth gold sky, soft rays, terraced mountains | `CORRECTIONS_LOG.md` line 33 | 2026-12-01: No checkered/mosaic pattern fills for large | no |
| 8 | Close-up hands: a third of a page width; the leaf swings over the spine | `CORRECTIONS_LOG.md` line 44 | 2026-12-02: HANDS IN CLOSE-UPS must belong to | no |
| 9 | A soft page-turn sound on each turn | `CORRECTIONS_LOG.md` line 46 | 2026-12-02: ARM LENGTH in close-ups (owner: the | no |
| 10 | Teaching diagrams: camera zoom 1.1 or less | `CORRECTIONS_LOG.md` line 54 | 2026-12-03: TEACHING DIAGRAMS MUST BE CLEAR AT | no |
| 11 | The signature look in one sentence; Blender is the workshop, not a shot renderer | `CORRECTIONS_LOG.md` line 122 | 2026-12-11: LOOK, TOOLS AND VOICE (research pass | no |
| 12 | Santa review: real town houses, boat parts, skull anatomy, a full throw, night-town glow | `CORRECTIONS_LOG.md` line 144 | 2026-12-17: SANTA v1 REVIEW (owner: harbour houses/water/boats, | no |
| 13 | Long pointed beards only on older men | `CORRECTIONS_LOG.md` line 153 | 2026-12-19: A FULL CAST (Ultra T08): extras | no |
| 14 | A heave is fastest as it leaves the hands | `CORRECTIONS_LOG.md` line 157 | 2026-12-19: PHYSICS THAT OBEYS THE WORLD (Ultra | no |
| 15 | Animals: rider anchors, short necks, oxen out of step, yoke and mane shapes | `CORRECTIONS_LOG.md` line 158 | 2026-12-19: ANIMALS THAT MOVE LIKE ANIMALS (Ultra | no |
| 16 | Trees, foam and water marks: what makes them read wrong | `CORRECTIONS_LOG.md` line 161 | 2026-12-19: LANDSCAPES FROM WHERE, WHEN AND WHICH | no |
| 17 | Raw sound files stay in SFX_Library, never in OneDrive or git | `UPGRADES_2026-12.md` line 228 | MASTERY UPGRADE | yes |
| 18 | A new place is built from the shared set kit | `UPGRADES_2026-12.md` line 357 | NINE PLACES READY TO FILM IN | yes |
| 19 | A new place is registered in sets/index.ts | `UPGRADES_2026-12.md` line 359 | NINE PLACES READY TO FILM IN | yes |
| 20 | Run the checklist at the start of every working session | `UPGRADES_2026-12.md` line 620 | ONE CHECKLIST FROM IDEA TO UPLOAD | yes |
| 21 | UPLOAD_CHECKLIST with every upload pack | `UPGRADES_2026-12.md` line 634 | THE CHANNEL PLAN | yes |
| 22 | SOURCE_SHEET_STANDARD for the pinned comment | `UPGRADES_2026-12.md` line 636 | THE CHANNEL PLAN | yes |
| 23 | Every session commits and pushes finished work to main | `CHANNELS_AND_STANDARDS.md` line 69 | NEW CLAUDE ACCOUNT / ENVIRONMENT | yes |
| 24 | Side branches are merged into main; no rules or code left on one | `CHANNELS_AND_STANDARDS.md` line 70 | NEW CLAUDE ACCOUNT / ENVIRONMENT | yes |
| 25 | Leave the owner's "Unverified" commits; never force-push for it | `CHANNELS_AND_STANDARDS.md` line 73 | NEW CLAUDE ACCOUNT / ENVIRONMENT | yes |
| 26 | Leave the PC render session's STATUS commits | `CHANNELS_AND_STANDARDS.md` line 74 | NEW CLAUDE ACCOUNT / ENVIRONMENT | yes |
| 27 | Ink edges: threshold 15, colour #181512, on every 3D piece | `CHANNELS_AND_STANDARDS.md` line 195 | STYLIZED TOON 3D ENVIRONMENTS, NO PHOTOREALISM | no |
| 28 | Matte material: roughness 0.85, metalness 0.05 | `CHANNELS_AND_STANDARDS.md` line 193 | STYLIZED TOON 3D ENVIRONMENTS, NO PHOTOREALISM | no |
| 29 | Distance fog numbers for interiors and night | `CHANNELS_AND_STANDARDS.md` line 200 | STYLIZED TOON 3D ENVIRONMENTS, NO PHOTOREALISM | no |
| 30 | People never stand inside a 3D object; check feet and drawing order | `CHANNELS_AND_STANDARDS.md` line 207 | STYLIZED TOON 3D ENVIRONMENTS, NO PHOTOREALISM | no |
| 31 | Where ideas 131 to 224 are | `CHANNELS_AND_STANDARDS.md` line 219 | HIGH-INTRIGUE IDEA STANDARDS | pointer |
| 32 | Next video from the working list, in order; change the data file, not the page | `CHANNELS_AND_STANDARDS.md` line 241 | THE WORKING LIST | yes |
| 33 | The owner gets online docs, not Word files | `CHANNELS_AND_STANDARDS.md` line 242 | THE WORKING LIST | yes |
| 34 | Blender link: `look` in viewport mode can come back blank | `CHANNELS_AND_STANDARDS.md` line 292 | 3D STANDARD | pointer |
| 35 | Shader cost switches | `CHANNELS_AND_STANDARDS.md` line 294 | 3D STANDARD | pointer |
| 36 | Update the NVIDIA driver before GPU renders | `CHANNELS_AND_STANDARDS.md` line 283 | 3D STANDARD | pointer |
| 37 | Blender 5.3.0 is installed, 5.2 LTS is the pinned one | `CHANNELS_AND_STANDARDS.md` line 293 | 3D STANDARD | pointer |
| 38 | Flat painted layers: 3 to 5, with parallax speeds | `ANIMATION_STANDARDS_V2.md` line 25 | 2. Camera | no |
| 39 | A speaker stays on screen while their words play; cut-aways 2 s | `ANIMATION_STANDARDS_V2.md` line 32 | 3. Shot grammar and pacing | yes |
| 40 | Never the generic `talking` mouth | `ANIMATION_STANDARDS_V2.md` line 62 | 5. Character rig and acting | no |
| 41 | A frozen mouth on a quoted speaker is a fault | `ANIMATION_STANDARDS_V2.md` line 59 | 5. Character rig and acting | yes |
| 42 | Radiant white and gold allowed at the Resurrection | `ANIMATION_STANDARDS_V2.md` line 97 | 11. Orthodox visual rules | yes |
| 43 | Sea creatures may be an awe-inspiring ketos | `ANIMATION_STANDARDS_V2.md` line 108 | 11. Orthodox visual rules | yes |
| 44 | How Pascha is shown | `ANIMATION_STANDARDS_V2.md` line 106 | 11. Orthodox visual rules | yes |
| 45 | Tool that gives frame numbers for phrases | `FORMAT_VOICE_STYLE.md` line 8 | Format | no |
| 46 | Retired voices and their ids | `FORMAT_VOICE_STYLE.md` line 11 | Voice | no |
| 47 | Tool that syncs a voiceover into the project | `FORMAT_VOICE_STYLE.md` line 21 | "Make the voiceover" | no |
| 48 | Scenes start from spoken phrases, never typed seconds | `FORMAT_VOICE_STYLE.md` line 24 | "Make the voiceover" | yes |
| 49 | Other channels' thumbnails: style only, never copy characters | `FORMAT_VOICE_STYLE.md` line 31 | Style rules | no |
| 50 | The flood stays behind the Israelites (the numbers) | `FORMAT_VOICE_STYLE.md` line 74 | Corrections so far | no |
| 51 | Look of St. Gregory the Theologian | `STYLE_BIBLE_OLD.md` line 54 | 3. Characters | pointer |
| 52 | Look of St. Athanasius | `STYLE_BIBLE_OLD.md` line 56 | 3. Characters | pointer |
| 53 | Look of St. Nicholas | `STYLE_BIBLE_OLD.md` line 57 | 3. Characters | pointer |
| 54 | Look of St. Gregory of Nyssa | `STYLE_BIBLE_OLD.md` line 61 | 3. Characters | pointer |
| 55 | Look of St. Cyril of Jerusalem | `STYLE_BIBLE_OLD.md` line 62 | 3. Characters | pointer |
| 56 | Look of St. Anthony the Great | `STYLE_BIBLE_OLD.md` line 68 | 3. Characters | pointer |
| 57 | Look of St. Ephrem the Syrian | `STYLE_BIBLE_OLD.md` line 69 | 3. Characters | pointer |
| 58 | Short list of things that must not appear in early scenes | `STYLE_BIBLE_OLD.md` line 108 | 6. Backgrounds and settings | no |
| 59 | Long videos later, in the owner's own voice | `STYLE_BIBLE_OLD.md` line 136 | 9. Formats | no |
| 60 | Only music and sounds with clear rights; ask if unsure | `STYLE_BIBLE_OLD.md` line 152 | 11. Audio | yes |
| 61 | Hades and cave picture recipe | `TOOLKIT_FORMAT_PERIOD_LOOK.md` line 12 | TOOLKIT THAT WORKED WELL | no |
| 62 | Never send a file that is not complete | `TOOLKIT_FORMAT_PERIOD_LOOK.md` line 30 | STANDARD PRODUCTION FORMAT | yes |
| 63 | JPEG quality 95, final encode CRF 18 | `TOOLKIT_FORMAT_PERIOD_LOOK.md` line 36 | Picture-quality rules | no |
| 64 | No reliable date for the crossed phelonion | `TOOLKIT_FORMAT_PERIOD_LOOK.md` line 44 | PERIOD ACCURACY NOTES | pointer |
| 65 | Apostolic Constitutions forbids shaving | `TOOLKIT_FORMAT_PERIOD_LOOK.md` line 50 | PERIOD ACCURACY NOTES | pointer |
| 66 | Constantine clean-shaven: often said, uncertain | `TOOLKIT_FORMAT_PERIOD_LOOK.md` line 50 | PERIOD ACCURACY NOTES | pointer |
| 67 | Dress of the Desert Fathers | `TOOLKIT_FORMAT_PERIOD_LOOK.md` line 53 | PERIOD ACCURACY NOTES | pointer |
| 68 | Shadow play for dramatic moments | `TOOLKIT_FORMAT_PERIOD_LOOK.md` line 72 | SIGNATURE LOOK | pointer |
| 69 | Outline widths: background 4, people about 8 | `TOOLKIT_FORMAT_PERIOD_LOOK.md` line 75 | SIGNATURE LOOK | no |
| 70 | AI backgrounds are not used | `TOOLKIT_FORMAT_PERIOD_LOOK.md` line 88 | IMAGE GENERATION | yes |
| 71 | What turning on Gemini billing costs | `TOOLKIT_FORMAT_PERIOD_LOOK.md` line 88 | IMAGE GENERATION | pointer |
| 72 | Do not ask the owner to turn on billing | `TOOLKIT_FORMAT_PERIOD_LOOK.md` line 90 | IMAGE GENERATION | yes |
| 73 | If billing is on: only "Prepay, AI Studio" | `TOOLKIT_FORMAT_PERIOD_LOOK.md` line 91 | IMAGE GENERATION | pointer |
| 74 | Image model names | `TOOLKIT_FORMAT_PERIOD_LOOK.md` line 86 | IMAGE GENERATION | pointer |
| 75 | Blender: fall back to CPU and say so | `TOOLKIT_FORMAT_PERIOD_LOOK.md` line 100 | BLENDER RENDERING RULES, MANDATORY | pointer |
| 76 | Blender samples: 64 for tests, 128 to 256 for finals | `TOOLKIT_FORMAT_PERIOD_LOOK.md` line 102 | BLENDER RENDERING RULES, MANDATORY | pointer |
| 77 | Blender sky picture strength 0.8 to 1.5 | `TOOLKIT_FORMAT_PERIOD_LOOK.md` line 104 | BLENDER RENDERING RULES, MANDATORY | pointer |
| 78 | Blender: real objects are imported, never built from basic shapes | `TOOLKIT_FORMAT_PERIOD_LOOK.md` line 106 | BLENDER RENDERING RULES, MANDATORY | pointer |
| 79 | Blender aperture 1.8 to 4.0 | `TOOLKIT_FORMAT_PERIOD_LOOK.md` line 110 | BLENDER RENDERING RULES, MANDATORY | pointer |
| 80 | Blender keys always BEZIER | `TOOLKIT_FORMAT_PERIOD_LOOK.md` line 111 | BLENDER RENDERING RULES, MANDATORY | pointer |
| 81 | Blender: one test frame before any animation | `TOOLKIT_FORMAT_PERIOD_LOOK.md` line 112 | BLENDER RENDERING RULES, MANDATORY | pointer |
| 82 | Stickman: the 2.5 second visual reset | `STICKMAN_MASTER_SPEC.md` line 45 | 4. HIGH-RETENTION PACING & CAMERA CHOREOGRAPHY | pointer |
| 83 | Stickman: light colour and angle on every figure | `STICKMAN_MASTER_SPEC.md` line 28 | 2. ENVIRONMENTAL INTEGRATION & LIGHTING | pointer |
| 84 | Stickman: small blinks every 90 to 140 frames | `STICKMAN_MASTER_SPEC.md` line 42 | 3. AUDIO-VISUAL SYNC & MICRO-ACTING | pointer |
| 85 | Stickman: at least 4 depth planes | `STICKMAN_MASTER_SPEC.md` line 29 | 2. ENVIRONMENTAL INTEGRATION & LIGHTING | pointer |

Not in this table: the rules whose only full copy is a build guide that no skill names. They were never only in CLAUDE.md. The
short file's table H has a row for each of those guides.

## 2. Where files disagree (for a person to settle)

"Wins" is what `docs/RULES_CURRENT.md` says, or, where it is silent, the newest dated rule. Line numbers are from 2026-12-24.
Other sessions are editing the skills, so look before changing a line. **The old lines below are still standing.**

### 2a. The winner is written down; the old line needs a fix

| Topic | Old line | Wins, and why |
|---|---|---|
| Over-the-shoulder distance | shot-design SKILL 115: camera 0.6 to 0.9 m back | 3 m or more back (camera standard, 23b, 2026-12-20). RULES_CURRENT names `CameraStd.ts` as the winner but not the distance |
| Label size | creative-visuals CHECKLIST 24 and scholar-script FACT_ILLUSTRATION 8: capitals of 46 px or more | Label 30 px or more, from `WordsStd.ts` (RULES_CURRENT, "Text sizes", 2026-12-20) |
| Posting hour | `docs/channel/UPLOAD_CHECKLIST.md` 40: schedule for "the hour your viewers are on" | The hour is not a lever (the six proofs, 2026-12-21; channel-growth SKILL 68 to 72). RULES_CURRENT is silent |
| Sub-bass hits and thuds | apostolic-shorts SKILL 378, 404, 415; `HOOK_MASTER_SKILL.md` 18 (this one is read before every video) | Never on the Christian channel (RULES_CURRENT, "Deep hits", 2026-12-12). SKILL 267 already says so |
| Two oxen under a yoke | object-truth ANIMAL_CARDS 53: "walks in step" | Out of step (animal kit, 17b, 2026-12-19). RULES_CURRENT is silent |
| Hashtags | apostolic-shorts SKILL 116: 3 to 5 | 3 (RULES_CURRENT, "Description", 2026-12-05). SKILL 285 already says 3 |
| Lighting people | painted-light SKILL 195, 209: `light`, `formLight` by hand | One light plan, `<Lit>` (RULES_CURRENT, the owner's yes, 2026-12-20) |
| Sets | REALISM_STANDARD 15: Blender plates by default | Stylized toon 3D (RULES_CURRENT, "Backgrounds: look", 2026-12-08) |
| Samples | apostolic-shorts LESSONS 7: show samples and wait | Waived for videos (RULES_CURRENT, 2026-12-05). A change of look still needs a sheet and a yes |
| Hand size | LESSONS 39: a third of the head width | Sized to the forearm (RULES_CURRENT, 2026-12-18) |
| Old Testament wording | LESSONS 56: follows the Septuagint | The narration uses the wording most viewers know; pictures follow the Septuagint (section 11; CHANNEL_DIRECTION section 3, 2026-12-05) |
| The ending | LESSONS 65, 83: a held image, a fade | Hidden ending, no hold, no fade (RULES_CURRENT) |
| Caption place | LESSONS 78, 177, 275: near y 430 | y 62 to 72 % (RULES_CURRENT, 2026-12-08) |
| Christ's eyes | LESSONS 117: `face.shine: 0.3` | The same eyes as everyone (Corrections log, 2026-12-03). RULES_CURRENT is silent |
| Praying hands | LESSONS 315: clasped under the chin | Hands rest on a surface (Corrections log, 2026-12-06; LESSONS 333) |
| Cross on thumbnails | LESSONS 251: small gold cross | No Orthodox cross (RULES_CURRENT, 2026-12-05) |
| Speed of a face change | apostolic-shorts SKILL 164: about 0.9 s | 3 to 18 frames (RULES_CURRENT, "Expression timing", 2026-12-09) |
| Named hand poses | apostolic-shorts SKILL 184, 195: `iconBlessing`, `staff`, `spear` | A plan from `TwoHands.ts` (RULES_CURRENT, 2026-12-20) |
| Line 1, pace, place of the answer | `docs/CHANNEL_DIRECTION.md` 131 (15 words), 142 (145 to 175 words a minute), 81 and 152 (answer at 60 to 75 %) | 8 words as the aim, 11 the limit; 150 to 165; the answer is the LAST line (RULES_CURRENT). That file also says "THIS FILE WINS" in its line 5 |
| "The other channel" | stickman-videos SKILL 15: it means Stickman | It means Jobs (Corrections log, 2026-12-13) |
| "At the end of CLAUDE.md" | stickman-videos SKILL 16, 81; RIG_ENGINE_SPEC 4; the router; VIDEO_PIPELINE 38 | After the switch: `docs/rules/STICKMAN_MASTER_SPEC.md` |
| New respellings | SIGNATURE_VOICE 40: add them to "CLAUDE.md Voice" | `voiceover/pronunciations.json` (narrator tools, 31, 2026-12-20) |
| Number of checklist steps | CLAUDE.md: 40; guide 33: 39; audit: 45 | The page itself: 47 today. Better to write no number |

### 2b. Not settled by any rule: a person must choose

| Topic | The two sides | What the rules say |
|---|---|---|
| Does a SCRIPT wait for the owner's yes? | `/engage` 104, the Top 50 page and the checklist (A8, rule 2) stop for it. "Samples waived" (2026-12-05) and owner-brief section 7 ("Decide, do not ask") pull the other way | RULES_CURRENT waives samples and is silent on scripts. The short file follows the checklist: he is asked for a yes to the script |
| Which idea list comes first | Checklist A1 and PROMPT_LIBRARY 18 name `VIDEO_IDEAS_GROWTH_2026-12.md` (2026-12-17) | RULES_CURRENT (2026-12-20): Top 50 for January to June 2027, Questions 50 for July to December. The short file follows RULES_CURRENT |
| Which upload checklist | Checklist F3 names the one in variation-engine | CLAUDE.md (2026-12-20) names `docs/channel/UPLOAD_CHECKLIST.md`. RULES_CURRENT is silent. The short file follows CLAUDE.md |
| Blender lens opening | Blender rules (2026-12-06): f/1.8 to 4.0. REALISM_STANDARD 67 (2026-12-07): f/2.8 to 8 | RULES_CURRENT is silent. The newest date is REALISM_STANDARD, but the Blender block calls itself mandatory for its workflow |
| Blender test samples | Blender rules: 64 for tests, 128 to 256 for finals. MOTION_PHYSICS 187: 16 for a preview, 64 for a final, in the cloud | RULES_CURRENT is silent |
| Cross on old church domes | Section 11: a three-bar cross. CHANNEL_DIRECTION 114 recommends a plain Greek cross | An open question for the owner (RULES_CURRENT, "Still open"). Section 11 is in the short file word for word, so it still says three-bar |
| The casting helper | `LAMPSTAND_PENDING` lists `castPerson` / `castCrowd` with the switches that wait for a yes | RULES_CURRENT says they win for extras, and keeps only children, women's long hair and lashes OFF. The short file follows RULES_CURRENT |
| The OFF list | `LAMPSTAND_PENDING` has four new switches (eyes, rest, shoe, limb; not committed yet on 2026-12-24) and not "bodies on twos" | RULES_CURRENT has "bodies on twos" and not the four. The short file names both |
| The full-screen icon card for each saint | The signature look (2026-11-30) asks for one | No later rule names it. The audit would treat it as retired |
| The Red Sea in sunshine | Corrections so far: a sunny afternoon, set by the owner for Episode 1 | `src/lore/04`: crossing by night, dawn after. The place-and-time rule (2026-12-20) says match the account. Only matters if that video is redone |

### 2c. Pointers to change after the switch

163 lines in 80 files say "see CLAUDE.md". The full list is the appendix of `blocks_b.md`. Table I of the short file maps the old
words to the new files, so nothing breaks on day one. Section 11 keeps its number in the short file, so "CLAUDE.md §11" still works.

## 3. After the gap fixes

Made 2026-12-24. The fixes are prepared in `gap_fixes/`, **not applied**. Until they are applied, a rule marked "tool" or "by
hand" lives only in the rules file named in part 1. Paths are from `.claude/skills/` unless they start with another folder.

- **short file**: `CLAUDE.short.md` says it. Nothing to do.
- **tool**: in `gap_fixes/A_rules.fix.txt`; the tool can put it in.
- **by hand**: in `gap_fixes/BY_HAND.txt`; the tool refuses that file.
- **already there**: the skill said it before this job.

| # | Rule | Where it lives | How |
|---|---|---|---|
| 1 | Staging: nobody walks through anyone, props large enough to read, no odd symbols | `staging-logic/SKILL.md` | by hand |
| 2 | Icon cards: no red or black frame lines | `apostolic-shorts/SKILL.md` | by hand |
| 3 | Icon card saints: moderate adult smile, headScale 1.0, never kiddish | `apostolic-shorts/SKILL.md` | by hand |
| 4 | Back views: mantle and headcloth as one piece of cloth; natural hairline | `object-truth/SKILL.md` | by hand |
| 5 | Front views of mantles and headcloths; two-turn cord | `object-truth/SKILL.md` | by hand |
| 6 | Jonah's ship parts; short hair above the ears; beards start on the cheeks | `object-truth/references/OBJECT_CARDS.md`, `animation-physics/references/07_RIG_ARMS_FACIAL_HAIR_EXPRESSIONS.md` | by hand |
| 7 | Icon scenes: smooth gold sky, soft rays, terraced mountains | `scene-detail/SKILL.md` | by hand |
| 8 | Close-up hands: a third of a page width; the leaf swings over the spine | `animation-physics/references/04_HOLDING_AND_CARRYING.md` | by hand |
| 9 | A soft page-turn sound on each turn | `sound-design/SKILL.md` | by hand |
| 10 | Teaching diagrams: camera zoom 1.1 or less | `apostolic-shorts/references/ENGAGEMENT_PLAYBOOK.md` | tool |
| 11 | The signature look in one sentence; Blender is the workshop, not a shot renderer | `painted-light/SKILL.md` | by hand |
| 12 | Santa review: real town houses, boat parts, skull anatomy, a full throw, night-town glow | `object-truth/references/OBJECT_CARDS.md`, `scene-detail/SKILL.md`, `animation-physics/references/04_HOLDING_AND_CARRYING.md` | by hand |
| 13 | Long pointed beards only on older men | `object-truth/references/CASTING_PROTOCOL.md` | by hand |
| 14 | A heave is fastest as it leaves the hands | `motion-lab/SKILL.md` | by hand |
| 15 | Animals: rider anchors, short necks, oxen out of step, yoke and mane shapes | `object-truth/references/ANIMAL_CARDS.md` | by hand |
| 16 | Trees, foam and water marks: what makes them read wrong | `scene-detail/SKILL.md` | by hand |
| 17 | Raw sound files stay in SFX_Library, never in OneDrive or git | `CLAUDE.short.md` | short file |
| 18 | A new place is built from the shared set kit | `CLAUDE.short.md` and `scene-detail/SKILL.md` | short file |
| 19 | A new place is registered in sets/index.ts | `CLAUDE.short.md` | short file |
| 20 | Run the checklist at the start of every working session | `CLAUDE.short.md` | short file |
| 21 | UPLOAD_CHECKLIST with every upload pack | `CLAUDE.short.md` | short file |
| 22 | SOURCE_SHEET_STANDARD for the pinned comment | `CLAUDE.short.md` | short file |
| 23 | Every session commits and pushes finished work to main | `CLAUDE.short.md` | short file |
| 24 | Side branches are merged into main; no rules or code left on one | `CLAUDE.short.md` | short file |
| 25 | Leave the owner's "Unverified" commits; never force-push for it | `CLAUDE.short.md` | short file |
| 26 | Leave the PC render session's STATUS commits | `CLAUDE.short.md` | short file |
| 27 | Ink edges: threshold 15, colour #181512, on every 3D piece | `scene-detail/SKILL.md` | by hand |
| 28 | Matte material: roughness 0.85, metalness 0.05 | `scene-detail/SKILL.md` | by hand |
| 29 | Distance fog numbers for interiors and night | `scene-detail/SKILL.md` | by hand |
| 30 | People never stand inside a 3D object; check feet and drawing order | `staging-logic/SKILL.md` | by hand |
| 31 | Where ideas 131 to 224 are | `apostolic-shorts/SKILL.md` | by hand |
| 32 | Next video from the working list, in order; change the data file, not the page | `CLAUDE.short.md` | short file |
| 33 | The owner gets online docs, not Word files | `CLAUDE.short.md` | short file |
| 34 | Blender link: `look` in viewport mode can come back blank | `BLENDER_PRO_PIPELINE.md`, `apostolic-shorts/references/BLENDER_PRO_PIPELINE.md` | by hand |
| 35 | Shader cost switches | `BLENDER_PRO_PIPELINE.md`, `apostolic-shorts/references/BLENDER_PRO_PIPELINE.md` | by hand |
| 36 | Update the NVIDIA driver before GPU renders | `BLENDER_PRO_PIPELINE.md`, `apostolic-shorts/references/BLENDER_PRO_PIPELINE.md` | by hand |
| 37 | Blender 5.3.0 is installed, 5.2 LTS is the pinned one | `BLENDER_PRO_PIPELINE.md`, `apostolic-shorts/references/BLENDER_PRO_PIPELINE.md` | by hand |
| 38 | Flat painted layers: 3 to 5, with parallax speeds | `shot-design/SKILL.md` | by hand |
| 39 | A speaker stays on screen while their words play; cut-aways 2 s | `CLAUDE.short.md` | short file |
| 40 | Never the generic `talking` mouth | `face-acting/references/EYES_AND_SPEECH.md` | by hand |
| 41 | A frozen mouth on a quoted speaker is a fault | `CLAUDE.short.md` and `face-acting/references/EYES_AND_SPEECH.md` | short file, by hand |
| 42 | Radiant white and gold allowed at the Resurrection | `CLAUDE.short.md` | short file |
| 43 | Sea creatures may be an awe-inspiring ketos | `CLAUDE.short.md` | short file |
| 44 | How Pascha is shown | `CLAUDE.short.md` | short file |
| 45 | Tool that gives frame numbers for phrases | `apostolic-shorts/SKILL.md` | by hand |
| 46 | Retired voices and their ids | `apostolic-shorts/SKILL.md` | by hand |
| 47 | Tool that syncs a voiceover into the project | `apostolic-shorts/SKILL.md` | by hand |
| 48 | Scenes start from spoken phrases, never typed seconds | `CLAUDE.short.md` | short file |
| 49 | Other channels' thumbnails: style only, never copy characters | `apostolic-shorts/references/THUMBNAILS.md` | by hand |
| 50 | The flood stays behind the Israelites (the numbers) | `apostolic-shorts/LESSONS.md` | by hand |
| 51 | Look of St. Gregory the Theologian | `src/lore/01_biblical_figures_and_attire.md` | by hand |
| 52 | Look of St. Athanasius | `src/lore/01_biblical_figures_and_attire.md` | by hand |
| 53 | Look of St. Nicholas | `src/lore/01_biblical_figures_and_attire.md` | by hand |
| 54 | Look of St. Gregory of Nyssa | `src/lore/01_biblical_figures_and_attire.md` | by hand |
| 55 | Look of St. Cyril of Jerusalem | `src/lore/01_biblical_figures_and_attire.md` | by hand |
| 56 | Look of St. Anthony the Great | `src/lore/01_biblical_figures_and_attire.md` | by hand |
| 57 | Look of St. Ephrem the Syrian | `src/lore/01_biblical_figures_and_attire.md` | by hand |
| 58 | Short list of things that must not appear in early scenes | `object-truth/SKILL.md` | by hand |
| 59 | Long videos later, in the owner's own voice | `channel-growth/SKILL.md` | tool |
| 60 | Only music and sounds with clear rights; ask if unsure | `CLAUDE.short.md` | short file |
| 61 | Hades and cave picture recipe | `scene-detail/SKILL.md` | by hand |
| 62 | Never send a file that is not complete | `CLAUDE.short.md` | short file |
| 63 | JPEG quality 95, final encode CRF 18 | `phone-screen/references/PIPELINE.md` | by hand |
| 64 | No reliable date for the crossed phelonion | `src/lore/01_biblical_figures_and_attire.md` | by hand |
| 65 | Apostolic Constitutions forbids shaving | `src/lore/01_biblical_figures_and_attire.md` | by hand |
| 66 | Constantine clean-shaven: often said, uncertain | `src/lore/01_biblical_figures_and_attire.md` | by hand |
| 67 | Dress of the Desert Fathers | `src/lore/01_biblical_figures_and_attire.md` | by hand |
| 68 | Shadow play for dramatic moments | `creative-visuals/references/TECHNIQUES.md` | by hand |
| 69 | Outline widths: background 4, people about 8 | `scene-detail/SKILL.md` section 1 | already there |
| 70 | AI backgrounds are not used | `CLAUDE.short.md` | short file |
| 71 | What turning on Gemini billing costs | `commands/setup-account.md` | by hand |
| 72 | Do not ask the owner to turn on billing | `CLAUDE.short.md` | short file |
| 73 | If billing is on: only "Prepay, AI Studio" | `commands/setup-account.md` | by hand |
| 74 | Image model names | `commands/setup-account.md` | by hand |
| 75 | Blender: fall back to CPU and say so | `BLENDER_PRO_PIPELINE.md`, `apostolic-shorts/references/BLENDER_PRO_PIPELINE.md` | by hand |
| 76 | Blender samples: 64 for tests, 128 to 256 for finals | `BLENDER_PRO_PIPELINE.md`, `apostolic-shorts/references/BLENDER_PRO_PIPELINE.md` | by hand |
| 77 | Blender sky picture strength 0.8 to 1.5 | `BLENDER_PRO_PIPELINE.md`, `apostolic-shorts/references/BLENDER_PRO_PIPELINE.md` | by hand |
| 78 | Blender: real objects are imported, never built from basic shapes | `BLENDER_PRO_PIPELINE.md`, `apostolic-shorts/references/BLENDER_PRO_PIPELINE.md` | by hand |
| 79 | Blender aperture 1.8 to 4.0 | `BLENDER_PRO_PIPELINE.md`, `apostolic-shorts/references/BLENDER_PRO_PIPELINE.md` | by hand |
| 80 | Blender keys always BEZIER | `BLENDER_PRO_PIPELINE.md`, `apostolic-shorts/references/BLENDER_PRO_PIPELINE.md` | by hand |
| 81 | Blender: one test frame before any animation | `BLENDER_PRO_PIPELINE.md`, `apostolic-shorts/references/BLENDER_PRO_PIPELINE.md` | by hand |
| 82 | Stickman: the 2.5 second visual reset | `stickman-videos/references/MASTER_SPEC.md` | by hand |
| 83 | Stickman: light colour and angle on every figure | `stickman-videos/references/MASTER_SPEC.md` | by hand |
| 84 | Stickman: small blinks every 90 to 140 frames | `stickman-videos/references/MASTER_SPEC.md` | by hand |
| 85 | Stickman: at least 4 depth planes | `stickman-videos/references/MASTER_SPEC.md` | by hand |

Part 2a after the fixes: rows 1 (over the shoulder) and 7 (lighting people) were already marked in the skills today. Row 23
(number of steps) needs nothing: the short file gives no number. The other 20 get a dated pointer in front of
the old line (`gap_fixes/README.md`). Part 2b is untouched: those ten are for the owner.
