> **Channels, accounts and git, skills by subject, ideas, the 3D standard.** Verbatim from CLAUDE.md lines 657 to 960 as of 2026-12-24.
> Part current, part beaten: `docs/RULES_CURRENT.md` wins.
<!-- verbatim text starts on the next line -->
# ★ FRAME CRITIC (2026-12-09, both channels): `.claude/skills/frame-critic/` — full-size 12-point shot review + measured rig
#   proportions (400 rig units = 1 m; size props to the HANDS, never the head) + `python3 tools/qa_frames.py final.mp4` on every
#   draft. Nature kit v2 (opt-in): `src/engine/NatureKit.tsx` (CanopyTree, FlowerMeadow, LimestoneCliff, FarRange).
#   Full assessment: docs/assessment/2026-12-09_ASSESSMENT.md.

Stories of the saints and Church Fathers, arguments for God, and the Orthodox Christian faith.
The owner is a beginner: explain what you're doing in plain, simple sentences.


# ★ SKILL: `.claude/skills/apostolic-shorts/` — the organised working method for every video (workflow, acting/gesture/
# head-angle/background references from the owner, reference-name → rig tables, and LESSONS.md from every video so far).
# Load it for any new video or fix. Add every new owner correction there (LESSONS.md) as well as to the Corrections log below.

