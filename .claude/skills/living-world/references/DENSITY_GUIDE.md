# Density guide — how much life does this place get? (living-world)

Code: `planDensity()` in `src/engine/world/Density.ts`. Print `describePlan(plan)` in your notes for every shot.

## 1. The formula (plain words)
people in frame = base people for the PLACE × HOUR × MOOD × SHOT × PURPOSE
- PLACE base (a wide shot): busy 24 (market, city gate at morning, Temple court at a feast), medium 13 (city street,
  harbour), light 6 (village, well, shore, field road), trace 2 (pasture, hillside, house interior), none 0 (garden, tomb
  garden, wilderness).
- HOUR: dawn 0.35 · morning 1 · noon 0.55 (heat) · afternoon 0.8 · dusk 0.6 · night 0.08 (some places override: the
  shore is busy at dawn when boats come in; a well is busy morning and evening).
- SHOT: ECU 0 · CU 0.12 · MCU 0.3 · MS 0.55 · FS 0.8 · WS 1 · EWS 1.25.
- PURPOSE: dialogue 0.8 · action 0.6 · establishing 1.15 · prayer 0.25 (→ quiet) · miracle 0.6 · reaction 0.7 · insert 0.
- MOOD: sacred/grief/intimate fewer and slower; festive more; tense = people stop and watch; danger = people leave.
- Festival × 1.5 (pilgrims in family groups). Sabbath: no market, no carrying, people walk to the synagogue.
  Rain/storm × 0.35, heat × 0.6.

## 2. Depth split
Close shots put the few extras FAR back and soft (MS: 0 near, 40 % mid, 60 % far); wide shots spread them (WS: 15 % near).
Extras stay at least `minBehindM` behind the subjects (MS 3.5 m, MCU 5 m, CU 6 m).

## 3. Who moves
About one in three visible people walks; the rest stand, work, sit, talk. Moving-people budget: CU/MCU 1, MS 3, FS 4, WS 7.
Crosses per minute = walking people × 60 / 12 (a frame-wide cross at a stroll takes ≈ 12 s). Size paths with `pathAcross`.

## 4. QUIET — when emptiness is the point (no extras at all)
- The text says the person is alone or withdrew (Jesus praying alone, Elijah under the broom tree, the moment of death).
- Prayer beats, inserts, extreme close-ups.
- Gardens, tomb gardens, wilderness: ambient motion only (light, leaves, a far bird, insects).
- Grief close on a face: whatever is behind stands still.
Quiet does not mean dead: keep 1–2 slow movers (a bird, a leaf, smoke, light changing).

## 5. Worked examples (from LivingWorldTest)
| Shot | Planner says | What we drew |
|---|---|---|
| Market, morning, MS dialogue | BUSY: mid 5, far 7; 15 crosses/min; groups 70 % | 4 crossing paths, a buyers' group, 3 stalls with awnings, a led donkey, a dog lying, pigeons, oven smoke, laundry, swifts, the hill town |
| Galilee shore, morning, MS dialogue | LIGHT: mid 1, far 2; 5 crosses/min | one walker (never in front of the boat), a boat sailing across behind the speakers, a far boat, gulls, nets on poles, a post in the water, rope coil and fish basket |
| Tomb garden, dawn, WS | QUIET | no people: two sparrows, two swifts, flowers moving, light warming the rock |

## 6. Mistakes to avoid
- Filling a sacred or solitary beat with extras because "busy = engaging".
- Rows of people (use islands), everyone the same speed, everyone facing the camera, extras looking into the lens.
- A crowd crossing behind the speaker's face on the key line (move them to the pause).
- Background brighter or more saturated than the subject.
