# Stage 3, raw: the physics in the finished videos (inventory and measurement)

Date: 2026-12-25. Measured, not repaired. 30 frames a second. Gravity 9.81 m/s2.
Picture paths start at `out/characters/stage3/physics/` unless another path is given. Code paths start at `src/`.

How to read "Measured": **drawn** = frames in the video or in the formula; **physics** = frames by gravity for the same height; **x** = drawn divided by physics (above 1 = too slow, below 1 = too fast).
Lines with "judgement" are my estimate of what a body or a heavy thing needs. "unsure" = I am not certain it is a fault.
Each event has ONE tag, the main one. A second fault of the same moment has its own row only when it is a different thing (cloth, water).

Finals used: goliath_hook8_final, furnace_v4_final, daniel80_v8, nicholas_v5_final, cana_v5c_video, baptism_v1_final_upload, joseph_v2, santa_v4b_render, christmas_v4c_render, wisemen_final.

**109 events, 65 with a fault tag, 44 fine.** Of the fault rows, 12 are marked unsure.

| Video | Events | Fault | Fine |
|---|---|---|---|
| Goliath | 16 | 7 | 9 |
| Furnace | 14 | 10 | 4 |
| Daniel | 8 | 6 | 2 |
| Nicholas | 16 | 8 | 8 |
| Cana | 10 | 7 | 3 |
| Baptism | 12 | 6 | 6 |
| Joseph | 8 | 6 | 2 |
| Santa | 6 | 4 | 2 |
| Christmas | 3 | 1 | 2 |
| Wise men | 6 | 3 | 3 |
| Forgive (code only) | 5 | 4 | 1 |
| Moment (code only) | 5 | 3 | 2 |
| Prayer (code only) | 0 | 0 | 0 |

## 1. Every event

### Goliath

| Video | Time | What happens | How it is drawn | Measured | Tag | Picture | Verdict |
|---|---|---|---|---|---|---|---|
| Goliath | 0:00 f0-12 | the stone flies to his brow and stops in the air | goliath/v3/GoliathHookV4.tsx H1: `flight = (1-t/0.40)^1.35` | 12 frames; slows into the stop | **OK** | `goliath/0000_stone_stops.png` | deliberate time-freeze device; stops dead by design |
| Goliath | 0:06 f188-195 | the stone runs back along its path | GoliathHookV4.tsx: REWIND 6.27 s, easeIn over 0.3 s | 9 frames | **OK** | `goliath/0006_stone_rewind.png` | fine (a rewind) |
| Goliath | 0:11 f332-448 | Goliath and his bearer walk | `personWalk` / planted stride | foot slide 0.20 px/f (qa_walk) | **OK** | `goliath/sheet_0.png` | fine |
| Goliath | 0:16 f484-560 | David walks in and stops | planned walk, step clock slows | foot slide 0.45 px/f (qa_walk) | **OK** | `goliath/sheet_0.png` | fine |
| Goliath | 0:19 f570-660 | Saul holds out the helmet | GoliathScenesV3.tsx, `smooth` over 0.8 s | 24 frames, a few cm of travel | **NO-WEIGHT** | `goliath/0019_helmet_offer.png` | unsure: a bronze helmet moves with no sag in his arms; very small on screen |
| Goliath | 0:22 f675-750 | five stones drop into the bag | BrookV3.tsx:99-106: k = u squared, 64 px | 0.06 m; 3.6 drawn, 3.3 physics, x1.1 | **OK** | `goliath/0022_stone_into_bag_close.png` | right time and shape; the bag tugs a little |
| Goliath | 0:22 f675-750 | drops fall from the wet stones | BrookV3.tsx: 2200 x age squared px | accelerating | **OK** | `goliath/0022_stone_into_bag.png` | fine |
| Goliath | 0:30.3 f910-933 | the sling is whirled up | GoliathScenesV3.tsx:547: 0.9 to 2.4 turns/s, radius 0.54 m | the hand moves only 0.03 m | **OK** | `goliath/0030_whirl.png` | pouch speeds up from hanging; small: the arm barely drives it |
| Goliath | 0:34 f1034-1053 | the stone cuts the hair in half | GoliathScenesV3.tsx:649-673: 1800 px/s2, steady sideways speed; damped swing; drag on the cut piece | true parabola | **OK** | `goliath/0034_hair_cut.png` | one of the best: parabola, swing and drag |
| Goliath | 0:40.3 f1204-1213 | the cast: the stone leaves the sling | GoliathScenesV3.tsx:1378 on: release on the tangent, stone 2700 px/s | stone 3.4 m/s; pouch about 8 m/s; a real sling about 30 m/s | **PATH** | `goliath/0040_cast_hit.png` | the stone leaves slower than the pouch that threw it (the code says "slower than life"); cords cross his neck f1204-1208 |
| Goliath | 0:40.6 f1214-1222 | the stone strikes | easeIn over the last 4 frames, after 7 empty frames | 4 frames, speeding up into the hit | **EASE-WRONG** | `goliath/0040_cast_hit.png` | small: a flying stone does not speed up; too short to see well |
| Goliath | 0:40.8 f1224-1236 | his knees give | GoliathScenesV3.tsx:811-815: whole figure shifted down `sinkPx = drop*0.45*700*s/H_GOL` | 0.45 m; 9 drawn, 9.1 physics | **THROUGH** | `goliath/0040_sinks_on_straight_legs.png` | the time is right, but the legs stay straight: feet, shadow and spear sink through the ground |
| Goliath | 0:41.6 f1248-1249 | the spear is on the ground after the cut | GoliathScenesV3.tsx: -90 x kk squared over 0.75 s, all of it hidden | upright, then flat 1 frame later; a real 2.3 m spear needs about 20 frames or more | **MECHANISM** | `goliath/0041_spear_jumps.png` | the spear falls without ever being seen to fall; the fist still grips in the shot before |
| Goliath | 0:41.2 f1235-1275 | he falls on his face | GoliathScenesV3.tsx:791 `topple` (ImpactKit), start angle 2.93 deg, 1.56 m | 40 drawn; 40 by the same equation; 24-28 if he starts at 10-15 deg | **OK** | `goliath/0041_fall_on_face.png` | right shape (3, 12, 27, 50, 86 deg); hangs almost still for 15 frames because he starts so upright |
| Goliath | 0:42.5 f1274-1275 | the landing | `topple` e 0.08, dustPlume, shake | face seen, then back of the head, in 1 frame | **PATH** | `goliath/0042_landing.png` | unsure: the body turns over in one frame; dust, foot flick and shake are good |
| Goliath | 0:44.8 f1345-1352 | the sling is dropped | GoliathScenesV3.tsx:1008-1023: 0.5 x 9.8 x t squared at the right scale | right time | **CLOTH-HAIR** | `goliath/0044_sling_dropped.png` | small: a leather sling falls as a stiff, frozen shape |

