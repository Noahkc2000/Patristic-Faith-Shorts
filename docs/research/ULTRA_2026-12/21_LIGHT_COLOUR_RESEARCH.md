# 21 — Light and colour that tell the story: inventory and research (task T21)

Christian channel. Research only (no code was changed, nothing was rendered, no check was run). Written 2026-12-19 for the builder of T21.
Frame 1080 x 1920, 30 fps. 2D vector people over 2D or stylised toon 3D sets. Never photoreal. Every new piece must be opt-in.

**The goal of T21:** every figure is lit INTO its set by the scene's ONE light (key side, shadow side, rim, cast shadow),
skin stays hue-safe, every video has a colour arc (one palette per act) with a hue check that FAILS a one-colour video,
depth of field comes from a lens, and the air is there by default.

## 0. How to read this file

- **Part 1** (sections 1–2) lists what the repo already has for light and colour, and what each piece lacks.
- **Part 2** (sections 3–14) is the research, in the order of the twelve topics in the brief.
- **Part 3** (sections 15–22) is what to do with it: where the repo disagrees, the build plan, the self-tests, the three
  shots, the by-eye checklist, the reverence limits, the unverified claims and the sources.
- **Confidence tags:** **[A]** = a primary source, or several good sources that agree, or exact maths. **[B]** = one decent
  source, a standard textbook rule, or my own sum from a standard formula with sourced inputs. **[C]** = my own estimate, a
  house default, or a weak source. Build from A and B. Treat every C as a starting number to tune by eye.
- **Source marks** look like (S7). The numbered list is section 22. "(s)" there means I saw the claim only in a search
  summary. "(x)" means the page refused to open.
- **All hex colours are estimates [C]** unless a line says how they were worked out.
- **I ran no renders.** Tables marked "computed" are plain arithmetic done in a scratch script.

### 0.1 Three conversions used all through this file

**Stops.** One stop = twice (or half) the light. Painters say "values". Photographers say "stops". This table turns a light
gap in stops into the number you multiply an sRGB colour by to get its shadow (computed from the sRGB curve, S30) [B]:

| Gap in stops | Light ratio | Multiply the colour by | A value-80 surface becomes |
|---|---|---|---|
| 0.5 | 1.4 : 1 | 0.85 | 68 |
| 1 | 2 : 1 | 0.73 | 58 |
| 1.5 | 2.8 : 1 | 0.62 | 50 |
| 2 | 4 : 1 | 0.53 | 42 |
| 2.5 | 5.7 : 1 | 0.45 | 36 |
| 3 | 8 : 1 | 0.39 | 31 |
| 4 | 16 : 1 | 0.28 | 22 |
| 5 | 32 : 1 | 0.21 | 17 |

And the other way round, for the multipliers the repo uses today [B]: 0.82 = 0.6 stop. 0.70 = 1.1 stops. 0.65 = 1.4 stops.
0.54 = 2.0 stops. 0.45 = 2.5 stops. 0.42 = 2.75 stops.

**Value 0–100.** Black is 0, white is 100. It is the repo's `valueOf()` in `src/engine/nature/Air.ts`. "Code" means the
0–255 number of a grey (code 128 = value 50).

**Hue families.** The six families of `tools/qa_hue.py`: red 345–15°, orange-brown 15–45°, yellow-olive 45–75°,
green 75–165°, cyan-blue 165–265°, purple 265–345°. "Warm" = the first three. "Cool" = cyan-blue.

Words used often. **Key** = the main light. **Fill** = the weaker light in the shadows. **Rim** = a thin bright edge from a
light behind. **Terminator** = the line on a form where light turns into shadow. **Core** = the darkest band just inside
the shadow. **Penumbra** = the soft edge of a cast shadow. **Occlusion** = the dark where two things touch and no light
gets in. **Colour script** = a strip of small pictures, one per scene, that shows the colour plan of a whole film.
**Kelvin (K)** = the "temperature" of a light's colour: low is orange, high is blue.

---

# PART 1 — INVENTORY (what exists today)

## 1. The pieces, what each does and what each lacks

Everything below was read, nothing was run. "Lacks" is measured against the T21 goal, not against what the piece was made for.

