---
name: painted-light
description: The "Painted Light" standard for BACKGROUNDS — how top stylized studios (Arcane/Fortiche, Klaus, Spider-Verse, Puss in Boots, Ghibli, Makoto Shinkai) and stylized games (Guilty Gear Xrd, Genshin, Hi-Fi Rush, Sable, Firewatch, Breath of the Wild) light and texture their worlds so they look rich and professional WITHOUT photorealism. Load it before building or fixing ANY background, 3D set, sky, landscape, interior or lighting setup on either channel, and in the background QA pass. Covers value structure, designed key/shadow/bounce/rim light, warm-light/cool-shadow colour, toon ramps with a warm terminator, gradient (colour-by-distance) fog, brush-like textures that live in the light, edge control, light as storytelling, putting 2D characters INTO the set's light, living light, grading, scene recipes and a squint-test checklist, all mapped to this repo's code.
---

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
| **Rim** | A thin bright edge on the side facing the light, separating the subject from the background | `CharacterRig` rim (key colour, 1–3 px) · back-lit set silhouettes get a warm edge line |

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
  (a 1–3 % blend) rather than pixel-hard. The current `toonGradient` is grey 90/175/255. A coloured ramp is the upgrade (§3,
  kit item 1).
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
- In 2D layers use `atmos(col, haze, d)` from `src/fx/noise.ts` and `Ridges` (already does this). In 3D use the gradient fog
  (kit item 2). Until it exists, set the `LightRig3D fog` colour to the horizon colour and add a far `Hills` range tinted toward
  the haze by hand.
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
  the brush-stroke texture (kit item 3) on 3D sets.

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
- **Rim** in the set's key colour on the side facing the key (CharacterRig does this; set `SceneWrapper light.angle` to MATCH
  the 3D `keyDir`).
- **Shadow side:** a soft darkening on the side away from the key (brightness only, skin-hue safe).
- **Bounce:** the lower body gets a faint floor-coloured lift (warm sand bounce in a desert, cool stone in a temple).
- **Occlusion:** contact shadow at the feet + cast shadow in the key direction (`CharacterShadow`, `Grounded`).
- **Light wrap (compositing trick):** when a character stands in front of a bright sky or window, 4–8 px of that bright
  background colour bleeds over their silhouette edge at 15–30 %. That one trick makes a figure sit IN the scene (kit item 5).
- **Same brightness as the set:** a character in a dark room is darkened (hue-neutral) to match. A fully lit character in a
  dim room looks pasted on.

### 10. Living light: the world is never frozen
Top channels keep light moving subtly: cloud shadows crossing hills, lamp flicker, leaf shadows swaying, dust turning in a
beam, heat shimmer, water glints.
- Every shot has **at least one moving light element**: `torchFlicker` on lamps · `DustMotes` / `Particles` in beams ·
  `LightShafts` / `GodRays` · drifting cloud shadows on the ground (kit item 4) · dappled leaf light (gobo) under trees (kit
  item 4) · `FresnelWater` glitter.
- Keep it slow and small (a 2–8 % brightness change, a 4–12 s cycle). Flicker is for flames only.

---

## 2. The layer stack (build every background in this order)

```
L0  SKY        3-stop gradient (zenith → mid → horizon) + sun/moon glow      TimeSky, SKY palettes (src/fx/Sky.tsx)
L1  FAR        2 values, haze-coloured, thinnest ink or none                 Ridges / Hills tinted with atmos()
L2  MID SET    3-band coloured ramp, warm terminator, AO, texture in light   Stylized3DEnvironment set (+ kit 1, 3)
L3  CHARACTERS key + rim + shadow side + bounce + contact/cast shadow        CharacterRig, CharacterShadow, Grounded
L4  ATMOSPHERE colour-by-distance fog, shafts, dust, smoke, particles        LightRig3D fog (+ kit 2), GodRays, Fog, DustMotes
L5  FOREGROUND dark framing piece, softer focus, passes the lens             foreground canvas / FocusG / blurred layer
L6  FINISH     selective bloom → grade → focus vignette → 3–4 % grain        Bloom, SceneWrapper grade, FocusVignette, FilmGrain
```

