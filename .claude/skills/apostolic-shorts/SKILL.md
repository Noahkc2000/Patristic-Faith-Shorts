---
name: apostolic-shorts
description: Make, fix or post a YouTube Short for the owner's Christian channel (Apostolic / Patristic Faith Animated; for every Christian, Orthodox in substance) — code-drawn Remotion animation of Bible mysteries, church history, hard and controversial questions, moral issues, saints and arguments for God. Use for ANY new video, any change to an existing one (scenes, characters, faces, gestures, backgrounds, captions, audio, voice), thumbnails, and titles/descriptions. Holds the channel's acting, gesture, head-angle and background references plus every lesson learned so far.
---

# Apostolic Faith Animated — how to make a video

The owner is a beginner: explain in plain, simple sentences. CLAUDE.md (repo root) is the full rulebook; this skill is the
organised working method. If they conflict, the newest dated rule in CLAUDE.md wins. **One rule above all: every expression,
gesture, angle and background choice must be justified by the script at that moment.**

**★ THE MESSAGE MUST LAND (owner, 2026-12-08: "probably the most important because people need to get the message"):
every script passes the CLARITY PASS (`references/CLARITY_PASS.md`) before the owner records and again on the draft — the one
message said plainly, the WHY of every event, every parallel named, every name tagged, no skipped step in the chain. Clarity
ranks with honesty and reverence, and above engagement: a gripping video that confuses has failed.**

**★ THE FOUR AIMS (owner, 2026-12-08): the viewer (1) figures the question out for themselves — we lead with evidence and fair
questions, step by step, so the answer feels like their own discovery; (2) is honestly entertained; (3) is educated in a very
clear, precise and helpful way; (4) through the owner's perspective (Orthodox in substance, never labelled). With every script,
add a short "Four aims" line saying how it meets each.**

**NEW NORMAL (owner, 2026-12-05): read `docs/CHANNEL_DIRECTION.md` before any idea, script, title or thumbnail — the channel
is for ALL Christians and never presents itself as Orthodox (wording table), Scripture on screen in every video, controversial and
political questions answered from Scripture, and HIDDEN ENDINGS (payoff = last line, no wrap-up, no fade, unresolved score, loop).
Idea bank: `docs/VIDEO_IDEAS.md`.**

**Shared background tools (owner, 2026-12-07):** `src/fx/` is also used by the Stickman channel — add new options, never change
a tool's default look. Background rule changes apply only to the videos/channel the owner names.

Before any set/background/landscape work also load `.claude/skills/scene-detail/SKILL.md` (clean, accurate detail; owner 2026-12-10).
Before planning ANY shot load `../shot-design/` (coverage, staging in depth, angles/lenses, camera moves with reasons, composition
around the caption band; prompts P1–P10 in its references/PRO_PROMPTS.md), and before building ANY object `../object-truth/`
(the OBJECT CARD + card library). Run `python3 tools/qa_shots.py` on every draft (owner 2026-12-10, moment_v3_1 analysis).

Files in this skill (open them when the step needs them):
- **`../frame-critic/` — FULL-SIZE PICTURE REVIEW + PROPORTIONS (assessment 2026-12-09): the 12-point shot rubric, measured rig
  proportions (400 units = 1 m; size props to the HANDS, never the head), prop/architecture size table, `tools/qa_frames.py`.
  Run it on every draft before delivering.**
- **`src/engine/NatureKit.tsx` — NATURE KIT v2 (opt-in, 2026-12-09): `CanopyTree` (olive/fig/terebinth/cypress/almond with
  spherical normals — no more "broccoli"), `FlowerMeadow` (anemones, chamomile, poppies, cyclamen, mustard with real petals),
  `LimestoneCliff` (beds, ledges, joints, hewn facade + cut tomb door), `FarRange` (no pyramid mountains). QA comp `NatureKitTest`.**
- **`../animation-physics/` — THE ANIMATION PHYSICS MASTER CLASS (owner, 2026-12-08), shared with the Stickman channel:
  load it before animating any person, animal or held object. File `references/04_HOLDING_AND_CARRYING.md` every time a hand
  touches anything; `06_CHECKLIST.md` on full-size stills before every render. Reverence rules here still win on holy figures.**
- **`references/SIX_PROOFS.md` — THE SIX PROOFS, EVERY NEW VIDEO (owner, 2026-12-21: "add the prompt ... into my christian
  channel skills and don't make it for a specific video"):** six things a draft shows with a number or a picture before it
  is delivered: the opening is an event · hands have a job · not a school photo · the colour changes · few words at once ·
  the people belong in the place. Plan them at script time (a "hands" and a "face" column, the colour script, a want and a
  stake); print them with `python tools/qa_six.py <mp4> --name <video> --comp <Comp>`; say which were not met and why.
  Evidence and what is NOT proven: `docs/research/2026-12-21_GREAT_STORY_ANIMATION.md`.
- **`references/REALISM_STANDARD.md` — READ FOR EVERY VIDEO (owner, 2026-12-07): real detailed places (Blender plates), characters
  on measured ground, depth-slice parallax for camera moves, planted walking, rigid-body physics for anything that falls/tips,
  holy anger that reads, Christ's even hair, textures + colour grade, varied trees, research first.**
- **`src/lore/` (repo) — the VISUAL & HISTORICAL KNOWLEDGE BASE (owner, 2026-12-07): period dress, architecture, landscapes and
  plants, 25 scene staging blueprints, historical palettes, and the lighting/shadow engine (`src/components/environment/
  AtmosphericLighting.tsx`). Read the matching file before designing any biblical or early-Church scene.**
- **`references/MOTION_PHYSICS_AND_REALISTIC_SETS.md` — MOVEMENT, PHYSICS, FACE+BODY EXPRESSIONS and REALISTIC BLENDER SETS
  (owner, 2026-12-07; taken from the Stickman skill and adapted to the Person rig + reverence rules; character LOOKS unchanged):
  no linear motion, anticipation/follow-through/arcs, contact shadows + rim light, 4 depth planes, walk/run/sit/stand/jump/
  fall/push cycles for robed figures, emotion presets with posture (who may use each), one-shot reactions (nod, point, flinch),
  CameraRig drift, PropPop, and realistic period sets (reference photos, measured CC0 scans, textures, 15–25 details, light =
  mood, 3D plate + `_fg` + anchors). Read it before planning any character action or building any set.**
- **`references/HOOKS.md` — the HOOK WORKSHOP (2026-12-06): hook-stack timing (0.0 s / 0.3 s / 1.0 s / 1.5 s / 4 s), word
  rules, banned openers, 5 hook tests, templates per hook type, frame-1 recipes R-A…R-F, worked hooks for the next ideas.
  Evidence: `docs/research/RETENTION_RESEARCH.md`. Measure with `tools/qa_retention.py` (score ≥ 85, no FAIL).**
- **`references/ENGAGEMENT_TOOLBOX.md` — the MENU of engagement/retention methods (12 hooks, 12 structures, endings, script
  devices, ~60 visual devices with evidence level, when to use / avoid). Choose per script; vary between videos
  (`docs/engagement_log.md`). Command: `/engage <idea>`.**
- **`references/ENGAGEMENT_PLAYBOOK.md` — READ FIRST for every NEW video (owner, 2026-12-03) (2026-12-24: read `docs/ideas/SCRIPT_AND_HOOK_CARD.md` FIRST; where the playbook differs from that card, the card wins): turns the owner's idea into an
  engaging brief + script (surprise core, 3 hooks, open loops, scorecard ≥16/20) and plans visual retention (change every
  1.5–3 s, say-it-see-it, pacing curve, speed ramps, shot-by-meaning, reaction cuts, loop ending, retention audit).**
- `references/ACTING_AND_ENVIRONMENTS.md` — the owner's full acting + environment guide (mood tables, FACS-style expression
  table, gesture meanings, camera↔emotion, background recipes, palettes, background QA). Read it before planning a new video.
- `references/01_expressions.png`, `02_gestures.png`, `03_head_angles.png`, `04_backgrounds.png`, `bg_1…bg_6.png` — the owner's
  own reference sheets = the STYLE TARGET. Look at the relevant one before building a character beat or a background.
- `references/rig_expressions.png`, `rig_gestures.png` — what our rig actually draws for every reference name (re-render with
  `npx remotion still ExpressionSheet …` / `GestureSheet …` after changing the rig).
- `references/REFERENCE_LIBRARY.md` — free CC0 sources (Kenney, Poly Haven, OpenGameArt, CMU mocap). Study structure only;
  only CC0 material may enter the project, recorded in a LICENSES.md.
- `references/pack2/INTERIORS_AND_3D.md` + `references/pack2/NATURE_MOTION.md` — READ IN FULL before any interior, building,
  solid object, water or wind scene. Style targets: `pack2/assets/reference/05_interiors_3d.png`, `interior_church_onepoint.png`,
  `interior_cell_twopoint.png`, and the clips + source in `pack2/assets/reference/motion/`. Tools built from them:
  `blender/` (Path A: headless sets, toon + outlines, layered renders, camera JSON), `engine/camera.py` (Path B), `engine/water.py`,
  `engine/wind.py` — see `engine/README.md`.
