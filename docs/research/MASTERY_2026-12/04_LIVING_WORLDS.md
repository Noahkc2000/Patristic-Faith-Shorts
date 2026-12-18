# Mastery 4 of 7 — Living, immersive places (2026-12-18)

Owner's ask: "the goal is to have people feel like they stepped into my video … cities with people walking by and things
happening, but an appropriate amount for the setting … two people talking but then a boat moving on the water behind
them … whatever is in the background detailed and correctly fashioned … real work in the background textures, like water."

This file says what we learned (with sources), what was weak in our scenes, what was built, and how it was checked.
Everything new is OPT-IN: old videos render exactly as before (checked, section 6).

Rules for every video (short): `.claude/skills/living-world/SKILL.md` and its references (DENSITY_GUIDE, BACKGROUND_LIFE,
DETAIL_AT_DISTANCE, WATER_AND_TEXTURE). Code: `src/engine/world/` (new folder). QA comp `LivingWorldTest`.

---

## 1. Sources (what each one gave us)

Film background action (extras)
- Directors Guild of America, First AD Committee, "Setting Background Suggestions"
  (https://www.dga.org/the-guild/councils/west/western-adupm-council/committees-of-the-adupm-west/standing-ad-upm-committees/first-ad-committee/setting-background).
  The working rules of the people who place extras: every cross has a purpose and a destination; "counter crosses are a
  must"; stagger walkers so they are not in step; "background moves on background" (extras move in the pauses, not over
  the key line); start someone already in frame; group people in "islands", not even rows; irregular crosses, set at
  angles, never parallel to the lens; "the longer the lens, the fewer the background needed and slower movements"; "the
  closer the background is to camera the smaller the body movements and slower the cross"; extras never look at the
  camera; keep people 1–2 ft off walls; the tone of the scene decides the background's energy; dark clothes turn into
  muddy blobs at distance.