### Furnace

| Video | Time | What happens | How it is drawn | Measured | Tag | Picture | Verdict |
|---|---|---|---|---|---|---|---|
| Furnace | 0:00 f0-66 | three men are heaved into the fire | furnace/FurnaceOpen.tsx:93: y = 0.7t - 2.6t squared (5.2 m/s2) | 0.40 m below the sill; 16.5 drawn, 11 physics (same push), x1.5 | **FALL-TIME** | `furnace/0000_throw_in.png` | half gravity on purpose (comment, line 90); the men are stiff and turn about their feet |
| Furnace | 0:02.7 f78-86 | soldiers are thrown back by the heat | eased shift, 0.5 m sink, 24 deg tilt over 0.6 s | leave the frame in about 5 frames | **EASE-WRONG** | `furnace/0002_soldiers_blown_back.png` | unsure: they slide sideways like cut-outs; no step, no arms thrown up |
| Furnace | 0:02-0:46 | the flames, all shots | src/fx/pro/Elements.tsx:108-170: tongues fixed in place, sway by noise, stepped at 12 fps | base and height stay put; f91-105 is almost a still | **FIRE-SMOKE** | `furnace/0043_flame_motion.png` | flames sway but never rise, tear off or stream upward |
| Furnace | 0:03.5 f106-159 | the flame row by the door | same Flame, a row in front of paving | bases end in white points on bare stone | **FLOAT** | `furnace/0003_walk_out.png` | the flames hang on nothing, like loose leaves |
| Furnace | 0:03.5 f106-159 | three men walk out of the fire | eased path 1.5 s + abs(sin 6.2t) x 0.035 m bob | no leg moves; hem above the floor in several frames | **SLIDE** | `furnace/0003_walk_out.png` | they glide; they do not walk |
| Furnace | 0:13.2 f396-430 | the crowd bows | `ease` 0.45 s each, in a wave | about 1 m head drop in 13.5 frames | **NO-WEIGHT** | `furnace/sheet_0.png` | unsure: as fast as free fall over 1 m (13.5); a bow is a controlled drop and takes longer |
| Furnace | 0:22.2 and 0:23.5 | coals are thrown with a shovel | 0.32 s arc; blade eased 0.8 s | plausible | **OK** | `furnace/0022_log_flight.png` | fine |
| Furnace | 0:22.8 f685-697 | a log is tossed into the fire | furnace/FurnaceShotsA.tsx:431-435: 0.42 s, + 2.2u(1-u) | 1.95 to 0.9 m with a hump; 12.6 drawn, about 20 physics, x0.63 (24.9 m/s2) | **FALL-TIME** | `furnace/0022_log_flight.png` | 1.6 times too fast: gravity is 2.5 times real; the log pops out from behind his body |
| Furnace | 0:27.0 f809-814 | the king jumps up from the throne | eased out (cubic), starts at full speed | 0.42 m in 5 frames; a fast stand is about 15-20 | **EASE-WRONG** | `furnace/0027_king_up_in_5_frames.png` | 3 to 4 times too fast; no crouch, no push, robe pops from lap to standing |
| Furnace | 0:29.7-0:34.6 | men walk about inside the fire | abs(sin) x 0.03 m bob, small drift | feet hidden by flames | **SLIDE** | `furnace/sheet_1.png` | unsure: a bob and a drift stand in for a walk |
| Furnace | 0:38.8 f1164-1205 | a lock of hair is lifted by a hand | eased hand | plausible | **OK** | `furnace/0038_hair_hem.png` | fine |
| Furnace | 0:40.2 f1206-1256 | the hem is lifted | eased hand | plausible | **OK** | `furnace/0038_hair_hem.png` | fine |
| Furnace | 0:44.8 f1344-1407 | the ropes burn off | furnace/FurnaceArt.tsx:146-156: each coil fades out in its own place | 0 m of fall | **MECHANISM** | `furnace/0045_ropes_vanish.png` | a burnt rope slackens and drops; these coils vanish where they are |
| Furnace | 0:44.8 f1344-1407 | ash falls from the ropes | 300u squared + 40u over 0.9 s | about 1.85 m/s2 (light ash, drag) | **OK** | `furnace/0045_ropes_vanish.png` | fine for ash |

### Daniel

| Video | Time | What happens | How it is drawn | Measured | Tag | Picture | Verdict |
|---|---|---|---|---|---|---|---|
| Daniel | 0:09 f265-342 | night soldiers with torches | daniel80/DanielShots.tsx:188-191: walk routes are made but `props` is empty | 0 m | **OK** | `daniel/0010_soldiers_at_night.png` | no motion at all: they stand (the comment says they come through the gate) |
| Daniel | 0:16.2 f470-500 | the king presses the seal | daniel80/DanielArt.tsx:250: down 0.55 s, hold 0.38 s, up 0.6 s | 16 / 11 / 18 frames | **OK** | `daniel/0016_seal_pressed.png` | good press and hold; the clay does not bulge |
| Daniel | 0:18.4 f553-583 | Daniel walks to the window | planRoute, feet carried | foot slide 6.42 px/f; step 0.42 x leg | **SLIDE** | `daniel/0018_walk_kneel.png` | the feet travel with the body |
| Daniel | 0:19.4 f583-595 | Daniel (about 80) kneels | DanielShots.tsx:248: rig kneel, 12 frames | 0.4 s; an old man needs about 45-60 frames (judgement) | **NO-WEIGHT** | `daniel/0018_walk_kneel.png` | about 4 times too fast for his age |
| Daniel | 0:19.4 f582-585 | his robe as he kneels | two drawn skirt shapes swapped | 1-3 frames | **CLOTH-HAIR** | `daniel/0018_walk_kneel.png` | the skirt snaps from straight to bell before the body comes down |
| Daniel | 0:27.8 f833-856 | two men slide the stone over the pit | DanielShots.tsx:358-408: k = `ease`, 820 px | slab about 1.2 x 0.85 m, est. 350 kg or more; 1.2 m in 23 frames; judgement about 120 | **NO-WEIGHT** | `daniel/0027_stone_over_pit.png` | about 5 times too fast; hands lie on the edge, no lean, no push, no steps |
| Daniel | 0:29.3 f879-935 | the king "ran" to the pit | planRoute, style hurried | slide 3.06 px/f; 129 steps/min | **SLIDE** | `daniel/0029_king_runs.png` | the voice says ran; the picture is a leaning walk with carried feet |
| Daniel | 0:31.2 f936-948 | the stone opens, seen from below | DanielArt.tsx:371: 2.6 radii, eased 0.45 s | about 1 stone width in 9 visible frames | **NO-WEIGHT** | `daniel/0031_stone_slides_off.png` | nobody moves it: it opens like a lift door while the king already leans in |

