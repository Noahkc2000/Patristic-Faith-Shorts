# ACTING_AND_ENVIRONMENTS.md — Apostolic Faith Animated

This is the permanent guide for **how characters feel and move** and **how backgrounds are built**. Read it with CLAUDE.md before planning any video. The reference images in `assets/reference/` are part of this guide; open and study them before building or changing characters or backgrounds:

- `01_expressions.png`: 20 facial expressions in the channel's style, each with when to use it.
- `02_gestures.png`: 24 correct gestures and 4 forbidden ones (stick figures, arms solved with 2-bone IK).
- `03_head_angles.png`: how features move when a head turns (3/4, profile) or tilts up/down.
- `04_backgrounds.png` (+ `bg_1…bg_6`): six 9:16 environments showing layered depth, haze and light.

The one rule above all others: **every expression, gesture, angle and background choice must be justified by the script at that moment.** If you can't say why a character is doing something, they shouldn't be doing it.

---

## PART 1 — EMOTION IN CONTEXT

### 1.1 Tag every beat before animating anything
In `shotlist.yaml`, every shot gets these fields:

```yaml
beat: "St. Basil explains evil is a lack"
scene_mood: solemn-teaching        # the overall feeling of the moment
narration_line: "Evil has no existence of its own."
characters:
  basil:
    emotion: serene                # must be a name from 01_expressions.png
    intensity: 0.6                 # 0.0 subtle … 1.0 maximum
    reason: "Teaching a calm truth; not sad, not happy"
    gaze: candle                   # what they look at
    gesture: explain_open_palm     # from 02_gestures.png, or 'idle'
    posture: upright_open
    speaking: false                # only true if their own words are heard
```

The `reason` field is mandatory. It forces you to justify the choice from the script. If the reason doesn't follow from the narration line and the scene mood, change the emotion.

### 1.2 How to choose the emotion
1. **Read the narration line and the line before it.** What just happened? What is about to happen? Characters react to events, and the reaction comes *after* the cause (0.2–0.5 s after a reveal, not before).
2. **Set the scene mood first, then the character emotions inside it.** Most characters match the mood. A character may differ only with a story reason (e.g., the skeptic is smug while the narrator is serious; that contrast is the point of the beat).
3. **Pick the lowest intensity that reads clearly** on a phone screen. Big emotions are saved for big moments (climax, reveal, death, resurrection). If everything is at 1.0, nothing is.
4. **Default state = neutral-attentive** (relaxed face, soft eyes, occasional blink, looking at whatever matters in the scene). Never a frozen smile.
5. **Listeners react too.** When one character speaks, others show a listening reaction (small nod, eye contact, brow movement) that fits what they're hearing.

### 1.3 Mood → allowed emotions (hard rules)

| Scene mood | Allowed | Forbidden unless the script explicitly says so |
|---|---|---|
| Grief / death / Holy Friday | sad, grief, prayerful, serene (Christ), ashamed | any smile, joy, smug, surprised-happy |
| Danger / storm / chase | worried, afraid, shocked, determined | smiles, serene (except Christ / a saint whose calm is the point) |
| Solemn teaching | neutral, serene, warm smile (light), curious, stern | laughing, joy, silly expressions |
| Revelation / theophany / miracle | awe, shocked, prayerful, joy (after the reveal) | neutral boredom, smug |
| Repentance / confession | ashamed, sad, prayerful, realization | joy, smug, anger |
| Conflict / rebuke / sin shown | stern, angry (villain), disgust, worried | warm smile on the person rebuking |
| Joy / Pascha / reunion / healing | joy, warm smile, awe, triumph | sad, worried, stern |
| Skeptic / argument set-up | smug, confused, curious, stern | grief, terror |
| Quiet ending / invitation | warm smile, serene, determined | shocked, angry |

