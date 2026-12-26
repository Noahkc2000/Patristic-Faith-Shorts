---
name: scene-detail
description: The "Clean Detail" standard for every background, set, landscape, sky, tree, rock, mountain, building and prop on BOTH channels — how to make scenes look clean, somewhat realistic, aesthetically pleasing and historically ACCURATE without photorealism. Load it before building or fixing any scene, whenever the owner says the background / attention to detail / trees / mountains / sky / tomb / city "needs work", and in the pre-render picture QA. Covers research-first accuracy, shape language for natural forms (mountains never pyramids, trees never broccoli, rocks never boxes, clouds with form), which trees fit which place, the big–medium–small rule, filling empty space only with things that belong, skies that match the documented time of day, rope/bindings and other "replacement" depictions, and a checklist. Works with painted-light (light) and frame-critic (proportions).
---

Start with the one-page World Card: .claude/skills/scene-detail/references/WORLD_CARD.md (place, hour, light, camera, things: what to decide, in what order, with which tool).

## WHAT TO DO (ten lines)
1. Write the WHEN / WHERE / WHO block in `docs/<video>/cards.md`, each line with its verse or source (section 2).
2. Is it one of the nine ready places? Start from `heroSet('<id>')` and read its card (section 0b).
3. Outdoors with a wide view? `<LandscapeShot spec>` (section 0c). Any other place is built from `src/engine/sets/Kit.tsx`.
4. Big shapes first, then medium, then small (section 0). Check the frame at phone size after each.
5. Give every street, wall and floor an END. A street has an END at both ends: decide what it leads to (a house across the lane with an arched passage, a garden wall with a gate), say it is our choice when the source names no place, then look at every shot that sees it.
6. No two floors at one height: a ground under a paving goes 2 cm lower (`<Ground y={-0.02}>`), or the floor flashes.
7. Fill only with what belongs, and only if needed (section 6). Plan the life with `living-world`.
8. Check the kits: `npx tsx tools/qa_sets.ts`, `npx tsx tools/qa_nature.ts`.
9. On the draft: `python tools/qa_flicker.py <video.mp4> --sheet out.jpg` and `python tools/qa_values.py` on the key stills.
10. Walk the checklist in section 8 on a still of EVERY shot that uses the set.

# Scene Detail — "clean, accurate, with some texture" (owner, 2026-12-10)

The owner's words: *"viewers like when things look clean, somewhat realistic and aesthetically pleasing, and sometimes filling in the
empty spacing with something appropriate and only if needed … I don't want hyper-realistic generations but I do want them to look
clean and accurate with some texture."* This skill turns that into rules. **painted-light** decides LIGHT; **frame-critic** decides
PROPORTION; this one decides WHAT IS IN THE SCENE AND WHAT SHAPE IT HAS. Defaults of shared tools never change — new pieces are opt-in.

## 0. The order of work (every scene)
1. **Research the place and moment first** (src/lore/ + primary sources + archaeology). Write a 3–6 line "what it really looked like"
   note in the code comment above the set (time of day, season, weather, ground, plants, buildings, what people wore). No set is
   built from memory. Examples already done: Golgotha (§6), the Garden Tomb (§6), the date of Passover (spring: green-gold hills, anemones).
2. **Silhouette first, detail last.** Block the big shapes (sky, ground planes, 1–3 big masses), check the frame at phone size, THEN
   add medium shapes, THEN small detail — densest near the focal point, sparser with distance.
3. **Big–medium–small.** Every frame has one or two LARGE shapes, a few MEDIUM ones, and SMALL detail in clusters. Never all the same
   size; never evenly spaced (sources: 80.lv stylized-environment breakdowns; Genshin/Ghibli foliage studies).
4. **Odd counts, uneven sizes, clusters with open space between them.** 3, 5 or 7 trees in a group, not 4 in a row; flowers in
   colour clumps, not a uniform spray; rocks as one big + two small.
5. **Then the picture check (§8).**