### Nicholas

| Video | Time | What happens | How it is drawn | Measured | Tag | Picture | Verdict |
|---|---|---|---|---|---|---|---|
| Nicholas | 0:00 f0-48 | Santa tiptoes in; the gift swings | NicholasOpen.tsx: 24 x ring(1.45 Hz, decay 1.7) | 0.12 m string: 0.69 s drawn, 0.69 s physics | **OK** | `nicholas/0000_santa_steps_gift_swings.png` | right period, dies away; bobble lags behind the head |
| Nicholas | 0:14.1 f424-468 | the first bag is thrown | NicholasShotsA.tsx:359-367 `flightOf` (4.9u squared) | 33.6 frames, true ballistic | **OK** | `nicholas/0014_throw.png` | the best throw: wind-up, release, arc, follow-through |
| Nicholas | 0:15.9 f476-500 | the bag lands | NicholasShotsA.tsx:369 `bagOnFloor`: squash 0.07 s, hop 0.055 m | hop 6.6 drawn, 6.4 physics | **OK** | `nicholas/0015_bag_lands.png` | good; the hop is the right length for its height |
| Nicholas | 0:16.7 f501-532 | Nicholas walks away down the lane | planRoute, feet carried | slide 2.15 px/f; 58 steps/min | **SLIDE** | `nicholas/sheet_0.png` | slow glide; far away and hooded, so mild |
| Nicholas | 0:17.8 f533-552 | gold is tipped onto the table | 4.9k squared, hop 0.012 m, one coin rolls | right shape | **OK** | `nicholas/0017_gold_tipped.png` | good |
| Nicholas | 0:18.4 f552-579 | the bride walks (seed 61) | front view, feet carried | slide 10.04 px/f | **SLIDE** | `nicholas/sheet_1.png` | feet travel with the body |
| Nicholas | 0:28.6 f862-874 | the third bag falls in and lands | NicholasShotsB.tsx:166-178 ballistic; hop 0.07 m | hop 6 drawn, 7.2 physics | **OK** | `nicholas/0028_third_bag.png` | good; lands with squash, slide and coins |
| Nicholas | 0:29.0 f872-885 | the father gets up | rig kneel to stand, 0.55 s | about 16 frames; skirt changes shape between f878 and f879 | **CLOTH-HAIR** | `nicholas/0029_rise_and_glide.png` | the robe snaps from bell to box; he rises without using his hands |
| Nicholas | 0:29.6 f888-892 | the door flies open | NicholasShotsB.tsx:269 `outExpo` over 0.12 s | open in 2-3 frames; at least 6-8 for a hard shove (judgement) | **EASE-WRONG** | `nicholas/0029_door_flies_open.png` | at full speed on its first frame, and no hand on it |
| Nicholas | 0:29.6 f888-907 | the father runs out | NicholasShotsB.tsx S18: linear `mix`, walk cycle | 5.1 m/s; slide 6.70 px/f (qa_walk FAIL); step 2.31 x leg | **SLIDE** | `nicholas/0029_run.png` | running speed with a strolling body |
| Nicholas | 0:30.3 f908-928 | his running feet, close | NicholasRun.tsx: the foot is planted where it struck | no slide of the planted foot | **OK** | `nicholas/0029_run.png` | very good: strike, push, lift, hem lag |
| Nicholas | 0:31.0 f929-944 | he catches up | NicholasShotsB.tsx:344-345: both x linear, 1.15 and 2.15 m/s | slide 11.39 px/f | **LINEAR** | `nicholas/0030_catch.png` | constant speed; a robe floats up beside the other man, no running legs |
| Nicholas | 0:31.5 f945-960 | the hand catches the shoulder | NicholasShotsB.tsx:372 `outExpo` 0.1 s | 3 frames | **OK** | `nicholas/0030_catch.png` | fine: hand lands and closes |
| Nicholas | 0:32.7 f978-980 | the hood falls back | NicholasShotsB.tsx:395-422: 0.2 s, falls with fall squared | up in one cell, down 2 frames later; about 8 by physics for 0.35 m | **CLOTH-HAIR** | `nicholas/0032_hood.png` | unsure: reads as a switch more than a fall |
| Nicholas | 0:35 f1055-1075 | the father falls to his knees and bows | 0.44 s, then a bow with lag (NicholasBow.tsx) | 13 frames | **OK** | `nicholas/0034_falls_at_feet.png` | quick but it reads; the bow has weight |
| Nicholas | 0:38.3 f1149-1158 | Nicholas lifts him up | rig kneel to stand, 0.5-0.6 s | skirt snaps in about 3 frames | **NO-WEIGHT** | `nicholas/0037_lifted.png` | he floats up; the lifting hand lies on his chest and takes no load |

### Cana

