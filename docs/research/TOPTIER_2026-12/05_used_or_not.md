# Used or not: which engines the finished videos really use

Written 24 December 2026. Read-only check of the code. Nothing else was changed.

**How it was checked.** A small script read every import in `src/`. It started from each finished video's own composition and followed the files it really draws. "Used" means the video's OWN folder calls the engine. If a video only reaches an engine because it borrows a small helper from an older video, that does not count.

**Videos counted (28):** Episode 1, ark, jonah, god, god2, moral, iota, iota3d, sack, manger, canon, prayer, figtree, war, trinity, moment, joseph, forgive, unforgivable, hell, wisemen, christmas, santa, goliath, daniel80, cana, furnace, nicholas.
**Left out:** test and sheet pictures, thumbnails, the Jobs and Stickman channels, `longform`, `oneeye`, and the Forgive king proof clip (`src/forgive/v11`), which was never published as a video. That clip does use story poses and the pull-back camera.

**The short answer.** 24 rows below are used by no finished video: 15 world and picture engines, 9 people engines.

## 1. The table

"Test only" = yes means no finished video uses it.

### World and picture

| Engine or kit | What it does | Built | Finished videos that use it | Test only? |
|---|---|---|---|---|
| Hero sets: `heroSet`, `HeroSetShot`, all nine places (`src/engine/sets/places`) | nine ready places with five saved camera angles each | 2026-12-19 | none, for any of the nine | **yes** |
| The set building kit (`src/engine/sets/Kit.tsx`) | walls, floors, lamps, mats, houses to build a place from | 2026-12-19 | cana, daniel80, furnace, nicholas | no |
| Prop kit: `KitProp`, `KitHeld`, `heldKit` | 71 period objects at true size | 2026-12-19 | cana (all three), daniel80 (`heldKit`) | no |
| Prop kit: `propChar3`, `scatterRoom`, `scatterChars` | puts objects on a 3D floor; fills a room the way real rooms are filled | 2026-12-19 | none | **yes** |
| Landscapes: `LandscapeShot` (`src/engine/nature`) | an outdoor view worked out from place, season, hour, air and wind | 2026-12-19 | cana | no |
| `NatureKit.tsx` | trees, palms, cliffs, mountain ranges | 2026-12-09 | moment, joseph, unforgivable, hell, goliath, daniel80, furnace, nicholas | no |
| Light plan: `lightPlan3`, `lampPlans3`, `pickPlan`, `Lit` | one light for the set and every person | 2026-12-19 | cana, daniel80, furnace, nicholas | no |
| `ColourScript.ts` | plans how the colours change; checks it as numbers | 2026-12-19 | no scene code, by design. Colour script file made for cana, daniel80, furnace, nicholas (and bury) | planning tool |
| `planDensity` (`world/Density.ts`) | says how many background people a place needs | 2026-12-18 | none directly | **yes** |
| `planCrowd`, `crowdChars3` (`world/Crowd.ts`, `Crowd3D.tsx`) | background people with their own business | 2026-12-20 | none | **yes** |
| `keepVisible` (`world/Occluders.ts`) | leaves out people who would be painted on top of a tent or wall | 2026-12-21 | none, not even goliath | **yes** |
| `World3D`, `BackgroundLife`, `Extras`, `Ground2D` | a 3D ground, simple extras, birds | 2026-12-18 | goliath | no |
| `PeriodTown.tsx` | flat-drawn first-century houses and stalls | 2026-12-18 | none | **yes** |
| `PremiumWater.tsx` | flat-drawn lake or calm sea | 2026-12-18 | none | **yes** |
| `Garden2D.tsx` | flat-drawn garden, hillside tomb, olives | 2026-12-18 | none | **yes** |
| Camera standard, two parts of it: `frameExact`, `springMove` | exact framing of a face; a move that lands on a word | 2026-12-20 | daniel80, furnace (both), nicholas (`frameExact`) | no |
| Camera standard, the rest: `camShake`, `frameBoth`, `lensDof`, `dofChars`, `Plane`, `moveBlur`, `StdShot`, `longTake`, `doorReveal`, `panReveal`, `pullBackReveal`, `checkMoves` | shake, blur, long takes, reveals, a check on every move | 2026-12-20 | none | **yes** |
| Older camera: `Lens.ts` | turns a 3D point into a place in the picture | 2026-12-18 | goliath, cana, furnace, nicholas | no |
| Older camera: `Rigs.ts` | crane, jib, focus | 2026-12-18 | goliath (`stageFocus` only) | no |
| Older camera: `shot`, `otsShot` (`ShotPresets.ts`), `shake3` | ready shot sizes and angles | 2026-12-18 | none | **yes** |
| `CameraLanguage.ts` | checks a written camera card | 2026-12-18 | no scene code, by design. Camera cards exist for goliath and daniel80 | planning tool |
| Animatic (`src/engine/animatic`, `make_animatic.ts`) | the whole video as block figures first | 2026-12-20 | plan files for cana, daniel80, nicholas (and bury). None for furnace or goliath | planning tool |
| Physics (`src/engine/physics`): `bakeAt`, breaking, pouring, net, floating boat | things that fall, break, pour and float correctly | 2026-12-19 | none | **yes** |
| Animals (`src/engine/animals`) | animals that walk, carry and fly like real ones | 2026-12-19 | none | **yes** |
| `IllustratedMap.tsx` | drawn maps | 2026-12-10 | joseph | no |
| `DarkNoon.tsx` | the sky going dark at the cross | 2026-12-10 | moment | no |
| `SceneWrapper.tsx` | drift, grain, edges, colour grade | 2026-12-08 | trinity, moment, joseph, forgive, unforgivable, goliath, cana, daniel80, furnace | no |
| `Stylized3DEnvironment.tsx` | the 3D stage | 2026-12-08 | trinity, moment, joseph, forgive, unforgivable, hell, goliath, cana, daniel80, furnace, nicholas | no |
| `PaintedLight.tsx` | painted skies, light presets, wall textures | 2026-12-09 | moment, joseph, forgive, unforgivable, hell, goliath, cana, daniel80, furnace, nicholas | no |
| `src/fx/Sky.tsx` | flat skies by hour | 2026-12-06 | prayer, war | no |
| `src/fx/Weather.tsx` | rain, fog, smoke, lightning | 2026-12-06 | prayer, figtree | no |
| `src/fx/Architecture.tsx` | flat stone walls, arches, columns | 2026-12-06 | prayer, figtree, joseph | no |
| `src/fx/Water.tsx` | flat lake water | 2026-12-06 | none on this channel (one Stickman video) | **yes** |
| `src/fx/pro` | glows, fire, dust, grades, transitions | 2026-12-16 | furnace (`Flame` only). cana and daniel80 reach some of it through the spectacle kit | no |
| `src/fx/spectacle` | the one big moment of a video | 2026-12-20 | cana (`Transformation`), daniel80 (`LightReveal`) | no |
| `src/creative` | stamp, split picture, timeline ribbon, size comparison, morph, zoom through | 2026-12-16 | none | **yes** |
| `eraPresets.ts`: `eraPreset`, `eraTraps` | dress, buildings and film mistakes for each period | 2026-12-18 | none. Other engines only borrow its list of period names | **yes** |

