# LESSONS — every mistake caught so far and the rule it became (newest last)

## Build-out, 2026-12-14
| Seen | Cause | Rule / fix (in the code now) |
|---|---|---|
| Saturated cyan core and red caps came out pastel/white | AgX view transform desaturates bright emission | default colour = **Khronos PBR Neutral** (`build_stage(color_mode="neutral")`) |
| Cut faces steel-coloured instead of red | Boolean EXACT solver ignores the cutter's material | `slice_reveal(..., solver="MANIFOLD")` on watertight parts (`lathe(closed=True)`) |
| Skin pale/glassy, glow core pale | `ShaderNodeMix` inputs["A"] is the FLOAT socket | always `M.mix_rgb(nt)` |
| Everyone's eyes closed, mouths open | bpy 5.x new shape keys start at value 1.0 | reset every new key to 0 |
| Eyes at the world origin | `matrix_world` stale before `view_layer.update()` | `_bone_parent()` |
| Eyeball through the lids | radius from helper mesh only | radius = min(helper × 0.98, nearest lid × 0.955) |
| Arms T-posed on some bodies | axis-angle poses depend on the rest pose | poses are DIRECTIONS solved per bone |
| Spiky shoes, then visible toes | Displace + even-offset Solidify; then smoothed foot skin | parametric sneakers swept along the foot axis |
| Dark gap at the waist | shirt hem above the pants top | shirt hem overlaps the pants by 12 cm, covered skin hidden |
| Chalky white rims on sleeves | sheen tint white | sheen tint = garment colour |
| Helmet hair, hood-like bob | shell too far off the head, no clumps | shrinkwrap on a subdivided body, grooves, clamp the hairline edge, hug + inward curl |
| Brows as dots | face faces too big to paint | ray-cast crescent mesh + skin bind |
| Teal cheeks, waxy ears | full cyan rim + long SSS on people | `subject="people"` lighting + short skin SSS (0.005 m) |
| Nipples through shirts | body detail under thin cloth | house face/body targets `breast-point-decr 1.0` + rest smoothing of the shirt |
| A woman appeared for a male role | MakeHuman gender 0 = FEMALE | gender 1.0 for men (documented in CHARACTERS.md) |
| Eyes rolled up on the hook | look target guessed in front of the head | eye contact = `h.look(1, camera position after the hook move)` |
| Hands cut by the frame edge in the shock pose | camera too close for a wide pose | frame wide poses at ≥ 1.3 m (28 mm) or crop above the elbows |
| A grey curved shape in the background | low/side angle looked past the cyc's end | `build_stage(wide=2.5)` default (wider, deeper sweep) |
| The whole bright frame milky | bloom threshold 1.0 caught the bright cyc | render.py default bloom threshold 1.6 (dark ≥ 1.4) |
| Core washed to a pale block | emission strength 6+ under bloom | keep glow ≤ ~4.5 (animate with `animate_emission`) |
| Thin hair-like cracks | too many small steps, 1.6 mm wide | 2.8 mm ribbons, 12 straight runs with sharp kinks |
| Label ring on the floor under the core | tracking used the object origin (at its base) | `track_points` uses the bounding-box centre |
| Label repeated the caption ("THE CORE" + "THE CORE RUNS") | label written from the script | labels ADD information (a part name, a number), never the caption's words |