# ★★ SECOND CHANNEL — "JOBS CHANNEL" (owner, 2026-12-12; it REPLACES the paused Stickman channel, owner 2026-12-13): animated twist-fable Shorts for all ages (one blind spot → twist →
#   a mirror to work/home/friends → callback line that loops). When the owner says "Jobs channel" / "the fable channel" /
#   "the new channel" / "third channel" → load `.claude/skills/jobs-channel/` and follow ONLY its rules (it lists exactly which
#   shared TOOLS and craft lessons it borrows from this channel; Christian and Stickman RULES do not apply). Files:
#   jobs_channel/ (research, logs, ideas), src/jobs/ (code, own rig), public/jobs/ (media, git-ignored). Top priority there:
#   CRISP believable motion (references/CRISP_MOTION.md) and the channel's OWN character designs (never the reference look).
#   TOPIC (owner 2026-12-12, "the historic jobs one"): historic + modern OCCUPATIONS — "what it was actually like to work as X".
#   ROUTING: when the owner pastes a Jobs script, names a job, or says "Animate a scene about [Occupation]" (no Bible/Christian
#   context) → (1) load jobs-channel + `master-director` + `human-biomechanics-physics` + `wardrobe-and-environments`;
#   (2) look the job up in `occupations-database` (4 attributes, Commands line, period traps, all-ages note); (3) map EVERY
#   beat to commands with `python3 tools/jobs_beatmap.py <script.txt> --job "<Job>"` + `animation-commands` (code:
#   src/jobs/engine/commands.ts, presets.ts, WorkProps.tsx; triggers /walk-heavy … /shift-progression) BEFORE any scene code.
#   These five skills are JOBS ONLY — never use them for the Christian or Stickman channels.
# ★★ THIRD CHANNEL — "3D EXPLAINER CHANNEL" = "HARD TO FATHOM" (renamed from "LINCHPIN" 2026-12-17: owner "hard to fathom is taking
#   over the name linchpin and will use all of linchpins skills and everything else"; angle = something hard to believe, opened up in
#   3D until it makes sense; brand: projects/_brand/HARD_TO_FATHOM_BRAND_BRIEF.md; named Linchpin 2026-12-15; owner: "this channel is the 3d animation channel, not
#   christian videos or the odd jobs one" — "3D video channel" / "3D animation channel" / "Hard to Fathom" / "Linchpin" ALWAYS mean this one, and its
#   skills stay SEPARATE: zack-style-3d + viral-idea-hunter only; the router remembers it for the rest of a chat) (owner 2026-12-14, docs "New channel code" + "New channel prompt skill"): tactile
#   3D "hidden mechanism" Shorts (clean studio 3D, glossy semi-real people, glass/metal cutaways, whip-zoom hooks, word-by-word
#   captions, HUD callouts, punchy sound, 32–45 s). When the owner says "3D channel" / "3D video channel" / "3D animation channel" / "Hard to Fathom" / "Linchpin" / "explainer channel" / "zack style" /
#   "cutaway" / names a projects/<video> → load `.claude/skills/zack-style-3d/` (ideas: `.claude/skills/viral-idea-hunter/` +
#   `/viral-idea-hunter`) and follow ONLY its rules (Christian, Jobs, Stickman rules OFF). Code: blender_engine/ (Blender 5.2
#   engine: studio, shaders, cutaways, CC0 humans, camera, render.py), remotion_studio/src/ (X3dVideo), tools/x3d_*.py|sh,
#   tools/idea_hunter/; work in projects/<video>/. Copy the genre's CRAFT, never Zack D. Films' characters/branding/videos.
#   "New channel" alone is ambiguous now (Jobs 2026-12-12 vs 3D 2026-12-14) — decide from the conversation.
# ★ STICKMAN CHANNEL = PAUSED (owner 2026-12-13: "replace the stickman so it would be 2 channels"). The owner now runs TWO
#   channels: Christian + Jobs. Stickman files, skills and code are KEPT (not deleted) and its shared tools stay; only use
#   the Stickman rules below if the owner explicitly asks for a Stickman video. "The other channel" now means the Jobs channel.
# ★★ (PAUSED) TWO CHANNELS (owner, 2026-12-06): this repo also makes videos for the owner's SECOND channel, "STICKMAN VIDEOS"
#   (narrated twist-story Shorts, 2D "Doodle Folk" stick characters in Blender 3D rooms). When the owner says "Stickman
#   videos" / "stickman" / "the other channel" → load `.claude/skills/stickman-videos/` and follow ONLY its rules (the
#   Christian-channel rules below — reverence, Orthodox visuals, CHANNEL_DIRECTION, Marcus, story score, Person rig — do NOT
#   apply there). Its code lives in src/stickman/, blender_scripts/stickman_*, public/stickman/. Default = the Christian channel.
#   STICKMAN SCRIPTS use `.claude/skills/original-shorts-storyteller/` ("Calm Voice, Loud Picture": true stories, the Clock,
#   numbered Decisions, Receipts, the Fork question, loop ending) — Stickman channel ONLY, never for Christian videos.
#   ★★ STICKMAN PACING + PHYSICS (owner, 2026-12-07, "Rick's Clips" retention spec — WINS over older Stickman pacing):
#   `.claude/skills/stickman-videos/references/RETENTION_SPEC_RICKS.md` (zero dead air: gaps >0.7 s → 0.25 s; 1.8–2.5 s beats,
#   18–25 cuts per 45–60 s, nothing static >3 s; an action ON every key word; SNAP spring poses m 0.6/k 180/c 14; 3 depth
#   layers; camera always moving; captions y 62–72 %; modular beat timeline src/stickman/<video>/timeline.ts + scenes/),
#   `WORLD_PHYSICS.md` (LEARN-IT protocol for any unknown moving thing; speed, shadows, water, ships, planes, sky, ground,
#   scale) and `PEOPLE_AND_DRESS.md` (who wears what, by job and era). Engine code: src/stickman/engine/.
#   STICKMAN CAMERA (owner, 2026-12-08): `.claude/skills/stickman-videos/references/CINEMATOGRAPHY.md` — MODE A high-energy by
#   default (rule of three framings, angles by emotion, Dutch only for unease, parallax + rack focus, impact shake+flash,
#   match cuts/whips/scale-throughs, J-cuts, micro-stillness before punchlines, ≤ 2 fast moves in a row); `<CameraRig cine>`.
#   STICKMAN ANIMATION STANDARD (owner, 2026-12-07): the "MASTER REMOTION 2D STICKMAN ANIMATION & ENGAGEMENT SPECIFICATION"
#   at the END of this file + the rig build spec `.claude/skills/stickman-videos/references/RIG_ENGINE_SPEC.md`.
#   ★ SHARED BACKGROUND TOOLS (owner, 2026-12-07): both channels use `src/fx/` (Sky, Water, Weather, Architecture, noise) —
#   share TOOLS, never RULES or LOOK. A shared tool may gain NEW options but its DEFAULT output never changes (add a setting
#   instead), so no video on either channel changes when re-rendered. When the owner changes a background rule or setting he
#   names the video(s) or channel: apply it ONLY there (log it in that channel's LESSONS.md); never carry it across on your own.
# ★ NEW CLAUDE ACCOUNT / ENVIRONMENT (owner, 2026-12-05): owner steps in `docs/NEW_ACCOUNT_SETUP.md`; Claude's part = `/setup-account`
#   (.claude/commands/setup-account.md: access check, tools, FilmCow library, API keys via secure form, proof render, setup script).
#   SAVE TO main (owner, 2026-12-05): the owner works from two Claude accounts on this ONE repo. Every session commits and pushes
#   its finished work to `main` (pull --rebase first) so the other account sees it; if a session started on a `claude/...` branch,
#   merge it into main and push main. Never leave rules, lessons or video code only on a side branch.
#   UNVERIFIED-COMMIT WARNING (owner, 2026-12-07): commits the owner makes from his own GitHub account (e.g. 1be5a9c) are
#   flagged "Unverified" by a Stop hook. LEAVE THEM — never rewrite/re-sign the owner's commits or force-push main for it.
#   Same for the PC render session's unsigned STATUS commits (author "PC render session", 2026-12-08): leave them.