| Video | Time | What happens | How it is drawn | Measured | Tag | Picture | Verdict |
|---|---|---|---|---|---|---|---|
| Cana | 0:00 f0-63 | water, then wine, runs from the juglet | cana/CanaArt.tsx:24-49 `Stream`: straight down, narrows 45 % | 0.16 s of fall for about 0.1 m; colour front runs at constant speed | **OK** | `cana/0000_juglet_pour.png` | good: narrows, colour travels down, ring and drops where it lands |
| Cana | 0:04.4 f130-135 | a clay jug lands on the table (three times) | CanaArt.tsx:173: `-60*(s/-0.18)^2` | 0.15 m; 5.4 drawn, 5.2 physics; speed runs backward | **EASE-WRONG** | `cana/0004_jug_brakes_before_landing.png` | the total time is right but the curve is reversed: fastest at the top, zero speed at the table, then it hops |
| Cana | 0:11 f326-400 | the cut-away jar fills | CanaArt.tsx:226 `JarCutaway`, level follows the voice | 75-115 l in about 2 s, no stream | **FLUID** | `cana/0011_cutaway_fills.png` | unsure: a diagram; the water rises from nothing, flat, no ripple |
| Cana | 0:14.2 f425-441 | the last drop falls from the wineskin | CanaShots.tsx:274: 0.5 x 9.8 x t squared at the right scale | spacing 1:3:5:7 | **OK** | `cana/0014_wineskin_drips.png` | right fall; small: on the last frame it is below his feet and has not hit the floor |
| Cana | 0:20.7 f622-634 | water is poured to the brim | CanaArt.tsx:134-146: straight slanting line | no curve at all over about 1 m | **PATH** | `cana/0020_brim_stream.png` | a slanted jet must bend down; this is a ruler line |
| Cana | 0:20.9 f630-634 | the pour stops | `on` thins the whole stream at once | 4-5 frames; the tail should fall away from the lip in about 13 | **FLUID** | `cana/0020_brim_stream.png` | the stream fades thin from end to end; nothing falls after the jug turns up |
| Cana | 0:21.9 f667-709 | the dipper is drawn out, dripping | CanaShots.tsx:405: Stream from the dipper base while the hand is up | an even thread for about 40 frames | **FLUID** | `cana/0022_dipper_drawn.png` | wine runs without end out of the bottom of a closed cup; it should break into drops in under 0.5 s |
| Cana | 0:24.6 f740-765 | the steward tastes | eased hand to mouth, about 0.6 s | head tips a little | **OK** | `cana/0024_taste.png` | fine |
| Cana | 0:37.8 f1136-1150 | the hills flow with wine | CanaShots.tsx:530-570: finished river shown by a wipe | far hill to the lens in about 8 frames; only the glints move | **FLUID** | `cana/0037_hills_wine.png` | unsure (a vision): it is uncovered, it does not flow down |
| Cana | 0:43.3 f1299-1310 | six stone jars slide in | CanaShots.tsx:643 `ease` 0.55 s, all as one | 1150 px in 16 frames | **NO-WEIGHT** | `cana/0043_jars_slide_in.png` | unsure (a graphic board): six stone jars glide like a card |

### Baptism

| Video | Time | What happens | How it is drawn | Measured | Tag | Picture | Verdict |
|---|---|---|---|---|---|---|---|
| Baptism | 0:00 f0-36 | water runs from John's hands and stops | baptism/BaptismOpen.tsx:42-60 `Pour`: each part shows what left the hands when it left | g = 9.81, first speed 0.55 m/s | **OK** | `baptism/0000_water_runs_off.png` | the best water: thins from the top and the last of it still falls |
| Baptism | 0:02.2 f66-125 | Jesus takes a last step | planRoute, holy | slide 0.48 px/f or less; step 0.40 x leg | **OK** | `baptism/0002_first_step.png` | planted; a short step (qa_walk: shuffle) |
| Baptism | 0:16.6 f498-525 | the cloak is laid on the branch | BaptismShotsA.tsx:142-175: 26 units, branch dips | 0.065 m | **OK** | `baptism/0016_cloak_on_branch.png` | fine; the branch gives |
| Baptism | 0:17.5 f525-598 | He wades in | planRoute down the bank | slide inside limits | **OK** | `baptism/0017_wades_in.png` | good walk; small: no wake |
| Baptism | 0:20 f598-627 | He goes under | BaptismShotsB.tsx `sink`: 1.56 m, `ease` 0.96 s | 1.56 m down in water 0.42 m deep (WAIST = -0.42); mean 1.6 m/s | **THROUGH** | `baptism/0020_goes_under.png` | He goes straight down like a lift, 1.1 m through the river bed (hidden); no knees, no bend |
| Baptism | 0:20 f598-627 | the water as He goes under | one set of flat rings | no swell, no splash, no closing over | **FLUID** | `baptism/0020_goes_under.png` | a body this size moves water; only a thin ring shows |
| Baptism | 0:20.9 f628-665 | hair and robe under the water | the same rig hair as on land | hair hangs straight for 38 frames | **CLOTH-HAIR** | `baptism/0020_goes_under.png` | hair and cloth should lift and drift under water |
| Baptism | 0:22.2 f666-684 | He comes up | BaptismShotsB.tsx `rise`: 1.5 m, `ease` 0.7 s, 0.03 m overshoot | 1.5 m in 18-21 frames, mean 2.1 m/s | **NO-WEIGHT** | `baptism/0022_rise_like_a_lift.png` | up like a lift from below the river bed; no push, no sheet of water off the shoulders |
| Baptism | 0:22.5 f675-880 | drops fall from His hair and hands | BaptismShotsB.tsx `Streams`: 0.5 x 9.81 x a squared x **0.55** | 0.71 m; 15.4 drawn, 11.4 physics, x1.35 | **FALL-TIME** | `baptism/0023_drips_slow.png` | gravity is cut to 55 % (5.4 m/s2) |
| Baptism | 0:24.5 f735-754 | the dove comes down | `e = 1-(1-u)^2.2`, wing beats | 300 px in about 20 frames, slowing | **OK** | `baptism/0024_dove.png` | good: slows, spreads its wings |
| Baptism | 0:25.2 f755-880 | the dove stays above them | glide 0.82, sways 4-5 px | about 125 frames in one spot | **FLOAT** | `baptism/0025_dove_hangs.png` | unsure (holy sign): spread wings hold still in the air; a real bird must beat to hover |
| Baptism | 0:31.8 f955-1049 | the tax collector wades in | planRoute down the bank | slide inside limits | **OK** | `baptism/0031_man_wades_in.png` | good: the hem meets the water, he sinks step by step |