### 1.4 Reverence rules (always on)
- **Christ:** serene, compassionate, stern (when rebuking), or sorrowful (Gethsemane, Lazarus: "Jesus wept"). Never smug, goofy, toothy, confused or afraid-in-panic. Joy is shown as a warm smile, never a laugh.
- **The Theotokos and saints:** serene, warm, prayerful, sorrowful at the Cross. No comic expressions, no slapstick.
- **The narrator monk:** thoughtful and warm. Concerned on dark lines, firm on truths, inviting at the end.
- **Villains, demons, mockers:** may be angry, smug, disgusted. Keep them non-graphic and never cartoon-funny during solemn beats.
- Comic touches (crab, seaweed, a startled bird) only on animals and props, and never during a solemn beat.

### 1.5 How expressions change over time
- **Onset 4–8 frames, hold, offset 6–12 frames.** Surprise and shock have a fast onset (2–4 frames); sadness has a slow onset (10–20 frames).
- **Order of change:** brows first → eyes/lids 1–2 frames later → mouth 1–2 frames after that. That's what makes it read as a real feeling instead of a sticker swap.
- **Never snap between two opposite emotions** (sad → joy) without an in-between beat (realization, surprise, relief) unless a hard story event forces it.
- **Micro-motion while holding:** small brow and lid adjustments every 1–2 s, so a held expression doesn't look like a photo.
- **Blinks carry meaning:** calm = slow, infrequent blinks; anxiety = faster blinks; a long slow blink = acceptance or peace; a blink right after a cut or at the end of a sentence feels natural.
- **Asymmetry** only for smug, skeptical, confused and thinking (one brow up, one mouth corner). Real joy and sadness are symmetric.
- **A real smile includes the eyes** (lower lids push up, eyes crinkle). Mouth-only smiles read as fake or polite. Use them only for "polite" or "forced" on purpose.

### 1.6 Expression parameters (map these onto every character's face rig)

| Emotion | Brows | Upper lid | Lower lid | Pupils | Mouth | Head / body |
|---|---|---|---|---|---|---|
| Neutral | relaxed level | normal | normal | normal | closed, flat | upright, loose |
| Serene | slightly raised, soft | lowered 25% | normal | normal | faint smile | still, slow breath, slight tilt |
| Warm smile | soft, inner slightly up | normal | pushed up 25% | normal | closed smile | head tilt toward the other person |
| Joy | raised | crescent / closed | pushed up | — | open smile, teeth | chest lifts, small bounce |
| Sad | inner ends UP, outer down | lowered 30% | normal | look down | corners down | head down, shoulders forward, slow |
| Grief | inner ends strongly up | closed / squeezed | — | — | open wail or pressed lips, tears | hunched, head in hands possible |
| Worried | inner up, pulled together | wide | normal | darting | small frown, tight | shoulders up, hands close to body |
| Afraid | high + inner up | very wide | — | small | open | weight back, arms up defensively |
| Shocked | very high | very wide | — | normal | O shape | quick lean back, then freeze 4–8 frames |
| Angry | inner DOWN, outer up | normal | squinted | — | gritted / tight | lean forward, fists, chin down |
| Stern | inner down slightly | lowered 20% | — | steady | firm flat line | still, direct eye contact |
| Disgust | inner down | squinted | up | look away | upper lip raised, one side | lean away, head turn |
| Smug | one brow up | lowered 45% | — | side glance | one-sided smirk | chin up, arms crossed or shrug |
| Curious | one brow up | normal | — | look up-side | closed, shifted | head tilt, hand to chin |
| Confused | one up, one down | normal | — | — | crooked line | head tilt, shrug |
| Ashamed | inner up | lowered 55% | — | look down/away | small frown | head down, turn away, shoulders in |
| Awe | raised high | wide | — | look UP | soft open O | lean back slightly, arms open a little |
| Prayerful | inner slightly up | closed | — | — | relaxed | head bowed or lifted to icon, hands joined or orans |
| Determined | inner down slightly | normal | slight squint | focused | firm | upright, chest forward, steady |
| Realization | rising | widening | — | refocus | small O → soft smile or soft sad | small head lift, still body |

### 1.7 Context check: run on every shot list
Before rendering, run a **director pass**. Read each shot's narration line, scene mood and every character's emotion/gesture, and flag anything that doesn't fit:
- emotion not in the "allowed" column for the mood (§1.3)
- a smile in a grief / danger / repentance beat
- a reaction happening before its cause
- a character looking at nothing (gaze target missing)
- a gesture whose meaning contradicts the line (e.g., "welcome" arms during a rebuke)
- a non-speaking character moving their mouth
- reverence violations (§1.4)

