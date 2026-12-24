---
name: painted-light
description: The "Painted Light" standard for BACKGROUNDS — how top stylized studios (Arcane/Fortiche, Klaus, Spider-Verse, Puss in Boots, Ghibli, Makoto Shinkai) and stylized games (Guilty Gear Xrd, Genshin, Hi-Fi Rush, Sable, Firewatch, Breath of the Wild) light and texture their worlds so they look rich and professional WITHOUT photorealism. Load it before building or fixing ANY background, 3D set, sky, landscape, interior or lighting setup on either channel, and in the background QA pass. Covers value structure, designed key/shadow/bounce/rim light, warm-light/cool-shadow colour, toon ramps with a warm terminator, gradient (colour-by-distance) fog, brush-like textures that live in the light, edge control, light as storytelling, putting 2D characters INTO the set's light, living light, grading, scene recipes and a squint-test checklist, all mapped to this repo's code.
---

Start with the one-page World Card: .claude/skills/scene-detail/references/WORLD_CARD.md (place, hour, light, camera, things: what to decide, in what order, with which tool).

## WHAT TO DO (ten lines)
1. Write the colour key line for each scene: preset, where the light comes from, the emotion, the focal point (section 3, step 0).
2. Write the video's colour script at script time: 3 to 5 acts, `checkColourScript`, saved as `docs/<video>/colour_script.json`.
3. Name the ONE light source of the shot and where it is. Every window, sky and shadow agrees with that hour.
4. Plan 3 to 4 big value masses, with the focal person at the strongest contrast (section 1, point 1).
5. Light the SET with `paintedRig` and `<PaintedWorld>` (section 3). Outdoors with a wide view, use `<LandscapeShot>` (section 3b).
6. Light the PEOPLE with one light plan and `<Lit plan at>` (section 3a). Never by hand in a new video.
7. Build the layers in order, L0 to L6 (section 2), with one living light element in every shot.
8. Squint test the key stills: `python tools/qa_values.py <stills>/*.png --save <stills>/qa`. Fix every FAIL.
9. Check the light and the colour: `npx tsx tools/qa_light.ts`, then `python tools/qa_hue.py draft.mp4 --script docs/<video>/colour_script.json --strict`.
10. Walk the checklist in section 6 at full size. Nothing round or bright directly behind a holy head.

# Painted Light — stylized worlds with "more to them"

The owner's goal (2026-12-09): *"I don't want hyper realism but I want there to be more to them like top 2D-person and 3D-background
animation channels."* This skill is how the best stylized studios do exactly that. Research and sources: `references/SOURCES.md`.

**The one idea behind all of it:** top studios **design** light and texture the way a painter does. They don't let the
renderer calculate everything. Arcane's artists painted the highlights and shadows straight onto their 3D models. Klaus broke
light into five simple passes (key, bounce, ambient, occlusion, rim) and drew each one on purpose. Firewatch tinted its fog
with a colour gradient by distance. So the extra richness comes from **choices** (value, colour, where detail goes, which edges
are sharp), not from more polygons or photo textures.

How it fits the repo's other rules:
- **STYLIZED TOON 3D** (CLAUDE.md) stays the base for Christian-channel sets: Three.js toon/matte geometry, ink edges, one key
  light + hemisphere fill + fog. This skill is the **lighting and texture layer on top of it**. It never brings back photoreal
  scans or Cycles plates.
- **The signature look in one sentence** (2026-12-11): the signature look = simple bevelled stone/arch/hill shapes + ONE warm low key with rim light + colour fog + big soft painted textures + a camera that trucks/dollies through real depth (one camera = true parallax); flat painted planes only for FAR layers (sky, ranges, skylines); Blender = the workshop for baked glTF props/pieces, not a shot renderer. Test comp `SignatureLookTest`. Plan + sources: docs/research/LOOK_TOOLS_VOICE_PLAN.md.
  Newer: "ONE warm low key" is one light source for each scene, not one colour for every video. Its hour and colour come from the scene and the colour script (2026-12-19: three looks or more, one act cool or neutral). On people the rim comes from the light plan (section 3a, 2026-12-20).