# ★★ CHANNEL DIRECTION — "FOR EVERY CHRISTIAN" (owner, 2026-12-05) — THE NEW NORMAL, read `docs/CHANNEL_DIRECTION.md` before
#   EVERY idea/script/title/thumbnail. The channel is for ALL Christians (Protestant, Catholic, Orthodox) and never presents itself
#   as Orthodox: no topics about the Orthodox Church/liturgy/Orthodox audience; no "in the Orthodox Church we…"; "in the 300s, a
#   bishop named Arius…" wording; Scripture on screen in every video; Church Fathers as witnesses, not the answer to everything;
#   controversial, denominational and political questions WANTED, answered from Scripture + early history (Orthodox in substance,
#   never labelled), fair to every side. HIDDEN ENDINGS (crucial): payoff = last line, no wrap-up words/recap/fade/held tableau,
#   unresolved score, loop into frame 1 (§5 there). Church/bishops shown on screen stay Orthodox (owner's choice). Idea bank:
#   `docs/VIDEO_IDEAS.md` (50 ideas). This WINS over older rules below where they conflict.
#   RETENTION ENGINE (§8 there, owner stressed it): sound+motion+first word ≤0.3 s, hook stack (picture = line 1 = on-screen text,
#   readable on mute by ~1 s), line 1 ≤15 words; no dead air (`tools/tighten_vo.py`), `tools/qa_pacing.py` on every VO; fix
#   each known drop-off point; one honest comment question per video (pinned comment); quality pace, NEVER brainrot.
# ★★ ANIMATION PHYSICS MASTER CLASS (owner, 2026-12-08) — BOTH channels (Christian + Stickman + long-form): load the skill
#   `.claude/skills/animation-physics/` before animating ANY person, animal or held object. Body mechanics + joint limits, every
#   facial expression with its body/breath/skin companions, walk/run/jump/sit/kneel/fall/get up, ★ HOLDING AND CARRYING (its own
#   file 04 — read it every time a hand touches anything: contact, wrap, layering, grip per object, weight, hand-overs),
#   stretching/workouts, riding, weapons, dancing, praying, eating, and the pre-render physics audit (06_CHECKLIST.md).
#   Channel skills still decide LOOK and RULES (reverence, Doodle Folk, SNAP springs); this skill decides PHYSICS.
# ★★ BIOMECHANICAL ACTING (owner, 2026-12-09) — BOTH channels: load `.claude/skills/biomechanical-acting/SKILL.md` and ENFORCE it on
#   EVERY character animation (with animation-physics). FACS face timing (brows 3–5 f up / 12–18 f relax, grief/skeptic brow
#   asymmetry, brow–lid coupling, blinks shut 2–3 f / open 4–6 f, blink on head turns > 20°, saccade snaps + 25–60 f holds, jaw
#   pivots from the TMJ, face changes 4–8 f before a line), pelvis-first weight shifts with spine counter-tilt, staggered joint
#   chains (shoulder 0 → upper arm +2 → forearm +4 → wrist +6), arcs, anticipation 10–15 % / overshoot 5–8 % / settle 6–10 f,
#   contrapposto idle, 24-f walk / 16-f run, sit/kneel hinge, flinch and fall. Never Easing.linear on limbs or faces. The
#   reverence guard and the rig arm limits (ikLimited) still win.
# ★★ SWIPE-STOPPER — EVERY OPENING, BOTH CHANNELS (owner, 2026-12-09, after real numbers: ~64 % stayed, 1 in 3 swiped in the
#   first second): load `.claude/skills/swipe-stopper/SKILL.md` when planning any video. ONE fixed contract (motion + sound on
#   frame 0, words on screen by frame 6, one bright subject, first word ≤ 0.2 s, line 1 ≤ 8 words, change at 1 s, cut at 2–2.8 s,
#   line 2 escalates, honest) + 14 ROTATING opener families so no two videos open the same way: `python3 tools/pick_opener.py
#   --type <story|myth|…>` (never the last 2 families; ≤ 2 of the last 6; prefers families that measured ≥ 70 % stayed); log
#   every video in `docs/opener_log.md` and fill "Stayed %" when the owner sends numbers. The hook audit names the family.
# ★★ PAINTED LIGHT — BACKGROUND LIGHTING + TEXTURES (owner, 2026-12-09: "not hyper realism but more to them, like top 2D-person
#   + 3D-background channels"): load `.claude/skills/painted-light/SKILL.md` before building or fixing ANY background, set, sky,
#   landscape or lighting (sources: its references/SOURCES.md). Value structure (3–4 masses, squint test, focal contrast ≥ 35),
#   Klaus's 5 passes (key, bounce, ambient, occlusion, rim), warm light / cool COLOURED shadows on sets (characters stay skin-hue
#   safe), 3-band coloured toon ramp + warm terminator, colour-by-distance fog (Firewatch), brush texture that lives in the light
#   with detail densest at the focal point, ink thinning with distance, motivated story light, characters lit INTO the set (rim =
#   key colour, bounce, contact shadow, light wrap), one living light element per shot, bloom only on the top 5 %. Layer stack
#   L0–L6, scene recipes, QA checklist. Adds to STYLIZED TOON 3D (never photoreal); new looks are opt-in, defaults unchanged.
#   KIT (built 2026-12-09, skill §3): colour-key line per scene first · `paintedRig`/`PaintedWorld`/`PaintedSky` presets dawn noon
#   golden night lamp temple storm grove · `kind="painted" tex="stone|plaster|mud|wood|sand|grass|rock|roof|brick"` on set pieces ·
#   Blender-baked hero props `tools/blender_bake.py` → `<GLTFProp>` (public/props/) · `CharacterRig light formLight bounce lightWrap`
#   (`paintedCharLight`) · squint test `python3 tools/qa_values.py` on key stills · QA comp `PaintedLightTest`.
# ★★ CINEMATIC ANIMATION & POLISH (owner, 2026-12-08) — Christian channel, EVERY new scene: rules in the skill
#   `.claude/skills/apostolic-shorts/SKILL.md` → "## Cinematic Animation & Polish Standards". Build every shot with the BASE
#   components: `<SceneWrapper>` (src/engine/SceneWrapper.tsx — handheld drift, 3.5 % grain, 18 % vignette, scene rim light,
#   optional grade revelation/covenant/exile/trial/grief, particles dust/embers/incense, rack focus, blurred foreground,
#   <WhipCut>) and `<CharacterRig>` (src/engine/CharacterRig.tsx — ActingPerson + contact shadow, rim light, 3.5 s breath,
#   emotion-shaped blinks, eye darts ≤ 1.5 s, weight shifts 4–6 s, robe/beard follow-through, anticipation + overshoot on
#   every pose change; all ON by default). Sound: `<SoundEngine preset="cinematic">` (swishes/whips −14, cloth −20, surface
#   footsteps, sub-bass reveal −10, beds −28, the Silence Rule 0.55 s before pivotal lines + room tone so it is never digital
#   silence); music via a −20 dB copy + `<MusicBed fileDb={-20}>` (Remotion rounds volumes to ~1/97). QA comp `CinematicTest`.
# ★★ VIRAL POLISH — EVERY VIDEO, BOTH CHANNELS (owner, 2026-12-08): load `.claude/skills/viral-polish/` when planning,
#   building, mixing or QA-ing ANY video. (1) SOUND: `src/engine/SoundEngine.tsx` — a whoosh 2 frames before every cut /
#   whip-pan, a pop when a label/icon appears (not every caption swap), a deep thud on heavy impacts, a riser ending on each
#   major twist (1–2 per video), looping ambience; effects −14…−22 dB; `MusicBed` −28 dB ducking to −38 dB under the voice,
#   swelling in pauses ≥ 0.3 s. Sounds in public/sfx/ (git-ignored; list public/sfx/NEEDED_SOUNDS.txt; build with
#   `python3 tools/prep_sfx_polish.py`); master with `bash tools/master_polish.sh` (the render's own audio is the mix).
#   (2) HIERARCHY: backgrounds/stone/maps ≤ 40 % saturation (`muted`), the active character's clothes, focal prop and
#   gold/crimson highlights 80–100 % (`vivid`, never skin), `<FocusVignette/>` on every scene — squint test on key stills.
#   (3) SAFE ZONES: characters + focal action y 20–58 %, bold 1–3 word captions y 62–72 % (`CAPTION_LOCK`, heavy outline +
#   shadow), nothing important in the bottom 22 % or right 15 % (`src/engine/ViewerFocus.tsx`, `<SafeZoneGuide/>` for QA).
#   (4) LOOP: the last 30 frames ease back to the frame-1 pose and the last 9 frames whip-pan into the exact frame 1
#   (`src/engine/LoopBack.tsx` `<LoopWhip>`; never a dissolve). QA comp `PolishTest`.
#   This WINS over the older Christian-channel rules on these points: "no whooshes/risers on cuts", "effects only for visible
#   actions, 8–12/min", "score 20 dB under the voice", captions at the top (≈ 430 px) and faces below y ≈ 600.
# ★ MOTION + REALISTIC SETS (owner, 2026-12-07): read `.claude/skills/apostolic-shorts/references/MOTION_PHYSICS_AND_REALISTIC_SETS.md`
#   before any character action or set: movement/physics cycles, face+body expressions, contact shadows, rim light, CameraRig,
#   PropPop and realistic Blender period sets — taken from the Stickman skill, adapted to reverence; character looks UNCHANGED.
# ★ VISUAL & HISTORICAL KNOWLEDGE BASE (owner, 2026-12-07): `src/lore/` (start at src/lore/README.md) — read the matching file
#   BEFORE any biblical/early-Church character, set, landscape or scene: 01 people & attire (period dress by class, the High
#   Priest per Exodus 28, Roman auxiliaries vs legionaries, icon identifiers), 02 architecture (basalt Capernaum vs limestone
#   Judea, flat mud roofs, Herodian margins, the Temple court by court, catacombs, basilicas), 03 landscapes & plants (NEVER
#   prickly pear/agave/maize/eucalyptus/pine forests; narrow muddy Jordan), 04 staging for 25 iconic scenes (reclining Last
#   Supper, Passover full moon at Gethsemane, Damascus at noon on foot, flames above heads at Pentecost). Colours:
#   src/lore/historicalPalettes.ts. Light + shadows: src/components/environment/AtmosphericLighting.tsx (ONE <LightRig> per
#   scene; contact + cast shadow under every figure; hue-neutral shadows). Holy figures keep their icon/cast looks; no halos.
# ★★ FACIAL ACTING + PHYSICS ENGINE (owner, 2026-12-07) — PERMANENT for every Christian-channel scene (not the Stickman channel):
#   1. FACES: every human / angelic / historical figure is drawn with `<ActingPerson>` from `src/engine/FacialActingController.tsx`
#      (= the same `<Person>` rig and looks, driven by springs mass 0.5 / stiffness 220 / damping 16 — brows, lids, pupils, mouth,
#      head tilt/nod/recoil, body lean/rise/slump/bounce/shiver/breathing, plus tears, glistening eyes, sweat, flush, furrows,
#      under-eye shadow, nostril flare). Presets: awe · conviction · shock · skepticism · grief · righteousAnger · fear · joy ·
#      confusion · exhaustion · humility · contempt (any rig Expression name also works). Cues are keyed to WORDS:
#      `acting={[[-1,'neutral'], [T.dead,'shock'], [T.roots + 0.4,'grief']]}`. Match the face AND head/body to every emotional beat.
#      `holy` on Christ, the Theotokos, saints and angels = REVERENCE GUARD (wins over every preset): righteousAnger → holy zeal
#      (level lowered brows, firm closed mouth), contempt → stern, fear → concern, joy → warm, skepticism/confusion → curious;
#      never a snarl, smirk, laugh, terror or inner brows below level. QA sheet: composition `EngineTest`.
#   2. SITUATIONAL REACTION RULE: whenever the narration describes an event, threat, miracle or revelation, the witnesses react —
#      a 4-frame ANTICIPATION micro-pose (dip/squash, half-blink, head draws in; shock = 3-frame squash) ending exactly on the
#      spoken word, then the matching face + head recoil ON the word (the controller does both automatically from the cue time;
#      `REACTION_FOR` maps miracle→awe, threat→fear, revelation/betrayal/heresy→shock, sin/death→grief, etc.). Listeners react too.
#   3. PHYSICS: every physical motion uses `src/engine/PhysicsEngine.ts` (pure, seeded, frame-accurate — never Math.random(),
#      never linear CSS/interpolate motion for physical objects): `fall` (½gt², terminal velocity) + `impactSquash` (0.72/1.28 over
#      3 frames, spring back) + `impactBurst` (debris/dust) · `bounce` with `RESTITUTION` (stone/metal 0.2, wood/scroll 0.45,
#      rubber 0.8) · `gerstner`/`seaPath`/`seaHeight` + `SEA_PRESETS` + `buoyancy` (heave AND pitch from bow/stern slope) + `splash`
#      · `flight` (bank ∝ curvature), `projectile` (arrows nose-first), `wingFlap` (fast downstroke lifts, slow upstroke dips),
#      `wind` (travelling gusts), `clothWave` (robes, banners, sand — base-to-tip), `swayBend` (olive trees, grass) · `walkCycle`
#      (2× hip bob, arm–leg opposition, heel→toe roll, speed lean), `quadrupedGait` (walk 4-beat, trot diagonal, canter 3-beat,
#      gallop + spine flex), `heavyMove` (tablets, crosses, temple blocks: slow start, no lift, zero-bounce thud) ·
#      `thermalParticles` (incense, candle smoke, burning bush, embers, dust), `flameFlicker`.
#   4. IMPACT SHAKE: every major physical impact (footfall of something heavy, a wave crashing, gates shattering, a table or block
#      landing, a scroll snapping open) gets a camera micro-shake of 3–6 px decaying over 5 frames (`impactShake` / `shakeAt`, or
#      `Cam`'s `shake` list with the same numbers).
# ★★ FLUID PHYSICS & ORGANIC MOVEMENT (owner, 2026-12-08) — ADDITIVE upgrade for every current and future 2D character/object
#   (skill SKILL.md "## Fluid Physics & Organic Movement Upgrade"; code `src/utils/organicPhysics.ts` + `src/utils/OrganicFigure.tsx`):
#   no linear interpolate for organic motion (springs; anticipation → snap → overshoot → settle), a 2–4 frame follow-through
#   cascade pelvis → torso → head → arms/hair/cloth, velocity squash/stretch about the feet (NEVER on holy figures), zero frozen
#   frames (micro-idle + seeded blinks incl. on head turns), soft 2-bone IK for legs/props/new rigs (rig arms keep ikLimited),
#   weight shift before each step, lean with acceleration, arcs not straight lines, prop coupling (compression, micro-hops).
# ★★ STYLIZED TOON 3D ENVIRONMENTS — NO PHOTOREALISM (owner, 2026-12-08: "stylized, crisp-edged 3D environments (similar to
#   Rick's Clips — NOT hyper-realistic Blender renders)"). Christian channel (characters = FacialActingController); the Stickman
#   channel only if the owner says so. WINS over the REALISM STANDARD's photoreal parts (Blender plates for every place, scan
#   textures, Cycles grade) — its other parts stay: real detailed places, measured ground, parallax, planted walks, physics.
#   Code: `src/engine/Stylized3DEnvironment.tsx` (demo + QA: composition `Stylized3DDemo`, src/engine/Stylized3DDemo.tsx).
#   Packages (pinned for React 18 / Remotion 4.0.547): @remotion/three, three 0.169, @types/three, @react-three/fiber 8,
#   @react-three/drei 9.
#   1. STYLIZED TOON / MATTE 3D: build rooms, architecture, landscapes, pillars, furniture and cityscapes as clean stylized
#      Three.js geometry (InkBox, InkCylinder, Column, Arch, Steps, Hills, or your own meshes) — never flat 2D backdrops or
#      photoreal textures. Materials: MeshToonMaterial (crisp 3-band gradient) or smooth MeshStandardMaterial roughness 0.85,
#      metalness 0.05 (`SurfaceMat kind="toon"|"matte"`) — clean, soft, cohesive, never noisy.
#   2. CRISP INK EDGES ON EVERY 3D OBJECT: `<Edges threshold={15} color="#181512" />` on every building, arch, column, prop and
#      terrain piece (`<Ink/>`; lineWidth 5 px at 1080x1920 — drei's default 1 px is too thin to read). Edges only draws hard
#      corners, so CURVED pieces (column shafts, domes, rocks) also get an inverted-hull silhouette (built into InkCylinder;
#      `HULL_W` 0.024 m). Check every new prop at full size: corners AND silhouettes outlined.
#   3. LIGHT + DEPTH: ONE warm directional key light with soft shadows covering ~20–25% of the frame (keep roofs/slabs from
#      shading the whole set), a subtle hemisphere fill, and distance fog `<fog attach="fog" args={['#1a1715', 12, 35]} />`
#      (`LightRig3D`; default for interiors and night). Daylight exteriors: same 12–35 m distances with the fog/background set to
#      the sky haze colour so the horizon is never a black void (Stylized3DDemo uses '#D8C4A2').
#   4. 2D CHARACTERS IN 3D SPACE: ActingPerson rigs stand on the 3D floor via `characters=[{id, pos:[x,0,z], render}]`: each is
#      projected through the SAME camera (size from a 1.75 m person at that spot), sorted by depth, with a contact + cast floor
#      shadow drawn on the 3D floor in perspective; `foreground` pieces render in a second canvas OVER them (a pillar passing
#      the lens). The camera is a pure function of time (`camAt` keys with eased moves, `orbit`) so it can orbit, push in and
#      cut between angles. Characters never stand inside a 3D object; check feet on the floor and occlusion order.
#   RENDER: WebGL needs `--gl=angle` (owner PC, GPU) or `--gl=swangle` (cloud container, software — slower).
# ★★ REALISM STANDARD (owner, 2026-12-07, fig tree v2 review) — `.claude/skills/apostolic-shorts/references/REALISM_STANDARD.md`:
#   every shot is a REAL detailed place (Blender plate, never an empty/flat/box background); characters on measured ground
#   (anchors + groundScale); moving camera = depth-slice PARALLAX (near grass streams past, far hills crawl); planted walk at a
#   real speed, no rocking; anything that tips/falls/crashes = Bullet rigid bodies in the plate's camera, kept IN FRAME, the 2D
#   hands following the simulated object; holy righteous anger visibly angry; Christ's hair even on both sides; scan textures,
#   DOF, haze, per-shot grade; varied trees from many seeds; research references before modelling.
#   HIGH-INTRIGUE IDEA STANDARDS (owner, 2026-12-08, permanent): every Christian idea/pitch/title follows the "High-Intrigue &
#   Universal Christian Discovery Standards" at the end of `.claude/skills/apostolic-shorts/SKILL.md` (no denominational labels,
#   Fathers sparingly as ancient witnesses, no generic summaries, a "wait, what?" hook, universal wrestling, a visual anchor).
#   Ideas 51–130 made with them: `docs/VIDEO_IDEAS_HIGH_INTRIGUE.md`.
#   Ideas 131–224 (big questions, verses quoted wrong, both-sides debates, Bible mysteries, strange stories, early Church,
#   angels/end times + a top-12 for views): `docs/VIDEO_IDEAS_131_224.md` (2026-12-09).
#   ★★ THE INSTANT QUESTION (owner 2026-12-20: "a starting question that is instantly asked when someone watches the first 2 seconds …
#   solidify a very creative and good way of keeping people watching"): load `.claude/skills/instant-question/` FIRST for every idea, hook
#   and script. The angle: a thing the viewer already knows + ONE honest question about it they never thought to ask and cannot answer in
#   their head + an answer that is really in the text or the record. The question is ON SCREEN from frame 0 (7 words or fewer); the voice
#   usually makes a CLAIM that opens it (forms: claim / spoken / character / you; a spoken question only when concrete, never a bare
#   yes/no, never twice running). Eleven DOORS questions come from (kid, missing, motive, count, word, really, dilemma, clash, life,
#   proof, notice) rotate. Then the HOLD, six fixed moves: ASK 0-2 s, GUESS 2-4 s (say the answer most people would give), CRACK by 7 s
#   (the proof breaks the guess), STAIRCASE (two small questions answered on the way, a small win about every 12 s), TURN 60-75 %,
#   SNAP (the last line answers the question on screen). Told beside the viewer ("you", "we", plain talk, say what we do not know, end
#   on wonder). Plan `docs/<video>/question.json` (`python tools/qa_question.py --template <video>`), check `python tools/qa_question.py
#   <video> --add` (85 or more, no FAIL; log `docs/question_log.md`; self-test `--self-test`, 22 checks); /engage step 4e; checklist step
#   A1Q; one QUESTION line in the hook audit. No label, no Greek, no church word in the first two seconds. Evidence and limits (no study
#   tests this on Shorts; it becomes a fixed rule when three of our videos agree): docs/research/2026-12-20_INSTANT_QUESTION.md.
#   ★ THE SECOND WORKING LIST (2026-12-20): `docs/VIDEO_IDEAS_QUESTIONS_50.md` = 50 question-led ideas for July to December 2027 (Tue and
#   Fri, 29 Jun to 17 Dec; 14 tied to a date), each with the question on screen, line 1, the guess, the stairs, the last line, its SHAPE
#   and a prompt; a QUESTION MASTER PROMPT; a bench of 14; four for Easter 2028; four that need the owner's yes. Data
#   `docs/ideas/question50_data.py`; `python docs/ideas/make_question50.py` checks rotation AND every question (no FAIL) and rewrites the page.
#   ★ THE WORKING LIST (2026-12-20, owner asked for 50 curated ideas with prompts and deliberate variety): `docs/VIDEO_IDEAS_TOP50_2027.md`
#   = 50 ideas for January to June 2027 (two a week), each with line 1, the turn, the last line, its SHAPE and a prompt to paste; a MASTER
#   PROMPT; a bench of 12 swaps; the owner's own ideas marked. Data `docs/ideas/top50_data.py`; `python docs/ideas/make_top50.py` checks the
#   rotation (opener, structure, series, subject area, hook length, ending, length: no FAIL) and rewrites the page. Take the next video from
#   THIS list, in order; change the data file, never the page. The owner's online copy is a Claude doc (he wants online docs, not Word files).
# ★ CHANNEL OVERVIEW: `docs/CHANNEL_OVERVIEW.md` — who the channel is for, videos so far, what the owner liked.