## 0b. Nine places are ready to film in (Ultra T18, 2026-12-19): `docs/research/ULTRA_2026-12/18b_HERO_SETS_BUILD.md`
nazarethHouse, bethlehemCave, upperRoom, galileeShore, synagogue, cityStreet, templeCourts, golgotha, gardenTomb: start from `heroSet('<id>')`, never from an empty file.
- Read the accuracy card first: `npx tsx tools/qa_sets.ts --card <id>` (facts A, B, C, the traps, our choices).
- One hour per shot. In a street the sun shines DOWN the street, not across it, or the whole floor is one grey slab.
- Far hills must span the whole width: their ends are cut square and show inside the view.
- Indoor walls, ceilings and beams cast no shadow. Lamp light is painted on as `LightPool`s.
- Step back from a low door: a person 1.5 m from the lens hides it.
- Its section 3 example still lights people with `paintedCharLight`. That part is replaced: painted-light section 3a.

## 0c. Landscapes from where, when and which way (Ultra T20, 2026-12-19): `docs/research/ULTRA_2026-12/20b_NATURE_BUILD.md`
- New outdoor view: `<LandscapeShot t spec={{land, season, month, sunHour, heading, air, wind}} />`. Change the hour or the heading, never the colours by eye.
- The land is smooth shaded forms; the detail is THINGS placed on it at their true distance, sized in metres.
- Plants stand in groups with gaps and follow the month (the fig is bare from December to March). Never in water or on the acting floor (`keep`).
- Clouds have a flat base and rounded tops. Judean hilltops stand near one level; only Sinai is jagged.
- A village or a far hillside needs a long lens (`f: 2700` to `3300`), or it is a row of specks.
- (2026-12-19) trees need a leaf mass at every limb end or they read as umbrella skeletons; foam is a ragged band along a crest, never a white disc; marks on water that run away from the camera read as scratches.

## 1. "Clean" means
- One readable focal point; the background quieter (muted ≤ 40 % saturation, lower contrast) — viral-polish hierarchy.
- Crisp silhouettes, consistent ink weight: characters ~8, near set pieces 4–5 px, far things thin or none (ink thins with distance).
- **No artifacts:** no z-fighting (coplanar faces ≥ 2 cm apart), no flickering, no black back-faces on leaves (two-sided sheets with
  FrontSide), no visible seams where a mesh ends (melt terrain edges into the plain), nothing floating, nothing cut by the frame edge
  that should continue, no "lines" from dashed strokes reading as scratches.
- Texture = **some**, not noise: soft vertex-colour variation, brush tiles from `kind="painted" tex=...`, faint grain. Never photo scans.

## 2. Accuracy rules (the owner notices)
- **Time of day and weather come from the text.** Read the verse and the verses around it; put the hour and the sky in the comment.
  E.g. Luke 23:43–45: the promise is spoken just before "about the sixth hour (noon) … darkness … the sun's light failed" → a MIDDAY
  sky going dark under a storm deck, sun a pale dimming disc — NOT a night sky, no moon, no stars, no halo ring around the sun.
- **Season:** Passover / Easter = late March–April in Judea: hills green-gold after the winter rains, anemones, chamomile, mustard,
  almond trees just finished blossoming, olives silver-green. Harvest scenes = dry gold; winter = grey-green, mud.
- **Place:** Golgotha = an old limestone quarry knoll just OUTSIDE the north-west wall, by a road and the Gennath gate, near Herod's
  palace and its three great towers; a garden and rock-cut tombs beside it (John 19:17–20, 41). The city seen from there: Herodian
  ashlar walls, towers of varied size, flat-roofed houses climbing the hill, the Temple white-and-gold to the east, the Mount of
  Olives ridge behind.
- **Tombs (Second Temple):** cut INTO a rock face/hillside — no built walls, no boxes in front. A smoothed (hewn) facade set back in
  rough bedrock, a LOW doorway (~1 m, "stooping down", John 20:5), a heavy disc stone (≥ 1.2 m across for the rare rolling-stone tombs —
  Kloner: only 4 of 900+) resting in a channel cut along the face, with a hewn slot beside the door where it rolls. Inside dark;
  divine light = a soft glow from within, never a flat lit card. (BAS: "Did a Rolling Stone Close Jesus' Tomb?")
- **Crucifixion depictions (reverent replacement):** no nails or wounds shown. The arms are TIED: ONE rope lashing at each wrist
  (3 turns around arm + beam, one diagonal binding turn, a small knot on top) — historically supported (Roman authors; Jehohanan
  shows no hand-bone trauma; ropes were common because nails were reused). One per arm, never two, never rings floating on the arm.
