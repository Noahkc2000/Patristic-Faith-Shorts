# ULTRA UPGRADE PROMPT — Christian channel (Lampstand), 2026-12-18

**For the owner (plain words):**
- Copy everything between `=== PROMPT START ===` and `=== PROMPT END ===` into a new Claude chat that is opened on this
  project folder.
- It is one big job split into 35 separate tasks. Claude does them one at a time and saves after each one.
- If a chat gets too long, open a new chat and paste the same prompt again. Claude reads its progress file and carries on
  from the next task. You can also paste Parts 1–6 plus ONE task card if you want a chat to do only that task.
- It was written after reading last night's and this morning's upgrades (the seven "Mastery" commits, the pro-animation
  upgrade, Goliath v3 → v3.3, the banner). It builds on them. It does not repeat them.

---

=== PROMPT START ===

# PART 1 — What this job is

You are taking over as the animation director, technical animator, rigging engineer, cinematographer, sound designer,
story editor and quality lead for my Christian YouTube Shorts channel (Lampstand / "Apostolic Faith Animated"). The videos
are drawn in code: Remotion 4, React, 1080×1920, 30 fps, 2D storybook rig characters standing inside stylized toon and
painted 3D sets.

Over the last two days this repo gained a very large set of upgrades. Most of them are engines and research. They are
good, but several are not yet connected to the rig, not used by default in new videos, or were only tested on a QA sheet.
Your job is the next level up: **research hard, build what is still missing, connect everything, and prove it in real
video frames**, until these videos look like the work of a studio with a few hundred thousand subscribers.

This is a long job. Expect it to take many hours across several chats. That is intended. Depth matters more than speed.
I would rather have ten tasks finished properly, checked by eye and saved, than thirty-five half done.

I am a beginner. Explain what you are doing in plain, simple sentences. Do not ask me about a fix when an existing rule
already tells you the answer. Do ask me, in one batch, about anything that changes a character's LOOK, costs money, needs
me to sign in somewhere, or publishes something.

Scope: the **Christian channel**. Shared tools (`src/fx/`, the QA tools, the Person rig) may gain new options, but their
default output must never change. Do not apply Christian-channel rules to the Jobs channel or to Hard to Fathom, and do
not touch those channels' code except where a shared tool gains an opt-in.

# PART 2 — What I want (my vision, in my words)

- "I want viewers to feel they stepped into my video for a moment and become somewhat fixated and immersed in it" by
  "the neat realism of my animations in my signature look as it is now". Not "some cheap 2d animated channel".
- The signature look stays: thick-ink storybook characters, stylized sets. Realism means believable **motion, proportion,
  detail, light and sound** inside that look. Never photoreal. Never a new art style.
- People must "move how people move": arms, hands, fingers, shoulders, weight, walking, sitting, kneeling, carrying,
  reacting, listening. Seen from the viewer's side. Never awkward.
- Faces that act muscle by muscle, and that fit the moment. Holy figures always reverent.
- Every object, garment, building, plant and animal is the real thing for its time and place, built the way it is really
  built, and held the way it is really held.
- Places feel lived in, with the right amount of life for the place and hour. Quiet when the moment is quiet.
- Camera work that means something on every move and sets the channel apart.
- Sound that puts the viewer in the place while every word of the narrator stays clear on a phone.
- Scripts that are true, clear to a first-time viewer, entertaining, and built so the viewer works the answer out with
  us. The message must land. Clarity ranks with honesty and reverence, above engagement.
- Retention: "stayed to watch" as close to 80 % as is honestly achievable, and viewers who stay to the last line.
  Measured so far: Joseph 70.3 %, War 64.5 %, Canon 64.0 %, Prayer 63.3 %, Forgive 50 % → 59.1 % after the re-cut. No
  source can promise a number. Our own curves decide.
- A channel that can become a living: series, long-form later, sponsor-grade accuracy, safely inside YouTube's rules.

# PART 3 — Your first hour (do this before any building)

1. `git pull --rebase` on `main`. If the working tree is dirty, do not discard anything: `assets/LICENSES_polyhaven.txt`,
   `package-lock.json` and `voiceover/scripts/christian_war.txt` are mine and stay as they are. Never rewrite or re-sign my
   commits. Never force-push.
2. Read these, in this order. Read them fully; they are the state of the art in this repo.
   - `CLAUDE.md` (all of it) and `docs/RULES_CURRENT.md` (which rule wins where old rules disagree).
   - `.claude/skills/channel-vision/SKILL.md` — my vision and the immersion pass.
   - `docs/research/2026-12-18_UPGRADE/00_MASTER_GUIDE.md`, then the "next steps" and "honest limits" sections of
     `01_BODY_MOTION.md`, `02_FACE.md`, `03_SECONDARY_PHYSICS.md`, `04_CAMERA.md`, `05_BIBLICAL_ACCURACY.md`.
   - `docs/research/MASTERY_2026-12/00_WORKSTREAM_RULES.md`, then `01_HANDS.md` … `06_CINEMATOGRAPHY.md`, with care for
     their "not done yet" sections.
   - `docs/assessment/2026-12-16_PRO_CHANNEL_AUDIT.md` and `docs/research/TOP_TIER_ROADMAP.md`.
   - `docs/research/RETENTION_MAX_RESEARCH.md`, `docs/assessment/2026-12-14_WINNERS_ANALYSIS.md`, `docs/opener_log.md`,
     `docs/variation_log.md`.
   - `.claude/skills/apostolic-shorts/LESSONS.md` — every correction I have made, video by video. Read the Goliath v2,
     v3.1, v3.2 and v3.3 entries twice: they show what still went wrong AFTER all the new engines were switched on.
   - `docs/VIDEO_PIPELINE.md` — which skill and tool is used at which stage.
