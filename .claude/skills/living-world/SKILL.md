---
name: living-world
description: Christian channel — make every place feel LIVED IN so viewers feel they "stepped into the video" (owner 2026-12-18) — the right amount of background life for the place, hour, mood and shot (extras walking by, standing groups, animals, birds, boats, carts, smoke, laundry, awnings, lamp light), period-correct extras and buildings that stay correctly fashioned at every distance, and premium stylized water. Load it whenever you build or fix a city, market, street, village, harbour, shore, lake, road, field, courtyard, Temple court, garden or tomb scene; whenever a background looks empty, dead, static or "stuck on"; whenever the owner says immersive, alive, people in the background, extras, crowd, bystanders, things happening, boats, water, texture, detail in the background; and in the pre-render picture QA. Works with scene-detail (what belongs), staging-logic (where people really are), painted-light (light), body-language (how extras move), shot-design (the shot).
---

Start with the one-page World Card: .claude/skills/scene-detail/references/WORLD_CARD.md (place, hour, light, camera, things: what to decide, in what order, with which tool).

## WHAT TO DO (ten lines)
1. Ask how much life belongs here: `planDensity({place, hour, mood, shot, purpose})`. If it says QUIET, add nobody (section 1).
2. In a 3D set, describe the floor and plan the crowd: `planCrowd`, then `crowdChars3` (section 8). Read `plan.notes`.
3. In a 2D scene, use `extraFor`, `planCrossers` and `planGroup` through one `ground2D` camera (sections 0 and 6).
4. Film a crowd from 2.5 m up or more. Keep the main person's space and the area behind their head clear.
5. Give everyone something to do: sell, talk in turns, wait, pray, work, walk. Nobody looks at the lens. No rows.
6. Leave out anyone inside, behind or half behind a solid thing: `keepVisible` (`staging-logic` section 4c).
7. One wind for the whole shot. Boats sit IN the water (section 4).
8. Check the plan: `checkCrowd(plan)` with no FAIL. Self-test: `npx tsx tools/qa_crowd.ts`.
9. On the draft: `python tools/qa_motion.py <draft.mp4>`. Read every wide still for heads above roof lines.
10. Walk the checklist in section 5 at full size and at phone size.

# Living World — "people should feel they stepped into my video" (owner, 2026-12-18)

The owner's words: *"cities with people walking by and things happening, but an appropriate amount for the setting …
two people talking but then you saw a boat on the water in the background moving … whatever is in the background
detailed and correctly fashioned … real work in the background textures, like water."*

Research and numbers: `docs/research/MASTERY_2026-12/04_LIVING_WORLDS.md`. Code: `src/engine/world/`. QA comp:
`LivingWorldTest`. Everything is opt-in; old videos are unchanged.

## 0. The order of work (every scene that shows a place)
1. **Ask the planner first** — how much life, and what kind:
   `planDensity({place, hour, mood, shot, purpose, solitary?, sabbath?, festival?, weather?})` → print `describePlan()`.
   If it says QUIET, the emptiness is the point (a prayer, Gethsemane, the tomb at dawn, a solitary figure): add only slow
   ambient motion (light, leaves, a far bird). Never fill a quiet beat with extras.
2. **Cast the extras** with `extraFor(role, seed, {region})` / `castExtras` — period clothes by role and region, with what
   they carry. Every vague person still gets the right costume (object-truth CASTING_PROTOCOL).
3. **Plan the motion** with `planCrossers` (paths sized by `visibleX`, `protect` the key background action),
   `planGroup` (standing talkers), `flockAt`, `birdFlockAt`, `peckersAt`.
4. **Place everything through ONE camera** (`ground2D` → `toScreen`), far → near, in depth bands so walls and stalls hide
   people correctly. Feet on the ground, contact shadows, haze by distance.
5. **Check** (section 5) at full size AND phone size, and on the mp4 with `qa_motion.py`.

## 1. How much? (DENSITY_GUIDE.md)
- The PLACE sets the base (market busy, street medium, village light, garden/tomb none), the HOUR multiplies (dawn 0.35,
  morning 1, noon 0.55, afternoon 0.8, dusk 0.6, night 0.08), the SHOT shrinks it (MS 0.55, MCU 0.3, CU 0.12), the PURPOSE
  shrinks it (dialogue 0.8, prayer 0.25 → quiet), the MOOD calms it (sacred/grief/intimate slower and fewer).