- **Faces in the moment:** match the line, not a stock emotion. The criminal's "Jesus, remember me" is an EARNEST PLEA (hope + need:
  inner brows up, eyes open on Jesus, head lifted, lips parted) — `plea` preset, no tears. Tears only when the text is weeping.
- Check src/lore/03 for banned anachronistic plants (no prickly pear, agave, eucalyptus, maize, pine forests).

## 3. Mountains & hills — never pyramids
- Real mountains = a massif of uneven peaks with ridgelines, valleys and spurs, ONE dominant peak off-centre, a wide foot melting
  into the plain. No straight slopes, no symmetric cones, no 24-segment low-poly strips.
- Use `MountainRange` (src/engine/NatureKit.tsx: domain-warped ridged noise, height/slope colour, fogged by distance) for the
  middle/far ranges and `FarRange` (silhouette strip) for the farthest. 2–3 ranges at different depths: each farther one LIGHTER,
  COOLER, lower contrast (colour-by-distance fog, Firewatch). Raise the scene's `fogFar` so they are visible (e.g. EDEN 150).
- Nearby hills (a tomb hill, a knoll): a `Terrain` with an irregular, noisy flank (`xn` warp), rock showing on steep parts, spring
  grass on gentle parts, boulders and 2–3 trees breaking the silhouette. If a hill reads as a smooth triangle, break it.
- Holy Land: limestone hills, terraces, scrub; the Judean desert east; never Alps-like snow peaks (Hermon is the one snowy mountain).

## 4. Skies — form, not flat gradients
- A sky has structure: a gradient (zenith → horizon) + cloud masses in ROWS that get smaller, lighter and hazier toward the horizon.
- A cloud = a dark base mass of uneven billows (odd count, tallest off-centre) + a lighter top-lit mass shifted toward the light +
  a brighter crown on the billows nearest the sun; flat-ish undersides; slow drift. No outline strokes on clouds.
- Storm/darkness: low heavy deck, scud streaks, a last light band on the far horizon. `DarkeningSky` (src/moment/MomentSky.tsx).
- Remove floating "dust" particles over dark skies — they read as stars (SceneWrapper `particles={null}`).
- Sun: a soft disc + broad glow, never a ring around it (reads as a halo/moon).
- (owner, 2026-12-01) No checkered/mosaic pattern fills for large backgrounds (they read as pixelated). Icon scenes use a smooth gold gradient sky, soft light rays, faint sparkles and terraced icon mountains on both sides.
- Night town (owner, Santa review 2026-12-17): night-town glow = lit panes + tight soft halos + light pooled on the ground, never big discs.

## 5. Trees & plants — which, and how
Most appealing for this channel (Holy Land, period-accurate, readable silhouettes), all in `CanopyTree` / `DatePalm` (NatureKit):
| Tree | Where | Why it looks good |
|---|---|---|
| Olive (`olive`) | everywhere: groves, gardens, Gethsemane | silver-green soft canopy + gnarled trunk; THE Holy Land tree |
| Cypress (`cypress`) | gardens, by walls, courtyards | tall dark flame: a vertical accent that breaks horizontal landscapes |
| Date palm (`DatePalm`) | springs, streams, Jericho, Jordan, "paradise" gardens | arching fronds, instant sense of place |
| Fig (`fig`) | vineyards, villages, gardens | broad bright-green mass, contrasts the olive |
| Almond (`almond`) | early spring, gardens | white-pink blossom — beauty and the first sign of spring |
| Terebinth (`terebinth`) | hillsides, lone trees | dark rounded crown, good single silhouette |
- Mix 2–4 kinds per scene: one dominant (olive), one vertical accent (cypress), one colour accent (almond/fig), palms by water.
- Foliage shades as ONE mass (spherical normal transfer), soft coloured outline, leaves attached to branches. Never the old
  sphere-lump `Tree` in new work.
- Keep trees OUT of the action: never in front of a door, a face or the key prop at the camera angle that matters (check every shot
  that uses the set — moving a tree is cheap). Never a tree growing out of a holy figure's head.
- Flowers: `FlowerMeadow` in clumps by colour, sparse on rocky ground, denser in gardens; never on paths or round the actors' feet.