### People and the rest

| Engine or kit | What it does | Built | Finished videos that use it | Test only? |
|---|---|---|---|---|
| Casting: `castPerson`, `castCrowd` | makes period people with their own faces | 2026-12-19 | cana | no |
| Touch: `TouchScene` | hands that stay on a person or thing | 2026-12-19 | none | **yes** |
| `StoryPoses.ts`, `StoryScene` | 38 big story poses | 2026-12-19 | none (only the proof clip) | **yes** |
| `HeroMoment.ts` | plans and checks the one hero moment | 2026-12-19 | daniel80 | no |
| `TwoHands.ts` | plans hands that hold | 2026-12-19 | goliath, cana, daniel80, furnace, nicholas | no |
| `Locomotion.ts`: `planRoute` | planned walks | 2026-12-19 | daniel80, nicholas | no |
| `Gait.ts` | walking styles | 2026-12-18 | goliath | no |
| `Transitions.tsx` | lie down, get up, sit, kneel, mount | 2026-12-19 | none | **yes** |
| `Turn.ts`, `yaw` | a body that turns to any angle | 2026-12-19 | none | **yes** |
| `Spine.ts`, `stance` | a body that bends | 2026-12-18 | none | **yes** |
| Cloth: `Garments.ts`, `cloth` | robes that arrive late and settle | 2026-12-19 | none | **yes** |
| Wind: `WindField.ts` | one wind for the shot | 2026-12-18 | goliath | no |
| `MotionLab.tsx` | hanging censer, church lamp, prayer rope | 2026-12-10 | none | **yes** |
| `VerletChain.ts` | swinging cords and chains | 2026-12-10 | goliath (the sling) | no |
| `Foley.ts` | sounds read from the real footsteps | 2026-12-20 | nicholas (through its sound script) | no |
| `SoundScene.tsx`, `planSound` | plans the sound of a place | 2026-12-18 | no scene code. goliath v3's sound was planned with it | planning tool |
| `WordsKit.tsx` | verse cards, key words, labels, captions | 2026-12-20 | cana, daniel80, furnace, nicholas | no |
| `Conversation.ts` | faces of people talking and listening | 2026-12-19 | none | **yes** |
| `FaceBeats.ts` | 14 turning points for a face | 2026-12-19 | none | **yes** |