- `LESSONS.md` — everything learned from every video so far (Exodus, Jonah, Can God Die, Who Decides What's Evil). Skim it
  before every new video and before every render.

**DIFFERENT EVERY TIME (2026-12-11, YouTube "inauthentic / mass-produced content" policy):** at script stage check
`docs/research/SUSTAINABLE_CHANNEL_PLAN.md` §4 — a distinct question (not the same topic family as the last video), a new
opener family, structure and ending device, a new place/palette, one detail only research could find, the owner's own
conviction said plainly, sources shown. Reused rig/style/intro is fine; the bulk must be new. Upload: tick YouTube Studio
"AI use / altered or synthetic" when the ElevenLabs story score is used (AI music is on YouTube's disclose list).

## 1. Workflow (in order)
**Stage map (2026-12-10): `docs/VIDEO_PIPELINE.md` lists every skill/command/tool per stage with its evidence; the
skill_router hook shows the rows for each request — use every row that applies.**
1. **Script** — follow `references/ENGAGEMENT_PLAYBOOK.md` §1–2 (brief, 3 hooks, scorecard) (2026-12-24: read `docs/ideas/SCRIPT_AND_HOOK_CARD.md` FIRST; where the playbook differs from that card, the card wins) → length chosen per idea in 30–55 s (≈ 75–135 words; owner 2026-12-06) — was ~125–145 words, 45–62 s, credible,
   theologically precise, with sources. Owner approves.
   Then the **CLARITY PASS** (`references/CLARITY_PASS.md`): answer its 8 stranger questions, fix every gap (usually one
   short plain line), and show the owner the "Clarity check" block with the script. Re-check on the draft (captions only).
2. **Voiceover** — ElevenLabs voice Marcus `C9fbwSpEaejywLWx722Z`, model eleven_v4 (owner pick 2026-12-05) (`voiceover/make_voiceover.py`), or the
   owner's upload. Check the uploaded audio is really this video's script (once it was the wrong video's VO).
   Old voices retired: `eVbXsk380msCd98VvvmQ` (Brady J), Mark – Natural Conversations (owner's UI voice before; too common).
3. **Word timings** — `python3 tools/stt.py voice.mp3 src/data/<name>_words.json`. Then check speaking speed per sentence
   (letters/s); a sentence far faster than the rest sounds glitchy → re-generate just that sentence (LESSONS: Voice).
   Frame numbers for phrases: `node tools/key_frames.mjs "crash down@0.5"` (it reads Episode 1 unless you set
   `WORDS=src/data/<name>_words.json`). The older path `python3 tools/sync_voiceover.py <episode>` → copies MP3 to `public/audio/` and timings to `src/data/`. (Here: `python`.)
4. **Lip sync** (2026-12-25) — `python tools/mouth_track.py <voice> src/data/<name>_words.json --out src/data/<name>_phones.json`, then `makePhonemeMouth` → `<LampRig says={...}>` (the section "Mouths on the sound" below). `tools/lipsync.sh` cannot run on this PC.
5. **Shot list** (`shotlist.yaml`) + the retention audit table (ENGAGEMENT_PLAYBOOK §4; the card `docs/ideas/SCRIPT_AND_HOOK_CARD.md` wins where they differ): per shot id, start/end word, framing, angle, camera move + easing, transition, SFX, and per
   character: `emotion` (a reference name below), `intensity`, `reason` (MANDATORY, from the narration line), `gaze`,
   `gesture`, `speaking`. Run the **director pass** (§2.4) and show the owner the table.
   (2026-12-16) Read the eight rules in `docs/assessment/2026-12-16_PRO_CHANNEL_AUDIT.md` section 3 (no rows; every arm has
   a job; a colour script; fill the bottom third; two text items at most besides the caption; one spectacle beat; three non-literal pictures;
   key light side with a cast shadow). Light on people comes from the light plan (painted-light section 3a).
6. **Samples** — WAIVED by the owner (2026-12-05: "render with no stops"). Instead run the FRAME CRITIC (`../frame-critic/`) on
   full-size stills of every shot and fix before delivering. Send samples only if the owner asks for them again.
7. **Draft render** → 2 fps contact sheet → automated QA (§7) → fix → final. AUTO-QA (2026-12-10): checks run BY THEMSELVES
   (hooks: code_check on every scene edit, `tools/qa_all.py` after every render — use `bash tools/render_qa.sh` for background
   renders); fix every FAIL at once without asking, re-render only changed frames, and hand the owner a "Caught and fixed" list.
8. **Audio last** — room tone + soft visible-action SFX + the STORY SCORE (tools/make_score.py → tools/add_score.py; owner standard 2026-12-05, see LESSONS.md); −14 LUFS, TP ≤ −1 dBTP; print the numbers.
9. **Deliver** — `<topic>_v<N>.mp4` in /home/user (keep old versions), send with SendUserFile (never claim a file was sent
   without calling it), commit + push. Then title / description with sources / (2026-12-24: 3 hashtags, section 8 and docs/RULES_CURRENT.md win, 2026-12-05) 3–5 hashtags / pinned comment / thumbnail.
10. **Every correction** from the owner → fix it AND add a dated rule to the CLAUDE.md Corrections log (and LESSONS.md here).

**Save the owner's usage:** small changes = re-render only the changed frame range
(`npx remotion render <Comp> out/seg.mp4 --frames=A-B --concurrency=4`), splice with ffmpeg trim+concat (`-an`, check the
frame count matches), re-master. Check ideas on half-size stills (`node tools/stills.mjs <Comp> out/<newdir> f1,f2 0.5`)
before rendering video. When a sample clip is needed, render exactly the segment that will be spliced, so it is reused.

## 2. Acting — choosing and animating emotion
### 2.1 Pick the emotion
Read the line AND the line before. Characters react AFTER the cause (0.2–0.5 s). Set the scene mood first; characters match it
unless the story needs contrast. Lowest intensity that reads on a phone. Default = neutral-attentive, never a frozen smile.
Listeners react too (nods, eye contact, small brow moves).

| Scene mood | Allowed | Forbidden unless the script says so |
|---|---|---|
| Grief / death / Holy Friday | sad, grief, prayerful, serene (Christ), ashamed | any smile, joy, smug |
| Danger / storm / chase | worried, afraid, shocked, determined | smiles; serene except Christ/saint whose calm is the point |
| Solemn teaching | neutral, serene, warm (light), curious, stern | joy, silly faces |
| Revelation / miracle | awe, shocked, prayerful, joy (after the reveal) | boredom, smug |
| Repentance / realization about God, sin, conscience | ashamed, sad, prayerful, realization, curious, wonder | joy, smug, open-mouthed delight |
| Conflict / rebuke / sin shown | stern, angry (villain), disgust, worried | warm smile on the rebuker |
| Joy / Pascha / healing | joy, warm, awe | sad, worried, stern |
| Skeptic set-up | smug, confused, curious, stern | grief, terror |
| Quiet ending / invitation | warm, serene, determined | shocked, angry |

### 2.1b ★ ARMS, FACIAL HAIR, EXPRESSIONS — owner-approved standard (2026-12-11)
Read `../animation-physics/references/07_RIG_ARMS_FACIAL_HAIR_EXPRESSIONS.md` before building any character. In short:
every bearded man `withCleanBeard(look)`; every scene with explicit `hands` gets `elbowsAtSides` and its targets checked with
`npx tsx tools/qa_arm_targets.ts`; teaching hands palm up; listeners attentive (closed mouth); every mouth checked at full size.

### 2.2 Expression names → rig (`expression=` / `expressions={[[t,'name'],…]}` on `<Person>`)
The reference names ARE rig names now (added 2026-12-02, `FACES` in `src/characters/Person.tsx`):
`neutral · serene · warm · joy · sad · grief · worried · afraid · shocked · angry · stern · disgust · smug · curious · confused ·
ashamed · awe · prayerful · determined · realization` — plus older ones: `peaceful` (calm default), `gentle` (adult smile),
`concern` (≈worried), `solemn`, `repose` (no-smile still face: Christ on the cross, the dead), `wonder` (sober wonder, closed
level mouth), `relief`, `surprised`, `fear`, `thinking`, `smile`.
- Lids carry expression in the storybook face: upper lid lowers (serene/smug/ashamed), closes into an arc (prayerful/grief, or
  `eyesClosed`), lower lid pushes up into smiling eyes (warm/joy). Open mouths: round O (shocked/afraid/awe/realization),
  open smile with teeth (joy), down-turned dome (grief).
- Storybook mouths add a slight smile to everything → use `repose`/`wonder`/`stern` where any smile would be wrong.
- **Holy/good characters:** inner brow ends never below level → never `angry`, `determined`, `serious`, `fear`, `smug`, `disgust`;
  firmness = `stern` (level brows). Christ: serene / warm / stern / sorrowful; never goofy, toothy, grinning, confused, panicked
  (joy = `warm`, never a laugh). Theotokos & saints: serene, warm, prayerful, sorrowful. Narrator monk: thoughtful and warm —
  concerned on dark lines, firm on truths, inviting at the end. Villains/mockers may be angry/smug/disgusted, never graphic.
- Pair `ashamed`/`sad` with `lookY` down, `awe`/`reachUp` moments with `lookY` up + `pitch`.
- **If an icon card is used** (owner, 2026-11-30; no video needs one, only when he asks): Living Icon cards have no red/black frame lines (gold mosaic, green ground and red name only).
  Newer (owner, 2026-12-01): no mosaic pattern behind it. The gold is a smooth gradient sky with soft light rays, and still no halo.
  Saints on icon cards: moderate, adult smile (`gentle` expression), adult head proportions (headScale 1.0), lighter cheek blush on bearded men — never "kiddish".

### 2.3 Timing
(2026-12-24: FACS timing wins, biomechanical-acting, 2026-12-09: brows up in 3 to 5 frames, relax in 12 to 18; the face changes 4 to 8 frames before the line) Expressions blend over the rig's ease (~0.9 s for `expressions` lists); shock fast, sadness slow. Never snap between opposite
emotions without an in-between beat (realization, surprise, relief). Asymmetry only for smug/curious/confused. Real smiles
include the eyes (`warm`, `joy`). Blinks: calm = slow and rare, anxiety = faster.

### 2.4 Director pass (before every render) — flag and fix
emotion not allowed for the mood · smile in grief/danger/repentance · reaction before its cause · gaze at nothing · gesture
contradicting the line · non-speaking mouth moving · reverence violation. Print the flags, then the final table.

## 3. Gestures → rig poses (`pose=` / `poses={[[t,'name'],…]}`; 'r' = the screen-right hand)
| Reference gesture | Rig pose | Use when |
|---|---|---|
| Rest | `idle` | default; weight shift + breathing are automatic |
| Explain (open palm) | `explain` (or `teach` with a book in the other hand, `talking`) | a point is made; peak on the stressed word |
| Point / show | `pointing` | directing attention to something ON screen; look at it first |
| Shrug | `shrug` (+ `concern`) | "who knows" / "just your opinion" — elbows out in a V, palms up, chest height |
| Thinking | `thinkChin` | a question is posed |
| Welcome | `welcome` | invitation, "come and see", ending call |
| Orans | `orans` | liturgical prayer, praise |
| Hands clasped | `praying` (avoid in wide shots — reads as crossed arms) | personal prayer, pleading |
| Hand on heart | `handOnHeart` | sincerity, conscience, "I believe" |
| Blessing + Gospel | (2026-12-24: in a NEW scene the hand comes from a plan in `src/engine/hands/TwoHands.ts`, 2026-12-20; which hand blesses stays as written here) **`iconBlessing` + `hold={{r: <GospelHeld/>}}`** (as in the icons: the figure's RIGHT hand — screen-left — blesses, the LEFT holds the Gospel). Old `blessing` is mirrored: don't use it for Christ or saints | Christ / bishop / saints |
| Book at chest | `book` + `hold` | reading, carrying Scripture |
| Raise lamp | `carry` + `hold={{r: lamp}}`; carried at the side: `ClayLampHeld` in the other hand | lighting the way |
| Reach up to light | `reachUp` | longing for God |
| Reach down to lift | `reachDown` (Anastasis: by the WRIST) | rescue, raising |
| Head in hands | `headInHands` | grief, despair, shame |
| Hands to cheeks | `handsToCheeks` | shock, horror |
| Recoil | `recoil` (+ a slight `tilt` back) | fear |
| Stop / warning | `stop` | rebuke, "do not" |
| Triumph | `armsUp` | Resurrection joy |
| Comfort | `comfort` (neighbour to screen-right) | consoling |
| Also | (2026-12-24: never `staff` or `spear` in a new scene, they fold the elbow inward: use `shaftHold` in `src/engine/hands/TwoHands.ts`) `outstretch`, `cross`, `grief` (hand to cheek, icon), `scroll`, `writing`, `staff`, `baptize`, `spear`, `chop`, `reins`, `tambourine` | as named |
Not yet in the rig: kneeling, cowering (need leg poses) — build once when a script needs them.
Mechanics: eyes → head (2–4 f) → torso → arms; arcs; anticipation → action → overshoot → settle; hold ≥ 0.5 s with idle life on;
speaker makes a beat gesture every 1.5–3 s peaking on the stressed syllable; only gestures the moment needs (someone looking up
into the light keeps his arms relaxed). Arms: 2-bone IK, elbows down/back, shoulder ≤ 60° except `BIG_POSES`; never chicken-wing,
T-pose, glued arms or floating props. Props always via `hold` (parented to the hand). Prayer rope only shows on a free, low left hand.
Close-ups of hands: POV insert (forearms from the BOTTOM edge, 1.5–2 hand-lengths visible, `Sleeve` + `<Hand>`), never floating fists.

## 4. Heads, eyes, angles (`references/03_head_angles.png`)
Rig controls: `turn` (−1…1, face toward a side: features slide, far eye smaller), `pitch` (look up/down, head follows the eyes),
`lookX`/`lookY` (eyes), `tilt` (degrees), `flip`, `back` (seen from behind). Rules: prefer 3/4 views; straight-front only for the
narrator to camera and icon-like symmetric shots. Turn in stages over 6–10 frames, eyes first. Two people talking face each other
in 3/4. Match eyelines across cuts; keep the 180° rule. Screen direction: toward God / the Church / progress = LEFT → RIGHT;
fleeing/resisting = right → left. Known limit: `turn` slides features (not a true 3/4 head); the up/down eye-line arch isn't
drawn — check faces at full size when using strong `turn`/`pitch`.

## 5. Camera and transitions
`Cam` (`src/components/Cam.tsx`): keys `{t, x, y, z, r, ease: 'cubic'|'expo'|'sine'}`, `shake`, `Layer depth` for parallax.
Never dead: a held frame keeps its calm breath (2–4% drift). Punch-ins 8–15% over 6–10 f (expo) only where the story
gives a reason, not on every line (finished videos pushed in on 72 % of shots), never on a holy figure; shake 6–15 f on real impacts. Angle by meaning: low =
power (Christ, saints teaching); high/overhead = smallness; dutch 5–12° = chaos; POV = immersion; CU/ECU = emotion and details.
≥3 angle types and ≥4 framings per video; something changes every 1.5–3 s; no shot unchanged > 4 s. Hook: the most striking
moving image + sound on frame 1. Ending (HIDDEN ENDING, 2026-12-05): the payoff is the last line; cut 0.3–0.6 s after it with the
camera still moving, then `<LoopWhip>` back into frame 1 (viral-polish). No held tableau, no fade. Callbacks use a new angle.
Transitions: hard cut (default), match cut, whip pan with blur, 2–4 f light flash, smash to black, shatter (shards burst outward
and fall, the NEXT shot shows through the gaps, all shards gone before the cut). Plain crossfades are banned.

## 6. Backgrounds — FIRST load `.claude/skills/painted-light/SKILL.md` (lighting + texture standard, 2026-12-09) (`references/04_backgrounds.png`, recipes in ACTING_AND_ENVIRONMENTS.md Part 3)
**FX KIT (2026-12-06, `src/fx`, guide `docs/FX_KIT.md`, research `docs/research/VISUAL_RESEARCH.md`): time-of-day skies
(`TimeSky`, `SKY`), flat-based clouds (`CloudBank`), fractal ridges with haze + snow (`Ridges`), layered rain, splashes,
mirror puddles, wet light pillars, lightning with true return-stroke flicker, fog, smoke, embers, window light shafts,
bloom, Fresnel lake water (far = bright mirror, near = dark), Herodian/Roman/rubble stone walls, columns with entasis,
voussoir arches, Roman roof tiles. Test scenes: FXStorm, FXDawn, FXInterior, FXCity. Use them before drawing these by hand.**
Recipe: 3-stop sky gradient + one light source with bloom → 4–6 depth layers, far = lighter/hazier toward the sky colour, near =
darker, saturated, detailed → mist bands between far layers → one light direction (rim light on edges facing it, characters too)
→ a dark foreground framing element in wide shots → parallax (`Layer depth`) → ambient motion in every layer → horizon at eye
height, objects shrink toward it. Never empty voids; give every space PERSONALITY (small living details that fit it).
Palettes (zenith → horizon → shadow): dawn `#2b3a67→#e9a27a→#1f2a44` · day `#5aa9e6→#eaf6fb→#3f5e3a` · golden hour
`#f2a65a→#fbe7b8→#9a5a34` · sunset `#3d3b6e→#ffc98f→#1e3558` · night city `#1b1f3b→#e3906b→#151627` · storm
`#2e3a46→#7d8b93→#141b22` · divine light: warm gold `#f6c85f` bloom, never a ring/disc at a holy figure's head.
Existing pieces to reuse: `src/props/Scenery.tsx` (Hills, PalmTree, OliveTree, Rock, Bush, Birds, SandRipples, DustMotes…),
`src/props/Nature.tsx` (Sky, Cloud, LightRays, Sea…), `src/props/Sea.tsx`, `Flood.tsx`, `src/jonah/*` (Ship, GreatFish, chains,
Hades/cave), `src/moral/MoralBackgrounds.tsx` (`NightCityLife`, `CryptDetails`, `ScrollLibrary`, `ByzantineChurch`, `Cypress`,
`ClayLampHeld`, `Sleeve`, `OverheadCodex`), `src/moral/MoralV2Scenes.tsx` (`Shade` hue-neutral darkness, `Glow` warm light
BEHIND characters, `MonkCell`, `Candlestick`, `ColdStage`). Build missing biome modules ONCE and reuse (fBm/ridged ridgelines,
Poisson scatter, tree/cloud/water/sky generators, interior perspective helper). Holy Land = limestone hills, olives, scrub (not
Sahara dunes). Churches: Byzantine domes + THREE-BAR cross. Skin-hue protection: light changes brightness only.
Background QA: ≥4 value-separated layers, haze toward the sky, one light direction, framing element, motion in every layer,
feet on the ground at the right scale, low contrast behind faces, darker/clean behind captions.

## 6b. Interiors, buildings, water and wind (pack 2 — read the two guides in full first)
- **Rooms/buildings = real 3D through ONE camera.** Path A (camera moves, complex rooms): Blender sets in `blender/sets/`
  (`church_nave` — §7 layout exactly, `monastery_cell`, `upper_room`, `rock_tomb`), rendered headless as bg/fg layers +
  `camera.json` (`blender/README.md`); composite in Remotion with `<SetShot dir>` and place characters with
  `cam.placePerson([x, y])` so feet stay on the floor at the right scale and they can stand behind foreground objects.
  Path B (quick static rooms): `src/lib/camera3d.ts` (`Camera3D.look`, `boxFaces`, `projectFaces` far → near) in Remotion,
  or `engine/camera.py` in Python. Horizon = eye height (1.6 m standing, 1.2 m seated); one-point for iconic calm shots,
  two-point for most rooms, three-point only looking up into a dome / down from height; verticals stay vertical; 18–24 mm
  for interiors, 28–35 mm characters in a room, 50–85 mm close-ups; sizes from the §3 table; walls show thickness;
  contact shadows; one key light; warm candles vs cool windows; light pools; dark corners.
- **Water** (`engine/water.py`): sums of directional deep-water waves (never one sine), Gerstner for storms, perspective
  spacing, highlights only on lit crests, glitter column, wobbling darker+bluer reflections, floaters on springs sitting IN
  the water, perspective ripple ellipses, gravity splashes. **Wind** (`engine/wind.py`): gusts that travel; everything that
  sways is a spring (heavy slow/small, light fast/big, nothing in sync); base→tip hierarchy; cloth waves grow to the free
  edge; one wind direction for clouds/rain/smoke/cloth/leaves; `sway_track()` for robes/hair. Demos: `engine/demos/*`.
- Blender renders are slow (~25–45 s/frame with Freestyle): test with `--preview --still N`, render the final range once.

## 7. Captions, audio, QA
Captions: `Captions` bold white ALL-CAPS Montserrat ExtraBold, black outline, spoken word yellow `#FFD93B`, SEE ALSO 2026-12-24 (phone-screen/PHONE_CARD.md "1. WHERE": a caption line has a greatest width, so a new video allows fewer letters): max 3 words / 12
letters, size 112 auto-shrink, placed at y 62–72 % (`CAPTION_LOCK`, viral-polish 2026-12-08; the hook caption may sit at 38–45 %
for the first ~1.5 s per HOOK_MASTER), 2–4 emphasis words, hard swap + 3-frame pop (no fades), never split a name, never on a
face, safe zone (REPLACED 2026-12-24 for the right side, the top and the sides, see phone-screen/PHONE_CARD.md "1. WHERE": not bottom ~22%, right ~15%, top ~8%), exact to the VO; `scrim` on bright frames.
Audio: a quiet STORY SCORE composed to the VO (2026-12-05 standard); continuous room tone per space (300–500 ms crossfades, never digital silence); effects per the
viral-polish SoundEngine (whoosh 2 frames before cuts/whips, pops on labels, ambience; **NO thuds on impacts and NO sub hits on this channel, owner 2026-12-12**; the voice alone under the hook sentence, 2026-12-14; action sounds read from the picture's data with `src/engine/sound/Foley.ts`, 2026-12-20;
effects −14…−22 dB, MusicBed −28 ducking to −38 under the voice), high-passed 120–150 Hz; VO 2:1 compression + mild de-ess;
audio runs to the last frame with a 0.25 s micro-fade (hidden ending). Pipeline (copy the moral versions per video and rename): `tools/sfx_<name>.py` → `tools/mix_moral2.py`
→ `tools/master_moral2.sh` (hard-codes `public/moral/voice.mp3` and `out/moral2_*` — parameterise when copying).
Also run the motion/set checks in MOTION_PHYSICS_AND_REALISTIC_SETS.md §9.
Automated QA on EVERY render: `python3 tools/qa_retention.py final.mp4 src/data/<name>_words.json` (hook/pacing/mute/ending
scorecard, ≥ 85) · `python3 tools/qa_audio.py final.mp4` · `python3 tools/qa_video.py final.mp4` ·
`npx --yes tsx tools/qa_pose.ts <scenes.tsx>` · `python3 tools/qa_lipsync.py <scenes.tsx>` · `python3 tools/qa_captions.py <Comp> <frames>`
· `python3 tools/qa_frames.py final.mp4` (DULL/SOFT/WASHOUT/MURKY picture check) · the FRAME CRITIC rubric + proportion table
(`../frame-critic/SKILL.md`) on a full-size still of every shot · 2 fps contact sheet · real-world logic check (LESSONS) ·
section-11 Orthodox rules (CLAUDE.md).

## 8. Thumbnail and posting
**Every thumbnail: follow `references/THUMBNAILS.md` (the owner's standard, 2026-12-04) with `src/components/ThumbKit.tsx`; model `src/manger/MangerThumb.tsx`.**
Signature thumbnail (`src/moral/MoralThumb.tsx`): dark background, ONE warm light (a lamp) lighting ONE big face (monk/saint/
Christ) looking at the viewer, an honest question in Montserrat ExtraBold caps — lead-in white, KEY word huge in `#FFD93B` —
NO cross mark (owner 2026-12-05: no Orthodox crosses on thumbnails); no arrows, red circles, shock faces; warm glow behind the face, neutral dark vignette; check
it at feed size (~180 px wide). Posting text: honest title (the video's own opening question works well), a SHORT description (1–2 plain
sentences + one line of sources + 3 hashtags, #Shorts first; owner 2026-12-05), the full sources in a pinned comment that opens
with one honest question;
audience "not made for kids" for mature topics. Flag any citation you haven't verified.

## Fluid Physics & Organic Movement Upgrade
(owner, 2026-12-08 — an ADDITIVE module: it upgrades how every current and future 2D character and object moves; nothing above
is replaced. Where a rule here meets an older rule, the reverence and rig rules above win — see "How it fits" below.)
Code: `src/utils/organicPhysics.ts` (pure, seeded, frame-accurate helpers) + `src/utils/OrganicFigure.tsx` (wrapper). Use them
for every NEW movement in a scene, together with `src/engine/PhysicsEngine.ts` (gravity, bounce, waves, gaits, rigid bodies)
and `ActingPerson` (faces).

**1. Ban stiff linear motion.** Never raw linear `interpolate()` for organic character movement, poses or camera shifts. Limb
rotations, body translations and posture shifts are springs (`springTo`, `keyedSpring`, `keyedSpring2` with `SPRINGS.*`:
mass/stiffness/damping, critically damped or slightly underdamped). ASYMMETRIC EASING: explosive acceleration out of a pose
(anticipation → snap) and a soft, lingering settle (overshoot → settle) — `anticipate(t, tHit, from, to)` /
`anticipateKeys(t, [[tWord, value], …])` (4-frame counter-move ending ON the word, then `SPRINGS.snap`).

**2. Hierarchical follow-through & overlapping action.** Never move all parts on one frame: a 2–4 frame cascade down the
hierarchy — pelvis leads (weight shift) → torso +2 f (slight counter-tilt) → head +3 f → arms/hands/hair/cloth +4–5 f with
pendulum drag. `cascade(t, keys, part)` / `cascadeAll(t, keys)` give each part the same move delayed and spring-loosened
(`CASCADE`, `CASCADE_SPRING`); `dragLag(t, parentAngle)` swings trailing pieces (hair tips, sleeves, hems, a held lamp) against
the parent's motion. On an abrupt stop the torso, head and limbs overshoot and oscillate back to rest (the looser springs
down the chain do this automatically).

**3. Squash, stretch & volume preservation** (NON-HOLY figures, animals, props only). Velocity-driven: rising fast → stretch
(sy 1.08 / sx 0.93) `velocityStretch(vy)`; landing / sudden stop / impact → squash (sy 0.90 / sx 1.11) for 3–4 frames, spring
back to (1,1) `landingSquash(tSince)`; `combineSquash` to mix; volume kept (sx = 1/sy). ALWAYS about the ground contact pivot
(`transformOrigin: "bottom center"` / `squashAbout(s, footX, groundY)` / `<OrganicFigure>`) so feet never float or sink.
`velocityOf` / `accelOf` turn any position function into the velocity/acceleration these need.

**4. Micro-idle & continuous living motion — zero frozen frames.** Nothing is ever 100% still, even listening or between
actions: breathing 0.25–0.35 Hz (chest/shoulder rise), 1–2° head tilt and weight-shift sway, asynchronous wrist sway —
`microIdle(t, seed)` (seeded multi-sine, never a metronome). Blinks: 3-frame close + 4-frame open every 2.5–4.5 s, never in
sync between characters, occasional doubles, and an involuntary blink right before/during a rapid head turn —
`blink(t, seed, {turns: [tTurn, …]})`. `<Person>`/`<ActingPerson>` already breathe and blink: add `turns` blinks and drive their
`blinkAt`/lids only where the rig allows; wrap props, animals and simple figures with `<OrganicFigure idle>`.

**5. Procedural locomotion & 2-bone IK.** No rigid canned cycles only: `solveIK2(root, target, l1, l2, {pole})` reaches any
moving target smoothly (soft reach near full extension = no snapping; fold limit 145°; never bends backwards). Poles: elbows
DOWN-and-back `[side*0.25, 1]`, knees FORWARD `[facing, 0.1]`. WEIGHT & MOMENTUM: the centre of gravity shifts over the stance
foot BEFORE the other foot lifts (`weightShift(t)`: pelvisX/pelvisY + which foot is planted + foot lift); lean into
acceleration and back on deceleration (`leanFromAccel(accelOf(x, t))`); start/stop with momentum (`travel(...)`: accelerates
from rest, carries past the mark, springs back). ARCS: every hand gesture, head turn and step travels a curve — `arcPoint` /
`arcMove(t, t0, p0, p1, {bulge})` (hands/heads bulge 0.15–0.3), `jumpArc` for hops (true parabola + vy for the stretch).

**6. Environmental & prop coupling.** Anything touched, held, sat on or hit inherits momentum: `compress(t, tLand)` (cushion,
mat, sack, a body settling into a seat, held until released), `couplingShake(t, impacts, propPos)` (a hand slammed on a table →
damped micro-hop of the cups, coins, scrolls on it, falling off with distance). Pair big impacts with the existing camera
micro-shake (3–6 px over 5 frames, `impactShake`/`shakeAt`).

**How it fits the existing rules (these WIN):**
- HOLY FIGURES (Christ, the Theotokos, saints, angels): NO squash/stretch (`holy: true` → 0), no wobbly overshoot — use
  `SPRINGS.holy` (critically damped, slow, dignified) and keep the reverence guard of `ActingPerson`.
- The rig's ARMS keep `ikLimited` in `Person.tsx` (60° shoulder limit, elbows down, `BIG_POSES`); `solveIK2` is for legs, new
  rigs, props, animals and targets the old IK doesn't cover. Never rewrite `Person.tsx`/`FacialActingController.tsx` for this.
- Existing finished videos are NOT changed; the module applies to new scenes and to scenes being reworked.
- Stickman channel: its own spec (`.claude/skills/stickman-videos/`) still governs it; these helpers may be used there as tools.
QA addition: on the 2 fps sheet + a few frame-by-frame scrubs, check every move has anticipation, an overshoot/settle, the
cascade (head/hands/cloth arrive after the body), feet planted through squashes, and no frame where a character is frozen.

## Cinematic Animation & Polish Standards
(owner, 2026-12-08 — appended verbatim, then "How it is built" + where it meets older rules. Christian channel; newest rule wins.)

Apply these four pillars to every animated scene to elevate 2D characters inside stylized 3D environments beyond standard rigging.

### 1. Camera Choreography & Lens Physics
- **Ban Static & Linear Cameras:** Never leave a camera completely static for more than 2.5 seconds, and never use `Easing.linear` for camera movement. Always use smooth cubic or exponential curves (`Easing.bezier(0.25, 0.1, 0.25, 1)`).
- **Handheld Micro-Drift:** Apply continuous, subtle low-frequency Perlin/simplex noise or layered sine waves to camera position (`±0.03` units) and rotation (`±0.004` radians) on all non-locked shots to simulate a physical camera rig.
- **Depth of Field & Rack Focus:** Place foreground framing elements (pillars, olive branches, hanging lamps, archway edges) near the camera with CSS/shader blur (`blur(3px)` to `blur(6px)`). When focus shifts from speaker to listener or background reveal, animate the focal plane smoothly over `12–18 frames` (at 30fps).
- **Dynamic Transitions:** Use fast motion-blurred whip pans (`6–10 frames`), scale-throughs (moving past a foreground object), or match cuts on action instead of repetitive hard cuts.

### 2. Lighting, Atmosphere & Post-Processing
- **2D-in-3D Integration:** Every 2D character plane must include:
  - A grounded contact shadow oval directly beneath the feet (`opacity: 0.35–0.55`, scaled dynamically with jump/step height).
  - A directional rim-light edge highlight (`1.5px–3px` inner glow or shader edge) tinted to match the dominant 3D light source (warm amber `#FFB347` for torches/sunlight, cool slate `#7FA6C9` for night/interior stone).
- **Atmospheric Particles:** Render subtle drifting particles (dust motes in sunbeams, fire embers, incense smoke wisps) across foreground and midground layers at differing parallax speeds.
- **Unified Film Finish:** Apply a subtle global post-processing pass across the entire frame: `3–4%` animated film grain, gentle radial vignette (`15–20%` edge darkening), and narrative color grading (warm gold/ochre for revelation/covenant; desaturated indigo/umber for exile, trial, or grief).

### 3. Character Micro-Acting & Secondary Motion
- **Follow-Through & Overlapping Action:** Loose attachments—robes, cloaks, head coverings, beards, and long hair—must lag behind primary body/head movement by `3–5 frames` using spring physics (`stiffness: 120, damping: 14`).
- **Eye Darts & Asymmetric Blinking:**
  - Never freeze eyes in one direction for more than `1.5 seconds`. Add subtle `2–3 frame` micro-darts during dialogue or thought.
  - Vary blink intervals (`2.5s–5s` randomized per character) and blink curves: slow `8-frame` blinks for sorrow/exhaustion; rapid `3-frame` double-blinks for shock or sudden realization.
- **Idle Breathing & Weight Shifts:** During pauses or listening shots, animate a continuous `3.5-second` chest/shoulder breathing cycle (`±1.5%` vertical scale) and subtle hip/weight shifts every `4–6 seconds`.
- **Anticipation & Overshoot:** Every major gesture (pointing, raising a staff, turning quickly) must begin with a `3–4 frame` opposite anticipation pose and settle with a `2–3 frame` slight overshoot.

### 4. Multi-Layered Sound Design (Remotion `<Audio />` Rules)
- **Tactile Foley Triggers:** Pair visual actions with frame-accurate `<Sequence>` audio cues:
  - Subtle cloth rustles (`-18dB` to `-22dB`) on arm gestures and turns.
  - Surface-matched footsteps (sand/gravel, stone flagstone, wood) synced to foot-plant frames.
- **Ambient Beds:** Maintain a continuous low-volume environmental bed (`-26dB` to `-30dB`) matched to the setting (desert wind, crackling fire, distant crowd murmur, stone interior reverb).
- **Dramatic Punctuation & Silence:**
  - Use subtle whooshes (`-14dB`) on whip pans and rapid gestures.
  - (2026-12-24: NOT on the Christian channel; section 7 of this file wins, owner 2026-12-12: no thuds, no sub hits) Use low sub-bass hits (`-10dB`) on major plot turns or theological reveals.
  - **The Silence Rule:** Cut ambient beds and music completely for `0.4–0.7 seconds` (`12–21 frames`) immediately before a pivotal line or climax to maximize dramatic weight.

### How it is built — the base components (use them for EVERY new Christian-channel scene)
- **`<SceneWrapper>`** (`src/engine/SceneWrapper.tsx`) wraps each shot's picture. ON BY DEFAULT: handheld drift (±12 px /
  ±0.23° in 2D = ±0.03 units / ±0.004 rad; `drift={0}` only for a deliberate locked-off tableau), 3.5 % animated grain, an
  18 % vignette, and the scene light that every character's rim reads (`light="warm"` #FFB347 default, `"cool"` #7FA6C9, or
  `{color, angle}`). Options: `grade="revelation|covenant|exile|trial|grief"`, `particles="dust|embers|incense"` (mid +
  foreground layers, different parallax), `focus={[[t, plane]…]}` rack focus over 15 frames (0 fore · 1 characters ·
  2 background), `foreground={…}` framing pieces (1.6× parallax, blurred 3–6 px while the characters are in focus).
  `<FocusG plane>` blurs parts of an SVG scene with the focus; `<WhipCut at frames a b>` = a 6–10 frame motion-blurred whip.
  Captions and safe-zone guides go OUTSIDE the wrapper. 3D sets: either keep the 2D drift, or put `handheld3(t)` on the
  Three.js camera and pass `drift={0}`.
- **`<CharacterRig>`** (`src/engine/CharacterRig.tsx`) = `<ActingPerson>` (same looks, word-keyed acting, reverence guard)
  with, ON BY DEFAULT: a two-layer contact shadow (shrinks/fades/softens with `lift`), a 2.4 px rim light on the side facing
  the scene light, a 3.5 s ±1.5 % breath, seeded blinks every 2.5–5 s (slow 8-frame during grief/exhaustion/humility/prayer,
  a 3-frame DOUBLE blink after shock/realisation cues), eye darts every 0.6–1.5 s, weight shifts every 4–6 s, robe-hem +
  beard follow-through on a 120/14 spring, and anticipation (3–4 f) + overshoot (2–3 f) on every pose change (half strength
  on holy figures). Each can be turned off (`shadow rim breathe blinks darts weight follow snap = false`). Walkers: pass
  `motion={(t) => [x, y]}` (feeds the follow-through) and `walking walkSpeed`. In a Stylized3DEnvironment render function pass
  `shadow={false}` (the 3D floor draws it). `<Person>`/`<ActingPerson>` are unchanged (their new `life` prop is optional),
  so older videos re-render identically.
- **Cameras:** `Cam` keys accept `ease: 'film'` = bezier(0.25, 0.1, 0.25, 1); 'cubic'/'expo'/'sine' stay allowed. Plan a
  camera change (move, punch, cut) at least every 2.5 s — the drift keeps it alive in between but is not a substitute.
- **Sound:** `<SoundEngine preset="cinematic" cues={{…}}>` — `swishes` (rapid gestures, −14 dB), whips at −14 dB,
  `gestures` (cloth −20 dB), `steps: [{frame, surface: 'stone'|'sand'|'wood'}]` (−22 dB, 4 variations; frames from
  `footPlantTimes(t0, t1, {speed, seed})` in `src/engine/CinematicLife.ts`), (2026-12-24: NOT on the Christian channel; section 7 of this file wins, owner 2026-12-12: no thuds, no sub hits) `reveals` (sub-bass hit −10 dB, 1–2 per video),
  ambience beds at −28 dB, `silences: [first frame of the pivotal line]` (beds + music out for 0.55 s; pass the same list to
  `<MusicBed silences>`). Hard cuts keep the polish whoosh (−22 dB). Sounds: `python3 tools/prep_sfx_polish.py`.
  MUSIC: make a −20 dB copy with `bash tools/prep_music_bed.sh score.mp3 public/sfx/music_<name>.mp3` and pass
  `fileDb={-20}` (Remotion rounds `<Audio>` volumes to ~1/97 steps — see LESSONS).
- QA comp: `CinematicTest` (6 s: drift, grain, grade, embers, olive-branch foreground, rack focus, rim, shadows, blinks,
  walk + footsteps, gesture + cloth, Silence Rule + sub hit). Day check: `--props='{"day":true}'` (shadows on a light floor).

### Where it meets older rules (decided 2026-12-08; tell the owner, he can override)
- Silence Rule vs "never digital silence": beds and music really drop out, and a near-inaudible room tone (≈ −67 dBFS
  pre-master) fills the gap so `tools/master_polish.sh` never sees a digital hole.
- (2026-12-24: REPLACED: the owner took the hits out again on 2026-12-12; section 7 of this file wins)
- Sub-bass hit −10 dB vs the moral v1 complaint about "a sub-bass boom": allowed now because the owner asked for it, but only
  on 1–2 major turns per video, never on ordinary cuts, and it must never cover a word (place it in the pause the Silence Rule
  makes, right on the pivotal line's first word or just before it).
- Film grain vs the 2026-11-30 "no texture overlay / haze" rule: grain is 3.5 % and per-pixel (no wobble, no paper, no blur);
  lines stay crisp. Vignette is now 18 % inside SceneWrapper (viral-polish's FocusVignette 0.55 is the stronger option for
  Stickman / when a scene needs it).
- Colour grade vs skin-hue protection: the five grades are tuned so skin moves < 3° in hue and < 10 % in saturation
  (checked on five skin tones); don't raise their opacity.
- Whoosh levels: whip-pans and rapid-gesture swishes −14 dB (this rule); hard-cut whooshes stay −22 dB (viral polish).

## High-Intrigue & Universal Christian Discovery Standards
(owner, 2026-12-08 — PERMANENT. Use these for every idea list, pitch, title and script, alongside `docs/CHANNEL_DIRECTION.md`,
`/engage`, the engagement toolbox and the CLARITY PASS. Idea bank made with them: `docs/VIDEO_IDEAS_HIGH_INTRIGUE.md`, ideas 51–90.)
(Ideas 131–224 (big questions, verses quoted wrong, both-sides debates, Bible mysteries, strange stories, early Church, angels/end times + a top-12 for views): `docs/VIDEO_IDEAS_131_224.md` (2026-12-09). The next video still comes from the working lists.)

### High-Intrigue & Universal Christian Discovery Standards
- **Invisible Theological Lens & Broad Appeal:** Shape every interpretation silently through deep, historic Christian truth, but NEVER use denominational labels (never say "In the Orthodox Church," "According to Orthodoxy," or "Eastern tradition teaches"). Let the biblical text, original Greek/Hebrew words, and ancient historical context carry the primary weight so any Christian feels immediately welcome.
- **Sparing, Historical Use of Early Christian Voices:** You may occasionally bring in an early Christian writer or Church Father when their insight adds dramatic historical or narrative weight—frame them naturally as ancient witnesses close to the time of the apostles (e.g., "One of the earliest Christian writers in the 2nd century pointed out...") rather than citing them as denominational authority or relying on them in every video.
- **Ban Generic Summaries:** Never pitch surface-level retellings (e.g., "The Story of David and Goliath"). Every idea must center on a specific paradox, hidden biblical connection, ancient historical detail, or deep existential/theological question.
- **The "Wait, What?" Curiosity Hook:** Every title/question must trigger immediate cognitive curiosity—making the viewer realize they missed a massive detail in a passage they thought they knew.
- **Universal Wrestling & Engagement:** Frame hard passages as genuine, relatable mysteries for every believer to grapple with rather than partisan debates or tribal apologetics.
- **Visual-First Storytelling:** Every prompt must include a concrete visual anchor (a physical object, ancient map, side-by-side biblical parallel, or dramatic character dilemma) built for 2D character acting inside stylized 3D environments.

### How to make an idea list with these standards (the routine)
1. Read `docs/VIDEO_IDEAS.md` (1–50 + reserve list) and `docs/VIDEO_IDEAS_HIGH_INTRIGUE.md` (51–90) — never repeat an idea or the
   same angle on a passage; skip topics of videos already made.
2. Each idea gets four parts: **Curiosity-Gap Title / Core Question** · **The "Hidden Truth" Payoff** (2–3 sentences, with the
   verse references and the Greek/Hebrew word or historical fact that carries it) · **Visual & Animation Prompt** (3D place,
   character emotion, visual metaphor) · **Best Format Tag** `[SHORT: 45-60s]` or `[LONG-FORM: 8-12m]`.
   The tag is an idea-stage label: at script stage a Short still gets the per-idea length examination (CHANNEL_DIRECTION §9,
   currently 30–55 s) unless the owner changes that range.
3. **The payoff must be IN THE TEXT.** The strongest ideas are ones a viewer can check in their own Bible in a minute (the same
   rare word twice, a detail only one Gospel records, a question asked twice). Interpretation is labelled as such ("many readers
   since ancient times have seen…", "scholars such as … think…").
4. **The popular-sermon trap — check before pitching.** Never build an idea on these (unsupported or disputed):
   the "Needle Gate" in Jerusalem · a rope tied to the high priest's ankle · shepherds breaking a lamb's leg · the "folded
   napkin means I'm coming back" custom · Gehenna as a burning rubbish dump · "Abba means Daddy" · Laodicea's water as "hot from
   Hierapolis mixed with cold from Colossae" (archaeology disputed, 2023–25) · Jewish-wedding "I go to prepare a place" customs ·
   "shepherds were despised outcasts" · Golgotha = Goliath's skull. A myth may be the TOPIC ("everyone says X — the evidence says Y").
   Later Jewish sources (Mishnah, Talmud) are named as later; contested scholarly proposals are named as proposals.
5. Visual prompts obey the reverence and safety rules (no halo; Christ serene and never comic; the crucifixion in silhouette (2026-12-24: the owner's later rules win, 2026-12-10 and 2026-12-12: the Crucified is drawn in colour, hanging, a rope at each wrist, never graphic; a silhouette only for a far view);
   no graphic violence, no violence against children, no slavery imagery, no mocking image of Christ).
6. End every list with a top 5 and one line on why; log owner reactions in `docs/engagement_log.md` so later lists improve.

## The people of 2027 (look stage, 2026-12-25): ONE word on every new video
Every NEW Christian video draws its people inside `<LampstandStyle people="2027">` (src/engine/Lampstand.tsx,
`LAMPSTAND_PEOPLE_2027`; the list with one line each is `LAMPSTAND_2027`). Finished videos do not say the word and stay as
they are. Put the word on ONE `<LampstandStyle>` round the WHOLE shot: every `<LampstandStyle>` inside takes it over, also the
ones that the crowd kit (`crowdChars3`) opens by itself. A crowd outside it stands there with the old big heads and lashes.
(Inside a 3D set each figure still needs its own `<LampstandStyle>`, as before.) The word turns on:
- the GROWN BODY (2.8 heads in place of 2.44): a man reads as a man. Never `proportion="adult"` or `"tall"` (another style).
- the GROWN FACE: brows nearer the eye, a slightly smaller eye, a drawn nose, a jaw, less blush. Brows stay LEVEL: a good
  person's age comes from the build of the face, never from an angry brow. A woman keeps her smile and some colour.
  Never also `adultFace(look)`: the grown face took its place.
- a CHILD (drawn with `age`) keeps the big round storybook head and a child's face, so a child still reads as a child.
- the CONTACT SHADE: the head's soft shadow on the chest, the belt's shadow, a hem that darkens toward the ground, folds
  that widen from the belt. No robe folds over a mantle or over armour.
- JOINED SHOULDERS: no outlined ball at the shoulder; the arm's inner line fades out toward the shoulder. Front view and one
  cloth only: from behind, on a bare arm, on armour or vestments, and on an arm over a beard, the shoulder keeps its line.
- arms that HANG like a person's, never as mirror twins (from behind they still hang alike: give that person a job). A hand at the belt (`rest={{attitude: 'gather'}}`) or in the mantle
  (`'sling'`) is asked for on ONE person of a group, on purpose: when people only stand, a hand at the belt reads as stomach ache.
- eyes that SHOW where they look, a formed arm, a formed shoe where the legs show, and NO lashes on anyone.
With it, in the same video:
- unnamed people are cast with `castPerson` / `castCrowd` and drawn with `castRig2027(p)` (never `castRig`): it gives each man
  his own hairline, beard outline, width and height from his own seed, and age lines from 58. Plan his walk with the
  `heightK` that `castRig2027` returns, not with `p.heightK`. A `planCrowd` crowd still draws its men with `castRig` (one
  fringe): keep those men small, or cast the near ones by hand.
- every NAMED man of the video's own gets, on his look, a `hairLine` ('high' | 'receding'; 'part' only for later periods and
  today, it looks modern; none = the full fringe, which reads as a boy's cut, so keep it for the young) and a `beardCut`
  ('square' | 'round' | 'wisp'; none = the tapered beard). No two men in one shot share both. Holy figures keep their icon
  hair and beard.
- a ROBED main person who stands still may take a held stance, shot by shot: `stance={[{at: 0, side: 'l'}]}`. Never on bare
  legs (a soldier looked as if he was tipping over), never the swaying "idle".
- frame every shot again: the figure stands as tall as before, but its head is about 13 % smaller and the body about 9 % longer.
To take one look back on one video: `proportion="storybook"`, `face={false}`, `shade={false}`, `shoulders={false}`,
`rest={false}`, `gaze={false}`, `limbs={false}`, `shoes={false}`, `lashes`. Still OFF and why:
docs/decisions/PENDING_SWITCHES.md (top) and docs/RULES_CURRENT.md ("Added 2026-12-25").

## People who are alive (life stage, 2026-12-25): ONE life plan a shot
Measured on nine finished videos: a person on screen did not move at all for 25 % to 72 % of the time, and every video
had a person frozen for 1.3 to 4 seconds. Faces held one look between two typed cues, nobody listened, everybody moved
at one tempo, hands hardly talked. The best one, Nicholas (25 %, animated by hand), is the level to reach. Every NEW
Christian video works on that gap in two layers. No finished video has been built this way yet.

LAYER 1, automatic, comes with `<LampstandStyle people="2027">`:
- OWN LIFE (`life: 'own'`, src/engine/life/OwnLife.ts): a `<LampRig>` the scene gave no `alive` is not a statue: their own
  breath tempo, their own blinks, eyes that rest and shift a little, the weight on one leg and a shift now and then.
  The quiet layer only: no hand, no nod, no look at a place. It is a floor for people who wait, not a replacement for
  the life plan. `life={false}` on the style turns it off for the whole shot.
- TELL THE RIG WHO MUST NOT MOVE. It cannot see that a scene turned a person on their back:
  the DEAD, a statue, a painted figure: `alive={false}` (or `breathe={false}`), for the whole shot, not from the middle;
  someone who LIES, SLEEPS, SITS or is CARRIED in a turned group: `alive="breath"` (breath, blinks and eyes only).
  A walk, a kneeling or other typed pose and a held thing get breath, blinks and eyes by themselves. Typed hands stop
  the weight shift, so praying hands and a hand on a jar stay where they are. `darts={false}` and `weight={false}` do NOT stop own life.
- Give every person their own `seed`. Two people without a seed move exactly alike.
- `<BodyActor>` (some kneeling, bowing and sitting plans) has NO own life: type its breath and blinks, and look.
- A WALKING BARE LEG HAS A KNEE (`legs: 'jointed'`): thigh, knee, shin, and the shoe rolls from heel to toe. Standing,
  kneeling and sitting legs are the legs of before. Only under a short tunic; a kilt keeps its own legs.
- From behind, free arms do not hang as twins (comes with `rest: 'calm'`). The crowd kit draws the people of 2027.
- Never switch blinks or the weight off by hand to make room for typed acting (`life={{blink: 0}}`): in Baptism that left
  nobody blinking. Type the acting; the plan and the own life are added round it.

LAYER 2, ONE LIFE PLAN A SHOT, for every shot with people (src/engine/life, `shotLife`):
```ts
import {shotLife, soloLife, lifeCard, cardFor} from '../engine/life';
const L = shotLife({from: tl.at('phrase'), until: tl.at('next phrase'),
  people: {a: {seed: 7, card: 'youth', facing: 1, at: [faceX, faceY]},        // `at` = where the FACE is on screen
           b: {seed: 12, card: 'elder', facing: -1, at: [x, y], nod: [5.9]},
           c: {seed: 3, card: 'mother', at: [x, y], look: [[4.6, 'b']]}},
  turns: [{who: 'a', words, cues, stress: ['Lord']}],                         // the person whose OWN words are heard
  narration: {words}, focus: [[0, 'a']], events: [{t: 2.6, at: [x, y], big: true}], quiet: [[t0, t1]]});
<LampRig {...MAN} t={t} seed={7} x y scale turn={0.15} alive={L.a} />           // a base turn of 0 to 0.3 with `alive`
```
- Each person gets a PERSONALITY CARD: 'plain' | 'elder' | 'youth' | 'child' | 'king' | 'servant' | 'soldier' | 'mother'
  | 'scholar' | 'labourer', or `cardFor({seed, age, sex})`, or `lifeCard('elder', {tempo: 0.8})`. The card sets tempo,
  size of movement, how often the hands talk, how directly they look, blinks, how fast they react, restlessness, how
  they listen. Two people in one shot never get the same card AND the same seed family: `L.$check` warns ALIKE.
- The plan gives: a face that changes a little between cues, eyes that look away and come back, listeners who answer
  the speaker a few frames later ONE AFTER ANOTHER (never all on one frame), a nod after the thought lands, a talking
  hand on the stressed word, a weight shift at a new thought. Print `L.$report()` once and read it: does the timetable
  tell a small human story? Tune the SPEC (cards, looks, focus, events, nod, quiet), never the engine.
- `seenAt`: someone NEARER THE CAMERA is lower on the screen but not lower in the world. Give that person
  `seenAt: [x, y]` at the looker's eye height, or the looker stares down at them under heavy lids.
- `back: true` for a person seen from behind (no hand habit is drawn; breath, tilt, weight and arms carry them).
- `nod: [seconds]` asks for a nod (it waits until the eyes are back from a look down). `does: [[second, 'handOnChest']]`
  asks for ONE small thing of the hands at that moment. A sentence under 3.5 s gets one held gesture, never a pumping hand.
- Leave room: a talking hand must not cross the person beside the speaker, and nobody may cover a holy figure's hand.
- CHRIST AND THE SAINTS: `holy: true`. The engine clamps them to calm after every card: eyes open and near the middle,
  the head carries the look slowly, whole soft blinks (8 to 12 a minute), no startle, no fidget, no nod on every
  phrase, no teeth, a gentle smile at most, ONE slow gesture a sentence that is held. A named prayer, grief or awe may
  lower the lids. The guard covers the PLAN only: a `turn`, `viseme` or `performance` typed on the figure is not guarded.
  Look at every holy face at full size.
- THE MOUTH RULE is guarded in the plan: nothing it adds opens the mouth of a person without a `turn`. A `viseme` the
  scene types on a listener is not stopped: never type one.
- A WALK on the grown body: `maxStep: LAMP_STEP_2027` on each leg of `planRoute({legs: [{to, style, maxStep}]})`
  (172 = 0.43 m; 150 shuffles, 186 over-reaches). Per walk, not a default: a child, an old person or a heavy load steps shorter.
  In a short tunic the thigh can show beside the hem for a few frames: look at the walk at full size.
- CLOTH (`cloth=`) only where the cloth is the subject (wind, a run, a fall). In a calm walk nobody sees it on a phone.
  Never give the cloth track `feet`: the skirt buckles.
- THE CHECK (checklist step E2L): probe the draft at every frame, then `python tools/qa_life.py <probe> --name <video>
  --words src/data/<video>_words.json --json out/qa/life/<video>_life.json`. Read the DEAD, LOW and TOO BUSY rows, open
  the worst hold it names and LOOK. The opposite fault is as bad: nothing twitchy, nothing busy, a few clear moves with
  rests between. The score is a warning. The picture decides. DONE in the checklist only means the check was run.
Still OFF and why: docs/decisions/PENDING_SWITCHES.md (top) and docs/RULES_CURRENT.md ("Added 2026-12-25 (life stage 2)").

## Mouths on the sound and true motion (stage 3, 2026-12-25): three duties in every NEW Christian video
1. A person whose own words are heard: `says={makePhonemeMouth(...)}` from a sound track made by
   `tools/mouth_track.py`. Never a mouth from caption times. The line holds the whole quote. (face-acting, "The mouth on
   the sound"; checklist steps D3M and E2M.)
2. A quote that is heard while its speaker is in the picture and the mouth is not covered: the mouth moves. The check
   lists these as LOOK rows (Cana 0:16, "They have no wine", was one).
3. Anything that falls, is thrown, pushed, poured, and anyone who sits or gets up by the scene's own numbers: `TrueMotion.ts`,
   and a `PhysMark` on each thing, never a typed time or a bare ease curve. (animation-physics, "True motion"; checklist steps D3P and E2X.)
Nothing here comes by itself with `<LampstandStyle people="2027">`: it is all per line or per shot, also the slower kneel.
Nothing is proven to hold viewers; it removes moments that looked cheap.

## Many ways to show one line (stage 4, 2026-12-25): the picture bank, opt-in
At the plan, before scene code, for every beat: `python tools/picture_pick.py for "<the line>" --video <video>`, then
`- PIC: <id>` (or `- PIC: literal`) in the beat, then `python tools/picture_pick.py check docs/<video>/beats.md`.
Full rule: skill creative-visuals, "The picture bank and the picker". The literal picture stays first. Humour only on ordinary
people, animals and props, in a beat that says `TONE: light` and `holy: none`.

## The camera plan (stage 5, 2026-12-25): opt-in, for every NEW Christian video
At the plan, before scene code: for every shot ask the WHEN table (`python tools/camera_pick.py for "<the beat>"`), write
the pick and YOUR reason in `docs/<video>/camera_plan.json`, and pass `python tools/camera_pick.py check <video>`
(checklist B3W). Build the moves with the recipes of `src/engine/camera/Recipes.ts` and read each recipe's own check.
On the draft run `npx tsx tools/qa_camera_draft.ts --video <video> --comp <Comp>` (checklist E2C) and look at the clip.
A beat with only "he", "she" or "a man" counts as holy until the row says `"holy": "none"`: write who is there in every row. A finished video has no camera plan
and both steps print "not used". Full text: skill shot-design, "The WHEN table and the recipes".

## Backgrounds, objects and object physics (stage 6, 2026-12-26): opt-in, for every NEW Christian video
Finished videos use none of it. Full rows: `docs/RULES_CURRENT.md`, "Added 2026-12-25 (stage 6)".
- **Water that pours:** `pourAt` + `fillAt` (`src/engine/physics/WorldMotion.ts`) with `PourArt`, `SplashArt`, `LiquidTop`
  (`src/engine/world/WorldFx.tsx`). MEASURE the lip of the tipped thing on a full-size still first: the kit draws a held
  thing at the place the hand was SOLVED to, not at the planned point.
- **Fire:** `fireTongues` + `RisingFire`, smoke `smokeAt` + `SmokeArt`. A lamp: `lampFlameAt` + `LampFlame` (2D) or
  `FlamePoint` (3D). Where the fire's foot is seen, say `fuel="logs"` (logs and coals):
  alone it read as "a flat cut-out". A man who shields himself from it must TURN AWAY and bend: a raised open hand read as "hello".
- **A thing set down, a thing that hangs:** `setDownAt` + `ContactShade`, `swingAt` + `Hang`.
  Check: `npx tsx src/engine/physics/qa_worldmotion.ts`. A fall, a throw, a heavy lift stay with `TrueMotion.ts` (stage 3).
- **A lamp in a niche, window light on a floor, surfaces 2 cm apart:** `nicheOpening` + `DeepNiche` (lit only),
  `LightPatch`, `APART` (`src/engine/sets/KitWorld.tsx`).
- **Period pieces:** `head: 'persianCrown'` for a king of Persia. `'babylonCap'` and `'featherBand'` stay OFF until the owner has
  seen them. Kit cards `roundShield`, `bronzeCap`,
  `drinkingBowl`. Cards with sources and traps: object-truth, `references/OBJECT_CARDS.md`, section I.
- **The check:** checklist step E2W, `python tools/qa_world.py check ...` (frame-critic, "The world check"). Step D3W names
  the pieces.
- Six worked shots to copy from: `src/sheets/stage6/WorldStage6.tsx` (places: `Stage6Place.tsx`); the was / now sheets:
  `out/characters/stage6/sheets/`. HONEST: no fresh viewer passed any of the six,
  and beside the old shots they were the better picture in only 3 of 6. Copy the pieces, not the bare rooms.

---
#### Turned views (stage 7, 2026-12-26): a person seen from the side, at three quarters, from behind
The owner said yes on 2026-12-26: "for this you have my yes to build or use turned views". For NEW videos only, inside
`<LampstandStyle people="2027">`. A person without the word below draws exactly as before. Finished videos never get it.

**Ask in one word, on `<LampRig>`:** `turned="right"` or `turned={30}`.
Words: `front` (0), `threeQuarterRight` (34), `right` (90, the side, the face toward the picture's right), `awayRight` (138),
`away` (180, from behind), and the same four to the left. A number is degrees; a minus sign means to the left.
`turnedHead=` turns the head alone (it stays within 75 degrees of the body): a look over the shoulder, or a head that leads a turn.
Never together with `flip`, `back`, `turn`, `yaw` or `bodyYaw` on the same person, and never outside `people="2027"`: the
rig prints a warning (`turned=...`) in the render log. Read the log. A word or number it cannot read draws the FRONT view
and warns.

**Two people who talk:** one `turned={34}`, the other `turned={-34}`, so they turn toward each other and we still see both
faces whole. Not more than 38: past that the far eye is no longer drawn. Turn them from the first frame, or turn
them through 9 to 14 degrees without a stop.
Leave `turnedHead` out here, or keep it within 4 degrees of the body: a head that turns further lands in the weak range.
The speaker's mouth still moves with `says=`. Hands still follow `hands=`.

**A walker** (he faces the way he goes, by himself):
- across the picture: `routeAt(route, t, {sideYaw: 90})`, then `locoRig(f, {scale, groundY, originX, turned: true})`
- in depth, toward the lens or away: `locoRig(f, {place, turned: true})`
- in a 3D set with a camera that follows: `followWalker({... turned: true})`; the angle a person is seen at:
  `turnedFor(cam, place, wayHeFaces)` (`src/engine/camera/Recipes.ts`).

**Which angles to choose** (looked at on seven people; details and pictures in
`docs/research/CHARACTERS_2026-12/07_TURN_REPORT.md`):

| Angle | Use |
|---|---|
| 0 to 38 | USE. Both eyes are there. The range for people who talk. Christ: 0 to 30. Do not rest at 9 to 14: an arm is half-way behind the body and a mantle is half-way in. |
| 40 to 70 | WEAK. One eye is left, the far edge of hair, veil, head cloth or a full beard is ragged, on Christ a red sliver shows above the mantle (56 to 69). A person turns THROUGH it. Never hold it. |
| 75 to 100 (the side) | USE for a walk across the picture and for a short held look. With a veil or a head cloth only to about 95: past that the cloth cuts the eye. |
| 105 to 135 | WEAK. A strip of cheek with no eye. Pass through it, never hold it. |
| 140 to 180 (from behind) | USE for a walk away and an over-the-shoulder shot. Keep it short. Do not rest at 152 to 158: a hand is half-way round the body. |
| a braid | only 0 to 38 and 115 to 180. Between them the braid is missing, a stub or a thread. |
| a bald man with white hair | not first seen from behind: the white hair can read as a mask or a beard. Show his face first. |

**Do NOT turn yet:** a person in modern clothes, a kilt, armour, a bishop's or priest's vestments, a chlamys, a sheepskin,
an imperial robe or a loincloth (`solidCan` in `src/characters/SolidBody.tsx` says no: they fall back to the old narrow
body). A thing held in TWO hands (it stays at its front place). A staff or a cup in one hand works at three quarters; a cup arm
can still read as a stump, so look. Never `armsBehind=` on a turned person (the old stump arms are drawn). Praying,
pointing and arms raised do not read from the side: do them at the front or at up to 38 degrees, and look.

**Holy figures.** The reverence guard is unchanged. Christ is known at every angle by His design (long centre-parted
hair, full beard, dark red chiton, blue himation); no halo, no ring. Hold Him at the front, turned up to 30 degrees,
or from behind. His profile is for a short look only (His long hair lies on the nape and the back as one mass with the head; a fresh
viewer still saw a step where it leaves the skull). Never spin a holy
figure for effect: a turn has a reason and takes its time.

**How good it is, measured.** Fresh AI viewers picked the new drawing over the first turned body in 9 of 9 pairs of the
independent review (three of them narrowly) and read the direction right in every still. They still named a fault in
every single still (0 of 20 clean), the shoulder, the sleeve or the arm in 18 of 20, and they used the words doll or puppet
in 8 of 20 (in the ten stills of the final drawing: 8 and 2).
The owner's rule is that no body part may look like a puppet's. So: a medium or wide shot, a short time, a person who
moves or talks. A close, long look at a main person stays at the front. No real viewer and no real video has tested it.

**Check it.** `npx tsx src/characters/qa_turn.ts` (the drawing's own rules, 17 checks). On a one-shot clip:
`python tools/qa_turn_frames.py <clip.mp4>` names a frame where the drawing jumps (no cuts, 10 frames or more; it
also names a fast honest move, so look at the frame).
The rig audit (`node tools/qa_rig.mjs`) warns WALK-WAY when a turned body moves against the way it faces.
Then LOOK: the ear, the beard, the far arm, both thumbs, both feet (the people card).