- **Skin-hue protection** (CLAUDE.md §7) still applies to characters. Coloured shadows, coloured fog and grades go on the
  **set**. Light on a character changes brightness only, plus a rim in the key colour. Darkness over people stays hue-neutral
  (`Shade`).
- **Reverence:** divine light is broad rays or a soft bloom from behind the whole figure. Never a ring or disc at a holy head.
  No tree, lamp or bright patch directly behind a holy figure's head.
- **viral-polish hierarchy:** sets ≤ 40 % saturation (`SurfaceMat` mutes automatically), the focal prop and the active
  character's clothes are vivid. Painted Light works *inside* that rule.
- **Shared-tool rule:** `src/fx/`, `Stylized3DEnvironment` and `AtmosphericLighting` defaults never change. Every new look in
  this skill is a NEW opt-in prop, material kind or component, so no old video changes when it is re-rendered.
- **Both channels** can use this craft. Each channel's own skill still decides its LOOK: Doodle Folk and Stickman rules win
  there, and Stickman uses this skill only when the owner asks.

---

## 1. The ten things top people demand (and how to hit each one)

### 1. Value structure first: 3–4 big masses, readable in one squint
Pros block a frame into a few big light and dark shapes before adding any colour or detail. A frame that reads in greyscale
reads on a phone. Sable's team said it outright: with flat shading you build scenes in *layers* of lighting, fog and lines.
- Plan every shot as **3–4 value masses**: sky/background (light), far land (light-mid), mid set (mid), foreground framing
  (dark). The focal character sits where **the strongest value contrast in the frame** is: a dark figure on a light area, or a
  lit figure on a dark area.
- Targets (greyscale luminance 0–100): sky 75–95 · far ranges 60–80 · mid set 35–65 · foreground framing 5–25 · focal
  contrast step ≥ 35 between the character and what is right behind it.
- **Shadows cover about 20–35 % of the set.** Under 10 % looks flat and "lit by nothing". Over 50 % muddies the frame (unless
  the shot is meant to be a night or crypt).
- No large mid-grey areas with nothing in them. Every mass gets a gradient (lighter toward its light source).

### 2. Designed light, not "calculated" light: Klaus's five passes
Klaus made flat drawings look sculpted by giving every scene and character five passes: **key, bounce, ambient, occlusion,
rim**. Use the same checklist on every set and character:

| Pass | What it is | How we do it |
|---|---|---|
| **Key** | ONE motivated source (sun, lamp, window, fire) | `LightRig3D keyDir/keyColor` (3D) · `LightRig` preset (2D) · `SceneWrapper light` |
| **Bounce** | Warm or coloured light thrown up from the floor and walls onto the undersides | hemisphere `ground` colour = the floor's colour (sand → warm ochre, grass → olive, stone → grey-beige); a soft floor-coloured gradient on the lower 30 % of characters |
| **Ambient** | The sky's fill in the shadows | hemisphere `sky` colour = the sky colour, tinted toward blue or violet outdoors |
| **Occlusion** | Darkening where things meet (corners, under eaves, where feet touch the floor) | vertex-colour AO on 3D meshes (darken creases and bases 15–30 %) · `ContactShadow` · `CharacterShadow` |
| **Rim** | A thin bright edge on the side facing the light, separating the subject from the background | (REPLACED 2026-12-20 for people in NEW videos: see section 3a) `CharacterRig` rim (key colour, 1–3 px) · back-lit set silhouettes get a warm edge line |

If a pass is missing, the frame looks cheap. Missing **occlusion** = things float. Missing **bounce** = shadows look dead.
Missing **rim** = characters merge into the background.

### 3. Warm light, cool shadow (and never grey or black shadows on sets)
The most common stylized-texturing rule: warm light and cool shadows work very well together. Shadows on SETS are a colour, not
just a darker version of the surface.
- **Shadow colour** = the surface colour × 0.45–0.65 brightness, hue shifted **20–40° toward the ambient** (blue/violet under
  a blue sky, green-blue under trees, deep red-brown in firelit rooms), with saturation **+10–20 %** (shadows are slightly
  *richer*, not greyer).
