> **The Jonah toolkit, the old production format, period notes, the signature look, image generation, Blender rendering.** Verbatim from CLAUDE.md lines 1534 to 1644 as of 2026-12-24.
> Period notes, the image generation decision and the Blender rules are current. The toolkit and the production format are beaten by the build checklist.
<!-- verbatim text starts on the next line -->
# TOOLKIT THAT WORKED WELL (owner: "remember these changes for future videos", 2026-12-01)
Reuse these in every new video (all in `src/jonah/` unless noted):
- `Shot` camera (vector zoom/pan with eased keys) — push-ins, follow-the-action, detail zooms, tilt-up reveals.
- `Ship` (`JonahProps.tsx`): period merchant ship with a `water` prop that sinks half the hull under a tinted water layer.
- `GreatFish`: whale with `mouth` (opens wide), `rot` (point the nose along its path), `wink`, `spout` (blowhole), `tailSpeed`.
  Leaps follow a curved path and the body turns to face the direction of travel (`leapAt` in J2).
- `ChainAlong`, `ChainBit`, `Anchor`: realistic iron chains (alternating ring and edge-on links) that can snap and swing down.
- `Amphora` (clay jars), `WaveFront` (front sea surface, slightly see-through so things under water show faintly), splash helper.
- Hades/cave recipe (J4): far + near rock layers moving at different speeds, rim light on the edges facing the light,
  stalactites under jutting rock, drifting mist bands, rising embers + falling ash, a dull red glow from below.
- Life details: fish schools swimming the way they face, crabs walking sideways, starfish, gulls, wildflowers, small boats.
- Short hair (`hairStyle: 'short'`): natural hairline with ears showing; beard sideburns start on the cheeks.
- Step-by-step action beats, a light joke in happy moments (never on holy figures), and a full-size frame audit before rendering.

# STANDARD PRODUCTION FORMAT (use this for every new short)

1. **Script** — 6 short paragraphs, one idea each (about 10 s each), calm and credible, with sources. Owner approves the script.
2. **Voiceover** — owner records it in ElevenLabs (voice Marcus `C9fbwSpEaejywLWx722Z`, model Eleven v4) and uploads the MP3.
3. **Word timings** — `python3 tools/stt.py voice.mp3 src/data/NAME_words.json` (exact time of every word).
4. **Scene list** — one scene per paragraph; each scene's key image is placed on its words with `tl.at("phrase")`.
5. **Visuals** — either (a) the owner's AI clips (Google Flow etc.), cut to the paragraphs with small speed changes, or
   (b) scenes drawn in code (`src/ark/` is the model). Mix both when useful.
6. **Captions** — `PhraseCaptions` (hand-lettered phrases, top of screen, above faces).
7. **Check stills** at full size before the long render: look for haze, ripples, overlaps, captions over faces.
8. **Render** — `npx remotion render <Comp> out/x.mp4 --concurrency=4` (run in the background).
9. **Finish** — `tools/finish_video.sh out/x.mp4 final.mp4` (quiet music that ducks under the voice, high-quality encode,
   completeness check). NEVER send a video until this prints "OK ... is complete".
10. **YouTube** — title, description with references, 3–5 hashtags, pinned comment with sources.

## Picture-quality rules (owner complaint 2026-11-30: "hazy, ripples like water")
- NO wobble/"boil" displacement filter, NO paper-texture overlay, NO sepia/saturation tint, NO sky glow gradients.
  Lines must be crisp and straight. Only a very light edge vignette is allowed (`SoftVignette` in `src/ark/ArkCode.tsx`).
- Frames render at JPEG quality 95 (`remotion.config.ts`); final encode at CRF 18.
- Owner likes the cartoon animals and the animation style; keep them.
- Quiet ambient music (code-generated, `tools/make_music.py`) under the voice is approved; voice must stay clearly on top.
- Captions: never cover faces; hand-lettered phrases at top (≈150 px), size 92, max ~26 characters / 5 words per phrase.


