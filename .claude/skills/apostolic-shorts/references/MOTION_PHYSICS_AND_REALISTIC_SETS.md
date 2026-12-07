# Motion, physics, expressions and realistic sets — taken from the Stickman skill (owner, 2026-12-07)

The owner asked: take the new character MOVEMENTS, PHYSICS and FACIAL/BODY EXPRESSIONS and the REALISTIC BLENDER BACKGROUND
rules from the Stickman skill (`.claude/skills/stickman-videos/references/RIG_ENGINE_SPEC.md`, `SETS.md`, `LESSONS.md` and the
"MASTER REMOTION 2D STICKMAN" spec at the end of CLAUDE.md) and use them for the Christian channel too.

**What this file does NOT change:** how the characters LOOK. Same `Person` rig (`src/characters/Person.tsx`), same storybook
faces, heads, beards, hair, robes, colours, eyes and cast designs. Only how they MOVE, how their faces and bodies ACT, and how
real the backgrounds look.

**Reverence still wins** (CLAUDE.md §5–6, §11 and the skill's §2): no slapstick, squash/stretch, ragdoll falls, steam puffs,
laughing or smug faces on Christ, the Theotokos or the saints. Where a Stickman move is cartoon-only, this file says what the
Christian version is. Stickman-only things NOT taken: its look (round heads, mittens), Fredoka/Caveat branding, the Clock /
Decisions / Receipts story devices, the owner's narrator voice and music rules.

**Status of the code:** these are the rules and recipes. The Person rig already has breathing, blinks, eye darts, weight shift,
a simple walk bob (`walking`), robe/beard follow-through, IK arms and expression/pose blending. The new locomotion cycles and
one-shot reactions below are NOT built for Person yet — build each one ONCE, in a shared module
(`src/characters/motion/` — e.g. `physics.ts`, `reactions.ts`, `ContactShadow.tsx`, `CameraRig.tsx`, `PropPop.tsx`),
the first time a script needs it, then reuse it. Never put this code inside `src/stickman/` or the other way round.

---

## 1. Core motion principles (every character, prop and camera move)
- **No linear motion.** Characters, cameras and props move with `spring()` or eased curves (`Easing.bezier`, easeInOutCubic,
  easeOutExpo for punch-ins, easeInOutSine for drifts). Linear is only for things that really are constant (a clock hand,
  falling rain, scrolling water).
- **Anticipation:** every big action starts with a 3–6 frame counter-move (bend before rising, draw the arm back before
  pointing or blessing, lean back before stepping forward). For holy figures keep it small and slow — dignity, not snap.
- **Follow-through and overlap:** parts never stop on the same frame. Body stops → head settles 2–4 frames later → hands
  2 frames after that → beard, hair, sleeves, robe hem and veil 3–6 frames after that.
- **Arcs:** hands, heads, thrown or falling things travel on curves, never straight lines. A hand coming up to bless swings
  up and in on an arc; a head turn dips slightly in the middle.
- **Squash & stretch:** keep volume (`scaleX = 1 / scaleY`). ONLY for non-holy cartoon elements (animals, objects, splashes,
  the whale, a dropped basket) and very lightly (≤ 3 %) for ordinary people landing a jump. Never on Christ, the Theotokos or saints.
- **Weight:** heavy things start slowly and stop slowly; light things react fast. Old saints move slower than young disciples.

## 2. Grounding a character in the scene (so they never look like stickers)
- **Contact shadow under every standing/walking character:** a soft, blurred dark ellipse on the floor under the feet
  (hue-neutral black, never coloured). When the feet/body lift (jump, being lifted, rising), the shadow gets SMALLER, FAINTER
  and BLURRIER; when they land it snaps back. Sitting = shadow under the seat and feet.
- **Rim light from the scene's one light:** a thin (1–3 px) light edge on the side of the character facing the motivated light
  (lamp, window, sunrise, divine light from behind), and a soft shade on the other side. Brightness only — **skin hue
  protection still applies** (CLAUDE.md §7: hue within ±5°, saturation within ±10%; warm glows go BEHIND characters).
- **Four depth planes in every scene:** Z-0 far background (slowest parallax, slight blur with depth of field) · Z-1 midground
  set · Z-2 characters and the props they touch · Z-3 foreground framing (columns, olive branches, lamp chains, dust motes,
  incense, passing the lens; fastest parallax).
- **Feet on the floor anchor** (from a Blender plate, §6.4) at the right scale; people further back stand higher on the screen
  and smaller, toward the horizon.

## 3. Physics and movement cycles (adapted to robed characters)
Long robes hide most of the leg, so the motion shows through the **hem, the feet peeking out, the hips, the torso bob and
the arms**. Every cycle has centre-of-mass bob, hip counter-rotation, arm counter-swing and no foot sliding.

| Cycle | How it moves | Christian-channel notes |
|---|---|---|
| **Walk** | 4 phases: contact → recoil (body LOWEST, weight on the front foot) → passing (body HIGHEST) → high point. Arms swing opposite the legs with the elbow lagging ~3 frames. Feet roll heel → flat → toe and stay PLANTED while on the ground. | Calm, steady pace for saints and Christ; the hem sways and trails the step; long beards and veils swing a little behind the body. Walking AWAY = `back` view, smaller as they go (Corrections 2026-12-01). |
| **Run** | Torso leans 15–25° into the run, both feet off the ground for a moment, high knees, elbows ~90°, fast arm pump. | Ordinary people only (a disciple running to the tomb — John 20:4 — is allowed; Christ never runs). Hem flies back, mantle lifts. |
| **Sneak / careful steps** | Hunched spine, lowered body, knees bent, high slow steps, hands out a little for balance. | Spies, thieves, Nicodemus coming by night (John 3:2) — a quiet, careful walk, not comic tiptoeing. |
| **Sit down** | Hips go back first while the torso leans forward to balance, knees bend, the body settles onto the seat with a small cushion settle, then the spine straightens. | Bishops onto a cathedra, a monk onto his stool. No bounce on holy figures — just a soft settle. |
| **Sit idle** | Small leans forward/back, hands resting on knees or a book, a foot shifts, breathing. | Elders listening; the narrator monk at his lamp. |
| **Stand up** | Lean forward over the feet first, push up through the knees, a tiny overshoot at full height, settle. | An old saint uses a staff or a hand on the knee — slower, heavier. |
| **Jump / leap** | 4–6 frame crouch with arms back → explosive rise (slight stretch) → brief hang at the top → legs reach for the ground → landing squash → recover. | Ordinary people/animals only; a leaping fish travels nose-first (Corrections 2026-12-01). |
| **Trip / stumble** | Front foot catches, hips lurch ahead of the feet, arms reach out to catch balance, then either recovery or a fall. | Never on holy figures. For serious beats (Peter sinking — Matthew 14:30), show the struggle and Christ's hand catching him, not a comic flail. |
| **Fall / collapse** | Limbs trail upward in a free fall, the body tips toward horizontal; impact = 2-frame hit-stop, shadow spreads, a small secondary settle of head/limbs, optional dust. | Use for soldiers falling back (John 18:6), Saul falling on the road (Acts 9:4), the walls of Jericho's dust. Dignified, never graphic; the figure moves as jointed parts with pivots, never a whole-sprite tilt (CLAUDE.md §5). |
| **Push / pull / lift heavy** | Body leans ~45°, legs braced wide, slow heavy steps, a slight strain tremble (`sin(frame*1.5)`, 1–2 px), then a recoil when the object finally moves or drops. | Rolling the tomb stone, hauling nets (John 21:6), Noah's family loading the ark, carrying the cross (solemn, no tremble gag — heavy, slow, stumbling under the weight). |

Tool actions (axe, hammer, oar) stay two-handed and land on their target: anticipation → fast strike → impact → recoil
(Corrections 2026-12-03 §5). Hand-offs happen at hip height or with arms well out, never with short chest-height reaches
that bow the IK arm into "( )" (Stickman lesson; same IK problem in Person).

## 4. Face + body together (expression presets with posture)
Every emotion drives the FACE (already in the rig: `FACES` in Person.tsx) AND the BODY (posture, head, shoulders, hands).
Blend from one to the next (the rig eases expressions and poses; react 0.2–0.5 s AFTER the cause). Use the lowest intensity
that reads on a phone. The mood table in SKILL.md §2.1 still decides which emotions are allowed.

| Stickman preset | Christian rig face | Body / posture to add | Who may use it |
|---|---|---|---|
| neutral / calm | `neutral`, `peaceful`, `serene` (Christ) | relaxed shoulders, breathing, soft blinks, slight weight shift | everyone |
| happy | `warm`, `gentle`, `joy` | posture lifts, shoulders a touch up, a small rise in the knees | `warm`/`gentle` for holy figures; `joy` for ordinary people and Pascha joy |
| laughing | `joy` (open smile) | head back a little, chest bounce | ordinary people in happy moments ONLY; never holy figures (no laughing, no teeth) |
| excited / celebrating | `joy` | lean forward, `armsUp` / `orans` | Pascha, healings, crowds; Christ never |
| mad / furious | `angry` | rigid, shoulders high, fists at the sides with a slight tremble, leaning forward, heavy steps | villains, mockers, persecutors only. NO steam puffs or red face (cartoon). Holy firmness = `stern` with level brows and a still, upright body |
| sad / upset | `sad`, `concern` | spine slumps, head droops, arms hang close, slow shallow breaths, knees slightly soft | everyone (holy figures: sorrow stays upright and dignified) |
| crying | `grief`, `anguish` | head down, shoulders shake gently, hand to the face (`grief` icon pose), a few tears | Peter after the denial, the women at the cross, Christ at Lazarus' tomb (John 11:35) — quiet tears, never wailing |
| puzzled / confused | `confused`, `thinking` | 15–20° head tilt, one hand to the chin (`thinkChin`), hip shifted | skeptics, questioners, disciples ("what does this mean?"); never Christ |
| unsure / awkward | `worried`, `ashamed` | shoulders drawn in, eyes dart sideways, one hand rubs the neck or opposite forearm | ordinary people; Peter before the servant girl |
| curious / intrigued | `curious`, `wonder` | neck and torso lean toward the thing, head cocked, hands behind the back or on the knees | listeners, Zacchaeus, the Magi |
| shocked / mind-blown | `shocked`, `surprised`, `awe` | quick spring recoil back (3 frames), hands up near the cheeks (`handsToCheeks`), a brief stretch then settle | ordinary people at a miracle; holy figures get `awe` without the recoil |
| flinch / startled | `afraid` (eyes squeezed) | 8–12 frame one-shot: eyes shut, head snaps back and down, shoulders up, forearms up in front of the chest, spring back | sailors in the storm, guards at the tomb; not on holy figures |
| scared | `afraid`, `fear` | trembling hands/knees, hunched protective posture, backing away slowly | ordinary people, villains; never "fear" on good holy characters (inner brows rule) |
| smug / confident | `smug` | half-lidded eyes, chin up, arms crossed or hands on hips | villains, proud rulers, the Pharisee in the parable only |
| explaining | `warm`, `solemn`, `neutral` + `explain`/`teach` pose | rhythmic open-palm beats, counting on fingers, sweeping gestures, peaking on stressed syllables | the speaking character ONLY while their own quoted words play (lip-sync rule) |
| exhausted / overwhelmed | `sad` / `worried` + low lids | deep forward slump, hands on the knees, slow heavy chest heave, optional sweat drop | labourers, Elijah under the broom tree (1 Kings 19:4), the disciples asleep in Gethsemane |

## 5. One-shot reactions layered on top of any state
Build a small sequencer (`triggerFlinch(atFrame)`, `triggerNod(atFrame)`, `triggerPoint(atFrame, target)`,
`triggerFacepalm(atFrame)`, `triggerLookAt(atFrame, target)`) that adds a short reaction ON TOP of the base pose/walk/sit,
so e.g. a disciple can keep walking while looking puzzled, or a seated elder can nod while listening.
- **Nod** — listeners nod on the narrator's statements (small, 2–4°). **Point** — eyes first, then head, then the arm (the
  2026-12-02 pointing rule). **Flinch** — ordinary people only. **Facepalm** — ordinary people in a light moment only; never in a
  solemn beat, never holy figures.