# ★ ENGAGEMENT (owner, 2026-12-03): for EVERY NEW VIDEO idea, run `/engage <idea>` (or follow it by hand): read
#   `.claude/skills/apostolic-shorts/references/ENGAGEMENT_TOOLBOX.md` (menu of methods + evidence) and ENGAGEMENT_PLAYBOOK.md
#   (process), CHOOSE the hooks/structure/visual devices that fit THIS script (don't make every video the same — check
#   docs/engagement_log.md), explain each choice, and get the owner's OK before any shot list or code. Honest hooks only;
#   reverence rules still win.

# ★★ CLARITY PASS — THE MESSAGE MUST LAND (owner, 2026-12-08: "make sense and are clearly understood by the audience … probably
#   the most important because people need to get the message"): every Christian-channel script passes
#   `.claude/skills/apostolic-shorts/references/CLARITY_PASS.md` before recording and again on the draft — one message said
#   plainly, the WHY of every event shown, every parallel named, every name tagged, no skipped step. Clarity ranks with honesty
#   and reverence, above engagement. Show the owner a "Clarity check" block with every script.
# ★★ WHAT EVERY SCRIPT AND VIDEO IS FOR (owner, 2026-12-08: "I want the viewer to have the question figured out for themselves and
#   honestly be entertained by the video and educated in a very clear, precise and helpful way through my particular
#   perspective"): (1) the viewer WORKS IT OUT WITH US: lead step by step with evidence and fair questions so by the last line
#   the answer feels like their own discovery, not a lecture (then the one plain message line confirms it); (2) ENTERTAINED:
#   a real story, vivid picture, a twist worth staying for; (3) EDUCATED clearly, precisely, helpfully: true sourced facts,
#   one idea, every why given, something they can use; (4) through the OWNER'S PERSPECTIVE: Orthodox in substance, never
#   labelled (CHANNEL_DIRECTION.md). Check every script against all four and say how it meets each when showing it.
# ★ HOOKS + RETENTION SCORECARD + FX KIT (2026-12-06, owner asked for proven retention and richer visuals):
#   HOOKS: `.claude/skills/apostolic-shorts/references/HOOKS.md` (hook-stack timing, banned openers, 5 hook tests, frame-1
#   recipes, worked hooks). Evidence with confidence levels: `docs/research/RETENTION_RESEARCH.md`. MEASURE every final with
#   `python3 tools/qa_retention.py final.mp4 src/data/<name>_words.json` (9 checks, ≥ 85/100, no FAIL). After upload, log
#   viewed-vs-swiped (≥ 70 %), average % viewed (≥ 70 %), engaged views and the biggest retention drop (CHANNEL_DIRECTION §8F).
#   FX KIT `src/fx` (guide `docs/FX_KIT.md`, research `docs/research/VISUAL_RESEARCH.md`): time-of-day skies, clouds, fractal
#   ridges + haze, rain/splashes/puddles/wet pillars, lightning, fog/smoke/embers, light shafts, bloom, Fresnel water,
#   Herodian/Roman stone, columns, arches, roof tiles. Test comps FXStorm/FXDawn/FXInterior/FXCity. Use it before hand-drawing.