Grade rules: bloom only on the **top ~5 % brightest** pixels (sun, lamp flames, water glints, sky gaps). Bloom on everything
makes the haze the owner complained about in 2026-11. Grades stay skin-safe (the `GRADES` table already is). Grain stays 3–4 %.

---

## 3. Code kit: what exists and what to build (all opt-in, defaults unchanged)

**Already in the repo (use it):** `LightRig3D` (key, hemisphere fill, fog) · `SurfaceMat` toon/matte (auto-muted) · `Ink`,
`InkCylinder` hull · `Terrain` with vertex colours and grain (`src/trinity/TrinityNature.tsx`) · `TimeSky`, `CloudBank`,
`Ridges`, `atmos()` · `FresnelWater`, `WaterReflection` · `Fog`, `GroundFog`, `Smoke`, `Embers`, `LightShafts`, `Bloom`,
`WetSheen` · `LightRig` presets, `GodRays`, `DustMotes`, `ContactShadow`, `CastShadow`, `LightGrade` · `SceneWrapper` (grade,
grain, vignette, rim light, particles, rack focus) · `CharacterRig` rim · texture tiles (`Tex.tsx`).

**To build** (proposed `src/engine/PaintedLight.tsx`; build once, then use everywhere):
1. **`SurfaceMat kind="painted"`**: coloured 3-band ramp (lit / mid / shadow from point 3's formulas) + warm terminator band
   + vertex-colour AO multiply + brush texture modulation scaled by light (point 6). Done with `onBeforeCompile` on
   `MeshToonMaterial`, so fog and shadows keep working.
2. **`GradientFog`**: fog colour taken from a 2–3 stop gradient by distance (near warm/ground-tinted → far = horizon sky),
   exponential density, plus an optional height falloff (valley mist). Opt-in prop `fogGradient` on `LightRig3D`.
3. **`brushTexture(seed, kind)`**: a seeded CanvasTexture of directional brush strokes (stone, plaster, wood, foliage, sand),
   low contrast, triplanar so there are no UV seams. Deterministic (no Math.random).
4. **`Gobo` / `CloudShadows`**: dappled leaf light and slow cloud shadows sweeping the ground. A projected noise texture
   multiplied into the key light (3D) or a soft moving mask (2D).
5. **`LightWrap`**: background-colour bleed on character silhouettes in front of bright areas (SVG mask from the character
   alpha, blurred 6 px, 15–30 %).
6. **`AOBake(geometry)`**: cheap vertex AO (darken low, concave and ground-contact vertices) for every set mesh.
7. **`tools/qa_values.py`**: the squint test as a tool. Greyscale + blur the key stills, report the value-mass histogram,
   shadow coverage %, the focal-contrast step at the character box, and the saturation of the background vs the focal colour.
   Flags: flat (no masses), muddy (> 50 % mid-grey), low focal contrast (< 35), noisy (high-frequency energy in shadow and far
   zones).

QA comp to make with the kit: `PaintedLightTest`, the same small set in 4 lights (dawn, noon, golden, night) with a character
in each, before/after.

---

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
4. Shadows are coloured (hue shifted toward the ambient) on sets, cover 20–35 % (unless night), and characters stay
   skin-hue safe.
5. The warm terminator shows on rounded set pieces; toon bands are big clean shapes, not speckles.
6. 3 depth zones with colour-by-distance haze; far ranges are near the sky colour; no black horizon.
7. Texture shows in the light, is quiet in shadow and far away; detail is densest near the focal point.
8. Ink thins and lightens with distance; sharp edges only where the eye should go.
9. At least one living light element per shot.
10. Bloom only on the brightest highlights; saturation hierarchy holds (set ≤ 40 %, focal 80–100 %); safe zones clear.
11. Reverence: divine light from behind the whole figure, nothing ring-like or bright directly behind a holy head.
Once it exists, run `python3 tools/qa_values.py <stills dir>` with these checks.