3. Look at the work, do not only read about it. Render and open at full size (Read tool) a still from each QA
   composition: `HandMasteryTest`, `ArmRealismTest`, `MannerismTest`, `FaceMasterySheet`, `LivingWorldTest`,
   `SoundPlannerTest`, `CinematographyTest`, `MotionUpgradeTest`, `FaceUpgradeTest`, `SecondaryPhysicsTest`,
   `CameraUpgradeTest`, `WalkStrideTest`. Then make a 1-fps contact sheet and twelve full-size frames of the newest
   Goliath v3.3 final (`out/goliath/goliath_v3_final.mp4`, composition `GoliathVideoV3`; the earlier versions are in git:
   v3 = commit `0550cef`, v3.1 = `e75b9ee`, v3.2 = `618a05c`, v3.3 = `3211799`). Write down honestly what still looks
   cheap, stiff, wrong or empty.
4. Create the folder `docs/research/ULTRA_2026-12/` and in it `PROGRESS.md`: the list of the 35 tasks below with a status
   (todo / doing / done / blocked), the date, the commit, and one line of what was learned. Update it after every task.
   If `PROGRESS.md` already exists, you are resuming: read it and continue with the next task that is not done.

# PART 4 — Where things stand (my other chat's review today; verify each point yourself)

**Built and working as opt-in layers:** true hands (`handModel:'true'`, `hands:'defined'`), real arms and mannerisms
(`arms:'real'`, `Mannerisms.ts`, `BodyTiming.ts`), inertial pose blending (`life.poseBlend:'inertial'`), distance-matched
walking (`planWalk`/`walkAt`, `life.feet`, `life.robeStride`), balance and gestures (`src/engine/motion/`), FACS-style
faces (`AUFace.ts`, `makeFaceLife`, 26 Bible emotions, coarticulated lip sync), secondary physics (`src/engine/secondary/`:
wind, cloth strips, hair clumps, foot lock, prop coupling, contact solver, impact kit, animal secondary), cameras
(`src/engine/camera/`: lens, operator, shot presets, moves, rigs, continuity, camera language cards), living worlds
(`src/engine/world/`: density planner, extras, period town, premium water), world sound (`src/engine/sound/`,
`planSound`), era lore (`src/lore/05–09`, `eraPresets.ts`), pro look, pro VFX, creative visuals, the retention tools
(`hook_scorecard.py`, `qa_script.py`, `qa_claims.py`, `plan_variation.py`) and the automatic QA hooks.

**Still open — this is your work list's backbone:**
- The rig is still a front-drawn puppet. The face "turns" by sliding features; there are no drawn 3/4, profile or back
  views that swap by angle. This is named everywhere as the largest character-quality step (roadmap B1, guide R5).
- No hip/shoulder split, no torso twist, no real legs or knees under clothes except the short-tunic kneel, no corrective
  shapes for bent sleeves and bowing robes (guide R4, R6; body patches P5, P6, P8, P9).
- Face plumbing is unfinished: no single `faceLife` prop on `CharacterRig`, blinks not driven by `performance`, per-eye
  look split, tears/sweat/flush still outside the AU system, no per-character teeth, the new skin lines were reviewed
  mostly front-on (face patches P1–P3, P5–P9).
- Hands: two-hand contact (clasped hands, a handshake, two hands on one object) is still placed by hand; small-size
  grips are hard to read; the blessing hand reads as "two fingers up" when small.
- Goliath v3.1–v3.3 still needed me to point out a crooked free arm, a spear across a face, a hand visible through a
  shield, a prop that read as a face, arms and objects showing through other objects. **The checks did not catch these.**
  Nothing in the QA suite detects one drawn thing wrongly passing through or in front of another.
- Tooling gaps: `qa_continuity`, `auditWalk`, `auditGestures` and `measureSkate` are not inside `tools/qa_all.py`; shot
  plans are not always written as `docs/<video>/shots.json`; five spring implementations and three shake systems still
  exist; depth of field is per layer, not from the lens; there is no `Walkers3D` adapter for 3D sets.
- Missing art assets (run `missingAssets()` in `src/lore/eraPresets.ts`): a child rig, a women's looks pack, a camel, a
  lion, Noah's Ark at Genesis proportions, Solomon's Temple, a Roman grain ship, a prison set, Philistine / Assyrian /
  Babylonian / Egyptian / Persian kits, the Tabernacle, a vision register for Revelation.
- Roadmap items never built: an adult face option (B2), a 30-pose story library with silhouette tests (B3), character
  design bibles (B5), a crowd generator (B6), a per-act colour script with a hue-variety check (D1), a 40-piece period
  prop kit (D2), nine hero sets with saved cameras (D4), in-picture text size check (H1), one designed verse card (H2),
  a diagram kit (H3), an automatic analytics pull (J1), series templates (K1), long-form from Shorts (L1).
- The opt-in switches have multiplied (`hairReal`, `roundShoulders`, `elbowsAtSides`, `withCleanBeard`,
  `eyeTurn:'physical'`, `turnMode`, `hands:'defined'`, `handModel:'true'`, `arms:'real'`, `poseBlend`, `kneelLegs`,
  `feetHidden`, and more). A new video can easily forget one. There may be no single place that turns on everything I
  have approved.
- 36 skills and a very long `CLAUDE.md` with old rules that newer rules override. Finding the current rule costs time
  and invites mistakes.

# PART 5 — My repeat corrections (these must become automatic)