| # | File | What it does today | What it lacks for T21 |
|---|---|---|---|
| 1 | `src/engine/CharacterRig.tsx` (400 lines) | The base figure. `rim` ON by default (2.4 px, in the light's colour, on the side facing the light). `formLight` 'soft' / 'cel' (OFF by default): a blurred copy of the whole silhouette is lit from one side and multiplied on, strength `formDepth` 0.3. `bounce` (floor colour, screen). `lightWrap`. Contact shadow = two blurred ellipses. Default light `#FFB347`, angle 135, strength 0.8. | No true cast shadow in 2D scenes (an ellipse only). The rim is on for every light, even overcast. The form light treats the body as one lump (it reads as one stripe). No shadow colour. No falloff with distance from a lamp. No link to the set's exposure. |
| 2 | `src/engine/ProLook.tsx` (380 lines) | Opt-in `<ProLook>`. `ProBody`: a designed two-tone shadow per body part (`cel` 0.18), occlusion 0.22, top-light falloff 0.12, the face kept lighter. `PRO_GRADES` (clean, dawn, noon, golden, dusk, night, lamp, storm, holy, grief, hellfire): very mild grades. | Used by no finished video (01_BASELINE). The grades are too gentle to make a hue arc. No palette per act. The shadow strength is fixed, not set by the kind of light. |
| 3 | `src/engine/SceneWrapper.tsx` (215 lines) | Handheld drift, grain 3.5 %, vignette 18 %, five tint `GRADES`, a `light` ('warm' / 'cool' / custom: colour, angle, strength), rack `focus` by plane number, particles (off by default). | The light has no height, no kind, no shadow colour. Focus is by plane number, not by a lens. No air by default. |
| 4 | `src/engine/CinematicLife.ts` | `blurForPlane` = 4.5 px per plane step, cap 6 px. `contactShadowFor(lift)`. | Blur does not depend on lens, f-stop or distance. |
| 5 | `src/engine/PaintedLight.tsx` (464 lines) | Eight presets (dawn, noon, golden, night, lamp, temple, storm, grove) with key direction and colour, shadow value 0.42–0.54, shadow tint, sky and ground bounce, warm terminator, rim, three-stop fog. The toon material for 3D sets. `paintedCharLight()` gives a figure the key's screen angle and colour. `ContactAO`. | The key direction is fixed per preset, not tied to `sunAt()`. The lamp preset is a far-away directional light (no falloff). A figure only gets angle and colour: no shadow depth, no shadow tint, no exposure. |
| 6 | `src/components/environment/AtmosphericLighting.tsx` (322 lines) | Five presets (dawn, harshNoon, goldenHour, torchlight, moonlight), `<LightRig>`, `shadowFor()` (sun: length 1/tan, capped at 4x; point light: similar triangles), `CastShadow` (a skewed copy of the drawing, one blur), `GodRays`, `DustMotes`, `torchFlicker`. | Not connected to CharacterRig or to SunMoon. One blur for the whole shadow. Shadow side and depth are typed by hand, not worked out from a compass. Point-light fade is `520 / distance`, not inverse-square. |
| 7 | `src/engine/nature/SunMoon.ts` + `SkyKit.tsx` + `Air.ts` | The real sun and moon for latitude 31.8° N: height, compass direction, shadow length, `keyDirFor()`. `skyColours()` gives the sun's colour and the shade colour by sun height. `AIR` presets by visual range, `airK()`, `hazeMix()`. | Outdoor only. No indoor air. Nothing hands these numbers to a 2D figure. |
| 8 | `src/engine/sets/HeroSet.tsx` + `Kit.tsx` | Nine places with allowed hours. `LightPool` (a painted glow that is "gone within r metres"). `Flame`. | A light pool is a look, not a light: figures near it do not get brighter, and it does not follow the inverse-square law. |
| 9 | `src/engine/camera/Lens.ts` | REAL depth-of-field maths already: `blurCirclePx(d, {mm, fStop, focus})`, `dofBlurPx` (x 0.4 x strength 0.6, cap 8 px), `hyperfocal`, `dofLimits`. The 36 mm side of the sensor is the frame HEIGHT (1920 px). | Not wired into `SceneWrapper` or `CharacterRig`. So no shot uses it. |
| 10 | `src/fx/pro/Grade.tsx`, `Light.tsx`, `Depth.tsx` | `Look` (lift / gamma / gain + split tone), seven `LOOKS`, **`GradeArc keys`** (a grade that changes over time: a colour script as a component), `skinCheck` (±5° hue, ±10 % saturation). `GodRays` with a `holyHead` guard, `DivineBloom`, `LightWrapG`, `Halation`, `DepthHaze`. | `GradeArc` has no data format per video and no check. A grade moves the whole picture: it cannot make a palette (that needs different set and costume colours per act). |
| 11 | `src/engine/Stylized3DEnvironment.tsx` | `LightRig3D` (one key), `CharacterShadow` (a soft dark blob on the 3D floor). | The floor shadow is a blob, not the figure's shape. |
| 12 | `src/god2/God2Scenes.tsx` | `Shade` (hue-neutral darkness with light holes), `Glow` (a warm glow drawn BEHIND people). | These are the right hue-safe ideas but live in one video's folder. |
| 13 | `tools/qa_hue.py` (99 lines) | One frame a second, six hue families, drops grey and dark pixels. WARNs: one family over 60 %, warm-only over 75 %, no arc between sections. | Only WARNs. Not inside `qa_all.py`. Skin, sand, wood and lamp light all land in "orange-brown". Counts pixels, not how strong the colour is. Grey-blue night pixels are dropped, so a night act is invisible to it. |
| 14 | `tools/qa_values.py` (138 lines) | The squint test on stills: value range, muddiness, shadow share, focal contrast (35 / 255), colour hierarchy. | Thresholds are house numbers. No phone-screen test. No figure-versus-set shading test. |
| 15 | `tools/qa_skin_grade.py` | Simulates `PRO_GRADES` on 11 skin colours: hue ≤ 4°, saturation ≤ 0.10. | Checks grades only. It does not check the figure light, lamp tints or night looks. |
| 16 | Skills `painted-light`, `pro-look` | Value targets, the five Klaus passes, shadow colour rules, light wrap, bloom, recipes. | Its own SOURCES file says the numbers are "working defaults". Section 15 below compares them with what I found. |

**The baseline problem in one line** (`01_BASELINE.md`): Goliath v3.3 is 85 % warm, 22 of its 50 seconds are over 60 % one
hue family, Christmas v4 is 78 % warm, Santa v2 62 %, and the colour arc scores 0.

## 2. Four different descriptions of "the light"

Today a scene can describe its light in four places, and they do not read each other:

1. `SceneWrapper light` → one screen angle, a colour, a strength. Feeds `CharacterRig`.
2. `LIGHT_PRESETS` in `AtmosphericLighting.tsx` → elevation, shadow opacity, softness. Feeds `CastShadow`.
3. `PAINTED_PRESETS` in `PaintedLight.tsx` → a 3D key direction, shadow value and tint, fog. Feeds the 3D set.
4. `sunAt()` / `skyColours()` / `AIR` in `src/engine/nature` → the real sun, sky and air. Feeds `LandscapeShot`.

So the set can be in 2.5-stop sunlight from the left while the figure wears a 1-stop shadow from another angle and throws
a round blob. That is the "pasted on" look. **Piece 1 of the build plan (section 16) is one light description that all
four read.**

---

# PART 2 — RESEARCH

## 3. Topic 1 — The Klaus lighting passes

### 3.1 What is published

- The film's light was reduced to five passes that 2D painters could handle: **key light, bounced light, ambient,
  occlusion, rim light**. Artists could use the passes "however they wanted" [A] (S2).
- A second account speaks of **up to eight layers**, and names ambient occlusion, sub-surface scattering, rim light, a
  specular for the eyes and bounce light [A] (S1).
- The light was **painted by hand as shapes** on key frames, under the line drawing. A tool (KLaS, "Klaus Light and
  Shadow") tracked the shapes onto the in-between frames in real time. When tracking failed, artists fixed frames by hand
  [A] (S1, S2). One forum account says the occlusion pass was used much as in 3D work [C] (S5). No shaders and no 3D model
  of the character were used: "if it is supposed to feel like it's handmade, then
  it should BE handmade" [A] (S3).
- Some layers were **automatic**. The one named is the **warm transition between light and shadow on skin**, which "makes
  it feel like flesh" [A] (S2).
- **Texture is a separate, later step** (the M.O.E. tool). Compositors set how much texture each shape gets, and the grain
  "actually travels with the character" [A] (S1).
- The team **held the light back**. Artists were often asked to simplify, because shading that looked "too 3d" hurt the
  "simple graphic statement" [A] (S2). It was "hard to get them to stop going too far" [A] (S1).
- Lighting artists used **the same reference as the background painters**, which kept figure and set "very cohesive"
  [A] (S1). This is the whole point of T21.
- A colour script covered "at least a shot out of every four" [A] (S1).
- The aim was to use light and colour in animation the way illustration does, a treatment that "has been there for
  hundreds of years" [A] (S2).
- **A pass called "kick" was not found in any source.** In live-action lighting a "kicker" is a light from behind and to
  the side, close to a rim light (S27 mentions it without defining it). Treat "kick" as another word for the rim until a
  source says otherwise [C].
- **The order of the passes and their strengths are not published.** The partners treat the method as a trade secret
  [B] (S4). Everything in 3.2 about order and strength is my estimate.

### 3.2 A pass order and strengths for our rig (all [C], tied to sections 4–8)

| Order | Pass | What it does | How to make it in 2D | Strength to start from |
|---|---|---|---|---|
| 0 | Flat colour | The local colour of each part. | As today. | — |
| 1 | Key / shadow shape | Splits every part into a light side and a shadow side. This one pass does most of the work. | ONE clean shape per body part, edge along the form (a line down a limb, a crescent on a head). Multiply, brightness only on skin. | From the light type (section 4): sun 0.45–0.53, hazy 0.62, overcast none, lamp 0.39–0.45, moon 0.53–0.62. |
| 2 | Warm terminator | A thin warm band where light meets shadow. Makes skin read as flesh (S2). | A band along the shadow edge. On clothes it may shift hue. On skin keep it inside the skin limits (section 8). | 2–5 % of the part's width. +6 to +10 points of saturation on clothes. |
| 3 | Ambient | The colour of the shadows (sky blue outdoors, warm room bounce indoors). | Tint the shadow shape on CLOTHES and SETS. Never on skin. | Shadow hue moves 10–30° toward the ambient colour. |
| 4 | Bounce | Light coming back up from the ground or a near wall. | A soft light from below on the shadow side only, in the floor's colour. | Lifts the shadow by no more than a third of the light–shadow gap. Must stay darker than the light side (section 4.3). |
| 5 | Occlusion | The darkest darks where things touch. | Small soft darks: under the chin, in the armpit, between arm and body, under the hem, at the feet. | Multiply 0.75–0.85, 8–20 px soft. |
| 6 | Rim | A thin bright edge from a light BEHIND the figure. | Only when the light type and direction allow it (section 7). | 2–4 px in a full-body shot, in the source's colour. |
| 7 | Eye light | One small highlight in each eye. | Already in the storybook eyes. | Keep as is. Christ's eyes follow the owner's rule. |
| 8 | Texture | Brush grain that lives inside the shapes and moves with the figure. | Last. Stronger in the light than in the shadow. | ±6–12 % in light, ±2–4 % in shadow (house numbers). |

### 3.3 How 2D lights a flat character into a painted set (what the good ones share)

1. **Shapes, not gradients.** A shadow is a designed flat shape with one clean edge [A] (S1, S2). The second example in
   `02_BENCHMARK.md` (the Snoopy specials) also uses "simple light shapes", and uses a warm lamp against cool moonlight to
   pull figures off the background [B] (S65).
2. **Either the lights or the shadows carry the detail, not both.** Modelling both "leads to over-modeling" [A] (S6).
3. **Same light as the set:** the same direction, the same light–shadow gap, the same shadow colour on clothes [A] (S1).
4. **The figure changes the set** (a cast shadow and a contact shadow on the floor) **and the set changes the figure**
   (bounce colour from the floor, a rim from a bright background). Both directions are needed [B] (S7 for contact darks).
5. **Light is built into the rig**, and each scene only sets a few "scene keys". That is how a TV series keeps it cheap
   [B] (S65, the Hilda note in `02_BENCHMARK.md`).
6. **Less than you think.** One shadow shape, one rim and a cast shadow already read as "lit". Each further pass adds less.

## 4. Topic 2 — The form principle and the kinds of light

### 4.1 The form principle (Gurney)

- The form principle is "the analysis of nature in terms of geometrical solids" [A] (S6). Every body part is a ball, a
  box or a cylinder, and the light falls on it in a fixed pattern.
- **Light side:** light and dark half-tones, the **centre light** ("where the light rays strike the form most
  vertically") and the **highlight** (a mirror reflection, usually in a different spot) [A] (S6).
- **Terminator:** "where the light rays from the source are tangent to the edge of the form". The form shadow begins just
  past it [A] (S6).
- **Core:** a darker band just inside the shadow. It only forms if the second light does not overlap the main light too
  much [A] (S7).
- **Reflected light** lifts the rest of the shadow. Outdoors the blue sky lights the shadow planes that face up [A] (S7).
- **Occlusion shadows** are the darkest darks. They sit at contact points [A] (S7).
- **Cast shadow:** a hard light gives a sharp edge [A] (S7).
- Direct sun gives "a strong division of light and shade". Soft light gives a slower turn at the terminator [A] (S6).
- **Shadows take the colour of what lights them.** In sun they are lit by the blue sky, so they sit opposite the warm
  sunlit colour. They turn WARM when warm bounce light is stronger and the sky is blocked. A low sun makes the colour gap
  between light and shadow bigger [A] (S8). "Warm light, cooler shadows; cool light, warmer shadows" holds only as a
  comparison, not as fixed colours [A] (S13). Cool light with warm shadows is rarer and can look artificial [B] (S10).
- **Overcast:** the sky is "flat and nearly white", "there's no clear light side or shadow side", and "the planes that
  face more upward receive more light from the sky and are therefore lighter" [A] (S11). It reduces "extreme contrasts of
  light and shadow" and shows local colour well [B] (S12).
- **Gurney's own number for the sunlight value gap was not found.** I remembered a rule of about two stops from his book
  but could not confirm it. The numbers in 4.2 come from light measurements instead.

### 4.2 The light–shadow gap, measured

| Fact | Number | Tag |
|---|---|---|
| Brightest direct sun | 120,000 lux; "bright sunlight" 111,000 lux | [A] (S19) |
| Shade under a clear blue sky at midday | 20,000 lux | [A] (S19) |
| So sun : open shade | 5.5 : 1 = **2.5 stops** | [B] my sum |
| Photographers' exposure for full sun, distinct shadows | EV 15 | [A] (S21) |
| Hazy sun, soft shadows | EV 14 | [A] (S21) |
| Cloudy bright, NO shadows | EV 13 | [A] (S21) |
| Heavy overcast, and also open shade in clear sun | EV 12 | [A] (S21) |
| So full sun : open shade | **3 stops** | [B] my sum |
| Typical overcast midday | 1,000–2,000 lux | [A] (S19) |
| Clear sunrise or sunset | 400 lux | [A] (S19) |
| Full moon, clear night | 0.25 lux (other sources: 0.05–0.32) | [A] (S19), [B] (S22 s) |
| Moonlit scenes | EV −3 to −2 (about 17 stops under full sun) | [A] (S21) |
| Home interiors (modern lamps) | EV 5–7 | [A] (S21) |
| Three-point studio rule: fill about half the key | 2 : 1 = 1 stop | [A] (S27) |

**Reading:** a cast shadow on open ground in clear sun is **2.5 to 3 stops** under the sunlit ground: multiply by
**0.39–0.45**. The shadow side of a standing figure also gets bounce from the sunlit ground, so it is lighter: my estimate
is 2 to 2.5 stops, multiply by **0.45–0.53** [C]. The repo's set presets (`shadowVal` 0.42–0.54) already sit in this
range. The figures do not (section 15).

### 4.3 The light types as one table (this becomes `LIGHT_TYPES` data)

"Gap" is light side to shadow side on a figure. "Mult" is the sRGB multiplier from 0.1. Edge is the width of the soft turn
at the terminator as a share of the part's width.

| Light | Gap (stops) | Mult | Light colour | Shadow colour (clothes, sets) | Terminator edge | Cast shadow | Rim? | Tag |
|---|---|---|---|---|---|---|---|---|
| Direct sun, high (40°+) | 2–2.5 | 0.45–0.53 | 5,500–6,000 K, near white, a touch warm | Cool: toward sky blue (15,000 K+) | Hard: 3–6 % | Sharp at the feet, 2–3 cm soft at head height (6.3) | Only if the sun is behind | Gap [B]/[C], K [A] (S20), rest [A] (S6–S8) |
| Golden hour (sun 2–10°) | 1.5–2.5 | 0.45–0.62 | 3,000–3,500 K orange | Clearly blue-violet; the biggest colour gap of the day | Hard: 3–6 % | Very long (5.7x at 10°), soft far end | Yes when the sun is behind: the classic case | Colour contrast [A] (S8, S9); gap [C] |
| Hazy sun | 1.5 | 0.62 | Slightly warm white | Cool grey | 8–15 % | Soft everywhere | Weak | EV [A] (S21); rest [C] |
| Overcast | No side. Top to bottom only | Up-facing 1.0, upright 0.80–0.85, down-facing 0.60–0.70 | 6,500 K white | Neutral | None | None. Contact dark only | **No** | [A] (S11, S20, S21); numbers [C] |
| Window, day interior | 2–4 | 0.28–0.53 | Cool (sky) or warm (sun patch) | Warmer than the light (floor bounce) | Soft: 15–30 % | Soft, fades quickly into the room | Only for a figure between camera and window | Warm shadows [A] (S13); numbers [C] |
| Oil lamp or candle | 3–4 near the flame | 0.28–0.39 | 1,850–1,900 K deep orange | Near-neutral dark warm brown; reads cool by contrast | Medium: 8–12 % | Sharp close, grows big and soft on far walls (6.4) | Only if the lamp is behind | K [A] (S20); gap [C] |
| Torch, fire | 3–4, flickers | 0.28–0.39 | About 1,700–2,000 K red-orange | Black-brown | Medium | Jumps with the flame | From behind: strong | K [C] (match flame 1,700 K is [A], S20) |
| Full moon | Physically like the sun; DRAW 1–1.5 | 0.62–0.73 | Seen as blue-grey (section 8.4) | Deep blue, never black | Simple, soft | Clear but soft and simple | Yes, thin and cool | Physics [A] (S31); drawing rule [C] |
| Dusk, blue hour | No side | As overcast | Sky 15,000 K+ blue | — | None | None | No. Warm windows do the work | [A] (S20), [C] |

Rules that go with the table:

1. **Reflected light never gets as bright as the light side.** The lightest spot in the shadow stays darker than the
   darkest half-tone in the light [B] (standard rule; Gurney's book, chapter 3, S18, not re-opened).
2. **Saturation.** Darkening a colour by multiplying keeps its saturation number the same [A] (maths). So a shadow
   made by multiply is already "as colourful". The painted-light skill's "+10–20 % saturation in shadow" is a house taste,
   not physics [C]. One painter's rule seen in a comment: the lightest, most colourful part of a form faces the light, and
   both value and colour strength drop as the form turns away [C] (comment on S13). Whether overcast light shows more
   colour or less is disputed between teachers [C]: do not build a rule on it.
3. **Light from below** (a lamp on the floor, a fire) reverses the face's usual pattern and reads as uncanny or
   threatening [B] (S18, chapter 3). Never on a holy figure unless the story demands it and the owner agrees.

## 5. Topic 3 — The colours and strengths of light sources

### 5.1 Colour by Kelvin

Kelvin figures are from (S20) [A] unless marked. The sRGB hex is computed with the well-known Tanner Helland curve fit
(S33) [B]: it is the colour of the light **as a camera balanced for daylight would see it at full strength**. The last
column is what I suggest to paint with, because the eye adapts and because skin must stay safe [C].

| Source | Kelvin | Computed sRGB | Hue / sat | Paint with [C] |
|---|---|---|---|---|
| Match flame | 1,700 | `#FF7900` | 28° / 100 % | — |
| Candle, olive-oil lamp, sun on the horizon | 1,850–1,900 | `#FF8100`–`#FF8400` | 30° / 100 % | `#F2A54B` to `#FFB45E` on sets (the repo's lamp and golden colours) |
| Torch, wood fire | about 1,700–2,000 [C] | `#FF7900`–`#FF890E` | 28–31° | `#FF8A2A` core, `#F2A54B` spill |
| Old tungsten bulb (for comparison) | 2,400 | `#FF9B3D` | 29° / 76 % | — |
| Golden hour sun | 3,000–3,500 [C from 20_NATURE §14.7] | `#FFB16E`–`#FFC18D` | 28° / 45–57 % | `#FFB46B`–`#FFC489` (already in `skyColours`) |
| Full moon, physical | about 4,100 [B, widely repeated, no primary source; S22 s, S38 s] | `#FFD0AB` | 26° / 33 % | Do NOT paint this. See below. |
| Sun near the horizon in clear air ("horizon daylight") | 5,000 | `#FFE4CE` | 27° / 19 % | — |
| Noon sun | 5,500–6,000 | `#FFEDDE`–`#FFF6ED` | 27–30° / 7–13 % | `#FFECE0` (already in `skyColours`) |
| Overcast sky | 6,500 | `#FFFEFA` | — / 2 % | `#F4F4F2` |
| Clear blue sky as a light (shade, dusk) | 10,000–20,000 | `#CADAFF`–`#ABC6FF` | 221° / 21–33 % | `#B5CDFF` (already in 20_NATURE §14.7; it is exactly the 15,000 K value) |
| Moonlight **as painters paint it** | — | `#DCD0FF` (average of ten night paintings) to `#A2BCFF` (the bluest) | 254° / 18 % to 223° / 37 % | `#AFC4FF` (the repo's night key: it sits between the two) |

Notes:

- Moonlight is really a little WARMER than sunlight (it is sunlight off a surface that reflects long wavelengths better)
  [A] (S31). We still see and paint it blue (section 8.4).
- The two "painters" colours come from a paper that measured the dark areas of ten realist night paintings: average
  chromaticity about (0.29, 0.28), spread 0.03, and it chose (0.25, 0.25) as its blue target [A] (S31). I converted both
  to sRGB [B].
- Below about 2,000 K the fit's blue channel reaches zero. Such deep oranges sit at the edge of what sRGB can show, so the
  first three rows are rough [C].
- **The good news:** the repo's sun, sky, lamp and night colours already agree with these tables. T21 does not need new
  light colours. It needs the light to reach the figures.

### 5.2 How bright was a first-century oil lamp?

- "A common wax candle has a luminous intensity of roughly 1 cd." A 1-candela source that shines evenly all round gives
  12.57 lumens [A] (S25).
- An economist's history of lighting gives light per unit of fuel energy: sesame-oil lamp 0.0597 lumens per watt,
  spermaceti candle 0.1009, whale-oil lamp 0.1346 [B] (S34, read in a summary; the chapter itself refused to open). So an
  ancient oil lamp turns fuel into light about 0.6 times as well as a good candle.
- An experiment with replica clay lamps found olive oil gave "the clearest light", with no smell and no smoke, and a
  cotton wick burned for 1 to 4 hours on one filling [B] (S35). Its lux readings contradict each other and I do not use
  them [C].
- A photometric study of a replica clay lamp with olive oil exists (S36) but the page refused to open.
- **I found no published candela or lumen figure for a first-century olive-oil lamp.** My estimate: one small wick gives
  about **0.5 to 1 candela**, the same order as one candle [C].

### 5.3 The inverse-square table (per candela; exact maths [A], the lamp's candela is [C])

Light on a surface (lux) = candela / distance². A small flame behaves as a point, so the law holds well [B] (S37).

| Distance from the flame | Lux per candela | vs. a face at 0.5 m | Real display multiplier | "Half-stops" multiplier (suggested) |
|---|---|---|---|---|
| 0.3 m | 11.1 | +1.5 stops | 1.59 (clips) | 1.26 |
| 0.5 m | 4.0 | 0 | 1.00 | 1.00 |
| 1 m | 1.0 | −2 stops | 0.53 | 0.73 |
| 2 m | 0.25 | −4 stops | 0.28 | 0.53 |
| 3 m | 0.11 | −5.2 stops | 0.20 | 0.45 |
| 4 m | 0.063 | −6 stops | 0.15 | 0.39 |

Things this table says:

1. **At 2 m one candle gives exactly the light of a full moon** (0.25 lux, S19). A lamp-lit room is a moonlit room with a
   warm bright spot in it [B].
2. A face at half a metre and a wall at three metres are more than **5 stops** apart. In a true picture the wall is
   black. A modern room (100–500 lux, S54) is 100 to 1,000 times brighter than this.
3. Lit surfaces 0.5–3 m from one lamp have a brightness of roughly 0.02–0.5 cd/m², which is inside the range where the eye
   loses colour (0.01–3 cd/m², section 8.4) [B] (my sum from S24, S25). **So away from the flame a lamp-lit room truly
   looks greyer and bluer, and only the area near the flame keeps its warm colour.**
4. **The half-stops rule [C]:** a true lamp falloff is too dark for a phone (section 14). Keep the ORDER of the table but
   halve the stops: multiplier = (0.5 / distance) ^ 0.45, clamped to 1.3. It is still far steeper than today's flat lamp
   preset.
5. Three lamps on a stand give three times the lux, which is only +1.6 stops. More lamps do not make a bright room.

## 6. Topic 4 — Cast shadow geometry

### 6.1 Length and direction (exact maths [A])

- Shadow length on flat ground = height / tan(sun height). Direction = the sun's compass direction + 180°.
  `SunMoon.ts` already has both (`shadowLength`, `shadowAz`).

| Sun height | Length factor | A 1.7 m person's shadow |
|---|---|---|
| 5° | 11.4 | 19.4 m |
| 10° | 5.7 | 9.6 m |
| 15° | 3.7 | 6.3 m |
| 20° | 2.7 | 4.7 m |
| 30° | 1.7 | 2.9 m |
| 45° | 1.0 | 1.7 m |
| 60° | 0.58 | 1.0 m |
| 75° | 0.27 | 0.46 m |

- **A point light (lamp):** with the lamp at height H, an object's top at height h and the object d metres from the lamp,
  the shadow tip lies at d x H / (H − h) from the lamp. Its length is d x h / (H − h). **If the lamp is lower than the
  top of the object, the shadow never ends on the floor: it runs to the wall and climbs it.** A lamp on a 0.9 m stand and
  a 1.7 m man: his legs shadow the floor, his body and head are on the far wall, enlarged [A].
- Enlargement on a wall behind the person = (lamp-to-person + person-to-wall) / lamp-to-person. A person 0.5 m from the
  lamp with a wall 1 m behind throws a shadow **3 times** life size [A].

### 6.2 Putting the shadow on the screen (foreshortening)

Let θ = shadow direction − camera heading. θ = 0 means the shadow points away from the camera. θ = 90° means it points
to screen right.

- The sideways part (length x sin θ) is drawn at full size: metres x pixels-per-metre at the feet.
- The away part (length x cos θ) is squeezed. For a level camera at height c looking at ground d metres away, one metre
  of depth is drawn about **c / d** times as long as one metre of width (exactly c x d / (d² − 0.25) for a 1 m piece) [B]
  (pinhole maths).

| Distance to the feet | Camera 1.2 m | Camera 1.6 m | Camera 1.9 m |
|---|---|---|---|
| 2 m | 0.64 | 0.85 | 1.01 |
| 3 m | 0.41 | 0.55 | 0.65 |
| 4 m | 0.30 | 0.41 | 0.48 |
| 6 m | 0.20 | 0.27 | 0.32 |
| 8 m | 0.15 | 0.20 | 0.24 |
| 12 m | 0.10 | 0.13 | 0.16 |

- The repo's default `foreshorten` 0.38 is right for a 1.6 m camera about 4.3 m from the figure. It is wrong for a
  close shot (should be 0.55–0.85) and for a far one (0.13–0.27) [B].
- A LONG shadow needs the exact form, because its far end is much further away than its near end: screen drop below the
  horizon = focal length in px x c / distance. So a shadow pointing away gets shorter and narrower toward its tip. A
  shadow pointing at the camera gets longer and wider. With the frame's f = 1,883 px (20_NATURE §0), a point on the
  ground 4 m away sits 753 px below the horizon and a point 8 m away 377 px [B].

### 6.3 The soft edge under the sun (penumbra)

The sun is a disc 0.52–0.54° wide; the moon is 0.49–0.57° [A] (S26). So the soft edge is **1/108 of the distance** from
the edge that casts it to the surface: 0.93 cm per metre [A] (maths). On the ground the soft band is stretched along the
shadow by 1 / sin²(sun height):

| Sun height | Soft band at the HEAD's shadow (1.7 m up) | At the knee's shadow (0.5 m) | At the ankle's (0.1 m) |
|---|---|---|---|
| 10° | 52 cm | 15 cm | 3 cm |
| 20° | 13 cm | 4 cm | 0.8 cm |
| 30° | 6.3 cm | 1.9 cm | 0.4 cm |
| 45° | 3.1 cm | 0.9 cm | 0.2 cm |
| 60° | 2.1 cm | 0.6 cm | 0.1 cm |

- **Rule for code:** blur grows in a straight line from the feet to the tip. Soft band in px = px-per-metre x height of
  the casting point x 0.00925 / sin²(sun height). A Gaussian blur of about a quarter of that band looks the same [C].
- At 500 px per metre: noon shadows are crisp all along (about 10 px or less). At 20° the head end is 67 px soft. At 10° it is
  260 px soft: the far end of a sunset shadow is a smear.
- The moon gives the same geometry. Draw it simpler and softer anyway, because the eye cannot see fine detail at night
  (section 8.4).

### 6.4 The soft edge under a flame

Soft band = flame width x (surface distance behind the object) / (object distance from the flame) [A] (similar
triangles). The flame width, about 1–2 cm, is my estimate [C]. With a 2 cm flame:

| Object's distance from flame | Surface 5 cm behind | 20 cm | 50 cm | 1 m | 2 m |
|---|---|---|---|---|---|
| 0.3 m | 0.3 cm (x1.2 size) | 1.3 cm (x1.7) | 3.3 cm (x2.7) | 6.7 cm (x4.3) | 13 cm (x7.7) |
| 0.5 m | 0.2 cm | 0.8 cm (x1.4) | 2 cm (x2) | 4 cm (x3) | 8 cm (x5) |
| 1 m | 0.1 cm | 0.4 cm | 1 cm (x1.5) | 2 cm (x2) | 4 cm (x3) |
| 2 m | 0.1 cm | 0.2 cm | 0.5 cm | 1 cm (x1.5) | 2 cm (x2) |

So lamp shadows are sharp near the object and become big, soft, swaying shapes on far walls. They also move when the
flame moves. This is the cheapest "living light" a lamp-lit room can have.

### 6.5 Contact shadows (occlusion) in 2D

- The darkest darks in any picture are the occlusion shadows at contact points [A] (S7). Under an overcast sky they are
  the ONLY shadow there is [A] (S11).
- I found no published size or darkness rule for a 2D contact shadow. These are estimates [C]:
  - **Core:** as wide as the footprint, as deep as footprint x the foreshorten factor of 6.2. Multiply 0.45–0.60 at the
    centre, gone within 0.10–0.15 m of the feet.
  - **Pool:** 1.5 times the footprint, multiply 0.75–0.85, gone within 0.3–0.4 m. (The repo's `ContactAO`, 0.42 opacity
    at 1.55 x, already matches.)
  - Lifted off the ground: smaller, lighter, softer. The repo's `contactShadowFor(lift)` already does this.
  - Sitting, kneeling or lying: the contact dark follows the whole touching edge, not a round ellipse.
  - Colour: the floor's colour darkened, never pure black, never tinted over skin.

## 7. Topic 5 — Rim light

### 7.1 What it is and where the light stands

- In studio lighting the **key** stands 30–45° to one side of the camera and 30–45° above. The **fill** stands on the
  other side at about camera height and is about half as strong. The **back light** shines "from behind the subject,
  usually from above and often to one side". Its job is to separate the subject from the background: it gives "a rim of
  light" along the contours, mostly the top [A] (S27).
- So a rim comes from a source **behind the figure**. It shows on the edge of the figure **away from the camera-side
  key**, or along the top of head and shoulders when the source is straight behind [A] (S27).
- Day-for-night film work uses the real sun, behind the actors, as the "moon" rim [A] (S29).

### 7.2 When a rim is motivated, and when it is not

| Situation | Rim? | Why | Tag |
|---|---|---|---|
| Low sun behind or beside-behind the figure | **Yes**, warm, the strongest case | The source is behind and bright | [B] (S9, S18 ch. 3 "edge lighting") |
| A window or open door behind the figure | Yes, cool or white | Same | [C] |
| A lamp or fire behind or beside-behind | Yes, warm, only on the side facing the flame, fading with distance | A small close source | [C] |
| Full moon behind | Yes, thin, cool | Film convention | [A] (S29) |
| A bright sky or bright wall behind a figure in shade | A soft light wrap, not a hard rim (section 12.4) | The "source" is big and dim | [B] (S57) |
| **Overcast** | **No** | "No clear light side or shadow side" | [A] (S11) |
| **Flat front light** (key near the camera) | **No** | Nothing is behind the figure | [B] (S27, S18 ch. 3 "frontal lighting") |
| The only lamp is in FRONT of the figure | **No** | Same | [C] |
| Dusk, blue hour | No. Use value against the sky | No single source | [C] |

**A rule a script can check [C]:** let the light's compass direction relative to the camera be φ (0° = the light is
behind the camera, 180° = the light is straight behind the figure). Rim allowed only when φ ≥ 100°, and never for the
light kinds "overcast" and "dusk". Between 100° and 150° the rim sits on one side. Above 150° it sits on both sides and
the top.

### 7.3 Width, brightness, colour

I found no published number for the width of a rim in animation. All of these are my estimates [C]:

- **Width:** 1–2 % of the figure's width in a full-body shot (2–4 px on a figure 250 px wide). 4–8 px in a close-up.
  Never more than about 8 % of the head's width. Wider and softer on hair, beard and wool (light passes into them).
  Thinner and crisper on skin and smooth cloth.
- **Not all the way round.** A rim that outlines the whole figure evenly reads as a sticker glow. Break it: full on the
  shoulder and head, gone where the form turns away or where another body part blocks the light.
- **Brightness:** brighter than the key side next to it, or it does not read. On skin it only brightens (hue-safe).
- **Colour:** the colour of the source behind (section 5.1). Never pure white unless the source is white.
- **When there is no rim,** separate the figure by value, saturation or an edge instead (section 10.3).
- **Reverence:** a rim along the top of a holy figure's head and shoulders is fine. A rim that closes into a ring round
  the head is not (section 20).

## 8. Topic 6 — Skin under coloured light

### 8.1 What really happens (computed)

A skin tone is the sum of three things: "the local color of the surface, the color of the light, and subsurface
scattering". "Warm local color plus warm light equals a very warm color note" [A] (S13). The face also has zones:
"redder in the cheeks and nose, darker around the eyes, lighter and yellower on the forehead", bluer or greener at the
chin and neck [A] (S13).

I multiplied a mid skin colour (`#C68E63`, hue 26°, saturation 50 %) by each light colour at three strengths. 100 % is
the true physical result. [B] for the sums, [C] for the choice of skin colour.

| Light | Strength | Hue shift | Saturation shift | Brightness | Inside the house limits (5°, 10 points)? |
|---|---|---|---|---|---|
| Lamp, soft amber `#F2A54B` | 25 % | −0.8° | +9 points | 0 | Yes, just |
| | 50 % | −1.5° | +17 | 0 | No (saturation) |
| | 100 % | −2.3° | +35 | 0 | No |
| Flame, about 2,000 K `#FF8912` | 25 % | −1.7° | +12 | 0 | No, just |
| | 100 % | −4.3° | +46 | 0 | No |
| Fire, red-orange `#FF6A1A` | 25 % | −4.0° | +11 | 0 | No, just |
| | 100 % | −10.4° | +45 | 0 | No |
| Golden sun `#FFB45E` | 25 % | −0.8° | +8 | 0 | Yes |
| | 100 % | −2.4° | +32 | 0 | No |
| Moon / night key `#AFC4FF` | 25 % | −1.1° | −4 | −6 | Yes |
| | 50 % | −2.6° | −9 | −12 | Yes, just |
| | 100 % | −9.6° | −23 | −24 | No |
| Sky shade `#B5CDFF` | 50 % | −1.2° | −8 | −11 | Yes |
| | 100 % | −4.2° | −20 | −23 | No |

**What this says:**

1. Warm light hardly moves the HUE of skin (skin is already orange). It pushes the SATURATION up hard. So under lamps
   and fire the limit that bites is the saturation limit, not the hue limit.
2. Blue light pulls saturation down and darkens. Hue only breaks at full strength.
3. **The house limits allow about a quarter of a real lamp tint and about half of a real moon tint on skin.** That is
   enough to hint at the light. It is not enough to carry the mood.

### 8.2 So where does the coloured light go?

- **Into everything except skin.** Clothes, hair, props, the set, the air, the rim and the shadows take the full light
  colour. Skin takes brightness only (plus at most the quarter tint above). The eye judges skin against what is around
  it, so a neutral-warm face among blue-shifted clothes and walls reads as "a face in moonlight" [B] (S10: colours are
  judged against their surroundings).
- This is also the hand-made way: the film in section 3 chose shapes and colours that "suit the lighting, sit well in the
  background, and make the character appealing" rather than computing light [A] (S2).
- The warm terminator band (section 3.2, pass 2) is a small local hue shift. On skin keep it thin and measure the limit
  on the average of the lit skin area, or leave it off skin. The owner decides.

### 8.3 Are the limits (hue ±5°, saturation ±10) reasonable?

- People have "a low tolerance for changes in hue" of skin and "a high tolerance for changes in intensity" [B] (S61 s).
  Skin is one of the strongest memory colours [B] (S60 s). Preferred skin sits near a hue angle of about 49° in the
  CIELAB colour space, for observers of mixed ethnicity [B] (S60 s).
- On a colourist's vectorscope all skin, of every ethnicity, lies along one line between red and yellow. Skin that
  leaves the line "tends to look unnatural" [B] (S62 s). Strong warm or cool light is a known, accepted reason to leave
  it [B] (S62 s).
- **I found no published tolerance in degrees.** The 5° and 10-point limits are house numbers [C]. They are in line
  with the research in spirit: change brightness freely, hue barely.
- **Advice:** keep the limits exactly as they are for all holy figures, always. If the owner ever wants stronger mood
  on ordinary people in lamp, fire or night scenes, the next safe step would be saturation ±20 points with hue still
  ±5° (that is the 50 % lamp row above). That is a choice for the owner, not for the builder.

### 8.4 Night: the Purkinje shift and day-for-night

- The eye's daylight cells (cones) are most sensitive at 555 nm (yellow-green). Its night cells (rods) peak at 507 nm
  (blue-green). As light falls, **reds go dark first** and blues and greens stay visible longer. This is the Purkinje
  effect, first described in 1819 [A] (S23).
- Between about 0.01 and 3 cd/m² both cell types work (mesopic vision). There colours look desaturated, hues drift
  toward "a dull purple", sharpness falls and visual noise rises [A] (S24). A second source puts the band at 0.01 to
  about 4 cd/m² [A] (S31).
- Moonlight is not physically blue. One team argues the blue we see is made inside the eye, when rod signals leak into
  the colour pathway. They call it a hypothesis, not yet tested [B] (S15, S16). The night-rendering paper believes "the
  blue-shift is a real perceptual effect" and notes that images of moonlight made without it "look too red (warm) and
  saturated" [A] (S31).
- Detail is lost at night: "it is impossible to read most text under moonlight". But the picture should not look
  blurred. Painters keep "prominent edges" and drop "textures and other high frequency" detail [A] (S31).
- The usual recipe for making a day picture read as night is "low overall contrast, low overall brightnesses,
  desaturation" and a blue shift [B] (S32 s).
- **Day-for-night film conventions:** underexpose by about two stops. Shift toward blue. Keep the sky out of frame or
  darken it. Use the sun as a back light for a "moon" rim, and fill the faces a little. Add glows on windows and lamps
  afterwards [A] (S29). A newer way is to shoot bright and darken later, which keeps shadow detail [A] (S29).

**A night recipe for our sets and figures** (the order matters; numbers [C] unless tagged):

1. Sets and clothes: multiply by about 0.53 (two stops, S29).
2. Sets and clothes: saturation x 0.5–0.7.
3. Sets and clothes: pull the hue toward `#A2BCFF`–`#DCD0FF` (S31, section 5.1).
4. Reds drop a further 15–25 % in value (Purkinje, S23). A red robe at night is a dark plum, not a red.
5. Remove texture, keep the big edges (S31).
6. Skin: brightness only, x 0.6–0.7. Hue stays. Faces then become the warmest thing in the frame, which is where we
   want the eye.
7. Lamps, windows and fires keep full colour and brightness, with a glow (S29).
8. The sky is dark blue, never black. Shadows are deep blue, never black.
9. The floor of section 14 still applies: the main face must stay bright enough for a phone.

## 9. Topic 7 — Colour scripts

### 9.1 What the studios do

- A colour script is made for every film at Pixar: it maps the hues of each scene against the story. Light and colour are
  "part of the backbone of emotion" [A] (S39).
- **Hold a colour back.** WALL-E's world was limited to tans and oranges. No green was allowed until the plant, which is
  then an "intense green" [A] (S39).
- **Drain colour for a low point.** The office scene in The Incredibles was dulled to grey for the hero's depression
  [A] (S39).
- **Give a character or a threat its own colour.** Toy Story 3 put a yellowish green around its villain [A] (S39).
- The first Pixar colour scripts were small pastel drawings in long strips, a "map of color, value, and visual drama"
  for the whole film [B] (S40 s). Later ones were digital and showed "the emotional tone of each scene" in abstract shapes
  [B] (S41 s). A museum audio piece on these scripts exists but refused to open (S66 x).
- The 2D film of section 3 made a colour bible and a colour script that covered "at least a shot out of every four"
  [A] (S1). A TV action series made about 30 colour keys per episode [B] (`02_BENCHMARK.md`).
- **Two worlds, two palettes.** In Wolfwalkers the town is desaturated grey-brown with hard angular shapes and the forest
  is saturated autumn greens and reds with round shapes. "Every time we would make a decision about, say, the forest
  being really colorful, then automatically, the town would be really desaturated" [B] (S47 s).
- A Disney production designer's rules: reduce the middle tones "to only three" values. Plan foreground, middle and
  background. "The color in our films corresponds with specific events in the story." Draw a "color mood curve" that
  runs alongside the "emotion/action curve". Colour matters most at the climax. Do not use a colour because "it looks so
  nice" [B] (S46, quotes at second hand).
- A film-school rule: the more contrast in a visual part (such as colour), "the more the visual intensity"; the more
  alike things are, the calmer. Visual intensity should follow story intensity [B] (S48 s).
- A painter's tool: a **gamut mask**. Lay a shape on the colour wheel and use only the colours inside it for one
  picture [B] (S17).
- Harmony theory used in software: pleasing palettes fit into one or two wedges of the hue wheel. The wedge sizes are
  18°, 79°, 94° and 180° [A] (S44). **So "one family" in harmony terms is a wedge up to about 94° wide, and an accent is
  a thin 18° wedge, often opposite.**

### 9.2 Rules for our Shorts (my synthesis [C], each resting on 9.1)

A 30–55 s Short has 3 to 5 acts: hook, build, turn (the answer or twist), payoff. That is 3 to 5 colour keys.

| Rule | In numbers a script can check |
|---|---|
| 1. One palette per act: a dominant family, a second, an accent. | Dominant ≤ 60 % of coloured pixels, second 15–35 %, accent ≤ 10 % and the most saturated thing on screen. Dominant + second fit in one 94° wedge OR sit opposite each other. |
| 2. Neighbouring acts must differ. | Different dominant family, OR warm share differs by ≥ 25 points, OR the value key differs by ≥ 12 of 100. |
| 3. Saturation follows intensity. | Median saturation of the peak act is ≥ 10 points above the calmest act. |
| 4. Value follows hope. | Threat and grief acts: median value 25–40. Joy and resolution: 50–70. (The phone floor of section 14 limits how low.) |
| 5. Hold one colour back for the payoff. | Name it in the script. It covers < 1 % of pixels before its act. |
| 6. The whole video is not one colour. | No family over 60 % of the video. Warm families together ≤ 75 %. At least one act with ≥ 25 % cool or neutral-dark pixels. |
| 7. The turn is visible with the sound off. | The frame after the story turn differs from the frame before it by rule 2. |
| 8. The last act and the first act agree enough to loop. | The loop rule already exists. The colour script must end near where it starts, or cut hard on purpose. |

How to get different palettes in a world of sand, stone, wood and brown wool (the real cause of the 85 % warm score):

- Change the **hour**: noon is warm-white with blue shadows, dusk is blue with warm windows, night is blue-grey, dawn is
  pink-grey. The hour is free and the sets already support it.
- Change the **place within the place**: sunlit court against shaded porch (cool), inside against outside.
- Use **sky, water, plants and distance** as the cool half of the frame. Fill the bottom third with shade, not sand.
- Give **costumes** the job of the second family and the accent: period dyes existed (blue, red, yellow, green, purple).
  Check each with the casting cards.
- Let the **grade** do only the last 10 %. A grade cannot turn brown into a second colour.

### 9.3 Colour and feeling for a broad Christian audience

Meanings that Scripture itself or official church use supports (safe for every tradition):

| Colour | Meaning | Source | Tag |
|---|---|---|---|
| White, bright light | God's glory, purity, resurrection. At the Transfiguration His clothes became "white as the light". "God is light". | Matthew 17:2; 1 John 1:5 (S68). White is the Western liturgical colour of Christmas and Easter (S50). | [A] |
| Darkness | Sin, death, judgment. "The light shines in the darkness." Darkness over the land at the crucifixion. | John 1:5; Luke 23:44–45 (S68) | [A] |
| Red | Blood, sacrifice, martyrdom, the Spirit's fire. Liturgical red: Palm Sunday, Good Friday, Pentecost, apostles and martyrs. | (S50). In icons: life, love, sacrifice (S49). | [A] / [B] |
| Purple, violet | Kingship (the purple robe of the mocking). Also penitence: Advent and Lent. | Mark 15:17 (S68); (S50). In icons: royalty (S49). | [A] / [B] |
| Gold | Divine light and glory. In icons a gold ground stands for God's uncreated light. | (S49, S51 s) | [B] |
| Blue | Heaven. In icons also the Mother of God's mantle. | (S49, S51 s) | [B] |
| Green | Life, growth, hope. Liturgical green: Ordinary Time. | (S50, S49) | [A] / [B] |
| Black | Death and mourning. Also the monk's renunciation. | (S50, S49) | [B] |

Cautions:

- Icon colour meanings are **not one fixed code**. Sources differ, and some swap the meanings of red and blue for
  divinity and humanity [B] (S51 s). Do not narrate a colour meaning as fact. Use it, do not explain it.
- The channel is for every Christian. Use the meanings in the first three rows (light, dark, blood) as the backbone.
  They need no church background.
- A large study (4,598 people, 30 nations) found colour–emotion links are largely shared across cultures (average
  similarity r = .88) [B] (S52 s). I could not open the paper, so the single pairings (which colour goes with which
  feeling) are not confirmed here.
- General film findings fit: cool colours calm, hot colours stir [B] (S46).
- **Gold and white light belong to God in this visual language.** Do not spend them on ordinary happy moments, or they
  will mean nothing when the Resurrection comes. This is rule 5 of 9.2 applied to the channel as a whole [C].

## 10. Topic 8 — Value structure

### 10.1 What is taught

- Reduce a picture to few values: "We reduce these middle tones to only three", arranged as foreground, middle ground,
  background [B] (S46). A classic illustration textbook teaches four: white, light grey, dark grey, black, with one of
  them owning most of the picture [B] (S64, from memory, not re-opened).
- The **squint test:** half-close your eyes (or blur the picture). The big shapes must still read and the subject must
  still stand out. This is standard teaching; I found no source that gives it numbers [B].
- The darkest darks belong at contact points and the eye goes to the place of highest contrast [A] (S7) / [B].
- "Nothing is accidental. We lead the eyes of the audience." Detail only "where it is needed to explain the story"
  [B] (S46).

### 10.2 Numbers that exist

- The only standard contrast numbers I found are for screens: **3 : 1** for graphic objects that must be understood,
  **4.5 : 1** for normal text, **7 : 1** for enhanced text. Contrast ratio = (lighter + 0.05) / (darker + 0.05) in
  relative luminance [A] (S53).
- What 3 : 1 means in grey codes (computed, plain luminance ratio) [B]:

| Lighter code | Needs a neighbour at or below (3 : 1) | For 4.5 : 1 |
|---|---|---|
| 230 | 140 | 116 |
| 200 | 121 | 100 |
| 178 | 107 | 89 |
| 150 | 90 | 74 |
| 128 | 76 | 62 |
| 100 | 58 | 47 |

So 3 : 1 is a gap of about 55–90 codes (22–35 value points) in the usable range. The house rule "focal step ≥ 35" is
about the same thing said in value points. Good: it has a standard behind it now.

### 10.3 Proposed tests [C]

- **Masses:** blur the still by 2 % of its width, reduce it to 4 grey levels. At least 3 levels each cover ≥ 8 % of the
  frame. The three biggest connected areas cover ≥ 60 %. No more than 7 areas are bigger than 2 %.
- **Key:** high key = median value over 60. Low key = under 35. Say which one each act is in the colour script.
- **Focal contrast:** the figure (or face) against a ring of background around it: luminance ratio ≥ 3 : 1.
- **Figure-ground:** a figure is separated if ANY ONE of these holds along most of its outline:
  value ratio ≥ 3 : 1, OR saturation gap ≥ 25 points, OR hue gap ≥ 60° with both sides over 30 % saturated, OR a rim or
  ink line with ≥ 3 : 1 against the background on ≥ 60 % of the outline.
- **Quiet darks and quiet lights:** no texture contrast above 8 codes in the darkest and lightest tenth of the frame,
  outside the focal area.
- Keep the existing `qa_values.py` tests. Add these to it.

## 11. Topic 9 — Depth of field

### 11.1 The formula

For a lens of focal length f at f-number N, focused at distance s, a point at distance d is drawn as a disc of diameter

    c = f² / (N (s − f)) x |d − s| / d          and for a far background:   c = f² / (N (s − f))

[A] (S28). On a full-frame sensor a disc under about 0.03 mm counts as sharp [A] (S28). `Lens.ts` already has exactly
this, with the 36 mm side of the sensor as the frame's HEIGHT (1920 px), so 1 mm on the sensor = 53.3 px.

A CSS or SVG Gaussian blur with a standard deviation of about **a quarter of the disc's diameter** looks alike [B]
(maths: a flat disc of diameter c has the same spread as a Gaussian of c / 4). `Lens.ts` uses 0.4 x 0.6 = 0.24. Good.

### 11.2 Worked table (computed [B]): blur DISC diameter in px on the 1080 x 1920 frame

"Frame height" is how much of the world the frame shows, top to bottom, at the subject. A standing person is 1.7 m.
Background "2x" means twice as far as the subject. A foreground object at HALF the subject's distance gets the same
blur as a background at infinity.

| Lens | Subject at | Frame height | Bg at 2x: f/2 / f/4 | Bg at 4x: f/2 / f/4 | Bg at infinity: f/2 / f/4 |
|---|---|---|---|---|---|
| 24 mm | 1.5 m | 2.25 m | 5.2 / 2.6 | 7.8 / 3.9 | 10.4 / 5.2 |
| 24 mm | 3 m | 4.5 m | 2.6 / 1.3 | 3.9 / 1.9 | 5.2 / 2.6 |
| 24 mm | 6 m | 9.0 m | 1.3 / 0.6 | 1.9 / 1.0 | 2.6 / 1.3 |
| 35 mm | 1.5 m | 1.54 m | 11.1 / 5.6 | 16.7 / 8.4 | 22.3 / 11.1 |
| 35 mm | 3 m | 3.1 m | 5.5 / 2.8 | 8.3 / 4.1 | 11.0 / 5.5 |
| 35 mm | 6 m | 6.2 m | 2.7 / 1.4 | 4.1 / 2.1 | 5.5 / 2.7 |
| 50 mm | 1.5 m | 1.08 m | 23.0 / 11.5 | 34 / 17.2 | 46 / 23.0 |
| 50 mm | 3 m | 2.16 m | 11.3 / 5.6 | 16.9 / 8.5 | 22.6 / 11.3 |
| 50 mm | 6 m | 4.3 m | 5.6 / 2.8 | 8.4 / 4.2 | 11.2 / 5.6 |
| 85 mm | 1.5 m | 0.64 m | 68 / 34 | 102 / 51 | 136 / 68 |
| 85 mm | 3 m | 1.27 m | 33 / 16.5 | 50 / 24.8 | 66 / 33 |
| 85 mm | 6 m | 2.54 m | 16.3 / 8.1 | 24.4 / 12.2 | 33 / 16.3 |

Divide by 4 for the blur radius to type into CSS. Everything beyond the hyperfocal distance is sharp when you focus
there: 24 mm f/4 = 4.8 m, 35 mm f/4 = 10 m, 50 mm f/4 = 21 m, 85 mm f/4 = 60 m [B].

**Reading:**

1. **Wide shots have almost no blur.** With a full figure and room around it (frame height 3 m or more) the background
   disc is 1–11 px: a CSS blur of 0.3–3 px. Blurring the background of a wide shot is wrong.
2. **Full-body shots** (frame height about 2.2 m): disc 5–23 px, CSS blur 1.3–6 px.
3. **Medium close-ups** (frame height about 1.3 m): disc 17–66 px, CSS blur 4–16 px.
4. **Close-ups** (frame height about 0.6 m): disc 34–136 px, CSS blur 8–34 px.
5. The repo caps blur at 6 px (`blurForPlane`) and 8 px (`dofBlurPx`). That is right for wide and full-body shots and
   2 to 4 times too little for close-ups at a real f/2–f/4. A stylised cap of about HALF the real value is a fair
   target: up to 12–16 px in close-ups [C].

### 11.3 How 2D fakes it, when to use it, when it looks wrong

- 2D software gives every layer a distance, and blurs each layer by how far it is from the plane in focus. A rack focus
  moves that plane over time. Old cel cameras did the same with real glass layers at different heights [B] (S59 s).
- **Use shallow focus** for close-ups and medium close-ups, to lift a face off a busy set, and for a rack focus that
  moves attention from one thing to another (a foreground hand to a face) [B] / [C].
- **It looks wrong** [C]:
  - in wide and establishing shots (table above). Heavy blur on a landscape makes it look like a tiny model.
  - when the blurred layer's ink lines go soft but a figure at the same distance stays sharp.
  - when two things at the same distance get different blur.
  - when the speaking face is anything but sharp.
  - when the foreground is blurred less than the table says. A near object is the FIRST thing to blur.
  - when blur replaces a missing background. Blur hides nothing: the frame still needs a real place behind it.
- Painted backgrounds already have soft far layers (haze, section 12). Count haze and blur together: far layers need
  less blur than the table because the haze has already removed their contrast [C].

## 12. Topic 10 — Atmosphere

### 12.1 Haze: one law indoors and outdoors

Contrast left at distance d through air with visual range V is exp(−3.912 d / V). `Air.ts` already uses this outdoors
[A] (20_NATURE §16, S67). Indoors the same law works with a much shorter V (computed [B]; the V of each room is my
estimate [C]):

| Air | V | Contrast left at 2 m | 4 m | 8 m | 15 m | 30 m |
|---|---|---|---|---|---|---|
| Clean room, clear night | 2,000 m | 100 % | 99 % | 98 % | 97 % | 94 % |
| Lamp-lit room, cooking smoke under the roof | 500 m | 98 % | 97 % | 94 % | 89 % | 79 % |
| Dusty room, sun through the door | 250 m | 97 % | 94 % | 88 % | 79 % | 63 % |
| Incense in a hall | 120 m | 94 % | 88 % | 77 % | 61 % | 38 % |
| Threshing floor, a street in a dust storm | 60 m | 88 % | 77 % | 59 % | 38 % | 14 % |
| Thick smoke | 30 m | 77 % | 59 % | 35 % | 14 % | 2 % |

- **Black lift:** the haze formula mixes every colour toward the air's colour. A black wall at distance d ends up at
  (air value) x (1 − contrast left). In "incense" air a black at 8 m is lifted by 23 % of the air's value. Darks lift
  first, lights barely move. That is the "black lift with distance" the brief asks for [A] (maths).
- **The air has the colour of the light that fills it:** warm near a lamp, blue-grey in shade, gold in a low sun [B]
  (S18, chapter 10, not re-opened).
- Olive oil burns without visible smoke [B] (S35). A lamp gets a thin heat shimmer or one thread of smoke at most.
  Smoke belongs to torches, cooking fires and incense.

### 12.2 Sunbeams and dust

Sunbeams need three things at once: a canopy with a few openings that blocks most of the light (so the backdrop is
dark), dust or vapour in the air, and a view **toward the sun**. Looking away from the sun they are "invisible"
[A] (S14). Also [A] (S14):

- A beam changes the shadow values inside it more than the light values. So paint a beam as a LIFT of the darks, not as
  a white stripe.
- The rays are parallel and only look as if they fan out (perspective).
- The further the opening, the softer the beam's edges.
- Overuse makes beams "a tired cliché". They are "often associated with heavenly glory".
- **Dust motes** follow from the same rule: they only show inside a beam and against a dark backdrop [B].

### 12.3 Bloom

Bloom is a real effect, seen "around very bright objects on a much darker background". Engines apply it above a
brightness threshold [A] (S58). I found **no published "top 5 %" rule**. That figure in the painted-light skill is a
house number [C]. Keep it as: bloom only on pixels that are light sources or mirror highlights, and the bloomed area
stays under about 6 % of the frame.

### 12.4 Light wrap

Light wrap is a compositing step that spills "light from the background onto the foreground object" at its edges, for
"compositing objects into a very bright background". Its default strength in the standard tool is zero: it is added by
hand, per shot [A] (S57). So: use it when the background behind a figure is BRIGHT (sky, a lit wall, a fire). Leave it
off against a dark background, where a rim or nothing is right. The house numbers (4–8 px, 15–30 %) are fine as a
start [C]. On skin it brightens only.

### 12.5 "Atmosphere by default" [C]

- Outdoors: the `AIR` preset of the landscape (exists).
- Indoors by day: "dusty room" air, a beam only if the camera looks toward the door or window, motes only in the beam.
- Indoors by lamp: "lamp-lit room" air tinted warm near the flame, a soft glow at the flame, no motes.
- Worship spaces with incense: "incense" air, a slow rising thread.
- Night outdoors: clear air, stars; mist only in still air near dawn (20_NATURE rules).
- The default amount is SMALL. The test in section 17 only asks that far layers have a little less contrast than near
  ones.

## 13. Topic 11 — Measuring a palette by machine

### 13.1 Methods in use

- **Movie barcode:** take frames at even steps, squeeze each into one thin column (its average or its main colours),
  and lay the columns side by side. A whole film becomes one strip. It is the machine's version of a colour script
  [A] (S42).
- **Hue histograms** with filters for black, white and grey. One study used: black = lightness ≤ 5 %, white ≥ 96 %,
  grey = saturation ≤ 5 % [A] (S42).
- **Palette extraction** by clustering (k-means or k-medoids, 8–20 colours), sometimes with skin tones and road grey
  filtered out first so the palette shows the memorable colours [A] (S42, S43).
- **Diversity scores** borrowed from ecology (Shannon, Pielou, Simpson) say how evenly a palette is spread
  [A] (S42).
- **Harmony distance:** the sum over all pixels of (hue distance to the nearest allowed wedge) x (saturation). Weak
  colours count less, because hue differences "between colors with low saturation are perceptually less noticeable"
  [A] (S44).
- A 2008 paper did this for animated films in particular (weighted colour histograms, main hues, colour richness,
  contrasts). I could not open it [B] (S45 x).

### 13.2 Published numbers

- From 173 film trailers (2016–2019): orange (30° ± 30°) and azure (210° ± 30°) lead in every genre. Green and magenta
  are rare. Median saturation runs from 14.8 % (documentary) to **28.3 % (animation and family, the highest)**. In
  animation and family 25.4 % of pixels are at least 50 % saturated. Median lightness runs from 7.3 % (horror) to
  23.7 % (comedy) [A] (S42). Trailers are dark and include titles, so do not copy the lightness numbers.
- From 29,000 trailers (1960–2019): westerns keep to muted earth tones in every decade [A] (S43). **Our world is the
  western's world: earth tones are the default, and that is exactly why the baseline is 85 % warm.**
- **I found no published hue-family shares for well-regarded animated films.** Nobody seems to have printed "film X is
  N % blue". The 60 % line in `qa_hue.py` is a house number [C]. It is a sensible one: the orange–azure finding says
  good-looking films nearly always carry two families.

### 13.3 What `qa_hue.py` should measure next [C]

1. Keep the six families (the split of the warm side into red, orange-brown and yellow-olive is useful for this
   channel). Also report **warm share, cool share and neutral share**.
2. **Weight each pixel by saturation x value** (S44's idea). A faint beige wall should not count like a red robe.
3. Count dropped pixels (grey, near-black) as **"neutral"** and report them, so a grey-blue night act is seen.
4. Report twice: all pixels, and **without skin-like pixels** (hue 15–35°, saturation 30–65 %, value 45–92 %). Faces
   must not be the reason a video fails or passes.
5. Read the acts from the video's colour script file and test each act and each pair of neighbours (section 9.2).
6. Write a **barcode strip** PNG (one column per half second) next to the report. It is the picture the owner can look
   at.
7. FAIL instead of WARN on the whole-video rules, and run inside `qa_all.py`.

## 14. Topic 12 — Phone screens

### 14.1 The facts

- sRGB assumes a screen white of 80 cd/m², a dim room (64 lux when the picture is made, 200 lux typical viewing) and
  1–5 % stray light [A] (S30). A phone in use breaks every one of these.
- Light levels: homes 100–500 lux. Bright indoor 500–1,500. Outdoor shade or overcast 1,500–5,000. Full daylight out
  of the sun 10,000–25,000. Direct sun 75,000–120,000 [B] (S54), in line with [A] (S19).
- Phone screens reflect about 4.4–7 % of the light that falls on them. Older or protected screens reflect 10–15 %
  [A] (S54).
- **The reflected room light becomes the screen's black.** At only 300 lux the reflection is already brighter than the
  screen's own black. At 20,000 lux pictures are "barely visible" [A] (S54). Early phones tested under
  simulated sunlight kept a contrast of only about 2 : 1, described as washed out [B] (S55 s).
- Phone whites: about 500–1,000 cd/m² for normal content at full brightness on recent phones, more in a short
  high-brightness mode in sunlight [B] (S63 s). Indoors, auto-brightness runs the screen far lower. I found no figure
  for that. I assume 200 cd/m² [C].
- A famous case: a very dark TV battle episode drew mass complaints that nothing could be seen. Its cinematographer
  answered that it was meant for a dark room and not for a phone, and blamed streaming compression for crushing the
  darks [B] (S56 s). For us the lesson is the reverse: our viewers ARE on phones in lit rooms.

### 14.2 What survives (computed [B]; reflection 4.5 %, reflected light = lux x 0.045 / 3.14)

**The lowest grey code that still stands 3 : 1 above pure black:**

| Where | Lux | Reflected | Screen at 200 cd/m² | at 500 | at 1,000 |
|---|---|---|---|---|---|
| The sRGB ideal | 64 | 0.9 cd/m² | 24 | 12 | 6 |
| Living room | 200 | 2.9 | 47 | 28 | 17 |
| Bright room, by a window | 500 | 7.2 | 76 | 47 | 32 |
| Very bright indoor, bus, shop | 1,000 | 14 | 106 | 68 | 47 |
| Outdoor shade | 5,000 | 72 | 220 | 146 | 106 |
| Daylight, out of the sun | 20,000 | 287 | none | none | 199 |

**Contrast between two greys on a 500 cd/m² screen:**

| Pair of codes (light, dark) | Dark room | 200 lux | 1,000 lux | 5,000 lux |
|---|---|---|---|---|
| 40 on 10 | 7.0 : 1 | 3.1 | 1.6 | 1.1 |
| 60 on 20 | 6.5 | 4.0 | 2.1 | 1.3 |
| 90 on 30 | 7.9 | 5.8 | 3.1 | 1.6 |
| 128 on 40 | 10.2 | 8.2 | 4.9 | 2.2 |
| 160 on 60 | 7.8 | 7.0 | 5.1 | 2.6 |
| 200 on 80 | 7.2 | 6.8 | 5.6 | 3.2 |

**Why dark scenes fail:** a pair that is a strong 7 : 1 in the edit room ("40 on 10") is a flat 1.6 : 1 on a bus.
Everything below about code 50 becomes one black. The same 7 : 1 placed higher ("200 on 80") is still 5.6 : 1.
**Contrast must live in the upper half of the range.**

### 14.3 Safe darkness floors for a Short [C], from 14.2

1. **The focal subject's lit side is never below code 110** (value 43), also at night. Aim for 150 or more.
2. **Every shot has something bright:** the brightest 5 % of the frame is at or above code 150.
3. **Story detail never lives only below code 60.** Darks may be dark, but nothing the viewer must see is down there.
4. **Not black for long:** no more than half the frame below code 30 for more than 3 seconds.
5. **The 1,000-lux test:** add 14 cd/m² of grey to a still (on a 500 cd/m² scale) and measure again. The focal subject
   must still stand 2 : 1 over its background.
6. Frames 0–60 keep the existing hook rule (mean brightness ≥ 55, range ≥ 120).
7. "Night" is made with blue, low saturation, lost texture and a dark SKY, not with a dark face (section 8.4).
8. Streaming compression may band and block dark gradients. I could not verify how badly [C]. The 3.5 % grain already
   in `SceneWrapper` helps hide banding. Keep it on in dark scenes.

---

# PART 3 — WHAT TO DO WITH IT

## 15. What the repo already does, and where it disagrees with the research

Nothing here was changed. This is a list for the builder.

### 15.1 Where the repo already agrees (keep these)

| # | What | Why it is right |
|---|---|---|
| 1 | `PAINTED_PRESETS` shadow values 0.42–0.54 for the SETS. | That is 2.0–2.75 stops. Measured sun against shade is 2.5–3 stops (4.2). |
| 2 | `skyColours()` sun colours (`#FF8912` on the horizon, `#FFC489` golden, `#FFECE0` high) and shade `#B5CDFF`. | They match the Kelvin table to within a few codes (5.1). |
| 3 | Night key `#AFC4FF`. Moon shadows deep blue, never black. | It sits between the average and the bluest of the measured night paintings (5.1). |
| 4 | Lamp colours `#F2A54B` / `#FFB45E` rather than the true `#FF8400`. | A true flame colour would break the skin limits and clip blue to zero (5.1, 8.1). |
| 5 | `Shade` (hue-neutral darkness) and `Glow` behind people; the form light multiplies brightness only. | The research backs "brightness yes, hue no" on skin (8.3). |
| 6 | `Lens.ts` depth-of-field formula, 36 mm = frame height, blur factor 0.24. | Same formula as (S28); 0.24 is the disc-to-Gaussian factor (11.1). |
| 7 | `Air.ts` haze law. | It is the standard law; it works indoors too with a shorter range (12.1). |
| 8 | `ContactAO` 0.42 at 1.55 x the footprint; `contactShadowFor(lift)`. | Matches the "pool" in 6.5. |
| 9 | `shadowLength` = 1 / tan; point-light shadows by similar triangles. | Exact (6.1). |
| 10 | `GodRays holyHead` guard; `qa_skin_grade.py` limits. | Section 20. |
| 11 | `GradeArc`. | It is the right carrier for the last 10 % of a colour script (9.2). |

### 15.2 Where the repo disagrees with the research

| # | Place | What it does | What the research says | Size of the problem |
|---|---|---|---|---|
| a | `CharacterRig formDepth` 0.3 and `ProBody cel` 0.18 | A figure's shadow side is x 0.70 (1.1 stops) or x 0.82 (0.6 stop). And `formLight` is OFF by default. | In sun the set's shadows are x 0.42–0.54 (2–2.75 stops). A figure should be x 0.45–0.53 in sun, x 0.62 in haze, no side at all under cloud (4.3). | **The biggest one.** Figures are lit for a cloudy day while standing in sunlit sets. Or not lit at all. |
| b | `CharacterRig rim` | ON by default for every light, on the edge that FACES the light. | A rim comes from a light BEHIND the figure and is absent under overcast and flat front light (7.1, 7.2). | High. A rim under cloud or from the front reads as a sticker edge. |
| c | `CharacterRig formLight` | Lights the whole silhouette as one lump. | One designed shape per body part (3.1). `ProBody` does this but no video uses it. | High. |
| d | Four light descriptions (section 2) | Not tied together. | Figure and set must share one light (3.3). | High. It is the cause of a, b and f. |
| e | Lamp light: `PAINTED_PRESETS.lamp` is directional; `LightPool` is "gone within r metres"; `shadowFor` point fade is 520 / distance. | No inverse-square. Figures do not get brighter near a lamp. | Light falls with distance squared: −2 stops from 0.5 m to 1 m, −4 to 2 m (5.3). | High for interiors. |
| f | 2D scenes: an ellipse under the feet. 3D sets: `CharacterShadow` is a soft blob. | No figure-shaped cast shadow anywhere by default. | A cast shadow with the right length, direction and softening edge is half of "standing in the light" (6.1–6.3). | High. |
| g | `AtmosphericLighting CastShadow` | One blur for the whole shadow. Sun shadow length capped at 4 x. Side and depth typed by hand. | Blur grows from feet to tip (6.3). Real length is 5.7 x at 10° and 11 x at 5°. Direction comes from the compass (6.1). | Medium. The 4 x cap is a fair staging choice: say so in the code. |
| h | `foreshorten` default 0.38 | One number for every shot. | It is camera height / distance: 0.85 at 2 m, 0.27 at 6 m (6.2). | Medium. |
| i | `LIGHT_PRESETS.harshNoon` shadow opacity 0.72 | Shadow = x 0.28 = about 4 stops. | Sun against shade is 2.5–3 stops: x 0.39–0.45, so opacity 0.55–0.61 (4.2). | Low. Too black. |
| j | `qa_hue.py` | WARN only. Not in `qa_all.py`. Counts pixels, not colour strength. Skin and sand share a family. Drops grey-blue night pixels. | See 13.3. | High for the colour arc. |
| k | `PRO_GRADES` and `GRADES` | Mild tints of the whole picture. No palette data per act. | A grade cannot make a palette (9.2). Acts need different hours, places and costume colours. | High. This is why "colour arc = 0". |
| l | `SceneWrapper focus` | 4.5 px per plane, cap 6 px. | Blur depends on lens and distance: nearly none in wide shots, 8–34 px in close-ups (11.2). | Medium. |
| m | `Particles` default null; `Air.ts` has no indoor preset. | No air by default. | A little haze by depth is always there (12.1). | Medium. |
| n | painted-light skill: "bloom on the top 5 %", "shadow +10–20 % saturation", "hue shift 20–40°". | Stated as rules. | No source found for any of the three. Multiply already keeps saturation (4.3). | Low. Mark them as house taste in the skill. |
| o | Skin limits (hue 5°, saturation 10) against "lamp-lit" and "night" presets | Unknown whether figure light, lamp tints and night looks keep to them: `qa_skin_grade.py` only tests grades. | A real lamp tint breaks the saturation limit at a quarter strength (8.1). | Medium. Needs the test in 17. |
| p | No phone test anywhere except the hook rule. | — | Dark-on-dark detail is lost in any lit room (14.2). | Medium. |

## 16. Proposed build plan (small pieces, each with its file)

Everything is opt-in. Defaults stay pixel-identical (`qa_golden.mjs` must still pass). Suggested new folder:
`src/engine/light/`. Order matters: 1–3 are data and maths, 4–8 put light on figures, 9–12 are the colour arc, 13–15
are lens and air, 16–18 tie it together.

1. **`src/engine/light/stops.ts`** — the small maths: `stopsToMult`, `multToStops`, `kelvinToHex` (table of 5.1),
   `inverseSquare(d)`, `halfStops(d)` (5.3), `penumbraPx` (6.3), `foreshortenAt(camHeight, d)` (6.2).
2. **`src/engine/light/LightTypes.ts`** — the table of 4.3 as data: `LIGHT_TYPES` (sun, golden, hazy, overcast,
   window, lamp, fire, moon, dusk) with gap in stops, colours, edge softness, cast-shadow style, `rimAllowed`.
3. **`src/engine/light/SceneLight.ts`** — ONE description of the scene's light: kind, compass direction and height (or
   a position in metres for a lamp), colour, shadow tint, air. Adapters so the four existing systems READ it:
   `fromSun(sunAt, skyColours)`, `fromPainted(preset)`, `fromHeroSet(def, hour)`, and `toSceneWrapperLight()`,
   `toLightRig()`, `toPaintedRig()`. One React context `<OneLight>`.
4. **`src/engine/light/FigureLight.tsx`** — the figure's passes of 3.2 driven by `<OneLight>`: a shadow shape per body
   part (build on `ProBody`), strength from the light type, shadow tint on clothes only, warm terminator, occlusion,
   bounce. Prop on `CharacterRig` / `LampRig`: `lit` (off by default).
5. **`src/engine/light/SkinSafe.ts`** — one function every pass calls for skin regions: brightness only, plus at most
   the quarter tint of 8.1. Holy figures: always the strict limits.
6. **`src/engine/light/Rim.tsx`** — the rim gate of 7.2 (kind and angle), width rules of 7.3, broken not closed, no
   ring round a head.
7. **`src/engine/light/CastShadow2.tsx`** — a figure-shaped cast shadow: direction from light and camera heading,
   length 1 / tan (with a named staging cap), foreshortening from camera height and distance, blur growing from feet
   to tip, wall-climb for lamps (6.1), darkness from the light type, never over skin of another figure without the
   skin guard. A version for the 3D floor replaces the blob in `Stylized3DEnvironment` when `lit` is on.
8. **`src/engine/light/LampLight.ts`** — lamps as real small lights: `lampExposure(distanceM)` (half-stops rule),
   the lit side faces the flame, big soft swaying wall shadows (6.4), flicker shared with `lampFlicker`. An option on
   `LightPool`: `falloff: 'inverseSquare'`.
9. **`src/engine/light/ColourScript.ts`** — the data format: acts with from / to, a name, the hour and light kind, a
   palette (dominant, second, accent, each with a family), a value key, a saturation target, the held-back colour, a
   grade. `checkColourScript()` runs the rules of 9.2 on the PLAN before anything is drawn. One file per video:
   `docs/<video>/colour_script.json`.
10. **`src/engine/light/ColourScriptStrip.tsx`** + QA comp `ColourScriptSheet` — draws the plan as a strip of swatches
    under the script lines, so the owner can see the arc before a scene exists.
11. **`tools/qa_hue.py` version 2** — section 13.3 (weights, neutral share, skin-free report, acts from the colour
    script, barcode strip PNG, FAIL). Then wire it into **`tools/qa_all.py`** (FULL and FINAL).
12. **`tools/qa_colour_script.py`** — compares the measured strip of a draft with the plan: did each act come out in
    its planned family and key?
13. **Lens focus:** wire `Lens.ts dofBlurPx` into `SceneWrapper` (`lens={{mm, fStop, focusM}}` and a `depthM` per
    layer and per `CharacterRig`), with the caps of 11.2 and "the speaking face is sharp".
14. **`src/engine/nature/Air.ts`** — add indoor presets (`cleanRoom`, `lampRoom`, `dustyRoom`, `incense`) and a small
    `<Atmosphere>` wrapper: haze by layer depth, a beam only when the camera faces the opening, motes only in the beam.
15. **`src/engine/light/NightLook.ts`** — the nine-step night recipe of 8.4 as one helper for sets and costumes.
16. **`tools/qa_light.py`** (or new tests inside `qa_values.py`) — the picture tests of section 17 that need a still:
    figure-against-set shading, focal contrast 3 : 1, phone floor, haze by depth, halo guard.
17. **`tools/qa_skin_grade.py`** — extend it to run every light type, lamp distance and night look through `SkinSafe`
    on the 11 skin colours.
18. **QA comp `LightColourTest`** (the three shots of section 18, before and after) and, after the owner's yes, the
    new switches in `src/engine/Lampstand.tsx` (`LAMPSTAND_PENDING` first).

## 17. Self-tests (20). Each is a rule a script can check, with its pass number.

Tests 1–9 can run on the solved rig data from `probe_scene.mjs` plus the scene's light. Tests 10–12 run on the plan and
the draft video. Tests 13–19 run on stills. All thresholds are starting numbers [C].

| # | Test | Rule | Pass |
|---|---|---|---|
| 1 | One light | Every lit figure in a shot uses the same light as the set. | Key direction of each figure within 10° of the scene light's screen direction. 0 figures with a private light. |
| 2 | Shading matches the light type | The figure's shadow multiplier equals the table of 4.3 for the scene's light. | Within ± 0.08 of the target (sun 0.45–0.53). Overcast and dusk: no side shadow (≥ 0.90). |
| 3 | Figure matches set | Shadow multiplier on the figure against the set's own shadow value. | They differ by ≤ 0.6 stop. |
| 4 | Skin is safe | For 11 skin colours x every light type x lamp distances 0.3–4 m x the night look: lit skin against flat skin. | Hue shift ≤ 5°, saturation shift ≤ 10 points. Holy figures: 0 exceptions. |
| 5 | Rim gate | A rim is drawn only when the light kind allows it and the light is behind the figure. | Rim width = 0 for overcast, dusk and φ < 100°. |
| 6 | Rim size | Width against the figure. Never a closed ring. | ≤ 2 % of figure width in full-body shots, ≤ 8 px unless a close-up; covers ≤ 70 % of the outline. |
| 7 | Cast shadow direction and length | Drawn against light direction + 180° − camera heading, and height / tan(light height). | Direction within 10°. Length within 10 % (up to the named cap). |
| 8 | Cast shadow softness | Blur at the tip against blur at the feet. | Tip ≥ feet. Sun: tip blur within ± 30 % of 6.3. Overcast and dusk: no cast shadow drawn. |
| 9 | Lamp falloff | Brightness of lit things against their distance from the lamp. | Always falling. At twice the distance ≤ 0.80 x (the half-stops rule gives 0.73). |
| 10 | A colour script exists and its plan passes | `checkColourScript()` on `docs/<video>/colour_script.json`. | ≥ 3 acts. Every pair of neighbours differs (rule 2 of 9.2). Accent ≤ 10 %. A held-back colour is named. |
| 11 | Hue shares, whole video | `qa_hue.py` v2, weighted, skin-free. | No family > 60 % (FAIL). Warm families ≤ 75 %. At least one act with ≥ 25 % cool or neutral-dark. |
| 12 | Hue and saturation arc, measured | Per act, from the draft. | Each act's dominant family = the planned one. No act > 70 % one family. Peak act median saturation ≥ 10 points over the calmest act. Value key of neighbours as planned (± 8). |
| 13 | Value masses | Blur 2 % of width, 4 grey levels. | ≥ 3 levels each ≥ 8 % of the frame. 5–95 % range ≥ 70 codes (existing rule). |
| 14 | Focal contrast | Face or figure against a ring of background round it. | Luminance ratio ≥ 3 : 1, OR saturation gap ≥ 25 points, OR hue gap ≥ 60° with both ≥ 30 % saturated. |
| 15 | Contact shadow | Under every standing figure whose feet show. | A dark core within 0.25 m of the feet, ≥ 15 codes darker than the floor round it. |
| 16 | Phone floor | The rules of 14.3 on every key still. | Focal lit side ≥ code 110. Top 5 % of the frame ≥ 150. With the 1,000-lux veil the focal contrast is still ≥ 2 : 1. Not more than half the frame under code 30 for over 3 s. |
| 17 | Lens blur | Each layer's blur against `Lens.ts`. | Within ± 20 % of min(cap, disc / 4). Plane in focus ≤ 0.5 px. Speaking face 0 px. Frame height at subject ≥ 4 m: every layer ≤ 1.5 px. |
| 18 | Air | Contrast (5–95 % range) of the far layer against the near layer when the set is ≥ 8 m deep. | Far ≤ 0.92 x near. Far darks ≥ near darks + 4 codes. |
| 19 | Bloom and halo guard | Area above the bloom threshold. Any bright round shape centred on a holy head. | Bloom ≤ 6 % of the frame. 0 round glows, discs or rings whose centre lies within 0.6 head-widths of a holy head's centre. |
| 20 | Nothing old changed | `GL=angle node tools/qa_golden.mjs`. | PASS (run by the builder, never while another render runs). |

Night shots add: set saturation ≤ 0.7 x its day value; median set hue 200–260°; skin hue within 5° of its day hue; the
brightest warm lamp or window ≥ 2 x the set's median brightness.

## 18. Brief for "three real shots, before and after"

Purpose: prove on real places that the figure now stands IN the light. Each shot is rendered twice from the same code:
**before** = today's `LampRig` defaults, **after** = `lit` + `<OneLight>` + cast shadow + lens + air. Side by side in one
comp (`LightColourTest`, pages 0–2), plus the measurements. The builder renders them. I rendered nothing.

Common rules: use the hero sets and their saved angles. Two or three people from `castPerson` plus, in ONE shot, a holy
figure to prove the reverence guard. Full-size stills at 1080 x 1920. Run tests 1–9 and 13–19 on each "after".

### Shot 1 — Lamp-lit interior: `heroSet('upperRoom')`, hour `lamp`

- **Staging:** one Herodian lamp on a stand about 0.9 m high. Person A 0.5 m from the flame, three-quarter to camera.
  Person B 1.5 m from it. Person C 3 m away, near the wall. Medium-wide angle, camera about 1.4 m high, 35 mm.
- **Before (expected):** all three equally bright; a round blob under each; a rim on each from a fixed angle; a painted
  light pool that touches no one.
- **After must show:** A's lit side faces the flame, shadow side x 0.3–0.4. B is about x 0.6 of A. C is about x 0.45 of
  A (half-stops). A's body shadow is large on the far wall and sways slightly with the flame. Floor shadows run AWAY
  from the lamp. No rim on anyone unless the lamp is behind them. Walls fall off to deep warm brown, then to a cooler
  grey-brown in the far corners (5.3, point 3). The flame has a small glow. Skin on all three passes test 4.
- **Phone:** A's face ≥ code 150, C's face ≥ 110. If C fails, add a second lamp near C. Do not lift the whole room.
- **Measure:** tests 2, 4, 5, 7, 9, 14, 16, 18.

### Shot 2 — Midday exterior: `heroSet('templeCourts')` or `heroSet('cityStreet')`, hour `noon`

- **Staging:** sun about 60–70° high from screen left (take it from `sunAt` for the month, do not type it). Two people
  in the sun, one in the shade of a porch or wall. Christ may be the central figure here (holy guard). Wide to
  full-body, camera 1.6 m, 35–50 mm.
- **Before (expected):** flat figures on a strongly lit set; blob shadows; the shaded person as bright as the others.
- **After must show:** short crisp cast shadows (0.3–0.6 x body height) all pointing the same way as the set's own
  shadows. Shadow sides at x 0.45–0.53 with a cool tint on CLOTHES only. Warm bounce from the paving in the lower
  shadow areas. The person in shade has no side shadow, a contact dark only, and is 2–2.5 stops under the sunlit
  people, with the cool sky tint on clothes. No rim (the sun is high and in front). Almost no lens blur (11.2). A
  little haze on the far porch.
- **Colour:** the frame must not be all sand. Shade and sky give the cool half: aim for ≥ 25 % cool or neutral pixels.
- **Measure:** tests 1, 2, 3, 5, 7, 8, 11 (on this still), 13, 14, 17, 18, 19.

### Shot 3 — Night exterior: `heroSet('galileeShore')` or the garden tomb, hour `night`

- **Staging:** full moon behind and to one side of the figures (φ about 130°), about 35–40° high. Two people. One
  small fire or lamp as a warm practical light, 2 m from the nearer person. Full-body, camera 1.6 m, 50 mm.
- **Before (expected):** a blue set with day-bright, day-coloured figures and a warm rim from the default light.
- **After must show:** the night recipe of 8.4 on set and costumes (darker, greyer, bluer, reds turned plum, texture
  quiet). A thin cool moon rim on the moon side of head and shoulders, broken, not a ring. Long soft moon shadows,
  simple in shape. The nearer person's fire side is warm (clothes) and brighter; skin brightness only. The fire has a
  glow and its light dies within about 3 m. Faces are the warmest and nearly the brightest things: ≥ code 110, the
  fire-lit one ≥ 150. The sky is dark blue with stars, not black.
- **Measure:** the night additions to section 17, and tests 4, 5, 6, 9, 14, 16, 19.

For each shot, deliver: the before and after stills, a 4-level squint version of each, the measured numbers in a
small table, and one line on anything that passed the numbers but looks wrong.

## 19. The 20-point by-eye checklist for light and colour on a finished frame

Look at the frame at full size, then at phone size, then squinted.

1. **Where is the light?** Can you point to it in one second? Is there only one?
2. **Do the figure's shadows fall the same way as the set's shadows?**
3. **Is the figure as contrasty as the set?** Not flatter, not harsher.
4. **Is each shadow on the figure one clean designed shape per body part** (not a stripe down the middle, not a smear)?
5. **Is there a cast shadow, shaped like the figure, pointing away from the light, the right length for the hour?**
6. **Is the cast shadow sharp at the feet and softer toward its far end?**
7. **Is there a small dark where the feet (or knees, or a seated body) touch the ground?** No floating.
8. **Is the rim only there when a light is behind the figure?** Is it thin, broken, in the light's colour?
9. **Skin: is every face still its own skin colour?** Compare with the character's sheet. Not orange, not grey, not blue.
10. **Do faces near the lamp look brighter than faces far from it?**
11. **Are the shadows coloured on sets and clothes** (cool under the sun, deep blue at night), and never pure black?
12. **Is there bounce light from the floor in the lower shadow areas, and is it weaker than the lit side?**
13. **Squint: are there three or four big value shapes?** Does the main figure pop out of them?
14. **Is the place of highest contrast the place the viewer should look?**
15. **Count the colour families: is there a second one?** Could you name the dominant, the second and the accent?
16. **Does this frame's colour differ from the act before it, in the way the script planned?**
17. **Is the most saturated thing on screen the thing that matters?** Is the background calmer than the figure?
18. **Is the blur honest?** None in wide shots, some in close-ups, the speaking face sharp, near things blurred first.
19. **Is there air?** Do far things have a little less contrast than near things? Are beams only there when you look
    toward the light?
20. **Phone and reverence:** at arm's length in a lit room, can you still read the face? And is there no ring, disc or
    round glow behind any holy head?

## 20. Reverence limits that touch light

These win over every preset and every test above.

1. **No halo, nimbus, ring, disc or circular glow centred behind any holy figure's head.** Not painted, and not made
   by accident: a sun or moon disc, a lamp, a round window, an arch, a bloom or a rim that closes into a ring all count.
   Move the light or the figure. (`GodRays holyHead` already pushes a ray source at least 380 px above a head.)
2. **Divine light is broad:** rays from above or behind the WHOLE figure, or a soft bloom behind the whole figure,
   never a spot on the head. Sunbeams are "often associated with heavenly glory" (S14), so save them for it.
3. **Skin never shifts colour under scene light.** Brightness only; hue within about 5°, saturation within about 10
   points. Holy figures get no exceptions, in any light, including fire and night.
4. **Christ, the Theotokos, saints and angels are never lit from below** (the uncanny "campfire" face) and never
   reduced to a dark silhouette with a hidden face in a moment of blessing or teaching. A silhouette is for distance
   or for sorrow (the cross against the sky).
5. **Christ is identified by design, light and placement** (light from behind or above, central, low angle). Radiant
   white and gold are allowed at the Resurrection and the Transfiguration, as broad light.
6. **Gold and white light are held back** for God's acts (9.3). Ordinary scenes do not glow gold.
7. **Darkness is hue-neutral over people** (`Shade`). Warm glows go BEHIND people (`Glow`). Evil is shown by shadow and
   darkness, never gore.
8. **The darkness at noon** (Luke 23:44–45) is a darkened midday sky with form in the clouds, back light and rim. It
   is not night: no stars, no moon, no grey filter.
9. **No eye sparkle effects on Christ** beyond what the owner approved. The "eye light" pass of 3.2 adds nothing new.
10. **A rim on a holy figure runs along shoulders and the top of the head only as an open line.** Test 19 checks for
    closed round shapes.
11. **The night recipe keeps holy faces readable.** The phone floor (code 110) applies to them first.
12. **Colour meanings are used, never narrated** as fact (9.3). Red and blue on Christ's clothes follow His design
    sheet, not a colour script.

## 21. Unverified claims

Everything here is in the file as [C], or was left out. Do not narrate any of it as fact.

1. **A Klaus pass named "kick".** Not found in any source. Treated as the rim.
2. **The order and strength of the Klaus passes.** Not published. Table 3.2 is my estimate.
3. **Gurney's own number for the sunlight value gap.** Not found. I used light measurements (4.2) instead.
4. **Gurney's book "Color and Light"** (chapters on light and form, light from below, edge lighting, frontal lighting,
   atmospheric effects) and **Loomis's "Creative Illustration"** were cited from memory, not opened.
5. **The shadow-side gap on a standing figure** (2–2.5 stops in sun) is my estimate from the open-shade measurement.
6. **Gaps for hazy sun, window light, lamp, fire and moon** in table 4.3: estimates.
7. **The terminator widths** (3–6 %, 8–15 %, 15–30 %): estimates.
8. **"Shadows are more saturated than lights"** (painted-light skill): no source. Multiply keeps saturation equal.
9. **Whether overcast light shows more colour or less:** teachers disagree. Not used.
10. **Colour temperature of a torch or wood fire** (1,700–2,000 K): estimate. Only "match flame 1,700 K" and "candle
    1,850 K" are sourced.
11. **Moonlight at about 4,100 K:** widely repeated, no primary source found.
12. **The Kelvin-to-sRGB hex values** come from a curve fit quoted from memory (the page refused to open). A blackbody
    table quoted elsewhere gives 1,900 K as about (255, 147, 41): 15 codes greener and 41 bluer than this fit. So every
    hex in 5.1 is approximate, most of all below 2,500 K.
13. **The brightness of a first-century olive-oil lamp** (0.5–1 candela): estimate. No measurement found. The
    replica-lamp lux readings (S35) contradict each other. The efficiency figures (S34) were read in a summary.
14. **Flame width of 1–2 cm** for the lamp penumbra table: estimate.
15. **The "half-stops" lamp rule:** my invention for the phone. Not from any source.
16. **Contact-shadow sizes and darkness in 2D:** no published rule found. Estimates.
17. **Rim width, brightness and the 100° gate:** no published numbers found. Estimates.
18. **Skin tolerance in degrees:** no published figure found. The 5° / 10-point limits are house numbers. The studies
    on skin tolerance and preferred skin were seen in search summaries only.
19. **The skin colour used for table 8.1** (`#C68E63`) is one typical value. Other skins will shift a little differently.
20. **Pixar details** (pastel strips for Toy Story, digital scripts for The Incredibles) and the **Wolfwalkers quote**
    were seen in search summaries. A claim that Finding Nemo mutes its colours on darker beats was seen without a
    usable source and is not in the file.
21. **Bacher's rules** are quotes at second hand from a blog about his book. **Block's rule** is at second hand too.
22. **Icon colour meanings** differ between sources. The cross-cultural colour–emotion study was seen in a summary.
23. **All numbers in the rules of 9.2, the tests of 10.3 and the tests of section 17:** starting numbers of mine.
24. **No published hue-family shares for well-regarded animated films were found.** The 60 % line is a house number.
25. **The disc-to-Gaussian factor (1/4)** is from equal spread; "looks alike" is a judgement.
26. **Indoor visual ranges** (500 m, 250 m, 120 m...) are estimates. The law is sourced; the rooms are not.
27. **"Bloom on the top 5 %"** and the **light-wrap numbers:** house numbers, no source.
28. **Phone numbers:** indoor auto-brightness of 200 cd/m² is assumed. Modern screens' reflectance is taken as 4.5 %
    from older measurements. The reflected-light formula treats the screen as a matt surface, which is a
    simplification (real screens also mirror bright things). The floors of 14.3 are mine.
29. **How badly streaming compression damages dark gradients:** not verified.
30. **Repo facts** were read from the files on 2026-12-19 and not run. If a number in section 1 or 15 is off, the
    file wins.

## 22. Sources

"(s)" = seen in a search summary only. "(x)" = the page refused to open; cited for existence only.

**The 2D film with designed light**

- S1. befores & afters, "Here's what made the 2D animation in 'Klaus' look '3D'" — https://beforesandafters.com/2019/11/14/heres-what-made-the-2d-animation-in-klaus-look-3d/
- S2. Cartoon Brew, "How 'Klaus' draws on centuries-old artistic principles to push 2D animation forward" — https://cartoonbrew.com/feature-film/how-klaus-draws-on-centuries-old-artistic-principles-to-push-2d-animation-forward-182325.html
- S3. ACM SIGGRAPH blog, interview on the film's lighting — https://blog.siggraph.org/?p=8714
- S4. 3DVF, "Klaus : les coulisses d'un film d'animation hors du commun" — https://3dvf.com/redaction/klaus-les-coulisses-dun-film-danimation-hors-du-commun/2/
- S5. TVPaint community forum thread (anecdote only) — https://www.tvpaint.com/forum/viewtopic.php?p=117251

**Painting light (James Gurney)**

- S6. "Light and Form, Part 1" — https://gurneyjourney.blogspot.com/2010/02/light-and-form-part-1_15.html
- S7. "Light and Form, Part 2" — https://gurneyjourney.blogspot.com/2010/02/light-and-form-part-2.html
- S8. "Complementary Shadows" — https://gurneyjourney.blogspot.com/2014/09/complementary-shadows.html
- S9. "Golden Hour" — https://gurneyjourney.blogspot.com/2008/01/golden-hour.html
- S10. "Induced Color" — https://gurneyjourney.blogspot.com/2008/05/induced-color.html
- S11. "White Delivery Van" (overcast light) — https://gurneyjourney.blogspot.com/2018/05/white-delivery-van.html
- S12. Artists Network, excerpt from "Color and Light" — https://artistsnetwork.com/art-techniques/color-mixing/painting-essentials-color-light-from-james-gurney
- S13. "Relative Color Temperature on Skin Tones" — https://gurneyjourney.blogspot.com/2017/07/relative-color-temperature-on-skin-tones.html
- S14. "Sunbeams" — https://gurneyjourney.blogspot.com/2008/05/sunbeams.html
- S15. Blog archive, January 2008 (moonlight posts) — https://gurneyjourney.blogspot.com/2008/01/
- S16. phys.org, "Why does moonlight look blue?" (Khan and Pattanaik) — https://phys.org/news78681683.html
- S17. "Color Wheel Masking Basics" — https://gurneyjourney.blogspot.com/2022/05/color-wheel-masking-basics.html
- S18. James Gurney, "Color and Light: A Guide for the Realist Painter" (2010), chapters 2, 3, 9, 10. Book, not opened.

**Light, the eye and photography**

- S19. Wikipedia, "Daylight" — https://en.wikipedia.org/wiki/Daylight
- S20. Wikipedia, "Color temperature" — https://en.wikipedia.org/wiki/Color_temperature
- S21. Wikipedia, "Exposure value" — https://en.wikipedia.org/wiki/Exposure_value
- S22. Wikipedia, "Moonlight" (s) — https://en.wikipedia.org/wiki/Moonlight
- S23. Wikipedia, "Purkinje effect" — https://en.wikipedia.org/wiki/Purkinje_effect
- S24. Wikipedia, "Mesopic vision" — https://en.wikipedia.org/wiki/Mesopic_vision
- S25. Wikipedia, "Candela" — https://en.wikipedia.org/wiki/Candela
- S26. Wikipedia, "Angular diameter" — https://en.wikipedia.org/wiki/Angular_diameter
- S27. Wikipedia, "Three-point lighting" — https://en.wikipedia.org/wiki/Three-point_lighting
- S28. Wikipedia, "Circle of confusion" — https://en.wikipedia.org/wiki/Circle_of_confusion
- S29. Wikipedia, "Day for night" — https://en.wikipedia.org/wiki/Day_for_night
- S30. Wikipedia, "sRGB" — https://en.wikipedia.org/wiki/SRGB
- S31. Jensen, Premoze, Shirley, Thompson, Ferwerda, Stark, "Night Rendering", University of Utah technical report UUCS-00-016 — https://users.cs.utah.edu/docs/techreports/2000/pdf/UUCS-00-016.pdf
- S32. Thompson, Shirley, Ferwerda, "A Spatial Post-Processing Algorithm for Images of Night Scenes", Journal of Graphics Tools 7(1), 2002 (s) — https://informahealthcare.com/doi/abs/10.1080/10867651.2002.10487550
- S33. Tanner Helland, "How to Convert Temperature (K) to RGB" (x; formula used from memory) — https://tannerhelland.com/2012/09/18/convert-temperature-rgb-algorithm-code.html
- S34. William Nordhaus, "Do Real-Output and Real-Wage Measures Capture Reality? The History of Lighting Suggests Not" (x) — https://www.nber.org/system/files/chapters/c6064/c6064.pdf ; figures read in the summary at https://humanprogress.org/trends/lighting-costs-near-nothing-now/
- S35. A. Vaiman, "Experiment with Kindling Oil Lamps", EXARC Journal 2020/3 — https://exarc.net/ark:/88735/10527
- S36. Chapter on the flame of a replica clay oil lamp, in "Luce in contesto" (Heidelberg Propylaeum, 2021) (x) — https://books.ub.uni-heidelberg.de/propylaeum/catalog/view/1449/3090/132612
- S37. American Cinematographer, "Revisiting and Updating the Inverse Square Law" — https://theasc.com/article/revisiting-and-updating-inverse-square-law/
- S38. PremiumBeat, "Why do we color grade moonlight blue?" (s) — https://www.premiumbeat.com/blog/why-color-grade-moonlight-blue/

**Colour scripts and measuring colour**

- S39. TED Ideas, "How color helps a movie tell its story" (a Pixar director of photography) — https://www.ted.com/ideas/how-color-helps-a-movie-tell-its-story/
- S40. Hyperallergic, review of "The Art of Pixar" (s; paywalled) — https://hyperallergic.com/610771/the-art-of-pixar-chronicle-books/
- S41. StudioBinder, "What is a color script?" (s) — https://www.studiobinder.com/blog/what-is-a-color-script-definition/
- S42. Umanistica Digitale, study of colour in 173 film trailers (movie barcodes, hue, saturation, diversity) — https://umanisticadigitale.unibo.it/article/download/12468/13090?inline=1
- S43. University of Waterloo news, "Computer scientists paint a picture of six decades of movies" ("The Colour of Horror") — https://uwaterloo.ca/news/computer-scientists-paint-picture-six-decades-movies
- S44. Cohen-Or, Sorkine, Gal, Leyvand, Xu, "Color Harmonization", ACM SIGGRAPH 2006 — https://www.microsoft.com/en-us/research/wp-content/uploads/2006/07/harmonization.pdf
- S45. Ionescu, Coquin, Lambert, Buzuloiu, "A Fuzzy Color-Based Approach for Understanding Animated Movies Content in the Indexing Task", EURASIP Journal on Image and Video Processing, 2008 (x) — https://link.springer.com/article/10.1155/2008/849625
- S46. World of Level Design, "11 things I learned from Dream Worlds" (quotes from Hans Bacher's book) — https://worldofleveldesign.com/categories/game_environments_design/11-things-i-learned-from-dream-worlds.php
- S47. Interviews on Wolfwalkers' two palettes (s) — https://www.yahoo.com/entertainment/wolfwalkers-cartoon-saloon-experimented-wolfvision-193038120.html and https://lwlies.com/reviews/wolfwalkers
- S48. MediaSmarts, "Guiding the eye in visual media" (quotes Bruce Block, "The Visual Story") (s) — https://mediasmarts.ca/digital-media-literacy/general-information/visual-media/guiding-eye-visual-media

**Colour in Christian use**

- S49. Russian Icon, "Meaning of colors in Eastern Orthodox iconography" — https://russianicon.com/meaning-of-colors-in-eastern-orthodox-iconography
- S50. United States Conference of Catholic Bishops, "Understanding the Liturgical Colors" — https://www.usccb.org/prayer-and-worship/liturgical-year-and-calendar/understanding-the-liturgical-colors
- S51. Other pages on icon colours (s) — https://www.thecollector.com/orthodox-iconography/ and https://blog.obitel-minsk.com/blog/2017/08/a-few-notes-concerning-color-in
- S52. Jonauskaite and others, "Universal Patterns in Color-Emotion Associations Are Further Shaped by Linguistic and Geographic Proximity", Psychological Science 31(10), 2020 (s) — https://doi.org/10.1177/0956797620948810

**Screens, compositing, focus**

- S53. W3C, Web Content Accessibility Guidelines 2.2 (1.4.3, 1.4.6, 1.4.11) — https://www.w3.org/TR/WCAG22/
- S54. DisplayMate, "Smartphone Displays Under Bright Ambient Lighting Shoot-Out" — https://displaymate.com/Smartphone_Brightness_ShootOut_1.htm
- S55. GSMArena, sunlight legibility test (s) — https://m.gsmarena.com/gsmarena_labs_announces_sunlit_legibility_display_test-news-4105.php
- S56. Reports on a TV episode that viewers found too dark (s) — https://ibc.org/delivery/game-of-thrones-was-the-long-night-too-dark/3788.article
- S57. Foundry, Nuke reference guide, "LightWrap" — https://learn.foundry.com/nuke/content/reference_guide/draw_nodes/lightwrap.html
- S58. Epic Games, "Bloom in Unreal Engine" — https://dev.epicgames.com/documentation/en-us/unreal-engine/bloom-in-unreal-engine
- S59. Multiplane and depth-of-field pages of 2D software (s) — https://doc.tvpaint.com/docs/advanced-tools/multiplane-camera/overview , https://wiki.synfig.org/Multiplane_Camera , https://docs.toonboom.com/help/harmony-24/advanced/staging/about-multiplane.html
- S60. H. Zeng, "Preferred skin colour reproduction", PhD thesis, University of Leeds, 2011 (s) — https://etheses.whiterose.ac.uk/2090/
- S61. "Understanding Color Memory: A Study of Skin Tone Perception in Hue, Intensity, and Chroma", SMPTE Motion Imaging Journal 132(6), 2023 (s) — https://journal.smpte.org/periodicals/SMPTE%20Motion%20Imaging%20Journal/132/6/11/
- S62. Vectorscope skin-tone line (s) — https://docs.kdenlive.org/en/tips_and_tricks/scopes/vectorscope_i_and_q_lines.html and https://www.studiobinder.com/blog/what-is-a-vectorscope-definition/
- S63. Reports of measured phone screen brightness (s) — https://www.macrumors.com/2022/09/27/iphone-14-pro-max-best-smartphone-display/

**Books and this repo**

- S64. Andrew Loomis, "Creative Illustration" (1947), part on tone. Book, cited from memory.
- S65. Toon Boom articles on a Snoopy special and on Hilda, as recorded in `docs/research/ULTRA_2026-12/02_BENCHMARK.md` (its S33 and S34; not re-opened) — https://www.toonboom.com/?p=21880 and https://www.toonboom.com/mercury-filmworks-on-the-craft-and-magic-behind-hilda
- S66. Museum of Modern Art audio on Pixar colour scripts (x) — https://www.moma.org/audio/playlist/192/2575
- S67. This repo's own research: `docs/research/ULTRA_2026-12/20_NATURE_RESEARCH.md` sections 14 and 16 (sun, sky, light colour, air), `02_BENCHMARK.md` section A6, `01_BASELINE.md`.
- S68. Scripture: Matthew 17:2; Mark 15:17; Luke 23:44–45; John 1:5; 1 John 1:5.