- **Lit colour** = the surface colour warmed slightly toward the key (golden hour +8–12° toward orange).
- **The warm terminator:** right where light turns to shadow, a thin band (2–5 % of the form) that is **more saturated and
  warmer** than both sides. It is what makes Arcane, Genshin and Ghibli forms feel soft and alive instead of plastic. It is a
  must on rounded set pieces (rocks, columns, domes, tree canopies).
- Night does not mean black. Moonlit shadows are deep blue (`#1B2440` range, never `#000`). Warm firelight pockets go
  against them.

### 4. Controlled bands: a 3-tone toon ramp with tinted steps
Cel shading puts a surface either in light or in shadow, so a tiny wobble in the surface makes ugly blotches. Guilty Gear Xrd
fixed this with hand-edited normals and per-vertex threshold control, and Genshin uses ramp textures for the light-to-shadow
step.
- Sets use a **3-band ramp: light / mid / shadow**, each band its own tinted colour (point 3), with the steps slightly soft
  (a 1–3 % blend) rather than pixel-hard. `kind="painted"` does this (§3); the old `toonGradient` is grey 90/175/255.
- **Smooth the surface before banding:** `mergeVertices()` + `computeVertexNormals()` on organic meshes (already a Trinity
  lesson), and simple, broad normals on rocks and hills so bands make big designed shapes, not noise.
- Big forms get **big shadow shapes**: one clean shadow side on a building, not ten speckles.

### 5. Atmospheric perspective by COLOUR: gradient fog (Firewatch)
Firewatch's signature look came from fog whose colour comes from a gradient by distance: near haze is warm, far haze takes the
sky colour. Plain single-colour fog gives a grey wash.
- Every exterior gets **3 depth zones**: near (full colour and contrast, darkest darks), middle (contrast −30 %, shifted toward
  the haze), far (2 values only, nearly the horizon-sky colour, no ink lines or very thin ones).
- The fog colour **matches the sky right behind it**: dawn → peach, noon → pale blue-white, golden → amber, night → deep blue.
  Never a black void at the horizon (existing rule), and never grey fog under a coloured sky.
- In 2D layers use `atmos(col, haze, d)` from `src/fx/noise.ts` and `Ridges` (already does this). In 3D wrap the set in
  `<PaintedWorld>` (gradient fog + valley mist from the preset, §3).
- **Interiors get atmosphere too:** a light haze in the air (incense, dust, smoke) makes light shafts visible and pushes the
  back wall away.

### 6. Texture as brushwork, and it lives in the light
Arcane mixed hand-painted textures with simple 3D; Puss in Boots simplified surfaces so they would render like brushstrokes and
added brushstroke maps as an extra layer. The texture is *painterly marks*, not photo detail. The two rules that make it look
pro:
- **Texture lives in the light.** Surface variation (stone blocks, plaster patches, grain, cracks) shows at **±6–12 % value in
  lit areas**, is squashed to **±2–4 % in shadow**, and almost disappears in the far zone. That matches how painters work and
  stops the frame looking noisy.
- **Detail follows a focus gradient:** the most detail (stone edges, chips, grass blades, flowers) sits **near the focal
  character and on lit edges**. It thins out toward the frame edges and the distance. Firewatch's art team wrote that "less is
  more" for its trees: big simple masses with a few defining shapes.
- **Shapes over speckles:** large shapes 60 % · medium 30 % · small 10 %. Brush marks are directional (follow the form: along
  a column, across a hill slope), never random static.
- **Edge breakup and wear:** Puss in Boots added broken edges and graphic rims. Our version: corners of stone and wood get a
  slightly lighter worn edge in the light, and silhouettes of rocks and plaster get small irregular notches. That beats
  perfectly straight CG edges.
- Use the repo's texture library (`tools/make_textures.py` → `public/textures/tile_*.png`, `Tex.tsx`) at LOW contrast, and
  the `tex=` brush textures (§3) on 3D sets.

### 7. Edge control: sharp where you want the eye, soft where you don't
Spider-Verse drew its lines as their own layer, separate from the form, and placed them by design. Pros choose which edges
are lost and which are found.
- **Sharp, high-contrast edges** go at the focal area and on silhouettes against the sky. **Soft or lost edges** go in shadow
  areas, far zones and the frame corners.