### Joseph

| Video | Time | What happens | How it is drawn | Measured | Tag | Picture | Verdict |
|---|---|---|---|---|---|---|---|
| Joseph | 0:21.6 f649-654 | Herod's crown falls | joseph/JosephInserts.tsx:310-313: 0.5gt squared, but `land = 0.16` s | 380 px (1.0 m at the code's own scale): needs 13.6 frames; it falls 48 px in 5 frames, then 332 px in ONE frame | **PATH** | `joseph/0021_crown_teleports.png` | the crown jumps to the floor: the landing time does not fit the height |
| Joseph | 0:21.8 f654-672 | the crown bounces and comes to rest | JosephInserts.tsx:315-318 | ends tipped about 30 deg on one corner | **FLOAT** | `joseph/0021_crown_falls.png` | it rests on a point; a crown would rock down flat |
| Joseph | 0:15.6 f468-494 | he brings Mary home | JosephScenes.tsx S7b: z linear, walkSpeed 95 and 90 | 0.71 m/s; slide 5.55 and 5.00 px/f (qa_walk FAIL) | **SLIDE** | `joseph/0015_walk_home.png` | the body moves about 3 times faster than the legs are told |
| Joseph | 0:19.9 f593-648 | the flight by night, with a donkey | planted walk 0.9 m/s | slide 0.97 and 1.90 px/f | **OK** | `joseph/0019_night_flight.png` | good for its age; hooves and feet stay down |
| Joseph | 0:28.9 f868-986 | people cross the Temple court | x linear 12-14 px/s, short steps | slide 1.3-1.8 px/f; step 0.26-0.38 x leg | **SLIDE** | `joseph/sheet_1.png` | slow shuffle at 0.15 body heights/s; background |
| Joseph | 0:32.9 f988-1040 | Joseph planes a beam | JosephScenes.tsx:575-582: push, lift, return; hands follow the tool | 0.8 s a stroke; lift 0.018 m | **OK** | `joseph/0032_plane.png` | good: work done with the body and a shaving curls |
| Joseph | 0:35.3 f1058-1077 | he gets up | JosephScenes.tsx S15b: up 0.62 m, `smooth` 0.65 s | 19.5 frames, straight up | **NO-WEIGHT** | `joseph/0035_gets_up.png` | rises like a lift: no hands, no lean, no feet under him |
| Joseph | 0:35.3 f1058-1077 | his blanket as he gets up | JosephScenes.tsx:233 `Blanket`: fades with `rise` | see-through for about 14 frames | **CLOTH-HAIR** | `joseph/0035_gets_up.png` | the blanket melts away in the air; it should slide off and drop |

### Santa

| Video | Time | What happens | How it is drawn | Measured | Tag | Picture | Verdict |
|---|---|---|---|---|---|---|---|
| Santa | 0:14 f424-483 | the sleigh flies past the moon | SantaSets.tsx:457: rise and fall every 1.9 s | legs gallop, lead animal leads | **OK** | `santa/0014_sleigh.png` | fine (a legend) |
| Santa | 0:16.1 f483-494 | a bag of gold drops across the sky | SantaScenes.tsx:97-103 `FlyingPouch`: straight line + sine, 0.35 s | 1.3 m at the bag's scale; 10.5 drawn, 15.5 physics, x0.68 | **FALL-TIME** | `santa/0015_bag_drops.png` | 1.5 times too fast; not a gravity curve; stands upright the moment it lands |
| Santa | 0:24 f720-747 | night 1: the bag is thrown in | SantaScenes.tsx:115-155: true parabola, 3300 px/s2 | 9.7 m/s2 at 340 units/m | **OK** | `santa/0023_night1_throw.png` | good: wind-up, arc, goes inside the window |
| Santa | 0:24.9 f748-763 | night 1: the bag falls in the room | SantaScenes.tsx:156-172 `aimLob` with a fixed 0.5 s | 910 px = 2.7 m; 15 drawn, 22 from rest, x0.67; starts at 2.9 m/s downward | **FALL-TIME** | `santa/0025_bag_inside.png` | the bag is hurled down from the window; scale is my reading of the code |
| Santa | 0:25.4 f762-763 | the bag lands (again on night 2, f810-811) | SantaScenes.tsx:167-175: `rot={0}` from the landing on | turns about 110 deg in ONE frame | **PATH** | `santa/0025_bag_snaps_upright.png` | neck-down in one frame, standing upright in the next; the slump after it is good |
| Santa | 0:44.9 f1344-1400 | Nicholas walks away | SantaScenes.tsx:559-566: smooth path, `walkSpeed={0.8}` (the unit is rig units per second) | about 300 units in 2.4 s with legs set to 0.8 unit/s | **SLIDE** | `santa/0044_walks_away.png` | he glides: the legs are as good as switched off |

### Christmas

| Video | Time | What happens | How it is drawn | Measured | Tag | Picture | Verdict |
|---|---|---|---|---|---|---|---|
| Christmas | 0:00 f0-105 | snow outside the window | XmSets.tsx:169: 30-60 px/s, linear | about 0.1-0.2 m/s; real flakes about 1 m/s | **LINEAR** | `christmas/sheet_0.png` | unsure: straight down, very slow, no drift; small |
| Christmas | 0:06.3 f190-196 | a red pin lands on the 25th | XmScenes.tsx S4: fades in, 0.2 s | 6 frames, no travel | **OK** | `christmas/0006_pin.png` | a graphic mark; fine |
| Christmas | 0:48.8 f1464-1486 | a gift box is put in front of the crib | XmScenes.tsx S13: 520 units, `smooth` 0.75 s | 22 frames, comes to rest at zero speed | **OK** | `christmas/0048_box_set_down.png` | a carried object, fine; the hands are giant and pass before the boy's face |

### Wise men