## 2. Why the unused ones are unused

The reason letters:
**(a)** built too late. **(b)** waiting for the owner's yes. **(c)** no story needed it. **(d)** hard to call.
**(e)** nothing points to it. Most of (e) is a softer case, marked **(e, half)**: a skill does name it, but no step of the build checklist does.

**Reason (a) fits none of them.** The newest video (nicholas) was built on 2026-12-22. The youngest unused engine (`keepVisible`) was built on 2026-12-21. So every one of them existed in time for at least one video.

### World and picture

| Engine | Main reason | Evidence |
|---|---|---|
| Hero sets | **(c)**, also (e) | The nine places are first-century Galilee, Judea and Jerusalem. The videos since went to Elah (goliath), Babylon (daniel80, furnace) and Myra (nicholas). Cana was the one near fit: it used the older Joseph courtyard (`CanaSets.tsx` line 14). The checklist (step D2) and the router name `heroSet`. No skill gives its name or how to call it; one line in SIX_PROOFS.md only says "hero sets". |
| `scatterRoom`, `propChar3` | **(e)** | No skill and no checklist step names `scatterRoom`. Only one long line in the skill router does. Its ten rooms are all first century, so cana's courtyard was the only fair chance. |
| `planDensity` | **(e, half)** | Four skills name it. The checklist does not. Its main caller, `planCrowd`, is itself unused. |
| `planCrowd` | **(d)**, also (e) | The caller must first know the floor: where the story's people stand, the lanes, the standing spots, and one camera per plan. The smallest example is 66 lines (`CrowdTest.tsx`) plus 79 lines of ready floors for only three places. No skill names it (the checklist does). Its people cannot bow, so furnace drew its own bowing crowd. |
| `keepVisible` | **(e, half)** | Three skills name it; the checklist does not. It was saved in the same commit (cd9be2f) as goliath's own copy of the idea (`tentBlocks` in `ElahSet3D.tsx`). Goliath runs its own copy. |
| `PeriodTown`, `PremiumWater`, `Garden2D` | **(c)** | They are flat drawings for a flat ground. From 2026-12-19 the outdoor work moved to 3D sets and `LandscapeShot`. A flat wide shot of a town, lake or tomb garden would need them. They are probably replaced for good. |
| The rest of the camera standard | **(e)** | No skill and no checklist step names `longTake`, the three reveals, or `StdShot`. The checklist names the file only. Each new video also built its own stage (`NStage`, `FStage`, `Stage`), which takes the place of `StdShot`. |
| `ShotPresets` | **(e, half)** | Two skills name it, the checklist does not. The videos frame with `frameExact` instead. The camera checks still use it. |
| Physics | **(c)**, also (d) | Only three baked scenes exist: a jar drop, a table flip, a rolling stone. No video since told one of those. Nicholas throws one bag, and one formula (`bagAt`) was enough. A new event needs its own scene written and baked first. The test page is 219 lines. Cana's pour could have used the pouring maths; it drew its own `Stream`. |
| Animals | **(c)**, also (d) | Of the videos built after it, daniel80 is the one I found with an animal in the story: lions lying down. The engine cannot do that. Its own guide says "No lying down for most animals. Only the camel folds its legs" (`17b_ANIMALS_BUILD.md`, line 209). A story with a donkey, a flock or a dove would use it. |
| `src/fx/Water.tsx` | **(c)** | No video after war (8 December) uses this flat kit's skies, and none ever used its water. Newer water engines (the set kit, the landscapes) have replaced it. |
| `src/creative` | **(e, half)** | Two skills and the router name it; the checklist does not. Cana drew its own counter and cut-away jar (`CountPop`, `JarCutaway` in `CanaArt.tsx`). Newer kits now do part of the same work: `Compare` and `TimeLine` in the words kit. |
| `eraPresets` | **(e, half)** | Two skills and the router name it; the checklist does not. It is information to read, so a video may have used it without any trace in the code. The new era cards cover the same ground. |

### People

| Engine | Main reason | Evidence |
|---|---|---|
| `Turn` / `yaw` | **(b)** | In `LAMPSTAND_PENDING` as T05. No video passes `yaw`. |
| `Spine` / `stance` | **(b)** | In `LAMPSTAND_PENDING` as T06. No video passes `stance`. |
| Cloth | **(b)** | In `LAMPSTAND_PENDING` as T12. No video passes `cloth`. |
| Touch | **(d)** | The Nicholas brief told the builder to use it (`build_brief.md`, line 85) and to read the example first (61 lines). The finished shots do not use it. The notes I read do not say why. |
| Story poses | **(d)**, also (e, half) | The same brief named them (line 82) with a 137-line example. The finished shots use `BodyActor` and Nicholas's own side drawings (`NicholasBow.tsx`). No checklist step names them. |
| `Conversation` | **(e, half)** | Two skills name it; the checklist does not. Need was there: cana, daniel80 and furnace each wrote their own small mouth helper, `visemeAt`. |
| `FaceBeats` | **(e, half)** | Two skills name it; the checklist does not. |
| `Transitions` | **(e, half)** | One skill names it; the checklist does not. Nicholas has a father who falls and rises, and drew that himself. |
| `MotionLab` | **(c)** | It holds a censer, a church lamp and a prayer rope. I found no video since 2026-12-10 whose script turns on one. A church service or a monk would need it. |