Print the flags, fix them, and print the final table for me to see alongside the shot list.

---

## PART 2 — BODY LANGUAGE, GESTURE AND MOVEMENT

### 2.1 Posture follows emotion
- **Open / confident:** chest up, shoulders back and down, arms away from the torso, weight even.
- **Closed / sad / ashamed:** shoulders forward, chest sunk, head down, arms close or crossed, weight on heels.
- **Afraid:** small and low, weight back, arms between self and threat.
- **Angry:** forward lean, tight shoulders, chin down, fists.
- **Awe:** slight lean back, head up, arms drift slightly out from the body, palms open.
- **Prayer:** still, centered, head bowed or lifted, hands joined at the chest or raised in orans.

### 2.2 Gesture vocabulary (see 02_gestures.png)
Use only gestures that mean what the line says:

| Gesture | Meaning | Use when |
|---|---|---|
| Open palm (one hand) | explaining, offering | a point is made |
| Point | "look there" | directing attention to an object or person on screen |
| Shrug | "who knows / whatever" | skepticism, relativism, uncertainty |
| Hand to chin | thinking | a question is posed |
| Arms open wide | welcome, invitation, "come" | invitation, embrace, ending call |
| Orans (raised hands) | liturgical prayer, praise | prayer, thanksgiving, hymns |
| Hands clasped | personal prayer, pleading | repentance, petition |
| Hand on heart | sincerity, conscience | "I believe," "your conscience" |
| Blessing hand | blessing (Christ, bishop) | blessing moments only |
| Reach up | longing, seeking | toward light, heaven, God |
| Reach down | rescue, lifting | raising, healing, helping up |
| Head in hands | grief, despair | loss, guilt |
| Hands to cheeks | shock, horror | sudden terrible news |
| Palm out (stop) | warning, refusal | rebuke, "do not" |
| Hand on shoulder | comfort | consoling someone |
| Arms up (V) | triumph | victory, Resurrection joy |

### 2.3 Beat gestures (keeping speakers alive)
- The **speaking** character makes a small gesture about every 1.5–3 s, with the gesture's **peak on the stressed syllable** of the stressed word (use the VO word timestamps).
- Alternate hands and sizes: small (wrist and fingers), medium (forearm), large (whole arm, only on key lines).
- Questions get an open palm or a head tilt. Statements get a small downward beat or a nod. Lists get a count on the fingers.
- Non-speaking characters do **listening** behaviors: nods, small head tilts, blinks, eyes following the speaker.

### 2.4 Movement mechanics
- **Hierarchy:** the eyes move first → the head follows 2–4 frames later → torso 2–4 frames after → arms last. Reversing this looks robotic.
- **Arcs:** hands, heads and bodies move along curved paths, never straight lines.
- **Anticipation → action → overshoot → settle.** Every gesture has a small wind-up and a settle.
- **Easing:** ease-in-out on everything. Linear motion is only for mechanical objects.
- **Holds:** hold a finished pose ≥0.5 s, but keep idle life (breathing, blinks, cloth) running during the hold.
- **Weight:** characters shift weight onto one leg when standing more than 2 s (hips and shoulders tilt in opposite directions).
- **Arms:** 2-bone IK, elbows point down/back, no chicken-wing, no T-pose, no glued arms, props always held (see the forbidden row on 02_gestures.png).
- **Realistic timing references:** CMU motion-capture clips (see REFERENCE_LIBRARY.md) can be used to sample real arm and head motion curves (gesturing, conversation, walking) and retarget them onto the 2D rig, smoothed and simplified.