# PERIOD ACCURACY NOTES (researched 2026-11-30; sources are general overviews, so verify before publishing)
- **Bishops (4th c.):** linen tunic base; the paenula/phelonion cloak; the omophorion is the earliest distinctive bishop's
  vestment (Eastern bishops, 4th c.). I found NO reliable date for the polystavrion (crossed-pattern phelonion) — it is an
  icon convention, probably later. Use `BISHOP_HIST` (plain phelonion) for historical scenes, `BISHOP_ICON` for icon style.
- **Everyday dress (Late Roman East):** the tunic is the main garment of nearly everyone; clavi (stripes) on tunics; pallium/
  paenula cloaks; women wear long tunics with a mantle (palla) — my search found nothing specific on women's head coverings.
- **Old Testament people:** evidence is scarce (textiles rarely survive). Wool, linen and goat hair; cloak pins; dress close to
  neighbouring Canaanite/Egyptian art. Keep Israelites simple: undyed/earthy wool tunic, striped mantle, rope belt, headcloth.
- **Beards:** Church Fathers praised beards as manly; Apostolic Constitutions (late 4th c.) forbids shaving. Constantine is
  often said to be clean-shaven (popular sources, uncertain). Christ was often beardless in the earliest art, bearded later.
  I found nothing specific on Basil's or Gregory's beards — follow icon convention (see Church Fathers list).
- **Desert Fathers (Egypt):** sleeveless/short linen tunic, sheepskin melote on one shoulder, hood, belt, staff.
- **Rig controls added** (`src/characters/Person.tsx`): `faceStyle` (classic | dots | storybook | almond), `headScale`,
  `headStretch`, `turn` (face toward a side), beard styles (trimmed/short/medium/long/pointed/forked) with strands and
  highlights, thumbs on hands, an elbow-reach limit so arms cannot fold into zigzags.
- **Known limits:** `turn` only slides the face features (not a true 3/4 view). Some poses (carry, armsUp, tambourine) still
  bring a hand across the face/beard — avoid those on bearded characters or check the frame. Preview sheets: compositions
  `HeadShapes`, `BeardSheet`, `CostumeSheet`, `PoseTest`, `TurnTest`, `FaceStyles`.
- **Direction rule:** a character walking or pointing toward something faces it (`flip`), looks at what they speak to
  (`lookX`), and arms only reach toward the front or sides — never behind the back or through the body.


# SIGNATURE LOOK (owner approved 2026-11-30: "go with your recommendation")
- **Characters:** Storybook faces, smaller oval heads (`CharacterStyleContext` value `{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1]}`),
  visible necks, soft robe folds, `build` for body type (thin St. Basil ≈ 0.88, round St. Nicholas ≈ 1.1). Context-matched expressions (see corrections).
- **Lamplight (C):** indoor scenes are lit by real light sources (`Lamplit` in `src/ark/Signature.tsx`): lamps, windows, glowing doors.
- **Living Icon cards (B):** each saint or Father is introduced on a full-screen icon card (`IconCard`): gold mosaic, red frame,
  green ground, name in red Cinzel, and the source (e.g. "1 Peter 3:20–21") under the name. About 2–3 s, then the scene.
- **Illuminated Page (E):** every short opens inside a manuscript page (`ManuscriptFrame`: "PATRISTIC FAITH ANIMATED" at top,
  gold initial + title at the bottom), zooms into the picture by the second line, and pulls back out on the last line.
- **Shadow play (F):** for dramatic moments (the cross, judgment, martyrdom): dark silhouettes against a warm sky.
- Next ideas, not built yet: the monk narrator at his lamp as host; a hidden recurring lamb for kids.
- **Scenery kit** (`src/props/Scenery.tsx`): `Hills` (parallax layers via `dx`), `PalmTree`, `OliveTree`, `Rock`, `Bush` (sways),
  `Birds`, `SandRipples`, `RainSplashes`, `DustMotes`, `StoneCracks`, `WoodGrain`. Background pieces use thinner outlines (4)
  than characters (~8). Every scene should have depth layers and some ambient life.