I have corrected the same kinds of mistakes many times. Treat this list as the definition of "cheap" and "wrong". Every
item should end up either impossible by construction, or caught by a check before I ever see the draft.

1. **Arms**: elbows bent the wrong way, folded into the stomach, flared like wings, "chicken wings", crossed forearms,
   twin identical arms, a crooked free arm, an arm too long in a close-up, a raised arm hidden under a headcloth.
2. **Hands**: mittens, hands too big, the back of the hand shown where the palm should show (or the reverse), fists
   floating in a close-up with no owner, an empty hand in a holding pose, a hand through a book cover, a grip whose
   fingers lie along the shaft instead of wrapping over it, both hands crossing on a desk.
3. **Through and in front**: anything passing through anything — arms through tables, a spear across a face, a hand
   through a shield, legs visible under water, hair or cloth through a body, props inside surfaces, a beard under an arm
   that should be over it, things floating instead of resting, feet off the floor.
4. **Faces**: a smile where none belongs (above all on Christ, the dead, the troubled), creepy lifted lower lids, sinister
   lowered inner brows on good people, a childish face on an adult, an expression that does not fit the weight of the
   moment, a mouth that moves on someone else's line, two men with the same face, sparkling eyes on Christ.
5. **Hair and beards**: box hair, helmet hair, "ponytail" back hair, a moustache you cannot tell from the face, a head
   covering that sits ON the forehead instead of wrapping the skull.
6. **Movement**: walking backwards, sliding feet, rocking, a whole figure tilted as one sprite, a throw with no wind-up
   or follow-through, a fall with no weight, people frozen while someone talks, extras in step.
7. **Places**: buildings floating or with no base, pillars running off the bottom of the frame, empty walls and empty
   floors, two times of day in one room, pyramid mountains, "broccoli" trees, leaves floating beside a tree, cartoon
   water, boats sitting on top of the water, a market with no people, a tomb with built walls.
8. **Accuracy**: quills instead of reed pens, a lamp flame in the middle of the lamp, the wrong era's dress, modern
   clothes on ancient people, an icon-age saint cast at the wrong age, Greek text where English was needed, anything
   that reads as a halo or a disc behind a holy head.
9. **Pictures that confuse**: a symbol only students would know, a shape that reads as something else at phone size, a
   picture that does not show the line being spoken, seven labels at once, text too small or cut off, a caption on a
   face, a key prop under YouTube's title or buttons.
10. **Story**: a step with no "why", a hook question never plainly answered, a bare "it" or "they", an ending that sits
    there, a hook whose first picture is a stranger in a dim room.
11. **Sound**: a bass thud on a zoom, anything but the voice under the hook line, digital silence, a rushed or glitchy
    line, a stretched voice.

# PART 6 — How to work

**One task at a time, each done completely.** The 35 tasks in Part 7 are separate on purpose. For each task:
1. Put it on your task list as its own item and mark it in `PROGRESS.md`.
2. **Research first.** Use real sources and read them, not just the search snippet: anatomy and biomechanics papers,
   animation books and talks, film craft, archaeology. Prefer measured numbers to opinions. Write a report
   `docs/research/ULTRA_2026-12/NN_<topic>.md` with the sources (title + link), the numbers, and the decisions. Say
   plainly when the evidence is weak. Check today's documentation for any library or API before relying on memory
   (Remotion is pinned at 4.0.547 with React 18, three 0.169, @react-three/fiber 8).
3. **Build.** New code under `src/engine/…` (or the folder the task names). Pure functions of time: no `Math.random()`,
   no linear easing on bodies or faces, no state carried from one frame to the next. Remotion renders frames out of
   order and in parallel, so every simulation must be computed from the frame number alone or baked to a file first.
4. **Opt-in, always.** A new prop, style field, preset or component. Defaults render pixel-identical. Prove it: render
   a still of two finished compositions before and after, and compare them (mean and max difference must be 0). Name
   the frames you compared.
5. **Verify by eye.** Build or extend a QA composition, register it in `src/Root.tsx`, render full-size stills into a
   NEW folder under `out/ultra/<task>/`, open them, and look. Then look again at phone size (270×480). Fix and
   re-render until it is right. Never report something as working that you have not looked at.
6. **Prove it in a real scene.** A QA sheet is not enough. Apply the result to at least one real shot from a finished
   video (Goliath v3.3 is the reference) and save a before/after pair in `out/ultra/<task>/proof/`.
7. **Teach it.** Put the rules Claude must follow in the matching skill (a new reference file in an existing skill is
   better than a new skill). Update `docs/VIDEO_PIPELINE.md` and `.claude/hooks/skill_router.py` when a stage changes.
   Add a line to `CLAUDE.md` only for a rule that must apply to every video.
8. **Check and save.** `npx tsc --noEmit -p .` (no new errors in files you touched), the code-check hook clean, then
   commit and push to `main` (pull --rebase first) with a message that says what was built. One commit per task.
9. **Report to me in plain words:** what you learned, what you built, what a scene writes to use it, what you looked
   at, what is still not good, and what you need from me.

**Splitting and parallel work.** Research for different tasks can run in parallel in subagents. Code that touches the
shared rig files (`src/characters/Person.tsx`, `src/engine/CharacterRig.tsx`, `src/engine/FacialActingController.tsx`,
`src/Root.tsx`) has one writer at a time. Give each subagent a complete brief: the goal, the files, what is already
ruled out, and what "done" looks like. Check a subagent's result yourself before you build on it.

**Look changes need my eyes.** Anything that changes how a character looks (turnaround views, an adult face, new
proportions, a new walk, new hair) gets a sample sheet: old beside new, at full size and at phone size, on Christ, one
bearded saint, one woman and one ordinary man. Send it and carry on with the next task while I look. Do not make it the
standard for new videos until I say yes.