| Video | Time | What happens | How it is drawn | Measured | Tag | Picture | Verdict |
|---|---|---|---|---|---|---|---|
| Wise men | 0:04.7 f141-153 | the crowns leave their heads | WmSets.tsx:24-29: up 60 units, fades | 12 frames | **OK** | `wisemen/0004_crowns_off.png` | a graphic "not kings"; fine |
| Wise men | 0:09.1 f272-405 | the magi walk by night | WmScenes.tsx:214-229: v = 52 px/s, legs set to match | no probe | **OK** | `wisemen/sheet_0.png` | judged by eye: slow, feet seem to stay |
| Wise men | 0:13.6 f407-458 | the ox breathes out | a soft puff that grows and fades | about 1.7 s | **OK** | `wisemen/0013_ox_breath.png` | fine; it hangs a little long |
| Wise men | 0:15.6 f470-530 | they walk into the house | WmScenes.tsx:299: 50 px/s, legs set to match | no probe | **SLIDE** | `wisemen/0015_walk_into_house.png` | unsure: hem hides the feet; the bodies drift, no weight shift |
| Wise men | 0:27.1 f812-841 | frankincense smoke | WmSets.tsx:98-101: three fixed strands, sin(1.4t + height) | 0 m of rise; the wave runs DOWN | **FIRE-SMOKE** | `wisemen/0027_smoke.png` | smoke that waves on the spot like string; its bends travel toward the bowl |
| Wise men | 0:30.8 f926-1010 | Nicodemus carries a heavy jar | WmScenes.tsx:470-477: x linear 32 px/s | 0.08 m/s; leans back 3 deg | **NO-WEIGHT** | `wisemen/0031_nicodemus_walk.png` | the comment says "heavy", but he nearly stands still and the jar does not move him |

### Forgive (code only)

| Video | Time | What happens | How it is drawn | Measured | Tag | Picture | Verdict |
|---|---|---|---|---|---|---|---|
| Forgive | 0:09.2 f277-315 | the debtor walks out free | ForgiveScenes.tsx S5: `smooth` path, `walkSpeed: 1.2` | slide 13.12 px/f | **SLIDE** | none (no final on this PC) | legs set to 1.2 units/s, body moves over 1 m/s |
| Forgive | 0:36.6 f1098-1208 | Christ walks the road | ForgiveScenes.tsx S16: x linear, `walkSpeed={0.75}` | 2.5 m in 3.4 s = 0.74 m/s; slide 10.22 px/f | **SLIDE** | none | the same unit mistake: 0.75 was meant as m/s |
| Forgive | 0:43.0 | the tomb stone rolls back | ForgiveScenes.tsx S17: easeOut 0.45 s, 1.15 m | est. 1.2 t; first speed 7.7 m/s | **NO-WEIGHT** | none | deliberate ("rolls back hard"); fastest on its first frame, no start-up |
| Forgive | 0:13.6-0:15 | the word DEBT moves to the other tablet | ForgiveInserts.tsx:199-240 | n/a | **OK** | none | a graphic idea; fine |
| Forgive | 0:29.1 | a silver stack falls to dust | ForgiveInserts.tsx:263-268: drops 40 px, fades; crumbs +120 px linear in k | no gravity curve | **LINEAR** | none | it sinks and fades; crumbs do not speed up |

### Moment (code only)

| Video | Time | What happens | How it is drawn | Measured | Tag | Picture | Verdict |
|---|---|---|---|---|---|---|---|
| Moment | 0:22.0 | the gate of paradise opens | MomentScenes.tsx S10: `ramp` 0.9 s | 27 frames, eased both ends | **OK** | none | fine |
| Moment | 0:22.3-0:24.9 | the thief walks in | MomentScenes.tsx:537: 6.3 m, `smooth` 2.6 s; default leg speed 110 units/s | 2.4 m/s mean, 3.6 m/s peak | **SLIDE** | none | the body runs, the legs stroll (code only, not probed) |
| Moment | 0:30.0 | the tomb stone rolls | MomentScenes.tsx S13: easeOut 1.0 s; MomentSets.tsx:197 | 1.15 m; turn 1.15/0.66 rad = right; first speed 3.5 m/s | **EASE-WRONG** | none | rolls without slipping (good), but a 1.2 t stone starts at full speed |
| Moment | 0:32.4 | Christ walks out of the tomb | MomentScenes.tsx S13: 1.5 m, `smooth` 1.5 s | 1.0 m/s | **OK** | none | plausible speed; feet not checked |
| Moment | 0:40.2 | the row of stones opens | MomentScenes.tsx S16: tremble, then easeOut 0.55 s, 0.07 s apart | 1.04 m; first speed 5.6 m/s | **NO-WEIGHT** | none | the tremble is a good warning; then the stones leave at full speed |

### Prayer

No final on this PC. I searched the code: no fall, throw, pour or walk found (kneeling, a lamp, night garden, light). Not looked at in frames.

## 2. Per kind of fault

| Tag | Count | Of these unsure |
|---|---|---|
| SLIDE | 14 | 2 |
| NO-WEIGHT | 12 | 3 |
| EASE-WRONG | 6 | 1 |
| CLOTH-HAIR | 6 | 1 |
| FALL-TIME | 5 | 0 |
| PATH | 5 | 1 |
| FLUID | 5 | 2 |
| LINEAR | 3 | 1 |
| FLOAT | 3 | 1 |
| THROUGH | 2 | 0 |
| MECHANISM | 2 | 0 |
| FIRE-SMOKE | 2 | 0 |
| STOP-DEAD | 0 | 0 |
| NO-ANTIC | 0 | 0 |
| NO-FOLLOW | 0 | 0 |
| UNREADABLE | 0 | 0 |

STOP-DEAD, NO-ANTIC, NO-FOLLOW and UNREADABLE are 0 as a MAIN tag. They do occur inside other rows: no crouch before the king jumps (Furnace 0:27.0), no push before Joseph rises (0:35.3), nothing falls after the pour stops (Cana 0:20.9).

**SLIDE (14)**

1. Nicholas 0:29.6, the father runs at 5.1 m/s with a walking body (qa_walk FAIL). `nicholas/0029_run.png`
2. Furnace 0:03.5, three men glide out of the fire. `furnace/0003_walk_out.png`
3. Joseph 0:15.6, two skating walkers (qa_walk FAIL). `joseph/0015_walk_home.png`

**NO-WEIGHT (12)**

1. Daniel 0:27.8, a stone of 350 kg or more moves 1.2 m in 23 frames. `daniel/0027_stone_over_pit.png`
2. Daniel 0:31.2, the stone opens by itself. `daniel/0031_stone_slides_off.png`
3. Baptism 0:22.2, He rises like a lift. `baptism/0022_rise_like_a_lift.png`

