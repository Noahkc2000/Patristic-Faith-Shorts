# Are the owner's corrections written outside CLAUDE.md?

Checked 2026-12-24. Read: CLAUDE.md lines 1081-1098 (Lessons learned), 1160-1178 (Corrections so far), 1338-1533 (Corrections log). Each entry was compared with the skills, their reference files, `docs/RULES_CURRENT.md`, `docs/BUILD_CHECKLIST.md`, `docs/CHANNEL_DIRECTION.md` and the Ultra guides in `docs/research/ULTRA_2026-12/`. Nothing else was changed.

## 1. Summary

| Verdict | Count |
|---|---|
| COVERED | 152 |
| PARTLY | 15 |
| NOT COVERED | 1 |
| SUPERSEDED | 15 |
| HISTORY ONLY | 1 |
| **Total** | **184** |

Total = 2 lists in section 13 + 13 bullets in "Corrections so far" + 169 entries in the log (the short proposal says "about 130"; the real count is 169). A log entry with several numbered parts counts once; the two section 13 lists were each judged as a whole.

**Two cautions about the COVERED count.** 9 of the 152 are written only in an Ultra guide that no skill or checklist names (section 6). Another 65 are written only in `apostolic-shorts/LESSONS.md`, a 216 KB file, so they are safe but easy to miss.

## 2. PARTLY and NOT COVERED: text to carry over

The missing text is quoted exactly from CLAUDE.md. Parts already written elsewhere are named in the last column.