- Ink lines (existing `Ink`, 5 px) are thinner and lighter with distance: near 5 px dark ink · mid 3–4 px · far 1–2 px tinted
  toward the haze, or none. A thick black line on a distant mountain flattens the depth.
- **Contour lines inside shadow** may be tinted (dark warm brown or deep blue) instead of pure ink, so shadow shapes stay soft.

### 8. Light tells the story: motivated, directed, emotional
Makoto Shinkai's films make the colour and tone of the light the focus of the frame. Light is a character.
- **One motivated source per scene**, and the frame *shows* or implies it (sun, window, lamp, fire, dawn glow). Keep the same
  direction across every shot of a scene (existing rule).
- **Light leads the eye:** the brightest light in the frame falls on or right behind the focal character, through a window
  beam, a clearing, a lamp pool or a sky gap. Darken the frame edges (vignette, foreground framing).
- **Colour of light = the emotion** (works with the colour script, CLAUDE.md §8): dawn peach = hope · noon white = exposure and
  judgment · golden amber = warmth and memory · blue hour = longing and mystery · night blue + a warm practical light = danger
  with comfort · storm grey-green = chaos.
- **Shinkai touches, used sparingly:** a soft lens glow and a few flare ghosts when the camera faces the sun (≤ 1–2 shots per
  video, never on a holy head), bloom on sky and water highlights, magic-hour rim light on hair and cloth.

### 9. Characters belong IN the light (the Klaus lesson for 2D-in-3D)
The giveaway of an amateur 2D-in-3D video is flat characters pasted onto a lit set. Klaus's KLaS tool tracked light and shadow
onto the drawn characters so they looked volumetric. Our version, on every character in every set:
- (REPLACED 2026-12-20 for people in NEW videos: see section 3a) **Rim** in the set's key colour on the side facing the key (CharacterRig does this; set `SceneWrapper light.angle` to MATCH
  the 3D `keyDir`).
- (REPLACED 2026-12-20 for people in NEW videos: see section 3a) **Shadow side:** a soft darkening on the side away from the key (brightness only, skin-hue safe).
- (REPLACED 2026-12-20 for people in NEW videos: see section 3a) **Bounce:** the lower body gets a faint floor-coloured lift (warm sand bounce in a desert, cool stone in a temple).
- **Occlusion:** contact shadow at the feet + cast shadow in the key direction (`CharacterShadow`, `Grounded`).
- (REPLACED 2026-12-20 for people in NEW videos: see section 3a) **Light wrap (compositing trick):** when a character stands in front of a bright sky or window, 4–8 px of that bright
  background colour bleeds over their silhouette edge at 15–30 %. That one trick makes a figure sit IN the scene (`CharacterRig lightWrap`, §3).
- **Same brightness as the set:** a character in a dark room is darkened (hue-neutral) to match. A fully lit character in a
  dim room looks pasted on.

### 10. Living light: the world is never frozen
Top channels keep light moving subtly: cloud shadows crossing hills, lamp flicker, leaf shadows swaying, dust turning in a
beam, heat shimmer, water glints.
- Every shot has **at least one moving light element**: `torchFlicker` on lamps · `DustMotes` / `Particles` in beams ·
  `LightShafts` / `GodRays` · drifting cloud shadows on the ground (preset `clouds`, §3) · dappled leaf light (gobo) under trees (preset `gobo`, §3) · `FresnelWater` glitter.
- Keep it slow and small (a 2–8 % brightness change, a 4–12 s cycle). Flicker is for flames only.

---

## 2. The layer stack (build every background in this order)

```
L0  SKY        3-stop gradient (zenith → mid → horizon) + sun/moon glow      TimeSky, SKY palettes (src/fx/Sky.tsx)
L1  FAR        2 values, haze-coloured, thinnest ink or none                 Ridges / Hills tinted with atmos()
L2  MID SET    3-band coloured ramp, warm terminator, AO, texture in light   kind="painted" + tex, GLTFProp, ContactAO
L3  CHARACTERS key + rim + shadow side + bounce + contact/cast shadow        <Lit plan at> (new videos, section 3a)
    (REPLACED 2026-12-20 for people in NEW videos: see section 3a)  CharacterRig light/formLight/bounce/lightWrap
L4  ATMOSPHERE colour-by-distance fog, shafts, dust, smoke, particles        PaintedWorld gradient fog, GodRays, Fog, DustMotes
L5  FOREGROUND dark framing piece, softer focus, passes the lens             foreground canvas / FocusG / blurred layer
L6  FINISH     selective bloom → grade → focus vignette → 3–4 % grain        Bloom, SceneWrapper grade, FocusVignette, FilmGrain
```