- Listeners react: during narration, characters keep idle life + small reactions (nods, weight shifts, eye darts toward
  what is mentioned). Voice-reactive head bobs, gesture emphasis and the "active speaker" lean apply only to the character
  whose OWN quoted words are playing (same as the mouth rule). The amplitude can be read with `@remotion/media-utils`
  (`useAudioData` + `visualizeAudio`) — still only during that character's quote.

## 6. Idle life, camera and props (pacing tools)
- **Idle life always on** (already in Person): breathing on ~3–4 s, blinks every 3–5 s (90–140 frames) with occasional
  doubles, eye darts, ±2° head bob, weight shifts, slight wrist sway, robe/beard/hair follow-through. No frozen character ever,
  even in pauses or freeze frames.
- **Visual reset every 2–3 s** (CLAUDE.md §3 "something changes every 1.5–3 s"): a spring punch-in (1.0 → ~1.12–1.18 on a key
  word), a whip pan with blur, an emotion/posture change, or a prop/visual idea appearing.
- **CameraRig drift:** every shot floats very gently (multi-sine drift of a few px in x/y and a sub-degree rotation), on top of
  the `Cam`/`Shot` keys. Calm for prayer and holy moments (slower, smaller); never shaky-cam except a deliberate impact shake.
- **PropPop:** objects, icons, scrolls, coins, diagrams appear at the character's hand or shoulder with a quick spring
  overshoot (≈ damping 12, stiffness 180), a slight wobble and a soft drop shadow. Use for ideas and objects — never for holy
  objects in a solemn moment (the Gospel, the chalice, relics appear calmly with light, not a bouncy pop).