- About a third of the visible people walk; the rest stand, work, talk, sit. Never more walkers than the motion budget
  (MS 3, FS 4, WS 7) — the subject must stay the most interesting moving thing.
- Background moves in the pauses (DGA): no cross over the key line or the punch word; nothing crosses the subjects' faces.

## 2. What kind of life (BACKGROUND_LIFE.md)
- People: counter-crosses, islands of people (not rows), 55–70 % in groups of 2–3 walking side by side and a bit
  slower, someone already in frame at the cut, nobody looking at the camera, nobody walking backwards (they face their
  travel direction), arms swing, never in step with each other.
- Standing groups: an F-formation ring, one talker at a time with listeners looking at him, each with their own mannerisms.
- Animals by place: donkeys led on a rope with packs, sheep drifting while grazing, a dog lying or sniffing, pigeons and
  sparrows pecking, gulls over water, swifts at dawn/dusk. No pigs in Jewish towns.
- Passive movers: a boat crossing (sail, wake, heave), oven smoke, laundry and awnings in the ONE wind of the shot, nets
  breathing on their poles, lit windows flickering at dusk, clouds drifting a few px per second.

## 3. Detail at distance (DETAIL_AT_DISTANCE.md)
- Far things are simpler, NEVER blobs: the silhouette stays true and 4–6 crisp accents remain (door, window, parapet,
  head covering, belt, carried jar). `FarPerson` below ~130 px, the full rig above.
- Ink thins, colour pales toward the sky haze, contrast drops with distance (`hazeAt`); the focal area keeps the most detail.
- Buildings are real boxes through the camera (`House2D`): flat roofs with parapets, beam ends, small shuttered windows,
  low doors with lintels, outside stairs, upper rooms; limestone (Judea), basalt (Capernaum), mud brick (Jordan valley).

## 4. Water and texture (WATER_AND_TEXTURE.md)
- `PremiumWater`: colour by distance (sky-tinted far, deep teal near, green shallows), the far shore reflected and broken,
  crests at two scales placed in the world (they shrink with distance and drift shoreward), soft ragged cat's-paws,
  glitter under the sun, swash + foam lace + wet sand at the shore, foam rings where things stand in water.
- Boats sit IN the water: hull clipped at the waterline, foam lip at the bow, wake when moving, heave + pitch from the waves.

## 5. Checklist (every shot with a place)
- [ ] Planner printed; the amount fits the place, hour, mood, shot (quiet beats stay quiet).
- [ ] The subjects read first (squint test, `python tools/qa_values.py` on the key still); extras muted, smaller, slower.
- [ ] Nobody crosses a face or the key background action (`protect`); no extras in the keep-clear zone during key lines.
- [ ] Walkers face where they go, arms swing, feet planted (no sliding), never in step; groups side by side.
- [ ] Every person on the ground (feet on their depth line, contact shadow); hidden correctly by walls and stalls.
- [ ] 2D people over a 3D set (owner 2026-12-21, soldiers "in the middle of the tents as well as on top of the tents"): the
      set cannot hide a person, so everyone inside, behind or half behind a tent, hut, wall, cart or rock is LEFT OUT:
      `keepVisible(people, cams, occluders)` from `src/engine/world/Occluders.ts`, asked from the shot's first, middle and
      last camera. If the place is then empty, stand two or three people by hand in checked open ground. Read a still
      of every wide for heads above roof lines (staging-logic §4c).
- [ ] Far things simplified but correctly fashioned (no blobs); period-true clothes, buildings, animals, plants.
- [ ] One wind for the whole shot (laundry, awnings, nets, trees agree).
- [ ] Boats in the water with waterline foam; water has distance colour, reflection, crests, glints.
- [ ] `python tools/qa_motion.py <draft.mp4>`: no pops or one-frame snaps from background life.
- [ ] Camera truck small in dialogue (±5–10 cm) so speakers stay framed; parallax comes from depth, not big moves.

## 6. Code (src/engine/world/)
```tsx
const plan = planDensity({place: 'market', hour: 'morning', shot: 'MS', purpose: 'dialogue'});
const g0 = ground2D({horizon: 700, f: 1250, camH: 1.6, camX: 0});
const walkers = planCrossers({paths: [pathAcross(g0, 7.2), pathAcross(g0, 10.4)], from: 0, to: 6, perMin: plan.crossesPerMin,
  groupShare: plan.groupShare, speedK: plan.speedK, cast: (i) => extraFor(pickRole(plan.roles, h01(7, i)), 300 + i), seed: 11,
  lodAt: (Z) => (Z > 12 ? 'far' : 'rig')});
const g = {...g0, camX: truck(t)};                        // the shot's camera
<Walkers2D g={g} walkers={walkers} t={t} zMin={8.7} />   // between the stalls (Z ≈ 11) and the speakers
```
Model scenes: `src/engine/world/LivingWorldTest.tsx`.