Grade rules: bloom only on the **top ~5 % brightest** pixels (sun, lamp flames, water glints, sky gaps). Bloom on everything
makes the haze the owner complained about in 2026-11. Grades stay skin-safe (the `GRADES` table already is). Grain stays 3–4 %.

---

## 3. Code kit: BUILT 2026-12-09 (all opt-in; old looks and defaults unchanged)

**Step 0 — the colour key (do this before any code).** For each scene write ONE line in the shot list:
`key: <preset> · light from <left/right/back, high/low> · story: <emotion> · focal: <who/what gets the brightest light>`
(e.g. `key: golden · light from screen-left, low · story: warmth before loss · focal: Peter's face + the cup`). Pick the preset
from the colour of the emotion (point 8). Every shot of the scene uses that line, so the light never jumps between cuts.

**3D sets (Three.js):** `src/engine/PaintedLight.tsx` + `src/engine/paintedTextures.ts`
```tsx
const PL = paintedRig('golden');                       // presets: dawn noon golden night lamp temple storm grove
<svg ...><PaintedSky preset="golden" t={t} horizon={980} /></svg>        // the matching 2D sky, behind…
<Stylized3DEnvironment transparent light={PL.light} camera={cam} t={t}
  set={<PaintedWorld preset="golden" t={t}>                               // shares preset + clock with every material
        <InkBox kind="painted" tex="stone" .../>  <Column kind="painted" tex="stone" .../>  <Hills kind="painted" tex="grass" .../>
        <GLTFProp src="props/jug_01.glb" pos={[2.1, 0, -4.4]} height={0.62} color="#B57A52" />
        <ContactAO pos={[2.1, 0, -4.4]} size={[0.42, 0.42]} />
      </PaintedWorld>}
  characters={[{id: 'peter', pos: [0.3, 0, -1.4], render: (p) =>
    /* (REPLACED 2026-12-20 for people in NEW videos: see section 3a) */ <CharacterRig {...p} light={paintedCharLight('golden', cam)} formLight bounce="#E8C890" ... />}]} />
```
- `kind="painted"` on InkBox / InkCylinder / Column / Arch / Steps / Hills (or `<PaintedMat>` on your own mesh) = the painted
  material: Klaus's 5 passes in the shader (key tint, sky ambient on up-faces, floor bounce on down-faces, ground AO at wall
  bases, rim on back-lit silhouettes), a 3-band COLOURED ramp with cool shadows and the warm terminator, cloud shadows /
  leaf dapple (preset `clouds` / `gobo`), and gradient fog (near → mid → horizon colour + valley mist).
- `tex=` brush textures (procedural, seeded, triplanar, no UV seams): `stone` (ashlar), `plaster`, `mud`, `wood`, `sand`,
  `grass`, `rock`, `roof`, `brick`. They show in the light and fade in shadow and distance automatically. `texAmt` scales them.
- `vivid` on the focal prop (viral-polish hierarchy); everything else is pre-muted.
- Helpers: `ContactAO` (soft dark patch under an object), `InkHull` (silhouette line for curved meshes), `heightAO()` and
  `scatterPoints()` (seeded scatter of rocks/plants with a minimum spacing — used instead of a Blender scatter, it is cheaper
  and re-times with the code).
- Over-ride any preset value: `paintedRig('noon', {clouds: 0, fogNear: 14})` and `<PaintedWorld over={...}>`.

(REPLACED 2026-12-20 for people in NEW videos: see section 3a) **2D characters in the light:** `CharacterRig` props `light={{color, angle, strength}}` (get it from `paintedCharLight(preset,
cam)` so the 2D light matches the 3D key exactly), `formLight` (true/'soft' or 'cel'): a soft light side and shadow side that
follow the drawing's own shape, brightness only so skin hue is safe; `bounce="#floor colour"`: a faint lift from below;
`lightWrap="#bright background colour"`: the bright sky bleeding over the silhouette edge (use in front of skies/windows).
`formDepth` (0.3) sets how strong the shading is.