**Reverence wins over every visual idea.** Christ, the Theotokos, saints and angels: the `holy` guard everywhere, no
squash and stretch, no goofy or frightened faces, no halos or discs behind heads, no whip, punch-in, dutch angle or
dolly-zoom on them, no gore anywhere, no sub-bass thuds. Witnesses react first.

**Honesty.** If a test fails, say so and show it. If a source does not support a claim, do not make the claim. If
something cannot be done well in this rig, say what the limit is and what would remove it.

**This machine.** Windows 11, Git Bash, 16 GB RAM, GTX 1050 Ti (4 GB). 3D comps need `--gl=angle`. Prefix Python with
`export PATH="$PWD/.pyshim:$PATH" PYTHONIOENCODING=utf-8 PYTHONUTF8=1`. The project is inside OneDrive: keep large
renders and sound libraries out of it and out of git (`C:\Users\user\SFX_Library`, `../afa-sfx-private`). The repo is
public: never commit raw sound files, keys or my private numbers beyond what the logs already hold.

**Downloads and licences.** Free code and data may be used when the licence allows commercial use (MIT, BSD, Apache,
CC0, CC BY with credit). Put each in its own new folder, record it in `LICENSES.md`. Nothing non-commercial, ripped or
pirated. Do not download other channels' videos. Study their craft; never copy their characters, art or branding.

**What "done" means for the whole job:** a new video built with one switch looks clearly better than Goliath v3.3 in a
side-by-side, none of the Part 5 mistakes reach me, and every check that could have caught one now exists.

# PART 7 — The 35 tasks

Each card gives the goal, why it matters here, what to research, what to build, and when it is done. Research further
than the card says whenever you find a better lead. The order to do them in is in Part 8.

## Group A — See clearly before building

### T01 · Baseline and gap ledger
**Goal:** an honest, measured picture of where the videos stand today.
**Do:** for each finished Christian video, list which opt-in layers it actually uses. List every engine, kit and tool
built in the last two weeks and mark it USED IN A VIDEO / ONLY ON A QA SHEET / NEVER CALLED. List rules that contradict
each other. Score the newest final against the pro-look 12-point rubric, the frame-critic rubric and the "cheap tells"
in channel-vision §4.
**Done when:** `docs/research/ULTRA_2026-12/01_BASELINE.md` exists with the tables and twelve annotated frames, and the
unused-tool list has an owner task for each item (wire it in, or retire it).

### T02 · Benchmark against the best 2D work
**Goal:** know exactly what separates us from top-tier 2D, in things that can be measured and built.
**Research:** published process material and craft breakdowns for Kurzgesagt, BibleProject, TED-Ed, Cartoon Saloon,
Klaus (SPA Studios light and shadow), Arcane (Fortiche), Spider-Verse, Studio Ghibli layouts, Primal and Samurai Jack
(Tartakovsky staging), and the strongest animated Shorts channels in any niche. Books: Williams *The Animator's Survival
Kit*, Thomas & Johnston *The Illusion of Life*, Goldberg *Character Animation Crash Course*, Stanchfield *Drawn to Life*,
Hooks *Acting for Animators*, Block *The Visual Story*, Mateu-Mestre *Framed Ink*, Gurney *Color and Light*, Bacher
*Dream Worlds*. Rig tools: how Moho (smart bones, switch layers), Toon Boom Harmony (master controllers, deformers),
Spine (meshes, skins, IK constraints) and Live2D (parameter-driven turns) get depth out of 2D puppets.
**Build:** a scorecard of 40–60 measurable traits (drawn views per character, poses per minute, percentage of shots with
a foreground layer, hue families per video, average shot length, moving-hold rate, cast-shadow presence, text items per
frame, and so on) with our value, the top-tier value, and the task below that closes the gap.
**Done when:** the scorecard exists and every later task card has been adjusted for anything it revealed.

### T03 · The owner's-eye checklist
**Goal:** turn every correction I have ever made into a check that runs without me.
**Do:** read the whole Corrections log in `CLAUDE.md` and all of `LESSONS.md`. Group every correction (Part 5 is the
summary). For each one decide: (a) make it impossible in the rig, (b) detect it in code before render, (c) detect it in
the rendered picture, or (d) a by-eye item on a short review sheet. Write a new file
`.claude/skills/frame-critic/references/OWNER_EYE_CHECKLIST.md` (the `references` folder does not exist yet) in plain
words, with a picture example where it helps.
**Done when:** every correction is mapped to a/b/c/d, and the list of detectors to build is handed to T09 and T31.

### T04 · One switch for everything approved
**Goal:** a new video cannot forget an approved upgrade.
**Build:** one exported preset (for example `LAMPSTAND_STYLE` plus a `<LampstandScene>` wrapper) that turns on every
opt-in I have approved, with a dated list of what is in it and what is waiting for my approval. A lint in
`.claude/hooks/code_check.py` that warns when a new Christian scenes file renders a `Person` outside it.
**Done when:** a blank test scene written with only the wrapper shows true defined hands, real arms, round shoulders,
real hair, clean beards, physical eye turn, inertial blending, the face engines and the pro look together, and old
videos are pixel-identical.

## Group B — The characters (the largest visual gap)