| Date | First eight words | Verdict | Exact missing rule text | Best file to put it in | Note |
|---|---|---|---|---|---|
| 2026-11-30 (line 1350) | Staging: characters never block the action (e.g. Noah | PARTLY | "people never walk through each other; important animals/props are large enough to read; no symbolic action that looks odd (e.g. a spear stabbing an empty cross)." | `.claude/skills/staging-logic/SKILL.md` | Already written: "Nothing blocks the action" (scene-detail). |
| 2026-11-30 (line 1352) | No borders: the manuscript-page frame at the start/end | PARTLY | "Living Icon cards have no red/black frame lines (gold mosaic, green ground and red name only)." | `.claude/skills/apostolic-shorts/SKILL.md` | Already written: no page frame or borders (owner's-eye checklist). |
| 2026-11-30 (line 1354) | Saints on icon cards: moderate, adult smile (gentle | NOT COVERED | "Saints on icon cards: moderate, adult smile (`gentle` expression), adult head proportions (headScale 1.0), lighter cheek blush on bearded men — never "kiddish"." | `.claude/skills/apostolic-shorts/SKILL.md (beside the expression table)` | Only loose pieces exist (`gentle` is listed as the adult smile; blush 0.2 or less for adults). |
| 2026-12-01 (line 1360) | Back views must be realistic: a mantle/headcloth is | PARTLY | "a mantle/headcloth is ONE piece of cloth that sits on the crown, follows the round of the head, narrows onto the shoulders and falls straight down the back with soft folds (never a flat box flaring out around the head); it covers the shoulders and upper arms (drawn over the arms, hands show below); a headcloth shows its cord around the back of the head. Bare heads show ears and a natural hairline that tapers behind the ears and curves at the nape (never a bowl/helmet)." | `.claude/skills/object-truth/SKILL.md section 4` | object-truth SKILL.md line 72 only says "CLAUDE.md 2026-12-01 hood rules", so it will point at nothing. |
| 2026-12-01 (line 1361) | Front views of mantles/headcloths match the back views: | PARTLY | "the cloth sits on the crown, frames the face (forehead and cheeks, inner edge in shadow), falls down both sides of the head onto the shoulders (drawn over the upper arms), and behind the head follows the head/shoulder shape — never a flat panel flaring out. Mantle ends hang a little way down the chest; headcloths show a two-turn cord." | `.claude/skills/object-truth/SKILL.md section 4` | Same broken pointer as the row above. Sample sheet: `HoodSample`. |
| 2026-12-01 (line 1364) | Boats float IN the water: half or more | PARTLY | "for Jonah, a Phoenician round merchant ship (curved stern post with goose head, steering oar, wicker rail, square sail with brails, amphorae). Short hair must end above the ears with ears showing; beards start on the cheeks (no dark "boxes" down the sides of the face)." | `.claude/skills/object-truth/references/OBJECT_CARDS.md (ship); .claude/skills/animation-physics/references/07_RIG_ARMS_FACIAL_HAIR_EXPRESSIONS.md (hair)` | Already written: half the hull under water; the words "Phoenician round merchant ship" without the parts. `src/lore/05_old_testament_eras.md` line 315 points to CLAUDE.md for this ship. |
| 2026-12-01 (line 1367) | No checkered/mosaic pattern fills for large backgrounds (they | PARTLY | "Icon scenes use a smooth gold gradient sky, soft light rays, faint sparkles and terraced icon mountains on both sides." | `.claude/skills/scene-detail/SKILL.md` | Already written: no checkered fills. |
| 2026-12-02 (line 1378) | HANDS IN CLOSE-UPS must belong to someone: never | PARTLY | "Hand size about 1/3 of a page width." … "the left leaf swings over the spine (`OverheadCodex`)" | `.claude/skills/animation-physics/references/04_HOLDING_AND_CARRYING.md` | Already written: no floating fists, the reader leaning in. |
| 2026-12-02 (line 1380) | ARM LENGTH in close-ups (owner: the long arms | PARTLY | "A soft page-turn sound on each turn." | `.claude/skills/sound-design/SKILL.md` | Already written: reader's-view framing and the page turn. |
| 2026-12-03 (line 1388) | TEACHING DIAGRAMS MUST BE CLEAR AT PHONE SIZE | PARTLY | "Keep camera zoom ≤ 1.1 so edge labels are never cut." | `.claude/skills/creative-visuals/SKILL.md` | Already written: titles, big labels, own slot, verdict label. |
| 2026-12-11 (line 1456) | LOOK, TOOLS AND VOICE (research pass 5, owner | PARTLY | "the signature look = simple bevelled stone/arch/hill shapes + ONE warm low key with rim light + colour fog + big soft painted textures + a camera that trucks/dollies through real depth (one camera = true parallax); flat painted planes only for FAR layers (sky, ranges, skylines); Blender = the workshop for baked glTF props/pieces, not a shot renderer" | `.claude/skills/painted-light/SKILL.md` | No skill points to `docs/research/LOOK_TOOLS_VOICE_PLAN.md`. |
| 2026-12-17 (line 1478) | SANTA v1 REVIEW (owner: harbour houses/water/boats, skull shape, | PARTLY | "towns = real houses (front + sunlit side face, LOW-pitch tile roofs, shuttered windows, doors, balconies, stairs, terraces with retaining walls on a hillside — nothing floating)" … "boats = carvel hull, stem/stern posts, wale, eye, steering oar, furled sail, sitting IN the water" … "a skull is drawn from its real front-view anatomy (vault, temples over the cheek arches, squarish orbits, pear-shaped nasal opening, teeth on an arch, ramus + angle + chin)" … "the object leaving the hand on a true gravity arc and passing THROUGH the opening (clipped, shrinking into the room), then landing inside with a thud, a small hop, spill and dust; people nearby flinch slightly on the landing" … "night-town glow = lit panes + tight soft halos + light pooled on the ground, never big discs." | `.claude/skills/object-truth/references/OBJECT_CARDS.md (house, boat, skull); .claude/skills/scene-detail/SKILL.md (glow); animation-physics 04 (throw)` | LESSONS names the fixed components but not these rules. Already written: elbows, reindeer, harness, window at night. |
| 2026-12-19 (line 1487) | A FULL CAST (Ultra T08): extras were hand-made | PARTLY | "long pointed beards only on older men" | `.claude/skills/object-truth/references/CASTING_PROTOCOL.md` | The rest is in the full-cast guide. |
| 2026-12-19 (line 1491) | PHYSICS THAT OBEYS THE WORLD (Ultra T16, opt-in): | PARTLY | "a heave is fastest as it leaves the hands, so the body needs follow-through" | `.claude/skills/motion-lab/SKILL.md` | The rest is in the physics guide. |
| 2026-12-19 (line 1492) | ANIMALS THAT MOVE LIKE ANIMALS (Ultra T17, opt-in): | PARTLY | "an animal's back anchors must follow the real back or a rider floats when it kneels; a short neck cannot reach the ground unless it swings from low on the shoulder" … "two oxen in step look like one ox copied (start the second on the other hind foot) and must be turned a little toward the camera or one hides the other; a yoke bow on the shoulder reads as a horseshoe (pegs down the neck and a cord under the throat); a lion's mane is a ruff down the chest, not a sun round the face" | `.claude/skills/object-truth/references/ANIMAL_CARDS.md` | CONTRADICTION: ANIMAL_CARDS.md line 53 says "the yoked pair walks in step". |
| 2026-12-19 (line 1495) | LANDSCAPES FROM WHERE, WHEN AND WHICH WAY (Ultra | PARTLY | "trees need a leaf mass at every limb end or they read as umbrella skeletons; foam is a ragged band along a crest, never a white disc; marks on water that run away from the camera read as scratches" | `.claude/skills/scene-detail/SKILL.md` | The nature guide lists these only as faults it found, and no skill points to that guide. |

## 3. SUPERSEDED: do not carry forward

| Date | First eight words | Replaced by |
|---|---|---|
| So far 1 | Heads were too small → scaled 1.3×. "Serious" | Head scale is now 1.12 with stretch [0.9, 1.1]; words follow the text-size standard (WordsStd). Still true: two people side by side need different looks and spacing (rig audit and casting). |
| So far 2 | Expressions must change subtly and gradually, like a | Face timing in 3 to 18 frames (biomechanical-acting; RULES_CURRENT "Expression timing"). |
| So far 4 | Clouds lighter: soft dawn tones (Exodus 14: crossing | Light belongs to each scene (RULES_CURRENT). `src/lore/04` keeps dawn for the Exodus. |
| So far 9 | Daylight look: sunny afternoon (DAY_SKY, sun disc, white | Light belongs to each scene (RULES_CURRENT). |
| So far 11 | Voice changed by the owner to eVbXsk380msCd98VvvmQ (the | Marcus `C9fbwSpEaejywLWx722Z`, Eleven v4 (2026-12-05). |
| 2026-11-29 | Captions are hand-lettered phrases like the owner's reference | Bold white capitals, black outline, yellow spoken word (2026-12-01), now `LampCaptions`. |
| 2026-11-29 | Add the St. Gregory design (halo, vestments, fitting | No halos on anyone (2026-11-29); looks come from the design sheets and the lore cast. The beard and robe still suit each saint. |
| 2026-11-29 | Overall look moves toward the reference videos: warm | Crisp picture: no wobble, paper overlay or tint (2026-11-30; RULES_CURRENT). |
| 2026-12-01 | SAMPLES FIRST: before rendering any full video, send | Samples waived (2026-12-05; RULES_CURRENT). |
| 2026-12-01 | Owner asked for "the most popular caption style" | Captions at 62 to 72 % of the height, `LampCaptions` (RULES_CURRENT). |
| 2026-12-01 | Captions for code-drawn Shorts (owner: "do it how | Same as the row above; faces now stay above the caption band. |
| 2026-12-01 | (SUPERSEDED 2026-12-05 by the STORY SCORE rule below) | Every video gets its own score (2026-12-05 and 2026-12-11). |
| 2026-12-02 | CHRIST'S EYES must not sparkle (owner: "sometimes Christ's | Christ's eyes are the same as everyone's, no `shine` (2026-12-03). |
| 2026-12-05 | STORY SCORE — THE NEW STANDARD (owner 2026-12-05, | Its own small ensemble per video, never the stock piano and strings (2026-12-11, Forgive v5); unresolved ending. |
| 2026-12-06 | CHRIST'S HAIR v2 (owner: the back hair was | Even centre-parted hair, `hairVariant: 'even'` (2026-12-07, fig tree v2). Still true: hair close to the head and behind the jaw. |

## 4. HISTORY ONLY

- So far 7 | Still to do: match the monk to the | an old to-do (match the monk to the banner)

## 5. COVERED

Date | first six words | file. Skill paths are under `.claude/skills/`. **(no pointer)** = no skill or checklist leads to that file.

- Section 13, list 1 | Lessons learned (Jonah v5 review: Don't | apostolic-shorts/LESSONS.md + owner's-eye checklist
- Section 13, list 2 | From moral_argument v1_1 (owner's frame-by-frame review) | apostolic-shorts/LESSONS.md + owner's-eye checklist
- So far 3 | No tongues / open shouting mouths. | apostolic-shorts/LESSONS.md
- So far 5 | Show supporting elements (e.g. the army | apostolic-shorts/LESSONS.md
- So far 6 | Underwater: the part of a person | apostolic-shorts/LESSONS.md
- So far 8 | The flood only hits the Egyptian | apostolic-shorts/LESSONS.md
- So far 10 | Water recipe (researched): depth gradient (hazy | apostolic-shorts/LESSONS.md
- So far 12 | Gregory: no smiling on "they don't | frame-critic OWNER_EYE_CHECKLIST.md
- So far 13 | Smiles are slight (lower eyelids barely | apostolic-shorts/LESSONS.md (its closing fade is superseded: hidden ending)
- 2026-11-29 | Never draw halos on anyone's head | docs/RULES_CURRENT.md; apostolic-shorts/LESSONS.md
- 2026-11-30 | Facial expressions must match the moment | apostolic-shorts/SKILL.md section 2; apostolic-shorts/LESSONS.md
- 2026-11-30 | Eyes: the owner compared five eye | apostolic-shorts/LESSONS.md
- 2026-11-30 | "And the door is Christ": show | apostolic-shorts/LESSONS.md
- 2026-12-01 | People walking AWAY from the camera | apostolic-shorts/LESSONS.md; owner's-eye checklist
- 2026-12-01 | REAL-WORLD LOGIC CHECK before every render | apostolic-shorts/LESSONS.md
- 2026-12-01 | Action beats are shown in full, | apostolic-shorts/LESSONS.md
- 2026-12-01 | Water edges are ONE smooth solid | apostolic-shorts/LESSONS.md
- 2026-12-01 | Use camera moves to make videos | apostolic-shorts/LESSONS.md; shot-design
- 2026-12-01 | SIGNATURE THUMBNAIL FORMAT (owner wants one | apostolic-shorts THUMBNAILS.md (cross mark superseded)
- 2026-12-01 | Storybook faces add a slight built-in | apostolic-shorts/LESSONS.md
- 2026-12-01 | An "I don't know" SHRUG (owner's | apostolic-shorts/LESSONS.md
- 2026-12-01 | Held books never have a hand | apostolic-shorts/LESSONS.md
- 2026-12-01 | VOICE GLITCHES: check every sentence's speaking | apostolic-shorts/LESSONS.md
- 2026-12-01 | SHATTER transitions flow straight into the | apostolic-shorts/LESSONS.md
- 2026-12-01 | Backgrounds need PERSONALITY, not empty voids | apostolic-shorts/LESSONS.md
- 2026-12-02 | POINTING at a place: the pointing | apostolic-shorts/LESSONS.md
- 2026-12-02 | ABSTRACT IDEAS NEED A VISIBLE COMPARISON | apostolic-shorts/LESSONS.md
- 2026-12-02 | REACTIONS MATCH THE WEIGHT OF THE | apostolic-shorts/LESSONS.md
- 2026-12-02 | PERIOD DRESS: crowdLook() is MODERN clothing | apostolic-shorts/LESSONS.md
- 2026-12-03 | WATER AND BOATS ALWAYS REALISTIC (owner: | apostolic-shorts/LESSONS.md
- 2026-12-03 | NO BORDERS/BOXES (owner: "there's a border | apostolic-shorts/LESSONS.md
- 2026-12-03 | CHRIST'S ARMS AND FACE (owner): (1) | apostolic-shorts/LESSONS.md
- 2026-12-03 | LONG BEARDS FALL IN FRONT OF | apostolic-shorts/LESSONS.md
- 2026-12-03 | SACK1204 v3 REVIEW (owner) — apply | apostolic-shorts/LESSONS.md
- 2026-12-03 | HOOK FRAME 1 (owner approved the | apostolic-shorts/LESSONS.md
- undated | To save the owner's usage: for | apostolic-shorts/SKILL.md section 1
- 2026-12-04 | SOUND EFFECTS LIBRARY (owner: "use the | apostolic-shorts/LESSONS.md
- 2026-12-04 | ZOOM-THROUGH SHOTS (cave → Earth → | apostolic-shorts/LESSONS.md
- 2026-12-04 | MANGER v1 REVIEW (owner): (1) DISTANT | apostolic-shorts/LESSONS.md
- 2026-12-04 | REALISTIC HANDS IN CLOSE-UPS (owner: Mary's | apostolic-shorts/LESSONS.md
- 2026-12-04 | THUMBNAILS — THE STANDARD (owner: "an | apostolic-shorts THUMBNAILS.md
- 2026-12-04 | THUMBNAIL TEXT (owner: "do big channels | apostolic-shorts THUMBNAILS.md
- 2026-12-05 | THUMBNAIL v3/v4 (owner): (1) MAKE THE | apostolic-shorts THUMBNAILS.md; apostolic-shorts/LESSONS.md
- 2026-12-05 | NARRATOR VOICE = MARCUS FOR ALL | apostolic-shorts/LESSONS.md; docs/RULES_CURRENT.md
- 2026-12-05 | NEW DIRECTION "FOR EVERY CHRISTIAN" + | docs/CHANNEL_DIRECTION.md
- 2026-12-05 | RETENTION ENGINE (owner: "I'm really stressing | docs/CHANNEL_DIRECTION.md section 8
- 2026-12-05 | LENGTH PER IDEA (owner: "I want | docs/CHANNEL_DIRECTION.md section 9
- 2026-12-05 | SAMPLES WAIVED (owner, canon video: "i | docs/RULES_CURRENT.md
- 2026-12-05 | WRITING AT A DESK — ARMS | apostolic-shorts/LESSONS.md
- 2026-12-05 | ESTABLISHING SHOTS OF A PLACE NEED | apostolic-shorts/LESSONS.md
- 2026-12-05 | THUMBNAILS WITHOUT ORTHODOX CROSSES (owner: "i | apostolic-shorts/LESSONS.md
- 2026-12-05 | CROWDS, READERS AND EMPERORS (owner, canon | apostolic-shorts/LESSONS.md
- 2026-12-05 | SHORT DESCRIPTIONS (owner: "should it be | apostolic-shorts/LESSONS.md
- 2026-12-06 | THUMBNAIL REVIEW (owner: "make sure there | apostolic-shorts/LESSONS.md
- 2026-12-06 | BANNER REVIEW (owner asked for the | apostolic-shorts/LESSONS.md
- 2026-12-06 | LENGTH RANGE 30–55 s (owner: "all | docs/CHANNEL_DIRECTION.md section 9
- 2026-12-06 | PRAYER ARMS + CHRIST'S LOOK (owner, | apostolic-shorts/LESSONS.md; animation-physics 07
- 2026-12-07 | CHARACTER STYLE WRAPPER + 1st-CENTURY CAST | apostolic-shorts/LESSONS.md
- 2026-12-07 | FACIAL ACTING + PHYSICS ENGINE (owner): | apostolic-shorts/SKILL.md; apostolic-shorts/LESSONS.md
- 2026-12-07 | FIG TREE v2 REVIEW (owner: "always | apostolic-shorts REALISM_STANDARD.md
- 2026-12-08 | FIG TREE v2 BUILD LESSONS (details | apostolic-shorts/LESSONS.md
- 2026-12-08 | FIG TREE v3 (owner): leaves attached | apostolic-shorts/LESSONS.md
- 2026-12-08 | SAY THE WHY (owner, fig v3: | apostolic-shorts CLARITY_PASS.md; apostolic-shorts/LESSONS.md
- 2026-12-08 | THE FOUR AIMS (owner): every script/video | apostolic-shorts/SKILL.md (Four Aims)
- 2026-12-08 | WAR v2 (owner): staff gripped with | apostolic-shorts/LESSONS.md
- 2026-12-08 | STYLIZED TOON 3D (owner): environments are | apostolic-shorts/SKILL.md; apostolic-shorts/LESSONS.md
- 2026-12-08 | VIRAL POLISH (owner): every video on | viral-polish/SKILL.md (its deep thuds are superseded 2026-12-12)
- 2026-12-08 | CINEMATIC POLISH (owner): every new Christian-channel | apostolic-shorts/SKILL.md (Cinematic)
- 2026-12-08 | HOOK MASTER (owner, both channels): read | HOOK_MASTER_SKILL.md
- 2026-12-09 | TRINITY v3 REVIEW (owner: "render a | apostolic-shorts/LESSONS.md
- 2026-12-09 | MOMENT v1 REVIEW (owner: Paul's arms | apostolic-shorts/LESSONS.md
- 2026-12-09 | ASSESSMENT (owner asked for a hard, | frame-critic/SKILL.md; apostolic-shorts/LESSONS.md
- 2026-12-10 | MOMENT v3 REVIEW (owner: "make the | apostolic-shorts/LESSONS.md; scene-detail
- 2026-12-10 | MOMENT v3.1 ANALYSIS (owner: "analyze my | shot-design; object-truth
- 2026-12-10 | RIG + LIGHT UPGRADES from the | shot-design; object-truth; apostolic-shorts/LESSONS.md
- 2026-12-10 | MOTION LAB (owner: "what can you | motion-lab/SKILL.md
- 2026-12-10 | AUTO-QA (owner: "check and fix mistakes | apostolic-shorts/SKILL.md section 1
- 2026-12-10 | SKILLS USED EVERY TIME (owner: "make | docs/VIDEO_PIPELINE.md
- 2026-12-10 | RETENTION SCRIPT (owner: scripts that are | retention-script/SKILL.md
- 2026-12-10 | JOSEPH v2 REVIEW (owner: walking backwards | staging-logic; tool-handling; illustrated-maps
- 2026-12-10 | FIRST 2 SECONDS (owner: "stayed to | swipe-stopper FIRST_2_SECONDS.md
- 2026-12-11 | READ THE NUMBERS BEFORE FIXING (research | swipe-stopper TESTING_PLAN.md, AUDIENCE_FIT.md
- 2026-12-11 | SUSTAINABLE CHANNEL (research pass 4, owner: | channel-growth; variation-engine YOUTUBE_RULES.md
- 2026-12-11 | FORGIVE v1 REVIEW (owner: arms "bent | animation-physics 07
- 2026-12-11 | EYES ON HEAD TURNS (owner: "make | animation-physics 07 section 2b
- 2026-12-11 | FORGIVE v5 (owner: non-mainstream music, "make | apostolic-shorts/LESSONS.md; object-truth 4b, 4c
- 2026-12-12 | FORGIVE v6 — LOOK PAST THE | apostolic-shorts/LESSONS.md
- 2026-12-12 | FORGIVE v7 (owner: the 0:43 empty | apostolic-shorts/LESSONS.md
- 2026-12-12 | FORGIVE v8 (owner: v7 only 50 | apostolic-shorts/LESSONS.md
- 2026-12-12 | FORGIVE v9 (owner: "look it over | apostolic-shorts/LESSONS.md
- 2026-12-13 | STICKMAN PAUSED, JOBS = SECOND CHANNEL | jobs-channel; stickman-videos
- 2026-12-14 | UNFORGIVABLE v2 (owner: "named" barely audible, | apostolic-shorts/LESSONS.md
- 2026-12-14 | UNFORGIVABLE v3 (owner: "what were the | apostolic-shorts/LESSONS.md; animation-physics 07 section 1b
- 2026-12-14 | UNFORGIVABLE v4 — CLARITY (owner: "does | apostolic-shorts/LESSONS.md
- 2026-12-15 | CREATIVE PICTURES + CAST EVERY VAGUE | shot-design VISUAL_STORYTELLING.md; object-truth CASTING_PROTOCOL.md
- 2026-12-15 | HELL v2 (owner: show the Matthew | apostolic-shorts/LESSONS.md
- 2026-12-15 | HELL v3 — CLARITY + PACING | apostolic-shorts/LESSONS.md
- 2026-12-15 | HELL v3.2 — STRONG LAST SHOT | apostolic-shorts/LESSONS.md
- 2026-12-15 | HELL v3.4 (owner: Basil's church "has | apostolic-shorts/LESSONS.md
- 2026-12-16 | HEADWEAR AND ACCESSORIES AS IN REAL | object-truth/SKILL.md section 4
- 2026-12-16 | CHRISTMAS v3 (owner: "slight gaps and | viral-polish VOICE_EDITING.md; apostolic-shorts references/LESSONS.md
- 2026-12-16 | CHRISTMAS v4 — 10/10 CLARITY (owner: | apostolic-shorts references/LESSONS.md
- 2026-12-16 | RETENTION MAX (owner: "stayed to watch" | swipe-stopper PLAYBOOK_0_7S.md; apostolic-shorts/LESSONS.md
- 2026-12-17 | 3D CHANNEL RENAMED "HARD TO FATHOM" | zack-style-3d
- 2026-12-18 | PRO ANIMATION UPGRADE (owner: characters moving | apostolic-shorts/LESSONS.md; shot-design
- 2026-12-18 | GOLIATH v2 + PHYSICS AUDIT (owner: | apostolic-shorts/LESSONS.md
- 2026-12-18 | NO MITTEN HANDS (owner: "make sure | animation-physics 07 section 1c
- 2026-12-18 | MASTERY UPGRADE (owner: "step into the | channel-vision/SKILL.md
- 2026-12-18 | ONE SWITCH (Ultra T04): approved rig | docs/RULES_CURRENT.md; docs/research/ULTRA_2026-12/04*
- 2026-12-18 | RIG AUDIT (Ultra T09/T32): the old | frame-critic RIG_AUDIT.md; docs/BUILD_CHECKLIST.md
- 2026-12-19 | CLOTH THAT BEHAVES (Ultra T12, opt-in, | docs/research/ULTRA_2026-12/10_CLOTH_HAIR.md
- 2026-12-19 | HANDS THAT HOLD (Ultra T10): hand | animation-physics 09; docs/research/ULTRA_2026-12/09_HANDS_ROUND2.md
- 2026-12-19 | WALKS THAT ARE PLANNED (Ultra T13, | animation-physics 03; docs/research/ULTRA_2026-12/13b_LOCOMOTION_BUILD.md
- 2026-12-19 | HANDS THAT STAY ON THINGS (Ultra | docs/research/ULTRA_2026-12/15b_CONTACT_BUILD.md
- 2026-12-19 | STORY POSES + A HERO MOMENT | docs/research/ULTRA_2026-12/14b_ACTING_BUILD.md
- 2026-12-19 | NINE PLACES READY TO FILM IN | docs/research/ULTRA_2026-12/18b_HERO_SETS_BUILD.md **(no pointer)**
- 2026-12-19 | A SHELF OF PERIOD OBJECTS (Ultra | docs/research/ULTRA_2026-12/19b_PROPS_BUILD.md **(no pointer)**
- 2026-12-19 | ONE LIGHT + A COLOUR SCRIPT | docs/research/ULTRA_2026-12/21b_LIGHT_COLOUR_BUILD.md **(no pointer)**
- 2026-12-20 | CROWDS THAT ARE PEOPLE (Ultra T22, | docs/research/ULTRA_2026-12/22b_LIVING_WORLD_R2_BUILD.md **(no pointer)**
- 2026-12-20 | ONE CAMERA STANDARD (Ultra T23, opt-in): | docs/research/ULTRA_2026-12/23b_CAMERA_R2_BUILD.md **(no pointer)**
- 2026-12-20 | ANIMATIC FIRST (Ultra T24): shots were | docs/research/ULTRA_2026-12/24_ANIMATIC_BUILD.md **(no pointer)**
- 2026-12-20 | WORDS ON SCREEN (Ultra T25): every | docs/research/ULTRA_2026-12/25_WORDS_BUILD.md **(no pointer)**
- 2026-12-20 | THE ONE SPECTACLE BEAT (Ultra T26, | docs/research/ULTRA_2026-12/26_SPECTACLE_BUILD.md
- 2026-12-20 | THE SCRIPT ENGINE, ROUND TWO (Ultra | docs/research/ULTRA_2026-12/27_SCRIPT_ENGINE.md
- 2026-12-20 | HOOK LAB (Ultra T28): every video | docs/research/ULTRA_2026-12/28_HOOK_LAB.md
- 2026-12-20 | THE ANALYTICS LOOP (Ultra T29): a | docs/research/ULTRA_2026-12/29_ANALYTICS_LOOP.md
- 2026-12-20 | SOUND FROM THE PICTURE'S OWN DATA | docs/research/ULTRA_2026-12/30_SOUND_R2.md
- 2026-12-20 | HOW THE NARRATOR READS IT (Ultra | docs/research/ULTRA_2026-12/31_NARRATOR.md; viral-polish VOICE_EDITING.md
- 2026-12-20 | ONE CHECKLIST (Ultra T33): the newest | docs/research/ULTRA_2026-12/33_SKILLS_RULES.md **(no pointer)**
- 2026-12-20 | THE CHANNEL PLAN (Ultra T35): the | docs/research/ULTRA_2026-12/35_CHANNEL_PLAN.md
- 2026-12-20 | THE PROOF, PART 1 (Ultra T34): | docs/research/ULTRA_2026-12/34_PROOF.md **(no pointer)**
- 2026-12-20 | THE LIGHT PLAN IS ON (owner: | docs/RULES_CURRENT.md; docs/BUILD_CHECKLIST.md step D2L
- 2026-12-20 | THE INSTANT QUESTION (owner: a question | instant-question/SKILL.md
- 2026-12-20 | PLACE, TIME AND PEOPLE MATCH THE | docs/RULES_CURRENT.md
- 2026-12-20 | CANA v5: THE PHONE CHECK (owner: | apostolic-shorts/LESSONS.md
- 2026-12-21 | GOLIATH HOOK 2: A LABEL IS | swipe-stopper FIRST_2_DEVICES.md; apostolic-shorts/LESSONS.md
- 2026-12-21 | GOLIATH RE-CUT 2: PEOPLE ON TENTS, | staging-logic 4c; apostolic-shorts/LESSONS.md
- 2026-12-21 | COSTUME CONTINUITY + WHO IS WHO | staging-logic section 7
- 2026-12-21 | THE OPENING IS PRIORITY ONE (owner: | swipe-stopper OPENING_GATE.md
- 2026-12-21 | THE SIX PROOFS (owner: "what is | apostolic-shorts SIX_PROOFS.md
- 2026-12-21 | KIT FROM THE VERSES, AND NOTHING | apostolic-shorts/LESSONS.md
- 2026-12-21 | ONE LINE, ONE ACTION, AND CHANGE | apostolic-shorts/LESSONS.md
- 2026-12-21 | REAL HANDS, ARMS BEHIND WHAT THEY | real-hands/SKILL.md; apostolic-shorts/LESSONS.md
- 2026-12-21 | THE DOUBLE CHECK: A FAILING CHECK | apostolic-shorts/LESSONS.md
- 2026-12-21 | THE FURNACE DOUBLE CHECK: WHOSE HAIR, | apostolic-shorts/LESSONS.md
- 2026-12-22 | AN IDOL LOOKS LIKE AN IDOL, | apostolic-shorts/LESSONS.md
- 2026-12-22 | THE STORY LAYER (owner: a dedicated | christian-storytelling-master; apostolic-shorts/LESSONS.md
- 2026-12-22 | NICHOLAS BUILD ("Why Santa only comes | apostolic-shorts/LESSONS.md
- 2026-12-22 | NICHOLAS v2 (owner's frame notes: the | apostolic-shorts/LESSONS.md
- 2026-12-23 | NICHOLAS v3 (owner: "his thumb on | apostolic-shorts/LESSONS.md
- 2026-12-23 | NICHOLAS v4: A FLASHING FLOOR IS | apostolic-shorts/LESSONS.md
- 2026-12-23 | NICHOLAS v5: BEHIND THE SILL, AND | apostolic-shorts/LESSONS.md

## 6. Fix before CLAUDE.md is shortened

### 6a. Guides that nothing points to

No skill, `BUILD_CHECKLIST.md`, `RULES_CURRENT.md`, `VIDEO_PIPELINE.md` or `PROMPT_LIBRARY.md` names these files. Today only CLAUDE.md leads to them. The checklist names some of their code (heroSet, KitProp, lightPlan, planCrowd, CameraStd, WordsKit) but not the guide with the learned rules.

- `docs/research/ULTRA_2026-12/18b_HERO_SETS_BUILD.md`: add one line in scene-detail.
- `docs/research/ULTRA_2026-12/19b_PROPS_BUILD.md`: add one line in object-truth.
- `docs/research/ULTRA_2026-12/20b_NATURE_BUILD.md`: add one line in scene-detail.
- `docs/research/ULTRA_2026-12/21b_LIGHT_COLOUR_BUILD.md`: add one line in painted-light.
- `docs/research/ULTRA_2026-12/22b_LIVING_WORLD_R2_BUILD.md`: add one line in living-world.
- `docs/research/ULTRA_2026-12/23b_CAMERA_R2_BUILD.md`: add one line in shot-design.
- `docs/research/ULTRA_2026-12/24_ANIMATIC_BUILD.md`: add one line in shot-design.
- `docs/research/ULTRA_2026-12/25_WORDS_BUILD.md`: add one line in viral-polish.
- `docs/research/ULTRA_2026-12/33_SKILLS_RULES.md`: add one line in docs/VIDEO_PIPELINE.md.
- `docs/research/ULTRA_2026-12/34_PROOF.md`: add one line in shot-design.

The kit table in `docs/proposals/CLAUDE_SHORT_PROPOSAL.md` section 5 lists the guide numbers. Keep it in the new file.

### 6b. Files that send the reader INTO CLAUDE.md

These say "see CLAUDE.md" for a rule. After the swap the rule must exist where they point, or the pointer must change. Line numbers are from 2026-12-24.

- **Rules cited most:** section 11 (Orthodox visual rules), section 7 (skin colour protection), section 8 (colour script), sections 3 and 4 (pacing, transitions), the Church Fathers list, the Stickman specification at the end of the file, the voice and pronunciation block.
- object-truth: SKILL.md 72, 121; OBJECT_CARDS.md 8, 168, 178, 184; ANIMAL_CARDS.md 74; BIBLE_SCENE_ACCURACY_CHECKLIST.md 67
- apostolic-shorts: SKILL.md 8-9, 117, 277; LESSONS.md 4, 10, 370, 508, 518, 566, 1593; ACTING_AND_ENVIRONMENTS 3; ENGAGEMENT_PLAYBOOK 13, 46, 175, 191, 239; ENGAGEMENT_TOOLBOX 11, 159, 243, 264; MOTION_PHYSICS 5, 11, 44, 65, 112, 122, 140, 176; INTERIORS_AND_3D 3, 103
- BLENDER_PRO_PIPELINE.md 3, 13, 202, 332, 397, 420
- staging-logic 39; animation-physics 03 line 159; painted-light 18, 21, 132, 279; pro-look 48; pro-vfx 73, 76; variation-engine 79 and YOUTUBE_RULES 51, 61; swipe-stopper OPENER_FAMILIES 102; shot-design VISUAL_STORYTELLING 39, 49; scholar-script COMMON_TRAPS 51, FACT_ILLUSTRATION 42, SIGNATURE_VOICE 40; frame-critic OWNER_EYE_CHECKLIST 3
- stickman-videos SKILL 16, 81 and RIG_ENGINE_SPEC 4; animation-commands 72; master-director 12; every Jobs command in `.claude/commands/` (line 7)
- `.claude/commands/engage.md` 18; `setup-account.md` 16, 35; `.claude/hooks/skill_router.py` 96, 136
- docs: RULES_CURRENT 1-7, 80; CHANNEL_DIRECTION 5, 69, 107, 115; VIDEO_PIPELINE 38
- `src/lore/`: 01 lines 8, 62, 158, 195, 274 (the Church Fathers list exists only in CLAUDE.md); 02 lines 114, 149, 202, 208; 03 lines 8, 77; 04 lines 11, 74, 308; 05 line 315 (Jonah's ship)

### 6c. Old lines in skills that contradict the winning rule

With CLAUDE.md gone, these could be read as current.

| File | Old line | Rule that wins |
|---|---|---|
| apostolic-shorts/LESSONS.md 7 | show samples and WAIT for "looks good" | samples waived 2026-12-05 |
| apostolic-shorts/LESSONS.md 39 | hands about 1/3 of the head width | hands sized to the forearm (2026-12-18) |
| apostolic-shorts/LESSONS.md 56 | OT wording follows the Septuagint | narration uses the wording most viewers know (CHANNEL_DIRECTION section 3) |
| apostolic-shorts/LESSONS.md 65, 83 | end on a strong held image; fade before the last frame | hidden ending, no hold, no fade |
| apostolic-shorts/LESSONS.md 78, 177, 275 | captions near y 430 | 62 to 72 % of the height |
| apostolic-shorts/LESSONS.md 117 | Christ `face.shine: 0.3` | eyes the same as everyone's (2026-12-03) |
| apostolic-shorts/LESSONS.md 315 | clasped hands under the chin for prayer | hands rest on a surface (2026-12-06; also LESSONS 333) |
| apostolic-shorts/LESSONS.md 251 | gold three-bar cross on thumbnails | no cross (2026-12-05) |
| apostolic-shorts/SKILL.md 164 | expressions ease about 0.9 s | face timing in 3 to 18 frames |
| apostolic-shorts/SKILL.md 184, 195 | poses `iconBlessing`, `staff`, `spear` recommended | hands from a plan in TwoHands.ts (RULES_CURRENT) |
| apostolic-shorts/SKILL.md 378, 404, 415; HOOK_MASTER_SKILL.md 18 | sub-bass hits and thuds | none on the Christian channel (2026-12-12) |
| object-truth ANIMAL_CARDS.md 53 | the yoked pair walks in step | out of step (2026-12-19) |
| stickman-videos/SKILL.md 15 | "the other channel" turns it on | that phrase means Jobs (2026-12-13) |
| docs/CHANNEL_DIRECTION.md section 8 | line 1 up to 15 words; answer at 60 to 75 % | 8 words, 11 at most; the answer is the last line |

## 7. How sure this is

Entries were matched by reading and by keyword search, then a word-overlap pass was run over every sentence of the log to look for missed gaps. A rule was called covered when its substance, key numbers and names were found, not when the wording was the same. Small wording differences inside long entries could still have slipped through, so keep the full log as an archive file (`docs/CORRECTIONS_LOG.md` in the proposal).