### 2.5 Head and body angles (see 03_head_angles.png)
- Prefer **3/4 views** for characters. Straight-front is reserved for the narrator speaking to camera and for icon-like symmetrical shots (Christ Pantocrator, Anastasis wide).
- In 3/4: the far eye narrows and sits near the face edge; the nose and mouth shift toward the turn; the far side of the face is partly hidden; the near ear becomes visible.
- **Looking up:** features shift up and the eye line bends into an arch. **Looking down:** features shift down and the eye line bends into a bowl.
- **Turn in stages over 6–10 frames** (front → 3/4 → profile), never a one-frame snap.
- **Two characters talking** face each other in 3/4, not both facing the camera.
- **Eyelines match across cuts:** if A looks screen-right at B, then in B's shot B looks screen-left.
- **180° rule:** keep the camera on one side of the line between two characters within a scene.
- **Screen direction:** progress, journeys and moving toward God or the Church go **left → right**; fleeing, retreating or resisting go **right → left** (e.g., Jonah fleeing moves right to left; the monk walking to the church moves left to right).

### 2.6 Camera ↔ emotion

| Emotion / moment | Framing | Angle | Movement | Light / color |
|---|---|---|---|---|
| Intimacy, sorrow, prayer | CU / MCU | eye level or slightly high | slow push-in | soft, low contrast, warm or cool by mood |
| Power, authority, Christ acting | MS / low wide | low angle | slow push or rise | strong backlight, gold |
| Vulnerability, smallness, despair | wide | high / overhead | slow pull-out | cool, dark, vignette |
| Chaos, danger | MS | dutch tilt 5–12° | shake, fast cuts | high contrast, cold |
| Revelation, awe | wide → CU of the face | low | rise up + light bloom | light bursts from the source |
| Thinking, question | MCU | eye level, slight side | small drift | neutral |
| Joy, triumph | wide → MS | low / eye level | push-in on the beat, lift | warm, bright, saturated |
| Shame, guilt | MS | high, off-center | slow drift away | dim, desaturated |

---

## PART 3 — BACKGROUNDS THAT FEEL DEEP AND REAL (see 04_backgrounds.png)

### 3.1 The universal recipe (every exterior)
1. **Sky:** a vertical gradient of 3 colors (zenith → mid → horizon) plus one light source (sun, moon or glow) with a soft radial bloom.
2. **4–6 depth layers** between horizon and camera, each with a depth value `z` (0 = horizon, 1 = foreground).
3. **Atmospheric perspective:** each layer's color = `lerp(haze_color, layer_base_color, z^0.8)`. The haze color is near the horizon sky color. Far layers are lighter and closer to the sky; near layers are darker and more saturated. Contrast and detail also increase with `z`.
4. **Haze/mist bands** between far layers (soft gradient strips, 20–40% opacity) to separate them.
5. **Detail density grows with nearness:** far = silhouette only; mid = a few shapes (trees as blobs, windows as dots); near = texture, edges, small details (grass blades, stones, fern fronds).
6. **One light direction for the whole scene:** rim-highlight the edge of each ridge and object on the sun side; shadows fall away from the light; characters get a matching rim light.
7. **Foreground framing element** (tree trunk, rock, column, branch) dark and slightly blurred at one or both edges. This is the strongest single trick for depth.
8. **Parallax:** camera moves shift layers by `speed = z^1.5`. Foreground elements may move faster than the camera.
9. **Depth of field:** slight blur on the nearest foreground (2–6 px) and, in close-ups, on the far layers (3–8 px).
10. **Ambient motion in every layer:** clouds drift, trees sway at the top, water shimmers, dust, birds, smoke, flickering lights.
11. **Subtle texture:** a 2–4% noise or paper grain over everything, so flat fills don't look digital-sterile.
12. **Horizon at the camera's eye height:** the ground plane converges to it. Roads and paths narrow toward a vanishing point on the horizon, and objects shrink as they approach it.

### 3.2 Biome recipes

**Mountains:** ridgelines from **ridged fractal noise** (sharp peaks), 5 layers. Snow caps only on the farthest/highest layer, on peaks (above a height threshold), lit on the sun side. Mist bands between ranges. Pine forest silhouettes in the foreground. Dawn: violet-blue zenith → peach horizon.

**Rolling hills:** smooth sums of sines + low-frequency noise, 5 layers. Trees as rounded blobs that shrink and lose detail with distance. A path or road leading the eye toward the horizon (vanishing point). Foreground grass blades and a few flowers. Clouds with flat bottoms.