### T05 · True turnaround views
**Goal:** characters that really turn: front, 3/4, profile, 3/4 back and back, for head and body.
**Research:** head construction at each angle (Loomis, Hampton, Bridgman), how the far eye, nose, mouth, jaw, ear and
hairline move and foreshorten; how Moho, Harmony and Spine swap and blend views without a pop; how costume layers
(headcloth, mantle, himation, omophorion, beard) are drawn in each view.
**Build:** drawn views for the head and torso, selected by turn angle with a short blend, for Christ, one bearded man,
one clean-shaven man, one woman and the generic extra first; then a method that lets any Look get its views cheaply.
Eyes, brows, mouth and AU face working in every view. Hair and beards in every view.
**Done when:** a turnaround sheet at 0°, 30°, 60°, 90°, 135°, 180° reads as one consistent person for each of the five;
a slow 180° turn has no pop frame; a profile speaker's lip sync reads; I have approved the sample sheet.

### T06 · A body that bends like a body
**Goal:** hips and shoulders that tilt apart, a spine that twists and bends, knees and legs that exist under clothes,
necks, and cloth that folds where the body bends.
**Research:** contrapposto, the line of action, spine ranges by region, pelvis motion in gait and in sitting, how robes
and tunics break over a knee, a hip and an elbow (drapery folds: pipe, zigzag, spiral, half-lock, diaper, drop).
**Build:** opt-in `hipTilt`, `shoulderTilt`, torso twist and bend; a legs mode for every garment length; corrective
shapes for the elbow, shoulder, hip and knee; real seated, kneeling, crouching, lying, prostrate and reclining
(Last Supper) bodies instead of clipped standing ones.
**Done when:** a QA sheet of twelve poses passes a silhouette test (filled black, still readable), and a weight shift
visibly starts in the pelvis with the shoulders answering.

### T07 · Proportions and an adult face option
**Goal:** characters that read as adults in serious stories without losing the storybook charm.
**Research:** how proportion and shape language signal age and weight in stylized design (Cartoon Saloon, Klaus,
BibleProject); the features that make a face read young or old.
**Build:** opt-in proportion presets (head-to-body ratio, limb thickness, shoulder width, hand and foot size all scaled
together and measured, 400 rig units = 1 m), and an opt-in adult face (smaller eyes, no blush, longer face, defined nose
and jaw shadow). Keep the storybook eye style I chose.
**Done when:** I have a comparison sheet and have picked. Nothing changes for old videos.

### T08 · A full cast for any story
**Goal:** any person a script names or implies can be cast correctly on the first try.
**Build:** a child rig (about 5 heads tall) for several ages; a women's looks pack across eras; elders; body types;
distinct seeded faces so no two men share one; a casting helper that takes era, class, age, sex and role and returns a
correct Look; a design bible sheet for each recurring figure (views, expressions, hands, colours, age at each scene).
New people for new stories, not the same five faces reused.
**Research:** `src/lore/01`, `06`, `09`, the CASTING_PROTOCOL, and fresh sources for anything marked B or C.
**Done when:** `missingAssets()` no longer lists the child rig or the women's pack, and a sheet of twenty generated
extras for three different eras shows twenty clearly different, correctly dressed people.

### T09 · Arms that cannot go wrong, and a clip detector
**Goal:** the arm mistakes in Part 5 become impossible, and anything passing through anything is caught before I see it.
**Research:** shoulder girdle mechanics (scapulohumeral rhythm), natural elbow pole direction for every hand position,
comfortable versus strained ranges, how 2D rigs solve arm twist and foreshortening toward the camera.
**Build:** (1) a solver that takes "what the hand is doing" and returns a natural shoulder, elbow, forearm twist and
palm facing, with the two arms never mirrored; it refuses or repairs any target that puts the elbow in the torso or the
forearm across the face. (2) `tools/qa_clip.ts`: from the scene's own geometry, per frame, report limbs and props that
cross faces, pass through bodies or surfaces, float above their support, or are drawn on the wrong side of another
object. (3) A picture-based fallback for 3D sets. (4) Run both inside `qa_all.py`.
**Done when:** the detector, run on Goliath v3 as it was before my fixes (check out commit `0550cef` in a separate git
worktree; do not move `main`), finds the crooked arm, the spear across the face and the hand through the shield; and it
is quiet on v3.3.

### T10 · Hands, round two
**Goal:** hands that are right at every size and in every job.
**Build:** two-hand contact solved, not placed (clasped, folded, a handshake, hand on wrist, two hands on a staff, a
jar, a scroll, a net, a baby); a grip library keyed by object shape and size; hands that read at full-body size (the
simplification rules for small hands); hands in the new turnaround views; the blessing hand readable small; a finger
counter that runs on rendered frames.
**Research:** hand anatomy and grip taxonomies (power, precision, hook, lateral), Bridgman's hand drawing, how animators
simplify hands at distance.
**Done when:** a sheet of thirty hand jobs at close, medium and full-body size has no mitten, no wrong palm, no finger
along a shaft, and the counter agrees.

### T11 · Faces, round two
**Goal:** finish the face system and make it the default path.
**Build:** the open patches from `02_FACE.md` and `03_FACES.md`: one `faceLife` prop on `CharacterRig`; blinks driven by
the performance; per-eye look; a continuous mouth that keeps its emotion while speaking; tears, wet eyes, sweat and
flush as part of the same timing system; teeth per character; all skin lines correct in 3/4 and profile; ageing lines
by age; micro-expressions that flicker before a controlled face. A table that maps story beats to performances (doubt
turning to belief, grief held back, fear of God, recognition, shame, relief) with timing.
**Research:** FACS (Ekman & Friesen), blink and gaze studies already cited in the reports, how top character animators
phrase a thought change (the "thinking" beat before the expression).
**Done when:** a 10-second two-person conversation test, watched at full speed and at phone size, has a speaker and a
listener who both seem alive, and `qa_face.ts` passes with the new checks added.