# ★★ 3D STANDARD (owner, 2026-12-02): BEFORE ANY 3D WORK (Blender set, prop, material, light, camera, 3D render) READ IN FULL
#   `BLENDER_PRO_PIPELINE.md` (repo root; copy in the skill's references/). It is the permanent standard and WINS over every
#   other file on 3D. Also read INTERIORS_AND_3D.md, NATURE_MOTION.md and ACTING_AND_ENVIRONMENTS.md for the scene.
#   Character style: 2D rig characters inside 3D sets (option A). A full-3D character test on one script is planned — not built yet.
#   Blender LTS PINNED: **Blender 5.2 LTS** (5.2.5; supported to July 2028). Owner PC: setup/install_blender.ps1 (portable,
#   %LOCALAPPDATA%\Programs\Blender Foundation\Blender 5.2). Cloud: `pip install --break-system-packages bpy==5.2.5`
#   (Cycles needs `addon_utils.enable('cycles')` — pro_tools does it). Library: blender/library/, scripts: blender/scripts/.
#   MACHINE (Part 0.1, 2026-12-02, setup/machine_report.txt): Win 11, i7-8750H 6c/12t, 16 GB RAM, GTX 1050 Ti Max-Q 4 GB VRAM
#   (+ Intel UHD 630), 117 GB free on C:. Project folder is inside OneDrive: keep blender/renders/ out of sync if it fills up.
#   RENDERER: weak GPU (4 GB, no RT cores) → **EEVEE is the main renderer for animated shots**; **Cycles for stills, backgrounds
#   rendered once behind a static camera (Part 8), hero close-ups and the lookdev benchmark** (GPU via CUDA/OptiX when the scene
#   fits in 4 GB, else CPU 12 threads). Update the NVIDIA driver (installed one is from 2023-03) before GPU renders.
#   Cloud workspace = CPU only, 2 cores: fine for building/previews; 4K finals are slow there (~1 h+ per frame).
#   BlenderMCP = "MCP for Blender" (github.com/ahujasid/blender-mcp, package `mcp-for-blender`; old `blender-mcp` still works).
#   ✅ WORKING 2026-12-02 in cloud chats via the Claude DESKTOP EXTENSION `setup/mcp-for-blender-1.0.2.mcpb` (Settings →
#   Extensions → Advanced settings → Install extension). Tools appear as mcp__remote-devices__MCP_for_Blender__* (look,
#   get_scene_info, execute_blender_code, search_assets/import_asset for Poly Haven). Owner's Claude is the MICROSOFT STORE app:
#   it ignores %APPDATA%\Claude\claude_desktop_config.json (its real file is LocalAppData\Packages\Claude_*\LocalCache\Roaming\
#   Claude\...) and only loads local tools as Extensions; the launcher must RELAY stdin/stdout (inherited stdin closed at once).
#   Debug log: setup/mcp_debug/launcher.log. In Blender press N → "MCP for Blender" tab → Connect. Telemetry OFF.
#   `look` mode=viewport can return a blank image if Blender is behind other windows — use mode=angles/camera instead.
#   Owner currently has Blender 5.3.0 installed (not the pinned 5.2 LTS) — recommend adding 5.2 LTS side by side.
#   Shader cost switches (master_materials.py): AFA_AO_SAMPLES (6), AFA_BEVEL_SAMPLES (4), AFA_EDGE_NORMAL (0 = off).
#   LIBRARY BUILT 2026-12-02: materials/master_materials.blend (44 presets on 23 masters), lighting/<10 rigs>.blend,
#   cameras/camera_rigs.blend, props/<category>/*.blend, sets/lookdev_benchmark.blend. Rebuild: build_library.py.
#   LOOKDEV BENCHMARK 2026-12-02 rendered at 4K (docs/lookdev/2026-12-02/REVIEW.md) — ✅ APPROVED by the owner 2026-12-05.
#   It is now the reference look for 3D sets; the church nave may be built (still follow BLENDER_PRO_PIPELINE.md).

# ★ BEFORE building ANY interior, building, solid 3D object, water or wind scene, READ IN FULL (owner, 2026-12-02):
#   `.claude/skills/apostolic-shorts/references/pack2/INTERIORS_AND_3D.md` (rooms/buildings in real 3D coordinates through ONE
#   camera; Blender Path A or engine/camera.py Path B; sizes; 3-tone shading, contact shadows, thickness; church/cell/upper room/
#   tomb layouts) and `.../pack2/NATURE_MOTION.md` (sums of deep-water waves, Gerstner storms, perspective water, reflections,
#   spring-damper floaters; traveling gusts, spring sway, base-to-tip hierarchy, cloth/hair/flame/smoke). Study the matching
#   sheet/clip in `.../pack2/assets/reference/` first, then use the modules: `engine/water.py`, `engine/wind.py`,
#   `engine/camera.py`, `blender/` (sets + toon/outline render + camera JSON). Never fake perspective by eye.