**EASE-WRONG (6)**

1. Cana 0:04.4, jugs that brake before they land (the curve is reversed). `cana/0004_jug_brakes_before_landing.png`
2. Furnace 0:27.0, the king is up in 5 frames. `furnace/0027_king_up_in_5_frames.png`
3. Nicholas 0:29.6, the door is open in 2-3 frames. `nicholas/0029_door_flies_open.png`

**CLOTH-HAIR (6)**

1. Joseph 0:35.3, the blanket melts away. `joseph/0035_gets_up.png`
2. Daniel 0:19.4, the robe snaps to a bell. `daniel/0018_walk_kneel.png`
3. Baptism 0:20.9, hair hangs straight under water. `baptism/0020_goes_under.png`

**FALL-TIME (5)**

1. Furnace 0:22.8, the log: 1.6 times too fast. `furnace/0022_log_flight.png`
2. Furnace 0:00, the throw-in: 1.5 times too slow, in the first second of the video. `furnace/0000_throw_in.png`
3. Santa 0:16.1, the bag from the sky: 1.5 times too fast. `santa/0015_bag_drops.png`

**PATH (5)**

1. Joseph 0:21.6, the crown jumps 332 px in one frame. `joseph/0021_crown_teleports.png`
2. Santa 0:25.4, the bag turns about 110 degrees in one frame, twice in the video. `santa/0025_bag_snaps_upright.png`
3. Cana 0:20.7, a slanted jet drawn as a ruler line. `cana/0020_brim_stream.png`

**FLUID (5)**

1. Cana 0:21.9, wine runs without end from the bottom of a closed cup. `cana/0022_dipper_drawn.png`
2. Baptism 0:20, a man goes under and the water hardly moves. `baptism/0020_goes_under.png`
3. Cana 0:20.9, the stream thins everywhere at once. `cana/0020_brim_stream.png`

**LINEAR (3)**

1. Nicholas 0:31.0, both men at constant speed. `nicholas/0030_catch.png`
2. Forgive 0:29.1, dust with no gravity curve (code only)
3. Christmas 0:00, the snow (unsure). `christmas/sheet_0.png`

**FLOAT (3)**

1. Furnace 0:03.5, flames hanging on bare paving. `furnace/0003_walk_out.png`
2. Joseph 0:21.8, a crown resting on one corner. `joseph/0021_crown_falls.png`
3. Baptism 0:25.2, the dove (unsure). `baptism/0025_dove_hangs.png`

**THROUGH (2)**

1. Goliath 0:40.8, he sinks into the ground on straight legs. `goliath/0040_sinks_on_straight_legs.png`
2. Baptism 0:20, down through the river bed (hidden, but it reads as a lift). `baptism/0020_goes_under.png`
3. (only two)

**MECHANISM (2)**

1. Goliath 0:41.6, the spear changes from upright to flat across a cut. `goliath/0041_spear_jumps.png`
2. Furnace 0:44.8, ropes vanish in place. `furnace/0045_ropes_vanish.png`
3. (only two)

**FIRE-SMOKE (2)**

1. Furnace, all through: flames sway in place, never rise. `furnace/0043_flame_motion.png`
2. Wise men 0:27.1, smoke like waving string. `wisemen/0027_smoke.png`
3. (only two)

### Causes that come back (read from the code, my judgement)

1. **The time is typed, not worked out from the height.** The crown (`land = 0.16`), the log (`flight = 0.42`), the bags (`Tf = 0.5`, `t1 = drop + 0.35`).
2. **An ease curve stands in for force.** Stones, doors, a king, a body in water: the same `ease` or `easeOut` moves them all, so nothing has weight.
3. **People go up and down like a lift.** Kneeling, rising, sinking and coming up are a shift of the whole figure. Legs do not bend and the skirt changes shape in one step.
4. **Walk speed in the wrong unit.** `walkSpeed` is rig units per second (`characters/Person.tsx:205`; 400 units = 1 m). Santa passes 0.8, Forgive 1.2 and 0.75. Joseph S7b passes 95 and 90 for a body that moves at about 285.
5. **Fire and smoke do not travel.** The big flames (Furnace) and the frankincense (Wise men) are fixed shapes that sway. The kit already has smoke that rises: `SmokeColumn` in `engine/sets/Kit.tsx:776`, used behind the furnace.
6. **Gravity made softer by hand.** 53 % (Furnace throw), 55 % (Baptism drops).

## 3. Already good, by video

- **Goliath:** the hair cut (own parabola, damped swing, drag), the fall on his face (`topple`, `dustPlume` from ImpactKit), stones into the bag, the hanging sling (`chainAt` from VerletChain at the right scale), two walks with 0.20 and 0.45 px/f of slide (`personWalk`). Pictures: `goliath/0034_hair_cut.png`, `goliath/0041_fall_on_face.png`.
- **Furnace:** ash with drag, hand on hair and hem, shovel. The smoke column behind the furnace rises, widens and leans (`engine/sets/Kit.tsx:776`, 22 m at 0.07 a second = about 1.5 m/s; read from code, not measured in frames, so it has no row).
- **Daniel:** the seal press.
- **Nicholas:** the first throw, both landings, coins, the running feet, the swinging gift. All hand-written ballistics with 4.9u squared. Pictures: `nicholas/0014_throw.png`, `nicholas/0028_third_bag.png`, `nicholas/0029_run.png`.
- **Cana:** the juglet stream with its travelling colour, the wineskin drop. Picture: `cana/0000_juglet_pour.png`.
- **Baptism:** water from John's hands (the best water we have), three planned walks (`planRoute`, `routeAt`, `locoRig`), the dove coming down (`wingFlap`). Picture: `baptism/0000_water_runs_off.png`.
- **Joseph:** the plane (hands follow the tool), the night walk (`plantedStride`).
- **Santa:** the throw at the window; the slump and coins after landing.
- **Christmas:** the box set down. **Wise men:** the ox's breath. **Moment:** the stone turns by the right angle for its travel.

## 4. Which engine pieces the finished videos use

How checked: a script followed every import from each of the 13 video files (types left out). "Reached" means the code is loaded, not that a shot shows it.