## Character appeal pass, 2026-12-14 (owner: "pleasing, normal, good and not creepy" — top priority)
| Seen | Cause | Rule / fix (in the code now) |
|---|---|---|
| Sleepy, dead stare | CC0 lids rest half-closed | house face targets open the lids (eye-height1/2/3 + eyefold-up) |
| Red sliver in the eye corners | socket skin glowing through SSS | per-vertex `eye_socket` shade, no SSS there; eyeball `EYE_GROW` 1.12 |
| Brows like rubber stamps | solid ribbed slab | feathered alpha brow material with hair strokes |
| Thick black "eyeliner" lashes | long solid lash cards | lashes shortened toward their roots (`LASH_LEN` 0.35, women +0.12), brown not black |
| Same pink lipstick + green eyes on everyone | fixed defaults | lip = skin shade mixed with rose; eye colour from a seeded pool (mostly browns) |
| Bald temples / hole on the crown | nearest-point wrap onto the ear; Shrinkwrap rays through the scalp | own radial BVH ray-cast onto the smoothed head; explicit hairline knots, gaussian-rounded |
| Box / cape bob | hanging solid shell | shell = scalp cap only; hanging hair = strands that fall like a CURTAIN from the widest point above |
| Blotches on a woman's cheeks | (1) strands lying ON the cheek; (2) clumping dragged short strands down a guide's path | curtain collider; clump pull ≤ 8 mm and only along the strand's own length |
| The bun woman read as a man | broad jaw/neck, square hairline | FEMININE face set scaled by gender (narrower jaw + neck, fuller lips, higher thinner brows, longer lashes, adult face length); rounded female hairline arch; seeded variety draws only the softer half of "manly" ranges for women |
| A grown woman read as a child | big house eyes + round face | women: eye boost reduced, face a little longer/narrower |
| Grey/white streak on black hair, blue-white grey hair | wet-look hair spec + cyan rim | satin hair (roughness 0.4, no coat, IOR 1.45, 20–35 % diffuse mix); grey hair not brightened + a touch warm; people rim near-white `#DDEBF5` |
| Bun = smooth black ball | bun strands built at the bone-local position (inside the head) | coil strands built from the bun's WORLD position before parenting |
| Pale washed-out light skin | `skin_light` too pale under the key | `skin_light` = `#E8B996` |
| White brows on an older man | brows = hair colour | brows of grey/blond hair mixed 45 % toward dark brown |
| Points through a woman's shirt, a navel dot on a man's | body detail under thin knit; dense nipple/navel mesh out-voted any smoothing | shirt: spatial, AREA-weighted gaussian smoothing over chest + belly (`relax=`), never a topological Laplacian |
| Body-hugging tees showed every curve | garment offset from the body everywhere | `loose_tee`: below the chest the cloth hangs straight down from the widest point (≥ 96 %) |
| Balloon / puffed sleeves | sleeve ends tapered onto the arm | only the collar tapers onto the skin; sleeves stay open tubes; thinner rib hems (3.4 mm) |
| Green patch under a man's jaw | saturated shirt bounce + skin reflection | garment colour desaturated 75 % on diffuse/glossy bounce rays (camera still sees full colour) |
| A grown woman looked about twelve | age 0.4 = 32 % MakeHuman CHILD shape | adults use age 0.5–0.9 (engine logs a note below 0.5) |
| Open mouths glowed bright red (shock/surprise) | mouth lining lit by skin SSS | mouth interior (normals facing the teeth centre, behind the teeth front) uses the dark socket shade, no SSS |
| "Shocked" eyes showed white all round the iris (a crazed stare) | expression lid-raise stacked on the house open-lid targets | shock 0.5 / surprise 0.4 / fear 0.35 `eye-opened-up` |
| Hand on chest floated in front of the shirt, fingers fanned like a "jazz hand" | forearm aimed forward; CC0 rest fingers splay | `hand_chest` palm ON the chest; fingers close toward the middle finger (`FINGER_CLOSE` 6°/finger; `spread` 1 for shock/wave) |
| Bright red tongue "bean" in open mouths | tongue colour + SSS | tongue `#8E4148`, low SSS |
| Two tiny skin triangles beside the collar | collar thinned to 12 % on the skin + edge straightening shrank it → the kept skin ring poked through | shirt 11 mm, collar taper floor 30 %, straighten 12; check every new garment edge zoomed in, and with HIDE=Body to tell holes from poke-through |
| Hook frame 1 showed the rest T-pose / neutral face, the reaction only from frame 2 | `pose/face/look(1, …, frames=1)` blended TO frame 2 | `frames ≤ 1` = a SNAP keyed on the frame itself (pose, face, look) |
| Big grey smudge in the top corner of a wide product hook (capsule f1–40) | a 26 mm lens sees the cyclorama curve the key never reaches; looks like a stray object | check frame 1 of every wide shot for unlit cyc; add a soft `area_light` wash aimed at the wall only (narrow spread, `visible_camera=False`) in that shot — never change the stage default |
| qa_frames FAIL WASHOUT 44–57 % on the capsule cutaway (clear glass + silver + white HUD labels on the near-white sweep) | default `cyc_bright` is ~#ECEFF4; glass/metal/labels have nothing to read against | per shot: `M.assign(stage["cyc"], M.backdrop("cyc_<shot>", "#93A4B8", "#C3CEDA", z1=…))` → 10–14 %. On people shots WARN WASHOUT ≤ 30 % + WARN SOFT from a plain sweep are the genre look (value range ≥ 0.6 is what matters); FAIL > 30 % is always fixed |
| Schenectady: the 3 bridge-house tiers floated 5 cm apart (seen only from a low side angle in s12) | tier z added the tier offset twice (`0.05*t` + the sum of heights) | stacked parts: `z = base + h/2 + sum(previous heights)`; look at every stacked structure from a LOW side angle once before the full render |
| Flat hull plates rendered pure white on the dark stage | the stage key is a big softbox straight in front → a flat plate mirrors it; a 90 W area light at ~1 m is already very bright at this scale | flat panels facing the camera: key ×0.12, one small RAKING light (≈ 14 W at 1 m) from the side so rivets/beads cast shadows; plate paint spec ≤ 0.25 |
| Frost overlay read as camouflage (big white blotches) | coarse noise (scale 45–80) + a hard threshold (×7) | rime = fine noise (scale 260–320) + a soft threshold (×2.2), amount ≤ 0.6 so the paint still reads |
| A glowing crack "sheet" poked out of the rounded bar corners like a tab | a flat box wider than a rounded section | build the crack from the object's own section outline (×1.004 → a hairline on the faces), depth driven by shape keys |
| Sound effects the kit lacks (hull bang, crack run, brittle snap, weld sizzle, water lap) | — | ElevenLabs `POST /v1/sound-generation` (text, duration_seconds, prompt_influence 0.55–0.6) → peak-normalise to −1 dBFS 48 k stereo → `public/x3d/_kit/<video>_<name>.wav`, hand cues in spec.json with explicit `db`. A result with a peak under −20 dBFS is a near-silent take: regenerate with a more concrete prompt instead of boosting noise |
| A callout label slid off the left edge of the frame ("ONSTANCE TIPPER") | `side: left` on a point that sits left of centre; a long label grows away from the point | put the label on the side with more room (`side` toward the frame's wider half); check a still of every callout at its widest |
| Telemetry strip: a tiny dial in the top-left corner, the rest of the strip empty | band gauge default r 70 at [0.17, 0.675] | give the gauge `"pos": [0.27, 0.69], "r": 112` (new optional `r` on Gauge); keep it all above the bottom 22 % |
| Shape key on a part already "stretched" in an earlier shot | the shape key value was never keyed, so a later key carried back to frame 1 | key every shape key to 0 on frame 1 before animating it |
| Ship superstructure read as a stepped "wedding cake" with big glowing squares | tiers inset on every side + 0.016 m square windows | real deckhouses are FLAT-FRONTED blocks (tiers flush at the front, stepping back only aft), round portholes (few lit, most dark in wartime), a wheelhouse window band, bridge wings to the ship's sides, lifeboats on davits — `kit_ship._house()` |
| Mesh cut by local z deleted the whole object | this bpy build bakes the add-`location` into the mesh (object location stays 0) | cut relative to the mesh's own centre (mean z), never assume local coords are centred |
| Owner: one line sounded too soft | the `[quietly]` audio tag | regenerate ONLY that sentence (same voice + settings, `previous_text`/`next_text`, 4–6 tags), pick the take whose loudness is within ~1 dB of the neighbours and whose STT words are exact, run the same polish chain, splice into the gap with 15 ms crossfades, update words.json |
| A model change "re-rendered" in seconds and the old look stayed | render.py skips frames that already exist | after changing a shared kit, re-render with `--force` (render_queue.sh: `FORCE=1 bash …`) and check a frame's timestamp/look before moving on |
| 2026-12-15 | Full-size test (schenectady s01 f60): draft 50 %/16 spp vs preview 100 %/48 spp vs final 100 %/128 spp | Draft is only slightly softer (edges, reflections); preview ≈ final by eye. The big quality gaps vs top channels are model detail, brightness and motion — NOT samples. Upload renders = `preview` preset on the PC (cloud CPU: 196 s/frame preview, 276 s final → too slow for a whole video in the cloud). |

## 2026-12-17 — channel renamed "Hard to Fathom" (was Linchpin)
- Owner: "hard to fathom is taking over the name linchpin and will use all of linchpins skills and everything else".
- Same skills, same topics, same 24 series / 120 ideas (docs/3d_channel/HARD_TO_FATHOM_VIDEO_IDEAS.md). Series 20 is now "The Fathom Files".
- New angle for every script and title: something hard to believe → open it up in 3D → the hidden reason that makes it make sense.
  "One small part everything hung on" is still a good way in, but no longer required.
- Tagline "Hard to believe. Easy to see." Logo = sounding line + orange lead weight (projects/_brand/HARD_TO_FATHOM_BRAND_BRIEF.md). Never write "HTF".
- "Linchpin" still routes here; private audio stays in afa-sfx-private/linchpin/<video>/ (old folder name, on purpose).

## Bolts v2 (2026-12-17)
- A copied object (`obj.copy()`) SHARES the original's animation action → both move identically and z-fight in stripes. Call `animation_data_clear()` on the copy before animating it.
- Size held props to the HANDS: the engineer's bolt came in at scale 1.0 (bat-sized); a real bolt is ~0.04. Small objects read better on a tray in the foreground with a rack focus to the face.
- `cut_on` phrases in spec.json must be UNIQUE in the script ("The", "but", "so" matched the wrong word and forced a 1.88× speed-up). Use 2–3 word phrases.
- A light shirt lit by full sun from outside a window burns into a shapeless white blob (worse with bloom). For people seen against the sky: mid/dark clothes in that shot and `bloom=False`.
- Labels whose points are close collide: use the opt-in callout `"rise"` (px, + up / − down) to separate them.
- Speed on the PC (GTX 1050 Ti, `fast` preset): objects ≈ 15–25 s/frame, one person outdoors ≈ 30 s, two people in a closed cockpit ≈ 80–150 s/frame (light bouncing in a box). Plan long renders by counting these.

## Igloo, 2026-12-31: why a frame was slow, and the `quick` preset
- **Measure before you wait.** A family frame at `fast` took 40.6 s. The graphics card was busy for only about 16 s of it. The
  denoiser's clean-up pass (`denoising_prefilter = ACCURATE`) runs on the processor and cost about 13 s of every frame.
  New opt-in preset `quick` (`core.PRESETS`): full size, 20 samples, 3 bounces, that pass on FAST: about 20 s, no
  difference seen side by side at full size. `fast` and every finished video are unchanged.
- Turning off the skin's subsurface light saved nothing. Turning still people into plain meshes (`kit_igloo.freeze`) saved
  nothing measurable either; what is left is real drawing.
- **One set for the whole video.** One sliced house, 18 cameras: the kit took longer than any shot, then each shot was
  10 to 30 lines.
- A person sitting on an edge needs `foot` pointing down a little; tall boots hide the gap at the ankle. Anyone not on the
  edge must have folded legs in EVERY pose, or the boots come through the shelf.
- Coloured air: several thin see-through sheets read as air; two thick ones read as steps. Keep warm air ABOVE the heads,
  or it paints the faces.
- Emission above 1.0 washes orange to pink in PBR Neutral: arrows are a flat light at strength 1.0.
- A small square moustache on a small head reads as an open mouth, or as something far worse. Leave it off, or make it wide.
- **Show a blind critic the stills before the long drawing** (one small agent, the spoken lines, no plan). On the igloo it
  found a dog that read as a hedgehog, a fur sample that read as a brush and a hook with no event. All three cost minutes
  to fix; after seven hours of drawing they would have cost a day.
- "Built from X" is an EVENT: let the blocks fly in (`kit_igloo.build_up`). A standing dome is only a place.
- A short parka follows the legs like a leotard when a leg lifts: add `parka_skirt`.
- `peek` preset + `EVERY=6 bash projects/<v>/run_all.sh`: the whole video's movement at thumbnail size in about 20 minutes.

## Igloo, 2027-01-01: what the finished drawing showed
- **Look at every shot at PHONE size (about 210 px wide) before the long drawing.** A dark fur collar under a woman's chin
  read as a beard there; at full size it was plainly a collar. Trim next to a face is LIGHTER than the skin.
- Arrows in front of a curved wall: end them well in front of it, or the heads sink in. Fan several arrows apart and give
  them ends at different places, or the heads merge into one lump.
- Before a push-in is drawn, check its LAST frame: nobody's face may be cut in half at the edge.
- `parka_skirt(..., fit=True)` measures the waist, so a standing person has no gap between coat and skirt.
- Time: 1,370 frames at `quick` took 7 h 50 min on this PC (about 21 s a frame). When one thing changes, move aside and
  redraw only the frames that show it.

## Igloo, 2027-01-01: putting it together
- **Movement looked jerky after the voice set the shot speeds**: frames were skipped (1.4x) or doubled (0.8x). Put `"smooth": true`
  in `spec.json`: each timeline frame gets a true in-between picture. Fast arms and fast camera moves ghost in such pictures:
  name those render frames, `"real": [[32, 45]]`, and they play untouched. REMOTION.md, "Smooth speed".
- A shot with an idle start or end: set `"in"` / `"out"` so that it plays at speed 1. Better than any trick.
- `qa_motion.py` calls camera pops and jitter where snow, flying blocks or a person fill the picture. Check the camera itself:
  the points in `track.json` must never change direction from one frame to the next.
- Word gaps: `"captions": {"wordGap": 0.42}` in the spec (the default runs words together when one pops).
- **Measure voice against music + sounds word by word, from the separate files**, not only the average: the last block's thump
  stood on the word "snow" of the hook. Shot option `"impact_db"` lowers it.
- Render from a small public folder (only `x3d/_kit` and `x3d/<video>`, hard links, `--public-dir`): 2 to 4 minutes a draft.
- Only the sound changed? Render `--codec=wav` and put it under the finished picture.
- Never cut a long tool with `timeout`: it left a shot half made, and the next render died on a missing picture.
- Take comparison: a word that the speech check hears wrong in one take ("lab" for "lamp") is swapped in from another take, cut
  where both are silent (below -65 dB), levels matched.
- **A heat view needs the family's own open eyes** (`kit_igloo.heat_view(..., keep_eyes=True)`): with one flat colour and shut lids the
  faces read as masks. A fresh viewer saw it at once; I had passed it twice. Name the thing the words name in the MIDDLE of
  the picture (the lamp), with its own arrow.
- A label sits ON the thing it names and never on a face: look at it at its middle moment, in the finished picture, on every shot.