**The split by main reason (24):** (a) 0 · (b) 3 · (c) 8 · (d) 3 · (e) 10. Of the ten (e) rows, two are named by no skill and no checklist step, and eight are the softer "half" case.

## 3. The four newest videos

**nicholas** (22 to 23 December, Myra in the 300s)
- Shared world engines: 3D stage, painted light, light plan, set kit (17 pieces, including its oil lamps), `NatureKit` (one tree, mountains), `frameExact`, words kit.
- Built by hand: the lane, both houses and three rooms (`NicholasWorld.tsx`). Purse, coin, gift, wax tablet, sandals on the floor, snow, stage (`NicholasArt.tsx`). Sack and teddy bear (`NicholasOpen.tsx`). The bow and the run (`NicholasBow.tsx`, `NicholasRun.tsx`). The thrown bag's path (`NicholasShotsA.tsx`).

**furnace** (21 to 22 December, the plain near Babylon)
- Shared: 3D stage, painted light, light plan, set kit (7 pieces), `NatureKit` (palms), `Flame` from the pro effects, `frameExact`, `springMove`, scene wrapper, words kit.
- Built by hand: furnace, statue, dais, plain (`FurnaceWorld.tsx`). Ropes, figure of light, stage (`FurnaceArt.tsx`). The bowing crowd and the gold image (`FurnaceShotsA.tsx`). Helmets, spear, shield, sparks (`FurnaceShotsB.tsx`).

**goliath** (17 to 21 December, Valley of Elah)
- Shared: `World3D`, simple extras and birds, painted light, `NatureKit`, `Lens`, one camera rig, wind, impact dust, scene wrapper.
- It has no light plan and no words kit: its v3 is from 18 December, before both were built.
- Built by hand: the valley, brook, tents and ground (`v3/ElahSet3D.tsx`). Spear, shield, sling, staff, helmet, bread (`GoliathSets.tsx`). The armies and the tent test (`v3/GoliathKitV3.tsx`). The brook close-up (`v3/BrookV3.tsx`).

**cana** (20 to 21 December, Galilee)
- Shared: the widest user of the new shelf. 3D stage, painted light, light plan, set kit (7 pieces), prop kit, `LandscapeShot`, casting, spectacle, scene wrapper, words kit.
- Built by hand or borrowed: the courtyard comes from Joseph; the awning, feast table and six jars are its own (`CanaSets.tsx`). The pour, jar mouth, bottles and counter (`CanaArt.tsx`).

## 4. The six world engines the next videos would gain most from

1. **Hero sets.** Bury (29 December) needs the Galilee shore, and `galileeShore` is ready. The 5,000 can use it too. Later: the Temple courts (nos. 11 and 17), the upper room (no. 23), the garden tomb (no. 27).
2. **`planCrowd`.** For the line at the Jordan (no. 2) and the near part of the 5,000 (no. 6). Honest limit: it plans tens of people, not thousands. The far crowd needs another way.
3. **The camera standard's reveals and long take.** The channel plan asks for a pull-back reveal on the 5,000 by name. `pullBackReveal` is built for that.
4. **`LandscapeShot`.** Only cana uses it. It gives the Jordan (no. 2), the hills behind the 5,000 (no. 6), Elijah's mountain and desert (no. 10) and Gideon's dawn camp (no. 16).
5. **`scatterRoom` and `propChar3`.** For true-size baskets on the ground (no. 6), the father's house in Bury, and the house where they prayed (no. 8). It is not for no. 1, which is a modern home.
6. **Animals.** A white dove for the baptism (no. 2), a dog for "Do pets go to heaven?" (no. 7), the donkey (no. 22). Honest limit: animals are drawn from the side, and no. 7 opens on a dog looking straight at you. That one face must be drawn by hand.

**Just missed:** the floating boat (`floatAt`). Bury opens with a boat being pushed into the water.

**The cheapest fix.** Ten engines are unused mainly because the checklist, and sometimes also the skills, never send anyone to them. Naming them in the right step costs a few lines and no new code.

## What this check cannot see

- It reads code. It cannot tell if someone read a card or a guide and then drew by hand.
- Where no note says why an engine was left out, the reason is the best reading of the evidence, not a proven fact.
- Dates are the day a file was first saved in the project's history.