| Piece | Used by finished videos |
|---|---|
| `engine/PhysicsEngine.ts` | all 13 for `plantedStride` (the walk). Also `wingFlap` (Baptism) and `flameFlicker` (the small lamps of `engine/sets/Kit.tsx` in Nicholas, Cana, Daniel). **I found no call to its fall, bounce, splash, flight or tumble** |
| `engine/physics/` Bake, Float, Fluids, Fracture, Net | **never** |
| `engine/contact/` (Touch, TouchStage) | **never** |
| `engine/VerletChain.ts` | Goliath only (the hanging sling) |
| `engine/secondary/ImpactKit` | Goliath only (`topple`, `dustPlume`, `impactSpec`) |
| `engine/secondary/WindField` | Goliath by name; reached through Lampstand in Furnace, Daniel, Nicholas, Cana, Baptism |
| `engine/secondary/Garments` (`skirtSim`, `strandSim`) | reached by all 13 through `characters/Person.tsx`; I did not check in which shots it is switched on |
| `engine/secondary/` ClothStrip, HairBeard, PropCoupling, FootLock, JiggleBone, ContactSolver, AnimalSecondary, CrowdJostle | **never** |
| `engine/motion/Locomotion.ts` | Daniel, Nicholas, Baptism |
| `engine/motion/Gait` | Goliath (direct); Daniel, Nicholas, Baptism through Locomotion |
| `engine/motion/FootRoll` | all 13, through PhysicsEngine |
| `engine/motion/` Balance, BodyTiming, CarryParty, Interaction, SecondOrder, Transitions, Turn, WalkPlace3 | **never** |

### `PX_PER_M = 300` (`engine/PhysicsEngine.ts:27`; `G_EARTH` on line 28)

- The channel rule is 400 units = 1 m. A fall that uses the default at 400 units/m gets 7.35 m/s2: 25 % too little, so it lasts 1.155 times too long.
- **It decides no visible motion in these 13 videos.** Their only engine chain (Goliath's sling, `goliath/GoliathSets.tsx:312`) passes its own scale, `400 * s`. Their falls are hand-written. `topple` has its own default of 400.
- It is a trap for the next video: `fall`, `bounce`, splash and tumble in that file, and `chainAt` when no `pxPerM` is given, all take 300.
- Outside this list: `figtree/FigScenes2.tsx:88` calls `flight(path, t)`. I did not check if it passes its own gravity. `trinity/TrinityScenes.tsx:556` passes its own (`g: 2600`).

### The checks, last lines

These test the engine's own demo scenes, NOT the finished videos (only `qa_walk` reads the videos).

```
qa_physics
  ok   two men at the rail lean it 5 to 8 deg                             6.1 deg
  ok   it swings past once (15 to 50 %) and settles inside 4 s            peak 8.3 deg at +0.93 s
  ok   two boats apart do not bob together                                1.1 cm and 1.9 cm at the same moment
RESULT: PASS - 58 checks, 0 fail, 0 warn

qa_contact
ok    rollStone  held frames  166  worst gap   0.07  fastest hand  11.2 u/f
ok    haulNet    held frames  180  worst gap   0.05  fastest hand  16.3 u/f
ok    row        held frames  226  worst gap   0.05  fastest hand   5.5 u/f
RESULT: PASS - 0 fail, 0 warn

qa_cloth
PASS  a kneel: the beard stays whole
PASS  a 20-second shot is simulated in under half a second  (27 ms)
ALL PASS: 28 passed, 0 failed

qa_walk (out/qa/life/<Comp>_e1_probe.json)
GoliathVideoV4   PASS   (0.20, 0.20, 0.45 px/f)
FurnaceVideo     PASS   (0 walkers with planted feet: the walk-out is not seen as a walk)
DanielVideo      PASS with 2 warnings   (6.42 and 3.06 px/f, carried)
NicholasVideo    FAIL: 1 walker(s) skate   (6.70 px/f; 3 more warnings: 2.15, 11.39, 10.04)
CanaVideo        PASS   (0 walkers)
BaptismVideo     PASS with 1 warning   (short step)
JosephVideoV3    FAIL: 2 walker(s) skate   (5.55 and 5.00 px/f; 5 more warnings)
ForgiveVideo     PASS with 2 warnings   (13.12 and 10.22 px/f, carried)
```

Note: `qa_walk` gives PASS to a man who glides without steps (Furnace 0:03.5), because it only measures planted feet.

## 5. Not checked, or could not measure

- **Forgive, Moment, Prayer: no finished file on this PC.** Read from code only; no pictures. The walks of Forgive come from its probe. Moment has no probe, so its slide is worked out from two speeds, not measured.
- **Santa, Christmas, Wise men: no walk probe.** Their walks are judged by eye and from the code.
- **Joseph:** the frames are from `out/joseph_v2.mp4`; the walk probe is from `JosephVideoV3` (new hook). I took the shots after the hook as the same.
- **Files:** Daniel is v8, the newest I found; Santa and Christmas are renders, not files marked final.
- **Weights and human times are judgement:** the slab (350 kg or more), the tomb stone (1.2 t from its size), an old man's kneel, a fast stand, a shoved door.
- **Metres in flat (2D) shots** come from the scale the code uses. Joseph's crown is drawn 0.87 m wide at the code's own 380 px/m, about 4 times real size. At a real crown's size the same drop is about 0.23 m and takes 6.5 frames. The one-frame jump is a fault at any scale.
- **The river bed (Baptism)** is worked out from `WAIST = -0.42` and the 1.56 m sink. The camera never shows it.
- **Not opened:** banners and pennants in the wind (Goliath camp), torches and lamp flames, leaves and reeds, crowds breathing, birds and smoke behind the Temple (Joseph), Herod's scroll unrolling (Wise men), the torch column (Joseph 0:16.5).
- **Sound:** I did not check if hits are heard on the right frame.
- `furnace/0006_helmet_strewn.png` has a wrong name: it shows a face behind flames at about 0:06, not the helmet. The strewn helmet at 0:07.7 does not move.
- `cana/0008_jugs_appear.png`, `cana/0014_cutaway_fills.png`, `cana/0042_jars_slide_in.png` and `baptism/0029_dove_hangs.png` were cut at the wrong frames. The table uses the right ones. I deleted nothing.
- No render was made and no source file was changed.