## 6. Filling empty space — only with what belongs, only if needed
Empty is fine if it is DESIGNED (sky, a calm wall behind a face). Fill when a large area is flat, unreadable or "unfinished":
- open ground → a few limestone outcrops (one big + two small), clumps of grass and flowers, a path or wheel ruts;
- a camp or yard floor seen CLOSE (the ground fills the lower half of the frame) → dry grass in clumps, patchy, thinned
  along the line people walk, a few pale stones, nothing inside a tent or under a wall; small blades and pebbles get NO
  ink hull (they read as black specks). Model: `CampGround` in src/goliath/v3/ElahSet3D.tsx (owner 2026-12-21);
- between a foreground and a far city → an olive grove, dry-stone field walls (rows of small stones), 2–3 cypresses;
- a blank cliff → beds, joints, stains, a ledge with scrub (LimestoneCliff), never decals on a box;
- a skyline → the real buildings of that place (towers, the Temple, roofs with parapets, upper rooms), not repeated boxes.
- Hades or a cave (toolkit, owner 2026-12-01): far + near rock layers moving at different speeds, rim light on the edges facing the light, stalactites under jutting rock, drifting mist bands, rising embers + falling ash, a dull red glow from below. Model: J4 in src/jonah/.
Never fill with things that weren't there (no random modern props, no wrong plants), never put detail behind captions or faces.
- LIFE (owner 2026-12-18, "feel like they stepped into my video"): people, animals, boats, smoke and laundry are planned by
  `.claude/skills/living-world/` — `planDensity()` decides how much for the place × hour × mood × shot (and when to stay QUIET),
  `src/engine/world/` draws them through one camera; far buildings use `House2D`/`PeriodTown`, water `PremiumWater`.

## 7. Code kit
`src/engine/NatureKit.tsx`: CanopyTree (olive, fig, terebinth, cypress, almond), DatePalm, FlowerMeadow, LimestoneCliff (beds, joints,
hewn facades, door cuts, `w: 0` facade-only cuts for stone slots), MountainRange, FarRange. `src/moment/MomentSky.tsx`: DarkeningSky.
`src/moment/MomentSets.tsx`: CityBeyond (Jerusalem from Golgotha), Valley (grove + field walls), the tomb hillside (`hillH`).
Acting: `plea` preset (src/engine/FacialActingController.tsx). Ropes: `Lashing` in src/moment/MomentScenes.tsx.

**The numbers of the toon 3D set** (owner, 2026-12-08; src/engine/Stylized3DEnvironment.tsx):
- Material: MeshToonMaterial (crisp 3-band gradient) or smooth MeshStandardMaterial roughness 0.85, metalness 0.05 (`SurfaceMat kind="toon"|"matte"`).
  Newer (2026-12-09): the painted material wins for new sets, `kind="painted"` with a `tex` (painted-light section 3).