**Blender in small ways (hero props, not whole sets):** `tools/blender_bake.py` takes a CC0 model (Poly Haven, in
`assets/models/`), cleans and decimates it, bakes Cycles ambient occlusion + curvature (worn edges / dirty creases) into vertex
colours, stores its flat colour, and writes a small `.glb` to `public/props/`. `<GLTFProp>` draws it with the painted
material, ink edges and a silhouette line, so it matches the toon set (no photo textures). Ready now: jug_01, wooden_bucket_01,
small_wooden_table_01, wooden_stool_01, wicker_basket_01, ceramic_pot, antique_ceramic_vase_01, planter_pot_clay,
wooden_bowl_01, rock_07 (pass a `color`), rock_09, stone_01, dead_tree_trunk.
```
pip install --break-system-packages bpy==5.2.5        # once per container
python tools/blender_bake.py --all                   # or: python tools/blender_bake.py in.blend public/props/x.glb
```
Add a new prop: put the Poly Haven model in `assets/models/`, add a line to `PROPS` in the script, run it, log the licence in
LICENSES.md. Keep each prop ≤ 6,000 triangles.

**Squint test:** `python tools/qa_values.py out/<stills>/*.png [--focus x,y,w,h] [--save out/<stills>/qa]` — value range and
masses, muddiness, shadow share, focal contrast ≥ 35, quiet darks (texture lives in the light), colour hierarchy (focus more
saturated than the background). `--save` writes a blurred squint image and a 3-value map so you can SEE the masses. FAIL =
fix before rendering; WARN = look and decide.

**QA comp:** `PaintedLightTest` (src/engine/PaintedLightTest.tsx) — one Judean courtyard in dawn / noon / golden / night,
each BEFORE (old matte look) and PAINTED LIGHT. `GL=swangle node tools/stills.mjs PaintedLightTest out/<dir> 10,30,50,70,90,110,130,150 1`

**Render cost (honest):** the painted shader costs about the same as the toon one; the first frame builds the textures
(~1 s). On the cloud container WebGL is software (`--gl=swangle`), about 4–5 s per 1080x1920 frame for a set this size; on the
owner's PC (`--gl=angle`) it is real-time-ish. GLTF props load once per render tab.

**Still to build when a scene needs it:** a real 3D light-shaft mesh (use `LightShafts`/`GodRays` in 2D on top for now) and
ink that thins with distance automatically (set `edge={2}` by hand on far pieces).

---

**Added 2026-12-10 — DARKNESS AT NOON** (`src/engine/DarkNoon.tsx`, opt-in): `darkNoonPreset(cam3)` (a PaintedPreset: dim warm key
from BEHIND the subject for the given camera via `backlitKeyDir`, rim 0.7, deep cool shadows, murky brown fog, storm sky),
(REPLACED 2026-12-20 for people in NEW videos: see section 3a) `darkNoonCharLight(P, cam3)` for CharacterRig, and `DarkeningSky` (moved here from src/moment; same output) with the new
`breakAt={{x, y, w}}` cloud break. Recipe: Golgotha 12–3 pm (Luke 23:44–45), any midday storm or grief beat.

## 3a. People: ONE light plan per shot (owner's yes, 2026-12-20): `docs/research/ULTRA_2026-12/21b_LIGHT_COLOUR_BUILD.md`
Every NEW video. Finished videos keep their old light. Section 3 above still lights the SET.
- 2D shot: `lightPlan({view, when | from | near})`. 3D set: `lightPlan3({cam, key: preset.keyDir})` or `lampPlans3({cam, lamps})`. Then `<Lit plan={plan} at={at}><LampRig … /></Lit>` (`src/engine/light`).
- Never also give a person `light`, `rim`, `formLight`, `bounce` or `lightWrap` by hand. A hand value wins over the plan.
- A rim is rare, and the PLAN draws it, never you: only when the light is beside or behind the person. Never under overcast or dusk.
- A person's brightness must agree with the wall behind them. In the evenly bright 3D sets use `dim={0.4}` to `0.5`, or the skin reads as darker, not farther.
- A room has several lamps (`lampPlans3`). The plan cannot see walls: a person under an awning is in shade only if you say `shade`.
- A grade cannot make a colour arc. Change the hour, place, weather, light or costume, and save `docs/<video>/colour_script.json`.