### T12 · Clothing, hair and beards that behave
**Goal:** robes, sleeves, mantles, veils, sashes, hair and beards that hang, swing, fold and settle like the real
material.
**Research:** position-based dynamics for cloth and hair, fabric weights (linen, wool, heavy wool), how period garments
were cut and worn, how hair is drawn in clumps with follow-through.
**Build:** drive every garment and hair piece from the existing `secondary/` sims by default in the Lampstand preset;
sleeves that follow the arm with lag; a mantle that slides on the shoulder; a veil in wind; wet cloth; hair and beard in
every turnaround view; fold lines that appear where the body bends (with T06).
**Done when:** a walk, a turn, a kneel and a gust of wind each show cloth and hair arriving late and settling, with no
cloth through a limb and no hem through the floor.

## Group C — Movement

### T13 · A complete locomotion suite
**Goal:** every way a person gets from A to B, looking real.
**Research:** gait biomechanics (step length and cadence by speed, age and load), CMU motion capture data, Williams'
walk and run chapters, turning and gait initiation studies.
**Build:** walks by mood and age, runs, a turn while walking, starting and stopping, backing away, stairs up and down,
slopes, rough ground, carrying loads, leading someone, crowd flow; sit down and stand up, kneel and rise, lie down and
get up, mount and dismount a donkey. All distance-matched, feet locked, robe opening over the stride. Get my approval
of the new step length (guide R1).
**Done when:** a side-view and a 3/4-view test of each has zero foot skate (`measureSkate`), reads as the right mood
with the face hidden, and `auditWalk` runs inside `qa_all.py`.

### T14 · Acting: story poses and one hero moment per video
**Goal:** bodies that act, and one moment per video people rewatch.
**Research:** staging and silhouette, moving holds, timing and spacing, anticipation and settle; acting choices from
thought (Hooks); how reference footage is used.
**Build:** a library of at least thirty story poses and transitions (embrace, fall to the knees, turn and look back,
recoil, shield the eyes, tear a garment, lift a child, point in accusation, pray in several postures, wash feet, anoint,
lay on hands, carry a cross-beam) each with a silhouette test and holy variants; a "hero animation" recipe with
reference capture (`/act-it-out`), breakdowns, arcs, overlap and sound.
**Done when:** the library sheet passes silhouettes, and one hero moment rebuilt in a real scene is clearly better in a
before/after clip.

### T15 · People touching people and things
**Goal:** contact that is solved, with weight.
**Build:** on top of `ContactSolver` and `PropCoupling`: hand-overs, embraces, leading the blind, lifting someone up,
supporting a body, two people carrying one object, pushing and pulling, pouring, eating and drinking, writing with a
reed pen, opening a door, rolling a stone, drawing a net, rowing. Each with approach, contact, load transfer, release.
Feet move when reach runs out; arms never stretch.
**Done when:** twelve interactions on a QA sheet show held contact with no slip for the whole hold, and the clip
detector is quiet.

### T16 · Physics, round two
**Goal:** every physical event obeys the world.
**Research:** deterministic 2D rigid-body engines that can be baked (compare what fits this stack and can run before
render), simple fluid and particle methods for pouring, splashes, rain, fire, smoke, dust and sand; fracture patterns
for pottery, wood and stone; rope, chain and net behaviour; boats on waves.
**Build:** a bake step (simulate once, save to JSON, play back as a pure function of the frame) for rigid bodies;
recipes for liquids, fire, smoke, dust, breakage, ropes and nets; buoyancy tied to `PremiumWater`.
**Done when:** a table flip, a jar shattering, water poured into a basin, a net hauled over a gunwale and a stone
rolled from a doorway each look right at full speed and frame by frame.

### T17 · Animals
**Goal:** correct, living animals for every Bible scene.
**Research:** quadruped gaits (Muybridge, gait studies), each animal's build and behaviour, the animal cards in
object-truth.
**Build:** rigs with gaits and idle behaviour for donkey, sheep, goat, ox, camel (pace gait, kneel and rise), horse,
lion (never mauling), dog, dove, raven, eagle, fish, snake; riders and handlers attached properly; harness and tack
that connects where it really connects.
**Done when:** an animal sheet in side and 3/4 view passes the "real animal, real proportions" check and a walk test
shows correct footfall order.

## Group D — The world