- Ink: `<Edges threshold={15} color="#181512" />` on every building, arch, column, prop and terrain piece (`<Ink/>`; lineWidth 5 px at 1080x1920 — drei's default 1 px is too thin to read). Edges only draws hard corners, so CURVED pieces (column shafts, domes, rocks) also get an inverted-hull silhouette (built into InkCylinder; `HULL_W` 0.024 m). Check every new prop at full size: corners AND silhouettes outlined.
  Newer: ink thins with distance (section 1), and small blades and pebbles get no hull (section 6).
- Fog: distance fog `<fog attach="fog" args={['#1a1715', 12, 35]} />` (`LightRig3D`; default for interiors and night). Daylight exteriors: same 12–35 m distances with the fog/background set to the sky haze colour so the horizon is never a black void (Stylized3DDemo uses '#D8C4A2').
  Newer (2026-12-09): `<PaintedWorld>` fog changes colour with distance (painted-light, rule 5). For far mountain ranges raise `fogFar` (section 3).

## 8. Checklist before any render (with frame-critic + qa_frames)
1. Research note written in the code; time of day / season / place match the text.
2. Squint test: 3–4 value masses; one focal point; background quieter.
3. Big–medium–small present; odd, clustered, uneven; no rows of identical things.
4. No pyramids, no broccoli, no boxes for natural things; clouds have form; no stars by day.
5. Nothing blocks the action at ANY camera angle that uses the set (doors, faces, props).
6. Empty areas either designed or filled with things that belong.
7. Artifacts: z-fighting, flicker, black leaf backs, mesh edges, floating objects, stray strokes.
8. Full-size crops of every hand/rope/prop contact (one rope per wrist, wrapped AROUND the arm and beam).
9. Stills of EVERY shot that uses a changed set (a set change can break another shot's framing).
10. Every street, wall and floor in view ends in something real at both ends, in every shot that sees it.

Sources: 80.lv stylized-environment breakdowns (shape language; big/medium shapes over micro-detail; Genshin small foliage clusters;
large/medium/small plant kits) · Penumbra Zone & Fiveable on mountain silhouettes and atmospheric perspective · 80.lv on Arcane's
3D set + projected matte painting · Biblical Archaeology Society (Kloner) on rolling-stone tombs · BAS / Zias & Sekeles / Wikipedia
"Jehohanan" on ropes vs nails · Luke 23:43–45, Mark 15:25, John 19:17–20, 41; 20:5 · Josephus, War 5.4.3 (Herod's towers).

## HONEST LIMITS
- The nine ready places are a start. The Ark, Solomon's Temple, a grain ship, a prison and a governor's hall are not built.
- There is no model of the city of Jerusalem. Through a door or window of a ready place you see plain colour, not a street.
- The ready places are empty stages. A wide view with nobody in it reads as a frozen picture.
- `<LandscapeShot>` has one fixed camera and smooth ground. Its houses are simple boxes for the middle distance, and its night is dark and flat.
- A landscape still can take about 40 s to draw. A long shot of one is slow to render.
- The checks compare the code with research numbers. No tool can say whether a place looks right: look at the stills.
- Decided 2026-12-24, the owner can overrule: Christ's tomb keeps its round rolling stone (most tombs of the time had a square plug); the Last Supper is on mats and cushions round a low table.

## What the pass over 224 shots found, and the pieces for a new shot (stage 6, 2026-12-26)
WHY: every shot of the ten finished videos with a final mp4 was marked by eye
(`docs/research/CHARACTERS_2026-12/06_WORLD_DIAGNOSIS.md`). 97 of 224 have a bare background or an empty lower third, 49 a
held thing that cannot be made out, 13 a floor that flashes. Then six shots were built again and shown to fresh viewers
twice. What they taught:
1. **Fewer things, each one whole.** A piece that was "almost" something was read as something wrong: an unlit niche ("The
   window looks broken"), a reed mat ("a hard, raised slab"), a seal ("a small dish sitting on top"), scrub ("Dark green
   scraps ... unidentifiable"). Taking a thing out helped more often than adding one. Put in what the viewer can NAME in
   one second.
2. **Nothing behind the hand that holds, nothing behind the head.** `src/engine/world/ClearGround.ts` gives the numbers:
   `standsOut(robeTones, ground)` (a value step of 0.18), `groundFor`, `quietZone(cam, feet)`, `keepQuiet(things, zones,
   cam)`, `dressNear(feet, room, n, seed)`. Check: `npx tsx src/engine/world/qa_clearground.ts`. Numbers only: no proof
   picture was made with it.
3. **Two surfaces never at one height: 2 cm apart** (`APART` in `src/engine/sets/KitWorld.tsx`). The floor of Furnace
   flashes in 11 of 24 shots, and in its code the ground and the paving have their tops at one height and that is the
   cause: on a copy with the ground 2 cm lower the flashing was gone. (The Synagogue set does not flash: no option needed.)
4. **One pattern on one floor.** `<Paving tex="plaster">` draws the joints alone; the default draws cracks under them and
   read as "two floors".
5. **Light from a window is the window's shape:** `<LightPatch pos w d rotY color amt />` (KitWorld), soft at the rim, with
   the bar of the frame. The one fresh viewer who saw it wrote "a patch of window light". Lift it by `APART`.
6. **A set piece that stands NEARER than a person cannot hide him.** People are drawn over the 3D set. Put such a thing in as
   a 2D kit prop (`propChar3`) so it sorts with the people, or keep it behind them.
7. **A shaped shadow on a wall behind a side-on person reads as a second person.** Keep `shapeShadows` off there.
8. **Plain is clear, but plain is not better.** A fresh AI viewer saw old and new side by side, unnamed. The new shot was clearer in
   3 of 6 and the better picture in 3 of 6. The furnace and Goliath lost both times: "scale, dark sky and glow", "depth, a camp
   behind". So keep the depth, the light and the second layer of a place; take out only what nobody can name.
All six proof pictures failed the fresh eyes: about half the faults were the flat people. Nothing here is proven with viewers.