## 3b. Outdoors: one sun, one air, one wind (Ultra T20, 2026-12-19): `docs/research/ULTRA_2026-12/20b_NATURE_BUILD.md`
- Say where, when and which way first (`<LandscapeShot spec>`). If it looks wrong, change the hour or the heading, never the colours by eye.
- Fine texture painted on far land flickers into bars and blocks. Keep the land smooth and place THINGS on it.
- Far water mirrors the sky; near water shows its own colour. Under about 3.7 m/s of wind there is no white at all.
- Rain needs a covered sky. Mist needs still air near sunrise.

## 4. Scene recipes (key → shadow → fog → living element)

| Scene | Key light | Shadow / ambient | Fog / haze | Must-have living element |
|---|---|---|---|---|
| **Desert / Judean wilderness, noon** | white-yellow `#FFF1D0`, high (short shadows) | violet-blue shadows; strong warm sand bounce under everything | pale blue-white, far ranges nearly sky colour | heat shimmer on the horizon, slow cloud shadow, dust devil |
| **Golden-hour exterior** | amber `#FFB45E`, low and side-on (long shadows) | blue-violet `#4A4F7A` shadows; warm terminator strong | amber near → dusty rose far | rim light on hair and cloth, glints, drifting dust, a rare flare |
| **Dawn** | peach `#FFC9A0`, low | cool blue shadows, strong sky fill | peach-lilac mist in valleys (height fog) | mist lifting, birds, first light sweeping a hill |
| **Lamplit interior (house, upper room, cell)** | lamp `#F2A54B` small and close, falls off fast | red-brown shadows, never black; faint blue window fill on the far side | warm air haze, smoke curl from the lamp | `torchFlicker` on every lamp, dust in the beam, flame bloom |
| **Temple / basilica interior, day** | window shafts `#FFE2A8` from high windows | cool stone shadows `#5A5E70`, warm bounce off the floor | visible incense/dust haze so the shafts read | moving shafts with turning dust, incense threads |
| **Night exterior** | moon `#AFC4FF` cool, plus warm fires and windows | deep blue `#1B2440` shadows (not black) | blue haze, star sky, darker toward the top | fire flicker on nearby walls, slow clouds over the moon |
| **Storm / sea** | flat grey-green key, lightning flashes | blue-grey; deepest darks in the wave troughs | grey-green haze, rain curtains in layers | `Rain` layers, `LightningFlash`, spray, rocking horizon |
| **Garden / olive grove** | key through leaves → dappled light | green-blue shadows under the canopy | soft green-gold haze | gobo leaf shadows swaying, falling leaves, insects |
| **Divine moment** | broad warm rays from BEHIND and above the whole figure | the surroundings drop a little darker | gold haze catches the rays | rays slowly turning, dust glitter; never a ring or disc at the head |

Palettes for sky and haze: `SKY` in `src/fx/Sky.tsx` and the skill's palettes (apostolic-shorts §6). Period accuracy comes from
`src/lore/` (Holy Land = limestone, olives, scrub; Judean flat roofs; basalt Capernaum).

---

## 5. Don'ts (what makes stylized backgrounds look cheap)
- Photo/scan textures, HDRI photo backgrounds or Cycles photoreal plates behind toon characters. Blender Studio turned the HDRI
  off in Sprite Fright's backgrounds for exactly this clash.
- Grey or black shadows on sets; one flat ambient light with no key; two competing key lights.
- Even, uniform detail everywhere (noise); high-contrast texture in shadow and far zones.
- Thick black ink on distant objects; every edge equally sharp.
- Single grey fog under a coloured sky; a black void at the horizon.
- Bloom, glow or flare everywhere (haze); saturation everywhere (no focal point).
- Characters at full brightness in a dark set, without a rim or contact shadow (the "sticker" look).
- Frozen light: no flicker, dust, cloud shadow or glint in a shot.
- Light shapes with no source (CLAUDE.md §7), or a bright patch or tree behind a holy figure's head.