## 7. Realistic Blender backgrounds (textures, shapes, buildings, filled-in details)
These add to — not replace — `BLENDER_PRO_PIPELINE.md`, `pack2/INTERIORS_AND_3D.md` and the "BLENDER RENDERING RULES" in
CLAUDE.md (Cycles + denoise + AgX, HDRI world, imported models with bevels, 35–85 mm DOF cameras, test frame first).

### 7.1 Start from real references
Look at 6–8 real reference photos of the place first (period churches, Byzantine interiors, monastery cells, 1st-century
Judean houses, olive groves, harbours, desert monasteries) and copy what makes them read as REAL: wall surfaces and wear,
how light falls through a small window, objects on every shelf, floor texture, dirt in corners. Compare the preview with them
before the finals.

### 7.2 Objects: imported scans, measured and scaled
- **Real objects = imported CC0 scans** (Poly Haven: `python3 tools/get_polyhaven.py model|texture|hdri <ids>`, saved to the
  git-ignored `assets/`, logged in `assets/LICENSES_polyhaven.txt`). Browse the thumbnails first.
- **MEASURE every model** (bounding box) before placing it — many scans come at silly sizes (a 2.6 m dresser, a 0.87 m
  table). Scale to real size (codex ≈ hardcover book, oil lamp fits a palm, door ≈ 2 m, column by the building's order).
- **Model only architecture and built-in joinery** (walls, arches, apses, domes, columns, niches, iconostasis panels, doors,
  window frames, steps, benches), always bevelled. The shared kit `blender_scripts/stickman_set_kit.py` has reusable helpers
  (architecture boxes + boolean holes, `wall_window`, `curtain`, `lathe` for round things — lamps, jars, columns —, `imp` model
  import with the black-model fix, ray-cast `top_z` to set things on surfaces, `hdri_world`, `sun`, `write_anchors`,
  `render_all`). Reuse it (import it; don't copy Stickman sets themselves).
- **Period accuracy wins over what the scan library has:** no modern objects, no Western/Gothic items (CLAUDE.md "Historical
  accuracy", §11). If no period-correct scan exists, model it simply (clay jars, oil lamps, scrolls, codices, wooden stools) or use
  `pack2` props.
- **Style must match inside one place** (a 4th-century basilica: marble, mosaics, bronze lamps — not a carved Victorian chair).

### 7.3 Textures that read as real
- Scans for stone, floors, wood, fabric. Walls = plaster scan under an 80–90 % flat paint/limewash mix (pure scans look
  blotchy). Check each scan's roughness map — a polished-floor scan at 0.1 becomes a mirror; multiply up to ≈ 0.35.
- Fabrics/rugs/carpets: keep Sheen low (≤ 0.1) or colours wash out pink/grey; patterned textiles = border bands + field
  pattern woven through a fabric scan with slight colour noise.
- Add age: grime in corners, soot above lamps, worn steps, cracks, chipped plaster, faded fresco edges.
- 2D sets still use the texture library (`tools/make_textures.py`, `src/components/Tex.tsx`) — Corrections 2026-12-03 §1.

### 7.4 Fill every surface (personality)
15–25 small, real-scale details per room, all RESTING on surfaces with contact: codices and scrolls on shelves, a lamp
with soot above it, a clay jar, a bench with a folded cloak, icons on the wall, candle stands, a censer, baskets, a broom,
plants in the courtyard. Matches the 2026-12-01 "backgrounds need PERSONALITY" rule.

### 7.5 Light = mood (one motivated key light)
| Mood | Recipe |
|---|---|
| warm / teaching / homely | warm sun through the window (~4300 K) + one warm oil lamp (~2700 K), soft sky fill |
| grief / Holy Friday / loneliness | dusk: blue-violet sky fill, no sun, lamp dim or out |
| hardship / winter / exile | cold grey-blue window light, desaturated walls |
| public place / market / council | bright even daylight |
| danger / storm | strong rim light, saturated stormy sky, lightning |
| divine light | broad warm rays / bloom from behind or above the whole figure — never a ring or disc at a head |

### 7.6 Putting 2D characters into a 3D plate
- Render each camera angle ONCE: a background plate + a foreground plate (`_fg`, only the objects in front of the characters,
  made with a HOLDOUT pass so the cut is exact) + a JSON of anchors (floor points → image px + px-per-metre, table/seat tops).
  Plates 1.25× the video size (1350×2400) so pushes stay sharp; convert to 8-bit (JPG background, PNG `_fg`).
- Stack in Remotion: plate → character (`<Person>` at the floor anchor, scale from px-per-metre) → `_fg` plate → props on the
  table → the character's arms (only for real actions on the table).
- Camera angles per set: wide 22–26 mm (eye height ~1.2–1.35 m, slight down tilt, keep the front floor clear, the window — the
  light's reason — in shot), a medium at seated eye level, an insert 50–85 mm on a key prop. High angle = smallness, low angle =
  authority (CLAUDE.md §3).

### 7.7 Gotchas already found (save time)
- glTF imports can render near-black (vertex-colour multiply) → `kit.fix_base_color` / `kit.imp` fixes it.
- `box()` bakes location into the mesh → measure positions from vertices, not `obj.location`.
- `world_to_camera_view` returns the frame centre until `bpy.context.view_layer.update()` runs after setting the camera.
- Strong sun on pale surfaces blows out to white → lower it and check inserts at full size.
- A doorway to another room needs that room lit, or the opening goes black.
- Wide vertical frames show lots of ceiling AND floor: build a real ceiling/vault and a tall enough wall; tilt down slightly.
- Remotion doesn't wait for SVG `<image>` → use Remotion's `<Img>` or preload with `delayRender`/`continueRender`.
- Every `remotion render/still` leaves 1–2.6 GB in `/tmp/remotion-webpack-bundle-*` → delete after renders.
- Cloud CPU: preview (50 %, 16 samples) ≈ 12 s per image; a 1350×2400 final at 64 samples ≈ 5–6 min. Preview first, look,
  then render finals once.

## 8. Holding things and arms (lessons from both channels)
- Short reaches at chest height bow IK arms into "( )" → hands rest ON a surface far enough out, or one hand carries the
  prop hanging at the side.
- A paper/scroll held open in front of the body: draw the body with the hands off, then the paper, then the hands gripping its
  edges, so the arms sit BEHIND it.
- A book never has an arm cutting across its open pages; the hand wraps the outer edge (2026-12-01 book rule still applies).
- Labels that point at something in the world sit inside the camera; check the LAST camera key so the object and its label
  stay in frame. Work out where captions land on faces for each camera key: `screenY = (worldY − camY)·zoom + 960`.

## 9. QA additions (add to SKILL.md §7 checks)
- Contact shadows present and shrinking when off the ground · rim light on the side facing the light, skin hue unchanged.
- No linear moves (look at the curves of character/camera keys) · anticipation before big actions · parts settle on
  different frames · arcs, not straight lines.
- Feet planted (no sliding) during walks · centre-of-mass bob present · arm counter-swing.
- Every emotion shows in the BODY as well as the face, and is allowed for that character (holy-figure column above).
- Blender plates: real-scale objects, period-correct, 15–25 details, textures not blotchy/mirror-shiny/washed-out.