- DGA Quarterly (2008) and Central Casting / No Film School guides on background direction (same rules, plus "a busy
  background tells the audience where they are in 2 seconds, then must get out of the way").

Background painting (detail, focus, distance)
- Animation Obsessive, "What Kazuo Oga thinks about when he thinks about backgrounds"
  (https://animationobsessive.substack.com/p/what-kazuo-oga-thinks-about-when). Ghibli's background master: render "the
  little things" a real place has; get "the essential point" of a place across; paint from observation; a background is
  made "to fill a need" of the scene — detail where the eye goes, simplification elsewhere.
- Klaus (SPA Studios) and Arcane (Fortiche) lighting talks, already summarised in `.claude/skills/painted-light/references/SOURCES.md`:
  colour by distance, ink thins with distance, detail densest at the focal point.
- Rosenholtz, Li & Nakano (2007) "Measuring visual clutter", Journal of Vision 7(2):17 (feature congestion, edge density):
  clutter = how hard it is to add one more thing that would still be noticed. The subject must stay the most "salient"
  thing; background life is kept below it (muted colour, lower contrast, slower motion).

Games (ambient life, budgets, LOD)
- GDC 2015, "Massive Crowd on Assassin's Creed Unity: AI Recycling" (https://www.gdcvault.com/play/1022141/Massive-Crowd-on-Assassin-s):
  thousands of NPCs by level of detail — full characters near, cheap low-detail stand-ins far, swapped by distance;
  people recycled when out of view. Our version: full rig near, `FarPerson` far.
- Red Dead Redemption 2 NPC routines (GDC wildlife talk + many breakdowns): each townsperson has a job and a daily
  schedule, so the street changes with the hour. Our version: roles and counts change with the hour in the planner.
- GDC 2021, Ghost of Tsushima "Blowing from the West" (https://gdcvault.com/play/1027350/): one shared wind direction
  for everything (grass, trees, cloth, particles), two layers of gusts, "volume over accuracy". Our version: one
  `makeWind()` per shot drives laundry, awnings, nets, trees.
- SIGGRAPH 2018, "The Technical Art of Sea of Thieves"
  (https://history.siggraph.org/wp-content/uploads/2022/09/2018-Talks-Ang_The-Technical-Art-of-Sea-of-Thieves.pdf):
  big slow swells + small fast ripples; foam where objects cut the surface and on crests, spreading and fading; on calm
  water foam only around objects; stylised, not photoreal. 80.lv articles on Wind Waker-style foam lines (crisp flat
  foam shapes, flat colour bands).

People in streets
- Moussaïd et al. (2010) "The walking behaviour of pedestrian social groups and its impact on crowd dynamics",
  PLoS ONE (https://www.ncbi.nlm.nih.gov/pmc/articles/PMC2850937/): 55 % (low density) to 70 % (moderate density) of
  people in a commercial street walk in groups; groups are 2–4; side by side when there is room, a V shape when crowded;
  a group walks slower the bigger it is.
- Fruin pedestrian level of service (FHWA report 98107,
  https://www.fhwa.dot.gov/publications/research/safety/pedbike/98107/section3.cfm) — space per person from free flow
  (> 3.3 m²) to jammed (< 0.5 m²). Used as a sanity range only (numbers from memory of the bands, not re-verified).
- Kendon's F-formation (standing conversation groups face a shared space in a ring/arc).

Animals and birds
- Pigeon flight: Taylor et al. (2019/2022) J. R. Soc. Interface (https://nora.nerc.ac.uk/id/eprint/533121/1/rsif.2022.0168.pdf):
  ≈ 5.5 Hz wingbeat solo, ≈ 15 m/s; flying in pairs raises the beat ≈ 18 %. Gulls glide most of the time (≈ 3 Hz).
- Donkey gait: 4-beat walk (our `quadrupedGait`), head nods on the fore footfalls (`AnimalSecondary` notes).

The place itself (1st-century Judea and Galilee) — from `src/lore/02`, `06`, `08`
- Limestone towns in Judea, black basalt in Capernaum, mud brick in the Jordan valley; courtyard houses, FLAT roofs of
  beams + brushwood + clay with a parapet (Deut 22:8), beam ends, small high windows with shutters, low doors, outside
  stairs, upper rooms; roofs used for drying flax and figs, jars, laundry, sleeping.
- Work by hour: women grind at dawn and carry water morning and evening; markets at the gates in the morning; fishermen
  fish at night and mend nets on the shore by day (Mark 1:19); noon heat empties streets; dusk smoke from ovens.
- Animals: donkeys (the pack animal), sheep and goats, half-wild dogs, pigeons and doves, chickens (by the 1st c.);
  no pigs in Jewish towns. Sabbath: no carrying, no market (Jer 17:21).
- Sea of Galilee boat (Ginosar boat, Israel Antiquities Authority): 8.27 × 2.3 × 1.3 m, cedar and oak, mast and square
  sail (Magdala mosaic), steering oar, four rowers + helmsman. Spring: red anemones on the hills at Passover.

## 2. What the numbers say (used in the code)

| What | Number | Source |
|---|---|---|
| Share of street walkers in groups | 0.55 (quiet) – 0.70 (busy) | Moussaïd 2010 |
| Group size | 2–3 (4 rare); speed −6 % per extra member | Moussaïd 2010 |
| Walking people at one time | about 1/3 of visible people, never more than the motion budget (MS 3, FS 4, WS 7) | DGA "background on background" + clutter |
| Crosses per minute | walking-now × 60 / 12 s (a frame-wide cross at a stroll) | derived |
| Closer shot → fewer, slower | shot factor ECU 0 … MS 0.55 … WS 1 … EWS 1.25; calm beats × 0.7 speed | DGA "longer lens / closer BG" |
| Hour factor | dawn 0.35, morning 1, noon 0.55, afternoon 0.8, dusk 0.6, night 0.08 | lore 06/08 |
| Adult height (1st c.) | ≈ 1.5–1.75 m; children 1.05–1.35 m | lore 01 |
| Real walking speed | 1.1–1.5 m/s (far figures) | gait studies, Gait.ts |
| Rig walking speed | the rig's planted-foot speed (≈ 0.7 m/s for a robed 1.75 m man) — never faster, or feet skate | Gait.ts audit |
| Pigeon wingbeat | ≈ 5.5 Hz; gull ≈ 3 Hz with glides; swift ≈ 9 Hz | Taylor 2019/2022, AnimalSecondary |
| Wake angle | Kelvin 19.5° each side | physics |
| Galilee boat | 8.3 × 2.3 m, freeboard ≈ 0.8 m | IAA |

## 3. Audit — what felt empty or cheap (stills in `out/mastery/livingworld/audit/`)

- Santa harbour (Myra): good houses, but nobody in a working harbour, no gulls, the sea made of repeated dash rows (a
  pattern, not waves), boats that sit like stickers, an empty quay.
- Goliath, Valley of Elah: the bottom ~45 % is flat sand; bushes are green bubbles; the armies are tiny repeated rows;
  no tents, smoke, birds or dust — a battle camp with no life.
- Nicaea: a lot of detail, but the road to the gate is empty (no traveller, no donkey), the boats are tiny and still.
- Stylized3DDemo: columns and an empty floor, no ambient life.
- Common gaps: no extras, no passive movers, flat water rhythm, empty bottom thirds, blob plants, no smoke/laundry/
  birds/sky life. And nothing decided HOW MUCH life a place should have.

## 4. What was built (all opt-in, all deterministic — seed + time, no Math.random)

| File | What it does |
|---|---|
| `src/engine/world/Ground2D.ts` | A pinhole camera for SVG scenes: `toScreen(g, X, Z, Y)` puts anything at true size and height for its depth; `rigScaleAt`, `visibleX`, `hazeAt` (colour by distance), `mixHex`, `h01` (seeded hash). |
| `src/engine/world/Density.ts` | THE PLANNER. `planDensity({place, hour, mood, shot, purpose, solitary, sabbath, festival, weather})` → how many extras near/mid/far, crosses per minute, group share, standing groups, which roles, animals, passive movers, dressing, motion budget, background speed, minimum distance behind the subjects, a keep-clear zone, and QUIET cases (solitary text, prayer, inserts, gardens/tombs/wilderness) with the reason. 22 place types with period notes. `describePlan()` prints it. |
| `src/engine/world/Extras.ts` | Period wardrobe by role (man, woman, elder, child, fisherman, vendor, porter, water carrier, shepherd, Pharisee, scribe, priest, soldier, traveller, beggar, pilgrim, mourner…): natural-dye colours, women's head mantles, headcloths, tassels, Galilee/Judea variants, what each carries, its gait; `castExtras()`. |
| `src/engine/world/LifePlan.ts` | Pure planners: `planCrossers` (pre-rolled so someone is already crossing, islands, counter-crosses, groups of 2–3 side by side, one lane per direction, no overtaking, `protect` = never walk in front of a key background action), `walkerAt`, `planGroup` (F-formation ring with a rotating talk schedule), `flockAt` (sheep), `birdFlockAt` (gull/pigeon/swift/kite/sparrow/raven/heron with real wingbeats), `peckersAt`, `boatX`. |
| `src/engine/world/BackgroundLife.tsx` | Drawing: `FarPerson` (true proportions, head coverings, beards, carried things, walking legs), `Extra2D` (full rig near, FarPerson far; walkers face their travel direction with swinging arms), `Walkers2D` (depth bands for correct occlusion), `StandingGroup2D` (mannerisms per person, listeners look at the talker), `Donkey` (Levantine donkey, 4-beat walk, packs, lead rope), `Dog` (Canaan pariah dog), `Flock2D`, `Peckers2D`, `SkyBirds`, `SmokePlume`, `Laundry`, `Awning`, `NetRack`, `WindowGlow`, `GalileeBoat` (Ginosar proportions, buoyancy heave + pitch, Kelvin wake, foam lip, reflection, crew), `cloudDrift`. |
| `src/engine/world/PremiumWater.tsx` | One premium stylized water preset: Fresnel colour by distance, broken reflection of the far shore, short-crested crests at two scales placed in world space (they shrink with distance and travel shoreward, never a stamp), soft cat's-paws, glitter under the sun, shallows, shore swash with a foam lace and wet sand; `WaterContact` (foam + rings where something stands in water); 4 palettes. |
| `src/engine/world/PeriodTown.tsx` | `House2D` (a real projected box: roof seen only below eye level, side face by position, flat roof + parapet, beam ends, shuttered windows, low door with lintel, outside stair, upper room, roof jars, drying mats, laundry, oven smoke, lit windows at dusk; detail level by size), `planTown`/`PeriodTown` (terraced hill towns with dry-stone terrace walls), `Olive2D` (split trunk, open crown on branches), `Cypress2D`, `Stall2D`, `RockTomb2D` (rock-cut tomb in an irregular limestone outcrop, recessed facade, low door, rolling stone with thickness in its channel), `smoothBlob`. |
| `src/engine/world/LivingWorldTest.tsx` | QA comp `LivingWorldTest` (540 frames): market MS, Galilee shore MS, quiet tomb garden at dawn. |

Decisions
- Rig extras walk at the rig's planted-foot speed (no sliding feet), far figures at real speeds.
- People drawn as `FarPerson` below ~130 px tall: same costume, true proportions, 4–6 crisp accents — never blobs.
- Background people are muted (`hazeAt` + natural dyes), never brighter than the subjects.
- The camera truck in a dialogue MS is small (±6 cm): bigger trucks push the speakers out of frame.
- 3D environment: `Stylized3DEnvironment` already takes `characters` with `pos` — walkers from `planCrossers`/`walkerAt`
  map 1:1 to `{id, pos: [X, 0, Z], render}`; keep 3D extras in open floor areas (set pieces only occlude via the
  `foreground` canvas). Not built as a separate adapter yet.

## 5. Verification (what was looked at)

- Stills at full size: `out/mastery/livingworld/v2…v5/` (frames 20–530). Fixed after looking: too many crossers (the
  first formula gave 50/min; now 15/min market, 5/min shore), speakers pushed out of frame by a large camera truck, a
  walker standing in front of the boat (new `protect` option), walkers frozen with arms at their sides (now arms swing),
  the boat hull too low (freeboard raised), hard-edged cat's-paws (now soft, ragged), plus-shaped glints (now mostly
  horizontal), a tomb that read as a wall (now an irregular outcrop with a recessed facade), olive crowns like stacked
  plates (now an open crown on branches), an olive drawn in front of a wall it stands behind.
- Squint test (`tools/qa_values.py`) and `tools/qa_motion.py` on the mp4: results in section 7.

## 6. Pixel-identical proof (defaults unchanged)

Only new files were added, plus two lines in `src/Root.tsx` (one import, one `<Composition>`). Rendered with Root.tsx
WITHOUT the two lines ("before") and WITH them ("after"), same bundle path: `GoliathVideo` 400 and 360, `SantaVideo` 285,
`Canon` 240, `EngineTest` 0 → mean absolute difference 0.0, max 0 on all five
(`out/mastery/livingworld/before/` vs `after/`).

## 7. QA tool results

- `python tools/qa_motion.py out/mastery/livingworld/living_world_v1.mp4` (540 frames, 3 shots): PASS — no camera pops,
  no un-eased moves, no jitter, no one-frame snaps, no dead or frozen stretches.
- `python tools/qa_values.py` on market f100, shore f280, garden f470: PASS on value masses, shadow share and focal
  contrast (153 / 181 / 88). WARNs: "colour hierarchy" (the QA comp has no `SceneWrapper`/`FocusVignette`/vivid subject
  colours — a real scene adds them) and "quiet darks" (ink lines inside the rig characters' dark beards); the dawn garden
  is 55 % mid-grey (a real shot would darken the foreground and add the warm key from painted-light).

## 8. Left for later

- A 3D adapter (`Walkers3D`) for Stylized3DEnvironment scenes (the mapping is simple; not built).
- Camels, goats and chickens drawings (planner names them; only donkey, dog, sheep, birds are drawn).
- Rooftop people, children playing, a water carrier walking with the jar (the jar-on-head prop exists for the rig).
- Night scenes (torches, lamp-lit doorways are drawn, but no night test scene yet).

## 9. Round 2 (2026-12-18, after the lead's review: "the sets still read as flat vector shapes")

**What changed (all opt-in, new code in `src/engine/world/`):**

1. **3D adapter** — `World3D.tsx`. The same life kit now runs inside a stylized toon 3D set (ink edges, painted light, fog).
   - `ground3D(cam)` turns the 3D camera into the kit's ground. Walkers, groups, animals, birds and smoke are projected through the SAME camera.
   - `walkers3D` / `group3D` / `place3D` give `Char3` entries (with floor shadows).
   - `World3DStage` sorts characters by depth BETWEEN 3D pieces. A stall or house in front of a walker really covers him: the set is redrawn in extra overlay canvases, cut into at most 3 depth bands.
   - Set pieces built from what src/lore/02 says Judean houses had (`House3D`): plaster walls, a stone socle, corner quoins, a mud roof with beam ends, parapets on 4 sides, a doorway with jambs, lintel, threshold and a half-open plank door, small high windows with lintel and sill, an outside stair, an upper room, roof jars and a reed shade.
   - Also: `Stall3D` (trestle, baskets of figs/olives/grain/pomegranates/lentils, bread, cloth, jars), `Awning3D` (cloth that moves in the wind gusts), `Terrace3D`, `WearDecal`.
   - QA: the 4th part of `LivingWorldTest` (frames 540–719) is the 3D market, to compare with the 2D one (frames 0–179).
   - Bug to know about (NOT fixed, because fixing it would change old videos): in `Stylized3DEnvironment`, a character's `height` that is not 1.75 m is applied twice. A 1.2 m child comes out too small. The adapter works around it by always passing the rig at 1.75 and scaling inside.
2. **Tomb garden** — `Garden2D.tsx`.
   - `HillsideTomb2D` is a hill (a height field drawn in depth slices, with limestone ledges and scrub) that has been QUARRIED. It has:
     - a vertical scarp,
     - an open forecourt,
     - a dressed facade with tool marks,
     - a low dark doorway,
     - the rolling stone standing in its cut channel,
     - cheek walls: one lit, one in shadow with a warm bounce, with a cast shadow.
     - No box, no built wall.
   - `OliveTree2D` has:
     - a short twisted trunk split into 2–3 stems, with spiral ridges, a knot and a hollow;
     - inked branches out to many tips;
     - many small leaf clumps, with silver leaf-backs flashing in the gusts and sky between the clumps.
   - `TerraceWall2D`: low dry-stone terraces with a gap for the path.
   - `Footpath2D`: packed earth with a worn centre, pebbles, edge stones and footprints.
   - Sources: Kloner & Zissu, *The Necropolis of Jerusalem in the Second Temple Period* (2007) — quarried forecourts, low doorways, rolling stones in channels.
3. **Market (2D)** — `House2D` gets a third detail level for houses wider than 140 px:
   - a dressed-stone socle in staggered courses under the plaster;
   - patches where the plaster has fallen off and the courses show;
   - corner quoins;
   - an eave shadow;
   - window lintels, sills and a bar;
   - door jambs, plank lines and a threshold;
   - a built stair whose top is a saw-tooth of treads;
   - plaster texture and a raking light across the front.
   - New `TownLight` options: `castShadow` (ground shadows) and `hazeFar` (stronger aerial perspective).
   - The paving is now separate worn slabs, each its own tone, with lit edges and chips, plus a darker wear track where people walk.
4. **Shore** — the camera was raised so the lake fills more of the frame.
   - The far shore is drawn at its TRUE size: the Golan escarpment (~48 px high at 11 km) with gullies; the snow of Mount Hermon to the north-east; Hippos on its flat-topped spur; a strip of fields with a village.
   - It is all backlit by the morning sun, which stands behind those hills.
   - The two speakers stand wider apart, so the lake shows between them.
   - New foreground: a `BeachedBoat` (hauled up, the mast laid along it, a drag furrow), a fish basket in front of the near man, a stone anchor with its rope (many such anchors have been found around the lake), and a rope coil.
   - Sources: Britannica "Sea of Galilee" and "Mount Hermon"; the University of Haifa Hippos excavations.
5. **Headcloth cord bug** — the cord crossed the face. The cause is in the rig: its default cord arc sits low on the storybook face.
   - Fix: a new opt-in `Look.headBandFit: 'crown'`. It moves the cord up onto the cloth around the crown.
   - The extras' headcloth looks now use it.

**Pixel-identical proof (round 2):**
- The same 5 stills were rendered with and without the `headBandFit` code: GoliathVideo 400 and 360, SantaVideo 285, Canon 240, EngineTest 0.
- Every one: mean abs diff 0.0, max 0.
- Root.tsx was not changed in round 2.
- The round-1 `before/` stills no longer match the current tree (mean diff ≈ 0.3–0.8). That comes from other changes made in the tree since round 1. It is not from this workstream.