## 6. Background QA checklist (before every render)
Squint test on each key still (greyscale, blurred) and full-size crops:
1. 3–4 clear value masses; the focal character sits at the strongest contrast (step ≥ 35).
2. One key direction, matching the 3D `keyDir`, the 2D `SceneWrapper light.angle` and every cast shadow.
3. All 5 passes present: key, bounce, ambient, occlusion (contact shadows, AO in corners), rim on characters.
   (REPLACED 2026-12-20, only "rim on characters": a person gets a rim only when the light is beside or behind, section 3a.)
4. Shadows are coloured (hue shifted toward the ambient) on sets, cover 20–35 % (unless night), and characters stay
   skin-hue safe.
5. The warm terminator shows on rounded set pieces; toon bands are big clean shapes, not speckles.
6. 3 depth zones with colour-by-distance haze; far ranges are near the sky colour; no black horizon.
7. Texture shows in the light, is quiet in shadow and far away; detail is densest near the focal point.
8. Ink thins and lightens with distance; sharp edges only where the eye should go.
9. At least one living light element per shot.
10. Bloom only on the brightest highlights; saturation hierarchy holds (set ≤ 40 %, focal 80–100 %); safe zones clear.
11. Reverence: divine light from behind the whole figure, nothing ring-like or bright directly behind a holy head.
Run `python tools/qa_values.py <stills>/*.png --save <stills>/qa` and fix every FAIL (look at every WARN).

## Nature kit v2 — vegetation and rock that read correctly (assessment 2026-12-09)
`src/engine/NatureKit.tsx` (opt-in; old pieces unchanged; QA comp `NatureKitTest` shows old vs new side by side):
- **`CanopyTree`** kinds olive · fig · terebinth · cypress · almond. The canopy takes 90 % of its normals from one envelope
  (SPHERICAL NORMAL TRANSFER, the standard stylized-foliage trick), so it shades as one soft mass with a lit side and a shadow
  side. One outline skin covers only the outside (no bubble lines between lumps), the edge is broken by two-sided leaf cards, and
  the outline is the dark leaf colour (`ink="soft"`) rather than black. Inner leaves are darker (AO). Every cluster has a branch,
  and olive trunks are split, twisted and flared. Foliage casts shadows but doesn't receive them (avoids stepped acne).
- **`FlowerMeadow`** anemone · chamomile · poppy · cyclamen · mustard: petal cups facing up and toward the light, dark or yellow
  centres, thin stems, leaf rosettes, grown in clumps. Drawn about 1.8× real size so they read on a phone.
- **`LimestoneCliff`**: warped horizontal beds with ledges and undercuts, vertical joints offset bed to bed, buttresses and bays,
  a crest that rounds back, grey run-off streaks below ledges, and ochre stains. `cuts` give a dark door recess inside a hewn,
  set-back facade (the first-century Jerusalem tomb look).
- **`FarRange`**: ridged silhouettes coloured toward the haze; use 2–3 at different depths (`flatTop` for the Moab plateau).
  Never cones or pyramids.
Sheets are made two-sided with the SAME normals (`twoSided`) and a FrontSide material. DoubleSide flips the back face's normal and
renders petals and leaves dark.

## HONEST LIMITS
- The 3D sets do not go dark away from a lamp. Their walls are painted evenly bright, so a lamp-lit room still looks well lit.
- The lamp's light side to shadow side step stops at 45 %. Deeper than that the storybook faces turn muddy.
- Floor shadows in 2D are a simple standing shape. A raised arm or a staff casts nothing, and people cast no shadow on each other.
- The colour check reads hue families, not meaning. It looks at one frame a second.
- `<LandscapeShot>` is a flat drawing from one fixed camera. It cannot travel through the land, and it is heavy to render.
- Still not built: a real 3D light-shaft mesh, and ink that thins with distance by itself (set `edge={2}` by hand on far pieces).
- Nobody has laid the landscape pictures beside photographs of the real places.