**Forest:** 4+ rows of trees separated by fog bands, each row lighter and hazier. Light shafts (god rays) at 10–25° from vertical, blurred, 20–30% opacity, aligned with the light. Framing trunks at the edges in the foreground. Floor: ferns, roots, dappled light spots. Leaves and dust motes drifting.

**Desert / Holy Land wilderness:** dunes as layered curves with a **vertical gradient on each face** (lit crest → shaded base) and a bright line along each crest on the sun side. Ripple arcs. Mesas or limestone hills in the haze. Heat shimmer near the horizon (subtle vertical wave distortion). Date palms near water. Golden-hour palette: orange zenith → pale gold horizon. For Holy Land scenes prefer **rocky limestone hills, olive trees and scrub** over Sahara-style dunes.

**Ocean / Sea of Galilee:** water is a gradient from the horizon (reflects the sky) to near (deeper and darker). **Wave marks get bigger, thicker and farther apart toward the camera** (spacing grows ~13% per row). A sun or moon reflection column of broken horizontal strokes. Distant hills or islands in haze. Foreground rocks with foam. For storms: dark cyan/grey palette, tall wave crests with white spray, rain streaks at an angle, lightning flash frames (2–3 frames of white, then a fading glow).

**City (ancient or modern):** 3–4 skyline layers, each darker and more detailed toward the camera. Ancient/Byzantine: flat roofs, arches, domes with crosses, walls and towers, stone in warm tones. Modern: rectangles, antennas. At dusk or night, lit windows (warm yellow, randomly on/off, sparse on far layers), street lamps with glow, stars, moon. Haze between layers is purple or orange from the city light.

**Interiors (church, monastery cell, house):** use one-point perspective, with the vanishing point at the eye height of the main character. Church: an iconostasis with real icon panels, hanging lamps (lampadas) with glow, candle stands with flickering flames, warm gold light pools, stone or wood textures, incense haze drifting. Cell: wooden desk, icon corner with a red lampada, a small window with moonlight, bookshelves. Light pools and deep shadows give depth.

### 3.3 Time-of-day palettes (zenith → horizon → shadow)
- **Dawn:** `#2b3a67` → `#e9a27a` → `#1f2a44`
- **Day:** `#5aa9e6` → `#eaf6fb` → `#3f5e3a`
- **Golden hour:** `#f2a65a` → `#fbe7b8` → `#9a5a34`
- **Sunset:** `#3d3b6e` → `#ffc98f` → `#1e3558`
- **Dusk / night city:** `#1b1f3b` → `#e3906b` → `#151627`
- **Storm:** `#2e3a46` → `#7d8b93` → `#141b22`
- **Divine light scenes:** warm gold `#f6c85f` bloom over the current palette, never a ring or disc around a holy figure's head.

### 3.4 Procedural tools to build once and reuse
- 1D fractal noise (fBm) and ridged noise for ridgelines and dunes.
- Poisson-disc scattering for trees, rocks, grass and windows (natural spacing, no grid look).
- A tree generator (pine, olive, palm, round deciduous) with size, lean, sway parameters.
- A cloud generator (overlapping circles, flat bottoms, soft shading).
- A water module (gradient, wave marks with perspective spacing, reflection column, foam).
- A sky module (3-stop gradient, sun/moon with bloom, stars, light shafts).
- A layer stack with `z`, parallax speed, haze blend, blur and ambient motion per layer.
- An interior perspective helper (vanishing point, floor tiles, wall planes, light pools).

### 3.5 Background QA
- [ ] At least 4 depth layers, with clearly different values from far to near.
- [ ] Far layers blend toward the sky/haze color; near layers are the darkest and most detailed.
- [ ] One consistent light direction across sky, ridges, objects and characters.
- [ ] A foreground framing element in most wide shots.
- [ ] Something moves in every layer.
- [ ] Characters stand on the ground plane at the correct scale for their distance (feet on the ground, size shrinking toward the horizon).
- [ ] The background never competes with the subject: lower contrast and detail behind faces; a slight blur or darker value behind captions.