### T18 · Hero sets and era kits
**Goal:** the places that recur, built once to a high standard with saved cameras, and the missing eras covered.
**Build:** the nine hero sets from the roadmap (Nazareth house, Bethlehem cave, Temple courts, Golgotha, garden tomb,
upper room, Galilee shore, synagogue, Roman street) with five saved angles each, then the Tier 1 assets from
`05_BIBLICAL_ACCURACY.md` §5 (Ark, Solomon's Temple, grain ship, prison), then Tier 2 and 3 in the order of
`docs/VIDEO_IDEAS_GROWTH_2026-12.md`. Each set: finished bases and floors, one hour of day at a time, filled with what
belongs, foreground pieces for the lens.
**Research:** archaeology for each (excavation reports, museum collections, BAS, standard references); mark confidence
A/B/C and show uncertainty honestly.
**Done when:** each set has an accuracy card, five stills that pass frame-critic and the squint test, and is reusable
with a new colour key.

### T19 · A period prop kit with object cards
**Goal:** forty or more correct, reusable objects so no wall or floor is empty and nothing is guessed.
**Build:** jars, baskets, lamps, mats, looms, querns, olive press, scrolls, tablets, sacks, tools, weapons, vessels,
furniture, coins, nets, musical instruments — each with an object card (parts, real size, material, how it is held),
sized to the rig's hands, with a contact shadow and a "held" variant.
**Done when:** the kit sheet exists with real sizes beside a figure, and a scatter rule fills a room believably.

### T20 · Nature, water, sky and weather, round two
**Goal:** landscapes with the same care as the characters.
**Research:** landform shapes, how water looks at each distance and wind, cloud types, the plants of each region and
season (`src/lore/08`).
**Build:** terrain with believable ridgelines and ground cover; trees by species with leaves on the branches; grass and
crops that sway to the shot's one wind; sea, lake, river, rain, storm and shore water at premium quality; skies by hour
with cloud form; dust, heat shimmer, mist.
**Done when:** eight landscape stills (shore, desert, hill country, river, storm sea, night, dawn, city edge) pass
frame-critic with none of the Part 5 place mistakes.

### T21 · Light and colour that tell the story
**Goal:** every figure lit into its set, and a colour arc in every video.
**Research:** Klaus's lighting passes, Gurney on colour and light, colour scripts (Pixar, Bacher), value structure.
**Build:** a key side, a shadow side, a rim and a cast shadow on every character from the scene's one light, hue-safe on
skin; a colour script per video (one palette per act) with `tools/qa_hue.py` that fails a video sitting above about
60 % in one hue family; lens-driven depth of field; atmosphere by default.
**Done when:** a before/after of three real shots shows the figure belonging to the room, and the hue check passes on a
re-graded test.

### T22 · Living world, round two
**Goal:** background life in 3D sets as well as 2D, and crowds that are people.
**Build:** the `Walkers3D` adapter; a crowd generator from T08's cast (body types × outfits × seeded faces) staged in
depth, each with their own business; small background stories (a boat crossing, a child chasing a goat, a woman
drawing water); the QUIET answer honoured.
**Done when:** a market, a shore and a Temple court each feel inhabited at the planner's density with nobody in sync,
nobody looking at the lens, and the subject still winning the eye.

## Group E — Camera, edit and graphics

### T23 · Camera, round two
**Goal:** finish the camera tooling and widen the grammar.
**Build:** `qa_continuity` and the eye-trace check inside `qa_all.py`; every shot table saved as `shots.json`; one
spring and one shake for new scenes; depth of field from the lens; `frameOn` exact; true multi-plane parallax on every
move; motion blur on fast moves (check Remotion's current guidance against our pinned version); long takes that move
through a set; reveal moves; a per-video camera language card that is checked, not just written.
**Done when:** the Goliath camera plan and one older video's plan both run through the full checks automatically, and a
six-shot test shows six different, motivated moves.

### T24 · Animatic first, then build
**Goal:** find weak shots before hours are spent drawing them.
**Research:** storyboard and animatic practice in feature and TV animation; Murch's rules for a cut; edit rhythm.
**Build:** a tool that turns the script, word timings and `shots.json` into a rough animatic (block figures, real
camera, real captions, the voice) in minutes; a review pass on it for clarity, rhythm, coverage and the hook; a library
of planned transitions (match cut, cut on action, foreground wipe, morph, zoom-through) with rules for when each fits.
**Done when:** an animatic for a real script is made, reviewed, changed, and the changes are recorded before any
scene code.

### T25 · Words and graphics on screen
**Goal:** text that is always readable and a look people recognise.
**Build:** one designed verse card (real English text, the spoken words lighting as they are said, same motion every
time); a diagram kit (timeline, ledger, family tree, comparison, map callout) with at most two text items besides the
caption; kinetic type for key words; `tools/qa_text_size.py` (in-picture text at or above the minimum cap height at
phone size, inside the safe zones, never on a face, never cut off); captions that never break a name.
**Done when:** the kit sheet passes the checker and a muted viewing of a test video is still understandable.

### T26 · Effects and the one spectacle beat
**Goal:** one moment per video that people remember, done with taste.
**Build:** from `src/fx/pro/` and `src/creative/`, tested recipes for a light reveal, a morph, a zoom-through, a scale
reveal and a transformation, each with reverent variants and a budget so they stay rare.
**Done when:** three recipes are proven in real shots and listed in pro-vfx with when to use and when not to.

## Group F — Story and retention

### T27 · The script engine, round two
**Goal:** scripts known ahead of time to be clear, true and gripping.
**Research:** narrative structure for very short form, curiosity and open loops, concreteness, the "but / therefore"
chain, how the best short explainers hand the viewer the answer as their own discovery; our own measured videos.
**Build:** a **cold-reader test** — a fresh subagent that knows nothing about the topic reads the script once at speaking
pace and must say the message, the why of each step, and every question it was left with; the script passes only when
its answers match the intended ones. Recalibrate `qa_script.py` against every video with real numbers. A
visual-metaphor board written with the script (one picture per line, chosen from the creative ladder, one-second test).
The four aims and the clarity pass checked in one block.
**Done when:** the last four scripts are re-scored, the tool's ranking matches the real retention ranking, and the
cold-reader test is a step in `/engage`.

### T28 · Hook lab: the first seven seconds, and the packaging
**Goal:** more viewers stay in the first second, honestly.
**Research:** what the strongest Shorts do in frames 0–60 across niches; thumbnail and title studies; our opener log.
**Build:** for every new video, five frame-0 candidates rendered and ranked by `hook_scorecard.py`, a saliency check and
a phone-size mute-readability check, with the reason for the pick written down; one variable changed per video and a
prediction logged; three thumbnail options with at most three plain words that add a question the picture proves;
titles tested against the idea's search phrasing.
**Done when:** the lab runs as one command and its first prediction is logged in `docs/opener_log.md`.

### T29 · The analytics loop
**Goal:** learn from every upload without guessing.
**Build:** `tools/yt_stats.py` for the YouTube Analytics API (I sign in myself; you never type a password), with a
manual path from my Studio screenshots when the API is not connected; a per-second sheet that lines each retention
curve up with what was on screen and what was being said; a running "what holds our viewers" page updated after each
video; `diagnose_retention.py` wired to it.
**Done when:** one real video's curve is annotated second by second and produces one concrete change for the next video.

## Group G — Sound and voice

### T30 · Sound, round two
**Goal:** every visible action heard, a place you can hear, and a mix that survives a phone speaker.
**Research:** Murch and Burtt on sound design, Chion's *Audio-Vision*, foley practice, loudness and intelligibility on
small speakers.
**Build:** automatic foley cues from the scene's own data (footfalls already; add cloth, hands on objects, set-downs,
doors, water, animals); fill the missing library slots from CC0 / CC BY sources and my private library; a score written
for each video's world with a pocket carved for the voice; the channel's signature sound; `qa_phone_mix.py` in the
final gate. Christian channel: no bass thuds, voice alone under the hook line, never digital silence.
**Done when:** a finished video's sound is rebuilt with the planner and wins a blind A/B against the old mix on a phone.

### T31 · The narrator's performance
**Goal:** a read that holds attention through the middle.
**Research:** current ElevenLabs documentation for the model in use and what really controls delivery; narration
direction practice.
**Build:** a performance sheet for each script (stressed words, the one planned pause, pace per line); a take picker
that scores several takes per line on pace, clarity against the transcript, and pause placement; a pronunciation list;
splice rules (`voice_edit_clean.py`), never a time-stretch.
**Done when:** one script is recorded with the sheet and the tool flags no rushed or glitchy line.

## Group H — The system

### T32 · The QA super-suite
**Goal:** I never see a mistake a machine or a careful look could have caught.
**Build:** every detector from T03 and T09; a "fresh eyes" review where a subagent that did not build the video goes
through a contact sheet and full-size frames with the owner's-eye checklist; a golden-frame regression set (stored
frames from every finished video, compared automatically after any rig change); checks for twin poses, rows of people,
frozen figures, blinks in sync, floating feet, empty frame thirds, a second time of day in one room; one report with a
to-fix list. Faster previews and renders on this PC (concurrency, caching, changed-frames-only).
**Done when:** the suite run on three old drafts finds the mistakes I found by hand, and a rig change that breaks an
old video is caught by the golden frames.