## 7. Round 2 additions (2026-12-18)
- **3D sets**: `World3DStage` + `ground3D` + `walkers3D` / `group3D` / `place3D` (src/engine/world/World3D.tsx) run the same life
  inside a Stylized3DEnvironment-style set, depth-sorted between set pieces, with floor shadows. Build the houses with `House3D`
  (stone socle, quoins, beam ends, parapets, door + threshold, lintelled windows, outside stair, upper room), market stalls with
  `Stall3D` + `Awning3D`. Model: `LivingWorldTest` part 4.
- **Tombs and gardens**: `HillsideTomb2D` (a tomb QUARRIED into a hillside — scarp, forecourt, facade, low door, rolling stone in
  its channel; never a box on a cliff), `OliveTree2D` (twisted split trunk, many small leaf clumps, silver flashes), `TerraceWall2D`,
  `Footpath2D` (src/engine/world/Garden2D.tsx).
- **Close houses** (> 140 px wide) get `House2D` level 3 automatically; pass `light.castShadow` and a smaller `light.hazeFar`
  for ground shadows and stronger aerial perspective.
- **Far shores at true size**: height on screen = 1250 × height / distance. The Galilee far shore is LOW (~50 px) — fill the frame
  by raising the horizon and opening a gap between speakers, never by enlarging the hills.
- **Headcloth cord**: give extras `headBandFit: 'crown'` so the cord sits on the cloth around the crown, never across the brows.
- Known bug in Stylized3DEnvironment (not fixed, defaults): a `height` other than 1.75 m is applied twice — pass 1.75 and scale inside.

## 8. Crowds in a 3D set are PLANNED (Ultra T22, 2026-12-20): `docs/research/ULTRA_2026-12/22b_LIVING_WORLD_R2_BUILD.md`
For new 3D scenes this comes before section 7: `planCrowd({place, hour, shot, purpose, floor, cam, stories, seed, dur})` then
`characters={[hero, ...crowdChars3(plan, t, cam)]}`. `checkCrowd(plan)` must have no FAIL. Three ready floors: `CrowdFloors.ts`. QA comp `CrowdTest`.
- Film a crowd from above eye level (2.5 m or more). A camera at 1.5 m puts every head on one line.
- Lay the floor out from the PICTURE (`crowdUnproject`, comp prop `debug`), not from a map.
- Lanes end out of sight or turn back. A walker who leaves past the camera grows bigger than the main person.
- Keep people clear of nearer 3D things: people are always drawn over the set.
- A body keeps its facing; only the head looks round, over half a second. Walkers pass a body's width from standing people.
- Check the whole shot, not one frame: two people crossed through each other at 7 s while the still at 3 s looked fine.
- A crowd of a LATER period: `planCrowd({..., era: 'byzantium' | 'medieval_west' | 'reformation' | 'c18_c19' | 'c20' | 'today', year})`. Everyone is dressed from that period's card. The figures of Roman Judea (Pharisee, scribe, priest, Levite) are left out and nobody carries a jar on the head. In `c20` and `today` nobody carries a clay jug, and only an old person has a stick. With no `era` the crowd is as before.
- Only the PEOPLE change. The planner's places, business and small stories stay those of the ancient world (selling from a mat, drawing water, a led donkey). For a later period build the floor of the real place, pass `stories: []` unless a story truly belongs, read `plan.notes` (one starts with PERIOD:) and check each role against the period card.

## HONEST LIMITS
- A crowd plan is made for ONE camera. A cut to another angle needs its own `checkCrowd` with that camera.
- Crowd people are front and back views only. Far people are simple figures with no faces or hands.
- Crowd people do not read the shot's light plan. Wrap them in `<Lit>` by hand when the shot uses one.
- Work is thin: seated menders sit but do not pull twine. There is no hammering, kneading or paying with coins.
- Animals only cross the picture; they have no front view. The small stories are five.
- The crowd planner has no 2D version, and the crowd makes no sound by itself.
- Twenty full figures in a 3D set are slow and can run out of memory. Render with `--concurrency=2`.
- Known bug in Stylized3DEnvironment, not fixed: a `height` other than 1.75 m is applied twice (section 7).