- **Rig motion:** characters cast a soft ground shadow, shift their weight and tilt their heads slightly when standing (different
  per `seed`), robe hems and beards trail the body (follow-through), and `turn` gives a stronger 3/4 look (far eye smaller).
- **Scale:** the ark is huge (Genesis 6:15, ~300 cubits): it towers over Noah and the animals.


# IMAGE GENERATION (Google Gemini API) — set up 2026-12-01
- The owner's Google AI Studio key is saved as a network secret on the Default cloud environment for
  `generativelanguage.googleapis.com` (sent as `Authorization: Bearer`). Use Google's OpenAI-compatible endpoint:
  `POST https://generativelanguage.googleapis.com/v1beta/openai/chat/completions` with header `Authorization: Bearer proxy-injected`
  (the proxy replaces it). Image models available: gemini-3.1-flash-image, gemini-3-pro-image, gemini-2.5-flash-image.
  The generated image comes back as `data:image/...;base64,...` in the response.
- STATUS (owner decision 2026-12-05): NOT USING AI BACKGROUNDS FOR NOW. Enabling Gemini billing needs a $30 non-refundable
  prepay (credits expire after 1 year); the owner chose BLENDER 3D SETS instead (lookdev benchmark approved the same day).
  Don't ask the owner to enable billing again unless they bring it up. Huge landscapes/skies: Blender + code-drawn skies/
  nature engine. If the owner later says "billing is on": pay only "Prepay – AI Studio", never the Cloud "Postpay" box.
- Plan: AI backgrounds (rich lighting/texture like the reference channels) + the owner's consistent code characters,
  captions, timing and music on top in Remotion. Keep one fixed style prompt for all backgrounds so they match.


# ★★ BLENDER RENDERING RULES — MANDATORY (owner, 2026-12-06). For this asset-library workflow these WIN over the older
#   "EEVEE is the main renderer" note in the 3D STANDARD section above. Folders: models → ./assets/models/, HDRIs →
#   ./assets/hdris/, sound → ./assets/sfx/ (git-ignored, never committed), scripts → ./blender_scripts/, renders for Remotion → ./public/.
- RENDER: always `scene.render.engine = 'CYCLES'`, `scene.cycles.device = 'GPU'` (enable the CUDA/OptiX devices in
  preferences; if no GPU exists — e.g. the cloud workspace — fall back to CPU and SAY SO), denoising on
  (`scene.cycles.use_denoising = True`, denoiser `OPENIMAGEDENOISE`), colour management `view_transform = 'AgX'`,
  `look = 'AgX - Medium High Contrast'`. Samples: 64 for previews/tests, 128–256 for finals.
- LIGHT: always an `.exr`/`.hdr` from ./assets/hdris/ as the world: Texture Coordinate → `ShaderNodeMapping` →
  `ShaderNodeTexEnvironment` → `ShaderNodeBackground` (strength 0.8–1.5) → `ShaderNodeOutputWorld`. Rotate the HDRI with the
  Mapping node's Z rotation to place the key light.
- MODELS: never build complex real-world objects (furniture, buildings, props, people, vehicles) from basic primitives —
  import `.glb`/`.gltf` (`bpy.ops.import_scene.gltf`) or append from `.blend` in ./assets/models/; then smooth shading
  (shade smooth / shade auto smooth) + a Bevel modifier (small width, 2–3 segments, limit method Angle). Primitives only for
  simple shapes (floor planes, blocking, backdrops).
- CAMERA: focal length 35–85 mm, depth of field on (`cam.data.dof.use_dof = True`, `aperture_fstop` 1.8–4.0, focus on the
  subject with `focus_object` or `focus_distance`), and every keyframe interpolation `BEZIER` (never linear/constant).
- Single-frame test: render `test_frame.png` (64 samples) to ./public/ before any animation render; check it at full size.