### T33 · Skills, rules and prompts in order
**Goal:** the current rule is easy to find and old rules cannot mislead.
**Do:** map all skills and find overlap and conflict; update `docs/RULES_CURRENT.md`; write one build checklist that
walks a video from idea to upload and names the skill, tool and evidence at each step; test the skill router with
twenty sample messages. Draft a shorter, ordered `CLAUDE.md` as a SEPARATE proposal file for me to approve — do not
replace mine. Write a prompt library: the copy-paste prompts I use most (new video, fix a scene, review a draft, write
a script, make a thumbnail, read my numbers) in plain words.
**Done when:** the checklist, the proposal and the prompt library exist and a dry run of a new idea follows the
checklist without a missed step.

### T34 · The proof
**Goal:** show the difference.
**Do:** (1) take the weakest ten seconds of a finished video and rebuild them with everything; (2) build the next new
video from `docs/VIDEO_IDEAS_GROWTH_2026-12.md` start to finish with the one switch, the animatic, the cold reader, the
hook lab, the full QA and the fresh-eyes review; (3) make a side-by-side reel and a one-page plain summary.
**Done when:** I have the reel, the new video with its "Caught and fixed" list, and nothing in Part 5 appears in either.

### T35 · The channel as a whole
**Goal:** a plan that turns better videos into a channel that grows and pays.
**Research:** YouTube's current policies and monetisation rules (check the dates and numbers again; they change),
series and packaging practice of fast-growing educational channels, the Christian calendar.
**Do:** name the series and give each a frame-0 signature and title pattern; a twelve-month calendar; the path from
Shorts to long-form (16:9 readiness of the rig, camera and captions); a source sheet and pinned-comment standard; a
sponsor-ready one-page kit; an upload checklist that includes the disclosure boxes.
**Done when:** `docs/research/ULTRA_2026-12/35_CHANNEL_PLAN.md` exists and the next four videos are slotted into series
and dates.

# PART 8 — Order

1. **First:** T01, T02, T03, T04. They decide the details of everything else.
2. **Then the checks that guard the rest:** T09 (clip detector part) and T32 (golden frames part).
3. **Then the characters, in this order:** T06 → T05 → T11 → T10 → T12 → T07 → T08. T05 and T06 change the same files;
   do not run them at the same time.
4. **Then movement:** T13 → T15 → T14 → T16 → T17.
5. **World, camera and graphics can interleave with the above when they do not share files:** T19 → T18 → T20 → T21 →
   T22; T23 → T24 → T25 → T26.
6. **Story and sound are independent of the rig and can run any time:** T27, T28, T29, T30, T31.
7. **Last:** T33, T34, T35. Finish the rest of T32 before T34.

If time runs short, the tasks with the largest visible gain are T09, T05, T06, T11, T21, T24 and T27.

# PART 9 — What to bring to me, in one batch each time

- Sample sheets for look changes (T05, T07, T12 hair, T13 walk).
- Anything that needs my sign-in, my money, or a large download.
- Phone clips you want me to film for reference, with a one-line description of each action.
- Every claim marked B or C that will be said or shown in a video.
- The proposed shorter `CLAUDE.md`.

After each task, give me a short plain report. After each group, give me a before/after picture I can look at on my
phone. Begin with Part 3.

=== PROMPT END ===
